// Four walks on the new city, as frames, with the usual camera and with the one behind great buildings (view.js GREAT_LENS).
//   ROME_MAP=2 node tests/fade-walk.js <outdir> [theatre | circus | viminal | street]
import { mkdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2])
const { fresh, saveKey } = await import('../src/game/game.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  for (const [way, lens] of [['a-as-before', 'null'], ['b-behind-great', '{ pitch: 0.52, zoom: 27 }']]) {
  const [pitch, zoom] = [0.275, 25]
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
  if (lens === 'null') await page.route('**/view.js*', async (r) => {
    const res = await r.fetch(), text = await res.text(), line = 'const GREAT_LENS = { pitch: 0.52, zoom: 27 }'
    if (!text.includes(line)) throw Error('no ' + line)
    await r.fulfill({ response: res, body: text.replace(line, 'const GREAT_LENS = { pitch: 0, zoom: 999 }') })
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
  for (const [walk, from, to, yaw] of [['theatre', [-262, 52], [-232, 8], -1], ['circus', [-37, 211], [-20, 229], -2.35], ['viminal', [364, -480], [350, -486], 1.16], ['street', [300, -162], [270, -150], -1.1]]) {
    if (process.argv[3] && process.argv[3] !== walk) continue
    await page.evaluate(([x, z]) => { const { p, travel, view } = window.__t; travel(null); Object.assign(p, { x, z }); view.light('day') }, from)
    await page.waitForTimeout(800)
    await page.evaluate(([y, a, b]) => globalThis.__cam(y, a, b), [yaw, pitch, walk === 'theatre' ? 40 : zoom])
    await page.waitForTimeout(2000)
    await page.evaluate(([x, z]) => window.__t.travel({ x, z }), to)
    for (let i = 0; i < 5; i++) {
      await page.screenshot({ path: `${out}/${walk}-${way}-${i}.jpg`, type: 'jpeg', quality: 82 })
      console.log(walk, way, i, await page.evaluate(() => [window.__t.p.x, window.__t.p.z, window.__t.view.lens.y - window.__t.p.z * 0].map((v) => +v.toFixed(2)).join()))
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
