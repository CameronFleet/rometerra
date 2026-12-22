// Quintus Cicero's house on the Palatine, January 49 BC. Outside: `house`. Rooms, loaded with the way in: `hall`, and `mended`, the room that was rebuilt after the fire. `shut` closes the shell while they are away.
// `yard` is ground for the gallery only. All measures come from D in gallery/plan/quintus.js. Sources and guesses: sources/quintus.md.
import { C, dim, pi, lamp, casement as win, patch, pitched, hipped, slope, fleck, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, F, gaps, things } from '../gallery/plan/quintus.js'
const { V, side, span } = M, { pane, slab } = K, both = [-1, 1], { sin, cos } = Math, lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i)
const { X, Z, wing: W, right: R, back: B, walk: Q, way: Y, hall: H, mended: U } = D, L = Object.values(gaps)
const FRESH = 0xfff2cf, CREAM = 0xf0d9a6, RED = 0xa8402c, SHUT = 0xb5533c, COAL = 0x241f1e, NEW = 0xe0ae6c, TILE = { pitch: 1.3, row: 1.8, out: 0.42 }
const put = (b, k, fn, yaw = 0) => b.at(things[k][0], F, things[k][1], fn, yaw)
const wall = (b, ...a) => M.outerWall(b, L, ...a)

// ------------------------------------------------------------ outside
function house(b) {
  const w = (u, v, x = 0.8, y = 1.15, leaf = 'open', hue = SHUT) => win(u, v, x, y, leaf, hue), bare = { foot: null }
  // the wing that burnt in 57 BC, mended: only its fresher plaster and its brighter tiles still tell
  wall(b, 'f', W.z1, W.x0, W.x1, 0, W.top, FRESH, [], { foot: 0xb84a34 }); wall(b, 'l', W.x0, 0.2, W.z1, 0, W.top, FRESH, [w(8.6, 4.3, 0.6, 0.8, 'lattice'), w(5.1, 4.3, 0.6, 0.8, 'lattice'), w(6.4, 1.8), w(3.0, 1.8, 0.8, 1.15, 'half')], { foot: 0xb84a34 }); M.cornerStones(b, W.x0, W.z1, W.top, -1, 1)
  // the middle and the right wing, finished; the owner wanted few gables, so the roofs are hipped
  wall(b, 'l', -5.4, W.z1, Z, 0, 5, CREAM, [], { foot: RED }); wall(b, 'f', Z, -5.4, 5.4, 0, 5, CREAM, [], { foot: RED })
  wall(b, 'f', Z, 5.4, X, 0, R.top, CREAM, [w(7.6, 2.0, 0.85, 1.25), w(11.3, 2.0, 0.85, 1.25)], { foot: RED }); wall(b, 'r', X, B.z1, Z, 0, R.top, CREAM, [w(3.2, 2.2), w(7.8, 2.2, 0.8, 1.15, 'half'), w(11.4, 2.2)], { foot: RED })
  // the sitting rooms behind, under the high roof
  wall(b, 'r', X, B.z0, B.z1, 0, B.top, CREAM, [w(-3.6, 4.0)], { foot: RED }); wall(b, 'l', -X, B.z0, B.z1, 0, B.top, CREAM, [w(-3.6, 4.0, 0.8, 1.15, 'shut')], { foot: RED }); wall(b, 'f', B.z1, 5.4, X, 4.0, B.top, CREAM, [], bare); wall(b, 'f', B.z1, -5.4, 5.4, 4.8, B.top, CREAM, [], bare); wall(b, 'f', B.z1, -X, W.x0, 0, B.top, CREAM, [], bare)
  wall(b, 'b', B.z0, -X, X, 0, B.top, FRESH, [w(-10, 1.6, 1.0, 1.4), w(-6, 1.6, 1.0, 1.4), w(-2, 0.35, 1.2, 2.3, 'half'), w(2, 0.35, 1.2, 2.3, 'shut'), w(6, 1.6, 1.0, 1.4), w(10, 1.6, 1.0, 1.4)], { foot: RED })
  // walls that rise over the front roof
  wall(b, 'r', W.x1, B.z1, W.z1, 4.7, W.top, FRESH, [], bare); wall(b, 'f', 11.7, -5.4, 5.4, 4.9, 5.7, CREAM, [], bare); wall(b, 'r', 5.4, B.z1, 11.7, 4.2, 5.7, CREAM, [], bare)
  for (const [x, z, t, sx, sz] of [[X, Z, R.top, 1, 1], [X, B.z0, B.top, 1, -1], [-X, B.z0, B.top, -1, -1]]) M.cornerStones(b, x, z, t, sx, sz)
  // roofs
  M.ringRoof(b, [-5.8, 5.8, -0.2, 12.0], [-3.7, 3.7, 2.1, 9.9], H.open, 5.6, 6.5, H.yi, { pitch: 1.3, row: 1.7 }); M.gutter(b, H.open, H.yi, { spouts: [2, 2] })
  M.wingRoof(b, W.x0, W.x1, W.z1, W.top, { rise: 0.36, ...TILE, bright: 1.16, end: (y) => Math.min(B.z1, B.z1 + 0.42 - (y - B.top + 0.15) / 0.36) }); M.wingRoof(b, 5.4, X, Z, R.top, { rise: 0.34, ...TILE, out: 0.28, left: false, end: () => B.z1 })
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
  // the sign of the house: ivy over the whole front, clipped clean round the door and the windows, and two statues half lost in it
  { const wave = (y, k = 0.3) => (u) => y + k * sin(u * 1.3) + k * 0.6 * sin(u * 3.1 + 1); M.ivy(b, side('f', W.z1), W.x0, W.x1, wave(5.0), { holes: [[-10.35, -7.65, 1.42, 3.62]], seed: 2 }); M.ivy(b, side('f', Z), -5.4, X, wave(4.0, 0.12), { holes: [[-2.6, 2.6, 0, 6], [6.6, 8.6, 1.8, 3.45], [10.3, 12.3, 1.8, 3.45]], seed: 5 })
    M.ivy(b, side('l', -5.4), W.z1, Z, () => 4.1, { seed: 8 }); M.ivy(b, side('l', W.x0), 12.0, W.z1, (u) => Math.min(4.9, 1.2 + 2.2 * (u - 12)), { seed: 11 }); M.ivy(b, side('r', X), -Z, -13.0, (u) => Math.min(3.9, 1.0 + 1.9 * (-13.0 - u)), { seed: 14, deep: 0.16 }) }
  const pale = 0xf4ead2, IVY = [0x376432, 0x4c8040, 0x6c9f4e]; for (const e of both) b.at(e * 3.95, 0, Z + 0.27, () => {
    b.box(0, 0, 0, 0.86, 0.95, 0.48, V.stone, 'fblrt'); if (b.level) b.box(0, 0.95, 0, 0.92, 0.1, 0.52, pale, 'fblrt'); b.at(0, 1.05, 0, () => K.figure(b, e < 0 ? 'toga' : 'lady', { stone: 0xe6dac0, robe: pale, cloak: 0xe0d2b4, spear: false }), e * -0.12, [2.3, 2.15, 1.35])
    for (const [x, y, z, q, t] of b.level ? [[-0.42, 0.3, -0.1, 0.28, 0.42], [0.36, 0.2, -0.08, 0.26, 0.3], [e * 0.42, 1.15, 0, 0.32, 0.5], [e * 0.4, 1.95, -0.04, 0.26, 0.46], [e * 0.12, 1.3, 0.08, 0.2, 0.3], [e * 0.36, 2.6, -0.12, 0.26, 0.3]] : [[e * 0.4, 1.3, -0.1, 0.36, 0.9], [0, 0.3, -0.12, 0.38, 0.45]]) M.clump(b, x, y, z, q, t, { tones: IVY, seed: x * 9 + y, n: 6 })
  })
  // the street door
  if (!b.level) { const m = side('f', Z); b.box(0, 0, Z + 0.3, 3.8, 0.16, 0.56, V.stone, 'ft'); pane(b, m, -5.4, 5.4, 4.2, 4.62, 0.11, V.wine); pane(b, side('f', W.z1), -10.1, -7.9, 1.625, 3.325, 0.09, SHUT); M.doorGlow(b, m, 0, 3.4, F + 3.7, CREAM); pane(b, m, -1.7, 1.7, 0.16, F + 3.72, 0.12, V.white); pane(b, m, -1.35, 1.35, 0.16, F + 3.4, 0.15, 0x9a5a34); return }
  b.box(0, 0, Z + 0.28, 3.8, 0.16, 0.56, V.stone, 'flrt'); M.wayFrame(b, gaps.front, F, { faces: 'f', wide: 0.34, trim: V.white }); for (const e of both) { K.torch(b, e * 2.3, 2.9, Z, 0); M.tub(b, e * 2.35, 0, Z + 0.3, { r: 0.24, h: 1.2, seed: e }) }
  { const m = side('f', Z); pane(b, m, -5.4, 5.4, 4.2, 4.62, 0.03, V.wine); K.vine(b, m, -5.3, 2.2, 4.24, 0.34, { bend: 0.62, color: V.cream, flower: V.ochre, h: 0.05 }); K.vine(b, m, 2.4, 5.2, 4.24, 0.34, { bend: 0.62, color: 0xc06a50, flower: 0xc06a50, h: 0.045 }) } // the frieze is painted as far as the money went
  for (const k of ['winF', 'winL']) M.wayFrame(b, gaps[k], F, { faces: k === 'winF' ? 'f' : 'b', trim: V.pale, sill: V.stone, lining: CREAM, cornice: false, wide: 0.16 }); patch(b, side('r', X), -5.6, 1.5, 1.3, 0.7, 'mend', 0xf3dcae)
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
  for (let i = 0; i < 26; i++) { const z = lerp(mid + 0.3, 11, fleck(i, 1)), v = lerp(0.6, 4.6, fleck(i, 2)); if (Math.abs(z - gaps.mended.c) < 1.7 && v < 3.9) continue; const [u] = sp(z, z); pane(b, l, u - 0.06, u + 0.06, v, v + 0.13, 0.015, 0xb08c60) } // pecked, so that the next coat holds
  for (const z of [2.6, 9.4]) { const q = side('l', r[1]), [u] = span('l', z, z); M.blindDoor(b, q, u, F, 1.15, 2.3, { cloth: z < 5 ? V.green : 0, trim: V.pale }) }
  // the floor: a black and white border, laid half way round
  for (const [a, c, e, f] of [[-4.7, 4.7, 1.0, 1.14], [-4.7, -4.56, 1.14, 10.6], [-4.7, 0.2, 10.6, 10.74], [4.56, 4.7, 1.14, 5.0]]) slab(b, a, c, e, f, F + 0.01, V.black); for (let i = 0; i < 40; i++) { const t = i * 0.23; slab(b, 0.3 + 0.12 * fleck(i, 1) + (i % 8) * 0.17, 0.36 + 0.12 * fleck(i, 1) + (i % 8) * 0.17, 10.5 + 0.35 * fleck(i, 4), 10.56 + 0.35 * fleck(i, 4), F + 0.011, i % 2 ? V.black : V.white) }
  put(b, 'trestle', () => { const h = 1.05; for (const e of both) for (const f of both) { b.limb([e * 1.4 - 0.18, 0, f * 0.34], [e * 1.4, h, f * 0.12], 0.05, 0.045, V.wood, 4, false); b.limb([e * 1.4 + 0.18, 0, f * 0.34], [e * 1.4, h, f * 0.12], 0.05, 0.045, V.wood, 4, false) } for (const f of [-0.27, 0, 0.27]) b.box(0, h, f, 3.4, 0.06, 0.25, b.jit(NEW, 0.07), 'fblrtd'); [V.cinnabar, 0x2f6a72, V.ochre, V.white, 0x5f8a44].forEach((c, i) => b.at(-1.4 + i * 0.36, h + 0.06, (i % 2) * 0.2 - 0.05, () => { b.lathe([[0.11, 0], [0.15, 0.2], [0.12, 0.19], [0, 0.17]], 7, [V.terra, V.terra, c]); if (i % 2) b.limb([0, 0.1, 0], [0.12, 0.42, 0.05], 0.012, 0.02, V.pale, 3, false) })); b.at(1.0, h + 0.06, 0, () => M.sheet(b, (u, v, o) => [u, o + 0.01, -v], 0, 0.25, 0.7, 0.5, { lines: 3, o: 0 }), 0.3) })
  put(b, 'sheet', () => { const c = [0xf0e2c0, 0xe2d0a8, 0xf6ead0]; b.lathe([[0.46, 0], [0.4, 0.5], [0.34, 1.2], [0.4, 1.55], [0.17, 1.85], [0.18, 2.1], [0, 2.25]], 7, [c[0], c[1], c[0], c[2], c[1], c[2]]); b.lathe([[0.37, 1.15], [0.36, 1.23]], 7, 0xb99a63) }) // somebody important, under a dust sheet
  put(b, 'tiles', () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 7 - j; i++) b.box(0, j * 0.25, -0.55 + i * 0.17 + j * 0.05, 0.8, 0.24, 0.06, b.jit(0xd9683c, 0.1), 'fblrt') }); put(b, 'cubes', () => { b.lathe([[0.62, 0], [0.32, 0.2], [0, 0.3]], 8, 0xf6ead0); b.at(0.45, 0, -0.3, () => b.lathe([[0.36, 0], [0.15, 0.17], [0, 0.22]], 7, V.black)); b.at(-0.3, 0.14, 0.42, () => b.lathe([[0.2, 0], [0.26, 0.2], [0.2, 0.18], [0, 0.14]], 8, [0xc09a58, 0xc09a58, V.white])) })
  put(b, 'plans', () => { M.table(b, 1.7, 0.85, 0.86, { top: NEW, legs: V.wood }); M.sheet(b, (u, v, o) => [u, 0.875 + o, -v], -0.1, 0.36, 1.1, 0.72, { lines: 0, o: 0 }); const p = (u, v, q, s) => bar(b, (a, c, o) => [a, 0.88 + o, -c], u, v, q, s, 0.02, 0.008, 0x8a3a28); for (const q of [[-0.55, -0.25, 0.35, -0.25], [0.35, -0.25, 0.35, 0.25], [0.35, 0.25, -0.55, 0.25], [-0.55, 0.25, -0.55, -0.25], [-0.2, -0.25, -0.2, 0.25], [-0.2, 0.05, 0.35, 0.05]]) p(...q); b.at(0.62, 0.87, 0.1, () => M.tablet(b, 0.22, 0.3)); b.at(0.6, 0.87, -0.25, () => M.inkwell(b)) }, -pi / 2) // the architect's drawing: his brother says the house looked better built than on the plan
  M.wayFrame(b, gaps.mended, F, { trim: V.pale, lining: 0xe8c890, cornice: false }); put(b, 'lampH', () => K.lampStand(b, 1.9)); lamp(b, things.lampH[0], F + 2.2, things.lampH[1], 4, 0.8); lamp(b, 0, F + 2.6, 13.6, 3, 0); K.torch(b, r[1], F + 2.5, 7.4, -pi / 2); lamp(b, 2.4, F + 2.4, 2.2, 3.4, 0)
  b.at(4.85, F, 3.9, () => M.ladder(b, 3.6, 0.5, { wood: NEW }), -pi / 2)
}

// ------------------------------------------------------------ the mended room: clean walls, new timber, and one black beam
function mended(b) {
  const r = U.r, h = U.top - F, hs = (s, at, a, c) => M.holesIn(L, s, at, a, c, F)
  for (const [i, [s, at, a, c]] of [['f', r[2], r[0], r[1]], ['b', r[3], r[0], r[1]], ['r', r[0], r[2], r[3]], ['l', r[1], r[2], r[3]]].entries()) M.painted(b, side(s, at), ...span(s, a, c), F, h, { style: 'second', field: 0xf6e4b8, panels: [V.cinnabar, 0x2f6a72], foot: 0x7c3a2c, bay: 1.8, seed: i, holes: hs(s, at, a, c) })
  K.paving(b, { x0: r[0], x1: r[1], z0: r[2], z1: r[3], y: F, nx: 6, nz: 9, joint: 0.012, bed: 0x9a7a5c, color: (i, j) => b.jit([0xd9bd92, 0xe6cda4][(i + j) % 2], 0.04) })
  K.joists(b, (u, v, q) => [r[1] - v + r[0], F + h - 0.24 - q, u], r[2], r[3], r[0], r[1], { n: 8, deep: 0.24, wide: 0.24, color: NEW, back: 0xf0c888 })
  { const z = r[2] + 3.6, y = F + h - 0.33, x = (r[0] + r[1]) / 2; b.box(x, y, z, r[1] - r[0], 0.34, 0.3, COAL, 'fbd'); for (let i = 0; i < 15; i++) { const q = lerp(r[0] + 0.2, r[1] - 0.2, (i + 0.2 + 0.6 * fleck(i, 3)) / 15), k = i % 4 ? 0x302926 : 0x4d443f; b.box(q, y - 0.025, z + 0.09 * (i % 3 - 1), 0.12 + 0.2 * fleck(i, 6), 0.03, 0.08, k, 'fblrd'); for (const e of both) b.box(q + 0.05, y + 0.06 + 0.09 * (i % 2), z + e * 0.155, 0.14, 0.08, 0.02, k, e > 0 ? 'flrd' : 'blrd') } } // the third beam from the end, cracked like charred wood: the only one the carpenters were told to leave
  put(b, 'couch', () => M.couch(b, 2.6, { cloth: 0x2f6a72, stripe: V.ochre })); put(b, 'round', () => { M.roundTable(b, 0.42, 0.6, { top: V.wood }); b.at(0.08, 0.6, 0, () => b.lathe([[0.09, 0], [0.16, 0.05], [0, 0.03]], 8, V.bronze)); b.at(-0.16, 0.62, 0.1, () => M.scroll(b, 0.3, 0.045), 0.6) })
  put(b, 'books', () => M.bookcase(b, 2.4, 2.5, { nu: 4, nv: 4, seed: 6, full: 0.8 })); put(b, 'strongbox', () => M.chest(b, 1.2, 0.8, 0.8, { wood: V.oak }), pi / 2)
  // the stones of 57 BC, kept on a shelf with their label
  b.at(r[1], F, things.stones[1], () => {
    b.box(0, 1.0, 0.22, 2.2, 0.07, 0.44, V.wood, 'fblrtd'); for (const e of both) { b.box(e * 0.85, 0.66, 0.1, 0.08, 0.34, 0.2, V.oak, 'flrd'); b.box(e * 0.85, 0.86, 0.22, 0.08, 0.14, 0.36, V.oak, 'flrd') }
    for (const [i, [x, t]] of [[-0.88, 0.15], [-0.52, 0.19], [-0.12, 0.16], [0.24, 0.21], [0.64, 0.17], [0.92, 0.12]].entries()) b.blob(x, 1.07 + t * 0.8, 0.2, t * 1.1, t * 0.85, t, b.jit([V.tufa, 0xc9ac80, 0x9c8a72][i % 3], 0.08), 6)
    b.box(0, 0.7, 0.44, 0.98, 0.31, 0.03, 0xf0d9a0, 'fblrtd'); K.flatLetters(b, K.faceTo(0, 0.46), 'CLODI', 0, 0.76, 0.19, 0.78, { color: 0x8f2018, h: 0.012 }) // "Clodius' ", on the steward's label
  }, -pi / 2)
  put(b, 'lampU', () => K.lampStand(b, 1.5)); lamp(b, things.lampU[0], F + 1.9, things.lampU[1], 4.0, 0.8); lamp(b, -8.6, F + 2.2, 8.0, 3.2, 0); lamp(b, -8.4, F + 2.4, 12.4, 3.6, 0)
  for (const k of ['winF', 'winL']) { const q = gaps[k], s = k === 'winF' ? 'b' : 'r', m = side(s, k === 'winF' ? r[3] : r[0]), [u] = span(s, q.c, q.c); M.wayFrame(b, q, F, { faces: k === 'winF' ? 'b' : 'f', thick: 0.44, trim: V.pale, lining: null, cornice: false, wide: 0.12 }); for (const e of both) { pane(b, m, u + e * 1.5 - 0.27, u + e * 1.5 + 0.27, F + q.low, F + q.top, 0.09, SHUT); for (const v of [0.3, 1.2]) pane(b, m, u + e * 1.5 - 0.2, u + e * 1.5 + 0.2, F + q.low + v, F + q.low + v + 0.16, 0.1, dim(SHUT, 0.8)) } } // shutters folded back
}

// Morning sun through the side window, which looks east-south-east: a patch on the floor, and the light in the air. Two pieces of their own, for the day only.
const SUN = [[-9.85, 9.48], [-9.85, 11.68], [-6.9, 11.92], [-6.9, 9.72]]
function sunlight(b) { const at = (s, t, y) => { const p = [0, 1].map((k) => lerp(lerp(SUN[0][k], SUN[3][k], s), lerp(SUN[1][k], SUN[2][k], s), t)); return [p[0], F + y, p[1]] }; for (const [s0, s1] of [[0.03, 0.46], [0.54, 0.97]]) for (const [t0, t1] of [[0.03, 0.47], [0.53, 0.97]]) b.quad(at(s0, t1, 0.022), at(s1, t1, 0.022), at(s1, t0, 0.022), at(s0, t0, 0.022), [0.66, 0.5, 0.33], 0.94, 1.06, 1.06, 0.94) }
function shafts(b) {
  const q = gaps.winL, x = U.r[0] + 0.1, W0 = (s, t) => [x, F + lerp(q.low, q.top, s), q.c + (t - 0.5) * q.w], G = (s, t) => [lerp(SUN[0][0], SUN[3][0], s), F + 0.03, lerp(lerp(SUN[0][1], SUN[3][1], s), lerp(SUN[1][1], SUN[2][1], s), t)], c = [1, 0.84, 0.58]
  const N = 6, edge = (i) => sin((i * pi) / N) ** 1.5 // nothing at the sides, so that no edge shows
  for (const t of [0.12, 0.31, 0.5, 0.69, 0.88]) for (let i = 0; i < N; i++) { const p = i / N, q1 = (i + 1) / N, k = 0.0062 * (0.55 + 0.45 * sin(t * pi)); b.quad(W0(p, t), W0(q1, t), G(q1, t), G(p, t), c, k * edge(i), k * edge(i + 1), k * 0.22 * edge(i + 1), k * 0.22 * edge(i)) }
}

function shut(b) {
  if (!b.level) return M.hallGhost(b, H.r, H.open, H.pool, F, H.top, H.yi)
  b.at(0, F, 16.12, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 0, color: 0x9a5a34 })); for (const [k, s, at] of [['winF', 'f', W.z1 - 0.1], ['winL', 'l', W.x0 + 0.1]]) { const q = gaps[k], m = side(s, at), [u] = span(s, q.c, q.c); for (const e of both) { pane(b, m, Math.min(u, u + e * 1.1), Math.max(u, u + e * 1.1), F + q.low, F + q.top, 0, e > 0 ? SHUT : dim(SHUT, 0.93)); for (const v of [0.22, 0.95]) pane(b, m, u + e * 0.55 - 0.4, u + e * 0.55 + 0.4, F + q.low + v, F + q.low + v + 0.5, 0.02, dim(SHUT, 0.78)) } } // closed shutters
  M.hallGhost(b, H.r, H.open, H.pool, F, H.top, H.yi, { floor: 0xe2c698, wall: 0xe8c890, foot: 0xc08a5a, rim: { line: null } })
}
const yard = (b) => { slab(b, -60, 60, Z, 70, -0.02, 0xd0b588); slab(b, -60, 60, -70, Z, -0.03, 0xbdb070) }

const near = ['near'], two = ['near', 'far']
export default {
  id: 'quintus', kind: 'grand', name: 'Quintus Cicero\'s House', sub: 'House on the Palatine, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'In November 57 BC an armed gang stood on Marcus Cicero’s building plot and smashed his brother’s house with stones. Then they set fire to it, “before the eyes of the whole city”.' },
    { kind: 'known', text: 'Marcus looked after the rebuilding. In 56 BC he pushed on the contractor Longilius and wrote that the house could be “better seen now than we could judge from the plan”.' },
    { kind: 'likely', text: 'We take all these letters to mean this house. That is likely, not known: Quintus also had a house on the Carinae, a district across the Forum, and let it to tenants.' },
    { kind: 'known', text: 'By September 54 BC the roof was on. Quintus had not wanted many gables, so the high roof slopes gently down to that of the lower colonnade. You can see it from the garden side.' },
    { kind: 'guessed', text: 'At his country house Quintus had a gardener whose ivy covered walls and columns, until the Greek statues seemed “to be shewing off the ivy”. Ivy on his town house is our guess.' },
    { kind: 'guessed', text: 'The newer tiles and plaster on the left, one charred beam and a shelf of stones: our way to recall the fire. By 49 BC the damage was probably long gone.' },
    { kind: 'guessed', text: 'The half-painted wall. In 54 BC the decorating was going on. In February 49 BC Quintus had no money in hand. Neither proves that painters stopped here.' },
    { kind: 'guessed', text: 'Plan, size and place, after houses at Pompeii. The sunlight in the mended room is that of early morning, the only time it could reach that window.' },
  ],
  pieces: { house: { w: 28, d: 34, draw: house, versions: two, reach: 7 }, shut: { w: 28, d: 34, draw: shut, versions: two }, hall: { w: 11, d: 16, draw: hall, versions: near, reach: 7 }, mended: { w: 7, d: 10, draw: mended, versions: near, reach: 6 }, sunlight: { w: 4, d: 3, versions: near, strength: 0.001, draw: sunlight }, shafts: { w: 6, d: 6, versions: near, strength: 0.001, draw: shafts }, yard: { w: 120, d: 140, draw: yard, versions: near, ground: 0 } },
}
