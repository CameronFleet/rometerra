// The big map paints its city once, then rests; closed, it paints nothing at all. Started by hand: node tests/map-rest.js
import { once } from 'node:events'
import { webkit } from 'playwright'
process.env.PORT = '0'
const { fresh, saveKey } = await import('../src/game/game.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7 })
delete s.intro
const b = await webkit.launch()
let failed = 0
const say = (ok, text) => ((failed += !ok), console.log((ok ? 'ok   ' : 'FAIL ') + text))
try {
  for (const [w, h, dpr] of [[1440, 900, 2], [1728, 1117, 2], [393, 659, 2], [393, 659, 3]]) {
    const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 700, isMobile: w < 700 })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/\/atlas-paint\.js(\?.*)?$/, async (r) => {
      const res = await r.fetch()
      const text = (await res.text()).replace('export function* paint(', 'export function* paint(c, m, o) { const n = o?.corner ? "small" : "big"; __n[n]++; for (const q of paint_(c, m, o)) { __n.steps++; yield q } }\nfunction* paint_(')
      await r.fulfill({ response: res, body: text })
    })
    await page.route(/\/main\.js(\?.*)?$/, async (r) => {
      const res = await r.fetch()
      await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t = { p, travel, get map() { return cityMap } }' })
    })
    await page.addInitScript(([k, v]) => {
      localStorage.setItem(k, JSON.stringify(v))
      localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
      window.__n = { big: 0, small: 0, steps: 0 }
      window.__f = 0
      const go = () => (__f++, requestAnimationFrame(go))
      requestAnimationFrame(go)
    }, [saveKey, s])
    await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
    await page.waitForFunction(() => window.__t?.p, null, { timeout: 120000 })
    await page.evaluate(() => document.querySelector('#begin').click())
    await page.waitForTimeout(5000)
    const count = async (ms) => {
      await page.evaluate(() => (Object.assign(__n, { big: 0, small: 0, steps: 0 }), (__f = 0)))
      await page.waitForTimeout(ms)
      return page.evaluate((ms) => ({ ...__n, fps: Math.round((__f / ms) * 1000) }), ms)
    }
    const name = w + 'x' + h + '@' + dpr
    await page.evaluate(() => (Object.assign(__n, { big: 0, small: 0, steps: 0 }), document.querySelector('#expand').click()))
    await page.waitForTimeout(4000)
    const open = await page.evaluate(() => ({ ...__n }))
    say(open.big === 1 && open.small <= 2, name + ' opening paints one sheet and one backdrop: ' + JSON.stringify(open))
    let r = await count(2000)
    say(!r.steps, name + ' then it rests: ' + JSON.stringify(r))
    // Find a place, fly there, and close in the middle of the flight and of the painting.
    await page.evaluate(() => __t.map.focus(__t.map.list.find((e) => e.name === 'Pantheon').key))
    await page.waitForTimeout(400)
    await page.evaluate(() => __t.travel({ x: 0, z: 330, name: 'far' }))
    await page.waitForTimeout(300)
    r = await count(3000)
    // (The corner map paints a small sheet of its own as he walks.)
    say(!r.big && r.small <= 3, name + ' closed, nothing of it paints: ' + JSON.stringify(r))
    say(!errors.length, name + ' no errors ' + errors.join('; '))
    await page.close()
  }
} finally {
  await b.close()
  server.close()
}
console.log(failed ? failed + ' failed' : 'all of it holds')
process.exit(failed ? 1 : 0)
