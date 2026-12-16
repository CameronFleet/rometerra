import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { saveKey } from '../game.js'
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
  const tap = async (action) => p.tap('[data-act="' + action + '"]')
  await p.tap('#advance')
  await tap('enter')
  await tap('turn brace')
  await tap('close')
  await p.tap('nav [data-open=Settings]')
  const download = p.waitForEvent('download')
  await tap('backup')
  const file = await (await download).path()
  const data = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(data.watch.board.turn, 1)
  await tap('new')
  await tap('erase')
  await p.waitForFunction((k) => !JSON.parse(localStorage.getItem(k)).watch.board, saveKey)
  await p.tap('nav [data-open=Settings]')
  const picker = p.waitForEvent('filechooser')
  await tap('import')
  await (await picker).setFiles(file)
  await tap('confirmImport')
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).watch.board?.turn === 1, saveKey)
  await p.tap('#advance')
  await p.waitForSelector('.grid')
  assert.deepEqual(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey), data)
  console.log('WebKit export, fresh start, file restore and resume passed')
} finally {
  await b.close()
  server.close()
}
