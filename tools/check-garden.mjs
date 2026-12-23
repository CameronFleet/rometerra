// Walks a garden's layout.  node tools/check-garden.mjs <id> [...]   Every way 2.4 m clear, everything open can be reached from the first way's start, nobody is stuck, nothing leaves the lot, no crown stands before him on a way.
import { lay, roofs, crown, boxes } from '../gallery/plan/gardens.js'
let bad = 0
for (const id of process.argv.slice(2)) {
  const { default: G } = await import(`../gallery/plan/garden-${id}.js`), o = lay(G), [W, D] = G.size, X = W / 2, Z = D / 2, say = (t) => { bad++; console.log(' !', id, t) }
  for (const q of [...o.pieces, ...o.plants]) if (![q.x, q.y, q.z, q.yaw, q.sx, q.sy, q.sz].every(Number.isFinite)) say('not a number: ' + JSON.stringify(q)); else if (q.k !== 'gravel' && (Math.abs(q.x) > X || Math.abs(q.z) > Z)) say(`${q.k} stands outside the lot at ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`)
  const shut = (x, z, r) => { const h = o.height(x, z); return o.solid.some(([u, v, w, d, from, to, t]) => { if (from > h + 1.6 || to < h + 0.6) return false; const c = Math.cos(t), s = Math.sin(t), a = x - u, b = z - v; return Math.abs(a * c - b * s) < w / 2 + r && Math.abs(a * s + b * c) < d / 2 + r }) }
  for (const w of G.ways) for (let i = 1; i < w.length; i++) { const [a, b] = [w[i - 1], w[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let was = null; for (let t = 0; t <= l; t += 0.5) { const x = a[0] + ((b[0] - a[0]) * t) / l, z = a[1] + ((b[1] - a[1]) * t) / l; if (shut(x, z, 1.15)) { say(`way narrower than 2.4 at ${x.toFixed(1)}, ${z.toFixed(1)}`); break } const h = o.height(x, z); if (was !== null && Math.abs(h - was) > 0.8) { say(`a drop of ${(h - was).toFixed(1)} on a way at ${x.toFixed(1)}, ${z.toFixed(1)}`); break } was = h } }
  const N = 0.5, nx = Math.round(W / N), nz = Math.round(D / N), at = (i, j) => [-X + (i + 0.5) * N, -Z + (j + 0.5) * N], open = [], H = []
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const [x, z] = at(i, j); open.push(!shut(x, z, 0.3)); H.push(o.height(x, z)) }
  const seen = new Uint8Array(open.length), s0 = G.ways[0][0], i0 = Math.min(nx - 1, Math.max(0, Math.floor((s0[0] + X) / N))), j0 = Math.min(nz - 1, Math.max(0, Math.floor((s0[1] + Z) / N))), q = [j0 * nx + i0]; seen[q[0]] = 1
  if (!open[q[0]]) say('the start is shut')
  while (q.length) { const k = q.pop(), i = k % nx, j = (k - i) / nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + a, n = j + b, e = n * nx + m; if (m < 0 || n < 0 || m >= nx || n >= nz || seen[e] || !open[e] || Math.abs(H[e] - H[k]) > 0.8) continue; seen[e] = 1; q.push(e) } }
  let lost = 0, first = null; for (let k = 0; k < open.length; k++) if (open[k] && !seen[k]) { lost++; first ??= at(k % nx, Math.floor(k / nx)) }
  if (process.env.MAP) for (let j = 0; j < nz; j += 2) { let r = ''; for (let i = 0; i < nx; i++) r += open[j * nx + i] ? (seen[j * nx + i] ? '.' : 'o') : '#'; console.log(r) }
  const hid = o.plants.filter((p) => crown[p.k] && o.hidden(p.k, p.x, p.z, p.sy)); if (hid.length) console.log('  before him on a way:', [...new Set(hid.map((p) => p.k + ' ' + p.x.toFixed(0) + ',' + p.z.toFixed(0)))].join('  '))
  const n = {}; for (const p of [...o.pieces, ...o.plants]) n[p.k] = (n[p.k] || 0) + 1
  console.log(id, 'pieces', o.pieces.length, 'plants', o.plants.length, 'open but not reached:', (lost * N * N).toFixed(0), 'm2', first ? 'first ' + first : '', JSON.stringify(n))
}
process.exit(bad ? 1 : 0)
