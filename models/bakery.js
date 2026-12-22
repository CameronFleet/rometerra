// The bakery (pistrinum) with its mills: three for the city lots, and a unit for joined rows. Sources and guesses: sources/bakery.md
import { P, C, dim, pi, lamp, faces, pitched, slope, awning, wallLamp, sack, fleck, bar, casement as win, door, oldFace, dado, patch, timbered, hipped, pier, archway, rowsOf } from '../kit/parts.js'
const both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const LAVA = 0x665a5c, LAVA2 = 0x54494c, LEAD = 0xb9bcc0, FLOUR = [1.02, 0.98, 0.86], CRUST = 0xd98a3a, CUT = 0x8a4518, TILE = 0xc9653a, SOOT = 0x3a2a24, DARK = 0x2c1912
const TUFA = 0xb9925f, TUFA2 = 0xa67c4e, JOINT = 0x7c5a3a, FLAGS = [0x8a8078, 0x787069, 0x988d82], WICKER = 0xc08b46, RAW = 0xb07c4c, RED = 0xa63a26, GREEN = 0x6f7d3e

// ---------------------------------------------------------------- walls
// Part of a wall, from u0 to u1 along it.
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
// Squared tufa blocks over the foot of a wall, broken at openings [u0, u1].
function blocks(b, [map, len], v0, v1, gaps = [], { row = 0.45, long = 1.1, h = 0.05, u0 = -len / 2, u1 = len / 2 } = {}) {
  let spans = [[u0, u1]]
  for (const [p, q] of gaps) spans = spans.flatMap(([a, c]) => (q <= a || p >= c ? [[a, c]] : [[a, p], [q, c]].filter(([d, e]) => e - d > 0.05)))
  for (const [a, c] of spans) {
    b.quad(map(a, v0, h - 0.02), map(c, v0, h - 0.02), map(c, v1, h - 0.02), map(a, v1, h - 0.02), b.fine ? JOINT : dim(TUFA, 0.92))
    if (!b.fine) continue
    const rows = rowsOf(v0, v1, row), g = 0.022
    for (let j = 0; j < rows.length - 1; j++) {
      const cuts = [a]
      for (let u = u0 + (j % 2 ? long / 2 : long); u < c; u += long) if (u > a + long * 0.3 && u < c - long * 0.3) cuts.push(u)
      cuts.push(c)
      for (let i = 0; i < cuts.length - 1; i++) b.quad(map(cuts[i] + g, rows[j] + g, h), map(cuts[i + 1] - g, rows[j] + g, h), map(cuts[i + 1] - g, rows[j + 1] - g, h), map(cuts[i] + g, rows[j + 1] - g, h), b.jit(j % 2 ? TUFA2 : TUFA, 0.1))
    }
    b.quad(map(a, v1, h), map(c, v1, h), map(c, v1, 0), map(a, v1, 0), P.travertine)
  }
}
// The inside of an open bay: x, front z, width, floor, height, depth.
function room(b, x, z, w, v0, h, D, { back = 0xa8623e, side = 0x8f5438, floor = 0xcaa67a } = {}) {
  const a = x - w / 2, c = x + w / 2, t = v0 + h, e = z - D
  b.quad([a, v0, z], [a, v0, e], [a, t, e], [a, t, z], side); b.quad([c, v0, e], [c, v0, z], [c, t, z], [c, t, e], side)
  b.quad([a, v0, e], [c, v0, e], [c, t, e], [a, t, e], back); b.quad([a, t, e], [c, t, e], [c, t, z], [a, t, z], dim(side, 0.7))
  b.quad([a, v0, z], [c, v0, z], [c, v0, e], [a, v0, e], floor)
}
function lintel(b, x, z, w, y, t = 0.28) { b.box(x, y, z + 0.06, w + 0.5, t, 0.3, P.wood, b.level ? 'fltrd' : 'f') }
// A low wall with a coping of tile, from (x0, z0) to (x1, z1).
function low(b, x0, z0, x1, z1, h, t = 0.34) {
  const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, () => {
    if (!b.level) return b.box(0, 0, 0, l, h + 0.1, t, dim(TUFA, 0.95), 'fbt')
    b.flag(1, () => b.box(0, 0, 0, l, h, t, P.plaster, 'fblr'))
    if (b.fine) { const F = faces(0, 0, l, t); for (const k of 'fb') blocks(b, F[k], 0, Math.min(0.5, h * 0.55), [], { row: 0.5, long: 0.95, h: 0.03 }) }
    const n = b.fine ? Math.max(1, Math.round(l / 0.7)) : 1
    for (let i = 0; i < n; i++) b.box(-l / 2 + (l * (i + 0.5)) / n, h, 0, l / n - (b.fine ? 0.03 : 0), 0.1, t + 0.16, b.fine ? b.jit(TILE, 0.09) : TILE, b.fine ? 'fblrtd' : 'fbt')
  }, yaw)
}

// ---------------------------------------------------------------- bread
// A round loaf, scored into eight wedges. how: 'whole', 'small' in a basket, 'shelf' (seen from the front only), 'under' (another lies on it).
function loaf(b, x, y, z, r = 0.25, h = 0.17, how = 'whole', turn = 0) {
  if (!b.level) return
  b.at(x, y, z, () => {
    const c = b.fine ? b.jit(CRUST, 0.12) : CRUST
    if (!b.fine) return b.lathe([[r, 0, 0.8], [r * 0.6, h], [0, h * 0.9]], 5, c)
    if (how === 'under') return b.lathe([[r * 0.92, 0, 0.6], [r * 0.98, h * 0.6], [r * 0.7, h, 0.8]], 7, c)
    const w = (2 * pi) / 8, g = 0.11, on = (a, q, v) => [Math.sin(a) * q, v, Math.cos(a) * q], off = how === 'shelf' ? w / 2 : 0
    for (let i = 0; i < 8; i++) {
      const p = i * w + g - off, q = (i + 1) * w - g - off
      if (how === 'shelf' || how === 'small') { if (off && Math.cos((p + q) / 2) < -0.1) continue; b.tri(on((p + q) / 2, 0.03 * r, h * 0.92), on(p, r * 0.92, h * 0.7), on(q, r * 0.92, h * 0.7), c, 0.65, 1.05, 1.05); b.quad(on(p, r, 0), on(q, r, 0), on(q, r * 0.92, h * 0.7), on(p, r * 0.92, h * 0.7), c, 0.65, 0.65, 1, 1); continue }
      b.tri(on((p + q) / 2, 0.03 * r, h * 0.84), on(p, r * 0.6, h), on(q, r * 0.6, h), c, 0.62, 1.08, 1.08)
      b.quad(on(p, r * 0.6, h), on(p, r, h * 0.45), on(q, r, h * 0.45), on(q, r * 0.6, h), c, 1.08, 0.92, 0.92, 1.08)
      b.quad(on(p, r * 0.9, 0), on(q, r * 0.9, 0), on(q, r, h * 0.45), on(p, r, h * 0.45), c, 0.55, 0.55, 0.9, 0.9)
    }
    b.lathe([[r * 0.86, h * 0.1], [0, h * 0.7]], how === 'shelf' ? 4 : 8, CUT, how === 'shelf' ? -pi / 2 : 0, how === 'shelf' ? pi / 2 : 2 * pi, how === 'shelf' ? 0 : w / 2) // the dark of the cuts
  }, turn)
}
const stack = (b, x, y, z, n, r = 0.25, h = 0.17, top = 'whole') => { for (let i = 0; i < n; i++) if (b.fine || i === n - 1) loaf(b, x + (fleck(x, i) - 0.5) * 0.05, y + i * h * 0.92, z + (fleck(z, i) - 0.5) * 0.05, r, h, i < n - 1 ? 'under' : top, fleck(x + i, z) * 3) }
// The baker's sign: a big loaf on a wall, facing +z. Fat wedges round a dimple, dark at the rim, dusted with flour.
function sign(b, x, y, z, r) {
  if (!b.level) return b.box(x, y - r * 0.8, z, r * 1.6, r * 1.6, 0.12, CRUST, 'f')
  b.at(x, y, z, () => {
    b.lathe([[r * 1.18, 0], [r * 1.18, 0.07], [0, 0.07]], b.fine ? 14 : 6, P.wine)
    if (!b.fine) return b.lathe([[r, 0.07], [0, r * 0.5]], 7, CRUST)
    const w = (2 * pi) / 8, on = (a, q, v) => [Math.sin(a) * q * r, 0.07 + v * r, Math.cos(a) * q * r]
    b.lathe([[r * 0.95, 0.07], [r * 0.9, 0.07 + r * 0.16], [0, 0.07 + r * 0.16]], 8, 0x7a3c16, 0, 2 * pi, w / 2)
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * w, e = w / 2 - 0.05, c = b.jit(0xc97a32, 0.06)
      const I = on(a, 0.12, 0.2), M = on(a, 0.55, 0.56), O = on(a, 0.99, 0.24), l = on(a - e, 0.56, 0.4), q = on(a + e, 0.56, 0.4), L = on(a - e * 0.92, 0.96, 0.18), Q = on(a + e * 0.92, 0.96, 0.18), B1 = on(a - e * 0.92, 0.94, 0), B2 = on(a + e * 0.92, 0.94, 0), BO = on(a, 0.97, 0)
      b.tri(I, l, M, c, 0.6, 0.85, 1.3); b.tri(I, M, q, c, 0.6, 1.3, 0.85)
      b.quad(l, L, O, M, c, 0.85, 0.66, 0.8, 1.3); b.quad(M, O, Q, q, c, 1.3, 0.8, 0.66, 0.85)
      b.quad(B1, BO, O, L, c, 0.5, 0.5, 0.8, 0.66); b.quad(BO, B2, Q, O, c, 0.5, 0.5, 0.66, 0.8)
    }
  }, 0, 1, pi / 2)
}
function basket(b, x, y, z, s = 1, full = 3) {
  if (!b.level) return
  b.at(x, y, z, () => {
    b.lathe(b.fine ? [[0.3, 0, 0.7], [0.4, 0.3], [0.44, 0.52], [0.5, 0.56], [0.42, 0.6], [0, 0.5]] : [[0.3, 0], [0.46, 0.56], [0, 0.56]], b.fine ? 8 : 5, b.fine ? [WICKER, dim(WICKER, 0.85), P.wood, WICKER, CUT] : WICKER)
    if (!b.fine) return loaf(b, 0, 0.54, 0, 0.36, 0.2)
    for (let i = 0; i < full; i++) { const a = (i * 2 * pi) / full; loaf(b, Math.sin(a) * 0.2, 0.52 + (i % 2) * 0.03, Math.cos(a) * 0.2, 0.22, 0.17, 'under', a) }
    loaf(b, 0, 0.66, 0, 0.25, 0.18, 'small')
  }, 0, s)
}
// The shop: an open bay with two shelves of loaves and a long counter, as in the painting from Pompeii.
function shop(b, x, z, w, { v0 = 0.1, h = 2.65, D = 1.9, hue = P.red, line = C.gold } = {}) {
  const Z = z - 0.32, H = 1.1
  if (b.fine) room(b, x, z, w, v0, h, D)
  else b.lit(1.8, () => b.quad([x - w / 2, v0, z - 0.02], [x + w / 2, v0, z - 0.02], [x + w / 2, v0 + h, z - 0.02], [x - w / 2, v0 + h, z - 0.02], 0x6a3a22))
  lintel(b, x, z, w, v0 + h)
  if (b.fine) {
    b.box(x, v0, Z, w, H - 0.12 - v0, 0.66, hue, 'fb')
    b.quad([x - w / 2, v0, Z + 0.35], [x + w / 2, v0, Z + 0.35], [x + w / 2, v0 + 0.2, Z + 0.35], [x - w / 2, v0 + 0.2, Z + 0.35], dim(hue, 0.55))
    for (const s of [-1, 0, 1]) { const m = x + (s * w) / 3, e = w / 6 - 0.12; for (const [p, q, y, t] of [[-e, e, 0.42, 0.46], [-e, e, 0.82, 0.86], [-e, -e + 0.04, 0.42, 0.86], [e - 0.04, e, 0.42, 0.86]]) b.quad([m + p, y, Z + 0.345], [m + q, y, Z + 0.345], [m + q, t, Z + 0.345], [m + p, t, Z + 0.345], line) }
    for (const y of [1.55, 2.12]) { b.box(x, y, z - D + 0.24, w - 0.04, 0.07, 0.48, P.pale, 'fbtd'); const n = 5; for (let i = 0; i < n; i++) loaf(b, x - w / 2 + (w * (i + 0.5)) / n, y + 0.07, z - D + 0.26, 0.25, 0.2, 'shelf') }
  } else { b.box(x, 0, z + 0.02, w, H - 0.12, 0.1, hue, 'f'); if (b.level) b.box(x, 1.75, z + 0.02, w, 0.1, 0.06, P.pale, 'f') }
  b.box(x, H - 0.12, b.level ? Z + 0.02 : z, w, 0.12, b.level ? 0.86 : 0.24, P.travertine, b.level ? 'fbtd' : 'ft')
  if (!b.level) return
  const n = b.fine ? 5 : 3
  for (let i = 0; i < n; i++) { const u = x - w / 2 + 0.34 + ((w - 0.68) * i) / (n - 1); if (b.fine && i === 3) continue; stack(b, u, H, Z + 0.1 - (i % 2) * 0.12, [3, 2, 1, 2, 3][i], 0.27, 0.18) }
  if (b.fine) b.at(x - w / 2 + 0.34 + ((w - 0.68) * 3) / 4, H, Z, () => { b.lathe([[0.2, 0], [0.27, 0.16], [0.24, 0.17], [0, 0.1]], 8, [WICKER, P.wood, CUT]); for (let i = 0; i < 4; i++) b.blob(Math.sin(i * 1.57) * 0.12, 0.17, Math.cos(i * 1.57) * 0.12, 0.1, 0.08, 0.1, b.jit(0xe0a052, 0.08), 5) })
  else for (const y of [1.3, 1.85]) for (let i = 0; i < 3; i++) b.box(x + (i - 1) * w * 0.3, y + 0.05 + (y > 1.5 ? 0 : 0.1), z, w * 0.2, 0.22, 0.1, CRUST, 'f')
}
function table(b, x, y, z, w, d, ry = 0, load = 'loaves') {
  if (!b.level) return
  b.at(x, y, z, () => {
    b.box(0, 0.86, 0, w, 0.1, d, P.pale, b.fine ? 'fblrtd' : 'flrt')
    for (const s of both) b.box(s * (w / 2 - 0.2), 0, 0, 0.12, 0.86, d * 0.75, P.wood, b.fine ? 'fblr' : 'fr')
    if (b.fine) { b.box(0, 0.3, 0, w - 0.4, 0.09, 0.09, P.wood, 'fbt'); b.quad([-w * 0.42, 0.965, d * 0.4], [w * 0.4, 0.965, d * 0.42], [w * 0.44, 0.965, -d * 0.38], [-w * 0.4, 0.965, -d * 0.42], FLOUR) }
    const n = Math.max(2, Math.round(w / 0.6))
    for (let i = 0; i < n; i++) for (let j = 0; j < (b.fine ? 2 : 1); j++) {
      const u = -w / 2 + (w * (i + 0.5)) / n, v = b.fine ? (j - 0.5) * d * 0.46 : 0
      if (load === 'dough') b.at(u, 0.96, v, () => b.lathe([[0.2, 0], [0.17, 0.12], [0, 0.18]], b.fine ? 6 : 4, FLOUR))
      else loaf(b, u, 0.97, v, 0.25, 0.17, 'whole', i + j)
    }
  }, ry)
}

// ---------------------------------------------------------------- the mill and its donkey
// Lower stone (meta) in a round base with a lead-lined flour trough; upper stone (catillus) an hourglass, turned by its waist.
// a: which way the beam points (0 is +z, growing towards +x). beast: a donkey on the beam; otherwise two bars for men to push.
function mill(b, x, z, { a = 0, beast = true, idle = false, s = 1, y = 0 } = {}) {
  b.at(x, y, z, () => {
    if (!b.level) { b.lathe([[0.9, 0], [0.3, 1.3], [0.56, 1.9]], 4, LAVA); if (beast && !idle && z < 1.6) donkey(b, 0.3, 1.55); return }
    if (b.fine) {
      b.lathe([[0.9, 0, 0.75], [0.86, 0.46], [0.94, 0.5], [0.94, 0.62], [0.84, 0.62], [0.76, 0.52], [0.5, 0.56]], 10, [TUFA, P.travertine, LEAD, LEAD, FLOUR, FLOUR])
      b.lathe([[0.48, 0.5, 0.7], [0.48, 0.76, 0.6]], 10, LAVA2)
      b.lathe([[0.48, 0.72, 0.5], [0.58, 0.74, 0.8], [0.57, 0.92], [0.33, 1.28, 0.85], [0.33, 1.38, 0.85], [0.56, 1.76], [0.58, 1.9, 1.1], [0.5, 1.9, 1.1], [0.47, 1.8, 0.7]], 10, [LAVA2, LAVA, LAVA, LAVA2, LAVA, LAVA, 0x81757a, LAVA2])
      b.lathe([[0.48, 1.8], [0, 1.88]], 8, P.grain)
      for (let i = 0; i < 5; i++) { const t = i * 1.3 + 0.4; b.at(Math.sin(t) * 0.64, 0.52, Math.cos(t) * 0.64, () => b.lathe([[0.17, 0], [0, 0.15]], 5, FLOUR)) }
    } else { b.lathe([[0.9, 0], [0.92, 0.6], [0.5, 0.6]], 6, [TUFA, FLOUR]); b.lathe([[0.55, 0.62], [0.57, 0.9], [0.32, 1.32], [0.58, 1.9], [0, 1.84]], 6, [LAVA, LAVA, LAVA, P.grain]) }
    const reach = beast ? 1.5 : 1.28
    for (const t of both) {
      if (b.fine) b.box(0, 1.2, t * 0.36, 0.3, 0.27, 0.2, LAVA, 'fblrtd')
      const out = beast ? 0.95 : reach
      b.box(0, 1.27, t * (0.4 + out) / 2, 0.12, 0.12, out - 0.4, P.pale, b.fine ? 'fblrtd' : 'lrt')
      if (b.fine) { b.limb([0, 1.3, t * 0.86], [0, 1.75, t * 0.98], 0.06, 0.06, P.wood, 4, false); b.limb([0, 1.75, t * 0.98], [0, 2.16, t * 0.8], 0.06, 0.06, P.wood, 4, false) }
      else b.box(0, 1.3, t * 0.86, 0.1, 0.85, 0.1, P.wood, 'fr')
    }
    const z0 = -0.95, z1 = beast ? reach : 0.95
    b.box(0, 2.1, (z0 + z1) / 2, 0.15, 0.15, z1 - z0, P.wood, b.fine ? 'fblrtd' : 'lrt')
    if (b.fine) { // the square hopper on the beam, and the pin it turns on
      b.box(0, 1.84, 0, 0.09, 0.3, 0.09, P.iron, 'fblr')
      const q = (r, v, i) => [[-r, v, r], [r, v, r], [r, v, -r], [-r, v, -r]][i % 4]
      for (let i = 0; i < 4; i++) b.both(() => b.quad(q(0.13, 2.25, i), q(0.13, 2.25, i + 1), q(0.32, 2.56, i + 1), q(0.32, 2.56, i), i % 2 ? P.pale : P.plank))
      b.quad(q(0.28, 2.5, 0), q(0.28, 2.5, 1), q(0.28, 2.5, 2), q(0.28, 2.5, 3), P.grain)
    }
    if (beast && !idle) {
      donkey(b, 0.3, 1.55)
      if (b.fine) for (const t of both) b.limb([0, 2.14, 1.42], [0.86, 1.3, 1.55 + t * 0.22], 0.025, 0.025, P.rope, 4, false)
    }
  }, a, s)
}
// A donkey facing +x, its middle at (x, z), with a cloth tied over its eyes.
const CLOTH = 0xc2321f, GREY = 0xa3907e, BROWN = 0x6b5546, PALE = 0xe3d3bd
function donkey(b, x, z) {
  b.at(x, 0, z, () => {
    if (!b.level) return b.box(0.1, 0.4, 0, 1.6, 0.9, 0.5, GREY, 'fblrt')
    if (!b.fine) {
      b.box(0, 0.68, 0, 1.25, 0.6, 0.54, GREY, 'fblrt'); for (const s of both) b.box(s * 0.48, 0, 0, 0.17, 0.7, 0.44, BROWN, 'fblr')
      b.at(0.5, 1.1, 0, () => b.box(0, 0, 0, 0.34, 0.75, 0.28, GREY, 'fblr'), 0, 1, 0, -0.6)
      b.at(1.0, 1.62, 0, () => { b.box(0, -0.15, 0, 0.62, 0.28, 0.28, GREY, 'fblrt'); b.box(-0.02, -0.17, 0, 0.2, 0.32, 0.32, CLOTH, 'fbt'); b.box(-0.22, 0.12, 0, 0.1, 0.4, 0.3, BROWN, 'fblr') }, 0, 1, 0, -0.55)
      return
    }
    const c = b.jit(GREY, 0.05)
    b.at(-0.66, 1.0, 0, () => b.lathe([[0, 0], [0.22, 0.03], [0.32, 0.24], [0.33, 0.62], [0.32, 1.0], [0.22, 1.24], [0, 1.3]], 8, c, 0, 2 * pi, pi / 8), 0, 1, 0, -pi / 2)
    for (const s of both) for (const [u, k] of [[-0.44, -0.16], [0.44, 0.14]]) { // legs mid-stride
      const f = u + k * s * (u > 0 ? 1 : -1)
      b.limb([u, 0.95, s * 0.17], [(u + f) / 2 + 0.03, 0.5, s * 0.18], 0.13, 0.075, c, 5, false); b.limb([(u + f) / 2 + 0.03, 0.5, s * 0.18], [f, 0.1, s * 0.18], 0.075, 0.06, PALE, 5, false)
      b.box(f + 0.02, 0, s * 0.18, 0.17, 0.12, 0.15, BROWN, 'fblrt')
    }
    b.limb([0.42, 1.1, 0], [0.86, 1.62, 0], 0.24, 0.15, c, 7, false)
    b.at(0.62, 1.44, 0, () => b.box(0, 0, 0, 0.1, 0.62, 0.07, BROWN, 'fblrt'), 0, 1, 0, -0.7) // mane
    b.limb([0.78, 1.72, 0], [1.2, 1.42, 0], 0.18, 0.12, c, 7); b.limb([1.17, 1.44, 0], [1.33, 1.32, 0], 0.125, 0.1, PALE, 7)
    b.limb([0.9, 1.635, 0], [1.05, 1.528, 0], 0.205, 0.19, CLOTH, 7, false) // the blindfold
    b.limb([0.8, 1.72, 0], [0.7, 1.36, 0.16], 0.07, 0.03, CLOTH, 4)
    for (const s of both) { b.limb([0.78, 1.82, s * 0.09], [0.66, 2.06, s * 0.17], 0.045, 0.08, c, 4, false); b.limb([0.66, 2.06, s * 0.17], [0.62, 2.26, s * 0.19], 0.08, 0.015, BROWN, 4, false) }
    b.limb([0.5, 1.2, 0], [0.61, 1.31, 0], 0.31, 0.29, 0xc98a34, 8) // the collar
    b.limb([-0.64, 1.12, 0], [-0.8, 0.62, 0], 0.045, 0.03, c, 4, false); b.limb([-0.8, 0.64, 0], [-0.84, 0.36, 0], 0.075, 0.02, BROWN, 4, false)
  })
}
// The donkey's round: basalt flags, white with flour near the stones.
function track(b, x, z, r = 2.0) {
  if (!b.level) return
  if (!b.fine) return b.at(x, 0.05, z, () => b.lathe([[r, 0], [0.8, 0]], 8, FLAGS[0]))
  const n = 14
  for (let i = 0; i < n; i++) for (const [p, q, k] of [[r, r * 0.73, 0], [r * 0.71, r * 0.4, 0.5]]) {
    const a = ((i + k) * 2 * pi) / n, c = ((i + 1 + k) * 2 * pi) / n - 0.03, on = (t, R) => [x + Math.sin(t) * R, 0.05, z + Math.cos(t) * R]
    b.quad(on(a, p), on(c, p), on(c, q), on(a, q), k ? b.jit(fleck(i, 2) > 0.5 ? 0xd8cdbc : 0xb8ada0, 0.05) : b.jit(FLAGS[i % 3], 0.06))
  }
}
// Spilt flour on a floor at height y.
function dust(b, x, y, z, r) {
  if (!b.fine) return
  const n = 9, p = (i) => { const a = (i * 2 * pi) / n, k = r * (0.65 + 0.5 * fleck(x + (i % n), z)); return [x + Math.sin(a) * k, y, z + Math.cos(a) * k * 0.8] }
  for (let i = 0; i < n; i++) b.tri([x, y, z], p(i), p(i + 1), FLOUR)
}

// ---------------------------------------------------------------- the oven
// Base, dome, and in front of the mouth a wall with a wide arch and the chimney over it. Faces +z; its face is at (x, z).
function oven(b, x, z, r, { base = 1.05, body = true, front = true, up = 4, W = 2 * r + 0.24, top = 2.75, halo = 1, side = 'lr' } = {}) {
  const half = Math.min(0.85, r * 0.6), spring = 0.42, ring = 0.24, back = 0.4, cz = z - back - r, mouth = half * 0.62
  if (body) {
    const F = faces(x, cz, W, 2 * r + 0.1), rise = r * 0.98
    if (b.level) for (const k of 'b' + side) { if (b.fine) b.flag(1, () => { const [m, l] = F[k]; b.quad(m(-l / 2, 0, 0), m(l / 2, 0, 0), m(l / 2, base, 0), m(-l / 2, base, 0), P.plaster) }); blocks(b, F[k], 0, base * 0.98, [], { row: 0.5, long: 0.95 }) }
    else b.box(x, 0, cz, W, base, 2 * r, dim(TUFA, 0.92), 'blr')
    b.box(x, base, front ? cz - 0.15 : cz, W + (b.level ? 0.1 : 0), 0.1, front ? 2 * r - 0.1 : 2 * r + 0.2, P.travertine, b.fine ? 'blrt' : 't')
    b.at(x, base + 0.1, cz, () => {
      const deg = b.fine ? [0, 20, 40, 59, 77, 90] : b.level ? [0, 32, 62, 90] : [0, 50, 90]
      const prof = deg.map((d) => { const q = (d * pi) / 180; return [Math.cos(q) * r * (d < 30 ? 1 : 0.985), Math.sin(q) * rise, d < 5 ? 0.78 : 1] })
      b.lathe(prof, b.fine ? 14 : b.level ? 8 : 5, b.fine ? range(6).map((i) => dim(0xeccb98, 1 - i * 0.045)) : 0xe4c08e)
      if (b.fine) { // tiles heaped on the crown, and the plaster gone in places
        for (let i = 0; i < 4; i++) b.at(Math.sin(i * 1.57) * 0.18, rise - 0.02 + (i % 2) * 0.05, Math.cos(i * 1.57) * 0.18, () => b.box(0, 0, 0, 0.34, 0.07, 0.24, b.jit(TILE, 0.1), 'fblrt'), i * 1.1)
        for (const [a, e, s] of [[1.75, 0.5, 0.34], [3.5, 0.62, 0.3]]) { const n = 7, on = (i) => { const t = (i * 2 * pi) / n + a, u = a + (Math.cos(t) * s) / Math.cos(e) / r * 1.2, v = e + (Math.sin(t) * s) / r * 0.8, q = r * 1.03; return [Math.sin(u) * Math.cos(v) * q, Math.sin(v) * rise * 1.03, Math.cos(u) * Math.cos(v) * q] }; for (let i = 1; i < n - 1; i++) b.tri(on(0), on(i + 1), on(i), 0xc99462) }
      }
    })
  }
  if (front) {
    const wall = (u0, u1, v0, v1, h = 0) => b.flag(1, () => b.quad([x + u0, v0, z + h], [x + u1, v0, z + h], [x + u1, v1, z + h], [x + u0, v1, z + h], P.plaster)), e = half + ring
    if (b.level) {
      for (const s of both) wall(s < 0 ? -W / 2 : e, s < 0 ? -e : W / 2, 0, base + spring)
      for (const s of both) for (let i = 0, n = b.fine ? 2 : 1; i < n; i++) b.box(x + s * (half + ring / 2), base + (spring * i) / n, z - back / 2, ring - 0.02, spring / n, back + 0.1, b.fine ? dim(TILE, i ? 1.06 : 0.86) : TILE, 'flr')
      wall(-e, e, 0, base)
      around(b, x, W / 2, base + spring, e - 0.02, top, z)
      archway(b, x, base, half, spring, z - back, z + 0.03, { ring, n: 9, color: TILE, inner: 0x5d3a2c })
      // the oven's own face behind, black with soot, and its mouth
      b.quad([x - half, base, z - back + 0.01], [x + half, base, z - back + 0.01], [x + half, base + spring + half, z - back + 0.01], [x - half, base + spring + half, z - back + 0.01], SOOT)
      b.box(x, base - 0.1, z + 0.02, 2 * e + 0.1, 0.12, 0.34, P.travertine, b.fine ? 'flrtd' : 'ft'); b.quad([x - half, base + 0.02, z - 0.15], [x + half, base + 0.02, z - 0.15], [x + half, base + 0.02, z - back], [x - half, base + 0.02, z - back], 0x9a7a58)
      // soot licking up the wall over the arch
      if (b.fine) b.flag(1, () => { const t = base + spring + e; for (let i = 0; i < 4; i++) { const p = -0.55 + (1.1 * i) / 4, q = p + 0.275, y = (u) => base + spring + Math.sqrt(Math.max(0, e * e - u * u)) + 0.05, k = (u) => 0.42 + Math.abs(u) * 0.9; if (top - t > 0.15) b.quad([x + p, y(p), z + 0.035], [x + q, y(q), z + 0.035], [x + q * 0.7, top - 0.03, z + 0.035], [x + p * 0.7, top - 0.03, z + 0.035], P.plaster, k(p), k(q), 0.86, 0.86) } })
      if (b.fine) { // the ash hole, with kindling pushed in
        b.quad([x - 0.45, 0.06, z + 0.03], [x + 0.45, 0.06, z + 0.03], [x + 0.45, 0.62, z + 0.03], [x - 0.45, 0.62, z + 0.03], DARK); b.box(x, 0.62, z + 0.02, 1.15, 0.12, 0.12, TILE, 'ftd')
        for (let i = 0; i < 4; i++) b.limb([x - 0.28 + i * 0.19, 0.12 + (i % 2) * 0.13, z - 0.1], [x - 0.24 + i * 0.17, 0.1 + (i % 2) * 0.13, z + 0.32], 0.07, 0.06, b.jit(P.plank, 0.1), 4, false)
      }
      for (const s of !body ? [] : both.filter((t) => side.includes(t < 0 ? 'l' : 'r'))) b.flag(1, () => { const X = x + (s * W) / 2, p = [[X, 0, z], [X, 0, z - back - 0.21], [X, top, z - back - 0.21], [X, top, z]]; s > 0 ? b.quad(...p, P.plaster) : b.quad(p[1], p[0], p[3], p[2], P.plaster) })
      if (body) b.flag(1, () => b.quad([x + W / 2, base, z - back - 0.21], [x - W / 2, base, z - back - 0.21], [x - W / 2, top, z - back - 0.21], [x + W / 2, top, z - back - 0.21], P.plaster))
      if (body) b.box(x, top, z - back / 2 - 0.1, W + 0.16, 0.13, back + 0.4, TILE, b.fine ? 'fblrtd' : 'fbt')
    } else b.flag(1, () => b.box(x, 0, z - back / 2, W, top, back, P.plaster, body ? 'fblrt' : 'f'))
    const N = b.fine ? 8 : b.level ? 4 : 2, H = b.level ? z - back + 0.03 : z + 0.03, Y = base + 0.02, m = mouth
    b.lit(3, () => { // the fire: brightest low down
      for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N, on = (t) => [x + Math.cos(t) * m, Y + 0.22 + Math.sin(t) * m * 0.8, H]; b.tri([x, Y + 0.2, H], on(a), on(c), 0xff7a1e, 1.25, 0.8, 0.8) }
      b.quad([x - m, Y, H], [x + m, Y, H], [x + m, Y + 0.22, H], [x - m, Y + 0.22, H], 0xff8a2a, 1.3, 1.3, 1, 1)
      if (b.fine) for (const [u, h, w] of [[-0.18, 0.34, 0.1], [0.04, 0.44, 0.13], [0.24, 0.3, 0.09]]) b.tri([x + u - w, Y, H + 0.02], [x + u + w, Y, H + 0.02], [x + u, Y + h, H + 0.02], C.flame)
    })
    lamp(b, x, base + 0.45, z + 0.35, 5, halo, 3)
  }
  if (up) { // the chimney, topped with an old jar
    const y0 = front ? top + 0.05 : base, Z = z - back / 2 - 0.08
    if (b.level) shaft(b, x, Z, 0.86, 0.66, y0, up); else b.flag(1, () => b.box(x, y0, Z, 0.86, up - y0 + 0.4, 0.66, P.plaster, 'fblr'))
    if (b.level) b.box(x, up, Z, 1.02, 0.12, 0.82, TILE, b.fine ? 'fblrtd' : 'fblr')
    if (b.fine) { b.at(x, up + 0.1, Z, () => b.lathe([[0.27, 0], [0.31, 0.26], [0.2, 0.48], [0.25, 0.58], [0.18, 0.58], [0.14, 0.3]], 8, [P.clay, P.clay, 0x6a4030, 0x4a3028, DARK])); b.at(x, up + 0.42, Z, () => b.lathe([[0.17, 0], [0, 0.01]], 6, DARK)) }
    else if (b.level) b.at(x, up + 0.1, Z, () => b.lathe([[0.3, 0], [0.22, 0.55]], 4, P.clay))
  }
}
// The flat of a wall round an arch, fitted to the same nine stones: from x - w to x + w, up to `top`.
function around(b, x, w, y, R, top, z) {
  const N = b.fine ? 9 : 5
  b.flag(1, () => {
    for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N, p = [x + Math.cos(a) * R, y + Math.sin(a) * R], q = [x + Math.cos(c) * R, y + Math.sin(c) * R]; b.quad([q[0], q[1], z], [p[0], p[1], z], [p[0], top, z], [q[0], top, z], P.plaster) }
    if (w - R > 0.01) for (const s of both) { const p = s < 0 ? x - w : x + R, q = s < 0 ? x - R : x + w; b.quad([p, y, z], [q, y, z], [q, top, z], [p, top, z], P.plaster) }
  })
}
// A square shaft going black towards the top.
function shaft(b, x, z, w, d, y0, y1) {
  const F = faces(x, z, w, d), m = y1 - Math.min(0.9, (y1 - y0) * 0.55)
  b.flag(1, () => { for (const k of 'fblr') { const [p, l] = F[k]; b.quad(p(-l / 2, y0, 0), p(l / 2, y0, 0), p(l / 2, m, 0), p(-l / 2, m, 0), P.plaster); b.quad(p(-l / 2, m, 0), p(l / 2, m, 0), p(l / 2, y1, 0), p(-l / 2, y1, 0), P.plaster, 1, 1, 0.36, 0.36) } })
}
// The cat sits where the oven is warm.
function cat(b, x, y, z, ry = 0) {
  if (!b.fine) return
  const c = 0x4a3f42
  b.at(x, y, z, () => {
    b.lathe([[0.19, 0], [0.17, 0.2], [0.09, 0.4]], 6, c); b.box(0, 0, 0.16, 0.16, 0.05, 0.12, P.linen, 'flrt')
    b.at(0, 0.36, 0.05, () => { b.lathe([[0.07, 0], [0.13, 0.09], [0.1, 0.21], [0, 0.23]], 6, c); for (const s of both) b.at(s * 0.075, 0.17, 0, () => b.lathe([[0.05, 0], [0, 0.13]], 3, c)); b.box(0, 0.05, 0.1, 0.08, 0.06, 0.05, P.linen, 'f') })
    b.limb([0.12, 0.04, -0.08], [0.32, 0.03, 0.06], 0.045, 0.03, c, 4, false)
  }, ry, 1.15)
}
// Sparrows after the crumbs.
function birds(b, list) {
  if (b.fine) for (const [x, y, z, ry] of list) b.at(x, y, z, () => { b.at(0, 0.1, 0, () => b.lathe([[0, -0.2], [0.09, -0.04], [0.1, 0.07], [0, 0.13]], 4, 0x9a6a44), 0, 1, 1.15); b.box(0, 0.13, 0.11, 0.09, 0.09, 0.1, 0x6a4630, 'fblrt'); b.box(0, 0.16, 0.17, 0.03, 0.03, 0.06, P.ochre, 'flrt') }, ry)
}
// The baker's long shovel, leaning from (x, z) to a wall at height y.
function peel(b, x, z, X, y, Z) {
  if (!b.fine) return
  b.limb([x, 0.02, z], [X, y, Z], 0.035, 0.03, P.pale, 5)
  b.at(X, y - 0.05, Z, () => b.relief([[0.2, 0], [0.24, 0.3], [0.17, 0.62], [-0.17, 0.62], [-0.24, 0.3], [-0.2, 0]], 0.05, P.pale, 0.86, 0.75))
}
// Split logs stacked in rows, their ends to +z: w wide, d long, standing on y. Only the top row is drawn all round.
function wood(b, x, y, z, w, h, d, ry = 0) {
  if (!b.level) return
  b.at(x, y, z, () => {
    if (!b.fine) return b.box(0, 0, 0, w, h * 0.92, d, 0x9a6a40, 'fblrt')
    const R = 0.14, n = Math.round(w / (R * 2)), m = Math.max(2, Math.round(h / (R * 1.8))), up = (m - 1) * R * 1.75
    b.box(0, 0, -0.04, w - R, up + R * 0.4, d - 0.06, 0x5a3a26, 'fblrt')
    for (let j = 0; j < m; j++) for (let i = 0; i < n - (j % 2); i++) {
      const last = j === m - 1
      if (last && fleck(i, x) < 0.35) continue
      const r = R * (0.88 + 0.24 * fleck(i + j * 7, w)), X = -w / 2 + R + (i + (j % 2) / 2) * 2 * R, Y = R + j * R * 1.75, Z = d / 2 + (fleck(j, i) - 0.4) * 0.1, bark = b.jit([0x7d5234, 0x6a4630, 0x8d6038][(i + j) % 3], 0.08)
      const p = range(5).map((k) => { const a = (k * 2 * pi) / 5 + i * 1.3 + j; return [X + Math.cos(a) * r, Y + Math.sin(a) * r, Z] }), cut = b.jit([0xd9ac70, 0xcd9a5c, 0xe2ba82][(i * 2 + j) % 3], 0.06)
      b.quad(p[0], p[1], p[2], p[3], cut); b.tri(p[0], p[3], p[4], cut)
      if (last) b.at(X, Y, -d / 2, () => b.lathe([[r, 0], [r, d / 2 + Z]], 5, bark), 0, 1, pi / 2)
    }
  }, ry)
}
// Kneading machine: a lava pan, a turning post with a bar, held by a beam above.
function jar(b, x, y, z, s = 1, c = P.clayPale) { // a plain storage jar, lighter to draw than the kit's amphora
  if (b.level) b.at(x, y, z, () => b.lathe(b.fine ? [[0.06, 0], [0.24, 0.42], [0.25, 0.74], [0.09, 0.98], [0.13, 1.22], [0, 1.18]] : [[0.06, 0], [0.25, 0.65], [0.1, 1.2]], b.fine ? 7 : 4, b.fine ? [c, c, c, c, DARK] : c), 0, s)
}
function kneader(b, x, y, z, to = 2.4) {
  if (!b.fine) return b.level ? b.at(x, y, z, () => b.lathe([[0.4, 0], [0.55, 0.8], [0, 0.75]], 6, [LAVA, FLOUR])) : 0
  b.at(x, y, z, () => {
    b.lathe([[0.38, 0], [0.5, 0.2], [0.55, 0.78], [0.46, 0.8], [0.44, 0.66]], 9, [LAVA2, LAVA, 0x81757a, LAVA2]); b.lathe([[0.45, 0.66], [0.2, 0.76], [0, 0.72]], 8, FLOUR)
    b.box(0, 0.7, 0, 0.13, to - 0.7, 0.13, P.pale, 'fblr'); b.box(0, 1.25, 0, 1.3, 0.1, 0.1, P.wood, 'fblrtd')
    for (const s of both) b.at(0, 0.5, 0, () => b.box(0.58, 0, 0, 0.16, 0.1, 0.1, P.wood, 'fblrtd'), s * 0.7 + 1.57)
  })
}
const grainSack = (b, x, y, z, s = 1, fill = P.grain) => { // stood up, its neck rolled back
  if (!b.level) return
  b.at(x, y, z, () => { if (!b.fine) return b.box(0, 0, 0, 0.62, 0.74, 0.6, P.sack, 'flrt'); b.lathe([[0.27, 0, 0.8], [0.37, 0.2], [0.3, 0.6], [0.38, 0.7], [0.3, 0.76], [0, 0.88]], 7, [b.jit(P.sack, 0.06), P.sack, P.sack, P.linen, fill]) }, 0, s)
}
const ground = (b, x0, x1, z0, z1, y = 0.025, c = 0xe9d6b0) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)

// ---------------------------------------------------------------- 1. shop, mill yard and oven, 14 x 12
function yard(b) {
  const x0 = -6.3, x1 = 1.95, w = x1 - x0, cx = (x0 + x1) / 2, z0 = -4.9, FZ = 3.75, d = FZ - z0, z = (FZ + z0) / 2, eave = 4.75, top = 2.75
  const F = faces(cx, z, w, d), u = (x) => x - cx, bays = [[u(-5.55), u(-2.75)], [u(-1.6), u(1.6)]]
  broken(b, F.f, 0, eave, top, bays, [win(u(-4.15), 3.4, 0.75, 0.75, 'open', GREEN)], { foot: 0.8 })
  blocks(b, F.f, 0, 0.9, bays)
  for (const [k, holes, gaps] of [
    ['r', [door(-0.75, 1.15, 0.1, 2.4), win(2.95, 1.5, 0.8, 0.7, 'bare', RAW), win(-2.6, 3.2, 0.7, 0.8, 'open', GREEN), win(2.95, 3.2, 0.7, 0.8, 'half', GREEN)], [[-1.6, 0.1]]],
    ['l', [win(-2.6, 2.7, 0.7, 0.9, 'lattice', GREEN), win(1.4, 2.8, 0.7, 0.9, 'half', GREEN)], []],
    ['b', [door(2.2, 1.1, 0.1, 2.3), win(-1.9, 2.7, 0.7, 0.9, 'open', RAW)], [[1.35, 3.05]]]]) { oldFace(b, F[k], 0, eave, P.plaster, holes, { foot: 0.8 }); if (b.level) blocks(b, F[k], 0, 0.9, gaps) }
  pitched(b, cx, z, w, d, eave, { out: 0.45, end: 0.35, pitch: 0.95, row: 1.5 })
  patch(b, F.l[0], 2.9, 2.0, 1.6, 1.2); patch(b, F.l[0], -0.6, 3.6, 1.5, 0.9, 'mend'); patch(b, F.b[0], 0, 1.9, 1.5, 1.1); patch(b, F.b[0], -3.3, 3.4, 0.5, -1.8, 'crack'); patch(b, F.r[0], 1.2, 3.7, 1.1, 0.8)
  // the shop, and the kneading room beside it
  shop(b, 0, FZ, 3.2)
  const kx = -4.15, kw = 2.8
  if (b.fine) { room(b, kx, FZ, kw, 0.1, top - 0.1, 2.3, { back: 0xc98f5e, side: 0xb07850 }); kneader(b, kx - 0.72, 0.1, FZ - 1.3, 2.65); table(b, kx + 0.62, 0.1, FZ - 0.75, 1.35, 1.0, 0, 'dough'); b.box(kx, 1.75, FZ - 2.08, kw - 0.1, 0.07, 0.42, P.pale, 'fbtd'); for (let i = 0; i < 4; i++) b.at(kx - 0.95 + i * 0.62, 1.82, FZ - 2.08, () => b.lathe(i % 2 ? [[0.1, 0], [0.19, 0.22], [0.1, 0.42], [0, 0.4]] : [[0.14, 0], [0.24, 0.16], [0, 0.1]], 6, i % 2 ? P.clayPale : P.clay)); dust(b, kx + 0.2, 0.125, FZ - 0.4, 0.7) }
  else { b.quad([kx - kw / 2, 0.1, FZ - 0.02], [kx + kw / 2, 0.1, FZ - 0.02], [kx + kw / 2, top, FZ - 0.02], [kx - kw / 2, top, FZ - 0.02], 0x6e412a); if (b.level) { b.box(kx + 0.6, 0.85, FZ + 0.03, 1.3, 0.12, 0.08, P.pale, 'f'); for (let i = 0; i < 2; i++) b.box(kx + 0.3 + i * 0.6, 0.97, FZ + 0.03, 0.35, 0.16, 0.08, FLOUR, 'f'); b.box(kx - 0.7, 0.1, FZ + 0.03, 0.95, 0.75, 0.08, LAVA, 'f') } }
  lintel(b, kx, FZ, kw, top)
  awning(b, 0, FZ + 0.02, 3.7, 3.22, 1.35, 0.5)
  sign(b, 0, 4.02, FZ + 0.02, 0.52)
  // the yard: donkey mill in front, oven behind
  const mx = 4.3, mz = 1.35
  ground(b, x1, 6.55, -5.35, FZ + 0.1)
  track(b, mx, mz, 1.95); mill(b, mx, mz, { a: 5.15 })
  if (b.fine) { cat(b, 5.95, 2.88, -1.62, 0.3); birds(b, [[3.3, 0.02, 4.35, 0.5], [3.7, 0.02, 4.7, -1.9], [6.45, 0.95, 2.4, -1.2], [2.95, 0, 4.95, 2.4]]) }
  oven(b, 4.55, -1.4, 1.72, { up: 4.35 })
  low(b, 6.45, 3.75, 6.45, -1.35, 0.85); low(b, 6.62, 3.75, 5.35, 3.75, 0.85); low(b, 1.95, -4.75, 2.7, -4.75, 2.2)
  if (b.level) b.box(5.35, 0, 3.75, 0.46, 1.25, 0.46, TUFA, 'fblrt'), b.box(5.35, 1.25, 3.75, 0.58, 0.12, 0.58, P.travertine, 'fblrtd')
  wood(b, 2.24, 0.02, -3.1, 1.7, 1.1, 0.5, pi / 2)
  peel(b, 2.75, -0.85, 2.92, 2.0, -1.38)
  if (b.fine) b.at(6.02, 0.02, -1.0, () => b.lathe([[0.22, 0], [0.32, 0.4], [0.28, 0.42], [0, 0.34]], 8, [P.clay, P.clayPale, 0x3f7486])) // water for the oven
  // the street side
  grainSack(b, -2.2, 0, FZ + 0.42); grainSack(b, -5.95, 0, FZ + 0.42, 0.95)
  basket(b, 2.35, 0, FZ + 0.55, 0.95)
  wood(b, -6.55, 0, -0.4, 2.5, 1.35, 0.42, -pi / 2)
  wallLamp(b, -2.18, 2.3, FZ); lamp(b, 0, 2.4, FZ - 0.9, 4.2, 0, 0); lamp(b, kx, 2.3, FZ - 0.9, 3, 0, 0)
}

// ---------------------------------------------------------------- 2. two storeys, the oven against its side, 10 x 12
function corner(b) {
  const x0 = -4.5, x1 = 1.75, w = x1 - x0, cx = (x0 + x1) / 2, z0 = -4.9, FZ = 3.5, d = FZ - z0, z = (FZ + z0) / 2, H = 3.75, top = 2.75
  const F = faces(cx, z, w, d), u = (x) => x - cx, bays = [[u(-1.45), u(1.45)]]
  const fh = [door(u(-3.1), 1.15, 0.1, 2.4), win(u(-3.1), 2.96, 0.6, 0.5, 'lattice', RED)]
  broken(b, F.f, 0, H, top, bays, fh, { foot: 0.74 }); dado(b, F.f, 0, 1.0, P.wine, [{ u0: u(-1.17), u1: u(1.17), v0: 0 }, fh[0]], C.gold)
  const side = { l: [win(-2.2, 1.9, 0.6, 0.85, 'lattice', RED), win(2.1, 2, 0.6, 0.85, 'half', RED)], r: [door(-2.6, 1.05, 0.1, 2.3), win(3.4, 2.3, 0.6, 0.7, 'lattice', RED)], b: [door(1.4, 1.1, 0.1, 2.3), win(-1.6, 2, 0.6, 0.8, 'shut', RAW)] }
  for (const k of 'lrb') { oldFace(b, F[k], 0, H, P.plaster, side[k], { foot: 0.74 }); if (b.level) dado(b, F[k], 0, 1.0, P.wine, side[k], C.gold) }
  shop(b, 0, FZ, 2.9, { hue: P.teal, line: P.linen })
  // upstairs: half-timbered, a step out over the street
  const j = 0.45, zz = z + j / 2, D = d + j, top2 = 6.45, G = faces(cx, zz, w, D)
  const o = { f: [win(-2.05, 4.6, 0.75, 1.15, 'open', RED), win(0.15, 4.6, 0.75, 1.15, 'half', RED, { pot: 1 }), win(2.2, 4.6, 0.75, 1.15, 'open', RED)], l: [win(-2.4, 4.7, 0.7, 1, 'open', RED), win(1.5, 4.7, 0.7, 1, 'shut', RED)], r: [win(-2.2, 4.7, 0.7, 1, 'open', RED), win(2.2, 4.7, 0.7, 1, 'ajar', RED)], b: [win(-1.5, 4.7, 0.7, 1, 'open', RAW), win(1.6, 4.7, 0.7, 1, 'half', RAW)] }
  for (const k of 'flrb') oldFace(b, G[k], H, top2, P.plaster, o[k])
  b.box(cx, H - 0.24, zz, w + 0.14, 0.28, D + 0.14, P.wood, b.level ? 'fblrtd' : 'fd')
  timbered(b, G.f, H + 0.06, top2, o.f, { bays: b.level ? 5 : 3, far: true })
  if (b.level) for (const k of 'lr') timbered(b, G[k], H + 0.06, top2, o[k], { bays: 5, brace: 'near' })
  if (b.fine) for (let i = 0; i < 5; i++) b.box(x0 + 0.3 + i * 1.41, H - 0.44, FZ + 0.25, 0.18, 0.2, 0.5, P.oak, 'flrd')
  pitched(b, cx, zz, w, D, top2, { along: 'z', rise: 0.5, out: 0.4, end: 0.42, vent: false, pitch: 0.97, row: 1.4 })
  const gz = FZ + j
  sign(b, cx, top2 + 0.62, gz + 0.02, 0.5)
  patch(b, F.l[0], 0.1, 2.5, 1.5, 1.1); patch(b, G.l[0], 3.3, 5.2, 1, 1, 'mud'); patch(b, F.b[0], -0.1, 2.6, 1.3, 0.9); patch(b, G.b[0], 0.1, 5.4, 1.1, 1, 'mud'); patch(b, F.r[0], -0.4, 2.9, 1, 0.6, 'mend')
  // the oven in the side yard, the hand mill in front of it
  ground(b, x1, 4.75, -4.95, 3.6)
  oven(b, 3.3, 0.35, 1.3, { up: 4.15, top: 2.6 })
  track(b, 3.3, 2.35, 1.2); mill(b, 3.3, 2.35, { a: 1.05, beast: false, s: 0.76 }); dust(b, 2.35, 0.07, 1.25, 0.42); dust(b, 4.1, 0.075, 3.05, 0.45); cat(b, 4.35, 2.73, 0.15, 0.6); birds(b, [[2.5, 0.03, 3.4, 0.4], [2.85, 0.03, 3.75, -2]])
  wood(b, 3.25, 0.02, -3.3, 2.5, 1.5, 1.0, pi)
  // a lean roof on two posts over the firewood
  slope(b, (u, s, h) => [x1 + 3.05 * (1 - s), 2.3 + 0.75 * s + h, -2.6 - 2.3 * u], 2.3, 3.1)
  if (b.level) for (const q of [-2.75, -4.75]) b.box(4.6, 0, q, 0.14, 2.35, 0.14, P.wood, 'fblr')
  if (b.fine) b.box(4.6, 2.2, -3.75, 0.13, 0.13, 2.2, P.wood, 'fblrtd')
  peel(b, 2.12, 0.95, 2.18, 1.8, 0.37)
  grainSack(b, -1.95, 0, FZ + 0.45, 0.95); basket(b, 1.95, 0, FZ + 0.6, 0.85); if (b.level) { jar(b, -4.15, 0, FZ + 0.4, 0.95); jar(b, -3.95, 0, FZ + 0.78, 0.8, P.clay); sack(b, -4.1, 0, FZ + 1.05, 0.1, 0.8) }
  // a plain cloth over the counter on two poles
  const Z = FZ + 1.4
  b.flag(3, () => b.both(() => { const n = b.level ? 4 : 1; for (let i = 0; i < n; i++) { const a = -1.6 + (3.2 * i) / n, c = -1.6 + (3.2 * (i + 1)) / n, s = (q) => 2.6 - 0.14 * Math.sin(((q + 1.6) / 3.2) * pi); b.quad([a, s(a), Z], [c, s(c), Z], [c, 3.05, FZ + 0.1], [a, 3.05, FZ + 0.1], 0xffffff) } }))
  if (b.level) for (const s of both) b.limb([s * 1.55, 0, Z - 0.03], [s * 1.55, 2.64, Z - 0.03], 0.05, 0.045, P.pale, b.fine ? 5 : 3, false)
  wallLamp(b, -2.1, 2.45, FZ); lamp(b, 0, 2.4, FZ - 0.9, 4, 0, 0)
}

// ---------------------------------------------------------------- 3. the contractor's works, 14 x 12: two mills, two ovens, a dock
function works(b) {
  const w = 3.9, z0 = -5.2, FZ = 3.6, d = FZ - z0, z = (FZ + z0) / 2, eave = 6.35, top = 2.75, F = faces(0, z, w, d), X = w / 2
  const fr = [win(-1.05, 4.55, 0.7, 1, 'open', RAW), win(1.05, 4.55, 0.7, 1, 'open', RAW)]
  broken(b, F.f, 0, eave, top, [[-1.5, 1.5]], fr, { foot: 0.8 })
  for (const s of both) if (b.level) pier(b, F.f[0], s > 0 ? 1.5 : -X, s > 0 ? X : -1.5, 0, top, TUFA, 0.06)
  const h = { r: [door(-2.2, 1.1, 0.55, 2.2), win(-2.6, 4.7, 0.7, 0.95, 'open', RAW), win(1.4, 4.7, 0.7, 0.95, 'half', RAW)], l: [door(0.3, 1.2, 0.1, 2.4), win(-2.4, 5.05, 0.65, 0.85, 'open', RAW), win(2.4, 5.05, 0.65, 0.85, 'shut', RAW)], b: [door(0, 1.1, 0.1, 2.3), win(0, 4.6, 0.7, 0.95, 'open', RAW)] }
  for (const k of 'rlb') { oldFace(b, F[k], 0, eave, P.plaster, h[k], { foot: 0.8 }); if (b.level) blocks(b, F[k], 0, 0.9, h[k].filter((q) => q.v0 < 0.9).map((q) => [q.u0 - 0.3, q.u1 + 0.3])) }
  shop(b, 0, FZ, 3.0, { hue: P.ochre, line: P.wine })
  hipped(b, 0, z, w, d, eave, { out: 0.38, rise: 0.5, pitch: 1.02, row: 1.5 })
  if (b.level) { b.box(0, 3.34, FZ + 0.05, w + 0.1, 0.62, 0.1, P.wine, 'flrtd'); for (const y of [3.28, 3.96]) b.box(0, y, FZ + 0.07, w + 0.16, 0.08, 0.16, P.travertine, 'flrtd') } else b.box(0, 3.3, FZ + 0.05, w, 0.7, 0.1, P.wine, 'f')
  if (b.level) sign(b, 0, 5.15, FZ + 0.02, 0.46)
  patch(b, F.r[0], -0.4, 3.9, 1.3, 1); patch(b, F.b[0], -1, 3.4, 1.1, 0.9); patch(b, F.l[0], 3.2, 5.4, 1, 0.8, 'mend')
  // the mill shed: a tiled lean-to on tufa piers, open to the street and the side
  const L = -6.35, zc = -0.75, zl = 8.7, hi = 4.25, lo = 3.05
  ground(b, L - 0.15, -X, zc - zl / 2, FZ + 0.1)
  for (const m of [1.65, -2.55]) { track(b, -4.15, m, 1.92); mill(b, -4.15, m, { a: m > 0 ? 1.95 : 0.6, idle: m < 0 }) }
  if (b.fine) { dust(b, -5.4, 0.075, 3.1, 0.6); dust(b, -3.0, 0.075, -0.5, 0.6); dust(b, -5.6, 0.075, -0.5, 0.5); cat(b, 6.2, 2.73, -1.95, 0.5); birds(b, [[-3.2, 0.02, 4.3, 0.6], [6.35, 0.55, 2.7, -1.4], [5.2, 0, 5.55, 2.6]]) }
  slope(b, (u, s, q) => [L - 0.32 + (-X - L + 0.32) * s, lo - 0.05 + (hi - lo + 0.05) * s + 0.1 + q, zc - zl / 2 - 0.2 + (zl + 0.4) * u], zl + 0.4, 4.85, { pitch: 0.95, row: 1.6 })
  for (const q of b.fine ? [FZ - 0.2, zc + 0.2, zc - zl / 2 + 0.2] : [FZ - 0.2, zc - zl / 2 + 0.2]) {
    if (b.fine) { for (let i = 0; i < 4; i++) b.box(L + 0.2, 0.14 + i * 0.64, q, i % 2 ? 0.44 : 0.48, 0.64, i % 2 ? 0.44 : 0.48, b.jit(i % 2 ? TUFA2 : TUFA, 0.08), 'fblrt'); b.box(L + 0.2, 0, q, 0.62, 0.14, 0.62, P.travertine); b.box(L + 0.2, 2.68, q, 0.6, 0.14, 0.6, P.travertine, 'fblrtd') } else b.box(L + 0.2, 0, q, 0.48, 2.8, 0.48, TUFA, b.level ? 'fblr' : 'fl')
    if (!b.level) continue
    const l = -X - L - 0.2; b.box(L + 0.2 + l / 2, 2.78, q, l, 0.2, 0.2, P.wood, b.fine ? 'fblrtd' : 'fbd'); b.limb([L + 0.05, lo - 0.02, q], [-X, hi + 0.02, q], 0.08, 0.08, P.wood, b.fine ? 4 : 3, false); if (b.fine) b.box(L + 0.2 + l * 0.55, 2.95, q, 0.13, 0.72, 0.13, P.wood, 'fblr')
  }
  if (b.level) b.box(L + 0.2, 2.82, zc, 0.24, 0.22, zl, P.wood, 'fblrtd')
  if (b.level) low(b, L + 0.17, FZ - 0.6, L + 0.17, zc - zl / 2 + 0.3, 0.7); if (b.level) low(b, L, zc - zl / 2 + 0.17, -X, zc - zl / 2 + 0.17, 2.0); else b.box((L - X) / 2, 0, zc - zl / 2 + 0.17, -X - L, 2.1, 0.3, dim(TUFA, 0.95), 'fb')
  if (b.level) { b.box(-2.3, 0, -4.05, 0.6, 0.5, 1.3, P.pale, 'fblr'); b.quad([-2.6, 0.45, -3.4], [-2, 0.45, -3.4], [-2, 0.45, -4.7], [-2.6, 0.45, -4.7], 0xd8b45a) } // a manger
  // two ovens at the back of the dock
  ground(b, X, 6.6, -5.55, 0.3)
  oven(b, 3.12, -1.75, 1.05, { up: 4.0, W: 2.32, top: 2.6, side: 'l' }); oven(b, 5.45, -1.75, 1.05, { up: 4.0, W: 2.32, top: 2.6, side: 'r' })
  wood(b, 4.3, 0.02, -4.75, 3.8, 1.6, 0.8, pi); peel(b, 4.2, -1.2, 4.28, 2.0, -1.73)
  // the dock: bread in baskets, weighed and counted before it goes
  const dx = (X + 6.55) / 2, dw = 6.55 - X, dy = 0.55, dz = 1.6, dd = 2.6, E = faces(dx, dz, dw, dd)
  b.box(dx, 0, dz, dw, dy, dd, P.travertine, b.level ? 't' : 'ft')
  if (b.level) for (const k of b.fine ? 'fbr' : 'fr') blocks(b, E[k], 0, dy - 0.02, [], { row: 0.55, long: 0.95, h: 0.02 })
  for (let i = 0; i < (b.level ? 2 : 0); i++) b.box(2.75, 0, dz + dd / 2 + 0.17 + 0.32 * (1 - i) * 0.5, 1.3, (dy * (i + 1)) / 3, 0.34 + 0.32 * (1 - i), P.travertine, 'flrt')
  const rack = b.fine ? [[3.7, 2.3], [4.62, 2.45], [5.55, 2.35], [5.85, 1.45]] : [[3.9, 2.35], [5.6, 2.3]]
  for (const [p, q] of rack) basket(b, p, dy, q, 0.92, 3)
  if (b.fine) scales(b, 3.95, dy, 1.25); if (b.level) { sack(b, 3.1, dy, 0.72, 1.6, 0.95); grainSack(b, 6.15, dy, 0.65, 0.95) }; if (b.fine) sack(b, 5.2, dy, 0.62, 1.35, 0.9)
  barrow(b, 4.75, 4.5)
  if (b.fine) grainSack(b, -2.35, 0, FZ + 0.45),  grainSack(b, -3.0, 0, FZ + 0.6, 0.9)
  wallLamp(b, -1.74, 2.3, FZ + 0.06); lamp(b, 0, 2.4, FZ - 0.9, 4.2, 0, 0); lamp(b, -4.15, 2.55, -0.45, 3.6, 1, 3)
  if (b.fine) { b.box(-4.15, 2.7, -0.55 + 0.1, 0.03, 1.1, 0.03, P.iron, 'fblr'); b.at(-4.15, 2.5, -0.45, () => { b.lathe([[0.05, -0.05], [0.17, 0.02], [0.13, 0.12], [0, 0.2]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.04, 0.15, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.22]], 5, C.flame))) }) }
}
// A big balance on a post, two pans: bread in one, weights in the other.
function scales(b, x, y, z) {
  b.at(x, y, z, () => {
    b.box(0, 0, 0, 0.5, 0.08, 0.5, P.wood, 'fblrt'); b.box(0, 0.08, 0, 0.11, 1.75, 0.11, P.wood, 'fblr'); b.box(0, 1.8, 0, 1.5, 0.09, 0.09, C.gold, 'fblrtd')
    for (const s of both) { for (const t of both) b.limb([s * 0.7, 1.8, 0], [s * 0.7 + t * 0.26, 1.0, 0], 0.014, 0.014, P.rope, 3, false); b.at(s * 0.7, 0.92, 0, () => b.both(() => b.lathe([[0, 0], [0.22, 0.02], [0.32, 0.1]], 8, C.bronze))) }
    stack(b, -0.7, 0.95, 0, 2, 0.24, 0.17, 'small'); b.box(0.7, 0.94, 0, 0.26, 0.24, 0.24, P.iron, 'fblrt')
  }, 0.25)
}
// A handcart with bread for the city, its shafts to the left.
function barrow(b, x, z) {
  if (!b.level) return
  b.at(x, 0, z, () => {
    b.box(0, 0.55, 0, 1.75, 0.1, 0.95, P.pale, b.fine ? 'fblrtd' : 'flrt'); if (b.fine) for (const s of both) b.box(0, 0.65, s * 0.45, 1.7, 0.26, 0.06, P.plank, 'fblrt')
    for (const s of both) { b.at(0.15, 0.48, s * 0.56, () => b.lathe(b.fine ? [[0, -0.05], [0.48, -0.05], [0.48, 0.05], [0, 0.05]] : [[0.48, -0.05], [0.48, 0.05], [0, 0.05]], b.fine ? 9 : 6, b.fine ? [P.wood, P.oak, P.wood] : [P.oak, P.wood]), 0, 1, pi / 2); if (b.fine) b.limb([-0.8, 0.6, s * 0.36], [-1.6, 0.74, s * 0.32], 0.045, 0.045, P.wood, 5) }
    if (b.fine) b.box(-0.75, 0, 0, 0.08, 0.55, 0.08, P.wood, 'fblr')
    if (!b.fine) return b.box(0, 0.7, 0, 1.4, 0.35, 0.7, CRUST, 'ft')
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) stack(b, -0.55 + i * 0.55, 0.65, -0.21 + j * 0.42, i === 1 ? 2 : 1, 0.26, 0.18, 'small')
  })
}

// ---------------------------------------------------------------- 4. a unit for joined rows, 9 wide: the mill seen through an arch
function row(b) {
  const w = 9, FZ = 4.3, B = -1.9, d = FZ - B, z = (FZ + B) / 2, H = 3.95, eave = 6.6, top = 2.75, F = faces(0, z, w, d), ax = 2.2, half = 1.6, ring = 0.34, spring = 1.9, e = half + ring
  // ground floor: shop left, arch right
  const L = part(F.f, -w / 2, ax - e), lm = (-w / 2 + ax - e) / 2, sx = -2.3
  broken(b, L, 0, H, top, [[sx - 1.5 - lm, sx + 1.5 - lm]], [], { foot: 0.74 }); dado(b, L, 0, 1.0, P.ochre, [{ u0: sx - 1.22 - lm, u1: sx + 1.22 - lm, v0: 0 }], P.wine)
  oldFace(b, part(F.f, ax + e, w / 2), 0, H, P.plaster, [], { foot: 0.74 }); dado(b, part(F.f, ax + e, w / 2), 0, 1.0, P.ochre, [], P.wine)
  shop(b, sx, FZ, 3.0, { hue: P.wine })
  if (b.level) around(b, ax, e, spring, e - 0.02, H, FZ); else b.flag(1, () => b.quad([ax - e, 3.3, FZ], [ax + e, 3.3, FZ], [ax + e, H, FZ], [ax - e, H, FZ], P.plaster))
  if (b.level) { archway(b, ax, 0, half, spring, FZ - 0.5, FZ + 0.04, { ring, n: 9, color: TUFA, inner: TUFA2 }); for (const s of both) for (let i = 0, n = b.fine ? 4 : 1; i < n; i++) b.box(ax + s * (half + ring / 2), (spring * i) / n, FZ - 0.23, ring, spring / n, 0.54, b.fine ? b.jit(i % 2 ? TUFA2 : TUFA, 0.08) : TUFA, 'flr') }
  else for (const s of both) b.quad([ax + s * (half + ring / 2) - ring / 2, 0, FZ], [ax + s * (half + ring / 2) + ring / 2, 0, FZ], [ax + s * (half + ring / 2) + ring / 2, 3.3, FZ], [ax + s * (half + ring / 2) - ring / 2, 3.3, FZ], TUFA)
  // the mill room, right through to the oven's mouth
  const rx0 = 0.1, rx1 = 4.4, rm = (rx0 + rx1) / 2, Z0 = -1.55
  if (b.level) {
    room(b, rm, FZ - 0.5, rx1 - rx0, 0.03, H - 0.15, FZ - 0.5 - Z0, { back: 0xd8a877, side: 0xc08a5c, floor: 0xe0c89e })
    for (const s of both) b.quad(...(s < 0 ? [[ax - half, 0, FZ - 0.5], [rx0, 0, FZ - 0.5], [rx0, H - 0.1, FZ - 0.5], [ax - half, H - 0.1, FZ - 0.5]] : [[rx1, 0, FZ - 0.5], [ax + half, 0, FZ - 0.5], [ax + half, H - 0.1, FZ - 0.5], [rx1, H - 0.1, FZ - 0.5]]), 0x9a6844)
  } else b.lit(1.5, () => b.quad([ax - half, 0, FZ - 0.4], [ax + half, 0, FZ - 0.4], [ax + half, 3.4, FZ - 0.4], [ax - half, 3.4, FZ - 0.4], 0x5a3322))
  if (b.level) { track(b, ax, 1.75, 1.9); mill(b, ax, 1.75, { a: 4.95 }) } else { const m = (u, v) => [ax + u, v, FZ - 0.38]; b.quad(m(-0.75, 0), m(0.75, 0), m(0.28, 1.25), m(-0.28, 1.25), LAVA); b.quad(m(-0.28, 1.25), m(0.28, 1.25), m(0.6, 1.95), m(-0.6, 1.95), LAVA) }
  if (b.level) { oven(b, ax, Z0 + 0.42, 1.55, { body: false, up: 0, W: 3.1, top: 2.7 }); b.box(ax, 2.7, Z0 + 0.21, 3.2, 0.12, 0.5, TILE, 'fltr'); if (b.fine) { dust(b, 3.3, 0.075, 3.2, 0.5); dust(b, 1.0, 0.075, 0.1, 0.5) } }
  // upstairs
  const S = faces(0, z + 0.2, w, d + 0.4), t = { f: [win(-3.5, 4.75, 0.75, 1.15, 'open', GREEN), win(-1.55, 4.75, 0.75, 1.15, 'half', GREEN, { pot: 1 }), win(1.95, 4.75, 0.75, 1.15, 'ajar', GREEN), win(3.6, 4.75, 0.75, 1.15, 'open', GREEN)], b: [win(-3, 4.8, 0.7, 1, 'open', RAW), win(0.6, 4.8, 0.7, 1, 'shut', RAW), win(3.1, 4.8, 0.7, 1, 'open', RAW)] }
  oldFace(b, S.f, H, eave, P.plaster, t.f); b.box(0, H - 0.2, FZ + 0.22, w, 0.24, 0.46, P.wood, b.level ? 'fblrtd' : 'fd')
  timbered(b, S.f, H + 0.02, eave, t.f, { bays: b.level ? 6 : 4, brace: b.fine ? true : false, far: true })
  if (b.fine) for (let i = 0; i < 6; i++) b.box(-3.95 + i * 1.58, H - 0.4, FZ + 0.2, 0.18, 0.2, 0.4, P.oak, 'flrd')
  sign(b, 0.2, 5.35, FZ + 0.42, 0.55)
  const bh = [door(0.25, 1.1, 0.1, 2.3), win(2.5, 1.9, 0.7, 0.9, 'lattice', GREEN)]
  oldFace(b, F.b, 0, eave, P.plaster, [...bh, ...t.b], { foot: 0.78 })
  for (const k of 'lr') { oldFace(b, F[k], 0, eave, P.plaster, [], { foot: 0.8, step: 3.2 }); const s = k === 'l' ? 1 : -1, X = (-s * w) / 2; b.flag(1, () => { const p = [[X, H, FZ + 0.4], [X, H, FZ], [X, eave, FZ], [X, eave, FZ + 0.4]]; s < 0 ? b.quad(...p, P.plaster) : b.quad(p[1], p[0], p[3], p[2], P.plaster) }); patch(b, F[k][0], s * 0.7, 2.3, 2.2, 1.7, 'mend'); patch(b, F[k][0], -s * 1.3, 5.2, 1.8, 1.2, 'mend'); patch(b, F[k][0], -s * 0.6, 1.2, s * 0.6, 2.9, 'crack') }
  pitched(b, 0, z + 0.2, w, d + 0.4, eave, { out: 0.4, end: 0, boards: [], vent: false, pitch: 0.9, row: 1.25 })
  patch(b, F.b[0], 0.5, 3.6, 1.4, 0.8)
  // the back yard: the dome, its chimney up past the eaves, the woodpile
  ground(b, -4.4, 4.4, -5.9, B)
  oven(b, ax, B + 0.4, 1.55, { front: false, up: 0, W: 3.1 })
  if (b.level) { shaft(b, ax, B - 0.78, 0.86, 0.6, 2.35, 7.95); b.box(ax, 7.95, B - 0.78, 1.02, 0.12, 0.76, TILE, 'fblrtd'); b.at(ax, 8.05, B - 0.78, () => b.lathe([[0.27, 0], [0.31, 0.26], [0.2, 0.48], [0.24, 0.58], [0, 0.4]], b.fine ? 8 : 5, [P.clay, P.clay, 0x6a4030, DARK])) } else b.flag(1, () => b.box(ax, 2.3, B - 0.78, 0.86, 6.1, 0.6, P.plaster, 'fblr'))
  const yw = (x0, x1, z0, z1) => { const X = (x0 + x1) / 2, Z = (z0 + z1) / 2; b.flag(1, () => b.box(X, 0, Z, x1 - x0, 2.3, z1 - z0, P.plaster, 'fblr')); b.box(X, 2.3, Z, x1 - x0, 0.1, z1 - z0, TILE, 't') }
  yw(-4.5, -4.3, -5.95, B); yw(4.3, 4.5, -5.95, B); yw(-4.3, -2.2, -5.95, -5.75); yw(-0.9, 4.3, -5.95, -5.75)
  if (b.level) { b.box(-1.55, 0.05, -5.86, 1.28, 1.9, 0.1, P.wood, 'fblrt'); if (b.fine) for (const y of [0.4, 1.5]) b.box(-1.55, y, -5.86, 1.2, 0.12, 0.16, P.iron, 'fb') }
  wood(b, -3.95, 0.02, -3.9, 2.8, 1.5, 0.6, pi / 2)
  // the street side
  grainSack(b, 0.05, 0, FZ + 0.42, 0.95); if (b.level) { sack(b, -4.05, 0, FZ + 0.5, 1.5, 0.8); } basket(b, -0.55, 0, FZ + 0.62, 0.8)
  wallLamp(b, 0.12, 2.5, FZ); lamp(b, sx, 2.4, FZ - 0.9, 4, 0, 0); lamp(b, ax, 3.1, 1.75, 3.4, 0, 0)
}

export default {
  id: 'bakery', kind: 'street', name: 'Pistrinum', sub: 'Bakery with its mills, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Pliny says Rome had no professional bakers until about 171 BC. Before that, women baked at home. Scholars already argued over the evidence in ancient times.' },
    { kind: 'known', text: 'The mills are lava: a fixed cone with an hourglass on top that turns. Grain goes in at the top, and flour falls into a trough. Many were found at Pompeii.' },
    { kind: 'known', text: 'On the tomb of the baker Eurysaces in Rome, carved about 50 to 20 BC, a donkey mill turns, dough is kneaded by machine, and loaves are baked and weighed.' },
    { kind: 'known', text: 'In AD 79 a Pompeian baker left 81 round loaves in his oven. They were found in 1862, turned to charcoal.' },
    { kind: 'known', text: 'Most big Pompeian ovens had an arched wall in front of the mouth, with a chimney above. Old jars were sometimes built into the flue.' },
    { kind: 'likely', text: 'A street bakery with its own shop, as early as this. The buildings we can copy are at Pompeii and Ostia, and are 100 to 200 years later.' },
    { kind: 'guessed', text: 'Mills and ovens in the open, so you can see them; they were usually indoors. Also the loaf signs, the painted words, the colours and the upper floors. Loaves are drawn twice life size.' },
    { kind: 'guessed', text: 'Firewood. Scholars disagree about the fuel: at two bakeries, most of the plant remains were crushed olive stones.' },
  ],
  pieces: { yard: { w: 14, d: 12, draw: yard }, corner: { w: 10, d: 12, draw: corner }, works: { w: 14, d: 12, draw: works }, row: { w: 9, d: 12, draw: row } },
}
