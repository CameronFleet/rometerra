// The house Catulus built on the Palatine, January 49 BC. Out of doors: `house` (walls, roofs, tower), `garden` (the long water, cypresses, the covered walk) and `courts` (the pool court, the labyrinth, the orchard).
// Rooms, loaded with the way in: `hall` (passage, hall, reception room), `chamber` (the room kept ready), `dining`, `kitchen`, `poets`. `shut` closes the shell while the rooms are away.
// `around` is a stand-in for the streets outside, for the gallery only. All measures come from D in gallery/plan/catulus.js. Sources and guesses: sources/catulus.md.
import { P, C, dim, pi, lamp, casement as win, oldFace, dado, pier, hipped, slope, ridge, amphora, sack, bar, fleck, rope } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, P1, gaps, things, courtCols, mazeCols, walkCols, dineCols, poetCols, bedsL, bedsR, cypresses, olives } from '../gallery/plan/catulus.js'
const { V, side, span } = M, { pane, slab } = K, both = [-1, 1], { sin, cos, max, min, round, abs } = Math, tau = 2 * pi
const { F, X, Z, fore: O, way: WA, hall: H, back: R, court: Q, maze: B, orchard: OR, tower: T, chamber: S, dining: N, kitchen: KI, garden: G, canal: A, poets: E } = D
const L = Object.values(gaps), lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i)
// White, and one deep colour
const INDIGO = 0x2b3a78, NIGHT = 0x1d2850, WHITE = 0xf7ecd4, WHITES = [0xfaf0da, 0xf3e6ca, 0xf8edd6, 0xefe1c4], JOINT = 0xcdb994, GRAVEL = 0xecdcb6, WATER = 0x27607e, GREENISH = 0x5f7a5c, PLATE = 0xd8d2c4, PURPLE = 0x6d2348, GOLD = 0xe2a63e, SOIL = 0x8a6242
const OLIVE = [0x5f7350, 0x7f9468, 0xa3b184], BAY = [0x2f5530, 0x467a3e, 0x6b9c4e]
const blocks = { style: 'first', panels: WHITES, field: JOINT, foot: INDIGO }, deep = { style: 'first', panels: [INDIGO, 0x26336a, 0x314283, INDIGO], field: NIGHT, foot: 0x1c1a26 }
const blue = { ...deep, field: 0xd0ab62 } // the dining room: the same blue with pale gold joints
const put = (b, k, fn, yaw = 0, y = F) => b.at(things[k][0], y, things[k][1], fn, yaw), faceY = { f: 0, b: pi, r: pi / 2, l: -pi / 2 }
const holes = (s, at, a, c) => M.holesIn(L, s, at, a, c, F)

// ------------------------------------------------------------ outside
// An outer wall with its real openings left out, small windows drawn on it, a painted foot. a..c in model coordinates; wins: casements at model coordinates.
function outer(b, s, at, a, c, y0, y1, color = WHITE, wins = [], { foot = true } = {}) {
  const map = side(s, at), hs = holes(s, at, a, c).sort((p, q) => p[0] - q[0]), [u0, u1] = span(s, a, c), part = (p, q, v0, v1, list = []) => {
    if (q - p < 0.03 || v1 - v0 < 0.03) return
    const m = (p + q) / 2, FF = [(u, v, h) => map(u + m, v, h), q - p]
    oldFace(b, FF, v0, v1, color, (b.level ? list : []).map((w) => ({ ...w, u0: w.u0 - m, u1: w.u1 - m })), { flag: 0, foot: v0 < 0.1 ? 0.88 : 1, step: 5 }); if (!b.level) for (const w of list) if (w.leaf !== 'lattice') pane(b, map, w.u0, w.u1, w.v0, w.v1, 0.05, w.leaf === 'shut' ? w.hue : 0x3a2a30)
    if (foot && v0 < 0.1 && y0 < 0.1) b.level ? dado(b, FF, 0, 1.05, INDIGO, [], V.white) : v1 > 1.5 && pane(b, map, p, q, 0, 1.05, 0.05, INDIGO)
  }
  const list = wins.map((w) => { const [p] = span(s, w.u0, w.u1), q = w.u1 - w.u0; return { ...w, u0: p, u1: p + q } })
  let p = u0; for (const h of hs) { part(p, h[0], y0, y1, list.filter((w) => w.u0 > p && w.u1 < h[0])); part(h[0], h[1], h[3], y1); if (h[2] > 0) part(h[0], h[1], y0, h[2]); p = h[1] } part(p, u1, y0, y1, list.filter((w) => w.u0 > p))
}
const crown = (b, s, at, a, c, y, color = V.cream) => pane(b, side(s, at), ...span(s, a, c), y - 0.01, y + 0.215, 0.004, color) // the wall behind the beam ends, up to the boards
const roomCrown = (b, [x0, x1, z0, z1], y, color) => { crown(b, 'f', z0, x0, x1, y, color); crown(b, 'b', z1, x0, x1, y, color); crown(b, 'r', x0, z0, z1, y, color); crown(b, 'l', x1, z0, z1, y, color) }
const cap = (b, x0, x1, z0, z1, y, { hw = 0.36, plain = true } = {}) => { // tiles along the top of a garden wall
  const long = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
  b.both(() => { for (const e of both) long ? b.quad([x0, y - 0.02, cz + e * hw], [x1, y - 0.02, cz + e * hw], [x1, y + 0.24, cz], [x0, y + 0.24, cz], e > 0 ? 0xe37c47 : 0xc55230) : b.quad([cx + e * hw, y - 0.02, z0], [cx + e * hw, y - 0.02, z1], [cx, y + 0.24, z1], [cx, y + 0.24, z0], e > 0 ? 0xcf5935 : 0xe37c47) })
  if (b.level && plain) { const t = 0.1, h = y + 0.31; b.both(() => { for (const e of both) long ? b.quad([x0, y + 0.18, cz + e * t], [x1, y + 0.18, cz + e * t], [x1, h, cz], [x0, h, cz], 0xf08a52) : b.quad([cx + e * t, y + 0.18, z0], [cx + e * t, y + 0.18, z1], [cx, h, z1], [cx, h, z0], 0xf08a52) }) } else if (b.level) ridge(b, long ? [x0, y + 0.2, cz] : [cx, y + 0.2, z0], long ? [x1, y + 0.2, cz] : [cx, y + 0.2, z1], 0.13)
}
const eHall = 6.9, eK = 4.6, eSide = 4.6, eDine = 5.5, ePoets = 5.2, wGarden = 3.4, wOrchard = 3.0
function house(b) {
  const w = (u, v, x = 0.7, y = 0.85, leaf = 'shut') => win(u, v, x, y, leaf, leaf === 'lattice' ? V.wood : INDIGO), low = { foot: false }
  // the street: two long white walls, and between them a court open to the street, the great door at its back
  outer(b, 'f', Z, -X, -6.6, 0, eK, WHITE, [], low); outer(b, 'b', 27.1, -X, -10.2, 3.3, eK, WHITE, [], low); outer(b, 'l', -X, 27.1, Z, 3.3, eK, WHITE, [], low); outer(b, 'r', -6.6, O.z, Z, 0, eK, WHITE, [], low); outer(b, 'l', 6.6, O.z, Z, 0, eK, WHITE, [], low); outer(b, 'f', O.z, -6.6, 6.6, 0, 5, WHITE, [], low)
  outer(b, 'f', Z, 6.6, 16.6, 0, eK, WHITE, [], low); outer(b, 'f', Z, 16.6, X, 0, eSide, WHITE, [], low); spoils(b)
  outer(b, 'r', X, -8.8, Z, 0, eSide, WHITE, [-6, -1.5, 3, 7.5, 12, 16.5, 21, 25].map((z) => w(z, 2.3, 0.8, 1.0))); outer(b, 'r', X, -Z, -8.8, 0, wOrchard)
  outer(b, 'b', -Z, -X, -6.6, 0, ePoets, WHITE, [w(-18.6, 3.2, 0.7, 0.8), w(-13, 3.2, 0.7, 0.8)]); outer(b, 'b', -Z, -6.6, -T.x, 0, 3.9); outer(b, 'b', -Z, T.x, 6.6, 0, 3.9); outer(b, 'b', -Z, 6.6, X, 0, wOrchard)
  outer(b, 'l', -X, -Z, -20.6, 0, ePoets, WHITE, [w(-24.2, 3.2, 0.7, 0.8)]); outer(b, 'l', -X, -20.6, Z, 0, wGarden)
  // the tower at the end of the line, with one window that shows a light
  outer(b, 'b', -Z, -T.x, T.x, 0, T.top); outer(b, 'f', T.z1, -T.x, T.x, 0, T.top, WHITE, [w(-2.15, 6.2, 0.9, 1.5), w(2.15, 6.2, 0.9, 1.5)]); outer(b, 'l', -T.x, T.z0, T.z1, 3.6, T.top, WHITE, [w(-24.35, 6.2, 0.9, 1.5)], low); outer(b, 'r', T.x, T.z0, T.z1, 3.6, T.top, WHITE, [w(-24.35, 6.2, 0.9, 1.5)], low)
  light(b); outer(b, 'f', T.z1, -6.6, -T.x, 0, 3.9); outer(b, 'f', T.z1, T.x, 6.6, 0, 3.9); outer(b, 'r', 6.6, -Z, T.z1, 0, 3.9)
  // walls that rise over the lower roofs
  outer(b, 'f', 22.6, -6.6, 6.6, 5.9, eHall, WHITE, [], low); outer(b, 'b', 8.6, -6.6, 6.6, 5.6, eHall, WHITE, [], low); outer(b, 'l', -6.6, 8.6, 22.6, 4.2, eHall, WHITE, [w(18.6, 5.3, 0.6, 0.6, 'lattice'), w(14.4, 5.3, 0.6, 0.6, 'lattice')], low); outer(b, 'r', 6.6, 8.6, 22.6, 4.3, eHall, WHITE, [w(18.6, 5.8, 0.6, 0.6, 'lattice')], low)
  for (const e of both) { outer(b, e < 0 ? 'l' : 'r', e * 6.6, 22.6, O.z, 4.2, 5, WHITE, [], low); const q = [[e * 6.6, 5, O.z], [e * 6.6, 5, 22.6], [e * 6.6, 6.2, 22.6]], r = [[e * 6.6, 4.4, 4.2], [e * 6.6, 4.4, 8.6], [e * 6.6, 5.95, 8.6]]; b.tri(...(e > 0 ? q : [...q].reverse()), WHITE); b.tri(...(e > 0 ? [...r].reverse() : r), WHITE) }
  outer(b, 'f', N.z1, 6.6, 16.6, 4.3, eDine, WHITE, [], low); outer(b, 'l', 6.6, -8.8, N.z1, 4.1, eDine, WHITE, [], low); outer(b, 'r', 16.6, -8.8, N.z1, 4.1, eDine, WHITE, [], low); outer(b, 'r', 16.6, N.z1, Z, 4.1, eK, WHITE, [], low); outer(b, 'l', 6.6, N.z1, 8.6, 4.1, eK, WHITE, [], low)
  outer(b, 'b', -8.8, 6.6, 16.6, 0, eDine); outer(b, 'b', -8.8, 16.6, X, 0, eSide, WHITE, [w(19.6, 2.3, 0.8, 1.0)]); outer(b, 'r', -6.6, -Z, -20.6, 3.6, ePoets, WHITE, [], low); outer(b, 'f', -20.6, -X, -6.6, 0, ePoets)
  // roofs
  const tile = { pitch: 1.6, row: 2.1, out: 0.3 }
  M.ringRoof(b, [-6.95, 6.95, 8.25, 22.95], [-4.4, 4.4, 11.0, 21.2], H.open, eHall - 0.14, 7.95, 6.7, { pitch: 1.6, row: 2.1 }); M.gutter(b, H.open, 6.7, { spouts: [2, 3], line: INDIGO, color: V.white })
  slope(b, (u, s, h) => [lerp(-6.6, 6.6, u), lerp(4.92, 6.2, s) + 0.08 + h, lerp(O.z + 0.4, 22.6, s)], 13.2, 3.4, { pitch: 1.4, row: 1.8 }); if (b.level) b.quad([-6.6, 4.89, O.z + 0.38], [6.6, 4.89, O.z + 0.38], [6.6, 5.0, O.z], [-6.6, 5.0, O.z], V.wood)
  slope(b, (u, s, h) => [lerp(6.6, -6.6, u), lerp(4.3, 5.95, s) + 0.08 + h, lerp(4.05, 8.62, s)], 13.2, 4.8, { pitch: 1.6, row: 2.1 })
  hipped(b, (6.6 + X) / 2, (3.34 + Z) / 2, X - 6.6, Z - 3.34, eK, { rise: 0.36, ...tile }); hipped(b, 11.6, (N.z1 - 8.8) / 2, 10, N.z1 + 8.8, eDine, { rise: 0.38, ...tile }); hipped(b, 19.55, (6.2 - 8.8) / 2, 5.9, 15, eSide - 0.08, { rise: 0.36, ...tile })
  hipped(b, (-X - 6.6) / 2, (-Z - 20.6) / 2, X - 6.6, Z - 20.6, ePoets, { rise: 0.4, ...tile }); hipped(b, 0, (T.z0 + T.z1) / 2, 2 * T.x, T.z1 - T.z0, T.top, { rise: 0.42, ...tile, out: 0.28 })
  for (const e of both) slope(b, (u, s, h) => [e * lerp(6.85, T.x, s), lerp(3.85, 5.0, s) + 0.06 + h, e > 0 ? lerp(T.z1 + 0.25, -Z - 0.25, u) : lerp(-Z - 0.25, T.z1 + 0.25, u)], 6.8, 3.4, { pitch: 1.6, row: 2.1 })
  if (b.level) for (const e of both) for (const [z, f] of [[T.z1, 1], [-Z, -1]]) { const q = [[e * T.x, 3.9, z], [e * 6.6, 3.9, z], [e * T.x, 4.9, z]]; b.tri(...(e * f > 0 ? q : q.reverse()), WHITE) }
  cap(b, -X, -6.6, 27.1, Z, eK, { plain: false }); cap(b, -X, -22.1, -20.6, 27.1, wGarden); cap(b, 22.1, X, -Z, -8.8, wOrchard); cap(b, 6.6, 22.1, -Z, -27.1, wOrchard); cap(b, -6.6, -6.2, -21.2, 4.2, 4.36); cap(b, -6.2, 6.2, -8.8, -8.2, 4.3); cap(b, 6.2, 6.6, -8.8, 2.8, 4.3, { hw: 0.18 })
  b.at(14.2, 6.1, 22.6, () => { b.box(0, 0, 0, 0.95, 1.2, 1.6, b.level ? 0x4a2a1e : WHITE, 'fblr'); if (b.level) for (const x of both) for (const z of both) b.box(x * 0.44, 0, z * 0.76, 0.14, 1.2, 0.14, V.wood, 'fblr'); for (const e of both) b.at(0, 1.44, 0, () => b.box(e * 0.42, 0, 0, 1.0, 0.1, 2.0, e > 0 ? 0xcf5935 : 0xe37c47, 'fblrtd'), 0, 1, 0, -e * 0.5) }) // the kitchen's smoke hole
  if (!b.level) { // doors seen from far off
    for (const [q, s, at] of [[gaps.front, 'f', O.z], [gaps.trade, 'f', Z], [gaps.gate, 'l', -X], [gaps.window, 'b', -8.8], [gaps.verse, 'f', -20.6]]) pane(b, side(s, at * 0.999), ...span(s, q.c - q.w / 2, q.c + q.w / 2), F + (q.low || 0), F + q.top, 0, q === gaps.verse ? NIGHT : 0x5a3022); for (const [x, z] of poetCols) b.at(x, F, z + 0.2, () => M.column(b, 4, 0.3)); pane(b, side('f', T.z1), -1.0, 1.0, F, F + 3.2, 0.05, 0x3a2418); b.box(0, 0, 26.7, 13, D.step, 2.6, V.stone, 'ft'); for (const x of both) { b.box(x * 5.2, 0, 26.6, 1.2, 0.85, 1.2, V.white, 'fblrt'); far(b, x * 5.2, 0.4, 26.6, 12.5, 0.85) } return
  }
  forecourt(b)
  // white pilasters give the long walls their beat
  for (const z of [-17, -9.5, -2, 5.5, 19, 24.5]) K.pane(b, side('l', -X), z - 0.4, z + 0.4, 1.13, 3.3, 0.06, V.white)
  for (const [x, z, t, sx, sz] of [[-X, Z, eK, -1, 1], [X, Z, eSide, 1, 1], [X, -Z, wOrchard - 0.05, 1, -1], [-X, -Z, ePoets, -1, -1], [-6.6, Z, eK, 1, 1], [6.6, Z, eK, -1, 1]]) for (const [s, at, a, c] of [[sz > 0 ? 'f' : 'b', z, sx > 0 ? x - 0.6 : x, sx > 0 ? x : x + 0.6], [sx > 0 ? 'r' : 'l', x, sz > 0 ? z - 0.6 : z, sz > 0 ? z : z + 0.6]]) pier(b, side(s, at), ...span(s, a, c), 0, t, V.stone, 0.07)
  // the ways in at the side and from the street
  M.wayFrame(b, gaps.trade, F, { faces: 'f', trim: V.stone, cornice: false }); b.box(gaps.trade.c, 0, Z + 0.22, 3, 0.16, 0.44, V.stone, 'flrt'); M.wayFrame(b, gaps.gate, F, { trim: V.white }); b.box(-X - 0.2, 0, gaps.gate.c, 0.4, 0.16, 3.2, V.stone, 'fblt'); for (const e of both) b.at(-22.0, F, gaps.gate.c + e * 1.45, () => b.box(0.0, 0, e * 0.7, 0.09, 2.6, 1.34, 0x6d3c24, 'fblrt'))
  M.wayFrame(b, gaps.window, F, { faces: 'b', trim: V.white }); M.wayFrame(b, gaps.verse, F, { faces: 'f', trim: V.white, wide: 0.3 }); for (const [x, z] of poetCols) b.at(x, P1, z, () => M.column(b, F + gaps.verse.top - P1, 0.25, { sides: 12 }))
  for (const [s, at, u] of [['l', -X, 14.4], ['l', -X, 9.4]]) { const p = side(s, at)(span(s, u, u)[0], 2.6, -0.16); K.torch(b, p[0], p[1], p[2], faceY[s]) }
}
const street = ['cypE', 'cypF', 'cypG', 'cypH'] // the tall ones behind the street wall
// What you know the house by from the street: one dark band along a white front, hung with the white shields of the Cimbri. Near and far.
function spoils(b) {
  const v0 = 1.75, v1 = 3.84, m = side('f', Z), d = side('f', O.z), hang = (q, u, i) => {
    if (b.level) return shield(b, q, u, 2.8, 1.92, 0, 8)
    const o = [[-0.3, -1], [0.3, -1], [0.56, -0.45], [0.56, 0.45], [0.3, 1], [-0.3, 1], [-0.56, 0.45], [-0.56, -0.45]].map(([x, y]) => q(u + x, 2.8 + y, 0.09)); for (let j = 1; j < 7; j++) b.tri(o[0], o[j], o[j + 1], 0xfdf8ea); pane(b, q, u - 0.06, u + 0.06, 2.1, 3.5, 0.11, 0x8a5a36)
  }
  for (const [q, a, c, o] of [[m, -21.9, -7.2, 0.03], [m, 7.2, 10.75, 0.03], [m, 14.05, 21.9, 0.03], [d, -6.55, -2.4, 0.065], [d, 2.4, 6.55, 0.065]]) { pane(b, q, a, c, v0, v1, o, INDIGO); if (b.level) for (const v of [v0 - 0.12, v1]) pane(b, q, a, c, v, v + 0.12, o + 0.03, V.white) }
  for (let i = 0; i < 9; i++) hang(m, -21.2 + i * 1.66); for (const u of [7.85, 9.5, 14.9, 16.5, 18.1, 19.7, 21.25]) hang(m, u); for (const e of both) hang(d, e * 3.65)
}
function light(b) { // the middle window over the shut door: open, and somebody has a lamp in there
  const m = side('f', T.z1), y0 = 6.0, y1 = 7.8, w = 0.62
  b.lit(1.5, () => pane(b, m, -w, w, y0, y1, 0.02, b.level ? 0xc8702e : 0x9a5a34)); if (!b.level) return
  b.lit(1.7, () => { b.quad(m(-0.42, y0 + 0.62, 0.025), m(-0.3, y0 + 0.5, 0.025), m(-0.18, y0 + 0.62, 0.025), m(-0.3, y0 + 0.98, 0.025), 0xffd070) }); pane(b, m, -0.36, -0.24, y0, y0 + 0.5, 0.025, 0x6a3a20) // a lamp on its stand
  b.lit(0.35, () => { const c = 0x3a1a14, hx = 0.33, hy = y0 + 1.13; b.quad(m(0.0, y0, 0.03), m(w, y0, 0.03), m(w, y0 + 0.84, 0.03), m(0.12, y0 + 0.8, 0.03), c); pane(b, m, 0.22, 0.44, y0 + 0.75, y0 + 1.05, 0.03, c); for (let i = 0; i < 9; i++) { const a = (i * tau) / 9, e = ((i + 1) * tau) / 9; b.tri(m(hx, hy, 0.032), m(hx + cos(a) * 0.19, hy + sin(a) * 0.23, 0.032), m(hx + cos(e) * 0.19, hy + sin(e) * 0.23, 0.032), c) } }) // and somebody, half behind the frame
  for (const e of both) { b.box(e * (w + 0.09), y0, T.z1 + 0.05, 0.18, y1 - y0, 0.1, V.white, 'flr'); const s = [[e * (w + 0.18), y0, T.z1 + 0.09], [e * (w + 0.85), y0, T.z1 + 0.16], [e * (w + 0.85), y1, T.z1 + 0.16], [e * (w + 0.18), y1, T.z1 + 0.09]]; b.both(() => b.quad(...s, INDIGO)); for (const v of [0.12, 0.8]) b.box(e * (w + 0.52), lerp(y0, y1, v), T.z1 + 0.15, 0.6, 0.12, 0.06, dim(INDIGO, 0.7), 'flrtd') }
  b.box(0, y1, T.z1 + 0.08, 2 * w + 0.5, 0.2, 0.16, V.white, 'flrtd'); b.box(0, y0 - 0.14, T.z1 + 0.1, 2 * w + 0.44, 0.14, 0.22, V.white, 'flrtd'); lamp(b, 0, 6.7, T.z1 + 0.5, 3, 0.9)
}
const planter = (b, w, h, d = w) => { b.box(0, 0, 0, w, h, d, V.white, 'fblr'); b.box(0, h, 0, w + 0.1, 0.09, d + 0.1, V.stone, 'fblrt'); slab(b, -w / 2 + 0.06, w / 2 - 0.06, -d / 2 + 0.06, d / 2 - 0.06, h + 0.095, SOIL) }
function forecourt(b) {
  const y = D.step; b.box(0, 0, 28 - 0.05, 2 * O.x - 0.2, y, 0.1, V.stone, 'f'); K.paving(b, { x0: -6.6, x1: 6.6, z0: O.z, z1: 28, y, nx: 8, nz: 2, color: (i, j) => b.jit((i + j) % 2 ? 0xf0e2c0 : 0xe2cfa6, 0.03) }); b.box(0, y, O.z + 0.3, 5, D.step, 0.6, V.stone, 'flrt')
  for (const k of ['cypA', 'cypB']) { put(b, k, () => planter(b, 1.15, 0.5), 0, y); tree(b, things[k][0], y + 0.5, things[k][1], 12.2, 0.82, things[k][0], 9) }
  const m = side('f', O.z), g = gaps.front, h = F + g.top // great blocks of stucco round a tall door, and over it a plate with nothing on it
  K.ashlar(b, (u, v, q) => m(u, v, q + 0.05), -6.55, 6.55, 1.13, 4.8, 0xf6ead0, { course: 0.61, block: 1.65, vary: 0.02, holes: [[-1.9, 1.9, -9, h + 0.5]] }); M.wayFrame(b, g, F, { faces: 'f', wide: 0.42, trim: V.white, thick: 0.36, sill: V.stone })
  for (const [a, c, v0, v1, o, col] of [[-1.35, 1.35, h + 0.42, h + 0.86, 0.17, V.stone], [-1.22, 1.22, h + 0.48, h + 0.8, 0.18, 0xe4d2ac]]) pane(b, m, a, c, v0, v1, o, col); for (const e of both) b.tri(m(e * 1.35, h + 0.46, 0.165), m(e * 1.35, h + 0.82, 0.165), m(e * 1.62, h + 0.64, 0.165), V.stone), b.tri(m(e * 1.35, h + 0.82, 0.165), m(e * 1.35, h + 0.46, 0.165), m(e * 1.62, h + 0.64, 0.165), V.stone)
  for (let i = 0; i < 13; i++) pane(b, m, -1.0 + i * 0.16, -0.93 + i * 0.16 + 0.05 * fleck(i, 1), h + 0.53 + 0.05 * fleck(i, 2), h + 0.7 + 0.05 * fleck(i, 3), 0.186, 0xd2bc92) // the chisel's marks
  for (const k of ['seatA', 'seatB']) put(b, k, () => { b.box(0, 0, 0, 1.6, 0.42, 0.45, V.stone, 'fblr'); b.box(0, 0.42, 0, 1.7, 0.08, 0.5, V.white, 'fblrt') }, 0, y); for (const e of both) K.torch(b, e * 2.25, 2.9, O.z + 0.05, 0)
}

// ------------------------------------------------------------ the long garden: water between two rows of cypresses, and a covered walk along the house
const bench = (b, l) => { b.box(0, 0.4, 0, l, 0.1, 0.5, V.white, 'fblrtd'); for (const s of both) b.box(s * l * 0.38, 0, 0, 0.22, 0.4, 0.42, V.stone, 'fblr') }
function garden(b) {
  const Y = F + G.order + 0.32, xo = G.col - 0.42, y1 = E.z1 + 0.4
  for (const [x, z] of walkCols) b.at(x, F, z, () => b.level ? (b.box(0, G.order - 0.14, 0, 0.54, 0.14, 0.54, V.white, 'fblrd'), b.lathe([[0.28, 0], [0.21, 0.14], [0.175, G.order - 0.24], [0.26, G.order - 0.13]], 8, [V.white, [1.12, 1.04, 0.8], V.white])) : M.column(b, G.order, 0.21))
  b.box(G.col, F + G.order, (G.z0 + G.z1) / 2, 0.44, 0.32, G.z1 - G.z0, V.white, b.level ? 'lrd' : 'l'); slope(b, (u, s, h) => [lerp(xo, -6.6, s), lerp(Y - 0.08, G.top, s) + 0.06 + h, lerp(G.z0, G.z1, u)], G.z1 - G.z0, 3.6, { pitch: 1.6, row: 2.1 })
  const water = [[A.z0, A.slab[0]], [A.slab[1], A.z1]], hw = A.half, x0 = A.x - hw, x1 = A.x + hw
  if (!b.level) {
    slab(b, G.x0, -6.6, G.z0, G.z1, F, GRAVEL); for (const [a, c] of water) { slab(b, x0 - 0.3, x1 + 0.3, a - 0.3, c + 0.3, F + 0.05, V.white); slab(b, x0, x1, a, c, F + 0.1, WATER) }
    for (const [a, c, e, f] of [...bedsL, ...bedsR]) b.box((a + c) / 2, F, (e + f) / 2, c - a, 0.45, f - e, 0x5f8a44, 'fblrt'); for (const [x, z] of cypresses) far(b, x, F, z, 8.9 + 0.8 * fleck(x, z), 0.76); for (const k of street) far(b, things[k][0], F, things[k][1], 12.5, 0.85); return
  }
  slab(b, G.x0, -6.6, y1 + 1.2, G.z1, F - 0.006, 0xe2cf9f); for (const [a, c] of [[-20.25, -17.75], [-14.25, -11.75]]) for (let i = 0; i < 6; i++) slab(b, lerp(a, c, (i + 0.42) / 6), lerp(a, c, (i + 0.58) / 6), y1 + 1.3, 24, F, 0xf2e4c2) // gravel, raked in straight lines
  slab(b, -9.98, -6.6, G.z0, G.z1, F + 0.004, 0xf1e4c4); for (const x of [-9.3, -7.05]) slab(b, x - 0.06, x + 0.06, G.z0 + 0.2, G.z1 - 0.2, F + 0.012, INDIGO)
  for (const [a, c] of water) {
    b.lit(0.3, () => { slab(b, x0, x1, a, c, F + 0.04, WATER); const n = round((c - a) / 2.2); for (let i = 0; i < n; i++) { const l = 0.5 + 0.8 * fleck(i, a), u = lerp(x0 + 0.2, x1 - 0.2, fleck(i, 3)), z = lerp(a + 1.2, c - 1.2, fleck(i, 9)); b.quad([u - 0.03, F + 0.052, z + l], [u + 0.03, F + 0.052, z + l * 0.8], [u + 0.03, F + 0.052, z - l], [u - 0.03, F + 0.052, z - l * 0.7], 0x86b8cc) } })
    for (const e of both) { b.box(A.x + e * (hw + A.rim / 2), 0, (a + c) / 2, A.rim, F + 0.14, c - a + 2 * A.rim, V.white, 'lrt'); b.box(A.x, 0, e < 0 ? a - A.rim / 2 : c + A.rim / 2, 2 * hw, F + 0.14, A.rim, V.white, 'fbt') }
    const cz = (a + c) / 2; b.at(A.x, F - 0.02, cz, () => { b.lathe([[0.3, 0], [0.22, 0.1], [0.12, 0.2], [0.1, 0.5], [0.5, 0.62], [0.54, 0.7], [0.1, 0.62], [0, 0.63]], 10, V.white); b.lit(0.4, () => { b.lathe([[0.03, 0.62], [0.04, 0.9], [0, 0.98]], 4, 0xe4f0f0); b.lathe([[0.5, 0.67], [0, 0.67]], 10, WATER) }) }) // a low bowl that only just runs over
  }
  K.paving(b, { x0: -20.3, x1: -10.0, z0: A.slab[0], z1: A.slab[1], y: F + 0.012, nx: 7, nz: 2, color: (i, j) => b.jit((i + j) % 2 ? 0xf6ead0 : 0xe6d4ae, 0.03) })
  for (const [a, c, e, f] of [...bedsL, ...bedsR]) { const t = 0.26; slab(b, a, c, e, f, F + 0.12, 0x6f8a4c); for (const x of [a + t / 2, c - t / 2]) if (x > -21.9) M.hedge(b, x - t / 2, x + t / 2, e, f, F, 0.46, { bay: 2.6 }); for (const z of [e + t / 2, f - t / 2]) M.hedge(b, a + t, c - t, z - t / 2, z + t / 2, F, 0.46) }
  for (const [x, z] of cypresses) tree(b, x, F, z, 8.9 + 0.8 * fleck(x, z), 0.76, x + z)
  for (const k of street) { put(b, k, () => planter(b, 0.95, 0.45)); tree(b, things[k][0], F + 0.4, things[k][1], 12.2, 0.82, things[k][0], 9) }
  for (const [i, [a, c, e, f]] of [...bedsL, ...bedsR].entries()) for (let j = 0, n = round((f - e) * 1.1); j < n; j++) M.flower(b, lerp(a + 0.4, c - 0.4, 0.5 + 0.5 * (j % 2 ? 0.8 : -0.8)), F + 0.17, lerp(e + 0.5, f - 0.5, (j + 0.5) / n), 0.1, (i + j) % 5 ? 0xfaf4e4 : 0x5a5fae) // white flowers, now and then a blue one
  // the steps up to the poets
  for (let i = 0; i < E.steps; i++) { const z = y1 + (E.steps - i) * E.tread, y = F + (i + 1) * D.step; b.box(A.x, F, (z + y1) / 2, gaps.verse.w + 1.4, y - F, z - y1, V.white, 'flr'); slab(b, A.x - gaps.verse.w / 2 - 0.7, A.x + gaps.verse.w / 2 + 0.7, z - E.tread, z, y, i % 2 ? 0xf0e2c2 : 0xf8ecd2) }
  // the covered walk
  K.joists(b, (u, v, q) => [-6.6 - v + G.col + 0.2, Y - 0.2 - q, u], G.z0, G.z1, G.col + 0.2, -6.6, { n: 36, deep: 0.16, wide: 0.16, color: V.wood, back: V.cream })
  const m = side('l', -6.6); M.painted(b, m, ...span('l', G.z0, G.z1), F, 3.05, { ...blocks, holes: holes('l', -6.6, G.z0, G.z1) }); crown(b, 'l', -6.6, G.z0, G.z1, F + 3.05); pane(b, side('l', G.col - 0.22), ...span('l', G.z0, G.z1), F + G.order + 0.1, F + G.order + 0.22, 0.012, INDIGO); pane(b, side('l', xo), ...span('l', G.z0, G.z1), Y - 0.12, Y + 0.05, 0, V.wood); b.quad([xo, Y - 0.12, G.z0], [G.col, Y - 0.12, G.z0], [G.col, Y - 0.12, G.z1], [xo, Y - 0.12, G.z1], dim(V.wood, 0.7))
  for (const k of ['walkH', 'walkC', 'walkB']) M.wayFrame(b, gaps[k], F, { faces: 'b', trim: V.white })
  // the garden's own sides of its walls
  for (const [s, at, a, c, h] of [['r', G.x0, G.z0, G.z1, wGarden], ['b', G.z1, -X, -10.2, 3.6], ['b', G.z1, -10.2, -6.6, eK]]) { const q = side(s, at), [u0, u1] = span(s, a, c); K.skin(b, q, u0, u1, F, h, WHITE, { holes: holes(s, at, a, c), du: 5, dv: 3 }); for (const [p, r] of s === 'r' ? [[u0, -13.5], [-10.3, u1]] : [[u0, u1]]) { pane(b, q, p, r, F, F + 0.95, 0.02, INDIGO); pane(b, q, p, r, F + 0.95, F + 1.05, 0.04, V.white) } }
  put(b, 'benchG', () => bench(b, 2.6)); for (const k of ['urnA', 'urnB']) put(b, k, () => { b.box(0, 0, 0, 0.6, 0.4, 0.6, V.white, 'fblrt'); b.lathe([[0.16, 0.4], [0.12, 0.5], [0.34, 0.78], [0.36, 1.0], [0.3, 1.06], [0.4, 1.14], [0, 1.08]], 10, V.white); M.clump(b, 0, 1.28, 0, 0.34, 0.28, { tones: BAY, seed: 2 }) })
  b.limb([-9.93, F, 9.3], [-9.93, F + 1.75, 9.05], 0.02, 0.02, V.pale, 4); b.box(-9.93, F + 1.72, 9.04, 0.05, 0.05, 0.5, V.oak, 'fblrtd') // a rake, stood exactly upright
  for (const z of [20.5, 9.2, 1.4, -5.2, -11.6, -18]) K.torch(b, -6.6, F + 2.35, z, -pi / 2); for (const z of [22.8, 13.5, 10.3, -16.8]) for (const e of both) ground(b, A.x + e * 1.55, F + 0.14, z)
}
function ground(b, x, y, z) { b.at(x, y, z, () => { b.lathe([[0.1, 0], [0.13, 0.06], [0.05, 0.1]], 6, V.bronze); b.lit(1.7, () => b.lathe([[0.04, 0.09], [0.06, 0.15], [0, 0.32]], 4, C.flame)) }); lamp(b, x, y + 0.35, z, 2.6, 0.7) }
const far = (b, x, y, z, h, r) => b.at(x, y + 0.4, z, () => b.lathe([[r * 0.7, 0], [r, h * 0.24], [r * 0.7, h * 0.62], [0, h - 0.4]], 5, [0x2f4f36, 0x355638, 0x3b5c3c]))
function tree(b, x, y, z, h, r, s, n = 7) { // a dark cypress, clipped smooth, in five tiers
  b.limb([x, y, z], [x, y + 0.7, z], 0.13, 0.12, 0x6e4630, 5, false); const g = [0x2c4a34, 0x38593a, 0x2f4f36, 0x426643, 0x355638]
  b.sway(0.03, () => b.at(x, y + 0.45, z, () => { const p = [[0.42, 0], [0.92, 0.07], [1, 0.24], [0.9, 0.46], [0.62, 0.7], [0.3, 0.88], [0, 1]].map(([q, v]) => [q * r, v * (h - 0.45)]); for (let j = 0; j < p.length - 1; j++) for (let i = 0; i < n; i++) b.lathe([[p[j][0], p[j][1], 0.94], p[j + 1]], 1, b.jit(g[(i * 2 + j * 3) % 5], 0.06), (i * tau) / n + s, ((i + 1) * tau) / n + s) }))
}

// ------------------------------------------------------------ the pool court, the labyrinth and the orchard
function courts(b) {
  const w = [-Q.x, Q.x, Q.z0, Q.z1], c = [-Q.col[0], Q.col[0], Q.col[1], Q.col[2]], e = 0.42, high = 3.32
  M.colonnade(b, w, c, { nx: Q.n[0], nz: Q.n[1], y: F, h: Q.order, r: 0.21, top: Q.top, frieze: INDIGO, back: V.cream, pitch: 1.6, row: 2.1 })
  slab(b, -Q.x, Q.x, Q.z0, Q.z1, F, 0xf1e4c4)
  // the second court's covered walk, on old tufa columns
  const Y = F + 3.0; slope(b, (u, s, h) => [lerp(6.35, -6.2, u), lerp(Y - 0.04, 4.35, s) + 0.06 + h, lerp(B.walk - 0.45, -8.75, s)], 12.6, 3.3, { pitch: 1.4, row: 1.7 }); b.box(0, F + 2.72, B.walk, 12.4, 0.3, 0.42, V.white, b.level ? 'fbrd' : 'b'); for (const [x, z] of mazeCols) b.at(x, F, z, () => M.column(b, 2.72, 0.25, { color: V.stone, sides: 8 }))
  slab(b, -B.x, B.x, B.z0, B.z1, F, 0xf0e2c0); slab(b, OR.x0, OR.x1, OR.z0, OR.z1, F, 0x93a860); maze(b); hipCanal(b)
  for (const [i, [x, z]] of olives.entries()) olive(b, x, z, i)
  if (!b.level) { for (const k of ['cypC', 'cypD']) b.box(things[k][0], F, things[k][1], 1.1, 0.82, 1.1, V.white, 'flrt'), far(b, things[k][0], F + 0.4, things[k][1], 7.4, 0.6); return }
  M.painted(b, side('b', Q.z1), -Q.x, Q.x, F, high, { ...blocks, holes: holes('b', Q.z1, -Q.x, Q.x) }); M.painted(b, side('f', Q.z0), -Q.x, Q.x, F, high, { ...blocks, holes: holes('f', Q.z0, -Q.x, Q.x) }); M.painted(b, side('r', -Q.x), ...span('r', Q.z0, Q.z1), F, high, { ...blocks, holes: holes('r', -Q.x, Q.z0, Q.z1) }); M.painted(b, side('l', Q.x), ...span('l', Q.z0, Q.z1), F, high, { ...blocks, holes: holes('l', Q.x, Q.z0, Q.z1) })
  M.wayFrame(b, gaps.pool, F, { faces: 'b', trim: V.white, wide: 0.28 }); M.wayFrame(b, gaps.walkC, F, { faces: 'f', trim: V.white, lining: null }); M.wayFrame(b, gaps.dine, F, { faces: 'b', trim: V.white }); for (const [x, z] of dineCols) b.at(x, F, z, () => M.column(b, gaps.dine.top, 0.2)); M.wayFrame(b, gaps.maze, F, { trim: V.white, thick: 0.6 }); M.wayFrame(b, gaps.walkB, F, { faces: 'f', trim: V.white, lining: null })
  for (const [a, d, f, g] of [[-5.9, 5.9, -7.9, -7.78], [-5.9, 5.9, 3.78, 3.9], [-5.9, -5.78, -7.78, 3.78], [5.78, 5.9, -7.78, 3.78]]) slab(b, a, d, f, g, F + 0.012, INDIGO)
  for (const k of ['tubC1', 'tubC2', 'tubC3', 'tubC4']) M.tub(b, things[k][0], F, things[k][1], { r: 0.26, h: 1.15, seed: things[k][0] + 1, pot: V.white }); for (const x of both) { K.torch(b, x * 2.6, F + 2.3, Q.z1, pi); K.torch(b, x * 2.2, F + 2.3, Q.z0, 0) } for (const x of both) ground(b, x * 2.5, F + 0.2, x > 0 ? -4.5 : 0.5)
  // the walls of the second court
  const wall = (s, at, a, d, h) => { const m = side(s, at), [u0, u1] = span(s, a, d); M.painted(b, m, u0, u1, F, h, { ...blocks, holes: holes(s, at, a, d) }) }
  wall('b', B.z1, -B.x, B.x, 2.95); { const m = side('r', -B.x), [u0, u1] = span('r', B.z0, B.z1); M.painted(b, m, u0, u1, F, 3.6, { ...blocks, holes: holes('r', -B.x, B.z0, B.z1) }); pane(b, m, u0, u1, F + 3.6, 4.4, 0, WHITE) }
  K.joists(b, (u, v, q) => [u, Y - 0.2 - q, v], -B.x, B.x, B.walk + 0.2, B.z1, { n: 9, deep: 0.16, wide: 0.16, color: V.wood, back: V.cream }); crown(b, 'b', B.z1, -B.x, B.x, F + 2.9); b.both(() => b.tri([6.25, Y - 0.05, B.walk - 0.2], [6.25, Y - 0.05, -8.8], [6.25, 4.3, -8.8], WHITE)); pane(b, side('b', B.walk - 0.21), -B.x, B.x, F + 2.8, F + 2.92, 0.012, INDIGO); b.box(0, Y - 0.12, B.walk - 0.43, 12.5, 0.16, 0.05, V.wood, 'fbd')
  for (const [s, at, a, d, h] of [['l', OR.x1, OR.z0, OR.z1, wOrchard], ['f', OR.z0, 6.6, OR.x1, wOrchard]]) { const m = side(s, at), [u0, u1] = span(s, a, d); K.skin(b, m, u0, u1, F, h, WHITE, { du: 4, dv: 3 }); pane(b, m, u0, u1, F, F + 0.8, 0.02, INDIGO) }
  shutDoor(b)
  for (const k of ['cypC', 'cypD']) { put(b, k, () => planter(b, 1.05, 0.42)); tree(b, things[k][0], F + 0.42, things[k][1], 7.4, 0.56, 3) } for (const k of ['benchM', 'benchN']) put(b, k, () => bench(b, 1.9), pi / 2)
  b.at(-5.7, F + 0.5, -9.7, () => { b.box(0, 0, 0, 0.4, 0.1, 0.4, INDIGO, 'fblrt') }); b.at(5.7, F + 0.5, -9.7, () => { b.box(0, 0, 0, 0.4, 0.1, 0.4, INDIGO, 'fblrt') })
  for (const k of ['hedgeA', 'hedgeB']) { const [x, z, p, q] = things[k]; M.hedge(b, x - p / 2, x + p / 2, z - q / 2, z + q / 2, F, 0.75, { bay: 1.5 }) }
  // the orchard: hives in a row, a child's swing
  put(b, 'hives', () => { b.box(0, 0, 0, 3.6, 0.35, 0.65, V.stone, 'fblrt'); for (let i = 0; i < 4; i++) b.at(-1.3 + i * 0.87, 0.35, 0, () => { b.lathe([[0.32, 0], [0.34, 0.2], [0.28, 0.45], [0.14, 0.62], [0, 0.66]], 9, [0xc99a4e, 0xdcb060, 0xc99a4e, 0xdcb060]); pane(b, K.faceTo(0, 0.335), -0.07, 0.07, 0.04, 0.12, 0.01, 0x3a2418) }) })
  { const [x, z] = things.swing; b.limb([10.7, F + 2.35, z], [13.5, F + 2.6, z], 0.075, 0.05, 0x7e6248, 5); for (const e of both) rope(b, [x, F + 2.5, z + e * 0.3], [x, F + 0.62, z + e * 0.3], 0, 0.018); b.box(x, F + 0.56, z, 0.28, 0.06, 0.72, INDIGO, 'fblrtd') }
  b.at(9.35, F, -23.4, () => M.ladder(b, 2.2, 0.9), -pi / 2)
}
function hipCanal(b) { // a mirror: still water nearly up to the rim, almost black
  const [x0, x1, z0, z1] = Q.pool, y = F + 0.2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = 0.32
  for (const z of [z0 - r / 2, z1 + r / 2]) b.box(cx, F, z, x1 - x0 + 2 * r, 0.2, r, V.white, 'fblrt'); for (const x of [x0 - r / 2, x1 + r / 2]) b.box(x, F, cz, r, 0.2, z1 - z0, V.white, 'lrt')
  b.lit(0.25, () => { slab(b, x0, x1, z0, z1, y - 0.03, 0x1f4a6e); if (b.level) for (const [u, l] of [[-1.5, 1.2], [-0.9, 0.7], [1.2, 1.5]]) b.quad([u - 0.05, y - 0.02, cz + l], [u + 0.05, y - 0.02, cz + l * 0.8], [u + 0.05, y - 0.02, cz - l], [u - 0.05, y - 0.02, cz - l * 0.8], 0x6fa0bc) })
}
// One path without a fork: it goes once round each ring, turns at the bar, and comes back round the next.
function maze(b) {
  const [cx, cz] = B.mid, n = B.rings, s = B.half / n, t = 0.075, y = F + 0.014, ink = b.level ? INDIGO : 0x4a5688, q = (a, c, e, f) => slab(b, cx + a, cx + c, cz + e, cz + f, y, ink)
  slab(b, cx - B.half - 0.35, cx + B.half + 0.35, cz - B.half - 0.35, cz + B.half + 0.35, F + 0.007, 0xfaf0da)
  for (let k = 0; k < n; k++) { const r = B.half - k * s; if (!b.level && k % 2) continue; q(-r - t, r + t, -r - t, -r + t); q(-r - t, -r + t, -r + t, r - t); q(r - t, r + t, -r + t, r - t); const [g0, g1] = k % 2 ? [-s + t, -t] : [t, s - t]; q(-r - t, g0, r - t, r + t); q(g1, r + t, r - t, r + t) }
  q(-t, t, s, B.half); if (!b.level) return
  b.at(cx, F + 0.02, cz, () => { b.lathe([[s * 0.8, 0], [0, 0]], 10, INDIGO); for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, p = (g, r) => [sin(g) * r, 0.006, cos(g) * r]; b.tri(p(a - 0.3, 0.16), p(a + 0.3, 0.16), p(a, 0.4), 0xfaf0da) } })
}
function olive(b, x, z, i) {
  const h = 3.1 + 0.3 * fleck(i, 2), y = F; b.limb([x, y, z], [x + 0.12, y + 1.2, z + 0.06], 0.2, 0.15, 0x8a6e54, b.level ? 6 : 3, false)
  if (!b.level) return M.clump(b, x, y + h * 0.75, z, 1.45, 1.1, { tones: OLIVE, seed: i })
  for (const [u, w] of [[0.6, 0.3], [-0.5, 0.4], [0.05, -0.6]]) b.limb([x + 0.12, y + 1.1, z + 0.06], [x + u, y + 2.1, z + w], 0.1, 0.06, 0x7e6248, 4, false)
  b.sway(0.04, () => { for (const [u, v, w, r] of [[0.65, 2.4, 0.3, 0.85], [-0.6, 2.5, 0.45, 0.85], [0.05, 2.45, -0.65, 0.9], [0.05, 3.05, 0.05, 0.8]]) M.clump(b, x + u, y + v, z + w, r, 0.62, { tones: OLIVE, seed: i + u * 7, n: 6 }) })
}
function shutDoor(b) { // two leaves of black oak and bronze, two locks, a cord with a seal; and somebody brings flowers
  const m = side('f', T.z1), w = 1.05, h = 3.3
  b.box(0, F, T.z1 + 0.2, 4.4, 0.012, 0.4, V.stone, 't'); for (const e of both) { b.box(e * (w + 0.24), F, T.z1 + 0.13, 0.48, h, 0.26, V.white, 'flr'); b.box(e * (w + 0.06), F, T.z1 + 0.28, 0.12, h, 0.06, INDIGO, 'flr'); b.at(e * (w + 0.3), F + h + 0.24, T.z1 + 0.2, () => b.box(0, 0, 0, 0.26, 0.42, 0.34, V.white, 'flrd')) }
  b.box(0, F + h, T.z1 + 0.15, 2 * w + 1.1, 0.4, 0.3, V.white, 'flrd'); pane(b, m, -w - 0.4, w + 0.4, F + h + 0.1, F + h + 0.3, 0.31, INDIGO); b.box(0, F + h + 0.62, T.z1 + 0.28, 2 * w + 1.6, 0.16, 0.56, V.white, 'flrtd')
  b.at(0, F, T.z1 + 0.09, () => M.leaves(b, 2 * w, h, { open: 0, color: 0x3a241c })); pane(b, m, -w, w, F, F + h, 0.1, 0x1a1210)
  for (const e of both) for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) if (j % 3 !== 1) b.at(e * (0.16 + i * 0.24), F + 0.3 + j * 0.45, T.z1 + 0.15, () => b.lathe([[0.045, 0], [0, 0.05]], 5, j % 3 ? GOLD : 0xb98238), 0, 1, pi / 2)
  for (const v of [1.15, 1.75]) { b.box(0.2, F + v, T.z1 + 0.2, 0.3, 0.36, 0.06, V.bronze, 'flrtd'); pane(b, K.faceTo(0.2, T.z1 + 0.24), -0.03, 0.03, F + v + 0.09, F + v + 0.25, 0, 0x1a1210) } b.at(-0.34, F + 1.5, T.z1 + 0.2, () => { b.blob(0, 0.06, 0, 0.08, 0.08, 0.06, GOLD, 6); for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, c = ((i + 1) * tau) / 8; b.limb([sin(a) * 0.13, -0.1 + cos(a) * 0.13, 0.05], [sin(c) * 0.13, -0.1 + cos(c) * 0.13, 0.05], 0.022, 0.022, GOLD, 4, false) } })
  rope(b, [-0.5, F + 2.4, T.z1 + 0.22], [0.5, F + 2.4, T.z1 + 0.22], 0.12, 0.022, 0xf0e2b4); for (const e of both) b.at(e * 0.5, F + 2.4, T.z1 + 0.15, () => b.lathe([[0.075, 0], [0.065, 0.07], [0, 0.11]], 7, GOLD), 0, 1, pi / 2); b.at(0, F + 2.27, T.z1 + 0.21, () => b.lathe([[0.12, 0], [0.105, 0.05], [0, 0.05]], 9, 0xc03a24), 0, 1, pi / 2)
  for (const k of ['lampT1', 'lampT2']) { put(b, k, () => K.lampStand(b, 1.8)); lamp(b, things[k][0], F + 2.1, things[k][1] + 0.1, 4, 0.9) }
  put(b, 'gifts', () => { b.lathe([[0.16, 0], [0.2, 0.24], [0.13, 0.32], [0.16, 0.36], [0, 0.32]], 8, INDIGO); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + 0.02 * i; M.flower(b, sin(a) * r, 0.42 + 0.06 * (i % 3), cos(a) * r, 0.085, i % 4 ? 0xfaf4e4 : 0x5a5fae) } b.at(-0.28, 0, 0.2, () => { b.lathe([[0.1, 0], [0.2, 0.04], [0, 0.03]], 8, PLATE); b.blob(0, 0.08, 0, 0.1, 0.06, 0.08, 0xd99145, 6) }) }); lamp(b, 0, F + 2.4, T.z1 + 1.4, 3, 0)
}

// ------------------------------------------------------------ the passage, the hall of the bull, the reception room
const BRONZE = 0x9a6c34, VERD = 0x5a7a5e
function bull(b) { // 2.5 long, looking to +x: neck low, horns forward, cast by people who knew bulls. Its back is worn bright by hands.
  const c = BRONZE, hi = 0xc88f44, dk = 0x6e4e28
  b.blob(-0.12, 1.02, 0, 0.72, 0.37, 0.31, c, 10); b.blob(-0.66, 1.04, 0, 0.34, 0.37, 0.3, c, 9); b.blob(0.44, 1.08, 0, 0.42, 0.48, 0.35, c, 10); b.blob(0.42, 1.42, 0, 0.34, 0.25, 0.23, hi, 9); b.blob(-0.2, 1.3, 0, 0.6, 0.11, 0.2, hi, 8)
  b.limb([0.52, 1.24, 0], [1.0, 1.2, 0], 0.37, 0.23, c, 9, false); b.limb([0.6, 0.96, 0], [0.98, 0.98, 0], 0.18, 0.1, dk, 6, false); b.limb([0.94, 1.27, 0], [1.34, 0.94, 0], 0.22, 0.12, c, 8); b.blob(1.36, 0.92, 0, 0.13, 0.12, 0.13, hi, 7); b.blob(1.02, 1.4, 0, 0.15, 0.1, 0.17, dk, 7)
  for (const e of both) {
    const h = [[1.04, 1.42, 0.13], [1.06, 1.5, 0.42], [1.24, 1.62, 0.56], [1.46, 1.84, 0.5]]; for (let i = 0; i < 3; i++) b.limb([h[i][0], h[i][1], e * h[i][2]], [h[i + 1][0], h[i + 1][1], e * h[i + 1][2]], 0.085 - i * 0.024, 0.062 - i * 0.022, i === 2 ? 0xf0dcae : GOLD, 6, false)
    b.at(1.0, 1.32, e * 0.2, () => b.both(() => b.tri([0, 0.06, 0], [0, -0.06, 0], [-0.08, -0.04, e * 0.26], c))); b.blob(1.15, 1.2, e * 0.16, 0.035, 0.04, 0.025, 0xf0dcae, 5); b.blob(1.44, 0.93, e * 0.06, 0.022, 0.026, 0.02, dk, 4)
    const leg = (p, q, r, w) => { b.limb([p[0], p[1], e * w], [q[0], q[1], e * w], 0.17, 0.095, c, 7, false); b.limb([q[0], q[1], e * w], [r[0], 0.1, e * w], 0.09, 0.07, dk, 6, false); b.box(r[0] + 0.03, 0, e * w, 0.21, 0.12, 0.17, dk, 'fblrt') }
    const f = e > 0 ? 0.14 : -0.04; leg([0.5, 0.86], [0.56 + f, 0.45], [0.5 + f * 1.3], 0.18); leg([-0.72, 0.92], [-0.84 - f * 0.4, 0.48], [-0.74 - f], 0.18)
  }
  b.limb([-0.98, 1.22, 0], [-1.1, 0.85, 0.05], 0.045, 0.035, dk, 5, false); b.limb([-1.1, 0.85, 0.05], [-1.06, 0.45, 0.08], 0.035, 0.03, dk, 5, false); b.blob(-1.06, 0.38, 0.08, 0.06, 0.13, 0.06, dk, 5)
}
// A long northern shield, white, with a wooden spine and a bronze boss, h high on a wall map. mark: which old device is on it.
function shield(b, map, u, v, h = 2.0, mark = 0, n = 12) {
  const w = h * 0.27, ring = (k, o) => range(n).map((i) => { const a = (i * tau) / n + tau / (2 * n), x = cos(a), y = sin(a); return map(u + Math.sign(x) * abs(x) ** 0.75 * w * k, v + Math.sign(y) * abs(y) ** 0.8 * (h / 2) * k, o) }), O1 = ring(1.05, 0.05), I = ring(0.93, 0.1), J = ring(0.3, 0.17), m = map(u, v, 0.19)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.quad(O1[i], O1[j], I[j], I[i], 0x5a3a26); b.quad(I[i], I[j], J[j], J[i], i % 2 ? 0xfdf8ea : 0xf2e8d2); b.tri(J[i], J[j], m, 0xf6ecd6) }
  K.on(b, map, u, v, 0.15, () => { b.box(0, -h * 0.36, 0.03, 0.07, h * 0.72, 0.07, 0x8a5a36, 'flrtd'); b.at(0, 0, 0.05, () => b.lathe([[0.17, 0], [0.14, 0.08], [0, 0.15]], n < 12 ? 6 : 8, [0x8a6a34, GOLD]), 0, 1, pi / 2) })
  if (mark) for (const e of both) { // a whorl of three arms, never a letter
    const cu = u + e * 0.27, cv = v + e * h * 0.22 * (mark === 1 ? 1 : -1), q = (k, t, o) => { const a = (k * tau) / 3 + t * 1.9, d = 0.02 + 0.125 * t; return map(cu + cos(a) * d - sin(a) * o, cv + sin(a) * d + cos(a) * o, 0.16) }
    b.both(() => { for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) { const t = i / 3, c = (i + 1) / 3, w = [0.032, 0.03, 0.022, 0.004]; b.quad(q(k, t, -w[i]), q(k, t, w[i]), q(k, c, w[i + 1]), q(k, c, -w[i + 1]), INDIGO) } })
  }
}
// A horseman's helmet with the jaws of a beast and a high crest of feathers, on a pole. kind: 0 wolf, 1 boar, 2 bird
function helm(b, h, kind) {
  b.box(0, 0, 0, 0.4, 0.1, 0.4, V.oak, 'fblrt'); b.limb([0, 0.1, 0], [0, h, 0], 0.035, 0.03, V.oak, 5, false); const c = [0x8a8478, BRONZE, 0x6e7a7a][kind], y = h
  b.at(0, y - 0.08, 0, () => b.lathe([[0.2, 0], [0.21, 0.12], [0.16, 0.27], [0, 0.34]], 8, [c, dim(c, 1.15), c])); for (const e of both) b.box(e * 0.18, y - 0.26, 0.02, 0.04, 0.22, 0.14, c, 'fblrd')
  if (kind === 2) { b.limb([0, y + 0.12, 0.14], [0, y - 0.02, 0.44], 0.08, 0.02, GOLD, 5); } else { b.limb([0, y + 0.14, 0.1], [0, y + 0.1, 0.38], 0.11, 0.07, c, 6); b.limb([0, y + 0.0, 0.14], [0, y - 0.04, 0.32], 0.07, 0.05, dim(c, 0.7), 5); for (const e of both) b.limb([e * 0.05, y + 0.03, 0.34], [e * 0.06, y + (kind ? 0.14 : -0.06), 0.38], 0.018, 0.004, 0xf6ead0, 4, false) }
  for (const e of both) { b.blob(e * 0.09, y + 0.17, 0.2, 0.03, 0.03, 0.03, 0xf0c24a, 4); if (kind < 2) b.at(e * 0.1, y + 0.2, 0.02, () => b.lathe([[0.05, 0], [0, 0.14]], 4, c)) }
  b.both(() => { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.24, s = 0.62 - 0.07 * abs(i - 2), q = (t, o) => [sin(a) * s * t + cos(a) * o, y + 0.24 + cos(a) * s * t, -0.04 - 0.05 * t]; b.quad(q(0, -0.02), q(0, 0.02), q(0.75, 0.055), q(0.75, -0.055), i % 2 ? 0xa8321f : 0xb93a24); b.tri(q(0.75, -0.055), q(0.75, 0.055), q(1, 0), i % 2 ? 0xa8321f : 0xb93a24) } })
}
function warHorn(b, k) { // a tall trumpet with a boar's head
  b.box(0, 0, 0, 0.42, 0.3, 0.38, V.oak, 'fblrt'); b.limb([0, 0.3, 0], [0, 2.55, 0], 0.035, 0.055, GOLD, 7, false); for (const v of [0.9, 1.5, 2.1]) b.at(0, v, 0, () => b.lathe([[0.07, 0], [0.07, 0.06]], 7, BRONZE)); b.limb([0, 2.5, 0], [0, 2.86, 0.14], 0.055, 0.1, GOLD, 7, false)
  b.limb([0, 2.86, 0.1], [0, 2.9, 0.52], 0.14, 0.09, BRONZE, 7); b.limb([0, 2.76, 0.14], [0, 2.68, 0.46], 0.09, 0.055, 0xa8321f, 6); for (const e of both) { b.blob(e * 0.1, 2.99, 0.22, 0.035, 0.035, 0.03, 0xf6ead0, 5); b.both(() => b.tri([e * 0.09, 2.98, 0.1], [e * 0.13, 2.92, 0.04], [e * 0.24, 3.2, -0.04], GOLD)) } b.both(() => { for (let i = 0; i < 4; i++) b.tri([0, 2.98 - i * 0.07, 0.06 - i * 0.05], [0, 2.92 - i * 0.09, -0.02 - i * 0.03], [0, 3.16 - i * 0.12, -0.14 - i * 0.04], GOLD) })
}
function hall(b) {
  const top = H.top - F, room = [-H.x, H.x, H.z0, H.z1], face = { f: H.z0, b: H.z1, r: -H.x, l: H.x }
  // the passage
  slab(b, -WA.x, WA.x, WA.z0, O.z, F, 0xf6ead0); for (const x of [-1.25, 1.17]) slab(b, x, x + 0.08, WA.z0, 24.9, F + 0.01, INDIGO); for (const s of ['r', 'l']) M.painted(b, side(s, s === 'r' ? -WA.x : WA.x), ...span(s, WA.z0, WA.z1), F, WA.top - F, blocks); pane(b, (u, v) => [u, WA.top, v], -WA.x, WA.x, WA.z0, WA.z1, 0, V.wood); M.painted(b, side('b', WA.z1), -WA.x, WA.x, F, WA.top - F, { style: 'work', foot: INDIGO, field: WHITE, holes: holes('b', WA.z1, -WA.x, WA.x) })
  b.at(0, F, 24.98, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 1.52, color: 0x3a241c }))
  // the hall: great blocks of white stucco, one dark foot, the oldest fashion in the house
  M.room(b, room, F, top, { gaps: [...L, { on: 'z', at: H.z1, c: 0, w: 2 * WA.x, top: WA.top - F }], ceiling: false, walls: blocks, floor: 0xf8eed6 }); roomCrown(b, room, H.top); M.hallCeiling(b, room, H.open, H.top, { back: 0x8a5a38, beam: 0x6d3c24 }); M.pool(b, H.pool, F, { line: INDIGO, water: WATER })
  for (const [s, at, a, c] of [['f', H.open[3], H.open[0], H.open[1]], ['b', H.open[2], H.open[0], H.open[1]], ['r', H.open[1], H.open[2], H.open[3]], ['l', H.open[0], H.open[2], H.open[3]]]) { const m = side(s, at); pane(b, (u, v, h) => m(-u, v, -h), ...span(s, a, c).map((q) => -q).reverse(), H.top - 0.02, 6.72, 0, V.white) }
  { const [x0, x1, z0, z1] = room; for (const [o, t] of [[0.42, 0.2], [0.76, 0.06]]) for (const [a, c, e, f] of [[x0 + o, x1 - o, z0 + o, z0 + o + t], [x0 + o, x1 - o, z1 - o - t, z1 - o], [x0 + o, x0 + o + t, z0 + o + t, z1 - o - t], [x1 - o - t, x1 - o, z0 + o + t, z1 - o - t]]) slab(b, a, c, e, f, F + 0.01, INDIGO) }
  // spoils of the Cimbri: white shields in a row under the beams, helmets, war trumpets, and the bull they swore by
  { const v0 = 3.72, v1 = 5.8, f = (s, l) => { for (const [a, c, v] of l) { const [u0, u1] = span(s, a, c); pane(b, side(s, face[s]), u0, u1, v, v1, 0.035, INDIGO); pane(b, side(s, face[s]), u0, u1, v - 0.1, v, 0.05, V.white) } }; f('r', [[H.z0, H.z1, v0]]); f('l', [[H.z0, H.z1, v0]]); f('f', [[-H.x, -3.05, v0], [-3.05, 3.05, 4.5], [3.05, H.x, v0]]); f('b', [[-H.x, -1.6, v0], [-1.6, 1.6, 4.75], [1.6, H.x, v0]]) } // one dark band for the white shields to hang on
  for (const s of ['r', 'l']) { const m = side(s, face[s]), n = 7; bar(b, m, ...[span(s, H.z0 + 0.8, H.z1 - 0.8)].flatMap(([p, q]) => [p, 5.72, q, 5.72]), 0.1, 0.08, 0x6d3c24); for (let i = 0; i < n; i++) { const z = lerp(H.z0 + 1.3, H.z1 - 1.3, i / (n - 1)); shield(b, m, span(s, z, z)[0], 4.72, 1.95, i % 3) } }
  for (const x of [-4.9, -3.8, 3.8, 4.9]) shield(b, side('f', H.z0), x, 4.95, 1.75, x > 0 ? 1 : 2); for (const x of [-4.7, -3.3, 3.3, 4.7]) shield(b, side('b', H.z1), x, 4.72, 1.95, 1)
  put(b, 'bull', () => { b.box(0, 0, 0, 2.7, 0.16, 1.15, V.stone, 'fblrt'); b.box(0, 0.16, 0, 2.5, 0.72, 0.95, INDIGO, 'fblr'); b.box(0, 0.88, 0, 2.66, 0.12, 1.1, V.white, 'fblrtd'); for (const e of [0, pi]) b.at(0, 0, 0, () => K.framed(b, K.faceTo(0, 0.475), -1.1, 1.1, 0.26, 0.78, V.cream, NIGHT, { t: 0.05, h: 0.01 }), e); b.at(-0.12, 1.0, 0, () => bull(b), 0, 1.02) })
  for (const [k, l] of [['helmsL', [0, 1, 2]], ['helmsR', [1, 2, 0, 1]]]) { const [x, z, , d] = things[k]; l.forEach((q, i) => b.at(x, F, z - d / 2 + ((i + 0.5) * d) / l.length, () => helm(b, 1.4 + 0.14 * (i % 2), q), x < 0 ? pi / 2 : -pi / 2, 1.3)) }
  for (const k of ['carnL', 'carnR']) put(b, k, () => warHorn(b))
  put(b, 'abc', () => { M.stool(b, { seat: INDIGO, h: 0.4 }); b.at(0, 0.48, 0, () => { b.box(0, 0, 0, 0.44, 0.03, 0.34, V.pale, 'fblrt'); slab(b, -0.19, 0.19, -0.14, 0.14, 0.034, V.black); K.flatLetters(b, (u, v, h) => [u, 0.036 + h, -v], 'ABC', 0, -0.06, 0.13, 0.32, { color: 0xf0d9a0, h: 0.003 }) }) }, pi / 2) // a child's first letters, in a house without a child
  for (const k of ['lampH1', 'lampH2', 'lampH3', 'lampH4']) { put(b, k, () => K.lampStand(b, 1.95)); lamp(b, things[k][0], F + 2.3, things[k][1] + 0.05, 3.4, 0.8) } lamp(b, 0, F + 1.6, 16.1, 2.4, 0); for (const e of both) lamp(b, e * 3.4, F + 3.6, 16, 3, 0); lamp(b, 0, F + 2.6, 23.6, 2.6, 0)
  M.wayFrame(b, gaps.back, F, { trim: V.white, wide: 0.32 }); M.wayFrame(b, gaps.walkH, F, { faces: 'f', trim: V.white, lining: null }); for (const k of ['chamberH', 'kitchenH']) M.wayFrame(b, gaps[k], F, { faces: 'b', trim: V.white }); for (const [s, z] of [['l', 18.05], ['r', 20.4]]) M.blindDoor(b, side(s, face[s]), span(s, z, z)[0], F, 1.0, 2.3, { cloth: INDIGO, trim: V.white })
  // the reception room: two chairs, and the ancestors' cupboards, locked
  const r = [-R.x, R.x, R.z0, R.z1]; M.room(b, r, F, R.top - F, { gaps: L, walls: deep, floor: 0xf6ead0, beams: 'x', back: V.cream }); roomCrown(b, r, R.top, NIGHT); M.wayFrame(b, gaps.pool, F, { faces: 'f', trim: V.white, lining: null })
  for (const [q, c] of [[1.3, INDIGO], [1.16, 0xf6ead0], [0.95, INDIGO], [0.8, GOLD], [0.6, 0xf6ead0]].entries()) b.at(0, F + 0.01 + q * 0.004, 6.6, () => b.lathe([[c[0], 0], [0, 0]], 8, c[1], 0, tau, pi / 8))
  for (const [k, e] of [['masksL', 1], ['masksR', -1]]) put(b, k, () => { b.box(0, 0, 0, 2.6, 0.95, 0.5, V.oak, 'flrt'); for (let i = 0; i < 3; i++) b.at(-0.85 + i * 0.85, 0.95, 0, () => { b.box(0, 0, -0.03, 0.72, 0.95, 0.4, V.wood, 'flrt'); for (const g of both) b.box(g * 0.17, 0.07, 0.175, 0.31, 0.8, 0.03, 0x5a2f1e, 'f'); b.box(0, 0.4, 0.2, 0.1, 0.12, 0.04, GOLD, 'flrtd'); b.tri([-0.42, 0.95, 0.2], [0.42, 0.95, 0.2], [0, 1.2, 0.2], WHITE); pane(b, K.faceTo(0, 0.255), -0.22, 0.22, -0.2, -0.08, 0.0, WHITE) }) }, e * pi / 2)
  K.torch(b, -5.0, F + 2.6, H.z1, pi); K.torch(b, 5.0, F + 2.6, H.z1, pi); lamp(b, 0, F + 2.8, 6.6, 3.2, 0)
}

// ------------------------------------------------------------ the room kept ready: every clue is here, and no two agree
const letter = (b, x, z, y, seal, a = 0) => b.at(x, y, z, () => M.sheet(b, (u, v, o) => [u, 0.012 + o, -v], 0, 0.2, 0.3, 0.42, { lines: 5, o: 0, seal }), a)
function chamber(b) {
  const r = [S.x0, S.x1, S.z0, S.z1], m = { r: side('r', S.x0), l: side('l', S.x1), f: side('f', S.z0), b: side('b', S.z1) }
  M.room(b, r, F, S.top - F, { gaps: L, walls: { ...blocks, seed: 4 }, floor: 0xf4e6c8, dots: INDIGO, beams: 'x', back: V.cream, beam: 0x6d3c24 }); roomCrown(b, r, S.top); M.wayFrame(b, gaps.chamberH, F, { faces: 'f', lining: null, trim: V.white }); M.wayFrame(b, gaps.chamberD, F, { faces: 'f', lining: null, trim: V.white })
  { const [x0, x1, z0, z1] = [9.3, 13.1, 6.7, 9.7]; slab(b, x0, x1, z0, z1, F + 0.014, INDIGO); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) { const x = lerp(x0 + 0.75, x1 - 0.75, i / 6), z = lerp(z0 + 0.75, z1 - 0.75, j / 4), t = 0.13; b.quad([x - t, F + 0.019, z], [x, F + 0.019, z + t], [x + t, F + 0.019, z], [x, F + 0.019, z - t], 0xf6ead0) } }
  for (const [o, t, c] of [[0.14, 0.08, 0xf6ead0], [0.34, 0.04, 0xf6ead0]]) for (const [a, d, e, f] of [[9.3 + o, 13.1 - o, 6.7 + o, 6.7 + o + t], [9.3 + o, 13.1 - o, 9.7 - o - t, 9.7 - o], [9.3 + o, 9.3 + o + t, 6.7 + o, 9.7 - o], [13.1 - o - t, 13.1 - o, 6.7 + o, 9.7 - o]]) slab(b, a, d, e, f, F + 0.019, c)
  put(b, 'bed', () => { // made up, never slept in; on it the tunic of a senator, folded with a ruler
    M.couch(b, 2.3, { wide: 1.1, cloth: WHITE, stripe: INDIGO, head: 1, cushions: 0, frame: V.oak }); b.at(0.82, 0.72, 0, () => b.blob(0, 0, 0, 0.2, 0.11, 0.42, V.white, 7)); b.at(-0.25, 0.63, 0, () => { b.box(0, 0, 0, 1.15, 0.05, 0.72, 0xfdf6e6, 'fblrt'); for (const e of both) b.box(-0.02, 0.0, e * 0.52, 0.34, 0.04, 0.34, 0xfdf6e6, 'fblrt'); slab(b, -0.575, 0.575, -0.09, 0.09, 0.056, PURPLE) })
  })
  b.at(14.6, F, 9.1, () => { for (const [i, [l, c]] of [[0.3, 0x5a2a20], [0.24, 0xb06a3a], [0.15, INDIGO]].entries()) for (const e of both) b.box(-0.55 + i * 0.5 + e * 0.07, 0, 0, 0.1, 0.05, l, c, 'fblrt') }) // shoes for a man, a woman and a child
  put(b, 'press', () => { const h = 2.3; b.box(0, 0, 0, 2.6, h, 0.55, V.oak, 'flr'); b.box(0, h, 0, 2.76, 0.12, 0.66, V.wood, 'flrtd'); for (let i = 0; i < 4; i++) { const x = -0.96 + i * 0.64; b.box(x, 0.16, 0.29, 0.58, h - 0.3, 0.04, 0x7a4630, 'flrt'); for (const [v, k] of [[0.28, 0.8], [1.24, 0.72]]) b.box(x, v, 0.315, 0.4, k, 0.02, 0x8f5a3c, 'f') } for (const e of both) b.at(e * 0.32, 1.15, 0.33, () => b.lathe([[0.05, 0], [0, 0.05]], 6, GOLD), 0, 1, pi / 2); b.at(-0.7, h + 0.12, 0, () => jug(b, V.bronze)); b.at(0.7, h + 0.12, 0, () => M.bookBox(b, 0.2, 0.36, { open: false })) }, pi)
  put(b, 'desk', () => { const t = 0.92; M.table(b, 2.4, 0.8, t, { legs: 'stone', top: V.white }); letter(b, -0.75, 0.02, t, 0xa8321f, 0.08); letter(b, -0.25, 0.02, t, 0x2f6a3c, -0.06); letter(b, 0.2, 0.02, t, INDIGO, 0.04); b.at(0.62, t, -0.05, () => M.inkwell(b)); b.at(1.0, t, 0.05, () => { b.lathe([[0.13, 0], [0.17, 0.03], [0, 0.02]], 8, GOLD); for (let i = 0; i < 3; i++) b.at(-0.06 + i * 0.06, 0.04, 0, () => { b.lathe([[0.024, 0], [0.024, 0.012]], 7, GOLD); b.blob(0, 0.035, 0, 0.016, 0.014, 0.014, [0xa8321f, 0x2f6a3c, INDIGO][i], 5) }) }) }) // three letters, three seals; three rings in one dish
  put(b, 'chair', () => M.chair(b, { seat: INDIGO }), pi); put(b, 'chestM', () => { M.chest(b, 1.4, 0.7, 0.7, { wood: 0x5a3020 }); b.at(0, 0.36, 0.37, () => { pane(b, K.faceTo(0, 0), -0.34, 0.34, -0.12, 0.12, 0.02, 0xc9a070); for (let i = 0; i < 7; i++) pane(b, K.faceTo(0, 0), -0.28 + i * 0.085, -0.25 + i * 0.085, -0.06, 0.05 + 0.03 * fleck(i, 1), 0.024, 0xa67c50) }) }, pi / 2) // the name on the chest, planed off
  put(b, 'toilet', () => { M.table(b, 1.5, 0.65, 0.86, { top: V.white, legs: V.bronze }); b.at(-0.35, 0.86, 0, () => { b.lathe([[0.12, 0], [0.03, 0.06], [0.03, 0.22]], 7, GOLD); b.at(0, 0.42, 0.02, () => { b.lathe([[0.23, 0], [0.23, 0.03], [0, 0.03]], 12, [GOLD, 0xdfe6e6]); b.at(0, 0, 0, () => b.lathe([[0, 0], [0.23, 0]], 12, GOLD)) }, 0, 1, pi / 2 - 0.12) }); b.at(0.2, 0.86, 0.05, () => { b.lathe([[0.04, 0], [0.08, 0.1], [0.025, 0.2], [0.05, 0.25], [0, 0.25]], 7, INDIGO) }); b.at(0.45, 0.86, -0.05, () => { b.lathe([[0.13, 0], [0.13, 0.12], [0, 0.15]], 9, 0xf6ead0); for (let i = 0; i < 6; i++) b.blob(-0.16 + 0.03 * i, 0.02, 0.17 + 0.025 * sin(i * 2), 0.018, 0.018, 0.018, 0xfdf6ea, 4) }) }, pi)
  put(b, 'horse', () => { b.box(0, 0.09, 0, 0.24, 0.05, 0.6, V.pale, 'fblrtd'); for (const e of both) for (const f of both) b.at(e * 0.13, 0.09, f * 0.22, () => b.lathe([[0.09, 0], [0.09, 0.03], [0, 0.03]], 8, INDIGO), 0, 1, 0, -e * pi / 2); b.blob(0, 0.36, 0, 0.09, 0.1, 0.21, WHITE, 7); for (const e of both) for (const f of both) b.limb([e * 0.05, 0.32, f * 0.13], [e * 0.06, 0.13, f * 0.16], 0.03, 0.022, WHITE, 4, false); b.limb([0, 0.4, 0.15], [0, 0.58, 0.26], 0.06, 0.045, WHITE, 5, false); b.limb([0, 0.6, 0.23], [0, 0.53, 0.38], 0.05, 0.03, WHITE, 5); b.both(() => b.tri([0, 0.68, 0.24], [0, 0.42, 0.06], [0, 0.6, 0.1], INDIGO)); b.limb([0, 0.42, -0.2], [0, 0.25, -0.29], 0.025, 0.012, INDIGO, 4) }, 2.4)
  { const q = m.l, u = 5.0, y = F + 2.15; bar(b, q, u - 0.7, y, u + 0.7, y, 0.07, 0.07, V.oak); b.both(() => { for (let i = 0; i < 4; i++) b.quad(q(u - 0.55 + i * 0.16, F + 0.85, 0.1 + 0.05 * (i % 2)), q(u - 0.39 + i * 0.16, F + 0.85, 0.1 + 0.05 * ((i + 1) % 2)), q(u - 0.3 + i * 0.06, y, 0.1), q(u - 0.36 + i * 0.06, y, 0.1), i % 2 ? 0x8a2a20 : 0xa8321f) }); for (let i = 0; i < 5; i++) { const v = y - i * 0.2; b.quad(q(u + 0.3, v - 0.2, 0.08), q(u + 0.42, v - 0.2, 0.08), q(u + 0.42, v, 0.08), q(u + 0.3, v, 0.08), 0x4a2a1e); pane(b, q, u + 0.32, u + 0.4, v - 0.16, v - 0.05, 0.09, PLATE) } } // a soldier's red cloak and plated belt
  // a game stopped half way, two seats, two cups; and over the bed a portrait hung with its face to the wall
  put(b, 'game', () => {
    M.roundTable(b, 0.52, 0.7, { top: V.white }); b.at(0, 0.7, 0, () => { b.box(0, 0, 0, 0.56, 0.05, 0.56, V.oak, 'fblrt'); for (let i = 0; i < 36; i++) if ((i + ((i / 6) | 0)) % 2) slab(b, -0.25 + (i % 6) * 0.083, -0.167 + (i % 6) * 0.083, -0.25 + ((i / 6) | 0) * 0.083, -0.167 + ((i / 6) | 0) * 0.083, 0.053, 0xf6ead0); for (let i = 0; i < 11; i++) b.at(-0.21 + 0.083 * ((i * 5) % 6), 0.05, -0.21 + 0.083 * ((i * 7 + (i >> 2)) % 6), () => b.lathe([[0.034, 0], [0.03, 0.04], [0, 0.045]], 6, i % 2 ? INDIGO : 0xfdf6ea)); b.at(0.38, 0, 0.16, () => cup(b, 0x6a1420)); b.at(-0.38, 0, -0.14, () => cup(b)) })
  }, 0.3)
  put(b, 'stoolA', () => M.stool(b, { seat: INDIGO }), 1.3); put(b, 'stoolB', () => { M.stool(b, { seat: WHITE }); b.box(0.02, 0.53, 0, 0.44, 0.07, 0.34, 0xb8743c, 'fblrt', 0.3) }, 1.1)
  { const q = m.l, u = 8.5, v0 = F + 1.75, v1 = F + 3.15, w = 0.52; rope(b, q(u - 0.3, v1, 0.06), q(u, v1 + 0.32, 0.05), 0, 0.015); rope(b, q(u, v1 + 0.32, 0.05), q(u + 0.3, v1, 0.06), 0, 0.015); K.on(b, q, u, v0, 0, () => { b.box(0, 0, 0.06, 2 * w, v1 - v0, 0.1, 0xa87a4e, 'fblrtd'); for (const e of both) b.box(e * (w - 0.05), 0, 0.12, 0.12, v1 - v0, 0.05, V.oak, 'flrtd'); for (const v of [0, 0.64, v1 - v0 - 0.12]) b.box(0, v, 0.125, 2 * w, 0.12, 0.05, V.oak, 'flrtd') }) }
  put(b, 'lampS', () => K.lampStand(b, 1.95)); lamp(b, things.lampS[0] - 0.2, F + 2.3, things.lampS[1], 4.4, 0.8); K.torch(b, S.x0, F + 2.3, 8.4, pi / 2); lamp(b, 11, F + 2.6, 8, 3.6, 0); lamp(b, 9.6, F + 1.8, 4.4, 2, 0)
}
const jug = (b, c) => { b.lathe([[0.1, 0], [0.17, 0.16], [0.07, 0.36], [0.1, 0.46], [0, 0.44]], 8, c); b.limb([0.09, 0.42, 0], [0.17, 0.2, 0], 0.018, 0.018, c, 4, false) }
const cup = (b, wine = 0) => b.lathe([[0.05, 0], [0.018, 0.07], [0.085, 0.13], [0.085, 0.18], [0, 0.14]], 7, [PLATE, PLATE, PLATE, wine || 0x8f8a80])

// ------------------------------------------------------------ the dining room, dark blue from floor to ceiling
function dining(b) {
  const r = [N.x0, N.x1, N.z0, N.z1], h = N.top - F, [tx, tz] = things.table
  M.room(b, r, F, h, { gaps: L, walls: blue, floor: 0xf6ead0, beams: 'z', back: V.cream, beam: 0x5a3422 }); roomCrown(b, r, N.top); M.wayFrame(b, gaps.dine, F, { faces: 'f', trim: V.white, lining: null }); M.wayFrame(b, gaps.chamberD, F, { faces: 'b', trim: V.white }); M.wayFrame(b, gaps.window, F, { faces: 'f', trim: V.white, lining: null })
  { const q = gaps.window, y = F + q.low, t = q.top - q.low; for (const e of both) for (let i = 0; i < 2; i++) b.box(q.c + e * (q.w / 2 + 0.05 + i * 0.07), y, N.z0 + 0.34, 0.055, t, 0.62, i ? dim(INDIGO, 0.85) : 0x3a4a8c, 'fblrtd'); for (let i = 1; i < 8; i++) b.box(q.c - q.w / 2 + (i * q.w) / 8, y, -8.6, 0.045, 0.62, 0.045, V.white, 'fblr'); b.box(q.c, y + 0.62, -8.6, q.w, 0.06, 0.08, V.white, 'fbtd') } // folded shutters, a low rail; the orchard beyond
  const line = (x0, x1, z0, z1, t, c, y) => { for (const [a, e, f, g] of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) slab(b, a, e, f, g, F + y, c) }; line(N.x0 + 0.35, N.x1 - 0.35, N.z0 + 0.35, N.z1 - 0.35, 0.16, INDIGO, 0.01); line(8.9, 13.3, -4.9, -0.7, 0.1, INDIGO, 0.012)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) slab(b, 9.05 + i * 0.68, 9.05 + (i + 1) * 0.68, -4.75 + j * 0.65, -4.75 + (j + 1) * 0.65, F + 0.012, 0xdccaa4)
  for (const [k, yaw, hd] of [['couchA', 0, -1], ['couchB', -pi / 2, 0], ['couchC', pi, 1]]) put(b, k, () => { M.couch(b, 4.2, { wide: 1.2, head: hd, cloth: WHITE, stripe: INDIGO, cushions: 0, frame: V.oak }); for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.3, used = k === 'couchB' && i === 0; b.at(x + 0.35, 0.74, 0.12, () => b.blob(0, 0, 0, 0.2, used ? 0.07 : 0.12, 0.34, INDIGO, 7), used ? 0.4 : 0); b.at(x - 0.25, 0.63, 0.36, () => b.box(0, 0, 0, 0.34, 0.02, 0.24, used ? 0xe8d6c0 : 0xffffff, 'fblrt'), used ? 0.5 : 0) } }, yaw)
  for (const [s, at, a, c] of [['f', N.z0, N.x0, N.x1], ['b', N.z1, N.x0, N.x1], ['r', N.x0, N.z0, N.z1], ['l', N.x1, N.z0, N.z1]]) pane(b, side(s, at), ...span(s, a, c), F + 4.34, N.top, 0.01, V.cream)
  { const m = side('l', N.x1), v = F + 4.57; for (let k = 0; k < 9; k++) { const z = -7.8 + k * 1.25, u = span('l', z, z)[0], last = k === 6; for (let i = 0; i < 10; i++) { const p = (i * tau) / 10, q = p + tau / 10, dry = last && i > 5, a = dry ? 0.17 : 0.13, c = dry ? 0.182 : 0.22; b.quad(m(u + cos(p) * a, v + sin(p) * a, 0.025), m(u + cos(p) * c, v + sin(p) * c, 0.025), m(u + cos(q) * c, v + sin(q) * c, 0.025), m(u + cos(q) * a, v + sin(q) * a, 0.025), dry ? 0xa89878 : i % 2 ? 0x4f7046 : 0x6f8f58) } if (!last) for (const e of both) b.tri(m(u, v - 0.12, 0.03), m(u + (e > 0 ? 0.13 : -0.03), v - 0.22, 0.03), m(u + (e > 0 ? 0.03 : -0.13), v - 0.22, 0.03), INDIGO) } } // nine painted wreaths; one was never finished
  lamp(b, 14.6, F + 3.0, -2.8, 4.6, 0); lamp(b, 14.6, F + 3.0, -6.2, 3.4, 0)
  put(b, 'table', () => { M.roundTable(b, 0.66, 0.7, { top: V.white }); b.at(0, 0.7, 0, () => { b.lathe([[0.24, 0], [0.34, 0.05], [0, 0.03]], 12, PLATE); for (let i = 0; i < 7; i++) b.blob(i ? sin(i * 1.05) * 0.14 : 0, 0.1 + (i ? 0 : 0.1), i ? cos(i * 1.05) * 0.14 : 0, 0.075, 0.07, 0.075, i % 2 ? 0x5b2f52 : 0x86a13a, 5); for (let i = 0; i < 9; i++) { const a = (i * tau) / 9; b.at(sin(a) * 0.52, 0, cos(a) * 0.52, () => cup(b, i === 3 ? 0x6a1420 : 0)) } }) }) // nine cups in a ring; one has wine in it
  put(b, 'board', () => { M.table(b, 2.6, 0.62, 0.92, { top: V.white, legs: 'stone' }); for (const [x, f] of [[-1.0, () => jug(b, PLATE)], [-0.5, () => { b.lathe([[0.1, 0], [0.3, 0.09], [0, 0.05]], 10, PLATE); for (let i = 0; i < 5; i++) b.blob(sin(i * 1.25) * 0.13, 0.11, cos(i * 1.25) * 0.13, 0.07, 0.06, 0.07, 0xd99145, 5) }], [0.1, () => { for (let i = 0; i < 5; i++) b.at(0, i * 0.03, 0, () => b.lathe([[0.12, 0], [0.2, 0.03], [0, 0.02]], 9, PLATE)) }], [0.55, () => jug(b, GOLD)], [1.0, () => M.deskLamp(b, 1.2)]]) b.at(x, 0.92, 0, f) }, pi)
  put(b, 'wine', () => { for (const [x, z, s] of [[-0.18, -0.12, 1.0], [0.2, 0.14, 0.92]]) amphora(b, x, 0, z, s, P.clayPale); b.box(0.2, 0.55, 0.36, 0.2, 0.14, 0.012, WHITE, 'f') })
  for (const k of ['lampD1', 'lampD2']) { put(b, k, () => K.lampStand(b, 2.0)); lamp(b, things[k][0] - 0.1, F + 2.35, things[k][1], 4.2, 0.8) }
  b.at(tx, F + 2.75, tz, () => { b.box(0, 0.5, 0, 0.03, N.top - F - 3.25, 0.03, V.bronze, 'fblr'); b.at(0, N.top - 0.1 - F - 2.75, 0, () => b.lathe([[0, 0], [0.16, 0.03], [0.18, 0.1]], 8, V.bronze)); for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([sin(a) * 0.5, 0.06, cos(a) * 0.5], [0, 0.7, 0], 0.012, 0.012, V.bronze, 3, false) } b.lathe([[0.5, 0], [0.56, 0.04], [0.5, 0.08], [0.45, 0.04], [0.5, 0]], 12, V.bronze); for (let i = 0; i < 6; i++) { const a = (i * tau) / 6; b.at(sin(a) * 0.56, 0.05, cos(a) * 0.56, () => { b.lathe([[0, 0], [0.08, 0.04], [0, 0.07]], 5, GOLD); b.lit(1.7, () => b.lathe([[0.03, 0.06], [0.05, 0.11], [0, 0.26]], 4, C.flame)) }) } }); lamp(b, tx, F + 2.98, tz, 4.2, 0.5); lamp(b, tx, F + 1.4, tz, 2, 0); lamp(b, 8, F + 2.6, -6.6, 2.6, 0)
}

// ------------------------------------------------------------ the kitchen: one tray, ready to be carried to somebody
function kitchen(b) {
  const r = [KI.x0, KI.x1, KI.z0, KI.z1], h = KI.top - F
  M.room(b, r, F, h, { gaps: L, walls: { style: 'work', foot: INDIGO, field: WHITE }, floor: 0xd8b088, tiles: 1.1, beams: 'x', back: 0x9a6a44 }); roomCrown(b, r, KI.top); M.wayFrame(b, gaps.kitchenH, F, { faces: 'f', trim: V.wood, cornice: false, wide: 0.16, lining: null }); M.wayFrame(b, gaps.trade, F, { faces: 'b', trim: V.wood, cornice: false, wide: 0.16, lining: null }); for (const e of both) b.box(gaps.trade.c + e * 1.98, F, 26.98, 1.24, 2.7, 0.08, 0x6d3c24, 'fblrt')
  put(b, 'hearth', () => { const w = 4.8, d = 1.15, t = 0.9; b.box(0, 0, 0, w, t, d, WHITE, 'flr'); slab(b, -w / 2, w / 2, -d / 2, d / 2, t, 0xb0603c); for (let i = 0; i < 3; i++) { const x = -1.6 + i * 1.4; b.lit(0.4, () => { pane(b, K.faceTo(0, d / 2), x - 0.38, x + 0.38, 0.06, 0.5, 0.012, 0x3a2018); b.at(x, 0.5, d / 2 + 0.012, () => b.lathe([[0.38, 0], [0, 0]], 8, 0x3a2018, -pi / 2, pi / 2), 0, 1, -pi / 2) }) } b.lit(1.5, () => { for (let i = 0; i < 9; i++) b.blob(-1.0 + 0.22 * (i % 5) + 0.05 * i, t + 0.05, -0.1 + 0.18 * (i % 3), 0.12, 0.07, 0.1, i % 3 ? C.ember : 0x9a2a18, 4) }); for (const [x, c] of [[-0.9, 0x4a3a34], [-0.2, V.bronze]]) b.at(x, t + 0.05, 0.05, () => { for (let i = 0; i < 3; i++) b.limb([sin(i * 2.1) * 0.18, 0, cos(i * 2.1) * 0.18], [sin(i * 2.1) * 0.16, 0.24, cos(i * 2.1) * 0.16], 0.02, 0.02, 0x4a4744, 3, false); b.at(0, 0.24, 0, () => b.lathe([[0.1, 0], [0.24, 0.1], [0.22, 0.28], [0.26, 0.32], [0.2, 0.3], [0, 0.26]], 8, c)) }); b.at(1.6, t, -0.05, () => { b.lathe([[0.62, 0], [0.6, 0.4], [0.4, 0.74], [0, 0.88]], 9, 0xd8a070); b.lit(1.1, () => b.at(0, 0, 0.56, () => pane(b, K.faceTo(0, 0), -0.2, 0.2, 0.04, 0.36, 0.03, 0x8a2c14))) }) }, -pi / 2)
  put(b, 'tableK', () => { M.table(b, 2.6, 1.05, 0.86, { top: V.pale, legs: V.oak }); b.at(-0.7, 0.86, 0, () => { for (let i = 0; i < 9; i++) b.at(-0.3 + 0.3 * (i % 3), 0, -0.3 + 0.3 * ((i / 3) | 0), () => b.lathe([[0.06, 0], [0.12, 0.05], [0, 0.02]], 7, PLATE)) }); for (const [x, z, c, q] of [[0.35, 0.15, 0xd99145, 0.17], [0.65, -0.12, 0xd99145, 0.17], [1.0, 0.18, 0x86a13a, 0.12], [1.02, -0.1, 0x86a13a, 0.12]]) b.blob(x, 0.86 + q * 0.5, z, q, q * 0.6, q, c, 6) }, pi / 2)
  put(b, 'trayK', () => { M.stool(b, { seat: V.pale, h: 0.56 }); b.at(0, 0.64, 0, () => { b.box(0, 0, 0, 0.62, 0.03, 0.44, PLATE, 'fblrtd'); b.at(-0.18, 0.03, 0, () => cup(b, 0x6a1420)); b.at(0.08, 0.03, 0.02, () => { b.lathe([[0.07, 0], [0.13, 0.05], [0, 0.03]], 8, PLATE); b.blob(0, 0.06, 0, 0.08, 0.05, 0.07, 0xd99145, 5) }); M.flower(b, 0.24, 0.04, -0.1, 0.06, 0xfaf4e4) }) }, pi / 2)
  for (let i = 0; i < 5; i++) amphora(b, 7.1, F, 24.0 + i * 0.58, 0.95, i % 2 ? P.clayPale : P.clay); put(b, 'sinkK', () => { b.box(0, 0, 0, 1.5, 0.8, 0.7, WHITE, 'fblr'); b.box(0, 0.8, 0, 1.56, 0.1, 0.74, V.stone, 'fblrt'); b.lit(0.2, () => slab(b, -0.55, 0.2, -0.2, 0.22, 0.906, WATER)); b.at(0.52, 0.9, 0, () => jug(b, V.bronze)) })
  put(b, 'shelfK', () => { for (const v of [0.9, 1.5, 2.1]) { b.box(0, v, 0, 2.6, 0.06, 0.38, V.pale, 'fblrtd'); if (v < 2) for (let i = 0; i < 6; i++) b.at(-1.05 + i * 0.42, v + 0.06, 0, () => b.lathe(i % 2 ? [[0.07, 0], [0.13, 0.1], [0.12, 0.22], [0.07, 0.28], [0.1, 0.32], [0, 0.3]] : [[0.12, 0], [0.16, 0.05], [0.12, 0.06], [0.16, 0.11], [0, 0.09]], 7, i % 2 ? V.terra : PLATE)) } for (const e of both) b.box(e * 1.25, 0, 0, 0.08, 2.1, 0.36, V.wood, 'fblr') })
  { const y = 3.62; for (const x of [7.7, 10.5, 13.3]) b.limb([x, y, 21], [x, KI.top + 0.2, 21], 0.018, 0.018, P.rope, 4, false); b.limb([7.4, y, 21], [13.6, y, 21], 0.035, 0.035, V.wood, 4); for (let i = 0; i < 7; i++) b.at(8 + i * 0.85, y, 21, () => { b.box(0, -0.25, 0, 0.02, 0.25, 0.02, P.rope, 'fblr'); if (i % 2) b.lathe([[0, -0.85], [0.13, -0.68], [0.11, -0.42], [0, -0.24]], 6, 0x9a4632); else for (let j = 0; j < 4; j++) b.blob(((j % 2) - 0.5) * 0.1, -0.3 - j * 0.1, 0, 0.08, 0.075, 0.08, 0xf0dcae, 4) }) }
  lamp(b, 14.4, F + 1.6, 22.6, 5.5, 0.8); K.torch(b, KI.x0, F + 2.3, 22.6, pi / 2); lamp(b, 11, F + 2.5, 22, 3.6, 0)
}

// ------------------------------------------------------------ the poets' room, open to the water
const VERSE = [['CONSTITERAM EXORIENTEM', 5.4], ['AVRORAM FORTE SALVTANS', 5.3], ['CVM SVBITO A LAEVA', 4.0], ['ROSCIVS EXORITVR', 3.9], ['PACE MIHI LICEAT', 3.6], ['CAELESTES DICERE VESTRA', 5.4]]
function poets(b) {
  const y = P1, r = [E.x0, E.x1, E.z0, E.z1], h = E.top - y, wall = [['b', E.z0 + 0], ['x']], bk = side('f', E.z0)
  M.room(b, r, y, h, { gaps: [{ ...gaps.verse, top: F + gaps.verse.top - y }], walls: (s) => (s === 'f' ? { style: 'work', field: WHITE, foot: INDIGO } : blocks), floor: 0xf6ead0, beams: 'z', back: V.cream, beam: 0x6d3c24 }); roomCrown(b, r, E.top); M.wayFrame(b, gaps.verse, F, { faces: 'b', trim: V.white, lining: null })
  // the verse, painted large; the last line has been washed over
  VERSE.forEach(([t, w], i) => K.flatLetters(b, bk, t, A.x, y + 3.46 - i * 0.345, 0.25, w, { color: INDIGO, h: 0.02, thick: 0.15 })); b.at(0, 0, 0, () => { const v = y + 3.46 - 6 * 0.345; for (let i = 0; i < 9; i++) pane(b, bk, A.x - 2.7 + i * 0.58, A.x - 2.7 + (i + 1.1) * 0.58, v - 0.06 - 0.05 * fleck(i, 1), v + 0.29 + 0.05 * fleck(i, 2), 0.022 + 0.001 * i, i % 2 ? 0xe4d0a8 : 0xead8b4) })
  K.flatLetters(b, bk, 'MORTALIS VISVS PVLCHRIOR ESSE DEO', A.x, y + 3.46 - 6 * 0.345 + 0.02, 0.18, 4.9, { color: 0xc9b896, h: 0.036, thick: 0.13 }) // it still shows a little through the wash
  K.swags(b, bk, E.x0 + 0.3, E.x1 - 0.3, y + 3.66, 0.45, { wide: 1.48, color: 0x5f7a4a, disc: INDIGO, h: 0.05 })
  // a half ring of white stone, five cushions; the middle one is worn thin
  const [bx, bz, br] = E.bench, n = 14, q = (i, rr, v) => { const a = pi / 2 + (pi * i) / n; return [bx + sin(a) * rr, y + v, bz + cos(a) * rr] }, r0 = br - 0.22, r1 = br + 0.34, r2 = br + 0.54
  for (let i = 0; i < n; i++) { const j = i + 1, c = i % 2 ? 0xfaf0da : 0xefe2c6; b.quad(q(j, r0, 0), q(i, r0, 0), q(i, r0, 0.42), q(j, r0, 0.42), c, 0.8, 0.8, 1, 1); b.quad(q(j, r0 - 0.05, 0.42), q(i, r0 - 0.05, 0.42), q(i, r0 - 0.05, 0.5), q(j, r0 - 0.05, 0.5), V.white); b.quad(q(j, r0 - 0.05, 0.5), q(i, r0 - 0.05, 0.5), q(i, r1, 0.5), q(j, r1, 0.5), V.white); b.quad(q(j, r1, 0.5), q(i, r1, 0.5), q(i, r1, 1.05), q(j, r1, 1.05), c, 0.85, 0.85, 1, 1); b.quad(q(j, r1, 1.05), q(i, r1, 1.05), q(i, r2, 1.05), q(j, r2, 1.05), V.white); b.quad(q(i, r2, 0), q(j, r2, 0), q(j, r2, 1.05), q(i, r2, 1.05), c) }
  for (const i of [0, n]) { const e = i ? -1 : 1, p = [q(i, r0, 0), q(i, r2, 0), q(i, r2, 1.05), q(i, r1, 1.05), q(i, r1, 0.5), q(i, r0, 0.5)]; b.both(() => { b.quad(p[0], [p[4][0], y, p[4][2]], p[4], p[5], V.white); b.quad([p[3][0], y, p[3][2]], p[1], p[2], p[3], V.white) }); b.box(bx + e * (br + 0.16), y, bz + 0.06, 0.85, 0.3, 0.14, V.stone, 'fblrt') }
  for (let i = 0; i < 5; i++) { const a = pi / 2 + (pi * (i + 0.5)) / 5; b.at(bx + sin(a) * (br + 0.05), y + 0.5, bz + cos(a) * (br + 0.05), () => b.box(0, 0, 0, 0.62, i === 2 ? 0.05 : 0.12, 0.44, i === 2 ? 0x6a76a6 : INDIGO, 'fblrt'), a + pi) }
  for (let k = 0; k < 6; k++) { const R0 = 2.05 - k * 0.3; if (k % 2 === 0) b.at(bx, y + 0.01 + k * 0.002, bz, () => b.lathe([[R0, 0], [R0 - 0.12, 0]], 24, INDIGO)) }
  put(b, 'stand', () => { b.lathe([[0.26, 0, 0.8], [0.26, 0.08], [0.09, 0.16], [0.07, 0.9], [0.16, 1.0]], 8, V.white); b.at(0, 1.02, 0, () => { b.box(0, 0, 0, 0.7, 0.05, 0.46, V.wood, 'fblrtd'); M.sheet(b, (u, v, o) => [u, 0.055 + o, -v], 0, 0.18, 0.5, 0.36, { lines: 5, o: 0 }); for (const e of both) b.at(e * 0.28, 0.08, -0.2, () => b.lathe([[0.035, 0], [0.035, 0.4]], 6, V.papyrus), 0, 1, pi / 2) }, 0, 1, -0.4) }, pi, y)
  for (const [k, yaw, s] of [['booksL', pi / 2, 3], ['booksR', -pi / 2, 8]]) b.at(yaw > 0 ? E.x0 : E.x1, y, things[k][1], () => M.bookcase(b, 4.6, 3.0, { nu: 7, nv: 5, seed: s, full: 0.88, tags: 0.5 }), yaw)
  put(b, 'lyre', () => { b.box(0, 0, 0, 0.5, 0.34, 0.36, V.white, 'fblrt'); b.at(0, 0.34, 0, () => lyre(b, 1.05), 0, 1, -0.1) }, 0.5, y); put(b, 'boxA', () => M.bookBox(b, 0.28, 0.48, { seed: 3 }), 0, y); put(b, 'boxB', () => M.bookBox(b, 0.23, 0.42, { open: false }), 0, y)
  put(b, 'bustP', () => bust(b, 0), -0.4, y); put(b, 'bustQ', () => bust(b, 1), 0.5, y)
  for (const k of ['lampP1', 'lampP2']) { put(b, k, () => K.lampStand(b, 1.95), 0, y); lamp(b, things[k][0], y + 2.3, things[k][1] - 0.1, 4, 0.8) } for (const x of [-20.0, -12.6]) K.torch(b, x, y + 2.35, E.z0, 0, { power: 3.6 }); lamp(b, A.x, y + 2.6, -25.6, 3.6, 0); lamp(b, A.x, y + 2.6, -22.4, 3, 0)
}
function lyre(b, s = 1) { b.at(0, 0, 0, () => { b.lathe([[0.1, 0], [0.24, 0.1], [0.26, 0.26], [0.16, 0.36], [0, 0.36]], 8, [V.oak, 0xa5592f, 0xa5592f, V.oak]); for (const e of both) { b.limb([e * 0.16, 0.3, 0], [e * 0.3, 0.62, 0], 0.04, 0.03, GOLD, 4, false); b.limb([e * 0.3, 0.62, 0], [e * 0.2, 0.98, 0], 0.03, 0.025, GOLD, 4, false) } b.limb([-0.32, 0.9, 0], [0.32, 0.9, 0], 0.028, 0.028, V.oak, 5); b.both(() => { for (let i = 0; i < 5; i++) { const x = -0.12 + i * 0.06; b.quad([x - 0.006, 0.22, 0.2], [x + 0.006, 0.22, 0.2], [x + 0.006, 0.9, 0.03], [x - 0.006, 0.9, 0.03], V.cream) } }) }, 0, s) }
function bust(b, k) { // a Greek with a beard, or one without; no name on either base
  const c = V.white, d = dim(c, 0.74); b.box(0, 0, 0, 0.42, 1.2, 0.42, INDIGO, 'fblr'); b.box(0, 1.2, 0, 0.5, 0.08, 0.5, V.white, 'fblrt'); b.at(0, 1.28, 0, () => { b.lathe([[0.1, 0], [0.09, 0.08], [0.24, 0.18], [0.25, 0.3], [0.09, 0.42], [0.085, 0.5]], 9, c); b.blob(0, 0.66, 0.01, 0.135, 0.18, 0.155, c, 9); b.at(0, 0.7, -0.02, () => b.lathe([[0.155, -0.04], [0.15, 0.07], [0, 0.16]], 8, d)); b.box(0, 0.63, 0.15, 0.045, 0.08, 0.055, c, 'flrd'); for (const e of both) b.box(e * 0.06, 0.7, 0.145, 0.05, 0.022, 0.014, d, 'fd'); if (!k) b.at(0, 0.56, 0.08, () => b.lathe([[0, -0.16], [0.1, -0.02], [0.1, 0.06]], 6, d, -1.5, 1.5)) })
}

// ------------------------------------------------------------ closes the shell while the rooms are away
function shut(b) {
  if (!b.level) { slab(b, -H.x, H.x, H.z0, H.z1, F, 0xf6ead0); return slab(b, -1.7, 1.7, 14, 18.2, F + 0.12, WATER) }
  const f = (k, at, s, fn) => { const q = gaps[k]; fn(side(s, at), ...span(s, q.c - q.w / 2, q.c + q.w / 2), F + (q.low || 0), F + q.top) }, door = (k, at, yaw, color = 0x6d3c24) => { const q = gaps[k]; b.at(q.on === 'x' ? at : q.c, F, q.on === 'x' ? q.c : at, () => M.leaves(b, q.w, q.top, { open: 0, studs: false, color }), yaw); b.at(q.on === 'x' ? at : q.c, F, q.on === 'x' ? q.c : at, () => b.box(0, 0, 0, q.w, q.top, 0.02, 0x1a1210, 'fb'), yaw) }
  b.at(0, F, 25.02, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 0, color: 0x3a241c })); b.box(0, F, 25.02, gaps.front.w, gaps.front.top, 0.02, 0x1a1210, 'f'); door('trade', 27.3, 0); door('walkH', -6.4, pi / 2, INDIGO); door('pool', 4.5, 0, INDIGO)
  f('dine', 6.5, 'l', (m, u0, u1, v0, v1) => { const n = 15; b.lit(0.3, () => { for (let i = 0; i < n; i++) b.quad(m(lerp(u0, u1, i / n), v0, i % 2 ? 0.08 : -0.06), m(lerp(u0, u1, (i + 1) / n), v0, i % 2 ? -0.06 : 0.08), m(lerp(u0, u1, (i + 1) / n), v1, i % 2 ? -0.06 : 0.08), m(lerp(u0, u1, i / n), v1, i % 2 ? 0.08 : -0.06), i % 2 ? INDIGO : dim(INDIGO, 0.8)) }) })
  for (const [k, at, s, n] of [['window', -8.55, 'b', 4], ['verse', -20.95, 'f', 10]]) f(k, at, s, (m, u0, u1, v0, v1) => { for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n), c = lerp(u0, u1, (i + 1) / n); pane(b, m, a + 0.02, c - 0.02, v0, v1, 0, b.jit(INDIGO, 0.05)); for (const [p, q] of [[0.08, 0.46], [0.54, 0.92]]) pane(b, m, a + 0.12, c - 0.12, lerp(v0, v1, p), lerp(v0, v1, q), 0.03, dim(INDIGO, 1.3)) } })
  b.lit(0.25, () => slab(b, -H.x, H.x, H.z0, H.z1, F - 0.01, 0xf6ead0)); M.pool(b, H.pool, F, { line: INDIGO, water: WATER }); const room = [-H.x, H.x, H.z0, H.z1]; for (const [s, at, a, c] of [['f', H.z0, -H.x, H.x], ['b', H.z1, -H.x, H.x], ['r', -H.x, H.z0, H.z1], ['l', H.x, H.z0, H.z1]]) { const m = side(s, at), [u0, u1] = span(s, a, c); b.lit(0.25, () => pane(b, m, u0, u1, F, H.top, 0, 0xe0cda4)); pane(b, m, u0, u1, F, F + 0.7, 0.01, INDIGO) } roomCrown(b, room, H.top); M.hallCeiling(b, room, H.open, H.top)
}

// ------------------------------------------------------------ the gallery's stand-in for the hilltop round the lot: ground, the cross street, the garden path, and houses as plain blocks (model axes)
function around(b) {
  const q = (x0, x1, z0, z1, y, c) => slab(b, x0, x1, z0, z1, y, c); q(-90, 90, 28, 110, -0.02, 0xcdb988); q(-90, 90, -110, -28, -0.02, 0xc4b478); q(-90, -23, -28, 28, -0.02, 0xc4b478); q(23, 90, -28, 28, -0.02, 0xc9b684); q(-23, 23, -28, 28, -0.03, 0xb8a070); q(-90, 90, 28.6, 33.6, 0, 0x8f877c); q(-29.6, -26.4, -110, 28.6, 0, 0xdcc497)
  const block = (x, z, w, d, h) => b.at(x, 0, z, () => { b.box(0, 0, 0, w, h, d, b.jit(0xecd4a6, 0.06), 'fblr'); for (const e of both) for (let i = 0; i < 4; i++) pane(b, K.faceTo(0, (e * d) / 2, e > 0 ? 0 : pi), lerp(-w / 2, w / 2, (i + 0.35) / 4), lerp(-w / 2, w / 2, (i + 0.6) / 4), 2.2, 3.2, 0.03, 0x6a4030); b.both(() => { const X0 = w / 2 + 0.5, Z0 = d / 2 + 0.5; for (const e of both) { b.quad([X0, h, e * Z0], [-X0, h, e * Z0], [-X0, h + d * 0.18, 0], [X0, h + d * 0.18, 0], e > 0 ? 0xc65c36 : 0xb04e2e); b.tri([(e * w) / 2, h, -d / 2], [(e * w) / 2, h, d / 2], [(e * w) / 2, h + d * 0.17, 0], 0xecd4a6) } }) })
  for (const a of [[-24, 45, 22, 15, 5], [2, 44, 20, 13, 6.5], [28, 45, 24, 15, 5], [40, 12, 18, 24, 5], [-46, 6, 22, 30, 5], [-48, -34, 22, 26, 6], [36, -42, 26, 22, 5], [-4, -46, 30, 18, 5]]) block(...a); for (let i = 0; i < 9; i++) M.cypress(b, -33 - 3 * fleck(i, 1), 0, -26 + i * 6.4, 6 + 2 * fleck(i, 2), { seed: i })
}

const near = ['near'], two = ['near', 'far']
export default {
  id: 'catulus', kind: 'grand', name: 'The House of Catulus', sub: 'Old mansion on the Palatine, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'Pliny calls the house of Catulus finer than that of Crassus on the same hill. One on the Viminal beat both. This Catulus had shared the victory over the Cimbri.' },
    { kind: 'known', text: 'Plutarch says the Cimbri let brave Roman prisoners go on an oath sworn on this bronze bull. After the battle it came to the house of Catulus. Its look is our guess.' },
    { kind: 'known', text: 'Plutarch gives the northern horsemen white shields and helmets like the jaws of beasts, crested with feathers. He also has the Cimbri slide down the Alps on their shields.' },
    { kind: 'known', text: 'The verse on the wall is by Catulus himself. It is one of his few surviving poems, and Cicero quotes it. Painting it here, and washing out the last line, are our ideas.' },
    { kind: 'known', text: 'Hunted by Marius in 87 BC, Catulus shut himself in a freshly plastered room with burning charcoal, and the fumes killed him. No writer says where that room was.' },
    { kind: 'likely', text: 'Under Augustus a schoolmaster taught the emperor’s grandsons in the hall of the “Catulina” house. Most take that for this one. Some think it was Catiline’s.' },
    { kind: 'known', text: 'Pliny says victors fixed enemy spoils round their doors, and a buyer was not allowed to take them down. So houses went on triumphing under new masters. These shields are our guess.' },
    { kind: 'guessed', text: 'Who had the house in 49 BC is not recorded. The locked door, the light and all the clues are ours, and so are the plan, the size and the spot.' },
  ],
  pieces: {
    house: { w: 46, d: 56, draw: house, versions: two, reach: 7 }, garden: { w: 16, d: 48, draw: garden, versions: two, reach: 7 }, courts: { w: 29, d: 32, draw: courts, versions: two, reach: 7 }, shut: { w: 46, d: 56, draw: shut, versions: two },
    hall: { w: 13, d: 21, draw: hall, versions: near, reach: 7 }, chamber: { w: 10, d: 10, draw: chamber, versions: near, reach: 6, cell: 0.2 }, dining: { w: 10, d: 11, draw: dining, versions: near, reach: 7 }, kitchen: { w: 10, d: 9, draw: kitchen, versions: near, reach: 6 }, poets: { w: 15, d: 6, draw: poets, versions: near, reach: 6 },
    around: { w: 180, d: 220, draw: around, versions: near, ground: 0 },
  },
}
