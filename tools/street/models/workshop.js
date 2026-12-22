// The fabrica, where things are made by hand: a smith, a carpenter and a potter for the city lots, and a coppersmith for joined rows. Sources and guesses: sources/workshop.md
import { P, C, dim, pi, lamp, faces, pitched, lean, awning, wallLamp, fleck, bar, casement as win, door, oldFace, dado, patch, timbered, pier, rope } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const RAW = 0xb07c4c, TILE = 0xc9653a, TUFA = 0xb9925f, TUFA2 = 0xa67c4e, SKIN = 0xc9814f, HAIR = 0x3a1f1c, INK = 0x33211c, WICKER = 0xc08b46, LEATHER = 0x8c4a2a
const IRON = 0x5b5a5e, IRON2 = 0x7d7c80, SOOT = 0x3b2a26, COAL = 0x2f2628, HOT = 0xff7a24, BRICK = 0xc4683f, CLAY = 0xcf7a4a, WET = 0x9a6a4c, SLIP = 0xa98a74, DRY = 0xecd2ae, PINE = 0xe0ad62, PINE2 = 0xc98f4a, CURL = 0xf0cd8c
const COPPER = 0xd8703a, COPPER2 = 0xee9550, BRASS = 0xe9b040, SEA = 0x2f8fa3, WATER = 0x3f93a0

// ---------------------------------------------------------------- walls, as in the fullonica
const part = ([map], u0, u1) => [(u, v, h) => map(u + (u0 + u1) / 2, v, h), u1 - u0]
const shift = (q, m) => ({ ...q, u0: q.u0 - m, u1: q.u1 - m })
// A storey with wide bays [u0, u1] left open up to `top`; other openings go in `holes`.
function broken(b, F, v0, v1, top, bays, holes, o = {}) {
  let u = -F[1] / 2
  for (const [a, c] of [...bays, [F[1] / 2, 0]]) {
    if (a - u > 0.02) oldFace(b, part(F, u, a), v0, top, P.plaster, holes.filter((q) => q.u0 >= u && q.u1 <= a && q.v0 < top).map((q) => shift(q, (u + a) / 2)), o)
    u = c
  }
  oldFace(b, F, top, v1, P.plaster, holes.filter((q) => q.v0 >= top), o)
}
// The inside of an open bay: x, front z, width, floor, height, depth.
function room(b, x, z, w, v0, h, D, { back = 0xc98f5e, side = 0xb07850, floor = 0xcfa884, glow = 0, step = 0 } = {}) {
  if (glow) return b.lit(glow, () => room(b, x, z, w, v0, h, D, { back, side, floor, step }))
  const a = x - w / 2, c = x + w / 2, t = v0 + h, e = z - D
  b.quad([a, v0, z], [a, v0, e], [a, t, e], [a, t, z], side); b.quad([c, v0, e], [c, v0, z], [c, t, z], [c, t, e], side)
  b.quad([a, v0, e], [c, v0, e], [c, t, e], [a, t, e], back); b.quad([a, t, e], [c, t, e], [c, t, z], [a, t, z], dim(side, 0.7))
  b.quad([a, v0, z], [c, v0, z], [c, v0, e], [a, v0, e], floor); if (v0 > step) b.quad([a, step, z], [c, step, z], [c, v0, z], [a, v0, z], P.travertine)
}
const flat = (b, x, z, w, y0, y1, c, glow = 0) => b.lit(glow, () => b.quad([x - w / 2, y0, z], [x + w / 2, y0, z], [x + w / 2, y1, z], [x - w / 2, y1, z], c))
function lintel(b, x, z, w, y, t = 0.28) { b.box(x, y - 0.012, z + 0.06, w + 0.5, t + 0.012, 0.3, P.wood, b.level ? 'fltrd' : 'f') }
// A wall that stands by itself with a coping of tile, from (x0, z0) to (x1, z1).
function low(b, x0, z0, x1, z1, h, t = 0.3) {
  const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, () => {
    if (!b.level) return b.flag(1, () => b.box(0, 0, 0, l, h + 0.1, t, P.plaster, 'fbt'))
    b.flag(1, () => b.box(0, 0, 0, l, h, t, P.plaster, 'fblr'))
    const n = b.fine ? Math.max(1, Math.round(l / 0.9)) : 1
    for (let i = 0; i < n; i++) b.box(-l / 2 + (l * (i + 0.5)) / n, h, 0, l / n - (b.fine ? 0.03 : 0), 0.1, t + 0.14, b.fine ? b.jit(TILE, 0.09) : TILE, b.fine ? 'fblrtd' : 'fblrt')
  }, yaw)
}
const ground = (b, x0, x1, z0, z1, y = 0.03, c = 0xdcb394) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
const shade = (b, x, z, w, y, reach, drop) => { if (b.level) return awning(b, x, z, w, y, reach, drop); for (const i of [-1, 0, 1]) { const q = () => b.both(() => b.quad([x + (i - 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y, z], [x + (i - 0.5) * w / 3, y, z], i ? 0xffffff : P.linen)); i ? b.flag(3, q) : q() } }
// A ragged stain on the ground or a wall map: soot, sawdust, spilt clay.
function stain(b, map, u, v, w, h, c, o = 0.02) { if (!b.level) return; const n = b.fine ? 9 : 6, q = (i) => { const a = (i * tau) / n, k = 0.75 + 0.35 * fleck(u + (i % n), v); return map(u + Math.cos(a) * w * k * 0.5, v + Math.sin(a) * h * k * 0.5, o) }; for (let i = 0; i < n; i++) b.tri(map(u, v, o), q(i), q(i + 1), c) }
const onGround = (u, v, h) => [u, 0.03 + h, -v]
// A gate of planks between (x, z) - w/2 and + w/2, facing front and back.
function gate(b, x, z, w, h) { if (!b.level) return b.box(x, 0, z, w, h, 0.1, P.wood, 'fb'); b.box(x, 0.05, z, w - 0.04, h, 0.1, P.wood, 'fblrt'); if (b.fine) for (const y of [0.35, h - 0.4]) b.box(x, y, z, w - 0.1, 0.12, 0.16, IRON, 'fbt') }
// A counter in an open bay; goods(at) puts things on it and on the wall behind. at: { H top of the counter, Z its middle, B back wall, map }
function shop(b, x, z, w, { v0 = 0.1, h = 2.65, D = 1.9, hue = P.red, line = C.gold, back = 0xc98f5e, goods, far = [P.ochre] } = {}) {
  const Z = z - 0.32, H = 1.1
  if (b.fine) room(b, x, z, w, v0, h, D, { back }); else flat(b, x, z - 0.02, w, v0, v0 + h, 0x7a4a2e, 1.5)
  lintel(b, x, z, w, v0 + h)
  if (!b.level) { flat(b, x, z + 0.04, w, 0, H, hue); return far.forEach((c, i) => flat(b, x + (i - (far.length - 1) / 2) * (w / far.length), z + 0.06, (w / far.length) * 0.7, H, H + 0.4, c)) }
  if (!b.fine) { b.box(x, 0, z + 0.02, w, H - 0.12, 0.1, hue, 'f'); b.box(x, H - 0.12, Z + 0.02, w, 0.12, 0.86, P.travertine, 'ft') }
  else {
    b.box(x, v0, Z, w, H - 0.12 - v0, 0.66, hue, 'fb')
    for (const s of [-1, 0, 1]) { const m = x + (s * w) / 3, e = w / 6 - 0.12; for (const [p, q, y, t] of [[-e, e, 0.42, 0.46], [-e, e, 0.82, 0.86], [-e, -e + 0.04, 0.42, 0.86], [e - 0.04, e, 0.42, 0.86]]) b.quad([m + p, y, Z + 0.345], [m + q, y, Z + 0.345], [m + q, t, Z + 0.345], [m + p, t, Z + 0.345], line) }
    b.box(x, H - 0.12, Z + 0.02, w, 0.12, 0.86, P.travertine, 'fbtd')
  }
  goods({ H, Z, B: z - D, map: b.fine ? (u, v, q) => [x + u, v, z - D + q] : (u, v, q) => [x + u, v, z - 0.02 + q * 0.3] })
}

// ---------------------------------------------------------------- people at work
// 2.2 m tall, facing +z. L, R: where the hands are. sit: on a stool. hold(): what is in the hands, in the same frame.
function man(b, x, y, z, ry, { L = [-0.18, 1.24, 0.46], R = [0.18, 1.24, 0.46], c = 0xb5623a, hair = HAIR, sit = false, apron = 0, s = 1, hold } = {}) {
  if (!b.level) return
  const o = sit ? -0.24 : 0, hands = [L, R]
  b.at(x, y, z, () => {
    if (sit) b.box(0, 0, -0.02, 0.5, 0.42, 0.46, P.oak, b.fine ? 'fblr' : 'fb')
    if (hold && b.fine) hold()
    if (!b.fine) { b.box(0, 0.62 + o, 0, 0.6, 0.86, 0.42, c, 'fblr'); b.box(0, 1.48 + o, 0, 0.5, 0.4, 0.46, SKIN, 'fblr'); b.box(0, 1.84 + o, 0, 0.58, 0.32, 0.54, hair, 'fblrt'); if (!sit) b.box(0, 0, 0, 0.34, 0.65, 0.2, SKIN, 'fb'); for (const [i, h] of hands.entries()) b.both(() => { const S = i ? 1 : -1; b.quad([S * 0.36, 1.2 + o, 0], [h[0] + S * 0.06, h[1] - 0.06, h[2]], [h[0] - S * 0.06, h[1] + 0.06, h[2]], [S * 0.24, 1.38 + o, 0], SKIN) }); return }
    for (const t of both) {
      if (sit) { b.limb([t * 0.13, 0.5, 0.05], [t * 0.2, 0.52, 0.46], 0.14, 0.11, c, 5, false); b.limb([t * 0.2, 0.55, 0.45], [t * 0.2, 0.08, 0.46], 0.105, 0.085, SKIN, 5, false) } else b.limb([t * 0.15, 0.08, 0], [t * 0.15, 0.8, 0], 0.1, 0.13, SKIN, 5, false)
      b.box(t * (sit ? 0.2 : 0.15), 0, sit ? 0.52 : 0.05, 0.2, 0.12, 0.34, P.oak, 'fblrt')
    }
    const t = b.jit(c, 0.05)
    b.at(0, o, 0, () => b.lathe(sit ? [[0.36, 0.66, 0.8], [0.31, 0.98], [0.35, 1.02], [0.36, 1.32], [0.17, 1.5]] : [[0.4, 0.58, 0.8], [0.31, 0.98], [0.35, 1.02], [0.36, 1.32], [0.17, 1.5]], 7, [t, P.wood, t, t]), 0, [1, 1, 0.74])
    if (apron) b.quad([-0.24, 0.52 + o, 0.33], [0.24, 0.52 + o, 0.33], [0.17, 1.34 + o, 0.285], [-0.17, 1.34 + o, 0.285], apron, 0.85, 0.85, 1, 1)
    for (const [i, h] of hands.entries()) { const S = i ? 1 : -1, a = [S * 0.3, 1.38 + o, 0], up = h[1] > 1.6 + o, e = [(a[0] + h[0]) / 2 + S * 0.13, (a[1] + h[1]) / 2 - (up ? 0 : 0.12), (a[2] + h[2]) / 2 + (up ? 0.1 : -0.02)]; b.limb(a, e, 0.13, 0.1, t, 5, false); b.limb(e, h, 0.085, 0.08, SKIN, 5, true) }
    b.at(0, o, 0, () => {
      b.lathe([[0.15, 1.44, 0.7], [0.27, 1.58], [0.28, 1.86], [0.2, 1.96]], 7, SKIN, 0, tau, pi / 7)
      for (const [k, y0, r0, y1, r1] of [[0, 1.78, 0.29, 1.92, 0.35], [0.45, 1.92, 0.36, 2.1, 0.27]]) b.lathe([[r0, y0, 0.75], [r1, y1, 1.1]], 7, hair, 0, tau, k); b.lathe([[0.28, 2.09], [0, 2.2]], 7, hair, 0, tau, 0.45); b.box(0, 1.56, -0.2, 0.46, 0.36, 0.16, hair, 'blr')
      for (const t of both) b.box(t * 0.1, 1.7, 0.262, 0.06, 0.08, 0.02, INK, 'f'); b.box(0, 1.6, 0.28, 0.07, 0.1, 0.07, dim(SKIN, 0.9), 'flrt')
    })
  }, ry, s)
}

// ---------------------------------------------------------------- small things, drawn cheaply
// A flat strip on a wall map (2 triangles), and a disc.
const strip = (b, map, u0, v0, u1, v1, t, h, c) => { const l = Math.hypot(u1 - u0, v1 - v0) || 1, x = (-(v1 - v0) / l) * t / 2, y = ((u1 - u0) / l) * t / 2; b.quad(map(u0 - x, v0 - y, h), map(u1 - x, v1 - y, h), map(u1 + x, v1 + y, h), map(u0 + x, v0 + y, h), c) }
const disc = (b, map, u, v, r, h, c, n = b.fine ? 8 : 5, k = 1) => { const q = (i) => map(u + Math.sin((i * tau) / n) * -r, v + Math.cos((i * tau) / n) * r, h); for (let i = 1; i < n - 1; i++) b.tri(q(0), q(i), q(i + 1), c, k, k, k) }
// Iron tools hung on a wall, about s x 0.7 m each.
function tool(b, map, u, v, kind, s = 1, h = 0.05) {
  const S = (a, c, d, e, t, col) => strip(b, map, u + a * s, v + c * s, u + d * s, v + e * s, t * s, h, col)
  if (!b.fine) return S(0, -0.35, 0, 0.3, kind === 'sickle' ? 0.24 : 0.14, IRON2)
  if (kind === 'hammer') { S(0, -0.42, 0, 0.25, 0.08, PINE2); S(-0.19, 0.24, 0.19, 0.24, 0.19, IRON2) }
  if (kind === 'axe') { S(0, -0.42, 0, 0.3, 0.08, PINE2); b.quad(map(u, v + 0.12 * s, h + 0.01), map(u + 0.3 * s, v, h + 0.01), map(u + 0.3 * s, v + 0.38 * s, h + 0.01), map(u, v + 0.28 * s, h + 0.01), IRON2) }
  if (kind === 'tongs') { S(-0.11, -0.45, 0.05, 0.1, 0.06, IRON2); S(0.11, -0.45, -0.05, 0.1, 0.06, IRON2); S(0.05, 0.1, -0.08, 0.32, 0.06, IRON2); S(-0.05, 0.1, 0.08, 0.32, 0.06, IRON2) }
  if (kind === 'sickle') { S(0, -0.42, 0, -0.14, 0.08, PINE2); const q = [[0, -0.14], [-0.2, 0.06], [-0.18, 0.28], [0.04, 0.36], [0.22, 0.22]]; for (let i = 0; i < 4; i++) S(...q[i], ...q[i + 1], 0.09 - i * 0.014, IRON2) }
  if (kind === 'knife') { S(0, -0.35, 0, -0.1, 0.08, PINE2); S(0, -0.1, 0, 0.3, 0.11, IRON2) }
  if (kind === 'hoe') { S(0, -0.45, 0, 0.3, 0.07, PINE2); S(-0.14, 0.2, 0.14, 0.2, 0.24, IRON2) }
  if (kind === 'chisel') { S(0, 0.05, 0, 0.3, 0.1, PINE2); S(0, -0.3, 0, 0.05, 0.06, IRON2) }
  if (kind === 'key') { S(0, -0.25, 0, 0.12, 0.06, BRASS); S(0, -0.22, 0.14, -0.22, 0.1, BRASS); disc(b, map, u, v + 0.2 * s, 0.1 * s, h, BRASS, 6) }
  if (kind === 'saw') { S(-0.34, 0, 0.34, 0, 0.13, IRON2); S(-0.36, -0.1, -0.36, 0.32, 0.07, PINE2); S(0.36, -0.1, 0.36, 0.32, 0.07, PINE2); S(-0.36, 0.28, 0.36, 0.28, 0.035, P.rope); S(0, 0, 0, 0.28, 0.05, PINE2) }
}
// A rail of tools along a wall map from u0 to u1, hung at v.
function rail(b, map, u0, u1, v, kinds, s = 1) {
  if (!b.level) return
  strip(b, map, u0, v + 0.36 * s, u1, v + 0.36 * s, 0.12, 0.04, P.wood)
  kinds.forEach((k, i) => tool(b, map, u0 + ((u1 - u0) * (i + 0.5)) / kinds.length, v, k, s))
}
// Turned pots. kind: 0 jar, 1 bowl, 2 jug, 3 beaker.
const SHAPES = [[[0.11, 0, 0.75], [0.21, 0.2], [0.17, 0.36], [0.13, 0.4], [0.17, 0.46]], [[0.08, 0, 0.75], [0.2, 0.13], [0.23, 0.2]], [[0.1, 0, 0.75], [0.18, 0.18], [0.08, 0.36], [0.12, 0.46]], [[0.09, 0, 0.75], [0.13, 0.12], [0.12, 0.26]]]
function pot(b, x, y, z, s, kind = 0, c = CLAY, lite = 0) {
  if (!b.level) return
  const q = SHAPES[kind], t = q.at(-1), n = lite ? 5 : 6
  if (!b.fine) return b.at(x, y, z, () => b.lathe([[q[1][0], q[0][1], 0.85], [t[0], t[1]], [0, t[1], 0.5]], 3, c), fleck(x, z) * 3, s)
  b.at(x, y, z, () => { b.lathe(lite > 1 ? [q[0], q[1], t] : lite && q.length > 4 ? [q[0], q[1], q[3], t] : q, n, c); b.lathe([[t[0] * 0.98, t[1] - 0.002, 0.5], [0, t[1] - 0.03, 0.42]], n, c); if (kind === 2 && !lite) b.both(() => b.quad([0.09, 0.42, -0.02], [0.24, 0.36, -0.02], [0.19, 0.18, -0.02], [0.15, 0.3, -0.02], c)) }, fleck(x, z) * 3, s)
}
// An amphora with a pointed foot, plainer than the kit's: axis along +y, 1.05 tall.
function jarOf(b, x, y, z, s, c, ry = 0, rx = 0, rz = 0) { b.at(x, y, z, () => { b.lathe(b.fine ? [[0, 0], [0.19, 0.3], [0.21, 0.6], [0.075, 0.8], [0.095, 1.05], [0, 1.0]] : [[0, 0], [0.2, 0.5], [0.08, 0.82], [0.09, 1.05]], b.fine ? 5 : 4, c); if (b.fine) for (const t of both) b.both(() => b.quad([t * 0.08, 1.0, 0], [t * 0.2, 0.94, 0], [t * 0.17, 0.68, 0], [t * 0.12, 0.76, 0], c)) }, ry, s, rx, rz) }
function basket(b, x, z, s, fill, heap = 0.16, y = 0) { if (b.level) b.at(x, y, z, () => b.lathe(b.fine ? [[0.3, 0, 0.75], [0.4, 0.3], [0.47, 0.5], [0.4, 0.52], [0.22, 0.5 + heap * 0.7], [0, 0.5 + heap]] : [[0.3, 0], [0.45, 0.5], [0, 0.5 + heap]], b.fine ? 8 : 5, b.fine ? [WICKER, dim(WICKER, 0.86), WICKER, fill, fill] : [WICKER, fill]), 0, s) }
// Fire: a bed of coals, r wide, with tongues of flame.
function fire(b, x, y, z, rx, rz, tongues = 4, h = 0.5) {
  b.lit(1.7, () => {
    if (!b.level) return b.quad([x - rx, y + 0.12, z + rz], [x + rx, y + 0.12, z + rz], [x + rx, y + 0.12, z - rz], [x - rx, y + 0.12, z - rz], HOT)
    b.at(x, y, z, () => b.lathe([[1, 0], [0.62, 0.13], [0, 0.17]], b.fine ? 9 : 5, [0xc63a18, HOT]), 0, [rx, 1, rz])
    if (b.fine) for (const i of range(9)) { const a = i * 2.4, r = 0.25 + 0.6 * fleck(i, x); b.box(x + Math.cos(a) * rx * r, y + 0.05, z + Math.sin(a) * rz * r, 0.13, 0.1, 0.12, i % 3 ? COAL : C.flame, 'flrt', a) }
    for (const i of range(b.fine ? tongues : 2)) { const a = i * 2.1 + 0.6, k = 0.45 * (i ? 1 : 0), H = h * (1 - 0.4 * fleck(i, z)); b.at(x + Math.cos(a) * rx * k, y + 0.08, z + Math.sin(a) * rz * k, () => b.lathe([[0.1, 0], [0.12, H * 0.3], [0, H]], 4, [C.ember, C.flame]), a) }
  })
}
// A cart wheel lying flat with its middle at (0, 0, 0): felloe, spokes, hub; tyre: colour of the iron round it, or null.
function wheel(b, R, tyre = null, spokes = 8) {
  const t = 0.09, r = R - 0.17, n = b.fine ? 14 : 8, Q = (a, q, y) => [Math.sin(a) * q, y, Math.cos(a) * q]
  if (!b.level) return
  for (const i of range(n)) { const a = (i * tau) / n, c = ((i + 1) * tau) / n, k = b.fine && i % 2 ? PINE2 : dim(PINE2, 0.92); b.quad(Q(a, R, t), Q(c, R, t), Q(c, r, t), Q(a, r, t), k); b.quad(Q(a, R, -t), Q(c, R, -t), Q(c, R, t), Q(a, R, t), tyre ?? dim(PINE2, 0.8)); if (b.fine) { b.quad(Q(c, r, -t), Q(a, r, -t), Q(a, r, t), Q(c, r, t), dim(PINE2, 0.7)); b.quad(Q(c, R, -t), Q(a, R, -t), Q(a, r, -t), Q(c, r, -t), dim(PINE2, 0.75)) } }
  for (const i of range(b.fine ? spokes : 4)) { const a = ((i + 0.5) * tau) / spokes, X = [Math.cos(a) * 0.05, -Math.sin(a) * 0.05]; if (b.fine) b.limb(Q(a, 0.12, 0), Q(a, r + 0.02, 0), 0.055, 0.045, P.pale, 4, false); else for (const s of both) b.both(() => b.quad([s * Q(a, 0.1, 0)[0] - X[0], 0, s * Q(a, 0.1, 0)[2] - X[1]], [s * Q(a, 0.1, 0)[0] + X[0], 0, s * Q(a, 0.1, 0)[2] + X[1]], [s * Q(a, r, 0)[0] + X[0], 0, s * Q(a, r, 0)[2] + X[1]], [s * Q(a, r, 0)[0] - X[0], 0, s * Q(a, r, 0)[2] - X[1]], P.pale)) }
  b.lathe([[0.09, -0.2], [0.15, -0.1], [0.15, 0.1], [0.09, 0.22], [0, 0.22]], b.fine ? 7 : 4, [IRON, P.wood, IRON, IRON])
}
// An anvil on an oak block, its two horns along x. hot: a glowing bar on it.
function anvil(b, x, z, ry = 0, hot = true, s = 1) {
  if (!b.level) return
  b.at(x, 0, z, () => {
    b.lathe([[0.4, 0], [0.36, 0.55], [0, 0.55]], b.fine ? 8 : 5, [P.oak, P.pale]); if (b.fine) b.lathe([[0.4, 0.34], [0.39, 0.42]], 8, IRON)
    b.box(0, 0.55, 0, 0.34, 0.22, 0.24, IRON, 'fblr'); b.box(0, 0.75, 0, 0.6, 0.2, 0.32, IRON2, b.fine ? 'fblrtd' : 'fblrt')
    if (b.fine) for (const t of both) b.limb([t * 0.28, 0.87, 0], [t * 0.62, 0.92, 0], 0.09, 0.015, IRON2, 5, false)
    if (hot) b.lit(1.8, () => b.box(0, 0.95, 0.02, 0.5, 0.07, 0.1, C.flame, 'fblrt', 0.4))
    if (hot && b.fine) b.lit(1.8, () => { for (const i of range(9)) { const a = i * 2.4, r = 0.25 + 0.4 * fleck(i, 3), y = 1.05 + 0.5 * fleck(i, 8); b.both(() => b.tri([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r + 0.05, y + 0.02, Math.sin(a) * r], [Math.cos(a) * (r + 0.09), y + 0.09, Math.sin(a) * (r + 0.09)], C.flame)) } })
  }, ry, s)
}
// Hammer in local coordinates, from hand p to head q.
const hammer = (b, p, q, big = 1) => { b.limb(p, q, 0.035, 0.035, PINE2, 4, false); b.at(...q, () => b.box(0, -0.09 * big, 0, 0.17 * big, 0.18 * big, 0.36 * big, IRON2, 'fblrtd')) }
// Leather bellows along +x, nozzle at x = 0, on a frame: two pear-shaped boards with a fold of hide between.
function bellows(b, x, y, z, ry = 0, L = 1.35) {
  if (!b.level) return
  const O = [[0, 0.07], [-0.28, 0.12], [-0.75, 0.36], [-1.15, 0.34], [-L, 0.12]]
  b.at(x, y, z, () => {
    if (!b.fine) { b.box(-L * 0.6, 0.1, 0, L * 0.8, 0.45, 0.6, LEATHER, 'fblrt'); return b.box(-L * 0.6, -y, 0, 0.9, y + 0.1, 0.4, P.wood, 'fblr') }
    const lo = (p, s) => [p[0], 0.06, p[1] * s], mid = (p, s) => [p[0], 0.1 - p[0] * 0.17, p[1] * s * 0.82], hi = (p, s) => [p[0], 0.14 - p[0] * 0.38, p[1] * s]
    b.both(() => { for (let i = 0; i < 4; i++) { const p = O[i], q = O[i + 1]; b.quad(hi(p, 1), hi(q, 1), hi(q, -1), hi(p, -1), P.pale); b.quad(lo(p, 1), lo(q, 1), lo(q, -1), lo(p, -1), P.wood); for (const s of both) { b.quad(lo(p, s), lo(q, s), mid(q, s), mid(p, s), LEATHER); b.quad(mid(p, s), mid(q, s), hi(q, s), hi(p, s), dim(LEATHER, 0.75)) } } })
    b.limb([-0.05, 0.1, 0], [0.45, 0.02, 0], 0.07, 0.04, IRON, 5); b.limb([-L + 0.05, 0.62, 0], [-L - 0.3, 0.74, 0], 0.04, 0.04, P.wood, 4)
    for (const p of [-0.35, -1.0]) for (const s of both) b.box(p, -y, s * 0.24, 0.12, y + 0.08, 0.12, P.wood, 'fblr'); b.box(-0.68, -0.02, 0, 1.1, 0.09, 0.58, P.wood, 'fblrtd')
  }, ry)
}
// Four flat sides rising from a rectangle to a smaller one: a hood.
function taper(b, x, z, w0, d0, y0, w1, d1, y1, c, dz = 0) { const A = (s, t) => [x + (s * w0) / 2, y0, z + (t * d0) / 2], B = (s, t) => [x + (s * w1) / 2, y1, z + dz + (t * d1) / 2]; for (const [p, q] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) b.quad(A(...p), A(...q), B(...q), B(...p), c, 0.8, 0.8, 1, 1) }
// Coursed blocks on a box; plain when not near.
function blocks(b, x, y, z, w, h, d, sides = 'fblr', c = TUFA, row = 0.42, long = 0.8) {
  if (!b.fine) return b.box(x, y, z, w, h, d, c, sides)
  const F = faces(x, z, w, d), n = Math.max(1, Math.round(h / row))
  for (const k of sides) { const [map, len] = F[k], m = Math.max(1, Math.round(len / long)); for (const j of range(n)) for (const i of range(m + (j % 2))) { const L = len / m, a = Math.max(-len / 2, -len / 2 + (i - (j % 2) / 2) * L), e = Math.min(len / 2, -len / 2 + (i + 1 - (j % 2) / 2) * L); b.quad(map(a, y + (h * j) / n, 0), map(e, y + (h * j) / n, 0), map(e, y + (h * (j + 1)) / n, 0), map(a, y + (h * (j + 1)) / n, 0), b.jit(j % 2 ? TUFA2 : c, 0.13)) } }
}
// A chimney of rubble and plaster, capped with two leaning tiles.
function chimney(b, x, z, w, y0, y1) {
  b.flag(1, () => b.box(x, y0, z, w, y1 - y0, w, P.plaster, 'fblr')); b.box(x, y1, z, w + 0.16, 0.14, w + 0.16, TILE, b.level ? 'fblrtd' : 'fblrt')
  if (!b.level) return
  b.quad([x - w * 0.36, y1 + 0.145, z + w * 0.36], [x + w * 0.36, y1 + 0.145, z + w * 0.36], [x + w * 0.36, y1 + 0.145, z - w * 0.36], [x - w * 0.36, y1 + 0.145, z - w * 0.36], SOOT)
  b.both(() => { for (const s of both) b.quad([x + s * w * 0.5, y1 + 0.14, z + w * 0.5], [x + s * w * 0.5, y1 + 0.14, z - w * 0.5], [x, y1 + 0.55, z - w * 0.5], [x, y1 + 0.55, z + w * 0.5], s > 0 ? TILE : dim(TILE, 1.12)) })
  if (b.fine) { const F = faces(x, z, w, w); for (const k of 'fr') stain(b, F[k][0], 0, y1 - 0.3, w * 0.8, 0.55, 0x8a6a58, 0.015) }
}
// The god's head with his felt cap, as on the cupids' furnace in the house of the Vettii.
function vulcan(b, x, y, z, s = 1) {
  if (!b.level) return
  const g = 0xd9a441
  b.at(x, y, z, () => { if (!b.fine) return b.lathe([[0.2, 0], [0.24, 0.35], [0, 0.72]], 5, g); b.lathe([[0.13, 0, 0.7], [0.23, 0.12, 0.8], [0.21, 0.32], [0.24, 0.36]], 8, [0xa8622e, g, 0xa8622e]); b.lathe([[0.26, 0.36], [0.2, 0.56], [0, 0.74]], 8, 0xc2503a); b.box(0, 0.22, 0.2, 0.07, 0.12, 0.09, g, 'flrt'); for (const t of both) b.box(t * 0.09, 0.29, 0.2, 0.06, 0.05, 0.03, INK, 'f') }, 0, s)
}

// ---------------------------------------------------------------- 1. the smith, 14 x 12: a forge under a great hood in an open yard, and a cart tyre in a ring of fire
function smithy(b) {
  const width = 8.4, depth = 5.3, right = 1.95, FZ = 3.85, storey = 3.9, top = 2.75 // the front range; the yard is on its right, the coal shed behind it
  const X1 = right, X0 = X1 - width, w = width, d = depth, cx = (X0 + X1) / 2, z0 = FZ - depth, z = (FZ + z0) / 2, H = storey, F = faces(cx, z, w, d), u = (x) => x - cx, v = (q) => z - q
  const bx = -4.0, bw = 3.1, RED = 0x8f2f24, bays = [[u(bx - bw / 2), u(bx + bw / 2)], [u(-1.55), u(1.55)]]
  broken(b, F.f, 0, H, top, bays, [], { foot: 0.74 })
  const side = { l: [win(1.2, 2.0, 0.65, 0.8, 'lattice', RAW), win(-1.2, 2.0, 0.65, 0.8, 'half', RED)], r: [door(v(-0.62), 1.05, 0.1, 2.3)], b: [door(u(-0.35) * -1, 1.0, 0.1, 2.25)] }
  for (const k of 'lrb') oldFace(b, F[k], 0, H, P.plaster, side[k], { foot: 0.74 })
  if (b.level) { dado(b, F.l, 0, 1.0, RED, [], C.gold); dado(b, F.r, 0, 1.0, RED, side.r, C.gold) }
  for (const [a, c] of [[X0, bx - bw / 2], [bx + bw / 2, -1.55], [1.55, X1]]) if (b.level) pier(b, F.f[0], u(a), u(c), 0, top, TUFA, 0.05)
  shop(b, 0, FZ, 3.1, { hue: RED, back: 0xb98258, far: [IRON2, BRASS, IRON2], goods: ({ H, Z, map }) => {
    rail(b, map, -1.4, 1.4, 2.2, ['sickle', 'hoe', 'axe', 'sickle', 'knife', 'key'], 0.95)
    if (!b.fine) return range(4).forEach((i) => b.box(-1.15 + i * 0.75, H, Z, 0.42, 0.14, 0.3, i % 2 ? BRASS : IRON2, 'ft'))
    const top = (x, z, h) => [x, H + 0.012 + h, Z - z]
    ;['knife', 'sickle', 'axe', 'key', 'knife'].forEach((k, i) => tool(b, top, -1.25 + i * 0.42, 0.02, k, 0.72, 0.01))
    basket(b, 1.15, Z, 0.5, IRON2, 0.14, H); b.box(0.75, H, Z, 0.32, 0.26, 0.26, P.oak, 'fblrt'); b.box(0.75, H + 0.1, Z + 0.135, 0.12, 0.14, 0.02, BRASS, 'f')
  } })
  // the second bay: filing and sharpening
  if (b.fine) { room(b, bx, FZ, bw, 0.1, top - 0.1, 2.4, { back: 0xa8734e, side: 0x8f5f42, glow: 0.35 }); rail(b, (p, q, h) => [bx + p, q, FZ - 2.4 + h], -1.4, 1.4, 2.1, ['tongs', 'hammer', 'saw', 'tongs', 'hammer']); b.box(bx, 0.72, FZ - 0.72, 2.3, 0.14, 0.7, P.pale, 'fblrtd'); for (const s of both) b.box(bx + s * 0.95, 0.1, FZ - 0.72, 0.2, 0.62, 0.56, P.wood, 'fblr'); man(b, bx + 0.25, 0.1, FZ - 1.4, 0, { c: 0x6f7d3e, hair: 0x8a7f78, apron: LEATHER, L: [-0.16, 1.02, 0.5], R: [0.2, 1.06, 0.55] }); tool(b, (p, q, h) => [bx + p, 0.88 + h, FZ - 0.7 - q], -0.75, 0, 'sickle', 0.8, 0.02); b.box(bx + 0.3, 0.86, FZ - 0.72, 0.5, 0.09, 0.14, IRON2, 'fblrt') }
  else { flat(b, bx, FZ - 0.02, bw, 0.1, top, 0x7a4a2e, 0.8); if (b.level) { rail(b, (p, q, h) => [bx + p, q, FZ + h * 0.2], -1.4, 1.4, 2.1, ['tongs', 'hammer', 'saw', 'hammer']); b.box(bx, 0.72, FZ - 0.05, 2.3, 0.16, 0.2, P.pale, 'ft') } }
  lintel(b, bx, FZ, bw, top)
  shade(b, 0, FZ + 0.02, 3.4, 3.16, 1.35, 0.5)
  pitched(b, cx, z, w, d, H, { rise: 0.42, out: 0.4, end: 0.36, pitch: 1.12, row: 1.05 })
  // behind: the coal shed, open to the yard
  const c0 = X0, c1 = -1.35, e0 = -5.6, cy = 2.35, cw = c1 - c0, cd = z0 - e0, m = (c0 + c1) / 2, mz = (z0 + e0) / 2
  b.at(m, 0, mz, () => lean(b, 0, 0, cw, cd, cy, 0.22, { out: 0.34, pitch: 1.2 }), pi)
  b.flag(1, () => { b.box(c0 + 0.12, 0, mz, 0.24, cy, cd, P.plaster, b.level ? 'fblr' : 'l'); b.box(m, 0, e0 + 0.12, cw, cy, 0.24, P.plaster, b.level ? 'fblr' : 'bf') })
  if (b.level) { const S = faces(m, mz, cw, cd); dado(b, S.b, 0, 0.9, RED, [], C.gold); dado(b, S.l, 0, 0.9, RED, [], C.gold); patch(b, S.b[0], 0.6, 1.6, 1.7, 0.8); patch(b, S.l[0], 0.3, 1.45, 1.2, 0.7, 'mend') }
  b.box(c1 - 0.08, cy - 0.12, mz, 0.2, 0.22, cd, P.wood, b.level ? 'lrd' : 'r')
  if (b.level) { b.box(c1 - 0.08, 0, e0 + 1.95, 0.18, cy - 0.1, 0.18, P.wood, 'fblr'); b.at(-4.0, 0, -3.5, () => b.lathe([[1.9, 0], [1.35, 0.55], [0.5, 1.25], [0, 1.35]], b.fine ? 9 : 5, [COAL, SOOT, COAL]), 0, [1, 1, 0.85]) }
  if (b.fine) for (const i of range(12)) { const a = i * 2.4, r = 1.2 + 0.95 * fleck(i, 2); b.box(-3.7 + Math.cos(a) * r, 0.02, -3.5 + Math.sin(a) * r * 0.8, 0.24, 0.18, 0.2, i % 2 ? COAL : SOOT, 'fblrt', a) }
  // the yard
  ground(b, X1, 6.8, e0, FZ - 0.05, 0.03, 0xc9a183); ground(b, c1, X1, e0, z0, 0.03, 0xc9a183)
  low(b, 6.65, e0 - 0.05, 6.65, 0.9, 1.5); low(b, 0.55, e0, 6.5, e0, 2.3); low(b, c1, e0, -0.7, e0, 2.3); gate(b, -0.07, e0, 1.22, 2.05)
  // the forge: a raised hearth, a hood on two posts and a tall chimney, Vulcan looking on
  const fx = 4.45, fz = -4.5, hy = 2.45
  blocks(b, fx, 0, fz, 2.3, 0.9, 1.6); b.box(fx, 0.9, fz, 2.46, 0.12, 1.74, BRICK, b.level ? 'fblrt' : 'ft')
  if (b.level) { b.quad([fx - 0.42, 0.03, fz + 0.815], [fx + 0.42, 0.03, fz + 0.815], [fx + 0.42, 0.6, fz + 0.815], [fx - 0.42, 0.6, fz + 0.815], COAL); b.flag(1, () => b.box(fx, 1.02, fz - 0.7, 2.3, hy - 1.02, 0.2, P.plaster, 'fblr')); stain(b, (p, q, h) => [fx + p, q, fz - 0.6 + h], 0, 1.75, 1.9, 1.35, SOOT) }
  fire(b, fx, 1.02, fz + 0.02, 0.72, 0.5, 5, 0.75)
  if (b.fine) { b.lit(1.7, () => b.limb([fx + 0.2, 1.24, fz + 0.1], [fx + 0.62, 1.28, fz + 0.5], 0.05, 0.05, C.flame, 4)); b.limb([fx + 0.62, 1.28, fz + 0.5], [fx + 1.15, 1.34, fz + 1.05], 0.045, 0.045, IRON2, 4) }
  for (const s of both) if (b.level) b.box(fx + s * 1.08, 1.02, fz + 0.72, 0.17, hy - 1.02, 0.17, P.wood, 'fblr')
  b.box(fx, hy, fz, 2.56, 0.24, 1.86, P.wood, b.level ? 'fblrd' : 'flr'); b.flag(1, () => taper(b, fx, fz, 2.56, 1.86, hy + 0.24, 0.86, 0.86, 4.35, P.plaster, -0.3)); if (b.level) stain(b, (p, q, h) => [fx + p, hy - 0.01 - h, fz - q], 0, 0, 2, 1.4, SOOT)
  chimney(b, fx, fz - 0.3, 0.86, 4.35, 6.35)
  if (b.level) { b.box(fx, hy + 0.24, fz + 0.86, 0.62, 0.1, 0.34, P.wood, 'flrtd'); vulcan(b, fx, hy + 0.34, fz + 0.86, 1.05) }
  bellows(b, fx - 1.6, 0.92, fz + 0.1, 0); man(b, 1.02, 0.03, fz + 0.1, pi / 2, { c: 0xd9b48a, hair: 0x7a4a2a, s: 0.86, L: [-0.12, 1.74, 0.45], R: [0.12, 1.74, 0.45] })
  // smith and striker at the anvil
  const ax = 4.08, az = -1.85
  anvil(b, ax, az, 0); stain(b, onGround, ax, -az, 2.6, 1.9, 0x8d7466, 0.012)
  man(b, ax - 0.98, 0.03, az + 0.05, pi / 2, { c: 0xb5623a, apron: LEATHER, L: [-0.12, 1.06, 0.5], R: [0.26, 1.42, 0.5], hold: () => { b.limb([-0.12, 1.06, 0.5], [0, 1.02, 0.92], 0.04, 0.03, IRON2, 4, false); hammer(b, [0.26, 1.42, 0.5], [0.2, 1.8, 0.72], 0.8) } })
  man(b, ax + 1.0, 0.03, az - 0.08, -pi / 2, { c: 0x4f7f86, hair: 0x2c1c18, apron: LEATHER, L: [-0.1, 2.32, 0.12], R: [0.12, 2.22, 0.2], hold: () => hammer(b, [0.0, 2.2, 0.26], [0.0, 2.78, -0.3], 1.15) })
  // the quenching trough
  b.box(5.98, 0, -2.0, 0.86, 0.62, 1.7, TUFA2, b.level ? 'fblr' : 'fl'); ground(b, 5.55, 6.41, -2.85, -1.15, 0.62, P.travertine); b.lit(0.35, () => ground(b, 5.69, 6.27, -2.7, -1.3, 0.63, WATER))
  // a tyre heating in a ring of fire, and the wheel that waits for it
  const tx = 4.7, tz = 0.7, R = 0.86, sg = b.fine ? 14 : 8, ring = (q, y, r, c, n) => b.at(tx, 0.03, tz, () => b.lathe([[R + r, y], [R + r * 0.3, y + q], [R - r * 0.3, y + q], [R - r, y]], n, c))
  if (!b.level) b.lit(1.7, () => { for (const i of range(4)) { const a = (i * tau) / 4 + pi / 4, c = a + tau / 4, Q = (t, r) => [tx + Math.sin(t) * r, 0.2, tz + Math.cos(t) * r]; b.quad(Q(a, 1.15), Q(c, 1.15), Q(c, 0.8), Q(a, 0.8), HOT) } })
  else {
    ring(0.16, 0, 0.36, [COAL, 0xc63a18, COAL], sg); b.lit(1.7, () => ring(0.14, 0.15, 0.09, [HOT, C.flame, HOT], sg))
    b.lit(1.7, () => { for (const i of range(b.fine ? 11 : 5)) { const a = (i * tau) / (b.fine ? 11 : 5), h = 0.34 + 0.34 * fleck(i, 5), r = R + (i % 2 ? 0.2 : -0.2); b.at(tx + Math.sin(a) * r, 0.1, tz + Math.cos(a) * r, () => b.lathe([[0.1, 0], [0.12, h * 0.3], [0, h]], b.fine ? 4 : 3, [C.ember, C.flame]), a) } })
  }
  if (b.level) { b.box(4.7, 0, 2.85, 0.75, 0.42, 0.75, TUFA, 'fblrt'); b.at(4.7, 0.62, 2.85, () => wheel(b, 0.86)) } else { b.box(4.7, 0, 2.85, 0.8, 0.58, 0.8, TUFA, 'fr'); ground(b, 3.95, 5.45, 2.1, 3.6, 0.6, PINE2) }
  if (b.level) b.at(6.19, 0.88, -0.02, () => wheel(b, 0.86, IRON2), 0, 1, 0, pi / 2 - 0.16)
  // outside: tools for the hand on the wall, a plough share, a basket of scrap
  rail(b, F.r[0], v(3.3), v(0.5), 2.15, ['tongs', 'hammer', 'tongs', 'sickle', 'hammer', 'tongs'], 1.05)
  patch(b, faces(6.65, -2.4, 0.3, 6.5).r[0], 1.4, 0.85, 1.7, 0.8); patch(b, faces(3.5, e0, 5.9, 0.3).b[0], -1.2, 1.3, 1.5, 1.1, 'mend'); patch(b, faces(3.5, e0, 5.9, 0.3).b[0], 1.3, 2.1, 0.4, -1.3, 'crack')
  basket(b, 2.36, 3.3, 0.75, IRON2); basket(b, 3.0, -5.05, 0.62, COAL)
  patch(b, F.l[0], 0, 3.1, 1.4, 0.8); patch(b, F.l[0], 2.0, 1.6, 1.0, 1.0, 'mend'); patch(b, F.b[0], -3.3, 3.5, 0.1, -0.5, 'crack'); patch(b, F.r[0], 1.9, 3.2, 1.2, 0.7)
  wallLamp(b, -2.0, 2.3, FZ + 0.05); lamp(b, 0, 2.4, FZ - 0.9, 4, 0, 0); lamp(b, bx, 2.3, FZ - 0.7, 3.2, 0, 0)
  lamp(b, fx, 1.75, fz + 0.75, 6, 1, 4); lamp(b, tx, 0.8, tz, 4.5, 1, 3)
}

// ---------------------------------------------------------------- 2. the carpenter, 10 x 12: gable to the street with a timber loft and a hoist, sawyers in the side yard
function plank(b, A, B, w, t, c, side = [1, 0, 0]) { // a board from A to B, w wide along `side`
  const D = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], n = [side[1] * D[2] - side[2] * D[1], side[2] * D[0] - side[0] * D[2], side[0] * D[1] - side[1] * D[0]], l = Math.hypot(...n) || 1, q = (p, s, k) => p.map((v, i) => v + (side[i] * s * w) / 2 + (n[i] / l) * k)
  const f = (k, r) => { const Q = [q(A, -1, k), q(A, 1, k), q(B, 1, k), q(B, -1, k)]; return r ? [Q[1], Q[0], Q[3], Q[2]] : Q }
  b.both(() => b.quad(...f(t, 0), c)); if (!b.fine) return
  b.both(() => { b.quad(q(A, 1, 0), q(B, 1, 0), q(B, 1, t), q(A, 1, t), dim(c, 0.8)); b.quad(q(A, -1, 0), q(B, -1, 0), q(B, -1, t), q(A, -1, t), dim(c, 0.8)); b.quad(q(B, -1, 0), q(B, 1, 0), q(B, 1, t), q(B, -1, t), dim(c, 1.1)) })
}
// Shavings: loose curls of pale wood on the ground.
function shavings(b, x, y, z, rx, rz, n) { if (!b.level) return; stain(b, (u, v, h) => [u, y + h, -v], x, -z, rx * 1.9, rz * 1.9, CURL, 0.012); if (b.fine) for (const i of range(n)) { const a = i * 2.4, r = Math.sqrt(fleck(i, x)), q = [x + Math.cos(a) * r * rx, y + 0.02, z + Math.sin(a) * r * rz]; b.at(...q, () => b.both(() => b.lathe([[0.075, -0.06], [0.075, 0.06]], 5, i % 2 ? CURL : PINE, 0, 5)), a, 1, pi / 2) } }
// The wooden horse of Epeus, on wheels.
function horse(b, x, y, z, ry = 0, s = 1) {
  if (!b.level) return
  b.at(x, y, z, () => {
    const c = PINE, d = PINE2
    b.box(0, 0.62, 0, 0.34, 0.36, 0.86, c, 'fblrtd'); b.limb([0, 0.86, 0.32], [0, 1.32, 0.58], 0.17, 0.12, c, 4); b.box(0, 1.24, 0.7, 0.2, 0.2, 0.42, d, 'fblrtd')
    if (!b.fine) return b.box(0, 0.1, 0, 0.32, 0.52, 0.7, d, 'fblr')
    for (const i of both) for (const k of both) { b.box(i * 0.12, 0.14, k * 0.33, 0.1, 0.5, 0.12, d, 'fblr') } b.box(0, 0.08, 0, 0.42, 0.07, 1.05, P.wood, 'fblrt')
    for (const i of both) for (const k of both) b.at(i * 0.21, 0.1, k * 0.36, () => b.lathe([[0.12, 0], [0.12, 0.05], [0, 0.05]], 7, P.red), 0, 1, 0, -i * pi / 2)
    for (const j of range(4)) b.box(0, 0.98 + j * 0.11, 0.26 + j * 0.065, 0.07, 0.13, 0.1, P.red, 'blrt'); b.limb([0, 0.92, -0.42], [0, 0.55, -0.6], 0.05, 0.03, P.red, 4)
  }, ry, s)
}
function carpenter(b) {
  const width = 6.25, depth = 8.1, left = -4.5, FZ = 3.3, storey = 3.55, storey2 = 2.45, jetty = 0.4, top = 2.75 // gable to the street
  const X0 = left, X1 = X0 + width, w = width, d = depth, cx = (X0 + X1) / 2, z0 = FZ - d, z = (FZ + z0) / 2, H = storey, T = H + storey2, U = FZ + jetty, D = U - z0, zz = (U + z0) / 2, F = faces(cx, z, w, d), G = faces(cx, zz, w, D), u = (x) => x - cx, v = (q) => z - q, GREEN = 0x5f7a3c
  const ox = -3.35, ow = 1.8, bays = [[u(ox - ow / 2), u(ox + ow / 2)], [u(-1.4), u(1.4)]]
  broken(b, F.f, 0, H, top, bays, [], { foot: 0.76 })
  const side = { r: [door(v(-3.75), 1.1, 0.1, 2.3)], l: [win(-2.2, 1.95, 0.65, 0.8, 'lattice', RAW), win(1.6, 1.95, 0.65, 0.8, 'half', GREEN)], b: [door(1.2, 1.1, 0.1, 2.3), win(-1.5, 1.95, 0.65, 0.8, 'shut', RAW)] }
  for (const k of 'rlb') { oldFace(b, F[k], 0, H, P.plaster, side[k], { foot: 0.76 }); if (b.level) dado(b, F[k], 0, 1.0, P.ochre, side[k], RED2) }
  if (b.level) for (const [a, c] of [[X0, ox - ow / 2], [ox + ow / 2, -1.4], [1.4, X1]]) dado(b, part(F.f, u(a), u(c)), 0, 1.0, P.ochre, [], RED2)
  shop(b, 0, FZ, 2.8, { hue: GREEN, line: CURL, back: 0xc99a62, far: [PINE, PINE2, PINE], goods: ({ H, Z, B, map }) => {
    if (!b.fine) { b.box(-0.8, H, Z, 0.6, 0.4, 0.4, PINE, 'flrt'); b.box(0.8, H, Z, 0.5, 0.3, 0.4, PINE2, 'flrt'); return rail(b, map, -1.2, 1.2, 2.1, ['saw', 'axe', 'hammer']) }
    rail(b, map, -1.25, 0.2, 2.15, ['saw', 'chisel', 'axe'], 0.95)
    b.box(0.8, 1.35, B + 0.24, 1.0, 0.07, 0.42, P.pale, 'ftd'); for (const i of range(3)) b.box(0.48 + i * 0.32, 1.42, B + 0.25, 0.24, 0.3 + 0.12 * (i % 2), 0.26, [PINE, P.oak, P.red][i], 'flrt')
    b.box(-0.95, H, Z, 0.62, 0.36, 0.42, PINE, 'fblrt'); b.box(-0.95, H + 0.36, Z, 0.7, 0.07, 0.5, PINE2, 'fblrtd'); b.box(-0.95, H + 0.16, Z + 0.22, 0.12, 0.14, 0.02, BRASS, 'f') // a chest
    for (const s of both) for (const k of both) b.box(0.95 + s * 0.2, H, Z + k * 0.14, 0.07, 0.34, 0.07, PINE2, 'fblr'); b.box(0.95, H + 0.34, Z, 0.58, 0.08, 0.42, PINE, 'fblrtd') // a stool
    horse(b, 0.02, H, Z, 1.25, 0.42)
  } })
  // second bay: a couch without its ropes yet
  const bed = (y, Z) => { for (const s of both) { b.box(ox + s * 0.68, y, Z, 0.13, 0.62, 0.14, PINE, 'fblrt'); if (b.fine) b.box(ox + s * 0.68, y, Z - 1.0, 0.13, s < 0 ? 1.15 : 0.62, 0.14, PINE, 'fblrt') } b.box(ox, y + 0.4, Z, 1.3, 0.16, 0.09, PINE2, 'fbt'); if (b.fine) { b.box(ox, y + 0.4, Z - 1, 1.3, 0.16, 0.09, PINE2, 'fbt'); for (const s of both) b.box(ox + s * 0.68, y + 0.4, Z - 0.5, 0.09, 0.16, 0.9, PINE2, 'lrt'); for (const i of range(3)) b.box(ox - 0.35 + i * 0.35, y + 0.44, Z - 0.5, 0.1, 0.05, 0.94, PINE, 'lrtd') } }
  if (b.fine) { room(b, ox, FZ, ow, 0.1, top - 0.1, 2.3, { back: 0xb98a5a, side: 0x96683e, glow: 0.35 }); bed(0.1, FZ - 0.4); rail(b, (p, q, h) => [ox + p, q, FZ - 2.3 + h], -0.8, 0.8, 2.0, ['axe', 'saw', 'chisel'], 0.9); shavings(b, ox, 0.1, FZ - 0.9, 0.5, 0.4, 5) }
  else { flat(b, ox, FZ - 0.02, ow, 0.1, top, 0x7a4a2e, 0.9); if (b.level) bed(0.1, FZ - 0.02) }
  lintel(b, ox, FZ, ow, top)
  // on the pier between them: carpenters carrying a litter, after the painting on a pier in Via di Mercurio
  if (b.level) { const map = (p, q, h) => [-1.925 + p, q, FZ + h]; b.box(-1.925, 1.32, FZ + 0.02, 0.92, 0.94, 0.05, P.wood, b.fine ? 'flrt' : 'f'); strip(b, map, -0.4, 1.79, 0.4, 1.79, 0.82, 0.05, 0xe9cf9a); if (b.fine) { strip(b, map, -0.4, 1.44, 0.4, 1.44, 0.12, 0.055, 0xb98a4c); strip(b, map, -0.36, 1.83, 0.36, 1.83, 0.06, 0.065, P.oak); for (const [i, p] of [-0.3, -0.1, 0.12, 0.32].entries()) { strip(b, map, p, 1.5, p, 1.76, 0.12, 0.06, [P.red, SEA, P.wine, P.teal][i]); strip(b, map, p, 1.77, p, 1.86, 0.08, 0.075, SKIN) } strip(b, map, 0.1, 1.86, 0.1, 2.08, 0.1, 0.06, P.navy); strip(b, map, 0.1, 2.08, 0.1, 2.16, 0.08, 0.06, SKIN); disc(b, map, 0.22, 1.98, 0.07, 0.065, BRASS, 6); strip(b, map, -0.28, 1.9, -0.05, 1.9, 0.05, 0.06, PINE2); strip(b, map, -0.16, 1.93, -0.16, 2.1, 0.09, 0.06, P.red); strip(b, map, -0.16, 2.1, -0.16, 2.17, 0.07, 0.06, SKIN) } }
  // upstairs: timber frame, a loft hatch under the ridge beam
  const hx = cx, hw = 1.7, hatch = [u(hx) - hw / 2, u(hx) + hw / 2], wf = [win(-2.25, 4.45, 0.7, 1.05, 'open', GREEN), win(2.25, 4.45, 0.7, 1.05, 'half', GREEN)], ho = { r: [win(1.9, 4.45, 0.7, 1, 'open', GREEN), win(-0.9, 4.45, 0.7, 1, 'ajar', GREEN), win(-3.0, 4.45, 0.7, 1, 'shut', RAW)], l: [win(-2.4, 4.45, 0.7, 1, 'open', GREEN), win(1.0, 4.45, 0.7, 1, 'half', GREEN)], b: [win(-1.6, 4.45, 0.7, 1, 'open', RAW), win(1.5, 4.45, 0.7, 1, 'half', RAW)] }
  const E = H + 0.12, L0 = E + 2.0
  broken(b, G.f, H, T, L0, [hatch], wf)
  for (const k of 'lrb') oldFace(b, G[k], H, T, P.plaster, ho[k])
  if (b.fine) { room(b, hx, U, hw, E, L0 - E, 1.7, { back: 0x7a4c30, side: 0x8a5a38, floor: P.plank, step: E }); flat(b, hx, U, hw, H, E, P.wood) } else flat(b, hx, U - 0.01, hw, H, L0, 0x4c2a1c)
  if (b.level) { for (const s of both) { b.box(hx + s * (hw / 2 + 0.09), H, U + 0.02, 0.18, L0 - H, 0.14, P.wood, 'flr'); const a = hx + s * (hw / 2 + 0.16); b.box(a + s * 0.0, E, U + 0.42, 0.07, 1.9, 0.7, GREEN, 'fblrt') } b.box(hx, L0, U + 0.02, hw + 0.5, 0.18, 0.16, P.wood, 'flrd') }
  // boards lying in the loft, their ends out of the hatch, and the horse
  for (const i of range(b.fine ? 5 : b.level ? 2 : 1)) b.box(hx - 0.42 + (i % 3) * 0.28, E + Math.floor(i / 3) * 0.12, U - 0.35 + 0.12 * (i % 2), 0.25, b.level ? 0.1 : 0.3, 1.7 + 0.25 * fleck(i, 1), i % 2 ? PINE : PINE2, 'flrtd')
  horse(b, hx + 0.48, E, U - 0.62, -0.25, 1.05)
  b.box(cx, H - 0.24, zz, w + 0.12, 0.26, D + 0.12, P.wood, b.level ? 'fblrtd' : 'fd')
  if (b.fine) for (const i of range(5)) b.box(X0 + 0.35 + i * 1.38, H - 0.44, FZ + 0.22, 0.18, 0.2, 0.44, P.oak, 'flrd')
  if (b.level) for (const k of 'flr') timbered(b, G[k], H, T, k === 'f' ? [...wf, { u0: hatch[0] - 0.55, u1: hatch[1] + 0.55, v0: H, v1: L0 }] : ho[k], { bays: k === 'f' ? 2 : 4, brace: k === 'f' ? false : 'near' })
  if (!b.level) for (const k of 'fr') timbered(b, G[k], H, T, k === 'f' ? [{ u0: hatch[0], u1: hatch[1], v0: H, v1: L0 }] : ho[k], { bays: k === 'f' ? 2 : 3, far: true, tops: false })
  pitched(b, cx, zz, w, D, T, { along: 'z', rise: 0.5, out: 0.36, end: 0.42, pitch: 1.08, row: 1.2, vent: false })
  const ty = T + (w / 2) * 0.5 - 0.62 // the hoist
  b.box(cx, ty, U + 0.45, 0.2, 0.22, 1.5, P.oak, b.level ? 'fblrtd' : 'lrf')
  if (b.level) { b.at(cx - 0.1, ty - 0.16, U + 1.05, () => b.lathe([[0.17, 0], [0.17, 0.12], [0, 0.12]], b.fine ? 8 : 5, P.pale), 0, 1, 0, -pi / 2); b.limb([cx, ty - 0.3, U + 1.05], [cx, b.fine ? 4.72 : 4.3, U + 1.05], 0.03, 0.03, P.rope, 3, false) }
  if (b.fine) for (const s of both) b.both(() => b.tri([cx, 4.72, U + 1.05], [cx + s * 0.55, 4.28, U + 0.92], [cx + s * 0.6, 4.28, U + 1.18], P.rope))
  for (const i of range(b.level ? (b.fine ? 4 : 2) : 1)) b.box(cx, 4.0 + i * (b.fine ? 0.09 : 0.16), U + 1.05, 2.3 - 0.2 * (i % 2), b.level ? (b.fine ? 0.08 : 0.16) : 0.3, 0.42, i % 2 ? PINE2 : PINE, 'fblrtd')
  // the yard: sawyers, one on the beam and one below
  ground(b, X1, 4.85, z0 - 0.1, FZ - 0.05, 0.03, 0xe0bd90); low(b, 4.76, z0 - 0.15, 4.76, 0.55, 1.6); low(b, X1, z0 - 0.0, 4.6, z0 - 0.0, 1.6)
  const sx = 3.5, s0 = -4.45, s1 = -0.75, by = 2.35, cut = -2.65
  b.box(sx, by, (s0 + s1) / 2, 0.42, 0.3, s1 - s0, PINE, 'fblrtd')
  if (b.fine) { b.quad([sx - 0.02, by + 0.305, s1], [sx + 0.02, by + 0.305, s1], [sx + 0.02, by + 0.305, cut], [sx - 0.02, by + 0.305, cut], P.oak); b.quad([sx - 0.02, by, s1 + 0.005], [sx + 0.02, by, s1 + 0.005], [sx + 0.02, by + 0.3, s1 + 0.005], [sx - 0.02, by + 0.3, s1 + 0.005], P.oak) }
  for (const q of [s0 + 0.45, s1 - 0.45]) for (const s of both) if (b.level) b.limb([sx + s * 0.62, 0.03, q], [sx + s * 0.12, by + (b.fine ? 0.12 : 0), q], 0.09, 0.08, P.wood, b.fine ? 5 : 3, false); else b.box(sx + s * 0.45, 0, q, 0.16, by, 0.16, P.wood, 'fl')
  if (b.fine) for (const q of [s0 + 0.45, s1 - 0.45]) b.box(sx, 0.95, q, 0.92, 0.12, 0.1, P.wood, 'fbtd')
  if (b.level) { const y0 = 1.36, y1 = 3.86, hb = 0.5, bar1 = (y) => b.box(sx, y, cut, 2 * hb + 0.2, 0.1, 0.1, P.wood, 'fblrtd'); bar1(y0); bar1(y1); for (const s of both) b.box(sx + s * hb, y0, cut, 0.09, y1 - y0, 0.09, P.wood, 'fblr'); b.both(() => b.quad([sx, y0, cut - 0.09], [sx, y0, cut + 0.09], [sx, y1, cut + 0.09], [sx, y1, cut - 0.09], IRON2)) }
  man(b, sx, by + 0.3, cut - 0.56, 0, { c: P.red, L: [-0.26, 1.3, 0.54], R: [0.26, 1.3, 0.54] })
  man(b, sx, 0.03, cut + 0.56, pi, { c: 0x5f86a0, hair: 0x8a7f78, L: [-0.26, 1.4, 0.54], R: [0.26, 1.4, 0.54] })
  shavings(b, sx, 0.03, cut, 0.75, 1.0, 0); if (b.level) b.at(sx + 0.2, 0.03, cut - 0.45, () => b.lathe([[0.5, 0], [0, 0.32]], b.fine ? 7 : 4, CURL))
  // the bench, and a man planing
  const kx = 4.32, kz = 1.85
  b.box(kx, 0.84, kz, 0.66, 0.16, 2.1, P.pale, b.level ? 'fblrtd' : 'flt'); if (!b.level) b.box(kx, 0, kz, 0.5, 0.84, 1.7, P.wood, 'fr')
  if (b.level) { for (const q of both) for (const s of b.fine ? both : [0]) b.box(kx + s * 0.2, 0, kz + q * 0.8, b.fine ? 0.13 : 0.5, 0.84, 0.14, P.wood, 'fblr'); b.box(kx + 0.04, 1.0, kz + 0.05, 0.36, 0.07, 1.75, PINE, 'fblrt'); b.box(kx + 0.04, 1.07, kz + 0.1, 0.17, 0.17, 0.52, P.oak, 'fblrt') }
  if (b.fine) { b.box(kx + 0.04, 1.24, kz + 0.02, 0.12, 0.05, 0.12, IRON2, 'fblrt'); b.at(kx + 0.04, 1.3, kz - 0.14, () => b.both(() => b.lathe([[0.1, -0.06], [0.1, 0.06]], 6, CURL, 0, 5.2)), 0, 1, 0, pi / 2) }
  man(b, kx - 0.63, 0.03, kz + 0.08, pi / 2, { c: 0xc98a34, hair: 0x7a4a2a, L: [-0.16, 1.24, 0.64], R: [0.2, 1.24, 0.66] })
  patch(b, faces(4.76, -2.2, 0.3, 5.5).r[0], 0.8, 0.85, 1.6, 0.8)
  shavings(b, 3.95, 0.03, 2.3, 0.75, 0.75, 14)
  // boards and a finished door against the wall
  const list = [[2.85, 3.1, PINE], [2.5, 2.75, PINE2], [2.15, 3.2, PINE], [0.38, 2.85, PINE2], [0.04, 3.15, PINE]]
  for (const [i, [q, h, c]] of (b.fine ? list : [[2.5, 3.1, PINE], [0.2, 3.0, PINE2]]).entries()) if (b.level) plank(b, [X1 + 0.52, 0.03, q], [X1 + 0.09, h, q + (b.fine ? 0.1 * fleck(i, 2) : 0)], b.fine ? 0.31 : 1.0, 0.05, c, [0, 0, -1])
  if (b.level) { const A = [X1 + 0.6, 0.03, 1.25], B = [X1 + 0.12, 2.35, 1.25]; plank(b, A, B, 1.15, 0.07, 0xa5592f, [0, 0, -1]); if (b.fine) for (const [a, c] of [[0.08, 0.46], [0.54, 0.92]]) for (const s of both) { const P0 = (t) => A.map((p, i) => p + (B[i] - p) * t + (i === 0 ? 0.085 : i === 2 ? s * 0.27 : 0.01)); plank(b, P0(a), P0(c), 0.4, 0.015, 0x86431f, [0, 0, -1]) } }
  basket(b, 2.1, FZ + 0.4, 0.66, CURL, 0.3)
  patch(b, F.l[0], 0, 2.7, 1.5, 0.8); patch(b, G.l[0], 2.8, 5.1, 1.0, 1, 'mud'); patch(b, F.b[0], -0.1, 2.9, 1.2, 0.7, 'mend'); patch(b, G.b[0], 0, 5.1, 1.2, 1, 'mud'); patch(b, F.r[0], 2.2, 2.9, 1.3, 0.6)
  wallLamp(b, -1.62, 2.42, FZ); lamp(b, 0, 2.4, FZ - 0.9, 4, 0, 0); lamp(b, ox, 2.3, FZ - 0.6, 3.2, 0, 0); lamp(b, X1 + 0.7, 2.7, 2.9, 3, 1, 3); if (b.fine) wallLampR(b, X1, 2.55, 2.9)
}
const RED2 = 0xa8321f
// A lamp on a bracket from a wall that looks to +x (its light is put in separately).
function wallLampR(b, x, y, z) {
  b.box(x + 0.3, y + 0.42, z, 0.6, 0.06, 0.06, P.iron, 'fbrtd'); b.box(x + 0.55, y + 0.12, z, 0.025, 0.32, 0.025, P.iron, 'fblr')
  b.at(x + 0.55, y, z, () => { b.lathe([[0.05, -0.06], [0.15, 0], [0.12, 0.09], [0, 0.12]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.02, 0.15, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.24]], 5, C.flame))) }, pi / 2)
}

// ---------------------------------------------------------------- 3. the potter, 14 x 12, low: pots drying on a flat roof, a round kiln in the yard
// A little lamp, nozzle to +z.
function oil(b, x, y, z, s = 1, ry = 0, c = CLAY, lite) { b.at(x, y, z, () => { b.lathe(lite ? [[0.13, 0, 0.8], [0.13, 0.06], [0, 0.07]] : [[0.09, 0, 0.8], [0.13, 0.06], [0, 0.07]], lite ? 5 : b.fine ? 6 : 4, c); if (b.fine) b.box(0, 0.01, 0.15, 0.08, 0.05, 0.12, c, 'flrt') }, ry, s) }
function kiln(b, x, z, r) {
  const n = b.fine ? 11 : b.level ? 7 : 6, y1 = 1.95, c = 0xb9724c
  b.at(x, 0, z, () => {
    b.lathe(b.fine ? [[r * 1.08, 0, 0.75], [r * 1.05, 0.55], [r, 0.55, 0.7], [r, 1.25], [r * 1.03, 1.27], [r * 1.03, 1.42], [r, 1.44, 0.8], [r * 0.97, y1]] : [[r * 1.05, 0, 0.8], [r * 0.97, y1]], n, b.fine ? [BRICK, TILE, c, TILE, TILE, TILE, c] : c)
    b.lathe(b.fine ? [[r * 0.97, y1], [r * 0.88, y1 + 0.5], [r * 0.62, y1 + 0.95], [r * 0.26, y1 + 1.2]] : [[r * 0.97, y1], [r * 0.7, y1 + 0.85], [r * 0.26, y1 + 1.2]], n, dim(c, 0.86))
    b.lit(1.6, () => b.lathe([[r * 0.26, y1 + 1.2], [0, y1 + 1.12]], n, HOT)); if (!b.level) return
    b.lathe([[r * 0.26, y1 + 1.18], [r * 0.3, y1 + 1.36], [r * 0.2, y1 + 1.36], [r * 0.2, y1 + 1.2]], b.fine ? 8 : 5, [SOOT, SOOT, COAL])
    if (b.fine) { // the dome is closed each time with sherds and clay
      const ring = [[0.97, 0], [0.88, 0.5], [0.62, 0.95], [0.26, 1.2]], on = (i, j, u, v) => { const P0 = (k, e) => { const a = ((i + e) * tau) / n, R = r * ring[j + k][0] * 1.012; return [Math.sin(a) * R, y1 + ring[j + k][1] + 0.012, Math.cos(a) * R] }, m = (p, q, t) => p.map((w, k) => w + (q[k] - w) * t); return m(m(P0(0, 0), P0(0, 1), u), m(P0(1, 0), P0(1, 1), u), v) }
      for (const k of range(16)) { const i = (k * 4) % n, j = k % 5 === 4 ? 2 : k % 2, a = 0.12 + 0.3 * fleck(k, 4), c = 0.15 + 0.35 * fleck(k, 7), w = 0.36, h = 0.34; b.quad(on(i, j, a, c), on(i, j, a + w, c - 0.04), on(i, j, a + w + 0.05, c + h), on(i, j, a - 0.04, c + h + 0.05), [TILE, CLAY, 0x8a5a44, 0xe09a6a][k % 4]) }
      for (const a of [0.9, 2.2, -1.0]) b.at(Math.sin(a) * r * 1.0, 1.05, Math.cos(a) * r * 1.0, () => { b.quad([-0.09, -0.08, 0.02], [0.09, -0.08, 0.02], [0.09, 0.1, 0.02], [-0.09, 0.1, 0.02], SOOT) }, a)
    }
    b.at(0, 0, 0, () => { const Z = r * 1.01, W = 0.46; b.quad([-W, 0.62, Z], [W, 0.62, Z], [W, 1.7, Z], [-W, 1.7, Z], dim(BRICK, 1.1)); if (b.fine) for (const j of range(4)) b.quad([-W, 0.84 + j * 0.24, Z + 0.01], [W, 0.84 + j * 0.24, Z + 0.01], [W, 0.87 + j * 0.24, Z + 0.01], [-W, 0.87 + j * 0.24, Z + 0.01], 0x7e4630) }, 1.25) // the loading door, walled up
  })
  // the stoke hole and its short tunnel, looking to the front
  const Z0 = z + r * 0.8, Z1 = z + r + 0.62, W = 0.95
  if (!b.level) { b.box(x, 0, (Z0 + Z1) / 2, 1.7, 1.2, Z1 - Z0, BRICK, 'flrt'); return flat(b, x, Z1 + 0.02, 0.85, 0, 0.85, HOT, 1.7) }
  for (const s of both) b.box(x + s * 0.65, 0, (Z0 + Z1) / 2, 0.42, 0.9, Z1 - Z0, BRICK, 'flr'); b.box(x, 0.9, (Z0 + Z1) / 2, 1.72, 0.34, Z1 - Z0, BRICK, 'flrtd')
  if (b.fine) for (const i of range(7)) { const a = (i / 6 - 0.5) * 1.5; b.at(x + Math.sin(a) * 0.72, 0.28 + Math.cos(a) * 0.8, Z1 + 0.01, () => b.box(0, -0.13, 0, 0.17, 0.28, 0.04, i % 2 ? TILE : dim(TILE, 1.15), 'flrt'), 0, 1, 0, -a) }
  b.lit(1.3, () => b.quad([x - 0.45, 0.03, Z0 + 0.05], [x + 0.45, 0.03, Z0 + 0.05], [x + 0.45, 0.9, Z0 + 0.05], [x - 0.45, 0.9, Z0 + 0.05], 0xd8481a)); fire(b, x, 0.03, Z1 - 0.32, 0.38, 0.32, 4, 0.72)
}
// Shelves of drying pots against a wall map: n along, rows up.
function shelves(b, x, z, ry, L, rows, n, { y0 = 0.45, dy = 0.62, dep = 0.42, c = [DRY, CLAY], dark = false } = {}) {
  if (!b.level) return
  b.at(x, 0, z, () => {
    for (const s of both) b.box(s * (L / 2 - 0.04), 0, 0, 0.08, y0 + dy * rows - 0.1, dep, P.wood, b.fine ? 'fblr' : 'flr')
    for (const j of range(rows)) { b.box(0, y0 + j * dy - 0.06, 0, L, 0.06, dep, P.pale, 'fbtd'); if (dark && !b.fine) b.box(0, y0 + j * dy, 0, L * 0.9, 0.32, 0.2, c[j % c.length], 'f'); else for (const i of range(n)) if (b.fine || (i + j) % 2) pot(b, -L / 2 + (L * (i + 0.5)) / n, y0 + j * dy, 0, 0.92, (j + (i % 3 === 1)) % 4, c[(j + (i >> 1)) % c.length], dark ? 2 : 1) }
  }, ry)
}
function potter(b) {
  const width = 8.4, depth = 3.6, left = -1.95, FZ = 3.9, storey = 3.2, parapet = 0.42, top = 2.65, kr = 1.5 // the flat-roofed front range; the yard on its left; the drying shed behind
  const X0 = left, X1 = X0 + width, w = width, d = depth, cx = (X0 + X1) / 2, z0 = FZ - d, z = (FZ + z0) / 2, H = storey, T = H + parapet, F = faces(cx, z, w, d), u = (x) => x - cx, v = (q) => z - q, bx = 4.05, bw = 2.9, BLUE = 0x2f6f84
  broken(b, F.f, 0, T, top, [[u(-1.5), u(1.5)], [u(bx - bw / 2), u(bx + bw / 2)]], [], { foot: 0.74 })
  const side = { l: [], r: [win(0.3, 1.9, 0.65, 0.75, 'lattice', RAW)], b: [door(-u(0.2), 1.1, 0.1, 2.3), win(-u(3.4), 1.85, 0.65, 0.75, 'half', BLUE)] }
  for (const k of 'lrb') { oldFace(b, F[k], 0, T, P.plaster, side[k], { foot: 0.74 }); if (b.level) dado(b, F[k], 0, 0.9, BLUE, side[k], C.gold) }
  if (b.level) for (const [a, c] of [[X0, -1.5], [1.5, bx - bw / 2], [bx + bw / 2, X1]]) dado(b, part(F.f, u(a), u(c)), 0, 0.9, BLUE, [], C.gold)
  shop(b, 0, FZ, 3.0, { h: top - 0.1, hue: BLUE, back: 0xd9a56c, far: [CLAY, P.clayPale, CLAY], goods: ({ H, Z, B, map }) => {
    if (!b.fine) { for (const i of range(5)) pot(b, -1.2 + i * 0.6, H, Z, 1, i % 3); for (const i of range(5)) strip(b, map, -1.1 + i * 0.55, 1.75, -1.1 + i * 0.55, 2.1, 0.3, 0.05, i % 2 ? CLAY : P.clayPale); return }
    for (const i of range(5)) pot(b, -1.25 + i * 0.52, H, Z - 0.12 - 0.04 * (i % 2), 0.95, [0, 2, 1, 0, 2, 1][i], [CLAY, P.clayPale, 0x8f3a22][i % 3])
    for (const i of range(5)) oil(b, -1.2 + i * 0.3, H, Z + 0.26, 0.85, 0.3 * (i % 3) - 0.3, i % 2 ? CLAY : 0xb5562e, 1)
    for (const y of [1.4, 2.0]) { b.box(0, y, B + 0.22, 2.8, 0.07, 0.42, P.pale, 'ftd'); for (const i of range(4)) pot(b, -1.05 + i * 0.7, y + 0.07, B + 0.24, 0.85, (i + (y > 1.5)) % 4, [CLAY, P.clayPale, 0xb5562e][i % 3], 2) }
  } })
  // second bay: the lamp maker with his moulds
  if (b.fine) {
    room(b, bx, FZ, bw, 0.1, top - 0.1, 2.1, { back: 0xc08a60, side: 0x9c6c50, glow: 0.35 }); b.box(bx, 0.66, FZ - 0.55, 2.4, 0.12, 0.66, P.pale, 'fblrtd'); for (const s of both) b.box(bx + s * 1.0, 0.1, FZ - 0.55, 0.16, 0.56, 0.5, P.wood, 'fblr')
    man(b, bx + 0.1, 0.1, FZ - 1.25, 0, { sit: true, c: 0x7f9a44, hair: 0x5a2f20, L: [-0.15, 0.86, 0.5], R: [0.15, 0.88, 0.5] })
    for (const i of range(8)) if (i !== 3 && i !== 4) oil(b, bx - 1.02 + i * 0.29, 0.78, FZ - 0.42 - 0.2 * (i % 2), 1.1, 0, i % 3 ? CLAY : [0.95, 0.9, 0.75], 1); b.box(bx + 0.02, 0.78, FZ - 0.5, 0.3, 0.12, 0.3, [0.95, 0.9, 0.75], 'fblrt')
    for (const y of [1.45, 1.95]) { b.box(bx, y, FZ - 1.92, 2.6, 0.06, 0.32, P.pale, 'ftd'); for (const i of range(5)) oil(b, bx - 1.1 + i * 0.55, y + 0.06, FZ - 1.88, 1.35, 0, i % 2 ? CLAY : 0xb5562e, 1) }
  } else { flat(b, bx, FZ - 0.02, bw, 0.1, top, 0x7a4a2e, 0.8); if (b.level) { b.box(bx, 0.66, FZ - 0.05, 2.4, 0.12, 0.2, P.pale, 'ft'); for (const y of [1.45, 1.95]) flat(b, bx, FZ, 2.4, y, y + 0.22, CLAY) } }
  lintel(b, bx, FZ, bw, top); shade(b, 0, FZ + 0.02, 3.3, 3.07, 1.35, 0.48)
  // the roof: pots drying in rows on boards
  const e = 0.24
  b.quad([X0, H, FZ], [X1, H, FZ], [X1, H, z0], [X0, H, z0], 0xdcab86)
  if (b.level) b.flag(1, () => { b.quad([X1 - e, H, FZ - e], [X0 + e, H, FZ - e], [X0 + e, T, FZ - e], [X1 - e, T, FZ - e], P.plaster); b.quad([X0 + e, H, z0 + e], [X1 - e, H, z0 + e], [X1 - e, T, z0 + e], [X0 + e, T, z0 + e], P.plaster); b.quad([X0 + e, H, FZ - e], [X0 + e, H, z0 + e], [X0 + e, T, z0 + e], [X0 + e, T, FZ - e], P.plaster); b.quad([X1 - e, H, z0 + e], [X1 - e, H, FZ - e], [X1 - e, T, FZ - e], [X1 - e, T, z0 + e], P.plaster) })
  for (const s of both) { const f = b.level ? (b.fine ? 'fblrtd' : 'fblrt') : 't'; b.box(cx, T, s > 0 ? FZ - 0.12 : z0 + 0.12, w + 0.12, 0.1, 0.36, TILE, f); b.box(s > 0 ? X1 - 0.12 : X0 + 0.12, T, z, 0.36, 0.1, d - 0.5, TILE, f) }
  for (const [j, q] of [3.15, 2.3, 1.45].entries()) for (const [p, n] of [[0.05, 4 - (j === 1)], [4.2, 5 - (j > 0)]]) {
    const L = n * 0.72; b.box(p, H + 0.1, q, L, 0.08, 0.5, P.pale, b.level ? 'fblrt' : 't')
    if (!b.level) b.box(p, H + 0.18, q, L, 0.42, 0.34, [DRY, CLAY, 0xe39a70][(j + (p > 2)) % 3], 'ft')
    for (const i of range(n)) if (b.fine || (i + j) % 2) pot(b, p - L / 2 + (i + 0.5) * 0.72, H + 0.18, q, 1.35, [0, 1, 2][j], [DRY, CLAY, 0xe39a70][(j + (p > 2)) % 3], 1)
  }
  // the yard: the kiln, the wheel, stacked jars
  ground(b, -6.75, X0, -5.65, FZ - 0.05, 0.03, 0xd6a07c); ground(b, X0, X1, -5.65, z0, 0.03, 0xd6a07c)
  const kx = -4.8, kz = -2.85
  kiln(b, kx, kz, kr); if (b.level) stain(b, onGround, kx, 0.35, 2.4, 1.5, 0x8d6a58, 0.012)
  man(b, kx + 1.02, 0.03, 0.12, pi + 0.6, { c: 0x8a5a3a, hair: 0x2c1c18, L: [-0.22, 0.98, 0.42], R: [0.2, 1.05, 0.5], hold: () => { for (const s of both) b.limb([s * 0.05 - 0.4, 1.12, 0.1], [s * 0.06 + 0.12, 0.82, 1.05], 0.05, 0.04, P.wood, 4) } })
  if (b.level) for (const j of range(b.fine ? 3 : 1)) for (const i of range(b.fine ? 4 - j : 1)) { if (b.fine) b.limb([-6.45, 0.17 + j * 0.24, -0.4 + i * 0.27 + j * 0.135], [-5.65, 0.15 + j * 0.24, -0.42 + i * 0.27 + j * 0.135], 0.13, 0.12, i % 2 ? P.wood : P.oak, 4); else b.box(-6.05, 0, 0.05, 0.8, 0.7, 1.2, P.wood, 'fblrt') }
  // the wheel
  const wx = -4.3, wz = 2.35
  if (b.level) b.at(wx, 0.03, wz, () => { if (b.fine) b.lathe([[0.3, 0], [0.12, 0.45], [0.12, 0.6]], 7, TUFA2); else b.box(0, 0, 0, 0.35, 0.6, 0.35, TUFA2, 'fblr'); b.lathe([[0.1, 0.55, 0.6], [0.58, 0.57], [0.58, 0.68], [0, 0.68]], b.fine ? 12 : 6, [P.oak, P.wood, P.pale]); b.lathe(b.fine ? [[0.14, 0.68, 0.8], [0.25, 0.9], [0.2, 1.1], [0.15, 1.16], [0.2, 1.26], [0.16, 1.26], [0.1, 1.12, 0.5]] : [[0.16, 0.68], [0.25, 0.9], [0.17, 1.26], [0, 1.2]], b.fine ? 9 : 5, WET); if (b.fine) { b.box(0.4, 0.684, 0.1, 0.09, 0.012, 0.09, INK, 't') } })
  man(b, wx - 0.05, 0.03, wz - 0.84, 0.0, { sit: true, c: 0x3f7f8a, apron: SLIP, L: [-0.24, 0.98, 0.72], R: [0.42, 1.14, 0.7], hold: () => b.limb([0.45, 0.64, 0.96], [0.4, 1.45, 0.54], 0.032, 0.032, P.pale, 4) })
  if (b.level) { b.at(-5.2, 0.03, 2.65, () => b.lathe([[0.32, 0], [0.3, 0.26], [0, 0.42]], b.fine ? 7 : 5, WET)); stain(b, onGround, wx, -wz, 2.3, 1.9, 0xb98a70, 0.012); pot(b, -5.2, 0.03, 1.85, 1.1, 1, P.clayPale) }
  // jars from the last firing, stood against each other in two rows
  if (b.level) { for (const j of range(2)) for (const i of range(b.fine ? 4 : 2)) jarOf(b, -6.4 + j * 0.46, 0.03, b.fine ? 1.7 + i * 0.46 + j * 0.2 : 1.8 + i * 1.1, 1.08, [CLAY, P.clayPale, 0xb5562e][(i + j) % 3], pi / 2, 0, j ? 0.03 : -0.03) } else b.box(-6.15, 0, 2.4, 0.9, 1.05, 1.8, CLAY, 'fblrt')
  shelves(b, X0 - 0.2, 2.2, -pi / 2, 2.7, 3, 4, { dep: 0.34 })
  low(b, -6.75, -5.6, -6.75, 1.1, 1.4); low(b, -6.6, -5.6, X0 + 0.35, -5.6, 1.4)
  // behind: the shed where pots dry in the shade, and the tank where clay settles
  const s0 = -1.55, s1 = X1, q0 = -5.65, q1 = -2.95, sy = 2.45, sw = s1 - s0, sm = (s0 + s1) / 2, sq = (q0 + q1) / 2
  lean(b, sm, sq, sw, q1 - q0, sy, 0.26, { out: 0.35, pitch: 1.35 })
  b.flag(1, () => { b.box(sm, 0, q0 + 0.13, sw, sy, 0.26, P.plaster, 'fb'); for (const s of both) b.box(sm + s * (sw / 2 - 0.13), 0, sq, 0.26, sy, q1 - q0, P.plaster, b.level ? 'fblr' : 'lr') })
  b.box(sm, sy - 0.22, q1 - 0.09, sw, 0.22, 0.2, P.wood, b.level ? 'fbd' : 'f'); if (b.level) { dado(b, faces(sm, sq, sw, q1 - q0).b, 0, 0.9, BLUE, [], C.gold); for (const p of [-1, 0, 1]) b.box(sm + p * 2.0, 0, q1 - 0.09, 0.18, sy - 0.2, 0.18, P.wood, 'fblr') } else flat(b, sm, q1 - 0.5, sw - 0.5, 0, 1.6, WET)
  if (b.level) for (const p of [3.6, 4.35]) jarOf(b, p, 0.03, -5.1, 1.35, p > 4 ? DRY : CLAY); shelves(b, 0.75, -5.05, 0, 3.6, 2, 3, { y0: 0.6, dy: 0.75, c: [DRY, SLIP, CLAY], dark: true })
  const tk = [2.0, 4.4, -2.0, -0.85]; b.box((tk[0] + tk[1]) / 2, 0, (tk[2] + tk[3]) / 2, tk[1] - tk[0], 0.5, tk[3] - tk[2], 0xc98f74, b.level ? 'fblr' : 'fl'); ground(b, ...tk, 0.5, P.travertine); ground(b, tk[0] + 0.16, (tk[0] + tk[1]) / 2 - 0.07, tk[2] + 0.16, tk[3] - 0.16, 0.51, SLIP); ground(b, (tk[0] + tk[1]) / 2 + 0.07, tk[1] - 0.16, tk[2] + 0.16, tk[3] - 0.16, 0.51, WET)
  if (b.level) { const lx = 5.75, A = [z0 - 0.95, 0.03], B = [z0 - 0.02, T + 0.75]; for (const s of both) b.limb([lx + s * 0.27, A[1], A[0]], [lx + s * 0.27, B[1], B[0]], 0.05, 0.045, P.pale, b.fine ? 4 : 3, false); if (b.fine) for (const i of range(9)) { const t = (i + 0.8) / 9.6; b.box(lx, A[1] + (B[1] - A[1]) * t, A[0] + (B[0] - A[0]) * t, 0.5, 0.06, 0.06, P.wood, 'fbt') } }
  if (b.fine) for (const [i, p] of [1.75, 2.12].entries()) jarOf(b, p, 0.0, FZ + 0.42 - i * 0.06, 0.95, i ? P.clayPale : CLAY, 0, -0.16)
  patch(b, F.r[0], -1.0, 2.3, 0.9, 0.9); { const S = faces(sm, sq, sw, q1 - q0).b[0]; patch(b, S, -1.6, 1.9, 1.5, 1.1, 'mend'); patch(b, S, 1.9, 2.7, 0.5, -1.5, 'crack') }
  wallLamp(b, 2.05, 2.15, FZ); lamp(b, 0, 2.3, FZ - 0.9, 4, 0, 0); lamp(b, bx, 2.2, FZ - 0.7, 3.4, 0, 0); lamp(b, kx, 0.8, kz + kr + 1.0, 5.5, 1, 3.6); lamp(b, kx, 3.7, kz, 2.4, 1, 0)
}

// ---------------------------------------------------------------- 4. the coppersmith, a unit for joined rows, 9 wide: pans hung across the front, a furnace, scales
// Hanging things on a map: 0 round pan with a handle, 1 shell mould, 2 bucket, 3 jug.
function copper(b, map, u, v, kind, s = 1, h = 0.06, c = COPPER) {
  if (!b.level) return
  const S = (a, q, d, e, t, o, col) => b.both(() => strip(b, map, u + a * s, v + q * s, u + d * s, v + e * s, t * s, h + o, col))
  if (!b.fine) { S(0, -0.6, 0, -0.1, 0.42, 0, kind === 1 ? BRASS : c); return }
  if (kind === 0) { S(0, 0, 0, -0.34, 0.06, 0, dim(c, 0.8)); b.both(() => { disc(b, map, u, v - 0.55 * s, 0.25 * s, h, c, 9); disc(b, map, u, v - 0.55 * s, 0.17 * s, h + 0.03, COPPER2, 7) }) }
  if (kind === 1) { S(0, 0, 0, -0.2, 0.03, 0, P.rope); b.both(() => { for (const i of range(5)) { const a = (i - 2.5) * 0.52, e = a + 0.52, q = (t, r) => map(u + Math.sin(t) * r * s, v - 0.62 * s + Math.cos(t) * r * s, h + (i % 2 ? 0.03 : 0)); b.tri(map(u, v - 0.72 * s, h), q(e, 0.32), q(a, 0.32), i % 2 ? BRASS : dim(BRASS, 0.78)) } }) }
  if (kind > 1) { const p = map(u, v, h); if (kind === 2) for (const t of both) S(0, 0, t * 0.17, -0.28, 0.035, 0, P.iron); else S(0, 0, 0, -0.2, 0.03, 0, P.rope); b.at(p[0], p[1] - 0.68 * s, p[2], () => b.lathe(kind === 2 ? [[0, 0], [0.15, 0], [0.19, 0.38], [0.21, 0.42], [0, 0.34, 0.5]] : [[0, 0], [0.1, 0], [0.18, 0.16], [0.07, 0.36], [0.11, 0.48]], 7, kind === 2 ? [c, c, COPPER2, SOOT] : [BRASS, BRASS, BRASS, COPPER2]), 0, s) }
}
// A round-bellied cauldron with two rings.
function cauldron(b, x, y, z, s, c = COPPER) { b.at(x, y, z, () => { b.lathe(b.fine ? [[0, 0, 0.8], [0.3, 0.06, 0.85], [0.5, 0.32], [0.47, 0.6], [0.38, 0.72], [0.47, 0.8], [0.4, 0.78, 0.6], [0, 0.62, 0.5]] : [[0, 0], [0.5, 0.32], [0.42, 0.78], [0, 0.6]], b.fine ? 11 : b.level ? 6 : 4, b.fine ? [c, c, COPPER2, c, c, COPPER2, SOOT] : [c, COPPER2, SOOT]); if (b.fine) for (const t of both) b.at(t * 0.47, 0.72, 0, () => b.both(() => b.lathe([[0.12, -0.02], [0.12, 0.02]], 7, BRASS)), 0, 1, pi / 2) }, 0, s) }
function row(b) {
  const width = 9, depth = 6.4, FZ = 4.3, storey = 3.75, storey2 = 2.75, top = 2.8
  const w = width, X = w / 2, d = depth, B = FZ - d, z = (FZ + B) / 2, H = storey, eave = H + storey2, F = faces(0, z, w, d), sx = 2.3, bx = -2.0, bw = 3.8, hue = 0x7a2f2a, SEAL = 0x2f6f84
  broken(b, F.f, 0, H, top, [[bx - bw / 2, bx + bw / 2], [sx - 1.5, sx + 1.5]], [], { foot: 0.76 })
  if (b.level) for (const [a, c] of [[-X, bx - bw / 2], [bx + bw / 2, sx - 1.5], [sx + 1.5, X]]) dado(b, part(F.f, a, c), 0, 1.0, hue, [], C.gold)
  shop(b, sx, FZ, 3.0, { hue, line: BRASS, back: 0xc9905c, far: [COPPER2, BRASS, COPPER], goods: ({ H, Z, map }) => {
    for (const i of range(b.fine ? 6 : 4)) copper(b, map, -1.2 + i * (b.fine ? 0.48 : 0.8), 2.55, [0, 1, 0, 3, 0, 1][i], 0.95)
    cauldron(b, sx - 1.0, H, Z, 0.62); cauldron(b, sx + 1.05, H, Z, 0.5, BRASS); if (!b.fine) return
    for (const [i, x] of [-0.42, 0.02, 0.45].entries()) b.at(sx + x, H, Z + 0.05, () => b.lathe([[0.1, 0], [0.22, 0.09], [0.24, 0.11], [0.2, 0.09], [0, 0.04, 0.8]], 8, [COPPER2, BRASS, COPPER][i]))
    for (const i of range(5)) copper(b, map, -1.1 + i * 0.55, 1.85, [1, 0, 1, 0, 1][i], 0.8)
  } })
  // the work bay: scales, furnace, the man at the stake, as on the relief in Naples
  if (b.level) {
    room(b, bx, FZ, bw, 0.06, top - 0.06, 3.0, { back: 0xa86f4c, side: 0x8a5a40, floor: 0xb98f70, glow: 0.35 })
    const fx = bx - 0.9, fz = FZ - 2.4
    blocks(b, fx, 0.06, fz, 1.3, 0.85, 1.0, 'flr', BRICK, 0.28, 0.45); b.quad([fx - 0.65, 0.91, fz + 0.5], [fx + 0.65, 0.91, fz + 0.5], [fx + 0.65, 0.91, fz - 0.5], [fx - 0.65, 0.91, fz - 0.5], SOOT); fire(b, fx, 0.91, fz + 0.12, 0.45, 0.3, 4, 0.6)
    b.box(fx, 2.05, fz - 0.05, 1.5, 0.2, 1.1, P.wood, 'flrd'); taper(b, fx, fz - 0.05, 1.5, 1.1, 2.25, 1.0, 0.8, top, 0xb07c5a, -0.1)
    man(b, bx - 1.0, 0.06, FZ - 0.95, 0.35, { sit: true, c: 0xc98a34, apron: LEATHER, L: [-0.26, 0.9, 0.55], R: [0.26, 1.5, 0.4], hold: () => hammer(b, [0.26, 1.5, 0.4], [0.1, 1.72, 0.72], 0.7) })
    b.at(bx - 0.82, 0.06, FZ - 0.36, () => { b.lathe([[0.2, 0], [0.18, 0.4], [0, 0.4]], b.fine ? 6 : 4, P.oak); b.at(0, 0.88, 0, () => b.lathe([[0.44, -0.34], [0.42, -0.1], [0.24, 0.08], [0, 0.12]], b.fine ? 10 : 6, [COPPER, COPPER2, COPPER]), 0, 1, 0.2) })
    // weighing copper on hanging scales, his child at his tunic
    const X1 = bx + 0.95, Z1 = FZ - 0.75, Y = 2.02
    if (b.fine) { b.limb([X1, top, Z1], [X1, Y, Z1], 0.025, 0.025, IRON, 3, false); b.box(X1, Y - 0.04, Z1, 1.3, 0.07, 0.06, BRASS, 'fblrtd'); for (const s of both) { const q = Y - 0.72 - s * 0.05; for (const t of both) b.limb([X1 + s * 0.6, Y, Z1], [X1 + s * 0.6 + t * 0.22, q + 0.08, Z1], 0.012, 0.012, P.iron, 3, false); b.at(X1 + s * 0.6, q, Z1, () => { b.lathe([[0.08, 0], [0.25, 0.09], [0, 0.05, 0.7]], 8, BRASS); b.box(0, 0.05, 0, 0.2, 0.13, 0.14, s > 0 ? COPPER2 : IRON, 'fblrt') }) } }
    man(b, X1, 0.06, FZ - 1.4, 0, { c: 0x4f7f86, hair: 0x2c1c18, L: [-0.2, 1.62, 0.5], R: [0.3, 1.3, 0.56] }); man(b, X1 + 0.52, 0.06, FZ - 1.45, -0.7, { c: 0xe0b45a, hair: 0x7a4a2a, s: 0.56, L: [-0.3, 1.5, 0.5], R: [0.2, 1.2, 0.4] })
  } else { flat(b, bx, FZ - 0.02, bw, 0, top, 0x7a4a2e, 1.0); flat(b, bx - 0.8, FZ, 1.1, 0.5, 1.4, HOT, 1.7); flat(b, bx + 0.8, FZ, 0.9, 0.4, 1.4, COPPER) }
  lintel(b, bx, FZ, bw, top)
  // a pole of copper right across the front, under the upper floor
  const P0 = 0.42, line = (p, q, h) => [p, q, FZ + P0 + h]
  if (b.level) { b.limb([-X + 0.25, 3.32, FZ + P0], [X - 0.25, 3.32, FZ + P0], 0.05, 0.05, P.pale, b.fine ? 5 : 3); if (b.fine) for (const p of [-4.0, -0.02, 4.0]) { b.box(p, 3.36, FZ + 0.24, 0.09, 0.09, 0.5, P.iron, 'fblrtd') } }
  const hung = [[-3.7, 0], [-3.1, 2], [-2.5, 1], [-1.95, 0], [-1.35, 3], [-0.75, 0], [0.75, 1], [1.3, 0], [1.9, 2], [2.5, 0], [3.1, 1], [3.7, 0]]
  for (const [i, [p, k]] of hung.entries()) if (b.fine || i % 2 === 0) copper(b, line, p, 3.28, k, 1.12, 0, i % 4 === 3 ? COPPER2 : COPPER); if (!b.level) for (const p of [-2.2, 2.2]) flat(b, p, FZ + P0, 3.2, 2.7, 3.1, COPPER2)
  // upstairs, in timber, flush with the neighbours; the great cauldron is the sign
  const up = { f: [win(-3.45, 4.7, 0.75, 1.1, 'open', SEAL), win(-1.6, 4.7, 0.75, 1.1, 'half', SEAL), win(1.6, 4.7, 0.75, 1.1, 'open', SEAL, { pot: 1 }), win(3.45, 4.7, 0.75, 1.1, 'ajar', SEAL)], b: [win(-2.9, 4.6, 0.7, 1, 'open', RAW), win(-0.4, 4.6, 0.7, 1, 'shut', RAW), win(3.0, 4.6, 0.7, 1, 'open', RAW)] }
  oldFace(b, F.f, H, eave, P.plaster, up.f); b.box(0, H - 0.1, FZ + 0.06, w, 0.22, 0.14, P.wood, b.level ? 'ftdlr' : 'f'); if (b.level) timbered(b, F.f, H + 0.1, eave, up.f, { bays: 6, brace: 'near' }); else timbered(b, F.f, H + 0.1, eave, up.f, { bays: 5, far: true, tops: false })
  b.box(0, 5.55, FZ + 0.5, 0.13, 0.13, 1.0, P.oak, b.level ? 'fblrtd' : 'lrt'); if (b.level) { b.limb([0, 4.75, FZ], [0, 5.55, FZ + 0.75], 0.05, 0.05, P.oak, 4, false); for (const s of both) b.limb([0, 5.55, FZ + 0.85], [s * 0.4, 5.08, FZ + 0.85], 0.025, 0.025, IRON, 3, false) } cauldron(b, 0, 4.42, FZ + 0.85, 0.92)
  b.flag(1, () => { for (const s of both) { const g = [[s * X, 0, FZ], [s * X, 0, B], [s * X, eave, B], [s * X, eave, FZ]]; s > 0 ? b.quad(...g, P.plaster) : b.quad(g[1], g[0], g[3], g[2], P.plaster) } })
  if (b.level) for (const s of both) { const k = s < 0 ? F.l : F.r; patch(b, k[0], s * 0.8, 2.3, 2.0, 1.5, 'mend'); patch(b, k[0], -s * 1.4, 4.9, 1.4, 1.1, 'mend') }
  pitched(b, 0, z, w, d, eave, { rise: 0.42, out: 0.42, end: 0, vent: false, boards: [], pitch: 1.0, row: 1.1 })
  chimney(b, bx - 0.9, FZ - 2.6, 0.8, eave + 0.5, 8.75)
  const bh = [door(-0.4, 1.1, 0.1, 2.3), win(-2.9, 1.9, 0.7, 0.9, 'lattice', RAW), win(3.0, 1.9, 0.7, 0.9, 'half', SEAL)]
  oldFace(b, F.b, 0, eave, P.plaster, [...bh, ...up.b], { foot: 0.78 }); if (b.level) dado(b, F.b, 0, 1.0, hue, bh, C.gold); patch(b, F.b[0], 1.3, 3.4, 1.5, 0.8)
  // the back yard: a casting pit with its moulds, scrap to melt, charcoal
  ground(b, -4.4, 4.4, -5.9, B, 0.03, 0xc9a183)
  const yw = (a, c, p, q) => { const x = (a + c) / 2, r = (p + q) / 2; b.flag(1, () => b.box(x, 0, r, c - a, 2.1, q - p, P.plaster, 'fblr')); b.box(x, 2.1, r, c - a, 0.1, q - p, TILE, 't') }
  yw(-4.5, -4.3, -5.95, B); yw(4.3, 4.5, -5.95, B); yw(-4.3, -1.6, -5.95, -5.75); yw(-0.35, 4.3, -5.95, -5.75); gate(b, -0.975, -5.85, 1.25, 1.95)
  if (b.level) {
    b.at(2.5, 0.03, -4.0, () => { b.lathe([[1.0, 0], [0.95, 0.42], [0.66, 0.42], [0.6, 0.02, 0.4]], b.fine ? 11 : 7, [BRICK, TILE, SOOT]); b.lathe([[0.62, 0.03], [0, 0.03]], b.fine ? 9 : 5, SOOT); b.lathe([[0.3, 0.02], [0.24, 0.42], [0.1, 0.62], [0.14, 0.68]], b.fine ? 7 : 4, 0xc08a68); b.lit(1.8, () => b.lathe([[0.13, 0.68], [0, 0.66]], b.fine ? 7 : 4, C.flame)) })
    b.at(-3.5, 0.03, -4.9, () => b.lathe([[0.95, 0], [0.6, 0.4], [0, 0.75]], b.fine ? 8 : 5, [COAL, SOOT])); basket(b, 3.75, -2.75, 0.85, COPPER); basket(b, -3.7, -2.75, 0.75, COAL)
  }
  if (b.fine) { cauldron(b, 0.75, 0.0, -5.2, 0.85, dim(COPPER, 0.75)); for (const [i, [x, q]] of [[3.75, -5.0], [3.4, -5.35], [3.9, -5.4]].entries()) b.box(x, 0.03, q, 0.5, 0.1, 0.26, i % 2 ? COPPER : dim(COPPER, 0.7), 'fblrt', i) ; b.limb([1.3, 0.05, -5.0], [1.0, 1.9, -5.65], 0.035, 0.035, IRON, 4) }
  cauldron(b, 0.36, 0, FZ + 0.5, 0.75, COPPER2)
  wallLamp(b, 0.3, 2.2, FZ); lamp(b, sx, 2.4, FZ - 0.9, 4.2, 0, 0); lamp(b, bx - 0.9, 1.6, FZ - 1.6, 5, 0, 0); lamp(b, bx + 0.8, 2.4, FZ - 0.6, 3, 0, 0)
}

export default {
  id: 'workshop', kind: 'street', name: 'Fabrica', sub: 'Workshops, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Cicero says Catiline met his friends "in the street of the scythe-makers" in 63 BC, and Livy puts the timber men outside the Porta Trigemina. In Rome, trades gave their names to places.' },
    { kind: 'known', text: "A marble relief from Pompeii, now in Naples, shows a coppersmith's shop: scales with a child at the weigher's tunic, a smith at an anvil, buckets, plates and shell-shaped moulds on show." },
    { kind: 'known', text: "On a pier in Pompeii's Via di Mercurio, men were painted carrying a litter with Minerva, Daedalus and two workers planing a board. Usually called the carpenters' shop; some scholars think it sold perfume." },
    { kind: 'known', text: "Painters at Pompeii put Vulcan's head on a metalworker's furnace and showed potters seated at low turntables with a pole, perhaps to spin them. Our smith and potter copy both." },
    { kind: 'likely', text: 'Workshops like these in Rome at our date. The buildings, tools and pictures we can copy are mostly from Pompeii, about 125 years later, and Ostia, later still.' },
    { kind: 'likely', text: 'The iron tyre was heated red hot, dropped over the wooden wheel and cooled, so that it shrank tight. Seamless tyres from Pompeii and later finds point to this.' },
    { kind: 'guessed', text: "The forge in the open yard, so you can see it; smiths like shade, to judge the heat by its colour. Also guessed: hoods, chimneys, the hoist, colours, signs, and pots drying on the roof." },
  ],
  pieces: { smithy: { w: 14, d: 12, draw: smithy }, carpenter: { w: 10, d: 12, draw: carpenter }, potter: { w: 14, d: 12, draw: potter }, row: { w: 9, d: 12, draw: row } },
}
