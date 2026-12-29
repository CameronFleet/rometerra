import { once } from 'node:events'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { route, sites } from '../src/city/world.js'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'
process.env.PORT = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const b = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
const errors = []
try {
  for (const id of ['theatre', 'circus', 'island', 'capitol', 'palatine', 'saturn']) {
    const p = await b.newPage({
      ...devices['iPhone 13'],
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    })
    p.on('pageerror', (e) => errors.push(e.message))
    const s = fresh()
    Object.assign(s, route(s, sites[id]).at(-1))
    await p.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
    await p.goto('http://127.0.0.1:' + server.address().port)
    await p.click('#seasoned, body:not(:has(#seasoned)) #begin')
    await p.tap('#expand')
    await p.tap('#mapHandle')
    await p
      .locator('[data-act="go ' + id + '"]')
      .first()
      .tap()
    await p.waitForSelector('body:not(.moving) #radar')
    await p.waitForTimeout(480)
    await p.screenshot({ path: out + '/rome-' + id + '.png', scale: 'css' })
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
  server.close()
}
