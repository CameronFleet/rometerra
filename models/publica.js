// The Domus Publica on the Sacred Way, where Caesar's household lives while he is away, January 49 BC. One piece, `house`: two shops, between them a deep red porch hung with arms from Gaul, a hall open to the sky
// with an empty chair, and a garden court. All measures come from D in gallery/plan/publica.js. Sources and guesses: sources/publica.md.
import { C, P, dim, mix, pi, lamp, fleck, casement, face, shop, lean, slope, awning, patch } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, F, gaps } from '../gallery/plan/publica.js'
const tau = 2 * pi, { sin, cos } = Math, both = [1, -1], { STONE: S, range, faceTo, pane, slab } = K, { V, side, span } = M, lerp = (a, c, t) => a + (c - a) * t, Ls = Object.values(gaps)
const CREAM = 0xf0d6a2, RED = 0x9f2e22, WINE = 0x6d1f20, LINE = S.ivory, PURPLE = 0x6a2348, BRASS = 0xd09a3c, WHITE = [1.1, 1.03, 0.8], TILE = { pitch: 1.45, row: 1.9 }
const { hall: H, garden: G, porch: O, shop: T } = D

// A long Gaulish shield, 1.7 high, with a wooden spine, its face to +z.
function shield(b, field, mark) {
  const n = b.level === 2 ? 14 : b.level ? 10 : 6, p = (i, k) => { const a = (i * tau) / n; return [sin(a) * 0.43 * k, cos(a) * 0.86 * k, 0.16 - 0.1 * k * k] }
  if (b.level) for (let i = 0; i < n; i++) b.quad(p(i, 1.06), p(i + 1, 1.06), p(i + 1, 0.93), p(i, 0.93), BRASS)
  for (let i = 0; i < n; i++) b.tri([0, 0, 0.16], p(i + 1, 0.94), p(i, 0.94), field)
  if (!b.level) return
  for (const s of both) for (const v of [0.42, -0.42]) { const q = [[0.1, v - 0.16], [0.27, v], [0.1, v + 0.16]].map(([x, y]) => [s * x, y, 0.165]); b.tri(...(s > 0 ? q : q.reverse()), mark) }
  b.at(0, 0, 0.13, () => b.relief([[0.05, -0.68], [0.13, 0], [0.05, 0.68], [-0.05, 0.68], [-0.13, 0], [-0.05, -0.68]], 0.14, BRASS, 0.5, 0.75))
}
// A carnyx, the war trumpet of the Gauls: a tall bronze pipe ending in a boar's head with an open mouth. h to the crest; it looks to +z.
function carnyx(b, h) {
  const L = b.level, n = L === 2 ? 7 : L ? 5 : 3, y = h - 0.62
  b.limb([0, 0.1, 0], [0, y - 0.35, 0], 0.05, 0.075, BRASS, n); b.limb([0, y - 0.35, 0], [0, y, 0.12], 0.08, 0.13, BRASS, n, false); b.limb([0, y, 0.1], [0, y + 0.12, 0.42], 0.17, 0.2, BRASS, n)
  b.limb([0, y + 0.18, 0.36], [0, y + 0.3, 0.98], 0.17, 0.09, BRASS, n); if (!L) return
  b.limb([0, y + 0.0, 0.4], [0, y - 0.12, 0.86], 0.12, 0.06, dim(BRASS, 0.85), n); b.both(() => { for (let i = 0; i < 5; i++) { const z = 0.02 + i * 0.13, v = y + 0.14 + i * 0.045; b.tri([0, v + 0.05, z], [0, v + 0.1, z + 0.16], [0, v + 0.42 - i * 0.03, z - 0.05], RED) } })
  if (L === 2) for (const s of both) { b.limb([s * 0.12, y + 0.3, 0.38], [s * 0.3, y + 0.52, 0.22], 0.08, 0.02, BRASS, 4); b.box(s * 0.13, y + 0.27, 0.6, 0.06, 0.09, 0.1, 0xb8321f, 'flrt'); b.limb([s * 0.07, y + 0.03, 0.78], [s * 0.1, y + 0.2, 0.86], 0.03, 0.01, BONE, 4) }
}
const BONE = [1.1, 1.02, 0.82]

function house(b) {
  const L = b.level, near = L === 2, wall = (s, at, a, c, y0, y1, wins = [], o = {}) => M.outerWall(b, Ls, s, at, a, c, y0, y1, o.color || CREAM, wins, { foot: RED, high: 1.5, line: LINE, base: F, ...o }), bare = { foot: null }
  const w = (u, v, leaf = 'lattice', x = 0.75, y = 0.9) => casement(u, v, x, y, leaf, 0x7a3426, { sill: P.travertine })
  const { X, Z } = D
  // ---- the outer walls
  wall('l', -X, H.z0, H.z1, 0, H.top, [w(-0.6, 2.9, 'shut'), w(2.6, 2.9), w(5.8, 2.9)]); wall('r', X, H.z0, H.z1, 0, H.top, [w(-0.6, 2.9), w(2.6, 2.9, 'shut'), w(5.8, 2.9)])
  wall('l', -X, D.back, H.z0, 0, G.wall); wall('r', X, D.back, H.z0, 0, G.wall); wall('b', D.back, -X, X, 0, G.wall)
  wall('b', H.z0, -X, X, 3.6, H.top, [], bare); for (const s of both) { wall('f', H.z1, s > 0 ? T.x0 : -X, s > 0 ? X : -T.x0, 4.1, H.top, [], bare); wall(s > 0 ? 'r' : 'l', s * X, H.z1, Z, 0, T.top) }
  b.box(0, G.wall, D.back + 0.16, 2 * X + 0.1, 0.13, 0.5, 0xcf6a40, 'fblrt'); for (const s of both) b.box(s * (X - 0.16), G.wall, (D.back + H.z0) / 2 + 0.2, 0.5, 0.13, H.z0 - D.back - 0.4, 0xcf6a40, 'lrt')
  // ---- the hall's roof, falling in to the opening
  M.ringRoof(b, [-X - 0.36, X + 0.36, H.z0 - 0.36, H.z1 + 0.36], [-7.0, 7.0, -0.5, 5.7], H.open, H.top - 0.02, H.ridge, H.yi, TILE); M.gutter(b, H.open, H.yi, { spouts: near ? [1, 1] : [0, 0], color: V.cream, line: RED, tiles: 1.2 })
  // ---- two shops on the street
  for (const s of both) {
    const m = s * (T.x0 + X) / 2, W = X - T.x0
    b.at(m, 0, 0, () => {
      const f = [(u, v, h) => [u, v, Z + h], W], q = s > 0 ? [shop(0, 3.6, 0.12, 2.55, 2)] : []
      if (s > 0 && near) { // a flower seller: garlands for the shrine next door
        const [o] = q, a = o.u0, c = o.u1, g = f[0]; K.skin(b, g, -W / 2, W / 2, 0, T.top, CREAM, { holes: [[a, c, 0, o.v1]], du: 3, dv: 3 }); pane(b, g, a, c, 0, o.v1, -1.6, 0x7a4632); b.quad(g(a, 0, 0), g(a, 0, -1.6), g(a, o.v1, -1.6), g(a, o.v1, 0), 0x8a5238); b.quad(g(c, 0, -1.6), g(c, 0, 0), g(c, o.v1, 0), g(c, o.v1, -1.6), 0x8a5238); b.quad(g(a, o.v1, -1.6), g(c, o.v1, -1.6), g(c, o.v1, 0), g(a, o.v1, 0), 0x5a3022); b.quad(g(a, 0.02, 0), g(c, 0.02, 0), g(c, 0.02, -1.6), g(a, 0.02, -1.6), 0xb08a60)
        b.box(-0.2, 0, Z - 0.35, 2.9, 0.95, 0.6, 0x2f6a72, 'fblr'); b.box(-0.2, 0.95, Z - 0.33, 3.05, 0.1, 0.76, S.travertine, 'fblrtd'); K.bar(b, g, a - 0.2, o.v1 + 0.14, c + 0.2, o.v1 + 0.14, 0.26, 0.14, V.wood)
        for (let i = 0; i < 9; i++) { const x = -1.45 + i * 0.31; b.blob(x, 1.14, Z - 0.3 + 0.16 * (i % 2), 0.15, 0.12, 0.15, [0xd8402f, 0xf0c04a, [1.1, 1.05, 0.95], 0xb0407a][i % 4], 6) } for (let i = 0; i < 4; i++) { const x = -1.2 + i * 0.75; K.swags(b, faceTo(x, Z - 0.75, 0, 1.55), -0.34, 0.34, 0, 0.7, { wide: 0.68, color: [0xc8483a, 0x7f9a44, 0xe8b84a, 0x7f9a44][i], disc: S.luna, h: 0 }) }
      } else face(b, f, 0, T.top, CREAM, q, { flag: 0, step: 3 })
      if (s < 0) { const g = f[0]; pane(b, g, -1.9, 1.9, 0.05, 2.65, L ? 0.03 : 0.07, 0x5a3022); if (L) { for (let i = 0; i < 9; i++) K.bar(b, g, -1.68 + i * 0.42, 0.08, -1.68 + i * 0.42, 2.6, 0.37, 0.1, near ? b.jit(0x8a5030, 0.1) : 0x8a5030); K.bar(b, g, -1.95, 1.35, 1.95, 1.35, 0.14, 0.16, P.iron); K.bar(b, g, -2.1, 2.78, 2.1, 2.78, 0.26, 0.16, V.wood) } } // boarded up: nobody lets it while the master is away
      const side2 = s > 0 ? [[-W / 2, -1.85], [1.85, W / 2]] : [[-W / 2, -2.0], [2.0, W / 2]]; for (const [a, c] of side2) { pane(b, f[0], a, c, 0, 1.5, 0.05, RED, 0.8, 0.8, 1, 1); if (near) pane(b, f[0], a, c, 1.5, 1.6, 0.06, LINE) }
      if (s > 0 && L) awning(b, 0, Z + 0.02, 4.0, 2.75 + 0.25, 0.62, 0.3, false)
    })
    lean(b, s * (T.x0 + X - 0.1) / 2, (H.z1 + Z) / 2, X - T.x0 - 0.1, Z - H.z1, T.top, 0.24, { out: 0.34, color: CREAM, pitch: 1.3 })
  }
  // ---- the porch between them: deep red, two white columns, a step up from the street
  const e = F + O.h; for (const s of both) {
    wall(s > 0 ? 'r' : 'l', s * T.x0, H.z1, Z, 3.3, O.top, [], bare); const a = s > 0 ? O.x : -T.x0, c = s > 0 ? T.x0 : -O.x; pane(b, faceTo(0, Z), a, c, 0, O.top, 0.02, CREAM); pane(b, faceTo(0, Z), a, c, 0, 1.5, 0.06, RED); if (near) pane(b, faceTo(0, Z), a, c, 1.5, 1.6, 0.07, LINE)
    const m = side(s > 0 ? 'l' : 'r', s * O.x), [u, v] = span(s > 0 ? 'l' : 'r', H.z1, Z); pane(b, m, u, v, F, O.top, 0, RED); if (L) { pane(b, m, u, v, F, F + 0.9, 0.015, WINE); pane(b, m, u, v, F + 0.9, F + 1.0, 0.03, LINE); if (near) for (let i = 0; i < 2; i++) { const p = lerp(u, v, i / 2) + 0.2, q = lerp(u, v, (i + 1) / 2) - 0.2; pane(b, m, p, q, F + 1.15, 3.8, 0.012, BRASS); pane(b, m, p + 0.07, q - 0.07, F + 1.22, 3.73, 0.024, 0xb83a28) } }
  }
  if (L) { b.box(0, 0, (H.z1 + Z) / 2, 2 * O.x, F, Z - H.z1, P.travertine, 'f'); b.box(0, 0, Z + 0.2, 2 * O.x, F / 2, 0.4, P.travertine, 'flrt'); K.paving(b, { x0: -O.x, x1: O.x, z0: H.z1, z1: Z, y: F, nx: near ? 8 : 2, nz: near ? 5 : 1, joint: 0, color: (i, j) => ((i + j) % 2 ? 0xf0e2c4 : 0x5a4a48) }) } else { b.box(0, 0, (H.z1 + Z) / 2 + 0.2, 2 * O.x, F, Z - H.z1 + 0.4, P.travertine, 'ft') }
  for (const x of O.cols) b.at(x, F, O.colz, () => (L ? K.column(b, { h: O.h, r: O.r, base: O.r, cap: O.r * 1.15, style: 'ionic', shaft: WHITE, white: S.ivory }) : b.lathe([[O.r * 1.1, 0], [O.r, O.h]], 4, WHITE, 0, tau, pi / 4)))
  b.box(0, e, O.colz, 2 * O.x + 0.02, O.top - e + 0.1, 0.62, WHITE, L ? 'fbd' : 'f'); if (near) { pane(b, faceTo(0, O.colz + 0.31), -O.x, O.x, e + 0.12, e + 0.4, 0.02, RED) }
  if (L) pane(b, (u, v) => [u, O.top - 0.08, v], -O.x, O.x, H.z1, Z, 0, 0x8a5636)
  { const x = T.x0 + 0.12, z0 = Z + 0.4, z1 = 6.9, y0 = O.top + 0.04, y1 = 5.78; slope(b, (u, s, h) => [lerp(-x, x, u), lerp(y0, y1, s) + 0.08 + h, lerp(z0, z1, s)], 2 * x, z0 - z1, { pitch: 1.1, row: 1.6 }); for (const s of both) { const q = [[s * T.x0, O.top - 0.02, Z], [s * T.x0, O.top - 0.02, 6.9], [s * T.x0, y1, 6.9], [s * T.x0, y0 + 0.08, Z]]; b.quad(...(s > 0 ? q : q.reverse()), CREAM) } pane(b, faceTo(0, Z + 0.36), -x, x, O.top - 0.1, O.top + 0.16, 0, L ? WHITE : S.shade); if (L) { b.quad([-x, O.top - 0.1, Z], [x, O.top - 0.1, Z], [x, O.top - 0.1, Z + 0.36], [-x, O.top - 0.1, Z + 0.36], S.shade); for (const s of both) b.box(s * x, O.top - 0.1, Z + 0.18, 0.02, 0.26, 0.36, WHITE, 'lr') } }
  // ---- arms taken in Gaul, fixed about the door as victors do
  for (const s of both) { b.at(s * 3.65, 2.75, Z + 0.06, () => shield(b, s > 0 ? 0x2f6f74 : 0xd89a2e, s > 0 ? 0xf0c860 : 0x8a2a22)); b.at(s * (T.x0 + 0.02), 0, Z + 0.26, () => carnyx(b, 5.95), s * 1.25, 1); if (L) b.box(s * (T.x0 + 0.02), 2.2, Z + 0.14, 0.26, 0.1, 0.32, P.iron, 'flrtd') }
  if (L) for (const s of both) for (const [z, y, c, k] of [[9.3, 2.75, s > 0 ? 0xa8402a : 0x5f8a6a, 0xf0dca8], [11.0, 2.75, s > 0 ? 0xe2b04a : 0x35588c, s > 0 ? 0x5a2320 : 0xf0c860]]) b.at(s * (O.x - 0.03), y, z, () => shield(b, c, k), -s * pi / 2, 0.86)
  // ---- the back wall of the porch and the door, one leaf open
  if (!L) { pane(b, side('f', H.z1), -O.x, O.x, F, O.top, 0, RED); b.lit(0.9, () => pane(b, side('f', H.z1), -1.3, 1.3, F, F + 3.2, 0.06, 0x7a4228)) }
  else {
    wall('f', H.z1, -O.x, O.x, F, O.top, [], { color: RED, foot: null }); M.wayFrame(b, gaps.front, F, { thick: 0.42, trim: S.travertine, lining: CREAM, wide: 0.28 }); b.at(1.3, F + 0.03, 7.95, () => b.box(-0.03, 0, -0.65, 0.09, 3.1, 1.28, 0x5f2f20, 'fblrt')); b.at(-1.3, F + 0.03, 8.05, () => { b.box(0.62, 0, 0, 1.24, 3.1, 0.1, 0x7a3c22, 'fblrt'); if (near) for (const v of [0.12, 1.05, 2.2]) { b.box(0.62, v, 0.06, 0.95, 0.72, 0.03, 0x9a5230, 'f'); } for (const v of [0.05, 0.92, 2.0, 2.98]) b.box(0.62, v, 0, 1.24, 0.08, 0.15, V.bronze, 'fbt') }, -0.5)
    b.at(0, F, H.z1, () => K.swags(b, faceTo(0, 0, 0, 3.55), -1.6, 1.6, 0, 0.42, { wide: 1.07, color: 0x6a7a3a, disc: BRASS, h: 0.08 })) // laurel for his victories
    for (const s of both) K.torch(b, s * 2.15, F + 2.35, H.z1, 0)
  }
  // ---- the hall: an open pool, the ivory chair nobody sits on, letters nobody has answered
  const r = H.r
  if (!L) { slab(b, r[0], r[1], r[2], r[3], F, 0xe8dcc0); slab(b, ...H.pool, F + 0.12, V.water) }
  else {
    K.paving(b, { x0: r[0], x1: r[1], z0: r[2], z1: r[3], y: F, nx: near ? 11 : 2, nz: near ? 11 : 2, joint: 0, color: (i, j) => ((i + j) % 2 && near ? 0x6a5652 : 0xf0e4c8) }); M.pool(b, H.pool, F, { line: null, rim: 0.32 })
    for (const [s, at, a, c] of [['f', r[2], r[0], r[1]], ['b', r[3], r[0], r[1]], ['r', r[0], r[2], r[3]], ['l', r[1], r[2], r[3]]]) { const m = side(s, at), [u, v] = span(s, a, c), hs = M.holesIn(Ls, s, at, a, c, F); K.skin(b, m, u, v, F, H.high, 0xd9a04a, { holes: hs, du: 3, dv: 3 }); K.skin(b, m, u, v, F, F + 0.95, WINE, { holes: hs, du: 99, h: 0.015 }); if (near) K.skin(b, m, u, v, F + 3.0, F + 3.14, LINE, { holes: hs, du: 99, h: 0.03 }) }
    if (near) M.hallTop(b, r, H.open, H.high, H.yi, { crown: 0xd9a04a }); else M.hallCeiling(b, r, H.open, H.high)
    M.wayFrame(b, gaps.back, F, { trim: S.travertine, lining: CREAM })
    b.at(0, F, -1.5, () => { b.box(0, 0, 0, 2.6, 0.18, 1.7, S.travertine, 'fblrt'); b.at(0, 0.18, 0, () => { M.stool(b, { wood: S.luna, seat: PURPLE, h: 0.5 }); for (const s of both) b.box(s * 0.3, 0.55, 0, 0.06, 0.26, 0.4, S.luna, 'fblrt') }, 0, 1.45) })
    b.at(-2.3, F, -0.7, () => { M.table(b, 1.3, 0.8, 0.85); for (let i = 0; i < (near ? 11 : 4); i++) b.at(-0.35 + 0.35 * (i % 3), 0.87 + 0.1 * Math.floor(i / 6), -0.22 + 0.2 * (Math.floor(i / 3) % 3), () => M.scroll(b, 0.32, 0.055), 0.3 * (fleck(i, 2) - 0.5)) })
  }
  // ---- the garden court behind
  slab(b, ...G.walls, F - 0.02, 0xcbb287)
  if (L) for (const [s, at, a, c] of [['f', G.walls[2], G.walls[0], G.walls[1]], ['b', G.walls[3], G.walls[0], G.walls[1]], ['r', G.walls[0], G.walls[2], G.walls[3]], ['l', G.walls[1], G.walls[2], G.walls[3]]]) K.skin(b, side(s, at), ...span(s, a, c), 0, G.wall, 0xc4553a, { holes: M.holesIn(Ls, s, at, a, c, F), du: 9, dv: 9 })
  M.colonnade(b, G.walls, G.cols, { nx: G.nx, nz: G.nz, y: F, h: G.h, r: 0.2, top: G.top, frieze: RED, pitch: 1.5, row: 2.0 })
  const [g0, g1, g2, g3] = G.cols; slab(b, g0 + 0.3, g1 - 0.3, g2 + 0.3, g3 - 0.3, F, 0x8fa35a)
  for (const [x0, x1] of [[g0 + 0.7, -1.5], [1.5, g1 - 0.7]]) for (const z of [g2 + 0.9, g3 - 1.0]) M.hedge(b, x0, x1, z - 0.22, z + 0.22, F, 0.6)
  for (const [i, x] of [-4.2, 4.2].entries()) M.clump(b, x, F + 1.0, (g2 + g3) / 2, 0.75, 0.95, { tones: [0x35603a, 0x4d8042, 0x79a552], seed: i })
  if (L) b.at(2.3, F, (g2 + g3) / 2, () => { b.box(0, 0, 0, 0.8, 0.75, 0.8, S.travertine, 'fblr'); b.box(0, 0.75, 0, 0.95, 0.12, 0.95, S.ivory, 'fblrtd'); b.at(0, 0.87, 0, () => K.figure(b, 'lady', { stone: 0x7a5a36, robe: 0x94692f, cloak: 0x7a5a36 }), 0, 1.55) }) // an old bronze: he collected them
  patch(b, side('r', X), -1.4, 2.6, 0.3, 1.7, 'crack')
  lamp(b, 0, F + 2.4, 11, 5, 0); for (const x of [-2.2, 2.2]) lamp(b, x, F + 2.0, 13.2, 3, 0); lamp(b, 0, F + 2.2, 6.4, 4, 0); lamp(b, 0, F + 1.9, -0.6, 5, 0.7); lamp(b, 7, 1.9, 13.2, 3.5, 0.5); lamp(b, 0, F + 1.9, -5.0, 3, 0)
}
export default {
  id: 'publica', kind: 'grand', name: 'Domus Publica', sub: 'Caesar’s official house, Sacred Way, Rome, January 49 BC',
  notes: [
    { kind: 'known', text: 'Suetonius says Caesar lived in a modest house in the Subura, and from the day he was high priest in the official residence on the Sacred Way. That was 63 BC.' },
    { kind: 'known', text: 'In January 49 BC he is in the north with an army. His wife Calpurnia keeps the house. The empty ivory chair and the pile of unopened letters are our idea.' },
    { kind: 'known', text: 'Excavators found shops along the Sacred Way with an entrance squeezed between them, and behind it a hall house. Only scraps remain, so most of the plan here is a guess.' },
    { kind: 'likely', text: 'Victors nailed captured arms beside their doors, says Pliny, and a buyer was not allowed to take them down. Gaulish shields and boar-headed trumpets for Caesar are our guess.' },
    { kind: 'known', text: 'There is no gable over the door yet. The Senate voted him that honour later. Calpurnia dreamed it fell, the night before the Ides of March.' },
    { kind: 'known', text: 'Suetonius had heard that he carried mosaic floors on campaign, and collected gems, carvings, statues and old pictures. The patterned floors and the bronze in the garden follow from that.' },
  ],
  pieces: { house: { w: 21, d: 26, draw: house, reach: 6.5 } },
}
