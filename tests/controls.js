import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { saveKey } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
import { once } from 'node:events'
import { spot } from './pilot.js'
process.env.PORT = '0'
const { default: server } = await import('../server.js')
// M1: a new game now opens with the First Day (grain story gated); this pre-M1 test plays the old
// opening, so it starts an old-style journey with the tutorial skipped, as tests/opening.js does.
const legacy = { ...newJourney({ legacy: true }) }
delete legacy.intro
if (!server.listening) await once(server, 'listening')
const browser = await chromium.launch({
  channel: process.env.CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [saveKey, JSON.stringify(legacy)])
  await page.goto(url)
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForSelector('#labels button')
  // Find the spring on screen (left of Flavia; fixed pixels went stale as
  // the scenery changed) at a spot clear of roaming rivals, then hover it for real.
  const spring = await spot(page, /Spring water/, 16)
  assert.ok(spring, 'a clear spot on the spring')
  await page.mouse.move(...spring)
  await page.waitForSelector('#tip')
  assert.match(await page.locator('#tip').textContent(), /Spring water/)
  await page.mouse.click(...spring)
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.water === 2, saveKey)
  const marker = page.locator('#labels button')
  const original = await marker.boundingBox()
  await page.mouse.move(610, 440)
  await page.mouse.down()
  await page.mouse.move(740, 520, { steps: 5 })
  await page.mouse.up()
  await page.mouse.wheel(0, -212)
  await page.waitForTimeout(550)
  const moved = await marker.boundingBox()
  assert.ok(Math.abs(moved.x - original.x) > 15)
  await page.keyboard.press('r')
  await page.waitForTimeout(550)
  assert.ok(Math.abs((await marker.boundingBox()).x - original.x) < 6)
  // Round 12: S walks now; K shows Skills (docked beside the street on desktop).
  await page.keyboard.press('k')
  assert.match(await page.locator('#dock section').textContent(), /10 \/ 20 XP/)
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [saveKey, JSON.stringify(legacy)])
  await phone.goto(url)
  await phone.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await phone.locator('#labels button').tap()
  await phone.tap('#skipLine')
  await phone.locator('[data-act="finish main"]').tap()
  await phone.locator('[data-open="Inventory"]').tap()
  await phone.locator('[data-act="go water"]').tap()
  await phone.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.water === 2, saveKey)
  await phone.locator('#repeat').tap()
  await phone.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.water === 4, saveKey)
  assert.deepEqual(errors, [])
  console.log('Ray picking, camera, skill panel and touch controls passed')
} finally {
  await browser.close()
  server.close()
}
