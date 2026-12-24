// The Mundus beside the Rostra, the Sessorium by the east wall and the Naumachia across the Tiber, in true metres, front to +z.
// What is known and what is guessed: sources/kit-oneoffs.md. The Sessorium's court and the whole floor of the Naumachia are walked on:
// nothing stands there that he would meet. Naumachia: its ground is open, so what he can wade through looks shallow, and only what
// is closed round the ships looks deep.
import { C, dim, mix, hull } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { put, arch, crown, wall, flat, gabled, tree, bush } from './kit-bigbaths.js'
import { body, wreath } from './kit-arches.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, round, max, min } = Math, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const { STONE: S, faceTo, pane } = K, near = (b) => b.level === 2
const WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GILT = S.gilt, BRONZE = S.bronze, RED = 0xa8402f, WINE = 0x6e3247, BLUE = 0x2f5f78, TEAL = 0x3f8a98, TILE = 0xd2643a, WOOD = 0x8a5030, LEAF = 0x6f8a3c, FLOWERS = [0xd9503f, 0xf0a0a8, 0xf0c04a, 0xe8e0f0]

// ================================================================ the Mundus: a pit shut with one great stone
function mundus(b) {
  const N = near(b), n = N ? 24 : b.level ? 14 : 8
  b.lathe([[1.95, 0, 0.8], [1.95, 0.26], [1.72, 0.28], [1.72, 0.5], [1.56, 0.52]], n, [0xcfae7e, WHITE, 0xcfae7e, WHITE])
  b.lathe([[1.52, 0.5], [1.46, 0.98]], n, 0xb98a5e); if (b.level) b.lathe([[1.5, 0.98], [1.62, 1.02], [1.62, 1.12], [1.38, 1.13]], n, [WHITE, WHITE, 0x3a2420]); else b.lathe([[1.6, 0.9], [1.6, 1.12], [1.3, 1.13]], n, WHITE)
  // ears of corn round the rim, for Ceres
  if (N) for (const i of range(14)) { const M = K.arcOut(0, 0, 1.49, (i * tau) / 14); put(b, M, 0, 0.72, 0.03, () => { b.limb([0, -0.14, 0], [0, 0.02, 0], 0.015, 0.015, 0x8a6a2f, 3, false); b.blob(0, 0.1, 0, 0.045, 0.12, 0.03, 0xe8b84e, 5); for (const s of both) b.blob(s * 0.07, 0.04, 0, 0.03, 0.08, 0.025, 0xd9a441, 4) }) } else if (b.level) b.lathe([[1.53, 0.64], [1.53, 0.86]], n, 0xd9a441)
  // the lid: dark, heavy, a little domed like the sky it answers, with stars and three rings to lift it by
  b.lathe([[1.36, 1.1, 0.6], [1.4, 1.14], [1.4, 1.27], [1.3, 1.33], [0.7, 1.4], [0, 1.42]], n, [0x4d5a66, 0x5b6a78, 0x6f8090, 0x4d5a66, 0x44525f])
  if (b.level) for (const i of range(3)) { const a = (i * tau) / 3 + 0.5; b.at(0.98 * sin(a), 1.37, 0.98 * cos(a), () => { b.box(0, 0, 0, 0.2, 0.04, 0.14, BRONZE, 'fblrt'); const m = N ? 9 : 5; for (const j of range(m)) { const p = (t) => [0.17 * sin(t), 0.05, 0.17 * cos(t) + 0.14]; b.limb(p((j * tau) / m), p(((j + 1) * tau) / m), 0.026, 0.026, GILT, 4, false) } }, a) }
  if (N) for (const i of range(11)) { const a = i * 2.4, r = 0.18 + 0.105 * i; b.at(r * sin(a), 1.425 - 0.045 * r * r * 1.1, r * cos(a), () => b.lathe([[0.055, 0], [0, 0.012]], 4, GILT), a) }
  // what people leave at the edge of the step
  if (b.level) { b.at(1.2, 0.51, 1.18, () => { b.lathe([[0.05, 0], [0.13, 0.08], [0.11, 0.1]], 6, 0xc9744a); if (N) for (const i of range(4)) b.blob(0.05 * sin(i * 1.6), 0.12, 0.05 * cos(i * 1.6), 0.04, 0.04, 0.04, [0xe8b84e, 0x7a2333][i % 2], 4) }); b.at(-1.25, 0.51, 1.1, () => { for (const i of range(N ? 6 : 2)) b.limb([-0.05 + i * 0.02, 0.03, -0.2], [-0.1 + i * 0.045, 0.05, 0.22], 0.016, 0.03, 0xe0b04a, 3) }, 0.9) }
}

// ================================================================ the Sessorium: red walls under gardens that hang over the edge
const SES = { X: 16.1, x: 15.1, B: -13.2, over: 11.2, low: 3.6, H: 8.6 }
// Greenery over an edge: a long cushion along it and tails down the wall. m: a wall map, u0 to u1, y the edge.
const hanging = (b, m, u0, u1, y, seed = 0) => { const N = near(b), n = max(2, round((u1 - u0) / (N ? 2.3 : 3.4))); if (!b.level) return pane(b, m, u0, u1, y - 1.1, y + 0.4, 0.25, LEAF); for (const i of range(n)) { const w = (u1 - u0) / n, u = u0 + w * (i + 0.5), f = ((i * 7 + seed * 3) % 5) / 5, l = 0.9 + 1.7 * f; put(b, m, u, y + 0.1, 0.25, () => { b.blob(0, 0, 0, w * 0.62, 0.42, 0.42, 0x6b8a42, 5); b.at(0, 0, 0, () => b.lathe([[0.02, -l], [0.24, -l * 0.55], [0.3, 0]], 4, i % 2 ? 0x5f7f3a : 0x7d9a4a), 0, [1, 1, 0.55]); if (N) for (const j of range(2)) b.blob((j - 0.5) * w * 0.5, 0.15 - 0.3 * j * l, 0.3, 0.11, 0.1, 0.09, FLOWERS[(i + j) % 4], 4) }) } }
const loggia = (b, m, u0, u1, y0, y1, n) => { // an open upper walk: arches of colour between small columns
  const w = (u1 - u0) / n; pane(b, m, u0, u1, y0, y1, 0, 0xb84a34); if (b.level) for (const i of range(n)) arch(b, m, u0 + w * (i + 0.5), y0 + 0.55, y1 - 1.9 - w * 0.1, w * 0.32, { back: i % 2 ? 0x2f6f7a : 0xe0a13a, bars: false, glow: 0.25, h: 0.06 }); else pane(b, m, u0 + 0.6, u1 - 0.6, y0 + 0.7, y1 - 1.2, 0.05, 0x2f6f7a)
  if (near(b)) for (const i of range(n + 1)) put(b, m, u0 + w * i, y0 + 0.4, 0.14, () => b.lathe([[0.24, 0], [0.17, 0.2], [0.15, y1 - y0 - 1.6], [0.27, y1 - y0 - 1.25]], 5, [WHITE, i % 2 ? 0x7fa88f : 0xe8b060, WHITE])); crown(b, m, u0, u1, y1, 0.7); if (b.level) pane(b, m, u0, u1, y0, y0 + 0.35, 0.1, WHITE)
}
function sessoriumWings(b) {
  const { X, x, B, over, low, H } = SES, N = near(b), F = 11
  // outside: red walls with painted niches; the back is the tall hall
  for (const s of both) { const m = faceTo(s * X, (B + F) / 2, (s * pi) / 2), l = (F - B) / 2; wall(b, m, -l, l, H, { color: 0xb84a34, foot: 0x5a2f3a, n: 5, bay: () => 'niche', paint: [0x2f6f7a, 0xe0a13a], k: 0.7 }); pane(b, faceTo(s * (X + over) / 2, F), -(X - over) / 2, (X - over) / 2, low, H, 0, 0xb84a34); pane(b, faceTo(s * (X + x) / 2, F), -(X - x) / 2, (X - x) / 2, 0, low, 0, 0xb84a34); crown(b, faceTo(s * (X + over) / 2, F), -(X - over) / 2, (X - over) / 2, H, 0.7)
    // to the court: a wall below, the upper walk standing out over it on beams
    const c = faceTo(s * x, 0, (-s * pi) / 2), [a, e] = s > 0 ? [-F, 12] : [-12, F]; pane(b, c, a, e, 0, low, 0, 0xe6b88a); pane(b, c, a, e, 0, 1.1, 0.04, 0x5a2f3a); if (b.level) for (const i of range(4)) arch(b, c, a + ((e - a) * (i + 0.5)) / 4, 0.02, 1.7, 0.75, { back: i % 2 ? 0x2f6f7a : 0x5a3024, bars: false, glow: 0.5 })
    b.quad([s * over, low, F], [s * x, low, F], [s * x, low, -12], [s * over, low, -12], SHADE); b.quad([s * x, low, F], [s * over, low, F], [s * over, low, -12], [s * x, low, -12], SHADE); if (N) for (const i of range(9)) b.box(s * (over + x) / 2, low - 0.3, -10.4 + i * 2.5, x - over, 0.3, 0.3, WOOD, 'fbd')
    loggia(b, faceTo(s * over, 0, (-s * pi) / 2), ...(s > 0 ? [-F, 8] : [-8, F]), low, H, 6)
    // the garden on top: a bed, a path, trees and roses
    flat(b, min(s * over, s * X), max(s * over, s * X), -8, F, H, 0xd8b78a); flat(b, min(s * (over + 0.7), s * (X - 0.7)), max(s * (over + 0.7), s * (X - 0.7)), -7.5, F - 0.7, H + 0.12, 0x8aa556)
    if (b.level) for (const i of range(4)) { b.at(0, H, 0, () => tree(b, s * (13.7 + (i % 2) * 0.7), -5.6 + i * 4.6, [5.4, 4.2, 6, 4.6][i], i + 4)); if (N) bush(b, s * (12.4 + (i % 2) * 2.6), -3.4 + i * 4.5, 0.01) } if (b.level) for (const i of range(N ? 5 : 3)) b.blob(s * 12.7, H + 0.55, -4.4 + i * 3.4, 0.85, 0.6, 0.8, LEAF, 5)
    hanging(b, faceTo(s * over, 0, (-s * pi) / 2), ...(s > 0 ? [-F + 0.5, 7.5] : [-7.5, F - 0.5]), H, s + 2); hanging(b, faceTo(s * (X + 0.35), 0, (s * pi) / 2), -10, 9, H, s + 4) }
  // the hall at the back, lit by five tall openings on each side
  const h = 13.8, z0 = B, z1 = -8, w = X; const bk = faceTo(0, z0, pi), fr = faceTo(0, z1); wall(b, bk, -w, w, h, { color: 0xe6b88a, foot: 0x5a2f3a, n: 5, bay: () => null, k: 0.9 }); pane(b, fr, -w, w, low, h, 0, 0xe6b88a); crown(b, fr, -w, w, h, 0.9)
  for (const [m, y] of [[bk, 5.2], [fr, 7.2]]) for (const i of range(5)) { const u = (i - 2) * 5.9; arch(b, m, u, y, y + 2.6, 1.35, { back: 0x4a3326, glow: 0.9 }) }
  if (b.level) { pane(b, fr, -over, over, low, low + 0.4, 0.1, WHITE); K.swags(b, fr, -10.5, 10.5, 5, 1.1, { wide: 3, h: 0.12 }) } for (const s of both) { const m = faceTo(s * w, (z0 + z1) / 2, (s * pi) / 2); pane(b, m, -(z1 - z0) / 2, (z1 - z0) / 2, H - 0.2, h, 0.02, 0xe6b88a); crown(b, m, -(z1 - z0) / 2, (z1 - z0) / 2, h, 0.9); if (b.level) arch(b, m, 0, 9.4, 11, 0.9, { back: 0x4a3326 }) }
  b.quad([-w, low, z1], [w, low, z1], [w, low, -12.6], [-w, low, -12.6], SHADE); b.quad([w, low, z1], [-w, low, z1], [-w, low, -12.6], [w, low, -12.6], SHADE); const g = faceTo(0, -12.6); pane(b, g, -x, x, 0, low, 0, 0xe6b88a); pane(b, g, -x, x, 0, 1.1, 0.04, 0x5a2f3a); if (b.level) { for (const i of range(5)) arch(b, g, (i - 2) * 5.4, 0.02, 1.9, 0.9, { back: i === 2 ? 0x2f6f7a : 0x5a3024, bars: false, glow: 0.6 }); if (N) for (const i of range(9)) b.box((i - 4) * 3, low - 0.3, -10.1, 0.3, 0.3, 4.2, WOOD, 'lrd') }
  b.at(0, h, (z0 + z1) / 2, () => gabled(b, -w, w, (z0 - z1) / 2, (z1 - z0) / 2, 0, 2.4, { out: 0.6, hip: 2, color: 0xe6b88a }))
}
function sessoriumFront(b) {
  const { X, H } = SES, N = near(b), z0 = 11.4, z1 = 13.4, low = 4.9, top = 8.2, cols = [-12.7, -8.6, -4.6, 3.1, 7, 11] // (where the old posts stood)
  // a light gallery over the way in, on the old posts, and roses along it
  for (const u of cols) { const h = low; if (b.level) b.at(u, 0, 12.3, () => { b.box(0, 0, 0, 0.7, 0.3, 0.7, WHITE, 'fblrt'); b.lathe([[0.34, 0.3, 0.85], [0.27, 0.6], [0.24, h - 0.7], [0.42, h - 0.25]], N ? 9 : 5, [WHITE, 0xe0a13a, WHITE]); b.box(0, h - 0.25, 0, 0.9, 0.25, 0.9, WHITE, 'fblrtd') }); else b.box(u, 0, 12.3, 0.55, h, 0.55, 0xe0a13a, 'fblr') }
  for (const s of both) { b.box(s * 15.75, 0, 12.3, 0.8, low, 1.8, 0xb84a34, 'fblr'); if (b.level) b.box(s * 15.75, 0, 12.3, 0.9, 1.1, 1.9, 0x5a2f3a, 'fblrt') }
  b.box(0, low, (z0 + z1) / 2, 2 * X, top - low, z1 - z0, 0xb84a34, 'fblrd'); for (const [m] of [[faceTo(0, z1)], [faceTo(0, z0, pi)]]) { if (b.level) { for (const i of range(11)) arch(b, m, (i - 5) * 2.75, low + 0.65, low + 1.5, 0.78, { back: i % 2 ? 0x2f6f7a : 0xe0a13a, bars: false, glow: 0.3 }); pane(b, m, -X, X, low, low + 0.4, 0.08, WHITE) } else pane(b, m, -X + 1, X - 1, low + 0.8, top - 1, 0.05, 0x2f6f7a); crown(b, m, -X, X, top, 0.7) } for (const s of both) crown(b, faceTo(s * X, (z0 + z1) / 2, (s * pi) / 2), -1, 1, top, 0.7)
  flat(b, -X, X, z0, z1, top, 0xd8b78a); flat(b, -X + 0.5, X - 0.5, z0 + 0.4, z1 - 0.4, top + 0.1, 0x8aa556); hanging(b, faceTo(0, z1 + 0.3), -15, 15, top, 1)
  // over the way in, an eagle in a gilded wreath
  b.box(0, top, 12.4, 5, 1.5, 1.2, 0xe6b88a, 'fblr'); b.box(0, top + 1.5, 12.4, 5.4, 0.3, 1.6, WHITE, 'fblrtd'); if (b.level) for (const yaw of [0, pi]) b.at(0, 0, 12.4, () => put(b, faceTo(0, 0.62), 0, top + 0.75, 0.04, () => { wreath(b, 0.55); if (N) for (const s of both) put(b, faceTo(0, 0), s * 1.6, 0, 0.04, () => wreath(b, 0.3)) }), yaw)
  if (b.level) for (const s of both) b.at(0, top + 0.1, 0, () => tree(b, s * 9, 12.4, 3.6, s + 8))
}

// ================================================================ the Naumachia
// The floor: a dry edge, water one can wade in, with the paving showing through, and dark water only where the ships lie.
const EDGE = 0xead7ac, WADE = 0xa9d6cc, WADES = [0xa9d6cc, 0xb6dccf, 0x9fcfc6], DEEP = 0x1f5f78, WAY = 0xf0e2c0
const SHIPS = [[-33, 14.5], [33, 14.5], [-33, -23.5], [33, -23.5]]
function water(b) {
  const N = near(b), X = 57.5, z0 = -51.4, z1 = 51.6, w0 = -44, w1 = 37, x1 = 53.5, y = 0.1 // (all of it lies below his ankle)
  flat(b, -X, X, z0, z1, 0.03, EDGE); if (b.level) { for (const s of both) { flat(b, min(s * 9.6, s * x1), max(s * 9.6, s * x1), w0, w1, 0.06, 0x7fb5ae); const a = min(s * 10, s * (x1 - 0.4)), c = max(s * 10, s * (x1 - 0.4)); if (!N) flat(b, a, c, w0 + 0.4, w1 - 0.4, y - 0.02, WADE); else for (const i of range(6)) for (const j of range(11)) flat(b, a + ((c - a) * i) / 6 + 0.06, a + ((c - a) * (i + 1)) / 6 - 0.06, w0 + 0.4 + ((w1 - w0 - 0.8) * j) / 11 + 0.06, w0 + 0.4 + ((w1 - w0 - 0.8) * (j + 1)) / 11 - 0.06, y - 0.02, b.jit(WADES[(i * 2 + j) % 3], 0.03)) } } else for (const s of both) flat(b, min(s * 10, s * x1), max(s * 10, s * x1), w0, w1, 0.08, WADE)
  // the deep part: as long and broad as the ground is closed round a ship, paler towards its rim
  for (const [x, z] of SHIPS) { const e = (kx, kz, h, c, n) => { const p = (i) => [x + kx * cos((i * tau) / n), h, z + kz * sin((i * tau) / n)]; for (const i of range(n)) b.tri([x, h, z], p(i + 1), p(i), c) }, n = N ? 28 : b.level ? 16 : 8; if (b.level) e(16, 9, 0.1, 0x86c0bc, n); e(14.4, 7.6, 0.12, DEEP, n); if (N) for (const i of range(9)) { const u = x - 11 + ((i * 53) % 23), v = z + ((i % 2) * 2 - 1) * (6.4 - (i % 3)); flat(b, u, u + 1.4 + (i % 3) * 0.6, v, v + 0.14, 0.135, 0x7fc4c8) } }
  // the way across the middle, with a kerb one steps over, ending in a round floor
  flat(b, -9.6, 9.6, -30, z1, 0.1, WAY); if (b.level) { for (const s of both) { b.box(s * 9.3, 0, 10.8, 0.5, 0.3, 81.6, WHITE, 'fblrt'); if (N) for (const i of range(16)) flat(b, min(s * 1.2, s * 8.6), max(s * 1.2, s * 8.6), -28.6 + i * 5, -24.4 + i * 5, 0.115, b.jit(i % 2 ? 0xe3c08c : 0xf6ebd0, 0.03)) } const n = N ? 32 : 16; for (const [r, c, h] of [[7.6, BLUE, 0.13], [6.8, WHITE, 0.145], [6.2, TEAL, 0.16], [2.6, 0xe0a13a, 0.175]]) b.at(0, 0, -20, () => b.lathe([[r, h], [0, h]], n, c)); if (N) for (const i of range(8)) b.at(0, 0, -20, () => b.tri([0, 0.175, 5.6], [-0.75, 0.175, 2.9], [0.75, 0.175, 2.9], WHITE, 1, 1, 1), (i * tau) / 8) }
}
// A stretch of seats, 40 m long, looking to +z: the first row at z = 10, its back wall at -10.
function bank(b) {
  const L = 20, N = near(b), rows = N ? 9 : b.level ? 5 : 1, y0 = 1, y1 = 8.2, d = 17.4, H = 10.4, m = faceTo(0, 10)
  pane(b, m, -L, L, 0, y0, 0, 0x2f6f7a); if (b.level) pane(b, m, -L, L, y0 - 0.22, y0, 0.08, WHITE); if (N) for (const i of range(8)) put(b, m, -L + 2.5 + i * 5, 0.44, 0.03, () => { for (const s of both) b.tri([0, 0.12, 0.02], [s * 0.85, 0.3, 0.02], [s * 0.6, -0.15, 0.02], GILT), b.tri([0, 0.12, 0.02], [s * 0.6, -0.15, 0.02], [s * 0.85, 0.3, 0.02], GILT) })
  for (const i of range(rows)) { const z = 10 - (d * i) / rows, y = y0 + ((y1 - y0) * i) / max(1, rows - 1 || 1), e = 10 - (d * (i + 1)) / rows, c = i % 3 === 2 ? 0xf0d8b0 : 0xe6cfa2; if (rows === 1) { b.quad([-L, y0, 10], [L, y0, 10], [L, y1, 10 - d], [-L, y1, 10 - d], 0xe6cfa2); break } if (i) pane(b, faceTo(0, z), -L, L, y - (y1 - y0) / (rows - 1), y, 0, dim(c, 0.86)); flat(b, -L, L, e, z, y, c) }
  if (N) for (const u of [-11.5, 11.5]) for (const i of range(8)) b.box(u, y0 + 0.9 * i, 10 - (d * (i + 1)) / rows + 0.3, 1.7, 0.45, 0.6, WHITE, 'flrt')
  if (N) for (const [u, r, c] of [[-18, 2, RED], [-16.6, 2, 0xe0a13a], [-4, 4, TEAL], [3, 1, RED], [6, 5, 0xe0a13a], [16, 3, TEAL], [18, 6, RED]]) b.box(u, y0 + 0.9 * r, 10 - (d * (r + 0.55)) / rows, 0.9, 0.16, 0.8, c, 'fblrt') // (cushions left behind)
  // behind the last row a walk under an awning beam; outside, arches between flat piers
  const zb = 10 - d; pane(b, faceTo(0, -9.6), -L, L, y1, H, 0, 0x2f6f7a); flat(b, -L, L, -9.6, zb, y1, 0xe6cfa2); flat(b, -L, L, -10.1, -9.6, H, WHITE); const bk = faceTo(0, -10.1, pi); wall(b, bk, -L, L, H, { color: 0xe3bd88, foot: 0x2f4f5a, n: 8, bay: () => 'niche', paint: [0x2f6f7a, 0xb8674a], k: 0.8 }); crown(b, faceTo(0, -9.6), -L, L, H, 0.4)
  for (const s of both) { const q = (z, y) => [s * L, y, z], f = [q(10, 0), q(-10.1, 0), q(-10.1, y1), q(zb, y1)], g = [q(10, 0), q(zb, y1), q(10, y0)]; b.quad(...(s > 0 ? f : [f[1], f[0], f[3], f[2]]), 0xd8b07a); b.tri(...(s > 0 ? g : [g[1], g[0], g[2]]), 0xd8b07a); b.quad(...(s > 0 ? [q(-9.6, y1), q(-10.1, y1), q(-10.1, H), q(-9.6, H)] : [q(-10.1, y1), q(-9.6, y1), q(-9.6, H), q(-10.1, H)]), 0xe3bd88) }
  if (b.level) for (const i of range(N ? 9 : 5)) { const u = -L + (2 * L * i) / (N ? 8 : 4); b.limb([u, H, -9.8], [u, H + 3.4, -9.6], 0.14, 0.09, WOOD, N ? 5 : 3); if (N) b.blob(u, H + 3.5, -9.6, 0.2, 0.2, 0.2, GILT, 5) }
}
// A stretch of the galleries at both ends, 30 m long, looking to +z: its wall at z = 0, the upper walk standing out over the ground.
function gallery(b) {
  const L = 15, N = near(b), low = 4.2, H = 8.4, o = 3.2, m = faceTo(0, 0.15), up = faceTo(0, o); pane(b, m, -L, L, 0, low, 0, 0xe3bd88); pane(b, m, -L, L, 0, 1.2, 0.05, 0x2f4f5a); if (b.level) for (const i of range(5)) arch(b, m, (i - 2) * 6, 1.6, 2.6, 0.95, { back: i % 2 ? 0xb8674a : 0x2f6f7a, bars: false, glow: 0.3 })
  b.quad([-L, low, 0.15], [L, low, 0.15], [L, low, o], [-L, low, o], SHADE); b.quad([L, low, 0.15], [-L, low, 0.15], [-L, low, o], [L, low, o], SHADE); if (N) for (const i of range(11)) b.limb([-L + 0.8 + i * 2.84, low - 1.2, 0.5], [-L + 0.8 + i * 2.84, low, o - 0.3], 0.13, 0.13, WOOD, 4, false)
  loggia2(b, up, L, low, H); for (const s of both) { const e = faceTo(s * L, (o - 0.45) / 2, (s * pi) / 2); pane(b, e, -(o + 0.45) / 2, (o + 0.45) / 2, low, H, 0, 0xe3bd88); pane(b, faceTo(s * L, 0, (s * pi) / 2), -0.3, 0.15, 0, low, 0, 0xe3bd88) }
  wall(b, faceTo(0, -0.3, pi), -L, L, H, { color: 0xe3bd88, foot: 0x2f4f5a, n: 5, bay: () => 'niche', paint: [0xb8674a, 0x2f6f7a], k: 0.7 }); b.at(0, H, (o - 0.45) / 2, () => gabled(b, -L, L, -(o + 0.45) / 2, (o + 0.45) / 2, 0, 1.5, { out: 0.4, color: 0xe3bd88 }))
}
// The stair towers where the seats meet the gate's side: 16 by 11 m.
function tower(b) {
  const X = 8, Z = 5.3, H = 11.6, N = near(b); for (const [x, z, a, l] of [[0, Z, 0, X], [0, -Z, pi, X], [X, 0, pi / 2, Z], [-X, 0, -pi / 2, Z]]) { const m = faceTo(x, z, a); wall(b, m, -l, l, H, { color: 0xe3bd88, foot: 0x2f4f5a, n: l === X ? 3 : 2, bay: () => 'niche', paint: [0xb8674a, 0x2f6f7a], k: 0.8 }) }
  b.at(0, H, 0, () => gabled(b, -X, X, -Z, Z, 0, 2.8, { out: 0.6, hip: 4.5, color: 0xe3bd88 })); b.at(0, H + 2.6, 0, () => { b.lathe([[0.5, 0], [0.3, 0.5], [0.55, 1], [0, 1.4]], N ? 8 : 4, GILT) })
}
const loggia2 = (b, m, L, y0, y1) => { pane(b, m, -L, L, y0, y1, 0, 0x2f6f7a); const n = 8, w = (2 * L) / n; if (b.level) for (const i of range(n)) { const u = -L + w * (i + 0.5); pane(b, m, u - w * 0.36, u + w * 0.36, y0 + 1.1, y1 - 1, 0.05, i % 2 ? 0xe9c27a : 0x9ccac4) } pane(b, m, -L, L, y0, y0 + 0.95, 0.1, 0xf0dcb0); if (near(b)) for (const i of range(n + 1)) put(b, m, -L + w * i, y0 + 0.95, 0.12, () => b.lathe([[0.26, 0], [0.18, 0.2], [0.16, y1 - y0 - 2.1], [0.3, y1 - y0 - 1.75]], 5, [WHITE, i % 2 ? 0xb8674a : WHITE, WHITE])); crown(b, m, -L, L, y1, 0.7) }
function gate(b) {
  body(b, { r: 6.7, X: 13.6, p: 5.4, H: 14 }, 0.6, { color: 0xf0dcb0, foot: 0x2f4f5a, footH: 1.4, inside: 0xe3bd88, vault: 0x2f6f7a, ring: WHITE, other: 0xb8674a, k: 0.9, frieze: 0x2f6f7a })
  for (const yaw of [0, pi]) b.at(0, 0, 0, () => { const m = faceTo(0, 0.6); for (const s of both) { pane(b, m, s * 10.2 - 1.7, s * 10.2 + 1.7, 3, 9, 0.06, WHITE); pane(b, m, s * 10.2 - 1.45, s * 10.2 + 1.45, 3.25, 8.75, 0.1, 0x2f6f7a); if (b.level) put(b, m, s * 10.2, 4.1, 0.14, () => anchor(b, 3.8)) } }, yaw)
  // three gilded tridents on top
  b.box(0, 14, 0, 8, 1.1, 1.3, 0x2f6f7a, 'fblr'); b.box(0, 15.1, 0, 8.4, 0.3, 1.7, WHITE, 'fblrtd'); for (const x of [-2.7, 0, 2.7]) b.at(x, 15.4, 0, () => { const h = x ? 3.2 : 4.2; b.limb([0, 0, 0], [0, h, 0], 0.12, 0.1, GILT, near(b) ? 6 : 3); b.box(0, h * 0.62, 0, 1.3, 0.16, 0.16, GILT, 'fblrtd'); for (const s of both) b.limb([s * 0.6, h * 0.62, 0], [s * 0.6, h * 0.95, 0], 0.1, 0.03, GILT, near(b) ? 5 : 3) })
}
const anchor = (b, h, c = GILT) => { b.box(0, 0.05 * h, 0, 0.09 * h, 0.85 * h, 0.05 * h, c, 'flrtd'); b.box(0, 0.72 * h, 0, 0.5 * h, 0.07 * h, 0.06 * h, WOOD, 'flrtd'); for (const s of both) { b.limb([0, 0.05 * h, 0], [s * 0.26 * h, 0.16 * h, 0], 0.05 * h, 0.045 * h, c, 4, false); b.limb([s * 0.26 * h, 0.16 * h, 0], [s * 0.34 * h, 0.34 * h, 0], 0.045 * h, 0.02 * h, c, 4) } }
// A column set with ships' beaks, as for a victory at sea.
function beaks(b) {
  const N = near(b), n = N ? 12 : b.level ? 7 : 4, h = 10; b.box(0, 0, 0, 5.4, 0.5, 2.8, WHITE, 'fblrt'); b.box(0, 0.5, 0, 2.2, 1.7, 2.2, 0x2f4f5a, 'fblr'); b.box(0, 2.2, 0, 2.5, 0.25, 2.5, WHITE, 'fblrtd'); b.lathe([[0.85, 2.45, 0.85], [0.7, 2.9], [0.6, h - 0.8], [1, h - 0.2]], n, [WHITE, 0xe0a13a, WHITE]); b.box(0, h - 0.2, 0, 2.1, 0.35, 2.1, WHITE, 'fblrtd')
  if (b.level) for (const y of [4, 6, 8]) for (const s of both) { b.limb([s * 0.5, y, 0], [s * 1.9, y + 0.25, 0], 0.34, 0.12, BRONZE, N ? 6 : 4); if (N) b.limb([s * 0.7, y + 0.35, 0], [s * 1.5, y + 0.75, 0], 0.13, 0.05, WOOD, 4) }
  b.at(0, h + 0.15, 0, () => { b.lathe([[0.7, 0], [0.5, 0.5], [0, 0.6]], n, GILT); if (b.level) b.at(0, 0.4, 0, () => K.figure(b, 'toga', { stone: 0xd9a441, robe: 0xe8bd5a, cloak: TEAL, spear: false }), 0, 3) })
}
// A warship at rest, 30 m long, bow to +x, its sail set and its oars out; nobody on board. It lies still: the kits' sway bends what is long. The cloth takes the ship's own colour.
function ship(b) {
  const N = near(b), L = 27, B = 4.6, H = 2.5; b.fine = N; hull(b, { L, B, H, keel: -0.2, rise: 1.2, stern: 2.2, color: 0x7a4a2e, wale: 0xe0a13a, deck: 0xc79a62, deckAt: 0.18 })
  // the beak, the eye, the curled stern
  b.limb([L / 2 - 1.4, 0.75, 0], [L / 2 + 1.2, 0.55, 0], 0.5, 0.2, BRONZE, N ? 6 : 4); if (N) for (const y of [-0.22, 0.05, 0.32]) b.box(L / 2 + 1, 0.45 + y, 0, 0.8, 0.09, 0.9, GILT, 'fblrtd'); if (b.level) for (const s of both) b.at(L / 2 - 3.1, 2.3, s * 1.62, () => { b.lathe([[0.4, 0], [0.24, 0.05]], N ? 8 : 5, WHITE); b.lathe([[0.2, 0.07], [0, 0.1]], N ? 6 : 4, BLUE) }, s > 0 ? 0.35 : pi - 0.35, 1, s * 0, pi / 2)
  const st = [[-L / 2 + 0.3, 4.3], [-L / 2 - 0.7, 6], [-L / 2 + 0.2, 7.4], [-L / 2 + 1.6, 7.7]]; for (const i of range(b.level ? 3 : 1)) b.limb([...st[i], 0], [...st[b.level ? i + 1 : 2], 0], 0.3 - 0.07 * i, 0.23 - 0.07 * i, 0xe0a13a, N ? 5 : 3)
  // shields along the side, oars down to the water
  if (b.level) for (const s of both) { const n = N ? 11 : 6; for (const i of range(n)) { const x = -8 + (16 * i) / (n - 1); b.limb([x, 1.5, s * 2.1], [x - 0.5, 0.12, s * 6.2], 0.06, 0.07, 0xb98a5a, 3, false); if (N) { b.box(x - 0.5, 0.1, s * 6.3, 0.34, 0.08, 1.1, 0xe0a13a, 'fblrt'); b.flag(3, () => b.at(x, 2.55, s * 2.32, () => b.lathe([[0.5, 0], [0, 0.16]], 7, i % 2 ? 0xffffff : 0xe8c878), 0, 1, (s * pi) / 2)) } } }
  // mast, yard, sail, a small deck house aft
  b.limb([0.5, 1.8, 0], [0.5, 14, 0], 0.24, 0.14, WOOD, N ? 7 : 3); b.limb([0.7, 12.3, -5], [0.7, 12.3, 5], 0.13, 0.13, WOOD, N ? 5 : 3); b.flag(3, () => { const n = N ? 8 : b.level ? 4 : 1, m = N ? 4 : b.level ? 2 : 1, p = (i, j) => { const u = -4.7 + (9.4 * i) / n, t = j / m; return [0.85 + (b.level ? 1.5 * sin(t * pi * 0.9) * (1 - (u / 7) ** 2) : 0), 12.2 - 7.4 * t, u * (1 - 0.08 * t)] }; for (const i of range(n)) for (const j of range(m)) b.both(() => b.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), i % 2 ? 0xffffff : 0xf0dcb8)) }); b.flag(3, () => b.both(() => b.tri([0.5, 14, 0], [0.5, 13.1, 0], [-2.4, 13.5, 0.3], 0xffffff)))
  b.box(-8.6, 2.2, 0, 3.4, 2, 2.6, 0xb8674a, 'fblr'); b.at(-8.6, 4.2, 0, () => gabled(b, -1.7, 1.7, -1.3, 1.3, 0, 0.9, { out: 0.25, color: 0xe0a13a }))
  if (N) for (const [p, q] of [[[0.5, 13.6, 0], [12, 3.4, 0]], [[0.5, 13.6, 0], [-11.8, 4.2, 0]], [[0.7, 12.2, 4.9], [-4, 2.6, 2]], [[0.7, 12.2, -4.9], [-4, 2.6, -2]]]) b.limb(p, q, 0.035, 0.035, 0xd8b67c, 3, false)
}
export default { id: 'kit-oneoffs', kind: 'grand', name: 'Mundus, Sessorium, Naumachia', pieces: { 'mundus-lid': { draw: mundus }, 'sessorium-wings': { draw: sessoriumWings }, 'sessorium-front': { draw: sessoriumFront }, 'nau-water': { draw: water }, 'nau-bank': { draw: bank }, 'nau-gallery': { draw: gallery }, 'nau-gate': { draw: gate }, 'nau-tower': { draw: tower }, 'nau-beaks': { draw: beaks }, 'nau-ship': { draw: ship } } }
