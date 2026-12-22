// Parts for Roman temples on a podium: podium with mouldings, steps, columns (Ionic, Corinthian, Tuscan), beams, gable roof, the closed room with its door, bronze leaves, roof figures.
// Runs in Node only. Nothing here decides a size or a look: every measure and colour comes in as a named number, and everything draws at the three levels (b.level 2 near, 1 middle, 0 far) with one outline.
//
// A TEMPLE IN SIX CALLS (front = +z; R = { x0, x1, z0, z1 }, a rectangle on the ground):
//   podium(b, { ...R, h })                                   steps(b, { x0, x1, z, n })          z: the face of the TOP riser; the flight comes down towards +z
//   for (const q of prostyle({ xs, z, gap, deep })) at(b, q, y, () => column(b, { style, h, r, corner: q.corner }))
//   room(b, { x, z0, z1, y, h, door })                       entablature(b, { ...beams, y, high, porch })          roof(b, { ...beams, y, slope, out })
// FITS TOGETHER: beams = the outer faces of the architrave: column axis + about 0.86 r. roof's y = entablature's y + 1.02 * high, its `out` = 0.47 * high (that is how far the cornice stands out).
// THE GAME'S RULES: steps 16.25 x 40 cm (STEP); a middle gap of 2.5 m clear between two columns leaves the 2 m of floor that always gets through at any angle.
import { gable } from './kit.js'
import { C, dim, mix, bar } from './parts.js'
import * as K from './forum.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round, ceil } = Math
const { STONE: S, range, faceTo, under, pane, skin } = K
export const STEP = { rise: 0.1625, tread: 0.4 }
export const STUCCO = [1.1, 1.03, 0.8], TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c]
const SIDES = [1, -1]
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
const poly = (b, m, pts, h, color) => { for (let i = 1; i < pts.length - 1; i++) b.tri(m(...pts[0], h), m(...pts[i], h), m(...pts[i + 1], h), color) }
export const at = (b, q, y, fn) => b.at(q.x, y, q.z, fn, q.yaw || 0)
// One side of a rectangle as a wall map with u = 0 in its middle: [map, half its length]. side: 'f' (+z), 'b', 'r' (+x), 'l'. On 'r', u grows towards -z; on 'l' towards +z.
export function sideOf({ x0, x1, z0, z1 }, side, y = 0) {
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2
  return side === 'f' ? [faceTo(x, z1, 0, y), w] : side === 'b' ? [faceTo(x, z0, pi, y), w] : side === 'r' ? [faceTo(x1, z, pi / 2, y), d] : [faceTo(x0, z, -pi / 2, y), d]
}
// A moulding along a wall map with cut corners. profile [[out, v, shade?], ...]; l, r: 1 at an outer corner, -1 at an inner one, 0 a straight end.
export function mould(b, map, u0, u1, profile, colors, { l = 1, r = 1, step = 6 } = {}) {
  const c = (j) => (Array.isArray(colors) && (Array.isArray(colors[0]) || colors[0] > 9) ? colors[j % colors.length] : colors), n = b.level ? max(1, round((u1 - u0) / step)) : 1
  for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < n; i++) {
    const [o, v, k = 1] = profile[j], [O, V, q = 1] = profile[j + 1], P = (t, e) => u0 - l * e + (u1 + r * e - u0 + l * e) * t
    b.quad(map(P(i / n, o), v, o), map(P((i + 1) / n, o), v, o), map(P((i + 1) / n, O), V, O), map(P(i / n, O), V, O), c(j), k, k, q, q)
  }
  if (b.level) for (const [e, u, f] of [[l, u0, 0], [r, u1, 1]]) if (!e) for (let j = 0; j < profile.length - 1; j++) { const [o, v] = profile[j], [O, V] = profile[j + 1]; if (V - v < 0.005) continue; const q = [map(u, v, 0), map(u, v, o), map(u, V, O), map(u, V, 0)]; b.quad(...(f ? q.reverse() : q), c(j)) } // a straight end is closed
}
// ---- the podium
// h high, its walls dressed stone, a moulded foot and crown. base, cap: { high, out }. foot: how many of the lowest courses are of `footStone`. holes: { side: [[u0, u1, v0, v1], ...] } in the side's own u (see sideOf);
// one that starts at the ground cuts the foot moulding too. joins: { side: 'l' | 'r' | 'lr' } ends of a side that run into another block (no corner there). About 2 triangles a block.
export function podium(b, { x0, x1, z0, z1, y = 0, h, stone = S.travertine, trim = S.ivory, base = { high: 0.62, out: 0.32 }, cap = { high: 0.46, out: 0.28 }, course = 0.62, block = 1.7, foot = 0, footStone = S.peperino, sides = 'fblr', holes = {}, joins = {}, top = stone, vary = 0.07 }) {
  const R = { x0, x1, z0, z1 }, B = base.high, G = cap.high, o = base.out, g = cap.out
  for (const s of sides) {
    const [m, l] = sideOf(R, s, y), hs = holes[s] || [], j = joins[s] || '', L = j.includes('l') ? 0 : 1, r = j.includes('r') ? 0 : 1
    K.ashlar(b, m, -l, l, b.level ? B : 0, h - (b.level ? G : G * 0.7), stone, { holes: hs, course, block, vary })
    if (foot) { const n = max(1, round((h - B - G) / course)), v = B + ((h - B - G) * min(foot, n)) / n; if (b.level === 2) K.ashlar(b, (u, q, e) => m(u, q, e + 0.035), -l - 0.035 * L, l + 0.035 * r, B, v, footStone, { holes: hs, course: (h - B - G) / n, block, vary }); else skin(b, m, -l, l, B, v, footStone, { holes: hs, du: 99, dv: 99, h: 0.03, vary: 0 }) }
    const cuts = hs.filter((q) => q[2] < 0.05).sort((p, q) => p[0] - q[0]); let u = -l, left = L
    const footing = b.level ? [[o, 0, 0.8], [o, B * 0.36], [o * 0.86, B * 0.42, 0.75], [o * 0.78, B * 0.62], [o * 0.4, B * 0.74, 0.85], [o * 0.2, B * 0.96], [0, B]] : [[o, 0, 0.85], [o * 0.8, B * 0.7], [0, B]]
    for (const q of [...cuts, null]) { mould(b, m, u, q ? q[0] : l, footing, b.level ? [stone, trim, stone, trim, stone, trim] : stone, { l: left, r: q ? 0 : r }); if (q) { u = q[1]; left = 0 } }
    mould(b, m, -l, l, b.level ? [[0, h - G, 0.75], [g * 0.35, h - G * 0.82], [g * 0.45, h - G * 0.6, 0.7], [g, h - G * 0.42, 0.75], [g, h - G * 0.08], [g * 0.9, h]] : [[0, h - G * 0.7, 0.75], [g, h - G * 0.35], [g, h]], b.level ? [trim, trim, stone, trim, trim] : trim, { l: L, r })
  }
  if (top) { const e = (s) => (sides.includes(s) ? g * 0.9 : 0); K.paving(b, { x0: x0 - e('l'), x1: x1 + e('r'), z0: z0 - e('b'), z1: z1 + e('f'), y: y + h, nx: b.level === 2 ? max(1, round((x1 - x0) / 1.5)) : 1, nz: b.level === 2 ? max(1, round((z1 - z0) / 1.3)) : 1, joint: b.level === 2 ? 0.012 : 0, color: () => b.jit(top, b.level === 2 ? 0.05 : 0), bed: dim(stone, 0.6) }) }
}
// ---- steps. z: the face of the top riser; y0: the ground below; n risers. ends: 'l', 'r' closed where no wall stands beside the flight.
export function steps(b, { x0, x1, z, y0 = 0, n, rise = STEP.rise, tread = STEP.tread, stone = S.travertine, worn = 0.86, ends = '', long = 2.4 }) {
  const g = b.level ? 1 : 5, N = ceil(n / g), k = b.level === 2 ? max(1, round((x1 - x0) / long)) : 1
  for (let i = 0; i < N; i++) {
    const lo = i * g, hi = min(n, lo + g), Z = z + (n - 1 - lo) * tread, Q = hi < n ? z + (n - 1 - hi) * tread : z, y = y0 + lo * rise, Y = y0 + hi * rise
    for (let j = 0; j < k; j++) { const a = x0 + ((x1 - x0) * j) / k, c = a + (x1 - x0) / k, q = b.jit(stone, b.level ? 0.05 : 0); b.quad([a, y, Z], [c, y, Z], [c, Y, Z], [a, Y, Z], dim(q, 0.78)); if (Z - Q > 0.01) b.quad([a, Y, Z], [c, Y, Z], [c, Y, Q], [a, Y, Q], j && j < k - 1 ? dim(q, (1 + worn) / 2) : q) }
    for (const e of ends) if (Z - Q > 0.01) { const x = e === 'l' ? x0 : x1, q = [[x, y0, Q], [x, y0, Z], [x, Y, Z], [x, Y, Q]]; b.quad(...(e === 'l' ? q : q.reverse()), dim(stone, 0.92)) }
  }
}
// ---- columns
// Where they stand: a row across the front at z, `deep` more behind each end, `gap` apart. corner: 1 right, -1 left (Ionic scrolls turn the corner there); the ones behind look sideways.
export const prostyle = ({ xs, z, gap, deep = 0 }) => [...xs.map((x, i) => ({ x, z, yaw: 0, corner: i === 0 ? -1 : i === xs.length - 1 ? 1 : 0 })), ...range(deep).flatMap((i) => [xs[0], xs.at(-1)].map((x) => ({ x, z: z - gap * (i + 1), yaw: x > 0 ? pi / 2 : -pi / 2, corner: 0 })))]
// h: all of it, r: radius at the foot. style: 'ionic' (about 420 triangles, 24 far), 'corinthian' (near: `column` of forum.js, 250, or 700 with rich; its own lighter shapes from afar), 'tuscan' (plain shaft, round cushion). Republican stucco is white all the way down.
export function column(b, { style = 'ionic', h, r, corner = 0, stone = STUCCO, white = stone, accent = S.ivory, flutes = 20, top = 0.85, base = r * 0.98, cap = r * (style === 'tuscan' ? 0.9 : 1.08), rich = false } = {}) {
  if (style === 'corinthian' && b.level < 2) return corinthianAfar(b, h, r, stone, white)
  if (style === 'corinthian') return K.column(b, { ...K.orderOf(h, r), shaft: stone, white, fluted: flutes > 0, rich })
  const t = r * top, H = h - cap, tuscan = style === 'tuscan', L = b.level, tone = b.jit(stone, L ? 0.03 : 0)
  if (!L) {
    b.lathe([[r * 1.3, 0], [r * 1.02, base]], 4, white, 0, tau, pi / 4); b.lathe([[r, base], [t, H]], 5, stone); b.box(0, H, 0, r * (tuscan ? 2.3 : 3.2), cap, r * (tuscan ? 2.3 : 2.4), white, 'fblrd'); return
  }
  const n = L === 2 ? 10 : 7
  if (!tuscan) b.box(0, 0, 0, r * 2.7, base * 0.3, r * 2.7, white)
  const y = tuscan ? 0 : base * 0.3, q = (k) => y + (base - y) * k
  b.lathe(L === 2 ? [[r * 1.3, y, 0.75], [r * 1.35, q(0.22)], [r * 1.28, q(0.44)], [r * 1.1, q(0.55), 0.6], [r * 1.2, q(0.76)], [r * 1.03, base, 0.8]] : [[r * 1.32, y], [r * 1.25, q(0.6)], [r * 1.02, base, 0.8]], n, white)
  const N = L === 2 && flutes ? flutes : L === 2 ? 14 : 8, cut = (i) => L === 2 && flutes && i % 2, R = (k) => r + (t - r) * k ** 1.6, levels = L === 2 ? [0, 0.42, 1] : [0, 1]
  for (let j = 0; j < levels.length - 1; j++) for (let i = 0; i < N; i++) {
    const P = (e, k) => { const a = (e * tau) / N, w = R(k) * (cut(e) ? 0.9 : 1); return [sin(a) * w, base + (H - base) * k, cos(a) * w] }, d = (e) => (cut(e) ? 0.64 : 1)
    b.quad(P(i, levels[j]), P(i + 1, levels[j]), P(i + 1, levels[j + 1]), P(i, levels[j + 1]), tone, d(i), d(i + 1), d(i + 1), d(i))
  }
  b.at(0, H, 0, () => (tuscan ? tuscanCapital(b, t, cap, { white, accent }) : ionicCapital(b, t, cap, { white, accent, corner })))
}
// The Corinthian column at the middle and far levels, with the near one's outline: two rings of leaves and a square slab on top (about 100 and 40 triangles).
function corinthianAfar(b, h, r, stone, white) {
  const { base, cap } = K.orderOf(h, r), t = r * K.SIZE.proportion.top, H = h - cap, mid = b.level === 1, tone = b.jit(stone, mid ? 0.03 : 0), n = mid ? 8 : 5
  b.box(0, 0, 0, r * 2.72, base * 0.32, r * 2.72, white, 'fblrt'); if (mid) b.lathe([[r * 1.33, base * 0.32], [r * 1.25, base * 0.6], [r * 1.02, base, 0.8]], n, white)
  b.lathe([[r, mid ? base : base * 0.32], [t, H]], n, tone)
  b.lathe(mid ? [[t * 1.08, H, 0.72], [t * 1.46, H + cap * 0.42], [t * 1.14, H + cap * 0.44, 0.7], [t * 1.6, H + cap * 0.87]] : [[t * 1.1, H, 0.75], [t * 1.55, H + cap * 0.87]], n, white)
  b.box(0, H + cap * 0.87, 0, t * 2.92, cap * 0.13, t * 2.92, white, 'fblrd')
}
export function tuscanCapital(b, r, h, { white = STUCCO, accent = S.ivory } = {}) {
  b.lathe([[r, 0, 0.7], [r * 1.1, h * 0.08], [r * 1.02, h * 0.16, 0.8], [r * 1.02, h * 0.36], [r * 1.34, h * 0.64]], b.level === 2 ? 12 : 7, [accent, accent, white, white]); b.box(0, h * 0.64, 0, r * 2.8, h * 0.36, r * 2.8, white, 'fblrtd')
}
// The scroll of an Ionic capital, looking +z, its middle at the origin, unrolling from the top to the right.
function scroll(b, R, white, eye) {
  const n = 12, turns = 1.55, P = (t, k, z) => { const a = pi / 2 - t * turns * tau, q = R * (1 - 0.72 * t ** 0.8) - k * R * (0.27 - 0.13 * t); return [cos(a) * q, sin(a) * q, z] }
  for (let i = 0; i < 9; i++) { const p = (i * tau) / 9, q = p + tau / 9; b.tri([0, 0, 0], [cos(p) * R, sin(p) * R, 0], [cos(q) * R, sin(q) * R, 0], white, 0.55, 0.55, 0.55) }
  for (let i = 0; i < n; i++) b.quad(P(i / n, 0, R * 0.12), P(i / n, 1, R * 0.12), P((i + 1) / n, 1, R * 0.12), P((i + 1) / n, 0, R * 0.12), white)
  b.quad([R * 0.2, 0, R * 0.16], [0, R * 0.2, R * 0.16], [-R * 0.2, 0, R * 0.16], [0, -R * 0.2, R * 0.16], eye)
}
// h tall on a shaft top of radius r, scrolls to the front and the back; corner 1 or -1: scrolls to the front and that side, the one between them turned out at 45 degrees. About 290 triangles.
export function ionicCapital(b, r, h, { white = STUCCO, accent = S.ivory, corner = 0 } = {}) {
  const X = r * 1.2, R = r * 0.64, y = h * 0.42, Z = r * 1.08, near = b.level === 2
  if (corner < 0) return mirror(b, -1, () => ionicCapital(b, r, h, { white, accent, corner: 1 }))
  b.box(0, h * 0.86, 0, r * 2.72, h * 0.14, r * 2.72, white, 'fblrtd')
  if (!near) { b.box(0, h * 0.5, 0, r * 2.4, h * 0.36, r * 2.2, white, 'fblr'); for (const s of SIDES) b.box(s * X, h * 0.06, 0, R * 1.5, h * 0.78, corner ? r * 2.6 : Z * 2, white, 'fblrd'); return }
  b.lathe([[r, 0, 0.7], [r * 1.16, h * 0.2], [r * 1.26, h * 0.5, 0.85]], 10, [accent, white])
  const roll = (len) => b.lathe([[R * 0.98, 0, 0.9], [R * 0.72, len * 0.5, 0.75], [R * 0.98, len, 0.9]], 9, white)
  if (!corner) {
    b.box(0, h * 0.48, 0, 2 * X, h * 0.38, 2 * Z - 0.02, white, 'fbd')
    for (const s of SIDES) { b.at(s * X, y, Z, () => roll(2 * Z), 0, 1, -pi / 2); for (const f of [0, pi]) b.at(0, 0, 0, () => b.at(s * X, y, Z, () => scroll(b, R, white, accent), 0, [s, 1, 1]), f) }
    return
  }
  b.box(0, h * 0.48, 0, 2 * X, h * 0.38, 2 * Z - 0.02, white, 'fblrd')
  b.at(-X, y, Z, () => { roll(2 * Z) }, 0, 1, -pi / 2); b.at(-X, y, Z, () => scroll(b, R, white, accent), 0, [-1, 1, 1])
  b.at(0, 0, 0, () => { b.at(X, y, Z, () => roll(2 * Z), 0, 1, -pi / 2); b.at(X, y, Z, () => scroll(b, R, white, accent)) }, pi / 2) // the far scroll of the outer side
  b.at(0, 0, 0, () => { // the angle scroll: a thick leaf along the diagonal with a spiral on each cheek
    const D = X * 1.52, e = r * 0.16
    b.at(D, y, e, () => scroll(b, R, white, accent)); b.at(D, y, -e, () => b.at(0, 0, 0, () => scroll(b, R, white, accent), 0, [-1, 1, 1]), pi)
    b.at(D, y, e, () => b.lathe([[R, 0], [R, 2 * e]], 10, white), 0, 1, -pi / 2); b.box(D * 0.5, h * 0.5, 0, D, h * 0.36, 2 * e, white, 'fbd')
  }, -pi / 4)
}
// ---- beams
// Architrave, frieze and cornice round the rectangle, y the foot, `high` in all; teeth: spacing of the dentils. porch: { z, thick, nu, nv, back }: the open part in front of z gets the beams' undersides, inner faces and a
// coffered ceiling, and the wall over the room's front is closed up to it. porch.room: { x, back }: the room's half width and back, to close the gap between its walls and the beams' outer faces. faces: sides drawn. Hang letters or a frieze on sideOf(R, side) at y + 0.36 to 0.66 of `high`.
export function entablature(b, { x0, x1, z0, z1, y, high, stone = STUCCO, pale = S.ivory, trim = S.shade, frieze = pale, teeth = 0.5, porch, faces = 'fblr', out = 0.42, plain = false }) {
  const [p, c] = K.beamProfile(b, y, high, { stone, pale, trim, frieze, out, plain }), R = { x0, x1, z0, z1 }
  b.frame(p, x0, x1, z0, z1, c, b.level ? 6 : 99, faces)
  if (teeth) for (const s of faces) { const [m, l] = sideOf(R, s); K.teeth(b, m, -l, l, y, high, { teeth, out, pale }) }
  if (!porch) return
  const { z, thick = 0.9, nu = 7, nv = 3, back = 0x4f7f90, deep = 0.24, lift = 0.42, room } = porch, blend = dim(mix(back, pale, 0.35), 0.85), // from afar the coffers run together into one colour
    u = under(0, y, 0), soffit = b.level ? pale : stone
  pane(b, u, x0, x1, z1 - thick, z1, 0, soffit); for (const [a, e] of [[x0, x0 + thick], [x1 - thick, x1]]) pane(b, u, a, e, z, z1 - thick, 0, soffit)
  pane(b, faceTo(0, z), x0 + thick, x1 - thick, y - 0.02, y + high * lift, 0, stone)
  if (room) { for (const [a, e] of [[x0, 0.2 - room.x], [room.x - 0.2, x1]]) pane(b, u, a, e, z0, z, 0, pale); pane(b, u, 0.2 - room.x, room.x - 0.2, z0, room.back + 0.2, 0, pale) }
  if (!b.level) return pane(b, under(0, y + 0.02, 0), x0 + thick, x1 - thick, z, z1 - thick, 0, blend)
  const Y = y + high * lift; pane(b, faceTo(0, z1 - thick, pi), -x1 + thick, -x0 - thick, y, Y, 0, stone); pane(b, faceTo(x0 + thick, 0, pi / 2), -z1 + thick, -z, y, Y, 0, stone); pane(b, faceTo(x1 - thick, 0, -pi / 2), z, z1 - thick, y, Y, 0, stone)
  if (b.level < 2) return pane(b, under(0, Y, 0), x0 + thick, x1 - thick, z, z1 - thick, 0, blend)
  K.coffers(b, under(0, Y, 0), x0 + thick, x1 - thick, z, z1 - thick, { nu, nv, deep, rim: 0.14, back, stone: pale })
}
// ---- the roof with its two gables. X: half the width between the beams' outer faces, z0 and z1 their ends; y: the top of the cornice; out: how far the cornice stands out; slope: rise over run.
// picture(side): called with 'f' or 'b', drawn with y = 0 on the ledge and z = 0 on the gable's ground, in front of it. Tiles about 12 triangles each (cols along the eave, rows up the slope).
export const ridgeOf = ({ X, y, out, slope }) => y + 0.2 + slope * (X + out)
export function roof(b, { X, z0, z1, y, slope = 0.36, out = 0.75, stone = STUCCO, trim = S.ivory, line = S.gilt, field = 0x9c3a2c, tiles = TILE, cols, rows, teeth = 0.5, picture, eaves = true }) {
  const o = out * 1.02, len = z1 - z0 + 2 * out
  if (b.level === 2) {
    const rake = [[out * 0.12, y - 0.5, 0.65], [out * 0.3, y - 0.44], [out * 0.3, y - 0.2, 0.6], [out * 0.86, y - 0.14, 0.7], [out * 0.86, y + 0.04], [o, y + 0.14], [o, y + 0.25], [out * 0.78, y + 0.27]]
    gable(b, { X, Z0: z0, Z1: z1, slope, rake, colors: [trim, trim, stone, stone, stone, line, stone], ledge: y, field, fieldOut: 0.02, fieldTop: y - 0.48, eave: { y: y - 0.02, inset: out * 0.96 }, roofY: y + 0.1, cols: cols || round(len / 1.05), rows: rows || round((X + out) / 1.35), ridge: round(len / 1.1), shades: tiles, dentil: teeth ? { out: out * 0.32, y: y - 0.42, pitch: teeth * 1.3, size: teeth * 0.42, h: 0.2, color: trim } : null, steps: 4, cover: 0.42 })
    if (eaves) for (const s of SIDES) { const m = faceTo(s * (X + out * 0.97), (z0 + z1) / 2, (s * pi) / 2), n = round(len / 1.05); for (let i = 0; i < n; i++) K.on(b, m, -len / 2 + ((i + 0.5) * len) / n, y + 0.08, 0, () => b.antefix(0.34, 0.42, 0.07, b.jit(tiles[1], 0.06))) } // upright leaves along the eaves
  } else {
    const Y = (q) => y + 0.2 + slope * (X + o - q), a = z0 - o, c = z1 + o, n = b.level ? 12 : 4
    for (const [z, s] of [[z1 + 0.04, 0], [z0 - 0.04, pi]]) b.at(0, 0, z, () => b.tri([-X - o * 0.6, y, 0], [X + o * 0.6, y, 0], [0, Y(0) - 0.35, 0], field), s)
    for (const s of SIDES) mirror(b, s, () => {
      for (let i = 0; i < n; i++) { const p = c + ((a - c) * i) / n, q = c + ((a - c) * (i + 1)) / n; b.quad([X + o, Y(X + o), p], [X + o, Y(X + o), q], [0, Y(0), q], [0, Y(0), p], b.level ? dim(tiles[2], i % 2 ? 0.92 : 1.05) : tiles[i % 2 ? 2 : 3]) }
      for (const [z, w, f] of [[c, z1, 1], [a, z0, -1]]) { const q = [[0, Y(0) - 0.5, z], [X + o, y, z], [X + o, Y(X + o), z], [0, Y(0), z]], u = [[0, Y(0) - 0.5, w], [X + o, y, w], [X + o, y, z], [0, Y(0) - 0.5, z]]; b.quad(...(f > 0 ? q : q.reverse()), stone); b.quad(...(f > 0 ? u : u.reverse()), dim(trim, 0.7)) }
      b.quad([X + o, y - 0.08, c], [X + o, y - 0.08, a], [X + o, Y(X + o), a], [X + o, Y(X + o), c], stone)
    })
  }
  if (picture) for (const [f, z, yaw] of [['f', z1, 0], ['b', z0, pi]]) b.at(0, y, 0, () => b.at(0, 0, z + (yaw ? -1 : 1) * 0.06, () => picture(f), yaw), 0)
}
// ---- the closed room. x: half its outer width; z0 back, z1 front; h its walls. door: { half, high } in the middle of the front, or null. Drafted stucco blocks, a plinth, flat pillars at the corners.
// pillars: { side: how many more flat pillars between the corner ones }, evenly spaced. panels: { sides, foot, mid, top, low, high }: painted fields between the flat pillars, `low` from foot to mid, `high` up to `top` below the beams. Its inside is yours; the door's reveal is drawn `thick` deep.
export function room(b, { x, z0, z1, y, h, door, thick = 0.8, stone = STUCCO, trim = S.ivory, plinth = 0.7, course = 0.95, block = 2.3, pillar = 0.9, pillars = {}, out = 0.12, vary = 0.03, frame = {}, panels }) {
  const R = { x0: -x, x1: x, z0, z1 }, hole = door ? [[-door.half, door.half, 0, door.high]] : []
  for (const s of 'fblr') {
    const [m, l] = sideOf(R, s, y), holes = s === 'f' ? hole : []
    K.ashlar(b, m, -l, l, 0, h, stone, { holes, course, block, vary })
    const flat = range(pillars[s] || 0).map((i) => (-l + pillar / 2) + ((2 * l - pillar) * (i + 1)) / (pillars[s] + 1))
    if (panels && panels.sides.includes(s)) {
      const { foot = 0.95, mid = 2.6, top = 1, low, high, gap = 0.14 } = panels, at = [-l + pillar / 2, ...flat, l - pillar / 2]
      for (let i = 0; i < at.length - 1; i++) { const a = at[i] + pillar / 2 + gap, c = at[i + 1] - pillar / 2 - gap; pane(b, m, a, c, foot, mid, 0.03, low); pane(b, m, a, c, mid, h - top, 0.03, high); if (b.level === 2) pane(b, m, a, c, mid - 0.05, mid + 0.05, 0.045, trim) }
    }
    if (!b.level) { for (const u of flat) pane(b, m, u - pillar / 2, u + pillar / 2, plinth, h - 0.4, 0.04, trim); continue }
    for (const u of flat) { const w = pillar / 2, t = h - 0.75; bar(b, m, u, plinth, u, t, pillar, out, stone); b.quad(m(u - w, t, out), m(u + w, t, out), m(u + w + 0.08, h, out + 0.22), m(u - w - 0.08, h, out + 0.22), trim, 0.8, 0.8, 1, 1) }
    const spans = holes.length ? [[-l, -door.half], [door.half, l]] : [[-l, l]]
    for (const [a, c] of spans) mould(b, m, a, c, [[out, 0, 0.85], [out, plinth * 0.8], [0.02, plinth]], [trim, trim], { l: a === -l ? 1 : 0, r: c === l ? 1 : 0 })
    for (const e of SIDES) { // a flat pillar on each corner
      const u = e * (l - pillar / 2 + out / 2); pane(b, m, u - pillar / 2 - out / 2, u + pillar / 2 + out / 2, plinth, h - 0.75, out, stone); const w = e * (l - pillar), q = [m(w, plinth, 0), m(w, plinth, out), m(w, h - 0.75, out), m(w, h - 0.75, 0)]; b.quad(...(e > 0 ? q : q.reverse()), dim(stone, 0.85))
      b.quad(m(u - pillar / 2 - out / 2, h - 0.75, out), m(u + pillar / 2 + out / 2, h - 0.75, out), m(u + pillar / 2 + out / 2, h, out + 0.22), m(u - pillar / 2 - out / 2, h, out + 0.22), trim, 0.8, 0.8, 1, 1)
    }
  }
  if (door) K.doorway(b, faceTo(0, z1, 0, y), door.half, door.high, thick, { stone: trim, trim: stone, faces: 'f', ...frame })
}
// ---- one bronze door leaf, hinged at the origin and reaching along +x, w wide, h high, its face to +z. rows of sunk panels with a ring or a boss; plain back.
export function leaf(b, w, h, { rows = 3, bronze = S.bronze, dark = dim(bronze, 0.62), gold = 0xc08a3e, thick = 0.12, studs = true, ring = true } = {}) {
  const m = faceTo(w / 2, thick / 2), n = faceTo(w / 2, -thick / 2, pi)
  b.box(w / 2, 0, 0, w, h, thick, bronze, 'fblrt'); if (!b.level) return
  for (const [q, f] of [[m, 1], [n, 0]]) for (let i = 0; i < rows; i++) {
    const v0 = (h * i) / rows + 0.12, v1 = (h * (i + 1)) / rows - 0.12, u = w / 2 - 0.14
    pane(b, q, -u, u, v0, v1, 0.012, dark); if (b.level === 2) for (const [a, c, d, e] of [[-u, v0, u, v0], [-u, v1, u, v1], [-u, v0, -u, v1], [u, v0, u, v1]]) bar(b, q, a, c, d, e, 0.07, 0.04, gold)
    if (f && b.level === 2 && ring && i === floorOf(rows / 2)) { const c = (v0 + v1) / 2; K.on(b, q, 0, c, 0.02, () => { b.lathe([[0.16, 0], [0.13, 0.08], [0, 0.12]], 8, gold) }, 0); K.on(b, q, 0, c - 0.06, 0.1, () => { for (let k = 0; k < 8; k++) { const p = (k * tau) / 8, t = p + tau / 8; b.limb([sin(p) * 0.15, cos(p) * 0.15 - 0.12, 0], [sin(t) * 0.15, cos(t) * 0.15 - 0.12, 0], 0.022, 0.022, gold, 3, false) } }) }
  }
  if (studs && b.level === 2) for (let i = 0; i <= rows; i++) for (let k = 0; k < 5; k++) { const v = min(h - 0.06, max(0.06, (h * i) / rows)), u = -w / 2 + ((k + 0.5) * w) / 5; const c = 0.035; b.quad(m(u + c, v, 0.03), m(u, v + c, 0.03), m(u - c, v, 0.03), m(u, v - c, 0.03), gold) }
}
const floorOf = Math.floor
// ---- on the roof
// A sea god blowing a great curved horn, 1 tall, looking +z, rising out of the waves with one loop of his tail behind him (Macrobius: on Saturn's temple the tails were sunk out of sight). About 330 triangles; far 40.
export function triton(b, { metal = C.verdigris, horn = S.gilt, hair = dim(metal, 0.6), wave = metal } = {}) {
  const n = b.level === 2 ? 7 : 4, L = b.level, limb = (...q) => b.limb(...q, metal, L === 2 ? 5 : 3, false)
  const curve = [[0, 0.755, 0.1], [-0.03, 0.72, 0.25], [-0.07, 0.75, 0.4], [-0.1, 0.87, 0.48], [-0.12, 1.02, 0.46]], fat = [0.02, 0.03, 0.045, 0.065, 0.12]
  const trumpet = () => { const p = L === 2 ? [0, 1, 2, 3, 4] : [0, 2, 4]; for (let i = 0; i < p.length - 1; i++) b.limb(curve[p[i]], curve[p[i + 1]], fat[p[i]], fat[p[i + 1]], horn, L === 2 ? 6 : 3, !L || i === p.length - 2) }
  if (!L) { b.lathe([[0.2, 0], [0.1, 0.34], [0.17, 0.62], [0.05, 0.7]], 4, metal); b.lathe([[0.08, 0.7], [0.08, 0.82], [0, 0.87]], 4, hair); trumpet(); b.lathe([[0.07, 0], [0.12, 0.3], [0, 0.4]], 3, metal, 0, tau, pi); return }
  b.at(0, 0, 0, () => b.lathe([[0.17, 0.0, 0.7], [0.15, 0.16], [0.115, 0.34], [0.135, 0.42], [0.175, 0.58], [0.15, 0.65], [0.05, 0.69]], n, metal), 0, [1, 1, 0.72])
  for (let i = 0; i < 6; i++) { const a = (i * tau) / 6; b.at(sin(a) * 0.12, 0.33, cos(a) * 0.09, () => b.both(() => b.tri([-0.07, 0.05, 0], [0.07, 0.05, 0], [0, -0.13, 0.05], dim(wave, i % 2 ? 0.8 : 1.15))), a) } // fins round the hips
  b.limb([0, 0.67, 0], [0, 0.74, 0.01], 0.045, 0.04, metal, 4, false); b.blob(0, 0.79, 0.015, 0.066, 0.082, 0.075, metal, n)
  b.at(0, 0.81, -0.015, () => b.lathe([[0.085, -0.09, 0.7], [0.095, 0], [0.05, 0.07], [0, 0.08]], n, hair)); for (const s of SIDES) b.limb([s * 0.06, 0.78, -0.05], [s * 0.1, 0.62, -0.09], 0.045, 0.015, hair, 4, false); b.blob(0, 0.735, 0.07, 0.04, 0.045, 0.03, hair, 5)
  limb([-0.15, 0.62, 0], [-0.26, 0.55, 0.16], 0.052, 0.042); limb([-0.26, 0.55, 0.16], [-0.06, 0.71, 0.32], 0.04, 0.032); limb([0.15, 0.62, 0], [0.24, 0.5, 0.1], 0.052, 0.042); limb([0.24, 0.5, 0.1], [0.02, 0.7, 0.22], 0.04, 0.03); trumpet()
  const loop = [[0, 0.02, -0.12], [0.02, 0.26, -0.24], [0.04, 0.34, -0.38], [0.05, 0.22, -0.5], [0.05, -0.02, -0.56]]; for (let i = 0; i < 4; i++) b.limb(loop[i], loop[i + 1], 0.115 - i * 0.017, 0.098 - i * 0.017, i % 2 ? dim(metal, 0.85) : metal, L === 2 ? 6 : 4, false)
  if (L === 2) for (let i = 0; i < 9; i++) { const a = (i * tau) / 9; b.at(sin(a) * 0.17, 0, cos(a) * 0.15, () => b.both(() => { b.quad([-0.07, 0, 0], [0.07, 0, 0], [0.05, 0.1, 0.05], [-0.02, 0.14, 0.03], dim(wave, i % 2 ? 1.25 : 0.95)); b.tri([-0.02, 0.14, 0.03], [0.05, 0.1, 0.05], [0.07, 0.17, 0.1], [1.05, 1.02, 0.85]) }), a) } // waves
}
// A palm leaf on a stone block, w wide, h high, for the top or the corners of a gable.
export function acroterion(b, w, h, { stone = STUCCO, leafy = S.gilt } = {}) { b.box(0, -0.2, 0, w * 0.6, 0.5, 0.6, stone, 'fblrt'); b.at(0, 0.3, 0, () => (b.level === 2 ? b.palmette(w, h, 0.12, leafy, 7, true) : b.both(() => poly(b, faceTo(0, 0), [[-w * 0.2, 0], [w * 0.2, 0], [w * 0.5, h * 0.45], [0, h], [-w * 0.5, h * 0.45]], 0, leafy)))) }
// ---- added for Castor and for Concord
// The Corinthian column for long rows seen from afar: middle about 55 triangles, far 16. Same outline as K.column with the same h and r.
export function rowColumn(b, h, r, stone = STUCCO, white = stone, far = 4) { // far: 3 for the ones beside and behind, 12 triangles
  const { base, cap } = K.orderOf(h, r), t = r * K.SIZE.proportion.top, H = h - cap
  if (!b.level) { b.lathe([[r * 1.05, 0], [t, H]], far, stone, 0, tau, pi / 4); b.lathe([[t * 1.1, H, 0.75], [t * 2.0, h]], far, white, 0, tau, pi / 4); return }
  b.box(0, 0, 0, r * 2.6, base * 0.7, r * 2.6, white, 'fblrt'); b.lathe([[r, base * 0.7], [t, H]], 7, b.jit(stone, 0.03))
  b.lathe([[t * 1.1, H, 0.7], [t * 1.6, h - cap * 0.13]], 6, white); b.box(0, h - cap * 0.13, 0, t * 2.92, cap * 0.13, t * 2.92, white, 'fblrd')
}
// An eight-pointed star to be seen from both sides, r from its middle to a long point, standing in the x-y plane.
export function star(b, x, y, z, r, color = S.gilt, { points = 8, deep = r * 0.22, faces = SIDES } = {}) { // faces: [1] for one on a wall
  const n = b.level ? points * 2 : 8, P = (i) => { const a = (i * tau) / n, q = i % 2 ? r * 0.4 : r * (b.level && i % 4 ? 0.72 : 1); return [x + sin(a) * q, y + cos(a) * q, z] }
  for (const f of faces) for (let i = 0; i < n; i++) { const q = [[x, y, z + f * deep], P(i + 1), P(i)]; b.tri(...(f > 0 ? q : [q[0], q[2], q[1]]), i % 2 ? color : dim(color, 0.82)) }
}
// A bronze railing from p to q ([x, y, z], the feet), `high` tall: posts, two bars and crosses between; from afar posts and bars only.
export function fence(b, p, q, high = 0.95, { color = S.bronze, gold = S.gilt, gap = 1.25 } = {}) {
  const len = Math.hypot(q[0] - p[0], q[2] - p[2]), n = max(1, round(len / (b.level ? gap : gap * 2.4))), P = (t, v) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + v, p[2] + (q[2] - p[2]) * t], w = 0.045
  const strip = (t, s, v0, v1, c) => b.both(() => b.quad(P(t, v0), P(s, v1), P(s, v1 + 2 * w), P(t, v0 + 2 * w), c))
  strip(0, 1, high - 0.09, high - 0.09, gold); if (b.level) strip(0, 1, 0.12, 0.12, color)
  const dx = ((q[0] - p[0]) / len) * w, dz = ((q[2] - p[2]) / len) * w
  for (let i = 0; i <= n; i++) { const a = P(i / n, 0); if (b.level === 2) { b.box(a[0], a[1], a[2], 0.1, high + 0.04, 0.1, color, 'fblr'); b.at(a[0], a[1] + high + 0.02, a[2], () => b.lathe([[0.05, 0], [0.085, 0.07], [0, 0.17]], 5, gold)) } else b.both(() => b.quad([a[0] - dx * 1.4 - dz * 0, a[1], a[2] - dz * 1.4], [a[0] + dx * 1.4, a[1], a[2] + dz * 1.4], [a[0] + dx * 1.4, a[1] + high, a[2] + dz * 1.4], [a[0] - dx * 1.4, a[1] + high, a[2] - dz * 1.4], color)) }
  if (b.level === 2) for (let i = 0; i < n; i++) { strip((i + 0.04) / n, (i + 0.96) / n, 0.16, high - 0.18, color); strip((i + 0.04) / n, (i + 0.96) / n, high - 0.18, 0.16, color) }
}
// A pair of spread wings for a K.figure (1 tall): draw it in the figure's own frame. About 50 triangles, far 4.
export function wings(b, color = S.gilt) {
  for (const s of SIDES) b.at(s * 0.05, 0.74, -0.09, () => b.both(() => {
    if (b.level < 2) return b.quad([0, -0.1, 0], [0.34, -0.42, -0.1], [0.5, 0.2, -0.16], [0.06, 0.12, 0], color)
    const root = [0, 0.02, 0], wrist = [0.2, 0.26, -0.07]; b.limb(root, wrist, 0.05, 0.045, color, 4) // the arm of the wing, and from it seven broad feathers, each lapping over the next
    for (let i = 0; i < 7; i++) { const t = i / 6, a = 1.15 - t * 2.15, l = 0.5 - 0.2 * t, k = max(0, 1 - t * 1.15), c = [wrist[0] * k + 0.02, wrist[1] * k + 0.02 - 0.04 * t, -0.07 * k - 0.012 * i], T = [c[0] + cos(a) * l, c[1] + sin(a) * l, c[2] - 0.05], nx = -sin(a), ny = cos(a), W = 0.075, M = [c[0] + cos(a) * l * 0.72, c[1] + sin(a) * l * 0.72, c[2] - 0.035], tone = i % 2 ? color : dim(color, 0.8)
      b.quad([c[0] - nx * 0.045, c[1] - ny * 0.045, c[2]], [M[0] - nx * W, M[1] - ny * W, M[2]], [M[0] + nx * W, M[1] + ny * W, M[2]], [c[0] + nx * 0.045, c[1] + ny * 0.045, c[2]], tone); b.tri([M[0] - nx * W, M[1] - ny * W, M[2]], T, [M[0] + nx * W, M[1] + ny * W, M[2]], tone) }
  }), 0, [s, 1, 1])
}
// A townsman in the game's build, 1.97 tall, looking +z. pose: 'stand', 'speak' (one arm raised to the crowd), 'hold' (both hands before him), 'up' (one hand up, head back), 'staff'; sit: on something 0.46 high.
// toga: a colour for the big wrap over the tunic, or null; cloak the same for a short cloak. About 170 triangles, far 20.
export function person(b, { tunic = 0xc9a070, toga = null, cloak = null, flesh = 0xbc754f, hair = 0x2a1610, pose = 'stand', sit = false } = {}) {
  const over = toga || tunic
  if (!b.level) { b.box(0, sit ? 0.4 : 0, 0, 0.72, sit ? 1.05 : 1.5, 0.42, over, 'fblrt'); b.box(0, sit ? 1.45 : 1.5, 0, 0.5, 0.46, 0.42, flesh, 'fblrt'); return }
  const y = sit ? -0.08 : 0, L = b.level === 2, limb = (p, q, r, t, c) => b.limb(p, q, r, t, c, L ? 5 : 3, L), low = toga ? 0.12 : 0.5, n = L ? 8 : 6
  if (sit) for (const s of SIDES) { limb([s * 0.15, 0.56, 0], [s * 0.17, 0.55, 0.46], 0.14, 0.12, over); limb([s * 0.17, 0.5, 0.46], [s * 0.17, 0.05, 0.48], toga ? 0.12 : 0.08, toga ? 0.1 : 0.06, toga || flesh) } else if (!toga) for (const s of SIDES) limb([s * 0.16, 0.62, 0], [s * 0.17, 0.08, 0.02], 0.1, 0.075, flesh)
  for (const s of SIDES) b.box(s * 0.17, 0, sit ? 0.55 : 0.09, 0.17, 0.1, 0.38, 0x5a3322, 'fblrt')
  b.at(0, y, 0, () => {
    b.lathe(sit ? [[0.3, 0.52, 0.7], [0.33, 0.8], [0.38, 1.25], [0.27, 1.5], [0, 1.55]] : [[toga ? 0.36 : 0.4, low, 0.65], [0.34, 0.9], [0.39, 1.25], [0.27, 1.5], [0, 1.55]], n, toga ? [toga, toga, tunic, tunic] : tunic, 0, tau, pi / 8)
    if (toga) { b.limb([-0.3, 0.86, 0.2], [0.3, 1.42, 0.12], 0.11, 0.12, toga, L ? 5 : 3, false); b.limb([0.36, 1.42, -0.02], [0.4, 0.5, -0.04], 0.12, 0.15, dim(toga, 0.9), L ? 5 : 3) } else b.lathe([[0.36, 0.88], [0.36, 0.96]], 8, 0x5a3322, 0, tau, pi / 8)
    if (cloak) { b.both(() => b.quad([-0.46, 0.55, -0.34], [0.46, 0.55, -0.34], [0.38, 1.46, -0.22], [-0.38, 1.46, -0.22], cloak)); b.limb([-0.34, 1.42, 0.05], [0.3, 1.46, 0.12], 0.1, 0.09, cloak, 5, false) }
    b.at(0, 1.52, 0, () => { b.box(0, 0, 0.01, 0.48, 0.44, 0.42, flesh, 'fblr'); b.box(0, 0.26, 0, 0.52, 0.19, 0.47, hair, 'fblrt'); b.box(0, 0.04, -0.12, 0.52, 0.3, 0.24, hair, 'blr'); for (const s of SIDES) b.box(s * 0.11, 0.16, 0.22, 0.06, 0.08, 0.01, 0x2a1610, 'f') }, 0, 1, pose === 'up' ? -0.35 : 0)
    const down = (s) => limb([s * 0.38, 1.36, 0], [s * 0.43, 0.9, 0.12], 0.1, 0.075, flesh), fore = (s) => limb([s * 0.38, 1.34, 0.02], [s * 0.2, 1.02, 0.36], 0.09, 0.07, flesh)
    if (pose === 'speak') { limb([-0.36, 1.36, 0.02], [-0.6, 1.5, 0.3], 0.1, 0.08, flesh); limb([-0.6, 1.5, 0.3], [-0.68, 1.94, 0.42], 0.078, 0.065, flesh); fore(1) }
    else if (pose === 'up') { limb([-0.36, 1.38, 0.04], [-0.42, 1.95, 0.36], 0.095, 0.065, flesh); down(1) }
    else if (pose === 'hold') for (const s of SIDES) fore(s)
    else if (pose === 'staff') { limb([-0.38, 1.36, 0.02], [-0.5, 1.12, 0.3], 0.1, 0.075, flesh); b.limb([-0.5, -y, 0.32], [-0.5, 2.3, 0.32], 0.035, 0.035, C.wood, 5); b.blob(-0.5, 2.34, 0.32, 0.08, 0.1, 0.08, S.gilt, 6); down(1) }
    else for (const s of SIDES) down(s)
  })
}
// A small bronze door leaf of two sunk panels, hinged at the origin and reaching along +x: 16 triangles, 24 with a ring. For rows of strongrooms.
export function smallLeaf(b, w, h, { bronze = S.bronze, dark = dim(bronze, 0.62), gold = 0xc08a3e, thick = 0.07, ring = false } = {}) {
  const m = faceTo(w / 2, thick / 2); b.box(w / 2, 0, 0, w, h, thick, bronze, 'fblr'); if (!b.level) return
  for (const [v0, v1] of [[0.12, h * 0.47], [h * 0.53, h - 0.12]]) pane(b, m, 0.1 - w / 2, w / 2 - 0.1, v0, v1, 0.014, dark)
  if (b.level === 2) { pane(b, m, 0.04 - w / 2, w / 2 - 0.04, h * 0.485, h * 0.515, 0.02, gold); if (ring) { const c = m(0, h * 0.74, 0.02); b.at(...c, () => b.lathe([[0.1, 0], [0, 0.08]], 6, gold, 0, tau), 0, 1, pi / 2) } }
}
// A low row of upright leaves along both eaves of a roof: 3 triangles each, for near only. o: what `roof` takes.
export function eaveLeaves(b, { X, z0, z1, y, out }, { gap = 1.05, w = 0.34, h = 0.42, color = TILE[1] } = {}) {
  if (b.level < 2) return
  for (const s of SIDES) { const m = faceTo(s * (X + out * 0.97), (z0 + z1) / 2, (s * pi) / 2), len = z1 - z0 + 2 * out, n = round(len / gap); b.both(() => { for (let i = 0; i < n; i++) { const u = -len / 2 + ((i + 0.5) * len) / n; poly(b, m, [[u - w / 2, y + 0.06], [u + w / 2, y + 0.06], [u + w * 0.42, y + h * 0.7], [u, y + h], [u - w * 0.42, y + h * 0.7]], 0.02, b.jit(color, 0.06)) } }) }
}
