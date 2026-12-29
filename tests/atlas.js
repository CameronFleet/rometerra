import assert from 'node:assert/strict'
import { venues } from '../src/city/world.js'
import { fresh, saveKey } from '../src/game/game.js'
import { mkdir } from 'node:fs/promises'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const b = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
const origin = 'http://127.0.0.1:' + server.address().port
const errors = []
try {
  await mkdir(out, { recursive: true })
  const p = await b.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 } })
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 560))
  })
  const s = fresh()
  Object.assign(s, {
    gold: 520,
    track: 'main',
    tips: 15,
    bag: { water: 22, grain: 9, bread: 3, fish: 5, stew: 1, feast: 2, vase: 2, kit: 1, herbs: 3 },
    motion: 'on',
  })
  s.kit.owned.push('galea', 'gladius', 'parma', 'guards', 'boots', 'mail', 'sagum', 'greaves', 'signet')
  await p.addInitScript(
    ([k, s]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s))
    },
    [saveKey, s],
  )
  p.setDefaultTimeout(14000)
  const tap = (sel) => p.locator(sel).first().tap(),
    act = (k) => tap('[data-act="' + k + '"]'),
    menu = (k) => tap('nav [data-open=' + k + ']'),
    state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const shot = async (n) => {
    await p.waitForTimeout(580)
    await p.screenshot({ path: out + '/atlas-' + n + '.png', scale: 'css' })
  }
  await p.goto(origin)
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  await shot('forum')
  await tap('#expand')
  await shot('map')
  await p.evaluate(() => document.querySelector('#city').dispatchEvent(new WheelEvent('wheel', { deltaY: -160, bubbles: true, cancelable: true, clientX: 190, clientY: 300 })))
  await p.evaluate(() => document.querySelector('#city').dispatchEvent(new WheelEvent('wheel', { deltaY: -160, bubbles: true, cancelable: true, clientX: 190, clientY: 300 })))
  await shot('zoom')
  // Round 13: filters and the list live in the drawer on phones.
  await tap('#mapHandle')
  await act('layer Trade')
  await shot('trade')
  // Pick the bank from the list (flies there and closes the drawer), then tap its pin.
  await act('mapfocus go:argent')
  await p.waitForTimeout(500)
  const bankPin = await p.locator('#city').evaluate((el) => {
    const pin = el.pins.find((v) => v.n.id === 'argent')
    const rect = el.getBoundingClientRect()
    return [rect.left + (pin.x * rect.width) / el.width, rect.top + (pin.y * rect.height) / el.height]
  })
  await p.touchscreen.tap(...bankPin)
  await p.waitForSelector('#destination [data-act="go argent"]')
  await act('mapclear')
  await tap('#mapHandle')
  await act('layer Rivals')
  await tap('.mapScrim')
  await act('zoom 0')
  await p.waitForTimeout(400)
  await shot('rivals')
  const pos = await p.locator('#city').evaluate((el) => {
    const pin = el.pins.find((v) => v.n.level === 12)
    const r = el.getBoundingClientRect()
    return [r.left + (pin.x * r.width) / el.width, r.top + (pin.y * r.height) / el.height]
  })
  await p.touchscreen.tap(...pos)
  await p.waitForSelector('#destination [data-act="zone 6"]')
  await act('close')
  assert.equal(await p.locator('nav button').count(), 3)
  await menu('Inventory')
  assert.equal(await p.locator('.satchel>*').count(), 30)
  await shot('inventory')
  const rect = await p.locator('[data-act="item vase"]').first().boundingBox()
  await p.mouse.move(rect.x + 12, rect.y + 12)
  await p.mouse.down()
  await p.waitForTimeout(520)
  await p.waitForSelector('.inspectItem')
  await p.mouse.up()
  await shot('examine')
  await act('drop vase')
  assert.equal((await state()).bag.vase, 1)
  await act('recover')
  assert.equal((await state()).bag.vase, 2)
  await act('close')
  await menu('Equipment')
  await act('best')
  await shot('equipment')
  assert.equal((await state()).kit.weapon, 'gladius')
  await act('slot head')
  await act('remove galea')
  await act('close')
  await menu('Inventory')
  await act('item galea')
  await act('equip galea')
  await act('close')
  await menu('Inventory')
  await act('go argent')
  await act('Store water')
  await act('storeKit linen')
  await p.reload()
  await tap('#seasoned, body:not(:has(#seasoned)) #begin')
  assert.equal((await state()).bank.water, 1)
  await menu('Inventory')
  await act('go argent')
  assert.deepEqual((await state()).kit.stored, ['linen'])
  await act('fetchKit linen')
  await act('Take water')
  assert.deepEqual((await state()).kit.stored, [])
  await act('close')
  assert.equal((await state()).bag.water, 22)
  for (const id of [
    'colosseum',
    'diocletian',
    'caracalla',
    'pantheon',
    'fortress',
    'stadium',
    'aurea',
    'forumtrajan',
    'capitol',
    'hadrian',
    'palatine',
    'trajan',
    'northquirinal',
    'westvilla',
    'eastminerva',
    'southdiana',
    'northcircus',
    'westplain',
    'eastkilns',
    'southporticus',
    'island',
    'theatre',
    'circus',
    'regia',
    'vesta',
  ]) {
    await tap('#expand')
    await tap('#mapHandle')
    await act('go ' + id)
    await p.waitForSelector('body:not(.moving) #radar')
    if (venues[id]) {
      const { x, z } = await state()
      assert.deepEqual([x, z], [venues[id].x, venues[id].z], id)
    }
    if (
      ['diocletian', 'caracalla', 'colosseum', 'pantheon', 'fortress', 'aurea', 'trajan', 'vesta'].includes(
        id,
      )
    )
      await p.waitForTimeout(5050)
    await shot(id)
    console.log(id, (await state()).x, (await state()).z)
  }
  for (const [tab, i] of [
    ['Index', 36],
    ['Gates', 18],
    ['Regions', 12],
  ]) {
    await tap('#expand')
    await tap('#mapHandle')
    await act('layer ' + tab)
    await act('locate ' + i)
    await p.waitForSelector('body:not(.moving) #radar')
  }
  assert.ok((await state()).survey.length >= 8)
  assert.deepEqual(errors, [])
  console.log('Portrait map, pin, inventory, equipment, deposits and 4 districts passed')
} finally {
  await b.close()
  server.close()
}
