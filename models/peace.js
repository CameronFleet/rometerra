// The Temple of Peace as Septimius Severus rebuilt it, about AD 203 to 211. `garden`: the square with water, roses, trees, statues, altar and the dark columns of the entrance wall. `walks`: the three
// raised walks with their outer walls and recesses. `front`: porch, gable and the outside of the rear rooms. Seen from within: `hall` (Peace on her throne), `plan` (the marble plan of Rome).
// `shut` stands in for the last two. All measures come from D in gallery/plan/peace.js.
import { garland, hanging } from '../kit/kit.js'
import { C, P, dim, mix } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, COLS, BIG, colZ, colX, foot, statuesSide, statuesBack, railsSide, railBack, backRow, backRail, things, indoors, lampStands, inLamps, sitters, height } from '../gallery/plan/peace.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, hypot, max, min, round, floor } = Math
const { STONE: S, range, faceTo, under, on, pane, skin, lamp, bar, column, orderOf, slab } = K
const F = D.rise, SIDES = [1, -1], near = (b) => b.level === 2, both = (b, fn) => { for (const s of SIDES) b.at(0, 0, 0, () => fn(s), 0, [s, 1, 1]) }
const fleck = (a, c = 0) => { const v = sin(a * 12.9898 + c * 78.233) * 43758.5453; return v - floor(v) }
const WHITE = S.luna, PINK = 0xf8cfbd, ROSE = 0xefb9a8, GREEN = 0xd3ead8, LEAFY = 0x86b39a, BLUSH = 0xe9b79f, AFRICAN = 0x6b3540, SAND = 0xe2c494, SOIL = 0x8a6242, STUCCO = [1.1, 1.0, 0.76], BRICK = 0xbd7c5a, STONEY = 0x9d9484
const WATER = 0x2f9aa6, DEEP = 0x23808f, SHINE = 0x8fd6d2, BRONZE = 0x7a5a36, PATINA = 0x5f8270, GILT = S.gilt, BASANITE = 0x3f4a48
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], MARBLE = [[1.1, 1.05, 0.84], [1.0, 0.95, 0.76], [0.94, 0.9, 0.74], [1.06, 1.0, 0.78]]
const FILM = mix(WATER, 0xe8f4ee, 0.13)
const LEAF = [0x4a7a3c, 0x669a48, 0x8ab558], BLOOM = [0xd8345c, 0xe8587a, 0xc02850, 0xf08aa0], OLIVE = [0x64754c, 0x8a9c6a, 0xb4c08c]
const post = (b, h, r, c, cap) => { b.lathe([[r * 1.08, 0], [r, h - cap]], 3, c, 0, tau, pi / 3); if (cap) b.box(0, h - cap, 0, 2.7 * r, cap, 2.7 * r, WHITE, 'flr') } // a column seen from far off
// ------------------------------------------------------------------------------------------------------------ plants
function clump(b, x, y, z, rx, ry, rz, tones, s = 0, n = 7) { // a leafy ball with a ragged outline
  const L = [[-0.75, 0.55], [-0.1, 1], [0.55, 0.78]], p = L.map(([v, r], j) => range(n).map((i) => { const a = ((i + (j % 2) / 2) / n) * tau + s, q = r * (0.84 + 0.36 * fleck(i + s, j + 1)); return [x + sin(a) * rx * q, y + ry * (v + 0.22 * (fleck(i, s + j) - 0.5)), z + cos(a) * rz * q] })), top = [x, y + ry, z], low = [x, y - ry, z]
  const t = (i, j) => tones[min(tones.length - 1, floor(fleck(i * 3 + s, j) * 1.4 + j * 0.62))]
  for (let i = 0; i < n; i++) { const m = (i + 1) % n; b.tri(low, p[0][m], p[0][i], tones[0], 0.6, 0.75, 0.75); for (const j of [0, 1]) { b.tri(p[j][i], p[j][m], p[j + 1][i], t(i, j), 0.85, 0.85, 1.02); b.tri(p[j][m], p[j + 1][m], p[j + 1][i], t(i + 9, j), 0.85, 1.02, 1.02) } b.tri(p[2][i], p[2][m], top, t(i, 2), 1, 1, 1.08) }
}
function bloom(b, x, y, z, r, c, out = 0) { b.at(x, y, z, () => b.lathe([[r * 1.08, 0, 0.8], [0, r * 0.8, 1.1]], 3, c), fleck(x, z) * 3, 1, 0, out) }
// Gallic roses in a row along z, knee to hip high: x the middle, from z0 to z1.
function hedge(b, x, z0, z1, s, side) {
  const w = (D.hedge[1] - D.hedge[0]) / 2 + 0.05, n = near(b) ? round((z1 - z0) / 1.0) : 1, prof = [[-w * 0.85, 0.02], [-w, 0.42], [0, 0.78], [w, 0.42], [w * 0.85, 0.02]]
  if (!near(b)) return b.box(x, 0, (z0 + z1) / 2, 2 * w, 0.72, z1 - z0, 0x6f8f4c, side > 0 ? 'rt' : 'lt')
  const R = range(n + 1).map((i) => prof.map(([u, v], j) => { const e = i % n ? 1 : 0.8; return [x + u * e * (1 + 0.24 * (fleck(i + s, j) - 0.5)), v * (j === 2 ? 1 + 0.3 * (fleck(i, s) - 0.5) : 1 + 0.2 * (fleck(i, s + j) - 0.5)), z0 + ((z1 - z0) * i) / n + (i % n ? 0.3 * (fleck(i, s + 7 + j) - 0.5) : 0)] }))
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) b.quad(R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1], LEAF[floor(fleck(i + s, j + 3) * 1.6) + (j === 1 || j === 2 ? 1 : 0)], 0.75, 0.75, 1, 1)
  for (const i of [0, n]) for (const j of [0, 1, 2]) { const q = [R[i][0], R[i][j + 1], R[i][j + 2]]; b.tri(...(i ? q : q.reverse()), LEAF[1]) }
  const m = round((z1 - z0) * 2.5)
  for (let i = 0; i < m; i++) { const z = z0 + 0.25 + ((z1 - z0 - 0.5) * (i + 0.6 * fleck(i, s))) / m, e = (i % 3) - 1; bloom(b, x + e * w * 0.72, e ? 0.58 : 0.74, z, 0.085 + 0.045 * fleck(i, s + 5), BLOOM[floor(fleck(i, s + 9) * 4)], -e * 0.8) }
}
function olive(b, x, z, s) { // an old tree in a ring of marble to sit on
  b.at(x, 0, z, () => {
    const r = D.bench
    if (!near(b)) { b.lathe([[r, 0], [r, 0.5], [0, 0.5]], 5, WHITE); b.lathe([[0.26, 0.5], [0.18, 2.2]], 3, 0x8d7b66); b.lathe([[0.5, 2.1], [1.9, 2.9], [0, 4.5]], 5, OLIVE[1], 0, tau, s); return }
    b.lathe([[r - 0.1, 0, 0.7], [r - 0.1, 0.36, 0.8], [r, 0.38], [r, 0.5], [0.68, 0.5], [0.68, 0.4]], 14, [S.shade, WHITE, WHITE, S.ivory, S.shade]); b.lathe([[0.68, 0.42], [0, 0.46]], 8, SOIL)
    const T = [[[0, 0.3, 0], [0.12, 1.3, 0.05], 0.3, 0.22], [[0.12, 1.3, 0.05], [0.85, 2.7, 0.3], 0.17, 0.08], [[0.1, 1.2, 0.05], [-0.7, 2.6, 0.35], 0.18, 0.08], [[0.08, 1.35, 0], [0.05, 2.8, -0.8], 0.15, 0.07]]
    for (const [p, q, u, v] of T) b.limb(p, q, u, v, 0x8d7b66, 6, false)
    b.sway(0.04, () => { for (const [i, [X, Y, Z, R, H]] of [[1.0, 3.0, 0.4, 0.95, 0.7], [-0.95, 3.0, 0.5, 0.92, 0.7], [0.1, 3.0, -1.0, 0.95, 0.72], [0.1, 3.8, 0.05, 1.1, 0.8], [0.15, 2.95, 1.15, 0.7, 0.55]].entries()) clump(b, X, Y, Z, R, H, R, OLIVE, s + i * 1.7) })
  }, s)
}
// ------------------------------------------------------------------------------------------------------------ water
function basin(b, x, z0, z1, s) { // a long low platform with a thin sheet of water running over it
  const p = D.pool, q = p - 0.13, h = 0.4, y = 0.42
  if (!near(b)) { slab(b, x - p, x + p, z0, z1, h, WHITE); b.lit(0.3, () => slab(b, x - q, x + q, z0 + 0.2, z1 - 0.2, h + 0.05, FILM)); return }
  b.box(x, 0, (z0 + z1) / 2, 2 * p, h - 0.1, z1 - z0, S.shade, 'fblr'); b.frame([[0, h - 0.1, 0.8], [0.05, h - 0.08], [0.05, h], [-0.14, h]], x - p, x + p, z0, z1, WHITE, 9)
  const n = 4, Z = (i) => z0 + 0.13 + ((z1 - z0 - 0.26) * i) / n, film = [FILM, mix(FILM, DEEP, 0.16)]
  b.lit(0.22, () => {
    for (let i = 0; i < n; i++) { const m = 0.12 * (fleck(i, s) - 0.5); b.quad([x - q, y, Z(i + 1)], [x + m, y, Z(i + 1)], [x + m, y, Z(i)], [x - q, y, Z(i)], film[round(fleck(i, s + 1))]); b.quad([x + m, y, Z(i + 1)], [x + q, y, Z(i + 1)], [x + q, y, Z(i)], [x + m, y, Z(i)], film[round(fleck(i, s + 2))]) }
    for (let i = 0; i < 7; i++) { const z = z0 + 0.6 + ((z1 - z0 - 1.2) * i) / 6, c = x + (fleck(i, s + 3) - 0.5) * 0.7, w = 0.14 + 0.24 * fleck(i, s); b.quad([c - w, y + 0.02, z + 0.02], [c, y + 0.02, z + 0.075], [c + w, y + 0.02, z], [c, y + 0.02, z - 0.03], SHINE) }
  })
}
// ------------------------------------------------------------------------------------------------------------ sculpture. Feet on y = 0, looking +z unless told
const person = (b, h, what, c, robe = c, o = {}) => b.at(0, 0, 0, () => K.figure(b, what, { stone: c, robe, cloak: robe, metal: c, leather: c, fine: 0, ...o }), 0, h)
function ox(b, c, horn = c) { // 1.45 to the shoulder, looking +x
  if (!near(b)) { b.box(0, 0.6, 0, 1.6, 0.75, 0.62, c, 'fblrt'); b.box(1.05, 1.0, 0, 0.6, 0.45, 0.34, c, 'fblrt'); for (const x of [-0.6, 0.6]) b.box(x, 0, 0, 0.24, 0.6, 0.5, c, 'fb'); return }
  b.at(0, 1.0, 0, () => b.lathe([[0, -0.86], [0.3, -0.78], [0.37, -0.35], [0.4, 0.05], [0.36, 0.45], [0.3, 0.76], [0, 0.88]], 8, c), 0, 1, 0, -pi / 2)
  for (const x of [-0.6, 0.55]) for (const e of SIDES) { b.limb([x, 0.9, e * 0.19], [x + 0.03, 0.42, e * 0.2], 0.15, 0.075, c, 5, false); b.limb([x + 0.03, 0.42, e * 0.2], [x, 0, e * 0.2], 0.07, 0.085, c, 5, false) }
  b.limb([0.6, 1.15, 0], [1.06, 1.42, 0], 0.3, 0.18, c, 6, false); b.limb([0.96, 1.48, 0], [1.46, 1.16, 0], 0.18, 0.1, c, 6); b.limb([-0.82, 1.2, 0], [-0.95, 0.4, 0.05], 0.045, 0.03, c, 4, false)
  for (const e of SIDES) { b.limb([1.04, 1.52, e * 0.12], [1.14, 1.62, e * 0.32], 0.05, 0.04, horn, 4, false); b.limb([1.14, 1.62, e * 0.32], [1.24, 1.84, e * 0.3], 0.04, 0.008, horn, 4, false); b.box(1.0, 1.36, e * 0.24, 0.07, 0.07, 0.2, c, 'fblrtd') }
}
function reclining(b, c, robe, o = {}) { // about 2.6 long, head towards -x, propped on one arm, looking +z
  if (!near(b)) { b.box(0.3, 0, 0, 1.9, 0.45, 0.6, robe, 'fblrt'); b.box(-0.6, 0, 0, 0.6, 1.0, 0.45, c, 'fblrt'); b.box(-0.72, 1.0, 0.04, 0.3, 0.38, 0.32, c, 'fblrt'); return }
  b.limb([0, 0.3, 0.02], [0.78, 0.62, 0], 0.22, 0.16, robe, 6, false); b.limb([0.78, 0.62, 0], [1.3, 0.12, 0.05], 0.15, 0.09, robe, 6, false); b.limb([0, 0.24, 0.2], [0.8, 0.2, 0.34], 0.2, 0.14, robe, 6, false); b.limb([0.8, 0.2, 0.34], [1.45, 0.1, 0.36], 0.13, 0.08, c, 6)
  b.blob(0.0, 0.26, 0.08, 0.34, 0.27, 0.3, robe, 7); b.limb([0, 0.28, 0.05], [-0.5, 0.86, 0], 0.27, 0.3, c, 7); b.blob(-0.55, 0.92, 0, 0.27, 0.17, 0.33, c, 7)
  b.limb([-0.6, 1.0, 0], [-0.66, 1.2, 0.03], 0.09, 0.085, c, 5, false); b.blob(-0.68, 1.33, 0.05, 0.155, 0.19, 0.17, c, 7); b.at(-0.7, 1.4, 0.0, () => b.lathe([[0.19, -0.08, 0.7], [0.18, 0.06], [0, 0.15]], 7, dim(c, 0.72)))
  if (o.beard) b.at(-0.66, 1.2, 0.17, () => b.lathe([[0, -0.24], [0.1, -0.04], [0.09, 0.06]], 5, dim(c, 0.8)))
  b.limb([-0.68, 0.94, -0.22], [-0.98, 0.5, -0.12], 0.1, 0.08, c, 5, false); b.limb([-0.98, 0.5, -0.12], [-0.92, 0.08, 0.22], 0.08, 0.06, c, 5); b.limb([-0.4, 0.96, 0.28], [0.02, 0.62, 0.42], 0.1, 0.08, c, 5, false); b.limb([0.02, 0.62, 0.42], [0.5, 0.6, 0.36], 0.075, 0.055, c, 5)
}
// A child, 1 tall. how: 0 stands, 1 sits, 2 climbs. hands: where both hands reach.
function kid(b, x, y, z, a, h, c, how = 0, hands = [[-0.2, 0.36, 0.14], [0.22, 0.78, 0.08]]) {
  b.at(x, y, z, () => {
    const t = how === 1 ? 0.06 : 0.36, n = 3
    for (const e of SIDES) { if (how === 1) b.limb([e * 0.07, 0.1, 0], [e * 0.13, 0.05, 0.36], 0.075, 0.05, c, n, false); else b.limb([e * 0.07, t + 0.05, 0], [e * 0.11, how && e > 0 ? 0.16 : 0, how && e > 0 ? 0.14 : 0.02], 0.075, 0.055, c, n, false); b.limb([e * 0.1, t + 0.3, 0], [hands[(e + 1) / 2][0], hands[(e + 1) / 2][1] - 0.36 + t, hands[(e + 1) / 2][2]], 0.05, 0.035, c, n, false) }
    b.lathe([[0.1, t, 0.7], [0.13, t + 0.18], [0.04, t + 0.38]], 5, c); b.at(0, t + 0.48, 0.015, () => b.lathe([[0, -0.13], [0.12, -0.05], [0.12, 0.06], [0, 0.14]], 5, c))
  }, a, h, how === 2 ? 0.35 : 0)
}
function nile(b) { // the river as an old man, with sixteen children for the sixteen cubits of a good flood
  const N = D.nile, h = N.h, c = BASANITE, pale = mix(BASANITE, 0x8aa39a, 0.35)
  b.at(N.x, 0, N.z, () => {
    b.box(0, 0, 0, N.w, 0.16, N.d, S.shade, 'fblrt'); b.box(0, 0.16, 0, N.w - 0.3, h - 0.3, N.d - 0.3, WHITE, 'fblr'); b.box(0, h - 0.14, 0, N.w - 0.1, 0.14, N.d - 0.1, S.ivory, 'fblrtd')
    if (near(b)) for (const yaw of [0, pi]) { const m = faceTo(0, (N.d - 0.3) / 2 * (yaw ? -1 : 1), yaw); for (let i = 0; i < 9; i++) { const u = -2.0 + i * 0.5; b.quad(m(u - 0.25, 0.36, 0.025), m(u, 0.28, 0.025), m(u + 0.25, 0.36, 0.025), m(u, 0.5, 0.025), i % 2 ? 0x6fa7ae : 0x4c8f9b) } }
    b.at(0.05, h, -0.1, () => reclining(b, c, pale, { beard: true }), 0, 1.4)
    if (!near(b)) return
    b.at(-1.7, h, 0.25, () => { b.box(0, 0, 0, 0.8, 0.3, 0.6, c, 'fblrt') }) // the rock he leans on
    // horn of plenty in his arm, and a small crocodile by his feet
    b.limb([0.55, h + 0.75, 0.5], [0.05, h + 1.35, 0.42], 0.06, 0.2, pale, 6, false); for (const [x, y, q] of [[0, 1.44, 0], [-0.12, 1.4, 1], [0.1, 1.38, 2]]) b.blob(x, h + y, 0.42, 0.1, 0.1, 0.1, [0xc9a24a, 0x9c4a50, 0x8aa050][q], 5)
    b.limb([1.35, h + 0.1, 0.72], [2.15, h + 0.08, 0.78], 0.12, 0.05, pale, 5); b.limb([1.35, h + 0.1, 0.72], [0.95, h + 0.08, 0.7], 0.1, 0.05, pale, 5)
    // x, y, z, turn, how
    const K16 = [[-1.95, 0, 0.72, 0.3, 0], [-1.35, 0, 0.72, -0.2, 1], [-0.8, 0, 0.8, 0.4, 0], [-0.3, 0, 0.72, -0.3, 1], [0.2, 0, 0.84, 0.2, 0], [0.66, 0, 0.74, 0, 1], [1.2, 0.12, 0.72, 0.5, 1], [1.72, 0.1, 0.76, -0.5, 1], [-0.62, 1.3, 0.12, 0.2, 1], [0.42, 0.62, 0.5, pi - 0.3, 2], [1.05, 0.95, 0.0, 0.3, 1], [0.72, 0.8, -0.1, -0.5, 0], [2.1, 0, 0.1, 1.2, 0], [2.0, 0, -0.5, 1.4, 1], [-1.72, 0.3, 0.15, -0.6, 1], [-0.12, 0.55, 0.52, pi + 0.3, 2]]
    const up = [[-0.12, 0.92, 0.2], [0.14, 0.86, 0.22]]
    for (const [i, [x, y, z, a, how]] of K16.entries()) kid(b, x, h + y, z, a, 0.56 + 0.12 * fleck(i, 2), pale, how, how === 2 ? up : i % 3 ? undefined : [[-0.22, 0.74, 0.1], [0.2, 0.34, 0.16]])
  })
}
// What stands on the ten long bases: Gauls from Pergamon, boys, athletes. Bronze, some of it gilded.
const GROUP = [
  (b) => reclining(b, BRONZE, mix(BRONZE, PATINA, 0.5)), // a dying Gaul
  (b) => { b.at(-0.45, 0, 0, () => person(b, 2.0, 'hero', BRONZE, BRONZE, { spear: true })); b.at(0.6, 0, 0.05, () => { b.limb([0, 0.5, 0], [0.05, 1.0, 0.05], 0.2, 0.2, mix(BRONZE, PATINA, 0.6), 6); b.lathe([[0.4, 0, 0.7], [0.2, 0.55]], 7, mix(BRONZE, PATINA, 0.6)); b.blob(0.02, 1.22, 0.1, 0.12, 0.15, 0.13, BRONZE, 6); b.limb([-0.15, 0.95, 0.05], [-0.6, 1.2, 0.1], 0.06, 0.05, BRONZE, 4) }, 0.3) }, // a Gaul and his wife
  (b) => { const o = 0xd98a3a, g = [[0.1, 0.42, -0.02], [0.0, 1.0, 0.0], [-0.06, 1.42, 0.04]] // a small child hugging a goose as big as himself
    b.limb([0.3, 0.5, -0.05], [0.02, 0.72, 0], 0.27, 0.24, WHITE, 7); b.limb([0.02, 0.78, 0], g[1], 0.17, 0.085, WHITE, 6, false); b.limb(g[1], g[2], 0.085, 0.07, WHITE, 6, false); b.blob(-0.09, 1.46, 0.07, 0.1, 0.1, 0.13, WHITE, 6); b.limb([-0.1, 1.45, 0.16], [-0.14, 1.41, 0.38], 0.05, 0.012, o, 4)
    for (const e of SIDES) { b.limb([0.14 + e * 0.1, 0.4, 0], [0.12 + e * 0.12, 0.03, 0.04], 0.04, 0.03, o, 4, false); b.box(0.12 + e * 0.12, 0, 0.1, 0.16, 0.04, 0.24, o, 'fblrt') } b.limb([0.42, 0.52, -0.08], [0.88, 0.72, -0.12], 0.17, 0.02, WHITE, 4, false)
    b.both(() => { for (const i of [0, 1, 2]) b.quad([0.02 + i * 0.05, 0.82 - i * 0.12, 0.25], [0.3, 0.78 - i * 0.1, 0.27], [0.78 - i * 0.08, 0.66 - i * 0.12, 0.2], [0.3, 0.62 - i * 0.12, 0.28], i % 2 ? S.shade : S.ivory) })
    kid(b, -0.36, 0, 0.1, 0.9, 1.05, GILT, 0, [[0.1, 0.82, 0.42], [0.34, 0.74, 0.34]]) }, // the boy with the goose
  (b) => { // Ganymede and the eagle that carries him off: wings half open, its head over his shoulder
    const c = mix(BRONZE, 0x2f2a26, 0.35), d = mix(c, PATINA, 0.45); person(b, 1.72, 'hero', GILT, GILT, { spear: false })
    b.limb([0, 0.62, -0.3], [0.04, 1.3, -0.26], 0.13, 0.2, c, 6); b.limb([0.06, 1.28, -0.25], [0.3, 1.66, -0.1], 0.14, 0.09, c, 6, false); b.blob(0.33, 1.73, -0.04, 0.1, 0.1, 0.13, S.ivory, 6); b.limb([0.35, 1.73, 0.06], [0.38, 1.64, 0.22], 0.055, 0.015, GILT, 4)
    for (const e of SIDES) { b.limb([e * 0.08, 0.72, -0.2], [e * 0.2, 0.72, 0.1], 0.045, 0.035, GILT, 4)
      const E = [[0.12, 1.3], [0.4, 1.62], [0.7, 1.86], [0.92, 1.74], [1.1, 1.5], [1.24, 1.22], [1.34, 0.92]], L = [0.62, 0.78, 0.98, 1.06, 0.94, 0.74], z = (x) => -0.3 - 0.1 * x
      b.both(() => { for (let i = 0; i < 6; i++) { const [x, y] = E[i], [u, v] = E[i + 1], l = L[i], k = 0.1 * i; b.quad([e * x, y, z(x)], [e * u, v, z(u)], [e * (u - 0.05 + k * 0.1), v - l, z(u) - 0.05], [e * (x - 0.02), y - l + 0.1, z(x) - 0.05], i % 2 ? d : c); b.quad([e * x, y, z(x) + 0.03], [e * u, v, z(u) + 0.03], [e * u, v - 0.3, z(u) + 0.03], [e * x, y - 0.3, z(x) + 0.03], i % 2 ? dim(c, 1.25) : c) } })
      b.limb([e * 0.12, 1.3, -0.29], [e * 0.7, 1.86, -0.36], 0.05, 0.05, c, 4, false); b.limb([e * 0.7, 1.86, -0.36], [e * 1.1, 1.5, -0.4], 0.05, 0.03, c, 4, false) }
    b.both(() => { for (const i of [-1, 0, 1]) b.quad([i * 0.07 - 0.05, 0.7, -0.32], [i * 0.07 + 0.05, 0.7, -0.32], [i * 0.18 + 0.08, 0.16, -0.36], [i * 0.18 - 0.08, 0.16, -0.36], i ? d : c) })
  },
  (b) => { b.at(-0.35, 0, 0, () => person(b, 1.9, 'hero', BRONZE, BRONZE, { spear: false }), 1.2); b.at(0.35, 0, 0, () => person(b, 1.9, 'hero', PATINA, PATINA, { spear: false }), -1.2); b.limb([-0.3, 1.45, 0.12], [0.36, 1.4, 0.14], 0.07, 0.06, BRONZE, 5); b.limb([0.3, 1.5, -0.12], [-0.36, 1.35, -0.1], 0.07, 0.06, PATINA, 5) }, // wrestlers
  (b) => reclining(b, GILT, mix(GILT, BRONZE, 0.6)),
  (b) => { person(b, 2.05, 'hero', BRONZE, BRONZE, { spear: false }); b.at(0.44, 1.0, 0.22, () => b.lathe([[0.2, -0.03], [0.22, 0], [0.2, 0.03], [0, 0.04]], 9, GILT), 0.4, 1, pi / 2) }, // Pythocles, an athlete
  (b) => { person(b, 2.05, 'hero', WHITE, WHITE, { spear: false }); kid(b, 0.52, 1.15, 0.05, 0.3, 0.55, WHITE, 1); b.box(0.52, 0, 0, 0.3, 1.15, 0.3, S.ivory, 'fblr') }, // Hermes with a child, by Praxiteles
  (b) => { b.at(-0.55, 0, 0, () => person(b, 1.95, 'lady', WHITE, S.ivory), 0.3); b.at(0.5, 0, 0, () => person(b, 1.95, 'lady', WHITE, S.ivory), -0.3) },
  (b) => { b.at(-0.5, 0, 0, () => person(b, 1.95, 'king', BRONZE, mix(BRONZE, PATINA, 0.5))); b.at(0.65, 0, 0.1, () => { b.limb([0, 0.5, -0.4], [0, 0.6, 0.25], 0.17, 0.2, GILT, 6); b.limb([0, 0.7, 0.3], [0, 1.0, 0.5], 0.13, 0.09, GILT, 5); b.limb([0, 1.0, 0.45], [0, 0.95, 0.75], 0.09, 0.04, GILT, 5); for (const [x, z] of [[-0.1, -0.35], [0.1, -0.35], [-0.1, 0.25], [0.1, 0.25]]) b.limb([x, 0.55, z], [x, 0, z + 0.04], 0.06, 0.04, GILT, 4, false) }, 0.4) }, // a hunter and his dog
]
function longBase(b, x, z, k, turn) {
  const B = D.bases, h = B.h
  b.at(x, 0, z, () => {
    if (!near(b)) { b.box(0, 0, 0, B.long, h, B.w, WHITE, 'flrt'); GROUP_FAR(b, k, h); return }
    b.box(0, 0, 0, B.long + 0.14, 0.14, B.w + 0.14, S.shade); b.box(0, 0.14, 0, B.long, h - 0.28, B.w, WHITE, 'fblr'); b.box(0, h - 0.14, 0, B.long + 0.12, 0.14, B.w + 0.12, S.ivory, 'fblrtd'); K.framed(b, faceTo(0, B.w / 2), -B.long / 2 + 0.2, B.long / 2 - 0.2, 0.26, h - 0.25, S.shade, PINK, { t: 0.05, h: 0.02 })
    b.at(0, h, 0, () => GROUP[k](b))
  }, turn)
}
const TONE = [BRONZE, BRONZE, GILT, GILT, BRONZE, GILT, BRONZE, WHITE, WHITE, BRONZE]
const GROUP_FAR = (b, k, h) => { if (k === 0 || k === 5) return b.at(0, h, 0, () => { b.box(0.3, 0, 0, 1.9, 0.45, 0.5, TONE[k], 'fblrt'); b.box(-0.6, 0, 0, 0.5, 1.3, 0.4, TONE[k], 'flrt') }); for (const x of k === 2 || k === 3 || k === 6 || k === 7 ? [0] : [-0.45, 0.5]) b.box(x, h, 0, 0.55, k === 2 ? 1.3 : 1.95, 0.36, TONE[k], 'fblrt') }
// ------------------------------------------------------------------------------------------------------------ the garden
function garden(b) {
  const N = near(b), X = foot.x, Z = foot.z
  // raked earth, a little darker where nobody walks
  { const n = N ? 13 : 1, m = N ? 12 : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x0 = -X + (2 * X * i) / n, x1 = -X + (2 * X * (i + 1)) / n, z0 = Z + ((D.paved - Z) * j) / m, z1 = Z + ((D.paved - Z) * (j + 1)) / m; slab(b, x0, x1, z0, z1, 0.02, b.jit(SAND, N ? 0.045 : 0)) } }
  tended(b)
  // a lawn under the olive trees on each side of the middle
  for (const s of SIDES) { const [a, c, z0, z1] = D.lawn, n = N ? 3 : 1, m = N ? 8 : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = a + ((c - a) * i) / n, v = u + (c - a) / n, p = z0 + ((z1 - z0) * j) / m, q = p + (z1 - z0) / m; slab(b, min(s * u, s * v), max(s * u, s * v), p, q, 0.06, b.jit(0x9bb268, N ? 0.05 : 0)) } if (N) b.frame([[0, 0.09], [0.12, 0.09], [0.12, 0.02]], min(s * a, s * c), max(s * a, s * c), z0, z1, S.shade, 99) }
  for (const s of SIDES) for (const [r, c] of D.rows.entries()) {
    
    for (const [i, [a, q]] of D.pools.entries()) {
      const k = r * 4 + i + (s > 0 ? 0 : 20), x = s * c
      if (N) slab(b, x - 1.45, x + 1.45, a - 0.08, q + 0.08, 0.055, i % 2 ? 0x7d6a40 : 0x86703f)
      basin(b, x, a, q, k); for (const e of SIDES) hedge(b, x + e * (D.hedge[0] + D.hedge[1]) / 2, a, q, k + e * 3, e)
      if (N && i < 3) { b.box(x, 0, q + 1.3, 1.7, 0.07, 2.56, WHITE, 'lrt'); for (const e of SIDES) slab(b, x + e * 1.15 - 0.27, x + e * 1.15 + 0.27, q + 0.35, q + 2.25, 0.05, S.shade); slab(b, x - 0.1, x + 0.1, q + 0.4, q + 2.2, 0.095, 0x5d7f80) } // the water passes under a slab
    }
  }
  for (const [i, z] of D.bases.zs.entries()) { longBase(b, D.bases.x, z, i, -pi / 2); longBase(b, -D.bases.x, z, 5 + i, pi / 2) }
  nile(b); fountain(b); altar(b)
  for (const [i, [x, z]] of D.trees.entries()) olive(b, x, z, i * 1.9 + 0.4)
  entranceWall(b)
  for (const [x, z] of lampStands) { if (N) b.at(x, 0.02, z, () => K.lampStand(b, 2.3)); else b.box(x, 0, z, 0.12, 2.5, 0.12, S.bronze, 'flr'); lamp(b, x, 2.75, z, 7, 0.9) }
  if (N) { gardeners(b); for (const [i, q] of sitters.entries()) if (q[3] < 1) sitter(b, q, i) }
}
// The earth between the statues: raked every morning, one path worn by feet, petals the wind has carried, and white doves.
function tended(b) {
  const pale = mix(SAND, 0xfff2d6, 0.3), edge = mix(SAND, 0xfff2d6, 0.13), dark = mix(SAND, SOIL, 0.2), P = [[3.3, 31.4], [3.25, 26.5], [3.3, 21.4], [1.7, 17.4], [1.5, 14.2], [3.5, 11.6], [3.7, 8.8], [2.3, 5.2], [0.8, 0.4], [0.2, -4.6], [0, -9.5]]
  if (near(b)) for (let i = 0; i <= 38; i++) { // rake lines, bending a little together
    const x0 = -8 + i * 0.42, bend = (z) => x0 + 0.22 * sin(z * 0.45), free = (z) => [-0.35, 0.35].every((e) => height(bend(z) + e, z) === 0) && !(abs(bend(z)) > D.lawn[0] - 0.15 && z > D.lawn[2] - 0.2)
    let a = null; for (let z = -14.6; z < 31.6; z += 0.55) { const ok = z < 31 && free(z); if (ok && a === null) a = z; if (a !== null && (!ok || z - a > 3.2)) { const q = ok ? z : z - 0.55; if (q - a > 0.5) b.quad([bend(a) - 0.04, 0.05, a], [bend(q) - 0.04, 0.05, q], [bend(q) + 0.04, 0.05, q], [bend(a) + 0.04, 0.05, a], dark); a = ok ? z : null } }
  }
  const E = P.flatMap((p, i) => (i ? [[(p[0] + P[i - 1][0]) / 2, (p[1] + P[i - 1][1]) / 2], p] : [p])).map(([x, z], i) => [x, z, 0.42 + 0.3 * fleck(i, 3), 0.42 + 0.3 * fleck(i, 8)])
  for (let i = 1; i < E.length; i++) { const [x, z, a, c] = E[i - 1], [u, w, p, q] = E[i]; b.quad([x - a, 0.08, z], [x + c, 0.08, z], [u + q, 0.08, w], [u - p, 0.08, w], pale); if (near(b)) { const g = 0.24 + 0.2 * fleck(i, 1), k = 0.24 + 0.2 * fleck(i + 1, 1); b.quad([x - a - g, 0.065, z], [x + c + g, 0.065, z], [u + q + k, 0.065, w], [u - p - k, 0.065, w], edge) } }
  if (!near(b)) return
  for (let i = 0; i < 84; i++) { const s = i % 2 ? 1 : -1, near = i % 3, x = s * (near ? 10.9 + 0.7 * fleck(i, 1) : 6 * fleck(i, 1)), z = near ? -14 + 44 * fleck(i, 2) : -8 + 38 * fleck(i, 2); if (height(x, z) !== 0) continue; const a = fleck(i, 5) * tau, q = 0.09 + 0.06 * fleck(i, 6), c = i % 7 === 0 ? OLIVE[1] : BLOOM[i % 4], y = 0.115; b.tri([x + sin(a) * q, y, z + cos(a) * q], [x + sin(a + 2) * q, y + 0.03, z + cos(a + 2) * q], [x + sin(a + 4) * q, y, z + cos(a + 4) * q], c) }
  for (const [i, [x, z]] of [[-1.9, 3.4], [-1.3, 2.9], [-2.4, 2.5], [-0.9, 4.3], [-3.3, 3.7], [4.2, -3.2], [4.8, -2.7], [3.9, -2.4]].entries()) b.at(x, 0.05, z, () => { const c = i % 3 === 2 ? 0xc9cdd0 : WHITE, peck = i % 2; b.at(0, 0.15, 0, () => b.lathe([[0, -0.2], [0.075, -0.05], [0.085, 0.06], [0, 0.17]], 5, c), 0, 1, pi / 2 - 0.2); b.limb([0, 0.18, 0.1], [0, peck ? 0.07 : 0.3, peck ? 0.21 : 0.15], 0.05, 0.045, c, 4); b.tri([-0.02, peck ? 0.07 : 0.3, 0.19], [0.02, peck ? 0.07 : 0.3, 0.19], [0, peck ? 0.03 : 0.29, 0.27], 0xd98a3a); b.both(() => b.quad([-0.03, 0.17, -0.14], [0.03, 0.17, -0.14], [0.07, 0.15, -0.34], [-0.07, 0.15, -0.34], c)); for (const e of SIDES) b.limb([e * 0.03, 0.09, 0.02], [e * 0.03, -0.03, 0.03], 0.01, 0.01, 0xc06a4a, 3, false) }, i * 2.3)
}
// Somebody who has sat down, the size of the game's citizens. The seat's top is y.
function sitter(b, [x, z, turn, y], i) {
  const c = [0xc8643a, 0x4f8f84, S.ivory, 0xd9a24a, 0x8a5a86, 0xb8543c, S.ivory, 0x5f86a6][i % 8], sash = [0x2f6b5c, 0xe0b45c, 0xb0405a, 0x6d3a2c][i % 4], skin = [0xa8683f, 0xc98a5c, 0x8a5232][i % 3], hair = [0x3a2119, 0x57301f, 0xa79a8c][i % 3], look = [0.3, -0.5, 0, 0.6, -0.6, 0, 0.7, 0.2][i % 8]
  b.at(x, y, z, () => {
    for (const s of SIDES) { b.limb([s * 0.17, 0.13, -0.02], [s * 0.17, 0.12, 0.46], 0.17, 0.14, c, 6); b.limb([s * 0.17, 0.08, 0.47], [s * 0.17, -0.42, 0.46], 0.085, 0.075, skin, 5, false); b.box(s * 0.17, -y + (y > 1 ? F : 0) + 0.02, 0.52, 0.19, 0.11, 0.33, C.wood, 'fblrt') }
    b.at(0, 0, 0, () => b.lathe([[0.36, 0, 0.75], [0.31, 0.25], [0.36, 0.52], [0.17, 0.68]], 8, c), 0, [1, 1, 0.76]); b.limb([-0.3, 0.12, 0.2], [0.24, 0.62, 0.12], 0.06, 0.07, sash, 4, false)
    for (const s of SIDES) { const up = i % 4 === 3 && s > 0, e = [s * 0.44, 0.27, 0.12], h = up ? [s * 0.4, 0.62, 0.36] : [s * 0.17, 0.27, 0.42]; b.limb([s * 0.3, 0.57, 0], e, 0.115, 0.1, c, 5, false); b.limb(e, h, 0.08, 0.07, skin, 5) }
    if (i % 4 === 2) { b.both(() => b.quad([-0.22, 0.3, 0.46], [0.22, 0.3, 0.46], [0.22, 0.58, 0.56], [-0.22, 0.58, 0.56], 0xf0dcae)); for (const s of SIDES) b.limb([s * 0.24, 0.26, 0.45], [s * 0.24, 0.62, 0.57], 0.04, 0.04, 0xe4c890, 5) }
    b.at(0, 0, 0.02, () => { b.lathe([[0.15, 0.62, 0.7], [0.27, 0.76], [0.28, 1.04], [0.2, 1.14]], 7, skin, 0, tau, pi / 7); for (const [q, y0, r0, y1, r1] of [[0, 0.98, 0.29, 1.12, 0.35], [0.45, 1.1, 0.36, 1.28, 0.26]]) b.lathe([[r0, y0, 0.75], [r1, y1, 1.1]], 7, hair, 0, tau, q); b.lathe([[0.27, 1.27], [0, 1.37]], 7, hair, 0, tau, 0.45); b.box(0, 0.76, -0.2, 0.46, 0.34, 0.16, hair, 'blr'); for (const s of SIDES) b.box(s * 0.1, 0.88, 0.262, 0.06, 0.08, 0.02, 0x2a1a14, 'f'); b.box(0, 0.79, 0.28, 0.07, 0.09, 0.06, dim(skin, 0.9), 'flrt') }, look)
  }, turn)
}
function fountain(b) {
  const f = D.fountain, h = 0.42
  b.at(f.x, 0, f.z, () => {
    if (!near(b)) { b.lathe([[f.r, 0], [f.r, h], [f.r - 0.3, h]], 7, WHITE); b.lathe([[f.r - 0.3, h], [0, h]], 7, WATER); b.lathe([[0.3, 0.5], [1.2, 1.3], [0, 1.3]], 6, [S.porphyry, WATER]) }
    else {
      b.lathe([[f.r, 0, 0.8], [f.r, 0.1], [f.r - 0.08, 0.14, 0.8], [f.r - 0.08, h - 0.08], [f.r, h - 0.06], [f.r, h], [f.r - 0.32, h], [f.r - 0.32, 0.28, 0.7]], 18, [S.shade, S.ivory, WHITE, WHITE, WHITE, WHITE, S.shade])
      b.lit(0.22, () => { for (let i = 0; i < 18; i++) b.lathe([[f.r - 0.32, 0.31], [0, 0.31]], 1, i % 3 ? WATER : DEEP, (i * tau) / 18, ((i + 1) * tau) / 18); for (let i = 0; i < 9; i++) b.at(0, 0.33, 0, () => b.quad([-0.22, 0, 1.25], [0, 0, 1.32], [0.22, 0, 1.25], [0, 0, 1.2], SHINE), i * 0.7 + 0.2) })
      // the porphyry basin, two snakes for each handle
      b.lathe([[0.42, 0.25], [0.44, 0.36], [0.24, 0.46, 0.8], [0.2, 0.72], [0.34, 0.84], [0.95, 1.02, 0.8], [1.2, 1.26], [1.27, 1.34], [1.24, 1.4], [1.08, 1.38], [1.02, 1.3, 0.7]], 16, [S.porphyry, dim(S.porphyry, 0.85), S.porphyry, S.porphyry, S.porphyry, S.porphyry, dim(S.porphyry, 1.2), S.porphyry, S.porphyry, dim(S.porphyry, 0.8)])
      b.lit(0.22, () => { b.lathe([[1.04, 1.33], [0, 1.33]], 12, WATER); b.lathe([[0.42, 1.345], [0.3, 1.35], [0, 1.35]], 8, SHINE) }); b.lathe([[0.1, 1.33], [0.13, 1.5], [0.05, 1.6], [0, 1.62]], 6, GILT)
      for (const s of SIDES) b.at(s * 1.18, 1.06, 0, () => { for (const e of SIDES) { b.limb([0, 0, e * 0.3], [s * 0.16, 0.16, e * 0.14], 0.05, 0.045, dim(S.porphyry, 1.2), 4, false); b.limb([s * 0.16, 0.16, e * 0.14], [s * 0.06, 0.4, -e * 0.08], 0.045, 0.05, dim(S.porphyry, 1.2), 4) } })
      b.lit(0.3, () => b.both(() => { for (let i = 0; i < 8; i++) b.at(0, 0, 0, () => { b.quad([-0.04, 1.36, 1.26], [0.04, 1.36, 1.26], [0.05, 0.95, 1.38], [-0.05, 0.95, 1.38], SHINE); b.quad([-0.05, 0.95, 1.38], [0.05, 0.95, 1.38], [0.07, 0.32, 1.44], [-0.07, 0.32, 1.44], 0xc6ebe6) }, (i * tau) / 8 + 0.2) }))
    }
  })
  for (const [k, c, horn, turn] of [['bull', BRONZE, GILT, 0], ['cow', 0x9a6438, 0xd9c08a, pi]]) { const t = D[k]; b.at(t.x, 0, t.z, () => { b.box(0, 0, 0, t.w + 0.2, 0.14, t.d + 0.2, S.shade); b.box(0, 0.14, 0, t.w, t.h - 0.28, t.d, WHITE, 'fblr'); b.box(0, t.h - 0.14, 0, t.w + 0.1, 0.14, t.d + 0.1, S.ivory, 'fblrtd'); b.at(-0.12, t.h, 0, () => ox(b, c, horn), turn, k === 'bull' ? 1 : 0.92) }, 0) }
}
function altar(b) { // a broad stepped platform, the altar on it, garlands of roses and olive
  const A = D.altar
  b.at(A.x, 0, A.z, () => {
    for (const i of [0, 1, 2]) b.box(0, i * 0.17, -i * 0.12, A.w - i * 0.9, 0.17, A.d - i * 0.9, i % 2 ? S.ivory : WHITE, 'fblrt')
    b.box(0, 0.51, -0.24, 3.6, 0.16, 1.7, S.shade); b.box(0, 0.67, -0.24, 3.3, 0.8, 1.4, WHITE, 'fblr'); b.box(0, 1.47, -0.24, 3.7, 0.15, 1.8, S.ivory, 'fblrtd')
    if (!near(b)) return
    for (const [yaw, z, w] of [[0, 0.7, 3.3], [pi, 0.7, 3.3]]) { const m = faceTo(0, -0.24 + (yaw ? -z : z), yaw); for (const i of [-1, 0, 1]) on(b, m, i * 1.1, 1.32, 0.02, () => { garland(b, 0.98, 0.32, 0.09, [LEAF[1], BLOOM[1], LEAF[2], BLOOM[0]], 8); b.at(0.55, 0, 0, () => b.lathe([[0.09, 0], [0, 0.05]], 6, GILT), 0, 1, pi / 2) }) }
    for (const s of SIDES) b.at(s * 1.85, 1.55, -0.24, () => b.lathe([[0.17, -0.9], [0.17, 0.9]], 7, S.ivory), 0, 1, pi / 2)
    b.at(0, 1.62, -0.24, () => { b.box(0, 0, 0, 0.9, 0.06, 0.7, 0x4a3a30, 'fblrt'); for (const [x, z, a] of [[-0.15, 0, 0.3], [0.15, 0.05, -0.4], [0, -0.1, 1.2]]) b.at(x, 0.1, z, () => b.box(0, 0, 0, 0.6, 0.1, 0.1, C.wood), a); b.lit(1.6, () => { for (const [x, z, r, h] of [[0, 0, 0.16, 0.6], [0.2, 0.05, 0.1, 0.36], [-0.2, 0, 0.11, 0.4]]) b.at(x, 0.14, z, () => b.lathe([[r * 0.7, 0], [r, h * 0.3], [0, h]], 5, [C.ember, C.flame])) }) })
  })
  lamp(b, A.x, 2.1, A.z - 0.24, 5, 0.9)
}
function entranceWall(b) { // our side of Nerva's wall: dark African columns with gaps of white, roses climbing between them
  const N = near(b), K0 = D.dark, m = faceTo(0, D.face, pi), X = D.col - 0.62, y = K0.order, top = y + K0.beam, d = D.nerva, hole = [-d.x - d.half - 0.04, -d.x + d.half + 0.04, 0, d.high], z0 = K0.z - 0.36, wall = 9.75
  K.veneer(b, m, -X, X, [[0, 0.5, S.shade, 0.05], [0.5, 1.9, 'cipollino'], [1.9, 2.06, WHITE, 0.05], [2.06, y + 0.02, STUCCO], [top - 0.04, wall, STUCCO]], { holes: [hole], du: 4.56 }); if (N) K.run(b, m, -X, X, [[0, wall - 0.3], [0.16, wall - 0.12], [0.16, wall], [0, wall + 0.01]], [S.shade, WHITE, WHITE], { step: 9, ends: 'lr' })
  for (const [i, x] of K0.xs.entries()) b.at(x, 0.02, K0.z, () => !N ? post(b, y - 0.02, K0.thick / 2, AFRICAN, 0.7) : column(b, { ...orderOf(y - 0.02, K0.thick / 2), shaft: N ? b.jit(mix(AFRICAN, 0x9a5a58, 0.4 * fleck(i, 2)), 0.03) : AFRICAN, fluted: false, slim: true }))
  const f = faceTo(0, z0, pi); K.beam(b, f, -X, X, y, K0.beam, { out: 0.3, plain: true, ends: 'lr' }); pane(b, under(0, y, 0), -X, X, z0, D.face, 0, S.shade); slab(b, -X, X, z0 - 0.2, D.face, top, S.ivory)
  // paving, only along this side of the square
  const nx = N ? 18 : 1, nz = N ? 4 : 1; K.paving(b, { x0: -foot.x, x1: foot.x, z0: D.paved, z1: D.face, y: 0.04, nx, nz, joint: N ? 0.025 : 0, bed: 0xa99a86, color: (i, j) => (N ? b.jit((i + j) % 2 ? WHITE : S.shade, 0.03) : WHITE) })
  // the door from Nerva: white posts, a green gable with an olive wreath
  const w = d.half + 0.6, p = (u, v, h) => m(u - d.x, v, h)
  if (N) {
    for (const s of SIDES) { on(b, m, -d.x + s * (d.half + 0.32), 0, 0, () => K.pilaster(b, { w: 0.5, h: d.high + 0.1, out: 0.18, shaft: PINK })); const q = [p(s * (d.half + 0.02), 0, -0.1), p(s * (d.half + 0.02), 0, 0.1), p(s * (d.half + 0.02), d.high, 0.1), p(s * (d.half + 0.02), d.high, -0.1)]; b.quad(...(s > 0 ? q : q.reverse()), WHITE); const t = p(s * (w + 0.45), 3.1, 0); K.torch(b, t[0], t[1], t[2], pi, { power: 5 }) }
    bar(b, p, -w, d.high + 0.28, w, d.high + 0.28, 0.4, 0.26, WHITE); b.tri(p(-w, d.high + 0.46, 0.12), p(w, d.high + 0.46, 0.12), p(0, d.high + 1.4, 0.12), LEAFY); for (const s of SIDES) bar(b, p, s * (w + 0.18), d.high + 0.54, 0, d.high + 1.5, 0.2, 0.42, WHITE); on(b, m, -d.x, d.high + 0.86, 0.14, () => wreath(b, 0.24))
  } else { pane(b, p, -w, w, 0, d.high + 0.9, 0.08, WHITE); pane(b, p, -d.half, d.half, 0, d.high, 0.12, 0x54443c) }
  // climbing roses on a lattice, and benches under them
  const xs = [...K0.xs].sort((a, c) => a - c)
  for (let i = 0; i < xs.length - 1; i++) {
    const x = (xs[i] + xs[i + 1]) / 2; if (abs(x - d.x) < 1) continue
    if (!N) { pane(b, m, -x - 1, -x + 1, 0.3, 4.6, 0.1, mix(LEAF[1], BLOOM[1], 0.2)); continue }
    for (const e of [-1.05, 0, 1.05]) bar(b, m, -x + e, 0, -x + e, 5.0, 0.06, 0.08, C.wood); for (const v of [1.2, 2.6, 4.0]) bar(b, m, -x - 1.2, v, -x + 1.2, v, 0.06, 0.1, C.wood)
    const n = 8; for (let j = 0; j < n; j++) { const t = j / (n - 1), u = -x + sin(j * 2.1 + i) * (0.28 + 0.42 * t), v = 0.5 + 4.3 * t, q = m(u, v, 0.14), r = 0.74 - 0.22 * t; clump(b, q[0], q[1], q[2], r, r * 0.8, 0.15, LEAF, j + i, 5); for (const e of [0, 1]) { const o = m(u + (fleck(j, i + e) - 0.5) * 0.7, v + (fleck(i, j + e * 5) - 0.5) * 0.6, 0.3); b.at(o[0], o[1], o[2], () => b.lathe([[0.12, 0, 0.8], [0, 0.08]], 4, BLOOM[(i + j + e) % 4]), pi, 1, pi / 2) } }
  }
  if (N) for (const k of 'ABCDEFGH') { const [x, z, l, q, h] = things['bench' + k], long = l > q; b.box(x, h - 0.12, z, l, 0.12, q, WHITE, 'fblrtd'); for (const e of SIDES) long ? b.box(x + e * (l / 2 - 0.3), 0, z, 0.22, h - 0.12, q - 0.1, S.shade, 'fblr') : b.box(x, 0, z + e * (q / 2 - 0.3), l - 0.1, h - 0.12, 0.22, S.shade, 'fblr') }
}
function wreath(b, r) { for (let i = 0; i < 12; i++) { const a = (i * tau) / 12, p = (q, t, h) => [cos(a + t) * q, sin(a + t) * q, h]; b.quad(p(r * 0.7, 0, 0.02), p(r * 0.95, -0.12, 0.05), p(r * 1.3, 0.3, 0.02), p(r * 0.95, 0.42, 0.05), i % 2 ? GILT : dim(GILT, 0.8)) } }
function gardeners(b) { // broken amphorae set out for the next hedge, as they were found; a barrow of earth
  const [x, z] = things.gardener; b.at(x, 0.02, z, () => { for (let i = 0; i < 7; i++) b.at(-1.05 + (i % 4) * 0.68, 0, i > 3 ? 0.25 : -0.22, () => { b.lathe([[0.1, 0, 0.7], [0.21, 0.2], [0.23, 0.42], [0.17, 0.42]], 7, [P.clay, P.clayPale, P.clay]); b.lathe([[0.17, 0.4], [0, 0.42]], 6, SOIL); if (i !== 2) { clump(b, 0, 0.55, 0, 0.17, 0.17, 0.17, LEAF, i, 5); bloom(b, 0.06, 0.7, 0.05, 0.08, BLOOM[i % 4]) } }, i) })
  const [u, w] = things.barrow; b.at(u, 0.02, w, () => { b.box(0.1, 0.3, 0, 1.1, 0.34, 0.7, C.wood); b.lathe([[0.001, 0.62], [0.001, 0.62]], 3, SOIL); b.at(0.1, 0.62, 0, () => b.lathe([[0.42, 0], [0.2, 0.2], [0, 0.24]], 7, SOIL)); b.at(0.72, 0.24, 0.05, () => b.lathe([[0.24, -0.05], [0.24, 0.05], [0, 0.05]], 9, C.dark), 0, 1, pi / 2); for (const e of SIDES) { b.limb([-0.4, 0.4, e * 0.28], [-0.95, 0.45, e * 0.28], 0.035, 0.035, C.wood, 4); b.box(-0.35, 0, e * 0.28, 0.07, 0.32, 0.07, C.wood, 'fblr') } })
}
// ------------------------------------------------------------------------------------------------------------ the three walks
const GROVE = [['hero', BRONZE], ['lady', WHITE], ['hero', WHITE], ['toga', BRONZE], ['king', GILT], ['lady', BRONZE], ['hero', GILT], ['priest', WHITE]]
function standing(b, x, z, k, turn) {
  const [what, c] = GROVE[k % GROVE.length], h = 0.85
  b.at(x, F, z, () => {
    if (!near(b)) { b.box(0, 0, 0, 0.62, h, 0.62, WHITE, 'f'); b.lathe([[0.3, h], [0.2, h + 1.9]], 3, c, 0, tau, pi / 3); return }
    b.box(0, 0, 0, 0.72, 0.1, 0.72, S.shade); b.box(0, 0.1, 0, 0.62, h - 0.2, 0.62, WHITE, 'fblr'); b.box(0, h - 0.1, 0, 0.72, 0.1, 0.72, S.ivory, 'fblrtd')
    b.at(0, h, 0, () => { person(b, 1.95, what, c, what === 'hero' ? c : mix(c, c === BRONZE ? PATINA : S.shade, 0.45), { spear: k % 3 === 1 }); if (k % 5 === 2) b.at(0.42, 0.86, 0.25, () => b.lathe([[0.17, -0.02], [0.17, 0.03], [0, 0.04]], 8, GILT), 0.3, 1, pi / 2) })
  }, turn)
}
const rail = (b, m, u0, u1) => { if (!near(b)) { pane(b, m, u0, u1, F, F + D.rail, 0.08, S.cipollino); return } for (const h of [0, 1]) { const q = h ? (u, v, o) => m(-u, v, -o) : m, a = h ? -u1 : u0, c = h ? -u0 : u1; pane(b, q, a, c, F, F + D.rail - 0.1, 0.07, b.jit(S.cipollino, 0.04)); K.run(b, q, a, c, [[0.07, F + D.rail - 0.1], [0.12, F + D.rail - 0.06], [0.12, F + D.rail], [0, F + D.rail]], WHITE, { step: 9 }) } for (const u of [u0, u1]) on(b, m, u, F, 0, () => { b.box(0, 0, 0, 0.24, D.rail + 0.06, 0.24, WHITE) }) }
function picture(b, m, u, v, w, h, which) {
  if (!near(b)) return // painted panels: 0 Ialysus and his dog, 1 Scylla
  const Q = (x, y) => [u + x * w, v + y * h], poly = (pts, c, o = 0.09) => { const p = pts.map(([x, y]) => m(...Q(x, y), o)); for (let i = 1; i < p.length - 1; i++) b.tri(p[0], p[i], p[i + 1], c) }
  K.framed(b, m, u - w / 2 - 0.14, u + w / 2 + 0.14, v - 0.14, v + h + 0.14, C.wine, which ? 0x5c8fa0 : 0xe6c78a, { t: 0.14 })
  if (!which) {
    poly([[-0.5, 0], [0.5, 0], [0.5, 0.24], [0, 0.32], [-0.5, 0.26]], 0xa9853f); poly([[0.2, 0.28], [0.5, 0.24], [0.5, 0.75], [0.34, 0.8]], 0x7c8a55, 0.095)
    poly([[-0.16, 0.1], [-0.08, 0.1], [-0.02, 0.45], [-0.13, 0.45]], 0xb9764a, 0.1); poly([[0.0, 0.1], [0.08, 0.1], [0.03, 0.47], [-0.08, 0.45]], 0xc98556, 0.105); poly([[-0.15, 0.42], [0.06, 0.42], [0.08, 0.72], [-0.02, 0.77], [-0.14, 0.7]], 0xc98556, 0.11); poly([[-0.17, 0.38], [0.02, 0.36], [0.1, 0.62], [0.02, 0.72], [-0.14, 0.56]], 0x9c3032, 0.115)
    poly([[-0.07, 0.77], [0.01, 0.77], [0.03, 0.88], [-0.03, 0.93], [-0.09, 0.87]], 0xc98556, 0.115); poly([[-0.1, 0.86], [0.04, 0.86], [0.02, 0.94], [-0.05, 0.96]], 0x4a2a1c, 0.12); poly([[-0.31, 0.06], [-0.295, 0.06], [-0.2, 0.95], [-0.215, 0.95]], 0x5b3a22, 0.12)
    poly([[0.14, 0.2], [0.36, 0.2], [0.37, 0.33], [0.14, 0.35]], 0xf0e2c4, 0.12); for (const x of [0.15, 0.2, 0.31, 0.35]) poly([[x, 0.08], [x + 0.025, 0.08], [x + 0.03, 0.22], [x, 0.22]], 0xf0e2c4, 0.12); poly([[0.3, 0.3], [0.4, 0.36], [0.46, 0.44], [0.4, 0.5], [0.33, 0.46]], 0xf0e2c4, 0.125); poly([[0.42, 0.38], [0.49, 0.38], [0.48, 0.43]], 0xfff6e8, 0.13)
  } else {
    poly([[-0.5, 0], [0.5, 0], [0.5, 0.3], [-0.5, 0.36]], 0x2f6d80); for (const [x, y] of [[-0.4, 0.3], [-0.2, 0.34], [0.05, 0.3], [0.28, 0.33]]) poly([[x - 0.08, y], [x, y + 0.05], [x + 0.08, y]], 0xe8f3ea, 0.1)
    poly([[-0.1, 0.3], [0.1, 0.3], [0.08, 0.68], [0, 0.74], [-0.09, 0.66]], 0xd9a07c, 0.11); poly([[-0.05, 0.74], [0.05, 0.74], [0.05, 0.86], [-0.05, 0.86]], 0xd9a07c, 0.115); poly([[-0.1, 0.72], [-0.05, 0.9], [0.06, 0.92], [0.12, 0.7], [0.05, 0.82], [-0.04, 0.82]], 0x38524a, 0.12)
    poly([[0.06, 0.62], [0.28, 0.82], [0.26, 0.86], [0.04, 0.68]], 0xd9a07c, 0.115); poly([[0.2, 0.92], [0.34, 0.74], [0.36, 0.76], [0.22, 0.94]], 0x6b4a2a, 0.12)
    for (const e of SIDES) { poly(e > 0 ? [[0.05, 0.2], [0.3, 0.12], [0.36, 0.3], [0.08, 0.4]] : [[-0.08, 0.4], [-0.36, 0.3], [-0.3, 0.12], [-0.05, 0.2]], 0x4e8f86, 0.112); poly([[e * 0.36 - 0.06, 0.28], [e * 0.36 + 0.06, 0.28], [e * 0.36 + 0.07, 0.4], [e * 0.36 - 0.05, 0.42]], 0x7a5a3c, 0.12); poly([[-0.03 + e * 0.38, 0.33], [0.03 + e * 0.38, 0.33], [e * 0.38, 0.37]], 0xffffff, 0.125) }
  }
}
function walks(b) {
  const N = near(b), top = F + D.order, up = top + D.beam, ceil = up - 0.3, high = ceil + 0.24, O = D.col - 0.3, I = D.col + 0.3, z1 = D.face, S0 = D.side, R = D.recess, r = D.thick / 2
  // steps and floors
  for (let i = 0; i < 4; i++) {
    const x = foot.x + i * D.tread, z = foot.z - i * D.tread, y = i * D.step, x1 = x + D.tread, nz = N ? 8 : 1
    both(b, () => { for (let k = 0; k < nz; k++) { const a = z + ((z1 - z) * k) / nz, c = z + ((z1 - z) * (k + 1)) / nz; b.quad([x, y, a], [x, y, c], [x, y + D.step, c], [x, y + D.step, a], WHITE, 0.8, 0.8, 1, 1); if (i < 3) slab(b, x, x1, k ? a : z - D.tread, c, y + D.step, S.ivory) } })
    for (let k = 0; k < nz; k++) { const a = -x + (2 * x * k) / nz, c = -x + (2 * x * (k + 1)) / nz; b.quad([a, y, z], [c, y, z], [c, y + D.step, z], [a, y + D.step, z], WHITE, 0.8, 0.8, 1, 1); if (i < 3) slab(b, a, c, z - D.tread, z, y + D.step, S.ivory) }
  }
  const ex = foot.x + 3 * D.tread, ez = foot.z - 3 * D.tread, tile = (i, j, edge) => b.jit(edge ? S.bardiglio : (i + j) % 2 ? S.ivory : mix(S.pavonazzetto, ROSE, 0.35), N ? 0.035 : 0)
  if (!N) { both(b, () => slab(b, ex, D.wall, ez, z1, F, S.ivory)); slab(b, -D.wall, D.wall, D.back, ez, F, S.ivory) }
  else { for (const s of SIDES) { const w = D.wall - ex; K.paving(b, { x0: s > 0 ? ex : -D.wall, x1: s > 0 ? D.wall : -ex, z0: ez, z1, y: F, nx: 5, nz: 21, joint: 0, color: (i, j) => tile(i, j, (s > 0 ? i : 4 - i) === 0) }) } K.paving(b, { x0: -D.wall, x1: D.wall, z0: D.back, z1: ez, y: F, nx: 28, nz: 5, joint: 0, color: (i, j) => tile(i, j, j === 4) }) }
  // columns: smooth pink granite, white feet and heads
  for (const [i, [x, z]] of COLS.entries()) b.at(x, F, z, () => !N ? post(b, D.order, r, PINK, 0) : column(b, { ...orderOf(D.order, r), shaft: N ? b.jit(mix(PINK, ROSE, fleck(i, 1)), 0.035) : PINK, fluted: false, slim: true }))
  both(b, () => {
    // beams, ceilings
    const m = faceTo(O, 0, -pi / 2), q = faceTo(I, 0, pi / 2), zr = D.row + 0.3, P0 = D.porch.xs[5] + 0.3
    K.beam(b, m, zr, z1, top, D.beam, { step: 5.3, plain: true, frieze: ROSE }); pane(b, q, -z1, -(D.row - 0.3), top, up, 0, S.ivory); pane(b, (u, v, h) => [O + v, top - h, u], D.row - 0.3, z1, 0, 0, 0, WHITE); b.quad([O, top, D.row - 0.3], [I, top, D.row - 0.3], [I, top, z1], [O, top, z1], S.shade)
    const f = faceTo(0, zr); K.beam(b, f, P0, O, top, D.beam, { step: 5, plain: true, frieze: ROSE }); pane(b, faceTo(0, D.row - 0.3, pi), -O, -P0, top, up, 0, S.ivory); b.quad([P0, top, D.row - 0.3], [O, top, D.row - 0.3], [O, top, zr], [P0, top, zr], S.shade)
    if (N) { K.joists(b, (u, v, h) => [D.wall - v, ceil - h, u], D.row - 0.3, z1, 0, D.wall - I, { n: 21, deep: 0.22, wide: 0.26, color: WHITE, back: GREEN }); K.joists(b, under(0, ceil, 0), P0, D.wall, D.back, D.row - 0.3, { n: 11, deep: 0.22, wide: 0.26, color: WHITE, back: GREEN }) }
    else { b.quad([I, ceil, D.row], [D.wall, ceil, D.row], [D.wall, ceil, z1], [I, ceil, z1], GREEN); b.quad([P0, ceil, D.back], [D.wall, ceil, D.back], [D.wall, ceil, D.row], [P0, ceil, D.row], GREEN) }
    // roof of white marble tiles, falling towards the garden
    const e = D.edge + 0.12, x0 = D.col - e, z0 = D.row + e, y0 = up + 0.02, y = (d) => y0 + D.slope * d, dx = D.out - 0.9 - x0, dz = z0 - D.back
    K.ribRoof(b, (u, t, h) => { const d = dx * t, a = z0 - min(d, dz), z = a + (z1 - a) * u; return [x0 + d, y(d) + h, z] }, z1 - z0, { shades: MARBLE, pitch: 1.31, rows: 2, rib: 0.32 })
    K.ribRoof(b, (u, t, h) => { const d = dz * t, a = D.porch.X, c = x0 + d; return [a + (c - a) * u, y(d) + h, z0 - d] }, x0 - D.porch.X, { shades: MARBLE, pitch: 1.31, rows: 2, rib: 0.32 })
    b.box((x0 + O) / 2 - 0.02, up - 0.1, (z1 + z0) / 2, 0.44, 0.14, z1 - z0, WHITE, 'ltd'); b.box((x0 + D.porch.X) / 2, up - 0.1, z0 - 0.2, x0 - D.porch.X + 0.4, 0.14, 0.42, WHITE, 'ftd')
    // side wall, inside: green dado, pale plaster, a white rail
    const w = faceTo(D.wall, 0, -pi / 2), holes = [[S0.z - S0.half, S0.z + S0.half, F, F + S0.high], ...R.zs.map((c) => [c - R.half, c + R.half, F, F + R.high])], bands = N ? [[F, F + 0.4, S.shade, 0.06], [F + 0.4, F + 1.7, 'cipollino'], [F + 1.7, F + 1.84, WHITE, 0.05], [F + 1.84, high, STUCCO]] : [[F, F + 1.8, S.cipollino], [F + 1.8, high, STUCCO]]
    K.veneer(b, w, D.back, z1, bands, { holes, du: 5.3 })
    if (N) for (const z of [-10.6, 1.4, 12.6, 17.2, 28.7, 36.9]) on(b, w, z, F, 0, () => K.pilaster(b, { w: 0.46, h: ceil - F, out: 0.1, shaft: PINK, flutes: 0 }))
    // outside
    const o = faceTo(D.out, 0, pi / 2), other = holes.map(([a, c, v0, v1]) => [-c, -a, v0, v1]); K.ashlar(b, o, -z1, 25, 0, 9.1, STONEY, { holes: other, course: 1.52, block: 4.6, bands: [3.4, 6.6], band: S.travertine })
    b.box(D.out - 0.42, 9.1, (z1 - 25) / 2, 1.0, 0.3, z1 + 25, S.travertine, 'lrtd'); pane(b, faceTo(D.out - 0.9, 0, -pi / 2), -25, z1, 8.4, 9.1, 0, STUCCO)
    // the end door, four steps down to the street
    K.doorway(b, faceTo(D.wall, S0.z, -pi / 2, F), S0.half, S0.high, D.out - D.wall, { stone: WHITE, sill: S.bardiglio })
    for (let i = 0; i < 3; i++) b.box(D.out + (i + 0.5) * D.tread, 0, S0.z, D.tread, F - D.step * (i + 1), 2 * S0.half + 1.0, S.travertine, 'fbrt')
    // recesses: a deep seat behind two columns
    for (const c of R.zs) {
      const y1 = F + R.high, a = c - R.half, e1 = c + R.half
      slab(b, D.wall, R.deep, a, e1, F, N ? mix(S.pavonazzetto, ROSE, 0.35) : S.ivory); K.veneer(b, faceTo(R.deep, 0, -pi / 2), a, e1, [[F, F + 1.2, 'cipollino'], [F + 1.2, y1, BLUSH]], { du: 3.8 })
      b.quad([D.wall, F, a], [R.deep, F, a], [R.deep, y1, a], [D.wall, y1, a], 0xf0c8b2); b.quad([R.deep, F, e1], [D.wall, F, e1], [D.wall, y1, e1], [R.deep, y1, e1], 0xf0c8b2); b.quad([D.wall, y1, a], [R.deep, y1, a], [R.deep, y1, e1], [D.wall, y1, e1], S.ivory, 0.8, 0.8, 0.8, 0.8)
      b.box(38.38, 0, c, 0.74, 5.6, 2 * R.half + 1.1, STONEY, 'fbr'); for (const k of SIDES) b.box((D.out + 38.02) / 2, 0, c + k * (R.half + 0.275), 38.02 - D.out, 5.6, 0.55, STONEY, k > 0 ? 'f' : 'b'); b.box((D.out + 38.85) / 2, 5.6, c, 38.85 - D.out, 0.22, 2 * R.half + 1.3, S.travertine, 'fbrd')
      K.ribRoof(b, (u, t, h) => [38.85 - (38.85 - D.out) * t, 5.82 + 0.5 * t + h, c + R.half + 0.65 - (2 * R.half + 1.3) * u], 2 * R.half, { shades: MARBLE, rows: 1, pitch: 1.4 }); for (const k of SIDES) { const q = [[D.out, 5.8, c + k * (R.half + 0.65)], [38.85, 5.8, c + k * (R.half + 0.65)], [D.out, 6.35, c + k * (R.half + 0.65)]]; b.tri(...(k > 0 ? q : [q[1], q[0], q[2]]), S.travertine) }
      if (N) { b.box((R.seat + R.deep) / 2, F + 0.38, c, R.deep - R.seat, 0.12, 2 * R.half, WHITE, 'ltd'); b.box((R.seat + R.deep) / 2 + 0.05, F, c, R.deep - R.seat - 0.1, 0.38, 2 * R.half, S.shade, 'l'); bar(b, w, a - 0.2, y1 + 0.16, e1 + 0.2, y1 + 0.16, 0.34, 0.1, WHITE) }
      for (const k of SIDES) b.at(36.45, F, c + k * 1.6, () => !N ? post(b, R.high, 0.2, WHITE, 0) : column(b, { ...orderOf(R.high, 0.2), slim: true, fluted: false }))
    }
  })
  for (const s of SIDES) {
    const m = faceTo(s * D.barrier, 0, (-s * pi) / 2)
    for (const [i, z] of statuesSide.entries()) standing(b, s * D.statues, z, i + (s > 0 ? 0 : 3), (-s * pi) / 2 + 0.2 * (fleck(i, 4) - 0.5)); for (const [i, x] of statuesBack.entries()) standing(b, s * x, backRow, i + (s > 0 ? 5 : 1), 0)
    for (const [a, c] of railsSide) rail(b, m, s > 0 ? a : -c, s > 0 ? c : -a); rail(b, faceTo(0, backRail), s > 0 ? railBack[0] : -railBack[1], s > 0 ? railBack[1] : -railBack[0])
    // the pictures; a Venus nobody could name the maker of; the doctors' corner
    const back = faceTo(s * R.deep, 0, (-s * pi) / 2), U = (z) => s * z
    if (s > 0) { picture(b, back, U(R.zs[0]), F + 1.35, 2.9, 2.3, 0); picture(b, back, U(R.zs[1]), F + 1.35, 2.9, 2.3, 1) }
    else if (N) {
      K.niche(b, (u, v, h) => back(u, v, h + 0.28), U(R.zs[0]), F + 1.0, 1.1, 2.35, 0.24, { back: LEAFY }); on(b, back, U(R.zs[0]), F + 1.0, 0.28, () => person(b, 2.0, 'lady', WHITE, S.ivory))
      on(b, back, U(R.zs[1]), 0, 0, () => { for (const x of [-1.3, 0, 1.3]) { b.at(x, F + 1.5, 0.02, () => { K.framed(b, faceTo(0, 0), -0.5, 0.5, 0, 1.7, C.wood, 0xf0dcae, { t: 0.08 }) }) } ;[[-1.3, 0], [0, 1], [1.3, 2]].forEach(([x, k]) => { const m = faceTo(x, 0.09); for (let i = 0; i < 6; i++) { const y = F + 1.7 + i * 0.22; if (k === 1) { b.at(x + (i % 2 ? 0.14 : -0.14), y + 0.05, 0.1, () => b.lathe([[0.09, 0], [0, 0.04]], 5, [LEAF[1], BLOOM[0], LEAF[2]][i % 3]), 0, 1, pi / 2) } else pane(b, m, -0.34, 0.34 - 0.3 * fleck(i, k), y, y + 0.05, 0.02, 0x8a4a34) } }) })
    }
    // lamps on the wall, and the doors at the far ends that Nerva's builders left shut
    if (N) for (const z of [-13.4, 8.4, 30.4]) K.torch(b, s * D.wall, F + 2.9, z, (-s * pi) / 2, { power: 6, halo: 0.8 })
    const end = faceTo(0, D.face, pi), a = s > 0 ? -D.wall : D.col + 0.62 - 0.0, c = s > 0 ? -D.col - 0.62 + 0.0 : D.wall; if (N) K.veneer(b, end, s > 0 ? -D.wall : D.col - 0.62, s > 0 ? -D.col + 0.62 : D.wall, [[F, F + 0.4, S.shade, 0.06], [F + 0.4, F + 1.7, 'cipollino'], [F + 1.7, F + 1.84, WHITE, 0.05], [F + 1.84, ceil + 0.3, STUCCO]], { du: 4 })
    leafDoor(b, faceTo(s * 32.8, D.face, pi, F), 1.0, 3.2)
  }
  if (N) for (const [i, q] of sitters.entries()) if (q[3] > 1) sitter(b, q, i)
}
function leafDoor(b, m, half, high, hue = C.wood) { // a pair of doors, shut
  pane(b, m, -half - 0.26, half + 0.26, 0, high + 0.3, 0.1, WHITE); pane(b, m, -half, half, 0, high, 0.13, hue)
  if (near(b)) { for (const e of SIDES) for (const [a, c] of [[0.2, high * 0.42], [high * 0.48, high - 0.2]]) K.framed(b, m, e * half * 0.5 - half * 0.4, e * half * 0.5 + half * 0.4, a, c, dim(hue, 1.3), dim(hue, 0.85), { t: 0.08, h: 0.15 }); bar(b, m, -half - 0.4, high + 0.4, half + 0.4, high + 0.4, 0.18, 0.28, S.ivory); for (const e of SIDES) on(b, m, e * 0.16, high * 0.45, 0.2, () => b.lathe([[0.07, 0], [0, 0.05]], 6, GILT)) }
}
// ------------------------------------------------------------------------------------------------------------ the porch and the outside of the rear rooms
const gableY = (x) => { const o = D.porch; return F + o.order + o.beam + 0.08 + o.slope * (o.X + 0.45 - abs(x)) }
function front(b) {
  const N = near(b), O = D.porch, R = D.rooms, top = F + O.order, up = top + O.beam, zf = O.front + 0.46, X = O.X, r = O.thick / 2, back = -D.Z, Pl = D.plan
  for (const [i, [x, z]] of BIG.entries()) { if (!N && i > 5) break; b.at(x, F, z, () => !N ? post(b, O.order, r, PINK, 1.0) : column(b, { ...orderOf(O.order, r), shaft: N ? b.jit(mix(PINK, ROSE, fleck(i, 3)), 0.03) : PINK, fluted: false, sides: 10, slim: i > 5 })) }
  // the beam runs round the porch and back along the hall
  const [p, c] = K.beamProfile(b, top, O.beam, { out: 0.34, frieze: ROSE }); b.frame(p, -X, X, back + 0.36, zf, c, N ? 4 : 99, 'fblr'); K.teeth(b, faceTo(0, zf), -X, X, top, O.beam, { teeth: 0.62, out: 0.34 })
  b.quad([-X, top, O.front - 0.46], [X, top, O.front - 0.46], [X, top, zf], [-X, top, zf], S.shade); pane(b, faceTo(0, O.front - 0.46, pi), -X, X, top, up, 0, S.ivory); pane(b, faceTo(0, D.back + 0.04), -7.8, 7.8, top, up, 0, S.ivory); b.quad([-8.9, top, D.hall.z0], [8.9, top, D.hall.z0], [8.9, top, D.back + 0.04], [-8.9, top, D.back + 0.04], S.shade)
  if (N) K.coffers(b, under(0, top + 0.95, 0), -7.8, 7.8, D.back + 0.04, O.front - 0.46, { nu: 6, nv: 3, deep: 0.32, rim: 0.24, stone: WHITE, back: LEAFY, boss: GILT }); else pane(b, under(0, top + 0.95, 0), -7.8, 7.8, D.back, O.front, 0, GREEN)
  for (let i = 0; i < 6; i++) slab(b, -8.9 + (17.8 * i) / 6, -8.9 + (17.8 * (i + 1)) / 6, D.hall.z0, D.back, F, S.ivory)
  // the porch stands free above the walks: only a low wall on each side stops their roof, and the hall's own wall rises behind
  const low = F + D.order
  both(b, () => {
    const x0 = 7.79, za = D.back, zb = O.front - 0.1, y = (z) => low + D.beam + 0.3 + D.slope * (-17.0 - z), ya = y(za), yb = y(zb), q = (x, f) => { const p = [[x, low, zb], [x, low, za], [x, ya, za], [x, yb, zb]]; b.quad(...(f ? p : [p[1], p[0], p[3], p[2]]), STUCCO) }
    q(X, true); q(x0, false); b.quad([x0, low, za], [X, low, za], [X, low, zb], [x0, low, zb], S.shade); b.quad([x0 - 0.06, yb + 0.02, zb + 0.06], [X + 0.06, yb + 0.02, zb + 0.06], [X + 0.06, ya + 0.02, za], [x0 - 0.06, ya + 0.02, za], WHITE); b.quad([x0, low, zb], [X, low, zb], [X, yb, zb], [x0, yb, zb], STUCCO)
    pane(b, faceTo(x0, 0, -pi / 2), za, zb, top, up, 0, S.ivory); b.quad([x0, top, za], [X, top, za], [X, top, zb], [x0, top, zb], S.shade); pane(b, faceTo(X, 0, pi / 2), -za, -R.back, R.eave - 0.6, top + 0.02, 0, STUCCO)
    const w = faceTo(0, za); pane(b, w, x0, X, low + D.beam, top + 0.02, 0.03, STUCCO)
  })
  // gable and roof
  const e = X + 0.45, y0 = gableY(e), yt = gableY(0), zg = zf + 0.4
  for (const s of SIDES) K.ribRoof(b, (u, t, h) => { const x = s * e * (1 - t), z = s > 0 ? zg + (back - 0.1 - zg) * u : back - 0.1 + (zg - back + 0.1) * u; return [x, gableY(x) + h, z] }, zg - back, { shades: MARBLE, pitch: 1.35, rows: 2, rib: 0.32 })
  b.box(0, yt - 0.02, (zg + back) / 2, 0.4, 0.24, zg - back, WHITE, 'fblrt')
  const g = faceTo(0, zf + 0.04), yb = up + 0.02
  b.tri(g(-e, yb, 0), g(e, yb, 0), g(0, yt, 0), LEAFY)
  for (const s of SIDES) { bar(b, g, s * (e + 0.05), y0 - 0.12, 0, yt - 0.12, 0.34, 0.5, WHITE); b.quad(...[[s * e, y0 - 0.02, zg], [0, yt - 0.02, zg], [0, yt - 0.3, zg], [s * e, y0 - 0.3, zg]].slice()[0] && (s > 0 ? [[0, yt - 0.35, zg], [e, y0 - 0.35, zg], [e, y0 + 0.02, zg], [0, yt + 0.02, zg]] : [[-e, y0 - 0.35, zg], [0, yt - 0.35, zg], [0, yt + 0.02, zg], [-e, y0 + 0.02, zg]]), S.ivory); b.quad([s * e, y0 - 0.3, zf], [0, yt - 0.3, zf], [0, yt - 0.3, zg], [s * e, y0 - 0.3, zg], S.shade); b.quad([0, yt - 0.3, zf], [s * e, y0 - 0.3, zf], [s * e, y0 - 0.3, zg], [0, yt - 0.3, zg], S.shade) }
  // in the gable: a gilded wreath between two olive branches
  if (N) { b.at(0, up + 1.2, zf + 0.06, () => wreath(b, 0.86)); for (const s of SIDES) { bar(b, g, s * 1.2, up + 0.55, s * 6.0, up + 0.5, 0.09, 0.08, GILT); for (let i = 0; i < 12; i++) { const x = s * (1.5 + i * 0.37), u = i % 2 ? 1 : -0.42, h = (0.62 - i * 0.025) * (u > 0 ? 1 : 0.8), y = up + 0.53; const q = [g(x, y, 0.07), g(x + s * 0.34, y + u * h * 0.3, 0.1), g(x + s * 0.5, y + u * h, 0.07), g(x + s * 0.12, y + u * h * 0.7, 0.1)]; b.both(() => b.quad(...(s * u > 0 ? q : q.reverse()), i % 3 ? GILT : dim(GILT, 0.82))) } } }
  else b.quad(g(-0.9, up + 0.4, 0.06), g(0.9, up + 0.4, 0.06), g(0.9, up + 1.9, 0.06), g(-0.9, up + 1.9, 0.06), GILT)
  for (const [x, y] of [[-e, y0], [0, yt + 0.2], [e, y0]]) { if (N) b.at(x, y, zg - 0.35, () => { b.box(0, -0.1, 0, 0.6, 0.35, 0.5, WHITE); b.at(0, 0.25, 0, () => { b.sway(0, () => { for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) b.at(0, 0, 0, () => b.both(() => b.quad([-0.08, 0, 0], [0.08, 0, 0], [0.13, 0.62, 0], [-0.13, 0.62, 0], GILT)), 0, 1, 0, a) }) }) }); else b.box(x, y, zg - 0.35, 0.7, 0.8, 0.3, GILT, 'fblrt') }
  // the rear wall of the walk, with its doors, and the windows over the roof
  const w = faceTo(0, D.back), ceil = low + D.beam - 0.3, doors = [[Pl.door, Pl.half, F + Pl.high]], bands = [[F, F + 0.4, S.shade, 0.06], [F + 0.4, F + 1.7, 'cipollino'], [F + 1.7, F + 1.84, WHITE, 0.05], [F + 1.84, ceil + 0.24, STUCCO]]
  for (const [a, q] of [[-D.wall, -8.9], [8.9, D.wall]]) K.veneer(b, w, a, q, bands, { holes: doors.map(([u, h, v]) => [u - h, u + h, F, v]), du: 5 })
  for (const s of SIDES) { b.quad(...(s > 0 ? [[8.9, F, D.hall.z0], [8.9, F, D.back], [8.9, top, D.back], [8.9, top, D.hall.z0]] : [[-8.9, F, D.back], [-8.9, F, D.hall.z0], [-8.9, top, D.hall.z0], [-8.9, top, D.back]]), WHITE); if (N) for (const x of [11.4, 23.2, 27.4, 34.6]) on(b, w, s * x, F, 0, () => K.pilaster(b, { w: 0.46, h: ceil - F, out: 0.1, shaft: PINK, flutes: 0 })); leafDoor(b, faceTo(s * 30.9, D.back, 0, F), 1.1, 3.4) }
  leafDoor(b, faceTo(-Pl.door, D.back, 0, F), Pl.half, Pl.high)
  if (N) { K.doorway(b, faceTo(Pl.door, D.back, 0, F), Pl.half, Pl.high, 0.85, { faces: 'f', stone: WHITE }); for (const s of SIDES) for (const x of [13.9, 26.0]) K.torch(b, s * x, F + 3.0, D.back, 0, { power: 6, halo: 0.8 }) } else { pane(b, w, Pl.door - Pl.half - 0.4, Pl.door + Pl.half + 0.4, F, F + Pl.high + 0.4, 0.05, WHITE); pane(b, w, Pl.door - Pl.half, Pl.door + Pl.half, F, F + Pl.high, 0.09, 0x54443c) }
  const wins = range(4).map((i) => 13.2 + i * 3.4).concat([27.9, 31, 34.1]), yw = 9.35, open = wins.map((x) => [x - 0.75, x + 0.75, yw, yw + 1.05]), box = (m, hs) => { if (!N) { for (const h of hs) pane(b, m, h[0], h[1], h[2], h[3], 0.05, 0x5a4a40); return } for (const h of hs) { b.lit(1.2, () => pane(b, m, h[0], h[1], h[2], h[3], -0.18, 0x6d5140)); const f = [m(h[0], h[2], 0), m(h[1], h[2], 0), m(h[1], h[2], -0.18), m(h[0], h[2], -0.18)]; b.quad(...f, WHITE); for (const x of [0.33, 0.67]) { const u = h[0] + (h[1] - h[0]) * x; pane(b, m, u - 0.035, u + 0.035, h[2], h[3], -0.06, S.travertine) } pane(b, m, h[0], h[1], (h[2] + h[3]) / 2 - 0.035, (h[2] + h[3]) / 2 + 0.035, -0.06, S.travertine) } }
  for (const s of SIDES) { const m = w, hs = s > 0 ? open : open.map(([a, q, v, t]) => [-q, -a, v, t]), a = s > 0 ? X : -D.out, q = s > 0 ? D.out : -X; skin(b, m, a, q, 8.4, R.eave, STUCCO, { holes: N ? hs : [], du: 5 }); box(m, hs) }
  // outer faces: brick over a foot of peperino
  const B = faceTo(0, R.back, pi), H = faceTo(0, back, pi), brick = (m, u0, u1, y1, hs = []) => { K.ashlar(b, m, u0, u1, 0, 3.4, STONEY, { course: 1.7, block: 4.6 }); skin(b, m, u0, u1, 3.4, y1, () => b.jit(BRICK, N ? 0.04 : 0), { holes: N ? hs : [], du: 4.6, dv: 2.4 }); if (b.level) for (const v of [3.4, 7.2]) K.run(b, m, u0, u1, [[0, v], [0.08, v + 0.03], [0.08, v + 0.22], [0, v + 0.25]], S.travertine, { step: 9 }) }
  for (const s of SIDES) {
    const a = s > 0 ? -D.out : 9, q = s > 0 ? -9 : D.out, hs = open.map(([x, y, v, t]) => (s > 0 ? [-y, -x, v, t] : [x, y, v, t])); brick(B, a, q, R.eave, hs); if (N) box(B, hs)
    const side = faceTo(s * D.out, 0, (s * pi) / 2); brick(side, s > 0 ? -D.back : R.back, s > 0 ? -R.back : D.back, R.eave); b.tri(...(s > 0 ? [[D.out, R.eave, D.back], [D.out, R.eave, R.back], [D.out, R.ridge - 0.1, R.mid]] : [[-D.out, R.eave, R.back], [-D.out, R.eave, D.back], [-D.out, R.ridge - 0.1, R.mid]]), BRICK)
    const cheek = faceTo(s * 9, 0, (s * pi) / 2); brick(cheek, s > 0 ? -R.back : back, s > 0 ? -back : R.back, up)
    // the rooms' roof runs into the hall's
    for (const f of SIDES) { const ze = f > 0 ? D.back + 0.35 : R.back - 0.35, x1 = D.out + 0.25, yy = (t) => R.eave - 0.05 + (R.ridge - R.eave) * t, xi = () => X - 0.02; K.ribRoof(b, (u, t, h) => { const y = yy(t), i = xi(t), v = s * f > 0 ? u : 1 - u; return [s * (i + (x1 - i) * v), y + h, ze + (R.mid - ze) * t] }, x1 - X, { shades: TILE, pitch: 1.25, rows: 2 }) ; b.box(s * (x1 + X + 0.5) / 2, R.eave - 0.2, ze - f * 0.17, x1 - X - 0.5, 0.16, 0.34, S.travertine, 'fblrd') }
    b.box(s * (D.out + 0.25 + X) / 2, R.ridge - 0.08, R.mid, D.out + 0.25 - X, 0.2, 0.42, 0xf08a52, 'fblrt')
  }
  brick(H, -9, 9, up); b.tri(H(-9, up, 0), H(9, up, 0), H(0, yt - 0.1, 0), BRICK)
  if (N) K.wedges(b, (u, v, h) => H(u, v, h), 3.2, 0.5, 5.4, 0xa85a3e, { n: 11, h: 0.06, other: 0xc77a55 })
}
// ------------------------------------------------------------------------------------------------------------ inside the hall
function peace(b) { // 1 tall, seated, an olive branch in her right hand, the left in her lap
  const skinny = [1.12, 1.04, 0.86], robe = 0xc9d8b4, cloak = 0x5f8a78, w = 0.19, n = 10
  b.box(0, 0, -0.06, 0.56, 0.05, 0.62, GILT, 'fblrt'); b.box(0, 0.05, -0.16, 0.5, 0.33, 0.36, mix(GILT, S.ivory, 0.25), 'fblr'); b.box(0, 0.38, -0.33, 0.48, 0.5, 0.05, mix(GILT, S.ivory, 0.25), 'fblrt'); b.at(0, 0.88, -0.33, () => b.lathe([[0.24, -0.025], [0.24, 0.025], [0, 0.025]], 9, GILT, -pi / 2, pi / 2), 0, [1, 1, 1], pi / 2)
  for (const s of SIDES) { b.box(s * 0.25, 0.36, -0.1, 0.05, 0.05, 0.42, GILT, 'fblrtd'); b.box(s * 0.25, 0.05, 0.09, 0.05, 0.31, 0.05, GILT, 'fblr'); b.at(s * 0.25, 0.42, 0.1, () => b.blob(0, 0.02, 0, 0.04, 0.045, 0.04, GILT, 6)) }
  // robe over the knees, in folds
  for (let i = 0; i < n; i++) { const p = -w + (2 * w * i) / n, q = p + (2 * w) / n, k = (j) => (j % 2 ? 0.03 : 0), z = (u) => 0.23 - 0.25 * u * u; b.quad([p * 1.12, 0.04, z(p) + 0.05 + k(i)], [q * 1.12, 0.04, z(q) + 0.05 + k(i + 1)], [q, 0.41, z(q) + k(i + 1) * 0.4], [p, 0.41, z(p) + k(i) * 0.4], i % 2 ? robe : dim(robe, 0.86), 0.75, 0.75, 1, 1); b.quad([p, 0.41, z(p)], [q, 0.41, z(q)], [q * 0.8, 0.47, -0.05], [p * 0.8, 0.47, -0.05], i % 2 ? cloak : dim(cloak, 0.9)) }
  for (const s of SIDES) b.both(() => { b.quad([s * w * 1.12, 0.04, 0.27], [s * w * 1.05, 0.04, -0.05], [s * w * 0.85, 0.46, -0.05], [s * w, 0.41, 0.22], dim(robe, 0.8)); b.limb([s * 0.09, 0.42, -0.02], [s * 0.1, 0.42, 0.2], 0.075, 0.066, cloak, 7) })
  for (const s of SIDES) b.box(s * 0.08, 0.05, 0.3, 0.07, 0.035, 0.1, skinny)
  b.at(0, 0, -0.06, () => b.lathe([[0.15, 0.4, 0.8], [0.115, 0.52], [0.15, 0.66], [0.145, 0.71], [0.05, 0.765]], 12, [robe, robe, robe, robe]), 0, [1, 1, 0.72]); b.at(0, 0, -0.06, () => b.lathe([[0.122, 0.535], [0.128, 0.55], [0.122, 0.565]], 12, GILT), 0, [1, 1, 0.75])
  b.limb([-0.14, 0.7, -0.02], [0.13, 0.5, 0.03], 0.035, 0.05, cloak, 5); b.limb([0, 0.75, -0.06], [0, 0.82, -0.05], 0.042, 0.04, skinny, 7, false); b.blob(0, 0.875, -0.04, 0.066, 0.085, 0.074, skinny, 10)
  b.at(0, 0.895, -0.055, () => b.lathe([[0.082, -0.07, 0.7], [0.088, -0.01], [0.07, 0.05], [0, 0.08]], 9, 0xb87a34, 1.0, tau - 1.0)); b.at(0, 0.925, -0.045, () => b.lathe([[0.08, -0.012], [0.086, 0.028], [0.06, 0.034]], 10, GILT)); b.blob(0, 0.89, -0.13, 0.05, 0.05, 0.04, 0xb87a34, 6)
  b.box(0, 0.862, 0.03, 0.018, 0.034, 0.024, skinny, 'flrd'); for (const s of SIDES) { b.box(s * 0.026, 0.888, 0.022, 0.024, 0.01, 0.012, 0x4a3328, 'f'); b.box(s * 0.026, 0.901, 0.024, 0.03, 0.006, 0.01, 0x9a642c, 'f') } b.box(0, 0.838, 0.026, 0.028, 0.008, 0.01, 0xb4574a, 'f')
  b.limb([-0.15, 0.7, -0.06], [-0.235, 0.56, 0.02], 0.045, 0.036, robe, 7); b.limb([-0.235, 0.56, 0.02], [-0.25, 0.62, 0.2], 0.034, 0.026, skinny, 6); b.blob(-0.25, 0.625, 0.215, 0.03, 0.03, 0.03, skinny, 6)
  b.limb([0.15, 0.7, -0.06], [0.215, 0.53, 0.02], 0.045, 0.036, robe, 7); b.limb([0.215, 0.53, 0.02], [0.08, 0.47, 0.17], 0.034, 0.026, skinny, 6); b.blob(0.07, 0.468, 0.18, 0.034, 0.02, 0.03, skinny, 6)
  b.limb([-0.25, 0.52, 0.22], [-0.27, 0.9, 0.24], 0.01, 0.006, C.wood, 4); for (let i = 0; i < 13; i++) { const t = 0.12 + (i / 13) * 0.9, a = i * 2.4, x = -0.25 - 0.02 * t, y = 0.52 + 0.38 * t, z = 0.22 + 0.02 * t, u = [sin(a) * 0.1, 0.05, cos(a) * 0.06]; b.both(() => b.quad([x, y, z], [x + u[0] * 0.5 + 0.016, y + 0.015, z + u[2] * 0.5], [x + u[0], y + u[1], z + u[2]], [x + u[0] * 0.5 - 0.016, y + 0.035, z + u[2] * 0.5], i % 2 ? OLIVE[1] : OLIVE[2])) }
}
function lampstandOfJerusalem(b) { // seven branches on a stepped foot, after the relief on the Arch of Titus. 1.9 tall, unlit
  const g = GILT, d = dim(GILT, 0.8), y0 = 0.5, yt = 1.62
  b.lathe([[0.42, 0], [0.42, 0.17], [0.34, 0.2], [0.34, 0.34], [0.12, 0.4]], 6, [g, d, g, d], 0, tau, pi / 6); b.lathe([[0.07, 0.36], [0.05, y0], [0.06, yt]], 6, g)
  for (const y of [0.55, 0.78, 1.0, 1.24]) b.lathe([[0.05, y - 0.05], [0.095, y], [0.05, y + 0.05]], 6, d)
  for (const [i, r] of [0.24, 0.48, 0.72].entries()) for (const s of SIDES) { const n = 6, p = (k) => { const a = (k * pi) / 2 / n; return [s * sin(a) * r, yt - 0.02 - cos(a) * r * (0.96 + i * 0.03), 0] }; for (let k = 0; k < n; k++) b.limb(p(k), p(k + 1), 0.045, 0.045, k % 2 ? g : d, 5, false) }
  for (let i = -3; i <= 3; i++) b.at(i * 0.24, yt - 0.03, 0, () => b.lathe([[0.04, 0], [0.09, 0.1], [0.06, 0.12], [0, 0.1]], 6, [g, d, g]))
}
function tableOfJerusalem(b) { // the golden table with two silver trumpets
  const g = GILT, d = dim(GILT, 0.8); b.box(0, 0.86, 0, 1.3, 0.1, 0.7, g, 'fblrtd'); b.box(0, 0.74, 0, 1.18, 0.12, 0.6, d, 'fblrd'); for (const x of SIDES) for (const z of SIDES) b.limb([x * 0.52, 0.76, z * 0.24], [x * 0.52, 0, z * 0.24], 0.05, 0.06, g, 5, false); for (const s of SIDES) b.box(s * 0.52, 0.2, 0, 0.05, 0.06, 0.48, d, 'fblrtd')
  for (const s of SIDES) { b.limb([s * 0.55, 0.06, 0.42], [-s * 0.45, 1.16, 0.37], 0.025, 0.035, [0.95, 0.97, 0.95], 5, false); b.limb([-s * 0.45, 1.16, 0.37], [-s * 0.6, 1.33, 0.36], 0.035, 0.12, [0.95, 0.97, 0.95], 6, false) }
  b.at(-0.25, 0.96, 0, () => b.lathe([[0.07, 0], [0.04, 0.06], [0.13, 0.2], [0.1, 0.22], [0, 0.18]], 7, [d, g, g, d])); b.at(0.25, 0.96, 0, () => b.lathe([[0.07, 0], [0.04, 0.06], [0.13, 0.2], [0.1, 0.22], [0, 0.18]], 7, [d, g, g, d]))
}
function hall(b) {
  const H = D.hall, x = H.x, z0 = H.z1, z1 = H.z0, y = F, top = H.high, l = (z1 - z0) / 2, mid = (z0 + z1) / 2, a = H.apse, spring = 6.5
  // the floor: discs in yellow squares, as it was found
  const nx = 9, nz = 5, w = (2 * x) / nx, d = (z1 - z0) / nz, disc = [S.porphyry, 0xdcb8a6, S.greyGranite]
  slab(b, -x, x, z0, z1, y - 0.03, S.pavonazzetto); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const u = -x + (i + 0.5) * w, v = z0 + (j + 0.5) * d, q = w * 0.36; slab(b, u - w / 2, u + w / 2, v - d / 2, v + d / 2, y, b.jit(mix(S.pavonazzetto, 0xb99aa4, 0.35), 0.03)); slab(b, u - w * 0.42, u + w * 0.42, v - d * 0.42, v + d * 0.42, y + 0.02, b.jit(S.giallo, 0.05)); b.at(u, y + 0.04, v, () => b.lathe([[q, 0], [0, 0]], 12, b.jit(disc[(i + 2 * j) % 3], 0.05))) }
  const bands = [[y, y + 0.4, S.shade, 0.07], [y + 0.4, y + 2.0, 'cipollino'], [y + 2.0, y + 2.16, WHITE, 0.06], [y + 2.16, top - 1.1, STUCCO], [top - 1.1, top, LEAFY]], olives = (m, u0, u1) => { K.vine(b, m, u0, u1, top - 1.0, 0.9, { color: GILT, flower: WHITE }); K.run(b, m, u0, u1, [[0, top - 1.2], [0.14, top - 1.1], [0, top - 1.08]], WHITE, { step: 9 }) }
  for (const s of SIDES) { const m = faceTo(s * x, mid, (-s * pi) / 2); K.veneer(b, m, -l, l, bands, { du: 2.6 }); olives(m, -l, l); for (const u of [-l + 0.4, -1.75, 1.75, l - 0.4]) on(b, m, u, y, 0, () => K.pilaster(b, { w: 0.6, h: top - 1.2 - y, out: 0.16, shaft: PINK, flutes: 0 })); on(b, m, 0, y + 2.7, 0.03, () => { K.framed(b, faceTo(0, 0), -1.1, 1.1, 0, 3.2, WHITE, BLUSH, { t: 0.16 }); b.at(0, 1.6, 0.08, () => wreath(b, 0.62)) }) }
  K.coffers(b, under(0, top, 0), -x, x, z0, z1, { nu: 9, nv: 5, deep: 0.22, rim: 0.24, stone: WHITE, back: LEAFY, boss: GILT })
  const f = faceTo(0, z1, pi); for (const s of SIDES) K.veneer(b, f, s > 0 ? 8.9 : -x, s > 0 ? x : -8.9, bands, { du: 2 }); pane(b, f, -8.9, 8.9, F + D.porch.order, top, 0, STUCCO)
  // the back wall with its shallow apse, a green shell
  const g = faceTo(0, z0); K.veneer(b, g, -x, -a, bands, { du: 3 }); K.veneer(b, g, a, x, bands, { du: 3 }); for (const s of SIDES) { olives(g, s > 0 ? a + 0.2 : -x, s > 0 ? x : -a - 0.2); on(b, g, s * (a + 0.45), y, 0, () => K.pilaster(b, { w: 0.7, h: spring - y, out: 0.18, shaft: PINK, flutes: 0 })) }
  K.overArch(b, g, a, spring, a, top, STUCCO, { n: 18 }); K.wedges(b, g, a - 0.06, 0.5, spring, WHITE, { n: 17, other: PINK, h: 0.09 })
  const N = 12, M = 8, V = (i, h) => { const t = pi - (pi * i) / N; return [cos(t) * a, h, z0 - sin(t) * H.deep] }, Q = (p, q) => { const t = pi - (pi * p) / N, k = (q * pi) / 2 / M; return [cos(t) * a * cos(k), spring + a * sin(k), z0 - sin(t) * H.deep * cos(k)] }
  for (let i = 0; i < N; i++) { b.quad(V(i, y), V(i + 1, y), V(i + 1, y + 2), V(i, y + 2), K.marbled(b, 'cipollino', 0.4)); b.quad(V(i, y + 2), V(i + 1, y + 2), V(i + 1, spring), V(i, spring), b.jit(BLUSH, 0.03)); for (let j = 0; j < M; j++) b.quad(Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1), i % 2 ? LEAFY : WHITE, 0.78, 0.78, 1, 1); b.tri(V(i + 1, y + 0.005), V(i, y + 0.005), [0, y + 0.005, z0], S.ivory) }
  // the podium in three stages, and Peace
  const p = H.podium[0], pz = H.podium[1], deep = pz - z0 + 0.9, pm = pz - deep / 2, h = 2.55
  b.box(0, y, pm, 2 * p, 0.35, deep, S.ivory, 'fblrt'); b.box(0, y + 0.35, pm - 0.15, 2 * p - 0.5, h - 0.65, deep - 0.3, WHITE, 'fblr'); b.box(0, y + h - 0.3, pm - 0.12, 2 * p - 0.3, 0.3, deep - 0.2, S.ivory, 'fblrtd')
  { const m = faceTo(0, pm - 0.15 + (deep - 0.3) / 2); K.framed(b, m, -p + 0.6, p - 0.6, y + 0.55, y + h - 0.45, GILT, LEAFY, { t: 0.08, h: 0.03 }); for (const u of [-1.3, 0, 1.3]) on(b, m, u, y + 1.75, 0.07, () => garland(b, 1.05, 0.3, 0.09, [WHITE, GILT, S.ivory], 7)); for (const u of [-1.95, -0.65, 0.65, 1.95]) on(b, m, u, y + 1.68, 0.07, () => { b.relief([[0.07, -0.26], [0.09, -0.02], [0.17, 0.1], [0.3, 0.26], [0.2, 0.2], [0.1, 0.18], [-0.1, 0.18], [-0.2, 0.2], [-0.3, 0.26], [-0.17, 0.1], [-0.09, -0.02], [-0.07, -0.26]].map(([a, c]) => [a, c]), 0.06, WHITE); for (const e of SIDES) b.box(e * 0.055, 0.02, 0.07, 0.045, 0.045, 0.02, S.porphyry, 'f') }) }
  // before it a raised platform; beside it two shallow basins for the rites; across the hall a railing that keeps feet off the marble floor
  { const z = pz + 0.75; b.box(0, y, z, 3.6, 0.22, 1.5, S.ivory, 'flrt'); b.box(0, y + 0.22, z - 0.12, 3.2, 0.22, 1.26, WHITE, 'flrt') }
  for (const s of SIDES) { const x = s * 3.98, z = -34.7, w = 0.62, d = 1.3; b.box(x, y, z, 2 * w, 0.24, 2 * d, WHITE, 'fblr'); b.frame([[0, y + 0.24], [-0.14, y + 0.24], [-0.14, y + 0.13, 0.7]], x - w, x + w, z - d, z + d, [WHITE, S.shade], 9); b.lit(0.15, () => slab(b, x - w + 0.14, x + w - 0.14, z - d + 0.14, z + d - 0.14, y + 0.15, mix(WATER, 0xe8f4ee, 0.12))) }
  { const Z = H.rail, n = 9, R = 2 * x / n; for (let i = 0; i <= n; i++) { const u = max(-x + 0.13, min(x - 0.13, -x + i * R)); b.box(u, y, Z, 0.2, 1.02, 0.2, WHITE, 'fblr'); b.at(u, y + 1.02, Z, () => b.lathe([[0.15, 0], [0.12, 0.08], [0, 0.18]], 6, GILT)) } b.box(0, y + 0.86, Z, 2 * x, 0.09, 0.12, S.bronze, 'fbtd'); b.box(0, y + 0.1, Z, 2 * x, 0.07, 0.1, S.bronze, 'fbtd'); const m = faceTo(0, Z); b.both(() => { for (let i = 0; i < n; i++) for (const k of [0, 1]) { const a = -x + i * R + 0.14 + k * (R - 0.28) / 2, c = a + (R - 0.28) / 2; for (const [p, q] of [[a, c], [c, a]]) { const o = p < q ? 0.012 : -0.012; b.quad(m(p, y + 0.17, o), m(p + (p < q ? 0.06 : -0.06), y + 0.17, o), m(q, y + 0.86, o), m(q - (p < q ? 0.06 : -0.06), y + 0.86, o), GILT) } } }) }
  b.at(0, y + h, pm - 0.35, () => peace(b), 0, 4.35)
  // two plain travertine blocks beside her, found in the dig: perhaps for the treasures from Jerusalem
  for (const s of SIDES) b.at(s * H.stone, y, -34.6, () => { b.box(0, 0, 0, 1.5, 1.05, s < 0 ? 1.3 : 1.3, S.travertine); b.at(0, 1.05, 0, () => (s < 0 ? lampstandOfJerusalem(b) : tableOfJerusalem(b))) })
  for (const [u, v] of inLamps) { b.at(u, y, v, () => K.lampStand(b, 2.4)); lamp(b, u, y + 2.8, v, 8, 0.9) }
}
// ------------------------------------------------------------------------------------------------------------ the room with the marble plan of Rome
function plan(b) {
  const R = D.plan, { x0, x1, z0: z1, z1: z0 } = R, top = R.top, y = F, l = (z1 - z0) / 2, mid = (z0 + z1) / 2, cx = (x0 + x1) / 2, hw = (x1 - x0) / 2
  K.paving(b, { x0, x1, z0, z1, y, nx: 8, nz: 7, joint: 0.02, bed: 0xa77a62, color: (i, j) => b.jit([S.ivory, S.pavonazzetto, 0xdcb09a][(i + 2 * j) % 3], 0.04) })
  const bands = [[y, y + 0.35, S.shade, 0.07], [y + 0.35, y + 1.9, 'pavonazzetto'], [y + 1.9, y + 2.06, ROSE, 0.05], [y + 2.06, top - 0.5, STUCCO], [top - 0.5, top + 0.36, PINK]]
  const m = faceTo(x1, mid, -pi / 2) // the great wall
  K.veneer(b, m, -l, l, [[y, y + 0.35, S.shade, 0.07], [y + 0.35, y + 0.47, WHITE, 0.12], [y + 0.47, y + 1.45, 'pavonazzetto', 0.03], [y + 1.45, y + 1.57, WHITE, 0.12], [y + 1.57, y + 1.84, S.ivory, 0.03], [y + 1.86, R.map.v - 0.14, S.ivory, 0.03], [R.map.v + R.map.h, top + 0.36, STUCCO]], { du: 1.5 })
  K.veneer(b, faceTo(x0, mid, pi / 2), -l, l, bands, { du: 2.6 }); K.veneer(b, faceTo(cx, z0), -hw, hw, bands, { du: 2.6 }); K.veneer(b, faceTo(cx, z1, pi), -hw, hw, bands, { du: 2.6, holes: [[cx - R.door - R.half, cx - R.door + R.half, y, y + R.high]] }); { const f = faceTo(R.door, z1, pi, y); for (const e of SIDES) bar(b, f, e * (R.half + 0.2), 0, e * (R.half + 0.2), R.high, 0.4, 0.12, WHITE); bar(b, f, -R.half - 0.5, R.high + 0.2, R.half + 0.5, R.high + 0.2, 0.42, 0.18, WHITE) }
  for (const [M, us] of [[faceTo(x0, mid, pi / 2), [-3.4, 0, 3.4]], [faceTo(cx, z0), [-4, 0, 4]]]) for (const u of us) { b.lit(0.9, () => pane(b, M, u - 0.75, u + 0.75, 8.6, 9.7, 0.03, 0xd8e6dc)); for (const e of [-0.78, -0.26, 0.26, 0.78]) bar(b, M, u + e, 8.55, u + e, 9.75, 0.07, 0.08, S.travertine); for (const v of [8.55, 9.15, 9.75]) bar(b, M, u - 0.8, v, u + 0.8, v, 0.07, 0.08, S.travertine) }
  K.joists(b, under(0, top, 0), x0, x1, z0, z1, { n: 7, deep: 0.35, wide: 0.34, color: 0xb0704a, back: 0xe6c79a })
  marblePlan(b, (u, v, h) => m(u, v + R.map.v, h), R.map.w / 2, R.map.h)
  // cupboards with little gables across from the plan, their doors half open on rolls and tablets
  const [ux, uz, ud, uw, uh] = indoors.cupboards, C0 = faceTo(ux + ud / 2, uz, pi / 2)
  for (let i = 0; i < 6; i++) { const w = uw / 6, u = -uw / 2 + (i + 0.5) * w, on1 = i % 3 === 1; b.at(...C0(u, y, -ud / 2 + 0.05), () => { const wd = b.jit(C.wood, 0.06); b.box(0, 0, 0, w - 0.1, uh - 0.35, ud - 0.12, wd, 'flr'); b.box(0, uh - 0.35, 0, w, 0.1, ud - 0.02, dim(wd, 1.25), 'flrtd'); const g = faceTo(0, (ud - 0.02) / 2); b.tri(g(-w / 2, uh - 0.25, 0), g(w / 2, uh - 0.25, 0), g(0, uh, 0), wd); const f = faceTo(0, (ud - 0.12) / 2); if (!on1) for (const e of SIDES) for (const [v0, v1] of [[0.16, 0.8], [0.9, 1.65]]) K.framed(b, f, e * 0.36 - 0.3, e * 0.36 + 0.3, v0, v1, dim(wd, 1.25), dim(wd, 0.85), { t: 0.07, h: 0.02 }); else { pane(b, f, -0.65, 0.65, 0.12, 1.68, 0.02, 0x3c231a); for (const v of [0.6, 1.1]) pane(b, f, -0.65, 0.65, v, v + 0.06, 0.05, dim(wd, 1.3)); for (let k = 0; k < 12; k++) b.at(...f(-0.5 + (k % 4) * 0.33, [0.24, 0.75, 1.26][floor(k / 4)], 0.03), () => b.lathe([[0.1, 0], [0.05, 0.03], [0, 0.03]], 6, [0xf0dcae, C.wine]), 0, 1, pi / 2) } }, pi / 2) }
  // shelves on the back wall: records, books, and a small bronze head that marks where Chrysippus stands
  const [sx, sz, sw, sd, sh] = indoors.shelves; b.at(sx, y, sz, () => { b.box(0, 0, -sd / 2 + 0.05, sw, sh, 0.06, dim(C.wood, 0.7), 'f'); for (const v of [0.05, 0.68, 1.31, 1.94, 2.54]) b.box(0, v, 0, sw, 0.07, sd - 0.06, C.wood, 'flrtd'); for (let i = 0; i <= 5; i++) b.box(-sw / 2 + 0.04 + (i * (sw - 0.08)) / 5, 0, 0, 0.08, sh, sd - 0.04, dim(C.wood, 1.15), 'flr'); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = -sw / 2 + ((i + 0.5) * sw) / 5, v = 0.12 + r * 0.63; if (r === 2 && i === 2) { b.at(x, v, 0.12, () => { b.box(0, 0, 0, 0.22, 0.1, 0.2, WHITE); b.lathe([[0.05, 0.1], [0.12, 0.16], [0.045, 0.22]], 6, BRONZE); b.blob(0, 0.32, 0.01, 0.075, 0.1, 0.085, BRONZE, 7); b.at(0, 0.24, 0.05, () => b.lathe([[0, -0.07], [0.055, 0], [0.05, 0.04]], 5, dim(BRONZE, 0.7))) }); continue } if ((i + r) % 3 === 1) b.box(x, v, 0, 1.2, 0.4, 0.36, [P.clay, 0x7d8a5a, C.wine][(i + r) % 3 ? r % 3 : 0], 'flrt'); else for (let k = 0; k < 5; k++) b.at(x - 0.52 + k * 0.26, v + 0.12, 0.2, () => b.lathe([[0.12, 0], [0.06, 0.02], [0, 0.03]], 6, [k % 2 ? 0xf0dcae : 0xe4c890, C.wood]), 0, 1, pi / 2) } })
  // tables with drawings of the quarters
  for (const k of ['table1', 'table2']) { const [x, z, w, d, h] = indoors[k]; b.at(x, y, z, () => { b.box(0, h - 0.09, 0, w, 0.09, d, C.wood, 'fblrtd'); for (const e of SIDES) for (const f of SIDES) b.limb([e * (w / 2 - 0.1), h - 0.09, f * (d / 2 - 0.18)], [e * (w / 2 - 0.16), 0, f * (d / 2 - 0.1)], 0.05, 0.04, C.wood, 4, false); slab(b, -w / 2 + 0.12, w / 2 - 0.12, -0.7, 0.8, h + 0.02, 0xf3e2bb); for (let i = 0; i < 5; i++) slab(b, -0.36, 0.3 - 0.12 * (i % 3), -0.55 + i * 0.26, -0.51 + i * 0.26, h + 0.04, 0xa04a38); for (const f of SIDES) b.at(0, h + 0.05, f * 0.78, () => b.lathe([[0.05, -0.45], [0.05, 0.45]], 6, 0xe8d2a0), 0, 1, 0, pi / 2); b.at(0.3, h, -1.05, () => b.lathe([[0.07, 0], [0.09, 0.07], [0.05, 0.12], [0, 0.1]], 6, [P.clay, P.clay, 0x2a2320])) }) }
  const [dx, dz, dw, dd, dh] = indoors.desk; b.at(dx, y, dz, () => { b.box(0, 0, 0, dw - 0.1, dh - 0.1, dd - 0.1, C.wood, 'fblr'); b.box(0, dh - 0.1, 0, dw, 0.1, dd, dim(C.wood, 1.25), 'fblrtd'); for (const [x, z, a] of [[0, -0.5, 0.2], [0.1, 0.3, -0.3], [-0.2, 0.65, 0.1]]) b.at(x, dh, z, () => { b.box(0, 0, 0, 0.3, 0.05, 0.42, C.wine); slab(b, -0.11, 0.11, -0.17, 0.17, 0.07, 0x3a2f2a) }, a) }); { const [x, z, w, d, h] = indoors.stool; b.at(x, y, z, () => { b.box(0, h - 0.07, 0, w, 0.07, d, C.wine, 'fblrtd'); for (const e of SIDES) for (const f of SIDES) b.box(e * 0.19, 0, f * 0.19, 0.06, h - 0.07, 0.06, C.wood, 'fblr') }) }
  for (const z of [-27.3, -34.6]) { b.at(17.2, top - 0.35, z, () => hanging(b, 5.6, 1.2)); lamp(b, 17.2, top - 5.7, z, 8, 0.9) }
}
// The great plan: 150 slabs in 11 uneven rows (the lower eight upright and lying by turns, the upper three lying), cut with red lines, south-east at the top. Not a copy: the big buildings
// stand roughly where they did; the streets and houses between them are drawn from the hand, walls as single lines like the real one.
function marblePlan(b, m, W, H) {
  const INK = 0xa8553e, SOFT = 0xb9745a, RED = 0x9c3a2c, U = (x) => (x - 0.5) * 2 * W, V = (y) => H * (1 - y), at = (l) => l.map(([x, y]) => [U(x), V(y)])
  const line = (pts, t, c = INK, o = 0.075) => { for (let i = 0; i < pts.length - 1; i++) { const [a, v] = pts[i], [p, q] = pts[i + 1], l = hypot(p - a, q - v) || 1, x = (-(q - v) / l) * t, y = ((p - a) / l) * t; b.quad(m(a - x, v - y, o), m(p - x, q - y, o), m(p + x, q + y, o), m(a + x, v + y, o), c) } }
  pane(b, m, -W, W, 0, H, 0.03, 0xc4ad8c)
  const high = [1.5, 0.95, 1.5, 0.95, 1.5, 0.95, 1.5, 0.95, 1.07, 1.07, 1.07], all = high.reduce((a, c) => a + c); let v = 0
  for (const [j, h0] of high.entries()) { const h = (h0 / all) * H, n = h0 > 1.2 ? 20 : 10, off = j % 4 > 1 ? 0.012 : 0; for (let i = 0; i < n; i++) pane(b, m, -W + (2 * W * i) / n + 0.008 + off * (i > 0), -W + (2 * W * (i + 1)) / n - 0.008 + off * (i < n - 1), v + 0.008, v + h - 0.008, 0.05, b.jit(i % 3 ? S.ivory : WHITE, 0.03)); v += h }
  for (const [a, c, y0, y1] of [[-W - 0.2, W + 0.2, -0.16, 0], [-W - 0.2, W + 0.2, H, H + 0.16]]) { pane(b, m, a, c, y0, y1, 0.12, WHITE); b.quad(m(a, y1, 0.12), m(c, y1, 0.12), m(c, y1, 0), m(a, y1, 0), WHITE); b.quad(m(a, y0, 0), m(c, y0, 0), m(c, y0, 0.12), m(a, y0, 0.12), S.shade) }
  const river = [[1.0, 0.24], [0.9, 0.33], [0.81, 0.36], [0.74, 0.45], [0.67, 0.5], [0.645, 0.62], [0.67, 0.74], [0.6, 0.83], [0.5, 0.865], [0.42, 0.92], [0.38, 1.0]]
  const big = [[0.455, 0.215, 0.05, 0.05], [0.6, 0.27, 0.036, 0.11], [0.53, 0.36, 0.055, 0.06], [0.45, 0.34, 0.036, 0.055], [0.78, 0.13, 0.07, 0.075], [0.44, 0.62, 0.05, 0.075], [0.36, 0.4, 0.036, 0.06], [0.33, 0.2, 0.06, 0.06], [0.55, 0.6, 0.035, 0.05]]
  const wet = (x, y) => min(...river.slice(0, -1).map(([a, c], i) => { const [p, q] = river[i + 1], t = max(0, min(1, ((x - a) * (p - a) + (y - c) * (q - c)) / ((p - a) ** 2 + (q - c) ** 2))); return hypot(x - a - t * (p - a), (y - c - t * (q - c)) * 0.72) }))
  // blocks of houses in bent rows with streets between them; every fifth street is a wide one
  const nu = 27, nv = 20, node = (i, j) => { const x = i / nu, y = j / nv; return [x + 0.026 * sin(6.1 * y + 1.3) + 0.011 * sin(11 * x + 4 * y), y + 0.034 * sin(5.3 * x + 0.7) + 0.012 * sin(9 * y - 5 * x)] }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const N4 = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)], a = i % 5 ? 0.09 : 0.24, c = i % 5 === 4 ? 0.76 : 0.91, e = j % 5 ? 0.11 : 0.28, f = j % 5 === 4 ? 0.72 : 0.89
    const Q = (s, t) => { const u = a + (c - a) * s, w = e + (f - e) * t, g = (k) => (N4[0][k] * (1 - u) + N4[1][k] * u) * (1 - w) + (N4[3][k] * (1 - u) + N4[2][k] * u) * w; return [U(g(0)), V(g(1))] }, G = [0, 1].map((k) => (N4[0][k] + N4[2][k]) / 2), corner = [Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)]
    if (corner.some(([x, y]) => abs(x) > W - 0.05 || y < 0.04 || y > H - 0.04) || wet(...G) < 0.036 || big.some(([x, y, p, q]) => abs(G[0] - x) < p + 0.013 && abs(G[1] - y) < q + 0.018)) continue
    const away = hypot(G[0] - 0.5, (G[1] - 0.42) * 0.85), k = fleck(i * 7, j + 3); if (k < (away - 0.4) * 2.2) continue
    line([...corner, corner[0]], 0.0105, INK)
    if (k > 0.86) { line([Q(0.25, 0.28), Q(0.75, 0.28), Q(0.75, 0.72), Q(0.25, 0.72), Q(0.25, 0.28)], 0.008, SOFT); continue } // a house round a court
    const mid = 0.38 + 0.24 * fleck(i, j + 1), n = 2 + floor(fleck(i, j + 2) * 3); line([Q(0, mid), Q(1, mid)], 0.008, SOFT); for (let q = 1; q < n; q++) line([Q(q / n, 0), Q(q / n, fleck(q, i + j) < 0.45 ? 1 : mid)], 0.008, SOFT) // shops along the street
  }
  // the Tiber is an empty band between its banks; a breath of blue is our own
  { const o = river.map(([x, y], i) => { const [a, c] = river[max(0, i - 1)], [p, q] = river[min(river.length - 1, i + 1)], dx = U(p) - U(a), dy = V(q) - V(c), l = hypot(dx, dy); return [U(x), V(y), -dy / l, dx / l] }), side = (s) => o.map(([x, y, a, c]) => [max(-W, min(W, x + a * s)), max(0, min(H, y + c * s))]), l = side(-0.17), r = side(0.17)
    for (let i = 0; i < l.length - 1; i++) b.both(() => b.quad(m(...l[i], 0.066), m(...l[i + 1], 0.066), m(...r[i + 1], 0.066), m(...r[i], 0.066), 0xc3d6cf)); line(l, 0.012); line(r, 0.012); line([[U(0.655), V(0.56)], [U(0.63), V(0.61)], [U(0.645), V(0.67)], [U(0.668), V(0.62)], [U(0.655), V(0.56)]], 0.01) }
  const turnOf = (x, y, turn) => (u, w) => [U(x) + u * cos(turn) - w * sin(turn), V(y) + u * sin(turn) + w * cos(turn)]
  const ring = (x, y, rx, ry, t, turn = 0, n = 18, c = RED) => { const T = turnOf(x, y, turn); line(range(n + 1).map((i) => T(cos((i * tau) / n) * rx, sin((i * tau) / n) * ry)), t, c) }, rect = (x, y, w, h, t = 0.014, turn = 0, c = RED) => line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, q]) => turnOf(x, y, turn)((a * w) / 2, (q * h) / 2)), t, c)
  const dots = (x, y, w, h, n, turn = 0) => { const T = turnOf(x, y, turn); for (let i = 0; i < n; i++) for (const s of SIDES) { const [u, q] = T(-w / 2 + (w * (i + 0.5)) / n, (s * h) / 2); pane(b, m, u - 0.012, u + 0.012, q - 0.012, q + 0.012, 0.078, RED) } } // rows of columns
  // the Colosseum
  for (const [p, q, t] of [[0.4, 0.31, 0.016], [0.33, 0.25, 0.01], [0.2, 0.13, 0.014]]) ring(0.455, 0.215, p, q, t, 0.5); { const T = turnOf(0.455, 0.215, 0.5); for (let i = 0; i < 24; i++) { const a = (i * tau) / 24; line([T(cos(a) * 0.33, sin(a) * 0.25), T(cos(a) * 0.4, sin(a) * 0.31)], 0.007, RED) } }
  // the Circus Maximus
  for (const [w, t] of [[0.2, 0.015], [0.15, 0.01]]) line([[U(0.6) - w, V(0.17)], [U(0.6) - w, V(0.35)], ...range(7).map((i) => { const a = pi + (pi * i) / 6; return [U(0.6) + cos(a) * w, V(0.35) + sin(a) * w] }), [U(0.6) + w, V(0.17)], [U(0.6) - w, V(0.17)]], t, RED); rect(0.6, 0.27, 0.035, 0.85, 0.012)
  // palaces, squares, baths and theatres
  rect(0.53, 0.36, 0.95, 0.74, 0.015); rect(0.51, 0.36, 0.36, 0.4); dots(0.51, 0.36, 0.28, 0.3, 6); rect(0.556, 0.345, 0.22, 0.36); dots(0.556, 0.345, 0.16, 0.26, 4)
  rect(0.78, 0.13, 1.2, 0.86, 0.016, 0.3); rect(0.78, 0.13, 0.66, 0.36, 0.014, 0.3); ring(0.765, 0.15, 0.12, 0.12, 0.012, 0, 12); rect(0.33, 0.2, 1.0, 0.68, 0.016, -0.3); rect(0.33, 0.2, 0.52, 0.3, 0.013, -0.3)
  rect(0.44, 0.62, 0.32, 0.95, 0.014); dots(0.44, 0.57, 0.24, 0.42, 5); rect(0.473, 0.655, 0.3, 0.32, 0.013); ring(0.473, 0.655, 0.09, 0.09, 0.012, 0, 12); rect(0.36, 0.4, 0.34, 0.6, 0.014, 0.2); dots(0.36, 0.4, 0.26, 0.5, 5, 0.2)
  for (const q of [0.28, 0.2, 0.12]) line([...range(9).map((i) => { const a = 0.5 + (pi * i) / 8; return [U(0.55) + cos(a) * q, V(0.6) + sin(a) * q] })], 0.012, RED); line([[U(0.55) + cos(0.5) * 0.3, V(0.6) + sin(0.5) * 0.3], [U(0.55) - cos(0.5) * 0.3, V(0.6) - sin(0.5) * 0.3]], 0.016, RED)
  // this building, walls picked out: a square, the hall at the top, six bars
  { const w = 0.6, X0 = U(0.45), Y0 = V(0.345); rect(0.45, 0.345, w, w, 0.02); line([[X0 - 0.1, Y0 + w / 2], [X0 - 0.1, Y0 + w / 2 + 0.12], [X0 + 0.1, Y0 + w / 2 + 0.12], [X0 + 0.1, Y0 + w / 2]], 0.016, RED); dots(0.45, 0.345, 0.48, 0.48, 8); for (const s of SIDES) for (const k of [0.085, 0.135, 0.185]) line([[X0 + s * k, Y0 - 0.16], [X0 + s * k, Y0 + 0.16]], 0.011, 0x3f7f86, 0.085) }
}
// Stands in for `hall` and `plan` while they are not loaded: tall doors shut behind the second row of columns, and the door of the room beside.
function shut(b) {
  const O = D.porch, top = F + O.order, z = -25.62, m = faceTo(0, z), xs = [-8.95, ...O.xs, 8.95]
  pane(b, m, -8.95, 8.95, F, top + 0.02, 0, PATINA); for (let i = 0; i < 7; i++) { const a = xs[i] + (i ? 0.5 : 0.05), c = xs[i + 1] - (i < 6 ? 0.5 : 0.05); if (c - a < 0.5) continue; const n = 2, w = (c - a) / n; for (let k = 0; k < n; k++) for (const [v0, v1] of [[F + 0.2, F + 2.6], [F + 2.8, F + 5.2], [F + 5.4, F + 7.6], [F + 7.8, top - 0.3]]) K.framed(b, m, a + k * w + 0.05, a + (k + 1) * w - 0.05, v0, v1, GILT, dim(PATINA, 0.85), { t: 0.09, h: 0.04 }) }
  leafDoor(b, faceTo(D.plan.door, -25.4, 0, F), D.plan.half - 0.27, D.plan.high - 0.3)
}
export default {
  id: 'peace', kind: 'grand', name: 'Temple of Peace', sub: 'A garden of water, roses and Greek statues, as rebuilt about AD 203', notes: [
    { kind: 'known', text: 'Vespasian dedicated it in AD 75. Fire destroyed it in 192 and Septimius Severus rebuilt it, with new pink granite columns: that is what you see. The marble plan of Rome draws this very building.' },
    { kind: 'known', text: 'It was a park, not a market or a law court: an earth square with raised walks on three sides. Seven of its pink columns stand again beside the Forum today.' },
    { kind: 'likely', text: 'Six long bars on the marble plan: the diggers found low platforms under a thin sheet of water, and pots with remains of Gallic roses. Other scholars think they were only flower beds.' },
    { kind: 'likely', text: 'The columns before the hall were 60 Roman feet tall, nearly 18 metres, as high as those of Mars the Avenger next door. Ours have the same share of the smaller square.' },
    { kind: 'known', text: 'Pliny names works kept here: a Nile in black stone with sixteen children, a Venus, the painted hunter Ialysus. Many had been in Nero’s Golden House. Peace put them on view for everybody.' },
    { kind: 'known', text: 'Josephus, who was from Jerusalem, says golden vessels from its Temple, destroyed by Roman soldiers in AD 70, were kept here. The lampstand, table and trumpets are those shown on the Arch of Titus.' },
    { kind: 'guessed', text: 'Where the Jerusalem vessels stood, and whether they were still here after the fire of 192, nobody knows.' },
    { kind: 'known', text: 'The marble plan of Rome was 18 metres wide: 150 slabs in 11 rows, with south-east at the top. The wall still stands, full of clamp holes. Ours is a free sketch, not a copy.' },
    { kind: 'guessed', text: 'Procopius saw a bronze bull and a fountain in front of this forum, and a calf by Myron. We put bull, fountain and Myron’s famous cow inside, so that you can find them.' },
    { kind: 'guessed', text: 'Lawns, olive trees, benches, climbing roses, colours on walls and ceilings, the gable’s wreath, every statue’s pose and nearly every statue’s place, the railing’s pattern, the side doors and the furniture.' },
  ],
  pieces: {
    garden: { w: 57.4, d: 54.2, h: 9.8, versions: ['near', 'far'], cell: 0.3, draw: garden },
    walks: { w: 77.7, d: 63.2, h: 9.4, versions: ['near', 'far'], cell: 0.36, draw: walks },
    front: { w: 74.5, d: 22.6, h: 16.4, versions: ['near', 'far'], cell: 0.3, draw: front },
    hall: { versions: ['near'], cell: 0.22, reach: 12, strength: 0.75, draw: hall },
    plan: { versions: ['near'], cell: 0.2, reach: 11, strength: 0.7, draw: plan },
    shut: { versions: ['near'], cell: 0.4, draw: shut },
  },
}
