// Domitian's palace on the Palatine, finished about AD 92. Out of doors: `state` (porch, great court with the maze pool, the outside of the great halls, fountain rooms, terrace), `private` (Minerva's court, galleries,
// curved front), `sunk` (the sunken court and its stair), `stadium` (the long garden). Rooms, each loaded by itself: `throne`, `basilica`, `shrine` (with the store room), `dining`, `small` (the eight-sided hall, two rooms
// below, the study). `shut` closes the shell while the rooms are away. All measures come from D in gallery/plan/palatine.js.
import { garland, hanging } from '../kit/kit.js'
import { C, P, dim, mix, amphora, fleck } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, frontX, courtCols, throneCols, basilicaCols, diningCols, minervaCols, piers, things, stairAt } from '../gallery/plan/palatine.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, hypot, max, min, round, floor } = Math
const { STONE: S, range, faceTo, under, on, pane, skin, lamp, bar, slab } = K
const { F, LOW, ax, step } = D, SIDES = [1, -1], N2 = (b) => b.level === 2
const T = D.front, H = D.throne, B = D.basilica, R = D.shrine, Q = D.cellar, CT = D.court, O = D.hall8, DN = D.dining, Y = D.fountains, W = D.terrace, M = D.minerva, U = D.sunk, V = D.curve, A = D.stadium
const WHITE = S.luna, IVORY = S.ivory, GILT = S.gilt, PINK = 0xdc948a, PINKV = 0xb96a68, GREEN = 0xa9bd97, YELLOW = 0xeab04c, STUCCO = [1.1, 1.0, 0.76], BRICK = 0xc27a55, GLASSY = [1.2, 1.14, 0.98], RED = 0xa63a34, WINE = 0x7c2f3a, BASALT = 0x3f4a48
const WATER = 0x3ba7b2, DEEP = 0x23889b, EDGE = 0x6cc6c4, SHINE = 0xbfeee6, FOAM = 0xe4f7ee, SAND = 0xe2c494, GRASS = 0x94aa62, SOIL = 0x8a6242, NIGHT = 0x4a3a34
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], BOX = [0x47683a, 0x5f8a44, 0x82a854], LAUREL = [0x35603a, 0x4d8042, 0x79a552], ROSE = [0xd8345c, 0xe8587a, 0xf08aa0, 0xf6e2da]
const lerp = (a, c, t) => a + (c - a) * t
// ---- walls that look along an axis. s: 'f' +z, 'b' -z, 'r' +x, 'l' -x; at: where; spans and holes in model coordinates, holes [from, to, low, high]
const side = (s, at) => (s === 'f' ? faceTo(0, at) : s === 'b' ? faceTo(0, at, pi) : faceTo(at, 0, s === 'r' ? pi / 2 : -pi / 2)), sp = (s, a, c) => (s === 'f' || s === 'l' ? [a, c] : [-c, -a])
function wall(b, s, at, a, c, y0, y1, what, { holes = [], du = 4.6, dv = 2.8, ...o } = {}) {
  const m = side(s, at), [u0, u1] = sp(s, a, c), hs = b.level ? holes.map((q) => [...sp(s, q[0], q[1]), q[2], q[3]]) : []
  if (Array.isArray(what) && Array.isArray(what[0])) cladding(b, m, u0, u1, what, { holes: hs, du, ...o }); else skin(b, m, u0, u1, y0, y1, what, { holes: hs, du: b.level ? du : 99, dv: b.level ? dv : 99, vary: b.level ? 0.035 : 0 })
}
function cladding(b, m, u0, u1, bands, o = {}) { // bands that stand out also get an underside, so no slit shows from below
  K.veneer(b, m, u0, u1, bands, o); if (b.level) for (const [i, [v0, , c, h = 0]] of bands.entries()) if (h && i) skin(b, (u, v) => m(u, v0, v), u0, u1, 0, h, typeof c === 'string' ? S[c] : c, { holes: (o.holes || []).filter((q) => q[2] < v0 && q[3] > v0).map((q) => [q[0], q[1], -1, 9]), du: o.curved ? o.du : 99, dv: 9 })
}
const trim = (b, s, at, a, c, y, high = 0.32, out = 0.24, color = WHITE, ends = '') => K.run(b, side(s, at), ...sp(s, a, c), b.level ? [[0, y - high], [out * 0.6, y - high * 0.6, 0.8], [out, y - high * 0.35], [out, y], [0, y + 0.01]] : [[0, y - high], [out, y - high], [out, y], [0, y + 0.01]], color, { step: b.level ? 9 : 99, ends })
const down = (b, x0, x1, z0, z1, y, color, k = 0.85) => b.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color, k, k, k, k) // seen from below
const deck = (b, x0, x1, z0, z1, y, color, nx = 1, nz = 1) => { if (!N2(b)) return slab(b, x0, x1, z0, z1, y, typeof color === 'function' ? color(0, 0) : color); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) slab(b, lerp(x0, x1, i / nx), lerp(x0, x1, (i + 1) / nx), lerp(z0, z1, j / nz), lerp(z0, z1, (j + 1) / nz), y, b.jit(typeof color === 'function' ? color(i, j) : color, 0.035)) }
// ---- roofs. A slope looking to s, from its eave at `lo` to `hi`; a..c along the eave, a2..c2 along the top.
const tiled = (b, map, len, o) => { K.ribRoof(b, map, len, o); const n = b.level === 2 ? o.rows : 1; for (let j = 1; j < n; j++) { const t = j / n, k = o.bend || 1; for (let i = 0; i < k; i++) b.quad(map(i / k, t, -0.03), map((i + 1) / k, t, -0.03), map((i + 1) / k, t, 0.06), map(i / k, t, 0.06), 0xa8462a) } }
function lean(b, s, a, c, lo, hi, ylo, yhi, { a2 = a, c2 = c, rows = 2, pitch = 1.45, shades = TILE } = {}) {
  const fwd = s === 'f' || s === 'l', len = c - a
  tiled(b, (u, t, h) => { const q = fwd ? u : 1 - u, w = lerp(lerp(a, a2, t), lerp(c, c2, t), q), d = lerp(lo, hi, t), y = lerp(ylo, yhi, t) + h; return s === 'f' || s === 'b' ? [w, y, d] : [d, y, w] }, len, { rows, pitch, rib: 0.32, shades })
}
function gable(b, x0, x1, z0, z1, eave, ridge, { over = 0.45, face = STUCCO, ends = 'fb', picture } = {}) {
  const cx = (x0 + x1) / 2, X = (x1 - x0) / 2, k = (ridge - eave) / X, ye = eave - k * over, za = z0 - over, zb = z1 + over
  lean(b, 'r', za, zb, x1 + over, cx, ye, ridge); lean(b, 'l', za, zb, x0 - over, cx, ye, ridge)
  b.box(cx, ridge - 0.04, (za + zb) / 2, 0.42, 0.24, zb - za, 0xf08a52, 'fblrt')
  for (const e of SIDES) { const x = cx + e * (X + over); b.box(x, ye - 0.36, (za + zb) / 2, 0.24, 0.3, zb - za, WHITE, 'fblrd'); const a = cx + e * X, q = [[a, ye - 0.2, za], [x, ye - 0.2, za], [x, ye - 0.2, zb], [a, ye - 0.2, zb]]; b.quad(...(e > 0 ? q : [q[1], q[0], q[3], q[2]]), S.shade, 0.75, 0.75, 0.75, 0.75) }
  for (const s of ends) { const z = s === 'f' ? z1 : z0, m = faceTo(cx, z, s === 'f' ? 0 : pi), zz = s === 'f' ? zb : za, m2 = faceTo(cx, zz, s === 'f' ? 0 : pi)
    b.tri(m(-X, eave, 0), m(X, eave, 0), m(0, ridge, 0), face)
    for (const e of SIDES) { bar(b, m2, e * (X + over + 0.05), ye - 0.1, 0, ridge - 0.12, 0.36, 0.06, WHITE); const p = m2(e * (X + over), ye - 0.28, 0), q = m2(0, ridge - 0.3, 0), r = m(0, ridge - 0.3, 0), t = m(e * (X + over), ye - 0.28, 0); b.quad(...(e > 0 ? [p, q, r, t] : [q, p, t, r]), S.shade, 0.7, 0.7, 0.7, 0.7) }
    if (picture) picture(m, X)
  }
}
// ---- a colonnade round an open court: beams, ceilings and roofs. w: the walls [x0, x1, z0, z1]; c: the line of the columns; on: which sides ('nswe') stand
function portico(b, w, c, top, high, rise, { on: sides = 'nswe', t = 0.3, back = GREEN, frieze = IVORY, joist = WHITE, plain = true } = {}) {
  const [X0, X1, Z0, Z1] = w, [x0, x1, z0, z1] = c, has = (s) => sides.includes(s), e = t + 0.44 * high, yc = top + high * 0.62, yr = top + high + 0.02, yw = yr + rise
  const za = has('n') ? z0 + t : z0 - t, zb = has('s') ? z1 - t : z1 + t, L = [['n', 'f', 'b', z0, 1], ['s', 'b', 'f', z1, -1], ['w', 'r', 'l', x0, 1], ['e', 'l', 'r', x1, -1]]
  for (const [k, s, o, q, d] of L) {
    if (!has(k)) continue
    const ns = k === 'n' || k === 's', a = ns ? x0 + t : za, z = ns ? x1 - t : zb, a1 = ns ? x0 - t : has('n') ? z0 - t : za, z2 = ns ? x1 + t : has('s') ? z1 + t : zb
    K.beam(b, side(s, q + d * t), ...sp(s, a, z), top, high, { step: 6, plain, frieze, ends: ns ? '' : (has('n') ? '' : s === 'r' ? 'r' : 'l') + (has('s') ? '' : s === 'r' ? 'l' : 'r') }); pane(b, side(o, q - d * t), ...sp(o, a1, z2), top, yc + 0.02, 0, IVORY)
    if (ns) down(b, x0 - t, x1 + t, q - t, q + t, top, S.shade); else down(b, q - t, q + t, za, zb, top, S.shade)
    // ceiling
    const box = k === 'n' ? [X0, X1, Z0, z0 - t] : k === 's' ? [X0, X1, z1 + t, Z1] : k === 'w' ? [X0, x0 - t, a1, z2] : [x1 + t, X1, a1, z2]
    if (N2(b)) { const n = round((ns ? X1 - X0 : z2 - a1) / 2.5); if (ns) K.joists(b, under(0, yc, 0), ...box, { n, deep: 0.2, wide: 0.24, color: joist, back }); else K.joists(b, (u, v, h) => [box[1] - v, yc - h, u], box[2], box[3], 0, box[1] - box[0], { n, deep: 0.2, wide: 0.24, color: joist, back }) } else if (b.level) down(b, ...box, yc, back)
    // roof, mitred where two sides meet
    const lo = ns ? [x0 + e, x1 - e] : [has('n') ? z0 + e : z0 - t - 0.2, has('s') ? z1 - e : z1 + t + 0.2], hi = ns ? [has('w') ? X0 : x0 + e, has('e') ? X1 : x1 - e] : [has('n') ? Z0 : lo[0], has('s') ? Z1 : lo[1]]
    lean(b, s, lo[0], lo[1], q + d * e, ns ? (k === 'n' ? Z0 : Z1) : k === 'w' ? X0 : X1, yr, yw, { a2: hi[0], c2: hi[1], pitch: 1.6, rows: 1 })
    if (!ns) for (const [n, z, o2] of [['n', lo[0], 'b'], ['s', lo[1], 'f']]) if (!has(n)) { const f = side(o2, z), g = o2 === 'f' ? 1 : -1, xe = q + d * e, xw = k === 'w' ? X0 : X1, p = [f(g * xe, yr - 0.02, 0), f(g * xw, yr - 0.02, 0), f(g * xw, yw, 0)]; b.tri(...((g * (xw - xe) > 0) ? p : [p[1], p[0], p[2]]), STUCCO); const r = [f(g * xe, yc, 0), f(g * xw, yc, 0), f(g * xw, yr, 0), f(g * xe, yr, 0)]; b.quad(...(g * (xw - xe) > 0 ? r : [r[1], r[0], r[3], r[2]]), IVORY) }
  }
}
// ---- columns: a plain post from far off
function col(b, x, y, z, h, r, shaft, o = {}, yaw = 0) {
  if (!b.level) { if (o.far === 0) return; return b.at(x, y, z, () => b.lathe([[r * 1.15, 0], [r * 1.05, h]], 3, shaft, 0, tau, pi / 3)) }
  if (o.full || o.fluted) return b.at(x, y, z, () => K.column(b, { ...K.orderOf(h, r), slim: true, fluted: false, shaft: b.jit(shaft, 0.045), ...o }), yaw)
  b.at(x, y, z, () => post(b, h, r, b.jit(shaft, 0.045), o.acanthus || WHITE, o.half), yaw)
}
function post(b, h, r, shaft, leaf, half) { // a lean column for the long rows: base, shaft, two flaring rings of leaves, slab. 58 triangles, 32 for half of one
  const a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, n = half ? 3 : 6, cap = r * 2.1, t = r * 0.86, z = half ? r * 0.62 : 0, f = half ? 'flr' : 'fblr'
  b.box(0, 0, z, r * 2.6, r * 0.5, half ? r * 1.24 : r * 2.6, WHITE, f + 't'); b.lathe([[r, r * 0.5, 0.9], [t, h - cap], [t * 1.36, h - cap * 0.55], [t * 1.62, h - cap * 0.2]], n, [shaft, dim(leaf, 0.92), leaf], a0, a1); b.box(0, h - cap * 0.2, z, r * 2.9, cap * 0.2, half ? r * 1.34 : r * 2.9, WHITE, f + 'd')
}
const parapet = (b, s, at, a, c, y, h = 0.95, thick = 0.24, color = WHITE) => { // a pierced marble rail; `at` its face on the side s
  const m = side(s, at), [u0, u1] = sp(s, a, c), back = (u, v, o) => m(-u, v, -thick - o)
  if (!b.level) return pane(b, m, u0, u1, y, y + h, 0, color)
  for (const [q, p, r] of [[m, u0, u1], [back, -u1, -u0]]) { pane(b, q, p, r, y, y + 0.16, 0.03, IVORY); pane(b, q, p, r, y + 0.16, y + h - 0.13, 0, color); K.run(b, q, p, r, [[0, y + h - 0.13], [0.05, y + h - 0.1], [0.05, y + h]], IVORY, { step: 99 }); const n = max(1, round((r - p) / 1.3)); for (let i = 0; i < n; i++) { const g = (r - p) / n, l = p + i * g + 0.14, k = l + g - 0.28, v0 = y + 0.24, v1 = y + h - 0.2; b.quad(q((l + k) / 2, v0, 0.022), q(k, (v0 + v1) / 2, 0.022), q((l + k) / 2, v1, 0.022), q(l, (v0 + v1) / 2, 0.022), S.shade) } }
  b.quad(m(u0, y + h, 0.05), m(u1, y + h, 0.05), m(u1, y + h, -thick - 0.05), m(u0, y + h, -thick - 0.05), color); for (const [u, f] of [[u0, 1], [u1, 0]]) { const q = [m(u, y, -thick), m(u, y, 0), m(u, y + h, 0), m(u, y + h, -thick)]; b.quad(...(f ? q : q.reverse()), IVORY) }
}
const windows = (b, s, at, list, { glow = 1.1, hue = 0x6d5140, frame = WHITE } = {}) => { const m = side(s, at); for (const [a, c, v0, v1] of list) { const [u0, u1] = sp(s, a, c); b.lit(glow, () => pane(b, m, u0, u1, v0, v1, 0.05, hue)); if (!b.level) continue; const w = 0.16; for (const u of [u0, u1]) bar(b, m, u, v0 - w / 2, u, v1 + w / 2, w, 0.12, frame); for (const v of [v0, v1]) bar(b, m, u0, v, u1, v, w, 0.14, frame); if (N2(b)) { const n = max(1, round((u1 - u0) / 0.8)), k = max(1, round((v1 - v0) / 1.1)); for (let i = 1; i < n; i++) { const u = lerp(u0, u1, i / n); pane(b, m, u - 0.04, u + 0.04, v0, v1, 0.085, S.travertine) } for (let i = 1; i < k; i++) { const v = lerp(v0, v1, i / k); pane(b, m, u0, u1, v - 0.04, v + 0.04, 0.085, S.travertine) } } } }
// A doorway through a wall, its front face looking to s; a..c its width in model coordinates.
const doorway = (b, s, at, a, c, high, thick, o = {}, y = F) => { const m0 = side(s, at), [u0, u1] = sp(s, a, c), mid = (u0 + u1) / 2; K.doorway(b, (u, v, h) => m0(u + mid, v + y, h), (u1 - u0) / 2, high, thick, { t: 0.32, lintel: 0.5, ...o }) }
const standLamp = (b, k, y) => { const [x, z] = things[k]; if (b.level) b.at(x, y, z, () => K.lampStand(b, 2.3)); else return; lamp(b, x, y + 2.75, z, 7, 0.9) }
const bench = (b, [x, z, w, d, h], y) => { b.box(x, y + h - 0.12, z, w, 0.12, d, WHITE, b.level ? 'fblrtd' : 'fblrt'); if (!N2(b)) return; for (const e of SIDES) w > d ? b.box(x + e * (w / 2 - 0.28), y, z, 0.2, h - 0.12, d - 0.08, S.shade, 'fblr') : b.box(x, y, z + e * (d / 2 - 0.28), w - 0.08, h - 0.12, 0.2, S.shade, 'fblr') }
// ---- plants
function clump(b, x, y, z, rx, ry, tones, s = 0, n = 6) {
  if (!b.level) return b.at(x, y, z, () => b.lathe([[rx, -ry * 0.7], [0, ry]], 3, tones[1], 0, tau, s))
  const L = [[-0.7, 0.6], [0, 1], [0.6, 0.72]], p = L.map(([v, r], j) => range(n).map((i) => { const a = ((i + (j % 2) / 2) / n) * tau + s, q = r * (0.86 + 0.3 * fleck(i + s, j + 1)); return [x + sin(a) * rx * q, y + ry * (v + 0.2 * (fleck(i, s + j) - 0.5)), z + cos(a) * rx * q] })), top = [x, y + ry, z]
  const t = (i, j) => tones[min(2, floor(fleck(i * 3 + s, j) * 1.4 + j * 0.62))]
  for (let i = 0; i < n; i++) { const m = (i + 1) % n; for (const j of [0, 1]) { b.tri(p[j][i], p[j][m], p[j + 1][i], t(i, j), 0.8, 0.8, 1); b.tri(p[j][m], p[j + 1][m], p[j + 1][i], t(i + 9, j), 0.8, 1, 1) } b.tri(p[2][i], p[2][m], top, t(i, 2), 1, 1, 1.08) }
}
function pot(b, x, y, z, s = 0, r = 0.42) { // a clipped laurel in a marble tub
  if (!b.level) return
  b.at(x, y, z, () => b.lathe([[r * 0.72, 0, 0.8], [r, 0.42], [r * 1.12, 0.5], [r * 0.8, 0.5]], 7, [WHITE, IVORY, S.shade]), s); b.limb([x, y + 0.45, z], [x, y + 1.1, z], 0.05, 0.05, 0x7e4e32, 3, false); clump(b, x, y + 1.45, z, r * 1.15, 0.55, LAUREL, s)
}
function hedge(b, x0, x1, z0, z1, y, h, tones = BOX) { // clipped box: straight, a little uneven on top
  if (!N2(b)) return b.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, tones[1], 'fblrt')
  const long = x1 - x0 > z1 - z0, n = max(1, round(max(x1 - x0, z1 - z0) / 2.6)), c = (i) => b.jit(tones[1 + (i % 2)], 0.07)
  for (let i = 0; i < n; i++) { const p = lerp(long ? x0 : z0, long ? x1 : z1, i / n), q = lerp(long ? x0 : z0, long ? x1 : z1, (i + 1) / n), H2 = h * (0.95 + 0.1 * fleck(i, x0 + z0)); if (long) b.box((p + q) / 2, y, (z0 + z1) / 2, q - p, H2, z1 - z0, c(i), 'fbt' + (i ? '' : 'l') + (i === n - 1 ? 'r' : '')); else b.box((x0 + x1) / 2, y, (p + q) / 2, x1 - x0, H2, q - p, c(i), 'lrt' + (i ? '' : 'b') + (i === n - 1 ? 'f' : '')) }
}
const bloom = (b, x, y, z, r, c) => b.at(x, y, z, () => b.lathe([[r, 0, 0.85], [0, r * 0.8, 1.1]], 3, c), fleck(x, z) * 3)
function tree(b, x, y, z, h, r, s, tones = LAUREL, fruit) {
  if (!b.level) { b.at(x, y, z, () => { b.lathe([[0.2, 0], [0.12, h * 0.6]], 3, 0x7e4e32); b.lathe([[r * 0.6, h * 0.42], [r * 0.95, h * 0.62], [0, h]], 4, tones[1], 0, tau, s) }); return }
  b.limb([x, y, z], [x + 0.06, y + h * 0.55, z], 0.17, 0.12, 0x7e4e32, 5, false)
  b.sway(0.04, () => { for (const [i, [u, v, w, k]] of [[0.42, 0.6, 0.24, 0.66], [-0.38, 0.62, -0.2, 0.68], [0.02, 0.82, 0, 0.7]].entries()) clump(b, x + u * r, y + h * v, z + w * r, r * k, h * 0.19, tones, s + i * 1.7); if (fruit) for (let i = 0; i < 7; i++) { const a = i * 2.4 + s; b.at(x + sin(a) * r * 0.9, y + h * (0.5 + 0.28 * fleck(i, s)), z + cos(a) * r * 0.9, () => b.lathe([[0, -0.12], [0.12, 0], [0, 0.12]], 4, fruit)) } })
}
// ---- water
function water(b, x0, x1, z0, z1, y, s = 1, keep = () => true) { // tiles of two blues, bars of light; the edge paler
  b.lit(0.26, () => {
    if (!N2(b)) return slab(b, x0, x1, z0, z1, y, WATER)
    const nx = max(1, round((x1 - x0) / 2.4)), nz = max(1, round((z1 - z0) / 2.4))
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const rim = !i || !j || i === nx - 1 || j === nz - 1, a = lerp(x0, x1, i / nx), c = lerp(x0, x1, (i + 1) / nx), e = lerp(z0, z1, j / nz), f = lerp(z0, z1, (j + 1) / nz); slab(b, a, c, e, f, y, b.jit(rim ? mix(WATER, EDGE, 0.5) : fleck(i + s, j) > 0.5 ? DEEP : WATER, 0.03)) }
    for (let i = 0, n = round((x1 - x0) * (z1 - z0) / 7); i < n; i++) { const l = 0.3 + 0.5 * fleck(i, s), u = x0 + l + (x1 - x0 - 2 * l) * fleck(i, s + 3), v = z0 + 0.2 + (z1 - z0 - 0.4) * fleck(i, s + 5); if (!keep(u, v)) continue; b.tri([u - l, y + 0.02, v], [u + l, y + 0.02, v], [u, y + 0.02, v - 0.09], SHINE); b.tri([u - l, y + 0.02, v], [u, y + 0.02, v + 0.09], [u + l, y + 0.02, v], SHINE) }
  })
}
const kerb = (b, x0, x1, z0, z1, y, h, t = 0.4, color = WHITE) => { // a rim round a basin
  b.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, color, 'fblr'); for (const [a, c, e, f] of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) slab(b, a, c, e, f, y + h, color)
  if (N2(b)) { const v = h * 0.7; for (const [s, at, a, c] of [['r', x0 + t, z0 + t, z1 - t], ['l', x1 - t, z0 + t, z1 - t], ['f', z0 + t, x0 + t, x1 - t], ['b', z1 - t, x0 + t, x1 - t]]) pane(b, side(s, at), ...sp(s, a, c), y + h - v, y + h, 0, GREEN, 0.7, 0.7, 1, 1) }
}
const spout = (b, x, y, z, h, r, n = 6) => { if (b.level) b.lit(0.4, () => { n = max(3, round(n * 0.7)); b.at(x, y, z, () => b.lathe([[0.05, 0], [0.08, h * 0.8], [0, h * 1.04]], 4, FOAM)); const L = [[0.03, h * 0.98, 0.04], [r * 0.5, h * 0.96, 0.05], [r * 0.86, h * 0.6, 0.06], [r, 0.02, 0.09]]; b.both(() => { for (let i = 0; i < n; i++) b.at(x, y, z, () => { for (let k = 0; k < 3; k++) { const [p, u, w] = L[k], [q, v, t] = L[k + 1]; b.quad([-t, v, q], [t, v, q], [w, u, p], [-w, u, p], k ? FOAM : SHINE) } }, (i * tau) / n) }) }) }
// ---- sculpture. `h` tall, feet at the origin, looking +z
const person = (b, h, what, c, robe = c, o = {}) => b.at(0, 0, 0, () => K.figure(b, what, { stone: c, robe, cloak: robe, metal: GILT, leather: c, fine: 1, spear: false, ...o }), 0, h)
const plinth = (b, x, y, z, w, h, color = WHITE, d = w) => { if (!b.level) return b.box(x, y, z, w, h, d, color, 'fblrt'); b.box(x, y, z, w + 0.12, 0.12, d + 0.12, S.shade); b.box(x, y + 0.12, z, w, h - 0.24, d, color, 'fblr'); b.box(x, y + h - 0.12, z, w + 0.12, 0.12, d + 0.12, IVORY, 'fblrtd') }
const GODS = {
  hercules: (b) => { const c = BASALT, d = dim(c, 0.7); person(b, 1, 'hero', c, mix(c, 0x8a9a80, 0.35), { fine: 2 }); b.limb([0.25, 0.6, 0.15], [0.33, 0.04, 0.2], 0.022, 0.05, d, 6); b.limb([-0.13, 0.8, 0.06], [-0.26, 0.42, 0.1], 0.05, 0.045, mix(c, 0x8a9a80, 0.4), 5); b.at(0, 0.9, 0.045, () => b.lathe([[0, -0.07], [0.045, -0.01], [0.04, 0.02]], 6, d)); b.blob(-0.24, 0.46, 0.18, 0.035, 0.035, 0.035, GILT, 5) },
  bacchus: (b) => { const c = BASALT, d = mix(c, 0x8a9a80, 0.35); person(b, 1, 'hero', c, d, { fine: 2 }); b.limb([0.14, 0.78, -0.03], [0.2, 0.2, -0.06], 0.05, 0.06, d, 5); for (let i = 0; i < 8; i++) { const a = -1.7 + i * 0.49; b.blob(sin(a) * 0.066, 0.985 + 0.012 * (i % 2), cos(a) * 0.066, 0.026, 0.022, 0.022, i % 2 ? 0x6d3a5c : 0x5f8a4a, 4) } b.limb([-0.24, 0.0, 0.17], [-0.24, 0.9, 0.17], 0.012, 0.012, GILT, 4); b.blob(-0.24, 0.93, 0.17, 0.035, 0.05, 0.035, 0x5f8a4a, 5); b.at(0.22, 0.58, 0.18, () => b.lathe([[0.01, 0], [0.012, 0.05], [0.045, 0.08], [0.05, 0.1], [0, 0.09]], 6, GILT)) // his panther
    b.at(0.3, 0, 0.12, () => { b.limb([0, 0.17, -0.12], [0, 0.2, 0.1], 0.055, 0.06, d, 6); b.blob(0, 0.27, 0.15, 0.045, 0.045, 0.055, d, 6); for (const [x, z] of [[-0.03, 0.09], [0.03, 0.1], [-0.03, -0.11], [0.03, -0.11]]) b.limb([x, 0.17, z], [x, 0, z + 0.02], 0.024, 0.02, d, 4) }) },
  jupiter: (b) => { const c = [1.1, 1.0, 0.8]; person(b, 1, 'king', c, S.porphyry, { fine: 2, spear: true }); b.at(0, 0.9, 0.045, () => b.lathe([[0, -0.08], [0.048, -0.01], [0.045, 0.03]], 6, 0x8a6a4a)); for (const e of [-1, 0, 1]) b.limb([0.22, 0.6, 0.18], [0.22 + e * 0.07, 0.6 + (e ? 0.09 : 0.14), 0.2], 0.02, 0.006, GILT, 4) },
  minerva: (b) => { const c = [1.1, 1.0, 0.8]; person(b, 1, 'lady', c, 0x5f8f86, { fine: 2 }); b.at(0, 0.96, 0, () => b.lathe([[0.075, -0.03], [0.078, 0.03], [0, 0.085]], 8, GILT)); b.box(0, 1.03, -0.01, 0.022, 0.08, 0.17, RED, 'fblrt'); b.limb([-0.27, 0, 0.14], [-0.27, 1.12, 0.14], 0.012, 0.01, GILT, 4); b.at(0.27, 0.24, 0.1, () => b.lathe([[0.2, 0], [0.17, 0.03], [0, 0.06]], 10, [GILT, S.porphyry]), 0.35, 1, pi / 2); b.at(0, 0.7, 0.1, () => b.lathe([[0.1, 0], [0.05, 0.025], [0, 0.03]], 7, GILT), 0, 1, pi / 2) },
  apollo: (b) => { person(b, 1, 'hero', YELLOW, 0xf0cf8a, { fine: 2 }); b.at(0.25, 0.52, 0.17, () => { for (const e of SIDES) { b.limb([e * 0.03, 0, 0], [e * 0.085, 0.13, 0], 0.014, 0.012, GILT, 4, false); b.limb([e * 0.085, 0.13, 0], [e * 0.06, 0.27, 0], 0.012, 0.01, GILT, 4) } b.box(0, 0.25, 0, 0.16, 0.018, 0.02, GILT); b.blob(0, 0.01, 0, 0.055, 0.045, 0.03, GILT, 6); for (const q of [-0.03, 0, 0.03]) b.box(q, 0.02, 0.012, 0.005, 0.24, 0.004, IVORY, 'fb') }) },
  mars: (b) => { person(b, 1, 'general', S.porphyry, 0xc05a50, { fine: 2, spear: true }); b.at(0, 0.96, 0, () => b.lathe([[0.076, -0.03], [0.078, 0.03], [0, 0.085]], 8, GILT)); b.box(0, 1.03, -0.01, 0.022, 0.09, 0.18, RED, 'fblrt'); b.at(0.26, 0.42, 0.13, () => b.lathe([[0.17, 0], [0.14, 0.03], [0, 0.06]], 9, [GILT, RED]), 0.4, 1, pi / 2) },
}
const danaid = (b, i) => { person(b, 2.0, 'lady', i % 2 ? 0x6b3a34 : BASALT, i % 2 ? 0x8a4a40 : 0x55605c, { spear: false, fine: 0.6 }); b.at(0.42, 1.24, 0.36, () => b.lathe([[0, -0.2], [0.13, -0.08], [0.15, 0.06], [0.06, 0.16], [0.09, 0.2]], 7, GILT), 0, 1, 0.5) } // the daughters of Danaus with their jars
// ------------------------------------------------------------------------------------------------------------ the state wing from outside, with the great court
const TX = [ax - 11.8, ax + 11.8], DX = [ax - 10.45, ax + 10.45], EAVE = { throne: 19.6, dining: 18.9 }, RIDGE = { throne: 22.7, dining: 21.8 }
export const sideOpenings = [0, 1, 2, 3, 4].map((i) => { const z = DN.colZ[i] + 1.55; return i === 2 ? [z - 1.3, z + 1.3, F, F + 5] : [z - 1.05, z + 1.05, F + 0.85, F + 5] })
export const frontDoors = [[ax - H.door, ax + H.door, 5.6], [B.c - B.door, B.c + B.door, 4.4], [-8.6 - R.door, -8.6 + R.door, 4.4]]
export const northDoors = [[ax - H.ways - H.half, ax - H.ways + H.half, 4.2], [ax + H.ways - H.half, ax + H.ways + H.half, 4.2], [B.way[0] - B.way[1], B.way[0] + B.way[1], 3.6]]
export const southDoors = [...DN.doors.map(([c, h]) => [ax + c - h, ax + c + h, c ? 5 : 6.2]), ...Y.north.map((x) => [x - Y.door, x + Y.door, 3.8])]
export const terraceDoors = [...SIDES.map((e) => [ax + e * DN.ways - DN.half, ax + e * DN.ways + DN.half, 4.2]), ...Y.south.map((x) => [x - Y.door, x + Y.door, 3.8])]
const holesOf = (l) => l.map(([a, c, h]) => [a, c, F, F + h])
const BANDS = (top) => [[F, F + 0.4, S.shade, 0.05], [F + 0.4, F + 1.7, 'pavonazzetto'], [F + 1.7, F + 1.84, WHITE, 0.05], [F + 1.84, top, STUCCO]]
function outerWall(b, s, at, a, c, y0, y1, holes = []) { // brick over a travertine foot, a white band
  const foot = min(y1, max(y0, 1.6)); if (foot > y0) wall(b, s, at, a, c, y0, foot, S.travertine, { holes, du: 2.8 })
  wall(b, s, at, a, c, foot, y1, () => b.jit(BRICK, N2(b) ? 0.05 : 0), { holes, du: 3.6, dv: 2.4 }); if (N2(b)) trim(b, s, at, a, c, 7.4 < y1 - 1 ? 7.4 : y1 - 1, 0.24, 0.1, S.travertine)
}
function porch(b) {
  const N = N2(b), z0 = -52, x0 = ax - T.flight, x1 = ax + T.flight, X0 = -53.4, X1 = -2.6, top = F + T.order, up = top + T.beam
  for (let i = 0; i < 8; i++) { const z = z0 + i * D.tread, y = i * step, n = N ? 5 : 1; for (let k = 0; k < n; k++) { const a = lerp(x0, x1, k / n), c = lerp(x0, x1, (k + 1) / n), t = b.jit(WHITE, N ? 0.03 : 0); b.quad([c, y, z], [a, y, z], [a, y + step, z], [c, y + step, z], t, 0.78, 0.78, 1, 1); slab(b, a, c, z, z + D.tread, y + step, t) } }
  for (const e of SIDES) { const x = ax + e * (T.flight + 0.75); b.box(x, 0, -50.4, 1.5, F + 0.25, 3.2, IVORY, 'blrt'); if (b.level) { b.at(x, F + 0.25, -51.1, () => { b.lathe([[0.5, 0], [0.42, 0.2], [0.16, 0.5], [0.2, 0.8], [0.62, 1.1], [0.66, 1.22], [0, 1.1]], 8, [S.bronze, S.bronze, GILT, S.bronze, S.bronze, GILT]); b.lit(1.6, () => { for (const [u, w, r, h] of [[0, 0, 0.3, 0.95], [0.24, 0.1, 0.18, 0.55], [-0.2, -0.1, 0.18, 0.6]]) b.at(u, 1.08, w, () => b.lathe([[r * 0.7, 0], [r, h * 0.3], [0, h]], 5, [C.ember, C.flame])) }) }); lamp(b, x, F + 1.9, -51.1, 9, 1.3) } }
  for (const [a, c] of [[X0, x0 - 1.5], [x1 + 1.5, X1]]) { wall(b, 'b', T.edge, a, c, 0, F, WHITE, { du: 3 }); trim(b, 'b', T.edge, a, c, F, 0.2, 0.1, IVORY); if (N) parapet(b, 'b', T.edge + 0.1, a + 0.3, c, F, 0.95, 0.2) }
  wall(b, 'l', X0, T.edge, T.wall, 0, F, WHITE); wall(b, 'r', X1, T.edge, T.wall, 0, F, WHITE)
  deck(b, X0, X1, T.edge, T.wall, F, (i, j) => ((i + j) % 2 ? IVORY : mix(S.cipollino, IVORY, 0.35)), 22, 3)
  for (const x of frontX) col(b, x, F, T.col, T.order, T.thick / 2, GREEN, { full: true })
  // beam, ceiling, roof
  const a = frontX[0] - 0.45, c = frontX.at(-1) + 0.45, zf = T.col - 0.42, zb = T.col + 0.42
  K.beam(b, side('b', zf), -c, -a, top, T.beam, { ends: 'lr', step: 6, frieze: 0xe7c7a0 }); if (N) K.vine(b, side('b', zf), -c, -a, top + T.beam * 0.37, T.beam * 0.3, { color: GILT, flower: WHITE, h: 0.06, bend: 1.3 })
  pane(b, side('f', zb), a, c, top, up, 0, IVORY); down(b, a, c, zf, zb, top, S.shade)
  for (const [s, x] of [['l', a], ['r', c]]) wall(b, s, x, zb, T.wall, top, up, IVORY)
  const o = s2(b); for (const [x, e] of [[a, 1], [c, -1]]) wall(b, e > 0 ? 'r' : 'l', x + e * o, zb, T.wall, top, up, S.shade)
  if (N) K.coffers(b, under(0, top + 0.9, 0), a, c, zb, T.wall, { nu: 22, nv: 2, deep: 0.25, rim: 0.2, stone: WHITE, back: 0x5b8a86, boss: GILT }); else down(b, a, c, zb, T.wall, top + 0.9, 0x9db5a0)
  const ze = zf - 0.7, yt = 13.1; lean(b, 'b', a - 0.6, c + 0.6, ze, T.wall, up + 0.04, yt)
  for (const [s, x, q] of [['l', a - 0.05, 1], ['r', c + 0.05, -1]]) { const p = [[x, up, zf], [x, up, T.wall], [x, yt - 0.06, T.wall]]; b.tri(...(q > 0 ? p : [p[1], p[0], p[2]]), IVORY) }
  if (b.level) for (const x of [ax - 7, ax + 7, B.c - 3.4, B.c + 3.4, -8.6 - 3.2, -8.6 + 3.2]) K.torch(b, x, F + 3.1, T.wall, pi, { power: 6, halo: 0.8 })
}
const s2 = () => 0.02
function greatCourt(b) {
  const N = N2(b), [cx, cz] = CT.col, top = F + CT.order, yF = F - CT.sunk, X0 = CT.x0, X1 = CT.x1, Z0 = CT.z0, Z1 = CT.z1, x0 = ax - cx, x1 = ax + cx, z0 = CT.c - cz, z1 = CT.c + cz, e = CT.edge, ceil = top + 0.68
  // floors: rose and white under the roofs, one step down to the open court
  const tone = (i, j) => ((i + j) % 2 ? IVORY : mix(S.pavonazzetto, 0xd6a59a, 0.45))
  deck(b, X0, X1, Z0, z0 + e, F, tone, 14, 2); deck(b, X0, X1, z1 - e, Z1, F, tone, 14, 2); deck(b, X0, x0 + e, z0 + e, z1 - e, F, tone, 2, 11); deck(b, x1 - e, X1, z0 + e, z1 - e, F, tone, 2, 11)
  for (const [s, at, a, c] of [['f', z0 + e, x0 + e, x1 - e], ['b', z1 - e, x0 + e, x1 - e], ['r', x0 + e, z0 + e, z1 - e], ['l', x1 - e, z0 + e, z1 - e]]) wall(b, s, at, a, c, yF, F, WHITE, { du: 9 })
  deck(b, x0 + e, x1 - e, z0 + e, z1 - e, yF, (i, j) => ((i + j) % 2 ? S.travertine : IVORY), 9, 10)
  for (const [i, [x, z]] of courtCols.entries()) col(b, x, F, z, CT.order, CT.thick / 2, mix(PINK, PINKV, 0.5 * fleck(i, 2)), { acanthus: GILT })
  portico(b, [X0, X1, Z0, Z1], [x0, x1, z0, z1], top, 1.1, 1.5, { back: 0xb8d0c0, frieze: 0xe9b79f })
  // the walls that see behind you: slabs polished like mirrors, with the columns' ghosts in them
  const doors = { b: holesOf(southDoors), f: holesOf(northDoors), r: [[O.z - O.half, O.z + O.half, F, F + 4.2]], l: [[D.corridor.z - D.corridor.half, D.corridor.z + D.corridor.half, F, F + 4.2]] }
  for (const [s, at, a, c] of [['f', Z0, X0, X1], ['b', Z1, X0, X1], ['r', X0, Z0, Z1], ['l', X1, Z0, Z1]]) {
    wall(b, s, at, a, c, F, ceil + 0.2, [[F, F + 0.45, S.shade, 0.05], [F + 0.45, F + 4.5, GLASSY], [F + 4.5, F + 4.66, GILT, 0.05], [F + 4.66, ceil + 0.24, 0xe9b79f]], { holes: doors[s], du: 2.6 })
    if (!N) continue
    const m = side(s, at), n = round((c - a) / 2.6), clear = (p, q) => !doors[s].some((h) => h[1] > p - 0.45 && h[0] < q + 0.45)
    for (let i = 0; i < n; i++) { const p = lerp(a, c, i / n), q = lerp(a, c, (i + 1) / n); if (!clear(p, q)) continue
      const [u0, u1] = sp(s, p, q), g = (x, w, v0, v1, k) => pane(b, m, u0 + x - w, u0 + x + w, v0, v1, 0.03, k), w = u1 - u0
      pane(b, m, u0 + 0.05, u1 - 0.05, F + 0.5, F + 1.5, 0.022, mix(GLASSY, 0xcdb6a0, 0.45), 0.92, 0.92, 1, 1); g(w * 0.3, 0.16, F + 0.9, F + 4.2, mix(GLASSY, PINK, 0.72)); g(w * 0.3, 0.27, F + 3.9, F + 4.2, mix(GLASSY, GILT, 0.4)); g(w * 0.72, 0.07, F + 0.7, F + 4.3, [1.3, 1.26, 1.12]); g(w * 0.8, 0.03, F + 0.7, F + 4.3, [1.3, 1.26, 1.12])
      if (s === 'l' && i === 9) ghost(b, m, (u0 + u1) / 2 + 0.35)
      for (const u of [u0, u1]) pane(b, m, u - 0.05, u + 0.05, F + 0.45, F + 4.5, 0.035, WHITE) } }
  if (b.level) { for (const [a, c, h] of southDoors) doorway(b, 'b', Z1, a, c, h, 1.3, { stone: h > 5 ? YELLOW : WHITE, faces: 'f' }); for (const [a, c, h] of northDoors) doorway(b, 'f', Z0, a, c, h, c - a > 2.5 ? 3 : 7, { faces: 'f' }); doorway(b, 'r', X0, O.z - O.half, O.z + O.half, 4.2, 0.6, { faces: 'f' }) }
  for (const z of [-11.8, 19.9]) for (const e2 of SIDES) if (b.level) K.torch(b, e2 > 0 ? X1 : X0, F + 3.0, z, e2 > 0 ? -pi / 2 : pi / 2, { power: 5, halo: 0.7 })
  maze(b, yF)
  for (const k of ['seatA', 'seatB', 'seatC', 'seatD']) if (b.level) bench(b, things[k], F)
  for (const k of ['fireA', 'fireB', 'fireC', 'fireD']) standLamp(b, k, yF)
}
function ghost(b, m, u) { // somebody in a cloak, seen only in the polished wall
  const c = mix(GLASSY, 0x5a4a58, 0.66), d = mix(GLASSY, 0x4a3a48, 0.78), P2 = (l, k, o) => { const q = l.map(([x, y]) => m(u + x, F + 0.62 + y, o)); for (let i = 1; i < q.length - 1; i++) b.tri(q[0], q[i], q[i + 1], k) }
  P2([[-0.4, 0], [0.42, 0], [0.34, 0.9], [0.24, 1.55], [-0.22, 1.55], [-0.32, 0.9]], c, 0.045); P2([[-0.17, 1.5], [0.17, 1.5], [0.21, 1.8], [0.1, 2.02], [-0.1, 2.02], [-0.21, 1.8]], d, 0.05); P2([[0.26, 0.86], [0.36, 0.8], [0.62, 1.02], [0.56, 1.1]], c, 0.05); P2([[0.56, 1.02], [0.62, 1.0], [0.72, 1.4], [0.66, 1.36]], [1.4, 1.36, 1.24], 0.055)
}
function maze(b, y0) { // the pool with its eight-sided island: low walls in rings with gaps, water between them, a jet in the middle
  const [X, Z] = CT.pool, c = CT.c, h = 0.55, yw = y0 + 0.36, N = N2(b)
  kerb(b, ax - X, ax + X, c - Z, c + Z, y0, h, 0.42)
  if (N) { const r0 = CT.isle * 1.0; const nx = 7, nz = 8; b.lit(0.26, () => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const p = lerp(ax - X + 0.42, ax + X - 0.42, i / nx), q = lerp(ax - X + 0.42, ax + X - 0.42, (i + 1) / nx), e = lerp(c - Z + 0.42, c + Z - 0.42, j / nz), f = lerp(c - Z + 0.42, c + Z - 0.42, (j + 1) / nz), d = hypot((p + q) / 2 - ax, (e + f) / 2 - c); if (d < r0 * 0.62) continue; slab(b, p, q, e, f, yw, b.jit(d > 9 ? mix(WATER, EDGE, 0.45) : fleck(i, j) > 0.5 ? DEEP : WATER, 0.03)) } }) } else b.lit(0.26, () => slab(b, ax - X + 0.42, ax + X - 0.42, c - Z + 0.42, c + Z - 0.42, yw, WATER))
  const ring = (k, r, t, hh, col, gaps = []) => { for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, w = r * Math.tan(pi / 8); b.at(ax, y0, c, () => { const g = gaps.includes(i) && b.level, L = g ? [[-w, -0.55], [0.55, w]] : [[-w, w]]; for (const [p, q] of L) { const z1 = r, z0 = r - t, pi0 = p === -w ? -z0 * Math.tan(pi / 8) : p, qi = q === w ? z0 * Math.tan(pi / 8) : q; b.quad([p, 0.1, z1], [q, 0.1, z1], [q, hh, z1], [p, hh, z1], col, 0.75, 0.75, 1, 1); b.quad([p, hh, z1], [q, hh, z1], [qi, hh, z0], [pi0, hh, z0], WHITE); if (b.level) { b.quad([qi, 0.1, z0], [pi0, 0.1, z0], [pi0, hh, z0], [qi, hh, z0], col, 0.75, 0.75, 1, 1); if (g) { if (q !== w) b.quad([q, 0.1, z1], [q, 0.1, z0], [q, hh, z0], [q, hh, z1], IVORY); if (p !== -w) b.quad([p, 0.1, z0], [p, 0.1, z1], [p, hh, z1], [p, hh, z0], IVORY) } } } }, a) } }
  b.lit(0.24, () => b.at(ax, y0 + 0.39, c, () => b.lathe([[CT.isle - 0.2, 0], [0, 0]], 8, [DEEP], 0, tau, pi / 8)))
  ring(0, CT.isle, 0.34, 0.8, IVORY, [0, 3, 6]); if (b.level) { ring(1, 5.05, 0.3, 0.86, PINK, [1, 4]); ring(2, 3.75, 0.3, 0.92, IVORY, [2, 5, 7]); ring(3, 2.45, 0.3, 0.98, PINK, [0, 4]) }
  if (!N) { b.lathe([[1, 0]], 3, WHITE); return }
  // little walls across the channels: dead ends
  for (const [r, i] of [[5.55, 1], [5.55, 5], [4.25, 0], [4.25, 3], [4.25, 6], [2.95, 2], [2.95, 5]]) b.at(ax, y0, c, () => b.box(0.9, 0.1, r, 0.26, 0.72, 0.98, IVORY, 'flrt'), (i * tau) / 8 + 0.12)
  b.at(ax, y0, c, () => { b.lathe([[1.15, 0.1], [1.15, 1.0], [0.3, 1.05], [0.24, 1.7], [0.9, 2.0], [0.95, 2.1], [0, 2.02]], 8, [WHITE, IVORY, S.porphyry, S.porphyry, GILT, WATER], 0, tau, pi / 8) }); spout(b, ax, y0 + 2.02, c, 1.5, 1.05, 8)
  for (const i of range(8)) { const a = (i + 0.5) * tau / 8, x = ax + sin(a) * 7.0, z = c + cos(a) * 7.0 * 1.08; if (abs(x - ax) < X - 0.8 && abs(z - c) < Z - 0.8) spout(b, x, yw, z, 1.1, 0.6, 3) }
}
function stateRoofs(b) {
  const N = N2(b), f = T.wall, k = H.back, win = (x) => [x - 1.3, x + 1.3, 14, 18]
  // the throne hall: front and back, windows high up, gilt sun and garlands in the gable
  const picture = (m, X) => { if (!N) return; b.at(...m(0, EAVE.throne + 1.25, 0.05), () => { b.lathe([[0.7, 0], [0.55, 0.1], [0, 0.18]], 12, GILT) }, m(0, 0, 1)[2] > m(0, 0, 0)[2] ? 0 : pi, 1, pi / 2 * 1); for (const e of SIDES) K.vine(b, m, e > 0 ? 1.1 : -6.2, e > 0 ? 6.2 : -1.1, EAVE.throne + 0.2, 0.8, { color: GILT, flower: WHITE, h: 0.05 }) }
  gable(b, ...TX, f, k, EAVE.throne, RIDGE.throne, { picture })
  const fr = holesOf(frontDoors)
  wall(b, 'b', f, B.x0 - 0.6, D.mid + 0.4, F, 11.4, BANDS(11.4), { holes: fr, du: 3.4 })
  wall(b, 'b', f, ...TX, 11.4, EAVE.throne, STUCCO, { holes: [], du: 4 }); wall(b, 'b', f, B.x0 - 0.6, TX[0], 11.4, 14.6, STUCCO); wall(b, 'b', f, TX[1], -1.6, 11.4, 12, STUCCO)
  windows(b, 'b', f, [-6.6, -2.2, 2.2, 6.6].map((x) => win(ax + x))); trim(b, 'b', f, ...TX, EAVE.throne, 0.5, 0.3); trim(b, 'f', k, ...TX, EAVE.throne, 0.5, 0.3)
  wall(b, 'f', k, ...TX, 9.0, EAVE.throne, STUCCO); windows(b, 'f', k, [-6.6, -2.2, 2.2, 6.6].map((x) => [ax + x - 1.3, ax + x + 1.3, 12.4, 17.4]))
  wall(b, 'l', TX[0], f, k, 14, EAVE.throne, STUCCO); wall(b, 'r', TX[1], f, k, 12, EAVE.throne, STUCCO); trim(b, 'l', TX[0], f, k, EAVE.throne - 0.2, 0.4, 0.22); trim(b, 'r', TX[1], f, k, EAVE.throne - 0.2, 0.4, 0.22)
  if (b.level) for (const [a, c, h] of frontDoors) doorway(b, 'b', f, a, c, h, 1.2, { stone: h > 5 ? YELLOW : WHITE, trim: h > 5 ? GILT : IVORY, sill: WHITE, faces: 'f', lintel: h > 5 ? 0.9 : 0.5, t: h > 5 ? 0.5 : 0.32 })
  else for (const [a, c, h] of frontDoors) wall(b, 'b', f - 0.06, a, c, F, F + h, 0x5a3a2c)
  if (b.level) for (const e of SIDES) col(b, ax + e * (H.door + 1.0), F, f - 0.5, 6.4, 0.36, YELLOW, { fluted: true, acanthus: GILT }) // the two yellow columns beside the great door
  // the western hall and the eastern rooms under slopes that lean on the big hall
  const slope = (s, x, hi, ylo, yhi, za, zb, wallX, color = STUCCO) => { lean(b, s, za - 0.4, zb + 0.4, x, hi, ylo, yhi); for (const [q, z] of [['b', za], ['f', zb]]) { const m = side(q, z), g = q === 'f' ? 1 : -1, y = (w) => lerp(ylo, yhi, (w - x) / (hi - x)) - 0.04, p = [m(g * wallX, y(wallX) - 0.5, 0), m(g * hi, y(wallX) - 0.5, 0), m(g * hi, y(hi), 0), m(g * wallX, y(wallX), 0)]; b.quad(...(g * (hi - wallX) > 0 ? p : [p[1], p[0], p[3], p[2]]), color) } b.box(x + (s === 'l' ? 0.12 : -0.12), ylo - 0.38, (za + zb) / 2, 0.24, 0.3, zb - za + 0.8, WHITE, 'fblrd') }
  slope('l', B.x0 - 1.1, TX[0], 14.7, 17.9, f, k, B.x0 - 0.6); outerWall(b, 'l', D.west, f, k, 0, 14.7); windows(b, 'l', D.west, B.colZ.slice(0, 5).map((z) => [z + 0.7, z + 2.3, 9.4, 12.4]))
  wall(b, 'f', k, B.x0 - 0.6, TX[0], 8.8, 14.4, STUCCO)
  slope('r', -1.15, TX[1], 11.9, 15.4, f, k, D.strip[0]); wall(b, 'f', k, TX[1], D.strip[0], 8.8, 11.6, STUCCO)
  // the low rooms on both sides of the court; the eight-sided hall stands out of its roof
  const L = 8.4, HI = 10.7; slope('l', D.west - 0.5, C0X, L, HI, k, CT.z1 + 1.3, D.west); wall(b, 'r', C0X, k, CT.z1 + 1.3, 9.2, HI - 0.05, STUCCO)
  slope('r', D.strip[0] + 0.45, CT.x1, L + 0.5, HI, k, CT.z1 + 1.3, D.strip[0]); wall(b, 'l', CT.x1, k, CT.z1 + 1.3, 9.2, HI - 0.05, STUCCO)
  for (const [a, c] of [[k, O.z - 2.6], [O.z + 2.6, CT.z1 + 1.3]]) { outerWall(b, 'l', D.west, a, c, 0, L); windows(b, 'l', D.west, [0.3, 0.7].map((t) => [lerp(a, c, t) - 0.6, lerp(a, c, t) + 0.6, 4.6, 6.4])) }
  wall(b, 'r', D.strip[0], f, k, 8.6, 11.8, STUCCO); wall(b, 'b', f, D.mid + 0.4, D.strip[0], 8.6, 11.4, STUCCO)
  for (const [a, c] of [[C0X, DX[0]], [DX[1], CT.x1]]) { wall(b, 'f', CT.z1 + 1.3, a, c, 7.75, 9.55, STUCCO); slab(b, a, c, CT.z1 - 0.1, CT.z1 + 1.35, 9.56, WHITE) }
  wall(b, 'f', CT.z1 + 1.29, D.west, C0X, 7.75, 8.05, STUCCO); wall(b, 'f', CT.z1 + 1.29, CT.x1, D.strip[0], 7.75, 8.6, STUCCO)
  slab(b, Y.xs[1] + Y.w, D.strip[0], CT.z1 + 1.3, W.z0, 7.81, S.travertine)
  west(b, L)
}
const C0X = CT.x0
function west(b, eave) { // the steps and the door of the eight-sided hall, its lantern on the roof
  const N = N2(b), z0 = O.z - 2.6, z1 = O.z + 2.6, xi = O.steps[1], h = 5.4
  for (let i = 0; i < 8; i++) { const x = O.steps[0] + i * D.tread, y = i * step; b.quad([x, y, z0], [x, y, z1], [x, y + step, z1], [x, y + step, z0], WHITE, 0.78, 0.78, 1, 1); slab(b, x, x + D.tread, z0, z1, y + step, b.jit(IVORY, N ? 0.03 : 0)) }
  for (const [s, z] of [['f', z0], ['b', z1]]) { wall(b, s, z, D.west, xi, F, F + h, 0xe9b79f); b.box((O.steps[0] + D.west) / 2, 0, z - (s === 'f' ? 0.4 : -0.4), D.west - O.steps[0], F + 0.3, 0.8, IVORY, 'fblrt') ; if (b.level) pot(b, (O.steps[0] + D.west) / 2, F + 0.3, z - (s === 'f' ? 0.4 : -0.4), z, 0.3) }
  wall(b, 'l', xi, z0, z1, F, F + h, BANDS(F + h), { holes: [[O.z - O.half, O.z + O.half, F, F + 4.2]], du: 2 }); down(b, D.west, xi, z0, z1, F + h, 0x9db5a0)
  wall(b, 'l', D.west, z0, z1, F + h, eave, STUCCO); if (b.level) { doorway(b, 'l', xi, O.z - O.half, O.z + O.half, 4.2, 0.4, { faces: 'f' }); bar(b, side('l', D.west), z0 - 0.3, F + h + 0.2, z1 + 0.3, F + h + 0.2, 0.42, 0.2, WHITE); for (const e of SIDES) { bar(b, side('l', D.west), O.z + e * 2.78, 0, O.z + e * 2.78, F + h, 0.36, 0.14, WHITE); K.torch(b, xi, F + 3, O.z + e * 2.2, -pi / 2, { power: 6 }) } } else wall(b, 'l', xi - 0.05, O.z - 1.6, O.z + 1.6, F, F + 4.2, 0x5a3a2c)
  b.at(O.x, 0, O.z, () => { b.lathe([[2.9, 8.6], [2.9, 11.6], [3.2, 11.8], [3.2, 12.05], [0.5, 13.6], [0.36, 13.6], [0.3, 14.2], [0, 14.5]], 8, [STUCCO, WHITE, WHITE, TILE[1], WHITE, GILT, GILT], 0, tau, pi / 8); if (b.level) for (let i = 0; i < 8; i++) b.at(0, 0, 0, () => { b.lit(1.1, () => pane(b, faceTo(0, 2.7), -0.55, 0.55, 9.9, 11.2, 0.05, 0x6d5140)); for (const u of [-0.55, 0, 0.55]) pane(b, faceTo(0, 2.7), u - 0.06, u + 0.06, 9.85, 11.25, 0.1, WHITE); for (const v of [9.85, 11.2]) pane(b, faceTo(0, 2.7), -0.6, 0.6, v, v + 0.1, 0.12, WHITE) }, (i * tau) / 8) })
}
function diningOutside(b) {
  const N = N2(b), z0 = CT.z1, z1 = W.z0, [x0, x1] = DX, by = 13.4
  gable(b, x0, x1, z0, z1, EAVE.dining, RIDGE.dining, { picture: (m) => { if (!N) return; for (const e of SIDES) K.vine(b, m, e > 0 ? 0.3 : -5.4, e > 0 ? 5.4 : -0.3, EAVE.dining + 0.2, 0.85, { color: GILT, flower: 0xc05a50, h: 0.05 }) } })
  wall(b, 'b', z0, x0, x1, 9.0, EAVE.dining, STUCCO); windows(b, 'b', z0, [-6.2, -2.1, 2.1, 6.2].map((x) => [ax + x - 1.3, ax + x + 1.3, 11.8, 16.8])); trim(b, 'b', z0, x0, x1, EAVE.dining, 0.5, 0.3)
  for (const [s, x] of [['l', x0], ['r', x1]]) { // towards the fountain rooms: five openings
    wall(b, s, x, z0 + 1.3, z1, F, 7.8, [[F, F + 0.4, S.shade, 0.05], [F + 0.4, 7.8, 0xe9b79f]], { holes: sideOpenings, du: 3 }); wall(b, s, x, z0, z1, 7.8, EAVE.dining, STUCCO); trim(b, s, x, z0, z1, EAVE.dining - 0.2, 0.4, 0.22); trim(b, s, x, z0 + 1.3, z1, 8.0, 0.3, 0.16); windows(b, s, x, DN.colZ.slice(0, 5).map((z) => [z + 0.65, z + 2.45, 12, 16]))
    if (b.level) for (const [a, c, v0, v1] of sideOpenings) opening(b, s, x, a, c, v0, v1, 1.3)
  }
  // towards the Circus: apse, two doors
  const hs = holesOf(terraceDoors), mid = [ax - 5.5, ax + 5.5]
  for (const [a, c] of [[x0, mid[0]], [mid[1], x1]]) wall(b, 'f', z1, a, c, F, by, STUCCO, { holes: hs }); wall(b, 'f', z1, x0, x1, by, EAVE.dining, STUCCO); wall(b, 'f', z1, ...mid, 10.5, by, STUCCO); trim(b, 'f', z1, x0, x1, EAVE.dining, 0.5, 0.3); windows(b, 'f', z1, [-7.4, 7.4].map((x) => [ax + x - 1, ax + x + 1, 9, 12]))
  const n = N ? 10 : 4, E = (i, r = 1, y) => { const t = pi - (pi * i) / n; return [ax + cos(t) * 5.5 * r, y, z1 - 0.1 + sin(t) * 2.2 * r] }
  for (let i = 0; i < n; i++) { b.quad(E(i, 1, F), E(i + 1, 1, F), E(i + 1, 1, F + 1.8), E(i, 1, F + 1.8), S.travertine); b.quad(E(i, 1, F + 1.8), E(i + 1, 1, F + 1.8), E(i + 1, 1, 10.6), E(i, 1, 10.6), b.jit(STUCCO, 0.03)); b.quad(E(i, 1.09, 10.6), E(i + 1, 1.09, 10.6), E(i + 1, 1.09, 10.85), E(i, 1.09, 10.85), WHITE); b.quad(E(i, 1, 10.6), E(i + 1, 1, 10.6), E(i + 1, 1.09, 10.6), E(i, 1.09, 10.6), S.shade, 0.7, 0.7, 0.7, 0.7); b.tri(E(i, 1.09, 10.85), E(i + 1, 1.09, 10.85), [ax, by - 0.1, z1], TILE[i % 4]) }
}
function opening(b, s, at, a, c, v0, v1, thick, face = 'f') { // a window or way without a door: marble all round, open right through
  const m = side(s, at), [u0, u1] = sp(s, a, c), q = (u, v, h) => m(u, v, h)
  if (face === 'f') { b.quad(q(u0, v0, 0), q(u0, v0, -thick), q(u0, v1, -thick), q(u0, v1, 0), WHITE, 0.95, 0.85, 0.85, 0.95); b.quad(q(u1, v0, -thick), q(u1, v0, 0), q(u1, v1, 0), q(u1, v1, -thick), WHITE, 0.85, 0.95, 0.95, 0.85)
  b.quad(q(u0, v0 + 0.012, 0), q(u1, v0 + 0.012, 0), q(u1, v0 + 0.012, -thick), q(u0, v0 + 0.012, -thick), IVORY); b.quad(q(u0, v1, -thick), q(u1, v1, -thick), q(u1, v1, 0), q(u0, v1, 0), WHITE, 0.65, 0.65, 0.65, 0.65) }
  for (const f of [face === 'f' ? m : (u, v, h) => m(u0 + u1 - u, v, -thick - h)]) { for (const u of [u0 - 0.12, u1 + 0.12]) bar(b, f, u, v0, u, v1, 0.24, 0.07, YELLOW); bar(b, f, u0 - 0.24, v1 + 0.12, u1 + 0.24, v1 + 0.12, 0.24, 0.09, WHITE); if (v0 > F) bar(b, f, u0 - 0.24, v0 - 0.08, u1 + 0.24, v0 - 0.08, 0.16, 0.1, WHITE) }
}
function fountainRoom(b, cx, k) { // open to the sky: an oval basin of alabaster, statues in its niches, jets, bird cages and flowers on the walls
  const N = N2(b), x0 = cx - Y.w, x1 = cx + Y.w, z0 = DN.z0, z1 = W.z0, outer = k ? 'l' : 'r', xo = k ? x1 : x0, top = 7.8
  deck(b, x0, x1, z0, z1, F, (i, j) => [S.pavonazzetto, 0xe6cfa4, S.serpentine, 0xe6cfa4][(i + 2 * j) % 4], 7, 11)
  const hn = holesOf(southDoors), hs = holesOf(terraceDoors), bands = [[F, F + 0.4, S.shade, 0.05], [F + 0.4, F + 1.7, 'cipollino'], [F + 1.7, F + 1.84, WHITE, 0.05], [F + 1.84, top, 0xf0cfa0]]
  wall(b, outer, xo, z0, z1, F, top, bands, { du: 3 }); wall(b, 'f', z0, x0, x1, F, top + 0.02, bands, { holes: hn, du: 3 }); wall(b, 'b', z1 - 0.8, x0, x1, F, top, bands, { holes: hs, du: 3 })
  trim(b, 'f', z0, x0, x1, top, 0.3, 0.16); trim(b, outer, xo, z0, z1 - 0.8, top, 0.3, 0.16); trim(b, 'b', z1 - 0.8, x0, x1, top, 0.3, 0.16)
  if (b.level) { for (const l of [southDoors]) for (const [a, c, h] of l) if (a > x0 && c < x1) doorway(b, 'f', z0, a, c, h, 0.02, { faces: 'f' }); for (const [a, c, h] of terraceDoors) if (a > x0 && c < x1) doorway(b, 'b', z1 - 0.8, a, c, h, 0.8, { faces: 'fb' }) }
  wall(b, 'f', z1, k ? x0 : x0 - 2.7, k ? x1 + 2.5 : x1, F, top, STUCCO, { holes: hs }); slab(b, x0 - (k ? 0 : 2.8), x1 + (k ? 2.5 : 0), z1 - 0.85, z1 + 0.1, top + 0.02, S.travertine); trim(b, 'f', z1, x0 - (k ? 0 : 2.7), x1 + (k ? 2.5 : 0), top + 0.02, 0.3, 0.12)
  // giallo half columns, and between them cages with doves and boxes of roses
  if (b.level) for (const z of [26.0, 29.9, 33.9, 37.9, 41.8]) col(b, xo, F, z, top - 0.3 - F, 0.3, YELLOW, { half: true, acanthus: GILT }, outer === 'l' ? -pi / 2 : pi / 2)
  // the basin: scalloped rim, a tall core with niches, jets
  b.at(cx, F, Y.z, () => {
    const n = N ? 20 : 8, E = (i, r, y) => { const t = (i * tau) / n, s = N ? 1 + 0.045 * (i % 2 ? 1 : -1) : 1; return [sin(t) * Y.a * r * s, y, cos(t) * Y.b * r * s] }
    for (let i = 0; i < n; i++) { b.quad(E(i, 1, 0), E(i + 1, 1, 0), E(i + 1, 1, 0.62), E(i, 1, 0.62), i % 2 ? WHITE : IVORY, 0.8, 0.8, 1, 1); b.quad(E(i, 1, 0.62), E(i + 1, 1, 0.62), E(i + 1, 0.86, 0.62), E(i, 0.86, 0.62), WHITE); b.lit(0.26, () => b.quad(E(i, 0.88, 0.44), E(i + 1, 0.88, 0.44), E(i + 1, 0.42, 0.44), E(i, 0.42, 0.44), N ? b.jit(i % 3 ? WATER : EDGE, 0.03) : WATER)) ; if (N) b.quad(E(i + 1, 0.86, 0.3), E(i, 0.86, 0.3), E(i, 0.86, 0.62), E(i + 1, 0.86, 0.62), GREEN, 0.7, 0.7, 1, 1) }
    const al = [0xf2d9ae, 0xe7c08a, 0xf6e6c8]
    for (let i = 0; i < n; i++) { const c = al[i % 3]; b.quad(E(i, 0.46, 0.3), E(i + 1, 0.46, 0.3), E(i + 1, 0.42, 1.7), E(i, 0.42, 1.7), c, 0.7, 0.7, 1, 1); b.quad(E(i, 0.42, 1.7), E(i + 1, 0.42, 1.7), E(i + 1, 0.27, 1.78), E(i, 0.27, 1.78), WHITE); b.quad(E(i, 0.27, 1.6), E(i + 1, 0.27, 1.6), E(i + 1, 0.22, 2.7), E(i, 0.22, 2.7), al[(i + 1) % 3]); b.lit(0.26, () => b.tri(E(i, 0.24, 2.7), E(i + 1, 0.24, 2.7), [0, 2.74, 0], EDGE)) }
    if (!N) return
    b.lit(0.4, () => { for (let i = 0; i < n; i += 2) { const p = E(i, 0.25, 2.7), q = E(i, 0.32, 1.76), r = E(i, 0.43, 1.7), t = E(i, 0.5, 0.46), w = 0.09, c = cos((i * tau) / n) * w, d = sin((i * tau) / n) * w; b.both(() => { b.quad([q[0] - c, q[1], q[2] + d], [q[0] + c, q[1], q[2] - d], [p[0] + c, p[1], p[2] - d], [p[0] - c, p[1], p[2] + d], FOAM); b.quad([t[0] - c, t[1], t[2] + d], [t[0] + c, t[1], t[2] - d], [r[0] + c, r[1], r[2] - d], [r[0] - c, r[1], r[2] + d], SHINE) }) } })
    for (const z of [-3.4, 3.4]) clump(b, 0, 2.1 - 0.35, z * 0.42, 0.4, 0.34, ROSE.slice(0, 3), z)
  })
  if (N) { for (const z of [-4.35, 0, 4.35]) spout(b, cx + (z ? 0 : 0), F + (z ? 0.44 : 2.72), Y.z + z, z ? 1.3 : 1.5, z ? 0.45 : 0.6, 5) }
  const st = things[k ? 'satyr' : 'eros']; plinth(b, st[0], F, st[1], 0.8, 0.95, S.serpentine)
  if (b.level) for (const z of [25.0, 43.2]) K.torch(b, xo, F + 3.2, z, outer === 'l' ? -pi / 2 : pi / 2, { power: 6 })
}
const roseBox = (b, s) => { b.box(0, 0, 0.2, 1.3, 0.3, 0.36, S.travertine, 'flrtd'); for (let i = 0; i < 3; i++) clump(b, -0.4 + i * 0.4, 0.42, 0.24, 0.26, 0.24, BOX, s + i, 5); for (let i = 0; i < 7; i++) bloom(b, -0.55 + i * 0.18, 0.5 + 0.14 * fleck(i, s), 0.36 + 0.06 * (i % 2), 0.09, ROSE[i % 4]) }
const cage = (b, s) => { const g = GILT; b.box(0, 0, 0.36, 1.1, 0.07, 0.66, g, 'fblrtd'); b.both(() => { for (let i = 0; i <= 6; i++) for (const z of [0.68]) b.quad([-0.52 + i * 0.173 - 0.012, 0.05, z], [-0.52 + i * 0.173 + 0.012, 0.05, z], [-0.52 + i * 0.173 + 0.012, 0.95, z], [-0.52 + i * 0.173 - 0.012, 0.95, z], g); for (const e of SIDES) for (let i = 0; i < 3; i++) b.quad([e * 0.53, 0.05, 0.1 + i * 0.2], [e * 0.53, 0.05, 0.13 + i * 0.2], [e * 0.53, 0.95, 0.13 + i * 0.2], [e * 0.53, 0.95, 0.1 + i * 0.2], g) }); b.at(0, 0.95, 0.36, () => b.lathe([[0.76, 0], [0.06, 0.42], [0.09, 0.5], [0, 0.6]], 4, g, 0, tau, pi / 4), 0, [1, 1, 0.62]); for (const [x, y, z, c] of [[-0.25, 0.2, 0.4, WHITE], [0.22, 0.2, 0.3, 0x9ab0c8], [0.02, 0.55, 0.4, 0xe8b04a]]) { b.at(x, y, z, () => { b.lathe([[0, -0.15], [0.07, -0.02], [0.06, 0.08], [0, 0.13]], 5, c) }, s, 1, pi / 2 - 0.4); b.blob(x + 0.04, y + 0.11, z + 0.08, 0.045, 0.045, 0.05, c, 4) } b.limb([-0.5, 0.5, 0.4], [0.5, 0.5, 0.4], 0.015, 0.015, C.wood, 3) }
function eros(b) { // Love pours wine into a cup, big wings: the statue found in this room
  const c = WHITE; person(b, 1.75, 'hero', c, S.shade, { fine: 1 }); b.both(() => { for (const e of SIDES) { const w = [[0.1, 1.3, -0.16], [0.55, 1.95, -0.34], [0.8, 1.5, -0.4], [0.72, 0.8, -0.36], [0.3, 0.75, -0.2]].map(([x, y, z]) => [e * x, y, z]); b.quad(w[0], w[1], w[2], w[3], IVORY); b.tri(w[0], w[3], w[4], S.shade) } }); b.at(0.4, 1.12, 0.3, () => b.lathe([[0.04, 0], [0.1, 0.1], [0.05, 0.2], [0.07, 0.26]], 6, GILT), 0, 1, 0.9); b.at(-0.42, 0.78, 0.3, () => b.lathe([[0.03, 0], [0.1, 0.07], [0.09, 0.08], [0, 0.04]], 6, GILT))
}
function satyr(b) { person(b, 1.75, 'hero', 0xb5714a, 0xd8b05a, { fine: 1 }); b.at(0.4, 0.98, 0.26, () => { b.limb([-0.1, 0, 0], [0.24, 0.12, 0.1], 0.15, 0.1, C.wine, 6); b.lit(0.4, () => b.limb([0.24, 0.12, 0.1], [0.36, -0.5, 0.3], 0.035, 0.05, FOAM, 3, false)) }) } // with a wineskin that runs water
function terrace(b) { // the walk over the Circus: balustrade, laurels in tubs, steps at the eastern end
  const N = N2(b), z0 = W.z0, z1 = 51.9, xa = D.west, xs = W.steps[0] - W.steps[1], xe = W.steps[0] + W.steps[1], xb = D.strip[0]
  deck(b, xa, xs - 0.6, z0, z1, F, (i, j) => ((i + j) % 2 ? IVORY : S.travertine), 15, 3); deck(b, xs - 0.6, xb, z0, W.top, F, (i, j) => ((i + j) % 2 ? IVORY : S.travertine), 3, 2); if (xb > xe + 0.6) slab(b, xe + 0.6, xb, W.top, z1, F, S.travertine)
  wall(b, 'f', z1, xa, xs - 0.6, 0, F, S.travertine, { du: 3 }); wall(b, 'f', z1, xe + 0.6, xb, 0, F, S.travertine); wall(b, 'l', xa, z0, z1, 0, F, S.travertine); outerWall(b, 'l', xa, CT.z1 + 1.3, z0, 0, 7.8); slab(b, xa - 0.05, Y.xs[0] - Y.w, DN.z0, z0, 7.8, S.travertine)
  parapet(b, 'f', z1 - 0.15, xa + 0.2, xs - 0.6, F); parapet(b, 'l', xa + 0.15, z0, z1 - 0.2, F); if (N) { parapet(b, 'f', z1 - 0.15, xe + 0.6, xb, F) }
  for (let i = 0; i < 8; i++) { const z = W.top + i * D.tread, y = F - i * step; b.quad([xs, y - step, z + 0.0], [xe, y - step, z], [xe, y, z], [xs, y, z], WHITE, 0.78, 0.78, 1, 1); if (i < 7) slab(b, xs, xe, z, z + D.tread, y - step, IVORY) }
  slab(b, xs, xe, W.top + 2.8, z1, 0.03, IVORY)
  for (const e of SIDES) { const x = W.steps[0] + e * (W.steps[1] + 0.3); b.box(x, 0, (W.top + 52) / 2 - 0.1, 0.6, F + 0.95, 52 - W.top - 0.1, WHITE, 'fblrt'); if (b.level) { b.at(x, F + 0.95, 51.3, () => b.lathe([[0.2, 0], [0.1, 0.2], [0.28, 0.5], [0, 0.44]], 6, S.bronze)); b.lit(1.6, () => b.at(x, F + 1.38, 51.3, () => b.lathe([[0.16, 0], [0.2, 0.14], [0, 0.6]], 5, [C.ember, C.flame]))); lamp(b, x, F + 1.8, 51.3, 6, 0.9) } }
  if (N) for (let i = 0; i < 8; i++) pot(b, -50.6 + i * 5.3, F, 51.0, i * 1.3, 0.36)
  for (const k of ['viewA', 'viewB']) if (b.level) bench(b, things[k], F); if (b.level) for (const x of [-48, -39.5, -33, -21, -13]) K.torch(b, x + 0.6, F + 3.1, z0, 0, { power: 5 })
}
function state(b) { porch(b); stateRoofs(b); greatCourt(b); diningOutside(b); for (const [k, x] of Y.xs.entries()) fountainRoom(b, x, k); terrace(b); corridor(b) }
function corridor(b) { // from the great court to the gallery over the sunken court
  const z0 = D.corridor.z - D.corridor.half, z1 = D.corridor.z + D.corridor.half, x0 = CT.x1, x1 = D.strip[0], h = F + 4.2
  if (!b.level) return
  deck(b, x0, x1, z0, z1, F, (i) => (i % 2 ? S.serpentine : IVORY), 6, 1); wall(b, 'f', z0, x0, x1, F, h, [[F, F + 1.7, 'cipollino'], [F + 1.7, h, 0xe9b79f]], { du: 2.8 }); wall(b, 'b', z1, x0, x1, F, h, [[F, F + 1.7, 'cipollino'], [F + 1.7, h, 0xe9b79f]], { du: 2.8 }); down(b, x0, x1, z0, z1, h, 0xb8d0c0)
  for (const [s, x] of [['l', x0], ['r', x1]]) { const m = side(s, x), u = s === 'l' ? D.corridor.z : -D.corridor.z; for (const e of SIDES) bar(b, m, u + e * 1.76, F, u + e * 1.76, h, 0.32, 0.12, WHITE); bar(b, m, u - 2.1, h + 0.2, u + 2.1, h + 0.2, 0.4, 0.2, WHITE) }
  b.at((x0 + x1) / 2, h, D.corridor.z, () => hanging(b, 1.3)); lamp(b, (x0 + x1) / 2, h - 1.4, D.corridor.z, 6, 0.8)
}
// ------------------------------------------------------------------------------------------------------------ the private wing: Minerva's court, the gallery over the sunken court, the curved front
const WX = D.strip, WO = -48, TEAL = 0x9cc4b8, COPE = 8.6, UP = 4.4, RISE = 1.6, UT = F + UP
const zc = (r, x) => V.z - sqrt(r * r - (x - U.x) ** 2)
const SIDEDOORS = { r: [[R.side - 1.4, R.side + 1.4, F, F + 3.8], [Q.door - 1.25, Q.door + 1.25, F, F + 3.2], [D.corridor.z - 1.6, D.corridor.z + 1.6, F, F + 4.2]], l: A.doors.map(([z, h]) => [z - h, z + h, F, F + 3.9]) }
const PB = (top) => [[F, F + 0.4, S.shade, 0.05], [F + 0.4, F + 1.5, 'giallo'], [F + 1.5, F + 1.64, WHITE, 0.05], [F + 1.64, top, TEAL]]
function privateWing(b) {
  const N = N2(b), [x0, x1] = WX, zE = zc(V.r + V.deep, x0)
  // floors
  const f = (i, j) => ((i + j) % 2 ? IVORY : mix(S.giallo, IVORY, 0.45)), px = M.pool[0], [, pz0, pz1] = M.pool, sx = U.shaft
  deck(b, x0, x1, M.z0, pz0, F, f, 12, 4); deck(b, x0, U.x - px, pz0, pz1, F, f, 3, 8); deck(b, U.x + px, x1, pz0, pz1, F, f, 3, 8); deck(b, x0, x1, pz1, sx[2], F, f, 12, 5)
  deck(b, x0, sx[0], sx[2], U.z0, F, f, 5, 5); deck(b, sx[1], x1, sx[2], U.z0, F, f, 5, 5); deck(b, x0, U.x0, U.z0, U.z1, F, f, 2, 17); deck(b, U.x1, x1, U.z0, U.z1, F, f, 2, 17); deck(b, x0, x1, U.z1, V.wall, F, f, 12, 2)
  // walls: brick outside, colour inside
  outerWall(b, 'b', WO, D.mid + 0.4, A.x0, 0, COPE); windows(b, 'b', WO, [1.4, 6.2, 15.6, 20.4].map((x) => [x - 0.65, x + 0.65, 4.6, 6.6])); if (N) for (const x of [-1.6, 3.8, 10.9, 18, 23.6]) b.at(x, 0, WO, () => K.pilaster(b, { w: 0.7, h: COPE - 0.35, shaft: S.travertine }), pi)
  trim(b, 'b', WO, D.mid + 0.4, A.x0, COPE, 0.4, 0.28); slab(b, D.mid, A.x0, WO, M.z0, COPE, S.travertine); wall(b, 'l', D.mid + 0.4, WO, T.wall, 0, COPE, BRICK)
  const yw = UT + 0.92 + RISE, zS = V.wall
  wall(b, 'f', M.z0, x0, x1, F, yw, PB(yw), { du: 3 }); wall(b, 'r', x0, M.z0, zE, F, 8.95, PB(8.95), { holes: SIDEDOORS.r, du: 3.4 }); wall(b, 'l', x1, M.z0, zc(V.r + V.deep, x1), F, 8.75, PB(8.75), { holes: SIDEDOORS.l, du: 3.4 }); wall(b, 'b', zS, x0, x1, F, yw, PB(yw), { holes: [[U.x - V.way, U.x + V.way, F, F + 4.2]], du: 3 })
  slab(b, x1, A.x0 + 0.02, WO, 52, 8.75, S.travertine); wall(b, 'l', x0, 24.3, zE, 7.8, 8.95, STUCCO); b.box(x0, 8.86, (24.3 + zE) / 2, 0.34, 0.16, zE - 24.3, WHITE, 'fblrtd'); { const z2 = zc(V.r + V.deep, x1); wall(b, 'l', x1, z2, 51.4, F, 8.75, PB(8.75), { du: 3.4 }); outerWall(b, 'l', x1, 51.4, 52, 0, 8.75); outerWall(b, 'f', 52, x1, A.x0, 0, 8.75); wall(b, 'r', A.x0, 50.7, 52, 8.3, 8.75, STUCCO) }
  if (b.level) { doorway(b, 'b', zS, U.x - V.way, U.x + V.way, 4.2, 0.4, { faces: 'f' }); for (const [a, c] of SIDEDOORS.r.slice(0, 2)) doorway(b, 'r', x0, a, c, c - a > 2.6 ? 3.8 : 3.2, D.strip[0] - R.x1, { faces: 'f' }); for (const [a, c] of SIDEDOORS.l) doorway(b, 'l', x1, a, c, 3.9, A.x0 - x1, { stone: YELLOW }) }
  // roofs: one round Minerva's court, one round the sunken court, meeting in a ridge
  const cx0 = M.x - M.col[0], cx1 = M.x + M.col[0], g = { frieze: 0x7fae9f, back: 0xa9cdbb }
  portico(b, [x0, x1, M.z0, M.z1], [cx0, cx1, ...M.colZ], UT, 0.9, RISE, g); portico(b, [x0, x1, M.z1, zS], [2.5, 19.3, -4.7, 30.3], UT, 0.9, RISE, g)
  for (const [x, z] of minervaCols) col(b, x, F, z, UP, 0.25, YELLOW, { acanthus: GILT })
  for (const [x, z] of upperCols) col(b, x, F, z, UP, 0.23, WHITE, { acanthus: GILT })
  for (const e of SIDES) for (const z of [-13.4, -9]) if (b.level) col(b, U.x + e * 2.95, F, z, UP, 0.25, YELLOW, { acanthus: GILT })
  minervaPool(b); curve(b)
  // the rail round the drop
  parapet(b, 'l', U.x0 - 0.12, U.z0, U.z1, F); parapet(b, 'r', U.x1 + 0.12, U.z0, U.z1, F); parapet(b, 'f', U.z1 + 0.12, U.x0, U.x1, F)
  if (b.level) { parapet(b, 'b', U.z0 - 0.12, U.x0, sx[0], F); parapet(b, 'b', U.z0 - 0.12, sx[1], U.x1, F); parapet(b, 'l', sx[0] - 0.12, sx[2], U.z0, F); parapet(b, 'r', sx[1] + 0.12, sx[2], U.z0, F); parapet(b, 'b', sx[2] - 0.05, sx[0], U.x - U.stair.half, F); parapet(b, 'b', sx[2] - 0.05, U.x + U.stair.half, sx[1], F) }
  if (b.level) { bench(b, things.owl, F); for (const k of ['fireE', 'fireF']) standLamp(b, k, F); for (const k of ['bedA', 'bedB']) planter(b, things[k], F, k === 'bedA' ? 1 : 5)
    for (const z of [-43, -26, -8, 14, 22]) K.torch(b, x0, F + 3, z, pi / 2, { power: 5 }); for (const z of [-38, -22, -8, 8, 18]) K.torch(b, x1, F + 3, z, -pi / 2, { power: 5 }) }
}
export const upperCols = [...range(6).flatMap((i) => [-4.7, 30.3].map((z) => [2.5 + 3.36 * i, z])), ...range(8).flatMap((i) => [2.5, 19.3].map((x) => [x, -4.7 + (35 * (i + 1)) / 9]))]
function mural(b, m, u, s) { // a painted garden: sky, trees with fruit, a bird on a basin
  const y = F + 1.95, w = 1.25, h = 2.0; K.framed(b, m, u - w, u + w, y, y + h, 0xa63a34, 0x8cc3cf, { t: 0.12, h: 0.03 }); const q = (x, v, r, c, o) => b.quad(m(u + x + r, y + v, o), m(u + x, y + v + r, o), m(u + x - r, y + v, o), m(u + x, y + v - r, o), c)
  pane(b, m, u - w + 0.12, u + w - 0.12, y + 0.12, y + 0.5, 0.07, 0x6f9a58); for (let i = 0; i < 5; i++) { const x = -0.88 + i * 0.44, v = 0.95 + 0.25 * fleck(i, s); pane(b, m, u + x - 0.03, u + x + 0.03, y + 0.4, y + v, 0.075, 0x7e4e32); q(x, v, 0.32, i % 2 ? 0x4d8042 : 0x79a552, 0.08); if (i % 2) q(x + 0.08, v, 0.06, 0xf0a030, 0.09); else q(x - 0.07, v + 0.04, 0.05, ROSE[i % 4], 0.09) }
  q(0, 1.55, 0.09, WHITE, 0.08); b.tri(m(u - 0.3, y + 1.68, 0.08), m(u - 0.02, y + 1.52, 0.08), m(u + 0.02, y + 1.6, 0.08), WHITE); b.tri(m(u + 0.3, y + 1.68, 0.08), m(u + 0.02, y + 1.6, 0.08), m(u - 0.02, y + 1.52, 0.08), S.shade)
}
function planter(b, [x, z, w, d, h], y, s) { b.box(x, y, z, w, h * 0.62, d, WHITE, 'fblr'); slab(b, x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + h * 0.6, SOIL); const n = round(d / 0.8); for (let i = 0; i < n; i++) { const c = z - d / 2 + ((i + 0.5) * d) / n; clump(b, x, y + h * 0.8, c, w * 0.42, 0.36, i % 2 ? BOX : LAUREL, s + i); if (N2(b)) for (let k = 0; k < 4; k++) bloom(b, x + (fleck(i, k + s) - 0.5) * w * 0.8, y + h * 0.95 + 0.15 * fleck(k, i), c + (fleck(k, i + s) - 0.5) * 0.6, 0.1, ROSE[(i + k) % 4]) } }
function minervaPool(b) {
  const N = N2(b), px0 = M.x - M.pool[0], px1 = M.x + M.pool[0], [, z0, z1] = M.pool, [iw, i0, i1] = M.isle, yw = F - 0.92, br = M.bridge
  for (const [s, at, a, c] of [['f', z0, px0, px1], ['b', z1, px0, px1], ['r', px0, z0, z1], ['l', px1, z0, z1]]) wall(b, s, at, a, c, yw - 0.05, F, GREEN, { du: 3 })
  water(b, px0, px1, z0, z1, yw, 3, (x, z) => abs(x - M.x) > iw + 0.4 || z < i0 - 0.4 || (z > i1 + 0.4 && abs(x - M.x) > br + 0.5))
  if (b.level) for (const [a, c, e, f] of [[px0 - 0.3, px1 + 0.3, z0 - 0.3, z0], [px0 - 0.3, px0, z0, z1], [px1, px1 + 0.3, z0, z1], [px0 - 0.3, M.x - br, z1, z1 + 0.3], [M.x + br, px1 + 0.3, z1, z1 + 0.3]]) b.box((a + c) / 2, F, (e + f) / 2, c - a, 0.2, f - e, WHITE, 'fblrt')
  // the island and its bridge
  b.box(M.x, yw - 0.05, (i0 + i1) / 2, 2 * iw, F - yw + 0.05, i1 - i0, WHITE, 'fblr'); deck(b, M.x - iw, M.x + iw, i0, i1, F, (i, j) => ((i + j) % 2 ? S.porphyry : IVORY), 6, 6); slab(b, M.x - br, M.x + br, i1, z1, F, IVORY)
  const n = N ? 8 : 3, arch = (t) => yw + 0.62 * sin(pi * t)
  for (const s of ['r', 'l']) for (let i = 0; i < n; i++) { const e = s === 'r' ? 1 : -1, x = M.x + e * br, p = lerp(i1, z1, i / n), q = lerp(i1, z1, (i + 1) / n), l = [[x, arch(i / n), p], [x, arch((i + 1) / n), q], [x, F, q], [x, F, p]]; b.quad(...(e > 0 ? [l[1], l[0], l[3], l[2]] : l), i % 2 ? WHITE : IVORY) }
  for (const e of SIDES) if (b.level) b.box(M.x + e * (br - 0.08), F, (i1 + z1) / 2, 0.16, 0.5, z1 - i1 + 0.3, WHITE, 'fblrt')
  // the little temple: two yellow columns, the goddess in gold and ivory, an owl over the door
  const h = 3.5, w = 2.15, zb = i0 + 0.15, zf = i0 + 1.7, zp = i0 + 2.75
  wall(b, 'f', zf, M.x - w, M.x + w, F, F + h, 0xb5483c, { holes: [[M.x - 1.05, M.x + 1.05, F, F + 3]], du: 3 }); wall(b, 'b', zb, M.x - w, M.x + w, F, F + h, 0xb5483c); for (const s of ['r', 'l']) wall(b, s, M.x + (s === 'r' ? w : -w), zb, zf, F, F + h, 0xb5483c)
  if (b.level) b.at(M.x, F, zf, () => { K.niche(b, faceTo(0, 0), 0, 0, 2.1, 3, 1.35, { back: 0x4f7f86, frame: YELLOW, t: 0.2 }); plinth(b, 0, 0, -0.75, 0.8, 0.5, S.porphyry); b.at(0, 0.5, -0.75, () => b.at(0, 0, 0, () => GODS.minerva(b), 0, 2.05)) })
  for (const e of SIDES) { col(b, M.x + e * 1.85, F, zp - 0.3, h, 0.22, YELLOW, { fluted: true, acanthus: GILT, far: 0 }); wall(b, e > 0 ? 'r' : 'l', M.x + e * w, zf, zp, F + h - 0.02, F + h + 0.5, IVORY); wall(b, e > 0 ? 'r' : 'l', M.x + e * w, zb, zf, F + h - 0.02, F + h + 0.5, IVORY) }
  wall(b, 'f', zp, M.x - w, M.x + w, F + h, F + h + 0.5, GILT); down(b, M.x - w, M.x + w, zf, zp, F + h, 0x4f7f86); wall(b, 'b', zb, M.x - w, M.x + w, F + h, F + h + 0.5, IVORY)
  gable(b, M.x - w, M.x + w, zb, zp, F + h + 0.5, F + h + 1.6, { over: 0.25, face: 0x4f7f86, picture: (m) => { if (!N) return; const c = m(0, F + h + 0.95, 0.06); if (m(0, 0, 1)[2] < m(0, 0, 0)[2]) return; b.at(...c, () => { b.blob(0, -0.02, 0.05, 0.17, 0.26, 0.1, GILT, 7); for (const e of SIDES) { b.blob(e * 0.075, 0.14, 0.13, 0.055, 0.055, 0.03, WHITE, 6); b.blob(e * 0.075, 0.14, 0.16, 0.025, 0.025, 0.015, NIGHT, 4); b.tri([e * 0.05, 0.2, 0.08], [e * 0.15, 0.2, 0.08], [e * 0.14, 0.32, 0.08], GILT) } }) } })
  if (N) for (const [x, z] of [[-4.4, -37.2], [4.4, -37.2], [-4.4, -27], [4.4, -27]]) spout(b, M.x + x, yw, z, 1.5, 0.6, 5)
  if (b.level) lamp(b, M.x, F + 2.4, zf + 0.7, 5, 0.5)
}
function curve(b) { // the hollow front over the Circus, with rooms behind it
  const N = N2(b), [x0, x1] = WX, r1 = V.r + V.deep, n = N ? 14 : 6, X = (i) => lerp(x0, x1, i / n), top = F + 4.6, C0 = U.x, a1 = Math.asin((x1 - C0) / V.r), a2 = Math.asin((x1 - C0) / r1), xe = A.x0
  for (let i = 0; i < n; i++) { const a = X(i), c = X(i + 1), t = b.jit(i % 2 ? IVORY : mix(S.pavonazzetto, 0xd6a59a, 0.4), 0.02); if (N) for (let k = 0; k < 3; k++) { const g = (x, k2) => lerp(zc(r1, x), zc(V.r, x), k2 / 3); b.quad([a, F, g(a, k + 1)], [c, F, g(c, k + 1)], [c, F, g(c, k)], [a, F, g(a, k)], b.jit((i + k) % 2 ? IVORY : S.giallo, 0.03)) } else b.quad([a, F, zc(V.r, a)], [c, F, zc(V.r, c)], [c, F, zc(r1, c)], [a, F, zc(r1, a)], t); if (b.level) { const y = top + 0.55, q = V.r + 0.5; b.quad([a, y, zc(r1, a) - 0.05], [c, y, zc(r1, c) - 0.05], [c, y, zc(q, c)], [a, y, zc(q, a)], i % 2 ? 0xc4dccb : 0xa9cdbb, 0.85, 0.85, 0.85, 0.85) } }
  const m = K.arcIn(C0, V.z, V.r, 0), e = V.r * a1, back = K.arcOut(C0, V.z, V.r + 0.62, pi), mw = K.arcIn(C0, V.z, r1, 0), w = r1 * a2
  skin(b, m, -e, e, 0, F, S.travertine, { du: N ? 2.8 : 5, dv: 9 }); K.beam(b, K.arcIn(C0, V.z, V.r + 0.1, 0), -e, e, top, 0.9, { step: N ? 2.4 : 5, plain: true, frieze: 0xb5483c }); skin(b, back, -e, e, top, top + 0.6, IVORY, { du: N ? 2.8 : 6, dv: 9 }); for (let i = 0; i < n; i++) b.quad(m(-e + (2 * e * i) / n, top, -0.1), m(-e + (2 * e * i) / n, top, -0.62), m(-e + (2 * e * (i + 1)) / n, top, -0.62), m(-e + (2 * e * (i + 1)) / n, top, -0.1), S.shade, 0.75, 0.75, 0.75, 0.75)
  for (let i = 0; i < 10; i++) { const a = ((i - 4.5) * 3.0) / (V.r + 0.36), x = C0 + sin(a) * (V.r + 0.36), z = V.z - cos(a) * (V.r + 0.36); col(b, x, F, z, 4.6, 0.26, PINK, { acanthus: GILT }, -a) }
  if (b.level) for (let i = 0; i < 9; i++) { const u0 = (i - 4.5) * 3.0 * 0.98 + 0.34, u1 = u0 + 2.3; pane(b, m, u0, u1, F, F + 0.95, -0.2, WHITE); pane(b, back, -u1, -u0, F, F + 0.95, -0.2, WHITE); b.quad(m(u0, F + 0.95, -0.15), m(u1, F + 0.95, -0.15), m(u1, F + 0.95, -0.46), m(u0, F + 0.95, -0.46), IVORY); if (N) for (const o of [0.62, 1.68]) b.quad(m(u0 + o, F + 0.22, -0.175), m(u0 + o + 0.4, F + 0.5, -0.175), m(u0 + o, F + 0.78, -0.175), m(u0 + o - 0.4, F + 0.5, -0.175), S.shade) }
  // wall with the way through and lit windows
  cladding(b, mw, -w, w, PB(9.4), { holes: [[-V.way, V.way, F, F + 4.2]], du: N ? 2.4 : 5, curved: true })
  if (b.level) for (const u of [-9.6, -5.6, 5.6, 9.6]) { K.framed(b, mw, u - 1, u + 1, F + 1.8, F + 4.2, WHITE, 0x6d5140, { t: 0.16 }); if (N) for (const q of [-0.3, 0.3]) pane(b, mw, u + q - 0.03, u + q + 0.03, F + 1.95, F + 4.05, 0.09, S.travertine) }
  if (b.level) for (const u of [-7.6, 7.6]) { const p = mw(u, F + 3, 0); K.torch(b, p[0], p[1], p[2], -u / r1, { power: 6 }) }
  // the way through
  const zi = V.wall, xa = C0 - V.way, xb = C0 + V.way, zo = zc(r1, C0) + 0.12, hole = [[V.door[0] - V.door[1], V.door[0] + V.door[1], F, F + 3.4]]
  if (b.level) { deck(b, xa, xb, zi, zo, F, (i, j) => ((i + j) % 2 ? S.serpentine : IVORY), 3, 5); wall(b, 'r', xa, zi, zo, F, F + 4.2, [[F, F + 1.5, 'giallo'], [F + 1.5, F + 4.2, 0xb5483c]], { holes: hole }); wall(b, 'l', xb, zi, zo, F, F + 4.2, [[F, F + 1.5, 'giallo'], [F + 1.5, F + 4.2, 0xb5483c]]); down(b, xa, xb, zi, zo, F + 4.2, 0x7fae9f); doorway(b, 'r', xa, hole[0][0], hole[0][1], 3.4, xa - V.study[1], {}); for (const s of [-1, 1]) bar(b, mw, s * (V.way + 0.18), F, s * (V.way + 0.18), F + 4.2, 0.36, 0.14, WHITE); bar(b, mw, -V.way - 0.5, F + 4.42, V.way + 0.5, F + 4.42, 0.44, 0.22, WHITE); lamp(b, C0, F + 3.4, (zi + zo) / 2, 5, 0); b.at(C0, F + 4.2, (zi + zo) / 2, () => hanging(b, 0.9)) }
  // roofs
  const rib = (lo, hi, a, c, y0, y1) => tiled(b, (u, t, h) => { const x = lerp(a, c, u); return [x, lerp(y0, y1, t) + h, lerp(lo(x), hi(x), t)] }, c - a, { rows: 2, pitch: 1.4, bend: 14 })
  rib((x) => zc(V.r - 0.3, x), (x) => zc(r1 + 0.05, x), x0, x1, top + 0.92, 7.9)
  const rz = 38.6, ry = 11; rib((x) => zc(r1 - 0.45, x), () => rz, x0 - 0.3, xe, 9.4, ry); lean(b, 'b', x0 - 0.3, xe, zi - 0.45, rz, 9.4, ry); b.box((x0 + xe) / 2, ry - 0.04, rz, xe - x0 + 0.3, 0.24, 0.42, 0xf08a52, 'fblrt')
  wall(b, 'b', zi, x0, xe, 8.1, 9.45, STUCCO); trim(b, 'b', zi, x0, xe, 9.36, 0.3, 0.3)
  for (const [s, x] of [['l', x0], ['r', xe]]) { const q = side(s, x), g = s === 'l' ? 1 : -1, ze = zc(r1, min(x, x1)), p = [q(g * zi, 8.6, 0), q(g * ze, 8.6, 0), q(g * ze, 9.4, 0), q(g * rz, ry - 0.02, 0), q(g * zi, 9.4, 0)]; for (let i = 1; i < 4; i++) b.tri(...(g > 0 ? [p[0], p[i], p[i + 1]] : [p[0], p[i + 1], p[i]]), STUCCO) }
  // the western end, over the terrace
  wall(b, 'l', x0, zE2(x0), zc(V.r, x0) - 0.0, top, top + 0.92, IVORY); { const z0 = zc(r1, x0), z2 = zc(V.r - 0.3, x0); b.tri([x0, top + 0.9, z0], [x0, top + 0.9, z2], [x0, 7.85, z0], STUCCO) }
}
const zE2 = (x) => zc(V.r + V.deep, x)
// ------------------------------------------------------------------------------------------------------------ the sunken court and its stair
export const lowCols = (() => { const xs = range(6).map((i) => 3.35 + 3.02 * i), zs = range(9).map((i) => 3.9 + 3.17 * i); return [...zs.flatMap((z) => [['r', U.x0, z], ['l', U.x1, z]]), ...xs.map((x) => ['b', U.z1, x]), ...[3.35, 8.75, 13.05, 18.45].map((x) => ['f', U.front, x])] })()
function ionic(b, h, r) { // half a fluted white column with two scrolls
  b.box(0, 0, r * 0.65, r * 2.6, r * 0.6, r * 1.3, WHITE, 'flrt'); const n = N2(b) ? 8 : 3, R2 = (i, y, q) => { const a = -pi / 2 + (pi * i) / n, k = i % 2 ? q * 0.88 : q; return [sin(a) * k, y, cos(a) * k] }, y1 = h - 0.42
  for (let i = 0; i < n; i++) b.quad(R2(i, r * 0.6, r), R2(i + 1, r * 0.6, r), R2(i + 1, y1, r * 0.88), R2(i, y1, r * 0.88), WHITE, i % 2 ? 0.66 : 1, i % 2 ? 1 : 0.66, i % 2 ? 1 : 0.66, i % 2 ? 0.66 : 1)
  b.box(0, y1, r * 0.55, r * 2.1, 0.26, r * 1.1, IVORY, 'flrd'); for (const e of SIDES) b.at(e * r * 1.12, y1 + 0.13, r * 1.12, () => { b.lathe([[0.2, -0.06], [0.2, 0.05], [0, 0.07]], 6, [IVORY, GILT]) }, 0, 1, pi / 2); b.box(0, h - 0.16, r * 0.7, r * 3, 0.16, r * 1.4, WHITE, 'flrd')
}
function sunk(b) {
  const N = N2(b), { x0, x1, z0, z1, front: zf } = U, top = LOW + U.order, dk = 0.1, q = U.rooms, sh = U.stair.half, [s0, s1, sz] = U.shaft, W2 = [0xf2e3c4, 0xf6ead2]
  const lower = (s, at, a, c, holes = []) => { wall(b, s, at, a, c, LOW, top, [[LOW, LOW + 0.35, S.shade, 0.05], [LOW + 0.35, LOW + 1.5, 'cipollino'], [LOW + 1.5, LOW + 1.62, WHITE, 0.05], [LOW + 1.62, top, 0xd98f5c]], { holes, du: 3 }) }
  lower('r', x0, zf, z1); lower('l', x1, zf, z1); lower('b', z1, x0, x1); const dh = SIDES.map((e) => [U.x + e * q.x - q.door, U.x + e * q.x + q.door, LOW, LOW + 3.2]), ar = 1.9, sp0 = LOW + 2.75
  lower('f', zf, x0, U.x - 2.5, dh); lower('f', zf, U.x + 2.5, x1, dh)
  for (const [s, at, a, c] of [['r', x0, zf, z1], ['l', x1, zf, z1], ['b', z1, x0, x1], ['f', zf, x0, x1]]) { K.run(b, side(s, at), ...sp(s, a, c), b.level ? [[0, top], [0.42, top], [0.42, top + 0.42], [0.5, top + 0.5], [0.5, top + 0.62], [0, top + 0.72]] : [[0, top], [0.42, top], [0.42, top + 0.7], [0, top + 0.72]], [S.shade, IVORY, WHITE, WHITE, WHITE], { step: b.level ? 9 : 99 }) }
  for (const [s, at, a, c] of [['r', x0, z0, z1], ['l', x1, z0, z1], ['b', z1, x0, x1]]) { wall(b, s, at, a, c, top + 0.6, F, 0xe9b79f, { du: 4 }); trim(b, s, at, a, c, F, 0.28, 0.2, WHITE); if (N) K.swags(b, side(s, at), ...sp(s, a, c), top + 0.78, 0.68, { wide: 2.1, color: 0x6f8a3c, h: 0.04 }) }
  for (const [s, at, u] of lowCols) { const m = side(s, at), p = m(sp(s, u, u)[0], LOW, 0), yaw = { f: 0, b: pi, r: pi / 2, l: -pi / 2 }[s]; if (b.level) b.at(p[0], p[1], p[2], () => ionic(b, U.order, 0.3), yaw) }
  // the front wall: an arch over the stair between two doors
  const af = faceTo(U.x, zf), ab = faceTo(U.x, zf - 0.8, pi); for (const m of [af, ab]) { K.overArch(b, m, ar, sp0, 2.5, dk, 0xd98f5c, { n: 14 }); for (const e of SIDES) pane(b, m, e > 0 ? ar : -2.5, e > 0 ? 2.5 : -ar, LOW, sp0, 0, 0xd98f5c) }
  b.at(U.x, 0, zf, () => K.archWay(b, (u, v, h) => [u, v < 0 ? v : LOW, h], ar, sp0, 0.8, WHITE, WHITE, 10)); if (b.level) K.wedges(b, af, ar, 0.4, sp0, WHITE, { n: 11, h: 0.1, other: YELLOW })
  if (b.level) for (const d of dh) doorway(b, 'f', zf, d[0], d[1], 3.2, zf - 1.0, { faces: 'f' }, LOW)
  // the roofs of the two rooms below: a planted deck with two domes that let light in from the top
  for (const e of SIDES) { const a = e > 0 ? s1 : x0, c = e > 0 ? x1 : s0, cx = U.x + e * q.x; const o = 1.5; for (const [p, r, u, v] of [[a, c, z0, q.z - o], [a, c, q.z + o, zf], [a, cx - o, q.z - o, q.z + o], [cx + o, c, q.z - o, q.z + o]]) slab(b, p, r, u, v, dk, S.travertine)
    b.at(cx, dk - 0.1, q.z, () => { b.lathe([[1.75, 0], [1.75, 0.55], [1.85, 0.62], [1.85, 0.75], [0.62, 1.25], [0.62, 1.32], [0.46, 1.3], [0.46, 0.9]], 8, [WHITE, WHITE, WHITE, TILE[1], GILT, GILT, GILT, NIGHT], 0, tau, pi / 8) })
    if (b.level) { for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.6], [2.2, 2.6]]) pot(b, cx + x, dk, q.z + z, x + z + e, 0.34); parapet(b, 'f', zf + 0.02, a + (e > 0 ? -2.5 : 0), c + (e < 0 ? 2.5 : 0), dk, 0.6, 0.2) } }
  wall(b, 'f', z0, x0, s0, dk, F, 0xe9b79f); wall(b, 'f', z0, s1, x1, dk, F, 0xe9b79f)
  // the shaft and the stair
  const y0 = (z) => (z < z0 ? F : dk)
  for (const [s, x] of [['r', s0], ['l', s1]]) for (const [a, c] of [[sz, z0], [z0, zf - 0.8]]) wall(b, s, x, a, c, LOW, y0((a + c) / 2), [[LOW, y0((a + c) / 2), 0xcfd9b8]], { du: 3 })
  wall(b, 'f', sz, s0, s1, LOW, F, 0xcfd9b8); const st = U.stair, tr = st.tread, mid = st.z + st.n * tr, col2 = (i) => b.jit(i % 2 ? IVORY : WHITE, 0.02)
  slab(b, U.x - sh, U.x + sh, sz, st.z, F, IVORY)
  if (N) for (const [zs, ys] of [[st.z, F], [mid + st.land, F - st.n * step]]) for (let i = 0; i < st.n; i++) { const z = zs + i * tr, y = ys - (i + 1) * step, t = col2(i); b.quad([U.x - sh, y, z], [U.x + sh, y, z], [U.x + sh, y + step, z], [U.x - sh, y + step, z], t, 0.72, 0.72, 0.95, 0.95); slab(b, U.x - sh, U.x + sh, z, z + tr, y, t) }
  const L = [[st.z, F], [mid, F - st.n * step], [mid + st.land, F - st.n * step], [stairFoot2, LOW]]
  for (let i = 0; i < 3; i++) { const [a, ya] = L[i], [c, yc] = L[i + 1]; if (!N || i === 1) b.quad([U.x - sh, yc, c], [U.x + sh, yc, c], [U.x + sh, ya, a], [U.x - sh, ya, a], IVORY); for (const e of SIDES) { const xi = U.x + e * sh, xo = U.x + e * 2.5, h = 0.5, c2 = i === 2 ? min(c, zf - 0.8) : c, y2 = i === 2 ? lerp(ya, yc, (c2 - a) / (c - a)) : yc, p = [[xi, ya + h, a], [xi, y2 + h, c2], [xo, y2 + h, c2], [xo, ya + h, a]], r = [[xi, ya - 0.2, a], [xi, y2 - 0.2, c2], [xi, y2 + h, c2], [xi, ya + h, a]]; b.quad(...(e > 0 ? p : [p[3], p[2], p[1], p[0]]), WHITE); b.quad(...(e > 0 ? r : [r[1], r[0], r[3], r[2]]), IVORY) } }
  if (b.level) for (const [z, e] of [[-6, 1], [-4.5, -1]]) K.torch(b, e > 0 ? s1 : s0, stairAt(z) + 2.7, z, e > 0 ? -pi / 2 : pi / 2, { power: 6 })
  // the floor and the pool with four islands shaped like the shields of the Amazons
  const px = U.pool[0], [, p0, p1] = U.pool, fl = (i, j) => [IVORY, 0x9fc79c, IVORY, 0xf0b98a][(i + 2 * j) % 4]
  deck(b, x0, x1, zf, p0, LOW, fl, 9, 5); deck(b, x0, x1, p1, z1, LOW, fl, 9, 4); deck(b, x0, U.x - px, p0, p1, LOW, fl, 2, 6); deck(b, U.x + px, x1, p0, p1, LOW, fl, 2, 6)
  kerb(b, U.x - px, U.x + px, p0, p1, LOW, 0.5, 0.36); water(b, U.x - px + 0.36, U.x + px - 0.36, p0 + 0.36, p1 - 0.36, LOW + 0.34, 7)
  for (const [i, [x, z, a]] of [[0, 2.5, pi], [0, -2.5, 0], [2.35, 0, pi / 2], [-2.35, 0, -pi / 2]].entries()) shield(b, U.x + x, LOW + 0.3, (p0 + p1) / 2 + z * 1.25, a, i)
  if (N) { spout(b, U.x, LOW + 0.34, (p0 + p1) / 2, 2.1, 0.6, 7); for (const [x, z] of [[-3.5, 12.4], [3.5, 12.4], [-3.5, 21.2], [3.5, 21.2]]) spout(b, U.x + x, LOW + 0.34, z, 1.0, 0.45, 4) }
  if (b.level) { for (const k of ['lowA', 'lowB', 'lowC', 'lowD']) bench(b, things[k], LOW); for (const k of ['fireG', 'fireH']) { standLamp(b, k, LOW); lamp(b, things[k][0], LOW + 2.75, things[k][1], 9, 0) } for (const z of [6, 15.2, 24.5]) for (const e of SIDES) K.torch(b, e > 0 ? x1 : x0, LOW + 2.9, z + 0.8, e > 0 ? -pi / 2 : pi / 2, { power: 9 }) }
}
const stairFoot2 = U.stair.z + 2 * U.stair.n * U.stair.tread + U.stair.land
function shield(b, x, y, z, yaw, s) { // a half moon with two bites out of its straight side, planted with flowers
  const n = N2(b) ? 12 : 4, r = 1.95, hi = (u) => sqrt(max(0, 1 - u * u)) * r, lo = (u) => sqrt(max(0, 0.2 - (abs(u) - 0.5) ** 2)) * r, h = 0.42
  b.at(x, y, z, () => { for (let i = 0; i < n; i++) { const p = -1 + (2 * i) / n, q = -1 + (2 * (i + 1)) / n, P2 = p * r, Q2 = q * r; b.quad([P2, h, hi(p)], [Q2, h, hi(q)], [Q2, h, lo(q)], [P2, h, lo(p)], i % 2 ? WHITE : IVORY); b.quad([P2, 0, hi(p)], [Q2, 0, hi(q)], [Q2, h, hi(q)], [P2, h, hi(p)], WHITE); b.quad([Q2, 0, lo(q)], [P2, 0, lo(p)], [P2, h, lo(p)], [Q2, h, lo(q)], IVORY) } if (b.level) for (const [u, w] of [[0, 1.05], [-1.0, 1.15], [1.0, 1.15]]) { clump(b, u, h + 0.2, w, 0.5, 0.3, BOX, s + u); if (N2(b)) for (let k = 0; k < 5; k++) bloom(b, u + (fleck(k, s) - 0.5) * 0.8, h + 0.4 + 0.1 * fleck(s, k), w + (fleck(s + 3, k) - 0.5) * 0.6, 0.1, ROSE[(k + s) % 4]) } }, yaw)
}
// ------------------------------------------------------------------------------------------------------------ the long garden shaped like a racecourse
function stadium(b) {
  const N = N2(b), { x0, x1, z0, z1 } = A, [pa, pb] = A.pier, za = A.rows[0], zb = A.rows[1], r = 1.45, spr = 3.35, top = 5.9, cz = (z0 + z1) / 2
  // ground: sand, lawns, a thin channel of running water all round
  for (const [a, c] of [[x0, pa + 0.6], [pb - 0.6, x1]]) deck(b, a, c, z0, z1, 0.02, (i, j) => ((i + j) % 2 ? IVORY : S.travertine), 2, 25)
  deck(b, pa + 0.6, pb - 0.6, z0, z1, 0.02, SAND, 5, 20); const g0 = 31.0, g1 = 46.6
  for (const [a, c] of [[g0, 33.9], [43.7, g1]]) deck(b, a, c, -38, 40, 0.05, GRASS, 1, 14)
  b.lit(0.26, () => { for (const x of [pa + 1.35, pb - 1.35]) slab(b, x - 0.2, x + 0.2, za, zb, 0.06, WATER); for (const z of [za, zb]) slab(b, pa + 1.15, pb - 1.15, z - 0.2, z + 0.2, 0.06, WATER) })
  // arcades on the long sides, a walk behind each
  for (const [s, p, o, wallAt, hi] of [['r', pa, 1, x0, x0], ['l', pb, -1, x1, x1]]) {
    const face = p + o * 0.4, m = side(s, face), bk = side(s === 'r' ? 'l' : 'r', p - o * 0.4)
    if (b.level) for (let i = 0; i < 25; i++) { const z = za - 2 + 4 * i, a = s === 'r' ? -z : z, mm = (u, v, h) => m(u + a, v, h), mb = (u, v, h) => bk(u - a, v, h)
      const first = i === 0 || i === 24; if (first) { const e0 = i ? zb : z0, e1 = i ? z1 : za; for (const q of [m, bk]) { const ss = q === m ? s : s === 'r' ? 'l' : 'r'; pane(b, q, ...sp(ss, e0, e1), 0, top, 0, 0xe9c79a) } continue }
      K.overArch(b, mm, r, spr, 2, top, 0xe9c79a, { n: N ? 8 : 6 }); if (N) K.overArch(b, mb, r, spr, 2, top - 0.3, IVORY, { n: 8, vary: 0 })
      for (let k = 0; k < (N ? 8 : 4); k++) { const n = N ? 8 : 4, A0 = (pi * k) / n, A1 = (pi * (k + 1)) / n, Q3 = (t, h) => mm(cos(t) * r, spr + sin(t) * r, h); b.quad(Q3(A0, 0), Q3(A1, 0), Q3(A1, -0.8), Q3(A0, -0.8), WHITE, 0.8, 0.8, 0.8, 0.8) }
    } else pane(b, m, ...sp(s, z0, z1), 3.6, top, 0, 0xe9c79a)
    for (const [i, z] of piers.entries()) { if (!b.level) { if (i % 2) continue; b.box(p, 0, z, 0.8, 3.7, 1.6, 0xe9c79a, 'lr'); continue } b.box(p, 0, z, 0.8, spr, 1.1, 0xe9c79a, 'fblr'); const q = m(s === 'r' ? -z : z, 0, 0); b.at(q[0], 0, q[2], () => post(b, A.order, 0.27, i % 2 ? PINK : 0xb9cba2, WHITE, true), o * pi / 2) }
    trim(b, s, face, z0, z1, top, 0.62, 0.42); down(b, min(p, wallAt), max(p, wallAt), z0, z1, top - 0.35, 0xdcebdc)
    lean(b, s, z0, z1, face + o * 0.5, hi, top + 0.02, 8.1, { pitch: 2.2 })
    if (s === 'l') { wall(b, 'l', x1, z0, z1, 0, top, [[0, 1.4, 'giallo'], [1.4, 1.54, WHITE, 0.05], [1.54, top, 0xd0664a]], { du: 5 }); outerWall(b, 'r', 54, z0 - 0.6, z1 + 0.6, 0, 8.4); slab(b, x1, 54, z0 - 0.6, z1 + 0.6, 8.4, S.travertine); wall(b, 'l', x1, z0, z1, 8.0, 8.4, STUCCO); if (N) for (let i = 0; i < 9; i++) windows(b, 'r', 54, [[-43 + i * 10.8, -41.6 + i * 10.8, 5, 6.8]]) }
    else wall(b, 'r', x0, z0, z1, 0, top, [[0, 1.4, 'giallo'], [1.4, 1.54, WHITE, 0.05], [1.54, top, 0xd0664a]], { du: 5, holes: A.doors.map(([z, h]) => [z - h, z + h, F, F + 3.9]) })
  }
  wall(b, 'r', A.x0, WO, z1, 7.9, 8.75, STUCCO)
  // steps down from the palace, in the western walk
  for (const [z, h] of A.doors) { for (let i = 0; i < 8; i++) { const x = x0 + i * A.stepTread, y = F - (i + 1) * step; b.quad([x, y, z + h], [x, y, z - h], [x, y + step, z - h], [x, y + step, z + h], WHITE, 0.75, 0.75, 1, 1); if (i < 7) slab(b, x, x + A.stepTread, z - h, z + h, y, IVORY) } for (const e of SIDES) b.box(x0 + 1.45, 0, z + e * (h + 0.2), 2.9, F + 0.1, 0.4, WHITE, 'fbrt') }
  // the two short ends: five little rooms in the north, a wall with niches over the Circus in the south
  for (const [s, at, o] of [['f', z0, 1], ['b', z1, -1]]) { const m = side(s, at); wall(b, s, at, x0, x1, 0, 8.4, [[0, 1.4, 'giallo'], [1.4, 1.54, WHITE, 0.05], [1.54, 8.4, 0xe9c79a]], { du: 4 }); outerWall(b, s === 'f' ? 'b' : 'f', at - o * 1.2, x0, 54, 0, 8.4); slab(b, x0, 54, at - (o > 0 ? 1.2 : 0), at + (o > 0 ? 0 : 1.2), 8.4, S.travertine); trim(b, s, at, x0 + 3, x1 - 3, 8.4, 0.4, 0.3)
    if (b.level) for (let i = 0; i < 5; i++) { const x = A.spine + (i - 2) * 3.7, u = s === 'f' ? x : -x; if (s === 'f') { pane(b, m, u - 0.95, u + 0.95, 0, 3.4, 0.03, 0x6a4434); for (const e of SIDES) bar(b, m, u + e * 1.1, 0, u + e * 1.1, 3.5, 0.3, 0.12, i % 2 ? YELLOW : WHITE); bar(b, m, u - 1.35, 3.62, u + 1.35, 3.62, 0.34, 0.2, WHITE); if (N) { for (const e of SIDES) for (const v of [0.35, 1.85]) K.framed(b, m, u + e * 0.47 - 0.38, u + e * 0.47 + 0.38, v, v + 1.2, S.bronze, 0x7c5a3c, { t: 0.1, h: 0.05 }); K.framed(b, m, u - 0.9, u + 0.9, 4.6, 6.4, WHITE, 0x6d5140) } } else { K.framed(b, m, u - 0.95, u + 0.95, 1.7, 4.4, WHITE, 0x4f7f86, { t: 0.18 }); } }
    if (N) for (const e of [-1.5, -0.5, 0.5, 1.5]) K.on(b, m, (s === 'f' ? 1 : -1) * A.spine + e * 3.7, 0, 0.0, () => K.pilaster(b, { w: 0.5, h: 7.9, shaft: PINK }))
  }
  // half-round basins at both ends, a line of statues between them
  for (const c of A.basins) { const o = Math.sign(c), R2 = A.basin, n = N ? 14 : 6, P2 = (i, q, y) => { const t = (pi * i) / n; return [A.spine + cos(t) * R2 * q, y, c - o * sin(t) * R2 * q + 0] }
    const flip = o > 0; const Qd = (a, d, e, f, col3, ...k) => b.quad(...(flip ? [a, d, e, f] : [d, a, f, e]), col3, ...k)
    for (let i = 0; i < n; i++) { Qd(P2(i + 1, 1, 0), P2(i, 1, 0), P2(i, 1, 0.55), P2(i + 1, 1, 0.55), i % 2 ? WHITE : IVORY, 0.8, 0.8, 1, 1); Qd(P2(i + 1, 1, 0.55), P2(i, 1, 0.55), P2(i, 0.88, 0.55), P2(i + 1, 0.88, 0.55), WHITE); b.lit(0.26, () => { const p = [P2(i + 1, 0.9, 0.4), P2(i, 0.9, 0.4), [A.spine, 0.4, c]]; b.tri(...(flip ? p : [p[1], p[0], p[2]]), i % 2 ? WATER : DEEP) }) }
    b.box(A.spine, 0, c + o * 0.2, 2 * R2, 0.55, 0.42, WHITE, 'fblrt'); if (N) { spout(b, A.spine, 0.4, c - o * 1.6, 1.9, 0.7, 7); for (const e of SIDES) spout(b, A.spine + e * 2.3, 0.4, c - o * 0.9, 1.2, 0.5, 4) } }
  for (let i = 0; i < 8; i++) { const z = -28 + 8 * i; plinth(b, A.spine, 0.02, z, 1.05, 1.15, i % 2 ? S.serpentine : WHITE); if (b.level) b.at(A.spine, 1.17, z, () => danaid(b, i), i % 2 ? pi / 2 : -pi / 2); else b.box(A.spine, 1.17, z, 0.5, 1.9, 0.5, BASALT, 'fblrt') }
  // clipped beds with roses and laurels
  for (let i = 0; i < 5; i++) for (const k of [0, 1]) { const [x, z, w, d] = things['bed' + k + i]; if (!b.level) { b.box(x, 0, z, w, 0.8, d, BOX[1], 'fblrt'); if (i % 2 === k) tree(b, x, 0, z, 4.2, 1.5, i); continue }
    const t = 0.36, X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2; slab(b, X0, X1, Z0, Z1, 0.09, SOIL); hedge(b, X0, X1, Z0, Z0 + t, 0, 0.62); hedge(b, X0, X1, Z1 - t, Z1, 0, 0.62); hedge(b, X0, X0 + t, Z0 + t, Z1 - t, 0, 0.62); hedge(b, X1 - t, X1, Z0 + t, Z1 - t, 0, 0.62)
    for (const [j, q] of [-3.6, 0, 3.6].entries()) if ((i + j + k) % 2) tree(b, x, 0, z + q, 4.0 + 0.6 * fleck(i, j + k), 1.35, i * 3 + j, LAUREL, i % 2 ? 0xf0a030 : undefined); else { b.limb([x, 0, z + q], [x, 0.9, z + q], 0.05, 0.05, 0x7e4e32, 3, false); clump(b, x, 1.0, z + q, 0.72, 0.6, BOX, i + j); if (N) for (let v = 0; v < 7; v++) { const a = v * 0.9 + i; bloom(b, x + sin(a) * 0.62, 0.95 + 0.4 * fleck(v, j), z + q + cos(a) * 0.62, 0.12, ROSE[(v + i) % 4]) } }
    if (N) for (let v = 0; v < 8; v++) bloom(b, x + (fleck(v, i) - 0.5) * 1.2, 0.3, Z0 + 0.8 + (d - 1.6) * (v / 7), 0.13, ROSE[(v + k) % 4]) }
  if (b.level) { for (const k of ['fireI', 'fireJ', 'fireK', 'fireL']) standLamp(b, k, 0); for (const z of [-23, 1, 13, 37]) K.torch(b, x0, 2.9, z, pi / 2, { power: 6 }); for (const z of [-35, -19, -3, 13, 29]) K.torch(b, x1, 2.9, z + 0.5, -pi / 2, { power: 6 }) }
}
// ------------------------------------------------------------------------------------------------------------ what you only see from close by, in the open courts: loaded with the rooms
function closeUp(b) {
  for (const [k, cx] of Y.xs.entries()) { const outer = k ? 'l' : 'r', xo = k ? cx + Y.w : cx - Y.w, st = things[k ? 'satyr' : 'eros']
    for (const [i, z] of [28, 31.9, 35.9, 39.9].entries()) on(b, side(outer, xo), outer === 'l' ? z : -z, F + 2.3, 0.03, () => (i % 2 ? roseBox(b, z) : cage(b, z)))
    b.at(st[0], F + 0.95, st[1], () => (k ? satyr(b) : eros(b)), k ? -0.7 : 0.6) }
  const m = side('r', WX[0]), n = side('l', WX[1]); for (const z of [-40.5, -29.9, -16.5, -4, 9, 18, 27]) mural(b, m, -z, z); for (const z of [-42, -25.4, -14, -2, 13, 31]) mural(b, n, z, z + 3)
  for (const [s, at] of [['r', A.x0], ['l', A.x1]]) for (let i = 0; i < 6; i++) { const z = -40 + i * 16; mural(b, (u, v, h) => side(s, at)(u, v - F, h), s === 'r' ? -z : z, i) }
  for (const [i, z] of piers.entries()) for (const [a, c] of [[A.x0, A.pier[0] - 0.4], [A.pier[1] + 0.4, A.x1]]) b.box((a + c) / 2, 5.2, z, c - a, 0.36, 0.34, i % 2 ? WHITE : IVORY, 'fbd')
  for (let i = 0; i < 5; i++) on(b, side('b', A.z1), -(A.spine + (i - 2) * 3.7), 1.9, 0.12, () => { b.box(0, 0, 0.2, 0.9, 0.12, 0.5, WHITE, 'flrtd'); b.at(0, 0.12, 0.2, () => person(b, 1.9, ['lady', 'toga', 'lady', 'hero', 'lady'][i], WHITE, IVORY)) })
  { const [x, z] = things.barrow; b.at(x, 0, z, () => { b.box(0, 0.32, 0, 1.0, 0.32, 0.6, C.wood, 'fblrd'); slab(b, -0.48, 0.48, -0.28, 0.28, 0.58, SOIL); b.at(0.62, 0.22, 0, () => b.lathe([[0, -0.05], [0.22, -0.05], [0.22, 0.05], [0, 0.05]], 8, 0x7e4e32), 0, 1, pi / 2); for (const e of SIDES) { b.limb([-1.0, 0.5, e * 0.26], [0.6, 0.24, e * 0.2], 0.035, 0.035, C.wood, 4); b.limb([-0.4, 0.34, e * 0.24], [-0.44, 0, e * 0.24], 0.035, 0.035, C.wood, 4) } clump(b, 0, 0.75, 0, 0.36, 0.25, LAUREL, 3) }) }
}
// ------------------------------------------------------------------------------------------------------------ THE ROOMS
const shine = (b, x, y, z, r, c = GILT) => b.at(x, y, z, () => b.lathe([[0, -r], [r, 0], [0, r]], 5, c))
const table = (b, x, y, z, r, h, top = C.wood, leg = 0xf6ecd8) => b.at(x, y, z, () => { b.lathe([[r * 0.96, h - 0.09, 0.6], [r, h - 0.04], [r, h], [0, h]], 10, [dim(top, 0.7), top, top]); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * pi / 2; b.limb([sin(a) * r * 0.7, 0, cos(a) * r * 0.7], [sin(a) * r * 0.62, h - 0.06, cos(a) * r * 0.62], 0.07, 0.05, leg, 4, false) } })
const goods = (b, r, s) => { for (let i = 0; i < 6; i++) { const a = i * tau / 6 + s, x = sin(a) * r * 0.6, z = cos(a) * r * 0.6; if (i % 3 === 0) { b.at(x, 0, z, () => b.lathe([[0.22, 0], [0.26, 0.05], [0, 0.03]], 7, GILT)); for (const [u, w, c] of [[0.07, 0, 0xc8402c], [-0.07, 0.05, 0x8fae3c], [0, -0.09, 0xe0a030]]) b.blob(x + u, 0.12, z + w, 0.08, 0.08, 0.08, c, 5) } else if (i % 3 === 1) b.at(x, 0, z, () => b.lathe([[0.05, 0], [0.12, 0.14], [0.05, 0.28], [0.08, 0.34]], 6, i > 3 ? S.serpentine : GILT)); else b.at(x, 0, z, () => b.lathe([[0.04, 0], [0.02, 0.08], [0.09, 0.14], [0.08, 0.15], [0, 0.1]], 6, [GILT, GILT, GILT, C.wine])) } }
const curtain = (b, m, u0, u1, y0, y1, c, side1 = 1) => { const n = 7; b.both(() => { for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, a = (t, k) => lerp(side1 > 0 ? u0 : u1, side1 > 0 ? u1 : u0, t * k), o = (j) => (j % 2 ? 0.16 : 0.06); const l = [m(a(p, 0.6), y0, o(i)), m(a(q, 0.6), y0, o(i + 1)), m(a(q, 1), y1, o(i + 1)), m(a(p, 1), y1, o(i))]; b.quad(...(side1 > 0 ? l : [l[1], l[0], l[3], l[2]]), i % 2 ? c : dim(c, 0.8)) } }) }
const inWin = (b, s, at, l) => windows(b, s, at, l, { glow: 1.25, hue: 0xf2dca6, frame: GILT })
const medal = (b, x, z, y, r, a, c, n = 16) => { b.at(x, y, z, () => { b.lathe([[r, 0], [r * 0.82, 0]], n, a); b.lathe([[r * 0.82, 0], [0, 0]], n, c) }) }
function roomWalls(b, x0, x1, z0, z1, bands, h = {}, o = {}) { const y0 = bands[0][0], y1 = bands.at(-1)[1]; for (const [s, at, a, c] of [['f', z0, x0, x1], ['b', z1, x0, x1], ['r', x0, z0, z1], ['l', x1, z0, z1]]) wall(b, s, at, a, c, y0, y1, bands, { holes: h[s] || [], du: 3, ...o }) }
const frameIn = (b, s, at, a, c, h, o = {}, y = F) => doorway(b, s, at, a, c, h, 0.02, { faces: 'f', ...o }, y)
// ---- the throne hall: 30 by 38 of our paces, coloured marble in two tiers, giants in the niches
function throne(b) {
  const x0 = ax - H.x, x1 = ax + H.x, z0 = H.z0, z1 = H.z1, top = F + H.high, o1 = F + H.order, e1 = o1 + 1.0, e2 = F + 11.2, nW = 2.5, nH = 4.7
  const nich = (s) => H.niches.map((z) => [z - nW / 2, z + nW / 2, F + 0.35, F + 0.35 + nH]), fd = [frontDoors[0]].map(([a, c, h]) => [a, c, F, F + h]), ways = northDoors.slice(0, 2).map(([a, c, h]) => [a, c, F, F + h]), ap = 3.9, asp = F + 4.6
  const low = [[F, F + 0.5, S.shade, 0.06], [F + 0.5, F + 1.5, 'cipollino'], [F + 1.5, F + 1.66, GILT, 0.05], [F + 1.66, e1, 'giallo']], up = [[e1, e1 + 0.4, WHITE], [e1 + 0.4, e2, 'africano'], [e2, top, STUCCO]]
  for (const [s, x] of [['r', x0], ['l', x1]]) wall(b, s, x, z0, z1, F, top, [...low, ...up], { holes: nich(s), du: 3.2 })
  wall(b, 'f', z0, x0, x1, F, top, [...low, ...up], { holes: fd, du: 3.2 }); const aH = [[ax - ap, ax + ap, F, asp + ap]]
  wall(b, 'b', z1, x0, x1, F, top, [[F, F + 0.5, S.shade, 0.06], [F + 0.5, e1, 'giallo'], ...up], { holes: [...ways, ...aH], du: 3.2 })
  const am = faceTo(ax, z1, pi); K.overArch(b, am, ap, asp, ap, asp + ap, 0x8f4f4a, { n: 18 }); K.wedges(b, am, ap, 0.55, asp, WHITE, { n: 17, h: 0.1, other: GILT })
  // the apse: a half round wall with a shell over it
  const n = 12, E = (i, y, r = 1) => { const t = pi - (pi * i) / n; return [ax + cos(t) * ap * r, y, z1 + sin(t) * H.deep * r] }
  for (let i = 0; i < n; i++) { for (const [v0, v1, c] of [[F, F + 1.6, S.porphyry], [F + 1.6, F + 1.8, GILT], [F + 1.8, asp - 0.25, mix(S.pavonazzetto, 0xd6a59a, 0.4)], [asp - 0.25, asp, GILT]]) b.quad(E(i + 1, v0), E(i, v0), E(i, v1), E(i + 1, v1), b.jit(c, 0.03)); const S3 = (j, k) => { const f = (k * pi) / 8, p = E(j, 0, cos(f)); return [p[0], asp + sin(f) * ap, z1 + (p[2] - z1)] }; for (let k = 0; k < 4; k++) b.quad(S3(i + 1, k), S3(i, k), S3(i, k + 1), S3(i + 1, k + 1), i % 2 ? GILT : [1.15, 1.02, 0.74], 0.9, 0.9, 1, 1); b.tri(E(i, F + 0.012), E(i + 1, F + 0.012), [ax, F + 0.012, z1], S.porphyry) }
  // two tiers of columns, the lower ones free of the wall, with a beam that steps forward over each
  const zs = H.colZ, prof = (y, h) => [[0, y], [0.1, y], [0.1, y + h * 0.55], [0.3, y + h * 0.7], [0.36, y + h], [0, y + h]], pc = [S.shade, WHITE, IVORY, WHITE, WHITE]
  for (const s of ['r', 'l']) { const m = side(s, s === 'r' ? x0 : x1), k = s === 'r' ? -1 : 1; K.run(b, m, ...sp(s, z0, z1), prof(o1, 1.0), pc, { step: 9 }); K.run(b, m, ...sp(s, z0, z1), prof(e2 - 0.5, 0.7), pc, { step: 9 }); K.vine(b, m, ...sp(s, z0, z1), o1 + 0.12, 0.42, { color: GILT, flower: 0xc05a50, h: 0.13, bend: 1.3 })
    for (const z of zs) { const u = k * z; bar(b, m, u - 0.52, o1 + 0.5, u + 0.52, o1 + 0.5, 1.0, 1.16, WHITE); K.on(b, m, u, e1, 0.55, () => { b.box(0, 0, 0, 0.7, 0.5, 0.7, S.porphyry, 'flrt'); b.at(0, 0.5, 0, () => post(b, 3.7, 0.24, GREEN, GILT)) }); pane(b, m, u - 0.45, u + 0.45, e2 - 0.55, e2 + 0.22, 0.86, WHITE); b.quad(m(u - 0.45, e2 - 0.55, 0), m(u + 0.45, e2 - 0.55, 0), m(u + 0.45, e2 - 0.55, 0.86), m(u - 0.45, e2 - 0.55, 0.86), S.shade); for (const e of SIDES) { const q = [m(u + e * 0.45, e2 - 0.55, 0.86), m(u + e * 0.45, e2 - 0.55, 0), m(u + e * 0.45, e2 + 0.22, 0), m(u + e * 0.45, e2 + 0.22, 0.86)]; b.quad(...(e > 0 ? q : q.reverse()), IVORY) } b.quad(m(u - 0.45, e2 + 0.22, 0.86), m(u + 0.45, e2 + 0.22, 0.86), m(u + 0.45, e2 + 0.22, 0), m(u - 0.45, e2 + 0.22, 0), WHITE) }
    for (const z of H.niches) { const u = k * z; K.on(b, m, u, F, 0, () => { K.niche(b, faceTo(0, 0), 0, 0.35, nW, nH, 1.25, { back: 0x8a3a3a, side: YELLOW, frame: WHITE, t: 0.26, gable: false }) }); K.framed(b, m, u - 1.15, u + 1.15, e1 + 0.9, e1 + 3.5, GILT, S.serpentine, { t: 0.18, h: 0.05 }); shine(b, ...m(u, e1 + 2.2, 0.1), 0.3) }
    inWin(b, s, s === 'r' ? x0 : x1, H.niches.map((z) => [z - 1.3, z + 1.3, e2 + 1.2, top - 1.3])) }
  for (const [x, z] of throneCols) b.at(x, F, z, () => K.column(b, { ...K.orderOf(H.order, H.thick / 2), slim: true, shaft: b.jit(mix(S.pavonazzetto, 0xb98aa0, 0.35), 0.04), acanthus: GILT }), x < ax ? pi / 2 : -pi / 2)
  // the giants, twice as tall as anybody: Hercules and Bacchus are the two that were found
  const G = [['hercules', 'jupiter'], ['bacchus', 'minerva'], ['mars', 'apollo']]
  for (const [i, z] of H.niches.entries()) for (const [j, e] of [[0, -1], [1, 1]]) { const x = ax + e * (H.x + 0.42); plinth(b, x, F + 0.35, z, 1.15, 0.6, S.porphyry); b.at(x, F + 0.95, z, () => b.at(0, 0, 0, () => GODS[G[i][j]](b), 0, 3.35), e < 0 ? pi / 2 : -pi / 2) }
  frameIn(b, 'f', z0, fd[0][0], fd[0][1], 5.6, { stone: YELLOW, trim: GILT, t: 0.5, lintel: 0.9 }); for (const [a, c] of ways) frameIn(b, 'b', z1, a, c, 4.2)
  for (const e of SIDES) { inWin(b, 'f', z0, [[ax + e * 4.4 - 3.2, ax + e * 4.4 - 0.9, 14, 17.8], [ax + e * 4.4 + 0.9, ax + e * 4.4 + 3.2, 14, 17.8]]); K.framed(b, side('b', z1), -ax - e * 6.9 - 1.3, -ax - e * 6.9 + 1.3, e1 + 0.7, e1 + 3.7, GILT, S.serpentine, { t: 0.2, h: 0.05 }) } inWin(b, 'b', z1, [-6.6, -2.2, 2.2, 6.6].map((x) => [ax + x - 1.2, ax + x + 1.2, 13, 17.2]))
  for (const [s, z, l] of [['f', z0, [[x0, ax - 2.7], [ax + 2.7, x1]]], ['b', z1, [[x0, ax - ap - 0.6], [ax + ap + 0.6, x1]]]]) { for (const [a, c] of l) K.run(b, side(s, z), ...sp(s, a, c), prof(o1, 1.0), pc, { step: 9, ends: 'lr' }); K.run(b, side(s, z), ...sp(s, x0, x1), prof(e2 - 0.5, 0.7), pc, { step: 9 }) }
  // the ceiling of gilt squares, and garlands under it
  K.coffers(b, under(0, top, 0), x0, x1, z0, z1, { nu: 8, nv: 10, deep: 0.6, rim: 0.3, stone: [1.16, 1.0, 0.7], back: 0x2f6f86, boss: GILT }); for (const s of ['r', 'l', 'f', 'b']) { const [at, a, c] = { r: [x0, z0, z1], l: [x1, z0, z1], f: [z0, x0, x1], b: [z1, x0, x1] }[s]; K.run(b, side(s, at), ...sp(s, a, c), prof(top - 0.8, 0.8), [GILT, IVORY, GILT, IVORY, IVORY], { step: 9 }) }
  // the floor: great squares and discs of purple, green and yellow stone
  deck(b, x0, x1, z0, z1, F, (i, j) => ((i + j) % 2 ? mix(S.giallo, IVORY, 0.35) : mix(S.pavonazzetto, 0xd6a59a, 0.25)), 8, 10); for (const [i, z] of [-39.3, -34.5, -29.7, -24.9].entries()) for (const x of [-4.77, 0, 4.77]) { medal(b, ax + x, z, F + 0.012, x ? 1.0 : 1.75, x ? WHITE : GILT, (i + (x ? 1 : 0)) % 2 ? S.serpentine : S.porphyry, x ? 10 : 18); if (!x) medal(b, ax, z, F + 0.02, 0.7, WHITE, YELLOW, 8) }
  // three steps, the empty chair, the emperor's cloak over its arm
  for (let i = 0; i < 3; i++) { const w = H.dais[0] - i * 0.45, z = H.dais[1] + i * 0.45, y = F + i * step, c = [S.porphyry, WHITE, S.porphyry][i]; b.box(ax, y, (z + z1) / 2, 2 * w, step, z1 - z, c, 'blrt') } chair(b)
  for (const e of SIDES) { curtain(b, am, e > 0 ? 1.9 : -3.8, e > 0 ? 3.8 : -1.9, F + 0.5, asp - 0.4, S.porphyry, -e) } for (const k of ['standA', 'standB']) standLamp(b, k, F)
  { const [x, z] = things.flies, y = F; table(b, x, y, z, 0.42, 0.75, 0x9a5a34); b.at(x, y + 0.75, z, () => { b.box(-0.1, 0, 0, 0.36, 0.03, 0.26, C.wood, 'fblrt'); b.box(-0.1, 0.03, 0, 0.3, 0.01, 0.2, 0x3a2a22, 'fblrt'); b.limb([0.12, 0.03, 0.16], [0.24, 0.05, -0.14], 0.016, 0.008, GILT, 4); for (const [u, w] of [[0.24, 0.08], [0.3, -0.02], [0.2, 0.2], [-0.02, 0.24], [0.1, -0.24]]) { b.blob(u, 0.02, w, 0.03, 0.018, 0.02, 0x1d1a1c, 4) } }, 0.4) } // a stylus and five flies
  for (const z of [-39.7, -33.25, -26.75, -20.4]) for (const e of SIDES) K.torch(b, ax + e * H.x, F + 3.3, z, -e * pi / 2, { power: 8, halo: 0.8 }); for (const z of [-36, -26]) { b.at(ax, top, z, () => hanging(b, 6.5)); lamp(b, ax, top - 6.6, z, 9, 1) }
}
function chair(b) { // a gilt chair of state with lion's feet under the shell, purple cushion
  b.at(ax, F + 3 * step, -18.3, () => { const g = GILT; b.box(0, 0, 0.1, 1.9, 0.22, 1.5, WHITE, 'fblrt'); for (const e of SIDES) { b.limb([e * 0.62, 0.22, -0.5], [e * 0.62, 1.0, -0.5], 0.09, 0.08, g, 5, false); b.blob(e * 0.62, 0.28, -0.56, 0.12, 0.08, 0.15, g, 5); b.box(e * 0.62, 0.5, 0.05, 0.16, 0.8, 1.0, g, 'fblrt'); b.blob(e * 0.62, 1.36, -0.45, 0.13, 0.13, 0.13, YELLOW, 6) } b.box(0, 0.72, 0, 1.12, 0.2, 1.05, S.porphyry, 'fblrt'); b.box(0, 0.5, 0.55, 1.4, 2.3, 0.14, g, 'fblrt'); b.box(0, 1.0, 0.47, 1.0, 1.4, 0.04, S.porphyry, 'b'); b.at(0, 2.8, 0.55, () => b.lathe([[0.5, -0.05], [0.42, 0.05], [0, 0.1]], 12, g), 0, 1, pi / 2); shine(b, 0, 2.95, 0.5, 0.2, YELLOW); b.quad([-0.75, 1.34, -0.4], [-0.5, 1.34, -0.4], [-0.5, 1.34, 0.35], [-0.75, 1.34, 0.35], WINE); b.both(() => b.quad([-0.73, 0.5, -0.36], [-0.73, 0.4, 0.34], [-0.73, 1.34, 0.34], [-0.73, 1.34, -0.36], WINE, 0.7, 0.7, 1, 1)) }, 0)
}
// ---- the hall of judgement: two storeys of columns down a long room, a raised seat behind a gilt screen
function basilica(b) {
  const { x0, x1, z0, z1 } = B, top = F + B.high, o1 = F + B.order, g1 = o1 + 0.95, r = B.apse, cx = B.c, bands = [[F, F + 0.4, S.shade, 0.05], [F + 0.4, F + 1.7, 'africano'], [F + 1.7, F + 1.86, WHITE, 0.05], [F + 1.86, o1, 0xe9c79a], [o1, g1, WHITE], [g1, top, 0xb8cbb4]], sp0 = F + 4.4, wy = northDoors[2]
  const h = { f: [[cx - B.door, cx + B.door, F, F + 4.4]], b: [[wy[0], wy[1], F, F + 3.6], [cx - r, cx + r, F, sp0 + r]] }; roomWalls(b, x0, x1, z0, z1, bands, h, { du: 3.4 })
  frameIn(b, 'f', z0, cx - B.door, cx + B.door, 4.4); frameIn(b, 'b', z1, wy[0], wy[1], 3.6)
  const am = faceTo(cx, z1, pi); K.overArch(b, am, r, sp0, r, sp0 + r, 0xb8cbb4, { n: 14 }); K.wedges(b, am, r, 0.45, sp0, WHITE, { n: 13, h: 0.09, other: YELLOW }); const n = 10, E = (i, y, k = 1) => { const t = pi - (pi * i) / n; return [cx + cos(t) * r * k, y, z1 + sin(t) * r * k] }
  for (let i = 0; i < n; i++) { for (const [v0, v1, c] of [[F, F + 1.7, S.porphyry], [F + 1.7, sp0, mix(S.cipollino, IVORY, 0.3)]]) b.quad(E(i + 1, v0), E(i, v0), E(i, v1), E(i + 1, v1), b.jit(c, 0.04)); const D3 = (j, k) => { const f = (k * pi) / 6, p = E(j, 0, cos(f)); return [p[0], sp0 + sin(f) * r, p[2]] }; for (let k = 0; k < 3; k++) b.quad(D3(i + 1, k), D3(i, k), D3(i, k + 1), D3(i + 1, k + 1), k === 1 && i % 2 ? GILT : 0x4f7f86); b.tri(E(i, F + 2 * step), E(i + 1, F + 2 * step), [cx, F + 2 * step, z1], IVORY) }
  for (let i = 0; i < 2; i++) b.box(cx, F + i * step, z1 - 0.35 + i * 0.35 - 0.2, 2 * r - 0.3, step, 0.8 - i * 0.3, WHITE, 'blrt')
  // galleries over the aisles
  for (const e of SIDES) { const xi = cx + e * B.row, xw = e > 0 ? x1 : x0, s = e > 0 ? 'l' : 'r', k = s === 'l' ? 1 : -1, m = side(s, xi - e * 0.3); K.beam(b, m, ...sp(s, z0, z1), o1, 0.95, { step: 9, plain: true, frieze: 0xc87a6a }); pane(b, side(s === 'l' ? 'r' : 'l', xi + e * 0.3), ...sp(s === 'l' ? 'r' : 'l', z0, z1), o1, g1, 0, IVORY); down(b, xi - 0.3, xi + 0.3, z0, z1, o1, S.shade); down(b, min(xi, xw), max(xi, xw), z0, z1, g1 - 0.25, 0x9db5a0); slab(b, min(xi - 0.3, xw), max(xi + 0.3, xw), z0, z1, g1 + 0.01, IVORY)
    parapet(b, s, xi - e * 0.28, z0, z1, g1 + 0.02, 0.8, 0.14); for (const z of B.colZ) { b.at(xi, F, z, () => K.column(b, { ...K.orderOf(B.order, B.thick / 2), slim: true, shaft: b.jit(0xc8705c, 0.05), acanthus: GILT })); b.at(xi, g1, z, () => post(b, top - 1.1 - g1, 0.22, GREEN, GILT)) } K.run(b, m, ...sp(s, z0, z1), [[0, top - 1.1], [0.1, top - 0.6], [0.3, top - 0.3], [0.3, top]], [WHITE, 0xc87a6a, WHITE], { step: 9 }); down(b, min(xi - e * 0.3, xw), max(xi - e * 0.3, xw), z0, z1, top - 1.1, S.shade)
    if (e < 0) inWin(b, 'r', x0, B.colZ.slice(0, 5).map((z) => [z + 0.7, z + 2.3, 9.4, 12.4])); else for (const z of B.colZ.slice(0, 5)) K.framed(b, side('l', x1), z + 0.6, z + 2.4, 9.2, 12.4, GILT, 0xc87a6a, { t: 0.16 }) }
  K.coffers(b, under(0, top, 0), cx - B.row + 0.3, cx + B.row - 0.3, z0, z1, { nu: 4, nv: 11, deep: 0.35, rim: 0.2, stone: IVORY, back: 0xa63a34, boss: GILT }); deck(b, x0, x1, z0, z1, F, (i, j) => (i > 1 && i < 6 ? ((i + j) % 2 ? S.porphyry : YELLOW) : (i + j) % 2 ? IVORY : S.bardiglio), 8, 13)
  // the judge's chair, the screen, benches for those who wait, a water clock
  { const [x, z] = things.judge; b.at(x, F + 2 * step, z, () => { b.box(0, 0.5, 0, 0.9, 0.12, 0.6, IVORY, 'fblrtd'); for (const e of SIDES) for (const q of SIDES) b.limb([e * 0.36, 0, q * 0.26], [-e * 0.36, 0.5, q * 0.26], 0.05, 0.05, IVORY, 4); b.box(0, 0.62, 0, 0.8, 0.12, 0.54, S.porphyry, 'fblrt') }) } const gr = (a, c) => { b.box((a + c) / 2, F + step, z1 + 0.02, c - a, 0.1, 0.1, GILT, 'fblrtd'); b.box((a + c) / 2, F + 1.25, z1 + 0.02, c - a, 0.1, 0.1, GILT, 'fblrtd'); const k = round((c - a) / 0.32); b.both(() => { for (let i = 0; i < k; i++) { const p = lerp(a, c, i / k), q = lerp(a, c, (i + 1) / k); for (const [u, w] of [[p, q], [q, p]]) b.quad([u - 0.025, F + 0.25, z1 + 0.02], [u + 0.025, F + 0.25, z1 + 0.02], [w + 0.025, F + 1.25, z1 + 0.02], [w - 0.025, F + 1.25, z1 + 0.02], GILT) } }) }; gr(cx - r + 0.1, cx - 1.5); gr(cx + 1.5, cx + r - 0.1)
  for (const k of ['benchA', 'benchB', 'benchC']) { bench(b, things[k], F) } { const [x, z] = things.clock; b.at(x, F, z, () => { b.box(0, 0, 0, 0.7, 0.4, 0.7, WHITE); b.at(0, 0.4, 0, () => { b.lathe([[0.26, 0], [0.32, 0.5], [0.26, 0.55], [0.26, 0.5]], 8, [S.bronze, GILT, WATER]); b.limb([0, 0.55, 0], [0, 1.05, 0], 0.02, 0.02, GILT, 4); b.box(0.06, 0.98, 0, 0.16, 0.03, 0.03, GILT) }) }) } // a water clock: when it is empty, stop talking
  for (const z of [-37.9, -31.9, -25.9]) for (const x of [x0, x1]) K.torch(b, x, F + 3, z, x < cx ? pi / 2 : -pi / 2, { power: 7 }); for (const z of [-36.5, -28]) { b.at(cx, top, z, () => hanging(b, 5)); lamp(b, cx, top - 5.1, z, 7, 0.9) }
}
// ---- the shrine by the street door, and the store room behind it
function shrine(b) {
  const { x0, x1, z0, z1 } = R, top = F + R.high, cx = -8.6, h = { f: [[cx - R.door, cx + R.door, F, F + 4.4]], l: [[R.side - 1.4, R.side + 1.4, F, F + 3.8]] }
  roomWalls(b, x0, x1, z0, z1, [[F, F + 0.4, S.shade, 0.05], [F + 0.4, F + 1.5, 'giallo'], [F + 1.5, F + 1.62, GILT, 0.05], [F + 1.62, F + 7, 0xb5483c], [F + 7, F + 7.3, GILT, 0.12], [F + 7.3, top, 0x5b98a0]], h, { du: 3 }); frameIn(b, 'f', z0, cx - R.door, cx + R.door, 4.4); frameIn(b, 'l', x1, R.side - 1.4, R.side + 1.4, 3.8)
  deck(b, x0, x1, z0, z1, F, (i, j) => ((i + j) % 2 ? IVORY : S.serpentine), 7, 9); K.coffers(b, under(0, top, 0), x0, x1, z0, z1, { nu: 5, nv: 7, deep: 0.35, rim: 0.22, stone: WHITE, back: 0x2f6f86, boss: GILT })
  // stars on the blue, an altar high up between two flights, the family's dancing Lares and two good snakes
  for (const [s, at, a, c] of [['r', x0, z0, z1], ['l', x1, z0, z1], ['b', z1, x0, x1], ['f', z0, x0, x1]]) for (let i = 0; i < 9; i++) { const m = side(s, at), [p, q] = sp(s, a, c), u = lerp(p, q, (i + 0.5) / 9), v = F + 7.9 + 1.7 * fleck(i, at); b.tri(m(u - 0.14, v - 0.08, 0.03), m(u + 0.14, v - 0.08, 0.03), m(u, v + 0.16, 0.03), GILT); b.tri(m(u - 0.14, v + 0.08, 0.035), m(u, v - 0.16, 0.035), m(u + 0.14, v + 0.08, 0.035), GILT) }
  const zp = -29.6, hp = 1.62, n = 7; b.box(cx, F, (zp + z1) / 2, 3.2, hp, z1 - zp, WHITE, 'blrt'); for (const e of SIDES) for (let i = 0; i < n; i++) { const x = cx + e * (1.6 + (n - i - 0.5) * 0.28); b.box(x, F, -28.4, 0.28, (hp * (i + 1)) / (n + 1), 1.9, i % 2 ? IVORY : WHITE, 'b' + (e > 0 ? 'r' : 'l') + 't') } trim(b, 'b', zp, cx - 1.6, cx + 1.6, F + hp, 0.2, 0.1, GILT); K.swags(b, side('b', zp), -cx - 1.5, -cx + 1.5, F + 0.35, 0.95, { wide: 1.5, h: 0.04 })
  const m = side('b', z1); b.box(cx, F + hp, -28.6, 1.1, 0.95, 0.8, S.porphyry, 'fblrt'); b.lit(1.6, () => b.at(cx, F + hp + 0.95, -28.6, () => b.lathe([[0.26, 0], [0.3, 0.2], [0, 0.85]], 6, [C.ember, C.flame]))); lamp(b, cx, F + hp + 1.5, -28.7, 10, 1.2)
  K.on(b, m, -cx, F + 2.9, 0, () => { K.niche(b, faceTo(0, 0), 0, 0.02, 3.2, 3.0, 0.02, { back: IVORY, frame: YELLOW, t: 0.24, gable: true }); const f = faceTo(0, 0, 0, 0); for (const e of SIDES) { b.at(e * 0.95, 0.25, 0.3, () => { b.at(0, 0, 0, () => person(b, 1.75, 'hero', 0xb5714a, 0x3f7fa0, { fine: 0.6 })); b.limb([0.3, 0.95, 0.24], [0.42, 1.55, 0.2], 0.05, 0.07, GILT, 5) }, 0, [e, 1, 1]); b.box(e * 0.95, 0.05, 0.3, 0.7, 0.2, 0.6, WHITE, 'flrtd') } b.at(0, 0.25, 0.28, () => person(b, 1.9, 'priest', 0xb5714a, WHITE, { fine: 1 })); b.box(0, 0.05, 0.3, 0.7, 0.2, 0.6, WHITE, 'flrtd') })
  for (const e of SIDES) { const pts = range(17).map((i) => [-cx + e * (2.3 + 0.3 * sin(i * 0.8)), F + 2.1 + i * 0.21]); for (let i = 0; i < 16; i++) b.limb(m(pts[i][0], pts[i][1], 0.08), m(pts[i + 1][0], pts[i + 1][1], 0.08), 0.1, 0.1, i % 4 < 2 ? 0x5f8a44 : YELLOW, 4, false); b.tri(m(pts[16][0] - 0.1, pts[16][1] + 0.12, 0.12), m(pts[16][0] + 0.1, pts[16][1] + 0.12, 0.12), m(pts[16][0], pts[16][1] + 0.34, 0.12), RED) }
  for (const k of ['shrineA', 'shrineB']) standLamp(b, k, F); for (const z of [-39, -33]) K.torch(b, x0, F + 3, z, pi / 2, { power: 7 }); for (const e of SIDES) K.framed(b, side('l', x1), -39.6 - e * 0, -37.6, F + 2.2, F + 5.4, GILT, 0x4f7f86, { t: 0.18 })
  // the store room: rows of jars, a board that names the best fish sauce
  const c = Q, ct = F + c.high; roomWalls(b, c.x0, c.x1, c.z0, c.z1, [[F, F + 1, 0xb98f6a], [F + 1, ct + 0.27, 0xe7cfa8]], { l: [[c.door - 1.25, c.door + 1.25, F, F + 3.2]] }, { du: 2.8 }); deck(b, c.x0, c.x1, c.z0, c.z1, F, 0xc99f74, 5, 4); K.joists(b, under(0, ct, 0), c.x0, c.x1, c.z0, c.z1, { n: 8, deep: 0.25 }); frameIn(b, 'l', c.x1, c.door - 1.25, c.door + 1.25, 3.2, { stone: C.wood, trim: C.wood })
  for (const k of ['jarsA', 'jarsB', 'jarsC']) { const [x, z, w, d] = things[k], long = w > d, nn = floor((long ? w : d) / 0.62), rows = 2; for (let i = 0; i < nn; i++) for (let j = 0; j < rows; j++) { const p = (i + 0.5 + (j % 2) * 0.3) * 0.62 - (long ? w : d) / 2, q = (j - 0.5) * 0.46; if (p > (long ? w : d) / 2 - 0.2) continue; b.at(x + (long ? p : q), F, z + (long ? q : p), () => { b.lathe([[0.05, 0], [0.22, 0.35], [0.25, 0.72], [0.08, 0.98], [0.11, 1.2], [0, 1.18]], 6, [0xc9764a, 0xd58a58, 0xc9764a, 0xd58a58, (i + j) % 3 ? 0x3a2a22 : S.travertine]) }, i) } }
  K.framed(b, side('f', c.z0), -11.3, -4.9, F + 2.35, F + 3.35, C.wood, IVORY, { t: 0.1 }); K.flatLetters(b, side('f', c.z0), 'LIQVAMEN EXCELLENS', -8.1, F + 2.62, 0.46, 5.7, { color: 0xa63a34, h: 0.08 })
  b.at(-5.2, F, -22.9, () => { }); K.torch(b, c.x0, F + 2.7, -21.3, pi / 2, { power: 8 }); K.torch(b, -8.1, F + 2.4, c.z1, pi, { power: 6 })
}
// ---- the dining hall: granite columns, windows on fountains both sides, the high table in the apse
function dining(b) {
  const x0 = ax - DN.x, x1 = ax + DN.x, z0 = DN.z0, z1 = DN.z1, top = F + DN.high, o1 = F + DN.order, e1 = o1 + 1.0, e2 = F + 14.4, dh = southDoors.slice(0, 3).map(([a, c, h]) => [a, c, F, F + h]), wy = terraceDoors.slice(0, 2).map(([a, c, h]) => [a, c, F, F + h]), ap = DN.apse, asp = F + 4.6
  const bands = [[F, F + 0.4, S.shade, 0.05], [F + 0.4, F + 0.85, 'pavonazzetto'], [F + 0.85, o1, 'giallo'], [o1, e1, WHITE], [e1, e2, 'pavonazzetto'], [e2, top, STUCCO]]
  for (const [s, x] of [['r', x0], ['l', x1]]) wall(b, s, x, z0, z1, F, top, bands, { holes: sideOpenings, du: 3.2 }); wall(b, 'f', z0, x0, x1, F, top, bands, { holes: dh, du: 3.2 }); wall(b, 'b', z1, x0, x1, F, top, bands, { holes: [...wy, [ax - ap, ax + ap, F, asp + ap]], du: 3.2 })
  for (const [i, [a, c, , y]] of dh.entries()) frameIn(b, 'f', z0, a, c, y - F, { stone: i ? WHITE : YELLOW }); for (const [a, c] of wy) frameIn(b, 'b', z1, a, c, 4.2); for (const [a, c, h] of terraceDoors.slice(0, 2)) doorway(b, 'f', W.z0, a, c, h, W.z0 - z1, { faces: 'f' })
  const am = faceTo(ax, z1, pi); K.overArch(b, am, ap, asp, ap, asp + ap, S.pavonazzetto, { n: 18 }); K.wedges(b, am, ap, 0.55, asp, WHITE, { n: 17, h: 0.1, other: S.porphyry }); const n = 12, E = (i, y, k = 1) => { const t = pi - (pi * i) / n; return [ax + cos(t) * ap * k, y, z1 + sin(t) * DN.deep * k] }
  for (let i = 0; i < n; i++) { for (const [v0, v1, c] of [[F, F + 1.5, S.serpentine], [F + 1.5, F + 1.7, GILT], [F + 1.7, asp - 0.2, 0xd98f5c], [asp - 0.2, asp, GILT]]) b.quad(E(i + 1, v0), E(i, v0), E(i, v1), E(i + 1, v1), b.jit(c, 0.03)); const D3 = (j, k) => { const f = (k * pi) / 8, p = E(j, 0, cos(f)); return [p[0], asp + sin(f) * ap, p[2]] }; for (let k = 0; k < 4; k++) b.quad(D3(i + 1, k), D3(i, k), D3(i, k + 1), D3(i + 1, k + 1), (i + k) % 2 ? 0x2f6f86 : 0x3f86a0); if (i % 2) shine(b, ...D3(i, 1.6).map((q, k) => (k === 2 ? q - 0.12 : q)), 0.13); b.tri(E(i, F + step), E(i + 1, F + step), [ax, F + step, z1], IVORY) }
  const prof = (y, h) => [[0, y], [0.1, y], [0.1, y + h * 0.55], [0.3, y + h * 0.7], [0.36, y + h], [0, y + h]], pc = [S.shade, WHITE, IVORY, WHITE, WHITE]
  for (const s of ['r', 'l']) { const at = s === 'r' ? x0 : x1, m = side(s, at), k = s === 'r' ? -1 : 1; K.run(b, m, ...sp(s, z0, z1), prof(o1, 1.0), pc, { step: 9 }); K.vine(b, m, ...sp(s, z0, z1), o1 + 0.12, 0.42, { color: GILT, flower: 0xc05a50, h: 0.13, bend: 1.3 }); K.run(b, m, ...sp(s, z0, z1), prof(e2 - 0.4, 0.6), pc, { step: 9 })
    for (const z of DN.colZ) { const u = k * z; bar(b, m, u - 0.6, o1 + 0.5, u + 0.6, o1 + 0.5, 1.0, 1.62, WHITE); K.on(b, m, u, e1, 0, () => K.pilaster(b, { w: 0.8, h: e2 - 0.4 - e1, out: 0.2, shaft: WHITE })) } inWin(b, s, at, DN.colZ.slice(0, 5).map((z) => [z + 0.75, z + 2.35, e1 + 0.9, e2 - 0.9])) }
  for (const [x, z] of diningCols) b.at(x, F, z, () => K.column(b, { ...K.orderOf(DN.order, DN.thick / 2), slim: true, fluted: false, shaft: b.jit(0xb9aaa6, 0.05), acanthus: GILT }), x < ax ? pi / 2 : -pi / 2)
  for (const [s, z, l] of [['f', z0, [[x0, x1]]], ['b', z1, [[x0, x1]]]]) { for (const [a, c] of l) if (s === 'f') K.run(b, side(s, z), ...sp(s, a, c), prof(o1, 1.0), pc, { step: 9 }); K.run(b, side(s, z), ...sp(s, x0, x1), prof(e2 - 0.4, 0.6), pc, { step: 9 }) } inWin(b, 'f', z0, [-6.2, -2.1, 2.1, 6.2].map((x) => [ax + x - 1.2, ax + x + 1.2, 10.6, 14.8])); inWin(b, 'b', z1, [-7.4, 7.4].map((x) => [ax + x - 0.9, ax + x + 0.9, 9.2, 12]))
  K.coffers(b, under(0, top, 0), x0, x1, z0, z1, { nu: 8, nv: 8, deep: 0.5, rim: 0.28, stone: [1.16, 1.0, 0.7], back: 0xa63a34, boss: GILT }); for (const [s, at, a, c] of [['r', x0, z0, z1], ['l', x1, z0, z1], ['f', z0, x0, x1], ['b', z1, x0, x1]]) K.run(b, side(s, at), ...sp(s, a, c), prof(top - 0.8, 0.8), [GILT, IVORY, GILT, IVORY, IVORY], { step: 9 })
  deck(b, x0, x1, z0, z1, F, (i, j) => [S.porphyry, IVORY, S.serpentine, IVORY][(i + 2 * (j % 2)) % 4], 12, 12); for (const z of [27.4, 33.7]) { medal(b, ax, z, F + 0.012, 2.0, GILT, IVORY, 16); medal(b, ax, z, F + 0.02, 1.2, S.serpentine, S.porphyry, 12) }
  for (const [s, x] of [['l', DX[0]], ['r', DX[1]]]) for (const [a, c, v0, v1] of sideOpenings) opening(b, s, x, a, c, v0, v1, 1.3, 'b')
  // three couches round each table; citron wood on ivory legs, as the poet saw them
  for (const [i, k] of ['setA', 'setB', 'setC', 'setD'].entries()) { const [x, z] = things[k]; b.at(x, F, z, () => { const cov = [0x7c3a8c, 0xc84a3a, 0x2f7f86, 0xd08a2a][i]; for (const [u, w, L2, t] of [[-1.55, 0, 2.9, pi / 2], [1.55, 0, 2.9, -pi / 2], [0, 1.05, 2.0, pi]]) b.at(u, 0, w, () => couch(b, L2, cov), t); table(b, 0, 0, -0.35, 0.72, 0.62, 0xb5652e); b.at(0, 0.62, -0.35, () => goods(b, 0.95, i)) }, 0) }
  // the high table: one great curved couch on a step
  b.box(ax, F, 42.05, 9.8, step, 2.9, S.porphyry, 'blrt'); b.at(ax, F + step, 43.6, () => { const m2 = 9, R1 = 3.5, R2 = 2.3, P3 = (i, r, y, kz = 0.62) => { const t = (pi * i) / m2; return [cos(t) * r, y, sin(t) * r * kz - 0.3] }; for (let i = 0; i < m2; i++) { const c = i % 2 ? S.porphyry : 0x8a3f8a; b.quad(P3(i + 1, R2, 0.72), P3(i, R2, 0.72), P3(i, R1, 0.8), P3(i + 1, R1, 0.8), c); b.quad(P3(i, R2, 0), P3(i + 1, R2, 0), P3(i + 1, R2, 0.72), P3(i, R2, 0.72), GILT, 0.7, 0.7, 1, 1); const q = P3(i + 0.5, 2.55, 0.86); b.blob(q[0], q[1], q[2], 0.32, 0.13, 0.2, i % 2 ? GILT : WHITE, 6) } for (const [i, f] of [[0, 0], [m2, 1]]) { const q = [P3(i, R2, 0), P3(i, R1, 0), P3(i, R1, 0.8), P3(i, R2, 0.72)]; b.quad(...(f ? q : q.reverse()), GILT) } table(b, 0, 0, -0.35, 1.3, 0.66, 0xb5652e); b.at(0, 0.66, -0.35, () => { goods(b, 1.7, 1); b.at(0, 0, 0, () => b.lathe([[0.2, 0], [0.08, 0.1], [0.4, 0.4], [0.44, 0.46], [0, 0.42]], 9, GILT)); for (const [u, w, c] of [[-0.12, 0, 0x6d3a5c], [0.12, 0.06, 0xc8402c], [0, -0.14, 0xe0a030], [0.02, 0.02, 0x8fae3c]]) b.blob(u, 0.52 + (c === 0x8fae3c ? 0.12 : 0), w, 0.13, 0.12, 0.13, c, 5) }) })
  for (const z of [27.55, 39.95]) for (const e of SIDES) K.torch(b, ax + e * DN.x, F + 5.9, z, -e * pi / 2, { power: 6 }); for (const e of SIDES) K.torch(b, ax + e * 3.4, F + 3.8, z0, 0, { power: 5 }); for (const z of [29, 37.5]) { b.at(ax, top, z, () => hanging(b, 7)); lamp(b, ax, top - 7.1, z, 8, 1) } lamp(b, ax, F + 3.6, 44.4, 7, 0); b.at(ax, asp + 3.6, 44.6, () => hanging(b, 3.4))
}
const couch = (b, L2, c) => { b.box(0, 0.12, 0, L2, 0.32, 0.95, 0x9a5a34, 'fblrd'); b.box(0, 0.44, 0, L2 - 0.06, 0.2, 0.9, c, 'fblrt'); for (const e of SIDES) { for (const q of SIDES) b.box(e * (L2 / 2 - 0.12), 0, q * 0.36, 0.12, 0.14, 0.12, IVORY, 'fblr') } for (let i = 0, n = round(L2 / 0.95); i < n; i++) b.blob(-L2 / 2 + ((i + 0.5) * L2) / n, 0.72, 0.26, 0.3, 0.11, 0.17, i % 2 ? GILT : IVORY, 5) }
// ---- the small rooms: the eight-sided hall at the western door, two rooms below, the study
function eight(b, x, y, z, a, half, walls, { open = [], dome, eye = 0.46, floor: fl = [IVORY, S.porphyry] }) { // sides 0 +z, 2 +x, 4 -z, 6 -x; open: [[side, height], ...]; dome: [[radius, y], ...] up to the eye
  const P8 = [[-half, a], [half, a], [a, half], [a, -half], [half, -a], [-half, -a], [-a, -half], [-a, half]].map(([u, w]) => [x + u, z + w]), hOf = (i) => open.find((q) => q[0] === i)?.[1] || 0
  for (let i = 0; i < 8; i++) { const p = P8[i], q = P8[(i + 1) % 8], L2 = hypot(q[0] - p[0], q[1] - p[1]), m = (u, v, h) => [lerp(q[0], p[0], u / L2) - ((q[1] - p[1]) / L2) * -h * 1, v, lerp(q[1], p[1], u / L2) - ((q[0] - p[0]) / L2) * h * -1], hh = hOf(i), inward = (u, v, h) => { const s = m(u, v, 0), dx = x - (p[0] + q[0]) / 2, dz = z - (p[1] + q[1]) / 2, l = hypot(dx, dz); return [s[0] + (dx / l) * h, s[1], s[2] + (dz / l) * h] }
    walls(inward, i, L2, hh); b.tri([p[0], y, p[1]], [q[0], y, q[1]], [x, y, z], i % 2 ? fl[0] : fl[1])
    let last = [p, q].map(([u, w]) => [u, dome[0][1], w]); dome.forEach(([r, yy], k) => { const t0 = Math.atan2(p[0] - x, p[1] - z), c0 = (i * pi) / 4 - pi / 8, R3 = (t) => [x + sin(t) * r, yy, z + cos(t) * r], now = [R3(c0), R3(c0 + pi / 4)]; b.quad(last[1], last[0], now[0], now[1], k % 2 === i % 2 ? dome.a : dome.b, 0.95, 0.95, 0.85, 0.85); last = now }) }
}
function small(b) {
  // the hall inside the western door: purple walls, gods in the slanting sides, a ring of windows high above
  const top = F + 5.6, wl = (holes) => (m, i, L2, hh) => { cladding(b, m, 0, L2, holes.bands, { holes: hh ? [[holes.gap(L2)[0], holes.gap(L2)[1], -9, holes.y + hh]] : [], du: 3 }); if (hh) for (const u of holes.gap(L2)) bar(b, m, u, holes.y, u, holes.y + hh, 0.18, 0.08, YELLOW); else holes.deco?.(m, i, L2) }
  const d1 = [[2.72, 9.2], [2.6, 9.7], [2.6, 11.4], [2.1, 12.4], [1.1, 13.1], [0.05, 13.3]]; d1.a = 0x2f6f86; d1.b = GILT
  eight(b, O.x, F, O.z, O.a, 1.72, wl({ y: F, gap: (L2) => [L2 / 2 - O.half, L2 / 2 + O.half], bands: [[F, F + 0.35, S.shade, 0.05], [F + 0.35, F + 1.5, 'africano'], [F + 1.5, F + 1.62, GILT, 0.05], [F + 1.62, top, 0x8a4f78], [top, 9.2, WHITE]], deco: (m, i, L2) => { if (i % 2) { K.on(b, m, L2 / 2, F + 1.5, 0, () => { K.niche(b, faceTo(0, 0), 0, 0.1, 1.0, 2.5, 0.02, { back: S.serpentine, frame: YELLOW, t: 0.14 }); b.box(0, 0.1, 0.24, 0.7, 0.14, 0.5, WHITE, 'flrtd'); b.at(0, 0.24, 0.24, () => person(b, 1.9, ['lady', 'toga', 'king', 'lady'][(i - 1) / 2], WHITE, [S.porphyry, IVORY, GILT, S.cipollino][(i - 1) / 2], { spear: i === 5 })) }) } else { K.framed(b, m, 0.4, L2 - 0.4, F + 2, F + 4.8, GILT, 0xd9a0b8, { t: 0.16 }); K.torch(b, ...m(L2 / 2, F + 2.6, 0.06), i ? 0 : pi, { power: 6 }) } } }), { open: [[2, 4.2], [6, 4.2]], dome: d1, floor: [IVORY, S.porphyry] })
  for (let i = 0; i < 8; i++) { const a = (i * pi) / 4, m = K.faceTo(O.x + sin(a) * 2.4, O.z + cos(a) * 2.4, a + pi); b.lit(1.25, () => pane(b, m, -0.5, 0.5, 9.95, 11.15, 0.03, 0xf2dca6)); for (const u of [-0.5, 0, 0.5]) pane(b, m, u - 0.05, u + 0.05, 9.9, 11.2, 0.05, GILT) } b.at(O.x, 13.2, O.z, () => hanging(b, 6.4)); lamp(b, O.x, 6.8, O.z, 9, 0.9); medal(b, O.x, O.z, F + 0.012, 1.3, GILT, YELLOW, 12)
  // below: a bedroom with the household gods, and a bath; light falls through a round eye
  for (const e of SIDES) { const q = U.rooms, x = U.x + e * q.x, w = e < 0, dm = [[2.6, LOW + 3.3], [2.45, LOW + 3.6], [1.9, LOW + 4.5], [1.15, LOW + 5.05], [0.46, -0.06], [0.46, 0.9]]; dm.a = w ? [0.62, 0.86, 1.1] : [0.6, 0.98, 1.0]; dm.b = w ? [0.8, 1.0, 1.2] : [1.2, 1.14, 1.0]
    eight(b, x, LOW, q.z, q.a, 1.42, wl({ y: LOW, gap: (L2) => [L2 / 2 - q.door, L2 / 2 + q.door], bands: [[LOW, LOW + 0.3, S.shade, 0.05], [LOW + 0.3, LOW + 1.2, w ? 'giallo' : 'cipollino'], [LOW + 1.2, LOW + 1.3, GILT, 0.05], [LOW + 1.3, LOW + 3.3, w ? [1.05, 0.42, 0.32] : [1.15, 0.86, 0.72]]], deco: (m, i, L2) => { if (i === 4) K.torch(b, ...m(L2 / 2 + 0.95, LOW + 2.3, 0), 0, { power: 8 }); if (i === 2 || i === 6) K.torch(b, ...m(L2 / 2, LOW + 2.3, 0), i === 2 ? -pi / 2 : pi / 2, { power: 6 }); if (i % 2) { K.on(b, m, L2 / 2, LOW + 1.35, 0, () => { K.niche(b, faceTo(0, 0), 0, 0.08, 0.8, 1.55, 0.02, { back: w ? 0x2f4f6a : 0x2f6f86, frame: WHITE, t: 0.1 }); if (w && i === 3) { b.box(0, 0.06, 0.18, 0.76, 0.08, 0.36, WHITE, 'flrtd'); for (const s of SIDES) b.at(s * 0.2, 0.14, 0.18, () => person(b, 0.95, 'hero', S.bronze, GILT, { fine: 0.6 })); lamp(b, ...m(L2 / 2, LOW + 2.2, 0.6), 4, 0.5); b.lit(1.6, () => b.at(0, 0.14, 0.3, () => b.lathe([[0.05, 0], [0, 0.18]], 4, C.flame))) } else { b.box(0, 0.06, 0.18, 0.5, 0.08, 0.34, WHITE, 'flrtd'); b.at(0, 0.14, 0.18, () => (i === 5 || w ? b.lathe([[0.08, 0], [0.2, 0.35], [0.09, 0.7], [0.15, 0.85], [0, 0.8]], 7, w ? S.porphyry : GILT) : person(b, 1.2, 'lady', WHITE, IVORY, { fine: 0.6 }))) } }) } } }), { open: [[0, 3.2]], dome: dm, floor: w ? [S.pavonazzetto, IVORY] : [0x86b394, IVORY] }); b.at(x, 0.86, q.z, () => hanging(b, 2.9)); lamp(b, x, -2.0, q.z, 13, 0.6)
    b.lit(1.35, () => b.at(x, 0.88, q.z, () => b.lathe([[0, 0], [0.46, 0]], 8, 0xdff0ff))); medal(b, x, q.z, LOW + 0.012, 0.9, WHITE, w ? S.porphyry : YELLOW, 10) }
  { const [x, z, L2, W2, h] = things.bed; b.at(x, LOW, z, () => { b.box(0, 0.22, 0, L2, 0.24, W2, 0x9a5a34, 'fblrd'); for (const e of SIDES) for (const q of SIDES) b.limb([e * (L2 / 2 - 0.12), 0, q * 0.38], [e * (L2 / 2 - 0.12), 0.24, q * 0.38], 0.05, 0.07, GILT, 5, false); b.box(0, 0.46, 0, L2 - 0.08, 0.2, W2 - 0.06, S.porphyry, 'fblrt'); b.box(0.25, 0.66, 0, L2 - 0.75, 0.03, W2 - 0.02, IVORY, 'fblrt'); b.blob(-L2 / 2 + 0.38, 0.76, 0, 0.26, 0.14, 0.36, WHITE, 6); b.limb([-L2 / 2 + 0.62, 0.7, 0.3], [-L2 / 2 + 0.86, 0.72, 0.36], 0.035, 0.03, GILT, 5); b.limb([-L2 / 2 + 0.66, 0.7, 0.2], [-L2 / 2 + 0.62, 0.71, 0.4], 0.02, 0.02, S.bronze, 4); b.box(-L2 / 2, 0.3, 0, 0.12, 0.85, W2, GILT, 'fblrt') }) } // a hilt without a blade under the pillow
  { const [x, z, L2, W2, h] = things.tub; b.at(x, LOW, z, () => { b.lathe([[0.42, 0, 0.7], [0.5, 0.2], [0.52, h - 0.08], [0.56, h], [0.44, h], [0.42, h - 0.14]], 10, [WHITE, S.pavonazzetto, WHITE, WHITE, WHITE], 0, tau, 0) ; b.lit(0.26, () => b.lathe([[0.43, h - 0.14], [0, h - 0.13]], 10, WATER)) }, 0, [L2 / 1.12, 1, W2 / 1.12]); b.limb([x, LOW + 1.4, z - 0.6], [x, LOW + 1.3, z - 0.25], 0.06, 0.06, S.bronze, 5); b.lit(0.4, () => b.limb([x, LOW + 1.28, z - 0.25], [x, LOW + h - 0.12, z - 0.1], 0.04, 0.06, FOAM, 4, false)) }
  // the study over the Circus: letters, a wax tablet of names, baskets of scrolls
  const [x0, x1, z0, z1] = V.study, st = F + 4.6; roomWalls(b, x0, x1, z0, z1, [[F, F + 0.35, S.shade, 0.05], [F + 0.35, F + 1.4, 'pavonazzetto'], [F + 1.4, F + 1.52, GILT, 0.05], [F + 1.52, st + 0.27, 0x4f8f94]], { l: [[V.door[0] - V.door[1], V.door[0] + V.door[1], F, F + 3.4]] }, { du: 2.7 }); deck(b, x0, x1, z0, z1, F, (i, j) => ((i + j) % 2 ? IVORY : S.serpentine), 7, 4); K.joists(b, under(0, st, 0), x0, x1, z0, z1, { n: 7, deep: 0.24, color: 0xb5652e, back: 0x7c4a2e })
  for (const u of [1.9, 5.2]) inWin(b, 'b', z1, [[u - 0.8, u + 0.8, F + 1.9, F + 3.9]]); mural(b, side('f', z0), 6.1, 4); K.framed(b, side('f', z0), 1.4, 4.4, F + 1.85, F + 4.0, GILT, IVORY, { t: 0.1 }); { const m = side('f', z0); for (const [w, h] of [[1.2, 0.8], [0.9, 0.58], [0.45, 0.25]]) for (let i = 0; i < 14; i++) { const P4 = (j) => { const t = (j * tau) / 14, u = max(-1, min(1, 1.35 * cos(t))), v = max(-1, min(1, 1.35 * sin(t))); return [2.9 + u * w, F + 2.92 + v * h] }, p = P4(i), q = P4(i + 1); bar(b, m, p[0], p[1], q[0], q[1], 0.05, 0.09, w > 1 ? RED : 0x7c5a3c) } } // a drawing of the great court's maze
  { const [x, z, w, d, h, ww, dd, hh] = [...things.desk, ...things.shelf.slice(2)]; b.box(x, F + h - 0.1, z, w, 0.1, d, 0xb5652e, 'fblrtd'); for (const e of SIDES) b.box(x + e * (w / 2 - 0.16), F, z, 0.14, h - 0.1, d - 0.1, IVORY, 'fblr'); b.at(x, F + h, z, () => { b.box(-0.4, 0, 0.05, 0.42, 0.04, 0.32, C.wood, 'fblrt'); b.box(-0.4, 0.04, 0.05, 0.34, 0.01, 0.25, 0x3a2a22, 'fblrt'); b.limb([-0.12, 0.03, 0.22], [-0.02, 0.05, -0.12], 0.016, 0.008, GILT, 4); b.box(0.35, 0, 0, 0.6, 0.015, 0.4, 0xf0e0b8, 'fblrt'); for (let i = 0; i < 5; i++) b.box(0.35, 0.018, -0.13 + i * 0.065, 0.46 - 0.08 * (i % 2), 0.004, 0.018, 0x5a4030, 't'); b.limb([0.72, 0.05, -0.25], [0.72, 0.05, 0.25], 0.05, 0.05, 0xf0e0b8, 6); b.at(0.05, 0, -0.28, () => b.lathe([[0.09, 0], [0.11, 0.1], [0, 0.12]], 6, S.bronze)); b.lit(1.6, () => b.at(0.05, 0.1, -0.28, () => b.lathe([[0.04, 0], [0, 0.17]], 4, C.flame))) }); lamp(b, x, F + h + 0.6, z - 0.3, 6, 0.6) }
  { const [x, z, w, d, h] = things.shelf, n = 4; b.box(x, F, z, w, h, d, 0x8a4f2e, 'fbt'); for (let j = 0; j <= n; j++) b.box(x, F + (j * (h - 0.08)) / n, z, w, 0.08, d, 0xb5652e, 'rtd'); pane(b, side('r', x - w / 2 + 0.05), -z - d / 2, -z + d / 2, F, F + h, 0, 0x5a3424); for (let j = 0; j < n; j++) for (let i = 0; i < 9; i++) { if (fleck(i, j) < 0.12) continue; const zz = z - d / 2 + ((i + 0.5) * d) / 9, y = F + 0.2 + (j * (h - 0.08)) / n; b.at(x - 0.1, y, zz, () => b.lathe([[0.1, 0], [0.1, 0.34], [0.03, 0.36], [0.03, 0.42], [0, 0.42]], 5, [0xf0e0b8, 0xe0c890, GILT, GILT]), 0, 1, 0); } }
}
// ---- closes the shell while the rooms are away: bronze leaves in the doors, dark panes and grilles in the side openings
function shut(b) {
  const leaf = (s, at, a, c, y, h, color = S.bronze) => { const m = side(s, at), [u0, u1] = sp(s, a, c), n = c - a > 2.2 ? 2 : 1, w = (u1 - u0) / n; pane(b, m, u0, u1, y, y + h, 0, dim(color, 0.7)); if (b.level) for (let i = 0; i < n; i++) for (const [p, q] of [[0.06, 0.46], [0.5, 0.94]]) { K.framed(b, m, u0 + i * w + 0.12, u0 + (i + 1) * w - 0.12, y + h * p, y + h * q, color, 0x7c5a3c, { t: 0.13, h: 0.03 }); shine(b, ...m(u0 + (i + 0.5) * w, y + h * (p + q) / 2, 0.09), 0.09) } }
  for (const [a, c, h] of frontDoors) leaf('b', T.wall + 0.5, a, c, F, h); for (const [a, c, h] of northDoors) leaf('f', H.back - 0.5, a, c, F, h); for (const [a, c, h] of southDoors) if (a > ax - DN.x && c < ax + DN.x) leaf('b', CT.z1 + 0.5, a, c, F, h)
  for (const [a, c, h] of terraceDoors) if (abs((a + c) / 2 - ax) < DN.x) leaf('f', W.z0 - 0.3, a, c, F, h); leaf('l', O.steps[1] + 0.25, O.z - O.half, O.z + O.half, F, 4.2); leaf('r', CT.x0 - 0.25, O.z - O.half, O.z + O.half, F, 4.2); for (const [a, c, , y1] of SIDEDOORS.r.slice(0, 2)) leaf('r', WX[0] - 0.4, a, c, F, y1 - F)
  for (const e of SIDES) { const cx = U.x + e * U.rooms.x; leaf('f', U.front - 0.3, cx - U.rooms.door, cx + U.rooms.door, LOW, 3.2) } leaf('r', U.x - V.way - 0.3, V.door[0] - V.door[1], V.door[0] + V.door[1], F, 3.4)
  for (const [s, x] of [['l', DX[0] + 0.5], ['r', DX[1] - 0.5]]) for (const [a, c, y0, y1] of sideOpenings) { const m = side(s, x), [u0, u1] = sp(s, a, c); pane(b, m, u0, u1, y0, y1, 0, 0x6d5140); if (!b.level) continue; for (let i = 1; i < 4; i++) pane(b, m, lerp(u0, u1, i / 4) - 0.05, lerp(u0, u1, i / 4) + 0.05, y0, y1, 0.04, GILT); for (let i = 1; i < 4; i++) pane(b, m, u0, u1, lerp(y0, y1, i / 4) - 0.05, lerp(y0, y1, i / 4) + 0.05, 0.05, GILT) }
}
export default {
  id: 'palatine', kind: 'grand', name: 'Domitian’s Palace on the Palatine', sub: 'The emperors’ house over the Circus, finished about AD 92', notes: [
    { kind: 'known', text: 'Rabirius built it for the emperor Domitian, and it was finished about AD 92. Our game is set in 49 BC, so this house comes from later: rich men’s homes stood here then.' },
    { kind: 'known', text: 'The poets Statius and Martial dined here. They wrote of roofs that tired the eyes and a hall wide enough for the gods. That is why every room is far too big for you.' },
    { kind: 'known', text: 'Two giant statues of dark stone, Hercules and Bacchus, were found in the throne hall in 1724. They are now in Parma.' },
    { kind: 'guessed', text: 'The other four giants in the throne hall, and which niche each one had.' },
    { kind: 'known', text: 'Suetonius says Domitian had walks lined with a stone polished like a mirror, so that he could see who came up behind him.' },
    { kind: 'likely', text: 'Those walks were the ones round the great court. Look into the walls there: you may not be alone.' },
    { kind: 'known', text: 'Diggers found the eight-sided maze in the great court, the oval fountains beside the dining hall, and the pool with four shield-shaped islands in the sunken court.' },
    { kind: 'guessed', text: 'The heights, roofs, ceilings and most colours. Walls stand high in places, but no roof is left. We drew the state rooms at five eighths of their real size.' },
    { kind: 'guessed', text: 'Our own choice: the garden shaped like a racecourse lies level with the street here. The real one lies deep below the state rooms, beside the sunken court.' },
    { kind: 'guessed', text: 'The steps down towards the Circus. Nobody knows of a public door there; we needed a way out.' },
    { kind: 'known', text: 'Domitian was murdered in his bedroom in AD 96. A boy who was tending the household gods saw it: he was sent for the dagger under the pillow and found only the hilt.' },
    { kind: 'guessed', text: 'Which room was the bedroom, the study and its papers, all furniture and food, the paintings, the flowers, and the goddess on her island.' },
  ],
  pieces: {
    state: { w: 53, d: 104, h: 22.9, versions: ['near', 'far'], cell: 0.4, draw: state },
    private: { w: 28, d: 100, h: 11.2, versions: ['near', 'far'], cell: 0.36, draw: privateWing },
    sunk: { w: 16.4, d: 43.6, h: 7.4, versions: ['near', 'far'], cell: 0.3, ground: 0.2, draw: sunk },
    stadium: { w: 29.6, d: 103, h: 8.8, versions: ['near', 'far'], cell: 0.36, draw: stadium },
    close: { versions: ['near'], cell: 0.3, draw: closeUp },
    throne: { versions: ['near'], cell: 0.3, reach: 12, strength: 0.7, draw: throne },
    basilica: { versions: ['near'], cell: 0.26, reach: 10, strength: 0.7, draw: basilica },
    shrine: { versions: ['near'], cell: 0.24, reach: 8, strength: 0.7, draw: shrine },
    dining: { versions: ['near'], cell: 0.3, reach: 12, strength: 0.7, draw: dining },
    small: { versions: ['near'], cell: 0.18, reach: 7, strength: 0.7, ground: 0.2, draw: small },
    shut: { versions: ['near', 'far'], cell: 0.4, draw: shut },
  },
}
