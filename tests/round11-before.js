import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
const browser = await webkit.launch()
const out = process.env.OUT || 'screenshots/round11-before'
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
  return page.screenshot({ path: out + '/' + name + '.png' })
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
// Replay the same pre-change static files even on a newer checkout.
await page.route('**/*', async (r) => {
  const file = new URL(r.request().url()).pathname.slice(1) || 'index.html'
  if (!/^[a-z0-9_-]+\.(html|css|js)$/i.test(file)) return r.continue()
  let body = execFileSync('git', ['show', '1af1a41:' + file], { encoding: 'utf8' })
  if (file === 'main.js') body += '\nwindow.walkTo=travel'
  await r.fulfill({
    body,
    contentType: file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html',
  })
})
try {
  await start(null)
  await shot('hud')
  await page.locator('#radar').screenshot({ path: out + '/minimap.png' })
  await tap('#advance')
  await page.waitForSelector('[data-act="finish main"]')
  await shot('dialogue')
  await act('finish main')
  await page.waitForSelector('#bearing.edge')
  await shot('quest-arrow')
  await page.evaluate(() => walkTo({ x: 70, z: -6 }))
  await page.waitForSelector('[data-act="shorten"]')
  await shot('skip')
  await start({ ...fresh(), tips: 15, x: -65, z: -7 })
  await page.evaluate(() => walkTo({ x: -65, z: -21 }))
  await shot('slope', 650)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
