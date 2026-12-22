// The arena of the old map and the Colosseum of the bigger one, from the same places at iPhone size: from the sand, and
// from the seats.   node tests/arena-pair.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh } = await import('../game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
const yaw = -0.2793, c = Math.cos(yaw), s = Math.sin(yaw)
// Each arena: its middle, and an eye and an aim in the seats, in its own metres [across, up, front to back].
const HALLS = {
  old: { q: '', key: 'via-sacra-1', x: 276, z: 99, seat: [[22, 14.5, 23], [-6, 5, -8]], start: { x: 276, z: 104 } },
  new: { q: '&map=2', key: 'via-sacra-1:trial-map2', x: 345, z: 123.75, seat: [[25, 14.5, 27.5], [-6, 5, -8]], start: { x: 276, z: 104 } },
}
let bad = 0
for (const [name, o] of Object.entries(HALLS)) {
  const at = ([u, y, v]) => [o.x + u * c + v * s, y, o.z + v * c - u * s]
  const context = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const page = await context.newPage()
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  const save = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, denarii: 500, ...o.start })
  delete save.intro
  await page.addInitScript(([k, s]) => (localStorage.setItem(k, JSON.stringify(s)), localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))), [o.key, save])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11' + o.q)
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(4000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  const [x, , z] = at([1.6, 0, 5])
  await page.evaluate((q) => (window.__t.travel(null), Object.assign(window.__t.p, q)), { x: Math.round(x), z: Math.round(z) })
  await page.waitForTimeout(6000)
  await page.evaluate((y) => globalThis.__cam(y, 0.45, 23), yaw + 0.24)
  await page.waitForTimeout(2500)
  await page.screenshot({ path: `${out}/sand-${name}.jpg`, type: 'jpeg', quality: 88 })
  await page.evaluate(([eye, aim]) => { const v = window.__t.view; v.render = () => v.sweep({ eye, aim }) }, o.seat.map(at))
  await page.waitForTimeout(2500)
  await page.screenshot({ path: `${out}/seats-${name}.jpg`, type: 'jpeg', quality: 88 })
  await context.close()
}
await browser.close()
server.close()
console.log('done, faults', bad)
process.exit(bad ? 1 : 0)
