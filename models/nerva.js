// The Forum of Nerva with the temple of Minerva, as opened in AD 97. Outside: `colonnade` (the long walls' marble, columns, frieze, tall figures, paving, pedlars), `temple`, `ends` (the bent end walls,
// the horseshoe court towards the Subura, roofs) and the wall shared with the Temple of Peace. Seen from within: `halls` (the bookseller's hall), `cella`. All measures come from D in gallery/plan/nerva.js.
import { gable, oxSkull, garland } from '../kit/kit.js'
import { C, P, dim, mix } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, colZ, templeCols, walls, things, lampStands, endZ, wingZ } from '../gallery/plan/nerva.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, asin, hypot, max, min, round } = Math
const { STONE: S, range, faceTo, arcIn, arcOut, under, on, pane, skin, lamp, bar, column, orderOf } = K
const F = D.step, TOP = F + D.order, BEAM = TOP + D.beam, ATTIC = BEAM + D.attic, POD = D.pod, HIGH = POD + D.height, SIDES = [1, -1], near = (b) => b.level === 2
const BLUE = 0x2f6da6, DEEP = 0x274f7d, LILAC = mix(S.pavonazzetto, 0x8a6a9a, 0.24), VEINED = mix(S.pavonazzetto, 0x7a6088, 0.4), SHAFT = mix(0xfffaf3, S.pavonazzetto, 0.12), VEIN = 0x9678ac, PALE = mix(S.luna, S.pavonazzetto, 0.35), BRONZE = 0x7d5f38, GREEN = 0x5d8574, WHITE = S.luna
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], BASALT = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58]
const DEPTH = D.face - D.col, HALF = 0.46 // from the marble to the columns' line; half the width of a beam over a column
// Pavonazzetto: a white shaft with a few violet veins that climb round it.
function veins(b, h, r, n, seed) {
  if (!near(b)) return
  const o = orderOf(h, r), y0 = o.base, y1 = h - o.cap, rad = (y) => r * (1 - 0.13 * ((y - y0) / (y1 - y0))) * 1.012, f = (k) => { const v = sin(seed * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v) }
  for (let i = 0; i < n; i++) { const a = ((i + f(i)) * tau) / n, lo = y0 + 0.1 + f(i + 9) * (y1 - y0) * 0.55, turn = (f(i + 20) < 0.5 ? -1 : 1) * (0.35 + f(i + 30) * 0.5), up = (y1 - y0) * (0.2 + 0.18 * f(i + 40)), w = 0.06 + 0.07 * f(i + 50)
    const P = (k, e) => { const y = min(y1 - 0.02, lo + (up * k) / 3 + (e * w)), t = a + (turn * k) / 3 + (k === 1 ? 0.16 : 0), q = rad(y); return [sin(t) * q, y, cos(t) * q] }
    for (let k = 0; k < 3; k++) { const q = [P(k, k ? -1 : 0), P(k + 1, k < 2 ? -1 : 0), P(k + 1, k < 2 ? 1 : 0), P(k, k ? 1 : 0)]; b.both(() => (k === 0 ? b.tri(q[0], q[1], q[2], VEIN) : k === 2 ? b.tri(q[0], q[1], q[3], VEIN) : b.quad(...q, VEIN))) } }
}
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])

// ------------------------------------------------------------------------------------------------------------ the frieze: small white figures on blue
const FR = { y: TOP + 0.58, h: 0.64 }
function carved(b, map, u, v, pts, c = WHITE, out = 0.09) { // a raised shape: a fan of facets round its middle
  const m = pts.reduce((q, p) => [q[0] + p[0] / pts.length, q[1] + p[1] / pts.length], [0, 0]), at = (p, h) => map(u + p[0], v + p[1], h)
  for (let i = 0; i < pts.length; i++) b.tri(at(pts[i], 0.035), at(pts[(i + 1) % pts.length], 0.035), at(m, out), c, 0.8, 0.8, 1.05)
}
const FIG = {
  stand: [[[-0.17, 0], [0.17, 0], [0.1, 0.46], [0.15, 0.77], [-0.15, 0.77], [-0.1, 0.46]], [0, 0.88]],
  sit: [[[-0.24, 0], [0.24, 0], [0.26, 0.38], [0.04, 0.44], [0.1, 0.74], [-0.14, 0.74], [-0.24, 0.36]], [0, 0.85]],
  kneel: [[[-0.28, 0], [0.24, 0], [0.2, 0.2], [0.14, 0.54], [-0.06, 0.52]], [0.12, 0.66]],
}
function person(b, map, u, v, h, what, dir = 1, arm = 0) {
  const [body, head] = FIG[what], k = (p) => [p[0] * dir * h, p[1] * h], order = (q) => (dir > 0 ? q : q.reverse())
  carved(b, map, u, v, order(body.map(k)))
  carved(b, map, u, v, order([[-0.085, 0], [0, -0.1], [0.085, 0], [0, 0.1]].map((p) => k([p[0] + head[0], p[1] + head[1]]))), WHITE, 0.12)
  if (arm) { const y = head[1] - 0.2, e = arm; carved(b, map, u, v, order([[0.08, y - 0.05], [0.36, y - 0.04 + e], [0.36, y + 0.05 + e], [0.08, y + 0.08]].map(k)), WHITE, 0.12) }
}
const THING = {
  loom(b, m, u, v, h) { for (const e of [-0.3, 0.3]) pane(b, m, u + e * h - 0.03, u + e * h + 0.03, v, v + 0.92 * h, 0.05, WHITE); pane(b, m, u - 0.36 * h, u + 0.36 * h, v + 0.86 * h, v + 0.95 * h, 0.07, WHITE); pane(b, m, u - 0.25 * h, u + 0.25 * h, v + 0.42 * h, v + 0.86 * h, 0.05, LILAC); for (const e of [-0.18, 0, 0.18]) pane(b, m, u + e * h - 0.012, u + e * h + 0.012, v + 0.08 * h, v + 0.42 * h, 0.05, WHITE) },
  vat(b, m, u, v, h) { carved(b, m, u, v, [[-0.12, 0], [0.12, 0], [0.24, 0.3], [-0.24, 0.3]].map((p) => [p[0] * h, p[1] * h]), S.shade, 0.12) },
  tree(b, m, u, v, h) { pane(b, m, u - 0.03, u + 0.03, v, v + 0.5 * h, 0.05, WHITE); carved(b, m, u, v + 0.45 * h, [[-0.2, 0.1], [0, 0], [0.2, 0.1], [0.14, 0.42], [-0.12, 0.45]].map((p) => [p[0] * h, p[1] * h])) },
  cloth(b, m, u, v, h) { b.quad(m(u - 0.3 * h, v + 0.3 * h, 0.05), m(u + 0.3 * h, v + 0.3 * h, 0.05), m(u + 0.3 * h, v + 0.72 * h, 0.05), m(u - 0.3 * h, v + 0.72 * h, 0.05), LILAC) },
  wool(b, m, u, v, h) { carved(b, m, u, v, [[-0.14, 0], [0.14, 0], [0.18, 0.2], [0, 0.32], [-0.18, 0.2]].map((p) => [p[0] * h, p[1] * h]), S.shade, 0.12) },
  strike(b, m, u, v, h) { // Minerva: helmet, aegis, her arm raised to hit the girl
    person(b, m, u, v, h * 1.04, 'stand', 1, 0.22); carved(b, m, u, v + 0.93 * h, [[-0.13, 0], [0.1, 0], [0.05, 0.13], [-0.1, 0.16]].map((p) => [p[0] * h, p[1] * h]), S.gilt, 0.13); carved(b, m, u, v + 0.58 * h, [[0.09, 0], [0, 0.1], [-0.09, 0], [0, -0.1]].map((p) => [p[0] * h, p[1] * h]), S.gilt, 0.14); bar(b, m, u + 0.3 * h, v + 0.86 * h, u + 0.52 * h, v + 0.98 * h, 0.03, 0.08, S.gilt)
  },
}
const SCENES = [ // each figure: kind, turned to the right (1) or left (-1), arm lifted
  [['tree'], ['stand', 1, 0.05], ['sit', 1, 0.05], ['strike'], ['kneel', -1, 0.2], ['loom'], ['stand', -1, 0.1], ['stand', -1]], // Arachne is punished
  [['loom'], ['stand', -1, 0.15], ['wool'], ['sit', 1, 0.1], ['stand', -1], ['loom'], ['stand', -1, 0.1], ['sit', -1]], // weaving
  [['vat'], ['stand', -1, 0.02], ['stand', 1, 0.05], ['cloth'], ['stand', -1, 0.05], ['wool'], ['sit', 1, 0.05], ['vat']], // dyeing and measuring cloth
  [['stand', 1], ['sit', 1, 0.05], ['stand', 1, 0.1], ['stand', -1], ['tree'], ['stand', 1], ['sit', -1, 0.1], ['stand', -1, 0.05]], // the Muses
  [['sit', 1, 0.15], ['wool'], ['stand', -1, 0.15], ['stand', 1], ['sit', 1, 0.1], ['wool'], ['stand', -1, 0.1], ['tree']], // spinning
]
function frieze(b, map, u0, u1, k) {
  if (!near(b)) return
  const all = SCENES[k % SCENES.length], n = max(1, min(all.length, round((u1 - u0) / 0.45))), list = all.slice(0, n), w = (u1 - u0) / n
  list.forEach(([what, dir, arm], i) => { const u = u0 + (i + 0.5) * w; if (FIG[what]) person(b, map, u, FR.y + 0.02, FR.h - 0.05, what, dir, arm); else THING[what](b, map, u, FR.y + 0.02, FR.h - 0.05) })
}
// ------------------------------------------------------------------------------------------------------------ the order along the walls: every beam and attic steps out over its column
const beamLine = (b) => near(b)
  ? [[[0, TOP, 0.75], [0, TOP + 0.18], [0.03, TOP + 0.18], [0.03, TOP + 0.4], [0.1, TOP + 0.52], [0.01, TOP + 0.56], [0.01, TOP + 1.24, 0.95], [0.12, TOP + 1.3], [0.14, TOP + 1.38, 0.7], [0.46, TOP + 1.42, 0.7], [0.46, TOP + 1.58], [0.54, TOP + 1.72], [-0.1, BEAM + 0.02]], [S.ivory, S.shade, WHITE, WHITE, S.shade, BLUE, WHITE, S.shade, S.ivory, WHITE, S.ivory, WHITE]]
  : [[[0, TOP, 0.75], [0.03, TOP + 0.52], [0.02, TOP + 1.26], [0.5, TOP + 1.42, 0.8], [0.5, BEAM - 0.06], [-0.1, BEAM]], [WHITE, BLUE, S.shade, WHITE, WHITE]]
const atticLine = (b, o = 0) => near(b)
  ? [[[o + 0.12, BEAM], [o + 0.12, BEAM + 0.3], [o, BEAM + 0.38], [o, ATTIC - 0.42, 0.95], [o + 0.12, ATTIC - 0.32, 0.8], [o + 0.32, ATTIC - 0.24, 0.75], [o + 0.36, ATTIC - 0.04], [-0.1, ATTIC]], [WHITE, S.ivory, PALE, WHITE, S.ivory, WHITE, WHITE]]
  : [[[o + 0.05, BEAM], [o, ATTIC - 0.4], [o + 0.34, ATTIC - 0.22], [-0.1, ATTIC]], [PALE, WHITE, WHITE]]
const BAND = 0.16 // the attic's face in front of the marble
function overColumn(b, k, { statue = true, block = 0, low = F } = {}) { // local frame: +z out of the wall, the column's line at z = DEPTH
  const z1 = DEPTH + HALF
  if (!b.level) {
    b.at(0, low, DEPTH, () => { const r = D.thick / 2; b.box(0, 0, 0, 1.75 * r, D.order - 0.8, 1.75 * r, SHAFT, 'flr'); b.box(0, D.order - 0.8, 0, 2.6 * r, 0.8, 2.6 * r, WHITE, 'f') })
    b.box(0, TOP, z1 / 2, 2 * HALF, 0.55, z1, WHITE, 'flr'); b.box(0, TOP + 0.55, z1 / 2, 2 * HALF, 0.7, z1, BLUE, 'flr'); b.box(0, TOP + 1.25, z1 / 2 + 0.2, 2 * HALF + 0.8, 0.55, z1 + 0.4, WHITE, 'flrt'); b.box(0, BEAM, z1 / 2, 2 * HALF, D.attic, z1, WHITE, 'flrt')
    if (statue) for (const e of SIDES) { const P = (x, y) => [x * 0.71, ATTIC + y, DEPTH + x * 0.71 * e]; b.quad(P(-0.36, 0), P(0.36, 0), P(0.27, 1.95), P(-0.27, 1.95), BRONZE); b.quad(P(-0.14, 1.95), P(0.14, 1.95), P(0.12, 2.42), P(-0.12, 2.42), BRONZE) }
    return
  }
  if (block) { b.box(0, 0, DEPTH, 1.3, F, 1.3, S.ivory, 'flrbt') }
  b.at(0, low, DEPTH, () => { column(b, { ...orderOf(D.order, D.thick / 2), shaft: SHAFT, slim: true }); veins(b, D.order, D.thick / 2, 3, k * 3.7 + low) })
  if (near(b)) { const w = 0.34, y1 = TOP - 0.62; b.box(0, low, 0.05, 2 * w, y1 - low, 0.14, S.ivory, 'flr'); b.quad([-w, y1, 0.12], [w, y1, 0.12], [w * 1.25, TOP - 0.02, 0.2], [-w * 1.25, TOP - 0.02, 0.2], WHITE, 0.72, 0.72, 1, 1) } // a pilaster answers on the wall
  const [p, c] = beamLine(b), [q, e] = atticLine(b)
  pane(b, under(0, TOP, 0), -HALF, HALF, 0, z1, 0, S.shade)
  b.frame(p, -HALF, HALF, 0, z1, c, 9, 'flr'); b.frame(q, -HALF, HALF, 0, z1, e, 9, 'flr'); K.slab(b, -HALF - 0.1, HALF + 0.1, -0.1, z1 + 0.1, ATTIC, WHITE)
  if (near(b)) { const m = faceTo(0, z1); person(b, m, -0.2, FR.y + 0.02, FR.h - 0.05, k % 2 ? 'stand' : 'sit', 1, 0.06); person(b, m, 0.2, FR.y + 0.02, FR.h - 0.05, 'stand', -1, k % 3 ? 0.1 : 0) }
  if (statue) b.at(0, ATTIC, DEPTH, () => { b.box(0, 0, 0, 0.8, 0.24, 0.7, WHITE, 'fblrt'); b.at(0, 0.24, 0, () => K.figure(b, ['lady', 'king', 'priest', 'hero', 'toga'][k % 5], { stone: BRONZE, robe: mix(BRONZE, GREEN, 0.25), cloak: mix(BRONZE, GREEN, 0.6), metal: S.gilt, fine: 0 }), 0, 2.25) })
}
// One of the tall women between the columns: the peoples of the empire, each with something of her own; the first is the one that survives.
function nation(b, k) { // 1 tall
  K.figure(b, k % 5 === 3 ? 'priest' : 'lady', { stone: WHITE, robe: S.ivory, cloak: PALE, fine: 0 })
  if (k % 5 === 0) { b.at(0, 0.965, 0, () => b.lathe([[0.075, -0.05], [0.07, 0.02], [0, 0.07]], 6, WHITE)); b.box(0, 0.98, -0.01, 0.025, 0.1, 0.16, S.ivory, 'flrt'); b.at(0.25, 0.38, 0.13, () => b.lathe([[0.17, 0], [0.12, 0.04], [0, 0.07]], 8, [WHITE, S.shade]), 0.2, 1, pi / 2) }
  if (k % 5 === 1) { b.limb([-0.27, 0, 0.12], [-0.27, 1.1, 0.12], 0.014, 0.012, S.ivory, 3); b.lathe([[0.07, 0.95, 0.7], [0.075, 1.0], [0.02, 1.1]], 6, S.shade) }
  if (k % 5 === 2) { b.at(0.24, 0.6, 0.16, () => b.lathe([[0.05, 0], [0.12, 0.1], [0, 0.16]], 6, [S.shade, S.ivory])) }
  if (k % 5 === 4) { b.limb([0.24, 0.25, 0.14], [0.3, 0.85, 0.12], 0.02, 0.05, S.shade, 4); b.lathe([[0.075, 0.96], [0.085, 1.05], [0.075, 1.05]], 6, S.ivory) }
}
function aedicule(b, k) { // local frame at the foot of the attic, z = 0 on the marble; the frame stands on the plinth
  const w = 0.72, y0 = BEAM + 0.38, y1 = ATTIC - 0.46, t = 0.17
  if (!b.level) { b.quad([-w, y0, BAND + 0.08], [w, y0, BAND + 0.08], [w, y1, BAND + 0.08], [-w, y1, BAND + 0.08], BLUE); b.quad([-0.3, y0 + 0.1, BAND + 0.2], [0.3, y0 + 0.1, BAND + 0.2], [0.22, y1 - 0.2, BAND + 0.2], [-0.22, y1 - 0.2, BAND + 0.2], WHITE); return }
  b.quad([-w, y0, BAND + 0.05], [w, y0, BAND + 0.05], [w, y1, BAND + 0.05], [-w, y1, BAND + 0.05], BLUE)
  for (const e of [-1, 1]) b.box(e * (w + t / 2), y0, BAND + 0.14, t, y1 - y0, 0.28, WHITE, 'flr')
  b.box(0, BEAM, 0.3, 2 * w + 0.66, 0.42, 0.62, S.ivory, 'flrt'); b.box(0, y1 - 0.02, BAND + 0.2, 2 * w + 0.62, 0.2, 0.46, S.ivory, 'flrd')
  b.at(0, y0 + 0.05, BAND + 0.24, () => nation(b, k), (k % 3 - 1) * 0.12, 1.92)
}
// A stretch of wall between two columns: beam, frieze, attic, a tall figure.
function between(b, map, a, c, k, { step = 99, figure = true, scene = true } = {}) {
  const [p, col] = beamLine(b), [q, e] = atticLine(b, BAND)
  if (!b.level) { pane(b, map, a, c, TOP + 0.55, TOP + 1.25, 0.05, BLUE); pane(b, map, a, c, TOP + 1.25, BEAM, 0.45, WHITE); pane(b, map, a, c, BEAM, ATTIC, BAND, PALE) }
  else { K.run(b, map, a, c, p, col, { step }); K.run(b, map, a, c, q, e, { step }) }
  if (figure) on(b, map, (a + c) / 2, 0, 0, () => aedicule(b, k))
  if (scene) { const m = near(b) ? HALF + 0.1 : 0; frieze(b, map, a + m, c - m, k) }
}
const marble = [[0, 0.42, S.shade, 0.07], [0.42, 1.62, 'pavonazzetto'], [1.62, 1.8, 0x8792a4, 0.05], [1.8, TOP + 0.02, 'luna']]
const panel = (b, map, u, w, y0 = 2.35, y1 = 6.9) => K.framed(b, map, u - w / 2, u + w / 2, y0, y1, LILAC, PALE, { t: 0.2, h: 0.035 })
// A door that shows from the middle of the square: pilasters, a blue gable, two lamps.
function portal(b, map, u, half, high, k) {
  if (!b.level) { pane(b, map, u - half - 0.5, u + half + 0.5, 0, high + 1.1, 0.06, WHITE); pane(b, map, u - half, u + half, 0, high, 0.1, 0x3d3a45); return }
  const w = half + 0.62, m = (a, v, h) => map(u + a, v, h)
  for (const s of SIDES) { on(b, map, u + s * (half + 0.33), 0, 0, () => K.pilaster(b, { w: 0.5, h: high + 0.1, out: 0.18, shaft: VEINED })); const q = [m(s * (half + 0.02), 0, -0.12), m(s * (half + 0.02), 0, 0.1), m(s * (half + 0.02), high, 0.1), m(s * (half + 0.02), high, -0.12)]; b.quad(...(s > 0 ? q : q.reverse()), WHITE) }
  bar(b, m, -w, high + 0.28, w, high + 0.28, 0.4, 0.26, WHITE); bar(b, m, -w - 0.12, high + 0.55, w + 0.12, high + 0.55, 0.16, 0.42, S.ivory)
  b.tri(m(-w, high + 0.6, 0.12), m(w, high + 0.6, 0.12), m(0, high + 1.5, 0.12), BLUE); for (const s of SIDES) bar(b, m, s * (w + 0.18), high + 0.66, 0, high + 1.6, 0.2, 0.42, WHITE)
  if (near(b)) on(b, map, u, high + 0.98, 0.14, () => b.at(0, 0, 0, () => b.lathe([[0.27, 0], [0.2, 0.08], [0, 0.12]], 8, S.gilt), 0, 1, pi / 2)) // a gilt boss
}
function longWall(b, s) { // s = 1: towards Peace, -1: towards Augustus. u runs along the wall; z = s * u
  const map = s > 0 ? faceTo(D.face, 0, -pi / 2) : faceTo(-D.face, 0, pi / 2), U = (z) => s * z, z0 = -25.4, z1 = 42.6, u0 = min(U(z0), U(z1)), u1 = max(U(z0), U(z1)), w = s > 0 ? walls.peace : walls.augustus, d = U(w.door), hole = [d - w.half - 0.04, d + w.half + 0.04, 0, w.high]
  if (b.level) K.veneer(b, map, u0, u1, marble, { holes: [hole], du: 4.8 }); else { pane(b, map, u0, u1, 1.7, TOP + 0.55, 0, WHITE); pane(b, map, u0, u1, 0, 1.7, 0.02, S.pavonazzetto) }
  portal(b, map, d, w.half, w.high)
  // the step under the columns, open before the door
  const gap = 1.8, x0 = D.strip * s, n = near(b) ? 12 : 1
  for (const [a, c] of [[z0, w.door - gap], [w.door + gap, z1]]) {
    const m = near(b) ? round((c - a) / 2.4) : 1
    for (let i = 0; i < m; i++) { const p = a + ((c - a) * i) / m, q = a + ((c - a) * (i + 1)) / m, tone = b.jit(i % 2 ? WHITE : PALE, b.level ? 0.03 : 0); K.slab(b, min(x0, D.face * s), max(x0, D.face * s), p, q, F, tone); const f = [[x0, 0, s > 0 ? p : q], [x0, 0, s > 0 ? q : p], [x0, F, s > 0 ? q : p], [x0, F, s > 0 ? p : q]]; b.quad(...f, S.shade) }
    if (b.level) for (const [z, e] of [[w.door - gap, 1], [w.door + gap, -1]]) { const f = [[D.strip * s, 0, z], [D.face * s, 0, z], [D.face * s, F, z], [D.strip * s, F, z]]; b.quad(...(s * e > 0 ? f : f.reverse()), S.shade) }
  }
  if (b.level) { const p = (D.strip - 0.06) * s, q = (D.X - 0.47) * s; K.slab(b, min(p, q), max(p, q), w.door - gap, w.door + gap, 0.036, 0x9aa3b2) }
  const zs = range(D.bays).map(colZ), us = zs.map(U).sort((p, q) => p - q)
  us.forEach((u, i) => on(b, map, u, 0, 0, () => overColumn(b, i + (s > 0 ? 0 : 2))))
  const list = [u0 + (s > 0 ? 0 : 0), ...us, u1]
  // the nation that survives stands over Arachne, on the Peace side near the temple, as she does today
  for (let i = 0; i < list.length - 1; i++) { const a = list[i], c = list[i + 1], mid = (a + c) / 2, end = i === 0 || i === list.length - 2, k = s > 0 ? round((mid + 7.05) / D.bay) + 20 : i + 1; between(b, map, a, c, k, { figure: true }); if (b.level && abs(mid - d) > 2) panel(b, map, mid, end ? 2.2 : 3.1) }
  if (near(b)) for (const z of s > 0 ? [28.95, 14.55, -4.65, -19.05] : [33.75, 9.75, -4.65, -19.05]) { /* lamps hang on the wall beside the columns */ const u = U(z) + 1.0, p = map(u, 3.3, 0.0); K.torch(b, p[0], p[1], p[2], s > 0 ? -pi / 2 : pi / 2, { power: 6, halo: 0.8 }) }
  if (near(b)) for (const e of [-1, 1]) { const p = map(d + e * (w.half + 0.95), 3.0, 0); K.torch(b, p[0], p[1], p[2], s > 0 ? -pi / 2 : pi / 2, { power: 5 }) }
}
// ------------------------------------------------------------------------------------------------------------ paving, and those who make a living on it
const route = (x, z) => { const t = max(0, min(1, (6 - z) / 22)), c = 11.6 * t * t * (3 - 2 * t); return min(abs(x - c), 9) } // the line everybody walks
function paving(b) {
  const keep = (x, z) => !(abs(x) < 7.2 && z < -12.2), base = mix(WHITE, S.shade, 0.35), x = D.strip
  if (!near(b)) { const c = dim(mix(WHITE, S.shade, 0.5), 0.86); K.slab(b, -x, x, -11.6, 43, 0.02, c); for (const s of SIDES) K.slab(b, min(s * 7, s * x), max(s * 7, s * x), -26.2, -11.6, 0.02, c); return }
  // long white slabs, 1.65 x 0.56 m, that run the way people walk; the path everybody takes is worn paler
  const nx = 49, w = (2 * x) / nx, long = 1.66
  K.slab(b, -x, x, -26.3, 43.2, 0.008, 0xbcae98)
  for (let i = 0; i < nx; i++) for (let z = -26.3 - ((i * 3) % 5) * 0.33; z < 43.2; z += long) {
    const a = -x + i * w, p = max(z, -26.3), q = min(z + long, 43.2), m = a + w / 2, n = (p + q) / 2
    if (q - p < 0.2 || !keep(m, n) || n > endZ(m) + 0.9 || n < wingZ(m) - 0.9) continue
    const worn = max(0, 1 - route(m, n) / 3.6); b.quad([a + 0.014, 0.03, q - 0.014], [a + w - 0.014, 0.03, q - 0.014], [a + w - 0.014, 0.03, p + 0.014], [a + 0.014, 0.03, p + 0.014], b.jit(mix(dim(base, 0.86), WHITE, worn * 0.9), 0.035))
  }
  // the great drain runs underneath: two round covers with a face to swallow the rain
  for (const z of [28.4, 2.2]) b.at(-1.6, 0.035, z, () => { b.lathe([[0.72, 0], [0.66, 0.03], [0.5, 0.012], [0, 0.03]], 12, [S.shade, S.ivory, 0x8792a4]); for (const [p, q] of [[-0.17, -0.12], [0.17, -0.12], [0, 0.2]]) b.at(p, 0.035, q, () => b.lathe([[0.075, 0.005], [0, 0.005]], 6, C.dark)) })
}
const ball = (b, x, y, z, r, c) => b.at(x, y, z, () => b.lathe([[0, -r], [r, 0], [0, r]], 5, c))
const basket = (b, x, z, r, h, colours) => b.at(x, 0, z, () => { b.lathe([[r * 0.72, 0, 0.8], [r, h]], 8, P.sack || 0xc99a5b); b.at(0, h * 0.8, 0, () => b.lathe([[r * 0.95, 0], [0, 0.02]], 8, dim(0xc99a5b, 0.6))); colours.forEach((c, i) => { const a = (i * tau) / max(1, colours.length - 1), q = i ? r * 0.52 : 0; ball(b, sin(a) * q, h + (i ? 0.02 : 0.14), cos(a) * q, r * 0.38, c) }) })
const WOOL = [0x7a3f8c, 0x2f6da6, 0xb5383a, 0xe0c9a0, 0x4f8a5b]
const stool = (b, x, z, h = 0.45) => { b.box(x, h - 0.08, z, 0.5, 0.08, 0.5, C.wood, 'fblrtd'); for (const s of SIDES) b.box(x + s * 0.18, 0, z, 0.07, h - 0.08, 0.36, dim(C.wood, 0.8), 'fblr') }
function pedlars(b) {
  if (!b.level) return
  const at = (k, fn, turn = 0) => b.at(things[k][1 - 1], 0, things[k][1], fn, turn)
  // wool for sale under the goddess of weaving
  at('wool', () => { b.box(0, 0.05, 0, 2.5, 0.02, 1.2, 0x9c4a8a, 't'); if (!near(b)) return; [[-0.8, 0.1, 0.42, 0.5], [0.05, -0.2, 0.36, 0.42], [0.85, 0.15, 0.42, 0.55]].forEach(([x, z, r, h], i) => basket(b, x, z, r, h, range(5).map((j) => WOOL[(i * 2 + (j % 2)) % 5]))); for (let i = 0; i < 4; i++) b.at(-0.5 + i * 0.36, 0.07, 0.42, () => b.box(0, 0, 0, 0.3, 0.12, 0.26, WOOL[i], 'fblrt')) }, pi / 2)
  // a weaver at her upright loom
  at('loom', () => { for (const s of SIDES) b.box(s * 0.85, 0, 0.1, 0.12, 2.3, 0.12, C.wood, 'fblrt'); b.box(0, 2.2, 0.1, 2.0, 0.13, 0.15, C.wood, 'fblrtd'); if (!near(b)) return b.both(() => pane(b, faceTo(0, 0.1), -0.7, 0.7, 0.5, 2.2, 0, 0x7a3f8c)); b.both(() => { const m = faceTo(0, 0.1); pane(b, m, -0.72, 0.72, 1.35, 2.2, 0, 0x7a3f8c); for (let i = 0; i < 5; i++) pane(b, m, -0.6 + i * 0.26, -0.44 + i * 0.26, 1.55, 1.75, 0.02, S.gilt); pane(b, m, -0.72, 0.72, 2.02, 2.1, 0.02, BLUE); for (let i = 0; i < 9; i++) pane(b, m, -0.69 + i * 0.17, -0.66 + i * 0.17, 0.35, 1.35, 0, 0xe8d9b8) }); for (let i = 0; i < 5; i++) b.box(-0.6 + i * 0.3, 0.22, 0.1, 0.16, 0.18, 0.12, P.clay, 'fblrt'); basket(b, 0.65, -0.55, 0.3, 0.35, WOOL.slice(0, 3)) }, pi / 2)
  // a letter-writer's table, a cobbler, sandals laid out
  at('scribe', () => { b.box(0, 0.7, 0, 1.0, 0.08, 0.7, C.wood, 'fblrtd'); for (const s of SIDES) b.box(s * 0.4, 0, 0, 0.08, 0.7, 0.55, dim(C.wood, 0.8), 'fblr'); if (near(b)) { b.box(-0.1, 0.78, 0.05, 0.4, 0.04, 0.3, 0x5a2a1c, 'flrt'); b.quad([-0.27, 0.825, 0.17], [0.07, 0.825, 0.17], [0.07, 0.825, -0.07], [-0.27, 0.825, -0.07], 0x3b2c28); b.limb([0.25, 0.8, -0.15], [0.35, 0.8, 0.25], 0.05, 0.05, P.linen, 5) } }, pi / 2)
  for (const k of ['cobbler', 'shoes']) at(k, () => { b.box(0, 0, 0, k === 'shoes' ? 2.1 : 1.5, 0.42, 0.7, C.wood, 'fblrt'); if (near(b)) for (let i = 0; i < (k === 'shoes' ? 5 : 3); i++) for (const e of [-0.07, 0.07]) b.box(-0.55 + i * 0.32 - (k === 'shoes' ? 0.15 : 0) + e, 0.42, 0.05, 0.1, 0.09, 0.32, [0x7c3f22, C.wine, 0xb0753a][i % 3], 'flrt') }, (k === 'cobbler' ? -1 : 1) * pi / 2)
  // a litter set down near the way to Peace, its bearers gone for a drink
  at('litter', () => {
    for (const s of SIDES) b.box(s * 0.62, 0.42, 0, 0.09, 0.09, 3.1, C.wood, 'fblrtd')
    b.box(0, 0.36, 0, 1.2, 0.3, 1.9, 0x5b3a78, 'fblrtd'); for (const x of SIDES) for (const z of SIDES) { b.box(x * 0.55, 0, z * 0.88, 0.09, 2.0, 0.09, C.wood, 'fblr') }
    b.box(0, 1.98, 0, 1.36, 0.1, 2.06, C.wood, 'fblrd'); b.lathe([[1.16, 2.08], [0, 2.3]], 4, BLUE, 0, tau, pi / 4)
    b.both(() => { for (const x of SIDES) for (const z of SIDES) b.quad([x * 0.6, 0.62, z * 0.88], [x * 0.6, 0.62, z * 0.42], [x * 0.6, 1.98, z * 0.3], [x * 0.6, 1.98, z * 0.88], 0xd8cfe6, 0.8, 1, 1, 0.8) })
  })
}
function colonnade(b) {
  paving(b); for (const s of SIDES) longWall(b, s); pedlars(b)
  for (const [x, z] of lampStands) { if (near(b)) b.at(x, 0.03, z, () => K.lampStand(b, 2.6)); lamp(b, x, 3.0, z, 7, 1.1) }
}
// ------------------------------------------------------------------------------------------------------------ the bent end walls and the horseshoe court
const endIn = arcIn(0, D.end.z - D.end.r, D.end.r, pi), endOut = arcOut(0, D.end.z - D.end.r, D.end.r + D.end.thick, 0) // endIn: x = -u; endOut: x = u
const wingIn = arcIn(0, D.wing.z + D.wing.r, D.wing.r, 0), wingOut = arcOut(0, D.wing.z + D.wing.r, D.wing.r + D.wing.thick, pi) // wingIn: x = u; wingOut: x = -u
const openings = (list, flip = 1) => list.map(({ u, half, spring }) => [flip * u - half, flip * u + half, 0, spring + half])
function arched(b, map, { u, half, spring }, stone, { ring = 0.42, h = 0.09, other = LILAC, n = 11, top = spring + half, tuck = 0 } = {}) { const m = (a, v, q) => map(u + a, v, q); K.overArch(b, (a, v, q) => m(a, v, q - tuck), half, spring, half + (tuck ? 0.03 : 0), top, stone, { n: 10 }); K.wedges(b, m, half, ring, spring, WHITE, { n, h, other }); if (b.level) for (const s of SIDES) bar(b, m, s * (half + 0.2), 0, s * (half + 0.2), spring - 0.1, 0.36, 0.07, WHITE), bar(b, m, s * half - s * 0.04, spring - 0.05, s * (half + 0.44), spring - 0.05, 0.16, 0.14, S.ivory) }
function southWest(b) {
  const L = b.level, e = D.end, list = [{ ...e.side, u: -e.side.u }, { u: 0, ...e.mid }, e.side], holes = openings(list), X = 16.45, high = D.shared
  // towards the square
  if (L) K.veneer(b, endIn, -X, X, marble, { holes, du: 3.6 }); else skin(b, endIn, -X, X, 0, TOP + 0.55, WHITE, { holes, du: 8, dv: 99, vary: 0 })
  for (const q of list) arched(b, endIn, q, WHITE)
  const us = [...e.cols.map((u) => -u).reverse(), ...e.cols], l = [-X, ...us, X]
  us.forEach((u, i) => on(b, endIn, u, 0, 0, () => overColumn(b, i + 1, { block: 1 })))
  for (let i = 0; i < l.length - 1; i++) between(b, endIn, l[i], l[i + 1], i + 2, { step: 3.8, figure: i > 0 && i < 6 })
  if (L) for (const u of [-5.4, 5.4]) { panel(b, endIn, u, 1.7, 2.35, 6.6) }
  // towards the Basilica: pale dressed stone
  const line = ((high - 0.35) / 8) * 4, cut = holes.map((q) => [q[0], q[1], 0, line]) // the courses stop at a joint over the arches
  K.ashlar(b, endOut, -17.36, 17.36, 0, high - 0.35, S.travertine, { holes: cut, course: 1.7, block: 4.6, vary: 0.05 }); for (const q of list) { arched(b, endOut, q, S.travertine, { h: 0.12, top: line, tuck: 0.012 }) }
  for (const q of list) K.archWay(b, (a, v, h) => endOut(q.u + a, v, h), q.half, q.spring, e.thick, PALE, WHITE, 9)
  if (L) for (const q of list) { const z = endZ(q.u); K.slab(b, q.u - q.half, q.u + q.half, z - 0.1, z + e.thick + 0.1, 0.045, 0x8792a4) }
  K.run(b, endOut, -17.36, 17.36, L ? [[0, high - 0.6, 0.7], [0.2, high - 0.4], [0.3, high - 0.3], [0.3, high], [-1.1, high + 0.02]] : [[0, high - 0.6], [0.3, high], [-1.1, high]], [S.travertine, S.ivory, S.ivory, S.travertine], { step: L ? 6 : 9 })
  pane(b, (u, v, h) => endIn(u, v, h), -X, X, ATTIC - 0.05, high, -0.02, S.travertine)
  for (const s of SIDES) { const p = endIn(s * 17.36, 0, 0), q = endOut(-s * 17.36, 0, 0), f = [[p[0], 0, p[2]], [q[0], 0, q[2]], [q[0], high, q[2]], [p[0], high, p[2]]]; b.both(() => b.quad(...f, S.travertine)) }
  // square piers at both corners: they finish the neighbours' long walls
  for (const s of SIDES) { const x0 = D.pier, x1 = 17.42, z1 = 45.05, c = s * (x0 + x1) / 2, w = (x1 - x0) / 2, o = { du: L ? 1.4 : 9, dv: L ? 1.71 : 99, vary: L ? 0.05 : 0 }; skin(b, faceTo(c, z1), -w, w, 0, high, S.travertine, o); for (const [x, e, z0] of [[s * x0, -s, 42.9], [s * x1, s, 42.55]]) skin(b, faceTo(x, (z0 + z1) / 2, (e * pi) / 2), -(z1 - z0) / 2, (z1 - z0) / 2, 0, high, S.travertine, o); b.box(c, high, 43.85, 2 * w + 0.2, 0.32, 2.5, S.ivory, 'fblrtd') }
  if (near(b)) for (const u of [-3.45, 3.45]) { const p = endOut(u, 3.4, 0); K.torch(b, p[0], p[1], p[2], 0) }
}
function wings(b) { // the walls on both sides of the temple: an arch on the right, its twin on the left with doors that stay shut
  const L = b.level, w = D.wing, A = w.arch, X = 16.45, high = D.shared
  for (const s of SIDES) {
    const a = s > 0 ? w.from : -X, c = s > 0 ? X : -w.from, arch = { ...A, u: s * A.u }, holes = openings([arch])
    if (L) K.veneer(b, wingIn, a, c, marble, { holes, du: 3 }); else skin(b, wingIn, a, c, 0, TOP + 0.55, WHITE, { holes: s > 0 ? holes : [], du: 9, dv: 99, vary: 0 })
    if (L || s > 0) arched(b, wingIn, arch, WHITE)
    const us = w.cols.map((u) => s * u).sort((p, q) => p - q), l = [a, ...us, c]
    us.forEach((u, i) => on(b, wingIn, u, 0, 0, () => overColumn(b, i + 3 + s, { block: 1 })))
    for (let i = 0; i < 3; i++) between(b, wingIn, l[i], l[i + 1], i + 4 + s, { step: 3, figure: i === 1 })
    if (s > 0) { K.archWay(b, (u, v, h) => wingIn(A.u + u, v, h), A.half, A.spring, w.thick, PALE, WHITE, 9); if (L) K.slab(b, A.u - A.half, A.u + A.half, wingZ(A.u, w.thick) - 0.1, wingZ(A.u) + 0.1, 0.045, 0x8792a4) }
    else { // bronze doors with owls' eyes for bosses
      const m = (u, v, h) => wingIn(-A.u + u, v, h); K.archWay(b, m, A.half, A.spring, 0.42, PALE, WHITE, 9); pane(b, m, -A.half, A.half, 0, A.spring, -0.4, dim(BRONZE, 0.8)); K.overArch(b, (u, v, h) => m(u, v, h - 0.4), 0.01, A.spring, 0.01, A.spring, BLUE); pane(b, m, -A.half, A.half, A.spring, A.spring + A.half, -0.42, BLUE)
      if (L) for (const e of SIDES) for (const [v0, v1] of [[0.25, 1.75], [2.0, 3.75]]) K.framed(b, m, e * 0.95 - 0.8, e * 0.95 + 0.8, v0, v1, BRONZE, GREEN, { t: 0.16, h: -0.36 }); if (near(b)) { bar(b, m, 0, 0, 0, A.spring, 0.1, 0.1, S.gilt, -0.4); bar(b, m, -A.half, A.spring, A.half, A.spring, 0.2, 0.1, WHITE, -0.4) }
    }
    // above the roofs behind, and the coping
    const back = (u, v, h) => wingOut(-u, v, h), bu = s > 0 ? [-17.0, -7.0] : [7.0, 17.0]
    if (L) skin(b, wingOut, bu[0], bu[1], 6.9, high - 0.3, S.tufa, { du: 3.4, dv: 1.75, vary: 0.07 }); else pane(b, wingOut, bu[0], bu[1], 6.9, high, 0, S.tufa)
    K.run(b, wingOut, bu[0], bu[1], [[0, high - 0.4, 0.7], [0.2, high - 0.3], [0.2, high], [-1.05, high + 0.01]], [S.travertine, S.travertine, S.travertine], { step: 9 }); pane(b, wingIn, a, c, ATTIC - 0.05, high, -0.02, S.travertine)
  }
  if (near(b)) for (const u of [9.15 + 0.62, 14.75 - 0.62]) { const p = wingIn(u, 3.2, 0.02); K.torch(b, p[0], p[1], p[2], 0) }
}
function horseshoe(b) { // the way in from the Subura: a court like a horseshoe, two rows high
  const L = b.level, S0 = D.shoe, r = S0.r, R = r + S0.thick, zf = -45, m = arcIn(S0.x, S0.z, r, pi), o = arcOut(S0.x, S0.z, R, 0), rad = pi / 180, q = (r * pi) / 2, one = 4.75, two = one + 0.95, top = S0.high
  const all = S0.at.map((t) => ({ u: -t * rad * r, half: S0.arch, spring: S0.spring, open: S0.open.includes(t), t }))
  if (!L) { skin(b, m, -q, q, 0, one, WHITE, { holes: openings(all.filter((a) => a.open)), du: 2, dv: 99, vary: 0 }); skin(b, m, -q, q, one, top, PALE, { du: 2, dv: 99, vary: 0 }); for (const a of all) { const k = (u, v, h) => m(a.u + u, v, h); pane(b, k, -a.half, a.half, 0, a.spring + 0.95, a.open ? -0.7 : 0.17, a.open ? 0x4b4450 : BLUE); if (!a.open) pane(b, k, -0.32, 0.32, 0, 3.1, 0.3, WHITE); pane(b, k, -0.9, 0.9, two + 0.65, top - 1.45, 0.14, BLUE) } }
  else {
    K.veneer(b, m, -q, q, [[0, 0.5, S.shade, 0.07], [0.5, one, 'luna']], { holes: openings(all), du: 1.4, curved: true })
    for (const a of all) {
      arched(b, m, a, WHITE, { ring: 0.34, n: 9 }); const k = (u, v, h) => m(a.u + u, v, h)
      K.archWay(b, k, a.half, a.spring, a.open ? S0.thick : 0.5, PALE, WHITE, 8)
      if (!a.open) { pane(b, k, -a.half, a.half, 0, a.spring + a.half, -0.5, BLUE); if (near(b)) on(b, k, 0, 0, -0.1, () => { b.box(0, 0, 0, 1.1, 0.9, 0.7, S.ivory, 'flrt'); b.at(0, 0.9, 0, () => K.figure(b, a.t ? 'toga' : 'lady', { stone: WHITE, robe: S.ivory, cloak: PALE, fine: 0 }), 0, 2.3) }) }
    }
    for (const t of [-90, -54, -18, 18, 54, 90]) { on(b, m, -t * rad * r * 0.985, 0, 0, () => K.pilaster(b, { w: 0.55, h: one, out: 0.16, shaft: PALE, flutes: near(b) ? 2 : 0 })); on(b, m, -t * rad * r * 0.985, two, 0, () => K.pilaster(b, { w: 0.48, h: top - 0.9 - two, out: 0.13, shaft: PALE, flutes: near(b) ? 2 : 0 })) }
    K.beam(b, m, -q, q, one, 0.95, { plain: true, step: 1.7, out: 0.3, frieze: S.shade }); skin(b, m, -q, q, two, top - 0.9, PALE, { du: 2, dv: 9 }); K.beam(b, m, -q, q, top - 0.9, 0.88, { plain: true, step: 1.7, out: 0.38, frieze: S.shade })
    for (const a of all) { const t = a.t * rad, flat = faceTo(S0.x + r * sin(t), S0.z + r * cos(t), t + pi), k = (u, v, h) => flat(u, v, h + 0.11); K.framed(b, k, -1.05, 1.05, two + 0.5, top - 1.3, WHITE, BLUE, { t: 0.16, h: 0.05 }); if (near(b)) on(b, k, 0, (two + top - 0.8) / 2, 0.1, () => b.at(0, 0, 0, () => { b.lathe([[0.62, 0], [0.5, 0.1], [0, 0.14]], 10, [WHITE, LILAC]) }, 0, 1, pi / 2)) }
  }
  // straight arms to the street, their ends, the outside of the curve above the roofs, the top
  for (const s of SIDES) {
    const f = faceTo(S0.x + s * r, (S0.z + zf) / 2, (-s * pi) / 2), l = (S0.z - zf) / 2, e = faceTo(S0.x + s * (r + S0.thick / 2), zf, pi), h = S0.thick / 2
    if (L) { K.veneer(b, f, -l, l, [[0, 0.5, S.shade, 0.07], [0.5, two, 'luna'], [one, two, S.ivory, 0.1], [two, top, PALE]], { du: 9 }); K.run(b, f, -l, l, [[0, top - 0.4], [0.36, top - 0.25], [0.36, top]], [S.ivory, WHITE], { step: 9 }) } else pane(b, f, -l, l, 0, top, 0, WHITE)
    pane(b, e, -h, h, 0, top, 0, WHITE); if (L) b.at(S0.x + s * (r + h), 0, zf, () => { K.pilaster(b, { w: 0.74, h: top - 0.95, out: 0.14, shaft: VEINED, flutes: 3 }); b.box(0, top - 0.95, 0.04, 1.1, 0.95, 0.5, WHITE, 'flrtd') }, pi)
    pane(b, faceTo(S0.x + s * R, (S0.z + zf) / 2, (s * pi) / 2), -l, l, 6.5, top, 0, S.tufa); K.slab(b, S0.x + s * (r + h) - h, S0.x + s * (r + h) + h, zf, S0.z, top, S.travertine)
  }
  skin(b, o, (-R * pi) / 2, (R * pi) / 2, 7.6, top, S.tufa, { du: L ? 1.9 : 4.6, dv: L ? 1.6 : 99, vary: 0.06 })
  for (let i = 0, n = L ? 14 : 6; i < n; i++) { const g = (k, d) => o((-R * pi) / 2 + (R * pi * k) / n, top, d), a = g(i, 0), c = g(i + 1, 0), d = g(i + 1, -S0.thick - 0.1), f = g(i, -S0.thick - 0.1); b.quad(a, c, d, f, S.travertine) }
  // the street comes in: basalt, and stone posts to keep the carts out
  if (near(b)) {
    K.slab(b, S0.x - r, S0.x + r, zf, S0.z, 0.028, 0x8f7b62); for (let i = 0; i < 12; i++) { const g = (k) => m(-q + (2 * q * k) / 12, 0.028, 0), p = g(i), c = g(i + 1); b.tri([S0.x, 0.028, S0.z], c, p, 0x8f7b62) }
    const w = 1.28; for (let i = 0; i < 10; i++) for (let z = zf + (i % 2) * 0.4 - 0.4; z < -36; z += 1.05) { const x = S0.x - r + i * w, p = max(z, zf), n = z + 1.05, c = [x + w / 2, (p + n) / 2]; if (n - p < 0.3 || (c[1] > S0.z && hypot(c[0] - S0.x, c[1] - S0.z) > r - 0.25)) continue; const j = () => (b.rand() - 0.5) * 0.16; b.quad([x + 0.05 + j() * 0.4, 0.045, n - 0.05 + j()], [x + w - 0.05 + j() * 0.4, 0.045, n - 0.05 + j()], [x + w - 0.05, 0.045, p + 0.04 + j()], [x + 0.05, 0.045, p + 0.04 + j()], b.jit(BASALT[(i * 3 + round(z)) & 3], 0.06)) }
  } else K.slab(b, S0.x - r, S0.x + r, zf, -36.6, 0.01, 0x6a6765)
  if (L) for (const p of D.posts) b.at(p, 0, -44.55, () => b.lathe([[0.25, 0, 0.8], [0.23, 0.7], [0.17, 0.88], [0, 0.95]], 6, S.travertine))
  if (near(b)) for (const t of [-54, 18]) { const p = m(-t * rad * r + 0.0, 3.3, 0.14); K.torch(b, p[0], p[1], p[2], pi - t * rad * -1, { power: 5.5 }) }
}
function backs(b) { // the outer walls beyond the neighbours, the street front beside the court, and the roofs behind the temple
  const L = b.level, S0 = D.shoe, high = D.shared, zf = -45, xl = S0.x - S0.r - S0.thick, xr = S0.x + S0.r + S0.thick
  for (const [s, z0] of [[1, -35], [-1, -32.5]]) {
    const l = (z0 - zf) / 2, mid = (z0 + zf) / 2
    K.ashlar(b, faceTo(s * (D.X + 0.5), mid, (s * pi) / 2), -l, l, 0, high - 0.35, S.tufa, { course: 1.7, block: 4.2 }); pane(b, faceTo(s * (D.X - 0.5), mid, (-s * pi) / 2), -l, l, 6, high - 0.35, 0, S.tufa); b.box(s * D.X, 0, mid, 1, high - 0.35, 2 * l, S.tufa, 'fb'); b.box(s * D.X, high - 0.35, mid, 1.3, 0.35, 2 * l + 0.1, S.travertine, 'fblrtd')
  }
  // street front: left of the court the temple's store rooms, right of it a blank bay
  const w0 = 16.4, y1 = 9.4, f = faceTo((xl - w0) / 2, zf, pi), l = (xl + w0) / 2, door = [-3.9, -2.5, 0, 2.9], wins = [-5.6, -1.2, 1.4, 4.0].map((u) => [u - 0.42, u + 0.42, 5.6, 6.8])
  K.ashlar(b, f, -l, l, 0, y1 - 0.3, S.tufa, { holes: L ? [door, ...wins] : [], course: 1.0, block: 2.4 }); K.run(b, f, -l, l, [[0, y1 - 0.4, 0.7], [0.3, y1 - 0.15], [0.3, y1 + 0.05], [-0.6, y1 + 0.05]], [S.travertine, S.travertine, S.shade], { step: 9 })
  if (L) { for (const [a, c, v0, v1] of wins) { b.lit(near(b) ? 1.4 : 0, () => pane(b, f, a, c, v0, v1, -0.2, 0x80492a)); bar(b, f, a - 0.12, v0 - 0.08, c + 0.12, v0 - 0.08, 0.16, 0.12, S.travertine); pane(b, f, (a + c) / 2 - 0.03, (a + c) / 2 + 0.03, v0, v1, -0.05, P.iron) } pane(b, f, door[0], door[1], 0, 2.9, -0.2, C.wood); for (const u of [door[0] - 0.12, door[1] + 0.12]) bar(b, f, u, 0, u, 2.9, 0.24, 0.12, S.travertine); bar(b, f, door[0] - 0.24, 3.05, door[1] + 0.24, 3.05, 0.3, 0.16, S.travertine) }
  else pane(b, f, door[0], door[1], 0, 2.9, 0.05, 0x4a2c20)
  const g = faceTo((xr + 16.4) / 2, zf, pi), h = (16.4 - xr) / 2; K.ashlar(b, g, -h, h, 0, y1 - 0.3, S.tufa, { course: 1.0, block: 2.0 }); K.run(b, g, -h, h, [[0, y1 - 0.4, 0.7], [0.3, y1 - 0.15], [0.3, y1 + 0.05], [-0.6, y1 + 0.05]], [S.travertine, S.travertine, S.shade], { step: 9 })
  // roofs rise from the street to the bent walls, cut round the horseshoe
  const zb = -27.4, za = -44.7, Y = (z) => 9.35 + ((z - za) / (zb - za)) * 1.5, edge = (z, s) => { const d = z - S0.z, q = d <= 0 ? S0.r + S0.thick - 0.1 : sqrt(max(0, (S0.r + S0.thick - 0.1) ** 2 - d * d)); return S0.x + s * q }
  const roof = (xa, xc, z0, z1, len) => { K.ribRoof(b, (u, t, k) => { const z = z0 + (z1 - z0) * t, a = xa(z), c = xc(z); return [c + (a - c) * u, Y(z) + k, z] }, len, { pitch: 1.5, rows: 3 })
    if (near(b)) for (const j of [1, 2]) { const z = z0 + ((z1 - z0) * j) / 3, p = min(xa(z), xc(z)), q = max(xa(z), xc(z)); b.quad([q, Y(z) - 0.04, z], [p, Y(z) - 0.04, z], [p, Y(z) + 0.05, z], [q, Y(z) + 0.05, z], TILE[1]) } } // the edge of each row of tiles
  const back = D.back + 0.1
  for (const s of SIDES) pane(b, faceTo(s * 11.6, back + 0.03, pi), -4.8, 4.8, Y(back) - 0.5, Y(back) + 0.05, 0, TILE[1]) // closes the step between the upper and the lower roof
  if (!L) { // far: the same roofs in a few slices that follow the curve
    const zs = [za, S0.z, -40, -38, -36.6, S0.z + S0.r + S0.thick - 0.1, back]
    for (const s of SIDES) { const o = s * 16.4; for (let i = 0; i < 6; i++) { const [p, q] = [zs[i], zs[i + 1]], e = (z) => (z > S0.z + S0.r + S0.thick - 0.11 ? S0.x : edge(z, s)), f = [[e(p), Y(p), p], [o, Y(p), p], [o, Y(q), q], [e(q), Y(q), q]]; b.quad(...(s > 0 ? f : f.reverse()), TILE[2]) } const g = [[s * 7, Y(back), back], [o, Y(back), back], [o, Y(zb), zb], [s * 7, Y(zb), zb]]; b.quad(...(s > 0 ? g : g.reverse()), TILE[2]) }
    return
  }
  roof(() => -16.4, () => -7, back, zb, 9.4); roof(() => -16.4, (z) => (hypot(0, 0), z > S0.z + 7 ? S0.x : edge(z, -1)), za, back + 0.45, 16)
  roof(() => 7, () => 16.4, back, zb, 9.4); roof((z) => (z > S0.z + 7 ? S0.x : edge(z, 1)), () => 16.4, za, back + 0.45, 6)
}
function ends(b) { southWest(b); wings(b); horseshoe(b); backs(b) }

// ------------------------------------------------------------------------------------------------------------ the temple
function owl(b, s = 1, body = S.gilt) { // looking +z, 1 tall
  b.at(0, 0, 0, () => {
    b.at(0, 0, 0, () => b.lathe([[0.12, 0], [0.27, 0.22], [0.27, 0.5], [0.2, 0.66]], 8, body), 0, [1, 1, 0.75]); b.at(0, 0.8, 0.02, () => b.lathe([[0.2, -0.16], [0.29, 0], [0.24, 0.17], [0, 0.22]], 8, body), 0, [1, 1, 0.8])
    for (const e of SIDES) { b.at(e * 0.115, 0.82, 0.23, () => b.lathe([[0.12, 0], [0.1, 0.03], [0, 0.03]], 7, [WHITE, WHITE]), 0, 1, pi / 2); b.at(e * 0.115, 0.82, 0.262, () => b.lathe([[0.05, 0], [0, 0.02]], 5, C.dark), 0, 1, pi / 2); b.both(() => b.quad([e * 0.24, 0.6, 0], [e * 0.34, 0.45, -0.05], [e * 0.26, 0.05, -0.12], [e * 0.16, 0.12, 0.1], dim(body, 0.75))); b.tri([e * 0.1, 0.98, 0.1], [e * 0.24, 0.95, 0.05], [e * 0.24, 1.14, 0.06], body) }
    b.box(0, 0.7, 0.25, 0.07, 0.12, 0.08, C.dark, 'flr')
  }, 0, s)
}
function temple(b) {
  const L = b.level, x = D.side, st = D.stair, X = D.across[2] + 0.48, z0 = D.row + 0.48, zb = D.back, rise = POD / D.steps
  for (const s of SIDES) mirror(b, s, () => { // podium and the cheeks beside the steps
    const len = D.cheek - D.back, m = faceTo(x, (D.cheek + D.back) / 2, pi / 2), f = faceTo((st + x) / 2, D.cheek), w = (x - st) / 2, bands = [[0, 0.34, S.ivory, 0.12], [0.34, POD - 0.3, LILAC], [POD - 0.3, POD, S.ivory, 0.14]]
    if (L) { K.veneer(b, m, -len / 2, len / 2, bands, { du: 2.2 }); K.veneer(b, f, -w, w + 0.12, bands, { du: 2 }) } else { pane(b, m, -len / 2, len / 2, 0, POD, 0, LILAC); pane(b, f, -w, w, 0, POD, 0, LILAC) }
    pane(b, faceTo(st, (D.front + D.cheek) / 2, -pi / 2), -(D.cheek - D.front) / 2, (D.cheek - D.front) / 2, 0, POD, 0, S.ivory); K.slab(b, st, x + 0.14, D.front, D.cheek + 0.14, POD, S.ivory)
    if (L) b.at((st + x) / 2, POD, D.cheek - 0.55, () => { b.box(0, 0, 0, 0.94, 0.5, 0.94, WHITE, 'fblrt'); b.at(0, 0.5, 0, () => owl(b, near(b) ? 1.5 : 1.5, BRONZE)) })
  })
  if (L) for (let i = 1; i <= D.steps; i++) { const y = POD - rise * i, z = D.front + D.run * (i - 1), n = near(b) ? 4 : 1; for (let k = 0; k < n; k++) { const a = -st + (2 * st * k) / n, c = a + (2 * st) / n; b.quad([a, y, z], [c, y, z], [c, y + rise, z], [a, y + rise, z], dim(S.ivory, 0.82)); if (i < D.steps) b.quad([a, y, z + D.run], [c, y, z + D.run], [c, y, z], [a, y, z], b.jit(WHITE, 0.03)) } }
  else b.quad([-st, 0, D.front + 4.1], [st, 0, D.front + 4.1], [st, POD, D.front], [-st, POD, D.front], dim(S.ivory, 0.88))
  if (near(b)) K.paving(b, { x0: -x, x1: x, z0: D.cellaFront, z1: D.front, y: POD, nx: 9, nz: 5, joint: 0, color: (i, j) => (i === 0 || i === 8 || j === 4 ? b.jit(0x98a2b4, 0.04) : (i + j) % 2 ? b.jit(LILAC, 0.03) : b.jit(WHITE, 0.03)) }); else K.slab(b, -x, x, D.cellaFront, D.front, POD, S.ivory)
  for (const [cx, cz, front] of templeCols) b.at(cx, POD, cz, () => { if (L) (column(b, { ...orderOf(D.height, 0.54), shaft: SHAFT, slim: !front }), veins(b, D.height, 0.54, 5, cx + cz)); else { b.box(0, 0, 0, 0.95, D.height - 1.1, 0.95, SHAFT, 'flr'); b.box(0, D.height - 1.1, 0, 1.4, 1.1, 1.4, WHITE, 'flr') } })
  // beam round the porch: the dedication in front, ox skulls and the tools of sacrifice along the sides
  if (L) { const [prof, cols] = K.beamProfile(b, HIGH, D.beams, { out: 0.3 }); b.frame(prof, -X, X, zb, z0, cols, near(b) ? 4 : 99, 'flr') } else b.frame([[0, HIGH], [0.02, HIGH + 1.4], [0.6, HIGH + 1.8], [0.6, HIGH + 2.1]], -X, X, zb, z0, [WHITE, S.shade, WHITE], 99, 'flr')
  for (const [m, l] of [[faceTo(0, z0), X], [faceTo(X, (zb + z0) / 2, pi / 2), (z0 - zb) / 2], [faceTo(-X, (zb + z0) / 2, -pi / 2), (z0 - zb) / 2]]) K.teeth(b, m, -l, l, HIGH, D.beams, { teeth: 0.8, out: 0.3 })
  if (near(b)) for (const s of SIDES) { const m = faceTo(s * X, 0, (s * pi) / 2); for (let i = 0; i < 6; i++) { const z = z0 - 0.75 - i * 1.45; on(b, m, -s * z, HIGH + 1.07, 0.05, () => (i % 2 ? (b.lathe([[0, -0.24], [0.13, -0.16], [0.09, 0.1], [0.14, 0.24]], 5, S.gilt, -pi / 2, pi / 2), b.limb([0.3, -0.24, 0.03], [0.42, 0.24, 0.03], 0.03, 0.05, S.gilt, 4)) : oxSkull(b, 0.4, WHITE))) } }
  const inner = X - 0.96, zi = z0 - 0.96
  if (L) {
    pane(b, faceTo(0, zi, pi), -inner, inner, HIGH, HIGH + 0.5, 0, S.ivory); for (const s of SIDES) mirror(b, s, () => { pane(b, faceTo(inner, (D.cellaFront + zi) / 2, -pi / 2), -(zi - D.cellaFront) / 2, (zi - D.cellaFront) / 2, HIGH, HIGH + 0.5, 0, S.ivory); pane(b, under((inner + X) / 2, HIGH, (D.cellaFront + z0) / 2), -0.48, 0.48, -(z0 - D.cellaFront) / 2, (z0 - D.cellaFront) / 2, 0, S.shade) })
    pane(b, under(0, HIGH, z0 - 0.48), -inner, inner, -0.48, 0.48, 0, S.shade); K.lozenges(b, under(0, HIGH + 0.5, 0), -inner, inner, D.cellaFront, zi, { nu: 8, nv: 4, stone: WHITE, heart: BLUE, other: LILAC })
  }
  // the room from outside, its bronze doors standing open
  const c = D.cella, y2 = HIGH + 0.52, h = D.door, f = faceTo(0, D.cellaFront)
  for (const s of SIDES) { const l = (D.cellaFront - D.back) / 2, m = faceTo(s * c, (D.cellaFront + D.back) / 2, (s * pi) / 2); if (L) K.ashlar(b, m, -l, l, POD, y2, WHITE, { course: 1.3, block: 3, vary: 0.03 }); else pane(b, m, -l, l, POD, y2, 0, WHITE); if (L) b.at(s * (c - 0.55), POD, D.cellaFront, () => K.pilaster(b, { w: 1.0, h: D.height, out: 0.16, shaft: LILAC })) }
  pane(b, faceTo(0, D.back, pi), -X, X, 9.5, HIGH + D.beams, 0, S.ivory)
  if (L) { skin(b, f, -c, c, POD, y2, WHITE, { holes: [[-h, h, POD, POD + D.doorHigh]], du: 2.2, dv: 2.4, vary: 0.03 }); K.doorway(b, (u, v, k) => f(u, v + POD, k), h, D.doorHigh, D.cellaFront - D.cellaDoor, { faces: 'f', t: 0.5, lintel: 0.85, trim: S.ivory, sill: 0x8792a4 }); for (const s of SIDES) if (near(b)) { panel(b, f, s * 4.2, 2.0, POD + 1.2, POD + 7.4); b.at(s * h, POD, D.cellaDoor - 0.02, () => leaf(b, h - 0.06), s > 0 ? pi / 2 - 0.12 : pi / 2 + 0.12) } }
  else { pane(b, f, -c, c, POD, y2, 0, WHITE); pane(b, f, -h, h, POD, POD + D.doorHigh, 0.05, 0x3d3a45) }
  // gable: an owl in an olive wreath
  const y = HIGH + D.beams, sl = D.slope, rake = [[-0.02, y - 0.5, 0.6], [0.24, y - 0.5, 0.6], [0.4, y - 0.46, 0.85], [0.4, y - 0.26, 0.6], [0.8, y - 0.26, 0.8], [0.8, y - 0.03], [0.92, y + 0.1], [0.92, y + 0.2], [0.68, y + 0.22]]
  if (near(b)) gable(b, { X, Z0: zb, Z1: z0, slope: sl, rake, colors: [S.shade, S.ivory, S.ivory, S.shade, WHITE, WHITE, BRONZE, WHITE], ledge: y, field: BLUE, fieldOut: 0.02, fieldTop: y - 0.4, eave: { y: y - 0.06, inset: 0.88 }, roofY: y + 0.12, cols: 12, rows: 5, back: 5, ridge: 6, shades: TILE, dentil: { out: 0.4, y: y - 0.46, pitch: 0.8, size: 0.26, h: 0.2, color: S.ivory }, steps: 4, cover: 0.34 })
  if (near(b)) b.box(0, y - 0.34, zb - 0.38, 2 * X + 1.6, 0.36, 0.78, S.ivory, 'blrtd') // the back cornice closes the gable from below
  if (!near(b)) {
    const o = 0.88, yr = (q) => y + 0.18 + sl * (X + o - q), zf = z0 + o, n = L ? 5 : 1
    b.tri([-X - o, y, z0 + 0.1], [X + o, y, z0 + 0.1], [0, yr(0) - 0.08, z0 + 0.1], BLUE); if (!L) pane(b, under(0, HIGH, (D.cellaFront + z0) / 2), -X, X, -(z0 - D.cellaFront) / 2, (z0 - D.cellaFront) / 2, 0, S.shade); if (!L) b.tri([-1.1, y + 0.3, z0 + 0.2], [1.1, y + 0.3, z0 + 0.2], [0, y + 2.3, z0 + 0.2], S.gilt)
    for (const s of SIDES) mirror(b, s, () => { for (let i = 0; i < n; i++) { const p = zf + ((zb - zf) * i) / n, q = zf + ((zb - zf) * (i + 1)) / n; b.quad([X + o, yr(X + o), p], [X + o, yr(X + o), q], [0, yr(0), q], [0, yr(0), p], TILE[i % 4]) } b.quad([0, yr(0) - 0.5, zf], [X + o, yr(X + o) - 0.42, zf], [X + o, yr(X + o), zf], [0, yr(0), zf], WHITE) }); b.quad([X + o, y - 0.1, zb], [-X - o, y - 0.1, zb], [-X - o, yr(X + o), zb], [X + o, yr(X + o), zb], S.ivory); b.tri([X + o, yr(X + o), zb], [-X - o, yr(X + o), zb], [0, yr(0), zb], S.ivory); b.tri([X - 0.5, y + 0.12, zb - 0.06], [-X + 0.5, y + 0.12, zb - 0.06], [0, yr(0) - 0.75, zb - 0.06], BLUE)
  }
  if (L) {
    b.at(0, y + 0.1, z0 + 0.14, () => {
      b.at(0, 0.22, 0.06, () => owl(b, 1.95)); for (let i = 0; i < 11; i++) for (const s of SIDES) { const a = 0.35 + i * 0.24, q = 1.42 + 0.05 * (i % 2), k = near(b) ? 1 : 0; if (k) b.at(s * sin(a) * q, 1.22 - cos(a) * q, 0.08, () => b.relief([[0.02, 0], [0.13, 0.15], [0.03, 0.36], [-0.05, 0.16]], 0.06, i % 2 ? 0x7f9a5a : S.gilt), 0, 1, 0, s * (a + pi / 2 + 0.3) * 1) }
      if (near(b)) for (const s of SIDES) { b.at(s * 2.75, 0, 0.12, () => { b.at(0, 0, 0, () => b.lathe([[0.62, 0], [0.5, 0.12], [0, 0.2]], 9, [WHITE, S.gilt]), s * 0.2, 1, pi / 2 - 0.15) }); b.at(s * 2.75, 0.62, 0.1, () => {}, 0); for (let i = 0; i < 5; i++) { const p = (k) => [s * (3.7 + k * 0.5), 0.2 + 0.14 * sin(k * 2.2) * (1 - k / 6), 0.14]; b.limb(p(i), p(i + 1), 0.13 - i * 0.022, 0.11 - i * 0.022, i % 2 ? WHITE : S.ivory, 5, false) } }
    })
    const top = y + sl * (X + 0.92) + 0.1; b.at(0, top, z0 + 0.45, () => { b.box(0, 0, 0, 0.7, 0.3, 0.6, WHITE, 'fblrt'); b.at(0, 0.3, 0, () => goddess(b, { stone: BRONZE, robe: BRONZE, cloak: mix(BRONZE, GREEN, 0.5), fine: 0 }), 0, 2.4) }); if (near(b)) for (const s of SIDES) b.at(s * (X + 0.4), y + 0.28, z0 + 0.62, () => b.palmette(1.1, 1.25, 0.14, WHITE, 5, true, S.gilt))
  }
  { // the altar before the steps
    const A = D.altar; b.box(A.x, 0, A.z, A.w + 0.24, 0.24, A.d + 0.24, S.ivory); b.box(A.x, 0.24, A.z, A.w, A.h - 0.44, A.d, WHITE); b.box(A.x, A.h - 0.2, A.z, A.w + 0.2, 0.2, A.d + 0.2, S.ivory, 'fblrtd')
    if (near(b)) { b.at(A.x, A.h - 0.36, A.z + A.d / 2, () => garland(b, 1.9, 0.4, 0.11, [0x7f8c3a, 0x5b3a78, 0x6f8a3c, S.gilt], 6)); b.at(A.x, A.h, A.z, () => { b.box(0, 0, 0, 0.9, 0.16, 0.6, S.travertine); b.lit(1.6, () => { for (const [u, k] of [[-0.18, 0.5], [0.1, 0.75]]) b.at(u, 0.14, 0, () => b.lathe([[0.1, 0], [0.15, k * 0.3], [0, k]], 5, [C.ember, C.flame])) }) }) }
    lamp(b, A.x, A.h + 0.9, A.z, 4, 0.7)
  }
  for (const s of SIDES) { lamp(b, s * 2.95, POD + 3.2, D.cellaFront + 0.85, 6, 0.9); if (near(b)) b.at(s * 2.95, POD, D.cellaFront + 0.85, () => K.lampStand(b, 2.8)) }
}
function leaf(b, w) { // a bronze door reaching along +x from its hinge, a gorgon's round face in each panel
  const h = D.doorHigh - 0.08; b.box(w / 2, 0.03, 0, w, h, 0.14, BRONZE, 'fblrt')
  for (const f of SIDES) for (const [v0, v1] of [[0.3, 1.9], [2.15, 3.75], [4.0, 5.6]]) { b.box(w / 2, v0, f * 0.085, w - 0.34, v1 - v0, 0.04, GREEN, f > 0 ? 'f' : 'b'); b.at(w / 2, (v0 + v1) / 2, f * 0.105, () => b.lathe([[0.38, 0], [0.3, 0.07], [0, 0.12]], 8, [S.gilt, BRONZE]), f > 0 ? 0 : pi, 1, f > 0 ? pi / 2 : pi / 2) }
}
// Minerva, 1 tall: long dress, the goatskin with the gorgon on her breast, crested helmet, spear and shield.
function goddess(b, o = {}) {
  const st = o.stone || WHITE, g = S.gilt; K.figure(b, 'lady', { stone: st, robe: o.robe || S.ivory, cloak: o.cloak || S.ivory, fine: o.fine ?? 2 })
  if (!b.level) return
  const n = o.fine === 0 ? 6 : 10; b.at(0, 0.66, 0, () => b.lathe([[0.162, 0, 0.7], [0.158, 0.09], [0.135, 0.14], [0.06, 0.185]], n, o.fine === 0 ? st : 0x4f7f6a), 0, [1, 1, 0.8])
  b.at(0, 0.735, 0.115, () => b.lathe([[0.05, 0], [0.035, 0.02], [0, 0.026]], 7, g), 0, 1, pi / 2)
  b.at(0, 0.982, -0.006, () => { b.lathe([[0.078, -0.045], [0.074, 0.02], [0.045, 0.065], [0, 0.08]], n, g); b.box(0, 0.06, -0.012, 0.022, 0.09, 0.15, o.fine === 0 ? g : 0x7a3f8c, 'fblrt') })
  b.limb([-0.255, 0, 0.18], [-0.255, 1.22, 0.18], 0.012, 0.01, g, 4); b.at(-0.255, 1.22, 0.18, () => b.lathe([[0.026, 0], [0, 0.09]], 4, g))
  b.at(0.31, 0.2, 0.08, () => b.lathe([[0.2, 0], [0.17, 0.03], [0.05, 0.045], [0, 0.07]], n + 2, [g, o.fine === 0 ? st : BLUE, g]), 0.15, 1, pi / 2)
}
// ------------------------------------------------------------------------------------------------------------ within: the bookseller's hall
function halls(b) {
  const H = D.hall, S0 = D.shoe, A = D.wing.arch, y = H.high, zN = H.z1, floor = [0xd9cbb4, 0xcbbba6, 0xe2d6c2], R = S0.r + S0.thick
  // floor of travertine slabs, worn like the square
  { const x0 = H.x0 - 0.1, x1 = 16.35, z0 = zN - 0.1, z1 = -26.2; K.paving(b, { x0, x1, z0, z1, y: 0.03, nx: 8, nz: 15, joint: 0.02, bed: 0x8f7f6a, keep: (x, z) => { const q = hypot(x - S0.x, z - S0.z), a = Math.atan2(x - S0.x, z - S0.z); return q > R - 0.05 || (q > S0.r + 0.3 && S0.open.some((t) => abs(a - (t * pi) / 180) < 0.17)) }, color: (i, j) => b.jit(mix(floor[(i * 2 + j) % 3], WHITE, 0.25), 0.05) }) }
  const dado = [[0, 0.3, S.shade, 0.07], [0.3, 1.5, 'pavonazzetto'], [1.5, 1.64, 0x8792a4, 0.05], [1.64, y + 0.36, mix(S.ivory, 0xe9d6b0, 0.4)], [y - 0.4, y - 0.04, WHITE, 0.1]]
  const E = faceTo(D.face, 0, -pi / 2), W = faceTo(H.x0, 0, pi / 2); K.veneer(b, E, zN, -25.8, dado, { du: 3 }); K.veneer(b, W, 26.9, 35.8, dado, { du: 3 }) // W: u = -z
  const back = { ...A, u: -A.u }; K.veneer(b, wingOut, -16.5, -7.7, dado, { holes: openings([back]), du: 2.4 }); arched(b, wingOut, back, S.ivory)
  const o = arcOut(S0.x, S0.z, R, 0), arcs = S0.open.map((t) => ({ u: (t * pi * R) / 180, half: S0.arch, spring: S0.spring })), u0 = 0.17 * R, u1 = (R * pi) / 2
  K.veneer(b, o, u0, u1, dado, { holes: openings(arcs), du: 1.2, curved: true }); for (const a of arcs) arched(b, o, a, S.ivory, { ring: 0.32, n: 9 })
  K.veneer(b, faceTo(15.2, zN), -1.7, 1.2, dado, { du: 3 }); K.niche(b, (u, v, h) => faceTo(15.1, zN + 0.09)(u, v, h), 0, 1.9, 1.0, 2.1, 0.09, { back: BLUE }) // a small shrine at the narrow end
  b.at(15.1, 1.9, zN + 0.32, () => owl(b, 1.1, BRONZE)); b.box(15.1, 1.62, zN + 0.3, 1.2, 0.28, 0.5, WHITE, 'flrtd')
  // blue boards on beams, each cut where it meets the round wall
  { const n = 9, x0 = H.x0 - 0.1, w = (16.4 - x0) / n, end = (x) => { const d = abs(x - S0.x); return d < R - 0.25 ? S0.z + sqrt((R - 0.25) ** 2 - d * d) : zN - 0.1 }
    for (let i = 0; i < n; i++) { const a = x0 + i * w, c = a + w, m = (a + c) / 2, z1 = wingZ(m, 0.6); b.quad([a, y + 0.34, end(a)], [c, y + 0.34, end(c)], [c, y + 0.34, z1], [a, y + 0.34, z1], DEEP); const l = z1 - end(m); b.box(m, y - 0.02, z1 - l / 2, 0.34, 0.36, l, b.jit(0x9a5a34, 0.05), 'lrd') } }
  // Secundus: shelves of rolls and of the new flat books, a counter, a list of titles, a bench to read on
  const [bx, bz, bw, bd, bh] = things.books, X = D.face - 0.02
  b.box(X - 0.4, 0, bz, 0.8, 0.5, bd, C.wood, 'fblt'); for (const y1 of [1.1, 1.72, 2.34, 2.96]) b.box(X - 0.27, y1, bz, 0.54, 0.07, bd, C.wood, 'fbltd'); for (let i = 0; i <= 4; i++) b.box(X - 0.28, 0.5, bz - bd / 2 + (bd * i) / 4, 0.56, 2.9, 0.09, dim(C.wood, 0.85), 'fbl'); b.box(X - 0.3, 3.38, bz, 0.7, 0.14, bd + 0.2, C.wood, 'fbltd'); pane(b, E, bz - bd / 2, bz + bd / 2, 0.5, 3.4, 0.08, 0x4a2c22)
  const inks = [0xf1e2c0, 0xe6d2a6, 0xd9bf8c]
  for (const [j, y1] of [0.5, 1.17, 1.79, 2.41].entries()) for (let i = 0; i < 4; i++) { const z0 = bz - bd / 2 + (bd * i) / 4 + 0.12; if ((i + j) % 3 === 2) { for (let k = 0; k < 5; k++) b.box(X - 0.28, y1, z0 + 0.13 + k * 0.17, 0.36, 0.34 + ((k * 7) % 3) * 0.04, 0.13, [C.wine, 0x3f5f86, 0x7c3f22, 0x5b3a78, 0x8a6a2c][(k + i) % 5], 'fblt') } else for (let k = 0; k < 9; k++) { const row = k < 5 ? 0 : 1, zz = z0 + 0.12 + (row ? k - 5 + 0.5 : k) * 0.27, c = inks[(k + i + j) % 3], q = 0.115, yy = y1 + 0.12 + row * 0.2; if (zz > z0 + 1.35) continue; b.at(X - 0.12, yy, zz, () => { b.lathe([[q, 0], [q, 0.42], [0.03, 0.42]], 6, [c, dim(c, 0.8)]); b.lathe([[0.03, 0.42], [0.03, 0.5], [0, 0.5]], 4, C.wine) }, 0, 1, 0, pi / 2) } }
  const [cx, cz, cw, cd, ch] = things.counter; b.box(cx, 0, cz, cw - 0.1, ch - 0.1, cd - 0.1, 0x5b3a78); b.box(cx, ch - 0.1, cz, cw, 0.1, cd, WHITE, 'fblrtd'); for (const e of [-1.1, 0, 1.1]) K.framed(b, faceTo(cx - cw / 2 + 0.05, cz + e, -pi / 2), -0.45, 0.45, 0.15, 0.85, S.gilt, 0x3f5f86, { t: 0.06, h: 0.03 })
  b.box(cx, ch, cz - 0.9, 0.36, 0.09, 0.5, C.wine, 'fblrt'); b.quad([cx - 0.22, ch + 0.05, cz + 0.55], [cx + 0.24, ch + 0.05, cz + 0.55], [cx + 0.24, ch + 0.05, cz - 0.15], [cx - 0.22, ch + 0.05, cz - 0.15], 0xf6ead0); for (const z of [cz + 0.58, cz - 0.18]) b.limb([cx - 0.28, ch + 0.07, z], [cx + 0.3, ch + 0.07, z], 0.06, 0.06, 0xe6d2a6, 6)
  for (const z of [bz + bd / 2 + 0.75]) { K.framed(b, E, z - 0.5, z + 0.5, 1.9, 3.7, 0x5b3a78, 0xf3e6c8, { t: 0.09, h: 0.05 }); for (let i = 0; i < 6; i++) pane(b, E, z - 0.36, z + 0.36 - ((i * 5) % 3) * 0.12, 3.35 - i * 0.24, 3.42 - i * 0.24, 0.09, i ? 0x5a3a30 : 0xa8302c) }
  for (const [x, z, r] of [[14.55, -27.75, 0.3], [15.3, -27.65, 0.34]]) b.at(x, 0.03, z, () => { b.lathe([[r, 0, 0.8], [r, 0.62], [r * 0.9, 0.62], [r * 0.9, 0.5]], 9, [0x8a4f2c, C.wood, C.dark]); for (let i = 0; i < 5; i++) { const a = i * 1.26; b.at(sin(a) * r * 0.5, 0.3, cos(a) * r * 0.5, () => b.lathe([[0.08, 0], [0.08, 0.52], [0, 0.52]], 5, inks[i % 3])) } }) // round book boxes
  const [ex, ez, ew, ed] = things.bench; b.box(ex, 0.42, ez, ew, 0.1, ed, WHITE, 'fblrtd'); for (const e of [-0.9, 0.9]) b.box(ex, 0, ez + e, ew * 0.75, 0.42, 0.26, S.ivory, 'fblr')
  // pictures of the trade over the bench: loom, wool, vat; and hanging lamps
  for (const [i, k] of ['loom', 'wool', 'vat'].entries()) { const u = 29.4 + i * 1.7; K.framed(b, W, u - 0.68, u + 0.68, 2.3, 4.0, WHITE, BLUE, { t: 0.1, h: 0.04 }); THING[k](b, (a, v, h) => W(a, v, h + 0.06), u, 2.55, 1.2) }
  for (const [x, z] of [[11.6, -30.6], [12.4, -35.8]]) { b.box(x, 4.9, z, 0.05, y - 4.9, 0.05, S.bronze, 'fblr'); b.at(x, 4.6, z, () => { b.lathe([[0, -0.12], [0.34, 0], [0.4, 0.12], [0.1, 0.16], [0, 0.4]], 8, [S.bronze, S.gilt, S.bronze]); b.lit(1.6, () => { for (let i = 0; i < 4; i++) { const a = (i * tau) / 4; b.at(sin(a) * 0.38, 0.1, cos(a) * 0.38, () => b.lathe([[0.05, 0], [0.07, 0.08], [0, 0.26]], 4, C.flame)) } }) }); lamp(b, x, 4.2, z, 7, 0.8) }
}
// ------------------------------------------------------------------------------------------------------------ the room of Minerva
function cella(b) {
  const w = D.cellaIn, y = POD, top = y + D.room, z1 = D.cellaDoor, z0 = D.cellaBack, mid = (z0 + z1) / 2, l = (z1 - z0) / 2, a = D.recess, I = D.inner, spring = y + 4.6
  K.paving(b, { x0: -w, x1: w, z0, z1, y, nx: 9, nz: 6, joint: 0, color: (i, j) => (i === 0 || i === 8 || j === 0 || j === 5 ? b.jit(0x98a2b4, 0.04) : (i + j) % 2 ? b.jit(LILAC, 0.04) : b.jit(WHITE, 0.03)) })
  const bands = [[y, y + 0.35, S.shade, 0.07], [y + 0.35, y + 1.5, 'pavonazzetto'], [y + 1.5, y + 1.64, 0x8792a4, 0.05], [y + 1.64, top - 1.0, 'luna'], [top - 1.0, top, BLUE]]
  for (const s of SIDES) {
    const m = faceTo(s * w, mid, (-s * pi) / 2); K.veneer(b, m, -l, l, bands, { du: 2.2 }); K.swags(b, m, -l, l, top - 0.95, 0.85, { wide: 1.4, color: 0x7f8c3a }); K.run(b, m, -l, l, [[0, top - 1.1], [0.14, top - 1.0], [0, top - 0.98]], WHITE, { step: 9 })
    // six columns along the wall with a gilt-edged shelf over them; cloths woven for the goddess hang between
    for (const i of range(I.n)) b.at(s * I.x, y, I.first - i * I.gap, () => { column(b, { ...orderOf(I.h, I.r), shaft: SHAFT, slim: true }); veins(b, I.h, I.r, 2, i + s) })
    { const X = (s * (I.x - 0.3 + w)) / 2, d = w - I.x + 0.3; b.box(X, y + I.h, mid, d, 0.5, 2 * l, WHITE, s > 0 ? 'ld' : 'rd'); b.box(X, y + I.h + 0.5, mid, d + 0.2, 0.16, 2 * l, S.gilt, s > 0 ? 'ltd' : 'rtd') }
    for (const i of range(I.n - 1)) { const u = s * (I.first - (i + 0.5) * I.gap - mid), [c, trim] = [[0x5b3a78, S.gilt], [0x2f5f92, WHITE], [0x8c2f4a, S.gilt]][i % 3], n = 4, W = 0.42, yb = y + 1.9, yt = y + 4.6; for (let k = 0; k < n; k++) { const p = u - W + (2 * W * k) / n, q = p + (2 * W) / n, g = (j) => (j % 2 ? 0.17 : 0.07), Q = (v0, v1, col) => b.quad(m(p, v0, g(k)), m(q, v0, g(k + 1)), m(q, v1, g(k + 1)), m(p, v1, g(k)), col, k % 2 ? 1.05 : 0.8, k % 2 ? 0.8 : 1.05, k % 2 ? 0.8 : 1.05, k % 2 ? 1.05 : 0.8); Q(yb, yb + 0.35, trim); Q(yb + 0.35, yb + 1.2, c); Q(yb + 1.2, yb + 1.5, trim); Q(yb + 1.5, yt, c) } bar(b, m, u - 0.5, yt + 0.04, u + 0.5, yt + 0.04, 0.08, 0.22, S.gilt) }
    b.at(s * 3.35, y, -32.4, () => K.lampStand(b, 2.6)); lamp(b, s * 3.35, y + 3.0, -32.4, 7, 0.9)
  }
  K.lozenges(b, under(0, top, 0), -w, w, z0, z1, { nu: 9, nv: 6, stone: S.ivory, heart: DEEP, other: BLUE })
  const f = faceTo(0, z1, pi); K.veneer(b, f, -w, w, bands, { holes: [[-D.door, D.door, y, y + D.doorHigh]], du: 2.4 }); K.doorway(b, (u, v, h) => f(u, v + y, h), D.door, D.doorHigh, 0.1, { faces: 'f' })
  // back wall with a square recess under a striped vault
  const g = faceTo(0, z0), dp = D.recessDeep; K.veneer(b, g, -w, -a, bands, { du: 2.4 }); K.veneer(b, g, a, w, bands, { du: 2.4 }); K.overArch(b, g, a, spring, a, top, WHITE, { n: 16 }); K.wedges(b, g, a, 0.4, spring, WHITE, { n: 15, other: LILAC, h: 0.09 })
  for (const s of SIDES) { on(b, g, s * (a + 0.4), y, 0, () => K.pilaster(b, { w: 0.6, h: spring - y, out: 0.16, shaft: VEINED })); const m = faceTo(s * a, z0 - dp / 2, (-s * pi) / 2); pane(b, m, -dp / 2, dp / 2, y, y + 1.6, 0, S.pavonazzetto); pane(b, m, -dp / 2, dp / 2, y + 1.6, spring, 0, DEEP) }
  const bk = faceTo(0, z0 - dp); pane(b, bk, -a, a, y, y + 1.6, 0, S.pavonazzetto); pane(b, bk, -a, a, y + 1.6, spring, 0, DEEP); K.slab(b, -a, a, z0 - dp, z0, y + 0.005, WHITE)
  for (let i = 0; i < 14; i++) { const p = (k, h) => { const t = pi - (pi * k) / 14; return g(cos(t) * a, spring + sin(t) * a, h) }; b.quad(p(i, 0), p(i + 1, 0), p(i + 1, -dp), p(i, -dp), i % 2 ? BLUE : WHITE, 0.95, 0.95, 0.75, 0.75); b.tri(bk(0, spring, 0), [p(i + 1, -dp)[0], p(i + 1, -dp)[1], z0 - dp], [p(i, -dp)[0], p(i, -dp)[1], z0 - dp], i % 2 ? BLUE : WHITE, 0.8, 1, 1) }
  // the statue on its base; before it a table with what people brought
  b.at(0, y, -34.05, () => { b.box(0, 0, 0, 3.1, 0.24, 2.1, S.ivory); b.box(0, 0.24, 0, 2.8, 0.95, 1.8, VEINED); b.box(0, 1.19, 0, 3.0, 0.2, 2.0, WHITE, 'fblrtd'); K.framed(b, faceTo(0, 0.9), -1.15, 1.15, 0.36, 1.08, S.gilt, BLUE, { t: 0.08 }); person(b, faceTo(0, 0.98), -0.5, 0.42, 0.6, 'stand', 1, 0.1); person(b, faceTo(0, 0.98), 0.5, 0.42, 0.6, 'sit', -1, 0.1); THING.loom(b, faceTo(0, 0.98), 0, 0.42, 0.6); b.at(0, 1.39, 0.05, () => goddess(b), 0, 4.3); b.at(-0.98, 1.39 + 4.3 * 0.68, 0.95, () => {}, 0); b.at(1.18, 1.39, 0.62, () => owl(b, 0.85), -0.2) })
  b.at(0, y, -32.1, () => { b.box(0, 0.82, 0, 2.3, 0.12, 0.8, WHITE, 'fblrtd'); for (const s of SIDES) b.box(s * 0.85, 0, 0, 0.24, 0.82, 0.6, LILAC, 'fblr'); [[-0.8, 0x7a3f8c], [-0.45, 0x2f6da6], [0.7, 0xb5383a]].forEach(([x, c]) => ball(b, x, 1.08, 0.05, 0.14, c)); b.box(0.15, 0.94, 0, 0.5, 0.12, 0.42, 0xf1e2c0, 'fblrt'); b.box(0.15, 1.06, 0, 0.5, 0.05, 0.12, 0x7a3f8c, 'fblrt'); b.at(-0.1, 0.94, 0.25, () => b.lathe([[0.05, 0], [0.09, 0.05], [0, 0.07]], 6, P.clay)) })
  // a loom that nobody may touch, and shelves of offerings
  b.at(-4.2, y, -29.4, () => { for (const s of SIDES) b.box(s * 1.05, 0, 0, 0.13, 2.6, 0.13, C.wood, 'fblrt'); b.box(0, 2.5, 0, 2.4, 0.14, 0.17, C.wood, 'fblrtd'); b.both(() => { const m = faceTo(0, 0.02); pane(b, m, -0.9, 0.9, 1.2, 2.5, 0, 0x5b3a78); pane(b, m, -0.9, 0.9, 1.25, 1.4, 0.02, S.gilt); for (let i = 0; i < 11; i++) pane(b, m, -0.88 + i * 0.172, -0.85 + i * 0.172, 0.3, 1.2, 0, 0xe8d9b8) }); person(b, faceTo(0, 0.03), -0.45, 1.5, 0.8, 'stand', 1, 0.2); person(b, faceTo(0, 0.03), 0.4, 1.5, 0.8, 'kneel', -1, 0.1); for (let i = 0; i < 6; i++) b.box(-0.75 + i * 0.3, 0.18, 0, 0.16, 0.17, 0.12, P.clay, 'fblrt') }, pi / 2)
  b.at(4.45, y, -29.4, () => { for (const h of [0.6, 1.25, 1.9]) b.box(0, h, 0, 2.9, 0.07, 0.6, C.wood, 'fblrtd'); for (const e of [-1.42, 0, 1.42]) b.box(e, 0, 0, 0.09, 2.3, 0.56, dim(C.wood, 0.85), 'fblrt'); for (let i = 0; i < 12; i++) { const h = [0.67, 1.32, 1.97][i % 3], x = -1.15 + (i % 6) * 0.45; if (i % 4 === 1) b.at(x, h, 0.1, () => owl(b, 0.32, i % 2 ? P.clay : BRONZE)); else if (i % 4 === 2) b.at(x, h, 0.1, () => b.lathe([[0.08, 0], [0.13, 0.14], [0.06, 0.26], [0.09, 0.32]], 6, P.clay)); else ball(b, x, h + 0.12, 0.1, 0.13, WOOL[i % 5]) } }, -pi / 2)
}
// Stands in for `halls` and `cella` while they are not loaded: every way that leads to them closed.
function shut(b) {
  const A = D.wing.arch, S0 = D.shoe, wood = (m, half, spring, h) => { pane(b, m, -half - 0.05, half + 0.05, 0, spring + half, h, BRONZE); for (const e of SIDES) for (const [v0, v1] of [[0.3, spring * 0.45], [spring * 0.52, spring]]) K.framed(b, m, e * half * 0.5 - half * 0.42, e * half * 0.5 + half * 0.42, v0, v1, S.gilt, GREEN, { t: 0.12, h: h + 0.04 }) }
  { const a = A.u / D.wing.r; wood(faceTo(D.wing.r * sin(a), D.wing.z + D.wing.r - D.wing.r * cos(a), -a), A.half + 0.03, A.spring, -0.6) }
  for (const t of S0.open) { const a = (t * pi) / 180; wood(faceTo(S0.x + S0.r * sin(a), S0.z + S0.r * cos(a), a + pi), S0.arch + 0.08, S0.spring, -0.5) } // each door on one flat plane
  for (const s of SIDES) b.at(s * (D.door - 0.02), POD, D.cellaFront - 0.55, () => leaf(b, D.door - 0.0), 0, [-s, 1, 1])
}
const p = walls.peace
export default {
  id: 'nerva', kind: 'grand', name: 'Forum of Nerva', sub: 'The passage forum with the temple of Minerva, as opened in AD 97', notes: [
    { kind: 'known', text: 'Domitian built it, Nerva opened it in AD 97. It is a street made into a forum: the old Argiletum, squeezed between two others. People also called it Transitorium, the way through.' },
    { kind: 'known', text: 'There was no room for covered walks. Instead white, violet-veined columns stood just off the walls, and the beam steps out over each. Two still stand, nicknamed the Colonnacce.' },
    { kind: 'known', text: 'On the surviving frieze Minerva strikes a kneeling girl, usually read as Arachne, who wove too well. Around her women spin, weave and dye.' },
    { kind: 'likely', text: 'Tall women stood above, one between each two columns. One survives, long called Minerva; many now see her as a people of the empire, the Pirusti of the Balkans.' },
    { kind: 'known', text: 'The temple stood until 1606, when Pope Paul V took its marble for a fountain and a chapel. Drawings of the ruin keep its six columns and part of its inscription.' },
    { kind: 'known', text: 'From the Subura you came in by a court shaped like a horseshoe behind the temple. The poet Martial sends his readers to a bookseller close by, named Secundus.' },
    { kind: 'likely', text: 'The three arches towards the Roman Forum: one old source counts two. How many columns there were is not certain either: 44 or about fifty, against 36 in this shorter forum.' },
    { kind: 'likely', text: 'A little shrine of Janus, the god with four faces, stood here too, says Martial: one face for each forum. Nobody has found it, so it is left out.' },
    { kind: 'guessed', text: 'The blue behind the carvings, who the statues on top were, the owl, the temple’s height and furnishings, the exact place of the bookshop, both side doors and everyone selling on the paving.' },
  ],
  pieces: {
    colonnade: { w: 33, d: 69, h: 15.5, versions: ['near', 'far'], cell: 0.3, draw: colonnade },
    temple: { w: 16, d: 24, h: 22, versions: ['near', 'far'], cell: 0.27, draw: temple },
    ends: { w: 34.8, d: 90, h: 15.5, versions: ['near', 'far'], cell: 0.36, draw: ends },
    [p.piece]: { w: p.long, d: 1.3, h: D.shared, versions: ['near', 'far'], cell: 0.35, draw: (b) => K.sharedWall(b, { long: p.long, doors: p.doors, high: D.shared, lamps: false }) },
    halls: { versions: ['near'], cell: 0.25, reach: 10, strength: 0.75, draw: halls },
    cella: { versions: ['near'], cell: 0.22, reach: 11, strength: 0.75, draw: cella },
    shut: { versions: ['near'], cell: 0.4, draw: shut },
  },
}
