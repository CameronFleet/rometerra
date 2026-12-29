// A short film of the bath, laptop size, picture by picture on a clock of its own: node tests/bath-film.js <outdir>
// He walks in from the cold hall, gets into the pool by its button, swims, climbs out.
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
Object.assign(process.env, { PLAYWRIGHT_BROWSERS_PATH: '0', PORT: '0', ROME_MAP: '2' })
const out = process.argv[2], FPS = 30
await mkdir(out, { recursive: true })
const { fresh, saveKey } = await import('../src/game/game.js'), { great, without } = await import('../src/landmarks/great.js'), { nearest } = await import('../src/city/world.js'), { saveFile } = await import('../src/map/mapsave.js')
const { POOL } = await import('../tools/street/plan/caracalla.js')
const { webkit } = await import('playwright'), server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const o = great.caracalla, at = (u, v) => nearest(without(o, u, v)), s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, ...at(0, -26) })
delete s.intro
const browser = await webkit.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
await page.addInitScript(([k, s]) => {
  localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  const real = window.requestAnimationFrame.bind(window); let queue = [], t = 0, own = false
  window.requestAnimationFrame = (f) => (own ? queue.push(f) : real(f))
  window.__own = () => { own = true; t = performance.now() }
  window.__tick = (ms) => { t += ms; const q = queue; queue = []; for (const f of q) f(t) }
}, [saveKey, saveFile(s)])
await page.goto(`http://127.0.0.1:${server.address().port}/?dev=1&hour=11&map=2`)
await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
await page.click('#begin')
await page.waitForTimeout(14000) // (the building is all there, and the first notices have gone)
await page.addStyleTag({ content: '#notice,#dock,#bearing{display:none!important}' }) // (the open bag and the notices, for the film only)
await page.evaluate((c) => { globalThis.__cam(...c); window.__own() }, [o.yaw, 0.5, 11])
await page.waitForTimeout(300)
// The bath runs on by itself until enough of them are walking between him and the pool.
console.log('walking near his way in, after', await page.evaluate(() => { const { sim } = window.__t.view.folk.lot('caracalla'), about = () => sim.people.filter((q) => q.speed && q.z > -50 && q.z < -24 && Math.abs(q.x) < 14).length; let i = 0, best = [0, 0]; for (; i < 20 * 150 && about() < 5; i++) { sim.step(1 / 20, { think: 6 }); if (about() > best[0]) best = [about(), i / 20] } return about() + ' people, ' + i / 20 + ' s (most ' + best + ')' }))
const go = (q) => page.evaluate((q) => window.__t.travel(q), q), press = () => page.evaluate(() => { const b = document.querySelector('#bathLabel'); return !b.hidden && (b.click(), b.textContent) })
let step = 0, since = 0, n = 0
const odd = new Set()
// Anybody drawn standing on the pool, in every picture.
await page.evaluate((y) => { const { sim } = window.__t.view.folk.lot('caracalla'); window.__odd = () => sim.people.filter((q) => { const e = q.pose; return Math.abs(e.X) < 15.4 && e.Z > -61 && e.Z < -51.3 && e.y > y - 0.5 }).map((q) => q.id + ' ' + q.state) }, POOL.y)
for (let i = 0; i < 30 * 20 && step < 9; i++) {
  const q = await page.evaluate((ms) => { window.__tick(ms); const p = window.__t.p; return { x: p.x, z: p.z, wet: !!window.__bath.state?.wet, on: window.__bath.active(), odd: window.__odd() } }, 1000 / FPS)
  for (const k of q.odd) odd.add(k + ' at ' + (n / FPS).toFixed(1) + ' s')
  const near = (a, r) => Math.hypot(a.x - q.x, a.z - q.z) < r
  since += 1 / FPS
  const next = (what) => { console.log((i / FPS).toFixed(1) + ' s', what); step++; since = 0 }
  if (step === 0 && i === 24) await go(at(0, -48.6)), next('walks to the pool')
  else if (step === 1 && (near(at(0, -48.6), 0.3) || since > 6) && since > 0.3) next('at its edge')
  else if (step === 2 && since > 1.5) next('button: ' + (await press()))
  else if (step === 3 && q.wet && since > 1.9) await go(without(o, -4.5, -56.5)), next('swims')
  else if (step === 4 && (near(without(o, -4.5, -56.5), 1) || since > 5)) await go(without(o, 1, -54)), next('turns back')
  else if (step === 5 && (near(without(o, 1, -54), 1) || since > 5)) next('button: ' + (await press()))
  else if (step === 6 && !q.on) next('out')
  else if (step === 7 && since > 1.6) break
  await page.screenshot({ path: `${out}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 })
}
console.log('standing on the water:', odd.size ? [...odd].slice(0, 20).join(', ') : 'nobody')
console.log(n, 'pictures', (n / FPS).toFixed(1) + ' s', 'steps', step)
await browser.close(); server.close(); process.exit(step === 7 ? 0 : 1)
