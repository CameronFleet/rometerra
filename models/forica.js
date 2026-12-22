// The public latrine (forica): a grand one with marble benches, a plain one with wooden seats, the jars in an alley corner, and people to sit. Sources and guesses: sources/forica.md
import { P, C, dim, rgb, pi, lamp, faces, wallLamp, fleck, bar, oldFace, dado, patch, slit, amphora, archway, pier } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const up = (c, k = 1.2) => rgb(c).map((v) => v * k)
const MARBLE = 0xf6ead0, VEIN = 0xe9dcc2, TILE = 0xc9653a, TUFA = 0xb9925f, LIME = 0xdf9f80, HOLE = 0x2a1a15, DARK = 0x3a2a24, SKIN = 0xc9814f, HAIR = 0x3a1f1c, INK = 0x33211c, LEAD = 0x8d9498
const WATER = 0x2f9aa6, SHINE = 0x8fd6d2, FOAM = 0xd6f0e6, SPONGE = 0xeec06a, WHITE = [1.06, 1.01, 0.86], CREAM = 0xf3e3c2, RED = 0xb04a36, OCHRE = 0xdca046, SEA = 0x2f8090
const TESSERA = 0xf4e8cc, BLACK = 0x55483f, SCREED = 0xbd6c4d

// ---------------------------------------------------------------- the sizes (gallery/plan/forica.js reads them)
// Walls: W wide, from z = back to z = front, t thick; `high` at the back, `side`, `low` in front. floor: height inside. seat: top of the bench.
// row: seats along the back, side: along each side; pitch between them. deep: the bench.
export const size = {
  grand: { W: 13.4, back: -5.8, front: 4.2, t: 0.4, high: 3.8, side: 2.3, low: 1.1, floor: 0.14, seat: 0.68, deep: 0.9, pitch: 1.15, row: 8, flank: 6, first: -3.4, doors: [-2.4, 2.4], gate: 1.5 },
  plain: { W: 8.6, back: -4.1, front: 2.7, t: 0.36, high: 2.95, side: 2.0, low: 1.05, floor: 0.08, seat: 0.62, deep: 0.85, pitch: 1.15, row: 5, flank: 3, first: -2.15, doors: [2.65], gate: 1.4 },
}
// Every seat: [x, z, facing, height of the seat], back row from left to right, then the left side, then the right, from the back.
export function seatsOf(name) {
  const s = size[name], X = s.W / 2 - s.t, z = s.back + s.t + 0.47, list = []
  const x0 = name === 'plain' ? -2.35 : (-(s.row - 1) * s.pitch) / 2
  for (const i of range(s.row)) list.push([x0 + i * s.pitch, z, 0, s.seat])
  for (const k of name === 'plain' ? [-1] : both) for (const i of range(s.flank)) list.push([k * (X - 0.47), s.first + i * s.pitch, (-k * pi) / 2, s.seat])
  return list.map((q) => q.map((v) => +v.toFixed(3)))
}

// ---------------------------------------------------------------- small helpers
// A flat shape turned so that it looks towards n, whatever the order of its corners.
function flat(b, p, n, c, ...k) {
  const [a, d, e] = p, u = d.map((v, i) => v - a[i]), w = e.map((v, i) => v - a[i])
  const s = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2]
  const q = s < 0 ? [...p].reverse() : p, l = s < 0 ? [...k].reverse() : k
  q.length === 3 ? b.tri(...q, c, ...l) : b.quad(...q, c, ...l)
}
const UP = [0, 1, 0]
const floorAt = (b, x0, x1, z0, z1, y, c) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
const plate = (b, map, a, c, v0, v1, color, h = 0, lo = 1) => b.quad(map(a, v0, h), map(c, v0, h), map(c, v1, h), map(a, v1, h), color, lo, lo, 1, 1)
// A flat painted shape on a wall map, turned to face out whatever the order of its corners.
const paint = (b, map, u, v, list, c, h = 0.02) => { const area = list.reduce((t, p, i) => { const q = list[(i + 1) % list.length]; return t + p[0] * q[1] - q[0] * p[1] }, 0), pts = area < 0 ? [...list].reverse() : list; for (let i = 1; i < pts.length - 1; i++) b.tri(...[pts[0], pts[i], pts[i + 1]].map((p) => map(u + p[0], v + p[1], h)), c) }
const ring = (n, r, s = 1, a = 0) => range(n).map((i) => [Math.cos(a + (i * tau) / n) * r, Math.sin(a + (i * tau) / n) * r * s])
// A piece of wall [x0, x1, z0, z1] up to H: plaster in the house's tint on the sides named, a painted foot, a coping of tiles on top.
function wall(b, [x0, x1, z0, z1], H, sides, holes = {}, { cope = 'x', foot = LIME, from = 0, line = MARBLE, over = 0.07 } = {}) {
  const F = faces((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0)
  for (const k of sides) { oldFace(b, F[k], from, H, P.plaster, holes[k] || [], { foot: from ? 1 : 0.8, step: 3 }); if (b.level && !from && foot && F[k][1] > 0.5) dado(b, F[k], 0, 0.8, foot, holes[k] || [], line); else if (!from && foot && k === 'f' && F[k][1] > 0.5) plate(b, F[k][0], -F[k][1] / 2, F[k][1] / 2, 0, 0.8, foot, 0.04, 0.85) }
  if (!cope) return F
  const l = cope === 'x' ? x1 - x0 : z1 - z0, n = b.fine ? Math.max(1, Math.round(l / 1.05)) : 1, d = (cope === 'x' ? z1 - z0 : x1 - x0) + 2 * over
  for (const i of range(n)) { const u = -l / 2 + (l * (i + 0.5)) / n, c = b.fine ? b.jit(TILE, 0.09) : TILE, L = l / n - (b.fine ? 0.025 : 0), s = b.fine ? 'fblrtd' : b.level ? 'fblrt' : 't'
    if (cope === 'x') b.box((x0 + x1) / 2 + u, H, (z0 + z1) / 2, L, 0.11, d, c, s); else b.box((x0 + x1) / 2, H, (z0 + z1) / 2 + u, d, 0.11, L, c, s) }
  return F
}
// The painted inside of a wall from a to c: a foot, a line, and panels between thin upright stripes above it.
function inside(b, map, a, c, y0, y1, { foot = RED, main = CREAM, sh = 1.5, panel = OCHRE, n = 4, band = SEA } = {}) {
  const f = y0 + sh, m = b.level ? 1 : 0
  if (f < y1) { plate(b, map, a, c, y0, f, foot, 0, 0.8); plate(b, map, a, c, f, y1, main) } else plate(b, map, a, c, y0, y1, foot, 0, 0.8)
  if (!m || f >= y1) return
  plate(b, map, a, c, f, f + 0.09, C.gold, 0.012); if (band) plate(b, map, a, c, y1 - 0.26, y1 - 0.1, band, 0.012)
  if (!b.fine) return
  const w = (c - a) / n
  for (const i of range(n)) { // framed panels in the foot
    const p = a + w * i + 0.16, q = p + w - 0.32, t = 0.045
    for (const [u, r, v, s] of [[p, q, y0 + 0.62, y0 + 0.62 + t], [p, q, f - 0.16 - t, f - 0.16], [p, p + t, y0 + 0.62 + t, f - 0.16 - t], [q - t, q, y0 + 0.62 + t, f - 0.16 - t]]) plate(b, map, u, r, v, s, panel, 0.012)
  }
}

// ---------------------------------------------------------------- the bench
// Along local x from -L/2 to L/2, its back on z = 0, looking to +z. seats: where the keyholes are. wood: planks on masonry struts over an open trench.
function bench(b, x, y, z, ry, L, h, D, seats, { wood = false, ends = '' } = {}) {
  const top = wood ? 0xb98250 : MARBLE, face = wood ? 0x9a6238 : VEIN, r = 0.175, s = 0.062, cz = 0.47, thick = wood ? 0.09 : 0.13, m = 0.46 // m: how far a seat's own slab reaches to each side
  b.at(x, y, z, () => {
    if (!b.level) {
      b.box(0, 0, D / 2, L, h, D, top, 'ft' + ends)
      for (const u of seats) flat(b, [[u - 0.19, h + 0.02, 0.28], [u + 0.19, h + 0.02, 0.28], [u + 0.15, h + 0.02, D - 0.05], [u - 0.15, h + 0.02, D - 0.05]], UP, HOLE)
      return
    }
    const edges = [-L / 2, ...seats.flatMap((u) => [u - m, u + m]), L / 2]
    if (!b.fine) {
      b.box(0, 0, D / 2, L, h, D, top, 'ft' + ends)
      if (wood) b.quad([-L / 2, 0, D + 0.012], [L / 2, 0, D + 0.012], [L / 2, h - thick, D + 0.012], [-L / 2, h - thick, D + 0.012], DARK)
      for (const u of seats) {
        const k = ring(6, r * 1.1, 1, 0).map(([p, q]) => [u + p, h + 0.015, cz + q])
        b.lit(0, () => { flat(b, [k[0], k[1], k[2], k[3]], UP, HOLE); flat(b, [k[3], k[4], k[5], k[0]], UP, HOLE); flat(b, [[u - s, h + 0.015, cz + 0.15], [u + s, h + 0.015, cz + 0.15], [u + s, h + 0.015, D + 0.015], [u - s, h + 0.015, D + 0.015]], UP, HOLE) })
        flat(b, [[u - s, h * 0.42, D + 0.015], [u + s, h * 0.42, D + 0.015], [u + s, h + 0.015, D + 0.015], [u - s, h + 0.015, D + 0.015]], [0, 0, 1], HOLE)
      }
      return
    }
    // plain slabs between the seats, and each seat cut round its keyhole
    for (const i of range(seats.length + 1)) { const p = edges[2 * i], q = edges[2 * i + 1]; if (q - p < 0.02) continue; const c = b.jit(top, 0.04); floorAt(b, p, q, 0, D, h, c); b.quad([p, h - thick, D], [q, h - thick, D], [q, h, D], [p, h, D], dim(c, 0.93)) }
    const lip = Math.sqrt(r * r - s * s), corner = Math.atan2(-cz, m), a0 = Math.atan2(lip, s)
    const turns = [a0, 0.35, 0, corner / 2, corner, (corner - pi / 2) / 2, -pi / 2] // from the slot round to the back, on the right; the left is its mirror
    const edge = (a) => { const x = Math.cos(a), w = Math.sin(a), t = Math.min(x > 1e-6 ? m / x : 1e9, w > 1e-6 ? (D - cz) / w : w < -1e-6 ? cz / -w : 1e9); return [x * t, cz + w * t] }
    for (const u of seats) {
      const c = b.jit(top, 0.04), bore = dim(top, 0.5)
      for (const k of both) {
        const V = (p, y1) => [u + k * p[0], y1, p[1]], on = turns.map((a) => [Math.cos(a) * r, cz + Math.sin(a) * r]), out = turns.map((a, i) => (i > 1 ? edge(a) : [m, cz + Math.sin(a) * r]))
        flat(b, [V([s, D], h), V([m, D], h), V([m, cz + lip], h), V([s, cz + lip], h)], UP, c)
        for (const i of range(turns.length - 1)) { flat(b, [V(on[i], h), V(out[i], h), V(out[i + 1], h), V(on[i + 1], h)], UP, c); flat(b, [V(on[i], h), V(on[i + 1], h), V(on[i + 1], h - 0.16), V(on[i], h - 0.16)], [-k * Math.cos(turns[i]), 0, -Math.sin(turns[i])], bore, 1, 1, 0.5, 0.5) }
        flat(b, [V([s, D], h), V([s, cz + lip], h), V([s, cz + lip], h - 0.16), V([s, D], h - 0.16)], [-k, 0, 0], bore)
        flat(b, [V([s, D], h - thick), V([m, D], h - thick), V([m, D], h), V([s, D], h)], [0, 0, 1], dim(c, 0.93))
      }
      floorAt(b, u - 0.22, u + 0.22, cz - 0.22, D - 0.17, h - 0.17, HOLE)
    }
    if (wood) { // struts of rubble, the dark trench between them
      const n = seats.length, S = [-L / 2 + 0.1, ...range(n - 1).map((i) => (seats[i] + seats[i + 1]) / 2), L / 2 - 0.1]
      for (const u of S) b.box(u, 0, D / 2 + 0.02, 0.2, h - thick, D - 0.1, b.jit(TUFA, 0.08), 'flr')
      b.quad([-L / 2, 0, 0.12], [L / 2, 0, 0.12], [L / 2, h - thick, 0.12], [-L / 2, h - thick, 0.12], DARK); floorAt(b, -L / 2, L / 2, 0.12, D - 0.03, 0.012, HOLE)
      b.quad([-L / 2, h - thick, 0], [L / 2, h - thick, 0], [L / 2, h - thick, D], [-L / 2, h - thick, D], dim(face, 0.6))
    } else { // front slabs of marble, with the slot running on down them
      const f = h - thick, low = h * 0.42, all = [-L / 2, ...range(seats.length - 1).map((i) => (seats[i] + seats[i + 1]) / 2), L / 2], Z = D - 0.05
      for (const [i, u] of seats.entries()) {
        const c = b.jit(face, 0.05), a = all[i] + 0.012, e = all[i + 1] - 0.012, q = (p, w, v0, v1) => b.quad([p, v0, Z], [w, v0, Z], [w, v1, Z], [p, v1, Z], c, v0 ? 1 : 0.8, v0 ? 1 : 0.8, 1, 1)
        q(a, e, 0, low); q(a, u - s, low, f); q(u + s, e, low, f)
        for (const k of both) flat(b, [[u + k * s, low, Z], [u + k * s, f, Z], [u + k * s, f, Z - 0.1], [u + k * s, low, Z - 0.1]], [-k, 0, 0], dim(c, 0.6))
        b.quad([u - s, low, Z - 0.09], [u + s, low, Z - 0.09], [u + s, h - 0.16, Z - 0.09], [u - s, h - 0.16, Z - 0.09], HOLE); flat(b, [[u - s, low, Z], [u + s, low, Z], [u + s, low, Z - 0.1], [u - s, low, Z - 0.1]], UP, dim(c, 0.8))
      }
      b.quad([-L / 2, 0, Z - 0.015], [L / 2, 0, Z - 0.015], [L / 2, low, Z - 0.015], [-L / 2, low, Z - 0.015], dim(face, 0.55)) // the joints
      b.quad([-L / 2, f, Z], [L / 2, f, Z], [L / 2, f, D], [-L / 2, f, D], dim(face, 0.6))
    }
    for (const k of both) if (ends.includes(k < 0 ? 'l' : 'r')) b.box(k * (L / 2 + 0.05), 0, D / 2, 0.1, h + 0.02, D + 0.02, face, 'fblrt')
  }, ry)
}

// ---------------------------------------------------------------- water, buckets, sponges
// A stick with a sponge on its end, from a to c (the sponge at c).
function sponge(b, a, c, k = 1) {
  if (!b.level) return
  b.limb(a, c, 0.03 * k, 0.03 * k, b.fine ? b.jit(P.pale, 0.08) : P.pale, b.fine ? 5 : 3, false)
  if (!b.fine) return b.box(c[0], c[1] - 0.09 * k, c[2], 0.2 * k, 0.22 * k, 0.2 * k, SPONGE, 'fblrt')
  b.blob(c[0], c[1] + 0.02, c[2], 0.12 * k, 0.15 * k, 0.12 * k, b.jit(SPONGE, 0.06), 6)
  for (const i of range(4)) { const t = (i * tau) / 4 + 0.5; b.box(c[0] + Math.sin(t) * 0.112 * k, c[1] + (i % 2 ? 0.03 : -0.05) * k, c[2] + Math.cos(t) * 0.112 * k, 0.05, 0.05, 0.02, 0x9a6a2a, 'f', t) }
}
// A bucket of water with sticks standing in it, some with the sponge up to dry.
function pail(b, x, y, z, { s = 1.25, sticks = 4, turn = 0 } = {}) {
  b.at(x, y, z, () => {
    if (!b.level) { b.box(0, 0, 0, 0.44, 0.44, 0.44, P.pale, 'ft'); return b.box(0, 0.44, 0, 0.3, 0.7, 0.05, SPONGE, 'f') }
    b.lathe(b.fine ? [[0.17, 0, 0.8], [0.21, 0.2], [0.225, 0.2], [0.225, 0.26], [0.24, 0.4], [0.2, 0.4], [0.2, 0.33], [0, 0.33]] : [[0.18, 0], [0.24, 0.4], [0, 0.34]], b.fine ? 9 : 5, b.fine ? [P.pale, P.iron, P.iron, P.pale, P.wood, P.wood, WATER] : [P.pale, WATER])
    for (const i of range(b.fine ? sticks : Math.min(3, sticks))) {
      const a = turn + (i * tau) / sticks + 0.3, u = Math.sin(a), v = Math.cos(a), dry = i % 4 !== 3
      if (dry) sponge(b, [-u * 0.08, 0.3, -v * 0.08], [u * 0.27, 0.98 + 0.12 * fleck(i, x), v * 0.27], 0.95)
      else b.limb([-u * 0.08, 0.3, -v * 0.08], [u * 0.25, 1.05, v * 0.25], 0.028, 0.028, P.pale, 4)
    }
  }, 0, s)
}
// The gutter in the floor along a path of rectangles, its water at y. Each: [x0, x1, z0, z1, open sides as in box()].
function gutter(b, y, runs, kerb = MARBLE) {
  for (const [i, [x0, x1, z0, z1]] of runs.entries()) {
    b.lit(0.3, () => floorAt(b, x0, x1, z0, z1, b.level ? y - 0.05 : y + 0.015, WATER))
    if (!b.level) continue
    const long = x1 - x0 > z1 - z0
    if (b.fine) b.lit(0.4, () => { for (const j of range(Math.round((long ? x1 - x0 : z1 - z0) / 1.3))) { const t = (j + 0.2 + 0.5 * fleck(j, i)) * 1.3, w = 0.18 + 0.2 * fleck(i, j); long ? floorAt(b, x0 + t - w, x0 + t + w, (z0 + z1) / 2 - 0.03, (z0 + z1) / 2 + 0.02, y - 0.04, SHINE) : floorAt(b, (x0 + x1) / 2 - 0.03, (x0 + x1) / 2 + 0.02, z0 + t - w, Math.min(z1, z0 + t + w), y - 0.04, SHINE) } })
    for (const k of both) { if (long) flat(b, [[x0, y - 0.05, k > 0 ? z1 : z0], [x1, y - 0.05, k > 0 ? z1 : z0], [x1, y, k > 0 ? z1 : z0], [x0, y, k > 0 ? z1 : z0]], [0, 0, -k], dim(kerb, 0.6)); else flat(b, [[k > 0 ? x1 : x0, y - 0.05, z0], [k > 0 ? x1 : x0, y - 0.05, z1], [k > 0 ? x1 : x0, y, z1], [k > 0 ? x1 : x0, y, z0]], [-k, 0, 0], dim(kerb, 0.6)) }
  }
}
// A round marble basin on a foot.
function basin(b, x, y, z, r, h) {
  b.at(x, y, z, () => {
    if (!b.level) { b.box(0, 0, 0, r * 1.7, h, r * 1.7, MARBLE, 'ft'); return b.lit(0.35, () => floorAt(b, -r * 0.65, r * 0.65, -r * 0.65, r * 0.65, h + 0.02, WATER)) }
    const n = b.fine ? 14 : 7
    b.lathe(b.fine ? [[0.3, 0], [0.3, 0.1], [0.19, 0.18, 0.8], [0.15, h * 0.5], [0.22, h - 0.32, 0.8]] : [[0.27, 0], [0.18, h - 0.3]], b.fine ? 8 : 5, MARBLE)
    b.lathe(b.fine ? [[0.2, h - 0.34, 0.6], [r * 0.7, h - 0.24, 0.75], [r * 0.95, h - 0.06], [r + 0.04, h - 0.05], [r + 0.04, h], [r - 0.09, h], [r - 0.14, h - 0.08, 0.8]] : [[0.2, h - 0.34, 0.7], [r, h - 0.05], [r, h], [r - 0.12, h]], n, MARBLE)
    b.lit(0.4, () => { b.at(0, h - 0.07, 0, () => b.lathe([[r - 0.12, 0], [0, 0]], n, WATER)); if (b.fine) for (const [u, v, w] of [[-0.15, 0.12, 0.13], [0.16, 0.02, 0.1], [0.02, 0.28, 0.09]]) floorAt(b, u - w, u + w, v - 0.02, v + 0.02, h - 0.055, SHINE) })
  })
}
// Water falling from a bronze spout at (x, y0, z), looking to -z, into a basin at y1.
function jet(b, x, y0, z, y1, reach) {
  if (!b.level) return
  if (b.fine) b.limb([x, y0, z + 0.02], [x, y0 - 0.02, z - 0.24], 0.055, 0.045, C.bronze, 6)
  b.lit(0.5, () => b.both(() => { const f = (w, t) => [x + w, y0 - 0.03 + (y1 - y0 + 0.03) * t * t, z - 0.2 - (reach - 0.2) * t]; b.quad(f(-0.07, 1), f(0.07, 1), f(0.055, 0.5), f(-0.055, 0.5), FOAM); b.quad(f(-0.055, 0.5), f(0.055, 0.5), f(0.04, 0), f(-0.04, 0), FOAM) }))
}

// ---------------------------------------------------------------- paintings
// A sage on his stool, 1 m tall, on a wall map: white beard, cloak, one hand on his belly or one finger up.
function sage(b, map, u, v, k, cloak, finger) {
  if (!b.fine) { paint(b, map, u, v, [[-0.3, 0], [0.32, 0], [0.24, 0.68], [-0.2, 0.68]], cloak); return paint(b, map, u, v, [[-0.12, 0.68], [0.14, 0.68], [0.14, 0.96], [-0.12, 0.96]], SKIN) }
  const p = (pts, c, h) => paint(b, map, u, v, k < 0 ? pts.map(([x, y]) => [-x, y]).reverse() : pts, c, h)
  p([[-0.34, 0], [0.12, 0], [0.12, 0.3], [-0.34, 0.3]], P.wood, 0.018) // the stool
  p([[0.1, 0.02], [0.34, 0.02], [0.4, 0.4], [0.14, 0.44], [-0.02, 0.3]], dim(cloak, 0.85), 0.022) // legs under the cloak
  p([[0.2, -0.04], [0.44, -0.04], [0.42, 0.03], [0.2, 0.03]], P.oak, 0.024)
  p([[-0.3, 0.26], [0.14, 0.22], [0.32, 0.42], [0.2, 0.7], [-0.08, 0.74], [-0.26, 0.6]], cloak, 0.026)
  p([[-0.08, 0.34], [0.02, 0.32], [0.2, 0.68], [0.08, 0.72]], up(cloak, 1.35), 0.03) // a fold
  p(ring(8, 0.13, 1.1).map(([x, y]) => [x + 0.07, y + 0.86]), SKIN, 0.03)
  p([[0.0, 0.72], [0.12, 0.64], [0.21, 0.74], [0.2, 0.86], [0.08, 0.83]], 0xe8e0d0, 0.034) // beard
  p([[-0.07, 0.84], [0.0, 0.9], [0.17, 0.96], [0.06, 1.02], [-0.06, 0.98]], 0xe8e0d0, 0.034)
  if (finger) { p([[0.16, 0.56], [0.2, 0.5], [0.42, 0.66], [0.36, 0.71]], SKIN, 0.036); p([[0.36, 0.68], [0.42, 0.66], [0.41, 0.86], [0.37, 0.86]], SKIN, 0.036) }
  else { p([[0.12, 0.6], [0.2, 0.62], [0.3, 0.46], [0.22, 0.4]], SKIN, 0.036); p([[0.22, 0.4], [0.3, 0.46], [0.14, 0.42], [0.08, 0.36], [0.12, 0.32]], SKIN, 0.038) }
}
// Fortuna with her rudder and horn of plenty, 1 m tall, painted on a wall map.
function luck(b, map, u, v, s = 1) {
  const p = (pts, c, h) => paint(b, map, u, v, pts.map(([x, y]) => [x * s, y * s]), c, h)
  if (!b.fine) { p([[-0.2, 0], [0.2, 0], [0.12, 0.72], [-0.12, 0.72]], CREAM); return p([[-0.09, 0.72], [0.09, 0.72], [0.09, 0.95], [-0.09, 0.95]], SKIN) }
  p([[-0.42, -0.02], [-0.34, -0.02], [-0.16, 0.62], [-0.2, 0.64]], P.wood, 0.02); p([[-0.52, -0.02], [-0.32, -0.02], [-0.3, 0.2], [-0.42, 0.24]], C.gold, 0.022) // the rudder
  p([[-0.2, 0], [0.22, 0], [0.13, 0.46], [-0.11, 0.46]], 0xf6ecd2, 0.026); p([[-0.11, 0.46], [0.13, 0.46], [0.15, 0.7], [-0.13, 0.7]], 0xf6ecd2, 0.026)
  p([[-0.17, 0.0], [-0.05, 0.0], [0.13, 0.66], [0.05, 0.7]], 0x7a2a5a, 0.034)
  p([[0.12, 0.34], [0.2, 0.32], [0.38, 0.72], [0.2, 0.76]], C.gold, 0.032); for (const [x, y, c] of [[0.22, 0.78, 0x6f8a3c], [0.3, 0.82, 0xc4302b], [0.37, 0.76, 0x7a2a5a]]) p(ring(5, 0.065).map((q) => [q[0] + x, q[1] + y]), c, 0.034) // the horn
  p([[-0.13, 0.66], [-0.1, 0.56], [-0.2, 0.5], [-0.22, 0.56]], SKIN, 0.032); p(ring(8, 0.1, 1.15).map((q) => [q[0], q[1] + 0.82]), SKIN, 0.03); p([[-0.12, 0.84], [-0.06, 0.88], [0.06, 0.88], [0.12, 0.84], [0.1, 0.96], [0, 1.02], [-0.1, 0.96]], HAIR, 0.034)
}

// ---------------------------------------------------------------- 1. the grand one, 14 x 12: twenty marble seats round a mosaic floor
// A doorway standing free of the low front: two piers and a beam, its leaves folded back.
function gate(b, x, F, t, w, y0, color = MARBLE) {
  const h = 2.44, p = 0.4, Z = F - t / 2
  if (!b.level) { for (const k of both) b.box(x + k * (w / 2 + p / 2), 0, Z, p, h, t + 0.06, color, 'fr'); return b.box(x, h, Z, w + 2 * p + 0.2, 0.38, t + 0.16, color, 'ft') }
  for (const k of both) { b.box(x + k * (w / 2 + p / 2), 0, Z, p, h, t + 0.06, dim(color, 0.95), 'fblr'); if (b.fine) { b.box(x + k * (w / 2 + p / 2), 0, Z, p + 0.12, 0.2, t + 0.18, color, 'fblrt'); b.box(x + k * (w / 2 + p / 2), h - 0.16, Z, p + 0.12, 0.16, t + 0.18, color, 'fblrd') } }
  b.box(x, h, Z, w + 2 * p + 0.1, 0.27, t + 0.12, color, b.fine ? 'fblrd' : 'fblrd'); b.box(x, h + 0.27, Z, w + 2 * p + 0.36, 0.13, t + 0.38, color, b.fine ? 'fblrtd' : 'fblrt')
  if (b.fine) b.box(x, h + 0.07, F + 0.065, w * 0.7, 0.12, 0.02, C.gold, 'f')
  b.box(x, 0, F + 0.02, w, y0, 0.7, P.travertine, 'ft'); if (b.fine) for (const k of both) b.quad([x + k * w / 2, 0, F + 0.37], [x + k * w / 2, 0, F], [x + k * w / 2, y0, F], [x + k * w / 2, y0, F + 0.37], P.travertine)
  floorAt(b, x - w / 2, x + w / 2, F - t - 0.01, F - 0.33, y0, P.travertine)
  for (const k of both) { // the leaves turn on pivots and stand open into the room
    const X = x + k * (w / 2 - 0.04)
    b.box(X, y0 + 0.02, F - t - 0.36, 0.07, 2.2, 0.7, 0x8a4c2c, b.fine ? 'fblrt' : 'flr'); if (b.fine) for (const y of [0.3, 1.1, 1.9]) b.box(X, y0 + y, F - t - 0.36, 0.1, 0.1, 0.66, C.bronze, 'lrtd')
  }
}
function mosaic(b, x0, x1, z0, z1, y) {
  floorAt(b, x0, x1, z0, z1, y, TESSERA)
  const frame = (i, t, c, h) => { const a = x0 + i, e = x1 - i, d = z0 + i, f = z1 - i; floorAt(b, a, e, d, d + t, h, c); floorAt(b, a, e, f - t, f, h, c); floorAt(b, a, a + t, d + t, f - t, h, c); floorAt(b, e - t, e, d + t, f - t, h, c) }
  if (!b.level) return frame(0.3, 0.3, BLACK, y + 0.03)
  frame(0.3, 0.2, BLACK, y + 0.012); if (!b.fine) return
  frame(0.62, 0.06, BLACK, y + 0.012)
  // black and white: a net of eight-pointed flowers, small squares between
  const a = x0 + 1.2, e = x1 - 1.2, d = z0 + 1.2, f = z1 - 1.2, nx = Math.round((e - a) / 1.12), nz = Math.round((f - d) / 1.12), sx = (e - a) / nx, sz = (f - d) / nz
  const star = (x, z, r, c) => { const g = (u, v) => [x + u * r, y + 0.012, z + v * r]; for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) flat(b, [g(0, 0), g(u * 0.5 - v * 0.26, v * 0.5 + u * 0.26), g(u, v), g(u * 0.5 + v * 0.26, v * 0.5 - u * 0.26)], UP, c) }
  for (const i of range(nx + 1)) for (const j of range(nz + 1)) {
    const x = a + sx * i, z = d + sz * j
    if ((i + j) % 2) flat(b, [[x - 0.13, y + 0.012, z], [x, y + 0.012, z + 0.13], [x + 0.13, y + 0.012, z], [x, y + 0.012, z - 0.13]], UP, SEA)
    else star(x, z, 0.46, (i + j) % 4 ? BLACK : RED)
  }
}
function grand(b) {
  const s = size.grand, X = s.W / 2, x = X - s.t, B = s.back, ib = B + s.t, F = s.front, jf = F - s.t, y = s.floor, D = s.deep, H = s.high, seats = seatsOf('grand')
  // the walls: high behind, lower at the sides, a parapet to the street
  const G = wall(b, [-X, X, B, ib], H, 'blr', { b: [slit(-5.2, 2.75, 0.5, 0.7), slit(5.2, 2.75, 0.5, 0.7)] })
  inside(b, (u, v, h) => [u, v, ib + h], -x, x, y, H, { n: 9 })
  for (const k of both) {
    wall(b, k < 0 ? [-X, -x, ib, F] : [x, X, ib, F], s.side, k < 0 ? 'lf' : 'rf', {}, { cope: 'z' })
    inside(b, k < 0 ? (u, v, h) => [-x + h, v, -u] : (u, v, h) => [x - h, v, u], k < 0 ? -jf : ib, k < 0 ? -ib : jf, y, s.side, { n: 7 })
    if (b.level) b.quad(...(k < 0 ? [[-X, 0, F], [-x, 0, F]] : [[x, 0, F], [X, 0, F]]), ...(k < 0 ? [[-x, 0.8, F], [-X, 0.8, F]] : [[X, 0.8, F], [x, 0.8, F]]).map((p) => [p[0], p[1], F + 0.04]), LIME)
    if (b.fine) plate(b, k < 0 ? (u, v, h) => [-x + h, v, -u] : (u, v, h) => [x - h, v, u], k < 0 ? -jf : ib + 0.001, k < 0 ? -ib : jf, s.side - 0.04, s.side, dim(CREAM, 0.7), 0.014)
    const g = s.gate / 2 + 0.4
    wall(b, k < 0 ? [-x, s.doors[0] - g, jf, F] : [s.doors[1] + g, x, jf, F], s.low, 'fb', {})
  }
  const c = s.doors[1] - s.gate / 2 - 0.4
  wall(b, [-c, c, jf, F], s.low, 'fb')
  for (const d of s.doors) gate(b, d, F, s.t, s.gate, y)
  // the wall rises to a little gable over Fortuna
  { const w = 1.5, h0 = H + 0.11, h1 = H + 0.75, N = b.level ? 1 : 0
    for (const [z, k] of [[ib, 1], [B, -1]]) b.flag(1, () => flat(b, [[-w, h0 - 0.02, z], [w, h0 - 0.02, z], [0, h1, z]], [0, 0, k], P.plaster))
    for (const k of both) for (const i of range(b.fine ? 2 : 1)) { const n = b.fine ? 2 : 1, a = i / n, e = (i + 1) / n - (b.fine ? 0.015 : 0), q = (t, o, z) => [k * (w + 0.12) * (1 - t), h0 - 0.04 + (h1 - h0 + 0.06) * t + o, z], z0 = B - 0.08, z1 = ib + 0.08, col = b.fine ? b.jit(TILE, 0.08) : TILE
      flat(b, [q(a, 0.12, z0), q(e, 0.12, z0), q(e, 0.12, z1), q(a, 0.12, z1)], UP, col); if (N) for (const [z, d] of [[z1, 1], [z0, -1]]) flat(b, [q(a, 0, z), q(e, 0, z), q(e, 0.12, z), q(a, 0.12, z)], [0, 0, d], dim(col, 0.9)) } }
  if (b.fine) b.limb([0, H + 0.93, B - 0.1], [0, H + 0.93, ib + 0.1], 0.1, 0.1, 0xf08a52, 6)
  if (b.level) { const q = G.b[0]; for (const k of both) pier(b, q, k < 0 ? -X : X - 0.75, k < 0 ? -X + 0.75 : X, 0, H, TUFA, 0.1); for (const k of both) pier(b, k < 0 ? (u, v, h) => [-X - h, v, B + u] : (u, v, h) => [X + h, v, B + 0.75 - u], 0, 0.75, 0, s.side, TUFA, 0.1) }
  // Fortuna in a small shrine on the wall, between two pairs of seats
  const m = (u, v, h) => [u, v, ib + h]
  if (b.level) {
    const q = 2.36
    b.box(0, q, ib + 0.15, 1.5, 0.11, 0.3, MARBLE, 'flrtd'); plate(b, m, -0.6, 0.6, q + 0.11, q + 1.24, 0x3f8fa0, 0.02); luck(b, (u, v, h) => m(u, v, h + 0.02), 0.03, q + 0.13, 1.02)
    for (const k of both) b.box(k * 0.64, q + 0.11, ib + 0.12, 0.12, 1.14, 0.16, MARBLE, b.fine ? 'flr' : 'f')
    b.box(0, q + 1.25, ib + 0.14, 1.6, 0.1, 0.28, MARBLE, 'flrtd'); if (b.fine) {  b.at(0.42, q + 0.11, ib + 0.2, () => { b.lathe([[0.05, 0], [0.07, 0.05], [0, 0.07]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.05, 0.05, () => b.lathe([[0.02, 0], [0.03, 0.05], [0, 0.13]], 4, C.flame))) }) }
    // the two sages, with their advice on a pale strip below (words in the plan)
    for (const [k, col, fin] of [[-1, 0x8a5a3a, false], [1, 0x4f7a5a, true]]) { const u = k * 3.15; if (b.fine) plate(b, m, u - 0.62, u + 0.62, 2.72, 3.5, 0xe9c98a, 0.013); sage(b, (p, v, h) => m(u + (p - u) * 0.8, 2.69 + v * 0.8, h), u, 0, -k, col, fin); plate(b, m, u - 1.45, u + 1.45, 2.1, 2.62, 0xf8eccd, 0.03) }
    for (const k of both) { b.lit(0.25, () => plate(b, m, k * 5.2 - 0.25, k * 5.2 + 0.25, 2.75, 3.45, 0xa8dcea, 0.02)); if (b.fine) { bar(b, m, k * 5.2 - 0.32, 2.71, k * 5.2 + 0.32, 2.71, 0.08, 0.1, MARBLE); bar(b, m, k * 5.2, 2.75, k * 5.2, 3.45, 0.05, 0.05, P.iron, 0.02) } }
  } else for (const k of both) plate(b, m, k * 3.15 - 1.45, k * 3.15 + 1.45, 2.1, 3.4, 0xf0d39a, 0.02)
  // floor, gutter, benches
  const f0 = ib + D + 0.32, f1 = f0 + 0.3, g0 = x - D - 0.32, g1 = g0 - 0.3, end = s.first + (s.flank - 1) * s.pitch + 0.62
  mosaic(b, -g1, g1, f1, jf, y)
  if (b.level) { floorAt(b, -g0, g0, ib + D - 0.06, f0, y, MARBLE); for (const k of both) { const [p, q] = k < 0 ? [-x + D - 0.06, -g0] : [g0, x - D + 0.06]; floorAt(b, p, q, ib + D - 0.06, end, y, MARBLE); floorAt(b, k < 0 ? -x : g1, k < 0 ? -g1 : x, end, jf, y, TESSERA) } }
  else { floorAt(b, -g0, g0, ib + D, f0, y, MARBLE); for (const k of both) floorAt(b, k < 0 ? -x : g0, k < 0 ? -g0 : x, ib + D, jf, y, MARBLE) }
  gutter(b, y, [[-g0, g0, f0, f1], [-g0, -g1, f1, end], [g1, g0, f1, end]])
  if (b.level) for (const k of both) flat(b, [[k * g0, y - 0.05, end], [k * g1, y - 0.05, end], [k * g1, y, end], [k * g0, y, end]], [0, 0, -1], HOLE)
  bench(b, 0, y, ib, 0, 2 * x, s.seat - y, D, seats.slice(0, s.row).map((q) => q[0]))
  const z0 = ib + D, zm = (z0 + end) / 2, len = end - z0
  bench(b, -x, y, zm, pi / 2, len, s.seat - y, D, seats.slice(s.row, s.row + s.flank).map((q) => zm - q[1]).reverse(), { ends: b.fine ? 'l' : 'l' })
  bench(b, x, y, zm, -pi / 2, len, s.seat - y, D, seats.slice(s.row + s.flank).map((q) => q[1] - zm), { ends: 'r' })
  // the basin between the doors, with its spout on a short pier
  if (b.level) { b.box(0, 0, F - s.t / 2, 0.8, 1.72, s.t + 0.2, MARBLE, b.fine ? 'fblr' : 'fbt'); b.box(0, 1.72, F - s.t / 2, 0.98, 0.12, s.t + 0.34, MARBLE, b.fine ? 'fblrtd' : 't'); } else b.box(0, 0, F - s.t / 2, 0.8, 1.84, s.t + 0.1, MARBLE, 'ft')
  basin(b, 0, y, jf - 0.72, 0.62, 0.92); jet(b, 0, 1.5, jf - 0.08, y + 0.86, 0.6)
  // sponge sticks at the ends of the benches; a jar of water; a scroll somebody forgot
  pail(b, -x + 0.45, y, 3.33); pail(b, x - 0.45, y, 3.33, { turn: 1 }); if (b.level) pail(b, 1.08, y, 3.3, { s: 1.05, turn: 0.5 })
  if (b.fine) b.at(-5.35, s.seat + 0.07, ib + 0.42, () => { b.limb([-0.22, 0, 0], [0.22, 0, 0.06], 0.07, 0.07, 0xf0dcae, 7); b.limb([-0.3, 0, -0.01], [0.3, 0, 0.07], 0.025, 0.025, P.wood, 5) })
  amphora(b, -x + 1.15, y, 3.5, 0.72, P.clayPale)
  // the back of the house: where the drain comes out
  if (b.level) { b.at(0, 0, B + 0.14, () => { archway(b, 0, 0, 0.42, 0.18, 0.02, 0.14, { ring: 0.2, n: 7, color: TILE, inner: DARK }); flat(b, [[-0.42, 0, 0.19], [0.42, 0, 0.19], [0.42, 0.18, 0.19], [-0.42, 0.18, 0.19]], [0, 0, 1], HOLE); for (const i of range(5)) { const a = (i * pi) / 5, e = a + pi / 5; flat(b, [[0, 0.18, 0.19], [Math.cos(a) * 0.42, 0.18 + Math.sin(a) * 0.42, 0.19], [Math.cos(e) * 0.42, 0.18 + Math.sin(e) * 0.42, 0.19]], [0, 0, 1], HOLE) } for (const k of both) b.box(k * 0.52, 0, 0.13, 0.19, 0.18, 0.12, TILE, 'fblr'); if (b.fine) for (const i of [-1, 0, 1]) b.box(i * 0.2, 0, 0.21, 0.05, 0.52, 0.04, P.iron, 'fblr') }, pi) }
  patch(b, G.b[0], -3.2, 1.9, 1.7, 1.2); patch(b, G.b[0], 2.6, 2.4, 1.3, 0.9, 'mend'); patch(b, (u, v, h) => [-X - h, v, u], 1.4, 1.45, 1.3, 0.8); patch(b, (u, v, h) => [X + h, v, -u], -1.6, 1.5, 1.2, 0.8, 'mend')
  for (const k of both) wallLamp(b, k * 5.75, 2.35, ib)
  lamp(b, 0.42, 2.7, ib + 0.55, 3, 0, 0); lamp(b, 0, 2.6, 0.5, 3.4, 0, 0)
  wallLamp(b, -3.35, 2.25, F + 0.03, 0.9); wallLamp(b, 3.35, 2.25, F + 0.03, 0.9)
}

// ---------------------------------------------------------------- 2. the plain one, 10 x 9: eight wooden seats over a trench, by a bath or a market
function plain(b) {
  const s = size.plain, X = s.W / 2, x = X - s.t, B = s.back, ib = B + s.t, F = s.front, jf = F - s.t, y = s.floor, D = s.deep, H = s.high, seats = seatsOf('plain'), foot = 0xa07a54
  const o = { foot, line: P.sand }, d = s.doors[0], g = s.gate / 2
  const G = wall(b, [-X, X, B, ib], H, 'blr', { b: [slit(-1.9, 2.1, 0.55, 0.5), slit(1.2, 2.1, 0.55, 0.5)] }, o)
  const skin = { foot: 0xc98f63, main: 0xead2a6, sh: 1.45, band: null }
  const lined = (map, a, c, v1) => { plate(b, map, a, c, y, y + 1.45, skin.foot, 0, 0.75); if (v1 > y + 1.45) plate(b, map, a, c, y + 1.45, v1, skin.main); if (b.level && v1 > y + 1.6) plate(b, map, a, c, y + 1.45, y + 1.52, RED, 0.012) }
  lined((u, v, h) => [u, v, ib + h], -x, x, H)
  for (const k of both) { wall(b, k < 0 ? [-X, -x, ib, F] : [x, X, ib, F], s.side, k < 0 ? 'lf' : 'rf', {}, { cope: 'z', ...o }); lined(k < 0 ? (u, v, h) => [-x + h, v, -u] : (u, v, h) => [x - h, v, u], k < 0 ? -jf : ib, k < 0 ? -ib : jf, s.side) }
  wall(b, [-x, d - g - 0.2, jf, F], s.low, 'fb', {}, o); wall(b, [d + g + 0.2, x, jf, F], s.low, 'fb', {}, { ...o, foot: null })
  // the way in: two posts and a little roof of its own
  for (const k of both) b.box(d + k * (g + 0.1), 0, F - s.t / 2, 0.2, 2.5, 0.24, P.wood, b.level ? 'fblr' : 'fr')
  if (b.level) b.box(d, 2.5, F - s.t / 2, s.gate + 0.7, 0.2, 0.26, P.wood, 'fblrtd')
  { const w = s.gate / 2 + 0.42, n = b.fine ? 5 : b.level ? 3 : 1
    b.flag(2, () => { for (const k of both) for (const i of range(n)) { const p = d - w + (2 * w * i) / n, q = p + (2 * w) / n - (b.fine ? 0.03 : 0), z = F - s.t / 2, c = b.fine ? b.jit(0xd2643a, 0.09) : dim(0xd2643a, i % 2 ? 1 : 0.92), a = [[p, 2.72, z + k * 0.58], [q, 2.72, z + k * 0.58], [q, 3.08, z], [p, 3.08, z]]
      b.both(() => flat(b, a, [0, 1, 0], c)); if (b.fine) { flat(b, [a[0], a[1], [q, 2.64, z + k * 0.58], [p, 2.64, z + k * 0.58]], [0, 0, k], dim(c, 0.8)); b.limb([p, 2.77, z + k * 0.6], [p, 3.12, z], 0.065, 0.055, dim(c, 1.06), 4, false) } }
      if (b.level) b.limb([d - w - 0.04, 3.1, F - s.t / 2], [d + w + 0.04, 3.1, F - s.t / 2], 0.09, 0.09, 0xf08a52, b.fine ? 6 : 3) })
    if (b.fine) for (const k of both) b.quad([d + k * (w - 0.12), 2.7, F - s.t / 2 - 0.5 * k], [d + k * (w - 0.12), 2.7, F - s.t / 2 + 0.5 * k], [d + k * (w - 0.12), 3.04, F - s.t / 2], [d + k * (w - 0.12), 3.04, F - s.t / 2], P.wood)
    if (b.fine) for (const k of both) for (const e of both) b.limb([d + e * (g + 0.1), 2.15, F - s.t / 2 + k * 0.1], [d + e * (g + 0.1), 2.7, F - s.t / 2 + k * 0.48], 0.045, 0.045, P.wood, 4, false) }
  if (b.level) b.box(d, 0, F + 0.05, s.gate, y, 0.5, P.travertine, 'flrt')
  if (b.level) b.box(d - g + 0.05, y + 0.02, jf - 0.62, 0.07, 1.9, 1.2, P.plank, 'fblrt'); if (b.fine) for (const v of [0.35, 1.45]) b.box(d - g + 0.05, y + v, jf - 0.62, 0.11, 0.12, 1.12, P.oak, 'lrtd') // the door, pushed open
  // floor of crushed tile in mortar with rows of white chips; the gutter
  const f0 = ib + D + 0.3, f1 = f0 + 0.26, g0 = -x + D + 0.3, g1 = g0 + 0.26, end = s.first + (s.flank - 1) * s.pitch + 0.6, right = seats[s.row - 1][0] + 0.6
  floorAt(b, b.level ? g1 : -x + D, b.level ? x : x, b.level ? f1 : ib + D, jf, b.level ? y : y, SCREED)
  if (b.level) { floorAt(b, -x + D - 0.04, right, ib + D - 0.04, f0, y, SCREED); floorAt(b, right, x, ib, f1, y, SCREED); floorAt(b, -x + D - 0.04, g0, f0, end, y, SCREED); floorAt(b, -x, g1, end, jf, y, SCREED) } else floorAt(b, -x, -x + D, end, jf, y, SCREED), floorAt(b, right, x, ib, ib + D, y, SCREED)
  if (b.fine) for (const i of range(9)) for (const j of range(7)) { const u = g1 + 0.35 + i * 0.62, v = f1 + 0.3 + j * 0.62; if (u < x - 0.2 && v < jf - 0.2) floorAt(b, u - 0.045, u + 0.045, v - 0.045, v + 0.045, y + 0.012, TESSERA) }
  gutter(b, y, [[g0, right, f0, f1], [g0, g1, f1, end]], TUFA)
  if (b.level) { flat(b, [[right, y - 0.05, f0], [right, y - 0.05, f1], [right, y, f1], [right, y, f0]], [-1, 0, 0], HOLE); flat(b, [[g0, y - 0.05, end], [g1, y - 0.05, end], [g1, y, end], [g0, y, end]], [0, 0, -1], HOLE) }
  const mid = (-x + right) / 2, zm = (ib + D + end) / 2
  bench(b, mid, y, ib, 0, right + x, s.seat - y, D, seats.slice(0, s.row).map((q) => q[0] - mid), { wood: true, ends: 'r' })
  bench(b, -x, y, zm, pi / 2, end - ib - D, s.seat - y, D, seats.slice(s.row).map((q) => zm - q[1]).reverse(), { wood: true, ends: 'l' })
  // the cistern in the corner that rinses the trench: a tufa tank with a plank lid, a lead pipe down to the bench
  const cx = x - 0.5, cz = ib + 0.62, T = 1.75
  b.box(cx, y, cz, 1.0, T, 1.24, TUFA, b.level ? 'fl' : 'flt'); if (b.level) { b.box(cx, y + T, cz, 1.08, 0.12, 1.32, P.travertine, 'flrbtd'); if (b.fine) { for (const i of range(4)) b.box(cx - 0.345 + i * 0.23, y + T + 0.12, cz, 0.215, 0.06, 1.1, b.jit(P.pale, 0.1), 'fblrt'); for (const v of [0.45, 0.9, 1.33]) { b.box(cx, y + v, cz + 0.622, 1.0, 0.03, 0.01, P.tufaDark, 'f'); b.box(cx - 0.502, y + v, cz, 0.01, 0.03, 1.24, P.tufaDark, 'l') } } b.limb([cx - 0.4, y + 1.15, ib + 0.2], [right - 0.14, y + 1.1, ib + 0.12], 0.06, 0.06, LEAD, b.fine ? 7 : 4, false); b.limb([right - 0.14, y + 1.16, ib + 0.12], [right - 0.14, s.seat - 0.02, ib + 0.12], 0.06, 0.06, LEAD, b.fine ? 7 : 4) }
  pail(b, x - 0.42, y, 0.2, { turn: 0.6 })
  // a stool-high block with a water bowl, for hands
  b.box(x - 0.4, y, -1.05, 0.66, 0.78, 0.7, P.travertine, b.level ? 'fblrt' : 'lt'); if (b.level) b.at(x - 0.4, y + 0.78, -1.05, () => b.lathe(b.fine ? [[0.12, 0], [0.27, 0.13], [0.29, 0.16], [0.24, 0.16], [0, 0.11]] : [[0.12, 0], [0.28, 0.15], [0, 0.12]], b.fine ? 10 : 5, b.fine ? [P.clay, P.clay, P.clayPale, WATER] : [P.clay, WATER]))
  if (b.level) for (const k of both) { pier(b, G.b[0], k < 0 ? -X : X - 0.7, k < 0 ? -X + 0.7 : X, 0, H, TUFA, 0.1); pier(b, k < 0 ? (u, v, h) => [-X - h, v, B + u] : (u, v, h) => [X + h, v, B + 0.7 - u], 0, 0.7, 0, s.side, TUFA, 0.1) }
  // Fortuna on the wall, with the warning known from Pompeii (its words in the plan)
  if (b.level) { const m = (u, v, h) => [u, v, ib + h]; plate(b, m, -0.95, 0.85, 2.0, 2.84, 0xf0dcb4, 0.014); if (b.fine) { for (const [p, q, v, w] of [[-0.95, 0.85, 2.0, 2.05], [-0.95, 0.85, 2.79, 2.84], [-0.95, -0.9, 2.05, 2.79], [0.8, 0.85, 2.05, 2.79]]) plate(b, m, p, q, v, w, RED, 0.026) } luck(b, (u, v, h) => m(u, v, h + 0.01), -0.5, 2.08, 0.68) }
  // outside: rubble showing, the drain, a bench for those who wait
  if (b.level) b.at(0.6, 0, B - 0.03, () => { b.box(0, 0, 0.0, 0.9, 0.5, 0.1, P.travertine, 'flrt'); flat(b, [[-0.28, 0, 0.065], [0.28, 0, 0.065], [0.28, 0.34, 0.065], [-0.28, 0.34, 0.065]], [0, 0, 1], HOLE) }, pi)
  patch(b, G.b[0], -2.6, 1.65, 1.8, 1.2); patch(b, G.b[0], 2.9, 1.3, 1.5, 0.8); patch(b, (u, v, h) => [-X - h, v, u], 0.7, 1.35, 1.6, 0.8); patch(b, (u, v, h) => [X + h, v, -u], 0.2, 1.4, 1.5, 0.8); patch(b, (u, v, h) => [-x + h, v, -u], -1.4, 1.65, 0.9, 0.4)
  wallLamp(b, 2.0, 2.2, ib); lamp(b, 0, 2.5, -1, 3, 0, 0); wallLamp(b, d - g - 0.12, 2.25, F - 0.05, 0.85)
}

// ---------------------------------------------------------------- 3. jars in an alley corner
function jar(b) {
  const o = { foot: 0x8d7a5c, line: null }, W = 3.4, X = W / 2, z0 = -1.1, t = 0.34, H = 1.75
  const F = wall(b, [-X, X, z0, z0 + t], H, 'bflr', {}, { ...o, foot: null }); wall(b, [-X, -X + t, z0 + t, 0.9], 1.35, 'lrf', {}, { cope: 'z', ...o, foot: null })
  // damp up the wall behind them
  const m = (u, v, h) => [u, v, z0 + t + h]
  if (b.level) for (const [u, w, v] of [[-0.42, 0.5, 0.95], [0.72, 0.42, 0.72]]) paint(b, m, u, 0, [[-w, 0], [w, 0], [w * 0.8, v * 0.5], [w * 0.2, v], [-w * 0.35, v * 0.8], [-w * 0.9, v * 0.45]], 0xa8895c, 0.016)
  // two big jars, their necks knocked off, one leaning
  const pot = (x, z, s, c, lean = 0, ry = 0) => b.at(x, 0, z, () => {
    if (!b.level) return b.lathe([[0.2, 0], [0.4, 0.55], [0.28, 1.0], [0, 0.9]], 5, [c, c, HOLE])
    b.lathe(b.fine ? [[0.2, -0.05, 0.7], [0.34, 0.24], [0.41, 0.55], [0.37, 0.82], [0.25, 0.98], [0.23, 1.06], [0.19, 1.05], [0.2, 0.9, 0.6]] : [[0.2, 0], [0.41, 0.55], [0.25, 1.0], [0.2, 0.92]], b.fine ? 11 : 6, c); b.at(0, 0.9, 0, () => b.lathe([[0.21, 0], [0, 0]], b.fine ? 11 : 6, HOLE))
    if (b.fine) { for (const i of range(3)) { const a = 0.4 + i * 0.75; b.at(Math.sin(a) * 0.21, 1.03, Math.cos(a) * 0.21, () => b.tri([-0.06, 0, 0], [0.06, 0, 0], [0.01, 0.09 + 0.05 * (i % 2), 0], c), a) } b.lathe([[0.415, 0.5], [0.425, 0.56], [0.405, 0.62]], 11, dim(c, 0.8)) }
  }, ry, s, 0, lean)
  pot(-0.42, -0.3, 1.0, 0xc2703f); pot(0.72, -0.26, 0.82, P.clayPale, -0.12, 0.3)
  // set in a little rubble so that they stand
  for (const i of range(b.fine ? 11 : b.level ? 5 : 0)) { const n = b.fine ? 11 : 5, a = (i * tau) / n, r = 0.46; b.box(-0.42 + Math.sin(a) * r, 0, -0.3 + Math.cos(a) * r, 0.22, 0.13 + 0.07 * fleck(i, 2), 0.18, b.fine ? b.jit(TUFA, 0.1) : TUFA, 'fblrt', a) }
  if (b.fine) { floorAt(b, -1.0, 1.25, -0.72, 0.25, 0.012, 0xb58f62); for (const [x, z, a] of [[1.32, 0.2, 0.5], [1.12, 0.42, 1.9], [-1.0, 0.36, 0.2]]) b.box(x, 0.012, z, 0.17, 0.05, 0.12, 0xc2703f, 'fblrt', a) } // the pieces of the neck
  patch(b, F.f[0], 1.05, 1.2, 0.9, 0.6); patch(b, F.b[0], 0.2, 1.0, 1.6, 0.8); patch(b, F.f[0], -0.5, 1.42, 0.8, 0.35, 'mend')
  if (b.fine) for (const [x, z] of [[-1.2, 0.72], [1.5, -0.62], [-1.12, -0.5]]) b.sway(0.02, () => { for (const i of range(4)) b.both(() => b.tri([x - 0.05 + i * 0.03, 0, z], [x + 0.02 + i * 0.03, 0, z + 0.03], [x - 0.12 + i * 0.09, 0.26 + 0.1 * fleck(i, x), z + 0.05], b.jit(P.leaf, 0.12))) }) // weeds
}

// ---------------------------------------------------------------- the sitters
// Somebody seated, 2.2 m tall when he stands: y is the top of the seat. Wrapped from the shoulders to the shins. look: turns the head; lean: forward.
// hands: 'lap', 'scroll', 'stick' (a sponge stick held upright like a sceptre), 'talk' (one hand up), 'chin', 'knees'.
function sitter(b, [x, z, ry, y], { c = WHITE, trim = null, hair = HAIR, look = 0, lean = 0, hands = 'lap', beard = false, bald = false, side = 1 } = {}) {
  b.at(x, y - 0.8, z, () => {
    if (!b.level) { b.box(0, 0.42, 0.2, 0.66, 0.62, 0.7, c, 'flrt'); b.box(0, 1.04, -0.02, 0.62, 0.45, 0.44, c, 'flrt'); return b.box(0, 1.49, 0, 0.5, 0.6, 0.48, hair, 'flrt') }
    if (!b.fine) { b.box(0, 0.42, 0.24, 0.68, 0.6, 0.72, c, 'fblrt'); b.box(0, 1.0, 0, 0.64, 0.5, 0.46, c, 'fblrt'); b.at(0, 0, 0, () => { b.box(0, 1.46, 0, 0.46, 0.42, 0.46, SKIN, 'flr'); b.box(0, 1.84, -0.02, 0.56, 0.32, 0.54, hair, 'fblrt') }, look); if (hands === 'scroll') b.box(0, 1.08, 0.5, 0.5, 0.34, 0.05, 0xf0dcae, 'fbt'); if (hands === 'stick') sponge(b, [side * 0.5, 0.3, 0.5], [side * 0.5, 1.95, 0.48]); return }
    const t = b.jit(c, 0.03), fold = dim(t, 0.86)
    // shoes and shins, then the cloak: over the lap, down in front to the shins, and spread over the seat at both sides
    for (const s of both) { b.limb([s * 0.16, 0.34, 0.45], [s * 0.16, 0.6, 0.45], 0.085, 0.09, SKIN, 5, false); b.box(s * 0.16, 0.26, 0.51, 0.19, 0.1, 0.34, P.oak, 'fblrt') }
    const k = [[-0.36, 0.95, -0.12], [0.36, 0.95, -0.12], [0.35, 0.93, 0.52], [-0.35, 0.93, 0.52]], hem = [[-0.4, 0.44, 0.6], [0.4, 0.44, 0.6]], seat = [[-0.44, 0.802, -0.16], [0.44, 0.802, -0.16], [0.42, 0.7, 0.44], [-0.42, 0.7, 0.44]]
    flat(b, k, UP, t); flat(b, [k[3], k[2], hem[1], hem[0]], [0, 0, 1], t, 1, 1, 0.8, 0.8)
    for (const s of both) { const i = s < 0 ? [0, 3] : [1, 2], K = [k[i[0]], k[i[1]]], S = [seat[i[0]], seat[i[1]]]; flat(b, [K[0], K[1], S[1], S[0]], [s, 0.2, 0], fold); flat(b, [K[1], hem[s < 0 ? 0 : 1], S[1]], [s, 0, 0], fold); flat(b, [S[1], hem[s < 0 ? 0 : 1], [s * 0.36, 0.46, 0.42]], [s, 0, 0], dim(fold, 0.8)) }
    for (const [u, w] of [[-0.12, 0.05], [0.13, 0.06]]) flat(b, [[u - w, 0.45, 0.612], [u + w, 0.45, 0.612], [u + w * 0.3, 0.92, 0.535], [u - w * 0.5, 0.92, 0.535]], [0, 0, 1], fold) // folds between the knees
    if (trim) flat(b, [[-0.4, 0.44, 0.607], [0.4, 0.44, 0.607], [0.394, 0.5, 0.6], [-0.394, 0.5, 0.6]], [0, 0, 1], trim)
    b.at(0, 0.85, 0, () => b.at(0, -0.85, 0, () => {
      b.at(0, 0, 0, () => b.lathe([[0.37, 0.82, 0.8], [0.32, 1.02], [0.36, 1.32], [0.17, 1.5]], 8, [t, t, t]), 0, [1, 1, 0.74])
      b.both(() => { b.quad([-0.34, 0.96, 0.22], [-0.06, 0.93, 0.3], [0.3, 1.38, 0.18], [0.12, 1.46, 0.2], fold); if (trim) b.quad([-0.08, 0.93, 0.308], [-0.02, 0.93, 0.305], [0.33, 1.36, 0.19], [0.28, 1.4, 0.2], trim) }) // the roll across the chest
      const R = { lap: [[0.45, 1.06, 0.06], [0.16, 0.99, 0.42]], scroll: [[0.45, 1.06, 0.14], [0.27, 1.14, 0.48]], knees: [[0.47, 1.08, 0.16], [0.24, 0.99, 0.5]], talk: [[0.46, 1.06, 0.1], [0.18, 0.99, 0.42]], stick: [[0.45, 1.06, 0.06], [0.16, 0.99, 0.42]], chin: [[0.45, 1.06, 0.06], [0.1, 0.98, 0.4]] }[hands], free = { talk: [[0.5, 1.12, 0.2], [0.41, 1.42, 0.45]], stick: [[0.48, 1.08, 0.18], [0.5, 1.14, 0.47]], chin: [[0.34, 1.02, 0.4], [0.12, 1.5, 0.33]] }[hands]
      for (const s of both) { const [e, h] = s === side && free ? free : R, E = [s * e[0], e[1], e[2]], K = [s * h[0], h[1], h[2]]; b.limb([s * 0.3, 1.38, 0], E, 0.12, 0.105, t, 6, false); b.limb(E, K, 0.085, 0.075, SKIN, 6); if (hands === 'talk' && s === side) b.box(K[0], K[1] - 0.02, K[2], 0.13, 0.17, 0.07, SKIN, 'fblrt', 0.4 * s) }
      if (hands === 'scroll') { for (const s of both) b.at(s * 0.27, 0.98, 0.5, () => { b.lathe([[0.055, 0], [0.055, 0.42], [0, 0.42]], 7, 0xf0dcae); b.lathe([[0.022, -0.07], [0.022, 0.5], [0, 0.5]], 5, P.wood) }); b.both(() => { b.quad([-0.26, 1.0, 0.52], [0, 1.0, 0.47], [0, 1.38, 0.47], [-0.26, 1.38, 0.52], 0xf6e6c0); b.quad([0, 1.0, 0.47], [0.26, 1.0, 0.52], [0.26, 1.38, 0.52], [0, 1.38, 0.47], 0xf0dcae) }) ; for (const i of range(5)) flat(b, [[-0.2, 1.31 - i * 0.065, 0.455], [0.2 - 0.12 * fleck(i, 3), 1.31 - i * 0.065, 0.455], [0.2 - 0.12 * fleck(i, 3), 1.288 - i * 0.065, 0.455], [-0.2, 1.288 - i * 0.065, 0.455]], [0, 0, -1], INK) }
      if (hands === 'stick') sponge(b, [side * 0.5, 0.3, 0.5], [side * 0.5, 1.98, 0.48], 1.1)
      b.at(0, 0, 0, () => {
        b.lathe([[0.15, 1.44, 0.7], [0.27, 1.58], [0.28, 1.86], [0.2, 1.96]], 7, SKIN, 0, tau, pi / 7)
        if (bald) { b.lathe([[0.27, 1.9], [0.18, 2.08], [0, 2.13]], 8, SKIN); b.lathe([[0.3, 1.66, 0.8], [0.33, 1.78], [0.29, 1.92]], 7, hair, pi * 0.42, pi * 1.58) }
        else { for (const [q, y0, r0, y1, r1] of [[0, 1.78, 0.29, 1.92, 0.35], [0.45, 1.92, 0.36, 2.1, 0.27]]) b.lathe([[r0, y0, 0.75], [r1, y1, 1.1]], 7, hair, 0, tau, q); b.lathe([[0.28, 2.09], [0, 2.2]], 7, hair, 0, tau, 0.45) }
        b.box(0, 1.56, -0.2, 0.46, 0.36, 0.16, hair, 'blr'); for (const s of both) { b.box(s * 0.1, 1.7, 0.262, 0.06, hands === 'knees' ? 0.03 : 0.08, 0.02, INK, 'f'); if (hands === 'knees' || beard) b.box(s * 0.105, 1.8, 0.268, 0.1, 0.03, 0.02, hair, 'f') } b.box(0, 1.6, 0.28, 0.07, 0.1, 0.07, dim(SKIN, 0.9), 'flrt')
        if (beard) b.lathe([[0.1, 1.34], [0.24, 1.46], [0.3, 1.62, 0.9]], 5, hair, -1.25, 1.25)
      }, look)
    }), 0, 1, lean)
  }, ry)
}
const TERRA = 0xc0603a, OLIVE = 0x8a9048, PLUM = 0x7a3a5a, BLUE = 0x3f7f98, STRAW = 0xe0b45c, GREY = 0xb8b0a4, WINE = 0x8c2a2c, BROWN = 0x9a5a34
const company = {
  grand: [ // seat number, how he sits
    [0, { c: WHITE, hands: 'scroll', hair: GREY, bald: true }], [2, { c: TERRA, look: 0.75, hands: 'talk', side: 1 }], [3, { c: WHITE, trim: WINE, look: -0.7, hands: 'lap' }],
    [4, { c: OLIVE, look: 0.7, lean: 0.12, hands: 'talk', side: -1, hair: 0x6a3f28 }], [7, { c: WHITE, trim: PLUM, hands: 'stick', side: 1, hair: GREY }],
    [9, { c: BLUE, hands: 'chin', side: -1, lean: 0.1, hair: 0x2c1c18, beard: true }], [12, { c: STRAW, hands: 'knees', lean: 0.24 }],
    [16, { c: WHITE, look: 0.8, hands: 'talk', side: 1, hair: 0x5a3622 }], [17, { c: BROWN, look: -0.75, hands: 'lap', beard: true, hair: GREY }],
  ],
  plain: [[0, { c: STRAW, hands: 'scroll', hair: 0x5a3622 }], [2, { c: TERRA, look: 0.7, lean: 0.1, hands: 'talk', side: -1, beard: true }], [4, { c: WHITE, trim: WINE, hands: 'stick', side: -1, hair: GREY, bald: true }], [6, { c: OLIVE, hands: 'knees', lean: 0.24 }]],
}
const sit = (name) => (b) => { const s = seatsOf(name); for (const [i, how] of company[name]) sitter(b, s[i], how) }

export default {
  id: 'forica', kind: 'street', name: 'Forica', sub: 'Public latrine, Rome, about 50 BC and later',
  notes: [
    { kind: 'known', text: 'Public latrines were young in 49 BC. Two early ones at Pompeii, both in baths, date from about 80 BC or before and held 8 to 16 people. The boom came around AD 100.' },
    { kind: 'known', text: 'Grand marble rooms are later. Ours follows one at Ostia, built into two shops of about AD 120 and altered in the 300s: twenty seats on three sides, two doors, a basin between them.' },
    { kind: 'known', text: 'Outside Rome most seats were wood, some on stone supports over a drain. Of about 300 toilets at Pompeii, only three stone seats are recorded. Ours in the plain one are wood.' },
    { kind: 'known', text: 'Scholars disagree about the sponge on a stick. Seneca, about AD 65, says only that it was for cleaning what is foul. For wiping people, or for brushing the seat? Nobody knows.' },
    { kind: 'known', text: 'The sages’ advice is real, but was painted at Ostia about AD 120 to 150: “To move his bowels well, Solon stroked his belly.” “Thales told the constipated to push.”' },
    { kind: 'known', text: 'CACATOR CAVE MALVM, “beware, whoever relieves himself here”, was painted beside Fortuna near a toilet at Pompeii, before AD 79. Fortuna was also painted in a latrine in Rome.' },
    { kind: 'known', text: 'Jars in alleys are older than our date: a speech of the 2nd century BC mocks drunken judges who fill every one they pass. That fullers put them there is doubtful.' },
    { kind: 'known', text: 'These rooms had roofs, and light came from small windows high in the walls. We left the roof off and the front low so that you can see in.' },
    { kind: 'likely', text: 'Water ran in a shallow channel past your feet, probably for rinsing. The seats, about 56 cm apart in one latrine under a palace in Rome, are wider here because our people are broad.' },
    { kind: 'guessed', text: 'The price. Juvenal, about AD 110, mentions men who rented latrines as a business, so somebody probably paid, but we found no figure.' },
    { kind: 'guessed', text: 'The mosaic pattern, the wall colours, the cistern, the buckets and the forgotten scroll. No public latrine of 49 BC in Rome was found to copy.' },
  ],
  pieces: { grand: { w: 14, d: 12, draw: grand }, plain: { w: 10, d: 9, draw: plain }, jar: { w: 3.6, d: 2.4, draw: jar }, sitters: { w: 14, d: 12, draw: sit('grand') }, sittersPlain: { w: 10, d: 9, draw: sit('plain') } },
}
