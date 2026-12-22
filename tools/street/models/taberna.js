// The shops: a fishmonger, a greengrocer and a bookseller for joined rows, a corner shop, their night shutters, and three stalls. Sources and guesses: sources/taberna.md
import { P, C, dim, pi, lamp, slope, ridge, wallLamp, fleck, bar, door, casement as win, oldFace, dado, patch, pier, rope, sack } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const RAW = 0xb07c4c, TILE = 0xcf6a40, MARBLE = 0xf3ead8, GREY = 0xb9bdb8, SEA = 0x2c7f94, DEEP = 0x1d5468, FOAM = 0xf2ecd8, GREEN = 0x62803a, PLUM = 0x6b2a3c, PAPER = 0xf6e7bd, INK = 0x33211c, WICKER = 0xc08b46, RED = 0xa8321f, OCHRE = 0xe3a63c, SKIN = 0xc9814f

// ------------------------------------------------------------ the numbers all of them share
// Front, back, first floor, eaves (as the joined houses), the shopfront from `open` to `shut` and its height; counters end at `way`, the way in is right of it.
export const size = { width: 9, depth: 12, front: 4.3, back: -2.6, floor1: 3.95, eaves: 6.7, tall: 7.5, open: -2.9, shut: 3.6, way: 1.65, head: 2.95, room: 0.9, sill: 0.08 }
const { front: FZ, back: BZ, floor1: Y1, eaves: Y2, tall: Y3, open: A, shut: E, way: W, head: T, room: RZ, sill: F0 } = size
const X = size.width / 2, RISE = 0.4, OUT = 0.42, ZC = (FZ + BZ) / 2, HALF = (FZ - BZ) / 2, RUN = HALF + OUT, LONG = Math.hypot(RUN, RUN * RISE), TILES = { pitch: 1.02, row: 1.5 }
const roofY = (eave, q) => eave + RISE * (HALF - Math.abs(q))

// ------------------------------------------------------------ walls. Maps: u is x on the front, -z on the right, -x at the back, z on the left.
const front = (z) => (u, v, h) => [u, v, z + h], right = (x) => (u, v, h) => [x + h, v, -u], back = (z) => (u, v, h) => [-u, v, z - h], left = (x) => (u, v, h) => [x - h, v, u]
const plate = (b, map, a, c, v0, v1, color, h = 0, lo = 1) => b.quad(map(a, v0, h), map(c, v0, h), map(c, v1, h), map(a, v1, h), color, lo, lo, 1, 1)
const fan = (b, map, pts, color, h) => { const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, y = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; b.tri(map(x, y, h), map(...p, h), map(...q, h), color) }) }
function wall(b, map, a, c, v0, v1, holes = [], o = {}) {
  const m = (a + c) / 2, F = [(u, v, h) => map(u + m, v, h), c - a], H = holes.map((q) => ({ ...q, u0: q.u0 - m, u1: q.u1 - m }))
  oldFace(b, F, v0, v1, P.plaster, b.level ? H : H.filter((q) => q.kind === 'door' || o.keep), { foot: o.foot ?? (v0 < 1 ? 0.74 : 1), step: 3 })
  if (o.dado) dado(b, F, v0, o.sh ?? 1.05, o.dado, H, o.line)
}
// The shop's room seen from the street: painted walls, floor, ceiling, a little light of its own.
function room(b, x0, x1, z0, z1, y1, { upper, foot, floor = 0xb98058, y0 = F0, sides = 'lr', glow = 0.6 }) {
  const up = (c) => dim(c, 1).map((v) => v * 1.6)
  b.lit(glow, () => {
    const walls = [[front(z0), x0, x1]]
    if (sides.includes('l')) walls.push([right(x0), -z1, -z0]); if (sides.includes('r')) walls.push([left(x1), z0, z1])
    for (const [m, a, c] of walls) { plate(b, m, a, c, y0, y0 + 1.1, up(foot)); plate(b, m, a, c, y0 + 1.1, y1, up(upper)) }
    b.quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], floor); b.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 0x6d3c24)
  })
}
// Goods and back walls are painted brighter than out of doors, since the overhang keeps the sun off them all day; `glow` is their share of lamplight.
const bright = (b, glow, fn, k = 1.38) => { const i = b.col.length; b.lit(glow, fn); for (let j = i; j < b.col.length; j++) b.col[j] *= k }
const beam = (b, x0, x1, y, z, t = 0.3) => b.box((x0 + x1) / 2, y, z - 0.1, x1 - x0, t, 0.34, P.wood, b.level ? 'fblrtd' : 'f')
// The grooved threshold: a long slot for the boards, and on the right (seen from the street) the socket of the small door.
function threshold(b, x0, x1, z, door = true) {
  if (!b.level) return
  b.box((x0 + x1) / 2, 0, z - 0.12, x1 - x0, F0 + 0.02, 0.5, P.travertine, 'ft'); const y = F0 + 0.026, s = (a, c, p, q) => b.quad([a, y, z - p], [c, y, z - p], [c, y, z - q], [a, y, z - q], 0x5a4636)
  if (b.fine) { s(x0 + 0.05, door ? x1 - 1.2 : x1 - 0.05, 0.09, 0.17); if (door) s(x1 - 0.24, x1 - 0.1, 0.07, 0.2) }
}
// Boards set upright in the groove, each lapping over the next, a small door at the right-hand end. Local: x0 to x1, front of the boards at z.
function boards(b, x0, x1, z, y1, door = true, tone = 0xa86c40) {
  const dw = door ? 1.1 : 0, d0 = x1 - dw
  if (!b.level) { plate(b, front(z + 0.16), x0, d0, 0.02, y1, tone); return door && plate(b, front(z + 0.16), d0, x1, 0.02, y1, P.oak) }
  const n = Math.round((d0 - x0) / (b.fine ? 0.38 : 0.76)), w = (d0 - x0) / n
  for (const i of range(n)) b.box(x0 + w * (i + 0.5), F0 + 0.02, z - 0.07 - 0.035 * (i % 2), w + (i % 2 ? 0 : 0.06), y1 - F0 - 0.02, 0.05, b.jit(i % 2 ? dim(tone, 0.82) : tone, 0.09), b.fine ? 'flr' : 'f')
  bar(b, front(z - 0.04), x0 + 0.1, 1.2, d0 - 0.05, 1.2, 0.1, 0.07, P.iron)
  if (!door) return
  b.box(x1 - dw / 2, F0 + 0.02, z - 0.09, dw, y1 - F0 - 0.02, 0.05, P.oak, 'f')
  const m = front(z - 0.06); for (const u of [d0 + 0.05, x1 - 0.05]) bar(b, m, u, F0, u, y1, 0.12, 0.07, P.wood)
  bar(b, m, d0, 2.42, x1, 2.42, 0.12, 0.07, P.wood)
  if (!b.fine) return
  for (const [p, q] of [[0.3, 1.15], [1.3, 2.25]]) b.box(x1 - dw / 2, p, z - 0.05, dw - 0.42, q - p, 0.04, 0x86512c, 'flrt')
  for (const y of [0.55, 1.85]) bar(b, m, d0 + 0.14, y, x1 - 0.14, y, 0.07, 0.07, P.iron)
  b.box(d0 + 0.24, 1.18, z - 0.03, 0.12, 0.16, 0.06, C.bronze, 'flrt')
}
// ------------------------------------------------------------ the house round the shop
function roof(b, x0, x1, eave) {
  const L = x1 - x0, y = (s) => roofY(eave, RUN * (1 - s)) + 0.08
  slope(b, (u, s, h) => [x0 + L * u, y(s) + h, ZC + RUN * (1 - s)], L, LONG, TILES); slope(b, (u, s, h) => [x1 - L * u, y(s) + h, ZC - RUN * (1 - s)], L, LONG, TILES)
  if (b.level) ridge(b, [x0, y(1) - 0.02, ZC], [x1, y(1) - 0.02, ZC])
  for (const x of [x0 + 0.01, x1 - 0.01]) for (const e of [RUN, -RUN]) b.both(() => b.quad([x, y(0) - 0.17, ZC + e], [x, y(1) - 0.17, ZC], [x, y(1), ZC], [x, y(0), ZC + e], P.wood))
  if (b.fine) for (const s of both) for (const i of range(7)) b.at(x0 + 0.3 + ((L - 0.6) * i) / 6, y(0) + RISE * OUT * 0.5 - 0.17, ZC + s * (RUN - OUT / 2), () => b.box(0, 0, 0, 0.13, 0.13, OUT, P.wood, 'flrd'), 0, 1, s * Math.atan(RISE))
}
// Two blind party walls, the piers of the shopfront, the back, the roof, a small yard. `up`: windows upstairs; `body`: false when the upper front is drawn by the shop itself.
function shell(b, eave, { foot, line, up = [], raw = RAW, gate = -1.6, stairs = -3.72, topFrom = Y1 }) {
  for (const s of both) {
    const m = s < 0 ? left(-X) : right(X), u = (z) => (s < 0 ? z : -z), a = Math.min(u(FZ), u(BZ)), c = Math.max(u(FZ), u(BZ))
    if (b.level) wall(b, m, a, c, 0, eave); else b.flag(1, () => plate(b, m, a, c, 0, eave, P.plaster, 0, 0.86))
    b.flag(1, () => { const p = [[s * X, eave, FZ], [s * X, eave, BZ], [s * X, eave + HALF * RISE, ZC]]; s > 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) })
    patch(b, m, u(2.2), eave - 1.3, 1.8, 1.2); patch(b, m, u(-0.9), eave - 3.2, 1.7, 1.1, 'mend')
  }
  wall(b, front(FZ), -X, A, 0, Y1, stairs === null ? [] : [door(stairs, 0.92, 0.12, 2.35)], { dado: foot, line }); wall(b, front(FZ), E, X, 0, Y1, [], { dado: foot, line }); wall(b, front(FZ), A, E, T, Y1)
  if (topFrom < eave) wall(b, front(FZ), -X, X, topFrom, eave, up, { keep: 1 })
  if (b.level) bar(b, front(FZ), -X, Y1, X, Y1, 0.2, 0.07, P.wood)
  // the reveals of the opening
  plate(b, right(A), -FZ, -FZ + 0.32, 0, T, dim(P.tufa, 0.85)); plate(b, left(E), FZ - 0.32, FZ, 0, T, dim(P.tufa, 0.85))
  beam(b, A - 0.25, E + 0.25, T - 0.02, FZ, 0.28); threshold(b, A, E, FZ)
  wall(b, back(BZ), -X, X, 0, eave, [door(-0.7, 1.05, 0.1, 2.2), win(2.4, 2.1, 0.6, 0.6, 'lattice', raw), win(-2.6, 4.7, 0.7, 1, 'open', raw), win(1.8, 4.75, 0.7, 1, 'shut', raw)], { foot: 0.76 })
  patch(b, back(BZ), -3.3, 3.2, 1.3, 0.9); patch(b, back(BZ), 0.4, 5.7, 1.2, 0.7, 'mend')
  roof(b, -X, X, eave)
  // the yard: three low walls, a gate
  const h = 2.1, Z = -5.95, t = 0.22, box = (x, z, w, d, f) => { b.flag(1, () => b.box(x, 0, z, w, h, d, P.plaster, f)); b.box(x, h, z, w, 0.1, d, TILE, b.level ? f + 't' : 't') }
  for (const s of both) box(s * (X - t / 2), (Z + BZ) / 2, t, BZ - Z, b.level ? 'lr' : s < 0 ? 'l' : 'r')
  for (const [p, q] of [[-X + t, gate - 0.6], [gate + 0.6, X - t]]) box((p + q) / 2, Z + t / 2, q - p, t, b.level ? 'fblr' : 'b')
  b.box(gate, 0.04, Z + 0.12, 1.2, 1.9, 0.08, RAW, b.level ? 'fbt' : 'b')
}
const pole = (b, p, q, r = 0.045) => b.level && b.limb(p, q, r, r, P.wood, b.fine ? 5 : 3, false)
const box4 = (b, x, y, z, w, h, d, c) => b.box(x, y, z, w, h, d, c, b.fine ? 'fblr' : 'f')

// ------------------------------------------------------------ fish
const SILVER = [0x7f9fae, 0xe6ebe4], MULLET = [0xc9543c, 0xf0b79a], BREAM = [0x9a8f6a, 0xf0dca0], TUNNY = [0x274a63, 0xc9d4d4], SOLE = [0x9a7a52, 0xc7a878]
// A fish lying on its side, head to +x, back to +z; only what shows from above is drawn. l long.
function fish(b, x, y, z, l, [dark, pale], ry = 0, fat = 1) {
  const r = 0.17 * l * fat
  b.at(x, y, z, () => {
    if (!b.fine) { b.tri([-l * 0.42, 0.05, 0], [l * 0.05, 0.05, r], [l * 0.5, 0.05, 0], dark); b.tri([-l * 0.42, 0.05, 0], [l * 0.5, 0.05, 0], [l * 0.05, 0.05, -r], pale); return }
    const body = [[0.02 * l, -0.4 * l], [r * 0.8, -0.1 * l], [r, 0.18 * l], [r * 0.6, 0.4 * l], [0, 0.5 * l]], c = b.jit(dark, 0.08)
    b.at(0, 0, 0, () => { b.lathe(body, 2, c, -pi / 2, 0); b.lathe(body, 2, pale, -pi, -pi / 2) }, 0, [0.55, 1, 1], 0, -pi / 2)
    b.both(() => { b.tri([-0.36 * l, 0.03, 0], [-0.55 * l, 0.03, r * 0.95], [-0.47 * l, 0.03, 0], c); b.tri([-0.36 * l, 0.03, 0], [-0.47 * l, 0.03, 0], [-0.55 * l, 0.03, -r * 0.95], c) })
    b.box(0.35 * l, r * 0.3, r * 0.12, 0.035 + l * 0.02, r * 0.17, 0.035 + l * 0.02, INK, 'frt') // the eye
  }, ry)
}
// A fish hung by the tail from (x, y, z), l long, seen from all round.
function hungFish(b, x, y, z, l, [dark, pale], ry = 0, fat = 1) {
  if (!b.level) return
  const r = 0.17 * l * fat
  b.at(x, y, z, () => {
    if (!b.fine) return b.at(0, -l, 0, () => b.lathe([[0, 0], [r, l * 0.35], [0.02, l * 0.95]], 4, dark), 0, [1, 1, 0.6])
    const body = [[0, -l], [r * 0.6, -0.9 * l], [r, -0.68 * l], [r * 0.8, -0.4 * l], [0.02 * l, -0.1 * l]]
    b.at(0, 0, 0, () => { b.lathe(body, 3, b.jit(dark, 0.06), 0, pi); b.lathe(body, 3, pale, pi, tau) }, 0, [1, 1, 0.55])
    b.both(() => { b.tri([0, -0.14 * l, 0], [r * 1.1, 0.03, 0], [0, -0.03, 0], dark); b.tri([0, -0.14 * l, 0], [0, -0.03, 0], [-r * 1.1, 0.03, 0], dark); b.tri([r * 0.8, -0.62 * l, 0], [r * 1.5, -0.5 * l, 0], [r * 0.75, -0.42 * l, 0], dark) })
    for (const s of both) b.box(r * 0.28, -0.88 * l, s * r * 0.34, 0.05, 0.05, 0.03, INK, 'fb')
    b.box(0, -0.04, 0, 0.03, 0.12, 0.03, P.rope, 'fr')
  }, ry)
}
// An octopus hung by its head: a bag of a body, eight arms. arms(i) may bend outwards.
function octopus(b, x, y, z, s = 1) {
  if (!b.level) return
  const c = 0xa8425a
  b.at(x, y, z, () => {
    if (!b.fine) return b.at(0, -1.15, 0, () => b.lathe([[0.05, 0], [0.17, 0.62], [0.19, 0.95], [0, 1.15]], 4, c))
    b.lathe([[0.09, -0.52], [0.13, -0.42], [0.2, -0.2], [0.14, -0.03], [0, 0.02]], 7, [dim(c, 0.8), c])
    for (const i of range(7)) { const a = (i * tau) / 7 + 0.2, q = (r, v) => [Math.sin(a) * r, v, Math.cos(a) * r], l = 0.55 + 0.25 * fleck(i, 4); b.limb(q(0.08, -0.46), q(0.17, -0.5 - l * 0.55), 0.055, 0.04, c, 4, false); b.limb(q(0.17, -0.5 - l * 0.55), q(0.1 + 0.14 * fleck(i, 9), -0.5 - l), 0.04, 0.012, 0xc96a78, 4, false) }
    for (const t of both) b.box(t * 0.09, -0.4, 0.12, 0.05, 0.06, 0.03, FOAM, 'f')
  }, 0.3, s)
}
function basket(b, x, y, z, s, draw, tone) {
  if (!b.level) return
  b.at(x, y, z, () => {
    if (!b.fine) return b.lathe([[0.26, 0], [0.33, 0.3], [0, 0.44]], 5, [WICKER, tone])
    b.lathe([[0.25, 0, 0.75], [0.33, 0.27], [0.35, 0.32], [0.29, 0.3], [0, 0.27]], 7, [WICKER, 0xdda85c, dim(WICKER, 0.8), dim(tone, 0.6)]); draw()
  }, x * 3, s)
}
const around = (n, r, fn) => range(n).forEach((i) => { const a = i * 2.4, q = r * Math.sqrt((i + 0.4) / n); fn(Math.sin(a) * q, Math.cos(a) * q, 0.12 * (1 - q / r), i, a) })
const SHELLS = {
  mussels: [0x26344e, (b) => around(9, 0.27, (x, z, y, i, a) => b.at(x, 0.31 + y, z, () => b.lathe([[0.075, 0], [0.05, 0.07], [0, 0.09]], 4, i % 3 ? 0x26344e : 0x4a5f84), a, [0.6, 1, 1.3]))],
  oysters: [0xc9c2b0, (b) => around(8, 0.26, (x, z, y, i, a) => { b.at(x, 0.32 + y, z, () => { b.lathe([[0.1, 0], [0.11, 0.03], [0.03, 0.02]], 5, [0x8f8778, i % 2 ? 0xf4eee0 : 0xb9b09c]); b.box(0, 0.02, 0, 0.05, 0.03, 0.05, 0xf7f0e4, 't') }, a) })],
  urchins: [0x5b2f62, (b) => around(6, 0.23, (x, z, y, i, a) => b.at(x, 0.34 + y, z, () => { b.lathe([[0.1, -0.03], [0.14, 0.04], [0, 0.12]], 6, i % 2 ? 0x5b2f62 : 0x3f2248); for (const k of range(5)) b.both(() => b.tri([Math.sin(k * 1.26 + a) * 0.1 - 0.02, 0.05, Math.cos(k * 1.26 + a) * 0.1], [Math.sin(k * 1.26 + a) * 0.1 + 0.02, 0.06, Math.cos(k * 1.26 + a) * 0.1], [Math.sin(k * 1.26 + a) * 0.21, 0.13, Math.cos(k * 1.26 + a) * 0.21], 0x7a4a86)) }))],
  crabs: [0xcf5a2c, (b) => around(4, 0.2, (x, z, y, i, a) => b.at(x, 0.32 + y * 1.6, z, () => { b.at(0, 0, 0, () => b.lathe([[0.14, 0], [0.12, 0.07], [0, 0.1]], 6, i % 2 ? 0xd8602e : 0xb8452a), 0, [1.2, 1, 0.8]); b.both(() => { for (const t of both) { b.tri([t * 0.14, 0.04, 0.03], [t * 0.27, 0.03, 0.06], [t * 0.2, 0.05, 0.2], 0xe57a3c); b.tri([t * 0.14, 0.03, -0.04], [t * 0.27, 0.0, -0.1], [t * 0.15, 0.03, -0.08], 0xb8452a) } }) }, a * 0.4))],
  scallops: [0xe39a78, (b) => around(6, 0.24, (x, z, y, i, a) => b.at(x, 0.34 + y, z, () => b.lathe([[0.13, 0], [0.09, 0.05], [0, 0.07]], 6, [i % 2 ? 0xe39a78 : 0xf3cdb0, 0xf3dcc4]), a))],
}
// The counter: a low step for the baskets, and behind it marble slabs that slope to the street. Local frame: x from -w/2 to w/2, front at z = 0.
function fishCounter(b, w, { baskets = ['mussels', 'crabs', 'oysters', 'urchins', 'scallops'], face = SEA, plan } = {}) {
  const h = 0.52, d1 = 0.6, tilt = 0.32, D = 1.2, y0 = 1.0
  b.box(0, F0, -d1 / 2, w, h - F0 - 0.09, d1, face, b.level ? 'flr' : 'f'); b.box(0, h - 0.09, -d1 / 2 + 0.02, w + 0.04, 0.09, d1 + 0.06, MARBLE, b.fine ? 'flrtd' : 'ft')
  if (b.fine) { const n = Math.round(w / 0.42); for (const i of range(n)) { const u = -w / 2 + (w * (i + 0.5)) / n, m = front(0), r = w / n / 2; fan(b, m, [[u - r, 0.17], [u + r * 0.6, 0.17], [u + r * 0.95, 0.27], [u + r * 0.4, 0.36], [u + r * 0.2, 0.25], [u - r * 0.3, 0.21]], FOAM, 0.012) } }
  b.box(0, h, -d1 - 0.03, w, y0 - h, 0.06, GREY, 'f'); if (b.level) for (const s of both) b.quad(...(s > 0 ? [[w / 2, F0, -d1], [w / 2, F0, -d1 - D], [w / 2, y0 + 0.36, -d1 - D], [w / 2, y0, -d1]] : [[-w / 2, F0, -d1 - D], [-w / 2, F0, -d1], [-w / 2, y0, -d1], [-w / 2, y0 + 0.36, -d1 - D]]), dim(face, 1.1))
  if (b.level) b.quad([w / 2, F0, -d1 - D], [-w / 2, F0, -d1 - D], [-w / 2, y0 + 0.36, -d1 - D], [w / 2, y0 + 0.36, -d1 - D], dim(face, 0.9))
  b.at(0, y0, -d1 + 0.03, () => {
    const n = b.fine ? Math.round(w / 1.05) : 1, s = w / n
    for (const i of range(n)) b.box(-w / 2 + s * (i + 0.5), 0, -D / 2, s - (b.fine ? 0.025 : 0), 0.09, D + 0.04, b.fine ? [MARBLE, 0xe4e2d6, 0xf7efe0][i % 3] : MARBLE, b.level ? 'fblrt' : 'ft')
    const list = plan ?? [[0.06, SILVER, 1], [0.19, SILVER, 1], [0.31, MULLET, 0.8], [0.42, MULLET, 0.8], [0.56, BREAM, 0.95, 1.35], [0.74, TUNNY, 1.2, 1.15], [0.92, SOLE, 0.9, 1.5]]
    for (const [i, [t, c, l, fat]] of list.entries()) { const x = -w / 2 + w * t; if (b.level) fish(b, x, 0.1, -D / 2 + 0.03 * (i % 2), l, c, -pi / 2 + 0.2 * (fleck(i, 2) - 0.5) - 0.12, fat); else if (i % 2 === 0) b.quad([x - 0.16, 0.1, -0.1], [x + 0.16, 0.1, -0.1], [x + 0.16, 0.1, -D + 0.12], [x - 0.16, 0.1, -D + 0.12], c[0]) }
    // small fry between the big ones
    if (b.fine) for (const [t, z] of [[0.13, 0.62], [0.485, 0.2], [0.65, 0.25], [0.655, 0.75], [0.84, 0.2], [0.85, 0.95]]) fish(b, -w / 2 + w * t, 0.1, -z, 0.36, SILVER, 0.5 + t * 3)
  }, 0, 1, tilt)
  const n = baskets.length; if (b.level) baskets.forEach((k, i) => basket(b, -w / 2 + (w * (i + 0.5)) / n, h, -0.31, Math.min(0.92, (w / n) * 1.32), () => SHELLS[k][1](b), SHELLS[k][0])); else plate(b, front(-0.05), -w / 2 + 0.1, w / 2 - 0.1, h, h + 0.36, 0x8a5a4a)
}
// A marble tank of live fish, x from -w/2 to w/2, front at z = 0, d deep; two little columns at the back carry a shelf of sauce jars.
function tank(b, w, d, h = 1.02) {
  const t = 0.13, y = h - 0.09, seg = b.fine ? 3 : 1
  for (const i of range(seg)) b.box(-w / 2 + (w * (i + 0.5)) / seg, F0, -t / 2, w / seg - (b.fine ? 0.02 : 0), h - F0, t, [MARBLE, GREY, MARBLE][i], b.level ? 'fbt' : 'ft')
  for (const s of both) b.box(s * (w / 2 - t / 2), F0, -d / 2, t, h - F0, d, MARBLE, b.level ? 'flrt' : 'rl'); b.box(0, F0, -d + t / 2, w, h - F0, t, MARBLE, b.level ? 'fbt' : 't')
  b.lit(0.4, () => b.quad([-w / 2 + t, y, -t], [w / 2 - t, y, -t], [w / 2 - t, y, -d + t], [-w / 2 + t, y, -d + t], 0x3f97a3))
  if (!b.level) return
  if (b.fine) { // fish just under the surface, rings where one has turned, a lip of bronze that drips
    b.box(0, h - 0.13, 0.005, 0.22, 0.06, 0.1, C.bronze, 'flrtd')
    for (const [x, z, l, a, c] of [[-0.22, -0.4, 0.62, 0.5, TUNNY], [0.2, -0.62, 0.56, 2.7, MULLET], [-0.1, -0.86, 0.5, 0.1, SILVER], [0.27, -0.27, 0.36, 3.4, SILVER]]) b.at(0, 0, 0, () => fish(b, x * w, y - 0.012, z * d, l, c, a, 0.9))
    for (const r of [0.13, 0.21]) b.at(-0.16 * w, y + 0.004, -0.66 * d, () => b.lathe([[r, 0], [r - 0.02, 0.003]], 9, 0xd8f0ec))
  }
  for (const s of both) b.at(s * (w / 2 - 0.12), h, -d + 0.12, () => b.lathe(b.fine ? [[0.1, 0], [0.1, 0.06], [0.065, 0.08], [0.055, 0.78], [0.1, 0.86], [0.1, 0.92]] : [[0.07, 0], [0.07, 0.92]], b.fine ? 6 : 3, 0xf0e4ca))
  b.box(0, h + 0.92, -d + 0.14, w, 0.07, 0.36, MARBLE, 'fblrtd'); for (const i of range(b.fine ? 4 : 2)) jar(b, -w / 2 + 0.2 + ((w - 0.4) * i) / (b.fine ? 3 : 1), h + 0.99, -d + 0.14, 0.62, i % 2 ? P.clayPale : P.clay)
}
// The one-handled jug fish sauce was sold in, with its painted label.
const jar = (b, x, y, z, s, c = P.clayPale) => b.level && b.at(x, y, z, () => { b.lathe(b.fine ? [[0.09, 0], [0.19, 0.38], [0.07, 0.62], [0.11, 0.76]] : [[0.1, 0], [0.19, 0.4], [0.08, 0.74]], b.fine ? 6 : 4, c); if (b.fine) b.quad([-0.07, 0.3, 0.19], [0.07, 0.3, 0.19], [0.07, 0.42, 0.185], [-0.07, 0.42, 0.185], FOAM) }, fleck(x, z) - 0.5, s)
// A steelyard: hook, long arm, sliding weight, pan. Hangs from (x, y, z).
function steelyard(b, x, y, z) {
  if (!b.level) return
  b.at(x, y, z, () => { if (!b.fine) return b.box(0.1, -0.55, 0, 0.9, 0.06, 0.05, C.gold, 'f'); b.box(0, -0.42, 0, 0.035, 0.42, 0.035, C.bronze, 'fblr'); b.at(0, -0.45, 0, () => { b.box(0.2, 0, 0, 1.0, 0.05, 0.05, C.gold, 'fblrtd'); b.box(0.42, -0.2, 0, 0.02, 0.2, 0.02, C.bronze, 'fr'); b.at(0.42, -0.36, 0, () => b.lathe([[0, 0], [0.1, 0.05], [0.08, 0.16], [0, 0.19]], 6, C.bronze)) }, 0, 1, 0, -0.07)
    for (const s of both) b.limb([-0.28, -0.43, 0], [-0.28 + s * 0.2, -0.86, 0], 0.012, 0.012, C.bronze, 3, false); b.at(-0.28, -0.92, 0, () => b.lathe([[0, 0], [0.24, 0.06], [0, 0.04]], 8, [C.bronze, C.gold])) })
}
function cat(b, x, z, ry = 0, coat = 0xd98f42) {
  if (!b.level) return
  b.at(x, 0, z, () => {
    b.lathe([[0.19, 0], [0.21, 0.14], [0.11, 0.46], [0, 0.5]], b.fine ? 7 : 4, coat); if (!b.fine) return b.box(0, 0.46, 0.08, 0.26, 0.22, 0.22, coat, 'fblrt')
    b.at(0, 0.44, 0.05, () => { b.box(0, 0, 0.04, 0.27, 0.22, 0.23, coat, 'fblrtd'); for (const t of both) { b.at(t * 0.09, 0.21, 0.02, () => b.lathe([[0.055, 0], [0, 0.13]], 3, dim(coat, 0.8))); b.box(t * 0.065, 0.1, 0.156, 0.05, 0.055, 0.01, 0x2f4a1c, 'f') } b.box(0, 0.02, 0.16, 0.1, 0.06, 0.03, FOAM, 'flrt') }, 0, 1, -0.32) // nose up
    for (const t of both) b.box(t * 0.08, 0, 0.18, 0.08, 0.26, 0.09, FOAM, 'flr'); b.limb([0.1, 0.05, -0.16], [0.42, 0.06, -0.05], 0.05, 0.035, dim(coat, 0.8), 4); for (const y of [0.18, 0.3]) b.box(0, y, -0.02, 0.3 - y * 0.3, 0.04, 0.32 - y * 0.3, dim(coat, 0.72), 'blr')
  }, ry)
}
// A dolphin with an octopus in its beak, black on white, 2.2 m long, for a floor or a wall map.
function dolphin(b, map, u, v, s, flip = 1, c = 0x2a2a30) {
  const S = (pts, col, h) => fan(b, map, (flip > 0 ? pts : [...pts].reverse()).map(([p, q]) => [u + p * s * flip, v + q * s]), col, h)
  S([[-0.75, 0.12], [-0.3, -0.12], [0.3, -0.14], [0.62, 0], [0.6, 0.2], [0.25, 0.32], [-0.3, 0.3]], c, 0.012); S([[-0.62, 0.05], [-0.62, 0.22], [-1.05, 0.55], [-0.98, 0.2], [-1.12, 0]], c, 0.014); S([[0.0, 0.28], [0.22, 0.3], [0, 0.52]], c, 0.014)
  if (b.level) { S([[0.55, 0], [0.95, 0.0], [0.6, 0.12]], c, 0.014); if (b.fine) { S([[0.4, 0.13], [0.46, 0.09], [0.52, 0.13], [0.46, 0.18]], FOAM, 0.018); S([[0.98, -0.12], [1.14, -0.06], [1.16, 0.12], [1.0, 0.14], [0.9, 0.02]], c, 0.014); for (const i of range(4)) { const a = -0.9 - i * 0.45, x = 1.03 + Math.cos(a) * 0.32, y = -0.02 + Math.sin(a) * 0.32; S([[1.0, -0.08], [x, y], [1.06, -0.04]], c, 0.016) } } }
}
// Seven ropes by five, with corks along the top: a net over the rail to dry.
function net(b, x0, x1, y0, y1, z) {
  if (!b.level) return
  const n = b.fine ? 9 : 5, m = b.fine ? 6 : 3, f = (u, v) => { const x = x0 + (x1 - x0) * u; return [x + 0.06 * Math.sin(v * 5), y1 + (y0 - y1) * v - 0.16 * Math.sin(u * pi) * (1 - v) + 0.12 * Math.sin(u * 9) * v, z + 0.05 * Math.sin(u * 7 + v * 3)] }, c = 0xcbb183, t = b.fine ? 0.012 : 0.03
  b.sway(0.03, () => b.both(() => {
    for (const i of range(n + 1)) for (const k of range(b.fine ? 3 : 1)) { const q = b.fine ? 3 : 1, a = f(i / n, k / q), e = f(i / n, (k + 1) / q); b.quad([a[0] - t, a[1], a[2]], [e[0] - t, e[1], e[2]], [e[0] + t, e[1], e[2]], [a[0] + t, a[1], a[2]], c) }
    for (const j of range(m + 1)) for (const k of range(b.fine ? 4 : 2)) { const q = b.fine ? 4 : 2, a = f(k / q, j / m), e = f((k + 1) / q, j / m), w = j ? t : 0.03; b.quad([a[0], a[1] - w, a[2]], [e[0], e[1] - w, e[2]], [e[0], e[1] + w, e[2]], [a[0], a[1] + w, a[2]], j ? c : P.rope) }
  }))
  if (b.fine) for (const i of range(6)) { const p = f((i + 0.5) / 6, 0); b.at(p[0], p[1] - 0.06, p[2], () => b.lathe([[0.07, 0], [0.07, 0.12], [0, 0.12]], 6, i % 2 ? 0xb5402c : 0xd9a860)) }
}

// ------------------------------------------------------------ 1. the fishmonger
function fishShop(b) {
  shell(b, Y2, { foot: DEEP, line: FOAM, up: [win(-3.2, 4.85, 0.75, 1.1, 'open', SEA), door(-0.3, 0.95, 4.12, 1.95), win(1.6, 4.85, 0.75, 1.1, 'half', SEA), win(3.5, 4.85, 0.75, 1.1, 'open', SEA)] })
  room(b, A, E, RZ, FZ - 0.32, T, { upper: 0xc9d8cc, foot: 0x3a8594, floor: 0xcfc6b2 })
  const z = FZ - 0.22
  bright(b, 0.45, () => { b.at(-2.2, 0, z, () => tank(b, 1.36, 1.35)); b.at(0.09, 0, z, () => fishCounter(b, 3.1)) })
  // the floor of the way in: black on white
  b.quad([W + 0.1, F0 + 0.012, z - 0.35], [E - 0.05, F0 + 0.012, z - 0.35], [E - 0.05, F0 + 0.012, z - 1.75], [W + 0.1, F0 + 0.012, z - 1.75], 0xf4ecd8); dolphin(b, (u, v, h) => [u, F0 + 0.016 + h, -v], 2.58, -(z - 1.1), 0.78)
  // hung from a pole: an octopus, a tunny, strings of small fish
  // all of it left of the fishmonger's face, his scales to the right
  bright(b, 0.35, () => {
  pole(b, [A, 2.8, 3.72], [E, 2.8, 3.72]); octopus(b, -2.4, 2.78, 3.72, 0.98); hungFish(b, -0.98, 2.76, 3.72, 1.1, TUNNY, -0.2, 1.1); hungFish(b, -0.44, 2.76, 3.72, 0.8, SILVER, 0.3)
  if (b.level) for (const i of range(b.fine ? 5 : 2)) hungFish(b, -1.93 + i * (b.fine ? 0.13 : 0.35), 2.74 - 0.05 * (i % 2), 3.72, 0.5, i % 2 ? MULLET : SILVER, 0.5 * i, 0.9)
  steelyard(b, 1.7, 2.8, 3.72)
  // behind: jugs of fish sauce on two shelves, big jars on the floor
  if (b.level) for (const y of [1.45, 2.1]) { b.box(-0.6, y, RZ + 0.2, 3.9, 0.07, 0.4, P.pale, 'fbtd'); for (const i of range(b.fine ? 7 : 4)) jar(b, -2.3 + i * (b.fine ? 0.56 : 1.1), y + 0.07, RZ + 0.2, 0.68, [P.clayPale, P.clay, 0xe6c39a][i % 3]) }
  for (const [x, s] of [[3.2, 1.25], [2.72, 1.05]]) jar(b, x, F0, RZ + 0.4, s, P.clay)
  }, 1.25)
  // it all drips, and the cat knows
  if (b.level) { const Z = FZ + 0.42; b.at(-2.15, 0.016, Z, () => b.lathe([[0.5, 0], [0, 0.004]], b.fine ? 9 : 5, 0x7f9a9c), 0, [1.25, 1, 0.75]); if (b.fine) { b.quad([-2.3, F0 + 0.03, FZ + 0.12], [-2.06, F0 + 0.03, FZ + 0.12], [-2.1, F0 + 0.03, z + 0.01], [-2.28, F0 + 0.03, z + 0.01], 0x7f9a9c); for (const y of [0.72, 0.5, 0.24]) b.at(-2.2, y, z + 0.03, () => b.lathe([[0, 0], [0.026, 0.03], [0, 0.1]], 4, 0xd8f0ec)) } }
  cat(b, -0.25, FZ + 0.45, 2.7)
  // the gallery upstairs: a painted parapet, a net and split fish drying
  const G0 = -4.3, G1 = 4.3, gy = Y1 + 0.12, R = FZ + 0.98, gh = 0.86
  b.box(0, gy - 0.1, (FZ + R) / 2, G1 - G0, 0.1, R - FZ, P.wood, b.level ? 'flrtd' : 'fd')
  for (const s of b.level ? both : []) b.box(s * (G1 - 0.04), gy, (FZ + R) / 2, 0.08, gh, R - FZ - 0.06, 0x9a6238, 'lrt')
  b.box(0, gy, R - 0.04, G1 - G0, gh, 0.07, SEA, b.level ? 'fb' : 'f'); b.box(0, gy + gh, R - 0.04, G1 - G0 + 0.06, 0.09, 0.16, P.wood, b.level ? 'fbtd' : 'ft')
  if (b.fine) for (const x of [-4.1, -2.2, 2.75, 4.1]) { b.box(x, gy - 0.27, (FZ + R) / 2, 0.14, 0.17, R - FZ + 0.06, P.oak, 'flrd'); b.limb([x, gy - 1.0, FZ], [x, gy - 0.2, FZ + 0.72], 0.06, 0.06, P.wood, 4, false) }
  if (b.level) { const m = front(R - 0.004); plate(b, m, G0, G1, gy, gy + 0.13, OCHRE, 0.004); for (const i of range(b.fine ? 5 : 4)) { const u = b.fine ? -3.44 + i * 1.72 : -3.2 + i * 2.15, k = i % 2 ? -1 : 1, q = (p, c, h) => fan(b, m, (k > 0 ? p : [...p].reverse()).map(([a, d]) => [u + a * k, gy + 0.5 + d]), c, h), c = [FOAM, 0xf0b060, FOAM, 0xe88a6a, FOAM][i]
    q([[-0.42, 0], [-0.1, -0.2], [0.3, -0.16], [0.52, 0.02], [0.3, 0.17], [-0.1, 0.19]], c, 0.006); q([[-0.36, 0], [-0.68, 0.2], [-0.58, 0], [-0.68, -0.2]], c, 0.008); if (b.fine) { q([[0.3, 0.02], [0.35, -0.02], [0.4, 0.02], [0.35, 0.07]], INK, 0.01); q([[-0.05, 0.18], [0.2, 0.17], [-0.05, 0.31]], c, 0.008) } } }
  else for (const x of [-2.6, 0, 2.6]) plate(b, front(R), x - 0.55, x + 0.55, gy + 0.32, gy + 0.62, FOAM, 0.01)
  if (b.level) for (const x of [G0 + 0.12, 1.2, G1 - 0.12]) b.box(x, gy + gh, R - 0.05, 0.1, roofY(Y2, HALF + 0.35) - gy - gh + 0.02 - (R - FZ - 0.35) * 0.0, 0.1, P.wood, b.fine ? 'fblr' : 'f')
  if (b.level) b.box(0, 6.12, R - 0.05, G1 - G0, 0.09, 0.09, P.wood, b.fine ? 'fblrtd' : 'ft')
  net(b, 1.45, 4.1, 4.62, 6.14, R + 0.06)
  if (b.level) for (const i of range(b.fine ? 7 : 3)) { const x = -3.85 + i * (b.fine ? 0.62 : 1.5), l = 0.66, r = 0.15; b.sway(0.02, () => b.both(() => { const y = 6.12, c = i % 2 ? 0xe0b98a : 0xd9a072; b.quad([x, y, R - 0.05], [x - r, y - l * 0.55, R - 0.05], [x, y - l, R - 0.02], [x + r, y - l * 0.55, R - 0.05], c); b.tri([x, y - l * 0.86, R - 0.02], [x - r * 0.9, y - l - 0.16, R - 0.03], [x + r * 0.9, y - l - 0.16, R - 0.03], c) })) }
  wallLamp(b, -3.05, 2.35, FZ); lamp(b, 0.2, 2.5, 2.4, 4.6, 1); lamp(b, -1.5, 2.0, FZ + 0.5, 2.6, 0); lamp(b, 2.6, 2.2, 3.2, 2, 0)
}

// ------------------------------------------------------------ greens
const ball = (b, x, y, z, r, tall, c, n = 6) => b.at(x, y, z, () => b.lathe([[r * 0.85, 0, 0.75], [r, tall * 0.42], [r * 0.6, tall * 0.86], [0, tall]], n, c), x * 5 + z)
const bulb = (b, x, y, z, r, tall, c, n = 5) => b.at(x, y, z, () => b.lathe([[r * 0.55, 0, 0.7], [r, tall * 0.45], [0, tall]], n, c), x * 5 + z)
// A cabbage: a pale heart in a ruff of leaves.
const cabbage = (b, x, y, z, r, c = 0x7f9f48) => { ball(b, x, y + 0.02, z, r * 0.8, r * 1.3, 0xb9cf7a, 5); b.at(x, y, z, () => b.both(() => { for (const i of range(5)) { const a = (i * tau) / 5, q = (t, k, v) => [Math.sin(a + t) * r * k, v, Math.cos(a + t) * r * k]; b.quad(q(-0.5, 0.45, 0.02), q(0.5, 0.45, 0.02), q(0.42, 1.18, r * 0.75), q(-0.42, 1.18, r * 0.75), i % 2 ? c : dim(c, 0.84)) } }), x * 3) }
// A long thing lying from the back to the front of its crate: root or leaf end towards the street.
const stick = (b, x, y, z, l, r, c, end = c, up = 0.12) => b.at(x, y, z, () => b.lathe([[r, 0], [r * 0.8, l * 0.42], [r * 1.5, l * 0.98]], 3, [c, end]), 0, 1, -pi / 2 + up)
const GOODS = {
  cabbage: [0x86a64c, (b, w, d) => { for (const [x, z] of [[-0.25, -0.06], [0.25, -0.02]]) cabbage(b, x * w, 0.05, z * d, 0.28) }],
  leek: [0xe9efc8, (b, w, d) => { for (const i of range(6)) stick(b, (-0.38 + i * 0.152) * w, 0.12 + 0.06 * (i % 2), d * 0.48, 0.78, 0.055, 0xf6f2dc, i % 2 ? 0x4f7a3a : 0x6b9448) }],
  beans: [0x7fae3e, (b, w, d) => { for (const i of range(10)) { const a = i * 2.4, x = (fleck(i, 3) - 0.5) * w * 0.72, z = (fleck(i, 7) - 0.5) * d * 0.6; b.at(x, 0.12 + 0.09 * fleck(i, 1), z, () => b.lathe([[0, -0.2], [0.055, 0], [0, 0.2]], 3, i % 3 ? 0x86b440 : 0x6a9a36), a, 1, pi / 2) } }],
  onion: [0xc27a3c, (b, w, d) => { for (const i of range(7)) bulb(b, (-0.33 + 0.22 * (i % 4) + (i > 3 ? 0.11 : 0)) * w, 0.06 + (i > 3 ? 0.07 : 0), (i > 3 ? -0.14 : 0.2) * d, 0.135, 0.27, b.jit(i % 3 ? 0xc27a3c : 0xe6c690, 0.08)) }],
  garlic: [0xf6ead2, (b, w, d) => { for (const i of range(7)) bulb(b, (-0.33 + 0.22 * (i % 4) + (i > 3 ? 0.11 : 0)) * w, 0.08 + (i > 3 ? 0.06 : 0), (i > 3 ? -0.14 : 0.2) * d, 0.125, 0.27, i % 2 ? 0xf6ead2 : 0xead2d0) }],
  turnip: [0xe9d8e0, (b, w, d) => { for (const i of range(4)) { const x = (-0.3 + 0.2 * i) * w, z = (i % 2 ? -0.14 : 0.16) * d; b.at(x, 0.08, z, () => b.lathe([[0.03, 0], [0.165, 0.14], [0.03, 0.28]], 6, [0xf6eee0, 0xb0608a])); b.at(x, 0.28, z, () => b.lathe([[0.02, 0], [0.09, 0.16], [0, 0.22]], 4, 0x6f9a3c)) } }],
  // beet was grown for its leaves: bunches with pale stalks
  beet: [0x3f7034, (b, w, d) => { for (const i of range(4)) b.at((-0.33 + 0.22 * i) * w, 0.07, (i % 2 ? -0.1 : 0.16) * d, () => { b.lathe([[0.05, 0], [0.085, 0.2]], 5, 0xf0e2c0); b.both(() => { for (const k of range(5)) { const a = (k * tau) / 5, q = (o, f, v) => [Math.sin(a + o) * f, v, Math.cos(a + o) * f]; b.quad(q(0, 0.05, 0.16), q(0.55, 0.17, 0.3), q(0, 0.2, 0.46), q(-0.55, 0.17, 0.3), k % 2 ? 0x3f7034 : 0x57893f) } }) }, i * 1.3) }],
  gourd: [0xb9b84c, (b, w, d) => { for (const i of range(3)) b.at((-0.27 + 0.27 * i) * w, 0.14, 0.24 * d, () => b.lathe([[0, 0], [0.15, 0.1], [0.13, 0.26], [0.06, 0.4], [0.05, 0.6]], 6, i % 2 ? 0xc9c45a : 0x9aae48), 0.2 * (i - 1), 1, -pi / 2 + 0.16) }],
  // the Roman cucumis: long, pale, bent snake melons
  melon: [0xaab862, (b, w, d) => { for (const i of range(3)) { const y = 0.12 + 0.05 * (i % 2), c = [0xa3b45a, 0xb8bd6c, 0x92a850][i], p = [0, 1, 2, 3, 4].map((k) => [(-0.32 + 0.25 * i + 0.26 * Math.sin((k * pi) / 4)) * w, y + 0.015 * k, (0.44 - 0.22 * k) * d]), q = [0.05, 0.075, 0.08, 0.07, 0.03]; for (const k of range(4)) b.limb(p[k], p[k + 1], q[k], q[k + 1], c, 5, k === 0 || k === 3) } }],
  asparagus: [0x6f9a4a, (b, w, d) => { for (const i of range(3)) b.at((-0.29 + 0.29 * i) * w, 0.04, 0, () => { b.lathe([[0.1, 0], [0.085, 0.2], [0.11, 0.42]], 6, [0xdfe3b0, 0x7f9a5a]); for (const k of range(4)) b.at(Math.sin(k * 1.57) * 0.06, 0.38, Math.cos(k * 1.57) * 0.06, () => b.lathe([[0.05, 0], [0, 0.17]], 3, k % 2 ? 0x6b4f7a : 0x5f8a4a)); b.lathe([[0.105, 0.17], [0.105, 0.24]], 6, P.rope) }) }],
  apple: [0xd9b24a, (b, w, d) => { for (const i of range(7)) b.at((-0.33 + 0.22 * (i % 4) + (i > 3 ? 0.11 : 0)) * w, 0.07 + (i > 3 ? 0.07 : 0), (i > 3 ? -0.14 : 0.2) * d, () => { b.lathe([[0.06, 0, 0.8], [0.125, 0.1], [0.075, 0.2], [0, 0.18]], 5, [0xb9bf52, i % 3 ? 0xe0b444 : 0xd9843c, 0x8a7a3a]) }, i) }],
  lettuce: [0x9cc04a, (b, w, d) => { for (const [x, z] of [[-0.25, 0.08], [0.02, 0.14], [0.28, 0.06], [0.1, -0.24], [-0.18, -0.24]]) b.at(x * w, 0.05, z * d, () => { b.lathe([[0.06, 0], [0.2, 0.18], [0.14, 0.34], [0, 0.24]], 6, [0xcfe08a, 0x9cc04a, 0x7fa83e]) }, x * 9) }],
  chick: [0xe2b860, (b, w, d) => { b.at(0, 0.06, 0, () => b.lathe([[0.36, 0], [0.24, 0.14], [0, 0.2]], 6, [0xe2b860, 0xecc878]), 0.3, [w * 1.15, 1, d]) }],
}
// A crate, open at the top and tipped a little to the street.
function crate(b, x, y, z, w, d, kind) {
  const [tone, draw] = GOODS[kind]
  if (!b.level) return
  b.at(x, y, z, () => {
    if (!b.fine) return b.box(0, 0, 0, w * 0.94, 0.3, d * 0.9, tone, 'ft')
    b.box(0, 0, d / 2 - 0.03, w - 0.04, 0.13, 0.05, b.jit(P.plank, 0.12), 'fblrt'); for (const s of both) b.box(s * (w / 2 - 0.045), 0, 0, 0.05, 0.17, d - 0.06, P.pale, 'lrt'); b.quad([-w / 2 + 0.04, 0.06, d / 2 - 0.04], [w / 2 - 0.04, 0.06, d / 2 - 0.04], [w / 2 - 0.04, 0.06, -d / 2], [-w / 2 + 0.04, 0.06, -d / 2], dim(tone, 0.42)); draw(b, w, d)
  }, 0, 1, 0.24)
}
// Three steps of crates down to the street. Local frame as fishCounter; rows from the street up.
function greens(b, w, rows, { face = GREEN, H = [0.4, 0.78, 1.16], D = 0.52 } = {}) {
  rows.forEach((row, j) => {
    const y = H[j], z = -D * j
    b.box(0, j ? H[j - 1] : F0, z - 0.02, w, y - (j ? H[j - 1] : F0), 0.04, j ? P.pale : face, 'f'); b.quad([-w / 2, y, z], [w / 2, y, z], [w / 2, y, z - D], [-w / 2, y, z - D], P.plank)
    if (b.level) for (const s of both) b.box(s * (w / 2 - 0.02), F0, z - D / 2, 0.04, y - F0, D, P.plank, 'lr')
    const n = row.length, s = w / n
    row.forEach((k, i) => { const x = -w / 2 + s * (i + 0.5); if (b.level) crate(b, x, y + 0.07, z - D / 2, s, D, k); else b.box(x, y, z - 0.25, s * 0.94, 0.3, 0.4, GOODS[k][0], rows[0].length > 3 || rows.length < 3 ? 'ft' : 'f') })
  })
  b.box(0, F0, -D * rows.length, w, H[rows.length - 1] - F0, 0.04, P.wood, b.level ? 'b' : '')
  if (b.fine) { const m = front(0.001), n = Math.round(w / 0.75); for (const i of range(n)) { const u = -w / 2 + (w * (i + 0.5)) / n; fan(b, m, [[u - 0.3, 0.23], [u, 0.15], [u + 0.3, 0.23], [u, 0.31]], 0xcfd98a, 0.008); fan(b, m, [[u - 0.05, 0.23], [u, 0.18], [u + 0.05, 0.23], [u, 0.28]], RED, 0.012) } }
}
// Bunches hung upside down from (x, y, z). kind: herb, bay, thyme, garlic, onion, rue.
function bunch(b, x, y, z, kind, s = 1) {
  if (!b.level) return
  const col = { herb: 0x6f9a3c, bay: 0x4a7a3a, thyme: 0xa9b48c, garlic: 0xf6ead0, onion: 0xb8643a, rue: 0xb5b04e }[kind]
  b.at(x, y, z, () => {
    if (!b.fine) return b.at(0, -0.82, 0, () => b.lathe([[0, 0.12], [0.22, 0], [0.03, 0.82]], 4, col))
    if (kind === 'garlic' || kind === 'onion') { b.box(0, -0.8, 0, 0.035, 0.8, 0.035, P.rope, 'fr'); for (const i of range(7)) b.at((i % 2 ? 1 : -1) * 0.085 * (i < 6 ? 1 : 0), -0.16 - i * 0.11, (i % 3 - 1) * 0.05, () => b.lathe([[0, -0.1], [0.115, -0.01], [0, 0.11]], 5, b.jit(col, 0.06))); return }
    b.box(0, -0.14, 0, 0.03, 0.14, 0.03, P.rope, 'fr')
    b.lathe([[0.05, -0.27], [0.05, -0.17]], 5, P.rope)
    b.both(() => { for (const k of range(10)) { const a = k * 2.4, f = k < 6 ? 0.24 : 0.1, l = -0.74 + 0.05 * (k % 3), w = kind === 'bay' ? 0.095 : 0.065, x = Math.sin(a), z = Math.cos(a), c = b.jit(k % 2 ? dim(col, 0.8) : col, 0.08); b.tri([x * 0.03, -0.17, z * 0.03], [x * f * 0.7 + z * w, l * 0.72, z * f * 0.7 - x * w], [x * f * 0.7 - z * w, l * 0.72, z * f * 0.7 + x * w], c); b.tri([x * f * 0.7 - z * w, l * 0.72, z * f * 0.7 + x * w], [x * f * 0.7 + z * w, l * 0.72, z * f * 0.7 - x * w], [x * f, l, z * f], c) } })
  }, x * 4, s)
}
// A pair of scales with two pans, hung from (x, y, z).
function scales(b, x, y, z, s = 1) {
  if (!b.level) return
  b.at(x, y, z, () => {
    b.box(0, -0.4, 0, 0.035, 0.4, 0.035, C.bronze, b.fine ? 'fblr' : 'f'); b.at(0, -0.42, 0, () => b.box(0, 0, 0, 1.1, 0.055, 0.05, C.gold, b.fine ? 'fblrtd' : 'f'), 0, 1, 0, 0.09)
    for (const t of both) { const Y = -0.42 + t * 0.05; if (b.fine) for (const k of both) b.limb([t * 0.52, Y, 0], [t * 0.52 + k * 0.19, Y - 0.5, 0], 0.012, 0.012, C.bronze, 3, false); b.at(t * 0.52, Y - 0.56, 0, () => { b.lathe([[0, 0], [0.22, 0.07], [0, 0.04]], b.fine ? 8 : 4, [C.bronze, C.gold]); if (b.fine) t > 0 ? b.lathe([[0.08, 0.05], [0.09, 0.13], [0.03, 0.17], [0, 0.17]], 6, P.iron) : ball(b, 0, 0.04, 0, 0.12, 0.18, 0x86a64c, 6) }) }
  }, 0, s)
}
const potted = (b, x, y, z, s = 1, leaf = P.leaf, flower) => b.level && b.at(x, y, z, () => { b.lathe([[0.13, 0], [0.21, 0.27], [0.12, 0.27]], b.fine ? 5 : 4, P.clay); b.lathe([[0.1, 0.22], [0.27, 0.5], [0, 0.8]], b.fine ? 5 : 4, [b.fine ? b.jit(leaf, 0.08) : leaf, flower || leaf]) }, x * 3, s)
const clump = (b, x, y, z, r, tall, c) => b.at(x, y, z, () => b.lathe(b.fine ? [[r * 0.5, -tall * 0.4], [r, 0], [r * 0.6, tall * 0.7], [0, tall * 0.85]] : [[r, 0], [0, tall]], b.fine ? 5 : 4, c), x * 7 + z)
const ROWS = [['cabbage', 'turnip', 'melon', 'beet', 'cabbage'], ['onion', 'leek', 'beans', 'garlic', 'gourd'], ['asparagus', 'apple', 'chick', 'lettuce', 'leek']]

// ------------------------------------------------------------ 2. herbs and greens
function herbShop(b) {
  const LEAF = 0x5d7a34
  shell(b, Y2, { foot: 0x4f6b32, line: OCHRE, up: [win(-3.3, 4.75, 0.8, 1.15, 'open', LEAF), win(-1.1, 4.75, 0.8, 1.15, 'open', LEAF), win(1.1, 4.75, 0.8, 1.15, 'half', LEAF), win(3.3, 4.75, 0.8, 1.15, 'open', LEAF)], gate: 1.4 })
  room(b, A, E, RZ, FZ - 0.32, T, { upper: 0xf0d088, foot: 0x7f8f45 })
  const z = FZ - 0.3
  bright(b, 0.45, () => b.at((A + W) / 2 + 0.02, 0, z, () => greens(b, W - A - 0.1, ROWS)))
  // hung left of the seller's face, the scales to the right
  bright(b, 0.35, () => {
  pole(b, [A, 2.8, 3.8], [E, 2.8, 3.8]); ['herb', 'garlic', 'bay', 'onion', 'rue'].forEach((k, i) => bunch(b, -2.62 + i * 0.44, 2.78, 3.8, k))
  scales(b, 1.2, 2.8, 3.8, 0.8)
  // behind: pots of growing herbs on shelves, sacks of seed
  if (b.level) for (const [j, y] of [1.35, 2.0].entries()) { b.box(-0.6, y, RZ + 0.22, 3.9, 0.07, 0.42, P.pale, 'fbtd'); for (const i of range(3)) potted(b, -2.0 + i * 1.35, y + 0.07, RZ + 0.24, 0.8, [P.leaf, 0x8c9950, P.leafDark][(i + j) % 3], [0, 0xe9c85a, 0xf2ecd8][(i + 2 * j) % 3]) }
  const stood = (x, z, s, c) => b.at(x + 0.23 * s, F0 + 0.46 * s, z, () => sack(b, 0, 0, 0, 0, s, c), 0, 1, 0, pi / 2) // a sack on its end, tied at the neck
  if (b.fine) stood(2.95, RZ + 0.5, 1.2, 0xd9bd88); else if (b.level) b.box(3.0, F0, RZ + 0.5, 0.6, 0.75, 0.8, P.sack, 'flt')
  }, 1.25)
  // a frame of poles over the walk, with a trailing gourd grown across it
  const G0 = -2.15, G1 = 4.2, py = 3.42, R = FZ + 1.12
  if (b.level) { b.box((G0 + G1) / 2, py - 0.05, R - 0.08, G1 - G0, 0.12, 0.12, P.wood, b.fine ? 'fblrtd' : 'ft'); for (const i of range(b.fine ? 5 : 3)) { const x = G0 + 0.1 + ((G1 - G0 - 0.2) * i) / (b.fine ? 4 : 2); b.box(x, py + 0.06, (FZ + R) / 2 + 0.05, 0.1, 0.09, R - FZ + 0.12, P.pale, 'flrd'); if (b.fine && i % 2 === 0) b.limb([x, py - 0.75, FZ], [x, py - 0.03, R - 0.15], 0.055, 0.055, P.wood, 4, false) } }
  b.sway(0.03, () => {
    if (!b.level) return b.box((G0 + G1) / 2, py, (FZ + R) / 2, G1 - G0, 0.3, R - FZ, P.leaf, 'flrt')
    for (const i of range(b.fine ? 14 : 8)) { const t = (i + 0.5) / (b.fine ? 14 : 8), x = G0 + 0.2 + (G1 - G0 - 0.4) * t, r = (b.fine ? 0.5 : 0.62) * (0.8 + 0.4 * fleck(i, 5)); clump(b, x, py + 0.2 + 0.08 * fleck(i, 3), FZ + 0.42 + 0.55 * fleck(i, 8), r, 0.3, b.fine ? b.jit([P.leaf, P.leafDark, 0x8aa04a][i % 3], 0.1) : [P.leaf, P.leafDark][i % 2]) }
    if (b.fine) for (const [x, zz] of [[-1.8, 0.9], [2.2, 0.96], [3.4, 0.92]]) { b.box(x, py - 0.2, FZ + zz, 0.025, 0.3, 0.025, P.leafDark, 'fr'); b.at(x, py - 0.8, FZ + zz, () => b.lathe([[0, 0], [0.16, 0.12], [0.15, 0.24], [0.07, 0.4], [0.05, 0.62]], 6, b.jit(0xc3c65a, 0.08)), x) } else for (const x of [-1.8, 3.0]) b.at(x, py - 0.75, FZ + 0.95, () => b.lathe([[0, 0], [0.16, 0.2], [0, 0.6]], 4, 0xc3c65a))
  })
  if (b.level) b.limb([4.12, 0, FZ + 0.12], [4.05, py + 0.1, FZ + 0.2], 0.06, 0.045, 0x7a5a38, b.fine ? 5 : 3, false)
  if (b.level) { b.at(4.12, 0, FZ + 0.18, () => b.lathe([[0.2, 0], [0.27, 0.4], [0.22, 0.42], [0, 0.36]], b.fine ? 7 : 4, [P.clay, P.clay, P.oak])); for (const [y, r] of [[1.0, 0.2], [1.9, 0.24], [2.7, 0.28]]) clump(b, 4.08, y, FZ + 0.22, r, 0.3, P.leafDark) }
  // window boxes
  for (const u of b.level ? [-3.3, -1.1, 1.1, 3.3] : []) { b.box(u, 4.42, FZ + 0.2, 0.95, 0.2, 0.26, P.clay, 'flrd'); if (b.fine) b.quad([u - 0.47, 4.6, FZ + 0.33], [u + 0.47, 4.6, FZ + 0.33], [u + 0.47, 4.6, FZ + 0.07], [u - 0.47, 4.6, FZ + 0.07], P.oak); for (const i of range(b.fine ? 3 : 2)) clump(b, u - 0.3 + i * (b.fine ? 0.3 : 0.5), 4.62, FZ + 0.2, b.fine ? 0.2 : 0.24, 0.24 + 0.1 * fleck(i, u), b.fine ? b.jit([P.leaf, 0x8c9950, P.leafDark, 0x86a64c][i], 0.08) : P.leaf) }
  // the drying loft: a wide low dormer, open to the street, with the year's herbs in it
  const L = 1.75, dz = FZ - 0.35, base = roofY(Y2, dz - ZC) + 0.1, top = 7.78, rz = ZC + 0.05, ry = roofY(Y2, 0.05) + 0.2, roofAt = (zz) => ry + ((top - ry) * (zz - rz)) / (dz - rz)
  b.lit(1.1, () => plate(b, front(dz - 1.1), -L, L, base, top + 0.1, 0x8a5a38)); for (const s of both) { const m = [[s * L, base - 0.1, dz], [s * L, roofY(Y2, 0) + 0.05, rz], [s * L, ry - 0.05, rz], [s * L, top, dz]]; b.flag(1, () => b.both(() => b.quad(...m, P.plaster))) }
  b.quad([-L, base, dz], [L, base, dz], [L, base, dz - 1.1], [-L, base, dz - 1.1], P.plank)
  slope(b, (u, s, h) => [(L + 0.25) * (2 * u - 1), top + 0.02 + (ry - top) * s + h - 0.03 * (1 - s), dz + 0.32 - (dz + 0.32 - rz) * s], 2 * L + 0.5, 3.4, TILES)
  if (b.level) { for (const x of [-L, 0, L]) b.box(x, base - 0.06, dz + 0.02, 0.14, top - base + 0.08, 0.14, P.wood, 'flr'); b.box(0, base - 0.14, dz + 0.05, 2 * L + 0.2, 0.13, 0.2, P.wood, 'flrt'); b.box(0, top - 0.08, dz + 0.04, 2 * L + 0.3, 0.14, 0.18, P.wood, 'flrd'); b.both(() => { for (const s of both) b.quad([s * (L + 0.24), top - 0.06, dz + 0.31], [s * (L + 0.24), top + 0.06, dz + 0.31], [s * (L + 0.24), ry + 0.03, rz], [s * (L + 0.24), ry - 0.12, rz], P.wood) }); for (const i of range(4)) bunch(b, b.fine ? -1.3 + i * 0.87 : -1.3 + i * 0.87, top - 0.08, dz - 0.18, ['thyme', 'rue', 'herb', 'thyme'][i], b.fine ? 0.78 : 0.85) }
  if (b.fine) b.limb([L * -1, top - 0.1, dz - 0.18], [L, top - 0.1, dz - 0.18], 0.03, 0.03, P.pale, 4, false)
  if (b.level) plate(b, front(FZ), -4.36, -3.02, 2.98, 3.4, 0xf6ead0, 0.02)
  wallLamp(b, -3.05, 2.3, FZ); lamp(b, 0.2, 2.45, 2.3, 4.6, 1); lamp(b, -0.9, 2.2, FZ + 0.6, 2.8, 0); lamp(b, 2.6, 2.2, 3.2, 2, 0); lamp(b, 0, 7.4, dz - 0.4, 1.4, 0, 0)
}

// ------------------------------------------------------------ 3. the bookseller
// A closed scroll lying along x, with its knobs and, sometimes, a red tag.
const scroll = (b, x, y, z, l, r, c = PAPER, ry = 0, tag) => { if (!b.fine) return b.level && b.box(x, y - r, z, l, r * 2, r * 2, c, 'ft', ry); b.at(x, y, z, () => { b.at(-l / 2, 0, 0, () => b.lathe([[0, 0.012], [r, 0], [r, l], [0, l - 0.012]], 6, [0xe6cf98, c, 0xe6cf98]), 0, 1, 0, -pi / 2); for (const s of both) b.box(s * (l / 2 + 0.025), -0.02, 0, 0.05, 0.04, 0.04, RED, 'fblrt'); if (tag) b.both(() => b.quad([l / 2, -0.02, 0.02], [l / 2 + 0.12, -0.1, 0.03], [l / 2 + 0.1, -0.15, 0.05], [l / 2 - 0.01, -0.06, 0.03], RED)) }, ry) }
// The round case books travelled in, its lid off.
function case_(b, x, y, z, s = 1, c = 0x7d4a2c) {
  if (!b.level) return
  b.at(x, y, z, () => { const n = b.fine ? 8 : 5; b.lathe([[0.25, 0, 0.75], [0.25, 0.46]], n, c); b.lathe([[0.25, 0.46], [0, 0.4]], n, dim(c, 0.4)); if (!b.fine) return b.box(0, 0.4, 0, 0.32, 0.22, 0.32, PAPER, 'fblrt'); for (const h of [0.05, 0.36]) b.lathe([[0.265, h], [0.265, h + 0.06]], n, C.bronze); for (const i of range(7)) { const a = i * 1.05, r = i < 6 ? 0.155 : 0; b.at(Math.sin(a) * r, 0.36, Math.cos(a) * r, () => { b.lathe([[0.068, 0], [0.068, 0.24 + 0.05 * (i % 3)], [0, 0.23 + 0.05 * (i % 3)]], 5, [PAPER, i % 2 ? 0xb5402c : 0xe6cf98]) }) } }, x * 2, s)
}
// Pigeonholes full of scrolls against a wall map: `n` along, `m` up.
function pigeonholes(b, map, a, c, v0, v1, n, m) {
  plate(b, map, a, c, v0, v1, 0x4a2a1e, 0.02)
  if (!b.level) { for (const j of range(3)) plate(b, map, a + 0.12, c - 0.12, v0 + ((v1 - v0) * (j + 0.3)) / 3, v0 + ((v1 - v0) * (j + 0.72)) / 3, PAPER, 0.04); return }
  if (!b.fine) n = Math.round(n / 2)
  const w = (c - a) / n, h = (v1 - v0) / m, H = 0.34
  for (const i of range(n + 1)) b.fine ? bar(b, map, a + w * i, v0, a + w * i, v1, 0.055, H, P.pale, 0) : plate(b, map, a + w * i - 0.03, a + w * i + 0.03, v0, v1, P.pale, H)
  for (const j of range(m + 1)) bar(b, map, a - 0.03, v0 + h * j, c + 0.03, v0 + h * j, 0.055, H + 0.005, P.plank, 0)
  for (const i of range(n)) for (const j of range(m)) {
    const u = a + w * i, v = v0 + h * j + 0.03
    if (!b.fine) { plate(b, map, u + 0.08, u + w - 0.08, v, v + h * 0.62, (i + j) % 4 ? PAPER : 0xe0b878, H - 0.06); continue }
    const k = fleck(i * 3 + 1, j) < 0.12 ? 1 : 3, r = 0.085
    for (const q of range(k)) { const p = [u + w * 0.5 + (k > 1 ? [-r, r, 0][q] : 0.03), v + r + (q === 2 ? r * 1.7 : 0)], t = b.jit(fleck(i, j * 5 + q) < 0.24 ? 0xd9a860 : PAPER, 0.06), z = H - 0.1 + 0.07 * fleck(i + q, j), o = range(6).map((s) => [p[0] + Math.sin(-s * tau / 6) * r, p[1] + Math.cos(s * tau / 6) * r]); for (const s of [1, 2, 3, 4]) b.tri(map(...o[0], z), map(...o[s], z), map(...o[s + 1], z), t, 0.9, 0.9, 0.9); plate(b, map, p[0] - 0.022, p[0] + 0.022, p[1] - 0.022, p[1] + 0.022, fleck(i + 9, j + q) < 0.5 ? RED : INK, z + 0.012) }
    if (fleck(i, j + 3) < 0.4) b.quad(map(u + w * 0.5 - 0.03, v - 0.06, H + 0.02), map(u + w * 0.5 + 0.05, v - 0.06, H + 0.02), map(u + w * 0.5 + 0.05, v + 0.1, H + 0.015), map(u + w * 0.5 - 0.03, v + 0.1, H + 0.015), RED) // a title on its strip
  }
}
// A sheet of writing on a wall map: columns of short lines.
function written(b, map, a, c, v0, v1, cols, rows, h = 0.01) { plate(b, map, a, c, v0, v1, PAPER, h); if (!b.fine) return; const w = (c - a) / cols, d = (v1 - v0) / (rows + 1); for (const i of range(cols)) for (const j of range(rows)) plate(b, map, a + w * i + w * 0.14, a + w * (i + 1) - w * (0.14 + 0.25 * fleck(i, j)), v0 + d * (j + 0.7), v0 + d * (j + 1), j === rows - 1 ? RED : 0x5a4030, h + 0.004) }
// A copyist at his desk, seen from the chest up; facing +z.
function copyist(b, x, y, z, c, hair, ry = 0) {
  b.at(x, y, z, () => {
    if (!b.fine) { b.box(0, 0, 0, 0.62, 0.85, 0.42, c, 'flr'); b.box(0, 0.85, 0, 0.5, 0.36, 0.46, SKIN, 'flr'); return b.box(0, 1.2, 0, 0.58, 0.28, 0.54, hair, 'flrt') }
    b.at(0, 0, 0, () => b.lathe([[0.35, 0], [0.37, 0.66], [0.17, 0.86]], 7, c), 0, [1, 1, 0.74])
    b.lathe([[0.15, 0.8, 0.7], [0.27, 0.94], [0.28, 1.22], [0.2, 1.32]], 7, SKIN, 0, tau, pi / 7); b.lathe([[0.3, 1.12, 0.75], [0.36, 1.28, 1.1], [0.27, 1.46], [0, 1.54]], 7, hair, 0, tau, 0.45); b.box(0, 0.92, -0.2, 0.46, 0.34, 0.16, hair, 'blr')
    for (const t of both) { b.box(t * 0.1, 1.04, 0.262, 0.06, 0.07, 0.02, INK, 'f'); b.limb([t * 0.32, 0.72, 0], [t * 0.2, 0.42, 0.42], 0.11, 0.075, t > 0 ? SKIN : c, 5) } b.box(0, 0.95, 0.27, 0.07, 0.1, 0.07, dim(SKIN, 0.9), 'flrt')
    b.limb([0.2, 0.42, 0.46], [0.34, 0.78, 0.4], 0.016, 0.022, 0xe6cf98, 4, false) // his reed pen
  }, ry)
}
function bookShop(b) {
  const O0 = -2.25, O1 = 3.95, V0 = 4.72, V1 = 6.72 // the open upper room
  shell(b, Y3, { foot: PLUM, line: OCHRE, stairs: null, topFrom: Y3, gate: -1.2 })
  wall(b, front(FZ), -X, O0, Y1, Y3); wall(b, front(FZ), O1, X, Y1, Y3); wall(b, front(FZ), O0, O1, Y1, V0); wall(b, front(FZ), O0, O1, V1, Y3)
  room(b, A, E, RZ, FZ - 0.32, T, { upper: 0xd9a868, foot: 0x8a3a42 })
  const z = FZ - 0.2
  // a wall of pigeonholes
  bright(b, 0.4, () => { b.box(-0.55, F0, RZ + 0.36, 4.7, 2.72, 0.06, P.oak, b.level ? 'lrt' : ''); pigeonholes(b, front(RZ + 0.4), -2.88, 1.78, 0.3, 2.72, 13, 7); if (b.level) for (const s of [-2.9, 1.8]) b.box(s, F0, RZ + 0.42, 0.08, 2.7, 0.7, P.wood, 'flr') }, 1.25)
  bright(b, 0.4, () => {
  // the table: cases of scrolls, a book lying open, piles
  const w = W - A - 0.1, cx = (A + W) / 2 + 0.02, H = 0.98
  b.box(cx, F0, z - 0.4, w - 0.1, H - F0 - 0.1, 0.72, PLUM, b.level ? 'fblr' : 'f'); b.box(cx, H - 0.1, z - 0.4, w, 0.1, 0.86, 0xb98248, b.level ? 'fblrtd' : 'ft')
  if (b.level) { const m = front(z - 0.04), n = 4, s = (w - 0.1) / n; for (const i of range(n)) { const u = cx - (w - 0.1) / 2 + s * (i + 0.5); plate(b, m, u - s / 2 + 0.07, u + s / 2 - 0.07, 0.18, 0.8, OCHRE, 0.008); plate(b, m, u - s / 2 + 0.11, u + s / 2 - 0.11, 0.22, 0.76, i % 2 ? 0x2f5f6c : 0x8a3040, 0.012); if (b.fine) mask(b, m, u, 0.49, 0.22, i) } }
  if (b.level) {
    case_(b, -2.5, H, z - 0.42, 0.95); case_(b, 1.28, H, z - 0.42, 0.95, 0x9a5a34)
    const m = (u, v, h) => [u, H + h + 0.02, z - 0.72 + -v], open = [-1.55, -0.35] // an open roll, tipped to the reader
    b.at(0, H + 0.03, z - 0.08, () => { written(b, (u, v, h) => [u, h + 0.02, -v], open[0], open[1], 0.0, 0.56, 4, 7); for (const u of open) b.at(u, 0.05, 0.02, () => b.lathe([[0, 0], [0.06, 0], [0.06, 0.62], [0, 0.62]], b.fine ? 6 : 3, 0xe6cf98), 0, 1, -pi / 2) }, 0, 1, 0.12)
    for (const [x, y, zz, t] of [[0.25, 0.075, 0.2, 0], [0.25, 0.075, 0.36, 1], [0.25, 0.075, 0.52, 0], [0.25, 0.205, 0.28, 1], [0.25, 0.205, 0.44, 0], [0.25, 0.335, 0.36, 1]]) scroll(b, x, H + y, z - zz, 0.72, 0.075, t ? PAPER : 0xecd49c, 0, t)
    if (b.fine) { b.at(-0.24 + 0.02, H, z - 0.62, () => b.lathe([[0.07, 0], [0.08, 0.1], [0.04, 0.12], [0, 0.1]], 6, [C.bronze, C.bronze, INK])); b.limb([-0.22, H + 0.06, z - 0.62], [-0.08, H + 0.4, z - 0.66], 0.014, 0.018, 0xe6cf98, 4, false) }
  }
  }, 1.2)
  // the stairs a man once saved his life on
  const s0 = [3.05, F0, 2.75], n = b.fine ? 10 : 5, sw = 0.85, top = T
  if (b.level) { for (const i of range(n)) { const t = (i + 1) / (n + 0.6); b.box(s0[0], F0 + (top - F0) * t - 0.07, s0[2] - 1.55 * t, sw, 0.07, 0.3, P.pale, 'frlt') } for (const s of both) bar(b, right(s0[0] + s * sw / 2), -s0[2] - 0.05, F0, -s0[2] + 1.55, top - 0.05, 0.2, 0.03, P.wood, -0.03); b.quad([s0[0] - sw / 2, T - 0.01, RZ + 0.02], [s0[0] + sw / 2, T - 0.01, RZ + 0.02], [s0[0] + sw / 2, T - 0.01, RZ + 1.1], [s0[0] - sw / 2, T - 0.01, RZ + 1.1], 0x2f1a14) }
  // written doorposts, both sides
  for (const [a, c] of [[-4.12, -3.04], [3.68, 4.42]]) { plate(b, front(FZ), a, c, 1.12, 2.86, 0xf6ead0, 0.05); if (b.level) for (const v of [1.12, 2.86]) bar(b, front(FZ), a - 0.03, v, c + 0.03, v, 0.07, 0.07, RED) }
  // upstairs: an open room where the copies are made
  room(b, O0, O1, FZ - 2.1, FZ - 0.05, V1, { upper: 0xe0b878, foot: 0x9a4a42, y0: Y1 + 0.1, glow: 0.6 })
  if (b.level) { b.box((O0 + O1) / 2, V0 - 0.02, FZ - 0.02, O1 - O0 + 0.2, 0.12, 0.3, P.wood, 'fbt'); b.box((O0 + O1) / 2, V1 - 0.06, FZ - 0.04, O1 - O0 + 0.3, 0.22, 0.3, P.wood, 'fbd') } else b.box((O0 + O1) / 2, V0, FZ, O1 - O0, 0.1, 0.1, P.wood, 'f')
  for (const x of [O0 + 0.08, (O0 * 2 + O1) / 3, (O0 + O1 * 2) / 3, O1 - 0.08]) b.box(x, V0 + 0.1, FZ - 0.04, 0.2, V1 - V0 - 0.14, 0.2, 0xf0e2c4, b.fine ? 'fblr' : b.level ? 'flr' : 'f')
  if (b.level) for (const [x, c, hr] of [[-1.15, 0x4f7f86, 0x7a4a2a], [0.88, 0xc98a34, 0x2c1c18], [2.95, 0x8f9c4a, 0x9a948a]]) { copyist(b, x, 4.34, FZ - 1.0, c, hr); b.at(x, V0 + 0.04, FZ - 0.5, () => { b.box(0, 0, 0, 1.3, 0.06, 0.5, 0xb98248, 'fblrt'); if (b.fine) b.quad([-0.35, 0.065, 0.2], [0.3, 0.065, 0.2], [0.3, 0.065, -0.2], [-0.35, 0.065, -0.2], PAPER) }, 0, 1, 0.25) }
  // finished sheets drying on a line behind them
  if (b.level) { const zz = FZ - 1.75; if (b.fine) b.limb([O0, 6.5, zz], [O1, 6.5, zz], 0.018, 0.018, P.rope, 3, false); for (const i of range(b.fine ? 6 : 3)) { const u = O0 + 0.5 + i * (b.fine ? 1.04 : 2.3); written(b, front(zz + 0.03), u - 0.33, u + 0.33, 5.85, 6.48, 2, 5) } }
  // the sign: a roll as tall as a storey
  const sx = -3.38, sw2 = 1.55, y0 = 4.3, y1 = 6.95, zs = FZ + 0.12
  written(b, front(zs), sx - sw2 / 2, sx + sw2 / 2, y0, y1, 1, 0); b.both(() => b.quad([sx - sw2 / 2, y0, zs], [sx - sw2 / 2, y0, zs - 0.03], [sx - sw2 / 2, y1, zs - 0.03], [sx - sw2 / 2, y1, zs], 0xd9bf86))
  for (const y of [y0, y1]) { b.at(sx - sw2 / 2 - 0.08, y, zs - 0.02, () => { b.lathe([[0, 0], [0.13, 0], [0.13, sw2 + 0.16], [0, sw2 + 0.16]], b.fine ? 8 : b.level ? 4 : 3, 0xe6cf98); if (b.level) for (const q of [-0.16, sw2 + 0.16]) b.at(0, q, 0, () => b.lathe([[0, 0], [0.08, 0], [0.08, 0.16], [0, 0.16]], b.fine ? 6 : 3, RED)) }, 0, 1, 0, -pi / 2) }
  if (b.fine) for (const s of both) b.limb([sx + s * 0.5, y1, zs], [sx + s * 0.5, y1 + 0.22, FZ + 0.02], 0.02, 0.02, P.iron, 3, false)
  wallLamp(b, 3.78, 3.05, FZ); lamp(b, -0.4, 2.45, 2.5, 4.4, 1); lamp(b, 2.7, 2.2, 3.3, 2.2, 0); lamp(b, 1.0, 6.1, FZ - 1.5, 1.8, 0.7, 0); lamp(b, -0.8, 1.9, FZ + 0.5, 2.2, 0)
}
// A theatre mask, for the table's panels: comic and tragic in turn.
function mask(b, map, u, v, r, i) {
  const q = (pts, c, h) => fan(b, map, pts.map(([x, y]) => [u + x * r, v + y * r]), c, h), glad = i % 2 ? 1 : -1
  q([[-0.62, 0.75], [-0.85, 0.1], [-0.5, -0.75], [0.5, -0.75], [0.85, 0.1], [0.62, 0.75], [0, 1.0]], i % 2 ? 0xf3dcb0 : 0xe8b48a, 0.016); for (const s of both) q([[s * 0.35 - 0.16, 0.18], [s * 0.35 + 0.16, 0.18], [s * 0.35, 0.36]], INK, 0.02); q(glad > 0 ? [[-0.42, -0.1], [-0.2, -0.48], [0.2, -0.48], [0.42, -0.1], [0, -0.26]] : [[-0.4, -0.55], [0, -0.42], [0.4, -0.55], [0.2, -0.14], [-0.2, -0.14]], INK, 0.02)
}

// ------------------------------------------------------------ 4. the corner shop: fish on one street, greens on the other
const CORNER = { side: 6, open: -2.4, shut: 3.45, counter: -0.5 } // the opening on each street, and where its counter begins: the way in is before it
function corner(b) {
  const S = CORNER.side, O0 = CORNER.open, O1 = CORNER.shut, K = CORNER.counter, top = Y2 + HALF * RISE, FOOT = 0x2f5f6c, HUE = SEA, H2 = [win(-4.8, 4.75, 0.8, 1.1, 'open', HUE), win(-2.2, 4.75, 0.8, 1.1, 'half', HUE), win(0.4, 4.75, 0.8, 1.1, 'open', HUE), win(2.45, 4.75, 0.8, 1.1, 'open', HUE)]
  // both street fronts are drawn on the front and turned: the second is seen from its own street, so its left is towards the corner
  const f = front(FZ), r = right(FZ), D = [-S, S]
  wall(b, f, -S, O0, 0, Y1, [door(-4.6, 1.05, 0.12, 2.35)], { dado: FOOT, line: FOAM }); wall(b, f, O1, FZ, 0, T, [], {}); wall(b, f, O0, FZ, T, Y1); wall(b, f, -S, FZ, Y1, Y2, H2, { keep: 1 })
  wall(b, r, -O0, S, 0, Y1, [door(4.6, 1.05, 0.12, 2.35)], { dado: 0x4f6b32, line: OCHRE }); wall(b, r, -FZ, -O1, 0, T, [], {}); wall(b, r, -FZ, -O0, T, Y1); wall(b, r, -FZ, S, Y1, Y2, [win(-2.45, 4.75, 0.8, 1.1, 'open', GREEN), win(-0.2, 4.75, 0.8, 1.1, 'shut', GREEN), win(1.9, 4.75, 0.8, 1.1, 'open', GREEN), win(4.6, 4.75, 0.8, 1.1, 'half', GREEN)], { keep: 1 })
  if (b.level) { bar(b, f, -S, Y1, FZ, Y1, 0.2, 0.07, P.wood); bar(b, r, -FZ, Y1, S, Y1, 0.2, 0.07, P.wood) }
  for (const [m, a, c] of [[left(-S), BZ, FZ], [back(-S), -FZ, -BZ]]) { wall(b, m, a, c, 0, Y2); patch(b, m, (a + c) / 2 + 1, 5.4, 1.8, 1.2); patch(b, m, (a + c) / 2 - 1.7, 3.5, 1.6, 1.1, 'mend') }
  b.flag(1, () => { b.tri([-S, Y2, BZ], [-S, Y2, FZ], [-S, top, ZC], P.plaster); b.tri([FZ, Y2, -S], [BZ, Y2, -S], [ZC, top, -S], P.plaster) })
  // the corner pier of tufa and what it carries
  for (const i of range([1, 3, 6][b.level])) { const n = [1, 3, 6][b.level], h = T / n, a = b.fine ? (i % 2 ? 0.85 : 0.62) : 0.8, d = b.fine ? (i % 2 ? 0.62 : 0.85) : 0.8; b.box(FZ + 0.05 - a / 2, i * h, FZ + 0.05 - d / 2, a, h - (b.fine ? 0.04 : 0), d, b.fine ? b.jit([P.tufa, 0xc4a67c][i % 2], 0.06) : P.tufa, 'fr') }
  plate(b, left(O1), O1, FZ, 0, T, dim(P.tufa, 0.85)); plate(b, back(O1), -FZ, -O1, 0, T, dim(P.tufa, 0.75)); plate(b, right(O0), -FZ, -FZ + 0.32, 0, T, dim(P.tufa, 0.85)); plate(b, front(O0), FZ - 0.32, FZ, 0, T, dim(P.tufa, 0.85))
  beam(b, O0 - 0.2, FZ + 0.06, T - 0.02, FZ, 0.28); threshold(b, O0, O1, FZ, false); b.at(0, 0, 0, () => { beam(b, -FZ - 0.05, -O0 + 0.2, T - 0.021, FZ, 0.28); threshold(b, -O1, -O0, FZ) }, pi / 2)
  room(b, O0, FZ - 0.32, O0, FZ - 0.32, T, { upper: 0xe9d3a0, foot: 0x5a8a86, floor: 0xc9b48e, sides: 'l' })
  const z = FZ - 0.22, w = O1 - K - 0.12, m = (K + O1) / 2 - 0.02
  bright(b, 0.45, () => b.at(m, 0, z, () => fishCounter(b, w, { baskets: ['crabs', 'mussels', 'oysters', 'urchins'], plan: [[0.07, SILVER, 1], [0.21, SILVER, 1], [0.35, MULLET, 0.8], [0.47, MULLET, 0.8], [0.63, BREAM, 0.95, 1.35], [0.84, TUNNY, 1.2, 1.15]] })))
  // on the side street the counter runs from behind the pier; its way in is at the far end
  bright(b, 0.45, () => b.at(0, 0, 0, () => b.at(-(2.24 + K) / 2, 0, z - 0.08, () => greens(b, 2.24 - K, [['cabbage', 'turnip', 'cabbage'], ['leek', 'onion', 'lettuce'], ['asparagus', 'apple', 'garlic']])), pi / 2))
  bright(b, 0.35, () => {
  pole(b, [O0, 2.8, 3.72], [FZ - 0.3, 2.8, 3.72]); octopus(b, 0.0, 2.78, 3.72, 0.95); hungFish(b, 0.66, 2.76, 3.72, 1.0, SILVER, 0.2); hungFish(b, 2.85, 2.76, 3.72, 1.1, TUNNY, -0.3, 1.1); steelyard(b, 1.6, 2.8, 3.72)
  if (b.level) { b.limb([3.78, 2.82, O0], [3.78, 2.82, FZ - 0.3], 0.045, 0.045, P.wood, b.fine ? 5 : 3, false); ['garlic', 'herb', 'onion', 'bay'].forEach((k, i) => bunch(b, 3.78, 2.8, [2.75, 2.3, -0.1, -0.5][i], k)) }
  if (b.level) for (const y of [1.45, 2.1]) { b.box(0.6, y, O0 + 0.2, 4.2, 0.07, 0.4, P.pale, 'fbtd'); b.box(O0 + 0.2, y, 0.8, 0.4, 0.07, 3.6, P.pale, 'rbtd'); for (const i of range(b.fine ? 4 : 3)) { jar(b, -1.0 + i * (b.fine ? 1.05 : 1.6), y + 0.07, O0 + 0.2, 0.68, [P.clayPale, P.clay][i % 2]); if (i < 2) jar(b, O0 + 0.2, y + 0.07, -0.4 + i * (b.fine ? 1.4 : 1.6), 0.66, [P.clay, 0xe6c39a][i % 2]) } }
  }, 1.25)
  // the court behind, walls and doors
  const il = S + BZ, mid = (BZ - S) / 2
  wall(b, (u, v, h) => [mid - u, v, BZ - h], -il / 2, il / 2, 0, Y2, [door(0.3, 1.05, 0.1, 2.2), win(0.2, 4.7, 0.7, 1, 'open', RAW)], { foot: 0.76 }); wall(b, (u, v, h) => [BZ - h, v, mid + u], -il / 2, il / 2, 0, Y2, [win(-0.2, 4.7, 0.7, 1, 'shut', RAW)], { foot: 0.76 })
  for (const [x, zz, a, d, k] of [[-S + 0.12, mid, 0.24, il, 'lr'], [mid + 0.12, -S + 0.12, il - 0.24, 0.24, 'fb']]) { b.flag(1, () => b.box(x, 0, zz, a, 2.1, d, P.plaster, k)); b.box(x, 2.1, zz, a, 0.1, d, TILE, k + 't') }
  // the roof: an L with a hip over the corner and a valley over the court
  const y = (s) => roofY(Y2, RUN * (1 - s)) + 0.08, L = ZC + RUN + S, M = ZC + S
  const outer = (u, s, h) => [Math.min(-S + L * u, ZC + RUN * (1 - s)), y(s) + h, ZC + RUN * (1 - s)], inner = (u, s, h) => [Math.min(ZC - M * u, ZC - RUN * (1 - s)), y(s) + h, ZC - RUN * (1 - s)], turn = (g) => (u, s, h) => { const p = g(1 - u, s, h); return [p[2], p[1], p[0]] }
  const wide = { pitch: 1.2, row: 1.8 } // a third fewer tiles than next door: this roof is the largest
  for (const g of [outer, turn(outer)]) slope(b, g, L, LONG, wide); for (const g of [inner, turn(inner)]) slope(b, g, M, LONG, wide)
  if (b.level) { ridge(b, [-S, y(1) - 0.02, ZC], [ZC, y(1) - 0.02, ZC]); ridge(b, [ZC, y(1) - 0.02, -S], [ZC, y(1) - 0.02, ZC]) }
  if (b.level) b.flag(2, () => { const n = b.fine ? 4 : 1, p = (t) => [ZC + RUN * t, y(1 - t) + 0.06, ZC + RUN * t]; for (const i of range(n)) b.limb(p(i / n), p((i + 1) / n), ...(b.fine ? [0.17, 0.2] : [0.1, 0.1]), b.jit(0xf08a52, 0.07), b.fine ? 5 : 3, false) })
  for (const t of both) for (const i of [0, 1]) { const q = (a, h) => (i ? [a, h, -S + 0.01] : [-S + 0.01, h, a]); b.both(() => b.quad(q(ZC + t * RUN, y(0) - 0.17), q(ZC, y(1) - 0.17), q(ZC, y(1)), q(ZC + t * RUN, y(0)), P.wood)) }
  // cloths over both fronts
  cloth(b, (O0 + O1) / 2 + 0.1, 6.2); b.at(0, 0, 0, () => cloth(b, -(O0 + O1) / 2 - 0.1, 6.2), pi / 2)
  cat(b, 1.25, FZ + 0.6, 2.6, 0x5a4a44)
  // the sign on the corner: a carved fish on an iron bracket, over the pier
  if (b.level) b.at(FZ, 5.0, FZ, () => {
    b.box(0, 0.78, 0.35, 0.09, 0.09, 1.0, P.iron, 'flrtd'); b.box(0, 0.72, 0.72, 1.3, 0.07, 0.07, P.iron, b.fine ? 'fblrtd' : 'f'); if (b.fine) for (const s of both) b.box(s * 0.5, 0.2, 0.72, 0.035, 0.54, 0.035, P.iron, 'fblr')
    for (const k of both) { const m = (u, v, h) => [u * k, v, 0.72 + k * (0.05 + h)], q = (pts, c, h) => fan(b, m, (k > 0 ? pts : pts), c, h); q([[-0.62, 0], [-0.2, -0.3], [0.4, -0.27], [0.85, 0.02], [0.4, 0.29], [-0.2, 0.28]], C.gold, 0); q([[-0.5, 0], [-0.98, 0.32], [-0.84, 0], [-0.98, -0.32]].reverse(), C.gold, 0.004); if (b.fine) { q([[0.45, 0.06], [0.53, -0.02], [0.61, 0.06], [0.53, 0.14]], INK, 0.008); q([[0.22, -0.2], [0.3, 0], [0.22, 0.22], [0.14, 0]], P.copper, 0.008) } }
  }, pi / 4)
  patch(b, f, -3.4, 5.4, 1.1, 0.7, 'mend'); patch(b, r, 3.3, 5.6, 1.1, 0.8)
  wallLamp(b, -2.75, 2.35, FZ); lamp(b, 1.2, 2.5, 2.0, 5, 1); lamp(b, 1.6, 2.0, FZ + 0.5, 2.4, 0); lamp(b, FZ + 0.5, 2.0, 0.8, 2.4, 0); lamp(b, FZ + 0.7, 2.5, -2.8, 2, 0, 0)
}

// A striped cloth on a front, from a rail under the first floor to a pole held out on struts.
function cloth(b, x, w, y0 = 3.86, y1 = 3.34, reach = 1.1) {
  const n = b.level ? 7 : 3
  b.sway(0.04, () => { for (const i of range(n)) { const a = x - w / 2 + (w * i) / n, c = a + w / n, k = b.fine ? 2 : 1, f = (u, t) => [u, y0 + (y1 - y0) * t - 0.08 * Math.sin(t * pi), FZ + 0.03 + reach * t], q = () => b.both(() => { for (const j of range(k)) b.quad(f(a, (j + 1) / k), f(c, (j + 1) / k), f(c, j / k), f(a, j / k), i % 2 ? P.linen : 0xffffff); if (b.fine) b.quad([a, y1 - 0.28, FZ + 0.03 + reach], [c, y1 - 0.28, FZ + 0.03 + reach], f(c, 1), f(a, 1), i % 2 ? P.linen : 0xffffff) }); i % 2 ? q() : b.flag(3, q) } })
  if (b.fine) { b.limb([x - w / 2, y1 + 0.02, FZ + reach], [x + w / 2, y1 + 0.02, FZ + reach], 0.04, 0.04, P.wood, 4, false); for (const s of both) b.limb([x + s * (w / 2 - 0.05), y1 - 0.7, FZ], [x + s * (w / 2 - 0.05), y1, FZ + reach], 0.04, 0.04, P.wood, 4, false) }
}

// ------------------------------------------------------------ 5. stalls for squares and landings
function trestles(b, w, y, d) { for (const x of [-w / 2 + 0.35, w / 2 - 0.35]) for (const s of both) b.limb([x, 0, s * d * 0.44], [x, y, s * d * 0.1], 0.05, 0.05, P.wood, b.level ? 4 : 3, false) }
// A cloth on four poles, higher at the back.
function shade(b, w, z0, z1, y0, y1) {
  for (const x of both) for (const [z, y] of [[z0, y0], [z1, y1]]) b.limb([x * w / 2, 0, z], [x * w / 2, y + 0.06, z], 0.05, 0.045, P.pale, b.fine ? 4 : 3, false)
  const n = b.level ? 5 : 1
  b.sway(0.04, () => { for (const i of range(n)) { const a = -w / 2 - 0.12 + ((w + 0.24) * i) / n, c = a + (w + 0.24) / n, q = () => b.both(() => { const k = b.fine ? 2 : 1, f = (x, t) => [x, y0 + (y1 - y0) * t - 0.12 * Math.sin(t * pi), z0 - 0.1 + (z1 - z0 + 0.25) * t]; for (const j of range(k)) b.quad(f(a, (j + 1) / k), f(c, (j + 1) / k), f(c, j / k), f(a, j / k), i % 2 ? P.linen : 0xffffff); if (b.fine) b.quad([a, y1 - 0.26, z1 + 0.15], [c, y1 - 0.26, z1 + 0.15], f(c, 1), f(a, 1), i % 2 ? P.linen : 0xffffff) }); i % 2 ? q() : b.flag(3, q) } })
}
function stallFish(b) {
  const w = 2.7
  trestles(b, w, 0.92, 1.2); shade(b, 2.9, -0.85, 0.75, 3.0, 2.62)
  b.at(0, 0.88, 0.62, () => {
    b.box(0, 0, -0.6, w, 0.08, 1.24, P.plank, b.level ? 'fblrtd' : 'ft'); b.box(0, 0.08, -0.6, w - 0.12, 0.03, 1.12, P.leafDark, b.level ? 'flrt' : 't')
    if (!b.level) return [-0.8, 0.1, 0.9].forEach((x, i) => b.box(x, 0.1, -0.6, 0.6, 0.1, 0.9, [SILVER, MULLET, TUNNY][i][0], 'ft'))
    ;[[-1.05, SILVER, 0.95], [-0.68, SILVER, 0.9], [-0.33, MULLET, 0.75], [-0.02, MULLET, 0.75], [0.38, BREAM, 0.85, 1.35], [0.92, TUNNY, 1.05, 1.15]].forEach(([x, c, l, fat], i) => fish(b, x, 0.11, -0.58, l, c, -pi / 2 - 0.15 + 0.1 * (i % 2), fat))
  }, 0, 1, 0.2)
  if (b.level) { basket(b, -0.72, 0, 1.02, 0.95, () => SHELLS.mussels[1](b), SHELLS.mussels[0]); basket(b, 0.75, 0, 1.0, 0.95, () => SHELLS.crabs[1](b), SHELLS.crabs[0]) }
  if (b.fine) jar(b, 1.2, 0, -0.55, 1.1, P.clay)
}
function stallGreens(b) {
  const w = 2.7
  shade(b, 2.9, -1.0, 0.72, 3.0, 2.62)
  b.at(0, 0, 0.62, () => greens(b, w, [['cabbage', 'onion', 'turnip'], ['leek', 'lettuce', 'beet']], { H: [0.52, 0.94], D: 0.58 }))
  if (b.level) { pole(b, [-1.45, 2.68, 0.5], [1.45, 2.68, 0.5], 0.03); ['garlic', 'herb', 'thyme'].forEach((k, i) => bunch(b, -1.0 + i, 2.66, 0.5, k, 0.8)) }
}
// A hand cart let down on its legs, heaped with cabbages and gourds.
function cartOf(b) {
  const R = 0.52, n = b.fine ? 10 : b.level ? 6 : 4
  b.box(0, 0.78, 0, 2.1, 0.1, 1.15, P.plank, b.level ? 'fblrtd' : 'ft'); for (const s of both) { b.box(0, 0.88, s * 0.55, 2.1, 0.24, 0.06, RED, b.level ? 'fbt' : 'f'); b.box(s * 1.02, 0.88, 0, 0.06, 0.24, 1.1, RED, 'lrt') }
  for (const s of both) b.at(-0.3, R, s * 0.72, () => { // a wheel, its face to the side
    const q = (a, r, h) => [Math.sin(a) * r, Math.cos(a) * r, h * s]
    if (!b.level) { const v = (i) => q((i + 0.5) * pi / 4, R / Math.cos(pi / 8), 0); return b.both(() => { for (const i of [0, 2, 4]) b.quad(v(0), v(i + 1), v(i + 2), v(i + 3), P.wood) }) }
    b.both(() => { for (const i of range(n)) { const a = (i * tau) / n, c = ((i + 1) * tau) / n; b.quad(q(a, R, 0.04), q(c, R, 0.04), q(c, R - 0.11, 0.04), q(a, R - 0.11, 0.04), P.wood); if (b.fine) b.quad(q(a, R, 0.04), q(c, R, 0.04), q(c, R, -0.05), q(a, R, -0.05), P.iron) } for (const i of range(b.fine ? 5 : 3)) { const a = (i * pi) / (b.fine ? 5 : 3), t = 0.035; b.quad([Math.sin(a) * (R - 0.1) - Math.cos(a) * t, Math.cos(a) * (R - 0.1) + Math.sin(a) * t, 0.02 * s], [Math.sin(a) * (R - 0.1) + Math.cos(a) * t, Math.cos(a) * (R - 0.1) - Math.sin(a) * t, 0.02 * s], [-Math.sin(a) * (R - 0.1) + Math.cos(a) * t, -Math.cos(a) * (R - 0.1) - Math.sin(a) * t, 0.02 * s], [-Math.sin(a) * (R - 0.1) - Math.cos(a) * t, -Math.cos(a) * (R - 0.1) + Math.sin(a) * t, 0.02 * s], P.pale) } })
    if (b.fine) b.at(0, 0, 0, () => b.lathe([[0.09, 0], [0.08, 0.1], [0, 0.1]], 6, P.iron), 0, 1, (s * pi) / 2)
  })
  if (b.level) { b.limb([-0.3, R, -0.72], [-0.3, R, 0.72], 0.045, 0.045, P.oak, 4, false); b.box(-0.3, R, 0, 0.12, 0.27, 1.0, P.wood, 'lr'); for (const s of both) { b.limb([0.95, 0.82, s * 0.46], [1.95, 0.98, s * 0.4], 0.045, 0.04, P.wood, 4); b.limb([0.85, 0.8, s * 0.42], [0.9, 0, s * 0.42], 0.045, 0.045, P.wood, 4, false) } }
  if (!b.level) { b.box(-0.45, 1.0, 0, 1.1, 0.42, 0.9, 0x86a64c, 'fblrt'); return b.box(0.55, 1.0, 0, 0.8, 0.3, 0.9, 0xc3c65a, 'frt') }
  b.quad([-1, 1.0, 0.52], [1, 1.0, 0.52], [1, 1.0, -0.52], [-1, 1.0, -0.52], 0x4d5a28)
  if (!b.fine) { for (const [x, z, y] of [[-0.75, 0.25, 0], [-0.3, 0.25, 0], [-0.75, -0.25, 0], [-0.3, -0.25, 0], [-0.52, 0, 0.26]]) ball(b, x, 1.0 + y, z, 0.27, 0.42, 0x86a64c, 5); return b.box(0.5, 1.0, 0, 0.8, 0.25, 0.85, 0xc3c65a, 'fbrt') }
  for (const [x, z, y] of [[-0.78, 0.28, 0], [-0.3, 0.29, 0], [-0.78, -0.24, 0], [-0.3, -0.24, 0], [-0.54, 0.03, 0.27]]) cabbage(b, x, 1.0 + y, z, 0.26)
  for (const [x, z, a, y] of [[0.28, 0.42, 0, 0.12], [0.56, 0.42, 0.1, 0.12], [0.84, 0.4, -0.1, 0.12], [0.42, 0.36, 0.15, 0.36], [0.7, 0.34, -0.1, 0.36]]) b.at(x, 1.0 + y, z, () => b.lathe([[0, 0], [0.15, 0.1], [0.13, 0.28], [0.06, 0.45], [0.07, 0.62], [0, 0.7]], 6, b.jit(0xc3c65a, 0.1)), a, 1, -pi / 2)
}

export default {
  id: 'taberna', kind: 'street', name: 'Taberna', sub: 'Shops for fish, greens and books, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Cicero says Clodius once ran up the stairs of a bookshop, blocked them, and so escaped Mark Antony’s sword. That was in Rome, a few years before our story.' },
    { kind: 'known', text: 'At night shops were shut with overlapping boards, set upright in a groove in the threshold, with a small door at the side. Pompeii and Ostia still show the grooves.' },
    { kind: 'known', text: 'A bookseller’s doorposts were covered in poets’ names, says Martial, 135 years after our date. The names here are our choice, and Cato and Varro weren’t mainly poets.' },
    { kind: 'known', text: 'Roman comedy already complained of stinking fish about 200 BC. In Pompeii’s food market the fish counter sloped, and diggers found heaps of scales.' },
    { kind: 'likely', text: 'Marble basin, little columns, and the dolphin with an octopus on the floor: from fishmongers’ shops at Ostia, over 200 years later. Whether the basin held live fish is debated.' },
    { kind: 'known', text: '“Best fish sauce” and “the fruit sellers ask for him”, an election notice, are real words. But they, like marble shop counters, come from Pompeii, up to 130 years later.' },
    { kind: 'known', text: 'No tomatoes, peppers or potatoes: they came from America. No cucumbers either: the Roman “cucumis” was a long, bent melon. And beet was grown for its leaves.' },
    { kind: 'likely', text: 'Scales with two pans, and the steelyard with its sliding weight. Pompeii had both, but we can’t show that a small shop in Rome used a steelyard this early.' },
    { kind: 'guessed', text: 'The copyists upstairs, and above all their desks: Roman scribes usually wrote on the knee. The giant book roll is our invention too.' },
    { kind: 'guessed', text: 'The buildings, colours, gallery with its net, and drying loft. No shop of 50 BC stands in Rome, so most of this is borrowed from later towns.' },
  ],
  pieces: {
    fish: { w: 9, d: 12, draw: fishShop }, herbs: { w: 9, d: 12, draw: herbShop }, books: { w: 9, d: 12, draw: bookShop }, corner: { w: 12, d: 12, draw: corner },
    closed: { w: 9, d: 12, draw: (b) => { boards(b, A, E, FZ, T); lamp(b, -3.0, 2.5, FZ + 0.9, 3.4, 0, 0); lamp(b, 3.7, 2.8, FZ + 0.9, 1.8, 0, 0) } },
    closedcorner: { w: 12, d: 12, draw: (b) => { lamp(b, -2.75, 2.5, FZ + 0.9, 3.4, 0, 0); lamp(b, FZ + 0.9, 2.5, -2.8, 2, 0, 0); boards(b, CORNER.open, CORNER.shut, FZ, T, false); b.at(0, 0, 0, () => boards(b, -CORNER.shut, -CORNER.open, FZ, T), pi / 2) } },
    stallfish: { w: 3.2, d: 2.6, draw: stallFish }, stallgreens: { w: 3.2, d: 2.4, draw: stallGreens }, cart: { w: 3.2, d: 1.6, draw: cartOf },
  },
}
