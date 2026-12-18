import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../game.js'
import { turf } from '../world.js'
import { equip } from '../kit.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.OUT || 'screenshots/round10'
await mkdir(out, { recursive: true })
const page = await browser.newPage({
  ...devices['iPhone 13'],
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 300))
})
page.setDefaultTimeout(12000)
const shot = async (name, ms = 360) => {
  await page.waitForTimeout(ms)
  console.log(name)
  await page.screenshot({ path: out + '/' + name + '.png' })
}
const tap = (sel) => page.locator(sel).first().tap()
const act = (k) => tap('[data-act="' + k + '"]')
const nav = (name) => tap('nav [data-open="' + name + '"]')
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
let slot = 0
async function start(s) {
  slot++
  await page.addInitScript(
    ([k, data, i]) => {
      if (location.search === '?slot=' + i) {
        if (data) localStorage.setItem(k, JSON.stringify(data))
        else if (data === null) localStorage.removeItem(k)
      }
    },
    [saveKey, s, slot],
  )
  await page.goto('http://127.0.0.1:' + server.address().port + '/?slot=' + slot)
  await tap('#begin')
  await page.waitForTimeout(300)
}
// Supply only the random draws, leaving the real field clock, attacks, HP,
// animations and UI in charge. Hero hits 1 then 2 then max, foe misses.
await page.route('**/field.js', async (r) => {
  const response = await r.fetch()
  const body = (await response.text())
    .replace(
      'const roll = {}',
      `const roll = {}
 const dice = attack ? [.98, 0, b.tick === 1 ? 0 : b.tick === 3 ? .26 : .999] : [0, .99]
 const draw=()=>dice.shift()`,
    )
    .replaceAll('Math.random, roll', 'draw, roll')
  await r.fulfill({ response, body })
})
try {
  {
    await start(null)
    await shot('quest-start')
    await tap('#advance')
    await act('finish main')
    await page.waitForSelector('#bearing.edge')
    await shot('quest-offscreen')
    const s = fresh()
    s.track = 'main'
    s.tips = 15
    s.bag = { bread: 5, water: 2, oil: 2, glandes: 20 }
    for (const k of ['galea', 'gladius', 'mail', 'scutum', 'sagum', 'greaves', 'boots']) {
      s.kit.owned.push(k)
      assert.ok(equip(s.kit, k))
    }
    s.kit.owned.push('hasta')
    Object.keys(s.xp).forEach((k, i) => (s.xp[k] = [327, 105, 54, 13, 42, 193, 66, 7, 19][i]))
    await start(s)
    await shot('hud')
    await page.locator('#radar').screenshot({ path: out + '/minimap.png' })
    assert.deepEqual(await page.locator('nav button').allTextContents(), ['Inventory', 'Equipment', 'Skills'])
    assert.ok((await page.locator('#cog').boundingBox()).width >= 44)
    await tap('#cog')
    await page.waitForSelector('[data-act="reset"]')
    await page.keyboard.press('o')
    await tap('#radar')
    await shot('map-legend')
    await act('close')
    await nav('Skills')
    assert.equal(await page.locator('.skills button').count(), 9)
    assert.ok(await page.locator('section').evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
    await shot('skills')
    await act('skill Brawling')
    await page.waitForSelector('.inspectItem')
    await act('close')
    await nav('Equipment')
    await shot('equipment-3d-a')
    const r = await page.locator('.portrait canvas').boundingBox()
    const drag = async () => {
      await page.mouse.move(r.x + r.width * 0.15, r.y + r.height * 0.5)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width * 0.85, r.y + r.height * 0.5, { steps: 8 })
      await page.waitForTimeout(140)
      await page.mouse.up()
    }
    await drag()
    await shot('equipment-3d-b')
    await page.locator('.portrait canvas').dblclick()
    await act('slot weapon')
    await act('equip hasta')
    await shot('equipment-swap')
    await act('close')
    await nav('Inventory')
    const box = await page.locator('[data-act="item bread"]').boundingBox()
    await page.mouse.move(box.x + 15, box.y + 15)
    await page.mouse.down()
    await page.waitForTimeout(520)
    await page.waitForSelector('[data-act="all bread"]')
    await page.mouse.up()
    await shot('inventory-hold')
    await act('drop bread')
    await page.locator('[data-act="item bread"]').click({ button: 'right' })
    await act('all bread')
    await act('item water')
    await act('drop water')
    await act('close')
    const saved = await state()
    assert.equal(saved.ground[0].n, 5)
    // Load a few paving stones away to exercise walk-to-pickup, not just collection in place.
    await start({ ...saved, z: 6 })
    await shot('ground-items')
    await tap('#piles button')
    await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.bread === 5, saveKey)
    await nav('Inventory')
    await shot('pickup')
    assert.equal((await state()).z, 3)
    await act('close')
    await tap('#quest')
    await shot('oddjobs')
    await act('go vendor')
    await act('accept vendor')
    await tap('#advance')
    await act('deliver')
    assert.equal((await state()).errand, '')
  }
  const q = fresh()
  q.tips = 15
  q.track = 'main'
  q.x = 5
  q.z = 12
  q.xp.Brawling = 18
  q.kit.owned.push('pugio')
  equip(q.kit, 'pugio')
  await start(q)
  await shot('thugs')
  const foe = turf[26]
  const tag = await page.locator('#turf>div:nth-child(' + (foe.key + 1) + ')').boundingBox()
  await page.touchscreen.tap(tag.x + tag.width / 2, tag.y + tag.height / 2)
  await page.waitForSelector('#stamp:visible')
  await shot('levelup', 470)
  await page.waitForSelector('#turf .miss')
  await page.waitForSelector('#turf .hit')
  await shot('hitsplats', 480)
  await page.waitForSelector('#turf .max')
  await shot('maxhit', 470)
  await nav('Skills')
  assert.equal(await page.locator('.promoted strong').textContent(), '2')
  await act('close')
  await nav('Skills')
  assert.equal(await page.locator('.promoted').count(), 0)
  assert.deepEqual(errors, [])
} catch (e) {
  await shot('failure', 0)
  throw e
} finally {
  await browser.close()
  server.close()
}
