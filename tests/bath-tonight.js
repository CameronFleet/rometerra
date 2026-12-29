// The living bath before a release, in one go: node tests/bath-tonight.js <folder of the older game> <outdir>
// Day and dusk, people moving, frames in the hall, five swims and what they leave, Reduce motion, an older game's save inside the bath.
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
Object.assign(process.env, { PLAYWRIGHT_BROWSERS_PATH: '0', PORT: '0', ROME_MAP: '2' })
const [older, out] = process.argv.slice(2)
const { great, without } = await import('../src/landmarks/great.js')
const { saveKey } = await import('../src/game/game.js')
const oldGame = await import(pathToFileURL(resolve(older, 'game.js')).href), oldSave = await import(pathToFileURL(resolve(older, 'mapsave.js')).href), oldWorld = await import(pathToFileURL(resolve(older, 'world.js')).href)
const { webkit, devices } = await import('playwright')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const o = great.caracalla, pids = () => execFileSync('ps', ['-axo', 'pid=,rss=,comm=']).toString().split('\n').filter((l) => /playwright.*WebContent/i.test(l)).map((l) => l.trim().split(/\s+/)).map(([p, r]) => [p, +r])
const others = new Set(pids().map(([p]) => p)), browser = await webkit.launch()
const mine = () => Math.round(Math.max(0, ...pids().filter(([p]) => !others.has(p)).map(([, r]) => r)) / 1024)
let bad = 0, page
const at = (u, v) => oldWorld.nearest(without(o, u, v))
async function open(name, query, [u, v], more = {}) {
  await page?.context().close()
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, ...more })
  page = await ctx.newPage()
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
try {
  // An older game's save, standing inside the bath: he stays there and can walk.
  await open('older save', '&hour=11', [0, -30])
  const a = await page.evaluate(() => ({ ...window.__t.p })), to = at(6, -26)
  await page.evaluate((q) => window.__t.travel(q), to)
  await page.waitForTimeout(4000)
  console.log('older save  loaded at', JSON.stringify(a), 'meant', JSON.stringify(at(0, -30)), 'then walked to', JSON.stringify(await page.evaluate(() => ({ x: window.__t.p.x, z: window.__t.p.z }))), 'meant', JSON.stringify(to))
  await go(2, -27, 0.4, 0.3, 18)
  console.log('hall', JSON.stringify(await frames()), JSON.stringify(await page.evaluate(() => window.__t.view.folk.stats())))
  for (const [n, u, v, ...lens] of [['hall', 0, -30, 0.7, 0.5, 26], ['deck', 14, -49, 1.1, 0.5, 26]]) {
    await go(u, v, ...lens)
    const before = await where()
    for (const i of [1, 2]) { await shot('day-' + n + i); if (i === 1) await page.waitForTimeout(1000) }
    console.log(n, 'moved from one picture to the next', moved(before, await where()), 'of', before.length)
  }
  await go(58.4, -33.4, 0.1, 0.3, 16); await shot('day-ball')
  await go(-57.2, -23, 0.1, 0.35, 15); await shot('day-wrestlers')
  await go(0, -48.6, 0, 0.42, 15); await shot('day-pool')
  await page.evaluate((q) => window.__t.travel(q), at(15.6, -49)); await page.waitForTimeout(5000); await shot('day-corner') // (the corner by the painted wall, walked to, the lens where the game puts it)
  await go(0, -48.6, 0, 0.42, 15)
  const count = () => page.evaluate(() => { const v = window.__t.view, m = v.renderer.info; let n = 0; v.scene.traverse(() => n++); return { geometries: m.memory.geometries, textures: m.memory.textures, objects: n, elements: document.querySelectorAll('*').length } })
  console.log('before', JSON.stringify(await count()), mine() + ' MB')
  for (let i = 1; i <= 5; i++) {
    await page.click('#bathLabel'); await page.waitForFunction(() => window.__bath.state?.wet, null, { timeout: 15000 })
    if (i === 1) { await page.waitForTimeout(3500); await page.evaluate((q) => window.__t.travel(q), without(o, 9, -57)); await page.waitForTimeout(1300); await shot('day-swim'); await page.waitForTimeout(3500) } else await page.waitForTimeout(1200)
    await page.click('#bathLabel'); await page.waitForFunction(() => !window.__bath.active(), null, { timeout: 25000 }); await page.waitForTimeout(400)
    console.log('swim', i, JSON.stringify(await count()), mine() + ' MB', JSON.stringify(await page.evaluate(() => ({ lift: window.__t.p.lift, meal: window.__t.s.meal, pose: !!window.__t.view.hero.pose }))))
  }
  await shot('day-out')
  // Reloaded in the water.
  await page.click('#bathLabel'); await page.waitForFunction(() => window.__bath.state?.wet, null, { timeout: 15000 }); await page.waitForTimeout(800)
  await page.reload(); await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 }); await page.click('#begin'); await page.waitForTimeout(5000)
  console.log('reloaded in the water', JSON.stringify(await page.evaluate(() => ({ at: window.__t.p, swimming: window.__bath.active(), button: document.querySelector('#bathLabel').textContent, shown: !document.querySelector('#bathLabel').hidden }))))
  await open('dusk', '&hour=18.3', [0, -48.6])
  await go(0, -48.6, 0, 0.42, 17, 1500); await shot('dusk-pool'); console.log('dusk', JSON.stringify(await frames()))
  await go(2, -27, 0.4, 0.3, 18); await shot('dusk-hall')
  await open('less motion', '&hour=11', [0, -48.6], { reducedMotion: 'reduce' })
  await go(0, -48.6, 0, 0.42, 15, 1500)
  const s1 = await where(); await page.waitForTimeout(1500)
  console.log('less motion', JSON.stringify(await page.evaluate(() => document.body.className)), 'moved', moved(s1, await where()), 'of', s1.length)
  await page.click('#bathLabel'); await page.waitForTimeout(4000); await shot('still-swim')
  await page.click('#bathLabel'); await page.waitForFunction(() => !window.__bath.active(), null, { timeout: 25000 })
  console.log('less motion: in and out again')
} finally { await browser.close(); server.close() }
process.exit(bad ? 1 : 0)
