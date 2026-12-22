// What the houses of the planned city would cost a phone: every street, every 30 m, looking both ways.   node plan/cost.mjs
// Uses the baked triangle counts of the models there are, and the same near / mid / far rule as plan/view/view.js. No allowance for houses hidden behind others.
import * as K from './city.mjs'
const T = {}; let held = 0
for (const m of ['insula', 'thermopolium', 'bakery', 'horreum', 'domus', 'fullonica']) for (const [k, p] of Object.entries((await import(`../gallery/data/${m}.js`)).default.pieces)) { T[m + k] = [p.near.i / 3, p.mid.i / 3, p.far.i / 3]; if (Object.values(K.PIECE).some(([a, b]) => a === m && b === k)) held += p.near.held + p.mid.held + p.far.held }
const rows = []
for (const l of K.lines) for (let i = 0; i < l.at.length - 8; i += 8) for (const s of [1, -1]) {
  const a = l.at[i], b = l.at[i + 4], yaw = Math.atan2((b[0] - a[0]) * s, (b[1] - a[1]) * s), half = 0.6 // wider than a phone held upright (about 0.32) or a turned one with margin
  let near = 0; const n = [0, 0, 0], kinds = new Set(); let tri = 0
  const L = K.plots.map((p) => [p, Math.hypot(p.x - a[0], p.z - a[1])]).filter((q) => q[1] < 265).sort((p, q) => p[1] - q[1])
  for (const [p, d] of L) { let t = Math.atan2(p.x - a[0], p.z - a[1]) - yaw; t = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); if (d > 14 && t > half + 7 / d) continue; const v = d < 34 && near < 10 ? 0 : d < 90 ? 1 : 2; if (!v) near++; n[v]++; const k = K.PIECE[p.type].join(''); tri += T[k][v]; kinds.add(k + v) }
  rows.push({ key: l.key, x: Math.round(a[0]), z: Math.round(a[1]), n, houses: n[0] + n[1] + n[2], tri: Math.round(tri), batches: kinds.size, around: L.length })
}
rows.sort((a, b) => b.tri - a.tri)
const q = (k, f) => rows.map((r) => r[k]).sort((a, b) => a - b)[Math.floor(f * (rows.length - 1))]
console.log('views', rows.length); for (const k of ['tri', 'houses', 'batches', 'around']) console.log(k, 'median', q(k, 0.5), '95%', q(k, 0.95), 'worst', q(k, 1))
console.log(rows.slice(0, 5).map((r) => JSON.stringify(r)).join('\n'))
console.log('models held in memory', (held / 1e6).toFixed(1), 'MB; places', K.plots.length, 'at 100 bytes', (K.plots.length / 1e4).toFixed(2), 'MB')
