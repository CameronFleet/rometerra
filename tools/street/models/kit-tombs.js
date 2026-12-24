// Six tombs outside the walls, each as one piece on its own lot, front to +z: what is seen from outside and from above.
// Augustus's mausoleum and the pyramid of Cestius are real, and later than 49 BC; the other four are the game's own, after kinds of
// tomb that are known. Sources, and what is guessed: sources/kit-tombs.md. Metres.
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { put, arch, crown, wall, block, flat, gabled, pillar, tree, bush, porch, gateWall } from './kit-bigbaths.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round } = Math, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const { STONE: S, faceTo, pane } = K, near = (b) => b.level === 2
const WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GILT = S.gilt, BRONZE = S.bronze, TRAV = 0xe9dcc0, TUFA = 0xc9a27a, EARTH = 0x8fa55c, EARTHS = [0x86a055, 0x9ab066, 0x7d9750], RED = 0xa8402f, BLUE = 0x2f6f8c, PINK = 0xc9857a, FLOWERS = [0xd9503f, 0xf0c04a, 0xe8e0f0, 0xb06aa8]
const sides = (b, n) => (near(b) ? n : b.level ? round(n / 2) : max(8, round(n / 4)))
// A round wall in courses, from y0 to y1.
const drum = (b, r, y0, y1, n, color, courses = 1) => { for (const j of range(b.level ? courses : 1)) { const h = (y1 - y0) / (b.level ? courses : 1); b.lathe([[r, y0 + h * j, j ? 1 : 0.85], [r, y0 + h * (j + 1)]], n, near(b) ? b.jit(color, 0.05) : color) } }
const ring = (b, r, y, n, k = 1) => b.lathe(b.level ? [[r, y - 0.8 * k, 0.75], [r + 0.4 * k, y - 0.5 * k], [r + 0.55 * k, y], [r - 0.6, y + 0.05]] : [[r + 0.4 * k, y - 0.6 * k], [r + 0.4 * k, y], [r - 0.6, y]], n, WHITE)
// Earth heaped from r0 at y0 up to r1 at y1, a little rounded.
const mound = (b, r0, y0, r1, y1, n, bulge = 0.08) => { const m = near(b) ? 4 : b.level ? 2 : 1, p = (t) => [r0 + (r1 - r0) * t, y0 + (y1 - y0) * (t + bulge * 4 * t * (1 - t) * (b.level ? 1 : 0))]; for (const j of range(m)) b.lathe([p(j / m), p((j + 1) / m)], n, near(b) ? EARTHS[j % 3] : EARTH) }
const flowers = (b, list, r = 0.2) => { if (near(b)) for (const [i, [x, y, z]] of list.entries()) b.blob(x, y, z, r, r * 0.8, r, FLOWERS[i % 4], 5) }
const jar = (b, x, y, z, h, c = 0xc9744a, bloom = false) => { b.at(x, y, z, () => b.lathe(near(b) ? [[0.16 * h, 0], [0.34 * h, 0.4 * h], [0.3 * h, 0.66 * h], [0.13 * h, 0.82 * h], [0.2 * h, h]] : [[0.2 * h, 0], [0.32 * h, 0.5 * h], [0.18 * h, h]], near(b) ? 8 : 4, c)); if (bloom) flowers(b, range(4).map((i) => [x + sin(i * 1.6) * 0.16 * h, y + h * 1.08, z + cos(i * 1.6) * 0.16 * h]), 0.17 * h) }
// A wine jar with two handles and a pointed foot, leaning or upright.
const amphora = (b, x, y, z, h, lean = 0) => b.at(x, y, z, () => { b.lathe(near(b) ? [[0.03 * h, 0], [0.2 * h, 0.36 * h], [0.21 * h, 0.58 * h], [0.08 * h, 0.72 * h], [0.09 * h, h]] : [[0.05 * h, 0], [0.2 * h, 0.5 * h], [0.08 * h, h]], near(b) ? 7 : 4, 0xc07a4e); if (near(b)) for (const s of both) { b.limb([s * 0.08 * h, 0.93 * h, 0], [s * 0.19 * h, 0.84 * h, 0], 0.025 * h, 0.025 * h, 0xb06a40, 3, false); b.limb([s * 0.19 * h, 0.84 * h, 0], [s * 0.17 * h, 0.62 * h, 0], 0.025 * h, 0.025 * h, 0xb06a40, 3, false) } }, 0, 1, lean)
const swag = (b, m, u0, u1, y, h, n = 3, color = 0x6f8a3c) => { if (near(b)) K.swags(b, m, u0, u1, y, h, { wide: (u1 - u0) / n, color, h: 0.06 }); else if (b.level) for (const i of range(n)) { const w = (u1 - u0) / n, u = u0 + w * (i + 0.5); pane(b, m, u - w * 0.36, u + w * 0.36, y + h * 0.2, y + h * 0.5, 0.06, color) } }
const light = (b, x, y, z, h = 0.5) => { if (!b.level) return; b.at(x, y, z, () => { b.lathe([[0.16, 0], [0.05, 0.12], [0.05, h * 0.6], [0.2, h * 0.75], [0.17, h * 0.8]], near(b) ? 6 : 4, BRONZE); b.lit(1.6, () => b.lathe([[0.09, h * 0.78], [0.12, h * 0.86], [0, h * 0.78 + 0.42]], 4, [C.ember, C.flame])) }); lamp(b, x, y + h * 1.3, z, 4, 0.7) }
// A statue in painted stone.
const figure = (b, what, x, y, z, h, o, yaw = 0) => b.at(x, y, z, () => K.figure(b, what, { spear: false, fine: near(b) ? 2 : 1, ...o }), yaw, h)
const door = (b, m, u, w, h, color = 0x5a3a2a) => { pane(b, m, u - w / 2 - 0.35, u + w / 2 + 0.35, 0, h + 0.4, 0.08, WHITE); pane(b, m, u - w / 2, u + w / 2, 0, h, 0.12, color); if (!near(b)) return; pane(b, m, u - 0.04, u + 0.04, 0, h, 0.15, dim(color, 0.6)); for (const s of both) for (const [p, q] of [[0.1, 0.44], [0.52, 0.92]]) pane(b, m, u + s * w * 0.25 - w * 0.17, u + s * w * 0.25 + w * 0.17, h * p, h * q, 0.15, dim(color, 1.35)); for (const s of both) b.at(0, 0, 0, () => K.on(b, m, u + s * 0.22, h * 0.48, 0.18, () => b.box(0, 0, 0, 0.12, 0.2, 0.08, GILT, 'fblrt'))) }

// ================================================================ Augustus: a planted hill in two steps, a gilt bronze man on top
const AUG = { R: 26.4, H: 9.2, z: 26.9, r: 5.3, r2: 13.4, y1: 13.2, H2: 19.4, top: 22.6 }
function augustus(b) {
  const { R, H, z, r, r2, y1, H2, top } = AUG, N = near(b), n = sides(b, 48), a0 = 0.3 // (the ring and the foot of the hill are left open where the gate stands)
  const open = (list, color) => b.lathe(list, n, color, a0, tau - a0)
  if (b.level) { for (const j of range(6)) { const h = (H - 1.6) / 6; open([...(j ? [[R - ((j + 1) % 2) * 0.12, h * j]] : []), [R - (j % 2) * 0.12, h * j, j ? 1 : 0.8], [R - (j % 2) * 0.12, h * (j + 1)]], N ? b.jit(TRAV, 0.05) : TRAV) } open([[R + 0.22, 0], [R + 0.22, 1.3], [R - 0.1, 1.4]], [0xcdb58c, WHITE]) } else open([[R, 0], [R, H]], TRAV)
  open([[R, H - 1.7], [R + 0.12, H - 1.6], [R + 0.12, H - 0.7]], [WHITE, BLUE]); open(b.level ? [[R + 0.12, H - 0.8, 0.75], [R + 0.5, H - 0.5], [R + 0.62, H], [R - 0.8, H + 0.05]] : [[R + 0.4, H - 0.6], [R + 0.4, H], [R - 0.8, H]], WHITE)
  if (b.level) for (const i of range(N ? 72 : 36)) { const m = N ? 72 : 36, a = ((i + 0.5) * tau) / m; if (min(a, tau - a) < a0) continue; const M = K.arcOut(0, 0, R + 0.12, a); pane(b, M, -0.42, 0.42, H - 1.6, H - 0.8, 0.06, WHITE) }
  if (b.level) for (const i of range(16)) { const a = ((i + 0.5) * tau) / 16; if (min(a, tau - a) < 0.35) continue; const M = K.arcOut(0, 0, R, a); arch(b, M, 0, 2.2, 4.6, 1.35, { back: i % 2 ? 0xb8674a : 0x4f7f86, bars: false, glow: 0, h: 0.1 }) }
  // the hill, its evergreens in rings
  for (const [t0, t1] of N ? [[0, 0.25], [0.25, 0.5], [0.5, 0.75], [0.75, 1]] : [[0, 0.5], [0.5, 1]]) { const p = (t) => [R - 0.7 - (R - r2 - 0.3) * t, H - 0.1 + (y1 - H + 0.1) * (t + 0.32 * t * (1 - t))], c = N ? EARTHS[round(t0 * 4) % 3] : EARTH; t0 < 0.5 ? open([p(t0), p(t1)], c) : b.lathe([p(t0), p(t1)], n, c) }
  const at = (k, q, h, s) => { const y = H - 0.1 + ((R - 0.7 - q) / (R - r2 - 0.3)) * (y1 - H + 0.1); for (const i of range(k)) { const a = ((i + 0.5 * s) * tau) / k; if (cos(a) > 0 && abs(q * sin(a)) < 9.2) continue; b.at(0, y, 0, () => tree(b, q * sin(a), q * cos(a), h * (0.9 + 0.2 * ((i * 7) % 5) / 5), i)) } }
  if (b.level) { at(N ? 24 : 18, 23, 6.2, 1); at(N ? 16 : 10, 17.6, 6.8, 2) } else { at(10, 21, 6.6, 1) }
  // the second drum
  const m2 = sides(b, 32); drum(b, r2, y1 - 1, H2, m2, WHITE, 3); if (b.level) b.lathe([[r2 + 0.1, y1 - 0.4], [r2 + 0.1, y1 + 0.9]], m2, 0xb8674a); ring(b, r2, H2, m2, 1.2)
  if (b.level) for (const i of range(16)) { const M = K.arcOut(0, 0, r2, (i * tau) / 16); pane(b, M, -0.4, 0.4, y1 + 0.9, H2 - 0.9, 0.3, PALE); const Q = K.arcOut(0, 0, r2, ((i + 0.5) * tau) / 16); pane(b, Q, -1.3, 1.3, y1 + 1.6, H2 - 1.6, 0.2, i % 2 ? RED : BLUE); if (N) swag(b, Q, -1.4, 1.4, H2 - 2.7, 1.1, 1) }
  mound(b, r2 - 0.6, H2, 3.6, top, m2); if (b.level) for (const i of range(N ? 10 : 8)) { const a = ((i + 0.5) * tau) / (N ? 10 : 8); b.at(0, H2 + 0.9, 0, () => tree(b, 9.6 * sin(a), 9.6 * cos(a), 5.2, i + 40)) }
  // the block and the statue
  b.lathe(b.level ? [[3.3, top - 0.8], [3.3, top], [2.7, top + 0.1], [2.6, top + 2.6], [3, top + 2.9], [0, top + 2.95]] : [[3.1, top - 0.8], [2.7, top + 2.9], [0, top + 2.9]], b.level ? 12 : 6, [WHITE, WHITE, PALE, WHITE, WHITE])
  figure(b, 'toga', 0, top + 2.9, 0, 5.8, { stone: 0xd9a441, robe: 0xe8bd5a, cloak: 0xc98f34, metal: GILT, fine: 1 })
  // the gate, the law tables beside it, the two obelisks of red granite
  const G = 11.4, w = 7.55; gateWall(b, z, w, r, 4.1, G, { color: TRAV, foot: 0xb8674a, other: 0xb8674a }); porch(b, z, r, 7.4, 13, 9.8, { wallC: 0xc4785c, foot: 0x4a4f63, back: 0xf0d8a4 })
  for (const s of both) { pane(b, faceTo(s * w, z - 6.6, (s * pi) / 2), -6.6, 6.6, 0, G, 0, dim(TRAV, 0.9)); const m = faceTo(s * 6.86, z); pane(b, m, -0.58, 0.58, 2.2, 7.2, 0.1, 0x7c5a2c); pane(b, m, -0.48, 0.48, 2.35, 7.05, 0.14, 0xb98a3e); if (N) for (const j of range(12)) pane(b, m, -0.38, 0.38 - (j % 5 === 4 ? 0.4 : 0), 6.7 - j * 0.37, 6.78 - j * 0.37, 0.17, 0x5e4218)
    b.at(s * 8.75, 0, 24.75, () => { b.box(0, 0, 0, 1.7, 1.2, 1.5, WHITE, 'fblrt'); const q = b.level ? 4 : 4; b.lathe([[0.78, 1.2], [0.52, 10.4], [0, 11.3]], q, [PINK, mix(PINK, WHITE, 0.25)], pi / 4, tau + pi / 4) }) }
  crown(b, faceTo(0, z), -w, w, G, 1.3); flat(b, -w, w, z - 13.2, z, G, PALE); pane(b, faceTo(0, z - 13.2, pi), -w, w, 0, G, 0, dim(TRAV, 0.85))
  if (b.level) for (const s of both) b.at(s * 6.6, G, z - 1.2, () => { b.box(0, 0, 0, 1.4, 0.6, 1.4, WHITE); b.lathe([[0.5, 0.6], [0.3, 1], [0.75, 1.8], [0.6, 2.1], [0, 2.2]], N ? 8 : 5, GILT) })
  swag(b, faceTo(0, z), -5.2, 5.2, G - 1.75, 0.95, N ? 5 : 3)
}

// ================================================================ the pyramid of Cestius: white marble, sharp and plain
function pyramid(b) {
  const h = 13.6, w = 5.9, y0 = 0.38, N = near(b), n = N ? 17 : b.level ? 6 : 1
  b.box(0, 0, 0, 13, y0, 13, TRAV, 'fblrt'); if (N) for (const k of range(4)) for (const i of range(6)) b.at(0, 0, 0, () => pane(b, faceTo(0, 6.5), -6.5 + i * 2.17 + 0.03, -6.5 + (i + 1) * 2.17 - 0.03, 0.03, y0 - 0.03, 0.012, b.jit(0xdcc8a0, 0.06)), (k * pi) / 2)
  for (const k of range(4)) b.at(0, 0, 0, () => {
    const p = (u, t, o = 0) => [u * w * (1 - t), y0 + h * t + o * 0.4, w * (1 - t) + o]
    // slabs of marble in level courses, a little uneven; no two joints over each other
    for (const j of range(n)) { const t0 = j / n, t1 = (j + 1) / n, m = N ? max(1, round(8 * (1 - t0))) : 1; for (const i of range(m + (N && j % 2 && m > 1 ? 1 : 0))) { const e = N && j % 2 && m > 1 ? 0.5 : 0, a = max(-1, -1 + (2 * (i - e)) / m), c = min(1, -1 + (2 * (i + 1 - e)) / m), col = N ? b.jit(j % 3 ? 0xece4d4 : 0xe2d8c4, 0.05) : WHITE; b.quad(p(a, t0), p(c, t0), p(c, t1), p(a, t1), col, j ? 1 : 0.86, j ? 1 : 0.86, 1, 1) } }
    if (b.level && k % 2 === 0) { // his name, on two of its sides as on the real one
      const M = (u, v, o = 0) => p((u / w) / (1 - (v - y0) / h), (v - y0) / h, o); K.letters(b, M, 'C·CESTIVS·L·F', 0, 3.5, 0.8, 7.0, { color: 0x8a3a24, h: 0.05, out: 0.05, thick: 0.18 }); if (N) for (const [v, u] of [[2.85, 3.2], [2.45, 2.5]]) pane(b, M, -u, u, v, v + 0.12, 0.06, 0x9a6a50) }
  }, (k * pi) / 2)
  if (!b.level) return
  // what the living bring: wreaths laid on the step, small lamps, flowers in low jars; nothing above his shin
  for (const [x, z, a] of [[-2.4, 6.2, 0], [2.6, 6.2, 0.6], [6.2, 1.5, 0]]) b.at(x, y0 + 0.03, z, () => { for (const i of range(N ? 10 : 5)) { const t = (i * tau) / (N ? 10 : 5); b.blob(sin(t) * 0.22, 0.02, cos(t) * 0.22, 0.09, 0.05, 0.09, i % 3 ? 0x6f8a3c : FLOWERS[i % 4], 4) } }, a)
}

// ================================================================ two brothers: a round tomb under a hill of earth, and their two cypresses
function cypresses(b) {
  const N = near(b), r = 9.8, n = sides(b, 32), H = 6.2, c = -1
  // a low wall round the lot, open in front of the door
  const X = 12.4, Z = 14.4, h = 1.25, low = (x, z, w, d) => { b.box(x, 0, z, w, h, d, TUFA, 'fblr'); b.box(x, h, z, w + 0.16, 0.18, d + 0.16, WHITE, b.level ? 'fblrtd' : 't') }
  for (const s of both) { low(s * X, 0, 0.6, 2 * Z); low(s * 7.4, Z, 9.4, 0.6); b.box(s * 2.5, 0, Z, 0.95, 2.1, 0.95, WHITE, 'fblrt'); b.at(s * 2.5, 2.1, Z, () => b.lathe([[0.2, 0], [0.42, 0.5], [0.16, 1], [0, 1.15]], N ? 8 : 4, RED)) } low(0, -Z, 2 * X, 0.6)
  flat(b, -X, X, -Z, Z, 0.05, 0xc9b083); if (b.level) flat(b, -1.5, 1.5, 8.4, Z, 0.08, 0xe6d6b2)
  b.at(0, 0, c, () => {
    b.lathe([[r + 0.9, 0], [r + 0.9, 0.6], [r + 0.4, 0.62], [r + 0.4, 1.2], [r, 1.22]], n, [TRAV, WHITE, TRAV, WHITE]); drum(b, r, 1.2, H, n, 0xd99a6c, 4); if (b.level) b.lathe([[r + 0.06, H - 2], [r + 0.06, H - 0.7]], n, 0x7c2f2c); ring(b, r, H, n, 1.1)
    for (const i of range(b.level ? 16 : 8)) { const a = ((i + 0.5) * tau) / (b.level ? 16 : 8), M = K.arcOut(0, 0, r, a); pane(b, M, -0.42, 0.42, 1.2, H - 0.7, 0.2, WHITE); const Q = K.arcOut(0, 0, r + 0.06, a + tau / 32); if (b.level && min(a, tau - a - tau / 16) > 0.1) swag(b, Q, -1.25, 1.25, H - 1.9, 1.05, 1) }
    mound(b, r - 0.4, H, 1.6, 10.6, n, 0.12); if (N) for (const i of range(9)) { const a = i * 0.71 + 0.2, q = 3.4 + (i % 3) * 1.9; bush(b, q * sin(a), q * cos(a), 0.01); flowers(b, [[q * sin(a), H + (1 - (q - 1.6) / (r - 2)) * 4.6 + 0.55, q * cos(a)]], 0.3) }
  })
  for (const s of both) b.at(0, 9.2, c, () => tree(b, s * 2.3, 0, 13, s + 3))
  // the door between their two urns, each in his own niche; a seat on each side
  const m = faceTo(0, 9.8); for (const s of both) b.box(s * 3.05, 0, 9.1, 3.3, 5.4, 1.4, WHITE, 'flr'); b.box(0, 3.5, 9.1, 2.8, 1.9, 1.4, WHITE, 'fd'); b.box(0, 5.4, 9.1, 9.7, 0.35, 1.8, PALE, 'fblrtd'); b.at(0, 5.75, 9.1, () => gabled(b, -4.7, 4.7, -0.8, 0.8, 0, 1.7, { along: 'z', out: 0.15, color: 0x7c2f2c }))
  door(b, faceTo(0, 9.0), 0, 2.2, 3.3, 0x3f6f62)
  for (const s of both) { arch(b, m, s * 3.05, 1.5, 3.2, 0.95, { back: 0x7c2f2c, bars: false, glow: 0.2 }); b.at(s * 3.05, 1.55, 10.15, () => { b.box(0, -0.25, -0.1, 1.5, 0.25, 0.6, WHITE, 'fblrtd'); if (b.level) b.lathe([[0.16, 0], [0.12, 0.14], [0.42, 0.75], [0.34, 1.1], [0.12, 1.25], [0.05, 1.5], [0, 1.52]], N ? 9 : 5, [PALE, PALE, PALE, PALE, GILT, GILT]) }); b.box(s * 5.9, 0, 11.6, 2.6, 0.5, 0.8, PALE, 'fblrt'); light(b, s * 1.9, 0, 11.4, 1.5); if (b.level) jar(b, s * 8.4, 0, 11.7, 1.1, RED, true) }
  if (b.level) K.on(b, m, 0, 6.35, 0.12, () => b.at(0, 0, 0, () => { b.blob(0, 0.1, 0.05, 0.42, 0.42, 0.1, GILT, N ? 8 : 5) }))
}

// ================================================================ three brothers lost in Spain: a low round tomb, and before it a great stone cup for the wine
function wine(b) {
  const N = near(b), r = 7.1, n = sides(b, 32), H = 4.2, c = -2.4, X = 9.6, m = faceTo(0, c + r + 0.35)
  b.box(0, 0, 0, 2 * X, 0.34, 2 * X, TRAV, 'fblrt'); if (N) for (const i of range(6)) for (const j of range(2)) flat(b, -7.2 + i * 2.4 + 0.05, -7.2 + (i + 1) * 2.4 - 0.05, 4.9 + j * 2.35, 7.2 + j * 2.35, 0.36, b.jit((i + j) % 2 ? 0xd9b48c : 0xefe2c4, 0.04))
  b.at(0, 0, c, () => { b.lathe([[r + 0.35, 0.3], [r + 0.35, 1.2], [r, 1.25]], n, [0x4d6a78, WHITE]); drum(b, r, 1.2, H, n, 0xf0e2c0, 3); b.lathe([[r + 0.05, H - 1.45], [r + 0.05, H - 0.65]], n, 0x2f6f8c); if (b.level) for (const i of range(N ? 40 : 20)) { const M = K.arcOut(0, 0, r + 0.05, (i * tau) / (N ? 40 : 20)); K.on(b, M, 0, H - 1.05, 0.04, () => b.box(0, -0.2, 0, 0.42, 0.42, 0.06, i % 2 ? 0xe8bd5a : WHITE, 'f')) } ring(b, r, H, n, 1); mound(b, r - 0.4, H, 0.9, 6.6, n, 0.2); b.lathe([[1, 6.45], [0.8, 6.9], [0.95, 7.05], [0, 7.6]], N ? 10 : 5, [WHITE, WHITE, PALE])
    flowers(b, range(22).map((i) => { const a = i * 2.4, q = 1.8 + ((i * 7) % 11) * 0.42; return [q * sin(a), H + 0.25 + 2.4 * (1 - (q - 0.9) / 5.8) + 0.45, q * cos(a)] }), 0.24) })
  // the front: a door, over it their three shields
  b.box(0, 0.3, c + r - 0.1, 7.6, 5.4, 0.9, PALE, 'flr'); b.box(0, 5.7, c + r - 0.1, 8.1, 0.4, 1.3, WHITE, 'fblrtd'); b.at(0, 0.34, 0, () => door(b, m, 0, 1.7, 2.7, 0x7c2f2c))
  for (const i of [-1, 0, 1]) K.on(b, m, i * 2.35, 4.45, 0.04, () => { const q = N ? 14 : b.level ? 8 : 5, R = 0.92, P = (t, k, o) => [sin(t) * k, cos(t) * k, o]; for (const j of range(q)) { const a = (j * tau) / q, e = ((j + 1) * tau) / q; b.quad(P(a, R, 0.06), P(a, R * 0.76, 0.12), P(e, R * 0.76, 0.12), P(e, R, 0.06), GILT); b.tri(P(a, R * 0.76, 0.1), P(0, 0, 0.3), P(e, R * 0.76, 0.1), [RED, 0x2f6f8c, 0x5f7a3a][i + 1]) } if (b.level) b.blob(0, 0, 0.26, 0.2, 0.2, 0.12, GILT, 6) })
  // the cup: taller than he is, garlands round it, wine in it; the drain in the paving, where it is poured
  b.at(0, 0.34, 7.1, () => { const q = N ? 16 : b.level ? 9 : 6; b.box(0, 0, 0, 1.9, 0.5, 1.9, 0x4d6a78, 'fblrt'); b.lathe([[0.62, 0.5], [0.66, 0.68], [0.3, 0.95], [0.27, 1.3], [0.55, 1.55], [1.15, 1.95], [1.35, 2.6], [1.3, 3.05], [1.55, 3.3], [1.35, 3.32], [1.2, 3.0]], q, [WHITE, PALE, WHITE, WHITE, PALE, WHITE, WHITE, WHITE, WHITE, SHADE]); b.lathe([[1.24, 3.05], [0, 3.05]], q, 0x7a1f33); if (N) { b.lathe([[1.37, 2.55], [1.4, 2.66], [1.36, 2.78]], q, 0x6f8a3c); for (const i of range(8)) { const a = (i * tau) / 8; b.blob(1.4 * sin(a), 2.66, 1.4 * cos(a), 0.13, 0.13, 0.13, i % 2 ? 0x6a3a72 : 0x8fa04a, 5) } }
    if (b.level) for (const s of both) { b.limb([s * 1.35, 3.1, 0], [s * 1.85, 2.85, 0], 0.11, 0.1, WHITE, 5, false); b.limb([s * 1.85, 2.85, 0], [s * 1.3, 2.05, 0], 0.1, 0.08, WHITE, 5, false) } })
  // couches of red plaster to eat with the dead, on both sides, and the wine in its rack
  for (const s of both) { b.box(s * 7.6, 0.3, 6.6, 2.6, 0.8, 4.6, RED, 'fblr'); b.box(s * 7.6, 1.1, 6.6, 2.7, 0.14, 4.7, 0xf0e2c0, 'fblrtd'); if (N) for (const [z, k] of [[5.2, 0], [7, 2]]) b.box(s * 8.35, 1.24, z, 0.8, 0.3, 1.2, [0xe8bd5a, 0x2f6f8c, 0xd98a6a][k], 'fblrt'); light(b, s * 5.2, 0.34, 8.7, 1.3) }
  if (b.level) { for (const i of range(4)) amphora(b, 3.1 + (i % 2) * 0.62, 0.34, 5.55 + i * 0.42, 1.7, 0); b.box(3.4, 0.9, 6.95, 1.6, 0.1, 0.1, 0x7a4a2a, 'fblrt'); jar(b, -3.3, 0.34, 6.1, 0.9, 0x2f6f8c, true); if (N) { b.box(-2.9, 0.34, 7.3, 0.9, 0.5, 0.6, 0x7a4a2a, 'fblrt'); jar(b, -2.9, 0.84, 7.3, 0.42, BRONZE) } }
}

// ================================================================ a family looks out of its tomb at the road
function family(b) {
  const N = near(b), X = 7.9, F = 3.1, B = -4.1, H = 7.4, m = faceTo(0, F), y0 = 2.5, y1 = 5.8, W = 6.9, C1 = 0xcf7a52
  b.box(0, 0, -0.1, 17.4, 0.34, 9.4, TRAV, 'fblrt'); block(b, -X, X, B, F, H, { color: C1, foot: 0x5a3a3a, n: 3, bay: () => 'panel', paint: [0x9a4a3a, 0x2f6f8c] }, 'lrb')
  // the front, with the long window in it
  for (const [u0, u1, a, c] of [[-X, X, 0, y0], [-X, X, y1, H], [-X, -W, y0, y1], [W, X, y0, y1]]) pane(b, m, u0, u1, a, c, 0, C1); pane(b, m, -X, X, 0, 1.5, 0.05, 0x5a3a3a); crown(b, m, -X, X, H, 1)
  const deep = 1.5, I = faceTo(0, F - deep); pane(b, I, -W, W, y0, y1, 0, 0x2f5f78); b.quad([-W, y0, F], [W, y0, F], [W, y0, F - deep], [-W, y0, F - deep], WHITE); b.quad([-W, y1, F - deep], [W, y1, F - deep], [W, y1, F], [-W, y1, F], SHADE); for (const s of both) pane(b, faceTo(s * W, F - deep / 2, (-s * pi) / 2), -deep / 2, deep / 2, y0, y1, 0, PALE)
  for (const [u0, u1, a, c] of [[-W - 0.4, W + 0.4, y0 - 0.45, y0], [-W - 0.4, W + 0.4, y1, y1 + 0.4], [-W - 0.4, -W, y0, y1], [W, W + 0.4, y0, y1]]) { pane(b, m, u0, u1, a, c, 0.16, WHITE) } if (b.level) b.box(0, y0 - 0.12, F + 0.2, 2 * W + 0.8, 0.14, 0.4, WHITE, 'flrtd')
  // five of them from the waist up: grandmother, father, mother, son, small daughter
  for (const [x, h, what, robe, cloak, hair] of [[-5.3, 4.2, 'lady', 0xd9cfc0, 0x7a4a6a], [-2.7, 4.7, 'toga', 0xf4ead2, 0xf4ead2], [0.1, 4.45, 'lady', 0x3f8a86, 0xe8bd5a], [2.8, 4.1, 'toga', 0xf0d8a4, 0xb5423a], [5.2, 3.5, 'lady', 0xd98a6a, 0xf4ead2]]) figure(b, what, x, y0 - h * 0.48, F - 0.72, h, { stone: 0xd9a583, robe, cloak })
  b.at(0, H, (F + B) / 2, () => gabled(b, -X, X, (B - F) / 2, (F - B) / 2, 0.05, 2.1, { out: 0.45, color: C1 }))
  if (b.level) for (const x of [-X, 0, X]) b.at(x, H + (x ? 0.1 : 0.05), F + 0.1, () => b.lathe([[0.3, 0], [0.42, 0.45], [0.2, 0.9], [0, 1.1]], N ? 7 : 4, WHITE))
  swag(b, m, -6.4, 6.4, 1.05, 0.95, 4); // fresh branches under the faces
  door(b, faceTo(-X, -0.5, -pi / 2), 0, 1.3, 2.4, 0x3f6f62)
  for (const s of both) { b.box(s * 4.2, 0.34, F + 0.72, 3.4, 0.46, 0.75, PALE, 'fblrt'); light(b, s * 7.2, 0.34, F + 0.8, 1.4); if (b.level) jar(b, s * 1.7, 0.34, F + 0.75, 0.75, s > 0 ? RED : BLUE, true) }
  // the father's work goes on: a block half cut, mallet and chisels on it
  b.box(0, 0.34, F + 0.72, 1.1, 0.55, 0.7, WHITE, 'fblrt'); if (N) { b.limb([-0.3, 0.95, F + 0.7], [0.12, 0.95, F + 0.85], 0.035, 0.035, 0x7a4a2a, 4); b.box(-0.35, 0.88, F + 0.68, 0.2, 0.18, 0.3, 0x9a6a3a, 'fblrt'); for (const i of range(2)) b.limb([0.2 + i * 0.13, 0.91, F + 0.55], [0.26 + i * 0.13, 0.91, F + 0.92], 0.022, 0.012, 0x6a6a72, 3) }
}

// ================================================================ the freed couple, larger than life, in their best clothes, under a gable
function couple(b) {
  const N = near(b), X = 4.3, F = 2.6, B = -3.8, y0 = 2.9, C1 = 0xe8c48c, m = faceTo(0, F)
  b.box(0, 0, 0, 11.2, 0.34, 11.2, TRAV, 'fblrt'); if (b.level) for (const s of both) { b.box(s * 5.3, 0.34, 0, 0.4, 0.8, 11, 0xb5714e, 'fblr'); b.box(s * 5.3, 1.14, 0, 0.55, 0.14, 11.1, WHITE, 'fblrtd') } if (b.level) { b.box(0, 0.34, -5.3, 10.6, 0.8, 0.4, 0xb5714e, 'fb'); b.box(0, 1.14, -5.3, 11.1, 0.14, 0.55, WHITE, 'fbtd') }
  // the base, with a painted panel
  b.box(0, 0.34, (F + B) / 2 + 0.5, 2 * X + 0.6, y0 - 0.34, F - B + 1, 0x8c3f34, 'fblr'); b.box(0, y0 - 0.25, (F + B) / 2 + 0.5, 2 * X + 1, 0.32, F - B + 1.4, WHITE, b.level ? 'fblrtd' : 'fblrt'); if (b.level) { const q = faceTo(0, F + 1); pane(b, q, -3.4, 3.4, 0.85, 2.3, 0.05, WHITE); pane(b, q, -3.2, 3.2, 1, 2.15, 0.08, 0x2f5f78); swag(b, q, -3.1, 3.1, 1.05, 1, 3, 0x9ab066) }
  // the little temple they stand in
  const h = 6.1, top = y0 + h; b.at(0, y0, 0, () => { block(b, -X, X, B, F - 2.4, h, { color: C1, foot: 0x8c3f34, n: 2, bay: () => 'panel', paint: [0x2f6f8c, 0x9a4a3a] }, 'lrb'); pane(b, faceTo(0, F - 2.4), -X, X, 0, h, 0, 0x1f5f73); if (b.level) { const q = faceTo(0, F - 2.4); pane(b, q, -3.5, 3.5, h - 0.9, h - 0.6, 0.04, GILT); for (const s of both) pane(b, q, s * 3.6 - 0.35, s * 3.6 + 0.35, 0, h, 0.12, WHITE) }
    for (const s of both) pillar(b, s * 3.6, F - 0.3, h, 0.42, [0xd9a441, 0xd9a441][0]) })
  b.box(0, top, (F + B) / 2 + 0.25, 2 * X + 0.5, 0.75, F - B + 0.7, WHITE, 'fblrd'); if (b.level) pane(b, faceTo(0, F + 0.6), -X, X, top + 0.18, top + 0.55, 0.04, 0x8c3f34); b.at(0, top + 0.75, (F + B) / 2 + 0.25, () => gabled(b, -X - 0.2, X + 0.2, (B - F) / 2 - 0.35, (F - B) / 2 + 0.35, 0, 2.1, { along: 'z', out: 0.35, color: 0x8c3f34 }))
  if (b.level) K.on(b, faceTo(0, F + 1.0), 0, top + 1.5, 0, () => { const R = 0.62, q = N ? 10 : 6; for (const i of range(q)) { const a = (i * tau) / q; b.blob(sin(a) * R, cos(a) * R, 0, 0.17, 0.17, 0.09, i % 3 ? 0x7f9a44 : GILT, 4) } })
  // he in a white toga with a red edge, she in sea green with a yellow cloak; his hand and hers together
  const H = 4.7, z = F - 1.3; figure(b, 'toga', -1.25, y0 + 0.08, z, H, { stone: 0xc98d68, robe: 0xf8f0dc, cloak: 0xb5423a }, 0.16); figure(b, 'lady', 1.25, y0 + 0.08, z, H * 0.95, { stone: 0xdba884, robe: 0x3f9a90, cloak: 0xe8bd5a }, -0.16)
  if (b.level) { b.limb([-0.45, y0 + 2.75, z + 0.55], [0.02, y0 + 2.45, z + 0.8], 0.17, 0.12, 0xc98d68, 5); b.limb([0.45, y0 + 2.7, z + 0.55], [-0.02, y0 + 2.45, z + 0.82], 0.15, 0.11, 0xdba884, 5) }
  for (const s of both) { light(b, s * 3.9, 0.34, 4.6, 1.6); if (b.level) jar(b, s * 2.2, 0.34, 4.7, 0.9, s > 0 ? BLUE : 0xd9a441, true) } b.box(0, 0.34, 4.6, 1.9, 0.5, 0.8, PALE, 'fblrt')
  for (const s of both) if (b.level) bush(b, s * 4.7, -4.6, 0.75)
}
export default { id: 'kit-tombs', kind: 'grand', name: 'The tombs outside the walls', pieces: { 'tomb-augustus': { draw: augustus }, 'tomb-pyramid': { draw: pyramid }, 'tomb-cypresses': { draw: cypresses }, 'tomb-wine': { draw: wine }, 'tomb-family': { draw: family }, 'tomb-couple': { draw: couple } } }
