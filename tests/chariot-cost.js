// Frames, memory and hitches of a whole race against walking the same track in the game as it is live.
//   node tests/chariot-cost.js <folder> race|walk [wide]      (alone: through quiet.sh)
import { once } from 'node:events'
import { execSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { readFile } from 'node:fs/promises'
const [folder, how] = process.argv.slice(2), wide = process.argv.includes('wide'), mine = new URL('../', import.meta.url)
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'; process.env.PORT = '0'
const at = (f) => pathToFileURL(folder.replace(/\/$/, '') + '/' + f)
const { webkit, devices } = await import('playwright'), server = (await import(at('server.js'))).default
if (!server.listening) await once(server, 'listening')
const list = () => execSync('ps -axo pid,rss,comm').toString().split('\n').filter((l) => /WebKit\.(WebContent|GPU)/.test(l)).map((l) => l.trim().split(/\s+/)), before = new Set(list().map((l) => l[0]))
const browser = await webkit.launch(), page = await browser.newPage({ ...(wide ? {} : devices['iPhone 13']), viewport: wide ? { width: 1280, height: 760 } : { width: 393, height: 659 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,travel,s,get view(){return view}}' }) })
await page.route('**/chariot-bots.js', async (r) => r.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('chariot-bots.js', mine), 'utf8') }))
const peak = { WebContent: 0, GPU: 0 }, now = {}, watch = () => { for (const [pid, rss, comm] of list()) if (!before.has(pid)) { const k = /GPU/.test(comm) ? 'GPU' : 'WebContent'; now[k] = rss / 1024; peak[k] = Math.max(peak[k], rss / 1024) } }, clock = setInterval(watch, 1000)
const url = `http://127.0.0.1:${server.address().port}/?map=2&hour=11`
const gather = () => page.evaluate(() => { const v = window.__t.view, i = v.renderer.info; return { triangles: i.render.triangles, draws: i.render.calls, shapes: i.memory.geometries, pictures: i.memory.textures, greats: +(v.greats().held / 1048576).toFixed(1) } })
const spread = (t) => { t.sort((a, b) => a - b); return { frames: t.length, mean: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(2), p99: +t[Math.floor(t.length * 0.99)].toFixed(0), max: +t.at(-1).toFixed(0), over25: t.filter((v) => v > 25).length } }
const brief = !!process.env.BRIEF // only what loading holds: a few seconds of it, for repeating
if (how === 'race') {
  await page.goto(url + '&race=rough&seed=5')
  await page.waitForFunction(() => window.__race?.mode === 'card', null, { timeout: 120000 })
  watch(); console.log('loaded', JSON.stringify(now), JSON.stringify(await gather()))
  if (brief) await page.waitForTimeout(15000)
  else {
  await page.evaluate(async () => { const b = (await import('./chariot-bots.js')).thumb(Math.random); window.__race.auto = b })
  await page.click('#race .card button'); const seen = []
  for (let i = 0; i < 5; i++) { await page.waitForTimeout(18000); seen.push((await gather()).triangles) }
  await page.waitForFunction(() => window.__race.mode === 'done', null, { timeout: 60000 })
  console.log('race', JSON.stringify(spread(await page.evaluate(() => window.__race.times))), 'slow [ms, race second, before the start]', JSON.stringify(await page.evaluate(() => window.__race.slow)), 'triangles', seen.join(' '))
  }
} else {
  const { lane } = await import(at('tools/street/plan/circus.js')), { without, great } = await import(at('great.js')), { saveFile } = await import(at('mapsave.js')), { fresh, saveKey } = await import(at('game.js'))
  const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, denarii: 500 }); delete s.intro
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, saveFile(s)])
  await page.goto(url); await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 }); await page.waitForSelector('#begin'); await page.click('#begin')
  const line = Array.from({ length: 95 }, (_, i) => { const [x, z] = lane(i * 9.6, 1); const q = without(great.circus, x, z); return [q.x, q.z] })
  await page.evaluate(([x, z]) => Object.assign(window.__t.p, { x, z }), line[0]); await page.waitForTimeout(8000)
  watch(); console.log('loaded', JSON.stringify(now), JSON.stringify(await gather()))
  if (brief) await page.waitForTimeout(15000)
  else {
  const seen = [], run = page.evaluate((line) => new Promise((done) => { const t0 = performance.now(), times = []; let was = t0; const f = (t) => { times.push(t - was); was = t; const k = (performance.now() - t0) / 1000, i = Math.floor(k), u = k - i; if (i >= line.length - 1) return done(times.slice(2)); const [a, b] = line[i], [c, d] = line[i + 1]; Object.assign(window.__t.p, { x: a + (c - a) * u, z: b + (d - b) * u }); requestAnimationFrame(f) }; requestAnimationFrame(f) }), line)
  for (let i = 0; i < 5; i++) { await page.waitForTimeout(17000); seen.push((await gather()).triangles) }
  console.log('walk', JSON.stringify(spread(await run)), 'triangles', seen.join(' '))
  }
}
watch(); console.log('after', JSON.stringify(await gather()), 'peak MB', JSON.stringify(peak)); clearInterval(clock)
await browser.close(); server.close(); process.exit(0)
