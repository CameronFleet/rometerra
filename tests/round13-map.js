// Round 13: the full-screen city map. WebKit at iPhone size (390x844) and
// Chrome at 1440x900: HUD hidden, filters, search, list focus, pinch / wheel /
// double-tap zoom, inertia, the drawer, closing with X / Esc / M, and walking
// from the map. Screenshots go to OUT (default screenshots/round13-map).
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || 'screenshots/round13-map'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
const save = { ...fresh(), track: 'main', tips: 31, intro: 99, mapZoom: 1.5, bag: { bread: 3 } }
let slot = 0
async function start(page) {
  slot++
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(12000)
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search === '?slot=' + i) localStorage.setItem(k, JSON.stringify(d))
    },
    [saveKey, save, slot],
  )
  await page.goto(url + '/?slot=' + slot, { timeout: 60000 }) // generous: the machine is shared
  await page.click('#begin')
  await page.waitForTimeout(1200)
}
const view = (page) => page.evaluate(() => ({ ...document.querySelector('#city').mapView, ratio: +document.querySelector('#city').dataset.ratio, tier: +document.querySelector('#city').dataset.tier }))
const hudHidden = (page) =>
  page.evaluate(() =>
    ['#profile', '#health', '#radar', '#mp', '#expand', '#trail', 'nav', '#bearing'].every((q) => {
      const el = document.querySelector(q)
      return !el || getComputedStyle(el).visibility === 'hidden' || el.offsetParent === null
    }),
  )
const covers = (page) =>
  page.evaluate(() => {
    const r = document.querySelector('#veil section').getBoundingClientRect()
    return r.left <= 0 && r.top <= 0 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1
  })
// Synthetic pointer gestures on the canvas (touch or mouse).
const gesture = (page, kind, args = {}) =>
  page.evaluate(
    async ([kind, args]) => {
      const el = document.querySelector('#city'),
        r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2,
        cy = r.top + r.height / 2
      const fire = (type, id, x, y, pointerType = 'touch') =>
        el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType, clientX: x, clientY: y, bubbles: true, isPrimary: id === 1 }))
      const wait = (ms) => new Promise((f) => setTimeout(f, ms))
      if (kind === 'pinch') {
        const { from, to } = args
        fire('pointerdown', 1, cx - from, cy)
        fire('pointerdown', 2, cx + from, cy)
        for (let i = 1; i <= 10; i++) {
          const g = from + ((to - from) * i) / 10
          fire('pointermove', 1, cx - g, cy)
          fire('pointermove', 2, cx + g, cy)
          await wait(16)
        }
        fire('pointerup', 1, cx - to, cy)
        fire('pointerup', 2, cx + to, cy)
      } else if (kind === 'fling') {
        fire('pointerdown', 1, cx, cy, args.type)
        for (let i = 1; i <= 8; i++) {
          fire('pointermove', 1, cx - i * 18, cy, args.type)
          await wait(12)
        }
        fire('pointerup', 1, cx - 8 * 18, cy, args.type)
      } else if (kind === 'doubletap') {
        for (let i = 0; i < 2; i++) {
          fire('pointerdown', 1, cx + 30, cy + 20, args.type)
          fire('pointerup', 1, cx + 30, cy + 20, args.type)
          await wait(90)
        }
      } else if (kind === 'wheel') {
        el.dispatchEvent(new WheelEvent('wheel', { deltaY: args.dy, ctrlKey: !!args.ctrl, clientX: cx, clientY: cy, bubbles: true, cancelable: true }))
      }
    },
    [kind, args],
  )
async function checks(page, phone, tag) {
  const shot = (name) => page.screenshot({ path: out + '/' + tag + '-' + name + '.png' })
  const tap = (sel) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click())
  // Open from the minimap's expand arrow: full screen, no HUD.
  await tap('#expand')
  await page.waitForSelector('#city')
  await page.waitForTimeout(500)
  assert.ok(await page.locator('body.mapOpen').count(), tag + ': map open')
  assert.ok(await hudHidden(page), tag + ': HUD hidden')
  assert.ok(await covers(page), tag + ': map covers the screen')
  const box = await page.locator('#city').boundingBox()
  assert.ok(box.height > 800, tag + ': canvas fills the height')
  if (phone) assert.ok(box.width >= 389, 'phone canvas is full width')
  else assert.ok(box.width > 1000, 'desktop canvas beside the sidebar')
  assert.ok(await page.locator('#veil .close').isVisible(), tag + ': close X')
  await shot('open')
  // Zoomed out: few pins (tier 0).
  await tap('[data-act="zoom 0"]')
  await page.waitForTimeout(500)
  const v0 = await view(page)
  assert.equal(v0.tier, 0)
  const pins0 = await page.evaluate(() => document.querySelector('#city').pins.length)
  await shot('zoomed-out')
  // Pinch (phone) or wheel (desktop) zooms in; more pins appear.
  if (phone) await gesture(page, 'pinch', { from: 40, to: 150 })
  else for (let i = 0; i < 4; i++) await gesture(page, 'wheel', { dy: -100 })
  await page.waitForTimeout(300)
  const v1 = await view(page)
  assert.ok(v1.scale > v0.scale * 1.8, tag + ': zoom in ' + v0.scale + ' → ' + v1.scale)
  if (!phone) {
    // Trackpad pinch arrives as ctrlKey wheel and zooms faster.
    const before = (await view(page)).scale
    await gesture(page, 'wheel', { dy: -20, ctrl: true })
    await page.waitForTimeout(100)
    assert.ok((await view(page)).scale > before * 1.2, 'ctrl-wheel pinch')
    await gesture(page, 'wheel', { dy: 20, ctrl: true })
    await page.waitForTimeout(150)
  }
  // Double-tap zooms in at the point.
  const v2a = await view(page)
  await gesture(page, 'doubletap', { type: phone ? 'touch' : 'mouse' })
  await page.waitForTimeout(450)
  const v2 = await view(page)
  assert.ok(v2.scale > v2a.scale * 1.7, tag + ': double-tap zoom ' + v2a.scale + ' → ' + v2.scale)
  const pins2 = await page.evaluate(() => document.querySelector('#city').pins.length)
  assert.ok(v2.tier >= 1 && pins2 > 0, 'more detail when zoomed in (' + pins0 + ' → ' + pins2 + ')')
  await shot('zoomed-in')
  // Fling: the view keeps gliding after release (inertia), then stops.
  const f0 = await view(page)
  await gesture(page, 'fling', { type: phone ? 'touch' : 'mouse' })
  const f1 = await view(page)
  await page.waitForTimeout(250)
  const f2 = await view(page)
  assert.ok(f2.x > f1.x + 1, tag + ': inertia carries on (' + f0.x + ', ' + f1.x + ', ' + f2.x + ')')
  // Inertia stops: two reads 300 ms apart agree. Polled (up to 15 s) because a loaded machine drops frames.
  let still = false
  for (let end = Date.now() + 15000; !still && Date.now() < end; ) {
    const f3 = await view(page)
    await page.waitForTimeout(300)
    still = (await view(page)).x === f3.x
  }
  assert.ok(still, 'inertia stops')
  // Can't lose the city: drag far away, still clamped.
  for (let i = 0; i < 6; i++) await gesture(page, 'fling', { type: phone ? 'touch' : 'mouse' })
  await page.waitForTimeout(1500)
  const far = await view(page)
  assert.ok(far.x < 1400, 'clamped: ' + far.x)
  // Drawer (phone) / sidebar (desktop): filters with counts.
  if (phone) {
    assert.ok(!(await page.locator('#mapSearch').isVisible()), 'drawer starts closed')
    await tap('#mapHandle')
    await page.waitForTimeout(350)
    assert.ok(await page.locator('#mapSearch').isVisible(), 'drawer opens')
    await shot('drawer')
  } else assert.ok(await page.locator('#mapSide').isVisible(), 'desktop sidebar visible')
  const count = (f) => page.locator('[data-act="filter ' + f + '"] b').textContent().then(Number)
  assert.ok((await count('rival')) >= 12 && (await count('landmark')) > 100 && (await count('quest')) > 0)
  // Round 14: Cacus's arena is always on the map (solo and offline fights), so the boss filter is always there.
  assert.equal(await page.locator('[data-act="filter errand"]').count(), 1, 'errands listed, Cacus among them')
  // Toggle rivals off and on.
  await tap('[data-act="filter rival"]')
  assert.equal(await page.locator('[data-act="filter rival"]').getAttribute('aria-pressed'), 'false')
  assert.equal(await page.locator('#mapList .mrow[data-key^="zone:"]').count(), 0, 'rivals left the list')
  await tap('[data-act="filter rival"]')
  assert.ok((await page.locator('#mapList .mrow[data-key^="zone:"]').count()) >= 12, 'rivals back')
  assert.ok((await page.locator('#mapList .mrow.hostile').count()) >= 6, 'aggressive rivals marked')
  // "only" (the old Rivals tab).
  await tap('[data-act="layer Rivals"]')
  assert.equal(await page.locator('[data-act="filter landmark"]').getAttribute('aria-pressed'), 'false')
  await shot('filters-rivals')
  await tap('[data-act="layer Places"]')
  // Search, then pick a result: pans and zooms to it, highlights it, offers Walk there.
  await page.locator('#mapSearch').fill('colos')
  await page.waitForTimeout(250)
  const hits = await page.locator('#mapList .mrow').count()
  assert.ok(hits >= 1 && hits < 10, 'search narrows the list: ' + hits)
  await shot('search')
  const before = await view(page)
  await tap('#mapList [data-act="mapfocus go:colosseum"]')
  await page.waitForTimeout(600)
  const at = await view(page)
  const target = await page.evaluate(() => document.querySelector('#city').pins.find((q) => q.e.key === 'go:colosseum'))
  assert.ok(target, 'colosseum pin drawn')
  assert.ok(Math.hypot(at.x - 276, at.z - 99) < 60, 'panned to the Colosseum: ' + at.x + ',' + at.z)
  assert.ok(at.scale >= before.scale, 'zoomed in or kept zoom')
  if (phone) assert.ok(!(await page.locator('#mapSearch').isVisible()), 'drawer slides away on pick')
  assert.ok(await page.locator('#destination [data-act="go colosseum"]').isVisible(), 'Walk there offered')
  await shot('focused')
  await page.evaluate(() => {
    const i = document.querySelector('#mapSearch')
    i.value = ''
    i.dispatchEvent(new Event('input'))
  })
  // Tap a pin on the canvas: the card follows it.
  const pin = await page.evaluate(() => {
    const el = document.querySelector('#city'),
      r = el.getBoundingClientRect()
    const q = el.pins.find((v) => v.e.f === 'landmark' && v.x > 60 && v.x < el.width - 120 && v.y > 200 && v.y < el.height - 400)
    return q && { key: q.e.key, x: r.left + (q.x * r.width) / el.width, y: r.top + (q.y * r.height) / el.height }
  })
  assert.ok(pin, 'a landmark pin on screen')
  if (phone) await page.touchscreen.tap(pin.x, pin.y)
  else await page.mouse.click(pin.x, pin.y)
  await page.waitForTimeout(400)
  assert.ok(await page.locator('#destination:not([hidden]) .action').isVisible(), 'pin tap shows the card')
  // Close with X, reopen with Settings → Map (phone) or M (desktop), close with Esc / M.
  await tap('#veil .close')
  await page.waitForTimeout(250)
  assert.ok(await page.locator('#veil').isHidden(), 'X closes')
  assert.equal(await page.locator('body.mapOpen').count(), 0, 'HUD back')
  if (!phone) {
    await page.keyboard.press('m')
    await page.waitForTimeout(400)
    assert.ok(await page.locator('body.mapOpen').count(), 'M opens')
    const kept = await view(page)
    assert.ok(Math.abs(kept.x - at.x) < 400, 'view remembered between opens')
    await page.keyboard.press('=')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(250)
    assert.ok(await page.locator('#veil').isHidden(), 'Esc closes')
    await page.keyboard.press('m')
    await page.waitForTimeout(400)
    await page.keyboard.press('m')
    await page.waitForTimeout(250)
    assert.ok(await page.locator('#veil').isHidden(), 'M closes')
  }
  // Walk from the map: open, tap open ground near Lucius, confirm Walk here.
  if (phone) {
    await tap('[data-open="Settings"]:visible')
    await page.waitForTimeout(400)
    await tap('#veil [data-open="Map"]')
  } else await page.keyboard.press('m')
  await page.waitForTimeout(500)
  await tap('[data-act="mapme"]')
  await page.waitForTimeout(500)
  const a = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const spot = await page.evaluate(() => {
    const el = document.querySelector('#city'),
      r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2 + 40, y: r.top + r.height / 2 - 70 }
  })
  if (phone) await page.touchscreen.tap(spot.x, spot.y)
  else await page.mouse.click(spot.x, spot.y)
  await page.waitForTimeout(400)
  await tap('#destination .action.primary')
  await page.waitForTimeout(250)
  assert.ok(await page.locator('#veil').isHidden(), 'walking closes the map')
  await page.waitForTimeout(1800)
  const b = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const moving = await page.locator('body.moving').count()
  assert.ok(moving || Math.hypot(b.x - a.x, b.z - a.z) > 0.5, tag + ': Lucius walks from the map')
  // Old saves keep their minimap zoom key.
  assert.equal(b.mapZoom, 1.5, 'minimap zoom kept')
  await shot('walking')
}

const wk = await webkit.launch()
try {
  const page = await wk.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await start(page)
  await checks(page, true, 'iphone')
  await page.close()
} finally {
  await wk.close()
}
const ch = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await ch.newPage({ viewport: { width: 1440, height: 900 } })
  await start(page)
  await checks(page, false, 'desktop')
  await page.close()
} finally {
  await ch.close()
  server.close()
}
assert.deepEqual(errors, [])
console.log('Round 13 map: WebKit iPhone and Chrome desktop passed')
