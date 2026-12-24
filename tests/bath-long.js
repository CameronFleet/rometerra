// The bath at dusk and at night, and what 15 swims leave in memory: node tests/bath-long.js <folder of the older game> <outdir>
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
Object.assign(process.env, { PLAYWRIGHT_BROWSERS_PATH: '0', PORT: '0', ROME_MAP: '2' })
const [older, out] = process.argv.slice(2)
const { great, without } = await import('../great.js')
const { saveKey } = await import('../game.js')
const oldGame = await import(pathToFileURL(resolve(older, 'game.js')).href), oldSave = await import(pathToFileURL(resolve(older, 'mapsave.js')).href), oldWorld = await import(pathToFileURL(resolve(older, 'world.js')).href)
console.log('bathe.js under test:', execFileSync('git', ['hash-object', 'bathe.js']).toString().trim())
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const o = great.caracalla, pids = () => execFileSync('ps', ['-axo', 'pid=,rss=,comm=']).toString().split('\n').filter((l) => /playwright.*WebContent/i.test(l)).map((l) => l.trim().split(/\s+/)).map(([p, r]) => [p, +r])
const browser = await webkit.launch()
// Only this test's own page counts: other tests' browsers run at the same time and come and go (before 24 Dec 21:12 the biggest page on the Mac was read, whoever it belonged to).
let own = null
const mine = () => { const l = pids().find(([p]) => p === own), t = own ? execFileSync('footprint', [own]).toString().match(/Footprint: ([\d.]+) (KB|MB|GB)/i) : null
  return l && t ? Math.round(t[1] * { KB: 1 / 1024, MB: 1, GB: 1024 }[t[2].toUpperCase()]) + '/' + Math.round(l[1] / 1024) : 'gone' }
let bad = 0, page
const at = (u, v) => oldWorld.nearest(without(o, u, v))
async function open(name, query, [u, v], more = {}) {
  await page?.context().close()
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, ...more })
  const before = new Set(pids().map(([p]) => p))
  page = await ctx.newPage()
  await page.goto('about:blank')
  const fresh = pids().filter(([p]) => !before.has(p))
  if (fresh.length !== 1) throw new Error('which page process is ours? new ones: ' + fresh.length)
  own = fresh[0][0]
  page.on('pageerror', (e) => (bad++, console.log(name, 'PAGE ERROR', e.message)))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(name, m.type(), m.text().slice(0, 200)))
  await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
  const s = Object.assign(oldGame.fresh(), { tips: 31, graduate: true, calendar: 7, ...at(u, v) })
  delete s.intro
  await page.addInitScript(([k, s]) => { if (sessionStorage.been) return; sessionStorage.been = 1; localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, oldSave.saveFile(s)])
  await page.goto(`http://127.0.0.1:${server.address().port}/?dev=1&map=2${query}`)
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  await page.click('#begin')
  await page.waitForTimeout(6000)
}
const shot = (n) => page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 80 })
const go = async (u, v, yaw, pitch, zoom, wait = 2500) => { const q = at(u, v); await page.evaluate(([x, z]) => { window.__t.travel(null); Object.assign(window.__t.p, { x, z }) }, [q.x, q.z]); await page.waitForTimeout(wait); await page.evaluate((c) => globalThis.__cam(...c), [o.yaw + yaw, pitch, zoom]); await page.waitForTimeout(700) }
const frames = () => page.evaluate(() => new Promise((done) => { let n = 0, last = 0, worst = 0, t0; const f = (t) => { t0 ??= t; if (last) worst = Math.max(worst, t - last); last = t; n++; t - t0 < 4000 ? requestAnimationFrame(f) : done({ perSecond: +((n - 1) / (t - t0) * 1000).toFixed(1), worstMs: Math.round(worst) }) }; requestAnimationFrame(f) }))
const where = () => page.evaluate(() => { const l = window.__t.view.folk.lot('caracalla'); return l.sim?.people.map((q) => [q.x, q.z]) })
const moved = (a, b) => a.filter(([x, z], i) => Math.hypot(b[i][0] - x, b[i][1] - z) > 0.05).length
const wait = (ms) => page.waitForTimeout(ms)
try {
  await open('long', '&hour=11', [0, -48.6])
  const counts = () => page.evaluate(() => { const m = window.__t.view.renderer.info; return [m.memory.geometries, m.memory.textures, document.querySelectorAll('*').length].join('/') })
  await page.evaluate(() => { const { sim } = window.__t.view.folk.lot('caracalla'); window.__odd = new Set(); setInterval(() => { for (const q of sim.people) { const e = q.pose; if (Math.abs(e.X) < 15.4 && e.Z > -61 && e.Z < -51.3 && e.y > 1.2 - 0.5) window.__odd.add(q.id + ' ' + q.state) } }, 50) })
  const swim = async () => {
    await page.click('#bathLabel'); await page.waitForFunction(() => window.__bath.state?.wet, null, { timeout: 15000 }); await wait(+process.env.WET || 1200)
    await page.click('#bathLabel'); await page.waitForFunction(() => !window.__bath.active(), null, { timeout: 25000 }); await wait(+process.env.DRY || 700)
  }
  for (let i = 0; i < 3; i++) await swim()
  // Standing at the edge for as long as three swims take: what the page gains or loses by itself.
  const idle = []
  const t = Date.now(); await swim(); const one = Date.now() - t
  for (let i = 0; i < 4; i++) { idle.push(mine()); await wait(process.env.MEMORY ? 4000 : one) }
  console.log('one swim takes', one, 'ms; standing still, MB in all/in memory now:', idle.join(' '), mine())
  const mb = []
  for (let i = 5; i <= 15; i++) { await swim(); mb.push(mine()) }
  console.log('after swims 5 to 15, MB:', mb.join(' '), ' shapes/textures/elements', await counts())
  const after = []
  for (let i = 0; i < 12; i++) { await wait(5000); after.push(mine()) }
  console.log('standing still again, MB:', after.join(' '), ' shapes/textures/elements', await counts())
  if (!process.env.MEMORY) for (const light of ['dusk', 'night']) {
    await page.evaluate((k) => window.__t.view.light(k), light)
    await go(0, -48.6, 0, 0.42, 17, 4000); await shot(light + '-pool')
    console.log(light, 'the game says', JSON.stringify(await page.evaluate(() => window.__t.view.lightLook)), JSON.stringify(await frames()))
    if (light === 'dusk') { await page.click('#bathLabel'); await wait(3500); await shot('dusk-swim'); await page.click('#bathLabel'); await page.waitForFunction(() => !window.__bath.active(), null, { timeout: 25000 }); await go(2, -27, 0.4, 0.3, 18); await shot('dusk-hall') }
  }
  console.log('standing on the water, looked at 20 times a second:', JSON.stringify(await page.evaluate(() => [...window.__odd])))
} finally { await browser.close(); server.close() }
process.exit(bad ? 1 : 0)
