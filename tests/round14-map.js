// Round 14 map: opens at street level on Lucius with a big "you are here" marker (pulsing ring, heading arrow,
// above every pin), Centre on me still works, zooming out to the whole city is natural, and The Muster Line is
// findable: Decimus and the drill ground in the Quests filter and list (Walk there), visible zoomed right out,
// Quests → On the map, and the gold arrow follows it once tracked. WebKit iPhone 390x844 and Chrome 1280x800.
// Screenshots go to OUT (default ~/tiro/assets/rome-game/round14/map).
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { chromium, webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/round14/map'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
// Standing in the Forum, early in the game, drill not done.
const save = { ...fresh(), track: 'main', tips: 31, intro: 99, x: -30, z: 4, bag: { bread: 3 } }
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
  await page.goto(url + '/?slot=' + slot)
  await page.click('#begin')
  await page.waitForTimeout(1200)
}
const view = (page) =>
  page.evaluate(() => ({ ...document.querySelector('#city').mapView, ratio: +document.querySelector('#city').dataset.ratio, tier: +document.querySelector('#city').dataset.tier }))
const me = (page) =>
  page.evaluate(() => {
    const el = document.querySelector('#mapMe'),
      c = document.querySelector('#city').getBoundingClientRect()
    if (!el || el.hidden) return null
    const r = el.getBoundingClientRect()
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top, w: c.width, h: c.height, z: getComputedStyle(el).zIndex, over: top?.id || top?.tagName }
  })
async function checks(page, phone, tag) {
  const shot = (name) => page.screenshot({ path: out + '/' + tag + '-' + name + '.png' })
  const tap = (sel) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click())
  const openMap = async () => {
    if (phone) await tap('#expand')
    else await page.keyboard.press('m')
    await page.waitForSelector('#city')
    await page.waitForTimeout(600)
  }
  await openMap()
  // 1. Street level, centred on Lucius, marker in the middle and on top.
  const v = await view(page)
  const pos = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  assert.ok(v.tier >= 1, tag + ': opens at street level (tier ' + v.tier + ', ratio ' + v.ratio + ')')
  assert.ok(Math.hypot(v.x - pos.x, v.z - pos.z) < 3, tag + ': centred on Lucius')
  const m0 = await me(page)
  assert.ok(m0, tag + ': marker shown')
  assert.ok(Math.abs(m0.x - m0.w / 2) < 4 && Math.abs(m0.y - m0.h / 2) < 4, tag + ': marker in the middle ' + JSON.stringify(m0))
  assert.equal(m0.z, '3')
  await shot('1-open-street-level')
  // 2. Natural zoom out to the whole city, the marker stays (smaller view, same marker), quest pins still drawn.
  if (phone) {
    await page.evaluate(() => document.querySelector('#city').dispatchEvent(new WheelEvent('wheel', { deltaY: 160, bubbles: true, cancelable: true, clientX: 190, clientY: 300 })))
    await page.waitForTimeout(400)
  } else for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 120), await page.waitForTimeout(60)
  await tap('[data-act="zoom 0"]')
  await page.waitForTimeout(600)
  const far = await view(page)
  assert.equal(far.tier, 0, tag + ': whole city')
  const farPins = await page.evaluate(() => document.querySelector('#city').pins.map((q) => q.e.key))
  assert.ok(farPins.includes('drill') && farPins.includes('story:soldier'), tag + ': Muster Line pins at the widest zoom')
  assert.ok(await me(page), tag + ': marker at the widest zoom')
  await shot('2-whole-city')
  // 3. Centre on me flies back to Lucius.
  await tap('[data-act="mapme"]')
  await page.waitForTimeout(600)
  const back = await view(page)
  assert.ok(Math.hypot(back.x - pos.x, back.z - pos.z) < 3 && back.scale > far.scale * 1.8, tag + ': Centre on me')
  // 4. Quests filter only: Decimus and the drill ground in the list with Walk buttons.
  if (phone) await tap('#mapHandle')
  await tap('#mapFilters [data-act="solo quest"]')
  await page.waitForTimeout(300)
  for (const key of ['story:soldier', 'drill']) {
    const row = page.locator('#mapList [data-key="' + key + '"]')
    assert.equal(await row.count(), 1, tag + ': ' + key + ' listed under Quests')
    assert.equal(await row.locator('.mgo').getAttribute('data-act'), 'walk legion')
  }
  await page.locator('#mapList [data-key="drill"]').scrollIntoViewIfNeeded()
  await shot('3-quests-list')
  await tap('#mapList [data-key="drill"] .mname')
  await page.waitForTimeout(600)
  assert.match(await page.locator('#destination').innerText(), /Drill ground[\s\S]*Walk there/)
  await shot('4-drill-ground-card')
  // 5. Walk there: tracks The Muster Line, closes the map, the gold arrow names Decimus.
  await tap('#destination .action.primary')
  await page.waitForTimeout(800)
  assert.ok(await page.locator('#veil').isHidden(), tag + ': walking closes the map')
  const after = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  assert.equal(after.focus, 'legion', tag + ': quest tracked')
  assert.match(await page.locator('#quest').innerText(), /Muster Line[\s\S]*Decimus/)
  await page.waitForTimeout(1500)
  await shot('5-walking-to-decimus')
  // 6. Quests tab → On the map.
  if (phone) {
    await tap('[data-open="Settings"]:visible')
    await page.waitForTimeout(300)
    await tap('#veil [data-open="Journal"]')
  } else await page.keyboard.press('j')
  await page.waitForTimeout(500)
  await page.locator('[data-act="m1 log muster"]').first().click()
  const btn = page.locator('[data-act="questmap legion"]')
  assert.equal(await btn.count(), 1, tag + ': On the map button')
  await btn.scrollIntoViewIfNeeded()
  await shot('6-quests-tab')
  await btn.click()
  await page.waitForTimeout(800)
  assert.ok(await page.locator('body.mapOpen').count(), tag + ': map opened from Quests')
  assert.match(await page.locator('#destination').innerText(), /Decimus/)
  await shot('7-from-quests-tab')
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
  const page = await ch.newPage({ viewport: { width: 1280, height: 800 } })
  await start(page)
  await checks(page, false, 'desktop')
  await page.close()
} finally {
  await ch.close()
  server.close()
}
assert.deepEqual(errors, [])
console.log('Round 14 map: WebKit iPhone and Chrome desktop passed')
