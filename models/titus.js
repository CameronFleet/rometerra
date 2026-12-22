// The Arch of Titus on the Sacred Way, as Domitian's Rome saw it soon after AD 81: `outside` (the arch, its vault and the bronze chariot), `panels` (the two great reliefs in the passage, a piece of their own for finer shading),
// `road` (paving for the explorer only; the city has its own). All measures come from D in gallery/plan/titus.js.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, on, pane, skin, around, lid } from '../kit/forum.js'
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import { D } from '../gallery/plan/titus.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min } = Math, range = (n) => Array.from({ length: n }, (_, i) => i)
const SKY = 0x4c8dab, MARBLE = [1.1, 1.03, 0.8], PALE = S.luna, TRIM = S.ivory, WARM = S.shade, FLESH = 0xe0a884, LEAF = 0x6f8a3c, GOLD = [1.1, 0.68, 0.16]
const both = (fn) => { for (const e of [1, -1]) fn(faceTo(0, 0, e > 0 ? 0 : pi), e) } // the two fronts: h is the distance from the arch's middle

// ---------------------------------------------------------------------------------------------- columns
// Composite capital on a shaft top of radius r, h tall: two rows of acanthus, a ring of eggs, four big corner scrolls, a hollowed slab.
function composite(b, r, h, c, hid) {
  const go = (a, q, fn) => { if (!hid(a, q)) fn() }
  for (let i = 0; i < 8; i++) go(((i + 0.5) * tau) / 8, r, () => b.lathe([[r * 0.98, 0, 0.45], [r * 1.08, h * 0.6, 0.65]], 1, c, (i * tau) / 8, ((i + 1) * tau) / 8))
  for (const [off, hi, w, lean] of [[0, 0.32, 0.38, 0.2], [0.5, 0.56, 0.34, 0.26]]) for (let i = 0; i < 8; i++) go(((i + off) * tau) / 8, r * 1.1, () => b.at(0, 0, 0, () => {
    const W = r * w, z = r * (off ? 1.12 : 1.1), y = h * hi, q = z + r * lean, low = off ? h * 0.24 : 0.01
    b.quad([-W, low, z], [W, low, z], [W * 0.9, y, q], [-W * 0.9, y, q], c, 0.6, 0.6, 1, 1); b.quad([-W * 0.9, y, q], [W * 0.9, y, q], [W * 0.4, y - h * 0.07, q + r * 0.24], [-W * 0.4, y - h * 0.07, q + r * 0.24], c, 1.05, 1.05, 0.85, 0.85)
  }, ((i + off) * tau) / 8))
  for (let i = 0; i < 12; i++) go(((i + 0.5) * tau) / 12, r * 1.2, () => b.lathe([[r * 1.12, h * 0.6, 0.7], [r * 1.36, h * 0.72], [r * 1.2, h * 0.79, 0.8]], 1, i % 2 ? c : dim(c, 0.6), (i * tau) / 12, ((i + 1) * tau) / 12))
  const R = h * 0.17, z = r * 1.62, y = h * 0.71, t = r * 0.17, N = 9
  for (let i = 0; i < 4; i++) go(pi / 4 + (i * pi) / 2, r * 1.6, () => b.at(0, 0, 0, () => { // scrolls on the diagonals, seen from both cheeks
    for (const s of [-1, 1]) for (let k = 0; k < N; k++) { const p = (j, q, o = 1) => [s * t * o, y + sin((j * tau) / N) * R * q, z + cos((j * tau) / N) * R * q], w = (j) => 0.72 - 0.16 * (j / N), face = (A, B, J, I, col) => b.quad(...(s < 0 ? [A, B, J, I] : [B, A, I, J]), col), o = [s * t * 1.35, y, z]; face(p(k, 1), p(k + 1, 1), p(k + 1, w(k + 1)), p(k, w(k)), c); face(p(k, w(k)), p(k + 1, w(k + 1)), p(k + 1, 0.34, 0.8), p(k, 0.34, 0.8), dim(c, 0.5)); b.tri(...(s < 0 ? [p(k, 0.34, 0.8), p(k + 1, 0.34, 0.8), o] : [p(k + 1, 0.34, 0.8), p(k, 0.34, 0.8), o]), c) }
    for (let k = 0; k < N; k++) { const p = (s, j) => [s * t, y + sin((j * tau) / N) * R, z + cos((j * tau) / N) * R]; b.quad(p(-1, k + 1), p(-1, k), p(1, k), p(1, k + 1), dim(c, 0.92)) }
  }, pi / 4 + (i * pi) / 2))
  const e = r * 2.02, P = range(12).map((i) => { const q = Math.floor(i / 3), a = pi / 4 + (q * pi) / 2, j = i % 3; return j === 2 ? [sin(a + pi / 4) * r * 1.34, cos(a + pi / 4) * r * 1.34] : [sin(a + (j ? 0.09 : -0.09)) * e, cos(a + (j ? 0.09 : -0.09)) * e] })
  for (let i = 0; i < 12; i++) { const [a, d] = [P[i], P[(i + 1) % 12]]; go(Math.atan2(a[0] + d[0], a[1] + d[1]), r * 1.4, () => { b.quad([a[0] * 0.95, h * 0.87, a[1] * 0.95], [d[0] * 0.95, h * 0.87, d[1] * 0.95], [d[0], h, d[1]], [a[0], h, a[1]], c); b.tri([0, h * 0.87, 0], [d[0] * 0.95, h * 0.87, d[1] * 0.95], [a[0] * 0.95, h * 0.87, a[1] * 0.95], dim(c, 0.7)) }) }
  for (let i = 0; i < 4; i++) go((i * pi) / 2, r * 1.3, () => b.at(0, h * 0.93, 0, () => b.at(0, 0, r * 1.33, () => b.quad([r * 0.24, 0, 0.03], [0, h * 0.09, 0.03], [-r * 0.24, 0, 0.03], [0, -h * 0.09, 0.03], WARM)), (i * pi) / 2))
}
function column(b, x, z) {
  const L = b.level, r = D.colR, y0 = D.podium, base = 0.4, foot = D.block - y0, H = D.order - D.block, cap = 0.8, t = r * 0.87, top = H - cap, hid = (a, q) => abs(x + sin(a) * q) < D.wallX - 0.02 && abs(z + cos(a) * q) < D.wallZ - 0.02
  b.at(x, y0, z, () => {
    if (!L) { b.lathe([[0.42, 0], [r, foot + 0.4], [t, foot + top], [t * 1.8, foot + H]], 3, [TRIM, PALE, TRIM], 0, 1.5 * pi, (x > 0 ? 0 : -pi / 2) + (z > 0 ? -pi / 4 : (x > 0 ? 1 : -1) * pi / 4)); return }
    b.box(0, 0, 0, 0.82, foot, 0.82, TRIM)
    if (L === 1) { b.at(0, foot, 0, () => { b.lathe([[r * 1.3, 0], [r, base], [t, top], [t * 1.1, top + cap * 0.55, 0.75], [t * 1.85, H]], 6, [TRIM, PALE, WARM, TRIM]) }); return }
    b.at(0, foot, 0, () => {
      b.box(0, 0, 0, 0.82, 0.11, 0.82, PALE); b.lathe([[r * 1.3, 0.11, 0.8], [r * 1.28, 0.21], [r * 1.1, 0.25, 0.55], [r * 1.17, 0.33]], 10, PALE); b.lathe([[r * 1.17, 0.33], [r, base + 0.1, 0.85]], 10, PALE)
      // 24 flutes, drawn as grooves with flat ends
      const N = 24, G = (i, q, y, k) => { const a = (i * tau) / N; return [sin(a) * q * k, y, cos(a) * q * k] }, a0 = base + 0.06, a1 = top - 0.1, tone = b.jit(PALE, 0.03)
      b.lathe([[t, a1], [t * 1.1, top]], 10, tone)
      for (let i = 0; i < N; i++) { if (hid(((i + 0.5) * tau) / N, r)) continue; const k = (j) => (j % 2 ? 0.88 : 1), s = (j) => (j % 2 ? 0.58 : 1); b.quad(G(i, r, a0, k(i)), G(i + 1, r, a0, k(i + 1)), G(i + 1, t, a1, k(i + 1)), G(i, t, a1, k(i)), tone, s(i), s(i + 1), s(i + 1), s(i)) }
      b.at(0, top, 0, () => composite(b, t, cap, PALE, hid))
    })
  })
}

// ---------------------------------------------------------------------------------------------- the arch
const BEAM = K.steppedPlan({ X: D.cols[1] + 0.29, Z: D.colZ + 0.29, x: D.wallX + 0.03, z: D.wallZ + 0.03, corner: 0.58, mid: 3.74 })
const ATTIC = K.steppedPlan({ X: 6.3, Z: 1.96, x: 6.16, z: 1.76, corner: 0.92, side: 0.8, mid: 3.76 })
const FAR = (plan) => plan.filter((_, i) => ![11, 12].includes(i % 14)) // from far away: the steps of the fronts only
const pier = (s, z = D.Z) => { const p = [[D.half, z], [D.X, z], [D.X, -z], [D.half, -z]]; return s > 0 ? p : p.map(([x, q]) => [-x, -q]) } // from the passage's front corner round the outside to its back corner (for the left pier: back to front)
function podiums(b) {
  const L = b.level, plinth = [[D.out, 0], [D.out, D.plinth - 0.06], [D.out - 0.05, D.plinth, 0.9], [0, D.plinth]], bed = D.podium
  for (const s of [-1, 1]) {
    const p = pier(s), mx = s * (D.half + D.X) / 2, w = D.X - D.half
    if (!L) { b.box(mx, 0, 0, w + 0.3, D.plinth, D.depth + 0.4, TRIM, 'fblrt'); b.box(mx, D.plinth, 0, w, bed - D.plinth, D.depth, MARBLE, 'fblrt'); continue }
    // the plinth goes right round, a little less far into the road
    const q = [[D.half - D.inside + D.out, D.Z], [D.X, D.Z], [D.X, -D.Z], [D.half - D.inside + D.out, -D.Z]].map(([x, z]) => (s > 0 ? [x, z] : [-x, -z]))
    around(b, q, L === 2 ? plinth : [[D.out, 0], [D.out, D.plinth], [0, D.plinth]], WARM)
    skin(b, faceTo(s * D.half, 0, -s * pi / 2), -D.Z, D.Z, D.plinth, D.podium, MARBLE, { du: L === 2 ? 1.2 : 9, dv: L === 2 ? 1.07 : 9, vary: 0.02 }) // the jamb inside
    if (L === 2) around(b, p, [[0.14, D.plinth], [0.14, D.plinth + 0.1], [0.05, D.plinth + 0.2, 0.75], [0.08, D.plinth + 0.26], [0, D.plinth + 0.32, 0.8]], TRIM, { open: true })
    around(b, p, L === 2 ? [[0, bed - 0.38, 0.7], [0.06, bed - 0.32], [0.08, bed - 0.22, 0.75], [0.24, bed - 0.12], [0.24, bed - 0.02], [0.2, bed]] : [[0, bed - 0.34, 0.7], [0.22, bed - 0.12], [0.22, bed]], TRIM, { open: true })
    // three faces in big slabs
    for (const [yaw, at, l] of [[0, [mx, D.Z], w], [pi, [mx, -D.Z], w], [s * pi / 2, [s * D.X, 0], D.depth]]) K.ashlar(b, faceTo(at[0], at[1], yaw), -l / 2, l / 2, D.plinth, bed, MARBLE, { course: 1.07, block: 1.9, vary: 0.04 })
    const f0 = min(s * D.half, s * (D.wallX - 0.1)), f1 = max(s * D.half, s * (D.wallX - 0.1)); for (const e of [-1, 1]) { const z0 = e * (D.wallZ - 0.1), z1 = e * (D.Z + 0.2); K.slab(b, f0, f1, min(z0, z1), max(z0, z1), bed, TRIM) }
    const xo = s * (D.X + 0.2), xi = s * (D.wallX - 0.1); b.quad([min(xo, xi), bed, D.Z + 0.2], [max(xo, xi), bed, D.Z + 0.2], [max(xo, xi), bed, -D.Z - 0.2], [min(xo, xi), bed, -D.Z - 0.2], TRIM)
  }
}
function walls(b) {
  const L = b.level, R = D.r + D.ring, y0 = D.podium
  both((m, front) => {
    for (const s of [-1, 1]) {
      const a = s > 0 ? R : -D.wallX, c = s > 0 ? D.wallX : -R, mid = (s * (D.cols[0] + D.cols[1])) / 2, win = [mid - 0.36, mid + 0.36, 3.72, 5.18]
      K.ashlar(b, (u, v, h) => m(u, v, h + D.wallZ), a, c, y0, D.order, MARBLE, { holes: [win], course: 1.1, block: 1.9, vary: 0.045 })
      if (!L) { pane(b, m, win[0], win[1], win[2], win[3], D.wallZ + 0.02, dim(MARBLE, 0.6)); continue }
      // the blind window, its frame and cornice, and the plain tablet over it
      const w = (u, v, h) => m(u, v, h + D.wallZ)
      K.niche(b, w, mid, win[2], 0.72, 1.46, 0.16, { back: dim(MARBLE, 0.8), side: TRIM, frame: PALE, t: 0.15 })
      const slab = (u0, u1, v0, v1, h, c) => { pane(b, w, u0, u1, v0, v1, h, c); if (L === 2) { b.quad(w(u0, v1, h), w(u1, v1, h), w(u1, v1, 0), w(u0, v1, 0), c); b.quad(w(u0, v0, 0), w(u1, v0, 0), w(u1, v0, h), w(u0, v0, h), dim(c, 0.6)); b.quad(w(u0, v0, 0), w(u0, v0, h), w(u0, v1, h), w(u0, v1, 0), dim(c, 0.85)); b.quad(w(u1, v0, h), w(u1, v0, 0), w(u1, v1, 0), w(u1, v1, h), dim(c, 0.85)) } }
      slab(mid - 0.66, mid + 0.66, 5.4, 5.52, 0.24, PALE)
      slab(mid - 1.02, mid + 1.02, 5.62, 6.42, 0.07, PALE); if (L === 2) pane(b, w, mid - 0.9, mid + 0.9, 5.74, 6.3, 0.095, MARBLE)
      if (L === 2) { slab(a, c, 8.42, 8.5, 0.05, TRIM); slab(a, c, y0, D.block - 0.04, 0.09, TRIM) }
    }
    // over the arch: painted ground for the Victories
    const n = L === 2 ? 11 : L ? 8 : 5, r = R - 0.03, E = R + 0.04, P = (i) => -E + (2 * E * i) / n, G = D.wallZ - (L === 2 ? 0.015 : 0), Y = (u) => (abs(u) >= r ? D.spring : D.spring + sqrt(r * r - u * u))
    for (let i = 0; i < n; i++) b.quad(m(P(i), Y(P(i)), G), m(P(i + 1), Y(P(i + 1)), G), m(P(i + 1), D.order, G), m(P(i), D.order, G), SKY)
    if (!L) { for (const s of [-1, 1]) pane(b, m, s > 0 ? D.half : -R, s > 0 ? R : -D.half, y0, D.spring, D.wallZ + 0.01, PALE); ring(b, m, 6); return }
    // jambs and the arch's own ring, stepped like a beam
    for (const s of [-1, 1]) pane(b, m, s > 0 ? D.half : -R, s > 0 ? R : -D.half, y0, D.spring, D.face, PALE), b.quad(...((q) => (s > 0 ? q : q.reverse()))([m(s * R, y0, D.face), m(s * R, y0, D.wallZ), m(s * R, D.spring, D.wallZ), m(s * R, D.spring, D.face)]), dim(PALE, 0.9))
    ring(b, m, L === 2 ? 17 : 10)
  })
  // the ends of the arch, between the corner columns
  for (const s of [-1, 1]) {
    const m = faceTo(s * D.wallX, 0, (s * pi) / 2)
    K.ashlar(b, m, -D.wallZ, D.wallZ, y0, D.order, MARBLE, { course: 1.1, block: 1.9, vary: 0.045 })
    if (L) { K.framed(b, m, -0.98, 0.98, 5.62, 6.42, PALE, MARBLE, { t: 0.12, h: 0.06 }); if (L === 2) for (const [v0, v1, h] of [[y0, D.block - 0.04, 0.09], [8.42, 8.5, 0.05]]) { pane(b, m, -1.6, 1.6, v0, v1, h, TRIM); b.quad(m(-1.6, v1, h), m(1.6, v1, h), m(1.6, v1, 0), m(-1.6, v1, 0), TRIM); b.quad(m(-1.6, v0, 0), m(1.6, v0, 0), m(1.6, v0, h), m(-1.6, v0, h), dim(TRIM, 0.6)) } }
  }
}
function ring(b, m, n) {
  const L = b.level, Q = (a, q, h) => m(-cos(a) * q, D.spring + sin(a) * q, h), F = D.face, W = D.wallZ
  const steps = L === 2 ? [[D.r, F - 0.05, MARBLE], [D.r + 0.12, F - 0.02, PALE], [D.r + 0.25, F + 0.02, TRIM], [D.r + D.ring, F + 0.02, null]] : [[D.r, F, PALE], [D.r + D.ring, F, null]]
  for (let i = 0; i < n; i++) {
    const a = (pi * i) / n, c = (pi * (i + 1)) / n
    for (let k = 0; k < steps.length - 1; k++) { const [q, h, col] = steps[k], p = steps[k + 1][0]; b.quad(Q(a, q, h), Q(c, q, h), Q(c, p, h), Q(a, p, h), col); if (k) b.quad(Q(a, q, steps[k - 1][1]), Q(c, q, steps[k - 1][1]), Q(c, q, h), Q(a, q, h), dim(col, 0.6)) }
    const [q, h] = steps.at(-1); if (L) b.quad(Q(a, q, h), Q(c, q, h), Q(c, q, W), Q(a, q, W), dim(TRIM, 0.95))
  }
}
function passage(b) {
  const L = b.level, p = D.panel, F = D.face
  for (const s of [-1, 1]) {
    const m = faceTo(s * D.half, 0, -s * pi / 2)
    skin(b, m, -F, F, D.podium, D.spring, MARBLE, { holes: [[-p.z, p.z, p.y0, p.y1]], du: L === 2 ? 1.2 : 9, dv: 9, vary: 0.02 })
    if (L === 2) for (const e of [-1, 1]) { const q = (u, v, h) => m(e * 1.93 - v, D.podium + 0.04 + u, h); pane(b, q, 0, 2.42, -0.12, 0.12, 0.025, dim(SKY, 0.8)); pane(b, q, 0, 2.42, -0.014, 0.014, 0.05, PALE); for (let i = 0; i < 9; i++) { const y = 0.04 + i * 0.265; for (const w of [-1, 1]) { const f = [q(y, 0, 0.05), q(y + 0.1, w * 0.1, 0.05), q(y + 0.23, w * 0.105, 0.03), q(y + 0.12, 0, 0.07)]; b.quad(...(w < 0 ? f : f.reverse()), i % 2 ? PALE : WARM) } } }
    // the moulding the vault springs from, turning the corners onto the fronts
    const R = D.half + D.ring, line = (s > 0 ? [[R, -F], [D.half, -F], [D.half, F], [R, F]] : [[-R, F], [-D.half, F], [-D.half, -F], [-R, -F]])
    around(b, line, L === 2 ? [[0, D.impost, 0.7], [0.05, D.impost + 0.03], [0.05, D.impost + 0.1], [0.1, D.impost + 0.14, 0.75], [0.12, D.impost + 0.22], [0.2, D.impost + 0.26], [0.2, D.impost + 0.35], [0, D.impost + 0.38]] : [[0, D.impost, 0.7], [0.18, D.impost + 0.24], [0.18, D.impost + 0.35], [0, D.impost + 0.38]], L === 2 ? [TRIM, PALE, TRIM, PALE, TRIM, PALE, TRIM] : TRIM, { open: true })
  }
  // the vault: seven rows of coffers along the road, seventeen round, an ornamented band at each mouth, and the picture at the crown
  const z = 1.76, U = pi * D.r, u = U / 17, v = (2 * z) / 7, keep = (a, c) => !(abs(a) < u * 1.5 && abs(c) < v * 1.5)
  K.vault(b, D.r, D.spring, -z, z, { nu: 17, nv: 7, deep: 0.13, rim: 0.055, keep, boss: null, stone: PALE, back: 0x2f6480 })
  const m = K.barrel(D.r, D.spring), n = L === 2 ? 17 : L ? 10 : 6
  for (const e of [-1, 1]) for (let i = 0; i < n; i++) { const a = -U / 2 + (U * i) / n, c = a + U / n, lo = e > 0 ? z : -F, hi = e > 0 ? F - (L === 2 ? 0.05 : 0) : -z; pane(b, m, a, c, e > 0 ? lo : -F + (L === 2 ? 0.05 : 0), hi, 0, TRIM); if (L === 2 && i % 2 === 0) { const q = (a + c) / 2, w = (lo + hi) / 2; b.quad(m(q + 0.17, w, 0.03), m(q, w + 0.09, 0.03), m(q - 0.17, w, 0.03), m(q, w - 0.09, 0.03), i % 4 ? S.gilt : 0x3d6b56) } }
  if (L === 2) for (let i = 0; i < 17; i++) for (let j = 0; j < 7; j++) { const a = -U / 2 + (i + 0.5) * u, c = -z + (j + 0.5) * v, q = (k) => { const g = k % 2 ? 0.075 : 0.135, e = (k * pi) / 6; return m(a + cos(e) * g, c + sin(e) * g, -0.105) }; if (keep(a, c)) for (let k = 0; k < 12; k++) b.tri(q(k), m(a, c, -0.045), q(k + 1), S.gilt, k % 2 ? 0.6 : 1, 0.9, k % 2 ? 1 : 0.6) } // rosettes
  if (L) apotheosis(b, m, u * 1.5, v * 1.5)
}
// Titus carried up to heaven by an eagle: seen from below, the picture stands upright for somebody coming from the Colosseum who looks up.
function apotheosis(b, m, U, V) {
  const L = b.level, deep = 0.1
  for (let i = 0; i < 3; i++) { const a = -U + (2 * U * i) / 3, c = a + (2 * U) / 3; pane(b, m, max(a, -U + 0.1), min(c, U - 0.1), -V + 0.1, V - 0.1, -deep, SKY); for (const e of [-1, 1]) { const w = e > 0 ? [V - 0.1, V] : [-V, -V + 0.1]; pane(b, m, a, c, w[0], w[1], 0.03, S.gilt); const y = e > 0 ? V - 0.1 : -V + 0.1, g = [m(a, y, 0.03), m(c, y, 0.03), m(c, y, -deep), m(a, y, -deep)]; b.quad(...(e > 0 ? g.reverse() : g), TRIM) } }
  for (const e of [-1, 1]) { const w = e > 0 ? [U - 0.1, U] : [-U, -U + 0.1]; pane(b, m, w[0], w[1], -V, V, 0.03, S.gilt); const x = e > 0 ? U - 0.1 : -U + 0.1, g = [m(x, -V, 0.03), m(x, V, 0.03), m(x, V, -deep), m(x, -V, -deep)]; b.quad(...(e > 0 ? g : g.reverse()), TRIM) }
  // from here on: x to the right, y up in the picture, z down towards the viewer
  b.at(0, D.spring + D.r + deep, 0, () => {
    const dark = 0x7a4a26, tawny = 0xd09a4e, brown = 0xa8702f
    // wings: a strong upper edge, long feathers hanging from it right to the frame
    for (const e of [-1, 1]) b.at(0, 0, 0, () => {
      const bone = [[0.08, 0.02], [0.3, 0.27], [0.5, 0.33], [0.62, 0.2]], N = L === 2 ? 8 : 4, on = (t) => { const k = min(2, Math.floor(t * 3)), f = t * 3 - k; return [bone[k][0] + (bone[k + 1][0] - bone[k][0]) * f, bone[k][1] + (bone[k + 1][1] - bone[k][1]) * f] }
      for (let i = 0; i < N; i++) { const a = on(i / N), c = on((i + 1) / N), f = (i + 0.5) / N, tip = [0.2 + 0.43 * f, -0.4 + 0.36 * f ** 1.6], H = (x) => 0.03 + 0.012 * (i % 2) + x * x * 0.24, p = (x, y) => [x, y, H(x)]; b.quad(p(a[0], a[1]), p(tip[0] - 0.045, tip[1] + 0.03), p(tip[0] + 0.035, tip[1]), p(c[0], c[1]), i % 2 ? tawny : brown, 1, 0.8, 0.8, 1) }
      K.swell(b, bone.map(([x, y], i) => [x, y, 0.06 - i * 0.01, 0.1 - i * 0.015 + x * x * 0.24]), dark, { n: 3 })
    }, 0, [e * 1.15, 1, 1]) // the vault curves towards the viewer, so the tips stand further out
    // Titus above, only head, shoulders and mantle; then the bird in front of him
    K.swell(b, [[0, 0.12, 0.17, 0.09], [0, 0.29, 0.18, 0.11], [0, 0.37, 0.05, 0.09]], S.ivory, { n: 6, folds: 0.78 })
    K.reliefHead(b, 0, 0.47, 0.085, 0.15, { skin: FLESH, on: 'wreath', hair: 0x5a3420 })
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.26, w = 0.05; b.quad([sin(a) * 0.1 - w * 0.5, -0.34, 0.05], [sin(a) * 0.62 - w, -0.34 - cos(a) * 0.27, 0.03], [sin(a) * 0.62 + w, -0.34 - cos(a) * 0.27, 0.03], [sin(a) * 0.1 + w * 0.5, -0.34, 0.05], i % 2 ? tawny : dark) }
    K.swell(b, [[0, -0.42, 0.06, 0.09], [0, -0.24, 0.15, 0.19], [0, -0.02, 0.14, 0.2], [0.0, 0.08, 0.075, 0.19]], brown, { n: 6, folds: 0.84 })
    if (L === 2) for (const e of [-1, 1]) b.box(e * 0.07, -0.43, 0.12, 0.05, 0.09, 0.05, S.gilt, 'flrd')
    K.swell(b, [[0, 0.04, 0.08, 0.2], [-0.015, 0.13, 0.095, 0.23], [-0.03, 0.2, 0.06, 0.2]], dark, { n: 5 })
    K.swell(b, [[-0.08, 0.145, 0.045, 0.22], [-0.17, 0.15, 0.04, 0.2], [-0.205, 0.105, 0.022, 0.19], [-0.2, 0.06, 0.004, 0.18]], S.gilt, { n: 3 })
    b.quad([-0.075, 0.15, 0.215], [-0.04, 0.15, 0.232], [-0.04, 0.178, 0.225], [-0.075, 0.178, 0.208], 0xfff1ce)
  }, 0, 1, pi / 2)
}
function keystone(b, m, front) { // a scrolled bracket with a figure on it: Roma or Virtus towards the Colosseum, the Genius of the Roman people towards the Forum
  const L = b.level, y0 = D.spring + D.r - 0.06, y1 = D.order, w0 = 0.33, w1 = 0.5, z0 = D.wallZ, P = [[y0, D.face + 0.16], [y0 + 0.1, D.face + 0.3], [y0 + 0.24, D.face + 0.3], [y0 + 0.245, D.face + 0.13], [y1 - 0.3, D.face + 0.13], [y1, D.face + 0.13]]
  const W = (y) => w0 + ((w1 - w0) * (y - y0)) / (y1 - y0)
  for (let i = 0; i < P.length - 1; i++) { const [y, h] = P[i], [Y, H] = P[i + 1], a = W(y), c = W(Y); b.quad(m(-a, y, h), m(a, y, h), m(c, Y, H), m(-c, Y, H), i === 3 ? S.gilt : TRIM, 1, 1, 1, 1); if (L === 2 && i === 3) b.quad(m(-a + 0.12, y, h + 0.02), m(a - 0.12, y, h + 0.02), m(c - 0.12, Y, H + 0.02), m(-c + 0.12, Y, H + 0.02), 0x8e3a2c); if (L) b.quad(m(a, y, h), m(a, y, z0), m(c, Y, z0), m(c, Y, H), dim(TRIM, 0.85)), b.quad(m(-a, y, z0), m(-a, y, h), m(-c, Y, H), m(-c, Y, z0), dim(TRIM, 0.85)) }
  b.quad(m(-w0, y0, z0), m(w0, y0, z0), m(w0, y0, P[0][1]), m(-w0, y0, P[0][1]), dim(TRIM, 0.6))
  if (!L) return
  if (L === 1) return on(b, m, 0, y0 + 0.24, D.face + 0.22, () => b.lathe([[0.12, 0], [0.13, 0.6], [0.07, 0.66], [0, 0.82]], 5, [front > 0 ? C.red : 0x3f7f86, PALE, PALE]))
  on(b, m, 0, y0 + 0.24, D.face + 0.22, () => b.at(0, 0, 0, () => {
    if (front > 0) { // a woman in a short belted dress, boots and a crested helmet, spear in hand
      K.figure(b, 'general', { stone: FLESH, robe: PALE, cloak: PALE, metal: PALE, leather: 0x7a4326, spear: false, fine: 1.5 }); if (L < 2) return
      b.at(0, 0, 0, () => b.lathe([[0.132, 0.505], [0.134, 0.55]], 12, C.red), 0, [1, 1, 0.76]); for (const e of [-1, 1]) { b.limb([e * 0.085, 0.02, e * 0.04], [e * 0.08, 0.17, e * 0.028], 0.05, 0.058, 0x7a4326, 5, false) }
      b.at(0, 0.965, -0.01, () => b.lathe([[0.077, -0.03], [0.074, 0.04], [0, 0.09]], 7, S.gilt)); b.box(0, 1.0, -0.02, 0.03, 0.1, 0.18, C.red, 'fblrt'); b.limb([-0.05, 0.9, -0.05], [-0.07, 0.78, -0.03], 0.03, 0.02, HAIR[0], 4); b.limb([0.05, 0.9, -0.05], [0.07, 0.78, -0.03], 0.03, 0.02, HAIR[0], 4)
      b.limb([-0.25, 0, 0.17], [-0.25, 1.02, 0.17], 0.013, 0.012, S.gilt, 4, false); b.at(-0.25, 1.02, 0.17, () => b.lathe([[0.03, 0], [0, 0.09]], 4, S.gilt))
    } else { // bare to the waist, a curved horn of plenty on his arm
      K.figure(b, 'hero', { stone: FLESH, robe: 0x3f7f86, cloak: 0x3f7f86, metal: S.gilt, spear: false, fine: 1.5 }); if (L < 2) return
      for (const [p, q, a, c] of [[[0.3, 0.4, 0.17], [0.21, 0.47, 0.17], 0.012, 0.03], [[0.21, 0.47, 0.17], [0.2, 0.62, 0.14], 0.03, 0.05], [[0.2, 0.62, 0.14], [0.27, 0.84, 0.08], 0.05, 0.085]]) b.limb(p, q, a, c, S.gilt, 6, false)
      for (const [x, y, z, c] of [[0.23, 0.87, 0.12, 0xb5402c], [0.31, 0.87, 0.12, 0x7a3a6a], [0.27, 0.88, 0.02, 0xd98a2c], [0.275, 0.94, 0.08, 0x7f9a3c]]) b.blob(x, y, z, 0.05, 0.05, 0.05, c, 5)
    }
  }, 0, front > 0 ? 0.78 : 0.82))
}
function beams(b) {
  const L = b.level, a = D.order, f = D.frieze, c = D.cornice, t = D.attic, red = 0x9c3b2c
  if (!L) { around(b, FAR(BEAM), [[0, a, 0.85], [0, f], [0, c], [0.55, t]], [TRIM, dim(SKY, 0.85), WARM]); lid(b, FAR(BEAM), t, WARM, { o: 0.55 }); lid(b, [[-6.4, 1.85], [6.4, 1.85], [6.4, -1.85], [-6.4, -1.85]], a, dim(TRIM, 0.65), { o: 0.3, down: true }); return }
  around(b, BEAM, L === 2 ? [[0, a, 0.8], [0, a + 0.13], [0.045, a + 0.13, 0.8], [0.045, a + 0.28], [0.09, a + 0.28, 0.8], [0.09, a + 0.4], [0.14, a + 0.48], [0, a + 0.48], [0, c, 0.85]] : [[0, a, 0.8], [0.03, a + 0.38], [0.08, f], [0, f], [0, c, 0.85]], L === 2 ? [PALE, TRIM, PALE, TRIM, PALE, S.gilt, TRIM, SKY] : [PALE, TRIM, TRIM, SKY])
  around(b, BEAM, L === 2 ? [[0, c, 0.8], [0.08, c + 0.07], [0.08, c + 0.17], [0.16, c + 0.25, 0.8], [0.16, c + 0.42, 0.6], [0.44, c + 0.44, 0.65], [0.44, c + 0.56], [0.55, t - 0.02], [0.52, t]] : [[0, c, 0.75], [0.15, c + 0.25], [0.15, c + 0.42, 0.6], [0.45, c + 0.44, 0.65], [0.55, t]], L === 2 ? [TRIM, dim(PALE, 0.8), S.gilt, MARBLE, WARM, PALE, TRIM, TRIM] : [TRIM, MARBLE, WARM, PALE])
  lid(b, BEAM, a, dim(PALE, 0.8), { down: true }); lid(b, BEAM, t, WARM, { o: 0.52 })
  // small brackets under the cornice, on every straight length
  if (L === 2) {
    BEAM.forEach((p, i) => { const q = BEAM[(i + 1) % BEAM.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); if (l < 0.5) return; const yaw = Math.atan2(-dz, dx), nm = faceTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, yaw), n = max(1, Math.round(l / 0.58)); for (let k = 0; k < n; k++) { const u = ((k + 0.5) / n - 0.5) * l, w = 0.07, y = c + 0.27, Y = c + 0.425; b.quad(nm(u - w, y, 0.3), nm(u + w, y, 0.3), nm(u + w, Y, 0.41), nm(u - w, Y, 0.41), PALE); b.quad(nm(u - w, y, 0.17), nm(u + w, y, 0.17), nm(u + w, y, 0.3), nm(u - w, y, 0.3), dim(PALE, 0.55)); b.quad(nm(u + w, y, 0.3), nm(u + w, y, 0.17), nm(u + w, Y, 0.17), nm(u + w, Y, 0.41), dim(PALE, 0.75)); b.quad(nm(u - w, y, 0.17), nm(u - w, y, 0.3), nm(u - w, Y, 0.41), nm(u - w, Y, 0.17), dim(PALE, 0.75)) } })
  }
  // the little procession: on the fronts, and round the ends
  const y = f + 0.02, high = c - f - 0.03, who = ['toga', 'man', 'bull', 'man', 'placard', 'shield', 'toga', 'bull', 'man', 'shield', 'toga', 'placard'], Z = D.colZ + 0.29, z = D.wallZ + 0.03, o = { robe: TRIM, stone: PALE }
  both((m, front) => {
    const F = (h) => (u, v, d) => m(u, v, h + d), kinds = front > 0 ? ['toga', 'man', 'litter', 'toga', 'shield', 'man', 'bull', 'man', 'toga', 'placard', 'man', 'bull', 'man', 'shield', 'toga', 'toga', 'man', 'bull', 'man'] : who
    K.procession(b, F(Z), -3.7, 3.7, y, high, kinds, { ...o, gap: front > 0 ? 0.95 : 1.25 })
    for (const [u0, u1, h, s] of [[-6.57, -6.03, Z, 1], [-5.98, -3.78, z, 3], [3.78, 5.98, z, 6], [6.03, 6.57, Z, 0]]) K.procession(b, F(h), u0, u1, y, high, who, { ...o, start: s, gap: front > 0 ? 1.05 : 1.4 })
  })
  for (const s of [-1, 1]) K.procession(b, faceTo(s * (D.wallX + 0.03), 0, (s * pi) / 2), -1.62, 1.62, y, high, who, { ...o, start: s > 0 ? 2 : 6, gap: 1.7 })
}
function attic(b) {
  const L = b.level, t = D.attic, d = D.dado, e = D.eaves, T = D.lid
  if (!L) { around(b, FAR(ATTIC), [[0.18, t], [0, d], [0, e], [0.36, T]], [TRIM, MARBLE, WARM]); lid(b, FAR(ATTIC), T, WARM, { o: 0.36 }); b.box(0, T, 0, 12.2, D.top - T, 3.3, MARBLE, 'fblrt') }
  else {
    around(b, ATTIC, L === 2 ? [[0.2, t], [0.2, t + 0.5], [0.12, t + 0.56, 0.8], [0.14, t + 0.66], [0, d, 0.85], [0, e - 0.08], [0.04, e, 0.8], [0.04, e + 0.08], [0.14, e + 0.2, 0.8], [0.28, e + 0.26, 0.75], [0.28, e + 0.4], [0.36, T]] : [[0.2, t], [0.18, t + 0.55], [0, d, 0.85], [0, e], [0.3, e + 0.26, 0.75], [0.36, T]], L === 2 ? [WARM, TRIM, PALE, TRIM, MARBLE, PALE, S.gilt, TRIM, PALE, WARM, PALE] : [WARM, TRIM, MARBLE, WARM, PALE], { step: 3.4 })
    lid(b, ATTIC, T, WARM, { o: 0.36 })
    b.box(0, T, 0, 12.2, D.top - T, 3.3, MARBLE, 'fblrt')
  }
  // the dedication, on the Colosseum side only; what the other side said is not known
  both((m, front) => {
    const h = 1.96, F = (u, v, q) => m(u, v, q + h), x = 3.44, y0 = d + 0.2, y1 = e - 0.12
    if (front < 0) { if (L) K.framed(b, F, -x - 0.12, x + 0.12, y0 - 0.1, y1 + 0.1, PALE, TRIM, { t: 0.14, h: 0.05 }); return }
    if (L) { pane(b, F, -x - 0.14, x + 0.14, y0 - 0.12, y1 + 0.12, 0.04, WARM); pane(b, F, -x, x, y0, y1, 0.07, 0xf2dcb8) }
    const lines = [['SENATVS', 0.45, 3.3], ['POPVLVSQVE·ROMANVS', 0.42, 6.55], ['DIVO·TITO·DIVI·VESPASIANI·F', 0.4, 6.6], ['VESPASIANO·AVGVSTO', 0.4, 6.5]]
    let y = y1 - 0.13
    for (const [text, high, wide] of lines) { y -= high; K.letters(b, F, text, 0, y, high, wide, { h: L ? 0.075 : 0.03, thick: 0.15, color: L ? 0xcf8a24 : 0xb9792a }); y -= 0.1 }
  })
}

// ---------------------------------------------------------------------------------------------- the bronze chariot on top
function horse(b, i) { // 1 high at the shoulder, looking +z
  const g = GOLD, d = dim(g, 0.72), L = b.level
  if (L < 2) { const n = L ? 5 : 3; b.limb([0, 0.82, -0.5], [0, 0.86, 0.44], 0.2, 0.19, g, n, L > 0); b.limb([0, 0.9, 0.36], [0, 1.4, 0.62], 0.17, 0.09, g, n, false); b.limb([0, 1.42, 0.54], [0, 1.16, 0.9], 0.11, 0.05, g, 3, L > 0); if (L) b.both(() => { for (const z of [-0.42, 0.36]) for (const s of [-1, 1]) b.tri([s * 0.18, 0.8, z], [s * 0.04, 0.8, z], [s * 0.1, 0, z], d) }); else for (const z of [-0.4, 0.36]) b.limb([0, 0.8, z], [0, 0, z], 0.17, 0.11, d, 3, false); return }
  b.at(0, 0.8, 0, () => b.lathe([[0, -0.62], [0.17, -0.55], [0.225, -0.34], [0.19, 0], [0.225, 0.34], [0.15, 0.52], [0, 0.58]], 6, g), 0, 1, pi / 2)
  b.limb([0, 0.86, 0.36], [0, 1.16, 0.58], 0.19, 0.125, g, 5, false); b.limb([0, 1.14, 0.57], [0, 1.4, 0.62], 0.128, 0.09, g, 5, false)
  b.limb([0, 1.43, 0.55], [0, 1.28, 0.76], 0.095, 0.085, g, 5); b.limb([0, 1.29, 0.74], [0, 1.1, 0.92], 0.082, 0.05, g, 5)
  b.both(() => { b.quad([0, 1.0, 0.2], [0, 1.0, 0.4], [0, 1.5, 0.6], [0, 1.52, 0.46], d); b.quad([-0.05, 0.92, -0.58], [0.05, 0.92, -0.58], [0.08, 0.3, -0.8], [-0.08, 0.3, -0.8], d) })
  for (const s of [-1, 1]) {
    b.limb([s * 0.05, 1.45, 0.56], [s * 0.06, 1.58, 0.57], 0.035, 0.005, g, 3); b.box(s * 0.078, 1.32, 0.7, 0.02, 0.035, 0.05, d, s > 0 ? 'rf' : 'lf')
    const up = (s > 0) === !(i % 2)
    b.limb([s * 0.11, 0.78, 0.4], up ? [s * 0.12, 0.52, 0.66] : [s * 0.11, 0.36, 0.42], 0.09, 0.05, g, 4, false); b.limb(up ? [s * 0.12, 0.52, 0.66] : [s * 0.11, 0.36, 0.42], up ? [s * 0.12, 0.22, 0.55] : [s * 0.11, 0, 0.44], 0.048, 0.05, d, 3, false)
    b.limb([s * 0.12, 0.8, -0.42], [s * 0.12, 0.42, -0.52], 0.12, 0.052, g, 4, false); b.limb([s * 0.12, 0.42, -0.52], [s * 0.12, 0, up ? -0.4 : -0.56], 0.048, 0.055, d, 3, false)
  }
}
function quadriga(b) {
  const L = b.level, g = GOLD, d = dim(g, 0.72), w = 3.3, k = 1.42
  b.box(0, D.top, 0, 2 * w, D.stand - D.top, 3.1, TRIM, 'fblrt')
  b.at(0, D.stand, 0.1, () => {
    for (const [i, x] of [-1.62, -0.56, 0.56, 1.62].entries()) b.at(x, 0, 0.42 + (i % 3 ? 0.1 : 0), () => horse(b, i), x * 0.1, k)
    b.at(0, 0, -1.05, () => {
      if (!L) { b.box(0, 0.45, 0, 1.3, 0.95, 0.7, d); b.lathe([[0.32, 1.3], [0.34, 2.5], [0.1, 2.72], [0.18, 2.9], [0, 3.2]], 4, g); return }
      const n = L === 2 ? 8 : 5
      b.box(0, 0.52, 0, 1.3, 0.12, 0.86, d, 'fblrtd')
      for (let i = 0; i < n; i++) { const a = -1.9 + (3.8 * i) / n, c = a + 3.8 / n, h = (t) => 0.62 + 0.3 * cos(t); b.both(() => b.quad([sin(a) * 0.62, 0.62, cos(a) * 0.42], [sin(c) * 0.62, 0.62, cos(c) * 0.42], [sin(c) * 0.68, 0.62 + h(c), cos(c) * 0.47], [sin(a) * 0.68, 0.62 + h(a), cos(a) * 0.47], i % 2 ? g : d)) }
      for (const s of [-1, 1]) b.at(s * 0.76, 0.55, 0, () => b.both(() => { const N = L === 2 ? 10 : 7; b.lathe([[0.42, 0.05], [0.42, -0.04], [0.55, -0.04], [0.55, 0.05]], N, g); for (let i = 0; i < (L === 2 ? 4 : 2); i++) b.box(0, -0.02, 0, 0.07, 0.04, 0.9, d, 'tdlr', (i * pi) / 4) }), 0, 1, 0, pi / 2)
      b.box(0, 0.55, 0.9, 0.09, 0.09, 1.2, d, 'flrtd')
      b.at(0, 0.64, -0.05, () => { K.figure(b, 'toga', { stone: g, robe: g, cloak: dim(g, 0.85), fine: L === 2 ? 1 : 0.5 }); if (L === 2) { for (let i = 0; i < 9; i++) { const e = -2.5 + (i * 5) / 8; b.at(sin(e) * 0.062, 0.97, cos(e) * 0.066, () => b.both(() => b.quad([-0.026, -0.012, 0.004], [0.012, -0.022, 0.006], [0.03, 0.04, 0.022], [-0.012, 0.03, 0.014], i % 2 ? [1.25, 0.85, 0.28] : dim(g, 0.6))), e) } b.limb([-0.25, 0.4, 0.18], [-0.25, 1.06, 0.18], 0.012, 0.012, g, 4); b.at(-0.25, 1.06, 0.18, () => b.blob(0, 0.03, 0, 0.05, 0.05, 0.05, g, 5)) } }, 0, 2.35)
    })
    // two soldiers at the horses' heads
    if (!L) for (const s of [-1, 1]) b.at(s * 2.62, 0, 0.75, () => b.lathe([[0.2, 0], [0.34, 1.4], [0.13, 1.6], [0, 2]], 3, g))
    else for (const s of [-1, 1]) b.at(s * 2.62, 0, 0.75, () => { K.figure(b, 'general', { stone: g, robe: g, cloak: d, metal: g, leather: d, fine: L === 2 ? 1 : 0.6, spear: L === 2 }); b.at(0, 0.965, 0, () => b.lathe([[0.076, -0.01], [0, 0.1]], L === 2 ? 6 : 4, d)) }, s * 0.35, [s * 1.85, 1.85, 1.85])
  })
}

// ---------------------------------------------------------------------------------------------- the two great reliefs: x -1.8 to 1.8, y 0 to 2.04, walking to +x
const LINEN = [1.12, 1.0, 0.74], CREAM = [1.06, 0.92, 0.66], HAIR = [0x6b3f24, 0x8a5628, 0x54301c]
const wreathed = (i) => ({ on: 'wreath', hair: HAIR[i % 3], leaf: LEAF })
const man = (b, x, s, o) => b.at(x, 0.02, 0, () => K.reliefMan(b, o), 0, s)
function placard(b, x, y, w, h, z, pole) { // a sign on a pole, with the swallow-tail handles Roman signs have; the writing is lost
  const wood = C.wood, L = b.level
  if (L === 2) b.limb([x + 0.02, pole, z - 0.03], [x, y, z - 0.03], 0.018, 0.018, wood, 3, false)
  b.box(x, y, z - 0.03, w, h, 0.05, S.gilt, 'flrtd'); b.quad([x - w / 2 + 0.03, y + 0.03, z], [x + w / 2 - 0.03, y + 0.03, z], [x + w / 2 - 0.03, y + h - 0.03, z], [x - w / 2 + 0.03, y + h - 0.03, z], C.wine)
  if (L < 2) return
  for (const s of [-1, 1]) b.both(() => b.tri([x + s * w * 0.5, y + h / 2, z - 0.02], [x + s * (w * 0.5 + 0.08), y + h * 0.15, z - 0.02], [x + s * (w * 0.5 + 0.08), y + h * 0.85, z - 0.02], S.gilt))
}
function menorah(b, x, y) { // the lampstand of the Temple as the arch shows it: a stepped base, a jointed stem, six round arms, seven lamps on one level
  const L = b.level, g = [1.2, 0.74, 0.12], d = dim(g, 0.62), z = 0.14, top = y + 0.84
  // base: two storeys, the lower one wider, each with a sunk panel
  for (const [w, y0, h, D2] of [[0.21, 0, 0.13, 0.25], [0.15, 0.13, 0.12, 0.2]]) {
    const P = [[-1, 0], [-1, 0.42], [-0.42, 1], [0.42, 1], [1, 0.42], [1, 0]].map(([p, q]) => [p * w, q * D2]) // half an octagon
    for (let i = 0; i < 5; i++) { const [a, c] = [P[i], P[i + 1]]; if (i) b.tri([x, y + y0 + h, 0], [x + a[0], y + y0 + h, a[1]], [x + c[0], y + y0 + h, c[1]], dim(g, 1.05)); b.quad([x + a[0], y + y0, a[1]], [x + c[0], y + y0, c[1]], [x + c[0], y + y0 + h, c[1]], [x + a[0], y + y0 + h, a[1]], i === 2 ? g : dim(g, i % 2 ? 0.8 : 0.6)) }
    if (L === 2) b.quad([x - w * 0.3, y + y0 + 0.03, D2 + 0.012], [x + w * 0.3, y + y0 + 0.03, D2 + 0.012], [x + w * 0.3, y + y0 + h - 0.03, D2 + 0.012], [x - w * 0.3, y + y0 + h - 0.03, D2 + 0.012], d)
  }
  b.at(x, y + 0.25, z - 0.04, () => b.lathe(L === 2 ? [[0.07, 0], [0.03, 0.05], [0.055, 0.09], [0.028, 0.13], [0.045, 0.17], [0.026, 0.21], [0.026, 0.61]] : [[0.05, 0], [0.028, 0.61]], L === 2 ? 6 : 4, g))
  // arms: half rings round one centre, ends level
  const vt = top - 0.05, half = 0.024
  for (const R of [0.12, 0.215, 0.31]) {
    const n = L === 2 ? 12 : 6, Q = (i, r, o) => { const a = pi + (pi * i) / n; return [x + cos(a) * r, vt + sin(a) * r, o] }
    for (let i = 0; i < n; i++) {
      const c = L === 2 && i % 3 === 1 ? d : g
      b.quad(Q(i, R + half, z), Q(i + 1, R + half, z), Q(i + 1, R - half, z), Q(i, R - half, z), c)
      if (L === 2) { b.quad(Q(i, R + half, 0.03), Q(i + 1, R + half, 0.03), Q(i + 1, R + half, z), Q(i, R + half, z), dim(g, 0.5)); b.quad(Q(i, R - half, z), Q(i + 1, R - half, z), Q(i + 1, R - half, 0.03), Q(i, R - half, 0.03), dim(g, 0.85)) }
    }
  }
  if (L === 2) for (const q of [-0.31, -0.215, -0.12, 0, 0.12, 0.215, 0.31]) { b.at(x + q, vt, z - 0.03, () => b.lathe([[0.022, 0], [0.04, 0.05], [0, 0.055]], 5, g)) }
  else b.box(x, vt, z - 0.03, 0.68, 0.04, 0.05, g, 'ft')
}
function trumpet(b, x0, y0, x1, y1, z) { const c = [0.95, 0.93, 0.86], l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l]; b.limb([x0, y0, z], [x1, y1, z], 0.015, 0.024, c, 5, false); b.limb([x1, y1, z], [x1 + u[0] * 0.13, y1 + u[1] * 0.13, z], 0.024, 0.062, c, 6); b.limb([x0 + u[0] * 0.3, y0 + u[1] * 0.3, z], [x0 + u[0] * 0.35, y0 + u[1] * 0.35, z], 0.03, 0.03, S.gilt, 5, false) }
function spoils(b) {
  const L = b.level, H = 1.22, hold = (y = 0.86) => [[0.11, 0.66, 0.24], [0.09, y, 0.2]], sill = 1.06
  // the gate they are about to pass, turned a little away, with two small teams of horses on it
  { const x = 1.565, r = 0.145, sp = 1.3, n = L === 2 ? 6 : 3; b.box(1.35, 0, 0.06, 0.14, sp, 0.12, CREAM, 'flr'); b.box(1.35, sp - 0.07, 0.075, 0.18, 0.07, 0.15, LINEN, 'flrtd'); b.box(1.755, 0, 0.1, 0.09, 1.7, 0.2, LINEN, 'flr')
    for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, P = (t, q) => [x - cos(t) * q, sp + sin(t) * q, 0.11], Y = (t) => [x - cos(t) * 0.285, 1.64, 0.11]; b.quad(P(a, r), P(c, r), Y(c), Y(a), i % 2 ? LINEN : CREAM); b.quad([P(a, r)[0], P(a, r)[1], 0], [P(c, r)[0], P(c, r)[1], 0], P(c, r), P(a, r), dim(CREAM, 0.6)) }
    b.quad([1.28, sp, 0.11], [x - r, sp, 0.11], [1.28, 1.64, 0.11], [1.28, 1.64, 0.11], CREAM)
    b.box(1.53, 1.64, 0.08, 0.54, 0.07, 0.18, CREAM, 'flrtd'); b.quad([1.41, 0, 0.012], [1.72, 0, 0.012], [1.72, 1.45, 0.012], [1.41, 1.45, 0.012], 0x2c5268)
    if (L === 2) for (const q of [1.41, 1.66]) { b.at(q + 0.02, 1.71, 0.02, () => K.reliefHorse(b, { deep: 0.7, coat: S.gilt, mane: dim(S.gilt, 0.7), strap: S.gilt }), 0, 0.115); b.box(q - 0.095, 1.735, 0.06, 0.055, 0.07, 0.08, S.gilt, 'flrt'); b.limb([q - 0.095, 1.78, 0.06], [q - 0.09, 1.9, 0.06], 0.022, 0.016, S.gilt, 4) } }
  // the row behind stands taller, so that its faces clear the poles from below, and nobody stands behind a board
  for (const [i, x] of [-1.47, -1.13, 0.17].entries()) man(b, x, H * 1.14, { back: true, deep: 0.1, cloth: [dim(0x8fa6a8, 0.8), dim(CREAM, 0.62), dim(0xb98a5a, 0.8)][i % 3], skin: dim(FLESH, 0.92), head: wreathed(i + 1) })
  // two litters, one for the lampstand and one for the table: a board each, on a pair of poles
  for (const [x, w, a, c] of [[-0.5, 0.5, -1.18, 0.22], [0.84, 0.5, 0.36, 1.36]]) { if (L) { b.box((a + c) / 2, 1.02, 0.25, c - a, 0.042, 0.042, C.wood, 'flrtd'); b.box((a + c) / 2, 1.02, 0.08, c - a, 0.042, 0.04, dim(C.wood, 0.8), 'flrtd') } b.box(x, sill, 0.14, w, 0.045, 0.28, 0xa0623a, 'flrtd') }
  menorah(b, -0.5, sill + 0.045)
  // the table for the bread with its two golden vessels, and the two silver trumpets crossed before its legs
  { const x = 0.84, g = [1.2, 0.74, 0.12], d = dim(g, 0.65); b.box(x, 1.43, 0.11, 0.5, 0.05, 0.22, g, 'flrtd'); for (const e of [-0.2, 0.2]) for (const z of L === 2 ? [0.04, 0.19] : [0.16]) b.box(x + e, 1.105, z, 0.045, 0.325, 0.045, z > 0.1 ? g : d, 'flr'); b.box(x, 1.19, 0.17, 0.36, 0.03, 0.03, d, 'ftd')
    for (const e of [-0.095, 0.095]) b.at(x + e, 1.48, 0.13, () => b.lathe(L === 2 ? [[0.062, 0], [0.02, 0.04], [0.026, 0.06], [0.078, 0.12], [0.082, 0.19], [0.05, 0.17, 0.5]] : [[0.05, 0], [0.08, 0.18]], L === 2 ? 8 : 4, g))
    if (L === 2) for (const e of [-1, 1]) trumpet(b, x - e * 0.13, 1.12, x + e * 0.27, 1.53, e > 0 ? 0.27 : 0.31) }
  // the row in front
  const f = (i, o) => ({ deep: 0.21, cloth: [LINEN, CREAM, LINEN][i % 3], over: [C.red, 0x2f7f8c, 0x9a6238][i % 3], skin: b.jit(FLESH, 0.06), head: wreathed(i), step: i % 2 ? 1 : -1, stride: 0.75, ...o })
  man(b, -1.66, H, f(0, { dress: 'toga', over: CREAM, arms: [[[0.1, 0.6, 0.24], [0.17, 0.7, 0.22]]] }))
  man(b, -1.32, H, f(1, { stride: 0.6, arms: [[[0.1, 0.64, 0.24], [0.14, 0.86, 0.2]], [[0.16, 0.66, 0.16], [0.15, 0.72, 0.18]]] }))
  for (const [i, x] of [-0.98, 0.0, 0.42, 1.19].entries()) man(b, x, H * (i % 2 ? 1 : 0.985), f(i + 2, { arms: [hold(), [[0.16, 0.7, 0.12], [0.15, 0.86, 0.14]]] }))
  man(b, 1.565, H * 0.95, f(5, { deep: 0.12, stride: 0.4 }))
  placard(b, -1.2, 1.74, 0.46, 0.22, 0.13, 1.1); placard(b, 0.2, 1.62, 0.42, 0.25, 0.1, 1.1); placard(b, 1.21, 1.74, 0.2, 0.16, 0.07, 1.1)
}
function triumph(b) {
  const L = b.level, H = 1.22, white = [1.12, 1.04, 0.84], purple = 0x7d2a55
  // rods of the lictors across the ground behind everything
  for (const [i, x] of [-0.36, -0.12, 0.14, 0.4, 0.68, 0.96, 1.24, 1.48].entries()) { const lean = (i % 3 - 1) * 0.05; if (L) { b.limb([x, 0.9, 0.02], [x + lean, 1.93, 0.02], 0.03, 0.03, 0xa8743c, 4, false); if (L === 2) for (const e of [-0.011, 0.011]) b.quad([x + e - 0.003, 0.95, 0.053], [x + e + 0.003, 0.95, 0.053], [x + lean + e + 0.003, 1.92, 0.053], [x + lean + e - 0.003, 1.92, 0.053], 0x5c3418); if (L === 2) for (const t of [0.5, 0.72, 0.93]) pane(b, (u, v, h) => [u, v, h], x + lean * t - 0.034, x + lean * t + 0.034, 0.887 + 1.03 * t, 0.913 + 1.03 * t, 0.056, C.red) } }
  for (const [i, x] of [-0.34, 0.0, 0.34, 1.5].entries()) man(b, x, H * (i > 2 ? 1.08 : 0.99), { back: true, deep: 0.07, cloth: [dim(0xb98a5a, 0.75), dim(0x8fa6a8, 0.75)][i % 2], skin: dim(FLESH, 0.85), head: wreathed(i) })
  // Victory behind Titus, wings wide, the crown held over his head
  b.at(-1.3, 1.52, 0, () => K.reliefWing(b, S.gilt, { d: 0.012, from: 1.75, to: 3.5, n: 7 }), 0, 0.48)
  K.swell(b, [[-1.28, 0.7, 0.15, 0.09], [-1.22, 1.2, 0.09, 0.12], [-1.2, 1.48, 0.1, 0.13], [-1.18, 1.56, 0.04, 0.1]], LINEN, { n: 5, folds: 0.8 }); K.reliefHead(b, -1.15, 1.665, 0.08, 0.13, { skin: FLESH, hair: 0x9a6428 })
  // Titus: the purple and gold of a triumph, a branch of laurel and an ivory sceptre
  b.at(-0.86, 0.72, 0, () => K.reliefMan(b, { deep: 0.19, dress: 'toga', cloth: purple, over: S.gilt, skin: FLESH, head: { on: 'hair', hair: 0x5a3420 }, arms: [[[0.14, 0.6, 0.2], [0.27, 0.62, 0.2]], [[0.17, 0.62, 0.14], [0.2, 0.74, 0.14]]] }), 0, 1.1)
  if (L === 2) { K.reliefArm(b, [-1.14, 1.5, 0.12], [-1.02, 1.62, 0.17], [-0.92, 1.88, 0.14], 0.032, LINEN, FLESH); for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, c = a + tau / 8, P = (t, r) => [-0.82 + cos(t) * r * 1.25, 1.91 + sin(t) * r * 0.75, 0.13]; b.quad(P(a, 0.1), P(c, 0.1), P(c, 0.055), P(a, 0.055), i % 2 ? LEAF : dim(LEAF, 0.7)) } b.limb([-0.63, 1.32, 0.2], [-0.6, 1.86, 0.1], 0.014, 0.014, white, 4); b.at(-0.6, 1.88, 0.1, () => b.blob(0, 0.03, 0, 0.05, 0.04, 0.03, S.gilt, 5)) }
  // the car: a tall round front, a big wheel
  { const g = S.gilt, n = L === 2 ? 6 : 3, x0 = -0.92; for (let i = 0; i < n; i++) { const a = -pi / 2 + (pi * i) / n, c = -pi / 2 + (pi * (i + 1)) / n, P = (t, y, k) => [x0 + sin(t) * 0.37 * k, y, cos(t) * 0.24 * k]; b.quad(P(a, 0.56, 0.92), P(c, 0.56, 0.92), P(c, 1.0, 1), P(a, 1.0, 1), i % 2 ? C.wine : 0x9c2f28); b.quad(P(a, 1.0, 1.05), P(c, 1.0, 1.05), P(c, 1.07, 1.05), P(a, 1.07, 1.05), g); b.quad(P(a, 0.52, 1), P(c, 0.52, 1), P(c, 0.58, 1), P(a, 0.58, 1), g); b.quad(P(a, 1.07, 1.05), P(c, 1.07, 1.05), [x0, 1.07, 0], [x0, 1.07, 0], dim(C.wine, 0.6)) } }
  b.at(-0.86, 0.36, 0.2, () => { const n = L === 2 ? 14 : 8, W = (a, r, z) => [cos(a) * r, sin(a) * r, z]; for (let i = 0; i < n; i++) { const a = (i * tau) / n, c = a + tau / n; b.quad(W(a, 0.27, 0.05), W(a, 0.34, 0.05), W(c, 0.34, 0.05), W(c, 0.27, 0.05), S.gilt); b.quad(W(a, 0.34, 0.05), W(a, 0.34, -0.2), W(c, 0.34, -0.2), W(c, 0.34, 0.05), dim(S.gilt, 0.7)); if (L === 2) b.quad(W(c, 0.27, 0.05), W(c, 0.27, -0.05), W(a, 0.27, -0.05), W(a, 0.27, 0.05), dim(S.gilt, 0.55)) } if (L === 2) for (let i = 0; i < 4; i++) { const a = (i * pi) / 4 + 0.2; bar(b, (u, v, h) => [u, v, h - 0.03], cos(a) * 0.28, sin(a) * 0.28, -cos(a) * 0.28, -sin(a) * 0.28, 0.04, 0.05 + i * 0.004, S.gilt) } })
  // four white horses, the nearest whole, the others beyond its shoulder
  for (const [i, x] of [0.58, 0.4, 0.21].entries()) b.at(x, 0.02, 0, () => K.reliefHorse(b, { deep: 0.1 + i * 0.05, coat: dim(white, 0.46 + i * 0.13), mane: 0x8a5a34, front: true, step: i % 2 ? 1 : -1 }), 0, [0.94, 0.86, 0.93][i])
  b.at(0.02, 0.02, 0, () => K.reliefHorse(b, { deep: 0.27, coat: white, mane: 0xa8743c }), 0, 0.85)
  // the bare-chested Genius of the Roman people and a man in a toga, the Senate, walk beside the car
  man(b, -1.7, H, { deep: 0.2, dress: 'toga', cloth: LINEN, over: CREAM, skin: FLESH, head: wreathed(0), arms: [[[0.1, 0.6, 0.23], [0.17, 0.68, 0.22]]] })
  man(b, -1.36, H, { stride: 0.55, deep: 0.25, dress: 'bare', cloth: FLESH, over: 0x2f7f8c, skin: b.jit(FLESH, 0.03), head: { hair: HAIR[1] }, arms: [[[0.13, 0.62, 0.26], [0.25, 0.68, 0.24]]] })
  // Roma, or Courage, holds the bridle and looks ahead; lictors before her
  man(b, 1.27, H * 1.04, { stride: 0.7, deep: 0.25, dress: 'tunic', cloth: C.red, over: S.gilt, skin: FLESH, head: { on: 'helmet', hair: HAIR[0], metal: 0xb07a2c, crest: LINEN }, arms: [[[-0.13, 0.66, 0.24], [-0.24, 0.78, 0.22]], [[0.16, 0.68, 0.14], [0.2, 0.86, 0.12]]] })
  if (L === 2) b.at(1.27, 0.02, 0, () => K.swell(b, [[-0.06, 0.84, 0.025, 0.12], [-0.055, 0.96, 0.03, 0.17], [0.01, 1.025, 0.034, 0.18], [0.07, 1.0, 0.02, 0.15]], LINEN, { n: 3 }), 0, H * 1.04) // the crest of her helmet
  for (const [i, x] of [1.63].entries()) { man(b, x, H * 0.97, { deep: 0.18, dress: 'toga', cloth: [CREAM, LINEN][i], over: [LINEN, CREAM][i], skin: FLESH, head: wreathed(i + 1), arms: [[[0.09, 0.6, 0.22], [0.1, 0.78, 0.22]]] }); if (L === 2) { b.limb([x + 0.12, 0.7, 0.25], [x + 0.02, 1.62, 0.16], 0.036, 0.036, 0xa8743c, 6); for (const t of [0.45, 0.85]) b.at(x + 0.12 - 0.1 * t, 0.7 + 0.92 * t, 0.25 - 0.09 * t, () => b.lathe([[0.042, -0.018], [0.042, 0.018]], 6, C.red)) } }
}
function panels(b) {
  const L = b.level, p = D.panel
  for (const s of [-1, 1]) {
    const m = faceTo(s * D.half, 0, -s * pi / 2), deep = p.deep, q = (u, v, h) => m(u, v, h)
    pane(b, q, -p.z, p.z, p.y0, p.y1, L ? -deep : 0.01, SKY)
    if (!L) { pane(b, q, -1.6, 1.6, p.y0 + 0.05, p.y0 + 1.2, 0.03, CREAM); if (s < 0) pane(b, q, -0.75, -0.15, p.y0 + 1.25, p.y1 - 0.1, 0.03, 0xf2b233); continue }
    const e = TRIM, f = 0.02
    b.quad(q(-p.z, p.y0, f), q(p.z, p.y0, f), q(p.z, p.y0, -deep), q(-p.z, p.y0, -deep), e); b.quad(q(-p.z, p.y1, -deep), q(p.z, p.y1, -deep), q(p.z, p.y1, 0), q(-p.z, p.y1, 0), e, 0.6, 0.6, 0.7, 0.7)
    b.quad(q(-p.z, p.y0, 0), q(-p.z, p.y0, -deep), q(-p.z, p.y1, -deep), q(-p.z, p.y1, 0), e, 1, 0.7, 0.7, 1); b.quad(q(p.z, p.y0, -deep), q(p.z, p.y0, 0), q(p.z, p.y1, 0), q(p.z, p.y1, -deep), e, 0.7, 1, 1, 0.7)
    // both processions walk towards the Forum: to the right on the Palatine side, to the left opposite
    on(b, q, 0, p.y0, -deep, () => b.at(0, 0, 0, () => (s < 0 ? spoils(b) : triumph(b)), 0, [s < 0 ? 1 : -1, 1, 1]))
    if (L === 2) for (const u of [-1, 1]) lamp(b, s * (D.half - 0.95), D.torch.y + 0.55, u * 1.0, 2.2, 0)
  }
}
function outside(b) {
  const L = b.level
  podiums(b); walls(b); passage(b)
  for (const s of [-1, 1]) for (const e of [-1, 1]) for (const x of D.cols) column(b, s * x, e * D.colZ)
  both((m, front) => { keystone(b, m, front); if (L) for (const s of [-1, 1]) on(b, m, 0, D.spring, D.wallZ, () => b.at(0, 0, 0, () => K.spandrelVictory(b, { holds: s > 0 ? 'wreath' : 'banner', cloth: C.red, deep: 0.095, dress: PALE, skin: FLESH }), 0, [s * (D.r + D.ring), D.r + D.ring, D.r + D.ring])) })
  beams(b); attic(b); quadriga(b)
  if (L === 2) for (const s of [-1, 1]) for (const e of [-1, 1]) { K.torch(b, s * D.half, D.torch.y, e * D.torch.z, -s * pi / 2, { power: 1.2, halo: 0.6 }); K.torch(b, s * D.lamps.x, D.lamps.y, e * D.Z, e > 0 ? 0 : pi, { power: 1.7, halo: 0.6 }) }
}
function road(b) { // big grey paving stones, for the explorer only
  const G = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58]
  const P = (i, j) => { const r = (k) => { const v = sin(i * 12.9 + j * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v) - 0.5 }, e = i === 0 || i === nx; return [-2.5 + (5 * i) / nx + (e ? 0 : r(1) * 0.35), -18 + (36 * (j + (i % 2 ? 0.5 : 0))) / nz + r(2) * 0.4] }, nx = b.level === 2 ? 5 : 2, nz = b.level === 2 ? 26 : 8
  b.quad([-2.5, 0.012, 18], [2.5, 0.012, 18], [2.5, 0.012, -18], [-2.5, 0.012, -18], 0x8f7b62)
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)].map(([x, z]) => [x, max(-18, min(18, z))]), cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cz = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4; b.quad(...q.map(([x, z]) => [cx + (x - cx) * 0.94, 0.03, cz + (z - cz) * 0.95]), b.jit(dim(G[(i * 3 + j * 5) % 4], i === 1 || i === 3 ? 0.88 : 1), 0.06)) }
}
export default {
  id: 'titus', kind: 'grand', name: 'Arch of Titus', sub: 'On the Sacred Way, as it looked soon after AD 81',
  notes: [
    { kind: 'known', text: 'None of this stood in 49 BC. The Senate and people dedicated the arch to Titus after he died in AD 81. It was probably built early in the rule of his brother Domitian.' },
    { kind: 'known', text: 'The four lines read: the Senate and people of Rome, to the deified Titus Vespasianus Augustus, son of the deified Vespasian.' },
    { kind: 'known', text: 'South wall: what Rome took from the Temple in Jerusalem when it destroyed it in AD 70. Men carry the seven-branched lampstand (menorah), the table for the bread and the silver trumpets.' },
    { kind: 'known', text: 'North wall: Titus in a four-horse chariot. Victory crowns him, a goddess leads the horses, and lictors walk ahead with their rods. Gods and people share one picture.' },
    { kind: 'likely', text: 'In 2012 traces of yellow ochre were found on the menorah: on one arm and the front of the base. So all of it was probably painted to look like gold.' },
    { kind: 'guessed', text: 'All the other colours. The blue ground, white tunics and green wreaths follow a modern colour study, which its own team calls speculative.' },
    { kind: 'known', text: 'At the top of the vault an eagle carries Titus up to heaven: the moment he becomes a god.' },
    { kind: 'known', text: 'The capitals join Corinthian leaves with Ionic scrolls. This mix is called Composite, and it was still fairly new.' },
    { kind: 'likely', text: 'The keystone figure towards the Colosseum is Roma, or Courage. The one towards the Forum is the Genius of the Roman people, or another male spirit. His horn of plenty is a guess.' },
    { kind: 'likely', text: 'The small frieze shows animals led to sacrifice and a river god, probably the Jordan. Scholars debate whether it is a triumph or a funeral.' },
    { kind: 'guessed', text: 'That frieze survives only on the Colosseum side. The figures on the Forum side and the ends are our filling-in.' },
    { kind: 'likely', text: 'A gilded bronze chariot stood on top. Nothing of it is left: the horses, driver and two soldiers here are a guess.' },
    { kind: 'known', text: 'Much of today’s arch is a repair. In the 1820s Giuseppe Valadier took it down and rebuilt it, using plainer travertine for the missing outer parts.' },
    { kind: 'known', text: 'Titus had another arch, with three openings, at the Circus Maximus. Only pieces and a medieval copy of its text remain.' },
    { kind: 'guessed', text: 'The Forum side of the top is left blank: its first text is lost, and today’s dates from the 1820s. The lamps are ours too.' },
  ],
  pieces: { outside: { w: 14.4, d: 5.6, h: 19, draw: outside, cell: 0.16, reach: 6 }, panels: { w: 5.4, d: 3.7, h: 5.2, draw: panels, cell: 0.075, reach: 4 }, road: { w: 5, d: 36, h: 0.1, draw: road } },
}
