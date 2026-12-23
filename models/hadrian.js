// The Mausoleum of Hadrian by the Tiber, finished AD 139. Outside: `tomb` (base, drum, mound with its trees, the chariot on top) and `fence` (bronze railing, gate pillars, peacocks).
// Rooms, loaded with the way in: `rooms` (the long passage and the hall of the giant statue), `ramp`, `urns` (the tomb room). `mass`, the stone behind their walls. `shut` closes the door while they are away. `ground` is for the gallery only.
// All measures come from D in gallery/plan/hadrian.js. What is known and what is guessed: sources/hadrian.md.
import { C, dim, mix, pi, lamp, fleck, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, F, STEP, HIGH, climb, things } from '../gallery/plan/hadrian.js'
const { STONE: S, pane, slab, faceTo, arcOut, arcIn, on } = K, { V, side } = M, { sin, cos, abs, max, min, round, asin } = Math, tau = 2 * pi, both = [-1, 1]
const lerp = (a, c, t) => a + (c - a) * t, range = (n) => Array.from({ length: n }, (_, i) => i)
const { X, base: A, drum: U, mound: G, block: B, door: O, way: W, hall: H, ramp: Q, pass: P, tomb: T, rail: R } = D
const MARBLE = [1.08, 1.03, 0.84], WARM = [0.98, 0.84, 0.6], EDGE = S.luna, GILT = S.gilt, BRONZE = 0x6a5a38, FIELD = 0xcdb892, GRASS = [0x6f8a3c, 0x7f9a46, 0x5f7a38], CYP = [0x2f5232, 0x3c6138, 0x284a30]
const walls = [['f', X], ['b', -X], ['r', X], ['l', -X]], ringAt = (r, a, y) => [r * sin(a), y, r * cos(a)]

// ------------------------------------------------------------ outside
// A bull's skull between two garlands, on a wall map
function skull(b, m, u, v, s, h) { const p = (x, y, o = 0) => m(u + x * s, v + y * s, h + o); b.quad(p(-0.2, 0.42), p(0, -0.42, 0.04), p(0.2, 0.42), p(0, 0.55, 0.05), EDGE); for (const e of both) { const l = [p(e * 0.16, 0.42), p(e * 0.44, 0.5), p(e * 0.5, 0.8), p(e * 0.2, 0.58)]; e > 0 ? b.quad(...l, EDGE) : b.quad(l[3], l[2], l[1], l[0], EDGE) } }
// A man in a cloak holding a rearing-necked horse, both in white marble; looks along +z
function groom(b, e) {
  if (!b.level) { b.box(0, 0, 0, 4.0, 0.5, 3.6, WARM); b.box(e * -0.55, 1.35, -0.1, 0.9, 1.15, 2.5, MARBLE); b.box(e * -0.55, 0.5, -0.1, 0.5, 0.85, 1.9, S.shade, 'lrf'); b.limb([e * -0.6, 2.2, 0.8], [e * -0.8, 3.4, 1.5], 0.38, 0.22, MARBLE, 3, false); b.at(e * 1.1, 0, 0.6, () => b.lathe([[0.62, 0.5], [0, 3.6]], 4, S.luna)); return }
  const w = { stone: S.luna, robe: MARBLE, cloak: S.ivory, metal: S.ivory, leather: S.ivory, spear: false, fine: 0.5 }
  b.box(0, 0, 0, 4.0, 0.5, 3.6, WARM)
  b.at(e * -0.55, 0.5, -0.1, () => K.horse(b, { coat: MARBLE, mane: S.shade, strap: S.shade, lift: e }), e * 0.25, 1.95); b.at(e * 1.1, 0.5, 0.6, () => K.figure(b, 'general', w), e * -0.2, 2.75)
  if (b.level) b.limb([e * 0.7, 2.6, 0.9], [e * -0.2, 3.0, 1.3], 0.13, 0.1, S.luna, 4, false)
}
function peacock(b) { // gilded bronze, its long tail folded behind it
  if (!b.level) { b.box(0, 0.32, 0, 0.42, 0.44, 0.7, GILT); b.box(0, 0, 0.05, 0.16, 0.32, 0.1, dim(GILT, 0.7), 'fblr'); b.limb([0, 0.6, 0.25], [0, 1.14, 0.47], 0.15, 0.08, GILT, 3, false); b.both(() => { b.quad([-0.18, 0.72, -0.2], [0.18, 0.72, -0.2], [0.42, 0.32, -1.4], [-0.42, 0.32, -1.4], GILT); b.tri([-0.42, 0.32, -1.4], [0.42, 0.32, -1.4], [0, 0.08, -1.95], dim(GILT, 0.88)) }); return }
  b.blob(0, 0.54, 0.02, 0.27, 0.27, 0.42, GILT, 7); b.limb([0, 0.62, 0.26], [0, 0.93, 0.42], 0.16, 0.075, GILT, 6, false); b.limb([0, 0.93, 0.42], [0, 1.05, 0.47], 0.075, 0.085, GILT, 6); b.limb([0, 1.05, 0.52], [0, 1.02, 0.68], 0.04, 0.008, GILT, 4)
  // the train: long, broad, a ridge along its middle, with blue eyes in rows
  const l = [[-0.1, 0.78, 0.16], [-0.75, 0.66, 0.36], [-1.45, 0.4, 0.44], [-1.95, 0.16, 0.24]], p = (k, e) => [e * l[k][2], l[k][1] - (e ? 0.17 : 0), l[k][0]]
  b.both(() => { for (let k = 0; k < 3; k++) for (const e of both) { const q = [p(k, 0), p(k, e), p(k + 1, e), p(k + 1, 0)]; b.quad(...(e > 0 ? q : q.reverse()), k % 2 ? dim(GILT, 0.88) : GILT) } for (const e of both) for (let k = 0; k < 5; k++) { const z = -0.45 - k * 0.32, t = min(2, z > -0.75 ? 0 : z > -1.45 ? 1 : 2), a = (z - l[t][0]) / (l[t + 1][0] - l[t][0]), w = lerp(l[t][2], l[t + 1][2], a) * 0.55, y = lerp(l[t][1], l[t + 1][1], a) - 0.17 * 0.55 + 0.03; b.quad([e * w - 0.07, y, z], [e * w, y, z + 0.09], [e * w + 0.07, y, z], [e * w, y, z - 0.09], 0x2f6a72) } for (const e of [-1, 0, 1]) b.tri([e * 0.05, 1.11, 0.44], [e * 0.14 - 0.035, 1.32, 0.4], [e * 0.14 + 0.035, 1.32, 0.4], GILT) })
  for (const e of both) { b.limb([e * 0.09, 0.32, 0.05], [e * 0.09, 0, 0.08], 0.03, 0.025, dim(GILT, 0.7), 3, false); b.box(e * 0.09, 0, 0.12, 0.09, 0.03, 0.18, dim(GILT, 0.7), 'flrt') }
}
function sun(b) { // four horses abreast and Hadrian as the Sun, gilded bronze
  const L = b.level; b.box(0, 0, 0, 5.4, 0.35, 5.0, S.ivory, 'fblrt')
  for (const [i, x] of [-1.75, -0.62, 0.62, 1.75].entries()) b.at(x, 0.35, 0.75 + (i % 3 ? 0.25 : 0), () => K.horse(b, { coat: GILT, lift: i % 2 ? 1 : -1 }), x * 0.09, 1.55)
  b.at(0, 0.35, -1.45, () => {
    if (!L) b.box(0, 0.4, 0, 1.7, 1.1, 1.1, GILT, 'fblr')
    else { b.box(0, 0.5, -0.1, 1.5, 0.12, 1.3, GILT, 'fblrtd'); b.at(0, 0.6, 0, () => b.both(() => b.lathe([[0.75, 0], [0.82, 0.75], [0.86, 0.95]], 9, [GILT, dim(GILT, 0.8)], -pi * 0.62, pi * 0.62))); for (const e of both) b.at(e * 0.95, 0.6, -0.1, () => { b.lathe([[0.6, -0.05], [0.6, 0.05]], 10, dim(GILT, 0.8)); b.lathe([[0.16, 0.0], [0, 0.12]], 6, GILT); for (let j = 0; j < 4; j++) b.at(0, 0, 0, () => b.both(() => b.quad([-0.04, 0.02, -0.56], [0.04, 0.02, -0.56], [0.04, 0.02, 0.56], [-0.04, 0.02, 0.56], GILT)), (j * pi) / 4) }, 0, 1, 0, -e * pi / 2); b.limb([0, 0.62, 0.7], [0, 1.0, 2.3], 0.06, 0.05, dim(GILT, 0.75), 4) }
    b.at(0, L ? 0.62 : 0.6, 0, () => { K.figure(b, 'general', { stone: GILT, robe: GILT, cloak: dim(GILT, 0.8), metal: GILT, leather: GILT, fine: 1 }); if (L) b.both(() => { for (let i = 0; i < 7; i++) { const a = ((i - 3) * pi) / 6.4, p = (r, o) => [sin(a + o) * r, 0.96 + cos(a + o) * r, -0.01]; b.tri(p(0.08, -0.13), p(0.08, 0.13), p(0.2, 0), GILT) } }) }, 0, 2.7)
  })
}
function tomb(b) {
  const L = b.level, y0 = A.frieze[0], y1 = A.frieze[1], top = A.top
  // ---- the square base: white marble blocks between a foot and a frieze of bulls' skulls and garlands
  b.frame(L ? [[0.5, 0], [0.5, 0.42], [0.3, 0.5], [0.3, 0.8], [0.06, 0.95]] : [[0.42, 0], [0.42, 0.7], [0, 0.95]], -X, X, -X, X, [EDGE, EDGE, MARBLE, EDGE], L ? 14 : 99, 'blr')
  { const g = O.w / 2 + 0.55, prof = L ? [[0.5, 0], [0.5, 0.42], [0.3, 0.5], [0.3, 0.8], [0.06, 0.95]] : [[0.42, 0], [0.42, 0.7], [0, 0.95]]; for (const e of both) for (let i = 0; i < prof.length - 1; i++) { const [o, v] = prof[i], [q, w] = prof[i + 1], a = [e * g, v, X + o], c = [e * (X + o), v, X + o], d = [e * (X + q), w, X + q], h = [e * g, w, X + q]; e > 0 ? b.quad(a, c, d, h, i === 2 ? MARBLE : EDGE) : b.quad(c, a, h, d, i === 2 ? MARBLE : EDGE) } }
  for (const [s, at] of walls) {
    const m = side(s, at), front = s === 'f', hole = front ? [[-O.w / 2, O.w / 2, -1, F + O.h]] : []
    K.ashlar(b, m, -X, X, front ? 0 : 0.9, y0 - 0.18, MARBLE, { holes: hole, course: 0.8, block: 2.2, vary: 0.05 })
    pane(b, m, -X, X, y0 - 0.18, y0, 0.12, EDGE); if (L) { b.quad(m(-X, y0, 0.12), m(X, y0, 0.12), m(X, y0, 0.02), m(-X, y0, 0.02), EDGE); b.quad(m(-X, y0 - 0.18, 0), m(X, y0 - 0.18, 0), m(X, y0 - 0.18, 0.12), m(-X, y0 - 0.18, 0.12), S.shade) }
    for (const [p, q] of front ? [[-X, -6.4], [6.4, X]] : [[-X, X]]) {
      if (!L) { pane(b, m, p, q, y0, y1, 0.02, mix(FIELD, EDGE, 0.35)); continue }
      const n = round((q - p) / 2.35), w = (q - p) / n; K.skin(b, m, p, q, y0, y1, FIELD, { du: 7, dv: 2, vary: 0.02, h: 0.02 }); K.swags(b, m, p, q, y0 + 0.02, 0.95, { wide: w, color: MARBLE, disc: EDGE, h: 0.07 }); for (let i = 0; i <= n; i++) if ((i && i < n) || !front) skull(b, m, min(q - 0.3, max(p + 0.3, p + i * w)), y0 + 0.4, 0.5, 0.08)
    }
    for (const e of both) { const u = e * (X - 1.0); if (L) on(b, m, u, 0.9, 0, () => K.pilaster(b, { w: 1.5, h: y0 - 0.9 - 0.18 + 0.2, out: 0.24, shaft: MARBLE, white: EDGE, flutes: 4 })); else pane(b, m, u - 0.8, u + 0.8, 0.9, y0, 0.14, EDGE) }
    // the tablets of those who came after him, on both sides of the door
    if (front && L) for (const e of both) for (let i = 0; i < 4; i++) { const u = e * (6.0 + i * 4.7), t = 1.9; pane(b, m, u - t, u + t, 1.75, 4.05, 0.05, WARM); pane(b, m, u - t + 0.18, u + t - 0.18, 1.93, 3.87, 0.075, EDGE); for (let j = 0; j < 4; j++) { const w = [1.35, 1.5, 1.2, 0.8][(j + i) % 4]; pane(b, m, u - w, u + w, 3.45 - j * 0.42, 3.6 - j * 0.42, 0.085, 0x9a7a52) } }
  }
  b.frame(L ? [[0.02, y1], [0.3, y1 + 0.12], [0.3, y1 + 0.22], [0.62, y1 + 0.32], [0.62, top], [0.4, top + 0.04]] : [[0, y1], [0.55, y1 + 0.3], [0.55, top]], -X, X, -X, X, [S.ivory, EDGE, S.shade, EDGE, EDGE], L ? 18 : 99)
  K.paving(b, { x0: -X - 0.5, x1: X + 0.5, z0: -X - 0.5, z1: X + 0.5, y: top + (L ? 0.04 : 0), nx: L ? 12 : 1, nz: L ? 12 : 1, joint: 0, color: () => b.jit(WARM, L ? 0.05 : 0), keep: L ? (x, z) => Math.hypot(abs(x) + 2.3, abs(z) + 2.3) > U.r : null })
  // the door: a frame of marble, the words above it
  { const m = side('f', X), w = O.w / 2, t = F + O.h; for (const e of both) L ? b.box(e * (w + 0.28), 0, X + 0.1, 0.56, t, 0.42, EDGE, 'flr') : pane(b, m, min(e * w, e * (w + 0.56)), max(e * w, e * (w + 0.56)), 0, t, 0.2, EDGE); b.box(0, t, X + 0.12, 2 * w + 1.3, 0.5, 0.46, EDGE, L ? 'flrtd' : 'f')
    b.box(0, y0 + 0.02, X + 0.08, 12.8, 1.0, 0.22, EDGE, L ? 'flrtd' : 'f'); if (L) { K.flatLetters(b, m, 'IMP CAESARI HADRIANO', 0, y0 + 0.55, 0.36, 8.6, { color: 0x8a5a24, h: 0.2, thick: 0.16 }); K.flatLetters(b, m, 'ET DIVAE SABINAE', 0, y0 + 0.1, 0.32, 6.2, { color: 0x8a5a24, h: 0.2, thick: 0.16 }) } else { for (const [v, u] of [[y0 + 0.6, 4.2], [y0 + 0.18, 3.1]]) pane(b, m, -u, u, v, v + 0.24, 0.21, 0xb99a6a) }
    b.box(0, 0, X + 0.3, 4.2, STEP, 0.62, WARM, L ? 'flrt' : 'ft'); if (L) { slab(b, -w, w, X - 0.6, X + 0.1, F, WARM); pane(b, m, -w, w, STEP, F, 0.1, S.ivory); for (const e of both) K.torch(b, e * 2.5, 3.2, X + 0.02, 0, { power: 5 }) } else { pane(b, m, -w, w, 0, t, 0.06, BRONZE); M.doorGlow(b, m, 0, 4.1, 4.4, MARBLE, { o: 0.1 }) } }
  for (const e of both) for (const f of both) b.at(e * 23.3, top, f * 23.3, () => groom(b, e), f > 0 ? 0 : pi)
  // ---- the drum: pale blocks, flat fluted pillars, a white cornice
  const FN = 28, n = U.pilasters, high = U.top - top, ring = arcOut(0, 0, U.r, 0), full = tau * U.r
  if (L) { b.courses(ring, 0, full, range(12).map((i) => top + 1.1 + ((high - 2.0) * i) / 11), (i) => (full / U.pilasters) * (i % 2 ? 0.5 : 0.5), { color: WARM, plain: true, vary: 0.06 }); b.lathe([[U.r - 0.3, top + 0.9], [U.r - 0.3, U.top - 0.7]], 56, dim(WARM, 0.62)) } else b.lathe([[U.r, top], [U.r, U.top]], FN, WARM)
  b.lathe(L ? [[U.r + 0.5, top], [U.r + 0.5, top + 0.55], [U.r + 0.28, top + 0.75], [U.r + 0.28, top + 1.0], [U.r, top + 1.12]] : [[U.r + 0.45, top], [U.r + 0.3, top + 1.1]], L ? 56 : FN, EDGE)
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) * tau) / n; if (L) b.at(sin(a) * (U.r - 0.04), top + 1.1, cos(a) * (U.r - 0.04), () => K.pilaster(b, { w: 1.35, h: high - 1.9, out: 0.3, shaft: MARBLE, white: EDGE, flutes: 3 }), a); else b.at(sin(a) * U.r, 0, cos(a) * U.r, () => pane(b, faceTo(0, 0), -0.7, 0.7, top + 1.1, U.top - 0.8, 0.3, MARBLE), a) }
  b.lathe(L ? [[U.r - 0.35, U.top - 0.93], [U.r + 0.1, U.top - 0.93], [U.r + 0.1, U.top - 0.85], [U.r + 0.34, U.top - 0.75], [U.r + 0.34, U.top - 0.25], [U.r + 0.5, U.top], [U.r + 1.0, U.top + 0.35], [U.r + 1.0, U.cap - 0.2], [U.r + 0.8, U.cap]] : [[U.r + 0.3, U.top - 0.8], [U.r + 0.9, U.top + 0.3], [U.r + 0.95, U.cap]], L ? 56 : FN, L ? [S.shade, EDGE, EDGE, S.ivory, EDGE, S.shade, EDGE, EDGE] : [S.ivory, EDGE]); b.lathe([[U.r + (L ? 0.8 : 0.95), U.cap], [G[0][0] - 0.1, U.cap]], L ? 56 : FN, WARM)
  // ---- the mound of earth, its dark trees, the statues round its foot
  if (L) { for (let j = 0; j < G.length - 1; j++) { const k = 34, [r, y] = G[j], [q, w] = G[j + 1]; for (let i = 0; i < k; i++) { const p = (i * tau) / k, s = ((i + 1) * tau) / k, m = 2 - (j > 1); for (let h = 0; h < m; h++) { const t0 = h / m, t1 = (h + 1) / m, c = b.jit(GRASS[Math.floor(fleck(i, j * 2 + h) * 3)], 0.05), g = (a, t) => ringAt(lerp(r, q, t), a, lerp(y, w, t) + (t && t < 1 ? 0.25 : 0)); b.quad(g(p, t0), g(s, t0), g(s, t1), g(p, t1), c) } } } } else b.lathe(G.slice(0, 3), 12, GRASS[1])
  for (const [k, r, y, h, o] of L ? [[22, 16.6, 21.9, 5.4, 0], [12, 10.9, 24.0, 6.0, 0.2]] : [[13, 16.6, 21.7, 5.6, 0], [7, 10.9, 23.8, 6.2, 0.2]]) for (let i = 0; i < k; i++) { const a = o + ((i + 0.5) * tau) / k, t = h * (0.9 + 0.2 * fleck(i, k)), w = L ? 0.98 : 1.25; b.sway(0.03, () => b.at(sin(a) * r, y - 0.2, cos(a) * r, () => b.lathe(L ? [[0.72 * w, -0.1], [w, t * 0.17], [w * 0.92, t * 0.46], [w * 0.55, t * 0.74], [0, t]] : [[w, 0.2], [0, t]], L ? 6 : 4, L ? CYP.map((c) => b.jit(c, 0.07)) : 0x36593a, 0, tau, i))) }
  { const k = L ? 16 : 14, w = { stone: S.luna, robe: MARBLE, cloak: S.ivory, metal: S.ivory, leather: S.ivory, spear: false, fine: 0.5 }; for (let i = 0; i < k; i++) { const a = ((i + 0.5) * tau) / k; b.at(sin(a) * 20.55, U.cap, cos(a) * 20.55, () => { if (!L) return b.lathe([[0.66, 0], [0, 3.4]], 3, MARBLE); b.box(0, 0, 0, 0.95, 0.5, 0.85, S.ivory, 'fblrt'); b.at(0, 0.5, 0, () => K.figure(b, ['toga', 'lady', 'general', 'priest'][i % 4], w), 0, 2.6) }, a) } }
  // ---- on top a square block of marble, and the chariot of the Sun
  { const h = B.half, t = B.top; b.frame(L ? [[0.35, B.y0], [0.35, 25.6], [0.1, 25.8]] : [[0.2, B.y0], [0.2, 25.7]], -h, h, -h, h, EDGE, 9); for (const s of ['f', 'b', 'r', 'l']) { const m = side(s, s === 'f' || s === 'r' ? h : -h); pane(b, m, -h, h, 25.6, t, 0, L ? b.jit(MARBLE, 0.02) : MARBLE); if (L) { pane(b, m, -2.7, 2.7, 26.05, 27.6, 0.04, WARM); pane(b, m, -2.55, 2.55, 26.18, 27.47, 0.06, EDGE); K.swags(b, m, -2.3, 2.3, 26.3, 1.05, { wide: 2.3, color: GILT, disc: GILT, h: 0.1 }); for (const e of both) pane(b, m, e * 3.5 - 0.42, e * 3.5 + 0.42, 25.8, t, 0.09, EDGE) } } b.frame(L ? [[0.05, t - 0.35], [0.5, t], [0.5, D.crown]] : [[0, t - 0.2], [0.45, D.crown]], -h, h, -h, h, EDGE, 9); slab(b, -h - 0.5, h + 0.5, -h - 0.5, h + 0.5, D.crown, S.ivory) }
  b.at(0, D.crown, 0, () => sun(b), 0, 1.4); lamp(b, 0, 4.6, X + 3.2, 4.4, 0); for (const e of both) lamp(b, e * 9, 3.4, X + 2.2, 3, 0)
}
function fence(b) { // low wall, bronze bars, pillars; at the gate four taller ones with the peacocks
  const L = b.level, r = R.at, bay = 5.4; for (const [s, at] of [['f', r], ['b', -r], ['r', r], ['l', -r]]) {
    const m = side(s, at); for (const [p, q] of s === 'f' ? [[-r, -R.wide], [R.wide, r]] : [[-r, r]]) {
      const c = (p + q) / 2, l = q - p; if (!L) { b.both(() => { pane(b, m, p, q, 0, 0.55, 0, S.travertine); pane(b, m, p, q, 1.5, 1.7, 0, BRONZE) }); for (let i = 0, n = max(1, round(l / bay)); i <= n; i++) { const g = m(p + (l * i) / n, 0, 0); b.box(g[0], 0.5, g[2], 0.42, 1.5, 0.42, S.travertine, s === 'b' ? 'bt' : s === 'f' ? 'ft' : s + 't') } continue }
      const f = m(c, 0, 0), along = s === 'f' || s === 'b'; b.box(f[0], 0, f[2], along ? l : 0.36, 0.5, along ? 0.36 : l, S.travertine, 'fblrt'); const n = max(1, round(l / bay)); for (let i = 0; i <= n; i++) { const g = m(p + (l * i) / n, 0, 0); b.box(g[0], 0, g[2], 0.42, 1.85, 0.42, S.travertine, 'fblr'); b.at(g[0], 1.85, g[2], () => b.lathe([[0.36, 0], [0, 0.26]], 4, EDGE, 0, tau, pi / 4)) }
      b.both(() => { for (const v of [0.72, 1.55]) pane(b, m, p, q, v, v + 0.08, 0, BRONZE); const k = round(l / 0.52); for (let i = 0; i < k; i++) { const u = p + ((i + 0.5) * l) / k; b.tri(m(u - 0.05, 0.5, 0), m(u + 0.05, 0.5, 0), m(u, 1.85, 0), BRONZE) } })
    }
  }
  for (const e of both) { for (const u of [R.gate, R.wide]) { const x = e * u; b.box(x, 0, r - 0.08, 0.9, 2.5, 0.72, S.travertine, L ? 'fblr' : 'flr'); b.box(x, 2.5, r - 0.08, 1.05, 0.2, 0.84, EDGE, 'fblrt'); if (L) b.box(x, 0, r - 0.08, 1.02, 0.3, 0.8, EDGE, 'fblrt'); b.at(x, 2.7, r - 0.1, () => peacock(b), -e * pi / 2, [1.05, 1.2, 0.8]) } const m = side('f', r), [p, q] = [min(e * 3.2, e * 6.15), max(e * 3.2, e * 6.15)]; b.both(() => { if (!L) return pane(b, m, p, q, 1.6, 1.9, 0, BRONZE); for (const v of [0.12, 1.1, 2.1]) pane(b, m, p, q, v, v + 0.1, 0, BRONZE); for (let i = 0; i < 9; i++) { const u = lerp(p, q, (i + 0.5) / 9); pane(b, m, u - 0.04, u + 0.04, 0.05, 2.35, 0, BRONZE) } }) }
}

// ------------------------------------------------------------ inside
const BAY = 5.7, SHAFTS = [1.2, 2.4, 3.6, 4.7], BRICK = 0xb58a6c, TILEW = 0xeadfc2, NAVY = 0x3a3a48, YEL = 0xe0b060
// A strip of ring between two angles: fn(a) gives the point.
const strip = (b, n, a0, a1, p, q, color, k = [1, 1]) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), c = lerp(a0, a1, (i + 1) / n); b.quad(p(a), p(c), q(c), q(a), typeof color === 'function' ? color(i) : color, k[0], k[0], k[1], k[1]) } }
const VAULT = 7, arch = (t, r0, r1, spring, rise) => { const a = (t - 0.5) * pi; return [(r0 + r1) / 2 + ((r1 - r0) / 2) * sin(a), spring + rise * cos(a)] }
function rooms(b) {
  const X0 = W.x, y = F, m = 9
  // the long passage: marble below, painted plaster above, a barrel over it
  for (const e of both) { const g = side(e > 0 ? 'l' : 'r', e * X0), l = [W.z0, W.z1], [u0, u1] = M.span(e > 0 ? 'l' : 'r', ...l); K.veneer(b, g, u0, u1, [[y, y + 0.35, NAVY, 0.05], [y + 0.35, y + 2.2, 'pavonazzetto'], [y + 2.2, y + 2.4, YEL, 0.05]], { du: 1.7 }); K.skin(b, g, u0, u1, y + 2.4, y + W.spring, 0xecd2a0, { du: 2.4, vary: 0.02 }) }
  for (let i = 0; i < VAULT; i++) for (let j = 0; j < m; j++) { const [p, v] = arch(i / VAULT, -X0, X0, W.spring, W.rise), [q, w] = arch((i + 1) / VAULT, -X0, X0, W.spring, W.rise), z0 = lerp(W.z0 - 0.15, 24.5, j / m), z1 = lerp(W.z0 - 0.15, 24.5, (j + 1) / m); b.quad([p, y + v, z0], [q, y + w, z0], [q, y + w, z1], [p, y + v, z1], b.jit((i + j) % 2 ? 0xe9cf9c : 0xdcbb84, 0.03)) }
  // (a flat bay just inside the door, high enough for its leaves)
  for (let i = 0; i < VAULT; i++) { const [p, v] = arch(i / VAULT, -X0, X0, W.spring, W.rise), [q, w] = arch((i + 1) / VAULT, -X0, X0, W.spring, W.rise); b.quad([p, y + v, 24.5], [q, y + w, 24.5], [q, y + BAY, 24.5], [p, y + BAY, 24.5], 0xecd2a0) }
  for (const e of both) { const [u0, u1] = M.span(e > 0 ? 'l' : 'r', 24.5, W.z1); pane(b, side(e > 0 ? 'l' : 'r', e * X0), u0, u1, y + W.spring, y + BAY, 0, 0xecd2a0) } b.quad([-X0, y + BAY, 24.5], [X0, y + BAY, 24.5], [X0, y + BAY, W.z1], [-X0, y + BAY, W.z1], 0xdcbb84)
  K.paving(b, { x0: -X0, x1: X0, z0: 11.6, z1: X - 0.6, y, nx: 3, nz: 13, joint: 0.012, bed: NAVY, color: (i, j) => b.jit((i + j) % 2 ? TILEW : 0xc9a878, 0.03) })
  { const w = O.w / 2; for (const e of both) { const g = side(e > 0 ? 'l' : 'r', e * w); const [u0, u1] = M.span(e > 0 ? 'l' : 'r', X - 0.6, X + 0.05); pane(b, g, u0, u1, F, F + O.h, 0, EDGE); b.at(e * (w - 0.02), F, X - 0.35, () => { b.box(-e * 0.05, 0, -0.78, 0.09, O.h - 0.05, 1.42, BRONZE, 'fblrt'); for (const v of [0.3, 1.7, 3.0]) b.box(-e * 0.1, v, -0.78, 0.04, 0.9, 1.1, dim(BRONZE, 1.3), 'fblrtd') }) } pane(b, faceTo(0, X - 0.55, pi), -X0 - 0.1, X0 + 0.1, F + O.h, F + BAY, 0, S.ivory); b.quad([-w, F + O.h, X - 0.6], [w, F + O.h, X - 0.6], [w, F + O.h, X + 0.05], [-w, F + O.h, X + 0.05], S.shade) }
  // the hall of the giant: a slice of ring, white and yellow stone
  const { a0, a1, r0, r1, h } = H, gap = asin(X0 / r1), T1 = y + h, sect = (r, v) => (a) => ringAt(r, a, v), n = 6
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const p = lerp(a0, a1, i / n), q = lerp(a0, a1, (i + 1) / n), s = lerp(r0, r1, j / 4), t = lerp(r0, r1, (j + 1) / 4); b.quad(ringAt(t, p, y), ringAt(t, q, y), ringAt(s, q, y), ringAt(s, p, y), b.jit((i + j) % 2 ? TILEW : 0xb9705a, 0.03)); b.quad(ringAt(s, p, T1), ringAt(s, q, T1), ringAt(t, q, T1), ringAt(t, p, T1), b.jit(0xd8b682, 0.03)) }
  const bands = [[0, 0.4, NAVY], [0.4, 2.9, 0xd9a860], [2.9, 3.2, S.ivory], [3.2, h - 0.5, 0xe9d3a6], [h - 0.5, h, S.ivory]]
  for (const [v, w, c] of bands) { strip(b, 7, a0, a1, sect(r0, y + v), sect(r0, y + w), c); for (const [p, q] of [[a0, -gap], [gap, a1]]) strip(b, 3, q, p, sect(r1, y + v), sect(r1, y + w), c); { const p = (r, v) => ringAt(r, a0, y + v); b.quad(p(r1, v), p(r0, v), p(r0, w), p(r1, w), c) } }
  for (let i = 0; i < VAULT; i++) { const [p, v] = arch(i / VAULT, -X0, X0, W.spring, W.rise), [q, w] = arch((i + 1) / VAULT, -X0, X0, W.spring, W.rise), at = (x, v) => ringAt(r1, asin(x / r1), v); b.quad(at(q, y + w), at(p, y + v), at(p, T1), at(q, T1), 0xe9d3a6) } // the wall over the passage's mouth
  // the wall towards the ramp, with its arch
  { const p = (r, v) => ringAt(r, a1, y + v); for (const [v, w, c] of bands) for (const [s, t] of [[r0, Q.r0], [Q.r1, r1]]) b.quad(p(s, v), p(t, v), p(t, w), p(s, w), c); for (let i = 0; i < VAULT; i++) { const [s, v] = arch(i / VAULT, Q.r0, Q.r1, Q.spring, Q.vault), [t, w] = arch((i + 1) / VAULT, Q.r0, Q.r1, Q.spring, Q.vault); b.quad(p(s, v), p(t, w), p(t, h), p(s, h), 0xe9d3a6) } }
  // the giant himself in a niche, and a lamp at his feet
  b.at(0, y, r0 + 0.06, () => { pane(b, faceTo(0, 0.08), -1.35, 1.35, 1.0, 4.6, 0, NAVY); b.at(0, 4.6, 0.08, () => b.lathe([[1.35, 0], [0, 0.02]], 10, NAVY, -pi / 2, pi / 2), 0, 1, pi / 2); for (const e of both) b.box(e * 1.5, 0, 0.16, 0.34, 4.6, 0.32, S.ivory, 'flrt') }); b.at(0, y, 8.45, () => { b.box(0, 0, 0, 1.8, 0.95, 1.3, S.porphyry, 'fblrt'); b.box(0, 0.95, 0, 1.9, 0.12, 1.4, S.ivory, 'fblrtd'); b.at(0, 1.07, 0, () => K.figure(b, 'toga', { stone: S.luna, robe: MARBLE, cloak: S.ivory, spear: false, fine: 2 }), 0, [3.7, 3.7, 3.1]); K.flatLetters(b, faceTo(0, 0.66), 'HADRIANVS', 0, 0.36, 0.24, 1.5, { color: GILT, h: 0.012 }) })
  for (const e of both) { K.lampStand && b.at(e * 1.75, y, 8.3, () => K.lampStand(b, 1.7)); lamp(b, e * 1.75, y + 2.1, 8.7, 4.6, e > 0 ? 0.9 : 0.9) } for (const z of [15.5, 21]) { K.torch(b, -X0, y + 2.75, z, pi / 2, { power: 3.6 }); lamp(b, 0.5, y + 2.6, z, 2.4, 0) }
}
function ramp(b) {
  const { r0, r1, a0, a1, end } = Q, n = 40, N = n + 3, An = range(N + 1).map((i) => (i <= n ? lerp(a0, a1, i / n) : lerp(a1, end, (i - n) / 3))), door = (a) => abs(a - P.a) < 0.19, Y = climb
  const cell = (i, p, q, color, ka = 1, kb = 1) => { const a = An[i], c = An[i + 1]; b.quad(p(a), p(c), q(c), q(a), color, ka, ka, kb, kb) }, R1 = (r, v) => (a) => ringAt(r, a, Y(a) + v)
  for (let i = 0; i < N; i++) {
    const mid = (An[i] + An[i + 1]) / 2, light = SHAFTS.some((s) => abs(mid - s) < 0.07)
    // floor: white mosaic between dark edges
    for (const [s, t, c] of [[r0, r0 + 0.3, NAVY], [r0 + 0.3, r0 + 0.45, TILEW], [r0 + 0.45, r0 + 0.55, NAVY], [r0 + 0.55, r1 - 0.55, TILEW], [r1 - 0.55, r1 - 0.45, NAVY], [r1 - 0.45, r1 - 0.3, TILEW], [r1 - 0.3, r1, NAVY]]) cell(i, R1(t, 0), R1(s, 0), c === TILEW ? b.jit(light ? [1.1, 1.0, 0.8] : TILEW, 0.02) : c)
    // walls: marble to the shoulder, brick above
    for (const [v, w, c] of [[0, 0.3, NAVY], [0.3, 1.75, i % 2 ? 0xe2c79a : 0xd6b688], [1.75, 1.9, YEL], [1.9, Q.spring, BRICK]]) { const d = b.jit(c, 0.03); { const a = An[i], e = An[i + 1]; b.quad(R1(r1, v)(e), R1(r1, v)(a), R1(r1, w)(a), R1(r1, w)(e), d) } if (!door(mid)) cell(i, R1(r0, v), R1(r0, w), d) }
    for (let j = 0; j < VAULT; j++) { const [s, v] = arch(j / VAULT, r0, r1, Q.spring, Q.vault), [t, w] = arch((j + 1) / VAULT, r0, r1, Q.spring, Q.vault), sky = light && j === 3; const go = () => cell(i, R1(s, v), R1(t, w), sky ? 0x4a5a70 : b.jit(i % 4 ? BRICK : 0xe0c8a0, 0.04), 0.9, 0.9); go() }
  }
  { const p = (r, v) => ringAt(r, end, HIGH + v); for (const [v, w, c] of [[0, 0.3, NAVY], [0.3, 1.75, 0xe2c79a], [1.75, 1.9, YEL], [1.9, Q.spring, BRICK]]) b.quad(p(r0, v), p(r1, v), p(r1, w), p(r0, w), c); for (let i = 0; i < VAULT; i++) { const [s, v] = arch(i / VAULT, r0, r1, Q.spring, Q.vault), [t, w] = arch((i + 1) / VAULT, r0, r1, Q.spring, Q.vault); b.quad(p(s, Q.spring), p(t, Q.spring), p(t, w), p(s, v), BRICK) } }
  for (const s of SHAFTS) { const [x, , z] = ringAt(10, s, 0); lamp(b, x, Y(s) + 2.6, z, 3.4, 0) }
  for (const a of [0.72, 1.8, 3.0, 4.2, 5.2]) { const [x, , z] = ringAt(r1 - 0.02, a, 0); K.torch(b, x, Y(a) + 2.15, z, a + pi, { power: 2.7 }) }
}
// Daylight down the four air shafts: a patch on the floor and the light in the air, pieces of their own for the day only.
function sunlight(b) { for (const s of SHAFTS) { const p = (r, e, h) => ringAt(r, s + e * 0.05, climb(s + e * 0.05) + h), h = Q.spring + Q.vault - 0.12; b.quad(p(10.45, -1, 0.05), p(10.45, 1, 0.05), p(9.55, 1, 0.05), p(9.55, -1, 0.05), [0.5, 0.42, 0.3]); b.quad(p(9.7, -1, h), p(9.7, 1, h), p(10.3, 1, h), p(10.3, -1, h), [0.9, 0.88, 0.76]) } }
function shafts(b) { const n = 6, k = (i) => 0.014 * sin((i * pi) / n) ** 1.5; for (const s of SHAFTS) for (let q = 0; q < 3; q++) { const [x, , z] = ringAt(10, s, 0), y = climb(s); b.at(x, y, z, () => { for (let i = 0; i < n; i++) { const p = (i / n - 0.5) * 2, t = ((i + 1) / n - 0.5) * 2; b.quad([p * 0.55, 0.05, 0], [t * 0.55, 0.05, 0], [t * 0.36, 3.95, 0], [p * 0.36, 3.95, 0], [1, 0.95, 0.8], k(i) * 0.4, k(i + 1) * 0.4, k(i + 1), k(i)) } }, s + (q * pi) / 3) } }
function urns(b) { // drawn in its own axes, turned to meet the end of the ramp
  const y = HIGH, w = P.half, { x, z0, z1, spring, rise } = T
  b.at(0, 0, 0, () => {
    slab(b, -w, w, z1, P.z1 - 0.12, y, 0xb9705a); slab(b, -w, w, P.z1 - 0.2, P.z1 + 0.1, y - 0.015, NAVY); for (const e of both) { const g = side(e > 0 ? 'l' : 'r', e * w), [u0, u1] = M.span(e > 0 ? 'l' : 'r', z1, P.z1 + 0.12); K.veneer(b, g, u0, u1, [[y, y + 0.3, NAVY], [y + 0.3, y + 1.9, 0xe2c79a], [y + 1.9, y + P.h, 0xe9d3a6]], { du: 2 }) } b.quad([-w, y + P.h, z1], [w, y + P.h, z1], [w, y + P.h, P.z1 + 0.15], [-w, y + P.h, P.z1 + 0.15], 0xd8b682)
    { const m = faceTo(0, P.z1 + 0.13); for (const e of both) pane(b, m, min(e * w, e * 1.62), max(e * w, e * 1.62), y, y + P.h + 0.2, 0.02, S.ivory); pane(b, m, -w, w, y + P.h, y + 4.6, 0.0, S.ivory) }
    K.paving(b, { x0: -x, x1: x, z0, z1, y, nx: 6, nz: 6, joint: 0.014, bed: NAVY, color: (i, j) => b.jit((i + j) % 2 ? S.porphyry : 0xe8c078, 0.04) })
    const bands = [[0, 0.4, NAVY], [0.4, 1.0, 0xd9a860], [1.0, 1.12, S.ivory], [1.12, 3.05, 'pavonazzetto'], [3.05, 3.25, YEL], [3.25, spring, S.ivory]].map(([a, c, k]) => [y + a, y + c, k]), nb = [-1.15, 1.15, y + 1.0, y + 3.05]
    for (const [s, at, a, c] of [['f', z0, -x, x], ['r', -x, z0, z1], ['l', x, z0, z1], ['b', z1, -x, x]]) { const m = side(s, at), [p, q] = M.span(s, a, c), mid = (p + q) / 2, holes = s === 'b' ? [[-w, w, y - 1, y + P.h]] : [[mid + nb[0], mid + nb[1], nb[2], nb[3]]]; K.veneer(b, m, p, q, bands, { holes, du: 2 })
      if (s === 'b') continue
      // a niche with an urn: his in the middle, the others beside it
      const g = (u, v, h) => m(mid + u, v, h), d = -0.85, f = nb[2], t = nb[3]; b.quad(g(-1.15, f, d), g(1.15, f, d), g(1.15, t, d), g(-1.15, t, d), S.porphyry); b.quad(g(-1.15, f, 0), g(-1.15, f, d), g(-1.15, t, d), g(-1.15, t, 0), S.ivory); b.quad(g(1.15, f, d), g(1.15, f, 0), g(1.15, t, 0), g(1.15, t, d), S.ivory); b.quad(g(-1.15, f, 0), g(1.15, f, 0), g(1.15, f, d), g(-1.15, f, d), EDGE); b.quad(g(-1.15, t, d), g(1.15, t, d), g(1.15, t, 0), g(-1.15, t, 0), S.shade)
      const kinds = s === 'f' ? [[0, 1.35, GILT]] : [[-0.55, 0.9, s === 'r' ? 0xd9c8a0 : S.porphyry], [0.55, 0.9, s === 'r' ? 0x5f8a7a : 0xe8dcc0]]; for (const [u, h, c] of kinds) K.on(b, g, u, f, -0.42, () => { b.lathe([[0.14, 0], [0.17, 0.05], [0.07, 0.13], [0.25, 0.34], [0.3, 0.6], [0.2, 0.78], [0.23, 0.83], [0.14, 0.93], [0, 1.08]], 9, c); for (const e of both) b.limb([e * 0.27, 0.5, 0], [e * 0.36, 0.76, 0], 0.03, 0.03, dim(c, 0.8), 4) }, 0) ; for (const [u, h] of kinds) { const k = h * 0.8; pane(b, g, u - k / 2, u + k / 2, f - 0.4, f - 0.16, 0.05, S.ivory); if (h > 1 || s === 'l' || u < 0) for (const v of [0.24, 0.32]) pane(b, g, u - k * 0.36, u + k * 0.36, f - v - 0.03, f - v + 0.01, 0.06, 0x8a5a3a) } }
    // a barrel over the room, blue with gilt stars
    const n = 9, m = 6; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [p, v] = arch(i / n, -x, x, spring, rise), [q, u] = arch((i + 1) / n, -x, x, spring, rise), a = lerp(z0, z1, j / m), c = lerp(z0, z1, (j + 1) / m); b.quad([p, y + v, a], [q, y + u, a], [q, y + u, c], [p, y + v, c], b.jit(0x35567a, 0.04)); const s = 0.13, X1 = (p + q) / 2, V1 = y + (u + v) / 2 - 0.02, Z1 = (a + c) / 2, dx = ((q - p) / Math.hypot(q - p, u - v)) * s, dy = ((u - v) / Math.hypot(q - p, u - v)) * s; b.both(() => b.quad([X1 - dx, V1 - dy, Z1], [X1, V1, Z1 - s], [X1 + dx, V1 + dy, Z1], [X1, V1, Z1 + s], GILT)) }
    for (const [z, k] of [[z0, 0], [z1, 1]]) for (let i = 0; i < n; i++) { const [p, v] = arch(i / n, -x, x, spring, rise), [q, u] = arch((i + 1) / n, -x, x, spring, rise); k ? b.quad([q, y + spring, z], [p, y + spring, z], [p, y + v, z], [q, y + u, z], S.ivory) : b.quad([p, y + spring, z], [q, y + spring, z], [q, y + u, z], [p, y + v, z], S.ivory) }
    b.at(things.altar[0], y, things.altar[1], () => { b.box(0, 0, 0, 1.3, 0.14, 1.0, S.ivory, 'fblrt'); b.box(0, 0.14, 0, 1.05, 0.7, 0.75, MARBLE, 'fblr'); b.box(0, 0.84, 0, 1.25, 0.13, 0.95, S.ivory, 'fblrtd'); K.swags(b, faceTo(0, 0.38), -0.5, 0.5, 0.35, 0.4, { wide: 1, color: GILT, disc: GILT, h: 0.02 }); b.lit(1.4, () => b.at(0, 0.97, 0, () => b.lathe([[0.16, 0], [0.2, 0.12], [0, 0.42]], 6, [C.ember, C.flame]))) }); for (const k of ['lampA', 'lampB']) b.at(things[k][0], y, things[k][1], () => K.lampStand(b, 1.9))
  }, P.a)
  const c = cos(P.a), s = sin(P.a), go = (u, h, v, p, halo) => lamp(b, u * c + v * s, y + h, -u * s + v * c, p, halo); go(0, 1.6, 0.1, 4.4, 0.8); go(-3.2, 2.3, 3.0, 4, 0.8); go(3.2, 2.3, -2.6, 4, 0.8); go(0, 2.6, 6, 2.4, 0)
}
// The solid masonry round every room: a closed skin a good step behind the walls, so that a lens close to a wall sees stone and never the hollow of the drum.
function mass(b) {
  const g = 0.75, STONE1 = [1.2, 0.72, 0.48], WALL = [1.75, 1.12, 0.7], { a0, a1, r0, r1, h } = H, n = 30, Y = climb, sp = Q.spring + g * 0.6, up = Q.vault + g * 0.5, side2 = (r, v) => (a) => ringAt(r, a, Y(a) + v)
  for (let i = 0; i < n; i++) { // round the ramp
    const p = lerp(Q.a0 + 0.02, Q.end + 0.07, i / n), q = lerp(Q.a0 + 0.02, Q.end + 0.07, (i + 1) / n), cell = (s, t, v, w) => b.quad(side2(s, v)(p), side2(s, v)(q), side2(t, w)(q), side2(t, w)(p), STONE1)
    cell(Q.r1 + g, Q.r1 + g, -0.3, sp); if (abs((p + q) / 2 - P.a) > 0.3) cell(Q.r0 - g, Q.r0 - g, -0.3, sp)
    for (let j = 0; j < 5; j++) { const [s, v] = arch(j / 5, Q.r0 - g, Q.r1 + g, sp, up), [t, w] = arch((j + 1) / 5, Q.r0 - g, Q.r1 + g, sp, up); cell(s, t, v, w) }
    cell(Q.r1 + g, Q.r1, -0.3, -0.02); cell(Q.r0, Q.r0 - g, -0.02, -0.3)
  }
  { const a = Q.end + 0.07, p = (r, v) => ringAt(r, a, HIGH + v); b.quad(p(Q.r0 - g, -0.3), p(Q.r1 + g, -0.3), p(Q.r1 + g, sp + up), p(Q.r0 - g, sp + up), STONE1) }
  const y = F, top = y + h + 0.5, w0 = W.x + g, m = 7, gap = asin(w0 / (r1 + g)), at = (r, a, v) => ringAt(r, a, v), A0 = a0 - 0.07, A1 = a1 + 0.05 // round the hall
  for (let i = 0; i < m; i++) { const p = lerp(A0, A1, i / m), q = lerp(A0, A1, (i + 1) / m); b.quad(at(r0 - g, p, y - 0.1), at(r0 - g, q, y - 0.1), at(r0 - g, q, top), at(r0 - g, p, top), STONE1); b.quad(at(r0 - g, p, top), at(r0 - g, q, top), at(r1 + g, q, top), at(r1 + g, p, top), STONE1); b.quad(at(r1 + g, p, y - 0.1), at(r1 + g, q, y - 0.1), at(r0 - g, q, y - 0.1), at(r0 - g, p, y - 0.1), STONE1); b.quad(at(r1 + g, p, y + 5.9), at(r1 + g, q, y + 5.9), at(r1 + g, q, top), at(r1 + g, p, top), STONE1) }
  for (const [p, q] of [[A0, -gap], [gap, A1]]) for (let i = 0; i < 2; i++) { const s = lerp(p, q, i / 2), t = lerp(p, q, (i + 1) / 2); b.quad(at(r1 + g, s, y - 0.1), at(r1 + g, t, y - 0.1), at(r1 + g, t, y + 5.9), at(r1 + g, s, y + 5.9), STONE1) }
  b.quad(at(r0 - g, A0, y - 0.1), at(r1 + g, A0, y - 0.1), at(r1 + g, A0, top), at(r0 - g, A0, top), STONE1)
  { const p = (r, v) => at(r, A1, v), r2 = Q.r0 - g, r3 = Q.r1 + g; b.quad(p(r2, y + sp + up - 0.1), p(r3, y + sp + up - 0.1), p(r3, top), p(r2, top), STONE1); b.quad(p(r3 - 0.02, y - 0.1), p(r1 + g, y - 0.1), p(r1 + g, top), p(r3 - 0.02, top), STONE1); b.quad(p(r0 - g, y - 0.1), p(r2 + 0.02, y - 0.1), p(r2 + 0.02, top), p(r0 - g, top), STONE1); for (const [s, t] of [[r2, Q.r0 + 0.5], [Q.r1 - 0.5, r3]]) b.quad(p(s, y + sp), p(t, y + sp), p(t, y + sp + up), p(s, y + sp + up), STONE1) }
  const box = (x0, x1, z0, z1, lo, hi, open = '', c = WALL) => { slab(b, x0, x1, z0, z1, lo, STONE1); const q = { l: [[x0, lo, z0], [x0, lo, z1], [x0, hi, z1], [x0, hi, z0]], r: [[x1, lo, z1], [x1, lo, z0], [x1, hi, z0], [x1, hi, z1]], b: [[x0, lo, z0], [x1, lo, z0], [x1, hi, z0], [x0, hi, z0]], f: [[x1, lo, z1], [x0, lo, z1], [x0, hi, z1], [x1, hi, z1]], t: [[x0, hi, z0], [x1, hi, z0], [x1, hi, z1], [x0, hi, z1]] }; for (const k in q) if (!open.includes(k)) b.quad(...q[k], c) }
  box(-w0, w0, 12.95, 25.75, y - 0.1, 6.45, 'fb') // round the passage: the base's own wall closes it in front
  for (const e of both) b.quad([e * w0, y - 0.1, 25.75], [e * O.w / 2, y - 0.1, 25.75], [e * O.w / 2, 6.45, 25.75], [e * w0, 6.45, 25.75], STONE1); b.quad([-O.w / 2, y + O.h + 0.02, 25.76], [O.w / 2, y + O.h + 0.02, 25.76], [O.w / 2, 6.45, 25.76], [-O.w / 2, 6.45, 25.76], STONE1)
  b.at(0, 0, 0, () => { const x = T.x + 1, w = P.half + g, lo = HIGH - 0.1, hi = HIGH + T.spring + T.rise + 0.6; box(-x, x, T.z0 - 1, T.z1 + g, lo, hi, 'f'); for (const e of both) b.quad([e * w, lo, T.z1 + g], [e * x, lo, T.z1 + g], [e * x, hi, T.z1 + g], [e * w, hi, T.z1 + g], STONE1); b.quad([-w, HIGH + P.h + g, T.z1 + g], [w, HIGH + P.h + g, T.z1 + g], [w, hi, T.z1 + g], [-w, hi, T.z1 + g], STONE1); box(-w, w, T.z1 + g, P.z1 - g + 0.05, lo, HIGH + P.h + g, 'fb'); slab(b, -w - 0.3, w + 0.3, P.z1 - g, P.z1 + 0.3, lo, STONE1) }, P.a)
}
function shut(b) { // the bronze door, closed
  const w = O.w / 2, m = faceTo(0, X - 0.3); if (!b.level) return pane(b, m, -w, w, F, F + O.h, 0, BRONZE)
  for (const e of both) { const [p, q] = [min(e * 0.02, e * w), max(e * 0.02, e * w)]; pane(b, m, p, q, F, F + O.h, 0, BRONZE); for (const v of [0.25, 1.55, 2.85]) { pane(b, m, p + 0.18, q - 0.18, F + v, F + v + 1.05, 0.04, dim(BRONZE, 1.35)); on(b, m, (p + q) / 2, F + v + 0.52, 0.05, () => b.at(0, 0, 0, () => b.lathe([[0.2, 0], [0, 0.1]], 8, GILT), 0, 1, pi / 2)) } const g = side(e > 0 ? 'l' : 'r', e * w), [u0, u1] = M.span(e > 0 ? 'l' : 'r', X - 0.32, X + 0.05); pane(b, g, u0, u1, F, F + O.h, 0, EDGE) } b.quad([-w, F + O.h, X - 0.32], [w, F + O.h, X - 0.32], [w, F + O.h, X + 0.05], [-w, F + O.h, X + 0.05], S.shade)
}
const ground = (b) => { slab(b, -90, 90, 29, 60, -0.02, 0xcfb488); slab(b, -90, 90, 60, 130, -0.4, 0x4a94a0); slab(b, -90, 90, -90, 29, -0.03, 0xb7ac6c) }

const near = ['near'], two = ['near', 'far']
export default {
  id: 'hadrian', kind: 'landmark', name: 'Mausoleum of Hadrian', sub: 'An emperor’s tomb across the Tiber, finished AD 139',
  notes: [
    { kind: 'known', text: 'This tomb wasn’t there in 49 BC. Hadrian began it for himself, and it was dedicated in AD 139, nearly two centuries later. Today it is Castel Sant’Angelo.' },
    { kind: 'known', text: 'A square base about 84 metres wide carries a drum 64 metres across. Ours is two thirds of that. The total height isn’t known.' },
    { kind: 'known', text: 'Hadrian and Sabina lie here. Caracalla, in 217, was the last emperor buried here; his mother Julia Domna and brother Geta were moved here later.' },
    { kind: 'known', text: 'In AD 537 the Goths attacked. The defenders threw marble statues of men and horses down on them. How the statues stood isn’t known. We put them on the corners.' },
    { kind: 'likely', text: 'Four gilded peacocks stood on the pillars at the gate. Two that are thought to be from here are now in the Vatican’s Braccio Nuovo.' },
    { kind: 'known', text: 'Behind the door a winding ramp climbs a full turn to the tomb room. It survives, air shafts and all. Ours is shorter and steeper, with the tomb room beside the hall, not above it.' },
    { kind: 'likely', text: 'A garden grew on top, and a giant statue of Hadrian stood in the hall. The mound and the cypresses follow the tomb of Augustus.' },
    { kind: 'guessed', text: 'The chariot on top. One late writer describes it. Whether it was there, and whether Hadrian drove it as the Sun, is disputed. So is what stood under it.' },
    { kind: 'guessed', text: 'Colours, the statues round the drum and the urns. The words over the door are shortened: the real ones also name Antoninus, who gave the tomb. In 139 most tablets were still blank.' },
  ],
  pieces: { tomb: { w: 56, d: 56, draw: tomb, versions: two, reach: 9 }, fence: { w: 56, d: 56, draw: fence, versions: two }, shut: { w: 4, d: 2, draw: shut, versions: two }, rooms: { w: 12, d: 20, draw: rooms, versions: near, reach: 6 }, ramp: { w: 24, d: 24, draw: ramp, versions: near, reach: 6 }, urns: { w: 10, d: 14, draw: urns, versions: near, reach: 6 }, mass: { w: 28, d: 40, draw: mass, versions: near, strength: 0.25 }, sunlight: { w: 20, d: 20, draw: sunlight, versions: near, strength: 0.001 }, shafts: { w: 20, d: 20, draw: shafts, versions: near, strength: 0.001 }, ground: { w: 180, d: 220, draw: ground, versions: near, ground: 0 } },
}
