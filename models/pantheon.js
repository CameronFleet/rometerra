// The Pantheon as finished about AD 125: porch, block, drum and dome (`outside`), and the round room (`within`), which fit each other at the doorway.
// All measures come from D in gallery/plan/pantheon.js: columns, coffers and recesses are counted there and spaced from there.
import { atticBase, corinthian, gable, brazier, hanging, lionHead, garland } from '../kit/kit.js'
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import { D, porch, lineOf } from '../gallery/plan/pantheon.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, asin, hypot } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
const F = D.floor, R = D.room, W = D.wall, Z0 = D.z0, E = tau / D.sides
const marble = [1.16, 1.12, 0.88], pale = [1.08, 1.0, 0.76], trim = [0.98, 0.87, 0.64], brick = 0xd08d66, flat = 0xb87350, stucco = [1.1, 1.0, 0.74]
const grey = 0xb3afa9, pink = 0xe0a78e, giallo = 0xe6ab4c, honey = 0xd8953c, ivory = 0xf2e3cd, violet = 0xe7d8d2, vein = 0xb79aa6, porph = 0x8a2f3b, green = 0x3d6b56, gilt = [1.12, 0.62, 0.13], bronze = 0x94602c, night = 0x2c4a63
// Wall maps, (u along to the right, v up, h towards who looks): the drum from outside, and the room's walls from inside. u is an angle, 0 at the porch.
const OUT = (r) => (u, v, h) => [(r + h) * sin(u), v, (r + h) * cos(u)]
const IN = (r) => (u, v, h) => [-(r - h) * sin(u), v, (r - h) * cos(u)]
const at = (b, a, r, y, fn, turn = 0) => b.at(r * sin(a), y, r * cos(a), fn, a + turn)
// A wall over any map, cut into cells about du by dv, with holes [u0, u1, v0, v1] left out. color may depend on the row.
function skin(b, map, u0, u1, v0, v1, color, { holes = [], du = 0.12, dv = 2.4, vary = 0.03, foot = 1 } = {}) {
  const cut = (a, z, list, step) => { const s = [...new Set([a, z, ...list.filter((q) => q > a && q < z)].map((q) => +q.toFixed(5)))].sort((p, q) => p - q), out = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.max(1, Math.round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) out.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n) } return out }
  const us = cut(u0, u1, holes.flatMap((q) => [q[0], q[1]]), du), vs = cut(v0, v1, holes.flatMap((q) => [q[2], q[3]]), dv)
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) {
    const m = (us[i] + us[i + 1]) / 2, n = (vs[j] + vs[j + 1]) / 2
    if (holes.some((q) => m > q[0] && m < q[1] && n > q[2] && n < q[3])) continue
    b.quad(map(us[i], vs[j], 0), map(us[i + 1], vs[j], 0), map(us[i + 1], vs[j + 1], 0), map(us[i], vs[j + 1], 0), b.jit(typeof color === 'function' ? color(j, i) : color, vary), j ? 1 : foot, j ? 1 : foot)
  }
}
// The wall between a curve and a straight top, over an arch of radius r centred on u = 0 of a map in metres.
function over(b, map, r, spring, wide, top, color, n = 12) {
  for (let i = 0; i < n; i++) {
    const p = -wide + (2 * wide * i) / n, q = -wide + (2 * wide * (i + 1)) / n, y = (u) => (abs(u) >= r ? spring : spring + sqrt(r * r - u * u))
    b.quad(map(p, y(p), 0), map(q, y(q), 0), map(q, top, 0), map(p, top, 0), color)
  }
}
// A round arch's face: wedge stones standing h off the wall.
function arch(b, map, r, thick, spring, color, { n = 11, h = 0.1, other = color, whole = pi } = {}) {
  const P = (a, q, o) => map(-cos(a) * q, spring + sin(a) * q, o), s = (pi - whole) / 2
  for (let i = 0; i < n; i++) {
    const a = s + (whole * i) / n, c = s + (whole * (i + 1)) / n, col = i % 2 ? other : color
    b.quad(P(c, r, h), P(a, r, h), P(a, r + thick, h), P(c, r + thick, h), col)
    if (!b.level) continue
    b.quad(P(a, r + thick, 0), P(c, r + thick, 0), P(c, r + thick, h), P(a, r + thick, h), dim(col, 0.92))
    b.quad(P(a, r, h), P(c, r, h), P(c, r, 0), P(a, r, 0), dim(col, 0.7))
  }
}
const panel = (b, map, u0, u1, v0, v1, h, color) => b.quad(map(u0, v0, h), map(u1, v0, h), map(u1, v1, h), map(u0, v1, h), color)
// A flat marble panel in a frame; t in metres, k turns metres into the map's u.
function framed(b, map, u0, u1, v0, v1, edge, heart, { t = 0.16, k = 1, h = 0.05 } = {}) { panel(b, map, u0, u1, v0, v1, h, edge); panel(b, map, u0 + t * k, u1 - t * k, v0 + t, v1 - t, h + 0.03, heart) }
const round = (b, map, u, v, r, h, color, k = 1, n = 10) => { for (let i = 0; i < n; i++) b.tri(map(u, v, h), map(u + cos((i * tau) / n) * r * k, v + sin((i * tau) / n) * r, h), map(u + cos(((i + 1) * tau) / n) * r * k, v + sin(((i + 1) * tau) / n) * r, h), color) }
// Square Corinthian capital of a pilaster, w wide and h tall, facing +z, standing `out` off the wall.
function flatCap(b, w, h, out, color) {
  const y = (t) => h * t
  b.quad([-w * 0.47, 0, out], [w * 0.47, 0, out], [w * 0.52, y(0.84), out + 0.02], [-w * 0.52, y(0.84), out + 0.02], dim(color, 0.62))
  for (const e of [-1, 1]) b.quad([e * w * 0.5, 0, 0], [e * w * 0.5, 0, out], [e * w * 0.54, y(0.84), out], [e * w * 0.54, y(0.84), 0], dim(color, 0.7))
  if (b.level) for (const [n, lo, hi, f] of [[3, 0, 0.4, 0.09], [2, 0.12, 0.66, 0.05]]) for (let i = 0; i < n; i++) {
    const c = ((i + 0.5) / n - 0.5) * w * 0.96, q = (w / n) * 0.42
    b.quad([c - q, y(lo), out + f * 0.5], [c + q, y(lo), out + f * 0.5], [c + q * 0.8, y(hi), out + f + w * 0.07], [c - q * 0.8, y(hi), out + f + w * 0.07], color, 0.75, 0.75, 1, 1)
    b.quad([c - q * 0.8, y(hi), out + f + w * 0.07], [c + q * 0.8, y(hi), out + f + w * 0.07], [c + q * 0.4, y(hi - 0.1), out + f + w * 0.2], [c - q * 0.4, y(hi - 0.1), out + f + w * 0.2], color, 1.05, 1.05, 0.85, 0.85)
  }
  if (b.level) for (const e of [-1, 1]) b.box(e * w * 0.5, y(0.64), out + w * 0.05, w * 0.2, y(0.2), w * 0.24, color, 'flrd')
  b.box(0, y(0.86), out / 2 + w * 0.05, w * 1.24, y(0.14), out + w * 0.16, color, 'flrtd')
}
// A pilaster on a wall facing +z: base, shaft with sunk flutes, capital.
function pilaster(b, w, h, out, color, cap, { base = 0.4, capH = 1, flutes = 3, foot = marble } = {}) {
  b.box(0, 0, out / 2, w * 1.24, base * 0.45, out + w * 0.12, foot, 'flrt'); b.box(0, base * 0.45, out / 2, w * 1.12, base * 0.55, out + w * 0.06, foot, 'flrt')
  b.box(0, base, out / 2, w, h - base - capH, out, color, 'flr')
  if (b.fine) for (let i = 0; i < flutes; i++) { const c = ((i + 0.5) / flutes - 0.5) * w * 0.84, q = (w / flutes) * 0.2; b.quad([c - q, base + 0.2, out + 0.015], [c + q, base + 0.2, out + 0.015], [c + q, h - capH - 0.15, out + 0.015], [c - q, h - capH - 0.15, out + 0.015], dim(color, 0.66)) }
  b.at(0, h - capH, 0, () => flatCap(b, w, capH, out, cap))
}
// A free Corinthian column h tall, r at the foot.
function column(b, r, h, color, { base = 0.45, cap = 1.4, fluted = false, sides = 14, white = marble, simple = false } = {}) {
  const t = r * 0.86, H = h - base - cap
  if (b.fine) { atticBase(b, r, base, white, { n: simple ? 8 : 12, wide: 1.36 }); b.at(0, base, 0, () => (fluted ? b.shaft(r, t, H, 12, color, { rings: 0, deep: 0.12 }) : b.lathe([[r * 1.06, 0, 0.85], [r, 0.12], [r * 0.985, H * 0.35], [t, H - 0.12], [t * 1.07, H]], sides, b.jit(color, 0.05)))); b.at(0, h - cap, 0, () => corinthian(b, t, cap, white, white, { rich: !simple })) }
  else { const n = b.level ? 8 : 5; b.box(0, 0, 0, r * 2.6, base, r * 2.6, white, 'fblr'); b.lathe([[r, base], [t, h - cap]], n, color); b.lathe([[t, h - cap, 0.7], [t * 1.75, h - 0.1], [t * 1.85, h]], b.level ? 8 : 4, white, 0, tau, pi / 4) }
}
// A god, 1 tall, feet on y = 0, facing +z. what: the sign by which you know him; each has a body of its own.
const BODY = { mars: 'armour', mercury: 'tunic', venus: 'draped', sun: 'draped', jupiter: 'draped' }
function god(b, skinC, robe, cloak, what) {
  const g = gilt, kind = BODY[what] || 'robe', v = what === 'venus', hair = v ? gilt : dim(skinC, 0.6), arm = kind === 'robe' ? robe : skinC
  const folds = (profile, color, n, flat = 0.74) => { for (let i = 0; i < n; i++) b.at(0, 0, 0, () => b.lathe(profile, 1, i % 2 ? color : dim(color, 0.76), (i * tau) / n, ((i + 1) * tau) / n), 0, [1, 1, flat]) }
  if (kind === 'robe') folds([[0.17, 0, 0.6], [0.13, 0.3], [0.115, 0.52], [0.15, 0.7], [0.14, 0.79], [0.045, 0.845]], robe, 12)
  else if (kind === 'draped') { // bare above, cloth from the hips; Venus narrow at the waist, the men broad
    folds([[v ? 0.15 : 0.16, 0, 0.6], [0.115, 0.3], [v ? 0.135 : 0.125, 0.5], [v ? 0.1 : 0.12, 0.57]], v ? cloak : robe, 12); b.limb([-0.13, 0.55, 0.03], [0.13, 0.5, 0.05], 0.034, 0.045, v ? dim(cloak, 1.25) : cloak, 5)
    b.at(0, 0, 0, () => b.lathe(v ? [[0.105, 0.54], [0.082, 0.63], [0.118, 0.73], [0.112, 0.79], [0.04, 0.845]] : [[0.115, 0.54], [0.12, 0.62], [0.155, 0.74], [0.14, 0.8], [0.045, 0.85]], 8, skinC), 0, [1, 1, 0.68])
    if (v) for (const e of [-1, 1]) b.blob(e * 0.05, 0.725, 0.066, 0.042, 0.04, 0.035, skinC, 6)
  } else { // legs apart, a short skirt, armour or cloth above
    for (const e of [-1, 1]) { b.limb([e * 0.06, 0.48, 0], [e * 0.085, 0.27, e > 0 ? 0.05 : 0.01], 0.056, 0.042, skinC, 6, false); b.limb([e * 0.085, 0.27, e > 0 ? 0.05 : 0.01], [e * 0.095, 0.02, e > 0 ? 0.03 : -0.01], 0.042, 0.028, kind === 'armour' ? g : skinC, 6, false); b.box(e * 0.095, 0, (e > 0 ? 0.05 : 0.02), 0.06, 0.04, 0.13, skinC) }
    folds([[0.155, 0.34, 0.65], [0.125, 0.47], [0.11, 0.55]], kind === 'armour' ? cloak : robe, 12); b.limb([0.1, 0, -0.07], [0.07, 0.34, -0.03], 0.05, 0.04, dim(skinC, 0.8), 5) // the prop every marble leg needs
    b.at(0, 0, 0, () => b.lathe([[0.112, 0.53, 0.8], [0.12, 0.6], [0.155, 0.73], [0.14, 0.8], [0.045, 0.85]], 8, kind === 'armour' ? g : robe), 0, [1, 1, 0.72])
    if (kind === 'armour') for (const e of [-1, 1]) b.at(e * 0.055, 0.72, 0.098, () => b.relief([[0.045, -0.035], [0.045, 0.035], [-0.045, 0.035], [-0.045, -0.035]], 0.025, dim(g, 1.12), 0.6))
  }
  if (!v) { if (kind !== 'draped') b.limb([-0.12, kind === 'robe' ? 0.45 : 0.66, 0.08], [0.13, 0.81, 0.05], 0.05, 0.05, cloak, 5, false); b.limb([0.14, 0.79, -0.04], [0.17, 0.22, -0.08], 0.06, 0.075, cloak, 5, false) }
  b.limb([0, 0.82, 0], [0, 0.89, 0.005], v ? 0.03 : 0.036, 0.034, skinC, 5, false); b.blob(0, 0.94, 0.008, 0.053, 0.068, 0.06, skinC, 8)
  b.at(0, 0.965, -0.012, () => b.lathe([[0.062, -0.05, 0.7], [0.066, 0], [0.04, 0.045], [0, 0.052]], 7, hair)); b.box(0, 0.925, 0.064, 0.016, 0.03, 0.02, skinC, 'flr')
  if (v) { b.blob(0, 0.965, -0.075, 0.034, 0.034, 0.034, hair, 6); b.limb([-0.05, 0.93, -0.03], [-0.07, 0.79, 0.03], 0.018, 0.01, hair, 4) }
  b.limb([-0.14, 0.77, 0], [-0.24, 0.64, 0.06], v ? 0.034 : 0.045, 0.033, arm, 5, false); b.limb([-0.24, 0.64, 0.06], [-0.27, 0.72, 0.17], 0.032, 0.026, skinC, 5)
  b.limb([0.14, 0.77, 0], [0.23, 0.6, 0.03], v ? 0.034 : 0.045, 0.033, arm, 5, false)
  if (v) b.limb([0.23, 0.6, 0.03], [0.13, 0.5, 0.12], 0.03, 0.024, skinC, 5); else b.limb([0.23, 0.6, 0.03], [0.23, 0.6, 0.15], 0.034, 0.028, skinC, 5)
  const staff = (x, top, c = g) => b.limb([x, 0, 0.17], [x, top, 0.17], 0.013, 0.013, c, 4), beard = () => b.blob(0, 0.895, 0.04, 0.045, 0.055, 0.035, hair, 6)
  if (what === 'jupiter') { staff(0.24, 1.08); beard(); for (const s of [-1, 1]) b.limb([-0.27, 0.73, 0.19], [-0.27 + s * 0.05, 0.73 + s * 0.1, 0.19], 0.028, 0.004, g, 4); b.blob(0, 1.0, 0.01, 0.07, 0.016, 0.075, g, 8) }
  if (what === 'sun') for (let i = 0; i < 7; i++) { const a = ((i - 3) * pi) / 8; b.limb([sin(a) * 0.06, 0.97 + cos(a) * 0.05, 0], [sin(a) * 0.16, 0.97 + cos(a) * 0.15, 0], 0.012, 0.003, g, 4) }
  if (what === 'moon') { for (const s of [-1, 1]) b.limb([0, 1.01, 0.02], [s * 0.07, 1.08, 0.02], 0.016, 0.004, g, 4); staff(-0.27, 0.95) }
  if (what === 'mars') { staff(-0.27, 1.12); b.at(0, 0.985, 0, () => b.lathe([[0.075, -0.03], [0.07, 0.03], [0, 0.07]], 8, g)); b.box(0, 1.03, -0.015, 0.024, 0.09, 0.15, porph); b.at(0.2, 0.17, 0.1, () => b.lathe([[0, 0.035], [0.1, 0.02], [0.15, 0]], 12, [g, dim(g, 0.8)]), 0.25, 1, pi / 2) }
  if (what === 'mercury') { staff(-0.27, 0.98); for (const s of [-1, 1]) { b.limb([-0.27, 0.95, 0.17], [-0.27 + s * 0.08, 1.02, 0.17], 0.022, 0.004, g, 4); b.limb([s * 0.06, 1.0, 0], [s * 0.12, 1.07, 0], 0.024, 0.004, g, 4) } }
  if (what === 'venus') { b.blob(-0.27, 0.765, 0.19, 0.034, 0.034, 0.034, g, 6); b.limb([-0.055, 0.995, 0.03], [0.055, 0.995, 0.03], 0.016, 0.016, g, 4) }
  if (what === 'saturn') { beard(); b.at(0, 0.955, -0.02, () => b.lathe([[0.085, -0.13, 0.7], [0.082, 0], [0.05, 0.06], [0, 0.07]], 7, robe, 1.1, tau - 1.1)); staff(-0.27, 0.9, C.wood); b.limb([-0.27, 0.9, 0.17], [-0.16, 1.02, 0.17], 0.015, 0.015, g, 4); b.limb([-0.16, 1.02, 0.17], [-0.05, 1.0, 0.17], 0.015, 0.004, g, 4) }
  if (what === 'caesar') { for (let i = 0; i < 8; i++) { const a = (i * tau) / 8; b.at(0, 1.125, 0, () => b.relief([[0.012, 0.015], [0, 0.06], [-0.012, 0.015]], 0.02, g), 0, 1, 0, a) } b.limb([0, 1.0, 0], [0, 1.12, 0], 0.012, 0.012, g, 4) }
  if (what === 'consul') b.limb([0.2, 0.6, 0.15], [0.27, 0.64, 0.2], 0.022, 0.022, 0xe8d3a0, 5)
}
// ---------------------------------------------------------------------------------------------------------- outside
// Bronze letters in strokes; each letter: [width, [[x, y, x, y] ...]] in units of its height.
const curve = (cx, cy, rx, ry, a0, a1, n) => range(n).map((i) => { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; return [cx + cos(p) * rx, cy + sin(p) * ry, cx + cos(q) * rx, cy + sin(q) * ry] })
const V = [0.08, 0, 0.08, 1], H = (y, x1 = 0.5) => [0.08, y, x1, y], bowl = (y0, y1) => curve(0.3, (y0 + y1) / 2, 0.24, (y1 - y0) / 2, pi / 2, -pi / 2, 4)
const ABC = {
  M: [0.92, [[0.1, 0, 0.18, 1], [0.18, 1, 0.46, 0.12], [0.46, 0.12, 0.74, 1], [0.74, 1, 0.82, 0]]], A: [0.8, [[0.04, 0, 0.4, 1], [0.4, 1, 0.76, 0], [0.2, 0.36, 0.6, 0.36]]],
  G: [0.86, [...curve(0.46, 0.5, 0.38, 0.47, pi * 0.24, pi * 1.72, 7), [0.72, 0.1, 0.72, 0.44]]], C: [0.8, curve(0.46, 0.5, 0.38, 0.47, pi * 0.26, pi * 1.74, 7)], O: [0.92, curve(0.46, 0.5, 0.38, 0.47, 0, tau, 10)],
  R: [0.68, [V, [0.08, 0.97, 0.3, 0.97], ...bowl(0.5, 0.97), [0.08, 0.5, 0.3, 0.5], [0.3, 0.5, 0.62, 0]]], P: [0.62, [V, [0.08, 0.97, 0.3, 0.97], ...bowl(0.46, 0.97), [0.08, 0.46, 0.3, 0.46]]],
  I: [0.18, [[0.09, 0, 0.09, 1]]], L: [0.54, [V, H(0.04)]], F: [0.54, [V, H(0.96), H(0.52, 0.42)]], E: [0.56, [V, H(0.96), H(0.52, 0.42), H(0.04)]], T: [0.7, [[0.35, 0, 0.35, 0.96], [0.02, 0.96, 0.68, 0.96]]], V: [0.8, [[0.04, 1, 0.4, 0], [0.4, 0, 0.76, 1]]],
  S: [0.56, [...curve(0.28, 0.73, 0.2, 0.24, pi * 0.2, pi * 1.5, 5), ...curve(0.28, 0.25, 0.2, 0.24, pi / 2, -pi * 0.8, 5)]], '·': [0.24, [[0.12, 0.44, 0.12, 0.58]]],
}
function words(b, map, text, h, width, color) {
  const L = [...text].map((c) => ABC[c]), sum = L.reduce((s, l) => s + l[0], 0) * h, space = (width - sum) / (L.length - 1)
  let x = -width / 2
  for (const [w, strokes] of L) { for (const [p, q, r, s] of strokes) bar(b, map, x + p * h, q * h, x + r * h, s * h, 0.13 * h, 0.07, color); x += w * h + space }
}
const Y = { arch: F + D.porchOrder, frieze: F + D.porchOrder + 0.95, geison: F + D.porchOrder + 1.8, cornice: F + D.porchOrder + 2.55, one: 11.3, two: 18.1, three: 24.75 } // beam, frieze and cornice of the porch; the drum's three cornices
const slope = 0.47, half = lineOf(D.columns - 1) + 0.56
function eagle(b) { // in an oak wreath, 1 = the wreath's outer radius
  for (let i = 0; i < 20; i++) { const a = (i * tau) / 20; b.at(cos(a) * 0.86, sin(a) * 0.86, 0, () => b.relief([[0.13, 0], [0.05, 0.2], [-0.1, 0.12], [-0.13, 0], [-0.05, -0.16], [0.08, -0.12]], 0.13, i % 2 ? gilt : dim(gilt, 0.82), 0.6), 0, 1, 0, a + 0.5) }
  b.relief([[0.15, -0.3], [0.2, 0.05], [0.09, 0.32], [-0.09, 0.32], [-0.2, 0.05], [-0.15, -0.3]], 0.2, gilt); b.at(0.03, 0.4, 0, () => { b.relief([[0.1, -0.08], [0.08, 0.08], [-0.05, 0.1], [-0.09, -0.08]], 0.2, gilt); b.relief([[0.2, -0.03], [0.09, 0.05], [0.08, -0.04]], 0.14, dim(gilt, 0.8)) })
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.at(s * 0.12, 0.2 - i * 0.05, 0, () => b.relief(s > 0 ? [[0.62 - i * 0.07, 0.05], [0.5 - i * 0.06, 0.14], [0, 0.1], [0, -0.03]] : [[0, -0.03], [0, 0.1], [-0.5 + i * 0.06, 0.14], [-0.62 + i * 0.07, 0.05]], 0.13 - i * 0.012, i % 2 ? dim(gilt, 0.84) : gilt, 0.7), 0, 1, 0, s * (0.5 - i * 0.32))
  b.relief([[0.16, -0.62], [0.06, -0.28], [-0.06, -0.28], [-0.16, -0.62]], 0.12, dim(gilt, 0.86))
}
function farEagle(b) { // the same outline in a few faces
  const P = (r, i) => [cos((i * tau) / 14) * r, sin((i * tau) / 14) * r, 0.1]
  for (let i = 0; i < 14; i++) b.quad(P(0.72, i), P(1, i), P(1, i + 1), P(0.72, i + 1), dim(gilt, i % 2 ? 0.95 : 0.8))
  b.relief([[0.16, -0.62], [0.2, 0.05], [0.08, 0.5], [-0.08, 0.5], [-0.2, 0.05], [-0.16, -0.62]], 0.16, gilt, 0.8)
  for (const s of [-1, 1]) b.relief(s > 0 ? [[0.62, 0.42], [0.1, 0.24], [0.12, -0.12], [0.5, -0.2]] : [[-0.5, -0.2], [-0.12, -0.12], [-0.1, 0.24], [-0.62, 0.42]], 0.12, dim(gilt, 0.88), 0.8)
}
function garlandPanel(b, w, h) { // a relief slab with a garland between two candle stands
  b.box(0, 0, 0.05, w, h, 0.1, marble, 'flrt'); b.quad([-w * 0.44, h * 0.1, 0.11], [w * 0.44, h * 0.1, 0.11], [w * 0.44, h * 0.9, 0.11], [-w * 0.44, h * 0.9, 0.11], dim(pale, 0.8))
  if (!b.fine) return
  for (const s of [-1, 1]) { b.box(s * w * 0.38, h * 0.14, 0.14, 0.07, h * 0.62, 0.08, marble, 'flr'); b.box(s * w * 0.38, h * 0.76, 0.14, 0.15, 0.06, 0.1, marble, 'flrd') }
  b.at(0, h * 0.72, 0.11, () => garland(b, w * 0.7, h * 0.34, 0.09, [marble, pale], 6))
}
const modillions = (b, map, u0, u1, y, n, size, out, k, color) => { for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 0.5)) / n, w = (size / 2) * k; const P = (a, v, h) => map(u + a * w, v, h); b.quad(P(-1, y, 0), P(1, y, 0), P(1, y + size * 0.3, out), P(-1, y + size * 0.3, out), dim(color, 0.6)); b.quad(P(-1, y + size * 0.3, out), P(1, y + size * 0.3, out), P(1, y + size, out), P(-1, y + size, out), color); if (b.fine) for (const s of [-1, 1]) { const q = [P(s, y, 0), P(s, y + size * 0.3, out), P(s, y + size, out), P(s, y + size, 0)]; if (s < 0) q.reverse(); b.quad(...q, dim(color, 0.8)) } } }
function drum(b) {
  const L = b.level, seg = [28, 48, 72][L], from = 0.62, a0 = from, a1 = tau - from, turn = a1 - a0, map = OUT(W), n = Math.round((seg * turn) / tau)
  // ---- three storeys: stucco drawn as blocks on two, the top one in brick, with its bonding courses and hidden arches
  b.lathe([[W + 0.22, 0, 0.8], [W + 0.22, 1.1], [W + 0.02, 1.25]], n, marble, a0, a1)
  const faced = (y0, y1, rows) => { // stucco drawn as blocks
    if (L === 2) { b.lathe([[W - 0.16, y0], [W - 0.16, y1]], n, dim(stucco, 0.6), a0, a1); b.courses((u, v, h) => map(u / W, v, h), a0 * W, a1 * W, range(rows + 1).map((i) => y0 + 0.05 + (i * (y1 - y0 - 0.05)) / rows), 2.5, { color: stucco, plain: true, vary: 0.035 }) }
    else b.lathe([[W, y0], [W, y1]], n, stucco, a0, a1)
  }
  faced(1.2, Y.one - 0.6, 8); faced(Y.one, Y.two - 0.6, 5)
  const zone = (v0, v1, rows) => {
    const windows = L === 2 ? range(8).map((i) => (i + 0.5) * E).filter((a) => a > a0 + 0.1 && a < a1 - 0.1) : []
    skin(b, map, a0, a1, v0, v1, (j) => mix(brick, flat, (j % 3) * 0.12), { du: turn / n, dv: (v1 - v0) / [1, 2, rows][L], vary: L ? 0.055 : 0 })
    if (L === 2) { for (let j = 1; j < rows; j++) b.lathe([[W + 0.012, v0 + ((v1 - v0) * j) / rows - 0.05], [W + 0.012, v0 + ((v1 - v0) * j) / rows + 0.05]], n, dim(flat, 0.8), a0, a1); for (const a of windows) { panel(b, map, a - 0.022, a + 0.022, v0 + 1.1, v0 + 2.5, 0.05, 0x3a211a); panel(b, map, a - 0.034, a + 0.034, v0 + 2.5, v0 + 2.8, 0.09, trim) } }
  }
  zone(Y.two, Y.three - 0.6, 5)
  if (L === 2) for (let i = 0; i < 8; i++) { const a = (i + 0.5) * E; if (a > a0 + 0.1 && a < a1 - 0.1) { panel(b, map, a - 0.022, a + 0.022, Y.one + 1.1, Y.one + 2.5, 0.05, 0x3a211a); panel(b, map, a - 0.034, a + 0.034, Y.one + 2.5, Y.one + 2.8, 0.09, trim) } }
  if (L) for (const [y, r, r2, t] of [[Y.two + 0.5, 3.9, 1.7, 0.9]]) for (let i = 1; i < 16; i++) { // the great arches stand over the recesses, the small ones over the piers
    const c = (i * E) / 2, big = !(i % 2), q = big ? r : r2
    if (c < a0 + (q + 1.2) / W || c > a1 - (q + 1.2) / W) continue
    arch(b, (x, v, h) => map(c + x / W, v, h), q, big ? t : t * 0.6, y, 0xf0c79a, { n: big ? (L > 1 ? 22 : 10) : L > 1 ? 10 : 5, h: 0.07, other: 0xdba678, whole: big ? pi * 0.86 : pi * 0.8 })
  }
  // ---- cornices on brackets
  const cornice = (y, out, big, s = a0, e = a1, m = n) => {
    b.lathe(L ? [[W + 0.02, y - 0.75, 0.6], [W + 0.14, y - 0.68], [W + 0.14, y - 0.42, 0.7], [W + out * 0.8, y - 0.3, 0.7], [W + out, y - 0.22], [W + out, y], [W, y + 0.1]] : [[W, y - 0.7, 0.6], [W + out, y - 0.25], [W + out, y], [W, y + 0.1]], m, trim, s, e)
    if (L === 2) modillions(b, OUT(W + 0.14), s, e, y - 0.68, Math.round(((e - s) * W) / 1.05), big, out * 0.62, 1 / W, pale)
  }
  cornice(Y.one, 0.5, 0.36); cornice(Y.two, 0.5, 0.36); cornice(Y.three, 0.52, 0.36, 0, tau, seg)
  // ---- the back: a low mass of brick between the drum and the hall behind
  b.box(0, 0, -(W + 0.05), 11.6, 11.4, 2.3, brick, 'blrt'); b.box(0, 11.4, -(W + 0.05), 12.0, 0.35, 2.5, trim, 'fblrt')
  if (L === 2) for (const x of [-3.6, 0, 3.6]) b.at(x, 0, -(W + 1.2), () => { arch(b, (u, v, h) => [u, v, h], 1.15, 0.55, 6.6, 0xf0c79a, { n: 9, h: 0.08, other: 0xdba678 }); b.box(0, 3.2, 0.02, 2.3, 3.4, 0.06, dim(flat, 0.8), 'f') }, pi)
}
// The dome from outside: a marble step, six bronze-clad ones, a shallow cap of gilded bronze tiles, the eye.
function dome(b) {
  const L = b.level, seg = [28, 48, 72][L], k = D.room / 21.72, r0 = 25 * k, r1 = 15.4 * k, eye = D.eye, yEye = 44.6 * k + F
  const shade = (i, j) => dim(gilt, [0.9, 0.78, 0.98, 0.84, 0.72][(i * 7 + j * 3 + ((i * j) % 5)) % 5])
  const ring = (rA, yA, rB, yB, color, n = seg) => { for (let i = 0; i < n; i++) { const p = (i * tau) / n, q = ((i + 1) * tau) / n, f = (a, r, y) => [r * sin(a), y, r * cos(a)]; b.quad(f(p, rA, yA), f(q, rA, yA), f(q, rB, yB), f(p, rB, yB), typeof color === 'function' ? b.jit(color(i), L ? 0.05 : 0) : color) } }
  ring(W, Y.three + 0.09, r0, Y.three + 0.16, (i) => dim(pale, 0.94))
  // each step's inner corner keeps a sound thickness of concrete over the coffers: 2.9 m at the first, 1.25 m at the last
  const thick = [2.95, 2.45, 2.05, 1.75, 1.55, 1.4, 1.25], inner = r0 * 0.921
  let r = r0, y = Y.three + 0.16
  for (let i = 0; i < 7; i++) {
    const next = inner + ((r1 - 0.4 - inner) * i) / 6, h = F + R + sqrt((R + thick[i]) ** 2 - next * next) - y - (i ? 0 : 0.05)
    if (L === 2) { ring(r, y, r, y + h - 0.12, i ? (q) => shade(q, i) : (q) => marble); ring(r, y + h - 0.12, r + 0.1, y + h - 0.1, dim(i ? gilt : marble, 0.7)); ring(r + 0.1, y + h - 0.1, r + 0.1, y + h, i ? gilt : marble); ring(r + 0.1, y + h, next, y + h + 0.05, (q) => shade(q + 2, i)) }
    else { ring(r, y, r, y + h, i ? dim(gilt, 0.78) : marble); ring(r, y + h, next, y + h + 0.03, dim(gilt, 0.86)) }
    r = next; y += h
  }
  // cap: part of a great circle from (r, y) to the eye
  const rows = [3, 4, 8][L], n = L === 2 ? 56 : seg, at2 = (t) => { const q = r + (eye + 0.55 - r) * t, rise = 1 - ((q - eye) / (r - eye)) ** 2; return [q, y + (yEye - y) * rise ** 0.86] }
  for (let j = 0; j < rows; j++) { const [ra, ya] = at2(j / rows), [rb, yb] = at2((j + 1) / rows), lip = L === 2 ? 0.09 : 0; if (lip) ring(ra, ya, ra, ya + lip, dim(gilt, 0.5), n); ring(ra, ya + lip, rb, yb, (i) => shade(i, j + 9), n) }
  const m = L ? 32 : 16
  b.lathe([[eye + 0.62, yEye - 0.1, 0.7], [eye + 0.62, yEye + 0.3], [eye, yEye + 0.36]], m, gilt)
  b.lathe([[eye, yEye + 0.36], [eye, F + R + sqrt(R * R - eye * eye) - 0.02]], m, bronze, tau, 0) // the eye's rim, down to the ceiling
  if (!L) b.lathe([[0, yEye - 0.2], [eye, yEye - 0.2]], 16, 0x3b2a24, tau, 0)
}
function block(b) {
  const L = b.level, X = D.block, front = D.blockFront, z1 = D.doorOut, zb = 17.1, face = (s) => (u, v, h) => [s * (X + h), v, s > 0 ? -u : u], spring = Y.arch, wide = D.hall, top = Y.three
  const plain = (map, len, y0, y1, c, o = {}) => skin(b, map, -len / 2, len / 2, y0, y1, c, { du: L === 2 ? 1.7 : 9, dv: [30, 6, 1.15][L], vary: L ? 0.04 : 0, ...o })
  // ---- flanks: marble slabs as high as the porch's beam, stucco above; ten garland reliefs on each
  for (const s of [-1, 1]) {
    const len = front - zb, map = (u, v, h) => { const p = face(s)(u, v, h); return [p[0], p[1], p[2] + (zb + front) / 2] }
    plain(map, len, 0, Y.cornice, marble); plain(map, len, Y.cornice, top - 0.5, stucco)
    if (L) for (const v of [3.9, 7.1]) for (let i = 0; i < 5; i++) { const p = map(0, v, 0.02); b.at(p[0], v, 18.4 + 1.45 * i, () => garlandPanel(b, 1.36, 0.95), (s * pi) / 2) }
    if (L) for (const v of [2.2, 6.4, 9.6]) b.box(s * (X + 0.04), v, (17.6 + front) / 2, 0.12, 0.16, front - 17.6, pale, s > 0 ? 'rtd' : 'ltd')
    b.at(s * X, F, front - 0.62, () => pilaster(b, 1.15, D.porchOrder, 0.18, marble, marble, { base: 0.45, capH: 1.35, flutes: 4 }), (s * pi) / 2)
    for (const [y, o] of [[Y.two, 0.5], [top, 0.52]]) { b.box(s * (X + o / 2), y - 0.3, (zb + front) / 2 + o / 2, o, 0.3, front - zb + o, trim, s > 0 ? 'rtdf' : 'ltdf'); if (L === 2) modillions(b, (u, v, h) => { const p = face(s)(u, v, h); return [p[0], p[1], p[2] + 22] }, -4.1, 4.1, y - 0.68, 8, 0.36, 0.34, 1, pale) }
  }
  // ---- front: marble behind the porch with two tall niches, the vault of the way in, stucco above the roof with the second pediment
  const f = (u, v, h) => [u, v, front + h], N = D.niche, q = D.nicheR, sill = F + 1.5, nTop = F + 7.4
  const holes = [[-wide, wide, 0, 99], ...[-1, 1].map((s) => [s * N - q, s * N + q, sill, nTop + q])]
  skin(b, f, -X, X, F, Y.cornice + 0.4, marble, { holes, du: L === 2 ? 1.5 : 9, dv: L ? 2.6 : 30, vary: 0.03 })
  skin(b, f, -X, X, Y.cornice + 0.4, top - 0.5, stucco, { holes: [[-wide, wide, 0, spring + wide + 0.5]], du: L === 2 ? 2 : 9, dv: L === 2 ? 1.15 : 30, vary: L ? 0.05 : 0 })
  over(b, f, wide, spring, wide, spring + wide + 0.5, marble, [6, 10, 18][L])
  if (L) for (const s of [-1, 1]) { const g = (u, v, h) => [s * N + u, v, front + h]; over(b, g, q, nTop, q, nTop + q, marble, 10); niche(b, s * N, front, q, sill, nTop, pale, mix(violet, giallo, 0.35)); arch(b, g, q, 0.32, nTop, pale, { n: 11, h: 0.08 }) }
  if (L) arch(b, f, wide, 0.5, spring, pale, { n: 15, h: 0.1 })
  for (const s of [-1, 1]) for (const i of [2, 7]) b.at(s * abs(lineOf(i)), F, front, () => { b.box(0, 0.45, 0.6, 1.16, D.porchOrder - 1.8, 1.2, marble, 'flr'); b.box(0, 0, 0.64, 1.46, 0.45, 1.36, marble, 'flrt'); for (const [x, z, r] of [[0, 1.2, 0], [0.58, 0.6, pi / 2], [-0.58, 0.6, -pi / 2]]) b.at(x, D.porchOrder - 1.35, z, () => flatCap(b, 1.12, 1.35, 0.02, marble), r) })
  // the short hall before the doors
  for (const s of [-1, 1]) { const m = (u, v, h) => [s * (wide - h), v, (front + z1) / 2 + s * u], w = (front - z1) / 2; skin(b, m, -w, w, F, spring, marble, { du: 1.9, dv: L ? 2.6 : 30 }); if (L) { for (const v of [3.4, 6.6]) { const p = m(0, v, 0); b.at(p[0], F + v, p[2], () => garlandPanel(b, 2.6, 1.05), (-s * pi) / 2) } b.box(s * (wide - 0.12), spring - 0.4, (front + z1) / 2, 0.24, 0.4, 2 * w, pale, s > 0 ? 'ltd' : 'rtd') } }
  const steps = [5, 8, 14][L]
  for (let i = 0; i < steps; i++) { const a = (i * pi) / steps, c = ((i + 1) * pi) / steps, P = (t, z) => [cos(t) * wide, spring + sin(t) * wide, z]; b.quad(P(a, front), P(a, z1), P(c, z1), P(c, front), i % 2 ? pale : marble) }
  if (L === 2) for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const a = ((i + 0.5) * pi) / 7, d = 0.16, z = z1 + ((j + 0.5) * (front - z1)) / 2, P = (t, e, r) => [cos(a + t * d) * r, spring + sin(a + t * d) * r, z + e]; b.quad(P(-1, 0.75, wide - 0.04), P(-1, -0.75, wide - 0.04), P(1, -0.75, wide - 0.04), P(1, 0.75, wide - 0.04), dim(pale, 0.7)); b.quad(P(-0.6, 0.45, wide - 0.07), P(-0.6, -0.45, wide - 0.07), P(0.6, -0.45, wide - 0.07), P(0.6, 0.45, wide - 0.07), gilt) }
  // the wall the doors hang in
  const d = (u, v, h) => [u, v, z1 + h], w = D.frame, hi = F + D.frameHigh
  skin(b, d, -wide, wide, F, spring, marble, { holes: [[-w, w, 0, hi]], du: 2.2, dv: L ? 2.6 : 30 })
  for (let i = 0; i < 12; i++) b.tri([0, spring, z1], [cos((i * pi) / 12) * wide, spring + sin((i * pi) / 12) * wide, z1], [cos(((i + 1) * pi) / 12) * wide, spring + sin(((i + 1) * pi) / 12) * wide, z1], pale)
  for (const s of [-1, 1]) { b.box(s * (w + 0.28), F, z1 + 0.09, 0.56, D.frameHigh, 0.18, pale, 'flr'); b.quad(...(s > 0 ? [[w, F, z1], [w, F, D.doorIn], [w, hi, D.doorIn], [w, hi, z1]] : [[-w, F, D.doorIn], [-w, F, z1], [-w, hi, z1], [-w, hi, D.doorIn]]), pale) }
  b.box(0, hi, z1 + 0.13, 2 * w + 1.5, 0.75, 0.26, pale, 'flrtd'); b.quad([-w, hi, D.doorIn], [w, hi, D.doorIn], [w, hi, z1], [-w, hi, z1], dim(pale, 0.8))
  // bronze: a pilaster each side, a beam, and a grille that lets light in over the doors
  const zz = (D.doorIn + z1) / 2, G = w - D.door
  for (const s of [-1, 1]) { b.box(s * (D.door + G / 2), F, zz, G, D.doorHigh, 0.5, bronze, 'fblr'); if (L === 2) for (const e of [-1, 0, 1]) for (const g of [-1, 1]) b.box(s * (D.door + G / 2) + e * 0.16, F + 0.5, zz + g * 0.27, 0.08, D.doorHigh - 1.1, 0.05, gilt, g > 0 ? 'flr' : 'blr') }
  b.box(0, F + D.doorHigh, zz, 2 * w, 0.55, 0.62, bronze, 'fbtd'); if (L === 2) for (let i = 0; i < 9; i++) for (const g of [-1, 1]) b.at(-w + ((i + 0.5) * 2 * w) / 9, F + D.doorHigh + 0.27, zz + g * 0.32, () => b.relief(range(6).map((k) => [cos((k * tau) / 6) * 0.14, sin((k * tau) / 6) * 0.14]), 0.06, gilt), g > 0 ? 0 : pi)
  const g0 = F + D.doorHigh + 0.55
  if (L) b.both(() => { for (let i = 0; i <= 8; i++) b.box(-w + 0.06 + (i * (2 * w - 0.12)) / 8, g0, zz, i % 4 ? 0.07 : 0.2, hi - g0, 0.12, bronze, 'fblr'); for (let j = 1; j <= 5; j++) b.box(0, g0 + (j * (hi - g0)) / 5 - 0.09, zz, 2 * w, 0.09, 0.1, bronze, 'fbtd') })
  else b.box(0, F, zz, 2 * w, D.frameHigh, 0.1, 0x553419, 'f')
  // the second pediment, traced on the block above the roof
  const lift = 2.55, m2 = (u, v, h) => [u, v, front + h], yy = (x) => Y.cornice + lift + slope * (half + 0.3 - abs(x))
  for (const s of [-1, 1]) for (const [t, o, dy, c] of L ? [[0.5, 0.42, 0, trim], [0.34, 0.24, -0.42, pale]] : [[0.7, 0.35, 0, trim]]) bar(b, m2, s * (X + 0.1), yy(X + 0.1) + dy, 0, yy(0) + dy, t, o, c)
  if (L === 2) for (const s of [-1, 1]) for (let i = 1; i < 14; i++) { const x = s * i * 0.93; b.at(x, yy(x) - 0.52, front + 0.24, () => b.box(0, -0.13, 0.1, 0.3, 0.26, 0.28, pale, 'flrd'), 0, 1, 0, -s * Math.atan(slope)) }
  // top
  b.box(0, top - 0.3, front + 0.13, 2 * X + 1.04, 0.3, 0.78, trim, 'fbtd'); if (L === 2) modillions(b, f, -X, X, top - 0.68, 24, 0.36, 0.34, 1, pale)
  b.quad([-X, top - 0.02, front], [X, top - 0.02, front], [X, top - 0.02, 17.55], [-X, top - 0.02, 17.55], dim(gilt, 0.86))
}
// A half-round niche cut back from a wall at z that faces +z: radius q, from y0 to a half dome springing at y1.
function niche(b, x, z, q, y0, y1, color, shell, n = 8) {
  const P = (a, r, y) => [x - cos(a) * r, y, z - sin(a) * r]
  for (let i = 0; i < n; i++) {
    const a = (i * pi) / n, c = ((i + 1) * pi) / n
    b.quad(P(a, q, y0), P(c, q, y0), P(c, q, y1), P(a, q, y1), color, 0.9, 0.9, 1, 1); b.tri([x, y0, z], P(c, q, y0), P(a, q, y0), color)
    for (let j = 0; j < 4; j++) { const e = (j * pi) / 8, g = ((j + 1) * pi) / 8, S = (t, u) => P(t, q * cos(u), y1 + q * sin(u)); b.quad(S(a, e), S(c, e), S(c, g), S(a, g), i % 2 ? shell : dim(shell, 0.86)) }
  }
}
function portico(b) {
  const L = b.level, front = D.lines[0] + 0.55, X = half, zb = D.blockFront
  // ---- podium, paving, six steps of Numidian yellow between cheek walls, each with a small fountain
  const e = D.edge, w = D.wide, map = (s) => (u, v, h) => [s * (w + h), v, s > 0 ? -u : u]
  for (const s of [-1, 1]) skin(b, map(s), s > 0 ? -e : zb - 0.2, s > 0 ? 0.2 - zb : e, 0, F, pale, { du: L ? 1.8 : 40, dv: 3, foot: 0.8 })
  if (L) for (const s of [-1, 1]) b.box(s * (w + 0.06), F - 0.2, (zb + e) / 2, 0.12, 0.2, e - zb, marble, s > 0 ? 'rd' : 'ld')
  const px = L === 2 ? 15 : 1, pz = L === 2 ? 8 : 1
  for (let i = 0; i < px; i++) for (let j = 0; j < pz; j++) { const f = (a, c) => [-w + (2 * w * a) / px, F, e + ((zb - e) * c) / pz]; b.quad(f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1), L === 2 ? b.jit((i + j) % 2 ? pale : trim, 0.04) : pale) }
  if (L === 2) for (const x of [-8.85, 0, 8.85]) for (const [i, z] of [28.7, 32, 35.4].entries()) { const g = (u, v, h) => [x + u, F + h, z - v], big = x ? 1.35 : 1.6; panel(b, g, -big, big, -big, big, 0.012, i % 2 ? marble : giallo); round(b, g, 0, 0, big * 0.78, 0.024, i % 2 ? porph : grey, 1, 16) }
  if (L) b.quad([-D.hall, F, zb], [D.hall, F, zb], [D.hall, F, D.doorOut], [-D.hall, F, D.doorOut], pale)
  b.quad([-D.frame, F, D.doorOut], [D.frame, F, D.doorOut], [D.frame, F, D.doorIn], [-D.frame, F, D.doorIn], 0x6b5a58) // the threshold, one great slab
  if (!L) b.quad([-D.hall, F, zb], [D.hall, F, zb], [D.hall, F, D.doorOut], [-D.hall, F, D.doorOut], pale)
  for (let i = 0; i < D.steps; i++) {
    const h = F / D.steps, y = F - h * (i + 1), z = e + i * D.tread, n = L === 2 ? 11 : 1
    for (let k = 0; k < n; k++) { const a = -w + (2 * w * k) / n, c = a + (2 * w) / n, col = L === 2 ? b.jit(mix(giallo, pale, 0.42), 0.05) : mix(giallo, pale, 0.42); b.quad([a, y, z], [c, y, z], [c, y + h, z], [a, y + h, z], dim(col, 0.8)); if (i < D.steps - 1) b.quad([a, y, z + D.tread], [c, y, z + D.tread], [c, y, z], [a, y, z], col) }
  }
  for (const s of [-1, 1]) {
    const x = s * (w + D.cheek / 2), z = e + 1.0
    b.box(x, 0, z - 0.45, D.cheek, F + 0.12, 1.9, marble, 'fblrt'); if (!L) continue
    b.box(x, F + 0.12, z - 0.45, D.cheek + 0.16, 0.16, 2.06, pale, 'fblrtd')
    b.box(x, 0, z + 0.98, D.cheek + 0.1, 0.62, 1.0, pale, 'fblr'); b.box(x, 0.62, z + 0.98, D.cheek + 0.1, 0.02, 1.0, pale, 't'); panel(b, (u, v, h) => [x + u, 0.6 + h, z + 0.98 - v], -0.6, 0.6, -0.36, 0.36, 0.05, 0x4fa3ad)
    if (L === 2) { b.at(x, 0.95, z + 0.5, () => lionHead(b, 0.2, gilt)); b.limb([x, 0.88, z + 0.7], [x, 0.62, z + 0.98], 0.03, 0.05, 0xbfe3e6, 5) }
    if (L === 2) b.at(x, F + 0.28, z - 0.2, () => brazier(b, 0.9))
  }
  // ---- sixteen columns: grey granite in front, pink behind
  for (const [x, z, row] of porch) b.at(x, F, z, () => column(b, D.shaft, D.porchOrder, row ? pink : grey, { base: 0.48, cap: 1.42, sides: 16 }))
  // ---- beams: round the outside, and over the inner columns back to the block
  const y0 = Y.arch, y1 = Y.cornice, t = 1.1, z0 = 17.0
  b.box(0, y0, front - t / 2, 2 * X, y1 - y0, t, marble, 'fbd'); for (const s of [-1, 1]) { b.box(s * (X - t / 2), y0, (zb + front - t) / 2, t, y1 - y0, front - t - zb, marble, 'lrd'); b.box(s * abs(lineOf(2)), y0, (zb + front - t) / 2, t * 0.92, y1 - y0 + 0.6, front - t - zb, marble, 'lrd') }
  const mould = L ? [[0.03, y0, 0.7], [0.03, y0 + 0.28], [0.07, y0 + 0.28], [0.07, y0 + 0.58], [0.11, y0 + 0.58], [0.11, y0 + 0.84], [0.2, y0 + 0.95], [0.05, y0 + 0.97], [0.05, Y.geison, 0.85], [0.18, Y.geison + 0.06], [0.18, Y.geison + 0.3, 0.7], [0.72, Y.geison + 0.34, 0.7], [0.72, Y.geison + 0.54], [0.86, y1 - 0.04], [-0.1, y1 + 0.03]] : [[0.03, y0, 0.8], [0.03, Y.geison], [0.75, Y.geison + 0.35, 0.7], [0.86, y1], [-0.1, y1 + 0.03]]
  b.frame(mould, -X, X, z0, front, L ? [marble, trim, marble, trim, marble, pale, pale, marble, pale, pale, pale, marble, pale, trim] : marble, L === 2 ? 3 : 90, 'flr')
  if (L === 2) { const g = [[(u, v, h) => [u, v, front + 0.18 + h], X, 30], ...[-1, 1].map((s) => [(u, v, h) => [s * (X + 0.18 + h), v, s > 0 ? (z0 + front) / 2 - u : (z0 + front) / 2 + u], (front - z0) / 2, 24])]; for (const [m, l, n] of g) modillions(b, m, -l, l, Y.geison + 0.06, n, 0.26, 0.46, 1, pale) }
  if (L) words(b, (u, v, h) => [u, v + Y.frieze + 0.13, front + 0.05 + h], 'M·AGRIPPA·L·F·COS·TERTIVM·FECIT', 0.6, 18.6, bronze); else { const n = 27; for (let i = 0; i < n; i++) if (![1, 9, 11, 13, 17].includes(i)) b.box(-9.1 + (18.2 * i) / (n - 1), Y.frieze + 0.15, front + 0.07, 0.4, 0.5, 0.02, bronze, 'f') }
  // ---- pediment and roof
  const c = y1, rake = [[0.3, c - 0.55, 0.6], [0.44, c - 0.5, 0.85], [0.44, c - 0.28, 0.6], [0.86, c - 0.28, 0.8], [0.86, c - 0.03], [0.98, c + 0.12], [0.98, c + 0.22], [0.72, c + 0.24]]
  if (L === 2) gable(b, { X, Z0: zb + 0.8, Z1: front, slope, rake, colors: [pale, pale, trim, marble, marble, gilt, marble], ledge: c, field: dim(marble, 0.93), fieldOut: 0.28, fieldTop: c - 0.55, eave: { y: c - 0.06, inset: 0.94 }, roofY: c + 0.14, cols: 15, rows: 12, back: 12, ridge: 10, shades: [gilt, dim(gilt, 0.84), dim(gilt, 0.92), dim(gilt, 0.76)], dentil: { out: 0.44, y: c - 0.5, pitch: 0.62, size: 0.26, h: 0.2, color: pale }, steps: 5, cover: 0.34 })
  else { const o = 0.95, yr = (x) => c + 0.2 + slope * (X + o - x), zf = front + o; b.tri([-X - 0.3, c, front + 0.28], [X + 0.3, c, front + 0.28], [0, yr(0) - 0.5, front + 0.28], marble)
    for (const s of [-1, 1]) { const n = L ? 9 : 1; for (let i = 0; i < n; i++) { const p = zb - 0.1 + ((zf - zb + 0.1) * i) / n, q = zb - 0.1 + ((zf - zb + 0.1) * (i + 1)) / n, k = [[s * (X + o), yr(X + o), p], [s * (X + o), yr(X + o), q], [0, yr(0), q], [0, yr(0), p]]; if (s > 0) k.reverse(); b.quad(...k, dim(gilt, i % 2 ? 0.8 : 0.88)) }
      const f = [[s * (X + o), yr(X + o) - 0.45, zf], [0, yr(0) - 0.5, zf], [0, yr(0), zf], [s * (X + o), yr(X + o), zf]]; if (s > 0) f.reverse(); b.quad(...f, marble); b.both(() => b.quad([s * (X + o), yr(X + o) - 0.45, zf], [0, yr(0) - 0.5, zf], [0, yr(0) - 0.5, front + 0.28], [s * (X + o), yr(X + o) - 0.45, front + 0.28], dim(marble, 0.7))) } }
  b.at(0, c + 2.45, front + 0.3, () => (L === 2 ? eagle(b) : L ? farEagle(b) : b.relief(range(6).map((i) => [cos((i * tau) / 6), sin((i * tau) / 6)]), 0.1, dim(gilt, 0.85), 0.8)), 0, 2.2)
  if (L === 2) b.at(0, c + 0.2 + slope * (X + 0.94), zb - 0.1, () => b.both(() => b.lathe([[0.36, 0], [0.36, front - zb + 1.0], [0, front - zb + 1.0]], 6, dim(gilt, 0.95), pi / 2, (3 * pi) / 2)), 0, 1, pi / 2) // the ridge
  // ---- the bronze trusses that carried the roof, seen from below
  if (L) for (const z of [D.lines[1], D.lines[2], (D.lines[0] + D.lines[1]) / 2]) for (const s of [-1, 1]) {
    const p = [s * abs(lineOf(2)), y1 + 0.5, z], q = [s * (X - 0.5), y1 + 0.1, z], up = (x) => y1 + slope * (X + 0.9 - abs(x)) - 0.35, r = L === 2 ? 5 : 3
    b.limb([0, p[1], z], p, 0.17, 0.17, bronze, r, false); b.limb(p, q, 0.15, 0.15, bronze, r, false); b.limb([q[0], up(q[0]), z], [0, up(0), z], 0.17, 0.17, bronze, r, false); b.limb(p, [p[0], up(p[0]), z], 0.15, 0.15, bronze, r, false); b.limb(p, [0, up(0) - 0.3, z], 0.12, 0.12, bronze, r, false)
  }
  if (L === 2) for (const s of [-1, 1]) b.at(s * D.niche, F, D.blockFront, () => { b.at(0, 1.5, -1.05, () => { b.box(0, 0, 0, 1.7, 0.35, 1.3, pale); b.at(0, 0.35, 0, () => god(b, marble, s > 0 ? marble : pale, s > 0 ? porph : 0x8c3a36, 'consul'), 0, 4.1) }) })
}
const outside = (b) => {
  b.at(0, 0, Z0, () => { drum(b); dome(b); block(b); portico(b) })
  if (b.level !== 2) return
  for (const s of [-1, 1]) { lamp(b, s * (D.wide + D.cheek / 2), F + 2.0, Z0 + D.edge + 0.8, 7, 1.3); lamp(b, s * 3.6, F + 3.4, Z0 + D.blockFront + 1.6, 5, 0.9); b.at(s * 3.6, F, Z0 + D.blockFront + 1.6, () => candle(b, 3.1)) }
}
// A tall bronze lamp stand with an open flame.
function candle(b, h) {
  for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.42, 0], [sin(a) * 0.36, 0, cos(a) * 0.36], 0.05, 0.06, bronze, 4, false) }
  b.lathe([[0.07, 0.35], [0.05, h * 0.5], [0.1, h * 0.52], [0.05, h * 0.55], [0.06, h - 0.2], [0.26, h], [0.3, h + 0.1], [0, h + 0.06]], 7, [bronze, gilt, gilt, bronze, bronze, gilt, bronze])
  b.lit(1.6, () => b.at(0, h + 0.05, 0, () => b.lathe([[0.1, 0], [0.16, 0.14], [0.08, 0.36], [0, 0.56]], 5, [C.ember, C.ember, C.flame])))
}
// ---------------------------------------------------------------------------------------------------------- the room
const wallY = (t) => F + t
// How dark the floor is at a spot: under columns, lamp stands, shrines and the foot of the walls.
const spots = []
for (let k = 1; k < D.sides; k++) if (k !== D.sides / 2) for (const s of [-1, 1]) { const a = k * E, x = s * 2.35, z = D.deep - 1.15; spots.push([D.ring * sin(a + s * D.split), D.ring * cos(a + s * D.split), 0.6, 0.42], [x * cos(a) + z * sin(a), z * cos(a) - x * sin(a), 0.2, 0.3]) }
for (const s of [-1, 1]) { spots.push([s * R * 0.925 * sin(0.245), -R * 0.925 * cos(0.245), 0.62, 0.42], [s * 2.55, -sqrt(R * R - 10.24) - 0.5, 0.2, 0.3]); for (const a of [0.27, pi - 0.42]) spots.push([s * (R - 1.15) * sin(a), (R - 1.15) * cos(a), 0.2, 0.3]) }
function dark(x, z) {
  let k = 1
  for (const [X, Z, q, deep] of spots) { const d = hypot(x - X, z - Z) - q; if (d < 1) k = Math.min(k, 1 - deep * (1 - Math.max(0, d)) ** 1.5) }
  const r = hypot(x, z), a = Math.atan2(x, z), c = (Math.floor(a / E) + 0.5) * E, u = abs(r * sin(a - c)), v = r * cos(a - c), out = hypot(Math.max(0, u - 1.75), Math.max(0, R - 1.7 - v))
  if (out < 1.3) k = Math.min(k, 1 - 0.42 * (1 - out / 1.3) ** 1.5) // a shrine
  const t = abs(a - Math.round(a / E) * E) * r; if (t > D.open && r > R - 1.2) k = Math.min(k, 1 - 0.35 * ((r - R + 1.2) / 1.2)) // a wall
  return k
}
// A flat piece of floor [[x, z] ...] at height y(x, z): split small where the dark changes quickly.
function lay(b, pts, y, color, shaded = true) {
  const q = Array.isArray(color) ? color : mix(color, color, 0), flat = (p) => [p[0], y(p[0], p[1]), p[1]]
  const go = (A, B, C2, depth) => {
    const k = shaded ? [A, B, C2].map((p) => dark(...p)) : [1, 1, 1], mids = [[A, B], [B, C2], [C2, A]].map(([p, r]) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]), L = [[A, B], [B, C2], [C2, A]].map(([p, r]) => hypot(p[0] - r[0], p[1] - r[1])), m = L.indexOf(Math.max(...L))
    const off = shaded ? Math.max(...mids.map((p, i) => abs(dark(...p) - (k[i] + k[(i + 1) % 3]) / 2)), abs(dark((A[0] + B[0] + C2[0]) / 3, (A[1] + B[1] + C2[1]) / 3) - (k[0] + k[1] + k[2]) / 3)) : 0
    if (depth < 5 && off > 0.075 && L[m] > 0.7) { const T = [A, B, C2], p = T[m], r = T[(m + 1) % 3], o = T[(m + 2) % 3]; go(p, mids[m], o, depth + 1); go(mids[m], r, o, depth + 1); return }
    const up = (B[1] - A[1]) * (C2[0] - A[0]) - (B[0] - A[0]) * (C2[1] - A[1]) > 0
    up ? b.tri(flat(A), flat(B), flat(C2), q, k[0], k[1], k[2]) : b.tri(flat(A), flat(C2), flat(B), q, k[0], k[2], k[1])
  }
  for (let i = 1; i < pts.length - 1; i++) go(pts[0], pts[i], pts[i + 1], 0)
}
// What is left of a piece inside a round of radius r about (cx, cz).
function within2(pts, cx, cz, r, n = 36) {
  for (let i = 0; i < n && pts.length; i++) {
    const a = ((i + 0.5) * tau) / n, nx = cos(a), nz = sin(a), lim = r * cos(pi / n), d = (p) => (p[0] - cx) * nx + (p[1] - cz) * nz - lim, out = []
    pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length], e = d(p), f = d(q); if (e <= 0) out.push(p); if ((e < 0 && f > 0) || (e > 0 && f < 0)) { const t = e / (e - f); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } })
    pts = out
  }
  return pts
}
const crown = (x, z) => F + D.dish * (1 - (x * x + z * z) / (R * R))
// Squares and roundels in turn, a roundel in the middle, bands of pavonazzetto between. piece(points, layer, colour).
function pattern(b, piece) {
  const pitch = 13 * 0.2957 * (R / 21.72), p = (10 / 26) * pitch, N = 6, q = pitch - p
  const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], inside = (B) => B.every(([x, z]) => hypot(x, z) < R - 0.12), band = () => b.jit(mix(violet, vein, b.rand() * 0.4), 0.05)
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = i * pitch, z = j * pitch, tone = (i + 2 * N) % 2, at4 = (e) => box(x - e, x + e, z - e, z + e)
    for (const [B, c] of [[box(x + p, x + q, z - p, z + p), band()], [box(x - p, x + p, z + p, z + q), band()], [box(x + p, x + q, z + p, z + q), b.jit(violet, 0.04)]]) if (inside(B)) piece(B, 0, c)
    if (!inside(at4(p))) continue
    if ((i + j) % 2 === 0) { piece(at4(p), 0, b.jit(giallo, 0.07)); piece(range(18).map((k) => [x + cos((k * tau) / 18) * p * 0.8, z + sin((k * tau) / 18) * p * 0.8]), 1, b.jit(tone ? grey : porph, 0.05)) }
    else { piece(at4(p), 0, b.jit(tone ? porph : 0x8f8b86, 0.05)); piece(at4(p * 0.64), 1, band()) }
  }
}
function floorOf(b) {
  const y = (h) => (x, z) => crown(x, z) + h, P = (a, r) => [r * sin(a), r * cos(a)], n = 48
  for (let i = 0; i < n; i++) { const a = (i * tau) / n, c = ((i + 1) * tau) / n; lay(b, [P(a, R + 0.05), P(c, R + 0.05), P(c, R * 0.72), P(a, R * 0.72)], y(-0.01), violet); lay(b, [P(a, R * 0.72), P(c, R * 0.72), [0, 0]], y(-0.02), violet, false) }
  pattern(b, (pts, layer, color) => lay(b, pts, y(layer ? 0.026 : 0.012), color))
  // twenty-two drain holes under the eye
  for (let i = 0; i < 22; i++) { const inner = i < 8, a = inner ? (i * tau) / 8 : ((i - 8) * tau) / 14 + 0.1, r = inner ? 1.35 : 2.75; round(b, (u, v, h) => [sin(a) * r + u, crown(sin(a) * r + u, cos(a) * r - v) + h, cos(a) * r - v], 0, 0, 0.055, 0.04, 0x2a1a18, 1, 6) }
}
// The sun's round on the floor, a second skin a finger above it in the floor's own colours turned up; and the shaft of light, brightest at the eye.
const SUN = D.sun
function patchOf(b) {
  const z = SUN.at[1] - Z0, hot = (c, k) => { const q = mix(c, c, 0); return [Math.min(1.35, q[0] * k * 1.04 + 0.05), Math.min(1.3, q[1] * k + 0.04), Math.min(1.1, q[2] * k * 0.88 + 0.02)] }
  for (const [r, k, h] of [[SUN.radius + 0.09, 1.05, 0.036], [SUN.radius - 0.09, 1.42, 0.056]]) {
    lay(b, range(36).map((i) => [SUN.at[0] + cos((i * tau) / 36) * (r - 0.04), z + sin((i * tau) / 36) * (r - 0.04)]), (x, zz) => crown(x, zz) + h, hot(violet, k), false)
    pattern(b, (pts, layer, color) => { const q = within2(pts, SUN.at[0], z, r); if (q.length > 2) lay(b, q, (x, zz) => crown(x, zz) + h + 0.005 + layer * 0.005, hot(color, k), false) })
  }
}
function shaftOf(b) {
  const [ex, ey, ez] = SUN.eye, n = 32, rows = 6, P = (i, t) => { const a = (i * tau) / n, x = ex + (SUN.at[0] - ex) * t, z = ez + (SUN.at[1] - ez) * t; return [x + sin(a) * SUN.radius, ey + (F + 0.2 - ey) * t, z + cos(a) * SUN.radius] }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const k = (t) => 0.046 * (1 - t) ** 1.1 + 0.008, c = [1, 0.86, 0.6]; b.quad(P(i, j / rows), P(i + 1, j / rows), P(i + 1, (j + 1) / rows), P(i, (j + 1) / rows), c, k(j / rows), k(j / rows), k((j + 1) / rows), k((j + 1) / rows)) }
}
const LOW = D.order, TOP = D.top, ATTIC = R - TOP // column height, cornice height, attic height (above the floor)
const gapA = 3.2 / R // the door's and the great recess's half width as an angle
function beam(b, a0, a1, n) { // architrave, porphyry frieze and cornice, from angle a0 to a1
  const y = (t) => wallY(LOW + t), r = R - 0.13, H = TOP - LOW
  const p = [[R + 0.95, y(0), 0.5], [r, y(0), 0.72], [r, y(0.26)], [r - 0.05, y(0.26)], [r - 0.05, y(0.56)], [r - 0.14, y(0.64)], [r - 0.01, y(0.68), 0.85], [r - 0.01, y(1.26)], [r - 0.12, y(1.32), 0.6], [r - 0.2, y(1.5), 0.42], [r - 0.62, y(1.56), 0.5], [r - 0.66, y(H - 0.22)], [r - 0.8, y(H - 0.04)], [R + 0.05, y(H)]]
  b.lathe(p, n, [pale, marble, trim, marble, pale, pale, porph, marble, pale, pale, marble, trim, marble], a1, a0)
  const m = Math.max(1, Math.round(((a1 - a0) * R) / 0.66)); modillions(b, IN(r - 0.2), -a1, -a0, y(1.42), m, 0.2, 0.36, 1 / R, marble)
  for (const a of [a0, a1]) for (let i = 0; i < p.length - 1; i++) b.both(() => { const Q = ([q, v], o = q) => [o * sin(a), v, o * cos(a)]; b.quad(Q(p[i]), Q(p[i + 1]), Q(p[i + 1], R + 0.3), Q(p[i], R + 0.3), marble) })
}
// Mars and Venus share the great recess, Caesar stands right of the door as you come in (Dio names these three), and five recesses are left for the other five planets.
// Purple veins on an ivory shaft, r at the foot: short slanting streaks round it.
function veins(b, r) { for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1.0 + i * 0.36, w = 0.34 + b.rand() * 0.3, q = r * (1 - 0.14 * ((y - 0.42) / 7)) + 0.012, up = 0.3 + b.rand() * 0.35, P = (t, h) => [q * sin(a + t * w), y + t * up + h, q * cos(a + t * w)]; for (let j = 0; j < 2; j++) b.quad(P(j - 1, 0), P(j, 0), P(j, 0.07), P(j - 1, 0.07), mix(vein, 0x6d4a68, 0.45)) } }
const GODS = { 1: 'caesar', 2: 'sun', 3: 'jupiter', 5: 'saturn', 6: 'moon', 7: 'mercury' }
function recess(b, k) { // two columns in the opening, a wall behind, a god between two lamps
  const w = D.open, J = sqrt(R * R - w * w), round1 = k === 2 || k === 6, hi = wallY(LOW) + 0.05, stone = k % 2 ? giallo : ivory, back = k % 2 ? violet : giallo // yellow in the four corners, veined ivory in the two half-round ones
  const path = round1 ? range(9).map((i) => { const a = (i * pi) / 8; return [cos(a) * w, J + sin(a) * (D.deep - J)] }) : [[w, J], ...range(5).map((i) => { const a = ((2 - i) / 2) * asin(w / D.deep) * 1.0; return [sin(a) * D.deep, cos(a) * D.deep] }), [-w, J]]
  at(b, k * E, 0, 0, () => {
    const strip = (v0, v1, color, h = 0, ka = 1, kb = 1) => { for (let i = 0; i < path.length - 1; i++) { const [x, z] = path[i], [X, Z] = path[i + 1], l = hypot(X - x, Z - z), n = [-(Z - z) / l, (X - x) / l], P = (x, z, v) => [x + (n[0] * h), v, z + n[1] * h]; b.quad(P(x, z, v0), P(X, Z, v0), P(X, Z, v1), P(x, z, v1), b.jit(color, 0.05), ka, ka, kb, kb) } }
    strip(F, F + 0.7, marble, 0, 0.85); strip(F + 0.7, F + 1.0, green); strip(F + 1.0, F + 5.1, mix(back, k % 2 ? vein : honey, 0.35), 0, 0.95, 0.9); strip(F + 5.1, F + 5.6, porph, 0, 0.9, 0.85); strip(F + 5.6, hi, mix(k % 2 ? giallo : violet, marble, 0.4), 0, 0.9, 0.55)
    for (let i = 0; i < path.length - 1; i++) { const [x, z] = path[i], [X, Z] = path[i + 1]; b.tri([0, hi, J], [X, hi, Z], [x, hi, z], dim(pale, 0.62)) }
    { const a = k * E, turn = ([x, z]) => [x * cos(a) + z * sin(a), z * cos(a) - x * sin(a)], back2 = (x, z) => F + 0.004; b.at(0, 0, 0, () => { for (let i = 0; i < path.length - 1; i++) lay(b, [[0, J - 0.4], path[i], path[i + 1]].map(turn), back2, b.jit(violet, 0.03)) }, -a) }
    panel(b, (u, v, h) => [u, F + h, 18.9 - v], -2.9, 2.9, -0.75, 0.75, 0.02, k % 2 ? green : porph); panel(b, (u, v, h) => [u, F + h, 18.9 - v], -2.6, 2.6, -0.45, 0.45, 0.035, giallo)
    for (const s of [-1, 1]) at(b, s * D.split, D.ring, F, () => { column(b, 0.44, LOW, stone, { base: 0.42, cap: 1.02, fluted: true }); if (stone === ivory) veins(b, 0.44) })
    // statue on its base
    b.at(0, F, D.deep - 0.95, () => { b.box(0, 0, 0, 1.7, 0.2, 1.4, marble); b.box(0, 0.2, 0, 1.4, 1.05, 1.1, k % 2 ? porph : green); b.box(0, 1.25, 0, 1.62, 0.18, 1.32, marble, 'fblrtd'); b.at(0, 1.43, 0, () => god(b, marble, pale, [porph, 0x2f6f8c, 0xc98a2e][k % 3], GODS[k]), 0, 3.3) }, pi)
    for (const s of [-1, 1]) b.at(s * 2.35, F, D.deep - 1.15, () => candle(b, 2.2))
  })
  for (const s of [-1, 1]) { const a = k * E, x = s * 2.35, z = D.deep - 1.3; lamp(b, x * cos(a) + z * sin(a), F + 2.5, Z0 + z * cos(a) - x * sin(a), 5.5, 0.8) }
}
function shrine(b, i) { // one of the eight small shrines on the piers; the two sides mirror each other, curved gables by the door, pointed ones by the great recess
  const j = i < D.sides / 2 ? i : D.sides - 1 - i, tri = j % 2, c = 0x96303c, w = 1.55, d = 1.35, h = 3.3, y0 = 1.25
  at(b, (i + 0.5) * E, R, F, () => {
    b.box(0, 0, d / 2 - 0.1, 2 * w + 0.35, 0.22, d + 0.5, marble, 'flrt'); b.box(0, 0.22, d / 2 - 0.15, 2 * w, y0 - 0.4, d + 0.1, violet, 'flr'); b.box(0, y0 - 0.18, d / 2 - 0.12, 2 * w + 0.22, 0.18, d + 0.3, marble, 'flrtd')
    b.box(0, 0.42, d + 0.0, 2 * w - 0.7, 0.45, 0.04, green, 'f')
    for (const s of [-1, 1]) { b.at(s * (w - 0.3), y0, d - 0.3, () => column(b, 0.2, h, c, { base: 0.2, cap: 0.5, sides: 9, simple: true })); b.box(s * (w - 0.3), y0, 0.1, 0.4, h, 0.24, c, 'flr') }
    b.box(0, y0 + h, d / 2 - 0.1, 2 * w - 0.05, 0.42, d + 0.15, marble, 'flrd'); b.box(0, y0 + h + 0.42, d / 2 - 0.1, 2 * w + 0.35, 0.16, d + 0.55, pale, 'flrtd')
    const y = y0 + h + 0.58, z = d + 0.12, e = w + 0.17
    if (tri) { const t = 0.95; b.tri([-e, y, z - 0.18], [e, y, z - 0.18], [0, y + t, z - 0.18], porph); for (const s of [-1, 1]) { bar(b, (u, v, o) => [u, v, z - 0.18 + o], s * e, y + 0.06, 0, y + t + 0.02, 0.2, 0.2, marble); const q = [[s * (e + 0.05), y + 0.1, -0.1], [s * (e + 0.05), y + 0.1, z], [0, y + t + 0.12, z], [0, y + t + 0.12, -0.1]]; if (s > 0) q.reverse(); b.quad(...(s > 0 ? [q[2], q[1], q[0], q[3]].reverse() : q), pale) } }
    else { const r = 2.05, dy = sqrt(r * r - e * e), n = 8, a0 = asin(e / r), P = (j, q) => { const a = -a0 + (2 * a0 * j) / n; return [sin(a) * q, y - dy + cos(a) * q] }; for (let j = 0; j < n; j++) { const [x, v] = P(j, r - 0.18), [X, V2] = P(j + 1, r - 0.18), [p, q] = P(j, r), [p2, q2] = P(j + 1, r); b.tri([0, y, z - 0.18], [X, V2, z - 0.18], [x, v, z - 0.18], green); b.quad([x, v, z], [X, V2, z], [p2, q2, z], [p, q, z], marble); b.quad([p, q, z], [p2, q2, z], [p2, q2, -0.1], [p, q, -0.1], pale); b.quad([x, v, z - 0.18], [X, V2, z - 0.18], [X, V2, z], [x, v, z], dim(marble, 0.6)) } }
    // the niche itself and a figure in it
    for (const [e, v0, v1, z, col, lo, hi] of [[1.05, y0, y0 + h, 0.03, violet, 0.7, 0.42], [0.75, y0 + 0.1, y0 + h * 0.5, 0.07, tri ? green : porph, 0.75, 0.9], [0.75, y0 + h * 0.5, y0 + h - 0.35, 0.07, tri ? green : porph, 0.9, 0.4]]) b.quad([-e, v0, z], [e, v0, z], [e, v1, z], [-e, v1, z], col, lo, lo, hi, hi); b.quad([-w + 0.1, y0 + h - 0.01, 0.05], [w - 0.1, y0 + h - 0.01, 0.05], [w - 0.1, y0 + h - 0.01, d], [-w + 0.1, y0 + h - 0.01, d], dim(marble, 0.45))
    b.at(0, y0, 0.5, () => { b.box(0, 0, 0, 0.8, 0.22, 0.6, marble); b.at(0, 0.22, 0, () => god(b, marble, [pale, marble][i % 2], [porph, green, 0x2f6f8c, honey][i % 4], i % 4 === 1 ? 'venus' : 'consul'), 0, 2.35) })
  }, pi)
}
function lower(b) {
  const map = IN(R), k = 1 / R, w = D.open / R, hi = wallY(LOW)
  for (let i = 0; i < D.sides; i++) {
    const c = -(i + 0.5) * E, lo = i === 0 || i === D.sides - 1 || i === D.sides / 2 - 1 || i === D.sides / 2 // piers beside the door and the great recess reach a little further
    const l = c - E / 2 + (i === D.sides - 1 || i === D.sides / 2 - 1 ? gapA : w), r = c + E / 2 - (i === 0 || i === D.sides / 2 ? gapA : w), S = (v0, v1, col, o) => skin(b, map, l, r, F + v0, F + v1, col, { du: 0.075, ...o })
    S(0, 0.75, marble, { foot: 0.85 }); S(0.75, 0.98, green, { dv: 1 }); S(0.98, 5.7, mix(violet, marble, 0.35), { dv: 1.6, vary: 0.05 }); S(5.7, 5.95, porph, { dv: 1 }); S(5.95, LOW, mix(giallo, marble, 0.35), { dv: 1.3, vary: 0.05 })
    for (const s of [-1, 1]) {
      const e = s < 0 ? l : r, x = (m) => e - s * m * k, u = [x(1.15), x(2.05)].sort((p, q) => p - q)
      const p = map(x(0.5), 0, 0); b.at(p[0], F, p[2], () => pilaster(b, 0.86, LOW, 0.2, (i < D.sides / 2 ? i : D.sides - 1 - i) % 2 ? giallo : violet, marble, { base: 0.42, capH: 1.0, flutes: 4 }), Math.atan2(-p[0], -p[2]))
      framed(b, map, u[0], u[1], F + 1.25, F + 3.3, green, giallo, { k, t: 0.13 }); framed(b, map, u[0], u[1], F + 3.55, F + 5.45, porph, violet, { k, t: 0.13 })
    }
    for (let j = -2; j <= 2; j++) { const u = c + j * 0.98 * k; framed(b, map, u - 0.4 * k, u + 0.4 * k, F + 6.95, F + 8.1, j % 2 ? green : porph, j % 2 ? violet : marble, { k, t: 0.12 }) }
    for (const s of [-1, 1]) round(b, map, c + s * 1.95 * k, F + 6.45, 0.34, 0.06, porph, k, 12)
  }
}
function attic(b) {
  const map = IN(R), k = 1 / R, y0 = TOP, y1 = R, base = 0.95, ww = 0.72, sill = y0 + 1.6, head = y0 + 4.35, uA = asin(3.8 / R)
  // sixteen openings: fourteen windows, and the two arches; four small porphyry pilasters between each pair: 16 x 4 = 64
  const wins = range(16).filter((i) => i % 8).map((i) => (i * tau) / 16), holes = wins.map((a) => [a - ww * k, a + ww * k, F + sill, F + head])
  for (const [a0, a1] of [[uA, pi - uA], [pi + uA, tau - uA]]) { const o = { holes: holes.filter((q) => q[0] > a0 && q[1] < a1), du: 0.1 }; skin(b, map, a0, a1, F + y0, F + y0 + base, marble, o); skin(b, map, a0, a1, F + y0 + base, F + y1 - 0.55, mix(marble, violet, 0.5), { ...o, dv: 2.2 }) }
  for (const a of wins) {
    const blind = Math.round((a / tau) * 16) % 2, q = (u, v, h) => map(a + u * k, F + v, h) // over the shrines the windows are blind
    for (const [p, r, s, t] of [[-ww, -ww, 0, 1], [ww, ww, 1, 0]]) b.quad(q(p, sill, -0.5 * s), q(r, sill, -0.5 * t), q(r, head, -0.5 * t), q(p, head, -0.5 * s), pale)
    b.quad(q(-ww, sill, 0), q(ww, sill, 0), q(ww, sill, -0.5), q(-ww, sill, -0.5), marble); b.quad(q(-ww, head, -0.5), q(ww, head, -0.5), q(ww, head, 0), q(-ww, head, 0), dim(pale, 0.7))
    b.lit(blind ? 0 : 1.1, () => panel(b, q, -ww, ww, sill, head, -0.5, blind ? dim(night, 0.7) : 0x5a3a28))
    for (let i = 1; i < 4; i++) panel(b, q, -ww + (i * ww) / 2 - 0.045, -ww + (i * ww) / 2 + 0.045, sill, head, -0.38, gilt)
    for (let j = 1; j < 6; j++) panel(b, q, -ww, ww, sill + ((head - sill) * j) / 6 - 0.04, sill + ((head - sill) * j) / 6 + 0.04, -0.36, gilt)
    for (const s of [-1, 1]) bar(b, q, s * (ww + 0.13), sill, s * (ww + 0.13), head, 0.26, 0.1, marble); bar(b, q, -ww - 0.3, head + 0.14, ww + 0.3, head + 0.14, 0.28, 0.14, marble); bar(b, q, -ww - 0.3, sill - 0.1, ww + 0.3, sill - 0.1, 0.2, 0.14, marble)
    framed(b, q, -ww, ww, head + 0.42, y1 - 0.75, porph, violet, { t: 0.1 })
  }
  for (let g = 0; g < 16; g++) {
    // the free wall between two openings; beside the arches it is narrower
    const near = g % 8 === 0 ? 1 : g % 8 === 7 ? -1 : 0, a = (g * tau) / 16, l = near === 1 ? a + uA + 0.01 : a + (ww + 0.36) * k, r = near === -1 ? a + tau / 16 - uA - 0.01 : a + tau / 16 - (ww + 0.36) * k, W4 = (r - l) / k, step = W4 / 4, pw = Math.min(0.36, step * 0.42)
    for (let j = 0; j < 4; j++) { const m = l + (j + 0.5) * step * k, q = (u, v, h) => map(m + u * k, F + v, h); bar(b, q, 0, y0 + base + 0.05, 0, y1 - 1.25, pw, 0.1, porph); bar(b, q, 0, y1 - 1.22, 0, y1 - 0.72, pw * 1.5, 0.15, marble); bar(b, q, 0, y0 + base, 0, y0 + base + 0.25, pw * 1.4, 0.14, marble) }
    for (let j = 0; j < 3; j++) { const m = l + (j + 1) * step * k, q = (u, v, h) => map(m + u * k, F + v, h), e = (step - pw) / 2 - 0.1; if (e < 0.12) continue; framed(b, q, -e, e, y0 + base + 0.35, y0 + 3.4, j % 2 ? green : giallo, j % 2 ? giallo : violet, { t: 0.09 }); framed(b, q, -e, e, y0 + 3.6, y1 - 1.35, j % 2 ? porph : green, marble, { t: 0.09 }); if (e > 0.3) round(b, q, 0, y0 + 2.6, e * 0.55, 0.1, porph, 1, 8) }
  }
  // the two great arches, cut up into the attic
  for (const [c, z] of [[0, 1], [pi, -1]]) { const m = (x, v, h) => map(c + asin(Math.max(-1, Math.min(1, x / R))), v, h); over(b, m, 3.2, F + TOP, 3.8, F + y1 - 0.55, mix(marble, violet, 0.4), 22); arch(b, m, 3.2, 0.55, F + TOP, marble, { n: 17, h: 0.16, other: pale }); for (const s of [-1, 1]) round(b, m, s * 2.95, F + y1 - 1.5, 0.42, 0.07, porph, 1, 10) }
  // the cornice under the dome
  const y = F + y1
  b.lathe([[R, y - 0.6, 0.7], [R - 0.12, y - 0.52], [R - 0.12, y - 0.36, 0.7], [R - 0.42, y - 0.28, 0.75], [R - 0.46, y - 0.08], [R + 0.3, y]], 72, [marble, pale, trim, marble, marble], tau, 0)
  modillions(b, IN(R - 0.12), 0, tau, y - 0.48, 112, 0.16, 0.24, k, marble)
}
function vault(b) { // five rings of 28 coffers, each cut upwards so you see into it from the floor; the smooth zone; the eye
  const cy = F + R, n = D.coffers, cell = tau / n, conc = [0.94, 0.86, 0.68], S = (u, e, d) => { const r = (R + d) * cos(e); return [-r * sin(u), cy + (R + d) * sin(e), r * cos(u)] }
  const eyeE = Math.acos(D.eye / R), els = [0.072]
  for (let i = 0; i < D.rows; i++) { let q = els[i]; for (let t = 0; t < 6; t++) q = els[i] + cell * cos((els[i] + q) / 2) * 0.99; els.push(q) }
  for (let i = 0; i < n; i++) b.quad(S((i - 0.5) * cell, -0.012, 0), S((i + 0.5) * cell, -0.012, 0), S((i + 0.5) * cell, els[0], 0), S((i - 0.5) * cell, els[0], 0), conc)
  for (let row = 0; row < D.rows; row++) for (let i = 0; i < n; i++) {
    const m = i * cell, e0 = els[row], e1 = els[row + 1], h = (e1 - e0) / 2, mid = (e0 + e1) / 2, deep = row === D.rows - 1 ? 3 : 4 // the top ring has one step fewer
    const sq = (f, d, up) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => S(m + (x * f * cell) / 2, mid + (y * f + up) * h, d))
    const ringed = (A, B, c, ks) => { for (let j = 0; j < 4; j++) { const t = (j + 1) % 4; b.quad(A[j], A[t], B[t], B[j], c, ks[j], ks[j], ks[j], ks[j]) } }
    const tone = b.jit(conc, 0.035), f = [0.77, 0.6, 0.45, 0.31], step = 0.14
    ringed(sq(1, 0, 0), sq(f[0], 0, 0), tone, [1, 1, 1, 1])
    for (let q = 0; q < deep; q++) {
      const up = 0.045 * q, dn = step * (q + 1), c = dim(conc, 1 - 0.05 * q)
      ringed(sq(f[q], step * q, up), sq(f[q] - 0.02, dn, up + 0.02), c, [0.98, 0.8, 0.62, 0.8]) // light from the eye: the lower lip bright, the upper lip dark
      if (q < deep - 1) ringed(sq(f[q] - 0.02, dn, up + 0.02), sq(f[q + 1], dn, 0.045 * (q + 1)), c, [0.94, 0.9, 0.84, 0.9])
      else { b.quad(...sq(f[q] - 0.02, dn, up + 0.02), night) }
    }
    const e = mid + 0.05 * deep * h, d = step * deep - 0.03, sz = f[deep - 1] * cell * R * cos(mid) * 0.44, star = range(16).map((j) => { const a = (j * tau) / 16, r = sz * (j % 2 ? 0.46 : 1); return [cos(a) * r, sin(a) * r] })
    for (let j = 0; j < 16; j++) { const o = (q, l) => S(m - q[0] / (R * cos(e)), e + q[1] / R, d - l); b.tri(o([0, 0], 0.1), o(star[(j + 1) % 16], 0), o(star[j], 0), j % 2 ? gilt : dim(gilt, 0.8)) }
  }
  const last = els.at(-1), rows = 5
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const p = last + ((eyeE - last) * j) / rows, q = last + ((eyeE - last) * (j + 1)) / rows; b.quad(S((i - 0.5) * cell, p, 0), S((i + 0.5) * cell, p, 0), S((i + 0.5) * cell, q, 0), S((i - 0.5) * cell, q, 0), b.jit(conc, 0.02)) }
  const yE = cy + sqrt(R * R - D.eye ** 2)
  b.lathe([[D.eye + 0.5, yE - 0.12, 0.8], [D.eye + 0.42, yE - 0.24], [D.eye + 0.12, yE - 0.2], [D.eye - 0.03, yE - 0.02]], 40, gilt, tau, 0)
}
function wayIn(b) { // from the room to the back of the doors
  const w = 3.2, J = sqrt(R * R - w * w), z1 = D.doorIn, sp = F + TOP, f = D.frame, hi = F + D.frameHigh
  for (const s of [-1, 1]) {
    const m = (u, v, h) => [s * (w - h), v, (J + z1) / 2 + s * u], l = (z1 - J) / 2
    skin(b, m, -l, l, F, F + 0.75, marble, { du: 1.5 }); skin(b, m, -l, l, F + 0.75, sp - 1.9, mix(violet, marble, 0.3), { du: 1.5, vary: 0.05 }); skin(b, m, -l, l, sp - 1.9, sp, marble, { du: 1.5 })
    framed(b, m, -l + 0.4, l - 0.4, F + 1.2, F + 4.2, green, giallo, { t: 0.2 }); framed(b, m, -l + 0.4, l - 0.4, F + 4.6, F + 7.8, porph, violet, { t: 0.2 })
    for (const [y, h, o] of [[sp - 1.95, 0.2, 0.16], [sp - 0.35, 0.35, 0.4]]) b.box(s * (w - o / 2), y, (J + z1) / 2, o, h, 2 * l, pale, s > 0 ? 'ltdb' : 'rtdb')
    b.box(s * (w - 0.03), sp - 1.55, (J + z1) / 2, 0.06, 0.9, 2 * l, porph, s > 0 ? 'l' : 'r')
  }
  for (let i = 0; i < 14; i++) { const a = (i * pi) / 14, c = ((i + 1) * pi) / 14, P = (t, z) => [cos(t) * w, sp + sin(t) * w, z ?? sqrt(R * R - (cos(t) * w) ** 2) - 0.02]; b.quad(P(a, z1), P(a), P(c), P(c, z1), i % 2 ? pale : marble); b.tri([0, sp, z1], P(c, z1), P(a, z1), pale) }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const a = ((i + 0.5) * pi) / 5, z = 17.9 + j * 2.05, P = (t, e, r) => [cos(a + t) * r, sp + sin(a + t) * r, z + e]; b.quad(P(-0.2, 0.7, w - 0.04), P(-0.2, -0.7, w - 0.04), P(0.2, -0.7, w - 0.04), P(0.2, 0.7, w - 0.04), dim(pale, 0.72)); b.quad(P(-0.1, 0.35, w - 0.07), P(-0.1, -0.35, w - 0.07), P(0.1, -0.35, w - 0.07), P(0.1, 0.35, w - 0.07), gilt) }
  const d = (u, v, h) => [-u, v, z1 - h]
  skin(b, d, -w, w, F, sp, mix(marble, violet, 0.3), { holes: [[-f, f, 0, hi]], du: 1.5 })
  for (const s of [-1, 1]) b.box(s * (f + 0.2), F, z1 - 0.07, 0.4, D.frameHigh, 0.14, pale, 'blr'); b.box(0, hi, z1 - 0.1, 2 * f + 1.1, 0.5, 0.2, pale, 'blrtd')
  for (let i = 0; i < 4; i++) b.quad([-w, F + 0.003, z1 + ((J - 0.5 - z1) * i) / 4], [-w, F + 0.003, z1 + ((J - 0.5 - z1) * (i + 1)) / 4], [w, F + 0.003, z1 + ((J - 0.5 - z1) * (i + 1)) / 4], [w, F + 0.003, z1 + ((J - 0.5 - z1) * i) / 4], b.jit(violet, 0.04))
  { const g = (u, v, h) => [u, F + h, 18.9 - v]; panel(b, g, -1.6, 1.6, -1.6, 1.6, 0.02, giallo); round(b, g, 0, 0, 1.25, 0.034, porph, 1, 18) }
  for (const s of [-1, 1]) b.at(s * D.door, F, z1 - 0.05, () => leaf(b), s > 0 ? pi / 2 + 0.06 : pi / 2 - 0.06)
}
// One bronze door leaf, hinged at the origin and reaching along +x, both faces worked.
function leaf(b) {
  const w = D.door, h = D.doorHigh - 0.04
  b.box(w / 2, 0.03, 0, w, h - 0.03, 0.14, bronze, 'fblrt')
  for (const f of [1, -1]) for (const [v0, v1] of [[0.35, 2.0], [2.35, 3.5], [3.85, 5.55]]) { b.box(w / 2, v0, f * 0.09, w - 0.36, v1 - v0, 0.05, dim(bronze, 0.72), f > 0 ? 'flrtd' : 'blrtd'); b.at(w / 2, (v0 + v1) / 2, f * 0.115, () => b.relief(range(8).map((k) => [cos((k * tau) / 8) * 0.3, sin((k * tau) / 8) * 0.3]), 0.09, gilt), f > 0 ? 0 : pi) }
  for (const f of [1, -1]) for (const y of [0.18, 2.17, 3.67, 5.72]) for (let i = 0; i < 4; i++) b.at(0.2 + (i * (w - 0.4)) / 3, y, f * 0.07, () => b.relief([[0.05, -0.05], [0.05, 0.05], [-0.05, 0.05], [-0.05, -0.05]], 0.05, gilt), f > 0 ? 0 : pi)
}
function greatRecess(b) { // opposite the door: a half dome, two free columns under their own piece of beam, Mars and Venus
  const w = 3.2, J = sqrt(R * R - w * w), sp = F + TOP, n = 14, r = w
  b.at(0, 0, 0, () => {
    const P = (a, q, y) => [cos(a) * q, y, J + sin(a) * q], strip = (v0, v1, c, h = 0) => { for (let i = 0; i < n; i++) b.quad(P((i * pi) / n, r - h, v0), P(((i + 1) * pi) / n, r - h, v0), P(((i + 1) * pi) / n, r - h, v1), P((i * pi) / n, r - h, v1), b.jit(typeof c === 'function' ? c(i) : c, 0.04)) }
    strip(F, F + 0.75, marble); strip(F + 0.75, F + 1.0, green); strip(F + 1, F + 5.6, (i) => (i % 3 === 1 ? violet : giallo)); strip(F + 5.6, F + 5.9, porph); strip(F + 5.9, sp - 1.9, (i) => (i % 3 === 1 ? marble : violet)); strip(sp - 1.9, sp - 1.3, marble); strip(sp - 1.3, sp - 0.55, porph); strip(sp - 0.55, sp, marble)
    b.at(0, sp, J, () => b.lathe([[r, -0.4, 0.7], [r - 0.34, -0.2], [r - 0.34, 0], [r, 0.03]], 14, marble, pi / 2, -pi / 2))
    for (let i = 0; i < n; i++) { b.at(0, 0, 0, () => { const t = ([x, , z]) => [-x, -z]; lay(b, [[0, 0.45 - J], t(P((i * pi) / n, r, 0)), t(P(((i + 1) * pi) / n, r, 0))], () => F + 0.004, b.jit(violet, 0.03)) }, pi); for (let j = 0; j < 5; j++) { const S = (i2, u) => P((i2 * pi) / n, r * cos((u * pi) / 10), sp + r * sin((u * pi) / 10)), k = (u) => 0.78 + 0.05 * u; b.quad(S(i, j), S(i + 1, j), S(i + 1, j + 1), S(i, j + 1), b.jit(pale, 0.02), k(j), k(j), k(j + 1), k(j + 1)) } }
    { const g = (u, v, h) => [u, F + h, J + 0.7 - v]; panel(b, g, -1.9, 1.9, -0.9, 0.9, 0.02, porph); panel(b, g, -1.6, 1.6, -0.6, 0.6, 0.034, giallo) }
    b.at(0, F, J + 1.75, () => { b.box(0, 0, 0, 3.5, 0.25, 1.8, marble); b.box(0, 0.25, 0, 3.1, 1.2, 1.4, porph); b.box(0, 1.45, 0, 3.4, 0.22, 1.7, marble, 'fblrtd'); for (const s of [-1, 1]) b.at(s * 0.9, 1.67, 0, () => god(b, marble, s > 0 ? pale : pale, s > 0 ? 0x8c2430 : 0x2f6f8c, s > 0 ? 'mars' : 'venus'), -s * 0.22, s > 0 ? [-3.9, 3.9, 3.9] : 3.65) }, pi)
    for (const s of [-1, 1]) {
      const a = s * 0.245, q = D.room * 0.925
      at(b, a, q, F, () => { column(b, 0.46, LOW, ivory, { base: 0.42, cap: 1.02, fluted: true }); veins(b, 0.46) })
      const y = F + LOW, H = TOP - LOW
      at(b, a, 0, y, () => { const z = q - 0.5, zb = R + 0.1; for (const [y0, y1, o, c] of [[0, 0.62, 0, marble], [0.62, 1.28, -0.04, porph], [1.28, 1.52, 0.1, pale], [1.52, H, 0.36, marble]]) b.box(0, y0, (z - o + zb) / 2, 1.0 + 2 * o, y1 - y0, zb - z + o, c, 'blrtd'); b.at(0, H, q, () => { b.box(0, 0, 0, 0.9, 0.3, 0.8, marble); b.at(0, 0.3, 0, () => eagleTop(b), pi) }) })
      b.at(s * 2.55, F, J + 0.5, () => candle(b, 2.4))
    }
  }, pi)
}
const eagleTop = (b) => b.at(0, 1.05, 0, () => { eagleBody(b) }, 0, 1.15) // a gilded eagle over each free column
function eagleBody(b) { b.both(() => { b.relief([[0.17, -0.9], [0.24, -0.2], [0.12, 0.3], [-0.12, 0.3], [-0.24, -0.2], [-0.17, -0.9]], 0.24, gilt); b.blob(0.03, 0.42, 0.08, 0.13, 0.14, 0.15, gilt, 6); for (const s of [-1, 1]) b.relief(s > 0 ? [[0.62, 0.52], [0.2, 0.25], [0.18, -0.25], [0.5, -0.35]] : [[-0.5, -0.35], [-0.18, -0.25], [-0.2, 0.25], [-0.62, 0.52]], 0.12, dim(gilt, 0.86), 0.7) }) }
const within = (b) => {
  b.at(0, 0, Z0, () => {
    floorOf(b); lower(b)
    for (let k = 1; k < D.sides; k++) if (k !== D.sides / 2) recess(b, k)
    for (let i = 0; i < D.sides; i++) shrine(b, i)
    beam(b, gapA, pi - gapA, 42); beam(b, pi + gapA, tau - gapA, 42)
    greatRecess(b); attic(b); vault(b); wayIn(b)
  })
  for (const s of [-1, 1]) { lamp(b, s * 2.55, F + 2.7, Z0 - 17.4, 7, 1) }
  for (const s of [-1, 1]) for (const a of [0.27, pi - 0.42]) { const r = R - 1.15, x = s * r * sin(a), z = r * cos(a); b.at(x, F, Z0 + z, () => candle(b, 2.6)); lamp(b, x, F + 2.9, Z0 + z, 6, 0.9) }
}
// The doors shut and the eye dark: draw this instead of `within` while the room is not loaded.
const shut = (b) => b.at(0, 0, Z0, () => { for (const s of [-1, 1]) b.at(s * D.door, F, (D.doorIn + D.doorOut) / 2, () => leaf(b), 0, [-s, 1, 1]); b.lathe([[0, F + 2 * R - 0.9], [D.eye + 0.02, F + 2 * R - 0.9], [D.eye + 0.02, F + 2 * R - 0.3]], 32, 0x3b2a24, tau, 0); const c = 0x2a1a14, w = D.frame, z = D.doorIn, d = z - 0.7, h = F + D.frameHigh; b.both(() => { b.quad([-w, F, d], [w, F, d], [w, h, d], [-w, h, d], c); b.quad([-w, h, d], [w, h, d], [w, h, z + 0.02], [-w, h, z + 0.02], c); b.quad([-w, F, z + 0.02], [w, F, z + 0.02], [w, F, d], [-w, F, d], c); for (const s of [-1, 1]) b.quad([s * w, F, d], [s * w, F, z + 0.02], [s * w, h, z + 0.02], [s * w, h, d], c) }) })
// A strip of the forecourt's travertine, only to stand the building on in the gallery.
const paving = (b) => { for (let i = 0; i < 27; i++) for (let j = 0; j < 10; j++) { const x = -27 + 2 * i, z = 33.1 + 2 * j; if (abs(x + 1) < 15.6 && j < 1) continue; b.box(x + 1, -0.03, z + 1, 1.95, 0.05, 1.95, b.jit(0xdcc497, 0.06), 't') } b.quad([-27, -0.02, 53.1], [27, -0.02, 53.1], [27, -0.02, 33.1], [-27, -0.02, 33.1], 0x9d8156) }
export default {
  id: 'pantheon', kind: 'grand', name: 'Pantheon', sub: 'Field of Mars, as finished about AD 125', notes: [
    { kind: 'known', text: 'A perfect ball would fit inside: the room is as high as it is wide, 43.4 metres in reality. Five rings of 28 coffers lead up to an open eye 9 metres across.' },
    { kind: 'known', text: 'Sixteen columns, each shaft a single piece of Egyptian granite nearly 12 metres long: grey in front, pink behind.' },
    { kind: 'known', text: 'The letters name Marcus Agrippa, who built the first Pantheon here about 27 BC. This one went up under Trajan and Hadrian, and kept his name.' },
    { kind: 'known', text: 'The floor is slightly domed, so the rain that falls through the eye runs away. There are 22 small drain holes.' },
    { kind: 'likely', text: 'A second pediment is traced on the block above the porch. The porch was probably planned with taller columns, which never came.' },
    { kind: 'likely', text: 'Bronze tiles covered the dome until the emperor Constans II carried them off in AD 663. The upper wall inside follows pictures made before it was changed in the 1750s.' },
    { kind: 'likely', text: 'The round of light just inside the door belongs to midday in late spring and summer. In January the midday sun falls on the dome instead, high above the door.' },
    { kind: 'guessed', text: 'Which gods stood where. Cassius Dio names Mars, Venus and Julius Caesar inside; one scholar puts all three together opposite the door. The other planets are a modern idea.' },
    { kind: 'guessed', text: 'The eagle in its wreath, and the stars in the coffers. Holes in the pediment show that bronze hung there; what it was, and what the coffers held, is lost.' },
    { kind: 'guessed', text: 'That the whole roof shone gold. The bronze ring still in place around the eye is gilded, so we gilded the tiles too; no ancient writer we found says it.' },
    { kind: 'guessed', text: 'The bare brick at the top of the drum. Stucco or marble may have covered all of it; one storey is left open so you can see the arches that carry the weight.' },
    { kind: 'guessed', text: 'Six steps to the porch. The books say seven, or five; six are comfortable at this size.' },
  ],
  pieces: { outside: { w: 45, d: 66, h: 36, versions: ['near', 'mid', 'far'], cell: 0.4, draw: outside }, within: { w: 41, d: 45, h: 36, versions: ['near'], cell: 0.4, reach: 11, ground: 0, draw: within }, sunlight: { versions: ['near'], strength: 0.001, draw: (b) => b.at(0, 0, Z0, () => patchOf(b)) }, shaft: { versions: ['near'], strength: 0.001, draw: shaftOf }, shut: { versions: ['near'], draw: shut }, paving: { versions: ['near'], ground: 0.2, draw: paving } },
}
