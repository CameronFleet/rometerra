// Shared parts of the great imperial baths: water, stone rims, cross vaults, half-round windows, mosaic floors, steam, granite tubs, and bathers.
// Runs in Node only. Wall maps are those of kit/forum.js: (u, v, h) => [x, y, z]. Everything takes named numbers; colours have defaults that fit the house look.
//   crossVault(b, { x0, x1, z0, z1, spring, rise, ... })   one bay; its four webs meet in clean creases. Springs from the corners; the arches at the four sides are half circles (rise = half the span) or flatter.
//   halfWindow(b, map, r, spring, ...)                     the half-round window under such an arch, with two uprights (a "thermal window")
//   water(b, x0, x1, z0, z1, y, ...)                       a sheet of water that reads as water: pale at the edge, deep in the middle, bars of light. Nobody may walk on it: leave it out of `floor`.
//   rim(b, x0, x1, z0, z1, y0, y1, ...)                    a stone edge round it
//   scales / waves / discs (b, map, u0, u1, v0, v1, ...)   the three mosaic patterns of the Baths of Caracalla, on an `onto` map
//   athlete(b, map, u, v, high, ...), bust(...)            pictures for a mosaic, flat
//   cloud(b, x, y, z, s, ...)                              a puff of steam, 20 to 40 triangles, matt and solid (no see-through), so keep it at the walls and over water
//   bather(b, x, y, z, yaw, { pose, dress, c, ... })       somebody 2.2 m tall, always clothed. About 150 triangles; 90 in water
import { C, P, dim, mix, bar } from './parts.js'
import { STONE, pane, onto, marbled, faceTo } from './forum.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round, hypot } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [-1, 1]
export const fleck = (a, c = 0) => { const s = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return s - Math.floor(s) }
export const WATER = { edge: 0x8bd8d0, mid: 0x55bfc4, deep: 0x38a5b2, shine: 0xbfeee6, foam: 0xe4f7ee }
export const HOT = { edge: 0x8ccfc4, mid: 0x5cb8b4, deep: 0x3d9fa3, shine: 0xd8f4e8, foam: 0xf0fbf4 }
// ---------------------------------------------------------------- water
export function water(b, x0, x1, z0, z1, y, { tone = WATER, waves = 6, edge = 0.9, seed = 1, glow = 0.5 } = {}) {
  const w = x1 - x0, d = z1 - z0, e = min(edge, w * 0.28, d * 0.28), q = (a, c, f, g, col) => b.quad([a, y, g], [c, y, g], [c, y, f], [a, y, f], col)
  b.lit(glow, () => {
    if (!b.level) return q(x0, x1, z0, z1, tone.mid)
    q(x0, x1, z0, z0 + e, tone.edge); q(x0, x1, z1 - e, z1, tone.edge); q(x0, x0 + e, z0 + e, z1 - e, tone.edge); q(x1 - e, x1, z0 + e, z1 - e, tone.edge)
    const A = x0 + e, B = x1 - e, E = z0 + e, H = z1 - e, m = e * 0.9, deep = B - A > 2.6 * m && H - E > 2.6 * m
    if (!deep) q(A, B, E, H, tone.mid)
    else { q(A, B, E, E + m, tone.mid); q(A, B, H - m, H, tone.mid); q(A, A + m, E + m, H - m, tone.mid); q(B - m, B, E + m, H - m, tone.mid); q(A + m, B - m, E + m, H - m, tone.deep) }
    if (b.level < 2) return
    for (let i = 0; i < waves; i++) { // bars of light, each bent in the middle
      const l = min(w * 0.3, 0.5 + 1.1 * fleck(i, seed)), u = x0 + l + 0.2 + (w - 2 * l - 0.4) * fleck(i, seed + 3), v = z0 + 0.25 + (d - 0.5) * ((i + 0.5) / waves), k = 0.05 + 0.05 * fleck(i, seed + 5), h = y + 0.014, o = 0.12 * (fleck(i, seed + 7) - 0.5)
      b.tri([u - l, h, v], [u, h, v + k + o], [u, h, v - k + o], tone.shine); b.tri([u, h, v + k + o], [u + l, h, v], [u, h, v - k + o], tone.shine)
    }
  })
}
// Rings on the water round somebody who stands in it.
export function ripple(b, x, y, z, r = 0.62, tone = WATER) { if (b.level < 2) return; b.lit(0.3, () => b.at(x, y + 0.016, z, () => { for (let i = 0; i < 9; i++) { if (i % 3 === 2) continue; const a = (i * tau) / 9, c = ((i + 1) * tau) / 9, P = (t, q) => [sin(t) * q, 0, cos(t) * q]; b.quad(P(a, r), P(c, r), P(c, r - 0.07), P(a, r - 0.07), tone.shine) } })) }
// Water falling from (u, v) of a wall map down to height y, `reach` out.
export function jet(b, map, u, v, y, { reach = 0.7, w = 0.09, spoutc = STONE.bronze, tone = WATER } = {}) {
  if (b.level < 2) return
  bar(b, map, u - 0.11, v, u + 0.11, v, 0.2, 0.3, spoutc)
  b.lit(0.4, () => b.both(() => { const f = (s, t) => map(u + s * w * (1 + 0.4 * t), v - 0.02 + (y - v) * t * t, 0.26 + (reach - 0.26) * t); for (let i = 0; i < 3; i++) b.quad(f(-1, (i + 1) / 3), f(1, (i + 1) / 3), f(1, i / 3), f(-1, i / 3), i === 2 ? tone.foam : tone.shine) }))
}
export function rim(b, x0, x1, z0, z1, y0, y1, { t = 0.36, color = STONE.luna, inner = STONE.cipollino, down = 0.4, band = null, sides = 'fblr' } = {}) {
  const A = x0 + t, B = x1 - t, E = z0 + t, H = z1 - t, top = (a, c, f, g) => b.quad([a, y1, g], [c, y1, g], [c, y1, f], [a, y1, f], color), w = x1 - x0, d = z1 - z0
  b.box((x0 + x1) / 2, y0, (z0 + z1) / 2, w, y1 - y0, d, color, sides)
  if (sides.includes('b')) top(x0, x1, z0, E); if (sides.includes('f')) top(x0, x1, H, z1); if (sides.includes('l')) top(x0, A, sides.includes('b') ? E : z0, sides.includes('f') ? H : z1); if (sides.includes('r')) top(B, x1, sides.includes('b') ? E : z0, sides.includes('f') ? H : z1)
  if (!b.level) return
  const wall = (p, q) => b.quad([p[0], y1 - down, p[1]], [q[0], y1 - down, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], inner, 0.75, 0.75, 1, 1)
  if (sides.includes('l')) wall([A, z1], [A, z0]); if (sides.includes('r')) wall([B, z0], [B, z1]); if (sides.includes('f')) wall([x1, H], [x0, H]); if (sides.includes('b')) wall([x0, E], [x1, E])
  if (band) { const y = y0 + (y1 - y0) * 0.3, h = (y1 - y0) * 0.36, k = 0.03; for (const [s, f] of [['f', () => b.quad([x0 + 0.1, y, z1 + k], [x1 - 0.1, y, z1 + k], [x1 - 0.1, y + h, z1 + k], [x0 + 0.1, y + h, z1 + k], band)], ['b', () => b.quad([x1 - 0.1, y, z0 - k], [x0 + 0.1, y, z0 - k], [x0 + 0.1, y + h, z0 - k], [x1 - 0.1, y + h, z0 - k], band)], ['l', () => b.quad([x0 - k, y, z0 + 0.1], [x0 - k, y, z1 - 0.1], [x0 - k, y + h, z1 - 0.1], [x0 - k, y + h, z0 + 0.1], band)], ['r', () => b.quad([x1 + k, y, z1 - 0.1], [x1 + k, y, z0 + 0.1], [x1 + k, y + h, z0 + 0.1], [x1 + k, y + h, z1 - 0.1], band)]]) if (sides.includes(s)) f() }
}
// ---------------------------------------------------------------- vaults and windows
// One bay of a cross vault. n: pieces round a web, m: pieces from crease to edge. panel(web, i, j) gives the colour of a sunk panel, or null for a plain field. rib: the gilt line along the creases.
export function crossVault(b, { x0, x1, z0, z1, spring, rise, n = 8, m = 3, field = STONE.ivory, panel = null, rib = STONE.gilt, boss = null } = {}) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, X = (x1 - x0) / 2, Z = (z1 - z0) / 2
  if (!b.level) { n = 4; m = 1 }
  // web w: 0 and 1 reach to +x and -x (their arch spans z), 2 and 3 to +z and -z
  const at = (w, f, s, lift = 0) => { const p = (f - 0.5) * pi, k = abs(sin(p)), t = k + (1 - k) * s, y = spring + rise * cos(p) - lift; return w === 0 ? [cx + X * t, y, cz - Z * sin(p)] : w === 1 ? [cx - X * t, y, cz + Z * sin(p)] : w === 2 ? [cx + X * sin(p), y, cz + Z * t] : [cx - X * sin(p), y, cz - Z * t] }
  for (let w = 0; w < 4; w++) for (let i = 0; i < n; i++) {
    const f0 = i / n, f1 = (i + 1) / n
    for (let j = 0; j < m; j++) {
      const s0 = j / m, s1 = (j + 1) / m, k = 0.74 + 0.26 * abs(sin((i + 0.5 - n / 2) * pi / n)), N = [at(w, f0, s0), at(w, f0, s1), at(w, f1, s1), at(w, f1, s0)], on = (a, c, o) => [0, 1, 2].map((d) => (N[0][d] * (1 - a) + N[3][d] * a) * (1 - c) + (N[1][d] * (1 - a) + N[2][d] * a) * c - (d === 1 ? o : 0)), q = (a, c, o) => [on(a, c, o), on(a, 1 - c, o), on(1 - a, 1 - c, o), on(1 - a, c, o)]
      b.quad(...q(0, 0, 0), b.jit(field, b.level ? 0.02 : 0), k, k, k, k)
      const c = b.level === 2 && panel && panel(w, i, j)
      const wide = hypot(...[0, 1, 2].map((d) => at(w, (f0 + f1) / 2, s1)[d] - at(w, (f0 + f1) / 2, s0)[d]))
      if (c && wide > 0.9) { b.quad(...q(0.16, 0.16, 0.05), c, 0.9, 0.9, 0.9, 0.9); if (boss) { const g = q(0.42, 0.42, 0.1); b.quad(...g, boss) } }
    }
  }
  if (b.level === 2 && rib) for (let w = 0; w < 2; w++) for (let i = 0; i < n; i++) { const A = at(w, i / n, 0, 0.05), B = at(w, (i + 1) / n, 0, 0.05), o = w ? -0.16 : 0.16; b.quad([A[0] + o, A[1], A[2]], [A[0] - o, A[1], A[2]], [B[0] - o, B[1], B[2]], [B[0] + o, B[1], B[2]], rib) }
}
// The half-round window: glass in a bronze grid, two marble uprights. Map u = 0 is its middle. `out`: how far the frame stands off the wall.
export function halfWindow(b, map, r, spring, { glass = 0xcfe9ea, frame = STONE.luna, grid = STONE.bronze, posts = 2, glow = 0.8, n = 12, out = 0.12, back = 0, squash = 1 } = {}) {
  const N = b.level === 2 ? n : b.level ? 6 : 4, Q = (a, q, h) => map(-cos(a) * q, spring + sin(a) * q * squash, h)
  b.lit(glow, () => { for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N, k = 0.82 + 0.26 * sin((a + c) / 2); b.tri(map(0, spring, back), Q(c, r, back), Q(a, r, back), glass, k * 1.02, k, k) } })
  if (!b.level) return
  for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N, t = r * 0.08 + 0.1; b.quad(Q(c, r, back + out), Q(a, r, back + out), Q(a, r + t, back + out), Q(c, r + t, back + out), b.jit(frame, 0.03)); b.quad(Q(a, r, back), Q(a, r, back + out), Q(c, r, back + out), Q(c, r, back), dim(frame, 0.7)) }
  const up = (u) => spring + sqrt(max(0, r * r - u * u)) * squash
  for (let i = 0; i < posts; i++) { const u = r * ((2 * (i + 1)) / (posts + 1) - 1); bar(b, map, u, spring, u, up(u), r * 0.09 + 0.12, back + out + 0.04, frame, back) }
  if (b.level < 2) return
  for (const t of [0.36, 0.68]) { const v = spring + r * t * squash, w = sqrt(1 - t * t) * r; bar(b, map, -w, v, w, v, 0.09, back + 0.05, grid, back) }
  for (let i = 0; i < 6; i++) { const u = r * ((2 * (i + 0.5)) / 6 - 1); if (abs(abs(u) - r / 3) < 0.05) continue; bar(b, map, u, spring, u, up(u), 0.07, back + 0.05, grid, back) }
}
// A tall window with a round head: u its middle, w wide, from v0 to the arch's top at v1.
export function archWindow(b, map, u, w, v0, v1, { glass = 0xcfe9ea, frame = STONE.luna, grid = STONE.bronze, glow = 0.8, out = 0.12, rows = 4, cols = 3, light = false } = {}) {
  if (light && b.level === 2) return lightWindow(b, map, u, w, v0, v1, { glass, frame, grid, glow, out })
  const r = w / 2, s = v1 - r, N = b.level === 2 ? 8 : 4, Q = (a, q, h) => map(u - cos(a) * q, s + sin(a) * q, h), t = 0.16 + w * 0.06
  b.lit(glow, () => { pane(b, map, u - r, u + r, v0, s, 0.04, glass, 0.9, 0.9, 1, 1); for (let i = 0; i < N; i++) b.tri(map(u, s, 0.04), Q(((i + 1) * pi) / N, r, 0.04), Q((i * pi) / N, r, 0.04), glass) })
  if (!b.level) return
  for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N; b.quad(Q(c, r, out), Q(a, r, out), Q(a, r + t, out), Q(c, r + t, out), frame) }
  for (const e of SIDES) bar(b, map, u + e * (r + t / 2), v0, u + e * (r + t / 2), s, t, out, frame)
  bar(b, map, u - r - t * 1.5, v0 - 0.12, u + r + t * 1.5, v0 - 0.12, 0.24, out + 0.12, frame)
  if (b.level < 2) return
  for (let i = 1; i < cols; i++) { const x = u - r + (w * i) / cols; pane(b, map, x - 0.05, x + 0.05, v0, s + sqrt(max(0, r * r - (x - u) ** 2)), 0.075, grid) }
  for (let j = 1; j <= rows; j++) { const y = v0 + ((s - v0) * j) / rows; pane(b, map, u - r, u + r, y - 0.05, y + 0.05, 0.085, grid) }
}
// The same in 26 triangles, for walls nobody stands next to: a flat frame, the glass on it, three painted bars and a sill.
export function lightWindow(b, map, u, w, v0, v1, { glass, frame, grid, glow = 0.8, out = 0.12 }) {
  const r = w / 2, t = 0.16 + w * 0.06, s = v1 - r, N = 5
  const shape = (R, y0, h, c) => { const p = [[-R, y0], [R, y0], ...range(N + 1).map((i) => [cos((i * pi) / N) * R, s + sin((i * pi) / N) * R])].map(([a, v]) => map(u + a, v, h)); for (let i = 1; i < p.length - 1; i++) if (i !== 1) b.tri(p[0], p[i], p[i + 1], c); b.tri(p[0], p[1], p[2], c) }
  shape(r + t, v0 - 0.1, out * 0.5, frame); b.lit(glow, () => shape(r, v0, out * 0.5 + 0.035, glass))
  pane(b, map, u - 0.06, u + 0.06, v0, v1 - 0.05, out * 0.5 + 0.06, grid); for (const k of [0.38, 0.78]) { const y = v0 + (s - v0) * k * 1.15; pane(b, map, u - r, u + r, y - 0.05, y + 0.05, out * 0.5 + 0.07, grid) }
  pane(b, map, u - r - t * 1.4, u + r + t * 1.4, v0 - 0.28, v0 - 0.04, out + 0.05, frame)
}
// ---------------------------------------------------------------- mosaics. Flat patterns, `h` over their ground. All maps: `onto` (u to +x, v to -z), or a wall.
// Fish scales: rows of round-headed scales, each `s` wide. colours run diagonally. keep(u, v) leaves some out.
export function scales(b, map, u0, u1, v0, v1, { s = 1, colors = [0x8a3f45, 0xe8c072, 0x4f7a62, 0xf4ead2], ground = 0xf4ead2, h = 0.012, keep } = {}) {
  pane(b, map, u0, u1, v0, v1, 0, ground); if (b.level < 2) return
  const nu = max(1, round((u1 - u0) / s)), nv = max(1, round((v1 - v0) / (s * 0.62))), U = (u1 - u0) / nu, V = (v1 - v0) / nv
  for (let j = nv - 1; j >= 0; j--) for (let i = 0; i < nu + (j % 2); i++) {
    const c = u0 + (i + (j % 2 ? 0 : 0.5)) * U, y = v0 + j * V, r = U * 0.5; if (keep && !keep(c, y + V / 2)) continue
    const p = [[-1, 0], [-0.8, 0.62], [0, 1], [0.8, 0.62], [1, 0]].map(([a, d]) => map(min(u1, max(u0, c + a * r)), y + d * V, h)), col = colors[(i + (j >> 1)) % colors.length], pale = colors[(i + (j >> 1) + 2) % colors.length]
    b.tri(p[0], p[2], p[1], col); b.tri(p[0], p[4], p[2], col); b.tri(p[4], p[3], p[2], col)
    if (pale !== col) { const q = [[-0.5, 0.14], [0.5, 0.14], [0, 0.6]].map(([a, d]) => map(min(u1, max(u0, c + a * r)), y + d * V, h * 2)); b.tri(...q, pale) }
  }
}
// Running waves of curved triangles, dark on pale by turns: two triangles each.
export function waves(b, map, u0, u1, v0, v1, { s = 1.1, dark = 0x3a3b40, pale = 0xf2ead8, h = 0.012 } = {}) {
  pane(b, map, u0, u1, v0, v1, 0, pale); if (b.level < 2) return
  const nu = max(1, round((u1 - u0) / s)), nv = max(1, round((v1 - v0) / (s * 0.6))), U = (u1 - u0) / nu, V = (v1 - v0) / nv
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = u0 + i * U, y = v0 + j * V, m = map(a + U * 0.52, y + V * 0.4, h); b.tri(map(a, y, h), map(a + U, y, h), m, dark); b.tri(map(a, y, h), m, map(a + U * 0.12, y + V, h), dark) }
}
// Discs set in a net, each of another stone, with a small square between.
export function discs(b, map, u0, u1, v0, v1, { s = 1.6, colors = [0x8a3f45, 0xe2a94c, 0xf2ead8, 0x4f7a62], ground = 0x5f7f6c, small = 0xf2ead8, h = 0.012, sides = 8 } = {}) {
  pane(b, map, u0, u1, v0, v1, 0, ground); if (b.level < 2) return
  const nu = max(1, round((u1 - u0) / s)), nv = max(1, round((v1 - v0) / s)), U = (u1 - u0) / nu, V = (v1 - v0) / nv
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = u0 + (i + 0.5) * U, y = v0 + (j + 0.5) * V, p = range(sides).map((k) => { const a = ((k + 0.5) * tau) / sides; return map(c + cos(a) * U * 0.46, y + sin(a) * V * 0.46, h) }), col = colors[(i + 2 * j) % colors.length]; for (let k = 1; k < sides - 1; k++) b.tri(p[0], p[k], p[k + 1], col); if (i && j) { const q = U * 0.13; b.quad(...[[q, 0], [0, q], [-q, 0], [0, -q]].map(([a, d]) => map(u0 + i * U + a, v0 + j * V + d, h)), small) } }
}
// A frame of two-coloured strand between pictures.
export function braid(b, map, u0, u1, v0, v1, t, { a = 0x7c2f36, c = 0xe8c072, h = 0.012, step = 0.7 } = {}) {
  const run = (p, q, r, s) => { const long = max(abs(q[0] - p[0]), abs(q[1] - p[1])), n = b.level === 2 ? max(1, round(long / step)) : 1; for (let i = 0; i < n; i++) { const m = (x, y, k) => map(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, h); b.quad(m(p, q, i / n), m(p, q, (i + 1) / n), m(s, r, (i + 1) / n), m(s, r, i / n), i % 2 ? c : a) } }
  run([u0, v0], [u1, v0], [u1 - t, v0 + t], [u0 + t, v0 + t]); run([u1, v0], [u1, v1], [u1 - t, v1 - t], [u1 - t, v0 + t]); run([u1, v1], [u0, v1], [u0 + t, v1 - t], [u1 - t, v1 - t]); run([u0, v1], [u0, v0], [u0 + t, v0 + t], [u0 + t, v1 - t])
}
// An athlete in stones, standing on (u, v), always in a loincloth. what: 'winner' (palm), 'boxer' (raised fists), 'discus', 'judge' (white cloak, staff).
export function athlete(b, map, u, v, high, { what = 'winner', skin = 0xb5714a, hair = 0x4a2a20, cloth = 0xf2ead8, h = 0.014, flip = 1 } = {}) {
  if (b.level < 2) return
  const p = (x, y, o = 0) => map(u + x * high * flip, v + y * high, h + o), q = (a, c, d, e, col, o = 0) => b.quad(p(...a, o), p(...c, o), p(...d, o), p(...e, o), col), dark = dim(skin, 0.74), limb = (x, y, X, Y, w, col, o = 0.004) => { const l = hypot(X - x, Y - y), m = (-(Y - y) / l) * w, n = ((X - x) / l) * w; q([x - m, y - n], [X - m, Y - n], [X + m, Y + n], [x + m, y + n], col, o) }
  if (what === 'judge') { q([-0.13, 0.04], [0.14, 0.04], [0.12, 0.8], [-0.11, 0.8], cloth); q([-0.02, 0.1], [0.06, 0.1], [0.12, 0.78], [0.02, 0.78], 0x9c3a3a, 0.004); limb(0.2, 0, 0.2, 0.9, 0.012, 0x7a4a2a) }
  else {
    limb(-0.05, 0.44, -0.11, 0.02, 0.045, dark); limb(0.05, 0.44, 0.12, 0.02, 0.048, skin); q([-0.1, 0.42], [0.1, 0.42], [0.15, 0.78], [-0.15, 0.78], skin); q([-0.115, 0.38], [0.115, 0.38], [0.1, 0.5], [-0.1, 0.5], cloth, 0.006)
    if (what === 'boxer') { limb(-0.13, 0.75, -0.24, 0.62, 0.034, skin); limb(-0.24, 0.62, -0.18, 0.84, 0.032, dark); limb(0.13, 0.75, 0.25, 0.68, 0.034, skin); limb(0.25, 0.68, 0.27, 0.88, 0.036, 0x7a4a2a) }
    else if (what === 'discus') { limb(-0.13, 0.75, -0.27, 0.6, 0.034, skin); limb(0.13, 0.75, 0.26, 0.86, 0.034, skin); const c = [0.29, 0.92]; q([c[0] - 0.08, c[1]], [c[0], c[1] - 0.08], [c[0] + 0.08, c[1]], [c[0], c[1] + 0.08], 0xd9a24a, 0.008) }
    else { limb(-0.13, 0.75, -0.2, 0.5, 0.034, skin); limb(0.13, 0.75, 0.23, 0.6, 0.034, skin); limb(0.24, 0.5, 0.3, 1.0, 0.03, 0x6f8a3c, 0.008); q([-0.27, 0.45], [-0.17, 0.4], [-0.13, 0.48], [-0.22, 0.54], 0xe2a94c, 0.008) }
  }
  q([-0.03, 0.78], [0.03, 0.78], [0.03, 0.85], [-0.03, 0.85], dark); q([-0.055, 0.84], [0.055, 0.84], [0.06, 0.94], [-0.06, 0.94], skin, 0.004); q([-0.065, 0.92], [0.065, 0.92], [0.045, 1.0], [-0.045, 1.0], hair, 0.006)
}
export function bust(b, map, u, v, high, { skin = 0xb5714a, hair = 0x4a2a20, cloth = null, beard = false, h = 0.014 } = {}) {
  if (b.level < 2) return
  const p = (x, y, o = 0) => map(u + x * high, v + y * high, h + o), q = (l, col, o = 0) => b.quad(...l.map((c) => p(...c, o)), col)
  q([[-0.42, 0], [0.42, 0], [0.34, 0.3], [-0.34, 0.3]], cloth ?? skin); q([[-0.1, 0.26], [0.1, 0.26], [0.1, 0.44], [-0.1, 0.44]], dim(skin, 0.75), 0.003); q([[-0.17, 0.4], [0.17, 0.4], [0.2, 0.78], [-0.2, 0.78]], skin, 0.005); q([[-0.23, 0.7], [0.23, 0.7], [0.15, 1], [-0.15, 1]], hair, 0.007)
  if (beard) q([[-0.12, 0.32], [0.12, 0.32], [0.18, 0.52], [-0.18, 0.52]], hair, 0.007); for (const s of SIDES) q([[s * 0.08 - 0.03, 0.6], [s * 0.08 + 0.03, 0.6], [s * 0.08 + 0.03, 0.65], [s * 0.08 - 0.03, 0.65]], 0x2a1a18, 0.009)
}
// A sea creature in black on white: 'dolphin', 'horse' (a horse with a fish's tail).
export function seaBeast(b, map, u, v, long, { what = 'dolphin', ink = 0x33353c, eye = 0xf2ead8, h = 0.014, flip = 1 } = {}) {
  if (b.level < 2) return
  const s = long, line = what === 'dolphin' ? [[-0.5, 0.02, 0.02], [-0.3, 0.12, 0.05], [0, 0.18, 0.1], [0.25, 0.1, 0.09], [0.45, 0, 0.03], [0.54, -0.03, 0.012]] : [[-0.42, 0.26, 0.012], [-0.5, 0.08, 0.03], [-0.36, -0.04, 0.05], [-0.14, 0.02, 0.08], [0.08, 0.04, 0.11], [0.2, 0.2, 0.08], [0.24, 0.36, 0.055]]
  const S = line.map(([x, y, w], i) => { const a = line[max(0, i - 1)], c = line[min(line.length - 1, i + 1)], l = hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l; return [[x + nx * w, y + ny * w], [x - nx * w, y - ny * w]] }), p = ([x, y], o = 0) => map(u + x * s * flip, v + y * s, h + o)
  for (let i = 0; i < S.length - 1; i++) b.quad(p(S[i][1]), p(S[i + 1][1]), p(S[i + 1][0]), p(S[i][0]), ink)
  const t = (l, c = ink, o = 0) => b.tri(...l.map((q) => p(q, o)), c)
  if (what === 'dolphin') { t([[-0.48, 0.03], [-0.64, 0.12], [-0.56, -0.02]]); t([[-0.48, 0.03], [-0.56, -0.02], [-0.6, -0.12]]); t([[0, 0.26], [-0.12, 0.38], [-0.1, 0.24]]); t([[0.1, 0.05], [0.02, -0.08], [0.0, 0.08]]); t([[0.33, 0.1], [0.37, 0.12], [0.36, 0.07]], eye, 0.004) }
  else { t([[-0.42, 0.24], [-0.34, 0.4], [-0.46, 0.38]]); t([[-0.42, 0.24], [-0.46, 0.38], [-0.56, 0.32]]); b.quad(p([0.2, 0.3]), p([0.42, 0.26]), p([0.42, 0.34]), p([0.24, 0.44]), ink); t([[0.2, 0.42], [0.24, 0.52], [0.27, 0.42]]); for (const [x, y, X, Y] of [[0.12, 0.0, 0.36, 0.06], [0.08, -0.04, 0.3, -0.1]]) b.quad(p([x, y - 0.03]), p([X, Y - 0.02]), p([X, Y + 0.02]), p([x, y + 0.04]), ink); t([[0.3, 0.35], [0.34, 0.36], [0.32, 0.32]], eye, 0.004) }
}
// ---------------------------------------------------------------- steam, tubs, people
export function cloud(b, x, y, z, s, { color = [1.62, 1.54, 1.4], seed = 1, n = 6, squash = 0.92 } = {}) {
  if (!b.level) return
  b.sway(0.05, () => b.lit(0.15, () => { for (let k = 0; k < 2; k++) { const r = s * (k ? 0.66 : 1), dx = k ? s * 0.75 * (fleck(seed, 1) > 0.5 ? 1 : -1) : 0, dy = k ? s * 0.75 : 0, a = fleck(seed, k + 3) * tau; b.at(x + dx, y + dy, z + (k ? s * 0.3 * (fleck(seed, 5) - 0.5) : 0), () => b.lathe([[0, -0.8, 0.86], [0.88, -0.3, 0.92], [0.92, 0.35, 1], [0, 0.95, 1.05]], n, color, a, a + tau), 0, [r, r * squash, r * 0.82]) } }))
}
// A granite tub, L long and W wide with round ends, h high, on two feet; carved rings on its sides. The famous two are in Piazza Farnese.
export function tub(b, L, W, h, { stone = STONE.greyGranite, full = true, tone = WATER } = {}) {
  const r = W / 2, e = L / 2 - r, n = b.level === 2 ? 6 : 3, ring = (k, y) => [...range(n + 1).map((i) => { const a = -pi / 2 + (i * pi) / n; return [cos(a) * r * k, y, e + 0 * a] }), []].length && [...range(n + 1).map((i) => { const a = (i * pi) / n; return [cos(a) * r * k, y, e + sin(a) * r * k] }), ...range(n + 1).map((i) => { const a = pi + (i * pi) / n; return [cos(a) * r * k, y, -e + sin(a) * r * k] })]
  const loop = (A, B, c, k0, k1) => { const m = A.length; for (let i = 0; i < m; i++) { const j = (i + 1) % m; b.quad(A[i], B[i], B[j], A[j], c, k0, k1, k1, k0) } }
  for (const s of SIDES) b.box(0, 0, s * e * 0.8, W * 0.62, h * 0.24, 0.5, dim(stone, 0.8), 'fblr')
  loop(ring(0.62, h * 0.18), ring(0.92, h * 0.5), stone, 0.6, 0.95); loop(ring(0.92, h * 0.5), ring(0.96, h * 0.86), stone, 0.95, 1); loop(ring(0.96, h * 0.86), ring(1.08, h * 0.9), stone, 0.75, 1); loop(ring(1.08, h * 0.9), ring(1.08, h), stone, 1, 1); loop(ring(1.08, h), ring(0.86, h), stone, 1, 1); loop(ring(0.86, h), ring(0.82, h * 0.86), dim(stone, 0.7), 1, 0.8)
  const w = ring(0.83, h * 0.88); if (full) b.lit(0.3, () => { for (let i = 1; i < w.length - 1; i++) b.tri(w[0], w[i + 1], w[i], i % 5 === 2 ? tone.edge : tone.mid) })
  if (b.level === 2) for (const s of SIDES) for (const t of [-1, 1]) b.at(s * r * 0.95, h * 0.66, t * e * 0.7, () => { const k = 7; for (let i = 0; i < k; i++) { const P = (j, q) => [cos((j * tau) / k) * q, sin((j * tau) / k) * q, 0.05]; b.quad(P(i, 0.12), P(i, 0.2), P(i + 1, 0.2), P(i + 1, 0.12), dim(stone, 1.12)) } }, (s * pi) / 2)
}
const SKIN = 0xc9814f, HAIR = 0x3a1f1c, INK = 0x33211c
export const TOWEL = [1.06, 1.01, 0.86]
// Somebody 2.2 m tall, feet at y. pose: 'stand', 'work' (hands forward), 'sit' (y is the height of the seat), 'wade' (y is the water: seen from the chest up), 'ball' (arms up), 'weights', 'wrestle' (leaning in), 'run', 'lie' (face down along +z).
// dress: 'cloth' (a towel from the chest to the shins) or 'tunic'. Nobody is ever bare.
export function bather(b, x, y, z, yaw, { pose = 'stand', dress = 'cloth', c = TOWEL, hair = HAIR, skin = SKIN, seed = 1, tone = WATER, light = false } = {}) {
  if (b.level < 2) return
  if (light) return b.at(x, y - (pose === 'sit' ? 0.8 : 0), z, () => { const t = b.jit(c, 0.03); if (pose === 'sit') { b.box(0, 0.8, 0.24, 0.6, 0.24, 0.66, t, 'flrt'); b.box(0, 0.3, 0.52, 0.5, 0.6, 0.14, dim(t, 0.85), 'flr') } b.at(0, 0, 0, () => b.lathe(pose === 'sit' ? [[0.36, 0.84, 0.8], [0.36, 1.32], [0.17, 1.5]] : [[0.38, 0.3, 0.7], [0.36, 1.32], [0.17, 1.5]], 5, t), 0, [1, 1, 0.76]); for (const s of SIDES) b.limb([s * 0.33, 1.32, 0], [s * 0.3, 1.0, 0.36], 0.1, 0.08, skin, 3, false); b.lathe([[0.16, 1.46, 0.75], [0.28, 1.62], [0.27, 1.84]], 5, skin); b.lathe([[0.3, 1.82, 0.85], [0.31, 1.98], [0, 2.2]], 5, hair) }, yaw)
  const cloth = dress === 'cloth', t = b.jit(c, 0.03), n = 5, base = pose === 'sit' ? y - 0.8 : pose === 'wade' ? y - 1.12 : y
  const limb = (p, q, r, R, col) => b.limb(p, q, r, R, col, 4, false)
  const head = () => {
    b.lathe([[0.15, 1.44, 0.7], [0.27, 1.58], [0.28, 1.86], [0.2, 1.96]], n, skin, 0, tau, pi / n)
    b.lathe([[0.29, 1.78, 0.75], [0.34, 1.95], [0, 2.2, 1.1]], n, hair, 0, tau, 0.3); b.box(0, 1.56, -0.2, 0.44, 0.34, 0.14, hair, 'blr')
    for (const s of SIDES) b.box(s * 0.1, 1.7, 0.262, 0.06, 0.08, 0.02, INK, 'f'); b.box(0, 1.6, 0.27, 0.07, 0.1, 0.07, dim(skin, 0.9), 'flr')
  }
  const arms = (e, h, e2 = e, h2 = h) => { for (const [s, E, H] of [[-1, e, h], [1, e2, h2]]) { const A = [s * 0.31, 1.36, 0], B = [s * E[0], E[1], E[2]], Q = [s * H[0], H[1], H[2]]; limb(A, B, 0.115, 0.095, cloth ? skin : t); limb(B, Q.map((v, i) => v + (v - B[i]) * 0.2), 0.092, 0.06, skin) } }
  const legs = (k = 0) => { for (const s of SIDES) { const f = s * k; limb([s * 0.15, 0.62, f * 0.3], [s * 0.16, 0.08, f], 0.12, 0.09, skin); b.box(s * 0.16, 0, f + 0.05, 0.2, 0.1, 0.34, P.oak, 'flrt') } }
  if (pose === 'lie') return b.at(x, y, z, () => { b.at(0, 0.02, 0, () => { b.lathe([[0.2, -0.95], [0.3, -0.5], [0.34, 0.1]], n, t); b.lathe([[0.34, 0.1], [0.34, 0.5], [0.16, 0.7]], n, skin); for (const s of SIDES) limb([s * 0.12, -0.9, 0], [s * 0.14, -1.35, 0], 0.09, 0.07, skin); b.blob(0, 0.95, 0.06, 0.26, 0.26, 0.24, hair, 6); for (const s of SIDES) limb([s * 0.3, 0.45, 0], [s * 0.46, 0.95, 0.02], 0.1, 0.08, skin) }, 0, [1, 1, 0.62], pi / 2) }, yaw)
  b.at(x, base, z, () => {
    const lean = pose === 'wrestle' ? 0.42 : pose === 'run' ? 0.16 : 0
    if (pose === 'wade') { b.at(0, 0, 0, () => b.lathe([[0.34, 1.08], [0.35, 1.32], [0.17, 1.48]], n, [cloth ? t : t, skin]), 0, [1, 1, 0.76]); arms([0.46, 1.16, 0.12], [0.36, 1.14, 0.5]); head(); return }
    if (pose === 'sit') {
      b.box(0, 0.8, 0.22, 0.62, 0.24, 0.66, t, 'flrt'); b.box(0, 0.42, 0.52, 0.58, 0.5, 0.14, dim(t, 0.93), 'fblr'); for (const s of SIDES) b.box(s * 0.15, 0.3, 0.56, 0.19, 0.12, 0.32, P.oak, 'flrt')
      b.at(0, 0, 0, () => b.lathe([[0.36, 0.84, 0.8], [0.32, 1.02], [0.36, 1.32], [0.17, 1.5]], n, [t, cloth ? skin : t, cloth ? skin : t]), 0, [1, 1, 0.74]); arms([0.45, 1.08, 0.06], [0.24, 1.04, 0.44]); head(); return
    }
    legs(pose === 'run' ? 0.36 : pose === 'wrestle' ? 0.24 : pose === 'weights' ? 0.05 : 0)
    b.at(0, 0, 0, () => {
      b.at(0, 0, 0, () => b.lathe(cloth ? [[0.37, 0.34, 0.75], [0.31, 0.95], [0.36, 1.3], [0.17, 1.48]] : [[0.4, 0.55, 0.8], [0.31, 0.98], [0.35, 1.02], [0.36, 1.32], [0.17, 1.5]], n, cloth ? [t, t, skin] : [t, P.wood, t, t]), 0, [1, 1, 0.74])
      if (pose === 'work') arms([0.42, 1.1, 0.16], [0.2, 1.06, 0.5]); else if (pose === 'ball') arms([0.44, 1.5, 0.2], [0.26, 1.86, 0.44]); else if (pose === 'wrestle') arms([0.36, 1.3, 0.34], [0.2, 1.34, 0.68]); else if (pose === 'run') arms([0.44, 1.12, 0.24], [0.3, 1.36, 0.44], [0.44, 1.12, -0.22], [0.36, 0.94, 0.0])
      else if (pose === 'weights') { arms([0.52, 1.4, 0.08], [0.5, 1.8, 0.1]); for (const s of SIDES) { b.box(s * 0.5, 1.83, 0.1, 0.1, 0.1, 0.42, STONE.bronze, 'fblrtd') } } else arms([0.45, 1.08, 0.02], [0.42, 0.78, 0.1])
      head()
    }, 0, 1, lean)
  }, yaw)
  if (pose === 'wade') ripple(b, x, y, z, 0.6, tone)
}
// ---------------------------------------------------------------- parts every great bath house needs, taken over from the Baths of Caracalla. y: the height of the floor they stand on.
const NEAR = (b) => b.level === 2
// The wall over the spring of a vault, closed up to the vault's arch. Give it the same n as the vault, or slits open between them.
export function endWall(b, m, r, spring, rise, color, n = 10, h = 0) { if (!NEAR(b)) n = 4; for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = ((i + 1) * pi) / n; b.tri(m(0, spring, h), m(-cos(c) * r, spring + sin(c) * rise, h), m(-cos(a) * r, spring + sin(a) * rise, h), color) } }
// A round or flattened vault over [x0, x1, z0, z1], running along 'z' or 'x', with both end walls closed by endWall. holes: ends to leave open, '0' the low one, '1' the high one. panel(i, j): a colour for each sunk panel. Returns the vault's points, (0..1 across, 0..1 along, how far below the skin).
export function barrel(b, [x0, x1, z0, z1], along, spring, rise, { y = 0, n = 10, m = 6, field = STONE.ivory, panel = null, ends = STONE.ivory, gem = null, holes = '' } = {}) {
  const z = along === 'z', R = z ? (x1 - x0) / 2 : (z1 - z0) / 2, c = z ? (x0 + x1) / 2 : (z0 + z1) / 2, a0 = z ? z0 : x0, a1 = z ? z1 : x1
  if (!NEAR(b)) { n = 4; m = 1 }
  const P1 = (t, s, o = 0) => { const a = (t - 0.5) * pi, q = c + (R - o) * sin(a), v = y + spring + (rise - o) * cos(a), l = a0 + (a1 - a0) * s; return z ? [q, v, l] : [l, v, 2 * c - q] }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const k = 0.66 + 0.34 * abs(sin(((i + 0.5) / n - 0.5) * pi)), q = (g, o) => [P1((i + g) / n, (j + g) / m, o), P1((i + 1 - g) / n, (j + g) / m, o), P1((i + 1 - g) / n, (j + 1 - g) / m, o), P1((i + g) / n, (j + 1 - g) / m, o)]
    b.quad(...q(0, 0), b.jit(field, 0.02), k, k, k, k); const col = NEAR(b) && panel && panel(i, j); if (col) { b.quad(...q(0.13, 0.04), col, k + 0.1, k + 0.1, k + 0.1, k + 0.1); if (gem) b.quad(...q(0.4, 0.08), gem) }
  }
  if (ends) for (const s of [0, 1]) if (!holes.includes(String(s))) endWall(b, z ? (s ? faceTo(c, a1, pi, y) : faceTo(c, a0, 0, y)) : s ? faceTo(a1, c, -pi / 2, y) : faceTo(a0, c, pi / 2, y), R, spring, rise, ends, n)
  return P1
}
// A plain column for long rows: 45 triangles near, 8 far.
export function post(b, h, r, shaft = STONE.luna, white = STONE.luna) { const n = NEAR(b) ? 5 : 3; if (NEAR(b)) { b.lathe([[r * 1.35, 0, 0.8], [r, r * 0.95], [r * 0.87, h - r * 2], [r * 1.35, h - r * 0.55]], n, [white, shaft, white]); b.box(0, h - r * 0.55, 0, r * 2.9, r * 0.55, r * 2.9, white, 'fblrd') } else b.lathe([[r * 1.1, 0], [r, h]], n, shaft) }
// A column of 60 triangles: square foot, round base, smooth shaft, a flared capital with four leaves, slab. half: only its front half.
export function slimCol(b, { h, r, shaft = STONE.luna, white = STONE.luna, half = false }) {
  const n = half ? 3 : 5, a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, c = h - r * 2.2; if (!NEAR(b)) return b.lathe([[r * 1.12, 0], [r, h - r], [r * 1.5, h]], half ? 2 : 4, [shaft, white], a0, a1)
  b.box(0, 0, half ? r * 0.68 : 0, r * 2.6, r * 0.4, half ? r * 1.3 : r * 2.6, white, half ? 'flrt' : 'fblrt'); b.lathe([[r * 1.28, r * 0.4, 0.85], [r, r * 1.05, 0.8], [r * 0.87, c]], n, [white, shaft], a0, a1); b.lathe([[r * 0.9, c, 0.6], [r * 1.42, h - r * 0.3]], half ? 3 : 5, white, a0, a1)
  for (let i = 0; i < 4; i++) { const a = pi / 4 + (i * pi) / 2; if (half && i % 3) continue; b.at(0, 0, 0, () => b.quad([-r * 0.3, c + r * 0.2, r * 1.08], [r * 0.3, c + r * 0.2, r * 1.08], [r * 0.22, h - r * 0.4, r * 1.75], [-r * 0.22, h - r * 0.4, r * 1.75], white, 0.75, 0.75, 1.05, 1.05), a) }
  b.box(0, h - r * 0.3, half ? r * 0.7 : 0, r * 2.9, r * 0.3, half ? r * 1.5 : r * 2.9, white, half ? 'flrd' : 'fblrd')
}
// A shallow recess, painted dark towards its back, with a flat marble frame; the wall behind needs a hole. 18 triangles, or 25 with a gable.
export function nook(b, m, u, v, w, h, deep, { back = STONE.porphyry, side = STONE.ivory, frame = STONE.luna, t = 0.16, gable = false } = {}) {
  const l = u - w / 2, r = u + w / 2; pane(b, m, l, r, v, v + h, -deep, back, 0.95, 0.95, 0.7, 0.7); if (!NEAR(b)) return
  b.quad(m(l, v, 0), m(l, v, -deep), m(l, v + h, -deep), m(l, v + h, 0), side, 0.95, 0.7, 0.7, 0.95); b.quad(m(r, v, -deep), m(r, v, 0), m(r, v + h, 0), m(r, v + h, -deep), side, 0.7, 0.95, 0.95, 0.7); b.quad(m(l, v, 0), m(r, v, 0), m(r, v, -deep), m(l, v, -deep), side); b.quad(m(l, v + h, -deep), m(r, v + h, -deep), m(r, v + h, 0), m(l, v + h, 0), side, 0.6, 0.6, 0.6, 0.6)
  pane(b, m, l - t, l, v, v + h, 0.05, frame); pane(b, m, r, r + t, v, v + h, 0.05, frame); pane(b, m, l - t * 1.5, r + t * 1.5, v + h, v + h + t * 1.3, 0.1, frame); pane(b, m, l - t * 1.4, r + t * 1.4, v - t * 1.2, v, 0.1, frame)
  if (gable) { const y = v + h + t * 1.3, e = w / 2 + t * 1.9; b.tri(m(u - e, y, 0.09), m(u + e, y, 0.09), m(u, y + w * 0.34, 0.09), frame); b.tri(m(u - e * 0.66, y + 0.06, 0.12), m(u + e * 0.66, y + 0.06, 0.12), m(u, y + w * 0.25, 0.12), back) }
}
// Big marble slabs, about s wide, with a stone of another colour let into every one: inset(i, j) gives it, or null.
export function slabs(b, [x0, x1, z0, z1], s, colors, { inset = null, y = 0, bed = 0xb89a7a, keep } = {}) {
  const lay = (a, c, f, g, v, col) => b.quad([a, v, g], [c, v, g], [c, v, f], [a, v, f], col); lay(x0, x1, z0, z1, y, bed); if (!NEAR(b)) return
  const nx = max(1, round((x1 - x0) / s)), nz = max(1, round((z1 - z0) / s)), w = (x1 - x0) / nx, d = (z1 - z0) / nz
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + 0.5) * w, z = z0 + (j + 0.5) * d; if (keep && !keep(x, z)) continue; lay(x - w / 2 + 0.03, x + w / 2 - 0.03, z - d / 2 + 0.03, z + d / 2 - 0.03, y + 0.014, b.jit(colors[(i + j) % colors.length], 0.04)); const c = inset && inset(i, j); if (c) { const q = min(w, d) * 0.3; b.quad([x, y + 0.03, z + q], [x + q, y + 0.03, z], [x, y + 0.03, z - q], [x - q, y + 0.03, z], b.jit(c, 0.04)) } }
}
// A standing bronze lamp on three feet. Returns [x, y, z, power, halo] for b.lamps, because lamps ignore b.at (mirror x yourself).
export const lampOn = (b, x, z, y = 0, h = 2.4, power = 6.5, halo = 0.8) => { b.at(x, y, z, () => { if (!NEAR(b)) return; for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.36, 0], [sin(a) * 0.34, 0, cos(a) * 0.34], 0.05, 0.05, STONE.bronze, 3, false) } b.limb([0, 0.3, 0], [0, h, 0], 0.05, 0.045, STONE.bronze, 4, false); b.lathe([[0.06, h - 0.08, 0.8], [0.27, h + 0.08], [0, h + 0.1]], 6, STONE.bronze); b.lit(1.6, () => b.lathe([[0.12, h + 0.1], [0.14, h + 0.24], [0, h + 0.55]], 4, [C.ember, C.flame])) }); return [x, y + h + 0.35, z, power, halo] }
// A bronze lamp on a chain, its foot `drop` below, three flames. 46 triangles.
export function hangLamp(b, drop, s = 1.6) { const B = STONE.bronze; b.box(0, -drop + 0.3 * s, 0, 0.05, drop - 0.3 * s, 0.05, B, 'fblr'); b.at(0, -drop, 0, () => { b.lathe([[0, 0], [0.3 * s, 0.12 * s], [0.36 * s, 0.24 * s], [0, 0.3 * s]], 6, [B, STONE.gilt, B]); b.lit(1.7, () => { for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.at(sin(a) * 0.3 * s, 0.26 * s, cos(a) * 0.3 * s, () => b.lathe([[0.06 * s, 0], [0, 0.26 * s]], 3, C.flame)) } }) }) }
// A beam across a wide opening, on its columns: both faces and the underside. way: the way you walk through under it.
export function lintel(b, [x0, x1, z0, z1, way], y, high, stone = STONE.luna, frieze = STONE.ivory) { const w = x1 - x0, d = z1 - z0; b.box((x0 + x1) / 2, y, (z0 + z1) / 2, w, high * 0.36, d, stone, 'fblrd'); b.box((x0 + x1) / 2, y + high * 0.36, (z0 + z1) / 2, w, high * 0.64, d, frieze, way === 'x' ? 'lr' : 'fb') }
// A bathing pool with a stone rim round it: [x0, x1, z0, z1] outside, the rim's top `up` over the floor y, the water `down` below that. sides: where the rim shows ('f' is +z); the water runs up to the walls on the others.
export function sunkPool(b, [x0, x1, z0, z1], { y = 0, up = 0.55, down = 0.18, t = 0.4, color = STONE.luna, inner = STONE.cipollino, band = null, sides = 'fblr', tone = WATER, waves: n = 6, seed = 1, edge = 0.5 } = {}) {
  rim(b, x0, x1, z0, z1, y, y + up, { t, color, inner, down: down + 0.12, band, sides }); const g = (k) => (sides.includes(k) ? t - 0.02 : 0)
  water(b, x0 + g('l'), x1 - g('r'), z0 + g('b'), z1 - g('f'), y + up - down, { tone, waves: n, edge, seed })
}
// Closed bronze doors on a wall map: two leaves, four sunk panels, two rings. half1: half the opening.
export const leaves = (b, m, half1, high, { color = STONE.bronze, far = 0x5a3420 } = {}) => { if (!NEAR(b)) return pane(b, m, -half1, half1, 0, high, 0, far); for (const s of SIDES) { const a = min(0, s * half1), c = max(0, s * half1); pane(b, m, a, c, 0, high, 0, color); for (const [v0, v1] of [[0.3, high * 0.46], [high * 0.52, high - 0.3]]) { pane(b, m, a + 0.16, c - 0.16, v0, v1, 0.03, dim(color, 0.72)); pane(b, m, a + 0.26, c - 0.26, v0 + 0.1, v1 - 0.1, 0.055, dim(color, 1.15)) } bar(b, m, s * 0.2, high * 0.49, s * 0.42, high * 0.49, 0.22, 0.14, STONE.gilt) } }
// A round-headed ring of wedge stones laid flat on a wall, r its inner radius.
export function ringStones(b, m, r, thick, spring, color, { n = 11, h = 0.08, other = color } = {}) { if (!NEAR(b)) return; const Q = (a, q) => m(-cos(a) * q, spring + sin(a) * q, h); for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n; b.quad(Q(a, r), Q(c, r), Q(c, r + thick), Q(a, r + thick), i % 2 ? other : color) } }
// A statue for a niche or a roof, 1 tall, about 60 triangles: feet, long dress or cloak, both arms, a head with hair.
export function doll(b, what, { stone = STONE.luna, robe = STONE.ivory, cloak = robe } = {}) {
  const long = what !== 'hero' && what !== 'general'; if (!NEAR(b)) return b.lathe([[0.17, 0], [0.18, 0.7], [0, 1]], 3, robe)
  if (!long) for (const s of SIDES) b.limb([s * 0.06, 0.5, 0], [s * 0.09, 0, s * 0.05], 0.07, 0.045, stone, 4, false)
  b.at(0, 0, 0, () => b.lathe(long ? [[0.17, 0, 0.75], [0.125, 0.52], [0.165, 0.74], [0.05, 0.86]] : [[0.17, 0.36, 0.7], [0.125, 0.54], [0.165, 0.74], [0.05, 0.86]], 5, [robe, long ? robe : stone, long ? robe : stone]), 0, [1, 1, 0.72])
  b.quad([-0.03, 0.2, 0.15], [0.16, 0.3, 0.14], [0.02, 0.84, 0.115], [-0.17, 0.8, 0.07], cloak, 0.8, 0.8, 1.05, 1.05)
  b.limb([-0.16, 0.77, 0], [-0.24, 0.52, 0.1], 0.045, 0.032, stone, 3, false); b.limb([0.16, 0.77, 0], [0.26, 0.66, 0.16], 0.045, 0.032, stone, 3, false); b.lathe([[0.04, 0.84, 0.75], [0.062, 0.92], [0.055, 0.96]], 5, stone); b.lathe([[0.066, 0.94, 0.85], [0.06, 0.99], [0, 1.02]], 5, dim(stone, 0.72))
}
