// The wardrobe people are put together from: builds, faces, hair, beards, coverings, clothes and what they carry. make({...}) gives a
// design as folk.js draws them (body, head, upper, fore, thigh, shin), on the skeleton everybody has.
// A colour is a number, or c(slot, k): one of the person's own four (cloth, skin, hair, trim) made lighter or darker, so one shape can be
// dressed in many colours without being made again (folk-crowd.js).
import { bench, girth } from './folk-bench.js'
const { sin, cos, PI, min, max, abs, sqrt } = Math
const TAU = 2 * PI, SIDES = [-1, 1]
export const SLOT = { cloth: 1, skin: 2, hair: 3, trim: 4 }
const made = new Map()
export const c = (slot, k = 1) => { const key = slot + k; if (!made.has(key)) made.set(key, { slot, k }); return made.get(key) }
const up8 = (v) => (v / 255) ** 2.2, down8 = (v) => Math.round(255 * min(1, max(0, v)) ** (1 / 2.2))
export const tint = (hex, k) => (k === 1 ? hex : (down8(up8((hex >> 16) & 255) * k) << 16) | (down8(up8((hex >> 8) & 255) * k) << 8) | down8(up8(hex & 255) * k))
export const paintOf = (col, paint) => (typeof col === 'object' ? tint(paint[col.slot] ?? 0xff00ff, col.k) : col)
const DARK = 0x2c1a16, LEATHER = 0x6b3a22, STRAP = 0x8a4a2a, STRAW = 0xe2b95c, STRAW2 = 0xc99a45, CLAY = 0xcc643c, GOLD = 0xffbf45
const two = (slot, a = 1, b = 0.86) => (k, i) => c(slot, i % 2 ? a : b)
const dice = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }

// ---- Builds: half widths at the shoulder, chest, waist and hip; arm: how far out it hangs, thick: arms and legs; bust, belly, stoop.
export const BUILDS = {
  lean: { sh: 0.385, chest: 0.35, waist: 0.28, hip: 0.3, arm: 0.42, thick: 0.88, leg: 0.16 },
  plain: { sh: 0.41, chest: 0.385, waist: 0.325, hip: 0.335, arm: 0.45, thick: 1, leg: 0.172 },
  broad: { sh: 0.48, chest: 0.455, waist: 0.37, hip: 0.365, arm: 0.525, thick: 1.25, leg: 0.185 },
  stout: { sh: 0.45, chest: 0.455, waist: 0.475, hip: 0.46, belly: 0.1, arm: 0.54, thick: 1.2, leg: 0.19 },
  paunch: { sh: 0.4, chest: 0.39, waist: 0.385, hip: 0.375, belly: 0.085, arm: 0.46, thick: 0.98, leg: 0.17 },
  old: { sh: 0.37, chest: 0.345, waist: 0.32, hip: 0.325, stoop: 0.09, arm: 0.415, thick: 0.8, leg: 0.16 },
  slight: { sh: 0.33, chest: 0.31, waist: 0.255, hip: 0.33, bust: 0.035, arm: 0.385, thick: 0.8, leg: 0.15 },
  woman: { sh: 0.355, chest: 0.345, waist: 0.3, hip: 0.385, bust: 0.055, arm: 0.415, thick: 0.92, leg: 0.16 },
  round: { sh: 0.4, chest: 0.42, waist: 0.41, hip: 0.47, bust: 0.075, belly: 0.03, arm: 0.48, thick: 1.12, leg: 0.17 },
  crone: { sh: 0.335, chest: 0.325, waist: 0.32, hip: 0.365, bust: 0.02, stoop: 0.13, arm: 0.39, thick: 0.78, leg: 0.15 },
  child: { sh: 0.32, chest: 0.3, waist: 0.285, hip: 0.3, arm: 0.36, thick: 0.86, leg: 0.15 },
}
const formOf = (q, hem, flare) => {
  const { sh, chest, waist, hip, belly = 0, bust = 0, stoop = 0 } = q, f = (y) => stoop * max(0, y - 1) * 1.6
  const rows = [[hem, hip * 1.1 + flare, hip * 1.04 + flare, 0.02], [(hem + 0.86) / 2, hip * 1.06 + flare * 0.45, hip * 0.97 + flare * 0.4 + belly * 0.5, 0.02 + belly * 0.3], [0.86, hip, hip * 0.86 + belly * 0.9, belly * 0.6]]
  return [...rows, [0.985, waist, waist * 0.82 + belly, belly * 0.7], [1.12, (waist + chest) / 2, (waist + chest) * 0.385 + belly * 0.7 + bust * 0.4, belly * 0.45 + bust * 0.3], [1.27, chest, chest * 0.73 + bust, 0.02 + bust * 0.6 + f(1.27)], [1.39, sh, sh * 0.63 + bust * 0.2, 0.012 + f(1.39)], [1.475, sh * 0.7, sh * 0.5, f(1.475)], [1.535, 0.15, 0.14, 0.01 + f(1.535)]]
}
// ---- Skulls, chin to crown: [height, half width, half depth, ahead]
const SKULLS = {
  round: [[1.41, 0.12, 0.12, 0.06], [1.49, 0.235, 0.235, 0.05], [1.63, 0.35, 0.34, 0.025], [1.82, 0.39, 0.368], [2.0, 0.372, 0.358, -0.01], [2.15, 0.262, 0.262, -0.02], [2.23, 0, 0, -0.02]],
  long: [[1.36, 0.12, 0.12, 0.07], [1.45, 0.215, 0.215, 0.06], [1.62, 0.305, 0.325, 0.03], [1.83, 0.345, 0.358, 0.005], [2.03, 0.335, 0.35, -0.01], [2.18, 0.235, 0.25, -0.02], [2.26, 0, 0, -0.02]],
  square: [[1.4, 0.2, 0.17, 0.07], [1.47, 0.305, 0.26, 0.055], [1.63, 0.368, 0.34, 0.025], [1.82, 0.385, 0.365], [2.0, 0.37, 0.355, -0.01], [2.15, 0.265, 0.262, -0.02], [2.22, 0, 0, -0.02]],
  heavy: [[1.38, 0.2, 0.19, 0.06], [1.46, 0.335, 0.32, 0.05], [1.6, 0.415, 0.385, 0.03], [1.8, 0.402, 0.38, 0.005], [1.99, 0.368, 0.358, -0.008], [2.13, 0.265, 0.265, -0.02], [2.21, 0, 0, -0.02]],
  gaunt: [[1.38, 0.13, 0.12, 0.08], [1.47, 0.215, 0.22, 0.06], [1.6, 0.275, 0.3, 0.035], [1.76, 0.372, 0.35, 0.01], [2.0, 0.355, 0.35, -0.01], [2.16, 0.25, 0.258, -0.02], [2.23, 0, 0, -0.02]],
  heart: [[1.42, 0.08, 0.09, 0.075], [1.5, 0.18, 0.195, 0.055], [1.65, 0.312, 0.32, 0.028], [1.84, 0.382, 0.362], [2.01, 0.37, 0.355, -0.01], [2.15, 0.262, 0.262, -0.02], [2.23, 0, 0, -0.02]],
}
// ---- Faces: skull, nose, brow [slant, thickness, how high], eye [half width, height], mouth [half width, tone, smile], and years.
export const FACES = {
  open: { skull: 'round', nose: 'straight', brow: [0.05, 0.042, 0], eye: [0.032, 0.09], mouth: [0.085, 0x9c4a34, 0.16] },
  stern: { skull: 'square', nose: 'straight', brow: [-0.2, 0.055, -0.02], eye: [0.03, 0.062], mouth: [0.08, 0x8a4130, -0.12] },
  hook: { skull: 'long', nose: 'hooked', brow: [0.12, 0.05, 0], eye: [0.029, 0.07], mouth: [0.075, 0x8a4130, 0] },
  jolly: { skull: 'heavy', nose: 'ball', brow: [0.2, 0.042, 0.02], eye: [0.03, 0.066], mouth: [0.12, 0x9a3f2e, 0.3], cheeks: 1 },
  gaunt: { skull: 'gaunt', nose: 'hooked', brow: [0.18, 0.045, 0], eye: [0.03, 0.066], mouth: [0.075, 0x84402f, -0.1], lines: 1 },
  boxer: { skull: 'square', nose: 'flat', brow: [-0.08, 0.062, -0.025], eye: [0.028, 0.055], mouth: [0.1, 0x8a4130, 0] },
  mild: { skull: 'round', nose: 'long', brow: [0.22, 0.035, 0.015], eye: [0.03, 0.08], mouth: [0.07, 0x9c4a34, 0.1] },
  young: { skull: 'heart', nose: 'small', brow: [0.06, 0.036, 0.01], eye: [0.035, 0.1], mouth: [0.075, 0xa1473a, 0.18] },
  lass: { skull: 'heart', nose: 'small', brow: [0.1, 0.026, 0.02], eye: [0.036, 0.102], mouth: [0.06, 0xa8402f, 0.2], lash: 1 },
  dame: { skull: 'round', nose: 'straight', brow: [0.14, 0.028, 0.02], eye: [0.034, 0.085], mouth: [0.062, 0xa03c2e, 0.08], lash: 1 },
  proud: { skull: 'long', nose: 'long', brow: [0.18, 0.026, 0.03], eye: [0.032, 0.076], mouth: [0.055, 0x9a3a2e, -0.06], lash: 1 },
  goody: { skull: 'heavy', nose: 'ball', brow: [0.16, 0.03, 0.02], eye: [0.032, 0.076], mouth: [0.09, 0xa3432f, 0.26], cheeks: 1, lash: 1 },
  granny: { skull: 'gaunt', nose: 'hooked', brow: [0.2, 0.03, 0.01], eye: [0.028, 0.055], mouth: [0.07, 0x8a4538, 0.05], lines: 1 },
  imp: { skull: 'round', nose: 'small', brow: [0.1, 0.034, 0.03], eye: [0.042, 0.118], mouth: [0.085, 0xa1473a, 0.24] },
}
const SK = (k = 1) => c('skin', k), H = (k = 1) => c('hair', k)
const on = (rows, x, y, off = 0) => { const [rx, rz, z] = girth(rows, y); return z + rz * sqrt(max(0.05, 1 - (x / rx) ** 2)) + off }
function face(b, f, { stubble, freckles } = {}) {
  const s0 = SKULLS[f.skull], [slant, thick, high] = f.brow, [ew, eh] = f.eye
  b.tube(s0, 10, (k) => SK(k < 1 ? 0.9 : k < 2 ? 0.96 : 1))
  const eyeY = 1.825, ex = f.skull === 'long' || f.skull === 'gaunt' ? 0.138 : 0.15
  for (const s of SIDES) {
    b.box(s * ex, eyeY, on(s0, ex, eyeY, 0.002), ew * 2, eh, 0.03, DARK, 0, s * 0.3)
    if (f.lash) b.box(s * (ex + ew + 0.016), eyeY + eh / 2 - 0.006, on(s0, ex + 0.05, eyeY + 0.04, 0.002), 0.045, 0.018, 0.028, DARK, s * 0.4, s * 0.4)
    if (f.lines) b.box(s * ex, eyeY - eh / 2 - 0.03, on(s0, ex, eyeY - 0.06, 0.002), 0.1, 0.018, 0.02, SK(0.72), s * -0.2, s * 0.3)
    b.box(s * (ex + 0.005), 1.925 + high, on(s0, ex, 1.925 + high, 0.006), 0.145, thick, 0.045, H(0.75), -slant * s, s * 0.32)
    b.ball(s * (girth(s0, 1.79)[0] + 0.005), 1.785, 0.01, 0.045, 0.085, 0.066, SK(0.94), 5, 3)
    if (f.cheeks) b.ball(s * 0.22, 1.67, on(s0, 0.22, 1.67, -0.062), 0.11, 0.09, 0.08, SK(0.93), 7, 4)
  }
  const z = on(s0, 0, 1.76), n = f.nose, col = SK(1.06)
  if (n === 'small') b.ball(0, 1.755, z + 0.01, 0.045, 0.055, 0.06, col, 5, 3)
  else if (n === 'ball') b.ball(0, 1.75, z + 0.025, 0.08, 0.075, 0.08, SK(0.93), 6, 3)
  else if (n === 'flat') b.ball(0.012, 1.745, z + 0.015, 0.09, 0.058, 0.062, col, 6, 3), b.box(0, 1.83, z, 0.06, 0.13, 0.05, col, 0.12)
  else b.limb(n === 'hooked' ? [[0, 1.9, z - 0.01, 0.034], [0, 1.82, z + 0.065, 0.048], [0, 1.735, z + 0.05, 0.052]] : n === 'long' ? [[0, 1.89, z - 0.012, 0.028], [0, 1.78, z + 0.04, 0.042], [0, 1.72, z + 0.045, 0.05]] : [[0, 1.87, z - 0.012, 0.03], [0, 1.75, z + 0.042, 0.052]], 5, col)
  const [mw, tone, smile] = f.mouth
  for (const s of SIDES) b.box((s * mw) / 2, 1.625 + smile * 0.06 * 0.5, on(s0, mw / 2, 1.625, 0.002), mw * 1.03, 0.028, 0.022, tone, s * smile, s * 0.2)
  if (f.lines) for (const s of SIDES) b.box(s * 0.135, 1.665, on(s0, 0.135, 1.665, 0.002), 0.018, 0.11, 0.02, SK(0.74), s * 0.35, s * 0.3)
  if (stubble) b.tube([[s0[0][0] - 0.004, s0[0][1] + 0.008, s0[0][2] + 0.008, s0[0][3]], [s0[1][0], s0[1][1] + 0.01, s0[1][2] + 0.01, s0[1][3]], [1.6, girth(s0, 1.6)[0] + 0.008, girth(s0, 1.6)[1] + 0.008, girth(s0, 1.6)[2]]], 10, SK(0.62), { from: -1.75, to: 1.75, up: (a, k) => (k === 2 ? 0.07 * (1 - cos(a)) - 0.035 : 0) })
}
// ---- Hair. s0: the skull it sits on; f: how thick.
const cap = (b, s0, line, off, col, { low = 1.62, n = 10 } = {}) => {
  off = max(off, 0.018)
  const top = s0.at(-1)[0], at = (y, o) => { const [rx, rz, z] = girth(s0, y); return [y, rx + o, rz + o, z] }
  const r1 = at(low, off * 0.5), r2 = at(1.8, off), r3 = at(2.0, off), r4 = at(2.15, off + 0.036); r1[2] *= 0.72; r1[3] -= 0.09
  b.tube([r1, r2, r3, r4, [top + off + 0.045, 0, 0, -0.02]], n, typeof col === 'function' ? col : (k, i) => (i % 2 ? H() : H(0.88)), { up: (a, k) => (k < 3 ? [line + 0.16, line, min(0.1, line * 0.36)][k] * max(0, cos(a)) ** 0.62 : 0) })
}
const dome = (s0, h, g, q = 0) => { const m = sqrt(max(0, 1 - h * h)), y = 1.89 + h * 0.345, [rx, rz, z] = girth(s0, min(y, 2.13)); return h > 0.68 ? [sin(g) * m * (0.375 + q), y + q * h, cos(g) * m * (0.36 + q) - 0.01, sin(g) * m, h, cos(g) * m] : [sin(g) * (rx + q), y, z + cos(g) * (rz + q), sin(g) * m, h * 0.7, cos(g) * m] }
const curls = (b, s0, rows, q, seed, tones = [1, 1, 0.84, 1.16]) => { const r = dice(seed); for (const [h, list] of rows) for (const g of list) { const [x, y, z, nx, ny, nz] = dome(s0, h, g + r() * 0.12); b.tuft(x, y, z, nx, ny, nz, q + r() * 0.02, q * 0.75, H(tones[Math.floor(r() * 4)]), r() * 3) } }
const ring = (n, a, z) => Array.from({ length: n }, (_, i) => a + ((z - a) * i) / max(1, n - 1))
const bun = (b, x, y, z, r, slot = 'hair') => { b.ball(x, y, z, r, r, r * 0.85, c(slot, 0.92), 7, 3); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; b.tuft(x + sin(a) * r * 0.72, y + cos(a) * r * 0.72, z - r * 0.3, sin(a), cos(a), -0.7, r * 0.42, r * 0.3, c(slot, i % 2 ? 1.12 : 0.84), a) } }
// (a lock lying on the head from one place to another: [h, angle] as in dome)
const lock = (b, s0, way, r, col, flat = 0.7) => b.limb(way.map(([h, g, q = 1, o = 0.01]) => { const [x, y, z] = dome(s0, h, g, o); return [x, y, z, r * q] }), 4, col, flat)
export const HAIR = {
  none() {},
  crop: (b, s0) => { cap(b, s0, 0.27, 0.03); for (const g of [-0.62, -0.3, 0, 0.3, 0.62]) { const [x, y, z] = dome(s0, 0.55, g, 0.02); b.tuft(x, y, z, sin(g) * 0.6, 0.15, 1, 0.075, 0.035, H(g % 0.6 ? 1.1 : 0.94), g) } },
  curls: (b, s0) => { cap(b, s0, 0.32, 0.015, H(0.7)); curls(b, s0, [[0.93, [0.4, 2.5, 4.6]], [0.7, ring(6, 0.1, 5.4)], [0.5, [-0.62, -0.2, 0.22, 0.64]], [0.2, ring(6, 1.4, 4.9)], [-0.35, ring(4, 1.9, 4.4)]], 0.1, 7) },
  comb: (b, s0) => { cap(b, s0, 0.29, 0.02, H(0.86)); for (const g of [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9]) lock(b, s0, [[0.86, PI + g * 0.5, 0.6, -0.02], [0.97, g * 0.8, 1, 0.005], [0.74, g * 0.8, 1, 0.02], [0.45, g * 0.85, 0.75, 0.02]], 0.075, H(abs(g) % 0.7 > 0.3 ? 1.08 : 0.95)) }, // (combed forward from the crown)
  shag: (b, s0) => { cap(b, s0, 0.2, 0.055, undefined, { low: 1.52 }); curls(b, s0, [[0.92, [0.2, 2.3, 4.4]], [0.42, [-0.75, -0.36, 0.04, 0.42, 0.8]], [-0.1, [1.45, 1.95, 4.35, 4.85]], [-0.95, ring(5, 2, 4.3)]], 0.115, 3) },
  receding: (b, s0) => { cap(b, s0, 0.43, 0.026); curls(b, s0, [[0.1, [1.42, 1.85, 4.45, 4.88]], [-0.4, [1.9, 2.5, 3.14, 3.8, 4.4]]], 0.085, 9); lock(b, s0, [[0.86, 0.3, 0.5, 0.01], [0.86, -0.4, 0.6, 0.02]], 0.05, H(0.9)) },
  fringe(b, s0) { const g = (y, o) => { const [rx, rz, z] = girth(s0, y); return [y, rx + o, rz + o, z - 0.012] }; b.tube([g(1.63, 0.005), g(1.75, 0.045), g(1.9, 0.05), g(2.02, 0.01)], 8, (k, i) => H((i + k) % 2 ? 1 : 0.86), { from: PI * 0.43, to: PI * 1.57, swell: (a, k, i) => 1 + (i % 2 ? 0.035 : 0) }) }, // bald on top
  shorn: (b, s0) => cap(b, s0, 0.3, 0.008, (k, i) => H(0.96)),
  bowl(b, s0) { const g = (y, o) => { const [rx, rz, z] = girth(s0, y); return [y, rx + o, rz + o, z] }; b.tube([g(1.72, 0.03), g(1.86, 0.05), g(2.02, 0.05), g(2.15, 0.055), [2.29, 0, 0, -0.02]], 12, (k, i) => H(i % 2 ? 1 : 0.88), { up: (a, k, i) => (k ? 0 : 0.2 * max(0, cos(a)) ** 0.5 + (i % 2 ? 0.02 : -0.02)) }) },
  tousle: (b, s0) => { cap(b, s0, 0.25, 0.03); curls(b, s0, [[0.93, [0.3, 2.2, 4.2]], [0.7, [-0.4, 0.5, 1.8, 4.2]], [0.5, [-0.5, -0.1, 0.35, 0.75]], [0, [1.5, 4.7]]], 0.1, 21) },
  // Women's. Parted in the middle and drawn back to a knot; the forehead stays a low arch.
  parted: (b, s0) => { cap(b, s0, 0.3, 0.02, H(0.8)); for (const s of SIDES) for (const [i, w] of [[0, [[0.88, 0.2, 0.6], [0.62, 0.62, 1.05], [0.12, 1.5, 1.05], [-0.35, 2.5, 0.8]]], [1, [[0.93, 0.9, 0.6], [0.72, 1.5, 1.05], [0.2, 2.3, 1.05], [-0.25, 2.9, 0.7]]]]) lock(b, s0, w.map(([h, g, q]) => [h, s * g, q, 0.012]), 0.095, H(i ? 0.95 : 1.08), 0.55); bun(b, 0, 1.72, -0.4, 0.13) },
  knot: (b, s0) => { cap(b, s0, 0.27, 0.035, (k, i) => H(i % 2 ? 1.05 : 0.86)); bun(b, 0, 2.2, -0.2, 0.15) },
  tail: (b, s0) => { cap(b, s0, 0.27, 0.032, (k, i) => H(i % 2 ? 1.05 : 0.88)); b.tube([[1.68, 0.075, 0.075, -0.38], [1.74, 0.085, 0.085, -0.38]], 6, c('trim')); b.limb([[0, 1.72, -0.36, 0.075], [0, 1.55, -0.42, 0.1], [0, 1.3, -0.38, 0.085], [0.02, 1.08, -0.34, 0.03]], 6, (k, i) => H(i % 2 ? 1 : 0.86)) },
  braids: (b, s0) => { cap(b, s0, 0.29, 0.025, H(0.86)); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, [x, y, z] = dome(s0, 0.62, a, 0.03); b.tuft(x, y, z, sin(a) * 0.7, 0.6, cos(a) * 0.7, 0.09, 0.05, H(i % 2 ? 1.1 : 0.88), a) } bun(b, 0, 1.78, -0.4, 0.1) }, // a plait laid round the head
  rolls: (b, s0) => { cap(b, s0, 0.31, 0.02, H(0.8)); for (const s of SIDES) { lock(b, s0, [[0.6, s * 0.2, 0.9, 0.04], [0.4, s * 0.8, 1.15, 0.045], [0.05, s * 1.45, 1.1, 0.045], [-0.35, s * 2.3, 0.8, 0.03]], 0.09, H(1.05), 1); lock(b, s0, [[0.9, s * 0.9, 0.7, 0.005], [0.6, s * 1.6, 1.05, 0.012], [0, s * 2.5, 0.9, 0.012]], 0.1, H(0.92), 0.5) } lock(b, s0, [[0.72, 0, 1, 0.02], [0.99, 0, 0.8, 0.01], [0.6, PI, 0.8, 0.02], [0, PI, 0.7, 0.02]], 0.07, H(1.12)); b.ball(0, 2.06, 0.3, 0.115, 0.085, 0.1, H(1.08), 7, 3); bun(b, 0, 1.66, -0.38, 0.11) }, // the front rolled over the brow, a plait back to a low knot
  plaits: (b, s0) => { cap(b, s0, 0.29, 0.03); for (const s of SIDES) { b.limb([[s * 0.36, 1.72, -0.05, 0.075], [s * 0.42, 1.55, -0.03, 0.08], [s * 0.36, 1.38, 0.08, 0.065], [s * 0.33, 1.22, 0.16, 0.03]], 5, (k, i) => H((i + k) % 2 ? 1.05 : 0.85)); b.ball(s * 0.345, 1.27, 0.14, 0.05, 0.03, 0.05, c('trim'), 5, 2) } },
  mane: (b, s0) => { b.tube([[1.42, 0.36, 0.15, -0.27], [1.66, 0.5, 0.33, -0.17], [1.93, 0.52, 0.44, -0.1], [2.19, 0.47, 0.46, -0.06], [2.4, 0.29, 0.32, -0.12], [2.46, 0, 0, -0.16]], 12, (k, i) => H(i % 2 ? 1 : 0.82), { swell: (a, k, i) => 1 + (i % 2 ? 0.045 : -0.045), up: (a, k) => [0.7, 0.48, 0.2, 0.02, 0, 0][k] * max(0, cos(a)) ** 0.55 }) }, // long, swept back from a high forehead
  edge: (b, s0) => { const g = (y, o) => { const [rx, rz, z] = girth(s0, y); return [y, rx + o, rz + o, z] }; b.tube([g(1.7, 0.006), g(1.86, 0.012), g(1.98, 0.012)], 10, (k, i) => H(i % 2 ? 1 : 0.88), { up: (a, k) => [0.3, 0.2, 0.08][k] * max(0, cos(a)) ** 0.6 }); for (const s of SIDES) lock(b, s0, [[0.5, s * 0.08, 0.7, -0.012], [0.4, s * 0.55, 1, -0.004], [0.08, s * 1.1, 0.9, -0.01]], 0.062, H(1.08), 0.5) }, // what shows under a veil or a scarf
  wisps: (b, s0) => { cap(b, s0, 0.33, 0.018, (k, i) => H(i % 2 ? 1 : 0.9)); bun(b, 0, 1.92, -0.38, 0.1) }, // thin, an old woman's
}
// ---- Beards.
export const BEARD = {
  short(b, s0) { b.tube([[s0[0][0] - 0.035, s0[0][1] + 0.01, s0[0][2] + 0.02, s0[0][3] + 0.01], [1.5, girth(s0, 1.5)[0] + 0.03, girth(s0, 1.5)[1] + 0.03, girth(s0, 1.5)[2]], [1.66, girth(s0, 1.66)[0] + 0.022, girth(s0, 1.66)[1] + 0.018, girth(s0, 1.66)[2]]], 10, (k, i) => H(i % 2 ? 1 : 0.84), { from: -1.9, to: 1.9, swell: (a, k, i) => 1 + (i % 2 ? 0.05 : 0), up: (a, k) => (k === 2 ? 0.1 * (1 - cos(a)) - 0.1 * cos(a) ** 6 : 0) }); for (const s of SIDES) b.ball(s * 0.065, 1.668, on(s0, 0.065, 1.668, 0.008), 0.08, 0.03, 0.035, H(0.94), 5, 2, s * 0.2) },
  full(b, s0) { b.tube([[1.2, 0.05, 0.04, 0.3], [1.32, 0.16, 0.12, 0.25], [1.46, 0.27, 0.23, 0.16], [1.63, girth(s0, 1.63)[0] + 0.03, girth(s0, 1.63)[1] + 0.015, 0.04]], 9, (k, i) => H((i + k) % 2 ? 1 : 0.84), { from: -1.95, to: 1.95, swell: (a, k, i) => 1 + (i % 2 ? 0.08 : -0.02), up: (a, k) => (k === 3 ? 0.1 * (1 - cos(a)) - 0.03 : 0) }); for (const s of SIDES) b.ball(s * 0.08, 1.665, on(s0, 0.08, 1.665, 0.012), 0.105, 0.04, 0.05, H(1.12), 6, 3, s * 0.25), b.tuft(s * 0.14, 1.44, 0.34, s * 0.2, -0.2, 1, 0.09, 0.06, H(1.1), s) },
  chin(b, s0) { b.tube([[1.375, 0.055, 0.055, 0.125], [1.45, 0.14, 0.13, 0.11], [1.55, 0.2, 0.09, 0.2]], 7, H(0.95), { from: -1.5, to: 1.5 }); for (const s of SIDES) b.box(s * 0.06, 1.672, on(s0, 0.06, 1.672, 0.006), 0.11, 0.026, 0.025, H(0.95), s * -0.15, s * 0.2) }, // the young men's little beard
}
// ---- What is on the head.
export const COVER = {
  straw(b, s0) { b.tube([[1.985, 0.72, 0.7, -0.02], [2.03, 0.42, 0.41, -0.02], [2.19, 0.37, 0.36, -0.02], [2.31, 0.2, 0.2, -0.02], [2.33, 0, 0, -0.02]], 12, (k, i) => (k === 1 ? LEATHER : (i + k) % 2 ? STRAW : STRAW2), { up: (a, k) => (k ? 0 : 0.03 * cos(a * 2)) }) }, // a sun hat, brim and all
  felt(b) { b.tube([[1.93, 0.45, 0.445, -0.02], [2.02, 0.445, 0.44, -0.02], [2.2, 0.33, 0.33, -0.03], [2.36, 0.1, 0.1, -0.05], [2.4, 0, 0, -0.05]], 10, (k, i) => c('trim', k ? (i % 2 ? 1 : 0.92) : 0.82), { up: (a, k) => (k < 2 ? 0.05 * cos(a) - 0.02 : 0) }) }, // the workman's felt cap
  hood(b, s0) { b.tube([[1.44, 0.4, 0.36, -0.02], [1.66, 0.46, 0.43, -0.05], [1.92, 0.465, 0.45, -0.05], [2.14, 0.35, 0.36, -0.06], [2.32, 0.1, 0.12, -0.16], [2.35, 0, 0, -0.2]], 12, (k, i) => c('trim', i % 2 ? 1 : 0.9), { from: 0.68, to: TAU - 0.68 }); b.tube([[2.0, 0.43, 0.43, -0.01], [2.16, 0.33, 0.36, -0.05], [2.34, 0.05, 0.05, -0.17]], 5, c('trim', 0.95), { from: -0.72, to: 0.72 }) },
  scarf(b, s0) { const g = (y, o, z = 0) => { const q = girth(s0, y); return [y, q[0] + o, q[1] + o, q[2] + z] }; b.tube([g(1.66, 0.015, -0.03), g(1.82, 0.045), g(2.0, 0.055), g(2.14, 0.06), [2.3, 0, 0, -0.03]], 11, (k, i) => c('trim', k === 2 ? 0.88 : i % 2 ? 1 : 0.93), { up: (a, k) => (k < 3 ? [0.42, 0.25, 0.08][k] * max(0, cos(a)) ** 0.6 : 0) }); b.ball(0, 1.7, -0.4, 0.075, 0.065, 0.06, c('trim', 0.85), 5, 3); for (const s of SIDES) b.tri([s * 0.02, 1.7, -0.43], [s * 0.15, 1.48, -0.42], [s * 0.03, 1.46, -0.44], c('trim', 0.95)) }, // tied at the nape
  bag(b, s0) { const g = (y, o, z = 0) => { const q = girth(s0, y); return [y, q[0] + o, q[1] + o, q[2] + z] }; b.tube([g(1.7, 0.02, -0.03), g(1.85, 0.05, -0.02), g(2.02, 0.06, -0.03), g(2.14, 0.07, -0.05), [2.3, 0, 0, -0.08]], 11, (k, i) => c('trim', i % 2 ? 1 : 0.86), { up: (a, k) => (k < 3 ? [0.44, 0.3, 0.09][k] * max(0, cos(a)) ** 0.6 : 0) }); b.ball(0, 1.8, -0.42, 0.2, 0.19, 0.16, c('trim', 0.94), 7, 3); b.tube([[1.985, 0.41, 0.395, 0], [2.03, 0.405, 0.39, 0]], 8, GOLD, { from: -1.2, to: 1.2, up: (a) => 0.07 * cos(a) }) }, // hair in a net or bag
  veil(b, s0, stoop = 0) { b.tube([[1.3, 0.47, 0.36, -0.07 - stoop], [1.5, 0.44, 0.4, -0.06], [1.72, 0.455, 0.43, -0.03], [1.98, 0.45, 0.43, -0.02], [2.17, 0.34, 0.34, -0.03], [2.31, 0, 0, -0.05]], 14, (k, i) => c('trim', i % 2 ? 1 : 0.9), { from: 0.78, to: TAU - 0.78 }); b.tube([[2.04, 0.425, 0.42, 0], [2.17, 0.335, 0.34, -0.03], [2.31, 0, 0, -0.05]], 5, c('trim', 0.97), { from: -0.9, to: 0.9 }) }, // the mantle drawn up over the head
  band(b, s0) { const q = girth(s0, 2.0); b.tube([[1.95, q[0] + 0.045, q[1] + 0.045, 0], [2.0, q[0] + 0.045, q[1] + 0.045, 0]], 10, c('trim'), { up: (a) => 0.09 * cos(a) }) },
}
const foot = (b, bare, wide, long) => {
  const k = -0.298, top = bare ? SK(0.96) : STRAP
  b.tube([[k - 0.317, wide / 2, long / 2, 0.056], [k - 0.255, wide / 2, long / 2 - 0.01, 0.056], [k - 0.2, 0.1, 0.12, 0]], 7, (q) => (q ? SK(0.96) : top))
  b.tube([[k - 0.347, wide / 2 + 0.012, long / 2 + 0.012, 0.058], [k - 0.305, wide / 2 + 0.012, long / 2 + 0.012, 0.058]], 7, 0x4a2a1f, { shut: true })
  if (!bare) b.box(0, k - 0.262, 0.13, wide * 0.98, 0.045, 0.06, LEATHER)
}
// ---- What they have with them. pose: how the arm that has it is held [forward, out, elbow]; swing: how much of the walk's swing is left in it.
export const CARRY = {
  basket: { pose: { L: [0.12, 0.1, -1.35] }, swing: { L: 0.12 }, body(b, q) { const x = q.arm + 0.14, z = 0.26; b.tube([[0.9, 0.15, 0.17, z, x], [1.08, 0.2, 0.23, z, x], [1.12, 0.2, 0.23, z, x]], 8, (k, i) => ((i + k) % 2 ? STRAW : STRAW2), { shut: true }); for (const [i, g] of [0xd8452e, 0x86a03c, 0xf0b13c, 0xd8452e].entries()) b.ball(x + (i % 2 ? 0.08 : -0.08), 1.14, z + (i > 1 ? 0.09 : -0.09), 0.09, 0.075, 0.09, g, 5, 2) } }, // on the hip
  loaves: { pose: { L: [0.12, 0.1, -1.35] }, swing: { L: 0.12 }, body(b, q) { const x = q.arm + 0.12, z = 0.26; b.tube([[0.9, 0.16, 0.18, z, x], [1.06, 0.21, 0.25, z, x]], 8, (k, i) => (i % 2 ? STRAW : STRAW2), { shut: true }); for (const [u, v] of [[-0.06, -0.1], [0.07, 0.02], [-0.04, 0.12]]) b.ball(x + u, 1.09, z + v, 0.115, 0.07, 0.115, 0xb9783a, 6, 2) } },
  jarHead: { pose: { R: [-2.75, 0.28, -0.5] }, swing: { R: 0.05 }, head(b) { b.tube([[2.18, 0.2, 0.2], [2.26, 0.21, 0.21], [2.33, 0.14, 0.14]], 7, c('trim')); b.tube([[2.31, 0.1, 0.1], [2.42, 0.2, 0.2], [2.6, 0.235, 0.235], [2.74, 0.12, 0.12], [2.84, 0.09, 0.09], [2.9, 0.13, 0.13]], 9, (k, i) => (k === 1 ? 0xb8552f : CLAY)) } }, // water jar on the head, one hand up to it
  trayHead: { pose: { L: [-2.75, 0.28, -0.5] }, swing: { L: 0.05 }, head(b) { b.tube([[2.18, 0.2, 0.2], [2.25, 0.22, 0.22], [2.3, 0.16, 0.16]], 7, 0xb63f2c); b.tube([[2.3, 0.42, 0.36], [2.35, 0.46, 0.4]], 10, 0x8a4a30, { shut: true }); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; b.ball(sin(a) * 0.27, 2.4, cos(a) * 0.22, 0.12, 0.075, 0.12, i % 2 ? 0xb9783a : 0xcf9250, 5, 2) } } },
  sack: { pose: { R: [-2.1, 0.12, -1.25] }, swing: { R: 0.06 }, body(b, q) { b.limb([[-q.sh - 0.1, 1.6, 0.34, 0.1], [-q.sh - 0.08, 1.7, 0.1, 0.21], [-q.sh - 0.02, 1.66, -0.28, 0.23], [-q.sh + 0.06, 1.5, -0.56, 0.12]], 7, (k, i) => (i % 2 ? 0xdcc592 : 0xc7ab77), 0.85) } }, // over the shoulder
  jarShoulder: { pose: { L: [-2.3, 0.1, -1.0] }, swing: { L: 0.06 }, body(b, q) { const x = q.sh + 0.17; b.limb([[x, 1.62, 0.36, 0.05], [x, 1.63, 0.26, 0.15], [x, 1.64, 0.02, 0.19], [x, 1.62, -0.2, 0.09], [x, 1.61, -0.36, 0.055], [x, 1.61, -0.42, 0.08]], 8, (k) => (k === 2 ? 0xb8552f : CLAY)) } },
  bundle: { pose: { L: [-0.45, 0.06, -1.25], R: [-0.45, 0.06, -1.25] }, swing: { L: 0.08, R: 0.08 }, body(b, q) { const z = q.chest * 0.73 + (q.bust || 0) + (q.belly || 0) + 0.2; for (const [i, k] of [0xb63f2c, 0xf1e2bd, 0x3f7f86].entries()) b.box(0, 0.985 + i * 0.095, z, 0.5 - i * 0.03, 0.09, 0.32, k, 0, i * 0.12 - 0.1) } }, // folded cloth on both arms
  staff: { pose: { R: [-0.42, 0.1, -0.75] }, swing: { R: 0.25 }, hand: { R(b) { const v = (d) => [0, -0.62 + d * 0.39, 0.03 + d * 0.92, 0.026]; b.limb([v(0.6), v(-0.94)], 5, 0x6f4326); b.ball(0, -0.62 + 0.6 * 0.39, 0.03 + 0.6 * 0.92, 0.04, 0.04, 0.04, 0x57331f, 5, 3) } }, upright: true },
  tablets: { pose: { L: [-0.15, 0.04, -1.4] }, swing: { L: 0.15 }, body(b, q) { b.box(q.arm - 0.07, 1.13, 0.3, 0.07, 0.28, 0.36, 0xb97138, 0.1, 0.15); b.box(q.arm - 0.04, 1.13, 0.3, 0.05, 0.22, 0.3, 0x3d2722, 0.1, 0.15) } },
  scroll: { pose: { L: [-0.2, 0.04, -1.3] }, swing: { L: 0.2 }, hand: { L(b) { b.limb([[-0.16, -0.62, 0.07, 0.05], [0.16, -0.62, 0.07, 0.05]], 6, 0xf6e3b4); for (const s of SIDES) b.ball(s * 0.18, -0.62, 0.07, 0.03, 0.03, 0.03, 0x8a3a24, 4, 2) } } },
  bucket: { pose: { R: [0.02, 0.1, -0.1] }, swing: { R: 0.3 }, hand: { R(b) { b.tube([[-1.02, 0.11, 0.11], [-0.8, 0.15, 0.15]], 8, (k, i) => (i % 2 ? 0x8a5a36 : 0x744628), { shut: true }); b.limb([[-0.14, -0.81, 0, 0.012], [0, -0.64, 0, 0.012], [0.14, -0.81, 0, 0.012]], 3, 0x4a4540) } } },
  goose: { pose: { L: [0.05, 0.12, -1.3] }, swing: { L: 0.1 }, body(b, q) { const x = q.arm + 0.06; b.limb([[x, 1.12, -0.12, 0.04], [x, 1.13, 0.05, 0.14], [x, 1.15, 0.28, 0.12], [x, 1.33, 0.42, 0.045], [x, 1.48, 0.42, 0.04]], 7, (k, i) => (i % 3 ? 0xf6f0e0 : 0xddd4c0)); b.ball(x, 1.5, 0.45, 0.055, 0.05, 0.07, 0xf6f0e0, 5, 3); b.limb([[x, 1.495, 0.5, 0.03], [x, 1.485, 0.6, 0.012]], 4, 0xe08a2c) } },
  hoop: { pose: { R: [-0.3, 0.12, -0.5] }, swing: { R: 0.2 }, hand: { R(b) { for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9, d = ((i + 1) * TAU) / 9; b.limb([[0, -0.75 + cos(a) * 0.34, 0.2 + sin(a) * 0.34, 0.02], [0, -0.75 + cos(d) * 0.34, 0.2 + sin(d) * 0.34, 0.02]], 3, 0x9a6236) } } } },
}

// ---- One person.
//   build, face, hair, beard, cover: names from above (a face or build may be an object of its own)
//   wear: 'tunic' | 'exomis' (one shoulder bare) | 'gown' (to the feet)   over: 'toga' | 'mantle' | 'cloak' | 'cape' | 'shawl' | none   apron
//   hem, sleeve ('none' | 'short' | 'elbow' | 'long'), belt (colour or null), border (a woven edge), stripes (colour), carry, size, headSize, stubble, bare (feet), extra(b, form)
//   paint: { cloth, skin, hair, trim }   looks: more of them, for a crowd
export function make(o) {
  const q = { ...(BUILDS[o.build] || o.build || BUILDS.plain) }, f = FACES[o.face] || o.face, s0 = SKULLS[f.skull], long = o.wear === 'gown', gown = long || o.hem < 0.3
  const hem = o.hem ?? (long ? 0.15 : 0.5), flare = o.flare ?? (long ? 0.05 : 0.035), form = formOf(q, hem, flare), stoop = q.stoop || 0, size = o.headSize || 1
  const cloth = two('cloth', 1, o.fold ?? 0.86), sleeve = o.sleeve || (long ? 'elbow' : 'short'), exomis = o.wear === 'exomis', t = q.thick, cape = o.over === 'cape'
  const lift = (a) => (gown ? 0.11 * max(0, cos(a)) : 0)
  const over = {
    // The narrow toga of the time: wrapped close, right arm in the fold or free, the end over the left shoulder.
    toga(b) {
      const high = (a) => 1.14 + 0.36 * max(-0.42, sin(a + 0.1)), low = (a) => 0.3 + 0.1 * sin(a * 1 + 0.4)
      b.wrap(form, low, high, (a, k) => 0.088 - 0.02 * k, (k, i) => c('trim', i % 2 ? 1 : 0.9), { n: 12, bands: 4, swell: (i, k) => (i % 2 ? 0.022 : 0) * (1 - k * 0.6) })
      b.wrap(form, (a) => high(a) - 0.1, (a) => high(a) + 0.015, 0.104, (k, i) => c('trim', i % 2 ? 1.04 : 0.95), { n: 12 })
      if (o.across) b.wrap(form, (a) => high(a) - 0.11, (a) => high(a) - 0.02, 0.114, o.across, { n: 12 }) // (the border shows along the fold too)
      if (o.edge) b.wrap(form, low, (a) => low(a) + 0.07, 0.1, o.edge, { n: 14 })
      b.wrap(form, () => 0.55, () => 1.45, (a, k) => 0.125 - 0.03 * k, (k, i) => c('trim', i % 2 ? 1.05 : 0.86), { n: 3, bands: 2, from: 0.5, to: 1.05, swell: (i) => (i % 2 ? 0.015 : 0) }) // the end hanging before
    },
    mantle(b) {
      const high = (a) => 1.16 + 0.335 * max(-0.35, sin(a + 0.12)), low = (a) => (o.drop ?? 0.64) + 0.2 * sin(a) - 0.16 * max(0, -cos(a))
      b.wrap(form, low, high, (a, k) => 0.07 + 0.032 * sin(k * PI), (k, i) => c('trim', i % 2 ? 1 : 0.87), { n: 12, bands: 4, swell: (i, k) => (i % 2 ? 0.02 : 0) * (1 - k * 0.6) })
      b.wrap(form, (a) => high(a) - 0.075, (a) => high(a) + 0.012, 0.096, c('trim', 1.1), { n: 12 })
    },
    // The hooded travelling cloak, all round and over the head to put on.
    cloak(b) {
      const w = q.sh / 0.41, out = (y, x, d, z) => { const g = girth(form, y); return [y, max(x * w, g[0] + 0.08), max(d, g[1] + 0.08), max(z, g[2])] }
      b.tube([out(0.62, 0.64, 0.52, 0.02), out(0.95, 0.6, 0.47, 0.02), out(1.3, 0.55, 0.39, 0.015 + stoop * 0.4), [1.45, 0.38 * (q.sh / 0.41), 0.29, 0.01 + stoop * 0.6], [1.56, 0.17, 0.18, 0.02 + stoop]], 13, (k, i) => c('trim', i % 2 ? 1 : 0.87), { swell: (a, k, i) => 1 + (k < 2 ? (i % 2 ? 0.03 : -0.03) : 0), up: (a, k) => (k ? 0 : -0.05 * cos(a) + 0.04 * abs(sin(a))) })
      if (o.cover !== 'hood') b.ball(0, 1.42, -0.3 + stoop * 0.5, 0.2, 0.15, 0.11, c('trim', 0.8), 7, 3)
    },
    // A square cloak pinned on the right shoulder.
    cape(b) {
      b.wrap(form, (a) => 0.52 + 0.05 * cos(a * 3), () => 1.46, (a, k) => 0.1 - 0.022 * k, (k, i) => c('trim', i % 2 ? 1 : 0.86), { n: 11, bands: 4, from: 0.35, to: PI * 1.45, swell: (i, k) => (i % 2 ? 0.03 : -0.01) * (1 - k) })
      b.wrap(form, (a) => 1.26 + 0.04 * a, () => 1.5, 0.088, (k, i) => c('trim', i % 2 ? 1.05 : 0.93), { n: 6, bands: 2, from: -1.3, to: 0.6 }); b.ball(-q.sh * 0.68, 1.42, 0.24, 0.06, 0.06, 0.04, GOLD, 6, 3)
    },
    shawl(b) {
      b.wrap(form, (a) => 1.2 - 0.13 * cos(a) ** 2, () => 1.5, (a, k) => 0.066 - 0.004 * k, (k, i) => c('trim', (i + k) % 2 ? 1 : 0.88), { n: 12, bands: 3 }); b.ball(0.04, 1.23, on(form, 0, 1.23, 0.06), 0.075, 0.07, 0.05, c('trim', 0.84), 6, 3)
      for (const s of [0, 1]) b.quad([0.02 + s * 0.05, 1.22, on(form, 0, 1.2, 0.08)], [0.14 + s * 0.06, 1.0, on(form, 0.1, 1.0, 0.07)], [0.05 + s * 0.06, 0.97, on(form, 0.1, 0.97, 0.08)], [-0.03 + s * 0.05, 1.2, on(form, 0, 1.2, 0.08)], c('trim', 0.95))
    },
  }
  const bent = o.carry && CARRY[o.carry]
  return {
    scale: o.size ?? 0.92, arm: q.arm, leg: q.leg, shoulder: 1.38, lean: exomis ? 0.09 : 0.14, step: gown ? 0.62 : undefined, paint: o.paint, looks: o.looks, carry: bent, name: o.name,
    body(b) {
      if (exomis) {
        b.tube(form.slice(3), 10, SK()); b.ball(-0.15, 1.29, on(form, 0.15, 1.29, -0.06), 0.14, 0.09, 0.085, SK(1.07), 6, 2)
        b.wrap(form, () => hem, () => 0.95, 0.02, cloth, { n: 13, bands: 1, swell: (i, k) => (i % 2 ? 0.024 : -0.012) * (1 - k) })
        b.wrap(form, () => 0.95, (a) => 1.2 + 0.3 * sin(a - 0.12), (a, k) => 0.045 - 0.012 * k, cloth, { n: 13, bands: 2, swell: (i) => (i % 2 ? 0.012 : 0) })
      } else {
        b.tube(form, 12, (k, i) => c('cloth', k < 4 && i % 2 ? (o.fold ?? 0.86) : 1), { swell: (a, k, i) => (k < 3 ? 1 + (i % 2 ? 0.03 : -0.03) : 1), up: (a, k) => (k ? 0 : lift(a)) })
      }
      if (o.border) b.wrap(form, (a) => hem - 0.003 + lift(a), (a) => hem + (long ? 0.075 : 0.05) + lift(a), exomis ? 0.045 : 0.02, o.border === true ? c('trim') : o.border, { n: 12, swell: (i) => (i % 2 ? 0.012 : -0.01) })
      if (o.stripes) for (const s of SIDES) b.wrap(form, () => hem + 0.01, () => 1.47, 0.02, o.stripes, { n: 1, bands: 5, from: s * 0.42 - (o.broad ? 0.17 : 0.075), to: s * 0.42 + (o.broad ? 0.17 : 0.075) })
      if (o.belt !== null) { const y = o.girdle ?? (long ? 1.13 : 0.965); b.wrap(form, () => y - 0.032, () => y + 0.032, exomis ? 0.06 : 0.022, o.belt || LEATHER, { n: 11 }) }
      if (o.apron) { b.wrap(form, () => hem + 0.04, () => 1.0, 0.062, (k, i) => (typeof o.apron === 'number' ? o.apron : c('trim', i % 2 ? 1 : 0.93)), { n: 6, from: -1.05, to: 1.05 }); if (o.bib) b.wrap(form, () => 1.0, () => 1.36, 0.035, typeof o.apron === 'number' ? o.apron : c('trim', 0.97), { n: 3, from: -0.6, to: 0.6 }); b.wrap(form, () => 0.95, () => 1.0, 0.074, LEATHER, { n: 11 }) }
      const nz = stoop * 0.9
      b.tube([[1.4, 0.135 * min(1.15, t + 0.1), 0.135, 0.02 + nz], [1.66, 0.115 * min(1.15, t + 0.1), 0.12, 0.03 + nz * 1.15]], 7, SK(0.9))
      if (o.over && !(o.over === 'mantle' && o.cover === 'veil')) over[o.over](b); else if (o.over) over.mantle(b)
      o.extra?.(b, form, { on, c })
    },
    head(b) {
      const dz = stoop * 1.15, dy = stoop * -0.25
      b.put((p) => [p[0] * size, 1.5 + (p[1] - 1.5) * size + dy, p[2] * size + dz])
      face(b, f, o); if (o.hair !== 'none' && !(o.cover === 'hood')) HAIR[o.hair](b, s0); if (o.beard) BEARD[o.beard](b, s0); if (o.cover) COVER[o.cover](b, s0, stoop)
      if (o.rings) for (const s of SIDES) b.ball(s * (girth(s0, 1.7)[0] + 0.02), 1.665, 0.02, 0.028, 0.04, 0.028, GOLD, 4, 2)
      o.face2?.(b, s0, { on, c }); b.put(null)
    },
    crown(b) { const dz = stoop * 1.15; b.put((p) => [p[0] * size, 1.5 + (p[1] - 1.5) * size, p[2] * size + dz]); bent?.head?.(b); b.put(null) },
    load(b) { bent?.body?.(b, q) },
    upper(b, s) {
      const bare = sleeve === 'none' || (exomis && s < 0), slot = (o.over === 'toga' || o.over === 'mantle' || cape) && s > 0 ? 'trim' : 'cloth', w = t * (bare ? 1 : 1.12), end = { short: -0.2, elbow: -0.29, long: -0.33 }[slot === 'trim' ? 'elbow' : sleeve]
      if (bare) b.ball(0, -0.015, 0, 0.135 * t, 0.14, 0.145 * t, SK(1.04), 7, 3)
      else b.tube([[end, 0.16 * w, 0.165 * w], [end / 2, 0.15 * w, 0.158 * w], [0.05, 0.13 * w, 0.14 * w], [0.115, 0.045, 0.05], [0.122, 0, 0]], 8, (k, i) => c(slot, i % 2 ? 1 : 0.88))
      b.tube([[-0.36, 0.08 * t, 0.087 * t], [-0.2, 0.108 * t, 0.115 * t], ...(bare ? [[-0.05, 0.112 * t, 0.12 * t]] : [])], 7, SK())
    },
    fore(b, s) {
      if (sleeve === 'long') b.tube([[-0.53, 0.098 * t, 0.104 * t], [-0.32, 0.12 * t, 0.125 * t]], 7, (k, i) => c('cloth', i % 2 ? 1 : 0.88))
      b.tube([[-0.57, 0.062 * t, 0.066 * t], [-0.42, 0.09 * t, 0.096 * t], [-0.33, 0.082 * t, 0.088 * t]], 7, SK()); b.ball(0, -0.625, 0.01, 0.078 * (t + 0.08), 0.105, 0.095 * (t + 0.08), SK(1.03), 6, 3)
      if (o.wrist && s < 0) b.tube([[-0.56, 0.085 * t, 0.09 * t], [-0.5, 0.09 * t, 0.095 * t]], 7, o.wrist)
    },
    thigh(b) { if (hem > 0.35) b.tube([[-0.32, 0.098 * t, 0.105 * t], [0, 0.128 * t, 0.13 * t]], 7, SK()) },
    shin(b) {
      b.tube([[-0.55, 0.066 * t, 0.072 * t], [-0.42, 0.103 * t, 0.113 * t, -0.015], [-0.3, 0.09 * t, 0.098 * t]], 7, o.legs ? (k, i) => (i % 2 ? o.legs : tint(o.legs, 0.85)) : SK())
      foot(b, o.bare, (gown ? 0.2 : 0.235) * (0.75 + t * 0.25), 0.39)
    },
  }
}
