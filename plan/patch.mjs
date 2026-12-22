// A small version: the plan before, file for file, with only the named changes taken over from a fresh export.
//   node plan/patch.mjs <release id>     (from, fresh export and changes are in releases.js)
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { releases } from './releases.js'
const here = new URL('./', import.meta.url).pathname, id = process.argv[2], fresh = process.argv[3], R = releases[id], from = here + R.from, out = process.argv[4] || here + id
const load = (d, n) => JSON.parse(readFileSync(`${d}/${n}.json`)), r2 = (n) => Math.round(n * 100) / 100, log = []
mkdirSync(out, { recursive: true }); for (const f of readdirSync(from)) copyFileSync(`${from}/${f}`, `${out}/${f}`)
const save = (n, d) => writeFileSync(`${out}/${n}.json`, JSON.stringify(d).replace(/},\{/g, '},\n{'))
const inBox = (x, z, b, m = 0) => x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m
for (const [name, q] of Object.entries(R.rows)) { // rows by id: taken over, dropped, or new at the end
  let old = load(from, name); const now = existsSync(`${fresh}/${name}.json`) ? load(fresh, name) : [], by = new Map(now.map((r) => [r.id, r]))
  const need = (i) => by.get(i) || (() => { throw new Error(`${name}: ${i} is not in the fresh export`) })()
  old = old.filter((r) => !q.drop?.includes(r.id)).map((r) => (q.take?.includes(r.id) ? need(r.id) : r)); for (const i of q.add || []) old.push(need(i))
  if (q.only) old = old.map((r) => { const o = q.only[r.id]; if (!o) return r; const n = { ...r }; for (const k of o) n[k] = need(r.id)[k]; return n })
  if (q.edit) old = old.map((r) => (q.edit[r.id] ? { ...r, ...q.edit[r.id](r) } : r))
  save(name, old); log.push(`${name}: ${Object.entries(q).map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(' ') : Object.keys(v).join(' ')}`).join('; ')}`)
}
if (R.whole) for (const n of R.whole) { copyFileSync(`${fresh}/${n}.json`, `${out}/${n}.json`); log.push(`${n}: new file`) }
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }
// Ground: the fresh heights inside each box or along each strip, run into the old ones over 6 or 2.5 m.
const grid = (o, n) => { let c = 0, most = 0; for (let j = 0; j < o.rows; j++) for (let i = 0; i < o.columns; i++) { const x = o.origin[0] + i * o.step, z = o.origin[1] + j * o.step; let t = 0; for (const q of R.strips || []) for (let n = 1; n < q.pts.length; n++) t = Math.max(t, 1 - Math.max(0, seg(x, z, q.pts[n - 1], q.pts[n]) - q.half) / 2.5); for (const b of R.boxes || []) t = Math.max(t, 1 - Math.hypot(Math.max(0, b[0] - x, x - b[2]), Math.max(0, b[1] - z, z - b[3])) / 6); if (t <= 0) continue; const k = j * o.columns + i, y = r2(o.heights[k] * (1 - t) + n.heights[k] * t); if (Math.abs(y - o.heights[k]) > 0.05) c++; most = Math.max(most, Math.abs(y - o.heights[k])); o.heights[k] = y } return [c, r2(most)] }
{ const o = load(from, 'hills'), n = load(fresh, 'hills'); log.push(`hills: ${grid(o, n).join(' cells, at most ')} m`); save('hills', o); const f = load(from, 'hills-fine'), g = load(fresh, 'hills-fine'); f.forEach((h, i) => grid(h, g[i])); save('hills-fine', f) }
// Walls end at a great building's outline.
{ const L = load(out, 'landmarks'), inside = (x, z) => L.some((o) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; return Math.abs(a * c - b * s) < o.w / 2 - 0.05 && Math.abs(a * s + b * c) < o.d / 2 - 0.05 }), W = []
  for (const w of load(out, 'retaining')) { const [a, b] = [w.pts[0], w.pts.at(-1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (s) => [r2(a[0] + ((b[0] - a[0]) * s) / len), r2(a[1] + ((b[1] - a[1]) * s) / len)]; let lo = 0, hi = len
    while (lo < hi && inside(...at(lo))) lo += 0.1; while (hi > lo && inside(...at(hi))) hi -= 0.1
    if (lo === 0 && hi === len) { W.push(w); continue } if (hi - lo < 0.6) { log.push(`retaining: ${w.id} gone, ${len.toFixed(1)} m, inside a great building`); continue }
    log.push(`retaining: ${w.id} ${len.toFixed(1)} m long, now ${(hi - lo).toFixed(1)}`); W.push({ ...w, pts: [at(lo), at(hi)], features: w.features.map((f) => ({ ...f, at: r2(f.at - lo) })).filter((f) => f.at - f.w / 2 > -0.1 && f.at + f.w / 2 < hi - lo + 0.1) }) }
  save('retaining', W) }
{ const m = load(from, 'meta'); m.version = id; m.from = R.from; m.changes = [...R.notes, ...log]; m.counts = { roads: load(out, 'roads').length, landmarks: load(out, 'landmarks').length, plots: load(out, 'plots').length }; m.checks = load(fresh, 'meta').checks; save('meta', m) }
// What really differs, told from the files themselves.
for (const f of readdirSync(out)) { const n = f.slice(0, -5), a = existsSync(`${from}/${f}`) ? load(from, n) : null, b = load(out, n); if (JSON.stringify(a) === JSON.stringify(b) || n === 'meta' || /hills/.test(n)) continue; if (!a || !Array.isArray(b)) { console.log(n, 'differs'); continue } const x = new Map(a.map((r) => [r.id, JSON.stringify(r)])), y = new Map(b.map((r) => [r.id, JSON.stringify(r)])); console.log(n, 'gone', [...x.keys()].filter((i) => !y.has(i)).join(' ') || '-', '| new', [...y.keys()].filter((i) => !x.has(i)).join(' ') || '-', '| changed', [...y.keys()].filter((i) => x.has(i) && x.get(i) !== y.get(i)).join(' ') || '-') }
console.log(log.join('\n'))
