// Is anything seen to be missing or to change while he runs? For each sample: he is put 260 m back along the way, runs to
// it, and everything stops there. One picture as he would see it, then one with everything near finished: the same place,
// people and light, so whatever differs was missing. And on every frame of the runs, how near the nearest thing still
// unfinished, or changing over, was. ROME_MAP=2 OUT=folder WAY=street|open|corner PACE=17 (heavy.sh)
// NET=10: the big buildings come over a line of that many megabits a second, a fifth of a second away, all sharing it.
import { open, wait, done } from './lib.js'
import { execFileSync } from 'node:child_process'
const { OUT, WAY = 'street', PACE = '17' } = process.env
const WAYS = { street: [[-112, -537], [-25, -250], [0, 15]], open: [[-440, 640], [-188, 525], [100, 640]], corner: [[-112, 60], [0, 15], [75, -60], [188, -75]] }
const g = await open({ stream: true, extra: '&map=2' }), { page } = g
await page.evaluate(() => __stream.done)
const { NET } = process.env, sizes = JSON.parse(execFileSync('node', ['-e', "const fs=require('fs'),z=require('zlib'),o={};for(const f of fs.readdirSync('stream-baked'))if(/^near-/.test(f)&&process.env.NET)o[f]=z.gzipSync(fs.readFileSync('stream-baked/'+f),{level:6}).length;console.log(JSON.stringify(o))"], { maxBuffer: 1 << 24 }))
let line = 0
if (NET) await page.route('**/stream-baked/near-*', async (r) => {
  const bytes = sizes[r.request().url().split('/').pop().split('?')[0]] || 0, now = Date.now()
  line = Math.max(line, now) + (bytes * 8) / (NET * 1000)
  await wait(line - now + 200)
  await r.continue().catch(() => {})
})
await page.addStyleTag({ content: 'body > *:not(#world) { visibility: hidden !important }' })
// LEAVE=1: the control. The nearest big building's file is refused until the second picture; the comparison must see it.
let refuse = !!process.env.LEAVE
if (refuse) await page.route('**/stream-baked/near-*', (r) => (refuse ? r.abort() : r.continue()))
const total = await page.evaluate(async (stops) => {
  const { route, nearest, walkable } = await import('/world.js'), { smooth } = await import('/movement.js'), pts = []
  for (let i = 0; i + 1 < stops.length; i++) { const a = nearest({ x: stops[i][0], z: stops[i][1] }), b = nearest({ x: stops[i + 1][0], z: stops[i + 1][1] }); pts.push({ x: a.x, z: a.z }, ...smooth(a, route(a, b), walkable)) }
  let s = 0
  window.__line = pts.map((q, i) => ((s += i ? Math.hypot(q.x - pts[i - 1].x, q.z - pts[i - 1].z) : 0), { x: q.x, z: q.z, s }))
  window.__put = (s) => { const i = Math.max(1, __line.findIndex((q) => q.s >= s)), b = __line[i], a = __line[i - 1], k = (s - a.s) / (b.s - a.s || 1); Object.assign(__t.p, { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }); return Math.atan2(a.x - b.x, a.z - b.z) }
  // The clock can be stopped: every frame then has the same time.
  const R = window.requestAnimationFrame; let held = null
  window.__hold = (on) => (held = on ? performance.now() : null)
  window.requestAnimationFrame = (f) => R((t) => f(held ?? t))
  return s
}, WAYS[WAY])
const samples = (process.env.LEAVE ? [0.25, 1] : [0.25, 0.45, 0.65, 0.85, 1]).map((k) => k * total), near = { unfinished: 1e9, unfinishedBig: 1e9, changing: 1e9, changingBig: 1e9 }
for (const [n, s] of samples.entries()) {
  const r = await page.evaluate(async ([from, to, pace]) => {
    __hold(false)
    let yaw = __put(from)
    await new Promise((r) => setTimeout(r, 2500)) // (behind the curtain, and a moment's rest)
    const far = { unfinished: 1e9, unfinishedBig: 1e9, changing: 1e9, changingBig: 1e9 }, t0 = performance.now()
    await new Promise((ok) => { const f = () => {
      const s = Math.min(to, from + ((performance.now() - t0) / 1000) * pace), want = __put(s)
      yaw += Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * 0.05
      __cam(yaw, 0.3, 25)
      for (const a of __stream.areas) { if (a.state !== 'in') far.unfinished = Math.min(far.unfinished, a.d); else if (a.mix < 1 && a.nearOn) far.changing = Math.min(far.changing, a.d) }
      for (const h of __stream.halls) { if (h.state !== 'in') far.unfinishedBig = Math.min(far.unfinishedBig, h.d); if (h.extra) far.changingBig = Math.min(far.changingBig, h.d) }
      s < to ? requestAnimationFrame(f) : ok()
    }; requestAnimationFrame(f) })
    __hold(true)
    return far
  }, [Math.max(0, s - 260), s, +PACE])
  for (const k in near) near[k] = Math.min(near[k], r[k])
  await wait(400)
  const a = `${OUT}/run-${WAY}-${n}-seen.png`, b = `${OUT}/run-${WAY}-${n}-whole.png`
  await page.screenshot({ path: a })
  refuse = false
  // Everything within 330 m in its full version (more than the haze shows), with the clock still stopped.
  await page.evaluate(async () => { const k = __stream.knobs, was = { ...k }; Object.assign(k, { near: 200, away: 260, hallNear: 260, hallAway: 300, slice: 12, cap: 4e6 }); const t = performance.now(); while (performance.now() - t < 6000) { __stream.update({ x: __t.p.x, z: __t.p.z }, __stream.camera, 1 / 60, true); await new Promise((r) => setTimeout(r, 16)) } Object.assign(k, was) })
  await page.screenshot({ path: b })
  refuse = !!process.env.LEAVE
  const d = execFileSync('ffmpeg', ['-v', 'error', '-i', a, '-i', b, '-filter_complex', 'blend=all_mode=difference,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 27 })
  let over = 0, most = 0; for (const v of d) { if (v > 12) over++; if (v > most) most = v }
  console.log(WAY, 'sample', n, 'at', Math.round(s), 'of', Math.round(total), 'm: points that differ', ((100 * over) / d.length).toFixed(3) + '%, most', most, JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v)]))))
}
const st = await page.evaluate(() => ({ ground: __stream.laid.shown, s: __stream.state() }))
console.log(WAY, 'nearest, metres:', JSON.stringify(Object.fromEntries(Object.entries({ ...near, groundOrPavingShown: st.ground }).map(([k, v]) => [k, Math.round(v)]))), 'denied', st.s.denied, 'behind the curtain at most', st.s.behind, 'ms', 'ERR', g.errors.slice(0, 4))
await g.close(); done()
