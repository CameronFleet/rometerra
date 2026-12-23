// The small temples, as pieces that are put together eighteen ways (kit-temples.js says how): bodies without columns, three
// columns, a sign for the top of each roof, and what stands before or in them. Facts and guesses: sources/kit-temples.md.
// +z is the front. Every body fits a lot of 9.66 x 9 m. Undersides are closed: one looks up into porches and eaves.
// Tints (kit-view.js colours): 1 walls, 2 roof, 3 doors, gable ground and painted bands.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane } from '../kit/forum.js'
import { C, dim, slope, ridge, lamp, amphora } from '../kit/parts.js'
import { garland } from '../kit/kit.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, max, round, hypot } = Math, SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i)
const WHITE = [1.1, 1.04, 0.82], CREAM = [1.04, 0.94, 0.7], TUFA = 0xc2a273, TUFA2 = 0xae8f63, STEP = 0xdcc69c, GILT = S.gilt, BRONZE = 0xb07a38, DARK = 0x33241d, WOOD = 0x8a5030, LEAF = [0x5f7d38, 0x7f9a44, 0x4d6b34], SKIN = 0xd9a07a, PLAIN = 0xffffff, SILVER = [1.12, 1.16, 1.2]
const wall = (b, fn) => b.flag(1, fn), paint = (b, fn) => b.flag(3, fn)
const disc = (r, n, x = 0, y = 0) => range(n).map((i) => [x + cos((i * tau) / n) * r, y + sin((i * tau) / n) * r])
const flat = (b, pts, z, color) => { for (let i = 1; i < pts.length - 1; i++) b.tri([...pts[0], z], [...pts[i], z], [...pts[i + 1], z], color) }
// ---------------------------------------------------------------- parts of a building
function podium(b, { X, z0, z1, y0 = 0, h, stone = TUFA, trim = CREAM }) {
  const L = b.level, zc = (z0 + z1) / 2, d = z1 - z0
  if (!L) return b.box(0, y0, zc, 2 * X, h, d, stone, 'fblrt')
  const t = max(0.1, h * 0.17), o = 0.1
  b.frame([[o, y0, 0.8], [o, y0 + t * 0.6], [0, y0 + t, 0.8]], -X, X, z0, z1, trim, 99)
  b.frame([[0, y0 + t, 0.85], [0, y0 + h - t]], -X, X, z0, z1, stone, 99)
  b.frame([[0, y0 + h - t, 0.7], [o, y0 + h - t * 0.55], [o, y0 + h]], -X, X, z0, z1, trim, 99)
  b.quad([-X - o, y0 + h, z1 + o], [X + o, y0 + h, z1 + o], [X + o, y0 + h, z0 - o], [-X - o, y0 + h, z0 - o], STEP)
  if (L < 2 || h < 0.7) return
  for (const [m, l] of [[faceTo(X, zc, pi / 2), d / 2], [faceTo(-X, zc, -pi / 2), d / 2], [faceTo(0, z0, pi), X]]) for (const j of [0, 1]) for (const i of range(4)) { // squared blocks
    const w = (2 * l) / 4, a = -l + i * w + (j ? w * 0.5 : 0), c = Math.min(l, a + w) - 0.03, v = y0 + t + 0.03 + (j * (h - 2 * t)) / 2
    if (a < l - 0.3) pane(b, m, a + 0.03, c, v, v + (h - 2 * t) / 2 - 0.05, 0.015, b.jit(i % 2 ? stone : TUFA2, 0.06))
  }
}
function steps(b, w, z, h, n, tread, y0 = 0) {
  if (!b.level) { const e = z + tread * (n - 1); b.quad([-w, y0, e], [w, y0, e], [w, y0 + h, z], [-w, y0 + h, z], dim(STEP, 0.94)); return }
  const g = b.level === 2 ? 1 : 2, N = Math.ceil(n / g)
  for (const i of range(N)) { const y = y0 + (h * i * g) / n, Y = y0 + (h * Math.min(n, (i + 1) * g)) / n, Z = z + tread * (n - 1 - i * g); b.quad([-w, y, Z], [w, y, Z], [w, Y, Z], [-w, Y, Z], dim(STEP, 0.8)); if (Z - z > 0.02) b.quad([-w, Y, Z], [w, Y, Z], [w, Y, max(z, Z - tread * g)], [-w, Y, max(z, Z - tread * g)], b.jit(STEP, 0.03)) }
}
// Below the street: for ground that falls away a little.
const under = (b, X, z0, z1, deep = 1.5) => b.box(0, -deep, (z0 + z1) / 2, 2 * X, deep, z1 - z0, TUFA2, 'fblr')
const cheeks = (b, x0, x1, z0, z1, h) => { for (const s of SIDES) { const x = (s * (x0 + x1)) / 2; b.box(x, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, TUFA, 'flrt'); if (b.level) b.box(x, h, (z0 + z1) / 2, x1 - x0 + 0.14, 0.12, z1 - z0 + 0.14, CREAM, 'fblrtd') } }
// A door in the wall map m: a dark frame's depth, two leaves in the temple's paint, bronze studs, a moulded frame.
function door(b, m, half, high, { frame = CREAM, y = 0 } = {}) {
  paint(b, () => pane(b, m, -half, half, y, y + high, 0.03, 0xd8d0c8)); if (!b.level) return
  const f = 0.2; pane(b, m, -half - f, -half, y, y + high, 0.09, frame); pane(b, m, half, half + f, y, y + high, 0.09, frame); pane(b, m, -half - f - 0.1, half + f + 0.1, y + high, y + high + 0.32, 0.13, frame)
  b.quad(m(-half - f - 0.1, y + high, 0), m(half + f + 0.1, y + high, 0), m(half + f + 0.1, y + high, 0.13), m(-half - f - 0.1, y + high, 0.13), dim(frame, 0.7))
  pane(b, m, -0.03, 0.03, y, y + high, 0.045, DARK)
  if (b.level < 2) return
  for (const s of SIDES) for (const j of range(3)) { const a = s > 0 ? 0.13 : -half + 0.1, v = y + 0.15 + (j * (high - 0.2)) / 3; paint(b, () => pane(b, m, a, a + half - 0.23, v, v + (high - 0.2) / 3 - 0.15, 0.05, 0xa8a09a)); const c = a + (half - 0.23) / 2, w = v + (high - 0.2) / 6 - 0.07; b.quad(m(c, w - 0.07, 0.07), m(c + 0.07, w, 0.07), m(c, w + 0.07, 0.07), m(c - 0.07, w, 0.07), GILT) }
}
// The closed room: plastered walls in the temple's tint, a painted foot, flat pillars at the corners, a door in front.
function room(b, { x, z0, z1, y, h, half = 0.95, high = 2.7, sides = 'fblr' }) {
  const L = b.level, zc = (z0 + z1) / 2, d = (z1 - z0) / 2
  const F = { f: [faceTo(0, z1, 0, y), x], b: [faceTo(0, z0, pi, y), x], r: [faceTo(x, zc, pi / 2, y), d], l: [faceTo(-x, zc, -pi / 2, y), d] }
  for (const s of sides) {
    const [m, l] = F[s]
    wall(b, () => { if (!L) return pane(b, m, -l, l, 0, h, 0, PLAIN, 0.85, 0.85, 1, 1); pane(b, m, -l, l, 0, 0.9, 0, PLAIN, 0.7, 0.7, 0.85, 0.85); pane(b, m, -l, l, 0.9, h, 0, PLAIN, 0.95, 0.95, 1, 1) })
    if (!L) continue
    paint(b, () => pane(b, m, -l, l, 0.08, 0.78, 0.025, 0xe8e0d8)); pane(b, m, -l, l, 0.78, 0.88, 0.05, CREAM)
    for (const e of SIDES) { const u = e * (l - 0.19); pane(b, m, u - 0.21, u + 0.21, 0.88, h - 0.28, 0.05, WHITE); if (L === 2) pane(b, m, u - 0.27, u + 0.27, h - 0.28, h, 0.09, CREAM) }
    if (L < 2 || s === 'f') continue
    for (const j of [0, 1]) for (const i of range(3)) { const w = (2 * l - 0.9) / 3, a = -l + 0.45 + i * w, v = 1.02 + (j * (h - 1.45)) / 2; wall(b, () => pane(b, m, a + 0.05, a + w - 0.05, v, v + (h - 1.45) / 2 - 0.1, 0.018, dim(PLAIN, (i + j) % 2 ? 0.9 : 1.06))) }
  }
  if (sides.includes('f') && half) door(b, F.f[0], half, high)
}
// The beams, solid from below, with a painted frieze; near by: plaques in it and a coffered ceiling over the porch.
function beams(b, { X, z0, z1, y, h, porch, marble = false }) {
  const L = b.level, zc = (z0 + z1) / 2, d = z1 - z0
  b.box(0, y, zc, 2 * X, h, d, L ? WHITE : CREAM, 'fblrd'); if (!L) return paint(b, () => { for (const [m, l] of [[faceTo(0, z1), X], [faceTo(X, zc, pi / 2), d / 2], [faceTo(-X, zc, -pi / 2), d / 2]]) pane(b, m, -l, l, y + h * 0.4, y + h * 0.85, 0.02, 0xe8e0d8) })
  for (const [k, [m, l]] of [[faceTo(0, z1), X], [faceTo(X, zc, pi / 2), d / 2], [faceTo(-X, zc, -pi / 2), d / 2], [faceTo(0, z0, pi), X]].entries()) {
    paint(b, () => pane(b, m, -l, l, y + h * 0.38, y + h * 0.84, 0.02, 0xe8e0d8)); if (L < 2) continue
    pane(b, m, -l, l, y + h * 0.3, y + h * 0.38, 0.05, GILT); if (k === 3) continue
    const n = round((2 * l) / max(0.72, h * 1.5)); for (const i of range(n)) { const u = -l + ((i + 0.5) * 2 * l) / n, v = y + h * 0.61, r = h * 0.17; if (marble) pane(b, m, u - 0.07, u + 0.07, y + h * 0.38, y + h * 0.84, 0.045, WHITE); else b.quad(m(u, v - r, 0.04), m(u + r, v, 0.04), m(u, v + r, 0.04), m(u - r, v, 0.04), i % 2 ? CREAM : GILT) }
  }
  if (L < 2 || !porch) return
  const n = 4, w = (2 * X - 0.9) / n, dz = porch[1] - porch[0] - 0.5
  for (const i of range(n)) { const a = -X + 0.45 + i * w + 0.1, c = a + w - 0.2, p = porch[0] + 0.25, q = p + dz, Y = y - 0.015; paint(b, () => b.quad([a, Y, p], [c, Y, p], [c, Y, q], [a, Y, q], 0xd0c8c0)); const e = (a + c) / 2, f = (p + q) / 2; b.quad([e - 0.13, Y - 0.02, f], [e, Y - 0.02, f - 0.13], [e + 0.13, Y - 0.02, f], [e, Y - 0.02, f + 0.13], GILT) }
}
// A gabled roof, ridge along z. X: half its width at the eaves, y its lower edge there; boards below, a painted gable at both ends set back by `deep`.
function roof(b, { X, z0, z1, y, rise, deep = 0.45, back = 0.25, pitch = 1.0, row = 1.6, t = 0.24, leaves = true, on = 0 }) {
  const L = b.level, len = z1 - z0, run = hypot(X, X * rise), top = y + rise * X
  if (L && on) for (const s of SIDES) { const e = s * on, h = y + rise * (X - on) + 0.02, q = [[e, y - 0.06, z1 - 0.3], [e, y - 0.06, z0 + 0.2], [e, h, z0 + 0.2], [e, h, z1 - 0.3]]; b.quad(...(s > 0 ? q : q.reverse()), CREAM) } // between the beam and the boards
  for (const s of SIDES) slope(b, (u, v, h) => [s * X * (1 - v), y + t + rise * X * v + h, s > 0 ? z1 - len * u : z0 + len * u], len, run, { pitch, row })
  if (L) b.flag(2, () => ridge(b, [0, top + t + 0.05, z0], [0, top + t + 0.05, z1], 0.16))
  for (const s of SIDES) {
    const q = [[s * X, y, z1], [s * X, y, z0], [0, top, z0], [0, top, z1]]; b.quad(...(s > 0 ? q.reverse() : q), L ? WOOD : dim(CREAM, 0.6)) // the boards, seen from below
    const e = [[s * X, y, s > 0 ? z1 : z0], [s * X, y, s > 0 ? z0 : z1], [s * X, y + t + 0.05, s > 0 ? z0 : z1], [s * X, y + t + 0.05, s > 0 ? z1 : z0]]; b.quad(...e, CREAM)
    if (L === 2) { const g = X > 6 ? 2.2 : 1.1, w = X > 6 ? 0.3 : 0.16; for (const i of range(round(len / g))) b.box(s * (X - 0.45), y - 0.06 + rise * 0.45, z0 + 0.4 + i * g, 0.75, 0.13, w, dim(WOOD, 0.8), 'fbd') } // rafters' ends
  }
  for (const [z, f, in_] of [[z1, 1, deep], [z0, -1, back]]) b.at(0, 0, z, () => {
    b.quad([-X, y, 0], [0, top, 0], [0, top + t + 0.09, 0], [-X, y + t + 0.09, 0], CREAM, 1, 1, 1, 1); b.quad([0, top, 0], [X, y, 0], [X, y + t + 0.09, 0], [0, top + t + 0.09, 0], CREAM)
    if (L === 2 && f > 0) paint(b, () => { for (const s of SIDES) for (const i of range(7)) { const p = (i + 0.5) / 7, x = s * X * (1 - p), v = y + rise * X * p + t * 0.55; b.quad([x, v - 0.09, 0.02], [x + 0.13, v, 0.02], [x, v + 0.09, 0.02], [x - 0.13, v, 0.02], 0xe0d0c0) } })
    const g = X - 0.2; paint(b, () => b.tri([-g, y + 0.02, -in_], [g, y + 0.02, -in_], [0, y + rise * g, -in_], f > 0 ? 0xf0e8e0 : 0xb8b0a8))
    if (L === 2 && f > 0) { b.box(0, y - 0.02, -in_ / 2, 2 * g, 0.09, in_, CREAM, 'fbtd') } 
    if (L && f > 0 && leaves) for (const s of SIDES) b.at(s * (X - 0.22), y + t + 0.08, -0.12, () => b.antefix(0.5, 0.62, 0.09, GILT))
  }, f > 0 ? 0 : pi)
  if (L && leaves) b.box(0, top + t, z1 - 0.3, 0.62, 0.34, 0.5, CREAM, 'fblrt') // what the sign stands on
  return top
}
// ---------------------------------------------------------------- the bodies
export const TALL = { y: 1.14, col: 3.7, top: [0, 7.32, 2.75], gable: [0, 5.95, 2.62], foot: [2.95, 1.07, 3.25] }
function tall(b) {
  under(b, 3.5, -4.05, 4.1)
  podium(b, { X: 3.55, z0: -4.1, z1: 2.55, h: 1.14 }); steps(b, 2.35, 2.62, 1.14, 6, 0.31); cheeks(b, 2.35, 3.55, 2.6, 3.95, 0.95)
  room(b, { x: 2.8, z0: -3.8, z1: -0.45, y: 1.14, h: 3.7 })
  beams(b, { X: 3.3, z0: -3.95, z1: 2.45, y: 4.84, h: 0.58, porch: [-0.45, 2.45] })
  lamp(b, 0, 3.6, 0.9, 3, 0)
  roof(b, { on: 3.28, X: 4.25, z0: -4.35, z1: 3.05, y: 5.4, rise: 0.4 })
}
export const LOW = { y: 0.16, col: 3.3, top: [0, 6.02, 2.95], gable: [0, 4.55, 2.62] }
function low(b) {
  under(b, 3.95, -4.1, 2.5)
  const L = b.level, y = 0.16
  podium(b, { X: 3.95, z0: -4.1, z1: 2.5, h: y, stone: STEP })
  room(b, { x: 3.4, z0: -3.85, z1: -0.1, y, h: 3.3 })
  for (const s of SIDES) { wall(b, () => b.box(s * 3.2, y, 0.75, 0.4, 3.3, 1.7, PLAIN, 'flr')); if (L) { paint(b, () => b.box(s * 3.2, y, 0.76, 0.46, 0.78, 1.74, 0xe8e0d8, 'flr')); b.box(s * 3.2, y + 3.0, 0.78, 0.56, 0.3, 1.8, CREAM, 'flrd') } } // the side walls run on beside the porch
  beams(b, { X: 3.55, z0: -4, z1: 1.75, y: y + 3.3, h: 0.5, porch: [-0.1, 1.75] })
  lamp(b, 0, 2.7, 1.0, 3, 0)
  roof(b, { on: 3.53, X: 4.75, z0: -4.4, z1: 3.05, y: 3.7, rise: 0.4, deep: 1.25, t: 0.28 })
}
export const SIX = { y: 1.3, col: 4.5, top: [0, 8.02, 2.45], gable: [0, 7.0, 2.36], foot: [3.45, 1.25, 3.2] }
function six(b) {
  under(b, 3.9, -4.05, 4.1)
  podium(b, { X: 3.95, z0: -4.1, z1: 2.4, h: 1.3, stone: WHITE, trim: WHITE }); steps(b, 2.95, 2.47, 1.3, 7, 0.28); cheeks(b, 2.95, 3.95, 2.45, 3.95, 1.13)
  room(b, { x: 3.0, z0: -3.8, z1: -0.45, y: 1.3, h: 4.5, half: 1.05, high: 3.2 })
  beams(b, { X: 3.72, z0: -3.95, z1: 2.3, y: 5.8, h: 0.78, porch: [-0.45, 2.3], marble: true })
  if (b.level === 2) for (const i of range(20)) b.box(-3.8 + i * 0.4, 6.44, 2.36, 0.17, 0.14, 0.14, WHITE, 'flrd')
  lamp(b, 0, 4.2, 0.9, 3, 0)
  roof(b, { on: 3.7, X: 4.1, z0: -4.2, z1: 2.68, y: 6.56, rise: 0.3, deep: 0.3 })
}
// Round: the steps, the closed drum, and the roof with its beam, to be used apart or together.
const ring = (b, prof, n, col) => b.lathe(prof, n, col, 0, tau, pi / n)
const N = (b) => (b.level === 2 ? 20 : b.level ? 12 : 8)
const roundBase = (b) => ring(b, b.level ? [[4.4, -1.5, 0.7], [4.4, 0, 0.8], [4.4, 0.15], [4.1, 0.15, 0.85], [4.1, 0.3], [3.8, 0.3, 0.85], [3.8, 0.45], [0, 0.45]] : [[4.4, -1.5], [4.4, 0], [3.8, 0.45], [0, 0.45]], N(b), [TUFA2, STEP, dim(STEP, 1.05), STEP, dim(STEP, 1.05), CREAM, STEP])
const roundFloor = (b) => ring(b, [[3.95, -1.5, 0.75], [3.95, 0.12], [0, 0.12]], N(b), [STEP, dim(STEP, 1.03)])
function drum(b) {
  const L = b.level, n = L === 2 ? 16 : 8, R = 2.3, h = 3.9
  wall(b, () => ring(b, L ? [[R, 0, 0.75], [R, 0.9], [R, h]] : [[R, 0, 0.85], [R, h]], n, PLAIN)); if (L) { paint(b, () => ring(b, [[R + 0.03, 0.08], [R + 0.03, 0.8]], n, 0xe8e0d8)); ring(b, [[R + 0.06, 0.8, 0.8], [R + 0.06, 0.9], [R, 0.92]], n, CREAM); ring(b, [[R, h - 0.3, 0.8], [R + 0.1, h - 0.2], [R + 0.1, h]], n, CREAM) }
  if (L === 2) for (const i of range(16)) if (i % 2) { const a = (i * tau) / 16; if (cos(a) > 0.8) continue; wall(b, () => pane(b, faceTo(sin(a) * R * cos(pi / 16), cos(a) * R * cos(pi / 16), a), -0.36, 0.36, 1.1, 3.4, 0.02, dim(PLAIN, 0.88))) }
  lamp(b, 0, 2.6, 3.2, 3, 0)
  b.box(0, 0, R - 0.25, 2.9, 3.35, 0.5, WHITE, 'flrt'); door(b, faceTo(0, R), 0.85, 2.65)
}
export const ROUND = { high: 0.62, top: [0, 2.72, 0] }
function roundRoof(b) {
  const L = b.level, n = N(b), R = 3.62, E = 4.35, h = 0.62, Y = 2.55
  ring(b, [[R, 0], [R, h]], n, L ? WHITE : CREAM); b.at(0, 0, 0, () => ring(b, [[0, 0], [R, 0]], n, L ? dim(CREAM, 0.9) : CREAM)); paint(b, () => ring(b, [[R + 0.02, h * 0.36], [R + 0.02, h * 0.82]], n, 0xe8e0d8))
  if (L === 2) { ring(b, [[R + 0.05, h * 0.28], [R + 0.05, h * 0.36]], n, GILT); paint(b, () => b.at(0, -0.02, 0, () => ring(b, [[2.55, 0], [3.1, 0]], n, 0xd0c8c0))); for (const i of range(n)) { const a = (i * tau) / n, m = faceTo(sin(a) * R * cos(pi / n), cos(a) * R * cos(pi / n), a), v = h * 0.6; b.quad(m(0, v - 0.12, 0.05), m(0.12, v, 0.05), m(0, v + 0.12, 0.05), m(-0.12, v, 0.05), i % 2 ? CREAM : GILT) } }
  ring(b, [[R - 0.02, h, 0.7], [E, h - 0.02, 0.8]], n, WOOD); ring(b, [[E, h - 0.02], [E, h + 0.2]], n, CREAM)
  const rows = L === 2 ? 4 : L ? 2 : 1, P = (j) => { const t = j / rows; return [E * (1 - t) + 0.3 * t, h + 0.2 + (Y - h - 0.2) * (t ** 0.93)] }
  b.flag(2, () => { for (const j of range(rows)) { const [r, y] = P(j), [q, Q] = P(j + 1); for (const i of range(n)) b.lathe([[r + (L === 2 ? 0.07 : 0), y + (L === 2 && j ? 0.05 : 0), L === 2 ? 0.9 : 1], [q, Q]], 1, b.jit(L ? [0xe37c47, 0xc55230, 0xcf5935][(i + j) % 3] : 0xcf5f38, 0.05), (i * tau) / n, ((i + 1) * tau) / n, pi / n) }
    if (L === 2) for (const i of range(n)) { const a = (i * tau) / n + pi / n; b.limb([sin(a) * E, h + 0.24, cos(a) * E], [sin(a) * 0.3, Y + 0.02, cos(a) * 0.3], 0.09, 0.05, 0xd86a3c, 3, false) } })
  if (L) ring(b, [[0.42, Y - 0.05], [0.42, Y + 0.12], [0.3, Y + 0.17], [0, Y + 0.17]], 8, CREAM)
}
export const CANOPY = { y: 0.12, col: 3.5, top: [0, 6.12, 3.0], gable: [0, 4.72, 2.95] }
function canopy(b) {
  under(b, 3.4, -3.4, 3.4)
  podium(b, { X: 3.4, z0: -3.4, z1: 3.4, h: 0.12, stone: STEP })
  beams(b, { X: 3.1, z0: -3.1, z1: 3.1, y: 3.62, h: 0.5, porch: [-3.1, 3.1] })
  lamp(b, 0, 2.8, 0, 3, 0)
  roof(b, { X: 3.95, z0: -3.6, z1: 3.6, y: 4.1, rise: 0.42, deep: 0.55, back: 0.55 })
}
// For the god of oaths: a roof with a hole in it, for one swears under the open sky.
export const SKY = { y: 1.0, col: 3.2, top: [0, 5.1, 2.85] }
function sky(b) {
  under(b, 3.6, -4.05, 3.9)
  const L = b.level, y = 1.0, X = 3.35, z0 = -3.85, z1 = 0.95, H = 4.35, hx = 1.45, a = -2.75, c = 0.0, E = 3.95
  podium(b, { X: 3.7, z0: -4.1, z1: 2.6, h: y }); steps(b, 2.4, 2.67, y, 5, 0.32); cheeks(b, 2.4, 3.6, 2.65, 3.85, 0.82)
  room(b, { x: X, z0, z1, y, h: H })
  // the porch: four columns, a beam, and a roof leaning on the wall
  b.box(0, y + 3.2, 1.75, 6.6, 0.42, 1.6, L ? WHITE : CREAM, 'flrd'); if (L) paint(b, () => pane(b, faceTo(0, 2.55), -3.3, 3.3, y + 3.34, y + 3.54, 0.02, 0xe8e0d8))
  slope(b, (u, s, h) => [-3.6 + 7.2 * u, y + 3.62 + 0.62 * s + h, 2.95 - 2.0 * s], 7.2, 2.1, { pitch: 0.85, row: 1.1 }); b.quad([-3.6, y + 3.6, 0.95], [3.6, y + 3.6, 0.95], [3.6, y + 3.6, 2.95], [-3.6, y + 3.6, 2.95], WOOD); b.quad([-3.6, y + 3.58, 2.95], [3.6, y + 3.58, 2.95], [3.6, y + 3.74, 2.95], [-3.6, y + 3.74, 2.95], CREAM)
  for (const s of SIDES) { const q = [[s * 3.6, y + 3.6, 2.95], [s * 3.6, y + 3.6, 0.95], [s * 3.6, y + 4.3, 0.95]]; b.tri(...(s > 0 ? q : [q[1], q[0], q[2]]), CREAM) }
  lamp(b, 0, y + 2.6, 1.8, 3, 0); lamp(b, 0, y + 2.2, (a + c) / 2, 3, 0)
  // the great roof: four slopes up to the edge of the opening, and the walls of the room seen through it
  const Y = y + H, T = Y + 0.25 + 0.42 * (E - hx), lo = [[-E, 1.5], [E, 1.5], [E, -4.4], [-E, -4.4]], hi = [[-hx, c], [hx, c], [hx, a], [-hx, a]]
  for (const i of range(4)) { const p = lo[i], q = lo[(i + 1) % 4], r = hi[(i + 1) % 4], t = hi[i], len = hypot(q[0] - p[0], q[1] - p[1]); slope(b, (u, s, h) => { const e = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], f = [t[0] + (r[0] - t[0]) * u, t[1] + (r[1] - t[1]) * u]; return [e[0] + (f[0] - e[0]) * s, Y + 0.2 + (T - Y - 0.2) * s + h, e[1] + (f[1] - e[1]) * s] }, len * 0.8, 2.8, { pitch: 1, row: 1.4 }) }
  b.quad([-E, Y, -4.4], [E, Y, -4.4], [E, Y, 1.5], [-E, Y, 1.5], WOOD); b.frame([[0, Y], [0, Y + 0.26]], -E, E, -4.4, 1.5, CREAM, 99)
  const zc = (a + c) / 2, dz = (c - a) / 2, rim = L ? GILT : CREAM
  for (const [x, z, yaw, l] of [[0, a, 0, hx], [0, c, pi, hx], [-hx, zc, pi / 2, dz], [hx, zc, -pi / 2, dz]]) pane(b, faceTo(x, z, yaw), -l, l, y + 1.4, T + 0.28, 0, L ? 0x8b4a38 : 0x6d4034, 0.35, 0.35, 1, 1)
  b.quad([-hx, y + 1.4, c], [hx, y + 1.4, c], [hx, y + 1.4, a], [-hx, y + 1.4, a], 0x7a5a48, 0.6, 0.6, 0.6, 0.6)
  for (const s of SIDES) { b.box(0, T, zc + s * (dz + 0.14), 2 * hx + 0.56, 0.32, 0.28, rim, 'fbt'); b.box(s * (hx + 0.14), T, zc, 0.28, 0.32, 2 * dz, rim, 'lrt') }
}
// A walled court with shut gates, an altar and a small shrine at its end.
export const COURT = { top: [0, 5.05, -0.95] }
function court(b) {
  under(b, 4.45, -4.1, 3.9)
  const L = b.level, X = 4.5, z0 = -4.15, z1 = 3.95, h = 2.0, w = 0.36
  b.quad([-X, 0.06, z1], [X, 0.06, z1], [X, 0.06, z0], [-X, 0.06, z0], 0xc9a877)
  const run = (x, z, len, yaw) => b.at(x, 0, z, () => { wall(b, () => b.box(0, 0, 0, len, h, w, PLAIN, 'fblr')); if (L) paint(b, () => { for (const f of [0, pi]) pane(b, faceTo(0, 0, f), -len / 2, len / 2, 0, 0.7, w / 2 + 0.02, 0xe8e0d8) }); b.flag(2, () => { for (const s of SIDES) { const n = L === 2 ? round(len / 0.6) : 1; for (const i of range(n)) { const p = -len / 2 + (len * i) / n, q = p + len / n, c = b.jit(L === 2 ? [0xe37c47, 0xc55230, 0xcf5935][i % 3] : 0xcf5f38, 0.04), k = [[p, h, s * 0.36], [q, h, s * 0.36], [q, h + 0.28, 0], [p, h + 0.28, 0]]; b.quad(...(s > 0 ? k : k.reverse()), c) } } }); if (L) b.quad([-len / 2, h, -0.36], [len / 2, h, -0.36], [len / 2, h, 0.36], [-len / 2, h, 0.36], dim(WOOD, 0.9)) }, yaw)
  run(0, z0 + w / 2, 2 * X, 0); for (const s of SIDES) { run(s * (X - w / 2), (z0 + z1) / 2, z1 - z0 - 2 * w, pi / 2); run(s * (X / 2 + 0.72), z1 - w / 2, X - 1.44, 0) }
  // the gate: two piers, a lintel, a gable of its own
  for (const s of SIDES) b.box(s * 1.2, 0, z1 - 0.2, 0.5, 2.75, 0.62, WHITE, 'fblr'); b.box(0, 2.55, z1 - 0.2, 3.1, 0.35, 0.72, CREAM, 'fblrd')
  for (const f of [0, pi]) b.at(0, 0, z1 - 0.2, () => door(b, faceTo(0, 0.02), 0.95, 2.5), f)
  b.at(0, 2.9, z1 - 0.2, () => { for (const s of SIDES) slope(b, (u, v, q) => [s * 1.75 * (1 - v), 0.05 + 0.75 * v + q, s * (0.6 - 1.2 * u)], 1.2, 1.9, { pitch: 0.6, row: 1 }); for (const f of [0, pi]) b.at(0, 0, 0, () => paint(b, () => b.tri([-1.7, 0, 0.45], [1.7, 0, 0.45], [0, 0.75, 0.45], 0xf0e8e0)), f); b.quad([-1.75, 0.02, -0.6], [1.75, 0.02, -0.6], [1.75, 0.02, 0.6], [-1.75, 0.02, 0.6], WOOD) })
  // the shrine
  b.at(0, 0, 0, () => { podium(b, { X: 1.75, z0: -3.75, z1: -0.85, h: 0.5 }); room(b, { x: 1.5, z0: -3.6, z1: -1.7, y: 0.5, h: 2.7, half: 0.55, high: 1.9 }); for (const s of SIDES) column(b, 'tuscan', s * 1.35, 0.5, -1.05, 2.7, 0.17); beams(b, { X: 1.62, z0: -3.7, z1: -0.88, y: 3.2, h: 0.36 }); roof(b, { on: 1.6, X: 2.15, z0: -3.85, z1: -0.6, y: 3.55, rise: 0.45, deep: 0.25, pitch: 0.75, row: 1.2, t: 0.16 }) })
  altar(b, 0, 0.7, 1); lamp(b, 0, 1.9, 0.9, 3, 0); lamp(b, 0, 2.4, 4.6, 2, 0)
}
function altar(b, x, z, s = 1) { b.at(x, 0, z, () => { if (!b.level) return b.box(0, 0, 0, 0.9, 1.0, 0.65, CREAM, 'fblrt'); b.box(0, 0, 0, 1.05, 0.16, 0.8, STEP, 'fblrt'); b.box(0, 0.16, 0, 0.78, 0.68, 0.52, TUFA, 'fblr'); b.box(0, 0.84, 0, 1.02, 0.16, 0.76, CREAM, 'fblrtd'); if (b.level === 2) { b.at(0, 0.74, 0.27, () => garland(b, 0.74, 0.22, 0.07, LEAF, 5)); fire(b, 0, 1.0, 0, 0.5) } }, 0, s) }
const fire = (b, x, y, z, h) => b.lit(1.3, () => { for (const i of range(b.level === 2 ? 3 : 1)) b.at(x + [0, 0.12, -0.1][i] * h, y, z + [0, 0.06, -0.08][i] * h, () => b.lathe([[0.22 * h, 0], [0.26 * h, 0.3 * h], [0, h * [1, 0.65, 0.55][i]]], b.level === 2 ? 5 : 4, [C.ember, C.flame])) })
// A spring under rough rock, with an arch of plain stone, a pool, and the nymph beside the water.
export const GROTTO = { top: [0, 4.2, -2.2] }
function grotto(b) {
  under(b, 3.6, -3.6, 1.8)
  const L = b.level, rock = [0xa89a78, 0x95886a, 0xb8aa86], n = L === 2 ? 7 : L ? 5 : 4
  const lump = (x, y, z, rx, ry, rz, i, ry0 = 0) => b.at(x, y, z, () => b.lathe([[0.9, 0, 0.75], [1, 0.35], [0.72, 0.78], [0, 1]], n, b.jit(rock[i % 3], 0.05)), ry0, [rx, ry, rz])
  const list = [[-2.9, 0, -2.6, 1.5, 3.2, 1.4], [2.9, 0, -2.7, 1.5, 2.9, 1.4], [0, 0, -3.1, 2.2, 4.1, 0.95], [-1.7, 0, -3.0, 1.3, 3.8, 1.0], [1.6, 0, -3.0, 1.4, 3.6, 1.0], [-3.6, 0, -1.1, 0.8, 1.5, 0.9], [3.6, 0, -1.2, 0.8, 1.2, 0.8]]
  for (const [i, q] of (L ? list : list.slice(0, 3)).entries()) lump(...q, i, i * 0.7)
  // the arch, the dark behind it, water running out of a stone lip
  const m = faceTo(0, -1.35), arc = range(L === 2 ? 9 : 5).map((i, _, a) => { const t = pi * (1 - i / (a.length - 1)); return [cos(t) * 1.15, 1.75 + sin(t) * 1.15] })
  b.box(-1.5, 0, -1.8, 0.7, 1.75, 0.9, TUFA, 'flrt'); b.box(1.5, 0, -1.8, 0.7, 1.75, 0.9, TUFA, 'flrt')
  for (let i = 0; i < arc.length - 1; i++) { const p = arc[i], q = arc[i + 1], o = (v) => [v[0] * 1.55, 1.75 + (v[1] - 1.75) * 1.55], P = o(p), Q = o(q), c = b.jit(i % 2 ? CREAM : TUFA, 0.04); b.quad(m(...p, 0), m(...q, 0), m(...Q, 0), m(...P, 0), c); b.quad(m(...p, 0), m(...p, -0.9), m(...q, -0.9), m(...q, 0), dim(TUFA, 0.7)); b.quad(m(...P, 0), m(...Q, 0), m(...Q, -0.9), m(...P, -0.9), TUFA2) }
  flat(b, [[-1.15, 0], [1.15, 0], [1.15, 1.75], ...arc.slice(1, -1).reverse(), [-1.15, 1.75]], -2.24, 0x3f4a44)
  b.at(0, 0, 0.55, () => { b.lathe(L ? [[2.3, 0, 0.8], [2.3, 0.5], [1.95, 0.5], [1.95, 0.36]] : [[2.3, 0], [2.3, 0.5], [1.95, 0.45]], L === 2 ? 14 : 8, [TUFA, CREAM, TUFA2]); b.lathe([[1.97, 0.4], [0, 0.42]], L === 2 ? 14 : 8, 0x3d9aa6) }, 0, [1, 1, 0.78])
  b.box(0, 0.42, -1.5, 0.7, 0.4, 0.7, CREAM, 'flrt'); b.quad([-0.22, 0.42, -0.95], [0.22, 0.42, -0.95], [0.2, 0.83, -1.13], [-0.2, 0.83, -1.13], 0xa5dbe0)
  if (L) { b.box(0, 0, 2.75, 5.2, 0.08, 1.2, STEP, 'ft'); for (const [x, y, z, r] of [[-2.6, 2.75, -1.8, 0.75], [2.4, 2.5, -1.9, 0.7], [-0.9, 3.75, -2.7, 0.8], [0.9, 3.7, -2.8, 0.7], [-3.6, 0.9, -0.5, 0.55], [3.5, 0.8, -0.6, 0.6]]) b.sway(0.03, () => b.blob(x, y, z, r, r * 0.6, r * 0.8, b.jit(LEAF[round(r * 100) % 3], 0.06), L === 2 ? 7 : 5)) }
  lamp(b, 0, 1.6, -0.6, 3, 0)
  b.at(2.25, 0, 0.2, () => { b.box(0, 0, 0, 0.8, 0.75, 0.8, CREAM, 'fblrt'); b.at(0, 0.75, 0, () => K.figure(b, 'lady', { stone: SKIN, robe: 0x8fc4c0, cloak: WHITE, fine: 0.9 }), -0.4, 1.9) })
}
// ---------------------------------------------------------------- columns, 4 m high, to be stretched
function column(b, kind, x, y, z, h, r) {
  const t = r * 0.8, L = b.level
  b.at(x, y, z, () => {
    if (!L) return b.lathe([[r * 1.12, 0], [t * 1.15, h]], 4, WHITE, 0, tau, pi / 4)
    const c = kind === 'corinthian' ? r * 2.3 : r
    if (L < 2) { b.lathe([[r * 1.35, 0], [r, r * 0.8], [t, h - c], [t * (kind === 'corinthian' ? 1.6 : 1.3), h - c * 0.2]], 5, WHITE); b.box(0, h - c * 0.3, 0, t * 2.9, c * 0.3, t * (kind === 'ionic' ? 2.2 : 2.9), WHITE, 'fblrd'); if (kind === 'ionic') for (const s of SIDES) b.box(s * t * 1.35, h - c * 1.05, 0, t * 0.8, c * 0.75, t * 2.3, WHITE, 'flr'); return }
    if (kind === 'corinthian') return K.column(b, { ...K.orderOf(h, r), shaft: WHITE, white: WHITE, acanthus: CREAM, fluted: true })
    b.box(0, 0, 0, r * 2.7, r * 0.3, r * 2.7, WHITE); b.lathe([[r * 1.32, r * 0.3, 0.8], [r * 1.34, r * 0.6], [r * 1.05, r * 0.9, 0.8], [r, h * 0.35], [t, h - c]], 12, WHITE)
    if (kind === 'tuscan') { b.lathe([[t * 1.18, h - c, 0.8], [t * 1.18, h - c * 0.84], [t * 1.02, h - c * 0.8], [t * 1.02, h - c * 0.6], [t * 1.4, h - c * 0.32]], 12, [GILT, WHITE, WHITE, WHITE]); return b.box(0, h - c * 0.32, 0, t * 3, c * 0.32, t * 3, WHITE, 'fblrtd') }
    b.lathe([[t, h - c, 0.8], [t * 1.3, h - c * 0.6]], 10, GILT); b.box(0, h - c * 0.62, 0, t * 2.7, c * 0.38, t * 2, WHITE, 'fbd'); b.box(0, h - c * 0.24, 0, t * 3, c * 0.24, t * 2.4, WHITE, 'fblrtd')
    for (const s of SIDES) b.at(s * t * 1.35, h - c * 0.62, -t * 1.12, () => { b.lathe([[0, 0], [t * 0.66, 0], [t * 0.5, t * 1.12], [t * 0.66, t * 2.24], [0, t * 2.24]], 8, WHITE); b.at(0, t * 2.25, 0, () => b.lathe([[t * 0.24, 0], [0, 0.05]], 5, GILT)) }, 0, 1, pi / 2)
  })
}
const col = (kind, r) => ({ ground: 0.2, draw: (b) => column(b, kind, 0, 0, 0, 4, r) })
// ---------------------------------------------------------------- the signs, about 1.5 m high, standing on y = 0
const FAR = (b, fn) => { if (b.level) return false; b.both(fn); return true } // from afar: a few flat shapes, seen from both sides
const both = (b, fn) => { fn(); b.at(0, 0, 0, fn, pi) }
const signs = {
  // Neptune: his trident, between two dolphins
  trident(b) {
    if (FAR(b, () => { flat(b, [[-0.08, 0], [0.08, 0], [0.08, 1.9], [-0.08, 1.9]], 0, GILT); flat(b, [[-0.5, 1.05], [0.5, 1.05], [0.5, 1.2], [-0.5, 1.2]], 0, GILT); for (const s of SIDES) flat(b, s > 0 ? [[0.36, 1.15], [0.52, 1.15], [0.48, 1.75]] : [[-0.52, 1.15], [-0.36, 1.15], [-0.48, 1.75]], 0, GILT) })) return
    const n = b.level === 2 ? 6 : 4, l = (p, q, r, t) => b.limb(p, q, r, t, GILT, n, false)
    l([0, 0, 0], [0, 1.25, 0], 0.07, 0.06); l([-0.44, 1.12, 0], [0.44, 1.12, 0], 0.06, 0.06); for (const x of [-0.44, 0, 0.44]) { l([x, 1.1, 0], [x, 1.62, 0], 0.055, 0.05); b.at(x, 1.58, 0, () => b.lathe([[0.13, 0], [0, 0.36]], 4, GILT)) }
    for (const s of SIDES) { const p = [[0.18, 0.12], [0.5, 0.1], [0.78, 0.34], [0.72, 0.72], [0.5, 0.92]], r = [0.13, 0.17, 0.14, 0.09, 0.03], c = 0x3f8f9a; for (let i = 0; i < 4; i++) b.limb([s * p[i][0], p[i][1], 0], [s * p[i + 1][0], p[i + 1][1], 0], r[i], r[i + 1], c, n, i === 0); b.both(() => { b.tri([s * 0.5, 0.86, 0], [s * 0.72, 1.16, 0.05], [s * 0.42, 1.0, 0], c); b.tri([s * 0.5, 0.86, 0], [s * 0.26, 1.12, -0.05], [s * 0.46, 1.0, 0], c); b.tri([s * 0.62, 0.3, 0], [s * 0.42, 0.52, 0], [s * 0.72, 0.46, 0], c) }) }
  },
  eagle(b) {
    if (FAR(b, () => { flat(b, [[-1.1, 1.35], [-0.2, 0.5], [0.2, 0.5], [1.1, 1.35], [0, 1.1]], 0, GILT); flat(b, [[-0.2, 0.05], [0.2, 0.05], [0.16, 1.4], [-0.16, 1.4]], 0.02, GILT) })) return
    const n = b.level === 2 ? 8 : 5; b.blob(0, 0.2, 0, 0.24, 0.2, 0.24, 0x3f8f9a, n); b.blob(0, 0.78, 0, 0.23, 0.42, 0.2, GILT, n); b.blob(0.03, 1.3, 0.05, 0.13, 0.15, 0.14, GILT, n); b.at(0.03, 1.29, 0.16, () => b.lathe([[0.05, 0], [0, 0.15]], 4, 0xe8b84e), 0, 1, pi / 2 + 0.4)
    for (const s of SIDES) b.both(() => { const k = b.level === 2 ? 6 : 3; for (const i of range(k)) { const t = i / k, u = (i + 1) / k, P = (v) => [s * (0.15 + 0.98 * v), 0.98 + 0.52 * sin(v * 2.1), -0.05 - 0.1 * v], Q = (v) => [s * (0.13 + 1.0 * v), 0.4 + 0.5 * v * v, -0.02 - 0.1 * v]; b.quad(P(t), P(u), Q(u), Q(t), i % 2 ? GILT : dim(GILT, 0.8)) } })
    b.both(() => flat(b, [[-0.22, 0.02], [0.22, 0.02], [0.1, 0.5], [-0.1, 0.5]], -0.16, dim(GILT, 0.85)))
  },
  // Health's snake, drinking from a bowl
  snake(b) {
    const g = 0x6f8a34, p = [[0.5, 0.1, 0.1], [0.1, 0.12, 0.42], [-0.42, 0.16, 0.12], [-0.12, 0.34, -0.34], [0.38, 0.44, 0.0], [0.02, 0.62, 0.3], [-0.3, 0.86, 0.02], [-0.12, 1.2, -0.05], [0.12, 1.46, 0.02], [0.4, 1.4, 0.06]], r = [0.03, 0.08, 0.13, 0.15, 0.15, 0.14, 0.13, 0.12, 0.11, 0.09]
    if (FAR(b, () => { flat(b, [[-0.5, 0], [0.5, 0], [0.4, 0.6], [-0.35, 0.65]], 0, g); flat(b, [[-0.35, 0.6], [-0.1, 0.55], [0.15, 1.35], [0.1, 1.6], [-0.1, 1.5]], 0, g); flat(b, [[0.1, 1.35], [0.62, 1.22], [0.55, 1.5], [0.1, 1.6]], 0, GILT) })) return
    for (let i = 0; i < p.length - 1; i++) b.limb(p[i], p[i + 1], r[i], r[i + 1], b.jit(i % 2 ? g : 0x8fa63e, 0.04), b.level === 2 ? 6 : 4, false)
    b.blob(0.45, 1.4, 0.06, 0.18, 0.1, 0.13, g, b.level === 2 ? 7 : 4); b.at(0.72, 1.12, 0.06, () => b.lathe([[0.05, -1.1], [0.05, 0], [0.26, 0.14], [0.28, 0.18], [0.2, 0.12]], b.level === 2 ? 8 : 5, GILT)); if (b.level === 2) for (const s of SIDES) b.box(0.52, 1.44, 0.06 + s * 0.11, 0.05, 0.05, 0.03, 0xb03020, 'fb')
  },
  // the bronze discs of Sancus
  disc(b) {
    const n = b.level === 2 ? 16 : b.level ? 10 : 6, c = (r, z, col) => flat(b, disc(r, n, 0, 0.78), z, col)
    if (FAR(b, () => c(0.75, 0, BRONZE))) return
    both(b, () => { c(0.5, 0.075, dim(BRONZE, 0.8)); b.at(0, 0.78, 0, () => b.lathe([[0.76, 0, 0.8], [0.76, 0.06], [0.62, 0.1], [0.5, 0.07]], n, [BRONZE, GILT, GILT]), 0, 1, pi / 2); b.at(0, 0.78, 0.07, () => b.lathe([[0.2, 0], [0, 0.12]], 8, GILT), 0, 1, pi / 2) })
  },
  sheaf(b) {
    const g = 0xe8b040; if (FAR(b, () => { flat(b, [[-0.25, 0], [0.25, 0], [0.12, 0.6], [-0.12, 0.6]], 0, g); flat(b, [[-0.12, 0.6], [0.12, 0.6], [0.75, 1.4], [0, 1.7], [-0.75, 1.4]], 0, g) })) return
    const k = b.level === 2 ? 13 : 6; b.lathe([[0.3, 0], [0.13, 0.55], [0.3, 0.95]], b.level === 2 ? 8 : 5, [dim(g, 0.85), dim(g, 0.95)]); b.lathe([[0.17, 0.5], [0.17, 0.62]], 7, 0xb03524)
    for (const i of range(k)) { const a = (i * tau * 0.382) % tau, q = 0.15 + 0.6 * Math.sqrt(i / k), y = 1.62 - 0.45 * q, T = [sin(a) * q * 1.05, y, cos(a) * q * 0.75]; b.limb([sin(a) * 0.12, 0.65, cos(a) * 0.12], T, 0.03, 0.03, dim(g, 0.9), 3, false); b.at(...T, () => b.lathe([[0.03, -0.18], [0.1, 0], [0, 0.26]], 4, b.jit(i % 2 ? g : 0xf0c35c, 0.05)), a, 1, q * 0.5) }
    if (b.level === 2) for (const [x, z] of [[0.28, 0.3], [-0.3, 0.26]]) b.blob(x, 0.95, z, 0.1, 0.09, 0.1, 0xc8372a, 6)
  },
  // the light-bringer's torch
  torch(b) {
    if (FAR(b, () => { flat(b, [[-0.08, 0], [0.08, 0], [0.24, 1.0], [-0.24, 1.0]], 0, GILT) })) return b.lit(1.2, () => b.both(() => flat(b, [[-0.26, 0.98], [0.26, 0.98], [0.3, 1.3], [0, 1.95], [-0.3, 1.3]], 0, C.flame)))
    const n = b.level === 2 ? 8 : 5; b.lathe([[0.09, 0], [0.12, 0.7], [0.27, 1.0], [0.29, 1.08], [0, 1.02]], n, [GILT, GILT, 0xb03524, DARK]); for (const y of [0.3, 0.6]) b.lathe([[0.13, y], [0.16, y + 0.04], [0.13, y + 0.08]], n, WHITE)
    fire(b, 0, 1.0, 0, 0.95); for (const s of SIDES) { b.at(s * 0.2, 0.05, 0, () => { for (const i of range(b.level === 2 ? 4 : 2)) b.at(s * i * 0.16, 0.14 + 0.1 * i, 0, () => { b.blob(0, 0, 0, 0.13, 0.12, 0.13, [0xf6b8b8, WHITE, 0xe88a90, WHITE][i], 5) }) }) }
  },
  owl(b) {
    const c = 0xb98a4e, d = 0x7a5530; if (FAR(b, () => { flat(b, [[-0.35, 0], [0.35, 0], [0.45, 0.7], [0.4, 1.4], [-0.4, 1.4], [-0.45, 0.7]], 0, c) })) return
    const n = b.level === 2 ? 9 : 6; b.blob(0, 0.6, 0, 0.42, 0.6, 0.38, c, n); b.blob(0, 1.18, 0.04, 0.4, 0.33, 0.35, b.jit(c, 0.02), n); for (const s of SIDES) { b.at(s * 0.17, 1.2, 0.33, () => { b.lathe([[0.16, 0], [0.15, 0.05], [0, 0.05]], n, WHITE); b.lathe([[0.085, 0.052], [0, 0.09]], 6, DARK) }, s * 0.2, 1, pi / 2); b.at(s * 0.26, 1.42, 0.05, () => b.lathe([[0.1, 0], [0, 0.22]], 4, d)); b.at(s * 0.36, 0.62, -0.03, () => b.blob(0, 0, 0, 0.13, 0.5, 0.3, d, 6), 0, 1, 0, s * 0.12) }
    b.at(0, 1.1, 0.36, () => b.lathe([[0.07, 0], [0, 0.17]], 4, 0xe8b84e), 0, 1, pi / 2 + 0.7); if (b.level === 2) for (const [x, y] of [[-0.12, 0.75], [0.12, 0.75], [0, 0.55], [-0.17, 0.4], [0.17, 0.4]]) flat(b, [[x - 0.05, y + 0.08], [x, y - 0.06], [x + 0.05, y + 0.08]], 0.385, d)
  },
  // Mars: a crested helmet over two crossed spears
  helmet(b) {
    const r = 0xc03026; if (FAR(b, () => { flat(b, [[-0.38, 0.35], [0.38, 0.35], [0.4, 0.95], [0, 1.25], [-0.4, 0.95]], 0, BRONZE); flat(b, [[-0.55, 1.0], [0.55, 1.0], [0.35, 1.6], [-0.35, 1.6]], -0.02, r) })) return
    const n = b.level === 2 ? 10 : 6; for (const s of SIDES) { b.limb([s * 0.85, 0, -0.12], [-s * 0.8, 1.75, -0.12], 0.035, 0.035, WOOD, 4, false); b.at(-s * 0.8, 1.72, -0.12, () => b.lathe([[0.03, 0], [0.09, 0.1], [0, 0.36]], 4, SILVER), 0, 1, 0, s * 0.75) }
    b.at(0, 0.32, 0, () => { b.lathe([[0.43, 0, 0.8], [0.37, 0.14], [0.4, 0.42], [0.3, 0.68], [0, 0.82]], n, [GILT, BRONZE, BRONZE, BRONZE]); b.box(0, 0.12, 0.38, 0.09, 0.3, 0.07, GILT, 'flr'); for (const s of SIDES) { b.box(s * 0.17, 0.26, 0.4, 0.17, 0.1, 0.03, DARK, 'f'); b.box(s * 0.24, -0.12, 0.3, 0.2, 0.34, 0.1, BRONZE, 'fblrd') } })
    const arc = (R, i) => { const a = -1.35 + (2.7 * i) / 7; return [0, 0.72 + cos(a) * R, sin(a) * R] }; for (const i of range(7)) { const p = arc(0.42, i), q = arc(0.42, i + 1), P = arc(0.85, i), Q = arc(0.85, i + 1); for (const s of SIDES) b.both(() => b.quad([s * 0.07, p[1], p[2]], [s * 0.07, q[1], q[2]], [s * 0.1, Q[1], Q[2]], [s * 0.1, P[1], P[2]], i % 2 ? r : dim(r, 0.8))); b.both(() => b.quad([-0.1, P[1], P[2]], [0.1, P[1], P[2]], [0.1, Q[1], Q[2]], [-0.1, Q[1], Q[2]], r)) }
  },
  // Youth: a wreath round the cup she pours from
  wreath(b) {
    const g = 0x7f9a44; if (FAR(b, () => { const o = disc(0.72, 8, 0, 0.8), i = disc(0.46, 8, 0, 0.8); for (const k of range(8)) { const n = (k + 1) % 8; b.quad([...o[k], 0], [...o[n], 0], [...i[n], 0], [...i[k], 0], g) } flat(b, [[-0.2, 0.55], [0.2, 0.55], [0.3, 1.05], [-0.3, 1.05]], 0, GILT) })) return
    const n = b.level === 2 ? 12 : 8; for (const i of range(n)) { const a = (i * tau) / n, q = a + tau / n, P = (t) => [sin(t) * 0.6, 0.82 - cos(t) * 0.6, 0]; b.limb(P(a), P(q), 0.12, 0.12, b.jit(LEAF[i % 3], 0.06), 4, false); if (b.level === 2) { b.both(() => { for (const s of SIDES) b.tri(P(a), P(q), [sin(a + 0.2) * (0.6 + s * 0.24), 0.82 - cos(a + 0.2) * (0.6 + s * 0.24), 0.08], LEAF[(i + 1) % 3]) }); if (i % 3 === 0) b.blob(...P(a).map((v, k) => v + (k === 2 ? 0.12 : 0)), 0.09, 0.09, 0.07, 0xe88a90, 5) } }
    b.at(0, 0.5, 0, () => b.lathe([[0.18, 0], [0.05, 0.08], [0.05, 0.2], [0.26, 0.34], [0.29, 0.6], [0.24, 0.58], [0, 0.42]], b.level === 2 ? 9 : 5, GILT)); if (b.level) for (const s of SIDES) b.both(() => flat(b, s > 0 ? [[0.03, 0.2], [0.42, -0.02], [0.34, 0.24]] : [[-0.42, -0.02], [-0.03, 0.2], [-0.34, 0.24]], 0.02, 0xd8606c))
  },
  flowers(b) {
    const c = [0xe04a5a, 0xf6d04a, 0xffffff, 0xd06ab0, 0xf08a3a, 0xf6b8c8]; if (FAR(b, () => { flat(b, [[-0.35, 0], [0.35, 0], [0.55, 0.6], [-0.55, 0.6]], 0, 0xb98a4e); flat(b, [[-0.7, 0.6], [0.7, 0.6], [0.6, 1.1], [0, 1.45], [-0.6, 1.1]], 0, c[0]) })) return
    const n = b.level === 2 ? 9 : 6, k = b.level === 2 ? 15 : 7; b.lathe([[0.32, 0, 0.8], [0.4, 0.3], [0.56, 0.6], [0.6, 0.62], [0, 0.6]], n, [0xb98a4e, 0xd0a468, 0xb98a4e, LEAF[0]]); b.blob(0, 0.72, 0, 0.62, 0.42, 0.55, LEAF[1], n)
    for (const i of range(k)) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / k), r = 0.16 + 0.03 * (i % 3); b.blob(sin(a) * q * 0.68, 1.22 - q * q * 0.55, cos(a) * q * 0.6, r, r * 0.8, r, c[i % 6], 5) }
  },
  // the Moon's horns, silver
  crescent(b) {
    const n = b.level === 2 ? 12 : b.level ? 8 : 5, P = (t, o) => { const a = -2.2 + 4.4 * t, R = o ? 0.86 : 0.68, y = o ? 1.0 : 1.2; return [sin(a) * R, y - cos(a) * R] }
    const face = (z, c) => { for (const i of range(n)) { const p = P(i / n, 1), q = P((i + 1) / n, 1), r = P((i + 1) / n, 0), s = P(i / n, 0); b.quad([...p, 0], [...q, 0], [...r, z], [...s, z], c) } }
    b.lit(0.35, () => { if (FAR(b, () => face(0, SILVER))) return; both(b, () => { for (const i of range(n)) { const A = P(i / n, 1), B = P((i + 1) / n, 1), D = P(i / n, 0), E = P((i + 1) / n, 0), M = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2, 0.13], Q = [(B[0] + E[0]) / 2, (B[1] + E[1]) / 2, 0.13]; b.quad([...A, 0], [...B, 0], Q, M, SILVER, 0.8, 0.8, 1, 1); b.quad(M, Q, [...E, 0], [...D, 0], SILVER) } }) })
    b.box(0, 0, 0, 0.16, 0.2, 0.16, GILT, 'fblr')
  },
  peacock(b) {
    const t = 0x1f6f86, g = 0x3f9a6a; if (FAR(b, () => { flat(b, [...disc(1.0, 10, 0, 0.55).slice(0, 6)], 0, g); flat(b, [[-0.14, 0], [0.14, 0], [0.1, 1.15], [-0.1, 1.15]], 0.03, t) })) return
    const k = b.level === 2 ? 11 : 6, n = b.level === 2 ? 8 : 5
    both(b, () => { for (const i of range(k)) { const a = -1.45 + (2.9 * (i + 0.5)) / k, w = 1.45 / k, P = (q, r) => [sin(q) * r, 0.45 + cos(q) * r]; flat(b, [[0, 0.4], P(a + w, 1.05), P(a, 1.15), P(a - w, 1.05)], 0.02, i % 2 ? g : 0x2f8a72); if (b.level === 2) { const [x, y] = P(a, 0.95); flat(b, disc(0.1, 6, x, y), 0.035, GILT); flat(b, disc(0.055, 5, x, y), 0.045, 0x24407c) } } })
    b.blob(0, 0.42, 0.18, 0.2, 0.3, 0.26, t, n); b.limb([0, 0.55, 0.28], [0, 1.0, 0.36], 0.11, 0.07, t, n, false); b.blob(0, 1.06, 0.38, 0.1, 0.1, 0.12, t, n); b.at(0, 1.06, 0.48, () => b.lathe([[0.04, 0], [0, 0.12]], 4, 0xe8d3a0), 0, 1, pi / 2); b.both(() => flat(b, [[-0.02, 1.14], [0.02, 1.14], [0.09, 1.32], [-0.09, 1.32]], 0.38, GILT))
  },
  // Fortune: a horn of plenty and a ship's rudder
  horn(b) {
    if (FAR(b, () => { flat(b, [[0.1, 0], [0.3, 0.1], [-0.05, 0.9], [-0.7, 1.35], [-0.35, 0.7]], 0, GILT); flat(b, [[0.42, 0], [0.86, 0.1], [0.72, 0.9], [0.52, 0.9]], 0, 0x2f7f9c); flat(b, [[0.55, 0.9], [0.66, 0.9], [0.62, 1.7], [0.52, 1.7]], 0, WOOD) })) return
    const n = b.level === 2 ? 8 : 5, p = [[0.3, 0.08, 0], [0.0, 0.14, 0.05], [-0.22, 0.45, 0.08], [-0.34, 0.9, 0.1], [-0.52, 1.25, 0.14]], r = [0.04, 0.12, 0.19, 0.27, 0.36]; for (const i of range(4)) b.limb(p[i], p[i + 1], r[i], r[i + 1], i % 2 ? GILT : dim(GILT, 0.88), n, false)
    for (const [i, [x, y, z, q]] of [[-0.52, 1.35, 0.14, 0.26], [-0.78, 1.36, 0.2, 0.16], [-0.34, 1.42, 0.3, 0.16], [-0.6, 1.58, 0.1, 0.17], [-0.42, 1.32, -0.1, 0.17], [-0.72, 1.18, 0.38, 0.13]].entries()) b.blob(x, y, z, q, q, q, [0xc8372a, 0x7a4a86, 0xe8b040, 0x8aa83e, 0xe88a3a, 0x7a4a86][i], b.level === 2 ? 6 : 4)
    b.limb([0.62, 0.55, -0.05], [0.56, 1.75, -0.05], 0.05, 0.04, WOOD, 5, false); b.box(0.42, 1.68, -0.05, 0.4, 0.07, 0.07, WOOD, 'fblrtd'); b.box(0.66, 0.02, -0.05, 0.42, 0.88, 0.1, 0x2f7f9c, 'fblrt'); if (b.level === 2) for (const z of [0.005, -0.105]) b.both(() => { for (const y of [0.2, 0.66]) b.quad([0.46, y, z], [0.86, y, z], [0.86, y + 0.07, z], [0.46, y + 0.07, z], GILT) })
  },
  // Minerva: a round shield before a spear
  shield(b) {
    const n = b.level === 2 ? 14 : b.level ? 9 : 7, s = 0x2f6f80; if (FAR(b, () => { flat(b, disc(0.66, n, 0, 0.72), 0, GILT); flat(b, [[-0.05, 0], [0.05, 0], [0.05, 2.0], [-0.05, 2.0]], -0.03, GILT) })) return
    b.limb([0, 0, 0], [0, 1.75, 0], 0.045, 0.04, WOOD, 5, false); b.at(0, 1.72, 0, () => b.lathe([[0.04, 0], [0.12, 0.12], [0, 0.42]], 4, SILVER)); both(b, () => b.at(0, 0.74, 0.06, () => { b.lathe([[0.7, 0, 0.8], [0.7, 0.05], [0.56, 0.1], [0.26, 0.19], [0, 0.22]], n, [GILT, GILT, s, GILT]) }, 0, 1, pi / 2))
    if (b.level === 2) both(b, () => { for (const s of SIDES) b.box(s * 0.09, 0.76, 0.27, 0.07, 0.06, 0.04, DARK, 'f'); b.box(0, 0.6, 0.27, 0.16, 0.05, 0.04, 0xb03020, 'f'); for (const i of range(8)) { const a = (i * tau) / 8 + 0.2; b.limb([sin(a) * 0.22, 0.74 + cos(a) * 0.22, 0.24], [sin(a + 0.35) * 0.42, 0.74 + cos(a + 0.35) * 0.42, 0.2], 0.05, 0.015, 0x6f8a34, 3, false) } })
  },
}
// ---------------------------------------------------------------- what stands before or in them
const things = {
  prow(b) { // a warship's bows on a block, the bronze ram forward
    const L = b.level, h = 0x2f6f86; if (!L) { b.box(0, 0, -0.1, 0.6, 1.1, 0.9, h, 'flrt'); return b.box(0, 0.15, 0.6, 0.3, 0.35, 0.7, GILT, 'flrt') }
    b.box(0, 0, -0.2, 0.95, 0.3, 0.95, CREAM, 'fblrt'); const R = [[-0.62, 0.42, 1.25], [-0.1, 0.4, 1.2], [0.42, 0.2, 1.3], [0.72, 0.03, 1.62]], y0 = 0.3
    for (const i of range(3)) for (const s of SIDES) { const [z, w, t] = R[i], [Z, W, T] = R[i + 1], q = [[s * w * 0.6, y0, z], [s * W * 0.5, y0 + 0.1, Z], [s * W, y0 + T * 0.75, Z], [s * w, y0 + t * 0.75, z]], u = [[s * w, y0 + t * 0.75, z], [s * W, y0 + T * 0.75, Z], [s * W * 1.06, y0 + T, Z], [s * w * 1.06, y0 + t, z]]; b.both(() => { b.quad(...q, i % 2 ? h : dim(h, 0.9)); b.quad(...u, 0xc03a2a) }) }
    b.quad([-0.44, y0 + 1.2, -0.62], [-0.42, y0 + 1.15, -0.1], [0.42, y0 + 1.15, -0.1], [0.44, y0 + 1.2, -0.62], WOOD); b.box(0, y0, -0.63, 0.7, 1.2, 0.04, WOOD, 'b')
    b.at(0, y0 + 0.22, 0.5, () => { b.box(0, 0, 0.3, 0.2, 0.3, 0.7, BRONZE, 'flrtd'); for (const y of [0, 0.12, 0.24]) b.box(0, y, 0.62, 0.36, 0.055, 0.3, GILT, 'flrtd') }); if (L === 2) for (const s of SIDES) b.at(s * 0.27, y0 + 0.68, 0.32, () => { b.lathe([[0.12, 0], [0, 0.03]], 8, WHITE); b.lathe([[0.055, 0.025], [0, 0.05]], 6, DARK) }, s * 1.15, 1, pi / 2)
    b.limb([0, y0 + 1.5, 0.68], [0, y0 + 1.95, 0.42], 0.07, 0.05, WOOD, 5); b.blob(0, y0 + 1.95, 0.36, 0.14, 0.14, 0.14, GILT, 6)
  },
  trophy: (b) => { b.box(0, 0, 0, 0.8, 0.5, 0.7, WHITE, 'fblrt'); b.at(0, 0.5, 0, () => K.trophy(b, { cloth: 0x7a3f86, fine: 0.8 }), 0, 1.7) },
  // One of the wolves beside Mars (Livy 22.1), sitting, on a block
  wolf(b) {
    const c = BRONZE, L = b.level; b.box(0, 0, 0, 0.72, 0.3, 1.1, CREAM, 'fblrt'); if (!L) return b.box(0, 0.3, 0, 0.4, 1.1, 0.7, c, 'fblrt')
    const n = L === 2 ? 7 : 4, l = (p, q, r, t) => b.limb(p, q, r, t, c, n, L === 2)
    b.at(0, 0.3, 0, () => { b.blob(0, 0.3, -0.25, 0.25, 0.3, 0.3, c, n); l([0, 0.32, -0.2], [0, 0.85, 0.14], 0.26, 0.17); l([0, 0.8, 0.1], [0, 1.08, 0.22], 0.16, 0.13); b.blob(0, 1.12, 0.24, 0.16, 0.15, 0.18, c, n); l([0, 1.09, 0.34], [0, 1.03, 0.6], 0.09, 0.05); for (const s of SIDES) { l([s * 0.12, 0.72, 0.16], [s * 0.13, 0, 0.32], 0.09, 0.05); b.at(s * 0.1, 1.2, 0.18, () => b.lathe([[0.06, 0], [0, 0.18]], 4, dim(c, 0.8))); b.blob(s * 0.2, 0.18, -0.12, 0.1, 0.18, 0.24, dim(c, 0.92), 5) } l([0, 0.12, -0.5], [0.3, 0.06, -0.35], 0.07, 0.05) })
  },
  // Lucina's old lotus tree, hung with locks of hair
  tree(b) {
    const L = b.level, bark = 0x8a745a; if (!L) { b.box(0, 0, 0, 0.3, 2.2, 0.3, bark, 'fblr'); return b.blob(0, 2.9, 0, 1.15, 1.1, 1.1, LEAF[1], 4) }
    const n = L === 2 ? 6 : 4; b.limb([0, 0, 0], [0.1, 1.3, 0], 0.24, 0.17, bark, n, false); for (const q of [[0.7, 2.6, 0.2], [-0.6, 2.5, 0.3], [0.1, 2.8, -0.5]]) b.limb([0.1, 1.2, 0], q, 0.14, 0.07, bark, 4, false)
    b.sway(0.04, () => { for (const [i, [x, y, z, r]] of [[0.7, 2.75, 0.2, 0.72], [-0.65, 2.7, 0.3, 0.7], [0.1, 3.15, -0.25, 0.85], [0.05, 2.65, 0.75, 0.55]].entries()) b.blob(x, y, z, r, r * 0.78, r * 0.95, b.jit(LEAF[i % 3], 0.05), L === 2 ? 8 : 5); if (L === 2) for (const i of range(10)) { const a = i * 0.63, x = sin(a) * 0.95, z = 0.12 + cos(a) * 0.85; b.limb([x, 2.35, z], [x + 0.02, 1.78 - 0.14 * (i % 3), z], 0.05, 0.015, [0x5a3322, 0x2a1a14, 0xc98a40, 0x8a5030][i % 4], 4); b.box(x, 2.2, z, 0.12, 0.05, 0.12, i % 2 ? 0xb03020 : WHITE, 'fblr') } })
    for (const s of SIDES) { b.box(0, 0, s * 0.62, 1.4, 0.5, 0.1, CREAM, 'fblrt'); b.box(s * 0.65, 0, 0, 0.1, 0.5, 1.2, CREAM, 'lrt') }
  },
  // Bona Dea: tame snakes, jars of simples, a covered jar of wine that had to be called milk
  simples(b) {
    const L = b.level; if (!L) return b.box(0, 0, 0, 1.4, 0.6, 0.6, 0xc76a3e, 'ft')
    b.box(0, 0, -0.25, 2.2, 0.5, 0.5, STEP, 'fblrt'); for (const [i, x] of [-0.85, -0.3, 0.3, 0.85].entries()) { b.at(x, 0.5, -0.25, () => { b.lathe([[0.13, 0], [0.19, 0.24], [0.16, 0.3], [0, 0.28]], L === 2 ? 7 : 4, 0xc76a3e); b.blob(0, 0.44, 0, 0.24, 0.22, 0.22, b.jit(LEAF[i % 3], 0.08), 5) }) }
    const p = [[-0.9, 0.06, 0.35], [-0.5, 0.06, 0.6], [-0.1, 0.06, 0.3], [0.3, 0.08, 0.55], [0.6, 0.2, 0.4], [0.72, 0.55, 0.42]]; for (const i of range(5)) b.limb(p[i], p[i + 1], 0.045 + 0.012 * i, 0.05 + 0.012 * i, i % 2 ? 0x6f8a34 : 0xb09a3a, L === 2 ? 5 : 3, false); b.blob(0.74, 0.62, 0.5, 0.1, 0.08, 0.15, 0x6f8a34, 5)
  },
  jar: (b) => (b.level ? (amphora(b, 0, 0, 0, 1.5, 0xd6a070), b.at(0, 1.0, 0, () => b.lathe([[0.34, 0], [0.2, 0.42], [0, 0.46]], b.level === 2 ? 8 : 5, WHITE))) : b.box(0, 0, 0, 0.45, 1.3, 0.45, 0xd6a070, 'fblrt')),
  // Mephitis: a cleft in yellow crust, bad air standing over it
  cleft(b) {
    const L = b.level, y = [0xd8c04a, 0xb8a03e, 0xe6d474]; if (!L) return b.quad([-1.7, 0.1, 1], [1.7, 0.1, 1], [1.7, 0.1, -1], [-1.7, 0.1, -1], y[0])
    const n = L === 2 ? 13 : 7; b.at(0, 0.02, 0, () => { b.lathe([[1.0, 0, 0.8], [0.78, 0.2], [0.5, 0.24], [0.42, 0.02, 0.5], [0, -0.0, 0.4]], n, [0x9a7a4a, y[0], y[1], 0x5a5038, 0x39483c]) }, 0, [1.9, 1, 1.1])
    for (const i of range(L === 2 ? 11 : 5)) { const a = i * 2.1, r = 1.0 + 0.2 * (i % 3); b.at(sin(a) * r * 1.75, 0, cos(a) * r, () => b.lathe([[0.22, 0], [0.16, 0.2], [0, 0.3]], 5, b.jit(y[i % 3], 0.05)), a) }
    b.sway(0.11, () => { for (const [x, z, h, c] of [[-0.35, 0.1, 1.7, 0xd6d8b0], [0.4, -0.1, 2.1, 0xe2e4c4], [0.05, 0.15, 1.3, 0xccd0a4]]) b.both(() => { for (const i of range(4)) { const t = i / 4, u = t + 0.25, w = (q) => 0.12 + 0.16 * sin(q * 3), X = (q) => x + 0.22 * sin(q * 5 + x * 7); b.quad([X(t) - w(t), 0.1 + h * t, z], [X(t) + w(t), 0.1 + h * t, z], [X(u) + w(u), 0.1 + h * u, z], [X(u) - w(u), 0.1 + h * u, z], c) } }) })
  },
  // Juno: one of her two images in cypress wood (Livy 27.37)
  cypressJuno: (b) => { const w = 0x9c6236; b.box(0, 0, 0, 0.7, 0.4, 0.7, CREAM, 'fblrt'); b.at(0, 0.4, 0, () => { K.figure(b, 'lady', { stone: w, robe: dim(w, 1.1), cloak: dim(w, 0.8), metal: GILT, fine: 0.9 }); if (b.level) b.at(0, 1.0, 0, () => b.lathe([[0.075, 0], [0.095, 0.09]], 7, GILT)) }, 0, 1.75) },
  // Hercules on guard: club, lion's skin
  hercules(b) {
    b.lathe([[0.75, 0, 0.8], [0.75, 0.12], [0.6, 0.2], [0.6, 0.85], [0.72, 0.95], [0, 0.96]], b.level === 2 ? 12 : 6, [CREAM, CREAM, TUFA, CREAM, CREAM]); b.at(0, 0.95, 0, () => { K.figure(b, 'hero', { stone: BRONZE, robe: 0xd09a4a, spear: false }); if (!b.level) return
      b.limb([-0.25, 0.44, 0.17], [-0.31, 0.02, 0.21], 0.028, 0.06, WOOD, b.level === 2 ? 7 : 4); b.both(() => flat(b, [[-0.17, 0.12], [0.17, 0.12], [0.15, 0.8], [-0.15, 0.8]], -0.1, 0xc98a3a)); b.at(0, 0.97, -0.02, () => b.lathe([[0.085, -0.06], [0.085, 0.02], [0, 0.09]], 7, 0xc98a3a)); for (const s of SIDES) { b.blob(s * 0.07, 1.04, -0.01, 0.025, 0.03, 0.02, 0xa8702c, 4); b.limb([s * 0.11, 0.78, 0.07], [s * 0.01, 0.68, 0.1], 0.025, 0.02, 0xc98a3a, 4, false) } }, 0, 2.5)
  },
  // The players' masks, hung between the columns
  masks(b) {
    const cs = [0xf0dcc0, 0xc85a3a, 0xf0dcc0], hs = [0x7a3a1c, 0x2a1610, 0xc98a40]; if (!b.level) return b.both(() => { for (const i of range(3)) flat(b, disc(0.36, 5, (i - 1) * 1.35, -0.75), 0, cs[i]) })
    b.limb([-2.4, -0.12, 0], [2.4, -0.12, 0], 0.035, 0.035, 0xd8b67c, 3, false)
    b.sway(0.03, () => { for (const i of range(3)) b.at((i - 1) * 1.35, -0.78, 0, () => { b.box(0, 0.3, 0, 0.03, 0.36, 0.03, 0xd8b67c, 'fblr'); both(b, () => { b.relief(disc(0.4, b.level === 2 ? 8 : 6).map(([x, y]) => [x * 0.85, y]), 0.14, cs[i], 0.7, 0.8); for (const s of SIDES) b.box(s * 0.13, 0.03, 0.12, 0.13, 0.09, 0.05, DARK, 'f'); b.box(0, i % 2 ? -0.25 : -0.27, 0.12, i % 2 ? 0.16 : 0.34, i % 2 ? 0.17 : 0.12, 0.05, DARK, 'f'); if (b.level === 2) { b.box(0, 0.26, 0.02, 0.56, 0.16, 0.12, hs[i], 'flrt'); b.box(0, -0.08, 0.15, 0.08, 0.12, 0.06, dim(cs[i], 0.85), 'flr') } }) }) })
  },
  // Garlands across a porch, 2.2 m from post to post
  swag: (b) => { const c = [0xe04a5a, 0xf6d04a, 0x7f9a44, 0xffffff, 0x5f7d38, 0xd06ab0]; if (!b.level) return b.both(() => flat(b, [[-1.1, 0], [-0.4, -0.5], [0.4, -0.5], [1.1, 0], [0.4, -0.25], [-0.4, -0.25]], 0, c[0])); both(b, () => garland(b, 2.2, 0.5, 0.15, c, b.level === 2 ? 12 : 5)) },
  standard: (b) => { // a tall lamp on a stand, for the gods of light
    const n = b.level === 2 ? 7 : 4; if (!b.level) return b.box(0, 0, 0, 0.16, 1.7, 0.16, BRONZE, 'fblr'); b.lathe([[0.3, 0], [0.24, 0.1], [0.06, 0.24], [0.05, 1.45], [0.26, 1.62], [0.28, 1.7], [0, 1.64]], n, BRONZE); fire(b, 0, 1.64, 0, 0.42) },
  // Italy painted on the Earth's wall (Varro, On Farming 1.2): the boot in green on blue sea
  italy: (b) => { const f = [[-1.15, -0.8], [1.15, -0.8], [1.15, 0.8], [-1.15, 0.8]]; flat(b, f, 0, 0x2f7f98); if (!b.level) return; flat(b, [[-0.95, 0.62], [-0.55, 0.3], [-0.1, 0.42], [-0.05, 0.66]], 0.01, 0x8fa650); const p = [[-0.55, 0.45], [-0.62, 0.15], [-0.2, -0.05], [0.25, -0.4], [0.42, -0.72], [0.55, -0.62], [0.48, -0.35], [0.9, -0.28], [0.35, 0.0], [0.1, 0.3], [-0.05, 0.5]]; for (const [i, j, k, l] of [[0, 1, 2, 10], [10, 2, 9, 9], [2, 3, 8, 9], [3, 4, 5, 6], [3, 6, 7, 8]]) flat(b, [p[i], p[j], p[k], p[l]], 0.012, 0x8fa650); flat(b, [[0.0, -0.62], [0.35, -0.75], [0.3, -0.55]], 0.012, 0x8fa650); for (const [w, h, x, y] of [[2.42, 0.1, 0, 0.8], [2.42, 0.1, 0, -0.9], [0.1, 1.7, -1.21, -0.85], [0.1, 1.7, 1.11 + 0.1, -0.85]]) b.box(x, y, 0.02, w, h, 0.06, GILT, 'f') },
}
// ================================================================ the larger ones, each at its own true size
// The six that one walks into keep the old hall's plan (castra.js): in thirtieths of the width and twenty-fifths of the depth,
// walls at 9 either side, aisles shut from 9 to 13, nothing across in front, columns in front at 3.9 and 12, the god at -7.5, tables at 4.9.
const PANEL = [0xe8e0d8, 0xd0c8c0]
export const HALL = { wide: { w: 26.25, d: 21.25, col: 9.6, beam: 1.35 }, long: { w: 17, d: 30, col: 8.2, beam: 1.1 } }
export const hallColumns = ({ w, d }) => { const kx = w / 30, kz = d / 25; return { front: [3.9, 6.6, 9.3, 12].map((x) => x * kx), narrow: [3.9, 7.9, 12].map((x) => x * kx), z: 10.5 * kz, side: 12 * kx, back: -10.6 * kz, wall: 9 * kx, door: 3.6 * kx, room: 6.3 * kz } }
function hall(b, { w, d, col: H, beam }, slope0 = 0.3) {
  const L = b.level, c = hallColumns({ w, d }), kz = d / 25, X = c.side + 0.55 * (w / 26), z1 = c.z + 0.7, z0 = c.back - 0.5, y = 0.09, wx = c.wall + 0.35, t = 0.55
  under(b, X + 0.4, z0 - 0.4, z1 + 0.5, 2); b.box(0, 0, (z0 + z1) / 2, 2 * X + 0.8, y, z1 - z0 + 0.9, STEP, 'fblrt')
  if (L === 2) { const n = 4, m = round((z1 - z0) / 4); for (const i of range(n)) for (const j of range(m)) { const a = (2 * c.wall) / n, q = (z1 - z0) / m, x = -c.wall + (i + 0.5) * a, z = z0 + (j + 0.5) * q; b.quad([x - a / 2 + 0.05, y + 0.012, z + q / 2 - 0.05], [x + a / 2 - 0.05, y + 0.012, z + q / 2 - 0.05], [x + a / 2 - 0.05, y + 0.012, z - q / 2 + 0.05], [x - a / 2 + 0.05, y + 0.012, z - q / 2 + 0.05], b.jit((i + j) % 2 ? 0xead9b6 : 0xc99a72, 0.04)) } }
  // The room: outside, inside, and the front wall with its open door.
  const face = (m, l, inside) => {
    wall(b, () => pane(b, m, -l, l, y, H, 0, inside ? 0xe8ddd0 : PLAIN, 0.75, 0.75, 1, 1)); if (!L) return
    paint(b, () => pane(b, m, -l, l, y, y + 1.5, 0.03, PANEL[0])); pane(b, m, -l, l, y + 1.5, y + 1.66, 0.07, CREAM); pane(b, m, -l, l, H - 0.5, H, 0.06, CREAM)
    if (L < 2) return; const n = max(2, round((2 * l) / 3.6)); for (const i of range(n)) for (const j of range(inside ? 1 : 2)) { const a = -l + (2 * l * i) / n + 0.14, e = -l + (2 * l * (i + 1)) / n - 0.14, v = y + 1.85 + (j * (H - 2.6)) / 2, u = inside ? H - 1 : v + (H - 2.6) / 2 - 0.2; if (inside) paint(b, () => pane(b, m, a, e, v, u, 0.02, i % 2 ? PANEL[0] : 0xf8f0e8)); else wall(b, () => pane(b, m, a, e, v, u, 0.02, dim(PLAIN, (i + j) % 2 ? 0.9 : 1.06))) }
  }
  const zc = (c.back + c.room) / 2, l = (c.room - c.back) / 2
  for (const s of SIDES) { face(faceTo(s * wx, zc, (s * pi) / 2), l); face(faceTo(s * c.wall, zc, (-s * pi) / 2), l, true) }
  face(faceTo(0, c.back - 0.3, pi), wx); face(faceTo(0, c.back + 0.25), c.wall, true)
  // Open in front between the ends of the side walls, as the ground is: a beam across, curtains drawn aside.
  for (const e of SIDES) { b.box(e * (wx + c.wall) / 2, y, c.room, wx - c.wall + 0.35, H, 0.4, CREAM, 'fblr'); if (L) paint(b, () => b.box(e * (c.wall - 0.6), y, c.room - 0.1, 1.1, H - 0.9, 0.25, 0xe0d8d0, 'fblr')) }
  b.box(0, H - 0.9, c.room - 0.1, 2 * c.wall, 0.9 + y, 0.5, CREAM, 'fbd')
  // Beams, ceiling, roof
  beams(b, { X, z0, z1, y: H + y, h: beam })
  if (L === 2) { const n = 4, m = max(3, round((z1 - z0) / 5)); for (const i of range(n)) for (const j of range(m)) { const a = (2 * X - 1) / n, q = (z1 - z0 - 1) / m, x = -X + 0.5 + (i + 0.5) * a, z = z0 + 0.5 + (j + 0.5) * q, Y = H + y - 0.02; paint(b, () => b.quad([x - a * 0.4, Y, z - q * 0.4], [x + a * 0.4, Y, z - q * 0.4], [x + a * 0.4, Y, z + q * 0.4], [x - a * 0.4, Y, z + q * 0.4], 0xd0c8c0)); b.quad([x - 0.3, Y - 0.03, z], [x, Y - 0.03, z - 0.3], [x + 0.3, Y - 0.03, z], [x, Y - 0.03, z + 0.3], GILT) } }
  lamp(b, 0, H * 0.45, c.room - 2, 5, 0); lamp(b, 0, H * 0.4, c.z - 1.6, 4, 0); lamp(b, 0, H * 0.4, c.back + 4, 4, 0)
  roof(b, { on: X - 0.02, X: X + 0.75, z0: z0 - 0.6, z1: z1 + 0.6, y: H + y + beam - 0.02, rise: slope0, deep: 0.6, pitch: 2, row: 3.4, t: 0.34 })
}
export const hallTop = ({ w, d, col, beam }, slope0 = 0.3) => { const c = hallColumns({ w, d }), X = c.side + 0.55 * (w / 26) + 0.75; return { top: [0, col + 0.07 + beam + slope0 * X + 0.6, c.z + 0.95], gable: [0, col + 0.07 + beam + 0.12, c.z + 0.75] } }
// The god of a hall, seated larger than life on a block 3 m wide; what he holds stands beside him
function cult(b) {
  const L = b.level, r = WHITE; b.box(0, 0, 0, 2.7, 1.1, 2.5, CREAM, 'fblrt'); if (!L) return b.box(0, 1.1, 0, 1.3, 2.7, 1.2, r, 'fblrt')
  const n = L === 2 ? 8 : 5; paint(b, () => pane(b, faceTo(0, 1.25), -1.1, 1.1, 0.2, 0.9, 0.02, PANEL[0])); b.box(0, 1.1, -0.35, 1.7, 1.25, 1.3, GILT, 'fblrt'); b.box(0, 2.35, -0.95, 1.7, 1.6, 0.2, GILT, 'fblrt')
  for (const s of SIDES) { b.limb([s * 0.33, 2.5, 0.05], [s * 0.36, 2.4, 0.85], 0.34, 0.28, r, n); paint(b, () => b.limb([s * 0.36, 2.4, 0.88], [s * 0.36, 1.15, 0.95], 0.3, 0.38, 0xf0e8e0, n, false)); b.limb([s * 0.52, 3.55, -0.25], [s * 0.85, 2.95, 0.15], 0.17, 0.14, SKIN, n, false) } b.limb([0.85, 2.95, 0.15], [0.7, 2.95, 0.75], 0.14, 0.11, SKIN, n); b.limb([-0.85, 2.95, 0.15], [-1.0, 3.5, 0.5], 0.14, 0.11, SKIN, n); b.limb([-1.0, 1.15, 0.52], [-1.0, 4.6, 0.52], 0.045, 0.045, GILT, 4)
  b.at(0, 2.3, -0.3, () => b.lathe([[0.55, 0], [0.45, 0.6], [0.58, 1.2], [0.3, 1.45], [0, 1.5]], n, r)); b.limb([0, 3.7, -0.28], [0, 3.95, -0.25], 0.15, 0.14, SKIN, n, false); b.blob(0, 4.2, -0.22, 0.27, 0.34, 0.3, SKIN, n); b.at(0, 4.28, -0.27, () => b.lathe([[0.31, -0.2], [0.33, 0], [0, 0.3]], n, 0x6a3f22)); b.at(0, 4.4, -0.22, () => b.lathe([[0.33, 0], [0.38, 0.16]], n, GILT))
}
function offerings(b) { b.box(0, 0, 0, 1.7, 1.05, 2, CREAM, 'fblr'); b.box(0, 1.05, 0, 2, 0.16, 2.3, WHITE, 'fblrtd'); if (!b.level) return; for (const [i, [x, z]] of [[-0.5, -0.7], [0.45, -0.5], [-0.4, 0.2], [0.5, 0.35], [0, 0.8]].entries()) i % 2 ? b.blob(x, 1.4, z, 0.26, 0.2, 0.26, [0xc8372a, 0xe8b040][(i >> 1) % 2], 6) : b.at(x, 1.21, z, () => b.lathe([[0.12, 0], [0.24, 0.3], [0.12, 0.5], [0.17, 0.58]], b.level === 2 ? 8 : 5, i ? 0xc76a3e : GILT)) }
const brazier = (b) => { if (!b.level) return b.box(0, 0, 0, 0.8, 1.3, 0.8, BRONZE, 'fblr'); for (const i of range(3)) { const a = (i * tau) / 3; b.limb([sin(a) * 0.5, 0, cos(a) * 0.5], [sin(a) * 0.35, 1.1, cos(a) * 0.35], 0.07, 0.05, BRONZE, 4, false) } b.lathe([[0.2, 0.95], [0.6, 1.25], [0.66, 1.36], [0, 1.28]], b.level === 2 ? 10 : 6, [BRONZE, GILT, DARK]); fire(b, 0, 1.28, 0, 0.95) }
// The Sun: a round roof on sixteen columns, open all round, between the two halls where the state's wine was kept. 37.5 x 28.75.
export const SOL = { r: 9.6, z: -2.2, col: 8.4, n: 16, top: [0, 15.55, -2.2] }
function sol(b) {
  const L = b.level, n = L === 2 ? 24 : L ? 16 : 10, R = SOL.r, z = SOL.z, H = SOL.col, turn = (prof, col, k = n) => b.lathe(prof, k, col, 0, tau, pi / k)
  b.box(0, -2, 0, 35.5, 2, 26.5, TUFA2, 'fblr'); b.box(0, 0, 0, 35.5, 0.07, 26.5, STEP, 'fblrt')
  b.at(0, 0, z, () => {
    turn([[R + 1, 0, 0.8], [R + 1, 0.1], [0, 0.1]], CREAM)
    // beam, ceiling, roof with a ring of gilt rays
    b.at(0, H + 0.1, 0, () => { turn([[0, 0], [R + 0.6, 0], [R + 0.6, 1.25]], [L ? 0x7d94a8 : CREAM, L ? WHITE : CREAM]); paint(b, () => turn([[R + 0.64, 0.45], [R + 0.64, 1.0]], PANEL[0])); turn([[R + 0.55, 1.25, 0.75], [R + 1.2, 1.4], [R + 1.2, 1.7]], CREAM); if (L === 2) for (const i of range(16)) { const a = (i * tau) / 16, q = 7; b.tri([0, -0.03, 0], [sin(a - 0.07) * q, -0.03, cos(a - 0.07) * q], [sin(a + 0.07) * q, -0.03, cos(a + 0.07) * q], GILT) } })
    const rows = L === 2 ? 4 : L ? 2 : 1, P = (j) => { const t = j / rows; return [(R + 1.2) * (1 - t) + 0.7 * t, H + 1.8 + 4.6 * t] }
    b.flag(2, () => { for (const j of range(rows)) { const [p, y] = P(j), [q, Y] = P(j + 1); for (const i of range(n)) b.lathe([[p + (L === 2 ? 0.1 : 0), y + (j && L === 2 ? 0.08 : 0)], [q, Y]], 1, b.jit([0xe37c47, 0xc55230, 0xcf5935][(i + j) % 3], 0.05), (i * tau) / n, ((i + 1) * tau) / n, pi / n) } if (L === 2) for (const i of range(n)) { const a = (i * tau) / n + pi / n; b.limb([sin(a) * (R + 1.2), H + 1.84, cos(a) * (R + 1.2)], [sin(a) * 0.7, H + 6.45, cos(a) * 0.7], 0.14, 0.07, 0xd86a3c, 3, false) } })
    b.at(0, H + 6.3, 0, () => b.lathe([[0.95, 0], [0.95, 0.35], [0, 0.4]], L === 2 ? 12 : 6, CREAM))
  })
  lamp(b, 0, 4, z, 6, 0); lamp(b, 0, 3.4, 8, 4, 0)
  // the wine halls: shut behind, a row of piers before stacked jars
  for (const s of SIDES) { const x = s * 14, w = 4.2, za = -12.4, zb = 8.4, zc = (za + zb) / 2, l = zb - za, m = faceTo(s * 11.9, zc, (-s * pi) / 2)
    wall(b, () => { b.box(s * 16.3, 0, zc, 0.5, 4.6, l, PLAIN, 'fblr'); for (const z of [za, zb]) b.box(x, 0, z, 5, 4.6, 0.5, PLAIN, 'fblr'); if (!L) b.box(s * 12.2, 0, zc, 0.4, 4.4, l, 0xb8a890, 'lr') })
    if (L) for (const i of range(5)) { const k = 5, u = za + (l * (i + 0.5)) / k; b.box(s * 11.9, 0, u - l / k / 2 + 0.3, 0.55, 3.9, 0.55, WHITE, 'fblr'); if (L === 2) for (const j of range(3)) b.at(s * (12.9 + 0.7 * (j % 2)), 0.05, u - 0.6 + j * 0.7, () => b.lathe([[0.06, 0], [0.3, 0.7], [0.24, 1.0], [0.09, 1.15], [0.12, 1.35], [0, 1.3]], 6, b.jit([0xc76a3e, 0xdc9a68][j % 2], 0.06))); else b.box(s * 13.2, 0, u, 0.9, 1.3, 1.7, 0xc76a3e, 'fblrt') }
    b.box(s * 11.9, 3.9, zc, 0.75, 0.7, l, L ? WHITE : CREAM, 'fblrd'); if (L) paint(b, () => pane(b, m, -l / 2, l / 2, 4.1, 4.45, 0.4, PANEL[0]))
    b.quad([x - 2.7, 4.6, zb + 0.4], [x - 2.7, 4.6, za - 0.4], [x + 2.7, 4.6, za - 0.4], [x + 2.7, 4.6, zb + 0.4], WOOD)
    for (const e of SIDES) slope(b, (u, v, h) => [x + e * 2.9 * (1 - v), 4.62 + 1.1 * v + h, e > 0 ? zb + 0.5 - (l + 1) * u : za - 0.5 + (l + 1) * u], l + 1, 3.1, { pitch: 2, row: 1.6 }); for (const [z, f] of [[zb + 0.45, 0], [za - 0.45, pi]]) b.at(x, 4.6, z, () => paint(b, () => b.tri([-2.8, 0, 0], [2.8, 0, 0], [0, 1.1, 0], 0xf0e8e0)), f) }
}
// The ten-sided hall that people call Minerva Medica. 30 x 36.25, 32 high; brick, windows, a ribbed dome.
export const MEDICA = { r: 10.6, z: -2.4, inner: 9.6 }
const OPEN = new Set([0, 1, 9, 4, 6]) // the sides with an open arch: the ground under them can be walked
function medica(b) {
  const L = b.level, R = 11.2, z0 = MEDICA.z, brick = 0xcf8a60, dark = 0xa96844, T1 = 12.5, T2 = 21.5, ap = R * cos(pi / 10), side = 2 * R * sin(pi / 10)
  b.box(0, -2, 0, 27, 2, 33, TUFA2, 'fblr'); b.box(0, 0, 0, 27, 0.07, 33, STEP, 'fblrt')
  const m = (i, off = 0, y = 0) => { const a = (i * tau) / 10; return faceTo(sin(a) * (ap + off), z0 + cos(a) * (ap + off), a, y) }, arch = (w, v, k) => range(k + 1).map((j) => { const t = pi - (pi * j) / k; return [cos(t) * w, v + sin(t) * w] })
  const hole = (f, w, foot, v, top, len, color, back) => { // a wall with an arched opening, its reveal and what one sees in it
    const k = L === 2 ? 6 : 3, A = arch(w, v, k); pane(b, f, -len, -w, foot, top, 0, color); pane(b, f, w, len, foot, top, 0, color); for (const j of range(k)) { const p = A[j], q = A[j + 1]; b.quad(f(p[0], p[1], 0), f(q[0], q[1], 0), f(q[0], top, 0), f(p[0], top, 0), color); if (L) b.quad(f(p[0], p[1], 0), f(p[0], p[1], -0.7), f(q[0], q[1], -0.7), f(q[0], q[1], 0), dim(dark, 0.7)); if (L === 2) b.quad(f(p[0], p[1], 0.05), f(q[0], q[1], 0.05), f(q[0] * 1.18, v + (q[1] - v) * 1.18, 0.05), f(p[0] * 1.18, v + (p[1] - v) * 1.18, 0.05), b.jit(j % 2 ? 0xe0a070 : dark, 0.05)) }
    if (back) { pane(b, f, -w, w, foot, v, -0.7, back); for (const j of range(k)) b.tri(f(0, v, -0.7), f(...A[j + 1], -0.7), f(...A[j], -0.7), back) }
    for (const s of SIDES) { const q = [f(s * w, foot, 0), f(s * w, foot, -0.7), f(s * w, v, -0.7), f(s * w, v, 0)]; b.quad(...(s > 0 ? q : q.reverse()), dim(dark, 0.8)) }
  }
  const h = side / 2
  for (const i of range(10)) {
    wall(b, () => {
      if (OPEN.has(i)) { hole(m(0 + i), 2.3, 0.07, 6.2, T1, h, brick); if (i === 4 || i === 6) { const t = (i * tau) / 10; b.at(sin(t) * ap, 0.07, z0 + cos(t) * ap, () => b.both(() => b.lathe([[2.6, 0], [2.6, 6.6], [1.9, 8.0], [0, 8.8]], L === 2 ? 8 : 5, 0xe0b890, -pi / 2, pi / 2)), t) } } else if (L) { pane(b, m(i), -h, h, 0.07, T1, 0, brick, 0.8, 0.8, 1, 1); b.at(sin((i * tau) / 10) * ap, 0.07, z0 + cos((i * tau) / 10) * ap, () => b.lathe([[2.25, 0, 0.8], [2.25, 6.6], [1.7, 8.0], [0, 8.6]], L === 2 ? 8 : 5, b.jit(brick, 0.03), -pi / 2, pi / 2), (i * tau) / 10) } else pane(b, m(i), -h, h, 0.07, T1, 0, brick)
      if (L) hole(m(i, -1.1), 1.35, T1, T1 + 4.6, T2, h * 0.9, brick, 0x3a4a58); else pane(b, m(i, -1.1), -h * 0.9, h * 0.9, T1, T2, 0, brick)
      // inside: ten walls with a niche painted in each
      const f = faceTo(sin((i * tau) / 10) * 9.7, z0 + cos((i * tau) / 10) * 9.7, (i * tau) / 10 + pi); if (!OPEN.has(i)) { pane(b, f, -3.16, 3.16, 0.07, T1, 0, 0xf0e2c8, 0.7, 0.7, 1, 1); if (L) { pane(b, f, -1.5, 1.5, 0.6, 5.4, 0.03, 0x4f7f78); b.at(...f(0, 5.4, 0.03), () => flat(b, arch(1.5, 0, 6), 0, 0x4f7f78), (i * tau) / 10 + pi) } } else for (const s of SIDES) pane(b, f, s > 0 ? 2.3 : -3.16, s > 0 ? 3.16 : -2.3, 0.07, T1, 0, 0xf0e2c8); if (OPEN.has(i)) pane(b, f, -2.3, 2.3, 8.5, T1, 0, 0xf0e2c8)
    })
    if (L === 2) for (const y of [T1 - 0.25, T2 - 0.25]) pane(b, m(i, y > T1 ? -1.1 : 0), -h, h, y, y + 0.35, 0.14, CREAM)
  }
  const ten = (prof, col) => b.lathe(prof, 10, col, 0, tau, pi / 10)
  b.at(0, 0, z0, () => { b.flag(2, () => ten([[R + 0.3, T1 + 0.1], [R - 1.2, T1 + 0.75]], 0xcf5f38)); ten([[R - 1.0, T2 + 0.1, 0.8], [R - 0.7, T2 + 0.4], [R - 1.3, T2 + 0.5]], CREAM); b.flag(2, () => { const q = [[R - 1.2, T2 + 0.5], [R - 1.9, T2 + 3.4], [R - 4.2, T2 + 6.4], [R - 7.6, T2 + 8.4], [1.1, T2 + 9.2]]; ten(L ? q : [q[0], q[2], q[4]], L === 2 ? [0xc55230, 0xcf5935, 0xc55230, 0xd9683c] : 0xc8552f); if (L === 2) for (const i of range(10)) { const a = (i * tau) / 10 + pi / 10; for (let j = 0; j < 4; j++) b.limb([sin(a) * q[j][0], q[j][1] + 0.05, cos(a) * q[j][0]], [sin(a) * q[j + 1][0], q[j + 1][1] + 0.05, cos(a) * q[j + 1][0]], 0.24, 0.2, 0xe08a58, 4, false) } }); ten([[1.2, T2 + 9.1], [1.2, T2 + 9.6], [0, T2 + 9.9]], CREAM); b.both(() => ten([[8.6, T1 + 0.1], [6.5, T1 + 4], [0, T1 + 5.4]], 0x6f93a8)) }) // (its inner dome is a flatter one than the outer, seen from the floor)
  // the porch before the door, and the two side halls that were built against it later
  for (const s of SIDES) { wall(b, () => { b.box(s * 11.3, 0, -9, 3.6, 8.2, 11, brick, 'fblr') }); slope(b, (u, v, y) => [s * (13.4 - 2.7 * v), 8.2 + 1.7 * v + y, s > 0 ? -3.2 - 11.6 * u : -14.8 + 11.6 * u], 11.6, 3.2, { pitch: 2, row: 1.7 }); b.quad([s * 13.4, 8.18, -14.8], [s * 13.4, 8.18, -3.2], [s * 10.8, 8.18, -3.2], [s * 10.8, 8.18, -14.8], WOOD) }
  for (const s of SIDES) for (const x of [4.4, 11.9]) { b.box(s * x, 0, 15.4, 1.3, 6.6, 1.3, CREAM, 'fblr'); if (L) { b.box(s * x, 0, 15.4, 1.6, 0.5, 1.6, WHITE, 'fblrt'); b.box(s * x, 6.2, 15.4, 1.6, 0.4, 1.6, WHITE, 'fblrd') } }
  for (const s of SIDES) b.box(s * 11.9, 6.6, 9.6, 1.0, 0.9, 11, CREAM, 'fblrd'); b.box(0, 6.6, 15.4, 25, 0.9, 1.2, CREAM, 'fblrd') // a porch: its roof leans on the ten-sided wall
  { const Y = (z) => 7.5 + (16.4 - z) * 0.2; slope(b, (u, v, y) => [-12.8 + 25.6 * u, 7.55 + 1.8 * v + y, 16.4 - 9 * v], 25.6, 9.2, { pitch: 2, row: 2.6 }); b.quad([-12.8, 7.5, 16.4], [-12.8, Y(7.4), 7.4], [12.8, Y(7.4), 7.4], [12.8, 7.5, 16.4], WOOD); for (const s of SIDES) { const q = [[s * 12.4, 7.4, 16], [s * 12.4, 7.4, 4], [s * 12.4, 9.3, 7.4]]; b.both(() => b.tri(...q, CREAM)) } }
  lamp(b, 0, 4, 12, 5, 0)
  lamp(b, 0, 4, z0, 7, 0); lamp(b, 0, 14, z0, 7, 0); lamp(b, 0, 3.6, 10, 4, 0)
}
// Ceres, Liber and Libera, after Vitruvius 3.3.5: wide-set columns, timber beams, broad and low, clay figures on the gable. 28 x 37.
export const CERES = { col: 8.2, top: [0, 15.75, 13.4], gable: [0, 10.75, 12.55], columns: [[-11.4, 12], [-4.0, 12], [4.0, 12], [11.4, 12], [-11.4, 6.2], [-4.0, 6.2], [4.0, 6.2], [11.4, 6.2]] }
function ceres(b) {
  const L = b.level, y = 1.3; under(b, 13.6, -17.5, 16.6, 2); podium(b, { X: 13.6, z0: -17.6, z1: 13.6, h: y }); steps(b, 13.2, 13.7, y, 8, 0.4)
  room(b, { x: 12.2, z0: -17, z1: 1, y, h: 8.2, half: 0 }); const m = faceTo(0, 1, 0, y); for (const [x, w, h] of [[0, 1.8, 5.4], [-7.6, 1.45, 4.6], [7.6, 1.45, 4.6]]) b.at(x, 0, 0, () => door(b, m, w, h))
  if (L) for (const s of SIDES) for (const e of [3.0, 11.2]) pane(b, m, s * e - 0.3, s * e + 0.3, 0.9, 8.0, 0.08, WHITE)
  // timber beams on the columns, painted plaques along them
  b.box(0, y + 8.2, -2.2, 25, 1.1, 30.4, L ? 0x9a5a34 : 0xb07040, 'fblrd'); for (const [f, l] of [[faceTo(0, 13), 12.5], [faceTo(12.5, -2.2, pi / 2), 15.2], [faceTo(-12.5, -2.2, -pi / 2), 15.2]]) { paint(b, () => pane(b, f, -l, l, y + 8.4, y + 9.15, 0.05, 0xf0e8e0)); if (L === 2) { const n = round(l * 1.3); for (const i of range(n)) { const u = -l + ((i + 0.5) * 2 * l) / n, v = y + 8.77; b.quad(f(u, v - 0.32, 0.09), f(u + 0.3, v, 0.09), f(u, v + 0.32, 0.09), f(u - 0.3, v, 0.09), [CREAM, 0x2c6a8c, GILT][i % 3]) } } }
  if (L === 2) for (const i of range(7)) b.box(0, y + 7.95, 2 + i * 1.75, 24.6, 0.27, 0.35, WOOD, 'fbd')
  lamp(b, 0, 5, 7, 6, 0); roof(b, { on: 12.48, X: 15.4, z0: -18.2, z1: 14.4, y: y + 8.9, rise: 0.33, deep: 1.5, pitch: 2.1, row: 3.6, t: 0.42 })
}
// A temple on a high base with a deep porch, for the hill of Flora and for the Caelian. 24 x 35.
export const GRAND = { col: 9.4, y: 2.6, top: [0, 17.35, 11.5], gable: [0, 13.65, 10.85], columns: [[-9.4, 9.9], [-5.6, 9.9], [-2.2, 9.9], [2.2, 9.9], [5.6, 9.9], [9.4, 9.9], [-9.4, 5.9], [9.4, 5.9]] }
function grand(b) {
  const y = GRAND.y; under(b, 10.9, -16, 17, 2); podium(b, { X: 10.8, z0: -16.4, z1: 11, h: y }); steps(b, 8.4, 11.1, y, 16, 0.38); cheeks(b, 8.4, 10.8, 11, 16.4, 2.2)
  room(b, { x: 9.2, z0: -15.8, z1: 2.4, y, h: 9.4, half: 2.0, high: 6.2 })
  beams(b, { X: 10.2, z0: -16, z1: 10.6, y: y + 9.4, h: 1.5, porch: [2.4, 10.6] }); lamp(b, 0, 6.5, 6, 6, 0)
  roof(b, { on: 10.18, X: 11.5, z0: -16.9, z1: 11.6, y: y + 10.86, rise: 0.32, deep: 0.7, pitch: 2, row: 3.4, t: 0.36 })
}
Object.assign(things, {
  cult, offerings, brazier,
  // Rome's first sundial (Pliny 7.213): a hollowed block on a pillar
  sundial(b) { const L = b.level; b.box(0, 0, 0, 1.3, 0.4, 1.3, STEP, 'fblrt'); b.box(0, 0.4, 0, 0.75, 1.5, 0.75, CREAM, 'fblr'); if (!L) return b.box(0, 1.9, 0, 1.2, 1.0, 0.7, WHITE, 'fblrt'); b.box(0, 1.9, -0.25, 1.5, 1.15, 0.5, WHITE, 'fblrt'); const n = L === 2 ? 9 : 5; for (const i of range(n)) { const a = pi + (pi * i) / n, q = a + pi / n, P = (t, r, z) => [cos(t) * r, 2.98 + sin(t) * r, z]; b.quad(P(a, 0.68, 0.45), P(q, 0.68, 0.45), P(q, 0.3, 0.05), P(a, 0.3, 0.05), i % 2 ? CREAM : 0xe0c080); b.quad(P(a, 0.68, 0.45), P(q, 0.68, 0.45), P(q, 0.75, 0.0), P(a, 0.75, 0.0), WHITE) } b.limb([0, 2.95, 0], [0, 2.75, 0.62], 0.04, 0.025, BRONZE, 4) },
  myrtle(b) { const L = b.level; b.box(0, 0, 0, 1.5, 0.45, 1.5, CREAM, 'fblr'); b.box(0, 0.35, 0, 1.2, 0.05, 1.2, 0x5a4030, 't'); if (!L) return b.blob(0, 2.3, 0, 1.0, 1.4, 1.0, 0x4d7a3c, 5); b.limb([0, 0.35, 0], [0.05, 1.6, 0], 0.14, 0.09, 0x8a6a4a, 5, false); b.sway(0.04, () => { for (const [i, [x, y, z, r]] of [[0.35, 1.9, 0.2, 0.68], [-0.4, 2.0, -0.1, 0.7], [0.05, 2.7, 0, 0.8], [0, 1.9, 0.55, 0.5]].entries()) b.blob(x, y, z, r, r * 0.85, r, b.jit([0x4d7a3c, 0x5f8f42, 0x436a34][i % 3], 0.05), L === 2 ? 8 : 5); if (L === 2) for (const i of range(14)) { const a = i * 2.4, y = 1.7 + (i % 7) * 0.24; b.blob(sin(a) * 0.92, y, cos(a) * 0.86, 0.07, 0.07, 0.07, WHITE, 4) } }) },
  // Diana's hind, bronze, on a block
  hind(b) { const L = b.level, c = BRONZE; b.box(0, 0, 0, 1.0, 0.7, 2.3, CREAM, 'fblrt'); if (!L) { b.box(0, 1.5, -0.1, 0.5, 0.7, 1.5, c, 'fblrt'); return b.box(0, 2.0, 0.75, 0.3, 1.0, 0.4, c, 'fblrt') } const n = L === 2 ? 7 : 4, l = (p, q, r, t) => b.limb(p, q, r, t, c, n, L === 2); for (const s of SIDES) for (const [z, k] of [[0.55, 0.1], [-0.65, -0.12]]) { l([s * 0.18, 1.7, z], [s * 0.2, 1.15, z + k], 0.13, 0.07); l([s * 0.2, 1.15, z + k], [s * 0.2, 0.7, z], 0.06, 0.05) } b.blob(0, 1.8, -0.05, 0.31, 0.36, 0.9, c, n); l([0, 1.95, 0.6], [0, 2.7, 0.95], 0.2, 0.13); b.blob(0, 2.8, 1.03, 0.14, 0.15, 0.2, c, n); l([0, 2.78, 1.12], [0, 2.68, 1.42], 0.1, 0.06); for (const s of SIDES) b.at(s * 0.13, 2.88, 0.95, () => b.lathe([[0.05, 0], [0.09, 0.14], [0, 0.34]], 4, c), 0, 1, 0, -s * 0.8) },
  // the great cow's horns that hung in Diana's porch (Livy 1.45), on a painted board
  horns(b) { paint(b, () => flat(b, disc(0.9, b.level ? 10 : 6), 0.02, 0xe8e0d8)); const p = [[0.15, 0.1], [0.8, 0.0], [1.35, 0.35], [1.5, 1.0], [1.3, 1.5]], r = [0.2, 0.18, 0.14, 0.09, 0.02]; if (!b.level) return b.both(() => { for (const s of SIDES) for (const i of [0, 2]) b.tri([s * p[i][0], p[i][1] - 0.15, 0.1], [s * p[i + 1][0], p[i + 1][1], 0.1], [s * p[i][0], p[i][1] + 0.25, 0.1], 0xf0e0b8) }); for (const s of SIDES) for (const i of range(4)) b.limb([s * p[i][0], p[i][1], 0.15 + 0.1 * i], [s * p[i + 1][0], p[i + 1][1], 0.25 + 0.1 * i], r[i], r[i + 1], i === 3 ? 0x5a4030 : 0xf0e0b8, b.level === 2 ? 7 : 4, false); b.box(0, -0.2, 0.1, 0.5, 0.5, 0.2, 0xe6cfa0, 'fblrt') },
  // the birds Romulus and Remus watched, flying over a gable
  birds(b) { for (const [i, [x, y, s]] of [[-1.9, 0.2, 0.8], [-1.0, 0.75, 0.9], [0, 1.15, 1.1], [1.0, 0.75, 0.9], [1.9, 0.2, 0.8]].entries()) b.at(x, y, 0.06, () => b.both(() => { const c = i % 2 ? GILT : WHITE; b.tri([0, -0.14, 0.1], [0.75, 0.3, 0], [0.1, 0.12, 0.05], c); b.tri([0, -0.14, 0.1], [-0.1, 0.12, 0.05], [-0.75, 0.3, 0], c); b.tri([-0.09, 0.1, 0.05], [0.09, 0.1, 0.05], [0, -0.34, 0.12], c) }), 0, s) },
  // the Sun's crown of rays, 4 m across, turning its face to the street
  sun(b) { const n = 12; b.lit(0.4, () => { const face = () => { for (const i of range(n)) { const a = (i * tau) / n, r = i % 2 ? 1.75 : 2.25; b.tri([sin(a - 0.13) * 1.0, 2.2 + cos(a - 0.13) * 1.0, 0], [sin(a + 0.13) * 1.0, 2.2 + cos(a + 0.13) * 1.0, 0], [sin(a) * r, 2.2 + cos(a) * r, 0], GILT) } flat(b, disc(1.08, b.level ? 14 : 8, 0, 2.2), 0.05, [1.25, 0.85, 0.3]) }; if (!b.level) return b.both(face); both(b, face); both(b, () => { b.at(0, 2.2, 0.05, () => b.lathe([[0.85, 0], [0.75, 0.2], [0, 0.32]], b.level === 2 ? 12 : 7, [1.2, 0.8, 0.28]), 0, 1, pi / 2) }) }); if (b.level === 2) both(b, () => { for (const s of SIDES) b.box(s * 0.28, 2.32, 0.33, 0.2, 0.12, 0.05, DARK, 'f'); b.box(0, 1.85, 0.32, 0.4, 0.08, 0.06, 0xa04020, 'f'); b.box(0, 2.05, 0.36, 0.14, 0.32, 0.14, [1.2, 0.8, 0.28], 'flr') }); b.lathe([[0.4, 0], [0.12, 0.3], [0.1, 1.1]], b.level ? 6 : 4, GILT) },
  // a clay figure for a gable's corner, painted
  clay: (b) => K.figure(b, 'lady', { stone: 0xe8b890, robe: 0xc8583a, cloak: 0xf0dcae, metal: GILT, fine: 0.9 }),
  vine(b) { const L = b.level, g = 0x5a3a70; if (!L) return b.both(() => { flat(b, [[-0.5, 0], [0.5, 0], [0.5, 1.4], [-0.5, 1.4]], 0, LEAF[1]) }); b.limb([0, 0, 0], [0, 1.9, 0], 0.06, 0.05, WOOD, 5); for (const i of range(L === 2 ? 9 : 5)) { const a = i * 2.4, y = 0.4 + i * (L === 2 ? 0.17 : 0.3); b.blob(sin(a) * 0.3, y, cos(a) * 0.3, 0.32, 0.12, 0.28, LEAF[i % 3], 5); if (i % 2) b.at(sin(a) * 0.42, y - 0.35, cos(a) * 0.42, () => b.lathe([[0, 0], [0.16, 0.2], [0.13, 0.36], [0, 0.4]], 5, g)) } },
  // the hunters' ground: pine with its boar skulls and spears, a post of antlers, the fence
  pine(b) { const L = b.level, n = L === 2 ? 9 : L ? 6 : 5; b.limb([0, -0.5, 0], [0.3, 8.2, 0], 0.55, 0.32, 0x9a6040, n, false); b.sway(0.05, () => { for (const [i, [x, y, z, r]] of (L ? [[0.4, 9.3, 0, 3.4], [2.3, 8.7, 0.8, 2.3], [-1.9, 8.8, 0.9, 2.4], [0.4, 8.8, -2.2, 2.4]] : [[0.3, 9.1, 0, 4.2]]).entries()) b.blob(x, y, z, r, r * 0.42, r * 0.95, b.jit([0x3f6b3a, 0x4d7a3e, 0x35603a][i % 3], 0.05), n) }); if (!L) return; for (const q of [[2.2, 8.4, 0.7], [-1.8, 8.5, 0.8], [0.4, 8.5, -2]]) b.limb([0.2, 6.0, 0], q, 0.24, 0.12, 0x8a5636, 5, false); for (const [i, a] of [0, 0.9, -0.9].entries()) b.at(0.1 * i, 2.6 + i * 0.75, 0, () => b.at(0, 0, 0.5, () => { b.blob(0, 0, 0.12, 0.2, 0.26, 0.2, 0xf0e6cc, 5); for (const s of SIDES) b.limb([s * 0.12, -0.12, 0.25], [s * 0.26, 0.14, 0.32], 0.05, 0.01, 0xfff6e0, 3, false) }), a) },
  antlers(b) { const c = 0xe6cfa0; b.limb([0, 0, 0], [0, 2.6, 0], 0.13, 0.1, WOOD, b.level ? 5 : 3); for (const y of b.level ? [2.5, 1.7] : [2.5]) for (const s of SIDES) { const p = [[0.05, y], [0.55, y + 0.35], [0.8, y + 0.95], [0.7, y + 1.45]]; for (const i of range(3)) b.limb([s * p[i][0], p[i][1], 0.1], [s * p[i + 1][0], p[i + 1][1], 0.15], 0.08 - 0.02 * i, 0.06 - 0.02 * i, c, b.level === 2 ? 5 : 3, false); if (b.level) for (const [i, d] of [[1, 0.45], [2, 0.4]]) b.limb([s * p[i][0], p[i][1], 0.12], [s * (p[i][0] + d * 0.5), p[i][1] + d, 0.3], 0.05, 0.01, c, 3, false) } },
  grove(b) { const L = b.level, X = 14, Z = 18.5; b.box(0, -2, 0, 2 * X, 2.08, 2 * Z, 0xa8925c, 'fblrt'); if (L) b.box(0, 0.06, 3, 5, 0.05, 30, 0xd8bd90, 't'); for (const [x, z, l, yaw] of [[0, -Z, 2 * X, 0], [-X, 0, 2 * Z, pi / 2], [X, 0, 2 * Z, pi / 2], [-8.6, Z, 10.8, 0], [8.6, Z, 10.8, 0]]) b.at(x, 0, z, () => { b.box(0, 0, 0, l, 1.3, 0.55, TUFA, 'fblr'); b.box(0, 1.3, 0, l + 0.3, 0.2, 0.75, CREAM, L ? 'fblrtd' : 'fblrt'); if (L === 2) for (const f of [0, pi]) for (const i of range(round(l / 2.6))) { const w = l / round(l / 2.6), u = -l / 2 + i * w; pane(b, faceTo(0, 0, f), u + 0.05, u + w - 0.05, 0.1, 1.2, 0.3, b.jit(i % 2 ? TUFA : TUFA2, 0.05)) } }, yaw); for (const s of SIDES) b.box(s * 2.9, 0, Z, 0.9, 2.8, 0.9, CREAM, 'fblrt'); if (L) altar(b, 0, 6, 2) },
})
const P = (o, ground = 0.35) => Object.fromEntries(Object.entries(o).map(([k, v]) => ['temple-' + k, typeof v === 'function' ? { draw: v, ground } : v]))
export default { pieces: { ...P({ tall, low, six, 'round-base': roundBase, 'round-floor': roundFloor, drum, 'round-roof': { draw: roundRoof, ground: 0 }, canopy, sky, court, grotto, tuscan: col('tuscan', 0.27), ionic: col('ionic', 0.24), corinthian: col('corinthian', 0.23), 'hall-wide': (b) => hall(b, HALL.wide), 'hall-long': (b) => hall(b, HALL.long, 0.36), sol, medica, ceres, grand }, 0.5), ...P(signs, 0), ...P(things, 0.3) } }
