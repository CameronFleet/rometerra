// What stands in each kind of shop (room-kit.js draws the room round it). Two shops of a kind differ in their colours, in the
// order of the goods and here and there in a thing or two; `b.rand` goes by where the shop stands, so a shop never changes.
import { dim, mix, range } from './room-kit.js'
const RED = 0xa93426, OCHRE = 0xe3ab4c, CREAM = 0xf8e6c2, WHITE = 0xfff4dc, GOLD = 0xffbf45, WINE = 0x801d22, TEAL = 0x2b7f8c, NAVY = 0x1f4c66, GREEN = 0x43775a, BLACK = 0x33262a
const WOOD = 0x844128, OAK = 0x6d3c24, PALE = 0xb9834e, CLAY = 0xc76a3e, BUFF = 0xdca26c, STONE = 0xf0d9b4, BRICK = 0xc4603a, MARBLE = 0xf6ecdc, IRON = 0x4a4744, BRONZE = 0xb07832, WICKER = 0xc99850, SACK = 0xd9b67e, FLAME = 0xffdc6a, EMBER = 0xff7a26
const both = [-1, 1], turnOf = (list, k) => list.map((_, i) => list[(i + k) % list.length])

// ---- things
const JAR = [[0.1, 0, 0.8], [0.24, 0.24, 0.95], [0.21, 0.42], [0.09, 0.54], [0.13, 0.64, 1.05]], JUG = [[0.12, 0, 0.8], [0.19, 0.16], [0.08, 0.32], [0.11, 0.4]], CUP = [[0.055, 0, 0.85], [0.1, 0.13]], BOWL = [[0.09, 0, 0.8], [0.2, 0.1], [0.23, 0.15]]
const jar = (b, x, y, z, c = CLAY, s = 1, n = 7) => { b.turned(x, y, z, JAR, n, c, s); b.turned(x, y + 0.62 * s, z, [[0.12, 0], [0, 0.001]], n, dim(c, 0.35), s) }
const jug = (b, x, y, z, c = CLAY, s = 1, side = 1) => { b.turned(x, y, z, JUG, 5, c, s); b.turned(x, y + 0.38 * s, z, [[0.1, 0], [0, 0.001]], 5, dim(c, 0.4), s); b.box(x + side * 0.2 * s, y + 0.14 * s, z, 0.035 * s, 0.22 * s, 0.05 * s, c, 'fbr' + (side < 0 ? 'l' : '')); b.box(x + side * 0.15 * s, y + 0.33 * s, z, 0.13 * s, 0.035 * s, 0.05 * s, c, 'fbtd') }
const cup = (b, x, y, z, c = CLAY, s = 1) => { b.turned(x, y, z, CUP, 5, c, s); b.turned(x, y + 0.11 * s, z, [[0.095, 0], [0, 0.001]], 5, 0x5a1c22, s) }
const bowl = (b, x, y, z, c, full, s = 1, heap = 0.09) => { b.turned(x, y, z, BOWL, 8, c, s); b.turned(x, y + 0.13 * s, z, [[0.21, 0], [0.12, heap * 0.7], [0, heap]], 8, full, s) }
const basket = (b, x, y, z, s = 1, c = WICKER) => { b.turned(x, y, z, [[0.24, 0, 0.75], [0.31, 0.14, 0.9], [0.32, 0.27]], 8, (i, j) => dim(c, (i + j) % 2 ? 0.82 : 1), s); b.turned(x, y + 0.2 * s, z, [[0.3, 0], [0, 0.001]], 8, dim(c, 0.5), s) }
// An amphora with its two handles, standing in a rack or leaning on a wall.
const amphora = (b, x, y, z, c = CLAY, s = 1, lean = 0, ry = 0) => b.at(x, y, z, () => {
  b.turned(0, 0, 0, [[0.03, 0, 0.7], [0.19, 0.36, 0.9], [0.2, 0.64], [0.07, 0.9], [0.09, 1.16]], 6, c)
  b.turned(0, 1.16, 0, [[0.09, 0], [0, 0.03]], 6, 0xe8d3a6)
  for (const q of both) b.stick([q * 0.15, 0.82, 0], [q * 0.13, 1.08, 0], 0.024, c, 3)
}, ry, s, lean)
// (Of the lower tier, behind a counter, only the upper half.)
const necks = (b, x, y, z, c, s) => { b.turned(x, y, z, [[0.2, 0.5], [0.07, 0.9], [0.09, 1.16]], 6, c, s); b.turned(x, y + 1.16 * s, z, [[0.09, 0], [0, 0.03]], 6, 0xe8d3a6, s) }
const sack = (b, x, y, z, s = 1, full = null, c = SACK) => { b.turned(x, y, z, [[0.24, 0, 0.75], [0.31, 0.18, 0.9], [0.28, 0.42], [0.22, 0.52], [0.27, 0.6, 1.08]], 7, c, s); b.turned(x, y + 0.53 * s, z, [[0.22, 0], [0, 0.09]], 7, full ?? dim(c, 0.6), s) }
const tub = (b, x, y, z, s, full, c = PALE) => { b.turned(x, y, z, [[0.36, 0, 0.8], [0.42, 0.5]], 10, (i) => dim(c, i % 2 ? 0.86 : 1), s); b.turned(x, y + 0.42 * s, z, [[0.4, 0], [0, 0.001]], 10, full, s); for (const h of [0.08, 0.36]) b.turned(x, y + h * s, z, [[0.385 + h * 0.12, 0], [0.39 + h * 0.12, 0.06]], 10, BRONZE, s) }
const stool = (b, x, z, c = PALE, s = 1) => { b.box(x, 0.45, z, 0.44 * s, 0.07, 0.36 * s, c, 'fblrtd'); for (const p of both) for (const q of both) b.box(x + p * 0.16 * s, 0.067, z + q * 0.12 * s, 0.06, 0.39, 0.06, dim(c, 0.8), p > 0 ? 'fbr' : 'fbl') }
const table = (b, x, z, c = PALE, r = 0.64) => { b.turned(x, 0.78, z, [[r - 0.05, 0, 0.7], [r, 0.02, 0.8], [r, 0.09]], 10, c); b.turned(x, 0.87, z, [[r, 0], [0, 0.001]], 10, (i) => dim(c, i % 2 ? 1.12 : 1.04)); for (const i of range(3)) { const a = i * 2.094 + 0.4; b.stick([x + Math.sin(a) * r * 0.75, 0.067, z + Math.cos(a) * r * 0.75], [x + Math.sin(a) * r * 0.45, 0.8, z + Math.cos(a) * r * 0.45], 0.05, OAK) } }
const loaf = (b, x, y, z, s = 1, c = 0xd98f43) => b.turned(x, y, z, [[0.25, 0, 0.72], [0.29, 0.09, 0.95], [0.18, 0.18, 1.12], [0, 0.15, 0.8]], 8, (i) => dim(c, i % 2 ? 0.84 : 1.06), s)
const fish = (b, x, y, z, ry, s, c) => b.at(x, y, z, () => {
  const B = mix(c, WHITE, 0.6), P = (t, r, h) => [[r, 0, t], [0, h, t], [-r, 0, t]], N = [0, 0.03, 0.42], A = P(0.18, 0.12, 0.15), D = P(-0.16, 0.085, 0.11), E = [0, 0.05, -0.38]
  b.tri(A[0], A[1], N, B); b.tri(A[1], A[2], N, c); b.tri(D[0], E, D[1], B); b.tri(D[1], E, D[2], c)
  b.quad(A[0], D[0], D[1], A[1], mix(c, WHITE, 0.3)); b.quad(A[1], D[1], D[2], A[2], c)
  b.tri([0, 0.06, -0.32], [0.13, 0.05, -0.56], [-0.13, 0.05, -0.56], dim(c, 0.8))
  b.box(0.065, 0.085, 0.26, 0.03, 0.03, 0.03, BLACK, 'frt')
}, ry, s)
const flame = (b, x, y, z, s = 1) => b.turned(x, y, z, [[0.045, 0], [0, 0.17]], 5, FLAME, s)
const clayLamp = (b, x, y, z, s = 1) => { b.ball(x, y + 0.04 * s, z, 0.1 * s, 0.05 * s, 0.1 * s, CLAY, 6); b.box(x, y + 0.03 * s, z + 0.12 * s, 0.05 * s, 0.03 * s, 0.09 * s, CLAY); flame(b, x, y + 0.05 * s, z + 0.15 * s, 0.8 * s) }
// A bronze lamp on its chains under the ceiling, with two or three wicks.
const hanging = (b, x, z, y = 3.25, n = 3) => { b.turned(x, y, z, [[0.05, -0.05, 0.7], [0.22, 0.02, 0.85], [0.24, 0.08], [0, 0.13]], 9, BRONZE); for (const i of range(3)) { const a = (i * 6.283) / 3; b.stick([x + Math.sin(a) * 0.2, y + 0.08, z + Math.cos(a) * 0.2], [x, y + 0.7, z], 0.012, BRONZE, 3) } b.stick([x, y + 0.7, z], [x, 4.6, z], 0.014, BRONZE, 3); for (const i of range(n)) { const a = (i * 6.283) / n + 0.5; b.box(x + Math.sin(a) * 0.26, y + 0.03, z + Math.cos(a) * 0.26, 0.09, 0.05, 0.09, BRONZE, 'fblrtd'); flame(b, x + Math.sin(a) * 0.29, y + 0.08, z + Math.cos(a) * 0.29, 1.1) } }
const shelf = (b, x, y, z, w, d = 0.34, c = PALE) => { b.box(x, y, z + d / 2, w, 0.06, d, c, 'flrtd', 0.9); for (const s of both) { b.box(x + s * (w / 2 - 0.22), y - 0.24, z + 0.05, 0.07, 0.24, 0.1, OAK, 'flr'); b.box(x + s * (w / 2 - 0.22), y - 0.07, z + d / 2 - 0.02, 0.07, 0.07, d - 0.08, OAK, 'flrd') } }
const bunch = (b, x, y, z, c, s = 1) => { b.turned(x, y - 0.52 * s, z, [[0, 0, 0.8], [0.13, 0.14, 0.85], [0.02, 0.5, 1.1]], 5, (i) => dim(c, i % 2 ? 0.78 : 1.1), s); b.turned(x, y - 0.11 * s, z, [[0.05, 0], [0.05, 0.05]], 4, SACK, s) }
const plant = (b, x, y, z, c, s = 1) => { b.turned(x, y, z, [[0.13, 0, 0.8], [0.19, 0.24], [0.21, 0.28]], 7, CLAY, s); for (const i of range(9)) { const a = i * 2.4, o = 0.16 + (i % 3) * 0.07, h = 0.75 - (i % 3) * 0.13; b.two([x + Math.sin(a - 0.5) * 0.1 * s, y + 0.27 * s, z + Math.cos(a - 0.5) * 0.1 * s], [x + Math.sin(a + 0.5) * 0.1 * s, y + 0.27 * s, z + Math.cos(a + 0.5) * 0.1 * s], [x + Math.sin(a) * o * s, y + h * s, z + Math.cos(a) * o * s], dim(c, 0.8 + (i % 4) * 0.12)) } }
// A balance with two pans on its stand.
const scales = (b, x, y, z) => { b.turned(x, y, z, [[0.13, 0], [0.13, 0.04], [0.02, 0.06], [0.02, 0.6], [0, 0.64]], 6, BRONZE); b.box(x, y + 0.56, z, 0.62, 0.03, 0.03, BRONZE, 'fbtd'); for (const s of both) { const u = x + s * 0.29, h = y + 0.2 + s * 0.03; b.turned(u, h, z, [[0.03, 0, 0.7], [0.14, 0.05]], 8, GOLD); b.turned(u, h + 0.045, z, [[0.13, 0], [0, 0.001]], 8, dim(GOLD, 0.6)); for (const q of both) b.stick([u + q * 0.12, h + 0.05, z], [u, y + 0.56, z], 0.008, BRONZE, 3) } }
const garland = (b, x0, x1, y, z, drop, hues) => { for (const i of range(10)) { const t = i / 9, u = 2 * t - 1; b.ball(x0 + (x1 - x0) * t, y - drop * (1 - u * u), z, 0.085, 0.085, 0.07, hues[i % hues.length], 4) } }

// ---- counters
// Built of masonry: a dark foot, painted fields in frames, a top pieced together from slabs of stone.
const masonry = (b, x, z, w, d, h, c, field, edge, tops = [MARBLE, STONE], end = 'fblr') => {
  b.box(x, 0, z, w, h, d, c, end)
  b.box(x, 0, z, w + 0.06, 0.2, d + 0.06, BLACK, end + 't')
  const n = Math.max(1, Math.min(8, Math.round(w / 1.35))), e = w / n, f = z + d / 2, k = Math.min(9, Math.max(2, Math.round(w / 1.05)))
  for (const i of range(n)) { const p = x - w / 2 + e * i + 0.11, q = p + e - 0.22, a = field[i % field.length]; b.plate(p, q, 0.31, h - 0.1, f + 0.012, edge); b.plate(p + 0.05, q - 0.05, 0.36, h - 0.15, f + 0.022, a, 0.88, 1.04) }
  for (const i of range(k)) b.box(x - (w + 0.12) / 2 + ((w + 0.12) * (i + 0.5)) / k, h, z, (w + 0.12) / k - 0.012, 0.1, d + 0.14, tops[i % tops.length], 'fblrtd', 0.85)
  return h + 0.1
}
// Built of boards: upright planks between posts, a rail, a thick top.
const boards = (b, x, z, w, d, h, c, top = PALE) => {
  b.box(x, 0, z, w - 0.05, h, d - 0.08, dim(c, 0.55), 'fblr')
  const n = Math.min(26, Math.round(w / 0.36)), e = w / n, f = z + d / 2 - 0.04
  for (const i of range(n)) { const u = x - w / 2 + e * (i + 0.5); b.box(u, 0.1, f + 0.02, e - 0.035, h - 0.1, 0.04, dim(c, 0.84 + 0.28 * b.rand()), 'flr') }
  for (const y of [0.22, h - 0.24]) b.box(x, y, f + 0.055, w, 0.12, 0.05, OAK, 'flrtd')
  for (const s of both) for (const i of range(4)) b.box(x + (s * w) / 2, 0.1 + (i * (h - 0.1)) / 4, z, 0.03, (h - 0.1) / 4 - 0.02, d - 0.06, dim(c, 0.86 + 0.07 * i), s < 0 ? 'l' : 'r')
  for (const i of range(3)) b.box(x, h, z - d / 2 - 0.05 + ((d + 0.1) * (i + 0.5)) / 3, w + 0.12, 0.1, (d + 0.1) / 3 - 0.012, dim(top, 0.92 + 0.08 * i), 'fblrtd', 0.8)
  return h + 0.1
}
// The low platform the keeper stands on behind a long counter.
const step = (b, x0, x1) => { b.box((x0 + x1) / 2, 0, -3.52, x1 - x0, 0.66, 0.86, PALE, 'fblr'); for (const i of range(4)) b.box((x0 + x1) / 2, 0.62, -3.95 + 0.215 * (i + 0.5), x1 - x0, 0.07, 0.2, dim(PALE, 0.9 + 0.05 * i), 'fblrt') }

// ---- floors: a simple pattern, over the middle of a very large hall only
const spread = ({ w, d }, e) => { const n = Math.floor(Math.min(w - 1, 15) / e), m = Math.floor(Math.min(d - 1, 13) / e); return range(n).flatMap((i) => range(m).map((j) => [(i - (n - 1) / 2) * e, (j - (m - 1) / 2) * e, i, j])) }
const F = 0.074
const diamonds = (c, e = 1.5, c2 = c) => (b, R) => { for (const [x, z, i, j] of spread(R, e)) b.tile(x, z, e * 0.44, e * 0.44, F, (i + j) % 2 ? c : c2, Math.PI / 4) }
const checks = (c, e = 1) => (b, R) => { for (const [x, z, i, j] of spread(R, e)) if ((i + j) % 2) b.tile(x, z, e, e, F, dim(c, 0.95 + 0.1 * ((i * 7 + j * 3) % 3) / 2)) }
const bricks = (c, l = 1.45, t = 0.72) => (b, R) => { const W = Math.min(R.w - 1.1, 15), n = Math.ceil(W / l) + 1, m = Math.floor(Math.min(R.d - 0.9, 13) / t); for (const j of range(m)) for (const i of range(n)) { const p = Math.max(-W / 2, -W / 2 + (i - (j % 2) / 2) * l), q = Math.min(W / 2, -W / 2 + (i + 1 - (j % 2) / 2) * l); if (q - p > 0.1) b.tile((p + q) / 2, (j - (m - 1) / 2) * t, q - p - 0.06, t - 0.06, F, dim(c, 0.88 + 0.07 * ((i * 5 + j * 3) % 5))) } }
const planks = (c) => (b, { X, back, front }) => { const n = Math.min(24, Math.round(X * 2.4)); for (const i of range(n)) { const p = -X + (2 * X * i) / n; b.quad([p, F, front], [p + (2 * X) / n - 0.035, F, front], [p + (2 * X) / n - 0.035, F, back], [p, F, back], dim(c, 0.86 + 0.24 * ((i * 7) % 5) / 4)) } }
const border = (b, R, c, o = 0.55, t = 0.2) => { const x = R.X - o, a = R.back + o, f = R.front - o; for (const s of both) b.tile(s * x, (a + f) / 2, t, f - a, F + 0.004, c); b.tile(0, a, 2 * x + t, t, F + 0.006, c); b.tile(0, f, 2 * x + t, t, F + 0.006, c) }
const waves = (c) => (b, R) => { // black tesserae in running waves on white
  border(b, R, dim(c, 0.7), 0.5, 0.22)
  for (const [x, z, i, j] of spread(R, 1.25)) { const s = j % 2 ? 1 : -1, y = F; b.tri([x - 0.55, y, z + 0.16], [x + 0.55, y, z + 0.16], [x + s * 0.1, y, z - 0.2], c); b.tri([x + s * 0.1, y, z - 0.2], [x + 0.35 + s * 0.12, y, z - 0.02], [x + s * 0.42, y, z - 0.3], c) }
}
// Little pictures in the middle of a painted field.
const sprig = (c) => (b) => { b.box(0, -0.4, 0, 0.02, 0.8, 0.01, c, 'f', 1); for (const i of range(4)) { const s = i % 2 ? 1 : -1, y = -0.25 + i * 0.17; const p = [s * 0.2, y + 0.16, 0.004], q = [0, y + 0.12, 0.004]; b.tri([0, y, 0.004], ...(s > 0 ? [p, q] : [q, p]), c) } }
const roundel = (c, d) => (b, i) => b.at(0, 0, 0, () => { b.turned(0, 0, 0, [[0.28, 0], [0, 0.004]], 10, i % 2 ? d : c) }, 0, 1, Math.PI / 2)
const swimmer = (c) => (b, i) => { const s = i % 2 ? 1 : -1, t = (a, q, r) => (s > 0 ? b.tri(a, q, r, c) : b.tri(a, r, q, c)); t([s * 0.34, 0, 0], [0, 0.13, 0], [0, -0.13, 0]); t([0, 0.13, 0], [s * -0.28, 0, 0], [0, -0.13, 0]); t([s * -0.24, 0, 0], [s * -0.42, 0.13, 0], [s * -0.42, -0.13, 0]) }

// ---- colours: for each kind the walls, their foot, the floor and the counter (or what else is large) that a shop can have.
// room-kit.js chooses one of each for a shop (`styleOf`), so that no two near each other look alike.
export const CHOICES = {
  bread: { wall: [0xf0c27c, 0xf8e8c8, 0xe9a98a, 0xc9d0a4], foot: [RED, 0x35604f, NAVY, 0x8a5a2c], floor: [0xb9603a, 0xd0a066, 0x8c6a5a], counter: [RED, OCHRE, 0x3f7f86, 0x6d7a34] },
  olives: { wall: [0xe9c987, 0xc9d69a, 0xe8b59a, 0xf6ead0], foot: [GREEN, 0x7c5a2e, WINE, 0x2f5d6c], floor: [0xcfa371, 0x9fae74, 0xb9705a], counter: [0x9a6238, 0x6f8052, 0x5d4038, 0xc08a4a] },
  fish: { wall: [0x7dbcc0, 0xf0d9a0, 0xe6a78e, 0xb8d4b0], foot: [TEAL, NAVY, 0x9c4632, 0x4a6b52], floor: [0x4e7480, 0x9c4a42, 0x54483f], counter: [TEAL, 0xc65a34, NAVY, OCHRE] },
  herbs: { wall: [0xe9b7a0, 0xd9d7a0, 0xb9d0c4, 0xf0d28e], foot: [WINE, 0x4f6b3a, 0x2f5d6c, 0x8a5a2c], floor: [0x9c4a42, 0x7e8c52, 0x5b7f8a], counter: [0xb07a4a, 0x7c4630, 0x87905c, 0xd0a870] },
  Tavern: { wall: [0xf2c56b, 0xe99a62, 0xf6e3bd, 0xa9c4b4], foot: [WINE, BLACK, 0x2f5d6c, 0x4f5f34], floor: [0x8f3a24, 0x5d4038, 0x557a72], counter: [RED, OCHRE, 0x2f6f74, 0x5a3a34] },
  Insula: { wall: [0xf8ead0, 0xeec79a, 0xcddcd0, 0xeebfae, 0xe6dc9c], foot: [0xb8604a, 0x37737a, 0xc98a3c, 0x7d8a52, 0x6b4a3a], floor: [0xc78c58, 0x9a6242, 0xdcb27c], counter: [0xb8443a, 0x3f7f86, 0xd39a3c, 0x7c5a86, 0x6d8a4c] },
  Domus: { wall: [RED, NAVY, 0x35604f], foot: [BLACK, WINE, NAVY], floor: [BLACK, 0x8f3a24, 0x2f6f74], counter: [0x7a4326, IRON, 0x5a6a3a] },
  Temple: { wall: [0x8f2530, 0x2f5d6c, 0xb8763a], foot: [WINE, NAVY, 0x4f5f34], floor: [0xe4c49a, 0xd99a7c, 0xb4c4a4], counter: [WINE, NAVY, 0x4f6b3a] },
}
const inlaid = (c, one) => (q, R) => { border(q, R, c); border(q, R, RED, 0.95, 0.08); one(q, { w: R.w - 2, d: R.d - 2 }) }
export const looks = { // of a shop's own colours: s.wall, s.foot, s.floor, s.counter
  bread: (s) => ({ wall: s.wall, foot: [s.foot, 1.05], line: CREAM, fields: null, wide: 2, edge: CREAM, boards: 0xd7a66c, ground: dim(s.floor, 1.6), floor: bricks(s.floor) }),
  olives: (s) => ({ wall: 0xf4e3bd, foot: [s.foot, 1.35], line: OCHRE, fields: [s.wall], wide: 2.4, edge: s.foot, mark: sprig(0x4d6b34), boards: 0xcf9e66, ground: 0xe7c99a, floor: checks(s.floor, 1.2) }),
  fish: (s) => ({ wall: 0xf6f0de, foot: [s.foot, 1.2], line: WHITE, fields: [s.wall], wide: 2.3, edge: WHITE, mark: swimmer(s.foot === NAVY ? 0xd9694a : NAVY), boards: 0xe2c79c, ground: 0xf3ead6, floor: waves(s.floor) }),
  herbs: (s) => ({ wall: 0xfaeccd, foot: [s.foot, 0.95], line: GOLD, fields: [s.wall, mix(s.wall, CREAM, 0.6)], wide: 1.8, edge: s.foot, mark: sprig(0x5f7a3c), boards: 0xc4905c, ground: 0xecd0a4, floor: diamonds(s.floor, 1.4, mix(s.floor, OCHRE, 0.6)) }),
  Tavern: (s) => ({ wall: s.wall, foot: [s.foot, 1.1], line: GOLD, fields: [s.counter, s.counter === OCHRE ? RED : OCHRE], wide: 1.9, edge: CREAM, mark: roundel(GOLD, CREAM), boards: 0xa9683c, beams: OAK, ground: 0xd9a06c, floor: diamonds(s.floor, 1.25, CREAM) }),
  Insula: (s) => ({ wall: s.wall, foot: [s.foot, 0.8], frieze: mix(s.wall, WHITE, 0.4), line: s.foot, fields: null, wide: 2, edge: CREAM, boards: 0xc08a58, ground: dim(s.floor, 0.8), floor: planks(s.floor) }),
  Domus: (s) => ({ wall: CREAM, foot: [s.foot, 0.95], line: GOLD, fields: [s.wall, BLACK, OCHRE], wide: 1.7, edge: GOLD, mark: sprig(GOLD), boards: 0xdcae70, ground: 0xfbf1dc, floor: inlaid(s.floor, diamonds(s.floor, 1.5, 0xb8604a)) }),
  Temple: (s) => ({ wall: 0xf3e2c4, foot: [s.foot, 1.3], line: GOLD, fields: [s.wall, mix(s.wall, RED, 0.3)], wide: 2.1, edge: GOLD, mark: roundel(GOLD, CREAM), boards: 0xe0b878, beams: WINE, ground: 0xfaf0dc, floor: inlaid(s.floor, checks(s.floor, 1.1)) }),
}

// ---- the rooms
const wide = (R) => Math.min(R.w - 1, 13), along = (R, n, m = 0.7) => { const W = wide(R) - 2 * m; return range(n).map((i) => -W / 2 + (W * i) / (n - 1)) }
export const DRAW = {
  // The baker: round scored loaves, the oven with its fire, flour and grain.
  bread(b, R) {
    const { X } = R, y = masonry(b, 0, -2.55, R.w - 1, 1, 1.12, 0xf6e3bb, [R.style.counter], CREAM, [STONE, 0xe4c79a]), brown = [0xd98f43, 0xc97a35, 0xe5a75a]
    along(R, 9).forEach((x, i) => { if ((i + R.style.order) % 4 === 2) return basket(b, x, y, -2.55, 1.05), range(4).forEach((k) => loaf(b, x + Math.sin(k * 2.1) * 0.13, y + 0.2 + k * 0.045, -2.55 + Math.cos(k * 2.1) * 0.13, 0.55, brown[k % 3])); for (const k of [0, 1]) loaf(b, x + (k - 0.5) * 0.12, y, -2.3 - k * 0.5, 0.9 + 0.12 * b.rand(), b.pick(brown)) })
    step(b, Math.max(-X, -4.2), -0.4)
    b.at(2.1, 0, -4.1, () => { // the oven: a brick front with an arched mouth, a dome behind it
      b.box(0, 0, 0, 2.6, 0.95, 1.2, BRICK, 'flr')
      for (const s of both) b.box(s * 0.95, 0.95, 0, 0.7, 1.25, 1.2, BRICK, 'flr')
      b.box(0, 2.2, 0, 2.6, 0.2, 1.2, BRICK, 'flrt')
      for (const h of [0.3, 0.62, 0.93, 1.35, 1.75, 2.18]) b.plate(-1.3, h > 0.93 && h < 2 ? -0.62 : 1.3, h, h + 0.03, 0.608, 0xe9c79c), h > 0.93 && h < 2 && b.plate(0.62, 1.3, h, h + 0.03, 0.608, 0xe9c79c)
      for (const i of range(7)) { const a = (i / 6 - 0.5) * 2.7; b.at(Math.sin(a) * 0.7, 1.4 + Math.cos(a) * 0.7, 0.6, () => b.box(0, -0.14, 0, 0.26, 0.28, 0.12, dim(BRICK, i % 2 ? 1.25 : 0.8), 'flrt', 1), 0, 1, 0, -a) }
      for (const i of range(6)) { const P = (k) => { const a = (k / 6 - 0.5) * Math.PI; return [Math.sin(a) * 0.6, 1.4 + Math.cos(a) * 0.6, 0.597] }, p = P(i), q = P(i + 1); b.quad(p, q, [q[0], 2.21, 0.597], [p[0], 2.21, 0.597], BRICK) }
      b.box(0, 0.95, -0.5, 1.2, 1.25, 0.1, 0x2c1a1a, 'f'); b.quad([-0.6, 0.955, 0.6], [0.6, 0.955, 0.6], [0.6, 0.955, -0.45], [-0.6, 0.955, -0.45], 0x5a2a20)
      for (const s of both) b.quad(...(s < 0 ? [[-0.6, 0.95, 0.6], [-0.6, 0.95, -0.45], [-0.6, 2.2, -0.45], [-0.6, 2.2, 0.6]] : [[0.6, 0.95, -0.45], [0.6, 0.95, 0.6], [0.6, 2.2, 0.6], [0.6, 2.2, -0.45]]), 0x7a3a26)
      for (const i of range(5)) b.ball(-0.32 + i * 0.16, 1.02, -0.1 - (i % 2) * 0.16, 0.13, 0.08, 0.12, i % 2 ? EMBER : 0x9c2a1a, 5)
      for (const i of range(4)) flame(b, -0.24 + i * 0.16, 1.05, -0.14, 1.7 + (i % 2) * 0.9)
      b.turned(0, 2.4, -0.05, [[1.05, 0], [0.92, 0.35], [0.55, 0.62], [0, 0.72]], 12, (i, j) => dim(0xe0a070, (i + j) % 2 ? 0.92 : 1))
      b.box(0, 0.88, 0.68, 1.3, 0.08, 0.16, STONE, 'flrtd')
    })
    R.on('back', () => { const u = Math.max(-X + 1.15, -3.1); for (const [h, k] of [[1.35, 0], [2.0, 1], [2.65, 2]]) { shelf(b, u, h, 0, 1.9, 0.42); for (const i of range(3)) loaf(b, u - 0.62 + i * 0.62, h + 0.06, 0.22, 0.9, brown[(i + k) % 3]) } })
    for (const s of both) { sack(b, s * (X - 0.36), 0.067, -1.0 + s * 0.3, 1, s < 0 ? 0xf7ecd2 : 0xe0ad4c); sack(b, s * (X - 0.34), 0.067, -0.3 + s * 0.3, 0.9, 0xe0ad4c, 0xcda66c) }
    R.on(R.style.order % 2 ? 'left' : 'right', () => { b.stick([-1.4, 0.1, 0.12], [-1.25, 2.9, 0.06], 0.03, PALE); b.box(-1.24, 2.75, 0.07, 0.42, 0.5, 0.04, PALE, 'fblrt') }) // the long shovel for the oven
    R.above(() => hanging(b, -2.7, -1.2))
  },
  // The oil merchant: amphorae in racks, great jars sunk in the counter, measures and olives.
  olives(b, R) {
    const { X, w } = R, y = boards(b, 0, -2.55, w - 1, 1, 1.12, R.style.counter, 0xc4935a), k = R.style.order
    const list = turnOf(['olive', 'jugs', 'scales', 'olive', 'flask', 'jugs', 'flask'], k)
    along(R, 7).forEach((x, i) => ({
      olive: () => { bowl(b, x - 0.25, y, -2.3, BUFF, 0x55622c, 1.25); bowl(b, x + 0.3, y, -2.55, CLAY, 0x3a2b36, 1.15) },
      jugs: () => { for (const q of range(3)) jug(b, x - 0.38 + q * 0.38, y, -2.5 + (q % 2) * 0.24, q % 2 ? BUFF : CLAY, 1.25 - q * 0.25) },
      scales: () => scales(b, x, y, -2.5),
      flask: () => { for (const q of range(3)) b.turned(x - 0.3 + q * 0.3, y, -2.4 - (q % 2) * 0.25, [[0.1, 0, 0.8], [0.13, 0.14], [0.035, 0.24], [0.045, 0.39]], 5, [0x5f9a86, 0x8fae4e, 0x7cb0a8][q]) },
    })[list[i]]())
    step(b, Math.max(-X, -4.2), -0.6)
    // Two tiers of amphorae against the back wall.
    R.on('back', () => { const W = Math.min(X * 2 - 0.5, 9.6), n = Math.floor(W / 0.82); for (const t of [0, 1]) { const h = 0.12 + t * 1.42; for (const i of range(n)) (t ? amphora : necks)(b, (i - (n - 1) / 2) * 0.82, h, 0.34, [CLAY, BUFF, 0xb85c36][(i * 2 + t + k) % 3], 1.08); b.box(0, h + 0.5, 0.62, W, 0.09, 0.07, OAK, 'ftd'); b.box(0, h - 0.07, 0.34, W, 0.07, 0.6, PALE, 'ftd') } for (const s of [-1, 0, 1]) b.box((s * W) / 2, 0.067, 0.62, 0.11, 2.65, 0.11, OAK, 'flrt') })
    // Large jars by the side walls, with their lids and a ladle.
    for (const s of both) for (const i of range(2)) { const x = s * (X - 0.44), z = -1.1 + i * 0.95; b.turned(x, 0.067, z, [[0.2, 0, 0.75], [0.4, 0.38, 0.9], [0.38, 0.72], [0.24, 0.92], [0.28, 0.98]], 9, i ? BUFF : CLAY); b.turned(x, 1.02, z, [[0.29, 0], [0.28, 0.05], [0, 0.07]], 9, PALE); b.box(x, 1.08, z, 0.2, 0.06, 0.07, OAK) }
    R.above(() => hanging(b, 2.7, -1.4))
  },
  // The fishmonger: a sloping slab of wet stone, fish in rows, tubs, nets on the wall.
  fish(b, R) {
    const { X, w } = R, W = w - 1
    masonry(b, 0, -2.55, W, 1, 0.92, MARBLE, [R.style.counter], WHITE, [MARBLE, 0xd9e6e2])
    const y = (z) => 1.05 + (-2.05 - z) * 0.32, S = 0.31 // the slab rises towards the keeper
    b.quad([-W / 2, y(-2.02), -2.02], [W / 2, y(-2.02), -2.02], [W / 2, y(-3.05), -3.05], [-W / 2, y(-3.05), -3.05], 0xe3efec)
    b.quad([W / 2, 1.0, -3.05], [-W / 2, 1.0, -3.05], [-W / 2, y(-3.05), -3.05], [W / 2, y(-3.05), -3.05], 0xc9d8d4)
    for (const s of both) { const p = [(s * W) / 2, 1, -2.02], q = [(s * W) / 2, 1, -3.05], r = [(s * W) / 2, y(-3.05), -3.05]; s > 0 ? b.tri(p, q, r, 0xc9d8d4) : b.tri(p, r, q, 0xc9d8d4) }
    b.box(0, 1.0, -2.0, W, 0.09, 0.05, 0xc9d8d4)
    const kinds = turnOf([[0x5f93a8, 1, 4], [0xd9735a, 0.82, 4], [0x7f9a94, 1.15, 3], [0xc9a24e, 0.72, 5], [0x4f7a96, 1, 4]], R.style.order)
    const spots = along(R, 5, 1)
    spots.forEach((x, i) => { const [c, s, n] = kinds[i]; for (const q of range(n)) b.at(x + (q - (n - 1) / 2) * 0.33 * s, y(-2.52) + 0.012, -2.52, () => fish(b, 0, 0, 0, 0.35 + 0.12 * b.rand(), s * 1.05, dim(c, 0.92 + 0.16 * b.rand())), 0, 1, S) })
    spots.slice(1).forEach((x, i) => { const u = (x + spots[i]) / 2; for (const q of range(3)) b.two([u - 0.14 + q * 0.14, y(-2.3) + 0.03, -2.2], [u - 0.02 + q * 0.12, y(-2.5) + 0.03, -2.42], [u - 0.18 + q * 0.13, y(-2.75) + 0.05, -2.8], q % 2 ? 0x6d8f45 : 0x4f7a3a) }) // green leaves between them
    step(b, Math.max(-X, -4.2), -0.6)
    R.on('back', () => {
      const u = Math.min(X - 1.3, 3.2)
      shelf(b, u, 1.7, 0, 1.9, 0.4); for (const i of range(3)) i % 2 ? basket(b, u - 0.6 + i * 0.6, 1.76, 0.24, 0.72) : jar(b, u - 0.6 + i * 0.6, 1.76, 0.22, [TEAL, CLAY, BUFF][i], 0.9)
      b.stick([-u - 1, 2.95, 0.12], [-u + 1, 2.95, 0.12], 0.035, PALE) // a pole with fish hung up to dry
      for (const i of range(5)) b.at(-u - 0.8 + i * 0.4, 2.48, 0.14, () => fish(b, 0, 0, 0, 0, 0.9, [0x9a8a6a, 0x7f9a94][i % 2]), 0, 1, Math.PI / 2)
    })
    // A net on one wall, with its cork floats; tubs along both.
    const s = b.rand() < 0.5 ? 'left' : 'right'
    R.on(s, () => { const P = (i, j) => [-0.6 + (i - 2.5) * 0.42, 3.55 - j * 0.42 - 0.24 * (1 - ((i - 2.5) / 2.5) ** 2), 0.07]; for (const i of range(6)) for (const j of range(4)) { if (i < 5) b.stick(P(i, j), P(i + 1, j + 1), 0.012, SACK, 3); if (i) b.stick(P(i, j), P(i - 1, j + 1), 0.012, SACK, 3) } for (const i of range(6)) b.ball(...P(i, 0), 0.09, 0.07, 0.07, 0xc98a4c, 4) })
    for (const q of both) { const x = q * (X - 0.46); tub(b, x, 0.067, -1.15, 0.95, 0x58a3ad); fish(b, x, 0.46, -1.1, 1.2 * q, 0.7, 0xd9735a); fish(b, x + 0.03, 0.46, -1.3, -0.6, 0.62, 0x5f93a8); basket(b, x, 0.067, -0.25, 1.1); for (const i of range(5)) b.ball(x + Math.sin(i * 1.3) * 0.17, 0.32, -0.25 + Math.cos(i * 1.3) * 0.17, 0.09, 0.06, 0.07, i % 2 ? 0x34435a : 0xe6cdb0, 4) }
    R.above(() => hanging(b, -2.6, -1.4, 3.3, 2))
  },
  // The herbalist: bunches drying under the beams, little pots by the dozen, powders, a mortar.
  herbs(b, R) {
    const { X, w } = R, y = boards(b, 0, -2.55, w - 1, 1, 1.12, R.style.counter, 0xd1a06a), k = R.style.order, hues = [0x7f9446, 0x5f7a3c, 0xa08cb0, 0xc9a24e, 0x8a9c6a]
    const heaps = turnOf([0xd9a02c, 0xb4452c, 0x7f9446, 0x8a5a3a, 0xe8d6a8, 0x9c7ab0], k)
    along(R, 7).forEach((x, i) => {
      if (i === (2 + k) % 7) { b.turned(x, y, -2.45, [[0.16, 0, 0.8], [0.13, 0.08], [0.23, 0.34], [0.25, 0.36]], 9, MARBLE, 1.1); b.turned(x, y + 0.36, -2.45, [[0.22, 0], [0, 0.001]], 9, 0x7f9446); b.stick([x - 0.04, y + 0.22, -2.45], [x + 0.2, y + 0.72, -2.35], 0.045, 0xe0d2b4, 5) } // mortar and pestle
      else if (i === (5 + k) % 7) scales(b, x, y, -2.45)
      else if (i % 2) { for (const q of [0, 1]) bowl(b, x - 0.24 + q * 0.48, y, -2.3 - q * 0.22, q ? BUFF : CLAY, heaps[(i + q * 2) % 6], 1.05, 0.13) }
      else { b.box(x, y, -2.45, 0.92, 0.09, 0.6, WICKER, 'fblrt'); for (const q of range(3)) b.at(x - 0.28 + q * 0.28, y + 0.14, -2.72, () => bunch(b, 0, 0, 0, hues[(q + i) % 5], 1), 0, 1, -Math.PI / 2) }
    })
    step(b, Math.max(-X, -4.2), -0.6)
    R.on('back', () => { // shelves of pots, each with its lid
      const W = Math.min(2 * X - 0.6, 8.4), n = Math.floor(W / 0.66)
      for (const [h, t] of [[1.25, 0], [1.9, 1], [2.55, 2]]) { shelf(b, 0, h, 0, W, 0.36); for (const i of range(n)) { const u = (i - (n - 1) / 2) * 0.66, c = [CLAY, WHITE, BUFF, 0x6d9a90, 0x9c4a42][(i * 2 + t + k) % 5]; (i + t) % 4 === 3 ? b.box(u, h + 0.06, 0.18, 0.36, 0.26, 0.26, [OAK, PALE][i % 2], 'flrt') : b.turned(u, h + 0.06, 0.18, [[0.14, 0, 0.8], [0.17, 0.2], [0, 0.34]], 6, c) } }
    })
    R.above(() => { // a pole along the room with bunches hung up to dry
      const W = Math.min(2 * X - 0.8, 9); b.stick([-W / 2, 3.98, -1.95], [W / 2, 3.98, -1.95], 0.035, PALE)
      for (const s of both) b.stick([s * W * 0.4, 3.98, -1.95], [s * W * 0.4, 4.5, -1.95], 0.015, SACK, 3)
      const n = Math.round(W / 0.66); for (const i of range(n)) Math.abs(i - (n - 1) / 2) * 0.66 > 2.1 && bunch(b, (i - (n - 1) / 2) * 0.66, 3.96, -1.95, hues[(i * 2 + k) % 5], 1.15 + (i % 3) * 0.14)
      hanging(b, 2.6, -0.9, 3.3, 2)
    })
    for (const s of both) { plant(b, s * (X - 0.32), 0.067, -1.05, 0x6f8a3c, 1.15); plant(b, s * (X - 0.3), 0.067, -0.45, s < 0 ? 0x8a9c6a : 0x5f8a3c, 0.9); basket(b, s * (X - 0.36), 0.067, 0.2, 0.95); for (const i of range(4)) b.ball(s * (X - 0.36) + Math.sin(i * 1.6) * 0.14, 0.33, 0.2 + Math.cos(i * 1.6) * 0.14, 0.12, 0.09, 0.12, hues[(i + k) % 5], 5) }
  },
  // The tavern: counters with jars let into them, steps of cups, a hearth, tables with jugs and a game of dice.
  Tavern(b, R) {
    const { L, X } = R, pots = R.style.order % 2 ? 1 : -1, clay = turnOf([CLAY, BUFF, 0xb85c36], R.style.order % 3)
    for (const s of both) {
      const x = s * 2.54, y = masonry(b, x, -2.92, 2.64, 1.36, 1, CREAM, L.fields, GOLD, turnOf([MARBLE, 0xe2b7a0, 0xb9cbbd, STONE], s + 1))
      for (const i of range(3)) { const u = x + (i - 1) * 0.84, z = -2.72 // the mouths of the big jars, some with a lid
        b.turned(u, y, z, [[0.33, 0], [0.33, 0.05], [0.24, 0.05]], 10, clay[0]); if (i === 1 && s === pots) { b.turned(u, y + 0.04, z, [[0.3, 0], [0.29, 0.05], [0, 0.08]], 10, PALE); b.box(u, y + 0.1, z, 0.2, 0.07, 0.07, OAK) } else b.turned(u, y + 0.012, z, [[0.25, 0], [0, 0.001]], 10, [0x5a1c22, 0x8a5a2c, 0x6d7a34][(i + s + 1) % 3]) }
      if (s === pots) { for (const i of range(2)) { b.box(x, y + i * 0.2, -3.36 - i * 0.12, 2.5, 0.2, 0.46 - i * 0.22, [MARBLE, 0xe2b7a0][i], 'flrt'); for (const q of range(5)) (q + i) % 3 === 2 ? jug(b, x - 1 + q * 0.5, y + 0.2 + i * 0.2, -3.22 - i * 0.18, clay[q % 3], 0.7) : cup(b, x - 1 + q * 0.5, y + 0.2 + i * 0.2, -3.22 - i * 0.18, clay[(q + i) % 3], 1.2) } }
      else { b.box(x + 0.5, y, -3.35, 1.1, 0.16, 0.46, BRICK, 'fblrt'); for (const q of range(5)) b.ball(x + 0.12 + q * 0.19, y + 0.17, -3.3, 0.1, 0.05, 0.12, q % 2 ? EMBER : 0x7c2320, 5); b.turned(x + 0.5, y + 0.24, -3.35, [[0.15, 0, 0.7], [0.27, 0.13], [0.23, 0.3], [0.26, 0.33]], 9, BRONZE); b.turned(x + 0.5, y + 0.53, -3.35, [[0.23, 0], [0, 0.03]], 9, 0xc9853c); loaf(b, x - 0.75, y, -3.3, 0.85); loaf(b, x - 0.4, y, -3.42, 0.8, 0xc97a35) }
    }
    for (const x of [-3.4, 3.4]) {
      table(b, x, 0.52); jug(b, x + 0.18, 0.88, 0.36, clay[1], 1.05, x < 0 ? -1 : 1); cup(b, x - 0.26, 0.88, 0.62, clay[2], 1.1); cup(b, x + 0.26, 0.88, 0.8, clay[0], 1.1)
      if (x > 0) { bowl(b, x - 0.22, 0.88, 0.24, BUFF, 0x3f4a2a, 0.8) } else for (const i of range(3)) b.box(x - 0.1 + i * 0.1, 0.88, 0.86 - (i % 2) * 0.1, 0.055, 0.055, 0.055, WHITE)
      stool(b, x - 0.1, -0.42); stool(b, x + 0.12, 1.5); if (x > 0) stool(b, x - 0.95, 0.6)
    }
    R.on('back', () => { for (const s of both) { const u = s * Math.min(X - 1.2, 3.3); for (const i of range(3)) amphora(b, u - 0.62 + i * 0.62, 0.1, 0.42, clay[i % 3], 1.05, -0.2); b.box(u, 1.02, 0.24, 2.1, 0.08, 0.08, OAK, 'ftd'); shelf(b, u, 1.95, 0, 1.9, 0.32); for (const i of range(4)) i % 2 ? cup(b, u - 0.66 + i * 0.44, 2.01, 0.17, clay[i % 3], 1.35) : jug(b, u - 0.66 + i * 0.44, 2.01, 0.17, clay[i % 3], 0.85) } })
    R.above(() => { hanging(b, -pots * 2.7, -0.9, 3.2); const s = pots, W = 2.2; b.stick([s * 2.54 - W / 2, 3.9, -2.6], [s * 2.54 + W / 2, 3.9, -2.6], 0.035, OAK); for (const q of both) b.stick([s * 2.54 + q, 3.9, -2.6], [s * 2.54 + q, 4.5, -2.6], 0.015, SACK, 3); for (const i of range(5)) { const u = s * 2.54 - 0.85 + i * 0.42; i % 2 ? b.turned(u, 3.3, -2.6, [[0.02, 0], [0.09, 0.05], [0.08, 0.3], [0.03, 0.52], [0.015, 0.6]], 6, 0xa2453a) : bunch(b, u, 3.9, -2.6, 0xd8c68c, 0.95) } }) // sausages and garlic
  },
  // Rooms to let: a bed, a hearth or a loom, a chest, a table with stools and a jug. No painted fields, a floor of boards.
  Insula(b, R) {
    const { L, X } = R, side = R.style.order % 2 ? 1 : -1, loom = R.style.order % 4 > 1, cloth = R.style.counter, other = b.pick([OCHRE, 0xd98a70, 0x86a7a0])
    b.at(side * 2.54, 0, -2.95, () => { // the bed: posts, a mattress, a blanket with stripes, a cushion
      for (const p of both) for (const q of both) b.box(p * 1.26, 0.067, q * 0.62, 0.11, p === side ? 1.05 : 0.62, 0.11, OAK)
      b.box(0, 0.4, 0, 2.5, 0.16, 1.3, WOOD, 'fblrd'); b.box(side * 1.26, 0.75, 0, 0.06, 0.32, 1.2, WOOD, 'fblrt')
      b.box(0, 0.56, 0, 2.42, 0.16, 1.24, 0xf0e2c2); b.box(-side * 0.3, 0.6, 0, 1.75, 0.17, 1.3, cloth)
      for (const i of range(3)) b.box(-side * (0.3 + (i - 1) * 0.5), 0.61, 0, 0.12, 0.17, 1.32, other)
      b.ball(side * 0.92, 0.82, 0, 0.24, 0.13, 0.46, WHITE, 8)
    })
    b.at(-side * 2.54, 0, -2.95, () => {
      if (loom) { // an upright loom, its weights on the threads, a basket of wool
        for (const s of both) b.box(s * 1.05, 0.067, -0.1, 0.12, 2.55, 0.12, OAK); b.box(0, 2.5, -0.1, 2.4, 0.13, 0.15, OAK, 'fblrtd'); b.box(0, 0.75, -0.02, 2.1, 0.07, 0.07, WOOD, 'fbtd')
        b.quad([-0.85, 1.45, 0.0], [0.85, 1.45, 0.0], [0.85, 2.5, 0.0], [-0.85, 2.5, 0.0], cloth, 0.9, 1); b.quad([0.85, 1.45, -0.03], [-0.85, 1.45, -0.03], [-0.85, 2.5, -0.03], [0.85, 2.5, -0.03], cloth, 0.8)
        for (const h of [1.6, 1.95, 2.3]) b.plate(-0.85, 0.85, h, h + 0.08, 0.012, other)
        for (const i of range(12)) { const x = -0.8 + i * 0.145; b.box(x, 0.4, -0.01, 0.014, 1.06, 0.014, 0xf0e2c2, 'fblr'); b.turned(x, 0.25, -0.01, [[0.05, 0], [0.03, 0.15], [0, 0.16]], 4, CLAY) }
        basket(b, 0.85, 0.067, 0.42, 0.95); for (const i of range(4)) b.ball(0.85 + Math.sin(i * 1.6) * 0.13, 0.34, 0.42 + Math.cos(i * 1.6) * 0.13, 0.12, 0.11, 0.12, [cloth, WHITE, other][i % 3], 5)
      } else { // a cooking bench of masonry with its fire, wood in the arch below
        const y = masonry(b, 0, 0, 2.6, 1.3, 0.84, 0xe9cfa4, [0xd9b382], 0xb8764a, [BRICK, 0xd0744a])
        b.box(0, 0.24, 0.655, 1.0, 0.42, 0.04, 0x3a241f, 'f', 1); for (const i of range(6)) b.box(-0.35 + (i % 3) * 0.34 + (i > 2 ? 0.1 : 0), 0.25 + (i > 2 ? 0.17 : 0), 0.69, 0.22, 0.13, 0.05, i % 2 ? WOOD : PALE, 'flrt')
        for (const i of range(6)) b.ball(-0.85 + (i % 3) * 0.2, y + 0.05, -0.1 + (i > 2 ? 0.2 : 0), 0.11, 0.06, 0.1, i % 2 ? EMBER : 0x7c2320, 5)
        for (const s of both) b.box(-0.65, y, s * 0.3, 0.8, 0.18, 0.07, IRON); b.turned(-0.65, y + 0.18, 0, [[0.18, 0, 0.7], [0.32, 0.15], [0.26, 0.34], [0.29, 0.37]], 9, 0xa65a38); b.turned(-0.65, y + 0.5, 0, [[0.26, 0], [0, 0.03]], 9, 0xd9b25a)
        jug(b, 0.15, y, -0.25, BUFF, 1.2); loaf(b, 0.62, y, 0.2, 0.9); bowl(b, 1.0, y, -0.2, CLAY, 0x8a9c4a, 1.05)
      }
    })
    for (const x of [-3.4, 3.4]) {
      if (x * side < 0 || x < 0) { table(b, x, 0.52, 0xc08a56, 0.6); jug(b, x + 0.15, 0.88, 0.34, b.pick([CLAY, BUFF]), 1.05); cup(b, x - 0.22, 0.88, 0.66); loaf(b, x + 0.2, 0.88, 0.8, 0.6); clayLamp(b, x - 0.25, 0.88, 0.3, 1); stool(b, x, -0.4); stool(b, x + 0.05, 1.45) }
      else { // a chest with bronze bands, folded cloth on it
        b.box(x, 0.13, 0.52, 1.35, 0.6, 0.72, 0x9a5a34); b.box(x, 0.73, 0.52, 1.43, 0.1, 0.8, WOOD, 'fblrtd'); for (const q of [-0.45, 0.45]) b.box(x + q, 0.13, 0.52, 0.09, 0.71, 0.76, BRONZE, 'fbt'); b.box(x, 0.5, 0.89, 0.16, 0.18, 0.03, GOLD, 'flrt'); for (const [i, c] of [cloth, WHITE, other].entries()) b.box(x - 0.2, 0.84 + i * 0.09, 0.52, 0.58 - i * 0.04, 0.085, 0.44, c); jug(b, x + 0.42, 0.84, 0.5, BUFF, 0.95) }
    }
    R.on('back', () => { // a shelf with the household's pots, clothes on pegs, a niche with a little lamp
      const u = Math.min(X - 1.15, 3.1); shelf(b, side * u, 1.95, 0, 1.8); for (const i of range(4)) i % 2 ? bowl(b, side * u - 0.6 + i * 0.4, 2.01, 0.18, BUFF, dim(BUFF, 0.6), 0.75, 0.01) : jar(b, side * u - 0.6 + i * 0.4, 2.01, 0.17, [CLAY, 0x6d9a90, BUFF][i], 0.62)
      b.box(-side * u, 2.55, 0.04, 1.9, 0.1, 0.06, OAK, 'flrtd'); for (const [i, c] of [cloth, 0xf0e2c2, other].entries()) { const x = -side * u - 0.6 + i * 0.6; b.box(x, 2.58, 0.12, 0.05, 0.05, 0.14, OAK); b.quad([x - 0.26, 1.3 + i * 0.12, 0.12], [x + 0.26, 1.36 + i * 0.1, 0.12], [x + 0.1, 2.6, 0.15], [x - 0.1, 2.6, 0.15], c, 0.82, 1.05); b.two([x + 0.02, 2.5, 0.16], [x - 0.06, 1.34 + i * 0.12, 0.18], [x + 0.08, 1.36 + i * 0.12, 0.18], dim(c, 0.88)) }
      b.box(0, 1.55, 0.03, 0.72, 0.95, 0.06, L.foot[0], 'flrt'); b.plate(-0.26, 0.26, 1.67, 2.35, 0.066, 0x4a2c26); b.box(0, 1.55, 0.1, 0.8, 0.07, 0.24, STONE, 'flrtd'); clayLamp(b, 0, 1.62, 0.1, 1.2)
    })
    for (const s of both) { jar(b, s * (X - 0.28), 0.067, -0.95, s < 0 ? CLAY : BUFF, 1.15); if (s === side) basket(b, s * (X - 0.34), 0.067, -0.3, 0.9) }
    R.above(() => hanging(b, side * 2.6, -0.6, 3.4, 1))
  },
  // A great house: painted fields, a basin with its rim, a marble table, the strongbox, silver on three-legged tables.
  Domus(b, R) {
    const { X } = R
    for (const s of both) for (const [x, z] of [[1.0, -2.36], [1.0, -3.72]]) column(b, s * x, z, 4.3, 0.15)
    b.box(0, 0.02, -3, 1.94, 0.18, 1.7, MARBLE); b.tile(0, -3, 1.6, 1.36, 0.208, 0x37a6a6); for (const i of range(5)) b.tile(-0.5 + (i % 3) * 0.5, -3.35 + (i % 2) * 0.6, 0.42, 0.04, 0.214, 0xa6dcd6, 0.15)
    for (const s of both) { // two long marble tables on carved feet
      const x = s * 2.68; b.box(x, 0.9, -2.95, 2.36, 0.12, 1.3, MARBLE, 'fblrtd'); b.box(x, 0.84, -2.95, 2.2, 0.06, 1.14, 0xdcc9a8, 'fblrd')
      for (const q of both) { b.box(x + q * 0.82, 0.067, -2.95, 0.2, 0.78, 0.94, STONE); b.box(x + q * 0.82, 0.067, -2.95, 0.3, 0.16, 1.1, MARBLE); b.ball(x + q * 0.82, 0.62, -2.44, 0.13, 0.17, 0.12, GOLD, 6) }
    }
    jar(b, -3.4, 1.02, -2.9, NAVY, 1.15); bowl(b, -2.6, 1.02, -2.75, 0xd9dde0, 0x7c2348, 1.25, 0.14); jug(b, -1.95, 1.02, -3.0, 0xd9dde0, 1.05)
    b.box(2.95, 1.02, -3.0, 1.0, 0.5, 0.62, R.style.counter); b.box(2.95, 1.52, -3.0, 1.08, 0.09, 0.7, WOOD); for (const q of [-0.35, 0, 0.35]) b.box(2.95 + q, 1.02, -3.0, 0.07, 0.6, 0.66, BRONZE, 'fbt'); clayLamp(b, 2.0, 1.02, -2.8, 1.5)
    for (const x of [-3.4, 3.4]) { // tables on three bronze legs
      b.turned(x, 0.82, 0.52, [[0.5, 0, 0.8], [0.56, 0.03], [0.56, 0.08]], 12, BRONZE); b.turned(x, 0.9, 0.52, [[0.56, 0], [0.4, 0.004], [0, 0.005]], 12, (_, j) => (j ? NAVY : GOLD)); for (const i of range(3)) { const a = i * 2.094; b.stick([x + Math.sin(a) * 0.5, 0.067, 0.52 + Math.cos(a) * 0.5], [x + Math.sin(a) * 0.38, 0.84, 0.52 + Math.cos(a) * 0.38], 0.035, BRONZE, 5) }
      x < 0 ? (jug(b, x - 0.1, 0.9, 0.5, 0xd9dde0, 1.1), cup(b, x + 0.25, 0.9, 0.7, 0xd9dde0, 1.2), cup(b, x + 0.2, 0.9, 0.3, 0xd9dde0, 1.2)) : bowl(b, x, 0.9, 0.52, BRONZE, 0xc9462c, 1.3, 0.16)
    }
    R.on('back', () => { for (const s of both) { const u = s * Math.min(X - 1, 3.2); b.box(u, 1.5, 0.12, 1.7, 1.15, 0.24, OAK, 'flrtd'); for (const i of range(3)) { const x = u - 0.52 + i * 0.52; b.plate(x - 0.21, x + 0.21, 1.62, 2.52, 0.246, 0x2a1b1a); b.ball(x, 2.05, 0.27, 0.14, 0.2, 0.09, 0xe9cf9e, 7); b.box(x, 2.0, 0.35, 0.03, 0.09, 0.03, 0xe0c08c, 'flrt'); for (const q of both) b.box(x + q * 0.055, 2.09, 0.345, 0.04, 0.02, 0.02, BLACK, 'f') } } }) // the ancestors' faces in their cupboards
    for (const s of both) for (const z of [-1.0, 2.7]) plant(b, s * (X - 0.34), 0.067, z, 0x4f7a3a, 1.3)
    R.above(() => { for (const s of both) hanging(b, s * 2.8, -0.9, 3.1, 4) })
  },
  // The house of the Lares: the god in his little temple, an altar with its fire, lamps and garlands.
  Temple(b, R) {
    const { X } = R
    b.box(0, 0.067, -2.95, 2.6, 0.34, 1.6, MARBLE); b.box(0, 0.4, -3.05, 2.3, 0.86, 1.3, STONE); for (const q of [-0.72, 0, 0.72]) { b.plate(q - 0.31, q + 0.31, 0.5, 1.14, -2.394, GOLD); b.plate(q - 0.27, q + 0.27, 0.54, 1.1, -2.386, R.style.counter) } b.box(0, 1.26, -3.05, 2.5, 0.14, 1.48, MARBLE, 'fblrtd')
    for (const s of both) for (const z of [-2.55, -3.55]) column(b, s * 1.02, z, 3.1, 0.1, 1.4)
    b.box(0, 3.1, -3.05, 2.44, 0.2, 1.36, MARBLE, 'fblrtd'); b.box(0, 3.3, -3.05, 2.56, 0.07, 1.46, GOLD, 'fblrtd')
    for (const z of [-2.33, -3.77]) z > -3 ? b.tri([-1.28, 3.37, z], [1.28, 3.37, z], [0, 3.95, z], MARBLE) : b.tri([1.28, 3.37, z], [-1.28, 3.37, z], [0, 3.95, z], MARBLE)
    b.quad([-1.28, 3.37, -3.77], [-1.28, 3.37, -2.33], [0, 3.95, -2.33], [0, 3.95, -3.77], 0xcf5935); b.quad([1.28, 3.37, -2.33], [1.28, 3.37, -3.77], [0, 3.95, -3.77], [0, 3.95, -2.33], 0xcf5935); b.at(0, 3.56, -2.32, () => b.turned(0, 0, 0, [[0.15, 0], [0, 0.04]], 8, GOLD), 0, 1, Math.PI / 2)
    b.at(0, 1.4, -3.05, () => { // a dancing youth in a short tunic, a horn and a dish in his hands
      b.box(0, 0, 0, 0.6, 0.12, 0.5, WINE); const S = 0xc98f3c
      for (const s of both) { b.stick([s * 0.1, 0.12, 0], [s * 0.09, 0.6, 0], 0.06, S, 6); b.box(s * 0.1, 0.12, 0.06, 0.1, 0.06, 0.2, S); b.stick([s * 0.17, 1.08, 0], [s * 0.36, s > 0 ? 1.32 : 0.86, 0.12], 0.045, S, 5) }
      b.turned(0, 0.48, 0, [[0.27, 0, 0.8], [0.15, 0.3], [0.2, 0.6], [0.06, 0.68], [0.06, 0.76]], 9, (i) => dim(S, i % 2 ? 0.9 : 1.1)); b.ball(0, 1.34, 0, 0.11, 0.14, 0.12, S, 7); b.turned(0, 1.42, -0.01, [[0.125, 0], [0.1, 0.06]], 7, 0x6d8a4c); b.turned(-0.38, 0.86, 0.14, [[0.04, 0], [0.13, 0.04]], 7, GOLD); b.stick([0.36, 1.32, 0.12], [0.3, 1.6, 0.14], 0.05, GOLD, 5)
    })
    for (const s of both) { clayLamp(b, s * 0.55, 1.4, -2.5, 1.2); b.turned(s * 0.75, 1.4, -2.85, BOWL, 8, s < 0 ? CLAY : BRONZE); loaf(b, s * 0.28, 1.4, -2.5, 0.45) }
    for (const s of both) { column(b, s * 3, -2.92, 4.4, 0.3); garland(b, s * 1.25, s * 2.75, 3.75, -2.6, 0.42, [0x5f7a3c, 0xc9462c, 0x6f8a3c, GOLD]); b.turned(s * 2.05, 0.067, -2.75, [[0.24, 0, 0.8], [0.08, 0.1], [0.07, 0.85], [0.3, 1.0], [0.32, 1.1]], 9, BRONZE); b.turned(s * 2.05, 1.12, -2.75, [[0.28, 0], [0, 0.05]], 9, 0x7c2320); for (const i of range(4)) flame(b, s * 2.05 + Math.sin(i * 1.6) * 0.1, 1.13, -2.75 + Math.cos(i * 1.6) * 0.1, 1.9 + (i % 2) * 0.7) }
    R.on('back', () => { for (const s of both) { const u = s * Math.min(X - 1.1, 3.6); shelf(b, u, 1.75, 0, 1.6, 0.3, MARBLE); for (const i of range(4)) i % 2 ? clayLamp(b, u - 0.55 + i * 0.36, 1.81, 0.14, 1) : jar(b, u - 0.55 + i * 0.36, 1.81, 0.15, [NAVY, 0, CLAY][i], 0.6) } })
    for (const s of ['left', 'right']) R.on(s, () => { for (const i of [-1, 0]) garland(b, i * 2.2, i * 2.2 + 2.1, 3.62, 0.09, 0.4, [0x5f7a3c, 0x6f8a3c, 0xe0533a]) })
    R.above(() => { for (const s of both) hanging(b, s * 1.9, -1.5, 3.2, 3) })
  },
}
function column(b, x, z, top, r, from = 0.067) {
  const h = top - from
  b.box(x, from, z, r * 2.9, r * 0.6, r * 2.9, MARBLE); b.turned(x, from + r * 0.6, z, [[r * 1.35, 0, 0.85], [r * 1.3, r * 0.4], [r, r * 0.6]], 8, MARBLE)
  b.turned(x, from + r * 1.2, z, [[r, 0, 0.9], [r, h * 0.3], [r * 0.86, h - r * 2.6]], 8, (i, j) => (j ? dim(MARBLE, i % 2 ? 0.88 : 1) : dim(RED, i % 2 ? 0.88 : 1)))
  b.turned(x, top - r * 1.4, z, [[r * 0.86, 0, 0.8], [r * 1.4, r * 0.8]], 8, GOLD); b.box(x, top - r * 0.6, z, r * 3, r * 0.6, r * 3, MARBLE, 'fblrtd')
}
