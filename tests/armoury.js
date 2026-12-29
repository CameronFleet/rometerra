import assert from 'node:assert/strict'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const p = await browser.newPage({
  ...devices['iPhone 13'],
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
p.setDefaultTimeout(30000)
const s = fresh()
s.motion = 'on'
s.tips = 15
s.gold = 1500
s.track = 'main'
s.xp.Missile = 1620 // M2: Titus sells the pilum (tier 3) from Missile 10
await p.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.message)
})
const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const tap = (sel) => p.locator(sel).first().tap()
const act = (key) => tap('[data-act="' + key + '"]')
const equip = () => tap('nav [data-open=Equipment]')
try {
  await p.goto('http://127.0.0.1:' + server.address().port)
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  await equip()
  await act('go ludus')
  await p.waitForSelector('body:not(.moving) #radar')
  assert.equal((await state()).bag.glandes, 24)
  console.log('Ludus granted 24 glandes')
  await equip()
  await act('go titus')
  await act('provision glandes')
  assert.equal((await state()).bag.glandes, 36)
  await act('provision posca')
  await act('buyKit pilum')
  assert.ok((await state()).kit.owned.includes('pilum'))
  await act('close')
  await equip()
  await act('slot weapon')
  await act('equip pilum')
  assert.equal((await state()).kit.weapon, 'pilum')
  assert.match(await p.locator('.cadence').innerText(), /4 ticks/)
  await act('close')
  await tap('nav [data-open=Inventory]')
  await act('item pilum')
  assert.match(await p.locator('.inspectItem').innerText(), /Reusable set/)
  await act('bag')
  await act('item glandes')
  await act('use glandes')
  assert.equal((await state()).kit.weapon, 'sling')
  assert.match(await p.locator('.cadence').innerText(), /36 shot/)
  await act('close')
  await tap('nav [data-open=Inventory]')
  await act('item posca')
  await act('use posca')
  assert.equal((await state()).meal, 3)
  assert.deepEqual(errors, [])
  console.log('Shop, sling, posca, pilum pass')
} finally {
  await browser.close()
  server.close()
}
