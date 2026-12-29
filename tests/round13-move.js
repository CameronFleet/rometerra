// Round 13 (movement and camera): diagonal keys, straight tap-to-walk routes,
// the touch joystick, and the street camera beside walls. Desktop Chrome at
// 1440x900 plus iPhone 15 and iPhone 13 sizes in WebKit.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { turns } from '../src/player/movement.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round13-move'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
const save = (x, z, extra = {}) => ({ ...fresh(), track: 'main', tips: 255, x, z, ...extra })
// Spots beside walls: north of an oil shop, east of it, an insula, a temple shop.
const walls = [
  [41, -28, 'shop'],
  [49, -21, 'shopside'],
  [-45, 43, 'insula'],
  [0, 79, 'temple'],
]
let slot = 0
async function start(browser, opts, data) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  // Expose a small probe (like round 9 and 11 do) without shipping it.
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({
      response,
      body: (await response.text()) + '\nwindow.__t={travel,get path(){return path},p,s,get view(){return view}}',
    })
  })
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search === '?slot=' + i && d && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, data, slot],
  )
  await page.goto(url + '/?slot=' + slot)
  await page.click('#begin')
  await page.waitForTimeout(1200)
  return { ctx, page }
}
const pos = (page) => page.evaluate(() => ({ x: window.__t.p.x, z: window.__t.p.z }))
const lens = (page) => page.evaluate(() => window.__t.view.lens)
const shot = (page, name) => page.screenshot({ path: out + '/' + name + '.png' })
const overlap = (a, b) => a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

async function walkAcross(page) {
  // Tap-to-walk across the open plaza: the route bends at most once.
  const result = await page.evaluate(async () => {
    const t = window.__t
    t.travel({ x: 9, z: 14 })
    const legs = t.path.map((q) => ({ x: q.x, z: q.z }))
    const walked = []
    await new Promise((res) => {
      const iv = setInterval(() => {
        walked.push({ x: t.p.x, z: t.p.z })
        if (!t.path.length) {
          clearInterval(iv)
          res()
        }
      }, 40)
    })
    return { legs, walked, end: { x: t.p.x, z: t.p.z } }
  })
  assert.ok(result.legs.length <= 3, 'straight legs: ' + JSON.stringify(result.legs))
  assert.ok(turns([{ x: -8, z: 0 }, ...result.legs]) <= 1, 'at most one bend across the plaza')
  assert.deepEqual(result.end, { x: 9, z: 14 }, 'arrives')
  return result
}

async function orbitWalls(page, tag, orbit) {
  for (const [x, z, name] of walls) {
    await page.evaluate(([x, z]) => {
      window.__t.travel(null)
      Object.assign(window.__t.p, { x, z })
    }, [x, z])
    await page.waitForTimeout(700)
    for (let i = 0; i < 8; i++) {
      await orbit()
      await page.waitForTimeout(650)
      const l = await lens(page)
      assert.ok(!l.solid, `${tag} ${name} orbit ${i}: eye inside a building ` + JSON.stringify(l))
      if (i % 3 === 0) await shot(page, `walls-${tag}-${name}-${i}`)
    }
  }
}

// Desktop Chrome.
const chrome = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const { ctx, page } = await start(chrome, { viewport: { width: 1440, height: 900 } }, save(-8, 0))
  assert.ok(await page.locator('#stick').isHidden(), 'no joystick on desktop')
  // Diagonal keys cover the same ground as a single key, in the diagonal direction.
  const hold = async (keys, ms = 800) => {
    const a = await pos(page)
    for (const k of keys) await page.keyboard.down(k)
    await page.waitForTimeout(ms)
    for (const k of keys) await page.keyboard.up(k)
    await page.waitForTimeout(250)
    const b = await pos(page)
    return { dx: b.x - a.x, dz: b.z - a.z, d: Math.hypot(b.x - a.x, b.z - a.z) }
  }
  const straight = await hold(['w'])
  await hold(['s'])
  const diagonal = await hold(['w', 'd'])
  await hold(['s', 'a'])
  assert.ok(straight.d > 2, 'W walks ' + straight.d)
  assert.ok(diagonal.d > straight.d * 0.8 && diagonal.d < straight.d * 1.25, `diagonal ${diagonal.d} vs straight ${straight.d}`)
  const angle = Math.acos((straight.dx * diagonal.dx + straight.dz * diagonal.dz) / (straight.d * diagonal.d))
  assert.ok(Math.abs(angle - Math.PI / 4) < 0.25, 'W+D heads 45 degrees off W: ' + angle)
  // Tap-to-walk.
  await page.evaluate(() => Object.assign(window.__t.p, { x: -8, z: 0 }))
  await walkAcross(page)
  await page.evaluate(() => window.__t.travel({ x: -8, z: 0 }))
  await page.waitForTimeout(350)
  await shot(page, 'path-desk')
  await page.waitForFunction(() => !window.__t.path.length, null, { timeout: 15000 })
  // Walls with the camera orbiting (arrow keys), at the default and a close zoom.
  const arrow = async () => {
    await page.keyboard.down('ArrowLeft')
    await page.waitForTimeout(260)
    await page.keyboard.up('ArrowLeft')
  }
  await orbitWalls(page, 'desk', arrow)
  await page.evaluate(() => window.__t.view.zoom(-17))
  await orbitWalls(page, 'desk-close', arrow)
  await ctx.close()
} finally {
  await chrome.close()
}

// iPhone sizes in WebKit.
const phone = await webkit.launch()
try {
  for (const [label, opts] of [
    ['iphone15', { ...devices['iPhone 15'] }],
    ['iphone13', { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }],
  ]) {
    const { ctx, page } = await start(phone, opts, save(-8, 0))
    const stick = page.locator('#stick')
    assert.ok(await stick.isVisible(), label + ': joystick shown on touch')
    const ring = await stick.boundingBox()
    for (const q of ['#trail', 'nav', '#radar', '#profile', '#fieldEat', '#mp', '#mpLog']) {
      const el = page.locator(q).first()
      if (!(await el.count()) || !(await el.isVisible())) continue
      assert.ok(!overlap(ring, await el.boundingBox()), `${label}: joystick clear of ${q}`)
    }
    assert.ok(ring.x >= 0 && ring.y > opts.viewport.height * 0.4, label + ': in the lower-left thumb zone')
    await shot(page, 'joystick-' + label)
    // Drive the stick with touch pointer events: up walks away from the camera.
    const push = async (dx, dy, ms) => {
      const a = await pos(page)
      const yaw = await page.evaluate(() => window.__t.view.bearing)
      await page.evaluate(
        async ([dx, dy, ms]) => {
          const el = document.querySelector('#stick'),
            r = el.getBoundingClientRect(),
            cx = r.left + r.width / 2,
            cy = r.top + r.height / 2
          const fire = (type, x, y) =>
            el.dispatchEvent(new PointerEvent(type, { pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true }))
          fire('pointerdown', cx, cy)
          for (let i = 1; i <= 6; i++) fire('pointermove', cx + (dx * i) / 6, cy + (dy * i) / 6)
          await new Promise((r) => setTimeout(r, ms))
          fire('pointerup', cx + dx, cy + dy)
        },
        [dx, dy, ms],
      )
      await page.waitForTimeout(250)
      const b = await pos(page)
      return { d: Math.hypot(b.x - a.x, b.z - a.z), dx: b.x - a.x, dz: b.z - a.z, yaw }
    }
    const walk = await push(0, -26, 900)
    assert.ok(walk.d > 1.5, label + ': stick walks ' + walk.d)
    // Forward is away from the camera: (-sin yaw, -cos yaw).
    const fwd = (-Math.sin(walk.yaw) * walk.dx - Math.cos(walk.yaw) * walk.dz) / walk.d
    assert.ok(fwd > 0.9, label + ': stick up walks forward ' + fwd)
    await push(0, 26, 900)
    const run = await push(0, -70, 900)
    assert.ok(run.d > walk.d * 1.5, `${label}: rim runs (${run.d} vs ${walk.d})`)
    await push(0, 70, 900)
    // Held-state screenshot.
    await page.evaluate(() => {
      const el = document.querySelector('#stick'),
        r = el.getBoundingClientRect()
      el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 32, pointerType: 'touch', isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true }))
      el.dispatchEvent(new PointerEvent('pointermove', { pointerId: 32, pointerType: 'touch', isPrimary: true, clientX: r.left + r.width / 2 + 22, clientY: r.top + r.height / 2 - 30, bubbles: true }))
    })
    await page.waitForTimeout(500)
    await shot(page, 'joystick-held-' + label)
    await page.evaluate(() => document.querySelector('#stick').dispatchEvent(new PointerEvent('pointerup', { pointerId: 32, bubbles: true })))
    // Drag-to-orbit elsewhere still turns the camera.
    const w = opts.viewport.width,
      h = opts.viewport.height
    const yaw0 = await page.evaluate(() => window.__t.view.yaw)
    await page.mouse.move(w * 0.6, h * 0.45)
    await page.mouse.down()
    await page.mouse.move(w * 0.6 + 120, h * 0.45, { steps: 10 })
    await page.mouse.up()
    assert.ok(Math.abs((await page.evaluate(() => window.__t.view.yaw)) - yaw0) > 0.3, label + ': drag still orbits')
    // Tap-to-walk elsewhere still walks.
    await page.waitForTimeout(600)
    await page.touchscreen.tap(w * 0.62, h * 0.5)
    await page.waitForTimeout(300)
    const tapped = await page.evaluate(() => window.__t.path.length > 0 || document.body.classList.contains('moving'))
    assert.ok(tapped, label + ': tap still walks')
    await page.waitForFunction(() => !window.__t.path.length, null, { timeout: 15000 })
    // Tap-to-walk route across the plaza.
    await page.evaluate(() => Object.assign(window.__t.p, { x: -8, z: 0 }))
    await walkAcross(page)
    await page.evaluate(() => window.__t.travel({ x: -8, z: 0 }))
    await page.waitForTimeout(350)
    await shot(page, 'path-' + label)
    await page.waitForFunction(() => !window.__t.path.length, null, { timeout: 15000 })
    // Walls with drag-orbit.
    const drag = async () => {
      await page.mouse.move(w * 0.55, h * 0.42)
      await page.mouse.down()
      await page.mouse.move(w * 0.55 + 70, h * 0.42, { steps: 6 })
      await page.mouse.up()
    }
    await orbitWalls(page, label, drag)
    // Settings → Joystick off hides it and survives a reload.
    await page.locator('[data-open="Settings"]:visible').tap()
    await page.waitForSelector('#stickPref')
    await page.selectOption('#stickPref', 'off')
    await page.locator('#veil .close').first().tap()
    await page.waitForTimeout(400)
    assert.ok(await stick.isHidden(), label + ': Settings turns the joystick off')
    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).stick, saveKey)
    assert.equal(saved, false, label + ': saved')
    await page.reload()
    await page.click('#begin')
    await page.waitForTimeout(900)
    assert.ok(await stick.isHidden(), label + ': still off after reload')
    await ctx.close()
  }
  // Old saves (fixtures from earlier rounds) load with the joystick on.
  for (const sha of ['1af1a41', 'a30406d', 'ceac67b']) {
    const legacy = JSON.parse(await readFile(new URL('./fixtures/' + sha + '.json', import.meta.url), 'utf8'))
    const { ctx, page } = await start(phone, { ...devices['iPhone 15'] }, legacy)
    await page.waitForTimeout(400)
    assert.ok(await page.locator('#stick').isVisible() || (await page.locator('#veil section').count()), sha + ' loads')
    await ctx.close()
  }
} finally {
  await phone.close()
}
server.close()
assert.deepEqual(errors, [], 'no page errors')
console.log('round13 move: all checks passed · screenshots in ' + out)
