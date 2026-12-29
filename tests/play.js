import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { saveKey } from '../src/game/game.js'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
process.env.PORT = '0'
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
page.on('pageerror', (err) => {
  errors.push(err.message)
  console.error(err)
})
page.setDefaultTimeout(70000)
const click = (sel) => page.locator(sel).first().click()
const act = (name) => click('[data-act="' + name + '"]')
const key = (k) => page.keyboard.press(k)
const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const shot = async (name) => {
  await page.mouse.move(0, 0)
  await page.waitForTimeout(570)
  await page.screenshot({ path: out + '/' + name + '.png' })
}
async function waitFor(field, value) {
  await page.waitForFunction(
    ([k, f, v]) => JSON.parse(localStorage.getItem(k))[f] === v,
    [saveKey, field, value],
  )
}
async function map(id) {
  await key('m')
  // Round 13 map: the search box keeps its text between opens, and Titus is a
  // grain trader under Shops & bank (listed nearest-first, capped), so he is
  // found by name; the others by their filter preset.
  await page.fill('#mapSearch', id === 'titus' ? 'Titus' : '')
  if (id !== 'titus') await act('layer ' + (id === 'nia' ? 'People' : 'Supplies'))
  // The map's own list row: hidden copies of the act (quest card, dock) come first in the DOM.
  await click('#mapList [data-act="go ' + id + '"]')
}
async function harvest(id, k) {
  const n = (await state()).bag[k] || 0
  await map(id)
  await page.waitForFunction(
    ([save, k, n]) => JSON.parse(localStorage.getItem(save)).bag[k] > n,
    [saveKey, k, n],
  )
  console.log('Gathered', k)
}
async function craft(id, k) {
  const n = (await state()).bag[k] || 0
  await map(id)
  await act('craft ' + k)
  await page.waitForFunction(
    ([save, k, n]) => JSON.parse(localStorage.getItem(save)).bag[k] > n,
    [saveKey, k, n],
  )
  console.log('Made', k)
}
async function visit(step) {
  await key('j')
  await act('visit main')
  await click('#skipLine')
  await act('finish main')
  await waitFor('step', step)
  console.log('Story', step)
}
// M1: a new journey opens on the First Day and gates the grain story behind the slice;
// this journey plays the grain story, so it runs as an old (pre-M1) save would.
async function legacy() {
  await page.waitForFunction((k) => !!localStorage.getItem(k), saveKey)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    delete s.opening
    delete s.focus
    delete s.intro
    delete s.quests
    s.track = 'main'
    localStorage.setItem(k, JSON.stringify(s))
    Storage.prototype.setItem = () => {}
  }, saveKey)
  await page.reload()
  await page.click('#begin')
}
try {
  await page.goto(url)
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await legacy()
  await page.waitForSelector('#labels button', { state: 'attached' })
  await shot('01-forum')
  await page.mouse.click(640, 534)
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).z !== 3, saveKey)
  await click('#labels button')
  await page.waitForSelector('#nextLine')
  await shot('02-flavia')
  await click('#skipLine')
  await act('finish main')
  await waitFor('step', 1)
  await visit(2)
  await key('j')
  await shot('03-journal')
  // Round 12: Esc with nothing open shows Settings (the journal is docked).
  // Round 14: Esc first closes a first-walk street card, so close any open one.
  await page.evaluate(() => {
    const card = document.querySelector('#viaCard')
    if (card && !card.hidden) card.click()
  })
  await key('Escape')
  await page.selectOption('#motion', 'on')
  await key('Escape')
  await harvest('grain', 'grain')
  await act('again')
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.grain === 4, saveKey)
  await harvest('water', 'water')
  await craft('oven', 'bread')
  await key('Space')
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bag.bread === 2, saveKey)
  await shot('04-gardens')
  await page.reload()
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForSelector('#labels button', { state: 'attached' })
  assert.equal((await state()).bag.bread, 2)
  await visit(3)
  await visit(4)
  await map('titus')
  await act('trade basket')
  await key('Escape')
  assert.ok((await state()).gear.includes('basket'))
  await harvest('clay', 'clay')
  await shot('05-tiber')
  assert.equal((await state()).bag.clay, 4)
  await craft('kiln', 'tablet')
  await visit(5)
  await harvest('olives', 'olives')
  await craft('kiln', 'lamp')
  await key('i')
  await shot('06-satchel')
  await key('Escape')
  await visit(6)
  await visit(7)
  assert.equal((await state()).choice, 'flavia')
  await shot('07-ending')
  await key('Escape')
  await key('m')
  await shot('08-map')
  await key('Escape')
  await map('nia')
  // Conversations end on Nia's ask; the sourced History line is a footnote under it,
  // so Skip lands on the ask with its answers (W7 polish).
  await click('#skipLine')
  await page.getByText(/Bring two lamps/).waitFor()
  await page.locator('.speech .factNote:not([hidden])').waitFor()
  await page.locator('.speech .answers button').first().waitFor()
  await shot('10a-skip-ask')
  await act('finish nia')
  await page.mouse.move(815, 390)
  await page.mouse.down()
  await page.mouse.move(590, 463, { steps: 5 })
  await page.mouse.up()
  await shot('10-ferry')
  await key('o')
  await act('sound')
  await act('new')
  await act('erase')
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await legacy()
  await waitFor('step', 0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForSelector('#labels button', { state: 'attached' })
  await shot('09-mobile')
  await click('#labels button')
  await click('#skipLine')
  await act('finish main')
  await waitFor('step', 1)
  assert.deepEqual(errors, [])
  console.log('Browser journey passed')
} catch (e) {
  console.error(await state())
  await shot('failure')
  throw e
} finally {
  await browser.close()
  server.close()
}
