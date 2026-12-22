// The Temple of Saturn at the foot of the Capitol, Rome's treasury, in the form Plancus gave it (from about 42 BC). Outside: `podium`, `temple` (columns, room, beams), `roof` (with the Tritons), `tablets` (notice board, laws),
// `things` (scales, urn, fire bowls), `people` (door guards, a clerk), `cella` (the god in his room), `shut` (the treasury's doors closed).
// The vaults are a building of their own, models/aerarium.js, so that they are only fetched when somebody goes in. All measures come from D in gallery/plan/saturn.js.
import { garland, brazier } from '../kit/kit.js'
import { C, P as Q, dim, mix, lamp, bar, sack, amphora } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import * as V from '../kit/villa.js'
import { D } from '../gallery/plan/saturn.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, sqrt } = Math
const { STONE: S, range, faceTo, under, pane, skin, on } = K
const P = D.podium, F = D.fore, ST = D.stair, R = D.room, B = D.beams, DR = D.door, SIDES = [1, -1]
const TRAV = S.travertine, STUCCO = T.STUCCO, IVORY = S.ivory, PEP = S.peperino, BRONZE = 0x8a5a2c, BRIGHT = 0xb8813a, DARK = 0x3a241c, GILT = S.gilt, WOOD = 0x7d452a, OX = 0x96392b, WHITE = [1.14, 1.1, 0.94], INK = 0x5b4038, WAX = 0x4a2e26
const near = (b) => b.level === 2, mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
const disc = (b, m, u, v, r, h, color, n = 12) => { for (let i = 0; i < n; i++) { const p = (i * tau) / n, q = p + tau / n; b.tri(m(u, v, h), m(u + cos(p) * r, v + sin(p) * r, h), m(u + cos(q) * r, v + sin(q) * r, h), color) } }
const PODIUM = { x0: -P.x, x1: P.x, z0: P.back, z1: P.front }, LONG = T.sideOf({ ...PODIUM, z0: -F.front, z1: F.front }, 'r')[0], LEFT = T.sideOf({ ...PODIUM, z0: -F.front, z1: F.front }, 'l')[0] // on LONG u runs to the back from z = 0
// ------------------------------------------------------------------------------------------------------------ outside
function podium(b) {
  const o = { stone: TRAV, trim: IVORY, foot: 2, footStone: mix(PEP, TRAV, 0.3), course: 0.6, block: 1.75 }
  T.podium(b, { ...PODIUM, h: P.high, ...o, sides: 'blr', joins: { r: 'l', l: 'r' }, top: null })
  for (const s of SIDES) { // the blocks beside the stair: the right-hand one holds the treasury's door
    const [x0, x1] = s > 0 ? [ST.half, P.x] : [-P.x, -ST.half], c = (x0 + x1) / 2, hole = [[DR.x - DR.half - c, DR.x + DR.half - c, 0, DR.high]]
    T.podium(b, { x0, x1, z0: P.front, z1: F.front, h: F.high, ...o, sides: s > 0 ? 'fr' : 'fl', holes: s > 0 ? { f: hole } : {}, joins: s > 0 ? { r: 'r', f: 'l' } : { l: 'l', f: 'r' }, top: null })
    const m = s > 0 ? faceTo(x0, 0, -pi / 2) : faceTo(x1, 0, pi / 2), z = (u) => (s > 0 ? u : -u) // the walls of the stair
    K.ashlar(b, m, min(z(D.top), z(F.front)), max(z(D.top), z(F.front)), 0, F.high, TRAV, { course: 0.6, block: 1.75 })
    const e = 0.25, a = s > 0 ? x0 : x0 - e, d = s > 0 ? x1 + e : x1
    K.paving(b, { x0: a, x1: d, z0: D.top - ST.landing, z1: F.front + e, y: F.high, nx: b.level ? 4 : 1, nz: b.level ? 7 : 1, joint: near(b) ? 0.012 : 0, color: () => b.jit(TRAV, b.level ? 0.05 : 0), bed: dim(TRAV, 0.6) })
  }
  T.steps(b, { x0: -ST.half, x1: ST.half, z: D.top, n: ST.lower, stone: TRAV })
  K.slab(b, -ST.half, ST.half, D.top - ST.landing, D.top, F.high, TRAV)
  T.steps(b, { x0: -P.x, x1: P.x, z: P.front, y0: F.high, n: ST.upper, stone: IVORY, ends: 'lr' })
  for (const s of SIDES) K.slab(b, s > 0 ? P.x : -P.x - 0.25, s > 0 ? P.x + 0.25 : -P.x, P.front, D.top - ST.landing, F.high, TRAV) // the ledge beside the upper steps
  // the porch floor and the narrow walk round the room
  const e = 0.25; K.paving(b, { x0: -P.x - e, x1: P.x + e, z0: P.back - e, z1: P.front, y: P.high, nx: b.level === 2 ? 11 : 1, nz: b.level === 2 ? 13 : 1, joint: near(b) ? 0.012 : 0, color: () => b.jit(IVORY, b.level ? 0.05 : 0), bed: dim(TRAV, 0.6), keep: near(b) ? (x, z) => z > R.front - 0.4 || z < R.back + 0.6 || abs(x) > R.x - 0.9 : undefined })
  // the treasury's doorway: thick stone jambs, a heavy lintel with a relieving slab, the reveal and the dark behind the leaves
  const m = faceTo(DR.x, F.front)
  if (b.level) K.doorway(b, m, DR.half, DR.high, 1, { stone: STUCCO, trim: IVORY, sill: PEP, faces: 'f', t: 0.36, lintel: 0.5 })
  pane(b, m, -DR.half, DR.half, 0, DR.high, -0.98, DARK)
  if (near(b)) for (const s of SIDES) K.torch(b, DR.x + s * 2.0, 2.5, F.front, 0, { power: 2.2, halo: 0.9 })
  // the back wall: a drain's mouth, very old
  if (b.level) { const q = faceTo(0, P.back, pi); K.wedges(b, q, 0.55, 0.32, 0.72, PEP, { n: 7, h: 0.36, other: dim(PEP, 0.85) }); disc(b, q, 0, 0.72, 0.55, 0.34, DARK, 10); pane(b, q, -0.55, 0.55, 0.02, 0.72, 0.335, DARK); for (const s of SIDES) bar(b, q, s * 0.71, 0, s * 0.71, 0.72, 0.32, 0.36, PEP) }
}
const spots = T.prostyle({ xs: D.cols.xs, z: D.cols.z, gap: D.cols.gap, deep: D.cols.deep })
const Y0 = P.high + D.cols.h
function temple(b) {
  for (const q of spots) T.at(b, q, P.high, () => T.column(b, { style: 'ionic', h: D.cols.h, r: D.cols.r, corner: q.corner, stone: STUCCO, white: STUCCO, accent: IVORY }))
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: P.high, h: D.cols.h, door: R.door, pillars: { b: 4, l: 2, r: 2 }, thick: R.thick, panels: { sides: 'blr', low: OX, high: [1.02, 0.8, 0.5] }, stone: STUCCO, trim: IVORY, course: 0.92, block: 2.2 })
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: Y0, high: B.high, stone: STUCCO, pale: IVORY, trim: S.shade, frieze: mix(IVORY, TRAV, 0.35), teeth: 0.5, porch: { z: R.front, thick: 0.86, nu: 8, nv: 4, back: OX, room: { x: R.x, back: R.back } } })
  // "Lucius Plancus, son of Lucius, consul, twice hailed as general, from the spoils": his own words on a stone (CIL VI 1316)
  const m = faceTo(0, B.front); K.letters(b, m, 'L·PLANCVS·L·F·COS·IMP·ITER·DE·MANIB', 0, Y0 + B.high * 0.41, 0.36, 13.2, { color: OX, h: 0.05, out: 0.03 })
  if (near(b)) { // the walls beside the door: a painted dado, and garlands of the feast just past
    for (const s of SIDES) { const w = faceTo(s * 4.7, R.front, 0, P.high); K.framed(b, w, -1.5, 1.5, 1.0, 3.0, OX, 0x7d2b22, { t: 0.1, h: 0.03 }); on(b, w, 0, 4.7, 0.05, () => garland(b, 2.7, 0.75, 0.13, [0x5f7a34, 0x7f8c3a, 0x4d6b34], 9)); for (const e of SIDES) on(b, w, e * 1.35, 4.7, 0.03, () => b.lathe([[0.15, 0], [0.09, 0.08], [0, 0.1]], 7, GILT), 0) }
  }
}
function picture(b, side) { // in the front gable a great gilt sickle between sheaves of corn; behind, a plain shield
  const m = (u, v, h) => [u, v, h], g = GILT
  if (!b.level) { const c = dim(g, 0.95); if (side === 'f') { b.at(0, 1.18, 0.05, () => b.lathe([[0.95, 0], [0, 0.15]], 7, c), 0, 1, pi / 2) } return }
  b.at(0, 1.22, 0, () => { b.at(0, 0, 0, () => b.lathe([[1.06, 0, 0.7], [1.06, 0.14], [0.9, 0.18], [0.84, 0.1], [0, 0.16]], near(b) ? 18 : 9, [g, g, S.ivory, OX]), 0, 1, pi / 2)
    if (side !== 'f') { b.at(0, 0, 0.14, () => b.lathe([[0.3, 0], [0.2, 0.16], [0, 0.22]], 8, g), 0, 1, pi / 2); return }
    // the blade: a wide hook, its handle below
    const n = near(b) ? 9 : 5, A = (t) => pi * 1.32 - t * pi * 1.42, r1 = 0.68, W = (t) => 0.27 * sin(pi * min(1, 0.2 + t * 0.8)) + 0.02, E = (t, q, h) => { const a = A(t), r = r1 - q * W(t); return [cos(a) * r + 0.03, sin(a) * r + 0.1, h] }
    for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n; b.quad(E(q, 0, 0.3), E(p, 0, 0.3), E(p, 1, 0.24), E(q, 1, 0.24), g); b.quad(E(p, 0, 0.16), E(p, 0, 0.3), E(q, 0, 0.3), E(q, 0, 0.16), dim(g, 0.75)) }
    b.limb(E(0, 0.5, 0.26), [-0.02, -0.92, 0.3], 0.085, 0.1, WOOD, 6)
  })
  if (near(b)) for (const s of SIDES) for (const [x, k] of [[2.35, 1.15], [3.65, 0.78]]) b.at(s * x, 0.02, 0.1, () => { // sheaves, bound in the middle
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.16; b.limb([sin(a) * -0.5, 0, 0.05], [sin(a) * 1.25, cos(a) * 1.0, 0.1], 0.05, 0.045, 0xd9a648, 3, false); b.at(sin(a) * 1.25, cos(a) * 1.0, 0.1, () => b.lathe([[0.05, 0], [0.09, 0.12], [0, 0.34]], 4, g), 0, 1, 0, -a) }
    b.box(0, 0.36, 0.09, 0.42, 0.12, 0.2, OX, 'flrt')
  }, 0, k); else for (const s of SIDES) b.at(s * 2.35, 0, 0.1, () => b.lathe([[0.4, 0], [0.18, 0.45], [0.55, 1.2], [0, 1.35]], 4, 0xd9a648))
}
function roof(b) {
  const o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...o, stone: STUCCO, trim: IVORY, line: GILT, field: OX, cols: 17, rows: 6, teeth: 0.5, picture: (s) => picture(b, s) })
  const top = T.ridgeOf(o), high = 3.3
  for (const [z, f] of [[B.front + 0.1, 1], [B.back - 0.1, -1]]) {
    b.at(0, top - 0.15, z, () => T.acroterion(b, 1.6, 1.35, { stone: STUCCO }), f > 0 ? 0 : pi)
    for (const s of SIDES) b.at(s * (B.x - 0.35), D.eave + 0.2, z - f * (f > 0 ? 0.1 : 1.15), () => { b.box(0, -0.1, 0, 1.25, 0.6, 1.25, STUCCO, 'fblrt'); b.at(0, 0.5, 0, () => T.triton(b, { metal: 0x3f7d70, horn: GILT, hair: 0x27574f }), s * (f > 0 ? 0.45 : pi - 0.45), high) })
  }
}
// One tablet hanging on a wall map, (u, v) the middle of its foot. kind: 'law' bronze, 'old' green with age, 'white' whitened wood with ink.
function tablet(b, m, u, v, w, h, kind = 'law', { lines = 6, k = 1, h0 = 0.05, peak = true, skip = 0 } = {}) {
  const face = kind === 'white' ? WHITE : kind === 'old' ? 0x86a68c : [0xc98a48, 0xd39a4c, 0xb87a3c][k % 3], rim = kind === 'white' ? WOOD : kind === 'old' ? 0x456658 : 0x6b4220, t = 0.07, o = h0 + 0.07
  if (!b.level) return pane(b, m, u - w / 2, u + w / 2, v, v + h, h0 + 0.03, face)
  pane(b, m, u - w / 2, u + w / 2, v, v + h, o, rim); for (const e of SIDES) { const q = [m(u + (e * w) / 2, v, 0), m(u + (e * w) / 2, v, o), m(u + (e * w) / 2, v + h, o), m(u + (e * w) / 2, v + h, 0)]; b.quad(...(e < 0 ? q : q.reverse()), dim(rim, 0.8)) }
  b.quad(m(u - w / 2, v + h, o), m(u + w / 2, v + h, o), m(u + w / 2, v + h, 0), m(u - w / 2, v + h, 0), rim)
  if (peak) { b.tri(m(u - w / 2, v + h, o), m(u + w / 2, v + h, o), m(u, v + h + w * 0.24, o), kind === 'white' ? rim : face); }
  pane(b, m, u - w / 2 + t, u + w / 2 - t, v + t, v + h - t, o + 0.02, face)
  if (!near(b)) return
  const ink = kind === 'white' ? INK : kind === 'old' ? 0x34483f : 0x4a2c18, x0 = u - w / 2 + t * 2, W = w - t * 4, H = h - t * 4
  for (let i = skip; i < lines; i++) { const y = v + h - t * 2 - ((i + 0.7) * H) / lines; pane(b, m, x0, x0 + W * (i === lines - 1 ? 0.55 : 0.88 + 0.12 * ((i * 7 + k * 3) % 3) / 2), y, y + (H / lines) * 0.36, o + 0.035, i ? ink : kind === 'white' ? C.red : ink) }
}
function tablets(b) {
  // the notice board: a long whitened panel under a little tiled roof
  const N = D.board, u0 = N.u - N.w / 2, u1 = N.u + N.w / 2, m = LONG
  pane(b, m, u0, u1, N.v, N.v + N.h, 0.12, b.level ? WOOD : WHITE)
  if (b.level) {
    for (const [a, c, d, e] of [[u0, N.v, u0, N.v + N.h], [u1, N.v, u1, N.v + N.h], [u0, N.v, u1, N.v], [u0, N.v + N.h, u1, N.v + N.h]]) bar(b, m, a, c, d, e, 0.16, 0.2, WOOD)
    pane(b, m, u0 + 0.08, u1 - 0.08, N.v + 0.08, N.v + N.h - 0.08, 0.15, WHITE)
  }
  b.quad(m(u0 - 0.25, N.v + N.h + 0.14, 0.62), m(u1 + 0.25, N.v + N.h + 0.14, 0.62), m(u1 + 0.25, N.v + N.h + 0.42, 0), m(u0 - 0.25, N.v + N.h + 0.42, 0), T.TILE[1]); b.quad(m(u0 - 0.25, N.v + N.h + 0.42, 0), m(u1 + 0.25, N.v + N.h + 0.42, 0), m(u1 + 0.25, N.v + N.h + 0.1, 0.6), m(u0 - 0.25, N.v + N.h + 0.1, 0.6), dim(WOOD, 0.7))
  if (near(b)) {
    for (let i = 0; i < 12; i++) { const u = u0 - 0.1 + ((i + 0.5) * (N.w + 0.2)) / 12; b.quad(m(u - 0.09, N.v + N.h + 0.15, 0.64), m(u + 0.09, N.v + N.h + 0.15, 0.64), m(u + 0.09, N.v + N.h + 0.5, 0), m(u - 0.09, N.v + N.h + 0.5, 0), T.TILE[i % 4]) }
    for (const u of [N.u - 1.75, N.u + 1.75]) bar(b, m, u, N.v + N.h - 0.3, u, N.v + N.h + 0.16, 0.1, 0.5, WOOD, 0.1)
    for (let c = 0; c < 5; c++) { const w = (N.w - 0.5) / 5, x = u0 + 0.25 + c * w; pane(b, m, x + 0.05, x + w * 0.6, N.v + 1.42, N.v + 1.5, 0.17, C.red); for (let i = 0; i < 8; i++) if ((c * 5 + i * 3) % 11 !== 4) pane(b, m, x + 0.05, x + w - 0.16 - ((c + i * 2) % 3) * 0.12, N.v + 0.2 + i * 0.145, N.v + 0.26 + i * 0.145, 0.17, INK); if (c) pane(b, m, x - 0.05, x - 0.03, N.v + 0.15, N.v + 1.55, 0.17, C.red) }
    K.torch(b, P.x, 2.3, -(u1 + 0.55), pi / 2, { power: 4.5, halo: 0.8 }); K.torch(b, P.x, 2.3, -4.6, pi / 2, { power: 4, halo: 0.7 }); K.torch(b, P.x, 2.3, -11.4, pi / 2, { power: 4, halo: 0.7 })
  } else for (const z of [-(u1 + 0.55), -4.6, -11.4]) lamp(b, P.x + 0.45, 2.75, z, 4.5, 0.8) // the torches' light stays on the wall from afar
  // the laws: two uneven rows along the rest of the long side, and a few round the other corners
  const law = [ // [u, v, w, h, kind]
    [-6.6, 1.1, 1.0, 1.7, 0], [-5.35, 1.35, 1.15, 1.35, 2], [-4.15, 0.95, 0.85, 1.5, 1], [-2.45, 1.0, 1.3, 1.95, 0], [-0.95, 1.2, 1.05, 1.5, 0], [0.4, 0.95, 1.2, 1.7, 1], [1.75, 1.3, 1.0, 1.25, 2], [3.05, 1.0, 1.25, 2.0, 0], [5.45, 1.15, 1.05, 1.6, 0], [6.8, 0.95, 1.2, 1.9, 1], [8.15, 1.25, 1.05, 1.3, 0], [9.5, 1.0, 1.25, 1.75, 2], [12.4, 1.0, 1.2, 1.7, 0], [13.75, 1.2, 1.0, 1.35, 1],
    [-1.8, 3.35, 1.1, 0.95, 1], [0.0, 3.2, 1.35, 1.05, 0], [1.7, 3.05, 0.95, 1.2, 0], [4.35, 3.35, 1.3, 0.95, 0], [6.1, 3.1, 1.0, 1.15, 2], [7.7, 3.2, 1.35, 1.05, 0], [9.4, 3.3, 1.0, 0.95, 1], [11.0, 1.4, 1.0, 2.2, 0], [12.7, 3.2, 1.3, 1.05, 0],
  ], kinds = ['law', 'old', 'white']
  law.forEach(([u, v, w, h, k], i) => tablet(b, m, u, v, w, h, kinds[k], { lines: 4 + (i % 4), k: i }))
  ;[[-3.2, 1.1, 1.1, 1.6, 0], [-1.6, 1.3, 1.0, 1.3, 1], [1.2, 1.0, 1.2, 1.7, 0], [6.4, 1.2, 1.0, 1.4, 1]].forEach(([u, v, w, h, k], i) => tablet(b, LEFT, u, v, w, h, kinds[k], { lines: 5, k: i + 1 }))
  { const m = faceTo(0, P.back, pi); [[-6.1, 1.0, 1.2, 1.8, 0], [-4.5, 1.25, 1.0, 1.4, 1], [-2.9, 1.0, 1.2, 1.7, 2], [2.6, 1.1, 1.1, 1.6, 0], [4.1, 1.0, 1.25, 1.9, 0], [5.8, 1.3, 1.0, 1.35, 1], [-5.3, 3.3, 1.3, 0.95, 0], [3.4, 3.25, 1.35, 1.0, 2]].forEach(([u, v, w, h, k], i) => tablet(b, m, u, v, w, h, kinds[k], { lines: 5, k: i })) } // the back, towards the Rostra and the arch
  // on the left-hand block, towards the steps: the list of debtors
  const f = faceTo(-5.5, F.front); tablet(b, f, 0, 1.15, 2.7, 1.95, 'white', { lines: 11, k: 1, peak: false, skip: 3, h0: 0.03 })
}
function things(b) {
  // the scales: money was once weighed out here, and a pair still stood in the temple in Varro's day
  b.at(D.scales.x, F.high, D.scales.z, () => {
    b.box(0, 0, 0, 1.25, 0.22, 1.25, PEP, 'fblrt'); b.box(0, 0.22, 0, 0.95, 0.75, 0.95, TRAV, 'fblr'); b.box(0, 0.97, 0, 1.15, 0.16, 1.15, IVORY, 'fblrtd')
    const y = 1.13, H = 2.75, n = near(b) ? 8 : b.level ? 5 : 4
    if (b.level) b.lathe([[0.34, y], [0.3, y + 0.14], [0.12, y + 0.3], [0.1, y + 1.3], [0.15, y + 1.4], [0.09, y + 1.5], [0.075, y + H], [0.14, y + H + 0.1], [0, y + H + 0.36]], n, [BRONZE, BRONZE, BRONZE, BRIGHT, BRIGHT, BRONZE, BRIGHT, BRIGHT]); else b.lathe([[0.2, y], [0.09, y + H + 0.3]], 4, BRONZE)
    const tilt = 0.1, L = 1.35, top = y + H - 0.12
    b.at(0, top, 0.02, () => { b.limb([-L, 0, 0], [0, 0.07, 0], 0.05, 0.09, BRIGHT, n > 5 ? 6 : 4); b.limb([0, 0.07, 0], [L, 0, 0], 0.09, 0.05, BRIGHT, n > 5 ? 6 : 4) }, 0, 1, 0, tilt)
    for (const s of SIDES) { const x = s * L * cos(tilt), Y = top + s * L * sin(tilt), d = 1.4
      b.both(() => { for (let i = 0; i < 3; i++) { const a = (i * tau) / 3 + 0.4, p = [x + sin(a) * 0.46, Y - d, sin(a + pi / 2) * 0.46], w = b.level ? 0.018 : 0.035; b.quad([x - w, Y, 0], [x + w, Y, 0], [p[0] + w, p[1], p[2]], [p[0] - w, p[1], p[2]], BRONZE) } })
      b.at(x, Y - d - 0.14, 0, () => b.both(() => b.lathe([[0, 0], [0.34, 0.04], [0.52, 0.17]], near(b) ? 12 : 6, BRIGHT)))
      if (near(b)) if (s < 0) for (let i = 0; i < 5; i++) b.box(x + ((i % 3) - 1) * 0.17, Y - d - 0.04 + (i > 2 ? 0.1 : 0), (i > 2 ? 0.02 : -0.06), 0.14, 0.1, 0.36, b.jit(0xc56f35, 0.08)); else b.box(x, Y - d - 0.06, 0, 0.36, 0.3, 0.3, 0x5c5a5a) }
  }, pi / 4, 0.8)
  // the urn with the ashes of Orestes, one of the seven pledges of Rome, under a small stone canopy
  b.at(D.urn.x, F.high, D.urn.z, () => {
    b.box(0, 0, 0, 1.8, 0.3, 1.8, PEP, 'fblrt'); b.box(0, 0.3, 0, 0.62, 0.72, 0.62, TRAV, 'fblrt')
    if (b.level) b.at(0, 1.02, 0, () => b.lathe([[0.12, 0], [0.09, 0.08], [0.3, 0.34], [0.33, 0.52], [0.2, 0.68], [0.24, 0.74], [0, 0.94]], near(b) ? 10 : 6, [IVORY, IVORY, IVORY, OX, IVORY, IVORY]))
    for (const x of SIDES) for (const z of SIDES) b.at(x * 0.68, 0.3, z * 0.68, () => (near(b) ? T.column(b, { style: 'tuscan', h: 1.95, r: 0.12, flutes: 0 }) : b.box(0, 0, 0, 0.22, 1.95, 0.22, STUCCO, 'fblr')))
    b.box(0, 2.25, 0, 1.75, 0.22, 1.75, IVORY, 'fblrtd'); for (let i = 0; i < 4; i++) b.at(0, 2.47, 0, () => b.tri([-0.98, 0, 0.98], [0.98, 0, 0.98], [0, 0.72, 0], T.TILE[i]), (i * pi) / 2); b.blob(0, 3.22, 0, 0.12, 0.16, 0.12, GILT, 5)
  })
  for (const [x, z] of D.bowls) { b.at(x, F.high, z, () => (b.level ? (b.box(0, 0, 0, 1.0, 0.12, 1.0, PEP, 'fblrt'), b.at(0, 0.12, 0, () => brazier(b, 0.85))) : b.lathe([[0.4, 0], [0.12, 0.3], [0.5, 1.0], [0.3, 1.1], [0, 1.75]], 4, [BRONZE, BRONZE, BRONZE, C.ember]))); if (near(b)) lamp(b, x, F.high + 1.6, z, 6, 1.1) }
}
// A man of the treasury's staff. staff: a long stick with a bronze knob; board: a writing tablet; sit: on something 0.46 high.
function man(b, { tunic = 0xc9a070, cloak = 0x4e5a3c, skin = 0xbc754f, hair = 0x2a1610, staff = false, board = false, sit = false } = {}) {
  if (!b.level) { b.box(0, sit ? 0.4 : 0, 0, 0.72, sit ? 1.05 : 1.5, 0.42, tunic, 'fblrt'); b.box(0, sit ? 1.45 : 1.5, 0, 0.5, 0.46, 0.42, skin, 'fblrt'); return }
  const y = sit ? -0.08 : 0, n = 8
  if (sit) for (const s of SIDES) { b.limb([s * 0.15, 0.56, 0], [s * 0.17, 0.55, 0.46], 0.13, 0.11, tunic, 5); b.limb([s * 0.17, 0.5, 0.46], [s * 0.17, 0.05, 0.48], 0.08, 0.06, skin, 5) } else for (const s of SIDES) b.limb([s * 0.16, 0.62, 0], [s * 0.17, 0.08, 0.02], 0.1, 0.075, skin, 5, false)
  for (const s of SIDES) b.box(s * 0.17, 0, sit ? 0.55 : 0.09, 0.17, 0.1, 0.38, 0x5a3322, 'fblrt')
  b.at(0, y, 0, () => { b.lathe(sit ? [[0.3, 0.52, 0.7], [0.33, 0.8], [0.38, 1.25], [0.27, 1.5], [0, 1.55]] : [[0.4, 0.5, 0.65], [0.33, 0.9], [0.39, 1.25], [0.27, 1.5], [0, 1.55]], n, tunic, 0, tau, pi / 8); b.lathe([[0.36, 0.88], [0.36, 0.96]], n, 0x5a3322, 0, tau, pi / 8)
    if (cloak) { b.at(0, 0, -0.02, () => b.both(() => { const c = [[-0.42, 1.42], [-0.2, 1.52], [0.2, 1.52], [0.42, 1.42]]; for (let i = 0; i < 3; i++) b.quad([c[i][0] * 1.15, 0.55, -0.34], [c[i + 1][0] * 1.15, 0.55, -0.34], [c[i + 1][0], c[i + 1][1], -0.2], [c[i][0], c[i][1], -0.2], i % 2 ? dim(cloak, 0.85) : cloak) })); b.limb([-0.34, 1.42, 0.05], [0.3, 1.46, 0.12], 0.1, 0.09, cloak, 5, false) }
    b.box(0, 1.52, 0.01, 0.48, 0.44, 0.42, skin, 'fblr'); b.box(0, 1.78, 0, 0.52, 0.19, 0.47, hair, 'fblrt'); b.box(0, 1.56, -0.12, 0.52, 0.3, 0.24, hair, 'blr'); for (const s of SIDES) b.box(s * 0.11, 1.68, 0.22, 0.06, 0.08, 0.01, hair, 'f')
    if (staff) { b.limb([-0.38, 1.36, 0.02], [-0.5, 1.12, 0.3], 0.1, 0.075, skin, 5); b.limb([-0.5, 0 - y, 0.32], [-0.5, 2.3, 0.32], 0.035, 0.035, WOOD, 5); b.blob(-0.5, 2.34, 0.32, 0.08, 0.1, 0.08, BRIGHT, 6); b.limb([0.38, 1.36, 0], [0.44, 0.9, 0.12], 0.1, 0.075, skin, 5) }
    if (board) { for (const s of SIDES) b.limb([s * 0.38, 1.34, 0.02], [s * 0.2, 1.02, 0.36], 0.09, 0.07, skin, 5); b.at(0, 1.02, 0.42, () => { b.box(0, 0, 0, 0.42, 0.04, 0.32, Q.pale, 'fblrt'); K.slab(b, -0.17, 0.17, -0.12, 0.12, 0.045, WAX) }, 0, 1, 0.5) } })
}
function people(b) {
  b.at(DR.x - 1.88, 0, 15.5, () => man(b, { staff: true }), 0.15); b.at(DR.x + 1.9, 0, 15.5, () => man(b, { staff: true, tunic: 0xb98a5c, cloak: 0x7a3a2a, skin: 0x8d4832 }), -0.15)
  if (b.level) b.box(-6.6, 0, 15.45, 1.7, 0.46, 0.5, TRAV, 'fblrt') // a stone bench under the list
  b.at(-6.0, 0, 15.45, () => man(b, { sit: true, board: true, tunic: WHITE, cloak: 0x3d4f5c, hair: 0x8a8178 }), pi / 2)
  if (near(b)) b.at(-7.0, 0.46, 15.45, () => V.bookBox(b, 0.2, 0.34, { seed: 3 }))
  b.at(3.4, F.high, 6.6, () => man(b, { staff: true, tunic: 0xc9a070, cloak: 0x34506a }), 0.4)
}
// The god in his room: seen from the door only.
function cella(b) {
  const x = R.x - 0.75, z0 = R.back + 0.75, z1 = R.front - R.thick, y = P.high, top = 7.7, DEEP = 0x7d2b22
  if (!b.level) { pane(b, faceTo(0, z1 - 0.6, 0, y), -R.door.half, R.door.half, 0, R.door.high, 0, 0x3a1f1a); return }
  K.paving(b, { x0: -x, x1: x, z0, z1, y: y + 0.01, nx: 7, nz: 4, color: (i, j) => b.jit((i + j) % 2 ? S.bardiglio : IVORY, 0.04), joint: near(b) ? 0.02 : 0 })
  for (const [m, l] of [[faceTo(0, z0, 0, y), x], [faceTo(-x, (z0 + z1) / 2, pi / 2, y), (z1 - z0) / 2], [faceTo(x, (z0 + z1) / 2, -pi / 2, y), (z1 - z0) / 2]]) {
    skin(b, m, -l, l, 0, 1.2, 0x5a2a24, { du: 3, vary: 0.02 }); skin(b, m, -l, l, 1.2, 5.4, DEEP, { du: 2.2, dv: 4.2, vary: 0.05 }); skin(b, m, -l, l, 5.4, top, STUCCO, { du: 3, vary: 0.02 })
    K.run(b, m, -l, l, [[0, 5.3], [0.14, 5.42], [0.14, 5.6], [0, 5.66]], [GILT, IVORY, IVORY]); K.run(b, m, -l, l, [[0, 1.14], [0.07, 1.2], [0, 1.28]], GILT)
  }
  skin(b, faceTo(0, z1, pi, y), -x, x, 0, top, DEEP, { holes: [[-R.door.half, R.door.half, 0, R.door.high]], du: 4, vary: 0.02 })
  K.joists(b, under(0, y + top, 0), -x, x, z0, z1, { n: 9, deep: 0.3, wide: 0.28 })
  for (const s of SIDES) b.at(s * R.door.half, y, z1, () => T.leaf(b, R.door.half - 0.02, R.door.high, { rows: 4, studs: false }), s > 0 ? pi / 2 + 0.05 : pi / 2 - 0.05, [1, 1, s])
  b.at(0, y, D.statue.z, () => { // Saturn, veiled, the sickle in his hand, his feet tied with wool until his feast
    b.box(0, 0, 0, 2.5, 0.25, 2.0, PEP, 'flrt'); b.box(0, 0.25, 0, 2.1, 1.0, 1.6, IVORY, 'flr'); b.box(0, 1.25, 0, 2.35, 0.2, 1.85, STUCCO, 'fblrtd')
    b.at(0, 1.45, 0, () => {
      K.figure(b, 'priest', { stone: [1.16, 1.06, 0.82], robe: [1.1, 0.98, 0.72], cloak: 0x6a3f5a, fine: near(b) ? 2 : 1 })
      for (const [v, r] of [[0.075, 0.169], [0.108, 0.165]]) b.at(0, v, 0, () => b.lathe([[r, 0, 0.8], [r + 0.009, 0.01], [r, 0.022]], 12, [WHITE, dim(WHITE, 0.9)]), 0, [1, 1, 0.76])
      b.blob(0.01, 0.105, 0.14, 0.028, 0.024, 0.02, WHITE, 6); b.limb([0.015, 0.1, 0.142], [0.06, 0.01, 0.165], 0.011, 0.008, WHITE, 4); b.limb([0.0, 0.1, 0.142], [-0.035, 0.03, 0.16], 0.011, 0.008, WHITE, 4) // two turns of wool and a knot
      const g = GILT, c = [-0.27, 0.72, 0.19]; b.limb([c[0], 0.5, c[2]], [c[0], 0.8, c[2]], 0.016, 0.014, WOOD, 5); let p = [c[0], 0.8, c[2]]; for (let i = 1; i <= 7; i++) { const a = pi - i * 0.5, q = [c[0] - 0.12 - cos(a) * 0.12, 0.8 + sin(a) * 0.17, c[2]]; b.limb(p, q, 0.022 - i * 0.002, 0.02 - i * 0.002, g, 4); p = q }
    }, 0, 4.1)
  })
  for (const s of SIDES) { b.at(s * 2.1, y, -10.4, () => K.lampStand(b, 2.1)); if (near(b)) lamp(b, s * 2.1, y + 2.6, -10.4, 7, 0.7); b.at(s * 4.6, y, -12.6, () => V.chest(b, 1.5, 0.8, 0.85)) }
}
// The treasury's doors, closed: the strongbox lock the smiths will break, and across both leaves the heavy bolt of Dio's story.
const shut = (b) => b.at(DR.x, 0, F.front - 0.55, () => {
  for (const s of SIDES) b.at(s * DR.half, 0, 0, () => T.leaf(b, DR.half - 0.01, DR.high - 0.02, { rows: 3 }), 0, [-s, 1, 1])
  if (!b.level) return
  b.box(0, 0, 0.09, 0.12, DR.high - 0.05, 0.1, BRIGHT, 'flr'); b.box(0, 1.28, 0.12, 0.62, 0.42, 0.16, 0x4a4744, 'flrtd'); b.box(0, 1.36, 0.21, 0.09, 0.2, 0.02, DARK, 'f')
  b.box(0, 2.1, 0.17, 2.3, 0.2, 0.13, 0x55504c, 'flrtd'); for (const x of [-0.85, 0, 0.85]) b.box(x, 2.03, 0.18, 0.15, 0.34, 0.2, BRONZE, 'flrtd')
})
export default {
  id: 'saturn', kind: 'grand', name: 'Temple of Saturn, the treasury', sub: 'Roman Forum, as Plancus rebuilt it from about 42 BC',
  notes: [
    { kind: 'known', text: 'Rome kept its public money here: the aerarium, looked after by the quaestors. Bronze, silver, gold, army standards and the texts of laws all lay under Saturn’s protection.' },
    { kind: 'known', text: 'In January 49 BC the consul Lentulus came to open the inner treasury and fled on a sudden alarm. Caesar tells it himself. He took the money only that spring.' },
    { kind: 'known', text: 'How Caesar got in is told in two ways. Plutarch: no keys, so smiths were sent for. Dio: soldiers cut through the bolt. Caesar himself mentions neither.' },
    { kind: 'known', text: 'The temple of 49 BC was an older one. Lucius Munatius Plancus began this rebuilding a few years later, from the spoils of war. Our city mixes the two times on purpose.' },
    { kind: 'known', text: 'The eight granite columns that stand today come from a repair after a fire in late antiquity. We show the temple before all that.' },
    { kind: 'known', text: 'Six columns across the front, two more behind each corner, on a very high podium of travertine and peperino. The ruin still has this plan.' },
    { kind: 'likely', text: 'A stair only about a third as wide as the front, because the road up to the Capitol left no room. This rests on a disputed piece of the ancient marble plan.' },
    { kind: 'likely', text: 'A notice board on the side towards the Forum. The podium’s eastern wall has holes there that mark a large rectangular panel. What it was for is worked out, not written.' },
    { kind: 'known', text: 'Tablets with laws and notices hung on and round the temple. In January 43 BC a storm tore some of them off and scattered them.' },
    { kind: 'likely', text: 'Tritons with horns on the roof, their tails hidden, as Macrobius says of Saturn’s temple. He gives no number and no places. Four at the corners is our guess.' },
    { kind: 'known', text: 'Saturn’s feet were tied with wool all year and untied for his feast in December. His statue was kept full of oil, says Pliny.' },
    { kind: 'known', text: 'Varro still saw a pair of scales inside the temple, from the time when money was weighed, not counted. Setting ours outside, and so large, is our choice.' },
    { kind: 'likely', text: 'The treasury probably lay in the front part of the podium. A threshold survives on that part’s eastern side, towards the square. Ours is round the corner, in front.' },
    { kind: 'guessed', text: 'White stucco on columns and walls. The columns of Plancus’s temple are lost, and details in white marble are quite possible.' },
    { kind: 'guessed', text: 'The red and ochre fields on the walls of the god’s room, the sickle and sheaves in the gable, and which laws hang where.' },
    { kind: 'guessed', text: 'The urn beside the stair. The ashes of Orestes, one of the seven pledges of Rome’s power, were said to lie before this temple.' },
    { kind: 'guessed', text: 'Plancus’s words on the beam. They are copied from a stone of his about this building, but nobody knows where that stone sat.' },
  ],
  pieces: {
    podium: { w: 18, d: 32, h: 6, versions: ['near', 'mid', 'far'], cell: 0.3, draw: podium },
    temple: { w: 18, d: 20, h: 16, versions: ['near', 'mid', 'far'], cell: 0.26, draw: temple },
    roof: { w: 18, d: 20, h: 23, versions: ['near', 'mid', 'far'], cell: 0.3, draw: roof },
    tablets: { versions: ['near', 'mid', 'far'], cell: 0.25, reach: 6, draw: tablets },
    things: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 7, draw: things },
    people: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 5, draw: people },
    cella: { versions: ['near', 'mid', 'far'], cell: 0.26, draw: cella },
    shut: { versions: ['near', 'mid', 'far'], cell: 0.2, draw: shut },
  },
}
