// Cicero's house on the Palatine, January 49 BC. Out of doors: `house` (walls, roofs, porch), `court` (the garden and its colonnade), `terrace` (the walk over the Forum, with the lookout; it can change by itself).
// Rooms, loaded with the way in: `hall` (passage, hall, wings, reception room), `study`, `dining`, `service` (gate room, kitchen). `shut` closes the shell while the rooms are away.
// `valley` is a stand-in for the city below, for the gallery only. All measures come from D in gallery/plan/cicero.js. Sources and guesses: sources/cicero.md.
import { P, C, dim, pi, lamp, casement as win, oldFace, dado, patch, pier, pitched, hipped, slope, gallery, amphora, sack, bar, wallLamp, fleck, washing } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, gaps, things, dineCols, porchCols, cords } from '../gallery/plan/cicero.js'
const { V, side, span } = M, { pane, slab } = K, both = [-1, 1], { sin, cos, max, round } = Math, tau = 2 * pi
const { F, X, Z, hall: H, back: R, court: Q, study: S, dining: N, store: G, kitchen: KI, terrace: T, porch: O, way: W, ala: A } = D
const L = Object.values(gaps), lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i)
const STUCCO = 0xf2deb4, WARM = 0xe9c794, ROSE = 0xe6bd98, RAW = 0xb07c4c, SHUT = 0x2b7a80, FOOT = 0x9c5a44, SOIL = 0x8a6242
const put = (b, k, fn, yaw = 0, y = F) => b.at(things[k][0], y, things[k][1], fn, yaw)
const faceY = { f: 0, b: pi, r: pi / 2, l: -pi / 2 }

// ------------------------------------------------------------ outside
// An outer wall with its real openings left out, small windows drawn on it, a tufa foot. a..c in model coordinates; wins: casements at model coordinates.
function outer(b, s, at, a, c, y0, y1, color, wins = [], { foot = true } = {}) {
  const map = side(s, at), hs = M.holesIn(L, s, at, a, c, F).sort((p, q) => p[0] - q[0]), [u0, u1] = span(s, a, c), part = (p, q, v0, v1, list = []) => {
    if (q - p < 0.03 || v1 - v0 < 0.03) return
    const m = (p + q) / 2, FF = [(u, v, h) => map(u + m, v, h), q - p]
    oldFace(b, FF, v0, v1, color, (b.level ? list : []).map((w) => ({ ...w, u0: w.u0 - m, u1: w.u1 - m })), { flag: 0, foot: v0 < 0.1 ? 0.78 : 1, step: 4 }); if (foot && v0 < 0.1 && y0 < 0.1) b.level ? dado(b, FF, 0, 1.05, FOOT, [], V.stone) : v1 > 1.5 && pane(b, map, p, q, 0, 1.05, 0.05, FOOT)
  }
  const list = wins.map((w) => { const [p] = span(s, w.u0, w.u1), q = w.u1 - w.u0; return { ...w, u0: p, u1: p + q } })
  let p = u0; for (const h of hs) { part(p, h[0], y0, y1, list.filter((w) => w.u0 > p && w.u1 < h[0])); part(h[0], h[1], h[3], y1); if (h[2] > 0) part(h[0], h[1], y0, h[2]); p = h[1] } part(p, u1, y0, y1, list.filter((w) => w.u0 > p))
}
const corner = (b, x, z, top, sx, sz) => { if (!b.level) return; const w = 0.62; for (const [s, at, a, c] of [[sz > 0 ? 'f' : 'b', z, sx > 0 ? x - w : x, sx > 0 ? x : x + w], [sx > 0 ? 'r' : 'l', x, sz > 0 ? z - w : z, sz > 0 ? z : z + w]]) pier(b, side(s, at), ...span(s, a, c), 0, top, V.tufa, 0.06) }
function house(b) {
  const w = (u, v, x = 0.65, y = 0.8, leaf = 'lattice', hue = RAW) => win(u, v, x, y, leaf, hue), e4 = 4.35, e7 = 7.2
  // the street front: a low wing, the porch between two white columns, a tall wing where the family sleeps
  outer(b, 'f', Z, -X, -6, 0, e4, WARM, [w(-14.6, 2.6), w(-11.4, 2.6), w(-8.3, 2.6)]); outer(b, 'f', Z, -6, -O.x, 0, 5.3, STUCCO); outer(b, 'f', Z, O.x, 6, 0, 5.3, STUCCO); outer(b, 'f', Z, -O.x, O.x, O.top, 5.3, STUCCO)
  outer(b, 'f', Z, 6, X, 0, e7, ROSE, [w(8.3, 2.4), w(15.2, 2.4), w(8.2, 5.15, 0.8, 1.15, 'open', SHUT), w(11.8, 5.0, 1.0, 1.5, 'open', SHUT), w(15.4, 5.15, 0.8, 1.15, 'half', SHUT)])
  if (b.level) b.at(0, 0, 0, () => gallery(b, 11.8, 4.85, Z - 0.02, 3.4, { reach: 0.5, rail: 'cross', struts: true, high: 0.8, bays: 3 }))
  outer(b, 'l', -X, 5.6, Z, 0, e4, WARM, [w(8.4, 2.5), w(11.2, 2.5)]); outer(b, 'l', -X, -6.4, 5.6, 0, 5, STUCCO); outer(b, 'l', -X, -Z, -6.4, 0, 5.7, STUCCO, [w(-16.6, 2.4, 0.8, 1.0, 'shut', SHUT)])
  outer(b, 'b', -Z, -X, -7.6, 0, 5.7, STUCCO, [w(-14.6, 2.6), w(-10.6, 2.6)]); outer(b, 'b', -Z, -7.6, 7.6, 0, 4.4, STUCCO); outer(b, 'b', -Z, 7.6, X, 0, 4.3, WARM, [w(10.4, 2.3)])
  outer(b, 'r', X, -Z, 6, 0, 4.3, WARM, [w(-15.6, 2.3), w(-12.6, 2.3), w(1.4, 2.4), w(3.8, 2.4)]); outer(b, 'r', X, 6, Z, 0, e7, ROSE, [w(9, 2.4), w(13.6, 2.4), w(8.6, 5.15, 0.8, 1.15, 'open', SHUT), w(12.2, 5.15, 0.8, 1.15, 'shut', SHUT), w(15.8, 5.15, 0.8, 1.15, 'open', SHUT)])
  // walls that rise over the lower roofs
  const o = { foot: false }, X6 = 6
  outer(b, 'f', 14.2, -X6, X6, 4.6, 5.95, STUCCO, [], o); outer(b, 'b', 1.8, -X6, X6, 4.8, 5.95, STUCCO, [], o); outer(b, 'l', -X6, 1.8, 14.2, 4.3, 5.95, STUCCO, [], o); outer(b, 'r', X6, 1.8, 14.2, 4.3, 5.95, STUCCO, [], o)
  outer(b, 'l', X6, 6, Z, 4.3, e7, ROSE, [w(10, 5.6, 0.7, 0.9, 'open', SHUT), w(16.4, 5.9, 0.6, 0.7, 'lattice')], o); outer(b, 'b', 6, X6, X, 4, e7, ROSE, [w(9.4, 5.4, 0.8, 1.1, 'half', SHUT), w(14.4, 5.4, 0.8, 1.1, 'open', SHUT)], o)
  outer(b, 'r', -7.6, -Z, -6.4, 3.8, 5.7, STUCCO, [w(-9.6, 4.45, 0.7, 0.7), w(-13.4, 4.45, 0.7, 0.7)], o); outer(b, 'f', -6.4, -X, -7.6, 4.6, 5.7, STUCCO, [], o); outer(b, 'b', -14.7, 0, 0.01, 0, 0.02, STUCCO, [], o)
  outer(b, 'r', -7.6, -6.4, 5.6, 3.8, 5, STUCCO, [], o); outer(b, 'b', -3, -7.6, 7.6, 3.8, 4.95, STUCCO, [], o); outer(b, 'l', 7.6, -Z, 6, 3.8, 4.3, WARM, [], o); outer(b, 'l', 7.6, -3, 1.8, 4, 4.95, STUCCO, [], o)
  for (const [x, z, t, sx, sz] of [[-X, Z, e4, -1, 1], [X, Z, e7, 1, 1], [X, -Z, 4.3, 1, -1], [-X, -Z, 5.7, -1, -1]]) corner(b, x, z, t, sx, sz)
  // roofs
  const tile = { pitch: 1.3, row: 1.8, out: 0.42 }
  M.ringRoof(b, [-6.4, 6.4, 1.4, 14.6], [-4.1, 4.1, 3.7, 12.6], H.open, 5.78, 6.75, 5.3, { pitch: 1.3, row: 1.7 }); M.gutter(b, H.open, 5.3, { spouts: [3, 3] })
  hipped(b, -11.95, 12.05, 11.3, 12.9, e4, { rise: 0.4, ...tile }); hipped(b, 11.8, 12.25, 11.6, 12.5, e7, { rise: 0.38, ...tile, out: 0.42 })
  pitched(b, -12.6, -0.4, 10, 12, 5, { rise: 0.36, along: 'z', end: 0.02, color: STUCCO, tag: 1, ...tile, boards: [] }); hipped(b, -12.6, -12.45, 10, 12.1, 5.7, { rise: 0.38, ...tile })
  pitched(b, 12.6, -6.25, 10, 24.5, 4.3, { rise: 0.32, along: 'z', end: 0.36, color: WARM, ...tile, boards: [1] }); pitched(b, 0, -0.76, 15.2, 4.48, 4.95, { rise: 0.36, end: 0.3, color: STUCCO, ...tile })
  slope(b, (u, s, h) => [lerp(-6.05, 6.05, u), lerp(5.0, 6.0, s) + 0.08 + h, lerp(Z + 0.42, 14.1, s)], 12.1, 4.8, { pitch: 1.3, row: 1.7 })
  if (b.level) b.flag(2, () => b.both(() => { b.quad([-6.1, 6.08, 14.42], [6.1, 6.08, 14.42], [6.1, 6.3, 14.08], [-6.1, 6.3, 14.08], 0xe37c47); b.quad([-6.1, 6.3, 14.08], [6.1, 6.3, 14.08], [6.1, 6.2, 13.72], [-6.1, 6.2, 13.72], 0xd9683c) })) // a capping where the front roof meets the hall's
  slope(b, (u, s, h) => [lerp(-7.9, -5.9, s), lerp(4.86, 5.5, s) + h, lerp(1.7, 5.8, u)], 4.1, 2, { pitch: 1.4, row: 2 }); slope(b, (u, s, h) => [lerp(7.9, 5.9, s), lerp(4.2, 5.0, s) + h, lerp(6.05, 1.7, u)], 4.3, 2, { pitch: 1.4, row: 2 })
  if (b.level) b.quad([-6.05, 4.96, Z + 0.4], [6.05, 4.96, Z + 0.4], [6.05, 5.12, Z], [-6.05, 5.12, Z], V.wood)
  for (const x of [-5.4, 1.0, 6.2]) { b.box(x, 0, -Z - 0.07, 0.95, 4.2, 0.14, STUCCO, b.level ? 'blrt' : 'b'); b.box(x, 0, -Z - 0.09, 1.05, 1.05, 0.2, FOOT, b.level ? 'blrt' : 'b') }
  if (b.level) { // a door walled up when the house was built again, and one old ivy
    const m = side('b', -Z), [u0, u1] = span('b', 2.9, 4.3); K.ashlar(b, (u, v, h) => m(u, v, h + 0.07), u0, u1, 0.1, 2.5, V.tufa, { course: 0.4, block: 0.75 }); bar(b, m, u0 - 0.25, 2.62, u1 + 0.25, 2.62, 0.26, 0.12, V.wood); for (const u of [u0 - 0.1, u1 + 0.1]) bar(b, m, u, 0, u, 2.5, 0.2, 0.1, V.stone)
    let at = [-2.3, 0, -Z - 0.22]; for (const q of [[-2.05, 1.2, -Z - 0.14], [-2.4, 2.3, -Z - 0.14], [-2.0, 3.6, -Z - 0.14]]) { b.limb(at, q, 0.1, 0.075, 0x7a5a42, 5, false); at = q } b.limb([-2.4, 2.3, -Z - 0.14], [-3.5, 3.5, -Z - 0.12], 0.06, 0.04, 0x7a5a42, 4, false); b.limb([-2.2, 2.9, -Z - 0.14], [-1.0, 3.8, -Z - 0.12], 0.05, 0.04, 0x7a5a42, 4, false)
    const leaf = { n: 5, tones: [0x3f5f34, 0x4d7a3c, 0x6f9448] }; for (const [x, y, w, h] of [[-3.9, 3.9, 0.55, 0.5], [-3.2, 4.1, 0.6, 0.55], [-2.5, 4.2, 0.6, 0.6], [-1.8, 4.2, 0.6, 0.55], [-1.1, 4.1, 0.6, 0.5], [-0.5, 3.8, 0.45, 0.5], [-3.6, 3.2, 0.45, 0.45], [-2.3, 3.4, 0.5, 0.5], [-1.4, 3.4, 0.45, 0.5], [-2.6, 2.6, 0.38, 0.42], [-2.0, 1.9, 0.3, 0.35], [-2.35, 0.25, 0.4, 0.3]]) M.clump(b, x, y, -Z - 0.08, w, h, { ...leaf, seed: x * 3 + y })
  }
  // the kitchen's smoke hole under its own little roof
  b.at(15.2, 5.0, -14.4, () => { b.box(0, 0, 0, 0.9, 1.15, 1.5, b.level ? 0x4a2a1e : WARM, 'fblr'); if (b.level) for (const x of both) for (const z of both) b.box(x * 0.45, 0, z * 0.72, 0.14, 1.15, 0.14, V.wood, 'fblr'); for (const e of both) b.at(0, 1.42, 0, () => b.box(e * 0.42, 0, 0, 0.98, 0.1, 1.9, e > 0 ? 0xcf5935 : 0xe37c47, 'fblrtd'), 0, 1, 0, -e * 0.5) })
  // the porch: steps, two columns, benches for callers, a beamed ceiling, the great door's frame
  b.box(0, 0, Z + 0.12, 5.6, 0.16, 0.76, V.stone, 'flrt'); b.box(0, 0, Z - 0.05, 2 * O.x, F, 0.4, V.stone, 'ft'); b.box(0, O.top - 0.32, Z - 0.42, 2 * O.x, 0.32, 0.5, V.white, 'fbd')
  for (const [x, z] of porchCols) b.at(x, F, z, () => M.column(b, O.top - 0.32 - F, 0.25))
  if (!b.level) { b.quad([-O.x, 0.1, Z - 0.2], [O.x, 0.1, Z - 0.2], [O.x, O.top, Z - 0.7], [-O.x, O.top, Z - 0.7], 0x7a4030); for (const [q, s] of [[gaps.gate, 'r'], [gaps.lane, 'b'], [gaps.dineT, 'l'], [gaps.window, 'l'], [gaps.studyT, 'l'], [gaps.walk, 'l']]) { const at = (s === 'r' || s === 'f' ? 1 : -1) * (q.on === 'x' ? X : Z) * 0.997; pane(b, side(s, at), ...span(s, q.c - q.w / 2, q.c + q.w / 2), F + (q.low || 0), F + q.top, 0, q === gaps.window || q === gaps.dineT ? SHUT : 0x5a3022) } return }
  slab(b, -O.x, O.x, O.z, Z, F, V.stone); for (const e of both) { const s = e > 0 ? 'l' : 'r', m = side(s, e * O.x); M.painted(b, m, ...span(s, O.z, Z - 0.02), F, O.top - F, { style: 'first' }); put(b, e < 0 ? 'seatA' : 'seatB', () => { b.box(0, 0, 0, 0.5, 0.42, 1.4, V.stone, 'fblr'); b.box(0, 0.42, 0, 0.56, 0.08, 1.46, V.white, 'fblrt') }) }
  K.joists(b, (u, v, h) => [u, O.top - h, v], -O.x, O.x, O.z, Z - 0.6, { n: 6, deep: 0.2, wide: 0.22, color: V.wood, back: 0x9a6238 })
  M.painted(b, side('f', O.z), -O.x, O.x, F, O.top - F, { style: 'first', holes: M.holesIn(L, 'f', O.z, -O.x, O.x, F) }); M.wayFrame(b, gaps.front, F, { faces: 'f', wide: 0.34, trim: V.white, thick: 0.3 })
  for (const e of both) { M.tub(b, e * 3.35, 0, Z + 0.24, { seed: e, h: 1.35, r: 0.27 }); wallLamp(b, e * 2.95, 3.0, Z) }
  { const m = side('f', Z); for (const e of both) for (const [j, v] of [1.2, 1.85, 2.5, 3.15].entries()) { const p = e > 0 ? O.x + 0.12 : -5.9, w = 3.18, n = j % 2 ? 3 : 2; for (let i = 0; i < n; i++) K.framed(b, m, p + (w * i) / n + 0.03, p + (w * (i + 1)) / n - 0.03, v, v + 0.58, V.cream, b.jit(0xf7e8c4, 0.03), { t: 0.05, h: 0.03 }) } pane(b, m, -5.95, 5.95, 4.42, 4.86, 0.03, V.wine); K.vine(b, m, -5.9, 5.9, 4.46, 0.36, { bend: 0.62, color: V.cream, flower: V.ochre, h: 0.05 }) }
  // the owner's ways out: frames, and leaves folded back
  for (const k of ['walk', 'studyT', 'window', 'dineT']) M.wayFrame(b, gaps[k], F, { faces: 'b', trim: V.white }); M.wayFrame(b, gaps.gate, F, { faces: 'f', trim: V.tufa, cornice: false }); M.wayFrame(b, gaps.lane, F, { faces: 'b', trim: V.tufa, cornice: false })
  for (const [x, z] of dineCols) b.at(x, F, z, () => M.column(b, gaps.dineT.top, 0.2))
  b.quad([X, 0.01, gaps.gate.c + 1.6], [X + 0.75, 0.01, gaps.gate.c + 1.6], [X + 0.75, 0.01, gaps.gate.c - 1.6], [X, 0.01, gaps.gate.c - 1.6], V.stone); b.both(() => b.quad([X, F, gaps.gate.c + 1.5], [X + 0.8, 0.02, gaps.gate.c + 1.5], [X + 0.8, 0.02, gaps.gate.c - 1.5], [X, F, gaps.gate.c - 1.5], V.tufa)); b.box(gaps.lane.c, 0, -Z - 0.24, 2.8, 0.17, 0.48, V.stone, 'blrt')
  patch(b, side('b', -Z), -12.4, 2.0, 1.7, 1.2, 'mend', 0xe6cfa0); patch(b, side('r', X), -4.4, 1.9, 1.5, 1.1, 'rubble', 0x8f7353); patch(b, side('f', Z), -13, 1.9, 1.4, 0.9, 'mend', 0xf3dcae); patch(b, side('l', -X), -17.4, 1.5, 0.5, 2.6, 'crack')
  for (const [s, at, u, v] of [['r', X, gaps.gate.c + 2.2, 2.8], ['b', -Z, gaps.lane.c - 1.9, 2.5]]) { const p = side(s, at)(span(s, u, u)[0], v, 0); K.torch(b, p[0], p[1], p[2], faceY[s]) }
}

// ------------------------------------------------------------ the garden court, where the shrine of Liberty stood
function court(b) {
  const w = [-Q.x, Q.x, Q.z0, Q.z1], c = [-Q.col[0], Q.col[0], Q.col[1], Q.col[2]], hs = (s, at, a, e) => M.holesIn(L, s, at, a, e, F), high = 3.32
  M.colonnade(b, w, c, { nx: Q.n[0], nz: Q.n[1], y: F, h: Q.order, r: 0.23, top: Q.top })
  const [x0, x1, z0, z1] = c, e = 0.42
  for (const [a, d, f, g] of [[-Q.x, Q.x, Q.z0, z0 + e], [-Q.x, Q.x, z1 - e, Q.z1], [-Q.x, x0 + e, z0 + e, z1 - e], [x1 - e, Q.x, z0 + e, z1 - e]]) slab(b, a, d, f, g, F, 0xe9d3a4)
  if (!b.level) { slab(b, x0 + e, x1 - e, z0 + e, z1 - e, F - 0.02, 0xa9a860); for (const k of ['bedL', 'bedR', 'bedL2', 'bedR2']) { const [x, z, p, q] = things[k]; b.box(x, F, z, p, 0.5, q, 0x5f8a44, 'ft') } b.at(0, F, things.basin[1], () => b.lathe([[1.3, 0], [1.3, 0.45], [0, 0.4]], 6, V.white)); return }
  b.lit(0.16, () => M.gardenWall(b, side('f', Q.z0), -Q.x, Q.x, F + 0.1, F + high))
  for (const [s, at, a, d] of [['b', Q.z1, -Q.x, Q.x], ['r', -Q.x, Q.z0, Q.z1], ['l', Q.x, Q.z0, Q.z1]]) M.painted(b, side(s, at), ...span(s, a, d), F, high, { style: 'plain', holes: hs(s, at, a, d), foot: 0xa24a34, bay: 2.1 })
  for (const k of ['garden', 'studyG', 'dineG', 'storeG', 'kitchenG']) M.wayFrame(b, gaps[k], F, { faces: k === 'garden' ? 'b' : gaps[k].at < 0 ? 'f' : 'b' }) // the rooms leave these linings to the court
  for (const s of ['r', 'l']) { const at = s === 'r' ? -Q.x : Q.x, m = side(s, at); M.blindDoor(b, m, span(s, -16.4, -16.4)[0], F, 1.05, 2.1, { cloth: s === 'r' ? V.blue : V.wine }) }
  for (const [a, d, f, g] of [[x0 + 0.42, x1 - 0.42, z0 + 0.42, z0 + 0.56], [x0 + 0.42, x1 - 0.42, z1 - 0.56, z1 - 0.42], [x0 + 0.42, x0 + 0.56, z0 + 0.56, z1 - 0.56], [x1 - 0.56, x1 - 0.42, z0 + 0.56, z1 - 0.56]]) slab(b, a, d, f, g, F + 0.012, V.white)
  K.paving(b, { x0: x0 + e, x1: x1 - e, z0: z0 + e, z1: z1 - e, y: F - 0.005, nx: 5, nz: 5, joint: 0, color: () => b.jit(0xd8bb82, 0.05) })
  // four beds in box, for a garden in January: laurel, ivy, a few bulbs
  for (const [i, k] of ['bedL', 'bedR', 'bedL2', 'bedR2'].entries()) {
    const [x, z, p, q] = things[k], t = 0.24, y = F; slab(b, x - p / 2, x + p / 2, z - q / 2, z + q / 2, y + 0.06, SOIL)
    M.hedge(b, x - p / 2, x + p / 2, z + q / 2 - t, z + q / 2, y, 0.42); M.hedge(b, x - p / 2, x + p / 2, z - q / 2, z - q / 2 + t, y, 0.42); for (const s of both) M.hedge(b, s > 0 ? x + p / 2 - t : x - p / 2, s > 0 ? x + p / 2 : x - p / 2 + t, z - q / 2 + t, z + q / 2 - t, y, 0.42)
    if (i < 2) { M.clump(b, x - 0.6, y + 0.45, z, 0.45, 0.42, { seed: i }); M.clump(b, x + 0.65, y + 0.5, z, 0.5, 0.5, { seed: i + 3, tones: [0x35603a, 0x4d8042, 0x79a552] }) } else M.cypress(b, x + (i === 2 ? -0.7 : 0.7), y, z, 4.6 + i * 0.2, { seed: i, r: 0.5 })
    for (let j = 0; j < 7; j++) M.flower(b, x - p / 2 + 0.4 + ((p - 0.8) * j) / 6, y + 0.2 + 0.12 * fleck(j, i), z + 0.45 * (fleck(i, j) - 0.5), 0.11, [0xf6ead0, 0xf0c24a, 0x9a6ab0][(i + j) % 3])
  }
  b.at(0, F, things.basin[1], () => { b.lathe([[1.36, 0, 0.8], [1.36, 0.1], [1.2, 0.16], [1.2, 0.42], [1.32, 0.5], [1.32, 0.56], [1.08, 0.56], [1.06, 0.42]], 12, V.white); b.lit(0.3, () => b.lathe([[1.08, 0.46], [0, 0.46]], 12, V.water)); b.lathe([[0.16, 0.3], [0.1, 0.5], [0.09, 0.95], [0.42, 1.12], [0.46, 1.2], [0.1, 1.14], [0, 1.16]], 9, V.white); b.lit(0.4, () => { b.lathe([[0.04, 1.14], [0.05, 1.5], [0, 1.62]], 4, 0xe4f7ee); b.both(() => { for (let i = 0; i < 5; i++) { const a = (i * tau) / 5; b.quad([sin(a) * 0.45 - 0.03, 1.18, cos(a) * 0.45], [sin(a) * 0.45 + 0.03, 1.18, cos(a) * 0.45], [sin(a) * 0.6 + 0.05, 0.48, cos(a) * 0.6], [sin(a) * 0.6 - 0.05, 0.48, cos(a) * 0.6], 0xbfeee6) } }) }) })
  // Liberty's empty base: her name hacked away, two dowel holes, moss; round it the ghost of her platform in the ground
  slab(b, -1.3, 1.3, things.base[1] - 1.55, things.base[1] - 0.15, F + 0.004, 0xb39a72); for (const [a, d, f, g] of [[-1.3, -0.5, -1.55, -1.42], [0.2, 1.3, -1.55, -1.42], [-1.3, -1.17, -1.42, -0.5], [1.17, 1.3, -1.42, -0.15]]) b.box((a + d) / 2, F, things.base[1] + (f + g) / 2, d - a, 0.07, g - f, V.tufa)
  put(b, 'base', () => { b.box(0, 0, 0, 1.0, 0.16, 1.0, V.stone, 'fblrt'); b.box(0, 0.16, 0, 0.82, 0.7, 0.82, 0xe2cba0, 'fblr'); b.box(0, 0.86, 0, 0.98, 0.14, 0.98, V.stone, 'fblrtd'); for (const s of both) slab(b, s * 0.16 - 0.06, s * 0.16 + 0.06, -0.06, 0.06, 1.006, 0x4a3a30); b.tri([0.49, 1.004, 0.49], [0.49, 1.004, 0.1], [0.12, 1.004, 0.49], 0x9a8a5a); K.flatLetters(b, K.faceTo(0, -0.41, pi), 'LIB', -0.14, 0.42, 0.2, 0.42, { color: 0x8a5a3c, h: 0.012 }); pane(b, K.faceTo(0, -0.41, pi), 0.08, 0.37, 0.36, 0.68, 0.014, 0xc9ab7c); pane(b, K.faceTo(0, -0.41, pi), -0.41, 0.41, 0, 0.12, 0.012, 0x7d9250) }, 0)
  put(b, 'benchG', () => { b.box(0, 0.4, 0, 2.4, 0.1, 0.5, V.white, 'fblrtd'); for (const s of both) b.box(s * 0.9, 0, 0, 0.22, 0.4, 0.42, V.stone, 'fblr') })
  for (const [x, z] of ['tub1', 'tub2', 'tub3', 'tub4'].map((k) => things[k])) M.tub(b, x, F, z, { r: 0.26, h: 1.1, seed: x + z })
  for (const x of both) { K.torch(b, x * 2.4, F + 2.3, Q.z1, pi); K.torch(b, x * 7.4, F + 2.3, -11.4, -x * pi / 2) } lamp(b, 0, F + 2.6, Q.z0 + 1.2, 4, 0)
}

// ------------------------------------------------------------ the terrace over the Forum
function terrace(b) {
  const { x0, x1, z0, z1, rail, thick, foot, look, stair } = T, y2 = F + look.up, cx = (x0 + x1) / 2, run = stair.n * stair.tread + stair.land, half = stair.n / 2
  // the wall that holds it up: tufa, with buttresses
  const front = side('l', x0), ends = [['b', z0], ['f', z1]]
  const stone = (s, at, a, c, v0, v1) => { const [u0, u1] = span(s, a, c), m = side(s, at); b.level ? K.ashlar(b, m, u0, u1, v0, v1, V.tufa, { course: 0.75, block: 1.9 }) : pane(b, m, u0, u1, v0, v1, 0, V.tufa) }
  stone('l', x0, z0, look.z, foot, F); stone('l', x0, look.z, z1, foot, y2); stone('b', z0, x0, x1, foot, F); stone('f', z1, x0, x1, foot, y2); stone('r', x1, Z, z1, foot, y2)
  for (let i = 0, n = 7; i < n; i++) { const z = lerp(z0 + 0.6, z1 - 0.6, i / (n - 1)), t = z > look.z ? y2 - 0.25 : F - 0.25; b.box(x0 - 0.2, foot, z, 0.4, t - foot, 0.9, 0xa88c66, b.level ? 'fblt' : 'l') }
  if (!b.level) { slab(b, x0, x1, z0, stair.z, F, 0xe6cfa0); slab(b, x0, x1, look.z, z1, y2, 0xe6cfa0); b.quad([x0, F, stair.z], [x1, F, stair.z], [x1, y2, look.z], [x0, y2, look.z], V.stone); b.box(x0 + thick / 2, F, (z0 + stair.z) / 2, thick, rail, stair.z - z0, V.cream, 'lrt'); b.box(x0 + thick / 2, y2, (look.z + z1) / 2, thick, rail, z1 - look.z, V.cream, 'lrt'); b.box(cx, y2, z1 - thick / 2, x1 - x0, rail, thick, V.cream, 'fbt'); b.box(cx, F, z0 + thick / 2, x1 - x0, rail, thick, V.cream, 'fbt'); b.quad([x0, 0, stair.z], [x0, F + 0.9, stair.z], [x0, y2 + 0.9, look.z], [x0, 0, look.z], V.tufa); for (const [x, z] of [[x0 + 0.2, look.z + 0.1], [x0 + 0.2, z1 - 0.2], [x1 - 0.35, look.z + 0.1], [x1 - 0.35, z1 - 0.2]]) b.box(x, y2, z, 0.3, 2.6, 0.3, V.white, 'fl'); for (let i = 0; i < 5; i++) b.box(cx, y2 + 2.6, lerp(look.z + 0.2, z1 - 0.2, i / 4), x1 - x0 + 0.3, 0.18, 0.3, V.wood, 'ft'); return }
  K.paving(b, { x0: x0 + thick, x1, z0: z0 + thick, z1: stair.z, y: F, nx: 5, nz: 18, color: (i, j) => b.jit((i + j) % 2 ? 0xe9d6ac : 0xdcc08e, 0.03) }); K.paving(b, { x0: x0 + thick, x1, z0: look.z, z1: z1 - thick, y: y2, nx: 5, nz: 5, color: (i, j) => b.jit((i + j) % 2 ? 0xe9d6ac : 0xdcc08e, 0.03) })
  // a rail of stucco posts with crossed bars between, so that you see the Forum through it
  const fence = (s, at, a, c, y, ends = '') => { const m = side(s, at), [u0, u1] = span(s, a, c), n = max(1, round((u1 - u0) / 2.3)), P0 = (u, v, h) => m(u, y + v, h), mid = -thick / 2
    for (let i = 0; i <= n; i++) { const u = lerp(u0 + 0.17, u1 - 0.17, i / n), q = P0(u, 0, mid); b.box(q[0], q[1], q[2], 0.34, rail + 0.06, 0.34, V.cream, 'fblr'); b.box(q[0], q[1] + rail + 0.06, q[2], 0.44, 0.09, 0.44, V.white, 'fblrt') }
    for (const [v, k] of [[0, 0.2], [rail - 0.12, 0.12]]) { const q = P0((u0 + u1) / 2, v, mid), l = u1 - u0; s === 'l' || s === 'r' ? b.box(q[0], q[1], q[2], 0.22, k, l, V.stone, 'lrtd') : b.box(q[0], q[1], q[2], l, k, 0.22, V.stone, 'fbtd') }
    b.both(() => { for (let i = 0; i < n; i++) { const p = lerp(u0 + 0.34, u1 - 0.34, i / n), q = lerp(u0 + 0.34, u1 - 0.34, (i + 1) / n), w = (q - p) / 2; for (let j = 0; j < 2; j++) for (const d of [1, -1]) { const A = p + w * j, B = A + w; b.quad(P0(d > 0 ? A : B, 0.2, mid), P0(d > 0 ? A + 0.07 : B - 0.07, 0.2, mid), P0(d > 0 ? B : A, rail - 0.12, mid), P0(d > 0 ? B - 0.07 : A + 0.07, rail - 0.12, mid), V.cream) } } }) }
  fence('l', x0, z0, stair.z, F); fence('b', z0, x0, x1, F); fence('l', x0, look.z, z1, y2); fence('f', z1, x0, x1, y2); fence('b', look.z, x0, stair.x, y2); fence('r', x1, Z + 0.1, z1, y2)
  // the stair, and beside it a bank of planted boxes that climbs with it
  const step = (i) => { const y = F + (i + 1) * D.step, z = stair.z + i * stair.tread + (i >= half ? stair.land : 0), d = i === half - 1 ? stair.tread + stair.land : stair.tread; const X0 = stair.x, c = b.jit(V.stone, 0.03); b.quad([X0, y - D.step, z], [X0, y, z], [x1, y, z], [x1, y - D.step, z], c, 0.8, 1, 1, 0.8); slab(b, X0, x1, z, z + d, y, c) }
  for (let i = 0; i < stair.n; i++) step(i)
  const beds = 4, len = (look.z - stair.z) / beds
  for (let i = 0; i < beds; i++) { const z = stair.z + len * i, h = F + 0.75 + ((look.up - 0.1) * i) / beds, w = stair.x - x0; b.box((x0 + stair.x) / 2, F, z + len / 2, w, h - F, len, i % 2 ? STUCCO : V.cream, 'blrt'); slab(b, x0 + 0.2, stair.x - 0.2, z + 0.2, z + len, h + 0.012, SOIL); for (const [k, u] of [[0, 0.6], [1, 1.6], [2, 2.6]]) M.clump(b, x0 + u, h + 0.2, z + len * 0.55, 0.5, 0.3 + 0.08 * fleck(i, k), { seed: i * 3 + k, n: 5, tones: k % 2 ? [0x35603a, 0x4d8042, 0x79a552] : undefined }); for (let j = 0; j < 5; j++) M.flower(b, x0 + 0.4 + j * 0.58, h + 0.36, z + 0.42, 0.1, [0xf6ead0, 0xf0c24a, 0x9a6ab0][(i + j) % 3]) }
  // what stands on the walk
  for (const k of ['tubA', 'tubB', 'tubC', 'tubD']) { const [x, z] = things[k]; M.tub(b, x, F, z, { seed: z, h: 1.35 }) }
  const bench = (k, y) => put(b, k, () => { b.box(0, 0.4, 0, 0.5, 0.1, 2.6, V.white, 'fblrtd'); for (const s of both) b.box(0, 0, s * 0.95, 0.4, 0.4, 0.22, V.stone, 'fblr') }, 0, y); bench('seatT', F); bench('seatU', F); bench('seatL', y2)
  put(b, 'basinT', () => { b.box(0, 0, -0.1, 2.4, 0.55, 0.7, V.white, 'fblr'); slab(b, -1.2, 1.2, -0.45, 0.25, 0.55, V.white); b.lit(0.3, () => slab(b, -1.0, 1.0, -0.3, 0.12, 0.556, V.water)); b.box(0, 0, -0.38, 1.5, 1.75, 0.2, V.cream, 'fblrt'); b.at(0, 1.2, -0.28, () => K.pane(b, K.faceTo(0, 0), -0.3, 0.3, -0.3, 0.3, 0.02, V.wine)); b.at(0, 1.2, -0.24, () => b.lathe([[0.2, 0], [0.12, 0.16], [0, 0.22]], 6, V.terra), 0, 1, pi / 2); b.lit(0.4, () => b.limb([0, 1.1, -0.1], [0, 0.56, 0.02], 0.03, 0.045, 0xe4f7ee, 3, false)) })
  put(b, 'dial', () => { b.lathe([[0.32, 0, 0.8], [0.32, 0.1], [0.17, 0.2], [0.14, 0.75], [0.28, 0.85]], 8, V.white); b.box(0, 0.85, 0, 0.6, 0.32, 0.5, V.white, 'fblrt'); pane(b, K.faceTo(0, 0.25, 0), -0.24, 0.24, 0.9, 1.13, 0.01, 0x8a7a5a); for (let i = 0; i < 5; i++) b.quad([-0.2 + i * 0.1 - 0.008, 0.92, 0.27], [-0.2 + i * 0.1 + 0.008, 0.92, 0.27], [-0.1 + i * 0.05 + 0.006, 1.1, 0.27], [-0.1 + i * 0.05 - 0.006, 1.1, 0.27], V.white); b.limb([0, 1.17, 0], [0, 1.24, 0.24], 0.02, 0.01, V.bronze, 3, false) }, pi * 0.8, y2)
  // a light arbour over the lookout, its vine bare for winter
  { const X0 = x0 + thick / 2, X1 = x1 - 0.35, Z0 = look.z + 0.1, Z1 = z1 - thick / 2; for (const [x, z, y] of [[X0, Z0, rail + 0.15], [X0, Z1, rail + 0.15], [X1, Z0, 0], [X1, Z1, rail + 0.15]]) b.at(x, y2 + y, z, () => M.column(b, 2.55 - y, 0.12, { sides: 7 })); for (const x of [X0, X1]) b.box(x, y2 + 2.55, (Z0 + Z1) / 2, 0.16, 0.18, Z1 - Z0 + 0.5, V.wood, 'fblrtd'); for (let i = 0; i < 7; i++) b.box(cx, y2 + 2.73, lerp(Z0, Z1, i / 6), x1 - x0 + 0.3, 0.13, 0.12, V.pale, 'fblrtd')
    let at = [-18.4, y2, 19.3]; for (const q of [[-18.3, y2 + 1.4, 19.2], [-18.6, y2 + 2.75, 19.2], [-20, y2 + 2.95, 18.1], [-21.6, y2 + 2.92, 17.6], [-22.9, y2 + 2.95, 16.4]]) { b.limb(at, q, 0.055, 0.045, 0x7a5a42, 4, false); at = q } for (const [x, z, u, w] of [[-20, 18.1, -0.5, -1.4], [-21.6, 17.6, 0.6, 1.3], [-21, 17.8, 0.3, -1.6], [-22.9, 16.4, 0.7, -1.2]]) b.limb([x, y2 + 2.95, z], [x + u, y2 + 2.9, z + w], 0.03, 0.015, 0x7a5a42, 3, false) }
  for (const z of [-7.0, 1.55]) K.torch(b, x1, F + 2.4, z - 0.02, -pi / 2); lamp(b, -20.9, y2 + 2.2, 17, 4, 0.8); b.at(-20.95, y2 + 2.75, 17.0, () => { b.box(0, -0.5, 0, 0.03, 0.5, 0.03, V.bronze, 'fblr'); b.lathe([[0, -0.66], [0.16, -0.58], [0.18, -0.5], [0, -0.46]], 6, V.bronze); b.lit(1.6, () => b.at(0.12, -0.5, 0, () => b.lathe([[0.04, 0], [0.06, 0.07], [0, 0.2]], 4, C.flame))) })
  lamp(b, -20, F + 2.4, -17.6, 3, 0)
}

// ------------------------------------------------------------ the passage, the hall, its wings and the reception room
function hall(b) {
  const hs = (s, at, a, c) => M.holesIn(L, s, at, a, c, F), top = H.top - F
  // the passage from the street door: a floor of red mortar, timber stacked to bar the door
  slab(b, -W.x, W.x, W.z0, W.z1, F, 0xc87f5a); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -1.2 + i * 0.8, z = W.z0 + 0.4 + j * 0.7; slab(b, x - 0.05, x + 0.05, z - 0.05, z + 0.05, F + 0.01, V.white) }
  for (const s of ['r', 'l']) M.painted(b, side(s, s === 'r' ? -W.x : W.x), ...span(s, W.z0, W.z1), F, W.top - F, { style: 'first', seed: 3 }); pane(b, (u, v) => [u, W.top, v], -W.x, W.x, W.z0, W.z1, 0, 0x9a6238); M.painted(b, side('b', W.z1), -W.x, W.x, F, W.top - F, { style: 'work', holes: hs('b', W.z1, -W.x, W.x) })
  b.at(0, F, 15.94, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 1.5 }))
  // the hall
  M.room(b, [-H.x, H.x, H.z0, H.z1], F, top, { gaps: [...L, { on: 'z', at: H.z1, c: 0, w: 2 * W.x, top: W.top - F }], ceiling: false, walls: { style: 'first', foot: 0x5a2f2c }, floor: 0xf1e2bd })
  for (const [d, at, a, c] of [['f', H.z0, -H.x, H.x], ['b', H.z1, -H.x, H.x], ['r', -H.x, H.z0, H.z1], ['l', H.x, H.z0, H.z1]]) { const [u0, u1] = span(d, a, c); pane(b, side(d, at), u0, u1, H.top - 0.02, H.top + 0.24, 0.01, 0xd9bd8c) } // the wall behind the beam ends, up to the boards
  M.hallCeiling(b, [-H.x, H.x, H.z0, H.z1], H.open, H.top); M.pool(b, H.pool, F)
  for (const [s, at, a, c] of [['f', H.open[3], H.open[0], H.open[1]], ['b', H.open[2], H.open[0], H.open[1]], ['r', H.open[1], H.open[2], H.open[3]], ['l', H.open[0], H.open[2], H.open[3]]]) { const m = side(s, at); pane(b, (u, v, h) => m(-u, v, -h), ...span(s, a, c).map((q) => -q).reverse(), H.top - 0.02, 5.32, 0, V.cream) }
  { const [x0, x1, z0, z1] = [-H.x, H.x, H.z0, H.z1], o = 0.35; for (const [a, c, f, g] of [[x0 + o, x1 - o, z0 + o, z0 + o + 0.14], [x0 + o, x1 - o, z1 - o - 0.14, z1 - o], [x0 + o, x0 + o + 0.14, z0 + o, z1 - o], [x1 - o - 0.14, x1 - o, z0 + o, z1 - o]]) slab(b, a, c, f, g, F + 0.01, V.black); for (let i = 0; i < 26; i++) { const x = lerp(-5, 5, fleck(i, 1)), z = lerp(2.9, 13, fleck(i, 2)); if (Math.abs(x) < 2.6 && z > 5 && z < 11.4) continue; slab(b, x - 0.09, x + 0.09, z - 0.09, z + 0.09, F + 0.011, [0xa8321f, 0x5f8a6a, 0xe0a63c, 0x3a2a2a][i % 4]) } }
  for (const [s, z, cloth] of [['r', 7.3, V.blue], ['r', 11, V.wine], ['l', 11.4, V.green]]) M.blindDoor(b, side(s, s === 'r' ? -H.x : H.x), span(s, z, z)[0], F, 1.15, 2.3, { cloth })
  put(b, 'marble', () => { M.table(b, 1.7, 0.65, 0.85, { top: V.white, legs: 'stone' }); b.at(0.5, 0.85, 0, () => b.lathe([[0.1, 0], [0.2, 0.2], [0.08, 0.46], [0.13, 0.56]], 8, V.bronze)); b.at(-0.35, 0.85, 0.05, () => M.scroll(b, 0.46), 0.3); b.at(-0.5, 0.95, -0.02, () => M.scroll(b, 0.4), -0.2) })
  put(b, 'strongbox', () => M.chest(b, 1.2, 0.8, 0.8, { wood: 0x6d3c24 }), pi / 2); put(b, 'crateH', () => M.chest(b, 1.3, 0.8, 0.7, { open: 1.8, full: [V.papyrus, V.blue, V.white, V.wine] }), pi)
  // the empty niche: Minerva went to the Capitol in 58 BC
  b.at(H.x, F, things.shrine[1], () => { M.lararium(b, 1.5, 2.7, { empty: true }); b.at(0, 0, 0.55, () => K.swags(b, K.faceTo(0, 0.2), -0.7, 0.7, 2.0, 0.36, { wide: 1.4, color: 0x6f8a3c, disc: V.ochre })) }, -pi / 2)
  // the wings: elsewhere ancestors' masks hang here, but a new man has none to show
  M.wayFrame(b, gaps.alaL, F, {}); M.wayFrame(b, gaps.alaR, F, {}); M.wayFrame(b, gaps.back, F, { wide: 0.32, faces: 'f', trim: V.white })
  const wing = [6, A.right, A.z0, A.z1], walkR = [-X + D.t, -6, A.z0, A.z1]
  M.room(b, wing, F, A.top - F, { gaps: L, walls: { style: 'second', panels: [V.blue], foot: V.black, bay: 1.5 }, floor: 0xe6cfa0, dots: V.wine, beams: 'x' }); M.room(b, walkR, F, A.top - F, { gaps: L, walls: { style: 'plain', foot: V.wine }, floor: 0xd98f68, dots: V.white, beams: 'x' })
  put(b, 'ownbox', () => { b.box(0, 0, 0.1, 1.2, 1.0, 0.5, V.wood, 'flrt'); b.box(0, 1.0, 0.05, 1.0, 0.9, 0.34, 0x6d3c24, 'flrt'); pane(b, K.faceTo(0, 0.22), -0.42, 0.42, 1.08, 1.82, 0.012, 0x2a1712); for (const e of both) b.at(e * 0.5, 1.0, 0.22, () => b.box(e * 0.2, 0, 0, 0.4, 0.9, 0.05, V.wood, 'fblrt'), e * -0.8); b.tri([-0.6, 1.9, 0.26], [0.6, 1.9, 0.26], [0, 2.25, 0.26], V.ochre) }, -pi / 2) // a cupboard for a face, with nobody's face in it yet
  // the reception room: painted columns, the master's chair, the garden beyond
  M.room(b, [-R.x, R.x, R.z0, R.z1], F, R.top - F, { gaps: L, walls: { style: 'second', panels: [V.cinnabar, 0x24303c], foot: V.black, bay: 1.6 }, floor: 0xf1e2bd, beams: 'x', back: 0xd9b98a })
  for (const [r, c, o] of [[1.35, V.black, 0.01], [1.24, V.white, 0.014], [1.0, V.wine, 0.018], [0.9, V.ochre, 0.022], [0.55, V.blue, 0.026]]) b.at(0.4, F + o, -0.4, () => b.lathe([[r, 0], [0, 0]], 6, c))
  put(b, 'seatC', () => { M.chair(b, { seat: V.wine }); b.at(0.0, 0.62, 0.05, () => b.box(0, 0, 0, 0.5, 0.05, 0.4, 0xf6ead8, 'fblrt'), 0.3) }, pi / 2); put(b, 'chestR', () => M.chest(b, 1.7, 0.8, 0.8, { open: 1.75, full: [V.papyrus, V.wine, V.papyrus, V.blue, V.white] }), -pi / 2)
  M.curtain(b, (u, v, h) => side('b', H.z0 - 0.4)(u, v, h + 0.02), -2.5, 2.5, F + 0.05, F + 3.8, V.wine, { left: false, full: 0.22, n: 7 }); M.wayFrame(b, gaps.garden, F, { faces: 'f', lining: null })
  for (let i = 0; i < 2; i++) b.box(things.folded[0] - 0.07 + i * 0.13, F, things.folded[1], 0.07, 3.1, 0.8, V.wood, 'fblrt') // the garden doors, folded back
  K.torch(b, -H.x, F + 2.5, 9.2, pi / 2); K.torch(b, H.x, F + 2.5, 6.4, -pi / 2); K.torch(b, -13, F + 2.3, A.z1, pi); K.torch(b, -R.x, F + 2.6, 0.9, pi / 2); lamp(b, 3.4, F + 2.6, 12, 3.6, 0); lamp(b, 0, F + 2.6, 14.8, 3, 0); lamp(b, 8, F + 2.6, 3.7, 3, 0); lamp(b, 0, F + 3.2, -0.6, 3.4, 0); lamp(b, 0, F + 1.6, 8.2, 2, 0)
  put(b, 'well', () => M.wellHead(b)); put(b, 'lampH', () => K.lampStand(b, 1.9)); lamp(b, 4.6, F + 2.2, 5.6, 3.4, 0.8)
}

// ------------------------------------------------------------ the timber for the street door, ordered on 22 January: a piece of its own, so that it can be left out before
function barricade(b) {
  for (let i = 0; i < 3; i++) { const z = 13.95 + i * 0.34; b.limb([1.12, F, z], [1.3, F + 2.7 - 0.22 * i, z + 0.5], 0.095, 0.085, b.jit([V.pale, V.wood, V.pale][i], 0.05), 5) } b.limb([1.02, F + 0.1, 13.75], [1.02, F + 0.1, 15.55], 0.1, 0.09, V.wood, 5)
  for (const e of both) { b.box(e * 1.44, F + 1.35, 15.72, 0.2, 0.3, 0.16, 0x4a4744, 'fblrtd'); b.box(e * 1.44, F + 2.3, 15.72, 0.2, 0.3, 0.16, 0x4a4744, 'fblrtd') } // iron hooks for the bars
}

// ------------------------------------------------------------ Tiro's study
function study(b) {
  const [x0, x1, z0, z1] = [S.x0, S.x1, S.z0, S.z1], h = S.top - F, m = { r: side('r', x0), l: side('l', x1), f: side('f', z0), b: side('b', z1) }
  M.room(b, [x0, x1, z0, z1], F, h, { gaps: L, walls: { style: 'work', foot: 0x8c4a38, field: 0xf4e3bc }, floor: 0xd0906a, beams: 'z', back: 0xcfa873, beam: 0x94603a })
  for (let i = 0; i < 12; i++) for (let j = 0; j < 10; j++) { const x = lerp(x0 + 0.5, x1 - 0.5, i / 11), z = lerp(z0 + 0.5, z1 - 0.5, j / 9); slab(b, x - 0.035, x + 0.035, z - 0.035, z + 0.035, F + 0.008, V.white) } // red mortar set with white stones
  for (const k of ['studyN', 'studyT', 'studyG', 'window']) M.wayFrame(b, gaps[k], F, { faces: gaps[k].at < -10 ? 'f' : k === 'studyG' ? 'b' : 'fb', trim: V.wood, cornice: false, wide: 0.16, ...(k === 'studyN' ? {} : { lining: null }) })
  // the great window: a post in the middle, shutters folded back
  { const q = gaps.window, X0 = q.at; b.box(X0, F + q.low, q.c, 0.14, q.top - q.low, 0.14, V.wood, 'fblr'); for (const e of both) for (let i = 0; i < 2; i++) { const z = q.c + e * (q.w / 2 + 0.03 + i * 0.07), t = q.top - q.low; b.box(x0 + 0.33, F + q.low, z, 0.5, t, 0.055, i ? dim(SHUT, 0.85) : SHUT, 'fblrtd'); if (!i) for (const v of [0.12, 0.82]) b.box(x0 + 0.33, F + q.low + t * v, z - e * 0.035, 0.44, 0.12, 0.03, dim(SHUT, 0.7), 'fb') } } // in two folds, standing into the room
  // the desk under it, as long as the window; what lies on it are pieces of their own (deskRoll and so on)
  put(b, 'desk', () => {
    const w = 3.5, d = 0.95, t = 0.92; b.box(0, t - 0.1, 0, w, 0.1, d, V.wood, 'fblrtd'); for (const x of [-1.6, 0, 1.6]) for (const z of both) b.box(x, 0, z * 0.38, 0.11, t - 0.1, 0.11, 0x6d3c24, 'fblr'); b.box(0, 0.24, -0.2, w - 0.2, 0.06, 0.5, 0x6d3c24, 'fblrt')
    for (let i = 0; i < 5; i++) for (let k = 0; k < 2 + (i % 3); k++) b.box(-1.35 + i * 0.66, 0.3 + k * 0.07, -0.2, 0.42, 0.055, 0.34, k % 2 ? V.pale : 0x8a4c2c, 'fblrt')
  }, pi / 2)
  put(b, 'chair', () => { M.chair(b, { seat: V.blue }); b.at(-0.05, 0.95, -0.27, () => { b.box(0, -0.45, -0.1, 0.5, 0.62, 0.08, 0xb8743c, 'fblrt'); b.box(0.05, 0.12, 0, 0.44, 0.07, 0.3, 0xb8743c, 'fblrt') }) }, -pi / 2) // his cloak on the back of it
  // two walls of books
  b.at(things.booksN[0], F, z1, () => { M.bookcase(b, 5.4, 3.4, { nu: 9, nv: 7, seed: 2, full: 0.9 }) ; b.at(things.booksN[0] - things.ladder[0], 0, 0.45, () => M.ladder(b, 3.1, 0.75)) }, pi)
  b.at(things.booksS[0], F, z0, () => { M.bookcase(b, 6.0, 3.4, { nu: 10, nv: 7, seed: 5, full: 0.72 }); b.at(-1.9, 3.4, 0.22, () => bust(b, 0x8f6a3c)); b.at(0, 3.4, 0.22, () => twoHeads(b)); b.at(1.9, 3.4, 0.22, () => bust(b, 0xf2e6cc)) })
  // the wall of quick writing: whitened boards over the bed, one line in red
  { const a = -0.9, w = 4.3, y0 = F + 1.12, y1 = F + 3.55, [u] = span('l', a, a); for (let i = 0; i < 4; i++) pane(b, m.l, u - w / 2 + (w * i) / 4 + 0.015, u - w / 2 + (w * (i + 1)) / 4 - 0.015, y0, y1, 0.05, b.jit(0xfaf0d8, 0.02)); for (const [p, q, r, s] of [[-w / 2 - 0.09, w / 2 + 0.09, y1, y1 + 0.1], [-w / 2 - 0.09, w / 2 + 0.09, y0 - 0.1, y0], [-w / 2 - 0.09, -w / 2, y0, y1], [w / 2, w / 2 + 0.09, y0, y1]]) { pane(b, m.l, u + p, u + q, r, s, 0.09, V.wood) } b.box(x1 - 0.1, y0 - 0.13, a, 0.2, 0.05, w, V.wood, 'fblrtd')
    M.shorthand(b, m.l, [u - w / 2 + 0.12, u + w / 2 - 0.12, y0 + 0.08, y1 - 0.08], 13, 6, { seed: 4, hot: [4], out: 0.06, thick: 0.024 }) }
  put(b, 'bed', () => { M.couch(b, 2.3, { wide: 1.0, cloth: 0x5a7a86, stripe: V.cream, head: 1, cushions: 0 }); b.at(0.8, 0.7, 0, () => b.blob(0, 0, 0, 0.2, 0.11, 0.38, V.white, 6)); b.box(-0.28, 0.6, 0, 1.6, 0.06, 0.98, 0xb8743c, 'fblrt'); b.box(0.38, 0.655, 0, 0.3, 0.02, 0.99, V.cream, 'fblrt'); for (const e of both) pane(b, K.faceTo(0, e * 0.5, e > 0 ? 0 : pi), e > 0 ? -1.08 : -0.52, e > 0 ? 0.52 : 1.08, 0.24, 0.64, 0.02, 0xb8743c); b.box(-0.85, 0.66, 0, 0.36, 0.1, 0.6, 0x5a7a86, 'fblrt') }, -pi / 2)
  // the sorting table: letters in heaps, a basket for each town
  put(b, 'sort', () => { const t = 0.9; M.table(b, 2.7, 1.2, t, { legs: V.oak }); for (let i = 0; i < 4; i++) b.at(-0.95 + i * 0.62, t, -0.28, () => { b.lathe([[0.17, 0, 0.8], [0.23, 0.2], [0.21, 0.22]], 8, 0xc09a58); M.rollsUp(b, 0.2, 0.08, { n: 8, seed: i, long: 0.24 }); b.box(0, 0.05, 0.235, 0.18, 0.12, 0.012, [V.tag, V.blue, V.ochre, V.green][i], 'f') }); for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) M.sheet(b, (u, v, o) => [u, t + 0.012 + k * 0.012 + o, -v], -1.05 + 0.31 * i + k * 0.02, -0.03 - k * 0.02, 0.27, 0.36, { lines: k ? 4 : 0, o: 0, seal: k && i % 2 ? V.tag : 0 }); for (let i = 0; i < 5; i++) slab(b, 0.86, 1.1, -0.5 + i * 0.09, -0.45 + i * 0.09, t + 0.01, i % 2 ? V.papyrus : V.tag); b.at(1.2, t, -0.12, () => { b.lathe([[0.06, 0], [0.09, 0.1], [0.07, 0.13], [0, 0.11]], 7, [V.terra, V.terra, 0xd8a850]); b.limb([0, 0.08, 0], [0.12, 0.27, 0.04], 0.012, 0.016, V.pale, 3, false) }); b.at(1.15, t, 0.3, () => M.tablet(b, 0.26, 0.34)) })
  put(b, 'capsaA', () => M.bookBox(b, 0.28, 0.46, { seed: 2 })); put(b, 'capsaC', () => M.bookBox(b, 0.22, 0.4, { open: false })); put(b, 'capsaB', () => M.bookBox(b, 0.24, 0.42, { seed: 4 }))
  put(b, 'trunk', () => M.chest(b, 1.1, 0.75, 0.66), -pi / 2)
  // letters pegged on cords across the room, a cord for each road
  for (const [i, c] of cords.entries()) M.letterLine(b, c.from, c.to, c.n, { seed: i * 7 + 3, gap: c.free, sag: c.sag, w: 0.36, h: 0.5 })
  // the lamp that never goes out, a striped rug, the cat on the letters
  slab(b, -14.3, -10.1, -3.95, -1.1, F + 0.014, 0x96403a); for (const e of both) for (const [o, w, c] of [[0.0, 0.1, V.cream], [0.22, 0.2, V.blue], [0.5, 0.08, V.ochre], [0.66, 0.08, V.ochre], [0.86, 0.16, V.blue]]) { const x = -12.2 + e * (2.1 - o - w / 2); slab(b, x - w / 2, x + w / 2, -3.95, -1.1, F + 0.019, c) }
  b.at(-11.85, F + 0.93, -1.86, () => cat(b, 0xd08a48), 0.4)
  put(b, 'lampS', () => K.lampStand(b, 2.0)); lamp(b, things.lampS[0], F + 2.3, things.lampS[1] - 0.05, 5.5, 0.9); lamp(b, -16.5, F + 1.5, -0.3, 3.6, 0); lamp(b, -12.4, F + 2.5, -2.4, 4.5, 0); K.torch(b, x1, F + 2.4, -3.42, -pi / 2, { power: 4 }); lamp(b, -10.4, F + 2.4, -4.8, 3, 0)
}
function cat(b, coat = 0x8a7a6a) { b.at(0, 0.09, 0, () => b.blob(0, 0, 0, 0.26, 0.11, 0.17, coat, 8)); b.blob(0.2, 0.13, 0.1, 0.09, 0.08, 0.08, dim(coat, 1.15), 6); for (const e of both) b.at(0.2 + e * 0.05, 0.19, 0.1, () => b.lathe([[0.03, 0], [0, 0.07]], 3, dim(coat, 0.7))); b.limb([-0.22, 0.05, 0.05], [0.05, 0.05, 0.2], 0.035, 0.025, dim(coat, 0.8), 4, false); for (const x of [-0.12, 0, 0.1]) b.at(x, 0.192, 0, () => slab(b, -0.02, 0.02, -0.08, 0.08, 0.008, dim(coat, 0.6))) } // asleep
// The things on his desk and one more letter, each drawn at the origin: gallery/plan/cicero.js says where they go (desk.tidy, desk.untidy, pegs)
const own = (fn) => (b) => b.lit(0.07, () => fn(b))
const deskRoll = own((b) => M.scroll(b, 0.5)), deskTablets = own((b) => M.tablet(b, 0.3, 0.42)), deskLetter = own((b) => M.sheet(b, (u, v, o) => [u, 0.012 + o, -v], 0, 0.25, 0.32, 0.5, { lines: 6, o: 0, seal: V.tag }))
const deskPens = own((b) => { M.inkwell(b); b.at(0.34, 0, -0.04, () => { b.lathe([[0.07, 0], [0.09, 0.2], [0.07, 0.2]], 7, V.terra); for (let i = 0; i < 4; i++) b.limb([0, 0.05, 0], [sin(i * 1.7) * 0.08, 0.38, cos(i * 1.7) * 0.08], 0.011, 0.008, V.pale, 3, false) }) })
function deskLamp(b) { M.deskLamp(b, 1.15); lamp(b, 0.14, 0.6, 0, 1, 0.5) }
const letter = own((b) => M.sheet(b, (u, v, o) => [u, v, o], 0, 0, 0.37, 0.54, { lines: 5, o: 0, seal: V.tag, twoSided: true, color: 0xfaecc4 }))
const bust = (b, c) => { b.box(0, 0, 0, 0.26, 0.12, 0.24, 0x6d3c24, 'fblrt'); b.lathe([[0.07, 0.12], [0.2, 0.2], [0.22, 0.32], [0.07, 0.42], [0.075, 0.48]], 7, c); b.blob(0, 0.62, 0.01, 0.12, 0.16, 0.14, c, 7); b.at(0, 0.5, 0.09, () => b.lathe([[0, -0.08], [0.09, 0.02], [0.08, 0.1]], 5, dim(c, 0.7))); b.box(0, 0.6, 0.14, 0.04, 0.07, 0.05, c, 'flrd') }
function twoHeads(b) { b.box(0, 0, 0, 0.3, 0.42, 0.28, V.white, 'fblrt'); for (const e of both) b.at(e * 0.1, 0.62, 0, () => { b.blob(0, 0, 0.0, 0.13, 0.18, 0.14, 0xf2e6cc, 7); b.box(0, -0.02, 0.13, 0.04, 0.07, 0.05, 0xf2e6cc, 'flrd'); if (e > 0) { b.at(0, 0.04, 0, () => b.lathe([[0.16, 0], [0.14, 0.12], [0, 0.18]], 7, V.bronze)); b.box(0, 0.2, 0, 0.05, 0.16, 0.34, V.tag, 'fblrt') } else b.at(0, 0.06, 0, () => b.lathe([[0.2, 0], [0.13, 0.06], [0, 0.14]], 8, V.pale)) }, e * 0.7) } // Hermes and Minerva back to back, as Atticus found for him

// ------------------------------------------------------------ the dining room
function dining(b) {
  M.room(b, [N.x0, N.x1, N.z0, N.z1], F, N.top - F, { gaps: L, walls: { style: 'second', panels: [V.cinnabar, 0xd89a34], foot: V.black, bay: 1.9 }, floor: 0xf3e6c4, dots: V.black, beams: 'z', back: 0xd9b98a, beam: 0x7a4030 })
  for (const k of ['dineT', 'dineG']) M.wayFrame(b, gaps[k], F, { faces: k === 'dineT' ? 'f' : 'b', trim: V.white, lining: null })
  // the floor: a border, and a picture where the couches leave it free
  const line = (x0, x1, z0, z1, t, c, y) => { for (const [a, e, f, g] of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) slab(b, a, e, f, g, F + y, c) }
  line(N.x0 + 0.3, N.x1 - 0.3, N.z0 + 0.3, N.z1 - 0.3, 0.14, V.black, 0.01); line(-16.4, -13.2, -13.8, -10.5, 0.1, V.wine, 0.012); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) slab(b, -16.2 + i * 0.56, -16.2 + (i + 1) * 0.56, -13.6 + j * 0.58, -13.6 + (j + 1) * 0.58, F + 0.012, [V.black, V.ochre, V.wine][(i * 2 + j) % 3])
  put(b, 'couchA', () => M.couch(b, 4.2, { wide: 1.1, head: 1 })); put(b, 'couchB', () => M.couch(b, 2.6, { wide: 1.1, head: 0, cloth: 0x2c5566, cushions: 2 }), -pi / 2); put(b, 'couchC', () => M.couch(b, 4.2, { wide: 1.1, head: -1 }), pi)
  put(b, 'tableD', () => { M.roundTable(b, 0.5, 0.62, {}); b.at(0, 0.62, 0, () => { b.lathe([[0.24, 0], [0.29, 0.05], [0, 0.03]], 9, 0xd8d2c4); for (const [x, z, c] of [[0.08, 0, 0x8fae3c], [-0.07, 0.07, 0xc8402c], [0, -0.1, 0xc8402c], [-0.09, -0.05, 0x8fae3c]]) b.blob(x, 0.1, z, 0.075, 0.075, 0.075, c, 5) }); b.at(0.33, 0.62, 0.18, () => b.lathe([[0.05, 0], [0.02, 0.09], [0.09, 0.16], [0.09, 0.2]], 7, 0xd8d2c4)) })
  put(b, 'fireD', () => { for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([sin(a) * 0.34, 0, cos(a) * 0.34], [sin(a) * 0.26, 0.62, cos(a) * 0.26], 0.05, 0.04, V.bronze, 4) } b.lathe([[0.1, 0.52, 0.6], [0.34, 0.62], [0.42, 0.8], [0.34, 0.8], [0, 0.72]], 9, [V.bronze, V.bronze, V.bronze, 0x3a2420]); b.lit(1.5, () => { for (let i = 0; i < 7; i++) b.blob(sin(i * 2.4) * 0.2 * (i ? 1 : 0), 0.78, cos(i * 2.4) * 0.2 * (i ? 1 : 0), 0.09, 0.06, 0.09, i % 2 ? C.ember : 0xb83a1c, 4) }) }); lamp(b, things.fireD[0], F + 1.15, things.fireD[1], 4, 0.6)
  put(b, 'lampD', () => K.lampStand(b, 1.95)); lamp(b, things.lampD[0], F + 2.3, things.lampD[1], 5, 0.9); K.torch(b, -13.2, F + 2.6, N.z1, pi, { power: 4 }); lamp(b, -9.6, F + 2.7, -9.4, 4, 0)
  for (const e of both) { const s = side('r', N.x0), u = -(gaps.dineT.c + e * 3.05); M.curtain(b, s, e > 0 ? u - 0.02 : u + 0.02, e > 0 ? u + 2.6 : u - 2.6, F + 0.05, F + 3.5, V.wine, { full: 0.24, n: 5, out: 0.14 }) }
}

// ------------------------------------------------------------ the gate room, where the house packs, and the kitchen
function service(b) {
  const g = [G.x0, G.x1, G.z0, G.z1], k = [KI.x0, KI.x1, KI.z0, KI.z1], h = G.top - F
  M.room(b, g, F, h, { gaps: L, walls: { style: 'work', foot: 0x8c5a40 }, floor: 0xcfae7c, tiles: 1.15, beams: 'x', back: 0xa87444 }); M.room(b, k, F, h, { gaps: L, walls: { style: 'work', foot: 0x7a4a34, field: 0xe9cf9c }, floor: 0xc58e64, tiles: 0.9, beams: 'x', back: 0x8a5a38 })
  for (const q of ['storeG', 'kitchenG']) M.wayFrame(b, gaps[q], F, { faces: 'f', trim: V.wood, cornice: false, wide: 0.16, lining: null }); M.wayFrame(b, gaps.kitchenS, F, { trim: V.wood, cornice: false, wide: 0.16 }); M.wayFrame(b, gaps.gate, F, { faces: 'b', trim: V.wood, cornice: false, lining: null }); M.wayFrame(b, gaps.lane, F, { faces: 'f', trim: V.wood, cornice: false, wide: 0.16, lining: null })
  b.at(17.12, F, gaps.gate.c, () => M.leaves(b, gaps.gate.w, gaps.gate.top, { open: 3.06, color: 0x6d3c24 }), pi / 2); b.at(things.leafK[0], F, -18.05, () => b.box(0, 0, 0.62, 0.08, 2.6, 1.2, 0x8a4c2c, 'fblrt'))
  // packing: chests, rolled hangings, jars in straw, the cart half loaded, the timber for the doors
  put(b, 'chestA', () => M.chest(b, 1.6, 0.9, 0.8)); b.at(16.3, F + 0.8, -9.4, () => M.chest(b, 1.0, 0.6, 0.45, { wood: V.pale }), 0.12); put(b, 'chestB', () => M.chest(b, 1.3, 0.85, 0.75, { open: 1.8, full: [V.wine, V.white, V.ochre, V.blue] })); put(b, 'chestC', () => M.chest(b, 1.2, 1.1, 0.8, { wood: 0x6d3c24 }), -pi / 2)
  b.at(16.45, F + 0.8, -2.0, () => { for (const [x, z, c] of [[-0.3, 0, V.wine], [0.05, 0.05, V.blue], [-0.12, 0, V.ochre]].map((q, i) => [q[0], q[1], q[2], i])) b.at(x + 0.1, (c === V.ochre ? 0.24 : 0), z - 0.6, () => b.lathe([[0, 0], [0.15, 0], [0.15, 1.3], [0, 1.3]], 7, c), 0, 1, pi / 2) })
  for (let i = 0; i < 6; i++) amphora(b, 8.5 + i * 0.6, F, -1.6 + (i % 2) * 0.12, 0.95, i % 2 ? P.clay : P.clayPale)
  { const x = G.x0, y = F + 1.75; b.box(x + 0.17, y, -3.2, 0.34, 0.07, 2.6, V.pale, 'fblrtd'); for (let i = 0; i < 6; i++) b.at(x + 0.17, y + 0.07, -4.3 + i * 0.44, () => (i % 2 ? M.scroll(b, 0.36, 0.08, { color: [V.blue, V.wine, V.ochre][i >> 1], tie: V.cream }) : b.lathe([[0.08, 0], [0.13, 0.14], [0.06, 0.26], [0.09, 0.32]], 7, i ? V.terra : V.bronze)), pi / 2)
    const m = side('f', G.z0); bar(b, m, 13.6, F + 2.1, 17, F + 2.1, 0.08, 0.06, V.wood); for (const [i, c] of [0xb8743c, V.wine, 0x5a7a86, V.cream].entries()) b.both(() => { const u = 14 + i * 0.85; b.quad(m(u - 0.26, F + 0.95, 0.12), m(u + 0.28, F + 0.9, 0.16), m(u + 0.1, F + 2.08, 0.1), m(u - 0.1, F + 2.08, 0.1), c); b.quad(m(u + 0.0, F + 0.92, 0.18), m(u + 0.12, F + 0.9, 0.18), m(u + 0.05, F + 2.0, 0.13), m(u - 0.02, F + 2.0, 0.13), dim(c, 0.75)) }) } // cloaks for the road
  b.at(things.woodK[0], F, things.woodK[1], () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) b.limb([-0.55, 0.12 + r * 0.2, -0.58 + r * 0.11 + i * 0.225], [0.55, 0.12 + r * 0.2, -0.58 + r * 0.11 + i * 0.225], 0.11, 0.1, b.jit(0x8a6242, 0.08), 5) }) // firewood by the hearth
  b.at(things.heap[0], F, things.heap[1], () => { // bedding and a dining couch taken apart, stacked by the wall
    for (const [x, y, c] of [[-0.3, 0.24, 0xd8c8a0], [0.24, 0.24, 0x5a7a86], [-0.03, 0.68, 0xb8743c]]) b.at(x, y, -1.05, () => { b.lathe([[0, 0], [0.26, 0], [0.26, 1.35], [0, 1.35]], 8, c); for (const v of [0.3, 1.0]) b.lathe([[0.275, v], [0.275, v + 0.07]], 8, V.oak) }, 0, 1, pi / 2)
    b.at(-0.25, 0.0, 0.8, () => { b.box(0, 0, 0, 0.12, 1.7, 0.75, V.wood, 'fblrt'); for (const y of [0.1, 1.45]) for (const z of both) b.at(0.06, y, z * 0.28, () => b.lathe([[0.06, 0], [0.09, 0.1], [0.04, 0.2], [0.07, 0.3], [0, 0.32]], 5, V.bronze), 0, 1, 0, -pi / 2) }); b.at(0.3, 0, 0.85, () => M.stool(b), 0.3)
  }); sack(b, 12.0, F, -9.0, 0.3, 1); sack(b, 11.2, F, -9.15, 1.2, 0.9)
  put(b, 'beams', () => { for (let i = 0; i < 6; i++) b.box(0, 0.04 + 0.22 * Math.floor(i / 2) , -0.13 + (i % 2) * 0.26, 2.7 - 0.2 * fleck(i, 1), 0.2, 0.23, b.jit(V.pale, 0.08), 'fblrt') })
  put(b, 'cart', () => { const w = 2.6, d = 1.2, y = 0.62; b.box(0, y, 0, w, 0.1, d, V.wood, 'fblrtd'); for (const e of both) { b.box(0, y + 0.1, e * (d / 2 - 0.03), w, 0.34, 0.06, V.pale, 'fblrt'); b.at(-0.1, 0.52, e * (d / 2 + 0.1), () => { b.at(0, 0, -0.05, () => { b.lathe([[0.5, 0], [0.5, 0.1]], 12, 0x4a4744); b.lathe([[0, 0.1], [0.5, 0.1]], 12, V.wood); b.lathe([[0.5, 0], [0, 0]], 12, V.wood); b.lathe([[0.1, 0.1], [0.08, 0.2], [0, 0.2]], 6, V.bronze) }, 0, 1, pi / 2) }); b.limb([w / 2, y + 0.05, e * 0.35], [w / 2 + 1.0, 0.1, e * 0.35], 0.05, 0.045, V.wood, 4) }
    b.at(-0.75, y + 0.1, 0, () => M.chest(b, 0.85, 0.75, 0.6)); b.at(0.2, y + 0.1, 0.1, () => M.bookBox(b, 0.28, 0.5, { seed: 7 })); b.at(0.25, y + 0.1, -0.32, () => M.bookBox(b, 0.22, 0.42, { open: false })); sack(b, 0.85, y + 0.1, 0, 0.4, 0.9); b.at(-0.75, y + 0.7, 0, () => K.figure(b, 'toga', { fine: 0.6 }), 0.8, 0.8) }, pi)
  K.torch(b, 12, F + 2.4, G.z0, 0); K.torch(b, 17.2, F + 2.4, -3.6, -pi / 2); lamp(b, 12.6, F + 2.6, -5.5, 4, 0)
  // the kitchen: a long raised hearth with charcoal, a bread oven, the pots on their feet, hams on a rail
  put(b, 'hearth', () => { const w = 5.0, d = 1.15, t = 0.9; b.box(0, 0, 0, w, t, d, 0xd8b98a, 'flr'); slab(b, -w / 2, w / 2, -d / 2, d / 2, t, 0xb0603c); for (let i = 0; i < 3; i++) { const x = -1.7 + i * 1.35; b.lit(0.4, () => pane(b, K.faceTo(0, d / 2), x - 0.38, x + 0.38, 0.06, 0.5, 0.012, 0x3a2018)); b.lit(0.4, () => b.at(x, 0.5, d / 2 + 0.012, () => b.lathe([[0.38, 0], [0, 0]], 8, 0x3a2018, -pi / 2, pi / 2), 0, 1, -pi / 2)) } b.lit(1.5, () => { for (let i = 0; i < 9; i++) b.blob(-1.2 + 0.23 * (i % 5) + 0.05 * i, t + 0.05, -0.1 + 0.18 * (i % 3), 0.12, 0.07, 0.1, i % 3 ? C.ember : 0x8a2a18, 4) })
    for (const [x, s, c] of [[-1.05, 1, 0x4a3a34], [-0.35, 0.8, 0xb8643c]]) b.at(x, t + 0.05, 0.05, () => { for (let i = 0; i < 3; i++) b.limb([sin(i * 2.1) * 0.18, 0, cos(i * 2.1) * 0.18], [sin(i * 2.1) * 0.16, 0.24, cos(i * 2.1) * 0.16], 0.02, 0.02, 0x4a4744, 3, false); b.at(0, 0.24, 0, () => b.lathe([[0.1, 0], [0.24, 0.1], [0.22, 0.28], [0.26, 0.32], [0.2, 0.3], [0, 0.26]], 8, c), 0, s) })
    b.at(1.75, t, -0.05, () => { b.lathe([[0.66, 0], [0.64, 0.4], [0.42, 0.78], [0, 0.92]], 9, 0xc98a5a); b.lit(0.9, () => b.at(0, 0, 0.6, () => pane(b, K.faceTo(0, 0), -0.22, 0.22, 0.04, 0.38, 0.03, 0x6a2414))) }) }, -pi / 2)
  put(b, 'tableK', () => { M.table(b, 2.4, 1.0, 0.86, { top: V.pale, legs: V.oak }); for (const [x, z, c, r] of [[-0.8, 0.1, 0xd99145, 0.17], [-0.45, -0.15, 0xd99145, 0.17], [0.1, 0.15, 0x86a13a, 0.13], [0.28, 0.0, 0x86a13a, 0.12]]) b.blob(x, 0.86 + r * 0.5, z, r, r * 0.6, r, c, 6); b.at(0.8, 0.86, 0, () => b.lathe([[0.12, 0], [0.24, 0.12], [0.26, 0.16], [0, 0.08]], 8, V.terra)) }); put(b, 'sinkK', () => { b.box(0, 0, 0, 2.0, 0.8, 0.7, 0xd8b98a, 'flr'); b.box(0, 0.8, 0, 2.06, 0.1, 0.74, V.stone, 'flrt'); b.lit(0.2, () => slab(b, -0.7, 0.3, -0.2, 0.22, 0.906, V.water)); b.at(0.7, 0.9, 0, () => b.lathe([[0.1, 0], [0.18, 0.2], [0.08, 0.38], [0.12, 0.46]], 7, V.bronze)) })
  for (let i = 0; i < 4; i++) amphora(b, 8.3 + (i % 2) * 0.1, F, -17.6 + i * 0.58, 0.95, i % 2 ? P.clayPale : P.clay)
  { const x = KI.x1, y = F + 2.05; b.box(x - 0.16, y, -14.6, 0.32, 0.07, 4.4, V.pale, 'fblrtd'); for (let i = 0; i < 9; i++) b.at(x - 0.17, y + 0.07, -16.6 + i * 0.5, () => (i % 3 === 1 ? b.at(0, 0.2, 0, () => b.lathe([[0.2, 0], [0.17, 0.03], [0, 0.05]], 8, V.terra), 0, 1, 0, 1.3) : b.lathe([[0.07, 0], [0.14, 0.12], [0.13, 0.24], [0.08, 0.3], [0.11, 0.34]], 7, [V.terra, 0xb8643c, 0x9a5a34][i % 3])), i); for (let i = 0; i < 5; i++) b.at(x - 0.06, y - 0.5, -16.2 + i * 0.75, () => { b.box(0, 0.12, 0, 0.03, 0.34, 0.05, V.bronze, 'flb'); b.at(-0.02, 0, 0, () => b.lathe([[0.05 + 0.04 * (i % 3), 0], [0.13 + 0.03 * (i % 3), 0], [0.12, 0.05], [0, 0.06]], 8, V.bronze), 0, 1, 0, pi / 2) }) }
  { const y = F + 2.95; bar(b, side('f', KI.z0 + 0.4), 8.6, y, 13, y, 0.07, 0.04, V.wood); for (let i = 0; i < 6; i++) { const x = 9.2 + i * 0.66; b.at(x, y, KI.z0 + 0.42, () => { b.box(0, -0.25, 0, 0.02, 0.25, 0.02, P.rope, 'fblr'); if (i % 2) b.lathe([[0, -0.85], [0.13, -0.68], [0.11, -0.42], [0, -0.24]], 6, 0x9a4632); else for (let j = 0; j < 4; j++) b.blob(((j % 2) - 0.5) * 0.1, -0.3 - j * 0.1, 0, 0.08, 0.075, 0.08, 0xf0dcae, 4) }) } }
  lamp(b, 15.8, F + 1.6, -15.2, 6, 0.8); K.torch(b, 7.8, F + 2.3, -11.6, pi / 2); lamp(b, 12, F + 2.6, -14, 3.5, 0)
}

// ------------------------------------------------------------ closes the shell while the rooms are away
function shut(b) {
  const f = (k, at, s, fn) => { const q = gaps[k], [u0, u1] = span(s, q.c - q.w / 2, q.c + q.w / 2); fn(side(s, at), u0, u1, F + (q.low || 0), F + q.top) }
  if (b.level) b.at(0, F, 16.05, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 0 })); else return slab(b, -5.6, 5.6, 2.2, 13.8, F, 0xe6cfa0), slab(b, -1.5, 1.5, 6.2, 10.2, F + 0.12, V.water)
  b.at(X - 0.18, F, gaps.gate.c, () => M.leaves(b, gaps.gate.w, gaps.gate.top, { open: 0, color: 0x6d3c24 }), pi / 2); b.at(gaps.lane.c, F, -Z + 0.2, () => M.leaves(b, gaps.lane.w, gaps.lane.top, { open: 0, studs: false })); b.at(-X + 0.2, F, gaps.walk.c, () => M.leaves(b, gaps.walk.w, gaps.walk.top, { open: 0, studs: false }), pi / 2); b.at(-X + 0.2, F, gaps.studyT.c, () => M.leaves(b, gaps.studyT.w, gaps.studyT.top, { open: 0, studs: false }), pi / 2)
  for (const [k, n] of [['window', 4], ['dineT', 6]]) f(k, -X + 0.24, 'l', (m, u0, u1, v0, v1) => { for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n), c = lerp(u0, u1, (i + 1) / n); pane(b, m, a + 0.02, c - 0.02, v0, v1, 0, b.jit(SHUT, 0.05)); for (const [p, q] of [[0.08, 0.46], [0.54, 0.92]]) pane(b, m, a + 0.12, c - 0.12, lerp(v0, v1, p), lerp(v0, v1, q), 0.03, dim(SHUT, 1.25)) } })
  for (const k of ['garden', 'studyG', 'dineG', 'storeG', 'kitchenG']) { const q = gaps[k], s = q.on === 'z' ? 'b' : q.at < 0 ? 'r' : 'l'; f(k, q.at + (q.on === 'z' ? 0 : q.at < 0 ? 0 : 0), s, (m, u0, u1, v0, v1) => pane(b, m, u0, u1, v0, v1, 0, V.wood)) }
  // the hall as it looks through its skylight
  b.lit(0.25, () => slab(b, -H.x, H.x, H.z0, H.z1, F - 0.01, 0xf1e2bd)); M.pool(b, H.pool, F); for (const [s, at, a, c] of [['f', H.z0, -H.x, H.x], ['b', H.z1, -H.x, H.x], ['r', -H.x, H.z0, H.z1], ['l', H.x, H.z0, H.z1]]) { const m = side(s, at), [u0, u1] = span(s, a, c); b.lit(0.25, () => pane(b, m, u0, u1, F, 5.1, 0, 0xc98a5a)); pane(b, m, u0, u1, F, F + 0.9, 0.01, 0x5a2f2c) } M.hallCeiling(b, [-H.x, H.x, H.z0, H.z1], H.open, H.top)
}

// ------------------------------------------------------------ the gallery's painted city: ground by the house, the slope, and the Forum where the plan has it, seen from this terrace (model axes)
function valley(b) {
  const low = -24.2, g = 0xb9b070, q = (x0, x1, z0, z1, y, c) => slab(b, x0, x1, z0, z1, y, c)
  q(-17.6, 60, -80, -18.5, -0.02, 0xc4b478); q(-17.6, 60, 18.5, 80, -0.02, 0xc9b684); q(17.6, 60, -18.5, 18.5, -0.02, 0xc4b478); q(-17, 60, 25, 28.5, 0.0, 0x8a837a); b.quad([-24.2, -4.6, -120], [-24.2, -4.6, 170], [-17.6, -0.02, 170], [-17.6, -0.02, -120], g)
  for (let i = 0; i < 12; i++) { const z0 = -120 + i * 25, z1 = z0 + 25, x = (z) => -46 - 5 * sin(z * 0.05); b.quad([x(z0), low, z0], [x(z1), low, z1], [-24.2, -4.6, z1], [-24.2, -4.6, z0], b.jit(0x9fa860, 0.06)) }
  q(-700, -40, -500, 600, low - 0.03, 0xd3b88a); q(-150, -62, 128, 232, low + 0.02, 0xe4d2ae)
  for (let i = 0; i < 26; i++) M.clump(b, -30 - 12 * fleck(i, 1), -9 - 8 * fleck(i, 1), -100 + 240 * fleck(i, 2), 2 + 1.6 * fleck(i, 3), 2.2, { seed: i, n: 5 })
  const block = (x, z, w, d, h, yaw, kind, c = 0xf0dfb8, y = low) => b.at(x, y, z, () => { // kind: 't' temple with columns, 'h' hall with a tiled roof, 'r' round
    const T0 = 0xc65c36, base = kind === 't' ? 3 : 0.6, body = h * 0.72; if (kind === 'r') { b.lathe([[w * 0.5, 0], [w * 0.5, 1.5], [w * 0.42, 1.5], [w * 0.42, body], [w * 0.5, body], [0, h]], 14, [V.stone, V.stone, 0xd8b98a, V.white, T0]); return }
    b.box(0, 0, 0, w, base, d, V.stone, 'fblrt'); if (kind === 't') { b.box(0, base, -d * 0.12, w * 0.72, body - base, d * 0.66, dim(c, 0.86), 'fblr'); const n = 6; for (let i = 0; i < n; i++) b.at(lerp(-w * 0.42, w * 0.42, i / (n - 1)), base, d * 0.44, () => b.lathe([[0.6, 0], [0.5, body - base]], 5, V.white)); for (let i = 1; i < 6; i++) for (const e of both) b.at(e * w * 0.42, base, lerp(d * 0.44, -d * 0.42, i / 6), () => b.lathe([[0.6, 0], [0.5, body - base]], 4, V.white)); b.box(0, body, 0, w * 0.96, h * 0.06, d * 0.96, V.white, 'fblrd') } else { b.box(0, base, 0, w * 0.96, body - base, d * 0.96, c, 'fblr'); for (const [L0, D0, f] of [[w, d, 0], [w, d, pi]]) b.at(0, 0, 0, () => { const n = round(L0 / 4.5); for (let i = 0; i < n; i++) pane(b, K.faceTo(0, D0 * 0.485), lerp(-L0 / 2, L0 / 2, (i + 0.25) / n), lerp(-L0 / 2, L0 / 2, (i + 0.75) / n), base + 0.4, body * 0.62, 0, 0x7a4a34) }, f) }
    const r = body + (kind === 't' ? h * 0.06 : 0), X0 = w / 2 + 0.5, Z0 = d / 2 + 0.5, along = kind === 't' || d > w; b.both(() => { if (along) { for (const e of both) { b.quad([e * X0, r, Z0], [e * X0, r, -Z0], [0, h, -Z0], [0, h, Z0], e > 0 ? T0 : dim(T0, 0.9)); b.tri([-w / 2, r, (e * d) / 2], [w / 2, r, (e * d) / 2], [0, h - 0.4, (e * d) / 2], c) } } else for (const e of both) { b.quad([X0, r, e * Z0], [-X0, r, e * Z0], [-X0, h, 0], [X0, h, 0], e > 0 ? T0 : dim(T0, 0.9)); b.tri([(e * w) / 2, r, -d / 2], [(e * w) / 2, r, d / 2], [(e * w) / 2, h - 0.4, 0], c) } })
  }, yaw)
  // [x, z, width, depth, height, turn, kind], from plan/v3.3.3/landmarks.json, turned into the model's axes
  for (const a of [[-60, 146, 22, 34, 19, 2.09, 't'], [-70, 243, 18, 32, 17, 2.09, 't'], [-100, 276, 28, 21, 21, 2.67, 't'], [-72, 120, 15, 15, 9, 0, 'r'], [-93, 125, 20, 15, 9, 2.09, 'h'], [-59, 87, 29, 15, 8, 2.09, 'h'], [-159, 171, 55, 29, 15, 2.09, 'h'], [-142, 216, 24, 30, 21, 2.09, 'h'], [-38, 199, 65, 31, 15, 2.09, 'h'], [-103, 196, 16, 7, 3, 2.09, 'h', V.white]]) block(...a)
  b.at(-22, low, 330, () => { b.lathe([[95, 0, 0.8], [80, 14], [66, 26], [0, 26]], 11, [0x9c8a5c, 0xa8a060, 0xc9b684]) }); block(-25, 327, 46, 56, 26, 2.65, 't', 0xf0dfb8, low + 26); block(-100, 303, 70, 19, 26, 2.67, 'h', 0xd8bf92, low + 4)
  for (let i = 0; i < 150; i++) { const x = -105 - 330 * fleck(i, 1), z = -190 + 620 * fleck(i, 2); if (x > -172 && z > 120 && z < 300) continue; const w = 12 + 9 * fleck(i, 3), d = 11 + 6 * fleck(i, 4), h = 8 + 9 * fleck(i, 5), y = low; b.at(x, y, z, () => { b.box(0, 0, 0, w, h, d, [0xe9cfa0, 0xe2b98a, 0xf0dcb4, 0xd9a47c][i % 4], 'fblr'); b.both(() => { for (const e of both) { b.quad([-w / 2 - 0.5, h, e * (d / 2 + 0.6)], [w / 2 + 0.5, h, e * (d / 2 + 0.6)], [w / 2 + 0.5, h + 2.6, 0], [-w / 2 - 0.5, h + 2.6, 0], e > 0 ? 0xc65c36 : 0xb04e2e); b.tri([(e * w) / 2, h, -d / 2], [(e * w) / 2, h, d / 2], [(e * w) / 2, h + 2.4, 0], 0xe2b98a) } }) }, fleck(i, 6) * 0.8 + 0.3) }
  for (let i = 0; i < 9; i++) b.at(-560 + 60 * fleck(i, 1), low, -420 + i * 125, () => b.lathe([[130, 0], [90, 24 + 16 * fleck(i, 2)], [0, 34 + 20 * fleck(i, 2)]], 7, [0xa9a878, 0xb8b088]), i)
}

export default {
  id: 'cicero', kind: 'grand', name: 'Cicero\'s House', sub: 'Town mansion on the Palatine, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'Cicero wrote in 62 BC that he had bought Crassus’s house for three and a half million sesterces, and joked that he was now so deep in debt he would join a conspiracy.' },
    { kind: 'known', text: 'In court he said the house stood “full in view of well-nigh the whole city”. An earlier owner of the site told his architect to build so that everybody could see whatever he did.' },
    { kind: 'known', text: 'When Cicero was driven out in 58 BC his enemy Clodius had the house pulled down and put up a shrine of Liberty. Cicero said the statue was a courtesan’s, taken from a tomb in Greece.' },
    { kind: 'known', text: 'On 22 January 49 BC he wrote home: have the house secured with barricades and a watch. His wife and daughter stayed in Rome until the end of the month and joined him by the sea on 2 February.' },
    { kind: 'known', text: 'Before he left Rome in 58 BC he carried his statue of Minerva to the Capitol. The empty niche for her is our idea.' },
    { kind: 'likely', text: 'Cicero trained quick writers for the Senate, and later writers name his secretary Tiro as the inventor of the signs. In January 49 BC Tiro lay ill in Greece, so his study waits for him.' },
    { kind: 'likely', text: 'Book rolls in cupboards with coloured title tags: Cicero asked a friend for parchment to make such tags for his library by the sea.' },
    { kind: 'guessed', text: 'The plan, exact spot and view. No trace of the house is identified, so the rooms follow real ones of the time. Tiro’s study and Liberty’s base in the garden are our inventions.' },
  ],
  pieces: {
    house: { w: 36, d: 38, draw: house, versions: ['near', 'far'], reach: 7 }, court: { w: 15, d: 16, draw: court, versions: ['near', 'far'], reach: 7 }, terrace: { w: 6.6, d: 39, draw: terrace, versions: ['near', 'far'], ground: 0.2, reach: 7 }, shut: { w: 36, d: 38, draw: shut, versions: ['near', 'far'] },
    hall: { w: 27, d: 19, draw: hall, versions: ['near'], reach: 7 }, study: { w: 10, d: 8, draw: study, versions: ['near'], reach: 6, cell: 0.2 }, dining: { w: 10, d: 8, draw: dining, versions: ['near'], reach: 6 }, service: { w: 10, d: 18, draw: service, versions: ['near'], reach: 6 },
    barricade: { w: 3.2, d: 2.2, draw: barricade, versions: ['near'], reach: 5 },
    ...Object.fromEntries(Object.entries({ deskRoll, deskTablets, deskPens, deskLamp, deskLetter, letter }).map(([k, draw]) => [k, { w: 0.6, d: 0.6, draw, versions: ['near'], cell: 0.08, reach: 2 }])),
    valley: { w: 700, d: 700, draw: valley, versions: ['near'], ground: 0 },
  },
}
