// What the loader changes in sight on a walk, how far off, and how much of the picture it alters. At each change the clock
// stops and two pictures are taken: just before, and just after. Also what other distances would hold in memory, on these
// walks and all over Rome. ROME_MAP=2 OUT=folder QUERY='&hallnear=180&hallaway=225' NET=10 (megabits a second) (heavy.sh)
// SWING=1: at the end of each walk the camera also goes once right round him, in six seconds. START=1: no walks, but the first
// twelve seconds after Begin, and after each of four long jumps.
import { open, wait, done } from './lib.js'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, unlinkSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const { OUT, QUERY = '', NET } = process.env, TILT = +(process.env.TILT || 0.24)
const WAYS = JSON.parse(process.env.WAYS || '{"tuscus":[[-84,120],[-76,292]],"colosseum":[[60,-50],[246,54]],"open":[[-440,640],[-188,525]]}')
mkdirSync(OUT, { recursive: true })
let line = 0
const slow = async (page) => { // (every fetched piece of a building, ours and the great ones, shares the line)
  if (!NET) return
  await page.route(/stream-baked\/near-|\/great-[a-z]+-[a-z]+\.js/, async (r) => {
    const f = new URL(r.request().url()).pathname.slice(1), now = Date.now()
    let bytes = 0; try { bytes = gzipSync(readFileSync(f)).length } catch {}
    line = Math.max(line, now) + (bytes * 8) / (NET * 1000)
    await wait(line - now + 200)
    await r.continue().catch(() => {})
  })
}
const { SWING, START } = process.env
const g = await open({ stream: true, extra: '&map=2' + QUERY, at: START ? { x: 0, z: 12 } : { x: -84, z: 205 }, begin: !START, routes: async (page) => { await slow(page); await page.route('**/great-view.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()) + '\n;globalThis.__greats = all' }) }) } }), { page } = g
if (!START) await page.evaluate(() => __stream.done)
await page.addStyleTag({ content: 'body > *:not(#world) { visibility: hidden !important }' })
await page.evaluate(() => {
  const R = window.requestAnimationFrame; let held = null, lost = 0, last = 0 // (it goes on from where it stopped: a jump would finish other changes unseen)
  window.__hold = (on) => { if (on) held ??= last; else if (held !== null) (lost = null), (held = null) }
  window.requestAnimationFrame = (f) => R((t) => { if (held === null) { if (lost === null) lost = t - last - 16; last = t - lost } f(held ?? last) })
  window.__now = () => last
  const seen = new WeakMap()
  window.__rough = {}; window.__count = {}
  window.__watch = () => { // the next change in sight, or 'end'
    const p = __t.p, c = __stream.camera.position
    for (const a of __stream.areas) {
      const on = (a.state === 'in' && a.mix < 1) || a.state === 'out'
      if (!on) seen.delete(a)
      else if (a.nearOn && !seen.has(a)) return seen.set(a, 1), (window.__it = a), { kind: 'ground detail', way: a.state, at: [a.x, a.z], he: Math.hypot(Math.max(0, Math.abs(a.x - p.x) - a.half), Math.max(0, Math.abs(a.z - p.z) - a.half)), eye: Math.hypot(Math.max(0, Math.abs(a.x - c.x) - a.half), Math.max(0, Math.abs(a.z - c.z) - a.half)), stood: [p.x, p.z] }
    }
    for (const h of __stream.halls) {
      if (!h.extra) seen.delete(h)
      else if (!seen.has(h)) { const b = h.box, d = (q) => Math.hypot(Math.max(0, b.min.x - q.x, q.x - b.max.x), Math.max(0, b.min.z - q.z, q.z - b.max.z)); return seen.set(h, 1), (window.__it = h), { kind: 'building', way: 'in', at: [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2], id: String(h.p.id ?? h.p.name ?? ''), tall: b.max.y - b.min.y, he: d(p), eye: d(c), stood: [p.x, p.z] } }
    }
    for (const q of __greats) for (const name in q.mix) { // the great buildings (great-view.js), each part
      const m = q.mix[name], key = q.near[name]
      if (!(m > 0 && m < 1)) { if (key) seen.delete(key); continue }
      if (!seen.has(key)) return seen.set(key, 1), (window.__it = { get mix() { return q.mix[name] }, set mix(v) { q.mix[name] = v } }), { kind: 'great', id: q.o.id + ' ' + name, way: 'in or out', at: [q.o.x, q.o.z], tall: q.o.h, he: q.his, eye: q.away, stood: [p.x, p.z] }
    }
    // Great buildings still rough although they are inside their own distance: the rule of two.
    let rough = 0
    for (const q of __greats) if (!q.o.arch && q.away < q.o.draw[q.o.outer] && !(q.mix[q.o.outer] > 0)) { rough++; const w = (__rough[q.o.id] ||= { nearest: 1e9, frames: 0 }); w.frames++; w.nearest = Math.min(w.nearest, Math.round(q.away)) }
    __count[rough] = (__count[rough] || 0) + 1
    return null
  }
})
const frame = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))))
const W = 393, H = 659
const gray = (f) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 25 })
const JUMPS = { begin: null, forum: [0, 15], trajan: [-60, -190], colosseum: [246, 54], aventine: [-216, 369] }
for (const [name, [a, b]] of START ? Object.entries(JUMPS).map(([k, v]) => [k, [v, null]]) : Object.entries(WAYS)) {
  if (START) await page.evaluate((a) => { __hold(false); __stream.laid.shown = 1e9; window.__rough = {}; window.__count = {}; window.__until = __now() + 12000; if (a) Object.assign(__t.p, { x: a[0], z: a[1] }) }, a)
  if (START && !a) await page.evaluate(() => (document.querySelector('#seasoned') && !document.querySelector('#begin').offsetParent ? document.querySelector('#seasoned') : document.querySelector('#begin')).click())
  if (!START) await page.evaluate(([a, b, tilt]) => { __hold(false); __t.travel(null); Object.assign(__t.p, { x: a[0], z: a[1] }); const y = Math.atan2(a[0] - b[0], a[1] - b[1]); window.__turned = 0; window.__tilt = tilt; window.__yaw = () => y; __cam(y, tilt, 26) }, [a, b, TILT])
  if (!START) await wait(6000)
  if (!START) await page.evaluate(([x, z]) => { __stream.laid.shown = 1e9; window.__rough = {}; window.__count = {}; __t.travel({ x, z }) }, b)
  const list = []
  for (let n = 0; n < 80; n++) {
    const e = await page.evaluate(([swing, start]) => new Promise((ok) => { let still = 0; __hold(false); const t0 = performance.now(); const f = () => { const e = __watch(); if (e) { __hold(true); return ok(e) } still = __t.path.length ? 0 : still + 1; if (swing && still > 20 && !(window.__turned >= 6.3)) { if (!window.__turned) window.__from = __yaw(); window.__turned = (window.__turned || 0) + 6.3 / 360; __cam(__from + __turned, __tilt, 26); still = 21 }
      (start ? __now() > __until : still > 90) || performance.now() - t0 > 40000 ? ok(null) : requestAnimationFrame(f) }; f() }), [!!SWING, !!START])
    if (!e) break
    const f = (k) => `${OUT}/${name}-${String(n).padStart(2, '0')}-${k}.png`
    for (const [k, mix] of [['before', 0.001], ['after', 0.999]]) { await page.evaluate((m) => (__it.mix = m), mix); await frame(); await page.screenshot({ path: f(k) }) }
    await page.evaluate(() => { __it.mix = __it.state === 'out' ? 0.98 : 0.02 })
    const p = gray(f('before')), q = gray(f('after')); let c = 0, most = 0, x0 = W, x1 = 0, y0 = H, y1 = 0
    for (let i = 0; i < p.length; i++) { const d = Math.abs(p[i] - q[i]); if (d > most) most = d; if (d > 12) { c++; const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } }
    if (!c) for (const k of ['before', 'after']) unlinkSync(f(k)) // (3 MB a pair)
    list.push({ ...e, n, part: (100 * c) / p.length, most, size: c ? [x1 - x0 + 1, y1 - y0 + 1] : [0, 0] })
  }
  const st = await page.evaluate(() => ({ shown: __stream.laid.shown, s: __stream.state(), p: [__t.p.x, __t.p.z], rough: __rough, count: __count })), r = Math.round
  console.log(`== ${name}: ended at ${st.p.map(r)}; ${list.length} changes in sight; ground or paving came nearest at ${r(st.shown)} m; held: buildings ${st.s.hallMB} MB, shelf ${st.s.shelfMB}, ground detail pages ${st.s.pagesUsed}/${st.s.room}`)
  console.log('great buildings rough inside their own distance: frames by how many at once', JSON.stringify(st.count), 'which', JSON.stringify(st.rough))
  for (const e of list.sort((x, y) => y.part - x.part)) console.log(`${e.kind} ${e.id || ''} ${e.way} at ${e.at.map(r)}: ${r(e.he)} m from him, ${r(e.eye)} from the eye${e.tall ? ', ' + r(e.tall) + ' m tall' : ''}; ${e.part.toFixed(2)}% of the picture, over ${e.size.join('x')} points of ${W}x${H}, most ${e.most} (${e.n})`)
}
// What other distances would hold: [sent for, dropped], leaning lead metres ahead.
const cost = await page.evaluate(async (ways) => {
  const { walkable } = await import('/world.js'), out = [], q = (l, k) => l.sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * k))], all = []
  for (let x = -1500; x < 1500; x += 40) for (let z = -1300; z < 1200; z += 40) if (walkable(x, z)) all.push([x, z])
  const line = Object.values(ways).flatMap(([a, b]) => Array.from({ length: 21 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / 20, a[1] + ((b[1] - a[1]) * i) / 20]))
  for (const away of [120, 165, 200, 225, 260, 300]) {
    const held = ([x, z]) => __stream.halls.reduce((n, h) => { const b = h.box; return n + (Math.hypot(Math.max(0, b.min.x - x, x - b.max.x), Math.max(0, b.min.z - z, z - b.max.z)) < away ? h.p.bytes : 0) }, 0) / 1048576
    const pages = ([x, z]) => __stream.areas.reduce((n, a) => n + (Math.hypot(Math.max(0, Math.abs(a.x - x) - a.half), Math.max(0, Math.abs(a.z - z) - a.half)) < away ? 1 : 0), 0)
    const h = all.map(held), w = line.map(held), g = all.map(pages)
    out.push(`within ${away} m: buildings median ${q(h, 0.5).toFixed(1)}, 95% ${q(h, 0.95).toFixed(1)}, most ${q(h, 1).toFixed(1)} MB; on the walks most ${q(w, 1).toFixed(1)}; ground areas median ${q(g, 0.5)}, most ${q(g, 1)}`)
  }
  return out
}, WAYS)
console.log(cost.join('\n'), '\nerrors', g.errors.slice(0, 3))
await g.close(); done()
