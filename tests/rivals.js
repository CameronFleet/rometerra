import assert from 'node:assert/strict'
import { fresh, saveKey } from '../src/game/game.js'
import { zones } from '../src/city/world.js'
import { equip } from '../src/player/kit.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const page = await browser.newPage({
  ...devices['iPhone SE'],
  viewport: { width: 375, height: 667 },
  deviceScaleFactor: 2,
})
page.setDefaultTimeout(12000)
const s = fresh()
s.motion = 'on'
s.bag.stew = 48
s.xp.Brawling = 9800
s.tips = 15
for (const k of ['galea', 'sagum', 'mail', 'greaves', 'boots', 'guards', 'gladius', 'scutum', 'signet']) {
  s.kit.owned.push(k)
  equip(s.kit, k)
}
await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const tap = (sel) => page.locator(sel).first().tap()
const hit = async (sel) => {
  const r = await page.locator(sel).first().boundingBox()
  assert.ok(r)
  await page.touchscreen.tap(Math.round(r.x + r.width / 2), Math.round(r.y + r.height - 14))
}
try {
  // Accelerate the tick clock only. Keep random rolls, inventory, markers and movement intact.
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    const body = (await response.text()).replace('patrol.update(dt)', 'patrol.update(dt*7)')
    assert.ok(body.includes('patrol.update(dt*7)'))
    await r.fulfill({ response, body })
  })
  await page.goto('http://127.0.0.1:' + server.address().port)
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  let wins = 0
  for (const z of [...zones].sort((a, b) => a.level - b.level)) {
    const i = zones.indexOf(z)
    await tap('#expand')
    await tap('#mapHandle')
    await tap('[data-act="layer Rivals"]')
    await tap('[data-act="zone ' + i + '"]')
    const rival = '#turf>div:nth-child(' + (2 * i + 2) + ')'
    await page.waitForSelector('body:not(.moving) ' + rival + ':visible')
    await page.waitForTimeout(400)
    const before = await state()
    console.log(z.name, z.level + 1, await page.locator(rival).innerText())
    await hit(rival)
    await page.waitForSelector('#fieldEat[data-act=snack], ' + rival + '.purse')
    for (let t = 0; t < 110; t++) {
      if (await page.locator(rival + '.purse').isVisible()) break
      if (
        (await page.locator('#health').getAttribute('title')).split(' / ')[0] * 1 < 29 &&
        (await page.locator('#fieldEat[data-act=snack]').isVisible())
      )
        await tap('#fieldEat')
      await page.waitForTimeout(100)
    }
    await page.waitForSelector(rival + '.purse')
    await page.waitForTimeout(350)
    await hit(rival)
    await page.waitForFunction(
      ([key, id]) => JSON.parse(localStorage.getItem(key)).kit.fallen[id]?.rest,
      [saveKey, 2 * i + 1],
    )
    const after = await state()
    assert.equal(after.kit.wins, ++wins)
    assert.ok(after.gold > before.gold && after.xp.Brawling > before.xp.Brawling)
  }
  assert.deepEqual(errors, [])
  console.log('Twelve districts won and purses collected')
} catch (e) {
  await page.screenshot({ path: '.playtest/rival-fail.png', scale: 'css' })
  throw e
} finally {
  await browser.close()
  server.close()
}
