// The city as data: today's, read from the game, and the proposed one (changes.js laid on top, then scaled).
//   node plan/city.mjs [file]     prints the counts and the slopes; with a file, writes the new plots there as data
// Nothing in the game is changed.
import { existsSync, readFileSync } from 'node:fs'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as C from './changes.js'
import * as T from './slopes.mjs'
import { arches, rises } from './arches.js'
import { approaches } from './approaches.js'
import { sights } from './arches.js'
import { temples, TEMPLE } from './temples.js'
import { forica } from './forica.js'
import { wanted } from './quest-places.js'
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
].map((s) => ({ ...s, pts: s.pts.map(big) })).concat(T.roads.map((r) => ({ key: r.id, cls: 'street', foot: r.foot, half: r.half, pts: r.pts, fresh: true, made: r })))
// Any street that would run into a landmark bends round it by the shorter side: the game's own rule (streetplan.js).
export const bent = []
{
  const { reroute } = await import(root + '/streetplan.js'), solidLands = nextLands.filter((o) => (o.w > 6 || o.d > 6) && o.shape !== 'gardens').map((o) => ({ ...o, w: o.w + 2 * (o.ring || 0), d: o.d + 2 * (o.ring || 0) }))
  for (const s of nextStreets) { if (s.foot || s.made) continue; const was = JSON.stringify(s.pts), p = reroute(s.pts, s.half, solidLands, 1); if (JSON.stringify(p) !== was && p.length > 1) { bent.push(s.key); s.pts = p } }
}
export const climbs = [...C.climbs.map((c) => ({ ...c, pts: c.pts.map(big) })), ...T.stairs.map((q) => ({ ...q, name: q.name || q.id, kind: 'steps', made: true, y0: q.foot, y1: q.top, length: q.L, rise: q.top - q.foot }))]
export const reserved = C.reserved
export const squares = C.squares.map((q) => ({ ...q, next: q.next.map(big) }))
export const water = { river: G.river.map(big), island: big(G.island), walls: G.walls.map((l) => l.map(big)), servian: G.servian.map(big), gates: G.gates.map(big), decks: G.decks.map((b) => ({ ...b, x: b.x * S, z: b.z * S, length: b.length * S })) }

// ---- Heights: hills, then level ground under the landmarks, then streets cut to a grade a cart can climb
const E = { x0: -1734, z0: -1420, step: 2, nx: 1730, nz: 1375 }
export const field = new Float32Array(E.nx * E.nz)
// gentle: [how far the rim draws in towards the middle, how much longer the slope gets]: hills that mostly slope away softly
const rings = C.hills.map((h) => { if (process.env.CAELIAN && h.name === 'Caelian') h = { ...h, top: +process.env.CAELIAN }; const [draw, long] = h.gentle || [0, 1], P = h.ring.map(([u, v]) => [(u - 924) * 1.5 * S, (v - 756) * 1.5 * S]), c = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length); return { ...h, pts: P.map((p) => p.map((v, i) => v + (c[i] - v) * draw)), runs: h.ring.map((p) => p[2] * long) } })
const kept = G.hills.filter(([n]) => ['Pincius', 'Janiculum', 'Vatican'].includes(n))
const hill = (h, x, z) => {
  const p = h.pts
  let best = Infinity, run = 0, d0 = Infinity
  for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, [d, t] = near(x, z, p[i], p[j]), r = h.runs[i] + (h.runs[j] - h.runs[i]) * t; d0 = Math.min(d0, d); if (d / r < best) (best = d / r), (run = r) }
  if (inPoly(p, x, z)) return h.rim + (h.top - h.rim) * smooth(d0 / h.crest)
  return best < 1 ? h.rim * (run > 30 && !h.gentle ? smooth(1 - best) : Math.min(1, 1.12 * (1 - best))) : 0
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
const stamp = (target, held) => { for (const h of T.hills) { const P = [...h.levels.flatMap((l) => l.poly), ...h.roads.flatMap((q) => q.pts), ...h.stairs.flatMap((q) => q.pts), ...h.lanes.flatMap((q) => q.pts)]; if (!P.length) continue; const X = P.map((p) => p[0]), Z = P.map((p) => p[1]); sweep(Math.min(...X) - 30, Math.min(...Z) - 30, Math.max(...X) + 30, Math.max(...Z) + 30, (k, x, z) => { const y = T.made(x, z); if (y !== null) { target[k] = y; if (held) held[k] = 1 } }) } }
{ const was = field.slice(); T.natural.at = (x, z) => { const i = Math.max(0, Math.min(E.nx - 1, Math.round((x - E.x0) / 2))), j = Math.max(0, Math.min(E.nz - 1, Math.round((z - E.z0) / 2))); return was[j * E.nx + i] }; T.natural.taken = (x, z) => nextLands.some((o) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), u = x - o.x, v = z - o.z; return Math.abs(u * c - v * s) < o.w / 2 + 1.5 && Math.abs(u * s + v * c) < o.d / 2 + 1.5 }); T.natural.street = (x, z) => nextStreets.some((l) => !l.made && !l.foot && l.pts.some((p, i) => i && near(x, z, l.pts[i - 1], p)[0] < l.half + 2.5)) }
for (const r of rises) { const R = r.flat + r.ramp + r.half + r.side; sweep(r.at[0] - R, r.at[1] - R, r.at[0] + R, r.at[1] + R, (k, x, z) => { const a = x - r.at[0], b = z - r.at[1], s = Math.abs(a * r.dir[0] + b * r.dir[1]), v = Math.abs(a * r.dir[1] - b * r.dir[0]), y = r.top * Math.max(0, Math.min(1, 1 - (s - r.flat) / r.ramp)) * Math.max(0, Math.min(1, 1 - (v - r.half) / r.side)); if (y > field[k]) field[k] = y }) }
stamp(field)
export const bare = field.slice()
const onHillBox = (x, z) => T.hills.some((h) => (h.box ? x > h.box[0] && x < h.box[2] && z > h.box[1] && z < h.box[3] : x > -270 && x < -30 && z > -270 && z < 90))
const pads = nextLands.filter((o) => o.w > 14 || o.d > 14).map((o) => [o, o.shape === 'gardens' ? null : (o.ground ?? height(o.x, o.z))])
for (const [o, h] of [...pads]) if (o.terrace) { const T = o.terrace, [x, z] = turn(o, [0, (T.front - T.back) / 2]); pads.push([{ ...o, x, z, w: o.w + 2 * T.side, d: o.d + T.front + T.back, ring: 1, apron: T.wall }, h]) }
const weight = new Float32Array(field.length), raw = field.slice()
for (const [o, h] of pads) {
  if (h === null) continue
  const ring = o.ring || 2, R = Math.hypot(o.w, o.d) / 2 + ring + (o.apron || 12), c = Math.cos(o.yaw), s = Math.sin(o.yaw)
  sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z, r = Math.max(Math.abs(a * c - b * s) - o.w / 2, Math.abs(a * s + b * c) - o.d / 2), t = Math.min(1, Math.max(0, 1 - (r - ring) / (o.apron || 12))); if (t > weight[k]) (weight[k] = t), (field[k] = raw[k] * (1 - t) + h * t) })
}
// Every great building stands on a level bed, with level ground before its door, 6 m wide and 4 deep; from there the ground runs up or down at no more than 22%.
const HAND = new Set(['records', 'rostra', 'capitol', 'moneta', 'saturn', 'concord', 'consentes', 'juno', 'spes', 'janus']) // (on the Capitoline, shaped by hand)
const doorsteps = (skip) => { for (const [o, h] of pads) { if (h === null || o.ring || HAND.has(o.kind) || o.shape === 'house' || o.kind === 'palatine') continue; const c = Math.cos(o.yaw), s = Math.sin(o.yaw), R = Math.hypot(o.w, o.d) / 2 + 3
  sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z; if (Math.abs(a * c - b * s) < o.w / 2 + 1.5 && Math.abs(a * s + b * c) < o.d / 2 + 1.5) (field[k] = h), (weight[k] = 1) })
  const [dx, dz] = turn(o, [0, o.d / 2]); sweep(dx - 38, dz - 38, dx + 38, dz + 38, (k, x, z) => { if (skip?.[k] || T.made(x, z) !== null) return; const a = x - dx, b = z - dz, u = a * c - b * s, v = a * s + b * c; if (v < 0) return; const r = Math.hypot(Math.max(0, Math.abs(u) - 3), Math.max(0, v - 4)); if (r > 34 || (weight[k] >= 0.99 && r > 0)) return; field[k] = Math.max(h - 0.22 * r, Math.min(h + 0.22 * r, field[k])) }) } }
doorsteps()
stamp(field, weight)
// A street never climbs faster than its grade: cut it down into the hill, with level house plots each side and banks behind.
export const GRADE = { artery: 0.1, street: 0.095, via: 0.1, lane: 0.12 }, SHELF = 15, BANK = 0.7
const dense = (pts, st = 4) => { const o = []; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let t = i > 1 ? 1 : 0; t <= n; t++) o.push([a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n]) } return o }
export const lines = nextStreets.map((s) => ({ ...s, at: dense(s.pts), g: s.foot ? 0.16 : GRADE[s.cls] }))
// Beside a street low down at the foot the bank is steep; up on a hill the ground rises softly from it, so no street runs in a trench.
const bankOf = (h) => BANK + (0.17 - BANK) * smooth(Math.max(0, Math.min(1, (h - 2) / 4)))
const steep = new Uint8Array(field.length) // the Palatine keeps its cliffs right down to the street
for (const h of rings) if (h.name === 'Palatine') { const X = h.pts.map((p) => p[0]), Z = h.pts.map((p) => p[1]); sweep(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), (k, x, z) => { if (inPoly(h.pts, x, z)) steep[k] = 1 }) }
function cut(l, y, target, held) {
  // Each piece of ground belongs to the nearest point of the street, so a low stretch never pulls down a high one.
  const flat = l.half + (l.shelf ?? SHELF), R = flat + (l.reach || 95), mine = new Map()
  for (let i = 1; i < y.length; i++) {
    const a = l.at[i - 1], b = l.at[i]
    sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { const [d, t] = near(x, z, a, b); if (d < R && d < (mine.get(k)?.[0] ?? Infinity)) mine.set(k, [d, y[i - 1] + (y[i] - y[i - 1]) * t]) })
  }
  for (const [k, [d, h]] of mine) { const top = h + Math.max(0, d - flat) * (l.bank || (steep[k] ? BANK : bankOf(h))); if ((held?.[k] ?? 0) < 0.99 && target[k] > top) target[k] = top }
}
const wayCuts = [...T.roads.filter((r) => r.hill !== 'Capitoline'), ...T.stairs.filter((q) => q.hill !== 'Capitoline'), ...T.lanes.filter((q) => q.hill !== 'Capitoline' && q.y).map((q) => ({ ...q, at: null }))].map((r) => { const at = [], y = []; if (r.at && r.L) for (const [s, v] of r.at) at.push([r.pts[0][0] + ((r.pts[1][0] - r.pts[0][0]) * s) / r.L, r.pts[0][1] + ((r.pts[1][1] - r.pts[0][1]) * s) / r.L]), y.push(v); else at.push(...r.pts), y.push(...r.y); return [{ at, half: r.half, shelf: r.street ? 14 : 5, reach: 60 }, y] })
const cutAll = (rounds) => { for (const [l, y] of wayCuts) cut(l, y, field, null); for (let round = 0; round < rounds; round++) for (const l of lines) {
  const y = l.at.map(([x, z]) => height(x, z)), st = l.at.map((p, i) => (i ? Math.hypot(p[0] - l.at[i - 1][0], p[1] - l.at[i - 1][1]) : 0))
  if (Math.max(...y) < 0.3) continue
  for (let i = 1; i < y.length; i++) y[i] = Math.min(y[i], y[i - 1] + st[i] * l.g)
  for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] + st[i + 1] * l.g)
  cut(l, y, field, weight)
} }
cutAll(5)
// On the hilltops no open ground is steeper than 1 in 5: it comes down from its neighbours until it isn't. The flanks keep their own slope
// (they are closed and planted, or rock), and the Capitoline is shaped by hand.
{ const top = new Uint8Array(field.length), hand = new Uint8Array(field.length), soft = new Uint8Array(field.length)
  for (const h of rings) if (h.name !== 'Capitoline' && h.name !== 'Palatine') { const X = h.pts.map((p) => p[0]), Z = h.pts.map((p) => p[1]); const far = h.gentle ? Math.max(...h.runs) : 0; sweep(Math.min(...X) - far, Math.min(...Z) - far, Math.max(...X) + far, Math.max(...Z) + far, (k, x, z) => { if (h.gentle ? hill(h, x, z) > 1 : inPoly(h.pts, x, z)) top[k] = Math.max(top[k], h.gentle ? 1 : Math.round(h.rim * 0.45)) }) }
  for (let k = 0; k < field.length; k++) { const z = E.z0 + Math.floor(k / E.nx) * 2, x = E.x0 + (k % E.nx) * 2; if (x < -90 && x > -270 && z > -270 && z < 80 && T.made(x, z) !== null) hand[k] = 1 }
  const cap = new Float32Array(field.length), N = E.nx, A = 0.32, B = 0.32 * Math.SQRT2
  for (let round = 0; round < 3; round++) {
    for (let k = 0; k < cap.length; k++) cap[k] = top[k] && !hand[k] && weight[k] < 0.99 && field[k] >= top[k] ? field[k] : 1e3
    for (let pass = 0; pass < 2; pass++) {
      for (let k = N + 1; k < cap.length - N - 1; k++) cap[k] = Math.min(cap[k], cap[k - 1] + A, cap[k - N] + A, cap[k - N - 1] + B, cap[k - N + 1] + B)
      for (let k = cap.length - N - 2; k > N; k--) cap[k] = Math.min(cap[k], cap[k + 1] + A, cap[k + N] + A, cap[k + N + 1] + B, cap[k + N - 1] + B) }
    for (let k = 0; k < cap.length; k++) if (!hand[k] && (weight[k] < 0.99 || soft[k]) && field[k] > cap[k]) field[k] = cap[k]
    for (const p of pads) { const [o, h] = p; if (h === null || o.ground !== undefined || o.terrace || o.apron || o.w * o.d > 2600 || !rings.some((r) => r.name !== 'Capitoline' && r.name !== 'Palatine' && inPoly(r.pts, o.x, o.z))) continue // a landmark comes down with its ground, and stays level
      const R = Math.hypot(o.w, o.d) / 2, c = Math.cos(o.yaw), s = Math.sin(o.yaw), K = []; let low = Infinity; sweep(o.x - R - 2, o.z - R - 2, o.x + R + 2, o.z + R + 2, (k, x, z) => { const a = x - o.x, b = z - o.z; if (Math.abs(a * c - b * s) <= o.w / 2 + 2 && Math.abs(a * s + b * c) <= o.d / 2 + 2) { K.push(k); low = Math.min(low, field[k]) } }); const mean = K.reduce((q, k) => q + field[k], 0) / K.length, y = Math.min(h, mean); p[1] = y; for (const k of K) (field[k] = y), (weight[k] = 1), (soft[k] = 1) }
    cutAll(1) }
  stamp(field, weight) }
// The ways up: an even climb from the street to the top, cut or banked as it needs.
const paved = new Uint8Array(field.length)
for (const l of lines) for (let i = 1; i < l.at.length; i++) { const a = l.at[i - 1], b = l.at[i], R = l.half + 1; sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { if (near(x, z, a, b)[0] < R) paved[k] = 1 }) }
const isPaved = (x, z) => paved[Math.round((z - E.z0) / 2) * E.nx + Math.round((x - E.x0) / 2)]
doorsteps(paved)
{ const B = pads.filter(([o, h]) => h !== null && !o.ring && o.kind !== 'records' && (onHillBox(o.x, o.z) || onHillBox(...turn(o, [0, o.d / 2])))); T.natural.bed = (x, z) => { for (const [o, h] of B) { if (Math.abs(x - o.x) > 130 || Math.abs(z - o.z) > 130) continue; const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; const u = Math.abs(a * c - b * s), v = a * s + b * c; if (u < o.w / 2 + 1.6 && Math.abs(v) < o.d / 2 + 1.6) return [h, false]; if (u < 3 && v > 0 && v < o.d / 2 + 4.2) return [h, true] } return null }
  T.natural.beds = B.map(([o, h]) => ({ id: `bed-${o.kind}`, hill: T.hills.find((q) => { const b = q.box; return b && o.x > b[0] && o.x < b[2] && o.z > b[1] && o.z < b[3] })?.hill || 'Capitoline', up: h, door: turn(o, [0, o.d / 2]), poly: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => turn(o, [a * (o.w / 2 + 1.6), b * (o.d / 2 + 1.6)])) })) }
const ramp = (l, target) => {
  const at = dense(l.pts, 3), run = [0]; for (let i = 1; i < at.length; i++) run.push(run[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]))
  const y0 = l.y0 ??= height(...at[0]), y1 = l.y1 ??= height(...at.at(-1)), half = l.kind === 'steps' ? 2.5 : 3.5, R = half + 6, mine = new Map()
  let s0 = 0; while (s0 < at.length - 2 && isPaved(...at[s0])) s0++ // the climb begins where it leaves the street
  const from = run[s0]; l.length = run.at(-1) - from; l.rise = y1 - y0; l.yAt = (s) => y0 + (y1 - y0) * Math.max(0, (s - from) / l.length); l.runs = run
  for (let i = 1; i < at.length; i++) { const a = at[i - 1], b = at[i]; sweep(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (k, x, z) => { const [d, t] = near(x, z, a, b); if (d < R && d < (mine.get(k)?.[0] ?? Infinity)) mine.set(k, [d, l.yAt(run[i - 1] + (run[i] - run[i - 1]) * t)]) }) }
  for (const [k, [d, h]] of mine) { const t = Math.min(1, Math.max(0, (d - half) / 6)); if (weight[k] < 0.99 && !paved[k]) target[k] = h * (1 - t) + target[k] * t }
}
for (const l of climbs) if (!l.made) ramp(l, field)
// The ground as it lies before anything is levelled under buildings: hills with the streets cut in.
export const ground = field.slice()
for (const [o, h] of pads) if (o.terrace && o.ring === 1) { const R = Math.hypot(o.w, o.d) / 2, c = Math.cos(o.yaw), s = Math.sin(o.yaw); sweep(o.x - R, o.z - R, o.x + R, o.z + R, (k, x, z) => { const a = x - o.x, b = z - o.z; if (Math.abs(a * c - b * s) < o.w / 2 + 1 && Math.abs(a * s + b * c) < o.d / 2 + 1) ground[k] = h }) }
for (const l of climbs) if (!l.made) ramp(l, ground)
stamp(ground)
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
for (const o of C.lots) put({ ...o, gap: 2 })
for (const o of arches) put({ ...o, gap: 3 })
const inLand = (x, z, m) => nextLands.some((o) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; return Math.abs(a * c - b * s) < o.w / 2 - m && Math.abs(a * s + b * c) < o.d / 2 - m })
// No wall runs into a great building: it ends at its outline.
const outside = (l) => l.flatMap((w) => { if (w.pts.length !== 2) return [w]; const [a, b] = w.pts, L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (s) => [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L]; let lo = 0, hi = L; while (lo < hi && inLand(...at(lo), 0.05)) lo += 0.1; while (hi > lo && inLand(...at(hi), 0.05)) hi -= 0.1; return lo === 0 && hi === L ? [w] : hi - lo < 0.6 ? [] : [{ ...w, pts: [at(lo), at(hi)] }] })
const edged = T.edges(height)
export const retaining = outside(edged.walls), faces = edged.rock
for (const w of retaining) { // the cap of a wall and the strip behind it, 3.2 m together on its high side, stay free
  const [a, b] = [w.pts[0], w.pts.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; if (T.pads.some((p) => w.level?.startsWith(p.street))) continue; put({ x: (a[0] + b[0]) / 2 + u[1] * 1.6, z: (a[1] + b[1]) / 2 - u[0] * 1.6, w: L, d: 3.1, yaw: Math.atan2(-u[1], u[0]), gap: 0.05, wall: true })
}
export const greenery = T.hills.flatMap((h) => h.green), courts = T.hills.flatMap((h) => h.paved || []), gardens = []
export const surface = (x, z) => T.under(x, z, T.made(x, z) ?? height(x, z)) // the ground to draw on a made hill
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
export const drop = (o) => { const h = [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = turn(o, [(a * o.w) / 2, (b * o.d) / 2]); return T.made(...p) ?? height(...p) }); return Math.max(...h) - Math.min(...h) }
// Open ground kept before the doors of great buildings.
export const fronts = nextLands.filter((o) => approaches[o.kind]).map((o) => { const a = approaches[o.kind], [x, z] = turn(o, a.front === 'sw' ? [-(o.w / 2 + (a.deep - a.back) / 2), 0] : [0, o.d / 2 + (a.deep - a.back) / 2]); return { id: o.kind, x, z, yaw: a.front === 'sw' ? o.yaw - Math.PI / 2 : o.yaw, w: (a.front === 'sw' ? o.d : o.w) + 2 * a.side, d: a.deep + a.back, ...a } })
export const saved = [...forica, ...wanted.filter((q) => !q.plot).map((q) => ({ id: q.id, x: q.at[0], z: q.at[1], w: q.box?.[0] || q.r * 2, d: q.box?.[1] || q.r * 2, yaw: 0 }))]
export const yards = [], plots = [], refused = { slope: 0 }
// The version before (BASE=<its folder>, or BASE=none to build afresh). Its houses and lanes stay where they are if they still fit;
// new ones are only built beside a house that had to go, or on a hill that was reshaped. So a change in one place stays there.
const from = process.env.BASE === 'none' ? null : process.env.BASE || new URL('./v3.1.1', import.meta.url).pathname
export const base = from && { plots: JSON.parse(readFileSync(from + '/plots.json')), lanes: JSON.parse(readFileSync(from + '/roads.json')).filter((r) => r.id.startsWith('lane-')) }
export const hillBoxes = T.hills.map((h) => { if (h.box) return h.box; const P = [...h.levels.flatMap((l) => l.poly), ...h.roads.flatMap((q) => q.pts), ...h.stairs.flatMap((q) => q.pts)]; return [Math.min(...P.map((p) => p[0])) - 12, Math.min(...P.map((p) => p[1])) - 12, Math.max(...P.map((p) => p[0])) + 12, Math.max(...P.map((p) => p[1])) + 12] })
export const onHill = (x, z) => hillBoxes.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3])
export const lost = []
const lostAt = new Map(), cellOf = (x, z) => Math.floor(x / 20) * 4096 + Math.floor(z / 20)
const lose = (p) => { lost.push(p); const k = cellOf(p.x, p.z); lostAt.get(k)?.push(p) || lostAt.set(k, [p]) }
const madeNear = T.hills.flatMap((h) => [...h.levels.map((l) => [l.poly, 14]), ...[...h.roads, ...h.stairs, ...h.lanes].map((l) => [l.pts, 26])]).map(([P, r]) => [Math.min(...P.map((p) => p[0])) - r, Math.min(...P.map((p) => p[1])) - r, Math.max(...P.map((p) => p[0])) + r, Math.max(...P.map((p) => p[1])) + r])
const open = (x, z) => { if (!base || (process.env.WIDE && (onHill(x, z) || madeNear.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3])))) return true; for (const u of [-20, 0, 20]) for (const v of [-20, 0, 20]) if (lostAt.get(cellOf(x + u, z + v))?.some((p) => Math.hypot(p.x - x, p.z - z) < 22)) return true; return false }
let settling = false
// Since v3 the houses are fixed: the same places and numbers whatever else changes. THAW=1 lets them move again. A house that no longer fits is kept and listed in `misfits`.
export const frozen = !!base && !process.env.THAW, misfits = []
const homeStreet = new Map((base?.plots || []).map((p) => [p.id, p.street])), homes = new Map(), homeKey = (x, z) => `${Math.round(x)},${Math.round(z)}`; for (const p of base?.plots || []) homes.set(homeKey(p.x, p.z), p)
const homeAt = (o) => { for (const a of [0, -1, 1]) for (const b of [0, -1, 1]) { const p = homes.get(homeKey(o.x + a, o.z + b)); if (p && Math.hypot(p.x - o.x, p.z - o.z) < 0.3 && Math.abs(p.w - o.w) < 0.05 && Math.abs(p.d - o.d) < 0.05) return p } return null }
const baseSegs = new Map(); for (const l of base?.lanes || []) for (let i = 1; i < l.pts.length; i++) { const [a, b] = [l.pts[i - 1], l.pts[i]]; for (let x = Math.min(a[0], b[0]) - 34; x < Math.max(a[0], b[0]) + 34; x += 20) for (let z = Math.min(a[1], b[1]) - 34; z < Math.max(a[1], b[1]) + 34; z += 20) { const k = cellOf(x, z); baseSegs.get(k)?.push([a, b, l.half]) || baseSegs.set(k, [[a, b, l.half]]) } }
const onBaseLane = (o) => (baseSegs.get(cellOf(o.x, o.z)) || []).some(([a, b, half]) => { for (let u = -2; u <= 2; u++) for (const v of [-1, 0, 1]) if (near(...turn(o, [(u * o.w) / 4, (v * o.d) / 2]), a, b)[0] < half) return true; return false })
const SHUT = [[-617, -101], [-626, -85], ...(existsSync(new URL('./shut.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('./shut.json', import.meta.url))) : [])] // houses nobody could reach, found by export.mjs with FIX=1
const box = [-1690, 1680, -1380, 1290]
function lay(o, touching) {
  if (!frozen) return fits(o, touching) && build(o)
  const p = settling && homeAt(o); if (!p) return false
  Object.assign(o, { x: p.x, z: p.z, yaw: p.yaw, was: p.id }); homes.delete(homeKey(p.x, p.z)); if (!fits(o, touching)) misfits.push(p.id); return build(o)
}
function fits(o, touching) {
  if (o.x < box[0] || o.x > box[1] || o.z < box[2] || o.z > box[3]) return false
  if (base && !settling && !open(o.x, o.z)) return false
  if (onRoad(o, 0.6) || solid(o, touching ? -0.1 : 2)) return false
  if (base && !o.fixed && !o.made && onBaseLane(o)) return false
  const R = Math.hypot(o.w, o.d) / 2
  if (keep.some(([x, z, r]) => Math.abs(x - o.x) < R + r && Math.abs(z - o.z) < R + r && (() => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; return Math.hypot(Math.max(0, Math.abs(a * c - b * s) - o.w / 2), Math.max(0, Math.abs(a * s + b * c) - o.d / 2)) < r })())) return false
  if (squares.some((q) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]].some(([a, b]) => inPoly(q.next, ...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))))) return false
  if (saved.some((q) => Math.abs(q.x - o.x) < 26 && Math.abs(q.z - o.z) < 26 && clash(q, o, 0.1))) return false
  if (fronts.some((q) => Math.abs(q.x - o.x) < q.w && Math.abs(q.z - o.z) < q.w + q.d && clash(q, o, -0.2))) return false
  if (greenery.some((q) => inPoly(q.poly, o.x, o.z)) || courts.some((q) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1]].some(([a, b]) => inPoly(q.poly, ...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))))) return false
  if (reserved.some((q) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].some(([a, b]) => inPoly(q.pts, ...turn(o, [(a * o.w) / 2, (b * o.d) / 2]))))) return false
  if (riverSeg(o.x, o.z) < 30 + R || Math.hypot(o.x - water.island[0], o.z - water.island[1]) < 60 || wallSeg(o.x, o.z) < 8 + R || water.gates.some(([x, z]) => Math.hypot(x - o.x, z - o.z) < 22)) return false
  if (drop(o) > (TOWN(o.x, o.z) >= 0.8 ? 4.6 : 2.6)) { refused.slope++; return false }
  return true
}
function build(o) {
  let f = drop(o)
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
const BEND = +(process.env.BEND || 47), OPEN = +(process.env.OPEN || 0.5)
const wander = (x, z, t, half) => { const a = 2 * (CROOKED[regionOf(x, z)] || 0) * Math.min(1, Math.max(0, (t - half - 15) / 22)); return a ? [x + a * wave(x / BEND, z / BEND), z + a * wave(x / BEND + 40, z / BEND + 17)] : [x, z] }
const DEPTH = 12, COURT = 5.5, LANE = 5
const rank = (half, r) => half + 1.1 + DEPTH / 2 + (r % 2 ? DEPTH + COURT : 0) + Math.floor(r / 2) * (2 * DEPTH + COURT + LANE)
// Houses a story depends on stand first, and the rest is built round them.
export const FIXED = [{ id: 'aquila', x: -87, z: -180.7, yaw: -0.849, type: 'domus' }]
settling = true
for (const f of FIXED) { const o = { ...f, w: SIZE[f.type][0], d: SIZE[f.type][1], q: regionOf(f.x, f.z), rank: 0, street: '', row: '', fixed: f.id }; if (!lay(o, true)) console.error('no room for', f.id) }
const f0 = (p) => [Math.sin(p.yaw), Math.cos(p.yaw)]
const kitchen = (p) => { p.use = 'garden'; gardens.push({ id: `garden-${gardens.length + 1}`, kind: 'kitchen garden', pad: true, up: p.up, poly: [[-4.2, 4.6], [4.2, 4.6], [4.2, -5.6], [-4.2, -5.6]].map((q) => turn(p, q)) }) }
for (const [k, p] of T.pads.entries()) { // the two houses at every landing of a stair street
  if (p.open) { kitchen(p); continue }
  for (const t of [['taberna', 'store', 'fuller', 'bakery', 'taberna'][(p.i * 2 + (p.side > 0 ? 3 : 0)) % 5], 'taberna']) { const [w, d] = SIZE[t], f = [Math.sin(p.yaw), Math.cos(p.yaw)], o = { x: p.x + f[0] * (5.1 - d / 2), z: p.z + f[1] * (5.1 - d / 2), w, d, yaw: p.yaw, type: t, q: regionOf(p.x, p.z), rank: 0, made: true, street: p.street, row: `${p.street}/${p.side}/${p.i}` }; if (lay(o, true)) { p.use = t; break } }
  if (!p.use) { kitchen(p); if (process.env.WHY) console.log('no house on', p.street, p.i, p.side, 'road', onRoad({ x: p.x - f0(p)[0] * 0.65, z: p.z - f0(p)[1] * 0.65, w: 9.1, d: 11.5, yaw: p.yaw }, 0.6), 'drop', drop({ x: p.x, z: p.z, w: 9.1, d: 11.5, yaw: p.yaw }), [...nextLands, ...plots].filter((o) => clash({ x: p.x, z: p.z, w: 9.1, d: 11.5, yaw: p.yaw }, o, 0)).map((o) => o.kind || o.row).join()) } }
for (const h of T.hills) for (const [n, R] of h.rows.entries()) { // joined rows along a terrace, doors on its lane
  const L = Math.hypot(R.to[0] - R.from[0], R.to[1] - R.from[1]), u = [(R.to[0] - R.from[0]) / L, (R.to[1] - R.from[1]) / L], out = [-u[1], u[0]]
  const kinds = Object.fromEntries((R.kinds || ['taberna', 'low', 'old', 'plain', 'leaning', 'fuller', 'rooms', 'cottage', 'tall']).map((k) => [k, SIZE[k]])), F = T.fill(L, kinds, n + 1); let s = 0, k = 0
  for (const t of F.row) { const [w, d] = SIZE[t], back = Math.floor((k + n) / 2) % 2 ? 0.8 : 0, o = { x: R.from[0] + u[0] * (s + w / 2) - out[0] * (d / 2 + back), z: R.from[1] + u[1] * (s + w / 2) - out[1] * (d / 2 + back), w, d, yaw: Math.atan2(out[0], out[1]), type: t, q: regionOf(...R.from), rank: 0, made: true, street: h.hill, row: `${h.hill}/${n}/${Math.floor((k + n) / 2)}` }
    if (!lay(o, true)) { const at = (a, b) => [R.from[0] + u[0] * a - out[0] * b, R.from[1] + u[1] * a - out[1] * b]; gardens.push({ id: `garden-${gardens.length + 1}`, kind: 'kitchen garden', poly: [at(s + 0.6, 1.5), at(s + w - 0.6, 1.5), at(s + w - 0.6, 9), at(s + 0.6, 9)] }) } s += w; k++ }
}
if (base) { // the houses of the version before, each in its place with its number
  const kind = Object.fromEntries(Object.entries(PIECE).map(([k, v]) => [v.join('/'), k])); kind['insula/row'] = 'insula'; for (const s of ['fish', 'herbs', 'books']) kind['taberna/' + s] = 'taberna'
  const stands = new Map(plots.map((p) => [`${Math.round(p.x)},${Math.round(p.z)}`, p])), here = (p) => { for (const a of [0, -1, 1]) for (const b of [0, -1, 1]) { const q = stands.get(`${Math.round(p.x) + a},${Math.round(p.z) + b}`); if (q && Math.hypot(q.x - p.x, q.z - p.z) < 0.3) return q } } // already laid along a stair or a terrace: the same house, the same number
  const levels = T.hills.flatMap((h) => h.levels)
  for (const p of base.plots) { const twin = here(p); if (twin) { twin.was = p.id; continue } const type = p.wanted ? 'plain' : kind[p.model], o = { x: p.x, z: p.z, w: p.w, d: p.d, yaw: p.yaw, type, q: regionOf(p.x, p.z), rank: p.front === 'street' ? 0 : 8, street: p.street, row: `was/${p.group}`, was: p.id }; if ((!frozen && levels.some((l) => inPoly(l.poly, p.x, p.z))) || !lay(o, true)) lose(p) }
}
settling = false
// New houses since v3, by the main stairs of the plainer hills: shops round the foot first, then a few at the top. Free ground only; they take numbers after the last one.
export const added = [], shrines = [], given = []
const homeOf = new Map((base?.plots || []).map((p) => [p.id, p]))
// Once worked out (grow.mjs) they are read from extras.json, and stay where they are.
const known = frozen && process.env.EXTRA && !process.env.SEEK && existsSync(new URL('./extras.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('./extras.json', import.meta.url))) : null
if (known) { settling = true
  for (const id of known.given) { const p = plots.find((p) => p.was === id); p.gone = true; plots.splice(plots.indexOf(p), 1); given.push(id) }
  for (const s of known.shrines) { const o = { ...s, q: 'I', rank: 0, gap: 0.3, shrine: s.id }; put(o); shrines.push(o) }
  for (const h of known.houses) { const [mod, piece] = h.model.split('/'), o = { x: h.x, z: h.z, w: h.w, d: h.d, yaw: h.yaw, type: h.type, q: regionOf(h.x, h.z), rank: 0, street: h.street, row: `new/${h.id}`, extra: h.by, ...(mod === 'taberna' ? { shop: [mod, piece, h.trade] } : {}) }; build(o); o.was = h.id; added.push(o) }
  settling = false }
else if (frozen && process.env.EXTRA) {
  settling = true
  const taken = [...readFileSync(new URL('../../rome-game-bigger/places-2.js', import.meta.url), 'utf8').matchAll(/\[\s*(-?[\d.]+),\s*(-?[\d.]+),\s*'/g)].map((m) => [+m[1], +m[2]])
  const views = sights.map((q) => [q.from, q.to, (q.wide || 6) / 2])
  const byFoot = ['taberna', 'insula', 'bakery', 'old', 'taberna', 'cottage'], byTop = ['old', 'taberna', 'insula', 'cottage'], most = { taberna: 0.65, bakery: 1.3 }
  const allWays = [...lines.filter((l) => !l.foot).map((l) => ({ half: l.half, pts: l.pts, key: l.key })), ...T.lanes.map((l) => ({ half: l.half, pts: l.pts, key: l.id })), ...base.lanes.map((l) => ({ half: l.half, pts: l.pts, key: l.id }))].flatMap((l) => l.pts.slice(1).map((b, i) => ({ a: l.pts[i], b, half: l.half, key: l.key })))
  const rooms = []; for (const q of T.stairs) { const [A, B] = [q.pts[0], q.pts.at(-1)], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], yaw = Math.atan2(u[0], u[1]); rooms.push({ x: A[0] - u[0] * 2, z: A[1] - u[1] * 2, w: q.half > 2 ? 23 : 8, d: 7, yaw }, { x: B[0] + u[0] * 3, z: B[1] + u[1] * 3, w: 7, d: 7, yaw }, { x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, w: q.half * 2 + 1.6, d: L, yaw }) }
  // The nearest free, level place to a point, its front square to a street and 0.7 to 4 m from it.
  const seek = (e, far, [w, d], fall, more = {}, nearest = 7, gaps = [0.7, 4]) => { const ways = allWays.filter((s) => near(...e, s.a, s.b)[0] < far + 25), spots = []; for (let i = -far; i <= far; i++) for (let j = -far; j <= far; j++) { const v = Math.hypot(i, j); if (v < far && v >= nearest) spots.push([v, e[0] + i, e[1] + j]) }
    for (const [, x, z] of spots.sort((a, b) => a[0] - b[0])) { const s = ways.reduce((m, s) => { const v = near(x, z, s.a, s.b)[0] - s.half; return v < m[0] ? [v, s] : m }, [99])[1]; if (!s) continue; const along = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1])
      for (const turned of [0, 1, 2, 3]) { const yaw = along + (turned * PI) / 2, to = (v) => near(x + Math.sin(yaw) * v, z + Math.cos(yaw) * v, s.a, s.b)[0] - s.half, gap = to(d / 2); if (gap < gaps[0] || gap > gaps[1] || to(d / 2 + 1) > gap - 0.6) continue
        const o = { x, z, w, d, yaw, q: regionOf(x, z), rank: 0, street: s.key, ...more }; if (!o.shrine && rooms.some((r) => clash(r, o, 0.2)) || (o.shrine && rooms.some((r) => clash({ ...r, w: Math.min(r.w, 10) }, o, 0.2)))) continue
        if (taken.some(([x, z]) => clash(o, { x, z, w: 9, d: 9, yaw: 0 }, 0)) || views.some(([a, b, r]) => near(o.x, o.z, a, b)[0] < r + 8) || T.pads.some((p) => clash(p, o, 0)) || drop(o) > fall || !fits(o, true)) continue; return o } } return null }
  // Shrines first: they are few, and each has its own corner.
  for (const s of temples) { const size = TEMPLE[s.piece]; let o = null
    if (s.instead) { const p = plots.find((p) => p.was === s.instead), h = p && homeOf.get(s.instead); if (!p) { console.error('no house', s.instead); continue } const f = [Math.sin(p.yaw), Math.cos(p.yaw)], back = (p.d - size[1]) / 2; o = { x: p.x + f[0] * back, z: p.z + f[1] * back, w: size[0], d: size[1], yaw: p.yaw, street: h.street }; p.gone = true; plots.splice(plots.indexOf(p), 1); o.y = height(o.x, o.z); o.drop = drop(o); given.push(s.instead) }
    else o = seek(s.near, s.far || 24, size, s.piece === 'compitum' ? 0.5 : 0.9, { shrine: s.id, q: 'I' }, 0, s.piece === 'compitum' ? [0.3, 3] : [0.5, 4])
    if (!o) { console.error('no place for', s.id); continue } o.gap = 0.3; put(o); shrines.push({ ...s, ...o, y: height(o.x, o.z) }) }
  for (const [id, atFoot, atTop] of [['steps-esquiline', 5, 4], ['steps-viminal', 4, 3], ['steps-quirinal', 4, 3], ['steps-caelian', 4, 1]]) { const q = T.stairs.find((c) => c.id === id)
    for (const [e, many, far, kinds] of [[q.pts[0], atFoot, 38, byFoot], [q.pts.at(-1), atTop, 30, byTop]]) for (let n = 0; n < many; n++) for (let k = 0; k < kinds.length; k++) { const type = kinds[(n + k) % kinds.length], o = seek(e, far, SIZE[type], most[type] || 1.9, { type, row: `new/${id}/${n}`, extra: id }); if (!o) continue
      if (type === 'taberna' && k + n > 0) o.shop = n % 2 ? ['taberna', 'fish', 'PISCES'] : ['taberna', 'herbs', 'HERBAE']; build(o); added.push(o); break } }
  settling = false
}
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
        if (r >= (town < 0.1 ? 1 : town < 0.5 ? Math.min(2, ranks) : ranks) || roll() < far * OPEN) { if (town >= 0.5 && r < ranks) yards.push({ x: mx, z: mz, w: 8, d: 10, yaw: Math.atan2(nx, nz) }); s += 9; block += 9; continue }
        const [type, w, d] = trades(q, roll() < rich * (r % 2 ? 0.5 : 1), roll(), l.key === 'aventine-docks' || (q === 'XIV' && riverSeg(mx, mz) < 110) ? 'docks' : r ? 'back' : 'street')
        const facing = r % 2 ? 1 : -1, off = t + ((r % 2 ? 1 : -1) * (DEPTH - d)) / 2 // the front keeps the line of the row
        const bow = (e) => wander(a[0] + dx * e + nx * off, a[1] + dz * e + nz * off, t, l.half), A = bow(s), B = bow(s + w), M = bow(s + w / 2), skew = r ? Math.atan2(-(B[1] - A[1]), B[0] - A[0]) - Math.atan2(-dz, dx) : 0
        const o = { x: M[0], z: M[1], w, d, yaw: Math.atan2(nx * facing, nz * facing) + skew, type, q, rank: r, street: l.key, row: `${l.key}/${i}/${side}/${r}` }
        if (lay(o, true)) { s += w; block += w; continue }
        let done = false // too wide for the gap: a narrow house may still fit
        for (const small of w > 10.5 ? [roll() < 0.5 ? 'taberna' : 'old', 'store', 'cottage'] : ['cottage']) { const [sw, sd] = SIZE[small], of2 = t + ((r % 2 ? 1 : -1) * (DEPTH - sd)) / 2, bow2 = (e) => wander(a[0] + dx * e + nx * of2, a[1] + dz * e + nz * of2, t, l.half), A2 = bow2(s), B2 = bow2(s + sw), M2 = bow2(s + sw / 2); if (lay({ ...o, x: M2[0], z: M2[1], w: sw, d: sd, type: small, yaw: Math.atan2(nx * facing, nz * facing) + (r ? Math.atan2(-(B2[1] - A2[1]), B2[0] - A2[0]) - Math.atan2(-dz, dx) : 0) }, true)) { s += sw; block += sw; done = true; break } }
        if (!done) { s += 0.5; block += 0.5 }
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
const spoiled = () => { for (let i = plots.length - 1; i >= 0; i--) if (drop(plots[i]) > 2.6) { const [p] = plots.splice(i, 1); p.gone = true; yards.push({ x: p.x, z: p.z, w: p.w, d: p.d, yaw: p.yaw }) } }
if (!frozen) spoiled()
const onLane = (o) => backLanes.some((l) => Math.abs(l.pts[0][0] - o.x) < 280 && Math.abs(l.pts[0][1] - o.z) < 280 && l.pts.some((p, i) => { if (!i) return false; const a = l.pts[i - 1]; if (Math.min(a[0], p[0]) > o.x + 14 || Math.max(a[0], p[0]) < o.x - 14 || Math.min(a[1], p[1]) > o.z + 14 || Math.max(a[1], p[1]) < o.z - 14) return false; for (let u = -2; u <= 2; u++) for (const v of [-1, 0, 1]) { const [x, z] = turn(o, [(u * o.w) / 4, (v * o.d) / 2]); if (near(x, z, a, p)[0] < l.half) return true } return false }))
// The lanes between back ranges, as streets of their own, wherever houses open on them and nothing stands in the way.
export const backLanes = T.lanes.map((l) => ({ key: l.id, cls: 'lane', half: l.half, pts: dense(l.pts, 6), made: true }))
const REPLACED = ['lane-vicus-patricius-1b3-104-1'] // (a stair with level places now)
for (const l of (base?.lanes || []).filter((l) => !REPLACED.includes(l.id))) { // lanes of the version before, less what a landmark, a wall or a new street now covers
  let run = [], k = 0; const end = () => { if (run.length > 3) backLanes.push({ key: k++ ? `${l.id}-${k}` : l.id, cls: 'lane', half: l.half, base: true, pts: run.filter((p, i) => p.corner || i === 0 || i === run.length - 1).map(([x, z]) => [x, z]) }); run = [] }
  for (const [i, p] of l.pts.entries()) { const a = l.pts[i - 1], L = a ? Math.hypot(p[0] - a[0], p[1] - a[1]) : 0, n = Math.max(1, Math.ceil(L / 2)); for (let t = a ? 1 : n; t <= n; t++) { const q = a ? [a[0] + ((p[0] - a[0]) * t) / n, a[1] + ((p[1] - a[1]) * t) / n] : [...p]; q.corner = t === n; if (nextLands.some((o) => clash(o, { x: q[0], z: q[1], w: 3.6, d: 3.6, yaw: 0 }, 0))) end(); else run.push(q) } }
  end()
}
for (const l of lines) if (!l.foot) for (let i = 1; i < l.pts.length; i++) for (const side of [-1, 1]) for (let n = 0; n < 6; n++) {
  const a = l.pts[i - 1], b = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz * side, nz = dx * side, t = rank(l.half, 2 * n + 1) + DEPTH / 2 + LANE / 2
  const mine = plots.filter((p) => p.row === `${l.key}/${i}/${side}/${2 * n + 1}` || p.row === `${l.key}/${i}/${side}/${2 * n + 2}`)
  if (!mine.length) continue
  const S0 = mine.map((p) => (p.x - a[0]) * dx + (p.z - a[1]) * dz), from = Math.max(-6, Math.min(...S0) - 9), to = Math.min(L + 6, Math.max(...S0) + 9)
  let run = []
  const end = () => { if (run.length > 4) backLanes.push({ key: `lane-${l.key}-${i}${side > 0 ? 'a' : 'b'}${n + 1}-${backLanes.length}`, cls: 'lane', half: 2.2, pts: run.filter((_, k) => k % 4 === 0 || k === run.length - 1) }); run = [] }
  for (let s = from; s <= to; s += 2) { const [x, z] = wander(a[0] + dx * s + nx * t, a[1] + dz * s + nz * t, t, l.half), o = { x, z, w: 4.6, d: 4.6, yaw: Math.atan2(nx, nz) }; if (solid(o, -0.02) || riverSeg(x, z) < 24 || wallSeg(x, z) < 5 || (base && (!open(x, z) || onBaseLane({ ...o, w: 7, d: 7 })))) end(); else run.push([x, z]) }
  end()
}
// Gaps left along the lanes are filled in turn: narrow houses first where they fit, always with the door on the lane.
for (let pass = 0; pass < 2; pass++) for (const l of backLanes) for (let i = 1; i < l.pts.length; i++) {
  const a = l.pts[i - 1], b = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, q = regionOf(...a); if (!L || TOWN(...a) < 0.5) continue
  for (const side of [-1, 1]) for (let s = 0; s < L; ) {
    const nx = -dz * side, nz = dx * side; let w = 1
    for (const type of pass ? ['cottage', 'store', 'taberna'] : [roll() < 0.5 ? 'plain' : 'modest', roll() < 0.5 ? 'old' : 'leaning', 'taberna']) { const [W0, D0] = SIZE[type], t = l.half + 0.5 + D0 / 2, o = { x: a[0] + dx * (s + W0 / 2) + nx * t, z: a[1] + dz * (s + W0 / 2) + nz * t, w: W0, d: D0, yaw: Math.atan2(-nx, -nz), type, q, rank: 8, street: l.key, row: `${l.key}/${i}/${side}` }; if (onLane(o)) continue; if (lay(o, true)) { w = W0; break } }
    s += w === 1 ? 0.5 : w
  }
}
// New lanes grow into the ground still open behind the streets: each leaves a street or lane, wanders on until it meets
// another or a building, and gets houses down both sides. One that brings no houses is dropped again.
const strip = (l, from = 1) => { for (let i = from; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], o = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: 40, d: 40 }; grid(o, (k) => { strips.get(k)?.push([a, b, l.half, l]) || strips.set(k, [[a, b, l.half, l]]) }) } }
const wayAt = (x, z, not = null) => (strips.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || []).find(([a, b, half, l]) => l !== not && !l?.gone && near(x, z, a, b)[0] < half + 0.4)
// Walk on from p: returns the points, and whether it came out on another way.
const walk = (p, a, far, not) => {
  const P = [p]; let [x, z] = p
  for (let n = 0; n < far / 2; n++) {
    let ok = false
    for (const turnBy of [0, 0.14, -0.14, 0.3, -0.3, 0.5, -0.5]) { const b = a + turnBy, X = x + Math.sin(b) * 2, Z = z + Math.cos(b) * 2, o = { x: X, z: Z, w: 4.4, d: 3, yaw: b }
      if (n > 1 && wayAt(X, Z, not)) { P.push([X, Z]); return [P, true] }
      if (solid(o, 0) || riverSeg(X, Z) < 26 || wallSeg(X, Z) < 5 || Math.abs(height(X, Z) - height(x, z)) > (onHill(X, Z) ? 0.24 : 0.36) || reserved.some((q) => inPoly(q.pts, X, Z)) || squares.some((q) => inPoly(q.next, X, Z)) || keep.some(([u, v, r]) => Math.hypot(u - X, v - Z) < r + 2)) continue
      a = b + (roll() - 0.5) * 0.16; x = X; z = Z; P.push([x, z]); ok = true; break }
    if (!ok) break
  }
  return [P, false]
}
// On a made hill a lane may not run over a wall or a rock: cut it there and keep the level pieces.
const trim = () => { for (let i = backLanes.length - 1; i >= 0; i--) { const l = backLanes[i]; if (l.made || !l.pts.some((p) => onHill(...p))) continue
  const P = dense(l.pts, 2), runs = [[P[0]]]; for (let k = 1; k < P.length; k++) { const [a, b] = [P[k - 1], P[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, y = height(...b), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; if (Math.abs(y - height(...a)) / L > 0.2 || [-1, 1].some((s) => Math.abs(height(b[0] + n[0] * s * l.half, b[1] + n[1] * s * l.half) - y) > 0.7)) runs.push([]); else runs.at(-1).push(b) }
  if (runs.length === 1) continue
  backLanes.splice(i, 1, ...runs.filter((r) => r.length > 7).map((r, k) => ({ ...l, key: frozen && !k ? l.key : `${l.key}-${k + 1}`, pts: r.filter((_, j) => j % 3 === 0 || j === r.length - 1) }))) } }
trim()
for (const l of backLanes) strip(l)
for (const f of plots.filter((p) => p.fixed)) { // a lane to its door, if none passes it
  const p = turn(f, [0, f.d / 2 + 2.6]); if (wayAt(...p)) continue
  let best = null; for (let k = 0; k < 16; k++) { const [P, met] = walk(p, f.yaw + PI / 2 + (k * PI) / 8, 110, null); if (met && (!best || P.length < best.length)) best = P }
  if (best) { const l = { key: 'lane-' + f.fixed, cls: 'lane', half: 2.2, pts: best.filter((_, k) => k % 3 === 0 || k === best.length - 1) }; backLanes.push(l); strip(l) } else console.error('no lane reaches', f.fixed)
}
for (const l of backLanes) for (const end of [0, 1]) { // a lane that stops short goes on to the next way, if the ground is open
  const P = end ? l.pts : [...l.pts].reverse(), b = P.at(-1), a = P.at(-2); if (wayAt(...b, l) || (base && !open(...b))) continue
  const [Q, met] = walk(b, Math.atan2(b[0] - a[0], b[1] - a[1]), 46, l); if (!met) continue
  const add = Q.slice(1).filter((_, i, A) => i % 3 === 2 || i === A.length - 1); l.pts = end ? [...l.pts, ...add] : [...add.reverse(), ...l.pts]; strip({ ...l, pts: end ? l.pts.slice(-add.length - 1) : l.pts.slice(0, add.length + 1) })
}
// A door has to open on a street or lane within 6 m. A house without one becomes a yard or garden.
const doors = () => {
  const all = [...lines, ...backLanes, ...climbs.filter((q) => q.street).map((q) => ({ key: q.id, half: q.half, pts: q.pts }))].flatMap((l) => l.pts.slice(1).map((p, i) => [l.pts[i], p, l.half, l.key])), H = new Map()
  for (const q of all) { const [a, b] = q, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16); const done = new Set(); for (let t = 0; t <= n; t++) { const i = Math.floor((a[0] + ((b[0] - a[0]) * t) / n) / CELL), j = Math.floor((a[1] + ((b[1] - a[1]) * t) / n) / CELL); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) done.add((i + u) * 4096 + j + v) } for (const k of done) H.get(k)?.push(q) || H.set(k, [q]) }
  const faces = (p) => { const f = turn(p, [0, p.d / 2]); let best = [Infinity]; for (const [a, b, half, key] of H.get(Math.floor(f[0] / CELL) * 4096 + Math.floor(f[1] / CELL)) || []) { const d = near(f[0], f[1], a, b)[0] - half; if (d < best[0]) best = [d, key] } const step = { x: turn(p, [0, p.d / 2 + 1.6])[0], z: turn(p, [0, p.d / 2 + 1.6])[1], w: 2, d: 2, yaw: p.yaw }; return best[0] <= 6 && !grid(step, (k) => cells.get(k)?.some((q) => q !== p && clash(step, q, -0.1))) ? best[1] : null }
  for (let i = plots.length - 1; i >= 0; i--) { const p = plots[i]; p.on = faces(p); if (frozen) { p.on ||= homeStreet.get(p.was) || p.street; continue } if (!p.on && p.rank === 9) { p.yaw += PI; p.on = faces(p) } if (!p.on) { p.gone = true; plots.splice(i, 1); yards.push({ x: p.x, z: p.z, w: p.w, d: p.d, yaw: p.yaw }) } }
}
doors()
const GROW = new Set(['II', 'III', 'IV', 'V', 'VI', 'VIII', 'XI', 'XIII', 'XIV'])
const along = (l) => { let n = 0
  for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, q = regionOf(...a)
    for (const side of [-1, 1]) for (let s = 0; s < L; ) { let w = 0.5; const nx = -dz * side, nz = dx * side
      for (const type of [['plain', 'modest', 'low'][Math.floor(roll() * 3)], roll() < 0.5 ? 'old' : 'leaning', 'taberna', 'cottage']) { const [W0, D0] = SIZE[type], t = l.half + 0.7 + D0 / 2, o = { x: a[0] + dx * (s + W0 / 2) + nx * t, z: a[1] + dz * (s + W0 / 2) + nz * t, w: W0, d: D0, yaw: Math.atan2(-nx, -nz), type, q, rank: 10, street: l.key, row: `${l.key}/${i}/${side}` }; if (lay(o, true)) { w = W0; n++; break } }
      s += w } }
  return n }
const tried = new Set()
for (let round = 0; round < 3; round++) for (const l of [...lines.filter((q) => !q.foot), ...backLanes]) for (let i = 1; i < l.pts.length; i++) {
  const a = l.pts[i - 1], b = l.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L
  for (let s = 1; s < L; s += 1) for (const side of [-1, 1]) {
    const p = [a[0] + dx * s - dz * side * l.half, a[1] + dz * s + dx * side * l.half]; if (!GROW.has(regionOf(...p)) || TOWN(...p) < 0.8 || !open(...p)) continue
    const spot = Math.round(p[0] / 5) * 4096 + Math.round(p[1] / 5); if (tried.has(spot)) continue
    const [P, met] = walk(p, Math.atan2(-dz * side, dx * side) + (roll() - 0.5) * 0.1, 110, l); if (P.length < 10) continue
    const lane = { key: `lane-new-${round}-${backLanes.length}`, cls: 'lane', half: 2.2, met, pts: P.filter((_, k) => k % 3 === 0 || k === P.length - 1) }, n0 = plots.length
    strip(lane); if (along(lane) >= 3) backLanes.push(lane); else { lane.gone = true; for (const q of plots.splice(n0)) q.gone = true; for (let i = 1; i < lane.pts.length; i++) { const a = lane.pts[i - 1], b = lane.pts[i]; grid({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: 40, d: 40 }, (k) => { const v = strips.get(k); if (v?.some((t) => t[3] === lane)) strips.set(k, v.filter((t) => t[3] !== lane)) }) } tried.add(spot) }
  }
}
trim()
for (const p of plots) if (onLane(p)) p.blocks = true
for (let i = plots.length - 1; i >= 0; i--) if (plots[i].blocks && !frozen) { plots[i].gone = true; plots.splice(i, 1) }
if (!frozen) spoiled()
doors()
// Houses in a yard with no way in: open ground instead.
if (!frozen) for (const [x, z] of SHUT) { const i = plots.findIndex((p) => Math.hypot(p.x - x, p.z - z) < 1.5); if (i >= 0) { plots[i].gone = true; plots.splice(i, 1) } }
// Open plots that really are open: clear of houses, streets and lanes, and of one another.
export const greens = []
for (const y of yards) { const o = { ...y, w: Math.min(y.w, 9), d: Math.min(y.d, 9) }; if (onRoad(o, 0.3) || solid(o, 0.2) || riverSeg(o.x, o.z) < 28 + o.w || wallSeg(o.x, o.z) < 8 || Math.hypot(o.x - water.island[0], o.z - water.island[1]) < 60 || squares.some((q) => inPoly(q.next, o.x, o.z)) || reserved.some((q) => inPoly(q.pts, o.x, o.z)) || backLanes.some((l) => Math.abs(l.pts[0][0] - o.x) < 260 && l.pts.some((p, i) => i && near(o.x, o.z, l.pts[i - 1], p)[0] < 7)) || greens.some((g) => Math.abs(g.x - o.x) < 13 && Math.abs(g.z - o.z) < 13 && clash(g, o, 0.3))) continue; greens.push(o) }
// Outside the old wall, where the streets run out into the country: tombs along the great roads, then market gardens
// and, further back, a villa now and then. Tombs stand thickest near the gates.
export const ring = []
{
  const free = (o, gap) => !(o.x < box[0] || o.x > box[1] || o.z < box[2] || o.z > box[3]) && !onRoad(o, 0.8) && !onLane(o) && !solid(o, gap) && !keep.some(([x, z, r]) => Math.hypot(x - o.x, z - o.z) < r + Math.hypot(o.w, o.d) / 2) && !squares.some((q) => inPoly(q.next, o.x, o.z)) && !reserved.some((q) => inPoly(q.pts, o.x, o.z)) && riverSeg(o.x, o.z) > 32 + Math.hypot(o.w, o.d) / 2 && wallSeg(o.x, o.z) > 6 + Math.hypot(o.w, o.d) / 2 && !ring.some((q) => Math.abs(q.x - o.x) < 70 && Math.abs(q.z - o.z) < 70 && clash(q, o, 1.5)) && drop(o) < (o.kind === 'garden' ? 5 : 2.6)
  const step = (l, gap, fn) => { let s = 0; for (let i = 1; i < l.at.length; i++) { const a = l.at[i - 1], b = l.at[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]); s += n; if (s < gap || !n) continue; s = 0; if (inServian(...b) || TOWN(...b) > 0.5) continue; fn(b, (b[0] - a[0]) / n, (b[1] - a[1]) / n) } }
  const beside = (l, p, dx, dz, side, back, w, d, kind) => ({ kind, x: p[0] - dz * side * (l.half + back + d / 2), z: p[1] + dx * side * (l.half + back + d / 2), w, d, yaw: Math.atan2(dz * side, -dx * side), road: l.key })
  const vias = lines.filter((l) => !l.foot && l.cls === 'via'), rest = lines.filter((l) => !l.foot && l.cls !== 'via')
  for (const l of vias) step(l, 9, (p, dx, dz) => { for (const side of [-1, 1]) { if (roll() > 0.62) continue; const big = roll(), w = big > 0.93 ? 9 : big > 0.6 ? 5.5 : 3.6, o = beside(l, p, dx, dz, side, 1.6 + roll() * 2.5, w, w, 'tomb'); o.look = big > 0.93 ? 'round' : big > 0.6 ? 'house' : roll() < 0.5 ? 'altar' : 'stone'; if (free(o, 1)) ring.push(o) } })
  for (const l of [...vias, ...rest]) for (const back of [20, 72, 128]) step(l, back > 100 ? 90 : 56, (p, dx, dz) => { for (const side of [-1, 1]) { const villa = back > 50 && roll() < 0.22, o = beside(l, p, dx, dz, side, back + roll() * 9, villa ? 30 : 30 + Math.floor(roll() * 24), villa ? 26 : 26 + Math.floor(roll() * 18), villa ? 'villa' : 'garden'); o.yaw += (roll() - 0.5) * 0.24; if (roll() < 0.24) continue; if (!villa) o.look = roll() < 0.55 ? 'vegetables' : roll() < 0.5 ? 'orchard' : 'vines'; if (free(o, 2)) ring.push(o) } })
}
// Open ground too steep to walk on (over 25%) near a made hill: closed and planted. Cells of 2 m joined into outlines.
// The outline of a set of cells of side S, largest loop first; the others are holes.
export function trace(got, nx, nz, x0, z0, S) {
    const next = new Map(), edge = (a, b) => { const q = a.join(); next.has(q) ? next.get(q).push(b) : next.set(q, [b]) }
    for (const c of got) { const i = c % nx, j = (c - i) / nx; if (!got.has(c - nx) || j === 0) edge([i, j], [i + 1, j]); if (!got.has(c + 1) || i === nx - 1) edge([i + 1, j], [i + 1, j + 1]); if (!got.has(c + nx) || j === nz - 1) edge([i + 1, j + 1], [i, j + 1]); if (!got.has(c - 1) || i === 0) edge([i, j + 1], [i, j]) }
    const loops = []; while (next.size) { const start = next.keys().next().value, P = []; let q = start; do { const list = next.get(q), b = list.pop(); if (!list.length) next.delete(q); P.push(q.split(',').map(Number)); q = b.join() } while (q !== start && next.has(q)); loops.push(P) }
    const map = (P) => P.filter((p, i) => { const a = P.at(i - 1), b = P[(i + 1) % P.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]) }).map(([i, j]) => [x0 + i * S, z0 + j * S]), big = (P) => Math.abs(P.reduce((s, [x, z], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * z }, 0))
    return loops.map(map).sort((a, b) => big(b) - big(a))
}
export const steepGround = []
for (const [x0, z0, x1, z1] of hillBoxes) { const S = 2, nx = Math.ceil((x1 - x0) / S), nz = Math.ceil((z1 - z0) / S), on = new Uint8Array(nx * nz), ways = [...lines, ...backLanes, ...climbs.map((c) => ({ ...c, half: c.half || 2 }))].map((l) => ({ half: l.half, pts: l.at?.[0]?.length === 2 && !l.made ? l.at : l.pts }))
  const slope = (x, z) => Math.hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * S, z = z0 + (j + 0.5) * S, o = { x, z, w: S, d: S, yaw: 0 }
    if (slope(x, z) <= 0.25 || ways.some((l) => l.pts.some((p, k) => k && near(x, z, l.pts[k - 1], p)[0] < l.half + 1.2)) || solid(o, 0) || plots.some((p) => Math.abs(p.x - x) < 14 && Math.abs(p.z - z) < 14 && clash({ x: turn(p, [0, p.d / 2 + 1])[0], z: turn(p, [0, p.d / 2 + 1])[1], w: p.w, d: 2, yaw: p.yaw }, o, 0))) continue
    on[j * nx + i] = slope(x, z) > 0.8 ? 2 : 1 }
  const seen = new Uint8Array(nx * nz)
  for (let k = 0; k < nx * nz; k++) if (on[k] && !seen[k]) { const todo = [k], got = new Set([k]); seen[k] = 1; while (todo.length) { const c = todo.pop(), i = c % nx; for (const [q, ok] of [[c - 1, i > 0], [c + 1, i < nx - 1], [c - nx, c >= nx], [c + nx, c < nx * (nz - 1)]]) if (ok && on[q] && !seen[q]) (seen[q] = 1), got.add(q), todo.push(q) }
    if (got.size < 3) continue
    const all = trace(got, nx, nz, x0, z0, S), sheer = [...got].filter((c) => on[c] === 2).length / got.size
    steepGround.push({ kind: sheer > 0.5 ? 'rough rock' : 'scrub', poly: all[0], holes: all.slice(1), m2: got.size * S * S }) } }
// Which wine shops are other shops instead: greens anywhere, fish by the river, the markets and on main streets, and five booksellers near the forums. Same plots, same numbers.
const BOOKS = [[62, -95], [150, -140], [215, -110], [20, -20], [250, -160]], FISH = [[-178, 296], [-170, 240], [-230, 90], [-455, 779]]
export function shops(num) {
  if (frozen) { const m = new Map(base.plots.map((p) => [p.id, p])); for (const p of plots) { const b = m.get(p.was); if (b?.model.startsWith('taberna/')) p.shop = ['taberna', b.model.slice(8), b.trade] } return plots.filter((p) => p.type === 'taberna') }
  const at = [W.sites.murrius.x * S, W.sites.murrius.z * S], own = plots.reduce((b, p) => (Math.hypot(p.x - at[0], p.z - at[1]) < Math.hypot(b.x - at[0], b.z - at[1]) ? p : b)) // (Lucius's block stays what it is)
  const all = plots.filter((p) => p !== own && p.type === 'taberna' && !p.fixed && p.drop <= 0.65 && !p.bench), main = new Set(lines.filter((l) => l.cls === 'artery').map((l) => l.key))
  for (const [x, z] of BOOKS) { const p = all.filter((q) => !q.shop).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (p) p.shop = ['taberna', 'books', 'INSVLA'] }
  for (const p of all) { if (p.shop) continue; const n = num(p) % 10, fish = riverSeg(p.x, p.z) < 160 || FISH.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < 110) || main.has(p.street); if (fish && n < 4) p.shop = ['taberna', 'fish', 'PISCES']; else if (n > 5) p.shop = ['taberna', 'herbs', 'HERBAE'] }
  return all
}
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
