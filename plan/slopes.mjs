// Turns the terraces of terraces.js into ground, walls and stairs. Used by city.mjs.
import { terraced } from './terraces.js'
const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c } return c }
const near = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz), t] }
const len = (P) => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return s }
export const hills = terraced
// A stair as flights and landings: [how far along, height] pairs.
export const flights = (rise, land) => { let n8 = 0, left = Math.round(rise / 0.65); while (left % 3) (left -= 2), n8++; if (left < 0) throw new Error('no flights for ' + rise); const f = [...Array(left / 3).fill([4.8, 1.95, 12]), ...Array(n8).fill([3.2, 1.3, 8])]; const at = [[0, 0]]; let s = 0, y = 0; f.forEach(([l, h], i) => { s += l; y += h; at.push([s, y]); if (i < f.length - 1) { s += 2.4; at.push([s, y]) } }); if (land) { s += 2.4; at.push([s, y]) } return { at, length: s, steps: f.reduce((a, q) => a + q[2], 0), count: f.length } }
// A stair street: 12 steps up, then a level stretch of 5 m with a house door on each side, and so on. Each pair of houses stands level with its stretch.
const STREET = 9.8
export const pads = []
for (const h of terraced) for (const q of h.streets || []) { const n = Math.round((q.top - q.foot) / 1.95), L = Math.hypot(q.to[0] - q.from[0], q.to[1] - q.from[1]), e = [(q.to[0] - q.from[0]) / L, (q.to[1] - q.from[1]) / L], P = (s, d) => [q.from[0] + e[0] * s - e[1] * d, q.from[1] + e[1] * s + e[0] * d]
  if (Math.abs(n * 1.95 - (q.top - q.foot)) > 0.02) throw new Error(q.id + ' does not come out in flights')
  const at = [[0, 0]]; for (let i = 0; i < n; i++) at.push([i * STREET + 4.8, (i + 1) * 1.95], [(i + 1) * STREET, (i + 1) * 1.95])
  h.stairs.push({ id: q.id, name: q.name, half: 2.5, street: true, pts: [q.from, P(n * STREET, 0)], foot: q.foot, top: q.top, steps: n * 12, flights: n, at: at.map(([s, y]) => [s, q.foot + y]) })
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) { if (q.skip?.includes(`${i}${side < 0 ? 'a' : 'b'}`)) continue; const s = (i + 0.5) * STREET + 2.4, y = q.foot + (i + 1) * 1.95, c = P(s, side * (2.9 + 6)); pads.push({ hill: h.hill, street: q.id, i, side, x: c[0], z: c[1], w: STREET, d: 13.4, open: !!q.open?.includes(`${i}${side < 0 ? 'a' : 'b'}`), up: +y.toFixed(2), yaw: Math.atan2(e[1] * side, -e[0] * side) }) }
}
export const stairs = terraced.flatMap((h) => h.stairs.map((q) => { if (q.at) return { ...q, hill: h.hill, L: q.at.at(-1)[0] }; const f = flights(q.top - q.foot, q.land !== false), L = len(q.pts).at(-1), k = L / f.length; if (k < 0.97) console.error(`${q.id} is ${L.toFixed(1)} m long but needs ${f.length.toFixed(1)}`); return { ...q, hill: h.hill, steps: f.steps, flights: f.count, at: f.at.map(([s, y]) => [s * k, q.foot + y]), L } }))
const along = (q, x, z) => { const [a, b] = q.pts, dx = (b[0] - a[0]) / q.L, dz = (b[1] - a[1]) / q.L; return [(x - a[0]) * dx + (z - a[1]) * dz, (x - a[0]) * dz - (z - a[1]) * dx] }
const onPad = (x, z) => pads.find((p) => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), a = x - p.x, b = z - p.z; return Math.abs(a * c - b * s) <= p.w / 2 && Math.abs(a * s + b * c) <= p.d / 2 })
export const roads = terraced.flatMap((h) => h.roads.map((r) => { const s = len(r.pts), K = Object.keys(r.at).map(Number).sort((a, b) => a - b), y = r.pts.map((_, i) => { const j = K.findIndex((q) => q >= i), b = K[j], a = K[Math.max(0, j - 1)]; return b === i ? r.at[b] : r.at[a] + ((r.at[b] - r.at[a]) * (s[i] - s[a])) / (s[b] - s[a]) }); return { ...r, hill: h.hill, s, y, grade: Math.max(...y.slice(1).map((v, i) => (v - y[i]) / (s[i + 1] - s[i]))) } }))
export const lanes = terraced.flatMap((h) => h.lanes.map((l) => { const s = len(l.pts); return { ...l, hill: h.hill, ...(Array.isArray(l.up) ? { y: s.map((v) => l.up[0] + ((l.up[1] - l.up[0]) * v) / s.at(-1)) } : {}) } }))
const stairY = (q, s) => { for (let i = 1; i < q.at.length; i++) if (s <= q.at[i][0]) { const [a, b] = [q.at[i - 1], q.at[i]]; return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0] || 1) } return q.top }
export const natural = { at: null, taken: () => false, street: () => false } // the hill as it lay, and what a bank may not cover; set by city.mjs
const edgeOf = (P, x, z) => { let d = Infinity; for (let i = 0; i < P.length; i++) d = Math.min(d, near(x, z, P[i], P[(i + 1) % P.length])[0]); return d }
const stairAt = (q, x, z, side) => { const [a, b] = q.pts, dx = b[0] - a[0], dz = b[1] - a[1], s = ((x - a[0]) * dx + (z - a[1]) * dz) / q.L; return s < -0.2 || s > q.L + 0.2 || Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / q.L > q.half + side ? null : stairY(q, Math.max(0, Math.min(q.L, s))) }
// The ground to draw: like the walking height, but 0.4 below every stair, landing and made road, so it never shows through.
export const under = (x, z, y) => { for (const q of stairs) { const v = stairAt(q, x, z, 1); if (v !== null) y = Math.min(y, v - 0.55) } for (const r of roads) for (let i = 1; i < r.pts.length; i++) { const [d, t] = near(x, z, r.pts[i - 1], r.pts[i]); if (d < r.half + 1) y = Math.min(y, r.y[i - 1] + (r.y[i] - r.y[i - 1]) * t - 0.4) } return y }
// The made height at a point, or null where the hill is left as it lies.
export function made(x, z) {
  let y = null
  for (const h of terraced) {
    for (const l of h.levels) if (inPoly(l.poly, x, z) && edgeOf(l.poly, x, z) > 1.4) y = l.up // full height only behind the wall's cap
    for (const r of h.rock) if (inPoly(r.poly, x, z)) { const n = r.n[0] ** 2 + r.n[1] ** 2, t = ((x - r.a[0]) * r.n[0] + (z - r.a[1]) * r.n[1]) / n; y = r.from + (r.to - r.from) * Math.max(0, Math.min(1, t)) }
  }
  { const p = onPad(x, z); if (p) y = p.up }
  for (const q of stairs) { const s = along(q, x, z); if (s && Math.abs(s[1]) < q.half + 0.6) { if (s[0] < 0 && s[0] > -2 * q.half - 0.8) y = q.foot; else if (s[0] > q.L && s[0] < q.L + 2 * q.half + 0.8) y = q.top } } // level ground before and after every stair, as deep as the stair is wide
  let best = Infinity, bank = null
  for (const r of roads) for (let i = 1; i < r.pts.length; i++) { const [d, t] = near(x, z, r.pts[i - 1], r.pts[i]); if (d < r.half + 3.4 && d < best) (best = d), (y = r.y[i - 1] + (r.y[i] - r.y[i - 1]) * t), (bank = null)
    else if (y === null && natural.at && d < r.half + 30 && (!bank || d < bank[0])) bank = [d, r.y[i - 1] + (r.y[i] - r.y[i - 1]) * t, r] }
  if (y === null) for (const l of lanes) if (l.up !== undefined) { let b = l.half + 1.2; for (let i = 1; i < l.pts.length; i++) { const [d, t] = near(x, z, l.pts[i - 1], l.pts[i]); if (d < b) (b = d), (y = l.y ? l.y[i - 1] + (l.y[i] - l.y[i - 1]) * t : l.up) } }
  if (y === null && bank && !natural.taken(x, z) && !natural.street(x, z)) { const [d, v, r] = bank, n = natural.at(x, z), run = 0.7 * (d - r.half - 3.4), lo = v - (r.edge || 1.3) - run, hi = v + run; y = n < lo ? lo : n > hi ? hi : null } // a planted bank down from the road's wall, or up from its edge
  const bed = natural.bed?.(x, z) ?? null; if (bed && !(bed[1] && roads.some((r) => r.pts.some((p, i) => i && near(x, z, r.pts[i - 1], p)[0] < r.half + 0.4)))) y = bed[0]
  for (const q of stairs) for (let i = 1; i < q.pts.length; i++) { const [d, t] = near(x, z, q.pts[i - 1], q.pts[i]); if (d < q.half + 0.4 && (t > 0 || d < 0.5) && (t < 1 || d < 0.5)) y = stairY(q, t * q.L) }
  return y
}
// Walls along every terrace edge where the ground really drops, broken where a road or a stair goes through.
export function edges(height) {
  const walls = [], rock = [], round = (n) => Math.round(n / 0.65) * 0.65
  const corner = (p, a, b) => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.x + a * c + b * s, p.z - a * s + b * c] }, sides = pads.map((p) => ({ id: `${p.street}-${p.i}${p.side < 0 ? 'a' : 'b'}`, hill: p.hill, up: p.up, poly: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => corner(p, (a * p.w) / 2, (b * p.d) / 2)) }))
  for (const h of [...terraced, ...terraced.map((h) => ({ hill: h.hill, levels: [...sides, ...(natural.beds || [])].filter((l) => l.hill === h.hill) }))]) for (const l of h.levels) for (let i = 0; i < l.poly.length; i++) {
    let a = l.poly[i], b = l.poly[(i + 1) % l.poly.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [u[1], -u[0]]
    if (inPoly(l.poly, (a[0] + b[0]) / 2 + n[0], (a[1] + b[1]) / 2 + n[1])) n = [-n[0], -n[1]] // n points out
    // Sampled every half metre, then joined up: a wall is 1.3, 2.6 or 3.9 high, and no stretch is shorter than 4 m if it has a neighbour.
    let runs = []
    for (let s = 0.25; s < L; s += 0.5) {
      const p = [a[0] + u[0] * s, a[1] + u[1] * s], y = (t) => made(p[0] + n[0] * t, p[1] + n[1] * t) ?? height(p[0] + n[0] * t, p[1] + n[1] * t), yi = y(-2.2), d = yi - y(2.2)
      const through = (l.door && Math.hypot(p[0] - l.door[0], p[1] - l.door[1]) < 4) || roads.some((r) => r.pts.some((q, k) => k && near(...p, r.pts[k - 1], q)[0] < r.half + 1)) || stairs.some((r) => near(...p, r.pts[0], r.pts.at(-1))[0] < r.half + 0.4)
      const kind = through || natural.taken(p[0] + n[0] * 2.2, p[1] + n[1] * 2.2) || Math.abs(yi - l.up) > 0.3 || d < 0.6 ? 'open' : d > 4.3 ? 'rock' : 'wall', high = kind === 'wall' ? Math.min(3, Math.ceil((d - 0.3) / 1.3)) * 1.3 : kind === 'rock' ? d : 0, last = runs.at(-1)
      if (last && last.kind === kind && (kind !== 'wall' || last.high === high)) { last.to = s + 0.25; last.high = Math.max(last.high, high) } else runs.push({ kind, high, from: s - 0.25, to: s + 0.25 })
    }
    for (let again = true; again; ) { again = false; for (let k = 0; k < runs.length; k++) { const r = runs[k]; if (r.kind === 'open' || r.to - r.from >= 4) continue; const o = [runs[k - 1], runs[k + 1]].filter((q) => q && q.kind !== 'open').sort((p, q) => (p.kind === r.kind ? 0 : 1) - (q.kind === r.kind ? 0 : 1) || q.to - q.from - p.to + p.from)[0]; if (!o) continue; o.from = Math.min(o.from, r.from); o.to = Math.max(o.to, r.to); if (r.kind === o.kind) o.high = Math.max(o.high, r.high); runs.splice(k, 1); again = true; break } }
    runs = runs.filter((r) => r.kind !== 'open' && r.to - r.from > 1.2)
    for (let k = runs.length - 1; k > 0; k--) if (runs[k].kind === runs[k - 1].kind && runs[k].high === runs[k - 1].high && runs[k].from - runs[k - 1].to < 0.1) { runs[k - 1].to = runs[k].to; runs.splice(k, 1) }
    const highLeft = u[1] * n[0] - u[0] * n[1] < 0 // the high side is on the left as you go along the line
    for (const r of runs) { const line = [r.from, r.to].map((s) => [a[0] + u[0] * s, a[1] + u[1] * s]); if (!highLeft) line.reverse(); (r.kind === 'wall' ? walls : rock).push({ hill: h.hill, level: l.id, pts: line, foot: +(l.up - r.high).toFixed(2), top: l.up }) }
  }
  // Beside a cart road: held up on its low side, cut into the hill on its high side. In lengths of 5 m, each level.
  const yAt = (x, z) => made(x, z) ?? height(x, z)
  for (const r of roads) for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = Math.max(1, Math.round(L / 5))
    for (const side of [-1, 1]) for (let k = 0; k < N; k++) { const n = [-u[1] * side, u[0] * side], at = (s, o) => [a[0] + u[0] * s + n[0] * o, a[1] + u[1] * s + n[1] * o], s0 = (k * L) / N, s1 = ((k + 1) * L) / N, off = r.half + 3.3, ys = [s0, (s0 + s1) / 2, s1].map((s) => r.y[i - 1] + ((r.y[i] - r.y[i - 1]) * s) / L), d = [s0 + 0.5, (s0 + s1) / 2, s1 - 0.5].map((s, j) => ys[j] - yAt(...at(s, off + 1.8))).sort((p, q) => Math.abs(p) - Math.abs(q)).at(-1)
      if (Math.abs(d) < 0.7) continue
      const mid = [s0, (s0 + s1) / 2, s1].map((s) => at(s, off)); if (mid.some((p) => lanes.some((l) => l.pts.some((q, j) => j && near(...p, l.pts[j - 1], q)[0] < l.half + 1)) || stairs.some((q) => near(...p, q.pts[0], q.pts.at(-1))[0] < q.half + 0.5) || roads.some((o) => o.pts.some((q, j) => j && !(o === r && Math.abs(j - i) < 1) && near(...p, o.pts[j - 1], q)[0] < o.half + (o === r ? 1.2 : 2))))) continue
      const high = d > 0 ? Math.max(...ys) : Math.min(...ys) - d, low = d > 0 ? high - d : Math.min(...ys), line = [at(s0, off), at(s1, off)], left = (u[1] * n[0] - u[0] * n[1] < 0) === d > 0; if (!left) line.reverse()
      if (Math.abs(d) > 4.3) rock.push({ hill: r.hill, level: r.id, pts: line, foot: +low.toFixed(2), top: +high.toFixed(2) })
      else walls.push({ hill: r.hill, level: r.id, pts: line, foot: +(high - Math.min(3, Math.ceil((high - low - 0.3) / 1.3)) * 1.3).toFixed(2), top: +high.toFixed(2) }) } }
  return { walls, rock }
}

// Fills a row as full as it goes: which houses, side by side, leave the least over.
export function fill(L, size, seed) { const T = Object.keys(size); let best = null, n = seed * 7919 + 13; const roll = () => ((n = (n * 16807) % 2147483647) / 2147483647)
  for (let k = 0; k < 400; k++) { const row = []; let s = 0; for (;;) { const can = T.filter((t) => s + size[t][0] <= L && t !== row.at(-1)); if (!can.length) break; const t = can[Math.floor(roll() * can.length)]; row.push(t); s += size[t][0] } const score = L - s + (row.length - new Set(row).size) * 0.6; if (!best || score < best.score) best = { row, score, left: L - s } }
  return best }
