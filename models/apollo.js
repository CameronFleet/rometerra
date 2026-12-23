// The Temple of Apollo Medicus as Gaius Sosius rebuilt it, about 34 to 25 BC: a high base without steps in front, with a stair along each side of the porch. `temple` (base, stairs, columns, room, laurel trees),
// `roof` (beams with the laurel frieze, roof, the tripod on top), `relief` (Greeks and Amazons in the gable), `people` (a sick man and his helper). All measures come from D in gallery/plan/apollo.js.
import { C, dim, lamp } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import * as H from '../kit/holitorium.js'
import { D, folk } from '../gallery/plan/apollo.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs } = Math, SIDES = [1, -1]
const { STONE: S, faceTo, pane, under, on } = K, { near, poly } = H
const MARBLE = [1.2, 1.15, 0.96], IVORY = S.ivory, STUCCO = [1.14, 1.07, 0.86], LEAF = 0x4f7a3a, LEAF2 = 0x7fa04c, SUN = 0xe9b04e, GILT = S.gilt, LAPIS = 0x2b4a80, BRONZE = 0x8a5a2c, BONE = [1.2, 1.13, 0.9], FLESH = 0xbc754f
const P = D.podium, ST = D.stair, c = D.cols, R = D.room, B = D.beams, box = { x0: -B.x, x1: B.x, z0: B.back, z1: B.front }
// ------------------------------------------------------------------------------------------------ columns
// Flutes by turns wide and narrow: each turn has a wide hollow and a narrow one, both dark in the middle, with a bright edge between. half: against the wall, looking +z.
function shaft(b, r, t, y0, y1, turns, stone, half) {
  const a0 = half ? -pi / 2 : 0, step = (half ? pi : tau) / turns, at = [0, 0.34, 0.68, 0.84]
  const ring = []; for (let i = 0; i < turns; i++) at.forEach((q, k) => ring.push([a0 + (i + q) * step, k % 2])); ring.push([a0 + turns * step, 0])
  const p = ([a, deep], q, y) => { const e = deep ? q * 0.93 : q; return [sin(a) * e, y, cos(a) * e] }, k = (q) => (q[1] ? 0.62 : 1.03)
  for (let i = 0; i < ring.length - 1; i++) { const u = ring[i], v = ring[i + 1]; b.quad(p(u, r, y0), p(v, r, y0), p(v, t, y1), p(u, t, y1), stone, k(u), k(v), k(v), k(u)) }
}
// A capital of acanthus below and laurel above, with small scrolls at the corners.
function capital(b, r, h, white, { half = false, full = false } = {}) {
  const a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau
  b.lathe([[r * 1.0, 0, 0.6], [r * 1.35, h * 0.86, 0.9]], half ? 2 : 6, white, a0, a1); b.box(0, h * 0.86, half ? r * 0.65 : 0, r * 3.1, h * 0.14, half ? r * 1.7 : r * 3.1, white, half ? 'flrd' : 'fblrd')
    const n = half ? 3 : full ? 8 : 5
  for (let i = 0; i < n; i++) { const a = half ? (i - 1) * 1.05 : (i * tau) / n
    b.at(0, 0, 0, () => { const w = r * 0.36, z = r * 1.08; b.quad([-w, 0.02, z], [w, 0.02, z], [w * 0.7, h * 0.42, z + r * 0.42], [-w * 0.7, h * 0.42, z + r * 0.42], white, 0.7, 0.7, 1.05, 1.05) }, a)
    if (full || !half) b.at(0, 0, 0, () => { const z = r * 1.2, w = r * 0.24; b.quad([0, h * 0.34, z], [w, h * 0.58, z + r * 0.2], [0, h * 0.84, z + r * 0.36], [-w, h * 0.58, z + r * 0.2], i % 2 ? LEAF2 : LEAF) }, a + pi / n) }
  for (const a of half ? [-pi / 4, pi / 4] : full ? [pi / 4, -pi / 4, (3 * pi) / 4, (-3 * pi) / 4] : [pi / 4, -pi / 4]) b.at(0, 0, 0, () => b.box(0, h * 0.62, r * 1.62, r * 0.34, h * 0.25, r * 0.4, full ? GILT : white, 'flrd'), a)
}
function column(b, kind) { // front, side or half
  const h = c.h, r = c.r, t = r * 0.86, cap = 0.98, half = kind === 'half', white = half ? STUCCO : MARBLE
  if (!b.level) { if (half) return b.quad([-r, 0, r * 0.8], [r, 0, r * 0.8], [t, h, r * 0.8], [-t, h, r * 0.8], white); b.lathe([[r * 1.12, 0], [t, h - cap], [t * 1.7, h]], kind === 'front' ? 4 : 3, [white, IVORY], 0, tau, kind === 'front' ? pi / 4 : 0); return }
  if (half) { b.box(0, 0, r * 0.62, r * 2.6, 0.3, r * 1.3, white, 'flrt'); shaft(b, r, t, 0.3, h - cap, 2, white, true) }
  else { b.box(0, 0, 0, r * 2.7, 0.14, r * 2.7, IVORY, 'fblrt'); b.lathe([[r * 1.32, 0.14, 0.75], [r * 1.32, 0.28], [r * 1.1, 0.36, 0.65], [r * 1.02, 0.48, 0.9]], kind === 'front' ? 9 : 6, IVORY); shaft(b, r, t, 0.48, h - cap, kind === 'front' ? 6 : 4, white, false) }
  b.at(0, h - cap, 0, () => capital(b, t, cap, white, { half, full: kind === 'front' }))
}
// ------------------------------------------------------------------------------------------------ base, stairs, room
function laurel(b, [x, z]) { // a bay tree in a marble tub
  b.at(x, 0, z, () => {
    if (!b.level) { b.box(0, 0, 0, 0.66, 0.6, 0.66, IVORY, 'flrt'); b.lathe([[0.42, 0.95], [0.4, 1.7], [0, 2.7]], 4, LEAF); return }
    b.box(0, 0, 0, 0.68, 0.12, 0.68, IVORY, 'fblrt'); b.box(0, 0.12, 0, 0.58, 0.42, 0.58, MARBLE, 'fblr'); b.box(0, 0.54, 0, 0.72, 0.1, 0.72, IVORY, 'fblrd'); b.quad([-0.3, 0.641, 0.3], [0.3, 0.641, 0.3], [0.3, 0.641, -0.3], [-0.3, 0.641, -0.3], 0x5b3a26)
    b.limb([0, 0.6, 0], [0, 1.2, 0], 0.06, 0.05, C.wood, 4, false); b.lathe([[0, 0.95, 0.6], [0.4, 1.12, 0.75], [0.44, 1.6], [0.3, 2.2], [0, 2.75]], 7, [LEAF, LEAF, LEAF2, LEAF2])
    if (near(b)) for (let i = 0; i < 10; i++) { const a = i * 2.4, y = 1.15 + i * 0.13, r = 0.47 - 0.3 * ((i / 9) ** 2); b.at(sin(a) * r, y, cos(a) * r, () => b.tri([-0.09, 0, 0], [0.09, 0, 0], [0, 0.3, 0.09], i % 2 ? LEAF2 : LEAF), a) }
  })
}
function gate(b, s) { // a low bronze gate with a laurel wreath closes the foot of each stair
  const z = D.foot + 0.06, x = (s * (ST.in + ST.out)) / 2, w = (ST.out - ST.in) / 2 - 0.05
  if (!b.level) return
  b.at(x, 0, z, () => { for (const y of [0.18, 0.92]) b.box(0, y, 0, 2 * w, 0.06, 0.05, BRONZE, 'fbt'); for (let i = 0; i < 7; i++) b.box(-w + (i * 2 * w) / 6, 0.05, 0, 0.05, 0.95, 0.05, BRONZE, 'f')
    if (near(b)) for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, u = sin(a) * 0.2, v = 0.55 + cos(a) * 0.2; poly(b, [[u - 0.09, v], [u, v - 0.09], [u + 0.09, v], [u, v + 0.09]], 0.05, i % 2 ? LEAF2 : LEAF) } })
}
function temple(b) {
  const h = D.high, o = { h, stone: MARBLE, trim: IVORY, course: 0.92, block: 2.9, base: { high: 0.42, out: 0.2 }, cap: { high: 0.3, out: 0.16 }, vary: 0.05 }
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: P.front, ...o, sides: 'fb', joins: { f: 'lr' }, top: null })
  for (const s of SIDES) { const side = s > 0 ? 'r' : 'l', edge = { x0: -P.x, x1: P.x }
    T.podium(b, { ...edge, z0: P.back, z1: ST.back, ...o, stone: STUCCO, sides: side, top: null, joins: { [side]: s > 0 ? 'l' : 'r' } }) // the long side behind the stair
    const inner = faceTo(s * P.x, (ST.back + P.front) / 2, (s * pi) / 2), l = (P.front - ST.back) / 2; K.ashlar(b, inner, -l, l, 0, h, MARBLE, { course: 1.09, block: 2.9, vary: 0.05 })
    // the flight, the landing and the sloping wall outside them
    const a = s > 0 ? ST.in : -ST.out, e = s > 0 ? ST.out : -ST.in; T.steps(b, { x0: a, x1: e, z: ST.top, n: D.steps, stone: MARBLE })
    K.slab(b, a, e, ST.back, ST.top, h, IVORY)
    const X = s * (ST.out + ST.wall), I = s * ST.out, top = h + 0.75, foot = 0.95, zt = ST.top, zf = D.foot, zb = ST.back
    const face = (x, out) => { const q = [[x, 0, zb], [x, 0, zf], [x, foot, zf], [x, top, zt], [x, top, zb]], flip = (s > 0) !== out; for (const t of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) { const w = t.map((i) => q[i]); b.tri(...(flip ? w : w.reverse()), MARBLE) } }
    face(X, true); face(I, false)
    const cap = (p, q) => { const w = 0.05, u = [[X + s * w, p[0], p[1]], [X + s * w, q[0], q[1]], [I - s * w, q[0], q[1]], [I - s * w, p[0], p[1]]]; b.quad(...(s > 0 ? u : u.reverse()), IVORY); for (const [x, f] of [[X + s * w, 1], [I - s * w, -1]]) { const v = [[x, p[0] - 0.14, p[1]], [x, q[0] - 0.14, q[1]], [x, q[0], q[1]], [x, p[0], p[1]]]; b.quad(...((s * f > 0) ? v.reverse() : v), dim(IVORY, 0.9)) } }
    b.both(() => { cap([foot + 0.06, zf + 0.04], [top + 0.06, zt]); cap([top + 0.06, zt], [top + 0.06, zb - 0.04]) })
    b.box((X + I) / 2, 0, zf + 0.02, ST.wall + 0.12, foot + 0.1, 0.24, IVORY, 'fblrt')
    b.box((s * (P.x + ST.out + ST.wall)) / 2, 0, zb - 0.1, ST.out + ST.wall - P.x, top, 0.2, STUCCO, 'fblrt') // the wall behind the landing
    gate(b, s)
  }
  K.paving(b, { x0: -P.x - 0.14, x1: P.x + 0.14, z0: P.back - 0.14, z1: P.front + 0.14, y: h, nx: 1, nz: 1, joint: 0, color: () => IVORY })
  if (near(b)) for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) K.slab(b, -4.2 + i * 1.68, -4.2 + (i + 1) * 1.68, 2.3 + j * 1.8, 2.3 + (j + 1) * 1.8, h + 0.012, S.pavonazzetto)
  // the columns
  for (const x of c.xs) b.at(x, h, c.front, () => column(b, 'front')); for (const z of c.porch) for (const s of SIDES) b.at(s * 4.5, h, z, () => column(b, 'side'))
  if (b.level) for (const x of [-2.7, 2.7]) b.at(x, h, c.porch[1], () => { b.lathe([[c.r * 1.2, 0], [c.r, 0.45], [c.r * 0.86, c.h - 0.9], [c.r * 1.5, c.h]], 6, MARBLE) })
  // the room: tawny stucco between white half columns, a dark door in a gilt frame
  const rb = { x0: -R.x, x1: R.x, z0: R.back, z1: R.front }, d = R.door, WALL = 0xf0cf94
  for (const s of 'fblr') { const [m, l] = T.sideOf(rb, s, h), holes = s === 'f' && b.level ? [[-d.half, d.half, 0, d.high]] : []; K.ashlar(b, m, -l, l, 0, c.h, WALL, { holes, course: 1.9, block: 4.6, vary: 0.03 }) }
  for (const s of SIDES) for (const z of c.half) b.at(s * R.x, h, z, () => column(b, 'half'), (s * pi) / 2)
  for (const x of b.level ? c.xs.slice(1, 5) : [c.xs[1], c.xs[4]]) b.at(x, h, R.back, () => column(b, 'half'), pi)
  const f = faceTo(0, R.front, 0, h)
  if (!b.level) pane(b, f, -d.half, d.half, 0, d.high, 0.04, 0x5d6b3c)
  else {
    K.doorway(b, f, d.half, d.high, 0.3, { stone: IVORY, trim: GILT, faces: 'f', t: 0.32, lintel: 0.55 })
    for (const s of SIDES) { b.at(s * d.half, h, R.front - 0.22, () => T.smallLeaf(b, d.half, d.high, { bronze: 0x5d6b3c, gold: GILT, ring: near(b) }), 0, [-s, 1, 1]); K.torch(b, s * 2.05, h + 2.5, R.front, 0, { power: 5, halo: 0.8 }) }
  }
  for (const q of D.tubs) laurel(b, q)
}
// ------------------------------------------------------------------------------------------------ beams, laurel frieze, roof, tripod
function branch(b, m, u0, u1, v, high) { // a laurel branch hung between two skulls: a curved stem and leaves in pairs
  const n = 4, Q = (t) => [u0 + (u1 - u0) * t, v + high * (0.12 - 0.2 * (1 - (2 * t - 1) ** 2))], L = ((u1 - u0) / n) * 1.05, w = high * 0.15
  for (let i = 0; i < n; i++) { const [x, y] = Q((i + 0.25) / n); for (const s of SIDES) { const a = s * 0.55 + (i - 1.5) * 0.1, c = cos(a), d = sin(a), p = (l, o) => m(x + l * c - o * d, y + l * d + o * c, 0.05); b.quad(p(0, 0), p(L * 0.45, -w), p(L, 0), p(L * 0.45, w), (i + (s > 0 ? 1 : 0)) % 2 ? LEAF : LEAF2) } }
}
function skull(b, m, u, v, k) { const p = (x, y, e = 0.07) => m(u + x * k, v + y * k, e); b.quad(p(-0.13, -0.5), p(0.13, -0.5), p(0.27, 0.2), p(-0.27, 0.2), BONE); for (const s of SIDES) { const q = [p(s * 0.1, 0.18), p(s * 0.62, 0.22), p(s * 0.52, 0.5), p(s * 0.1, 0.42)]; b.quad(...(s > 0 ? q : q.reverse()), BONE) } }
function tripod(b) { // Apollo's tripod, 1 tall
  if (!b.level) { b.lathe([[0.16, 0], [0.3, 0.7], [0.32, 1]], 3, GILT); return }
  for (let i = 0; i < 3; i++) { const a = (i * tau) / 3 + pi; b.limb([sin(a) * 0.32, 0, cos(a) * 0.32], [sin(a) * 0.25, 0.72, cos(a) * 0.25], 0.035, 0.045, GILT, 4, false); b.at(0, 0.84, 0, () => b.at(0, 0.14, 0.27, () => b.both(() => b.lathe([[0.11, 0], [0.065, 0]], 7, GILT)), 0, 1, pi / 2), a) }
  b.lathe([[0.2, 0.28], [0.2, 0.33]], 6, BRONZE); b.lathe([[0, 0.55, 0.6], [0.2, 0.6], [0.3, 0.76], [0.31, 0.84], [0.25, 0.84], [0, 0.78]], near(b) ? 9 : 6, [GILT, GILT, SUN, GILT, BRONZE])
}
function lyre(b) { // Apollo's lyre on each corner, 1 tall, on a small block
  b.box(0, -0.2, 0, 0.5, 0.4, 0.5, IVORY, 'fblrt'); if (!b.level) return b.both(() => { poly(b, [[-0.2, 0.2], [0.2, 0.2], [0.3, 0.6], [0.24, 1.1], [-0.24, 1.1], [-0.3, 0.6]], 0, GILT) })
  b.at(0, 0.42, 0, () => b.lathe([[0, -0.1], [0.25, -0.03], [0.25, 0.04], [0, 0.1]], 7, [GILT, SUN, GILT]), 0, 1, pi / 2)
  for (const s of SIDES) { b.limb([s * 0.17, 0.5, 0], [s * 0.33, 0.84, 0], 0.05, 0.045, GILT, 4, false); b.limb([s * 0.33, 0.84, 0], [s * 0.21, 1.2, 0], 0.045, 0.03, GILT, 4) }
  b.box(0, 1.02, 0, 0.62, 0.06, 0.07, GILT, 'fbtd'); for (const x of [-0.09, 0, 0.09]) b.box(x, 0.5, 0, 0.022, 0.54, 0.02, IVORY, 'fb')
}
function roof(b) {
  const o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.entablature(b, { ...box, y: D.top, high: B.high, stone: MARBLE, pale: IVORY, trim: GILT, frieze: SUN, out: D.out / B.high, teeth: 0, plain: true })
  const v = D.top + B.high * 0.52, k = B.high * 0.32
  for (const s of 'fblr') { const [m, l] = T.sideOf(box, s), n = s === 'f' || s === 'b' ? 5 : 10
    if (b.level && s === 'b') continue
    if (!b.level) { pane(b, m, -l, l, v - k * 0.6, v + k * 0.6, 0.03, SUN); if (s !== 'b') pane(b, m, -l, l, v - k * 0.34, v + k * 0.2, 0.05, LEAF); continue }
    const at = (i) => -l + 0.3 + ((2 * l - 0.6) * i) / n; for (let i = 0; i <= n; i++) { skull(b, m, at(i), v, k * 0.95); if (i < n) branch(b, m, at(i) + 0.26, at(i + 1) - 0.26, v, k) }
    if (near(b) && s !== 'b') { const N = s === 'f' ? 12 : 20; for (let i = 0; i < N; i++) { const u = -l + ((i + 0.5) * 2 * l) / N; const p = (x, y, e) => m(u + x, D.top + B.high * y, e); b.quad(p(-0.11, 0.7, 0.05), p(0.11, 0.7, 0.05), p(0.11, 0.8, 0.46), p(-0.11, 0.8, 0.46), IVORY, 0.8, 0.8, 1, 1) } } } // brackets under the cornice
  pane(b, under(0, D.top + 0.01, 0), -B.x, B.x, B.back, B.front, 0, dim(SUN, 0.95))
  T.roof(b, { ...o, stone: MARBLE, trim: IVORY, line: GILT, field: LAPIS, cols: 8, rows: 2, teeth: 0, eaves: false }); T.eaveLeaves(b, o, { color: LEAF2, gap: 2.2, w: 0.44, h: 0.46 })
  b.at(0, D.ridge - 0.3, B.front + 0.14, () => { b.box(0, 0, 0, 1.25, 0.62, 1.02, IVORY, 'fblrt'); b.at(0, 0.62, 0, () => tripod(b), 0, 1.75) })
  for (const s of SIDES) b.at(s * (B.x + 0.05), D.eave + 0.12, B.front, () => lyre(b), 0, 1.15)
  if (b.level) b.at(0, D.eave + 0.72, B.back - 0.1, () => { for (let i = 0; i < 10; i++) { const a = (i * tau) / 10, u = sin(a) * 0.42, v = cos(a) * 0.42; poly(b, [[u - 0.15, v], [u, v - 0.15], [u + 0.15, v], [u, v + 0.15]], 0, i % 2 ? GILT : LEAF2) } }, pi)
}
// ------------------------------------------------------------------------------------------------ Greeks and Amazons
// One fighter in high relief, 1 tall when upright, looking to +x, the wall behind at z = 0. Greeks: crested helmet, round shield. Amazons: soft pointed cap, long patterned sleeves, crescent shield.
const POSES = {
  lunge: { hip: [0, 0.47], chest: [0.07, 0.78], head: [0.12, 0.93], legs: [[[0.22, 0.32], [0.26, 0.02]], [[-0.16, 0.27], [-0.36, 0.02]]], arm: [[-0.17, 0.86], [-0.06, 1.0]], shield: [0.31, 0.68], spear: [[-0.42, 1.04], [0.52, 0.86]] },
  back: { hip: [-0.04, 0.46], chest: [-0.13, 0.76], head: [-0.13, 0.92], legs: [[[0.17, 0.3], [0.32, 0.02]], [[-0.14, 0.24], [-0.24, 0.02]]], arm: [[-0.28, 0.9], [-0.2, 1.08]], shield: [0.16, 0.7], spear: [[-0.4, 1.18], [0.36, 0.94]] },
  kneel: { hip: [0, 0.3], chest: [0.05, 0.6], head: [0.08, 0.76], legs: [[[0.24, 0.3], [0.24, 0.02]], [[-0.1, 0.06], [-0.36, 0.05]]], arm: [[-0.14, 0.7], [-0.02, 0.84]], shield: [0.3, 0.56], spear: [[-0.32, 0.8], [0.5, 0.78]] },
}
function fighter(b, pose, { amazon = false, dress = IVORY, sleeve = null, flesh = MARBLE, metal = GILT, shield = 0xa83c30 } = {}) {
  const q = POSES[pose], z = 0.17, V = ([x, y], e = 0) => [x, y, z + e]
  if (!b.level) { const [hx, hy] = q.hip; b.quad([hx - 0.26, 0, z], [hx + 0.26, 0, z], [q.chest[0] + 0.13, q.chest[1], z], [q.chest[0] - 0.13, q.chest[1], z], dress); const [x, y] = q.head; b.quad([x - 0.08, y - 0.12, z], [x + 0.08, y - 0.12, z], [x + 0.06, y + 0.1, z], [x - 0.06, y + 0.1, z], metal); const [a, e] = q.shield; b.quad([a - 0.17, e, z + 0.1], [a, e - 0.17, z + 0.1], [a + 0.17, e, z + 0.1], [a, e + 0.17, z + 0.1], shield); return }
  const cloth = sleeve || flesh
  q.legs.forEach(([knee, foot], i) => { const e = i ? -0.05 : 0.06; b.limb(V(q.hip, e), V(knee, e), 0.075, 0.055, cloth, 4, false); b.limb(V(knee, e), V(foot, e), 0.055, 0.035, cloth, 4, false); b.box(foot[0] + 0.03, 0, z + e, 0.14, 0.045, 0.07, amazon ? BRONZE : flesh, 'ft') })
  b.limb([q.hip[0], q.hip[1] - 0.14, z], V(q.hip, 0), 0.19, 0.11, dress, 6, false); b.limb(V(q.hip), V(q.chest), 0.11, 0.135, dress, 6, false); b.limb(V(q.hip, 0.01), [q.hip[0], q.hip[1] + 0.045, z + 0.01], 0.122, 0.122, metal, 6, false)
  const [x, y] = q.head; b.blob(x, y, z + 0.02, 0.062, 0.078, 0.065, flesh, 5)
  if (amazon) b.at(x, y + 0.015, z + 0.015, () => b.lathe([[0.076, -0.03], [0.07, 0.04], [0.02, 0.13]], 5, metal), 0, 1, 0, 0.12); else { b.at(x, y + 0.01, z + 0.015, () => b.lathe([[0.088, -0.02], [0.078, 0.055], [0, 0.11]], 5, metal)); b.both(() => poly(b, [[x - 0.13, y - 0.02], [x - 0.05, y + 0.07], [x + 0.07, y + 0.1], [x + 0.02, y + 0.17], [x - 0.12, y + 0.12]], z + 0.02, 0xa83c30)) }
  const sh = [q.chest[0] - 0.08, q.chest[1] - 0.01]; b.limb(V(sh, 0.05), V(q.arm[0], 0.08), 0.045, 0.036, cloth, 4, false); b.limb(V(q.arm[0], 0.08), V(q.arm[1], 0.09), 0.036, 0.028, cloth, 4, false); b.limb(V(q.spear[0], 0.1), V(q.spear[1], 0.1), 0.013, 0.013, GILT, 3, false)
  const [u, w] = q.shield; b.limb(V([q.chest[0] + 0.08, q.chest[1] - 0.03], 0.02), V(q.shield, 0.06), 0.04, 0.03, cloth, 4, false)
  if (amazon) b.both(() => { const n = 5, A = (i) => 0.5 + (i * (tau - 1.7)) / n + 0.35, O = (i, r) => [u + cos(A(i) + 1.2) * r, w + sin(A(i) + 1.2) * r, z + 0.14]; for (let i = 0; i < n; i++) b.quad(O(i, 0.05), O(i, 0.17), O(i + 1, 0.17), O(i + 1, 0.05), i % 2 ? shield : dim(shield, 1.2)) })
  else b.at(u, w, z + 0.1, () => b.lathe([[0.18, 0], [0.15, 0.035], [0, 0.07]], 8, [metal, shield]), 0.35, 1, pi / 2)
}
function rider(b, dress, coat, cap) { // an Amazon on a rearing horse, looking to +x; 1 to the horse's shoulder
  if (!b.level) { poly(b, [[-0.6, 0.3], [-0.35, 0.05], [0.5, 0.75], [0.75, 1.25], [0.4, 1.15], [-0.5, 0.8]], 0.2, coat); poly(b, [[-0.2, 0.85], [0.15, 0.95], [0.08, 1.45], [-0.12, 1.45]], 0.24, dress); return }
  const L = b.level; b.level = 1
  b.at(-0.1, 0.02, 0.28, () => { K.horse(b, { coat, mane: dim(coat, 0.7), lift: 1, cloth: null }); b.at(0, 0.5, -0.02, () => K.rider(b, { metal: dress, cloak: cap, flesh: MARBLE, hair: cap, dress: 'toga', arm: 'up' })) }, pi / 2, 1, -0.42)
  b.level = L
  b.limb([-0.55, 1.62, 0.5], [0.85, 1.12, 0.5], 0.018, 0.018, GILT, 3, false)
}
function relief(b) {
  const at = (x, k, fn, flip = false, y = 0.02) => b.at(x, D.eave + y, B.front + 0.05, fn, 0, [flip ? -k : k, k, k]), F = (pose, o) => () => fighter(b, pose, o)
  // Athena in the middle, still, with her spear and shield
  at(0, 1.9, () => { if (!b.level) { poly(b, [[-0.17, 0], [0.17, 0], [0.12, 0.8], [-0.12, 0.8]], 0.25, IVORY); poly(b, [[-0.08, 0.8], [0.08, 0.8], [0.05, 1.03], [-0.05, 1.03]], 0.25, GILT); return }
    b.at(0, 0, 0.2, () => { K.figure(b, 'lady', { stone: MARBLE, robe: IVORY, cloak: 0xa83c30, spear: true, fine: 0.5 }); b.at(0, 0.965, 0, () => b.lathe([[0.068, -0.03], [0.05, 0.05], [0, 0.07]], 6, GILT)); b.box(0, 0.99, -0.02, 0.025, 0.13, 0.14, 0xa83c30, 'flrt'); b.limb([-0.25, 0, 0.12], [-0.25, 1.02, 0.12], 0.014, 0.012, GILT, 3, false); b.at(0.24, 0.3, 0.14, () => b.lathe([[0.17, 0], [0.13, 0.03], [0, 0.06]], 9, [GILT, LAPIS, GILT]), 0.2, 1, pi / 2) }) })
  // Hercules (lion skin) against Hippolyta on the left, Theseus on the right with Victory flying above him
  at(-0.88, 1.52, F('lunge', { dress: 0xc98a3c, metal: 0xd9983c, shield: 0x8a3a2e }), true); at(-1.85, 1.28, F('back', { amazon: true, dress: 0xd9583a, sleeve: SUN, metal: GILT, shield: GILT }))
  at(1.0, 1.48, F('lunge', { dress: IVORY, shield: 0xa83c30 })); at(1.92, 1.26, F('back', { amazon: true, dress: 0x4f9a8a, sleeve: SUN, metal: 0x4f9a8a, shield: 0xe8e0c8 }), true)
  if (b.level) at(0.6, 0.56, () => b.at(0, 0, 0.72, () => { K.figure(b, 'lady', { stone: MARBLE, robe: IVORY, cloak: SUN, spear: false, fine: 0.5 }); for (const s of SIDES) b.both(() => b.quad([s * 0.06, 0.66, -0.06], [s * 0.5, 0.86, -0.08], [s * 0.56, 1.12, -0.08], [s * 0.08, 0.86, -0.06], GILT)) }, 0, 1, 0, 0.25), false, 1.14)
  // two mounted Amazons ride in from the sides
  at(-2.72, 0.64, () => rider(b, 0x4f9a8a, 0x7a4630, 0xd9583a)); at(2.76, 0.64, () => rider(b, 0xd9583a, 0x5f4a4a, 0x4f9a8a), true)
  // a kneeling Greek, a kneeling Amazon, and in the corners the fallen: the one on the left has an arrow in his side
  at(-3.5, 0.68, F('kneel', { shield: 0x3f6f86 })); at(3.52, 0.68, F('kneel', { amazon: true, dress: SUN, sleeve: 0xd9583a, metal: 0xd9583a, shield: GILT }), true)
  for (const s of SIDES) at(s * 4.15, 0.68, () => { if (!b.level) return poly(b, [[-0.6, 0], [0.45, 0], [0.45, 0.32], [-0.5, 0.12]], 0.2, s < 0 ? MARBLE : 0x4f9a8a)
    b.limb([0.4, 0.16, 0.2], [0.02, 0.1, 0.2], 0.12, 0.1, s < 0 ? IVORY : 0x4f9a8a, 6); b.limb([0.02, 0.1, 0.2], [-0.3, 0.14, 0.22], 0.07, 0.05, s < 0 ? MARBLE : SUN, 4, false); b.limb([-0.3, 0.14, 0.22], [-0.62, 0.04, 0.2], 0.05, 0.03, s < 0 ? MARBLE : SUN, 4, false); b.limb([0.36, 0.16, 0.26], [0.52, 0.03, 0.34], 0.04, 0.03, MARBLE, 4, false); b.blob(0.52, 0.27, 0.2, 0.07, 0.08, 0.07, MARBLE, 5); if (s < 0) b.limb([0.16, 0.14, 0.26], [0.3, 0.46, 0.34], 0.013, 0.013, GILT, 3, false) }, s > 0)
}
// ------------------------------------------------------------------------------------------------ people
function people(b) {
  const put = ([x, z, yaw, y], fn) => b.at(x, y, z, fn, yaw)
  put(folk.sick, () => { K.person(b, { tunic: 0xd9a24e, hair: 0x8f8478 }); if (!b.level) return // a crutch under his arm, a bandaged leg
    b.limb([-0.62, 0.02, 0.1], [-0.42, 1.3, 0.02], 0.035, 0.035, C.wood, 4, false); b.limb([-0.56, 1.32, 0.02], [-0.26, 1.32, 0.02], 0.04, 0.04, C.wood, 4); b.limb([0.165, 0.5, 0.01], [0.17, 0.14, 0.02], 0.115, 0.1, IVORY, 6, false) })
  put(folk.helper, () => K.person(b, { long: true, tunic: 0x6f9a8a, cloak: 0xb5573c, bun: true, carry: () => { b.lathe([[0.1, 0], [0.2, 0.06], [0.22, 0.13], [0, 0.1]], 7, C.brick); if (near(b)) for (let i = 0; i < 4; i++) b.at(0, 0.1, 0, () => b.tri([-0.05, 0, 0.02], [0.05, 0, 0.02], [0, 0.24, 0.13], LEAF2), i * 1.6) } }))
}
export default {
  id: 'apollo', kind: 'grand', name: 'Temple of Apollo Medicus', sub: 'Beside the Theatre of Marcellus, as Gaius Sosius rebuilt it about 34 to 25 BC',
  notes: [
    { kind: 'known', text: 'In 49 BC an older temple stood here, vowed in a plague in 433 BC. We show the one Gaius Sosius began after 34 BC. Three of its columns still stand.' },
    { kind: 'known', text: 'No steps in front? You went up by two small stairs, one on each side of the porch. The theatre stands so close that there was probably no room for more.' },
    { kind: 'likely', text: 'The gable’s Greeks and Amazons were already some 400 years old: Greek work, brought to Rome. Athena, Victory, Hercules and Theseus were among them. How they stood is worked out from fragments.' },
    { kind: 'known', text: 'Laurel was Apollo’s plant. Look for it in the capitals and along the frieze, between the ox skulls.' },
    { kind: 'known', text: 'Look closely at the columns: a wide groove, a narrow groove, and so on all the way round.' },
    { kind: 'likely', text: 'Sosius backed Mark Antony and lost. Augustus made peace with him, and work on the temple went on. Who paid for the end of it isn’t certain.' },
    { kind: 'guessed', text: 'The colours, the golden tripod and lyres, the laurel trees, the gates and the exact places of the fighters in the gable. The sick man on the stairs is our idea too.' },
  ],
  pieces: {
    temple: { w: D.w, d: D.d, h: 11, versions: ['near', 'far'], cell: 0.3, reach: 8, draw: temple },
    roof: { versions: ['near', 'far'], cell: 0.3, reach: 8, draw: roof },
    relief: { versions: ['near', 'far'], cell: 0.12, reach: 4, draw: relief },
    people: { versions: ['near', 'far'], cell: 0.16, reach: 5, draw: people },
  },
}
