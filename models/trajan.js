// The Forum of Trajan without its basilica, finished, about AD 117. Outside: `square` (paving, the emperor on horseback), `walks` (both walks and the half-round courts from outside), `front` (the bent wall, the six horses,
// the hall behind) and `edge` (yard, entrance court from outside, old fountain, booths). Seen from within: `courts` and `vestibule`. All measures come from D in gallery/plan/trajan.js.
import { brazier } from '../kit/kit.js'
import { C, P, dim, mix, awning, walls as houseWalls } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, colZ, giants, midCols, wingCols, wing, bendAt, before, honours, courtCols, blocks, fires, drum } from '../gallery/plan/trajan.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, tan, abs, hypot, max, min, round, asin } = Math
const { STONE: S, range, faceTo, arcIn, arcOut, under, on, pane, skin, lamp, bar, column, orderOf, figure } = K
const F = D.floor, TOP = F + D.order, BEAM = TOP + D.beam, ATTIC = BEAM + D.attic, TOP2 = F + D.order2, BEAM2 = TOP2 + D.beam2, SIDES = [1, -1], R = D.round, NI = D.niche, CO = D.court
const ORDER = orderOf(D.order, 0.345), GIANT = orderOf(D.order2, D.r2)
const PURPLE = 0x8d5876, VIOLET = 0xc9a7b8, PAVO = 0xf8f1ea, HEART = 0xb795ab, GREEN = 0x9db58a, ROSE = 0xd98f7c, TERRACE = 0xb9775a, BRONZE = [0x5f8f7f, 0x6b9a86, 0x557f73, 0x739f8a], SLATE = [[1.08, 1.03, 0.84], [0.98, 0.93, 0.76], [0.92, 0.88, 0.74], [1.03, 0.98, 0.78]], BRZ = 0x9f8549, BRZ2 = 0x7a6a42, BASALT = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58], OUTER = 0xc3ab82, GILT = S.gilt, GOLD2 = dim(S.gilt, 0.82)
const near = (b) => b.level === 2
const giant = (b, shaft) => { if (b.level) return column(b, { ...GIANT, shaft, sides: 8 }); b.box(0, 0, 0, 0.9, D.order2 - 1.1, 0.9, shaft, 'fblr'); b.box(0, D.order2 - 1.1, 0, 1.45, 1.1, 1.45, S.luna, 'fblr') }
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1]) // both sides are drawn as the north-east one (+x)
// A column of the walks: nearly white, shallow flutes, so that only the veins are purple.
const whiteColumn = (b) => {
  const { h, r, base, cap } = ORDER, t = r * 0.87, y = base * 0.32, N = 16, c = b.jit([1.04, 0.97, 0.9], 0.03)
  b.box(0, 0, 0, r * 2.72, y, r * 2.72, S.luna, 'fblrt'); b.lathe([[r * 1.32, y, 0.8], [r * 1.3, y + (base - y) * 0.45], [r * 1.02, base, 0.85]], 8, S.luna)
  const P = (i, q, yy) => { const a = (i * tau) / N, k = i % 2 ? q * 0.93 : q; return [sin(a) * k, yy, cos(a) * k] }, k = (i) => (i % 2 ? 0.84 : 1)
  for (let i = 0; i < N; i++) b.quad(P(i, r, base), P(i + 1, r, base), P(i + 1, t, h - cap), P(i, t, h - cap), c, k(i), k(i + 1), k(i + 1), k(i))
  b.at(0, h - cap, 0, () => K.capital(b, t, cap, S.luna, S.luna, false, true))
}
// Paving stones with shared, slightly crooked corners: no two overlap.
const cobbles = (b, x0, x1, z0, z1, y, size = 1.2) => {
  const n = round((x1 - x0) / size), m = round((z1 - z0) / size), w = (x1 - x0) / n, d = (z1 - z0) / m
  const G = range(n + 1).map((i) => range(m + 1).map((j) => [x0 + i * w + (i && i < n ? (b.rand() - 0.5) * 0.3 : 0), z0 + j * d + (j && j < m ? (b.rand() - 0.5) * 0.3 : 0)]))
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [G[i][j + 1], G[i + 1][j + 1], G[i + 1][j], G[i][j]], cx = q.reduce((s, p) => s + p[0], 0) / 4, cz = q.reduce((s, p) => s + p[1], 0) / 4; b.quad(...q.map(([a, c]) => [cx + (a - cx) * 0.94, y, cz + (c - cz) * 0.94]), b.jit(BASALT[(i * 3 + j) & 3], 0.06)) }
}
// Arms taken in the war, on a post: conical helmet, breastplate with a kilt, an oval and a round shield, crossed spears. 1 tall, looks +z.
const armsPost = (b, { metal = S.luna, gold = GILT, cloth = VIOLET, shield = S.ivory } = {}) => {
  b.box(0, 0, -0.02, 0.04, 0.34, 0.04, C.wood, 'flr')
  for (const s of [-1, 1]) { b.limb([s * 0.3, 0.02, -0.01], [-s * 0.3, 0.98, -0.01], 0.014, 0.012, C.wood, 3, false); b.at(-s * 0.3, 0.96, -0.01, () => b.lathe([[0.035, 0], [0, 0.1]], 3, gold)) }
  for (let i = 0; i < 5; i++) { const a = -1.4 + i * 0.56, q = (t, v, k) => [sin(t) * 0.15 * k, v, cos(t) * 0.1 * k]; b.quad(q(a + 0.04, 0.25, 1.15), q(a + 0.52, 0.25, 1.15), q(a + 0.52, 0.42, 0.92), q(a + 0.04, 0.42, 0.92), i % 2 ? cloth : dim(cloth, 0.78)) }
  b.at(0, 0, 0, () => b.lathe([[0.14, 0.39, 0.7], [0.12, 0.46], [0.175, 0.62], [0.17, 0.7], [0.07, 0.76]], 8, [gold, metal, metal, metal], -1.6, 1.6), 0, [1, 1, 0.68])
  for (const s of [-1, 1]) { b.at(s * 0.065, 0.62, 0.108, () => b.lathe([[0.055, 0], [0, 0.03]], 5, dim(metal, 0.93)), 0, 1, pi / 2); b.at(s * 0.17, 0.69, 0, () => b.lathe([[0.06, -0.07], [0.05, 0.02], [0, 0.05]], 5, gold)) }
  b.lathe([[0.115, 0.82, 0.8], [0.1, 0.85], [0.085, 0.95], [0, 1.06]], 8, [gold, metal, metal]); for (const s of [-1, 1]) b.both(() => b.quad([s * 0.1, 0.83, 0.03], [s * 0.07, 0.83, 0.09], [s * 0.05, 0.75, 0.08], [s * 0.09, 0.76, 0.03], metal))
  b.at(-0.27, 0.42, 0.07, () => b.lathe([[0.13, 0], [0.105, 0.02], [0, 0.05]], 8, [gold, shield]), -0.2, [1, 1, 1.55], pi / 2); b.at(0.27, 0.42, 0.07, () => { b.lathe([[0.155, 0], [0.125, 0.02], [0, 0.05]], 8, [gold, cloth]); b.lathe([[0.04, 0.03], [0, 0.08]], 5, gold) }, 0.2, 1, pi / 2)
}
const flat = (b, pts, y, color) => { for (let i = 1; i < pts.length - 1; i++) b.tri([pts[0][0], y, pts[0][1]], [pts[i][0], y, pts[i][1]], [pts[i + 1][0], y, pts[i + 1][1]], color) } // a floor; corners run left to right as seen from +z, then back
const lineZ = (d, x) => { const [cx, cz] = bendAt(d); return abs(x) <= cx ? cz : cz - (abs(x) - cx) * tan(D.bend) } // the bent wall's line, d in front of its face
// Purple veins on a shaft: thin slanting strips on the side that looks along yaw.
const veins = (b, h, r, yaw, n = 4) => { if (near(b)) b.at(0, 0, 0, () => { for (let i = 0; i < n; i++) { const y = h * (0.14 + (0.62 * (i + b.rand() * 0.6)) / n), a = -0.9 + b.rand() * 1.5, k = 0.35 + b.rand() * 0.45, q = r * 1.015, P = (t, v) => [sin(t) * q, v, cos(t) * q], w = 0.1 + b.rand() * 0.1; b.quad(P(a, y), P(a + k, y + 0.5), P(a + k, y + 0.5 + w), P(a, y + w), mix(PAVO, PURPLE, 0.75)) } }, yaw) }

// ------------------------------------------------------------------------------------------------------------ horses and riders in gilt bronze
// A horse 1 high at the shoulder, looking +z. lift: which foreleg is raised.
function horse(b, { lift = 1, g = GILT, fine = 1, mane = GOLD2 } = {}) {
  const d = dim(g, 0.84), m = fine > 1 ? 7 : 4
  if (!b.level && fine < 0) { b.box(0, 0.52, -0.05, 0.38, 0.46, 1.15, g, 'lrt'); b.box(0, 0.85, 0.62, 0.2, 0.62, 0.36, g, 'lrt'); for (const u of [0.4, -0.5]) b.both(() => b.quad([0, 0, u - 0.09], [0, 0, u + 0.09], [0, 0.55, u + 0.12], [0, 0.55, u - 0.12], d)); return }
  if (!b.level) { b.box(0, 0.5, -0.05, 0.4, 0.5, 1.15, g); b.box(0, 0.8, 0.62, 0.24, 0.6, 0.34, g); b.box(0, 0, 0.4, 0.3, 0.5, 0.14, d, 'fblr'); b.box(0, 0, -0.5, 0.3, 0.5, 0.14, d, 'fblr'); return }
  // body, neck and head in one skin: [top y, z, bottom y, z, half width] from tail to muzzle
  const all = [[0.84, -0.7, 0.7, -0.68, 0.05], [0.98, -0.6, 0.58, -0.56, 0.18], [1.03, -0.4, 0.5, -0.38, 0.245], [0.96, -0.08, 0.47, -0.08, 0.235], [1.0, 0.2, 0.45, 0.22, 0.235], [1.13, 0.34, 0.5, 0.52, 0.215], [1.33, 0.44, 0.76, 0.68, 0.155], [1.49, 0.58, 1.02, 0.74, 0.115], [1.55, 0.74, 1.1, 0.8, 0.1], [1.49, 0.86, 1.04, 0.84, 0.105], [1.3, 0.98, 1.0, 0.9, 0.078], [1.1, 1.07, 0.9, 0.99, 0.062]], secs = fine < 0 ? all.filter((q, i) => ![0, 3, 6, 9].includes(i)) : all, N = fine > 1 ? 10 : fine < 0 ? 5 : 7
  const ring = ([ty, tz, by, bz, w]) => range(N).map((k) => { const a = (k * tau) / N, c = (1 + cos(a)) / 2; return [sin(a) * w, by + (ty - by) * c, bz + (tz - bz) * c] }), R2 = secs.map(ring)
  for (let q = 0; q < R2.length - 1; q++) for (let k = 0; k < N; k++) { const e = (k + 1) % N; b.quad(R2[q][k], R2[q + 1][k], R2[q + 1][e], R2[q][e], g) }
  for (let k = 1; k < N - 1; k++) { b.tri(R2[0][0], R2[0][k], R2[0][k + 1], g); const l = R2.at(-1); b.tri(l[0], l[k + 1], l[k], d) }
  if (fine > 1) { // cloth and straps follow the body: a strip between two cuts through it, a little thicker than the horse
    const cutAt = (q, e) => { const i = Math.floor(q), f = q - i, s = all[i].map((v, k) => v + (all[i + 1][k] - v) * f); return ring([s[0] + e, s[1], s[2] - e, s[3], s[4] + e]) }
    const strip = (q0, q1, e, col, ks = range(N), bits = 1) => { const lo = ks[0], hi = ks.at(-1) + 1, open = ks.length < N, cuts = [[q0, -0.004], [q0, e], ...range(bits).map((i) => [q0 + ((q1 - q0) * (i + 1)) / bits, e]), [q1, -0.004]].map(([q, h]) => { const O = cutAt(q, h), I = cutAt(q, -0.004); return (k) => (open && (k === lo || k === hi) ? I : O)[(k + N) % N] }); for (let j = 0; j < cuts.length - 1; j++) for (const k of ks) b.quad(cuts[j](k), cuts[j + 1](k), cuts[j + 1](k + 1), cuts[j](k + 1), col) }
    strip(2.3, 3.95, 0.014, 0x9a4a2a, range(6).map((i) => i - 3), 2); strip(2.22, 2.34, 0.02, GILT, range(6).map((i) => i - 3)); strip(3.93, 4.05, 0.02, GILT, range(6).map((i) => i - 3))
    strip(3.45, 3.6, 0.02, C.wine); strip(4.62, 4.8, 0.012, C.wine)
  }
  const crest = [[0.98, 0.16], [1.13, 0.34], [1.33, 0.44], [1.49, 0.58], [1.55, 0.72]]
  b.both(() => { for (let i = 0; i < 4; i++) { const [y, z] = crest[i], [Y, Z] = crest[i + 1], h = (k) => [0, 0.05, 0.08, 0.08, 0.05][k]; b.quad([0, y - 0.03, z], [0, Y - 0.03, Z], [0, Y + h(i + 1), Z - h(i + 1) * 0.9], [0, y + h(i), z - h(i) * 0.9], mane) } })
  if (fine < 0) { // for the roof line: about 150 triangles
    b.limb([0, 0.92, -0.64], [0, 0.22, -0.82], 0.07, 0.05, mane, 3, false)
    for (const s of [-1, 1]) { const up = s === lift, z = up ? -0.06 : 0.1; if (up) { b.limb([s * 0.13, 0.66, 0.4], [s * 0.13, 0.52, 0.78], 0.1, 0.055, g, 3, false); b.limb([s * 0.13, 0.54, 0.76], [s * 0.13, 0.2, 0.68], 0.055, 0.05, g, 3) } else b.limb([s * 0.13, 0.7, 0.36], [s * 0.13, 0, 0.4], 0.1, 0.05, g, 3, false); b.limb([s * 0.12, 0.76, -0.42], [s * 0.13, 0.36, -0.56 + z], 0.15, 0.05, g, 3, false); b.limb([s * 0.13, 0.38, -0.56 + z], [s * 0.13, 0, -0.48 + z], 0.05, 0.055, g, 3, false) }
    return
  }
  for (const s of [-1, 1]) {
    b.limb([s * 0.055, 1.5, 0.75], [s * 0.07, 1.63, 0.73], 0.038, 0.005, g, 3)
    if (fine > 1) { b.at(s * 0.094, 1.335, 0.885, () => b.blob(0, 0, 0, 0.01, 0.022, 0.026, C.dark, 6)); b.at(s * 0.03, 1.03, 1.041, () => b.blob(0, 0, 0, 0.009, 0.014, 0.004, C.dark, 5), 0, 1, -0.38); b.limb([s * 0.108, 1.44, 0.8], [s * 0.07, 1.04, 0.95], 0.014, 0.014, d, 3, false); b.limb([s * 0.075, 1.05, 0.95], [s * 0.17, 1.2, 0.42], 0.012, 0.012, C.wine, 3, false); b.limb([s * 0.17, 1.2, 0.42], [s * 0.1, 1.17, 0.02], 0.012, 0.012, C.wine, 3, false) }
    const up = s === lift
    if (up) { b.limb([s * 0.13, 0.7, 0.44], [s * 0.13, 0.56, 0.76], 0.09, 0.058, g, m); b.limb([s * 0.13, 0.57, 0.75], [s * 0.13, 0.3, 0.66], 0.055, 0.036, g, m, false); b.limb([s * 0.13, 0.31, 0.66], [s * 0.13, 0.2, 0.7], 0.045, 0.06, d, m) }
    else { b.limb([s * 0.13, 0.7, 0.42], [s * 0.13, 0.36, 0.44], 0.09, 0.054, g, m); b.limb([s * 0.13, 0.37, 0.44], [s * 0.13, 0.09, 0.42], 0.052, 0.036, g, m, false); b.limb([s * 0.13, 0.1, 0.42], [s * 0.13, 0, 0.46], 0.046, 0.066, d, m) }
    const z = up ? -0.06 : 0.08 // the hind leg on the other side steps forward
    b.limb([s * 0.12, 0.76, -0.44], [s * 0.13, 0.46, -0.46 + z], 0.14, 0.075, g, m, false); b.limb([s * 0.13, 0.47, -0.45 + z], [s * 0.13, 0.33, -0.6 + z], 0.075, 0.045, g, m, false); b.limb([s * 0.13, 0.34, -0.6 + z], [s * 0.13, 0.09, -0.54 + z], 0.045, 0.036, g, m, false); b.limb([s * 0.13, 0.1, -0.54 + z], [s * 0.13, 0, -0.5 + z], 0.046, 0.066, d, m)
  }
  b.limb([0, 0.88, -0.62], [0, 0.66, -0.8], 0.06, 0.07, mane, m, false); b.limb([0, 0.67, -0.8], [0, 0.2, -0.78], 0.07, 0.02, mane, m, false)
}
function rider(b) { // the emperor, about 7 m from hoof to crest; the horse is 3.75 at the shoulder. Dark bronze, so that he stands out against the yellow columns. Looks +z
  const k = 3.75, H = BRZ, g = 0xb8935a, d = 0x8e6c3a, skinC = 0xc4a068, joint = (x, y, z, r, c) => b.blob(x, y, z, r, r, r, c, 7)
  if (!b.level) { // a true outline for little: neck, head, a raised foreleg, tail, cloak
    const box = (x, y, z, w, h, l, c, rx = 0, f = 'fblrt') => b.at(x, y, z, () => b.box(0, 0, 0, w, h, l, c, f), 0, 1, rx)
    box(0, 1.95, -0.2, 1.65, 1.8, 4.1, H, 0, 'fblrtd'); box(0, 2.9, 1.25, 0.75, 2.7, 1.05, H, 0.45, 'fblr'); box(0, 5.05, 2.85, 0.6, 0.7, 1.45, H, 0.6, 'fblrtd'); box(0, 5.6, 2.35, 0.5, 0.5, 0.2, H, 0.1, 'fblrt'); box(0, 1.2, -2.35, 0.4, 2.0, 0.4, BRZ2, 0, 'blr')
    for (const [x, z] of [[-0.5, 1.5], [0.5, -1.5], [-0.5, -2.0]]) box(x, 0, z, 0.42, 2.1, 0.5, BRZ2, 0, 'fblr'); box(0.5, 1.9, 2.3, 0.42, 0.5, 1.5, BRZ2, 0, 'fblrtd'); box(0.5, 0.9, 2.8, 0.36, 1.1, 0.4, BRZ2, 0, 'fblr')
    b.lathe([[0.85, 3.5], [0.62, 4.7], [0.75, 5.3], [0.2, 5.75]], 4, [C.wine, g, g], 0, tau, pi / 4); b.box(0, 5.7, 0, 0.6, 0.85, 0.65, skinC, 'fblrt'); b.both(() => b.quad([-0.7, 5.4, -0.4], [0.7, 5.4, -0.4], [1.2, 3.0, -1.9], [-1.2, 3.0, -1.9], 0x9a3a2c)); b.limb([-1.45, 0.9, 1.55], [-1.5, 7.0, 0.8], 0.07, 0.07, d, 3, false); b.box(1.35, 4.2, 1.1, 0.35, 1.3, 0.35, GILT, 'fblrt')
    return
  }
  b.at(0, 0, 0, () => horse(b, { fine: 2, g: H, mane: BRZ2 }), 0, k)
  const M = 1.18; b.at(0, 3.72 * (1 - M), -0.1, () => { // the man, a sixth larger than life beside his horse
    // legs in high boots
    for (const s of [-1, 1]) { b.limb([s * 0.3, 3.8, -0.05], [s * 0.86, 3.3, 0.72], 0.33, 0.23, skinC, 8); joint(s * 0.87, 3.29, 0.74, 0.245, skinC); b.limb([s * 0.88, 3.24, 0.74], [s * 0.93, 2.06, 0.42], 0.235, 0.15, g, 8); b.limb([s * 0.93, 2.1, 0.38], [s * 0.96, 1.96, 0.88], 0.16, 0.1, d, 6) }
    // kilt of leather strips, moulded breastplate
    for (let i = 0; i < 12; i++) { const a = (i * tau) / 12; b.lathe([[0.84, 3.5, 0.7], [0.5, 4.0]], 1, i % 2 ? g : d, a, a + tau / 12) }
    b.at(0, 0, 0, () => { b.lathe([[0.5, 3.95, 0.8], [0.47, 4.2], [0.62, 4.72], [0.6, 5.0], [0.34, 5.22], [0.16, 5.28]], 10, g); b.lathe([[0.53, 3.98], [0.53, 4.12]], 10, d) }, 0, [1, 1, 0.78])
    for (const s of [-1, 1]) b.at(s * 0.2, 4.78, 0.4, () => b.lathe([[0.17, 0], [0, 0.08]], 6, mix(g, S.luna, 0.15)), 0, 1, pi / 2)
    // the cloak, blown back
    const cape = (i, j) => { const u = -1 + i / 2, v = j / 4; return [u * (0.62 + 0.5 * v), 5.16 - 1.55 * v, -0.42 - 1.15 * v * v - 0.45 * v - (i % 2 ? 0.14 : 0) * (0.4 + v)] }
    b.both(() => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.quad(cape(i + 1, j), cape(i, j), cape(i, j + 1), cape(i + 1, j + 1), i % 2 ? 0x9a3a2c : 0xb0452f) })
    b.limb([-0.5, 5.12, 0.2], [0.5, 5.08, 0.3], 0.16, 0.14, 0xa8402e, 6)
    // right arm out to the lance, its point down; left hand forward with a small Victory
    joint(-0.6, 4.99, 0, 0.225, g); b.limb([-0.6, 5.0, 0], [-1.12, 4.46, 0.3], 0.21, 0.16, g, 7); joint(-1.12, 4.47, 0.3, 0.165, skinC); b.limb([-1.12, 4.48, 0.3], [-1.3, 4.95, 0.86], 0.155, 0.1, skinC, 7); b.blob(-1.31, 5.0, 0.92, 0.13, 0.14, 0.13, skinC, 6)
    b.limb([-1.3, 1.95, 1.35], [-1.32, 6.5, 0.72], 0.045, 0.045, d, 5); b.at(-1.3, 1.95, 1.35, () => b.lathe([[0, -0.62], [0.13, -0.25], [0.04, 0]], 4, GILT), 0, 1, -0.14)
    joint(0.6, 4.99, 0, 0.225, g); b.limb([0.6, 5.0, 0], [0.98, 4.4, 0.2], 0.21, 0.16, g, 7); joint(0.98, 4.4, 0.2, 0.165, skinC); b.limb([0.98, 4.4, 0.2], [1.22, 4.36, 0.98], 0.155, 0.1, skinC, 7); b.blob(1.24, 4.38, 1.08, 0.15, 0.08, 0.17, skinC, 6)
    b.blob(1.24, 4.55, 1.1, 0.14, 0.14, 0.14, GILT, 6); b.at(1.24, 4.66, 1.1, () => victory(b), 0, 1.15)
    // head: broad brow, straight fringe
    b.limb([0, 5.2, 0], [0, 5.5, 0.04], 0.19, 0.17, skinC, 7, false)
    b.at(0, 5.8, 0.08, () => { b.blob(0, 0, 0, 0.27, 0.36, 0.31, skinC, 10); b.box(0, -0.06, 0.27, 0.085, 0.16, 0.12, skinC, 'flrd'); for (const s of [-1, 1]) { b.box(s * 0.11, 0.05, 0.255, 0.1, 0.045, 0.05, C.dark, 'f'); b.box(s * 0.11, 0.105, 0.265, 0.13, 0.03, 0.05, d, 'fd'); b.box(s * 0.275, -0.05, 0, 0.05, 0.14, 0.1, skinC, 'flrbt') } b.box(0, -0.175, 0.245, 0.13, 0.025, 0.05, C.dark, 'f'); b.lathe([[0.295, 0.03, 0.8], [0.3, 0.17], [0.2, 0.34], [0, 0.41]], 10, d, 1.15, tau - 1.15); for (let i = -2; i <= 2; i++) b.box(i * 0.1, 0.17, 0.265 - abs(i) * 0.03, 0.095, 0.13, 0.1, i % 2 ? d : dim(d, 0.88), 'flrdt') })
  }, 0, M)
}
function victory(b, g = GILT, k = 1) { // 1 tall, wings up, a wreath held out; k: how far the wings spread (small in a niche)
  figure(b, 'lady', { stone: g, robe: g, cloak: dim(g, 0.85), metal: g, fine: 0 })
  const w = (s, x, y, z) => [s * (0.05 + (x - 0.05) * k), y, -0.08 + (z + 0.08) * k]; for (const s of [-1, 1]) b.both(() => { b.quad(w(s, 0.05, 0.64, -0.08), w(s, 0.22, 0.4, -0.16), w(s, 0.42, 0.9, -0.2), w(s, 0.1, 0.84, -0.08), dim(g, 0.9)); b.tri(w(s, 0.1, 0.84, -0.08), w(s, 0.42, 0.9, -0.2), w(s, 0.34, 1.22, -0.2), g) })
}
const signum = (b, k) => { // a standard on the roof line: an eagle over a red cloth, or discs and a wreath
  const g = GILT
  if (!b.level) { b.both(() => b.quad([-0.05, 0, 0], [0.05, 0, 0], [0.05, 2.7, 0], [-0.05, 2.7, 0], GOLD2)); b.both(() => b.quad([-0.42, 1.15, 0.05], [0.42, 1.15, 0.05], [0.42, 2.1, 0.05], [-0.42, 2.1, 0.05], k ? g : C.red)); return }
  b.box(0, 0, 0, 0.36, 0.14, 0.36, S.ivory, 'fblrt'); b.box(0, 0.1, 0, 0.08, 2.35, 0.08, GOLD2, 'fblr')
  if (k) { for (const y of [1.0, 1.4, 1.8]) for (const f of [0, pi]) b.at(0, y, 0, () => b.at(0, 0, 0.05, () => b.lathe([[0.22, 0], [0, 0.07]], 6, g), 0, 1, pi / 2), f); b.box(0, 2.08, 0, 0.8, 0.09, 0.09, g, 'fblrtd') }
  else { b.box(0, 2.1, 0, 1.0, 0.08, 0.08, g, 'fblrtd'); b.both(() => { b.quad([-0.45, 1.22, 0.07], [0, 1.16, 0.02], [0, 2.1, 0.05], [-0.45, 2.1, 0.05], C.red); b.quad([0, 1.16, 0.02], [0.45, 1.24, 0.08], [0.45, 2.1, 0.05], [0, 2.1, 0.05], dim(C.red, 0.85)) }); for (const f of [0.12, -0.02]) b.both(() => b.quad([-0.45, 1.14, f], [0.45, 1.14, f], [0.45, 1.24, f], [-0.45, 1.24, f], g)) }
  b.at(0, 2.42, 0, () => { b.lathe([[0.02, 0], [0.12, 0.14], [0.05, 0.3]], 4, g); for (const s of [-1, 1]) b.both(() => b.tri([s * 0.05, 0.05, 0], [s * 0.48, 0.42, -0.03], [s * 0.05, 0.27, 0], GOLD2)); b.lathe([[0.05, 0.3], [0.07, 0.36], [0, 0.44]], 4, g) })
}

// ------------------------------------------------------------------------------------------------------------ the square
// Slabs without a bed of their own: the bed lies 4 cm lower, or it would flicker through from high above.
function paved(b, { x0, x1, z0, z1, y, nx, nz, joint: j, keep, color }) { const w = (x1 - x0) / nx, d = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const a = x0 + i * w, c = z0 + k * d; if (keep(a + w / 2, c + d / 2)) K.slab(b, a + j, a + w - j, c + j, c + d - j, y, color(a + w / 2, c + d / 2)) } }
// White marble that people have walked on: cool and grey-veined where nobody goes, warm and dusty along the ways from gate to gate and round the rider. Colour only, one per slab.
const WAYS = [[0, 22, 3.4, 8], [0, 22, -3.4, 8], [3.4, 8, 3.4, -3], [-3.4, 8, -3.4, -3], [3.4, -3, 0, -12], [-3.4, -3, 0, -12], [0, -12, 0, -47], [27, -44, 0, -12], [-27, -44, 0, -12], [27, -44, -27, -44], [0, 22, 27, 6], [0, 22, -27, 6]]
const trodden = (x, z) => { let best = 99; for (const [a, c, p, q] of WAYS) { const u = p - a, v = q - c, t = min(1, max(0, ((x - a) * u + (z - c) * v) / (u * u + v * v))); best = min(best, Math.hypot(x - a - t * u, z - c - t * v)) } return max(0, 1 - best / 3.4) }
const MARBLE = [dim(S.luna, 0.8), dim(S.luna, 0.73), dim(S.ivory, 0.77), mix(dim(S.luna, 0.72), 0xb9b3c4, 0.45), dim(S.ivory, 0.71)], DUSTY = 0xd2b283
const walkedOn = (b) => (x, z) => { const c = MARBLE[Math.floor(b.rand() * MARBLE.length)], cloud = 1 + 0.045 * (sin(x * 0.21 + 1.3) * cos(z * 0.17) + sin(x * 0.09 - z * 0.13)); return b.jit(mix(dim(c, cloud), DUSTY, 0.62 * trodden(x, z)), 0.035) }
function square(b) {
  const L = b.level, x = D.kerb, z0 = -46.85, z1 = 22.4, white = mix(MARBLE[1], DUSTY, 0.12)
  if (near(b)) K.slab(b, -x, x, z0, 17, 0.008, 0xb5a182), K.slab(b, -18, 18, 17, z1, 0.008, 0xb5a182)
  if (near(b)) paved(b, { x0: -x, x1: x, z0, z1, y: 0.05, nx: 50, nz: 34, joint: 0.014, keep: (u, v) => before(u, v) > D.strip - 0.7, color: walkedOn(b) })
  else for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const a = -x + (2 * x * i) / 3, c = z0 + ((z1 - z0) * j) / 4; K.slab(b, a, a + (2 * x) / 3, c, c + (z1 - z0) / 4, 0.03, white) }
  if (near(b)) for (const s of SIDES) { const a = lineZ(D.strip, x) - 0.1; flat(b, [[s > 0 ? 18 : -x, z1], [s > 0 ? x : -18, z1], [s > 0 ? x : -18, a - 1.4], [s > 0 ? 18 : -x, a - 1.4]], 0.012, white) }
  // the emperor
  const q = D.rider
  b.at(0, 0, q.z, () => {
    b.box(0, 0, 0, q.w, 0.3, q.d, S.ivory); b.box(0, 0.3, 0, q.w - 0.3, 0.25, q.d - 0.3, S.luna); b.box(0, 0.55, 0, q.w - 0.6, q.h - 0.85, q.d - 0.6, PAVO, 'fblr'); b.box(0, q.h - 0.3, 0, q.w - 0.15, 0.3, q.d - 0.15, S.ivory, 'fblrtd')
    if (near(b)) {
      b.frame([[0, 0.55], [0.12, 0.55], [0.02, 0.75]], -q.w / 2 + 0.3, q.w / 2 - 0.3, -q.d / 2 + 0.3, q.d / 2 - 0.3, S.luna, 9); b.frame([[0, q.h - 0.5], [0.1, q.h - 0.38], [0.1, q.h - 0.3]], -q.w / 2 + 0.3, q.w / 2 - 0.3, -q.d / 2 + 0.3, q.d / 2 - 0.3, S.luna, 9)
      for (const s of SIDES) for (const u of [-1.3, 1.3]) { const m = faceTo(s * (q.w / 2 - 0.3), 0, (s * pi) / 2); K.framed(b, m, u - 1.1, u + 1.1, 0.95, q.h - 0.65, S.luna, PURPLE, { t: 0.1, h: 0.03 }); on(b, m, u, 1.0, 0.08, () => b.at(0, 0, 0, () => armsPost(b, { metal: S.luna, cloth: 0xa8443a, shield: GREEN }), 0, 1.22)) }
      for (const s of SIDES) K.framed(b, faceTo(0, s * (q.d / 2 - 0.3), s > 0 ? 0 : pi), -1.0, 1.0, 1.1, 2.0, S.gilt, S.luna, { t: 0.07, h: 0.02 })
    }
    b.at(0, q.h, 0.1, () => rider(b), pi)
  })
  if (near(b)) for (const [fx, fz] of fires) { b.at(fx, 0.05, fz, () => brazier(b, 0.95)); lamp(b, fx, 1.9, fz, 6, 0.9) }
  // gilded men of the state beside the steps
  if (L) for (const s of SIDES) honours.forEach((z, i) => b.at(s * 25.2, 0, z, () => { b.box(0, 0, 0, 1.2, 0.22, 1.2, S.ivory); b.box(0, 0.22, 0, 0.94, 1.2, 0.94, PAVO, 'fblr'); b.box(0, 1.42, 0, 1.14, 0.16, 1.14, S.luna, 'fblrtd'); if (near(b)) pane(b, faceTo(0, 0.47), -0.33, 0.33, 0.6, 1.2, 0.02, 0xc9a06c); b.at(0, 1.58, 0, () => figure(b, i % 2 ? 'general' : 'toga', { stone: GILT, robe: GILT, cloak: GOLD2, fine: 0 }), 0, 2.45) }, (-s * pi) / 2))
}

// ------------------------------------------------------------------------------------------------------------ the walks
const HOLES = range(R.bays).map((i) => colZ(R.from + i) + D.bay / 2) // middles of the bays that open on a half-round court
function walk(b, s) {
  const L = b.level, z0 = -46.85, z1 = 19.9, len = z1 - z0, mid = (z0 + z1) / 2, x = D.col, l = len / 2
  // three low steps of yellow marble (one from afar)
  for (let i = 0; i < (L ? 3 : 1); i++) { const X = L ? D.edge - i * D.go : D.kerb, y = L ? F - D.rise * (i + 1) : 0, up = L ? D.rise : F, e = 15.95, n = near(b) ? 9 : 1; for (let k = 0; k < n; k++) { const a = z0 + ((e - z0) * k) / n, c = a + (e - z0) / n, col = b.jit(S.giallo, L ? 0.04 : 0); b.quad([X, y, a], [X, y, c], [X, y + up, c], [X, y + up, a], dim(S.giallo, 0.72)); if (i < 2 && L) b.quad([X - D.go, y, c], [X, y, c], [X, y, a], [X - D.go, y, a], col) } }
  K.slab(b, L ? D.edge : D.kerb, x + 0.7, z0, 15.95, F, S.luna)
  for (const z of range(D.bays).map(colZ)) b.at(x, F, z, () => { if (!L) { b.box(0, 0, 0, 0.62, D.order - 0.75, 0.62, 0xf6ece2, 'fbl'); b.box(0, D.order - 0.75, 0, 0.98, 0.75, 0.98, S.luna, 'fbl'); return } whiteColumn(b); veins(b, D.order, 0.335, -pi / 2, 4) })
  // the short wall by the basilica and the long one beside the bent wall
  const cheek = (a, c, top) => { const m = faceTo(x - 0.4, (a + c) / 2, -pi / 2), o = faceTo(x + 0.4, (a + c) / 2, pi / 2), w = (c - a) / 2; K.veneer(b, m, -w, c > 20 ? 19.72 - (a + c) / 2 : w, [[F - 0.34, F + 0.4, S.ivory, 0.07], [F + 0.4, F + 1.3, VIOLET], [F + 1.3, top, S.luna]], { du: 4 }); pane(b, o, -w, w, 0, top, 0, S.ivory); pane(b, faceTo(x, a, pi), -0.4, 0.4, 0, top, 0, S.ivory); pane(b, faceTo(x, c), -0.4, 0.4, 0, top, 0, S.ivory) }
  cheek(-46.84, -43.35, TOP); cheek(D.cheek, 24.0, TOP); if (near(b)) for (const [z, y] of [[-45.1, -pi / 2], [16.6, -pi / 2]]) b.at(x - 0.4, F, z, () => K.pilaster(b, { w: 0.62, h: D.order, out: 0.16, shaft: PAVO }), y)
  b.box(x, TOP, 21.95, 0.8, ATTIC - TOP, 4.1, S.ivory, 'lrbtf')
  // beam
  const out = faceTo(x - 0.34, mid, -pi / 2), back = faceTo(x + 0.34, mid, pi / 2)
  K.beam(b, out, -l, l, TOP, D.beam, { teeth: 1.42, step: 3 * D.bay, out: 0.4, frieze: S.shade, ends: 'l' })
  if (L) pane(b, under(x, TOP, mid), -0.34, 0.34, -l, l, 0, S.shade); pane(b, back, -l, l, TOP, BEAM, 0, S.ivory)
  // attic: prisoners over the columns, portraits on shields between them
  const w = faceTo(x - 0.14, mid, -pi / 2), at = (z) => z - mid, base = BEAM + 0.42, man = 2.42, cap = base + man + 0.24
  K.veneer(b, w, -l, l, [[BEAM, base, S.ivory, 0.14], [base, cap, [1.0, 0.93, 0.82]]], { du: 2 * D.bay })
  K.run(b, w, -l, l, L ? [[0.02, cap, 0.7], [0.1, cap + 0.12], [0.1, cap + 0.3], [0.32, cap + 0.4, 0.75], [0.36, cap + 0.58], [0.02, ATTIC]] : [[0.02, cap, 0.7], [0.34, cap + 0.45], [0.02, ATTIC]], [S.luna, S.luna, S.ivory, S.luna, S.ivory], { step: 2 * D.bay, ends: 'l' })
  range(D.bays).forEach((i) => {
    const u = at(colZ(i)), v = (i * 5 + (s < 0 ? 2 : 0)) % 7
    on(b, w, u, base + 0.025, 0.26, () => b.at(0, 0, 0, () => K.dacian(b, { cap: v % 2 === 0, left: v % 3 !== 0, turn: [0, 0.35, -0.3, 0.12, -0.12, 0.4, -0.4][v], head: 1.25, tunic: mix(PAVO, PURPLE, [0.16, 0.06, 0.24][v % 3]), cloak: v === 5 ? 0x7c3344 : mix(0x8d5876, PAVO, [0, 0.15, 0.28][v % 3]), hair: mix(S.luna, 0x8a5a3c, 0.62), fine: 0 }), 0, man))
    if (L) on(b, w, u, BEAM, 0, () => { b.box(0, 0, 0.28, 1.04, 0.445, 0.56, S.luna, 'flrt'); b.box(0, cap - BEAM - 0.2, 0.28, 0.98, 0.5, 0.56, S.luna, 'flrd'); b.box(0, cap - BEAM + 0.3, 0.33, 1.16, 0.3, 0.78, S.ivory, 'flrd'); b.box(0, ATTIC - BEAM - 0.02, 0.2, 1.0, 0.16, 0.9, S.ivory, 'fblrt') })
    if (i < D.bays - 1) on(b, w, u + D.bay / 2, (base + cap) / 2, 0.02, () => b.at(0, 0, 0, () => K.portraitShield(b, ['emperor', 'elder', 'lady', 'emperor', 'lady', 'emperor', 'elder'][(i * 3 + (s < 0 ? 4 : 0)) % 7], { fine: 0 }), 0, 0.92))
    // on the roof line, as Gellius saw them: gilded horses and standards by turns
    b.at(x - 0.34, ATTIC + 0.14, colZ(i), () => (i % 2 ? b.at(0, 0, 0, () => signum(b, i % 4 === 1), -pi / 2) : b.at(0, 0, 0, () => horse(b, { lift: i % 4 ? 1 : -1, fine: -1 }), pi, 1.3)))
  })
  pane(b, faceTo(x + 0.55, mid, pi / 2), -l, l, D.lowEave - 0.4, ATTIC, 0, S.ivory); K.slab(b, x - 0.14, x + 0.55, z0, z1, ATTIC, S.luna)
  // the roof of the walk, pale marble tiles, hidden from the square
  const xa = x + 0.52, xb = D.back + 0.02, ya = D.lowEave, yb = 10.4
  K.ribRoof(b, (u, t, h) => [xa + (xb - xa) * t, ya + (yb - ya) * t + h, z0 + (24.0 - z0) * u], 24 - z0, { pitch: 1.6, rows: 2, rib: 0.34, high: 0.16, shades: SLATE })
  // the rear wall above it, and from outside
  const W = faceTo(D.back, 0, -pi / 2), O = faceTo(D.back + D.wall, 0, pi / 2), p0 = R.z - R.r - 0.8, p1 = R.z + R.r + 0.8, e1 = D.end + 0.8, dz = D.side.z, dw = D.side.half, dh = F + D.side.high
  for (const [a, c] of [[z0, p0], [p1, e1]]) {
    skin(b, W, a, c, 10, D.low - 0.3, S.ivory, { du: L ? 6 : 99, dv: 9 }); b.box(D.back + D.wall / 2, D.low - 0.3, (a + c) / 2, D.wall + 0.36, 0.3, c - a, S.travertine, 'fblrtd')
    K.ashlar(b, O, -c, -a, 0, D.low - 0.3, OUTER, { course: 1.55, block: 4.0, holes: a < 0 ? [[-dz - dw, -dz + dw, 0, dh]] : [], vary: 0.06 })
    if (L) skin(b, O, -c, -a, 0, 0.7, S.travertine, { holes: a < 0 ? [[-dz - dw, -dz + dw, 0, dh]] : [], h: 0.07, du: 9 })
  }
  { // side door next to the basilica
    const m = (u, v, h) => O(-dz + u, v + F, h); K.doorway(b, m, dw, D.side.high, D.wall, { sill: S.cipollino, faces: L ? 'fb' : 'f' })
    if (L) { b.box(D.back + D.wall + 0.2, 0, dz, 0.42, D.step, 2 * dw + 0.7, S.travertine, 'fbrt'); K.slab(b, D.back + D.wall - 0.02, D.back + D.wall + 0.06, dz - dw, dz + dw, F, S.cipollino); pane(b, faceTo(D.back + D.wall + 0.03, dz, pi / 2), -dw, dw, 0, F, 0, S.travertine) }
    if (near(b)) for (const e of [-1, 1]) K.torch(b, D.back + D.wall, 3.1, dz + e * (dw + 0.95), pi / 2)
  }
  // end wall: two doors, to the yard on one side, shut on the other
  const E = faceTo((D.col + 0.4 + D.back + D.wall) / 2, e1), ew = (D.back + D.wall - D.col - 0.4) / 2, ex = (D.col + 0.4 + D.back + D.wall) / 2, doors = D.tail.map((c) => [c - ex - D.tailHalf, c - ex + D.tailHalf, 0, F + 4.4])
  if (s < 0 || !L) { K.ashlar(b, E, -ew, ew, 0, D.low - 0.3, OUTER, { course: 1.25, block: 3, holes: L ? doors : [] }); for (const c of D.tail) { const m = (u, v, h) => E(c - ex + u, v + F, h); K.doorway(b, m, D.tailHalf, 4.4, 0.8, { sill: S.cipollino, faces: L ? 'fb' : 'f' }); if (L) b.box(c, 0, e1 + 0.17, 2 * D.tailHalf + 0.3, D.step, 0.36, S.travertine, 'flrt'); if (L) pane(b, faceTo(c, e1 + 0.01), -D.tailHalf, D.tailHalf, 0, F, 0, S.travertine) } if (near(b)) K.torch(b, ex, 3.0, e1, 0) }
  else skin(b, E, -ew, ew, 0, D.low - 0.3, OUTER, { du: 9, dv: 9 })
  b.box(ex, D.low - 0.3, e1 - 0.4, 2 * ew + 0.1, 0.3, 1.16, S.travertine, 'fblrtd'); skin(b, faceTo(ex, D.end, pi), -ew, ew, D.lowEave, D.low - 0.3, S.ivory, { du: 9, dv: 9 })
  court3(b, W)
}
function court3(b, W) { // a half-round court from outside: front with square windows and a gable, round wall, cone of bronze tiles, two stair turrets
  const L = b.level, h = R.r + 0.8, zc = R.z, wins = HOLES.map((z) => [z - 0.72, z + 0.72, 11.35, 12.85])
  skin(b, W, zc - h, zc + h, 10, D.eave - 0.5, S.ivory, { holes: L ? wins : [], du: 3.2, dv: 9 })
  if (L) for (const [a, c, y0, y1] of wins) { pane(b, W, a, c, y0, y1, -0.3, 0x4c3a3c); bar(b, W, a - 0.12, y0 - 0.07, c + 0.12, y0 - 0.07, 0.14, 0.12, S.luna); if (near(b)) { pane(b, W, (a + c) / 2 - 0.04, (a + c) / 2 + 0.04, y0, y1, -0.18, S.bronze); pane(b, W, a, c, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04, -0.2, S.bronze) } }
  else for (const [a, c, y0, y1] of wins.filter((q, i) => i % 2 === 0)) pane(b, W, a, c, y0, y1, 0.05, 0x5b4438)
  if (near(b)) for (const i of range(R.bays + 1)) on(b, W, colZ(R.from + i), 10.4, 0, () => K.pilaster(b, { w: 0.5, h: D.eave - 0.5 - 10.4, out: 0.1, shaft: VIOLET, flutes: 0 }))
  K.run(b, W, zc - h, zc + h, L ? [[0, D.eave - 0.55, 0.7], [0.12, D.eave - 0.4], [0.4, D.eave - 0.24, 0.75], [0.44, D.eave - 0.04], [0, D.eave]] : [[0, D.eave - 0.5], [0.42, D.eave - 0.05], [0, D.eave]], [S.ivory, S.luna, S.luna, S.ivory], { step: 9, ends: 'lr' })
  const rise = D.ridge - D.eave
  b.tri(W(zc - h, D.eave, 0.02), W(zc + h, D.eave, 0.02), W(zc, D.ridge, 0.02), VIOLET)
  for (const e of [-1, 1]) bar(b, W, zc + e * (h + 0.35), D.eave + 0.08, zc, D.ridge + 0.14, 0.42, 0.44, S.luna, -0.1)
  if (L) on(b, W, zc, D.eave + 0.5, 0.05, () => { b.at(0, 1.15, 0, () => K.portraitShield(b, 'emperor'), 0, 1.15); if (near(b)) for (const e of [-1, 1]) for (const [u, sc] of [[2.4, 1.9], [4.4, 1.35]]) b.at(e * u, -0.36, 0.1, () => K.trophy(b, { fine: 0, metal: S.luna, gold: S.gilt, cloth: PURPLE }), 0, sc) })
  // round wall
  const arc = arcOut(R.x, zc, h, pi / 2), U = (pi / 2) * h, n = [10, 18, 26][L], niche = [-NI.half - 0.5, NI.half + 0.5, -1, 7.9], lights = range(11).map((i) => -U + ((i + 0.5) * 2 * U) / 11).map((u) => [u - 0.65, u + 0.65, 11.5, 12.8])
  skin(b, arc, -U, U, 0, D.eave - 0.45, OUTER, { holes: L ? [niche] : [], du: (2 * U) / n, dv: near(b) ? 2.3 : 99, vary: near(b) ? 0.07 : 0 })
  if (near(b)) { skin(b, arc, -U, U, 0, 0.7, S.travertine, { du: 2, dv: 9, h: 0.08 }); skin(b, arc, -U, U, 10.5, 10.85, S.travertine, { du: 2, dv: 9, h: 0.08 }) }
  for (const [a, c, y0, y1] of L ? lights : lights.filter((q, i) => i % 2)) { pane(b, arc, a, c, y0, y1, 0.09, 0x4c3a3c); if (near(b)) { bar(b, arc, a - 0.14, y0 - 0.1, c + 0.14, y0 - 0.1, 0.2, 0.18, S.travertine); bar(b, arc, a - 0.14, y1 + 0.1, c + 0.14, y1 + 0.1, 0.2, 0.18, S.travertine) } }
  K.run(b, arc, -U, U, L ? [[0, D.eave - 0.5, 0.7], [0.2, D.eave - 0.34], [0.5, D.eave - 0.2, 0.75], [0.52, D.eave]] : [[0, D.eave - 0.5], [0.5, D.eave]], S.travertine, { step: (2 * U) / n })
  const apex = [R.x - 0.6, D.ridge + 0.1, zc], fan = (t, k, o) => { const a = -pi / 2 + pi * t, q = h + 0.6, p = [R.x - (abs(cos(a)) < 0.01 ? 0.6 : 0) + q * cos(a), D.eave + 0.02, zc + q * sin(a)], j = min(k, 0.985); return [p[0] + (apex[0] - p[0]) * j, p[1] + (apex[1] - p[1]) * j + o * (1 - 0.6 * k), p[2] + (apex[2] - p[2]) * j] }
  K.ribRoof(b, (t, k, o) => fan(1 - t, k, o), 2 * U, { rows: 2, pitch: L ? 1.85 : (2 * U) / 60, high: 0.2, rib: 0.26, shades: BRONZE })
  if (L) b.at(apex[0] + 0.3, D.ridge - 0.15, zc, () => { b.lathe([[0.8, 0], [0.55, 0.4], [0.16, 0.6], [0.12, 0.9], [0.3, 1.15], [0, 1.6]], 8, [BRONZE[0], BRONZE[2], GILT, GILT, GILT]) })
  // the great niche from outside
  const nx = (h + R.x + R.x + R.r + NI.deep + 0.8) / 2 - 1.2, nw = R.x + R.r + NI.deep + 0.8, x0 = R.x + h * 0.95, x9 = R.x + R.r + 0.3
  b.box((x0 + nw) / 2, 0, zc, nw - x0, 8.4, 2 * NI.half + 1.6, OUTER, 'fbr'); b.quad([x9, 9.9, zc + NI.half + 1.1], [nw + 0.3, 8.4, zc + NI.half + 1.1], [nw + 0.3, 8.4, zc - NI.half - 1.1], [x9, 9.9, zc - NI.half - 1.1], BRONZE[1])
  b.both(() => { for (const e of [-1, 1]) b.quad([x9, 8.1, zc + e * (NI.half + 1.1)], [nw + 0.3, 8.1, zc + e * (NI.half + 1.1)], [nw + 0.3, 8.4, zc + e * (NI.half + 1.1)], [x9, 9.9, zc + e * (NI.half + 1.1)], S.travertine); b.quad([nw + 0.3, 8.1, zc + NI.half + 1.1], [nw + 0.3, 8.1, zc - NI.half - 1.1], [nw + 0.3, 8.4, zc - NI.half - 1.1], [nw + 0.3, 8.4, zc + NI.half + 1.1], S.travertine) })
  // stair turrets
  const T = D.tower
  for (const e of [-1, 1]) b.at(T.x, 0, zc + e * T.off, () => {
    const w = T.w / 2, sides = [[faceTo(w, 0, pi / 2)], [faceTo(0, w)], [faceTo(0, -w, pi)], [faceTo(-w, 0, -pi / 2)]]
    for (const [i, [m]] of sides.entries()) { if (L) K.ashlar(b, m, -w, w, i === 3 ? 9.8 : 0, T.h, OUTER, { course: 1.55, block: 3.0 }); else pane(b, m, -w, w, i === 3 ? 9.8 : 0, T.h, 0, OUTER); if (L && i < 3) for (const y of [4.2, 7.4, 10.6]) pane(b, m, -0.16, 0.16, y, y + 1.0, 0.03, C.dark) }
    b.frame([[0, T.h - 0.3, 0.7], [0.3, T.h - 0.1], [0.3, T.h + 0.1], [0, T.h + 0.12]], -w, w, -w, w, S.travertine, 9); b.lathe([[(w + 0.3) * 1.414, T.h + 0.1], [0, T.h + 1.5]], 4, BRONZE[2], 0, tau, pi / 4)
  })
}
function walks(b) {
  for (const s of SIDES) {
    mirror(b, s, () => walk(b, s))
    if (!b.level) mirror(b, s, () => { const m = faceTo(D.back, 0, -pi / 2); pane(b, m, -43.2, D.end, F - 0.06, BEAM, 0, 0xe2d6cb); pane(b, m, colZ(R.from), colZ(R.from + R.bays), F - 0.06, TOP, 0.05, 0x8a5f6c); K.slab(b, D.col + 0.7, D.back, -46.85, D.end, F - 0.06, 0xd9c3b0); pane(b, faceTo(32, D.end, pi), -4.6, 4.6, F - 0.06, D.lowEave, 0, 0xe2d6cb) })
    for (const z of [-36, -4, 9]) lamp(b, s * 30.4, F + 3.2, z, 5, 0)
  }
}

// ------------------------------------------------------------------------------------------------------------ the bent wall, its giants, the hall behind it
const upDoor = F + D.gate.high
// Along a wing, from the corner of the wall's face outward; drawn on the +x side: u metres along, v up, h out towards the square.
const wingMap = (d = 0, dir = 1) => { const [x, z] = bendAt(d), c = cos(D.bend), n = sin(D.bend); return (u, v, h) => [x + dir * -u * c - n * h * dir, v, z - dir * -u * n - c * h * dir] } // u runs from the outer end (negative) to the corner (0)
const wingLen = (d, X = D.col - 0.4) => (X - bendAt(d)[0]) / cos(D.bend)
const yawIn = pi + D.bend // looks at the square from the +x wing
function front(b) {
  const L = b.level, G = D.gate, c0 = bendAt(0)[0], c1 = bendAt(D.strip)[0], c2 = 0
  // ---- the platform: one height with the walks
  const X = D.col - 0.4, z = (d, x) => lineZ(d, x)
  const strip = (x0, x1, col) => flat(b, [[x0, z(0, x0) + (abs(x0) < G.half && abs(x1) < G.half + 0.1 ? 0 : 0)], [x1, z(0, x1)], [x1, z(D.strip + (L ? 0 : 2 * D.go), x1)], [x0, z(D.strip + (L ? 0 : 2 * D.go), x0)]], F, col)
  const cuts = near(b) ? [-X, ...[4, 3, 2, 1].map((i) => -(c0 + ((X - c0) * i) / 5)), -c0, -c1, -7.8, -4.6, -G.half, G.half, 4.6, 7.8, c1, c0, ...[1, 2, 3, 4].map((i) => c0 + ((X - c0) * i) / 5), X] : [-X, -c0, -c1, c1, c0, X]
  for (let i = 0; i < cuts.length - 1; i++) strip(cuts[i], cuts[i + 1], near(b) ? (i % 2 ? b.jit(S.luna, 0.03) : K.marbled(b, 'pavonazzetto', 0.3)) : S.luna)
  for (let i = 0; i < (L ? 3 : 1); i++) { const e = L ? i : 2, d = D.strip + e * D.go, y = L ? F - D.rise * (i + 1) : 0, up = L ? D.rise : F, E = D.edge - e * D.go, xs = near(b) ? [-E, -19, -bendAt(d)[0], -5, 5, bendAt(d)[0], 19, E] : [-E, -bendAt(d)[0], bendAt(d)[0], E]; for (let k = 0; k < xs.length - 1; k++) { const [p, q] = [xs[k], xs[k + 1]]; b.quad([q, y, z(d, q)], [p, y, z(d, p)], [p, y + up, z(d, p)], [q, y + up, z(d, q)], dim(S.giallo, 0.72)); if (L && i < 2) flat(b, [[p, z(d, p)], [q, z(d, q)], [q, z(d + D.go, q)], [p, z(d + D.go, p)]], y, b.jit(S.giallo, 0.04)) } }
  // ---- the middle: eight yellow columns under one attic
  const mz = D.face, m = faceTo(0, mz, pi), hw = 9.95, zf = mz - D.out - 0.6
  const holesM = [[-G.half, G.half, 0, upDoor], ...[-7.6, 7.6].map((u) => [u - 0.85, u + 0.85, 2.3, 5.6]), [-1.7, 1.7, 7.0, 9.2]]
  const bands = [[0, F + 0.5, S.ivory, 0.08], [F + 0.5, F + 1.6, 'pavonazzetto'], [F + 1.6, F + 1.75, S.luna, 0.06], [F + 1.75, TOP2, S.luna]]
  if (L) K.veneer(b, m, -c0, c0, bands, { holes: holesM, du: 2.6 }); else { pane(b, m, -c0, c0, 0, TOP2, 0, S.luna); pane(b, m, -G.half, G.half, F, upDoor, 0.06, 0x4a2c20) }
  for (const x of midCols) for (const s of SIDES) b.at(s * x, F, mz - D.out, () => giant(b, S.giallo))
  { // beam, soffit, attic
    const [prof, cols] = K.beamProfile(b, TOP2, D.beam2, { out: 0.36, frieze: S.shade }); b.frame(prof, -hw, hw, zf, mz, cols, L ? 3 : 99, 'blr')
    for (const [q, l] of [[faceTo(0, zf, pi), hw]]) K.teeth(b, q, -l, l, TOP2, D.beam2, { teeth: 0.9, out: 0.36 })
    if (L) { pane(b, under(0, TOP2, zf + 0.6), -hw, hw, -0.6, 0.6, 0, S.shade); K.coffers(b, under(0, TOP2 + 0.02, 0), -hw, hw, zf + 1.2, mz, { nu: 9, nv: 1, deep: 0.3, rim: 0.2, back: HEART }) }
    const az = zf + 0.4, aw = hw - 0.3, a0 = BEAM2, a1 = D.midTop
    b.box(0, a0, (az + mz + 0.8) / 2, 2 * aw, a1 - a0 - 0.4, mz + 0.8 - az, S.luna, 'fblr'); b.frame(L ? [[0, a1 - 0.5, 0.7], [0.12, a1 - 0.4], [0.38, a1 - 0.22, 0.75], [0.42, a1], [0, a1 + 0.02]] : [[0, a1 - 0.5], [0.4, a1], [0, a1 + 0.02]], -aw, aw, az, mz + 0.8, [S.ivory, S.luna, S.luna, S.ivory], 9); K.slab(b, -aw - 0.02, aw + 0.02, az - 0.02, mz + 0.82, a1 + 0.02, S.ivory)
    if (L) b.frame([[0.12, a0 - 0.02], [0.12, a0 + 0.4], [0, a0 + 0.42]], -aw, aw, az, mz + 0.8, S.ivory, 9)
    K.framed(b, faceTo(0, az, pi), -8.0, 8.0, a0 + 0.62, a1 - 0.68, S.gilt, S.ivory, { t: 0.14, h: 0.05 })
    if (near(b)) for (const e of [-1, 1]) on(b, faceTo(0, az, pi), e * 8.8, a0 + 0.45, 0.02, () => K.dacian(b, { cap: e > 0, tunic: S.luna, cloak: VIOLET, fine: 0 }))
  }
  for (const e of [-1, 1]) { // the wall goes on beside the yellow columns, up to the wings
    const u0 = e < 0 ? -c0 : hw - 0.3, u1 = e < 0 ? 0.3 - hw : c0; K.beam(b, m, u0, u1, TOP2, D.beam2, { step: 9, out: 0.3, frieze: S.shade, plain: L < 2 }); pane(b, m, u0, u1, BEAM2, D.wingTop, 0, S.luna)
    K.run(b, m, u0, u1, [[0, D.wingTop - 0.5, 0.7], [0.3, D.wingTop - 0.2], [0.34, D.wingTop], [-D.thick - 0.1, D.wingTop + 0.02]], [S.ivory, S.luna, S.ivory], { step: 9 }); if (L) pane(b, faceTo(0, mz + D.thick), u0, u1, 10.4, D.wingTop, 0, S.ivory)
  }
  pane(b, faceTo(0, mz + D.thick - 0.02), -hw, hw, 10.4, BEAM2 + 0.1, 0, S.ivory)
  // the door and the window over it, two statues in niches
  if (L) {
    const q = (u, v, h) => m(u, v + F, h); K.doorway(b, q, G.half, G.high, D.thick, { t: 0.5, lintel: 0.9, sill: S.cipollino })
    const [a, c, y0, y1] = holesM[3]; pane(b, m, a, c, y0, y1, -0.35, 0x5a4550); K.framed(b, m, a - 0.2, c + 0.2, y0 - 0.2, y0, S.luna, S.luna); for (let i = 1; i < 6; i++) pane(b, m, a + ((c - a) * i) / 6 - 0.04, a + ((c - a) * i) / 6 + 0.04, y0, y1, -0.1, S.bronze); for (let i = 1; i < 4; i++) pane(b, m, a, c, y0 + ((y1 - y0) * i) / 4 - 0.04, y0 + ((y1 - y0) * i) / 4 + 0.04, -0.12, S.bronze)
    for (const u of [-7.6, 7.6]) { K.niche(b, m, u, 2.3, 1.7, 3.3, 0.55, { back: PURPLE, gable: true }); on(b, m, u, 2.3, -0.25, () => b.at(0, 0, 0, () => figure(b, u < 0 ? 'toga' : 'general', { robe: S.luna, cloak: S.ivory, fine: 0 }), 0, 2.8)) }
    if (near(b)) for (const e of [-1, 1]) { const x = e * (G.half + 1.25); K.torch(b, x, 4.0, mz, pi, { power: 7, halo: 1.1 }) }
  }
  // ---- the two wings: columns that stand out one by one, a statue on each
  for (const s of SIDES) mirror(b, s, () => {
    const w = wingMap(), l = wingLen(0), mids = [3.75, 8.28, 12.82], shift = (D.out * tan(D.bend / 2)), hs = mids.map((u) => [-u - 0.85, -u + 0.85, 2.3, 5.6])
    if (L) K.veneer(b, w, -l, 0, bands, { holes: hs, du: 2.6 }); else pane(b, w, -l, 0, 0, TOP2, 0, S.luna)
    K.beam(b, w, -l, 0, TOP2, D.beam2, { step: 5, out: 0.3, frieze: S.shade, plain: L < 2 }); pane(b, w, -l, 0, BEAM2, D.wingTop, 0, S.luna)
    K.run(b, w, -l, 0, [[0, D.wingTop - 0.5, 0.7], [0.3, D.wingTop - 0.2], [0.34, D.wingTop], [-D.thick - 0.1, D.wingTop + 0.02]], [S.ivory, S.luna, S.ivory], { step: 9 })
    mids.forEach((u, i) => { if (!L) return; K.niche(b, w, -u, 2.3, 1.7, 3.3, 0.55, { back: i % 2 ? S.serpentine : PURPLE, gable: true }); on(b, w, -u, 2.3, -0.25, () => b.at(0, 0, 0, () => figure(b, ['general', 'lady', 'toga'][(i + (s < 0)) % 3], { robe: S.luna, cloak: S.ivory, fine: 0 }), 0, 2.8)); on(b, w, -u, 8.2, 0.03, () => b.at(0, 0, 0, () => K.portraitShield(b, ['emperor', 'lady', 'elder'][(i + (s < 0)) % 3], { field: PURPLE, fine: 0 }), 0, 1.25)) })
    wingCols.forEach((u, i) => {
      const [x, zc] = wing(u, D.out), shaft = i % 2 ? mix(PAVO, PURPLE, 0.3) : GREEN, u0 = -(u + shift - 0) // the same spot on the wall's face
      b.at(x, F, zc, () => { giant(b, shaft); if (i % 2) veins(b, D.order2, D.r2 * 0.97, yawIn, 7) })
      on(b, w, u0, 0, 0, () => {
        const dz = D.out + 0.6, y1 = D.wingTop + 0.3, [prof, cols] = K.beamProfile(b, TOP2, D.beam2, { out: 0.3, frieze: S.shade })
        b.at(0, 0, 0, () => { b.frame(prof, -0.6, 0.6, 0.02, dz, cols, 9, 'flr'); if (L) pane(b, under(0, TOP2, dz / 2), -0.6, 0.6, -dz / 2, dz / 2, 0, S.shade)
          b.box(0, BEAM2, (dz - 0.25) / 2, 1.16, y1 - BEAM2 - 0.3, dz - 0.25, S.luna, 'flr'); b.frame([[0, y1 - 0.4, 0.7], [0.24, y1 - 0.18], [0.24, y1], [0, y1 + 0.01]], -0.58, 0.58, 0, dz - 0.25, S.ivory, 9, 'flr'); K.slab(b, -0.6, 0.6, -0.8, dz - 0.23, y1 + 0.01, S.ivory)
          if (L) on(b, faceTo(0, dz - 0.25), 0, BEAM2 + 0.12, 0.24, () => { b.box(0, 0, 0, 1.0, 0.12, 0.5, S.ivory, 'flrt'); b.at(0, 0.12, 0, () => K.dacian(b, { cap: i % 2 === 0, left: i > 1, turn: i % 2 ? 0.2 : -0.2, tunic: S.luna, cloak: i % 2 ? PURPLE : mix(GREEN, 0x55704f, 0.4), hair: mix(S.luna, 0x8a5a3c, 0.62), fine: 0 }), 0, 2.0) })
          b.at(0, y1, dz - 1.0, () => { b.box(0, 0, 0, 0.9, 0.25, 0.9, S.luna); b.at(0, 0.25, 0, () => (i % 2 ? victory(b) : figure(b, i ? 'toga' : 'general', { stone: GILT, robe: GILT, cloak: GOLD2, fine: 0 })), 0, 2.7) }) })
      })
    })
    if (near(b)) for (const u of [6.0, 10.55]) { const p = w(-u, 4.0, 0); b.at(p[0], p[1], p[2], () => {}, 0) }
    // the other face, over the hall's roof, and the end where it meets the walk
    const k = wingMap(-D.thick, -1), kl = wingLen(-D.thick); b.both(() => pane(b, (u, v, h) => { const p = wingMap(-D.thick)(u, v, 0); return p }, -kl, 0, 10.4, D.wingTop, 0, S.ivory))
  })
  for (const s of SIDES) for (const u of [6.02, 15.0]) { const p = wingMap()(-u, 0, 0); if (near(b)) K.torch(b, s * p[0], 4.0, p[2], s > 0 ? -pi + D.bend : pi - D.bend, { power: 6, halo: 0.9 }) }
  // ---- six horses, the emperor, Victory with the wreath
  b.at(0, D.midTop, mz - 0.75, () => {
    b.box(0, 0, 0, 11.4, 0.35, 4.2, S.ivory); const y = 0.35
    for (const [i, x] of [-4.1, -2.5, -0.95, 0.95, 2.5, 4.1].entries()) b.at(x, y, 0.75 + abs(x) * -0.06, () => horse(b, { lift: i % 2 ? 1 : -1, fine: L ? 0 : -1 }), x * 0.05, 1.7)
    b.at(0, y, -1.15, () => {
      if (!L) { b.box(0, 0, 0, 1.9, 1.8, 1.2, GILT); b.box(0, 1.8, 0, 0.8, 2, 0.6, GOLD2); return }
      for (const e of [-1, 1]) b.at(e * 0.95, 0.72, 0, () => { b.lathe([[0.72, 0], [0.72, 0.1], [0.55, 0.1], [0.5, 0.05], [0.16, 0.05], [0.12, 0.2], [0, 0.2]], 10, [GILT, GILT, GOLD2, GOLD2, GILT, GILT]) }, 0, [1, 1, 1], 0, (-e * pi) / 2)
      b.box(0, 0.62, 0, 1.7, 0.16, 1.3, GILT, 'fblrtd')
      for (let i = 0; i < 8; i++) { const a = -1.9 + (3.8 * i) / 8, c = a + 3.8 / 8, h = (t) => 1.0 + 0.45 * cos(t); b.both(() => b.quad([sin(a) * 0.8, 0.75, cos(a) * 0.62], [sin(c) * 0.8, 0.75, cos(c) * 0.62], [sin(c) * 0.86, 0.75 + h(c), cos(c) * 0.68], [sin(a) * 0.86, 0.75 + h(a), cos(a) * 0.68], i % 2 ? GILT : GOLD2)) }
      b.at(-0.1, 0.78, 0, () => figure(b, 'toga', { stone: GILT, robe: GILT, cloak: GOLD2 }), 0, 3.0); b.at(0.75, 0.9, -0.7, () => victory(b), -0.25, 3.1)
      b.at(-0.1, 3.95, 0.05, () => b.lathe([[0.26, 0], [0.31, 0.08], [0.26, 0.16]], 8, 0x7f9a4a))
    })
  }, pi)
  // ---- the hall from outside: a flat roof of beaten tile and mortar, plain walls
  const o0 = -(D.hall + D.thick), o1 = o0 - D.thick, roof = 10.6
  const ring = (d0, d1, y, col, xe) => { const pts = [-xe, -c0, -bendAt(d1)[0], bendAt(d1)[0], bendAt(d0)[0], xe].sort((p, q) => p - q); for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]]; flat(b, [[p, z(d0, p)], [q, z(d0, q)], [q, z(d1, q)], [p, z(d1, p)]], y, col) } }
  ring(o0 - 0.02, -D.thick, roof, TERRACE, X); ring(o1 - 0.15, o0 + 0.1, 11.1, S.travertine, X + 0.8); { const pts = [-X, -bendAt(o0)[0], bendAt(o0)[0], X]; for (let i = 0; i < 3; i++) b.quad([pts[i + 1], roof, z(o0, pts[i + 1])], [pts[i], roof, z(o0, pts[i])], [pts[i], 11.1, z(o0, pts[i])], [pts[i + 1], 11.1, z(o0, pts[i + 1])], S.ivory) }
  const oc = bendAt(o1), back = faceTo(0, oc[1]), dh = F + D.hallDoor.high, doors = SIDES.map((e) => [e * D.hallDoor.x - D.hallDoor.half, e * D.hallDoor.x + D.hallDoor.half, 0, dh])
  K.ashlar(b, back, -oc[0], oc[0], 0, 11.0, OUTER, { course: 1.55, block: 4.0, holes: L ? doors : [] })
  for (const s of SIDES) mirror(b, s, () => {
    const l = (X + 0.8 - oc[0]) / cos(D.bend), e = [oc[0], oc[1]], q = (u, v, h) => [e[0] + u * cos(D.bend) + h * sin(D.bend), v, e[1] - u * sin(D.bend) + h * cos(D.bend)] // faces away from the square
    K.ashlar(b, q, 0, l, 0, 11.0, OUTER, { course: 1.55, block: 4.0 })
    // end of the hall, over and beside the walk's end
    const x = D.col + 0.4, za = 24.0, zb = z(o1, x), n = faceTo(x, (za + zb) / 2, pi / 2), w = (zb - za) / 2, h = D.hallSide, hu = -(h.z - (za + zb) / 2), hole = [[hu - h.half, hu + h.half, 0, F + 4.4]]
    K.ashlar(b, n, -w, w, 0, 11.1, OUTER, { course: 1.35, block: 2.2, holes: s < 0 && L ? hole : [] }); pane(b, faceTo(x - 0.8, (z(-D.thick, X) + zb) / 2, -pi / 2), -3.6, 3.6, roof, 11.1, 0, S.ivory); b.box(x - 0.4, 11.0, 24.35, 1.0, 0.12, 8.2, S.travertine, 'fblrt')
    if (s < 0 && L) { K.doorway(b, (u, v, k) => n(hu + u, v + F, k), h.half, 4.4, 0.8, { sill: S.cipollino }); b.box(x + 0.18, 0, h.z, 0.36, D.step, 2.8, S.travertine, 'fbrt'); pane(b, faceTo(x + 0.01, h.z, pi / 2), -h.half, h.half, 0, F, 0, S.travertine) }
  })
  if (near(b)) K.torch(b, -D.col - 0.4, 3.1, D.hallSide.z + 1.9, -pi / 2)
}

// ------------------------------------------------------------------------------------------------------------ round the outside
function edge(b) {
  const L = b.level, W = D.way
  // ---- the entrance court and the passage from outside: plain walls, flat roofs, the court open in the middle
  const x = CO.x, X = x + 0.8, z0 = 33.72, z1 = 46.34, y = F + CO.order + CO.beam + 0.55, h = CO.high
  for (const e of [-1, 1]) { K.ashlar(b, faceTo(e * X, (z0 + z1) / 2, (e * pi) / 2), -(z1 - z0) / 2, (z1 - z0) / 2, e < 0 ? 5.4 : 5.6, h - 0.25, OUTER, { course: 1.3, block: 2.6 }); b.box(e * (x + 0.4), h - 0.25, (z0 + z1) / 2, 1.06, 0.25, z1 - z0, S.travertine, 'fblrtd'); pane(b, faceTo(e * x, (z0 + z1) / 2, (-e * pi) / 2), -(z1 - z0) / 2, (z1 - z0) / 2, y, h - 0.25, 0, S.ivory) }
  { const p = CO.cx + 0.05, q = CO.cz - 0.05; K.slab(b, -x, x, z0, q, y, TERRACE); for (const e of [-1, 1]) K.slab(b, e < 0 ? -x : p, e < 0 ? -p : x, q, z1, y, TERRACE) }
  // passage
  const wy = 5.9, wa = W.x0 - 0.0, wb = -X
  K.slab(b, wa, wb, W.z0 - 0.8, z1, wy, TERRACE); K.ashlar(b, faceTo((wa + wb) / 2, W.z0 - 0.8, pi), -(wb - wa) / 2, (wb - wa) / 2, 0, wy, OUTER, { course: 1.3, block: 2.4 })
  const pw = faceTo(wa, (W.z0 - 0.8 + z1) / 2, -pi / 2), pl = (z1 - W.z0 + 0.8) / 2, du = W.at - (W.z0 - 0.8 + z1) / 2
  K.ashlar(b, pw, -pl, pl, 0, wy, OUTER, { course: 1.3, block: 2, holes: L ? [[du - W.half, du + W.half, 0, 4.4]] : [] }); K.doorway(b, (u, v, k) => pw(du + u, v, k), W.half, 4.4, 0.8, { sill: S.travertine }); if (near(b)) K.torch(b, wa, 3.0, W.at - 2.3, -pi / 2)
  b.frame([[0, wy - 0.1], [0.16, wy], [0.16, wy + 0.22], [-0.3, wy + 0.24], [-0.3, wy]], wa, wb, W.z0 - 0.8, z1, S.travertine, 9, 'bl')
  // rooms in the corners behind the bent wall: low, windowless towards the yard but for a row of slits
  const wedge = (e) => { const xa = e < 0 ? wa : X, xc = e < 0 ? -X : 28.62, top = 6.6, zq = e < 0 ? W.z0 - 0.8 : z1, zz = (u) => lineZ(-(D.hall + 2 * D.thick), u) - 0.05, k = bendAt(-(D.hall + 2 * D.thick))[0], xs = e < 0 ? [xa, -k, xc] : [xa, k, xc]
    for (let i = 0; i < 2; i++) flat(b, [[xs[i], zq], [xs[i + 1], zq], [xs[i + 1], zz(xs[i + 1])], [xs[i], zz(xs[i])]], top, TERRACE)
    const m = faceTo(e < 0 ? xa : xc, (zz(e < 0 ? xa : xc) + zq) / 2, (e * pi) / 2), l = (zq - zz(e < 0 ? xa : xc)) / 2
    K.ashlar(b, m, -l, l, 0, top + 0.3, OUTER, { course: 1.3, block: 2.4 }); if (L) for (let i = 0; i < 3; i++) pane(b, m, -l + 1.8 + i * 3.6, -l + 2.3 + i * 3.6, 4.4, 5.5, 0.03, C.dark)
    b.box((xa + xc) / 2, wy - 0.4, zq + (e < 0 ? -0.02 : 0), xc - xa, top - wy + 0.7, 0.3, OUTER, 'fbt') }
  wedge(-1); wedge(1)
  if (L) pane(b, faceTo(19.3, z1 + 0.02), -9.3, 9.3, 0, 6.8, 0, OUTER)
  yard(b); fountain(b); booths(b)
}
function yard(b) { // the masons' yard between the walk and Caesar's wall
  const L = b.level, z = D.yard, basalt = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58]
  // its north-west wall
  for (const [q, y] of [[faceTo(-47.62, z + 0.5), 0], [faceTo(-47.62, z - 0.5, pi), 0]]) K.ashlar(b, q, -10.1, 10.1, y, 5.2, OUTER, { course: 1.3, block: 2.8 }); b.box(-47.62, 5.2, z, 20.24, 0.3, 1.3, S.travertine, 'fblrtd')
  // floor: beaten earth white with marble dust, a paved way from Caesar's door to the hall
  flat(b, [[-57.6, 46.3], [-28.6, 46.3], [-28.6, 24.0], [-57.6, 24.0]], 0.006, 0xd9c49c); K.slab(b, -57.6, -37.5, z + 0.5, 24.0, 0.006, 0xd9c49c)
  if (near(b)) {
    cobbles(b, -57.5, -38.2, 19.8, 23.4, 0.05); cobbles(b, -41.5, -28.7, 24.7, 28.2, 0.05)
    // a cart's track to the blocks, chips of marble under the chisel
    for (const o of [-0.7, 0.7]) { const pts = [[-49.5, 23.7], [-48.6, 27.5], [-49.4, 33.5], [-47.8, 38.8]]; for (let i = 0; i < 3; i++) { const [a, c] = [pts[i], pts[i + 1]]; b.quad([a[0] + o + 0.14, 0.03, a[1]], [a[0] + o - 0.14, 0.03, a[1]], [c[0] + o - 0.14, 0.03, c[1]], [c[0] + o + 0.14, 0.03, c[1]], 0xb59c74) } }
    for (const [x, zz, n, w] of [[-36.2, 32.6, 16, 2.6], [-36.0, 29.8, 9, 2.4], [-53.4, 17.6, 14, 1.6], [-51.6, 26.2, 10, 1.6], [-52, 39.0, 7, 1.8]]) for (let i = 0; i < n; i++) { const a = b.rand() * tau, k = 0.05 + b.rand() * 0.08, X = x + (b.rand() - 0.5) * 2 * w, Z = zz + (b.rand() - 0.5) * 1.3, P = (t) => [X + cos(a + t) * k, 0.01, Z - sin(a + t) * k], top = [X, k * 0.7, Z], c = b.jit(PAVO, 0.08); for (let q = 0; q < 3; q++) b.tri(P(q * 2.1), P(q * 2.1 + 2.1), top, c) }
    // a column drum on two beams, one half already fluted
    b.at(drum[0], 0, drum[1], () => {
      for (const e of [-1, 1]) b.box(e * 0.6, 0, 0, 0.22, 0.2, 1.5, C.wood, 'fblrt'); const r = 0.66, N = 24, P = (i, x) => { const a = (i * tau) / N, k = i > 11 || !(i % 2) ? r : r * 0.88; return [x, 0.2 + r + cos(a) * k, sin(a) * k] }
      for (let i = 0; i < N; i++) { const s = (q) => (q < 12 && q % 2 ? 0.66 : 1), c = i < 12 ? PAVO : b.jit(mix(PAVO, 0xd8c8b4, 0.5), 0.06); b.quad(P(i, -1), P(i, 1), P(i + 1, 1), P(i + 1, -1), c, s(i), s(i), s(i + 1), s(i + 1)); for (const e of [-1, 1]) e > 0 ? b.tri([1, 0.2 + r, 0], P(i + 1, 1), P(i, 1), S.luna) : b.tri([-1, 0.2 + r, 0], P(i, -1), P(i + 1, -1), S.luna) }
    })
  }
  if (!L) { b.box(-55.4, 0, 30.2, 3.2, 3.3, 9.6, 0xc98a5a); b.box(-52, 0, 37.5, 3.4, 1.4, 2.2, PAVO); b.box(-47.4, 0, 41.6, 2.4, 1.6, 3.4, S.giallo); b.box(-36.2, 0, 31.2, 4.6, 1.3, 2.2, PAVO); return }
  // blocks as they came off the ships, with their quarry marks
  blocks.forEach(([x, zz, w, d], i) => b.at(x, 0, zz, () => {
    if (i < 2) { b.box(0, 0.02, 0, w, 0.85, d, b.jit(i ? S.giallo : GREEN, 0.04)); b.at(i ? 0.1 : 0, 0.87, 0, () => b.box(0, 0, 0, w * 0.7, 0.7, d * 0.75, b.jit(i ? S.giallo : PAVO, 0.04)), 0.12); if (near(b)) for (const k of [-0.4, 0, 0.4]) pane(b, faceTo(0, d / 2), k * w * 0.6 - 0.05, k * w * 0.6 + 0.05, 0.25, 0.6, 0.02, 0x9a3a2c) }
    else { // the prisoner, lying on rollers, his legs still in the block
      for (const k of [-1.7, -0.5, 0.7, 1.8]) b.at(k, 0.14, 0, () => b.limb([0, 0, -1.05], [0, 0, 1.05], 0.14, 0.14, C.wood, 6))
      b.box(-1.35, 0.28, 0, 1.8, 1.0, 1.8, PAVO); b.box(0.95, 0.28, 0, 2.8, 0.16, 1.35, mix(PAVO, PURPLE, 0.12)); for (const e of [-1, 1]) { b.box(0.25, 0.44, e * 0.6, 1.45, 0.42, 0.36, b.jit(PAVO, 0.04), 'fblrt'); b.at(1.5, 0.44, e * 0.56, () => b.box(0, 0, 0, 1.2, 0.6, 0.42, b.jit(PAVO, 0.05), 'fblrt'), e * 0.12) } b.at(2.2, 0.44, 0, () => b.box(0, 0, 0, 0.45, 0.5, 1.2, b.jit(PAVO, 0.05), 'fblrt'), 0.08); b.at(-1.08, 0.8, 0, () => b.at(0, 0, 0, () => K.dacian(b, { tunic: mix(PAVO, PURPLE, 0.16), cloak: mix(PAVO, PURPLE, 0.28), hair: mix(PAVO, PURPLE, 0.4), cap: false, open: false }), 0, 3.3, -pi / 2), -pi / 2)
    }
  }))
  // a lean-to along Caesar's wall: bench, tools, a finished shield waiting
  b.at(-55.55, 0, 30.2, () => {
    for (const k of [-4.5, 0, 4.5]) b.box(1.5, 0, k, 0.22, 2.9, 0.22, C.wood, 'fblr'); b.box(1.5, 2.9, 0, 0.26, 0.24, 9.5, C.wood, 'fblrtd')
    K.ribRoof(b, (u, t, h) => [1.95 - 3.75 * t, 3.05 + 1.05 * t + h, 4.9 - 9.8 * u], 9.8, { pitch: 1.0, rows: 2, rib: 0.4, high: 0.12 }); b.both(() => b.quad([1.95, 3.03, 4.9], [1.95, 3.03, -4.9], [-1.8, 4.08, -4.9], [-1.8, 4.08, 4.9], dim(C.wood, 0.7)))
    b.box(-0.5, 0.75, -2.6, 1.0, 0.12, 3.2, C.wood, 'fblrtd'); for (const k of [-3.9, -1.3]) b.box(-0.5, 0, k, 0.8, 0.75, 0.14, C.wood, 'fblr')
    if (near(b)) { b.at(-0.5, 0.87, -3.2, () => { b.blob(0, 0.26, 0, 0.2, 0.28, 0.22, S.luna, 7); b.lathe([[0.16, 0], [0.12, 0.12]], 6, S.luna) }); b.limb([-0.7, 0.9, -2.3], [-0.3, 0.92, -1.9], 0.03, 0.03, C.wood, 4); b.box(-0.3, 0.87, -1.86, 0.12, 0.12, 0.26, P.iron || 0x4a4640); b.at(-1.2, 1.0, 1.4, () => K.portraitShield(b, 'emperor'), pi / 2, 0.9); b.at(-1.0, 0, 3.4, () => K.trophy(b, { fine: 0, metal: S.luna, gold: S.luna, cloth: S.ivory, shield: S.ivory }), pi / 2, 2.1) }
  })
  if (near(b)) for (const e of [-1, 1]) K.torch(b, -53.9, 2.7, 30.2 + e * 4.5, pi / 2, { power: 4 })
  // the crane: two beams, a drum, a block in the air
  b.at(-45.6, 0, 29.6, () => {
    const top = [1.4, 8.6, 0.4], c = C.wood; for (const e of [-1, 1]) b.limb([-0.5, 0, e * 0.9], [top[0], top[1], top[2] + e * 0.12], 0.17, 0.12, c, 6); for (const t of [0.2, 0.62]) b.limb([-0.5 + 1.9 * t, 8.6 * t, -0.9 * (1 - t) + 0.1], [-0.5 + 1.9 * t, 8.6 * t, 0.9 * (1 - t) + 0.3], 0.08, 0.08, c, 4)
    b.at(-0.2, 1.35, 0, () => b.limb([0, 0, -0.75], [0, 0, 0.75], 0.22, 0.22, dim(c, 0.85), 7)); b.limb([top[0], top[1], top[2]], [-0.2, 1.5, 0], 0.03, 0.03, P.rope || 0xc9a877, 3); b.limb([top[0], top[1] - 0.1, top[2]], [top[0] + 0.3, 5.9, top[2]], 0.03, 0.03, P.rope || 0xc9a877, 3); b.limb([top[0], top[1], top[2]], [-6.6, 0.05, 1.8], 0.03, 0.03, P.rope || 0xc9a877, 3)
    b.at(top[0] + 0.3, 5.1, top[2], () => { b.box(0, 0, 0, 1.2, 0.75, 0.85, S.luna, 'fblrtd'); if (near(b)) b.box(0, -0.01, 0, 0.1, 0.8, 0.9, P.rope || 0xc9a877, 'fbtd') }, 0.4)
  })
  if (near(b)) for (const [x, zz, k] of [[-49.6, 36.0, 0.5], [-43.4, 40.6, 0.5], [-39.2, 27.0, 0.35], [-44.0, 38.8, 0.4]]) b.at(x, 0, zz, () => b.box(0, 0, 0, k, k * 0.6, k * 0.8, b.jit(S.luna, 0.08)), k * 9)
}
function fountain(b) { // an older building of brick that the forum swallowed: a tall fountain, dry now
  const T = D.terrace, L = b.level, x = (T.x0 + T.x1) / 2, z = (T.z0 + T.z1) / 2, w = T.x1 - T.x0, d = T.z1 - T.z0, brick = 0xc4714a, m = faceTo(T.x1, z, pi / 2), l = d / 2, ns = [-6.6, 0, 6.6], g = (u) => (u ? 1.9 : 2.2), sp = (u) => (u ? 4.6 : 5.2)
  const wall = (q, a, c, hs = []) => { skin(b, q, a, c, 0, T.h - 0.4, brick, { holes: hs, du: near(b) ? 3 : 99, dv: near(b) ? 1.8 : 99, vary: 0.05 }); if (near(b)) for (const y of [3.6, 7.2]) skin(b, q, a, c, y, y + 0.22, dim(brick, 0.78), { holes: hs.map((k) => [k[0] - 0.5, k[1] + 0.5, k[2], k[3] + 0.5]), h: 0.03, du: 9 }) }
  wall(m, -l, l, L ? ns.map((u) => [u - g(u), u + g(u), 1.0, sp(u) + g(u) + 0.6]) : []); wall(faceTo(x, T.z1), -w / 2, w / 2); wall(faceTo(x, T.z0, pi), -w / 2, w / 2)
  K.slab(b, T.x0, T.x1, T.z0, T.z1, T.h - 0.02, TERRACE); b.frame([[0, T.h - 0.5, 0.7], [0.3, T.h - 0.2], [0.3, T.h], [-0.4, T.h + 0.02], [-0.4, T.h - 0.3]], T.x0, T.x1, T.z0, T.z1, S.travertine, 9); pane(b, faceTo(T.x0, z, -pi / 2), -l, l, 6, T.h, 0, brick)
  for (const u of ns) {
    if (!L) { pane(b, m, u - g(u), u + g(u), 1, sp(u) + g(u) * 0.7, 0.05, 0x6d3a2c); continue }
    const r = g(u), s = sp(u), q = (a, v, h) => m(u + a, v, h); K.overArch(b, q, r, s, r, s + r + 0.6, brick); K.wedges(b, q, r, 0.45, s, dim(brick, 0.85), { n: 13, h: 0.05, other: S.travertine })
    const N = 6, p = (i, y) => { const a = pi - (i * pi) / N; return [T.x1 - sin(a) * r, y, z - (u + cos(a) * r)] }; for (let i = 0; i < N; i++) { b.quad(p(i, 1), p(i + 1, 1), p(i + 1, s), p(i, s), b.jit(0x8f4a37, 0.06), 0.9, 0.9, 0.7, 0.7); for (let j = 0; j < 3; j++) { const y = (k) => s + r * sin((k * pi) / 6), sc = (k) => cos((k * pi) / 6), v = (ii, k) => { const e = p(ii, 0); return [T.x1 + (e[0] - T.x1) * sc(k), y(k), z - u + (e[2] - z + u) * sc(k)] }; b.quad(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1), j % 2 ? 0x5f8f99 : 0x7aa5a8, 0.8, 0.8, 0.65, 0.65) } } // shell of blue mosaic
    b.quad(q(-r, 1, 0), q(r, 1, 0), q(r, 1, -r), q(-r, 1, -r), S.travertine)
  }
  // basin
  const bx = T.x1 + 1.2; b.box(bx, 0, z, 2.4, 0.95, 13.4, S.travertine, 'fbr'); b.box(bx + 1.0, 0.95, z, 0.5, 0.14, 13.6, S.ivory, 'fblrtd'); for (const e of [-1, 1]) b.box(bx - 0.15, 0.95, z + e * 6.5, 2.0, 0.14, 0.5, S.ivory, 'fblrt'); K.slab(b, T.x1, bx + 0.8, z - 6.3, z + 6.3, 0.4, 0xa58c62); b.quad([bx + 0.8, 0.4, z - 6.3], [bx + 0.8, 0.4, z + 6.3], [bx + 0.8, 0.95, z + 6.3], [bx + 0.8, 0.95, z - 6.3], dim(S.travertine, 0.7))
  if (L) b.at(bx - 0.3, 0.4, z + 4.2, () => { b.limb([0, 0, 0], [0.2, 1.5, 0.1], 0.16, 0.1, C.wood, 5); b.limb([0.18, 1.3, 0.1], [-0.4, 2.2, -0.5], 0.08, 0.05, C.wood, 4); for (const [px, py, pz, r] of [[0.3, 2.5, 0.2, 0.95], [-0.45, 2.7, -0.6, 0.75], [0.5, 3.1, -0.4, 0.7], [0.1, 2.2, 0.9, 0.6]]) b.blob(px, py, pz, r, r * 0.8, r, b.jit(0x6f8a3c, 0.1), 7) }) // a fig tree
  if (near(b)) K.torch(b, T.x1, 3.4, z + 3.35, pi / 2)
}
function booths(b) { // lock-up stalls that lean on the rear walls, and the paved ways to the side doors
  for (const s of SIDES) mirror(b, s, () => { // beaten earth round the half-round courts
    K.slab(b, 37.5, 58.1, -46.85, -26.0, 0.006, 0xd3bd94); K.slab(b, 48.5, 58.1, -26.0, 1.4, 0.006, 0xd3bd94); K.slab(b, 37.5, 58.1, 1.4, s < 0 ? D.yard - 0.5 : D.terrace.z0, 0.006, 0xd3bd94); K.slab(b, 37.5, 48.5, -26.0, 1.4, 0.006, 0xd3bd94); if (s > 0) K.slab(b, D.terrace.x1, 58.1, D.terrace.z0, 46.85, 0.006, 0xd3bd94) })
  const L = b.level, B = D.booths, n = 4, w = (B.z1 - B.z0) / n, x0 = D.back + D.wall
  for (const s of SIDES) mirror(b, s, () => {
    K.slab(b, x0 + (L ? 0 : 0.1), 58.1, D.side.z - 2.05, D.side.z + 2.4, L ? 0.03 : 0.1, 0x8f7b62)
    if (near(b)) cobbles(b, x0 + 0.45, 58.05, D.side.z - 2.0, D.side.z + 2.35, 0.055, 1.25)
    const hue = [0xe0a35c, 0xd98a62, 0xe8c48a, 0xc97b55], X = x0 + B.out
    for (let i = 0; i < n; i++) {
      const a = B.z0 + i * w, c = a + w, m = faceTo(X, (a + c) / 2, pi / 2), col = hue[(i + (s < 0 ? 2 : 0)) % 4]
      if (L) { skin(b, m, -w / 2, w / 2, 0, 3.2, col, { holes: [[-1.15, 1.15, 0.9, 2.6]], du: 9, dv: 9 }); pane(b, m, -1.15, 1.15, 0.9, 2.6, -0.9, 0x5a3626); b.box(X - 0.3, 0.8, (a + c) / 2, 0.8, 0.12, 2.4, C.wood, 'fbrt'); if (near(b)) goods(b, X - 0.2, 0.92, (a + c) / 2, i + (s < 0 ? 4 : 0)) }
      else { pane(b, m, -w / 2, w / 2, 0, 3.2, 0, col); pane(b, m, -1.15, 1.15, 0.9, 2.6, 0.04, 0x5a3626) }
      if (near(b)) b.at(X - 0.02, 0, (a + c) / 2, () => awning(b, 0, 0, 2.7, 2.8, 1.0, 0.35, false), pi / 2)
    }
    b.both(() => { for (const zc of [B.z0, B.z1]) b.quad([x0, 0, zc], [X, 0, zc], [X, 3.2, zc], [x0, 4.3, zc], hue[2]) })
    K.ribRoof(b, (u, t, h) => [X + 0.3 - (B.out + 0.3) * t, 3.12 + 1.15 * t + h, B.z1 + 0.15 - (B.z1 - B.z0 + 0.3) * u], B.z1 - B.z0, { pitch: 1.0, rows: 2, rib: 0.4, high: 0.12 })
  })
  for (const s of SIDES) lamp(b, s * (x0 + B.out + 0.3), 2.4, -35, 5, 0.6)
}
function goods(b, x, y, z, k) {
  const c = [[0xb8442e, 0xe0a33c], [P.linen || 0xf0e2c0, 0xc98a5a], [0x7f8c3a, 0xb8442e], [S.bronze, S.gilt], [0xd9b67e, 0xf0e2c0], [0x8d5876, 0xe0a33c], [S.luna, S.ivory], [0xc55230, 0xe37c47]][k % 8]
  for (let i = 0; i < 5; i++) b.at(x, y, z - 0.9 + i * 0.45, () => (k % 4 === 1 ? b.limb([-0.22, 0.08, 0], [0.22, 0.08, 0], 0.08, 0.08, c[i % 2], 5) : k % 4 === 3 ? b.lathe([[0.08, 0], [0.13, 0.12], [0.06, 0.24], [0.1, 0.3]], 6, c[i % 2]) : b.blob(0, 0.1, 0, 0.16, 0.12, 0.16, c[i % 2], 5)))
}

// ------------------------------------------------------------------------------------------------------------ within: the walks and the half-round courts
const discs = (b, x, z, w, d, y, ground, disc) => { const n = 8, r = min(w, d) * 0.4, P = (i) => [x + cos((i * tau) / n + pi / 8) * r, y, z - sin((i * tau) / n + pi / 8) * r], q = [[x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], [x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2]]; for (let i = 0; i < n; i++) b.tri([x, y, z], P(i), P((i + 1) % n), disc); for (let k = 0; k < 4; k++) { b.tri(q[k], P((2 * k + 1) % n), P(2 * k), ground); b.quad(q[k], q[(k + 1) % 4], P((2 * k + 2) % n), P((2 * k + 1) % n), ground) } } // a round slab in a square one, 20 triangles
function walkIn(b, s) {
  const W = faceTo(D.back, 0, -pi / 2), z0 = -46.85, z1 = D.end, xs = [D.col + 0.7, 28.35, 30.85, 31.2, 33.4, 33.75, 36.25, D.back + 0.02]
  // floor: squares of purple-veined marble between yellow strips in line with the columns
  const row = (a, c, i) => { K.slab(b, xs[0], xs[7], c - 0.36, c, F, b.jit(S.giallo, 0.06)); c -= 0.36; for (let k = 0; k < 7; k++) { const odd = ((k >> 1) + i) % 2; K.slab(b, xs[k], xs[k + 1], a, c, F, k % 2 ? (odd ? K.marbled(b, 'pavonazzetto', 0.85) : b.jit(S.luna, 0.03)) : b.jit(S.giallo, 0.06)); if (k % 2 && c - a > 1.6) { const x = (xs[k] + xs[k + 1]) / 2, z = (a + c) / 2; K.slab(b, x - 0.3, x + 0.3, z - 0.3, z + 0.3, F + 0.02, K.marbled(b, 'africano', 0.3)) } } }
  row(z0, colZ(0) - 1.6, 0); row(colZ(0) - 1.6, colZ(0) + 0.18, 1); for (let i = 0; i < D.bays - 1; i++) row(colZ(i) + 0.18, colZ(i + 1) + 0.18, i); for (let i = 0; i < 3; i++) row(colZ(20) + 0.18 + i * 2.77, colZ(20) + 0.18 + (i + 1) * 2.77, i)
  K.slab(b, D.back, D.back + D.wall, D.side.z - D.side.half, D.side.z + D.side.half, F, S.cipollino)
  // ceiling: white coffers with purple hearts
  K.coffers(b, under(0, BEAM, 0), D.col + 0.34, D.back, z0, z1, { nu: 3, nv: 22, deep: 0.36, rim: 0.34, stone: S.luna, back: HEART })
  // rear wall
  const dz = D.side.z, dw = D.side.half, holes = [[dz - dw, dz + dw, 0, F + D.side.high]], lo = colZ(R.from), hi = colZ(R.from + R.bays), bands = [[F, F + 0.3, S.luna, 0.09], [F + 0.3, F + 1.2, 'pavonazzetto'], [F + 1.2, F + 1.34, GILT, 0.04], [F + 1.34, TOP - 0.9, S.luna], [TOP - 0.9, TOP - 0.76, GILT, 0.04], [TOP - 0.76, TOP, 'pavonazzetto']]
  for (const [a, c] of [[z0, lo + 0.45], [hi - 0.45, z1]]) K.veneer(b, W, a, c, bands, { holes, du: 2.8 })
  for (const i of [0, 1, 2, 3, 4, 5, 6, 15, 16, 17, 18, 19, 20]) on(b, W, colZ(i), F, 0, () => K.pilaster(b, { w: 0.62, h: D.order, out: 0.17, shaft: PAVO }))
  for (const i of [0, 1, 2, 3, 4, 5, 15, 16, 17, 18, 19]) { // panels: arms taken from the enemy, and mottled stone, by turns
    const u = colZ(i) + D.bay / 2, spoils = i % 2 === (i > 10 ? 1 : 0); K.framed(b, W, u - 0.86, u + 0.86, F + 1.7, TOP - 1.25, S.luna, spoils ? 0x6b4356 : K.marbled(b, 'africano', 0.3), { t: 0.12 })
    if (spoils) on(b, W, u, F + 1.95, 0.16, () => b.at(0, 0, 0, () => armsPost(b, { cloth: VIOLET, shield: S.serpentine }), 0, 2.75)); else on(b, W, u, F + 3.4, 0.07, () => b.at(0, 0, 0, () => b.lathe([[0.52, 0], [0.42, 0.05], [0, 0.05]], 10, [GILT, S.porphyry]), 0, 1, pi / 2))
  }
  K.beam(b, W, z0, z1, TOP, D.beam, { plain: true, step: 3 * D.bay, frieze: S.shade, out: 0.3 })
  // end wall towards the yard, from within
  const ex = (D.col + 0.4 + D.back) / 2, E = faceTo(ex, D.end, pi), ew = (D.back - D.col - 0.4) / 2, hs = D.tail.map((c) => [ex - c - D.tailHalf, ex - c + D.tailHalf, 0, F + 4.4])
  K.veneer(b, E, -ew, ew, bands, { holes: s < 0 ? hs : [], du: 3 }); K.beam(b, E, -ew, ew, TOP, D.beam, { plain: true, step: 5, frieze: S.shade, out: 0.3 })
  if (s > 0) for (const c of D.tail) shutDoor(b, (u, v, h) => E(ex - c + u, v + F, h), D.tailHalf, 4.4)
  // piers and the wall over them
  const I = faceTo(D.back + D.wall, 0, pi / 2)
  for (let i = R.from + 1; i < R.from + R.bays; i++) { b.box(D.back + D.wall / 2, F, colZ(i), D.wall, D.order, 0.78, S.luna, 'fblr'); for (const [m, u] of [[W, colZ(i)], [I, -colZ(i)]]) on(b, m, u, F, 0, () => K.pilaster(b, { w: 0.6, h: D.order, out: 0.16, shaft: mix(PAVO, PURPLE, 0.28) })) }
  for (const [z, e] of [[lo + 0.45, -1], [hi - 0.45, 1]]) pane(b, faceTo(D.back + D.wall / 2, z, e < 0 ? 0 : pi), -D.wall / 2, D.wall / 2, F, TOP, 0, S.luna)
  pane(b, under(D.back + D.wall / 2, TOP, 0), -D.wall / 2, D.wall / 2, lo, hi, 0, S.shade); K.slab(b, D.back + 0.025, D.back + D.wall + 0.02, lo + 0.4, hi - 0.4, F, S.giallo)
  round2(b, s, I)
}
function round2(b, s, I) { // a half-round court from within
  const m = arcIn(R.x, R.z, R.r, -pi / 2), U = (pi / 2) * R.r, wide = NI.half + 0.62, foot = BEAM + D.foot, high = foot + D.upper, n = 6, step = (U - wide - 0.1) / n, cols = range(n + 1).map((i) => wide + 0.1 + i * step), mids = range(n).map((i) => wide + 0.1 + (i + 0.5) * step)
  const v = F + 1.7, low = mids.filter((u, i) => i % 2 === 0), holes = [...low.flatMap((u) => [[-u - 0.62, -u + 0.62, v, v + 3.0], [u - 0.62, u + 0.62, v, v + 3.0]]), [-NI.half, NI.half, F, F + NI.high]], wins = mids.flatMap((u) => [[-u - 0.75, -u + 0.75, foot + 1.1, foot + 2.9], [u - 0.75, u + 0.75, foot + 1.1, foot + 2.9]])
  K.veneer(b, m, -U, U, [[F, F + 0.3, S.luna, 0.09], [F + 0.3, F + 1.2, 'pavonazzetto'], [F + 1.2, F + 1.34, S.giallo, 0.05], [F + 1.34, TOP, S.luna]], { curved: true, holes, du: 1.6 })
  K.veneer(b, m, -U, U, [[BEAM, foot, 'pavonazzetto'], [foot, high, S.luna]], { curved: true, holes: [...wins, [-NI.half, NI.half, F, F + NI.high]], du: 1.6 })
  K.beam(b, m, -U, U, TOP, D.beam, { plain: true, step: 1.5, out: 0.32, frieze: S.giallo }); K.beam(b, m, -U, U, high, D.upperBeam, { plain: true, step: 1.5, out: 0.4, frieze: S.giallo })
  for (const e of [-1, 1]) for (const u of cols) { on(b, m, e * u, F, 0, () => K.pilaster(b, { w: 0.62, h: D.order, out: 0.18, shaft: S.giallo })); on(b, m, e * u, foot, 0, () => K.pilaster(b, { w: 0.5, h: D.upper, out: 0.15, shaft: mix(PAVO, PURPLE, 0.3), flutes: 2 })) }
  for (const [a, c, y0, y1] of wins) { b.lit(0.95, () => pane(b, m, a, c, y0, y1, -0.25, 0xcfe0ea)); for (const t of [1 / 3, 2 / 3]) { pane(b, m, a + (c - a) * t - 0.035, a + (c - a) * t + 0.035, y0, y1, -0.12, S.bronze); pane(b, m, a, c, y0 + (y1 - y0) * t - 0.035, y0 + (y1 - y0) * t + 0.035, -0.14, S.bronze) } bar(b, m, a - 0.1, y0 - 0.06, c + 0.1, y0 - 0.06, 0.12, 0.12, S.luna) }
  mids.forEach((u, i) => { for (const e of [-1, 1]) if (i % 2 === 0) { K.niche(b, m, e * u, v, 1.24, 3.0, 0.5, { back: PURPLE, gable: true, deeds: 0.4 }); on(b, m, e * u, v, -0.22, () => b.at(0, 0, 0, () => figure(b, ['toga', 'general', 'priest'][(i / 2 + (e > 0)) % 3], { robe: S.ivory, fine: 0 }), 0, 2.45)) } else K.framed(b, m, e * u - 0.85, e * u + 0.85, F + 1.75, TOP - 1.0, S.giallo, K.marbled(b, 'pavonazzetto', 0.6), { t: 0.13 }) })
  // the great niche: a room of its own between two columns of grey granite
  const x0 = R.x + sqrt2(R.r, NI.half), x1 = R.x + R.r + NI.deep, h = F + NI.high, zc = R.z, q = faceTo(x1, zc, -pi / 2)
  K.veneer(b, q, -NI.half, NI.half, [[F, F + 1.2, 'pavonazzetto'], [F + 1.2, F + 1.34, GILT, 0.05], [F + 1.34, h, s < 0 ? 0x7a3a44 : S.serpentine]], { du: 3 })
  for (const e of [-1, 1]) K.veneer(b, faceTo((x0 + x1) / 2, zc + e * NI.half, e > 0 ? pi : 0), -(x1 - x0) / 2, (x1 - x0) / 2, [[F, F + 1.2, 'pavonazzetto'], [F + 1.2, h, S.luna]], { du: 3 })
  K.coffers(b, under(0, h, 0), x0 - 0.1, x1, zc - NI.half, zc + NI.half, { nu: 2, nv: 4, deep: 0.25, back: PURPLE }); K.slab(b, x0 - 0.02, x1, zc - NI.half, zc + NI.half, F + 0.02, S.giallo)
  for (const e of [-1, 1]) b.at(R.x + R.r - 0.6, F, zc + e * (NI.half - 0.42), () => column(b, { ...orderOf(NI.high - 0.1, 0.33), shaft: S.greyGranite, fluted: false }))
  on(b, m, 0, h, 0, () => { const w = NI.half + 0.4; b.box(0, -0.05, 0.35, 2 * w, 0.62, 1.1, S.luna, 'flrd'); b.box(0, 0.57, 0.4, 2 * w + 0.4, 0.2, 1.3, S.ivory, 'flrtd'); b.tri([-w - 0.1, 0.77, 0.85], [w + 0.1, 0.77, 0.85], [0, 1.95, 0.85], PURPLE); const f = faceTo(0, 0.85); for (const e of [-1, 1]) bar(b, f, e * (w + 0.2), 0.86, 0, 2.06, 0.24, 0.24, S.luna); b.both(() => { for (const e of [-1, 1]) b.quad([e * (w + 0.25), 0.9, 0], [e * (w + 0.25), 0.9, 1.08], [0, 2.16, 1.08], [0, 2.16, 0], S.ivory) }) })
  // the recess: no statue, for its floor was paved. Panels of coloured stone on the back wall, squares on the floor
  for (const [u, w, c] of [[0, 0.95, S.porphyry], [-1.62, 0.5, S.giallo], [1.62, 0.5, S.giallo]]) K.framed(b, q, u - w, u + w, F + 1.8, h - 1.3, GILT, c === S.giallo ? K.marbled(b, 'giallo', 0.4) : c, { t: 0.1, h: 0.05 }); on(b, q, 0, F + 3.9, 0.08, () => b.at(0, 0, 0, () => K.portraitShield(b, s < 0 ? 'emperor' : 'elder', { field: 0x4f3444 }), 0, 0.72))
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const X = x0 + 0.3 + (i + 0.5) * ((x1 - x0 - 0.3) / 2), Z = zc + (j - 1.5) * 1.28; K.slab(b, X - 0.52, X + 0.52, Z - 0.52, Z + 0.52, F + 0.04, (i + j) % 2 ? K.marbled(b, 'pavonazzetto', 0.8) : S.luna) }
  // floor of squares and circles, cut to the curve
  const fx = R.x + 0.02, nx = 7, nz = 14, dx = (R.r + 0.02) / nx, dzz = (2 * R.r) / nz, clamp = K.clampTo(R.x, R.z, R.r + 0.02), full = (i, j) => [[0, 0], [1, 0], [1, 1], [0, 1]].every(([p, r]) => hypot((i + p) * dx, -R.r + (j + r) * dzz) < R.r)
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (full(i, j)) { const X = fx + (i + 0.5) * dx, Z = R.z - R.r + (j + 0.5) * dzz; if ((i + j) % 2) discs(b, X, Z, dx, dzz, F, K.marbled(b, 'pavonazzetto', 0.4), mix(K.marbled(b, 'giallo', 0.3), S.ivory, 0.3)); else { K.slab(b, X - dx / 2, X + dx / 2, Z - dzz / 2, Z + dzz / 2, F, mix(K.marbled(b, 'giallo', 0.3), S.ivory, 0.3)); K.slab(b, X - dx * 0.3, X + dx * 0.3, Z - dzz * 0.3, Z + dzz * 0.3, F + 0.018, K.marbled(b, 'pavonazzetto', 0.6)) } }
  K.cut(b, { x0: fx, x1: fx + nx * dx, z0: R.z - R.r, z1: R.z + R.r, y: F, nx, nz, clamp, color: (i, j) => (full(i, j) ? null : b.jit(S.giallo, 0.05)) })
  // wall over the piers, seen from the court, and the timber cone
  const yc = high + D.upperBeam, zs = HOLES.map((z) => [-z - 0.72, -z + 0.72, 11.35, 12.85])
  K.veneer(b, I, -R.z - R.r, -R.z + R.r, [[BEAM, foot, 'pavonazzetto'], [foot, high, S.luna]], { holes: zs, du: 3 }); for (const [a, c, y0, y1] of zs) { b.lit(0.95, () => pane(b, I, a, c, y0, y1, -0.3, 0xcfe0ea)); pane(b, I, (a + c) / 2 - 0.04, (a + c) / 2 + 0.04, y0, y1, -0.15, S.bronze) }
  K.beam(b, I, -R.z - R.half, -R.z + R.half, TOP, D.beam, { plain: true, step: 6, out: 0.3, frieze: S.giallo }); K.beam(b, I, -R.z - R.r, -R.z + R.r, high, D.upperBeam, { plain: true, step: 6, out: 0.4, frieze: S.giallo })
  // a coffered ceiling in three rings round a gilded rosette hides the roof's timbers
  for (const [r0, r1, n] of [[2.3, 5.8, 5], [5.8, 9.3, 9], [9.3, R.r + 0.06, 13]]) { const k = (r0 + r1) / 2; K.coffers(b, (u, v, h) => [R.x + 0.03 + u * cos(v / k), yc - 0.03 - h, R.z + u * sin(v / k)], r0, r1, (-pi / 2) * k, (pi / 2) * k, { nu: 1, nv: n, deep: 0.4, rim: 0.36, stone: S.luna, back: HEART }) }
  for (let i = 0; i < 20; i++) { const P = (k, r, y) => { const a = -pi / 2 + (pi * k) / 20; return [R.x + 0.02 + r * cos(a), y, R.z + r * sin(a)] }; b.tri(P(i, 0, yc + 0.45), P(i + 1, R.r + 0.3, yc + 0.45), P(i, R.r + 0.3, yc + 0.45), S.shade); for (const q of [5.8, 9.3]) b.quad(P(i, q - 0.24, yc - 0.07), P(i + 1, q - 0.24, yc - 0.07), P(i + 1, q + 0.16, yc - 0.07), P(i, q + 0.16, yc - 0.07), S.giallo) } // mouldings over the joints, a dark board above
  for (let i = 0; i < 8; i++) { const P = (k, r, y) => { const a = -pi / 2 + (pi * k) / 8; return [R.x + 0.03 + r * cos(a), y, R.z + r * sin(a)] }; b.quad(P(i, 1.5, yc - 0.12), P(i + 1, 1.5, yc - 0.12), P(i + 1, 2.32, yc - 0.03), P(i, 2.32, yc - 0.03), S.luna); b.tri(P(i, 0, yc - 0.45), P(i + 1, 1.5, yc - 0.12), P(i, 1.5, yc - 0.12), i % 2 ? GILT : GOLD2) }
  for (const e of [-1, 1]) b.at(48.0, F, R.z + e * 4.6, () => K.lampStand(b, 2.8))
  if (s < 0) { tribunal(b); for (const e of [-1, 1]) b.at(45.2, F, R.z + e * 3.9, () => brazier(b, 0.75)) } else freeing(b)
}
const sqrt2 = (r, a) => Math.sqrt(r * r - a * a)
function tribunal(b) { // the consul hears a case; drawn for +x like all the rest
  const x = 47.6, z = R.z
  b.box(x + 0.35, F, z, 3.6, 0.7, 6.0, S.ivory, 'fblr'); b.box(x + 0.35, F + 0.7, z, 3.7, 0.1, 6.1, S.luna, 'fblrtd'); b.box(x - 1.65, F, z, 0.45, 0.38, 1.8, S.luna, 'fblrt'); for (const e of [-1, 1]) K.framed(b, faceTo(x - 1.45, z + e * 1.95, -pi / 2), -0.85, 0.85, F + 0.14, F + 0.6, GILT, PURPLE, { t: 0.07, h: 0.02 })
  b.at(x + 0.9, F + 0.8, z - 0.2, () => { for (const e of [-1, 1]) for (const k of [-1, 1]) b.limb([-0.32 * k, 0, e * 0.34], [0.32 * k, 0.64, e * 0.34], 0.05, 0.05, 0xf3e6c8, 4); b.box(0, 0.64, 0, 0.8, 0.12, 0.9, C.wine, 'fblrtd') }) // the folding ivory chair
  b.at(x - 0.2, F + 0.8, z + 2.0, () => { b.box(0, 0.74, 0, 0.75, 0.08, 1.5, C.wood, 'fblrtd'); for (const e of [-1, 1]) b.box(0, 0, e * 0.58, 0.55, 0.74, 0.09, C.wood, 'fblr'); for (const [u, w] of [[-0.4, 0.3], [0.1, -0.2]]) b.limb([0.1, 0.87, u], [-0.05, 0.87, u + 0.45], 0.07, 0.07, 0xf0e2c0, 5) })
  for (const e of [-1, 1]) { // the rods and axes of his attendants
    b.at(x - 1.0, F + 0.8, z + e * 2.75, () => { b.box(0, 0, 0, 0.36, 0.3, 0.36, S.luna); b.lathe([[0.13, 0.2], [0.13, 1.75], [0, 1.78]], 6, 0xb98a52); for (const y of [0.6, 1.1, 1.55]) b.lathe([[0.15, y], [0.15, y + 0.09]], 6, C.red); b.box(0, 1.75, 0, 0.06, 0.4, 0.06, C.wood); b.box(-0.16, 1.85, 0, 0.3, 0.26, 0.04, 0xb9b4a8) })
    b.at(42.6, F, z + e * 5.4, () => { b.box(0, 0.44, 0, 0.58, 0.1, 3.0, S.luna, 'fblrtd'); for (const f of [-1, 0, 1]) b.box(0, 0, f * 1.2, 0.44, 0.44, 0.26, S.ivory, 'fblr') })
  }
}
function freeing(b) { // where a slave becomes a citizen: a table with the felt caps, the rod, the list of names
  const x = 47.7, z = R.z
  b.at(x, F, z, () => { b.box(0, 0.78, 0, 0.95, 0.1, 2.6, C.wood, 'fblrtd'); for (const e of [-1, 1]) b.box(0, 0, e * 1.05, 0.7, 0.78, 0.12, C.wood, 'fblr'); for (let i = 0; i < 4; i++) b.at(-0.12 + (i % 2) * 0.24, 0.88, -0.95 + i * 0.34, () => b.lathe([[0.15, 0], [0.13, 0.13], [0, 0.26]], 7, 0xe9dcc0)); b.limb([-0.3, 0.92, 0.35], [0.2, 0.92, 1.15], 0.025, 0.02, 0xb98a52, 4); b.box(0.2, 0.88, 0.75, 0.42, 0.05, 0.55, 0x7a4329, 'fblrt'); b.box(0.2, 0.932, 0.75, 0.32, 0.004, 0.45, 0x3a2a22, 't') })
  for (const e of [-1, 1]) b.at(44.4, F, z + e * 5.2, () => { b.box(0, 0.44, 0, 2.6, 0.1, 0.58, S.luna, 'fblrtd'); for (const f of [-1, 1]) b.box(f * 1.0, 0, 0, 0.26, 0.44, 0.44, S.ivory, 'fblr') })
}
function tables(b, s) { // money changers and a bookseller under the walks
  const put = (z, fn) => b.at(34.9, F, z, () => { b.box(0, 0.8, 0, 0.9, 0.1, 1.9, C.wood, 'fblrtd'); for (const e of [-1, 1]) b.box(0, 0, e * 0.75, 0.66, 0.8, 0.12, C.wood, 'fblr'); fn(); b.box(1.0, 0, 0.1, 0.5, 0.5, 0.5, dim(C.wood, 0.9)) })
  put(4.6, () => { b.box(-0.1, 0.9, 0, 0.7, 0.02, 1.5, 0x3d6b56, 'fblrt'); for (let i = 0; i < 6; i++) b.at(-0.25 + (i % 2) * 0.3, 0.92, -0.55 + i * 0.21, () => b.lathe([[0.075, 0], [0.075, 0.05 + (i % 3) * 0.05], [0, 0.06 + (i % 3) * 0.05]], 6, i % 2 ? GILT : 0xd8d4c8)); b.box(0.1, 0, 1.4, 0.7, 0.5, 0.5, S.bronze) })
  put(9.4, () => { if (s < 0) for (let i = 0; i < 6; i++) b.limb([-0.3, 0.98 + (i > 3 ? 0.14 : 0), -0.6 + (i % 4) * 0.2], [0.25, 0.98 + (i > 3 ? 0.14 : 0), -0.6 + (i % 4) * 0.2], 0.08, 0.08, i % 2 ? 0xf0e2c0 : 0xd9b67e, 5); else { b.box(0, 0.9, 0, 0.1, 0.75, 0.1, S.bronze); b.box(0, 1.6, 0, 0.06, 0.05, 1.1, S.bronze); for (const e of [-1, 1]) b.at(0, 1.05, e * 0.5, () => b.lathe([[0, 0], [0.2, 0.07]], 7, GILT)); b.both(() => {}) } })
  if (s > 0) put(-33.5, () => { for (let i = 0; i < 3; i++) b.box(-0.05, 0.9, -0.55 + i * 0.5, 0.6, 0.05, 0.36, i % 2 ? 0x7a4329 : 0x5a3322) })
}
function courts(b) {
  for (const s of SIDES) {
    mirror(b, s, () => { walkIn(b, s); tables(b, s) })
    for (const e of [-1, 1]) lamp(b, s * 48.0, F + 3.2, R.z + e * 4.6, 8, 1)
    if (s < 0) for (const e of [-1, 1]) lamp(b, -45.0, F + 1.5, R.z + e * 3.9, 6, 0.8)
    lamp(b, s * 51.6, F + 4.6, R.z, 5, 0)
    for (const z of [colZ(2), colZ(5), colZ(16), colZ(18)]) K.torch(b, s * (D.back - 0.2), F + 3.6, z, (-s * pi) / 2, { power: 6, halo: 0.8 })
  }
}

// ------------------------------------------------------------------------------------------------------------ within: hall, entrance court, passage
function shutDoor(b, m, half, high, more = 0, slim = false) { // bronze leaves standing closed in front of a wall
  K.framed(b, m, -half - 0.4, half + 0.4, 0, high + 0.5, S.luna, S.bronze, { t: 0.4, h: 0.05 + more }); for (const e of [-1, 1]) for (const [p, q] of [[0.06, 0.46], [0.52, 0.94]]) K.framed(b, m, e * half * 0.5 - half * 0.38, e * half * 0.5 + half * 0.38, high * p, high * q, dim(S.bronze, 0.6), S.bronze, { t: 0.12, h: 0.1 + more }); pane(b, m, -0.03, 0.03, 0, high, 0.14 + more, dim(S.bronze, 0.35)); if (!slim) for (const e of [-1, 1]) on(b, m, e * 0.22, high * 0.49, 0.14 + more, () => b.lathe([[0.1, -0.1], [0.1, 0.02]], 6, GILT))
}
function vestibule(b) {
  const o = -(D.hall + D.thick), H = D.high, X = D.col - 0.4, G = D.gate, c0 = bendAt(-D.thick)[0], c1 = bendAt(o)[0], z = (d, x) => lineZ(d, x), bands = [[F, F + 0.3, S.luna, 0.08], [F + 0.3, F + 1.2, S.porphyry], [F + 1.2, F + 1.34, GILT, 0.04], [F + 1.34, H - 0.8, S.luna], [H - 0.8, H - 0.66, GILT, 0.05], [H - 0.66, H, PURPLE]]
  // ---- the bent hall: purple floor, white Dacians in its niches
  const cuts = [-X, -23, -19.2, -15.8, -c1, -c0, -8.6, -5.0, -1.9, 1.9, 5.0, 8.6, c0, c1, 15.8, 19.2, 23, X], tone = [S.porphyry, mix(S.porphyry, PAVO, 0.4)]
  for (let i = 0; i < cuts.length - 1; i++) for (let j = 0; j < 4; j++) { const [p, q] = [cuts[i], cuts[i + 1]], d = (k) => -D.thick + ((o + D.thick) * k) / 4; flat(b, [[p, z(d(j + 1), p)], [q, z(d(j + 1), q)], [q, z(d(j), q)], [p, z(d(j), p)]], F, b.jit(tone[(i + j) % 2], 0.05)) }
  flat(b, [[-G.half, D.face + D.thick], [G.half, D.face + D.thick], [G.half, D.face], [-G.half, D.face]], F, S.cipollino)
  const beams = 26; for (let i = 0; i < cuts.length - 1; i++) { const [p, q] = [cuts[i], cuts[i + 1]]; b.quad([p, H + 0.35, z(-D.thick, p)], [q, H + 0.35, z(-D.thick, q)], [q, H + 0.35, z(o, q)], [p, H + 0.35, z(o, p)], 0x6b3a24) }
  for (let i = 0; i < beams; i++) { const x = -X + ((i + 0.5) * 2 * X) / beams, za = z(-D.thick, x), zb = z(o, x); b.box(x, H, (za + zb) / 2, 0.36, 0.36, zb - za, b.jit(0x9a5a34, 0.06), 'lrd') }
  const f = faceTo(0, D.face + D.thick), g = faceTo(0, D.face - o, pi), dh = F + D.hallDoor.high
  K.veneer(b, f, -c0, c0, bands, { holes: [[-G.half, G.half, 0, upDoor]], du: 3 }); K.veneer(b, g, -c1, c1, bands, { holes: [...SIDES.map((e) => [e * D.hallDoor.x - D.hallDoor.half, e * D.hallDoor.x + D.hallDoor.half, 0, dh]), [-1.0, 1.0, F + 1.5, F + 6.0]], du: 3 })
  K.niche(b, g, 0, F + 1.5, 2.0, 4.5, 0.6, { back: 0x7a3a44, gable: true }); on(b, g, 0, F + 1.5, -0.05, () => b.at(0, 0, 0, () => victory(b, GILT, 0.5), 0, 3.4))
  for (const e of SIDES) { K.doorway(b, (u, v, h) => g(e * D.hallDoor.x + u, v + F, h), D.hallDoor.half, D.hallDoor.high, D.thick, { sill: S.cipollino }); K.slab(b, e * D.hallDoor.x - D.hallDoor.half, e * D.hallDoor.x + D.hallDoor.half, D.face - o - 0.02, D.face - o + D.thick + 0.05, F, S.cipollino); for (const u of [2.6, 10.6]) on(b, g, e * u, F, 0, () => K.pilaster(b, { w: 0.6, h: H - F - 0.7, out: 0.14, shaft: GREEN })); for (const u of [4.6, 8.8]) on(b, f, e * u, F, 0, () => K.pilaster(b, { w: 0.6, h: H - F - 0.7, out: 0.14, shaft: GREEN })) }
  for (const s of SIDES) mirror(b, s, () => {
    const l0 = wingLen(-D.thick), l1 = wingLen(o), a = bendAt(-D.thick), e = bendAt(o), cs = cos(D.bend), sn = sin(D.bend)
    const q = (u, v, h) => [a[0] + u * cs + h * sn, v, a[1] - u * sn + h * cs], w = (u, v, h) => [e[0] - u * cs - h * sn, v, e[1] + u * sn - h * cs] // the wall towards the square, seen from the hall; the outer one
    const ns = [2.6, 6.8, 11.0]
    K.veneer(b, q, 0, l0, bands, { du: 3 }); K.veneer(b, w, -l1, 0, bands, { holes: ns.map((u) => [-u - 0.8, -u + 0.8, F + 1.6, F + 5.0]), du: 3 })
    ns.forEach((u, i) => { K.niche(b, w, -u, F + 1.6, 1.6, 3.4, 0.55, { back: 0x4f3444, gable: true }); on(b, w, -u, F + 1.6, -0.22, () => b.at(0, 0, 0, () => K.dacian(b, { cap: i !== 1, left: i > 0, turn: [0.25, -0.15, 0.3][i], tunic: S.luna, cloak: S.ivory, trousers: S.ivory, hair: dim(S.luna, 0.62) }), 0, 2.75)) })
    for (const u of [4.7, 8.9, 12.6]) { on(b, w, -u, F, 0, () => K.pilaster(b, { w: 0.6, h: H - F - 0.7, out: 0.14, shaft: GREEN })); on(b, q, u, F, 0, () => K.pilaster(b, { w: 0.6, h: H - F - 0.7, out: 0.14, shaft: GREEN })) }
    for (const u of [2.7, 6.8, 10.8]) { K.framed(b, q, u - 1.35, u + 1.35, F + 1.8, H - 1.2, GILT, 0x7a3a44, { t: 0.12 }); on(b, q, u, F + 2.2, 0.18, () => b.at(0, 0, 0, () => K.trophy(b, { fine: 0, metal: S.bronze, cloth: C.wine }), 0, 4.2)) }
    const za = z(-D.thick, X), zb = z(o, X), n = faceTo(X - 0.05, (za + zb) / 2, -pi / 2), h = D.hallSide, hu = h.z - (za + zb) / 2; K.veneer(b, n, -(zb - za) / 2, (zb - za) / 2, bands, { holes: s < 0 ? [[hu - h.half, hu + h.half, 0, F + 4.4]] : [], du: 3 }); if (s > 0) shutDoor(b, (u, v, k) => n(hu + u, v + F, k), h.half, 4.4); else K.slab(b, X - 0.02, X + 0.86, h.z - h.half, h.z + h.half, F, S.cipollino)
  })
  for (const e of SIDES) for (const x of [4.6, 15.4]) { const p = x < 12 ? [x, D.face + D.thick, 0] : [15.4, z(-D.thick, 15.4), D.bend]; K.torch(b, e * p[0], F + 3.6, p[2] ? p[1] : p[1] + 0.14, e * p[2], { power: 8, halo: 0.9 }) }
  entrance(b); passage(b)
}
function entrance(b) { // the court with green columns and griffins
  const x = CO.x, z0 = CO.z0, z1 = CO.z1, y1 = F + CO.order, y2 = y1 + CO.beam, cz = CO.cz, cx = CO.cx, W = D.way, low = F - D.step
  // floor: green and rose slabs by turns under the walks, white in the open
  const nx = 12, nz = 8, dx = (2 * x) / nx, dz = (z1 - z0) / nz
  for (let i = 0; i < nx; i++) { const p = -x + i * dx; for (let j = 0; j < nz; j++) { const q = z0 + j * dz, a = max(p, -x), c = p + dx, mx = (a + c) / 2, mz = q + dz / 2; if (abs(mx) < cx - 0.3 && mz > cz + 0.3) continue; K.slab(b, a, c, q, q + dz, F, (i + j) % 2 ? K.marbled(b, 'cipollino', 0.5) : b.jit(ROSE, 0.07)) } }
  { const p = cx - 0.2, q = z0 + 2 * dz, n = 4, m = 5; K.slab(b, -p, p, q, z1, low - 0.012, 0xb09a78); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) K.slab(b, -p + (2 * p * i) / n + 0.02, -p + (2 * p * (i + 1)) / n - 0.02, q + ((z1 - q) * j) / m + 0.02, q + ((z1 - q) * (j + 1)) / m - 0.02, low, b.jit(dim(S.luna, 0.9), 0.03)); pane(b, faceTo(0, q), -p, p, low, F, 0, S.ivory); for (const e of [-1, 1]) pane(b, faceTo(e * p, (q + z1) / 2, (-e * pi) / 2), -(z1 - q) / 2, (z1 - q) / 2, low, F, 0, S.ivory) }
  // columns on their low plinths, beams with griffins
  const ord = orderOf(CO.order, 0.25)
  for (const [a, c] of courtCols) b.at(a, F, c, () => column(b, { ...ord, shaft: b.jit(GREEN, 0.05), fluted: false, sides: 9 }))
  const beamBox = (m, m2, a, c, un) => { K.beam(b, m, a, c, y1, CO.beam, { teeth: 0.5, out: 0.34, frieze: PURPLE, step: 3.2 }); K.beam(b, m2, -c, -a, y1, CO.beam, { plain: true, out: 0.2, step: 3.2 }) }
  const N1 = faceTo(0, cz + 0.27), N2 = faceTo(0, cz - 0.27, pi); beamBox(N1, N2, -cx - 0.27, cx + 0.27); pane(b, under(0, y1, cz), -cx - 0.27, cx + 0.27, -0.27, 0.27, 0, S.shade)
  griffins(b, N1, -cx + 0.35, cx - 0.35, y1 + 0.36, 0.32, 5)
  for (const e of [-1, 1]) { const mid = (cz - 0.27 + z1) / 2, l = (z1 - cz + 0.27) / 2, m = faceTo(e * (cx - 0.27), mid, (-e * pi) / 2), m2 = faceTo(e * (cx + 0.27), mid, (e * pi) / 2); beamBox(m, m2, -l, l); pane(b, under(e * cx, y1, mid), -0.27, 0.27, -l, l, 0, S.shade); const g0 = e > 0 ? -l + 0.7 : -l, g1 = e > 0 ? l : l - 0.7; griffins(b, m, g0, g1, y1 + 0.36, 0.32, 5) }
  // parapet with the gilded words
  const py = y2 + 0.02, ph = 1.35; for (const [m, m2, a, c] of [[faceTo(0, cz + 0.3), faceTo(0, cz - 0.1, pi), -cx + 0.3, cx - 0.3], ...[-1, 1].map((e) => { const mid = (cz + z1) / 2; return [faceTo(e * (cx - 0.3), mid, (-e * pi) / 2), faceTo(e * (cx + 0.1), mid, (e * pi) / 2), -(z1 - cz) / 2, (z1 - cz) / 2] })]) { K.veneer(b, m, a, c, [[py, py + 0.2, S.ivory, 0.06], [py + 0.2, py + ph, S.luna]], { du: 3 }); K.run(b, m, a - 0.0, c, [[0, py + ph - 0.02, 0.7], [0.18, py + ph + 0.12], [0.2, py + ph + 0.26], [-0.42, py + ph + 0.28]], S.ivory, { step: 4 }); pane(b, m2, a - 0.4, c + 0.4, y2 - 0.3, py + ph + 0.26, 0, S.ivory) }
  // walls
  const bands = [[F, F + 0.3, S.luna, 0.08], [F + 0.3, F + 1.2, 'cipollino'], [F + 1.2, F + 1.32, S.luna, 0.05], [F + 1.32, y2 - 0.6, 0xf0d9c4], [y2 - 0.6, y2 + 0.05, ROSE]], A = faceTo(0, z0 + 0.06), l = (z1 - z0) / 2, mz = (z0 + z1) / 2
  K.veneer(b, A, -x, x, bands, { holes: SIDES.map((e) => [e * D.hallDoor.x - D.hallDoor.half, e * D.hallDoor.x + D.hallDoor.half, 0, F + D.hallDoor.high]), du: 2.6 })
  for (const e of [-1, 1]) { const m = faceTo(e * x, mz, (-e * pi) / 2), u = e < 0 ? -(W.at - mz) : 0; K.veneer(b, m, -l, l, bands, { holes: e < 0 ? [[u - W.half, u + W.half, 0, F + W.high - 0.9]] : [], du: 2.6 }); for (const zz of e < 0 ? [35.6, 38.4, 41.0] : [35.6, 38.4, 41.2, 44.0]) K.framed(b, m, (e < 0 ? -1 : 1) * (zz - mz) - 0.95, (e < 0 ? -1 : 1) * (zz - mz) + 0.95, F + 1.7, y2 - 1.0, GREEN, 0xf7ead6, { t: 0.12 }) }
  K.framed(b, A, -2.6, 2.6, F + 1.6, F + 4.3, GREEN, 0x4f3444, { t: 0.14 }); on(b, A, 0, F + 1.75, 0.16, () => b.at(0, 0, 0, () => K.trophy(b, { cloth: PURPLE }), 0, 2.4)); for (const e of [-1, 1]) on(b, A, e * 1.6, F + 1.75, 0.18, () => b.at(0, 0, 0, () => K.dacian(b, { cap: e > 0, tunic: S.luna, cloak: VIOLET, turn: -e * 0.3, fine: 0 }), 0, 1.9))
  // the great door that once led straight to Augustus's forum: shut
  const Q = faceTo(0, z1 + 0.05, pi); K.veneer(b, Q, -x, x, bands, { du: 2.6 }); K.veneer(b, Q, -x, x, [[y2 + 0.05, CO.high - 0.25, 0xf0d9c4]], { du: 3 }); shutDoor(b, (u, v, h) => Q(u, v + low, h), 1.9, 4.6, 0.05); for (const e of [-1, 1]) on(b, Q, e * 2.75, low, 0.5, () => { b.box(0, 0, 0, 0.8, 0.5, 0.8, S.ivory, 'fblrt'); b.at(0, 0.5, 0, () => column(b, { ...orderOf(4.6, 0.25), shaft: b.jit(GREEN, 0.05), fluted: false, slim: true })) }); on(b, Q, 0, low + 5.1, 0, () => { b.box(0, 0, 0.5, 6.6, 0.55, 1.1, S.luna, 'flrtd'); b.tri([-3.3, 0.55, 1.0], [3.3, 0.55, 1.0], [0, 1.65, 1.0], ROSE); const k = faceTo(0, 1.0); for (const e of [-1, 1]) bar(b, k, e * 3.45, 0.62, 0, 1.75, 0.22, 0.24, S.luna) })
  // ceilings of the walks
  K.coffers(b, under(0, y1 + 0.5, 0), -x, x, z0, cz - 0.27, { nu: 10, nv: 1, deep: 0.22, rim: 0.2, back: ROSE }); for (const e of [-1, 1]) K.coffers(b, under(0, y1 + 0.5, 0), e < 0 ? -x : cx + 0.27, e < 0 ? -cx - 0.27 : x, cz - 0.27, z1, { nu: 2, nv: 5, deep: 0.22, rim: 0.2, back: ROSE })
  for (const [px, pz, yaw] of [[-3.9, z0, 0], [3.9, z0, 0], [x, 39.8, -pi / 2], [-x, 39.8, pi / 2]]) K.torch(b, px, F + 2.9, pz, yaw, { power: 6, halo: 0.8 })
}
function griffins(b, m, u0, u1, v, h, n) { // tripods between pairs of griffins, gilt on purple
  const w = (u1 - u0) / n, o = 0.07, q = (u, s, pts, c, d = 0) => { const p = pts.map(([a, k]) => m(u + s * a * h, v + k * h, o + d)); for (let i = 1; i < p.length - 1; i++) s > 0 ? b.tri(p[0], p[i], p[i + 1], c) : b.tri(p[0], p[i + 1], p[i], c) }
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w; q(u, 1, [[-0.3, 0.62], [0.3, 0.62], [0.36, 0.86], [-0.36, 0.86]], GILT); for (const e of [-1, 1]) q(u, e, [[0.2, 0], [0.3, 0], [0.24, 0.62], [0.12, 0.62]], GILT)
    for (const e of [-1, 1]) { q(u, e, [[0.62, 0.2], [1.5, 0.12], [1.62, 0.42], [0.72, 0.62]], S.luna); q(u, e, [[0.66, 0.0], [0.8, 0.0], [0.86, 0.3], [0.68, 0.3]], S.luna); q(u, e, [[1.34, 0.0], [1.5, 0.0], [1.6, 0.36], [1.36, 0.36]], S.luna); q(u, e, [[0.56, 0.5], [0.84, 0.45], [0.82, 0.92], [0.5, 0.86]], S.luna, 0.01); q(u, e, [[0.9, 0.42], [1.2, 0.4], [1.6, 1.0], [1.0, 0.86]], GILT, 0.015) }
  }
}
function passage(b) { // from Augustus's door: a plain room with one long painted wall
  const W = D.way, x0 = W.x0 + 0.8, x1 = -CO.x - 0.8, mid = (x0 + x1) / 2, l = (x1 - x0) / 2, h = W.high, ax = D.augustus.x
  K.paving(b, { x0: W.x0, x1: x1 - 0.68 + 0.02, z0: W.z0, z1: W.z1 + 0.1, y: 0.02, nx: 14, nz: 4, joint: 0.02, bed: 0x8f7b62, color: (i, j) => b.jit((i + j) % 3 ? S.travertine : S.peperino, 0.05) })
  for (const [i, x] of [x1 - 0.68, x1 - 0.34].entries()) { const y = i * D.step; b.quad([x, y, W.z1], [x, y, W.z0], [x, y + D.step, W.z0], [x, y + D.step, W.z1].map((q) => q), S.ivory); b.quad([x, y, W.z0], [x, y, W.z1], [x, y + D.step, W.z1], [x, y + D.step, W.z0], S.ivory); K.slab(b, x, x + 0.36, W.z0, W.z1, y + D.step, S.luna) }
  K.slab(b, x1 - 0.02, x1 + 0.85, W.at - W.half, W.at + W.half, F, S.cipollino)
  const bands = [[0, 0.3, S.travertine, 0.06], [0.3, 1.4, 0x7a3a44], [1.4, 1.52, S.giallo, 0.03], [1.52, h - 0.7, 0xf0dcb8], [h - 0.7, h - 0.58, S.giallo, 0.03], [h - 0.58, h, 0x7a3a44]], A = faceTo(mid, W.z0), Q = faceTo(mid, W.z1 + 0.06, pi), du = mid - ax
  K.veneer(b, A, -l, l, bands, { du: 3 }); K.veneer(b, Q, -l, l, bands, { holes: [[du - D.augustus.half - 0.5, du + D.augustus.half + 0.5, 0, D.augustus.high + 0.6]], du: 3 })
  for (const [yaw, x, hole, half] of [[pi / 2, x0, W.at, W.half], [-pi / 2, x1, W.at, W.half]]) { const m = faceTo(x, (W.z0 + W.z1) / 2, yaw), u = (yaw > 0 ? -1 : 1) * (hole - (W.z0 + W.z1) / 2), w = (W.z1 - W.z0) / 2; K.veneer(b, m, -w, w + 0.06, bands, { holes: [[u - half, u + half, 0, 4.4 + (yaw < 0 ? 0.34 : 0)]], du: 3 }); if (yaw < 0) K.doorway(b, (p, v, k) => m(u + p, v + F, k), half, 4.4, 0.8, { sill: S.cipollino }) }
  K.joists(b, under(0, h, 0), x0 - 0.8, x1, W.z0, W.z1 + 0.1, { n: 15, deep: 0.3, wide: 0.26 })
  { // the war in Dacia, painted like the pictures carried in a triumph: river, bridge, hill town, wagons
    const o = 0.09, p = (u0, u1, v0, v1, c, k = 0) => pane(b, A, u0, u1, v0, v1, o + k, c); K.framed(b, A, -7.2, 7.2, 1.9, 4.2, 0x7a4329, 0xe9cf9a, { t: 0.12, h: 0.03 })
    p(-7.05, 7.05, 2.05, 2.5, 0x5f97a0, 0.01); for (let i = 0; i < 9; i++) { const u = -6.6 + i * 0.82; p(u, u + 0.2, 2.2, 2.95, 0xb98a52, 0.02); b.tri(A(u - 0.3, 2.95, o + 0.02), A(u + 0.5, 2.95, o + 0.02), A(u + 0.1, 2.72, o + 0.02), 0xb98a52) } p(-7.05, 0.7, 2.95, 3.1, 0x9a5a34, 0.03)
    for (const [u, w, h2, c] of [[3.0, 2.6, 1.2, 0x8a9a4c], [5.4, 2.6, 1.55, 0x6f8a3c]]) b.tri(A(u - w / 2, 2.5, o + 0.02), A(u + w / 2, 2.5, o + 0.02), A(u, 2.5 + h2, o + 0.02), c); p(4.9, 5.9, 3.35, 3.75, 0xc9a877, 0.03); for (const u of [4.9, 5.35, 5.75]) p(u, u + 0.15, 3.75, 3.92, 0xc9a877, 0.03)
    for (let i = 0; i < 10; i++) { const u = -6.6 + i * 0.7; p(u, u + 0.24, 3.1, 3.5, [0xa8302c, 0x8d5876, 0x7a4329][i % 3], 0.04); p(u + 0.05, u + 0.19, 3.5, 3.64, 0xd99a6a, 0.04); if (i % 3 === 0) p(u + 0.27, u + 0.31, 3.1, 3.95, 0x7a4329, 0.045) }
  }
  for (const x of [-23.4, -14.6]) K.torch(b, x, 3.0, W.z0, 0, { power: 6, halo: 0.7 })
}

// ------------------------------------------------------------------------------------------------------------ stand-ins
// Shown while `courts` and `vestibule` are not loaded: every door shut.
function shut(b) {
  for (const s of SIDES) mirror(b, s, () => {
    const m = faceTo(D.back + 0.05, 0, -pi / 2), lo = colZ(R.from) + 0.45, hi = colZ(R.from + R.bays) - 0.45, o = faceTo(D.back + D.wall - 0.25, 0, pi / 2)
    K.veneer(b, m, -46.85, D.end, [[F, F + 1.2, PAVO], [F + 1.2, TOP - 0.76, S.luna], [TOP - 0.76, TOP, VIOLET], [TOP, BEAM, S.ivory]], { du: 99 })
    pane(b, m, lo, hi, F, TOP, 0.06, 0x7a3a5c); for (let i = 0; i < 18; i++) pane(b, m, lo + ((hi - lo) * i) / 18, lo + ((hi - lo) * (i + 0.45)) / 18, F, TOP, 0.09, 0x6b3050) // purple curtains
    for (let i = R.from + 1; i < R.from + R.bays; i++) b.box(D.back - 0.12, F, colZ(i), 0.36, D.order, 0.78, S.luna, 'fbl')
    for (const [q, u] of [[m, D.side.z], [o, -D.side.z]]) shutDoor(b, (p, v, h) => q(u + p, v + F, h), D.side.half, D.side.high, 0, true)
    for (const i of [1, 3, 5, 16, 18]) K.framed(b, m, colZ(i) + 0.56, colZ(i) + 2.28, F + 1.7, TOP - 1.25, S.luna, 0x6b4356, { t: 0.12 })
    const ex = (D.col + 0.4 + D.back) / 2, E = faceTo(ex, D.end + 0.3, pi), Y = faceTo(ex, D.end + 0.5); K.veneer(b, E, -4.5, 4.5, [[F, F + 1.2, PAVO], [F + 1.2, BEAM, S.luna]], { du: 99 }); for (const c of D.tail) { shutDoor(b, (u, v, h) => E(ex - c + u, v + F, h), D.tailHalf, 4.4, 0, true); if (s < 0) shutDoor(b, (u, v, h) => Y(c - ex + u, v + F, h), D.tailHalf, 4.4, 0, true) }
    K.slab(b, D.col + 0.7, D.back + 0.1, -46.85, D.end, F - 0.02, S.giallo); for (let i = -1; i < 11; i++) for (const k of [0, 1, 2]) K.slab(b, 28.35 + k * 2.78, 30.85 + k * 2.78, max(-46.8, colZ(2 * i) + 0.2), min(D.end - 0.05, colZ(2 * i + 2) - 0.2), F, mix(PAVO, PURPLE, k === 1 ? 0.1 : 0.3))
    pane(b, under(0, BEAM, 0), D.col + 0.34, D.back, -46.85, D.end, 0, S.ivory); for (const k of [0, 1, 2]) pane(b, under(0, BEAM, 0), 28 + k * 2.95, 30.3 + k * 2.95, -46.5, D.end - 0.3, 0.03, PURPLE)
    if (s < 0) shutDoor(b, (u, v, h) => faceTo(D.col, D.hallSide.z, pi / 2)(u, v + F, h), D.hallSide.half, 4.4, 0, true)
  })
  shutDoor(b, (u, v, h) => faceTo(0, D.face + 0.45, pi)(u, v + F, h), D.gate.half, D.gate.high)
  const W = D.way; shutDoor(b, (u, v, h) => faceTo(W.x0 + 0.4, W.at, -pi / 2)(u, v, h), W.half, 4.4, 0, true); shutDoor(b, (u, v, h) => faceTo(D.augustus.x, 46.3)(u, v, h), D.augustus.half, 4.4, 0, true)
  // the entrance court from above
  K.slab(b, -CO.x, CO.x, CO.z0, CO.z1, F - D.step, dim(S.luna, 0.9)); const y = F + CO.order; for (const [a, c] of courtCols) b.box(a, F - D.step, c, 0.45, CO.order + D.step, 0.45, GREEN, 'fblr')
  b.box(0, y, CO.cz, 2 * CO.cx + 0.5, CO.beam + 1.6, 0.6, S.luna, 'fbtd'); for (const e of [-1, 1]) { b.box(e * CO.cx, y, (CO.cz + CO.z1) / 2, 0.6, CO.beam + 1.6, CO.z1 - CO.cz, S.luna, 'lrtd'); pane(b, faceTo(e * (CO.x - 0.5), (CO.z0 + CO.z1) / 2, (-e * pi) / 2), -6.2, 6.2, 0, y + 1, 0, 0xf0d9c4) } pane(b, faceTo(0, CO.z0 + 0.3), -CO.x, CO.x, 0, y + 1, 0, 0xf0d9c4); pane(b, faceTo(0, CO.z1, pi), -CO.x, CO.x, 0, CO.high - 0.25, 0, 0xf0d9c4)
}
function basilica(b) { // not for the game: a plain block where the Basilica Ulpia will stand
  const c = 0xe6dcc6, z = -52.5; for (let i = 0; i < 3; i++) b.box(0, 0, z + 0.1 + (2 - i) * 1.4 + 2.0, 53, 0.17 * (i + 1) + 0.05, 1.45, dim(c, 0.95 + i * 0.02), 'fblrt')
  b.box(0, 0, z - 7, 107.5, 13.5, 14, c); b.box(0, 13.5, z - 9, 78, 5, 9, dim(c, 0.94)); for (const [x, w] of [[0, 14], [-17, 7], [17, 7]]) { b.box(x, 0.5, z + 2.0, w, 9.6, 3.6, dim(c, 0.9), 'fblr'); b.box(x, 10.1, z + 2.0, w + 0.6, 1.8, 4, c, 'fblrtd') }
}

export default {
  id: 'trajan', kind: 'grand', name: 'Forum of Trajan', sub: 'Imperial forums, finished about AD 117', notes: [
    { kind: 'known', text: 'The biggest imperial forum opened in AD 112; builders were busy until about 117. Loot from the war in Dacia, today’s Romania, paid for it: gilded words said “ex manubiis”, from the spoils.' },
    { kind: 'known', text: 'Statues of Dacian prisoners stood in this forum, hands crossed, some in the soft cap of nobles. Round shields with portraits hung here too. Many pieces survive.' },
    { kind: 'likely', text: 'The great purple-veined prisoners stand over the columns beside the shields, as in most reconstructions. Archaeologists now doubt it: two of the biggest were found inside the basilica.' },
    { kind: 'known', text: 'Trajan’s bronze horse stood off the middle, 10 to 12 metres high with its base. Seeing it in 357, Constantius II said he could copy only the horse.' },
    { kind: 'likely', text: 'The entrance wall bends in three parts. Its plan was dug up in 1998 to 2000; niches, shields, gilded figures and the chariot with six horses are pieced together from fragments and coins.' },
    { kind: 'known', text: 'Aulus Gellius saw gilded horses and army standards all along the roofs of the walks. Consuls judged cases in this forum.' },
    { kind: 'guessed', text: 'The words on the bent wall and on the rider’s base are guesses. The masons’ yard, stalls, bronze roofs and side passage are invented. Real walks probably had 27 columns a side, not 21.' },
    { kind: 'likely', text: 'In January 49 BC none of this existed. Builders cut deep into the Quirinal’s slope, as the Column’s inscription seems to say; an older street and houses underneath speak against a whole ridge.' },
  ],
  pieces: {
    square: { w: 54, d: 70, h: 10, versions: ['near', 'far'], cell: 0.35, reach: 8, draw: square },
    walks: { w: 110, d: 72, h: 20, versions: ['near', 'far'], cell: 0.4, reach: 9, draw: walks },
    front: { w: 56, d: 20, h: 22, versions: ['near', 'far'], cell: 0.3, reach: 9, draw: front },
    edge: { w: 117, d: 94, h: 11, versions: ['near', 'far'], cell: 0.42, reach: 8, draw: edge },
    courts: { w: 108, d: 72, h: 19, versions: ['near'], cell: 0.4, reach: 10, strength: 0.9, draw: courts },
    vestibule: { w: 56, d: 28, h: 10, versions: ['near'], cell: 0.3, reach: 10, strength: 0.9, draw: vestibule },
    shut: { w: 108, d: 94, h: 11, versions: ['near'], cell: 0.42, draw: shut },
    'basilica-stand-in': { w: 107.5, d: 20, h: 19, versions: ['near', 'far'], cell: 0.42, explorer: true, draw: basilica },
  },
}
