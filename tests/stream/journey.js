// Streaming on or off: JOB=sprint (there and back three times across the city) or JOB=trips (24 jumps between far places).
//   STREAM=1  EXTRA='&pool=0'  LEGS=6  PACE=34  OUT=file.jsonl (one line a run)
import { appendFileSync } from 'node:fs'
import { open, wait, done, frames, reset, summary, pct } from './lib.js'
const { JOB = 'sprint', STREAM = '0', EXTRA = '', LEGS = '6', PACE = '34', OUT = '/tmp/journey.jsonl', VIDEO } = process.env
const stream = STREAM === '1'
const STOPS = [[-90, -430], [-20, -200], [0, 12], [150, -60], [330, 60], [360, 330]]
const PLACES = [[0, 12], [-90, -430], [205, 440], [300, -480], [360, 330], [-150, 420], [150, -60], [560, -120], [-420, 200], [700, 400], [-240, -560], [459, -612]]
const g = await open({ stream, extra: EXTRA, at: JOB === 'sprint' ? { x: STOPS[0][0], z: STOPS[0][1] } : undefined, video: VIDEO })
const { page } = g
if (stream) await page.evaluate(() => __stream.done)
await wait(5000)
await page.requestGC(); await wait(1500)
const out = { job: JOB, stream, extra: EXTRA, when: new Date().toISOString(), loaded: g.loaded, playable: g.playable, mem: [g.mem()], start: await g.read() }
// Watches, each frame, how near the nearest thing still undetailed is.
await page.evaluate(() => {
  window.__miss = []
  const watch = () => { if (window.__stream) __miss.push(__stream.state().missing); setTimeout(watch, 100) }
  watch()
  // (No street fight or card may stop the run.)
  __t.s.graduate = true
})
const { execFileSync } = await import('node:child_process')
const kinds = () => Object.fromEntries(g.own.map(({ kind, pid }) => {
  const f = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const top = (f.match(/^\s*[\d.]+ (MB|GB).*$/gm) || []).slice(0, 5).map((l) => l.trim().split(/\s{2,}/)).map((q) => [q.at(-1), q[0]])
  return [kind, { ...Object.fromEntries(top), PEAK: f.match(/phys_footprint_peak: *(.*)/)?.[1] }]
}))
out.kinds = [kinds()]
const all = { iv: [], js: [], up: [], draws: { calls: 0, tris: 0 } }
const take = async () => {
  const f = await page.evaluate(() => ({ ...__f, draws: { ...__draws } }))
  for (const k of ['iv', 'js', 'up']) all[k].push(...f[k])
  if (!f.iv.length) console.log('no frames', g.errors.slice(0, 6), await page.evaluate(() => [__t.p.x, __t.p.z, JSON.stringify(__stream?.state?.())]))
  all.draws.calls += f.draws.calls; all.draws.tris += f.draws.tris
  return summary(f)
}
out.legs = []
if (JOB === 'sprint') {
  const length = await page.evaluate(async (stops) => {
    const { route, nearest } = await import('/world.js'), { smooth } = await import('/movement.js'), { walkable } = await import('/world.js')
    const pts = []
    for (let i = 0; i + 1 < stops.length; i++) {
      const a = nearest({ x: stops[i][0], z: stops[i][1] }), b = nearest({ x: stops[i + 1][0], z: stops[i + 1][1] })
      pts.push({ x: a.x, z: a.z }, ...smooth(a, route(a, b), walkable))
    }
    let s = 0
    window.__line = pts.map((q, i) => ((s += i ? Math.hypot(q.x - pts[i - 1].x, q.z - pts[i - 1].z) : 0), { x: q.x, z: q.z, s }))
    return s
  }, STOPS)
  out.length = Math.round(length)
  for (let leg = 0; leg < +LEGS; leg++) {
    await reset(page)
    await page.evaluate(([back, pace]) => new Promise((ok) => {
      const line = __line, total = line.at(-1).s, t0 = performance.now()
      let i = 0, yaw = null
      const step = () => {
        const s = Math.min(total, ((performance.now() - t0) / 1000) * pace), at = back ? total - s : s
        i = line.findIndex((q) => q.s >= at)
        const b = line[Math.max(1, i)], a = line[Math.max(1, i) - 1], k = (at - a.s) / (b.s - a.s || 1)
        __t.p.x = a.x + (b.x - a.x) * k
        __t.p.z = a.z + (b.z - a.z) * k
        const want = Math.atan2(a.x - b.x, a.z - b.z) + (back ? Math.PI : 0)
        yaw = yaw === null ? want : yaw + Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * 0.05
        __cam(yaw, 0.3, 25)
        if (s < total) requestAnimationFrame(step)
        else ok()
      }
      requestAnimationFrame(step)
    }), [leg % 2 === 1, +PACE])
    out.legs.push(await take())
    await page.requestGC(); await wait(1200); await page.requestGC(); await wait(800)
    out.mem.push(g.mem())
    out.gpu = (out.gpu || []).concat((await g.read()).gl.bufferMB)
  }
} else {
  for (let i = 0; i < 24; i++) {
    const [x, z] = PLACES[(i * 5) % PLACES.length]
    await reset(page)
    const full = await page.evaluate(async ([x, z]) => {
      const { nearest } = await import('/world.js')
      Object.assign(__t.p, nearest({ x, z }))
      __cam(0.4, 0.35, 32)
      const t = performance.now()
      let ms = 0
      if (window.__stream) while (performance.now() - t < 6000) { await new Promise((r) => setTimeout(r, 50)); if (__stream.state().bare60 === 0) { ms = performance.now() - t; break } }
      await new Promise((r) => setTimeout(r, Math.max(0, 3500 - (performance.now() - t))))
      return Math.round(ms)
    }, [x, z])
    out.legs.push({ ...(await take()), full })
    if (i % 4 === 3) { out.mem.push(g.mem()); out.gpu = (out.gpu || []).concat((await g.read()).gl.bufferMB) }
  }
}
out.total = summary(all)
out.long = await page.evaluate(() => window.__long || [])
const miss = await page.evaluate(() => __miss)
if (miss.length) out.missing = { min: Math.min(...miss), p1: pct(miss, 0.01), p5: pct(miss, 0.05), med: pct(miss, 0.5) }
await page.requestGC(); await wait(2500); await page.requestGC(); await wait(2500)
out.mem.push(g.mem())
out.end = await g.read()
out.kinds.push(kinds())
out.errors = g.errors
appendFileSync(OUT, JSON.stringify(out) + '\n')
console.log(process.env.BARE ? 'BARE' : 'PLAYWRIGHT', JOB, stream ? 'ON' : 'OFF', EXTRA, 'load', out.loaded, 'length', out.length, '\n total', JSON.stringify(out.total), '\n mem', out.mem.map((m) => m.page + '+' + m.gpu).join(' '), '\n gpu buffers', out.start.gl.bufferMB, out.gpu?.join(' '), 'arrays', out.start.arrays, out.end.arrays, 'vertex-array objects', out.start.vaos, out.end.vaos, 'live buffers', out.start.gl.buffers, out.end.gl.buffers, '\n missing', JSON.stringify(out.missing), 'full', out.legs.map((l) => l.full).filter(Boolean).join(' '), '\n stream', JSON.stringify(out.end.stream), '\n long', JSON.stringify(out.long.slice(0, 24)), '\n kinds', JSON.stringify(out.kinds), 'ERR', g.errors.slice(0, 3))
await g.close(); done()
