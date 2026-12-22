// The real clearance round a landmark, measured from its whole outline (corners too), from a folder of plan data.
// node plan/gaps.mjs <folder> <id…>   An id with ":oval" is measured as an oval.
import { readFileSync } from 'node:fs'
const [dir, ...ids] = process.argv.slice(2), load = (f) => JSON.parse(readFileSync(`${dir}/${f}.json`)), marks = load('landmarks'), plots = load('plots'), roads = load('roads')
const out = (o, oval) => { const P = [], c = Math.cos(o.yaw), s = Math.sin(o.yaw), add = (u, v) => P.push([o.x + u * c + v * s, o.z - u * s + v * c, u, v]); if (oval) for (let i = 0; i < 720; i++) add((Math.cos(i * Math.PI / 360) * o.w) / 2, (Math.sin(i * Math.PI / 360) * o.d) / 2); else { const n = Math.ceil(o.w / 0.5), m = Math.ceil(o.d / 0.5); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) add((i / n - 0.5) * o.w, (e * o.d) / 2); for (let i = 0; i <= m; i++) for (const e of [-1, 1]) add((e * o.w) / 2, (i / m - 0.5) * o.d) } return P }
const toBox = (x, z, o) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z, u = Math.abs(a * c - b * s) - o.w / 2, v = Math.abs(a * s + b * c) - o.d / 2; return u < 0 && v < 0 ? Math.max(u, v) : Math.hypot(Math.max(u, 0), Math.max(v, 0)) }
const near = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }
for (const q of ids) {
  const [id, oval] = q.split(':'), o = marks.find((m) => m.id === id), P = out(o, oval), found = []
  const side = ([, , u, v]) => { const a = Math.abs(u) / o.w > Math.abs(v) / o.d ? (u > 0 ? '+x' : '-x') : v > 0 ? '+z' : '-z'; return Math.abs(u) / o.w > 0.46 && Math.abs(v) / o.d > 0.46 ? 'corner ' + (u > 0 ? '+x' : '-x') + (v > 0 ? '+z' : '-z') : a }
  const best = (name, f, kind) => { let m = [Infinity]; for (const p of P) { const d = f(p[0], p[1]); if (d < m[0]) m = [d, p] } if (m[0] < 40) found.push([m[0], name, side(m[1]), kind, m[1]]) }
  for (const m of marks) if (m !== o && Math.hypot(m.x - o.x, m.z - o.z) < 300) best(m.id, (x, z) => toBox(x, z, m), 'landmark')
  for (const r of roads) if (r.pts.some((p, i) => i && near(o.x, o.z, r.pts[i - 1], p) < 200)) best(r.key || r.id, (x, z) => Math.min(...r.pts.slice(1).map((p, i) => near(x, z, r.pts[i], p))) - r.half, r.cls === 'lane' ? 'lane' : 'street')
  for (const p of plots) if (Math.hypot(p.x - o.x, p.z - o.z) < 200) best('house ' + p.id, (x, z) => toBox(x, z, p), 'house')
  console.log(`${id} ${o.w} x ${o.d}${oval ? ' as an oval' : ''}`)
  const seen = {}; for (const [d, n, s, k, p] of found.sort((a, b) => a[0] - b[0])) { const key = k + s; if ((k === 'house' || k === 'lane') && seen[key]) continue; seen[key] = 1; if (k === 'house' || k === 'lane' ? d < 25 : 1) console.log(`  ${d.toFixed(1).padStart(5)} m  ${s.padEnd(12)} ${n} (${p[0].toFixed(0)}, ${p[1].toFixed(0)})`) }
}
