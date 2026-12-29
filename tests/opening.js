import { go } from './go.js'
import assert from 'node:assert/strict'
import { saveKey } from '../src/game/game.js'
import { newJourney } from '../src/game/tutorial.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
try {
  const page = await browser.newPage({
    ...devices['iPhone 13'],
    viewport: { width: 393, height: 659 },
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  page.setDefaultTimeout(25000)
  const tap = (sel) => page.tap(sel),
    act = (k) => tap('[data-act="' + k + '"]')
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shot = async (name) => {
    await page.waitForTimeout(400)
    await page.screenshot({
      path: (process.env.CAPTURE ? 'screenshots/' : '.playtest/') + 'opening-' + name + '.png',
      scale: 'css',
    })
  }
  await page.goto('http://127.0.0.1:' + server.address().port)
  // M1: new journeys begin with the M1 opening (grain story gated until the opening
  // quests open it). This test covers the grain story's guided first loaf, so it
  // starts an old-style journey (tutorial skipped) as pre-M1 players had.
  const legacy = { ...newJourney({ legacy: true }) }
  delete legacy.intro
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [saveKey, JSON.stringify(legacy)])
  await page.reload()
  await page.waitForSelector('#seasoned, body:not(:has(#seasoned)) #begin')
  await shot('title')
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  await shot('teach')
  for (const name of ['flavia', 'livia']) {
    await go(page)
    await tap('#skipLine')
    assert.equal(await page.locator('[data-act=challenge]').count(), 0)
    await shot(name)
    await act('finish main')
  }
  for (const key of ['grain', 'water', 'bread']) {
    console.log(await page.locator('#quest').textContent())
    await go(page)
    await page.waitForFunction(
      ([k, item]) => JSON.parse(localStorage.getItem(k)).bag[item] > 0,
      [saveKey, key],
    )
    await shot(key)
  }
  await go(page)
  await tap('#skipLine')
  await act('finish main')
  assert.equal((await state()).step, 3)
  await page.reload()
  await page.waitForSelector('#seasoned, body:not(:has(#seasoned)) #begin')
  await shot('return')
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  assert.match(await page.locator('#quest').textContent(), /Wheat/)
  assert.deepEqual(errors, [])
  console.log('Guided first loaf and return passed')
} finally {
  await browser.close()
  server.close()
}
