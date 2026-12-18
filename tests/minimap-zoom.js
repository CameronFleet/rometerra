// Round 11.1: minimap zoom (buttons, pinch, wheel), remembered, separate from the corner resize.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.OUT || 'screenshots/round11-1'
await mkdir(out, { recursive: true })
const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.setDefaultTimeout(12000)
const shot = async (name, ms = 700) => {
  await page.waitForTimeout(ms)
  console.log(name)
  return page.screenshot({ path: out + '/' + name + '.png' })
}
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const rect = (sel) => page.locator(sel).boundingBox()
const scale = () => page.evaluate(() => document.querySelector('#radar canvas').mapView.scale)
let slot = 0
async function start(s) {
  slot++
  await page.addInitScript(
    ([k, data, i]) => {
      if (location.search === '?slot=' + i && data) localStorage.setItem(k, JSON.stringify(data))
    },
    [saveKey, s, slot],
  )
  await page.goto('http://127.0.0.1:' + server.address().port + '/?slot=' + slot)
  await page.locator('#begin').tap()
  await page.waitForTimeout(600)
}
async function pinch(from, to) {
  const r = await rect('#radar'),
    cx = r.x + r.width / 2,
    cy = r.y + r.height / 2
  await page.evaluate(
    ([cx, cy, from, to]) => {
      const el = document.querySelector('#radar')
      const fire = (type, id, x) =>
        el.dispatchEvent(
          new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: cy, bubbles: true, isPrimary: id === 1 }),
        )
      fire('pointerdown', 1, cx - from)
      fire('pointerdown', 2, cx + from)
      for (let i = 1; i <= 10; i++) {
        const g = from + ((to - from) * i) / 10
        fire('pointermove', 1, cx - g)
        fire('pointermove', 2, cx + g)
      }
      fire('pointerup', 1, cx - to)
      fire('pointerup', 2, cx + to)
      el.dispatchEvent(new MouseEvent('click', { clientX: cx + to, clientY: cy, bubbles: true }))
    },
    [cx, cy, from, to],
  )
}
try {
  // An old save with no mapZoom loads at the original scale.
  await start({ ...fresh(), track: 'main', tips: 15, radar: 194 })
  assert.equal(await page.locator('#resize span').count(), 0, 'corner glyph removed')
  const base = await scale()
  await shot('minimap-default')
  await page.locator('#mapZoom [data-z="in"]').tap()
  await page.locator('#mapZoom [data-z="in"]').tap()
  await page.waitForTimeout(900)
  assert.ok((await scale()) > base * 1.9, 'buttons zoom in')
  assert.equal(await page.locator('body.moving').count(), 0, 'zoom tap does not walk')
  await shot('minimap-zoomed-in')
  for (let i = 0; i < 8 && !(await page.locator('#mapZoom [data-z="out"]').isDisabled()); i++)
    await page.locator('#mapZoom [data-z="out"]').tap()
  await page.waitForTimeout(1000)
  assert.ok((await scale()) < base * 0.5, 'buttons zoom out to the district')
  assert.ok(await page.locator('#mapZoom [data-z="out"]').isDisabled(), 'out button clamps')
  await shot('minimap-zoomed-out')
  // Pinch out on the minimap zooms in and does not count as a tap to walk.
  const before = (await state()).mapZoom
  await pinch(20, 70)
  await page.waitForTimeout(900)
  const after = await page.evaluate(() => document.querySelector('#radar canvas').zoom)
  assert.ok(after > before * 2, 'pinch zooms in ' + before + ' → ' + after)
  assert.equal(await page.locator('body.moving').count(), 0, 'pinch does not walk')
  // Tap to walk still works when zoomed.
  const r = await rect('#radar')
  await page.touchscreen.tap(r.x + r.width * 0.3, r.y + r.height * 0.5)
  await page.waitForSelector('body.moving')
  // Resize stays separate from zoom.
  const z = (await state()).mapZoom
  const h = await rect('#resize')
  await page.mouse.move(h.x + 20, h.y + 20)
  await page.mouse.down()
  await page.mouse.move(h.x - 60, h.y + 20, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(500)
  const s = await state()
  assert.ok(s.radar > 194, 'corner resize still works')
  assert.equal(s.mapZoom, z, 'resize leaves zoom alone')
  const zb = await rect('#mapZoom'),
    rb = await rect('#radar'),
    cog = await rect('#cog')
  assert.ok(zb.y >= rb.y + rb.height && zb.x + zb.width <= cog.x + 1, 'buttons sit under the frame, left of the cog')
  // Remembered across reloads.
  await page.waitForTimeout(600)
  await start(await state())
  const again = await page.evaluate(() => document.querySelector('#radar canvas').zoom)
  assert.ok(Math.abs(again - z) < 0.01, 'zoom remembered')
  // Desktop: the wheel over the minimap zooms it and leaves the street camera alone.
  const desk = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  desk.on('pageerror', (e) => errors.push(e.message))
  await desk.addInitScript(([k, data]) => localStorage.setItem(k, JSON.stringify(data)), [saveKey, { ...(await state()), mapZoom: 1 }])
  await desk.goto('http://127.0.0.1:' + server.address().port + '/?slot=' + slot)
  await desk.locator('#begin').click()
  await desk.waitForTimeout(600)
  const z0 = await desk.evaluate(() => document.querySelector('#radar canvas').zoom)
  const m = await desk.locator('#radar').boundingBox()
  await desk.mouse.move(m.x + m.width / 2, m.y + m.height / 2)
  for (let i = 0; i < 4; i++) await desk.mouse.wheel(0, -100)
  await desk.waitForTimeout(900)
  const z1 = await desk.evaluate(() => document.querySelector('#radar canvas').zoom)
  assert.ok(z1 > z0 * 1.5, 'wheel zooms the minimap ' + z0 + ' → ' + z1)
  await desk.close()
  assert.deepEqual(errors, [])
  console.log('minimap zoom OK')
} finally {
  await browser.close()
  server.close()
}
