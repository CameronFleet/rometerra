// Three walks on the new city, as frames, with what stands before him faded three ways:
// as it is (30%), at 18%, and at 30% with the lens higher and closer.
//   ROME_MAP=2 node tests/fade-walk.js <outdir> [theatre | circus | viminal]
import { mkdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh, saveKey } = await import('../game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  for (const [way, least, pitch, zoom] of [['a-30-as-now', 0.3, 0.3, 40], ['b-18', 0.18, 0.3, 40], ['c-30-higher-closer', 0.3, 0.52, 27]]) {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(0, 6).join(' < '))))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/WebSocket/.test(m.text()) && (bad++, console.log('console', m.text().slice(0, 500))))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' })
  })
  if (least !== 0.3) await page.route('**/boom.js*', async (r) => {
    const res = await r.fetch(), text = await res.text(), line = 'export const GHOST_MIN = 0.3'
    if (!text.includes(line)) throw Error('no ' + line)
    await r.fulfill({ response: res, body: text.replace(line, 'export const GHOST_MIN = ' + least) })
  })
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(5000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels,#film,body>*:not(canvas):not(main):not(script){display:none!important}' })
  // Behind the theatre; at the foot of the Palatine's stair from the Circus; at the head of the Viminal's.
  for (const [walk, from, to, yaw] of [['theatre', [-262, 52], [-232, 8], -1], ['circus', [-37, 211], [-20, 229], -2.35], ['viminal', [364, -480], [350, -486], 1.16]]) {
    if (process.argv[3] && process.argv[3] !== walk) continue
    await page.evaluate(([x, z]) => { const { p, travel, view } = window.__t; travel(null); Object.assign(p, { x, z }); view.light('day') }, from)
    await page.waitForTimeout(800)
    await page.evaluate(([y, a, b]) => globalThis.__cam(y, a, b), [yaw, pitch, walk === 'theatre' || zoom < 30 ? zoom : 24])
    await page.waitForTimeout(2000)
    await page.evaluate(([x, z]) => window.__t.travel({ x, z }), to)
    for (let i = 0; i < 5; i++) {
      await page.screenshot({ path: `${out}/${walk}-${way}-${i}.jpg`, type: 'jpeg', quality: 82 })
      console.log(walk, way, i, await page.evaluate(() => [window.__t.p.x, window.__t.p.z].map((v) => +v.toFixed(1)).join()))
      await page.waitForTimeout(1300)
    }
  }
  await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(bad ? 1 : 0)
