// Stairs, landings, cart ramps, terrace walls and cliffs: what the hills are built from. Low side +z, high side -z (gallery/plan/scalae.js says how they join). Sources and guesses: sources/scalae.md
import { P, C, dim, pi, lamp } from '../kit/parts.js'
import { size as S, flights, landings, ramps, straight, tall, LONG, HIGH } from '../gallery/plan/scalae.js'
const both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const TUFA = P.tufa, TUFA2 = 0xa3875f, TUFA3 = 0xc4a67c, BED = 0x6e573c, COPE = 0xd8c096, SLAB = 0xdcc497, TREAD = 0xd8c096, EARTH = 0xc79c6c, MOSS = 0x7d8a45, MORTAR = 0xd6bb90, GREY = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58]
const STONES = [TUFA, TUFA3, TUFA2, 0xad8e64]
const fleck = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) } // the same at every level of detail
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
// A flat polygon that looks towards n, whichever way round its corners were given.
function flat(b, pts, n, color, shade) {
  const m = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])), turn = m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0
  const p = turn ? [...pts].reverse() : pts, k = shade ? (turn ? [...shade].reverse() : shade) : pts.map(() => 1)
  for (let i = 1; i < p.length - 1; i++) b.tri(p[0], p[i], p[i + 1], color, k[0], k[i], k[i + 1])
}
const UP = [0, 1, 0], DOWN = [0, -1, 0]
const below = (poly, top) => { // what is left of a polygon (u, v) under the line top(u)
  const out = []
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = top(p[0]) - p[1], c = top(q[0]) - q[1]; if (a >= 0) out.push(p); if (a * c < 0) { const t = a / (a - c); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } })
  return out
}
// Squared tufa in courses of 0.65 on a dark bed, up to the line top(u). map(u, v, out). Joints meet across pieces, because every course starts from a multiple of 0.65.
function ashlar(b, map, u0, u1, v0, top, { long = 1.45, holes = [], proud = 0, seed = 0, foot = 0 } = {}) {
  const n = sub(map(u0, v0, 1), map(u0, v0, 0)), full = [[u0, v0], [u1, v0], [u1, top(u1)], [u0, top(u0)]]
  if (!b.level) return flat(b, full.map(([u, v]) => map(u, v, 0)), n, TUFA, [0.86, 0.86, 1, 1])
  const course = b.fine ? S.step : 2 * S.step, l = b.fine ? long : long * 2.6, g = b.fine ? 0.02 : 0.03
  if (!holes.length) flat(b, full.map(([u, v]) => map(u, v, -0.03)), n, BED)
  const r0 = Math.floor(v0 / course + 1e-6), r1 = Math.ceil(Math.max(top(u0), top(u1)) / course - 1e-6)
  for (let r = r0; r < r1; r++) {
    const a0 = Math.max(v0, r * course), a1 = (r + 1) * course, cuts = [u0]
    for (let u = u0 + l * (r % 2 ? 0.52 : 1); u < u1 - l * 0.3; u += l * (0.84 + 0.32 * fleck(u + seed, r))) cuts.push(u)
    cuts.push(u1)
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i] + (i ? g : 0), c = cuts[i + 1] - (i < cuts.length - 2 ? g : 0)
      if (holes.some((q) => a < q[1] - 0.05 && c > q[0] + 0.05 && a0 < q[3] - 0.05 && a1 > q[2] + 0.05)) continue
      const p = below([[a, a0 + g], [c, a0 + g], [c, a1 - g], [a, a1 - g]], (u) => top(u) - 0.001)
      if (p.length < 3) continue
      const f = fleck(i * 3.7 + seed, r * 1.9 + u1), k = a0 < foot + 0.1 ? 0.82 : 1, col = b.jit(STONES[Math.floor(f * 4)], 0.06)
      if (proud && b.fine && p.length === 4 && f * 7.3 % 1 < proud) b.block((u, v, h) => map(u, v, h), p, col, 0.06, 0.02, 0.05, 0.72)
      else flat(b, p.map(([u, v]) => map(u, v, 0)), n, col, p.map(([, v]) => (v < foot + 0.3 ? k : 1)))
    }
  }
}
// Opus incertum: fist-to-head-sized stones of tufa set in mortar, fitted anyhow.
function rubble(b, map, u0, u1, v0, v1, { seed = 0, cell = 0.5 } = {}) {
  const n = sub(map(u0, v0, 1), map(u0, v0, 0))
  flat(b, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => map(u, v, -0.025)), n, b.level ? MORTAR : 0xb59870, [0.84, 0.84, 1, 1])
  if (!b.level) return
  const c = b.fine ? cell : cell * 2.3, nu = Math.max(2, Math.round((u1 - u0) / c)), nv = Math.max(1, Math.round((v1 - v0) / (c * 0.86)))
  const at = (i, j) => { const s = i <= 0 || i >= nu, t = j === 0 || j === nv; return [Math.min(u1, Math.max(u0, u0 + ((u1 - u0) * (i + (s ? 0 : (j % 2) * 0.5 - 0.25 + (fleck(i + seed, j) - 0.5) * 0.5))) / nu)), v0 + ((v1 - v0) * (j + (t ? 0 : (fleck(i + seed + 40, j) - 0.5) * 0.8))) / nv] }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], cu = q.reduce((s, p) => s + p[0], 0) / 4, cv = q.reduce((s, p) => s + p[1], 0) / 4, f = fleck(i * 2.3 + seed, j * 5.1)
    flat(b, q.map(([u, v]) => map(cu + (u - cu) * 0.88, cv + (v - cv) * 0.86, 0)), n, b.jit(STONES[Math.floor(f * 4)], 0.09))
  }
}
// Paving over a rectangle: nx by nz slabs, their inner corners a little askew. y(z): its height.
function pave(b, x0, x1, z0, z1, nx, nz, y, tones, { vary = 0.06, skew = 0.22, gap = 0.03, rut, bed = 0xa98d66, seed = 0 } = {}) {
  const Y = (z) => y(z) + S.lift
  if (!b.level) return flat(b, [[x0, Y(z1), z1], [x1, Y(z1), z1], [x1, Y(z0), z0], [x0, Y(z0), z0]], UP, tones[0])
  flat(b, [[x0, Y(z1) - 0.03, z1], [x1, Y(z1) - 0.03, z1], [x1, Y(z0) - 0.03, z0], [x0, Y(z0) - 0.03, z0]], UP, bed)
  if (!b.fine) { nx = Math.max(1, Math.round(nx / 2)); nz = Math.max(1, Math.round(nz / 2)) }
  const w = (x1 - x0) / nx, d = (z1 - z0) / nz, at = (i, j) => [x0 + w * (i + (i % nx ? (j % 2 ? 0.25 : -0.25) + (fleck(i + seed, j) - 0.5) * skew : 0)), z0 + d * (j + (j % nz ? (fleck(i, j + seed) - 0.5) * skew : 0))]
  for (const i of range(nx)) for (const j of range(nz)) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], cx = q.reduce((s, p) => s + p[0], 0) / 4, cz = q.reduce((s, p) => s + p[1], 0) / 4
    const g = q.map(([x, z]) => [x + Math.sign(cx - x) * gap, z + Math.sign(cz - z) * gap])
    flat(b, g.map(([x, z]) => [x, Y(z), z]), UP, b.jit(dim(tones[Math.floor(fleck(i * 3 + seed, j * 7) * tones.length)], rut && rut(cx) ? 0.86 : 1), vary))
  }
}
// ------------------------------------------------------------ side walls of stairs, landings and ramps
// From p to q (x, z at the walking edge) with the walking line at heights ya and yb; `out` points away from the walk. A coping follows the line, 0.65 above it.
function sideWall(b, p, q, out, ya, yb, deep, { cap = true, stops = [1, 1], seed = 0 } = {}) {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len, T = S.side, k = (yb - ya) / len, C1 = 0.13
  const at = (u, v, o) => [p[0] + dx * u + out[0] * o, v, p[1] + dz * u + out[1] * o], line = (u) => ya + k * u, N = [out[0], 0, out[1]], I = [-out[0], 0, -out[1]]
  ashlar(b, (u, v, h) => at(u, v, T + h), 0, len, Math.min(ya, yb) - deep, (u) => line(u) + S.rail - (b.level ? C1 : 0), { long: b.fine ? 1.7 : 1.9, seed, foot: -99 })
  flat(b, [at(0, line(0) - 0.12, 0), at(len, line(len) - 0.12, 0), at(len, line(len) + S.rail, 0), at(0, line(0) + S.rail, 0)], I, TUFA3, [0.8, 0.8, 1, 1])
  const n = b.fine ? Math.max(1, Math.round(len / 1.65)) : 1, e = 0.05
  if (cap) for (const i of range(n)) {
    const a = (len * i) / n, c = (len * (i + 1)) / n, top = (u) => line(u) + S.rail, col = b.level ? b.jit(i % 2 ? COPE : 0xcbb084, 0.05) : COPE
    flat(b, [at(a, top(a), -e), at(c, top(c), -e), at(c, top(c), T), at(a, top(a), T)], UP, col)
    if (!b.level) continue
    flat(b, [at(a, top(a) - C1, T), at(c, top(c) - C1, T), at(c, top(c), T), at(a, top(a), T)], N, dim(col, 0.96))
    flat(b, [at(a, top(a) - C1, -e), at(c, top(c) - C1, -e), at(c, top(c), -e), at(a, top(a), -e)], I, dim(col, 0.96))
  }
  for (const [u, s, on] of [[0, -1, stops[0]], [len, 1, stops[1]]]) if (on) flat(b, [at(u, line(u) - deep, 0), at(u, line(u) - deep, T), at(u, line(u) + S.rail, T), at(u, line(u) + S.rail, 0)], [dx * s, 0, dz * s], TUFA2)
}
// A post 0.5 square with a cap, over every joint. deep: how far it goes down.
function post(b, x, z, deep, tallness = 0.95, y = 0, w = 0.5) {
  if (!b.level) return b.box(x, y - deep, z, w, deep + tallness, w, TUFA3, 'fblrt')
  b.box(x, y - deep, z, w, deep + tallness - 0.14, w, b.fine ? b.jit(TUFA3, 0.05) : TUFA3, 'fblr')
  b.box(x, y + tallness - 0.14, z, w + 0.12, 0.14, w + 0.12, COPE, b.fine ? 'fblrtd' : 'fblrt')
}
const skirt = (b, w, z, y, n, deep) => flat(b, [[-w / 2, y - deep, z], [w / 2, y - deep, z], [w / 2, y + S.lift, z], [-w / 2, y + S.lift, z]], [0, 0, n], TUFA2)

// ------------------------------------------------------------ 1. stairs. The first and last treads are half treads, so a flight follows a flight with even steps.
const flight = ({ w, n, h, d }) => (b) => {
  const T = S.tread, R = S.riser, W = w / 2, z0 = d / 2, L = S.lift
  for (const s of both) sideWall(b, [s * W, z0], [s * W, -z0], [s, 0], 0, h, S.deep, { seed: s * 3 + n })
  skirt(b, w, z0, 0, 1, 0.5); skirt(b, w, -z0, h, -1, 0.5)
  if (!b.level) return flat(b, [[-W, L, z0], [W, L, z0], [W, h + L, -z0], [-W, h + L, -z0]], UP, dim(TREAD, 0.92))
  const k = b.fine ? 1 : 2, m = n / k
  for (const i of range(m + 1)) { // tread i lies between riser i and riser i + 1
    const za = i ? z0 - T * k * (i - 0.5) : z0, zb = i < m ? z0 - T * k * (i + 0.5) : -z0, y = R * k * i + L
    const slabs = !b.fine ? 1 : w > 4 ? 2 + (i % 2) : 2, cuts = range(slabs + 1).map((j) => -W + (w * j) / slabs + (j % slabs ? (fleck(i, j) - 0.5) * 0.7 : 0))
    const dip = (j) => (b.fine && j % slabs && i ? 0.035 + 0.02 * fleck(j, i) : 0)
    for (const j of range(slabs)) {
      const a = cuts[j], c = cuts[j + 1], col = b.fine ? b.jit(i % 5 === 3 && j === 1 ? 0xcbb084 : TREAD, 0.055) : TREAD, worn = [dip(j) ? 0.9 : 1, dip(j + 1) ? 0.9 : 1]
      flat(b, [[a, y - dip(j), za], [c, y - dip(j + 1), za], [c, y, zb], [a, y, zb]], UP, col, [worn[0], worn[1], 0.93, 0.93])
      if (i) flat(b, [[a, y - R * k, za], [c, y - R * k, za], [c, y - dip(j + 1), za], [a, y - dip(j), za]], [0, 0, 1], dim(col, 0.84), [0.8, 0.8, 1, 1])
    }
  }
}
const landing = ({ w, d, open, turn }) => (b) => {
  const W = w / 2, D = d / 2, o = W + S.side / 2
  pave(b, -W, W, -D, D, w > 4 ? 4 : 2, turn && w > 4 ? 5 : 3, () => 0, [SLAB, 0xd2b98e, 0xe0cba0], { bed: 0xa98d66, seed: w })
  if (turn) {
    sideWall(b, [-W, D], [-W, -D], [-1, 0], 0, 0, S.deep, { seed: 4 }); sideWall(b, [-W, -D], [W, -D], [0, -1], 0, 0, S.deep, { seed: 9 })
    for (const [x, z] of [[-o, D + 0.0], [o, D + S.side / 2], [W, -o]]) post(b, x, z, S.deep)
    post(b, -o, -o, S.deep, 0.95)
    skirt(b, w, D, 0, 1, S.deep); flat(b, [[W, -S.deep, -D], [W, -S.deep, D], [W, S.lift, D], [W, S.lift, -D]], [1, 0, 0], TUFA2)
    return
  }
  for (const s of both) {
    if (!open) sideWall(b, [s * W, D], [s * W, -D], [s, 0], 0, 0, S.deep, { seed: s + 5 })
    else {
      const t = S.side, x = s * W
      flat(b, [[x, S.lift, D], [x + s * t, S.lift, D], [x + s * t, S.lift, -D], [x, S.lift, -D]], UP, SLAB)
      ashlar(b, (u, v, h) => [x + s * (t + h), v, u], -D, D, -S.deep, () => S.lift, { long: 1.7, foot: -99 })
    }
    if (open) for (const t of both) post(b, s * o, t * (D - 0.25), 0.5)
    else post(b, s * o, 0, 0.1)
  }
  skirt(b, w + (open ? 0.8 : 0), D, 0, 1, S.deep); skirt(b, w + (open ? 0.8 : 0), -D, 0, -1, open ? 0.5 : S.deep)
}

// ------------------------------------------------------------ 2. terrace walls. The face is on z = 0, the cap reaches 1.8 back and lies 0.16 over the ground it holds up.
const LIP = 0.08
const mound = (b, x, y, z, r, c, a = 0) => { for (const i of range(4)) { const p = a + (i * pi) / 2, q = p + pi / 2, k = r * (0.8 + 0.4 * fleck(x + i, z)); b.tri([x + Math.sin(p) * r, y, z + Math.cos(p) * r], [x + Math.sin(q) * k, y, z + Math.cos(q) * k], [x, y + r * 0.62, z], c, 0.85, 0.85, 1.1) } }
const tuft = (b, x, y, z, s, c, a = 0) => { for (const i of range(3)) { const q = a + (i * 2 * pi) / 3, u = Math.sin(q), v = Math.cos(q); b.both(() => b.tri([x - v * 0.13 * s, y, z + u * 0.13 * s], [x + v * 0.13 * s, y, z - u * 0.13 * s], [x + u * 0.16 * s, y + 0.34 * s, z + v * 0.16 * s], c, 0.95, 0.95, 1.25)) } }
// coping, bed and kerb over x0 to x1. mitre: how much the front edge grows at the right-hand end (1 outside corner).
function cap(b, x0, x1, y, { mitre = 0, seed = 0 } = {}) {
  const Y = y + S.lip, F = 0.62, K = 0.22, B = -S.cap, len = x1 - x0, n = b.fine ? Math.max(1, Math.round(len / 1.3)) : b.level ? Math.max(1, Math.round(len / 5)) : 1, R = (z) => (mitre ? x1 + z : x1)
  if (!b.level) { flat(b, [[x0, Y, 0], [R(0), Y, 0], [R(B), Y, B], [x0, Y, B]], UP, 0xb7a866); return flat(b, [[x0, Y, B], [R(B), Y, B], [R(B), y - 0.5, B], [x0, y - 0.5, B]], [0, 0, -1], TUFA2) }
  for (const i of range(n)) {
    const last = i === n - 1, a = x0 + (len * i) / n, c = (z) => (last ? R(z) : x0 + (len * (i + 1)) / n), col = b.jit(i % 2 ? COPE : 0xcbb084, 0.06)
    flat(b, [[a, Y, LIP], [c(LIP), Y, LIP], [c(-F), Y, -F], [a, Y, -F]], UP, col)
    flat(b, [[a, Y - 0.2, LIP], [c(LIP), Y - 0.2, LIP], [c(LIP), Y, LIP], [a, Y, LIP]], [0, 0, 1], dim(col, 0.95))
    if (b.fine) flat(b, [[a, Y - 0.2, LIP], [c(LIP), Y - 0.2, LIP], [c(-0.04), Y - 0.2, -0.04], [a, Y - 0.2, -0.04]], DOWN, TUFA2)
  }
  const m = b.fine ? Math.max(1, Math.round(len / 2.5)) : 1
  for (const i of range(m)) {
    const a = x0 + (len * i) / m, c = (z) => (i === m - 1 ? R(z) : x0 + (len * (i + 1)) / m), g = fleck(i + seed, len)
    flat(b, [[a, Y - 0.05, -F], [c(-F), Y - 0.05, -F], [c(B + K), Y - 0.05, B + K], [a, Y - 0.05, B + K]], UP, b.jit(g > 0.45 ? 0x94aa62 : 0xb5a566, 0.05))
    if (b.fine) flat(b, [[a, Y - 0.05, -F], [c(-F), Y - 0.05, -F], [c(-F), Y, -F], [a, Y, -F]], [0, 0, -1], TUFA2)
    flat(b, [[a, Y, B + K], [c(B + K), Y, B + K], [c(B), Y, B], [a, Y, B]], UP, b.jit(TUFA3, 0.06))
    flat(b, [[a, y - 0.5, B], [c(B), y - 0.5, B], [c(B), Y, B], [a, Y, B]], [0, 0, -1], TUFA2)
    if (b.fine) for (const j of range(2)) { const x = a + (len / m) * (0.2 + 0.6 * fleck(i * 5 + j + seed, len + 2)); mound(b, Math.min(x, x1 - 0.7), Y - 0.06, -F - 0.24 - 0.5 * fleck(j + seed, i), 0.24 + 0.16 * fleck(i, j), [0x8aa055, 0x9fb468, 0xb3a75c][(i + j) % 3], i + j) }
  }
}
// The lowest course stands 6 cm proud, and hides where the wall goes into the ground.
function plinth(b, x0, x1, mitre = 0) {
  if (!b.level) return
  const t = 0.07, h = 0.3, n = b.fine ? Math.max(1, Math.round((x1 - x0) / 2.2)) : 1
  for (const i of range(n)) { const a = x0 + ((x1 - x0) * i) / n, last = i === n - 1, c = (o) => (last ? x1 + mitre * o : x0 + ((x1 - x0) * (i + 1)) / n), col = b.jit(i % 2 ? TUFA2 : 0x967b55, 0.06)
    flat(b, [[a, -S.foot, t], [c(t), -S.foot, t], [c(t), h, t], [a, h, t]], [0, 0, 1], col, [0.8, 0.8, 0.95, 0.95]); flat(b, [[a, h, t], [c(t), h, t], [c(0), h, 0], [a, h, 0]], UP, dim(col, 1.08)) }
}
const front = (u, v, o) => [u, v, o]
const side = (b, x, y, s) => flat(b, [[x, -S.foot, 0], [x, -S.foot, -S.cap], [x, y + S.lip, -S.cap], [x, y + S.lip, 0]], [s, 0, 0], TUFA2)
function stretch(b, l, h, rough, holes = []) {
  const X = l / 2, top = h - 0.04, seed = l + h * 7
  if (rough && b.level) { // a band of squared blocks under the coping holds the rubble together
    const v = Math.max(0.3, h - 0.65)
    rubble(b, front, -X, X, b.fine ? 0.28 : -S.foot, v, { seed }); ashlar(b, front, -X, X, v, () => top, { seed })
  } else if (rough) rubble(b, front, -X, X, -S.foot, top)
  else ashlar(b, front, -X, X, b.fine ? 0 : -S.foot, () => top, { proud: 0.3, seed, holes, foot: 0 })
  plinth(b, -X, X); cap(b, -X, X, h, { seed })
  for (const s of both) side(b, s * X, h, s)
}
const wall = (l, n, rough) => (b) => stretch(b, l, tall(n), rough)
const outer = (n) => (b) => { // two faces, on +z and +x, meeting at the origin
  const h = tall(n), c = S.cap
  const half = () => { ashlar(b, front, -c, 0, b.fine ? 0 : -S.foot, () => h - 0.04, { long: 1.2, seed: n }); plinth(b, -c, 0, 1) }
  half(); cap(b, -c, 0, h, { mitre: 1, seed: n })
  b.at(0, 0, 0, () => b.at(0, 0, 0, () => { half(); cap(b, -c, 0, h, { mitre: 1, seed: n + 3 }) }, 0, [-1, 1, 1]), pi / 2)
  side(b, -c, h, -1); flat(b, [[0, -S.foot, -c], [-c, -S.foot, -c], [-c, h + S.lip, -c], [0, h + S.lip, -c]], [0, 0, -1], TUFA2)
}
const inner = (n) => (b) => { // the faces of its neighbours meet at the origin; the cap fills the square behind, a pier stands in the angle
  const h = tall(n), c = S.cap, Y = h + S.lip
  flat(b, [[0, Y - 0.05, 0], [c, Y - 0.05, 0], [c, Y - 0.05, -c], [0, Y - 0.05, -c]], UP, 0x94aa62)
  if (b.level) { b.box(c / 2, h - 0.5, -c + 0.11, c, 0.5 + S.lip, 0.22, TUFA3, 'fbt'); b.box(c - 0.11, h - 0.5, -c / 2, 0.22, 0.5 + S.lip, c - 0.44, TUFA3, 'lrt'); b.box(0.31, Y - 0.2, -0.31, 0.62, 0.2, 0.62, COPE, 'fblrt') }
  flat(b, [[c, h - 0.5, 0], [c, h - 0.5, -c], [c, Y, -c], [c, Y, 0]], [1, 0, 0], TUFA2); flat(b, [[0, h - 0.5, -c], [c, h - 0.5, -c], [c, Y, -c], [0, Y, -c]], [0, 0, -1], TUFA2)
  column(b, 0, 0, 0.7, 0.7, h)
  if (b.fine) for (const i of range(3)) tuft(b, 0.6 + 0.35 * i, Y - 0.05, -0.8 - 0.25 * (i % 2), 1.2, MOSS, i)
}
// A pier of squared blocks from under the ground to 0.35 over the wall it ends.
function column(b, x, z, w, d, h) {
  const top = h + 0.32, n = b.fine ? Math.max(2, Math.round((top + S.foot) / S.step)) : 1, H = top + S.foot
  for (const i of range(n)) b.box(x, -S.foot + (H * i) / n, z, w - (i % 2 ? 0 : 0.05), H / n, d - (i % 2 ? 0.05 : 0), b.fine ? b.jit(STONES[(i * 3) % 4], 0.06) : TUFA, b.level ? 'fblr' : 'fblrt')
  if (b.level) { b.box(x, -S.foot, z, w + 0.14, S.foot + 0.3, d + 0.14, TUFA2, 'fblrt'); b.box(x, top, z, w + 0.16, 0.15, d + 0.16, COPE, 'fblrtd') }
}
const pier = (n) => (b) => column(b, 0, -0.86, 1, 2.08, tall(n))
function drain(n) { return (b) => { // a spout of tufa that lets the hill's water out, and what it leaves on the wall
  const h = tall(n), y = Math.max(0.75, h * 0.42)
  stretch(b, 5, h)
  if (!b.level) return
  b.box(0, y - 0.1, 0.03, 0.66, 0.6, 0.08, TUFA3, 'fblrt'); b.box(0, y + 0.06, 0.05, 0.3, 0.28, 0.065, 0x2f2018, 'f')
  b.box(0, y - 0.08, 0.24, 0.4, 0.12, 0.44, COPE, 'fblrtd'); if (b.fine) for (const s of both) b.box(s * 0.16, y + 0.04, 0.24, 0.08, 0.09, 0.42, COPE, 'flrt')
  flat(b, [[-0.13, 0.05, 0.085], [0.17, 0.05, 0.085], [0.12, y - 0.1, 0.012], [-0.1, y - 0.1, 0.012]], [0, 0, 1], 0x6b6a45); b.box(0, 0, 0.46, 1, 0.06, 0.7, 0x8f8468, 'flrt')
  if (b.fine) { tuft(b, -0.4, 0, 0.3, 1.1, MOSS); tuft(b, 0.45, 0, 0.25, 1.4, 0x6f8a3c, 1); tuft(b, 0.3, y - 0.12, 0.06, 0.7, MOSS, 2) }
} }
const niche = (n) => (b) => { // a painted recess for the household or crossroads gods, with a lamp
  const h = tall(n), W = 0.85, y0 = 0.65, y1 = 1.95, D = 0.5
  if (!b.level) return stretch(b, 5, h)
  const part = (a, c, v0, v1) => ashlar(b, front, a, c, v0, () => v1, { seed: a + 9 }), base = b.fine ? 0 : -S.foot
  part(-2.5, -W, base, h - 0.04); part(W, 2.5, base, h - 0.04); part(-W, W, base, y0); part(-W, W, y1, h - 0.04)
  plinth(b, -2.5, 2.5); cap(b, -2.5, 2.5, h, { seed: n }); for (const s of both) side(b, s * 2.5, h, s)
  flat(b, [[-W, y0, -D], [W, y0, -D], [W, y1, -D], [-W, y1, -D]], [0, 0, 1], 0xe2b264, [0.8, 0.8, 1, 1]); flat(b, [[-W, y0, -D], [W, y0, -D], [W, y0 + 0.42, -D + 0.01], [-W, y0 + 0.42, -D + 0.01]], [0, 0, 1], P.red)
  for (const s of both) { flat(b, [[s * W, y0, 0], [s * W, y0, -D], [s * W, y1, -D], [s * W, y1, 0]], [-s, 0, 0], 0xd9a558, [1, 0.75, 0.75, 1]); b.box(s * (W + 0.02), y0, 0.05, 0.22, y1 - y0, 0.14, COPE, 'flr') }
  b.box(0, y0 - 0.12, 0.06, 2.16, 0.14, 0.3, COPE, 'fblrtd'); b.box(0, y1 - 0.02, 0.08, 2.16, 0.18, 0.28, COPE, 'fblrtd')
  flat(b, [[-1.02, y1 + 0.16, 0.16], [1.02, y1 + 0.16, 0.16], [0, y1 + 0.55, 0.16]], [0, 0, 1], TUFA3); for (const s of both) flat(b, [[s * 1.1, y1 + 0.14, 0.22], [0, y1 + 0.62, 0.22], [0, y1 + 0.62, 0], [s * 1.1, y1 + 0.14, 0]], [s * 0.4, 1, 0], 0xcf6a40)
  for (const s of both) figurine(b, s * 0.34, y0 + 0.02, -0.24, s)
  b.box(0, y0 + 0.02, -0.16, 0.3, 0.16, 0.24, TUFA3, 'flrt'); if (b.fine) b.at(0, y0 + 0.18, -0.16, () => { b.lathe([[0.05, 0], [0.11, 0.05], [0.04, 0.09]], 5, P.clay); b.lit(1.6, () => b.lathe([[0.035, 0.08], [0.05, 0.13], [0, 0.26]], 4, C.flame)) })
  lamp(b, 0, y0 + 0.45, 0.1, 2.6, 0.7, 1.8)
}
// A little guardian god in a short tunic, one arm up.
function figurine(b, x, y, z, s) {
  const k = 0xb5673c
  if (!b.fine) return b.box(x, y, z, 0.16, 0.55, 0.12, k, 'flrt')
  b.at(x, y, z, () => { b.lathe([[0.1, 0], [0.09, 0.05], [0.05, 0.06], [0.13, 0.2], [0.07, 0.36], [0.1, 0.46], [0.03, 0.5]], 5, [TUFA2, TUFA2, C.white, C.white, 0x2b8290, k]); b.blob(0, 0.57, 0, 0.065, 0.08, 0.065, k, 5); b.limb([s * 0.07, 0.44, 0], [s * 0.2, 0.62, 0.03], 0.03, 0.02, k, 3); b.limb([-s * 0.07, 0.44, 0], [-s * 0.15, 0.28, 0.06], 0.03, 0.02, k, 3) })
}
const vine = (n) => (b) => { // an old vine rooted at the foot, and moss in the joints
  const h = tall(n), top = h + S.lip
  stretch(b, 5, h, n === 2)
  const LEAF = [0x6f8a3c, 0x5d7a35, 0x86a04a, 0x4d6b34], spread = (v) => 0.5 + 1.75 * Math.min(1, v / (h * 0.62)) ** 0.8
  if (!b.level) return flat(b, [[-0.4, 0.5, 0.1], [0.5, 0.5, 0.1], [2.1, h * 0.7, 0.1], [1.7, top, 0.12], [-1.9, top, 0.12], [-2.2, h * 0.65, 0.1]], [0, 0, 1], LEAF[1])
  const stems = [[[0.1, 0, 0.24], [0.02, 0.7, 0.14], [-0.5, 1.35, 0.1], [-1.1, h * 0.75, 0.1], [-1.5, top, 0.1]], [[0.02, 0.7, 0.14], [0.5, 1.3, 0.1], [0.75, h * 0.7, 0.1], [1.5, h * 0.88, 0.1]]]
  for (const q of stems) for (const i of range(q.length - 1)) b.limb(q[i], q[i + 1], 0.09 - i * 0.017, 0.075 - i * 0.017, 0x7a5a3c, b.fine ? 5 : 3, false)
  const m = b.fine ? 74 + 22 * n : 22
  for (const i of range(m)) {
    const v = 0.75 + (top - 0.55) * fleck(i, 1) ** 0.8, u = (fleck(i, 2) * 2 - 1) * spread(v), r = (b.fine ? 0.2 : 0.36) * (0.8 + 0.6 * fleck(i, 3)), z = 0.1 + 0.12 * fleck(i, 4), a = fleck(i, 5) * 6.3, c = b.jit(LEAF[i % 4], 0.08)
    const p = (q, l, o) => [u + Math.cos(a + q) * r * l, Math.min(top + 0.28, v + Math.sin(a + q) * r * l), z + o]
    b.both(() => { b.tri(p(0, 1.1, 0.09), p(1.9, 0.95, -0.03), p(pi, 0.35, 0.03), c, 1.05, 0.85, 0.8); b.tri(p(0, 1.1, 0.09), p(pi, 0.35, 0.03), p(-1.9, 0.95, -0.03), c, 1.05, 0.8, 0.85) })
  }
  if (b.fine) for (const [u, v] of [[-0.7, h * 0.62], [0.9, h * 0.6], [0.35, h * 0.8]]) b.at(u, v, 0.2, () => b.lathe([[0, -0.3], [0.08, -0.16], [0.12, 0], [0.05, 0.08]], 5, 0x5b2f52))
}
// ------------------------------------------------------------ parapet, on top of any wall; and the paved walk behind the cap
const rail = (b, x0, x1, mitre = 0) => {
  const F = -0.04, B = -0.44, h = 0.95, c = 0.13, R = (z) => x1 + mitre * z, y = S.lip - 0.02
  for (const [z, s] of [[F, 1], [B, -1]]) flat(b, [[x0, y, z], [R(z), y, z], [R(z), h - c, z], [x0, h - c, z]], [0, 0, s], TUFA3)
  const n = b.fine ? Math.max(1, Math.round((x1 - x0) / 1.7)) : 1, f = F + 0.05, k = B - 0.05
  for (const i of range(n)) { const a = x0 + ((x1 - x0) * i) / n, e = (z) => (i === n - 1 ? R(z) : x0 + ((x1 - x0) * (i + 1)) / n), col = b.jit(i % 2 ? COPE : 0xcbb084, 0.05)
    flat(b, [[a, h, f], [e(f), h, f], [e(k), h, k], [a, h, k]], UP, col); if (!b.level) continue
    for (const [z, s] of [[f, 1], [k, -1]]) flat(b, [[a, h - c, z], [e(z), h - c, z], [e(z), h, z], [a, h, z]], [0, 0, s], col) }
}
const parapet = (l) => (b) => { rail(b, -l / 2, l / 2); for (const s of both) flat(b, [[s * l / 2, S.lip, -0.04], [s * l / 2, S.lip, -0.44], [s * l / 2, 0.95, -0.44], [s * l / 2, 0.95, -0.04]], [s, 0, 0], TUFA3) }
const parapetOut = (b) => { rail(b, -S.cap, 0, 1); b.at(0, 0, 0, () => b.at(0, 0, 0, () => rail(b, -S.cap, 0, 1), 0, [-1, 1, 1]), pi / 2) }
const parapetIn = (b) => { post(b, 0.2, -0.2, -S.lip + 0.02, 1.05, 0, 0.55) }
const ledge = (l) => (b) => { const X = l / 2, B = -S.cap - S.ledge
  pave(b, -X, X, B, -S.cap, Math.round(l / 1.25), 2, () => 0, [SLAB, 0xd2b98e, 0xe0cba0], { seed: l }); flat(b, [[-X, -1, B], [X, -1, B], [X, S.lift, B], [-X, S.lift, B]], [0, 0, -1], TUFA2)
  for (const s of both) flat(b, [[s * X, -1, B], [s * X, -1, -S.cap], [s * X, S.lift, -S.cap], [s * X, S.lift, B]], [s, 0, 0], TUFA2) }

const walls = Object.fromEntries(Object.entries(straight).flatMap(([k, { l, n }]) => { const kind = k.replace(/[\d_]+$/, ''), draw = { wall: wall(l, n), rough: wall(l, n, true), drain: drain(n), niche: niche(n), vine: vine(n) }[kind]; return draw ? [[k, { w: l, d: S.cap, h: tall(n), draw }]] : [] }))
const corners = Object.fromEntries(HIGH.flatMap((n) => [[`out_${n}`, { w: 1.8, d: 1.8, h: tall(n), draw: outer(n) }], [`in_${n}`, { w: 1.8, d: 1.8, h: tall(n), draw: inner(n) }], [`pier_${n}`, { w: 1, d: 2.08, h: tall(n), draw: pier(n) }]]))
export default {
  id: 'scalae', kind: 'street', name: 'Scalae', sub: 'Stairs, ramps and terrace walls, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Cicero, 63 BC: Rome lies on hills and in valleys, with poor streets and very narrow alleys. In 174 BC the slope up to the Capitol was paved in basalt.' },
    { kind: 'known', text: 'A stair of a hundred steps climbed the Capitoline by the Tarpeian rock, says Tacitus. The Gemonian stairs are not named before Tiberius, so they are not here.' },
    { kind: 'known', text: 'Walls of squared tufa, or of rough stones set in mortar: opus incertum, common until about the middle of the first century BC.' },
    { kind: 'likely', text: 'Wet earth bursts a wall, Vitruvius warns, and asks for thick walls and buttresses. The piers follow him; the drains are a guess.' },
    { kind: 'guessed', text: 'The sizes of the steps, the low side walls, the posts, the planted wall tops and the little gods in their niche. No measured street stair of this date was found.' },
  ],
  pieces: {
    ...Object.fromEntries(Object.entries(flights).map(([k, f]) => [k, { w: f.w + 0.8, d: f.d, h: f.h, ground: 0, draw: flight(f) }])),
    ...Object.fromEntries(Object.entries(landings).map(([k, f]) => [k, { w: f.w + 0.8, d: f.d, ground: 0, draw: landing(f) }])),
    post: { ground: 0, w: 0.62, d: 0.62, draw: (b) => post(b, 0, 0, S.foot) },
    ...walls, ...corners,
    ...Object.fromEntries(LONG.flatMap((l) => [[`parapet${l}`, { w: l, d: 0.5, draw: parapet(l) }], [`ledge${l}`, { w: l, d: 1.6, ground: 0, draw: ledge(l) }]])), parapetOut: { draw: parapetOut }, parapetIn: { draw: parapetIn },
  },
}
