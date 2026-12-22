// The thermopolium: four snack bars and taverns, open to the street over a masonry counter. Sources and guesses: sources/thermopolium.md.
import { P, C, dim, rgb, pi, lamp, shop, door, pitched, slope, awning, wallLamp, fleck, bar, casement as win, oldFace, dado, patch, washing, ridge, pier, lean } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const RAW = 0xb07c4c, RED = 0xa8321f, WASH = 0xb8452c, OCHRE = 0xe3a63c, GREEN = 0x6f7d3e, CREAM = [0.98, 0.88, 0.66], INK = 0x3a211a, TOP = 0xe9dcc0
// Broken marble: mostly white and grey, with yellow (Numidia), green (Euboea), purple (Phrygia, Teos) and pink (Chios).
const MARBLE = [0xf3e8d2, 0xe6d8bd, 0xf3e8d2, 0xaeb0ad, 0x8f9696, 0xe2ab3f, 0x7f9f7a, 0x8a3b3c, 0xc98070, 0xefe3cc]

// Wall maps in the building's own coordinates (u along, v up, h out): u is x on the front, −z on the right, −x at the back, z on the left.
const front = (z) => (u, v, h) => [u, v, z + h], right = (x) => (u, v, h) => [x + h, v, -u], back = (z) => (u, v, h) => [-u, v, z - h], left = (x) => (u, v, h) => [x - h, v, u]
const plate = (b, map, a, c, v0, v1, color, h = 0, lo = 1) => b.quad(map(a, v0, h), map(c, v0, h), map(c, v1, h), map(a, v1, h), color, lo, lo, 1, 1)
// A stretch of plastered wall from a to c, with its openings in the same coordinates.
function wall(b, map, a, c, v0, v1, holes = [], o = {}) {
  const m = (a + c) / 2, F = [(u, v, h) => map(u + m, v, h), c - a], H = holes.map((q) => ({ ...q, u0: q.u0 - m, u1: q.u1 - m }))
  oldFace(b, F, v0, v1, o.color ?? P.plaster, b.level ? H : H.filter((q) => q.kind === 'door' || o.keep), { foot: o.foot ?? (v0 < 1 ? 0.74 : 1), step: 3 })
  if (o.dado) dado(b, F, v0, o.sh ?? 1.05, o.dado, H, o.line)
}
// The bar room, seen from the street: painted walls, floor, ceiling. Lit a little from within, or it would be a black hole.
function room(b, x0, x1, z0, z1, y1, { upper = 0xe6b053, foot = RED, sides = 'lr', y0 = 0.08 } = {}) {
  const up = (c) => rgb(c).map((v) => v * 1.32) // little daylight gets this far in
  b.lit(0.95, () => {
    const walls = [[front(z0), x0, x1]]
    if (sides.includes('l')) walls.push([right(x0), -z1, -z0]); if (sides.includes('r')) walls.push([left(x1), z0, z1])
    for (const [m, a, c] of walls) { plate(b, m, a, c, y0, 1.25, up(foot)); plate(b, m, a, c, 1.25, y1, up(upper)); if (b.level) plate(b, m, a, c, 1.25, 1.33, CREAM, 0.02) }
    b.quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], 0xb98058)
    b.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 0x6d3c24)
  })
  if (b.fine) for (let z = z0 + 0.7; z < z1 - 0.6; z += 1.1) b.box((x0 + x1) / 2, y1 - 0.2, z, x1 - x0, 0.2, 0.18, P.wood, 'fbd')
}
// ---- counters
// Broken slabs of marble set edge to edge on a wall map.
function crazy(b, map, a, c, v0, v1, { size = 0.44, h = 0.03, tones = MARBLE } = {}) {
  if (!b.level) return plate(b, map, a, c, v0, v1, 0xdccdb0, h)
  plate(b, map, a, c, v0, v1, 0x9d8568, h - 0.012)
  const n = Math.max(1, Math.round((c - a) / (b.fine ? size : size * 2.1))), m = Math.max(1, Math.round((v1 - v0) / (b.fine ? size * 0.75 : 9)))
  const W = (c - a) / n, H = (v1 - v0) / m
  const Q = (i, j) => [a + W * (i + (i && i < n ? (fleck(i * 3.1 + a, j * 1.7 + v0) - 0.5) * 0.62 : 0)), v0 + H * (j + (j && j < m ? (fleck(i * 1.3 + c, j * 2.9 + v1) - 0.5) * 0.62 : 0))]
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const p = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)], x = (p[0][0] + p[2][0]) / 2, y = (p[0][1] + p[2][1]) / 2
    const f = ([u, v]) => map(u + (x - u) * 0.05, v + (y - v) * 0.05, h), tone = (k) => b.jit(tones[Math.floor(fleck(i * 2.7 + a + k, j * 5.3 + c) * tones.length)], 0.05)
    const s = tone(0), t = fleck(i + a, j * 3) > 0.45 ? tone(7) : s
    if (fleck(i, j + a) > 0.5) { b.tri(f(p[0]), f(p[1]), f(p[2]), s); b.tri(f(p[0]), f(p[2]), f(p[3]), t) } else { b.tri(f(p[0]), f(p[1]), f(p[3]), s); b.tri(f(p[1]), f(p[2]), f(p[3]), t) }
  }
}
// Flat painted shapes, drawn as fans, about a metre tall before scaling. [colour, points].
const sq = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const ring = (x, y, rx, ry, n = 7) => range(n).map((i) => [x + Math.cos((i * tau) / n) * rx, y + Math.sin((i * tau) / n) * ry])
const PAINT = {
  rooster: [[0xa23a1c, [[-0.3, 0.42], [-0.05, 0.22], [0.2, 0.28], [0.34, 0.52], [0.24, 0.72], [-0.12, 0.58]]], [0x1f4a44, [[-0.2, 0.45], [-0.18, 0.66], [-0.34, 0.95], [-0.58, 0.98], [-0.66, 0.68], [-0.48, 0.42]]], [0x6d2416, [[0.08, 0.55], [0.34, 0.5], [0.38, 0.8], [0.33, 0.96], [0.18, 0.96], [0.12, 0.76]]], [0xd2281c, [[0.14, 0.94], [0.36, 0.92], [0.4, 1.08], [0.27, 1.04], [0.18, 1.14]]], [0xd2281c, sq(0.32, 0.6, 0.42, 0.78)], [0xf4d27a, [[0.37, 0.8], [0.52, 0.83], [0.37, 0.9]]], [0x6b4a1c, sq(-0.04, 0, 0.02, 0.28)], [0x6b4a1c, sq(0.1, 0, 0.16, 0.3)]],
  ducks: [-0.3, 0.3].flatMap((x) => [[0x8c7a68, [[x, 0.26], [x + 0.17, 0.42], [x + 0.2, 0.66], [x + 0.08, 0.9], [x - 0.12, 0.84], [x - 0.18, 0.5]]], [0xe8dcc4, [[x + 0.02, 0.4], [x + 0.15, 0.56], [x + 0.13, 0.8], [x - 0.02, 0.66]]], [0x3e342c, [[x - 0.1, 0.84], [x + 0.06, 0.88], [x - 0.08, 1.06]]], [0x1e5a48, [[x - 0.07, 0.34], [x + 0.07, 0.34], [x + 0.09, 0.08], [x, 0], [x - 0.09, 0.08]]], [0xe0861f, [[x + 0.02, 0.0], [x + 0.09, 0.07], [x + 0.2, -0.09]]], [0xe0861f, sq(x - 0.03, 0.92, x + 0.03, 1.12)]]),
  dog: [[0x2c211e, [[-0.5, 0.36], [0.3, 0.32], [0.42, 0.62], [0.1, 0.62], [-0.5, 0.64]]], [0x2c211e, [[0.26, 0.55], [0.42, 0.5], [0.76, 0.66], [0.74, 0.76], [0.54, 0.92], [0.34, 0.88]]], ...[-0.5, -0.36, 0.14, 0.27].map((x) => [0x2c211e, sq(x, 0, x + 0.1, 0.42)]), [0x2c211e, [[-0.5, 0.56], [-0.46, 0.64], [-0.68, 0.92], [-0.76, 0.88]]], [0x2c211e, [[0.36, 0.86], [0.5, 0.88], [0.42, 1.06]]], [0xd2281c, [[0.27, 0.6], [0.4, 0.54], [0.5, 0.82], [0.36, 0.86]]], [0xd2281c, [[0.3, 0.72], [0.33, 0.76], [-0.3, 1.08], [-0.33, 1.03]]]],
  jars: [-0.42, 0, 0.42].map((x, i) => [[0xb4552c, 0xd58a50, 0x8f4424][i], [[x - 0.05, 0], [x + 0.05, 0], [x + 0.19, 0.5], [x + 0.17, 0.7], [x + 0.06, 0.84], [x + 0.08, 1.02], [x - 0.08, 1.02], [x - 0.06, 0.84], [x - 0.17, 0.7], [x - 0.19, 0.5]]]),
  elephant: [[0x8d8a88, [[-0.72, 0.62], [-0.6, 0.34], [0.2, 0.32], [0.36, 0.6], [0.3, 0.92], [-0.1, 1.04], [-0.56, 0.96]]], [0x9a9795, [[0.2, 0.62], [0.42, 0.5], [0.66, 0.6], [0.7, 0.86], [0.5, 1.02], [0.26, 0.96]]], [0x9a9795, [[0.54, 0.66], [0.7, 0.72], [0.82, 0.4], [0.8, 0.12], [0.7, 0.12], [0.68, 0.38]]], ...[-0.68, -0.42, -0.06, 0.14].map((x, i) => [i % 2 ? 0x8d8a88 : 0x74716f, sq(x, 0, x + 0.2, 0.44)]), [0x74716f, [[0.16, 0.56], [0.36, 0.52], [0.44, 0.8], [0.32, 0.94], [0.14, 0.86]]], [0xfff2d2, [[0.56, 0.58], [0.62, 0.54], [0.92, 0.6], [0.94, 0.65]]], [INK, sq(0.54, 0.8, 0.6, 0.86)], [0x4f7a34, [[-0.56, 0.32], [-0.45, 0.3], [-0.37, 0.64], [-0.47, 0.67]]], [0x4f7a34, [[-0.47, 0.67], [-0.37, 0.64], [-0.4, 1.02], [-0.51, 0.98]]], [0x4f7a34, [[-0.14, 0.31], [-0.03, 0.31], [0.05, 0.66], [-0.05, 0.68]]], [0x4f7a34, [[-0.05, 0.68], [0.05, 0.66], [0.0, 1.06], [-0.11, 1.05]]], [0x4f7a34, [[-0.11, 1.04], [0.0, 1.03], [0.12, 1.22], [0.05, 1.3]]], [0x3f6a2a, [[0.03, 1.24], [0.14, 1.16], [0.34, 1.2], [0.33, 1.27], [0.14, 1.34]]]],
  phoenix: [[0xc9371f, [[-0.12, 0.42], [0, 0.26], [0.12, 0.42], [0.12, 0.72], [0, 0.82], [-0.12, 0.72]]], ...both.map((s) => [0xe0861f, [[s * 0.08, 0.5], [s * 0.42, 0.56], [s * 0.74, 0.86], [s * 0.72, 1.06], [s * 0.4, 0.96], [s * 0.08, 0.72]]]), [0xe0861f, ring(0.04, 0.92, 0.1, 0.11, 6)], [0xf7cf55, [[0.12, 0.88], [0.24, 0.9], [0.12, 0.96]]], [0xf7cf55, [[-0.04, 0.3], [0.04, 0.3], [0.2, 0], [0, 0.06], [-0.2, 0]]]],
  peacock: [[0x1f5f86, [[-0.14, 0.4], [0.06, 0.3], [0.22, 0.44], [0.2, 0.62], [-0.02, 0.62]]], [0x1f5f86, [[0.1, 0.52], [0.22, 0.5], [0.24, 0.86], [0.14, 0.9]]], [0x3d7d4c, [[-0.02, 0.62], [-0.1, 0.38], [-0.74, 0.08], [-0.9, 0.2], [-0.8, 0.4]]], [0xe0a13a, ring(-0.68, 0.24, 0.08, 0.07, 5)], [0xe0a13a, ring(-0.42, 0.36, 0.07, 0.06, 5)], [0x6b4a1c, sq(0.02, 0.08, 0.07, 0.34)]],
}
function paint(b, map, u, v, s, name, { flip = 1, h = 0.05, sv = s } = {}) {
  if (!b.level) return
  PAINT[name].forEach(([color, pts], k) => {
    if (!b.fine && k > (name === 'elephant' ? 6 : 2)) return
    const x = pts.reduce((q, p) => q + p[0], 0) / pts.length, y = pts.reduce((q, p) => q + p[1], 0) / pts.length, f = ([p, q]) => map(u + p * s * flip, v + q * sv, h + k * 0.002)
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; flip > 0 ? b.tri(f([x, y]), f(p), f(q), color) : b.tri(f([x, y]), f(q), f(p), color) })
  })
}
// A painted counter front: a dark foot, panels in frames, a picture in each.
function painted(b, map, a, c, v1, pictures, { ground = OCHRE, frame = RED, v0 = 0 } = {}) {
  plate(b, map, a, c, v0, v1, frame, 0.02)
  if (!b.level) return
  plate(b, map, a, c, v0, v0 + 0.14, 0x4e1d18, 0.03)
  const n = pictures.length, W = (c - a) / n
  pictures.forEach((name, i) => { const p = a + W * i + 0.09, q = p + W - 0.18; if (b.fine) plate(b, map, p, q, v0 + 0.19, v1 - 0.06, CREAM, 0.03); plate(b, map, p + 0.04, q - 0.04, v0 + 0.23, v1 - 0.1, ground, 0.036); const s = (v1 - v0) * 0.56; if (name) paint(b, map, (p + q) / 2, v0 + 0.3, name === 'dog' ? s * 0.92 : s, name, { h: 0.042 }) })
}
// One arm of a counter: plain faces, and a top of broken marble. skins: { f, b, l, r } each gets (map, from, to, height).
const HIGH = 1.1
function arm(b, x0, x1, z0, z1, skins = {}, { plain = 'fblr', lift = 0, top = MARBLE } = {}) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, y = HIGH + lift, sides = { f: [front(z1), x0, x1], r: [right(x1), -z1, -z0], b: [back(z0), -x1, -x0], l: [left(x0), z0, z1] }
  for (const k of 'frbl') if (skins[k]) skins[k](...sides[k], HIGH - 0.1); else if (plain.includes(k)) plate(b, sides[k][0], sides[k][1], sides[k][2], 0, HIGH - 0.1, WASH, 0, 0.8)
  b.box(cx, y - 0.11, cz, w + 0.1, 0.11, d + 0.1, TOP, b.level ? 'fblr' : 'ft')
  if (b.level) { b.quad([x0 - 0.05, y, z1 + 0.05], [x1 + 0.05, y, z1 + 0.05], [x1 + 0.05, y, z0 - 0.05], [x0 - 0.05, y, z0 - 0.05], TOP); if (b.fine) { const long = w > d; crazy(b, long ? (u, v, h) => [u, y + h, z1 - v] : (u, v, h) => [x0 + v, y + h, u], long ? x0 : z0, long ? x1 : z1, 0.02, (long ? d : w) - 0.02, { size: 0.62, h: 0.016, tones: top }) } }
}
// ---- what is in it and on it
const lump = (b, x, y, z, r, h, color, n = 4) => b.at(x, y, z, () => b.lathe([[r, 0], [r * 0.82, h * 0.6], [0, h]], n, color), fleck(x, z) * 3)
const FILL = { stew: [0x9a3f18, 0xe39a3a, 0xc9552a], chick: [0xd39a3c, 0xf0cc74, 0xe2b456], olive: [0x46501f, 0x77853a, 0x4a3040], fig: [0x6a3b4a, 0x7d4560, 0x54304a], beans: [0x6f8f3a, 0x97b04c, 0x86a040], wine: [0x5e1220], nuts: [0x9a6234, 0xc08a50, 0xa87040], coin: [0xa8741f, 0xffcf5a, 0xe6b040] }
// The mouth of a jar sunk in the counter, brimming.
function jar(b, x, z, fill, r = 0.31, y = HIGH) {
  const [base, one, two] = FILL[fill], n = b.fine ? 9 : 6
  if (!b.level) return b.quad([x - r, y + 0.02, z + r], [x + r, y + 0.02, z + r], [x + r, y + 0.02, z - r], [x - r, y + 0.02, z - r], base)
  b.at(x, y, z, () => {
    if (!b.fine) { b.lathe([[r + 0.08, 0.03], [r - 0.02, 0.035]], n, P.clay); return b.lathe([[r - 0.02, 0.035], [0, 0.07]], n, one || base) }
    b.lathe([[r + 0.09, 0.018], [r + 0.05, 0.055], [r - 0.03, 0.05]], n, [0xb8623a, P.clayPale]); b.lathe([[r - 0.03, 0.05], [r - 0.09, 0.022]], n, 0x4a2418)
    b.lathe([[r - 0.09, 0.022], [0, one ? 0.05 : 0.024]], n, base)
    if (one) for (let i = 0; i < 4; i++) { const a = i * 1.57 + x, q = r * 0.36; lump(b, Math.sin(a) * q, 0.02, Math.cos(a) * q, r * (i % 2 ? 0.36 : 0.3), 0.11, i % 2 ? one : two) }
    else { b.limb([0.05, 0, 0.05], [0.2, 0.44, -0.12], 0.028, 0.028, C.bronze, 3, false); b.box(0.2, 0.42, -0.12, 0.13, 0.05, 0.05, C.bronze) } // the wine dipper
  }, x * 2)
}
// A fire on the counter end with a pan on it, bubbling.
function stove(b, x, z, y = HIGH) {
  if (!b.level) return b.box(x, y, z, 0.7, 0.35, 0.5, 0xb0482a, 'ft')
  for (const s of both) b.box(x + s * 0.36, y, z, 0.1, 0.24, 0.74, 0xb5714a, b.fine ? 'fblrt' : 'fr')
  if (b.fine) b.box(x, y, z - 0.33, 0.64, 0.24, 0.1, 0xb5714a, 'fbt')
  b.lit(1.7, () => { b.box(x, y, z, 0.62, 0.07, 0.6, 0x7a2412, 'ft'); if (b.fine) for (let i = 0; i < 4; i++) lump(b, x - 0.21 + 0.14 * i, y + 0.06, z + 0.22 - 0.1 * (i % 2), 0.085, 0.12, i % 2 ? C.ember : 0xd8431c) })
  b.at(x, y + 0.26, z, () => {
    b.lathe(b.fine ? [[0.2, 0], [0.33, 0.07], [0.37, 0.22], [0.33, 0.22], [0.31, 0.16]] : [[0.26, 0], [0.37, 0.22], [0.31, 0.17]], b.fine ? 10 : 6, C.bronze)
    b.lathe([[0.32, 0.16], [0, 0.18]], b.fine ? 10 : 6, 0xc65a1e)
    if (!b.fine) return
    for (const [u, w, r, c] of [[-0.13, 0.08, 0.085, 0xf0a848], [0.1, 0.13, 0.06, 0xe88a30], [0.05, -0.12, 0.09, 0xf4b860], [-0.1, -0.13, 0.05, 0x86a040], [0.18, -0.02, 0.06, 0xf0a848]]) lump(b, u, 0.16, w, r, r * 1.1, c, 5)
    b.limb([0.36, 0.17, 0], [0.78, 0.26, 0], 0.035, 0.045, C.bronze, 4); b.limb([-0.08, 0.18, 0.02], [-0.32, 0.6, 0.12], 0.025, 0.03, P.pale, 4)
  }, 0.5)
}
const loaf = (b, x, y, z, s = 1) => { if (!b.level) return; if (!b.fine) return b.at(x, y, z, () => b.lathe([[0.24, 0], [0.2, 0.13], [0, 0.17]], 5, 0xc98038), 0, s); b.at(x, y, z, () => { b.lathe([[0.2, 0], [0.26, 0.06], [0.2, 0.14], [0, 0.17]], 8, b.jit(0xcf8638, 0.08)); for (let i = 0; i < 2; i++) b.at(0, 0, 0, () => { b.quad([-0.2, 0.15, 0.015], [0, 0.182, 0.015], [0, 0.182, -0.015], [-0.2, 0.15, -0.015], 0x7a3f18); b.quad([0, 0.182, 0.015], [0.2, 0.15, 0.015], [0.2, 0.15, -0.015], [0, 0.182, -0.015], 0x7a3f18) }, i * pi / 2 + x) }, 0, s) }
const cheese = (b, x, y, z, s = 1, ry = 0) => b.level && b.at(x, y, z, () => { if (!b.fine) return b.lathe([[0.22, 0], [0.22, 0.15], [0, 0.15]], 5, 0xf2d684); b.lathe([[0.3, 0.02], [0, 0.021]], 7, P.reed); b.lathe([[0.22, 0.02], [0.23, 0.09], [0.22, 0.17], [0, 0.17]], 8, 0xf0cf74, 0.45, tau - 0.45); for (const a of [0.45, tau - 0.45]) b.both(() => b.quad([0, 0.02, 0], [Math.sin(a) * 0.22, 0.02, Math.cos(a) * 0.22], [Math.sin(a) * 0.22, 0.17, Math.cos(a) * 0.22], [0, 0.17, 0], 0xfff0b8)) }, ry, s)
const bowl = (b, x, y, z, colors, s = 1) => b.level && b.at(x, y, z, () => { b.lathe(b.fine ? [[0.1, 0], [0.26, 0.13], [0.23, 0.13], [0, 0.07]] : [[0.1, 0], [0.26, 0.13], [0, 0.18]], b.fine ? 8 : 5, b.fine ? P.clay : [P.clay, colors[0]]); if (b.fine) for (let i = 0; i < 6; i++) { const a = i * 1.26, q = i < 5 ? 0.135 : 0; lump(b, Math.sin(a) * q, i < 5 ? 0.09 : 0.17, Math.cos(a) * q, 0.095, 0.15, colors[i % colors.length], 5) } }, 0, s)
const platter = (b, x, y, z, ry = 0) => { if (!b.fine) return b.level && b.at(x, y, z, () => b.lathe([[0.34, 0], [0, 0.06]], 5, 0x9fb0b4)); b.at(x, y, z, () => { b.lathe([[0.22, 0], [0.38, 0.05], [0, 0.03]], 9, 0xd5cbb4); for (let i = 0; i < 2; i++) b.at(0.06 * (i - 0.5), 0.06, -0.09 + i * 0.18, () => { b.at(0, 0.02, 0, () => b.lathe([[0, -0.28], [0.095, -0.1], [0.075, 0.1], [0.02, 0.2]], 5, b.jit(0x8fa9b3, 0.08)), 0, [0.7, 1, 1], 0, pi / 2); b.both(() => b.tri([-0.18, 0.02, 0], [-0.31, 0.02, 0.08], [-0.31, 0.02, -0.08], 0x6d8894)) }) }, ry) }
const jug = (b, x, y, z, s = 1, c = P.clay) => b.at(x, y, z, () => { b.lathe(b.fine ? [[0.09, 0], [0.18, 0.18], [0.06, 0.4], [0.1, 0.5], [0, 0.47]] : [[0.1, 0], [0.18, 0.18], [0.07, 0.48]], b.fine ? 5 : 4, c); if (b.fine && s > 0.6) b.both(() => { b.quad([0.07, 0.44, 0.025], [0.07, 0.44, -0.025], [0.23, 0.4, -0.025], [0.23, 0.4, 0.025], dim(c, 0.85)); b.quad([0.23, 0.4, 0.025], [0.23, 0.4, -0.025], [0.17, 0.2, -0.025], [0.17, 0.2, 0.025], dim(c, 0.8)) }) }, x * 5 + z, s)
const cup = (b, x, y, z, c) => b.fine && b.at(x, y, z, () => b.lathe([[0.06, 0], [0.1, 0.16], [0, 0.1]], 5, c))
// Shelves like a flight of steps, facing +z, with cups and jugs on them; turn with b.at.
function steps(b, w, y = 0, deep = 0.26, n = 3, foot = 0.06) {
  for (let i = 0; i < n; i++) { b.box(0, y, -deep * i, w, foot + 0.3 * i, deep, i ? 0xf0e4ca : 0xd8c8a8, b.fine ? 'flrt' : 'ft'); if (b.level) b.box(0, y + foot + 0.3 * i, -deep * i + 0.02, w + 0.05, 0.04, deep, MARBLE[(i * 5) % 7], b.fine ? 'flrt' : 't') }
  if (!b.level) return
  for (let i = 0; i < n; i++) { const m = Math.max(2, Math.round(w / (b.fine ? 0.38 : 0.95))); for (let k = 0; k < m; k++) { const x = -w / 2 + (w * (k + 0.5)) / m, yy = y + foot + 0.04 + 0.3 * i, c = [P.clay, 0x8f3a22, P.clayPale, 0x3f6f72, C.bronze][(k * 2 + i) % 5]; if (!b.fine) b.at(x, yy, -deep * i, () => b.lathe([[0.13, 0], [0.08, 0.24]], 3, c)); else (k + i) % 3 === 1 ? jug(b, x, yy, -deep * i, 0.52, c) : cup(b, x, yy, -deep * i, c) } }
}
// Things on a pole under the ceiling, hung from y. kind: links, ham, garlic, onion, herb, duck.
function hung(b, x, y, z, kind, s = 1) {
  if (!b.level) return
  const col = { links: 0x9a3220, ham: 0xb85a3c, garlic: 0xf6ead0, onion: 0xb3603a, herb: P.leaf, duck: 0x8c7a68 }[kind]
  b.at(x, y, z, () => {
    if (!b.fine) return b.at(0, -0.85, 0, () => b.lathe([[0, 0], [kind === 'links' ? 0.17 : 0.15, 0.25], [0.03, 0.85]], 4, col))
    const tie = (l) => b.box(0, -l, 0, 0.03, l, 0.03, P.rope, 'fr')
    if (kind === 'links') { // a loop of fat links
      const at = [[-0.15, 0], [-0.2, -0.35], [-0.13, -0.7], [0.13, -0.74], [0.2, -0.37], [0.15, 0]]
      for (let i = 0; i < 5; i++) { const [p, q] = at[i], [r, w] = at[i + 1], l = Math.hypot(r - p, w - q); b.at(p, q, 0, () => b.lathe([[0.03, 0], [0.095, l * 0.2], [0.095, l * 0.8], [0.03, l]], 5, b.jit(col, 0.12)), 0, 1, 0, Math.atan2(-(r - p), w - q)) }
    }
    if (kind === 'ham') { tie(0.15); b.at(0, -0.9, 0, () => { b.lathe([[0, 0], [0.17, 0.08], [0.21, 0.28], [0.1, 0.56], [0.045, 0.76], [0, 0.78]], 7, [0x8c3a26, col, col, 0xe8c9a0, 0xe8c9a0]) }) }
    if (kind === 'garlic' || kind === 'onion') { tie(0.9); for (let i = 0; i < 7; i++) b.at((i % 2 ? 1 : -1) * 0.075 * (i < 6 ? 1 : 0), -0.2 - i * 0.12, (i % 3 - 1) * 0.05, () => b.lathe([[0, -0.1], [0.11, -0.01], [0, 0.12]], 5, b.jit(col, 0.06))) }
    if (kind === 'herb') { tie(0.2); for (const k of [-1, 0, 1]) b.at(0, -0.15, 0, () => b.lathe([[0, -0.72], [0.13, -0.5], [0.03, 0]], 5, b.jit(k ? P.leaf : 0x8f9c4a, 0.1)), 0, 1, 0, k * 0.22) }
    if (kind === 'duck') { tie(0.12); b.at(0, -0.48, 0, () => { b.lathe([[0, -0.27], [0.15, -0.14], [0.18, 0.06], [0.05, 0.32], [0, 0.36]], 6, [0xe8dcc4, col, 0x74644f, 0xe0861f]); b.limb([0, -0.2, 0], [0.04, -0.46, 0], 0.05, 0.045, 0x1e5a48, 5, false); b.at(0.04, -0.5, 0, () => b.lathe([[0, -0.1], [0.07, 0], [0, 0.07]], 5, [0xe0861f, 0x1e5a48])) }) }
  }, kind === 'links' ? 0.25 : 0, s)
}
const pole = (b, p, q) => b.level && b.limb(p, q, 0.045, 0.045, P.wood, b.fine ? 5 : 3, false)
function amph(b, x, y, z, s = 1, c = P.clay, lie = 0, ry = 0) {
  if (!b.level) return
  b.at(x, y, z, () => {
    b.lathe(b.fine ? [[0.04, 0], [0.24, 0.48], [0.25, 0.74], [0.1, 0.96], [0.085, 1.16], [0.13, 1.24], [0, 1.22]] : [[0.05, 0], [0.25, 0.62], [0.1, 1.24]], b.fine ? 7 : 4, c)
    if (b.fine) b.both(() => { for (const t of both) { b.quad([t * 0.08, 1.14, 0.03], [t * 0.08, 1.14, -0.03], [t * 0.23, 1.08, -0.03], [t * 0.23, 1.08, 0.03], c); b.quad([t * 0.23, 1.08, 0.03], [t * 0.23, 1.08, -0.03], [t * 0.2, 0.8, -0.03], [t * 0.2, 0.8, 0.03], dim(c, 0.85)) } })
  }, ry, s, 0, lie)
}
// ---- people's things
const stool = (b, x, z, h = 0.62) => { if (!b.level) return; b.box(x, h - 0.09, z, 0.52, 0.09, 0.46, P.pale, b.fine ? 'fblrtd' : 'frt'); for (const s of both) for (const t of b.fine ? both : [1]) b.limb([x + s * 0.24, 0, z + t * 0.2], [x + s * 0.16, h - 0.08, z + t * 0.14], 0.04, 0.04, P.wood, b.fine ? 4 : 3, false) }
function table(b, x, z, { r = 0.62, h = 0.95, stone = false } = {}) {
  if (!b.level) return
  b.at(x, 0, z, () => { b.lathe(b.fine ? [[0.26, 0], [0.12, 0.12], [0.1, h - 0.1], [r, h - 0.08], [r, h], [0, h]] : [[0.12, 0], [0.12, h - 0.05], [r, h - 0.04], [0, h]], b.fine ? 9 : 5, stone ? TOP : P.pale) })
  if (b.fine) { jug(b, x - 0.2, h, z - 0.1, 0.85); cup(b, x + 0.2, h, z + 0.18, 0x8f3a22); for (const t of [0.05, 0.17]) b.box(x + t, h, z + 0.36 - t, 0.075, 0.075, 0.075, 0xfff6e0, 'fblrt', t * 9) }
}
const bench = (b, x, z, w, ry = 0) => { if (!b.level) return; b.at(x, 0, z, () => { b.box(0, 0.5, 0, w, 0.1, 0.48, P.pale, 'fblrtd'); for (const s of both) b.box(s * (w / 2 - 0.2), 0, 0, 0.13, 0.5, 0.38, P.wood) }, ry) }
// The house dog, sitting, looking to +z, begging.
function dog(b, x, z, ry = 0, s = 1, coat = 0x4a2f22) {
  if (!b.level) return
  b.at(x, 0, z, () => {
    const pale = 0xd9a86a
    if (!b.fine) { b.box(0, 0, -0.02, 0.36, 0.86, 0.44, coat, 'frlt'); return b.box(0, 0.8, 0.26, 0.32, 0.32, 0.44, coat, 'frlt') }
    b.at(0, 0.12, -0.14, () => b.box(0, 0, 0, 0.36, 0.72, 0.36, coat, b.fine ? 'fblrt' : 'fr'), 0, 1, 0.42)
    b.box(0, 0.8, 0.3, 0.34, 0.32, 0.34, coat, 'fblrtd')
    b.box(0, 0.82, 0.52, 0.18, 0.16, 0.24, pale, 'flrtd'); b.box(0, 0.93, 0.645, 0.09, 0.07, 0.04, INK, 'flrt')
    for (const t of both) { b.box(t * 0.1, 1.0, 0.474, 0.06, 0.07, 0.02, INK, 'f'); b.at(t * 0.17, 1.14, 0.24, () => b.box(0, -0.24, 0, 0.06, 0.26, 0.18, dim(coat, 0.75), 'fblrtd'), 0, 1, 0, t * 0.3); b.box(t * 0.12, 0, 0.26, 0.12, 0.52, 0.13, pale, 'fblr'); b.box(t * 0.2, 0, -0.16, 0.16, 0.26, 0.5, coat, 'fblrt') }
    b.box(0, 0.74, 0.2, 0.36, 0.09, 0.34, RED, 'fblr'); b.limb([0, 0.1, -0.38], [0.22, 0.42, -0.62], 0.06, 0.03, coat, 4)
  }, ry, s)
}
const shutters = (b, x, z, n = 4) => { if (b.fine) for (let i = 0; i < n; i++) b.at(x + i * 0.07, 0, z + i * 0.1, () => b.box(0, 0, 0, 0.42, 2.7, 0.06, b.jit(P.plank, 0.12), 'fblrt'), 0.1, 1, -0.09) }
// ---- gods
function god(b, map, u, v, s, { robe, cloak, bare, hat, hand, tilt = 1 }) {
  const f = (pts, c, h) => { const n = pts.length, x = pts.reduce((q, p) => q + p[0], 0) / n, y = pts.reduce((q, p) => q + p[1], 0) / n, F = ([p, q]) => map(u + p * s * tilt, v + q * s, h); pts.forEach((p, i) => b.both(() => b.tri(F([x, y]), F(p), F(pts[(i + 1) % n]), c))) }, skin = 0xc67f52
  if (cloak) f([[-0.24, 0.12], [0.02, 0.1], [0.12, 0.74], [-0.14, 0.76]], cloak, 0.05)
  if (bare) { f(sq(-0.13, 0, -0.03, 0.42), skin, 0.054); f(sq(0.03, 0, 0.13, 0.42), skin, 0.054) } else f([[-0.18, 0], [0.18, 0], [0.13, 0.5], [-0.13, 0.5]], robe, 0.054)
  f([[-0.12, 0.36], [0.12, 0.36], [0.16, 0.74], [-0.16, 0.74]], bare ? (robe ?? skin) : robe, 0.058)
  f([[0.12, 0.72], [0.12, 0.62], [0.34, 0.5], [0.38, 0.58]], skin, 0.06)
  f(ring(0, 0.85, 0.1, 0.115, 6), skin, 0.062); f([[-0.12, 0.88], [0.12, 0.88], [0.07, 1.02], [-0.07, 1.02]], hat ?? INK, 0.066)
  if (hand === 'purse') f([[0.3, 0.36], [0.44, 0.36], [0.4, 0.54], [0.34, 0.54]], C.gold, 0.066)
  if (hand === 'cup') { f([[0.32, 0.56], [0.42, 0.56], [0.48, 0.72], [0.28, 0.72]], C.gold, 0.066); f([[-0.3, 0], [-0.26, 0], [-0.24, 1.05], [-0.28, 1.05]], 0x5d7a30, 0.05); f(ring(-0.26, 1.08, 0.07, 0.09, 5), 0x5d7a30, 0.052) }
  if (hand === 'horn') f([[0.3, 0.55], [0.38, 0.52], [0.46, 0.8], [0.4, 0.8]], C.gold, 0.066)
}
const MERCURY = { bare: 1, robe: null, cloak: 0xb8281c, hat: 0xf0c050, hand: 'purse' }, BACCHUS = { bare: 1, robe: 0x6a3f7a, cloak: 0x6a3f7a, hat: 0x5d7a30, hand: 'cup', tilt: -1 }, GENIUS = { robe: 0xffffff, hat: 0xffffff, hand: 'cup' }, LAR = { robe: 0x4f8a80, hat: 0x5a3018, hand: 'horn' }
// The Lararium: a stucco shrine front, five figures, and the two snakes at their altar.
function shrine(b, map, u, v, s = 1) {
  if (!b.level) return
  b.lit(1.35, () => {
    const X = (q) => u + q * s, Y = (q) => v + q * s, bx = (x0, y0, x1, y1, c, h) => plate(b, map, X(x0), X(x1), Y(y0), Y(y1), c, h)
    bx(-1.12, 0, 1.12, 1.95, 0xfff0d0, 0.03)
    b.tri(map(X(-1.28), Y(1.98), 0.09), map(X(1.28), Y(1.98), 0.09), map(X(0), Y(2.45), 0.09), 0xf3dcae)
    bar(b, map, X(-1.28), Y(1.96), X(1.28), Y(1.96), 0.12 * s, 0.12, RED); for (const t of both) { bar(b, map, X(t * 1.13), Y(0), X(t * 1.13), Y(1.9), 0.15 * s, 0.1, 0xf6e4c0); if (b.fine) bar(b, map, X(t * 1.28), Y(1.99), X(0), Y(2.46), 0.1 * s, 0.13, RED) }
    if (!b.fine) { for (const [x, c] of [[-0.62, 0xb8281c], [0, 0xffffff], [0.62, 0x6a3f7a]]) bx(x - 0.14, 0.75, x + 0.14, 1.65, x ? c : 0xc9b48c, 0.05); return bx(-0.9, 0.16, 0.9, 0.32, 0x5d7a30, 0.05) }
    bar(b, map, X(-1.05), Y(0.62), X(1.05), Y(0.62), 0.05 * s, 0.05, RED)
    god(b, map, X(-0.82), Y(0.68), 0.98 * s, MERCURY); god(b, map, X(0.84), Y(0.68), 0.98 * s, BACCHUS); god(b, map, X(0), Y(0.68), 1.02 * s, { ...GENIUS, robe: 0xf0e2c0, hat: 0xe0cfa8 }); for (const t of both) god(b, map, X(t * 0.42), Y(0.68), 0.76 * s, { ...LAR, tilt: t })
    for (const t of both) { const at = range(7).map((i) => [t * (0.98 - i * 0.125), 0.2 + (i % 2 ? 0.13 : 0) + (i === 6 ? 0.18 : 0)]); for (let i = 0; i < 6; i++) bar(b, map, X(at[i][0]), Y(at[i][1]), X(at[i + 1][0]), Y(at[i + 1][1]), (0.05 + 0.012 * i) * s, 0.055, i % 2 ? 0x7f8f2c : 0x5d7a30) }
    bx(-0.1, 0.1, 0.1, 0.42, 0xc9a070, 0.05); bx(-0.14, 0.42, 0.14, 0.48, RED, 0.055)
  })
}
// A mended strip of reed matting or tiles over the smoke hole.
function louvre(b, x, y, z, ry = 0) {
  if (!b.level) return b.box(x, y, z, 1.2, 0.95, 0.8, 0xc65c36, 'fblrt')
  b.at(x, y, z, () => { b.box(0, 0, 0, 1.05, 0.72, 0.7, 0x4a2a1e, 'fblr'); if (b.fine) for (const t of both) for (let i = 0; i < 2; i++) b.box(0, 0.26 + i * 0.22, t * 0.37, 1.05, 0.08, 0.06, P.pale, 'fbtd'); for (const t of both) for (const q of both) b.box(t * 0.5, 0, q * 0.35, 0.1, 0.74, 0.1, P.wood, b.fine ? 'fblr' : 'fr'); b.flag(2, () => { for (const t of both) for (let i = 0; i < (b.fine ? 2 : 1); i++) { const w = b.fine ? 0.8 : 1.6, u = b.fine ? -0.4 + i * 0.8 : 0; b.at(u, 0.98, 0, () => b.box(0, -0.1, t * 0.36, w - 0.03, 0.09, 0.76, b.jit([0xe37c47, 0xc55230][i % 2], 0.06), 'fblrtd'), 0, 1, t * 0.42) } }) }, ry)
}
const slab = (b, x0, x1, z0, z1, h = 0.14, c = 0x8c8378) => b.level && b.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, c, b.level ? 'fblrt' : 't')
const beam = (b, x0, x1, y, z, t = 0.3, d = 0.4) => b.box((x0 + x1) / 2, y, z - d / 2 + 0.08, x1 - x0, t, d, P.wood, b.level ? 'fblrtd' : 'f')

// A bronze lamp with four wicks, hung from the ceiling at y by a chain `drop` long.
const lampion = (b, x, y, z, drop) => b.fine && b.at(x, y - drop, z, () => { b.box(0, 0.1, 0, 0.035, drop - 0.1, 0.035, C.bronze, 'fblr'); b.lathe([[0, -0.14], [0.24, 0.03], [0, 0.12]], 6, [C.bronze, C.gold]); b.lit(1.6, () => { for (let i = 0; i < 4; i++) { const a = i * pi / 2 + 0.4; b.at(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25, () => b.lathe([[0.055, 0], [0, 0.22]], 4, C.flame)) } }) })
// A hipped roof like the kit's, with fewer rafters and lighter hips (this one is small and close).
function hip(b, x, z, w, d, y, { rise, out, pitch, row }) {
  const L = w / 2 + out, S = d / 2 + out, y0 = y - out * rise, lift = S * rise, R = L - S, cl = (v, m) => Math.max(-m, Math.min(m, v)), run = Math.hypot(S, lift)
  b.at(x, 0, z, () => {
    for (const k of both) {
      if (!b.level) { b.flag(2, () => { const h = y0 + 0.14, t = h + lift; b.quad([-k * L, h, k * S], [k * L, h, k * S], [k * R, t, 0], [-k * R, t, 0], 0xc65c36); b.tri([k * L, h, k * S], [k * L, h, -k * S], [k * R, t, 0], 0xba5532) }); continue }
      slope(b, (u, s, h) => [k * cl(L * (2 * u - 1), L - S * s), y0 + 0.08 + lift * s + h, k * S * (1 - s)], 2 * L * (b.fine ? 1 : 0.6), run, { pitch, row })
      slope(b, (u, s, h) => [k * (L - S * s), y0 + 0.08 + lift * s + h, -k * cl(S * (2 * u - 1), S * (1 - s))], 2 * S * (b.fine ? 1 : 0.6), run, { pitch, row })
    }
    if (!b.level) return
    if (R > 0.05) ridge(b, [-R, y0 + lift + 0.05, 0], [R, y0 + lift + 0.05, 0])
    b.flag(2, () => { for (const a of both) for (const c of both) for (let i = 0, n = b.fine ? 4 : 1; i < n; i++) { const p = (t) => [a * (L - S * t), y0 + 0.13 + lift * t, c * S * (1 - t)]; b.limb(p(i / n), p((i + 1) / n), 0.21, 0.17, b.jit(0xf08a52, 0.07), b.fine ? 4 : 3, b.fine && !i) } })
    if (b.fine) for (let i = 0; i < 4; i++) b.at(0, 0, 0, () => { const D = i % 2 ? w / 2 : d / 2, W = i % 2 ? d : w; if (i) for (let j = 0; j <= 4; j++) b.at(-W / 2 + (W * j) / 4, y - out * rise * 0.5 - 0.06, D + out * 0.45, () => b.box(0, 0, 0, 0.14, 0.15, out, P.wood, 'flrd'), 0, 1, Math.atan(rise)) }, (i * pi) / 2)
  })
}
// A knocked-over stool, legs in the air.
const tumbled = (b, x, z, ry) => b.level && b.at(x, 0.3, z, () => b.at(0, 0, 0, () => stool(b, 0, 0), 0, 1, 0, 1.75), ry)
// The tavern cat, sitting.
function cat(b, x, y, z, ry = 0, coat = 0xd08a3c) {
  if (!b.level) return
  b.at(x, y, z, () => {
    b.lathe([[0.17, -0.1], [0.2, 0.1], [0.1, 0.42], [0, 0.44]], b.fine ? 6 : 4, coat); b.box(0, 0.36, 0.06, 0.24, 0.2, 0.2, coat, b.fine ? 'fblrtd' : 'frt')
    if (!b.fine) return
    for (const t of both) { b.at(t * 0.08, 0.55, 0.06, () => b.lathe([[0.05, 0], [0, 0.12]], 3, dim(coat, 0.8))); b.box(t * 0.055, 0.46, 0.161, 0.04, 0.045, 0.01, 0x2f4a1c, 'f'); b.box(t * 0.07, -0.08, 0.17, 0.07, 0.22, 0.08, CREAM, 'flr') }
    b.box(0, 0.39, 0.162, 0.09, 0.05, 0.02, CREAM, 'f'); b.limb([0.12, 0, -0.14], [0.38, 0.05, 0.0], 0.05, 0.035, dim(coat, 0.8), 4)
  }, ry)
}
// A mass of vine leaves: a flat dome, w wide.
const leaves = (b, x, y, z, r, tall, color) => b.at(x, y, z, () => b.lathe(b.fine ? [[0, -tall * 0.5], [r, 0], [r * 0.62, tall * 0.8], [0, tall]] : [[r, 0], [0, tall]], b.fine ? 5 : 4, color), x * 7 + z)

// ------------------------------------------------------------ 1. the corner bar, open on two streets
function corner(b) {
  const X0 = -6.45, X1 = 3.4, Z0 = -5.3, Z1 = 4.1, H = 4.9, T = 3.9, A = -3.7
  wall(b, front(Z1), X0, A, 0, H, [], { dado: P.wine, line: C.gold }); wall(b, front(Z1), A, X1, T, H)
  wall(b, right(X1), 0, -Z0, 0, H, [win(3.9, 2.4, 0.8, 1, 'open', P.teal)], { dado: P.wine, line: C.gold }); wall(b, right(X1), -Z1, 0, T, H)
  wall(b, back(Z0), -X1, -X0, 0, H, [door(-1.6, 1.15, 0.12, 2.4), win(3.2, 2.3, 0.75, 0.95, 'shut', RAW)], { dado: P.wine }); wall(b, left(X0), Z0, Z1, 0, H, [door(1.9, 1.15, 0.12, 2.4), win(-1.9, 2.3, 0.75, 0.95, 'open', P.teal)], { dado: P.wine, line: C.gold })
  room(b, A, X1, 0, Z1, T, { sides: 'l' })
  // the corner pier and the beams it carries
  pier(b, front(Z1), 2.7, X1, 0, T, P.tufa, 0.06); pier(b, right(X1), -Z1, -3.2, 0, T, P.tufa, 0.06)
  plate(b, left(2.7), 3.2, Z1, 0, T, dim(P.tufa, 0.85)); plate(b, back(3.2), -X1, -2.7, 0, T, dim(P.tufa, 0.7))
  beam(b, A - 0.15, X1 + 0.1, T - 0.06, Z1); b.at(X1, 0, 0, () => beam(b, -Z1 - 0.08, 0.15, T - 0.06, 0), pi / 2)
  // the counter: an L round the corner, faced with broken marble
  const stone = (m, a, c, h) => crazy(b, m, a, c, 0, h)
  arm(b, -2.7, 2.7, 3.2, Z1 - 0.03, { f: stone, l: stone }, { plain: 'b' }); arm(b, 2.5, X1 - 0.03, 1.0, 3.2, { r: stone, b: stone }, { plain: 'l', lift: 0.006 })
  slab(b, A, -2.75, 3.5, Z1 + 0.1); slab(b, 2.9, X1 + 0.1, 0, 0.95)
  stove(b, -2.22, 3.62); jar(b, -1.35, 3.62, 'stew'); jar(b, -0.55, 3.62, 'chick'); jar(b, 0.25, 3.62, 'olive')
  loaf(b, 0.88, HIGH, 3.82); loaf(b, 0.95, HIGH, 3.42); loaf(b, 0.92, HIGH + 0.15, 3.62, 0.95); cheese(b, 1.5, HIGH, 3.72, 1.05, 0.4); platter(b, 2.22, HIGH, 3.68, 0.2)
  jar(b, 2.94, 2.75, 'wine'); jar(b, 2.94, 1.98, 'coin') // a jar of the takings, as at the bar of Vetutius Placidus
  b.at(2.94, HIGH, 1.55, () => steps(b, 0.8, 0, 0.2))
  // the pole
  pole(b, [A, 3.6, 3.75], [2.75, 3.6, 3.75]); ;[['links', -3.15], ['ham', -2.5], ['garlic', -1.9], ['links', -1.3], ['duck', 0.95], ['herb', 1.65], ['onion', 2.3]].forEach(([k, x]) => hung(b, x, 3.58, 3.75, k))
  pole(b, [3.12, 3.6, 0], [3.12, 3.6, 3.2]); hung(b, 3.12, 3.58, 2.5, 'garlic')
  // the back wall
  shrine(b, front(0), -0.15, 1.2, 0.9)
  b.at(-2.6, 0, 0.62, () => steps(b, 1.7, 0.08, 0.27, 3, 0.95))
  b.lit(1.5, () => { plate(b, front(0), 1.45, 2.55, 0.1, 2.5, 0x5a2e1e, 0.02); if (b.level) { bar(b, front(0), 1.4, 0.1, 1.4, 2.5, 0.14, 0.08, P.wood); bar(b, front(0), 2.6, 0.1, 2.6, 2.5, 0.14, 0.08, P.wood); bar(b, front(0), 1.3, 2.56, 2.7, 2.56, 0.16, 0.1, P.wood) } })
  if (b.level) b.flag(3, () => b.both(() => { b.quad([1.46, 0.3, 0.1], [1.78, 0.35, 0.16], [2.0, 2.48, 0.06], [1.46, 2.48, 0.06], 0xffffff) }))
  // roof, with a louvre to let the smoke out
  hip(b, (X0 + X1) / 2, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0, H, { out: 0.42, rise: 0.42, pitch: 1.28, row: 1.8 })
  louvre(b, -1.5, 6.5, -0.6)
  awning(b, -0.15, Z1, 7, 4.78, 0.95, 0.42)
  // tables round the side, under a second cloth
  b.at(X1, 0, -2.75, () => { awning(b, 0, 0, 4.4, 3.75, 2.5, 0.7, false); if (b.level) { pole(b, [-2.2, 3.06, 2.5], [2.2, 3.06, 2.5]); for (const s of both) b.limb([s * 2.12, 0, 2.5], [s * 2.12, 3.1, 2.5], 0.06, 0.05, P.pale, b.fine ? 5 : 3, false) } }, pi / 2)
  bench(b, X1 + 0.42, -2.9, 3.2, pi / 2); table(b, X1 + 1.45, -2.7); stool(b, X1 + 2.35, -2.4); stool(b, X1 + 1.6, -3.75); tumbled(b, X1 + 1.7, -1.35, 0.7); if (b.level) b.at(X1 + 2.2, 0.012, -1.25, () => b.lathe([[0.42, 0], [0, 0.004]], 7, 0x6a1a26), 0, [1.3, 1, 0.8]) // somebody left in a hurry
  // street side of the back room: the price list, a bench, jars, the dog
  bench(b, -5.35, Z1 + 0.42, 1.9); amph(b, -4.05, 0, Z1 + 0.33, 1); dog(b, -4.6, Z1 + 1.15, 0.5, 0.95)
  amph(b, 6.35, 0, -4.95, 1)
  patch(b, left(X0), 3.3, 3.6, 1.2, 0.9); patch(b, left(X0), -4, 1.9, 1.3, 1.1, 'mend'); patch(b, back(Z0), 5.0, 2.4, 1.4, 1.2); patch(b, back(Z0), 0, 3.7, 0.5, -1.5, 'crack'); 
  lampion(b, 1.55, T, 2.4, 0.85)
  wallLamp(b, -3.86, 3.3, Z1); lamp(b, 1.55, 3, 2.4, 4.5, 1); lamp(b, -2.2, 1.7, 4.4, 3, 0); lamp(b, 2.6, 2.6, 4.5, 2.5, 0); lamp(b, 4.9, 2.7, -2.7, 3, 0)
}

// ------------------------------------------------------------ 2. the narrow one: a bar below, rooms to rent up the side stair
function rooms(b) {
  const X0 = -4.1, X1 = 3.2, Z0 = -4.9, Z1 = 4, Y = 4.45, H = 7.3, T = 3.65, A = -3.55, E = 2.5, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2
  wall(b, front(Z1), X0, X1, T, H, [win(-3.15, 5.15, 0.75, 1.15, 'open', GREEN), win(2.25, 5.15, 0.75, 1.15, 'ajar', GREEN, { pot: 1 })], { keep: 1 })
  wall(b, right(X1), -Z1, -Z0, 0, H, [win(3.6, 2.1, 0.7, 0.85, 'lattice', RAW), door(2.35, 0.95, 4.56, 2.05), win(-0.4, 5.5, 0.7, 1, 'open', GREEN), ], { dado: P.ochre, line: P.wine })
  wall(b, back(Z0), -X1, -X0, 0, H, [door(-1.4, 1.1, 0.12, 2.35), win(2, 2, 0.7, 0.85, 'lattice', RAW), win(-1.6, 5.3, 0.7, 1, 'open', RAW), win(2, 5.2, 0.7, 1, 'half', RAW)], { dado: P.ochre })
  wall(b, left(X0), Z0, Z1, 0, H, [door(-2.6, 1.1, 0.12, 2.35), win(0.6, 2.1, 0.7, 0.85, 'lattice', GREEN), win(-3, 5.2, 0.7, 1, 'open', GREEN), win(1.2, 5.2, 0.7, 1, 'cloth', GREEN)], { dado: P.ochre, line: P.wine })
  room(b, A, E, 0.2, Z1, T, { upper: 0xf0d9a8, foot: 0x8f2a20 })
  pier(b, front(Z1), X0, A, 0, T, P.tufa, 0.05); pier(b, front(Z1), E, X1, 0, T, P.tufa, 0.05)
  beam(b, X0, X1, T - 0.06, Z1); if (b.level) for (const [m, a, c] of [[front(Z1), X0, X1], [right(X1), -Z1, -Z0], [left(X0), Z0, Z1], [back(Z0), -X1, -X0]]) bar(b, m, a, Y, c, Y, 0.2, 0.09, P.wood)
  // the counter: painted, with an arm running in along the wall
  arm(b, -2.5, E, 3.15, Z1 - 0.03, { f: (m, a, c, h) => painted(b, m, a, c, h, ['rooster', 'ducks', 'dog', 'jars']), l: (m, a, c, h) => painted(b, m, a, c, h, [null]) }, { plain: 'b' })
  arm(b, 1.65, E, 0.9, 3.15, {}, { plain: 'l', lift: 0.006 })
  slab(b, A, -2.55, 3.4, Z1 + 0.12)
  stove(b, -2.02, 3.57); jar(b, -1.15, 3.57, 'beans'); jar(b, -0.35, 3.57, 'stew'); jar(b, 0.45, 3.57, 'nuts')
  bowl(b, 1.08, HIGH, 3.72, [0xd23b22, 0xe9a92c, 0x5b2f52, 0x86a13a], 1.05); cheese(b, 1.58, HIGH, 3.6, 1, 0.2); platter(b, 2.12, HIGH, 3.72, -0.3); if (b.fine) { loaf(b, 1.2, HIGH, 3.32, 0.8); jug(b, 2.1, HIGH, 3.3, 1) }
  b.at(1.72, HIGH, 1.95, () => steps(b, 1.9, 0, 0.27), -pi / 2)
  pole(b, [A, 3.32, 3.7], [E, 3.32, 3.7]); ;['garlic', 'ham', 'links', 'onion', 'herb', 'duck'].forEach((k, i) => hung(b, -2.85 + i * 0.96, 3.3, 3.7, k, 0.95))
  // the gods on the back wall, a rack of jars under the ceiling
  if (b.level) b.lit(1.35, () => { plate(b, front(0.2), -2.4, 0, 1.35, 2.75, 0xfff0d0, 0.03); if (b.fine) { god(b, front(0.2), -1.75, 1.45, 1.2, MERCURY); god(b, front(0.2), -0.65, 1.45, 1.2, BACCHUS) } })
  for (let i = 0; i < 3; i++) amph(b, -3.2 + i * 0.1, 0.1, 0.8 + i * 0.52, 0.85, i % 2 ? P.clay : P.clayPale, 0, pi / 2)
  // upstairs: the sign of the elephant
  if (b.level) { plate(b, front(Z1), -1.95, 1.35, 4.98, 6.68, 0xf3dfae, 0.03); for (const v of [4.98, 6.68]) bar(b, front(Z1), -1.98, v, 1.38, v, 0.07, 0.045, RED); for (const u of [-1.95, 1.35]) bar(b, front(Z1), u, 4.98, u, 6.68, 0.07, 0.045, RED); paint(b, front(Z1), -0.42, 5.12, 1.22, 'elephant', { sv: 1.1 }) } else plate(b, front(Z1), -1.3, 0.7, 5.1, 6.4, 0x98928c, 0.04)
  pitched(b, cx, cz, X1 - X0, Z1 - Z0, H, { along: 'z', rise: 0.5, out: 0.4, end: 0.42, pitch: 0.98, row: 1.35, vent: false })
  { const m = front(Z1); b.lit(1.5, () => plate(b, m, cx - 0.36, cx + 0.36, 7.65, 8.4, 0x5e3320, 0.04)); if (b.level) { for (const s of both) bar(b, m, cx + s * 0.54, 7.62, cx + s * 0.54, 8.42, 0.34, 0.08, GREEN); bar(b, m, cx - 0.5, 7.6, cx + 0.5, 7.6, 0.1, 0.14, P.wood); bar(b, m, cx - 0.6, 8.47, cx + 0.6, 8.47, 0.12, 0.1, P.wood) } }
  // the stair to the rooms
  const S0 = 3.5, S1 = -1.55, W0 = X1 + 0.06, W1 = 4.5, top = 4.5, n = b.fine ? 13 : 0
  for (let i = 0; i < n; i++) b.box((W0 + W1) / 2, (top * (i + 1)) / n - 0.09, S0 - ((S0 - S1) * (i + 0.5)) / n, W1 - W0, 0.09, 0.42, b.jit(P.pale, 0.07), 'frtd')
  if (!b.fine) b.quad([W0, 0, S0], [W1, 0, S0], [W1, top, S1], [W0, top, S1], P.pale)
  const side = right(W1), rail = right(W1 - 0.02)
  if (b.level) { bar(b, side, -S0, 0, -S1, top - 0.1, 0.3, 0.03, P.wood, -0.05); bar(b, rail, -S0, 1.0, -S1, top + 0.95, 0.09, 0.04, P.wood, -0.05); for (let i = 0; i <= 5; i++) { const t = i / 5; bar(b, rail, -S0 + (S0 - S1) * t, top * t, -S0 + (S0 - S1) * t, top * t + 1, 0.08, 0.03, P.wood, -0.05) } }
  b.box((W0 + W1) / 2, top - 0.14, (S1 - 3.1) / 2, W1 - W0, 0.14, 3.1 + S1, P.pale, b.level ? 'fblrtd' : 'frt')
  if (b.level) { bar(b, rail, -S1, top + 0.95, 3.1, top + 0.95, 0.09, 0.04, P.wood, -0.05); for (const u of [2.05, 2.57, 3.06]) bar(b, rail, u, top, u, top + 0.95, 0.08, 0.03, P.wood, -0.05); bar(b, back(-3.06), -W1, top + 0.95, -W0, top + 0.95, 0.09, 0.04, P.wood); for (const z of [S1 - 0.1, -3.0]) b.box(W1 - 0.12, 0, z, 0.16, top - 0.14, 0.16, P.wood, b.fine ? 'fblr' : 'fr'); for (const z of b.fine ? [S1 - 0.1, -3.0] : []) b.limb([X1, top - 1.1, z], [W1 - 0.25, top - 0.14, z], 0.06, 0.06, P.wood, 4, false) }
  slope(b, (u, s, h) => [X1 + 1.0 * (1 - s), 6.72 + 0.42 * s + h, -1.6 - 1.5 * u], 1.5, 1.05, { pitch: 0.5 })
  if (b.fine) for (const z of [-1.7, -3]) b.limb([X1, 6.45, z], [X1 + 0.8, 6.82, z], 0.05, 0.05, P.wood, 4, false)
  // stores under the stair, and the street
  for (const [z, s, c] of [[-2.6, 1, P.clay], [-2.05, 1, P.clayPale], [-1.5, 1, P.clay]]) amph(b, X1 + 0.38, 0, z, s, c, 0, pi / 2)
  dog(b, -3.15, 5.2, -0.5, 0.85, 0x2c211e); stool(b, 2.95, 5.2)
  // a lodger's bundle, hat and stick at the foot of the stair, and what somebody owes, scratched on the pier
  if (b.level) { b.at(4.7, 0, 4.2, () => { b.lathe([[0.24, 0], [0.34, 0.22], [0.2, 0.52], [0.06, 0.6], [0.14, 0.76]], b.fine ? 7 : 4, 0xb98a52); if (b.fine) { b.at(0.02, 0.66, 0.1, () => b.lathe([[0.36, 0], [0.16, 0.05], [0.13, 0.18], [0, 0.2]], 8, 0xd9b67e), 0, 1, 0.35) } }); b.limb([3.05, 0, 4.42], [2.86, 2.25, 4.1], 0.035, 0.045, P.oak, b.fine ? 5 : 3, false) }
  if (b.fine) for (let i = 0; i < 9; i++) bar(b, front(Z1), 2.62 + i * 0.055 + (i > 4 ? 0.1 : 0), 1.62, 2.62 + i * 0.055 + (i > 4 ? 0.1 : 0) + 0.02, 1.9, 0.026, 0.066, 0xfff2d8, 0.06)
  patch(b, left(X0), 2.4, 3.6, 1.5, 1.1); patch(b, left(X0), 3.5, 5, -0.5, 1.8, 'crack'); patch(b, back(Z0), 0.2, 3.5, 1.5, 1.1); patch(b, right(X1), 1.2, 1.9, 1.3, 1)
  washing(b, [W1 - 0.05, top + 0.9, -3.0], [W1 - 0.05, 5.3, S1], [[0.5, 0.75, 0.7, P.linen]], 0.02)
  if (b.level) b.flag(3, () => b.both(() => { b.quad([A + 0.02, 0.5, 3.86], [A + 0.36, 0.55, 3.7], [A + 0.62, 3.6, 3.78], [A + 0.02, 3.6, 3.86], 0xffffff) })) // the curtain at the way in, pulled aside
  lampion(b, -0.9, T, 2.4, 0.75)
  wallLamp(b, 2.85, 2.95, Z1); lamp(b, -0.9, 2.85, 2.4, 4.5, 1); lamp(b, -2, 1.7, 4.3, 2.8, 0); lamp(b, 1.8, 2.5, 4.4, 2.2, 0); lamp(b, X1 + 0.7, 6.3, -2.3, 1.6, 0)
}

// ------------------------------------------------------------ 3. the tavern with a vine-covered yard
function vine(b) {
  const X0 = -4, X1 = 2.4, Z0 = -2.6, Z1 = 3.9, H = 3.85, T = 3.3, A = -3.1, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, YX = 6.6, YZ0 = -5.5, YZ1 = 4.3
  wall(b, front(Z1), X0, A, 0, H, [], { dado: P.teal, line: C.gold }); wall(b, front(Z1), A, X1, T, H); wall(b, right(X1), 0.5, -Z0, 0, H, [], { dado: P.teal, line: C.gold }); wall(b, right(X1), -Z1, 0.5, T, H)
  wall(b, back(Z0), -X1, -X0, 0, H, [door(-1.2, 1.1, 0.12, 2.3)], { dado: P.teal }); wall(b, left(X0), Z0, Z1, 0, H, [], {})
  room(b, A, X1, -0.5, Z1, T, { upper: 0xf2d08a, foot: 0x2f6f74, sides: 'l' })
  pier(b, front(Z1), 1.9, X1, 0, T, P.tufa, 0.05); pier(b, right(X1), -Z1, -3.2, 0, T, P.tufa, 0.05); plate(b, left(1.9), 3.2, Z1, 0, T, dim(P.tufa, 0.85)); plate(b, back(3.2), -X1, -1.9, 0, T, dim(P.tufa, 0.7))
  beam(b, A - 0.15, X1 + 0.1, T - 0.06, Z1, 0.26); if (b.level) b.at(X1, 0, 0, () => beam(b, -Z1 - 0.08, 0.65, T - 0.06, 0, 0.26), pi / 2)
  const mix = (m, a, c, h) => { painted(b, m, a, c, 0.99, c - a > 3 ? [null, 'ducks', null] : [null, null], { ground: 0xefd9a4, frame: 0x7c2a22 }); if (b.level) { const n = c - a > 3 ? 3 : 2, w = (c - a) / n; for (let i = 0; i < n; i++) if (n < 3 || i !== 1) crazy(b, m, a + w * i + 0.16, a + w * (i + 1) - 0.16, 0.27, 0.86, { h: 0.055, size: 0.36 }) } }
  arm(b, -1.9, 1.9, 3.05, Z1 - 0.03, { f: mix, l: (m, a, c, h) => painted(b, m, a, c, h, [null], { ground: 0xefd9a4, frame: 0x7c2a22 }) }, { plain: 'b' }); arm(b, 1.55, X1 - 0.03, 0.6, 3.2, { r: mix }, { plain: 'lb', lift: 0.006 })
  slab(b, A, -1.95, 3.4, Z1 + 0.12); slab(b, 2, X1 + 0.12, -0.45, 0.5)
  jar(b, -1.42, 3.47, 'wine'); jar(b, -0.62, 3.47, 'olive'); jar(b, 0.18, 3.47, 'chick'); cheese(b, 0.82, HIGH, 3.6, 1.05, 0.5); if (b.fine) { cheese(b, 0.86, HIGH + 0.18, 3.58, 0.7, 2) } bowl(b, 1.42, HIGH, 3.6, [0x5b2f62, 0x7a3a70, 0x4a2450], 1.05)
  stove(b, 1.98, 2.6); jar(b, 1.98, 1.72, 'stew'); bowl(b, 1.98, HIGH, 1.0, [0xd23b22, 0xe9a92c, 0xc9552a], 1.05)
  pole(b, [A, 3.02, 3.5], [1.95, 3.02, 3.5]); ;['onion', 'links', 'herb', 'ham', 'garlic'].forEach((k, i) => hung(b, -2.45 + i * 0.95, 3, 3.5, k, 0.85)); pole(b, [2.1, 3.02, -0.5], [2.1, 3.02, 3.2]); hung(b, 2.1, 3, 1.2, 'garlic', 0.8); hung(b, 2.1, 3, 0.6, 'herb', 0.8)
  b.at(-1.9, 0, 0.12, () => steps(b, 1.9, 0.08, 0.27, 3, 0.95)); amph(b, 0.45, 0.1, -0.1, 0.95, P.clay, -0.3)
  pitched(b, cx, cz, X1 - X0, Z1 - Z0, H, { rise: 0.42, out: 0.42, end: 0.38, pitch: 1.18, row: 1.5, vent: true })
  // the kitchen lean-to
  const K0 = -6.45, KZ0 = -2.4, KZ1 = 2.5, KH = 2.8
  wall(b, front(KZ1), K0, X0, 0, KH, [door(-4.82, 0.95, 0.1, 2.25)], { dado: P.teal }); wall(b, back(KZ0), -X0, -K0, 0, KH, [], { dado: P.teal }); wall(b, left(K0), KZ0, KZ1, 0, KH, [win(0.8, 1.3, 0.8, 0.7, 'lattice', RAW)], { dado: P.teal })
  b.at((K0 + X0) / 2, 0, (KZ0 + KZ1) / 2, () => lean(b, 0, 0, KZ1 - KZ0, X0 - K0, KH, 0.4, { out: 0.3, pitch: 1.2 }), -pi / 2)
  if (b.level) { b.box(-4.75, 3.0, -1.2, 0.62, 1.35, 0.62, 0xb5714a, 'fblr'); b.box(-4.75, 4.35, -1.2, 0.78, 0.12, 0.78, P.clay, 'fblrtd'); if (b.fine) b.box(-4.75, 4.47, -1.2, 0.4, 0.05, 0.4, INK, 't') }
  if (b.fine) for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) b.at(-6.4, 0.15 + r * 0.25, 3.3 - r * 0.14 - i * 0.29, () => b.lathe([[0, 0], [0.145, 0], [0.145, 0.75], [0, 0.75]], 5, [0xd9a86a, P.oak, 0xd9a86a]), 0, 1, 0, -pi / 2) // firewood
  // the yard: low walls with a tile coping, higher at the back
  const fence = (x0, z0, x1, z1, h) => { const w = Math.abs(x1 - x0) || 0.3, d = Math.abs(z1 - z0) || 0.3, x = (x0 + x1) / 2, z = (z0 + z1) / 2; b.flag(1, () => b.box(x, 0, z, w, h, d, P.plaster, b.level ? 'fblr' : w > d ? 'fb' : 'lr')); b.box(x, h, z, w + 0.16, 0.12, d + 0.16, 0xc8603a, b.level ? 'fblrt' : 't') }
  fence(4.05, YZ1, YX + 0.15, YZ1, 0.95); fence(YX, YZ0 + 0.15, YX, YZ1 - 0.15, 1.05); fence(X1 - 0.05, YZ0, YX + 0.15, YZ0, 1.9); fence(-6.45, YZ0, X1 - 0.05, YZ0, 1.9); fence(-6.3, YZ0 + 0.15, -6.3, KZ0, 1.9)
  if (b.level) b.quad([X1, 0.02, YZ1], [YX, 0.02, YZ1], [YX, 0.02, YZ0], [X1, 0.02, YZ0], 0xd2a878)
  // arbour
  const px = [2.55, 6.25], pz = [YZ1 - 0.1, 1.1, -2.1, -5.15], PY = 3.35
  for (const x of px) for (const z of b.level ? pz : [pz[0]]) b.box(x, 0, z, 0.15, PY, 0.15, P.wood, b.fine ? 'fblr' : 'fr')
  if (b.level) for (const x of px) b.box(x, PY, -0.45, 0.14, 0.14, 9.9, P.wood, 'fblrtd')
  if (b.level) for (let i = 0; i < (b.fine ? 7 : 3); i++) b.box(4.6, PY + 0.14, YZ1 + 0.1 - (9.7 * i) / (b.fine ? 6 : 2), 4.1, 0.08, 0.09, P.pale, b.fine ? 'fblrtd' : 'fbt')
  b.sway(0.03, () => {
    if (!b.level) return b.box(4.6, PY + 0.1, -0.7, 4.1, 0.32, 9.2, P.leaf, 'frlt')
    const N = b.fine ? 25 : 12
    for (let i = 0; i < N; i++) { // thick at the sides and the back, open in the middle so the tables show
      const t = (i + 0.5) / N, edge = i % 3, x = edge === 0 ? 2.95 + fleck(i, 1) * 0.5 : edge === 1 ? 6.2 - fleck(i, 2) * 0.5 : 3.7 + fleck(i, 3) * 1.8, z = 4.1 - 9.2 * t, r = (b.fine ? 0.62 : 1.05) * (0.8 + 0.4 * fleck(i, 5))
      leaves(b, x, PY + 0.24 + 0.1 * fleck(i, 6), z, r, 0.32, b.fine ? b.jit([P.leaf, P.leafDark, 0x8aa04a][i % 3], 0.1) : [P.leaf, P.leafDark][i % 2])
      if (b.fine && i % 3 !== 2) b.at(x + (edge ? -0.15 : 0.15), PY - 0.34, z + 0.2, () => b.lathe([[0, -0.24], [0.13, 0.14], [0, 0.34]], 4, b.jit([0x5b2f62, 0x7a3a70, 0x9aa83c][i % 3], 0.1)))
    }
  })
  if (b.fine) for (const [x, z] of [[2.55, 4.05], [6.25, 4.05], [6.25, -2.25]]) { for (let k = 0; k < 3; k++) b.limb([x + 0.13 * Math.sin(k * 2.2), k * 1.12, z + 0.13 * Math.cos(k * 2.2)], [x + 0.13 * Math.sin(k * 2.2 + 2.2), k * 1.12 + 1.12, z + 0.13 * Math.cos(k * 2.2 + 2.2)], 0.055, 0.045, 0x7a5a38, 3, false); leaves(b, x + 0.05, 2.7, z, 0.34, 0.45, b.jit(P.leafDark, 0.1)) }
  // three couches of masonry round a table, and stools nearer the street
  const couch = (x, z, w, d, side) => { if (!b.level) return; b.box(x, 0, z, w, 0.62, d, 0xd9b98c, b.level ? 'fblrt' : 'ft'); if (b.level) { b.flag(3, () => b.box(x, 0.62, z, w - 0.12, 0.14, d - 0.12, 0xffffff, 'fblrt')); if (b.fine) b.box(x + (side === 'l' ? 0.3 : side === 'r' ? -0.3 : 0), 0.76, z + (side ? 0 : 0.25), side ? 0.28 : w * 0.8, 0.16, side ? d * 0.8 : 0.28, P.linen, 'fblrt') } }
  couch(4.6, -4.75, 3.8, 1, ''); couch(3.2, -3.05, 1, 2.35, 'l'); couch(6.0, -3.05, 1, 2.35, 'r'); table(b, 4.6, -3.1, { r: 0.6, h: 0.78, stone: true })
  table(b, 4.95, 1.4); stool(b, 4.1, 1.15); stool(b, 5.75, 1.75)
  // Bacchus and Mercury on the wall to the yard
  if (b.level) { const m = right(X1); plate(b, m, 0.75, 2.45, 1.35, 3.2, 0xfff0d0, 0.03); for (const v of [1.35, 3.2]) bar(b, m, 0.72, v, 2.48, v, 0.07, 0.05, RED); if (b.fine) { god(b, m, 1.15, 1.45, 1.5, MERCURY); god(b, m, 2.05, 1.45, 1.5, BACCHUS) } }
  // behind: a fig tree, big jars sunk in the ground
  if (b.level) b.limb([-4.4, 0, -4.1], [-4.2, 2.4, -4.2], 0.2, 0.13, 0x8a6a48, b.fine ? 6 : 3, false)
  b.sway(0.03, () => { for (const [x, y, z, r] of b.level ? [[-4.9, 3, -4.0, 1.0], [-3.6, 3.1, -4.3, 1.0], ...(b.fine ? [[-4.2, 3.8, -4.1, 1.05]] : [])] : [[-4.2, 3.3, -4.2, 1.3]]) b.blob(x, y, z, r, r * 0.8, r * 0.85, b.fine ? b.jit(P.leafDark, 0.12) : P.leafDark, b.fine ? 6 : 4) })
  if (b.level) for (const x of [-2.0, -0.4]) b.at(x, 0, -4.3, () => { b.lathe([[0.62, 0], [0.5, 0.28], [0.56, 0.38], [0.4, 0.38]], b.fine ? 7 : 4, P.clay); b.lathe([[0.42, 0.36], [0, 0.42]], b.fine ? 7 : 4, P.pale) })
  dog(b, 4.9, 4.95, -0.35, 0.9, 0x8a5a34)
  patch(b, back(Z0), 3.0, 2.6, 1.2, 1); patch(b, back(YZ0 - 0.15), -3.4, 1.0, 1.9, 1.1); patch(b, back(YZ0 - 0.15), 1.6, 0.9, 1.5, 0.9, 'mend'); patch(b, back(YZ0 - 0.15), 5.6, 1.2, 1.2, 0.9, 'mend'); patch(b, right(YX + 0.15), 2.6, 0.5, 1.3, 0.6, 'mend')
  wallLamp(b, -3.45, 2.7, Z1); lamp(b, -0.4, 2.7, 2, 4.2, 0); lamp(b, 0.8, 2.3, 4.3, 2.4, 0)
  for (const z of [1.4, -3.1]) { lampion(b, 4.6, PY + 0.14, z, 0.95); lamp(b, 4.6, 2.5, z, 4, 1) }
}

// ------------------------------------------------------------ 4. a unit of a joined row: flat sides, a tiled pentice, a horseshoe counter
function row(b) {
  const X = 4.5, Z0 = -5.3, Z1 = 4, Y = 4.35, H = 7.05, T = 3.55, A = -2.5, E = 3.62
  wall(b, front(Z1), -X, A, 0, Y, [door(-3.62, 1.05, 0.12, 2.4), win(-3.62, 3.35, 0.6, 0.55, 'lattice', RED)], { dado: 0x33586a, line: P.stucco }); wall(b, front(Z1), A, E, T, Y); wall(b, front(Z1), E, X, 0, Y, [], { dado: 0x33586a, line: P.stucco })
  wall(b, front(Z1), -X, X, Y, H, [win(-3.6, 5.4, 0.75, 1.1, 'open', RED), win(3.6, 5.4, 0.75, 1.1, 'half', RED, { pot: 1 })], { keep: 1 })
  wall(b, back(Z0), -X, X, 0, H, [door(1.4, 1.1, 0.12, 2.35), win(-1.8, 2, 0.75, 0.9, 'lattice', RAW), win(-2.8, 5.2, 0.7, 1, 'open', RAW), win(0.2, 5.3, 0.7, 1, 'shut', RAW), win(2.9, 5.2, 0.7, 1, 'ajar', RAW)], { dado: 0x33586a })
  wall(b, left(-X), Z0, Z1, 0, H); wall(b, right(X), -Z1, -Z0, 0, H)
  room(b, A, E, 0, Z1, T, { upper: 0xe9b95c, foot: 0x7c2320 })
  beam(b, A - 0.2, E + 0.2, T - 0.06, Z1)
  for (const [a, c] of [[A - 0.34, A], [E, E + 0.38]]) pier(b, front(Z1), a, c, 0, T, P.tufa, 0.05)
  // the pentice over the shopfront: it runs on into the next house
  slope(b, (u, s, h) => [X * (2 * u - 1), 4.22 + 0.55 * s + h, Z1 + 1.15 * (1 - s)], 2 * X, 1.3, { pitch: 0.9 })
  b.quad([-X, 4.2, Z1 + 1.13], [-X, 4.2, Z1], [X, 4.2, Z1], [X, 4.2, Z1 + 1.13], P.plank); b.box(0, 4.1, Z1 + 1.05, 2 * X, 0.16, 0.12, P.wood, b.level ? 'fbd' : 'f')
  if (b.fine) for (const x of [-4.3, -2.75, 0.3, 3.85]) { b.limb([x, 3.6, Z1], [x, 4.12, Z1 + 0.95], 0.07, 0.07, P.wood, 4, false); b.box(x, 4.06, Z1 + 0.5, 0.13, 0.14, 1.05, P.wood, 'flrd') }
  // the counter: three arms, painted red with lozenges of marble
  const lozenge = (m, a, c, h) => { painted(b, m, a, c, h, range(Math.max(1, Math.round((c - a) / 1.6))).map(() => null), { ground: 0x2f6470, frame: 0xa8321f }); if (!b.level) return; const n = Math.max(1, Math.round((c - a) / 1.6)), W = (c - a) / n; for (let i = 0; i < n; i++) { const u = a + W * (i + 0.5), v = 0.57; [[0.52, 0.26, 0xf3e8d2], [0.36, 0.18, 0xe2ab3f], [0.2, 0.1, 0x8a3b3c]].forEach(([p, q, col], k) => { if (b.fine || k < 2) b.quad(m(u - p, v, 0.045 + k * 0.006), m(u, v - q, 0.045 + k * 0.006), m(u + p, v, 0.045 + k * 0.006), m(u, v + q, 0.045 + k * 0.006), col) }) } }
  arm(b, A, 2.5, 3.15, Z1 - 0.03, { f: lozenge, r: (m, a, c, h) => painted(b, m, a, c, h, [null], { ground: 0x2f6470, frame: 0xa8321f }) }, { plain: 'b' }); arm(b, A, A + 0.85, 1.6, 3.15, {}, { plain: 'rb', lift: 0.006 }); arm(b, 1.65, 2.5, 1.6, 3.15, { r: (m, a, c, h) => painted(b, m, a, c, h, [null], { ground: 0x2f6470, frame: 0xa8321f }) }, { plain: 'lb', lift: 0.006 })
  slab(b, 2.6, E, 3.4, Z1 + 0.12)
  loaf(b, -2.08, HIGH, 3.72, 1.05); loaf(b, -2.1, HIGH, 3.28, 0.95); loaf(b, -2.08, HIGH + 0.15, 3.5); jar(b, -1.3, 3.57, 'fig'); jar(b, -0.5, 3.57, 'stew'); jar(b, 0.3, 3.57, 'beans'); platter(b, 1.06, HIGH, 3.62, 0.1); stove(b, 2.0, 3.55)
  jar(b, 2.07, 2.65, 'olive'); jar(b, -2.07, 2.5, 'nuts'); bowl(b, 2.07, HIGH, 1.95, [0xd23b22, 0xe9a92c, 0x86a13a])
  pole(b, [A, 3.26, 3.66], [E, 3.26, 3.66]); ;['ham', 'links', 'garlic', 'duck', 'links', 'onion'].forEach((k, i) => hung(b, -2.05 + i * 0.88, 3.24, 3.66, k, 0.9))
  // a wooden rack of jars at the back, shelves of cups under it
  if (b.level) { b.box(-0.9, 1.95, 0.35, 3.1, 0.08, 0.6, P.wood, 'fbd'); for (const x of [-2.4, 0.6]) b.box(x, 0.1, 0.6, 0.1, 3.4, 0.1, P.wood, b.fine ? 'fblr' : 'f'); b.box(-0.9, 2.55, 0.64, 3.1, 0.08, 0.06, P.wood, 'fbt') }
  for (let i = 0; i < (b.fine ? 6 : 3); i++) amph(b, -2.12 + i * (b.fine ? 0.49 : 1.2), 2.02, 0.36, 0.92, [P.clay, P.clayPale, 0xa85a34][i % 3])
  b.at(-0.9, 0, 0.66, () => steps(b, 2.6, 0.08, 0.25, 2, 0.95))
  if (b.level) b.lit(1.35, () => { plate(b, front(0), 1.5, 3.3, 1.4, 2.95, 0xfff0d0, 0.03); if (b.fine) { god(b, front(0), 1.95, 1.5, 1.3, MERCURY); god(b, front(0), 2.85, 1.5, 1.3, BACCHUS) } })
  // upstairs: the lucky phoenix between two peacocks
  if (b.level) { const m = front(Z1); plate(b, m, -2.35, 2.35, 5.3, 6.72, 0xf4e2b4, 0.03); for (const v of [5.3, 6.72]) bar(b, m, -2.38, v, 2.38, v, 0.07, 0.045, RED); for (const u of both) bar(b, m, u * 2.35, 5.3, u * 2.35, 6.72, 0.07, 0.045, RED); paint(b, m, 0, 5.42, 1.05, 'phoenix'); for (const s of both) paint(b, m, s * 1.15, 5.44, 1.1, 'peacock', { flip: -s }) } else plate(b, front(Z1), -0.7, 0.7, 5.5, 6.5, 0xd8642a, 0.04)
  pitched(b, 0, (Z0 + Z1) / 2, 2 * X, Z1 - Z0, H, { out: 0.45, end: 0, boards: [], vent: false, pitch: 1.0, row: 1.4 })
  amph(b, 4.08, 0, Z1 + 0.32, 1); amph(b, -2.67, 0, Z1 + 0.33, 0.9, P.clayPale); stool(b, 3.55, 5.0)
  for (const [m, s] of [[left(-X), 1], [right(X), -1]]) { patch(b, m, s * 1.4, 2.6, 2, 1.6); patch(b, m, -s * 2.4, 5.2, 1.9, 1.3, 'mend'); patch(b, m, s * 3, 5.6, 0.5, -2, 'crack') }
  patch(b, back(Z0), 3.3, 3.2, 1.3, 1); patch(b, back(Z0), -0.6, 3.7, 1.2, 0.7, 'mend')
  lampion(b, 0.95, T, 2.4, 0.75)
  cat(b, 2.72, 4.66, Z1 + 0.62, 0.35) // on the warm tiles, over the hanging duck
  wallLamp(b, -2.72, 2.95, Z1); lamp(b, 0.95, 2.75, 2.4, 4.5, 1); lamp(b, 2, 1.7, 4.3, 2.6, 0); lamp(b, -1.6, 2.5, 4.4, 2.2, 0)
}

export default {
  id: 'thermopolium', kind: 'street', name: 'Thermopolium', sub: 'Snack bar and tavern, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Jars sunk in a masonry counter, a fire at one end and little marble steps for cups at the other: a bar on Mercury Street in Pompeii had all three.' },
    { kind: 'known', text: 'The painted rooster and hanging ducks copy a Pompeian counter dug out in 2020. Its jars held bits of duck, pig, goat, fish and snail.' },
    { kind: 'known', text: 'Prices are from a wall in Pompeii: one coin for a drink, two for a better one, four for Falernian, the famous wine.' },
    { kind: 'known', text: 'In 55 BC Cicero sneered at a consul creeping out of a tavern, hood up, in slippers, breathing its fumes. Such places were already part of Rome.' },
    { kind: 'likely', text: 'What the counter jars held is argued over: rough clay is hard to clean, so many scholars say nuts, beans and dried fruit, not hot soup. One in Pompeii did hold wine.' },
    { kind: 'likely', text: 'Romans said popina, caupona or taberna. “Thermopolium” is a joke word known only from the plays of Plautus.' },
    { kind: 'guessed', text: 'The buildings around the counters, their colours, and marble this early. No bar of 50 BC stands in Rome; nearly everything here comes from Pompeii, over a century later.' },
  ],
  pieces: { corner: { w: 14, d: 12, draw: corner }, rooms: { w: 10, d: 12, draw: rooms }, vine: { w: 14, d: 12, draw: vine }, row: { w: 9, d: 12, draw: row } },
}
