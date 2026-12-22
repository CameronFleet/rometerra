// Up and down the Aventine's street of steps, as frames, with today's camera and with a lower, closer one on the stairs.
//   ROME_MAP=2 node tests/stair-walk.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { stairs, pointOn } = await import('../stairs.js')
const flights = stairs.filter((o) => o.key.startsWith('steps-aventine')), spot = (o, s) => { const q = pointOn(o, s); return [Math.round(q.x), Math.round(q.z)] }
const foot = spot(flights[0], 0), top = spot(flights.at(-1), flights.at(-1).len)
const { fresh, saveKey } = await import('../game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  for (const [way, lens] of [['a-as-now', 'null'], ['b-lower-closer', '{ pitch: 0.2, zoom: 17 }']]) {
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
  await page.route('**/view.js*', async (r) => {
    const res = await r.fetch(), text = await res.text(), line = 'const STAIR_LENS = null'
    if (!text.includes(line)) throw Error('no ' + line)
    await r.fulfill({ response: res, body: text.replace(line, 'const STAIR_LENS = ' + lens) })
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
  // Up the street of steps with the camera behind him, then down it again.
  for (const [dir, from, to] of [['up', foot, top], ['down', top, foot]]) {
    await page.evaluate(([[x, z], [X, Z]]) => { const { p, travel, view } = window.__t; travel(null); Object.assign(p, { x, z }); view.light('day'); globalThis.__cam(Math.atan2(x - X, z - Z), 0.275, 25) }, [from, to])
    await page.waitForTimeout(2500)
    await page.evaluate(([x, z]) => window.__t.travel({ x, z }), to)
    for (let i = 0; i < 6; i++) {
      await page.screenshot({ path: `${out}/${way}-${dir}-${i}.jpg`, type: 'jpeg', quality: 82 })
      console.log(way, dir, i, await page.evaluate(() => [window.__t.p.x, window.__t.p.z].map((v) => +v.toFixed(1)).join()))
      await page.waitForTimeout(1500)
    }
  }
  await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(bad ? 1 : 0)
