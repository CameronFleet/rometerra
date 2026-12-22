// Quintus Cicero's house on the Palatine, January 49 BC. Outside: `house`. Rooms, loaded with the way in: `hall`, and `burnt`, the room the fire left. `shut` closes the shell while they are away.
// `yard` is ground for the gallery only. All measures come from D in gallery/plan/quintus.js. Sources and guesses: sources/quintus.md.
import { C, dim, pi, lamp, casement as win, patch, pitched, hipped, slope, fleck, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, F, gaps, things } from '../gallery/plan/quintus.js'
const { V, side, span } = M, { pane, slab } = K, both = [-1, 1], { sin, cos } = Math, lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i)
const { X, Z, wing: W, right: R, back: B, walk: Q, way: Y, hall: H, burnt: U } = D, L = Object.values(gaps)
const FRESH = 0xfff2cf, CREAM = 0xf0d9a6, RED = 0xa8402c, SHUT = 0x4f8a5a, BLACK = 0x3b3430, COAL = 0x241f1e, NEW = 0xe0ae6c, TILE = { pitch: 1.3, row: 1.8, out: 0.42 }
const put = (b, k, fn, yaw = 0) => b.at(things[k][0], F, things[k][1], fn, yaw)
const wall = (b, ...a) => M.outerWall(b, L, ...a)

// ------------------------------------------------------------ outside
function house(b) {
  const w = (u, v, x = 0.8, y = 1.15, leaf = 'open', hue = SHUT) => win(u, v, x, y, leaf, hue), bare = { foot: null }
  // the wing that burnt: smoked stone at the foot, boarded windows, and over each a tongue of soot that fades into fresh plaster
  const boards = (m, u, w0, v0, v1, real) => { if (!real) { pane(b, m, u - w0 / 2, u + w0 / 2, v0, v1, b.level ? 0.02 : 0.08, 0x1f1a19); if (!b.level) return; for (const e of both) bar(b, m, u + e * (w0 / 2 + 0.08), v0, u + e * (w0 / 2 + 0.08), v1, 0.18, 0.07, 0x3a2f2a); bar(b, m, u - w0 / 2 - 0.2, v1 + 0.09, u + w0 / 2 + 0.2, v1 + 0.09, 0.2, 0.09, 0x2a2220); for (let i = 0; i < 3; i++) bar(b, m, u - w0 / 2 - 0.06, v0 + 0.25 + i * 0.5, u + w0 / 2 + 0.06, v0 + 0.25 + i * 0.5 + 0.12 * (fleck(i, u) - 0.5), 0.26, 0.08, b.jit(NEW, 0.08), 0.02) } else if (!b.level) { pane(b, m, u - w0 / 2, u + w0 / 2, v0, v1, 0.08, 0x6a4a34) } }
  for (const [s, at, a, c, wins, burnt] of [['f', W.z1, W.x0, W.x1, [w(-11.4, 4.6, 0.6, 0.8, 'lattice'), w(-6.6, 4.6, 0.6, 0.8, 'lattice')], [[-9, 2.2, 1.625, 3.325, 2.5, 1], [-11.45, 1.1, 1.7, 3.2, 1.5], [-6.55, 1.1, 1.7, 3.2, 1.25]]], ['l', W.x0, 0.2, W.z1, [w(8.6, 4.6, 0.6, 0.8, 'lattice'), w(5.2, 4.6, 0.6, 0.8, 'lattice')], [[10.4, 2.2, 1.625, 3.325, 2.5, 1], [13.7, 1.1, 1.7, 3.2, 2.1], [6.9, 1.1, 1.7, 3.2, 1.8], [3.3, 1.1, 1.7, 3.2, 1.3]]]]) {
    wall(b, s, at, a, c, 0, W.top, FRESH, wins, bare); const m = side(s, at), [p, q] = span(s, a, c), hs = M.holesIn(L, s, at, a, c, F)
    if (b.level) K.ashlar(b, (u, v, h) => m(u, v, h + 0.07), p, q, 0, 1.2, 0x8a7663, { holes: hs, course: 0.4, block: 1.05, vary: 0.13 }); else pane(b, m, p, q, 0, 1.2, 0.06, 0x7d6a59)
    for (const [z, w0, v0, v1, h, real] of burnt) { const [u] = span(s, z, z); boards(m, u, w0, v0, v1, real); M.plume(b, m, u, v1 + (real ? 0.05 : 0.02), w0 * (real ? 1.75 : 2.2), Math.min(h, W.top - v1 - 0.1), FRESH, { seed: Math.abs(z), k: 0.08 }) }
  }
  // the middle and the right wing, finished; the owner wanted few gables, so the roofs are hipped
  wall(b, 'l', -5.4, W.z1, Z, 0, 5, CREAM, [], { foot: RED }); wall(b, 'f', Z, -5.4, 5.4, 0, 5, CREAM, [w(-3.7, 2.5, 0.65, 0.8, 'lattice'), w(3.7, 2.5, 0.65, 0.8, 'lattice')], { foot: RED })
  wall(b, 'f', Z, 5.4, X, 0, R.top, FRESH, [w(7.6, 2.0, 0.85, 1.25), w(11.3, 2.0, 0.85, 1.25)], { foot: RED }); wall(b, 'r', X, B.z1, Z, 0, R.top, FRESH, [w(3.2, 2.2), w(7.8, 2.2, 0.8, 1.15, 'half'), w(12.4, 2.2)], { foot: RED })
  // the sitting rooms behind, under the high roof
  wall(b, 'r', X, B.z0, B.z1, 0, B.top, CREAM, [w(-3.6, 4.0)], { foot: RED }); wall(b, 'l', -X, B.z0, B.z1, 0, B.top, CREAM, [w(-3.6, 4.0, 0.8, 1.15, 'shut')], { foot: RED }); wall(b, 'f', B.z1, 5.4, X, 4.0, B.top, CREAM, [], bare); wall(b, 'f', B.z1, -5.4, 5.4, 4.8, B.top, CREAM, [], bare); wall(b, 'f', B.z1, -X, W.x0, 0, B.top, CREAM, [], bare)
  wall(b, 'b', B.z0, -X, X, 0, B.top, FRESH, [w(-10, 1.6, 1.0, 1.4), w(-6, 1.6, 1.0, 1.4), w(-2, 0.35, 1.2, 2.3, 'half'), w(2, 0.35, 1.2, 2.3, 'shut'), w(6, 1.6, 1.0, 1.4), w(10, 1.6, 1.0, 1.4)], { foot: RED })
  // walls that rise over the front roof
  wall(b, 'r', W.x1, B.z1, W.z1, 4.7, W.top, FRESH, [], bare); wall(b, 'f', 11.7, -5.4, 5.4, 4.9, 5.7, CREAM, [], bare); wall(b, 'r', 5.4, B.z1, 11.7, 4.2, 5.7, CREAM, [], bare)
  for (const [x, z, t, sx, sz] of [[X, Z, R.top, 1, 1], [X, B.z0, B.top, 1, -1], [-X, B.z0, B.top, -1, -1]]) M.cornerStones(b, x, z, t, sx, sz)
  // roofs
  M.ringRoof(b, [-5.8, 5.8, -0.2, 12.0], [-3.7, 3.7, 2.1, 9.9], H.open, 5.6, 6.5, H.yi, { pitch: 1.3, row: 1.7 }); M.gutter(b, H.open, H.yi, { spouts: [2, 2] })
  hipped(b, (W.x0 + W.x1) / 2, 5.2, W.x1 - W.x0, 20.4, W.top, { rise: 0.36, ...TILE }); hipped(b, (5.4 + X) / 2, 6.2, X - 5.4, 20.4, R.top, { rise: 0.34, ...TILE })
  pitched(b, 0, (B.z0 + B.z1) / 2, 2 * X, B.z1 - B.z0, B.top, { rise: 0.36, end: 0.38, color: FRESH, ...TILE, vent: false })
  slope(b, (u, s, h) => [lerp(-5.8, 5.8, u), lerp(4.85, 5.85, s) + 0.08 + h, lerp(Z + 0.42, 11.6, s)], 11.6, 5.3, { pitch: 1.3, row: 1.7 }); if (b.level) for (const e of both) b.both(() => b.tri([e * 5.6, 4.9, Z + 0.3], [e * 5.6, 4.9, 11.7], [e * 5.6, 5.8, 11.7], CREAM))
  // the lower colonnade the high roof slopes to, and its strip of garden
  slope(b, (u, s, h) => [lerp(X - 0.2, -X + 0.2, u), lerp(3.55, 5.0, s) + 0.08 + h, lerp(Q.z - 0.42, B.z0, s)], 2 * X - 0.4, 4.1, { pitch: 1.3, row: 2 })
  b.box(0, Q.h, Q.col, 2 * X - 0.8, 0.34, 0.44, V.white, b.level ? 'fblrd' : 'b'); for (let i = 0; i < Q.n; i++) b.at(lerp(-X + 0.9, X - 0.9, i / (Q.n - 1)), 0.16, Q.col, () => M.column(b, Q.h - 0.16, 0.22, { sides: 8 }))
  slab(b, -X, X, Q.z, B.z0, 0.16, 0xd9b98a); if (b.level) { b.box(0, 0, Q.z, 2 * X, 0.16, 0.12, V.stone, 'b'); K.joists(b, (u, v, h) => [u, 3.3 - h, v], -X + 0.3, X - 0.3, Q.col + 0.2, B.z0, { n: 15, deep: 0.16, wide: 0.16, color: V.wood, back: 0xcfa06a }) }
  const G = 2.7, zb = -16.4; for (const [s, at, a, c] of [['b', zb, -X, X], ['l', -X, zb, B.z0], ['r', X, zb, B.z0]]) { wall(b, s, at, a, c, 0, G, CREAM, [], { foot: RED }) } for (const [s, at, a, c] of [['f', zb + 0.36, -X, X], ['r', -X + 0.36, zb, B.z0], ['l', X - 0.36, zb, B.z0]]) pane(b, side(s, at), ...span(s, a, c), 0, G, 0, 0xe8c48e)
  b.box(0, G, zb + 0.18, 2 * X + 0.1, 0.14, 0.56, 0xc55230, 'fblrt'); for (const e of both) b.box(e * (X - 0.18), G, (zb + B.z0) / 2, 0.56, 0.14, B.z0 - zb - 0.6, 0xc55230, 'lrt')
  slab(b, -X + 0.3, X - 0.3, zb + 0.3, Q.z, 0.02, 0xa9a45c)
  if (b.level) { for (const e of both) { M.hedge(b, Math.min(e * 1.6, e * 12), Math.max(e * 1.6, e * 12), -12.6, -12.2, 0, 0.45); M.cypress(b, e * 11.6, 0, -14.6, 5.2, { seed: e }) } for (let i = 0; i < 7; i++) M.clump(b, -9 + i * 3, 0.4, -14.6 + 0.6 * sin(i * 2), 0.7, 0.6, { seed: i, n: 5 }) }
  // the scaffold round the burnt corner, taller than the roof
  const lifts = [2.35, 4.4, 6.3]; M.scaffold(b, side('f', W.z1), W.x0 - 1.25, W.x1 - 1.0, lifts, { reach: 1.25, ladder: [-7.6, 0], bay: 2.4, near: 0.3 }); M.scaffold(b, side('l', W.x0), 7.4, W.z1 - 0.1, lifts, { reach: 1.2, bay: 2.6, near: 0.3 })
  // the street door
  if (!b.level) { b.box(0, 0, Z + 0.3, 3.8, 0.16, 0.56, V.stone, 'ft'); return }
  b.box(0, 0, Z + 0.28, 3.8, 0.16, 0.56, V.stone, 'flrt'); M.wayFrame(b, gaps.front, F, { faces: 'f', wide: 0.34, trim: V.white }); for (const e of both) { K.torch(b, e * 2.3, 2.9, Z, 0); M.tub(b, e * 2.35, 0, Z + 0.3, { r: 0.24, h: 1.2, seed: e }) }
  M.plume(b, side('f', Z), 0, F + 3.72, 4.6, 0.62, CREAM, { k: 0.3, seed: 5, from: 0.8 }) // the street door was scorched too
  { const m = side('f', Z); pane(b, m, -5.4, 5.4, 4.2, 4.62, 0.03, V.wine); K.vine(b, m, -5.3, 2.2, 4.24, 0.34, { bend: 0.62, color: V.cream, flower: V.ochre, h: 0.05 }); K.vine(b, m, 2.4, 5.2, 4.24, 0.34, { bend: 0.62, color: 0xc06a50, flower: 0xc06a50, h: 0.045 }) } // the frieze is painted as far as the money went
  for (const k of ['winF', 'winL']) M.wayFrame(b, gaps[k], F, { faces: k === 'winF' ? 'f' : 'b', trim: BLACK, sill: BLACK, lining: 0x5a4a40, cornice: false, wide: 0.2 })
  // what builders leave: buckets on a rope, a lime heap, blocks, new tiles
  b.at(-13.0, 0, 16.3, () => { b.limb([0, 7.3, 0], [0.0, 7.3, 0.6], 0.06, 0.05, V.wood, 5); b.box(0, 3.1, 0.5, 0.03, 4.2, 0.03, 0xb99a63, 'fblr'); b.at(0, 2.75, 0.5, () => b.lathe([[0.13, 0], [0.19, 0.34], [0.15, 0.32]], 7, V.wood)) }); b.at(-6.3, 0, 16.2, () => { b.lathe([[0.7, 0], [0.4, 0.3], [0, 0.42]], 7, 0xfaf0dc); b.limb([0.2, 0.2, 0.1], [0.75, 1.2, -0.3], 0.025, 0.025, V.wood, 4) }); for (const [i, l] of [6.2, 9.0, 8.2].entries()) b.box(-13.4 + (i % 2) * 0.1, i === 2 ? 0.4 : 0, l, 0.7, 0.4, 1.2, b.jit(V.tufa, 0.06), 'fblrt', i * 0.1)
  for (const [x, v] of [[-11.6, 2.42], [-8.0, 4.47]]) b.at(x, v, 16.0, () => { b.lathe([[0.2, 0], [0.26, 0.26], [0.22, 0.24], [0, 0.22]], 7, [V.wood, V.wood, 0xfaf0dc]); b.box(0.6, 0, 0, 0.5, 0.18, 0.34, 0xd97a4a, 'fblrt') }) ; patch(b, side('f', Z), 9.4, 1.55, 1.3, 0.7, 'mend', 0xf3dcae)
  { const m = side('f', W.z1); b.both(() => { const u = -9.9, h = 1.32; b.quad(m(u, 4.65, h), m(u + 1.7, 4.55, h + 0.02), m(u + 1.7, 5.45, h - 0.02), m(u, 5.5, h), 0xe8d3a4) }) } // a mat on the rail against sun and dust
}

// ------------------------------------------------------------ the hall: new, bare, and half painted
function hall(b) {
  const r = H.r, top = H.top - F, hs = (s, at, a, c) => M.holesIn(L, s, at, a, c, F)
  slab(b, -Y.x, Y.x, Y.z0, Y.z1, F, 0xcf9a72); for (const s of ['r', 'l']) M.painted(b, side(s, s === 'r' ? -Y.x : Y.x), ...span(s, Y.z0, Y.z1), F, Y.top - F, { style: 'work', field: 0xf8ecca, foot: RED }); pane(b, (u, v) => [u, Y.top, v], -Y.x, Y.x, Y.z0, Y.z1, 0, 0xc98f56); M.painted(b, side('b', Y.z1), -Y.x, Y.x, F, Y.top - F, { style: 'work', foot: RED, holes: hs('b', Y.z1, -Y.x, Y.x) }); b.at(0, F, 15.98, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 1.5, color: 0x9a5a34 }))
  M.room(b, r, F, top, { gaps: [...L, { on: 'z', at: r[3], c: 0, w: 2 * Y.x, top: Y.top - F }], ceiling: false, skip: 'fr', walls: { style: 'work', field: 0xf8ecca, foot: 0xd9b083 }, floor: 0xe2c698 })
  M.hallTop(b, r, H.open, H.top, H.yi, { back: 0xd9a868, beam: 0xb07a48, crown: 0xf0dcb0 }); M.pool(b, H.pool, F, { line: null })
  // the wall behind: painted on the left, still red chalk on the right
  const m = side('f', r[2]), red = 0xc2543a, lines = (u, v, p, q) => bar(b, m, u, v, p, q, 0.035, 0.012, red); M.vista(b, m, r[0], 0.1, F, top, { bay: 1.75, scenes: ['tholos', 'sea', 'grove'], closed: [V.cinnabar, 0x2f6a72], seed: 0 })
  K.skin(b, m, 0.1, r[1], F, F + top, 0xf6e8c4, { du: 1.7, dv: 1.6, vary: 0.05 }); const y = F + top; for (const v of [F + 1.0, F + 1.1, F + top * 0.8, F + top * 0.86]) lines(0.1, v, 5.1, v)
  for (let i = 1; i < 4; i++) { const u = 0.1 + i * 1.7, t = F + top * 0.8; for (const e of both) lines(u + e * 0.12, F + 1.1, u + e * 0.12, t); lines(u - 0.2, F + 1.2, u + 0.2, F + 1.2) } { const p = (a) => [0.95 + 0.42 * sin(a), 2.6 + 0.5 * cos(a)]; for (let i = 0; i < 8; i++) lines(...p(i * pi / 4), ...p((i + 1) * pi / 4)); lines(0.5, 1.7, 1.4, 1.7); lines(2.3, 1.9, 3.3, 2.1); lines(2.3, 1.9, 2.5, 1.6); lines(2.5, 1.6, 3.1, 1.6); lines(3.1, 1.6, 3.3, 2.1); lines(2.8, 1.95, 2.8, 3.1); lines(2.8, 3.1, 3.4, 2.2); lines(4.0, 1.6, 4.8, 3.6); lines(4.8, 1.6, 4.0, 3.6) } pane(b, m, 0.1, 1.6, F, F + 1.0, 0.015, V.wine) // the first colour of the foot is on
  // the left wall: a finished stretch, then a stretch of rough first coat
  const l = side('r', r[0]), sp = (z0, z1) => span('r', z0, z1), mid = 5.6; M.painted(b, l, ...sp(r[2], mid), F, top, { style: 'second', panels: [V.cinnabar, 0x2f6a72], bay: 1.7 }); K.skin(b, l, ...sp(mid, r[3]), F, F + top, 0xd9b98a, { holes: hs('r', r[0], r[2], r[3]), du: 1.8, dv: 1.6, vary: 0.05 })
  for (let i = 0; i < 26; i++) { const z = lerp(mid + 0.3, 11, fleck(i, 1)), v = lerp(0.6, 4.6, fleck(i, 2)); if (Math.abs(z - gaps.burnt.c) < 1.7 && v < 3.9) continue; const [u] = sp(z, z); pane(b, l, u - 0.06, u + 0.06, v, v + 0.13, 0.015, 0xb08c60) } // pecked, so that the next coat holds
  for (const z of [2.6, 9.4]) { const q = side('l', r[1]), [u] = span('l', z, z); M.blindDoor(b, q, u, F, 1.15, 2.3, { cloth: z < 5 ? V.green : 0, trim: V.pale }) }
  // the floor: a black and white border, laid half way round
  for (const [a, c, e, f] of [[-4.7, 4.7, 1.0, 1.14], [-4.7, -4.56, 1.14, 10.6], [-4.7, 0.2, 10.6, 10.74], [4.56, 4.7, 1.14, 5.0]]) slab(b, a, c, e, f, F + 0.01, V.black); for (let i = 0; i < 40; i++) { const t = i * 0.23; slab(b, 0.3 + 0.12 * fleck(i, 1) + (i % 8) * 0.17, 0.36 + 0.12 * fleck(i, 1) + (i % 8) * 0.17, 10.5 + 0.35 * fleck(i, 4), 10.56 + 0.35 * fleck(i, 4), F + 0.011, i % 2 ? V.black : V.white) }
  put(b, 'trestle', () => { const h = 1.05; for (const e of both) for (const f of both) { b.limb([e * 1.4 - 0.18, 0, f * 0.34], [e * 1.4, h, f * 0.12], 0.05, 0.045, V.wood, 4, false); b.limb([e * 1.4 + 0.18, 0, f * 0.34], [e * 1.4, h, f * 0.12], 0.05, 0.045, V.wood, 4, false) } for (const f of [-0.27, 0, 0.27]) b.box(0, h, f, 3.4, 0.06, 0.25, b.jit(NEW, 0.07), 'fblrtd'); [V.cinnabar, 0x2f6a72, V.ochre, V.white, 0x5f8a44].forEach((c, i) => b.at(-1.4 + i * 0.36, h + 0.06, (i % 2) * 0.2 - 0.05, () => { b.lathe([[0.11, 0], [0.15, 0.2], [0.12, 0.19], [0, 0.17]], 7, [V.terra, V.terra, c]); if (i % 2) b.limb([0, 0.1, 0], [0.12, 0.42, 0.05], 0.012, 0.02, V.pale, 3, false) })); b.at(1.0, h + 0.06, 0, () => M.sheet(b, (u, v, o) => [u, o + 0.01, -v], 0, 0.25, 0.7, 0.5, { lines: 3, o: 0 }), 0.3) })
  put(b, 'sheet', () => { const c = [0xf0e2c0, 0xe2d0a8, 0xf6ead0]; b.lathe([[0.46, 0], [0.4, 0.5], [0.34, 1.2], [0.4, 1.55], [0.17, 1.85], [0.18, 2.1], [0, 2.25]], 7, [c[0], c[1], c[0], c[2], c[1], c[2]]); b.lathe([[0.37, 1.15], [0.36, 1.23]], 7, 0xb99a63) }) // somebody important, under a dust sheet
  put(b, 'tiles', () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 7 - j; i++) b.box(0, j * 0.25, -0.55 + i * 0.17 + j * 0.05, 0.8, 0.24, 0.06, b.jit(0xd9683c, 0.1), 'fblrt') }); put(b, 'cubes', () => { b.lathe([[0.62, 0], [0.32, 0.2], [0, 0.3]], 8, 0xf6ead0); b.at(0.45, 0, -0.3, () => b.lathe([[0.36, 0], [0.15, 0.17], [0, 0.22]], 7, V.black)); b.at(-0.3, 0.14, 0.42, () => b.lathe([[0.2, 0], [0.26, 0.2], [0.2, 0.18], [0, 0.14]], 8, [0xc09a58, 0xc09a58, V.white])) })
  put(b, 'plans', () => { M.table(b, 1.7, 0.85, 0.86, { top: NEW, legs: V.wood }); M.sheet(b, (u, v, o) => [u, 0.875 + o, -v], -0.1, 0.36, 1.1, 0.72, { lines: 0, o: 0 }); const p = (u, v, q, s) => bar(b, (a, c, o) => [a, 0.88 + o, -c], u, v, q, s, 0.02, 0.008, 0x8a3a28); for (const q of [[-0.55, -0.25, 0.35, -0.25], [0.35, -0.25, 0.35, 0.25], [0.35, 0.25, -0.55, 0.25], [-0.55, 0.25, -0.55, -0.25], [-0.2, -0.25, -0.2, 0.25], [-0.2, 0.05, 0.35, 0.05]]) p(...q); b.at(0.62, 0.87, 0.1, () => M.tablet(b, 0.22, 0.3)); b.at(0.6, 0.87, -0.25, () => M.inkwell(b)) }, -pi / 2) // the architect's drawing: his brother says the house looked better built than on the plan
  M.wayFrame(b, gaps.burnt, F, { trim: V.pale, lining: 0xe8c890, cornice: false }); put(b, 'lampH', () => K.lampStand(b, 1.9)); lamp(b, things.lampH[0], F + 2.2, things.lampH[1], 4, 0.8); lamp(b, 0, F + 2.6, 13.6, 3, 0); K.torch(b, r[1], F + 2.5, 7.4, -pi / 2); lamp(b, 2.4, F + 2.4, 2.2, 3.4, 0)
  b.at(4.85, F, 3.9, () => M.ladder(b, 3.6, 0.5, { wood: NEW }), -pi / 2)
}

// ------------------------------------------------------------ the room the fire left: black walls under a new ceiling
function burnt(b) {
  const r = U.r, h = U.top - F, OLD = 0xc99a78, hs = (s, at, a, c) => M.holesIn(L, s, at, a, c, F)
  for (const [i, [s, at, a, c]] of [['f', r[2], r[0], r[1]], ['b', r[3], r[0], r[1]], ['r', r[0], r[2], r[3]], ['l', r[1], r[2], r[3]]].entries()) {
    const m = side(s, at), [p, q] = span(s, a, c), holes = hs(s, at, a, c); K.skin(b, m, p, q, F, F + h, OLD, { holes, du: 1.5, dv: 1.3, vary: 0.07 })
    const n = Math.round((q - p) / 1.7); for (let j = 0; j < n; j++) { const u = lerp(p, q, (j + 0.5) / n); if (holes.some((k) => u + 0.8 > k[0] && u - 0.8 < k[1])) continue; pane(b, m, u - 0.62, u + 0.62, F + 1.1, F + 3.5, 0.012, dim(V.cinnabar, 0.8)); for (const e of both) pane(b, m, u + e * 0.76 - 0.06, u + e * 0.76 + 0.06, F + 1.0, F + 3.7, 0.014, 0xb88a4a) } // the old painted panels, baked brown
    M.soot(b, m, F, M.sootLine(p, q, 2.6, 3.6, holes.map((k) => [(k[0] + k[1]) / 2, k[1] - k[0]]), { n: 9, seed: i * 5 + 2 }), { color: 0x51443d, edge: 0x8a6a56, halo: 0.45, holes })
  }
  // where the furniture stood the wall stayed pale
  { const m = side('f', r[2]), c = 0xf0c49a, g = (u0, u1, v0, v1, k = c) => pane(b, m, u0, u1, F + v0, F + v1, 0.06, k); g(-11.55, -10.2, 0, 2.25); g(-11.65, -10.1, 2.25, 2.37); pane(b, m, -11.4, -10.35, F + 0.9, F + 2.1, 0.065, dim(V.cinnabar, 1.05)); g(-9.6, -7.5, 0.3, 0.62); g(-9.6, -9.42, 0, 0.3); g(-7.68, -7.5, 0, 0.3); g(-9.6, -9.4, 0.62, 1.05); g(-7.0, -6.45, 0, 0.92); g(-7.06, -6.39, 0.92, 1.0); b.tri(m(-6.95, F + 1.0, 0.06), m(-6.5, F + 1.0, 0.06), m(-6.72, F + 1.75, 0.06), c); K.on(b, m, -6.72, F + 1.78, 0.06, () => { for (let i = 0; i < 7; i++) b.tri([0, 0, 0], [cos((i * 2 * pi) / 7) * 0.13, sin((i * 2 * pi) / 7) * 0.14, 0], [cos(((i + 1) * 2 * pi) / 7) * 0.13, sin(((i + 1) * 2 * pi) / 7) * 0.14, 0], c) }) }
  K.paving(b, { x0: r[0], x1: r[1], z0: r[2], z1: r[3], y: F, nx: 6, nz: 9, joint: 0.012, bed: 0x5a4a40, color: (i, j) => b.jit([0x9a8472, 0xb0967e, 0x85705f][Math.floor(fleck(i, j) * 3)], 0.06) }); for (let i = 0; i < 9; i++) { const x = lerp(r[0] + 0.6, r[1] - 0.6, fleck(i, 3)), z = lerp(r[2] + 0.6, r[3] - 0.6, fleck(i, 5)), t = 0.3 + 0.3 * fleck(i, 7); b.at(x, F + 0.008, z, () => b.lathe([[t, 0], [0, 0.012]], 7, 0x5a4c44), i) }
  K.joists(b, (u, v, q) => [r[1] - v + r[0], F + h - 0.24 - q, u], r[2], r[3], r[0], r[1], { n: 8, deep: 0.24, wide: 0.24, color: NEW, back: 0xf0c888 }) // new timber overhead
  put(b, 'beams', () => { for (const [i, [p, q, k]] of [[[-1.1, 0.15, -0.9], [1.1, 0.2, 0.8], 0.17], [[-1.1, 0.16, 0.6], [1.0, 0.18, 0.1], 0.18], [[-0.9, 0.45, 0.8], [0.6, 0.5, -0.9], 0.16], [[0.9, 0.5, 0.7], [-1.0, 0.95, -0.7], 0.15], [[-0.3, 0.75, -0.9], [0.2, 0.7, 0.9], 0.14]].entries()) { b.limb(p, q, k, k * 0.55, i % 2 ? 0x2a2422 : 0x40352f, 5); const t = [lerp(p[0], q[0], 0.35), lerp(p[1], q[1], 0.35) + k * 0.7, lerp(p[2], q[2], 0.35)]; b.box(t[0], t[1], t[2], 0.12, 0.05, 0.1, 0xb0a498, 'fblrt'); for (let j = 0; j < 4; j++) { const g = 0.2 + j * 0.2; b.box(lerp(p[0], q[0], g), lerp(p[1], q[1], g) + k * 0.55, lerp(p[2], q[2], g), 0.16, 0.05, 0.13, j % 2 ? 0x5a4c44 : 0x1c1817, 'fblrt') } } b.lathe([[1.1, 0], [0.7, 0.14], [0, 0.2]], 8, 0x6a5e56) })
  put(b, 'stones', () => { for (let i = 0; i < 24; i++) { const a = i * 2.4, k = 0.78 * Math.sqrt(((i % 12) + 0.5) / 12) * (i < 12 ? 1 : 0.62), t = 0.17 + 0.09 * fleck(i, 2); b.at(sin(a) * k, i < 12 ? t * 0.7 : 0.38 + t * 0.6, cos(a) * k, () => b.blob(0, 0, 0, t * 1.2, t * 0.85, t, b.jit([V.tufa, 0xc9ac80, 0x9c8a72][i % 3], 0.08), 5), a) } b.limb([0, 0.4, 0], [0.05, 1.5, 0], 0.035, 0.03, V.wood, 4); b.box(0.05, 1.1, 0.04, 0.95, 0.42, 0.04, NEW, 'fblrt'); K.flatLetters(b, K.faceTo(0.05, 0.06), 'CLODI', 0, 1.2, 0.22, 0.74, { color: 0x8f2018, h: 0.012 }) }, pi * 0.85) // "Clodius' ", on the steward's label
  put(b, 'strongbox', () => { M.chest(b, 1.2, 0.8, 0.8, { wood: 0x2f2624, strap: 0x6a5a48, open: 1.9, full: [0x3a3230, 0x8a5a2c, 0x3a3230] }); b.blob(0.1, 0.72, 0.2, 0.2, 0.08, 0.14, 0xc08a3a, 6) }, pi / 2) // bronze and coins run into one lump
  put(b, 'fig', () => { b.limb([0, 0, 0], [0.12, 0.7, 0.05], 0.05, 0.035, 0x9a8a6a, 5, false); b.limb([0.12, 0.7, 0.05], [-0.1, 1.3, 0.12], 0.035, 0.02, 0x9a8a6a, 4, false); b.limb([0.1, 0.6, 0.05], [0.4, 1.15, 0.2], 0.03, 0.02, 0x9a8a6a, 4, false); for (const [x, v, z, t] of [[-0.1, 1.4, 0.12, 0.3], [0.4, 1.2, 0.2, 0.26], [0.15, 0.95, 0.1, 0.2]]) M.clump(b, x, v, z, t, t * 0.8, { n: 5, seed: x, tones: [0x5f8a3a, 0x7da848, 0xa8c860] }) }) // a wild fig in a crack: the one green thing
  put(b, 'lampU', () => { b.at(0, 0, 0, () => K.lampStand(b, 1.5), 0, 1, 0, 0) }); lamp(b, -11.6, F + 1.9, 6.1, 4.2, 0.8); lamp(b, -8.6, F + 2.2, 8.0, 4.4, 0); lamp(b, -9.4, F + 2.4, 12.6, 4.4, 0)
  for (const k of ['winF', 'winL']) { const q = gaps[k], s = k === 'winF' ? 'b' : 'r', m = side(s, k === 'winF' ? r[3] : r[0]), [u] = span(s, q.c, q.c); bar(b, m, u - 1.35, F + q.top + 0.14, u + 1.35, F + q.top + 0.14, 0.28, 0.09, 0x2a2220); for (const e of both) pane(b, m, u + e * 1.42 - 0.27, u + e * 1.42 + 0.27, F + q.low, F + q.top, 0.09, 0x3a2c26) } // burnt lintels, burnt shutters
}

// Morning sun through the side window, which looks east-south-east: a patch on the floor, and the light in the air. Two pieces of their own, for the day only.
const SUN = [[-9.85, 9.48], [-9.85, 11.68], [-6.9, 11.92], [-6.9, 9.72]]
function sunlight(b) { const at = (s, t, y) => { const p = [0, 1].map((k) => lerp(lerp(SUN[0][k], SUN[3][k], s), lerp(SUN[1][k], SUN[2][k], s), t)); return [p[0], F + y, p[1]] }; for (const [s0, s1] of [[0.03, 0.46], [0.54, 0.97]]) for (const [t0, t1] of [[0.03, 0.47], [0.53, 0.97]]) b.quad(at(s0, t1, 0.022), at(s1, t1, 0.022), at(s1, t0, 0.022), at(s0, t0, 0.022), [1.16, 0.96, 0.66], 0.94, 1.06, 1.06, 0.94) }
function shafts(b) {
  const q = gaps.winL, x = U.r[0] + 0.1, W0 = (s, t) => [x, F + lerp(q.low, q.top, s), q.c + (t - 0.5) * q.w], G = (s, t) => [lerp(SUN[0][0], SUN[3][0], s), F + 0.03, lerp(lerp(SUN[0][1], SUN[3][1], s), lerp(SUN[1][1], SUN[2][1], s), t)], c = [1, 0.84, 0.58]
  for (const t of [0.06, 0.28, 0.5, 0.72, 0.94]) b.quad(W0(0, t), W0(1, t), G(1, t), G(0, t), c, 0.075, 0.075, 0.02, 0.02); for (const s of [0.1, 0.5, 0.9]) b.quad(W0(s, 0), W0(s, 1), G(s, 1), G(s, 0), c, 0.05, 0.05, 0.014, 0.014)
  const m = (s, t) => [-9 + (t - 0.5) * 2.2, F + lerp(1.3, 3, s), U.r[3] - 0.1], g = (s, t) => [-9.1 + (t - 0.5) * 2.5, F + 0.1, lerp(13.4, 11.2, s)]; for (const t of [0.1, 0.5, 0.9]) b.quad(m(0, t), m(1, t), g(1, t), g(0, t), [0.8, 0.92, 1], 0.045, 0.045, 0.006, 0.006) // cool light from the north window
}

function shut(b) {
  if (!b.level) return M.hallGhost(b, H.r, H.open, H.pool, F, H.top, H.yi)
  b.at(0, F, 16.12, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 0, color: 0x9a5a34 })); for (const [k, s, at] of [['winF', 'f', W.z1 - 0.14], ['winL', 'l', W.x0 + 0.14]]) { const q = gaps[k], m = side(s, at), [u] = span(s, q.c, q.c); pane(b, m, u - 1.1, u + 1.1, F + q.low, F + q.top, 0, 0x1f1a19); for (let i = 0; i < 4; i++) { const v = F + q.low + 0.12 + i * 0.41; bar(b, m, u - 1.1, v + 0.1 * fleck(i, u), u + 1.1, v + 0.12 * fleck(i, 3), 0.27, 0.07, b.jit(NEW, 0.08), 0.01) } } // new boards nailed over the burnt windows
  M.hallGhost(b, H.r, H.open, H.pool, F, H.top, H.yi, { floor: 0xe2c698, wall: 0xe8c890, foot: 0xc08a5a, rim: { line: null } })
}
const yard = (b) => { slab(b, -60, 60, Z, 70, -0.02, 0xd0b588); slab(b, -60, 60, -70, Z, -0.03, 0xbdb070) }

const near = ['near'], two = ['near', 'far']
export default {
  id: 'quintus', kind: 'grand', name: 'Quintus Cicero\'s House', sub: 'House on the Palatine, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'In November 57 BC an armed gang stood on Marcus Cicero’s building plot next door and smashed his brother’s house with stones. Then they set fire to it, “before the eyes of the whole city”.' },
    { kind: 'known', text: 'Marcus looked after the rebuilding. In 56 BC he pushed on the contractor Longilius and wrote that the house could be “better seen now than we could judge from the plan”.' },
    { kind: 'known', text: 'By September 54 BC the roof was on. Quintus had not wanted many gables, so the high roof slopes gently down to that of the lower colonnade. You can see it from the garden side.' },
    { kind: 'known', text: 'On 3 February 49 BC Marcus wrote that he and his brother were off to Capua, and that Quintus had no money in hand and could not raise a loan. So our painters have stopped.' },
    { kind: 'guessed', text: 'By 49 BC the house was probably finished and clean. The sooty wing, the scaffold and the half-painted wall are our way of showing what happened to it.' },
    { kind: 'guessed', text: 'The burnt room, kept as it was, with pale shapes on the wall where furniture stood. Smoke does leave such marks, but no writer says that Quintus kept them.' },
    { kind: 'guessed', text: 'Plan, size and exact place. No trace of the house has been identified. The rooms follow real houses of the time at Pompeii.' },
  ],
  pieces: { house: { w: 28, d: 34, draw: house, versions: two, reach: 7 }, shut: { w: 28, d: 34, draw: shut, versions: two }, hall: { w: 11, d: 16, draw: hall, versions: near, reach: 7 }, burnt: { w: 7, d: 10, draw: burnt, versions: near, reach: 6 }, sunlight: { w: 4, d: 3, versions: near, strength: 0.001, draw: sunlight }, shafts: { w: 6, d: 6, versions: near, strength: 0.001, draw: shafts }, yard: { w: 120, d: 140, draw: yard, versions: near, ground: 0 } },
}
