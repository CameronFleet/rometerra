// A walk through the streets with the new houses (houses.js), at phone size in WebKit, by day and by night: from shop to
// shop as a player goes (tap a shop, walk in, press the counter's button), pictures on the way. Fails on any console
// error, a walk that does not arrive, a purchase that is not made, a house that vanishes, or a lens inside a wall.
//   OUT=dir (pictures)
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fresh, saveKey } from '../src/game/game.js'
import { shops } from '../src/city/world.js'
import { boot, wait, sizes, benign } from './m1-helpers.js'
const out = process.env.OUT
if (out) await mkdir(out, { recursive: true })
const env = await boot(),
  faults = []
const near = (x, z, item) => shops.indexOf(shops.filter((q) => (item ? q.item === item : q.name === 'Tavern') && Math.hypot(q.x - x, q.z - z) < 160).reduce((a, b) => (Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b)))
const stops = [near(196, 20, 'bread'), near(230, -110, 'fish'), near(150, -180, 'olives'), near(80, 100, 'herbs')]
try {
  const page = await env.browser.newPage({ ...env.devices['iPhone 13'], ...sizes.iphone })
  page.on('pageerror', (e) => faults.push('page error: ' + e.message))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !benign.test(m.text()) && faults.push('console: ' + m.text().slice(0, 300)))
  await page.route('**/main.js', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,p,s,counter,get path(){return path},get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => {
    localStorage.setItem(k, JSON.stringify(s))
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, { ...fresh(), gold: 200, x: 170, z: 35, tips: 255, graduate: true, calendar: 7 }])
  await page.goto(env.url + '/?hour=11')
  await page.waitForFunction(() => window.__t?.view)
  await page.tap('#begin')
  await wait(3500)
  let bought = 0
  for (const [n, i] of stops.entries()) {
    const light = n === 1 || n === 3 ? 'night' : 'day'
    await page.evaluate(([i, light]) => (window.__t.view.light(light), import('/world.js').then((w) => window.__t.travel(w.shops[i]))), [i, light])
    await wait(400)
    let k = 0
    for (; k < 160 && (await page.evaluate(() => window.__t.path.length > 0)); k++) {
      await wait(500)
      const l = await page.evaluate(() => ({ room: !window.__t.counter.hidden, ...window.__t.view.lens, houses: window.__t.view.street(), x: window.__t.p.x, z: window.__t.p.z }))
      if (l.minGhost < 0.25) faults.push('a building faded to ' + l.minGhost)
      if (l.unfaded && !l.room) faults.push(`lens in a wall at ${l.x.toFixed(0)},${l.z.toFixed(0)}: ${JSON.stringify(l.fadedKeys)}`)
      if (l.houses.triangles > 250000) faults.push('houses: ' + l.houses.triangles + ' triangles')
      if (out && k % 9 === 4) await page.screenshot({ path: `${out}/walk-${n}-${String(k).padStart(3, '0')}-${light}.jpg`, type: 'jpeg', quality: 85 })
    }
    const shop = await page.evaluate(async (i) => { const w = await import('/world.js'); return w.shopAt(window.__t.p) === w.shops[i] && { item: w.shops[i].item, had: window.__t.s.bag[w.shops[i].item] || 0, label: window.__t.counter.textContent, shown: !window.__t.counter.hidden } }, i)
    if (!shop) { faults.push('did not reach shop ' + i); continue }
    await wait(900)
    if (out) await page.screenshot({ path: `${out}/inside-${n}-${light}.jpg`, type: 'jpeg', quality: 85 })
    await page.evaluate(() => window.__t.counter.id ||= 'theCounter')
    await page.tap('#' + (await page.evaluate(() => window.__t.counter.id)))
    await wait(500)
    const has = await page.evaluate((k) => window.__t.s.bag[k] || 0, shop.item)
    console.log('shop', i, shops[i].name, light, shop.label, shop.had, '->', has)
    if (has === shop.had + 1) bought++
    else faults.push('nothing bought at ' + shops[i].name)
  }
  assert.ok(bought >= 3)
} finally {
  await env.close()
}
for (const f of new Set(faults)) console.log('  ' + f)
assert.equal(new Set(faults).size, 0)
console.log('PASS')
