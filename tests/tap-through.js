// Real touches in narrow streets, where a house between the eye and Lucius fades so that he can be seen: a touch on the
// shop before him, or on the paving beside him, must not go to the faded house. WebKit at iPhone size.
//   node tests/tap-through.js <outdir>
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const out = resolve(process.argv[2]), WANT = 7
const { fresh, saveKey } = await import('../src/game/game.js')
const { walkable } = await import('../src/city/world.js')
const { homes } = await import('../src/buildings/houses.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0, seen = 0
const errors = []
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (errors.push(e.message), console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view},get path(){return path}}' })
  })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.tap('#begin')
  await page.waitForTimeout(5000)
  await page.addStyleTag({ content: '#viaCard,#questCard,#callout,#labels{display:none!important}' })
  // Shops with another house 8 to 20 m before their door, so that it stands between him and the eye.
  const tight = homes.filter((h) => h.shop && h.shop.name !== 'Domus').filter((h) => homes.some((o) => {
    const x = o.x - h.x, z = o.z - h.z, v = x * Math.sin(h.yaw) + z * Math.cos(h.yaw), u = x * Math.cos(h.yaw) - z * Math.sin(h.yaw)
    return o !== h && Math.abs(u) < 5 && v > h.d / 2 + 11 && v < h.d / 2 + 24
  }))
  console.log(tight.length, 'shops with a house over the way')
  for (const h of tight) {
    if (seen === WANT) break
    const n = Math.sin(h.yaw), c = Math.cos(h.yaw), spot = (u, v) => ({ x: h.x + c * u + n * (h.d / 2 + v), z: h.z - n * u + c * (h.d / 2 + v) }), at = spot(0, 5), beside = spot(1.6, 4.5)
    if (![at, beside].every((q) => walkable(Math.round(q.x), Math.round(q.z)))) continue
    const put = () => page.evaluate(([x, z, yaw]) => { window.__t.travel(null); Object.assign(window.__t.p, { x, z }); globalThis.__cam(yaw, 0.3, 22) }, [at.x, at.z, h.yaw])
    await put()
    await page.waitForTimeout(2200)
    const faded = await page.evaluate(() => { const { minGhost, fadedKeys } = window.__t.view.lens; return minGhost < 0.6 ? fadedKeys.filter((k) => k.startsWith('house@')).length : 0 })
    if (!faded) continue
    seen++
    for (const [what, q, up, good] of [
      ['the shop', { x: h.x + n * h.d * 0.45, z: h.z + c * h.d * 0.45 }, 1.4, (e) => Math.hypot(e[0] - h.x, e[1] - h.z) < h.d],
      ['the paving', beside, 0, (e) => Math.hypot(e[0] - beside.x, e[1] - beside.z) < 1.6],
    ]) {
      await put()
      await page.waitForTimeout(900)
      const [x, y, over] = await page.evaluate(([q, up]) => { const [x, y] = window.__t.view.screen(q, up); return [x, y, document.elementFromPoint(x, y)?.tagName] }, [q, up])
      if (over !== 'CANVAS') { console.log('---- ' + what, 'lies under', over); continue }
      await page.touchscreen.tap(x, y)
      await page.waitForTimeout(250)
      const end = await page.evaluate(() => { const e = window.__t.path.at(-1) || window.__t.p; return [Math.round(e.x), Math.round(e.z)] })
      const ok = good(end)
      if (!ok) bad++
      console.log(ok ? 'good' : 'BAD ', what, 'at', Math.round(q.x) + ',' + Math.round(q.z), h.shop.name, '| he goes to', end.join(), '| faded houses', faded)
    }
    await page.screenshot({ path: `${out}/${Math.round(h.x)}_${Math.round(h.z)}.jpg`, type: 'jpeg', quality: 80 })
  }
} finally {
  await browser.close()
  server.close()
}
if (seen < 5) (bad++, console.log('BAD  only', seen, 'streets where a house faded'))
console.log('done', seen, 'places, bad', bad + errors.length)
process.exit(bad + errors.length ? 1 : 0)
