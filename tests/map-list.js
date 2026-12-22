// The full map's list of places on a phone, on the first day: a new journey, Skip tutorial, the map opened by touch.
//   node tests/map-list.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
process.env.ROME_MAP = '2'
const out = resolve(process.argv[2])
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch(), errors = []
let rows = []
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (errors.push(e.message), console.log('PAGE ERROR', e.message)))
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForSelector('#seasoned', { timeout: 90000 })
  await page.tap('#seasoned')
  await page.waitForTimeout(6000)
  for (let i = 0; i < 6; i++) {
    const b = page.locator('button:visible', { hasText: /^(Continue|Next|Close|Hide)$/ }).first()
    if (!(await b.count())) break
    await b.tap()
    await page.waitForTimeout(800)
  }
  await page.locator('#expand').tap()
  await page.waitForTimeout(1500)
  await page.locator('#mapHandle').tap()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: out + '/map-list.jpg', type: 'jpeg', quality: 85 })
  rows = await page.evaluate(() => [...document.querySelectorAll('#mapList h3, #mapList .mrow')].map((e) => e.innerText.replace(/\s+/g, ' ')))
  console.log(rows.join('\n'))
  // One of the great places, touched: the map goes to it.
  const row = page.locator('#mapList .mrow', { hasText: 'Forum of' }).first()
  if (await row.count()) (await row.locator('.mname').tap(), await page.waitForTimeout(1500), await page.screenshot({ path: out + '/map-chosen.jpg', type: 'jpeg', quality: 85 }))
} finally {
  await browser.close()
  server.close()
}
const ok = !errors.length && rows.some((t) => /Forum of/.test(t))
console.log('done', ok ? 'good' : 'BAD', 'errors', errors.length)
process.exit(ok ? 0 : 1)
