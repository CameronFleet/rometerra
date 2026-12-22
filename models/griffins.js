// The House of the Griffins on the Palatine, January 49 BC. Out of doors: `house` (walls, roofs, door) and `court` (the small upper court over the old rooms, only to look at).
// Rooms, loaded with the way in: `hall`, `kitchen`, `ways` (both stairs, the lamp room, the back passage), and the four painted rooms under the ground: `griffins` (room III), `columns` (II), `cubes` (IV), `yellow`.
// `shut` closes the shell while the rooms are away. `yard` is a stand-in for the ground and the neighbours, for the gallery only. All measures come from D in gallery/plan/griffins.js.
// What is copied from the real walls and what is guessed: sources/griffins.md.
import { P, C, dim, rgb, pi, lamp, casement as win, oldFace, dado, patch, pier, slope, ridge, amphora, sack, bar, wallLamp, fleck } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, gaps, things, wells, run } from '../gallery/plan/griffins.js'
const { V, side, span } = M, { pane, slab } = K, both = [-1, 1], { sin, cos, max, min, round, floor, abs, hypot, sqrt } = Math, tau = 2 * pi
const { F, L, X, Z, step, hall: H, kitchen: KI, head: HD, stair: ST, back: BK, porch: O } = D
const lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i), up = (c, k = 1.12) => rgb(c).map((v) => v * k)
const LIME = 0xe9dcb6, OLD = 0xdcc797, MOSS = 0x6b7a4e, OX = 0x7a3a30, TUFA = 0x9c8360, FIELD = 0x7c2a20
const UP = Object.values(gaps).filter((q) => q.y >= 0), LOW = Object.values(gaps).filter((q) => q.y < 0)
const put = (b, k, fn, yaw = 0, y = F) => b.at(things[k][0], y, things[k][1], fn, yaw)
const holes = (list, s, at, a, c, y) => M.holesIn(list, s, at, a, c, y)

// ------------------------------------------------------------ outside
// The shared wall draws a hard-edged damp strip under each window. Here the strip is left out, and soft tapering streaks are drawn instead.
const dry = (b) => { const c = Object.create(b); c.quad = (A, B, C1, D1, col, ka = 1, kb = 1, kc = 1, kd = 1) => { const k = [0.86, 0.94 * 0.86].some((q) => abs(kc - q) < 1e-4) ? 1 / 0.86 : 1; b.quad(A, B, C1, D1, col, ka, kb, kc * k, kd * k) }; return c }
function outer(b, s, at, a, c, y0, y1, color, wins = [], { foot = true, stone = false } = {}) {
  const map = side(s, at), hs = holes(UP.filter((q) => q.out), s, at, a, c, 0).map((h) => { const q = UP.find((g) => g.out && abs(g.at - at) < 0.46 && g.c > a && g.c < c); return [h[0], h[1], -9, q.y + q.top] }), [u0, u1] = span(s, a, c)
  const part = (p, q, v0, v1, list = []) => {
    if (q - p < 0.03 || v1 - v0 < 0.03) return
    if (stone) return K.ashlar(b, map, p, q, v0, v1, stone, { course: 0.62, block: 1.35, vary: 0.17 })
    const m = (p + q) / 2, FF = [(u, v, h) => map(u + m, v, h), q - p]
    oldFace(b.level ? dry(b) : b, FF, v0, v1, color, (b.level ? list : []).map((w) => ({ ...w, u0: w.u0 - m, u1: w.u1 - m })), { flag: 0, foot: v0 < 0.1 ? 0.76 : 1, step: 3.4 })
    if (b.level) for (const w of list) if (w.v0 > 1.8) for (const [d, l] of [[0.1, 1.5], [w.u1 - w.u0 - 0.12, 1.0]]) b.tri(map(w.u0 + d, w.v0 - 0.08 - l, 0.012), map(w.u0 + d + 0.09, w.v0 - 0.08, 0.012), map(w.u0 + d - 0.09, w.v0 - 0.08, 0.012), dim(color, 0.86))
    if (!b.level) for (const w of list) { pane(b, map, w.u0, w.u1, w.v0, w.v1, 0.03, w.leaf === 'shut' ? MOSS : 0x4c2a1c); if (w.leaf === 'open' || w.leaf === 'half') { pane(b, map, w.u0 - 0.38, w.u0, w.v0, w.v1, 0.05, MOSS); if (w.leaf === 'open') pane(b, map, w.u1, w.u1 + 0.38, w.v0, w.v1, 0.05, MOSS) } }
    if (foot && v0 < 0.1) b.level ? dado(b, FF, 0, 0.85, OX, [], V.stone) : pane(b, map, p, q, 0, 0.85, 0.05, OX)
  }
  const list = wins.map((w) => { const [p] = span(s, w.u0, w.u1), q = w.u1 - w.u0; return { ...w, u0: p, u1: p + q } })
  let p = u0; for (const h of hs) { part(p, h[0], y0, y1, list.filter((w) => w.u0 > p && w.u1 < h[0])); part(h[0], h[1], h[3], y1); p = h[1] } part(p, u1, y0, y1, list.filter((w) => w.u0 > p))
}
// Plaster fallen off, and under it the real kind of wall: opus incertum, small stones of any shape
function bare(b, m, u, v, w, h, seed) {
  patch(b, m, u, v, w, h, 'rubble', 0x86704e); const n = round(w * h * 8)
  for (let i = 0; i < n; i++) { const a = fleck(i, seed) * tau, d = sqrt(fleck(i, seed + 2)) * 0.36, x = u + cos(a) * d * w, y = v + sin(a) * d * h, q = 0.09 + 0.06 * fleck(i, seed + 5), k = range(5).map((j) => { const t = (j * tau) / 5 + i, l = q * (0.75 + 0.5 * fleck(i + j * 7, seed)); return m(x + cos(t) * l * 1.25, y + sin(t) * l, 0.042) }), c = b.jit([0xa88e64, 0xb89f74, 0x94805e][i % 3], 0.05); for (let j = 1; j < 4; j++) b.tri(k[0], k[j], k[j + 1], c) }
}
const eWing = 3.75, eRear = 5.5, eHall = 5.05, CX = 5.9, RZ = 1.2 // eaves of the low wings, of the storey over the old rooms, of the hall; half the hall's width outside; where the rear part begins
// THE SIGN OF THE HOUSE, to be known from the street: a steep old gable with painted clay plaques along its slopes, and in it the two griffins, pale on red, each with one great wing. A guess, after the ones below.
function gable(b, R) {
  const y0 = eHall - 0.06, tip = 8.55, z0 = R[3] - 0.12, z1 = Z + 0.4, at = (x) => lerp(tip, y0, abs(x) / 6.3), m = K.faceTo(0, Z)
  for (const e of both) slope(b, (u, s, h) => [e * lerp(6.3, 0, s), lerp(y0, tip, s) + 0.08 + h, e < 0 ? lerp(z0, z1, u) : lerp(z1, z0, u)], z1 - z0, hypot(6.3, tip - y0), { pitch: 1.2, row: 1.55 })
  if (b.level) ridge(b, [0, tip + 0.05, z0], [0, tip + 0.05, z1]); b.tri([6.2, y0, z0 + 0.1], [-6.2, y0, z0 + 0.1], [0, tip, z0 + 0.1], LIME)
  b.quad(m(-CX, eHall - 0.02, 0), m(CX, eHall - 0.02, 0), m(CX, at(CX) - 0.02, 0), m(-CX, at(CX) - 0.02, 0), FIELD); for (const [a, c] of [[-CX, -2.9], [-2.9, 0], [0, 2.9], [2.9, CX]]) b.quad(m(a, at(CX) - 0.03, 0), m(c, at(CX) - 0.03, 0), m(c, at(c) + 0.02, 0), m(a, at(a) + 0.02, 0), FIELD)
  b.box(0, eHall - 0.12, Z + 0.09, 2 * CX + 0.3, 0.24, 0.26, V.white, b.level ? 'fltrd' : 'ft')
  for (const e of both) { // the plaques: cream clay with dark and red squares, a pale edge under the tiles
    const p = (x, d, o = 0) => [e * x, at(x) + 0.1 - d, z1 + o], q = (x0, x1, d0, d1, c, o) => { const k = [p(x0, d1, o), p(x1, d1, o), p(x1, d0, o), p(x0, d0, o)]; b.quad(...(e > 0 ? k : k.reverse()), c) }, n = b.level ? 13 : 7
    q(0, 6.3, 0, 0.46, V.white, 0); b.both(() => b.quad([0, tip - 0.36, z1], [e * 6.3, y0 - 0.36, z1], [e * 6.3, y0 - 0.2, Z], [0, tip - 0.2, Z], 0x7a4a34))
    for (let i = 0; i < n; i++) { const a = (6.3 * (i + 0.14)) / n, c = (6.3 * (i + 0.86)) / n; q(a, c, 0.09, 0.38, i % 2 ? 0x3a2a2a : 0xb8402a, 0.012); if (b.level) { const u = (a + c) / 2, k = [[u, 0.32], [u + 0.1, 0.235], [u, 0.15], [u - 0.1, 0.235]].map(([x, d]) => p(x, d, 0.02)); b.quad(...(e > 0 ? k : k.reverse()), V.white) } }
  }
  const g = (u, v, h) => m(u, v + eHall + 0.12, h); griffinPair(b, g, BOLD); acanthus(b, g, 0.95); if (b.level) for (const e of both) lamp(b, e * 2.6, eHall + 0.5, Z + 1.7, 2.6, 0)
}
function house(b) {
  const w = (u, v, x = 0.55, y = 0.65, leaf = 'lattice', hue = MOSS) => win(u, v, x, y, leaf, hue), low = { foot: false }, sh = (u, leaf = 'open', y = 3.95) => w(u, y, 0.75, 1.05, leaf)
  // the street front: old tufa blocks round a tall door, and two low plastered wings
  outer(b, 'f', Z, -CX, -O.x, 0, eHall, TUFA, [], { stone: TUFA }); outer(b, 'f', Z, O.x, CX, 0, eHall, TUFA, [], { stone: TUFA }); outer(b, 'f', Z, -O.x, O.x, O.top, eHall, TUFA, [], { stone: TUFA })
  outer(b, 'f', Z, -X, -CX, 0, eWing, LIME, [w(-8.6, 2.45)]); outer(b, 'f', Z, CX, X, 0, eWing, LIME, [w(8.8, 2.45)])
  for (const e of both) { const q = [[e * X, eWing, Z], [e * CX, eWing, Z], [e * CX, eHall - 0.1, Z]]; b.tri(...(e > 0 ? [q[1], q[0], q[2]] : q), LIME) }
  outer(b, 'l', -X, RZ, Z, 0, eWing, LIME, [w(10.2, 2.4), w(12.6, 2.4)]); outer(b, 'r', X, RZ, Z, 0, eWing, LIME, [w(10.9, 2.4)])
  // the storey over the old rooms: shuttered, half of it asleep
  outer(b, 'l', -X, -Z, RZ, 0, eRear, OLD, [sh(-11.6, 'shut'), sh(-7.9, 'open'), sh(-4.2, 'half'), sh(-0.9, 'shut')]); outer(b, 'r', X, -Z, RZ, 0, eRear, OLD, [sh(-11.4, 'open'), sh(-6.6, 'shut'), sh(-1.8, 'open')])
  outer(b, 'b', -Z, -X, X, 0, eRear, OLD, [sh(-9.2, 'shut'), sh(-5.2, 'open'), sh(-1.4, 'shut'), sh(2.4, 'half'), sh(6.0, 'open'), sh(9.6, 'shut')])
  outer(b, 'f', RZ, -X, -CX, 3.6, eRear, OLD, [w(-8.6, 4.35, 0.6, 0.6)], low); outer(b, 'f', RZ, CX, X, 3.6, eRear, OLD, [w(8.8, 4.35, 0.6, 0.6)], low)
  if (b.level) for (const [x, z, sx, sz, t] of [[-X, -Z, -1, -1, eRear], [X, -Z, 1, -1, eRear], [-X, Z, -1, 1, eWing], [X, Z, 1, 1, eWing]]) for (const [s, at, a, c] of [[sz > 0 ? 'f' : 'b', z, sx > 0 ? x - 0.6 : x, sx > 0 ? x : x + 0.6], [sx > 0 ? 'r' : 'l', x, sz > 0 ? z - 0.6 : z, sz > 0 ? z : z + 0.6]]) pier(b, side(s, at), ...span(s, a, c), 0, t, TUFA, 0.06)
  // roofs. Over the hall an old kind that sheds the rain outwards from a high opening (Vitruvius' displuviate); a ring over the rear storey, round its little court; two sheds
  const R = [H.open[0], H.open[1], H.open[2], H.open[3]]
  M.ringRoof(b, [-6.3, 6.3, 0.9, R[3]], R, R, eHall - 0.06, H.ridge, 0, { inner: '', outer: 'blr', ridges: 'blr', pitch: 1.2, row: 1.55 }); gable(b, R)
  M.ringRoof(b, [-11.85, 11.85, -14.8, 1.55], [-8.5, 8.5, -11.5, -1.9], COURT.open, eRear - 0.08, 6.75, 5.5, { pitch: 1.35, row: 1.8 })
  for (const e of both) { slope(b, (u, s, h) => [e * lerp(11.88, CX, s), lerp(eWing - 0.1, eHall - 0.22, s) + 0.06 + h, e < 0 ? lerp(RZ + 0.02, Z + 0.32, u) : lerp(Z + 0.32, RZ + 0.02, u)], 13.5, 6.1, { pitch: 1.35, row: 2 })
    if (b.level) b.both(() => b.quad([e * 11.86, eWing - 0.2, Z + 0.3], [e * CX, eHall - 0.32, Z + 0.3], [e * CX, eHall - 0.1, Z + 0.3], [e * 11.86, eWing + 0.02, Z + 0.3], V.wood)) }
  { const [x0, x1, z0, z1] = R, y = H.ridge // the opening: a timber rim, and inside it plaster down to the ceiling
    for (const z of [z0, z1]) b.box((x0 + x1) / 2, y - 0.12, z, x1 - x0 + 0.3, 0.3, 0.24, V.wood, 'fbt'); for (const x of [x0, x1]) b.box(x, y - 0.12, (z0 + z1) / 2, 0.24, 0.3, z1 - z0, V.wood, 'lrt')
    for (const [s, at, a, c] of [['f', z0, x0, x1], ['b', z1, x0, x1], ['r', x0, z0, z1], ['l', x1, z0, z1]]) pane(b, side(s, at), ...span(s, a, c), H.top + 0.05, y - 0.1, 0.02, up(0xfaf4e4, 1.35)) }
  if (b.level) { // rain: this roof throws it at the walls. Gutters, clay pipes that overflow, a jar at the foot, stains
    for (const e of both) { b.box(e * 6.36, eHall - 0.14, 8.2, 0.16, 0.12, 12.9, V.terra, 'fblrt'); b.at(e * 5.6, 0, Z + 0.13, () => { for (let i = 0; i < 6; i++) b.lathe([[0.11, 0.55 + i * 0.72, 0.8], [0.095, 1.2 + i * 0.72], [0.135, 1.2 + i * 0.72], [0.135, 1.27 + i * 0.72]], 6, b.jit(V.terra, 0.1)); b.lathe([[0.13, 4.8], [0.24, 5.0], [0.2, 5.0]], 6, V.terra) })
      b.at(e * 5.6, 0, Z + 0.24, () => { b.lathe([[0.16, 0, 0.7], [0.32, 0.28], [0.3, 0.5], [0.22, 0.6], [0.27, 0.66], [0.2, 0.62]], 8, 0xb8683c); b.lit(0.3, () => b.lathe([[0.22, 0.56], [0, 0.56]], 8, V.water)) }) }
    patch(b, side('f', Z), -7.2, 1.7, 1.3, 1.5, 'rubble', 0x9a8058); patch(b, side('f', Z), 7.1, 2.0, 0.6, 2.4, 'crack'); patch(b, side('r', X), -5.0, 2.0, 2.0, 1.4, 'rubble', 0x9a8058); patch(b, side('r', X), 4.6, 2.2, 1.5, 1.0, 'mend', 0xf0e2b8); patch(b, side('b', -Z), 5.2, 2.2, 1.7, 1.1, 'mend', 0xf0e2b8); bare(b, side('b', -Z), -4.9, 1.95, 4.4, 2.3, 3); bare(b, side('r', X), 7.6, 1.95, 2.2, 1.7, 8); patch(b, side('l', -X), -6.2, 2.0, 1.8, 1.3, 'rubble', 0x9a8058)
  }
  if (b.level) { // a prop against the leaning side, a kitchen vent, mended and mossy tiles
    for (const z of [5.4, 8.2]) { b.limb([X + 0.38, 0, z], [X + 0.02, 2.9, z], 0.1, 0.09, V.wood, 5); b.box(X + 0.05, 2.7, z, 0.1, 0.5, 0.5, V.wood) }
    b.at(-8.3, 4.35, 3.2, () => { b.box(0, 0, 0, 1.1, 0.95, 0.9, 0x4a2a1e, 'fblr'); for (const x of both) for (const z of both) b.box(x * 0.5, 0, z * 0.4, 0.13, 0.95, 0.13, V.wood, 'fblr'); for (const e of both) b.at(0, 1.18, 0, () => b.box(0, 0, e * 0.36, 1.5, 0.09, 0.86, e > 0 ? 0xcf5935 : 0xe37c47, 'fblrtd'), 0, 1, e * 0.5) })
    b.both(() => { for (let i = 0; i < 26; i++) { const e = i % 2 ? 1 : -1, t = 0.08 + 0.8 * fleck(i, 3), x = lerp(11.6, 6.2, t), z = lerp(2.2, 13.8, fleck(i, 1)), y = lerp(eWing - 0.1, eHall - 0.22, t) + 0.215, w = 0.24 + 0.2 * fleck(i, 5), k = (eHall - 0.12 - eWing) / 5.98 * w; b.quad([e * (x + w), y - k, z - 0.3], [e * (x + w), y - k, z + 0.3], [e * (x - w), y + k, z + 0.3], [e * (x - w), y + k, z - 0.3], b.jit(i % 3 ? 0x8a8a4c : 0xf0b080, 0.1)) } })
  }
  if (b.level) { // two buttresses against the slope, and by the garden door jars and a bench
    for (const z of [-4.2, -9.0]) { const q = (x, y, e) => [X + x, y, z + e * lerp(0.66, 0.42, y / 2.9)], c = b.jit(TUFA, 0.05); b.quad(q(0.42, 0, 1), q(0.42, 0, -1), q(0.3, 2.3, -1), q(0.3, 2.3, 1), c); b.quad(q(0.3, 2.3, 1), q(0.3, 2.3, -1), q(0, 2.9, -1), q(0, 2.9, 1), dim(c, 1.1)); for (const e of both) b.both(() => { b.quad(q(0, 0, e), q(0.42, 0, e), q(0.3, 2.3, e), q(0, 2.3, e), dim(c, 0.9)); b.tri(q(0, 2.3, e), q(0.3, 2.3, e), q(0, 2.9, e), dim(c, 0.9)) }) }
    amphora(b, 7.05, 0, -14.68, 0.95); amphora(b, 6.55, 0, -14.66, 0.8, P.clayPale); b.box(5.0, 0.4, -14.62, 1.7, 0.09, 0.38, V.pale, 'fblrt'); for (const e of both) b.box(5.0 + e * 0.6, 0, -14.62, 0.16, 0.4, 0.32, TUFA, 'fblr') }
  // light wells for the last room, in the foot of the back wall
  for (const x of wells.at) { const m = side('b', -Z), [u0, u1] = span('b', x - wells.w / 2, x + wells.w / 2), [v0, v1] = wells.out; b.lit(0, () => pane(b, m, u0, u1, v0, v1, 0.055, 0x3a2620)); if (!b.level) continue
    for (const [p, q, r, s] of [[u0 - 0.16, u1 + 0.16, v1, v1 + 0.2], [u0 - 0.16, u1 + 0.16, v0 - 0.14, v0], [u0 - 0.16, u0, v0, v1], [u1, u1 + 0.16, v0, v1]]) { pane(b, m, p, q, r, s, 0.12, V.stone); b.quad(m(p, s, 0.12), m(q, s, 0.12), m(q, s, 0), m(p, s, 0), V.stone) } for (let i = 1; i < 4; i++) bar(b, m, lerp(u0, u1, i / 4), v0, lerp(u0, u1, i / 4), v1, 0.022, 0.1, P.iron, 0.04) }
  // the door: a step, tufa jambs with plain block capitals, a plain lintel
  b.box(0, 0, Z + 0.16, 4.4, step, 0.42, V.stone, 'flrt'); b.box(0, 0, Z - 0.05, 2 * O.x, F, 0.3, V.stone, 'ft')
  for (const e of both) { b.box(e * (O.x + 0.24), 0, Z + 0.05, 0.62, O.top - 0.3, 0.22, 0xc3a878, b.level ? 'flr' : 'f'); if (b.level) { b.box(e * (O.x + 0.24), O.top - 0.3, Z + 0.08, 0.8, 0.36, 0.3, V.stone, 'flrtd'); b.box(e * (O.x + 0.24), O.top - 0.42, Z + 0.06, 0.7, 0.1, 0.26, V.wine, 'flrtd') } }
  b.box(0, O.top + 0.06, Z + 0.06, 5.2, 0.42, 0.26, V.stone, b.level ? 'flrtd' : 'f'); if (b.level) { b.box(0, O.top + 0.48, Z + 0.1, 5.5, 0.12, 0.4, V.white, 'flrtd') }
  if (!b.level) { b.quad([-O.x, 0.1, Z - 0.2], [O.x, 0.1, Z - 0.2], [O.x, O.top, Z - 0.7], [-O.x, O.top, Z - 0.7], 0x6a3826); for (const [q, s] of [[gaps.garden, 'b'], [gaps.side, 'l']]) pane(b, side(s, -(s === 'l' ? X : Z)), ...span(s, q.c - q.w / 2, q.c + q.w / 2), q.y, q.y + q.top, 0.0, 0x5a3022); return }
  slab(b, -O.x, O.x, O.z, Z - 0.2, F, 0xc87f5a); for (const e of both) { const s = e > 0 ? 'l' : 'r'; M.painted(b, side(s, e * O.x), ...span(s, O.z, Z - 0.02), F, O.top - F, { style: 'first', seed: e }); put(b, e < 0 ? 'seatP' : 'seatP2', () => { b.box(0, 0, 0, 0.42, 0.42, 1.2, TUFA, 'fblr'); b.box(0, 0.42, 0, 0.48, 0.08, 1.26, V.stone, 'fblrt') }) }
  M.painted(b, side('f', O.z), -O.x, O.x, F, O.top - F, { style: 'first', holes: holes(UP, 'f', O.z, -O.x, O.x, F) }); M.wayFrame(b, gaps.front, F, { faces: 'f', wide: 0.26, trim: V.stone, thick: 0.4 }); K.joists(b, (u, v, h) => [u, O.top - 0.2 - h, v], -O.x, O.x, O.z, Z, { n: 5, deep: 0.2, wide: 0.22, color: V.wood, back: 0x9a6238 })
  for (const e of both) wallLamp(b, e * 2.75, 2.7, Z - 0.12, 0.76)
  M.wayFrame(b, gaps.side, F, { faces: 'b', trim: TUFA, cornice: false, wide: 0.16 }); M.wayFrame(b, gaps.garden, 0, { faces: 'b', trim: TUFA, cornice: false, wide: 0.2, thick: 0.6 }); b.box(-X - 0.22, 0, gaps.side.c, 0.44, step, 2.9, V.stone, 'fblt')
  K.torch(b, 7.6, 2.4, -Z, pi); K.torch(b, -X + 0.1, 2.5, gaps.side.c + 1.95, -pi / 2)
  // ivy on the back wall, from the ground to the eaves
  { const leaf = { n: 5, tones: [0x3f5f34, 0x4d7a3c, 0x6f9448] }; let at = [11.0, 0, -Z - 0.16]; for (const q of [[10.95, 1.6, -Z - 0.12], [11.1, 3.1, -Z - 0.12], [10.8, 4.8, -Z - 0.12]]) { b.limb(at, q, 0.08, 0.06, 0x7a5a42, 4, false); at = q } for (const [x, y, r] of [[11.0, 5.0, 0.4], [10.5, 5.15, 0.5], [11.1, 4.2, 0.36], [10.9, 3.3, 0.36], [11.15, 2.4, 0.3], [11.0, 0.3, 0.34], [10.0, 5.2, 0.4]]) M.clump(b, x, y, -Z - 0.06, r, r * 0.95, { ...leaf, seed: x * 3 + y }) }
}
// The little court of the upper storey, over the old rooms: closed up, look-only. Its floor lies over the vaults
const COURT = { open: [-5.0, 5.0, -8.6, -4.9], y: 3.05 }
function court(b) {
  const [x0, x1, z0, z1] = COURT.open, y = COURT.y, W = [x0 - 1.5, x1 + 1.5, z0 - 1.4, z1 + 1.4], top = 5.42
  slab(b, W[0], W[1], W[2], W[3], y, 0xe6d6ae)
  for (const [s, at, a, c] of [['f', W[2], W[0], W[1]], ['b', W[3], W[0], W[1]], ['r', W[0], W[2], W[3]], ['l', W[1], W[2], W[3]]]) { const m = side(s, at), [u0, u1] = span(s, a, c); pane(b, m, u0, u1, y, top + 0.5, 0, 0xe8cf98); pane(b, m, u0, u1, y, y + 0.7, 0.02, OX); if (b.level) for (let i = 0, n = s === 'f' || s === 'b' ? 3 : 1; i < n; i++) M.blindDoor(b, m, lerp(u0, u1, (i + 0.5) / n), y, 1.0, 1.9, {}) }
  for (const z of [z0, z1]) { b.box(0, top - 0.12, z, x1 - x0 + 0.3, 0.24, 0.26, V.wood, 'fbd'); for (let i = 0; i < 5; i++) b.at(lerp(x0, x1, i / 4), y, z, () => M.column(b, top - 0.12 - y, 0.15, { sides: 7 })) } for (const x of [x0, x1]) { b.box(x, top - 0.12, (z0 + z1) / 2, 0.26, 0.24, z1 - z0, V.wood, 'lrd') }
  if (b.level) K.paving(b, { x0: x0 + 0.2, x1: x1 - 0.2, z0: z0 + 0.2, z1: z1 - 0.2, y: y + 0.02, nx: 7, nz: 3, joint: 0.03, color: () => b.jit(0xd8c08c, 0.06) })
  b.box(-2.7, y, -6.75, 1.5, 0.5, 1.5, TUFA, 'fblrt'); M.cypress(b, -2.7, y + 0.5, -6.75, 5.6, { r: 0.72, seed: 2 }); M.tub(b, 3.6, y, -7.6, { seed: 3, h: 1.3 }); M.tub(b, 3.6, y, -5.7, { seed: 5, h: 1.2 }); if (b.level) b.at(1.0, y, -6.75, () => M.wellHead(b, 0.42, 0.66, { color: V.stone }))
}

// ------------------------------------------------------------ paint. Everything on the lower walls is flat colour on a wall map, a hair apart
// Keep the part of a polygon that lies in [u0, u1] x [v0, v1], and draw it.
function patchwork(b, map, poly, [u0, u1, v0, v1], color, o) {
  for (const [k, s, lim] of [[0, 1, u0], [0, -1, u1], [1, 1, v0], [1, -1, v1]]) { const r = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], a = (p[k] - lim) * s, c = (q[k] - lim) * s; if (a >= 0) r.push(p); if (a * c < 0) { const t = a / (a - c); r.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]) } } poly = r; if (poly.length < 3) return }
  for (let i = 1; i < poly.length - 1; i++) b.tri(map(poly[0][0], poly[0][1], o), map(poly[i][0], poly[i][1], o), map(poly[i + 1][0], poly[i + 1][1], o), color)
}
// Cubes in perspective: three rhombs of side s to a cube. colors: [top, left, right]; the right one is the ground. turn: the pattern lies on its side, as on the walls.
function cubes(b, map, box, s, [top, left, right], o = 0.02, { turn = false, vary = 0.05 } = {}) {
  const [u0, u1, v0, v1] = box; pane(b, map, u0, u1, v0, v1, o, right)
  const w = s * sqrt(3) / 2, [A, B] = turn ? [v1 - v0, u1 - u0] : [u1 - u0, v1 - v0], T = turn ? (p) => p.map(([x, y]) => [u0 + y, v0 + x]).reverse() : (p) => p.map(([x, y]) => [u0 + x, v0 + y])
  for (let j = 0; j <= B / (1.5 * s) + 1; j++) for (let i = 0; i <= A / (2 * w) + 1; i++) { const x = 2 * w * i + (j % 2 ? w : 0), y = 1.5 * s * j; patchwork(b, map, T([[x, y], [x + w, y + s / 2], [x, y + s], [x - w, y + s / 2]]), box, b.jit(top, vary), o + 0.006); patchwork(b, map, T([[x, y], [x - w, y + s / 2], [x - w, y - s / 2], [x, y - s]]), box, b.jit(left, vary), o + 0.006) }
}
// A slab of alabaster or onyx: clouds with pale edges, as the painters did them. tones: [ground, cloud, heart, pale edge]
function onyx(b, map, box, o = 0.02, seed = 0, tones = [0x8a3f2c, 0xd9a04a, 0xc07830, 0xf0dcb0]) {
  const [u0, u1, v0, v1] = box, w = u1 - u0, h = v1 - v0, n = max(3, round(w * h * 7)); pane(b, map, u0, u1, v0, v1, o, tones[0])
  for (let i = 0; i < n; i++) {
    const u = u0 + w * fleck(i + seed * 7, 1), v = v0 + h * ((i + 0.2 + 0.6 * fleck(i, seed)) / n), r = min(0.36, w * 0.42) * (0.55 + 0.6 * fleck(i, seed + 4)), g = i % 4 === 3 ? 0x8fa39a : i % 3 === 1 ? 0xe6c9a4 : tones[1]
    const ring = (k, dx) => range(8).map((j) => { const a = (j * tau) / 8, q = r * k * (0.74 + 0.5 * fleck(j + i * 9, seed)); return [u + dx + cos(a) * q * 1.15, v + sin(a) * q] })
    patchwork(b, map, ring(1, 0), box, tones[3], o + 0.004 + i * 0.0006); patchwork(b, map, ring(0.8, 0.01), box, b.jit(g, 0.06), o + 0.008 + i * 0.0006); if (r > 0.16) patchwork(b, map, ring(0.36, 0.03), box, tones[2], o + 0.012 + i * 0.0006)
  }
}
// Split a wall between its openings; clip(...) gives the free lengths between two heights
const clip = (u0, u1, hs, v0, v1, m = 0.1) => hs.reduce((l, q) => (q[3] <= v0 + 0.01 || q[2] >= v1 - 0.01 ? l : l.flatMap(([a, c]) => (q[1] + m <= a || q[0] - m >= c ? [[a, c]] : [[a, q[0] - m], [q[1] + m, c]].filter(([p, r]) => r - p > 0.08)))), [[u0, u1]])
// Level bands, cut every 1.6 m so that lamplight can pool on them: [v0, v1, colour]
const bands = (b, m, u0, u1, hs, y, list, o = 0.012) => { for (const [v0, v1, c, h = o] of list) for (const [p, q] of clip(u0, u1, hs, y + v0, y + v1)) { const n = max(1, round((q - p) / 1.6)); for (let i = 0; i < n; i++) pane(b, m, lerp(p, q, i / n), lerp(p, q, (i + 1) / n), y + v0, y + v1, h, c) } }
const plaster = (b, m, u0, u1, y, h, color, hs) => K.skin(b, m, u0, u1, y, y + h, color, { holes: hs, du: 1.6, dv: 1.7, vary: 0.012 })
// A plain painted edge round an opening on its wall, and the lining through the wall
function trimmed(b, q, { faces = 'fb', color = 0xe9d6a8, wide = 0.1, sill = 0xe8dcc0 } = {}) {
  const w = q.w / 2, t = q.half
  b.at(q.on === 'x' ? q.at : q.c, q.y, q.on === 'x' ? q.c : q.at, () => {
    b.quad([-w, 0, t], [-w, 0, -t], [-w, q.top, -t], [-w, q.top, t], color); b.quad([w, 0, -t], [w, 0, t], [w, q.top, t], [w, q.top, -t], color); b.quad([-w, q.top, -t], [w, q.top, -t], [w, q.top, t], [-w, q.top, t], dim(color, 0.75)); for (const e of both) { const u = e * w, f = (z, y) => [u - e * 0.004, y, z]; for (const [v0, v1, c] of [[0, 0.85, OX], [0.85, 0.92, 0xf0dcaa]]) { const p = [f(t, v0), f(-t, v0), f(-t, v1), f(t, v1)]; b.quad(...(e < 0 ? p : p.reverse()), c) } }
    b.quad([-w, 0.008, t], [w, 0.008, t], [w, 0.008, -t], [-w, 0.008, -t], sill); for (const z of [t - 0.08, -t + 0.02]) b.quad([-w, 0.014, z + 0.06], [w, 0.014, z + 0.06], [w, 0.014, z], [-w, 0.014, z], 0x574a48)
    for (const f of both) if (faces.includes(f > 0 ? 'f' : 'b')) b.at(0, 0, 0, () => { const m = K.faceTo(0, t); for (const e of both) pane(b, m, min(e * w, e * (w + wide)), max(e * w, e * (w + wide)), 0, q.top, 0.03, color); pane(b, m, -w - wide, w + wide, q.top, q.top + 0.07, 0.03, color) }, f > 0 ? 0 : pi)
  }, q.on === 'x' ? pi / 2 : 0)
}
// The four walls of a lower room, each with the same kind of paint. style(b, map, u0, u1, y, holes, side)
const four = (r, fn, skip = '') => { for (const [s, at, a, c] of [['f', r.z0, r.x0, r.x1], ['b', r.z1, r.x0, r.x1], ['r', r.x0, r.z0, r.z1], ['l', r.x1, r.z0, r.z1]]) if (!skip.includes(s)) fn(side(s, at), ...span(s, a, c), holes(LOW, s, at, a, c, L), s) }

// ROOM II. A ledge with cubes and lozenges; before the wall stand columns of drums, ringed in red, their blocks carved with rings and rhombs; behind them slabs of porphyry and onyx by turns, a green frieze, cornices
const RED = 0xb8321f, PORPH = 0x9c2a26, CREAM = 0xf1e2bb, PURPLE = 0x4e3047, GREEN = 0x3f6248, GOLDEN = 0xd9a43c, UMBER = 0xb98a42
function drums(b, m, u, v0, v1, o = 0.06) {
  const r = 0.105, h = 0.255, top = v1 - 0.42, y = v0 + 0.13
  ;[1.08, 1.12, 0.98, 0.8].forEach((k, j) => pane(b, m, u - r + (j * r) / 2, u - r + ((j + 1) * r) / 2, y, top + 0.02, o, dim(0xf4e8ca, k)))
  const n = round((top - y) / h), H = (top - y) / n
  for (let i = 0; i < n; i++) { const v = y + H * i, c = v + H * 0.52, q = 0.05; pane(b, m, u - r, u + r, v - 0.016, v + 0.016, o + 0.005, RED)
    if (i % 2) { const ring = (k, col, e) => { const p = range(6).map((j) => [u + cos((j * tau) / 6) * k, c + sin((j * tau) / 6) * k]); for (let j = 1; j < 5; j++) b.tri(...[p[0], p[j], p[j + 1]].map((a) => m(a[0], a[1], e)), col) }; ring(q * 1.05, 0xc99a6a, o + 0.006); ring(q * 0.55, 0xf4e8ca, o + 0.009) } else b.quad(m(u - q * 1.2, c - q * 0.7, o + 0.006), m(u + q * 0.5, c - q * 0.7, o + 0.006), m(u + q * 1.2, c + q * 0.7, o + 0.006), m(u - q * 0.5, c + q * 0.7, o + 0.006), 0xcfa676) }
  pane(b, m, u - 0.18, u + 0.18, v0, v0 + 0.05, o, 0x2f4a3a); b.quad(m(u - 0.17, v0 + 0.05, o), m(u + 0.17, v0 + 0.05, o), m(u + 0.115, v0 + 0.14, o), m(u - 0.115, v0 + 0.14, o), 0x4a6a52)
  leafCap(b, m, u, top, v1, r, o + 0.004, 0x7f9aa0)
}
function leafCap(b, m, u, v0, v1, r, o, ring) { // a painted capital: a ring, two rows of leaves, corner scrolls, a slab
  const h = v1 - v0, q = (a, c, e, f, col, k = 0) => b.quad(m(u + a[0], v0 + a[1] * h, o + k), m(u + c[0], v0 + c[1] * h, o + k), m(u + e[0], v0 + e[1] * h, o + k), m(u + f[0], v0 + f[1] * h, o + k), col), R = r * 1.9
  if (ring) q([-r * 1.1, 0], [r * 1.1, 0], [r * 1.1, 0.14], [-r * 1.1, 0.14], ring); q([-r, 0.14], [r, 0.14], [R * 0.86, 0.86], [-R * 0.86, 0.86], 0xe2c890)
  for (const [a, w, t] of [[-0.62, 0.5, 0.52], [0, 0.56, 0.58], [0.62, 0.5, 0.52]]) b.tri(m(u + (a - w / 2) * r, v0 + 0.14 * h, o + 0.004), m(u + (a + w / 2) * r, v0 + 0.14 * h, o + 0.004), m(u + a * r * 1.25, v0 + t * h, o + 0.004), a ? 0xf6e8c4 : 0xfff2d0)
  for (const e of both) { const p = [m(u + e * R * 0.42, v0 + 0.86 * h, o + 0.006), m(u + e * r * 0.8, v0 + 0.56 * h, o + 0.006), m(u + e * R * 1.02, v0 + 0.72 * h, o + 0.006), m(u + e * R * 0.98, v0 + 0.9 * h, o + 0.006)]; b.quad(...(e > 0 ? p : [...p].reverse()), 0xf6e8c4) }
  q([-R, 0.86], [R, 0.86], [R * 1.04, 1], [-R * 1.04, 1], 0xfff2d0, 0.004)
}
function columnsWall(b, m, u0, u1, y, hs, { bay = 1.72, seed = 0 } = {}) {
  const lines = (list, o) => bands(b, m, u0, u1, hs, y, list, o)
  plaster(b, m, u0, u1, y, D.columns.h, CREAM, hs)
  lines([[0, 0.9, UMBER], [0.9, 0.96, 0xf0d89c, 0.02], [0.96, 1.0, RED, 0.02], [1.0, 1.06, 0xd8b564, 0.02]])
  lines([[2.5, 2.54, RED], [2.54, 2.6, CREAM, 0.02], [2.6, 2.63, RED], [2.63, 2.79, GREEN], [2.79, 2.82, RED], [2.82, 2.87, 0xf6ead0, 0.03], [2.87, 2.89, 0x2a2428], [2.89, 2.99, PURPLE], [2.99, 3.02, 0xf6ead0, 0.02], [3.02, 3.1, 0xecd8a8, 0.03], [3.1, 3.2, PORPH], [3.2, 3.27, 0xc98270], [3.27, 3.35, 0x6e221e], [3.35, 3.4, 0xd8c078, 0.04]])
  { const n = round((u1 - u0) / 0.17); for (let i = 0; i < n; i++) pane(b, m, lerp(u0, u1, (i + 0.25) / n), lerp(u0, u1, (i + 0.7) / n), y + 3.045, y + 3.09, 0.036, 0xb8604a); const k = round((u1 - u0) / 0.5); for (let i = 0; i < k; i++) { const a = lerp(u0, u1, (i + 0.1) / k), c = lerp(u0, u1, (i + 0.86) / k); b.quad(m(a, y + 3.285, 0.018), m(c, y + 3.285, 0.018), m(c + 0.03, y + 3.335, 0.018), m(a + 0.03, y + 3.335, 0.018), 0x4a1a1a) } }
  let k = seed
  for (const [p, q] of clip(u0, u1, hs, y + 1.1, y + 2.4, 0.12)) {
    const n = max(1, round((q - p) / bay)), W = (q - p) / n
    for (let i = 0; i < n; i++, k++) {
      const a = p + W * i, c = a + W, A = a + (i ? 0.1 : 0), B = c - (i < n - 1 ? 0.1 : 0), v0 = y + 1.06, v1 = y + 2.5, small = W < 0.95
      const t = min(0.16, W * 0.12), at = [t, t + 0.03, t + 0.03 + t * 0.9, t + 0.1 + t * 0.9]
      for (const e of both) { const x = (d) => (e < 0 ? A + d : B - d), f = (d0, d1, col, o = 0.014) => pane(b, m, min(x(d0), x(d1)), max(x(d0), x(d1)), v0, v1, o, col); f(0, at[0], PURPLE); f(at[0], at[1], RED); f(at[2], at[3], RED); for (let j = 0; j < 4; j++) pane(b, m, min(x(at[1]), x(at[2])), max(x(at[1]), x(at[2])), lerp(v0, v1, j / 4), lerp(v0, v1, (j + 1) / 4), 0.014, b.jit([0xf4e8c4, 0xe4dfae][(j + k) % 2], 0.05)) }
      const box = [A + at[3], B - at[3], v0 + 0.05, v1 - 0.05]; pane(b, m, box[0], box[1], v0, v1, 0.014, RED); if (small || k % 2 === 0) for (let j = 0; j < 2; j++) pane(b, m, box[0] + 0.03, box[1] - 0.03, lerp(box[2], box[3], j / 2), lerp(box[2], box[3], (j + 1) / 2), 0.02, 0xc83a26); else onyx(b, m, box, 0.02, k)
      { const x = clip(p, q, [], 0, 0)[0], mid = min(x[1], max(x[0], (a + c) / 2)); pane(b, m, mid - 0.11, mid + 0.11, y + 2.62, y + 2.8, 0.02, RED); pane(b, m, mid - 0.075, mid + 0.075, y + 2.645, y + 2.775, 0.026, GOLDEN) }
      const d0 = a + 0.2, d1 = c - 0.2; if (d1 - d0 > 0.4) { pane(b, m, d0 - 0.04, d1 + 0.04, y + 0.26, y + 0.8, 0.018, 0xe9cf92); cubes(b, m, [d0, d1, y + 0.3, y + 0.76], 0.135, [RED, 0x33262a, 0xf4e6c4], 0.022, { turn: true }) }
    }
    for (let i = 1; i < n; i++) { const u = p + W * i, dark = 0x8a6b38 // the plinth that comes forward under each column, a net of lozenges on it
      pane(b, m, u - 0.17, u + 0.17, y + 0.1, y + 0.93, 0.03, dark); b.quad(m(u + 0.17, y + 0.1, 0.03), m(u + 0.24, y + 0.16, 0.03), m(u + 0.24, y + 0.87, 0.03), m(u + 0.17, y + 0.93, 0.03), dim(dark, 0.6)); pane(b, m, u - 0.19, u + 0.22, y + 0.86, y + 0.93, 0.038, 0x4a3218); pane(b, m, u - 0.21, u + 0.25, y + 0.93, y + 1.06, 0.04, 0xf0d89c)
      for (let j = 0; j < 5; j++) for (const e of both) { const x = u + e * 0.082, v = y + 0.19 + j * 0.155, r = 0.064; b.quad(m(x, v - r * 0.95, 0.036), m(x + r, v, 0.036), m(x, v + r * 0.95, 0.036), m(x - r, v, 0.036), (j + (e > 0)) % 2 ? 0xd2ae62 : 0xb08c4a) }
      drums(b, m, u, y + 1.06, y + 3.37) }
  }
}
// ROOM IV. Scales in the ledge, slabs of cubes between red strips and onyx, slim fluted columns, a cornice like a box, pale blocks above
function scales(b, m, [u0, u1, v0, v1], o, s = 0.15) {
  pane(b, m, u0, u1, v0, v1, o, 0x8f7a52); const nv = round((v1 - v0) / (s * 0.95)), nu = round((u1 - u0) / s), U = (u1 - u0) / nu, W = (v1 - v0) / nv, box = [u0, u1, v0, v1]
  for (let j = nv - 1; j >= 0; j--) for (let i = 0; i <= nu; i++) { const u = u0 + U * (i + (j % 2 ? 0 : 0.5)), v = v0 + W * j, a = (k, d) => range(5).map((q) => [u - cos((q * pi) / 4) * U * 0.48 * k, v + sin((q * pi) / 4) * W * k + d]).reverse(); if (u > u1 + 0.01) continue; patchwork(b, m, a(1, 0), box, 0xf2e2b4, o + 0.004); patchwork(b, m, a(0.62, 0.01), box, b.jit(0xa8926a, 0.1), o + 0.008) }
}
function fluted(b, m, u, v0, v1, o = 0.06) { const r = 0.075, t = v1 - 0.36; [0.82, 1.1, 0.88, 1.12, 0.84, 0.66].forEach((k, j) => pane(b, m, u - r + (j * r) / 3, u - r + ((j + 1) * r) / 3, v0 + 0.1, t + 0.02, o, dim(0xe8c878, k))); pane(b, m, u - 0.13, u + 0.13, v0, v0 + 0.05, o, 0xe8cf90); pane(b, m, u - 0.1, u + 0.1, v0 + 0.05, v0 + 0.11, o + 0.002, 0xc89a4a); leafCap(b, m, u, t, v1, r * 1.15, o + 0.004, 0xb8462e) }
function cubesWall(b, m, u0, u1, y, hs, { bay = 1.62, seed = 0 } = {}) {
  plaster(b, m, u0, u1, y, D.cubes.h, 0xecdcae, hs); const ROSE = 0xb03a34, OLIVE = 0x7a6c42
  bands(b, m, u0, u1, hs, y, [[0, 0.1, 0xd8bd80], [0.86, 0.98, ROSE], [0.98, 1.1, 0xe2c06a, 0.024], [2.5, 2.56, 0xf0d890, 0.024], [2.56, 2.6, OLIVE], [2.6, 2.76, ROSE], [2.76, 2.8, OLIVE], [3.1, 3.13, OLIVE], [3.35, 3.38, OLIVE]])
  let k = seed
  for (const [p, q] of clip(u0, u1, hs, y + 1.15, y + 2.4, 0.12)) {
    const n = max(1, round((q - p) / bay)), W = (q - p) / n
    for (let i = 0; i < n; i++, k++) {
      const a = p + W * i, c = a + W, v0 = y + 1.1, v1 = y + 2.5, t = min(0.24, W * 0.17), r = min(0.12, W * 0.08), box = [a + t + r, c - t - r, v0 + 0.02, v1 - 0.02]
      if (k % 2) { onyx(b, m, [a, a + t, v0, v1], 0.014, k, [0x7a5a5a, 0xe2d4a8, 0xb09078, 0xf6ecc8]); pane(b, m, c - t, c, v0, v1, 0.014, 0x5c3442) } else { pane(b, m, a, a + t, v0, v1, 0.014, 0x5c3442); onyx(b, m, [c - t, c, v0, v1], 0.014, k, [0x7a5a5a, 0xe2d4a8, 0xb09078, 0xf6ecc8]) }
      for (const x of [a + t, c - t - r]) pane(b, m, x, x + r, v0, v1, 0.02, ROSE); if (box[1] - box[0] > 0.35) cubes(b, m, box, 0.15, [0xb8322a, 0x2e2226, 0xf6e9c6], 0.018, { turn: true }) 
      for (let j = 0, z = W > 1.1 ? 2 : 1; j < z; j++) { const d0 = lerp(a, c, j / z) + 0.07, d1 = lerp(a, c, (j + 1) / z) - 0.07; scales(b, m, [d0, d1, y + 0.16, y + 0.8], 0.018); pane(b, m, d0 - 0.11, d0 - 0.03, y + 0.1, y + 0.86, 0.016, ROSE) }
      const mid = (a + c) / 2; pane(b, m, mid - 0.13, mid + 0.13, y + 2.575, y + 2.785, 0.024, OLIVE); pane(b, m, mid - 0.09, mid + 0.09, y + 2.6, y + 2.76, 0.03, k % 2 ? 0x6a2a2e : GOLDEN)
    }
  }
  const n = max(1, round((u1 - u0) / bay)), W = (u1 - u0) / n // above the doors nothing is cut: a boxed cornice in each bay, with a row of small dice, and two courses of blocks
  for (let i = 0; i < n; i++) { const a = u0 + W * i + 0.09, c = a + W - 0.18; pane(b, m, a, c, y + 2.82, y + 3.08, 0.02, 0xe6bf62); pane(b, m, a + 0.06, c - 0.06, y + 2.85, y + 2.95, 0.026, 0x5a2c32); pane(b, m, a, c, y + 3.04, y + 3.08, 0.028, 0xf6e4a8); for (let j = 0, z = round(W / 0.24); j < z; j++) { const x = lerp(a + 0.1, c - 0.1, (j + 0.5) / z), v = y + 2.995, r = 0.036; b.quad(m(x, v - r, 0.028), m(x + r, v, 0.028), m(x, v + r, 0.028), m(x - r, v, 0.028), j % 2 ? 0xb03a2a : 0x8a5a2a) }
    for (const [j, v] of [3.13, 3.38].entries()) for (let z = 0; z < 2; z++) { const x = u0 + W * (i + z / 2) + (j ? W / 4 : 0), e = min(x + W / 2, u1); if (e - x > 0.1) pane(b, m, x + 0.03, e - 0.03, y + v + 0.02, y + v + 0.2, 0.018, (i * 2 + z + j) % 5 === 2 ? 0xb8463a : 0xf4e8c0) } }
  for (const [p, q] of clip(u0, u1, hs, y + 1.15, y + 2.4, 0.12)) { const n = max(1, round((q - p) / bay)); for (let i = 1; i < n; i++) fluted(b, m, lerp(p, q, i / n), y + 1.1, y + 3.58) }
}
// ROOM III, and the rooms like it. A foot, tall slabs parted by green strips edged in red, a red beam, a cornice with teeth, three courses of coloured blocks
function blocksWall(b, m, u0, u1, y, hs, h, { bay = 1.35, tones = [0xeacfa4, 0xdf9d2c, 0x5c3350], strip = 0x71844e, foot = OX, seed = 0 } = {}) {
  plaster(b, m, u0, u1, y, h, 0xf0dfb6, hs)
  bands(b, m, u0, u1, hs, y, [[0, 0.86, foot], [0.86, 0.96, 0xf0dcaa, 0.03], [2.44, 2.5, 0xf0d9a0], [2.5, 2.6, 0xf2e2bc], [2.6, 2.63, RED], [2.63, 2.74, 0xc2402a], [2.74, 2.84, 0xf4e6c4, 0.05], [h - 0.05, h, 0xe2b04a, 0.03]])
  let k = seed; for (const [p, q] of clip(u0, u1, hs, y + 1, y + 2.4, 0.12)) { const n = max(1, round((q - p) / bay)), W = (q - p) / n; for (let i = 0; i < n; i++, k++) { const a = p + W * i, c = a + W, t = 0.075, col = tones[k % tones.length], v0 = y + 0.98, v1 = y + 2.44
    for (const [x, z] of [[a, a + t], [c - t, c]]) pane(b, m, x, z, v0, v1, 0.014, strip); for (const x of [a + t, c - t - 0.03]) pane(b, m, x, x + 0.03, v0, v1, 0.016, RED); for (let j = 0; j < 2; j++) pane(b, m, a + t + 0.03, c - t - 0.03, lerp(v0, v1, j / 2), lerp(v0, v1, (j + 1) / 2), 0.014, b.jit(col, 0.03))
    if (k % tones.length === 0) for (let j = 0; j < 9; j++) { const x = a + 0.2 + (W - 0.4) * fleck(j, k), v = v0 + 0.12 + (v1 - v0 - 0.24) * fleck(k, j + 3), r = 0.05 + 0.06 * fleck(j, 5); b.quad(m(x - r, v, 0.02), m(x + r * 0.4, v - r, 0.02), m(x + r, v + r * 0.4, 0.02), m(x - r * 0.3, v + r, 0.02), [0xd98a6a, 0xc7684c, 0xf6e6c6][j % 3]) } } } // red-flecked breccia
  const n = round((u1 - u0) / 0.2); for (let i = 0; i < n; i++) pane(b, m, lerp(u0, u1, (i + 0.2) / n), lerp(u0, u1, (i + 0.65) / n), y + 2.755, y + 2.8, 0.056, 0xc98a5c)
  const rows = 3, v0 = y + 2.86, T = (h - 0.06 - 2.86) / rows; for (let j = 0; j < rows; j++) { const z = round((u1 - u0) / 1.05), W = (u1 - u0) / z; for (let i = 0; i <= z; i++) { const a = max(u0, u0 + W * (i - (j % 2) / 2)), c = min(u1, u0 + W * (i + 1 - (j % 2) / 2)); if (c - a > 0.05) pane(b, m, a + 0.018, c - 0.018, v0 + T * j + 0.012, v0 + T * (j + 1) - 0.012, 0.02, b.jit(j === 1 ? 0x5a3550 : (i + j) % 2 ? 0xc2442c : 0x6f8450, 0.05)) } }
}
// ROOM III, after the coloured drawing of its end wall and the photographs. From the floor: a dark red plinth, a green line, a ledge with panels of red breccia, a green line; slabs of pale yellow marble with dark red strips between; an ochre moulding; courses of long blocks, green, red and green
function marbleWall(b, m, u0, u1, y, hs, h) {
  plaster(b, m, u0, u1, y, h, 0xefe6d0, hs); const WINE = 0x5e2230, GREEN3 = 0x4f6e50, RUST = 0x9c3826
  bands(b, m, u0, u1, hs, y, [[0, 0.15, WINE], [0.15, 0.25, GREEN3, 0.024], [0.25, 0.29, 0xa8b08a, 0.026], [0.29, 0.82, RUST], [0.82, 0.86, 0xc8b06a, 0.03], [0.86, 0.96, GREEN3, 0.03], [0.96, 1.0, RUST, 0.02], [1.0, 2.44, RUST], [2.44, 2.47, WINE, 0.02], [2.47, 2.54, 0xd0a45a, 0.045]])
  for (const [p, q] of clip(u0, u1, hs, y + 0.3, y + 0.8, 0.12)) { const n = max(1, round((q - p) / 1.6)), W = (q - p) / n; for (let i = 0; i < n; i++) { const a = p + W * i + 0.06, c = a + W - 0.12, e = W > 0.9 ? c - 0.24 : c; pane(b, m, a, e, y + 0.35, y + 0.76, 0.016, 0xb4573e); if (e < c) pane(b, m, e + 0.08, c, y + 0.35, y + 0.76, 0.016, 0x57281f)
    for (let j = 0, z = round((e - a) * 10); j < z; j++) { const x = lerp(a + 0.06, e - 0.06, (j + 0.5 * fleck(j, 3)) / z), v = y + 0.41 + 0.29 * fleck(j + i * 5, 7), g = 0.03 + 0.03 * fleck(j, 5); b.quad(m(x - g, v, 0.021), m(x + g * 0.4, v - g, 0.021), m(x + g, v + g * 0.4, 0.021), m(x - g * 0.3, v + g, 0.021), [0xe8cfa6, 0xd99a78, 0x7a2c20][j % 3]) } } }
  let k = 0; for (const [p, q] of clip(u0, u1, hs, y + 1.05, y + 2.4, 0.12)) { const n = max(1, round((q - p) / 0.82)), W = (q - p) / n; for (let i = 0; i < n; i++, k++) { const t = min(0.1, W * 0.13), a = p + W * i + t, c = p + W * (i + 1) - t, v0 = y + 1.03, v1 = y + 2.41
    pane(b, m, a, c, v0, v1, 0.02, 0xf4ecd2); pane(b, m, a + 0.035, c - 0.035, v0 + 0.035, v1 - 0.035, 0.024, 0x9a8a62); const box = [a + 0.045, c - 0.045, v0 + 0.045, v1 - 0.045]; if (box[1] - box[0] < 0.06) continue; for (let j = 0; j < 2; j++) pane(b, m, box[0], box[1], lerp(box[2], box[3], j / 2), lerp(box[2], box[3], (j + 1) / 2), 0.028, b.jit(0xe4dab2, 0.03))
    for (let j = 0; j < 5; j++) { const x = lerp(box[0], box[1], fleck(j + k * 3, 1)), v = lerp(box[2], box[3], (j + 0.2 + 0.6 * fleck(k, j)) / 5), g = 0.12 + 0.12 * fleck(j, k); patchwork(b, m, range(7).map((z) => { const w = (z * tau) / 7, l = g * (0.7 + 0.5 * fleck(z + j * 5, k)); return [x + cos(w) * l, v + sin(w) * l * 0.8] }), box, [0xeee6c8, 0xdaca98, 0xf0e8cc, 0xd6caa4, 0xe8dcb4][j], 0.031 + j * 0.0012) }
    if (i) pane(b, m, p + W * i - t * 0.55, p + W * i + t * 0.55, v0, v1, 0.02, WINE) } }
  for (const [v, v1, c, line, o] of [[2.54, 2.74, 0x35523f, 0xb09a5a, 0], [2.74, 2.96, 0xa83c28, 0xd98a5a, 0.5], [2.96, h, 0x35523f, 0xb09a5a, 0]]) { pane(b, m, u0, u1, y + v, y + v1, 0.012, 0x5a2a22); const n = max(1, round((u1 - u0) / 0.95)), W = (u1 - u0) / n; for (let i = 0; i <= n; i++) { const a = max(u0, u0 + W * (i - o)) + 0.02, e = min(u1, u0 + W * (i + 1 - o)) - 0.02; if (e - a < 0.08) continue; pane(b, m, a, e, y + v + 0.02, y + v1 - 0.02, 0.018, line); pane(b, m, a + 0.018, e - 0.018, y + v + 0.034, y + v1 - 0.034, 0.024, b.jit(c, 0.05)) } }
}
// THE LAST ROOM. Yellow slabs with thin purple edges on a pale ledge, small red blocks above
function yellowWall(b, m, u0, u1, y, hs, h, well = []) {
  const all = [...hs, ...well]; plaster(b, m, u0, u1, y, h, 0xf2e2ba, all)
  bands(b, m, u0, u1, all, y, [[0, 0.72, 0x8c4a3a], [0.72, 0.8, 0xb8422c], [0.8, 0.98, 0xf2e0b4, 0.04], [0.98, 1.03, 0x5c3046]]); bands(b, m, u0, u1, all, y, [[2.62, 2.74, 0xf4e6c6], [2.74, 2.86, PURPLE], [2.86, 2.92, 0xf6ead0, 0.03], [2.92, 3.08, 0xb8422c], [3.08, 3.14, 0xf2e0b4, 0.03]])
  const top = well.length ? 2.16 : 2.44; for (const [p, q] of clip(u0, u1, hs, y + 1.05, y + 2.1, 0.12)) { const n = max(1, round((q - p) / 1.45)), W = (q - p) / n; for (let i = 0; i < n; i++) { const a = p + W * i, c = a + W; for (const [r, s] of [[a, a + 0.05], [c - 0.05, c]]) pane(b, m, r, s, y + 1.03, y + top, 0.014, 0x5c3046); for (let j = 0; j < 2; j++) pane(b, m, a + 0.05, c - 0.05, y + lerp(1.03, top, j / 2), y + lerp(1.03, top, (j + 1) / 2), 0.014, b.jit(0xe0a02e, 0.03)); for (const v of [1.1, top - 0.1]) pane(b, m, a + 0.12, c - 0.12, y + v, y + v + 0.018, 0.02, 0xc47c22) } }
  bands(b, m, u0, u1, all, y, [[top, top + 0.05, 0x5c3046, 0.016]]); if (!well.length) for (const [p, q] of clip(u0, u1, hs, y + 2.5, y + 2.6, 0)) { const n = round((q - p) / 0.72); for (let i = 0; i < n; i++) pane(b, m, lerp(p, q, i / n) + 0.015, lerp(p, q, (i + 1) / n) - 0.015, y + 2.5, y + 2.61, 0.018, i % 2 ? 0xc2442c : 0xd8764a) }
}
// A round vault over a room, along x, and the half rounds at its ends. r: half the room's width; k: how high for its width
function barrel(b, r, { rise, h, z0, z1, x0, x1 }, { color = 0xf0e4c6, lace = false, ends = 'lr', field = 0xf0e0b8 } = {}) {
  const R = (z1 - z0) / 2, k = rise / R, zc = (z0 + z1) / 2, y = L + h
  b.at(x0, y, zc, () => { const map = K.barrel(R, 0), len = x1 - x0, U = pi * R
    if (lace) { // white stucco: fine raised lines, in every panel a square on its corner with a smaller one in it
      const nu = 15, nv = round(len / 1.9), w = 0.018, N = 5; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) pane(b, map, -U / 2 + (U * i) / nu, -U / 2 + (U * (i + 1)) / nu, (len * j) / nv, (len * (j + 1)) / nv, 0, b.jit(color, 0.008))
      const line = (u, v, x, z, t = w) => { const n = max(1, Math.ceil(abs(x - u) / 0.42)), l = hypot(x - u, z - v), nx = (-(z - v) / l) * t, nz = ((x - u) / l) * t, shade = t !== w * 0.99, at = (k, g, o = 0) => map(lerp(u, x, k / n) + nx * (g + o), lerp(v, z, k / n) + nz * (g + o), 0.03); for (let k = 0; k < n; k++) { b.quad(at(k, -1), at(k + 1, -1), at(k + 1, 1), at(k, 1), 0xffffff); if (shade) b.quad(at(k, -2.1), at(k + 1, -2.1), at(k + 1, -1), at(k, -1), 0xb4ac9c) } }
      for (let i = 1; i < N; i++) for (let j = 0; j < nv; j++) line(-U / 2 + (U * i) / N, (len * j) / nv, -U / 2 + (U * i) / N, (len * (j + 1)) / nv, 0.024)
      for (let j = 1; j < nv; j++) line(-U / 2, (len * j) / nv, U / 2, (len * j) / nv, 0.024)
      for (let i = 0; i < N; i++) for (let j = 0; j < nv; j++) { const c = -U / 2 + (U * (i + 0.5)) / N, e = (len * (j + 0.5)) / nv, a = U / N / 2, d = len / nv / 2; for (const k of [0.94, 0.62]) { const q = [[a * k, 0], [0, d * k], [-a * k, 0], [0, -d * k]]; for (let z = 0; z < 4; z++) line(c + q[z][0], e + q[z][1], c + q[(z + 1) % 4][0], e + q[(z + 1) % 4][1], k < 0.9 ? w * 0.99 : w) } }
    } else { const nu = 10, nv = round(len / 1.5); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) pane(b, map, -U / 2 + (U * i) / nu, -U / 2 + (U * (i + 1)) / nu, (len * j) / nv, (len * (j + 1)) / nv, 0, b.jit(color, 0.012)); const e = U * 0.33, w = 0.045, W = 0xfffaea; for (let j = 0; j < nv; j++) { const a = (len * j) / nv + 0.16, c = (len * (j + 1)) / nv - 0.16; for (const [p, q] of [[-e, -e * 0.36], [-e * 0.28, e * 0.28], [e * 0.36, e]]) for (const [r0, r1, t0, t1] of [[p, p + w, a, c], [q - w, q, a, c], [p + w, q - w, a, a + w], [p + w, q - w, c - w, c]]) pane(b, map, r0, r1, t0, t1, 0.03, W) } for (const u of [-U * 0.36, U * 0.36]) for (let j = 0; j < nv; j++) pane(b, map, u - 0.035, u + 0.035, (len * j) / nv, (len * (j + 1)) / nv, 0.02, 0xb8462e) } }, pi / 2, [1, k, 1])
  for (const s of ends) { const m = side(s === 'l' ? 'r' : 'l', s === 'l' ? x0 : x1), n = 10, u = (s === 'l' ? -1 : 1) * zc; for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = ((i + 1) * pi) / n, p = (q, e, o) => m(u + cos(q) * R * e, y + sin(q) * rise * e, o); b.tri(m(u, y, 0), p(a, 1, 0), p(c, 1, 0), field); b.quad(p(a, 0.93, 0.03), p(a, 1, 0.03), p(c, 1, 0.03), p(c, 0.93, 0.03), 0xfaf0d6) } }
}

// ------------------------------------------------------------ white floors with patterns in black
const ground = (b, r, color = 0xf0e6cc, grid = 1.3) => K.paving(b, { x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, y: L, nx: round((r.x1 - r.x0) / grid), nz: round((r.z1 - r.z0) / grid), joint: 0, color: () => b.jit(color, 0.02) })
const frame = (b, x0, x1, z0, z1, t, c, y) => { for (const [a, e, f, g] of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) { const long = max(e - a, g - f), n = max(1, round(long / 2)); for (let i = 0; i < n; i++) e - a > g - f ? slab(b, lerp(a, e, i / n), lerp(a, e, (i + 1) / n), f, g, L + y, c) : slab(b, a, e, lerp(f, g, i / n), lerp(f, g, (i + 1) / n), L + y, c) } }
const INK = 0x4a4248

function columns(b) {
  const r = D.columns, P0 = r.pier; ground(b, r)
  four(r, (m, u0, u1, hs, s) => { if (s === 'r') return columnsWall(b, m, u0, u1, L, hs, { seed: 1, bay: 1.4 }); if (s === 'l') return columnsWall(b, m, u0, u1, L, hs, { seed: 1, bay: 1.4 }); columnsWall(b, m, u0, u1, L, hs, { seed: s === 'f' ? 0 : 1 }) })
  barrel(b, null, r, { field: 0xb03a26 })
  for (const [z, s] of [[r.z1, -1], [r.z0, 1]]) { const y = L; b.box(P0, y, z + s * 0.17, 0.5, r.h, 0.34, CREAM, 'fblr'); for (const [v0, v1, c] of [[0, 0.9, UMBER], [0.9, 1.0, 0xf0d89c], [1.06, 2.5, PURPLE], [2.6, 2.8, GREEN], [2.9, 3.0, PURPLE], [3.1, 3.3, PORPH]]) b.box(P0, y + v0, z + s * 0.172, 0.516, v1 - v0, 0.35, c, 'fblr'); drums(b, side(s > 0 ? 'f' : 'b', z + s * 0.35), s > 0 ? P0 : -P0, y + 1.06, y + 3.34, 0.012) } // the two piers that part the alcove from the room
  // the floor: a grey band, small crosses of four stones, and in the middle the square of cubes in white, green and slate, framed in red marble
  frame(b, P0 + 0.45, r.x1 - 0.35, r.z0 + 0.35, r.z1 - 0.35, 0.12, INK, 0.008); frame(b, r.x0 + 0.35, P0 - 0.35, r.z0 + 0.35, r.z1 - 0.35, 0.1, INK, 0.008)
  const ex = -5.2, ez = -6.1, q = 0.36, t = 0.034, g = 0.011 // with its frame about a quarter as wide as the bordered floor, as in the photograph
  for (let i = 0; i < 26; i++) for (let j = 0; j < 10; j++) { const x = -7.6 + i * 0.335, z = r.z0 + 0.62 + j * 0.329; if (x > 0.95 || (abs(x - ex) < q + 0.2 && abs(z - ez) < q + 0.2)) continue; slab(b, x - t, x + t, z - g, z + g, L + 0.008, 0x6a6064); slab(b, x - g, x + g, z - t, z + t, L + 0.009, 0x6a6064) }
  for (const [d, w, c, y] of [[0.14, 0.05, INK, 0.009], [0.09, 0.09, 0x8a3a38, 0.01]]) frame(b, ex - q - d, ex + q + d, ez - q - d, ez + q + d, w, c, y)
  cubes(b, (u, v, h) => [ex - v, L + h, ez - u], [-q, q, -q, q], 0.105, [0x6f8a7c, 0x3c3a48, 0xe9dcc0], 0.01, { vary: 0.08 })
  for (const k of ['griffinsB']) trimmed(b, gaps[k], { faces: 'b' }); trimmed(b, gaps.columnsC, { faces: 'f' })
  for (const k of ['lampB1', 'lampB2', 'lampB3']) stand(b, k, 5)
}

// ---- the griffins. Traced from the coloured drawing of the whole end wall, which follows the one that survives; its legs are lost today. Corners in the drawing's dots, turned into metres from the middle of the half round
const DOT = 0.00434, dots = (l) => l.map(([x, y]) => [(547 - x) * DOT, (452 - y) * DOT + 0.02])
const BODY = dots([[158, 340], [178, 318], [215, 306], [262, 302], [308, 298], [334, 262], [344, 232], [350, 214], [346, 194], [358, 205], [366, 206], [382, 192], [384, 212], [396, 220], [407, 231], [404, 244], [394, 243], [378, 252], [366, 266], [364, 292], [384, 284], [408, 271], [440, 268], [446, 280], [416, 288], [392, 312], [362, 334], [336, 346], [328, 380], [327, 420], [342, 430], [338, 441], [306, 441], [312, 404], [304, 348], [272, 353], [236, 352], [244, 382], [232, 410], [250, 430], [246, 441], [216, 441], [212, 404], [204, 374], [184, 390], [162, 412], [154, 428], [158, 442], [120, 442], [134, 424], [140, 402], [160, 368]])
const WING = dots([[336, 306], [334, 276], [320, 246], [296, 220], [270, 192], [248, 172], [226, 166], [206, 176], [198, 196], [206, 214], [222, 217], [232, 206], [228, 197], [240, 196], [250, 212], [234, 226], [246, 236], [226, 250], [242, 258], [224, 274], [242, 282], [232, 298], [262, 308], [300, 314]])
const TIP = dots([[340, 262], [326, 226], [316, 196], [302, 180], [284, 176], [270, 186], [270, 202], [282, 208], [291, 200], [298, 214], [290, 236], [310, 262]]) // the wing on the far side looks out behind
const FEATHERS = [[[320, 292], [280, 262], [244, 238]], [[318, 300], [276, 280], [236, 262]], [[322, 276], [290, 238], [258, 206]], [[312, 306], [276, 296], [242, 288]]].map(dots)
// For the gable, to be read from far off: long legs, a hooked beak, and one great sickle of a wing laid along the slope. In metres from the middle
const BOLD = {
  body: [[0.56, 1.24], [0.56, 1.42], [0.68, 1.6], [0.9, 1.68], [1.02, 1.98], [1.14, 1.66], [1.28, 1.42], [1.4, 1.12], [1.7, 0.98], [2.3, 0.92], [2.85, 0.93], [3.1, 0.84], [3.24, 0.66], [3.2, 0.5], [3.12, 0.38], [3.26, 0.24], [3.22, 0.02], [2.88, 0.02], [2.9, 0.11], [3.04, 0.13], [2.98, 0.28], [2.88, 0.42], [2.76, 0.56], [2.68, 0.4], [2.74, 0.24], [2.7, 0.02], [2.36, 0.02], [2.38, 0.11], [2.54, 0.13], [2.52, 0.28], [2.46, 0.52], [2.1, 0.58], [1.74, 0.54], [1.72, 0.28], [1.74, 0.02], [1.4, 0.02], [1.42, 0.11], [1.56, 0.13], [1.54, 0.32], [1.42, 0.56], [1.22, 0.66], [0.98, 0.64], [0.7, 0.68], [0.5, 0.78], [0.52, 0.92], [0.72, 0.88], [1.0, 0.92], [1.1, 0.98], [1.04, 1.18], [0.94, 1.3], [0.76, 1.36], [0.66, 1.34]],
  wing: [[1.36, 0.86], [1.34, 1.3], [1.46, 1.68], [1.7, 1.9], [2.0, 1.84], [2.4, 1.6], [2.8, 1.36], [3.14, 1.12], [3.42, 0.78], [3.12, 0.98], [2.94, 1.02], [2.84, 1.18], [2.7, 1.04], [2.54, 1.3], [2.4, 1.04], [2.2, 1.36], [2.08, 1.02], [1.9, 1.24], [1.82, 0.88], [1.6, 0.74]],
  feathers: [[[1.6, 1.0], [1.78, 1.4], [2.1, 1.62]], [[1.72, 0.98], [2.0, 1.36], [2.44, 1.46]], [[2.3, 1.42], [2.62, 1.3], [2.96, 1.12]]], eye: [0.92, 1.5], thick: 0.03,
}
const FINE = { body: BODY, wing: WING, tip: TIP, feathers: FEATHERS, eye: [(547 - 382) * DOT, (452 - 224) * DOT], thick: 0.014 }
function ears(p) { const n = p.length, id = range(n), out = [], cr = (a, c, d) => (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]); if (p.reduce((s, q, i) => s + q[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * q[1], 0) < 0) id.reverse(); let guard = 0; while (id.length > 3 && guard++ < 500) { for (let i = 0; i < id.length; i++) { const A = p[id[(i + id.length - 1) % id.length]], B = p[id[i]], Q = p[id[(i + 1) % id.length]]; if (cr(A, B, Q) <= 0) continue; if (id.some((k) => ![A, B, Q].includes(p[k]) && cr(A, B, p[k]) >= 0 && cr(B, Q, p[k]) >= 0 && cr(Q, A, p[k]) >= 0)) continue; out.push([A, B, Q]); id.splice(i, 1); break } } out.push(id.map((k) => p[k])); return out }
function raised(b, m, pts, h, color, h0 = 0) { // a flat shape standing out from the wall, its edges shaded from above
  const area = pts.reduce((s, q, i) => { const r = pts[(i + 1) % pts.length]; return s + q[0] * r[1] - r[0] * q[1] }, 0), p = area < 0 ? [...pts].reverse() : pts
  for (const t of ears(p)) b.tri(...t.map((q) => m(q[0], q[1], h)), color); p.forEach((a, i) => { const c = p[(i + 1) % p.length]; b.quad(m(a[0], a[1], h0), m(c[0], c[1], h0), m(c[0], c[1], h), m(a[0], a[1], h), c[0] > a[0] ? dim(color, 0.5) : color) })
}
// Is this map a mirror image? Then its faces are drawn the other way round.
const mirrored = (m) => { const o = m(0, 0, 0), [a, c, d] = [m(1, 0, 0), m(0, 1, 0), m(0, 0, 1)].map((p) => p.map((v, i) => v - o[i])); return a[0] * (c[1] * d[2] - c[2] * d[1]) - a[1] * (c[0] * d[2] - c[2] * d[0]) + a[2] * (c[0] * d[1] - c[1] * d[0]) < 0 }
function strand(b, m, pts, w, h, color) { // a stalk along points, thick w, its lower half in shade
  const flip = mirrored(m), n = pts.length, N = pts.map((p, i) => { const a = pts[max(0, i - 1)], c = pts[min(n - 1, i + 1)], l = hypot(c[0] - a[0], c[1] - a[1]) || 1; return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l] })
  for (let i = 0; i < n - 1; i++) { const W = (j) => w * (1 - 0.55 * (j / (n - 1))), P0 = (j, k) => m(pts[j][0] + N[j][0] * W(j) * k, pts[j][1] + N[j][1] * W(j) * k, h * (1 - abs(k) * 0.75)), Q = (k, c) => b.quad(...(flip ? k.reverse() : k), c); Q([P0(i, -1), P0(i + 1, -1), P0(i + 1, 0), P0(i, 0)], N[i][1] > 0 ? dim(color, 0.72) : color); Q([P0(i, 0), P0(i + 1, 0), P0(i + 1, 1), P0(i, 1)], N[i][1] > 0 ? color : dim(color, 0.72)) }
}
const spiral = (x, y, r, a0, turns, n = 9, shrink = 0.82) => range(n).map((i) => { const t = i / (n - 1), a = a0 + turns * tau * t, q = r * (1 - shrink * t); return [x + cos(a) * q, y + sin(a) * q] })
// Both griffins on a wall map, the plant's foot at (0, 0); f(u, v, h) mirrors the right one
function griffinPair(b, m, { body, wing, tip, feathers, eye, thick }, W = 0xfffaee) {
  for (const e of both) { const f = (u, v, h) => m(e * u, v, h)
    for (const [p, h, c, h0] of [[tip, 0.05, dim(W, 0.74), 0], [body, 0.08, dim(W, 0.84), 0], [wing, 0.14, W, 0.06]]) if (p) { const q = p.map(([x, y]) => [e * x, y]); if (b.level) raised(b, m, q, h, c, h0); else for (const t of ears(q)) b.tri(...t.map((a) => m(a[0], a[1], h)), c) }
    if (b.level) { for (const l of feathers) strand(b, f, l, thick, 0.155, 0xb8a27c); const [x, y] = eye, t = thick; b.both(() => b.quad(f(x - t, y, 0.086), f(x, y - t, 0.086), f(x + t, y, 0.086), f(x, y + t, 0.086), 0x6a4a34)) } }
}
// The acanthus between them: low and wide, its toothed leaves spread like a fan
function acanthus(b, m, k = 1, W = 0xfffaee) {
  const L0 = [[0, 0.3], [0.2, 0.75], [0.28, 0.5], [0.44, 1], [0.52, 0.62], [0.68, 0.86], [0.76, 0.42], [1, 0]], out = [...L0, ...L0.slice(0, -1).reverse().map(([t, s]) => [t, -s])]
  ;[[-1.5, 0.42], [1.5, 0.42], [-1.12, 0.6], [1.12, 0.6], [-0.68, 0.66], [0.68, 0.66], [-0.24, 0.54], [0.24, 0.54], [0, 0.38]].forEach(([a, l], i) => { const d = [sin(a), cos(a)], w = 0.105, q = out.map(([t, s]) => [(d[0] * l * t + d[1] * w * s) * k, (0.07 + d[1] * l * t - d[0] * w * s) * k]), h = 0.05 + i * 0.008, c = dim(W, 0.84 + (i % 3) * 0.08); if (b.level) raised(b, m, q, h, c); else if (i > 1) for (const t of ears([q[0], q[3], q[7], q[11], q[14]])) b.tri(...t.map((a) => m(a[0], a[1], h)), c) })
}
// Thin flowering stalks that fill the red with rings, after the same drawing: [the way there, the ring's middle, its size, where it starts, its turns]
const STALKS = [
  [[[533, 330], [518, 285], [497, 245], [478, 218]], 440, 238, 30, 0.6, 1.25], [[[497, 245], [482, 205], [480, 178]], 500, 168, 20, pi, -1.2], [[[480, 215], [455, 192], [420, 175]], 436, 140, 24, 3.9, -1.2], [[[488, 170], [503, 140], [508, 115]], 482, 98, 25, -0.5, 1.2], [[[418, 165], [402, 130], [398, 100]], 425, 85, 27, 3.4, -1.2],
  [[[425, 182], [395, 165], [388, 140]], 358, 115, 30, -0.6, 1.2], [[[440, 188], [400, 168], [345, 153], [288, 154]]], [[[345, 153], [300, 156], [278, 160]], 256, 180, 22, 1.0, 1.2], [[[230, 206], [214, 214]], 204, 242, 20, 1.0, 1.2], [[[240, 298], [200, 283], [158, 280]]], [[[180, 345], [166, 334]], 160, 316, 17, -1.2, 1.1], [[[505, 375], [455, 346], [390, 350], [330, 368]]],
]
function stalks(b, m, W = 0xfffaee) {
  for (const e of both) { const f = (u, v, h) => m(e * u, v, h), flip = mirrored(f)
    for (const [way, cx, cy, r, a0, turns] of STALKS) { const ring = cx ? spiral(0, 0, r * 1.08, a0, turns, 11, 0.42).map(([x, y]) => [cx + x, cy - y]) : []; strand(b, f, dots([...way, ...ring]), 0.018, 0.04, W)
      if (cx) for (let i = 0; i < 5; i++) { const [[x, y]] = dots([[cx, cy]]), a = (i * tau) / 5, q = r * DOT * 0.36, k = [f(x, y, 0.05), f(x + cos(a - 0.45) * q, y + sin(a - 0.45) * q, 0.04), f(x + cos(a + 0.45) * q, y + sin(a + 0.45) * q, 0.04)]; b.tri(...(flip ? k.reverse() : k), W) } } }
}
// A line on the floor from p to q, given as [x, z]
function inlay(b, p, q, w, color, y = 0.008) { const l = hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w], k = max(1, round(l / 1.8)), a = (t, s) => [lerp(p[0], q[0], t / k) + n[0] * s, L + y, lerp(p[1], q[1], t / k) + n[1] * s]; for (let i = 0; i < k; i++) b.quad(a(i, 1), a(i + 1, 1), a(i + 1, -1), a(i, -1), color) }
function griffins(b) {
  const r = D.griffins, zc = (r.z0 + r.z1) / 2, y = L + r.h, GREY = 0x6a6468; ground(b, r)
  four(r, (m, u0, u1, hs) => marbleWall(b, m, u0, u1, L, hs, r.h))
  barrel(b, null, r, { lace: true, color: 0xfaf8f4, field: 0x9c3722 })
  const end = (s, x) => { const m = side(s, x), c = s === 'r' ? -zc : zc; return (u, v, o) => m(c + u, y + 0.02 + v, o + 0.01) } // side 'r' looks to +x: its u runs to -z
  { const W = up(0xfffaee, 1.3); griffinPair(b, end('r', r.x0), FINE, W); for (const m of [end('r', r.x0), end('l', r.x1)]) { stalks(b, m, W); acanthus(b, m, 1, W); for (const e of both) pane(b, m, e < 0 ? -1.98 : 0, e < 0 ? 0 : 1.98, -0.02, 0.045, 0.03, 0xfaf0d6) } }
  // the floor: a grey border, a red one, and inside them a net of long lozenges; before the door to the lamp room a strip of meander
  const x0 = r.x0 + 0.86, x1 = r.x1 - 1.55, z0 = r.z0 + 0.86, z1 = r.z1 - 0.86, nx = 13, nz = 5, A = (x1 - x0) / nx, B = (z1 - z0) / nz
  frame(b, x0 - 0.46, x1 + 0.46, z0 - 0.46, z1 + 0.46, 0.15, GREY, 0.008); frame(b, x0 - 0.15, x1 + 0.15, z0 - 0.15, z1 + 0.15, 0.13, 0x9c4a3a, 0.008)
  for (let i = -nz; i < nx + nz; i++) for (const e of both) { const s = e > 0 ? i : i, at = (z) => x0 + A * s + (e * A * (z - z0)) / B, a = at(z0), c = at(z1), t = [0, 1].map((k) => ((k ? x1 : x0) - a) / (c - a)), lo = max(0, min(...t)), hi = min(1, max(...t)); if (hi - lo > 0.01) inlay(b, [lerp(a, c, lo), lerp(z0, z1, lo)], [lerp(a, c, hi), lerp(z0, z1, hi)], 0.017, GREY) }
  { const X0 = r.x1 - 0.98, u = 0.082, z = r.z0 + 0.3, n = 4, P = (r.z1 - r.z0 - 0.6) / n, k = P / 11; slab(b, X0, X0 + 9 * u, z, z + n * P, L + 0.008, GREY); const W = 0xf0e6cc, w = u * 0.42
    for (let i = 0; i < n; i++) { const at = ([a, c]) => [X0 + a * u, z + i * P + c * k], way = (l) => { for (let j = 0; j < l.length - 1; j++) { const [p, q] = [at(l[j]), at(l[j + 1])], d = hypot(q[0] - p[0], q[1] - p[1]), g = [((q[0] - p[0]) / d) * w, ((q[1] - p[1]) / d) * w]; inlay(b, [p[0] - g[0], p[1] - g[1]], [q[0] + g[0], q[1] + g[1]], w, W, 0.011) } }
      way([[1, 0], [1, 5], [6, 5], [6, 2.4], [3.4, 2.4], [3.4, 3.8]]); way([[1, 5], [1, 11]]); way([[8, 0], [8, 11]]); way([[2.6, 6.6], [6.4, 6.6], [6.4, 10], [2.6, 10], [2.6, 6.6]]); way([[3.6, 7.5], [5.4, 9.1]]); way([[3.6, 9.1], [5.4, 7.5]]) } }
  trimmed(b, gaps.lampsA, { faces: 'b' }); trimmed(b, gaps.griffinsB, { faces: 'f' })
  for (const k of ['lampA1', 'lampA2']) stand(b, k, 6); sconce(b, -2.9, L + 1.75, r.z0, 0, 4.5); sconce(b, -3.6, L + 1.75, r.z1, pi, 4.5)
  put(b, 'stoolA', () => M.stool(b, { seat: MOSS }), 0.2, L)
}
function cubesRoom(b) {
  const r = D.cubes; ground(b, r); four(r, (m, u0, u1, hs, s) => cubesWall(b, m, u0, u1, L, hs, { seed: s === 'r' || s === 'f' ? 1 : 0 }))
  const Y = L + r.h; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const x = lerp(r.x0, r.x1, i / 3), z = lerp(r.z0, r.z1, j / 4), m = K.under(0, Y, 0), w = (r.x1 - r.x0) / 3, d = (r.z1 - r.z0) / 4; pane(b, m, x, x + w, z, z + d, 0, 0xf2e6c8); K.framed(b, m, x + 0.12, x + w - 0.12, z + 0.12, z + d - 0.12, 0xfaf4e6, 0xe2d8c2, { t: 0.045, h: 0.03 }) }
  frame(b, r.x0 + 0.35, r.x1 - 0.35, r.z0 + 0.35, r.z1 - 0.35, 0.12, INK, 0.008); for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) { const x = r.x0 + 0.75 + i * 0.41, z = r.z0 + 0.75 + j * 0.42, t = 0.032; slab(b, x - t, x + t, z - t, z + t, L + 0.008, INK) }
  trimmed(b, gaps.lampsD, { faces: 'b' }); trimmed(b, gaps.cubesP, { faces: 'f' })
  // the dealer's things: a frame to carry a painting off in, a saw, wedges, a purse; charcoal lines on the wall where he would cut
  put(b, 'frameD', () => { for (const [w, h, y] of [[0.14, 2.1, 0]]) for (const e of both) b.box(0, y, e * 0.86, w, h, 0.14, V.pale, 'fblrt'); for (const y of [0.02, 0.95, 1.95]) b.box(0, y, 0, 0.11, 0.13, 1.6, V.pale, 'lrtd'); for (const e of both) b.limb([0.03, 0.1, e * 0.8], [0.03, 1.95, -e * 0.8], 0.035, 0.035, V.wood, 4, false) }, 0, L)
  { const m = side('r', r.x0), [u0, u1] = span('r', -7.95, -6.55); for (const [p, q, s, t] of [[u0, u1, 1.14, 1.17], [u0, u1, 2.44, 2.47], [u0, u0 + 0.03, 1.14, 2.47], [u1 - 0.03, u1, 1.14, 2.47]]) pane(b, m, p, q, L + s, L + t, 0.09, 0x1e1716) }
  put(b, 'trestle', () => { b.box(0, 0.68, 0, 0.75, 0.08, 1.6, V.pale, 'fblrtd'); for (const e of both) for (const f of both) b.limb([f * 0.34, 0, e * 0.62], [f * 0.1, 0.68, e * 0.55], 0.04, 0.04, V.wood, 4, false); b.both(() => { b.quad([-0.12, 0.79, -0.55], [0.1, 0.79, -0.6], [0.06, 0.79, 0.35], [-0.03, 0.79, 0.35], 0xb8bcc0); for (let i = 0; i < 8; i++) b.tri([-0.12 + i * 0.011, 0.79, -0.55 + i * 0.11], [-0.16 + i * 0.011, 0.79, -0.5 + i * 0.11], [-0.11 + i * 0.011, 0.79, -0.45 + i * 0.11], 0x9a9ea4) }); b.box(0.0, 0.76, 0.5, 0.16, 0.09, 0.3, V.wood, 'fblrt'); b.blob(0.24, 0.84, 0.1, 0.1, 0.09, 0.1, 0x8a4a2c, 6); for (let i = 0; i < 4; i++) b.at(0.2 + 0.05 * (i % 2), 0.765, -0.12 - i * 0.07, () => b.lathe([[0.03, 0], [0.03, 0.012], [0, 0.012]], 6, 0xd8b048)) }, 0, L)
  for (let i = 0; i < 9; i++) slab(b, 2.2 + 0.9 * fleck(i, 1), 2.28 + 0.9 * fleck(i, 1), -8.3 + 1.6 * fleck(i, 2), -8.22 + 1.6 * fleck(i, 2), L + 0.014, i % 2 ? 0xd8c8a0 : 0xb8563a) // crumbs of plaster
  stand(b, 'lampD', 4.6); sconce(b, r.x1, L + 1.8, -5.6, -pi / 2, 4.5); b.at(things.trestle[0] + 0.2, L + 0.76, things.trestle[1] - 0.62, () => wick(b), 1.2); lamp(b, things.trestle[0] + 0.3, L + 1.05, things.trestle[1] - 0.6, 2.4, 0.35); sack(b, things.sackD[0], L, things.sackD[1], 0.4, 0.9)
}
function yellow(b) {
  const r = D.yellow; ground(b, r); const hw = wells.at.map((x) => [x - wells.w / 2, x + wells.w / 2, ...wells.in])
  four(r, (m, u0, u1, hs, s) => yellowWall(b, m, u0, u1, L, hs, r.h, s === 'f' ? hw : [])); barrel(b, null, r, { field: 0xf4e6c4 })
  for (const x of wells.at) { const a = x - wells.w / 2, c = x + wells.w / 2, z = r.z0, Z0 = -Z + 0.02, [i0, i1] = wells.in, [o0, o1] = wells.out, P0 = 0xe6eef0 // the slanting wells: day slides down the sill, brightest at the top
    const D0 = 1.7, D1 = 0.72, h = (o0 + i0) / 2, v = (Z0 + z) / 2
    b.lit(0.01, () => { pane(b, side('f', Z0), a, c, o0, o1, 0, up(0xb4d8ee, 1.7)); b.quad([a, i0, z], [c, i0, z], [c, h, v], [a, h, v], P0, D1, D1, 1.2, 1.2); b.quad([a, h, v], [c, h, v], [c, o0, Z0], [a, o0, Z0], P0, 1.2, 1.2, D0, D0); b.quad([a, o1, Z0], [c, o1, Z0], [c, i1, z], [a, i1, z], P0, 1.1, 1.1, 0.6, 0.6); b.quad([a, i0, z], [a, o0, Z0], [a, o1, Z0], [a, i1, z], P0, D1, 1.4, 1.2, 0.62); b.quad([c, o0, Z0], [c, i0, z], [c, i1, z], [c, o1, Z0], P0, 1.4, D1, 0.62, 1.2) })
    b.box(x, i0 - 0.12, z + 0.09, wells.w + 0.34, 0.1, 0.18, V.white, 'flrtd'); for (const e of both) b.box(x + e * wells.w / 6, o0, Z0 + 0.03, 0.022, o1 - o0, 0.022, P.iron, 'flr')
    { const n = 12, zc = z + 1.15, ring = (k, i) => [x + cos((i * tau) / n) * 0.86 * k, L + 0.005, zc - sin((i * tau) / n) * 0.72 * k]; for (let i = 0; i < n; i++) { b.tri([x, L + 0.005, zc], ring(0.5, i), ring(0.5, i + 1), 0xeae6d6, 1.13, 1.09, 1.09); b.quad(ring(0.5, i), ring(1, i), ring(1, i + 1), ring(0.5, i + 1), 0xeee6d0, 1.09, 1, 1, 1.09) } } // a soft cool patch on the floor
    const m = side('f', z); for (const [p, q, s, t] of [[a - 0.08, c + 0.08, i1, i1 + 0.07], [a - 0.08, c + 0.08, i0 - 0.07, i0], [a - 0.08, a, i0, i1], [c, c + 0.08, i0, i1]]) pane(b, m, p, q, s, t, 0.03, 0xfaf0d6) }
  frame(b, r.x0 + 0.35, r.x1 - 0.35, r.z0 + 0.35, r.z1 - 0.35, 0.16, INK, 0.008); trimmed(b, gaps.columnsC, { faces: 'b' }); trimmed(b, gaps.yellowP, { faces: 'b' })
  // where she lives in winter: a couch, a fire, and her grandfather's colours
  put(b, 'bedC', () => { M.couch(b, 2.4, { wide: 1.05, cloth: MOSS, stripe: V.cream, head: 1, cushions: 0 }); b.at(0.85, 0.72, 0, () => b.blob(0, 0, 0, 0.2, 0.11, 0.38, V.white, 6)); b.box(-0.3, 0.6, 0, 1.6, 0.07, 1.02, 0xb8743c, 'fblrt') }, pi, L)
  put(b, 'fireC', () => { for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([sin(a) * 0.34, 0, cos(a) * 0.34], [sin(a) * 0.26, 0.5, cos(a) * 0.26], 0.05, 0.04, V.bronze, 4) } b.lathe([[0.1, 0.4, 0.6], [0.34, 0.5], [0.42, 0.68], [0.34, 0.68], [0, 0.6]], 9, [V.bronze, V.bronze, V.bronze, 0x3a2420]); b.lit(1.5, () => { for (let i = 0; i < 7; i++) b.blob(sin(i * 2.4) * 0.2 * (i ? 1 : 0), 0.66, cos(i * 2.4) * 0.2 * (i ? 1 : 0), 0.09, 0.06, 0.09, i % 2 ? C.ember : 0xb83a1c, 4) }) }, 0, L); lamp(b, things.fireC[0], L + 1.0, things.fireC[1], 4, 0.6)
  put(b, 'tableC', () => { M.table(b, 2.4, 0.85, 0.84, { top: V.pale, legs: V.oak }); [RED, GOLDEN, 0x6f8450, 0x4e3047, 0xf6ead0, 0x2e2226].forEach((c, i) => b.at(-0.95 + i * 0.32, 0.84, -0.12 + 0.12 * (i % 2), () => { b.lathe([[0.07, 0], [0.13, 0.1], [0.11, 0.1]], 7, V.terra); b.lathe([[0.11, 0.085], [0, i ? 0.12 : 0.07]], 7, i ? c : 0x6a2a20) })); b.at(0.9, 0.84, 0.05, () => { b.lathe([[0.06, 0], [0.09, 0.16], [0.07, 0.16]], 7, V.terra); for (let i = 0; i < 4; i++) b.limb([0, 0.05, 0], [sin(i * 1.7) * 0.09, 0.36, cos(i * 1.7) * 0.09], 0.012, 0.01, V.pale, 3, false) }); slab(b, -0.5, 0.1, 0.12, 0.38, 0.852, V.papyrus); for (let i = 0; i < 3; i++) slab(b, -0.44 + i * 0.18, -0.3 + i * 0.18, 0.18, 0.32, 0.858, [RED, GOLDEN, GREEN][i]) }, 0, L)
  put(b, 'stoolC', () => M.stool(b, { seat: OX }), 0.4, L); put(b, 'chestC', () => M.chest(b, 1.5, 0.7, 0.7, { wood: 0x6d3c24 }), 0, L)
  put(b, 'board', () => { for (const e of both) b.limb([e * 0.55, 0, 0.28], [e * 0.4, 1.9, -0.12], 0.04, 0.035, V.wood, 4, false); const m = (u, v, h) => [u, 0.62 + v * 0.98, 0.16 - v * 0.21 + h]; b.both(() => pane(b, m, -0.72, 0.72, 0, 1.08, -0.02, V.pale)); pane(b, m, -0.68, 0.68, 0.04, 1.04, 0.01, 0xf4e6c4); pane(b, m, -0.6, 0.6, 0.1, 0.34, 0.014, UMBER); cubes(b, m, [-0.5, -0.1, 0.14, 0.31], 0.07, [RED, 0x33262a, 0xf4e6c4], 0.018, { turn: true }); pane(b, m, -0.58, -0.36, 0.38, 0.9, 0.014, PURPLE); onyx(b, m, [-0.3, 0.02, 0.38, 0.9], 0.014, 5); for (const u of [0.1, 0.34, 0.56]) bar(b, m, u, 0.38, u, 0.9, 0.012, 0.018, 0x5a3a2a, 0.012) }, 0, L) // a trial board, half painted
  slab(b, -5.0, -0.6, -11.9, -10.3, L + 0.012, 0x8a4438); for (const e of both) for (const [o, w, c] of [[0, 0.1, V.cream], [0.2, 0.16, MOSS], [0.46, 0.08, V.ochre]]) { const x = -2.8 + e * (2.2 - o - w / 2); slab(b, x - w / 2, x + w / 2, -11.9, -10.3, L + 0.018, c) }
  sconce(b, r.x0, L + 1.75, -11.0, pi / 2, 4.5)
}

// ------------------------------------------------------------ the stairs, the lamp room, the back passage
// A small clay oil lamp with a short nozzle to +z; the same on a slim bronze stand, on a wall bracket, and in a niche with the soot of years above it
const POT = 0x8a4630
function wick(b) { b.lathe([[0.055, 0], [0.11, 0.05], [0.085, 0.095], [0, 0.08]], 7, [POT, 0x9c5238, 0x5e2c1e]); b.box(0, 0.035, 0.12, 0.065, 0.045, 0.09, POT, 'flrt'); b.lit(1.7, () => b.at(0, 0.075, 0.15, () => b.lathe([[0.022, 0], [0.036, 0.05], [0, 0.17]], 5, [C.ember, C.flame]))) }
function stand(b, k, power, h = 1.3) {
  const [x, z] = things[k]; b.at(x, L, z, () => { for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.2, 0], [sin(a) * 0.2, 0, cos(a) * 0.2], 0.022, 0.026, V.bronze, 4, false) } b.lathe([[0.026, 0.16], [0.02, h - 0.08], [0.05, h - 0.04], [0.15, h - 0.02], [0.15, h], [0, h]], 7, V.bronze); b.at(0, h, 0, () => wick(b), x < -9 ? pi / 2 : -pi / 2) }); lamp(b, x + (x < -9 ? 0.16 : -0.16), L + h + 0.25, z, power, 0.4)
}
function sconce(b, x, y, z, yaw, power) { b.at(x, y, z, () => { b.box(0, -0.05, 0.07, 0.24, 0.05, 0.14, V.bronze, 'flrtd'); b.at(-0.04, 0, 0.09, () => wick(b), pi / 2) }, yaw); lamp(b, x + sin(yaw) * 0.42, y + 0.25, z + cos(yaw) * 0.42, power, 0.4) }
// Plaster gone, the tufa of the hill behind it, cut in rough courses. dark: how deep in the shade
function scar(b, m, u, v, w, h, dark, seed) {
  const n = 13, c = dim(TUFA, dark), e = range(n).map((i) => { const a = (i * tau) / n, k = 0.62 + 0.55 * fleck(i * 3 + seed, seed + 1); return [u + (cos(a) * w * k) / 2, v + (sin(a) * h * k) / 2] })
  for (let i = 0; i < n; i++) b.tri(m(u, v, 0.016), m(...e[i], 0.016), m(...e[(i + 1) % n], 0.016), b.jit(c, 0.05))
  for (const [a, y, x] of [[-0.3, -0.12, 0.28], [-0.26, 0.14, 0.3]]) pane(b, m, u + a * w, u + x * w, v + y * h, v + y * h + 0.025, 0.02, dim(c, 0.6)); for (const [a, y] of [[-0.08, -0.12], [0.12, -0.3]]) pane(b, m, u + a * w, u + a * w + 0.025, v + y * h, v + (y + 0.24) * h, 0.02, dim(c, 0.6))
}
function niche(b, x, f, y, z, power, dark = 0.8) {
  const m = side(f > 0 ? 'r' : 'l', x), c = f > 0 ? -z : z, w = 0.21, soot = (k, h, col, o) => { b.quad(m(c - k, y + 0.4, o), m(c + k, y + 0.4, o), m(c + k * 0.8, y + h * 0.6, o), m(c - k * 0.8, y + h * 0.6, o), col); b.tri(m(c - k * 0.8, y + h * 0.6, o), m(c + k * 0.8, y + h * 0.6, o), m(c + k * 0.2, y + h, o), col) }
  const wall = dim(0xf0e0b8, dark); soot(0.12, 1.0, dim(wall, 0.4), 0.018); pane(b, m, c - w - 0.04, c + w + 0.04, y, y + 0.38, 0.02, dim(wall, 1.08)); pane(b, m, c - w, c + w, y, y + 0.36, 0.023, 0x4a3024); b.tri(m(c - w, y + 0.36, 0.023), m(c + w, y + 0.36, 0.023), m(c, y + 0.52, 0.023), 0x4a3024)
  b.box(x + f * 0.07, y - 0.06, z, 0.16, 0.06, 0.52, V.stone, 'fblrtd'); b.at(x + f * 0.06, y, z, () => wick(b)); lamp(b, x + f * 0.36, y + 0.26, z, power, 0.4)
}
function flightDown(b, s, top, low) { // steps between two walls, from the top end down along z
  const half = s.n / 2, zAt = (t) => s.z + s.way * t; let y = top, t = 0
  for (let i = 0; i < s.n; i++) { y -= step; const d = s.tread + (i === half - 1 ? s.land : 0), a = zAt(t), c = zAt(t + d), q = [[s.x0, y + step, a], [s.x1, y + step, a], [s.x1, y, a], [s.x0, y, a]], deep = lerp(1.05, 0.74, i / s.n), col = dim(b.jit(0xd6c4a2, 0.05), deep), mid = (s.x0 + s.x1) / 2; b.quad(...(s.way < 0 ? [q[2], q[3], q[0], q[1]] : [q[3], q[2], q[1], q[0]]), dim(col, 0.5)); { const g = 0.6 + 0.3 * fleck(i, 6), xs = [s.x0, mid - g, mid + g, s.x1]; for (let k = 0; k < 3; k++) slab(b, xs[k], xs[k + 1], min(a, c), max(a, c), y, k === 1 ? dim(col, 1.05) : col) } { const g = s.way < 0 ? [c, c + 0.09] : [c - 0.09, c]; slab(b, s.x0, s.x1, ...g, y + 0.008, dim(0xf6ecd4, deep)) } t += d }
  if (abs(y - low) > 0.01) throw new Error('stair ends at ' + y)
}
function shaft(b, s, top, { wall = 0xf0e0b8, h0 = 3.4, h1 = 3.3, low = 1.0 } = {}) { // side walls that follow the stair, a red foot, a slanting ceiling
  const l = run(s), n = 8, y = (t) => { const half = (s.n / 2) * s.tread, h = (s.n / 2) * step; return top - (t <= 0 ? 0 : t < half ? (h * t) / half : t < half + s.land ? h : min(2 * h, h + (h * (t - half - s.land)) / half)) }, stops = [0, (s.n / 4) * s.tread, (s.n / 2) * s.tread, (s.n / 2) * s.tread + s.land, (s.n * 3 * s.tread) / 4 + s.land, l], c = (t) => lerp(top + h0, L + h1, t / l)
  for (const [x, f] of [[s.x0, 1], [s.x1, -1]]) for (let i = 0; i < stops.length - 1; i++) { const p = stops[i], q = stops[i + 1], a = s.z + s.way * p, e = s.z + s.way * q, kp = lerp(1.08, 0.62, p / l), kq = lerp(1.08, 0.62, q / l), flat = (t) => lerp(top, L, t / l) + 2.15, w = (v0, v1, V0, V1, col, o) => { const k = [[x + f * o, v0, a], [x + f * o, V0, e], [x + f * o, V1, e], [x + f * o, v1, a]]; const g = (f > 0) === (s.way < 0); b.quad(...(g ? k : k.reverse()), col, ...(g ? [kp, kq, kq, kp] : [kp, kq, kq, kp])) }; w(y(p) - 0.35, y(p) + low, y(q) - 0.35, y(q) + low, OX, 0.014); w(y(p) + low, y(p) + low + 0.09, y(q) + low, y(q) + low + 0.09, 0xf4e2b0, 0.03); w(y(p) - 0.4, c(p) + 0.05, y(q) - 0.4, c(q) + 0.05, wall, 0); w(flat(p), flat(p) + 0.06, flat(q), flat(q) + 0.06, RED, 0.014); w(flat(p) + 0.12, flat(p) + 0.14, flat(q) + 0.12, flat(q) + 0.14, RED, 0.014) }
  for (let i = 0; i < n; i++) { const p = (l * i) / n, q = (l * (i + 1)) / n, a = s.z + s.way * p, e = s.z + s.way * q, k = [[s.x0, c(p), a], [s.x1, c(p), a], [s.x1, c(q), e], [s.x0, c(q), e]]; b.quad(...(s.way < 0 ? k.reverse() : k), dim(b.jit(0xe2d6bc, 0.02), lerp(1, 0.66, i / n))); if (i) b.box((s.x0 + s.x1) / 2, c(p) - 0.13, a, s.x1 - s.x0, 0.16, 0.17, dim(V.wood, lerp(1, 0.75, i / n)), 'fbd') }
}
// A flat ceiling: thin raised lines in white stucco, two to a panel
function stucco(b, r, y, nx, nz) { const m = K.under(0, y, 0), U = (r.x1 - r.x0) / nx, W = (r.z1 - r.z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const [d, w] of [[0.12, 0.035], [0.26, 0.018]]) { const a = r.x0 + U * i + d, c = r.x0 + U * (i + 1) - d, e = r.z0 + W * j + d, g = r.z0 + W * (j + 1) - d; for (const [p, q, s, t] of [[a, c, e, e + w], [a, c, g - w, g], [a, a + w, e + w, g - w], [c - w, c, e + w, g - w]]) pane(b, m, p, q, s, t, 0.02, 0xfffaf0) } }
const plainRoom = (b, r, h, { hs = () => [], skip = '', foot = OX, field = 0xf2e4be, ceil = 0xdcd4c2 } = {}) => {
  four({ ...r }, (m, u0, u1, H0, s) => { plaster(b, m, u0, u1, L, h, field, H0); bands(b, m, u0, u1, H0, L, [[0, 0.85, foot], [0.85, 0.93, 0xf4e2b0, 0.03], [2.6, 2.65, RED, 0.014], [2.72, 2.74, RED, 0.014]]); for (const [p, q] of clip(u0, u1, H0, L + 1, L + 2.4, 0.2)) { const n = max(1, round((q - p) / 1.5)), W = (q - p) / n; for (let i = 0; i < n; i++) for (const [a, c, v, t] of [[p + W * i + 0.12, p + W * (i + 1) - 0.12, 1.1, 1.13], [p + W * i + 0.12, p + W * (i + 1) - 0.12, 2.37, 2.4], [p + W * i + 0.12, p + W * i + 0.15, 1.1, 2.4], [p + W * (i + 1) - 0.15, p + W * (i + 1) - 0.12, 1.1, 2.4]]) if (W > 0.5) pane(b, m, a, c, L + v, L + t, 0.014, RED) } }, skip)
  const m = K.under(0, L + h, 0), nx = max(1, round((r.x1 - r.x0) / 1.8)), nz = max(1, round((r.z1 - r.z0) / 1.8)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) pane(b, m, lerp(r.x0, r.x1, i / nx), lerp(r.x0, r.x1, (i + 1) / nx), lerp(r.z0, r.z1, j / nz), lerp(r.z0, r.z1, (j + 1) / nz), 0, ceil); stucco(b, r, L + h, nx, nz)
}
function ways(b) {
  // the head of the stair: a shelf of little lamps, one place empty
  const hd = [HD.x0, HD.x1, HD.z0, HD.z1], h = HD.top - F
  for (const [s, at, a, c] of [['b', HD.z1, HD.x0, HD.x1], ['r', HD.x0, HD.z0, HD.z1], ['l', HD.x1, HD.z0, HD.z1]]) M.painted(b, side(s, at), ...span(s, a, c), F, h, { style: 'first', holes: holes(UP, s, at, a, c, F), seed: 2 }); slab(b, ...hd, F, 0xc87f5a); K.joists(b, (u, v, q) => [u, HD.top - 0.2 - q, v], ...hd, { n: 4, deep: 0.2, wide: 0.22, color: V.wood, back: 0x9a6238 })
  put(b, 'shelf', () => { for (const [y, d] of [[0.42, 0.44], [0.8, 0.36], [1.18, 0.28]]) { b.box(0, y, -0.02, 2.6, 0.06, d, V.wood, 'fblrtd'); for (let i = 0; i < 8; i++) { if (y > 1 && i === 5) continue; b.at(-1.12 + i * 0.32, y + 0.06, 0, () => { b.lathe([[0.05, 0], [0.09, 0.04], [0.07, 0.08], [0, 0.07]], 6, i % 3 ? V.terra : 0xb8643c); b.box(0, 0.03, 0.1, 0.05, 0.03, 0.07, V.terra, 'flrt'); if (y < 0.5 && i % 4 === 1) b.lit(1.6, () => b.at(0, 0.06, 0.12, () => b.lathe([[0.02, 0], [0.03, 0.05], [0, 0.13]], 4, C.flame))) }) } } for (const e of both) b.box(e * 1.24, 0, -0.02, 0.08, 1.3, 0.4, V.oak, 'fblrt') }, pi)
  lamp(b, 9.2, F + 1.0, 11.6, 3.4, 0.5); lamp(b, 9.2, F + 2.4, 10.6, 3.4, 0)
  { const q = gaps.down, w = q.w / 2, a = 5.4, c = 7.4, y = F; slab(b, a, c, q.c - w, q.c + w, y, 0xc87f5a); for (const [s, z] of [['f', q.c - w], ['b', q.c + w]]) { const m = side(s, z), [u0, u1] = span(s, a, c); pane(b, m, u0, u1, y, y + q.top, 0, 0xf0dfb4); pane(b, m, u0, u1, y, y + 0.85, 0.012, OX) } b.quad([a, y + q.top, q.c - w], [c, y + q.top, q.c - w], [c, y + q.top, q.c + w], [a, y + q.top, q.c + w], dim(0xf0dfb4, 0.75)); const m = side('r', c); for (const [p, e, v0, v1] of [[-w - 0.16, -w, 0, q.top], [w, w + 0.16, 0, q.top], [-w - 0.16, w + 0.16, q.top, q.top + 0.18]]) pane(b, m, -q.c + p, -q.c + e, y + v0, y + v1, 0.04, V.stone) }
  flightDown(b, ST, F, L); shaft(b, ST, F, { h0: HD.top - F - 0.02, h1: D.foot.h })
  flightDown(b, BK, 0, L); shaft(b, BK, 0, { h0: 2.95, h1: D.foot.h - 0.2 })
  for (const e of both) b.limb([e < 0 ? ST.x0 + 0.1 : ST.x1 - 0.1, F + 1.0, ST.z], [e < 0 ? ST.x0 + 0.1 : ST.x1 - 0.1, L + 1.0, ST.z - run(ST)], 0.035, 0.035, V.wood, 5) // a rail
  // over the stair's foot the wall closes up to the slanting ceiling; the back stair's door and walls
  { const m = side('f', BK.z - 2.4); const [x0, x1, y1] = [BK.x0, BK.x1, 2.95]; for (const [s, at, a, c] of [['f', -13.8, x0, x1], ['r', x0, -13.8, BK.z], ['l', x1, -13.8, BK.z]]) { const mm = side(s, at), [u0, u1] = span(s, a, c), hs = s === 'f' ? holes(UP, s, at, a, c, 0) : []; K.skin(b, mm, u0, u1, 0, y1, 0xf0e0b8, { holes: hs, du: 1.7 }); for (const [p, q] of clip(u0, u1, hs, 0, 0.9, 0.18)) pane(b, mm, p, q, 0, 0.9, 0.014, OX) } slab(b, x0, x1, -13.8, BK.z, 0.002, 0xcdb68a); b.quad([x0, y1, -13.8], [x1, y1, -13.8], [x1, y1, BK.z], [x0, y1, BK.z], 0xe0d0aa) }
  M.wayFrame(b, gaps.garden, 0, { faces: 'f', trim: V.wood, cornice: false, lining: null, wide: 0.16 }); for (const e of both) b.at(gaps.garden.c + e * 1.32, 0.03, -13.76, () => b.box(e * 0.14, 0, 0.56, 0.08, 2.6, 1.1, 0x5f6b45, 'fblrt'))
  niche(b, BK.x1, -1, 1.3, -12.2, 3.4); niche(b, BK.x0, 1, 0.1, -7.7, 3.4); niche(b, ST.x1, -1, 0.3, 5.2, 4.2); niche(b, ST.x0, 1, 0.98, 7.7, 4.2)
  scar(b, side('r', ST.x0), -4.9, 0.6, 1.5, 1.0, 0.85, 2); scar(b, side('l', ST.x1), 8.0, 1.5, 1.1, 0.8, 1, 5); scar(b, side('l', ST.x1), 2.9, -0.6, 1.3, 0.8, 0.7, 9); scar(b, side('l', BK.x1), -5.6, -0.7, 1.4, 0.8, 0.75, 4)
  { const at = -4.0, m = side('b', at), [u0, u1] = span('b', BK.x0 - 0.2, BK.x1 + 0.3), h = holes(LOW, 'b', at, BK.x0 - 0.2, BK.x1 + 0.3, L); K.skin(b, m, u0, u1, L, L + 3.6, dim(0xf0e0b8, 0.72), { holes: h, du: 1.7 }); for (const [p, q] of clip(u0, u1, h, L, L + 0.9, 0.12)) pane(b, m, p, q, L, L + 1.0, 0.014, dim(OX, 0.7)); slab(b, BK.x0 - 0.2, BK.x1 + 0.2, -4.2, -3.3, L - 0.004, 0xb8a27c) } // the wall round the door at the foot // the tufa of the hill shows through
  // the room at the foot, the lamp room, the back passage
  const f = D.foot; plainRoom(b, f, f.h, { skip: 'b' }); ground(b, f, 0xf0e6cc); frame(b, f.x0 + 0.35, f.x1 - 0.35, f.z0 + 0.35, f.z1 - 0.2, 0.12, INK, 0.008)
  frame(b, f.x0 + 0.6, f.x1 - 0.6, f.z0 + 0.6, f.z1 - 0.45, 0.03, INK, 0.008); for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { const x = f.x0 + 0.86 + i * 0.33, z = f.z0 + 0.88 + j * 0.34; slab(b, x - 0.034, x + 0.034, z - 0.011, z + 0.011, L + 0.008, 0x6a6064); slab(b, x - 0.011, x + 0.011, z - 0.034, z + 0.034, L + 0.009, 0x6a6064) }
  amphora(b, things.jarF[0], L, things.jarF[1], 1.0); sconce(b, f.x1, L + 1.75, -1.35, -pi / 2, 4.5)
  const e = D.lamps; four(e, (m, u0, u1, hs, s) => blocksWall(b, m, u0, u1, L, hs, 3.5, { tones: [0x5c3350, 0xf0dcae, 0xdf9d2c], strip: 0xc05a34, bay: 0.95, foot: 0x8c4a3a })); ground(b, e, 0xf2ead4)
  { const m = K.under(0, L + 3.5, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) pane(b, m, lerp(e.x0, e.x1, i / 3), lerp(e.x0, e.x1, (i + 1) / 3), lerp(e.z0, e.z1, j / 3), lerp(e.z0, e.z1, (j + 1) / 3), 0, 0xdcd4c2); stucco(b, e, L + 3.5, 3, 3) }
  for (let i = 0; i < 90; i++) { const x = lerp(e.x0 + 0.3, e.x1 - 0.3, fleck(i, 1)), z = lerp(e.z0 + 0.3, e.z1 - 0.3, fleck(i, 2)), r = 0.05 + 0.05 * fleck(i, 3), a = fleck(i, 4) * 6; b.quad(...[0, 1, 2, 3].map((k) => [x + cos(a - (k * pi) / 2) * r * (k % 2 ? 0.6 : 1), L + 0.008, z + sin(a - (k * pi) / 2) * r * (k % 2 ? 0.6 : 1)]), [0xa8321f, 0x5f8a6a, 0xe0a63c, 0x4e3047, 0x8a8a90][i % 5]) } // odd chips of coloured marble set in white
  put(b, 'benchE', () => { b.box(0, 0.4, 0, 2.4, 0.1, 0.46, V.white, 'fblrtd'); for (const s of both) b.box(s * 0.9, 0, 0, 0.2, 0.4, 0.4, V.stone, 'fblr') }, 0, L); stand(b, 'lampE', 5.5); b.at(5.1, L + 0.5, 0.35, () => wick(b), pi)
  trimmed(b, gaps.footE); trimmed(b, gaps.lampsA, { faces: 'f' }); trimmed(b, gaps.lampsD, { faces: 'f' }); trimmed(b, gaps.footB, { color: 0xb8a27c })
  const p = D.pass; plainRoom(b, p, p.h); ground(b, p, 0xc9a486); trimmed(b, gaps.yellowP, { faces: 'f' }); trimmed(b, gaps.cubesP, { faces: 'b' }); for (let i = 0; i < 3; i++) amphora(b, things.jarsP[0] + (i % 2) * 0.08, L, things.jarsP[1] - 0.48 + i * 0.48, 0.95, i % 2 ? P.clayPale : P.clay); sconce(b, 4.8, L + 1.75, p.z0, 0, 4.5)
}

// ------------------------------------------------------------ the hall, kept as it was in grandfather's time: a loom, the couch that faces the door, a roof that sheds the rain outwards
function hall(b) {
  const r = [-H.x, H.x, H.z0, H.z1], top = H.top - F
  M.room(b, r, F, top, { gaps: UP, ceiling: false, walls: { style: 'first', foot: 0x5c3a34, panels: [0xa25c48, 0xcfae6c, 0x8b956a, 0xdfcba2, 0x866472, 0xdfcba2] }, floor: 0xb27a62 })
  for (const [s, at, a, c] of [['f', H.z0, -H.x, H.x], ['b', H.z1, -H.x, H.x], ['r', -H.x, H.z0, H.z1], ['l', H.x, H.z0, H.z1]]) pane(b, side(s, at), ...span(s, a, c), H.top - 0.02, H.top + 0.24, 0.006, 0xd9bd8c) // the wall behind the beam ends
  M.hallCeiling(b, r, H.open, H.top); M.pool(b, H.pool, F, { color: V.stone, line: null })
  { const [a, c, e, g] = H.pool, ring = (o, t, col, y) => { for (const [x0, x1, z0, z1] of [[a - o - t, c + o + t, g + o, g + o + t], [a - o - t, c + o + t, e - o - t, e - o], [a - o - t, a - o, e - o, g + o], [c + o, c + o + t, e - o, g + o]]) slab(b, x0, x1, z0, z1, F + y, col) }; ring(0.3, 0.8, 0xeee4cc, 0.008); ring(0.42, 0.13, INK, 0.012); ring(0.92, 0.06, INK, 0.012); for (let i = 0; i < 9; i++) for (const e1 of both) { const x = lerp(a - 0.6, c + 0.6, i / 8), z = lerp(e - 0.6, g + 0.6, i / 8), t = 0.07; for (const [p, q] of [[x, e1 < 0 ? e - 0.7 : g + 0.7], [e1 < 0 ? a - 0.7 : c + 0.7, z]]) b.quad([p - t, F + 0.013, q], [p, F + 0.013, q + t], [p + t, F + 0.013, q], [p, F + 0.013, q - t], INK) } } // a border in black and white round the pool
  { const mat = (x0, x1, z0, z1, along) => { slab(b, x0, x1, z0, z1, F + 0.014, 0xc8a868); for (const [d, w, c] of [[0.07, 0.07, 0x7a3a30], [0.2, 0.03, 0x5f6b45]]) for (const e of both) along ? slab(b, x0, x1, e < 0 ? z0 + d : z1 - d - w, e < 0 ? z0 + d + w : z1 - d, F + 0.018, c) : slab(b, e < 0 ? x0 + d : x1 - d - w, e < 0 ? x0 + d + w : x1 - d, z0, z1, F + 0.018, c); const n = round((along ? x1 - x0 : z1 - z0) / 0.3); for (let i = 1; i < n; i++) along ? slab(b, lerp(x0, x1, i / n) - 0.012, lerp(x0, x1, i / n) + 0.012, z0 + 0.25, z1 - 0.25, F + 0.017, 0xa88848) : slab(b, x0 + 0.25, x1 - 0.25, lerp(z0, z1, i / n) - 0.012, lerp(z0, z1, i / n) + 0.012, F + 0.017, 0xa88848) }; mat(-0.75, 0.75, 9.95, 12.3, false); mat(0.95, 5.3, 10.15, 11.5, true) } // reed mats, from the door to the head of the stair
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { const x = -4.9 + (i * 9.8) / 12, z = 2.1 + (j * 9.8) / 12; if ((abs(x) < 2.2 && z > 4.9 && z < 9.3) || (z > 9.9 && x > -0.9)) continue; slab(b, x - 0.045, x + 0.045, z - 0.045, z + 0.045, F + 0.009, V.white) } // red mortar set with white stones
  M.wayFrame(b, gaps.front, F, { faces: 'b', lining: null, trim: V.wood, cornice: false }); b.at(0, F, 12.48, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 1.5, color: 0x5a3422 })); M.wayFrame(b, gaps.kitchen, F, { trim: V.wood, cornice: false, wide: 0.16 }); M.wayFrame(b, { ...gaps.down, at: 5.6 }, F, { faces: 'b', lining: null, trim: V.stone })
  put(b, 'loom', () => { for (const e of both) b.limb([e * 1.05, 0, 0.18], [e * 1.05, 2.25, -0.25], 0.055, 0.05, V.wood, 5); b.limb([-1.15, 2.2, -0.24], [1.15, 2.2, -0.24], 0.06, 0.06, V.wood, 5); b.limb([-1.1, 0.95, 0.02], [1.1, 0.95, 0.02], 0.035, 0.035, V.wood, 4); const m = (u, v, h) => [u, v, 0.17 - v * 0.19 + h]; b.both(() => { pane(b, m, -0.9, 0.9, 1.25, 2.14, 0.02, 0xf0e2c0); for (const [v, w, c] of [[1.4, 0.1, OX], [1.6, 0.05, MOSS], [1.72, 0.05, MOSS], [1.92, 0.1, OX]]) pane(b, m, -0.9, 0.9, v, v + w, 0.03, c); for (let i = 0; i < 19; i++) pane(b, m, -0.88 + i * 0.096, -0.865 + i * 0.096, 0.26, 1.25, 0.02, 0xf4ead0) }); for (let i = 0; i < 10; i++) b.at(-0.85 + i * 0.19, 0.12, 0.14, () => b.lathe([[0.05, 0], [0.03, 0.14]], 5, V.terra)) }, pi)
  put(b, 'wool', () => { b.lathe([[0.2, 0, 0.8], [0.27, 0.28], [0.23, 0.28], [0, 0.2]], 8, 0xc09a58); for (let i = 0; i < 4; i++) b.blob(0.12 * sin(i * 1.6), 0.28, 0.12 * cos(i * 1.6), 0.1, 0.09, 0.1, [0xf0e2c0, OX, MOSS, 0xf0e2c0][i], 5) })
  put(b, 'couch', () => { M.couch(b, 2.2, { wide: 1.05, cloth: OX, stripe: V.cream, head: 1 }); b.box(0, 0, 0.72, 1.2, 0.18, 0.3, V.wood, 'fblrt') }, pi / 2) // the marriage couch that stands opposite the door
  put(b, 'owner', () => M.chair(b, { seat: MOSS }), -0.4); put(b, 'stoolH', () => M.stool(b, { seat: OX }), 0.5)
  b.at(H.x, F, things.shrine[1], () => { M.lararium(b, 1.3, 2.4, {}); b.at(0, 0, 0.55, () => K.swags(b, K.faceTo(0, 0.2), -0.6, 0.6, 1.78, 0.32, { wide: 1.2, color: 0x6f8a3c, disc: V.ochre })) }, -pi / 2)
  put(b, 'chestH', () => M.chest(b, 1.5, 0.7, 0.72, { wood: 0x6d3c24 })); put(b, 'marble', () => { M.table(b, 1.6, 0.6, 0.82, { top: V.stone, legs: 'stone' }); b.at(0.4, 0.82, 0, () => b.lathe([[0.1, 0], [0.18, 0.18], [0.08, 0.38], [0.12, 0.46]], 8, V.bronze)); b.at(-0.4, 0.82, 0, () => b.lathe([[0.1, 0], [0.26, 0.1], [0.28, 0.14], [0, 0.06]], 9, V.terra)) })
  for (const [x, z, y, c] of [[-1.6, H.z0, 2.7, 0], [1.6, H.z0, 2.7, 1], [0, H.z0, 2.7, 2]]) { const m = side('f', z); pane(b, m, x - 0.42, x + 0.42, F + 1.75, F + 2.75, 0.06, V.wood); pane(b, m, x - 0.34, x + 0.34, F + 1.83, F + 2.6, 0.08, 0x3a211a); b.at(x, F + 2.2, z + 0.06, () => { b.blob(0, 0, 0.06, 0.17, 0.24, 0.12, [0xe2b888, 0xd8a878, 0xecc89c][c], 7); b.box(0, -0.04, 0.17, 0.05, 0.1, 0.05, [0xe2b888, 0xd8a878, 0xecc89c][c], 'flrd'); b.at(0, 0.1, 0, () => b.lathe([[0.18, 0], [0.13, 0.14], [0, 0.19]], 7, [0x8a8078, 0x4a3024, 0xc8c0b0][c])); for (const e of both) b.box(e * 0.07, 0.04, 0.165, 0.045, 0.025, 0.02, 0x33211c, 'f') }) } // three family faces in their cupboards; the middle one painted the rooms below
  put(b, 'tubH', () => { b.lathe([[0.2, 0, 0.8], [0.27, 0.42], [0.24, 0.42], [0, 0.3]], 9, [V.wood, V.wood, V.water]); b.lathe([[0.25, 0.1], [0.26, 0.15]], 9, P.iron) }) // it drips
  K.torch(b, -H.x, F + 2.4, 5.4, pi / 2); K.torch(b, H.x, F + 2.4, 8.6, -pi / 2); lamp(b, 3.2, F + 2.6, 11, 3, 0); lamp(b, -3.4, F + 2.6, 10.6, 3, 0); lamp(b, 0, F + 2.6, 3, 3, 0)
}
function kitchen(b) {
  const r = [KI.x0, KI.x1, KI.z0, KI.z1]; M.room(b, r, F, KI.top - F, { gaps: UP, walls: { style: 'work', foot: 0x7a4a34, field: 0xecd9a8 }, floor: 0xa9835f, beams: 'x', back: 0x8a5a38, beam: 0x6d3c24 }); M.wayFrame(b, gaps.side, F, { faces: 'f', trim: V.wood, cornice: false, wide: 0.16, lining: null })
  put(b, 'hearth', () => { b.box(0, 0, 0, 3.2, 0.86, 1.1, 0xd8b98a, 'flr'); slab(b, -1.6, 1.6, -0.55, 0.55, 0.86, 0xb0603c); for (const x of [-0.8, 0.5]) b.lit(0.4, () => pane(b, K.faceTo(0, 0.55), x - 0.4, x + 0.4, 0.06, 0.55, 0.012, 0x3a2018)); b.lit(1.5, () => { for (let i = 0; i < 7; i++) b.blob(-0.9 + 0.22 * i, 0.9, -0.1 + 0.16 * (i % 3), 0.12, 0.07, 0.1, i % 3 ? C.ember : 0x8a2a18, 4) }); for (const [x, c] of [[-0.6, 0x4a3a34], [0.2, 0xb8643c]]) b.at(x, 0.94, 0.05, () => b.lathe([[0.1, 0.12], [0.24, 0.22], [0.22, 0.4], [0.26, 0.44], [0, 0.38]], 8, c)); b.at(1.1, 0.86, 0, () => { for (let i = 0; i < 4; i++) b.limb([-0.4, 0.1 + 0.16 * (i >> 1), -0.2 + 0.3 * (i % 2)], [0.35, 0.1 + 0.16 * (i >> 1), -0.2 + 0.3 * (i % 2)], 0.08, 0.07, 0x8a6242, 5) }) }); lamp(b, things.hearth[0], F + 1.5, things.hearth[1] + 0.3, 4.5, 0.6)
  put(b, 'tableK', () => { M.table(b, 2.0, 0.85, 0.86, { top: V.pale, legs: V.oak }); for (const [x, z, c, q] of [[-0.6, 0, 0xd99145, 0.17], [0.1, 0.1, 0x86a13a, 0.13], [0.32, -0.05, 0x86a13a, 0.12]]) b.blob(x, 0.86 + q * 0.5, z, q, q * 0.6, q, c, 6) }); for (let i = 0; i < 2; i++) amphora(b, things.jarsK[0], F, things.jarsK[1] - 0.25 + i * 0.5, 0.95, i ? P.clay : P.clayPale)
  { const m = side('f', KI.z0); bar(b, m, -10.6, F + 2.2, -6.2, F + 2.2, 0.07, 0.06, V.wood); for (let i = 0; i < 5; i++) b.at(-10.1 + i * 0.85, F + 1.75, KI.z0 + 0.08, () => b.lathe([[0.05 + 0.03 * (i % 3), 0], [0.16 + 0.03 * (i % 3), 0], [0.15, 0.05], [0, 0.07]], 8, i % 2 ? V.bronze : V.terra), 0, 1, pi / 2) } K.torch(b, -8.6, F + 2.1, KI.z1, pi)
}
function shut(b) {
  if (!b.level) return slab(b, -1.4, 1.4, 5.7, 8.5, 4.7, 0x7a6a50)
  b.at(0, F, 12.62, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 0, color: 0x5a3422 })); b.at(gaps.garden.c, 0, -Z + 0.2, () => M.leaves(b, gaps.garden.w, gaps.garden.top, { open: 0, color: 0x5f6b45, studs: false })); b.at(-X + 0.2, F, gaps.side.c, () => M.leaves(b, gaps.side.w, gaps.side.top, { open: 0, color: 0x5f6b45, studs: false }), pi / 2)
  b.lit(0.2, () => slab(b, -H.x, H.x, H.z0, H.z1, F, 0xc67f5c)); M.pool(b, H.pool, F, { color: V.stone, line: null }); for (const [s, at, a, c] of [['f', H.z0, -H.x, H.x], ['b', H.z1, -H.x, H.x], ['r', -H.x, H.z0, H.z1], ['l', H.x, H.z0, H.z1]]) b.lit(0.2, () => pane(b, side(s, at), ...span(s, a, c), F, H.top + 0.2, 0, 0xc98a5c)); M.hallCeiling(b, [-H.x, H.x, H.z0, H.z1], H.open, H.top)
}
function yard(b) { // flat ground round the house, the street, two plain neighbours
  const g = 0xcdb884, s = (x0, x1, z0, z1, y, c) => slab(b, x0, x1, z0, z1, y, c); s(-90, -X, -90, 90, -0.02, g); s(X, 90, -90, 90, -0.02, g); s(-X, X, -90, -Z, -0.02, g); s(-X, X, Z, 90, -0.02, g); s(-60, 40, 22.8, 28.2, 0, 0x7a756c); s(-60, 40, -56, -52.8, 0, 0xb59a6c)
  for (const [x, z, w, d, h, c] of [[-47, -26, 56, 46, 9, 0xe6c79a], [-2, 57, 46, 56, 9, 0xe9cfa4], [-47, 56, 36, 46, 8, 0xe2b98a]]) b.at(x, 0, z, () => { b.box(0, 0, 0, w, h, d, c, 'fblr'); b.both(() => { for (const e of both) { b.quad([-w / 2, h, (e * d) / 2], [w / 2, h, (e * d) / 2], [w / 2, h + 4, 0], [-w / 2, h + 4, 0], e > 0 ? 0xc65c36 : 0xb04e2e); b.tri([(e * w) / 2, h, -d / 2], [(e * w) / 2, h, d / 2], [(e * w) / 2, h + 4, 0], c) } }) })
  for (let i = 0; i < 18; i++) M.cypress(b, 20 + 30 * fleck(i, 1), 0, -50 + 60 * fleck(i, 2), 7 + 4 * fleck(i, 3), { seed: i })
}

// The baker takes everything below y = 0 for solid ground, dark and shut to lamplight. So the rooms under the ground are drawn with their floor at y = 0, and the plan sets them down by L.
// The hill keeps them cool: every colour is drawn a little towards blue, and dimmer the higher it stands (gloom), so that vaults are darker than floors.
const sunk = (fn, { soft = 0.8, gloom = 0.36 } = {}) => (b) => {
  const n = b.lamps.length, from = b.pos.length; b.at(0, -L, 0, () => fn(b)); for (const l of b.lamps.slice(n)) { l[1] -= L; l[3] *= soft }
  for (let i = from; i < b.pos.length; i += 3) { if (b.self[i / 3] > 0.005) continue; const k = 1 - gloom * min(1, max(0, (b.pos[i + 1] - 1.6) / 3)); b.col[i] *= 0.92 * k; b.col[i + 1] *= 0.98 * k; b.col[i + 2] *= 1.07 * k }
}

export default {
  id: 'griffins', kind: 'grand', name: 'House of the Griffins', sub: 'Old family house on the Palatine, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'These painted rooms are real. Domitian’s palace was built on top; Giacomo Boni dug them out in 1912. Today only a guide climbs down, and visitors watch by live camera.' },
    { kind: 'known', text: 'Two white stucco griffins on red, face to face across an acanthus, gave the house its name. They sit above the painted wall at the end of this room. The left one survives best.' },
    { kind: 'known', text: 'The columns are paint, before slabs of red porphyry and onyx. They were painted around 100 BC, among the oldest walls of their kind in Rome. When the house itself was built is disputed.' },
    { kind: 'likely', text: 'Were these rooms always underground? Probably: one account says they were cut into the hill from the start. Whether a stair was the only way in, nobody can say. We gave them two.' },
    { kind: 'known', text: 'The square in the floor is made of white, green and black stone, cut so that you see cubes. Red marble frames it. The same cubes are painted on the walls.' },
    { kind: 'likely', text: 'A loom in the hall was already old-fashioned: a writer mentions one, “by ancient custom”, in Lepidus’ house in 52 BC. This hall is furnished after his words.' },
    { kind: 'likely', text: 'Vitruvius describes a roof that throws the rain outwards. It lets in good light, he says, but the pipes overflow and spoil the walls. Look at the corners.' },
    { kind: 'guessed', text: 'Nobody knows who lived here. The old lady, her grandfather and the dealer are our inventions. So are the upper floor, the second stair and the front, with its griffins in the gable.' },
    { kind: 'guessed', text: 'The painted rooms are placed as they were found, but turned to fit our street and made half as large again, so that you can walk about in them.' },
  ],
  pieces: {
    house: { w: 24, d: 30, draw: house, versions: ['near', 'far'], reach: 7 }, court: { w: 13, d: 7, draw: court, versions: ['near', 'far'], reach: 6 }, shut: { w: 23, d: 29, draw: shut, versions: ['near', 'far'] },
    hall: { w: 11, d: 11, draw: hall, versions: ['near'], reach: 7 }, kitchen: { w: 6, d: 6, draw: kitchen, versions: ['near'], reach: 6 }, ways: { w: 10, d: 27, draw: sunk(ways, { gloom: 0 }), versions: ['near'], reach: 6 },
    griffins: { w: 13, d: 5, draw: sunk(griffins, { gloom: 0.24 }), versions: ['near'], reach: 6 }, columns: { w: 13, d: 5, draw: sunk(columns), versions: ['near'], reach: 6 }, cubes: { w: 5, d: 7, draw: sunk(cubesRoom), versions: ['near'], reach: 6 }, yellow: { w: 13, d: 5, draw: sunk(yellow), versions: ['near'], reach: 6 },
    yard: { w: 180, d: 180, draw: yard, versions: ['near'], ground: 0 },
  },
}
