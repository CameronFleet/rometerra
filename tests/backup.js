import { go } from './go.js'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { challenge } from '../src/arena/brawl.js'
import { route } from '../src/city/world.js'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'
process.env.PORT = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const b = await webkit.launch()
try {
  const p = await b.newPage(devices['iPhone 13'])
  p.setDefaultTimeout(12000)
  p.on('pageerror', console.error)
  await p.goto('http://127.0.0.1:' + server.address().port)
  await p.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await p.click(':is(nav [data-open="Journal"], #dock [data-dock="Journal"]):visible')
  await p.click('[data-act="track watch"]')
  const tap = async (action) => p.tap('[data-act="' + action + '"]')
  await go(p)
  await p.tap('#skipLine')
  await tap('enter')
  await tap('turn brace')
  await tap('close')
  await p.tap('[data-open="Settings"]:visible')
  await p.tap('#testing summary')
  await tap('levels')
  await tap('adjust Cooking 1')
  await tap('settingsBack')
  const download = p.waitForEvent('download')
  await tap('backup')
  const file = await (await download).path()
  const data = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(data.watch.board.turn, 1)
  assert.ok(data.test && data.testSince)
  await tap('new')
  await tap('erase')
  await p.click('#begin')
  await p.tap('#film button')
  const restarted = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  assert.equal(restarted.intro, 0)
  assert.equal(restarted.test, undefined)
  await p.waitForFunction((k) => !JSON.parse(localStorage.getItem(k)).watch.board, saveKey)
  await p.tap('[data-open="Settings"]:visible')
  const picker = p.waitForEvent('filechooser')
  await tap('import')
  await (await picker).setFiles(file)
  await tap('confirmImport')
  await p.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).watch.board?.turn === 1, saveKey)
  await go(p)
  await p.waitForSelector('.grid')
  assert.deepEqual(
    { ...(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)), played: data.played },
    data,
  )
  console.log('WebKit export, fresh start, file restore and resume passed')
  await p.close()

  const page = await b.newPage({
    ...devices['iPhone 13'],
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const act = (name) => page.tap('[data-act="' + name + '"]')
  const get = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
  const start = fresh()
  assert.ok(challenge(start, start, 0.39))
  Object.assign(start, route(start, start.watch.board.foes[0]).at(-2))
  await page.addInitScript(
    ([s, k]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s))
    },
    [start, saveKey],
  )
  await page.goto('http://127.0.0.1:' + server.address().port)
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForSelector('.mark.red')
  await page.waitForTimeout(2250)
  assert.deepEqual((await get()).watch.board, start.watch.board)
  await page.tap('.mark.blue')
  await page.waitForTimeout(1600)
  await page.touchscreen.tap(204, 534)
  await act('withdraw')
  await act('resume')
  await act('withdraw')
  await act('retire')
  assert.equal((await get()).watch.board, null)
  await page.tap('#expand')
  await page.tap('#mapHandle')
  await act('go baths')
  await page.waitForSelector('.inside:not(.moving) #chamber', { timeout: 120000 })
  await page.waitForTimeout(650)
  // The first tap after the door opens already uses the interior camera.
  await page.touchscreen.tap(199, 238)
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).bath.z < -4, saveKey)
  for (const i of [1, 2, 3, 5]) {
    await act('search')
    await page.tap('#skipLine')
    await act('trace ' + i)
  }
  await act('leave')
  await page.waitForSelector('body:not(.moving) #radar')
  const after = await get()
  assert.equal(after.bath.step, 5)
  assert.equal(after.gold, 32)
  await page.reload()
  await page.click('#seasoned, body:not(:has(#seasoned)) #begin')
  await page.waitForSelector('#trail:not([hidden])')
  assert.deepEqual({ ...(await get()), played: after.played }, after)
  assert.deepEqual(errors, [])
  console.log('Street checkpoint, withdrawal, free walk and paid bath ending passed')
} finally {
  await b.close()
  server.close()
}
