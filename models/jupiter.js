// The temple of Jupiter Optimus Maximus as Catulus rebuilt it (69 BC), with its terrace: `temple`, `terrace`, `wallFront`, `wallRight`, `wallBack`, `wallLeft` (they go down to uneven ground),
// `rooms` (the three rooms), `shut` (doors closed) and `around` (the gallery's stand-in for the hill and the city; not for the game).
// All measures come from D in gallery/plan/jupiter.js. What is known, likely and guessed: sources/jupiter.md.
import { readFileSync, existsSync } from 'node:fs'
import { atticBase, corinthian, garland, lionHead, hanging } from '../kit/kit.js'
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import { D, foot, openings, parapet } from '../gallery/plan/jupiter.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, hypot, max, min } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
const P = D.podium, H = D.column, X = D.X, Z = D.Z, S = 0.35 // S: the roof's slope
const cream = [1.12, 1.0, 0.72], pale = [1.04, 0.92, 0.65], trim = 0xd9b384, tufa = 0xcba97c, tufa2 = 0xb3906a, slab = 0xdcc497, red = 0xb03a28, wine = 0x7c2320, navy = 0x1f4460, teal = 0x26787a
const gilt = [1.12, 0.62, 0.13], bronze = 0x94602c, dark = 0x5b3a22, verdigris = 0x4b7d6c, oak = 0x7a4630, black = 0x3a2a2a, ivory = [1.16, 1.06, 0.82], giallo = 0xe6ab4c, green = 0x3f6d56, porph = 0x8f3440, marble = [1.16, 1.12, 0.88], night = 0x1f3a58
const Y = { top: P + H, beam: P + H + 1.5, frieze: P + H + 2.6, roof: P + H + 3.2 } // tops of the columns, the beam, the painted frieze, the cornice
const B = { x: 25.1, f: 29.5, b: D.rear - 0.05 } // the beams' outer faces
const R = { x: B.x + 2.6, f: B.f + 2.3, b: B.b - 1.7, y: Y.roof - 0.15 }; R.top = R.y + S * R.x // the roof's edges, eaves and ridge
const roofY = (x) => R.y + S * (R.x - abs(x))
// Wall maps: u to the right for who looks at it, v up, h towards him.
const F = (z) => (u, v, h) => [u, v, z + h], K = (z) => (u, v, h) => [-u, v, z - h], E = (x) => (u, v, h) => [x + h, v, -u], W = (x) => (u, v, h) => [x - h, v, u]
const up = (y, x0 = 0, z0 = 0) => (u, v, h) => [x0 + u, y + h, z0 - v], down = (y, x0 = 0, z0 = 0) => (u, v, h) => [x0 + u, y - h, z0 + v]
const panel = (b, map, u0, u1, v0, v1, h, color, ka = 1, kb = ka) => b.quad(map(u0, v0, h), map(u1, v0, h), map(u1, v1, h), map(u0, v1, h), color, ka, ka, kb, kb)
function framed(b, map, u0, u1, v0, v1, edge, heart, t = 0.16, h = 0.04) { panel(b, map, u0, u1, v0, v1, h, edge); panel(b, map, u0 + t, u1 - t, v0 + t, v1 - t, h + 0.03, heart) }
const disc = (b, map, u, v, r, h, color, n = 10, heart = h) => { for (let i = 0; i < n; i++) b.tri(map(u, v, heart), map(u + cos((i * tau) / n) * r, v + sin((i * tau) / n) * r, h), map(u + cos(((i + 1) * tau) / n) * r, v + sin(((i + 1) * tau) / n) * r, h), color) }
// A wall over any map in cells about du by dv, with holes [u0, u1, v0, v1] left out. Every other row is shifted, so it reads as coursed blocks.
function skin(b, map, u0, u1, v0, v1, color, { holes = [], du = 2.4, dv = 1.2, vary = 0.04, foot = 1 } = {}) {
  const cut = (a, z, list, s) => { const q = [...new Set([a, z, ...list.filter((e) => e > a + 1e-4 && e < z - 1e-4)])].sort((c, d) => c - d), out = [q[0]]; for (let i = 1; i < q.length; i++) { const n = max(1, Math.round((q[i] - q[i - 1]) / s)); for (let j = 1; j <= n; j++) out.push(q[i - 1] + ((q[i] - q[i - 1]) * j) / n) } return out }
  const us = cut(u0, u1, holes.flatMap((q) => [q[0], q[1]]), du), vs = cut(v0, v1, holes.flatMap((q) => [q[2], q[3]]), dv)
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) {
    const m = (us[i] + us[i + 1]) / 2, n = (vs[j] + vs[j + 1]) / 2
    if (holes.some((q) => m > q[0] && m < q[1] && n > q[2] && n < q[3])) continue
    panel(b, map, us[i], us[i + 1], vs[j], vs[j + 1], 0, b.jit(typeof color === 'function' ? color(j, i) : color, vary), j ? 1 : foot, 1)
  }
}
// Dressed blocks with fine sunk joints drawn as a darker ground behind plain faces; far off, one flat wall.
function ashlar(b, map, u0, u1, v0, v1, color, { rows = 1.05, len = 2.3, holes = [] } = {}) {
  if (b.level < 2) return skin(b, map, u0, u1, v0, v1, color, { holes, du: b.level ? 8 : 90, dv: b.level ? 6 : 90, vary: 0 })
  skin(b, (u, v, h) => map(u, v, h - 0.03), u0, u1, v0, v1, dim(color, 0.62), { holes, du: 7, dv: 7, vary: 0 })
  const n = max(1, Math.round((v1 - v0) / rows))
  b.courses(map, u0, u1, range(n + 1).map((i) => v0 + ((v1 - v0) * i) / n), len, { color, plain: true, vary: 0.04, holes })
}
// A coffered ceiling seen from below, x0..x1 by z0..z1 at height y.
function coffers(b, x0, x1, z0, z1, y, nx, nz, frame, field, star, { deep = 0.22, rim = 0.2, skip } = {}) {
  const w = (x1 - x0) / nx, d = (z1 - z0) / nz
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x0 + (i + 0.5) * w, cz = z0 + (j + 0.5) * d, m = down(y, cx, cz), q = (f, h) => [m(-w / 2 + (f * w) / 2 * 1, -d / 2 + (f * d) / 2, h), m(w / 2 - (f * w) / 2, -d / 2 + (f * d) / 2, h), m(w / 2 - (f * w) / 2, d / 2 - (f * d) / 2, h), m(-w / 2 + (f * w) / 2, d / 2 - (f * d) / 2, h)]
    const o = q(0, 0), a = q(rim, 0), e = q(rim * 1.25, -deep), c = b.jit(frame, 0.05), hole = skip?.(cx, cz)
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; b.quad(o[k], o[n], a[n], a[k], c); b.quad(a[k], a[n], e[n], e[k], c, 0.85, 0.85, 0.55, 0.55) }
    if (hole) continue
    b.quad(...e, field)
    if (star) { const r = min(w, d) * 0.2, g = m(0, 0, -deep + 0.1), t = range(8).map((k) => m(cos((k * tau) / 8) * r * (k % 2 ? 0.42 : 1), sin((k * tau) / 8) * r * (k % 2 ? 0.42 : 1), -deep + 0.02)); for (let k = 0; k < 8; k++) b.tri(g, t[k], t[(k + 1) % 8], k % 2 ? star : dim(star, 0.8)) }
  }
}
// ---------------------------------------------------------------------------------------------- figures
// Standing figure, 1 tall, feet on y = 0, facing +z. n: folds. look: the sign by which you know him.
function figure(b, skinC, robe, cloak, look = '', n = 12) {
  const g = gilt, k = n > 8, t = k ? 6 : 4
  for (let i = 0; i < n; i++) b.lathe(k ? [[0.17, 0, 0.6], [0.13, 0.3], [0.115, 0.52], [0.15, 0.7], [0.14, 0.79], [0.045, 0.845]].map(([r, y, s]) => [r, y, s]) : [[0.16, 0, 0.6], [0.12, 0.5], [0.15, 0.72], [0.045, 0.85]], 1, i % 2 ? robe : dim(robe, 0.76), (i * tau) / n, ((i + 1) * tau) / n)
  if (look !== 'bare') { b.limb([-0.12, 0.45, 0.09], [0.13, 0.81, 0.06], 0.05, 0.05, cloak, t, false); b.limb([0.15, 0.78, -0.02], [0.17, 0.2, -0.05], 0.06, 0.075, cloak, t, false) }
  b.limb([0, 0.82, 0], [0, 0.89, 0.005], 0.036, 0.034, skinC, t, false); b.blob(0, 0.94, 0.008, 0.053, 0.068, 0.06, skinC, k ? 9 : 6)
  if (k) { b.at(0, 0.965, -0.012, () => b.lathe([[0.062, -0.05, 0.7], [0.066, 0], [0.04, 0.045], [0, 0.052]], 9, look === 'juno' ? cloak : dim(skinC, 0.55))); b.box(0, 0.925, 0.066, 0.016, 0.03, 0.02, skinC, 'flrd'); for (const s of [-1, 1]) b.box(s * 0.022, 0.948, 0.058, 0.014, 0.01, 0.01, black, 'f'); b.box(0, 0.905, 0.058, 0.026, 0.007, 0.01, dim(skinC, 0.6), 'f') }
  const hands = look === 'apollo' || look === 'brutus' || look === 'zeus' ? [[-0.34, 0.86, 0.1], [0.27, 0.56, 0.12]] : [[-0.27, 0.72, 0.17], [0.23, 0.6, 0.15]]
  for (const [i, s] of [-1, 1].entries()) { const h = hands[i], e = [s * 0.25, (h[1] + 0.77) / 2 - 0.08, h[2] * 0.4]; b.limb([s * 0.14, 0.77, 0], e, 0.045, 0.036, robe, t, false); b.limb(e, h, 0.034, 0.028, skinC, t) }
  const staff = (x, top, z = 0.17, c = g) => b.limb([x, 0, z], [x, top, z], 0.013, 0.013, c, 5)
  if (look === 'juno') { // veil, diadem, sceptre and bowl
    b.both(() => { for (const s of [-1, 1]) b.quad(...(s > 0 ? [[0.066, 1.0, -0.02], [0.02, 1.02, -0.05], [0.09, 0.5, -0.16], [0.19, 0.55, -0.05]] : [[-0.02, 1.02, -0.05], [-0.066, 1.0, -0.02], [-0.19, 0.55, -0.05], [-0.09, 0.5, -0.16]]), cloak) })
    for (let i = 0; i < 7; i++) { const a = ((i - 3) * pi) / 8; b.limb([sin(a) * 0.064, 0.985, cos(a) * 0.056], [sin(a) * 0.075, 1.03 - abs(i - 3) * 0.006, cos(a) * 0.066], 0.012, 0.004, g, 4) }
    staff(-0.27, 1.06); b.blob(-0.27, 1.07, 0.17, 0.028, 0.036, 0.028, g, 7); b.at(0.23, 0.62, 0.17, () => b.lathe([[0, 0], [0.05, 0.012], [0.07, 0.03], [0, 0.024]], 9, g))
  }
  if (look === 'minerva') { // crested helmet, spear, shield at her side, the Gorgon on her breast
    staff(-0.27, 1.18); b.limb([-0.27, 1.16, 0.17], [-0.27, 1.27, 0.17], 0.026, 0.002, g, 4)
    b.at(0, 0.985, 0, () => b.lathe([[0.075, -0.03], [0.07, 0.03], [0, 0.07]], 10, g)); for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.5, q = -0.9 + (i + 1) * 0.5; b.both(() => b.quad([0, 0.98 + cos(a) * 0.07, -sin(a) * 0.075], [0, 0.98 + cos(q) * 0.07, -sin(q) * 0.075], [0, 0.98 + cos(q) * 0.14, -sin(q) * 0.13], [0, 0.98 + cos(a) * 0.14, -sin(a) * 0.13], i % 2 ? red : wine)) }
    b.at(0, 0.7, 0.1, () => { b.relief(range(9).map((i) => [cos((i * tau) / 9) * 0.11, sin((i * tau) / 9) * 0.085]), 0.045, g, 0.7); b.blob(0, 0, 0.055, 0.03, 0.036, 0.02, ivory, 7) })
    b.at(0.27, 0.27, 0.14, () => { b.lathe([[0, 0.05], [0.1, 0.035], [0.22, 0], [0.24, -0.01], [0.22, -0.02], [0, -0.02]], 18, [g, red, g, g, dark]) }, 0.35, 1, pi / 2)
  }
  if (look === 'zeus') { b.blob(0, 0.9, 0.04, 0.045, 0.05, 0.035, dim(skinC, 0.7), 6); staff(-0.34, 1.12, 0.12); bolt(b, 0.27, 0.57, 0.15, 0.13, g) }
  if (look === 'apollo') { b.both(() => { for (const s of [0, 1]) b.limb([-0.36, 0.86, 0.12], [-0.42, 0.86 + (s ? 0.26 : -0.26), 0.05], 0.014, 0.008, g, 4) }); for (let i = 0; i < 9; i++) { const a = ((i - 4) * pi) / 5; b.limb([sin(a) * 0.058, 0.965, cos(a) * 0.062], [sin(a + 0.25) * 0.078, 1.0, cos(a + 0.25) * 0.078], 0.016, 0.004, gilt, 4) } b.limb([0.27, 0.5, 0.13], [0.33, 0.86, 0.2], 0.01, 0.006, g, 4); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) b.limb([0.285 + i * 0.01, 0.6 + i * 0.055, 0.15 + i * 0.01], [0.285 + i * 0.01 + q * 0.05, 0.65 + i * 0.055, 0.16 + i * 0.01], 0.012, 0.003, g, 3); b.limb([0.1, 0.8, -0.1], [-0.08, 0.52, -0.12], 0.035, 0.03, bronze, 6) }
  if (look === 'brutus') b.limb([-0.34, 0.87, 0.12], [-0.36, 1.2, 0.2], 0.016, 0.003, [1.1, 1.05, 0.95], 4)
  if (look === 'victory') for (const s of [-1, 1]) b.both(() => { for (let i = 0; i < 3; i++) b.quad([s * 0.06, 0.78 - i * 0.05, -0.08], [s * 0.05, 0.62 - i * 0.05, -0.08], [s * (0.36 - i * 0.05), 0.72 - i * 0.12, -0.2], [s * (0.4 - i * 0.06), 0.98 - i * 0.12, -0.2], i % 2 ? dim(cloak, 0.85) : cloak) })
}
function bolt(b, x, y, z, r, c) { for (const s of [-1, 1]) for (const e of [-0.5, 0, 0.5]) b.limb([x, y, z], [x + e * r * 0.9, y + s * r, z], r * 0.2, r * 0.03, c, 4, false) }
// Seated Jupiter, throne and all, 1 tall to the crown, facing +z.
function enthroned(b) {
  const g = gilt, s7 = 9
  // throne: legs, rails with painted panels, back, arms on small sphinx-like blocks
  for (const s of [-1, 1]) { for (const z of [-0.2, 0.17]) { b.box(s * 0.215, 0, z, 0.045, 0.42, 0.045, g); b.box(s * 0.215, 0.18, z, 0.06, 0.05, 0.06, ivory) } b.box(s * 0.215, 0.4, -0.015, 0.05, 0.05, 0.42, g, 'fblrtd'); b.box(s * 0.215, 0.1, -0.015, 0.02, 0.24, 0.34, navy, 'lr'); b.box(s * 0.225, 0.57, -0.02, 0.05, 0.035, 0.34, g, 'fblrtd'); b.box(s * 0.225, 0.45, 0.12, 0.03, 0.12, 0.03, ivory, 'fblr'); b.blob(s * 0.225, 0.62, 0.14, 0.03, 0.035, 0.035, g, 6) }
  b.box(0, 0.12, 0.165, 0.39, 0.26, 0.02, navy, 'f'); for (const i of [-1, 0, 1]) b.at(i * 0.12, 0.25, 0.177, () => b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.04 * (k % 2 ? 0.5 : 1), sin((k * tau) / 8) * 0.04 * (k % 2 ? 0.5 : 1)]), 0.012, g))
  b.box(0, 0.4, -0.015, 0.4, 0.045, 0.4, wine, 'ft'); b.box(0, 0.42, -0.21, 0.46, 0.5, 0.04, g, 'fblrt'); b.box(0, 0.5, -0.187, 0.36, 0.37, 0.01, wine, 'f')
  b.at(0, 0.92, -0.21, () => b.palmette(0.24, 0.13, 0.03, g, 7, true, ivory)); for (const s of [-1, 1]) b.blob(s * 0.215, 0.95, -0.21, 0.03, 0.04, 0.03, g, 7)
  b.box(0, 0, 0.33, 0.36, 0.05, 0.22, g, 'flrt'); b.box(0, 0.05, 0.33, 0.32, 0.012, 0.18, wine, 'flrt')
  // legs under a gold mantle, folds falling between the knees
  for (const s of [-1, 1]) {
    b.limb([s * 0.085, 0.485, -0.08], [s * 0.115, 0.5, 0.22], 0.085, 0.072, g, s7); b.limb([s * 0.115, 0.51, 0.225], [s * 0.1, 0.14, 0.27], 0.07, 0.06, dim(g, 0.9), s7, false)
    b.limb([s * 0.1, 0.15, 0.27], [s * 0.098, 0.075, 0.275], 0.036, 0.032, ivory, 7); b.blob(s * 0.1, 0.078, 0.32, 0.034, 0.026, 0.078, ivory, 9); b.box(s * 0.1, 0.06, 0.32, 0.066, 0.014, 0.15, gilt, 'fblrt'); b.box(s * 0.1, 0.09, 0.33, 0.062, 0.012, 0.02, gilt, 'fblrt')
  }
  for (let i = 0; i < 7; i++) { const x = -0.09 + i * 0.03; b.limb([x, 0.5, 0.21 - abs(i - 3) * 0.008], [x * 1.25, 0.1 + (i % 2) * 0.02, 0.255], 0.022, 0.034, i % 2 ? g : dim(g, 0.7), 5, false) }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.42; b.limb([s * (0.115 + sin(a) * 0.066), 0.5, 0.235 + cos(a) * 0.05], [s * (0.1 + sin(a) * 0.066), 0.13 + (i % 2) * 0.016, 0.262 + cos(a) * 0.052], 0.013, 0.021, i % 2 ? dim(g, 0.78) : g, 5) }
  for (let i = 0; i < 5; i++) b.limb([-0.17, 0.56 - i * 0.022, 0.02 + i * 0.05], [0.18, 0.565 - i * 0.018, 0.05 + i * 0.045], 0.017, 0.02, i % 2 ? dim(g, 0.76) : g, 5)
  // the mantle's front fall from knee to knee, in deep folds with an uneven hem
  { const n = 14, at = (i, y) => { const x = -0.18 + (i * 0.36) / n, k = 0.055 * max(0, 1 - (abs(abs(x) - 0.105) / 0.075) ** 2), sag = max(0, 1 - abs(x) / 0.08), d = i % 2 ? 0.013 : -0.012; return y ? [x * 1.02, 0.535 + k * 0.7 - 0.03 * sag, 0.262 + k * 1.1 - 0.03 * sag + d * 0.4] : [x * 1.04, 0.115 + 0.035 * sag + (i % 3) * 0.008, 0.31 + k * 0.7 - 0.035 * sag + d] }
    b.both(() => { for (let i = 0; i < n; i++) { b.quad(at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1), i % 2 ? g : dim(g, 0.68)); const p = at(i, 1), q = at(i + 1, 1); b.quad(p, q, [q[0], 0.575, 0.12], [p[0], 0.575, 0.12], i % 2 ? dim(g, 0.95) : dim(g, 0.8)); if (i < n) b.quad([at(i, 0)[0], at(i, 0)[1], at(i, 0)[2] + 0.003], [at(i + 1, 0)[0], at(i + 1, 0)[1], at(i + 1, 0)[2] + 0.003], [at(i + 1, 0)[0], at(i + 1, 0)[1] + 0.012, at(i + 1, 0)[2] + 0.001], [at(i, 0)[0], at(i, 0)[1] + 0.012, at(i, 0)[2] + 0.001], wine) } })
    for (let i = 0; i < 4; i++) b.limb([0.13 - i * 0.012, 0.585 - i * 0.004, 0.06 + i * 0.05], [-0.15 + i * 0.03, 0.5 - i * 0.085, 0.285 + i * 0.016], 0.012, 0.019, i % 2 ? dim(g, 0.72) : g, 5) }
  // body: ivory, with the mantle over the left shoulder
  for (let i = 0; i < 12; i++) b.at(0, 0.5, -0.07, () => b.lathe([[0.1, -0.03, 0.8], [0.098, 0.08], [0.118, 0.17], [0.122, 0.235], [0.085, 0.285], [0.04, 0.31]], 1, ivory, (i * tau) / 12, ((i + 1) * tau) / 12), 0, [1.12, 1, 0.78])
  for (const s of [-1, 1]) b.blob(s * 0.052, 0.712, -0.002, 0.06, 0.04, 0.026, ivory, 12)
  b.limb([0.13, 0.8, -0.07], [0.06, 0.5, 0.04], 0.05, 0.075, g, 7, false); b.limb([0.12, 0.8, -0.1], [0.15, 0.46, -0.13], 0.055, 0.08, dim(g, 0.85), 7, false); b.limb([-0.12, 0.53, 0.02], [0.11, 0.54, 0.03], 0.06, 0.06, dim(g, 0.94), 7)
  // arms: sceptre in the raised left hand, thunderbolt in the right
  b.limb([0.145, 0.765, -0.07], [0.255, 0.68, 0.0], 0.043, 0.036, ivory, 8); b.limb([0.255, 0.68, 0.0], [0.29, 0.83, 0.08], 0.035, 0.027, ivory, 8); b.blob(0.292, 0.845, 0.085, 0.03, 0.032, 0.03, ivory, 7)
  b.limb([0.292, 0.02, 0.1], [0.292, 1.12, 0.09], 0.012, 0.012, g, 6); b.at(0.292, 1.12, 0.09, () => { b.blob(0, 0.02, 0, 0.026, 0.026, 0.026, g, 7); eagle(b, g, 0.1) })
  b.limb([-0.145, 0.765, -0.07], [-0.215, 0.63, 0.03], 0.043, 0.036, ivory, 8); b.limb([-0.215, 0.63, 0.03], [-0.17, 0.61, 0.2], 0.035, 0.026, ivory, 8); b.blob(-0.167, 0.62, 0.215, 0.03, 0.026, 0.032, ivory, 7)
  b.at(-0.167, 0.645, 0.22, () => { bolt(b, 0, 0, 0, 0.12, g) }, 0, 1, 0, pi / 2)
  // head: beard, hair in locks, gold oak wreath
  b.limb([0, 0.79, -0.065], [0, 0.865, -0.05], 0.042, 0.04, ivory, 8, false); b.blob(0, 0.905, -0.035, 0.056, 0.074, 0.062, ivory, 10)
  const hair = [0.98, 0.62, 0.2]
  for (let i = 0; i < 9; i++) { const a = pi * 0.5 + (i * pi) / 8; b.blob(cos(a - pi / 2 + pi / 2) * 0.0 + sin(a) * 0.058, 0.9 + 0.012 * (i % 2), -0.04 + cos(a) * 0.055, 0.024, 0.045, 0.024, i % 2 ? hair : dim(hair, 0.8), 5) }
  for (let i = -3; i <= 3; i++) b.limb([i * 0.014, 0.885, 0.018 - abs(i) * 0.006], [i * 0.017, 0.815 + abs(i) * 0.012, 0.02 - abs(i) * 0.005], 0.017, 0.006, i % 2 ? hair : dim(hair, 0.82), 5)
  b.at(0, 0.945, -0.042, () => b.lathe([[0.062, -0.015], [0.055, 0.02], [0.03, 0.04], [0, 0.046]], 10, hair)); b.box(0, 0.888, 0.026, 0.017, 0.036, 0.02, ivory, 'flrd')
  for (const s of [-1, 1]) { b.box(s * 0.024, 0.916, 0.021, 0.016, 0.01, 0.008, night, 'f'); b.box(s * 0.024, 0.93, 0.024, 0.026, 0.007, 0.01, hair, 'flrd') } b.box(0, 0.872, 0.028, 0.026, 0.007, 0.01, wine, 'f')
  for (let i = 0; i < 15; i++) { const a = -2.3 + (i * 4.6) / 14; b.at(sin(a) * 0.064, 0.945, -0.04 + cos(a) * 0.066, () => b.relief([[0.012, -0.004], [0, 0.034], [-0.012, -0.004]], 0.008, i % 2 ? g : dim(g, 0.8), 0.6), a, 1, 0, a > 0 ? -0.5 : 0.5) }
}
function eagle(b, c, s = 1) { // perched, wings half open, about s tall
  b.at(0, 0, 0, () => {
    b.blob(0, 0.42, 0, 0.19, 0.34, 0.2, c, 7); b.blob(0, 0.83, 0.05, 0.12, 0.13, 0.13, c, 6); b.limb([0, 0.82, 0.14], [0, 0.76, 0.27], 0.05, 0.01, gilt, 4)
    for (const e of [-1, 1]) b.both(() => { for (let i = 0; i < 3; i++) b.quad([e * 0.1, 0.62 - i * 0.12, 0], [e * 0.1, 0.4 - i * 0.1, -0.02], [e * (0.62 - i * 0.1), 0.34 - i * 0.14, -0.12], [e * (0.78 - i * 0.14), 0.92 - i * 0.2, -0.12], i % 2 ? dim(c, 0.8) : c) })
    b.both(() => b.quad([-0.08, 0.16, -0.12], [0.08, 0.16, -0.12], [0.14, -0.08, -0.26], [-0.14, -0.08, -0.26], dim(c, 0.8)))
  }, 0, s)
}
// A horse, 1 = height of its back, facing +z, one foreleg raised.
function horse(b, c, i = 0) {
  const n = b.fine ? 7 : 5, m = dim(c, 0.72)
  b.limb([0, 0.82, -0.42], [0, 0.86, 0.4], 0.2, 0.19, c, n); b.limb([0, 0.92, 0.36], [0, 1.32, 0.62], 0.16, 0.1, c, n, false); b.limb([0, 1.36, 0.56], [0, 1.16, 0.86], 0.105, 0.06, c, n)
  for (const s of [-1, 1]) { b.limb([s * 0.11, 0.8, -0.38], [s * 0.12, 0, -0.44], 0.09, 0.045, c, 4, false); const lift = (s > 0) === !(i % 2); b.limb([s * 0.1, 0.8, 0.36], lift ? [s * 0.11, 0.5, 0.62] : [s * 0.11, 0, 0.4], 0.08, 0.045, c, 4, false); if (lift) b.limb([s * 0.11, 0.5, 0.62], [s * 0.11, 0.24, 0.46], 0.045, 0.04, c, 4, false); b.limb([s * 0.05, 1.4, 0.54], [s * 0.06, 1.52, 0.55], 0.035, 0.005, c, 3) }
  b.both(() => { b.quad([0, 1.04, 0.2], [0, 1.0, 0.34], [0, 1.44, 0.6], [0, 1.52, 0.46], m); b.quad([-0.05, 0.9, -0.6], [0.05, 0.9, -0.6], [0.06, 0.3, -0.78], [-0.06, 0.3, -0.78], m) })
}
function chariot(b, team, driver, c) {
  for (let i = 0; i < team; i++) b.at((i - (team - 1) / 2) * 0.52, 0, 0.35 - abs(i - (team - 1) / 2) * 0.12, () => horse(b, i % 2 ? dim(c, 0.88) : c, i), (i - (team - 1) / 2) * 0.12)
  b.limb([0, 0.55, -0.7], [0, 0.7, 0.3], 0.03, 0.03, c, 4, false); b.box(0, 0.42, -1.05, 0.86, 0.07, 0.7, c, 'fblrtd')
  b.both(() => { for (let i = 0; i < 6; i++) { const a = -pi / 2 + (i * pi) / 6, q = a + pi / 6, f = (t) => [sin(t) * 0.42, -1.05 + cos(t) * 0.36]; const [x, z] = f(a), [x2, z2] = f(q); b.quad([x, 0.48, z], [x2, 0.48, z2], [x2, 1.0, z2], [x, 1.0, z], i % 2 ? red : c) } })
  for (const s of [-1, 1]) b.at(s * 0.47, 0.4, -1.05, () => b.both(() => { b.lathe([[0.3, -0.03], [0.4, -0.03], [0.4, 0.03], [0.3, 0.03]], 10, c); for (let i = 0; i < 4; i++) b.box(0, -0.02, 0, 0.06, 0.04, 0.72, c, 'tdlr', (i * pi) / 4) }), 0, 1, 0, pi / 2)
  b.at(0, 0.48, -1.1, () => driver(), 0, 1)
}
// The same for the far version: a standing figure, and a team with its driver, as outlines that still read against the sky.
const farMan = (b, c) => { b.lathe([[0.15, 0], [0.1, 0.5], [0.16, 0.76], [0.04, 0.84]], 4, c); b.lathe([[0.07, 0.84], [0.07, 0.98], [0, 1.02]], 4, c); b.both(() => b.quad([-0.3, 0, 0.1], [-0.26, 0, 0.1], [-0.26, 1.15, 0.1], [-0.3, 1.15, 0.1], c)) }
const farTrophy = (b, c) => { b.lathe([[0.15, 0.3], [0.1, 0.5], [0.15, 0.76], [0.05, 0.84], [0.09, 0.9], [0, 1.06]], 4, c); b.both(() => { for (const s of [-1, 1]) b.quad([s * 0.3, 0.32, 0.04], [s * 0.44, 0.55, 0.04], [s * 0.3, 0.8, 0.04], [s * 0.17, 0.55, 0.04], dim(c, 0.75)) }); b.both(() => b.tri([-0.03, 0, 0], [0.03, 0, 0], [0, 0.4, 0], oak)) }
function farTeam(b, team) {
  for (let i = 0; i < team; i++) b.at((i - (team - 1) / 2) * 0.52, 0, 0.35 - abs(i - (team - 1) / 2) * 0.12, () => {
    const c = i % 2 ? dim(gilt, 0.8) : gilt; b.limb([0, 0.84, -0.5], [0, 0.88, 0.45], 0.2, 0.19, c, 4); b.limb([0, 0.9, 0.36], [0, 1.42, 0.6], 0.16, 0.09, c, 3, false); b.limb([0, 1.44, 0.52], [0, 1.18, 0.88], 0.1, 0.05, c, 3)
    b.both(() => { for (const z of [-0.42, 0.38]) for (const s of [-1, 1]) b.tri([s * 0.16, 0.8, z], [s * 0.04, 0.8, z], [s * 0.1, 0, z], c) })
  }, (i - (team - 1) / 2) * 0.12)
  b.box(0, 0.3, -1.05, 0.9, 0.7, 0.6, dim(gilt, 0.75), 'fblrt'); b.at(0, 0.48, -1.1, () => farMan(b, gilt), 0, 1.55)
}
// Armour on a pole: helmet, breastplate, crossed shields.
function trophy(b, c, blade = red) {
  b.limb([0, 0, 0], [0, 1.0, 0], 0.03, 0.025, oak, 5, false); b.limb([-0.3, 0.72, 0], [0.3, 0.72, 0], 0.02, 0.02, oak, 5)
  b.at(0, 0.62, 0, () => b.lathe([[0.1, -0.2, 0.7], [0.12, 0], [0.15, 0.12], [0.06, 0.2]], 8, c), 0, [1, 1, 0.7]); b.at(0, 0.45, 0, () => b.lathe([[0.15, -0.12, 0.6], [0.11, 0]], 8, blade))
  b.at(0, 0.93, 0, () => b.lathe([[0.09, -0.05], [0.08, 0.03], [0, 0.09]], 8, c)); b.both(() => b.quad([0, 1.0, -0.1], [0, 0.98, 0.08], [0, 1.12, 0.06], [0, 1.14, -0.1], blade))
  for (const s of [-1, 1]) { b.at(s * 0.3, 0.55, 0.02, () => { b.relief(range(8).map((i) => [cos((i * tau) / 8) * 0.12, sin((i * tau) / 8) * 0.2]), 0.05, s > 0 ? c : blade, 0.75) ; b.at(0, 0, 0, () => b.relief(range(8).map((i) => [cos((i * tau) / 8) * 0.12, sin((i * tau) / 8) * 0.2]), 0.03, dim(c, 0.7), 0.75), pi) }, s * 0.5, 1, 0, -s * 0.2); b.limb([s * 0.34, 0.1, -0.04], [s * 0.12, 1.02, -0.04], 0.012, 0.006, c, 3) }
}
const block = (b, x, z, w, h, d, c, cap = 0.18) => { b.box(x, 0, z, w + 0.24, min(0.25, h * 0.25), d + 0.24, dim(c, 0.92), 'fblrt'); b.box(x, 0, z, w, h - cap, d, c, 'fblr'); b.box(x, h - cap, z, w + 0.22, cap, d + 0.22, c, 'fblrtd') }
function fire(b, s = 1) { b.lit(1.6, () => { for (const [x, z, h, r] of [[0, 0, 0.85, 0.24], [0.19, 0.08, 0.52, 0.16], [-0.17, 0.11, 0.58, 0.16], [0.02, -0.2, 0.5, 0.15]]) b.at(x * s, 0, z * s, () => b.lathe([[r * 0.7 * s, 0], [r * s, h * 0.28 * s], [r * 0.5 * s, h * 0.66 * s], [0, h * s]], 5, [C.ember, C.ember, C.flame])) }) }
function candle(b, h) {
  for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.42, 0], [sin(a) * 0.36, 0, cos(a) * 0.36], 0.05, 0.06, bronze, 4, false) }
  b.lathe([[0.07, 0.35], [0.05, h * 0.5], [0.1, h * 0.52], [0.05, h * 0.55], [0.06, h - 0.2], [0.26, h], [0.3, h + 0.1], [0, h + 0.06]], 7, [bronze, gilt, gilt, bronze, bronze, gilt, bronze])
  b.at(0, h + 0.05, 0, () => fire(b, 0.7))
}
// ---------------------------------------------------------------------------------------------- the temple
// Tuscan column: round plinth and torus, the lowest third smooth and the rest in sixteen flutes, all in white stucco; a plain round cushion under a square slab.
function column(b) {
  const r = D.r, t = r * 0.75, base = r, cap = r, L = b.level, third = 5.2, at = (y) => r + (t - r) * ((y - base) / (H - base - cap)) ** 1.5
  const n = [6, 10, 18][L]
  if (L) b.lathe([[r * 1.4, 0], [r * 1.4, base * 0.45], [r * 1.42, base * 0.5, 0.75], [r * 1.42, base * 0.78], [r * 1.14, base * 0.92, 0.7], [r * 1.04, base]], n, pale)
  else b.lathe([[r * 1.4, 0], [r * 1.1, base]], n, pale)
  if (!L) b.lathe([[r, base, 0.85], [t, H - cap]], n, cream)
  else b.lathe([[r, base, 0.85], [at(third), third], ...(L < 2 ? [[t, H - cap]] : [])], n, cream)
  if (L === 2) b.shaft(at(third), t, H - cap - third, 16, cream, { sharp: true, rings: 0, deep: 0.12, y: third })
  const y = H - cap
  if (L) b.lathe([[t * 1.0, y, 0.7], [t * 1.1, y + 0.04], [t * 1.02, y + 0.12, 0.8], [t * 1.02, y + cap * 0.33], [t * 1.2, y + cap * 0.42], [r * 1.12, y + cap * 0.66]], n, [gilt, gilt, cream, red, cream])
  b.box(0, L ? y + cap * 0.66 : y, 0, r * 2.3, L ? cap * 0.34 : cap, r * 2.3, cream, 'fblrd')
}
const curve = (cx, cy, rx, ry, a0, a1, n) => range(n).map((i) => { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; return [cx + cos(p) * rx, cy + sin(p) * ry, cx + cos(q) * rx, cy + sin(q) * ry] })
const O = curve(0.46, 0.5, 0.38, 0.47, 0, tau, 10)
const ABC = { // letters in strokes: [width, [[x, y, x, y] ...]] in units of their height
  Q: [0.92, [...O, [0.5, 0.16, 0.92, -0.16]]], L: [0.54, [[0.08, 0, 0.08, 1], [0.08, 0.04, 0.5, 0.04]]], V: [0.8, [[0.04, 1, 0.4, 0], [0.4, 0, 0.76, 1]]], T: [0.7, [[0.35, 0, 0.35, 0.96], [0.02, 0.96, 0.68, 0.96]]], A: [0.8, [[0.04, 0, 0.4, 1], [0.4, 1, 0.76, 0], [0.2, 0.36, 0.6, 0.36]]],
  I: [0.18, [[0.09, 0, 0.09, 1]]], S: [0.56, [...curve(0.28, 0.73, 0.2, 0.24, pi * 0.2, pi * 1.5, 5), ...curve(0.28, 0.25, 0.2, 0.24, pi / 2, -pi * 0.8, 5)]], F: [0.54, [[0.08, 0, 0.08, 1], [0.08, 0.96, 0.5, 0.96], [0.08, 0.52, 0.42, 0.52]]], N: [0.8, [[0.08, 0, 0.08, 1], [0.08, 1, 0.72, 0], [0.72, 0, 0.72, 1]]], C: [0.8, curve(0.46, 0.5, 0.38, 0.47, pi * 0.26, pi * 1.74, 7)], '·': [0.24, [[0.12, 0.44, 0.12, 0.58]]],
}
function words(b, map, text, h, width, color) {
  const L = [...text].map((c) => ABC[c]), sum = L.reduce((s, l) => s + l[0], 0) * h, space = (width - sum) / (L.length - 1)
  let x = -width / 2
  for (const [w, strokes] of L) { for (const [p, q, r, s] of strokes) { if (b.fine) bar(b, map, x + p * h, q * h, x + r * h, s * h, 0.13 * h, 0.05, color); else break } if (!b.fine) panel(b, map, x, x + w * h * 0.8, h * 0.1, h * 0.9, 0.05, color); x += w * h + space }
}
// Painted palm leaf, flat on a wall map, w by h, its foot at (u, v).
function anthemion(b, map, u, v, w, h, c, d = c) { for (let i = 0; i < 5; i++) { const a = ((i - 2) * pi) / 5.4, l = h * (i === 2 ? 1 : i % 2 ? 0.9 : 0.62), P = (r, o) => map(u + (sin(a) * r + cos(a) * o) * (w / h), v + cos(a) * r - sin(a) * o, 0.05); b.quad(P(l * 0.12, 0), P(l * 0.7, h * 0.11), P(l, 0), P(l * 0.7, -h * 0.11), i % 2 ? d : c) } }
// The beams, painted frieze and cornice along one side: map faces out, len wide.
function order(b, map, len, { rich = true, name } = {}) {
  const L = b.level, l = len / 2, q = (v0, v1, h, c, k = 1) => panel(b, map, -l - h, l + h, v0, v1, h, c, k)
  // three squared timbers, their joints open, boarded and painted
  q(Y.top, Y.beam, 0, oak); if (L) for (const [i, c] of [wine, red, wine].entries()) q(Y.top + 0.05 + i * 0.49, Y.top + 0.47 + i * 0.49, 0.05, name ? wine : c)
  if (name) { q(Y.top + 0.05, Y.beam - 0.05, 0.08, wine); words(b, (u, v, h) => map(u, v + Y.top + 0.27, h + 0.09), 'Q·LVTATIVS·Q·F·Q·N·CATVLVS', 1.0, 27, gilt) }
  if (L) for (const y of [Y.top, Y.beam - 0.08]) q(y, y + 0.1, 0.12, gilt, 0.95)
  q(Y.beam, Y.frieze, 0.04, navy)
  if (L === 2 && rich) { const n = Math.round(len / 1.7); for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * len) / n; anthemion(b, map, u, Y.beam + 0.12, 1.1, 0.86, i % 2 ? cream : gilt, i % 2 ? pale : giallo) } }
  else if (L) { const n = Math.round(len / 3.4); for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * len) / n; panel(b, map, u - 0.5, u + 0.5, Y.beam + 0.2, Y.frieze - 0.2, 0.06, i % 2 ? cream : gilt) } }
  q(Y.frieze, Y.roof + 0.55, 0.14, cream); if (L) { q(Y.frieze, Y.frieze + 0.16, 0.2, red); b.quad(map(-l - 0.2, Y.frieze, 0.2), map(-l, Y.frieze, 0), map(l, Y.frieze, 0), map(l + 0.2, Y.frieze, 0.2), dim(red, 0.6)) }
}
function temple(b) {
  const L = b.level
  // ---- podium: tufa cased in white stucco, a moulding at the foot and the head, paving on top
  for (const [m, l, s] of [[E(X), Z, 'r'], [W(-X), Z, 'l'], [K(-Z), X, 'b']]) ashlar(b, m, -l, l, 0.55, P - 0.55, cream, { rows: 0.92 })
  for (const s of [-1, 1]) ashlar(b, F(Z), s > 0 ? D.stair + D.wing : -X, s > 0 ? X : -D.stair - D.wing, 0.55, P - 0.55, cream, { rows: 0.92 })
  b.frame(L ? [[0.34, 0], [0.34, 0.2], [0.26, 0.3, 0.8], [0.3, 0.4], [0.0, 0.56, 0.8]] : [[0.3, 0], [0, 0.56]], -X, X, -Z, Z, pale, L === 2 ? 5 : 90)
  b.frame(L ? [[0, P - 0.56, 0.7], [0.12, P - 0.44], [0.14, P - 0.3, 0.8], [0.36, P - 0.2], [0.36, P], [-0.4, P]] : [[0, P - 0.5, 0.7], [0.36, P - 0.2], [0.36, P], [-0.4, P]], -X, X, -Z, Z, pale, L === 2 ? 5 : 90)
  if (L === 2) for (const [x0, x1, z0, z1] of [[-X, X, D.front, Z], [-X, -D.side[1] - D.wall, -Z, D.front], [D.side[1] + D.wall, X, -Z, D.front], [-D.side[1] - D.wall, D.side[1] + D.wall, -Z, D.rear]]) { const nx = max(1, Math.round((x1 - x0) / 3.1)), nz = max(1, Math.round((z1 - z0) / 3.1)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) panel(b, up(P), x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, -z1 + ((z1 - z0) * j) / nz, -z1 + ((z1 - z0) * (j + 1)) / nz, 0.002, b.jit((i + j) % 2 ? pale : trim, 0.05)) }
  else panel(b, up(P), -X, X, -Z, Z, 0.002, pale)
  // ---- the great stair between two blocks
  const w = D.stair, n = D.steps, h = P / n, end = Z + (n - 1) * D.tread, cuts = L === 2 ? 5 : 1
  if (L) for (let i = 0; i < n; i++) for (let k = 0; k < cuts; k++) { const y = P - h * (i + 1), z = Z + i * D.tread, x0 = -w + (2 * w * k) / cuts, x1 = x0 + (2 * w) / cuts, c = b.jit(pale, 0.05); b.quad([x0, y, z], [x1, y, z], [x1, y + h, z], [x0, y + h, z], dim(c, 0.78)); if (i < n - 1) b.quad([x0, y, z + D.tread], [x1, y, z + D.tread], [x1, y, z], [x0, y, z], c) }
  else for (let i = 0; i < 5; i++) { const y = P * (1 - (i + 1) / 5), z = Z + ((end - Z) * i) / 4; b.quad([-w, y, z], [w, y, z], [w, y + P / 5, z], [-w, y + P / 5, z], dim(pale, 0.78)); if (i < 4) b.quad([-w, y, z + (end - Z) / 4], [w, y, z + (end - Z) / 4], [w, y, z], [-w, y, z], pale) }
  for (const s of [-1, 1]) {
    const x = s * (w + D.wing / 2), zm = (Z + end) / 2 + 0.15, d = end - Z + 0.3
    ashlar(b, (u, v, q) => [x + u, v, zm + d / 2 + q], -D.wing / 2, D.wing / 2, 0, P - 0.35, cream, { rows: 0.92 }); for (const e of [-1, 1]) ashlar(b, (u, v, q) => [x + e * (D.wing / 2 + q), v, zm - e * u], -d / 2, d / 2, 0, P - 0.35, cream, { rows: 0.92 })
    b.box(x, P - 0.35, zm, D.wing + 0.5, 0.35, d + 0.3, pale, 'flrtd'); if (L) b.box(x, 0, zm, D.wing + 0.4, 0.4, d + 0.2, pale, 'flrt')
    if (L === 2) for (const [i, u] of [-1.25, 0, 1.25].entries()) tablet(b, (p, v, q) => [s * 24 + p, v, Z + q], u * 1.15, 0.95, 1.15, 1.75, i)
    if (L === 2) for (let i = 0; i < 5; i++) tablet(b, s > 0 ? E(X) : W(-X), s * -(26 - i * 2.4), 0.95, 1.5, 1.8, i + 3)
  }
  // ---- 24 columns: three rows of six, then three down each side
  for (const x of D.xs) D.zs.forEach((z, j) => { if (j < D.rows || abs(x) > 20) b.at(x, P, z, () => column(b)) })
  // ---- the building of the three rooms
  const sx = D.side[1] + D.wall, holes = D.doors.map((q) => [q.x - q.w, q.x + q.w, P, P + q.h]), top = Y.top + 0.9
  const wash = (m, a, c, hs = []) => { skin(b, m, a, c, P, P + 1.5, wine, { holes: hs, du: L === 2 ? 3 : 90, dv: 2, foot: 0.8, vary: 0.03 }); ashlar(b, m, a, c, P + 1.5, top, cream, { holes: hs, rows: 1.25, len: 2.7 }); if (L) skin(b, (u, v, q) => m(u, v, q + 0.06), a, c, P + 1.5, P + 1.72, gilt, { holes: hs, du: 60, dv: 1 }) }
  wash(F(D.front), -sx, sx, holes); wash(E(sx), -D.front, -D.back, []); wash(W(-sx), D.back, D.front, [])
  for (const s of [-1, 1]) wash(F(D.back), s > 0 ? sx : -B.x, s > 0 ? B.x : -sx)
  wash(K(D.rear), -B.x, B.x); for (const s of [-1, 1]) wash(s > 0 ? E(B.x) : W(-B.x), s > 0 ? -D.back : D.rear, s > 0 ? -D.rear : D.back)
  const flat = (x, m, w2 = 1.9) => { panel(b, m, x - w2 / 2, x + w2 / 2, P, Y.top - 0.9, 0.16, cream); if (L) { for (const e of [-1, 1]) { const t = [m(x + e * w2 / 2, P, 0), m(x + e * w2 / 2, P, 0.16), m(x + e * w2 / 2, Y.top - 0.9, 0.16), m(x + e * w2 / 2, Y.top - 0.9, 0)]; if (e < 0) t.reverse(); b.quad(...t, dim(cream, 0.75)) } panel(b, m, x - w2 / 2 - 0.12, x + w2 / 2 + 0.12, P, P + 0.6, 0.26, pale) } panel(b, m, x - w2 / 2 - 0.15, x + w2 / 2 + 0.15, Y.top - 0.9, Y.top, 0.26, pale) } // flat pillars on the back wall, one behind each column
  if (L) { for (const x of D.xs) flat(x, K(D.rear)); for (const s of [-1, 1]) for (const x of [6, 15]) flat(s * x, F(D.front)) }
  if (L) backWall(b)
  // doors: deep frames, a cornice, jambs through the wall
  for (const q of D.doors) {
    const y = P + q.h, z = D.front, j = 0.5 + q.w * 0.06
    for (const s of [-1, 1]) { if (L) b.box(q.x + s * (q.w + j / 2), P, z + 0.12, j, q.h, 0.24, marble, 'flr'); const f = [[q.x + s * q.w, P, z], [q.x + s * q.w, P, D.inner], [q.x + s * q.w, y, D.inner], [q.x + s * q.w, y, z]]; if (s < 0) f.reverse(); b.quad(...f, pale) }
    b.quad([q.x - q.w, y, D.inner], [q.x + q.w, y, D.inner], [q.x + q.w, y, z], [q.x - q.w, y, z], dim(pale, 0.7)); b.quad([q.x - q.w, P + 0.01, z], [q.x + q.w, P + 0.01, z], [q.x + q.w, P + 0.01, D.inner], [q.x - q.w, P + 0.01, D.inner], 0x8b6f5c)
    if (L) { b.box(q.x, y, z + 0.15, 2 * (q.w + j), j, 0.3, marble, 'flrtd'); b.box(q.x, y + j, z + 0.1, 2 * (q.w + j), 0.5, 0.2, porph, 'flr'); b.box(q.x, y + j + 0.5, z + 0.35, 2 * (q.w + j) + 0.7, 0.35, 0.7, marble, 'flrtd') }
    if (!L) panel(b, F(z), q.x - q.w, q.x + q.w, P, y, 0.02, 0x6b4224)
  }
  // ---- ceiling of the porch and the side walks, hung on timbers running over every row
  const cy = Y.top + 0.9
  if (L === 2) { coffers(b, -B.x + 1, B.x - 1, D.front, B.f - 1, cy, 14, 8, oak, night, gilt, { rim: 0.26 }); for (const s of [-1, 1]) coffers(b, s > 0 ? sx : -B.x + 1, s > 0 ? B.x - 1 : -sx, D.back, D.front, cy, 2, 8, oak, night, gilt, { rim: 0.26 }) }
  else b.quad([-B.x, cy, D.rear], [B.x, cy, D.rear], [B.x, cy, B.f], [-B.x, cy, B.f], dim(oak, 0.8))
  const t = 2, beam = (x, z, w2, d2, f) => b.box(x, Y.top, z, w2, 0.9, d2, oak, f)
  if (L) for (const x of [-15, -6, 6, 15]) beam(x, (D.front + B.f - t) / 2, 1.5, B.f - t - D.front, 'lrd')
  if (L) for (const j of [1, 2]) beam(0, D.zs[j], 2 * B.x - 2 * t, 1.5, 'fbd')
  for (const s of [-1, 1]) b.box(s * (B.x - t / 2), Y.top, (B.f + D.rear) / 2, t, 1.5, B.f - D.rear, oak, s > 0 ? 'ld' : 'rd'); b.box(0, Y.top, B.f - t / 2, 2 * B.x, 1.5, t, oak, 'bd')
  order(b, F(B.f), 2 * B.x, { name: true }); order(b, K(B.b), 2 * B.x, { rich: false }); const zm = (B.f + B.b) / 2, len = B.f - B.b
  order(b, (u, v, h) => [B.x + h, v, zm - u], len); order(b, (u, v, h) => [-B.x - h, v, zm + u], len)
  roof(b); front(b)
  // ---- between the middle four columns: garlands and gilt discs, as on the coin of 43 BC
  if (L) for (const [x, w2] of [[-10.5, 6.7], [0, 9.7], [10.5, 6.7]]) b.at(x, Y.top - 0.1, D.zs[0] + 0.1, () => b.both(() => {
    b.at(0, 0, 0, () => garland(b, w2, 1.9, 0.42, [0x5c7a3a, 0x6f8a3c, 0x5c7a3a, 0x64823a, giallo], L === 2 ? 14 : 6)); if (L === 2) b.at(0, 0, 0, () => garland(b, w2, 1.9, 0.42, [0x5c7a3a, 0x6f8a3c], 8), pi)
    b.limb([0, -1.6, 0.05], [0, -2.9, 0.05], 0.03, 0.03, gilt, 4, false); for (const r of L === 2 ? [0, pi] : [0]) b.at(0, -3.5, 0.05, () => b.relief(range(14).map((i) => [cos((i * tau) / 14) * 0.8, sin((i * tau) / 14) * 0.8]), 0.16, gilt, 0.8), r)
    for (const s of [-1, 1]) for (const e of [0, 0.25]) b.quad([s * w2 / 2 - 0.12, 0, 0.1], [s * w2 / 2 + 0.12, 0, 0.1], [s * (w2 / 2 - e) + 0.14, -1.9 - e, 0.1], [s * (w2 / 2 - e) - 0.14, -1.9 - e, 0.1], e ? wine : red)
  }))
  if (L === 2) for (const s of [-1, 1]) for (const x of [3.8]) { b.at(s * x, P, D.front + 1.5, () => candle(b, 3.1)); lamp(b, s * x, P + 3.5, D.front + 1.5, 2.4, 1.1) }
  if (L === 2) for (const s of [-1, 1]) lamp(b, s * (w + D.wing / 2), 1.75, end + 1.35, 1.6, 1.1)
}
// Between the flat pillars of the back wall: a painted field with a hung shield or a wreath, rain streaks, bare tufa where the stucco has dropped, bronze tablets on the podium.
function backWall(b) {
  const m = K(D.rear), L = b.level, bays = D.xs.slice(1).map((x, i) => [-x + 1.35, -D.xs[i] - 1.35])
  for (const [i, [a, c]] of bays.entries()) {
    const w = (c - a) / 2 - 0.35, u = (a + c) / 2, heart = i % 2 ? 0xd9a648 : red
    framed(b, m, u - w, u + w, P + 3.0, P + 11.2, wine, heart, 0.3, 0.03); if (L < 2) continue
    for (const [t, col] of [[0.62, gilt], [0.74, heart]]) panel(b, m, u - w + t, u + w - t, P + 3.0 + t, P + 11.2 - t, 0.065 + t * 0.03, col)
    b.at(...m(u, P + 7.4, 0.09), () => {
      const ring = (q, n = 14) => range(n).map((k) => [cos((k * tau) / n) * q, sin((k * tau) / n) * q])
      if (i % 2) { for (let k = 0; k < 18; k++) { const e = (k * tau) / 18; b.at(cos(e) * 1.25, sin(e) * 1.25, 0.02, () => b.relief([[0.2, -0.12], [0.06, 0.42], [-0.2, -0.12]], 0.12, k % 2 ? 0x5c7a3a : 0x7d9444, 0.6), 0, 1, 0, e) } for (const q of [-1, 1]) b.quad([q * 0.3 - 0.12, -1.3, 0.12], [q * 0.3 + 0.12, -1.3, 0.12], [q * 0.62 + 0.14, -2.5, 0.06], [q * 0.62 - 0.14, -2.5, 0.06], cream) }
      else { b.relief(ring(1.5), 0.26, bronze, 0.86); b.at(0, 0, 0.2, () => b.relief(ring(0.95), 0.16, gilt, 0.8)); b.at(0, 0, 0.32, () => b.relief(ring(0.4, 10), 0.2, bronze, 0.6)) }
    }, pi)
    panel(b, m, u - w, u + w, P + 12.0, P + 12.25, 0.03, wine); for (let k = 0; k < 6; k++) anthemion(b, m, u + ((k - 2.5) * w) / 3, P + 12.45, 1.0, 1.2, k % 2 ? 0x3f6d56 : wine, k % 2 ? 0x5c8a64 : red)
    for (let k = 0; k < 5; k++) { const x = a + 0.2 + b.rand() * (c - a - 0.6), l = 0.8 + b.rand() * 1.6; b.quad(m(x + 0.05, Y.top - 0.9 - l, 0.012), m(x + 0.2, Y.top - 0.9 - l, 0.012), m(x + 0.36, Y.top - 0.9, 0.012), m(x - 0.1, Y.top - 0.9, 0.012), dim(cream, 0.8)) }
    const x = a + (c - a) * [0.24, 0.8, 0.12, 0.62, 0.35][i], q = [[-1.0, 0.1], [-0.2, -0.05], [0.7, 0.15], [1.05, 0.6], [0.35, 0.95], [-0.6, 0.85]]; for (let k = 1; k < 5; k++) b.tri(...[q[0], q[k], q[k + 1]].map(([e, f]) => m(x + e, P + 1.85 + f, 0.012)), k % 2 ? tufa2 : tufa)
  }
  if (L === 2) for (let i = 0; i < 13; i++) tablet(b, K(-Z), -21.6 + i * 3.6, 0.95, [1.5, 1.1, 1.9][i % 3], 1.75, i)
}
function tablet(b, m, u, v, w, h, i) { // a bronze law tablet, its text as darker lines
  panel(b, m, u - w / 2, u + w / 2, v, v + h, 0.07, i % 3 ? bronze : verdigris); panel(b, m, u - w / 2 - 0.07, u + w / 2 + 0.07, v - 0.07, v + h + 0.07, 0.035, dark)
  for (let k = 0; k < 6; k++) panel(b, m, u - w * 0.4, u + w * (0.4 - ((k * 7 + i * 3) % 5) * 0.05), v + h * (0.12 + k * 0.13), v + h * (0.17 + k * 0.13), 0.085, dim(bronze, 0.55))
}
function roof(b) {
  const L = b.level, za = R.b, zb = R.f, l = zb - za, shades = [gilt, dim(gilt, 0.86), dim(gilt, 0.94), dim(gilt, 0.76)]
  for (const s of [1, -1]) {
    const map = s > 0 ? (u, t, h) => [R.x * (1 - t), R.y + S * R.x * t + h, zb - l * u] : (u, t, h) => [-R.x * (1 - t), R.y + S * R.x * t + h, za + l * u]
    if (L === 2) b.tiles(map, 29, 10, shades, { cover: 0.36, high: 0.2, lip: 0.09 })
    else { const n = L ? 12 : 1; for (let i = 0; i < n; i++) b.quad(map(i / n, 0, 0.1), map((i + 1) / n, 0, 0.1), map((i + 1) / n, 1, 0.1), map(i / n, 1, 0.1), dim(gilt, i % 2 ? 0.84 : 0.94)) }
    // the eaves from below: boards sloping out over the beam, rafters with gilt ends
    const m = s > 0 ? (z, x, y) => [x, y, z] : (z, x, y) => [-x, y, -z + za + zb], under = (x) => roofY(x) - 0.42
    b.quad(m(za, B.x, under(B.x)), m(za, R.x, under(R.x)), m(zb, R.x, under(R.x)), m(zb, B.x, under(B.x)), oak); b.quad(m(zb, R.x, under(R.x)), m(za, R.x, under(R.x)), m(za, R.x, R.y + 0.12), m(zb, R.x, R.y + 0.12), red)
    if (L === 2) { const n = 32; for (let i = 0; i < n; i++) { const z = za + 1.9 + ((l - 4.3) * (i + 0.5)) / n; b.at(s * B.x, under(B.x), z, () => { b.box(1.2, -0.3, 0, 2.4, 0.3, 0.42, dark, 'fbrd') ; b.box(2.42, -0.28, 0, 0.04, 0.26, 0.36, gilt, 'r') }, 0, [s, 1, 1], 0, -s * Math.atan(S)) } }
    if (L) { const n = L === 2 ? 34 : 12; for (let i = 0; i < n; i++) b.at(s * (R.x + 0.04), R.y - 0.05, za + (l * (i + 0.5)) / n, () => (L === 2 ? i % 4 === 2 ? (b.at(0, -0.05, 0.02, () => lionHead(b, 0.3, gilt)), disc(b, (u, v, h) => [-u, v, -h], 0, 0, 0.36, 0.0, giallo, 6)) : (b.antefix(0.62, 0.85, 0.16, i % 2 ? cream : giallo), b.quad([0.34, 0, -0.02], [-0.34, 0, -0.02], [-0.2, 0.75, -0.02], [0.2, 0.75, -0.02], i % 2 ? cream : giallo)) : b.both(() => b.quad([-0.4, 0, 0], [0.4, 0, 0], [0.2, 0.85, 0], [-0.2, 0.85, 0], i % 2 ? cream : giallo))), (s * pi) / 2) }
  }
  b.at(0, R.top + 0.02, za, () => b.both(() => b.lathe([[0.42, 0], [0.42, l]], L === 2 ? 6 : 3, gilt, pi / 2, (3 * pi) / 2)), 0, 1, pi / 2)
  // the small hole over the stone of Terminus, framed
  if (L) b.at(D.stone.x, roofY(D.stone.x) + 0.25, D.stone.z, () => { b.frame([[0, 0], [0, 0.3], [-0.25, 0.3], [-0.3, 0.02]], -0.8, 0.8, -0.8, 0.8, bronze, 9); b.quad([-0.6, 0.06, 0.6], [0.6, 0.06, 0.6], [0.6, 0.06, -0.6], [-0.6, 0.06, -0.6], black) }, 0, 1, 0, Math.atan(S))
}
function front(b) { // both gables, with what stands on and under them
  const L = b.level, x0 = B.x + 0.1, tan = (z, s) => (u, v, h) => [s * u, v, z + s * h]
  for (const s of [1, -1]) {
    const zw = s > 0 ? B.f + 0.14 : B.b - 0.14, edge = s > 0 ? R.f : R.b, m = tan(zw, s), y0 = Y.roof + 0.55, n = [1, 6, 12][L], out = abs(edge - zw)
    for (let i = -n; i < n; i++) { const a = (i / n) * x0, c = ((i + 1) / n) * x0, t = (u) => max(Y.roof, roofY(u) - 0.42); b.quad(m(a, Y.roof, 0), m(c, Y.roof, 0), m(c, t(c), 0), m(a, t(a), 0), s > 0 ? navy : cream) }
    for (const e of [-1, 1]) {
      // the overhang from below, and the raking board with its painted blocks
      const p = (q, h, k) => m(e * q, roofY(q) - k, h), fix = (l) => (e > 0 ? l : l.reverse())
      b.quad(...fix([p(R.x, 0, 0.42), p(R.x, out, 0.42), p(0, out, 0.42), p(0, 0, 0.42)]).reverse(), oak)
      const band = (k0, k1, h, c) => b.quad(...fix([p(R.x, h, k0), p(R.x, h, k1), p(0, h, k1), p(0, h, k0)]), c)
      band(0.95, -0.12, out, red); if (L) { band(0.86, 0.72, out + 0.04, gilt); band(0.02, -0.3, out + 0.12, cream); b.quad(...fix([p(R.x, out + 0.12, -0.3), p(R.x, out - 0.5, -0.3), p(0, out - 0.5, -0.3), p(0, out + 0.12, -0.3)]), cream) }
      b.quad(...fix([p(R.x, out, 0.95), p(R.x, out - 0.3, 0.95), p(0, out - 0.3, 0.95), p(0, out, 0.95)]).reverse(), dim(red, 0.6)); b.quad(...fix([p(R.x, out - 0.3, 0.42), p(R.x, out - 0.3, 0.95), p(0, out - 0.3, 0.95), p(0, out - 0.3, 0.42)]).reverse(), dim(red, 0.7))
      if (L === 2) for (let i = 0; i < 17; i++) { const q = 1.2 + i * 1.6; b.at(...m(e * q, roofY(q) - 0.62, out + 0.02), () => { b.at(0, 0, 0, () => b.relief(i % 2 ? [[0.42, -0.02], [0, 0.4], [-0.42, -0.02], [0, 0.12]] : range(8).map((k) => [cos((k * tau) / 8) * 0.28, 0.2 + sin((k * tau) / 8) * 0.28]), 0.08, i % 2 ? gilt : cream, 0.65)) }, s > 0 ? 0 : pi, 1, 0, -e * s * Math.atan(S) * s) }
    }
    // a ledge across the foot of the gable, tiled
    const lo = Y.roof, d = s > 0 ? 1.5 : 0.8
    b.quad(m(-x0 - 0.4, lo - 0.12, d), m(x0 + 0.4, lo - 0.12, d), m(x0 + 0.4, lo + 0.2, d), m(-x0 - 0.4, lo + 0.2, d), cream); b.quad(m(-x0 - 0.4, lo + 0.2, d), m(x0 + 0.4, lo + 0.2, d), m(x0 + 0.4, lo + 0.62, 0), m(-x0 - 0.4, lo + 0.62, 0), gilt); b.quad(m(-x0 - 0.4, lo - 0.12, 0), m(x0 + 0.4, lo - 0.12, 0), m(x0 + 0.4, lo - 0.12, d), m(-x0 - 0.4, lo - 0.12, d), oak)
    for (const e of [-1, 1]) { const q = [m(e * (x0 + 0.4), lo - 0.12, 0), m(e * (x0 + 0.4), lo - 0.12, d), m(e * (x0 + 0.4), lo + 0.2, d), m(e * (x0 + 0.4), lo + 0.62, 0)]; b.quad(...(e > 0 ? q.reverse() : q), cream) }
    if (L === 2 && s > 0) for (let i = 0; i < 30; i++) b.at(...m(-24.6 + (i * 49.2) / 29, lo + 0.16, d + 0.02), () => b.antefix(0.6, 0.72, 0.13, i % 2 ? cream : red))
    if (s < 0 && L) b.at(...m(0, Y.roof + 4, 0.02), () => b.relief(range(16).map((i) => [cos((i * tau) / 16) * 1.6, sin((i * tau) / 16) * 1.6]), 0.3, gilt, 0.8), pi)
  }
  // ---- in the front gable: the thunderbolt of the coin of 78 BC, winged, between eagles, and gilt shields running out to the corners
  const z = B.f + 0.16, y = Y.roof + 0.9
  b.at(0, y + 3.1, z, () => {
    for (const s of [-1, 1]) { for (const e of L ? [-0.42, 0, 0.42] : [0]) b.at(0, 0, 0, () => b.relief(L ? [[0.34, 0.5], [0.44, 1.5], [0, 3.0], [-0.44, 1.5], [-0.34, 0.5]] : [[0.7, 0.4], [0, 3], [-0.7, 0.4]], 0.4, e ? dim(gilt, 0.85) : gilt, 0.6), 0, 1, 0, s > 0 ? e : pi + e)
      if (L) for (let i = 0; i < 4; i++) b.at(s * 0.3, 0.3 - i * 0.28, 0.05, () => b.relief(s > 0 ? [[3.7 - i * 0.5, 0.3], [2.6 - i * 0.35, 0.5], [0, 0.22], [0, -0.1], [2.8 - i * 0.4, 0.05]] : [[-2.8 + i * 0.4, 0.05], [0, -0.1], [0, 0.22], [-2.6 + i * 0.35, 0.5], [-3.7 + i * 0.5, 0.3]], 0.34 - i * 0.04, i % 2 ? pale : cream, 0.7), 0, 1, 0, s * (0.24 - i * 0.16)) }
    b.relief(range(10).map((i) => [cos((i * tau) / 10) * 0.62, sin((i * tau) / 10) * 0.62]), 0.6, gilt, 0.7)
  }, 0, 1.0)
  if (L) for (const s of [-1, 1]) {
    b.at(s * 6.6, y, z + 0.35, () => eagle(b, dim(gilt, 0.8), 3.6), -s * 0.12)
    for (const [i, x] of [10.8, 14.2, 17.1, 19.5].entries()) { const r = 1.55 - i * 0.29; b.at(s * x, y + r - 0.1, z, () => { b.relief(range(14).map((k) => [cos((k * tau) / 14) * r, sin((k * tau) / 14) * r]), 0.3, i % 2 ? gilt : red, 0.84); b.at(0, 0, 0.2, () => b.relief(range(8).map((k) => [cos((k * tau) / 8) * r * 0.4, sin((k * tau) / 8) * r * 0.4]), 0.25, i % 2 ? red : gilt, 0.7)) }) }
  }
  // ---- eagles of old oak that seem to carry the gable, one over each column
  if (L) for (const x of D.xs) b.at(x, Y.beam + 0.1, B.f + 0.75, () => { b.box(0, -0.22, -0.3, 0.6, 0.22, 0.8, oak, 'flrtd'); eagle(b, 0xb06f3a, 1) }, 0, [1.85, 1.5, 1.2])
  // ---- on the roof: Jupiter's four-horse chariot, an armed figure each side of it, a pair of horses at each corner
  const ry = R.top + 0.15, rz = R.f - 2.95, brz = gilt // set back behind the raking cornice
  const base = (x, w, d, yb) => { b.box(x, yb - 1.2, rz, w, 1.7, d, pale, 'fblrt') }
  base(0, 6.2, 4.6, ry); if (!L) b.at(0, ry + 0.5, rz + 0.7, () => farTeam(b, 4), 0, 2.15)
  else b.at(0, ry + 0.5, rz + 0.7, () => chariot(b, 4, () => b.at(0, 0, 0, () => figure(b, brz, gilt, red, 'zeus', L === 2 ? 10 : 6), 0, 1.55), brz), 0, 2.15)
  for (const s of [-1, 1]) {
    const x = s * 5.4, yb = roofY(5.4) + 0.3
    b.box(x, yb - 0.6, rz, 1.4, 1.1, 1.4, pale, 'fblrt'); if (!L) b.at(x, yb + 0.5, rz, () => farMan(b, bronze), 0, 3); else b.at(x, yb + 0.5, rz, () => { figure(b, brz, bronze, wine, '', L === 2 ? 9 : 6); b.limb([-0.27, 0, 0.17], [-0.27, 1.25, 0.17], 0.014, 0.01, gilt, 4); b.at(0.26, 0.5, 0.16, () => b.relief(range(10).map((i) => [cos((i * tau) / 10) * 0.17, sin((i * tau) / 10) * 0.17]), 0.05, gilt, 0.8)) }, 0, 3)
    const cx = s * (R.x - 3), cyb = roofY(R.x - 3) + 0.4
    b.box(cx, cyb - 1.4, rz, 3.6, 1.9, 4.2, pale, 'fblrt'); if (!L) b.at(cx, cyb + 0.5, rz + 0.5, () => farTeam(b, 2), 0, 1.75)
    else b.at(cx, cyb + 0.5, rz + 0.5, () => chariot(b, 2, () => figure(b, brz, brz, brz, 'victory', L === 2 ? 8 : 6), dim(gilt, 0.92)), 0, 1.75)
  }
}
// ---------------------------------------------------------------------------------------------- the terrace
const T = D.terrace
function terrace(b) {
  const L = b.level
  // paving: travertine slabs in lanes, a red-brown band leading from the road to the steps
  const cell = L === 2 ? 3.25 : 65, nx = Math.round((2 * T.x) / cell), nz = L === 2 ? 28 : 1
  if (L === 2) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x0 = -T.x + i * cell, z0 = T.back + (j * 90) / nz, z1 = z0 + 90 / nz
    if (x0 >= -X - 0.1 && x0 + cell <= X + 0.1 && z0 > -Z && z1 < Z) continue
    const off = 0
    panel(b, up(0), x0 + off, x0 + cell, -z1, -z0, 0, b.jit((i * 3 + j) % 4 ? slab : mix(slab, trim, 0.5), 0.06))
  } else panel(b, up(0), -T.x, T.x, -T.front, -T.back, 0, slab)
  // parapet with posts, open where the road and the stairs arrive
  const sides = { front: [F, T.front, 1], back: [K, T.back, -1], right: [E, T.x, -1], left: [W, -T.x, 1] } // the last: which way u runs along x or z
  const along = ({ edge, from, to }) => { const [m, at, k] = sides[edge]; return [m, at, min(from * k, to * k), max(from * k, to * k)] }
  for (const [m, at, u0, u1] of parapet.map(along)) {
    const map = m(at), n = max(1, Math.round((u1 - u0) / 5)), q = (a, c, v0, v1, h0, h1, col) => { panel(b, map, a, c, v0, v1, h1, col); b.quad(map(c, v0, h0), map(a, v0, h0), map(a, v1, h0), map(c, v1, h0), col); b.quad(map(a, v1, h1), map(c, v1, h1), map(c, v1, h0), map(a, v1, h0), col); for (const e of [0, 1]) { const x = e ? c : a, s = [map(x, v0, h1), map(x, v0, h0), map(x, v1, h0), map(x, v1, h1)]; b.quad(...(e ? s : s.reverse()), dim(col, 0.9)) } }
    q(u0, u1, 0, 0.95, -0.48, 0, cream); q(u0, u1, 0.95, 1.12, -0.56, 0.08, pale)
    if (L) for (let i = 0; i <= n; i++) { const u = min(u1 - 0.36, max(u0 + 0.36, u0 + ((u1 - u0) * i) / n)); q(u - 0.36, u + 0.36, 0, 1.3, -0.6, 0.12, pale) }
  }
  for (const [m, at, u0, u1] of openings.map(along)) panel(b, (u, v, h) => { const p = m(at)(u, 0, v); return [p[0], 0.012 + h, p[2]] }, u1, u0, -1.1, 0.02, 0, 0x9d8156) // thresholds
  // the great altar: two steps, painted panels between horned corners, always lit
  const a = D.altar
  b.at(a.x, 0, a.z, () => {
    for (const [w, d, y, h] of [[2 * a.w, 2 * a.d, 0, 0.22], [2 * a.w - 0.8, 2 * a.d - 0.8, 0.22, 0.22]]) b.box(0, y, 0, w, h, d, pale, 'fblrt')
    b.box(0, 0.44, 0, 4.9, 1.45, 2.4, cream, 'fblr'); b.box(0, 0.44, 0, 5.1, 0.25, 2.6, pale, 'fblrt'); b.box(0, 1.8, 0, 5.3, 0.25, 2.8, pale, 'fblrtd')
    if (!L) return
    for (const r of [0, pi]) b.at(0, 0, 0, () => { framed(b, F(1.2), -2.2, 2.2, 0.82, 1.7, red, wine, 0.09, 0.02); if (L === 2) for (const x of [-1.1, 1.1]) b.at(x, 1.55, 1.26, () => garland(b, 1.9, 0.42, 0.12, [0x6f8a3c, giallo, 0x5c7a3a], 7)); if (L === 2) disc(b, F(1.26), 0, 1.24, 0.27, 0, gilt, 10, 0.12) }, r)
    for (const s of [-1, 1]) for (const e of [-1, 1]) b.box(s * 2.4, 2.05, e * 1.15, 0.4, 0.42, 0.4, cream)
    b.box(0, 2.05, 0, 3.6, 0.1, 1.6, black, 'fblrt'); for (let i = 0; i < 5; i++) b.limb([-1.3 + i * 0.6, 2.2, -0.6], [-0.9 + i * 0.5, 2.24, 0.6], 0.09, 0.08, oak, 5); if (L === 2) { fire(b, 0.01); b.at(-0.5, 2.2, 0, () => fire(b, 1.3)); b.at(0.6, 2.2, 0.1, () => fire(b, 1.1)) }
  })
  if (L === 2) lamp(b, a.x, 2.9, a.z, 5, 2)
  // Jupiter of 63 BC on his pillar, facing east over the Forum
  const j = D.pillar, east = pi / 2 - 0.5585
  b.at(j.x, 0, j.z, () => {
    block(b, 0, 0, 3.4, 1.7, 3.4, pale, 0.25); const h = 8.6, n = [5, 9, 14][L]
    b.lathe([[1.05, 1.7], [1.1, 1.95], [0.86, 2.2, 0.8], [0.72, 1.7 + h]], n, [pale, pale, cream]); b.box(0, 1.7 + h, 0, 2.2, 0.5, 2.2, pale, 'fblrtd'); if (L) for (const y of [4.6, 7.6]) b.lathe([[0.9, y], [0.92, y + 0.22]], n, gilt)
    b.at(0, 2.2 + h, 0, () => (L ? figure(b, gilt, gilt, dim(gilt, 0.8), 'zeus', L === 2 ? 12 : 6) : farMan(b, gilt)), east, 4.6)
  })
  // Apollo from the Black Sea, 45 Roman feet of bronze
  const g = D.giant
  b.at(g.x, 0, g.z, () => {
    block(b, 0, 0, 2 * g.w - 0.6, 2, 2 * g.d - 0.6, cream, 0.3); if (L) framed(b, F(g.d - 0.3), -1.9, 1.9, 0.6, 1.5, bronze, dark, 0.1)
    if (!L) { b.at(0, 2, 0, () => { b.lathe([[0.17, 0], [0.12, 0.5], [0.15, 0.75], [0.05, 0.85]], 6, verdigris); b.blob(0, 0.94, 0, 0.055, 0.07, 0.06, verdigris, 4); b.limb([-0.14, 0.77, 0], [-0.34, 0.86, 0.1], 0.04, 0.03, verdigris, 3) }, 0.2, 13.3); return }
    b.at(0, 2, 0, () => figure(b, verdigris, mix(verdigris, 0x94602c, 0.35), dim(verdigris, 0.75), 'apollo', L === 2 ? 14 : 7), 0.2, 13.3)
  })
  // kings and Brutus along the front, their backs to the Forum
  for (const [i, x] of D.kings.entries()) b.at(x, 0, 53.2, () => {
    b.box(0, 0, 0, 1.0, 1.05, 1.0, pale, 'fblr'); b.box(0, 1.05, 0, 1.15, 0.14, 1.15, cream, 'fblrtd'); const last = i === D.kings.length - 1, c = [verdigris, bronze, verdigris][i % 3]
    if (L === 2) framed(b, F(0.5), -0.36, 0.36, 0.35, 0.8, bronze, dark, 0.05, 0.02)
    b.at(0, 1.19, 0, () => { if (!L) return b.box(0, 0, 0, 0.3, 1, 0.22, c, 'fblrt'); figure(b, c, c, dim(c, 0.72), last ? 'brutus' : i < 2 ? 'bare' : '', L === 2 ? 8 : 6); if (!last && L === 2) b.limb([-0.27, 0, 0.17], [-0.27, 1.05, 0.17], 0.013, 0.013, gilt, 4) }, i % 2 ? 0.1 : -0.12, 2.15)
  }, pi)
  // on the blocks beside the stair: Bocchus's gift to Sulla on the left, Marius's trophies on the right
  const wx = D.stair + D.wing / 2, wz = Z + 3.4
  b.at(-wx, P, wz, () => {
    block(b, 0, 0, 3.8, 1.0, 3.6, pale); if (!L) { b.at(0, 1, -0.6, () => farMan(b, gilt), 0, 2.5); b.at(0.95, 1, 0.5, () => farMan(b, gilt), 0, 2); for (const s of [-1, 1]) b.at(s * 1.45, 1, -1, () => farTrophy(b, gilt), 0, 2.5); return }
    const n = L === 2 ? 8 : 5; b.at(0, 1, -0.6, () => b.at(0, 0, 0, () => figure(b, gilt, gilt, dim(gilt, 0.8), '', n), 0, 2.5)); b.at(0.95, 1, 0.5, () => figure(b, gilt, dim(gilt, 0.85), gilt, '', n), -0.9, 2.0); b.at(-0.85, 1, 0.7, () => { b.at(0, -0.32, 0, () => figure(b, dim(gilt, 0.8), dim(gilt, 0.7), gilt, 'bare', n), 1.4, 1.7) }, 0)
    b.box(-0.85, 1, 0.7, 0.9, 0.12, 0.9, dim(gilt, 0.7)); for (const s of [-1, 1]) b.at(s * 1.45, 1, -1.0, () => trophy(b, gilt, wine), -s * 0.2, 2.5)
  })
  b.at(wx, P, wz, () => { block(b, 0, 0, 3.8, 1.0, 3.6, pale); for (const s of [-1, 1]) b.at(s * 0.95, 1, 0.2, () => (L ? trophy(b, bronze, red) : farTrophy(b, bronze)), -s * 0.25, 3.1); if (L) b.at(0, 1, -1.0, () => figure(b, gilt, gilt, dim(gilt, 0.85), 'victory', L === 2 ? 9 : 6), 0, 2.4) })
  // fire bowls at the foot of the stair
  const end = Z + (D.steps - 1) * D.tread
  if (L) for (const s of [-1, 1]) b.at(s * wx, 0, end + 1.35, () => { b.lathe([[0.62, 0], [0.62, 0.16], [0.24, 0.3, 0.7], [0.2, 0.95], [0.66, 1.25], [0.74, 1.4], [0.6, 1.4], [0, 1.3, 0.5]], L === 2 ? 10 : 6, [pale, pale, pale, pale, bronze, gilt, dark]); b.at(0, 1.3, 0, () => fire(b, 1)) })
  // Cicero's Minerva; Juno's geese in a wattle pen against the front parapet; small altars and vowed pillars on the Tabularium's side
  if (L) b.at(D.minerva.x, 0, D.minerva.z, () => { block(b, 0, 0, 0.95, 1.25, 0.95, cream, 0.14); if (L === 2) { panel(b, F(0.475), -0.36, 0.36, 0.42, 0.95, 0.015, 0x8b6f5c); for (const [i, w] of [0.28, 0.2, 0.26].entries()) panel(b, F(0.475), -w, w, 0.8 - i * 0.14, 0.86 - i * 0.14, 0.025, pale) } b.at(0, 1.25, 0, () => figure(b, bronze, mix(bronze, verdigris, 0.3), dark, 'minerva', L === 2 ? 10 : 6), 0, 1.75) }, -0.5)
  if (L === 2) b.at(D.pen.x, 0, D.pen.z, () => b.at(30.65, 0, 19, () => {
    for (const [x, z, w, d] of [[-30.65, -14.4, 2.6, 0.1], [-30.65, -23.6, 2.6, 0.1], [-29.35, -19, 0.1, 9.2]]) { b.both(() => { for (const y of [0.2, 0.5, 0.8]) b.box(x, y, z, w, 0.16, d, oak, w > d ? 'fbt' : 'lrt') }); const n = Math.round(max(w, d) / 1.2); for (let i = 0; i <= n; i++) b.box(x + (w > d ? (i / n - 0.5) * w : 0), 0, z + (d > w ? (i / n - 0.5) * d : 0), 0.13, 1.05, 0.13, dark) }
    b.box(-30.8, 0, -22.2, 1.8, 1.0, 2.4, oak, 'fblr'); b.quad([-31.9, 1.0, -20.8], [-29.7, 1.0, -20.8], [-29.7, 1.7, -22.2], [-31.9, 1.7, -22.2], C.tiles[1]); b.quad([-29.7, 1.0, -23.6], [-31.9, 1.0, -23.6], [-31.9, 1.7, -22.2], [-29.7, 1.7, -22.2], C.tiles[2]); b.box(-30.8, 0.02, -20.98, 0.7, 0.7, 0.03, black, 'f'); b.both(() => { for (const x of [-31.7, -29.9]) b.tri([x, 1, -21], [x, 1, -23.4], [x, 1.68, -22.2], oak) }); b.box(-30, 0.02, -16.2, 0.7, 0.14, 1.2, teal, 'fblrt')
    for (const [x, z, t] of [[-29.9, -17.4, 1.2], [-30.2, -18.9, 2.6], [-30.6, -15.2, -0.6], [-31.3, -18.1, 0.3], [-29.9, -20, -1.9], [-31.2, -16.7, 2]]) b.at(x, 0, z, () => goose(b), t)
  }), pi / 2)
  if (L === 2) {
    for (const [i, z] of D.votives.entries()) b.at(30.7, 0, z, () => { if (i % 2) { b.lathe([[0.5, 0], [0.5, 0.2], [0.3, 0.3], [0.26, 3.1], [0.42, 3.3], [0.42, 3.45], [0, 3.45]], 9, [pale, pale, cream, pale, pale, pale]); b.at(0, 3.45, 0, () => (i % 4 === 1 ? eagle(b, bronze, 1.1) : figure(b, bronze, bronze, dark, 'victory', 6)), -pi / 2, i % 4 === 1 ? 1 : 1.3) } else { block(b, 0, 0, 1, 1.15, 1, cream); b.box(0, 1.15, 0, 0.55, 0.07, 0.55, black, 'fblrt'); b.at(-0.52, 0.86, 0, () => garland(b, 0.9, 0.24, 0.07, [0x6f8a3c, giallo], 5), -pi / 2) } })
  }
}
const goose = (b) => { const w = [1.14, 1.1, 0.95]; b.blob(0, 0.42, -0.02, 0.17, 0.17, 0.3, w, 6); b.limb([0, 0.48, 0.2], [0, 0.88, 0.3], 0.07, 0.045, w, 5, false); b.blob(0, 0.92, 0.33, 0.06, 0.06, 0.08, w, 5); b.limb([0, 0.91, 0.38], [0, 0.89, 0.5], 0.035, 0.012, 0xe08a30, 4); b.limb([0, 0.46, -0.26], [0, 0.56, -0.46], 0.09, 0.02, w, 4); for (const s of [-1, 1]) b.box(s * 0.07, 0, 0.0, 0.05, 0.28, 0.05, 0xe08a30) }
// ---------------------------------------------------------------------------------------------- the retaining wall
// One bay 5 m wide on a wall map: a pier, a blind arch in each storey the ground leaves free, drains, then plain stone far below the ground.
function wall(b, side) {
  const v0of = () => 0.95, L = b.level, tiers = [[-0.75, -10.4], [-11.2, -20.4]], deep = -27.6, n5 = 5
  const run = (map, l, list) => {
    const lift = Math.min(...list)
    // the skirt behind everything, down past any ground
    if (!L) { for (const [i, g] of list.entries()) { const c = -l + (i + 0.5) * n5; panel(b, map, c - n5 / 2, c + n5 / 2, deep, 0, 0, i % 2 ? tufa : dim(tufa, 0.9), 0.7, 1); if (g < -5) { const y0 = max(g, -10.4), p = [[-1.75, y0], [1.75, y0], [1.75, -3.6], [0.9, -2], [-0.9, -2], [-1.75, -3.6]].map(([u, v]) => map(c + u, max(v, y0), 0.04)); for (let k = 1; k < 5; k++) b.tri(p[0], p[k], p[k + 1], dim(tufa2, 0.55)) } } return }
    panel(b, map, -l, l, -0.34, 0, 0.14, pale); b.quad(map(-l - 0.14, -0.34, 0.14), map(-l, -0.34, -0.05), map(l, -0.34, -0.05), map(l + 0.14, -0.34, 0.14), dim(pale, 0.6)); b.quad(map(-l - 0.14, 0, 0.14), map(l + 0.14, 0, 0.14), map(l, 0, -0.1), map(-l, 0, -0.1), pale)
    list.forEach((g, i) => {
      const c = -l + (i + 0.5) * n5, w = 1.75, pw = n5 / 2 - w, q = 0.75 // half the arch; half a pier; depth of the arch
      const face = (u0, u1, v0, v1, h, col = tufa) => { if (v0 < g) v0 = max(v0, min(v1, g)); if (v1 - v0 < 0.05) return; if (L < 2) return panel(b, map, u0, u1, v0, v1, h, col); const n = max(1, Math.round((v1 - v0) / 1.5)), m = max(1, Math.round((u1 - u0) / 2.6)); for (let r = 0; r < n; r++) for (let k = 0; k < m; k++) panel(b, map, u0 + ((u1 - u0) * k) / m, u0 + ((u1 - u0) * (k + 1)) / m, v0 + ((v1 - v0) * r) / n, v0 + ((v1 - v0) * (r + 1)) / n, h, b.jit(r % 2 === k % 2 ? col : mix(col, tufa2, 0.35), 0.07)) }
      face(c - n5 / 2, c + n5 / 2, tiers[0][0], -0.34, 0)
      for (const [t, [y1, y0]] of tiers.entries()) {
        const under = t ? deep : tiers[1][0]
        if (g > y1 - 4) { panel(b, map, c - n5 / 2, c + n5 / 2, deep, y1, 0, tufa2); if (L === 2) { const e = v0of(y1); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const u = c - n5 / 2 + k * 2.5, o = r % 2 ? 0.7 : -0.7, q = u + 2.5 + (k ? 0 : o), p = u + (k ? o : 0); panel(b, map, p + 0.03, q - 0.03, y1 - (r + 1) * e + 0.03, y1 - r * e, 0.05, b.jit(r % 2 === k ? tufa : mix(tufa, tufa2, 0.4), 0.07)) } } break } // a low course of big blocks on the rock
        const spring = y1 - 0.75 - w
        for (const s of [-1, 1]) face(s > 0 ? c + w : c - n5 / 2, s > 0 ? c + n5 / 2 : c - w, y0, y1, 0)
        const N = L === 2 ? 9 : 5
        for (let k = 0; k < N; k++) {
          const a = (k * pi) / N, e = ((k + 1) * pi) / N, Q = (r, th, h) => map(c + cos(th) * r, spring + sin(th) * r, h), out = (th) => { const s = 1 / max(abs(cos(th)), abs(sin(th)) * w / (y1 - spring)); return map(c + cos(th) * w * s, spring + min(y1 - spring, sin(th) * w * s), 0) }
          if (L === 2) { b.quad(Q(w, a, 0.03), Q(w + 0.55, a, 0.03), Q(w + 0.55, e, 0.03), Q(w, e, 0.03), b.jit(k % 2 ? pale : trim, 0.05)) }
          const mid = (a + e) / 2, corner = w / (y1 - spring), kink = Math.atan2(y1 - spring, w), pts = [a, ...(kink > a + 1e-3 && kink < e - 1e-3 ? [kink] : []), ...(pi - kink > a + 1e-3 && pi - kink < e - 1e-3 ? [pi - kink] : []), e]
          for (let p = 0; p < pts.length - 1; p++) b.quad(Q(w, pts[p], 0), out(pts[p]), out(pts[p + 1]), Q(w, pts[p + 1], 0), tufa)
          b.quad(Q(w, e, -q), Q(w, e, 0), Q(w, a, 0), Q(w, a, -q), dim(tufa, 0.8)); b.tri(map(c, spring, -q), Q(w, a, -q), Q(w, e, -q), dim(tufa2, 0.95))
        }
        const lo = max(y0, min(g, spring))
        for (const s of [-1, 1]) { const f = [map(c + s * w, lo, 0), map(c + s * w, lo, -q), map(c + s * w, spring, -q), map(c + s * w, spring, 0)]; b.quad(...(s > 0 ? f.reverse() : f), dim(tufa, 0.8)) }
        face(c - w, c + w, y0, spring, -q, tufa2)
        if (g > y0) { panel(b, map, c - n5 / 2, c + n5 / 2, deep, g + 0.02, 0, tufa2); break }
        b.quad(map(c - w, y0, 0), map(c + w, y0, 0), map(c + w, y0, -q), map(c - w, y0, -q), pale)
        if (L === 2 && (i + t) % 2 === 0) { b.at(...map(c, y0 + 2.2, -q), () => {}); panel(b, map, c - 0.28, c + 0.28, y0 + 2.4, y0 + 3.2, -q + 0.03, black); panel(b, map, c - 0.16, c + 0.16, y0 + 0.1, y0 + 2.4, -q + 0.02, dim(tufa2, 0.7)) } // a drain and its stain
        if (!t) { // a string course between the storeys
          face(c - n5 / 2, c + n5 / 2, tiers[1][0], y0 - 0.4, 0); panel(b, map, c - n5 / 2, c + n5 / 2, y0 - 0.4, y0, 0.12, pale); b.quad(map(c - n5 / 2, y0, 0.12), map(c + n5 / 2, y0, 0.12), map(c + n5 / 2, y0, 0), map(c - n5 / 2, y0, 0), pale); b.quad(map(c - n5 / 2, y0 - 0.4, 0), map(c + n5 / 2, y0 - 0.4, 0), map(c + n5 / 2, y0 - 0.4, 0.12), map(c - n5 / 2, y0 - 0.4, 0.12), dim(pale, 0.6))
        } else { panel(b, map, c - n5 / 2, c + n5 / 2, deep, y0, 0, tufa2); if (g < y0) face(c - n5 / 2, c + n5 / 2, g, y0, 0.02) }
      }
    })
  }
  const zm = (T.front + T.back) / 2
  const maps = { front: (u, v, h) => [u, v, T.front + h], right: (u, v, h) => [T.x + h, v, zm - u], back: (u, v, h) => [-u, v, T.back - h], left: (u, v, h) => [-T.x - h, v, zm + u] }
  run(maps[side], side === 'front' || side === 'back' ? T.x : 45, foot[side])
}
// ---------------------------------------------------------------------------------------------- the three rooms
// A floor of lozenges in three colours that read as steps or cubes, side s.
function lozenges(b, x0, x1, z0, z1, s, colors) {
  const h = s * sqrt(3), w = s, n = Math.ceil((x1 - x0) / (w * 2)) + 2, m = Math.ceil((z1 - z0) / (h)) * 1 + 2, y = P + 0.012
  const clip = (poly) => { // cut to the room
    for (const [ax, lim, sg] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = (p[ax] - lim) * sg, dq = (q[ax] - lim) * sg; if (dp >= 0) out.push(p); if (dp * dq < 0) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } poly = out; if (poly.length < 3) return [] }
    return poly
  }
  const put = (poly, c) => { const q = clip(poly); const k = b.jit(c, 0.06); for (let i = 1; i < q.length - 1; i++) b.tri([q[0][0], y, q[0][1]], [q[i + 1][0], y, q[i + 1][1]], [q[i][0], y, q[i][1]], k) }
  b.quad([x0, P, z1], [x1, P, z1], [x1, P, z0], [x0, P, z0], colors[1])
  const r3 = h / 2
  for (let j = 0; j <= Math.ceil((z1 - z0) / (1.5 * s * 1)) + 1; j++) for (let i = 0; i <= Math.ceil((x1 - x0) / h) + 1; i++) {
    const cx = x0 + i * h + (j % 2 ? r3 : 0), cz = z0 + j * 1.5 * s, v = range(6).map((k) => [cx + sin((k * pi) / 3) * s, cz + cos((k * pi) / 3) * s]), c = [cx, cz]
    put([c, v[1], v[2], v[3]].slice(0), colors[0]); put([c, v[3], v[4], v[5]], colors[1]); put([c, v[5], v[0], v[1]], colors[2])
  }
}
// Painted wall of one room side: a dark foot, tall panels, a band, painted blocks, a figured frieze and a cornice.
function painted(b, map, u0, u1, top, tone, { bays = 5, holes = [] } = {}) {
  const w = (u1 - u0) / bays, o = { holes, du: 3, dv: 3, vary: 0.03 }
  skin(b, map, u0, u1, P, P + 0.95, black, { ...o, foot: 0.85 }); skin(b, map, u0, u1, P + 0.95, P + 1.2, tone.line, o); skin(b, map, u0, u1, P + 1.2, P + 5.2, tone.edge, o); skin(b, map, u0, u1, P + 5.2, P + 5.55, porph, o)
  skin(b, map, u0, u1, P + 5.55, P + 8.7, (j, i) => tone.blocks[(j + i * 2) % tone.blocks.length], { holes, du: 1.6, dv: 0.79, vary: 0.05 }); skin(b, map, u0, u1, P + 8.7, P + 9.1, cream, o); skin(b, map, u0, u1, P + 9.1, P + 10.5, tone.frieze, o); skin(b, map, u0, u1, P + 10.5, P + top, tone.upper, o)
  const free = (a, c, v0) => !holes.some((q) => c > q[0] && a < q[1] && v0 < q[3])
  for (let i = 0; i < bays; i++) { const a = u0 + i * w + 0.35, c = a + w - 0.7; if (free(a, c, P + 2)) { framed(b, map, a, c, P + 1.45, P + 4.95, tone.trim, tone.panels[i % tone.panels.length], 0.14, 0.02); b.at(...map((a + c) / 2, P + 3.2, 0.05), () => {}) ; disc(b, map, (a + c) / 2, P + 3.2, 0.42, 0.06, tone.trim, 10, 0.12) } }
  const n = Math.round((u1 - u0) / 1.55); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n; if (free(u - 0.6, u + 0.6, P + 9.1)) anthemion(b, map, u, P + 9.22, 1.15, 1.08, i % 2 ? gilt : cream, i % 2 ? giallo : pale) }
}
const ledge = (b, map, u0, u1, v, h, d, c) => { panel(b, map, u0, u1, v, v + h, d, c); b.quad(map(u0, v + h, d), map(u1, v + h, d), map(u1, v + h, 0), map(u0, v + h, 0), c); b.quad(map(u0, v, 0), map(u1, v, 0), map(u1, v, d), map(u0, v, d), dim(c, 0.65)); for (const e of [0, 1]) { const u = e ? u1 : u0, f = [map(u, v, d), map(u, v, 0), map(u, v + h, 0), map(u, v + h, d)]; b.quad(...(e ? f : f.reverse()), dim(c, 0.85)) } }
const tones = {
  jove: { line: gilt, edge: wine, trim: gilt, panels: [red, wine, red, wine, red], blocks: [cream, giallo, pale, 0xc98a5a], frieze: navy, upper: mix(red, wine, 0.4) },
  juno: { line: gilt, edge: teal, trim: cream, panels: [0x2b8290, 0x1f5d6b], blocks: [cream, 0x9fb8a4, pale, 0xd8c9a0], frieze: wine, upper: 0x2b6f7a },
  minerva: { line: gilt, edge: 0xb9782c, trim: cream, panels: [0xd99a3c, 0xc4682c], blocks: [cream, 0xd9a05a, pale, 0xb4583a], frieze: green, upper: 0xc98436 },
}
function leaf(b, w, h, front = false) { // one bronze door leaf hinged at the origin and reaching along +x, both faces worked; front: only what shows when shut
  b.box(w / 2, 0.03, 0, w, h - (front ? 0.03 : 0.05), 0.16, bronze, front ? 'f' : 'fblrt')
  const rows = Math.round(h / 2.5)
  for (const f of front ? [1] : [1, -1]) for (let j = 0; j < rows; j++) { const v0 = 0.3 + (j * (h - 0.4)) / rows, v1 = v0 + (h - 0.4) / rows - 0.3; b.box(w / 2, v0, f * 0.1, w - 0.42, v1 - v0, 0.05, dim(bronze, 0.72), f > 0 ? 'flrtd' : 'blrtd'); b.at(w / 2, (v0 + v1) / 2, f * 0.125, () => (j === 1 ? lionHead(b, 0.32, gilt) : b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.36, sin((k * tau) / 8) * 0.36]), 0.1, gilt)), f > 0 ? 0 : pi) }
}
const leaves = (b) => { for (const q of D.doors) for (const s of [-1, 1]) b.at(q.x + s * (q.w + 0.1), P, D.inner - 0.02, () => leaf(b, q.w - 0.03, q.h), pi / 2 + s * 0.05) }
function rooms(b) {
  const z0 = D.back, z1 = D.inner, len = z1 - z0, zm = (z0 + z1) / 2, m = D.mid, hi = P + D.ceiling
  // ---- Jupiter
  lozenges(b, -m, m, z0, z1, 0.72, [cream, green, porph])
  const right = (x) => (u, v, h) => [x - h, v, zm + u], left = (x) => (u, v, h) => [x + h, v, zm - u], hole = (q) => [[q.x - q.w, q.x + q.w, P, P + q.h]], inFront = (u, v, h) => [-u, v, z1 - h]
  painted(b, right(m), -len / 2, len / 2, D.ceiling, tones.jove); painted(b, left(-m), -len / 2, len / 2, D.ceiling, tones.jove); painted(b, F(z0), -m, m, D.ceiling, tones.jove, { bays: 3 }); painted(b, inFront, -m, m, D.ceiling, tones.jove, { bays: 3, holes: hole(D.doors[0]) })
  coffers(b, -m, m, z0, z1, hi, 7, 18, gilt, wine, gilt, { deep: 0.3, rim: 0.24, skip: (x, z) => abs(x - D.stone.x) < 0.8 && abs(z - D.stone.z) < 0.78 })
  for (const x of [-m, m]) ledge(b, x > 0 ? right(m) : left(-m), -len / 2, len / 2, hi - 0.8, 0.8, 0.4, gilt); ledge(b, F(z0), -m, m, hi - 0.8, 0.8, 0.4, gilt); ledge(b, inFront, -m, m, hi - 0.8, 0.8, 0.4, gilt)
  // five marble columns down each side, their own beam, and gilt Victories on it
  const o = D.order
  for (const s of [-1, 1]) {
    for (const z of o.zs) b.at(s * o.x, P, z, () => { atticBase(b, o.r, 0.4, marble, { n: 10, wide: 1.36 }); b.at(0, 0.4, 0, () => b.shaft(o.r, o.r * 0.86, o.h - 1.4, 12, marble, { rings: 0, deep: 0.12 })); b.at(0, o.h - 1, 0, () => corinthian(b, o.r * 0.86, 1, marble, gilt)) })
    const map = s > 0 ? right(m) : left(-m), y = P + o.h, d = m - o.x + 0.42
    ledge(b, map, -len / 2, len / 2, y, 0.55, d, marble); panel(b, map, -len / 2, len / 2, y + 0.16, y + 0.42, d + 0.02, gilt); ledge(b, map, -len / 2, len / 2, y + 0.55, 0.45, d - 0.08, wine); ledge(b, map, -len / 2, len / 2, y + 1, 0.28, d + 0.22, marble)
    for (const [i, z] of o.zs.entries()) b.at(s * (o.x + 0.1), y + 1.28, z, () => (i % 2 ? b.at(0, 0, 0, () => trophy(b, gilt, red), 0, 2.1) : figure2(b)), -s * pi / 2)
    for (let i = 0; i < 4; i++) { const z = (o.zs[i] + o.zs[i + 1]) / 2; b.at(s * (o.x - 0.5), y - 0.02, z, () => garland(b, 4.0, 0.7, 0.17, [0x5c7a3a, 0x6f8a3c, 0x5c7a3a, 0x64823a, giallo], 10), -s * pi / 2) }
  }
  // the god on his base
  const g = D.statue
  b.at(0, P, g.z, () => {
    b.box(0, 0, 0, 2 * g.w, 0.35, 2 * g.d, marble, 'fblrt'); b.box(0, 0.35, -0.1, 2 * g.w - 0.5, 1.5, 2 * g.d - 0.6, porph, 'fblr'); b.box(0, 1.85, -0.1, 2 * g.w - 0.1, 0.28, 2 * g.d - 0.2, marble, 'fblrtd')
    for (const [i, x] of [-1.75, 0, 1.75].entries()) b.at(x, 1.1, g.d - 0.38, () => { panel(b, F(0), -0.78, 0.78, -0.55, 0.55, 0.02, gilt); panel(b, F(0), -0.7, 0.7, -0.47, 0.47, 0.03, i === 1 ? wine : navy); if (i === 1) b.at(0, -0.42, 0.1, () => eagle(b, gilt, 0.85)); else { b.at(0, 0, 0.05, () => bolt(b, 0, 0, 0, 0.4, gilt)) } })
    b.at(0, 2.13, -0.35, () => enthroned(b), 0, 9.3)
  })
  // Terminus: a rough stone behind a low rail, under the hole in the roof
  const t = D.stone
  b.at(t.x, P, t.z, () => { b.box(0, 0, 0, 1.9, 0.14, 1.9, pale, 'fblrt'); b.lathe([[0.42, 0.14, 0.8], [0.46, 0.4], [0.38, 0.95], [0.24, 1.22], [0, 1.28]], 7, [0x8f8172, 0x9c8d7c, 0x8f8172, 0xa89a88]); b.at(0, 0.72, 0, () => b.lathe([[0.45, -0.06], [0.47, 0.06], [0.42, 0.1]], 8, 0x6f8a3c)); b.both(() => { for (const [x, z, w, d] of [[0, 0.9, 1.8, 0.05], [0, -0.9, 1.8, 0.05], [0.9, 0, 0.05, 1.8], [-0.9, 0, 0.05, 1.8]]) b.box(x, 0.62, z, w, 0.06, d, gilt, 'fblrtd') }); for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) b.box(x, 0, z, 0.09, 0.78, 0.09, bronze, 'fblrt') })
  const sky = roofY(t.x) + 0.2; b.at(t.x, hi, t.z, () => { const w = 0.58; for (const [q, k] of [[F(-w), 0], [K(w), 0], [E(-w), 0], [W(w), 0]]) panel(b, q, -w, w, 0.28, sky - hi, 0, trim, 0.8, 1.2) }); b.lit(1.7, () => {}); b.quad([t.x - 0.6, sky, t.z - 0.6], [t.x + 0.6, sky, t.z - 0.6], [t.x + 0.6, sky, t.z + 0.6], [t.x - 0.6, sky, t.z + 0.6], [0.9, 1.25, 1.3])
  // the years, nailed into the wall that Jupiter shares with Minerva
  const q = D.nails, N = right(m), u = q.z - zm
  panel(b, N, u - 1.65, u + 1.65, P + 1.1, P + 4.5, 0.1, oak); for (const e of [-1, 1]) ledge(b, N, u + e * 1.7 - 0.12, u + e * 1.7 + 0.12, P + 1.0, 3.6, 0.17, bronze); ledge(b, N, u - 1.85, u + 1.85, P + 4.5, 0.2, 0.22, bronze); ledge(b, N, u - 1.85, u + 1.85, P + 0.9, 0.2, 0.22, bronze)
  // 110 small ones, a year each from 509 to about 400 BC, when the custom had lapsed; below them five large ones for the dictators' nails (about 400, 363, 331, 313, 263 BC)
  const spike = (a, v, e, w, c) => { for (const [p, s] of [[[-e, -e], [e, -e]], [[e, -e], [e, e]], [[e, e], [-e, e]], [[-e, e], [-e, -e]]]) b.tri(N(a + p[0], v + p[1], 0.1), N(a + s[0], v + s[1], 0.1), N(a, v, w), c) }
  for (let r = 0; r < 10; r++) for (let k = 0; k < 11; k++) spike(u - 1.4 + k * 0.28 + (b.rand() - 0.5) * 0.06, P + 4.25 - r * 0.255 + (b.rand() - 0.5) * 0.06, 0.05, 0.17 + b.rand() * 0.06, b.jit(r < 6 ? 0x6b5648 : 0x7d5a40, 0.12))
  for (let k = 0; k < 5; k++) spike(u - 1.2 + k * 0.6, P + 1.4, 0.1, 0.32, k === 2 ? bronze : 0x7d5a40)
  // lamps: two tall stands before the god, three hanging down the middle
  for (const s of [-1, 1]) { b.at(s * 2.7, P, -18.2, () => candle(b, 2.9)); lamp(b, s * 2.7, P + 3.3, -18.2, 5, 1) }
  for (const z of [-5.4, -11.6]) { b.at(0, hi, z, () => hanging(b, 7.6, 1.6)); lamp(b, 0, hi - 7.3, z, 7, 0.9) }
  // ---- Juno on the left as you go in, Minerva on the right
  for (const s of [-1, 1]) {
    const [a, c] = D.side, tone = s < 0 ? tones.juno : tones.minerva, cx = s * D.goddess.x, top = P + D.low, d = D.doors[s < 0 ? 1 : 2], x0 = min(s * a, s * c), x1 = max(s * a, s * c), w = (x1 - x0) / 2, mid = (x0 + x1) / 2
    lozenges(b, x0, x1, z0, z1, 1.0, s < 0 ? [cream, 0x4f8288, pale] : [cream, 0xc98a3c, porph])
    painted(b, right(x1), -len / 2, len / 2, D.low, tone); painted(b, left(x0), -len / 2, len / 2, D.low, tone); painted(b, (u, v, h) => [mid + u, v, z0 + h], -w, w, D.low, tone, { bays: 3 }); painted(b, (u, v, h) => [mid - u, v, z1 - h], -w, w, D.low, tone, { bays: 3, holes: [[mid - d.x - d.w, mid - d.x + d.w, P, P + d.h]] })
    coffers(b, x0, x1, z0, z1, top, 4, 14, s < 0 ? cream : oak, s < 0 ? teal : wine, gilt, { deep: 0.25, rim: 0.22 }); for (const q2 of [right(x1), left(x0)]) ledge(b, q2, -len / 2, len / 2, top - 0.55, 0.55, 0.3, s < 0 ? cream : gilt); ledge(b, F(z0), x0, x1, top - 0.55, 0.55, 0.3, s < 0 ? cream : gilt); ledge(b, (u, v, h) => [-u, v, z1 - h], -x1, -x0, top - 0.55, 0.55, 0.3, s < 0 ? cream : gilt)
    // four flat pillars down each wall
    for (const z of [-5.8, -12.6, -19.4]) for (const e of [0, 1]) { const map = e ? right(x1) : left(x0), uu = e ? z - zm : zm - z; ledge(b, map, uu - 0.34, uu + 0.34, P + 0.5, 10, 0.18, s < 0 ? marble : 0xb4583a); ledge(b, map, uu - 0.46, uu + 0.46, P, 0.5, 0.28, marble); ledge(b, map, uu - 0.48, uu + 0.48, P + 10.5, 0.55, 0.32, gilt) }
    b.at(cx, P, D.goddess.z, () => {
      b.box(0, 0, 0, 4.2, 0.3, 4, marble, 'fblrt'); b.box(0, 0.3, -0.1, 3.5, 1.35, 3.2, s < 0 ? green : porph, 'fblr'); b.box(0, 1.65, -0.1, 3.9, 0.25, 3.6, marble, 'fblrtd'); panel(b, F(1.5), -1.4, 1.4, 0.55, 1.45, 0.02, gilt); panel(b, F(1.5), -1.3, 1.3, 0.65, 1.35, 0.03, s < 0 ? teal : wine)
      b.at(0, 1.9, -0.1, () => figure(b, ivory, s < 0 ? [1.12, 1.02, 0.8] : gilt, s < 0 ? 0x2b7d8a : wine, s < 0 ? 'juno' : 'minerva', 18), 0, s < 0 ? 7.6 : 7.2)
      if (s < 0) { b.at(-1.25, 1.9, 1.15, () => peacock(b), 0.75, 1.15) } else b.at(-1.3, 1.9, 1.0, () => owl(b), 0.3)
    })
    for (const e of [-1, 1]) { b.at(cx + e * 2.6, P, -19.6, () => candle(b, 2.4)); lamp(b, cx + e * 2.6, P + 2.8, -19.6, 6.5, 0.9) }
    b.at(s * 10.5, top, -8.4, () => hanging(b, 5.6, 1.4)); lamp(b, s * 10.5, top - 5.3, -8.4, 6, 0.8)
    // offerings along the walls: chests, jars, a loom for Minerva, a couch of cushions for Juno
    b.at(s * 13.4, P, -9.2, () => { b.box(0, 0, 0, 1.1, 0.75, 1.8, oak, 'fblrt'); b.box(0, 0.75, 0, 1.2, 0.12, 1.9, bronze, 'fblrt'); for (const [x, z, c] of [[0, -0.5, gilt], [0.1, 0.1, [1.1, 1.05, 0.95]], [-0.15, 0.55, bronze]]) b.at(x, 0.87, z, () => b.lathe([[0.1, 0], [0.2, 0.18], [0.12, 0.34], [0.17, 0.42], [0, 0.4]], 8, c)) })
    if (s > 0) b.at(7.35, P, -9.2, () => { for (const z of [-0.8, 0.8]) b.box(0, 0, z, 0.12, 2.5, 0.12, oak); b.box(0, 2.4, 0, 0.14, 0.14, 1.8, oak, 'fblrtd'); b.both(() => b.quad([0.05, 0.6, 0.6], [0.05, 0.6, -0.6], [0.05, 2.4, -0.6], [0.05, 2.4, 0.6], cream)); b.both(() => { for (const y of [1.5, 1.8, 2.1]) b.quad([0.08, y, 0.6], [0.08, y, -0.6], [0.08, y + 0.14, -0.6], [0.08, y + 0.14, 0.6], y > 1.7 ? red : navy) }); for (let i = 0; i < 6; i++) b.box(0.05, 0.42, -0.5 + i * 0.2, 0.1, 0.18, 0.1, C.brick) })
    else b.at(-7.5, P, -9.2, () => { b.box(0, 0.35, 0, 1.0, 0.25, 2.4, gilt, 'fblrtd'); for (const x of [-0.42, 0.42]) for (const z of [-1.1, 1.1]) b.box(x, 0, z, 0.12, 0.4, 0.12, gilt); b.box(0, 0.6, 0, 0.92, 0.2, 2.3, wine, 'fblrt'); for (const z of [-0.8, 0.8]) b.blob(0, 0.95, z, 0.34, 0.2, 0.3, z > 0 ? teal : giallo, 7) })
  }
  // Youth's small shrine against the outer wall, and the old picture that hung over it: a chariot carrying Proserpina off
  b.at(D.youth.x, P, D.youth.z, () => {
    b.box(0, 0, 0, 2.2, 0.3, 1.5, marble, 'flrt'); b.box(0, 0.3, 0, 2.0, 0.85, 1.35, cream, 'flr'); b.box(0, 1.15, 0, 2.2, 0.14, 1.5, marble, 'flrt'); framed(b, F(0.675), -0.8, 0.8, 0.42, 1.03, gilt, teal, 0.06, 0.01)
    for (const s of [-1, 1]) { b.at(s * 0.85, 1.29, 0.52, () => b.lathe([[0.15, 0], [0.12, 0.08], [0.1, 0.12], [0.085, 1.7], [0.14, 1.8]], 8, marble)) }
    b.box(0, 3.09, 0, 2.2, 0.22, 1.45, wine, 'flrd'); b.tri([-1.1, 3.31, 0.72], [1.1, 3.31, 0.72], [0, 3.85, 0.72], cream); for (const s of [-1, 1]) { const q = [[s * 1.2, 3.3, 0.8], [s * 1.2, 3.3, -0.7], [0, 3.9, -0.7], [0, 3.9, 0.8]]; b.quad(...(s > 0 ? q : q.reverse()), gilt) }
    b.at(0, 1.29, -0.1, () => figure(b, ivory, 0xd97a4a, cream, '', 10), 0, 1.6); panel(b, F(-0.66), -1, 1, 1.29, 3.1, 0, navy)
    const m = (u, v, h) => [u, 4.45 + v, -0.72 + h]; panel(b, m, -1.5, 1.5, 0, 1.75, 0.05, oak); panel(b, m, -1.38, 1.38, 0.12, 1.63, 0.07, 0xd9b384); panel(b, m, -1.38, 1.38, 0.12, 0.36, 0.08, green)
    const shape = (l, c, h = 0.09) => { for (let k = 1; k < l.length - 1; k++) b.tri(m(...l[0], h), m(...l[k], h), m(...l[k + 1], h), c) }
    for (const [o, c] of [[0.12, dark], [0, 0x8f3440]]) { shape([[0.1 + o, 0.62 + o], [0.75 + o, 0.62 + o], [0.8 + o, 0.9 + o], [0.12 + o, 0.86 + o]], c); shape([[0.62 + o, 0.8 + o], [0.8 + o, 0.76 + o], [1.05 + o, 1.2 + o], [0.95 + o, 1.28 + o]], c); shape([[0.92 + o, 1.26 + o], [1.02 + o, 1.1 + o], [1.22 + o, 1.08 + o]], c); for (const [x, e] of [[0.16, -0.06], [0.26, 0.08], [0.66, 0.2], [0.76, 0.34]]) shape([[x + o, 0.66 + o], [x + e + o, 0.28 + o], [x + 0.08 + o, 0.66 + o]], c) }
    disc(b, m, -0.55, 0.5, 0.24, 0.1, gilt, 10); shape([[-0.95, 0.6], [-0.2, 0.6], [-0.25, 0.95], [-0.9, 0.8]], wine, 0.095); shape([[-0.75, 0.85], [-0.45, 0.85], [-0.42, 1.35], [-0.6, 1.4]], navy, 0.1); shape([[-0.5, 1.0], [-0.95, 1.2], [-1.05, 1.05], [-0.6, 0.88]], cream, 0.105); disc(b, m, -0.5, 1.46, 0.08, 0.1, 0xb87850, 7); disc(b, m, -1.08, 1.2, 0.07, 0.11, 0xe8b98a, 7)
  }, -pi / 2)
  leaves(b)
}
const figure2 = (b) => b.at(0, 0, 0, () => figure(b, gilt, gilt, dim(gilt, 0.8), 'victory', 8), 0, 2.2)
function peacock(b) { b.blob(0, 0.55, 0, 0.24, 0.26, 0.4, 0x1f6d86, 7); b.limb([0, 0.7, 0.28], [0, 1.25, 0.36], 0.1, 0.06, 0x1f5d9a, 6, false); b.blob(0, 1.3, 0.4, 0.09, 0.09, 0.11, 0x1f5d9a, 6); b.limb([0, 1.29, 0.48], [0, 1.26, 0.6], 0.03, 0.005, gilt, 4); for (const s of [-1, 0, 1]) b.limb([0, 1.36, 0.38], [s * 0.06, 1.52, 0.34], 0.008, 0.02, teal, 3); for (const s of [-1, 1]) b.box(s * 0.09, 0, 0.02, 0.05, 0.36, 0.05, gilt); b.both(() => { for (let i = -2; i <= 2; i++) b.quad([i * 0.06 - 0.05, 0.6, -0.3], [i * 0.06 + 0.05, 0.6, -0.3], [i * 0.17 + 0.1, 0.12, -1.35], [i * 0.17 - 0.1, 0.12, -1.35], i % 2 ? green : teal) }) }
function owl(b) { b.blob(0, 0.5, 0, 0.27, 0.45, 0.25, 0xa87a4a, 8); b.blob(0, 0.98, 0.04, 0.25, 0.22, 0.22, 0xb88a58, 8); for (const s of [-1, 1]) { b.at(s * 0.1, 1.0, 0.22, () => { b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.09, sin((k * tau) / 8) * 0.09]), 0.04, gilt); b.box(0, -0.03, 0.05, 0.05, 0.05, 0.02, black, 'f') }); b.limb([s * 0.13, 1.12, 0.04], [s * 0.17, 1.26, 0.04], 0.05, 0.005, 0xa87a4a, 4); b.blob(s * 0.24, 0.5, -0.02, 0.07, 0.34, 0.17, dim(0xa87a4a, 0.75), 6) } b.limb([0, 0.95, 0.24], [0, 0.87, 0.32], 0.03, 0.005, gilt, 4) }
// The doors shut: draw this instead of `rooms` while they are not loaded.
const shut = (b) => { for (const q of D.doors) { for (const e of [-1, 1]) b.at(q.x + e * q.w, P, D.inner + 0.3, () => leaf(b, q.w, q.h, true), 0, [-e, 1, 1]); b.box(q.x, P + 0.01, D.inner + 0.44, 0.16, q.h - 0.02, 0.1, gilt, 'flr'); panel(b, F(D.inner + 0.3), q.x - q.w, q.x + q.w, P, P + 0.06, 0.1, dim(bronze, 0.5)) } }
// ---------------------------------------------------------------------------------------------- the gallery's hill and city
// The map's ground, rock, walls, roads, house plots and monuments as plain blocks round the terrace, so the wall and the view can be judged. Not for the game.
const maps = ['v3.3', 'v2.1', 'v2.1-PROVISIONAL-capitoline', 'v1.1'].map((v) => new URL(`../plan/${v}/`, import.meta.url)) // the newest there is
function around(b) {
  const root = maps.find((u) => existsSync(new URL('hills.json', u))), read = (f) => (existsSync(new URL(f + '.json', root)) ? JSON.parse(readFileSync(new URL(f + '.json', root), 'utf8')) : []), hills = read('hills')
  const c = cos(0.5585), s = sin(0.5585), city = (u, v) => [-155 + u * c + v * s, -22.5 - u * s + v * c], here = (x, z) => [(x + 155) * c - (z + 22.5) * s, (x + 155) * s + (z + 22.5) * c]
  const ground = (u, v) => { const [x, z] = city(u, v), i = (x - hills.origin[0]) / hills.step, j = (z - hills.origin[1]) / hills.step, a = Math.floor(i), k = Math.floor(j), f = (p, q) => hills.heights[q * hills.columns + p] || 0, x1 = i - a, z1 = j - k; return (f(a, k) * (1 - x1) + f(a + 1, k) * x1) * (1 - z1) + (f(a, k + 1) * (1 - x1) + f(a + 1, k + 1) * x1) * z1 - 26 }
  const within = (u, v, m) => abs(u) < T.x + m && v > T.back - m && v < T.front + m
  const line = (from, to, step) => { const out = [], n = Math.round((to - from) / step); for (let i = 0; i <= n; i++) out.push(from + ((to - from) * i) / n); return out }
  const us = [...line(-150, -62.5, 6), ...line(-62.5, -T.x, 3).slice(1), ...line(-T.x, T.x, 5).slice(1), ...line(T.x, 62.5, 3).slice(1), ...line(62.5, 150, 6).slice(1)], vs = [...line(-150, -62, 6), ...line(-62, T.back, 3).slice(1), ...line(T.back, T.front, 5).slice(1), ...line(T.front, 85, 3).slice(1), ...line(85, 160, 6).slice(1)], grass = 0x94aa62, earth = 0xc9ad78, rock = 0xb79a72
  // at the terrace's own edge the ground is read just outside it, so that it does not climb the wall
  const p = (u, v) => { const o = 3.2, a = abs(abs(u) - T.x) < 0.1 && within(u, v, 0.1) ? u + Math.sign(u) * o : u, e = within(u, v, 0.1) && abs(v - T.back) < 0.1 ? v - o : within(u, v, 0.1) && abs(v - T.front) < 0.1 ? v + o : v; return [u, max(ground(a, e) - 0.05, -26.2), v] }
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
    if (within((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2, 0)) continue
    const q = [p(us[i], vs[j + 1]), p(us[i + 1], vs[j + 1]), p(us[i + 1], vs[j]), p(us[i], vs[j])], ys = q.map((e) => e[1]), rise = max(...ys) - min(...ys); if (max(...ys) < -25.9) continue
    b.quad(...q, b.jit(rise > 3.4 ? mix(rock, grass, 0.25) : mix(grass, earth, 0.3), 0.06))
  }
  b.quad([-420, -26.05, 520], [560, -26.05, 520], [560, -26.05, -420], [-420, -26.05, -420], 0xcdb486)
  // rock faces, broken into ledges; on the terrace's edge they start under its low wall
  for (const r of read('rock')) {
    const [a, e] = r.pts.map((q) => here(...q)); if (hypot(...a) > 170) continue
    const l = hypot(e[0] - a[0], e[1] - a[1]), d = [(e[0] - a[0]) / l, (e[1] - a[1]) / l], mu = (a[0] + e[0]) / 2, mv = (a[1] + e[1]) / 2, edge = within(mu, mv, 0.3), n = [d[1], -d[0]], out = edge ? (n[0] * mu + n[1] * (mv - 10) > 0 ? 1 : -1) : ground(mu + n[0] * 4, mv + n[1] * 4) < ground(mu - n[0] * 4, mv - n[1] * 4) ? 1 : -1
    const top = r.top - 26 - (edge ? 2.5 : 0), foot = r.foot - 27, m = max(1, Math.round(l / 2.6)), k = max(1, Math.round((top - foot) / 3)), at = range(k + 1).map((j) => range(m + 1).map((i) => { const y = foot + ((top - foot) * j) / k + (j && j < k ? (b.rand() - 0.5) * 1.6 : 0), o = out * (0.25 + (1 - j / k) * 1.7 + (j < k ? b.rand() * 1.1 : 0)); return [a[0] + (d[0] * l * i) / m + n[0] * o, y, a[1] + (d[1] * l * i) / m + n[1] * o] }))
    b.both(() => { for (let j = 0; j < k; j++) for (let i = 0; i < m; i++) { const col = () => b.jit(mix(rock, 0x8f7a5c, b.rand() * 0.6), 0.08); b.tri(at[j][i], at[j][i + 1], at[j + 1][i + 1], col()); b.tri(at[j][i], at[j + 1][i + 1], at[j + 1][i], col()) } if (edge) for (let i = 0; i < m; i++) { const q = at[k][i], w = at[k][i + 1], f = (g) => [g[0] - n[0] * out * 0.3, g[1], g[2] - n[1] * out * 0.3]; b.quad(q, w, f(w), f(q), grass) } })
  }
  for (const r of read('retaining')) {
    const [a, e] = r.pts.map((q) => here(...q)); if (hypot(...a) > 170 || (within(a[0], a[1], 0.4) && within(e[0], e[1], 0.4))) continue
    const l = hypot(e[0] - a[0], e[1] - a[1]), lo = Math.min(...r.foot) - 26.6, hi = Math.max(...r.top) - 26 + 0.5; b.box((a[0] + e[0]) / 2, lo, (a[1] + e[1]) / 2, l, hi - lo, r.thick || 1, tufa, 'fblrt', -Math.atan2(e[1] - a[1], e[0] - a[0]))
  }
  const roads = read('roads'), list = Array.isArray(roads) ? roads : roads.roads
  for (const r of list) {
    const w = r.half || 2.5
    for (let i = 0; i < r.pts.length - 1; i++) {
      const q0 = here(...r.pts[i]), q1 = here(...r.pts[i + 1]), l = hypot(q1[0] - q0[0], q1[1] - q0[1]); if (l < 0.1 || max(hypot(...q0), hypot(...q1)) > 330) continue
      const d = [(q1[0] - q0[0]) / l, (q1[1] - q0[1]) / l], stair = r.steps?.some(([f, t]) => i >= f && i < t), y = r.y && [r.y[i] - 26, r.y[i + 1] - 26], m = stair ? max(1, Math.round(abs(y[1] - y[0]) / 0.1625)) : max(1, Math.round(l / 5))
      const at = (t, e, up) => { const x = q0[0] + d[0] * l * t, z = q0[1] + d[1] * l * t; return [x - d[1] * w * e, up ?? (y ? y[0] + (y[1] - y[0]) * t : ground(x, z)) + 0.12, z + d[0] * w * e] }
      for (let k = 0; k < m; k++) {
        const mid = at((k + 0.5) / m, 0); if (within(mid[0], mid[2], 0)) continue
        const f = (h0, h1 = h0) => [at(k / m, 1, h0), at((k + 1) / m, 1, h1), at((k + 1) / m, -1, h1), at(k / m, -1, h0)]
        if (!stair) { b.quad(...f(), b.jit(0x8a8073, 0.05)); continue }
        const h = y[0] + ((y[1] - y[0]) * (k + (y[1] > y[0] ? 1 : 0))) / m, low = h - 0.1625; b.both(() => { b.quad(...f(h), b.jit(pale, 0.05)); b.quad(at(k / m, 1, low), at(k / m, -1, low), at(k / m, -1, h), at(k / m, 1, h), dim(pale, 0.75)); for (const e of [-1, 1]) if (![k / m, (k + 1) / m].some((t) => { const g = at(t, e); return within(g[0], g[2], 0) })) b.quad(at(k / m, e, h - 3), at((k + 1) / m, e, h - 3), at((k + 1) / m, e, h + 0.7), at(k / m, e, h + 0.7), tufa) })
      }
    }
  }
  const house = (x, z, w, d, h, yaw, y, wallC, gabled = true, roofC = C.tiles[2]) => b.at(x, y, z, () => { b.box(0, -2, 0, w, h + 2, d, wallC); const t = w * 0.17, q = w / 2 + 0.5, e = d / 2 + 0.5; if (!gabled) return; b.quad([q, h - 0.1, e], [q, h - 0.1, -e], [0, h + t, -e], [0, h + t, e], roofC); b.quad([-q, h - 0.1, -e], [-q, h - 0.1, e], [0, h + t, e], [0, h + t, -e], dim(roofC, 0.92)); for (const f of [-1, 1]) b.both(() => b.tri([-w / 2, h, f * d / 2], [w / 2, h, f * d / 2], [0, h + t, f * d / 2], wallC)) }, yaw)
  const walls = [0xe8c99a, 0xd9a878, 0xeedcb4, 0xc98a62, 0xe3b98a]
  let k = 0
  for (const q of read('plots')) { const [x, z] = here(q.x, q.z), r = hypot(x, z); if (r > 300 || z < -160 || within(x, z, 6)) continue; k++; house(x, z, q.w, q.d, 7 + ((k * 7) % 5) * 1.4, q.yaw - 0.5585, q.y !== undefined ? q.y - 26 : ground(x, z), walls[k % 5], true, C.tiles[k % 4]) }
  // monuments; the largest are squares and courts, drawn as open ground
  for (const q of read('landmarks')) { if (q.id === 'capitol' || q.id === 'rostra') continue; const [x, z] = here(q.x, q.z), r = hypot(x, z); if (r > 330 || z < -160) continue; const y = min(ground(x, z), (q.floor || 0) - 26), big = max(q.w, q.d) > 60; if (big && q.id !== 'records') { b.box(x, y, z, q.w, 0.6, q.d, 0xdcc497, 'fblrt', q.yaw - 0.5585); continue } house(x, z, q.w, q.d, min(q.h, q.id === 'records' ? 20 : 16) * 0.8, q.yaw - 0.5585, q.id === 'records' ? -22 : y, 0xdcc19a, true, C.tiles[1]) }
}
export default {
  id: 'jupiter', kind: 'grand', name: 'Jupiter Optimus Maximus', sub: 'The Capitoline temple as rebuilt in 69 BC', notes: [
    { kind: 'known', text: 'This is the second temple. The first burned in 83 BC; Quintus Lutatius Catulus rebuilt it on the same foundations and dedicated it in 69 BC.' },
    { kind: 'known', text: 'Three rows of columns in front, one along each side, and three rooms under one roof: Jupiter in the middle, Juno and Minerva beside him.' },
    { kind: 'known', text: 'The gaps between the columns were too wide for stone, so the beams were timber. Vitruvius calls the temple low, broad and heavy-topped.' },
    { kind: 'known', text: 'Catulus covered the roof with gilded bronze tiles. Not everyone approved.' },
    { kind: 'likely', text: 'Six columns across, hangings between the middle four, and horses at the roof’s corners: from a coin of 43 BC. The columns are white all the way down; red feet are a later fashion.' },
    { kind: 'likely', text: 'Jupiter’s four-horse chariot stood on the first temple from 296 BC. On the second, one kind of coin seems to show it; another has a single horseman.' },
    { kind: 'likely', text: 'The size. We fill the whole platform, 53 by 62 metres, as most plans do. That is not certain: a study of 2021 puts a smaller temple on it.' },
    { kind: 'guessed', text: 'The height, 33 metres to the ridge. No ancient source gives one; the columns follow a modern estimate of 16.6 metres.' },
    { kind: 'guessed', text: 'The rooms are mostly guesswork: paintings, ceilings, floors, marble columns, the wall of nails, the look of Juno and Minerva. So is the wording of Catulus’s name outside.' },
    { kind: 'guessed', text: 'The thunderbolt in the gable, from a coin of 78 BC. The wooden eagles are described only in AD 69.' },
    { kind: 'guessed', text: 'The terrace is cut short to fit our hill. The real one was larger, with a colonnade and other temples, such as that of Fides.' },
    { kind: 'known', text: 'Ancient writers name the kings and Brutus, tall Jupiter, bronze Apollo, both sets of trophies and Cicero’s Minerva. The small Victories, eagles and altars are invented, and so is every statue’s place.' },
  ],
  pieces: {
    temple: { w: 55.4, d: 69, h: 40, versions: ['near', 'mid', 'far'], borrow: 0.5, cell: 0.45, draw: temple }, terrace: { w: 65, d: 90, h: 16, versions: ['near', 'mid', 'far'], borrow: 0.7, cell: 0.4, draw: terrace },
    ...Object.fromEntries([['Front', 65, 1], ['Right', 1, 90], ['Back', 65, 1], ['Left', 1, 90]].map(([n, w, d]) => ['wall' + n, { w, d, h: 27.6, versions: ['near', 'mid', 'far'], ground: 0, cell: 0.4, draw: (b) => wall(b, n.toLowerCase()) }])),
    rooms: { w: 28.6, d: 27, h: 16, versions: ['near'], cell: 0.3, reach: 10, ground: 0, draw: rooms },
    shut: { versions: ['near'], draw: shut }, around: { versions: ['near'], ground: 0, cell: 1.6, draw: around },
  },
}
