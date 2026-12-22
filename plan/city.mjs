// The city as data: today's, read from the game, and the proposed one (changes.js laid on top, then scaled).
//   node plan/city.mjs [file]     prints the counts and the slopes; with a file, writes the new plots there as data
// Nothing in the game is changed.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as C from './changes.js'
const root = resolve(process.env.ROOT || '/Users/cameronfleet/rome-game')
export const W = await import(root + '/world.js'), G = await import(root + '/geography.js'), V = await import(root + '/viae.js')
const S = C.SCALE, PI = Math.PI
export const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
export const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c } return c }
export const turn = (o, [u, v]) => { const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0); return [o.x + u * c + v * s, o.z - u * s + v * c] }
const near = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(x - ax - t * dx, z - az - t * dz), t] }
const big = (p) => [p[0] * S, p[1] * S]

// ---- Landmarks
const today = { imperialforum: 'oldforum', court: 'court', temple: 'temple', hearth: 'round', theatre: 'theatre', colosseum: 'ellipse', castrense: 'ellipse', horti: 'gardens', circus: 'circus', smallcircus: 'stadium', stadium: 'stadium', mausoleum: 'round', hadrian: 'round', pantheon: 'pantheon', diocletian: 'baths', caracalla: 'baths', constantine: 'baths', trajan: 'baths', titus: 'baths', bath: 'hall', naumachia: 'court' }
const special = { theatre: 'theatre', hercules: 'round', juturna: 'court', island: 'round' }
const skip = new Set(['sacra', 'northturn', 'northtargets', 'northmuster', 'mundus', 'argent', 'northbenches', 'aventine'])
export const lands = W.objects.filter((o) => !skip.has(o.kind) && (o.style || o.landmark || W.sites[o.kind]?.type === 'land')).map((o) => ({ kind: o.kind, name: W.sites[o.kind]?.name || o.landmark?.name || o.kind, x: o.x, z: o.z, w: o.width ?? o.w, d: o.depth ?? o.d, yaw: o.yaw || 0, shape: special[o.kind] || today[o.style] || 'hall' }))
for (const o of lands) if (o.kind === 'theatre') Object.assign(o, { w: o.d, d: o.w, yaw: PI / 2 })
const grown = (o) => ({ ...o, x: o.x * S, z: o.z * S, w: o.w * S, d: o.d * S, ...(C.size[o.kind] || {}) })
export const nextLands = [...lands.map((o) => ({ ...o, ...(C.landmarks[o.kind] || {}), changed: (!!C.landmarks[o.kind] && !C.landmarks[o.kind].keep) || !!C.size[o.kind] })), ...C.added.map((o) => ({ ...o, yaw: o.yaw || 0, changed: true }))].map(grown)

// ---- Lines
const HALF = { artery: 5.8, street: 4.1, lane: 2.6, via: 5.4 }
export const streets = V.viae.map((v) => ({ key: v.key, cls: v.cls, pts: v.pts.map((p) => (Array.isArray(p) ? p : [p.x, p.z])), half: HALF[v.cls] }))
export const nextStreets = [
  ...streets.filter((s) => !C.roads[s.key] && s.key !== 'clivus-capitolinus'),
  ...Object.entries(C.roads).map(([key, r]) => ({ key, foot: r.foot, cls: r.cls || 'street', half: r.foot ? 2 : HALF[r.cls || 'street'], pts: r.pts })),
  ...Object.entries(C.lanes).map(([key, r]) => ({ key, cls: r.cls, half: HALF[r.cls], pts: r.pts, fresh: true })),
].map((s) => ({ ...s, pts: s.pts.map(big) }))
export const climbs = C.climbs.map((c) => ({ ...c, pts: c.pts.map(big) }))
export const reserved = C.reserved
export const squares = C.squares.map((q) => ({ ...q, next: q.next.map(big) }))
export const water = { river: G.river.map(big), island: big(G.island), walls: G.walls.map((l) => l.map(big)), servian: G.servian.map(big), gates: G.gates.map(big), decks: G.decks.map((b) => ({ ...b, x: b.x * S, z: b.z * S, length: b.length * S })) }

// ---- Heights: hills, then level ground under the landmarks, then streets cut to a grade a cart can climb
const E = { x0: -1734, z0: -1420, step: 2, nx: 1730, nz: 1375 }
export const field = new Float32Array(E.nx * E.nz)
const rings = C.hills.map((h) => ({ ...h, pts: h.ring.map(([u, v]) => [(u - 924) * 1.5 * S, (v - 756) * 1.5 * S]), runs: h.ring.map((p) => p[2]) }))
const kept = G.hills.filter(([n]) => ['Pincius', 'Janiculum', 'Vatican'].includes(n))
const hill = (h, x, z) => {
  const p = h.pts
  let best = Infinity, run = 0, d0 = Infinity
  for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, [d, t] = near(x, z, p[i], p[j]), r = h.runs[i] + (h.runs[j] - h.runs[i]) * t; d0 = Math.min(d0, d); if (d / r < best) (best = d / r), (run = r) }
  if (inPoly(p, x, z)) return h.rim + (h.top - h.rim) * smooth(d0 / h.crest)
  return best < 1 ? h.rim * (run > 30 ? smooth(1 - best) : Math.min(1, 1.12 * (1 - best))) : 0
}
const sweep = (x0, z0, x1, z1, fn) => {
  for (let j = Math.max(0, Math.floor((z0 - E.z0) / 2)); j <= Math.min(E.nz - 1, Math.ceil((z1 - E.z0) / 2)); j++)
    for (let i = Math.max(0, Math.floor((x0 - E.x0) / 2)); i <= Math.min(E.nx - 1, Math.ceil((x1 - E.x0) / 2)); i++) fn(j * E.nx + i, E.x0 + i * 2, E.z0 + j * 2)
}
export const height = (x, z) => {
  const a = (x - E.x0) / 2, b = (z - E.z0) / 2, i = Math.floor(a), j = Math.floor(b)
  if (i < 0 || j < 0 || i >= E.nx - 1 || j >= E.nz - 1) return 0
  const k = j * E.nx + i, u = a - i, v = b - j
  return (field[k] * (1 - u) + field[k + 1] * u) * (1 - v) + (field[k + E.nx] * (1 - u) + field[k + E.nx + 1] * u) * v
}
for (const h of rings) { const X = h.pts.map((p) => p[0]), Z = h.pts.map((p) => p[1]), r = Math.max(...h.runs); sweep(Math.min(...X) - r, Math.min(...Z) - r, Math.max(...X) + r, Math.max(...Z) + r, (k, x, z) => (field[k] = Math.max(field[k], hill(h, x, z)))) }
for (const [, hx, hz, w, d, h] of kept) sweep((hx - w) * S, (hz - d) * S, (hx + w) * S, (hz + d) * S, (k, x, z) => (field[k] = Math.max(field[k], h * S * smooth(1 - ((x - hx * S) / (w * S)) ** 2 - ((z - hz * S) / (d * S)) ** 2))))
export const bare = field.slice()
const pads = nextLands.filter((o) => o.w > 14 || o.d > 14).map((o) => [o, o.shape === 'gardens' ? null : (o.ground ?? height(o.x, o.z))])
const weight = new Float32Array(field.length), raw = field.slice()
for (const [o, h] of pads) {
  if (h === null) continue
  const R = Math.hypot(o.w, o.d) / 2 + 14, c = Math.cos(o.yaw), s = Math.sin(o.yaw)
  sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z, r = Math.max(Math.abs(a * c - b * s) - o.w / 2, Math.abs(a * s + b * c) - o.d / 2), t = Math.min(1, Math.max(0, 1 - (r - 2) / 12)); if (t > weight[k]) (weight[k] = t), (field[k] = raw[k] * (1 - t) + h * t) })
}
// A street never climbs faster than its grade: cut it down into the hill, with level house plots each side and banks behind.
export const GRADE = { artery: 0.1, street: 0.12, via: 0.1, lane: 0.15 }, SHELF = 15, BANK = 0.7
const dense = (pts, st = 4) => { const o = []; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let t = i > 1 ? 1 : 0; t <= n; t++) o.push([a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n]) } return o }
export const lines = nextStreets.map((s) => ({ ...s, at: dense(s.pts), g: s.foot ? 0.16 : GRADE[s.cls] }))
for (let round = 0; round < 5; round++) for (const l of lines) {
  const y = l.at.map(([x, z]) => height(x, z)), st = l.at.map((p, i) => (i ? Math.hypot(p[0] - l.at[i - 1][0], p[1] - l.at[i - 1][1]) : 0))
  if (Math.max(...y) < 0.3) continue
  for (let i = 1; i < y.length; i++) y[i] = Math.min(y[i], y[i - 1] + st[i] * l.g)
  for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] + st[i + 1] * l.g)
  // Each piece of ground belongs to the nearest point of the street, so a low stretch never pulls down a high one.
  const flat = l.half + SHELF, R = flat + 45, mine = new Map()
  for (let i = 1; i < y.length; i++) {
    const a = l.at[i - 1], b = l.at[i]
    sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { const [d, t] = near(x, z, a, b); if (d < R && d < (mine.get(k)?.[0] ?? Infinity)) mine.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]) })
  }
  for (const [k, [d, h]] of mine) { const top = h + Math.max(0, d - flat) * BANK; if (weight[k] < 0.99 && field[k] > top) field[k] = top }
}

// ---- Plots: joined rows along every street, back ranges round courts, lanes between, and alleys through
export const houses = W.objects.filter((o) => o.kind === 'house')
// How packed each region is: ranks of houses back from the street, share of plots left open, lots that are great houses.
export const QUARTERS = { I: [1, 0.35, 0.1], II: [8, 0.12, 0.4], III: [8, 0.08, 0.2], IV: [12, 0.02, 0.05], V: [6, 0.12, 0.15], VI: [8, 0.1, 0.35], VII: [6, 0.1, 0.15], VIII: [8, 0.04, 0.1], IX: [6, 0.12, 0.15], X: [3, 0.1, 0.8], XI: [8, 0.04, 0.05], XII: [6, 0.14, 0.2], XIII: [12, 0.05, 0.22], XIV: [8, 0.06, 0.08] }
const regionOf = (x, z) => G.regionAt(x / S, z / S)?.num
export const cityWall = (() => { const o = []; for (const l of water.walls) o.push(...l); return o })()
export const inServian = (x, z) => inPoly(water.servian, x, z)
let seed = 7
const roll = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 8) / 16777216
const cells = new Map(), CELL = 32
const grid = (o, fn) => { const R = Math.hypot(o.w, o.d) / 2; for (let i = Math.floor((o.x - R) / CELL); i <= Math.floor((o.x + R) / CELL); i++) for (let j = Math.floor((o.z - R) / CELL); j <= Math.floor((o.z + R) / CELL); j++) if (fn(i * 4096 + j)) return true }
const put = (o) => grid(o, (k) => { cells.get(k)?.push(o) || cells.set(k, [o]) })
const clash = (a, b, gap) => {
  for (const [p, q] of [[a, b], [b, a]]) {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = q.x - p.x, dz = q.z - p.z, u = dx * c - dz * s, v = dx * s + dz * c, t = q.yaw - p.yaw, C1 = Math.abs(Math.cos(t)), S1 = Math.abs(Math.sin(t))
    if (Math.abs(u) > p.w / 2 + (q.w * C1 + q.d * S1) / 2 + gap || Math.abs(v) > p.d / 2 + (q.w * S1 + q.d * C1) / 2 + gap) return false
  }
  return true
}
const solid = (o, gap) => grid(o, (k) => cells.get(k)?.some((q) => clash(o, q, Math.max(gap, q.gap ?? -9))))
const strips = new Map()
for (const l of [...lines, ...climbs.map((c) => ({ key: c.name, at: dense(c.pts), half: 3 }))]) for (let i = 1; i < l.at.length; i++) { const a = l.at[i - 1], b = l.at[i], o = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: 40, d: 40 }; grid(o, (k) => { strips.get(k)?.push([a, b, l.half]) || strips.set(k, [[a, b, l.half]]) }) }
const onRoad = (o, gap) => (strips.get(Math.floor(o.x / CELL) * 4096 + Math.floor(o.z / CELL)) || []).some(([a, b, half]) => {
  for (let t = 0; t <= 4; t++) for (const [u, v] of [[-o.w / 2 + (o.w * t) / 4, o.d / 2], [-o.w / 2 + (o.w * t) / 4, -o.d / 2], [o.w / 2, -o.d / 2 + (o.d * t) / 4], [-o.w / 2, -o.d / 2 + (o.d * t) / 4]]) { const [x, z] = turn(o, [u, v]); if (near(x, z, a, b)[0] < half + gap) return true }
  return near(o.x, o.z, a, b)[0] < half + 3
})
for (const o of nextLands) put({ ...o, gap: 2.5 })
const Cl = (await import(root + '/clearings.js')).clearings, reg = await import(root + '/registry.js'); await import(root + '/quest-places.js')
export const keep = [...Cl.map(([x, z, r]) => [x, z, r]), ...Object.values(W.sites).filter((p) => p.type !== 'land').map((p) => [p.x, p.z, 3]), ...W.zones.filter((z) => !z.street).map((z) => [z.x, z.z, 12])].map(([x, z, r]) => [x * S, z * S, r + 1])
const riverSeg = (x, z) => { let d = Infinity; for (let i = 1; i < water.river.length; i++) d = Math.min(d, near(x, z, water.river[i - 1], water.river[i])[0]); return d }
const wallSeg = (x, z) => { let d = Infinity; for (const l of water.walls) for (let i = 1; i < l.length; i++) d = Math.min(d, near(x, z, l[i - 1], l[i])[0]); return d }
export const drop = (o) => { const h = [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => height(...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))); return Math.max(...h) - Math.min(...h) }
export const plots = [], refused = { slope: 0 }
const box = [-1700, 1690, -1390, 1300]
function lay(o, touching) {
  if (o.x < box[0] || o.x > box[1] || o.z < box[2] || o.z > box[3]) return false
  if (onRoad(o, 0.6) || solid(o, touching ? -0.05 : 2)) return false
  const R = Math.hypot(o.w, o.d) / 2
  if (keep.some(([x, z, r]) => Math.abs(x - o.x) < R + r && Math.abs(z - o.z) < R + r && (() => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; return Math.hypot(Math.max(0, Math.abs(a * c - b * s) - o.w / 2), Math.max(0, Math.abs(a * s + b * c) - o.d / 2)) < r })())) return false
  if (squares.some((q) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]].some(([a, b]) => inPoly(q.next, ...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))))) return false
  if (reserved.some((q) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].some(([a, b]) => inPoly(q.pts, ...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))))) return false
  if (riverSeg(o.x, o.z) < 30 + R || Math.hypot(o.x - water.island[0], o.z - water.island[1]) < 60 || wallSeg(o.x, o.z) < 8 + R || water.gates.some(([x, z]) => Math.hypot(x - o.x, z - o.z) < 22)) return false
  let f = drop(o)
  if (f > (TOWN(o.x, o.z) >= 0.8 ? 4.6 : 2.6)) { refused.slope++; return false }
  if (f > 2.6) { // on a steep street front the plot is cut level: a bench, with a retaining wall of at most half the drop above and below
    const y = height(o.x, o.z), R = Math.hypot(o.w, o.d) / 2 + 2, c = Math.cos(o.yaw), s = Math.sin(o.yaw)
    sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z; if (Math.abs(a * c - b * s) < o.w / 2 + 1.2 && Math.abs(a * s + b * c) < o.d / 2 + 1.2 && weight[k] < 0.99) field[k] = y })
    o.bench = +f.toFixed(1); f = 0
  }
  o.drop = +f.toFixed(2); o.y = height(o.x, o.z)
  plots.push(o); put(o)
  return true
}
// The row units there are models for already (gallery/plan), and their widths. 'plain' (no shop) is still to be modelled.
export const PIECE = { insula: ['insula', 'row'], plain: ['insula', 'row'], tall: ['insula', 'balcony'], taberna: ['thermopolium', 'row'], bakery: ['bakery', 'row'], old: ['domus', 'old'], store: ['horreum', 'oil'], modest: ['insula', 'modest'], domus: ['domus', 'atrium'], cottage: ['insula', 'cottage'] }
const trades = (q, rich, r) => (rich ? ['domus', 14, 12] : r < 0.24 ? ['insula', 12.1, 12] : r < 0.4 ? ['plain', 12.1, 12] : r < 0.55 ? ['taberna', 9.1, 11] : r < 0.65 ? ['bakery', 9.1, 11.3] : r < 0.76 ? ['tall', 14, 12] : r < 0.84 ? (q === 'XIII' || q === 'XIV' ? ['store', 9.4, 11.3] : ['old', 10, 11]) : r < 0.9 ? ['old', 10, 11] : ['modest', 14, 12])
const insideWalls = (x, z) => G.regionAt(x / S, z / S) && !(Math.abs(x) > 1500)
export const TOWN = (x, z) => (inServian(x, z) ? 1 : z > -760 && x < -100 && x > -900 && z < 620 && insideWalls(x, z) ? 0.8 : insideWalls(x, z) ? 0.35 : 0)
const DEPTH = 12, COURT = 6.5, LANE = 5
const rank = (half, r) => half + 1.1 + DEPTH / 2 + (r % 2 ? DEPTH + COURT : 0) + Math.floor(r / 2) * (2 * DEPTH + COURT + LANE)
for (let r = 0; r < 12; r++) for (const l of lines) {
  if (l.foot) continue
  for (let i = 1; i < l.pts.length; i++) {
    const a = l.pts[i - 1], b = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L
    for (const side of [-1, 1]) {
      const t = rank(l.half, r), nx = -dz * side, nz = dx * side
      let s = -((r * 7) % 5), block = 0, stop = 44 + ((i * 13 + side * 5) % 18)
      while (s < L) {
        if (block > stop) { s += 4.6; block = 0; stop = 44 + ((Math.floor(s) * 7) % 20); continue } // an alley through
        const mx = a[0] + dx * (s + 6) + nx * t, mz = a[1] + dz * (s + 6) + nz * t, q = regionOf(mx, mz), [ranks, open, rich] = QUARTERS[q] || [1, 0.7, 0.2], town = TOWN(mx, mz)
        const far = town < 0.1 ? 0.8 : town < 0.5 ? Math.max(open, 0.3) : open
        if (r >= (town < 0.1 ? 1 : town < 0.5 ? Math.min(2, ranks) : ranks) || roll() < far) { s += 9; block += 9; continue }
        const [type, w, d] = trades(q, roll() < rich * (r % 2 ? 0.5 : 1), roll())
        const front = r % 4 === 0 || r % 4 === 3 ? -1 : 1 // doors on the street side, or on the lane behind
        const facing = r % 2 ? 1 : -1, off = t - (DEPTH - d) / 2 * 1
        const o = { x: a[0] + dx * (s + w / 2) + nx * off, z: a[1] + dz * (s + w / 2) + nz * off, w, d, yaw: Math.atan2(nx * facing, nz * facing), type, q, rank: r, street: l.key }
        if (lay(o, true)) { s += w; block += w } else { s += 3; block += 3 }
      }
    }
  }
}
// Whole gaps left between the rows in the packed quarters: small houses round a yard, square to the nearest street.
for (let z = box[2]; z < box[3]; z += 8) for (let x = box[0]; x < box[1]; x += 8) {
  const town = TOWN(x, z), q = regionOf(x, z)
  if (town < 0.5 || !q) continue
  const [ranks] = QUARTERS[q]
  if (roll() > 0.3 || ranks < 8) continue
  let best = [Infinity, 0]
  for (const l of lines) for (let i = 1; i < l.pts.length; i++) { const [d] = near(x, z, l.pts[i - 1], l.pts[i]); if (d < best[0]) best = [d, Math.atan2(-(l.pts[i][1] - l.pts[i - 1][1]), l.pts[i][0] - l.pts[i - 1][0])] }
  if (best[0] > 150) continue
  lay({ x, z, w: 10, d: 9, yaw: best[1] + (roll() < 0.5 ? 0 : PI), type: 'cottage', q, rank: 9 }, false)
}
export const area = (P) => Math.abs(P.reduce((s, [x, z], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * z }, 0)) / 2
if (process.argv[1].endsWith('city.mjs')) {
  const by = (f) => Object.fromEntries(Object.entries(plots.reduce((a, p) => ((a[f(p)] = (a[f(p)] || 0) + 1), a), {})).sort())
  console.log('plots today', houses.length, ' new', plots.length, ' refused for slope', refused.slope)
  console.log('by region', by((p) => p.q)); console.log('by type', by((p) => p.type)); console.log('by rank', by((p) => p.rank))
  console.log('inside the old wall', plots.filter((p) => inServian(p.x, p.z)).length, 'of', (area(water.servian) / 1e4).toFixed(0), 'ha; today', houses.filter((p) => inPoly(G.servian, p.x, p.z)).length, 'of', (area(G.servian) / 1e4).toFixed(0), 'ha')
  const D = plots.map((p) => p.drop).sort((a, b) => a - b); console.log('cut level into the hillside', plots.filter((p) => p.bench).length, ' drop across the others: over 1 m', D.filter((d) => d > 1).length, ' worst', D.at(-1))
  let n = 0; const steep = { 0.1: 0, 0.12: 0, 0.17: 0, 0.2: 0 }, worst = []
  for (const l of lines) { let w = 0; for (let i = 0; i + 2 < l.at.length; i++) { const A = l.at[i], B = l.at[i + 2], g = Math.abs(height(...B) - height(...A)) / Math.hypot(B[0] - A[0], B[1] - A[1]); n++; w = Math.max(w, g); for (const k in steep) if (g > +k) steep[k]++ } worst.push([l.key, +w.toFixed(3)]) }
  console.log('streets over ~8 m:', Object.entries(steep).map(([k, v]) => `over ${k * 100}%: ${((100 * v) / n).toFixed(1)}%`).join(', ')); console.log(worst.sort((a, b) => b[1] - a[1]).slice(0, 14).join(' | '))
  for (const c of climbs) { const p = dense(c.pts, 2), len = p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0), r = bare; console.log(c.name, len.toFixed(0) + ' m, from', height(...c.pts[0]).toFixed(1), 'to', height(...c.pts.at(-1)).toFixed(1)) }
  for (const o of nextLands) if (['capitol', 'records', 'moneta', 'palatine', 'diana', 'saturn', 'concord', 'castor', 'colosseum'].includes(o.kind)) console.log(o.kind, o.x.toFixed(0), o.z.toFixed(0), o.w.toFixed(0) + 'x' + o.d.toFixed(0), 'ground', height(o.x, o.z).toFixed(1))
  console.log('highest', field.reduce((a, b) => Math.max(a, b), 0).toFixed(1), ' extent', plots.reduce((m, p) => Math.max(m, Math.abs(p.x)), 0).toFixed(0))
  const hitL = []; nextLands.forEach((a, i) => nextLands.slice(i + 1).forEach((b) => clash(a, b, -0.5) && hitL.push(a.kind + ' x ' + b.kind))); console.log('landmarks that touch or overlap:', hitL.join(', '))
  const hitR = new Set(); for (const l of lines) if (!l.foot) for (const [x, z] of l.at) for (const o of nextLands) { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; if (Math.abs(a * c - b * s) < o.w / 2 && Math.abs(a * s + b * c) < o.d / 2) hitR.add(l.key + ' > ' + o.kind) } console.log('streets that run through a landmark:', [...hitR].join(', '))
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(plots.map((p) => [+p.x.toFixed(1), +p.z.toFixed(1), p.w, p.d, +p.yaw.toFixed(3), p.type])))
}
