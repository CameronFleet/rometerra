// Where a walking player would pass through something solid: every open spot of `inside.floor` against the triangles of the near model.
//   node tools/check-bodies.mjs <id> [--head] [--leave piece,piece]      (--head: also where only the head touches; --leave: pieces to skip)
// People, seats and thin cloth count as solid too, so read the list with the picture beside it. Exit 1 if a body's middle passes through something.
import * as T from 'three'
import { bench } from '../kit/parts.js'
const id = process.argv[2], skip = new Set((process.argv[process.argv.indexOf('--leave') + 1 || 99] || '').split(','))
const { default: model } = await import(`../models/${id}.js`), { default: plan } = await import(`../gallery/plan/${id}.js`)
const inside = plan.inside, seen = new Map(), tris = [], S = 0.15
if (!inside) { console.log('no inside'); process.exit() }
const local = (n) => { if (!seen.has(n)) { const b = bench(T, 7, true); b.level = 2; model.pieces[n].draw(b); seen.set(n, Array.from(b.pos)) } return seen.get(n) }
for (const q of inside.put || Object.keys(model.pieces).map((piece) => ({ piece }))) {
  if (q.gallery || skip.has(q.piece) || !model.pieces[q.piece] || /^(sunlight|shafts?|shut)/.test(q.piece)) continue
  const c = Math.cos(q.yaw || 0), s = Math.sin(q.yaw || 0), f = q.flip ? -1 : 1, p = local(q.piece)
  for (let i = 0; i < p.length; i += 9) { const t = [q.piece]; for (let k = 0; k < 9; k += 3) { const x = p[i + k] * f, z = p[i + k + 2]; t.push(x * c + z * s + (q.x || 0), p[i + k + 1] + (q.y || 0), z * c - x * s + (q.z || 0)) } tris.push(t) }
}
const R = inside.r || 60, cell = new Map(), key = (i, j) => i * 10000 + j
tris.forEach((t, k) => { const xs = [t[1], t[4], t[7]], zs = [t[3], t[6], t[9]]; for (let i = Math.floor(Math.min(...xs) - 0.4); i <= Math.floor(Math.max(...xs) + 0.4); i++) for (let j = Math.floor(Math.min(...zs) - 0.4); j <= Math.floor(Math.max(...zs) + 0.4); j++) { const q = key(i, j); cell.has(q) || cell.set(q, []); cell.get(q).push(k) } })
const clip = (p, y, s) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], da = (a[1] - y) * s, dc = (c[1] - y) * s; if (da >= 0) o.push(a); if (da * dc < 0) { const t = da / (da - dc); o.push(a.map((v, k) => v + (c[k] - v) * t)) } } return o }
const off = (x, z, a, c) => { const dx = c[0] - a[0], dz = c[2] - a[2], l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / l)) : 0; return Math.hypot(x - a[0] - t * dx, z - a[2] - t * dz) }
const within = (x, z, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][2] > z !== p[j][2] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][2])) / (p[j][2] - p[i][2]) + p[i][0]) r = !r; return r }
let bad = 0
for (const [r, lo, hi, name] of [[0.12, 0.35, 1.9, 'body passes through'], ...(process.argv.includes('--head') ? [[0.3, 1.5, 2.15, 'head touches']] : [])]) {
  const hit = new Map(), n = Math.ceil(R / S)
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const x = i * S, z = j * S, y = inside.floor(x, z)
    if (y == null) continue
    for (const k of cell.get(key(Math.floor(x), Math.floor(z))) || []) {
      const t = tris[k]
      if (Math.max(t[2], t[5], t[8]) < y + lo || Math.min(t[2], t[5], t[8]) > y + hi) continue
      const p = clip(clip([[t[1], t[2], t[3]], [t[4], t[5], t[6]], [t[7], t[8], t[9]]], y + lo, 1), y + hi, -1)
      if (p.length > 1 && (within(x, z, p) || p.some((a, m) => off(x, z, a, p[(m + 1) % p.length]) < r))) { hit.set(key(i, j), [i, j, t[0]]); break }
    }
  }
  const groups = []
  for (const [k, h] of hit) { hit.delete(k); const g = [h]; for (const o of g) for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { const q = key(o[0] + a, o[1] + c); if (hit.has(q)) g.push(hit.get(q)), hit.delete(q) } groups.push(g) }
  console.log(`${name}: ${groups.length} places`)
  for (const g of groups.sort((a, b) => b.length - a.length).slice(0, 40)) { const X = g.map((q) => q[0] * S), Z = g.map((q) => q[1] * S), f = (v) => v.toFixed(1); console.log(`  x ${f(Math.min(...X))}..${f(Math.max(...X))}  z ${f(Math.min(...Z))}..${f(Math.max(...Z))}  ${[...new Set(g.map((q) => q[2]))].join(', ')}`) }
  if (r < 0.2) bad = groups.length
}
process.exit(bad ? 1 : 0)
