// Round 14 fix: road shimmer when zoomed out. A frame-to-frame "flicker"
// metric: the game loop is frozen, then the camera orbits in tiny sub-pixel
// steps and each frame is compared with the one before. A still scene that
// is properly filtered changes only a little per step; z-fighting, aliased
// texture or sub-pixel kerb lines flip whole pixels. We count those flips
// (summed RGB change > 90) per frame, over the whole picture and over the
// paving alone, and write a heat map of where they happen.
// LABEL=before|after, OUT folder, PHONE_ONLY=1, MAX=<road flips per mille per frame> to assert.
// "road" is the main number: flips on paving pixels in the full picture.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest } from '../src/city/world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round14-shimmer'
const label = process.env.LABEL || 'after'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
const spots = [
  ['forum', 32, 8.2, -2.05],
  ['subura', 135.1, -80.6, -1.21],
  ['via-appia-outside', 449.8, 700.9, -2.43],
]
// [name, zoom, pitch]
// (Pulled right out the game tilts the camera down by itself, so "far" has one pitch.)
const views = [
  ['mid-low', 70, 0.3],
  ['mid-steep', 45, 1.1],
  ['far', 144, 0.32],
]
let slot = 0
async function start(browser, opts, data) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={p,s,get view(){return view}}' })
  })
  slot++
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (cb) => (window.__freeze ? 0 : raf(cb))
  })
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.startsWith('?slot=' + i) && d && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, data, slot],
  )
  await page.goto(url + '/?slot=' + slot + '&hour=12')
  await page.click('#begin')
  await page.waitForTimeout(1500)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.click('#film button')
    await page.waitForTimeout(600)
  }
  await page.evaluate(() => {
    const r = window.__t.view.renderer
    const orig = r.render.bind(r)
    r.render = (s, c) => {
      window.__cam = c
      window.__scene = s
      return orig(s, c)
    }
  })
  return { ctx, page }
}
// Frozen orbit: N steps of `step` radians about the point the camera looks at.
async function flicker(page, steps = 24, step = 0.00035) {
  return page.evaluate(
    async ([steps, step]) => {
      window.__freeze = true
      await new Promise((r) => setTimeout(r, 200))
      const view = window.__t.view,
        r = view.renderer,
        cam = window.__cam,
        scene = window.__scene
      const gl = r.getContext()
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight
      // Look-at point on the ground.
      const o = cam.position.clone(),
        d = cam.getWorldDirection(cam.position.clone().set(0, 0, 0))
      const t = d.y < -0.01 ? -o.y / d.y : 60
      const pivot = o.clone().addScaledVector(d, t)
      const paving = scene.getObjectByName('paving')
      const read = () => {
        const b = new Uint8Array(w * h * 4)
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b)
        return b
      }
      const heat = new Uint16Array(w * h)
      let prev = null,
        flips = []
      for (let i = 0; i <= steps; i++) {
        const a = i ? step : 0
        const c = Math.cos(a),
          s = Math.sin(a)
        const px = cam.position.x - pivot.x,
          pz = cam.position.z - pivot.z
        cam.position.x = pivot.x + px * c - pz * s
        cam.position.z = pivot.z + px * s + pz * c
        cam.lookAt(pivot)
        cam.updateMatrixWorld()
        r.render(scene, cam)
        const b = read()
        if (prev) {
          let n = 0
          for (let j = 0, k = 0; j < b.length; j += 4, k++) {
            const dd = Math.abs(b[j] - prev[j]) + Math.abs(b[j + 1] - prev[j + 1]) + Math.abs(b[j + 2] - prev[j + 2])
            if (dd > 90) {
              n++
              heat[k]++
            }
          }
          flips.push(n)
        }
        prev = b
      }
      // Paving-only pass: hide everything else, same orbit back.
      const shown = []
      scene.traverse((m) => {
        if ((m.isMesh || m.isInstancedMesh || m.isPoints || m.isLine || m.isSprite) && m.visible && !paving.getObjectById(m.id) && m !== paving) {
          m.visible = false
          shown.push(m)
        }
      })
      const keepBg = scene.background,
        keepFog = scene.fog
      scene.background = new keepBg.constructor(0xff00ff)
      scene.fog = null
      prev = null
      const pflips = []
      const pheat = new Uint16Array(w * h)
      for (let i = 0; i <= steps; i++) {
        const a = i ? -step : 0
        const c = Math.cos(a),
          s = Math.sin(a)
        const px = cam.position.x - pivot.x,
          pz = cam.position.z - pivot.z
        cam.position.x = pivot.x + px * c - pz * s
        cam.position.z = pivot.z + px * s + pz * c
        cam.lookAt(pivot)
        cam.updateMatrixWorld()
        r.render(scene, cam)
        const b = read()
        if (prev) {
          let n = 0
          for (let j = 0, k = 0; j < b.length; j += 4, k++) {
            const dd = Math.abs(b[j] - prev[j]) + Math.abs(b[j + 1] - prev[j + 1]) + Math.abs(b[j + 2] - prev[j + 2])
            if (dd > 90) {
              n++
              pheat[k]++
            }
          }
          pflips.push(n)
        }
        prev = b
      }
      // Paving pixels: anything not magenta in the paving-only picture.
      const mask = new Uint8Array(w * h)
      let maskN = 0
      for (let j = 0, k = 0; j < prev.length; j += 4, k++)
        if (!(prev[j] > 240 && prev[j + 1] < 15 && prev[j + 2] > 240)) {
          mask[k] = 1
          maskN++
        }
      scene.background = keepBg
      scene.fog = keepFog
      for (const m of shown) m.visible = true
      r.render(scene, cam)
      const last = read()
      // Flips on the road in the full picture (z-fighting with the ground under it shows here).
      let roadFlips = 0
      for (let k = 0; k < heat.length; k++) if (mask[k]) roadFlips += heat[k]
      // Heat map over the frame (flipped vertically: GL rows go bottom-up).
      const cv = document.createElement('canvas')
      cv.width = w
      cv.height = h
      const g = cv.getContext('2d')
      const img = g.createImageData(w, h)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const k = (h - 1 - y) * w + x,
            j = (y * w + x) * 4
          const grey = (last[k * 4] + last[k * 4 + 1] + last[k * 4 + 2]) / 9
          const hv = Math.min(255, heat[k] * 40),
            pv = Math.min(255, pheat[k] * 40)
          img.data[j] = Math.min(255, grey + hv)
          img.data[j + 1] = Math.min(255, grey + pv)
          img.data[j + 2] = grey
          img.data[j + 3] = 255
        }
      g.putImageData(img, 0, 0)
      const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1]
      const px = w * h
      return {
        w,
        h,
        all: +((med(flips) / px) * 1000).toFixed(3), // flips per thousand pixels per frame
        road: maskN ? +((roadFlips / steps / maskN) * 1000).toFixed(3) : 0, // per thousand road pixels per frame
        roadShare: +(maskN / px).toFixed(3),
        paving: +((med(pflips) / px) * 1000).toFixed(3),
        allMax: +((Math.max(...flips) / px) * 1000).toFixed(3),
        pavingMax: +((Math.max(...pflips) / px) * 1000).toFixed(3),
        heat: cv.toDataURL('image/png'),
      }
    },
    [steps, step],
  )
}
const results = {}
async function tour(browser, name, opts) {
  results[name] = {}
  for (const [spot, x, z, yaw] of spots)
    for (const [vname, zoom, pitch] of views) {
      const { ctx, page } = await start(browser, opts, { ...fresh(), track: 'main', tips: 255, ...nearest({ x, z }) })
      await page.evaluate(
        ([yaw, zoom, pitch]) => {
          const v = window.__t.view
          v.orbit((0.14 - yaw) / 0.006, (pitch - 0.275) / 0.004)
          v.zoom(zoom - v.distance)
        },
        [yaw, zoom, pitch],
      )
      await page.waitForTimeout(3500)
      await page.screenshot({ path: `${out}/${label}-${name}-${spot}-${vname}.png` })
      const m = await flicker(page)
      await writeFile(`${out}/${label}-${name}-${spot}-${vname}-heat.png`, Buffer.from(m.heat.split(',')[1], 'base64'))
      delete m.heat
      results[name][spot + '/' + vname] = m
      console.log(label, name, spot, vname, JSON.stringify(m))
      await ctx.close()
    }
}
// A short clip: pulled right out over the Forum, orbiting slowly (CLIP=1).
async function clip(browser, name, opts) {
  const dir = out + '/clip-tmp-' + name
  const { ctx, page } = await start(browser, { ...opts, recordVideo: { dir, size: opts.viewport || { width: 393, height: 852 } } }, { ...fresh(), track: 'main', tips: 255, viae: ['via-sacra'], ...nearest({ x: 32, z: 8.2 }) })
  await page.evaluate(() => {
    const v = window.__t.view
    v.orbit((0.14 + 2.05) / 0.006, 0)
    v.zoom(144 - v.distance)
  })
  await page.waitForTimeout(3000)
  await page.evaluate(
    () =>
      new Promise((res) => {
        const t0 = performance.now()
        const f = () => {
          window.__t.view.orbit(-0.35, 0)
          if (performance.now() - t0 < 6000) requestAnimationFrame(f)
          else res()
        }
        requestAnimationFrame(f)
      }),
  )
  const video = page.video()
  await ctx.close()
  const { rename, rm } = await import('node:fs/promises')
  await rename(await video.path(), `${out}/${label}-${name}-forum-far-orbit.webm`)
  await rm(dir, { recursive: true, force: true })
}
const phone = await webkit.launch()
if (!process.env.CLIP_ONLY) await tour(phone, 'iphone15', { ...devices['iPhone 15'] })
if (process.env.CLIP || process.env.CLIP_ONLY) await clip(phone, 'iphone15', { ...devices['iPhone 15'] })
await phone.close()
if (process.env.CLIP_ONLY) {
  server.close()
  process.exit(0)
}
if (!process.env.PHONE_ONLY) {
  const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
  await tour(chrome, 'desktop', { viewport: { width: 1440, height: 900 } })
  await chrome.close()
}
await writeFile(`${out}/${label}-flicker.json`, JSON.stringify(results, null, 1))
server.close()
assert.deepEqual(errors, [], 'no page errors')
// Round 14 fix: before it, the road over the Forum flipped 48-75 per mille of
// its pixels per step pulled right out; after it, under 5.
{
  const max = Number(process.env.MAX || 10)
  for (const [dev, r] of Object.entries(results))
    for (const [k, m] of Object.entries(r)) assert.ok(m.road <= max, `${dev} ${k}: road flicker ${m.road} per mille > ${max}`)
}
console.log('round14 shimmer done:', out)
