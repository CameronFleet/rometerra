// The Theatre of Balbus and the Odeum of Domitian, front (the back of the stage building) to +z, in true metres. Both are later than
// 49 BC; what is known and what is guessed: sources/kit-theatres.md. One walks in through the gate and at both sides, across the
// stage and the round floor: all that stays free. Seats and stage building are pieces of their own, and so is the Odeum's roof.
import { C, dim, mix, lamp } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { faceMask } from '../kit/theatre.js'
import { put, arch, crown, block, flat, slope, gabled, pillar } from './kit-bigbaths.js'
import { body, wreath } from './kit-arches.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, round, max } = Math, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const { STONE: S, faceTo, pane } = K, near = (b) => b.level === 2
const WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GILT = S.gilt, RED = 0xa8402f, WINE = 0x6e3247, BLUE = 0x2f5f78, TEAL = 0x3f8a98, GREEN = 0x7d9a7a, HONEY = 0xf0b050, TILE = 0xd2643a, FLESH = 0xe0a884, WOOD = 0x7a4a2a, SKY = 0xa9d0d2
const HALF = [pi / 2, (3 * pi) / 2] // the half-round lies to -z
// Both plans, from the middle of the round floor at (0, 5): R the outer wall, r the first row, k how much flatter it is to the back.
export const PLANS = { balbus: { R: 27.3, r: 12.2, k: 0.83, rows: 8, y: 1.3, rise: 0.95, to: 24 }, odeum: { R: 24.2, r: 11.2, k: 0.96, rows: 8, y: 1.2, rise: 0.8, to: 22.6 } }
const sides = (b, n) => (near(b) ? n : b.level ? round(n / 2) : 6)
const onRound = (b, { k }, fn) => b.at(0, 0, 5, fn, 0, [1, 1, k])
// The rows, the stairs between them, and the two straight ends.
function seats(b, P, { front, top, stair, wall, end, n = 32 }) {
  const N = sides(b, n), m = near(b) ? P.rows : b.level ? 4 : 1, deep = (P.to - P.r) / P.rows, up = (i) => P.y + P.rise * i, last = up(P.rows - 1)
  if (b.level) for (const i of range(m)) { const g = P.rows / m, r0 = P.r + deep * g * i, y0 = i ? up(g * i - 1) : 0, y1 = up(g * i + g - 1), c = i % 2 ? dim(top, 0.95) : top; b.lathe([[r0, y1], [r0, y0]], N, i ? front : wall, ...HALF); b.lathe([[r0 + deep * g, y1], [r0, y1]], N, c, ...HALF) } else { b.lathe([[P.r * 1.1, P.y], [P.r * 1.1, 0]], N, wall, ...HALF); b.lathe([[P.to, last], [P.r * 1.1, P.y]], N, top, ...HALF) } // (few sides: a little wider, or its straight stretches would cut into the floor)
  if (near(b)) for (const j of range(6)) { const a = pi / 2 + ((j + 0.5) * pi) / 6; b.at(0, 0, 0, () => { for (const i of range(P.rows - 1)) { const r0 = P.r + deep * (i + 1); b.box(0, up(i), r0 - 0.3, 1.1, P.rise * 0.52, 0.6, stair, 'flrt') } }, a) }
  for (const s of both) { // the ends, stepped as the rows are
    const q = (r, y) => [s * r, y, 0]; for (const i of range(b.level ? P.rows : 1)) { const r0 = P.r + (b.level ? deep * i : 0), r1 = b.level ? r0 + deep : P.to, y = b.level ? up(i) : (last + P.y) / 2; b.quad(...(s > 0 ? [q(r0, 0), q(r1, 0), q(r1, y), q(r0, y)] : [q(r1, 0), q(r0, 0), q(r0, y), q(r1, y)]), end) }
    b.quad(...(s > 0 ? [q(P.to, 0), q(P.R, 0), q(P.R, last), q(P.to, last)] : [q(P.R, 0), q(P.to, 0), q(P.to, last), q(P.R, last)]), end) }
  return last
}
// The outer wall: its colour, a dark foot, and between half columns a painted niche in every bay.
function outside(b, R, H, n, { color, foot, shafts, backs, from = 0, high = H * 0.62, rad = 0.42 }) {
  const N = sides(b, 40), [a0, a1] = HALF, bay = (a1 - a0) / n
  if (near(b)) for (const j of range(3)) b.lathe([[R, (H * j) / 3, j ? 1 : 0.85], [R, (H * (j + 1)) / 3]], N, b.jit(color, 0.04), a0, a1); else b.lathe([[R, 0], [R, H]], N, color, a0, a1)
  b.lathe([[R + 0.06, 0], [R + 0.06, 1.4]], N, foot, a0, a1)
  if (b.level) for (const i of range(n)) { const M = K.arcOut(0, 0, R, a0 + (i + 0.5) * bay); arch(b, M, 0, 2.2, high * 0.72, R * bay * 0.24, { back: backs[i % backs.length], bars: false, glow: 0.1, h: 0.08 }); if (near(b)) put(b, M, 0, high + 1.2, 0.08, () => faceMask(b, ['comic', 'tragic'][i % 2]), 1.1) }
  for (const i of range(b.level ? n + 1 : 0)) { const M = K.arcOut(0, 0, R, a0 + i * bay); if (near(b)) put(b, M, 0, from, 0, () => { b.box(0, 0, 0.2, 1.1, 0.5, 0.6, WHITE, 'flrt'); b.lathe([[rad, 0.5, 0.85], [rad * 0.86, H - 1.7 - from]], 6, shafts[i % shafts.length], -pi / 2, pi / 2); b.box(0, H - 1.7 - from, 0.2, 1.1, 0.7, 0.7, WHITE, 'flrd') }); else pane(b, M, -0.4, 0.4, 0, H - 1, 0.25, shafts[i % shafts.length]) }
  b.lathe(b.level ? [[R + 0.05, H - 1], [R + 0.35, H - 0.9], [R + 0.35, H - 0.35], [R + 0.7, H - 0.2], [R + 0.7, H], [R - 0.6, H + 0.03]] : [[R + 0.4, H - 0.8], [R + 0.4, H], [R - 0.6, H]], N, WHITE, a0, a1)
}
// A ship seen whole, its bow to +x, L long: hull, deck, a curved stern and an oar-row.
function boat(b, L, hull, trim) {
  const n = near(b) ? 8 : b.level ? 5 : 3, at = (i) => { const t = (2 * i) / n - 1; return { x: (t * L) / 2, w: 0.17 * L * Math.sqrt(max(0, 1 - t * t * t * t)) + 0.01, y: 0.11 * L + 0.16 * L * t * t * t * t, d: 0.02 * L + 0.11 * L * t * t } }
  for (const i of range(n)) { const p = at(i), q = at(i + 1); for (const s of both) { const f = [[p.x, p.d, 0], [q.x, q.d, 0], [q.x, q.y, s * q.w], [p.x, p.y, s * p.w]]; b.quad(...(s > 0 ? f : f.reverse()), i % 2 ? hull : dim(hull, 0.92)); if (b.level) { const g = [[p.x, p.y - 0.03 * L, s * (p.w + 0.03)], [q.x, q.y - 0.03 * L, s * (q.w + 0.03)], [q.x, q.y, s * (q.w + 0.03)], [p.x, p.y, s * (p.w + 0.03)]]; b.quad(...(s > 0 ? g : g.reverse()), trim) } } b.quad([p.x, p.y - 0.02 * L, p.w], [q.x, q.y - 0.02 * L, q.w], [q.x, q.y - 0.02 * L, -q.w], [p.x, p.y - 0.02 * L, -p.w], WOOD) }
  if (!b.level) return
  b.limb([-0.48 * L, 0.24 * L, 0], [-0.55 * L, 0.42 * L, 0], 0.03 * L, 0.025 * L, trim, 5); b.limb([-0.55 * L, 0.42 * L, 0], [-0.45 * L, 0.5 * L, 0], 0.025 * L, 0.012 * L, trim, 5)
  if (near(b)) for (const s of both) for (const i of range(5)) b.limb([(-0.24 + i * 0.12) * L, 0.1 * L, s * 0.16 * L], [(-0.3 + i * 0.12) * L, -0.02 * L, s * 0.3 * L], 0.008 * L, 0.012 * L, trim, 3, false)
}
// A lyre, 1 high, standing.
function lyre(b, c = GILT, strings = WHITE) {
  b.box(0, 0, 0, 0.5, 0.08, 0.16, c, 'fblrtd'); b.box(0, 0.08, 0, 0.42, 0.24, 0.14, c, 'fblrt')
  const n = near(b) ? 5 : b.level ? 3 : 1, p = (t) => [0.2 + 0.16 * sin(t * pi * 0.95), 0.28 + t * 0.62]
  for (const s of both) for (const i of range(n)) { const [x0, y0] = p(i / n), [x1, y1] = p((i + 1) / n); b.limb([s * x0, y0, 0], [s * x1, y1, 0], 0.05, 0.045, c, b.level ? 5 : 3, i === n - 1) }
  b.box(0, 0.8, 0, 0.72, 0.06, 0.08, c, 'fblrtd'); if (b.level) for (const i of range(near(b) ? 5 : 3)) { const x = near(b) ? (i - 2) * 0.07 : (i - 1) * 0.11; b.box(x, 0.32, 0, 0.018, 0.5, 0.018, strings, 'fblr') }
}
// The stage building's two halves beside the gate: x from the gate's pier to X, z0 to z1.
const wings = (b, x0, X, z0, z1, H, o) => { for (const s of both) block(b, s > 0 ? x0 : -X, s > 0 ? X : -x0, z0, z1, H, o, 'fblr') }

// ================================================================ Balbus: small and rich; four columns of honey-coloured onyx on the stage
function balbusSeats(b) {
  const P = PLANS.balbus, N = near(b), H = 11.2; onRound(b, P, () => {
    const last = seats(b, P, { front: 0xd8b48a, top: 0xf0e0c0, stair: WHITE, wall: WINE, end: 0xe0b890 }) // 7.95
    outside(b, P.R, H, 11, { color: 0xe6bd94, foot: WINE, shafts: [0x8c3f4a, HONEY, 0x6f9f84], backs: [BLUE, 0x8c3f34] })
    // the walk above the last row, behind columns of three colours, under a tiled roof
    const n = sides(b, 32), r0 = P.to + 0.35, y1 = H + 0.4; b.lathe([[P.R, last], [P.to, last]], n, 0xd98a6a, ...HALF); b.lathe([[P.R - 0.3, y1 + 1], [P.R - 0.3, last]], n, BLUE, ...HALF); if (b.level) b.lathe([[P.R - 0.36, last + 1.1], [P.R - 0.36, last]], n, WINE, ...HALF)
    if (b.level) for (const i of range(N ? 23 : 12)) { const a = pi / 2 + (i * pi) / (N ? 22 : 11); b.at(r0 * sin(a), last, r0 * cos(a), () => { b.lathe([[0.3, 0], [0.22, 0.25], [0.19, y1 - last - 0.35], [0.34, y1 - last]], N ? 6 : 4, [WHITE, [0x8c3f4a, HONEY, 0x6f9f84][i % 3], WHITE]) }) }
    b.lathe([[P.to, y1 + 0.55], [P.to, y1]], n, WHITE, ...HALF); b.lathe([[P.to, y1], [P.R, y1]], n, 0x8a5a3a, ...HALF)
    const roof = near(b) ? 44 : n; for (const i of range(roof)) { const a = pi / 2 + (i * pi) / roof, c = pi / 2 + ((i + 1) * pi) / roof; b.lathe([[P.R + 0.8, y1 - 0.1], [(P.to + P.R) / 2, y1 + 2]], 1, i % 2 ? TILE : 0xe37c47, a, c); b.lathe([[(P.to + P.R) / 2, y1 + 2], [P.to - 0.35, y1 + 0.55]], 1, i % 2 ? 0xc55230 : TILE, a, c) }
    for (const s of both) { const q = (r, y) => [s * r, y, 0.02], f = [q(P.to - 0.3, y1), q(P.R + 0.7, y1), q((P.to + P.R) / 2, y1 + 2)]; b.tri(...(s > 0 ? f : [f[1], f[0], f[2]]), WHITE); const g = [q(P.R - 0.4, last), q(P.R, last), q(P.R, y1), q(P.R - 0.4, y1)]; b.quad(...(s > 0 ? g : [g[1], g[0], g[3], g[2]]), 0xe0b890) }
  })
  // cushions left on the rows
  if (N) onRound(b, P, () => { for (const [i, a] of [[1, 2.2], [1, 2.35], [3, 3.6], [4, 2.8], [2, 4.1], [5, 3.3]].entries()) { const [row, t] = a, r = P.r + 1.51 * row + 0.75, y = P.y + P.rise * row; b.at(r * sin(t), y, r * cos(t), () => b.box(0, 0, 0, 0.7, 0.16, 0.6, [RED, TEAL, HONEY][i % 3], 'fblrt'), t) } })
}
function balbusStage(b) {
  const N = near(b), g = 5.7, W = 9, X = 27.2, z0 = 15.3, z1 = 16.7, H = 11.6, C1 = 0xe6bd94
  // the gate, with the boat over it
  b.at(0, 0, 16.3, () => body(b, { r: g, X: W, p: 5.6, H: 13.2 }, 0.45, { color: 0xf0dcb8, foot: WINE, footH: 1.4, inside: 0xe6bd94, vault: BLUE, ring: WHITE, other: HONEY, k: 0.9 }))
  b.box(0, 13.2, 16.1, 7.4, 0.7, 1.2, WINE, 'fblr'); b.box(0, 13.9, 16.1, 7.8, 0.25, 1.9, WHITE, 'fblrtd'); b.at(0, 14.15, 16.1, () => boat(b, 7.6, GILT, 0x3f8a98))
  // the street side: a front of two storeys with doors; the stage side is painted and set with statues
  wings(b, W, X, z0, z1, H, { color: C1, foot: WINE, n: 5, bay: () => 'niche', paint: [BLUE, 0x8c3f34], k: 0.8 })
  for (const s of both) { b.at(s * (W + X) / 2, H, (z0 + z1) / 2, () => gabled(b, -(X - W) / 2, (X - W) / 2, -0.7, 0.7, 0, 1.4, { out: 0.5, color: C1 }))
    if (b.level) for (const i of range(3)) pillar(b, s * (16.6 + i * 4.6), z0 + 0.15, 6.4, 0.34, [0x8c3f4a, 0x6f9f84, 0x8c3f4a][i])
    if (b.level) { b.box(s * 21.2, 6.4, z0 + 0.05, 11, 0.5, 1.3, WHITE, 'fblrtd'); for (const i of range(2)) b.at(s * (18.9 + i * 4.6), 6.9, z0, () => K.figure(b, i ? 'lady' : 'toga', { stone: FLESH, robe: PALE, cloak: i ? TEAL : RED }), pi, 3.1) } }
  // the four onyx columns: light stands in them
  for (const u of [-12.3, -9.8, 9.8, 12.3]) { const h = 9.2, r = 0.62; b.box(u, 0, z0 + 0.3, 1.7, 1.1, 1.1, WINE, 'fblr'); b.box(u, 1.1, z0 + 0.3, 1.8, 0.2, 1.2, GILT, 'fblrtd'); b.at(u, 1.3, z0 + 0.3, () => { const n = N ? 12 : b.level ? 7 : 4; b.lathe([[r * 1.3, 0], [r * 1.3, 0.25], [r, 0.5]], n, WHITE); b.lit(0.5, () => { const m = N ? 7 : b.level ? 3 : 1, a = 0.5, e = h - 2.4; for (const i of range(m)) b.lathe([[r * (1 - 0.12 * i / m), a + ((e - a) * i) / m], [r * (1 - 0.12 * (i + 1) / m), a + ((e - a) * (i + 1)) / m]], n, [HONEY, 0xf6cf84, 0xe59a3a, 0xf3bd66][i % 4]) }); b.lathe([[r * 0.95, h - 2.4], [r * 1.5, h - 1.75]], n, GILT); b.box(0, h - 1.75, 0, 2 * r * 1.6, 0.35, 2 * r * 1.6, WHITE, 'fblrtd'); if (b.level) b.lathe([[0.3, h - 1.4], [0.62, h - 0.9], [0.5, h - 0.7]], N ? 8 : 5, GILT), b.lit(1.4, () => b.lathe([[0.4, h - 0.72], [0.3, h - 0.3], [0, h + 0.4]], 5, [C.ember, C.flame])) }); if (b.level) lamp(b, u, 6, z0 - 1.2, 7, 0.9) }
  // big masks over the wings, as the actors hang them
  if (b.level) for (const s of both) for (const i of range(2)) put(b, faceTo(s * (15.2 + i * 5.2), z1), 0, 7.6, 0.16, () => faceMask(b, i ? 'comic' : 'tragic'), 2.3)
}

// ================================================================ the Odeum: a hall for music under one great roof, a golden lyre in its gable
const OD = { H: 11.4, top: 18.6, z1: 17.9 }
function odeumSeats(b) {
  const P = PLANS.odeum, N = near(b), { H } = OD; onRound(b, P, () => {
    const last = seats(b, P, { front: 0x9fb0a0, top: PALE, stair: 0xd8a24a, wall: 0x3f5f50, end: 0xb9c4ae }) // 6.8
    outside(b, P.R, H, 13, { color: 0xcdd2bc, foot: 0x3f5f50, shafts: [GREEN], backs: [0x3f5f50, 0x8a6a2f], rad: 0.5 })
    const n = sides(b, 32); b.lathe([[P.R, last], [P.to, last]], n, 0xd8a24a, ...HALF); b.lathe([[P.R - 0.3, H], [P.R - 0.3, last]], n, 0x7a2f2c, ...HALF)
    if (b.level) for (const i of range(N ? 13 : 7)) { const a = pi / 2 + ((i + 0.5) * pi) / (N ? 13 : 7), r = P.R - 0.4; b.at(r * sin(a), last, r * cos(a), () => { pane(b, faceTo(0, 0, pi), -1, 1, 1, 3.6, 0.05, GILT); pane(b, faceTo(0, 0, pi), -0.85, 0.85, 1.15, 3.45, 0.08, [BLUE, 0x3f5f50, WINE][i % 3]); if (N && i % 2) b.at(0, 1.4, -0.12, () => lyre(b, GILT), pi, 1.8) }, a) }
  })
  // the two open sides: a beam from the seats to the stage building carries the roof
  for (const s of both) { b.box(s * (P.R - 0.45), 8.6, 10, 0.9, H - 8.6, 10.4, 0xcdd2bc, 'fblrd'); if (b.level) { const m = faceTo(s * P.R, 10, (s * pi) / 2); pane(b, m, -5.2, 5.2, 9.2, 10.4, 0.05, 0x3f5f50); K.swags(b, m, -5, 5, 9.4, 0.8, { wide: 2, h: 0.1 }) } crown(b, faceTo(s * P.R, 10, (s * pi) / 2), -5.2, 5.2, H, 0.9)
    // two gilded figures, where they always stood: Apollo and a Muse, each with a lyre
    b.box(s * 20.5, 0, 9, 2.6, 1.5, 2, 0x3f5f50, 'fblr'); b.box(s * 20.5, 1.5, 9, 2.8, 0.2, 2.2, WHITE, 'fblrtd'); b.at(s * 20.5, 1.7, 9, () => { K.figure(b, s > 0 ? 'toga' : 'lady', { stone: 0xd9a441, robe: 0xe8bd5a, cloak: s > 0 ? RED : TEAL, metal: GILT, spear: false }); if (b.level) b.at(0.24, 0.5, 0.2, () => lyre(b, GILT), 0, 0.42) }, -s * 0.5, 5) }
}
function odeumStage(b) {
  const N = near(b), { H, z1 } = OD, X = 24.3, W = 7.9, g = 3.05, z0 = 15.2
  b.at(0, 0, 17.3, () => body(b, { r: g, X: W, p: 5.2, H }, 0.8, { color: 0xe2dcc4, foot: 0x3f5f50, footH: 1.4, inside: 0xd8a24a, vault: 0x7a2f2c, ring: WHITE, other: GREEN, k: 0.9 }))
  for (const s of both) { block(b, s > 0 ? W : -X, s > 0 ? X : -W, 16.9, z1, H, { color: 0xe2dcc4, foot: 0x3f5f50, n: 4, bay: () => 'panel', paint: [0x8a6a2f, 0x3f5f50], k: 0.9 }, 'flr')
    // the stage side: rows of small columns over one another, half of them of green-veined stone
    for (const [u0, u1] of [[W, 10.9], [13.1, X]]) { const w = (u1 - u0) / 2, m = faceTo((s * (u0 + u1)) / 2, z0, pi); pane(b, m, -w, w, 0, H, 0, 0x7a2f2c); for (const e of both) pane(b, faceTo(s * (u0 + u1) / 2 + e * w, (z0 + 16.9) / 2, (e * pi) / 2), -0.85, 0.85, 0, H, 0, 0xe2dcc4) } pane(b, faceTo(s * 12, 16.9, pi), -1.1, 1.1, 0, H, 0, 0x4a3024); if (b.level) { b.box(s * 12, 3.4, 16, 2.2, H - 3.4, 1.8, 0x7a2f2c, 'bd'); pane(b, faceTo(s * 12, 16.9, pi), -0.8, 0.8, 0, 2.9, 0.06, 0xb07a3a) }
    if (b.level) { const list = range(6).map((i) => 13.7 + i * 1.95); for (const [f, y] of [0, 3.7, 7.4].entries()) { b.box(s * 18.7, y, z0 - 0.25, 11.2, 0.4, 0.9, f ? WHITE : 0x3f5f50, 'fblrtd'); if (!N && f === 2) continue; for (const [i, u] of list.entries()) { b.at(s * u, y + 0.4, z0 - 0.35, () => b.lathe([[0.26, 0], [0.19, 0.2], [0.17, 2.75], [0.3, 3.25]], N ? 6 : 4, [WHITE, i % 2 ? GREEN : HONEY, WHITE])); if (N && i < 5) pane(b, faceTo(s * (u + 0.97), z0, pi), -0.55, 0.55, y + 0.8, y + 3, 0.05, [BLUE, 0x8a6a2f, TEAL][(i + f) % 3]) } } } }
  if (b.level) for (const s of both) { b.at(s * 9.4, 0, z0 - 0.5, () => { K.lampStand(b, 2.4) }); lamp(b, s * 9.4, 3, z0 - 1, 8, 1) }
  // the street side: tall columns of cipollino before the wall
  for (const s of both) for (const u of [9.6, 14.3, 19, 23.6]) pillar(b, s * u, z1 + 0.1, H - 0.9, 0.42, GREEN)
  flat(b, -X, X, 15.2, z1, H, PALE)
}
function odeumRoof(b) {
  const P = PLANS.odeum, N = near(b), { H, top, z1 } = OD, E = P.R + 0.9, Z = z1 + 0.8, y = H + 0.05, n = N ? 40 : b.level ? 20 : 8
  // over the seats half a cone, towards the street a ridge; the eaves run round without a break
  for (const i of range(n)) { const a = pi / 2 + (i * pi) / n, c = pi / 2 + ((i + 1) * pi) / n, p = (t, k) => [E * k * sin(t), y + (top - y) * (1 - k), 5 + E * k * P.k * cos(t)], m = N ? 3 : 1; for (const j of range(m)) { const k0 = 1 - j / m, k1 = 1 - (j + 1) / m, col = N ? b.jit([TILE, 0xe37c47, 0xc55230][(i + j) % 3], 0.05) : TILE; if (k1 > 0) b.quad(p(a, k0), p(c, k0), p(c, k1), p(a, k1), col); else b.tri(p(a, k0), p(c, k0), p(a, 0), col) } }
  slope(b, [E, y, Z], [E, y, 5], [0, top, 5], [0, top, Z]); slope(b, [-E, y, 5], [-E, y, Z], [0, top, Z], [0, top, 5])
  // the ceiling, a light sky with gilded beams: it is seen from below, so it has some light of its own
  b.lit(0.35, () => b.at(0, 0, 5, () => { const m = b.level ? 16 : 6; for (const i of range(m)) { const p = (t) => [(E - 0.02) * sin(t), y - 0.02, (E - 0.02) * P.k * cos(t)], a = pi / 2 + (i * pi) / m, c = pi / 2 + ((i + 1) * pi) / m; b.tri([0, y - 0.02, 0], p(c), p(a), SKY) } }))
  b.lit(0.35, () => b.quad([-E, y - 0.02, 5], [E, y - 0.02, 5], [E, y - 0.02, Z], [-E, y - 0.02, Z], SKY)); if (b.level) for (const i of range(N ? 7 : 3)) { const z = N ? 5 + i * 2 : 6 + i * 4.5; b.box(0, y - 0.45, z, 2 * P.R - 1.6, 0.42, 0.4, 0xb98a3e, 'fbd') } if (N) for (const i of range(9)) { const a = pi / 2 + ((i + 1) * pi) / 10; b.limb([0, y - 0.25, 5], [(P.R - 0.6) * sin(a), y - 0.25, 5 + (P.R - 0.6) * P.k * cos(a)], 0.2, 0.2, 0xb98a3e, 4, false) }
  // the gable: a dark field, a white edge, the lyre and two garlands
  const m = faceTo(0, Z - 0.35); b.tri(m(-E + 0.6, y, 0), m(E - 0.6, y, 0), m(0, top - 0.15, 0), 0x3f5f50); pane(b, m, -E, E, y - 0.05, y + 0.5, 0.3, WHITE)
  for (const s of both) { const q = [m(s * E, y, 0.36), m(0, top, 0.36), m(0, top - 0.75, 0.36), m(s * (E - 2.6), y, 0.36)]; b.quad(...(s > 0 ? q : q.reverse()), WHITE) }
  b.at(0, y + 0.6, Z - 0.1, () => lyre(b, GILT, HONEY), 0, [5.4, 5.2, 2.4]); if (b.level) for (const s of both) { put(b, m, s * 7.4, y + 2.3, 0.12, () => wreath(b, 1.1)); if (N) for (const i of range(3)) put(b, m, s * (11 + i * 2.6), y + 0.7, 0.12, () => faceMask(b, i % 2 ? 'comic' : 'tragic'), 2.1 - i * 0.45) }
  b.at(0, top - 0.1, Z - 0.6, () => b.lathe([[0.5, 0], [0.9, 0.9], [0.35, 1.7], [0, 2.1]], N ? 8 : 4, GILT)); for (const s of both) b.at(s * (E - 0.6), y, Z - 0.6, () => b.lathe([[0.5, 0], [0.75, 0.7], [0.3, 1.3], [0, 1.6]], N ? 8 : 4, GILT))
}
export default { id: 'kit-theatres', kind: 'grand', name: 'The Theatre of Balbus and the Odeum', pieces: { 'balbus-seats': { draw: balbusSeats }, 'balbus-stage': { draw: balbusStage }, 'odeum-seats': { draw: odeumSeats }, 'odeum-stage': { draw: odeumStage }, 'odeum-roof': { draw: odeumRoof } } }
