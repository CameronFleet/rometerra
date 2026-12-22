// Shared parts of Rome's theatres (Pompey, Marcellus, Balbus): the curved outer wall, rows of seats with their stairs, the gallery at the top, masks, players and chairs. Runs in Node only.
// FRAME. The middle of the floor before the stage is the origin. Seats lie towards +z, the stage towards -z. Angles: 0 is the middle stair (+z), growing towards +x; the ends of the seats are at -pi / 2 and pi / 2.
//   Put a whole theatre in the city with b.at(x, y, z, () => ..., yaw): yaw turns the seats' side from +z. Lamps ignore b.at: give those in model coordinates.
// FROM OUTSIDE a round wall runs in bays, [angle at its left end, angle at its right end], left to right as you look at it: `outer(bays, R)` gives the points, `storey` draws one row of arches.
// FROM INSIDE everything is made of rings: `ring` for one profile, `seating` for rows with gaps, `steps` for the stairs between the blocks.
import { C, P, dim, mix } from './parts.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round, asin, hypot } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
export const pt = (a, r, y) => [r * sin(a), y, r * cos(a)]
export const baysOf = (n, a, z) => range(n).map((i) => [a + ((z - a) * i) / n, a + ((z - a) * (i + 1)) / n])
// Stand something on a circle, looking out (or, with turn = pi, in).
export const stand = (b, a, r, y, fn, turn = 0, s = 1) => { const p = pt(a, r, y); b.at(p[0], p[1], p[2], fn, a + turn, s) }
// ---- the outer wall. at(i, u, y, d): bay i, u from 0 (left) to 1, height, depth behind the face. off(i, o, y, d): the same, o metres from the bay's middle.
export function outer(bays, R) {
  const at = (i, u, y, d = 0) => { const p = pt(bays[i][0], R - d, y), q = pt(bays[i][1], R - d, y); return [p[0] + (q[0] - p[0]) * u, y, p[2] + (q[2] - p[2]) * u] }
  const wide = (i, d = 0) => 2 * (R - d) * sin((bays[i][1] - bays[i][0]) / 2), off = (i, o, y, d = 0) => at(i, 0.5 + o / wide(i, d), y, d)
  return { bays, R, at, off, wide, n: bays.length, mid: (i) => (bays[i][0] + bays[i][1]) / 2, all: (fn) => { for (let i = 0; i < bays.length; i++) fn(i) } }
}
// A moulding round the wall: profile [[out, y, shade?], ...] from low to high.
export function band(b, w, profile, colors, { step = 1 } = {}) {
  if (profile[0][0] > 0) profile = [[0, profile[0][1], profile[0][2]], ...profile.slice(1)] // it starts on the wall itself, or a hairline of sky shows below it
  const c = (j) => (Array.isArray(colors) && (Array.isArray(colors[0]) || colors[0] > 9) ? colors[j % colors.length] : colors)
  for (let j = 0; j < profile.length - 1; j++) { const [o, y, k = 1] = profile[j], [O, Y, K = 1] = profile[j + 1]; for (let i = 0; i < w.n; i += step) { const e = min(w.n - 1, i + step - 1); b.quad(w.at(i, 0, y, -o), w.at(e, 1, y, -o), w.at(e, 1, Y, -O), w.at(i, 0, Y, -O), c(j), k, k, K, K) } }
}
// Closes the open end of a moulding: bay i, u = 0 for its left end, 1 for its right.
export function cap(b, w, i, u, profile, color) { const y0 = profile[0][1], h = w.at(i, u, y0); for (let j = 1; j < profile.length - 1; j++) { const p = w.at(i, u, profile[j][1], -profile[j][0]), q = w.at(i, u, profile[j + 1][1], -profile[j + 1][0]); b.tri(...(u ? [h, p, q] : [h, q, p]), color) } }
// One bay of an arcade from y0 to y1: the wall round the arch, its ring of stones, the way through it `thick` deep. back: a wall behind, that far in, in this colour.
export function arch(b, w, i, { y0, y1, sill = y0, crown, half, thick = 1.6, wall, ring = wall, inner = wall, floor, back, backColor = P.inside, glow = 0, raised = 0.07, n = 8 }) {
  const { off } = w, g = w.wide(i) / 2, sp = crown - half, q = (l, r, y, Y, d, c, ...k) => b.quad(off(i, l, y, d), off(i, r, y, d), off(i, r, Y, d), off(i, l, Y, d), c, ...k)
  if (!b.level) { // far: a plain wall with a dark arch on it
    q(-g, g, y0, y1, 0, wall, 0.9, 0.9, 1, 1); b.lit(glow, () => { b.quad(off(i, -half, sill, -0.05), off(i, half, sill, -0.05), off(i, half, sp + half * 0.3, -0.05), off(i, -half, sp + half * 0.3, -0.05), backColor); b.quad(off(i, -half, sp + half * 0.3, -0.05), off(i, half, sp + half * 0.3, -0.05), off(i, half * 0.45, crown, -0.05), off(i, -half * 0.45, crown, -0.05), backColor) }); return
  }
  q(-g, -half, y0, y1, 0, wall, 0.92, 0.92, 1, 1); q(half, g, y0, y1, 0, wall, 0.92, 0.92, 1, 1); if (sill > y0 + 0.01) q(-half, half, y0, sill, 0, wall)
  const A = (k) => pi - (pi * k) / n, X = (k, r = half) => cos(A(k)) * r, Y = (k, r = half) => sp + sin(A(k)) * r
  for (let k = 0; k < n; k++) {
    b.quad(off(i, X(k), Y(k)), off(i, X(k + 1), Y(k + 1)), off(i, X(k + 1), y1), off(i, X(k), y1), wall)
    b.quad(off(i, X(k), Y(k), thick), off(i, X(k + 1), Y(k + 1), thick), off(i, X(k + 1), Y(k + 1), -raised), off(i, X(k), Y(k), -raised), inner, 0.7, 0.7, 0.95, 0.95)
    const t = half + 0.25, c = b.jit(ring, 0.05); b.quad(off(i, X(k), Y(k), -raised), off(i, X(k + 1), Y(k + 1), -raised), off(i, X(k + 1, t), Y(k + 1, t), -raised), off(i, X(k, t), Y(k, t), -raised), c)
  }
  b.quad(off(i, -half, sill, 0), off(i, -half, sill, thick), off(i, -half, sp, thick), off(i, -half, sp, 0), inner, 1, 0.75, 0.75, 1); b.quad(off(i, half, sill, thick), off(i, half, sill, 0), off(i, half, sp, 0), off(i, half, sp, thick), inner, 0.75, 1, 1, 0.75)
  if (floor !== undefined) b.quad(off(i, -half, sill, 0), off(i, half, sill, 0), off(i, half, sill, back ?? thick), off(i, -half, sill, back ?? thick), floor)
  if (back !== undefined) b.lit(glow, () => b.quad(w.at(i, 0, sill, back), w.at(i, 1, sill, back), w.at(i, 1, y1, back), w.at(i, 0, y1, back), backColor, 0.85, 0.85, 0.6, 0.6))
}
// Half a column standing against a wall, looking +z, from the ground of its storey: order 0 Tuscan, 1 Ionic, 2 Corinthian. About 45 triangles.
export function halfColumn(b, h, r, order, { stone, white = stone, n = 5 } = {}) {
  const cap = [0.42, 0.42, 0.72][order], foot = 0.42, A = [-pi / 2, pi / 2], q = r * 0.86
  if (!b.level) return b.quad([-r, 0, r * 0.7], [r, 0, r * 0.7], [r * 0.9, h, r * 0.7], [-r * 0.9, h, r * 0.7], white)
  b.box(0, 0, r * 0.35, r * 2.7, foot * 0.45, r * 2.1, stone, 'flrt'); if (n > 4) b.lathe([[r * 1.28, foot * 0.45, 0.8], [r * 1.02, foot, 0.75]], n, white, ...A)
  b.lathe([[r, n > 4 ? foot : foot * 0.45, 0.88], [q, h - cap]], n, b.jit(white, 0.03), ...A)
  if (order < 2) { b.lathe([[q * 1.02, h - cap, 0.7], [q * 1.45, h - 0.18]], n, white, ...A); if (order) for (const s of [-1, 1]) b.at(s * r * 1.05, h - 0.3, r * 0.98, () => b.lathe([[r * 0.5, -r * 0.7, 0.7], [r * 0.5, 0], [0, 0, 0.5]], 5, [stone, white]), 0, 1, pi / 2) }
  else b.lathe([[q * 1.04, h - cap, 0.6], [q * 1.4, h - cap * 0.55], [q * 1.12, h - cap * 0.52, 0.6], [q * 1.75, h - 0.14]], n, [white, dim(stone, 0.8), white], ...A)
  b.box(0, h - 0.18, r * 0.4, r * 2.8, 0.18, r * 2.2, white, 'flrd')
}
// ---- inside: rings seen from the stage. profile [[r, y, shade?], ...]; from, to: angles.
export function ring(b, profile, colors, from = -pi / 2, to = pi / 2, { step = 0.08, vary = 0, out = false } = {}) {
  const n = max(1, round((to - from) / (b.level === 2 ? step : step * 3.2))), c = (j) => (Array.isArray(colors) && (Array.isArray(colors[0]) || colors[0] > 9) ? colors[j % colors.length] : colors)
  for (let j = 0; j < profile.length - 1; j++) { const [r, y, k = 1] = profile[j], [R, Y, K = 1] = profile[j + 1]; for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / n, z = from + ((to - from) * (i + 1)) / n, q = vary ? b.jit(c(j), vary) : c(j); if (out) b.quad(pt(a, r, y), pt(z, r, y), pt(z, R, Y), pt(a, R, Y), q, k, k, K, K); else b.quad(pt(z, r, y), pt(a, r, y), pt(a, R, Y), pt(z, R, Y), q, k, k, K, K) } }
}
// Gaps in a ring of radius r: [angle, half width in metres] or, for straight things that cross it, { straight: half width }. Returns the stretches left between from and to.
export function left(r, gaps, from = -pi / 2, to = pi / 2) {
  let out = [[from, to]]
  for (const g of gaps) { const [p, q] = g.straight ? [-asin(min(1, g.straight / r)), asin(min(1, g.straight / r))] : [g[0] - g[1] / r, g[0] + g[1] / r]; out = out.flatMap(([a, z]) => (q <= a || p >= z ? [[a, z]] : [[a, p], [q, z]].filter(([c, d]) => d - c > 0.004))) }
  return out
}
// Rows of seats: r and y of the first row's front edge, rows, deep, rise. gaps(row, r) as for `left`. colors: [front, top]. first: height of the front of row 0.
export function seating(b, { r, y, rows, deep, rise, gaps = () => [], colors, first = rise, step = 0.08, vary = 0.025, from, to }) {
  for (let k = 0; k < rows; k++) { const q = r + deep * k, h = y + rise * k; for (const [a, z] of left(q + deep / 2, gaps(k, q), from, to)) ring(b, [[q, h - (k ? rise : first), 0.66], [q, h], [q + deep + 0.04, h, 0.82]], colors, a, z, { step, vary }) }
}
// A flight between two blocks: two steps to a row, half wide on each side of angle a. Lies on the rows, or fills a gap in them.
export function steps(b, a, { r, y, rows, deep, rise, from = 0 }, half, color, sides = dim(color, 0.75)) {
  if (b.level < 2) return
  const m = (o, h, q) => { const p = pt(a, q, h); return [p[0] + cos(a) * o, h, p[2] - sin(a) * o] }
  for (let k = from; k < rows; k++) for (const e of [0, 1]) { const q = r + deep * (k + e / 2), h = y + rise * (k + e / 2), z = q + deep / 2 + 0.03, lo = h - rise / 2 - (e ? 0 : 0.02), up = h + 0.03
    b.quad(m(half, lo, q), m(-half, lo, q), m(-half, up, q), m(half, up, q), sides); b.quad(m(half, up, q), m(-half, up, q), m(-half, up, z), m(half, up, z), b.jit(color, 0.03))
    if (e) for (const s of [-1, 1]) { const p = [m(s * half, lo, q), m(s * half, lo, z), m(s * half, up, z), m(s * half, up, q)]; b.quad(...(s > 0 ? p.reverse() : p), sides) } }
}
// Where a stair from below comes out among the seats: walls on three sides, a dark door at the back. deep: rows cut; floor: height of the walk it opens on.
export function mouth(b, a, { r, y, deep, rise }, cut, half, floor, { wall, rail, door = 0x3a211a, high = 2.3 } = {}) {
  const m = (o, h, q) => { const p = pt(a, q, h); return [p[0] + cos(a) * o, h, p[2] - sin(a) * o] }, R = r + deep * cut, top = (q) => y + rise * ((q - r) / deep) + 0.62, t = 0.22
  for (const s of [-1, 1]) {
    const f = (l, k) => b.quad(...(s < 0 ? l : [l[1], l[0], l[3], l[2]]), k, 0.8, 0.8, 1, 1), i = s * half, o = s * (half + t)
    f([m(i, floor, R), m(i, floor, r), m(i, top(r), r), m(i, top(R), R)], wall); f([m(o, y - 0.4, r), m(o, top(R) - 1, R), m(o, top(R), R + t), m(o, top(r), r)], wall)
    f([m(i, top(R), R), m(i, top(r), r), m(o, top(r), r), m(o, top(R), R + t)], rail); f([m(i, floor, r), m(o, floor, r), m(o, top(r), r), m(i, top(r), r)], wall)
  }
  b.quad(m(half, floor, R), m(-half, floor, R), m(-half, top(R), R), m(half, top(R), R), wall, 0.7, 0.7); b.quad(m(half + t, top(R), R), m(-half - t, top(R), R), m(-half - t, top(R), R + t), m(half + t, top(R), R + t), rail); b.quad(m(-half - t, top(R) - 0.7, R + t), m(half + t, top(R) - 0.7, R + t), m(half + t, top(R), R + t), m(-half - t, top(R), R + t), wall)
  b.quad(m(half, floor + 0.015, r - 0.05), m(-half, floor + 0.015, r - 0.05), m(-half, floor + 0.015, R), m(half, floor + 0.015, R), wall, 1, 1, 0.7, 0.7)
  const w = half * 0.66; b.lit(1.3, () => b.quad(m(w, floor, R - 0.04), m(-w, floor, R - 0.04), m(-w, floor + high, R - 0.04), m(w, floor + high, R - 0.04), door)); b.quad(m(w + 0.18, floor + high, R - 0.07), m(-w - 0.18, floor + high, R - 0.07), m(-w - 0.18, floor + high + 0.2, R - 0.07), m(w + 0.18, floor + high + 0.2, R - 0.07), rail)
}
// ---- free-standing plain column for long rows: base, shaft, spreading capital, slab. About 60 triangles; slim: 44.
export function post(b, h, r, { stone, white = stone, n = 7, cap = 0.34, foot = 0.24, slim = false } = {}) {
  if (!b.level) return b.lathe([[r, 0], [r * 0.9, h]], 3, stone, 0, tau, pi / 3)
  b.box(0, 0, 0, r * 2.6, foot * 0.55, r * 2.6, white, 'fblrt'); b.lathe(slim ? [[r * 1.04, foot * 0.55, 0.8], [r * 0.86, h - cap]] : [[r * 1.22, foot * 0.55, 0.75], [r, foot + 0.05, 0.9], [r * 0.86, h - cap]], n, slim ? b.jit(stone, 0.035) : [white, b.jit(stone, 0.035)])
  b.lathe([[r * 0.9, h - cap, 0.72], [r * 1.3, h - 0.15]], n, white); b.box(0, h - 0.15, 0, r * 2.75, 0.15, r * 2.75, white, 'fblrd')
}
// ---- the show. All look +z, feet on y = 0.
// A mask, 1 tall, its back open. sad or laughing: 'tragic', 'comic', 'satyr'.
export function mask(b, kind = 'tragic', { skin = 0xe9b48c, hair = 0x5a2f1c, dark = 0x2a1511 } = {}) {
  const f = (l, c, z = 0.3) => { const m = [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length]; for (let i = 0; i < l.length; i++) { const p = l[i], q = l[(i + 1) % l.length]; b.tri([m[0], m[1], z + 0.02], [p[0], p[1], z], [q[0], q[1], z], c) } }
  const O = [[0.36, 0.3], [0.38, 0.62], [0.26, 0.86], [-0.26, 0.86], [-0.38, 0.62], [-0.36, 0.3], [-0.2, 0.04], [0.2, 0.04]], sad = kind === 'tragic' ? 1 : -1
  b.relief(O.map(([x, y]) => [x * 1.12, (y - 0.45) * 1.08 + 0.45]), 0.22, hair, 0.86, 0.7); b.at(0, 0, 0.02, () => b.relief(O, 0.26, skin, 0.7, 0.75))
  for (const s of [-1, 1]) { f(s > 0 ? [[0.08, 0.56], [0.24, 0.56 - 0.05 * sad], [0.22, 0.66 - 0.06 * sad], [0.09, 0.66]] : [[-0.24, 0.56 - 0.05 * sad], [-0.08, 0.56], [-0.09, 0.66], [-0.22, 0.66 - 0.06 * sad]], dark); f(s > 0 ? [[0.07, 0.7 + 0.05 * sad], [0.27, 0.7 - 0.05 * sad], [0.27, 0.76 - 0.05 * sad], [0.07, 0.76 + 0.05 * sad]] : [[-0.27, 0.7 - 0.05 * sad], [-0.07, 0.7 + 0.05 * sad], [-0.07, 0.76 + 0.05 * sad], [-0.27, 0.76 - 0.05 * sad]], hair, 0.31) }
  b.tri([-0.06, 0.42, 0.3], [0.06, 0.42, 0.3], [0, 0.62, 0.32], dim(skin, 0.85)); b.tri([0.06, 0.42, 0.3], [-0.06, 0.42, 0.3], [0, 0.44, 0.42], dim(skin, 0.7))
  f(sad > 0 ? [[-0.2, 0.14], [0.2, 0.14], [0.13, 0.34], [-0.13, 0.34]] : [[-0.1, 0.13], [0.1, 0.13], [0.22, 0.33], [-0.22, 0.33]], dark)
  b.box(0, 0.84, 0, 0.72, kind === 'tragic' ? 0.24 : 0.1, 0.3, hair, 'flrt') // the high front of hair of the tragic mask
}
// A small flat mask for a wall or a keystone, 0.95 tall, 24 triangles.
export function faceMask(b, kind = 'tragic') {
  const skin = kind === 'satyr' ? 0xb8643e : 0xf0c79c, hair = kind === 'satyr' ? 0x3f6a3a : 0x7a3f22, dark = 0x2a1511, sad = kind === 'tragic', O = [[0.4, 0.28], [0.4, 0.95], [-0.4, 0.95], [-0.4, 0.28], [-0.18, 0], [0.18, 0]]
  b.relief(O, 0.16, hair, 0.94, 0.7); const F = [[0.3, 0.3], [0.29, 0.7], [-0.29, 0.7], [-0.3, 0.3], [-0.14, 0.07], [0.14, 0.07]].map(([x, y]) => [x, y, 0.2]); for (let i = 1; i < 5; i++) b.tri(F[0], F[i], F[i + 1], skin)
  for (const s of [-1, 1]) { const e = [[s * 0.06, 0.5], [s * 0.24, sad ? 0.46 : 0.5], [s * 0.15, 0.63]].map(([x, y]) => [x, y, 0.235]); b.tri(...(s > 0 ? e : e.reverse()), dark) }
  const m = (sad ? [[-0.17, 0.16], [0.17, 0.16], [0.1, 0.34], [-0.1, 0.34]] : [[-0.08, 0.15], [0.08, 0.15], [0.19, 0.35], [-0.19, 0.35]]).map(([x, y]) => [x, y, 0.235]); b.quad(...m, dark)
}
// A masked player, about 2.3 tall. pose: 0 one arm out, 1 both raised, 2 arms low.
export function player(b, { robe, cloak, trim = 0xe8b04a, kind = 'tragic', skin = 0xc98a5c, hair, pose = 0, high = 0.16 } = {}) {
  if (high) for (const s of [-1, 1]) b.box(s * 0.16, 0, 0.12, 0.24, high, 0.42, 0x5b2f1c, 'fblr')
  b.at(0, high, 0, () => {
    const n = 8; for (let i = 0; i < n; i++) b.at(0, 0, 0, () => b.lathe([[0.46, 0, 0.6], [0.34, 0.8], [0.4, 1.25], [0.15, 1.52]], 1, i % 2 ? robe : dim(robe, 0.82), (i * tau) / n, ((i + 1) * tau) / n), 0, [1, 1, 0.75])
    b.at(0, 0, 0, () => b.lathe([[0.47, 0.02], [0.455, 0.14]], n, trim), 0, [1, 1, 0.76]); b.limb([-0.34, 0.72, 0.2], [0.3, 1.42, 0.1], 0.1, 0.11, cloak, 5, false); b.both(() => b.quad([-0.4, 0.12, -0.34], [0.4, 0.12, -0.34], [0.32, 1.45, -0.26], [-0.32, 1.45, -0.26], cloak, 0.75, 0.75, 1, 1))
    const arm = (s, e, h) => { b.limb([s * 0.34, 1.36, 0], e, 0.13, 0.12, robe, 5, false); b.limb(e, h, 0.085, 0.07, skin, 5) }
    if (pose === 1) { arm(1, [0.66, 1.6, 0.12], [0.62, 2.0, 0.24]); arm(-1, [-0.66, 1.6, 0.12], [-0.62, 2.0, 0.24]) } else { arm(1, [0.7, 1.3, 0.2], pose ? [0.5, 0.95, 0.42] : [0.98, 1.55, 0.45]); arm(-1, [-0.56, 1.02, 0.15], [-0.3, 1.0, 0.48]) }
    b.limb([0, 1.45, 0], [0, 1.62, 0.02], 0.1, 0.1, skin, 5, false); b.at(0, 1.56, -0.06, () => mask(b, kind, { hair }), 0, 0.74); b.box(0, 1.62, -0.12, 0.46, 0.5, 0.16, hair ?? 0x5a2f1c, 'blrt')
  })
}
// A plain-faced performer in a short dress: 'piper' with two pipes, 'dancer' in mid step.
export function performer(b, what, { robe, cloak = robe, skin = 0xc98a5c, hair = 0x3a2119 } = {}) {
  const dance = what === 'dancer'
  if (dance) { b.limb([0.1, 0.72, 0], [0.12, 0, 0.02], 0.1, 0.07, skin, 5); b.limb([-0.1, 0.72, 0.05], [-0.2, 0.42, 0.42], 0.11, 0.08, skin, 5, false); b.limb([-0.2, 0.42, 0.42], [-0.22, 0.1, 0.12], 0.08, 0.055, skin, 5) } else for (const s of [-1, 1]) b.box(s * 0.14, 0, 0.08, 0.2, 0.1, 0.36, 0x7a4a2c, 'fblrt')
  const f = dance ? [[0.52, 0.42, 0.65], [0.26, 0.95], [0.32, 1.3], [0.12, 1.52]] : [[0.42, 0.06, 0.65], [0.3, 0.85], [0.36, 1.28], [0.13, 1.52]]; for (let i = 0; i < 8; i++) b.at(0, 0, 0, () => b.lathe(f, 1, i % 2 ? robe : dim(robe, 0.8), (i * tau) / 8, ((i + 1) * tau) / 8), 0, [1, 1, 0.78]); b.limb([-0.28, 0.9, 0.18], [0.26, 1.4, 0.08], 0.07, 0.07, cloak, 4, false)
  const arm = (s, e, h) => { b.limb([s * 0.3, 1.36, 0], e, 0.1, 0.085, skin, 5, false); b.limb(e, h, 0.08, 0.06, skin, 5) }
  if (dance) { arm(1, [0.6, 1.55, 0.05], [0.42, 1.98, 0.1]); arm(-1, [-0.62, 1.3, 0.1], [-0.95, 1.5, 0.2]); b.both(() => { b.quad([0.42, 1.98, 0.1], [0.0, 2.3, -0.2], [-0.6, 2.0, -0.35], [-0.95, 1.5, 0.2], cloak); b.quad([0.42, 1.98, 0.1], [0.3, 1.8, -0.2], [-0.5, 1.7, -0.4], [-0.6, 2.0, -0.35], dim(cloak, 0.85)) }) } // a veil over her head
  else { arm(1, [0.46, 1.2, 0.3], [0.14, 1.42, 0.62]); arm(-1, [-0.46, 1.2, 0.3], [-0.14, 1.42, 0.62]); for (const s of [-1, 1]) b.limb([s * 0.03, 1.66, 0.24], [s * 0.26, 1.18, 0.98], 0.028, 0.045, 0xe8d3a0, 5) }
  b.limb([0, 1.46, 0], [0, 1.6, 0.02], 0.09, 0.09, skin, 5, false); b.lathe([[0.13, 1.54, 0.8], [0.23, 1.66], [0.22, 1.9], [0.12, 2.0]], 7, skin); b.lathe([[0.245, 1.8, 0.8], [0.26, 1.94], [0, 2.08]], 7, hair); b.box(0, 1.58, -0.18, 0.36, 0.36, 0.12, hair, 'blr'); for (const s of [-1, 1]) b.box(s * 0.08, 1.74, 0.205, 0.05, 0.07, 0.03, 0x2a1511, 'f')
}
export function mule(b, coat = 0x8a6a52, load = 0) { // looking +z, 1.6 at the shoulder, with packs
  const d = dim(coat, 0.75); b.at(0, 1.15, 0, () => b.lathe([[0, -0.85], [0.3, -0.72], [0.36, -0.2], [0.34, 0.4], [0.24, 0.75], [0, 0.85]], 7, coat), 0, 1, pi / 2)
  for (const [z, k] of [[-0.55, 0.05], [0.52, -0.06]]) for (const s of [-1, 1]) { b.limb([s * 0.17, 1.05, z], [s * 0.18, 0.5, z + s * k], 0.13, 0.065, coat, 5, false); b.limb([s * 0.18, 0.5, z + s * k], [s * 0.18, 0, z + s * k * 1.5], 0.06, 0.075, d, 5, false) }
  b.limb([0, 1.3, 0.62], [0, 1.78, 0.98], 0.22, 0.14, coat, 6, false); b.limb([0, 1.86, 0.92], [0, 1.56, 1.42], 0.16, 0.095, coat, 6); for (const s of [-1, 1]) { b.limb([s * 0.07, 1.92, 0.92], [s * 0.17, 2.3, 0.86], 0.06, 0.02, d, 4, false); b.box(s * 0.135, 1.76, 1.08, 0.04, 0.06, 0.06, 0x20120e) } b.limb([0, 1.2, -0.8], [0, 0.6, -0.95], 0.05, 0.03, d, 4, false)
  for (const s of [-1, 1]) { b.box(s * 0.5, 0.82, -0.02, 0.36, 0.62, 0.86, load ? 0xb8432f : 0xd8b67c, 'fblrtd'); b.box(s * 0.5, 1.05, -0.02, 0.39, 0.08, 0.9, 0x5b2f1c, 'fblr') } b.box(0, 1.44, -0.02, 1.0, 0.1, 0.9, 0x7c2320, 'fblrt')
}
// A magistrate's folding chair, 0.45 high.
export function foldingChair(b, seat = 0xa8301f, frame = 0xe6d2a4) { b.both(() => { for (const s of [-1, 1]) for (const e of [-1, 1]) { const x = s * (0.27 + e * 0.015); b.quad([x, 0, -e * 0.24], [x, 0, -e * 0.16], [x, 0.4, e * 0.24], [x, 0.4, e * 0.16], frame) } }); b.box(0, 0.39, 0, 0.66, 0.08, 0.52, seat, 'fblrt') }
