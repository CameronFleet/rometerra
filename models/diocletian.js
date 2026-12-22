// The Baths of Diocletian as dedicated in AD 305 or 306. Six pieces: `block` (the bath house: gabled roofs in three heights over big half-round windows), `front` (gate, outer wall and its halls towards the street),
// `sides` (the same along both sides), `back` (the great curve with its seats, two columned halls, two round halls with lead domes), `garden`, and `shut` (closed doors and the pool's court, until the rooms are there).
// All measures come from gallery/plan/diocletian.js. +z is the front (north-east). Halves are built once, for +x, and mirrored. Sources and guesses: sources/diocletian.md
import { P, dim, mix } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as W from '../kit/baths.js'
import * as V from '../kit/villa.js'
import { D, FRONT, SIDE, doorsOut, BACKDOOR, lawns, planes, cypresses, basins, bases, benches, lamps, players, watchers, curveCols, curvePoint, hallCols } from '../gallery/plan/diocletian.js'
const { STONE: S, faceTo, onto, under, pane, skin, slab, lamp, bar, range } = K
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round, hypot } = Math, SIDES = [1, -1], { G, F } = D, near = (b) => b.level === 2
const STUCCO = [1.2, 1.1, 0.86], WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GOLD = S.gilt, GLASS = 0x86bfc4, MORTAR = 0xe0b896, PURPLE = 0x6d2f45, LEAD = 0x8c99a6, LEAD2 = 0x7b8895, SAND = 0xe6c898, GRASS = 0x9bb268, DARK = 0x3a241c, TILE = 0xcf5935, GREEN = 0x4d7a68, RED = 0xa8402c
const HUES = [0xb0301f, 0x2b8290, 0xe0a13a, 0x7f8c3a, 0x6d2f45]
const half = (b, fn) => { for (const e of SIDES) b.at(0, 0, 0, () => fn(e), 0, [e, 1, 1]) }
const on = (b, m, u, v, h, fn, turn = 0, size = 1) => K.on(b, m, u, v, h, size === 1 ? fn : () => b.at(0, 0, 0, fn, 0, size), turn)
const lampAt = (b, x, y, z, power, halo, both = true) => { for (const e of both ? SIDES : [1]) lamp(b, e * x, y, z, power, halo) }
// ---------------------------------------------------------------- walls and roofs
// White stucco drawn as marble blocks on a grey foot, a moulding at the top.
function white(b, m, u0, u1, y1, { y0 = 0, holes = [], du = 5.4, dv = 2.4, foot = true, crown = 0.7, color = STUCCO } = {}) {
  const N = near(b), f = foot && N ? y0 + 1.1 : y0; if (foot && N) skin(b, m, u0, u1, y0, f, SHADE, { holes, du: 12, dv: 9, h: 0.08, vary: 0.02 })
  skin(b, m, u0, u1, f, y1, color, { holes, du: N ? du : 400, dv: N ? dv : 99, vary: N ? 0.035 : 0 })
  if (crown) N ? K.run(b, m, u0, u1, [[0, y1 - crown, 0.7], [0.2, y1 - crown * 0.6], [0.3, y1 - 0.15], [0.3, y1], [-0.2, y1 + 0.03]], [WHITE, PALE, WHITE, SHADE], { step: 40 }) : pane(b, m, u0, u1, y1 - crown * 0.8, y1 + 0.02, 0.12, WHITE)
}
const tiles = (b, map, len) => (near(b) ? K.ribRoof(b, map, len, { pitch: 2.8, rows: 1, rib: 0.42 }) : b.quad(map(0, 0, 0), map(1, 0, 0), map(1, 1, 0), map(0, 1, 0), TILE))
// The big half-round window with two uprights, the mark of these baths.
const eye = (b, m, r, spring, o = {}) => { if (near(b)) W.halfWindow(b, m, r, spring, { glass: GLASS, glow: 1.15, back: 0.05, n: 10, ...o }); else b.lit(1.0, () => { const s = o.squash || 1, h = (o.back || 0) + 0.12, Q = (a) => m(-cos(a) * r, spring + sin(a) * r * s, h); for (let i = 0; i < 4; i++) b.tri(m(0, spring, h), Q(((i + 1) * pi) / 4), Q((i * pi) / 4), GLASS) }) }
// A hall under a tiled roof with a gable at each end. wins: { 0: [r, spring], 1: [...] } half-round windows in the low and the high end. ends, long: which walls to draw ('0', '1').
function hall(b, x0, x1, z0, z1, y0, eave, ridge, along, { wins = {}, ends = '01', long = '01', over = 0.4 } = {}) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, z = along === 'z', w = z ? x1 - x0 : z1 - z0, l = z ? z1 - z0 : x1 - x0, hw = w / 2, hl = l / 2, N = near(b), o = over
  for (const s of [0, 1]) {
    const e = s ? 1 : -1, m = z ? faceTo(cx, s ? z1 : z0, s ? 0 : pi) : faceTo(s ? x1 : x0, cz, (e * pi) / 2), q = z ? faceTo(s ? x1 : x0, cz, (e * pi) / 2) : faceTo(cx, s ? z1 : z0, s ? 0 : pi)
    if (ends.includes(s)) { skin(b, m, -hw, hw, y0, eave, STUCCO, { du: N ? 8 : 400, dv: N ? 4 : 99, vary: N ? 0.03 : 0 }); b.tri(m(-hw, eave, 0), m(hw, eave, 0), m(0, ridge, 0), STUCCO); if (N) for (const t of SIDES) bar(b, m, t * (hw + o), eave - 0.18, 0, ridge + 0.12, 0.46, 0.4, WHITE); if (wins[s]) eye(b, m, ...wins[s]) }
    if (long.includes(s)) { skin(b, q, -hl, hl, y0, eave, STUCCO, { du: N ? 9 : 400, dv: N ? 4 : 99, vary: N ? 0.03 : 0 }); if (N) pane(b, q, -hl, hl, eave - 0.5, eave, 0.14, WHITE) }
    const L = l + 2 * o; tiles(b, (u, t, h) => q(-L / 2 + L * u, eave - 0.12 + (ridge - eave + 0.12) * t + h, o * (1 - t) - hw * t), L)
  }
}
// A gable across a longer roof: its wall w either side of the middle, its little roof running back until it meets the big one.
function gable(b, m, w, y0, eave, peak, deep, win) {
  const N = near(b), t = 0.12; pane(b, m, -w, w, y0, eave, t, STUCCO); b.tri(m(-w, eave, t), m(w, eave, t), m(0, peak, t), STUCCO); if (win) eye(b, m, win[0], win[1], { back: 0.17, squash: win[2] || 1 })
  for (const s of SIDES) { const o = 0.4, p = [m(s * (w + o), eave - 0.2, 0.55), m(0, peak + 0.08, 0.55), m(0, peak + 0.08, -deep), m(s * (w + o), eave - 0.2, -0.3)]; b.quad(...(s > 0 ? p : [...p].reverse()), N ? b.jit(TILE, 0.05) : TILE); if (!N) continue; bar(b, m, s * (w + o), eave - 0.24, 0, peak + 0.06, 0.5, 0.5, WHITE); for (let j = 0; j < 4; j++) { const f = (j + 0.5) / 4.3, A = m(s * (w + o) * (1 - f), eave - 0.1 + (peak + 0.18 - eave) * f, 0.5), B = m(s * (w + o) * (1 - f), eave - 0.1 + (peak + 0.18 - eave) * f, -0.3 - (deep - 0.3) * f); b.limb(A, B, 0.15, 0.15, 0xe37c47, 3, false) } }
}
// Part of a round wall seen from outside, y0 to y1, angles a0 to a1 round yaw; and a half cone of tiles over it.
const roundWall = (b, x, z, yaw, r, a, y0, y1, color, o = {}) => skin(b, K.arcOut(x, z, r, yaw), -a * r, a * r, y0, y1, color, { du: near(b) ? (2 * a * r) / (o.n || 10) : (2 * a * r) / (o.far || 3), dv: near(b) ? o.dv || 2.2 : 99, vary: near(b) ? 0.03 : 0, h: o.h || 0 })
function halfCone(b, x, z, yaw, r, y, rise, a = pi / 2) { const N = near(b), n = N ? 11 : 3, P1 = (k, q, v) => { const t = yaw - a + (2 * a * k) / n; return [x + sin(t) * q, v, z + cos(t) * q] }; for (let i = 0; i < n; i++) { b.tri(P1(i, r, y), P1(i + 1, r, y), [x, y + rise, z], N ? b.jit([0xe37c47, 0xc55230, 0xcf5935, 0xd9683c][(i * 3) % 4], 0.05) : TILE); if (N) b.limb([...P1(i + 0.5, r, y + 0.06)], [x + sin(yaw) * 0.1, y + rise + 0.05, z + cos(yaw) * 0.1], 0.2, 0.06, 0xe37c47, 3, false) } }
// ---------------------------------------------------------------- what stands out of the outer wall. Local axes: the wall's outer face is z = 0, +z points out of the baths.
function exedra(b, r, hue, who) { // a half-round hall, open to the garden through its columns
  const N = near(b), top = 6.9, ri = r - 0.8, y = G + 0.1625, fl = 0.02
  roundWall(b, 0, 0, 0, r, pi / 2, N ? 1.1 : 0, top, STUCCO); if (N) { roundWall(b, 0, 0, 0, r, pi / 2, 0, 1.1, SHADE, { h: 0.08 }); K.run(b, K.arcOut(0, 0, r, 0), (-pi / 2) * r, (pi / 2) * r, [[0, top - 0.6, 0.7], [0.3, top - 0.2], [0.3, top], [-0.2, top + 0.02]], [WHITE, PALE, SHADE], { step: 2.8 }) }
  else roundWall(b, 0, 0, 0, r, pi / 2, top - 0.5, top, WHITE, { h: 0.1 })
  halfCone(b, 0, -0.6, 0, r + 0.5, top + 0.02, 3.1)
  const m = faceTo(0, -1, pi); // the open side
  pane(b, m, -r, r, 5.55, top, 0, PALE); b.tri(m(-r - 0.4, top, 0.05), m(r + 0.4, top, 0.05), m(0, top + 3.1, 0.05), STUCCO)
  if (!N) { pane(b, m, -ri, ri, y, 5.55, 0.02, 0xb98a6c); return }
  for (const s of SIDES) bar(b, m, s * (r + 0.4), top - 0.1, 0, top + 3.15, 0.45, 0.4, WHITE); const [g0, g1] = [HUES[hue % 5], HUES[(hue + 1) % 5]]; b.quad(m(-1.1, top + 0.9, 0.09), m(0, top + 0.5, 0.09), m(1.1, top + 0.9, 0.09), m(0, top + 1.9, 0.09), g0)
  bar(b, m, -r, 5.7, r, 5.7, 0.34, 0.16, WHITE); pane(b, m, -r, r, 6.1, 6.7, 0.04, g0); bar(b, m, -r, 6.82, r, 6.82, 0.18, 0.3, WHITE); b.box(0, 5.5, -0.75, 2 * r, 0.06, 0.5, SHADE, 'd')
  for (const s of SIDES) { b.box(s * (r - 0.35), 0, -0.5, 0.9, 5.55, 1, STUCCO, 'fblr') }
  const w = K.arcIn(0, 0, ri, pi), L = (pi / 2) * ri; for (const [v0, v1, c] of [[y, 1.5, g0], [1.5, 4.3, PALE], [4.3, 4.6, g1], [4.6, 6.6, 0xf0dcb4]]) skin(b, w, -L, L, v0, v1, c, { du: (2 * L) / 10, dv: 9, vary: 0.02 })
  for (let i = 0; i < 10; i++) { const q = (k) => { const a = -pi / 2 + (pi * k) / 10; return [sin(a) * ri, cos(a) * ri] }, [a, c] = [q(i), q(i + 1)]; b.tri([a[0], y + fl, a[1]], [c[0], y + fl, c[1]], [0, y + fl, 0], b.jit(i % 2 ? 0xe6d3b0 : 0xd8b48c, 0.03)); b.tri([c[0], 6.6, c[1]], [a[0], 6.6, a[1]], [0, 6.6, 0], 0x9a6a48); if (i % 9 && i !== 4 && i !== 5) { const M = w; K.framed(b, M, -L + (i + 0.16) * (2 * L / 10), -L + (i + 0.84) * (2 * L / 10), 1.9, 3.9, g1, 0xf2dfba, { t: 0.14, h: 0.02 }) } }
  slab(b, -ri, ri, -1.4, 0, y + fl, 0xe6d3b0); b.box(0, 0, -1.45, 2 * ri, y + fl, 0.1, WHITE, 'bt'); slab(b, -ri, ri, -0.98, 0, 6.58, 0x9a6a48)
  for (const s of SIDES) for (const k of [0.36, 0.73]) b.at(s * k * ri, y, -0.5, () => W.slimCol(b, { h: 5.35, r: 0.33, shaft: k < 0.5 ? S.giallo : S.pavonazzetto }))
  for (let i = 1; i < 9; i++) if (i < 3 || i > 5) { const a = -pi / 2 + ((i + 0.5) * pi) / 10; b.at(sin(a) * (ri - 0.45), y, cos(a) * (ri - 0.45), () => b.box(0, 0, 0, 1.7, 0.48, 0.55, WHITE, 'bt'), a) }
  b.at(0, y, ri - 1.1, () => { K.pedestal(b, 1.3, 1.2, 1.1, { stone: g0 }); b.at(0, 1.2, 0, () => W.doll(b, who, { stone: WHITE, robe: PALE, cloak: g1 }), 0, 2.5) }, pi)
}
function room(b, w, d, hue, side) { // an oblong hall: plain and white to the street, a painted door to the garden
  const N = near(b), top = 6.7, ridge = 9.2, m = faceTo(0, -1, pi), f = faceTo(0, d, 0); hall(b, -w, w, -1, d, 0, top, ridge, 'z', { over: 0.35 })
  if (!N) { pane(b, m, -1.4, 1.4, G, 4.6, 0.05, 0x5a3420); return }
  for (const s of [f, faceTo(w, (d - 1) / 2, pi / 2), faceTo(-w, (d - 1) / 2, -pi / 2)]) skin(b, s, s === f ? -w : -(d + 1) / 2, s === f ? w : (d + 1) / 2, 0, 1.1, SHADE, { du: 9, h: 0.08 })
  W.archWindow(b, f, 0, min(2.2, w * 0.8), 3.4, 6.0, { glass: GLASS, light: true }); if (w > 4) for (const s of SIDES) W.nook(b, (u, v, h) => f(u, v, h + 0.4), s * w * 0.62, 1.5, 1.2, 2.6, 0.38, { back: HUES[hue % 5], side: PALE })
  b.box(0, 0, -1.4, 4.4, G + 0.1625, 1, WHITE, 'blrt'); W.leaves(b, (u, v, h) => m(u, v + G + 0.1625, h + 0.04), 1.4, 4.1); for (const s of SIDES) { bar(b, m, s * 1.6, G, s * 1.6, 4.5, 0.4, 0.2, WHITE); pane(b, m, s > 0 ? 2.1 : -w + 0.3, s > 0 ? w - 0.3 : -2.1, G, 1.4, 0.03, HUES[hue % 5]) } bar(b, m, -2.1, 4.62, 2.1, 4.62, 0.5, 0.3, WHITE)
}
// Straight pieces of a wall between the halls standing on it: list of [kind, where, half width].
const runs = (list, from, to) => { let a = from; const out = []; for (const [, u, w] of [...list].sort((p, q) => p[1] - q[1])) { if (u - w > a + 0.05) out.push([a, u - w]); a = max(a, u + w) } if (to > a + 0.05) out.push([a, to]); return out }
function straight(b, m, a, c, turn) { // the plain outer wall: m looks out, its inner face is a metre behind
  const T = D.wall.top, N = near(b), q = (u, v, h) => m(-u, v, -1 - h); white(b, m, a, c, T, { crown: 0.5, du: 4 }); white(b, q, -c, -a, T, { crown: 0.5, du: 4, y0: 0 }); b.quad(m(a, T + 0.02, 0.3), m(c, T + 0.02, 0.3), m(c, T + 0.02, -1.3), m(a, T + 0.02, -1.3), N ? 0xc55230 : TILE)
  if (!N) return; const n = max(1, round((c - a) / 6)); for (let i = 0; i <= n; i++) { const u = a + 0.4 + ((c - a - 0.8) * i) / n; for (const [k, s] of [[m, 1], [q, -1]]) { pane(b, k, s * u - 0.36, s * u + 0.36, 1.1, T - 0.5, 0.13, WHITE) } if (i < n) { const l = u + 1.0, r = u + (c - a - 0.8) / n - 1.0; if (r - l > 1.4) pane(b, q, -r, -l, 1.5, 4.7, 0.03, turn % 2 ? 0xe7c7a4 : 0xd9c7a6) } }
}
// ---------------------------------------------------------------- FRONT
function front(b) {
  const Z = D.wall.z, m = faceTo(0, Z, 0), N = near(b), Q = D.gate, w = Q.x, h1 = Q.half, cz = (Q.z0 + Q.z1) / 2, d = Q.z1 - Q.z0, sp = 2.2
  half(b, (e) => {
    for (const [a, c] of runs(FRONT, Q.x, D.wall.x)) straight(b, m, a, c, 0)
    FRONT.forEach(([k, u, ww, dd], i) => b.at(u, 0, Z, () => (k === 'round' ? exedra(b, ww, i + (e > 0 ? 0 : 2), ['toga', 'hero', 'lady'][(i + (e > 0 ? 0 : 1)) % 3]) : room(b, ww, dd, i))))
    if (N) for (const x of [20, 30]) { b.at(x, 0, Z + 0.95, () => { b.box(0, 0, 0, 2.6, 0.5, 0.6, WHITE, 'fblrt') }) }
  })
  // the great gate: kept low, so that the three gables of the cold hall show over it from the street. One arch between four columns of purple stone, the name over it, the four rulers on top
  const y1 = 5.6
  for (const [s, z, yaw] of [[1, Q.z1, 0], [-1, Q.z0, pi]]) {
    const g = faceTo(0, z, yaw)
    if (N) { for (const e of SIDES) skin(b, g, e > 0 ? h1 : -w, e > 0 ? w : -h1, 0, sp, STUCCO, { du: 2.4, dv: 1.5 }); K.overArch(b, g, h1, sp, w, y1, STUCCO, { n: 12 }); W.ringStones(b, g, h1, 0.4, sp, WHITE, { n: 13, other: PURPLE, h: 0.1 }) }
    else { pane(b, g, -w, w, 0, y1, 0, STUCCO); pane(b, g, -h1, h1, 0, sp + 1.3, 0.06, DARK); b.tri(g(-h1, sp + 1.3, 0.06), g(h1, sp + 1.3, 0.06), g(0, sp + 2.3, 0.06), DARK) }
    for (const e of SIDES) for (const u of [3.75, 6.5]) on(b, g, e * u, 0, 0.62, () => { if (N) { b.box(0, 0, 0, 1.05, 0.9, 1.05, WHITE, 'fblrt'); b.at(0, 0.9, 0, () => W.slimCol(b, { h: 4.05, r: 0.33, shaft: S.porphyry })) } else b.box(0, 0, 0, 0.8, 4.95, 0.7, S.porphyry, 'flr') })
    if (N) { K.run(b, g, -w - 0.25, w + 0.25, [[0.1, 4.92, 0.7], [1.15, 4.95, 0.75], [1.15, 5.25], [1.35, 5.38], [1.35, 5.55], [0.1, 5.6]], [SHADE, PALE, WHITE, SHADE, WHITE], { step: 9, ends: 'lr' }) } else b.box(0, 4.95, s > 0 ? z + 0.6 : z - 0.6, 2 * w + 0.4, 0.65, 1.2, WHITE, 'fblrt')
    pane(b, g, -w, w, 5.55, Q.top, 0.1, PURPLE); if (N) { for (const v of [5.72, Q.top - 0.12]) bar(b, g, -w + 0.3, v, w - 0.3, v, 0.08, 0.15, GOLD, 0.1); for (const e of SIDES) bar(b, g, e * (w - 0.3), 5.7, e * (w - 0.3), Q.top - 0.1, 0.08, 0.15, GOLD, 0.1) }
    s > 0 ? K.letters(b, g, 'THERMAE·DIOCLETIANAE', 0, 5.93, 0.84, 13.0, { h: 0.12, thick: 0.15 }) : K.letters(b, g, 'SALVOM·LAVISSE', 0, 5.93, 0.84, 9.6, { h: 0.12, thick: 0.15 })
  }
  for (const e of SIDES) { const q = faceTo(e * w, cz, (e * pi) / 2); skin(b, q, -d / 2, d / 2, 0, Q.top, STUCCO, { du: 3, dv: 2.4, vary: N ? 0.03 : 0 }); pane(b, q, -d / 2, d / 2, 5.55, Q.top, 0.03, PURPLE) }
  b.box(0, Q.top, cz, 2 * w + 0.7, 0.32, d + 0.7, WHITE, 'fblrtd')
  if (N) { K.archWay(b, (u, v, h) => faceTo(0, Q.z1, 0)(u, v, h), h1, sp, d, STUCCO, 0xe9c9a0, 12); slab(b, -h1, h1, Q.z0 - 0.4, Q.z1 - 0.6, G + 0.01, 0xe2cba6); b.box(0, 0, Q.z1 - 0.65, 2 * h1, G + 0.01, 0.1, WHITE, 'f'); for (const e of SIDES) for (let i = 0; i < 3; i++) K.framed(b, faceTo(e * h1, 93.4 + i * 1.75, (-e * pi) / 2), -0.68, 0.68, 0.5, 2.1, GOLD, i % 2 ? PURPLE : GREEN, { t: 0.09, h: 0.02 }) ; for (let i = 0; i < 4; i++) b.at(0, sp + h1 - 0.06, 93.2 + i * 1.3, () => b.quad([-0.3, 0, 0], [0, 0, -0.3], [0.3, 0, 0], [0, 0, 0.3], GOLD)) }
  // Diocletian, Maximian, Constantius, Galerius, each pair arm in arm
  const y = Q.top + 0.32; for (const e of SIDES) for (const s of [-1, 1]) b.at(e * 3.9 + s * 0.62, y, cz + 0.6, () => (N ? K.figure(b, 'general', { stone: 0xb98a4e, robe: 0xc99a58, cloak: s * e > 0 ? S.porphyry : 0xd9b06a, spear: false, fine: 0 }) : b.lathe([[0.19, 0], [0.2, 0.75], [0, 1]], 3, 0xb98a4e)), 0, 2.7); if (N) for (const e of SIDES) b.box(e * 3.9, y - 0.02, cz + 0.6, 3, 0.2, 1.4, S.porphyry, 'fblrt')
  lampAt(b, 2.9, 3.2, Q.z1 + 0.7, 7, 0.9); lamp(b, 0, 3.6, cz, 9, 0.8); lampAt(b, 5.6, 6.2, Q.z1 + 2.4, 8, 0.3); if (N) half(b, () => { torch(b, 2.95, 2.6, Q.z1, 0); torch(b, 2.95, 2.6, Q.z0, pi) })
}
const torch = (b, x, y, z, yaw) => b.at(x, y, z, () => { b.box(0, -0.1, 0.16, 0.06, 0.07, 0.32, S.bronze, 'flrtd'); b.at(0, 0, 0.32, () => { b.lathe([[0.05, -0.12], [0.17, 0.02], [0, 0.06]], 6, S.bronze); b.lit(1.6, () => b.lathe([[0.1, 0.04], [0.12, 0.18], [0, 0.44]], 4, [0xff9a3c, 0xffd27a])) }) }, yaw)
// ---------------------------------------------------------------- SIDES
function sides(b) {
  const X = D.wall.x, m = faceTo(X, 0, pi / 2), N = near(b), Q = D.side // on m, u runs to -z
  half(b, (e) => {
    const flip = SIDE.map(([k, z, w, d]) => [k, -z, w, d]); for (const [a, c] of [...runs(flip.filter((q) => q[1] < 0), -D.wall.z, -Q.z), ...runs(flip.filter((q) => q[1] > 0), Q.z, 70.2)]) straight(b, m, a, c, 1)
    SIDE.forEach(([k, z, w, d], i) => b.at(X, 0, z, () => (k === 'round' ? exedra(b, w, i + (e > 0 ? 1 : 3), i > 2 ? 'king' : 'lady') : room(b, w, d, i + 1)), pi / 2))
    // the side gate: an arch under a gable
    const h1 = Q.half, w = Q.z, sp = 2.7, x0 = X - 3, x1 = X + 2.6
    for (const [x, yaw] of [[x1, pi / 2], [x0, -pi / 2]]) { const g = faceTo(x, 0, yaw); if (N) { for (const s of SIDES) skin(b, g, s > 0 ? h1 : -w, s > 0 ? w : -h1, 0, sp, STUCCO, { du: 3, dv: 1.6 }); K.overArch(b, g, h1, sp, w, 7.2, STUCCO, { n: 10 }); W.ringStones(b, g, h1, 0.5, sp, WHITE, { n: 11, other: RED, h: 0.09 }); for (const s of SIDES) { pane(b, g, s * 4.1 - 0.4, s * 4.1 + 0.4, 0, 6.6, 0.14, S.pavonazzetto) } bar(b, g, -w, 6.75, w, 6.75, 0.4, 0.25, WHITE); } else { pane(b, g, -w, w, 0, 7.2, 0, STUCCO); pane(b, g, -h1, h1, 0, 4.4, 0.05, DARK) } }
    hall(b, x0, x1, -w, w, 0, 7.2, 10.2, 'x', { ends: '', long: '01' }); for (const [x, yaw] of [[x1, pi / 2], [x0, -pi / 2]]) { const g = faceTo(x, 0, yaw); b.tri(g(-w, 7.2, 0), g(w, 7.2, 0), g(0, 10.2, 0), STUCCO); if (N) for (const s of SIDES) bar(b, g, s * (w + 0.4), 7.05, 0, 10.35, 0.46, 0.4, WHITE) }
    if (N) { K.archWay(b, faceTo(x1, 0, pi / 2), h1, sp, x1 - x0, PALE, 0xe9c9a0, 10); slab(b, x0 - 0.3, 104.2, -h1, h1, G + 0.01, 0xe2cba6); b.box(104.15, 0, 0, 0.1, G + 0.01, 2 * h1, WHITE, 'r') }
  })
  lampAt(b, x1Lamp, 3.6, 0, 8, 0.9)
}
const x1Lamp = 102.4
// ---------------------------------------------------------------- BACK: the great curve, the columned halls, the round halls
function back(b) {
  const N = near(b), C = D.curve, top = 9, n = N ? 24 : 7, at = (k) => (k / n) * 2 * C.a - C.a, P1 = (a, r, y) => [r * sin(a), y, C.z - r * cos(a)], quad = (a, c, r0, y0, r1, y1, col, ...k) => b.quad(P1(a, r0, y0), P1(c, r0, y0), P1(c, r1, y1), P1(a, r1, y1), col, ...k) // seen from inside or above when r grows with y
  for (let i = 0; i < n; i++) {
    const a = at(i), c = at(i + 1), o = (r, y0, y1, col) => b.quad(P1(c, r, y0), P1(a, r, y0), P1(a, r, y1), P1(c, r, y1), N ? b.jit(col, 0.03) : col)
    o(C.out, N ? 1.1 : 0, N ? 4.4 : top - 0.5, STUCCO); if (N) { o(C.out + 0.08, 0, 1.1, SHADE); o(C.out, 4.4, top - 0.5, STUCCO); o(C.out + 0.12, 4.4, 4.8, WHITE) } o(C.out + 0.25, top - 0.5, top, WHITE)
    if (N) { const y = (a + c) / 2, p = P1(y, C.out, 0); b.at(p[0], 0, p[2], () => { const f = (u, v, h) => [u, v, h]; if (i % 2) W.archWindow(b, f, 0, 1.9, 5.4, 7.9, { glass: GLASS, light: true }); else W.nook(b, (u, v, h) => [u, v, h + 0.35], 0, 1.6, 1.6, 2.4, 0.33, { back: HUES[(i / 2) % 5], side: PALE }) }, pi - y); const e = P1(a, C.out + 0.16, 0); b.at(e[0], 0, e[2], () => b.box(0, 0, 0, 0.8, top - 0.5, 0.4, WHITE, 'flr'), pi - a) }
    // the covered walk: back wall, roof, ceiling, floor
    quad(a, c, C.wall, C.floor, C.wall, 6.9, i % 2 ? 0xd98a5a : 0xe6b878); if (N) { quad(a, c, C.wall - 0.03, C.floor, C.wall - 0.03, C.floor + 1.1, PURPLE); quad(a, c, C.wall - 0.04, 6.0, C.wall - 0.04, 6.3, GOLD); const m = K.arcIn(0, C.z, C.wall - 0.02, 0), l = (c - a) * C.wall, u = -((a + c) / 2) * C.wall; K.framed(b, (p, v, h) => m(u + p, v, h), -l * 0.34, l * 0.34, C.floor + 1.5, 5.6, i % 2 ? 0xf2dfba : RED, i % 2 ? GREEN : 0xf0dcb4, { t: 0.16, h: 0.02 }); b.quad(P1(a, C.wall, 6.9), P1(c, C.wall, 6.9), P1(c, C.cols - 0.5, 6.4), P1(a, C.cols - 0.5, 6.4), 0x9a6a48) }
    quad(a, c, C.seat - 0.1, C.floor, C.wall, C.floor, N ? b.jit(0xe2cba6, 0.03) : 0xe2cba6)
    if (N) { const d = b.jit(TILE, 0.07); quad(a, c, C.cols - 0.75, 6.75, C.out - 0.1, top + 0.35, d); const q = at(i + 0.5); for (const t of [a, q]) b.limb(P1(t, C.cols - 0.75, 6.85), P1(t, C.out - 0.1, top + 0.45), 0.17, 0.17, 0xe37c47, 3, false) } else quad(a, c, C.cols - 0.75, 6.75, C.out - 0.1, top + 0.35, i % 2 ? TILE : 0xc55230)
    b.quad(P1(c, C.out + 0.25, top), P1(a, C.out + 0.25, top), P1(a, C.out - 0.1, top + 0.36), P1(c, C.out - 0.1, top + 0.36), TILE)
    quad(a, c, C.cols - 0.55, N ? 6.0 : 5.9, C.cols - 0.55, 6.75, WHITE); if (N) { quad(a, c, C.cols - 0.57, 6.3, C.cols - 0.57, 6.55, PURPLE); b.quad(P1(a, C.cols + 0.4, 6.0), P1(c, C.cols + 0.4, 6.0), P1(c, C.cols - 0.55, 6.0), P1(a, C.cols - 0.55, 6.0), SHADE) }
    // the seats
    if (N) for (let j = 0; j < C.rows; j++) { const r = C.seat - (C.rows - j) * C.t, y0 = G + j * C.h; quad(a, c, r, y0 - (j ? 0 : 0.1), r, y0 + C.h, dim(PALE, 0.86)); quad(a, c, r, y0 + C.h, r + C.t, y0 + C.h, b.jit(i % 5 === 2 ? 0xd8c4a0 : WHITE, 0.03)) } else quad(a, c, C.seat - C.rows * C.t, G, C.seat, C.floor, 0xe9dcc0)
  }
  for (const a of N ? curveCols : curveCols.filter((_, i) => i % 3 === 1)) { const p = P1(a, C.cols, C.floor); b.at(...p, () => (N ? W.post(b, 6.0 - C.floor, 0.32, S.pavonazzetto) : b.box(0, 0, 0, 0.6, 6 - C.floor, 0.6, S.pavonazzetto, 'f')), -a) }
  for (const s of SIDES) { const m = (u, v, h) => { const p = P1(s * C.a, C.out - u, v); return [p[0], v, p[2] + h] }; const q = [[C.out - (C.seat - C.rows * C.t), G], [0, G], [0, top], [C.out - C.cols + 0.75, 6.75], [C.out - C.cols + 0.75, C.floor]].map(([u, v]) => m(u, v, 0)); for (const t of [[0, 1, 4], [1, 2, 3], [1, 3, 4]]) { b.tri(...t.map((i) => q[i]), STUCCO); b.tri(...t.map((i) => q[i]).reverse(), STUCCO) } }
  if (N) for (const [a, k] of watchers) { const p = P1(a, C.seat - (C.rows - k + 0.55) * C.t, G + k * C.h); W.bather(b, ...p, -a, { pose: 'sit', dress: 'tunic', c: HUES[(k * 7 + round(a * 20) + 50) % 5], seed: k }) }
  half(b, () => {
    const [h0, h1] = D.back.hall, z0 = D.back.z0, z1 = D.back.z1, y = G + 0.1625, top2 = 7.2, bk = faceTo((42.4 + 77.7) / 2, z0, pi), L = (77.7 - 42.4) / 2
    white(b, bk, -L, L, 8.2, { crown: 0.6 }); if (N) for (let i = 0; i < 7; i++) W.archWindow(b, bk, -14 + i * 4.7, 1.7, 4.6, 6.9, { glass: GLASS, light: true })
    for (const [a, c] of [[42.4, h0], [h1, 77.7]]) b.box((a + c) / 2, 0, -78.95, c - a, 8.2, 16.7, STUCCO, N ? 'flrt' : 'frt') // the walls at both ends
    // the columned hall: walks round a little court, books in the back wall
    slab(b, h0, h1, z0 + 0.6, z1, y, 0xe2cba6); b.box(62, 0, z1 + 0.05, h1 - h0, y, 0.1, WHITE, 'f')
    const fr = faceTo(62, -71.4, 0), len = (h1 - h0) / 2, inn = faceTo(62, z0 + 0.9, 0); pane(b, inn, -len, len, y, 7.8, 0, N ? PALE : 0xcfae88); pane(b, fr, -len, len, 5.7, top2, 0.12, WHITE)
    const roofs = [[(u, t, h) => [h0 + (h1 - h0) * u, 6.95 + 1.7 * (1 - abs(1 - 2 * t)) * 0 + 1.6 * t + h, -70.2 - 2.7 * t], h1 - h0], [(u, t, h) => [h1 - (h1 - h0) * u, 6.95 + 1.6 * t + h, -75.6 + 2.7 * t], h1 - h0], [(u, t, h) => [h0 + (h1 - h0) * u, 6.7 + 1.7 * t + h, -80.2 - 7.2 * t], h1 - h0]]; for (const [f, l] of roofs) tiles(b, f, l)
    if (N) {
      for (const x of hallCols) { b.at(x, y, -72, () => W.slimCol(b, { h: 5.55, r: 0.36, shaft: S.cipollino })); b.at(x, y, -83.2, () => W.post(b, 6.3, 0.3, S.giallo)) } pane(b, fr, -len, len, 6.2, 6.7, 0.15, GREEN); bar(b, fr, -len, 7.05, len, 7.05, 0.26, 0.4, WHITE)
      b.box(62, 5.7, -75.4, h1 - h0, 1.35, 0.3, PALE, 'fbd'); b.box(62, 5.7, -80.4, h1 - h0, 1.1, 0.3, PALE, 'fbd'); b.box(62, 5.62, -71.8, h1 - h0, 0.08, 1.0, SHADE, 'd'); for (const [z, d] of [[-73.4, 4], [-83.8, 6.8]]) slab2(b, h0, h1, z - d / 2, z + d / 2, 6.9, 0x9a6a48)
      for (let i = 0; i < 6; i++) { const u = -10.25 + i * 4.1; W.nook(b, (p, v, h) => inn(p, v, h + 0.5), u, y + 0.9, 2.4, 3.2, 0.46, { back: 0x6b3f28, side: 0x8a5a38, t: 0.18 }); for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) b.box(62 + u - 0.8 + j * 0.53, y + 1.0 + k * 1.05, z0 + 1.12, 0.4, 0.5 + 0.12 * ((i + j + k) % 3), 0.2, [0xe9d3a0, 0xd9b478, 0xb0543a, 0xf0e2be][(i * 3 + j + k * 2) % 4], 'ft') }
      W.sunkPool(b, [56.2, 67.8, -79.6, -75.6], { y, up: 0.4, waves: 6 }); for (const x of [51.6, 72.4]) b.at(x, y, -77.7, () => { K.pedestal(b, 1.2, 1.3, 1.2, { stone: S.porphyry }); b.at(0, 1.3, 0, () => W.doll(b, x > 60 ? 'king' : 'lady', { robe: PALE, cloak: GREEN }), 0, 2.4) })
      W.bather(b, 57.6, y, -72.8, 2.6, { pose: 'stand', dress: 'tunic', c: 0xe0a13a, seed: 5 })
    }
    // the back way: an arch each side, a flat roof
    const bx = D.back.way, H = D.back.half; for (const [z, yaw] of [[z0, pi], [z1, 0]]) { const g = faceTo(bx, z, yaw); if (N) { K.overArch(b, g, H, 2.6, yaw ? H + 0.02 : H + 0.02, 6.2, STUCCO, { n: 10 }); W.ringStones(b, g, H, 0.45, 2.6, WHITE, { n: 9, other: RED, h: 0.08 }) } else pane(b, g, -H, H, 0, 4.4, 0.05, DARK) }
    if (N) { K.archWay(b, faceTo(bx, z1, 0), H, 2.6, z1 - z0, PALE, 0xe9c9a0, 10); slab(b, bx - H, bx + H, -87.5, z1, G + 0.01, 0xe2cba6) } const lk = (z, yaw) => faceTo(86.4, z, yaw); for (const [z, yaw] of [[z0, pi], [z1, 0]]) { white(b, lk(z, yaw), yaw ? -4.4 : -4.1, yaw ? 4.1 : 4.4, 8.2, { crown: 0.6 }); pane(b, faceTo(bx, z, yaw), -H - 0.05, H + 0.05, N ? 6.2 : 4.4, 8.2, 0, STUCCO); if (N) pane(b, faceTo(bx, z, yaw), -H, H, 7.6, 8.2, 0.2, WHITE) } slab(b, 76.5, 92, z0, z1, 8.2, MORTAR)
    roundHall(b)
  })
  lampAt(b, 80, 3.6, -79, 7, 0.8); lampAt(b, 62, 5.2, -73.4, 7, 0.6); for (const a of [-1, -0.33, 0.33, 1]) { const p = P1(a, C.cols + 1.6, 5.2); lamp(b, ...p, 7, 0.7) }
}
const slab2 = (b, x0, x1, z0, z1, y, color) => b.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color) // seen from below
function roundHall(b) { // the hall that is San Bernardo today, and its twin: a white drum, a stepped foot, a dome under grey lead with an open eye
  const Q = D.round2, N = near(b), n = N ? 20 : 8, P1 = (i, r, y) => { const a = (i * tau) / n; return [Q.x + r * sin(a), y, Q.z + r * cos(a)] }
  const lay = (r0, y0, r1, y1, c, vary = 0.03) => { for (let i = 0; i < n; i++) b.quad(P1(i, r0, y0), P1(i + 1, r0, y0), P1(i + 1, r1, y1), P1(i, r1, y1), N ? b.jit(typeof c === 'function' ? c(i) : c, vary) : typeof c === 'function' ? c(0) : c) }
  const r = Q.r, H = Q.high; if (N) { lay(r + 0.12, 0, r + 0.12, 1.1, SHADE); lay(r + 0.12, 1.1, r, 1.12, WHITE); lay(r, 1.12, r, 4.6, STUCCO); lay(r + 0.16, 4.6, r + 0.16, 5.0, WHITE); lay(r + 0.16, 5.0, r, 5.02, SHADE); lay(r, 5.02, r, H - 0.6, STUCCO); lay(r, H - 0.6, r + 0.34, H - 0.3, PALE) } else lay(r, 0, r, H - 0.3, STUCCO)
  lay(r + 0.34, H - 0.3, r + 0.34, H, WHITE); lay(r + 0.34, H, r - 0.8, H + 0.05, LEAD); lay(r - 0.8, H + 0.05, r - 0.8, H + 0.9, LEAD2); const R = r - 0.8, m = N ? 5 : 2, eyeR = 1.35, a1 = Math.acos(eyeR / R), pt = (k) => [R * cos((a1 * k) / m), H + 0.9 + (Q.top - H - 0.9) * (sin((a1 * k) / m) / sin(a1))]; for (let k = 0; k < m; k++) { const [r0, y0] = pt(k), [r1, y1] = pt(k + 1); lay(r0, y0, r1, y1, (i) => ((i + k) % 2 ? LEAD : 0x97a3ae), 0.04) }
  if (N) { const [, y] = pt(m); lay(eyeR + 0.12, y - 0.05, eyeR + 0.1, y + 0.22, GOLD); lay(eyeR + 0.1, y + 0.22, eyeR - 0.2, y + 0.22, GOLD); for (let i = 0; i < n; i++) b.tri(P1(i, eyeR - 0.1, y - 0.1), P1(i + 1, eyeR - 0.1, y - 0.1), [Q.x, y - 0.1, Q.z], DARK); for (let i = 0; i < n; i += 2) for (let k = 0; k < m - 1; k++) { const [r0, y0] = pt(k), [r1, y1] = pt(k + 1); b.limb(P1(i, r0, y0 + 0.03), P1(i, r1, y1 + 0.03), 0.11, 0.1, LEAD2, 3, false) } }
  else { const [, y] = pt(m); for (let i = 0; i < n; i++) b.tri(P1(i, eyeR, y), P1(i + 1, eyeR, y), [Q.x, y, Q.z], DARK) }
  const at = (a, fn) => b.at(Q.x + (r + 0.02) * sin(a), 0, Q.z + (r + 0.02) * cos(a), fn, a), f = (u, v, h) => [u, v, h]
  for (const a of [-0.75, 0.8, 2.36, 3.6]) at(a, () => { if (!N) return b.lit(0.8, () => pane(b, f, -1, 1, 5.5, 7.8, 0.1, GLASS)); W.archWindow(b, (u, v, h) => f(u, v, h - 0.02), 0, 2.2, 5.5, 8.1, { glass: GLASS, light: true }) })
  // the door, towards the garden: two columns and a gable
  at(-0.75, () => { if (!N) return pane(b, f, -1.3, 1.3, 0, 4, 0.12, 0x5a3420); b.box(0, 0, 0.7, 5, G + 0.1625, 2, WHITE, 'flrt'); W.leaves(b, (u, v, h) => [u, v + G + 0.16, h + 0.1], 1.3, 3.5); for (const s of SIDES) { bar(b, f, s * 1.5, G, s * 1.5, 3.9, 0.4, 0.22, WHITE); b.at(s * 2, G + 0.16, 1.1, () => W.slimCol(b, { h: 3.75, r: 0.27, shaft: S.porphyry })) } b.box(0, G + 3.9, 0.7, 4.9, 0.5, 1.6, WHITE, 'flrd'); b.tri([-2.6, G + 4.4, 1.55], [2.6, G + 4.4, 1.55], [0, G + 5.35, 1.55], PURPLE); for (const s of SIDES) { bar(b, (u, v, h) => [u, v, 1.5 + h], s * 2.6, G + 4.42, 0, G + 5.42, 0.2, 0.22, WHITE); const p = [[s * 2.7, G + 4.4, 1.7], [s * 2.7, G + 4.4, -0.2], [0, G + 5.45, -0.2], [0, G + 5.45, 1.7]]; b.quad(...(s > 0 ? p : p.reverse()), TILE) } })
}
// ---------------------------------------------------------------- BLOCK: the bath house
function porch(b, x, w, h, big) {
  const N = near(b), z = D.z1; b.at(x, 0, z, () => {
    const W1 = w + 1.3, d = 2.2, hh = h + 0.6; if (!N) { b.box(0, 0, d / 2, 2 * W1, F, d, WHITE, 'flrt'); for (const s of SIDES) b.box(s * (w + 0.75), F, d - 0.45, 0.6, hh, 0.6, S.porphyry, 'flr'); b.box(0, F + hh, d / 2, 2 * W1 + 0.2, 0.6, d, WHITE, 'flr'); b.tri([-W1, F + hh + 0.6, d], [W1, F + hh + 0.6, d], [0, F + hh + 0.6 + W1 * 0.42, d], big ? PURPLE : RED); for (const s of SIDES) { const p = [[s * W1, F + hh + 0.6, d], [s * W1, F + hh + 0.6, 0], [0, F + hh + 0.6 + W1 * 0.42, 0], [0, F + hh + 0.6 + W1 * 0.42, d]]; b.quad(...(s > 0 ? p : p.reverse()), TILE) } return }
    b.box(0, 0, d / 2, 2 * W1, F, d, WHITE, 'flrt'); for (let i = 0; i < 3; i++) b.box(0, 0, d + 0.2 + i * 0.4, 2 * W1, F - (i + 1) * 0.1625, 0.4, WHITE, 'flrt')
    for (const s of SIDES) { b.at(s * (w + 0.75), F, d - 0.45, () => W.slimCol(b, { h: hh, r: 0.34, shaft: S.porphyry })); b.at(s * (w + 0.75), F, 0.1, () => W.slimCol(b, { h: hh, r: 0.3, shaft: S.porphyry, half: true })); bar(b, (u, v, o) => [u, v, o], s * (w + 0.18), F, s * (w + 0.18), F + h + 0.1, 0.4, 0.16, WHITE) } bar(b, (u, v, o) => [u, v, o], -w - 0.4, F + h + 0.22, w + 0.4, F + h + 0.22, 0.44, 0.24, WHITE)
    const y = F + hh + 0.6, k = W1 * 0.42; b.box(0, F + hh, d / 2, 2 * W1 + 0.2, 0.6, d + 0.1, WHITE, 'flrd'); b.box(0, y, d / 2 + 0.1, 2 * W1 + 0.7, 0.18, d + 0.4, PALE, 'flrd'); b.tri([-W1 - 0.2, y + 0.18, d], [W1 + 0.2, y + 0.18, d], [0, y + 0.18 + k, d], big ? PURPLE : RED); for (const s of SIDES) { bar(b, (u, v, o) => [u, v, d + o], s * (W1 + 0.3), y + 0.25, 0, y + 0.3 + k, 0.24, 0.3, WHITE); const p = [[s * (W1 + 0.42), y + 0.2, d + 0.35], [s * (W1 + 0.42), y + 0.2, 0], [0, y + 0.38 + k, 0], [0, y + 0.38 + k, d + 0.35]]; b.quad(...(s > 0 ? p : p.reverse()), TILE) } if (big) b.at(0, y + 0.6, d + 0.02, () => { for (let i = 0; i < 9; i++) { const a = (i * tau) / 9; b.at(0, 0.18, 0, () => b.tri([0, 0, 0.06], [sin(a) * 0.55, cos(a) * 0.55, 0.05], [sin(a + 0.62) * 0.55, cos(a + 0.62) * 0.55, 0.05].map((v) => v), GOLD)) } })
  })
}
function block(b) {
  const N = near(b), z1 = D.z1, z0 = D.z0, X = D.bx, f = faceTo(0, z1, 0), hole = (x, w, h) => [x - w, x + w, 0, F + h]
  // ---- the front: a low wall before the pool, taller wings
  const PX = 31.4; white(b, f, -PX, PX, D.court, { holes: [hole(0, 1.8, 5)] }); if (N) for (const s of SIDES) for (const u of [7, 13, 19, 25.4]) { W.archWindow(b, f, s * u, 2.6, 4.2, 8.4, { glass: [0.62, 0.72, 0.66], light: true, glow: 0.5 }); pane(b, f, s * (u - 3) - 0.35, s * (u - 3) + 0.35, 1.1, D.court - 0.7, 0.13, WHITE) } else for (const s of SIDES) for (const u of [7, 13, 19, 25.4]) pane(b, f, s * u - 1.2, s * u + 1.2, 4.2, 8, 0.1, 0xa8bdb2)
  porch(b, 0, 1.8, 5, true)
  half(b, (e) => {
    white(b, f, PX, X, D.high, { holes: [hole(36, 1.5, 4.4), hole(53.5, 1.5, 4.4)] }); for (const x of [36, 53.5]) porch(b, x, 1.5, 4.4)
    if (N) for (const u of [44.6, 61.4, 67.6]) W.archWindow(b, f, u, 2.4, 3.6, 7.2, { glass: GLASS, light: true }); if (N) W.archWindow(b, f, 36, 2.2, 7.9, 10.2, { glass: GLASS, light: true })
    const s = faceTo(X, (z0 + z1) / 2, pi / 2), l = (z1 - z0) / 2; white(b, s, -l, l, D.high); for (const u of N ? [-37, -29, -21, -13, 0, 21, 28, 36] : []) W.archWindow(b, s, u, 2.6, 4, 8.2, { glass: GLASS, light: true }); if (!N) for (const u of [-29, -13, 21, 36]) pane(b, s, u - 2.4, u + 2.4, 4, 7.8, 0.1, GLASS)
    roundWall(b, X, 9.5, pi / 2, 4.4, pi / 2, 0, 8.4, STUCCO, { n: 8, far: 3 }); if (N) roundWall(b, X, 9.5, pi / 2, 4.4, pi / 2, 7.8, 8.4, WHITE, { n: 8, h: 0.15 }); halfCone(b, X, 9.5, pi / 2, 4.8, 8.4, 2.3)
    // the back wall: tall windows to the afternoon sun
    const k = faceTo((D.hot.x + X) / 2, z0, pi), L = (X - D.hot.x) / 2, c = (D.hot.x + X) / 2; white(b, k, -L, L, 10.6, { holes: [[c - BACKDOOR[0] - 1.5, c - BACKDOOR[0] + 1.5, 0, F + 4.2]] })
    b.at(BACKDOOR[0], 0, z0, () => { b.box(0, 0, 0.6, 4.8, F, 1.2, WHITE, 'flrt'); if (N) { for (let i = 0; i < 3; i++) b.box(0, 0, 1.4 + i * 0.4, 4.8, F - (i + 1) * 0.1625, 0.4, WHITE, 'flrt'); const g = (u, v, h) => [u, v, h]; for (const t of SIDES) bar(b, g, t * 1.72, F, t * 1.72, F + 4.4, 0.44, 0.22, WHITE); bar(b, g, -2.2, F + 4.5, 2.2, F + 4.5, 0.5, 0.34, WHITE) } }, pi)
    // ---- roofs, from low to high. First the flat ones they stand on
    for (const [x0, x1, za, zb, y] of [[PX, X, 33.9, z1 - 0.2, D.high - 0.3], [0, 41, -9.6, 29, 9.2], [41, X, z0 + 0.2, -9.5, 10.4], [D.hot.x, 41, z0 + 0.2, -9.5, 10.4], [64, X, -9.5, 34, D.high - 0.3]]) slab(b, x0, x1, za, zb, y, N ? b.jit(MORTAR, 0.03) : MORTAR)
    hall(b, 42.6, 64.4, 35, z1 - 0.25, D.high - 0.4, 12.4, 17, 'z', { wins: { 1: [3.7, 11.7] }, ends: '01' }) // the great room beside the pool: its window shows from the street
    hall(b, 32, 40.8, 35, z1 - 0.6, D.high - 0.4, D.high + 0.5, D.high + 3, 'z', {}); if (N) hall(b, 65, 70.6, 35, z1 - 0.6, D.high - 0.4, D.high + 0.3, D.high + 1.9, 'z', {})
    hall(b, 18.4, 41, 4.9, 20.1, 9, 13, 16.7, 'x', { wins: { 1: [3.9, 10.4] }, ends: '1' }) // beside the cold hall, one step lower
    if (N) for (const x0 of [18.6, 29.9]) { hall(b, x0, x0 + 10.9, 20.1, 28.8, 9, 11.2, 13.9, 'z', { wins: { 1: [3.2, 9.5] }, ends: '1' }); hall(b, x0, x0 + 10.9, -3.4, 4.9, 9, 11.2, 13.9, 'z', { wins: { 0: [3.2, 9.5] }, ends: '0' }) }
    // the four halls on the hot side
    hall(b, 20.4, 30.6, z0 + 0.25, -10, 10.2, 11.6, 14.6, 'z', { wins: { 0: [3.6, 10.0] } }); hall(b, 31.4, 43.6, z0 + 0.25, -10, 10.2, 12.4, 16, 'z', { wins: { 0: [4.4, 10.4] } }); hall(b, 44.6, 57, z0 + 0.25, -10, 10.2, 13.6, 17.6, 'z', { wins: { 0: [4.7, 11.2] } })
    { // the eight-sided hall: a square box outside, a low tiled cone with an open eye
      const cx = 64.4, cz = (z0 - 10) / 2 + 0.1, w = 6.5, y = 14.4, n = 8, q = (i, r, v) => { const a = ((i + 0.5) * tau) / n; return [cx + sin(a) * r, v, cz + cos(a) * r] }; b.box(cx, 10.2, cz, 2 * w, y - 10.2, 2 * w, STUCCO, 'fblr'); b.box(cx, y, cz, 2 * w + 0.5, 0.4, 2 * w + 0.5, WHITE, N ? 'fblrtd' : 'fblrt'); for (let i = 0; i < n; i++) { b.quad(q(i, 6.2, y + 0.4), q(i + 1, 6.2, y + 0.4), q(i + 1, 6.2, y + 1.2), q(i, 6.2, y + 1.2), PALE); b.quad(q(i, 6.6, y + 1.15), q(i + 1, 6.6, y + 1.15), q(i + 1, 1.2, y + 3.3), q(i, 1.2, y + 3.3), N ? b.jit(i % 2 ? TILE : 0xd9683c, 0.04) : TILE); b.tri(q(i, 1.2, y + 3.28), q(i + 1, 1.2, y + 3.28), [cx, y + 3.28, cz], DARK) }
      eye(b, faceTo(cx, z0 + 0.0, pi), 3.4, 10.7, { back: 0.12 }); eye(b, faceTo(cx + w, cz, pi / 2), 3.4, 10.8)
    }
    // the exercise yard, open to the sky: sand, and covered walks round it
    const Y = D.yard, y0 = F - 0.05, cx = (Y.x0 + Y.x1) / 2, cz = (Y.z0 + Y.z1) / 2; slab(b, Y.x0, Y.x1, Y.z0, Y.z1, y0, SAND); for (const [x, z, yaw, l] of [[cx, Y.z1, pi, 11.5], [cx, Y.z0, 0, 11.5], [Y.x0, cz, pi / 2, 21.75], [Y.x1, cz, -pi / 2, 21.75]]) { const m = faceTo(x, z, yaw); pane(b, m, -l, l, y0, 10.6, 0, 0xecd2a6); pane(b, m, -l, l, y0, 5, 0.03, 0xd98a5a); const d = 4; b.quad(m(-l + d, 6.2, d), m(l - d, 6.2, d), m(l, 8.4, 0.05), m(-l, 8.4, 0.05), N ? b.jit(TILE, 0.05) : TILE); pane(b, m, -l + d, l - d, 5.3, 6.2, d, WHITE); if (N) { const n = round((2 * l - 2 * d) / 4); for (let i = 0; i <= n; i++) { const p = m(-l + d + ((2 * l - 2 * d) * i) / n, y0, d - 0.3); if (i < n) b.at(...p, () => b.lathe([[0.36, 0], [0.3, 0.4], [0.27, 4.55]], 4, [WHITE, 0xe0a55a])) } } }
    // the hot room: closed until its turn comes. Its tall windows look at the afternoon sun
    const Hx = D.hot.x; hall(b, 7.4, Hx, -38.6, -21, 0, 13.4, 17.6, 'x', { wins: { 1: [5.2, 8.0] }, ends: '1' }); const s2 = faceTo((7.4 + Hx) / 2, -38.6, pi); for (const u of [-3.1, 3.1]) N ? W.archWindow(b, s2, u, 3.4, 6.6, 12.4, { glass: GLASS, light: true, glow: 1.2 }) : b.lit(1, () => pane(b, s2, u - 1.6, u + 1.6, 6.6, 12, 0.1, GLASS))
    roundWall(b, Hx, -30, pi / 2, 4.7, pi / 2, 0, 7.4, STUCCO, { n: 8, far: 3 }); if (N) roundWall(b, Hx, -30, pi / 2, 4.7, pi / 2, 6.8, 7.4, WHITE, { n: 8, h: 0.15 }); halfCone(b, Hx, -30, pi / 2, 5.1, 7.4, 2.4)
    const low = faceTo((7.4 + Hx) / 2, D.hot.z0, pi); white(b, low, -6.2, 6.2, 5.6, { crown: 0.5 }); pane(b, faceTo(Hx, -41.05, pi / 2), -2.45, 2.45, 0, 5.6, 0, STUCCO); tiles(b, (u, t, h) => [Hx + 0.3 - (Hx - 7.1) * u, 5.55 + 1.5 * t + h, D.hot.z0 - 0.4 + 5.3 * t], Hx - 7.1); b.tri([Hx, 5.6, D.hot.z0], [Hx, 5.6, -38.6], [Hx, 7.05, -38.6], STUCCO)
    if (N) { for (const u of [-3, 3]) W.archWindow(b, low, u, 2.4, 1.6, 4.7, { glass: GLASS, light: true }); for (const x of [7.4, Hx - 0.3]) b.box(x, 0, -39.2, 1.1, 10.5, 1.4, WHITE, 'blrt') }
  })
  hall(b, -7.4, 7.4, D.hot.z0, -17, 0, 16.6, 21, 'z', { wins: { 0: [5.6, 13.0] } }); { const m = faceTo(0, D.hot.z0, pi); for (const u of [-4.4, 0, 4.4]) N ? W.archWindow(b, m, u, 3.0, 2.6, u ? 10.4 : 11.4, { glass: GLASS, light: true, glow: 1.2 }) : b.lit(1, () => pane(b, m, u - 1.4, u + 1.4, 2.6, 10, 0.1, GLASS)); if (N) bar(b, m, -7.4, 12.2, 7.4, 12.2, 0.5, 0.22, WHITE) }
  { // the round warm room between: a drum and a low dome with an open eye
    const Q = D.round, n = N ? 18 : 8, q = (i, r, v) => { const a = (i * tau) / n; return [r * sin(a), v, Q.z + r * cos(a)] }, prof = N ? [[Q.r, 9], [Q.r, 13], [Q.r + 0.25, 13.05], [Q.r + 0.25, 13.5], [Q.r - 0.9, 13.6], [Q.r - 1.6, 14.9], [Q.r - 3.4, 16.1], [1.3, 16.7]] : [[Q.r, 9], [Q.r, 13.5], [1.3, 16.7]], col = N ? [STUCCO, WHITE, WHITE, SHADE, LEAD, 0x97a3ae, LEAD] : [STUCCO, LEAD]; for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) b.quad(q(i, ...prof[k]), q(i + 1, ...prof[k]), q(i + 1, ...prof[k + 1]), q(i, ...prof[k + 1]), N ? b.jit(col[k], 0.03) : col[k]); for (let i = 0; i < n; i++) b.tri(q(i, 1.3, 16.68), q(i + 1, 1.3, 16.68), [0, 16.68, Q.z], DARK)
  }
  // ---- the pool's court from above, and the back of the wall like a stage
  const Q = D.pool; b.box(0, 9, Q.z0 - 1.5, 2 * 18.4, Q.stage - 9, 2.9, STUCCO, 'bt'); b.box(0, Q.stage, Q.z0 - 1.5, 37.6, 0.35, 3.3, WHITE, N ? 'fblrtd' : 'fblrt'); for (const s of SIDES) b.box(s * 18.55, 9, Q.z0 - 1.5, 0.3, Q.stage - 9, 2.9, STUCCO, s > 0 ? 'r' : 'l'); pane(b, faceTo(0, Q.z0 - 0.05, 0), -18.4, 18.4, 12.6, Q.stage, 0, PALE)
  if (N) for (const u of [-15, -5, 5, 15]) b.at(u, Q.stage + 0.35, Q.z0 - 1.4, () => W.doll(b, abs(u) > 9 ? 'hero' : 'lady', { stone: WHITE, robe: PALE, cloak: u > 0 ? 0xd9b06a : S.porphyry }), 0, 2.5)
  slab(b, -PX, PX, Q.z1, z1, D.court + 0.02, SHADE); for (const s of SIDES) { slab(b, s > 0 ? Q.x : -PX, s > 0 ? PX : -Q.x, Q.z0, Q.z1, D.high - 0.28, SHADE); pane(b, faceTo(s * PX, 46.6, (-s * pi) / 2), -12.8, 12.8, D.court - 0.4, D.high - 0.28, 0, STUCCO) }
  // ---- the cold hall over everything: three gables a side, one great gable at each end
  const A = D.cold, cz = (A.z0 + A.z1) / 2, dp = (A.z1 - A.z0) / 2; hall(b, -A.x, A.x, A.z0, A.z1, 9, A.eave, A.ridge, 'x', { wins: { 0: [4.7, 17.0], 1: [4.7, 17.0] } })
  for (const s of SIDES) for (let i = -1; i <= 1; i++) { gable(b, faceTo(i * A.bay, s > 0 ? A.z1 : A.z0, s > 0 ? 0 : pi), 5.75, 9, A.eave - 0.3, A.ridge - 0.5, dp, [A.win, A.spring, 1.16]) }
  for (const s of SIDES) for (const x of [-18, -6, 6, 18]) { const zf = s > 0 ? A.z1 : A.z0, m = faceTo(x, zf, s > 0 ? 0 : pi), d = 3.4, w = 0.65; for (const e of SIDES) { const p = [m(e * w, 9, 0), m(e * w, 9, d), m(e * w, 15.4, d), m(e * w, 19, 0)]; b.quad(...(e > 0 ? [p[1], p[0], p[3], p[2]] : p), PALE) } pane(b, m, -w, w, 9, 15.4, d, WHITE); b.quad(m(-w, 15.4, d), m(w, 15.4, d), m(w, 19, 0), m(-w, 19, 0), TILE) } // piers that hold the vaults
  lamp(b, 0, F + 5.2, z1 + 1.6, 10, 0.9); lampAt(b, 36, F + 4.4, z1 + 1.6, 7, 0.8); lampAt(b, 53.5, F + 4.4, z1 + 1.6, 7, 0.8)
}
// ---------------------------------------------------------------- closed doors, and the pool's court while the room is away
function shut(b) {
  const N = near(b), z = D.z1 - 0.35; for (const [x, w, h] of doorsOut) for (const e of x ? SIDES : [1]) { const m = faceTo(e * x, z, 0, F); W.leaves(b, m, w + 0.1, h + 0.05) } for (const e of SIDES) W.leaves(b, faceTo(e * BACKDOOR[0], D.z0 + 0.35, pi, F), BACKDOOR[1] + 0.1, BACKDOOR[2] + 0.05)
  const Q = D.pool, cz = (Q.z0 + Q.z1) / 2, l = (Q.z1 - Q.z0) / 2, [x0, x1, za, zb] = Q.basin; slab(b, -Q.x, Q.x, Q.z0, Q.z1, F, 0xe6d3b0); slab(b, x0, x1, za, zb, F + 0.05, W.WATER.mid)
  const st = faceTo(0, Q.z0, 0); pane(b, st, -Q.x, Q.x, F, 6, 0, 0xe0a55a); pane(b, st, -Q.x, Q.x, 6, 12.6, 0, PALE); for (let i = 0; i < 7; i++) { const u = (i - 3) * 8.2; pane(b, st, u - 1.6, u + 1.6, 7.2, 11.2, 0.05, i % 2 ? GREEN : PURPLE); pane(b, st, u - 1.6, u + 1.6, 1.8, 5.2, 0.05, i % 2 ? PURPLE : GREEN); if (N) b.box(u + 4.1, F, Q.z0 + 0.7, 0.9, 11.4, 0.9, WHITE, 'flrt') }
  pane(b, faceTo(0, Q.z1, pi), -Q.x, Q.x, F, D.court, 0, 0xecd2a6); for (const e of SIDES) pane(b, faceTo(e * Q.x, cz, (-e * pi) / 2), -l, l, F, D.high - 0.28, 0, 0xecd2a6)
}
// ---------------------------------------------------------------- GARDEN
const LEAF = [0x7a9f4a, 0x8fb954, 0xabc962]
function plane(b, x, z, s) { if (!near(b)) return b.at(x, G, z, () => b.lathe([[1.6, 2.8, 0.7], [2.8, 5.0], [0, 7.8]], 3, [LEAF[0], LEAF[1]], 0, tau, s)); b.at(x, G, z, () => { b.lathe([[0.42, 0, 0.8], [0.28, 0.6], [0.22, 3.8]], 5, [0xd6c8a4, 0xa9a27e]); b.sway(0.04, () => { for (let i = 0; i < 2; i++) { const a = s + i * pi; V.clump(b, sin(a) * 1.3, 5.1 + 0.5 * i, cos(a) * 1.3, 2.2, 1.5, { tones: LEAF, seed: s + i, n: 4 }) } V.clump(b, 0, 6.7, 0, 1.9, 1.4, { tones: LEAF, seed: s + 7, n: 4 }) }) }) }
function garden(b) {
  const N = near(b), C = D.curve, X = D.wall.x - 1, path = N ? 0xead6b2 : 0xe6cda2
  // the ground: sand everywhere, laid round the bath house
  const land = (x0, x1, z0, z1, s = 12, c = SAND) => { const nx = N ? max(1, round((x1 - x0) / s)) : 1, nz = N ? max(1, round((z1 - z0) / s)) : 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) slab(b, x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, z0 + ((z1 - z0) * j) / nz, z0 + ((z1 - z0) * (j + 1)) / nz, G, N ? b.jit(c, 0.02) : c) }
  land(-X, X, D.z1, D.wall.z - 1, 14); for (const e of SIDES) { land(e > 0 ? D.bx : -X, e > 0 ? X : -D.bx, D.back.z1, D.z1, 14); land(e > 0 ? D.hot.x : -D.bx, e > 0 ? D.bx : -D.hot.x, D.back.z1, D.z0, 14) } land(-D.hot.x, D.hot.x, D.back.z1, D.hot.z0, 14)
  { const n = N ? 16 : 5, r = 42.2; let a0 = -C.a; for (let i = 0; i < n; i++) { const a = -C.a + (2 * C.a * i) / n, c = -C.a + (2 * C.a * (i + 1)) / n, q = (t) => { const p = curvePoint(t, r - 5); return [p[0], G - 0.004, min(p[1], D.back.z1)] }; b.tri(q(c), q(a), [0, G - 0.004, D.back.z1], SAND) } }
  if (N) { // the paved way from the gate to the great door, and cross paths
    for (let i = 0; i < 10; i++) for (let j = -1; j < 2; j++) slab(b, j * 2.7 - 1.3, j * 2.7 + 1.3, 63.8 + i * 2.84, 66.55 + i * 2.84, G + 0.02, b.jit((i + j) % 2 ? path : 0xdcc199, 0.03)); slab(b, -4.2, 4.2, 63.6, 92.4, G + 0.01, 0xc0a47c)
    const r = 13; for (let i = 0; i < 18; i++) { const a = (i * tau) / 18, c = ((i + 1) * tau) / 18, q = (t, l) => [sin(t) * l * 1.3, G + 0.015, -63 + cos(t) * l]; b.quad(q(a, r + 0.35), q(c, r + 0.35), q(c, r), q(a, r), WHITE) }
  }
  half(b, (e) => {
    lawns.forEach(([x0, x1, z0, z1], i) => {
      slab(b, x0, x1, z0, z1, G + 0.03, N ? b.jit(GRASS, 0.03) : GRASS); if (!N) return; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b.box(cx, G, z1 + 0.1, x1 - x0 + 0.4, 0.14, 0.2, WHITE, 'fbt'); b.box(cx, G, z0 - 0.1, x1 - x0 + 0.4, 0.14, 0.2, WHITE, 'fbt'); for (const x of [x0 - 0.1, x1 + 0.1]) b.box(x, G, cz, 0.2, 0.14, z1 - z0, WHITE, 'lrt')
      if (z1 - z0 < 30) for (const z of [z0 + 0.5, z1 - 0.5]) V.hedge(b, x0 + 0.2, x1 - 0.2, z - 0.4, z + 0.4, G, 0.8, { bay: 5 })
      if (i < 4) { const n = round((x1 - x0) / 2.4); for (let k = 0; k < n; k++) slab(b, x0 + 0.6 + ((x1 - x0 - 1.2) * k) / n, x0 + 0.6 + ((x1 - x0 - 1.2) * (k + 0.82)) / n, z0 + 1.3, z0 + 2.4, G + 0.06, b.jit([0xd9583a, 0xe9b43c, 0xb56aa8, 0xf0e2be][(k + i) % 4], 0.05)) }
    })
    planes.forEach(([x, z], i) => plane(b, x, z, i * 1.7 + e)); for (const [i, [x, z]] of cypresses.entries()) N ? V.cypress(b, x, G, z, 7.5, { seed: i }) : b.at(x, G, z, () => b.lathe([[0.9, 0.4], [0, 7.5]], 3, 0x47683a))
    for (const [x, z] of basins) b.at(x, G, z, () => { const r = 3.1; if (!N) return b.lathe([[r, 0], [r, 0.6], [0, 0.55]], 6, [WHITE, W.WATER.mid]); b.lathe([[r, 0], [r, 0.62], [r - 0.4, 0.62], [r - 0.4, 0.42]], 14, [WHITE, PALE, S.cipollino]); b.lit(0.5, () => b.lathe([[r - 0.4, 0.44], [1.4, 0.44], [0, 0.44]], 14, [W.WATER.edge, W.WATER.mid])); b.lathe([[0.45, 0.4], [0.3, 0.8], [0.26, 1.5], [1.15, 1.95], [1.05, 2.0], [0, 1.9]], 9, [S.porphyry, S.porphyry, S.porphyry, S.porphyry, W.WATER.mid]); b.lathe([[0.1, 1.9], [0.07, 2.5], [0, 2.55]], 5, W.WATER.foam); for (let i = 0; i < 6; i++) { const a = (i * tau) / 6; b.limb([sin(a) * 1.1, 1.98, cos(a) * 1.1], [sin(a) * 1.5, 0.45, cos(a) * 1.5], 0.05, 0.08, W.WATER.foam, 3, false) } })
    for (const [i, [x, z, who]] of bases.entries()) b.at(x, G, z, () => { if (!N) { b.box(0, 0, 0, 1.4, 1.5, 1.4, S.porphyry, 'flr'); b.at(0, 1.5, 0, () => W.doll(b, who), 0, 2.6); return } K.pedestal(b, 1.4, 1.5, 1.4, { stone: i % 2 ? GREEN : S.porphyry }); b.at(0, 1.5, 0, () => W.doll(b, who, { stone: i % 2 ? 0xb98a4e : WHITE, robe: i % 2 ? 0xc99a58 : PALE, cloak: HUES[(i * 2 + 1) % 5] }), 0, 2.7) }, x < 12 ? -pi / 2 : pi)
    if (!N) return
    for (const [x, z, t] of benches) b.at(x, G, z, () => { b.box(0, 0.42, 0, 2.6, 0.12, 0.6, WHITE, 'fblrtd'); for (const s of SIDES) b.box(s * 0.95, 0, 0, 0.22, 0.42, 0.5, SHADE, 'fblr') }, t ? pi / 2 : 0); for (const [x, z] of lamps) W.lampOn(b, x, z, G)
  })
  for (const [x, z] of lamps) lampAt(b, x, G + 2.75, z, 6, 0.8)
  if (N) for (const [i, [x, z, yaw, pose, c]] of players.entries()) W.bather(b, x, G, z, yaw, { pose, dress: 'tunic', c, seed: i + 3 })
}

export default {
  id: 'diocletian', kind: 'grand', name: 'Baths of Diocletian', sub: 'The largest baths of Rome, opened in AD 305 or 306', notes: [
    { kind: 'known', text: 'The largest baths Rome ever had, opened between May 305 and July 306. In January 49 BC houses and streets stood here.' },
    { kind: 'known', text: 'Three gabled roofs over half-round windows: they still stand so today. In the 1560s Michelangelo turned the cold hall under them into the church of Santa Maria degli Angeli.' },
    { kind: 'known', text: 'The great curve at the back is still on the map: Piazza della Repubblica follows it. It probably had seats and served as a theatre.' },
    { kind: 'known', text: 'One of the two round halls has been a church since 1598, San Bernardo. In its cellars the monks found enough lead to cover the whole dome.' },
    { kind: 'known', text: 'The walls were brick, but nobody saw it: white stucco, drawn as blocks of marble, covered everything outside.' },
    { kind: 'known', text: 'An ancient writer gives these baths three thousand places, about twice as many as Caracalla’s. How he counted is not known.' },
    { kind: 'likely', text: 'Inscriptions stood over four principal gates. We know the text, but not the form of the gates. Ours, and the short name on it, are our own.' },
    { kind: 'guessed', text: 'The four gilded men over the gate are the four who ruled together when the baths were begun. No statues of them are recorded here.' },
    { kind: 'guessed', text: 'The heights are a guess. The plan is made smaller than the heights, so that the halls still tower over the street.' },
    { kind: 'likely', text: 'The two columned halls beside the curve may have been libraries. The scrolls, the pool in the court and the painted walls are ours.' },
    { kind: 'guessed', text: 'A garden lay round the bath house. Every tree, lawn, fountain and statue in it is our choice.' },
    { kind: 'known', text: 'The hot room, on the garden side, is gone: Pope Sixtus V had it blown up for its stone in the 1580s. We show it closed.' },
  ],
  pieces: {
    block: { versions: ['near', 'far'], cell: 0.5, reach: 10, draw: block }, front: { versions: ['near', 'far'], cell: 0.5, draw: front }, sides: { versions: ['near', 'far'], cell: 0.5, draw: sides },
    back: { versions: ['near', 'far'], cell: 0.5, draw: back }, garden: { versions: ['near', 'far'], cell: 0.5, draw: garden }, shut: { versions: ['near', 'far'], cell: 0.5, draw: shut },
  },
}
