// The hard parts of the great gardens and the small ones: ways, walls, terraces and stairs, water, seats, statues, small roofs. Each stands on y = 0 with its front to +z.
// Long things come in lengths that join end to end along x. Sizes, solid parts and how a garden is laid out of them: gallery/plan/gardens.js. No plants here: those are the greenery kit's.
import { C, P, dim, mix, pi, hipped, slope, ridge, lamp } from './parts.js'
import { STONE as S, faceTo, pane, figure, person, overArch, archWay, wedges } from './forum.js'
import { V, column, roundTable, couch } from './villa.js'
const tau = 2 * pi, both = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i), { sin, cos } = Math
const fleck = (a, b = 0) => { const v = sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) }
export const TUFA = [0xc2a06c, 0xb5925f, 0xcdae7c, 0xa98a5c], CREAM = 0xf0dcae, RED = 0x9f3a2a, GRAVEL = 0xe3c48f, LAWN = 0x94aa62, FLAG = 0xe6d0a4, MARBLE = [1.06, 1.0, 0.82], WATER = 0x3f97a3
// ---- the ground, one square of 6 x 6, stretched to fit
const sheet = (tone, vary, n) => (b) => {
  const m = b.level === 2 ? n : b.level ? 2 : 1, w = 6 / m
  for (const i of range(m)) for (const j of range(m)) { const x = -3 + i * w, z = -3 + j * w; b.quad([x, 0, z + w], [x + w, 0, z + w], [x + w, 0, z], [x, 0, z], dim(tone, 1 + vary * (fleck(i + 3, j * 7) - 0.5) * (m > 1 ? 2 : 0))) }
}
export const gravel = sheet(GRAVEL, 0.035, 4), lawn = sheet(LAWN, 0.05, 3), flags = sheet(FLAG, 0.06, 5), earth = sheet(0x9a6e46, 0.06, 4)
// The closed underside of eaves, seen by whoever looks up: a flat board from (x0, z0) to (x1, z1) at height y, facing down
const soffit = (b, x0, x1, z0, z1, y, color = 0x7d4a2c) => { if (b.level) b.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color) }
// ---- walls, 5 long
export function wall(b) { // 2.5 high, plastered, a red foot, a coping of tiles
  const L = b.level, x = 2.5
  b.box(0, -0.6, 0, 5, 2.95, 0.46, CREAM, L ? 'fblr' : 'fb')
  for (const m of [faceTo(0, 0.23), faceTo(0, -0.23, pi)]) { pane(b, m, -x, x, -0.6, 0.75, 0.02, RED); if (L) pane(b, m, -x, x, 0.75, 0.84, 0.035, V.cream); if (L === 2) for (const u of [-1.25, 1.25]) pane(b, m, u - 1.05, u + 1.05, 1.02, 2.08, 0.015, 0xe6c78c) }
  const cap = [[0.42, 2.34], [0, 2.6]]; soffit(b, -x, x, -0.42, 0.42, 2.335)
  for (const s of both) { const n = L === 2 ? 8 : 1; for (const i of range(n)) { const a = -x + (5 * i) / n, c = a + 5 / n, q = [[a, cap[0][1], s * 0.42], [c, cap[0][1], s * 0.42], [c, 2.6, 0], [a, 2.6, 0]], t = b.jit([0xe37c47, 0xc55230, 0xcf5935][i % 3], L === 2 ? 0.05 : 0.01); s > 0 ? b.quad(...q, t) : b.quad(q[1], q[0], q[3], q[2], t) } }
  if (L === 2) for (const i of range(6)) { const X = -x + (5 * (i + 0.5)) / 6; for (const s of both) b.limb([X, 2.38, s * 0.42], [X, 2.63, 0], 0.08, 0.07, 0xd86a3c, 3, false) }
}
export function low(b) { // 0.75 high, to sit on
  if (!b.level) return b.box(0, -0.5, 0, 5, 1.25, 0.5, TUFA[0], 'fbt')
  const n = b.fine ? 5 : 2; for (const r of range(b.fine ? 2 : 1)) for (const i of range(n)) { const h = b.fine ? 0.3 : 0.62, w = 5 / n, a = -2.5 + w * i; b.box(a + w / 2, b.fine ? r * 0.31 : 0, 0, w - 0.03, h, 0.44 - 0.02 * fleck(i, r), TUFA[(i + r * 2) % 4], 'fblr') }
  b.box(0, -0.5, 0, 5, 0.52, 0.42, TUFA[1], 'fb'); b.box(0, 0.62, 0, 5, 0.13, 0.56, FLAG, 'fblrtd')
}
export function boxhedge(b) { // a low hedge, 5 long, 0.8 high
  const F = b.fine, n = F ? 5 : b.level ? 2 : 1, G = [0x47683a, 0x567c3e, 0x4d7239]
  if (!b.level) return b.box(0, -0.3, 0, 5, 1.08, 0.72, G[1], 'fbt')
  for (const i of range(n)) { const w = 5 / n, x = -2.5 + w * (i + 0.5), h = 0.76 + 0.07 * fleck(i, 2), t = 0.36, e = 0.07, c = G[i % 3], a = x - w / 2, q = x + w / 2
    for (const s of both) { const f = [[a, -0.3, s * t], [q, -0.3, s * t], [q, h - 0.1, s * (t + 0.03)], [a, h - 0.1, s * (t + 0.03)]], g = [f[3], f[2], [q, h, s * (t - e)], [a, h, s * (t - e)]]; for (const [k, col] of [[f, c], [g, 0x76a04c]]) s > 0 ? b.quad(...k, col, 0.75, 0.75, 1, 1) : b.quad(k[1], k[0], k[3], k[2], col, 0.75, 0.75, 1, 1) }
    b.quad([a, h, t - e], [q, h, t - e], [q, h, e - t], [a, h, e - t], mix(c, 0x9bc060, 0.55)); if (i === 0 || i === n - 1) b.box(i ? 2.5 - 0.02 : -2.5 + 0.02, -0.3, 0, 0.04, h + 0.2, 0.74, c, 'lr') }
}
export function rail(b) { // a balustrade of crossed bars between posts, 5 long, 0.95 high
  if (!b.level) return b.box(0, 0, 0, 5, 0.92, 0.16, dim(MARBLE, 0.92), 'fb')
  b.box(0, 0.8, 0, 5, 0.13, 0.26, MARBLE, 'fbt' + (b.fine ? 'd' : '')); b.box(0, 0, 0, 5, 0.1, 0.24, MARBLE, 'fbt')
  for (const x of [-2.38, 0, 2.38]) b.box(x, 0, 0, 0.22, 0.95, 0.3, MARBLE, 'fblrt')
  const n = b.fine ? 2 : 1; for (const s of both) for (const i of range(n)) { const w = 2.16 / n, a = s * 1.19 - 1.08 + w * i, c = a + w; b.both(() => { b.quad([a, 0.1, 0], [a + 0.1, 0.1, 0], [c, 0.8, 0], [c - 0.1, 0.8, 0], S.ivory); b.quad([c - 0.1, 0.1, 0.01], [c, 0.1, 0.01], [a + 0.1, 0.8, 0.01], [a, 0.8, 0.01], S.ivory) }) }
}
// ---- a terrace's wall, 5 long and 2.6 high, its face at z = 0, a cap on top; with a pier at each end, and one with a niche for a figure
export const retain = (niche) => (b) => {
  const L = b.level, m = faceTo(0, 0), rows = L === 2 ? 3 : L ? 2 : 0, hole = niche ? 0.8 : 0
  for (const r of range(rows)) { const h = 2.6 / rows, n = L === 2 ? 3 : 1, y = r * h; for (const i of range(n)) { const w = 5 / n, o = L === 2 ? (r % 2) * w * 0.5 : 0; let a = Math.max(-2.5, -2.5 + w * i - o), c = -2.5 + w * (i + 1) - (i === n - 1 ? 0 : o); const g = L === 2 ? 0.015 : 0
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
const rimmed = (b, x0, x1) => { for (const s of both) b.box((x0 + x1) / 2, -0.3, s * 1.8, x1 - x0, 0.72, 0.4, MARBLE, b.level ? 'fbtlr' : 'ft') }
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
export const statue = (what, o) => (b) => { if (!b.level) { b.box(0, 0, 0, 0.9, 1.1, 0.9, MARBLE, 'fblrt'); return b.box(0, 1.1, 0, 0.55, 2, 0.4, S.luna, 'fblrt') } base(b, 0.86, 1.1); b.at(0, 1.1, 0, () => figure(b, what, { stone: S.luna, robe: S.ivory, cloak: S.luna, spear: false, ...o }), 0, 2.1) }
export function urn(b) { const L = b.level; if (!L) return b.box(0, 0, 0, 0.6, 1.6, 0.6, MARBLE, 'fblrt'); base(b, 0.6, 0.62); b.at(0, 0.62, 0, () => { b.lathe(L ? [[0.2, 0], [0.09, 0.14], [0.3, 0.36], [0.4, 0.68], [0.34, 0.92], [0.47, 1.04], [0.36, 1.04], [0, 0.95]] : [[0.1, 0], [0.4, 0.7], [0.45, 1.04], [0, 1]], L === 2 ? 10 : L ? 6 : 4, MARBLE); if (L === 2) for (const s of both) { b.limb([s * 0.36, 0.5, 0], [s * 0.56, 0.72, 0], 0.045, 0.04, MARBLE, 4, false); b.limb([s * 0.56, 0.72, 0], [s * 0.42, 0.98, 0], 0.04, 0.04, MARBLE, 4, false) } }) }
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
  hipped(b, 0, 0, 6, 1.14, 3.72, { rise: 0.5, out: 0.42, pitch: 0.75, row: 0.6 }); soffit(b, -3.42, 3.42, -0.99, 0.99, 3.57)
  if (L) for (const s of both) { b.at(s * 1.6, 0, 0.62, () => { b.box(0, 2.35, 0, 0.05, 0.05, 0.3, S.bronze, 'flrt'); b.lit(1.6, () => b.at(0, 2.02, 0.12, () => b.lathe([[0.06, 0], [0.12, 0.1], [0, 0.26]], 5, C.flame))) }) } lamp(b, 0, 2.2, 0.9, 3.4, 1, 3)
}
// ---- roofs to sit under
export function pavilion(b) { // 7 x 7, open all round: a step, eight columns, a tiled roof, two couches and a table
  const L = b.level, W = 3.1; b.box(0, -0.5, 0, 7, 0.66, 7, FLAG, 'fblrt'); if (L === 2) for (const i of range(3)) for (const j of range(3)) b.quad([-2.7 + i * 1.8, 0.175, -0.95 + j * 1.8], [-0.95 + i * 1.8, 0.175, -0.95 + j * 1.8], [-0.95 + i * 1.8, 0.175, -2.7 + j * 1.8], [-2.7 + i * 1.8, 0.175, -2.7 + j * 1.8], [(i + j) % 2 ? S.giallo ?? 0xe0a850 : 0x9c4a3a, MARBLE][(i + j) % 2])
  for (const x of [-W, -1.35, 1.35, W]) for (const z of [-W, W]) if (L || Math.abs(x) > 2) b.at(x, 0.16, z, () => column(b, 3.5, 0.2, { sides: L === 2 ? 9 : 6 })); if (L) for (const s of both) b.at(s * W, 0.16, 0, () => column(b, 3.5, 0.2, { sides: L === 2 ? 9 : 6 }))
  for (const s of both) { b.box(0, 3.66, s * W, 6.7, 0.42, 0.46, V.cream, 'fbd' + (L ? 'lr' : '')); b.box(s * W, 3.66, 0, 0.46, 0.42, 5.7, V.cream, 'lrd'); if (L) for (const [m] of [[faceTo(0, s * (W + 0.23), s > 0 ? 0 : pi)], [faceTo(s * (W + 0.23), 0, (s * pi) / 2)]]) pane(b, m, -3.3, 3.3, 3.8, 3.96, 0.02, RED) }
  b.quad([-W, 3.96, -W], [W, 3.96, -W], [W, 3.96, W], [-W, 3.96, W], 0x9a6238); hipped(b, 0, 0, 6.66, 6.66, 4.08, { rise: 0.5, out: 0.5, pitch: 0.95, row: 1.2 }); soffit(b, -3.83, 3.83, -3.83, 3.83, 3.89); b.at(0, 5.95, 0, () => b.lathe([[0.2, 0], [0.12, 0.2], [0.24, 0.45], [0, 0.95]], L ? 6 : 4, S.gilt))
  if (L) { for (const s of both) b.at(s * 2.0, 0.16, -0.6, () => couch(b, 2, { cloth: s > 0 ? V.wine : 0x2f6a72 }), pi / 2); lamp(b, 0, 3, 0, 4, 1, 3.4) }
}
export function stoa(b) { // a covered walk, 5 long and 4.4 deep: columns in front, a painted wall behind. Pieces join end to end
  const L = b.level, back = faceTo(0, -1.9); b.box(0, -0.5, 0, 5, 0.62, 4.4, FLAG, 'fbt')
  b.box(0, 0, -2.1, 5, 4.9, 0.4, CREAM, 'fblr'); pane(b, back, -2.5, 2.5, 0.12, 1.3, 0.02, RED); if (L) { pane(b, back, -2.5, 2.5, 1.3, 1.42, 0.035, V.cream); for (const [u, c] of [[-1.25, 0xb8402c], [1.25, 0x2f6a72]]) { pane(b, back, u - 1.05, u + 1.05, 1.62, 3.4, 0.02, c); if (L === 2) pane(b, back, u - 0.4, u + 0.4, 2.1, 2.9, 0.035, V.cream), pane(b, back, u - 0.32, u + 0.32, 2.18, 2.82, 0.045, 0x8fcfd6) } }
  for (const x of [-1.25, 1.25]) b.at(x, 0.12, 1.75, () => column(b, 3.3, 0.21, { sides: L === 2 ? 7 : 5 })); b.box(0, 3.42, 1.75, 5, 0.4, 0.46, V.cream, 'fbd'); if (L) pane(b, faceTo(0, 1.98), -2.5, 2.5, 3.54, 3.7, 0.02, RED)
  slope(b, (u, s, h) => [-2.5 + 5 * u, 3.74 + 1.25 * s + h, 2.45 - 4.75 * s], 5, 4.9, { pitch: 1.25, row: 1.7 }); b.quad([-2.5, 3.82, 1.9], [-2.5, 4.8, -1.9], [2.5, 4.8, -1.9], [2.5, 3.82, 1.9], 0x8a5636); b.box(0, 4.9, -2.2, 5, 0.16, 0.6, 0xd86a3c, 'fbt'); b.box(0, 3.66, 2.42, 5, 0.12, 0.06, V.wood, 'f'); soffit(b, -2.5, 2.5, 1.5, 2.45, 3.72)
  if (L) b.box(0, 3.82, 1.9, 5, 0.1, 0.12, V.wood, 'f')
}
export function stoaend(b) { b.box(0, -0.5, 0, 0.4, 4.3, 4.4, CREAM, 'fblr'); for (const s of both) { const q = [[s * 0.2, 3.8, 2.2], [s * 0.2, 3.8, -2.3], [s * 0.2, 5.0, -2.3]]; s > 0 ? b.tri(...q, CREAM) : b.tri(q[1], q[0], q[2], CREAM); pane(b, faceTo(s * 0.2, 0, (s * pi) / 2), -2.2, 2.2, 0, 1.3, 0.02, RED) } b.quad([-0.3, 3.86, 2.5], [0.3, 3.86, 2.5], [0.3, 5.1, -2.4], [-0.3, 5.1, -2.4], 0xd86a3c); if (b.level) b.quad([-0.3, 3.85, 2.5], [-0.3, 5.09, -2.4], [0.3, 5.09, -2.4], [0.3, 3.85, 2.5], 0x8a5636) }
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
// One bay of the curved fountain front, 4.4 along x, its face at z = 0: an arch with falling water below, an arch of an upper walk over it, a flat top 7.8 up with a balustrade; a basin stands before it.
// Bays stand side by side round the curve. kind: 'water' or 'figure' (somebody in marble instead of the water)
export const BAY = { w: 4.4, floor: 3.9, top: 7.8, basin: 3 }
export const bay = (kind) => (b) => {
  const L = b.level, m = faceTo(0, 0), w = BAY.w / 2 + 0.06, r = 1.3, F = BAY.floor, H = BAY.top, blue = 0x2f7f8c, deep = 0x24606e
  const storey = (y, spring, top, back, side, depth) => {
    const f = (u, v, h) => [u, y + v, h]
    if (!L) { pane(b, f, -w, w, 0, top, 0, CREAM); pane(b, f, -r, r, 0.1, spring + 0.9, 0.05, back); return }
    for (const s of both) pane(b, f, s > 0 ? r : -w, s > 0 ? w : -r, 0, spring, 0, CREAM)
    const N = L === 2 ? 8 : 6, Y = (u) => (Math.abs(u) >= r ? spring : spring + Math.sqrt(r * r - u * u)); for (const i of range(N)) { const p = -w + (2 * w * i) / N, q = p + (2 * w) / N; b.quad(f(p, Y(p), 0), f(q, Y(q), 0), f(q, top, 0), f(p, top, 0), CREAM) }
    const n = L === 2 ? 6 : 4, A = (a, h) => f(cos(a) * r, spring + sin(a) * r, h); for (const s of both) { const q = [f(s * r, 0, -depth), f(s * r, 0, 0), f(s * r, spring, 0), f(s * r, spring, -depth)]; b.quad(...(s > 0 ? q : q.reverse()), side) }
    for (const i of range(n)) { const a = (pi * i) / n, c = (pi * (i + 1)) / n; b.quad(A(a, 0), A(c, 0), A(c, -depth), A(a, -depth), side, 0.8, 0.8, 0.6, 0.6); b.tri(A(a, -depth), A(c, -depth), f(0, spring, -depth), back); const R = r + 0.26, B = (q) => f(cos(q) * R, spring + sin(q) * R, 0.07), E = (q) => f(cos(q) * r, spring + sin(q) * r, 0.07); b.quad(B(a), B(c), E(c), E(a), i % 2 ? RED : V.ochre); if (L === 2) b.quad(E(a), E(c), f(cos(c) * r, spring + sin(c) * r, 0), f(cos(a) * r, spring + sin(a) * r, 0), dim(RED, 0.6)) }
    pane(b, f, -r, r, 0, spring, -depth, back); b.quad(f(-r, 0, 0), f(r, 0, 0), f(r, 0, -depth), f(-r, 0, -depth), FLAG)
  }
  storey(0, 1.95, F - 0.3, kind === 'water' ? blue : deep, 0x8fc4c4, 0.95); storey(F, 1.75, H - F - 0.3, 0xb8402c, 0xe6c78c, 1.5)
  for (const [y, o] of [[F - 0.3, 0.3], [H - 0.3, 0.42]]) { if (L) b.box(0, y, 0, 2 * w, 0.14, 2 * o * 0.7, MARBLE, 'fd'); b.box(0, y + (L ? 0.14 : 0), 0, 2 * w, L ? 0.16 : 0.3, 2 * o, V.cream, L ? 'ftd' : 'f') }
  for (const y of [0, F]) for (const s of L ? both : []) { const h = (y ? H - F : F) - 0.3; b.at(s * BAY.w / 2, y, 0.02, () => { b.box(0, 0, 0, 0.62, 0.3, 0.7, MARBLE, 'fblrt'); b.lathe([[0.25, 0.3], [0.2, h - 0.42], [0.32, h - 0.12], [0.32, h]], L === 2 ? 6 : 5, y ? 0xe2b766 : MARBLE, -pi / 2, pi / 2) }) }
  // the top: a strip of slabs and the balustrade
  b.quad([-w, H, 0.3], [w, H, 0.3], [w, H, -2.6], [-w, H, -2.6], FLAG); b.box(0, H + 0.02, -0.1, 2 * w, 0.95, 0.24, MARBLE, 'fbt'); if (L) for (const s of both) for (const u of [0.55, 1.65]) for (const f of [faceTo(0, 0.03), faceTo(0, -0.23, pi)]) pane(b, f, s * u - 0.4, s * u + 0.4, H + 0.22, H + 0.78, 0.01, 0xb0573a)
  // the basin at its foot
  const B = BAY.basin; b.quad([-w, 0.4, B - 0.4], [w, 0.4, B - 0.4], [w, 0.4, -0.02], [-w, 0.4, -0.02], WATER); b.box(0, -0.3, B - 0.2, 2 * w, 0.92, 0.4, MARBLE, L ? 'fbtlr' : 'ft')
  if (kind === 'water') { b.sway(0.02, () => { const n = L === 2 ? 5 : 2; for (const i of range(n)) { const x = -0.7 + (1.4 * i) / (n - 1), t = L === 2 ? 0.13 : 0.3; b.both(() => { b.quad([x - t, 1.7, -0.5], [x + t, 1.7, -0.5], [x + t, 1.6, -0.1], [x - t, 1.6, -0.1], 0xdff4ee); b.quad([x - t * 1.2, 0.4, 0.75], [x + t * 1.2, 0.4, 0.75], [x + t, 1.6, -0.1], [x - t, 1.6, -0.1], 0xcdebe6) }) } }); if (L) b.box(0, 1.55, -0.65, 2.3, 0.16, 0.5, MARBLE, 'fblrtd') }
  else if (L) b.at(0, 0.38, -0.4, () => { b.box(0, 0, 0, 1, 0.5, 0.7, MARBLE, 'fblrt'); b.at(0, 0.5, 0, () => figure(b, 'lady', { stone: S.luna, robe: S.ivory, cloak: S.luna, spear: false, fine: 0.5 }), 0, 1.95) })
}
export function longwall(b) { // the plain garden wall for the largest lots, 10 long, 2.9 high: high enough to fight from
  const L = b.level, c = [[0.42, 2.72], [0, 3]]; b.box(0, -0.6, 0, 10, 3.36, 0.5, TUFA[2], L ? 'fblr' : 'fb'); soffit(b, -5, 5, -0.42, 0.42, 2.715)
  for (const s of both) { b.quad(...(s > 0 ? [[-5, 2.72, 0.42], [5, 2.72, 0.42], [5, 3, 0], [-5, 3, 0]] : [[5, 2.72, -0.42], [-5, 2.72, -0.42], [-5, 3, 0], [5, 3, 0]]), 0xcf5d36); if (L) { const m = s > 0 ? faceTo(0, 0.25) : faceTo(0, -0.25, pi); pane(b, m, -5, 5, -0.6, 0.5, 0.03, TUFA[1]); for (const x of [-5, 0]) b.box(x + 0.35, -0.6, s * 0.32, 0.7, 3.3, 0.16, TUFA[0], 'fblr'); if (L === 2) for (const x of [-2.5, 2.5]) pane(b, m, x - 1.7, x + 1.7, 0.95, 2.3, 0.02, CREAM) } }
}
// An arch in a face m, half width w, with what lies behind it closed `depth` back
function archIn(b, m, w, r, spring, top, depth, face, side, back) {
  const L = b.level, n = L === 2 ? 8 : 4
  if (!L) { pane(b, m, -w, w, 0, top, 0, face); return pane(b, m, -r, r, 0, spring + r * 0.75, 0.05, back) }
  for (const s of both) pane(b, m, s > 0 ? r : -w, s > 0 ? w : -r, 0, top, 0, face)
  overArch(b, m, r, spring, r, top, face, { n }); archWay(b, m, r, spring, depth, side, side, n)
  pane(b, m, -r, r, 0, spring, -depth, back); for (const i of range(n)) { const A = (q) => m(cos((pi * q) / n) * r, spring + sin((pi * q) / n) * r, -depth); b.tri(A(i), A(i + 1), m(0, spring, -depth), back) }
  b.quad(m(-r, 0.02, 0), m(r, 0.02, 0), m(r, 0.02, -depth), m(-r, 0.02, -depth), FLAG); wedges(b, m, r, 0.3, spring, 0xd98a4a, { n, h: 0.05, other: RED })
}
const cornice = (b, x, y, z, w, d, c = V.cream) => b.box(x, y, z, w, 0.34, d, c, 'fblrt' + (b.level ? 'd' : ''))
export function dome(b) { // the pavilion of the valley garden: a round hall under a dome, a wide room before it with rooms on two floors at its sides and a terrace on top. 24 across, 24 deep, 15 high, its front to +z
  const L = b.level, n = L === 2 ? 32 : L ? 20 : 8, brick = 0xc98a5a, R = 6.9
  b.at(0, 0, -4.6, () => {
    b.lathe([[R, -0.6], [R, 9]], n, brick); b.lathe([[R, 9], [R + 0.3, 9.1], [R + 0.3, 9.5], [R - 0.2, 9.6]], n, V.cream)
    b.lathe([[R - 0.2, 9.6], [6.2, 11.2], [4.8, 12.9], [2.6, 14.1], [0, 14.5]], n, [dim(TUFA[2], 1), dim(TUFA[0], 1), TUFA[2], TUFA[0]])
    if (L) for (const i of range(8)) { const a = (i * tau) / 8, w = 0.16, P2 = [[6.75, 9.65], [6.3, 11.25], [4.9, 13], [2.65, 14.2], [0.1, 14.6]]; for (const j of range(4)) { const [r, y] = P2[j], [q, h] = P2[j + 1]; b.quad(pt(a - w, r, y), pt(a + w, r, y), pt(a + w, q, h), pt(a - w, q, h), 0xdfa36a) } }
    if (L) for (const i of range(5)) { const a = pi / 2 + 0.35 + (i * (pi - 0.7)) / 4; pane(b, faceTo(sin(a) * R, cos(a) * R, a), -0.8, 0.8, 5.6, 7.8, 0.06, 0x4c3026) }
  })
  b.box(0, -0.6, 4.7, 23.6, 9.6, 8.6, brick, 'blr'); b.quad([-11.8, 9, 9], [11.8, 9, 9], [11.8, 9, 0.4], [-11.8, 9, 0.4], FLAG); pane(b, faceTo(0, 9), -11.8, 11.8, -0.6, 0, 0, TUFA[1])
  const f = faceTo(0, 9), part = (x) => (u, y, h) => f(u + x, y, h), upper = (x) => (u, y, h) => f(u + x, y + 5, h)
  archIn(b, part(0), 3.4, 2.4, 4.6, 9, 3.4, CREAM, 0xe6c78c, 0x8f3426)
  for (const s of both) { for (const [x, w] of [[4.8, 1.4], [7.6, 1.4], [10.4, 1.4]]) { archIn(b, part(s * x), w, 0.85, 2.7, 5, 1.2, CREAM, 0xe6c78c, x > 7 && x < 8 ? 0x2f6a72 : 0x8f3426); const m = upper(s * x); pane(b, m, -w, w, 0, 4, 0, CREAM); pane(b, m, -0.6, 0.6, 1.1, 2.8, 0.03, 0x4c3026) } if (L) { b.at(s * 3.1, 0, 9.25, () => column(b, 8.5, 0.34, { sides: L === 2 ? 9 : 6 })); pane(b, f, s > 0 ? 3.4 : -11.8, s > 0 ? 11.8 : -3.4, 4.7, 5, 0.12, V.cream) } }
  cornice(b, 0, 8.6, 9.1, 24, 0.9); b.box(0, 9, 8.9, 23.6, 0.95, 0.26, MARBLE, 'fbt'); for (const s of both) b.box(s * 11.7, 9, 4.7, 0.26, 0.95, 8.4, MARBLE, 'lrt')
}
export function tower(b) { // a plain square tower with an open top storey, 8 across, 25 high. Its look is a guess
  const L = b.level, H = 17.5, W = 3.7; b.box(0, -0.6, 0, 8.4, 2.4, 8.4, TUFA[1], 'fblrt'); b.box(0, 1.8, 0, 2 * W, H - 1.8, 2 * W, CREAM, 'fblr')
  for (const y of L ? [6.8, 12] : []) cornice(b, 0, y, 0, 7.8, 7.8); cornice(b, 0, H, 0, 8.6, 8.6)
  for (const i of range(4)) { const m = faceTo(sin((i * pi) / 2) * W, cos((i * pi) / 2) * W, (i * pi) / 2); if (L) { for (const y of [3.6, 8.6, 14]) for (const u of y > 13 ? [-1.8, 0, 1.8] : [0]) pane(b, m, u - 0.32, u + 0.32, y, y + 1.6, 0.03, 0x4c3026); for (const s of both) pane(b, m, s > 0 ? W - 0.6 : -W, s > 0 ? W : 0.6 - W, 1.8, H, 0.05, dim(CREAM, 0.94)) } if (!i) pane(b, faceTo(0, 4.2), -0.8, 0.8, 0, 1.8, 0.03, 0x5a3322) }
  b.at(0, H + 0.34, 0, () => { b.quad([-4, 0.01, 4], [4, 0.01, 4], [4, 0.01, -4], [-4, 0.01, -4], FLAG); const c = [-3.2, 3.2]; for (const x of c) for (const z of c) b.box(x, 0, z, 1, 3.9, 1, CREAM, 'fblr'); if (L) for (const u of [-1.1, 1.1]) for (const s of both) { b.at(u, 0, s * 3.3, () => column(b, 3.9, 0.24, { sides: L === 2 ? 8 : 5 })); b.at(s * 3.3, 0, u, () => column(b, 3.9, 0.24, { sides: L === 2 ? 8 : 5 })) }
    if (L) for (const s of both) { b.box(0, 0, s * 3.4, 5.4, 0.85, 0.16, MARBLE, 'fbt'); b.box(s * 3.4, 0, 0, 0.16, 0.85, 5.4, MARBLE, 'lrt') }
    b.box(0, 3.9, 0, 7.6, 0.5, 7.6, V.cream, 'fblrd'); hipped(b, 0, 0, 7.6, 7.6, 4.5, { rise: 0.5, out: 0.6, pitch: 0.95, row: 1.2 }); soffit(b, -4.4, 4.4, -4.4, 4.4, 4.24) })
}
export function auditorium(b) { // the half-sunken hall, 24.1 long and 10.6 wide, its round end to -z; its front, at z = 0, looks to +z. Within the great arch the seven steps with water, brought forward so that one sees them
  const L = b.level, w = 5.3, Z = -18.8, top = 5, n = L === 2 ? 10 : 6, brick = 0xb98a58, f = faceTo(0, 0)
  for (const s of both) pane(b, faceTo(s * w, Z / 2, (s * pi) / 2), Z / 2, -Z / 2, -0.6, top, 0, brick)
  arcs(n, pi / 2, 1.5 * pi, (a, c, i) => { const q = (a, y) => [sin(a) * w, y, Z + cos(a) * w]; b.quad(q(a, -0.6), q(c, -0.6), q(c, top), q(a, top), brick); b.tri(q(a, top), q(c, top), [0, top + 2.2, Z], [0xd8693c, 0xc55230][i % 2]) })
  for (const i of range(L ? 6 : 2)) { const N = L ? 6 : 2, y = (u) => top + 2.2 * (1 - (u / w) ** 2), a = -w + (2 * w * i) / N, c = a + (2 * w) / N; b.quad([a, y(a), 0], [c, y(c), 0], [c, y(c), Z], [a, y(a), Z], [0xd8693c, 0xc55230][i % 2]); b.quad([a, top, 0], [c, top, 0], [c, y(c), 0], [a, y(a), 0], CREAM) }
  archIn(b, f, w, 2.7, 2.1, top, 5, CREAM, 0x8f3426, 0x3c6f5e); cornice(b, 0, top - 0.3, 0.1, 2 * w + 0.4, 0.5)
  if (L) { for (const i of range(7)) { const r = 2.6 - i * 0.3; b.box(0, i * 0.32, -4.9 + r / 2, 5.3, 0.32, r, i % 2 ? MARBLE : FLAG, 'ft') } b.sway(0.02, () => { for (const i of range(7)) { const z = -4.9 + 2.6 - i * 0.3; b.quad([-0.9, i * 0.32, z + 0.03], [0.9, i * 0.32, z + 0.03], [0.9, i * 0.32 + 0.33, z + 0.02], [-0.9, i * 0.32 + 0.33, z + 0.02], 0xcdebe6) } }) }
}
export function villa(b) { // a small country house, 17 wide and 10 deep: white walls, a porch of four columns, a roof of tiles
  const L = b.level, f = faceTo(0, 3.4), W = 8.5; b.box(0, -0.5, -0.8, 2 * W, 5.1, 8.4, CREAM, 'fblr'); for (const [m, w] of [[f, W], [faceTo(0, -5, pi), W], [faceTo(W, -0.8, pi / 2), 4.2], [faceTo(-W, -0.8, -pi / 2), 4.2]]) { pane(b, m, -w, w, -0.5, 1.1, 0.03, RED); if (L) for (const u of w > 5 ? [-6.6, -4.2, 4.2, 6.6] : [-1.8, 1.8]) pane(b, m, u - 0.4, u + 0.4, 2, 3.3, 0.04, 0x4c3026) }
  hipped(b, 0, -0.8, 2 * W, 8.4, 4.6, { rise: 0.45, out: 0.6, pitch: 0.95, row: 1.25 }); soffit(b, -9.1, 9.1, -5.6, 4, 4.39); pane(b, f, -0.8, 0.8, 0.1, 2.7, 0.05, 0x6a3a24)
  b.box(0, -0.5, 4.6, 7, 0.66, 2.6, FLAG, 'flrt'); for (const x of [-3, -1.1, 1.1, 3]) b.at(x, 0.16, 5.5, () => column(b, 3.1, 0.22, { sides: L === 2 ? 9 : 6 })); b.box(0, 3.26, 4.5, 6.9, 0.4, 2.4, V.cream, 'flrd')
  const q = [[-3.7, 3.64, 5.95], [3.7, 3.64, 5.95], [3.7, 4.5, 3.3], [-3.7, 4.5, 3.3]]; b.quad(...q, 0xcf5d36); for (const s of both) { const t = [[s * 3.45, 3.62, 5.7], [s * 3.45, 3.62, 3.4], [s * 3.45, 4.4, 3.4]]; s > 0 ? b.tri(...t, CREAM) : b.tri(t[1], t[0], t[2], CREAM) }
}
export const guard = (b) => person(b, { tunic: 0x9a3026, cloak: 0x5a3a26, staff: true, hair: 0xb98a3c })
export function footing(b) { b.box(0, -1, 0, 5, 1, 0.6, TUFA[1], 'fblr') } // under a garden wall where the ground falls away, 5 long; stretched to its depth
export function obelisk(b) { // of red granite, 17 high with its base. That one stood in the gardens of Sallust is known, not where
  const r = 0.66, t = 0.44, y = 2.7, Y = 15.6, stone = 0xc27a5c, q = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
  const far = !b.level; b.box(0, -0.5, 0, 3, 0.9, 3, FLAG, far ? 'fbt' : 'fblrt'); b.box(0, 0.4, 0, 1.9, 2.3, 1.9, MARBLE, far ? 'fblr' : 'fblrt')
  for (const i of range(4)) { const [a, c] = q[i], [d, e] = q[(i + 1) % 4], tone = dim(stone, i % 2 ? 0.94 : 1); b.quad([a * r, y, c * r], [d * r, y, e * r], [d * t, Y, e * t], [a * t, Y, c * t], tone); b.tri([a * t, Y, c * t], [d * t, Y, e * t], [0, Y + 1.2, 0], S.gilt) }
}
