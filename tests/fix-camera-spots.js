// Graphics test A9 (21 Dec): "the camera fills the screen with a head, wall or roof" at the Argiletum, the Subura, the
// Tabularium and the Temple of Claudius. As a player does it: Lucius walks in from a few metres off by a tap on the
// minimap, then the camera is turned right round (and tipped down and up) by real drags on the canvas. For each view
// Lucius is drawn with and without the city into a small picture, so the check knows how much of him can be seen.
// Fails if the lens is nearer than 3.9 m to his head, he fills over a quarter of the screen, or under a tenth of
// him shows (behind something that did not fade).
// SIZE=iphone|landscape|desktop · ONLY=claudius,... · OUT=dir (pictures) · SOFT=1 (list, don't fail)
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { saveKey } from '../src/game/game.js'
import { boot, wait, sizes } from './m1-helpers.js'
const spots = { argiletum: [62, -60], subura: [79, -19], tabularium: [-60, -40], claudius: [306, 275],
  // 22 Dec: the landmark buildings: on the steps, between the columns, at the door, behind.
  portunus: [-178, 163], roundtemple: [-178, 198], betweentemples: [-180, 187], records: [-86, -42], recordsback: [-92, -70] }
const only = process.env.ONLY?.split(','),
  out = process.env.OUT
if (out) await mkdir(out, { recursive: true })
const env = await boot()
const contexts = {
  iphone: { ...env.devices['iPhone 13'], ...sizes.iphone },
  landscape: { ...env.devices['iPhone 13'], ...sizes.iphone, viewport: { width: 734, height: 343 } },
  desktop: sizes.desktop,
}
const faults = []
let views = 0
async function run(size) {
  const ctx = await env.browser.newContext(contexts[size])
  const page = await ctx.newPage()
  page.on('pageerror', (e) => faults.push(size + ' page error: ' + e.message))
  const patch = (file, edit) => page.route('**/' + file, async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: edit(await response.text()) })
  })
  await patch('main.js', (t) => t + '\nwindow.__t={travel,p,s,close,mini,mapTarget,get path(){return path},get view(){return view}}')
  await patch('view.js', (t) => t.replace('    dress,\n', '    dress,\n    get heroBody() { return hero.g },\n    get streetLens() { return camera },\n'))
  const s = JSON.parse(await readFile('tests/fixtures/v3-m1-veteran.json', 'utf8'))
  Object.assign(s, { calendar: 19, x: 0, z: 3 })
  delete s.errand
  await page.addInitScript(([k, v]) => {
    localStorage.setItem(k, v)
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, JSON.stringify(s)])
  await page.goto(env.url)
  await page.click('#begin')
  await wait(1500)
  await page.addStyleTag({ content: '#viaCard,#questCard,#film,#labels,#callout{display:none!important}' })
  const W = contexts[size].viewport.width,
    H = contexts[size].viewport.height
  for (const [name, [x, z]] of Object.entries(spots)) {
    if (only && !only.includes(name)) continue
    // Start on open ground 8 to 14 m off, and tap the minimap where the spot is.
    const tap = await page.evaluate(async ([x, z]) => {
      const { walkable } = await import('/world.js')
      const { roomAt } = await import('/camera.js')
      const t = window.__t
      t.close()
      t.travel(null)
      const ok = (x, z) => walkable(Math.round(x), Math.round(z)) && !roomAt({ x, z })
      search: for (const r of [12, 9, 14, 6, 17])
        for (let k = 0; k < 8; k++) {
          const q = { x: Math.round(x + r * Math.sin((k * Math.PI) / 4)), z: Math.round(z + r * Math.cos((k * Math.PI) / 4)) }
          if (ok(q.x, q.z)) {
            Object.assign(t.p, q)
            break search
          }
        }
      t.view.reset()
      await new Promise((r) => setTimeout(r, 1200))
      const b = document.querySelector('#radar').getBoundingClientRect()
      let best = null
      for (let cx = b.left + 6; cx < b.right - 6; cx += 2)
        for (let cy = b.top + 6; cy < b.bottom - 6; cy += 2) {
          const n = t.mapTarget(t.mini, { clientX: cx, clientY: cy, currentTarget: document.querySelector('#radar'), target: t.mini })
          if (!n || n.id || n.type || n.objective || n.tale != null) continue
          const d = Math.hypot(n.x - x, n.z - z)
          if (!best || d < best.d) best = { d, cx, cy }
        }
      return best
    }, [x, z])
    if (tap) await (size === 'desktop' ? page.mouse.click(tap.cx, tap.cy) : page.touchscreen.tap(tap.cx, tap.cy))
    const look = async (label) => {
      const r = await page.evaluate(async () => {
        const T = await import('/node_modules/three/build/three.module.js')
        const { elevation: hill } = await import('/geography.js')
        const { deck } = await import('/landmarks.js')
        const elevation = (x, z) => hill(x, z) + deck(x, z)
        const { view, p } = window.__t,
          l = view.lens,
          w = 120,
          h = Math.round((120 * innerHeight) / innerWidth),
          R = view.renderer
        const rt = (window.__rt ??= new T.WebGLRenderTarget(w, h))
        const snap = () => {
          const px = new Uint8Array(w * h * 4)
          R.setRenderTarget(rt)
          R.render(view.scene, view.streetLens)
          R.readRenderTargetPixels(rt, 0, 0, w, h, px)
          R.setRenderTarget(null)
          return px
        }
        const count = (a, b) => {
          let n = 0
          for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 14) n++
          return n
        }
        const him = view.heroBody
        const a = snap()
        him.visible = false
        const b = snap()
        const rest = view.scene.children.filter((o) => o !== him && !o.isLight && o.visible)
        for (const o of rest) o.visible = false
        const d = snap()
        him.visible = true
        const c = snap()
        for (const o of rest) o.visible = true
        return { p: [p.x, p.z].map((v) => +v.toFixed(1)), lens: [l.x, l.y, l.z].map((v) => +v.toFixed(1)), d: +Math.hypot(l.x - p.x, l.y - elevation(p.x, p.z) - 1.95, l.z - p.z).toFixed(2), seen: count(a, b), whole: count(c, d), all: w * h, faded: l.faded }
      })
      views++
      const bad = []
      if (r.d < 3.9) bad.push('lens ' + r.d + ' m from his head')
      if (r.whole > r.all * 0.25) bad.push('Lucius fills ' + Math.round((100 * r.whole) / r.all) + '% of the screen')
      if (r.seen < r.whole * 0.1 || !r.whole) bad.push('Lucius is hidden (' + r.seen + ' of ' + r.whole + ')')
      for (const b of bad) faults.push(`${size} ${name} ${label}: ${b}`)
      if (process.env.VERBOSE || bad.length) console.log(size, name, label, JSON.stringify(r), bad.join('; '))
      if (out) await page.screenshot({ path: `${out}/${size}-${name}-${label}.png` })
    }
    // On the way in, then where he stops.
    for (let k = 0; k < 3; k++) {
      await wait(350)
      await look('walk' + k)
    }
    for (let k = 0; k < 20 && (await page.evaluate(() => window.__t.path.length)); k++) await wait(300)
    // Stand exactly on the tester's spot (or the nearest open metre).
    await page.evaluate(async ([x, z]) => {
      const { walkable } = await import('/world.js')
      const t = window.__t
      t.close()
      t.travel(null)
      for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) {
        const q = { x: Math.round(x + r * Math.sin((k * Math.PI) / 4)), z: Math.round(z + r * Math.cos((k * Math.PI) / 4)) }
        if (walkable(q.x, q.z)) return Object.assign(t.p, q)
      }
    }, [x, z])
    // Turn right round, a twelfth at a time (0.006 rad a pixel): real drags on the street, clear of the controls.
    const drag = async (dx, dy) => {
      const y0 = H * 0.5 - dy / 2,
        x0 = W * 0.5 - dx / 2
      await page.mouse.move(x0, y0)
      await page.mouse.down()
      for (let i = 1; i <= 6; i++) await page.mouse.move(x0 + (dx * i) / 6, y0 + (dy * i) / 6)
      await page.mouse.up()
      await page.evaluate(() => document.querySelector('#veil').hidden || window.__t.close())
      await wait(850)
    }
    for (const [tip, dy] of [['', 0], ['low', -60]]) {
      if (dy) await drag(0, dy)
      for (let k = 0; k < 12; k++) {
        await look('turn' + tip + k)
        await drag(87.3, 0)
      }
    }
  }
  await ctx.close()
}
try {
  for (const size of process.env.SIZE ? process.env.SIZE.split(',') : ['iphone', 'desktop']) await run(size)
  console.log(views, 'views,', faults.length, 'faults')
  for (const f of faults) console.log('  ' + f)
  if (!process.env.SOFT) assert.equal(faults.length, 0, faults.length + ' camera faults')
} finally {
  await env.close()
}
