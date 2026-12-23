// The Baths of Titus, opened with the Colosseum in AD 80, after Palladio's drawing (their real form isn't known), seen from outside: a porch of brick arches at the head of a great stair, a high wall round an open terrace, behind it the twin hot rooms and the three vaults of the cold hall.
// Three pieces: `front` (stair, porch, front wall), `terrace` (side and back walls, the ground, trees, two men at their ball), `block` (the bath house). All measures come from gallery/plan/tituspool.js. Sources and guesses: sources/tituspool.md
import { dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import * as W from '../kit/baths.js'
import { cypress } from '../kit/villa.js'
import { D } from '../gallery/plan/tituspool.js'
const pi = Math.PI, { sin, cos, abs, max, round } = Math, SIDES = [1, -1], { STONE: S, faceTo, pane, skin, slab, range } = K, near = (b) => b.level === 2
const { T: G, stair: A, porch: P, wall: Q, hot: H, warm: M, cold: C, wing: E } = D
const BRICK = 0xd58a58, BRICKS = [0xd58a58, 0xc97b4c, 0xdf9a66], STUCCO = [1.16, 1.02, 0.78], WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, TILE = 0xcf5935, TILES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], GLASS = 0x86bfc4, WINE = 0x7a2f35, SAND = 0xe6c898, GRASS = 0x9bb268, OCHRE = 0xe0a13a, BLUE = 0x2b8290
const top = G + P.col + P.high // where the porch's beam ends
const each = (b, fn) => { for (const s of SIDES) fn(s) }
// A wall of brick with white half columns and shallow blind arches between them: m looks out, bays from u0 to u1, foot at y0, the arches' floor at y1.
function arcade(b, m, u0, u1, y0, y1, h, bay, { blind = true, cols = true } = {}) {
  const N = near(b), n = max(1, round((u1 - u0) / bay)), w = (u1 - u0) / n, Y = y1 + h
  skin(b, m, u0, u1, y0, Y - 0.5, BRICK, { du: N ? w : 400, dv: N ? 2.6 : 99, vary: N ? 0.05 : 0 }); if (N) pane(b, m, u0, u1, y0, y0 + 0.7, 0.07, SHADE)
  for (let i = 0; blind && i < n; i++) {
    const u = u0 + w * (i + 0.5), r = w * 0.27, sp = y1 + h - 0.95 - r, k = N ? 8 : 4, q = (a) => m(u - cos(a) * r, sp + sin(a) * r, 0.04), c = i % 2 ? 0xb9643e : 0xa85436
    pane(b, m, u - r, u + r, y1 + 0.5, sp, 0.04, c); for (let j = 0; j < k; j++) b.tri(m(u, sp, 0.04), q(((j + 1) * pi) / k), q((j * pi) / k), c)
    if (N) W.ringStones(b, (p, v, o) => m(u + p, v, o), r, 0.26, sp, PALE, { n: 7, other: BRICKS[2] })
  }
  for (let i = 0; cols && i <= n; i++) { const u = u0 + w * i; if (!N) { pane(b, m, u - 0.25, u + 0.25, y1, Y - 0.5, 0.2, WHITE); continue } K.on(b, m, u, y1, 0, () => { b.box(0, 0, 0.18, 0.86, 0.35, 0.36, WHITE, 'flrt'); b.box(0, 0.35, 0.12, 0.5, h - 1.15, 0.26, PALE, 'flr'); b.box(0, h - 0.8, 0.17, 0.8, 0.3, 0.36, WHITE, 'flrd') }) }
  if (N) K.run(b, m, u0, u1, [[0, Y - 0.5, 0.75], [0.3, Y - 0.42], [0.42, Y - 0.12], [0.42, Y], [-0.1, Y + 0.02]], [SHADE, PALE, WHITE, WHITE], { step: 60, ends: 'lr' }); else pane(b, m, u0, u1, Y - 0.5, Y, 0.3, WHITE)
}
// A vault seen from outside: tiles laid straight on its back, from (axis) a0 to a1, r wide either side of c, its spring at y.
function back(b, along, c, r, a0, a1, y, rise, { n = 8, rows = 3 } = {}) {
  const N = near(b), z = along === 'z', k = N ? n : 7, m = N ? rows : 1, p = (i, a, o = 0) => { const t = pi - (pi * i) / k, q = c + cos(t) * (r + o), v = y + sin(t) * (rise + o); return z ? [q, v, a] : [a, v, 2 * c - q] }
  for (let i = 0; i < k; i++) for (let j = 0; j < m; j++) { const l0 = a0 + ((a1 - a0) * j) / m, l1 = a0 + ((a1 - a0) * (j + 1)) / m; b.quad(p(i, l1), p(i + 1, l1), p(i + 1, l0), p(i, l0), N ? b.jit(TILES[(i * 3 + j) % 4], 0.05) : TILE) }
}
// The end of a vault: its wall in stucco, a white band round it, the half-round window with two uprights.
function lunette(b, m, r, y, rise, win = 0.74) {
  const N = near(b), n = N ? 8 : 7, e = (a) => m(-cos(a) * r, y + sin(a) * rise, 0); for (let i = 0; i < n; i++) b.tri(m(0, y, 0), e(((i + 1) * pi) / n), e((i * pi) / n), STUCCO)
  if (N) { const q = (a, o, h) => m(-cos(a) * (r + o), y + sin(a) * (rise + o), h); for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = ((i + 1) * pi) / n; b.quad(q(a, -0.42, 0.16), q(c, -0.42, 0.16), q(c, 0.14, 0.16), q(a, 0.14, 0.16), WHITE); b.quad(q(a, 0.14, 0.16), q(c, 0.14, 0.16), q(c, 0.14, -0.3), q(a, 0.14, -0.3), PALE) } W.halfWindow(b, m, r * win, y + 0.25, { glass: GLASS, glow: 1.1, back: 0.05, n: 8, squash: (rise / r) * 0.98 }) }
  else b.lit(1, () => { const q = (a) => m(-cos(a) * r * win, y + 0.25 + sin(a) * rise * win, 0.1); for (let i = 0; i < 6; i++) b.tri(m(0, y + 0.25, 0.1), q(((i + 1) * pi) / 6), q((i * pi) / 6), GLASS) })
}
const wall = (b, m, u0, u1, y0, y1, o = {}) => { const N = near(b); skin(b, m, u0, u1, y0, y1, o.color || STUCCO, { du: N ? 5 : 400, dv: N ? 2.6 : 99, vary: N ? 0.03 : 0 }); if (o.crown !== 0) pane(b, m, u0, u1, y1 - 0.45, y1, 0.16, WHITE); if (N && o.foot) pane(b, m, u0, u1, y0, y0 + 0.9, 0.08, WINE) }
// A pitched roof with one slope: from the line (p, q) at y up to the line (r, s) at Y. Points are [x, z], left to right as you look up the slope.
const slope = (b, p, q, y, r, s, Y) => { const len = Math.hypot(q[0] - p[0], q[1] - p[1]), v = (a, o, t) => a + (o - a) * t; if (!near(b)) return b.quad([p[0], y, p[1]], [q[0], y, q[1]], [s[0], Y, s[1]], [r[0], Y, r[1]], TILE); K.ribRoof(b, (u, t, h) => [v(v(p[0], q[0], u), v(r[0], s[0], u), t), v(y, Y, t) + h, v(v(p[1], q[1], u), v(r[1], s[1], u), t)], len, { pitch: 2.4, rows: 1, rib: 0.36 }) }
// ---------------------------------------------------------------- FRONT
function front(b) {
  const N = near(b), z = P.z1, m = faceTo(0, z, 0, G), wide = A.x + 0.1, xs = [-7.5, -2.5, 2.5, 7.5]
  T.steps(b, { x0: -wide, x1: wide, z: A.top, n: A.n, stone: S.travertine, long: 5 }); slab(b, -wide, wide, z - 0.9, A.top, G, N ? 0xe9d9b8 : PALE)
  each(b, (s) => { // the stair's cheeks, with a bronze fire bowl at the foot
    const x = s * (A.x + 0.6); b.box(x, 0, (z + A.foot) / 2 + 0.2, 1.2, G + 0.35, A.foot - z + 0.4, BRICK, 'flr'); b.box(x, G + 0.35, (z + A.foot) / 2 + 0.2, 1.4, 0.2, A.foot - z + 0.6, WHITE, N ? 'fblrt' : 'ft')
    b.at(x, G + 0.55, A.foot - 0.5, () => { if (N) { b.lathe([[0.3, 0], [0.12, 0.3], [0.12, 0.75], [0.55, 1.1], [0.5, 1.16]], 7, S.bronze); b.lit(1.6, () => b.lathe([[0.4, 1.12], [0.3, 1.45], [0, 2.0]], 5, [0xff9a3c, 0xffd27a])) } }); lamp(b, x, G + 2.2, A.foot - 0.5, 8, 1)
  })
  // three open arches with bronze doors in them, a blind bay either side; white half columns between
  for (const x of P.arches) {
    const q = faceTo(x, z, 0, G), h = P.col, r = P.r
    if (N) { for (const s of SIDES) skin(b, q, s > 0 ? r : -2.5, s > 0 ? 2.5 : -r, 0, P.spring, BRICK, { du: 9, dv: 1.6, vary: 0.05 }); K.overArch(b, q, r, P.spring, 2.5, h, BRICK, { n: 10, vary: 0.04 }); K.archWay(b, q, r, P.spring, 0.9, PALE, 0xe9c9a0, 8) } else { pane(b, q, -2.5, 2.5, 0, h, 0, BRICK) }
    const d = N ? faceTo(x, z - 0.88, 0, G) : faceTo(x, z + 0.04, 0, G)
    W.leaves(b, d, r, P.spring); if (N) { bar(b, d, -r, P.spring + 0.1, r, P.spring + 0.1, 0.24, 0.12, WHITE); b.lit(0.9, () => W.endWall(b, d, r, P.spring + 0.2, r - 0.15, GLASS, 8, 0.02)); for (let i = 1; i < 4; i++) { const a = (i * pi) / 4; bar(b, d, 0, P.spring + 0.2, -cos(a) * r, P.spring + 0.2 + sin(a) * (r - 0.15), 0.1, 0.08, S.bronze) } W.ringStones(b, q, r, 0.4, P.spring, WHITE, { n: 11, other: WINE, h: 0.08 }) } else W.endWall(b, d, r, P.spring, r, GLASS, 4)
  }
  each(b, (s) => { const u0 = s > 0 ? 7.5 : -P.x, u1 = s > 0 ? P.x : -7.5, c = (u0 + u1) / 2, r = 1.25; skin(b, m, u0, u1, -G, P.col, BRICK, { du: 9, dv: N ? 2 : 99, vary: N ? 0.05 : 0 }); if (N) { W.nook(b, (u, v, h) => m(u, v, h + 0.36), c, 1.3, 2 * r * 0.8, 2.6, 0.34, { back: BLUE, side: PALE }); K.on(b, m, c, 1.3, 0.12, () => b.at(0, 0, 0, () => W.doll(b, s > 0 ? 'lady' : 'hero', { stone: WHITE, robe: PALE, cloak: OCHRE }), 0, 2.1)) } else pane(b, m, c - 1, c + 1, 1.3, 3.9, 0.05, BLUE) })
  for (const x of [...xs, -P.x + 0.35, P.x - 0.35]) b.at(x, G, z, () => { if (!N) return pane(b, faceTo(0, 0), -0.36, 0.36, 0, P.col, 0.3, WHITE); b.box(0, 0, 0.28, 1.2, 0.5, 0.56, WHITE, 'flrt'); W.slimCol(b, { h: P.col, r: 0.42, shaft: PALE, half: true }) })
  // beam with the name, and the attic over it
  const x = P.x + 0.1, y = G + P.col
  if (N) K.run(b, faceTo(0, z), -x, x, [[0.05, y, 0.72], [0.5, y + 0.02, 0.8], [0.5, y + 0.95], [0.72, y + 1.1], [0.8, y + P.high], [0, y + P.high + 0.02]], [SHADE, PALE, WHITE, WHITE, PALE], { step: 90, ends: 'lr' }); else { pane(b, faceTo(0, z), -x, x, y, y + P.high, 0.5, WHITE) }
  K.letters(b, faceTo(0, z + 0.5), 'THERMAE·TITI', 0, y + 0.22, 0.62, 9.4, { color: 0x8a4418, h: 0.05, out: 0.02, thick: 0.17 })
  const t = top + P.attic, f = faceTo(0, z - 0.1); pane(b, f, -P.x, P.x, top, t, 0, WINE); if (N) for (const u of [...xs, -P.x + 0.5, P.x - 0.5]) pane(b, f, u - 0.45, u + 0.45, top, t, 0.12, PALE); b.box(0, t, z - 0.4, 2 * P.x + 0.4, 0.22, 1, WHITE, 'fblrt')
  // the porch's roof: small vaults side by side, and its sides and back towards the terrace
  for (const u of [-10, -5, 0, 5, 10]) { const w = abs(u) > 9 ? 2.6 : 2.5; if (N || !u) back(b, 'z', u, N ? w : P.x, P.z0, z - 0.9, top - 0.3, N ? 1.1 : 1.2, { n: 6, rows: 2 }) }
  const r = faceTo(0, P.z0, pi, G); skin(b, r, -P.x, P.x, 0, top - G, BRICK, { du: N ? 5 : 400, dv: N ? 3.6 : 99, vary: N ? 0.05 : 0 }); if (N) for (const u of P.arches) W.archWindow(b, r, u, 3, 0.1, 4.4, { glass: 0x5a3420, light: true, glow: 0 })
  each(b, (s) => { const e = faceTo(s * P.x, (P.z0 + z) / 2, (s * pi) / 2, 0); pane(b, e, -(z - P.z0) / 2, (z - P.z0) / 2, 0, top, 0, BRICK); if (N) pane(b, e, -(z - P.z0) / 2, (z - P.z0) / 2, top - 0.4, top, 0.14, WHITE) })
  if (N) for (const u of [-12, -2.5, 2.5, 12]) b.at(u, t + 0.22, z - 0.4, () => { if (abs(u) > 9) b.lathe([[0.3, 0], [0.12, 0.2], [0.5, 0.8], [0.42, 1.2], [0.52, 1.3], [0, 1.25]], 7, S.gilt); else { b.box(0, 0, 0, 0.9, 0.3, 0.9, WHITE, 'fblrt'); b.at(0, 0.3, 0, () => W.doll(b, u > 0 ? 'king' : 'lady', { stone: S.gilt, robe: S.gilt, cloak: 0xffd98a }), 0, 1.9) } })
  // the terrace's front wall
  each(b, (s) => { const u = [P.x, D.X].map((q) => s * q).sort((a, c) => a - c); arcade(b, faceTo(0, Q.z, 0), u[0], u[1], 0, G, Q.h, Q.bay); coping(b, [s * (P.x + D.X) / 2, Q.z - Q.thick / 2], D.X - P.x, 'x') })
  for (const u of [-2.5, 2.5]) K.torch(b, u * 1, G + 3.2, z + 0.42, 0, { power: 5 })
}
const coping = (b, [x, z], l, along) => { const w = Q.thick, y = G + Q.h, X = along === 'x'; b.at(x, y, z, () => { for (const s of SIDES) { const m = faceTo(0, 0, s > 0 ? 0 : pi); b.quad(m(-l / 2, 0, w / 2 + 0.25), m(l / 2, 0, w / 2 + 0.25), m(l / 2, 0.5, 0), m(-l / 2, 0.5, 0), TILE) } }, X ? 0 : pi / 2) }
// ---------------------------------------------------------------- TERRACE
function terrace(b) {
  const N = near(b), z0 = D.back, z1 = Q.z - Q.thick, X = D.X - Q.thick, inner = (m, u0, u1) => { pane(b, m, u0, u1, 0, Q.h, 0, 0xe9b37c); if (N) { pane(b, m, u0, u1, 0, 1.1, 0.05, WINE); pane(b, m, u0, u1, Q.h - 0.4, Q.h, 0.08, WHITE) } }
  each(b, (s) => { const z = (z0 + Q.z) / 2, l = (Q.z - z0) / 2; arcade(b, faceTo(s * D.X, z, (s * pi) / 2), -l, l, 0, G, Q.h, N ? 6.8 : 11, { cols: N, blind: N }); inner(faceTo(s * X, z, (-s * pi) / 2, G), -l, l); coping(b, [s * (D.X - Q.thick / 2), z], 2 * l, 'z'); const u = [P.x, X].map((q) => -s * q).sort((a, c) => a - c); inner(faceTo(0, z1, pi, G), u[0], u[1]) })
  arcade(b, faceTo(0, z0, pi), -D.X, D.X, 0, G, Q.h, 7.6, { cols: N, blind: false }); coping(b, [0, z0 + Q.thick / 2], 2 * D.X, 'x'); inner(faceTo(0, z0 + Q.thick, 0, G), -X, X)
  slab(b, -X, X, z0 + Q.thick, z1, G, SAND)
  const lay = (x0, x1, a, c, col, y = 0.03) => slab(b, x0, x1, a, c, G + y, col)
  lay(-2.6, 2.6, H.z1, P.z0, 0xf0dfbd); if (N) for (let i = 0; i < 5; i++) lay(-1.1, 1.1, 6 + i * 4.2, 8.2 + i * 4.2, i % 2 ? 0xd98f5c : WINE, 0.05)
  each(b, (s) => { const a = [s * 5, s * 33].sort((p, q) => p - q); if (N) lay(a[0] - 0.5, a[1] + 0.5, 8.1, 23.9, PALE); lay(a[0], a[1], 8.6, 23.4, GRASS, 0.05); if (N) lay(s > 0 ? 12 : -24, s > 0 ? 24 : -12, 11, 21, 0xefcf9a, 0.07) }) // grass round a sanded square to play on
  if (N) each(b, (s) => { for (const [x, z, h] of [[35, 26.5, 5.4], [35, 17, 4.8], [35, 7, 5.6], [15.6, 26.6, 4.6]]) cypress(b, s * x, G, z, h, { seed: x + z * s }) }); else each(b, (s) => b.lathe([[0.9, G + 0.5], [0, G + 5.4]], 3, 0x5f7f4a, 0, 2 * pi))
  if (!N) return
  W.bather(b, 15.2, G + 0.07, 15.5, pi / 2, { pose: 'ball', dress: 'tunic', c: OCHRE }); W.bather(b, 20.8, G + 0.07, 16.2, -pi / 2, { pose: 'ball', dress: 'tunic', c: BLUE, seed: 4 }); b.blob(17.9, G + 2.7, 15.9, 0.2, 0.2, 0.2, 0xc2476a, 6); W.bather(b, -7.6, G, 6.8, 0.5, { pose: 'stand', dress: 'cloth', seed: 7 })
}
// ---------------------------------------------------------------- BLOCK
function block(b) {
  const N = near(b), ry = 0.86
  each(b, (s) => { // a hot room: tall windows to the sun, the vault's window over them
    const c = s * (H.x0 + H.x1) / 2, r = H.r, m = faceTo(c, H.z1, 0, G), l = (H.z1 - H.z0) / 2, zm = (H.z0 + H.z1) / 2
    wall(b, m, -r, r, 0, H.spring, { foot: true }); lunette(b, m, r, H.spring, r * ry, 0.7); if (N) for (const u of [-3.3, 0, 3.3]) W.archWindow(b, m, u, 2.1, 1.3, 6.1, { glass: GLASS, light: true }); else for (const u of [-3.3, 0, 3.3]) b.lit(0.9, () => pane(b, m, u - 1, u + 1, 1.3, 6, 0.06, GLASS))
    back(b, 'z', c, r, H.z0, H.z1 - 0.3, G + H.spring, r * ry, { n: 10, rows: 3 })
    for (const e of N ? SIDES : [s]) { const f = faceTo(c + e * r, zm, (e * pi) / 2, G); wall(b, f, -l, l, 0, H.spring); if (N && e === s) for (const u of [-3.4, 3.4]) W.archWindow(b, f, u, 2, 1.3, 5.9, { glass: GLASS, light: true }) }
  })
  { // the warm room between them and the cold hall: low, under one slope to the front
    const m = faceTo(0, H.z0, 0, G), y = G + M.h; wall(b, m, -M.x, M.x, 0, M.h, { crown: N ? 1 : 0 }); slope(b, [-M.x, H.z0 + 0.3], [M.x, H.z0 + 0.3], y, [-M.x, M.z0], [M.x, M.z0], y + 1.6); each(b, (s) => wall(b, faceTo(s * M.x, (H.z0 + M.z0) / 2, (s * pi) / 2, G), -(H.z0 - M.z0) / 2, (H.z0 - M.z0) / 2, 0, M.h + 1.5))
  }
  { // the cold hall: three cross vaults, each showing its round end to the front and the back; one long vault through them
    const Y = G + C.spring, rise = C.r * ry, zm = (C.z0 + C.z1) / 2, hz = (C.z1 - C.z0) / 2
    for (const [z, yaw] of [[C.z1, 0], [C.z0, pi]]) { const f = faceTo(0, z, yaw, G); wall(b, f, -C.x, C.x, 0, C.spring); for (const u of [-1, 0, 1]) lunette(b, faceTo(u * C.r * 2, z, yaw, G), C.r, C.spring, rise); if (N) for (const u of [-3, -1, 1, 3]) b.at(...faceTo(u * C.r, z, yaw, G + M.h - 0.4)(0, 0, 0), () => { b.box(0, 0, 0.35, 1.3, C.spring - M.h + 1.2, 0.7, PALE, 'flrt'); b.box(0, C.spring - M.h + 1.2, 0.35, 1.6, 0.28, 1, WHITE, 'fblrt') }, yaw) }
    for (const u of [-1, 0, 1]) back(b, 'z', u * C.r * 2, C.r, C.z0 + 0.3, C.z1 - 0.3, Y, rise, { n: 8, rows: 4 })
    back(b, 'x', zm, hz, -C.x, C.x, Y, rise, { n: 8, rows: 6 }); each(b, (s) => { const f = faceTo(s * C.x, zm, (s * pi) / 2, G); wall(b, f, -hz, hz, 0, C.spring); lunette(b, f, hz, C.spring, rise) })
  }
  each(b, (s) => { // a wing: a hall to the terrace, an open court behind it with a covered walk all round
    const q = E.court, h = G + E.h, sx = (a) => s * a, seg = (a, c) => [sx(a), sx(c)].sort((p, r) => p - r), [x0, x1] = seg(E.x0, E.x1), [c0, c1] = seg(q.x0, q.x1), w = (x1 - x0) / 2, xm = (x0 + x1) / 2
    const f = faceTo(xm, E.z1, 0, G), o = faceTo(sx(E.x1), (E.z0 + E.z1) / 2, (s * pi) / 2, G), l = (E.z1 - E.z0) / 2, k = faceTo(xm, E.z0, pi, G)
    wall(b, f, -w, w, 0, E.h, { foot: true }); wall(b, o, -l, l, 0, E.h, { foot: true }); wall(b, k, -w, w, 0, E.h)
    if (N) { for (const u of [-9, -4.5, 4.5, 9]) W.archWindow(b, f, u, 2.1, 1.4, 4.8, { glass: GLASS, light: true }); W.leaves(b, (u, v, z) => f(u, v, z + 0.05), 1.4, 3.8); bar(b, f, -1.9, 4, 1.9, 4, 0.4, 0.3, WHITE); for (const u of [-10, -4, 4, 10]) W.archWindow(b, o, u, 1.8, 2.4, 4.9, { glass: GLASS, light: true }) } else b.lit(0.8, () => { for (const u of [-9, -4.5, 4.5, 9]) pane(b, f, u - 1, u + 1, 1.4, 4.7, 0.06, GLASS) })
    const zr = (q.z1 + E.z1) / 2, y1 = h + 2.2, a = x0 - (s > 0 ? 0 : 0.3), c = x1 + (s > 0 ? 0.3 : 0)
    slope(b, [a, E.z1 + 0.35], [c, E.z1 + 0.35], h, [a, zr], [c, zr], y1); slope(b, [c, q.z1 - 0.35], [a, q.z1 - 0.35], h, [c, zr], [a, zr], y1); for (const e of SIDES) { const g = faceTo(e > 0 ? x1 : x0, zr, (e * pi) / 2); b.tri(g(-(E.z1 - q.z1) / 2, h, 0), g((E.z1 - q.z1) / 2, h, 0), g(0, y1, 0), STUCCO) }
    // the walk's roofs, sloping in to the court
    const zc = q.z1, lo = h - 1.3, hc = E.h - 1.3; slope(b, [c0, q.z0], [c1, q.z0], lo, [x0, E.z0], [x1, E.z0], h); slope(b, [c1, q.z0], [c1, zc], lo, [x1, E.z0], [x1, zc], h); slope(b, [c0, zc], [c0, q.z0], lo, [x0, zc], [x0, E.z0], h)
    slab(b, c0, c1, q.z0, zc, G + 0.05, SAND); if (N) slab(b, c0 + 2.5, c1 - 2.5, q.z0 + 3, zc - 3, G + 0.08, GRASS)
    for (const [z, yaw, u] of [[q.z0, 0, (c1 - c0) / 2], [zc, pi, (c1 - c0) / 2]]) pane(b, faceTo((c0 + c1) / 2, z, yaw, G), -u, u, 0, hc, 0, N ? 0xa85436 : 0xc07a50); for (const [x, yaw] of [[c0, pi / 2], [c1, -pi / 2]]) pane(b, faceTo(x, (q.z0 + zc) / 2, yaw, G), -(zc - q.z0) / 2, (zc - q.z0) / 2, 0, hc, 0, N ? 0xa85436 : 0xc07a50)
    if (N) { const post = (x, z) => b.at(x, G, z, () => W.post(b, hc, 0.28, WHITE)); for (let i = 0; i <= 4; i++) for (const z of [q.z0 + 0.15, zc - 0.15]) post(c0 + ((c1 - c0) * i) / 4, z); for (let i = 1; i < 5; i++) for (const x of [c0 + 0.15, c1 - 0.15]) post(x, q.z0 + ((zc - q.z0) * i) / 5) }
  })
  lamp(b, 0, G + 3.5, H.z1 + 1, 8, 0.6)
}
export default {
  id: 'tituspool', kind: 'grand', name: 'Baths of Titus', sub: 'Opened in AD 80; its look follows a 16th-century drawing', notes: [
    { kind: 'known', text: 'Not here in 49 BC. Titus opened these baths in AD 80, with the Colosseum just below. They went up fast: Suetonius and Martial both say so.' },
    { kind: 'guessed', text: 'Nobody knows exactly what they looked like. Ours follow a plan by the architect Andrea Palladio, who measured ruins on this hill in the 1500s. Whether those were Titus’ baths isn’t certain.' },
    { kind: 'known', text: 'Diggers looked again between 1986 and 1991. They found walls from many centuries, but only one foundation that is surely from Titus’ time.' },
    { kind: 'guessed', text: 'Brick piers with half columns stand near the Colosseum. Perhaps they led up to the baths, perhaps they belonged to a portico round the Colosseum. Our porch borrows their look.' },
    { kind: 'guessed', text: 'Did Titus turn Nero’s own baths, in his Golden House, into baths for everybody? Some think so. Nobody can prove it.' },
    { kind: 'guessed', text: 'The stair, the terrace, the vaults, all heights and colours, the statues and the name over the arches are our guesses too.' },
  ],
  pieces: {
    front: { versions: ['near', 'far'], cell: 0.35, reach: 8, draw: front }, terrace: { versions: ['near', 'far'], cell: 0.5, reach: 7, draw: terrace }, block: { versions: ['near', 'far'], cell: 0.5, reach: 9, draw: block },
  },
}
