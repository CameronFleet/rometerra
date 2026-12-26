// Lucius, in the way the others are drawn (folk-*.js): his face, his hair, the folds of his tunic and cloak, his hands and sandals. Only the
// surfaces: his size, his joints and the size of his head are figure()'s in art.js, so that everything he can put on still sits where it did.
import { girth } from './folk-bench.js'
const { sin, cos, abs, max, min, PI } = Math
const SIDES = [-1, 1], EYE = 0x2c1a16, LIP = 0x8f3f2e
export const shade = (hex, k) => [16, 8, 0].reduce((n, s) => n | (min(255, Math.round(((hex >> s) & 255) * k)) << s), 0)
const SKULL = [[1.4, 0.13, 0.13, 0.05], [1.48, 0.225, 0.24, 0.05], [1.6, 0.345, 0.335, 0.03], [1.8, 0.408, 0.385, 0.005], [1.99, 0.4, 0.385, -0.01], [2.14, 0.3, 0.3, -0.02], [2.24, 0, 0, -0.02]]
export function head(b, skin, hair, { ears = true, locks = true, under = false, close = false } = {}) {
  const LIT = shade(skin, 1.05), DIM = shade(skin, 0.93)
  b.tube(SKULL, 11, (k) => (k < 2 ? DIM : skin), { turn: PI / 11 })
  for (const s of SIDES) {
    if (ears) b.ball(s * 0.405, 1.795, 0, 0.05, 0.095, 0.07, DIM, 5, 3)
    b.box(s * 0.15, 1.835, 0.378, 0.066, 0.1, 0.036, EYE, 0, s * 0.2)
    b.limb([[s * 0.062, 1.925, 0.392, 0.02], [s * 0.155, 1.95, 0.382, 0.024], [s * 0.25, 1.922, 0.325, 0.013]], 4, hair, 1.1) // his brows
    b.box(s * 0.04, 1.618, 0.361, 0.082, 0.028, 0.026, LIP, s * 0.2, s * 0.14) // a mouth that turns up a little
  }
  b.limb([[0, 1.9, 0.375, 0.026], [0, 1.795, 0.415, 0.038], [0, 1.735, 0.418, 0.05]], 5, LIT)
  b.ball(0, 1.525, 0.285, 0.1, 0.055, 0.055, LIT, 6, 3) // chin
  if (under) b.tube([[1.58, 0.33, 0.27, -0.08], [1.74, 0.417, 0.37, -0.045], [1.98, 0.425, 0.41, -0.015]], 11, (k, i) => (i % 2 ? hair : shade(hair, 0.82)), { from: 1.02, to: 2 * PI - 1.02, up: (a, k) => (k ? 0 : 0.03 * sin(a * 7)) }) // what shows of his hair below a hat
  if (close) b.tube([[1.7, 0.4, 0.37, -0.02], [1.99, 0.41, 0.394, -0.012], [2.14, 0.312, 0.312, -0.02], [2.252, 0, 0, -0.02]], 11, (k, i) => (i % 2 ? hair : shade(hair, 0.82)), { up: (a, k) => [0.33, 0.045, 0, 0][k] * max(0, cos(a)) ** 0.5 }) // flat to his head: it goes under any helmet
  if (!locks) return
  // Thick dark hair that no comb has seen today: a cap of it, and locks that fall every way.
  const DEEP = shade(hair, 0.82), GLOSS = shade(hair, 1.28)
  b.tube([[1.56, 0.33, 0.25, -0.09], [1.74, 0.425, 0.36, -0.05], [1.96, 0.44, 0.42, -0.02], [2.16, 0.36, 0.37, -0.02], [2.31, 0.17, 0.18, -0.03], [2.35, 0, 0, -0.03]], 12, (k, i) => (i % 2 ? hair : DEEP), { up: (a, k) => [0.52, 0.42, 0.09, 0, 0, 0][k] * max(0, cos(a)) ** 0.55, swell: (a, k, i) => 1 + (i % 2 ? 0.03 : -0.02) })
  // [how far round (0 ahead, + to his left), height, how long, which way it falls, how wide]
  const lock = (g, y, l, way, w, col, out = 0.036) => {
    const at = (a, h, o) => { const [rx, rz, z] = girth([[1.56, 0.33, 0.3, -0.07], [1.9, 0.425, 0.415, -0.02], [2.1, 0.4, 0.4, -0.02], [2.3, 0.2, 0.2, -0.03]], h); return [sin(a) * (rx + o), h, z + cos(a) * (rz + o)] }
    const side = abs(sin(g)), p = at(g, y, 0.005), q = at(g + way * 0.5, y - l * 0.45, out + 0.012 - side * 0.03), r = at(g + way, y - l, out * 0.75 - side * 0.045)
    b.limb([[...p, w * 0.8], [...q, w], [...r, w * 0.22]], 5, (k, i) => (i % 2 ? col : shade(col, 0.88)), 0.72)
  }
  for (const [g, y, l, way, w, c] of [
    [-0.62, 2.2, 0.27, -0.2, 0.1, 0], [-0.28, 2.24, 0.27, 0.16, 0.11, 1], [0.06, 2.25, 0.26, -0.18, 0.105, 0], [0.36, 2.24, 0.3, 0.12, 0.11, 0], [0.7, 2.19, 0.27, 0.22, 0.1, 1], // over his brow
    [-1.05, 2.14, 0.36, -0.1, 0.1, 1], [1.1, 2.14, 0.36, 0.14, 0.1, 0], [-1.42, 2.03, 0.36, 0.1, 0.09, 0], [1.46, 2.03, 0.36, -0.08, 0.09, 0], // at the temples and before his ears
    [-1.85, 2.08, 0.4, -0.2, 0.105, 0], [1.88, 2.1, 0.42, 0.18, 0.105, 1], [-2.3, 1.98, 0.4, 0.16, 0.105, 1], [2.32, 1.98, 0.4, -0.18, 0.105, 0], [-2.78, 1.92, 0.4, -0.12, 0.105, 0], [2.8, 1.92, 0.4, 0.14, 0.105, 0], [PI, 2.08, 0.42, 0.1, 0.11, 1],
  ]) lock(g, y, l, way, w, c ? GLOSS : hair)
  for (const [x, z, nx, nz, c, t] of [[-0.2, 0.12, -0.7, 0.5, 0, 0.2], [0.2, 0.1, 0.8, 0.3, 1, 1], [0.02, -0.02, 0.15, -0.4, 0, 2], [-0.17, -0.2, -0.6, -0.7, 1, 0.6], [0.2, -0.2, 0.6, -0.6, 0, 1.4], [0, 0.22, -0.2, 0.9, 1, 0]]) b.tuft(x, 2.25, z - 0.02, nx, 1, nz, 0.115, 0.085, c ? GLOSS : hair, t)
}

const FORM = [[0.53, 0.405, 0.4], [0.76, 0.365, 0.355], [0.95, 0.335, 0.325], [1.12, 0.338, 0.328], [1.28, 0.395, 0.36, 0.01], [1.4, 0.42, 0.33, 0.01], [1.48, 0.3, 0.24, 0.01], [1.53, 0.17, 0.17, 0.01]]
// The tunic, in folds below the belt; trim: a woven edge at the hem.
export function tunic(b, cloth, trim) {
  const FOLD = shade(cloth, 0.86)
  b.tube(FORM, 14, (k, i) => (k < 3 && i % 2 ? FOLD : k === 3 && i % 3 === 1 ? shade(cloth, 0.93) : cloth), { swell: (a, k, i) => (k < 3 ? 1 + (i % 2 ? 0.035 : -0.03) * (1 - k * 0.3) : 1) })
  if (trim !== undefined) b.wrap(FORM, () => 0.545, () => 0.605, 0.012, (k, i) => (i % 2 ? shade(trim, 0.88) : trim), { n: 14, swell: (i) => (i % 2 ? 0.013 : -0.012) })
}
// The cloak where it lies round his neck and across his chest, and the brooch that holds it on his right shoulder.
export function collar(b, wool, pin, folds = true) {
  const D = shade(wool, 0.84), L = shade(wool, 1.12)
  b.wrap(FORM, (a) => 1.335 - 0.03 * cos(a), () => 1.5, (a, k) => 0.07 - 0.02 * k, (k, i) => ((i + k) % 2 ? wool : D), { n: 14, bands: 2, swell: (i) => (i % 2 ? 0.014 : 0) }) // round his neck
  // three folds that hang from the brooch across his chest, up to the other shoulder
  const hang = (a, deep) => 1.385 - deep * max(0, 1 - ((a - 0.36) / 0.98) ** 2)
  if (folds) for (const [deep, w, off, col] of [[0.27, 0.1, 0.055, D], [0.185, 0.1, 0.085, wool], [0.095, 0.1, 0.11, L]]) b.wrap(FORM, (a) => hang(a, deep), (a) => hang(a, deep) + w * (0.55 + 0.45 * max(0, 1 - ((a - 0.36) / 0.98) ** 2)), (a) => 0.05 + (off - 0.05) * max(0, 1 - ((a - 0.36) / 0.98) ** 2) ** 0.5, col, { n: 7, from: -0.62, to: 1.34 })
  if (pin !== undefined) { b.ball(-0.245, 1.395, 0.39, 0.092, 0.092, 0.045, pin, 7, 4); b.ball(-0.245, 1.395, 0.428, 0.045, 0.045, 0.025, shade(pin, 1.2), 6, 3) }
}
// The cloak down his back, hung from (0, 1.48, -0.41): one sheet in pleats, an edge woven along its foot. h: how long.
export function cape(b, wool, edge, h, { stripe, border } = {}) {
  const N = 14, D = shade(wool, 0.82), top = 0.045, half = (y) => 0.33 + 0.1 * min(1, (top - y) / 0.35) + 0.02 * ((top - y) / h)
  const at = (i, y, o) => { const u = (i / N) * 2 - 1, t = (top - y) / h, pleat = (i % 2 ? -1 : 1) * (0.012 + 0.022 * t); return [u * half(y), y + (y < -h + 0.1 ? 0.025 * abs(u) : 0), 0.105 * u * u - 0.03 * t * (1 - t) * 2 + pleat + o] }
  const ys = [top, -h * 0.34, -h * 0.72, 0.07 - h, 0.014 - h]
  for (const s of [1, -1]) for (let k = 0; k + 1 < ys.length; k++) for (let i = 0; i < N; i++) {
    const o = s * 0.018, q = [at(i, ys[k], o), at(i, ys[k + 1], o), at(i + 1, ys[k + 1], o), at(i + 1, ys[k], o)]
    b.quad(...(s > 0 ? q : q.reverse()), k === 3 ? (i % 2 ? edge : shade(edge, 0.86)) : border !== undefined && (i === 0 || i === N - 1) ? border : stripe !== undefined && i % 4 === 2 ? stripe : i % 2 ? wool : D)
  }
  for (const i of [0, N]) for (let k = 0; k + 1 < ys.length; k++) { const q = [at(i, ys[k], 0.018), at(i, ys[k + 1], 0.018), at(i, ys[k + 1], -0.018), at(i, ys[k], -0.018)]; b.quad(...(i ? q : q.reverse()), border ?? D) } // its sides
}
// An arm hung from the shoulder: a sleeve and the upper arm, down to the elbow at -0.345.
export function upper(b, skin, cloth, bare) {
  if (!bare) b.tube([[-0.21, 0.172, 0.182], [-0.08, 0.172, 0.186], [0.04, 0.13, 0.15], [0.085, 0, 0]], 9, (k, i) => (k === 0 && i % 2 ? shade(cloth, 0.86) : cloth), { swell: (a, k, i) => (k ? 1 : 1 + (i % 2 ? 0.05 : -0.03)) })
  else b.ball(0, -0.05, 0, 0.165, 0.17, 0.175, skin, 8, 4)
  b.tube([[-0.37, 0.108, 0.115], [-0.24, 0.132, 0.14], [-0.1, 0.128, 0.138]], 8, skin)
}
// From the elbow: y is where it is. The leather on his wrist is laced; the hand has a thumb to it.
export function fore(b, y, s, skin, leather, { fist } = {}) {
  b.tube([[y - 0.255, 0.085, 0.09], [y - 0.1, 0.122, 0.128], [y + 0.02, 0.112, 0.118]], 8, skin)
  if (leather !== undefined) {
    b.tube([[y - 0.245, 0.116, 0.121], [y - 0.225, 0.128, 0.133], [y - 0.115, 0.146, 0.151], [y - 0.095, 0.134, 0.139]], 8, (k, i) => (k === 1 ? (i % 2 ? leather : shade(leather, 0.88)) : shade(leather, 1.3)))
  }
  b.tube([[y - 0.415, 0.085, 0.105, 0.012], [y - 0.36, 0.118, 0.132, 0.01], [y - 0.28, 0.112, 0.122, 0.005], [y - 0.24, 0.085, 0.09]], 8, fist === undefined ? skin : (k, i) => ((i + k) % 2 ? fist : shade(fist, 0.88)), { shut: true }) // (fist: what it is bound with)
  b.limb([[-s * 0.06, y - 0.265, 0.085, 0.036], [-s * 0.092, y - 0.325, 0.125, 0.036], [-s * 0.07, y - 0.375, 0.13, 0.026]], 5, fist ?? shade(skin, 1.06))
}
// Shin and foot below the knee at k: a sandal with straps, on the sole he always stood on.
export function shin(b, k, skin, sole, strap) {
  b.tube([[k - 0.235, 0.083, 0.092, -0.005], [k - 0.12, 0.122, 0.136, -0.018], [k + 0.005, 0.114, 0.12]], 8, skin)
  const y = k - 0.315, foot = (dy, w, l, c, r, heel = -0.13) => { // a rounded slab, heel at -0.13
    const pts = [[-0.7, heel], [0.7, heel], [1, -0.06], [1, 0.14], [0.72, l], [-0.72, l], [-1, 0.14], [-1, -0.06]].map(([x, z]) => [x * w, z])
    pts.forEach(([x, z], i) => { const [X, Z] = pts[(i + 1) % 8]; b.quad([x, y + dy[0], z], [X, y + dy[0], Z], [X * r[0], y + dy[1], Z * r[1]], [x * r[0], y + dy[1], z * r[1]], c); if (i > 0 && i < 7) b.tri([pts[0][0] * r[0], y + dy[1], pts[0][1] * r[1]], [x * r[0], y + dy[1], z * r[1]], [X * r[0], y + dy[1], Z * r[1]], c) })
  }
  foot([-0.032, 0.03], 0.138, 0.2685, sole, [1, 1], -0.1465)
  b.quad([-0.138, y - 0.031, -0.06], [0.138, y - 0.031, -0.06], [0.138, y - 0.031, 0.14], [-0.138, y - 0.031, 0.14], sole)
  b.quad([-0.138, y - 0.031, 0.14], [0.138, y - 0.031, 0.14], [0.099, y - 0.031, 0.2685], [-0.099, y - 0.031, 0.2685], sole); b.quad([-0.097, y - 0.031, -0.1465], [0.097, y - 0.031, -0.1465], [0.138, y - 0.031, -0.06], [-0.138, y - 0.031, -0.06], sole) // its underside
  foot([0.03, 0.115], 0.118, 0.245, skin, [0.82, 0.72])
  for (const x of [-0.055, 0, 0.055]) b.box(x, y + 0.045, 0.225, 0.045, 0.045, 0.06, shade(skin, 1.06)) // toes
  for (const [z, h] of [[0.055, 0.13], [0.155, 0.105]]) b.limb([[-0.128, y + 0.01, z, 0.024], [-0.112, y + h * 0.72, z, 0.024], [-0.05, y + h, z, 0.024], [0.05, y + h, z, 0.024], [0.112, y + h * 0.72, z, 0.024], [0.128, y + 0.01, z, 0.024]], 4, strap)
  b.tube([[k - 0.225, 0.102, 0.11, -0.005], [k - 0.185, 0.108, 0.117, -0.008]], 8, strap) // round the ankle
}
