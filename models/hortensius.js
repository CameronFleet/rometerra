// Hortensius' house on the Palatine, January 49 BC. Outside: `house`, and `garden` (its walls, short colonnade, plane tree and fish pond). Rooms and small things, loaded with the way in: `hall`, `court`. `shut` closes the shell.
// `yard` is ground for the gallery only. All measures come from D in gallery/plan/hortensius.js. Sources and guesses: sources/hortensius.md.
import { C, P, dim, pi, lamp, casement as win, patch, pitched, hipped, slope, fleck, amphora } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, F, gaps, things } from '../gallery/plan/hortensius.js'
const { V, side, span } = M, { pane, slab } = K, both = [-1, 1], { sin, cos } = Math, tau = 2 * pi, lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i)
const { X, Z, porch: O, way: W, hall: H, garden: G, back: B, room: R, yard: Y } = D, L = Object.values(gaps)
const PLAIN = 0xf3e6c8, LIME = 0xfbf1d8, ALBAN = 0x8b8780, PALE = 0xa39e94, FOOT = 0xa39a8a, SHUT = 0x6f5a44, TILE = { pitch: 1.7, row: 2.5, out: 0.38 }
const put = (b, k, fn, yaw = 0) => b.at(things[k][0], F, things[k][1], fn, yaw), wall = (b, ...a) => M.outerWall(b, L, ...a), foot = { foot: FOOT, line: null, high: 0.8 }, bare = { foot: null }
// A plain column of dark grey Alban stone, the Tuscan way: a round foot, a smooth drum in three blocks, a flat cap.
function alban(b, h, r) {
  if (!b.level) return b.lathe([[r * 1.15, 0], [r * 0.95, h]], 5, ALBAN)
  const c = () => b.jit(ALBAN, 0.05); b.box(0, 0, 0, r * 2.7, 0.14, r * 2.7, c(), 'fblrt'); b.lathe([[r * 1.3, 0.14, 0.8], [r * 1.3, 0.3], [r, 0.38, 0.8]], 8, c()); for (let i = 0; i < 12; i++) { const a = i * 2.4, v = 0.5 + (h - 1.0) * fleck(i, 5), q = r * (1 - 0.14 * ((v - 0.38) / (h - 0.72)) ** 1.6) + 0.004, s = 0.02 + 0.03 * fleck(i, 8), t = [0x55524d, 0xb9b4a8, 0x625f59][i % 3], p = (e, y) => [sin(a + (e * s) / r) * q, v + y * s, cos(a + (e * s) / r) * q]; b.tri(p(-1, 0), p(1, -0.3), p(0.4, 0.8), t) } for (let j = 0; j < 3; j++) { const p = 0.38 + ((h - 0.72) * j) / 3, q = 0.38 + ((h - 0.72) * (j + 1)) / 3, w = (v) => r * (1 - 0.14 * ((v - 0.38) / (h - 0.72)) ** 1.6); b.lathe([[w(p), p, 0.72], [w(p), p + 0.05], [w(q), q]], 8, c()) }
  b.lathe([[r * 0.86, h - 0.34, 0.75], [r * 1.18, h - 0.17]], 8, c()); b.box(0, h - 0.17, 0, r * 2.6, 0.17, r * 2.6, c(), 'fblrtd')
}

// ------------------------------------------------------------ outside
function house(b) {
  const w = (u, v, x = 0.7, y = 0.9, leaf = 'lattice') => win(u, v, x, y, leaf, SHUT)
  wall(b, 'f', Z, -X, -6, 0, 4.2, PLAIN, [w(-14.8, 2.2), w(-11.4, 2.2)], foot); wall(b, 'f', Z, -6, 6.2, 0, 4.9, PLAIN, [], foot)
  wall(b, 'l', -X, B.z1, Z, 0, 4.2, PLAIN, [w(4.6, 2.3), w(8.6, 2.3), w(12.6, 2.3), w(16.4, 2.3)], foot); wall(b, 'l', -X, B.z0, B.z1, 0, B.top, PLAIN, [w(-5.4, 2.4), w(-1.2, 2.4)], foot); wall(b, 'r', X, B.z0, B.z1, 0, B.top, PLAIN, [w(-5.4, 2.4), w(-1.2, 2.4)], foot)
  wall(b, 'b', B.z0, -X, X, 0, B.top, PLAIN, [w(-14, 1.9, 0.9, 1.2, 'open'), w(-9.4, 1.9, 0.9, 1.2, 'open'), w(-4.8, 1.9, 0.9, 1.2, 'shut'), w(-0.6, 0.35, 1.2, 2.3, 'shut'), w(4, 1.9, 0.9, 1.2, 'open'), w(8.6, 1.9, 0.9, 1.2, 'half'), w(13.4, 1.9, 0.9, 1.2, 'open')], foot)
  // walls over the lower roofs
  wall(b, 'f', 15.4, -6, 6, 4.8, 5.4, PLAIN, [], bare); wall(b, 'l', -6, B.z1, 15.4, 4.1, 5.4, PLAIN, [], bare); wall(b, 'r', 6.2, B.z1, Z, 3.5, 4.9, LIME, [], bare); wall(b, 'f', B.z1, 6.2, X, 3.4, B.top, LIME, [], bare)
  for (const [x, z, t, sx, sz] of [[-X, Z, 4.2, -1, 1], [X, B.z0, B.top, 1, -1], [-X, B.z0, B.top, -1, -1]]) M.cornerStones(b, x, z, t, sx, sz, { color: PALE })
  M.ringRoof(b, [-6.4, 6.6, 1.8, 15.8], [-4.0, 4.0, 4.4, 13.4], H.open, 5.2, 6.2, H.yi, { pitch: 1.5, row: 1.8 }); M.gutter(b, H.open, H.yi, { spouts: [1, 1], color: PLAIN, line: FOOT })
  M.wingRoof(b, -X, -6, Z, 4.2, { rise: 0.32, ...TILE, right: false, end: (y) => Math.min(B.z1, B.z1 + 0.38 - (y - B.top + 0.12) / 0.32) }); pitched(b, 0, (B.z0 + B.z1) / 2, 2 * X, B.z1 - B.z0, B.top, { rise: 0.32, end: 0.36, color: PLAIN, ...TILE })
  slope(b, (u, s, h) => [lerp(-6.2, 6.4, u), lerp(4.85, 5.5, s) + 0.08 + h, lerp(Z + 0.1, 15.3, s)], 12.6, 4, { pitch: 1.5, row: 2 })
  // the room at the top: Augustus' in his day, likely at best for 49 BC
  { const [x0, x1, z0, z1] = R.r; for (const [s, at, a, c, l] of [['f', z1, x0, x1, [w(-12.1, 6.6, 0.8, 1.0, 'half')]], ['b', z0, x0, x1, [w(-12.1, 6.6, 0.8, 1.0, 'open')]], ['r', x1, z0, z1, [w(-3.3, 6.6, 0.8, 1.0, 'shut')]], ['l', x0, z0, z1, [w(-3.3, 6.6, 0.8, 1.0, 'open')]]]) wall(b, s, at, a, c, 4.6, R.top, PLAIN, l, bare); hipped(b, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, R.top, { rise: 0.4, ...TILE }) }
  // the short colonnade on the street
  const x = O.x, e = F + O.h; if (b.level) { b.box(0, 0, (Z + O.edge) / 2, 2 * x, F, O.edge - Z, PALE, 'flr'); b.box(0, 0, 22.86, 2 * x, STEP2, 0.24, ALBAN, 'flrt') } else b.box(0, 0, (Z + 23) / 2, 2 * x, F, 23 - Z, PALE, 'f')
  if (b.level) K.paving(b, { x0: -x, x1: x, z0: Z, z1: O.edge, y: F, nx: 11, nz: 3, joint: 0.015, bed: 0x6a665e, color: () => b.jit(0xb0a99c, 0.05) }); else slab(b, -x, x, Z, 23, F, 0xb0a99c)
  for (const c of O.cols) b.at(c, F, O.z, () => alban(b, O.h, O.r)); b.box(0, e, O.z, 2 * x - 0.1, 0.42, 0.7, ALBAN, b.level ? 'fblrd' : 'f'); if (b.level) { b.box(0, e + 0.42, O.z, 2 * x + 0.1, 0.12, 0.86, PALE, 'fblrtd'); K.joists(b, (u, v, h) => [u, e + 0.42 - h, v], -x + 0.1, x - 0.1, Z, O.z - 0.35, { n: 13, deep: 0.2, wide: 0.2, color: V.wood, back: 0xb98a58 }) }
  const y0 = e + 0.46, y1 = O.top + 0.35; slope(b, (u, s, h) => [lerp(-x - 0.3, x + 0.3, u), lerp(y0, y1, s) + 0.06 + h, lerp(22.95, Z, s)], 2 * x + 0.6, 4, { pitch: 1.2, row: 1.4 }); for (const s of both) b.both(() => b.tri([s * x, y0, O.z + 0.3], [s * x, y0, Z], [s * x, y1, Z], PLAIN)); if (b.level) wall(b, 'f', Z, -x, -6, 4.0, 5.4, PLAIN, [], bare), wall(b, 'f', Z, 6.2, x, 3.6, 5.4, PLAIN, [], bare)
  // the yard behind: beds, a shed, three walls
  for (const [s, at, a, c] of [['b', Y.z, -X, X], ['l', -X, Y.z, B.z0], ['r', X, Y.z, B.z0]]) wall(b, s, at, a, c, 0, Y.wall, PLAIN, [], foot); for (const [s, at, a, c] of [['f', Y.z + 0.36, -X, X], ['r', -X + 0.36, Y.z, B.z0], ['l', X - 0.36, Y.z, B.z0]]) pane(b, side(s, at), ...span(s, a, c), 0, Y.wall, 0, 0xe8d3a4)
  b.box(0, Y.wall, Y.z + 0.18, 2 * X + 0.1, 0.14, 0.56, 0xc55230, 'fblrt'); for (const s of both) b.box(s * (X - 0.18), Y.wall, (Y.z + B.z0) / 2, 0.56, 0.14, B.z0 - Y.z - 0.6, 0xc55230, 'lrt'); slab(b, -X + 0.3, X - 0.3, Y.z + 0.3, B.z0, 0.02, 0xc9b07a)
  { const [x0, x1, z0, z1] = [9.4, 17.1, -22.0, -15.4]; wall(b, 'f', z1, x0, x1, 0, 2.9, LIME, [w(15, 1.5)], bare); wall(b, 'l', x0, z0, z1, 0, 2.9, LIME, [], bare); if (b.level) { K.on(b, side('f', z1), 12, 0, 0, () => M.blindDoor(b, (u, v, h) => [u, v, h], 0, 0.02, 1.2, 2.2, {})) } hipped(b, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 2.9, { rise: 0.32, ...TILE, out: 0.35 }) }
  for (let i = 0; i < 5; i++) { const z = -20.8 + i * 2.3; b.box(-6, 0, z, 17, 0.14, 1.2, 0x8a6242, b.level ? 'flrt' : 't'); if (b.level) for (let j = 0; j < 9; j++) if (fleck(i, j) > 0.2) M.clump(b, -13.6 + j * 1.85, 0.2, z, 0.34, 0.26, { n: 4, seed: j + i, tones: i % 2 ? [0x4f7a4a, 0x6f9a54, 0x9ab86a] : [0x7a5a72, 0x6f8a5a, 0x9ab07a] }) } // winter cabbages
  if (!b.level) { pane(b, side('f', Z), -1.35, 1.35, F, F + 3.3, 0.09, 0x8f5f48); M.doorGlow(b, side('f', Z), 0, 2.7, 3.3, LIME, { y: F }); return }
  M.wayFrame(b, gaps.front, F, { faces: 'f', wide: 0.3, trim: ALBAN, lining: PLAIN, sill: PALE, cornice: false }); K.torch(b, -2.3, F + 2.5, Z, 0); K.torch(b, 2.3, F + 2.5, Z, 0); for (const x of [-6, 0, 6]) lamp(b, x, F + 2.3, Z + 1.7, 4.5, 0)
  for (const s of both) { b.at(s * 5.1, F, Z + 0.32, () => { b.box(0, 0.4, 0, 2.8, 0.12, 0.5, PALE, 'fblrtd'); for (const e of both) b.box(e * 1.05, 0, 0, 0.3, 0.4, 0.4, ALBAN, 'fblr') }) } // where callers waited
  { const z = O.z + 0.42, dry = { tones: [0x7a6a3c, 0x94824c, 0x655a36], gap: 0, string: 0, size: 0.2, step: 0.2, thick: 1.2 }; for (const e of both) { M.garland(b, [[e * 1.55, e * 0 + F + O.h + 0.28, z], [e * 1.2, F + O.h - 0.02, z], [e * 0.6, F + O.h - 0.12, z], [0, F + O.h + 0.24, z]], dry); M.garland(b, [[e * 1.55, F + O.h + 0.28, z], [e * 1.6, F + O.h - 0.4, z]], { ...dry, string: 0.4 }) } } // cypress for the dead man, gone dry, on the beam over the middle columns
  patch(b, side('l', -X), 10.6, 1.7, 1.6, 0.9, 'mend', 0xe8d3a4); patch(b, side('f', Z), -13.1, 1.6, 0.3, 1.9, 'crack'); patch(b, side('b', B.z0), 11, 1.3, 1.5, 0.8, 'rubble', 0x9c8a72)
}
const STEP2 = 0.1625

// ------------------------------------------------------------ the garden: a wall, another short colonnade, the plane tree, the pond
function garden(b) {
  const [x0, x1, z0, z1] = G.r, g = 0xd8bd88
  wall(b, 'f', Z, 6.2, X, 0, G.wall, PLAIN, [], foot); wall(b, 'r', X, B.z1, Z, 0, G.wall, PLAIN, [], foot); M.cornerStones(b, X, Z, G.wall, 1, 1, { color: PALE })
  b.box((8 + X) / 2, G.wall, Z - 0.2, X - 7.9, 0.15, 0.62, 0xc55230, 'fblrt'); b.box(X - 0.2, G.wall, (B.z1 + Z) / 2, 0.62, 0.15, Z - B.z1 - 0.5, 0xc55230, 'lrt')
  if (!b.level) { slab(b, x0, x1, z0, z1, F, g); slab(b, ...G.pond, F + 0.3, V.water); pane(b, side('l', x1), z0, z1, F, G.wall, 0, LIME) }
  else {
    for (const [s, at, a, c, h] of [['b', z1, x0, x1, G.wall], ['l', x1, z0, z1, G.wall], ['f', z0, x0, x1, 3.75], ['r', x0, z0, z1, 3.8]]) M.painted(b, side(s, at), ...span(s, a, c), F, h - F, { style: 'work', field: LIME, foot: FOOT, holes: M.holesIn(L, s, at, a, c, F) })
    slab(b, x0, G.col - 0.45, z0, z1, F, 0xcdb593); b.box(G.col, F - 0.1, (z0 + z1) / 2, 0.9, 0.13, z1 - z0, PALE, 'lrt'); K.paving(b, { x0: G.col + 0.45, x1, z0, z1, y: F, nx: 4, nz: 6, joint: 0, color: () => b.jit(g, 0.05) })
  }
  for (const z of G.zs) b.at(G.col, F, z, () => alban(b, G.h, 0.32)); const e = F + G.h; b.box(G.col, e, (z0 + z1) / 2, 0.56, 0.34, z1 - z0, ALBAN, b.level ? 'lrd' : 'r')
  slope(b, (u, s, h) => [lerp(G.eave + 0.1, 6.2, s), lerp(e + 0.34, 4.55, s) + 0.06 + h, lerp(z1 + 0.05, z0, u)], z1 - z0, 3.1, { pitch: 1.3, row: 1.6 }); if (b.level) K.joists(b, (u, v, h) => [v, e + 0.34 - h, z0 + z1 - u], z0, z1, x0, G.col - 0.28, { n: 14, deep: 0.16, wide: 0.16, color: V.wood, back: 0xc99a62 })
  M.planeTree(b, G.tree[0], F, G.tree[1], 14.6, 5.0, { seed: 2, girth: 0.74, leaf: 0.84 })
  if (!b.level) return
  M.wayFrame(b, gaps.garden, F, { faces: 'f', trim: ALBAN, lining: null, cornice: false })
  // the pond, raised in grey stone, with bearded mullets
  const q = G.pond, y = F + 0.42; M.pool(b, q, F, { rim: 0.34, high: 0.42, color: PALE, line: null, water: 0x2a8a90 })
  for (const [i, [u, v, a]] of [[0.16, 0.24, 2.2], [0.4, 0.2, 2.9], [0.64, 0.3, 3.4], [0.86, 0.22, 4.0], [0.27, 0.58, 2.5], [0.53, 0.62, 3.2], [0.78, 0.66, 2.7], [0.13, 0.82, 1.7]].entries()) b.at(lerp(q[0], q[1], u), y - 0.085, lerp(q[2], q[3], v), () => { // eight of them, coming up to be fed
    const c = i % 3 ? 0xd9683c : 0xeb9a5c, l = [[0.33, 0.012], [0.2, 0.075], [0, 0.1], [-0.2, 0.05], [-0.27, 0.02]], p = (j, m) => [sin((m * pi) / 3) * l[j][1], cos((m * pi) / 3) * l[j][1] * 0.8, l[j][0]]; for (let j = 0; j < 4; j++) for (let m = 0; m < 6; m++) b.both(() => b.quad(p(j, m), p(j, m + 1), p(j + 1, m + 1), p(j + 1, m), m === 0 || m === 5 ? dim(c, 0.86) : c)); b.both(() => { b.tri([0, 0.035, -0.24], [0.1, 0.02, -0.42], [-0.02, 0.02, -0.34], c); b.tri([0, 0.035, -0.24], [-0.02, 0.02, -0.34], [-0.1, 0.02, -0.4], c) })
  }, a, 1.2 + 0.35 * fleck(i, 4))
  for (let i = 0; i < 32; i++) { const a = i * 2.4, r = 1.3 + 4.6 * fleck(i, 1), x = G.tree[0] + sin(a) * r, z = G.tree[1] + cos(a) * r; if (x < G.col + 0.6 || x > x1 - 0.2 || z > z1 - 0.2 || z < q[3] + 0.5) continue; b.at(x, F + 0.02, z, () => b.both(() => { const c = [0x9a5228, 0xc4742e, 0xe0a050][i % 3]; b.tri([-0.13, 0, 0], [0, 0.01, -0.15], [0.13, 0, 0], c); b.tri([-0.13, 0, 0], [0.13, 0, 0], [0, 0.03, 0.13], c) }), a) } // dry leaves
  for (const z of [5.8, 15.4]) K.torch(b, x0, F + 2.35, z, pi / 2)
}

// ------------------------------------------------------------ the hall: no marble, no fine floor, and a mirror
function hall(b) {
  const r = H.r, top = H.top - F, hs = (s, at, a, c) => M.holesIn(L, s, at, a, c, F), MORTAR = 0xc99a7a
  slab(b, -W.x, W.x, W.z0, W.z1, F, MORTAR); for (const s of ['r', 'l']) M.painted(b, side(s, s === 'r' ? -W.x : W.x), ...span(s, W.z0, W.z1), F, W.top - F, { style: 'work', field: LIME, foot: FOOT }); pane(b, (u, v) => [u, W.top, v], -W.x, W.x, W.z0, W.z1, 0, 0x9a6a42); M.painted(b, side('b', W.z1), -W.x, W.x, F, W.top - F, { style: 'work', field: LIME, foot: FOOT, holes: hs('b', W.z1, -W.x, W.x) }); b.at(0, F, 18.78, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 1.5, color: 0x5a3a2a }))
  M.room(b, r, F, top, { gaps: [...L, { on: 'z', at: r[3], c: 0, w: 2 * W.x, top: W.top - F }], ceiling: false, walls: { style: 'work', field: LIME, foot: FOOT }, floor: MORTAR }); M.hallTop(b, r, H.open, H.top, H.yi, { crown: LIME, back: 0xb07a4a, beam: 0x6d4a34 }); M.pool(b, H.pool, F, { color: PALE, line: null })
  for (const [s, at, a, c] of [['f', r[2], r[0], r[1]], ['r', r[0], r[2], r[3]], ['l', r[1], r[2], r[3]], ['b', r[3], r[0], r[1]]]) { const m = side(s, at), [p, q] = span(s, a, c), h = hs(s, at, a, c); for (const [u0, u1] of h.length ? [[p, h[0][0] - 0.25], [h[0][1] + 0.25, q]] : s === 'b' ? [[p, -1.7], [1.7, q]] : [[p, q]]) pane(b, m, u0, u1, F + 3.5, F + 3.58, 0.012, FOOT) } // one grey line is all the decoration
  // the floor, worn by forty years of callers: from the door to the mirror, and hollow where he stood
  for (const [x, z, w, l, k] of [[0, 13.6, 1.0, 1.3, 1.07], [-2.45, 9.4, 0.5, 4.2, 1.06], [2.45, 9.4, 0.5, 4.2, 1.06], [0, 5.5, 1.5, 0.9, 1.08]]) b.at(x, F + 0.006, z, () => b.lathe([[1, 0], [0, 0.002]], 12, dim(MORTAR, k)), 0, [w, 1, l]); for (const [w, c, y] of [[0.72, 0xe3c2a2, 0.012], [0.5, 0xb98a6a, 0.016]]) b.at(0, F + y, 4.75, () => b.lathe([[1, 0], [0, 0.002]], 12, c), 0, [w, 1, w * 0.75]); for (const e of both) b.at(e * 0.17, F + 0.022, 4.72, () => b.lathe([[1, 0], [0, 0.002]], 7, 0x9a6e54), e * 0.15, [0.1, 1, 0.24])
  // the mirror: a man's height of polished bronze in a plain frame; a cloth has slipped from one corner
  put(b, 'mirror', () => {
    const f = K.faceTo(0, 0), t = 0x6d3c24; for (const e of both) { b.box(e * 0.72, 0, 0, 0.14, 2.6, 0.16, t, 'fblrt'); b.box(e * 0.72, 0, 0, 0.2, 0.12, 0.62, t, 'fblrt'); b.at(e * 0.72, 2.6, 0, () => b.lathe([[0.05, 0], [0.11, 0.09], [0, 0.2]], 6, V.bronze)) } b.box(0, 2.42, 0, 1.44, 0.14, 0.12, t, 'fbtd'); b.box(0, 0.3, 0, 1.44, 0.12, 0.12, t, 'fbtd'); b.box(0, 0.42, 0, 1.3, 2.0, 0.06, 0x9a6a34, 'fblr')
    b.lit(0.35, () => { b.quad(f(-0.62, 0.45, 0.045), f(0.62, 0.45, 0.045), f(0.62, 2.39, 0.045), f(-0.62, 2.39, 0.045), 0xe8b45c, 0.72, 0.86, 1.2, 1.02); b.quad(f(-0.62, 1.2, 0.048), f(-0.62, 0.95, 0.048), f(0.62, 2.0, 0.048), f(0.62, 2.35, 0.048), 0xf6d690); b.quad(f(-0.62, 0.8, 0.048), f(-0.62, 0.72, 0.048), f(0.62, 1.78, 0.048), f(0.62, 1.88, 0.048), 0xf6d690)
      // what it shows is only light and the doorway behind you
      for (const [w, v0, v1, c] of [[0.3, 0.6, 2.2, 0xecbe6a], [0.21, 0.66, 2.12, 0xf0c878], [0.12, 0.74, 2.02, 0xf4d38a]]) pane(b, f, 0.02 - w, 0.02 + w, v0, v1, 0.049 + (0.3 - w) * 0.03, c) })
    b.both(() => { const c = 0x5a5f6a; b.quad(f(0.2, 2.66, 0.11), f(0.86, 2.66, 0.11), f(0.88, 1.0, 0.2), f(0.55, 1.55, 0.13), c); b.quad(f(0.55, 1.55, 0.135), f(0.88, 1.0, 0.205), f(0.8, 0.5, 0.17), f(0.62, 0.95, 0.12), dim(c, 0.82)); b.quad(f(0.2, 2.66, 0.11), f(0.2, 2.66, -0.1), f(0.86, 2.66, -0.1), f(0.86, 2.66, 0.11), dim(c, 1.15)); b.quad(f(0.2, 2.66, -0.1), f(0.86, 2.66, -0.1), f(0.86, 1.5, -0.12), f(0.25, 1.8, -0.12), dim(c, 0.7)) })
  })
  // his toga on a stand, its folds still laid as he laid them
  put(b, 'toga', () => { b.box(0, 0, 0, 0.6, 0.06, 0.6, V.wood, 'fblrt'); b.box(0, 0, 0, 0.07, 1.75, 0.07, V.wood, 'fblr'); b.box(0, 1.6, 0, 0.62, 0.08, 0.1, V.wood, 'fblrt'); const n = 14, w = [0xfff6e0, 0xe6d4b0]; b.both(() => { for (let i = 0; i < n; i++) { const p = (k, r, v, z) => { const a = (k * tau) / n, q = r * (k % 2 ? 1 : 0.86); return [sin(a) * q, v, cos(a) * q * z] }; b.quad(p(i, 0.36, 0.2, 0.8), p(i + 1, 0.36, 0.2, 0.8), p(i + 1, 0.27, 1.25, 0.7), p(i, 0.27, 1.25, 0.7), w[i % 2]); b.quad(p(i, 0.27, 1.25, 0.7), p(i + 1, 0.27, 1.25, 0.7), p(i + 1, 0.3, 1.66, 0.45), p(i, 0.3, 1.66, 0.45), w[(i + 1) % 2]) } }); for (let i = 0; i < 4; i++) b.limb([0.3, 1.66 - i * 0.05, 0.12 + i * 0.03], [-0.28, 0.95 - i * 0.1, 0.26 + i * 0.02], 0.055, 0.075, w[i % 2], 5); b.limb([0.3, 1.66, 0.12], [0.33, 0.55, 0.16], 0.07, 0.09, w[0], 5) }, 0.3)
  put(b, 'stoolA', () => M.stool(b, { seat: V.wine }), 1.0); put(b, 'stoolB', () => M.stool(b, { seat: 0x5a7a86 }), 1.2); put(b, 'stoolC', () => M.stool(b, { seat: 0x8a7a68 }), 1.9); put(b, 'benchL', () => { b.box(0, 0.4, 0, 0.5, 0.1, 1.5, V.wood, 'fblrtd'); for (const e of both) b.box(0, 0, e * 0.55, 0.4, 0.4, 0.12, V.oak, 'fblr') })
  // forty years of speeches, and the clerk's table where they are copied
  b.at(r[0], F, things.books[1], () => { M.bookcase(b, 3.4, 2.7, { nu: 6, nv: 5, seed: 3, full: 0.94, tags: 0.55 }); for (const [x, q] of [[-1.2, 0.24], [1.25, 0.22]]) b.at(x, 2.7, 0.24, () => M.bookBox(b, q, 0.4, { seed: x, open: x > 0 })) }, pi / 2); b.at(things.booksB[0], F, r[2], () => M.bookcase(b, 2.3, 2.7, { nu: 4, nv: 5, seed: 8, full: 0.8, tags: 0.55 }))
  put(b, 'desk', () => { M.table(b, 1.9, 0.95, 0.9, { top: V.wood, legs: V.oak }); b.at(-0.35, 0.91, 0.08, () => { M.sheet(b, (u, v, o) => [u, o, -v], 0, 0.3, 0.62, 0.55, { lines: 6, o: 0.004 }); b.at(0, 0.02, -0.32, () => M.scroll(b, 0.62, 0.05, { tie: 0 })); b.at(0, 0.02, 0.3, () => M.scroll(b, 0.62, 0.035, { tie: 0 })) }); b.at(0.42, 0.91, 0.0, () => { M.sheet(b, (u, v, o) => [u, o, -v], 0, 0.28, 0.5, 0.5, { lines: 3, o: 0.004 }); b.limb([0.1, 0.03, 0.05], [0.3, 0.3, 0.1], 0.012, 0.014, V.pale, 3, false) }); b.at(0.8, 0.9, 0.25, () => M.inkwell(b)); b.at(0.82, 0.9, -0.25, () => M.deskLamp(b, 0.9)); for (let i = 0; i < 4; i++) b.at(-0.78, 0.92 + (i > 2 ? 0.1 : 0), -0.25 + (i % 3) * 0.12, () => M.scroll(b, 0.24, 0.05)) }, -pi / 2); lamp(b, 5.1, F + 1.5, things.desk[1] + 0.8, 3, 0)
  put(b, 'chest', () => M.chest(b, 1.3, 0.8, 0.8, { open: 1.9, full: [V.papyrus, V.papyrus, V.wine, V.papyrus] }), pi / 2)
  put(b, 'masks', () => { b.box(0, 0, 0, 1.4, 0.9, 0.56, V.oak, 'fblrt'); b.box(0, 0.9, -0.04, 1.3, 1.1, 0.42, 0x7a4a2c, 'fblrt'); for (const e of both) { pane(b, K.faceTo(e * 0.32, 0.17), -0.27, 0.27, 0.98, 1.92, 0.01, e < 0 ? 0x2a1712 : 0x8a5a34); if (e > 0) pane(b, K.faceTo(e * 0.32, 0.17), -0.2, 0.2, 1.06, 1.84, 0.02, 0x9c6a40) } M.maskFace(b, K.faceTo(-0.32, 0.18), 0, 1.45, 0.19, 1); b.at(-0.64, 0.9, 0.17, () => b.box(-0.26, 0.06, 0.02, 0.52, 0.98, 0.04, 0x8a5a34, 'fblrt'), -0.9) }) // the cupboard of ancestors' faces, one door open
  put(b, 'jarsH', () => { for (let i = 0; i < 3; i++) { const x = (i % 2) * 0.12, z = -0.5 + i * 0.5; amphora(b, x, 0, z, 0.95, i % 2 ? P.clayPale : P.clay); b.at(x, 1.14, z, () => b.lathe([[0.13, 0], [0.12, 0.09], [0, 0.12]], 7, 0xf0e2c4)); b.box(x - 0.17, 0.78, z + 0.08, 0.02, 0.16, 0.1, V.papyrus, 'fblr') } }) // sealed and labelled: three of more than ten thousand; put(b, 'lampH', () => K.lampStand(b, 1.85)); lamp(b, 2.0, F + 2.1, 3.3, 4.6, 0.9); lamp(b, 0, F + 1.8, 4.2, 2.6, 0); lamp(b, 0, F + 2.6, 16.6, 3, 0); K.torch(b, r[0], F + 2.5, 11.6, pi / 2)
  for (const [s, z] of [['r', 5.9], ['l', 12.4]]) M.blindDoor(b, side(s, s === 'r' ? r[0] : r[1]), span(s, z, z)[0], F, 1.1, 2.2, { trim: 0x8a6a4c, cloth: 0x7a7068 }); M.wayFrame(b, gaps.garden, F, { faces: 'b', thick: 0.56, trim: 0x8a6a4c, lining: PLAIN, sill: PALE, cornice: false })
}
function court(b) { // small things in the garden
  put(b, 'jars', () => { amphora(b, -0.5, 0, -0.42, 1.0, P.clay); amphora(b, -0.35, 0.2, 0.5, 0.8, P.clayPale, 1.5, 0.96 + pi) }); M.spill(b, [[10.12, 14.17, 0.07], [10.4, 13.86, 0.13], [10.62, 13.66, 0.12], [10.95, 13.42, 0.2], [11.3, 13.12, 0.26]], F + 0.012, 0x5a2430, 0xcfb482) // the last jar, and its wine run down to the roots
  put(b, 'seat', () => { b.box(0, 0.42, 0, 0.6, 0.12, 2.8, PALE, 'fblrtd'); for (const e of both) b.box(0, 0, e, 0.44, 0.42, 0.3, ALBAN, 'fblr') }); put(b, 'bucket', () => { b.lathe([[0.2, 0], [0.27, 0.36], [0.23, 0.34], [0, 0.28]], 8, [V.wood, V.wood, 0xd8b98a]); b.both(() => b.lathe([[0.275, 0.24], [0.275, 0.29]], 8, V.bronze)) })
  put(b, 'stand', () => { b.box(0, 0, 0, 0.7, 0.14, 0.44, PALE, 'fblrt'); b.box(0, 0.14, 0, 0.54, 0.85, 0.32, 0xb0a99c, 'fblr'); b.box(0, 0.99, 0, 0.7, 0.12, 0.44, PALE, 'fblrtd'); b.at(0, 1.11, 0, () => { b.lathe([[0.06, 0], [0.16, 0.04], [0.18, 0.09], [0, 0.06]], 8, V.bronze) }) }); for (const k of ['laurelA', 'laurelB']) put(b, k, () => M.tub(b, 0, 0, 0, { r: 0.32, h: 1.35, seed: k.length, pot: 0x8a857c }))
  lamp(b, 12, F + 2.4, 9.2, 3, 0); lamp(b, 15.4, F + 2.2, 15.6, 2.6, 0)
}

function shut(b) {
  if (!b.level) return M.hallGhost(b, H.r, H.open, H.pool, F, H.top, H.yi, { floor: 0xc99a7a })
  b.at(0, F, 18.92, () => M.leaves(b, gaps.front.w, gaps.front.top, { open: 0, color: 0x5a3a2a })); b.at(6.0, F, gaps.garden.c, () => M.leaves(b, gaps.garden.w, gaps.garden.top, { open: 0, color: 0x5a3a2a, studs: false }), -pi / 2)
  M.hallGhost(b, H.r, H.open, H.pool, F, H.top, H.yi, { floor: 0xc99a7a, wall: 0xf0dfb8, foot: FOOT, rim: { color: PALE, line: null } })
}
const yard = (b) => { slab(b, -60, 60, 23, 75, -0.02, 0xd0b588); slab(b, -60, 60, -75, 23, -0.03, 0xbdb070) }

const near = ['near'], two = ['near', 'far']
export default {
  id: 'hortensius', kind: 'grand', name: 'Hortensius\' House', sub: 'House of a great speaker, Palatine, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'Augustus later lived in this house for more than forty years. Suetonius calls it remarkable “neither for size nor elegance”: short colonnades of Alban stone, no marble decoration, no handsome floors.' },
    { kind: 'known', text: 'Hortensius dressed before a mirror and arranged each fold of his toga on purpose. He once took a colleague to court for bumping into him in a narrow place and spoiling the folds.' },
    { kind: 'known', text: 'He practised movement more than words. The famous actors Roscius and Aesopus came to court when he spoke, to learn his gestures for the stage. The two stools by the mirror are for them.' },
    { kind: 'known', text: 'At his country houses he watered plane trees with wine and doted on his fish. Pliny says he left his heir more than ten thousand jars of wine.' },
    { kind: 'guessed', text: 'The plane tree, the spilt wine and the pond in this town house are ours. So are the dry garland and the cloth on the mirror.' },
    { kind: 'likely', text: 'He died in the summer of 50 BC. In January 49 BC the house probably belonged to his son Quintus, but no writer says so.' },
    { kind: 'likely', text: 'Augustus had a room at the top of the house for working undisturbed, which he called “Syracuse”. That belongs to his time. Whether it was already there in 49 BC, nobody says.' },
    { kind: 'guessed', text: 'The plan and size. The ruins shown today as the House of Augustus belong to later building, and experts disagree about which remains, if any, were Hortensius’ house.' },
  ],
  pieces: { house: { w: 36, d: 46, draw: house, versions: two, reach: 7 }, garden: { w: 12, d: 17, draw: garden, versions: two, reach: 7 }, shut: { w: 13, d: 17, draw: shut, versions: two }, hall: { w: 12, d: 17, draw: hall, versions: near, reach: 7 }, court: { w: 11, d: 16, draw: court, versions: near, reach: 5 }, yard: { w: 120, d: 150, draw: yard, versions: near, ground: 0 } },
}
