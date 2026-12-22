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
export const near = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(x - ax - t * dx, z - az - t * dz), t] }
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
// Any street that would run into a landmark bends round it by the shorter side: the game's own rule (streetplan.js).
export const bent = []
{
  const { reroute } = await import(root + '/streetplan.js'), solidLands = nextLands.filter((o) => (o.w > 6 || o.d > 6) && o.shape !== 'gardens').map((o) => ({ ...o, w: o.w + 2 * (o.ring || 0), d: o.d + 2 * (o.ring || 0) }))
  for (const s of nextStreets) { if (s.foot) continue; const was = JSON.stringify(s.pts), p = reroute(s.pts, s.half, solidLands, 1); if (JSON.stringify(p) !== was && p.length > 1) { bent.push(s.key); s.pts = p } }
}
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
for (const [o, h] of [...pads]) if (o.terrace) { const T = o.terrace, [x, z] = turn(o, [0, (T.front - T.back) / 2]); pads.push([{ ...o, x, z, w: o.w + 2 * T.side, d: o.d + T.front + T.back, ring: 1, apron: T.wall }, h]) }
const weight = new Float32Array(field.length), raw = field.slice()
for (const [o, h] of pads) {
  if (h === null) continue
  const ring = o.ring || 2, R = Math.hypot(o.w, o.d) / 2 + ring + (o.apron || 12), c = Math.cos(o.yaw), s = Math.sin(o.yaw)
  sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z, r = Math.max(Math.abs(a * c - b * s) - o.w / 2, Math.abs(a * s + b * c) - o.d / 2), t = Math.min(1, Math.max(0, 1 - (r - ring) / (o.apron || 12))); if (t > weight[k]) (weight[k] = t), (field[k] = raw[k] * (1 - t) + h * t) })
}
// A street never climbs faster than its grade: cut it down into the hill, with level house plots each side and banks behind.
export const GRADE = { artery: 0.1, street: 0.12, via: 0.1, lane: 0.15 }, SHELF = 15, BANK = 0.7
const dense = (pts, st = 4) => { const o = []; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let t = i > 1 ? 1 : 0; t <= n; t++) o.push([a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n]) } return o }
export const lines = nextStreets.map((s) => ({ ...s, at: dense(s.pts), g: s.foot ? 0.16 : GRADE[s.cls] }))
function cut(l, y, target, held) {
  // Each piece of ground belongs to the nearest point of the street, so a low stretch never pulls down a high one.
  const flat = l.half + SHELF, R = flat + 45, mine = new Map()
  for (let i = 1; i < y.length; i++) {
    const a = l.at[i - 1], b = l.at[i]
    sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { const [d, t] = near(x, z, a, b); if (d < R && d < (mine.get(k)?.[0] ?? Infinity)) mine.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]) })
  }
  for (const [k, [d, h]] of mine) { const top = h + Math.max(0, d - flat) * BANK; if ((held?.[k] ?? 0) < 0.99 && target[k] > top) target[k] = top }
}
for (let round = 0; round < 5; round++) for (const l of lines) {
  const y = l.at.map(([x, z]) => height(x, z)), st = l.at.map((p, i) => (i ? Math.hypot(p[0] - l.at[i - 1][0], p[1] - l.at[i - 1][1]) : 0))
  if (Math.max(...y) < 0.3) continue
  for (let i = 1; i < y.length; i++) y[i] = Math.min(y[i], y[i - 1] + st[i] * l.g)
  for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] + st[i + 1] * l.g)
  cut(l, y, field, weight)
}
// The ways up: an even climb from the street to the top, cut or banked as it needs.
const paved = new Uint8Array(field.length)
for (const l of lines) for (let i = 1; i < l.at.length; i++) { const a = l.at[i - 1], b = l.at[i], R = l.half + 1; sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { if (near(x, z, a, b)[0] < R) paved[k] = 1 }) }
const isPaved = (x, z) => paved[Math.round((z - E.z0) / 2) * E.nx + Math.round((x - E.x0) / 2)]
const ramp = (l, target) => {
  const at = dense(l.pts, 3), run = [0]; for (let i = 1; i < at.length; i++) run.push(run[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]))
  const y0 = l.y0 ??= height(...at[0]), y1 = l.y1 ??= height(...at.at(-1)), half = l.kind === 'steps' ? 2.5 : 3.5, R = half + 6, mine = new Map()
  let s0 = 0; while (s0 < at.length - 2 && isPaved(...at[s0])) s0++ // the climb begins where it leaves the street
  const from = run[s0]; l.length = run.at(-1) - from; l.rise = y1 - y0; l.yAt = (s) => y0 + (y1 - y0) * Math.max(0, (s - from) / l.length); l.runs = run
  for (let i = 1; i < at.length; i++) { const a = at[i - 1], b = at[i]; sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { const [d, t] = near(x, z, a, b); if (d < R && d < (mine.get(k)?.[0] ?? Infinity)) mine.set(k, [d, l.yAt(run[i - 1] + (run[i] - run[i - 1]) * t)]) }) }
  for (const [k, [d, h]] of mine) { const t = Math.min(1, Math.max(0, (d - half) / 6)); if (weight[k] < 0.99 && !paved[k]) target[k] = h * (1 - t) + target[k] * t }
}
for (const l of climbs) ramp(l, field)
// The ground as it lies before anything is levelled under buildings: hills with the streets cut in.
export const ground = bare.slice()
for (const l of lines) cut(l, l.at.map(([x, z]) => height(x, z)), ground)
for (const [o, h] of pads) if (o.terrace && o.ring === 1) { const R = Math.hypot(o.w, o.d) / 2, c = Math.cos(o.yaw), s = Math.sin(o.yaw); sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z; if (Math.abs(a * c - b * s) < o.w / 2 + 1 && Math.abs(a * s + b * c) < o.d / 2 + 1) ground[k] = h }) }
for (const l of climbs) ramp(l, ground)
export const groundAt = (x, z) => { const i = Math.max(0, Math.min(E.nx - 1, Math.round((x - E.x0) / 2))), j = Math.max(0, Math.min(E.nz - 1, Math.round((z - E.z0) / 2))); return ground[j * E.nx + i] }

const CROOKED_IN = new Set(['II', 'III', 'IV', 'V', 'VI', 'VIII', 'XI', 'XII', 'XIII', 'XIV'])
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
export const clash = (a, b, gap) => {
  for (const [p, q] of [[a, b], [b, a]]) {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = q.x - p.x, dz = q.z - p.z, u = dx * c - dz * s, v = dx * s + dz * c, t = q.yaw - p.yaw, C1 = Math.abs(Math.cos(t)), S1 = Math.abs(Math.sin(t))
    if (Math.abs(u) > p.w / 2 + (q.w * C1 + q.d * S1) / 2 + gap || Math.abs(v) > p.d / 2 + (q.w * S1 + q.d * C1) / 2 + gap) return false
  }
  return true
}
const solid = (o, gap) => grid(o, (k) => cells.get(k)?.some((q) => !q.gone && clash(o, q, Math.max(gap, q.gap ?? -9))))
const strips = new Map()
for (const l of [...lines, ...climbs.map((c) => ({ key: c.name, at: dense(c.pts), half: 3 }))]) for (let i = 1; i < l.at.length; i++) { const a = l.at[i - 1], b = l.at[i], o = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: 40, d: 40 }; grid(o, (k) => { strips.get(k)?.push([a, b, l.half]) || strips.set(k, [[a, b, l.half]]) }) }
const onRoad = (o, gap) => (strips.get(Math.floor(o.x / CELL) * 4096 + Math.floor(o.z / CELL)) || []).some(([a, b, half]) => {
  for (let t = 0; t <= 4; t++) for (const [u, v] of [[-o.w / 2 + (o.w * t) / 4, o.d / 2], [-o.w / 2 + (o.w * t) / 4, -o.d / 2], [o.w / 2, -o.d / 2 + (o.d * t) / 4], [-o.w / 2, -o.d / 2 + (o.d * t) / 4]]) { const [x, z] = turn(o, [u, v]); if (near(x, z, a, b)[0] < half + gap) return true }
  return near(o.x, o.z, a, b)[0] < half + 3
})
for (const o of nextLands) put({ ...o, gap: o.clear ?? 2.5 })
const Cl = (await import(root + '/clearings.js')).clearings, reg = await import(root + '/registry.js'); await import(root + '/quest-places.js')
export const spots = [...Object.values(reg.places).map((p) => ['place', p.id, p.x, p.z]), ...Object.values(W.sites).filter((p) => p.type !== 'land').map((p) => ['site', p.id, p.x, p.z]), ...W.zones.map((z) => ['fight', z.name, z.x, z.z]), ...Cl.map(([x, z], i) => ['clearing', i, x, z])]
export const keep = [...Cl.map(([x, z, r]) => [x, z, r]), ...Object.values(W.sites).filter((p) => p.type !== 'land').map((p) => [p.x, p.z, 3]), ...W.zones.filter((z) => !z.street).map((z) => [z.x, z.z, 12])].map(([x, z, r]) => [x * S, z * S, r + 1])
// Small crossroads: a shrine or a fountain and a little open ground, about every 120 m along the streets of the old quarters.
export const crossroads = []
for (const l of lines) if (!l.foot && l.cls !== 'via') for (let i = 12; i < l.at.length - 8; i += 4) {
  const [x, z] = l.at[i], q = regionOf(x, z); if (!(CROOKED_IN.has(q)) || crossroads.some((c) => Math.hypot(c.x - x, c.z - z) < 120)) continue
  const b = l.at[i + 1], n = Math.hypot(b[0] - x, b[1] - z), side = crossroads.length % 2 ? 1 : -1, p = [x - ((b[1] - z) / n) * side * (l.half + 5), z + ((b[0] - x) / n) * side * (l.half + 5)]
  if (nextLands.some((o) => Math.hypot(o.x - p[0], o.z - p[1]) < Math.hypot(o.w, o.d) / 2 + 6)) continue
  crossroads.push({ id: 'crossroads-' + (crossroads.length + 1), x: p[0], z: p[1], thing: crossroads.length % 3 ? 'shrine' : 'fountain', street: l.key, q }); keep.push([...p, 6])
}
const riverSeg = (x, z) => { let d = Infinity; for (let i = 1; i < water.river.length; i++) d = Math.min(d, near(x, z, water.river[i - 1], water.river[i])[0]); return d }
const wallSeg = (x, z) => { let d = Infinity; for (const l of water.walls) for (let i = 1; i < l.length; i++) d = Math.min(d, near(x, z, l[i - 1], l[i])[0]); return d }
export const drop = (o) => { const h = [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => height(...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))); return Math.max(...h) - Math.min(...h) }
export const yards = [], plots = [], refused = { slope: 0 }
const box = [-1690, 1680, -1380, 1290]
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
// Sizes stay those of the models. 'plain' (no shop) is still to be modelled; the insula row stands in for it.
export const PIECE = { insula: ['insula', 'row'], plain: ['insula', 'row'], tall: ['insula', 'balcony'], tower: ['insula', 'tower'], leaning: ['insula', 'leaning'], low: ['insula', 'low'], modest: ['insula', 'modest'], cottage: ['insula', 'cottage'], taberna: ['thermopolium', 'row'], rooms: ['thermopolium', 'rooms'], vine: ['thermopolium', 'vine'], bakery: ['bakery', 'row'], store: ['horreum', 'oil'], fuller: ['fullonica', 'row'], old: ['domus', 'old'], domus: ['domus', 'atrium'], garden: ['domus', 'garden'] }
const SIZE = { insula: [12.1, 12], plain: [12.1, 12], tall: [14, 12], tower: [14, 12], leaning: [10, 12], low: [14, 12], modest: [14, 12], cottage: [10, 9], taberna: [9.1, 11.5], rooms: [10, 11.5], vine: [14, 11.6], bakery: [9.1, 12], store: [9.4, 12], fuller: [9.2, 11.5], old: [10, 12], domus: [14, 12], garden: [14, 12] }
const MIX = { street: [['insula', 20], ['tall', 8], ['tower', 5], ['leaning', 7], ['taberna', 15], ['rooms', 8], ['bakery', 9], ['low', 10], ['modest', 5], ['old', 8], ['fuller', 3], ['store', 2]], back: [['plain', 22], ['low', 20], ['modest', 18], ['old', 14], ['cottage', 12], ['leaning', 6], ['vine', 4], ['store', 4]], docks: [['store', 26], ['insula', 14], ['taberna', 14], ['vine', 8], ['low', 14], ['leaning', 8], ['bakery', 6], ['modest', 10]] }
let lastType = ''
const trades = (q, rich, r, place) => { // never the same house three doors running
  let type = rich ? (r < 0.6 ? 'domus' : 'garden') : ''
  if (!type) { const L = MIX[place], sum = L.reduce((s, m) => s + m[1], 0); for (let n = 0; n < 4; n++) { let t = ((r + n * 0.37) % 1) * sum; type = L.find((m) => (t -= m[1]) < 0)?.[0] || 'low'; if (type !== lastType || r < 0.3) break } }
  lastType = type
  return [type, ...SIZE[type]]
}
const insideWalls = (x, z) => G.regionAt(x / S, z / S) && !(Math.abs(x) > 1500)
export const TOWN = (x, z) => (inServian(x, z) ? 1 : z > -760 && x < -100 && x > -900 && z < 620 && insideWalls(x, z) ? 0.8 : insideWalls(x, z) ? 0.35 : 0)
// Crooked quarters: behind the street fronts every row and lane wanders, more the further back it lies.
const CROOKED = { IV: 7, VIII: 6, XI: 7, XIII: 6, III: 5, II: 4, VI: 4, V: 4, XIV: 5, XII: 4, IX: 3, VII: 3 }
const hash = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n) }
const wave = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v - 0.5 }
const wander = (x, z, t, half) => { const a = 2 * (CROOKED[regionOf(x, z)] || 0) * Math.min(1, Math.max(0, (t - half - 15) / 22)); return a ? [x + a * wave(x / 47, z / 47), z + a * wave(x / 47 + 40, z / 47 + 17)] : [x, z] }
const DEPTH = 12, COURT = 6.5, LANE = 5.6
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
        if (r >= (town < 0.1 ? 1 : town < 0.5 ? Math.min(2, ranks) : ranks) || roll() < far) { if (town >= 0.5 && r < ranks) yards.push({ x: mx, z: mz, w: 8, d: 10, yaw: Math.atan2(nx, nz) }); s += 9; block += 9; continue }
        const [type, w, d] = trades(q, roll() < rich * (r % 2 ? 0.5 : 1), roll(), l.key === 'aventine-docks' || (q === 'XIV' && riverSeg(mx, mz) < 110) ? 'docks' : r ? 'back' : 'street')
        const facing = r % 2 ? 1 : -1, off = t + ((r % 2 ? 1 : -1) * (DEPTH - d)) / 2 // the front keeps the line of the row
        const bow = (e) => wander(a[0] + dx * e + nx * off, a[1] + dz * e + nz * off, t, l.half), A = bow(s), B = bow(s + w), M = bow(s + w / 2), skew = r ? Math.atan2(-(B[1] - A[1]), B[0] - A[0]) - Math.atan2(-dz, dx) : 0
        const o = { x: M[0], z: M[1], w, d, yaw: Math.atan2(nx * facing, nz * facing) + skew, type, q, rank: r, street: l.key, row: `${l.key}/${i}/${side}/${r}` }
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
  lay({ x, z, w: 10, d: 9, yaw: best[1] + (roll() < 0.5 ? 0 : PI), type: 'cottage', q, rank: 9, row: '' }, false)
}
// Cutting one plot level can spoil the one beside it: those become yards too.
for (let i = plots.length - 1; i >= 0; i--) if (drop(plots[i]) > 2.6) { const [p] = plots.splice(i, 1); p.gone = true; yards.push({ x: p.x, z: p.z, w: p.w, d: p.d, yaw: p.yaw }) }
// The lanes between back ranges, as streets of their own, wherever houses open on them and nothing stands in the way.
export const backLanes = []
for (const l of lines) if (!l.foot) for (let i = 1; i < l.pts.length; i++) for (const side of [-1, 1]) for (let n = 0; n < 6; n++) {
  const a = l.pts[i - 1], b = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz * side, nz = dx * side, t = rank(l.half, 2 * n + 1) + DEPTH / 2 + LANE / 2
  const mine = plots.filter((p) => p.row === `${l.key}/${i}/${side}/${2 * n + 1}` || p.row === `${l.key}/${i}/${side}/${2 * n + 2}`)
  if (!mine.length) continue
  const S0 = mine.map((p) => (p.x - a[0]) * dx + (p.z - a[1]) * dz), from = Math.max(-6, Math.min(...S0) - 9), to = Math.min(L + 6, Math.max(...S0) + 9)
  let run = []
  const end = () => { if (run.length > 4) backLanes.push({ key: `lane-${l.key}-${i}${side > 0 ? 'a' : 'b'}${n + 1}-${backLanes.length}`, cls: 'lane', half: 2.2, pts: run.filter((_, k) => k % 4 === 0 || k === run.length - 1) }); run = [] }
  for (let s = from; s <= to; s += 2) { const [x, z] = wander(a[0] + dx * s + nx * t, a[1] + dz * s + nz * t, t, l.half), o = { x, z, w: 4.8, d: 4.8, yaw: Math.atan2(nx, nz) }; if (solid(o, 0) || riverSeg(x, z) < 24 || wallSeg(x, z) < 5) end(); else run.push([x, z]) }
  end()
}
// A door has to open on a street or lane within 6 m. A house without one becomes a yard or garden.
{
  const all = [...lines, ...backLanes].flatMap((l) => l.pts.slice(1).map((p, i) => [l.pts[i], p, l.half, l.key])), H = new Map()
  for (const q of all) { const [a, b] = q, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16); const done = new Set(); for (let t = 0; t <= n; t++) { const i = Math.floor((a[0] + ((b[0] - a[0]) * t) / n) / CELL), j = Math.floor((a[1] + ((b[1] - a[1]) * t) / n) / CELL); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) done.add((i + u) * 4096 + j + v) } for (const k of done) H.get(k)?.push(q) || H.set(k, [q]) }
  const faces = (p) => { const f = turn(p, [0, p.d / 2]); let best = [Infinity]; for (const [a, b, half, key] of H.get(Math.floor(f[0] / CELL) * 4096 + Math.floor(f[1] / CELL)) || []) { const d = near(f[0], f[1], a, b)[0] - half; if (d < best[0]) best = [d, key] } const step = { x: turn(p, [0, p.d / 2 + 1.6])[0], z: turn(p, [0, p.d / 2 + 1.6])[1], w: 2, d: 2, yaw: p.yaw }; return best[0] <= 6 && !grid(step, (k) => cells.get(k)?.some((q) => q !== p && clash(step, q, -0.1))) ? best[1] : null }
  for (let i = plots.length - 1; i >= 0; i--) { const p = plots[i]; p.on = faces(p); if (!p.on && p.rank === 9) { p.yaw += PI; p.on = faces(p) } if (!p.on) { p.gone = true; plots.splice(i, 1); yards.push({ x: p.x, z: p.z, w: p.w, d: p.d, yaw: p.yaw }) } }
}
// Open plots that really are open: clear of houses, streets and lanes, and of one another.
export const greens = []
for (const y of yards) { const o = { ...y, w: Math.min(y.w, 9), d: Math.min(y.d, 9) }; if (onRoad(o, 0.3) || solid(o, 0.2) || backLanes.some((l) => Math.abs(l.pts[0][0] - o.x) < 260 && l.pts.some((p, i) => i && near(o.x, o.z, l.pts[i - 1], p)[0] < 7)) || greens.some((g) => Math.abs(g.x - o.x) < 13 && Math.abs(g.z - o.z) < 13 && clash(g, o, 0.3))) continue; greens.push(o) }
export const area = (P) => Math.abs(P.reduce((s, [x, z], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * z }, 0)) / 2
if (process.argv[1]?.endsWith('city.mjs')) {
  const by = (f) => Object.fromEntries(Object.entries(plots.reduce((a, p) => ((a[f(p)] = (a[f(p)] || 0) + 1), a), {})).sort())
  console.log('streets bent round landmarks:', bent.join(', ')); console.log('back lanes', backLanes.length, ' yards and gardens', greens.length); console.log('plots today', houses.length, ' new', plots.length, ' refused for slope', refused.slope)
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
