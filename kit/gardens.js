// The hard parts of the great gardens and the small ones: ways, walls, terraces and stairs, water, seats, statues, small roofs. Each stands on y = 0 with its front to +z.
// Long things come in lengths that join end to end along x. Sizes, solid parts and how a garden is laid out of them: gallery/plan/gardens.js. No plants here: those are the greenery kit's.
import { C, P, dim, mix, pi, hipped, slope, ridge, lamp } from './parts.js'
import { STONE as S, faceTo, pane, figure, person } from './forum.js'
import { V, column, roundTable, couch } from './villa.js'
const tau = 2 * pi, both = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i), { sin, cos } = Math
const fleck = (a, b = 0) => { const v = sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) }
export const TUFA = [0xc2a06c, 0xb5925f, 0xcdae7c, 0xa98a5c], CREAM = 0xf0dcae, RED = 0x9f3a2a, GRAVEL = 0xe3c48f, LAWN = 0x94aa62, FLAG = 0xe6d0a4, MARBLE = [1.06, 1.0, 0.82], WATER = 0x3f97a3
// ---- the ground, one square of 6 x 6, stretched to fit
const sheet = (tone, vary, n) => (b) => {
  const m = b.level === 2 ? n : b.level ? 2 : 1, w = 6 / m
  for (const i of range(m)) for (const j of range(m)) { const x = -3 + i * w, z = -3 + j * w; b.quad([x, 0, z + w], [x + w, 0, z + w], [x + w, 0, z], [x, 0, z], dim(tone, 1 + vary * (fleck(i + 3, j * 7) - 0.5) * (m > 1 ? 2 : 0))) }
}
export const gravel = sheet(GRAVEL, 0.035, 4), lawn = sheet(LAWN, 0.05, 4), flags = sheet(FLAG, 0.06, 5), earth = sheet(0x9a6e46, 0.06, 4)
// ---- walls, 5 long
export function wall(b) { // 2.5 high, plastered, a red foot, a coping of tiles
  const L = b.level, x = 2.5
  b.box(0, -0.6, 0, 5, 2.95, 0.46, CREAM, 'fblr')
  for (const m of [faceTo(0, 0.23), faceTo(0, -0.23, pi)]) { pane(b, m, -x, x, -0.6, 0.75, 0.02, RED); if (L) pane(b, m, -x, x, 0.75, 0.84, 0.035, V.cream); if (L === 2) for (const u of [-1.25, 1.25]) pane(b, m, u - 1.05, u + 1.05, 1.02, 2.08, 0.015, 0xe6c78c) }
  const cap = [[0.42, 2.34], [0, 2.6]]
  for (const s of both) { const n = L === 2 ? 8 : 1; for (const i of range(n)) { const a = -x + (5 * i) / n, c = a + 5 / n, q = [[a, cap[0][1], s * 0.42], [c, cap[0][1], s * 0.42], [c, 2.6, 0], [a, 2.6, 0]], t = b.jit([0xe37c47, 0xc55230, 0xcf5935][i % 3], L === 2 ? 0.05 : 0.01); s > 0 ? b.quad(...q, t) : b.quad(q[1], q[0], q[3], q[2], t) } }
  if (L === 2) for (const i of range(9)) { const X = -x + (5 * i) / 8; for (const s of both) b.limb([X, 2.38, s * 0.42], [X, 2.63, 0], 0.07, 0.06, 0xd86a3c, 4, false) }
}
export function low(b) { // 0.75 high, to sit on
  if (!b.level) return b.box(0, -0.5, 0, 5, 1.25, 0.5, TUFA[0], 'fbt')
  const n = b.fine ? 5 : 2; for (const r of range(b.fine ? 2 : 1)) for (const i of range(n)) { const h = b.fine ? 0.3 : 0.62, w = 5 / n, a = -2.5 + w * i; b.box(a + w / 2, b.fine ? r * 0.31 : 0, 0, w - 0.03, h, 0.44 - 0.02 * fleck(i, r), TUFA[(i + r * 2) % 4], 'fblr') }
  b.box(0, -0.5, 0, 5, 0.52, 0.42, TUFA[1], 'fb'); b.box(0, 0.62, 0, 5, 0.13, 0.56, FLAG, 'fblrtd')
}
export function boxhedge(b) { // clipped box, 5 long, 0.8 high
  const F = b.fine, n = F ? 5 : b.level ? 2 : 1, G = [0x47683a, 0x567c3e, 0x4d7239]
  if (!b.level) return b.box(0, -0.3, 0, 5, 1.08, 0.72, G[1], 'fblrt')
  for (const i of range(n)) { const w = 5 / n, x = -2.5 + w * (i + 0.5), h = 0.76 + 0.07 * fleck(i, 2), t = 0.36, e = 0.07, c = G[i % 3], a = x - w / 2, q = x + w / 2
    for (const s of both) { const f = [[a, -0.3, s * t], [q, -0.3, s * t], [q, h - 0.1, s * (t + 0.03)], [a, h - 0.1, s * (t + 0.03)]], g = [f[3], f[2], [q, h, s * (t - e)], [a, h, s * (t - e)]]; for (const [k, col] of [[f, c], [g, 0x76a04c]]) s > 0 ? b.quad(...k, col, 0.75, 0.75, 1, 1) : b.quad(k[1], k[0], k[3], k[2], col, 0.75, 0.75, 1, 1) }
    b.quad([a, h, t - e], [q, h, t - e], [q, h, e - t], [a, h, e - t], mix(c, 0x9bc060, 0.55)); if (i === 0 || i === n - 1) b.box(i ? 2.5 - 0.02 : -2.5 + 0.02, -0.3, 0, 0.04, h + 0.2, 0.74, c, 'lr') }
}
export function rail(b) { // a balustrade of crossed bars between posts, 5 long, 0.95 high
  if (!b.level) return b.box(0, 0, 0, 5, 0.92, 0.16, dim(MARBLE, 0.92), 'fbt')
  b.box(0, 0.8, 0, 5, 0.13, 0.26, MARBLE, 'fbt' + (b.fine ? 'd' : '')); b.box(0, 0, 0, 5, 0.1, 0.24, MARBLE, 'fbt')
  for (const x of [-2.38, 0, 2.38]) b.box(x, 0, 0, 0.22, 0.95, 0.3, MARBLE, 'fblrt')
  const n = b.fine ? 4 : 2; for (const s of both) for (const i of range(n)) { const w = 2.16 / n, a = s * 1.19 - 1.08 + w * i, c = a + w; b.both(() => { b.quad([a, 0.1, 0], [a + 0.1, 0.1, 0], [c, 0.8, 0], [c - 0.1, 0.8, 0], S.ivory); b.quad([c - 0.1, 0.1, 0.01], [c, 0.1, 0.01], [a + 0.1, 0.8, 0.01], [a, 0.8, 0.01], S.ivory) }) }
}
// ---- a terrace's wall, 5 long and 2.6 high, its face at z = 0, a cap on top; with a pier at each end, and one with a niche for a figure
export const retain = (niche) => (b) => {
  const L = b.level, m = faceTo(0, 0), rows = L === 2 ? 4 : L ? 2 : 0, hole = niche ? 0.8 : 0
  for (const r of range(rows)) { const h = 2.6 / rows, n = L === 2 ? 4 : 1, y = r * h; for (const i of range(n)) { const w = 5 / n, o = L === 2 ? (r % 2) * w * 0.5 : 0; let a = Math.max(-2.5, -2.5 + w * i - o), c = -2.5 + w * (i + 1) - (i === n - 1 ? 0 : o); const g = L === 2 ? 0.015 : 0
    for (const [p, q] of hole && y < 2.1 && a < hole && c > -hole ? [[a, -hole], [hole, c]] : [[a, c]]) if (q - p > 0.05) pane(b, m, p + g, q - g, y + g, y + h - g, L === 2 ? 0.02 * fleck(i, r) : 0, b.jit(TUFA[(i * 3 + r) % 4], 0.05), 0.92, 0.92, 1, 1) } }
  if (L === 2) pane(b, m, -2.5, hole ? -hole : 2.5, 0, 2.6, -0.03, 0x7d6240), hole && pane(b, m, hole, 2.5, 0, 2.6, -0.03, 0x7d6240)
  if (!L) return pane(b, m, -2.5, 2.5, -0.8, 2.6, 0, TUFA[1]), hole && pane(b, m, -hole, hole, 0.35, 2.05, 0.03, RED), b.box(0, 2.6, -0.3, 5, 0.16, 0.95, FLAG, 'ft')
  pane(b, m, -2.5, 2.5, -0.8, 0, 0, TUFA[3])
  for (const s of both) b.box(s * 2.28, -0.8, 0.1, 0.44, 3.4, 0.24, TUFA[2], 'flr')
  b.box(0, 2.6, -0.3, 5, 0.16, 0.95, FLAG, 'fbt' + (L ? 'd' : ''))
  if (!hole) return

  const N = L === 2 ? 8 : 4, at = (i) => { const a = -pi / 2 + (pi * i) / N; return [sin(a) * hole, -cos(a) * 0.62] }
  for (const i of range(N)) { const [x, z] = at(i), [X, Z] = at(i + 1); b.quad([x, 0.35, z], [X, 0.35, Z], [X, 2.05, Z], [x, 2.05, z], [RED, 0xb0472f][i % 2], 0.8, 0.8, 0.9, 0.9); b.tri([x, 0.35, z], [0, 0.35, 0.02], [X, 0.35, Z], FLAG); b.tri([x, 2.05, z], [X, 2.05, Z], [0, 2.05, 0.02], dim(RED, 0.6)) }
  pane(b, m, -hole, hole, 0, 0.35, 0.01, FLAG); pane(b, m, -hole, hole, 2.05, 2.6, 0.01, TUFA[2]); b.box(0, 2.05, 0.02, 1.9, 0.14, 0.14, FLAG, 'flrtd'); b.at(0, 0.35, -0.28, () => figure(b, 'lady', { stone: S.luna, robe: S.ivory, cloak: S.luna, spear: false, fine: 0.5 }), 0, 1.5)
}
export function flight(b) { // 8 steps of 0.1625 x 0.4, 4 wide between cheeks: up from z = 3.2 to z = 0, 1.3 high
  const L = b.level, n = 8, H = 1.3, D = 3.2
  if (!L) { b.quad([-2, 0, D], [2, 0, D], [2, H, 0], [-2, H, 0], FLAG) } else for (const i of range(n)) { const y = (H * i) / n, z = D - (D * i) / n, h = H / n, t = D / n; b.quad([-2, y, z], [2, y, z], [2, y + h, z], [-2, y + h, z], dim(FLAG, 0.86)); b.quad([-2, y + h, z], [2, y + h, z], [2, y + h, z - t], [-2, y + h, z - t], b.fine ? b.jit(FLAG, 0.04) : FLAG) }
  for (const s of both) { const x = s * 2.2, a = x - 0.2, c = x + 0.2, up = 0.42, p = [[-1.4, D + 0.1], [up, D + 0.1], [H + up, 0], [-1.4, 0]]
    for (const [X, f] of [[a, -1], [c, 1]]) { const q = p.map(([y, z]) => [X, y, z]); f > 0 ? b.quad(q[0], q[3], q[2], q[1], TUFA[0]) : b.quad(...q, TUFA[0]) }
    b.quad([a, up, D + 0.1], [c, up, D + 0.1], [c, H + up, 0], [a, H + up, 0], MARBLE); b.quad([a, -1.4, D + 0.1], [c, -1.4, D + 0.1], [c, up, D + 0.1], [a, up, D + 0.1], TUFA[2]) }
}
// ---- water: a long pool 4 wide (rim and all), its middle 5 long and its end 1 long, joined along x; and a round basin with a bowl
const rimmed = (b, x0, x1) => { for (const s of both) b.box((x0 + x1) / 2, -0.3, s * 1.8, x1 - x0, 0.72, 0.4, MARBLE, b.level ? 'fbtlr' : 'fbt') }
const ripple = (b, x0, x1) => { b.quad([x0, 0.26, 1.6], [x1, 0.26, 1.6], [x1, 0.26, -1.6], [x0, 0.26, -1.6], WATER); if (b.level) for (const i of range(b.fine ? 6 : 2)) { const l = (x1 - x0) * (0.08 + 0.1 * fleck(i, 3)), u = x0 + l + (x1 - x0 - 2 * l) * fleck(i, 7), v = -1.4 + 2.8 * fleck(i, 5); b.quad([u - l, 0.275, v + 0.05], [u + l, 0.275, v + 0.05], [u + l * 0.8, 0.275, v - 0.05], [u - l * 0.8, 0.275, v - 0.05], 0x9fdcd8) } }
export const pool = (b) => { rimmed(b, -2.5, 2.5); ripple(b, -2.5, 2.5) }
export const poolend = (b) => { rimmed(b, -0.5, 0.5); ripple(b, -0.5, 0.1); b.box(0.3, -0.3, 0, 0.4, 0.72, 3.2, MARBLE, 'lrt') } // its closed end at +x
export function basin(b) { // 4.4 across; water falls from a bowl on a foot
  const L = b.level, n = L === 2 ? 14 : L ? 8 : 6
  if (!L) { b.lathe([[2.2, -0.3], [2.2, 0.5], [1.8, 0.5]], n, MARBLE); b.at(0, 0.36, 0, () => b.lathe([[1.85, 0], [0, 0]], n, WATER)); b.lathe([[0.2, 0.3], [0.2, 1.3], [0.85, 1.6], [0, 1.5]], 4, MARBLE); return }
  b.lathe([[2.2, -0.3, 0.8], [2.2, 0.1], [2.08, 0.16], [2.08, 0.4], [2.2, 0.46], [2.2, 0.55], [1.82, 0.55], [1.8, 0.3]], n, MARBLE); b.at(0, 0.38, 0, () => b.lathe([[1.82, 0], [0, 0]], n, WATER))
  b.lathe([[0.42, 0.3], [0.34, 0.55], [0.16, 0.75], [0.15, 1.2], [0.3, 1.3], [0.85, 1.55], [0.92, 1.66], [0.8, 1.66], [0, 1.56]], L === 2 ? 10 : 6, MARBLE); b.at(0, 1.62, 0, () => b.lathe([[0.8, 0], [0, 0]], 8, 0x6fbcc0))
  b.sway(0.02, () => { b.lathe([[0.05, 1.6], [0.07, 2.1], [0, 2.35]], 4, 0xdff4ee); if (L === 2) for (const i of range(6)) { const a = (i * tau) / 6; b.limb([sin(a) * 0.88, 1.62, cos(a) * 0.88], [sin(a) * 1.14, 0.4, cos(a) * 1.14], 0.03, 0.05, 0xdff4ee, 3, false) } })
}
// ---- single things
const base = (b, w, h) => { b.box(0, -0.4, 0, w + 0.16, 0.56, w + 0.16, MARBLE, 'fblrt'); b.box(0, 0.16, 0, w, h - 0.3, w, S.ivory, 'fblr'); b.box(0, h - 0.14, 0, w + 0.14, 0.14, w + 0.14, MARBLE, 'fblrt' + (b.level ? 'd' : '')) }
export const statue = (what, o) => (b) => { base(b, 0.86, 1.1); b.at(0, 1.1, 0, () => figure(b, what, { stone: S.luna, robe: S.ivory, cloak: S.luna, spear: false, ...o }), 0, 2.1) }
export function urn(b) { base(b, 0.6, 0.62); const L = b.level; b.at(0, 0.62, 0, () => { b.lathe(L ? [[0.2, 0], [0.09, 0.14], [0.3, 0.36], [0.4, 0.68], [0.34, 0.92], [0.47, 1.04], [0.36, 1.04], [0, 0.95]] : [[0.1, 0], [0.4, 0.7], [0.45, 1.04], [0, 1]], L === 2 ? 10 : L ? 6 : 4, MARBLE); if (L === 2) for (const s of both) { b.limb([s * 0.36, 0.5, 0], [s * 0.56, 0.72, 0], 0.045, 0.04, MARBLE, 4, false); b.limb([s * 0.56, 0.72, 0], [s * 0.42, 0.98, 0], 0.04, 0.04, MARBLE, 4, false) } }) }
export function bench(b) { // marble, 2.2 long, seat 0.5 high
  if (!b.level) return b.box(0, 0, 0, 2.2, 0.52, 0.6, MARBLE, 'fblrt')
  for (const s of both) b.box(s * 0.75, -0.2, 0, 0.22, 0.6, 0.5, S.ivory, 'fblr'); b.box(0, 0.4, 0, 2.2, 0.12, 0.62, MARBLE, 'fblrtd')
}
export function seat(b) { // a half-round seat, 6 across, open to +z
  const n = b.level === 2 ? 10 : b.level ? 6 : 4, p = (i, r) => { const a = -pi / 2 + (pi * i) / n; return [sin(a) * r, -cos(a) * r] }
  for (const i of range(n)) for (const [r, R, y] of [[2.0, 2.6, 0.5], [2.6, 2.9, 1.25]]) { const [a, c] = p(i, r), [d, e] = p(i + 1, r), [f, g] = p(i + 1, R), [h, k] = p(i, R), t = b.level === 2 ? b.jit(MARBLE, 0.02) : MARBLE; b.quad([a, r > 2.5 ? 0.5 : -0.2, c], [d, r > 2.5 ? 0.5 : -0.2, e], [d, y, e], [a, y, c], t); b.quad([a, y, c], [d, y, e], [f, y, g], [h, y, k], t); if (R > 2.7) b.quad([f, -0.2, g], [h, -0.2, k], [h, y, k], [f, y, g], S.ivory) }
  for (const s of both) { b.box(s * 2.3, -0.2, 0.06, 0.6, 0.7, 0.12, MARBLE, 'flrt'); b.box(s * 2.75, -0.2, 0.06, 0.34, 1.5, 0.16, MARBLE, 'fblrt') }
}
export function table(b) { roundTable(b, 0.7, 0.8); if (b.level === 2) { b.at(0.2, 0.8, 0.1, () => b.lathe([[0.1, 0], [0.24, 0.12], [0, 0.1]], 7, S.bronze)); for (const i of range(4)) b.blob(0.2 + 0.08 * sin(i * 2), 0.94, 0.1 + 0.08 * cos(i * 2), 0.06, 0.06, 0.06, [0xc8402c, 0xe0b040][i % 2], 5) } }
export function gate(b) { // 6 long in a wall's line: two piers, a tiled roof over an open way 3.4 wide and 3.3 high
  const L = b.level; for (const s of both) { b.box(s * 2.35, -0.6, 0, 1.3, 4.2, 1.1, CREAM, 'fblr'); for (const [m, w] of [[faceTo(s * 2.35, 0.55), 0.65], [faceTo(s * 2.35, -0.55, pi), 0.65], [faceTo(s * 2.35 - s * 0.65, 0, (-s * pi) / 2), 0.55]]) { pane(b, m, -w, w, -0.6, 1.1, 0.025, RED); if (L) pane(b, m, -w, w, 1.1, 1.2, 0.04, V.cream) } }
  b.box(0, 3.3, 0, 6, 0.42, 1.14, V.wood, 'fblrd'); if (L) for (const m of [faceTo(0, 0.57), faceTo(0, -0.57, pi)]) pane(b, m, -3, 3, 3.6, 3.7, 0.02, V.ochre)
  hipped(b, 0, 0, 6, 1.14, 3.72, { rise: 0.5, out: 0.42, pitch: 0.75, row: 0.6 })
  if (L) for (const s of both) { b.at(s * 1.6, 0, 0.62, () => { b.box(0, 2.35, 0, 0.05, 0.05, 0.3, S.bronze, 'flrt'); b.lit(1.6, () => b.at(0, 2.02, 0.12, () => b.lathe([[0.06, 0], [0.12, 0.1], [0, 0.26]], 5, C.flame))) }) } lamp(b, 0, 2.2, 0.9, 3.4, 1, 3)
}
// ---- roofs to sit under
export function pavilion(b) { // 7 x 7, open all round: a step, eight columns, a tiled roof, two couches and a table
  const L = b.level, W = 3.1; b.box(0, -0.5, 0, 7, 0.66, 7, FLAG, 'fblrt'); if (L === 2) for (const i of range(3)) for (const j of range(3)) b.quad([-2.7 + i * 1.8, 0.175, -0.95 + j * 1.8], [-0.95 + i * 1.8, 0.175, -0.95 + j * 1.8], [-0.95 + i * 1.8, 0.175, -2.7 + j * 1.8], [-2.7 + i * 1.8, 0.175, -2.7 + j * 1.8], [(i + j) % 2 ? S.giallo ?? 0xe0a850 : 0x9c4a3a, MARBLE][(i + j) % 2])
  for (const x of [-W, -1.35, 1.35, W]) for (const z of [-W, W]) if (L || Math.abs(x) > 2) b.at(x, 0.16, z, () => column(b, 3.5, 0.2, { sides: L === 2 ? 9 : 6 })); if (L) for (const s of both) b.at(s * W, 0.16, 0, () => column(b, 3.5, 0.2, { sides: L === 2 ? 9 : 6 }))
  for (const s of both) { b.box(0, 3.66, s * W, 6.7, 0.42, 0.46, V.cream, 'fbd' + (L ? 'lr' : '')); b.box(s * W, 3.66, 0, 0.46, 0.42, 5.7, V.cream, 'lrd'); if (L) for (const [m] of [[faceTo(0, s * (W + 0.23), s > 0 ? 0 : pi)], [faceTo(s * (W + 0.23), 0, (s * pi) / 2)]]) pane(b, m, -3.3, 3.3, 3.8, 3.96, 0.02, RED) }
  b.quad([-W, 3.96, -W], [W, 3.96, -W], [W, 3.96, W], [-W, 3.96, W], 0x9a6238); hipped(b, 0, 0, 6.66, 6.66, 4.08, { rise: 0.5, out: 0.5, pitch: 0.95, row: 1.2 }); b.at(0, 5.95, 0, () => b.lathe([[0.2, 0], [0.12, 0.2], [0.24, 0.45], [0, 0.95]], L ? 6 : 4, S.gilt))
  if (L) { for (const s of both) b.at(s * 2.0, 0.16, -0.6, () => couch(b, 2, { cloth: s > 0 ? V.wine : 0x2f6a72 }), pi / 2); lamp(b, 0, 3, 0, 4, 1, 3.4) }
}
export function stoa(b) { // a covered walk, 5 long and 4.4 deep: columns in front, a painted wall behind. Pieces join end to end
  const L = b.level, back = faceTo(0, -1.9); b.box(0, -0.5, 0, 5, 0.62, 4.4, FLAG, 'fbt')
  b.box(0, 0, -2.1, 5, 4.9, 0.4, CREAM, 'fblr'); pane(b, back, -2.5, 2.5, 0.12, 1.3, 0.02, RED); if (L) { pane(b, back, -2.5, 2.5, 1.3, 1.42, 0.035, V.cream); for (const [u, c] of [[-1.25, 0xb8402c], [1.25, 0x2f6a72]]) { pane(b, back, u - 1.05, u + 1.05, 1.62, 3.4, 0.02, c); if (L === 2) pane(b, back, u - 0.4, u + 0.4, 2.1, 2.9, 0.035, V.cream), pane(b, back, u - 0.32, u + 0.32, 2.18, 2.82, 0.045, 0x8fcfd6) } }
  for (const x of [-1.25, 1.25]) b.at(x, 0.12, 1.75, () => column(b, 3.3, 0.21, { sides: L === 2 ? 9 : 6 })); b.box(0, 3.42, 1.75, 5, 0.4, 0.46, V.cream, 'fbd'); if (L) pane(b, faceTo(0, 1.98), -2.5, 2.5, 3.54, 3.7, 0.02, RED)
  slope(b, (u, s, h) => [-2.5 + 5 * u, 3.74 + 1.25 * s + h, 2.45 - 4.75 * s], 5, 4.9, { pitch: 0.95, row: 1.25 }); b.quad([-2.5, 3.82, 1.9], [-2.5, 4.8, -1.9], [2.5, 4.8, -1.9], [2.5, 3.82, 1.9], 0x8a5636); b.box(0, 4.9, -2.2, 5, 0.16, 0.6, 0xd86a3c, 'fbt'); b.box(0, 3.66, 2.42, 5, 0.12, 0.06, V.wood, 'f')
  if (L) b.box(0, 3.82, 1.9, 5, 0.1, 0.12, V.wood, 'f')
}
export function stoaend(b) { b.box(0, -0.5, 0, 0.4, 4.3, 4.4, CREAM, 'fblr'); for (const s of both) { const q = [[s * 0.2, 3.8, 2.2], [s * 0.2, 3.8, -2.3], [s * 0.2, 5.0, -2.3]]; s > 0 ? b.tri(...q, CREAM) : b.tri(q[1], q[0], q[2], CREAM); pane(b, faceTo(s * 0.2, 0, (s * pi) / 2), -2.2, 2.2, 0, 1.3, 0.02, RED) } b.quad([-0.3, 3.86, 2.5], [0.3, 3.86, 2.5], [0.3, 5.1, -2.4], [-0.3, 5.1, -2.4], 0xd86a3c) }
// ---- two of the people who keep a garden, and one who enjoys it
export const gardener = (b) => person(b, { tunic: 0xb98a4e, staff: true }), waterer = (b) => person(b, { tunic: 0x7d8f58, carry: () => { b.lathe([[0.1, -0.2], [0.24, 0.05], [0.12, 0.3], [0.16, 0.36]], b.fine ? 8 : 5, C.brick) } }), reader = (b) => person(b, { long: true, tunic: 0xeedfb8, cloak: 0x8a3a2c, board: true })
// ---- set pieces: each belongs to one or two gardens
const ringed = (b, n, R, y, h, r, sides, a0 = 0, a1 = tau, step = (a1 - a0) / n, from = a0) => { for (const i of range(n)) { const a = from + step * i; b.at(sin(a) * R, y, cos(a) * R, () => column(b, h, r, { sides }), a) } }
const arcs = (n, a0, a1, fn) => { for (const i of range(n)) fn(a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n, i) }
const pt = (a, r, y) => [sin(a) * r, y, cos(a) * r]
export function tholos(b) { // a small round building like a temple: 3 steps, 8 columns, a cone of tiles. 7.6 across, 7.4 high
  const L = b.level, n = L === 2 ? 24 : L ? 16 : 8
  b.lathe([[3.8, -0.6], [3.8, 0.16], [3.5, 0.16], [3.5, 0.33], [3.2, 0.33], [3.2, 0.49], [0, 0.49]], n, [TUFA[1], FLAG, MARBLE, FLAG, MARBLE, FLAG])
  ringed(b, 8, 2.75, 0.49, 3.7, 0.25, L === 2 ? 10 : L ? 6 : 4, pi / 8, pi / 8 + tau)
  b.lathe([[2.45, 4.19], [3.05, 4.19], [3.05, 4.62], [3.05, 4.72], [3.3, 4.86]], n, [V.cream, V.cream, RED, V.cream]); b.at(0, 4.2, 0, () => b.both(() => b.lathe([[2.5, 0], [1.6, 0.5], [0, 0.7]], L ? 10 : 6, 0x8fb6bf)))
  const N = L === 2 ? 32 : n; arcs(N, 0, tau, (a, c, i) => b.quad(pt(a, 3.4, 4.86), pt(c, 3.4, 4.86), pt(c, 0.25, 6.5), pt(a, 0.25, 6.5), b.jit([0xe37c47, 0xc55230][i % 2], L === 2 ? 0.06 : 0.01))); b.lathe([[0.3, 6.45], [0.14, 6.7], [0.34, 7.0], [0, 7.5]], L ? 7 : 4, S.gilt)
  if (L) b.at(0, 0.49, 0, () => { base(b, 0.7, 0.8); b.at(0, 0.8, 0, () => figure(b, 'lady', { stone: S.gilt, robe: S.gilt, cloak: S.gilt, spear: false }), 0, 1.9) })
}
export const EX = { r: 8, R: 11.6, h: 3.9, wall: 5.2 } // the half-round porch: its columns' radius less 0.3, the outside of its wall, the columns, the wall
export function exedra(b) { // a half-round porch open to +z, its middle at the origin
  const L = b.level, n = L === 2 ? 20 : L ? 14 : 7, A = pi / 2, B = pi * 1.5, { r, R, h, wall: W } = EX, i0 = R - 0.45
  arcs(n, A, B, (a, c, i) => {
    b.quad(pt(a, r, 0.16), pt(c, r, 0.16), pt(c, i0, 0.16), pt(a, i0, 0.16), i % 2 ? FLAG : dim(FLAG, 0.95)); b.quad(pt(c, r, -0.4), pt(a, r, -0.4), pt(a, r, 0.16), pt(c, r, 0.16), MARBLE)
    const inn = (y, Y, o, col) => b.quad(pt(c, i0 - o, y), pt(a, i0 - o, y), pt(a, i0 - o, Y), pt(c, i0 - o, Y), col); inn(0.16, 1.4, 0.02, RED); inn(1.4, W, 0, CREAM); if (L) { inn(1.4, 1.52, 0.035, V.cream); if (L === 2) { const m = (a + c) / 2, w = (c - a) * 0.36; b.quad(pt(m + w, i0 - 0.03, 1.8), pt(m - w, i0 - 0.03, 1.8), pt(m - w, i0 - 0.03, 3.5), pt(m + w, i0 - 0.03, 3.5), i % 2 ? 0x2f6a72 : 0xb8402c) } }
    b.quad(pt(a, R, -0.6), pt(c, R, -0.6), pt(c, R, W), pt(a, R, W), TUFA[i % 4]); b.quad(pt(a, i0, W), pt(a, R, W), pt(c, R, W), pt(c, i0, W), 0xd86a3c)
    b.quad(pt(c, r + 0.05, 0.16 + h), pt(a, r + 0.05, 0.16 + h), pt(a, r + 0.05, 0.62 + h), pt(c, r + 0.05, 0.62 + h), V.cream); if (L) b.quad(pt(c, r + 0.03, 0.3 + h), pt(a, r + 0.03, 0.3 + h), pt(a, r + 0.03, 0.46 + h), pt(c, r + 0.03, 0.46 + h), RED), b.quad(pt(a, r + 0.05, 0.16 + h), pt(c, r + 0.05, 0.16 + h), pt(c, r + 0.55, 0.16 + h), pt(a, r + 0.55, 0.16 + h), S.shade)
    b.quad(pt(a, r + 0.3, 0.6 + h), pt(c, r + 0.3, 0.6 + h), pt(c, i0, W - 0.25), pt(a, i0, W - 0.25), 0x8a5636)
    const m = L === 2 ? 4 : L ? 2 : 1; for (const j of range(m)) { const p = a + ((c - a) * j) / m, q = a + ((c - a) * (j + 1)) / m; b.quad(pt(q, r - 0.4, 0.62 + h), pt(p, r - 0.4, 0.62 + h), pt(p, i0, W + 0.02), pt(q, i0, W + 0.02), b.jit([0xe37c47, 0xc55230, 0xcf5935][(i + j) % 3], 0.05)); if (L === 2) b.limb(pt(p, r - 0.42, 0.68 + h), pt(p, i0, W + 0.08), 0.09, 0.08, 0xd86a3c, 4, false) }
  })
  ringed(b, L ? 13 : 9, r + 0.3, 0.16, h, 0.23, L === 2 ? 9 : L ? 6 : 4, A, B, pi / (L ? 12.4 : 8.3), A + 0.025)
  for (const s of both) { b.box(s * (R + r) / 2, -0.4, 0.1, R - r + 0.1, 5.2, 0.4, CREAM, 'fblr'); pane(b, faceTo(s * (R + r) / 2, 0.3), -(R - r) / 2, (R - r) / 2, 0, 1.4, 0.02, RED); b.box(s * (R + r) / 2, 4.8, 0.1, R - r + 0.7, 0.2, 0.7, 0xd86a3c, 'fblrt') }
  if (L) for (const a of [pi * 0.75, pi, pi * 1.25]) { const p = pt(a, i0 - 0.75, 0.16); b.at(p[0], 0.16, p[2], () => { base(b, 0.7, 0.9); b.at(0, 0.9, 0, () => figure(b, a === pi ? 'hero' : 'lady', { stone: S.luna, robe: S.ivory, cloak: S.luna, spear: false, fine: 0.5 }), 0, 1.9) }, a + pi) }
}
