// The fullonica, the fuller's workshop: three for the city lots, and a unit for joined rows. Sources and guesses: sources/fullonica.md
import { P, C, dim, pi, lamp, faces, pitched, awning, wallLamp, fleck, bar, casement as win, door, oldFace, dado, patch, timbered, hipped, pier, rope } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const RAW = 0xb07c4c, TILE = 0xc9653a, TUFA = 0xb9925f, LIME = 0xe2b79a, LIME2 = 0xc98f74, RIM = 0xf3e2c4, WICKER = 0xc08b46, SKIN = 0xc9814f, HAIR = 0x3a1f1c, INK = 0x33211c, OLIVE = 0x7d8c46
// Water gets cloudier from the clean basin to the dirty one; suds in the tubs.
const WATER = [0x2f9aa6, 0x58b2ae, 0x9dc8b6], FOAM = 0xd6f0e6, SUDS = [0.93, 0.93, 0.8]
const WHITE = [1.06, 1.01, 0.86], SAFFRON = 0xf0b02e, CRIMSON = 0xc4302b, SEA = 0x2f8fa3, PURPLE = 0x7a2a5a, ROSE = 0xe58f78, MOSS = 0x7f9a44

// ---------------------------------------------------------------- walls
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
function room(b, x, z, w, v0, h, D, { back = 0xc98f5e, side = 0xb07850, floor = 0xcfa884, glow = 0 } = {}) {
  if (glow) return b.lit(glow, () => room(b, x, z, w, v0, h, D, { back, side, floor }))
  const a = x - w / 2, c = x + w / 2, t = v0 + h, e = z - D
  b.quad([a, v0, z], [a, v0, e], [a, t, e], [a, t, z], side); b.quad([c, v0, e], [c, v0, z], [c, t, z], [c, t, e], side)
  b.quad([a, v0, e], [c, v0, e], [c, t, e], [a, t, e], back); b.quad([a, t, e], [c, t, e], [c, t, z], [a, t, z], dim(side, 0.7))
  b.quad([a, v0, z], [c, v0, z], [c, v0, e], [a, v0, e], floor); b.quad([a, 0, z], [c, 0, z], [c, v0, z], [a, v0, z], P.travertine)
}
const flat = (b, x, z, w, y0, y1, c, glow = 0) => b.lit(glow, () => b.quad([x - w / 2, y0, z], [x + w / 2, y0, z], [x + w / 2, y1, z], [x - w / 2, y1, z], c))
function lintel(b, x, z, w, y, t = 0.28) { b.box(x, y, z + 0.06, w + 0.5, t, 0.3, P.wood, b.level ? 'fltrd' : 'f') }
// A wall that stands by itself with a coping of tile, from (x0, z0) to (x1, z1), standing on y.
function low(b, x0, z0, x1, z1, h, t = 0.3, y = 0) {
  const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  b.at((x0 + x1) / 2, y, (z0 + z1) / 2, () => {
    if (!b.level) return b.flag(1, () => b.box(0, 0, 0, l, h + 0.1, t, P.plaster, 'fbt'))
    b.flag(1, () => b.box(0, 0, 0, l, h, t, P.plaster, 'fblr'))
    const n = b.fine ? Math.max(1, Math.round(l / 0.9)) : 1
    for (let i = 0; i < n; i++) b.box(-l / 2 + (l * (i + 0.5)) / n, h, 0, l / n - (b.fine ? 0.03 : 0), 0.1, t + 0.14, b.fine ? b.jit(TILE, 0.09) : TILE, b.fine ? 'fblrtd' : 'fbt')
  }, yaw)
}
const ground = (b, x0, x1, z0, z1, y = 0.03, c = 0xdcb394) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
const shade = (b, x, z, w, y, reach, drop) => { if (b.level) return awning(b, x, z, w, y, reach, drop); for (const i of [-1, 0, 1]) { const q = () => b.both(() => b.quad([x + (i - 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y, z], [x + (i - 0.5) * w / 3, y, z], i ? 0xffffff : P.linen)); i ? b.flag(3, q) : q() } }

// ---------------------------------------------------------------- cloth
// A cloth over a pole from p to q, its middle a share t of the way along: w wide, hanging `drop` in front and less behind.
// c: colour, or null for the house's cloth tint. how: 'toga' (half round), 'clavi' (two stripes), 'hem' (a band), 'one' (front only).
function sheet(b, p, q, [t, w, drop, c, how]) {
  const L = Math.hypot(q[0] - p[0], q[2] - p[2]), dx = (q[0] - p[0]) / L, dz = (q[2] - p[2]) / L, m = t * L, Y = (u) => p[1] + ((q[1] - p[1]) * u) / L + 0.05
  const at = (u, v, o) => [p[0] + dx * (m + u) - dz * o, Y(m + u) - v, p[2] + dz * (m + u) + dx * o]
  const col = c ?? 0xffffff, toga = how === 'toga', n = b.fine ? (toga ? 6 : Math.max(2, Math.round(w / 0.68))) : b.level && toga ? 4 : 1, seed = m * 3.1 + p[2] + p[1]
  const fall = (i) => drop * (!toga ? 1 : n < 2 ? 0.82 : 0.42 + 0.58 * Math.sin((pi * i) / n)), wave = (i, k) => (b.fine ? 0.075 * k * Math.sin(i * 2.4 + seed) : 0), U = (i) => -w / 2 + (w * i) / n, S = dx < 0 || (dx === 0 && dz > 0) ? -1 : 1
  const draw = () => b.both(() => {
    for (let i = 0; i < n; i++) {
      const j = i + 1, k = b.fine && i % 2 ? 0.93 : 1
      if (!b.fine) { b.quad(at(U(i), fall(i), 0.1 * S), at(U(j), fall(j), 0.1 * S), at(U(j), 0, 0), at(U(i), 0, 0), col, 0.92, 0.92, 1, 1); continue }
      const A = (a, v, o) => at(U(a), fall(a) * v, S * (o + wave(a, v)))
      b.quad(A(i, 0.5, 0.09), A(j, 0.5, 0.09), A(j, 0, 0.03), A(i, 0, 0.03), dim(col, k)); b.quad(A(i, 1, 0.1), A(j, 1, 0.1), A(j, 0.5, 0.09), A(i, 0.5, 0.09), dim(col, k), 0.86, 0.86, 1, 1)
      if (how !== 'one') b.quad(A(j, 0.68, -0.13), A(i, 0.68, -0.13), A(i, 0, -0.03), A(j, 0, -0.03), dim(col, k * 0.94), 0.86, 0.86, 1, 1)
      if (how !== 'one') b.quad(A(i, 0, 0.03), A(j, 0, 0.03), A(j, 0, -0.03), A(i, 0, -0.03), col)
    }
  })
  b.sway(0.05, () => (c ? draw() : b.flag(3, draw)))
  if (!b.fine) return
  const band = (a, d, f, g, k) => b.both(() => b.quad(at(a, d, S * k), at(f, d, S * k), at(f, g, S * k * 0.8), at(a, g, S * k * 0.8), PURPLE))
  if (how === 'clavi') for (const s of both) band(s * w * 0.2 - 0.05, drop * 0.97, s * w * 0.2 + 0.05, 0.02, 0.21)
  if (how === 'hem') for (let i = 0; i < n; i++) b.both(() => { const A = (a, v, o) => at(U(a), drop * v, S * (o + wave(a, v))); b.quad(A(i, 0.94, 0.125), A(i + 1, 0.94, 0.125), A(i + 1, 0.84, 0.125), A(i, 0.84, 0.125), PURPLE) })
}
// A pole from p to q with cloths on it; foot: height its two forked posts stand on, or null if it is fixed to something else.
function rack(b, p, q, list, foot = null) {
  if (b.level) b.limb(p, q, 0.05, 0.045, P.pale, b.fine ? 5 : 3, false)
  if (foot !== null && b.level) for (const [x, y, z] of [p, q]) { b.limb([x, foot, z], [x, y + (b.fine ? 0 : 0.1), z], 0.06, 0.05, P.wood, b.fine ? 5 : 3, false); if (b.fine) for (const s of both) b.limb([x, y - 0.12, z], [x, y + 0.16, z + s * 0.12], 0.035, 0.03, P.wood, 4, false) }
  for (const [i, s] of list.entries()) if (b.level || !s[5]) sheet(b, p, q, s, i)
}
// A tunic on a line, arms out: x along the wall map, top at v.
function tunic(b, map, u, v, h, c, s = 1, stripes = true) {
  const f = (x, y, o = 0) => map(u + x * s, v + y * s, h + o), draw = () => b.both(() => { b.quad(f(-0.34, -1.05), f(0.34, -1.05), f(0.26, 0), f(-0.26, 0), c ?? 0xffffff, 0.86, 0.86, 1, 1); if (b.level) for (const t of both) b.quad(f(t * 0.26, -0.42), f(t * 0.56, -0.36), f(t * 0.54, -0.02), f(t * 0.2, 0), c ?? 0xffffff) })
  c ? draw() : b.flag(3, draw)
  if (stripes && b.fine) for (const t of both) b.both(() => b.quad(f(t * 0.17 - 0.035, -1.03, 0.02), f(t * 0.17 + 0.035, -1.03, 0.02), f(t * 0.13 + 0.035, 0, 0.02), f(t * 0.13 - 0.035, 0, 0.02), PURPLE))
}
// Folded clothes, n high.
function folded(b, x, y, z, n, k = 0, w = 0.5, d = 0.42) {
  const list = [WHITE, SEA, WHITE, SAFFRON, CRIMSON, WHITE, ROSE, PURPLE]
  if (!b.fine) return b.box(x, y, z, w, n * 0.11, d, list[(k * 3 + n) % 8], 'ft')
  for (let i = 0; i < n; i++) b.box(x + (fleck(k, i) - 0.5) * 0.05, y + i * 0.11, z + (fleck(i, k) - 0.5) * 0.04, w * (0.92 + 0.1 * fleck(i, k + 3)), 0.1, d, list[(k * 3 + i) % 8], i === n - 1 ? 'fblrt' : 'flr')
}

// ---------------------------------------------------------------- people at work
// A fuller, 2.2 m tall. pose: 'tread' (arms on the walls beside him, one knee up), 'work' (both hands forward), 'wade' (the same, up to the hips in water).
function man(b, x, y, z, ry, { pose = 'tread', c = 0xb5623a, hair = HAIR, wreath = false } = {}) {
  if (!b.level) return
  b.at(x, y, z, () => {
    if (!b.fine) { b.box(0, pose === 'wade' ? 0.5 : 0.62, 0, 0.6, pose === 'wade' ? 0.98 : 0.86, 0.42, c, 'fblr'); b.box(0, 1.48, 0, 0.5, 0.4, 0.46, SKIN, 'fblr'); b.box(0, 1.84, 0, 0.58, 0.32, 0.54, hair, 'fblrt'); if (pose !== 'wade') b.box(0, 0, 0, 0.34, 0.65, 0.2, SKIN, 'fb'); return }
    if (pose === 'tread') { b.limb([-0.15, 0.2, 0], [-0.15, 0.8, 0], 0.1, 0.13, SKIN, 5, false); b.limb([0.16, 0.32, 0.13], [0.16, 0.66, 0.1], 0.085, 0.115, SKIN, 5, false) }
    if (pose === 'work') for (const s of both) { b.limb([s * 0.15, 0.08, 0], [s * 0.15, 0.8, 0], 0.1, 0.13, SKIN, 5, false); b.box(s * 0.15, 0, 0.05, 0.2, 0.12, 0.34, P.oak, 'fblrt') }
    const t = b.jit(c, 0.05)
    b.at(0, 0, 0, () => b.lathe([[0.4, 0.58, 0.8], [0.31, 0.98], [0.35, 1.02], [0.36, 1.32], [0.17, 1.5]], 7, [t, P.wood, t, t]), 0, [1, 1, 0.74])
    for (const s of both) { const e = pose === 'tread' ? [s * 0.47, 1.2, 0.02] : [s * 0.4, 1.1, 0.16], h = pose === 'tread' ? [s * 0.55, 1.1, 0.12] : [s * 0.18, pose === 'wade' ? 0.98 : 1.24, 0.46]; b.limb([s * 0.3, 1.38, 0], e, 0.13, 0.1, t, 5, false); b.limb(e, h, 0.085, 0.08, SKIN, 5, false) }
    b.lathe([[0.15, 1.44, 0.7], [0.27, 1.58], [0.28, 1.86], [0.2, 1.96]], 7, SKIN, 0, tau, pi / 7)
    for (const [k, y0, r0, y1, r1] of [[0, 1.78, 0.29, 1.92, 0.35], [0.45, 1.92, 0.36, 2.1, 0.27]]) b.lathe([[r0, y0, 0.75], [r1, y1, 1.1]], 7, hair, 0, tau, k); b.lathe([[0.28, 2.09], [0, 2.2]], 7, hair, 0, tau, 0.45); b.box(0, 1.56, -0.2, 0.46, 0.36, 0.16, hair, 'blr')
    for (const s of both) b.box(s * 0.1, 1.7, 0.262, 0.06, 0.08, 0.02, INK, 'f'); b.box(0, 1.6, 0.28, 0.07, 0.1, 0.07, dim(SKIN, 0.9), 'flrt')
    if (wreath) b.lathe([[0.35, 1.86], [0.38, 1.98]], 7, OLIVE, 0, tau, 0.2)
  }, ry)
}
// The little owl of Minerva, facing +z.
function owl(b, x, y, z, ry = 0, s = 1, thick = 1) {
  if (!b.level) return
  const c = 0xa8764a, pale = 0xf0d9b0
  b.at(x, y, z, () => {
    if (!b.fine) { b.box(0, 0, 0, 0.36, 0.7, 0.3, c, 'fblrt'); return b.quad([-0.14, 0.44, 0.16], [0.14, 0.44, 0.16], [0.14, 0.62, 0.16], [-0.14, 0.62, 0.16], C.gold) }
    b.lathe([[0.1, 0, 0.7], [0.2, 0.12], [0.22, 0.32], [0.17, 0.46]], 7, c, 0, tau, pi / 7); b.lathe([[0.17, 0.44, 0.8], [0.23, 0.54], [0.21, 0.68], [0, 0.73]], 7, dim(c, 1.1), 0, tau, pi / 7)
    b.quad([-0.1, 0.08, 0.2], [0.1, 0.08, 0.2], [0.12, 0.38, 0.225], [-0.12, 0.38, 0.225], pale)
    for (const t of both) {
      b.both(() => b.tri([t * 0.06, 0.66, 0.12], [t * 0.2, 0.62, 0.06], [t * 0.17, 0.84, 0.05], dim(c, 0.75)))
      for (const [r, o, k] of [[0.095, 0.225, pale], [0.068, 0.235, C.gold], [0.032, 0.245, INK]]) { const q = (i) => [t * 0.1 + Math.cos((i * tau) / 6) * r, 0.57 + Math.sin((i * tau) / 6) * r, o]; b.quad(q(0), q(1), q(2), q(3), k); b.quad(q(0), q(3), q(4), q(5), k) }
      b.box(t * 0.07, -0.03, 0.1, 0.08, 0.05, 0.14, C.gold, 'flrt')
    }
    b.tri([-0.04, 0.54, 0.24], [0, 0.45, 0.27], [0.04, 0.54, 0.24], P.oak)
  }, ry, [s, s, s * thick])
}
// The fullers' sign: an owl on a round painted board on a wall, facing +z.
function sign(b, x, y, z, r, ground = 0x2c5566) {
  if (!b.level) return b.box(x, y - r * 0.8, z, r * 1.6, r * 1.6, 0.12, ground, 'f')
  b.at(x, y, z, () => { b.lathe([[r * 1.14, 0], [r * 1.14, 0.06], [r, 0.08], [0, 0.08]], b.fine ? 12 : 6, b.fine ? [P.wood, C.gold, ground] : ground) }, 0, 1, pi / 2)
  owl(b, x, y - r * 0.8, z + 0.12, 0, r * 2.05, 0.6)
}

// ---------------------------------------------------------------- treading stalls and basins
// A row of n niches between low walls, a tub in each. Its back is at (x, z); it opens to +z before turning by ry.
const DEEP = 1.2
function stalls(b, x, z, ry, n, { p = 1.28, men = {}, h = 1.04, back = 1.3, cloth = [SAFFRON, null, CRIMSON, WHITE, SEA, ROSE] } = {}) {
  const L = n * p + 0.2, X = (i) => (i - (n - 1) / 2) * p
  b.at(x, 0, z, () => {
    if (!b.level) { b.box(0, 0, 0.1, L, back, 0.2, LIME, 'fbt'); for (let i = 0; i <= n; i += n) b.box((i - n / 2) * p, 0, DEEP / 2, 0.2, h, DEEP, LIME, 'flr'); for (let i = 0; i < n; i++) b.quad([X(i) - 0.38, 0.4, 1.08], [X(i) + 0.38, 0.4, 1.08], [X(i) + 0.38, 0.4, 0.3], [X(i) - 0.38, 0.4, 0.3], i % 2 ? SUDS : TILE); return }
    b.box(0, 0, 0.1, L, back, 0.2, LIME, b.fine ? 'fblr' : 'fb'); b.box(0, back, 0.1, L + 0.08, 0.09, 0.28, TILE, b.fine ? 'fblrt' : 'fbt')
    b.quad([-L / 2, 0.05, DEEP], [L / 2, 0.05, DEEP], [L / 2, 0.05, 0.2], [-L / 2, 0.05, 0.2], LIME2)
    for (let i = 0; i <= n; i++) { const q = (i - n / 2) * p; b.box(q, 0, (DEEP + 0.2) / 2, 0.18, h, DEEP - 0.2, LIME, 'flr'); b.box(q, h, (DEEP + 0.24) / 2, 0.27, 0.08, DEEP - 0.16, RIM, b.fine ? 'flrt' : 't') }
    for (let i = 0; i < n; i++) {
      const c = cloth[i % cloth.length], m = men[i]
      b.at(X(i), 0.04, 0.72, () => {
        if (!b.fine) return b.lathe([[0.4, 0], [0.47, 0.38], [0, 0.34]], 6, [TILE, SUDS])
        b.lathe([[0.36, 0, 0.75], [0.45, 0.32], [0.49, 0.36], [0.47, 0.42], [0.41, 0.4], [0.39, 0.28, 0.8]], 8, [P.clay, P.clayPale, P.clayPale, P.clayPale, P.clay]); b.lathe([[0.4, 0.29], [0, 0.31]], 8, SUDS)
        const draw = () => b.both(() => { // the washing: a heap in the tub, an end over the edge
          b.at(0.02, 0.28, -0.02, () => b.lathe([[0.31, 0], [0.2, 0.1], [0, 0.12]], 6, c ?? 0xffffff), i)
          const k = i % 2 ? 0.12 : -0.14, f = (u, v, o) => [k + u, v, o]
          if (!m) { b.quad(f(-0.16, 0.44, 0.44), f(0.14, 0.44, 0.45), f(0.12, 0.36, 0.2), f(-0.12, 0.36, 0.2), c ?? 0xffffff); b.quad(f(-0.18, 0.1, 0.47), f(0.17, 0.06, 0.49), f(0.14, 0.44, 0.45), f(-0.16, 0.44, 0.44), dim(c ?? 0xffffff, 0.92)) }
        })
        c ? draw() : b.flag(3, draw)
      })
      if (m && (b.fine || !m.near)) man(b, X(i), 0.05, 0.7, 0, m)
    }
  }, ry)
}
// Basins in a chain, each lower than the last, the water running from one to the next. Starts at (x, z) and runs to +z before turning by ry.
// list: [length, height of the rim, washing in it?]. feed: a spout pours into the first.
function basins(b, x, z, ry, w, list, { tone = 0 } = {}) {
  const W = w / 2, t = 0.2
  b.at(x, 0, z, () => {
    let z0 = 0
    list.forEach(([d, h, wash], i) => {
      const z1 = z0 + d, a = i ? z0 : z0 + t, e = z1 - t, Y = h - 0.15, I = W - t, water = WATER[Math.min(2, i + tone)], last = i === list.length - 1
      const side = (p, q, y0, y1, c, k = 1) => b.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], c, k, k, 1, 1)
      side([-W, z0], [-W, z1], 0, h, LIME, 0.82); side([W, z1], [W, z0], 0, h, LIME, 0.82); side([-W, z1], [W, z1], 0, h, LIME, 0.82); if (!i) side([W, z0], [-W, z0], 0, h, LIME, 0.82)
      const top = (x0, x1, p, q) => b.quad([x0, h, q], [x1, h, q], [x1, h, p], [x0, h, p], RIM)
      if (!b.level) { b.lit(0.35, () => b.quad([-I, h + 0.01, e], [I, h + 0.01, e], [I, h + 0.01, a], [-I, h + 0.01, a], water)); top(-W, W, z0, z1); z0 = z1; return }
      top(-W, -I, z0, z1); top(I, W, z0, z1); top(-I, I, e, z1); if (!i) top(-I, I, z0, a)
      side([-I, e], [-I, a], Y - 0.02, h, LIME2); side([I, a], [I, e], Y - 0.02, h, LIME2); side([I, e], [-I, e], Y - 0.02, h, LIME2); if (!i) side([-I, a], [I, a], Y - 0.02, h, LIME2)
      b.lit(0.35, () => {
        b.quad([-I, Y, e], [I, Y, e], [I, Y, a], [-I, Y, a], water)
        if (b.fine) for (const [u, v, l] of [[-0.35, 0.3, 0.34], [0.3, 0.55, 0.4], [-0.15, 0.82, 0.3]]) { const X = u * I, Z = a + (e - a) * v; b.quad([X - l, Y + 0.01, Z + 0.03], [X + l * 0.8, Y + 0.01, Z + 0.045], [X + l, Y + 0.01, Z - 0.03], [X - l * 0.7, Y + 0.01, Z - 0.04], dim(FOAM, 0.96)) }
        if (!last) { // over the edge and down
          const y = list[i + 1][1] - 0.15
          b.quad([-0.26, h + 0.012, z1], [0.26, h + 0.012, z1], [0.26, h + 0.012, e], [-0.26, h + 0.012, e], water)
          b.both(() => b.quad([-0.3, y, z1 + 0.12], [0.3, y, z1 + 0.12], [0.26, h + 0.012, z1], [-0.26, h + 0.012, z1], FOAM))
          if (b.fine) { const q = (k) => [Math.sin((k * tau) / 7) * 0.46, y + 0.012, z1 + 0.14 + Math.max(-0.12, Math.cos((k * tau) / 7) * 0.24)]; for (let k = 0; k < 7; k++) b.tri([0, y + 0.012, z1 + 0.14], q(k), q(k + 1), FOAM) }
        }
      })
      if (wash !== undefined && wash !== false && b.fine) { // a cloth afloat
        const cz = a + (e - a) * 0.62, q = (k, r, y) => [I * 0.32 + Math.sin((k * tau) / 7) * r * (0.8 + 0.4 * fleck(k % 7, i)), y, cz + Math.cos((k * tau) / 7) * r * 0.8], paint = () => { for (let k = 0; k < 7; k++) { b.tri([I * 0.32, Y + 0.1, cz], q(k, 0.24, Y + 0.05 + 0.05 * (k % 2)), q(k + 1, 0.24, Y + 0.05 + 0.05 * ((k + 1) % 7 % 2)), wash ?? 0xffffff); b.quad(q(k, 0.46, Y + 0.005), q(k + 1, 0.46, Y + 0.005), q(k + 1, 0.24, Y + 0.05 + 0.05 * ((k + 1) % 7 % 2)), q(k, 0.24, Y + 0.05 + 0.05 * (k % 2)), wash ?? 0xffffff, 0.86, 0.86, 1, 1) } }
        wash === null ? b.flag(3, paint) : paint()
      }
      z0 = z1
    })
  }, ry)
}
// One basin by itself, [x0, x1, z0, z1], h high, for pools cut up in other ways; and water running over a rim at (x, z), turned by ry.
function vat(b, [x0, x1, z0, z1], h, water, wash) {
  const t = 0.2, Y = h - 0.15, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, X = (x1 - x0) / 2 - t, Z = (z1 - z0) / 2 - t
  b.box(cx, 0, cz, x1 - x0, h, z1 - z0, LIME, b.level ? 'fblr' : 'fl')
  if (!b.level) { b.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], RIM); return b.lit(0.35, () => b.quad([cx - X, h + 0.02, cz + Z], [cx + X, h + 0.02, cz + Z], [cx + X, h + 0.02, cz - Z], [cx - X, h + 0.02, cz - Z], water)) }
  const top = (a, c, d, e) => b.quad([a, h, e], [c, h, e], [c, h, d], [a, h, d], RIM), inn = (p, q) => b.quad([p[0], Y - 0.02, p[1]], [q[0], Y - 0.02, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], LIME2), A = cx - X, B = cx + X, D = cz - Z, E = cz + Z
  top(x0, A, z0, z1); top(B, x1, z0, z1); top(A, B, z0, D); top(A, B, E, z1); inn([A, E], [A, D]); inn([B, D], [B, E]); inn([B, E], [A, E]); inn([A, D], [B, D])
  b.lit(0.35, () => { b.quad([A, Y, E], [B, Y, E], [B, Y, D], [A, Y, D], water); if (b.fine) for (const [u, v, l] of [[-0.5, -0.45, 0.4], [0.35, 0.05, 0.45], [-0.2, 0.6, 0.32]]) { const p = cx + u * X, q = cz + v * Z; b.quad([p - l, Y + 0.01, q + 0.03], [p + l * 0.8, Y + 0.01, q + 0.045], [p + l, Y + 0.01, q - 0.03], [p - l * 0.7, Y + 0.01, q - 0.04], dim(FOAM, 0.96)) } })
  if (wash && b.fine) b.at(cx + X * 0.35, Y - 0.02, cz + Z * 0.3, () => b.lathe([[0.46, 0, 0.85], [0.24, 0.08], [0, 0.12]], 7, wash), cx)
}
const spill = (b, x, z, ry, h, to, water) => b.level && b.lit(0.35, () => b.at(x, 0, z, () => { const y = to - 0.15; b.quad([-0.26, h + 0.012, 0.01], [0.26, h + 0.012, 0.01], [0.26, h + 0.012, -0.2], [-0.26, h + 0.012, -0.2], water); b.both(() => b.quad([-0.32, y, 0.36], [0.32, y, 0.36], [0.26, h + 0.012, 0.01], [-0.26, h + 0.012, 0.01], FOAM)); if (b.fine) b.at(0, y + 0.012, 0.42, () => b.lathe([[0.4, 0], [0, 0.005]], 7, FOAM)) }, ry))
// A clay pipe down a wall map at u, and a jet from it into a basin.
function feed(b, map, u, y0, y1, yw) {
  if (!b.level) return
  bar(b, map, u, y0, u, y1, 0.2, 0.18, TILE)
  if (b.fine) for (let y = y0 + 0.5; y < y1; y += 0.62) bar(b, map, u - 0.16, y, u + 0.16, y, 0.1, 0.21, dim(TILE, 1.15))
  bar(b, map, u - 0.14, y0, u + 0.14, y0, 0.24, 0.42, P.travertine)
  b.lit(0.5, () => b.both(() => { b.quad(map(u - 0.11, yw, 0.62), map(u + 0.11, yw, 0.62), map(u + 0.08, y0 + 0.02, 0.42), map(u - 0.08, y0 + 0.02, 0.42), FOAM); if (b.fine) b.quad(map(u, yw, 0.54), map(u, yw, 0.7), map(u, y0 + 0.06, 0.42), map(u, y0 - 0.04, 0.42), FOAM) }))
}

// ---------------------------------------------------------------- the rest of the trade
// The wicker cage (viminea cavea): cloth is spread over it, and a pot of sulphur smokes underneath.
function cage(b, x, y, z, { r = 0.72, h = 1.35, bird = true, cloth = WHITE, turn = 0 } = {}) {
  const R = (t) => r * Math.sqrt(Math.max(0, 1 - (t * 0.97) ** 2.4)), on = (a, t, k = 1) => [Math.sin(a) * R(t) * k, h * t * (k > 1 ? 1.02 : 1), Math.cos(a) * R(t) * k]
  b.at(x, y, z, () => {
    if (!b.level) return b.lathe([[r, 0], [r * 0.75, h * 0.65], [0, h]], 4, WICKER)
    if (!b.fine) { b.lathe([[r, 0], [r * 0.85, h * 0.6], [0, h]], 6, WICKER); const q = () => b.lathe([[r * 1.1, h * 0.12], [r * 0.98, h * 0.62], [0, h * 1.05]], 3, cloth ?? 0xffffff, 0.4, 2.6); return cloth ? q() : b.flag(3, q) }
    const T = [0, 0.38, 0.7, 0.9, 1], w = 0.035
    b.both(() => {
      for (let i = 0; i < 10; i++) { const a = (i * tau) / 10; for (let j = 0; j < 4; j++) { const e = (t) => w / Math.max(0.12, R(t)); b.quad(on(a - e(T[j]), T[j]), on(a + e(T[j]), T[j]), on(a + e(T[j + 1]), T[j + 1]), on(a - e(T[j + 1]), T[j + 1]), i % 2 ? WICKER : dim(WICKER, 0.85)) } }
      for (const t of [0.03, 0.34, 0.66]) for (let i = 0; i < 10; i++) { const a = (i * tau) / 10, c = a + tau / 10; b.quad(on(a, t, 1.02), on(c, t, 1.02), on(c, t + 0.05, 1.02), on(a, t + 0.05, 1.02), dim(WICKER, 0.75)) }
    })
    const n = 5, a0 = 0.55, a1 = 2.75, low = (i) => 0.1 + 0.1 * (i % 2)
    const drape = () => b.both(() => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, c = a0 + ((a1 - a0) * (i + 1)) / n, k = i % 2 ? 0.92 : 1, C0 = cloth ?? 0xffffff; for (const [p, q] of [[0, 0.5], [0.5, 0.85], [0.85, 1]]) b.quad(on(a, p || low(i), 1.08), on(c, p || low(i + 1), 1.08), on(c, q, 1.08), on(a, q, 1.08), dim(C0, k)) } })
    cloth ? drape() : b.flag(3, drape)
    b.lathe([[0.12, 0], [0.22, 0.16], [0.2, 0.24], [0, 0.18]], 6, [P.clay, P.clay, 0xe8c83a]); b.lit(1.4, () => b.lathe([[0.1, 0.2], [0.07, 0.3], [0, 0.42]], 4, 0x9fb8ff))
  }, turn)
  if (bird) owl(b, x, y + h * 1.0, z, 0.25, 0.85)
}
// The clothes press: a bed, two upright wooden screws, a plank driven down on the folded cloth, olive leaves for Minerva.
function press(b, x, y, z, ry = 0, s = 1, w = 1.7) {
  if (!b.level) return
  b.at(x, y, z, () => {
    const f = b.fine ? 'fblrtd' : 'ft', X = w / 2 - 0.2
    b.box(0, 0.34, 0, w, 0.2, 0.66, P.wood, b.fine ? 'fblrtd' : 'flrt'); for (const e of both) b.box(e * (X - 0.05), 0, 0, 0.22, 0.34, 0.6, P.oak, 'fblr'); b.box(0, 0, 0, w + 0.1, 0.1, 0.2, P.oak, 'ft')
    if (b.fine) [WHITE, SEA, WHITE, SAFFRON, CRIMSON].forEach((c, i) => b.box(0.02 * (i % 2), 0.54 + i * 0.085, 0, w - 0.92 - (i % 2) * 0.05, 0.08, 0.5, c, 'fblr')); else b.box(0, 0.54, 0, w - 0.9, 0.42, 0.5, WHITE, 'flr')
    b.box(0, 0.965, 0, w - 0.02, 0.13, 0.6, P.pale, f)
    for (const e of both) {
      if (!b.fine) { b.box(e * X, 0.54, 0, 0.16, 1.4, 0.16, P.plank, 'fblr'); continue }
      const N = 6, y0 = 1.1, st = 0.13, pr = [[0.07, 0.54], [0.07, y0]]; for (let i = 0; i < N; i++) pr.push([0.115, y0 + st * (i + 0.45)], [0.07, y0 + st * (i + 1)])
      b.at(e * X, 0, 0, () => { b.lathe(pr, 5, [P.plank, P.plank, dim(P.pale, 1.1), dim(P.wood, 0.9)].slice(1)); b.box(0, 1.1, 0, 0.32, 0.13, 0.28, P.oak); b.limb([-0.34, 1.29, 0.16 * e], [0.34, 1.29, -0.16 * e], 0.035, 0.035, P.pale, 4) })
    }
    b.box(0, 1.9, 0, w + 0.1, 0.2, 0.32, P.wood, f)
    if (b.fine) b.both(() => { for (let i = 0; i < 8; i++) { const q = (k) => { const u = -X + 0.12 + ((2 * X - 0.24) * k) / 8; return [u, 1.9 - 0.3 * (1 - (u / (X - 0.12)) ** 2), 0.18] }, a = q(i), c = q(i + 1); b.quad([a[0], a[1] - 0.05, a[2]], [c[0], c[1] - 0.09, c[2]], [c[0], c[1] + 0.05, c[2]], [a[0], a[1] + 0.05, a[2] + 0.04], i % 2 ? OLIVE : P.leafDark) } })
  }, ry, s)
}
// A carding brush (aena): a board with thorns and a handle, on a wall map.
function brush(b, map, u, v, s = 1) {
  if (!b.fine) return
  bar(b, map, u, v - 0.34 * s, u, v + 0.3 * s, 0.07 * s, 0.07, P.pale); bar(b, map, u - 0.17 * s, v - 0.3 * s, u + 0.17 * s, v - 0.3 * s, 0.24 * s, 0.1, P.wood)
  for (let i = 0; i < 5; i++) b.both(() => b.tri(map(u + (-0.17 + i * 0.075) * s, v - 0.4 * s, 0.05), map(u + (-0.11 + i * 0.075) * s, v - 0.4 * s, 0.05), map(u + (-0.14 + i * 0.075) * s, v - 0.56 * s, 0.05), P.iron))
}
// A wide jar with a lid of cloth or a heap of white earth; and a basket of washing.
function jar(b, x, z, s = 1, c = P.clay, fill = SUDS, y = 0) {
  if (b.level) b.at(x, y, z, () => b.lathe(b.fine ? [[0.2, 0, 0.75], [0.4, 0.34], [0.42, 0.62], [0.28, 0.9], [0.33, 1.0], [0.25, 0.98], [0, 1.02]] : [[0.22, 0], [0.42, 0.55], [0.28, 0.96], [0, 0.98]], b.fine ? 7 : 5, b.fine ? [c, c, c, dim(c, 1.12), dim(c, 1.12), fill] : [c, c, fill]), 0, s)
}
function basket(b, x, z, s = 1, c = [ROSE, WHITE, SEA], y = 0) {
  if (!b.level) return
  b.at(x, y, z, () => {
    if (!b.fine) return b.lathe([[0.32, 0], [0.46, 0.56], [0, 0.78]], 5, [WICKER, c[0]])
    b.lathe([[0.32, 0, 0.75], [0.4, 0.26], [0.45, 0.52], [0.5, 0.56], [0.42, 0.6]], 9, [WICKER, dim(WICKER, 0.86), P.wood, WICKER])
    c.forEach((k, i) => { const a = (i * tau) / c.length + 0.5; b.at(Math.sin(a) * 0.15, 0.5, Math.cos(a) * 0.15, () => b.lathe([[0.27, 0], [0.24, 0.16], [0, 0.26]], 6, k), a) })
    b.both(() => b.quad([-0.12, 0.2, 0.5], [0.16, 0.16, 0.51], [0.14, 0.62, 0.45], [-0.1, 0.62, 0.45], c[0]))
  }, 0, s)
}
// Where clean clothes are handed over: an open bay, a long counter, two shelves of folded cloth, a finished tunic on the back wall.
function shop(b, x, z, w, { v0 = 0.1, h = 2.65, D = 1.9, hue = SEA, line = P.linen, back = 0xd9a56c } = {}) {
  const Z = z - 0.32, H = 1.1
  if (b.fine) room(b, x, z, w, v0, h, D, { back })
  else flat(b, x, z - 0.02, w, v0, v0 + h, 0x7a4a2e, 1.6)
  lintel(b, x, z, w, v0 + h)
  if (!b.level) { flat(b, x, z + 0.04, w, 0, H, hue); return flat(b, x, z + 0.06, w * 0.8, H, H + 0.34, WHITE) }
  if (!b.fine) { b.box(x, 0, z + 0.02, w, H - 0.12, 0.1, hue, 'f'); b.box(x, H - 0.12, Z + 0.02, w, 0.12, 0.86, P.travertine, 'ft'); for (let i = 0; i < 4; i++) folded(b, x - w / 2 + 0.4 + (i * (w - 0.8)) / 3, H, z - 0.1, 2 + (i % 2) * 2, i); for (let i = 0; i < 4; i++) flat(b, x + (i - 1.5) * w * 0.23, z + 0.01, w * 0.19, 1.85, 2.2, [SEA, WHITE, SAFFRON, CRIMSON][i]); return }
  b.box(x, v0, Z, w, H - 0.12 - v0, 0.66, hue, 'fb')
  b.quad([x - w / 2, v0, Z + 0.35], [x + w / 2, v0, Z + 0.35], [x + w / 2, v0 + 0.2, Z + 0.35], [x - w / 2, v0 + 0.2, Z + 0.35], dim(hue, 0.55))
  for (const s of [-1, 0, 1]) { const m = x + (s * w) / 3, e = w / 6 - 0.12; for (const [p, q, y, t] of [[-e, e, 0.42, 0.46], [-e, e, 0.82, 0.86], [-e, -e + 0.04, 0.42, 0.86], [e - 0.04, e, 0.42, 0.86]]) b.quad([m + p, y, Z + 0.345], [m + q, y, Z + 0.345], [m + q, t, Z + 0.345], [m + p, t, Z + 0.345], line) }
  b.box(x, H - 0.12, Z + 0.02, w, 0.12, 0.86, P.travertine, 'fbtd')
  const S = x + w * 0.17, sw = w * 0.62
  for (const [j, y] of [1.42, 2.02].entries()) { b.box(S, y, z - D + 0.24, sw, 0.07, 0.46, P.pale, 'ftd'); for (let i = 0; i < 4; i++) b.box(S - sw / 2 + (sw * (i + 0.5)) / 4, y + 0.07, z - D + 0.26, sw / 4 - 0.09, 0.26 + 0.14 * fleck(i, j), 0.32, [WHITE, CRIMSON, SEA, SAFFRON, WHITE, PURPLE, ROSE, WHITE][i + j * 4], 'flrt') }
  tunic(b, (u, v, q) => [u, v, z - D + q], x - w * 0.34, 2.45, 0.05, WHITE, 0.95)
  for (let i = 0; i < 4; i++) folded(b, x - w / 2 + 0.42 + ((w - 0.84) * i) / 3, H, Z + 0.06 - (i % 2) * 0.1, [4, 2, 1, 3][i], i)
}

// ---------------------------------------------------------------- 1. the big one, 14 x 12: a hall with a drying terrace, and the wet work in the open beside it
function hall(b) {
  const width = 8.35, depth = 8.95, right = 1.9, FZ = 3.7, storey = 3.75, parapet = 0.67, top = 2.75, stallCount = 5 // one storey under a terrace; top: of the shop openings
  const x1 = right, x0 = x1 - width, w = width, cx = (x0 + x1) / 2, z0 = FZ - depth, d = depth, z = (FZ + z0) / 2, H = storey, T = H + parapet
  const F = faces(cx, z, w, d), u = (x) => x - cx, bx = -4.2, bw = 2.9, bays = [[u(bx - bw / 2), u(bx + bw / 2)], [u(-1.6), u(1.6)]], blue = 0x2f6f84
  broken(b, F.f, 0, T, top, bays, [], { foot: 0.78 })
  for (const [k, holes] of [['l', [win(-2.6, 2.1, 0.65, 0.8, 'lattice', RAW), win(1.6, 2.1, 0.65, 0.8, 'open', SEA)]], ['r', [door(3.55, 1.1, 0.1, 2.3)]], ['b', [door(1.6, 1.15, 0.1, 2.3), win(-2.4, 2.1, 0.65, 0.8, 'half', SEA)]]]) { oldFace(b, F[k], 0, T, P.plaster, holes, { foot: 0.78 }); if (b.level) dado(b, F[k], 0, 1.0, blue, holes, C.gold) }
  for (const [a, c] of [[x0, bx - bw / 2], [bx + bw / 2, -1.6], [1.6, x1]]) if (b.level) c > 1.7 ? bar(b, F.f[0], u((a + c) / 2), 0, u((a + c) / 2), top, c - a, 0.05, TUFA) : pier(b, F.f[0], u(a), u(c), 0, top, TUFA, 0.05)
  shop(b, 0, FZ, 3.2)
  // the finishing room: cloth over a pole being brushed, and the press
  if (b.fine) { room(b, bx, FZ, bw, 0.1, top - 0.1, 2.6, { back: 0xb08058, side: 0x946444, glow: 0.35 }); press(b, bx - 0.56, 0.1, FZ - 1.75, 0, 0.92, 1.6); sheet(b, [bx + 0.42, 2.15, FZ - 1.3], [bx + 1.42, 2.15, FZ - 1.3], [0.5, 0.86, 1.55, SAFFRON, 'hem']); b.limb([bx + 0.3, 2.15, FZ - 1.3], [bx + bw / 2, 2.15, FZ - 1.3], 0.04, 0.04, P.pale, 4, false); b.limb([bx + 0.32, 2.15, FZ - 1.3], [bx + 0.32, top, FZ - 1.3], 0.03, 0.03, P.wood, 4, false); man(b, bx + 0.82, 0.1, FZ - 0.68, pi, { pose: 'work', c: 0x8a9a4a }) }
  else { flat(b, bx, FZ - 0.02, bw, 0.1, top, 0x7a4a2e, 0.8); if (b.level) { flat(b, bx + 0.8, FZ + 0.01, 0.9, 0.6, 2.15, SAFFRON); flat(b, bx - 0.55, FZ + 0.01, 1.4, 0.4, 0.6, P.wood); flat(b, bx - 0.55, FZ + 0.01, 0.9, 0.6, 1.1, WHITE); flat(b, bx - 0.55, FZ + 0.01, 1.4, 1.1, 1.25, P.pale); flat(b, bx - 0.55, FZ + 0.01, 1.5, 1.9, 2.1, P.wood) } }
  lintel(b, bx, FZ, bw, top)
  shade(b, 0, FZ + 0.02, 3.6, 3.2, 1.35, 0.5)
  sign(b, -2.15, 3.62, FZ + 0.02, 0.38)
  // the terrace: a parapet, a stair hut at the back, cloth on four rows of poles
  b.quad([x0, H, FZ], [x1, H, FZ], [x1, H, z0], [x0, H, z0], 0xd9a886)
  if (b.level) b.flag(1, () => { const e = 0.24; b.quad([x1 - e, H, FZ - e], [x0 + e, H, FZ - e], [x0 + e, T, FZ - e], [x1 - e, T, FZ - e], P.plaster); b.quad([x0 + e, H, z0 + e], [x1 - e, H, z0 + e], [x1 - e, T, z0 + e], [x0 + e, T, z0 + e], P.plaster); b.quad([x0 + e, H, FZ - e], [x0 + e, H, z0 + e], [x0 + e, T, z0 + e], [x0 + e, T, FZ - e], P.plaster); b.quad([x1 - e, H, z0 + e], [x1 - e, H, FZ - e], [x1 - e, T, FZ - e], [x1 - e, T, z0 + e], P.plaster) })
  for (const s of both) { const f = b.level ? (b.fine ? 'fblrtd' : 'fblrt') : 't'; b.box(cx, T, s > 0 ? FZ - 0.12 : z0 + 0.12, w + 0.12, 0.1, 0.36, TILE, f); b.box(s > 0 ? x1 - 0.12 : x0 + 0.12, T, z, 0.36, 0.1, d - 0.5, TILE, f) }
  const hx = -5.0, hz = -3.95, G = faces(hx, hz, 2.42, 2.12), hd = [door(0.1, 0.95, H + 0.02, 1.85)]
  for (const k of 'flrb') oldFace(b, G[k], H, 6.15, P.plaster, k === 'f' ? hd : [])
  hipped(b, hx, hz, 2.42, 2.12, 6.15, { out: 0.34, rise: 0.5, pitch: 0.95, row: 1.3 })
  rack(b, [-3.4, 6.5, -4.3], [1.45, 6.5, -4.3], [[0.27, 2.0, 1.75, CRIMSON], [0.73, 2.0, 1.95, WHITE, 'hem']], H)
  rack(b, [-6.0, 6.3, -2.3], [1.45, 6.3, -2.3], [[0.3, 1.15, 1.5, WHITE, 'clavi'], [0.51, 1.8, 1.8, SAFFRON], [0.81, 2.5, 1.9, WHITE, 'toga']], H)
  rack(b, [-6.0, 6.05, -0.3], [1.45, 6.05, -0.3], [[0.17, 2.0, 1.6, SEA], [0.5, 1.3, 1.45, ROSE], [0.8, 1.9, 1.7, null, 'hem']], H)
  rack(b, [-6.0, 5.8, 1.8], [1.45, 5.8, 1.8], [[0.2, 2.5, 1.6, WHITE, 'toga'], [0.53, 1.1, 1.2, CRIMSON, 'clavi'], [0.84, 1.6, 1.3, SAFFRON]], H)
  if (b.fine) { basket(b, -2.4, 2.75, 0.85, [WHITE, ROSE, SEA], H) }
  // the yard: three basins stepping down to the street, five treading stalls along the side
  ground(b, x1, 6.72, z0, FZ + 0.1)
  basins(b, 2.99, -3.05, 0, 2.14, [[2.05, 1.3, CRIMSON], [2.1, 0.94, null], [2.2, 0.58, SAFFRON]])
  feed(b, F.r[0], z - -2.35, 1.72, 3.72, 1.16)
  man(b, 2.85, 0.02, -0.02, 0.9, { pose: 'wade', c: 0xd9b48a, hair: 0x7a4a2a })
  if (b.level) { b.box(4.24, 0, -2.0, 0.36, 0.42, 1.0, RIM, 'fblrt'); ground(b, 2.75, 3.25, 3.2, FZ + 0.1, 0.045, WATER[2]) }
  stalls(b, 6.66, 0.05, -pi / 2, stallCount, { men: { 1: { c: 0xb5623a }, 3: { c: 0x4f7f86, hair: 0x2c1c18 }, 4: { c: 0xc98a34, near: 1 } } })
  low(b, x1, z0 + 0.15, 6.7, z0 + 0.15, 2.25); low(b, 6.55, z0 + 0.3, 6.55, -3.32, 1.35)
  cage(b, 5.65, 0.03, -4.2, { turn: -1.1 })
  rack(b, [x1, 4.0, -4.75], [6.5, 3.7, -4.75], [[0.27, 1.5, 1.3, null], [0.67, 1.7, 1.45, WHITE, 'hem']]); if (b.level) b.limb([6.5, 0.03, -4.75], [6.5, 3.85, -4.75], 0.08, 0.06, P.wood, b.fine ? 5 : 3, false)
  // the street side: jars of fuller's earth, dirty washing, brushes
  jar(b, -2.2, FZ + 0.45, 0.95); jar(b, -6.05, FZ + 0.45, 0.85, P.clayPale); basket(b, -5.35, FZ + 0.62, 0.85)
  patch(b, F.l[0], -0.5, 3.1, 1.6, 1.0); patch(b, F.l[0], 3.2, 2.2, 1.3, 1.1, 'mend'); patch(b, F.b[0], -0.4, 2.7, 1.6, 1.1); patch(b, F.b[0], 3.3, 3.5, 0.5, -1.8, 'crack'); patch(b, F.r[0], -0.4, 3.0, 1.4, 0.8, 'mend')
  if (b.fine) for (let i = 0; i < 2; i++) brush(b, F.r[0], 2.42 - i * 0.45, 2.3)
  wallLamp(b, -2.18, 2.35, FZ + 0.05); lamp(b, 0, 2.4, FZ - 0.9, 4.2, 0, 0); lamp(b, bx, 2.3, FZ - 0.7, 3.4, 0, 0); if (b.fine) wallLampR(b, x1, 2.5, 1.6)
  lamp(b, x1 + 0.75, 2.65, 1.6, 3.4, 1, 3)
}
// A lamp on a bracket from a wall that looks to +x (its light is put in separately).
function wallLampR(b, x, y, z) {
  b.box(x + 0.3, y + 0.42, z, 0.6, 0.06, 0.06, P.iron, 'fbrtd'); b.box(x + 0.55, y + 0.12, z, 0.025, 0.32, 0.025, P.iron, 'fblr')
  b.at(x + 0.55, y, z, () => { b.lathe([[0.05, -0.06], [0.15, 0], [0.12, 0.09], [0, 0.12]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.02, 0.15, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.24]], 5, C.flame))) }, pi / 2)
}

// ---------------------------------------------------------------- 2. the narrow one, 10 x 12: shop and press below, an open drying loft above, two stalls in the side yard
function narrow(b) {
  const width = 6.35, depth = 8.15, left = -1.85, FZ = 3.2, storey = 3.6, storey2 = 2.75, jetty = 0.5, top = 2.75, stallCount = 2, red = 0x9c3526 // two storeys, the upper one stepping out by `jetty`
  const x0 = left, x1 = x0 + width, w = width, cx = (x0 + x1) / 2, z0 = FZ - depth, d = depth, z = (FZ + z0) / 2, H = storey
  const F = faces(cx, z, w, d), u = (x) => x - cx, px = 3.0, pw = 2.2, bays = [[u(-1.4), u(1.4)], [u(px - pw / 2), u(px + pw / 2)]]
  broken(b, F.f, 0, H, top, bays, [], { foot: 0.76 })
  const side = { r: [win(-2.1, 1.9, 0.6, 0.8, 'lattice', RAW), win(1.9, 1.9, 0.6, 0.8, 'half', red)], l: [door(-1.9, 1.05, 0.1, 2.3)], b: [door(-1.4, 1.1, 0.1, 2.3), win(1.5, 1.9, 0.6, 0.8, 'shut', RAW)] }
  for (const k of 'rlb') { oldFace(b, F[k], 0, H, P.plaster, side[k], { foot: 0.76 }); if (b.level) dado(b, F[k], 0, 1.0, red, side[k], C.gold) }
  for (const [a, c] of [[x0, -1.4], [1.4, px - pw / 2], [px + pw / 2, x1]]) dado(b, part(F.f, u(a), u(c)), 0, 1.0, red, [], C.gold)
  shop(b, 0, FZ, 2.8, { hue: P.ochre, line: P.wine })
  // the press, in its own bay
  if (b.fine) { room(b, px, FZ, pw, 0.1, top - 0.1, 1.9, { back: 0xb0604a, side: 0x94503c, glow: 0.35 }); press(b, px, 0.1, FZ - 0.72, 0, 1, 1.85) }
  else { flat(b, px, FZ - 0.02, pw, 0.1, top, 0x7a3f2e, 0.8); if (b.level) press(b, px, 0.1, FZ - 0.1, 0, 1, 1.8); else flat(b, px, FZ, 1.2, 0.5, 1.2, WHITE) }
  lintel(b, px, FZ, pw, top)
  // upstairs: a step out over the street, its front all open behind a rail
  const U = FZ + jetty, T = H + storey2, D = U - z0, zz = (U + z0) / 2, G = faces(cx, zz, w, D), zi = U - 1.75
  const o = { r: [win(1.6, 4.5, 0.7, 1, 'open', red), win(-0.9, 4.5, 0.7, 1, 'ajar', red)], l: [win(-2.8, 4.5, 0.7, 1, 'open', red), win(0.3, 4.5, 0.7, 1, 'half', red)], b: [win(-1.6, 4.5, 0.7, 1, 'open', RAW), win(1.5, 4.5, 0.7, 1, 'shut', RAW)] }
  for (const k of 'lrb') oldFace(b, G[k], H, T, P.plaster, o[k])
  b.box(cx, H - 0.22, zz, w + 0.12, 0.26, D + 0.12, P.wood, b.level ? 'fblrtd' : 'fd')
  if (b.fine) for (let i = 0; i < 5; i++) b.box(x0 + 0.35 + i * 1.41, H - 0.42, FZ + 0.27, 0.18, 0.2, 0.54, P.oak, 'flrd')
  const fl = H + 0.05
  b.flag(1, () => { b.quad([x0, fl, zi], [x1, fl, zi], [x1, T, zi], [x0, T, zi], dim(P.plaster, 0.9)); if (b.level) for (const s of both) { const X = s < 0 ? x0 + 0.05 : x1 - 0.05, q = [[X, fl, U], [X, fl, zi], [X, T, zi], [X, T, U]]; s < 0 ? b.quad(...q, P.plaster) : b.quad(q[1], q[0], q[3], q[2], P.plaster) } })
  b.quad([x0, fl, U], [x1, fl, U], [x1, fl, zi], [x0, fl, zi], P.plank); if (b.level) b.quad([x0, T - 0.02, zi], [x1, T - 0.02, zi], [x1, T - 0.02, U], [x0, T - 0.02, U], P.pale)
  if (b.fine) flat(b, 2.2, zi + 0.02, 0.95, fl, fl + 1.95, P.oak, 0)
  for (const X of b.level ? [x0 + 0.1, 0.27, 2.38, x1 - 0.1] : [x0 + 0.1, x1 - 0.1]) b.box(X, H, U - 0.08, 0.2, T - H, 0.2, P.wood, b.fine ? 'fblr' : 'flr')
  b.box(cx, T - 0.2, U - 0.08, w, 0.2, 0.24, P.wood, b.level ? 'fbd' : 'f'); b.box(cx, 4.52, U - 0.08, w, 0.12, 0.16, P.wood, b.level ? 'fbtd' : 'f')
  if (b.fine) for (let i = 0; i < 14; i++) { const X = x0 + 0.32 + i * 0.44; b.both(() => b.quad([X - 0.04, H, U - 0.08], [X + 0.04, H, U - 0.08], [X + 0.04, 4.52, U - 0.08], [X - 0.04, 4.52, U - 0.08], P.pale)) }
  if (b.level) for (const k of 'lr') timbered(b, G[k], H + 0.04, T, o[k], { bays: 4, brace: 'near' })
  // washing: long cloths over the rail, a line of tunics behind them, poles over the yard
  const A = [x0 + 0.1, 4.62, U + 0.1], B = [x1 - 0.1, 4.62, U + 0.1]
  for (const s of [[0.13, 1.15, 1.45, SAFFRON, 'one'], [0.36, 1.0, 1.1, WHITE, 'one'], [0.6, 1.25, 1.4, CRIMSON, 'one'], [0.86, 1.2, 1.25, null, 'one']]) sheet(b, A, B, s)
  const line = (p, v, h) => [cx + p, v, U - 0.62 + h]; if (b.fine) rope(b, [x0 + 0.05, 6.02, U - 0.62], [x1 - 0.05, 6.02, U - 0.62], 0.04, 0.022)
  ;[[-2.3, WHITE], [-0.75, SEA], [0.75, WHITE], [2.35, ROSE]].forEach(([p, c], i) => { if (b.level) tunic(b, line, p, 5.98, 0, c, 1.05, c === WHITE) })
  pitched(b, cx, zz, w, D, T, { rise: 0.42, out: 0.4, end: 0.38, pitch: 1.0, row: 1.35 })
  // the side yard: a trough for water from the street fountain, two stalls, and behind them the smoking cage
  ground(b, -4.72, x0, z0, FZ - 0.05)
  stalls(b, -3.31, -0.35, 0, stallCount, { men: { 0: { c: 0x4f7f86 }, 1: { c: 0xc98a34, hair: 0x7a4a2a, near: 1 } }, cloth: [CRIMSON, SEA] })
  basins(b, -3.92, 1.95, 0, 1.56, [[1.2, 0.62, WHITE]], { tone: 0 })
  low(b, -4.6, z0 + 0.15, -4.6, -0.36, 1.7); low(b, -4.45, z0 + 0.15, x0, z0 + 0.15, 1.7)
  cage(b, -3.72, 0.03, -3.95, { r: 0.68, h: 1.25, turn: -0.4 })
  rack(b, [x0, 3.55, -0.75], [-4.6, 3.3, -0.75], [[0.5, 2.1, 1.35, WHITE, 'toga']]); if (b.level) b.limb([-4.6, 1.75, -0.75], [-4.6, 3.42, -0.75], 0.07, 0.055, P.wood, b.fine ? 5 : 3, false)
  for (const [q, c, dr] of [[2.35, SEA, 1.35], [1.0, SAFFRON, 1.5]]) { const p = [x0 + 0.02, 5.35, q], e = [-3.75, 5.6, q]; if (b.level) { b.limb(p, e, 0.045, 0.04, P.pale, b.fine ? 5 : 3, false); if (b.fine) b.limb([x0 + 0.02, 4.55, q], [-2.6, 5.42, q], 0.035, 0.03, P.wood, 4, false) } sheet(b, p, e, [0.62, 1.15, dr, c]) }
  jar(b, -4.3, 3.6, 0.72, P.clayPale); jar(b, 4.4, FZ + 0.42, 0.8); basket(b, 1.95, FZ + 0.45, 0.72, [WHITE, SAFFRON, ROSE])
  owl(b, -0.22, 4.66, U - 0.05, 0.3, 0.75)
  patch(b, F.r[0], 0, 2.4, 1.6, 1.1); patch(b, G.r[0], 3.0, 5.2, 1.1, 1, 'mud'); patch(b, F.b[0], 0.2, 2.6, 1.3, 0.9); patch(b, G.b[0], 0, 5.3, 1.2, 1, 'mud'); patch(b, F.l[0], 0.2, 2.6, 1.3, 0.8, 'mend')
  wallLamp(b, -1.62, 2.4, FZ); lamp(b, 0, 2.4, FZ - 0.9, 4, 0, 0); lamp(b, px, 2.4, FZ - 0.5, 3.4, 0, 0); lamp(b, 1.3, 5.9, U - 1, 2.6, 0, 0); if (b.fine) hangingLamp(b, 1.3, 6.3, U - 1.5)
}

// ---------------------------------------------------------------- 3. the converted house, 14 x 12: low roofs round a yard, the old pool made into basins
function column(b, x, z, h, r = 0.22) {
  if (!b.level) return b.box(x, 0, z, r * 1.7, h, r * 1.7, RIM, 'fl')
  b.at(x, 0, z, () => {
    if (!b.fine) { b.lathe([[r * 1.1, 0], [r, h * 0.38], [r * 0.9, h]], 5, [0xf0e0bd, RIM]); return }
    b.box(0, 0, 0, r * 2.9, 0.1, r * 2.9, P.travertine); b.lathe([[r * 1.3, 0.1, 0.8], [r * 1.3, 0.2], [r * 1.02, 0.26, 0.8], [r, h * 0.38]], 7, [RIM, RIM, 0xf0e0bd]); b.lathe([[r * 1.04, h * 0.38], [r * 0.86, h - 0.3, 0.95], [r * 1.25, h - 0.12]], 7, [0xfff2d6, RIM]); b.box(0, h - 0.12, 0, r * 2.7, 0.12, r * 2.7, RIM, 'fblrtd')
  })
}
function court(b) {
  const width = 8.45, depth = 3.25, x1 = 6.4, FZ = 4.0, storey = 3.3, top = 2.7, wingWidth = 2.65, wingDepth = 6.15, wingHeight = 4.15, stallCount = 6 // the front range, then the wing behind it
  const x0 = x1 - width, w = width, cx = (x0 + x1) / 2, z0 = FZ - depth, d = depth, z = (FZ + z0) / 2, H = storey, F = faces(cx, z, w, d), u = (x) => x - cx, RED = 0xa8321f
  const fh = [door(u(3.55), 1.35, 0.22, 2.45, TUFA), win(u(5.35), 2.0, 0.6, 0.65, 'lattice', RAW)]
  broken(b, F.f, 0, H, top, [[u(-1.55), u(1.55)]], fh, { foot: 0.76 })
  if (b.level) { dado(b, part(F.f, u(x0), u(-1.55)), 0, 1.0, P.ochre, [], RED); dado(b, part(F.f, u(1.55), u(x1)), 0, 1.0, P.ochre, [shift(fh[0], u((1.55 + x1) / 2))], RED) }
  for (const [k, hs] of [['l', []], ['r', []], ['b', [door(cx - 1.2, 1.1, 0.1, 2.2)]]]) oldFace(b, F[k], 0, H, P.plaster, hs, { foot: 0.76 })
  if (b.level) dado(b, F.l, 0, 1.0, P.ochre, [], RED)
  shop(b, 0, FZ, 3.1, { h: 2.6, hue: 0x8a2f24, line: C.gold })
  shade(b, 0, FZ + 0.02, 3.5, 3.06, 1.35, 0.46)
  pitched(b, cx, z, w, d, H, { rise: 0.4, out: 0.4, end: 0.34, pitch: 1.24, row: 1.0 })
  if (b.level) { b.box(3.55, 0, FZ + 0.25, 1.9, 0.12, 0.5, P.travertine, 'flrt'); b.box(3.55, 2.98, FZ + 0.1, 2.1, 0.2, 0.24, P.travertine, 'flrtd') }
  // the wing that still stands, a little taller, its gable to the street
  const a0 = x1 - wingWidth, wx = (a0 + x1) / 2, ww = wingWidth, wz0 = z0 - wingDepth, wd = wingDepth, wz = (z0 + wz0) / 2, WH = wingHeight, W = faces(wx, wz, ww, wd), wu = (q) => q - wz
  const wl = [door(wu(-3.75), 1.05, 0.1, 2.3), win(wu(-1.5), 1.75, 1.0, 1.0, 'open', RAW)]
  for (const [k, hs] of [['l', wl], ['r', [win(-wu(-1.0), 2.4, 0.65, 0.8, 'open', RAW), win(-wu(-3.6), 2.4, 0.65, 0.8, 'lattice', RAW)]], ['b', [win(0, 2.4, 0.65, 0.8, 'half', RAW)]]]) { oldFace(b, W[k], 0, WH, P.plaster, hs, { foot: 0.76 }); if (b.level) dado(b, W[k], 0, 1.0, P.ochre, hs, RED) }
  b.flag(1, () => { const [m, l] = W.f; b.quad(m(-l / 2, H - 0.2, 0), m(l / 2, H - 0.2, 0), m(l / 2, WH, 0), m(-l / 2, WH, 0), P.plaster) })
  pitched(b, wx, wz, ww, wd, WH, { along: 'z', rise: 0.42, out: 0.34, end: 0.3, pitch: 1.24, row: 1.0 })
  // the yard: the hall it once was. Old mosaic border, four columns, the pool cut into three basins
  ground(b, -6.6, a0, -5.45, z0); ground(b, -6.6, x0, z0, FZ - 0.1)
  const p0 = -5.7, p1 = -2.3, q0 = -2.7, q1 = -0.3, mx = -4.0, mz = -1.45
  if (b.level) for (const [o, t, c] of b.fine ? [[0.1, 0.12, INK], [0.3, 0.05, INK]] : [[0.1, 0.14, INK]]) { const A = p0 - o, B = p1 + o, D = q0 - o, E = q1 + o; ground(b, A - t, B + t, E, E + t, 0.045, c); ground(b, A - t, B + t, D - t, D, 0.045, c); ground(b, A - t, A, D, E, 0.045, c); ground(b, B, B + t, D, E, 0.045, c) }
  vat(b, [p0, p1, q0, mz], 1.06, WATER[0], CRIMSON); vat(b, [mx, p1, mz, q1], 0.76, WATER[1], SAFFRON); vat(b, [p0, mx, mz, q1], 0.46, WATER[2], WHITE)
  spill(b, -3.15, mz, 0, 1.06, 0.76, WATER[0]); spill(b, mx, -0.88, -pi / 2, 0.76, 0.46, WATER[1])
  const cols = [[-6.02, -2.85], [-1.95, -2.85], [-1.95, -0.4], [-6.02, -0.4]], CH = 3.45
  cols.forEach(([x, q], i) => (b.level || i > 1) && column(b, x, q, CH))
  if (b.level) { b.box(-4.0, 0, -2.9, 0.5, 1.2, 0.42, P.travertine, 'fblrt'); b.box(-4.0, 1.2, -2.9, 0.34, 0.34, 0.36, C.bronze, 'fblrt'); b.lit(0.5, () => b.both(() => b.quad([-4.1, 0.92, -2.22], [-3.9, 0.92, -2.22], [-3.93, 1.42, -2.72], [-4.07, 1.42, -2.72], FOAM))) }
  man(b, -4.75, -0.02, -2.1, 0.5, { pose: 'wade', c: 0xd9b48a })
  stalls(b, -2.35, -5.32, 0, stallCount, { back: 2.1, men: { 0: { c: 0xc98a34 }, 2: { c: 0xb5623a, hair: 0x2c1c18 }, 3: { c: 0x4f7f86, near: 1 } } })
  b.flag(1, () => b.box(-2.35, 0, -5.38, 7.88, 2.19, 0.1, P.plaster, 'b')); if (b.level) { const m = (u, v, h) => [-u, v, -5.43 - h]; patch(b, m, 3.9, 1.35, 1.6, 1.0); if (b.fine) patch(b, m, 0.4, 1.1, 1.2, 0.8, 'mend') }
  if (!b.level) flat(b, 2.7, -5.45, -1.16, 0.05, 2, P.wood)
  if (b.level) low(b, 1.62, -5.25, 2.1, -5.25, 2.1); low(b, 3.3, -5.25, a0, -5.25, 2.1); low(b, -6.5, -5.3, -6.5, FZ - 0.1, 0.95); low(b, -6.62, FZ - 0.1, -4.35, FZ - 0.1, 0.95)
  if (b.level) { b.box(2.7, 0.05, -5.25, 1.16, 1.95, 0.1, P.wood, 'fblrt'); if (b.fine) for (const y of [0.4, 1.5]) b.box(2.7, y, -5.25, 1.1, 0.12, 0.16, P.iron, 'fb') }
  // cloth: high poles in the back court, a line from column to column, a rack beside the cage at the street
  rack(b, [-1.35, 4.75, -2.35], [3.35, 4.75, -2.35], [[0.2, 1.7, 1.75, SAFFRON], [0.55, 1.4, 1.5, WHITE, 'clavi'], [0.85, 1.2, 1.7, SEA, '', 1]], 0.03)
  rack(b, [-1.35, 4.45, -0.85], [3.35, 4.45, -0.85], [[0.2, 1.3, 1.4, CRIMSON], [0.6, 2.2, 1.6, WHITE, 'toga']], 0.03)
  rack(b, [cols[0][0], CH - 0.28, cols[0][1]], [cols[3][0], CH - 0.28, cols[3][1]], [[0.3, 1.2, 1.35, null], [0.72, 1.3, 1.2, ROSE, '', 1]])
  rack(b, [-6.0, 2.75, 1.2], [-6.0, 2.75, 3.55], [[0.5, 1.9, 1.6, WHITE, 'hem']], 0.03)
  cage(b, -4.95, 0.03, 2.75, { turn: -1.25, cloth: null })
  jar(b, 2.05, FZ + 0.42, 0.95); jar(b, 5.95, FZ + 0.42, 0.85, P.clayPale); basket(b, -2.75, FZ - 0.3, 0.8); if (b.fine) { basket(b, -1.3, 0.3, 0.75, [WHITE, SEA, ROSE]) }
  patch(b, F.r[0], 0.2, 2.2, 1.5, 1.0); patch(b, W.r[0], 0.2, 1.9, 1.6, 1.1, 'mend'); patch(b, W.r[0], 2.4, 3.4, 1.2, 0.8); patch(b, W.b[0], -0.7, 3.5, 1, 0.8); patch(b, F.l[0], 0.1, 2.3, 1.4, 0.9); if (b.fine) for (let i = 0; i < 2; i++) brush(b, W.l[0], wu(-3.0) + i * 0.32, 2.3, 0.75)
  wallLamp(b, 2.35, 2.5, FZ); lamp(b, 0, 2.3, FZ - 0.9, 4.2, 0, 0); lamp(b, -1.95, 2.85, 0.2, 3.9, 1, 3)
  if (b.fine) hangingLamp(b, -1.95, CH - 0.3, -0.4)
}
function hangingLamp(b, x, y, z) { // from a column's top, out over the yard
  b.box(x, y, z + 0.32, 0.05, 0.05, 0.42, P.iron, 'fblrtd'); b.box(x, y - 0.3, z + 0.5, 0.025, 0.3, 0.025, P.iron, 'fblr')
  b.at(x, y - 0.42, z + 0.5, () => { b.lathe([[0.05, -0.06], [0.15, 0], [0.12, 0.09], [0, 0.12]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.02, 0.15, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.24]], 5, C.flame))) })
}

// ---------------------------------------------------------------- 4. a unit for joined rows, 9 wide: stalls open to the street, a drying terrace over them, basins in the back yard
function row(b) {
  const width = 9, depth = 6.2, FZ = 4.3, storey = 3.75, storey2 = 2.75, terrace = 3.05, parapet = 0.65, top = 2.8, stallCount = 3 // the upper storey is set back by the terrace
  const w = width, X = w / 2, B = FZ - depth, d = depth, z = (FZ + B) / 2, H = storey, T = H + parapet, zu = FZ - terrace, eave = H + storey2, F = faces(0, z, w, d), sx = 2.35, bx = -2.15, bw = 3.95, wine = P.wine, hue = 0x6f7d3e
  const bays = [[bx - bw / 2, bx + bw / 2], [sx - 1.5, sx + 1.5]]
  broken(b, F.f, 0, T, top, bays, [], { foot: 0.76 })
  for (const [a, c] of [[-X, bays[0][0]], [bays[0][1], bays[1][0]], [bays[1][1], X]]) dado(b, part(F.f, a, c), 0, 1.0, wine, [], C.gold)
  shop(b, sx, FZ, 3.0, { hue: wine, line: C.gold })
  if (b.level) {
    room(b, bx, FZ, bw, 0.06, top - 0.06, 2.5, { back: 0xb98a66, side: 0x9c6c50, floor: LIME2, glow: 0.35 })
    stalls(b, bx, FZ - 2.4, 0, stallCount, { p: 1.24, men: { 0: { c: 0xb5623a }, 1: { c: 0x4f7f86, hair: 0x2c1c18, near: 1 }, 2: { c: 0xc98a34 } } })
    if (b.fine) { for (let i = 0; i < 3; i++) tunic(b, (p, v, q) => [p, v, FZ - 2.48 + q], bx - 1.25 + i * 1.25, 2.62, 0.06, [SEA, SAFFRON, CRIMSON][i], 0.85, false); jar(b, bx + 1.55, FZ - 0.5, 0.62, P.clayPale, SUDS, 0.06) }
  } else { flat(b, bx, FZ - 0.02, bw, 0, top, 0x8a5638, 1.2); flat(b, bx, FZ, bw * 0.94, 0, 1.0, LIME); for (let i = 0; i < 3; i++) flat(b, bx + (i - 1) * 1.24, FZ + 0.02, 0.8, 0, 0.45, TILE) }
  lintel(b, bx, FZ, bw, top)
  sign(b, 0.34, 3.72, FZ + 0.02, 0.42)
  // upstairs is set back; the terrace in front of it is hung with cloth
  const S = faces(0, (zu + B) / 2, w, zu - B), th = [door(-0.6, 1.05, H + 0.03, 1.95), win(-3.1, 4.55, 0.75, 1.05, 'open', hue), win(2.0, 4.55, 0.75, 1.05, 'half', hue), win(3.5, 4.55, 0.75, 1.05, 'open', hue)]
  oldFace(b, S.f, H, eave, P.plaster, th)
  b.quad([-X, H, FZ], [X, H, FZ], [X, H, zu], [-X, H, zu], 0xd9a886)
  const e = 0.22
  b.flag(1, () => { if (b.level) b.quad([X, H, FZ - e], [-X, H, FZ - e], [-X, T, FZ - e], [X, T, FZ - e], P.plaster); for (const s of both) { const q = [[s * X, 0, FZ], [s * X, 0, zu], [s * X, T, zu], [s * X, T, FZ]], i = [[s * (X - e), H, zu], [s * (X - e), H, FZ - e], [s * (X - e), T, FZ - e], [s * (X - e), T, zu]]; for (const p of b.level ? [q, i] : [q]) s > 0 ? b.quad(...p, P.plaster) : b.quad(p[1], p[0], p[3], p[2], P.plaster); const g = [[s * X, 0, zu], [s * X, 0, B], [s * X, eave, B], [s * X, eave, zu]]; s > 0 ? b.quad(...g, P.plaster) : b.quad(g[1], g[0], g[3], g[2], P.plaster) } })
  b.box(0, T, FZ - e / 2, w, 0.1, e + 0.12, TILE, b.level ? 'fbtlr' : 'ft'); if (b.level) for (const s of both) b.box(s * (X - e / 2), T, (FZ - e + zu) / 2 - 0.03, e, 0.1, FZ - e - zu - 0.06, TILE, 'lrt')
  if (b.level) for (const s of both) { const k = s < 0 ? F.l : F.r; patch(b, k[0], s * 0.8, 2.2, 2.0, 1.5, 'mend'); patch(b, k[0], s * 1.9, 5.3, 1.3, 1.0, 'mend') }
  rack(b, [-4.05, 6.15, 2.35], [4.05, 6.15, 2.35], [[0.14, 1.7, 1.5, WHITE, 'hem'], [0.33, 1.1, 1.3, CRIMSON], [0.63, 1.8, 1.65, WHITE, 'toga'], [0.88, 1.5, 1.45, SEA]], H)
  rack(b, [-4.05, 5.75, 3.55], [4.05, 5.75, 3.55], [[0.17, 2.0, 1.25, SAFFRON], [0.47, 1.2, 1.15, WHITE, 'clavi'], [0.79, 2.0, 1.25, null, 'hem']], H)
  pitched(b, 0, (zu + B) / 2, w, zu - B, eave, { rise: 0.42, out: 0.4, end: 0, boards: [], vent: false, pitch: 0.95, row: 1.0 })
  const bh = [door(-0.7, 1.1, 0.1, 2.3), win(-3.0, 1.9, 0.7, 0.9, 'lattice', RAW), win(2.4, 1.9, 0.7, 0.9, 'half', hue), win(-2.6, 4.6, 0.7, 1, 'open', RAW), win(0.3, 4.6, 0.7, 1, 'shut', RAW), win(3.0, 4.6, 0.7, 1, 'open', RAW)]
  oldFace(b, F.b, 0, eave, P.plaster, bh, { foot: 0.78 }); if (b.level) dado(b, F.b, 0, 1.0, wine, bh, C.gold); patch(b, F.b[0], 0.9, 3.5, 1.5, 0.8)
  // the back yard
  ground(b, -4.4, 4.4, -5.9, B)
  basins(b, 3.75, -4.0, -pi / 2, 1.8, [[2.3, 1.2, CRIMSON], [2.35, 0.88, null], [2.45, 0.56, WHITE]])
  const yw = (a, c, p, q) => { const x = (a + c) / 2, r = (p + q) / 2; b.flag(1, () => b.box(x, 0, r, c - a, 2.2, q - p, P.plaster, 'fblr')); b.box(x, 2.2, r, c - a, 0.1, q - p, TILE, 't') }
  yw(-4.5, -4.3, -5.95, B); yw(4.3, 4.5, -5.95, B); yw(-4.3, -1.6, -5.95, -5.75); yw(-0.3, 4.3, -5.95, -5.75)
  if (!b.level) flat(b, -0.95, -5.86, -1.3, 0.05, 2, P.wood)
  if (b.level) { b.box(-0.95, 0.05, -5.86, 1.28, 1.9, 0.1, P.wood, 'fblrt'); if (b.fine) for (const y of [0.4, 1.5]) b.box(-0.95, y, -5.86, 1.2, 0.12, 0.16, P.iron, 'fb') }
  if (b.fine) { // water from a jar on a bracket at the head of the chain
    b.box(4.05, 0, -4.0, 0.42, 1.25, 0.5, P.travertine, 'fblrt'); b.at(4.03, 1.25, -4.0, () => b.lathe([[0.12, 0], [0.2, 0.2], [0.1, 0.42], [0.14, 0.48], [0, 0.44]], 6, P.clay)); b.lit(0.5, () => b.both(() => b.quad([3.5, 1.07, -3.9], [3.5, 1.07, -4.1], [3.84, 1.4, -4.06], [3.84, 1.4, -3.94], FOAM)))
    jar(b, -4.0, -2.35, 0.8); basket(b, 2.3, -2.4, 0.75)
  }
  rack(b, [-4.4, 3.4, -5.4], [4.4, 3.4, -5.4], [[0.2, 1.8, 1.15, null], [0.44, 1.3, 1.0, WHITE, 'clavi'], [0.74, 2.0, 1.2, ROSE]]); if (b.level) for (const s of both) b.limb([s * 4.4, 2.25, -5.4], [s * 4.4, 3.5, -5.4], 0.055, 0.05, P.wood, b.fine ? 5 : 3, false)
  basket(b, 0.34, FZ + 0.6, 0.78); jar(b, -4.1, FZ + 0.45, 0.8)
  wallLamp(b, 0.34, 2.35, FZ); lamp(b, sx, 2.4, FZ - 0.9, 4, 0, 0); lamp(b, bx, 2.4, FZ - 0.7, 4.2, 0, 0)
}

export default {
  id: 'fullonica', kind: 'street', name: 'Fullonica', sub: "Fuller's workshop, Rome, about 50 BC",
  notes: [
    { kind: 'known', text: "Fullers finished new cloth and cleaned clothes. They trod it in tubs between low walls, which they leaned on. One pier from Pompeii, now in Naples, is painted with this work." },
    { kind: 'known', text: 'Bigger workshops at Pompeii had three basins in a chain. Fresh water ran one way and the cloth moved the other, so its last rinse was the cleanest.' },
    { kind: 'known', text: "Pliny gives the order: wash with fuller's earth, smoke with sulphur, then rub in white earth. The painting shows the wicker cage for the smoking, with Minerva's owl on it." },
    { kind: 'known', text: 'Minerva was the fullers\' goddess, and her March feast, the Quinquatrus, was theirs. Later, a Pompeian joked on a wall: "I sing of fullers and an owl, not of arms and a man."' },
    { kind: 'likely', text: 'Workshops like these in Rome at our date. A law on fullers is older, but the buildings we can copy are at Pompeii and Ostia, about 130 to 300 years later.' },
    { kind: 'guessed', text: "The jars by the door hold fuller's earth. Books say passers-by filled such jars with urine; Miko Flohr finds no good evidence. Old urine was used, but nobody knows how it was collected." },
    { kind: 'guessed', text: 'Colours, so much washing at once, owls for signs, and wet work in the open where you can see it. A terrace for drying is suggested only at later Pompeii.' },
  ],
  pieces: { hall: { w: 14, d: 12, draw: hall }, narrow: { w: 10, d: 12, draw: narrow }, court: { w: 14, d: 12, draw: court }, row: { w: 9, d: 12, draw: row } },
}
