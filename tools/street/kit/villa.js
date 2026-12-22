// Parts of a grand Republican house, for the villas on the Palatine: true walls with ways through, the hall's inward roof with its gutter and pool, a garden colonnade, painted walls, couches, book cupboards and
// what stands about in rooms. Every measure is an argument. Furniture is drawn at the origin, on y = 0, its back to -z, looking to +z: place it with b.at. Rooms are [x0, x1, z0, z1].
// Far versions: only the roofs, gutter, colonnade, column, wayFrame, leaves, clump, hedge, tub and cypress have a simple form. Painted walls, furniture, books and shrines are for rooms: leave them out of far pieces.
import { P, C, dim, rgb, pi, lamp, ridge, bar, fleck, TILES } from './parts.js'
import * as K from './forum.js'
const tau = 2 * pi, { sin, cos, max, min, abs, round, floor, hypot } = Math, both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i), lerp = (a, c, t) => a + (c - a) * t
const { pane, slab, faceTo } = K
export const V = { white: [1.1, 1.03, 0.8], cream: 0xf3dfb4, stone: [1.0, 0.86, 0.6], tufa: 0xb79a72, red: 0xa8321f, cinnabar: 0xc0392a, ochre: 0xe0a63c, green: 0x5f8a6a, blue: 0x2c5566, black: 0x3a2a2a, wine: 0x7c2320, terra: 0xd9703e, water: 0x2f9aa6, wood: 0x8a4c2c, oak: 0x6d3c24, pale: 0xb07a4a, bronze: 0x8a5a2c, papyrus: 0xf0d9a0, tag: 0xc8402c, ink: 0x33211c, leaf: 0x5f7f43, sky: 0x8cc4c0 }
const up = (c, k = 1.12) => rgb(c).map((v) => v * k)

// ------------------------------------------------------------ walls and ways
// A wall that looks along s: 'f' +z, 'b' -z, 'r' +x, 'l' -x, standing at `at`; span() turns model coordinates into its own.
export const side = (s, at) => (s === 'f' ? faceTo(0, at) : s === 'b' ? faceTo(0, at, pi) : faceTo(at, 0, s === 'r' ? pi / 2 : -pi / 2))
export const span = (s, a, c) => (s === 'f' || s === 'l' ? [a, c] : [-c, -a])
// The openings of a list ({ on: 'x' | 'z', at, c, w, top, low }) that go through this wall, as holes [u0, u1, v0, v1]. y: the floor's height.
export function holesIn(gaps, s, at, a, c, y = 0) {
  return gaps.filter((q) => (q.on === 'z') === (s === 'f' || s === 'b') && abs(q.at - at) < 0.46 && q.c > a && q.c < c).map((q) => [...span(s, q.c - q.w / 2, q.c + q.w / 2), q.low ? y + q.low : -9, y + q.top])
}
const clear = (u0, u1, holes, v0, v1, m = 0) => holes.reduce((l, q) => (q[3] <= v0 || q[2] >= v1 ? l : l.flatMap(([a, c]) => (q[1] + m <= a || q[0] - m >= c ? [[a, c]] : [[a, q[0] - m], [q[1] + m, c]].filter(([p, r]) => r - p > 0.12)))), [[u0, u1]])
// The lining of an opening and a stone frame on its faces. faces: 'f' and 'b', the two sides; lining: null where another piece draws the lining and sill of the same opening; trim: the frame's colour; wide: the frame's width.
export function wayFrame(b, q, y, { thick = 0.4, faces = 'fb', trim = V.stone, lining = V.cream, wide = 0.2, cornice = true, sill = V.stone } = {}) {
  const w = q.w / 2, lo = q.low || 0, h = q.top, t = thick / 2
  b.at(q.on === 'x' ? q.at : q.c, y, q.on === 'x' ? q.c : q.at, () => {
    if (lining) { b.quad([-w, lo, t], [-w, lo, -t], [-w, h, -t], [-w, h, t], lining); b.quad([w, lo, -t], [w, lo, t], [w, h, t], [w, h, -t], lining); b.quad([-w, h, -t], [w, h, -t], [w, h, t], [-w, h, t], dim(lining, 0.8))
      const s = lo + 0.012, e = t + 0.03; b.quad([-w, s, e], [w, s, e], [w, s, -e], [-w, s, -e], sill); b.quad([-w, s - 0.2, e], [w, s - 0.2, e], [w, s, e], [-w, s, e], 0x6e6258); b.quad([w, s - 0.2, -e], [-w, s - 0.2, -e], [-w, s, -e], [w, s, -e], 0x6e6258) } // its edge is dark, like a joint
    if (!b.level) return
    for (const f of both) if (faces.includes(f > 0 ? 'f' : 'b')) b.at(0, 0, 0, () => {
      for (const e of both) b.box(e * (w + wide / 2), lo, t + 0.035, wide, h - lo, 0.07, trim, 'flr')
      b.box(0, h, t + 0.05, 2 * w + 2 * wide + 0.12, 0.26, 0.1, trim, 'flrd'); if (cornice) b.box(0, h + 0.26, t + 0.1, 2 * w + 2 * wide + 0.34, 0.1, 0.2, V.white, 'flrtd')
      if (lo) b.box(0, lo - 0.12, t + 0.07, 2 * w + 0.4, 0.12, 0.14, trim, 'flrtd')
    }, f > 0 ? 0 : pi)
  }, q.on === 'x' ? pi / 2 : 0)
}
// A pair of door leaves in an opening w wide, h high. open: how far they stand, 0 shut, pi / 2 square to the wall. Drawn at the opening's middle, swinging to -z.
export function leaves(b, w, h, { open = pi / 2, color = 0x7c3a22, studs = true } = {}) {
  for (const e of both) b.at((e * w) / 2, 0.03, 0, () => {
    const l = w / 2 - 0.03, x = -e * l / 2
    b.box(x, 0, 0, l, h - 0.06, 0.09, color, 'fblrt'); if (!b.level) return
    for (const [v, k] of [[0.08, 0.3], [0.44, 0.5]]) for (const f of both) b.box(x, h * v, f * 0.055, l * 0.72, h * k, 0.03, dim(color, 1.3), f > 0 ? 'f' : 'b')
    if (studs) for (const v of [0.03, 0.4, 0.95]) b.box(x, h * v, 0, l, 0.09, 0.13, C.bronze, 'fbtd')
  }, -e * open)
}
// A curtain drawn to one side of an opening, on a wall map.
export function curtain(b, map, u0, u1, v0, v1, color, { left = true, full = 0.55, n = 6, out = 0.1 } = {}) {
  b.both(() => { for (let i = 0; i < n; i++) { const a = (t, k) => (left ? lerp(u0, u1, t * k) : lerp(u1, u0, t * k)), o = (j) => out + (j % 2 ? 0.12 : 0), p = i / n, q = (i + 1) / n; b.quad(map(a(p, full * 0.7), v0, o(i)), map(a(q, full * 0.7), v0, o(i + 1)), map(a(q, full), v1, o(i + 1)), map(a(p, full), v1, o(i)), i % 2 ? color : dim(color, 0.76)) } })
  bar(b, map, u0 - 0.1, v1 + 0.02, u1 + 0.1, v1 + 0.02, 0.06, out + 0.08, V.bronze, out)
}
// A dark doorway with a frame, to a room nobody enters.
export function blindDoor(b, map, u, v, w, h, { trim = V.stone, cloth, dark = 0x4a2a1e } = {}) {
  pane(b, map, u - w / 2 - 0.16, u + w / 2 + 0.16, v, v + h + 0.2, 0.05, trim); b.lit(0.55, () => pane(b, map, u - w / 2, u + w / 2, v, v + h, 0.06, dark))
  if (cloth) curtain(b, map, u - w / 2, u + w / 2, v + 0.06, v + h - 0.06, cloth, { full: 0.8, n: 5, out: 0.08 })
}

// ------------------------------------------------------------ painted walls. holes: from holesIn. y0: the floor; h: height of the wall
// 'first': stucco moulded and coloured like great blocks. 'second': painted columns on a podium with tall panels between them. 'plain': white fields in red lines. 'work': a dark foot under limewash.
export function painted(b, map, u0, u1, y0, h, { style = 'second', holes = [], foot, panels, field, columns = 0xf0dcae, bay, seed = 0 } = {}) {
  const y1 = y0 + h, put = (v0, v1, color, o = 0, m = 0) => { for (const [a, c] of clear(u0, u1, holes, v0, v1, m)) pane(b, map, a, c, v0, v1, o, up(color)) }
  K.skin(b, map, u0, u1, y0, y1, up(field ?? { first: 0xf3dfb4, second: 0xe9c98c, plain: 0xf6ead0, work: 0xeed9b0 }[style]), { holes, du: 2.6, dv: 2.4, vary: 0.015 })
  if (style === 'work') { put(y0, y0 + 1.2, foot ?? 0x9a5a40, 0.015); return }
  if (style === 'first') {
    const cols = panels || [0xa8321f, 0xe0a63c, 0x5f8a6a, 0xd9b98a, 0x7a4a62]
    put(y0, y0 + 0.62, foot ?? 0x5a2f2c, 0.015); put(y0 + 0.62, y0 + 0.72, V.white, 0.05)
    const k = min(1.25, max(0.75, h / 4)), low = 0.78 + 1.24 * k, n = max(0, round((h * 0.88 - low) / (0.5 * k))), rows = [[0.78, low, 1.35 * k], ...range(n).map((i) => [low + 0.06 + 0.5 * k * i, low + 0.5 * k * (i + 1), k])] // tall walls get bigger blocks and more courses
    rows.forEach(([a, c, w], j) => { for (const [p, q] of clear(u0, u1, holes, y0 + a, y0 + c, 0.26)) { const n = max(1, round((q - p) / w)), W = (q - p) / n; for (let i = 0; i < n; i++) pane(b, map, p + W * i + 0.03, p + W * (i + 1) - 0.03, y0 + a, y0 + c, 0.02, up(b.jit(cols[floor(fleck(i * 3 + j * 7 + seed, j) * cols.length)], 0.05), 1.05)) } })
    const top = y0 + rows.at(-1)[1] + 0.06; for (const [p, q] of clear(u0, u1, holes, top, top + 0.16, 0.02)) { pane(b, map, p, q, top, top + 0.16, 0.12, V.white); b.quad(map(p, top, 0), map(q, top, 0), map(q, top, 0.12), map(p, top, 0.12), dim(V.stone, 0.7)); b.quad(map(p, top + 0.16, 0.12), map(q, top + 0.16, 0.12), map(q, top + 0.16, 0), map(p, top + 0.16, 0), V.white) }
    return
  }
  if (style === 'plain') {
    put(y0, y0 + 0.7, foot ?? V.red, 0.015); const line = V.red
    for (const [p, q] of clear(u0, u1, holes, y0 + 0.8, y0 + h * 0.72, 0.3)) { const n = max(1, round((q - p) / (bay || 1.7))), W = (q - p) / n; for (let i = 0; i < n; i++) { const a = p + W * i + 0.1, c = p + W * (i + 1) - 0.1, v = y0 + 0.86, t = y0 + h * 0.7; for (const [m, k, r, s] of [[a, c, v, v + 0.05], [a, c, t - 0.05, t], [a, a + 0.05, v, t], [c - 0.05, c, v, t]]) pane(b, map, m, k, r, s, 0.015, line) } }
    for (const [p, q] of clear(u0, u1, holes, y0 + h * 0.76, y0 + h * 0.8, 0.02)) pane(b, map, p, q, y0 + h * 0.76, y0 + h * 0.8, 0.02, V.ochre)
    return
  }
  const pod = 0.95, top = h * 0.7, cs = panels || [V.cinnabar]
  put(y0, y0 + pod, foot ?? V.wine, 0.015); put(y0 + pod, y0 + pod + 0.09, V.cream, 0.03)
  for (const [p, q] of clear(u0, u1, holes, y0 + pod, y0 + top, 0.34)) {
    const n = max(1, round((q - p) / (bay || 1.9))), W = (q - p) / n
    for (let i = 0; i < n; i++) { const a = p + W * i + (i ? 0.2 : 0.06), c = p + W * (i + 1) - (i < n - 1 ? 0.2 : 0.06); if (c - a < 0.3) continue; pane(b, map, a, c, y0 + pod + 0.16, y0 + top - 0.06, 0.015, V.ochre); pane(b, map, a + 0.07, c - 0.07, y0 + pod + 0.23, y0 + top - 0.13, 0.025, up(b.jit(cs[(i + seed) % cs.length], 0.03), 1.05)) }
    for (let i = 1; i < n; i++) { const u = p + W * i, r = 0.13, k = [0.62, 1, 1.14, 0.84]; for (let j = 0; j < 4; j++) pane(b, map, u - r + (j * r) / 2, u - r + ((j + 1) * r) / 2, y0 + pod + 0.2, y0 + top - 0.16, 0.035, dim(columns, k[j])); pane(b, map, u - 0.18, u + 0.18, y0 + pod + 0.09, y0 + pod + 0.2, 0.04, V.cream); pane(b, map, u - 0.2, u + 0.2, y0 + top - 0.18, y0 + top, 0.04, V.cream) }
    if (q - p > 2.4) K.swags(b, map, p, q, y0 + top - 0.62, 0.52, { wide: W, color: 0x6f8a3c, disc: V.ochre, h: 0.045 })
  }
  for (const [p, q] of clear(u0, u1, holes, y0 + top, y0 + top + 0.3, 0.02)) { pane(b, map, p, q, y0 + top, y0 + top + 0.13, 0.04, V.cream); pane(b, map, p, q, y0 + top + 0.13, y0 + top + 0.3, 0.045, V.wine); const n = round((q - p) / 0.34); for (let i = 0; i < n; i++) pane(b, map, p + ((i + 0.25) * (q - p)) / n, p + ((i + 0.75) * (q - p)) / n, y0 + top + 0.17, y0 + top + 0.26, 0.05, V.ochre) }
}
// All four walls of a room, its floor and its ceiling on beams. tiles: the size of floor tiles with joints between; dots: a colour for small stones set in a grid. o.walls: options for painted(), or a function of the side ('f', 'b', 'r', 'l': the way the wall looks).
export function room(b, [x0, x1, z0, z1], y, h, { gaps = [], walls = {}, floor: ground = V.cream, ceiling = true, beams = 'x', beam = V.wood, back = 0x9a6238, skip = '', tiles = 0, dots } = {}) {
  for (const [s, at, a, c] of [['f', z0, x0, x1], ['b', z1, x0, x1], ['r', x0, z0, z1], ['l', x1, z0, z1]]) { if (skip.includes(s)) continue; const m = side(s, at); painted(b, m, ...span(s, a, c), y, h, { holes: holesIn(gaps, s, at, a, c, y), ...(typeof walls === 'function' ? walls(s) : walls) }) }
  const grid = tiles || 2.4; if (ground) K.paving(b, { x0, x1, z0, z1, y, nx: max(1, round((x1 - x0) / grid)), nz: max(1, round((z1 - z0) / grid)), joint: tiles ? 0.018 : 0, bed: dim(ground, 0.62), color: () => b.jit(ground, tiles ? 0.06 : 0.025) })
  if (dots) { const nx = round((x1 - x0 - 1) / 0.75), nz = round((z1 - z0 - 1) / 0.75), t = 0.045; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = lerp(x0 + 0.5, x1 - 0.5, i / nx), z = lerp(z0 + 0.5, z1 - 0.5, j / nz); b.quad([x - t, y + 0.007, z], [x, y + 0.007, z + t], [x + t, y + 0.007, z], [x, y + 0.007, z - t], dots) } }
  if (ceiling) { const Y = y + h, alongZ = beams === 'z', n = round((alongZ ? x1 - x0 : z1 - z0) / 1.15); alongZ ? K.joists(b, (u, v, q) => [u, Y - 0.24 - q, v], x0, x1, z0, z1, { n, deep: 0.24, wide: 0.24, color: beam, back }) : K.joists(b, (u, v, q) => [x1 - v + x0, Y - 0.24 - q, u], z0, z1, x0, x1, { n, deep: 0.24, wide: 0.24, color: beam, back }) }
}
// A garden painted on a wall: sky, a trellis, trees with fruit, birds. bay: metres to a tree
export function gardenWall(b, map, u0, u1, v0, v1, { bay = 1.25, sky = 0xa8dcd6 } = {}) {
  const h = v1 - v0, w = u1 - u0, n = max(2, round(w / bay))
  pane(b, map, u0, u1, v0, v1, 0.02, up(sky, 1.15)); pane(b, map, u0, u1, v0, v0 + h * 0.3, 0.026, up(V.leaf, 1.1)); if (!b.level) return
  for (let i = 0; i < n; i++) {
    const u = u0 + (w * (i + 0.5)) / n, k = fleck(i, u0), y = v0 + h * (0.6 + 0.16 * k), r = 0.42 + 0.14 * k
    pane(b, map, u - 0.04, u + 0.04, v0 + h * 0.2, y, 0.03, 0x7a5236)
    const q = range(6).map((j) => [u + sin((j * tau) / 6 + k) * r, y + cos((j * tau) / 6 + k) * r * 0.86]); for (let j = 0; j < 6; j++) { const m = (j + 1) % 6; b.tri(map(u, y, 0.036), map(q[m][0], q[m][1], 0.036), map(q[j][0], q[j][1], 0.036), up([P.leafDark, P.leaf, 0x4f7a4a][i % 3], j < 2 || j > 4 ? 1.2 : 0.95)) }
    for (const [p, t] of [[-0.16, 0.06], [0.14, 0.12], [0.02, -0.16]]) pane(b, map, u + p - 0.05, u + p + 0.05, y + t - 0.05, y + t + 0.05, 0.042, [0xe8862a, 0xc93a2a, 0xf0cc5a][i % 3])
    if (i % 3 === 1) { const x = u + w / n / 2, t = v0 + h * 0.84; b.tri(map(x - 0.24, t + 0.12, 0.04), map(x, t - 0.03, 0.04), map(x + 0.03, t + 0.05, 0.04), V.white); b.tri(map(x + 0.24, t + 0.14, 0.04), map(x + 0.03, t + 0.05, 0.04), map(x, t - 0.03, 0.04), V.stone) }
  }
  for (const v of [0.03, 0.29]) pane(b, map, u0, u1, v0 + h * v - 0.025, v0 + h * v + 0.025, 0.045, 0xf0d28a); const m = round(w / 0.5); for (let i = 0; i < m; i++) { const a = u0 + (w * i) / m, c = u0 + (w * (i + 1)) / m, p = v0 + h * 0.03, q = v0 + h * 0.29, t = 0.03; for (const [e, f] of [[p, q], [q, p]]) b.both(() => b.quad(map(a - t, e, 0.043), map(a + t, e, 0.043), map(c + t, f, 0.043), map(c - t, f, 0.043), 0xf0d28a)) }
}

// ------------------------------------------------------------ the hall's roof, falling inwards to an opening over a pool (after the town houses in models/domus.js)
const SHADES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c, 0xda7040]
function cut(b, a0, a1, c0, c1, at, run, { pitch, row, tone = 0xc65c36 }) { // a slope whose ends are cut by hips or valleys: foot a0..a1, top c0..c1, at(a, s, h)
  const k = Math.sign(a1 - a0), A = [k * a0, k * c0], Z = [k * a1, k * c1], lo = min(...A), len = max(...Z) - lo
  if (!b.level) return b.flag(2, () => b.both(() => b.quad(at(a0, 0, 0.1), at(a1, 0, 0.1), at(c1, 1, 0.1), at(c0, 1, 0.1), tone)))
  const n = max(2, round(len / pitch)), m = max(1, round(run / row)), w = len / n, P0 = (a, s, h) => at(k * a, s, h), pick = () => b.jit(SHADES[floor(b.rand() * 5)], 0.09)
  const inside = (a) => { let p = 0, q = 1; for (const [[e, f], g] of [[A, 1], [Z, -1]]) { const d0 = (a - e) * g, d1 = (a - f) * g; if (d0 < 0 && d1 < 0) return [0.5, 0.5]; if (d0 < 0) p = max(p, d0 / (d0 - d1)); if (d1 < 0) q = min(q, d0 / (d0 - d1)) } return [p, q] }
  b.flag(2, () => b.both(() => {
    b.quad(at(a0, 0, -0.03), at(a1, 0, -0.03), at(c1, 1, -0.03), at(c0, 1, -0.03), 0xa8492a)
    for (let i = 0; i < n; i++) {
      const x = lo + w * i, y = x + w, u = (x + y) / 2, sx = inside(x + 1e-4), sy = inside(y - 1e-4), su = inside(u), c = 0.2 * w
      for (let j = 0; j < m; j++) {
        const s0 = j / m, s1 = (j + 1) / m, f = (v, [p, q]) => max(p, min(q, v)), p0 = f(s0, sx), p1 = f(s1, sx), q0 = f(s0, sy), q1 = f(s1, sy), C1 = pick(), lip = (v) => (v <= s0 + 1e-6 ? 0.05 : 0.02)
        if (p1 - p0 > 1e-3 || q1 - q0 > 1e-3) b.quad(P0(x, p0, lip(p0)), P0(y, q0, lip(q0)), P0(y, q1, 0), P0(x, p1, 0), C1, 1, 1, 0.8, 0.8)
        const e = f(s0, su), g = f(s1, su), C2 = b.jit(C1, 0.07); if (g - e < 0.03) continue
        b.quad(P0(u - c, e, 0), P0(u, e, 0.19), P0(u, g, 0.14), P0(u - c, g, 0), C2, 0.7, 1, 1, 0.7); b.quad(P0(u, e, 0.19), P0(u + c, e, 0), P0(u + c, g, 0), P0(u, g, 0.14), C2, 1, 0.7, 0.7, 1)
      }
    }
  }))
}
// A roof round an opening. O, R, I: [x0, x1, z0, z1] of the eaves, the ridge and the opening; yo, yr, yi their heights.
// outer: sides with a slope to the outside; inner: sides that fall to the opening; ridges: sides with ridge tiles. Leave `outer` empty for a garden court.
export function ringRoof(b, O, R, I, yo, yr, yi, { outer = 'fblr', inner = 'fblr', ridges = 'fblr', pitch = 1.2, row = 1.6 } = {}) {
  const slope = (k, E, T, ye, yt, sgn, tone) => {
    const o = { pitch, row, tone }, rise = yt - ye
    if (k === 'f' || k === 'b') { const i = k === 'f' ? 3 : 2, L = (k === 'f' ? 1 : -1) * sgn > 0 ? 0 : 1; cut(b, E[L], E[1 - L], T[L], T[1 - L], (a, s, h) => [a, ye + rise * s + 0.08 + h, lerp(E[i], T[i], s)], hypot(T[i] - E[i], rise), o) }
    else { const i = k === 'r' ? 1 : 0, L = (k === 'r' ? 1 : -1) * sgn > 0 ? 3 : 2; cut(b, E[L], E[5 - L], T[L], T[5 - L], (a, s, h) => [lerp(E[i], T[i], s), ye + rise * s + 0.08 + h, a], hypot(T[i] - E[i], rise), o) }
  }
  const TONE = { f: 0xc65c36, b: 0xb85330, l: 0xbd5632, r: 0xc05934 }
  for (const k of outer) slope(k, O, R, yo, yr, 1, TONE[k]); for (const k of inner) slope(k, I, R, yi, yr, -1, dim(TONE[k], 0.92))
  if (!b.level) return
  const y = yr + 0.01, ends = { f: [[R[0], y, R[3]], [R[1], y, R[3]]], b: [[R[0], y, R[2]], [R[1], y, R[2]]], l: [[R[0], y, R[2]], [R[0], y, R[3]]], r: [[R[1], y, R[2]], [R[1], y, R[3]]] }
  for (const k of ridges) ridge(b, ...ends[k], 0.19)
  b.flag(2, () => { for (const [ix, sx] of [[0, 'l'], [1, 'r']]) for (const [iz, sz] of [[2, 'b'], [3, 'f']]) {
    if (outer.includes(sx) && outer.includes(sz)) b.limb([O[ix], yo + 0.14, O[iz]], [R[ix], yr + 0.14, R[iz]], 0.2, 0.16, b.jit(0xf08a52, 0.07), 4)
    if (inner.includes(sx) && inner.includes(sz)) { const p = [I[ix], yi + 0.13, I[iz]], q = [R[ix], yr + 0.1, R[iz]], l = hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * 0.2, nz = ((q[0] - p[0]) / l) * 0.2; b.both(() => b.quad([p[0] - nx, p[1] + 0.05, p[2] - nz], [p[0] + nx, p[1] + 0.05, p[2] + nz], [q[0] + nx, q[1], q[2] + nz], [q[0] - nx, q[1], q[2] - nz], 0xa8492a)) }
  } })
}
// The rim of the opening: a painted gutter seen from outside and from below, palm-leaf tiles, and dogs' heads that spit the rain. spouts: how many along x and along z.
export function gutter(b, [x0, x1, z0, z1], y, { spouts = [2, 2], color = V.cream, line = V.red, tiles = 0.8 } = {}) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
  const run = (map, len, n) => {
    pane(b, map, -len / 2, len / 2, y - 0.34, y + 0.16, 0.14, color); if (!b.level) return
    b.quad(map(-len / 2, y + 0.16, 0.14), map(len / 2, y + 0.16, 0.14), map(len / 2, y + 0.16, -0.16), map(-len / 2, y + 0.16, -0.16), 0xe7a070); b.quad(map(-len / 2, y - 0.34, -0.3), map(len / 2, y - 0.34, -0.3), map(len / 2, y - 0.34, 0.14), map(-len / 2, y - 0.34, 0.14), dim(color, 0.7)); pane(b, map, -len / 2, len / 2, y - 0.31, y - 0.17, 0.15, line)
    const m = max(2, round(len / tiles)); for (let i = 0; i < m; i++) { const u = -len / 2 + (len * (i + 0.5)) / m, r = 0.17, c = i % 2 ? V.terra : 0xe88a4e; b.both(() => { b.quad(map(u - r, y + 0.14, 0.1), map(u + r, y + 0.14, 0.1), map(u + r * 0.8, y + 0.36, 0.08), map(u - r * 0.8, y + 0.36, 0.08), c); b.tri(map(u - r * 0.8, y + 0.36, 0.08), map(u + r * 0.8, y + 0.36, 0.08), map(u, y + 0.52, 0.07), c) }) }
    for (let i = 0; i < n; i++) K.on(b, map, -len / 2 + (len * (i + 0.5)) / n, y - 0.1, 0.14, () => { b.box(0, 0, 0.13, 0.26, 0.26, 0.28, V.terra, 'flrtd'); b.box(0, -0.03, 0.36, 0.16, 0.15, 0.22, dim(V.terra, 1.15), 'flrtd'); for (const s of both) b.at(s * 0.09, 0.26, 0.1, () => b.lathe([[0.06, 0], [0, 0.14]], 3, dim(V.terra, 0.7))) })
  }
  run((u, v, h) => [cx + u, v, z0 + h], w, spouts[0]); run((u, v, h) => [cx - u, v, z1 - h], w, spouts[0]); run((u, v, h) => [x0 + h, v, cz - u], d, spouts[1]); run((u, v, h) => [x1 - h, v, cz + u], d, spouts[1])
}
// The ceiling between a hall's walls and the opening in its roof: boards on beams, and the two great girders that carry it all.
export function hallCeiling(b, [x0, x1, z0, z1], [i0, i1, j0, j1], y, { back = 0x9a6238, beam = V.wood } = {}) {
  const m = (u, v, h) => [u, y - h, v]
  for (const [a, c, e, f] of [[x0, x1, z0, j0], [x0, x1, j1, z1]]) K.joists(b, m, a, c, e, f, { n: round((c - a) / 1.15), deep: 0.2, wide: 0.22, color: beam, back })
  for (const [a, c] of [[x0, i0], [i1, x1]]) K.joists(b, (u, v, h) => [c - v + a, y - h, u], j0, j1, a, c, { n: round((j1 - j0) / 1.15), deep: 0.2, wide: 0.22, color: beam, back })
  for (const z of [j0 - 0.2, j1 + 0.2]) b.box((x0 + x1) / 2, y - 0.34, z, x1 - x0, 0.36, 0.36, dim(beam, 0.9), 'fbd'); for (const x of [i0 - 0.17, i1 + 0.17]) b.box(x, y - 0.24, (j0 + j1) / 2, 0.3, 0.26, j1 - j0, beam, 'lrd')
}
// A pool with a marble rim and a black line in the floor round it. rect: the water; rim: its width; high: how far the rim stands up.
export function pool(b, [x0, x1, z0, z1], y, { rim = 0.3, high = 0.2, color = V.white, line = V.black, water = V.water } = {}) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0
  for (const z of [z0 - rim / 2, z1 + rim / 2]) b.box(cx, y, z, w + 2 * rim, high, rim, color); for (const x of [x0 - rim / 2, x1 + rim / 2]) b.box(x, y, cz, rim, high, d, color, 'lrt')
  b.lit(0.3, () => { slab(b, x0, x1, z0, z1, y + high - 0.09, water); if (!b.level) return; for (let i = 0; i < 7; i++) { const l = w * (0.1 + 0.14 * fleck(i, 3)), u = lerp(x0 + l, x1 - l, fleck(i, 7)), v = lerp(z0 + 0.2, z1 - 0.2, fleck(i, 5)); b.quad([u - l, y + high - 0.075, v + 0.04], [u + l * 0.8, y + high - 0.075, v + 0.04], [u + l, y + high - 0.075, v - 0.04], [u - l * 0.7, y + high - 0.075, v - 0.04], 0x8fd6d2) } })
  if (b.level && line) for (const [o, t] of [[rim + 0.3, 0.16], [rim + 0.58, 0.06]]) { for (const [a, c, e, f] of [[x0 - o - t, x1 + o + t, z1 + o, z1 + o + t], [x0 - o - t, x1 + o + t, z0 - o - t, z0 - o], [x0 - o - t, x0 - o, z0 - o, z1 + o], [x1 + o, x1 + o + t, z0 - o, z1 + o]]) slab(b, a, c, e, f, y + 0.012, line) }
}

// ------------------------------------------------------------ columns and the garden court
// A stuccoed column, white all the way down (a coloured foot came later). Drawn at the origin.
export function column(b, h, r = 0.23, { color = [1.12, 1.04, 0.8], trim = V.white, sides = 10 } = {}) {
  if (!b.level) return b.lathe([[r * 1.1, 0], [r, h]], 4, color, 0, tau, pi / 4)
  b.box(0, h - r * 0.55, 0, r * 2.7, r * 0.55, r * 2.7, trim, 'fblrd'); b.lathe([[r * 1.32, 0, 0.85], [r * 1.32, r * 0.42], [r * 1.02, r * 0.75, 0.8], [r * 0.98, h * 0.4], [r * 0.84, h - r * 1.3], [r * 0.98, h - r * 1.15, 0.8], [r * 0.86, h - r * 1.0], [r * 1.25, h - r * 0.55]], sides, [trim, trim, color, color, trim, color, trim])
}
// Where the columns of a court stand: nx along x, nz along z, corners shared. cols: [x0, x1, z0, z1] of their middles.
export const courtColumns = ([x0, x1, z0, z1], nx, nz) => [...range(nx).flatMap((i) => [z0, z1].map((z) => [lerp(x0, x1, i / (nx - 1)), z])), ...range(max(0, nz - 2)).flatMap((i) => [x0, x1].map((x) => [x, lerp(z0, z1, (i + 1) / (nz - 1))]))]
// A colonnade round a court: columns, beam, ceiling and the four roofs that drain into the garden. walls: the inner faces of the walls behind; y: floor; h: column height; top: where the roof meets the walls.
export function colonnade(b, walls, cols, { nx, nz, y = 0, h = 3, r = 0.23, top = y + h + 0.9, beam = 0.32, color, frieze = V.wine, out = 0.42, pitch = 1.25, row = 1.7, back = 0xd9b98a, under = V.wood } = {}) {
  const [x0, x1, z0, z1] = cols, [X0, X1, Z0, Z1] = walls, t = r * 1.05, e = y + h
  for (const [x, z] of courtColumns(cols, nx, nz)) b.at(x, y, z, () => column(b, h, r, { color }))
  for (const z of [z0, z1]) b.box((x0 + x1) / 2, e, z, x1 - x0 + 2 * t, beam, 2 * t, V.cream, b.level ? 'fblrd' : 'fb'); for (const x of [x0, x1]) b.box(x, e, (z0 + z1) / 2, 2 * t, beam, z1 - z0 - 2 * t, V.cream, b.level ? 'lrd' : 'lr')
  if (b.level) for (const [s, at, a, c] of [['b', z1 - t, x0 + t, x1 - t], ['f', z0 + t, x0 + t, x1 - t], ['r', x0 + t, z0 + t, z1 - t], ['l', x1 - t, z0 + t, z1 - t], ['f', z1 + t, x0 - t, x1 + t], ['b', z0 - t, x0 - t, x1 + t], ['l', x0 - t, z0 - t, z1 + t], ['r', x1 + t, z0 - t, z1 + t]]) pane(b, side(s, at), ...span(s, a, c), e + beam * 0.3, e + beam * 0.72, 0.012, frieze)
  const I = [x0 + out, x1 - out, z0 + out, z1 - out], Y = e + beam
  if (b.level) { const m = (u, v, q) => [u, Y - 0.2 - q, v]; for (const [a, c, f, g] of [[X0, X1, Z0, z0 - t], [X0, X1, z1 + t, Z1]]) K.joists(b, m, a, c, f, g, { n: round((c - a) / 1.3), deep: 0.16, wide: 0.16, color: under, back }); for (const [a, c] of [[X0, x0 - t], [x1 + t, X1]]) K.joists(b, (u, v, q) => [c - v + a, Y - 0.2 - q, u], z0 - t, z1 + t, a, c, { n: round((z1 - z0) / 1.3), deep: 0.16, wide: 0.16, color: under, back }) }
  ringRoof(b, walls, walls, I, 0, top, Y - 0.12, { outer: '', ridges: '', pitch, row })
  if (b.level) for (const [s, at, a, c] of [['b', z1 - out, I[0], I[1]], ['f', z0 + out, I[0], I[1]], ['r', x0 + out, I[2], I[3]], ['l', x1 - out, I[2], I[3]]]) { const m = side(s, at), [u, v] = span(s, a, c); pane(b, m, u, v, Y - 0.14, Y + 0.04, 0, V.wood); b.quad(m(u, Y - 0.14, -out + t), m(v, Y - 0.14, -out + t), m(v, Y - 0.14, 0), m(u, Y - 0.14, 0), dim(V.wood, 0.7)) }
}

// ------------------------------------------------------------ furniture
const leg = (b, x, z, h, c = V.bronze, r = 0.045) => b.limb([x, 0, z], [x * 0.96, h, z * 0.96], r * 1.25, r, c, 4, false)
export function table(b, w, d, h, { top = V.wood, legs = V.bronze } = {}) { // a plain table, or with `legs: 'stone'` two carved slabs of marble under a marble top
  b.box(0, h - 0.09, 0, w, 0.09, d, top, 'fblrtd')
  if (legs === 'stone') { for (const e of both) b.at(e * w * 0.34, 0, 0, () => { b.box(0, 0, 0, 0.16, h - 0.09, d * 0.8, V.white, 'fblr'); for (const f of both) { b.box(0, 0, f * d * 0.4, 0.22, 0.16, 0.18, V.white, 'fblrt'); b.box(0, h - 0.34, f * d * 0.38, 0.2, 0.25, 0.16, V.stone, 'fblr') } }); return }
  for (const e of both) for (const f of both) leg(b, e * (w / 2 - 0.1), f * (d / 2 - 0.1), h - 0.09, legs); b.box(0, h * 0.3, 0, w - 0.3, 0.05, 0.05, legs, 'fbt')
}
export function roundTable(b, r, h, { top = V.wood, legs = V.bronze } = {}) { b.lathe([[r * 0.94, h - 0.1, 0.6], [r, h - 0.05], [r, h], [0, h]], 12, [dim(top, 0.7), top, top]); for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([sin(a) * r * 0.75, 0, cos(a) * r * 0.75], [sin(a) * r * 0.5, h * 0.5, cos(a) * r * 0.5], 0.05, 0.04, legs, 4, false); b.limb([sin(a) * r * 0.5, h * 0.5, cos(a) * r * 0.5], [sin(a) * r * 0.7, h - 0.08, cos(a) * r * 0.7], 0.04, 0.05, legs, 4, false) } }
// A dining couch L long: turned legs, a raised head at the left end (head: 0 none, 1 right), mattress, coloured cover, cushions.
export function couch(b, L, { wide = 1.05, cloth = V.wine, stripe = V.ochre, frame = V.wood, head = -1, cushions } = {}) {
  const w = wide
  for (const e of both) for (const f of both) b.at(e * (L / 2 - 0.12), 0, f * (w / 2 - 0.1), () => b.lathe([[0.05, 0], [0.08, 0.06], [0.04, 0.14], [0.09, 0.22], [0.05, 0.3]], 5, V.bronze))
  b.box(0, 0.3, 0, L, 0.13, w, frame, 'fblrd'); b.box(0, 0.43, 0, L - 0.05, 0.19, w - 0.06, cloth, 'fblrt'); b.both(() => b.quad([-L / 2 + 0.1, 0.16, w / 2 + 0.012], [L / 2 - 0.1, 0.16, w / 2 + 0.012], [L / 2 - 0.1, 0.6, w / 2 - 0.02], [-L / 2 + 0.1, 0.6, w / 2 - 0.02], cloth)); pane(b, faceTo(0, w / 2 + 0.01), -L / 2 + 0.1, L / 2 - 0.1, 0.22, 0.3, 0.012, stripe)
  if (head) { const x = head * (L / 2 - 0.06); b.box(x, 0.43, 0, 0.12, 0.42, w, frame, 'fblrt'); b.box(x, 0.85, 0, 0.18, 0.08, w + 0.06, V.bronze, 'fblrt') }
  if (b.level) for (let i = 0, k = max(2, round(L / 0.9)); i < k; i++) { const x = lerp(-L / 2, L / 2, (i + 0.5) / k); for (const [o, t, c] of [[-0.06, 0.03, stripe], [0.06, 0.03, stripe]]) { slab(b, x + o - t, x + o + t, -w / 2 + 0.03, w / 2 - 0.03, 0.624, c); pane(b, faceTo(0, w / 2 + 0.012), x + o - t, x + o + t, 0.3, 0.6, 0.004, c) } }
  const n = cushions ?? max(1, round(L / 1.4)); for (let i = 0; i < n; i++) b.at(lerp(-L / 2 + 0.45, L / 2 - 0.45, n > 1 ? i / (n - 1) : 0), 0.74, w * 0.22, () => b.lathe([[0, -0.32], [0.17, -0.24], [0.2, 0], [0.17, 0.24], [0, 0.32]], 5, [stripe, V.papyrus, V.papyrus, stripe]), 0, [0.8, 1, 1], pi / 2, pi / 2)
}
export function chair(b, { wood = V.wood, seat = V.wine } = {}) { // a high chair with a curved back and sweeping legs; sits at 0.52
  for (const e of both) { b.limb([e * 0.27, 0.48, 0.2], [e * 0.33, 0, 0.36], 0.05, 0.03, wood, 4, false); b.limb([e * 0.27, 0.48, -0.2], [e * 0.31, 0, -0.38], 0.05, 0.03, wood, 4, false); b.limb([e * 0.27, 0.48, -0.22], [e * 0.29, 1.1, -0.36], 0.04, 0.035, wood, 4, false) }
  b.box(0, 0.44, 0, 0.62, 0.07, 0.54, wood, 'fblrd'); b.box(0, 0.51, 0, 0.56, 0.08, 0.48, seat, 'fblrt'); b.at(0, 0.86, -0.02, () => b.both(() => b.lathe([[0.42, 0], [0.44, 0.3]], 6, wood, pi * 0.72, pi * 1.28)))
}
export function stool(b, { wood = V.wood, seat = V.wine, h = 0.46 } = {}) { for (const f of both) for (const e of both) b.both(() => b.quad([e * 0.24, 0, f * 0.18 - 0.03], [e * 0.24, 0, f * 0.18 + 0.03], [-e * 0.24, h, f * 0.18 + 0.03], [-e * 0.24, h, f * 0.18 - 0.03], wood)); b.box(0, h, 0, 0.56, 0.07, 0.42, seat, 'fblrtd') } // folds up
export function lararium(b, w, h, { gods = true, empty = false } = {}) { // the household shrine: a small temple front on a block. empty: nobody in it
  b.box(0, 0, 0.36, w, h * 0.42, 0.72, V.stone, 'fblrt'); b.box(0, h * 0.42, 0.36, w + 0.14, 0.08, 0.84, V.white, 'fblrtd'); pane(b, faceTo(0, 0.72), -w / 2 + 0.12, w / 2 - 0.12, 0.12, h * 0.42 - 0.12, 0.012, V.wine)
  const y = h * 0.42 + 0.08, t = h * 0.8; b.box(0, y, 0.05, w, t - y, 0.1, V.cinnabar, 'f'); for (const e of both) { b.box(e * (w / 2 - 0.04), y, 0.3, 0.08, t - y, 0.55, V.cream, 'lr'); b.at(e * (w / 2 - 0.1), y, 0.62, () => column(b, t - y, 0.075, { sides: 6 })) }
  b.box(0, t, 0.36, w + 0.1, 0.12, 0.76, V.cream, 'fblrd'); const X = w / 2 + 0.12, q = (x, v, z) => [x, t + 0.12 + v, z], g = h * 0.2 - 0.12; b.tri(q(-X, 0, 0.72), q(X, 0, 0.72), q(0, g, 0.72), V.ochre); for (const e of both) b.both(() => b.quad(q(e * X, 0, 0.8), q(e * X, 0, 0), q(0, g + 0.05, 0), q(0, g + 0.05, 0.8), V.terra))
  b.box(0, t - 0.02, 0.4, w - 0.2, 0.02, 0.5, 0x7a4229, 'd')
  if (gods && !empty) for (const e of both) b.at(e * w * 0.2, y, 0.34, () => K.figure(b, 'hero', { stone: V.bronze, robe: V.bronze, spear: false, fine: 0.5 }), 0, (t - y) * 0.72); else if (empty) b.box(0, y, 0.38, 0.5, 0.14, 0.4, V.white, 'fblrt')
}
// A chest w by d by h with bronze bands. open: the lid thrown back on what lies in it, `full` a list of colours.
export function chest(b, w, d, h, { wood = V.wood, open = 0, full = [V.papyrus, V.wine, V.blue], strap = V.bronze } = {}) {
  b.box(0, 0.06, 0, w, h - 0.06, d, wood, open ? 'fblr' : 'fblrt'); for (const e of [-0.36, 0, 0.36]) b.box(e * w, 0.04, 0, 0.09, h - 0.03, d + 0.04, strap, open ? 'fblr' : 'fbt'); for (const v of [0.1, 0.75]) b.box(0, h * v, 0, w + 0.03, 0.07, d + 0.03, dim(wood, 0.7), 'fblrt'); b.box(0, h * 0.62, d / 2 + 0.03, 0.16, 0.18, 0.05, strap, 'flrtd')
  if (!open) return
  slab(b, -w / 2 + 0.05, w / 2 - 0.05, -d / 2 + 0.05, d / 2 - 0.05, h - 0.14, 0x4a2a1e); b.at(0, h, -d / 2, () => { b.box(0, 0, d / 2, w, 0.08, d, wood, 'fblrtd') }, 0, 1, -open)
  full.forEach((c, i) => { const n = full.length, x = lerp(-w / 2, w / 2, (i + 0.5) / n); b.box(x, h - 0.14, (i % 2 - 0.5) * 0.08, (w / n) * 0.86, 0.12 + 0.1 * fleck(i, w), d * 0.74, c, 'fblrt') })
}

// ------------------------------------------------------------ books and writing
const rollEnd = (b, x, y, z, r, c) => { const p = range(6).map((i) => [x + sin((i * tau) / 6) * r, y + cos((i * tau) / 6) * r, z]); for (const [i, j, k] of [[0, 5, 4], [0, 4, 3], [0, 3, 2], [0, 2, 1]]) b.tri(p[i], p[j], p[k], c); const e = r * 0.2; b.quad([x - e, y - e, z + 0.006], [x + e, y - e, z + 0.006], [x + e, y + e, z + 0.006], [x - e, y + e, z + 0.006], 0x7a4a2c) }
const PAPER = [0xf0d9a0, 0xe6c888, 0xf6e4b8, 0xdab878], TAGS = [0xc8402c, 0xc8402c, 0xf6ead0, 0x2c5566, 0xe0a63c]
// A cupboard of pigeon holes, w wide and h high, its back at z = 0. nu, nv: how many holes; full: how many of them hold rolls; tags: how many rolls have a title label hanging out; doors: a pair standing open at its ends.
export function bookcase(b, w, h, { deep = 0.42, nu = round(w / 0.62), nv = round((h - 0.35) / 0.5), full = 0.86, tags = 0.4, wood = V.wood, seed = 1, crown = true, foot = 0.22, doors = 0 } = {}) {
  const t = 0.05, H = h - foot - (crown ? 0.14 : 0), U = (w - t) / nu, W = H / nv, x0 = -w / 2, y0 = foot, back = 0x4a2a1e
  b.box(0, 0, deep / 2, w + 0.06, foot, deep + 0.05, dim(wood, 0.8), 'flrt'); b.box(0, foot, deep / 2, w, H, deep, wood, 'lr'); pane(b, faceTo(0, 0.03), -w / 2, w / 2, foot, h, 0, back)
  if (crown) { b.box(0, h - 0.14, deep / 2 + 0.03, w + 0.14, 0.14, deep + 0.12, wood, 'flrtd'); pane(b, faceTo(0, deep + 0.09), -w / 2, w / 2, h - 0.11, h - 0.05, 0.006, V.ochre) }
  for (let i = 0; i <= nu; i++) b.box(x0 + t / 2 + i * U, y0, deep / 2 + 0.015, t, H, deep - 0.03, wood, 'flr'); for (let j = 0; j <= nv; j++) b.box(0, y0 + j * W - t / 2, deep / 2, w, t, deep, wood, 'ftd')
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const f = (k) => fleck(i * 13 + seed * 5 + k, j * 7 + seed), a = x0 + t + i * U, y = y0 + j * W + t / 2, u = U - t, r = u / 6.4; if (f(1) > full) continue
    if (f(2) > 0.9) { for (let k = 0; k < 4; k++) b.box(a + u / 2, y + k * 0.075, deep * 0.55, u * 0.8, 0.06, deep * 0.6, k % 2 ? 0x8a4c2c : 0x6d3c24, 'flt'); continue } // a stack of tablets
    const rows = 1 + floor(f(3) * 2.6); for (let k = 0; k < rows; k++) for (let m = 0; m < 3 - (k % 2); m++) { const x = a + r * 1.15 + m * r * 2.05 + (k % 2) * r, v = y + r + k * r * 1.78, z = deep * (0.78 + 0.2 * f(m + k * 3 + 9)); if (v + r > y + W - t) continue; const c = b.jit(PAPER[floor(f(m * 5 + k) * 4)], 0.05); rollEnd(b, x, v, z, r, c); b.quad([x - r, v, z - 0.16], [x - r * 0.0, v + r, z - 0.16], [x, v + r, z], [x - r, v, z], dim(c, 0.8)); b.quad([x, v + r, z - 0.16], [x + r, v, z - 0.16], [x + r, v, z], [x, v + r, z], c); if (f(m * 3 + k * 11 + 4) < tags) { const g = TAGS[floor(f(m + k * 2 + 20) * 5)]; b.quad([x - 0.035, v - 0.2, z + 0.03], [x + 0.035, v - 0.2, z + 0.03], [x + 0.035, v - 0.02, z + 0.015], [x - 0.035, v - 0.02, z + 0.015], g) } }
  }
  if (doors) for (const e of both) b.at(e * (w / 2 + 0.02), foot, deep, () => { const l = doors; b.box(e * l / 2, 0, 0, l, H, 0.05, wood, 'fblrt'); for (const v of [0.06, 0.53]) b.box((e * l) / 2, H * v, 0.03, l * 0.76, H * 0.4, 0.02, dim(wood, 1.35), 'f') }, -e * 0.3)
}
// Rolls standing in a basket or box of radius r, from y up: thin, uneven, leaning, the dark core showing.
export function rollsUp(b, r, y, { n = 7, seed = 1, long = 0.2 } = {}) { for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = r * 0.72 * Math.sqrt((i + 0.4) / n), l = long * (0.75 + 0.6 * fleck(i, seed)), w = 0.042 + 0.012 * fleck(i, seed + 2); b.at(sin(a) * q, y, cos(a) * q, () => b.lathe([[w, 0], [w, l], [w * 0.35, l], [0, l - 0.01]], 6, [PAPER[i % 4], 0xf6e4b8, 0x7a4a2c]), 0, 1, cos(a) * 0.16, -sin(a) * 0.16) } }
export function bookBox(b, r = 0.26, h = 0.42, { open = true, seed = 1 } = {}) { // a round box for carrying rolls, with a strap
  b.lathe([[r, 0, 0.8], [r, h]], 9, 0xa5592f); for (const v of [0.12, 0.78]) b.lathe([[r * 1.04, h * v], [r * 1.04, h * v + 0.05]], 9, V.oak)
  if (!open) { b.lathe([[r * 1.06, h], [r * 1.06, h + 0.07], [0, h + 0.09]], 9, V.wood); return }
  b.at(0, h - 0.06, 0, () => b.lathe([[r, 0], [0, 0]], 9, 0x4a2a1e)); rollsUp(b, r * 0.9, h - 0.08, { seed, n: 8 }); for (let i = 0; i < 6; i++) { const a = (i * tau) / 5 + seed, q = r * 0.62, x = sin(a) * q, z = cos(a) * q; if (i % 2) b.box(x, h + 0.02, z + 0.085, 0.05, 0.14, 0.01, TAGS[i % 5], 'f') }
}
export const scroll = (b, l = 0.4, r = 0.055, { color = V.papyrus, tie = V.tag } = {}) => { b.at(-l / 2, r, 0, () => { b.lathe([[0, 0], [r, 0], [r, l], [0, l]], 6, color); if (tie) b.lathe([[r * 1.12, l * 0.46], [r * 1.12, l * 0.56]], 6, tie) }, 0, 1, 0, -pi / 2) } // lying along x
export function tablet(b, w = 0.3, h = 0.4, { leaf = 2, wax = V.black, wood = V.pale } = {}) { // wax tablets laced together, lying open; the scratches show
  for (let i = 0; i < leaf; i++) b.at((i - (leaf - 1) / 2) * (w + 0.015), 0, 0, () => { b.box(0, 0, 0, w, 0.03, h, wood, 'fblrt'); slab(b, -w / 2 + 0.03, w / 2 - 0.03, -h / 2 + 0.03, h / 2 - 0.03, 0.034, wax); for (let k = 0; k < 4; k++) { const z = -h / 2 + 0.08 + (k * (h - 0.14)) / 4, l = (w - 0.1) * (0.6 + 0.4 * fleck(k, i + w)); slab(b, -w / 2 + 0.05, -w / 2 + 0.05 + l, z, z + 0.018, 0.038, 0xd8b98a) } })
}
export function sheet(b, map, u, v, w, h, { color = V.papyrus, lines = 5, seal, tilt = 0, o = 0.02, twoSided = false } = {}) { // one written page on a map, hanging from (u, v)
  const c = cos(tilt), s = sin(tilt), q = (x, y, e = 0) => map(u + x * c - y * s, v + x * s + y * c, o + e)
  b.both(() => {
    b.quad(q(-w / 2, -h), q(w / 2, -h), q(w / 2, 0), q(-w / 2, 0), color)
    for (const k of twoSided ? both : [1]) { const d = 0.012 * k, bar2 = (x, y, l, t, col) => b.quad(q(x * k, y - t, d), q((x + l) * k, y - t, d), q((x + l) * k, y + t, d), q(x * k, y + t, d), col); for (let i = 0; i < lines; i++) bar2(-w * 0.38, -h * (0.16 + (0.62 * i) / max(1, lines - 1)), w * (0.76 - (i === lines - 1 ? 0.4 : 0.16 * fleck(i, u))), 0.011, V.ink); if (seal) bar2(w * 0.12, -h * 0.9, w * 0.24, h * 0.055, seal) }
  })
}
// A cord from p to q with n letters pegged to it. gap: the index of an empty peg, or a list of them.
export function letterLine(b, p, q, n, { sag = 0.22, w = 0.34, h = 0.46, seed = 1, gap = -1, lines = 4 } = {}) {
  const l = hypot(q[0] - p[0], q[2] - p[2]), yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]), Y = (t) => lerp(p[1], q[1], t) - sag * 4 * t * (1 - t)
  b.at(p[0], 0, p[2], () => {
    const m = (u, v, o) => [u, v, o]; for (let i = 0; i < 8; i++) { const a = i / 8, c = (i + 1) / 8; b.both(() => b.quad([a * l, Y(a) - 0.014, 0], [c * l, Y(c) - 0.014, 0], [c * l, Y(c) + 0.014, 0], [a * l, Y(a) + 0.014, 0], 0x8a6a44)) }
    for (let i = 0; i < n; i++) { const t = (i + 0.7) / (n + 0.4), u = t * l, y = Y(t), k = fleck(i, seed); b.box(u, y - 0.05, 0, 0.035, 0.1, 0.05, V.pale, 'fblr'); if (![gap].flat().includes(i)) sheet(b, m, u, y, w * (0.8 + 0.4 * k), h * (0.78 + 0.5 * fleck(i, seed + 5)), { color: PAPER[floor(k * 4)], lines, seal: i % 3 === seed % 3 ? V.tag : 0, tilt: (k - 0.5) * 0.16, o: 0, twoSided: true }) }
  }, yaw)
}
// Signs of quick writing: hooks, strokes and dots, `cols` by `rows` of them in a frame [u0, u1, v0, v1] on a map. hot: the rows in red.
const SIGNS = [[[0.1, 0.8, 0.7, 0.8], [0.7, 0.8, 0.3, 0]], [[0.2, 0, 0.2, 0.9], [0.2, 0.9, 0.7, 0.6]], [[0, 0.2, 0.7, 0.8], [0.7, 0.8, 0.7, 0.2]], [[0.1, 0.5, 0.8, 0.5], [0.45, 0.9, 0.45, 0.1]], [[0.1, 0.9, 0.1, 0.2], [0.1, 0.2, 0.7, 0.2], [0.7, 0.2, 0.7, 0.55]], [[0, 0, 0.4, 0.9], [0.4, 0.9, 0.8, 0]], [[0.7, 0.9, 0.1, 0.55], [0.1, 0.55, 0.7, 0.1]], [[0, 0.7, 0.35, 0.2], [0.35, 0.2, 0.8, 0.9]], [[0.1, 0.1, 0.8, 0.1], [0.1, 0.6, 0.55, 0.9], [0.55, 0.9, 0.55, 0.1]], [[0.2, 0.9, 0.7, 0.45], [0.7, 0.45, 0.2, 0]]]
export function shorthand(b, map, [u0, u1, v0, v1], cols, rows, { seed = 1, ink = V.ink, hot = [], out = 0.03, thick = 0.028, full = 0.92 } = {}) {
  const U = (u1 - u0) / cols, W = (v1 - v0) / rows
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = fleck(i * 3 + seed, j * 5 + seed); if (k > full) continue; const x = u0 + U * (i + 0.15), y = v1 - W * (j + 0.85), s = [U * 0.72, W * 0.66]; for (const [a, c, d, e] of SIGNS[floor(k * 97) % SIGNS.length]) { const p = [x + a * s[0], y + c * s[1]], q = [x + d * s[0], y + e * s[1]], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (-(q[1] - p[1]) / l) * thick, ny = ((q[0] - p[0]) / l) * thick; b.both(() => b.quad(map(p[0] - nx, p[1] - ny, out), map(q[0] - nx * 0.6, q[1] - ny * 0.6, out), map(q[0] + nx * 0.6, q[1] + ny * 0.6, out), map(p[0] + nx, p[1] + ny, out), hot.includes(j) ? V.tag : ink)) } }
}
// The carved round mouth of a cistern, r wide and h high, garlands on its drum.
export function wellHead(b, r = 0.4, h = 0.68, { color = V.white } = {}) { b.lathe([[r * 1.12, 0, 0.8], [r * 1.12, 0.07], [r, 0.12], [r * 0.96, h - 0.14], [r * 1.1, h - 0.07], [r * 1.1, h], [r * 0.78, h], [r * 0.78, h - 0.3]], 14, color); b.at(0, h - 0.28, 0, () => b.lathe([[r * 0.78, 0], [0, 0]], 14, 0x24464c)); K.swags(b, K.arcOut(0, 0, r, 0), -pi * r, pi * r, 0.16, h * 0.5, { wide: (tau * r) / 5, color: V.stone, disc: V.stone, h: 0.025 }) }
export function ladder(b, h, reach, { w = 0.46, wood = V.pale } = {}) { for (const e of both) b.limb([(e * w) / 2, 0, reach], [(e * w) / 2, h, 0], 0.035, 0.03, wood, 4, false); const n = round(h / 0.36); for (let i = 1; i < n; i++) b.box(0, (h * i) / n - 0.02, reach * (1 - i / n), w, 0.045, 0.06, wood, 'fbt') }
export function inkwell(b) { b.lathe([[0.07, 0], [0.08, 0.1], [0.05, 0.12], [0, 0.1]], 7, [V.bronze, V.bronze, V.black]); b.limb([0.02, 0.06, 0], [0.2, 0.3, 0.05], 0.012, 0.01, V.pale, 3, false) }
export function deskLamp(b, s = 1) { b.at(0, 0, 0, () => { b.lathe([[0.1, 0], [0.13, 0.05], [0.04, 0.1], [0.04, 0.3], [0.13, 0.34], [0.14, 0.4], [0, 0.42]], 7, V.bronze); b.lit(1.6, () => b.at(0.12, 0.38, 0, () => b.lathe([[0.03, 0], [0.045, 0.06], [0, 0.18]], 5, C.flame))) }, 0, s) }

// ------------------------------------------------------------ green things
const BOX = [0x47683a, 0x5f8a44, 0x82a854], LAUREL = [0x35603a, 0x4d8042, 0x79a552]
export function clump(b, x, y, z, rx, ry, { tones = BOX, seed = 0, n = 6 } = {}) { // a rounded bush, 5 triangles a side
  if (!b.level) return b.at(x, y, z, () => b.lathe([[rx, -ry * 0.7], [0, ry]], 3, tones[1], 0, tau, seed))
  const L = [[-0.7, 0.6], [0, 1], [0.6, 0.72]], p = L.map(([v, r], j) => range(n).map((i) => { const a = ((i + (j % 2) / 2) / n) * tau + seed, q = r * (0.86 + 0.3 * fleck(i + seed, j + 1)); return [x + sin(a) * rx * q, y + ry * (v + 0.2 * (fleck(i, seed + j) - 0.5)), z + cos(a) * rx * q] })), top = [x, y + ry, z], t = (i, j) => tones[min(2, floor(fleck(i * 3 + seed, j) * 1.4 + j * 0.62))]
  for (let i = 0; i < n; i++) { const m = (i + 1) % n; for (const j of [0, 1]) { b.tri(p[j][i], p[j][m], p[j + 1][i], t(i, j), 0.8, 0.8, 1); b.tri(p[j][m], p[j + 1][m], p[j + 1][i], t(i + 9, j), 0.8, 1, 1) } b.tri(p[2][i], p[2][m], top, t(i, 2), 1, 1, 1.08) }
}
export function hedge(b, x0, x1, z0, z1, y, h, { tones = BOX, bay = 1.6 } = {}) { // clipped box, a little uneven on top
  if (!b.level) return b.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, tones[1], 'fblrt')
  const long = x1 - x0 > z1 - z0, n = max(1, round(max(x1 - x0, z1 - z0) / bay))
  for (let i = 0; i < n; i++) { const p = lerp(long ? x0 : z0, long ? x1 : z1, i / n), q = lerp(long ? x0 : z0, long ? x1 : z1, (i + 1) / n), H = h * (0.92 + 0.16 * fleck(i, x0 + z0)), c = b.jit(tones[1 + (i % 2)], 0.07); long ? b.box((p + q) / 2, y, (z0 + z1) / 2, q - p, H, z1 - z0, c) : b.box((x0 + x1) / 2, y, (p + q) / 2, x1 - x0, H, q - p, c) }
}
export function tub(b, x, y, z, { r = 0.34, h = 1.3, seed = 0, pot = V.terra, tones = LAUREL } = {}) { // a clipped laurel in a clay tub
  if (!b.level) return clump(b, x, y + h * 0.8, z, r, h * 0.7, { tones, seed })
  b.at(x, y, z, () => b.lathe([[r * 0.72, 0, 0.8], [r, 0.42], [r * 1.12, 0.5], [r * 0.8, 0.5], [0, 0.46]], 8, [pot, pot, pot, 0x6a4630]), seed); b.limb([x, y + 0.45, z], [x, y + h * 0.8, z], 0.045, 0.045, 0x7e4e32, 3, false); clump(b, x, y + h, z, r * 1.15, 0.5, { tones, seed })
}
export function cypress(b, x, y, z, h, { r = h * 0.12, seed = 0 } = {}) { if (b.level) b.limb([x, y, z], [x, y + h * 0.16, z], 0.11, 0.1, 0x7e4e32, 4, false); b.sway(0.03, () => b.at(x, y + h * 0.1, z, () => b.lathe(b.level ? [[r * 0.4, 0], [r, h * 0.16], [r * 0.9, h * 0.45], [r * 0.56, h * 0.72], [0, h * 0.92]] : [[r, 0], [0, h * 0.92]], b.level ? 7 : 4, b.level ? [0x3f5a30, 0x4a6836, 0x3f5a30, 0x537440].map((c) => b.jit(c, 0.07)) : 0x45602f), seed)) }
export const flower = (b, x, y, z, r, c) => b.at(x, y, z, () => b.lathe([[r, 0, 0.85], [0, r * 0.8, 1.1]], 4, c), fleck(x, z) * 3)

// ------------------------------------------------------------ painted vistas (Second Style, about 60-40 BC): a made-up portico on a podium, and through it sky, a round temple, colonnades running into the distance
// A flat disc or fan on a wall map: n corners, from angle a0 to a1.
const fan = (b, map, u, v, r, color, o, { n = 10, a0 = 0, a1 = tau, flat = 1 } = {}) => { for (let i = 0; i < n; i++) { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; b.tri(map(u, v, o), map(u + cos(p) * r, v + sin(p) * r * flat, o), map(u + cos(q) * r, v + sin(q) * r * flat, o), color) } }
// A painted column, shaded round, from v0 to v1, r half its width. twine: a colour for a leafy spiral.
export function paintedColumn(b, map, u, v0, v1, r, color, o = 0.04, { twine, trim = V.cream } = {}) {
  ;[0.6, 0.95, 1.14, 0.86].forEach((k, j) => pane(b, map, u - r + (j * r) / 2, u - r + ((j + 1) * r) / 2, v0 + r, v1 - r, o, dim(color, k)))
  pane(b, map, u - r * 1.45, u + r * 1.45, v0, v0 + r, o + 0.005, trim); b.quad(map(u - r, v1 - r * 2, o + 0.005), map(u + r, v1 - r * 2, o + 0.005), map(u + r * 1.6, v1, o + 0.005), map(u - r * 1.6, v1, o + 0.005), trim)
  if (twine) { const n = max(3, round((v1 - v0) / 0.55)); for (let i = 0; i < n; i++) { const y = v0 + r + ((v1 - v0 - 3 * r) * i) / n, h = (v1 - v0) / n, t = 0.05; b.quad(map(u - r, y, o + 0.006), map(u + r, y + h * 0.62, o + 0.006), map(u + r, y + h * 0.62 + t * 1.6, o + 0.006), map(u - r, y + t * 1.6, o + 0.006), twine) } }
}
// One opening into the distance, u0..u1 by v0..v1. scene: 'tholos' a round temple in a court of columns, 'sea' a harbour with a boat and a headland, 'grove' cypresses and a small shrine.
export function painting(b, map, u0, u1, v0, v1, scene = 'tholos', { sky = 0x8fcfd6, o = 0.012 } = {}) {
  const w = u1 - u0, h = v1 - v0, m = (u0 + u1) / 2, U = (t) => u0 + w * t, Y = (t) => v0 + h * t, q = (A, B, D, E, c, k = 0) => b.quad(map(U(A[0]), Y(A[1]), o + k), map(U(B[0]), Y(B[1]), o + k), map(U(D[0]), Y(D[1]), o + k), map(U(E[0]), Y(E[1]), o + k), c)
  b.quad(map(u0, v0, o), map(u1, v0, o), map(u1, v1, o), map(u0, v1, o), up(sky, 1.1), 1.22, 1.22, 0.86, 0.86)
  if (scene === 'sea') {
    q([0, 0], [1, 0], [1, 0.36], [0, 0.36], 0x3f9aa8, 0.004); q([0.0, 0.36], [0.46, 0.36], [0.3, 0.56], [0, 0.62], 0x9a86a0, 0.006); q([0.62, 0.36], [1, 0.36], [1, 0.47], [0.8, 0.46], 0xb59aa6, 0.005)
    q([0, 0], [1, 0], [1, 0.07], [0, 0.12], 0xd9b070, 0.008); for (const [a, y, l] of [[0.1, 0.18, 0.2], [0.5, 0.15, 0.3], [0.62, 0.27, 0.22], [0.2, 0.3, 0.16]]) q([a, y], [a + l, y], [a + l, y + 0.012], [a, y + 0.012], 0xbfe4e0, 0.01)
    q([0.04, 0.48], [0.22, 0.48], [0.22, 0.62], [0.04, 0.62], V.cream, 0.01); q([0.02, 0.62], [0.24, 0.62], [0.19, 0.69], [0.07, 0.69], V.terra, 0.011); for (let i = 0; i < 4; i++) q([0.055 + i * 0.045, 0.49], [0.078 + i * 0.045, 0.49], [0.078 + i * 0.045, 0.6], [0.055 + i * 0.045, 0.6], 0xa8705a, 0.012)
    q([0.52, 0.22], [0.8, 0.22], [0.86, 0.29], [0.47, 0.29], V.wine, 0.014); b.tri(map(U(0.665), Y(0.3), o + 0.015), map(U(0.86), Y(0.33), o + 0.015), map(U(0.665), Y(0.62), o + 0.015), V.cream); b.tri(map(U(0.65), Y(0.3), o + 0.015), map(U(0.65), Y(0.58), o + 0.015), map(U(0.5), Y(0.33), o + 0.015), V.ochre)
    return
  }
  const far = scene === 'grove' ? 0.3 : 0.26; q([0, 0], [1, 0], [1, far], [0, far], scene === 'grove' ? 0x93a75a : 0xe2c48c, 0.004)
  if (scene === 'grove') {
    q([0, far], [1, far], [0.8, far + 0.12], [0.2, far + 0.08], 0x8fa7a0, 0.003); q([0.36, 0], [0.64, 0], [0.54, far], [0.46, far], 0xe6cb90, 0.006)
    for (const [t, H, r] of [[0.12, 0.66, 0.075], [0.28, 0.5, 0.05], [0.74, 0.52, 0.05], [0.9, 0.7, 0.08]]) { const y = far - r * 1.2; b.quad(map(U(t) - w * r, Y(y + 0.05), o + 0.012), map(U(t), Y(y), o + 0.012), map(U(t) + w * r, Y(y + 0.05), o + 0.012), map(U(t), Y(y + H), o + 0.012), 0x3f6a44); b.tri(map(U(t), Y(y), o + 0.013), map(U(t) + w * r, Y(y + 0.05), o + 0.013), map(U(t), Y(y + H), o + 0.013), 0x2f5238) }
    q([0.42, far], [0.58, far], [0.58, far + 0.2], [0.42, far + 0.2], V.cream, 0.01); b.tri(map(U(0.39), Y(far + 0.2), o + 0.012), map(U(0.61), Y(far + 0.2), o + 0.012), map(U(0.5), Y(far + 0.3), o + 0.012), V.cinnabar); q([0.47, far], [0.53, far], [0.53, far + 0.14], [0.47, far + 0.14], 0x6a3a2c, 0.013)
    return
  }
  for (const e of both) { // colonnades that run into the picture
    const X = (t) => (e < 0 ? t : 1 - t), Q = (A, B, D, E, c, k) => (e < 0 ? q(A, B, D, E, c, k) : q(B, A, E, D, c, k))
    Q([X(0), 0.02], [X(0.27), 0.22], [X(0.27), 0.3], [X(0), 0.1], 0xc98a5c, 0.006); Q([X(0), 0.8], [X(0.27), 0.66], [X(0.27), 0.71], [X(0), 0.92], V.cream, 0.008); Q([X(0), 0.92], [X(0.27), 0.71], [X(0.27), 0.735], [X(0), 0.98], V.terra, 0.009)
    for (const [t, l] of [[0.045, 0.035], [0.125, 0.027], [0.19, 0.021], [0.24, 0.016]]) { const k = t / 0.27; q([X(t) - l / 2, lerp(0.1, 0.3, k)], [X(t) + l / 2, lerp(0.1, 0.3, k)], [X(t) + l / 2, lerp(0.8, 0.66, k)], [X(t) - l / 2, lerp(0.8, 0.66, k)], dim(V.cream, 1 - 0.15 * k), 0.012) }
  }
  q([0.33, far - 0.05], [0.67, far - 0.05], [0.67, far + 0.02], [0.33, far + 0.02], V.cream, 0.014); q([0.36, far + 0.02], [0.64, far + 0.02], [0.64, far + 0.36], [0.36, far + 0.36], 0xa45a48, 0.012)
  for (let i = 0; i < 6; i++) { const t = [0.355, 0.4, 0.46, 0.54, 0.6, 0.645][i], l = [0.022, 0.028, 0.034, 0.034, 0.028, 0.022][i]; q([t - l / 2, far + 0.02], [t + l / 2, far + 0.02], [t + l / 2, far + 0.36], [t - l / 2, far + 0.36], i < 4 ? V.cream : dim(V.cream, 0.84), 0.016) }
  q([0.325, far + 0.36], [0.675, far + 0.36], [0.675, far + 0.42], [0.325, far + 0.42], V.ochre, 0.018); b.tri(map(U(0.31), Y(far + 0.42), o + 0.018), map(m, Y(far + 0.42), o + 0.018), map(m, Y(far + 0.6), o + 0.018), V.terra); b.tri(map(m, Y(far + 0.42), o + 0.018), map(U(0.69), Y(far + 0.42), o + 0.018), map(m, Y(far + 0.6), o + 0.018), dim(V.terra, 0.8)); fan(b, map, m, Y(far + 0.62), w * 0.025, V.ochre, o + 0.02, { n: 6 })
}
// A whole wall of it: podium, gilded columns, coloured screens by turns with openings, a cornice, masks and garlands. scenes: what the open bays show, by turns; bay: metres to a bay; closed: colours of the screens;
// stage: true gives it a stage front, with a door in the middle bay and broken pediments over the open ones. holes: from holesIn; a bay with a hole in it is left plain.
export function vista(b, map, u0, u1, y0, h, { holes = [], bay = 2.3, scenes = ['tholos', 'sea', 'grove'], closed = [V.cinnabar, 0x2f6a72], columns = 0xe2a63e, twine = 0x5f8a44, foot = V.wine, field = 0xf0d49a, stage = false, seed = 0 } = {}) {
  K.skin(b, map, u0, u1, y0, y0 + h, up(field), { holes, du: 2.6, dv: 2.4, vary: 0.015 })
  const pod = min(1.0, h * 0.24), top = h * 0.8, parts = clear(u0, u1, holes, y0 + pod, y0 + top, 0.32)
  for (const [p, q] of clear(u0, u1, holes, y0, y0 + pod, 0.28)) { pane(b, map, p, q, y0, y0 + pod, 0.015, up(foot)); pane(b, map, p, q, y0 + pod, y0 + pod + 0.1, 0.035, V.cream); const n = max(1, round((q - p) / 1.15)); for (let i = 0; i < n; i++) pane(b, map, lerp(p, q, (i + 0.12) / n), lerp(p, q, (i + 0.88) / n), y0 + 0.16, y0 + pod - 0.12, 0.022, up([foot, columns][i % 2], i % 2 ? 0.8 : 1.4)) }
  let k = seed
  for (const [p, q] of parts) {
    let n = max(1, round((q - p) / bay)); if (stage && n % 2 === 0) n++; const w = (q - p) / n, y = y0 + pod + 0.1, t = y0 + top
    for (let i = 0; i < n; i++, k++) {
      const a = p + w * i + (i ? 0.17 : 0.03), c = p + w * (i + 1) - (i < n - 1 ? 0.17 : 0.03), m = (a + c) / 2, mid = stage && i === (n - 1) / 2; if (c - a < 0.4) continue
      if (mid) { pane(b, map, a, c, y, t, 0.012, up(V.cinnabar)); pane(b, map, m - 0.62, m + 0.62, y, t - 0.5, 0.025, V.ochre); pane(b, map, m - 0.5, m + 0.5, y, t - 0.62, 0.03, 0x5a2a20); for (const e of both) for (const [r, s] of [[0.06, 0.46], [0.54, 0.93]]) pane(b, map, m + e * 0.25 - 0.18, m + e * 0.25 + 0.18, lerp(y, t - 0.62, r), lerp(y, t - 0.62, s), 0.035, 0x8a4a2c); continue }
      if (k % 2 === 0) { painting(b, map, a, c, y, t, scenes[(k >> 1) % scenes.length]); for (const e of both) pane(b, map, (e < 0 ? a : c - 0.09), (e < 0 ? a + 0.09 : c), y, t, 0.036, V.wine) }
      else { pane(b, map, a, c, y, t, 0.012, V.ochre); pane(b, map, a + 0.08, c - 0.08, y + 0.08, t - 0.62, 0.02, up(b.jit(closed[(k >> 1) % closed.length], 0.03), 1.05)); pane(b, map, a, c, t - 0.62, t - 0.54, 0.026, V.cream); pane(b, map, a + 0.08, c - 0.08, t - 0.5, t - 0.06, 0.02, up(0x3a5f6a)); const v = (y + t) / 2 - 0.2; maskFace(b, map, m, v, min(0.24, (c - a) * 0.2), k >> 1); K.swags(b, map, a + 0.1, c - 0.1, v + 0.28, 0.42, { wide: c - a, color: 0x7f9a44, disc: V.ochre, h: 0.05 }) }
    }
    for (let i = 0; i <= n; i++) paintedColumn(b, map, min(q - 0.12, max(p + 0.12, p + w * i)), y0 + pod + 0.1, t, 0.12, columns, 0.045, { twine: i % 2 ? twine : V.cinnabar })
    if (stage) for (let i = 0; i < n; i += 2) { const a = p + w * i, c = a + w, m = (a + c) / 2, g = min(0.42, y0 + h - t - 0.36); for (const e of both) b.tri(...(e < 0 ? [map(a, t + 0.3, 0.055), map(m - 0.16, t + 0.3, 0.055), map(m - 0.16, t + 0.3 + g * 0.8, 0.055)] : [map(m + 0.16, t + 0.3, 0.055), map(c, t + 0.3, 0.055), map(m + 0.16, t + 0.3 + g * 0.8, 0.055)]), V.ochre) }
  }
  for (const [p, q] of clear(u0, u1, holes, y0 + top, y0 + top + 0.3, 0.02)) { pane(b, map, p, q, y0 + top, y0 + top + 0.1, 0.05, V.cream); pane(b, map, p, q, y0 + top + 0.1, y0 + top + 0.24, 0.045, up(0x2f6a72)); pane(b, map, p, q, y0 + top + 0.24, y0 + top + 0.32, 0.06, V.cream); const n = round((q - p) / 0.3); for (let i = 0; i < n; i++) pane(b, map, lerp(p, q, (i + 0.25) / n), lerp(p, q, (i + 0.7) / n), y0 + top + 0.13, y0 + top + 0.21, 0.052, V.ochre) }
}
// A painted theatre mask. kind: 0 laughing, 1 weeping, 2 a bearded slave of comedy
export function maskFace(b, map, u, v, r, kind = 0) {
  const k = kind % 3, skin = [0xf0c890, 0xf6e4c4, 0xd9804a][k], hair = [0x7a3a22, 0x3a2a2a, 0xa8321f][k], o = 0.045
  fan(b, map, u, v + r * 0.16, r * 1.1, hair, o, { n: 9, flat: 1.12 }); fan(b, map, u, v, r * 0.84, skin, o + 0.008, { n: 9, flat: 1.12 })
  for (const e of both) { fan(b, map, u + e * r * 0.34, v + r * 0.2, r * 0.17, 0x33211c, o + 0.014, { n: 5 }); b.quad(map(u + e * r * 0.34 - r * 0.24, v + r * (0.44 + (k === 1 ? e * -0.1 : 0)), o + 0.014), map(u + e * r * 0.34 + r * 0.24, v + r * (0.44 + (k === 1 ? e * 0.1 : 0)), o + 0.014), map(u + e * r * 0.34 + r * 0.22, v + r * 0.54, o + 0.014), map(u + e * r * 0.34 - r * 0.22, v + r * 0.54, o + 0.014), hair) }
  if (k === 1) fan(b, map, u, v - r * 0.62, r * 0.36, 0x4a1c16, o + 0.014, { n: 6, a0: 0, a1: pi }); else fan(b, map, u, v - r * 0.24, r * 0.46, 0x4a1c16, o + 0.014, { n: 6, a0: pi, a1: tau })
  if (k === 2) fan(b, map, u, v - r * 0.62, r * 0.42, hair, o + 0.012, { n: 6, a0: pi, a1: tau, flat: 1.4 })
}

// ------------------------------------------------------------ the smaller houses of the hill: outer walls, the top of a hall, soot, scaffolds, a plane tree
import { oldFace, dado, pier } from './parts.js'
// An outer wall that looks along s (see side), from a to c in model coordinates and y0 to y1, with the real openings of `gaps` left out, small windows (casement() at model coordinates) and a painted foot.
// foot: the foot's colour, or null; high: its height; line: the line over it; base: the floor's height. Far away one plain wall with dark openings.
export function outerWall(b, gaps, s, at, a, c, y0, y1, color, wins = [], { foot = 0x9c5a44, high = 1.05, line = V.stone, base = 0.325, dark = 0x5a3022 } = {}) {
  const map = side(s, at), hs = holesIn(gaps, s, at, a, c, base).sort((p, q) => p[0] - q[0]), [u0, u1] = span(s, a, c), list = wins.map((w) => { const [p] = span(s, w.u0, w.u1); return { ...w, u0: p, u1: p + w.u1 - w.u0 } }), low = foot !== null && y0 < 0.1
  const part = (p, q, v0, v1, own = []) => { if (q - p < 0.03 || v1 - v0 < 0.03) return; const m = (p + q) / 2, F = [(u, v, h) => map(u + m, v, h), q - p]; oldFace(b, F, v0, v1, color, own.map((w) => ({ ...w, u0: w.u0 - m, u1: w.u1 - m })), { flag: 0, foot: v0 < 0.1 ? 0.8 : 1, step: 4 }); if (low && v0 < 0.1) b.level ? dado(b, F, 0, high, foot, [], line) : pane(b, map, p, q, 0, high, 0.05, foot) }
  if (!b.level) { part(u0, u1, y0, y1, list); for (const [p, q, v0, v1] of hs) pane(b, map, p, q, max(0, v0), v1, 0.07, dark); return }
  let p = u0; for (const h of hs) { part(p, h[0], y0, y1, list.filter((w) => w.u0 > p && w.u1 < h[0])); part(h[0], h[1], max(y0, h[3]), y1, list.filter((w) => w.v0 > h[3] && w.u0 > h[0] && w.u1 < h[1])); if (h[2] > 0) part(h[0], h[1], y0, h[2]); p = h[1] } part(p, u1, y0, y1, list.filter((w) => w.u0 > p))
}
// Dressed stone round the outer corner at (x, z); sx, sz: the ways its two faces look.
export const cornerStones = (b, x, z, top, sx, sz, { w = 0.62, color = V.tufa } = {}) => { if (b.level) for (const [s, at, a, c] of [[sz > 0 ? 'f' : 'b', z, sx > 0 ? x - w : x, sx > 0 ? x : x + w], [sx > 0 ? 'r' : 'l', x, sz > 0 ? z - w : z, sz > 0 ? z : z + w]]) pier(b, side(s, at), ...span(s, a, c), 0, top, color, 0.06) }
// The top of a hall [x0, x1, z0, z1] with an opening in its roof: the ceiling on beams, the wall behind the beam ends up to the boards, and the lining of the opening up to yi, the foot of the roof's inner slopes.
export function hallTop(b, [x0, x1, z0, z1], open, top, yi, { crown = 0xd9bd8c, lining = V.cream, ...o } = {}) {
  for (const [d, at, a, c] of [['f', z0, x0, x1], ['b', z1, x0, x1], ['r', x0, z0, z1], ['l', x1, z0, z1]]) pane(b, side(d, at), ...span(d, a, c), top - 0.02, top + 0.24, 0.01, crown)
  hallCeiling(b, [x0, x1, z0, z1], open, top, o)
  for (const [s, at, a, c] of [['f', open[2], open[0], open[1]], ['b', open[3], open[0], open[1]], ['r', open[0], open[2], open[3]], ['l', open[1], open[2], open[3]]]) pane(b, side(s, at), ...span(s, a, c), top - 0.02, yi + 0.1, 0, lining)
}
// What the open roof shows of a hall while its rooms are away: floor, pool, walls, ceiling. For `shut` pieces.
export function hallGhost(b, r, open, water, y, top, yi, { floor: ground = 0xf1e2bd, wall = 0xc98a5a, foot = 0x5a2f2c, rim } = {}) {
  if (!b.level) { slab(b, r[0], r[1], r[2], r[3], y, ground); if (water) slab(b, ...water, y + 0.12, V.water); return }
  b.lit(0.25, () => slab(b, r[0], r[1], r[2], r[3], y - 0.01, ground)); if (water) pool(b, water, y, rim || {})
  for (const [s, at, a, c] of [['f', r[2], r[0], r[1]], ['b', r[3], r[0], r[1]], ['r', r[0], r[2], r[3]], ['l', r[1], r[2], r[3]]]) { const m = side(s, at), q = span(s, a, c); b.lit(0.25, () => pane(b, m, ...q, y, top, 0, wall)); pane(b, m, ...q, y, y + 0.9, 0.01, foot) }
  hallTop(b, r, open, top, yi)
}
// Soot on a wall map: black from v0 up to a ragged line [[u, v], ...], with a brown edge that runs `halo` higher.
export function soot(b, map, v0, pts, { color = 0x2a2422, edge = 0x7d6250, halo = 0.3, h = 0.03, holes = [] } = {}) { // holes: [u0, u1, low, top] left clear
  const at = (u) => { const i = max(1, pts.findIndex((p) => p[0] >= u)), [p, q] = [pts[i - 1], pts[i]]; return lerp(p[1], q[1], (u - p[0]) / (q[0] - p[0] || 1)) }, line = [...pts, ...holes.flatMap((q) => [q[0], q[1]]).filter((u) => u > pts[0][0] && u < pts.at(-1)[0]).map((u) => [u, at(u)])].sort((p, q) => p[0] - q[0])
  for (const [c, k, o] of b.level ? [[edge, halo, h], [color, 0, h + 0.015]] : [[color, 0, 0.07]]) for (let i = 0; i < line.length - 1; i++) { const [p, q] = [line[i], line[i + 1]], m = (p[0] + q[0]) / 2, w = holes.find((r) => m > r[0] && m < r[1]), y = w ? max(v0, w[3]) : v0; if (q[0] - p[0] < 0.01) continue; if (min(p[1], q[1]) + k > y) b.quad(map(p[0], y, o), map(q[0], y, o), map(q[0], q[1] + k, o), map(p[0], p[1] + k, o), c); if (w && w[2] > v0) b.quad(map(p[0], v0, o), map(q[0], v0, o), map(q[0], w[2], o), map(p[0], w[2], o), c) }
}
// The same line worked out: from u0 to u1, about `low` high, with a tongue `high` over the middle of each opening [u, width].
export const sootLine = (u0, u1, low, high, openings = [], { n = 9, seed = 1 } = {}) => [...range(n + 1).map((i) => [lerp(u0, u1, i / n), low + 0.7 * (fleck(i, seed) - 0.5)]).filter(([u]) => !openings.some(([c, w]) => abs(u - c) < w * 0.62)), ...openings.flatMap(([c, w], i) => [[c - w * 0.62, low + 0.1], [c - w * 0.42, lerp(low, high, 0.62)], [c - w * 0.1, high - 0.25], [c + w * 0.12, high + 0.3 * fleck(i, seed)], [c + w * 0.4, lerp(low, high, 0.5)], [c + w * 0.62, low]])].sort((p, q) => p[0] - q[0])
// The tongue of soot a fire leaves over an opening: dark at its foot (u, v), fading up and to the sides into the wall's own `color`, w wide and h high. k: how dark at the foot; from: its foot's width as a part of w.
export function plume(b, map, u, v, w, h, color, { k = 0.1, seed = 1, from = 0.62, o = 0.035 } = {}) {
  const n = b.level ? 8 : 4, m = b.level ? 5 : 3, top = (s) => h * (1 - 0.62 * abs(s) ** 1.7) * (0.82 + 0.3 * fleck(round(s * 40), seed)), P0 = (i, j) => { const s = (2 * i) / n - 1, t = j / m, x = u + ((s * w) / 2) * lerp(from, 1, sin(min(1, t * 1.7) * pi / 2)) * (1 - 0.35 * t * t) + 0.12 * t * sin(t * 5 + seed); return [map(x, v + top(s) * t, b.level ? o : 0.07), min(0.97, k + (0.97 - k) * min(1, abs(s) ** 3 + t ** 2.5))] }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = P0(i, j), B = P0(i + 1, j), D = P0(i + 1, j + 1), E = P0(i, j + 1); b.quad(A[0], B[0], D[0], E[0], color, A[1], B[1], D[1], E[1]) }
}
// A builders' scaffold on a wall map from u0 to u1: two rows of poles, cross ties and plank floors at the heights `lifts`, rising `over` above the last. near, reach: how far its two rows stand off the wall. ladder: [u, lift it climbs to]
export function scaffold(b, map, u0, u1, lifts, { near = 0.16, reach = 1.0, bay = 2.2, over = 1.05, wood = V.pale, ladder: climb, y = 0 } = {}) {
  const n = max(1, round((u1 - u0) / bay)), top = lifts.at(-1) + over, thick = b.level ? 0.075 : 0.11
  for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), lean = 0.05 * (fleck(i, u0) - 0.5); for (const h of b.level ? [near, reach] : [reach]) b.limb(map(u, y, h), map(u + lean, top + 0.35 * fleck(i, h), h), thick, thick * 0.85, b.level ? b.jit(wood, 0.08) : wood, b.level ? 5 : 3, false); if (b.level) for (const v of lifts) b.limb(map(u, v - 0.1, near - 0.12), map(u, v - 0.1, reach + 0.25), 0.055, 0.05, V.wood, 4) }
  for (const v of lifts) {
    const rail = (h, w) => b.limb(map(u0 - 0.25, v + w, h), map(u1 + 0.25, v + w, h), 0.05, 0.045, V.wood, b.level ? 4 : 3, b.level > 0); rail(reach, -0.02); if (b.level) { rail(near, -0.02); rail(reach, 0.92) }
    const m = b.level ? 3 : 1, P0 = (u, h, o) => map(u, v + o, h); for (let j = 0; j < m; j++) { const p = lerp(near, reach, j / m) + (b.level ? 0.02 : 0), q = lerp(near, reach, (j + 1) / m) - (b.level ? 0.02 : 0), c = b.level ? b.jit(0xd0a068, 0.08) : 0xd0a068; b.quad(P0(u0 - 0.15, q, 0.07), P0(u1 + 0.15, q, 0.07), P0(u1 + 0.15, p, 0.07), P0(u0 - 0.15, p, 0.07), c); b.quad(P0(u0 - 0.15, p, 0.02), P0(u1 + 0.15, p, 0.02), P0(u1 + 0.15, q, 0.02), P0(u0 - 0.15, q, 0.02), dim(c, 0.6)); if (j === m - 1) b.quad(P0(u0 - 0.15, q, 0.02), P0(u1 + 0.15, q, 0.02), P0(u1 + 0.15, q, 0.07), P0(u0 - 0.15, q, 0.07), dim(c, 0.8)) }
  }
  for (let i = 0; i < n; i++) { const p = lerp(u0, u1, i / n), q = lerp(u0, u1, (i + 1) / n), v0 = i % 2 ? lifts[0] : y + 0.1, v1 = i % 2 ? top - 0.2 : lifts[0]; b.limb(map(p, v0, reach + 0.07), map(q, v1, reach + 0.07), b.level ? 0.045 : 0.09, b.level ? 0.045 : 0.09, V.wood, b.level ? 4 : 3, false) }
  if (climb && b.level) { const [u, k] = climb, v = lifts[k] + 0.8, foot = k ? lifts[k - 1] + 0.07 : y; for (const e of both) b.limb(map(u + e * 0.22, foot, reach * 0.95 + (k ? 0 : 0.25)), map(u + e * 0.22, v, reach * 0.55), 0.035, 0.03, V.pale, 4, false); const r = round((v - foot) / 0.38); for (let i = 1; i < r; i++) { const t = i / r, h = lerp(reach * 0.95 + (k ? 0 : 0.25), reach * 0.55, t); bar(b, map, u - 0.22, lerp(foot, v, t), u + 0.22, lerp(foot, v, t), 0.045, h + 0.03, V.wood, h - 0.02) } }
}
// A great plane tree in winter: pale trunk with bark falling off in flakes, heavy limbs, the last dry leaves in russet clouds. h: its height; r: half its width.
export function planeTree(b, x, y, z, h, r, { tones = [0x9a5228, 0xc4742e, 0xe0a050], seed = 1, girth = 0.72, leaf = 1 } = {}) { // leaf: under 1, a thinner crown
  const bark = 0xd9c9a0, fork = h * 0.34, far = !b.level
  b.at(x, y, z, () => {
    if (far) b.lathe([[girth * 1.4, 0], [girth, fork]], 4, bark)
    else { // the bark lies in the trunk's own faces: ragged flakes in three close tones
      const n = 10, m = 9, tone = [0xdccda6, 0xcdbd93, 0xbdac82], R = (t) => girth * (t < 0.12 ? lerp(1.5, 1.04, t / 0.12) : lerp(1.04, 0.92, t)), pt = (i, j) => { const e = j > 0 && j < m ? 1 : 0, a = ((i + 0.6 * e * (fleck((i + n) % n, j) - 0.5) + (j % 2) / 2) * tau) / n, t = min(1, max(0, (j + 0.5 * e * (fleck(j, (i + n) % n) - 0.5)) / m)); return [sin(a) * R(t), t * fork, cos(a) * R(t)] }, paint = (i, j) => tone[min(2, floor(2.9 * (0.62 * fleck(floor(i / 2), floor(j / 2) + seed) + 0.38 * fleck(i, j + 7))))]
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, A = pt(i, j), B = pt(k, j), D = pt(i, j + 1), E = pt(k, j + 1); if (j % 2) { b.tri(A, B, E, paint(i, j)); b.tri(A, E, D, paint(i + 20, j)) } else { b.tri(A, B, D, paint(i, j)); b.tri(B, E, D, paint(i + 20, j)) } }
    }
    const tip = [], arms = 7; for (let i = 0; i < arms; i++) { const a = (i * tau) / arms + seed, k = 0.62 + 0.2 * fleck(i, seed), p = [sin(a) * girth * 0.4, fork - 0.3, cos(a) * girth * 0.4], q = [sin(a) * r * 0.4, h * (0.5 + 0.07 * fleck(i, 2)), cos(a) * r * 0.4], e = [sin(a + 0.2) * r * k, h * (0.62 + 0.16 * fleck(i, 4)), cos(a + 0.2) * r * k]; if (!far) { b.limb(p, q, girth * 0.42, girth * 0.27, bark, 6, false); b.limb(q, e, girth * 0.27, girth * 0.1, 0xc9b88c, 5, false); b.limb(q, [e[0] * 0.55, h * 0.84, e[2] * 0.55], girth * 0.2, girth * 0.07, 0xc9b88c, 4, false); b.limb(e, [e[0] * 1.3, e[1] + 0.9, e[2] * 1.3], girth * 0.09, 0.02, 0xb7a676, 3, false) } else if (i % 2 === 0) b.limb([0, fork - 0.4, 0], e, girth * 0.5, girth * 0.24, bark, 3, false); tip.push([e[0] * 1.08, e[1] + 0.15, e[2] * 1.08, r * (0.27 + 0.07 * fleck(i, 6))]); if (i % 2 === 0) tip.push([e[0] * 0.5, h * 0.84, e[2] * 0.5, r * 0.32]) }
    tip.push([0, h * 0.9, 0, r * 0.34]); b.sway(0.03, () => { for (const [i, [a, v, c, w]] of tip.entries()) far ? b.at(a, v, c, () => b.lathe([[0, -w * 0.7], [w * 1.3, 0], [0, w * 0.85]], 5, tones[1 + (i % 2)], 0, tau, i)) : clump(b, a, v, c, w * 1.05 * leaf, w * 0.72 * leaf, { tones, seed: i + seed, n: 7 }) })
    if (!far) b.sway(0.05, () => { for (const [i, [a, v, c, w]] of tip.entries()) for (let j = 0; j < 1; j++) { const t = i * 2.1 + j * 3, p = [a + sin(t) * w * 0.7, v - w * 0.45, c + cos(t) * w * 0.7], l = 0.35 + 0.4 * fleck(i, j); b.box(p[0], p[1] - l, p[2], 0.025, l, 0.025, 0x7a5a42, 'fblr'); b.blob(p[0], p[1] - l, p[2], 0.1, 0.1, 0.1, 0x8a5a34, 4) } }) // seed balls
  })
}
const blend = (a, c, t) => { const p = rgb(a), q = rgb(c); return p.map((v, i) => v + (q[i] - v) * t) }
// A smooth line through points, cut into steps of about `step` metres.
export function curve(pts, step = 0.17) {
  const out = [], P0 = (i) => pts[min(pts.length - 1, max(0, i))]
  for (let i = 0; i < pts.length - 1; i++) { const [p, q, r, s] = [P0(i - 1), P0(i), P0(i + 1), P0(i + 2)], n = max(1, round(hypot(...q.map((v, k) => r[k] - v)) / step)); for (let j = 0; j < n; j++) { const t = j / n; out.push(q.map((v, k) => 0.5 * (2 * v + (r[k] - p[k]) * t + (2 * p[k] - 5 * v + 4 * r[k] - s[k]) * t * t + (3 * v - p[k] - 3 * r[k] + s[k]) * t ** 3))) } }
  return [...out, pts.at(-1)]
}
// A garland along points: a thin green stem of uneven thickness, a pair of leaves at each step, a flower every `gap` steps (0: none), and a loose string at its end.
export function garland(b, pts, { step = 0.17, tones = [0x5f7a34, 0x7d9a40, 0x4f6a30], flowers = [V.cream], gap = 3, string = 0.35, size = 0.15, thick = 1 } = {}) {
  const l = curve(pts, step), r = (i) => thick * (0.05 + 0.04 * fleck(i, pts.length))
  for (let i = 0; i < l.length - 1; i++) {
    const p = l[i], q = l[i + 1], d = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1, t = q.map((v, k) => (v - p[k]) / d), n = abs(t[1]) > 0.8 ? [0, 0, 1] : [t[2], 0, -t[0]], m = hypot(...n) || 1
    b.limb(p, q, r(i), r(i + 1), tones[i % 2], 3, false)
    b.both(() => { for (const e of both) { const w = size * (0.8 + 0.5 * fleck(i, e + 3)), o = (f, s, y) => p.map((v, k) => v + t[k] * f * w + (e * n[k] * s * w) / m + (k === 1 ? y * w : 0)); b.tri(o(-0.1, 0.2, 0.25), o(0.75, 0.5, 0.3), o(0.6, 1.25, 0.45), tones[(i + (e > 0 ? 1 : 0)) % tones.length]) } })
    if (gap && i % gap === 1) flower(b, p[0], p[1] + r(i) * 0.6, p[2], 0.075, flowers[floor(i / gap) % flowers.length])
  }
  if (string) { const p = l.at(-1), q = l.at(-3) || l[0], w = 0.02; b.both(() => b.quad([p[0], p[1], p[2] - w], [p[0], p[1], p[2] + w], [p[0] + (p[0] - q[0]) * string * 2, p[1] - 0.02, p[2] + (p[2] - q[2]) * string + w], [p[0] + (p[0] - q[0]) * string * 2, p[1] - 0.02, p[2] + (p[2] - q[2]) * string - w], 0xb99a63)) }
}
// A flat shape on a floor, always facing up, whichever way its corners run.
export const lying = (b, p, q, r, s, c) => ((q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) > 0 ? b.quad(p, q, r, s, c) : b.quad(s, r, q, p, c))
// Something spilt on a floor along points [x, z, half width]: darkest in the middle, melting into the floor's colour at its edge.
export function spill(b, pts, y, color, ground, { n = 4 } = {}) {
  const l = curve(pts, 0.16), k = l.length - 1
  for (let j = 0; j < n; j++) { const c = blend(ground, color, (j + 1) / n), o = l.map(([x, z, w], i) => { const [p, q] = [l[max(0, i - 1)], l[min(k, i + 1)]], d = hypot(q[0] - p[0], q[1] - p[1]) || 1, end = min(1, ((min(i, k - i) + 0.02) / (2 + j * 0.7)) ** 0.6), v = (e) => max(0.004, w * end * (1 - (j / n) * 0.72) * (0.85 + 0.3 * fleck(i, e + 2))), s = [(q[1] - p[1]) / d, -(q[0] - p[0]) / d]; return [-1, 1].map((e) => [x + s[0] * e * v(e), y + j * 0.003, z + s[1] * e * v(e)]) }); for (let i = 0; i < k; i++) lying(b, o[i][0], o[i][1], o[i + 1][1], o[i + 1][0], c) }
}
// The roof of a wing [x0, x1] that runs back from z1 into a taller building: hipped at the front, no eave at the back. end(y): how far back it reaches at height y. left, right: whether it hangs over on that side. bright: newer, clearer tiles.
export function wingRoof(b, x0, x1, z1, y, { rise = 0.34, out = 0.42, pitch = 1.3, row = 1.8, end = () => 0, left = true, right = true, bright = 1 } = {}) {
  const c = (x0 + x1) / 2, S = (x1 - x0) / 2 + out, Y = (t) => y - out * rise + S * rise * t, zf = (t) => z1 + out - S * t, from = { [-1]: left ? 0 : out / S, 1: right ? 0 : out / S }, X = (k, t) => c + k * S * (1 - max(t, from[k])), tone = TILES.map((q) => dim(q, bright))
  const face = (map, long) => b.tiles(map, max(2, round(long / pitch)), max(1, round(hypot(S, S * rise) / row)), tone, { cover: 0.44, high: 0.12, vary: 0.09 })
  if (!b.level) { const f = dim(0xc65c36, bright), h = 0.14; for (const k of both) { const t = from[k], p = [X(k, t), Y(t) + h, zf(t)], q = [X(k, t), Y(t) + h, end(Y(t))], r = [c, Y(1) + h, end(Y(1))], s = [c, Y(1) + h, zf(1)]; b.both(() => b.quad(p, q, r, s, f)) } b.both(() => b.tri([X(-1, from[-1]), Y(0) + h, zf(0)], [X(1, from[1]), Y(0) + h, zf(0)], [c, Y(1) + h, zf(1)], dim(f, 0.94))); return }
  for (const k of both) { const far = end(Y(1)), L = zf(0) - far; face((u, s, h) => { const t = lerp(from[k], 1, s), g = k > 0 ? 1 - u : u; return [c + k * S * (1 - t), Y(t) + 0.08 + h, min(zf(t), max(end(Y(t)), far + L * g))] }, L) }
  face((u, s, h) => [max(X(-1, 0), min(X(1, 0), c + max(-S * (1 - s), min(S * (1 - s), S * (2 * u - 1))))), Y(s) + 0.08 + h, zf(s)], 2 * S)
  ridge(b, [c, Y(1) + 0.05, end(Y(1))], [c, Y(1) + 0.05, zf(1)])
  for (const k of both) for (let i = 0; i < 4; i++) { const p = (j) => { const t = lerp(from[k], 1, j / 4); return [c + k * S * (1 - t), Y(t) + 0.13, zf(t)] }; b.limb(p(i), p(i + 1), 0.21, 0.17, b.jit(dim(0xf08a52, bright), 0.07), 5, !i) }
  const raft = (n, at, yaw) => { for (let i = 0; i <= n; i++) { const [x, z] = at(i / n); b.at(x, y - out * rise * 0.5 - 0.12, z, () => b.box(0, 0, 0, 0.13, 0.14, out, V.wood, 'flrd'), yaw, 1, Math.atan(rise)) } }
  raft(round((x1 - x0) / 1.4), (t) => [lerp(x0 + 0.1, x1 - 0.1, t), z1 + out * 0.45], 0); for (const [k, on] of [[-1, left], [1, right]]) if (on) raft(round((z1 - end(Y(0))) / 1.5), (t) => [k > 0 ? x1 + out * 0.45 : x0 - out * 0.45, lerp(z1 - 0.1, end(Y(0)) + 0.2, t)], (k * pi) / 2)
}
// Ivy over a wall map from u0 to u1, thick and uneven, clipped clean round the holes [u0, u1, v0, v1]. top(u): how high it has climbed; low(u): where it starts. Leaves stand out from it near by; the far version keeps the shape.
export function ivy(b, map, u0, u1, top, { holes = [], low = () => 0, tones = [0x2f5a30, 0x3d6e36, 0x4c8040, 0x376432], leaf = [0x5d9448, 0x78ac54, 0x47793c], cell = 0.62, deep = 0.3, seed = 1 } = {}) {
  const near = b.level > 0, g = near ? cell : 1.7, H = range(9).reduce((m, i) => max(m, top(lerp(u0, u1, i / 8))), 0) + 0.5
  const cuts = (a, c, l) => { const e = [a, ...l.filter((v) => v > a + 0.05 && v < c - 0.05), c].sort((p, q) => p - q), o = [a]; for (let i = 0; i < e.length - 1; i++) { const n = max(1, round((e[i + 1] - e[i]) / g)); for (let j = 1; j <= n; j++) o.push(lerp(e[i], e[i + 1], j / n)) } return o.filter((v, i) => !i || v - o[i - 1] > 0.02) }
  const us = cuts(u0, u1, holes.flatMap((h) => [h[0], h[1]])), vs = cuts(0, H, holes.flatMap((h) => [h[2], h[3]])), inside = (u, v) => holes.some((h) => u > h[0] && u < h[1] && v > h[2] && v < h[3]), edge = (u, v) => holes.some((h) => u > h[0] - 0.01 && u < h[1] + 0.01 && v > h[2] - 0.01 && v < h[3] + 0.01)
  const on = (i, j) => { if (i < 0 || j < 0 || i >= us.length - 1 || j >= vs.length - 1) return false; const u = (us[i] + us[i + 1]) / 2, v = (vs[j] + vs[j + 1]) / 2; return !inside(u, v) && vs[j] < top(u) - (near ? 0.1 : 0.25) && v > low(u) }
  const pt = (i, j, h) => { const u = us[i], v = vs[j], fix = edge(u, v), k = near && !fix ? 0.32 * g : 0, rim = [[i, j], [i - 1, j], [i, j - 1], [i - 1, j - 1]].some(([p, q]) => !on(p, q) && !(q < 0)); return map(i && i < us.length - 1 ? u + k * (fleck(i + seed, j) - 0.5) : u, min(max(top(u) + (near ? 0.45 * (fleck(i, seed + 4) - 0.5) : 0), 0.3), v + (j ? k * (fleck(i, j + seed) - 0.5) : 0)), h ?? (rim ? (fix ? 0.17 : 0.09) : 0.12 + deep * fleck(i * 3 + seed, j * 5))) }
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) { if (!on(i, j)) continue; const f = fleck(i + seed * 3, j), A = pt(i, j), B = pt(i + 1, j), C2 = pt(i + 1, j + 1), D = pt(i, j + 1), c = tones[floor(f * tones.length) % tones.length], e = tones[floor(fleck(j, i + seed) * tones.length) % tones.length]
    if (f > 0.5) { b.tri(A, B, C2, c, 0.88, 0.88, 1.05); b.tri(A, C2, D, e, 0.88, 1.05, 1.05) } else { b.tri(A, B, D, c, 0.88, 0.88, 1.05); b.tri(B, C2, D, e, 0.88, 1.05, 1.05) }
    if (!near) continue
    for (const [di, dj, p, q] of [[-1, 0, [i, j + 1], [i, j]], [1, 0, [i + 1, j], [i + 1, j + 1]], [0, 1, [i + 1, j + 1], [i, j + 1]]]) if (!on(i + di, j + dj)) b.quad(pt(...p, 0), pt(...q, 0), pt(...q), pt(...p), dim(c, 0.7)) // its thickness, where it was cut
    const n = f > 0.35 ? 2 : 1; for (let k = 0; k < n; k++) { const u = lerp(us[i], us[i + 1], 0.2 + 0.6 * fleck(i + k * 7, j + seed)), v = lerp(vs[j], vs[j + 1], 0.25 + 0.6 * fleck(j + k * 5, i + seed)), w = 0.13 + 0.09 * fleck(i, j + k), a = 0.9 * (fleck(i + k, j * 3) - 0.5), h = 0.16 + deep * 0.85, q = (x, y, o) => map(u + (x * cos(a) - y * sin(a)) * w, v + (x * sin(a) + y * cos(a)) * w, h + o); b.quad(q(0, -1.3, 0.1), q(0.95, 0.15, -0.02), q(0, 0.85, -0.06), q(-0.95, 0.15, -0.02), leaf[floor(fleck(i * 5 + k, j) * leaf.length) % leaf.length]) }
  }
}
// Far versions only: the light of the door lamps on the wall round a door w wide and h high, seen at dusk.
export function doorGlow(b, map, u, w, h, color, { y = 0, o = 0.075 } = {}) {
  if (b.level) return
  for (const [k, p, q] of [[0.1, 1.5, 1.0], [0.28, 0.7, 0.55]]) b.lit(k, () => { for (const e of both) pane(b, map, min(u + (e * w) / 2, u + e * (w / 2 + p)), max(u + (e * w) / 2, u + e * (w / 2 + p)), y, y + h + q, o, color); pane(b, map, u - w / 2, u + w / 2, y + h, y + h + q, o, color); o += 0.015 })
}
