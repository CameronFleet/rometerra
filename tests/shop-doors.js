// Every shop of the bigger city whose house is one of its own models: its open front is touched from the street, and it
// must lead to that shop's own counter (or room), with the button to buy where something is sold. WebKit at iPhone size.
//   node tests/shop-doors.js <outdir>      PART=1/3 a third of them; KIND=insula/row,bakery/row only these models; GOODS=1 only where something is sold; EVERY=10 one in ten
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
process.env.ROME_MAP = '2'
const out = resolve(process.argv[2]), { KIND, GOODS, EVERY = 1 } = process.env, [part, parts] = (process.env.PART || '1/1').split('/').map(Number)
const { fresh, saveKey } = await import('../src/game/game.js')
const { walkable, shopAt } = await import('../src/city/world.js')
const { homes, models } = await import('../src/buildings/houses.js')
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
await mkdir(out, { recursive: true })
const browser = await webkit.launch(), errors = []
// Neighbours one after another, so that little has to be fetched between two.
const all = homes.filter((h) => h.shop && models[h.k].own && (!KIND || KIND.split(',').includes(h.k)) && (!GOODS || h.shop.item)).sort((a, b) => Math.floor(a.x / 150) - Math.floor(b.x / 150) || a.z - b.z).filter((h, i) => i % EVERY === 0)
const mine = all.slice(Math.floor(((part - 1) * all.length) / parts), Math.floor((part * all.length) / parts))
let good = 0, bad = 0, unseen = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => (errors.push(e.message), console.log('PAGE ERROR', e.message)))
  const s = fresh()
  Object.assign(s, { tips: 31, graduate: true, calendar: 7, denarii: 500 })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,close,travel,get view(){return view},get path(){return path},get card(){return page}}' })
  })
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11&map=2')
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.tap('#begin')
  await page.waitForTimeout(5000)
  const go = (at, yaw) => page.evaluate(([x, z, yaw]) => { const t = window.__t; if (t.card) t.close(); t.travel(null); t.path.length = 0; Object.assign(t.p, { x, z }); if (yaw !== null) globalThis.__cam(yaw, 0.32, 20); const c = document.querySelector('#viaCard'); if (c && !c.hidden && c.className === 'fact') c.click() }, [at.x, at.z, yaw])
  for (const h of mine) {
    const sin = Math.sin(h.yaw), cos = Math.cos(h.yaw), bay = h.shop.bay || 0, spot = (u, v) => ({ x: h.x + cos * u + sin * v, z: h.z - sin * u + cos * v })
    const round = (q) => ({ x: Math.round(q.x), z: Math.round(q.z) })
    const spots = []
    for (const v of [6, 5, 7, 4, 8, 3]) for (const u of [bay, bay + 2, bay - 2]) { const q = round(spot(u, h.d / 2 + v)); if (walkable(q.x, q.z)) spots.push(q) }
    let at = spots[0]
    if (!at) { unseen++; console.log('none ', h.k, h.shop.name, round(h), 'no open ground before it'); continue }
    const aim = spot(bay, h.front - 0.3)
    let r
    // (From elsewhere too, if the house over the way hides it there: then he taps what he sees, and that is no fault.)
    for (const [n, wait] of [[0, 900], [0, 3000], [spots.length >> 1, 2500], [spots.length - 1, 2500]]) {
      at = spots[n]
      await go(at, h.yaw)
      await page.waitForTimeout(wait)
      const [x, y, over] = await page.evaluate(([q]) => { const [x, y] = window.__t.view.screen(q, 1.4), e = document.elementFromPoint(x, y); return [x, y, e ? e.tagName + (e.id ? '#' + e.id : '') : 'outside'] }, [aim])
      if (over !== 'outside') await page.touchscreen.tap(x, y)
      await page.waitForTimeout(250)
      r = await page.evaluate(() => { const { path, card } = window.__t, e = path.at(-1); return { end: e && { x: e.x, z: e.z }, card: card || null } })
      r.over = over
      r.shop = r.end && shopAt(r.end)
      if (r.shop && r.shop.x === h.shop.x && r.shop.z === h.shop.z && h.shop.item) {
        await go(r.end, null)
        await page.waitForTimeout(350)
        r.says = await page.evaluate(() => { const b = document.querySelector('#counter'); return b && !b.hidden ? b.textContent : null })
      }
      r.ok = r.shop && r.shop.x === h.shop.x && r.shop.z === h.shop.z && (!h.shop.item || !!r.says)
      if (r.ok) break
    }
    if (r.ok) good++
    else {
      bad++
      console.log('BAD  ', h.k, h.shop.name, JSON.stringify(round(h)), 'from', JSON.stringify(at), JSON.stringify({ ...r, shop: r.shop && [r.shop.name, r.shop.x, r.shop.z] }))
      if (bad < 9) await page.screenshot({ path: `${out}/bad-${Math.round(h.x)}_${Math.round(h.z)}.jpg`, type: 'jpeg', quality: 80 })
    }
  }
} finally {
  await browser.close()
  server.close()
}
console.log('done', mine.length, 'of', all.length, 'shops: good', good, 'bad', bad, 'no ground', unseen, 'errors', errors.length)
process.exit(bad || errors.length ? 1 : 0)
