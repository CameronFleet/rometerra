// The Basilica Ulpia, Trajan's Column, the two libraries and the northern porch, finished about AD 117. Outside: `shell` (walls, round ends, roofs), `porches` (the golden front, chariots, the ends of the square's walks),
// `column` and `court` (its colonnades, the libraries from outside, the northern porch). Seen from within: `hall`, `ends`, `library-greek`, `library-latin`. All measures come from D in gallery/plan/ulpia.js.
import { brazier, garland, hanging } from '../kit/kit.js'
import { C as COL, dim, mix } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, bayX, inner, outer, ends as ENDS, facade, porchCols, courtCols, gateCols, libCols, courtLamps, frontStatues, things, readers, lampStands } from '../gallery/plan/ulpia.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, hypot, max, min, round, floor, sign, sqrt } = Math
const { STONE: S, range, faceTo, arcIn, arcOut, under, on, pane, skin, lamp, bar, column: col, orderOf, figure } = K
const F = D.floor, TOP = F + D.order, BEAM = TOP + D.beam, G = D.gallery, MID = D.mid, SIDES = [1, -1], A = D.apse, CT = D.court, L = D.library, Q = D.gate, W = D.exit, TW = D.tower, PO = D.porch
const TOP0 = F + D.order0, BEAM0 = TOP0 + D.beam0, ATTIC = D.attic
const GILT = S.gilt, GOLD2 = dim(S.gilt, 0.8), WHITE = S.luna, IVORY = S.ivory, GRANITE = 0xb9b5ae, VEINED = 0xf1e6de, VIOLET = 0xc3a3b2, RED = 0x7d3538, YELLOW = 0xe6ad52, OUTER = 0xc3ab82, BLUE = 0x2f5570, SEA = 0x9db58f
const BRONZE = [0xc9963f, 0xb98634, 0xd4a24a, 0xad7a2d]
const near = (b) => b.level === 2
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1]) // drawn as the +x side
const veined = (b) => mix(VEINED, 0x8d5876, 0.03 + b.rand() * 0.12)
const ORDER0 = orderOf(D.order0, D.r0)
// The four sides of a rectangle standing round MID: [map, half length, name]. out: the map looks outward; off: how far in front of the line.
const four = (X, z0, z1, off, out) => {
  const m = (z0 + z1) / 2, l = (z1 - z0) / 2, s = out ? 1 : -1
  return [[faceTo(0, z1 + s * off, out ? 0 : pi), X + s * off, 's'], [faceTo(X + s * off, m, out ? pi / 2 : -pi / 2), l + s * off, 'e'], [faceTo(0, z0 - s * off, out ? pi : 0), X + s * off, 'n'], [faceTo(-X - s * off, m, out ? -pi / 2 : pi / 2), l + s * off, 'w']]
}
const N = D.nave, R = D.ring
// Windows of the gallery and of the wall over it: along the nave one in each bay.
const galleryWin = (side) => (side === 'n' || side === 's' ? range(17).map((i) => bayX(i + 0.5)) : range(5).map((i) => (i - 2) * 3)).map((u) => [u - 0.78, u + 0.78, 10.1, 12.3])
const highWin = (side) => (side === 'n' || side === 's' ? range(17).map((i) => bayX(i + 0.5)) : range(5).map((i) => (i - 2) * 3)).map((u) => [u - 0.72, u + 0.72, 14.35, 15.4])
const reveal = (b, m, [a, c, y0, y1], deep, color) => { // the cheeks of a window; m is the face the hole starts from
  b.quad(m(a, y0, 0), m(a, y0, -deep), m(a, y1, -deep), m(a, y1, 0), color, 0.9, 0.9, 0.9, 0.9); b.quad(m(c, y0, -deep), m(c, y0, 0), m(c, y1, 0), m(c, y1, -deep), color, 0.9, 0.9, 0.9, 0.9)
  b.quad(m(a, y0, 0), m(c, y0, 0), m(c, y0, -deep), m(a, y0, -deep), color); b.quad(m(a, y1, -deep), m(c, y1, -deep), m(c, y1, 0), m(a, y1, 0), color, 0.75, 0.75, 0.75, 0.75)
}
// A plain opening with a marble frame on the outer face, for doors with steps in the thickness of the wall.
function opening(b, m, [a, c, y0, y1], thick, { stone = WHITE, trim = IVORY } = {}) { reveal(b, m, [a, c, y0, y1], thick, trim); bar(b, m, a - 0.2, y0, a - 0.2, y1, 0.4, 0.12, stone); bar(b, m, c + 0.2, y0, c + 0.2, y1, 0.4, 0.12, stone); bar(b, m, a - 0.42, y1 + 0.2, c + 0.42, y1 + 0.2, 0.4, 0.14, stone); bar(b, m, a - 0.6, y1 + 0.5, c + 0.6, y1 + 0.5, 0.22, 0.3, trim) }
const grille = (b, m, [a, c, y0, y1], h) => b.both(() => { const u = (a + c) / 2, v = (y0 + y1) / 2; pane(b, m, u - 0.05, u + 0.05, y0, y1, h, S.bronze); pane(b, m, a, c, v - 0.05, v + 0.05, h, S.bronze) })
const slab = K.slab
const tri3 = (b, m, p, q, r, h, c) => b.tri(m(p[0], p[1], h), m(q[0], q[1], h), m(r[0], r[1], h), c)

// ------------------------------------------------------------------------------------------------------------ painted low relief: flat shapes with a swollen middle, for heaps of arms and for the Column
// A shape in a map (u, v, h): corners in any order round; raise: how far its middle stands out.
function shape(b, m, pts, color, h = 0.03, raise = 0) {
  let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1] })
  if (area < 0) pts = [...pts].reverse()
  if (raise) { const n = pts.length, c = pts.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), o = m(c[0], c[1], h + raise); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; b.tri(o, m(p[0], p[1], h), m(q[0], q[1], h), color, 1.04, 0.78, 0.78) }) }
  else for (let i = 1; i < pts.length - 1; i++) b.tri(m(...pts[0], h), m(...pts[i], h), m(...pts[i + 1], h), color)
}
const oval = (u, v, a, c, n = 6, turn = 0) => range(n).map((i) => { const t = (i * tau) / n + pi / n, x = cos(t) * a, y = sin(t) * c; return [u + x * cos(turn) - y * sin(turn), v + x * sin(turn) + y * cos(turn)] })
const stick = (u, v, U, V, w) => { const l = hypot(U - u, V - v) || 1, x = (-(V - v) / l) * w, y = ((U - u) / l) * w; return [[u - x, v - y], [U - x, V - y], [U + x, V + y], [u + x, v + y]] }
// Heaps of captured arms between u0..u1 and v0..v1: shields, helmets, curved swords, trumpets, mail shirts. size: of one piece.
function arms(b, m, u0, u1, v0, v1, size, { h = 0.04, tones = [WHITE, IVORY, GILT, S.shade, 0xc98f7c, WHITE] } = {}) {
  if (!b.level) return
  const nu = max(1, round((u1 - u0) / size)), nv = max(1, round((v1 - v0) / size)), U = (u1 - u0) / nu, V = (v1 - v0) / nv, s = min(U, V) * 0.62
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = u0 + (i + 0.5) * U, v = v0 + (j + 0.5) * V, a = (i + j) % 2 ? 0.8 : -0.75; shape(b, m, stick(u - cos(a) * s * 1.05, v - sin(a) * s * 0.95, u + cos(a) * s * 1.05, v + sin(a) * s * 0.95, s * 0.06), (i + j) % 3 ? S.shade : GILT, h - 0.012) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const u = u0 + (i + 0.5) * U + (b.rand() - 0.5) * U * 0.16, v = v0 + (j + 0.5) * V + (b.rand() - 0.5) * V * 0.12, k = (i * 2 + j * 3) % 5, c = tones[(i * 3 + j * 5) % tones.length], z = h + ((i + j) % 2) * 0.008
    if (k === 0 || k === 3) { shape(b, m, oval(u, v, s * 0.5, s * 0.78, 8, k ? 0.6 : -0.5), c, z, 0.05); shape(b, m, oval(u, v, s * 0.16, s * 0.16, 4), k ? RED : GILT, z + 0.045, 0.02) } // oval shields
    else if (k === 1) { shape(b, m, [[u - s * 0.42, v - s * 0.35], [u + s * 0.42, v - s * 0.35], [u + s * 0.4, v + s * 0.1], [u, v + s * 0.72], [u - s * 0.4, v + s * 0.1]], c, z, 0.07); shape(b, m, stick(u - s * 0.5, v - s * 0.32, u + s * 0.5, v - s * 0.32, s * 0.09), GILT, z + 0.045) } // pointed helmet
    else if (k === 2) { shape(b, m, [[u - s * 0.34, v - s * 0.7], [u + s * 0.34, v - s * 0.7], [u + s * 0.3, v + s * 0.2], [u + s * 0.7, v + s * 0.3], [u + s * 0.5, v + s * 0.62], [u - s * 0.5, v + s * 0.62], [u - s * 0.7, v + s * 0.3], [u - s * 0.3, v + s * 0.2]], c, z, 0.05) } // shirt of mail
    else { const e = i % 2 ? 1 : -1; shape(b, m, stick(u - e * s * 0.7, v - s * 0.6, u, v + s * 0.05, s * 0.07), COL.wood, z + 0.02); shape(b, m, [[u - e * s * 0.05, v], [u + e * s * 0.34, v + s * 0.3], [u + e * s * 0.42, v + s * 0.78], [u + e * s * 0.2, v + s * 0.4]], WHITE, z + 0.02); shape(b, m, oval(u + e * s * 0.35, v - s * 0.4, s * 0.3, s * 0.3), GILT, z, 0.04) } // the curved Dacian sword, a small round shield
  }
}

// ------------------------------------------------------------------------------------------------------------ horses, chariots, standards on the roof line
function horse(b, lift = 1, g = GILT, look = 0) { // look: how far the head turns aside
  // 1 high at the shoulder, looking +z; about 150 triangles
  const d = dim(g, 0.84)
  if (!b.level) { b.box(0, 0.5, 0, 0.34, 0.5, 1.2, g, 'lrtf'); b.box(0, 0.85, 0.62, 0.2, 0.6, 0.34, g, 'lrtf'); b.both(() => { for (const z of [-0.45, 0.45]) b.quad([-0.14, 0, z], [0.14, 0, z], [0.14, 0.52, z], [-0.14, 0.52, z], dim(g, 0.8)) }); return }
  const secs = [[0.88, -0.68, 0.6, -0.62, 0.1], [1.02, -0.42, 0.5, -0.38, 0.24], [0.98, 0.18, 0.44, 0.24, 0.24], [1.2, 0.36, 0.56, 0.62, 0.22], [1.5, 0.58, 1.02, 0.74, 0.115], [1.52, 0.8, 1.06, 0.82, 0.105], [1.16, 1.06, 0.94, 0.98, 0.065]], n = 6
  const ring = ([ty, tz, by, bz, w]) => range(n).map((k) => { const a = (k * tau) / n, c = (1 + cos(a)) / 2; const z = bz + (tz - bz) * c; return [sin(a) * w + look * max(0, z - 0.45), by + (ty - by) * c, z] }), q = secs.map(ring)
  for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < n; k++) { const e = (k + 1) % n; b.quad(q[i][k], q[i + 1][k], q[i + 1][e], q[i][e], g) }
  for (let k = 1; k < n - 1; k++) b.tri(q.at(-1)[0], q.at(-1)[k + 1], q.at(-1)[k], d)
  b.both(() => { b.quad([0, 1.0, 0.14], [0, 1.45, 0.5], [0, 1.62, 0.44], [0, 1.18, 0.08], d); for (const s of SIDES) b.tri([s * 0.03, 1.5, 0.72], [s * 0.09, 1.48, 0.72], [s * 0.07, 1.66, 0.72], g) })
  b.limb([0, 0.92, -0.64], [0, 0.25, -0.84], 0.07, 0.04, d, 3, false)
  for (const s of SIDES) { if (s === lift) { b.limb([s * 0.13, 0.7, 0.4], [s * 0.13, 0.6, 0.8], 0.09, 0.055, g, 3, false); b.limb([s * 0.13, 0.62, 0.78], [s * 0.13, 0.28, 0.72], 0.055, 0.05, g, 3) } else b.limb([s * 0.13, 0.72, 0.36], [s * 0.13, 0, 0.42], 0.1, 0.05, g, 3, false); b.limb([s * 0.12, 0.76, -0.42], [s * 0.13, 0.36, -0.58], 0.15, 0.055, g, 3, false); b.limb([s * 0.13, 0.38, -0.58], [s * 0.13, 0, -0.5], 0.055, 0.05, g, 3, false) }
}
function wings(b, g = GOLD2) { for (const s of SIDES) b.both(() => { b.quad([s * 0.04, 0.62, -0.08], [s * 0.2, 0.3, -0.16], [s * 0.42, 0.92, -0.2], [s * 0.1, 0.84, -0.08], g); b.tri([s * 0.1, 0.84, -0.08], [s * 0.42, 0.92, -0.2], [s * 0.32, 1.24, -0.2], g) }) }
function chariot(b, horses, crew) { // horses abreast, looking +z
  const k = 1.42
  for (let i = 0; i < horses; i++) { const o = i - (horses - 1) / 2, out = horses > 2 && abs(o) > 1, u = o * (horses > 2 ? 1.12 : 0.95); b.at(u, 0, 1.15 + (out ? -0.25 : 0.2), () => horse(b, i % 2 ? 1 : -1, GILT, out ? sign(o) * 0.5 : -sign(o) * 0.16), out ? sign(o) * 0.3 : o * 0.1, k) }
  if (!b.level) { b.box(0, 0.5, -1.1, 1.3, 1.0, 0.8, GOLD2); b.box(0, 1.5, -1.0, 0.6, 1.7, 0.5, GILT); return }
  b.box(0, 0.72, 0, 0.1, 0.1, 2.4, GOLD2, 'lrt')
  b.at(0, 0.55, -1.05, () => { b.lathe([[0.62, 0], [0.74, 0.95]], 6, [GILT], -pi / 2 - 0.3, pi / 2 + 0.3); b.both(() => b.lathe([[0.58, 0.05], [0.7, 0.93]], 6, [RED], -pi / 2 - 0.3, pi / 2 + 0.3)); b.box(0, -0.06, -0.1, 1.2, 0.1, 1.1, GOLD2) })
  for (const s of SIDES) b.at(s * 0.82, 0.55, -1.1, () => b.at(0, 0, 0, () => { b.lathe([[0.55, 0], [0.55, 0.1], [0.4, 0.1]], 10, GOLD2); for (let i = 0; i < 3; i++) b.box(0, 0.04, 0, 1.0, 0.05, 0.09, GILT, 'tfb', (i * pi) / 3) }, 0, 1, 0, -s * pi / 2))
  b.at(0, 0.6, -1.1, () => figure(b, crew === 'emperor' ? 'toga' : 'lady', { stone: GILT, robe: GILT, cloak: GOLD2, metal: GILT, fine: 0 }), 0, 2.1)
  if (crew !== 'emperor') b.at(0, 0.6, -1.1, () => wings(b), 0, 2.1)
}
const signum = (b, k) => { // a legion's standard: an eagle over discs, or over a red cloth
  if (!b.level) return b.both(() => { b.quad([-0.05, 0, 0], [0.05, 0, 0], [0.05, 2.0, 0], [-0.05, 2.0, 0], GOLD2); b.quad([-0.3, 1.0, 0.04], [0.3, 1.0, 0.04], [0.3, 1.7, 0.04], [-0.3, 1.7, 0.04], k ? GILT : COL.red) })
  b.box(0, 0, 0, 0.3, 0.12, 0.3, IVORY); b.box(0, 0.1, 0, 0.07, 1.75, 0.07, GOLD2, 'fblr')
  if (k) for (const y of [0.75, 1.05, 1.35]) b.both(() => b.quad([-0.17, y, 0.05], [0, y - 0.17, 0.05], [0.17, y, 0.05], [0, y + 0.17, 0.05], GILT))
  else b.both(() => { b.quad([-0.3, 0.85, 0.06], [0.3, 0.85, 0.06], [0.3, 1.5, 0.05], [-0.3, 1.5, 0.05], COL.red); b.quad([-0.34, 1.5, 0.06], [0.34, 1.5, 0.06], [0.34, 1.58, 0.06], [-0.34, 1.58, 0.06], GILT) })
  b.at(0, 1.82, 0, () => { b.lathe([[0.02, 0], [0.1, 0.12], [0.05, 0.27], [0, 0.36]], 4, GILT); for (const s of SIDES) b.both(() => b.tri([s * 0.04, 0.05, 0], [s * 0.4, 0.36, -0.03], [s * 0.04, 0.24, 0], GOLD2)) })
}

// ------------------------------------------------------------------------------------------------------------ the shell: walls, round ends, roofs
const frontHoles = [[-D.midHalf, D.midHalf, 0, F + D.midHigh], ...SIDES.flatMap((e) => [...D.doors.map(([c, h]) => [e * c - h, e * c + h, 0, F + D.doorHigh]), ...D.ends.map(([a, c]) => (e > 0 ? [a, c, 0, F + D.endHigh] : [-c, -a, 0, F + D.endHigh]))])]
const backHoles = SIDES.flatMap((e) => [[e * CT.door - CT.half, e * CT.door + CT.half, 0, F + CT.high], [e * W.x - W.half, e * W.x + W.half, 0, F + W.high]])
const dark = (b, m, q, h = 0.05) => pane(b, m, q[0], q[1], max(q[2], F), q[3], h, 0x7a4a30)
function shell(b) {
  const L2 = b.level, far = !L2
  // ---- the front wall, between the porches; its outer ends stand behind the square's walks
  const m = faceTo(0, D.face)
  if (L2) K.veneer(b, m, -26.7, 27.9, [[0, F + 0.45, IVORY, 0.08], [F + 0.45, F + 1.5, 'pavonazzetto'], [F + 1.5, F + 1.66, YELLOW, 0.05], [F + 1.66, TOP0 + 0.1, WHITE]], { holes: frontHoles, du: 3 })
  else { pane(b, m, -26.7, 27.9, 0, TOP0, 0, dim(WHITE, 0.92)); for (const q of frontHoles) if (abs(q[0] + q[1]) < 50) dark(b, m, q) }
  for (const e of SIDES) { skin(b, m, e > 0 ? 27.9 : -D.side, e > 0 ? D.side : -26.7, 0, ATTIC - 0.4, dim(IVORY, 0.95), { holes: L2 ? frontHoles : [], du: 9, dv: 9 }) }
  if (L2) for (const q of frontHoles) { const c = (q[0] + q[1]) / 2, h = (q[1] - q[0]) / 2; if (h < 4) K.doorway(b, (u, v, o) => m(c + u, v + F, o), h, q[3] - F, 0.8, { trim: abs(c) > 28 ? IVORY : YELLOW, stone: WHITE, t: 0.3, sill: S.africano }); else { reveal(b, m, [q[0], q[1], F, q[3]], 0.8, IVORY); pane(b, m, q[0] - 0.02, q[1] + 0.02, q[3], q[3] + 0.5, 0.04, YELLOW) } }
  slab(b, -26.7, 27.9, D.front, D.edge, F, dim(WHITE, 0.92)); for (const e of SIDES) slab(b, e > 0 ? 27.9 : -37.3, e > 0 ? 37.3 : -26.7, D.front, D.link.edge, F, dim(WHITE, 0.92))
  // ---- the rear wall: marble to the court, plain stone beside the libraries, hidden behind them
  const o = faceTo(0, D.rear, pi), plain = (a, c, y0) => K.ashlar(b, o, a, c, y0, 10, OUTER, { course: 1.5, block: 3.6, holes: L2 ? backHoles : [], vary: 0.06 })
  for (const e of SIDES) { const q = e > 0 ? [L.out, D.side] : [-D.side, -L.out]; plain(q[0], q[1], 0); plain(e > 0 ? CT.wall : -L.out, e > 0 ? L.out : -CT.wall, 8.6) }
  if (L2) K.veneer(b, o, -CT.wall, CT.wall, [[F, F + 0.5, IVORY, 0.07], [F + 0.5, F + 1.5, VIOLET], [F + 1.5, 10, WHITE]], { holes: backHoles, du: 3 }); else pane(b, o, -CT.wall, CT.wall, F, 10, 0, dim(WHITE, 0.9))
  for (const e of SIDES) { const q = [e * CT.door - CT.half, e * CT.door + CT.half, 0, F + CT.high], w = [e * W.x - W.half, e * W.x + W.half, 0, F + W.high]; if (!L2) { dark(b, o, q); dark(b, o, w); continue } K.doorway(b, (u, v, p) => o(e * CT.door + u, v + F, p), CT.half, CT.high, 0.85, { sill: S.cipollino }); opening(b, o, w, 0.85) }
  // the steps of the two back doors begin inside the wall
  for (const e of SIDES) { if (!L2) { b.box(e * W.x, 0, W.edge - 0.72, 2 * W.half, F - D.step, 1.44, S.travertine); continue } slab(b, e * W.x - W.half, e * W.x + W.half, W.edge, D.back, F, S.cipollino); for (let i = 1; i < 5; i++) { const z = W.edge - (i - 1) * D.tread; b.box(e * W.x, 0, z - D.tread / 2, 2 * W.half - (z > -18.7 ? 0.02 : -0.5), F - D.step * i, D.tread, dim(S.travertine, i % 2 ? 0.93 : 1), 'blrt') } }
  if (near(b)) for (const e of SIDES) for (const s of SIDES) K.torch(b, e * W.x + s * (W.half + 0.8), 3.4, D.rear, pi)
  for (const x of [-4, 4]) lamp(b, x, 2.6, -21.2, 2.2, 0)
  // ---- copings and the terrace over the outer aisles
  b.box(0, 10, (D.rear + D.back) / 2, 2 * D.side + 0.3, 0.35, 1.15, S.travertine, 'fblrtd'); pane(b, faceTo(0, D.back), -D.side, D.side, D.terrace, 10, 0, OUTER)
  const X = R.x + 0.35, z0 = R.z0 - 0.35, z1 = R.z1 + 0.35, stone = dim(S.travertine, 0.86), T = D.terrace
  const floorOf = (a, c, p, q) => { const nx = near(b) ? max(1, round((c - a) / 4.5)) : 1; for (let i = 0; i < nx; i++) slab(b, a + ((c - a) * i) / nx, a + ((c - a) * (i + 1)) / nx, p, q, T, near(b) ? b.jit(stone, 0.05) : stone) }
  floorOf(-37.7, 37.7, D.back, z0); floorOf(-37.7, 37.7, z1, 13.5); floorOf(-37.7, -X, z0, z1); floorOf(X, 37.7, z0, z1)
  // ---- the gallery storey with its windows, the lean-to roof over it
  for (const [q, l, side] of four(R.x, R.z0, R.z1, 0.35, true)) {
    const wins = galleryWin(side)
    skin(b, q, -l, l, T, 12.95, dim(WHITE, 0.95), { holes: L2 ? wins : [], du: 9, dv: 9 })
    if (L2) for (const w of wins) { reveal(b, q, w, 0.35, IVORY); grille(b, q, w, -0.2); if (near(b)) { bar(b, q, w[0] - 0.16, w[2] - 0.1, w[1] + 0.16, w[2] - 0.1, 0.2, 0.12, S.shade); bar(b, q, w[0] - 0.16, w[3] + 0.12, w[1] + 0.16, w[3] + 0.12, 0.22, 0.14, S.shade) } }
    else pane(b, q, wins[0][0], wins.at(-1)[1], 10.5, 11.9, 0.04, 0x8d7d74)
    if (L2) K.run(b, q, -l - 0.1, l + 0.1, [[0, 12.6, 0.7], [0.18, 12.75], [0.4, 12.85, 0.75], [0.45, 13.05]], [WHITE, WHITE, S.shade], { step: 12 })
  }
  { // its roof, true at the corners
    const Xo = X + 0.5, a0 = z0 - 0.5, a1 = z1 + 0.5, Xi = N.x + 0.3, c0 = N.z0 - 0.3, c1 = N.z1 + 0.3, lo = [[-Xo, a1], [Xo, a1], [Xo, a0], [-Xo, a0]], hi = [[-Xi, c1], [Xi, c1], [Xi, c0], [-Xi, c0]]
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, p = (u, s, h) => { const a = [0, 1].map((i) => lo[k][i] + (lo[n][i] - lo[k][i]) * u), c = [0, 1].map((i) => hi[k][i] + (hi[n][i] - hi[k][i]) * u); return [a[0] + (c[0] - a[0]) * s, 13.03 + 1.1 * s + h, a[1] + (c[1] - a[1]) * s] }; K.ribRoof(b, p, hypot(lo[n][0] - lo[k][0], lo[n][1] - lo[k][1]), { pitch: 1.67, rows: 1, rib: 0.3, high: 0.15, shades: BRONZE }) }
  }
  // ---- the nave rising over it, and the great roof
  for (const [q, l, side] of four(N.x, N.z0, N.z1, 0.3, true)) {
    const wins = highWin(side)
    skin(b, q, -l, l, 14.05, D.eave, WHITE, { holes: L2 ? wins : [], du: 9, dv: 9 })
    if (L2) for (const w of wins) reveal(b, q, w, 0.3, IVORY); else pane(b, q, wins[0][0], wins.at(-1)[1], 14.45, 15.3, 0.04, 0x8d7d74)
    if (side === 'e' || side === 'w') { tri3(b, q, [-l, D.eave], [l, D.eave], [0, D.ridge - 0.2], 0, VIOLET); for (const s of SIDES) bar(b, q, s * (l + 0.75), D.eave - 0.12, 0, D.ridge + 0.05, 0.4, 0.42, WHITE, -0.1); if (near(b)) on(b, q, 0, D.eave + 0.25, 0.04, () => b.at(0, 1.0, 0, () => K.portraitShield(b, 'emperor', { fine: 0 }), 0, 0.85)) }
    else if (L2) K.run(b, q, -l - 0.3, l + 0.3, [[0, D.eave - 0.35, 0.7], [0.2, D.eave - 0.2], [0.55, D.eave - 0.08, 0.75], [0.6, D.eave + 0.06]], [WHITE, S.shade, WHITE], { step: 14 })
  }
  const Xr = N.x + 0.75, half = (N.z1 - N.z0) / 2 + 0.95, slope = (s, h, k) => [D.eave + 0.02 + (D.ridge - D.eave) * s + h, MID + k * half * (1 - s)]
  for (const k of SIDES) K.ribRoof(b, (u, s, h) => { const [y, z] = slope(s, h, k); return [k * (-Xr + 2 * Xr * u), y, z] }, 2 * Xr, { pitch: 1.67, rows: 1, rib: 0.32, high: 0.2, shades: BRONZE })
  b.box(0, D.ridge - 0.06, MID, 2 * Xr, 0.24, 0.42, GILT, 'fblrt')
  if (near(b)) for (const k of SIDES) for (let i = 0; i < 18; i++) b.at(bayX(i), D.eave + 0.05, MID + k * (half + 0.02), () => b.both(() => { b.tri([-0.24, 0, 0], [0.24, 0, 0], [0, 0.62, 0], GILT); b.tri([-0.1, 0.12, 0.01], [-0.42, 0.42, 0], [0, 0.34, 0.01], GOLD2); b.tri([0.42, 0.42, 0], [0.1, 0.12, 0.01], [0, 0.34, 0.01], GOLD2) }), k > 0 ? 0 : pi)
  for (const e of SIDES) mirror(b, e, () => roundEnd(b, e))
}
function roundEnd(b) { // one round end from outside, with the stair rooms at its corners
  const L2 = b.level, h = A.r + A.thick, U = (pi / 2) * h, arc = arcOut(A.x, MID, h, pi / 2), n = [8, 16, 24][L2], wins = range(9).map((i) => -U + ((i + 0.5) * 2 * U) / 9).map((u) => [u - 0.7, u + 0.7, 8.75, 10.05])
  skin(b, arc, -U, U, 0, A.eave - 0.4, OUTER, { du: (2 * U) / n, dv: near(b) ? 2.6 : 99, vary: near(b) ? 0.06 : 0, holes: L2 ? [[-2.7, 2.7, -1, 8.0], ...wins] : [] })
  if (near(b)) { skin(b, arc, -U, U, 0, 0.7, S.travertine, { du: 2, dv: 9, h: 0.08 }); skin(b, arc, -U, U, 7.6, 7.95, S.travertine, { du: 2, dv: 9, h: 0.08 }) }
  for (const w of L2 ? wins : []) { reveal(b, arc, w, 0.4, S.travertine); grille(b, arc, w, -0.2) }
  if (!L2) pane(b, arc, -6, 6, 8.8, 10, 1.1, 0x8d7d74)
  K.run(b, arc, -U, U, L2 ? [[0, A.eave - 0.45, 0.7], [0.2, A.eave - 0.3], [0.5, A.eave - 0.16, 0.75], [0.52, A.eave]] : [[0, A.eave - 0.45], [0.5, A.eave]], S.travertine, { step: (2 * U) / n })
  const fan = (t, k, o) => { const a = pi / 2 - pi * t, q = h + 0.6, j = min(k, 0.985), p = [A.x + q * cos(a), A.eave + 0.02, MID + q * sin(a)], c = [A.x - 0.5, A.ridge + 0.1, MID]; return [p[0] + (c[0] - p[0]) * j, p[1] + (c[1] - p[1]) * j + o * (1 - 0.6 * k), p[2] + (c[2] - p[2]) * j] }
  K.ribRoof(b, fan, 2 * U, { rows: 1, pitch: 1.8, high: 0.2, rib: 0.26, shades: BRONZE })
  if (L2) b.at(A.x + 0.1, A.ridge - 0.15, MID, () => b.lathe([[0.7, 0], [0.5, 0.35], [0.14, 0.5], [0.12, 0.8], [0.28, 1.0], [0, 1.5]], 7, [BRONZE[0], BRONZE[2], GILT, GILT, GILT]))
  const inn = faceTo(37.7, MID, -pi / 2) // the straight side, over the terrace
  pane(b, inn, -h, h, D.terrace, A.eave, 0, IVORY); tri3(b, inn, [-h - 0.4, A.eave], [h + 0.4, A.eave], [0, A.ridge + 0.05], 0, IVORY); for (const s of SIDES) bar(b, inn, s * (h + 0.6), A.eave, 0, A.ridge + 0.2, 0.36, 0.3, S.travertine, -0.1)
  // the niche from outside
  const x0 = A.x + h - 0.4, x1 = A.x + A.r + A.niche.deep + 0.8; b.box((x0 + x1) / 2, 0, MID, x1 - x0, 7.8, 5.4, OUTER, 'fbr'); b.quad([x0 - 0.3, 8.9, MID + 2.95], [x1 + 0.25, 7.75, MID + 2.95], [x1 + 0.25, 7.75, MID - 2.95], [x0 - 0.3, 8.9, MID - 2.95], BRONZE[1])
  b.both(() => { for (const s of SIDES) b.quad([x0, 7.5, MID + s * 2.9], [x1 + 0.25, 7.5, MID + s * 2.9], [x1 + 0.25, 7.75, MID + s * 2.95], [x0 - 0.3, 8.9, MID + s * 2.95], S.travertine); b.quad([x1 + 0.25, 7.5, MID + 2.9], [x1 + 0.25, 7.5, MID - 2.9], [x1 + 0.25, 7.75, MID - 2.95], [x1 + 0.25, 7.75, MID + 2.95], S.travertine) })
  // the stair rooms
  for (const [p, q, face, yaw] of [[D.rear, TW.z0 + 0.6, D.rear, pi], [TW.z1 - 0.6, D.face, D.face, 0]]) {
    const w = (TW.x - D.side) / 2, c = (TW.x + D.side) / 2, f = faceTo(c, face, yaw), s = faceTo(TW.x, (p + q) / 2, pi / 2), l = (q - p) / 2
    K.ashlar(b, f, -w, w, 0, TW.high, OUTER, { course: 1.5, block: 3 }); K.ashlar(b, s, -l, l, 0, TW.high, OUTER, { course: 1.5, block: 3 }); pane(b, faceTo(D.side, (p + q) / 2, -pi / 2), -l, l, 9.2, TW.high, 0, OUTER); pane(b, faceTo(c, yaw ? q : p, yaw ? 0 : pi), -w, w, 9.2, TW.high, 0, OUTER)
    if (L2) for (const y of [3.2, 6.4]) { pane(b, f, -0.16, 0.16, y, y + 1.0, 0.03, COL.dark); pane(b, s, -0.16, 0.16, y, y + 1.0, 0.03, COL.dark) }
    b.box(c, TW.high, (p + q) / 2, 2 * w + 0.36, 0.35, 2 * l + 0.36, S.travertine, 'fblrtd')
  }
}

// ------------------------------------------------------------------------------------------------------------ the front: five yellow steps, three porches, prisoners and arms, chariots
const frontLine = (out, x0, x1, c = 0) => { // the plan of the front, left to right; c: corners drawn in by so much
  const p = [[-PO.side[1] + c, -PO.side[0] - c], [-PO.mid + c, PO.mid - c], [PO.side[0] + c, PO.side[1] - c]]
  return [[x0, out[0]], ...p.flatMap(([a, z]) => [[a, out[0]], [a, out[1]], [z, out[1]], [z, out[0]]]), [x1, out[0]]]
}
function porches(b) {
  const L2 = b.level, xr = D.link[1].cheek - 0.4, x0 = -D.link[-1].cheek + 0.4
  const steps = range(5).flatMap((i) => [[D.tread * (4 - i), D.step * i, 0.8], [D.tread * (4 - i), D.step * (i + 1)]]), golds = range(10).map((i) => (i % 2 ? YELLOW : dim(YELLOW, 0.86)))
  K.around(b, frontLine([D.edge, D.porchEdge], x0, xr), L2 ? steps : [[1.44, 0], [0, F]], L2 ? golds : YELLOW, { open: true, step: near(b) ? 4 : 99 })
  for (const [a, c] of [[-PO.side[1], -PO.side[0]], [-PO.mid, PO.mid], PO.side]) slab(b, a, c, D.edge, D.porchEdge, F, VEINED)
  if (near(b)) { slab(b, x0, xr, D.edge, D.link.line, 0.008, 0xb5a182); const w = (xr - x0) / 27; for (let j = 0; j < 4; j++) for (let i = 0; i < 28; i++) { const o = j % 2 ? 0 : 0.5, p = max(x0, x0 + (i - o) * w), q = min(xr, x0 + (i + 1 - o) * w), z = D.link.line - (j + 1) * 0.95; if (q - p > 0.1) slab(b, p + 0.024, q - 0.024, z + 0.024, z + 0.926, 0.05, b.jit(dim(WHITE, 0.82), 0.035)) } } // slabs of the same size as the square's
  else slab(b, x0, xr, D.edge, D.link.line - 0.02, 0.05, dim(WHITE, 0.82))
  // ---- columns: yellow in the middle porch and along the wall, purple-veined in the side porches
  for (const [x, z] of porchCols) b.at(x, F, z, () => { const yellow = abs(x) < 8, c = yellow ? b.jit(YELLOW, 0.05) : veined(b); if (!L2) { b.box(0, 0, 0, 0.62, D.order0 - 0.75, 0.62, yellow ? YELLOW : VEINED, 'fblr'); b.box(0, D.order0 - 0.75, 0, 1, 0.75, 1, WHITE, 'fblr') } else if (z < D.face) col(b, { h: D.midHigh, r: 0.3, shaft: c, slim: true }); else col(b, { ...ORDER0, shaft: c, sides: 8 }) })
  for (const s of SIDES) for (const x of facade) b.at(s * x, F, D.face, () => (L2 ? col(b, { ...ORDER0, shaft: YELLOW, half: true }) : pane(b, faceTo(0, 0), -0.36, 0.36, 0, D.order0, 0.3, YELLOW)))
  // ---- one beam round porches and wall, one attic over it
  const beamAt = [14.5, 16.9], line = frontLine(beamAt, x0, xr, 0.95), [prof, cols] = K.beamProfile(b, TOP0, D.beam0, { out: 0.36, frieze: 0xf3d9a0 })
  K.around(b, line, prof, cols, { open: true, step: near(b) ? 7 : 99 })
  const y0 = BEAM0 - 0.02, base = 9.98, cap = 12.28
  K.around(b, line, L2 ? [[0.12, y0], [0.12, base - 0.1], [0.0, base], [-0.15, base], [-0.15, cap], [0.02, cap + 0.1], [0.04, cap + 0.3], [0.32, cap + 0.42], [0.35, ATTIC - 0.04], [-0.3, ATTIC]] : [[0, y0], [0, cap], [0.32, cap + 0.42], [-0.3, ATTIC]], L2 ? [IVORY, IVORY, WHITE, VIOLET, WHITE, WHITE, IVORY, WHITE, WHITE] : [0xb898a8, WHITE, WHITE], { open: true, step: near(b) ? 7 : 99 })
  slab(b, x0, xr, 13.5, beamAt[0] + 0.02, ATTIC - 0.01, IVORY); pane(b, faceTo(0, 13.5, pi), -D.side, D.side, D.terrace, ATTIC, 0, IVORY); for (const e of SIDES) { b.box(e * 33.2, ATTIC - 0.4, 13.8, 9.9, 0.4, 0.75, S.travertine, 'fblrtd') }
  if (L2) pane(b, under(0, TOP0, 0), x0, xr, D.face, beamAt[0], 0, S.shade)
  for (const [a, c, nu] of [[-PO.side[1] + 0.95, -PO.side[0] - 0.95, 2], [-PO.mid + 0.95, PO.mid - 0.95, 5], [PO.side[0] + 0.95, PO.side[1] - 0.95, 2]]) {
    slab(b, a, c, beamAt[0], beamAt[1], ATTIC - 0.01, IVORY)
    if (L2) { K.coffers(b, under(0, TOP0 + 0.3, 0), a + 0.6, c - 0.6, D.face, beamAt[1] - 0.7, { nu, nv: 1, back: RED, deep: 0.25 }); pane(b, under(0, TOP0, 0), a, c, beamAt[1] - 0.72, beamAt[1], 0, S.shade); for (const s of [[a, a + 0.62], [c - 0.62, c]]) pane(b, under(0, TOP0, 0), s[0], s[1], beamAt[0], beamAt[1] - 0.7, 0, S.shade); pane(b, faceTo(0, beamAt[1] - 0.71, pi), -c, -a, TOP0, TOP0 + 0.35, 0, S.shade); for (const [x, y] of [[a + 0.62, pi / 2], [c - 0.62, -pi / 2]]) pane(b, faceTo(x, 15.2, y), -1.2, 1.2, TOP0, TOP0 + 0.35, 0, S.shade) }
  }
  // prisoners of white marble stand over the columns, heaps of arms between them; above, the standards of the legions
  const wall = faceTo(0, beamAt[0] - 0.15), out = faceTo(0, beamAt[1] - 0.15), man = 2.24
  const stand = (m, u, i) => { on(b, m, u, base, 0.24, () => b.at(0, 0, 0, () => K.dacian(b, { cap: i % 2 === 0, left: i % 3 !== 0, turn: [0, 0.35, -0.3, 0.12][i % 4], head: 1.25, tunic: i % 3 ? WHITE : IVORY, cloak: [S.shade, 0xe9d3b4, 0xd8c3b4][i % 3], hair: mix(WHITE, 0x8a5a3c, 0.55), fine: 0 }), 0, man)); if (L2) on(b, m, u, y0, 0.2, () => { b.box(0, 0, 0.1, 0.92, base - y0, 0.55, WHITE, 'flrt'); b.box(0, cap - y0, 0.02, 0.92, 0.3, 0.72, WHITE, 'flrd') }) }
  const heap = (m, a, c) => { if (L2) { K.framed(b, m, a, c, base + 0.1, cap - 0.06, IVORY, 0x9d6f76, { t: 0.08, h: 0.03 }); arms(b, (u, v, h) => m(u, v, h + 0.05), a + 0.12, c - 0.12, base + 0.2, cap - 0.16, 0.98) } else pane(b, m, a, c, base + 0.1, cap - 0.06, 0.03, 0xc7a59c) }
  for (const s of SIDES) {
    facade.forEach((x, i) => { stand(wall, s * x, i + (s < 0 ? 2 : 0)); b.at(s * x, ATTIC, 14.2, () => signum(b, i % 2)) })
    PO.sx.forEach((x, i) => stand(out, s * x, i + 1)); stand(out, s * PO.xs[1], s > 0 ? 0 : 3)
    const span = (a, c) => (s > 0 ? [a, c] : [-c, -a])
    for (const [a, c] of [[6.0, 7.75], [8.95, 11.05], [12.3, 14.2], [19.2, 21.05], [22.3, 24.4], [25.65, 26.3]]) if (c - a > 1) heap(wall, ...span(a, c))
    heap(out, ...span(15.6, 17.75))
  }
  if (L2) K.framed(b, out, -4.35, 4.35, base + 0.28, cap - 0.18, GILT, WHITE, { t: 0.09, h: 0.03 })
  // ---- the chariots
  b.at(0, ATTIC, 15.45, () => { chariot(b, 4, 'emperor'); for (const s of SIDES) b.at(s * 2.6, 0, 0.55, () => { b.box(0, 0, 0, 0.7, 0.35, 0.7, IVORY); b.at(0, 0.35, 0, () => { figure(b, 'lady', { stone: GILT, robe: GILT, cloak: GOLD2, fine: 0 }); if (L2) wings(b) }, -s * 0.35, 2.0) }) })
  for (const s of SIDES) b.at(s * 16.675, ATTIC, 15.45, () => chariot(b, 2, 'victory'))
  for (const e of SIDES) mirror(b, e, () => link(b, e))
  frontStatues.forEach(([x, z], i) => { if (!L2) return b.box(x, F, z, 0.55, 2.9, 0.4, WHITE, 'fblrt'); b.box(x, F, z, 0.9, 0.7, 0.72, IVORY, 'fblr'); b.box(x, F + 0.7, z, 1.0, 0.1, 0.8, WHITE, 'fblrtd'); b.at(x, F + 0.8, z, () => figure(b, i % 2 ? 'toga' : 'general', { stone: WHITE, robe: WHITE, cloak: i % 2 ? S.shade : 0xb58aa0, metal: IVORY, spear: false, fine: 1 }), 0, 2.15) })
  if (near(b)) for (const x of [-7.75, 7.75, -13.0, 13.0, -18.9, 18.9]) K.torch(b, x, 3.5, D.face, 0)
}
function link(b, e) { // the last piece of the square's walk, from its line to our side aisles
  const Z = D.link[e], L2 = b.level, z0 = D.face, z1 = D.link.line, m = (z0 + z1) / 2, l = (z1 - z0) / 2, x = Z.cheek, back = Z.back, y = D.link.floor
  const f = faceTo(x - 0.4, m, -pi / 2), g = faceTo(x + 0.4, m, pi / 2)
  if (L2) K.veneer(b, f, -l, l, [[0, 0.74, IVORY, 0.07], [0.74, 1.64, VIOLET], [1.64, 7.24, WHITE]], { du: 9 }); else pane(b, f, -l, l, 0, 7.24, 0, WHITE)
  K.beam(b, faceTo(x - 0.34, m, -pi / 2), -l, l, 7.24, 1.52, { plain: true, step: 9 }); pane(b, faceTo(x - 0.24, m, -pi / 2), -l, l, 8.7, 12.4, 0, IVORY); b.box(x, 12.4, m, 1.1, 0.28, 2 * l, S.travertine, 'fblrtd')
  pane(b, g, -l, l, y, 9.5, 0, IVORY); pane(b, faceTo(x + 0.55, m, pi / 2), -l, l, 9.1, 12.4, 0, IVORY); if (L2) skin(b, g, -l, l, y, y + 0.5, VIOLET, { h: 0.05, du: 9 })
  pane(b, faceTo(back, m, -pi / 2), -l, l, y, 10.9, 0, IVORY); if (L2) skin(b, faceTo(back, m, -pi / 2), -l, l, y, y + 1.3, VIOLET, { h: 0.04, du: 9 })
  K.ashlar(b, faceTo(back + 0.9, m, pi / 2), -l, l, 0, 10.9, OUTER, { course: 1.55, block: 4 }); b.box(back + 0.45, 10.9, m, 1.26, 0.3, 2 * l, S.travertine, 'fblrtd')
  K.ribRoof(b, (u, t, h) => [x + 0.59 + (back - 0.04 - x - 0.59) * t, 9.5 + 0.9 * t + h, z0 + 0.05 + (z1 - z0 - 0.05) * u], 2 * l, { pitch: 2.4, rows: 1, rib: 0.4, high: 0.18, shades: [[1.08, 1.03, 0.84], [0.98, 0.93, 0.76], [1.03, 0.98, 0.78]] })
  const w = back - x - 0.4, c = (back + x + 0.4) / 2
  if (L2) K.coffers(b, under(c, 8.3, m), -w / 2, w / 2, -l, l, { nu: 4, nv: 2, back: BLUE })
  b.quad([x + 0.4, 8.28, z1 - 0.02], [back, 8.28, z1 - 0.02], [back, 10.38, z1 - 0.02], [x + 0.4, 9.5, z1 - 0.02], IVORY) // closes the loft over the ceiling
  slab(b, x + 0.4, back, D.link.edge + 0.7, z1, y, VEINED)
  for (let i = 0; i < 3; i++) { const zz = D.link.edge + i * D.tread, h = F - D.step * i; b.quad([x + 0.4, h - D.step, zz], [back, h - D.step, zz], [back, h, zz], [x + 0.4, h, zz], dim(YELLOW, 0.78)); if (i < 2) slab(b, x + 0.4, back, zz, zz + D.tread, h - D.step, YELLOW) }
  lamp(b, e * c, 5.6, 17, 5, 0)
}

// ------------------------------------------------------------------------------------------------------------ Trajan's Column
const CZ = D.column.z, Y0 = 5.32, Y1 = 21.1, TURNS = 23.25
const radius = (y) => { const t = (y - Y0) / (Y1 - Y0); return D.column.r - (D.column.r - D.column.top) * (0.35 * t + 0.65 * t * t) }
// The band winds up to the right, 23 and a quarter times, from the south-east side (turn 0, 1, 2 ... ; .25 north-east, .5 north-west, .75 south-west). As measured on the real one, turns 2 to 13 are about equal, 14 to 20 a little lower, the last three taller again.
const FOOT = 0.5, LAST = 22.6, RISE = (() => { const p = (t) => (t < 12.5 ? 1 : t < 13.5 ? 1 - 0.13 * (t - 12.5) : t < 19.4 ? 0.87 : t < 20.4 ? 0.87 + 0.27 * (t - 19.4) : 1.14), list = [0]; for (let i = 0; i < 2500; i++) list.push(list.at(-1) + p((i + 0.5) / 100) / 100); const k = (Y1 - Y0) / (list[LAST * 100] + FOOT); return list.map((v) => (v + FOOT) * k) })()
const edge = (t) => { const i = max(0, t * 100), j = floor(i); return min(Y1, Y0 + (RISE[j] + (RISE[j + 1] - RISE[j]) * (i - j)) * min(1, 0.25 + t * 9)) }
const low = (t) => (t < 1 ? Y0 + 0.02 : edge(t - 1) + 0.022), tall = (t) => edge(t) - 0.022 - low(t)
const shaftAt = (t, y, h) => { const a = t * tau, r = radius(y) + h; return [sin(a) * r, y, CZ + cos(a) * r] }
// A spot on the band: u along and v up, both in heights of the band there, h out in metres.
const spot = (t) => { const H = tall(t), w = H / (tau * 1.12); return (u, v, h) => shaftAt(t + u * w, low(t + u * w) + v * H, h) }
const flip = (m, d) => (u, v, h) => m(u * d, v, h)
const C1 = { skin: 0xe2a886, hair: 0x5d3a28, steel: 0xd9d2c0, tunic: 0xb04a36, cloak: 0x7e8f62, brown: 0x8a5f3e, water: 0x4f8b93, wall: 0xdcc6a0, ground: 0xb7c6c4, leaf: 0x70864a }
// A man, feet at u, about 0.72 of the band high, looking to +u. kind: soldier, guard (round shield), dacian, emperor, woman, child. o: spear, shield, kneel, high (how far his feet stand above the edge), k (size)
function man(b, M, u, kind = 'soldier', o = {}) {
  const k = (o.k || 0.74) * (kind === 'emperor' ? 1.1 : kind === 'child' ? 0.6 : 1), y = o.high || 0, z = o.z || 0, d = o.d || 1, q = (x, v) => [u + d * x * k, y + v * k], P2 = (l, c, h, r) => shape(b, M, l.map(([x, v]) => q(x, v)), c, h + z, r)
  const dac = kind === 'dacian' || kind === 'child', long = kind === 'woman', body = o.body || (dac ? [0xc9b184, 0x9c7a50, 0xb9a48c][floor(b.rand() * 3)] : long ? [0xb98a8f, 0xd8c39a][floor(b.rand() * 2)] : kind === 'emperor' ? GILT : b.rand() < 0.5 ? C1.steel : IVORY), leg = dac ? 0x8d7458 : C1.skin, cloak = o.cloak || (kind === 'emperor' ? 0x9c2a3c : dac ? 0x6f7f57 : C1.tunic)
  if (o.kneel) P2([[-0.3, 0], [0.14, 0], [0.16, 0.24], [-0.08, 0.34], [-0.2, 0.12]], leg, 0.034, 0.02)
  else if (long) P2([[-0.17, 0], [0.17, 0], [0.1, 0.5], [-0.1, 0.5]], body, 0.034, 0.03)
  else { P2([[-0.2, 0], [-0.1, 0], [0.03, 0.42], [-0.09, 0.42]], dim(leg, 0.82), 0.032); P2([[0.1, 0], [0.22, 0], [0.09, 0.42], [-0.04, 0.42]], leg, 0.036) }
  const v = o.kneel ? -0.16 : 0, J = (l) => l.map(([x, w]) => [x, w + v])
  if (kind === 'emperor' || dac) P2(J([[-0.22, 0.22], [-0.05, 0.24], [0.06, 0.8], [-0.13, 0.82]]), cloak, 0.034)
  if (!long) P2(J([[-0.13, 0.34], [0.14, 0.34], [0.1, 0.55], [-0.1, 0.55]]), dac ? dim(body, 0.86) : kind === 'emperor' ? cloak : C1.tunic, 0.04)
  P2(J([[-0.09, 0.5], [0.09, 0.5], [0.13, 0.78], [0.04, 0.83], [-0.13, 0.79]]), long ? dim(body, 1.08) : body, 0.045, 0.035)
  if (o.arm) P2(J([[0.02, 0.76], [0.06, 0.68], [0.06 + o.arm[0], o.arm[1] - 0.03], [0.06 + o.arm[0], o.arm[1] + 0.05]]), C1.skin, 0.062)
  P2(J([[-0.05, 0.84], [0.05, 0.83], [0.075, 0.92], [0.04, 1.0], [-0.05, 1.0]]), C1.skin, 0.05, 0.02)
  if (dac) P2(J([[-0.02, 0.8], [0.08, 0.85], [0.06, 0.9], [-0.02, 0.88]]), C1.hair, 0.072)
  const cap = kind === 'soldier' || kind === 'guard' ? [GOLD2, C1.steel][floor(b.rand() * 2)] : dac && o.cap ? 0xb9a48c : C1.hair
  P2(J([[-0.09, 0.86], [-0.03, 0.93], [0.07, 0.95], [0.04, 1.06], [-0.06, 1.06], [-0.1, 0.97]]), cap, 0.07)
  if (o.spear) P2([[0.17, 0], [0.2, 0], [0.2, 1.22], [0.17, 1.22]], COL.wood, 0.066)
  if (o.shield) P2(J(kind === 'guard' || dac ? oval(0.05, 0.52, 0.17, 0.2, 6) : [[-0.09, 0.3], [0.19, 0.3], [0.19, 0.74], [-0.09, 0.74]]), o.shield, 0.078, 0.028)
}
// The upper turns: the same people in about eight triangles each.
function small(b, M, u, c, shield, o = {}) { // about 14 triangles
  const k = o.k || 0.78, y = o.high || 0, q = (l) => l.map(([x, v]) => [u + x * k, y + v * k]), leg = o.leg || C1.skin; shape(b, M, q([[-0.2, 0], [-0.1, 0], [0.02, 0.42], [-0.08, 0.42]]), dim(leg, 0.8), 0.03); shape(b, M, q([[0.08, 0], [0.19, 0], [0.09, 0.42], [-0.03, 0.42]]), leg, 0.034)
  shape(b, M, q([[-0.13, 0.32], [0.13, 0.32], [0.09, 0.58], [0.15, 0.78], [-0.13, 0.78], [-0.09, 0.58]]), c, 0.045); shape(b, M, q([[-0.045, 0.77], [0.06, 0.77], [0.07, 0.93], [-0.05, 0.93]]), o.leg ? leg : C1.skin, 0.05); shape(b, M, q([[-0.08, 0.88], [0.09, 0.9], [0.01, 1.06]]), o.head || GOLD2, 0.055)
  if (shield) shape(b, M, q(oval(0.05, 0.53, 0.13, 0.2, 6)), shield, 0.07)
}
const box2 = (b, M, u, v, w, h, c, z = 0.03) => { const n = max(1, Math.ceil(w / 0.36)); for (let i = 0; i < n; i++) { const a = u - w / 2 + (w * i) / n, e = a + w / n; shape(b, M, [[a, v], [e, v], [e, v + h], [a, v + h]], c, z) } } // in pieces, so that it follows the round shaft
const rail = (b, M, a, c, v, w, color, z) => box2(b, M, (a + c) / 2, v - w, c - a, 2 * w, color, z)
function waves(b, M, a, c, v, h = 0.16) { const n = max(1, round((c - a) / 0.22)); for (let i = 0; i < n; i++) { const x = a + ((c - a) * i) / n, w = (c - a) / n; shape(b, M, [[x, v], [x + w, v], [x + w, v + h * 0.7], [x + w * 0.5, v + h], [x, v + h * 0.7]], i % 2 ? C1.water : 0x3f7780, 0.03); if (near(b)) shape(b, M, stick(x + w * 0.1, v + h * 0.45, x + w * 0.6, v + h * 0.62, 0.012), WHITE, 0.045) } }
function boat(b, M, u, w, v = 0.08) { shape(b, M, [[u - w * 0.36, v], [u + w * 0.34, v], [u + w * 0.5, v + 0.3], [u + w * 0.4, v + 0.2], [u - w * 0.4, v + 0.2], [u - w * 0.55, v + 0.34]], C1.brown, 0.05, 0.03); shape(b, M, stick(u - w * 0.42, v + 0.2, u + w * 0.42, v + 0.2, 0.02), GILT, 0.085) }
function fort(b, M, a, c, h, { tone = C1.wall, gate = 0, v = 0 } = {}) { // a wall with battlements
  box2(b, M, (a + c) / 2, v, c - a, h, tone, 0.036); const n = max(2, round((c - a) / 0.2)); for (let i = 0; i < n; i += 2) box2(b, M, a + ((i + 0.5) * (c - a)) / n, v + h - 0.01, (c - a) / n, 0.09, tone, 0.036)
  if (near(b)) for (let i = 1; i < 3; i++) rail(b, M, a, c, v + (h * i) / 3, 0.008, dim(tone, 0.6), 0.046); if (gate) shape(b, M, [[gate - 0.12, v], [gate + 0.12, v], [gate + 0.12, v + h * 0.55], [gate, v + h * 0.7], [gate - 0.12, v + h * 0.55]], 0x5a3a2c, 0.05)
}
function tower(b, M, u) { box2(b, M, u, 0, 0.42, 0.3, C1.brown, 0.03); box2(b, M, u, 0.2, 0.26, 0.42, C1.wall, 0.04); shape(b, M, stick(u - 0.22, 0.44, u + 0.22, 0.44, 0.025), COL.wood, 0.055); shape(b, M, [[u - 0.2, 0.62], [u + 0.2, 0.62], [u, 0.86]], 0xb5533a, 0.05); shape(b, M, stick(u + 0.1, 0.5, u + 0.36, 0.72, 0.016), COL.wood, 0.065); shape(b, M, [[u + 0.33, 0.68], [u + 0.42, 0.72], [u + 0.38, 0.86]], COL.flame, 0.066) }
function tree(b, M, u, h = 0.8, v = 0) { shape(b, M, [[u - 0.05, v], [u + 0.05, v], [u + 0.03, v + h * 0.6], [u - 0.03, v + h * 0.6]], COL.wood, 0.034); for (const [x, y, r] of [[-0.13, 0.62, 0.13], [0.13, 0.66, 0.13], [0, 0.86, 0.15]]) shape(b, M, oval(u + x, v + h * y, r, r * 0.9, 6), y > 0.8 ? C1.leaf : dim(C1.leaf, 0.82), 0.04 + r * 0.05, 0.025) }
function steed(b, M, u, coat = IVORY, o = {}) { // a horse walking to +u
  const v = o.high || 0, k = o.k || 0.62, d = o.d || 1, q = (l) => l.map(([x, y]) => [u + d * x * k, v + y * k]), c2 = dim(coat, 0.78)
  for (const [a, e, c] of [[-0.42, -0.55, c2], [-0.34, -0.26, coat], [0.3, 0.22, c2], [0.36, 0.56, coat]]) shape(b, M, q([[e - 0.05, a === 0.36 ? 0.24 : 0], [e + 0.05, a === 0.36 ? 0.24 : 0], [a + 0.1, 0.55], [a - 0.08, 0.55]]), c, 0.034)
  shape(b, M, q([[-0.55, 0.5], [0.4, 0.45], [0.52, 0.72], [0.4, 0.92], [-0.45, 0.92], [-0.6, 0.76]]), coat, 0.042, 0.04); shape(b, M, q([[0.26, 0.82], [0.5, 0.66], [0.74, 1.16], [0.55, 1.3]]), coat, 0.05); shape(b, M, q([[0.54, 1.3], [0.62, 1.1], [0.96, 0.98], [0.94, 1.12], [0.68, 1.34]]), coat, 0.054, 0.02); shape(b, M, q([[0.2, 0.9], [0.32, 0.86], [0.58, 1.3], [0.48, 1.34]]), dim(coat, 0.6), 0.056); shape(b, M, q([[-0.58, 0.84], [-0.52, 0.78], [-0.7, 0.3], [-0.76, 0.36]]), dim(coat, 0.6), 0.036)
}
const rideOn = (b, M, u, kind, o = {}) => { steed(b, M, u, o.coat, o); man(b, M, u - (o.d || 1) * 0.02, kind, { ...o, k: 0.62, high: (o.high || 0) + 0.3, z: 0.03, shield: o.shield }) }
function standard(b, M, u, h = 1.0, v = 0) { shape(b, M, [[u - 0.012, v], [u + 0.012, v], [u + 0.012, v + h * 0.94], [u - 0.012, v + h * 0.94]], GOLD2, 0.034); for (const y of [0.62, 0.74]) shape(b, M, oval(u, v + h * y, 0.05, 0.05, 6), GILT, 0.04, 0.012); shape(b, M, [[u - 0.09, v + h * 0.97], [u, v + h * 0.82], [u + 0.09, v + h * 0.97], [u, v + h * 0.9]], GILT, 0.045) }
const deck = (b, M, a, c, v) => { rail(b, M, a, c, v, 0.03, COL.wood, 0.05); const n = round((c - a) / 0.2); for (let i = 0; i < n; i++) { const x = a + ((c - a) * i) / n, w = (c - a) / n; shape(b, M, stick(x, v + 0.02, x + w, v + 0.17, 0.012), IVORY, 0.074); shape(b, M, stick(x, v + 0.17, x + w, v + 0.02, 0.012), IVORY, 0.076) } rail(b, M, a, c, v + 0.18, 0.014, IVORY, 0.078) }
// A cow or a sheep walking to +u, head low.
function beast(b, M, u, coat, k = 0.6, horns = true) { const q = (l) => l.map(([x, y]) => [u + x * k, y * k]), d = dim(coat, 0.75); for (const x of [-0.4, 0.3]) shape(b, M, q([[x - 0.05, 0], [x + 0.06, 0], [x + 0.1, 0.42], [x - 0.09, 0.42]]), d, 0.034); shape(b, M, q([[-0.52, 0.36], [0.42, 0.34], [0.5, 0.62], [0.36, 0.84], [-0.46, 0.8]]), coat, 0.042, 0.04); shape(b, M, q([[0.4, 0.6], [0.76, 0.34], [0.86, 0.48], [0.62, 0.82], [0.4, 0.84]]), coat, 0.05, 0.02); if (horns) shape(b, M, q([[0.62, 0.8], [0.7, 0.74], [0.9, 0.98]]), IVORY, 0.06) }
const back = (b, M, a, c, color) => box2(b, M, (a + c) / 2, 0.02, c - a, 0.94, color, 0.012) // a darker ground behind the scenes high up, so that they can be made out from the court
const DEEP = 0x64808c
// The scenes at their real places, by the numbers and sides on the photographs of casts and Column (sources: trajans-column.org). [turn, from, to in heights of the band, number of the real scene, what]
const TALE = [
  [0.15, -0.6, 0.6, 1, (b, m) => { for (const u of [-0.32, 0.32]) shape(b, m, [[u - 0.3, 0], [u + 0.3, 0], [u + 0.18, 0.7], [u, 1.0], [u - 0.18, 0.7]], C1.brown, 0.03, 0.03) }], // stacks of wood and hay for signals
  [0.27, -0.4, 1.25, 1, (b, m) => { tower(b, m, 0); man(b, m, 0.62, 'guard', { shield: C1.tunic, spear: 1, k: 0.82 }); man(b, m, 1.02, 'guard', { shield: 0x3e6f7c, spear: 1, k: 0.82 }) }],
  [0.45, -0.75, 1.5, 2, (b, m) => { waves(b, m, -0.75, 1.5, 0); boat(b, m, -0.1, 1.05); for (const u of [-0.3, 0.0]) shape(b, m, oval(u, 0.36, 0.13, 0.09, 6), COL.wood, 0.04, 0.03); man(b, m, 0.24, 'guard', { high: 0.2, k: 0.62, d: -1 }); boat(b, m, 1.02, 0.8); shape(b, m, oval(1.0, 0.38, 0.15, 0.11, 6), 0xd8c39a, 0.04, 0.03) }],
  [0.735, -0.98, 0.98, 3, (b, m) => { // the Danube: a bearded giant, half out of the water under his cave
    shape(b, m, [[-0.75, 0.05], [0, 0.05], [0, 1.02], [-0.15, 1.02], [-0.65, 0.7]], 0x6f8288, 0.03); shape(b, m, [[0, 0.05], [0.72, 0.05], [0.78, 0.6], [0.45, 0.98], [0, 1.02]], 0x6f8288, 0.03)
    shape(b, m, [[-0.62, 0.08], [0.3, 0.08], [0.42, 0.42], [0.2, 0.62], [-0.2, 0.62], [-0.42, 0.42]], C1.skin, 0.045, 0.06); shape(b, m, stick(-0.3, 0.5, -0.66, 0.24, 0.085), C1.skin, 0.075); shape(b, m, stick(-0.66, 0.26, -0.36, 0.16, 0.07), C1.skin, 0.082); shape(b, m, stick(0.24, 0.5, 0.62, 0.32, 0.08), C1.skin, 0.075)
    shape(b, m, [[-0.1, 0.6], [0.14, 0.6], [0.2, 0.78], [0.12, 0.95], [-0.08, 0.95], [-0.15, 0.78]], C1.skin, 0.075, 0.04); shape(b, m, [[-0.14, 0.72], [0.0, 0.66], [0.2, 0.74], [0.16, 0.5], [0.02, 0.38], [-0.12, 0.52]], 0x8d6b4c, 0.105, 0.02)
    shape(b, m, [[-0.2, 0.66], [-0.1, 0.82], [0.02, 0.92], [0.16, 0.88], [0.2, 0.96], [0.02, 1.02], [-0.18, 0.94]], 0x7a5638, 0.1, 0.02); for (const u of [-0.02, 0.09]) box2(b, m, u, 0.8, 0.045, 0.03, 0x3a2418, 0.125); for (const u of [-0.16, 0.0, 0.16]) shape(b, m, stick(u, 0.92, u + 0.03, 1.02, 0.03), C1.leaf, 0.125)
    shape(b, m, stick(0.55, 0.3, 0.68, 0.95, 0.018), 0x8f9a55, 0.09); waves(b, m, -0.95, 0.95, 0, 0.17)
  }],
  [0.97, -0.75, 1.98, 4, (b, m) => { // the army crosses on a bridge of boats
    waves(b, m, -0.75, 1.62, 0, 0.13); for (let i = 0; i < 4; i++) boat(b, m, -0.42 + i * 0.58, 0.5, 0.07); deck(b, m, -0.75, 1.62, 0.3)
    for (let i = 0; i < 6; i++) man(b, m, -0.6 + i * 0.36, 'soldier', { high: 0.31, k: 0.64, shield: i % 2 ? RED : 0x3e6f7c, spear: i % 3 === 1 }); standard(b, m, -0.42, 0.62, 0.36); standard(b, m, 1.02, 0.62, 0.36); fort(b, m, 1.66, 1.98, 0.75, { gate: 1.82 })
  }],
  [1.31, -0.75, 0.75, 6, (b, m) => { fort(b, m, -0.75, 0.75, 0.3); box2(b, m, 0, 0.3, 0.84, 0.09, IVORY, 0.055); man(b, m, 0, 'emperor', { high: 0.36, k: 0.58, arm: [0.26, 0.72] }); man(b, m, -0.36, 'guard', { high: 0.36, k: 0.55 }); man(b, m, 0.38, 'guard', { high: 0.36, k: 0.55, d: -1 }) }], // the council
  [1.64, -0.95, 1.4, 10, (b, m) => { // the emperor speaks to the army
    box2(b, m, -0.55, 0, 0.66, 0.34, C1.wall, 0.04); box2(b, m, -0.55, 0.32, 0.74, 0.05, WHITE, 0.055); man(b, m, -0.42, 'emperor', { high: 0.37, k: 0.58, arm: [0.32, 0.86] }); man(b, m, -0.74, 'guard', { high: 0.37, k: 0.54 })
    for (let i = 0; i < 4; i++) { man(b, m, 0.14 + i * 0.34, i % 2 ? 'guard' : 'soldier', { d: -1, k: 0.8, shield: i % 2 ? 0x3e6f7c : RED }); if (i % 2 === 0) standard(b, m, 0.31 + i * 0.34, 1.0) }
  }],
  [1.9, -0.95, 1.2, 11, (b, m) => { // building a fort: one wall grows, men with baskets, stones and mallets
    fort(b, m, -0.95, 0.1, 0.42); fort(b, m, 0.1, 0.62, 0.26); man(b, m, -0.62, 'soldier', { high: 0.42, k: 0.54, arm: [0.24, 0.92] }); shape(b, m, oval(-0.4, 0.9, 0.09, 0.07, 6), C1.brown, 0.09, 0.03); man(b, m, -0.05, 'soldier', { high: 0.42, k: 0.54, d: -1, arm: [0.2, 0.62] })
    man(b, m, 0.42, 'soldier', { k: 0.76, d: -1, arm: [0.26, 0.6] }); box2(b, m, 0.17, 0.42, 0.2, 0.12, WHITE, 0.09); man(b, m, 0.96, 'soldier', { k: 0.8, arm: [0.2, 0.94] })
  }],
  [2.25, -0.85, 0.85, 15, (b, m) => { tree(b, m, -0.62, 1.0); man(b, m, -0.24, 'soldier', { d: -1, arm: [0.24, 0.7], k: 0.82 }); shape(b, m, stick(-0.4, 0.5, -0.6, 0.62, 0.02), COL.wood, 0.08); tree(b, m, 0.24, 0.95); man(b, m, 0.62, 'soldier', { d: -1, arm: [0.2, 0.86], k: 0.82 }) }], // clearing the forest
  [3.36, -1.15, 1.45, 24, (b, m) => { // the first battle; the Dacians fight on foot, bareheaded or in the soft cap; over them Jupiter comes out of the clouds
    rideOn(b, m, -0.72, 'guard', { shield: 0x3e6f7c, spear: 1 }); man(b, m, -0.1, 'guard', { shield: RED, k: 0.7 }); man(b, m, 0.24, 'soldier', { shield: RED, arm: [0.24, 0.8], k: 0.7 }); man(b, m, 0.62, 'dacian', { d: -1, shield: 0xc9a35c, arm: [0.22, 0.9], cap: 1, k: 0.7 }); man(b, m, 0.96, 'dacian', { d: -1, shield: 0x7f8c5a, k: 0.7 }); man(b, m, 1.28, 'dacian', { d: -1, cap: 1, k: 0.7 })
    { const sky = m; m = (u, v, h) => sky(u, v - 0.055, h) }
    shape(b, m, [[0.08, 0.76], [0.8, 0.76], [0.86, 0.94], [0.44, 1.02], [0.02, 0.94]], 0x8fa6b4, 0.028); shape(b, m, [[0.28, 0.78], [0.6, 0.78], [0.56, 0.9], [0.32, 0.9]], C1.skin, 0.05, 0.02); shape(b, m, stick(0.32, 0.87, 0.02, 0.93, 0.03), C1.skin, 0.055); shape(b, m, stick(0.56, 0.87, 0.84, 0.9, 0.03), C1.skin, 0.055); shape(b, m, oval(0.44, 0.95, 0.06, 0.07), C1.skin, 0.06, 0.02); shape(b, m, [[0.38, 0.95], [0.5, 0.95], [0.44, 0.86]], 0x7a5638, 0.08); shape(b, m, stick(-0.06, 0.86, 0.04, 1.0, 0.025), GILT, 0.07)
  }],
  [3.63, -1.05, 1.0, 24, (b, m) => { // the Dacians carry their own dead and wounded into the wood; their king watches
    tree(b, m, -0.88, 1.0); man(b, m, -0.52, 'dacian', { k: 0.84, cap: 1, arm: [0.2, 0.5] }); man(b, m, 0.34, 'dacian', { d: -1, k: 0.84, arm: [0.2, 0.5] })
    shape(b, m, [[-0.4, 0.42], [-0.12, 0.34], [0.2, 0.42], [0.2, 0.53], [-0.12, 0.48], [-0.4, 0.54]], 0xd8c39a, 0.075, 0.03); shape(b, m, [[-0.62, 0.4], [-0.38, 0.42], [-0.38, 0.52], [-0.62, 0.46]], 0x8d7458, 0.08); shape(b, m, oval(0.27, 0.45, 0.06, 0.07), C1.skin, 0.085, 0.02); shape(b, m, oval(0.31, 0.43, 0.06, 0.07), C1.hair, 0.08); shape(b, m, stick(0.08, 0.42, 0.1, 0.2, 0.025), C1.skin, 0.09)
    tree(b, m, 0.74, 1.0); man(b, m, 0.96, 'dacian', { d: -1, k: 0.6, cap: 1, high: 0.34, cloak: 0x7a4058, z: -0.02 })
  }],
  [4.32, -0.65, 1.75, 30, (b, m) => { fort(b, m, -0.62, 0.42, 0.5, { tone: 0xc9b38e, gate: -0.1 }); for (const u of [-0.38, 0.16]) shape(b, m, [[u - 0.2, 0.58], [u + 0.2, 0.58], [u, 0.86]], 0xb5533a, 0.03); man(b, m, 0.68, 'woman', { k: 0.8 }); man(b, m, 0.98, 'child', { k: 0.76 }); man(b, m, 1.28, 'woman', { k: 0.8, body: 0xb98a8f }); shape(b, m, oval(1.36, 0.5, 0.07, 0.09), IVORY, 0.09, 0.02); man(b, m, 1.6, 'dacian', { k: 0.8 }) }], // families leave their homes; one carries a small child
  [4.95, -0.75, 1.4, 34, (b, m) => { waves(b, m, -0.7, 1.35, 0); boat(b, m, -0.12, 1.0); boat(b, m, 0.86, 0.9); man(b, m, -0.12, 'emperor', { high: 0.24, k: 0.6, arm: [0.2, 0.62] }); man(b, m, 0.86, 'soldier', { high: 0.24, k: 0.6 }); for (let i = 0; i < 4; i++) shape(b, m, stick(-0.5 + i * 0.22, 0.24, -0.62 + i * 0.22, 0.02, 0.012), COL.wood, 0.09) }], // by ship on the Danube
  [5.95, -0.85, 1.05, 40, (b, m) => { man(b, m, -0.62, 'soldier', { arm: [0.22, 0.6], k: 0.82 }); man(b, m, -0.22, 'soldier', { d: -1, kneel: 1, k: 0.86 }); tree(b, m, 0.12, 0.95); man(b, m, 0.48, 'guard', { d: -1, kneel: 1, k: 0.86 }); man(b, m, 0.84, 'soldier', { d: -1, arm: [0.26, 0.56], k: 0.82 }) }], // bandaging wounded Romans
  [10.12, -0.95, 1.75, 71, (b, m) => { // the tortoise of shields before a Dacian fort
    back(b, m, -0.95, 1.75, DEEP); for (let i = 0; i < 4; i++) shape(b, m, [[-0.72 + i * 0.3, 0], [-0.56 + i * 0.3, 0], [-0.56 + i * 0.3, 0.46], [-0.7 + i * 0.3, 0.46]], C1.skin, 0.045)
    for (let q = 0; q < 3; q++) for (let i = 0; i < 4; i++) { const u = -0.68 + i * 0.31 + q * 0.09, v = 0.38 + q * 0.17 - i * 0.03; shape(b, m, [[u - 0.15, v], [u + 0.14, v - 0.015], [u + 0.18, v + 0.155], [u - 0.11, v + 0.17]], (i + q) % 2 ? 0xa8323a : GILT, 0.1 - q * 0.012, 0.025) }
    fort(b, m, 0.76, 1.72, 0.56, { tone: 0xe0c9a0 }); for (const u of [0.96, 1.42]) man(b, m, u, 'dacian', { high: 0.55, k: 0.46, d: -1, arm: [0.3, 1.0], cap: u < 1 ? 1 : 0 })
  }],
  [10.96, -1.15, 1.35, 75, (b, m) => { // the Dacians ask for peace; their shields lie on the ground
    back(b, m, -1.15, 1.35, DEEP); box2(b, m, -0.74, 0, 0.5, 0.26, C1.wall, 0.04); man(b, m, -0.72, 'emperor', { high: 0.26, k: 0.66, arm: [0.24, 0.66] }); for (const u of [-0.12, 0.34]) man(b, m, u, 'dacian', { d: -1, kneel: 1, arm: [0.3, 0.74], cap: 1, k: 0.98, body: 0xe6cf9c }); shape(b, m, oval(0.66, 0.12, 0.2, 0.11), GILT, 0.06, 0.03); man(b, m, 1.02, 'dacian', { d: -1, cap: 1, k: 0.92, body: 0xe6cf9c })
  }],
  [11.5, -1.15, 1.15, 78, (b, m) => { // Victory writes on a shield, between two heaps of arms: the first war ends, half-way up
    back(b, m, -1.15, 1.15, 0x55707e); for (const u of [-0.86, 0.88]) { shape(b, m, stick(u, 0, u, 0.95, 0.035), COL.wood, 0.03); shape(b, m, [[u - 0.17, 0.34], [u + 0.17, 0.34], [u + 0.2, 0.7], [u - 0.2, 0.7]], C1.steel, 0.045, 0.04); shape(b, m, [[u - 0.11, 0.74], [u + 0.11, 0.74], [u, 0.99]], GILT, 0.05, 0.02); shape(b, m, oval(u, 0.15, 0.25, 0.14), 0xa8323a, 0.045, 0.03) }
    shape(b, m, [[-0.24, 0], [0.18, 0], [0.12, 0.5], [-0.12, 0.5]], WHITE, 0.05, 0.05); shape(b, m, [[-0.13, 0.46], [0.13, 0.46], [0.14, 0.78], [-0.13, 0.78]], WHITE, 0.06, 0.04); shape(b, m, oval(0.05, 0.87, 0.095, 0.11), C1.skin, 0.065, 0.03); shape(b, m, oval(0.0, 0.935, 0.12, 0.065), 0xc98a3c, 0.08); shape(b, m, [[-0.1, 0.78], [-0.12, 0.44], [-0.44, 0.04], [-0.56, 0.42], [-0.44, 0.96], [-0.26, 1.0]], GILT, 0.035, 0.04); shape(b, m, stick(0.1, 0.72, 0.32, 0.64, 0.04), C1.skin, 0.095); shape(b, m, oval(0.45, 0.62, 0.17, 0.27, 8), GILT, 0.07, 0.04); box2(b, m, 0.45, 0.0, 0.13, 0.36, IVORY, 0.045)
  }],
  [14.5, -1.4, 1.75, 98, (b, m) => { // beside the great stone and timber bridge over the Danube the emperor offers to the gods
    back(b, m, -1.4, 1.75, DEEP); waves(b, m, -0.45, 1.75, 0, 0.13); for (let i = 0; i < 4; i++) { const u = -0.3 + i * 0.64; box2(b, m, u, 0.04, 0.17, 0.42, WHITE, 0.055); if (i < 3) for (let k = 0; k < 4; k++) { const p = (a) => [u + 0.32 - cos(a) * 0.3, 0.44 + sin(a) * 0.2], q = p((k * pi) / 4), e = p(((k + 1) * pi) / 4); shape(b, m, stick(q[0], q[1], e[0], e[1], 0.032), 0xd98f4c, 0.055) } } rail(b, m, -0.45, 1.75, 0.7, 0.035, 0xd98f4c, 0.06); for (let i = 0; i < 8; i++) shape(b, m, stick(-0.38 + i * 0.29, 0.72, -0.38 + i * 0.29, 0.88, 0.016), IVORY, 0.065); rail(b, m, -0.45, 1.75, 0.9, 0.022, IVORY, 0.068)
    man(b, m, -1.1, 'emperor', { k: 0.86, arm: [0.24, 0.62] }); box2(b, m, -0.7, 0, 0.22, 0.36, WHITE, 0.055); shape(b, m, [[-0.79, 0.36], [-0.61, 0.36], [-0.7, 0.6]], COL.flame, 0.06)
  }],
  [21.45, -1.45, 1.55, 145, (b, m) => { // the end of King Decebalus: under a tree, riders closing in, he takes his own life rather than be led to Rome in chains
    back(b, m, -1.45, 1.55, DEEP); rideOn(b, m, -0.86, 'guard', { shield: 0xa8323a, coat: IVORY, arm: [0.3, 0.7] }); man(b, m, 0.12, 'dacian', { d: -1, kneel: 1, k: 1.04, cap: 1, cloak: 0x8a2f4c, body: 0xf0d79a, arm: [0.07, 0.88] }); shape(b, m, [[-0.03, 0.66], [0.03, 0.64], [0.1, 0.75], [0.05, 0.78]], WHITE, 0.1); box2(b, m, 0.56, 0, 0.1, 0.6, COL.wood, 0.036); for (const [x, y, q] of [[0.4, 0.74, 0.19], [0.74, 0.72, 0.18], [0.56, 0.88, 0.17]]) shape(b, m, oval(x, y, q, q * 0.8, 6), C1.leaf, 0.04, 0.03); man(b, m, 1.14, 'guard', { shield: 0xa8323a, d: -1, k: 0.9, spear: 1 })
  }],
  [21.86, -0.7, 1.15, 146, (b, m) => { back(b, m, -0.7, 1.15, DEEP); man(b, m, -0.42, 'soldier', { shield: 0xa8323a, k: 0.88 }); man(b, m, 0.02, 'dacian', { arm: [0.06, 0.5], k: 0.9, cap: 1, body: 0xe6cf9c }); man(b, m, 0.42, 'dacian', { arm: [0.06, 0.5], k: 0.9, body: 0xd0b487 }); man(b, m, 0.86, 'guard', { shield: 0x3e6f7c, spear: 1, k: 0.88 }) }], // prisoners walk upright between guards
  [22.68, -0.8, 1.35, 154, (b, m) => { man(b, m, -0.5, 'dacian', { k: 0.9, body: 0xd0b487 }); man(b, m, -0.08, 'woman', { k: 0.9 }); man(b, m, 0.28, 'child', { k: 0.86 }); man(b, m, 0.66, 'dacian', { k: 0.9, cap: 1 }); man(b, m, 1.08, 'woman', { k: 0.9 }) }], // the last scene: people leave their land
  [22.95, -0.7, 3.6, 155, (b, m) => { [[-0.3, 0x9a6a48], [0.5, IVORY], [1.3, 0xb98a5c], [2.1, IVORY], [2.8, 0x9a6a48], [3.35, IVORY]].forEach(([u, c], i) => beast(b, m, u, c, i % 2 ? 0.62 : 0.8, i % 2 === 0)) }], // and their herds go before them
]
// Where each named scene begins and ends, in turns; then forty small windows, ten on each side, in the gaps between them.
const RANGES = TALE.map(([t, a, c]) => { const k = tall(t) / (tau * 1.12); return [t + a * k - 0.012, t + c * k + 0.012] })
const WINDOWS = (() => { const list = []; for (let j = 0; j < 10; j++) for (let k = 0; k < 4; k++) { const want = 1.0 + j * 2.2 + k / 4; let best = null; for (let i = -150; i <= 150; i++) { const t = want + i * 0.01, side = abs(((t - k / 4 + 100.5) % 1) - 0.5); if (t < 1.02 || t > 22.4 || side > 0.085 || RANGES.some(([a, c]) => t > a - 0.02 && t < c + 0.02) || list.some((q) => abs(q - t) < 0.05)) continue; const cost = abs(i) * 0.01 + side * 6; if (!best || cost < best[1]) best = [t, cost] } if (best) list.push(best[0]) } return list })()
function relief(b) {
  if (!b.level) return
  for (const [t, , , , draw] of TALE) { const m = spot(t); draw(b, t < 9 ? m : (u, v, h) => m(u, 0.085 + v * 0.87, h)) } // high up a little off the ridge, which hides what stands on it from people below
  const busy = [...RANGES, ...WINDOWS.map((t) => [t - 0.021, t + 0.021])].sort((a, c) => a[0] - c[0]), free = (a, c) => !busy.some(([p, q]) => a < q && c > p)
  // a second row of bare stone low down, and rough ground under all
  for (let t = 1.15; t < 7.4; t += 0.062) { if (!free(t - 0.012, t + 0.012) && WINDOWS.some((w) => abs(w - t) < 0.03)) continue; const c = b.jit(0xcfcabb, 0.05); small(b, (u, v, h) => spot(t)(u, v, h * 0.55), 0, c, 0, { high: 0.24, k: 0.62, leg: dim(c, 0.9), head: dim(c, 0.95) }) }
  for (let t = 1.32; t < 22.5; t += 0.11) { const m = spot(t), h = 0.07 + b.rand() * 0.09; shape(b, m, [[-0.36, 0], [0.38, 0], [0.14, h], [-0.16, h * 0.8]], [0x8f9a72, 0xa08f72, 0x7f8f78][floor(b.rand() * 3)], 0.03) }
  // between the scenes the army marches, rides, builds, clears woods and camps, in plain shapes with changes
  const kinds = { march: 1.36, build: 1.3, ride: 0.8, wood: 1.0, camp: 1.25, pair: 0.68, tree: 0.4, one: 0.34 }, turn = ['march', 'wood', 'build', 'ride', 'march', 'camp', 'pair', 'wood', 'ride', 'build', 'march', 'camp', 'ride'], coat = () => [IVORY, C1.steel, C1.tunic, WHITE, 0xd8b06a][floor(b.rand() * 5)], arm = () => [RED, 0x3e6f7c, 0xc9763a][floor(b.rand() * 3)]
  let n = 0
  for (let t = 1.0; t < 22.55;) {
    const k = tall(t) / (tau * 1.12), hit = busy.find(([a, c]) => c > t + 0.001), end = hit ? hit[0] : 22.55, room = (end - t) / k
    if (room < 0.36) { t = hit ? max(t + 0.004, hit[1]) : 23; continue }
    const kind = room > 1.4 ? turn[(n++ + floor(t) * 2) % 13] : ((l) => l[(n++ * 5 + floor(t) * 3) % l.length])(['build', 'camp', 'ride', 'pair', 'pair', 'tree', 'one'].filter((q) => kinds[q] <= room).slice(0, 4)), pick = kinds[kind] <= room ? kind : 'one', w = kinds[pick], m = spot(t), bold = { k: 0.88 }
    if (pick === 'march') { for (let q = 0; q < 3; q++) small(b, m, 0.2 + q * 0.44, coat(), arm(), bold); standard(b, m, 0.42, 1.0) }
    else if (pick === 'build') { fort(b, m, 0.04, 0.8, 0.34 + b.rand() * 0.14, { tone: b.jit(C1.wall, 0.06) }); small(b, m, 0.4, coat(), 0, { high: 0.46, k: 0.5 }); small(b, m, 1.06, coat(), 0, bold); box2(b, m, 1.2, 0.56, 0.17, 0.15, WHITE, 0.08) }
    else if (pick === 'ride') { steed(b, m, 0.38, [IVORY, 0xd9b88c, 0x9a6a48][n % 3], { k: 0.6 }); small(b, m, 0.36, coat(), arm(), { high: 0.38, k: 0.58 }) }
    else if (pick === 'wood') { for (const u of [0.2, 0.78]) { box2(b, m, u, 0, 0.08, 0.5, COL.wood, 0.032); shape(b, m, oval(u, 0.7, 0.2, 0.26, 6), u > 0.5 ? C1.leaf : dim(C1.leaf, 0.82), 0.04, 0.03) } small(b, m, 0.5, coat(), 0, bold) }
    else if (pick === 'camp') { for (const u of [0.32, 0.9]) shape(b, m, [[u - 0.28, 0], [u + 0.28, 0], [u + 0.2, 0.45], [u, 0.78], [u - 0.2, 0.45]], u > 0.5 ? 0xd98f5c : IVORY, 0.034, 0.03) }
    else if (pick === 'pair') { small(b, m, 0.18, coat(), arm(), bold); small(b, m, 0.52, coat(), arm(), bold) }
    else if (pick === 'tree') tree(b, m, 0.2, 0.92)
    else small(b, m, 0.17, coat(), arm(), bold)
    t += w * k
  }
}
// Wreckage of war carved on the pedestal: shields, helmets, mail shirts, curved swords and trumpets, thrown on each other. m: map; from the top row down, each row lying over the one above.
function pile(b, m, u0, u1, v0, v1) {
  const tones = [WHITE, IVORY, GILT, S.shade, 0xc98f7c, WHITE, 0x9fb0a4], rows = max(1, round((v1 - v0) / 0.36)), dv = (v1 - v0) / rows
  for (let j = rows - 1; j >= 0; j--) { const n = max(1, round((u1 - u0) / 0.38)), du = (u1 - u0) / n
    for (let i = 0; i < n; i++) {
      const s = 0.25 + b.rand() * 0.14, u = max(u0 + s * 0.62, min(u1 - s * 0.62, u0 + (i + 0.5 + (j % 2 ? 0.25 : -0.2) + (b.rand() - 0.5) * 0.4) * du)), v = max(v0 + s * 0.72, min(v1 - s * 0.72, v0 + (j + 0.5 + (b.rand() - 0.5) * 0.35) * dv)), a = (b.rand() - 0.5) * 1.7, z = 0.03 + (rows - 1 - j) * 0.011 + (i % 2) * 0.012, c = tones[floor(b.rand() * 7)], k = (i * 3 + j * 2 + floor(b.rand() * 2)) % 6
      const q = (l) => l.map(([x, y]) => [u + (x * cos(a) - y * sin(a)) * s, v + (x * sin(a) + y * cos(a)) * s])
      if (k === 0 || k === 3) { shape(b, m, q(oval(0, 0, 0.62, 0.95, 8)), c, z, 0.05); shape(b, m, q(oval(0, 0, 0.18, 0.18, 4)), k ? RED : GILT, z + 0.045, 0.02) }
      else if (k === 5) { shape(b, m, q([[-0.55, -0.8], [0.55, -0.8], [0.5, 0], [0.55, 0.8], [-0.55, 0.8], [-0.5, 0]]), [RED, 0x3e6f7c][i % 2], z, 0.05); shape(b, m, q([[-0.16, 0], [0, -0.35], [0.16, 0], [0, 0.35]]), GILT, z + 0.045, 0.02) }
      else if (k === 1) { shape(b, m, q([[-0.55, -0.45], [0.55, -0.45], [0.52, 0.15], [0, 0.95], [-0.52, 0.15]]), c, z, 0.08); shape(b, m, q(stick(-0.62, -0.42, 0.62, -0.42, 0.11)), GILT, z + 0.05) }
      else if (k === 2) shape(b, m, q([[-0.42, -0.85], [0.42, -0.85], [0.36, 0.25], [0.85, 0.35], [0.62, 0.75], [-0.62, 0.75], [-0.85, 0.35], [-0.36, 0.25]]), c, z, 0.06)
      else { shape(b, m, q(stick(-0.15, -1.1, 0, 0.0, 0.08)), COL.wood, z + 0.03); shape(b, m, q([[-0.08, -0.05], [0.2, 0.1], [0.5, 0.5], [0.52, 1.0], [0.25, 0.6]]), WHITE, z + 0.035) }
    } }
}
function eagle(b) { // standing on a corner, looking out over it, head turned aside; wings half open in steps of feathers; 0.85 high
  const dk = dim(IVORY, 0.7), st = dim(IVORY, 0.9); for (const s of SIDES) b.limb([s * 0.06, 0, 0.07], [s * 0.055, 0.2, 0.02], 0.025, 0.055, dk, 4)
  b.limb([0, 0.14, -0.03], [0, 0.42, 0.04], 0.065, 0.115, st, 6); b.limb([0, 0.42, 0.04], [0, 0.66, 0.05], 0.115, 0.055, IVORY, 6)
  b.at(0, 0.72, 0.06, () => { b.blob(0, 0, 0.02, 0.06, 0.06, 0.09, IVORY, 6); b.limb([0, 0.015, 0.09], [0, 0.01, 0.17], 0.04, 0.032, GILT, 4, false); b.limb([0, 0.015, 0.155], [0, -0.085, 0.185], 0.034, 0.002, GILT, 4, false) }, 0.95)
  b.both(() => { b.tri([-0.09, 0.22, -0.08], [0.09, 0.22, -0.08], [0, 0, -0.2], dk)
    for (const s of SIDES) { [[0.09, 0.6, 0.05], [0.16, 0.68, 0.1], [0.23, 0.68, 0.18], [0.3, 0.62, 0.28]].forEach(([x, y1, y0], i) => { const z = -0.02 - i * 0.02, c = i % 2 ? dk : st; b.quad([s * x, y1, z], [s * (x + 0.075), y1, z - 0.01], [s * (x + 0.075), y0 + 0.06, z - 0.03], [s * x, y0 + 0.06, z - 0.03], c); b.tri([s * x, y0 + 0.06, z - 0.03], [s * (x + 0.075), y0 + 0.06, z - 0.03], [s * (x + 0.04), y0 - 0.02, z - 0.04], c) }); b.quad([s * 0.05, 0.56, 0.02], [s * 0.2, 0.75, 0.0], [s * 0.38, 0.66, -0.04], [s * 0.2, 0.46, 0.0], IVORY) } })
}
function theColumn(b) {
  const q = D.column, L2 = b.level, n = [10, 20, 24][L2], box3 = (w, y0, y1, c, f = 'fblr') => b.box(0, y0, CZ, 2 * w, y1 - y0, 2 * w, c, f)
  // ---- the pedestal: a plain foot, four faces of captured arms, cornice, garlands with an eagle at each corner
  const y1 = F + 0.5, y2 = 3.82, w = q.die, door = 0.52, top = F + 1.74
  if (L2) { b.box(0, F, CZ, 2 * q.base, 0.5, 2 * q.base, WHITE, 'blr'); for (const s of SIDES) { pane(b, faceTo(0, CZ + q.base), s > 0 ? door : -q.base, s > 0 ? q.base : -door, F, y1, 0, WHITE) } b.frame([[q.base - w, y1], [q.base - w - 0.06, y1 + 0.05], [0, y1 + 0.18]], -w, w, CZ - w, CZ + w, [WHITE, S.shade], 9, 'blr'); for (const s of SIDES) { const m = faceTo(0, CZ + w); K.run(b, m, s > 0 ? door : -w - 0.2, s > 0 ? w + 0.2 : -door, [[q.base - w, y1], [q.base - w - 0.06, y1 + 0.05], [0.02, y1 + 0.18]], [WHITE, S.shade]) } }
  else box3(q.base, F, y1 + 0.1, WHITE, 'fblrt')
  for (let k = 0; k < 4; k++) {
    const yaw = (k * pi) / 2, m = faceTo(sin(yaw) * w, CZ + cos(yaw) * w, yaw), g = 0x8c6a68
    skin(b, m, -w, w, y1, y2, k || !L2 ? g : 0xd9c9b0, { holes: k || !L2 ? [] : [[-door, door, 0, top]], du: 9, dv: 9 })
    if (k) { if (L2) pile(b, m, -w + 0.05, w - 0.05, y1 + 0.18, y2 - 0.05); else for (const [u, v] of [[-1, 2], [0, 2.9], [1, 2.1], [-0.9, 3.2], [0.9, 3.2]]) pane(b, m, u - 0.35, u + 0.35, v - 0.3, v + 0.3, 0.04, u ? WHITE : GILT) }
    else if (L2) {
      pane(b, m, -1.0, 1.0, 2.84, 3.66, 0.04, 0xb5533a); pane(b, m, -0.95, 0.95, 2.88, 3.62, 0.065, WHITE) // the inscription; its words are in the plan
      for (const s of SIDES) for (const k of SIDES) shape(b, m, [[s * 1.42 + k * 0.05, 3.18], [s * 1.42 + k * 0.1, 2.86], [s * 1.42 + k * 0.27, 2.62], [s * 1.42 + k * 0.3, 3.3], [s * 1.42 + k * 0.18, 3.42]], GILT, 0.045, 0.02)
      for (const s of SIDES) { shape(b, m, [[s * 1.0, 3.14], [s * 1.13, 3.0], [s * 1.13, 3.5], [s * 1.0, 3.36]], WHITE, 0.065); on(b, m, s * 1.42, y1 + 1.24, 0.06, () => { figure(b, 'lady', { stone: IVORY, robe: WHITE, cloak: 0xb5533a, fine: 0, spear: false })}, 0); }
      for (const s of SIDES) { pile(b, m, s > 0 ? door + 0.22 : -w + 0.05, s > 0 ? w - 0.05 : -door - 0.22, y1 + 0.18, 2.58); bar(b, m, s * (door + 0.09), F, s * (door + 0.09), top, 0.18, 0.1, WHITE) } bar(b, m, -door - 0.2, top + 0.1, door + 0.2, top + 0.1, 0.2, 0.13, WHITE)
    } else pane(b, m, -door, door, F, top, 0.25, 0x3a241c), pane(b, m, -0.95, 0.95, 2.88, 3.62, 0.05, WHITE)
  }
  if (L2) { // behind the door: a small room, the first steps turning away to the right, a lamp in its niche
    const z0 = CZ + w, z1 = CZ + 0.2, c = 0x6b5a4c, m = faceTo(0, z1)
    slab(b, -door, door, z1, z0 + 0.3, F + 0.02, S.shade); pane(b, m, -door, door, F, top, 0, dim(c, 0.55)); for (const s of SIDES) b.quad(...(s < 0 ? [[-door, F, z0], [-door, F, z1], [-door, top, z1], [-door, top, z0]].reverse() : [[door, F, z0], [door, F, z1], [door, top, z1], [door, top, z0]]), c, 1, 0.6, 0.6, 1); b.quad([-door, top, z1], [door, top, z1], [door, top, z0], [-door, top, z0], dim(c, 0.6))
    for (let i = 0; i < 4; i++) b.box(0.1 + i * 0.12, F + 0.02, z1 + 0.32, door * 2 - 0.2 - i * 0.24, 0.17 * (i + 1), 0.62 - i * 0.14, dim(S.shade, 0.8 - i * 0.1), 'flt')
    b.at(-0.3, F + 1.3, z1 + 0.06, () => { b.box(0, 0, 0, 0.2, 0.05, 0.12, S.bronze, 'flrt'); b.lit(1.6, () => b.at(0, 0.05, 0.02, () => b.lathe([[0.04, 0], [0.05, 0.06], [0, 0.18]], 4, [COL.ember, COL.flame]))) }); lamp(b, -0.25, F + 1.5, z1 + 0.35, 2.2, 0.35)
    b.both(() => { const P2 = (t) => [-door + 2 * door * t, F + 0.95 - 0.22 * 4 * t * (1 - t), z0 + 0.12]; for (let i = 0; i < 6; i++) { const p = P2(i / 6), r = P2((i + 1) / 6); b.quad(p, r, [r[0], r[1] + 0.05, r[2]], [p[0], p[1] + 0.05, p[2]], 0xb5533a) } }) // a red rope: not today
  }
  b.frame(L2 ? [[0, y2 - 0.02, 0.7], [0.1, y2 + 0.05], [0.12, y2 + 0.12], [0.3, y2 + 0.2, 0.75], [0.32, y2 + 0.3], [-0.05, y2 + 0.32]] : [[0, y2], [0.3, y2 + 0.2], [-0.05, y2 + 0.32]], -w, w, CZ - w, CZ + w, [WHITE, GILT, S.shade, WHITE, WHITE], 9)
  for (const [x, z] of courtLamps) lamp(b, x * 1.2, F + 1.6, CZ + (z - CZ) * 1.25, 2, 0) // the braziers of the court, for this piece
  const y3 = y2 + 0.3, y4 = D.column.pedestal, a = 1.5
  b.frame([[w - a - 0.02, y3], [0.06, y3 + 0.1], [0, y4 - 0.05], [0, y4]], -a, a, CZ - a, CZ + a, WHITE, 9); slab(b, -a, a, CZ - a, CZ + a, y4, WHITE)
  if (L2) for (let k = 0; k < 4; k++) {
    const yaw = (k * pi) / 2; b.at(sin(yaw) * (a + 0.08), y4 - 0.02, CZ + cos(yaw) * (a + 0.08), () => { garland(b, 2.9, 0.27, 0.15, [0x7f9a48, 0x55702f, 0x98ad58], 10); b.both(() => { for (const s of SIDES) { b.tri([s * 1.36, 0.05, 0.13], [s * 1.5, -0.3, 0.17], [s * 1.38, -0.34, 0.17], 0xb5533a) } }) }, yaw)
    b.at(sin(yaw + pi / 4) * 2.22, y3 + 0.0, CZ + cos(yaw + pi / 4) * 2.22, () => eagle(b), yaw + pi / 4)
  }
  // ---- the great wreath of laurel at the foot of the shaft
  const y5 = y4 + 0.62, wreath = [[1.2, y4, 0.7], [1.42, y4 + 0.12], [1.5, y4 + 0.29], [1.44, y4 + 0.46], [1.26, y5 - 0.03, 0.9]]
  b.at(0, 0, CZ, () => { if (near(b)) for (let i = 0; i < 24; i++) { const s = tau / 24; for (let j = 0; j < 4; j++) { const g = i % 6 === 0 ? GILT : (i + j) % 2 ? 0x8fa452 : 0x5a7434, [r, y, k = 1] = wreath[j], [R2, Y, k2 = 1] = wreath[j + 1], p = (rr, yy, u) => [sin((i + u + (yy - y4) * 3.2) * s) * rr, yy, cos((i + u + (yy - y4) * 3.2) * s) * rr]; b.quad(p(r, y, 0), p(r, y, 1), p(R2, Y, 1), p(R2, Y, 0), g, k, k * 0.8, k2 * 0.8, k2) } } else b.lathe(wreath, n, 0x718a42); b.lathe([[1.26, y5 - 0.03], [1.24, y5 + 0.06], [1.2, y5 + 0.08], [D.column.r + 0.0, Y0]], n, [GILT, WHITE, WHITE]) })
  // ---- the shaft, its winding band
  const rows = L2 === 2 ? 14 : L2 ? 8 : 6
  b.at(0, 0, CZ, () => b.lathe(range(rows + 1).map((i) => { const y = Y0 + ((Y1 + 0.3 - Y0) * i) / rows; return [radius(y), y] }), n, L2 ? C1.ground : mix(IVORY, 0x758a94, 0.5))) // from far off: calm marble with a pale winding band, no carving; the tint is half-way to what the carving averages to
  const seg = near(b) ? 20 : L2 ? 12 : 8, BAND = mix(IVORY, 0x758a94, 0.12)
  for (let i = 0; i < round(TURNS * seg); i++) { const t = i / seg, u = (i + 1) / seg, e = near(b) ? 0.018 : L2 ? 0.03 : 0.1, o = near(b) ? 0.06 : 0.075, p = (x, d, h) => shaftAt(x, edge(x) + d, h); b.quad(p(t, -e, o), p(u, -e, o), p(u, e, o), p(t, e, o), L2 ? WHITE : BAND); if (L2) b.quad(p(t, -e - 0.03, -0.01), p(u, -e - 0.03, -0.01), p(u, -e, o), p(t, -e, o), 0x8f8078) }
  if (near(b)) { for (let i = 0; i < 20; i++) b.at(0, 0, CZ, () => b.lathe([[radius(Y0) + 0.03, Y0 - 0.02, 0.8], [radius(Y0) + 0.05, Y0 + 0.03]], 1, WHITE, (i * tau) / 20, ((i + 1) * tau) / 20)); for (const t of WINDOWS) { const H = tall(t), y = low(t) + H * 0.52, w = 0.05 / 6.8, p = (d, v, h) => shaftAt(t + d * w, y + v * H, h); b.quad(p(-1.5, -0.32, 0.026), p(1.5, -0.32, 0.026), p(1.5, 0.32, 0.026), p(-1.5, 0.32, 0.026), IVORY); b.quad(p(-0.85, -0.27, 0.05), p(0.85, -0.27, 0.05), p(0.85, 0.27, 0.05), p(-0.85, 0.27, 0.05), 0x2c2320) } }
  relief(b)
  // ---- flutes, egg moulding, the square deck with its railing
  const yf = Y1 + 0.28, r = D.column.top, dk = q.deck
  b.at(0, 0, CZ, () => {
    for (let i = 0; i < n; i++) b.lathe(L2 ? [[r + 0.02, Y1 - 0.02], [r + 0.02, yf + 0.18], [r + 0.1, yf + 0.24], [r + 0.08, yf + 0.32], [r + 0.34, yf + 0.86]] : [[r + 0.02, Y1], [r + 0.34, yf + 0.86]], 1, i % 2 ? WHITE : [dim(WHITE, 0.8), dim(WHITE, 0.8), GILT, WHITE, YELLOW], (i * tau) / n, ((i + 1) * tau) / n)
    b.box(0, yf + 0.84, 0, 2.74, dk - yf - 0.84, 2.74, WHITE, 'fblrtd')
    if (L2) { b.frame([[-0.06, dk + 0.78], [0.0, dk + 0.78], [0.0, dk + 0.86], [-0.06, dk + 0.86]], -1.3, 1.3, -1.3, 1.3, GILT, 9); b.both(() => { for (let k = 0; k < 4; k++) { const m = faceTo(sin((k * pi) / 2) * 1.29, cos((k * pi) / 2) * 1.29, (k * pi) / 2); for (let i = 0; i < 6; i++) { const u = -1.28 + (i * 2.56) / 6, v = u + 2.56 / 6; b.quad(m(u, dk, 0), m(u + 0.05, dk, 0), m(v, dk + 0.8, 0), m(v - 0.05, dk + 0.8, 0), GOLD2); b.quad(m(v - 0.05, dk, 0), m(v, dk, 0), m(u + 0.05, dk + 0.8, 0), m(u, dk + 0.8, 0), GOLD2) } } }) }
    else b.box(0, dk, 0, 2.6, 0.7, 2.6, mix(GOLD2, WHITE, 0.45), 'fblr') // the open railing, from far off
    // the emperor in gilded bronze, lance in one hand, a globe in the other, as on the coins; he looks to the square
    b.lathe([[0.82, dk], [0.78, dk + 0.62], [0.55, dk + 0.7], [0.5, dk + 0.82], [0, dk + 0.84]], L2 ? 12 : 6, [WHITE, WHITE, GILT, GILT])
    const gold = [1.24, 0.88, 0.34], deep = dim(gold, 0.84), tall = q.all - dk - 0.82, wide = L2 ? tall : tall * 1.6 // paler gold than the rest, with a glow of its own at dusk: people steer by him
    b.at(0, dk + 0.82, 0, () => b.lit(0.55, () => { figure(b, 'general', { stone: gold, robe: gold, cloak: deep, metal: gold, leather: deep, fine: L2 ? 2 : 0 }); if (L2) b.blob(0.23, 0.65, 0.17, 0.06, 0.06, 0.06, gold, 6); else b.box(-0.17, 0, 0.06, 0.025, 1.2, 0.025, gold, 'fblr') }), 0, [wide, tall, L2 ? tall : tall * 1.2])
  })
}

// ------------------------------------------------------------------------------------------------------------ the court of the Column, the libraries from outside, the northern porch
const COURT = orderOf(CT.order, CT.r), GATE = orderOf(Q.order, Q.r)
function court(b) {
  const L2 = b.level, top = F + CT.order, roof = top + CT.beam, m0 = (CT.back + D.rear) / 2, len = (D.rear - CT.back) / 2
  // ---- paving: white in the court, purple-veined bands in the walks
  if (L2) {
    const white = [dim(WHITE, 0.84), dim(WHITE, 0.79), dim(IVORY, 0.82)], keep = (x, z) => abs(x) > D.column.base || abs(z - CZ) > D.column.base
    if (near(b)) slab(b, -CT.x, CT.x, CT.north, D.rear, F - 0.04, 0xb5a182)
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const w = (2 * CT.x) / 8, d = (D.rear - CT.north) / 8, x = -CT.x + i * w, z = CT.north + j * d, g = 0.02; if (keep(x + w / 2, z + d / 2)) slab(b, x + g, x + w - g, z + g, z + d - g, F, b.jit(white[(i * 3 + j) % 3], 0.03)) }
    const strip = (x0, x1, z0, z1, nx, nz) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) slab(b, x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, z0 + ((z1 - z0) * j) / nz, z0 + ((z1 - z0) * (j + 1)) / nz, F, (i + j) % 2 ? b.jit(VEINED, 0.03) : K.marbled(b, 'bardiglio', 0.3)) }
    for (const s of SIDES) strip(s > 0 ? CT.x : -CT.wall, s > 0 ? CT.wall : -CT.x, CT.back, D.rear, 2, 7); strip(-CT.x, CT.x, CT.back, CT.north, 7, 2)
  } else slab(b, -CT.wall, CT.wall, CT.back, D.rear, F, dim(WHITE, 0.84))
  // ---- the colonnade on three sides, purple-veined shafts; half columns against the basilica
  for (const [x, z] of courtCols) b.at(x, F, z, () => { if (!L2) { b.box(0, 0, 0, 0.5, CT.order, 0.5, VEINED, 'fblr'); return } col(b, { ...COURT, shaft: veined(b), slim: true }) })
  for (const x of [-4.9, -1.75, 1.75, 4.9]) b.at(x, F, D.rear, () => (L2 ? col(b, { ...COURT, shaft: YELLOW, half: true, slim: true }) : 0), pi)
  if (L2) K.beam(b, faceTo(0, D.rear - 0.3, pi), -CT.x + 0.3, CT.x - 0.3, top, CT.beam, { plain: true, out: 0.35, ends: 'lr' })
  const inn = [[faceTo(0, CT.north + 0.27), CT.x - 0.27], [faceTo(CT.x - 0.27, (CT.north + D.rear) / 2 + 0.13, -pi / 2), (D.rear - CT.north) / 2 - 0.13], [faceTo(-CT.x + 0.27, (CT.north + D.rear) / 2 + 0.13, pi / 2), (D.rear - CT.north) / 2 - 0.13]]
  for (const [m, l] of inn) K.beam(b, m, -l, l, top, CT.beam, { plain: true, out: 0.45, step: 6, frieze: YELLOW })
  if (L2) {
    pane(b, under(0, top, CT.north), -CT.x - 0.27, CT.x + 0.27, -0.27, 0.27, 0, S.shade); pane(b, faceTo(0, CT.north - 0.27, pi), -CT.x - 0.27, CT.x + 0.27, top, roof - 0.1, 0, IVORY)
    for (const s of SIDES) { pane(b, under(s * CT.x, top, m0), -0.27, 0.27, -len, len, 0, S.shade); pane(b, faceTo(s * (CT.x + 0.27), m0, (s * pi) / 2), -len, len, top, roof - 0.1, 0, IVORY); K.coffers(b, under((s * (CT.x + 0.27 + CT.wall)) / 2, roof - 0.15, m0), -1.72, 1.72, -len, len, { nu: 2, nv: 9, deep: 0.2, back: BLUE }) }
    K.coffers(b, under(0, roof - 0.15, (CT.back + CT.north - 0.27) / 2), -CT.x - 0.2, CT.x + 0.2, -1.77, 1.77, { nu: 8, nv: 2, deep: 0.2, back: BLUE })
  }
  // its flat roof, from which one could look at the story from nearer
  const deck = dim(S.travertine, 0.88), y = roof + 0.16; for (const s of SIDES) slab(b, s > 0 ? CT.x - 0.4 : -CT.wall, s > 0 ? CT.wall : -CT.x + 0.4, CT.back, D.rear, y, deck); slab(b, -CT.x + 0.4, CT.x - 0.4, CT.back, CT.north + 0.4, y, deck)
  if (L2) for (const [m, l] of inn) { pane(b, m, -l - 0.4, l + 0.4, roof, y, -0.02, WHITE); b.both(() => { const n = round(l / 0.55); for (let i = 0; i <= n; i++) { const u = -l + (2 * l * i) / n; pane(b, m, u - 0.03, u + 0.03, y, y + 0.78, -0.1, S.bronze); if (i < n) { const v = u + (2 * l) / n; b.quad(m(u, y + 0.08, -0.1), m(u + 0.05, y + 0.08, -0.1), m(v, y + 0.74, -0.1), m(v - 0.05, y + 0.74, -0.1), S.bronze) } } pane(b, m, -l, l, y + 0.74, y + 0.82, -0.1, GILT) }) }
  // ---- the walls round it; the libraries' great openings
  const open = [[-L.open, L.open, 0, F + L.high]], win = [-3.3, 0, 3.3].map((u) => [u - 0.85, u + 0.85, 7.6, 9.8])
  for (const s of SIDES) {
    const m = faceTo(s * CT.wall, CZ, (-s * pi) / 2), a = CT.back - CZ, c = D.rear - CZ, u0 = s > 0 ? a : -c, u1 = s > 0 ? c : -a
    if (L2) {
      K.veneer(b, m, u0, u1, [[F, F + 0.45, IVORY, 0.07], [F + 0.45, F + 1.5, VIOLET], [F + 1.5, roof, WHITE]], { holes: open, du: 4 }); skin(b, m, u0, u1, roof, L.eave - 0.3, dim(WHITE, 0.95), { holes: win, du: 9, dv: 9 })
      for (const w of win) { reveal(b, m, w, 0.4, IVORY); grille(b, m, w, -0.2); bar(b, m, w[0] - 0.16, w[2] - 0.1, w[1] + 0.16, w[2] - 0.1, 0.2, 0.12, S.shade) }
      reveal(b, m, [-L.open, L.open, F, F + L.high], 0.8, IVORY); for (const e of SIDES) bar(b, m, e * (L.open + 0.2), F, e * (L.open + 0.2), F + L.high, 0.4, 0.1, YELLOW); bar(b, m, -L.open - 0.45, F + L.high + 0.2, L.open + 0.45, F + L.high + 0.2, 0.4, 0.14, WHITE)
      for (const e of SIDES) K.torch(b, s * CT.wall, 3.6, CZ + e * 4.3, (-s * pi) / 2)
    } else { pane(b, m, u0, u1, F, L.eave - 0.3, 0, dim(WHITE, 0.93)); pane(b, m, -L.open, L.open, F, F + L.high, 0.05, 0x7a4a30) }
  }
  const south = faceTo(0, CT.back), gate = [[-CT.gate, CT.gate, 0, F + CT.gateHigh]], north = faceTo(0, CT.rear, pi)
  if (L2) { K.veneer(b, south, -CT.wall, CT.wall, [[F, F + 0.45, IVORY, 0.07], [F + 0.45, F + 1.5, VIOLET], [F + 1.5, L.wall - 0.76, WHITE]], { holes: gate, du: 4 }); K.doorway(b, (u, v, h) => south(u, v + F, h), CT.gate, CT.gateHigh, 0.8, { sill: S.africano, trim: YELLOW }); for (const s of SIDES) { K.framed(b, south, s * 7.2 - 1.6, s * 7.2 + 1.6, F + 1.9, F + 4.3, YELLOW, VIOLET, { t: 0.12, h: 0.03 }); on(b, south, s * 7.2, F + 1.95, 0.09, () => K.trophy(b, { metal: WHITE, cloth: RED, shield: BLUE }), 0) } }
  else { pane(b, south, -CT.wall, CT.wall, F, L.wall, 0, dim(WHITE, 0.93)); dark(b, north, gate[0]) }
  // ---- outer walls of the block, plain dressed stone: north, and beside the libraries
  if (L2) { K.ashlar(b, north, -L.out, L.out, 0, L.wall - 0.35, OUTER, { course: 1.5, block: 3.8, holes: gate, vary: 0.06 }); skin(b, north, -L.out, L.out, 0, 0.7, S.travertine, { holes: gate, h: 0.07, du: 9 }) } else pane(b, north, -L.out, L.out, 0, L.wall - 0.35, 0, OUTER)
  for (const s of SIDES) {
    const m = faceTo(s * L.out, m0 - 0.4, (s * pi) / 2), l = len + 0.4, d = s > 0 ? 6.4 : -6.4; K.ashlar(b, m, -l, l, 0, L.wall - 0.35, OUTER, { course: 1.5, block: 3.8, vary: 0.06 })
    if (L2) { skin(b, m, -l, l, 0, 0.7, S.travertine, { h: 0.07, du: 9 }); K.framed(b, m, d - 0.95, d + 0.95, 0.1, 3.5, WHITE, 0x6f4430, { t: 0.24, h: 0.08 }); if (near(b)) { pane(b, m, d - 0.03, d + 0.03, 0.3, 3.2, 0.125, 0x42261c); for (const k of SIDES) pane(b, m, d + k * 0.18 - 0.06, d + k * 0.18 + 0.06, 1.5, 1.9, 0.13, GILT) } for (const u of [-5, -1.4, 2.2]) pane(b, m, u - 0.18, u + 0.18, 5.6, 6.7, 0.03, COL.dark) } // the shut door to the stairs
    b.box(s * (L.out - 0.4), L.wall - 0.35, m0 - 0.4, 1.1, 0.35, 2 * l + 0.3, S.travertine, 'fblrtd')
    // terrace round the library, the library's own walls and roof
    const x0 = CT.wall, x1 = L.x1 + 0.8, z0 = CZ - L.half - 0.8, z1 = CZ + L.half + 0.8, q = (a, c) => (s > 0 ? [a, c] : [-c, -a]), ty = L.wall - 0.75
    slab(b, ...q(x1, L.out), CT.back, D.rear, ty, deck); slab(b, ...q(x0, x1), CT.back, z0, ty, deck)
    const n = faceTo(s * (x0 + x1) / 2, z0, pi), f = faceTo((s * (x0 + x1)) / 2, z1), w = (x1 - x0) / 2, e = faceTo(s * x1, CZ, (s * pi) / 2)
    pane(b, n, -w, w, ty, L.eave, 0, IVORY); pane(b, f, -w, w, 8.4, L.eave, 0, IVORY); pane(b, e, z0 - CZ, z1 - CZ, ty, L.eave, 0, IVORY); tri3(b, e, [z0 - CZ, L.eave], [z1 - CZ, L.eave], [0, L.ridge - 0.1], 0, IVORY); const c = faceTo(s * x0, CZ, (-s * pi) / 2); pane(b, c, z0 - CZ, z1 - CZ, L.eave - 0.32, L.eave, 0.0, IVORY); tri3(b, c, [z0 - CZ, L.eave], [z1 - CZ, L.eave], [0, L.ridge - 0.1], 0, VIOLET)
    for (const g of [c, e]) for (const k of SIDES) bar(b, g, k * (L.half + 1.35), L.eave - 0.1, 0, L.ridge + 0.1, 0.34, 0.36, WHITE, -0.1)
    const h = L.half + 1.3, X0 = s > 0 ? x0 - 0.35 : -x1 - 0.35, X1 = s > 0 ? x1 + 0.35 : -x0 + 0.35
    for (const k of SIDES) K.ribRoof(b, (u, t, o) => [k > 0 ? X0 + (X1 - X0) * u : X1 + (X0 - X1) * u, L.eave - 0.1 + (L.ridge - L.eave + 0.15) * t + o, CZ + k * h * (1 - t)], X1 - X0, { pitch: 1.4, rows: 1, rib: 0.32, high: 0.18, shades: BRONZE }); b.box((X0 + X1) / 2, L.ridge, CZ, X1 - X0, 0.2, 0.34, GILT, 'fblrt')
  }
  b.box(0, L.wall - 0.35, (CT.back + CT.rear) / 2, 2 * L.out + 0.3, 0.35, 1.1, S.travertine, 'fblrtd'); pane(b, faceTo(0, CT.back), -L.out, L.out, L.wall - 0.76, L.wall - 0.35, 0, OUTER)
  for (const [x, z] of courtLamps) { if (L2) b.at(x, F, z, () => brazier(b, 0.76)); lamp(b, x, F + 1.3, z, 2, 0.7) }
  northPorch(b)
}
function northPorch(b) { // six columns of grey granite under a gable, five steps
  const L2 = b.level, top = F + Q.order, y1 = top + Q.beam, z0 = CT.rear, z1 = Q.z1, zf = Q.front, X = Q.x, hx = Q.xs[2] + 0.5, zb = zf - 0.5, m = (z0 + zb) / 2, l = (z0 - zb) / 2
  if (near(b)) K.paving(b, { x0: -X, x1: X, z0: z1, z1: z0 + 0.8, y: F, nx: 8, nz: 5, joint: 0, bed: 0, color: (i, j) => ((i + j) % 2 ? b.jit(GRANITE, 0.04) : b.jit(VEINED, 0.03)) }); else slab(b, -X, X, z1, z0, F, dim(WHITE, 0.85))
  for (let i = 0; i < 5; i++) { const z = z1 - i * D.tread, h = F - D.step * i; if (L2) { b.quad([X, h - D.step, z], [-X, h - D.step, z], [-X, h, z], [X, h, z], dim(S.travertine, 0.84)); if (i < 4) slab(b, -X, X, z - D.tread, z, h - D.step, S.travertine) } } if (!L2) b.quad([X, 0, z1 - 1.44], [-X, 0, z1 - 1.44], [-X, F, z1], [X, F, z1], S.travertine)
  for (const s of SIDES) { pane(b, faceTo(s * X, (z0 + z1) / 2, (s * pi) / 2), -(z0 - z1) / 2, (z0 - z1) / 2, 0, F, 0, S.travertine); b.box(s * (X - 0.3), 0, z1 - 0.72, 0.7, F, 1.46, S.travertine, 'fblrt'); if (L2) { b.at(s * (X - 0.3), F, z1 - 0.75, () => { b.box(0, 0, 0, 0.6, 0.3, 0.9, IVORY); b.at(0, 0.3, 0, () => brazier(b, 0.72)) }); lamp(b, s * (X - 0.3), F + 1.7, z1 - 0.75, 4, 0.8) } }
  for (const [x, z] of gateCols) b.at(x, F, z, () => { if (!L2) { b.box(0, 0, 0, 0.75, Q.order - 0.9, 0.75, GRANITE, 'fblr'); b.box(0, Q.order - 0.9, 0, 1.15, 0.9, 1.15, WHITE, 'fblr'); return } col(b, { ...GATE, shaft: b.jit(GRANITE, 0.03), fluted: false }) })
  if (L2) for (const s of SIDES) { b.at(s * Q.xs[2], F, z0, () => K.pilaster(b, { w: 0.84, h: Q.order, out: 0.16, shaft: GRANITE, flutes: 0 }), pi); const x = s * Q.xs[2]; b.both(() => { for (const [a, c] of [[z0 - 0.3, -39.7], [-40.7, -43.8]]) { const q = faceTo(x, 0, -pi / 2); pane(b, q, c, a, F + 0.98, F + 1.08, 0, GILT); for (let i = 0; i < 6; i++) { const u = c + ((a - c) * i) / 6, v = c + ((a - c) * (i + 1)) / 6; b.quad(q(u, F + 0.05, 0), q(u + 0.06, F + 0.05, 0), q(v, F + 0.98, 0), q(v - 0.06, F + 0.98, 0), S.bronze); b.quad(q(v - 0.06, F + 0.05, 0), q(v, F + 0.05, 0), q(u + 0.06, F + 0.98, 0), q(u, F + 0.98, 0), S.bronze) } } }) } // a railing keeps people off the drop
  const [prof, cols] = K.beamProfile(b, top, Q.beam, { out: 0.36 }); b.frame(prof, -hx, hx, zb, z0, cols, L2 ? 5 : 99, 'blr')
  if (L2) { K.coffers(b, under(0, top + 0.35, m), -hx + 1, hx - 1, -l + 1, l, { nu: 6, nv: 3, deep: 0.3, back: RED }); pane(b, under(0, top, zb), -hx, hx, 0, 1, 0, S.shade); for (const s of SIDES) { pane(b, under(s * (hx - 0.5), top, m), -0.5, 0.5, -l + 1, l, 0, S.shade); pane(b, faceTo(s * (hx - 1), m, (-s * pi) / 2), -l + 1, l, top, top + 0.4, 0, S.shade) } pane(b, faceTo(0, zb + 1), -hx + 1, hx - 1, top, top + 0.4, 0, S.shade) }
  const f = faceTo(0, zb + 0.05, pi), e = hx + 0.5; tri3(b, f, [-e, y1], [e, y1], [0, Q.ridge - 0.1], 0, dim(BLUE, 1.25)); for (const k of SIDES) bar(b, f, k * (e + 0.25), y1 + 0.08, 0, Q.ridge + 0.05, 0.42, 0.62, WHITE, -0.1); bar(b, f, -e, y1 + 0.02, e, y1 + 0.02, 0.18, 0.55, WHITE)
  if (L2) on(b, f, 0, y1 + 0.2, 0.05, () => { b.at(0, 0, 0, () => K.trophy(b, { metal: GILT, cloth: RED, shield: WHITE }), 0, 2.2); for (const k of SIDES) b.at(k * 2.9, -0.02, 0, () => { b.box(0, 0, 0.1, 1.3, 0.1, 0.3, WHITE, 'ft'); b.at(0, 0.05, 0.12, () => K.dacian(b, { cloak: S.shade, fine: 0, cap: k > 0 }), 0, 1.45) }) })
  for (const k of SIDES) K.ribRoof(b, (u, t, o) => { const z = k > 0 ? z0 - 0.02 + (zb - 0.4 - z0) * u : zb - 0.42 + (z0 - zb + 0.4) * u; return [k * (hx + 0.75) * (1 - t), y1 + (Q.ridge - y1 + 0.05) * t + o, z] }, z0 - zb, { pitch: 1.4, rows: 1, rib: 0.32, high: 0.18, shades: BRONZE }); b.box(0, Q.ridge, (z0 + zb) / 2 - 0.2, 0.36, 0.2, z0 - zb + 0.4, GILT, 'fblrt')
  pane(b, faceTo(0, z0 - 0.03), -hx, hx, L.wall, y1, 0, IVORY); tri3(b, faceTo(0, z0 - 0.03), [-e, y1], [e, y1], [0, Q.ridge - 0.1], 0, IVORY)
  // the ground in front, to the edge of the lot
  const n = near(b) ? 7 : 1, zc = z1 - 1.44; if (near(b)) slab(b, -X, X, D.lot.z, zc, 0.008, 0x9d8156); for (let i = 0; i < n; i++) for (let j = 0; j < (near(b) ? 4 : 1); j++) { const w = (2 * X) / n, d = (zc - D.lot.z) / (near(b) ? 4 : 1), g = near(b) ? 0.025 : 0; slab(b, -X + i * w + g, -X + (i + 1) * w - g, D.lot.z + j * d + g, D.lot.z + (j + 1) * d - g, 0.05, near(b) ? b.jit(dim(S.travertine, 0.9), 0.05) : dim(S.travertine, 0.9)) }
}

// ------------------------------------------------------------------------------------------------------------ within: the great hall
// Grey granite, one smooth piece: about 90 triangles, or 60 for the outer ring and the gallery.
function granite(b, h, r, { shaft = GRANITE, plain = false, base = r * 1.05, cap = r * 2.3 } = {}) {
  const t = r * 0.87, n = plain ? 7 : 8, c = b.jit(shaft, 0.045)
  if (base) { b.box(0, 0, 0, r * 2.7, base * 0.34, r * 2.7, WHITE); b.lathe(plain ? [[r * 1.32, base * 0.34, 0.75], [r * 1.05, base]] : [[r * 1.32, base * 0.34, 0.75], [r * 1.2, base * 0.7, 0.8], [r * 1.02, base]], n, WHITE) }
  b.lathe([[r, base], [t, h - cap]], n, c)
  b.at(0, h - cap, 0, () => { if (!plain) return K.capital(b, t, cap, WHITE, WHITE, false, true); for (let i = 0; i < 8; i++) b.lathe([[t * (i % 2 ? 1.16 : 1.0), 0, 0.62], [t * (i % 2 ? 1.62 : 1.3), cap * (i % 2 ? 0.6 : 0.87)]], 1, i % 2 ? WHITE : dim(WHITE, 0.7), ((i - 0.5) * tau) / 8, ((i + 0.5) * tau) / 8); b.box(0, cap * 0.62, 0, t * 2.3, cap * 0.26, t * 2.3, WHITE, 'fblrd', pi / 4); b.box(0, cap * 0.87, 0, t * 2.92, cap * 0.13, t * 2.92, WHITE, 'fblrd') })
}
const DARKRED = 0x8a4640, CREAM = 0xf0dfc6, ROSE = 0xe6d3cc, DARK = 0x5f3b40, PAVO = (b, d = 0) => mix(VEINED, 0xb28fa6, 0.2 + d + b.rand() * 0.16)
// One field of the nave's floor: yellow marble, a thin border of purple-veined marble, and in it a disc or a square of the same by turns.
function field(b, x0, x1, z0, z1, y, disc) {
  const q = (a, c, e, g, k) => slab(b, a, c, e, g, y, k), f = 0.22, e = 0.13, g = b.jit(YELLOW, 0.05), v = PAVO(b, 0.12), a0 = x0 + f, a1 = x1 - f, c0 = z0 + f, c1 = z1 - f, i0 = a0 + e, i1 = a1 - e, k0 = c0 + e, k1 = c1 - e
  q(x0, x1, z0, c0, g); q(x0, x1, c1, z1, g); q(x0, a0, c0, c1, g); q(a1, x1, c0, c1, g); q(a0, a1, c0, k0, v); q(a0, a1, k1, c1, v); q(a0, i0, k0, k1, v); q(i1, a1, k0, k1, v)
  const h = b.jit(YELLOW, 0.05), c = PAVO(b, disc ? 0.1 : 0)
  if (!disc) { const w = (i1 - i0) * 0.16, d = (k1 - k0) * 0.16; q(i0, i1, k0, k0 + d, h); q(i0, i1, k1 - d, k1, h); q(i0, i0 + w, k0 + d, k1 - d, h); q(i1 - w, i1, k0 + d, k1 - d, h); q(i0 + w, i1 - w, k0 + d, k1 - d, c); return }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, R3 = min(i1 - i0, k1 - k0) * 0.44, cs = [[i1, k1], [i1, k0], [i0, k0], [i0, k1]], P2 = range(12).map((k) => { const t = (k % 3) / 3, p = cs[floor(k / 3)], o = cs[(floor(k / 3) + 1) % 4]; return [p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t] }), R2 = range(12).map((k) => { const a = pi / 4 + (k * tau) / 12; return [cx + sin(a) * R3, cz + cos(a) * R3] })
  for (let k = 0; k < 12; k++) { const n = (k + 1) % 12; b.quad([P2[k][0], y, P2[k][1]], [P2[n][0], y, P2[n][1]], [R2[n][0], y, R2[n][1]], [R2[k][0], y, R2[k][1]], h); if (k > 0 && k < 11) b.tri([R2[0][0], y, R2[0][1]], [R2[k][0], y, R2[k][1]], [R2[k + 1][0], y, R2[k + 1][1]], c) }
}
function floors(b) {
  const y = F, d = (N.z1 - N.z0) / 5, q = (x0, x1, z0, z1, c) => slab(b, x0, x1, z0, z1, y, c), e0 = 0.5, e1 = 0.75
  for (let i = 0; i < 17; i++) for (let j = 0; j < 5; j++) field(b, -N.x + 0.003 + i * D.bay, -N.x + 0.003 + (i + 1) * D.bay, N.z0 + j * d, N.z0 + (j + 1) * d, y, (i + j) % 2)
  // beside the columns: a yellow edge and a narrow strip of dark africano
  for (const [a, c, k] of [[0, e0, YELLOW], [e0, e1, DARK]]) { q(-N.x - c, N.x + c, N.z0 - c, N.z0 - a, k); q(-N.x - c, N.x + c, N.z1 + a, N.z1 + c, k); for (const s of SIDES) q(s > 0 ? N.x + a : -N.x - c, s > 0 ? N.x + c : -N.x - a, N.z0 - a, N.z1 + a, k) }
  // the aisles: long slabs, laid like bricks
  const lay = (x0, x1, z0, z1, along) => { const l = along ? x1 - x0 : z1 - z0, s = along ? z1 - z0 : x1 - x0, n = round(s / 1.05), k = round(l / 2.7); for (let j = 0; j < n; j++) for (let i = 0; i <= k; i++) { const o = j % 2 ? 0.5 : 0, p = max(0, ((i - o) * l) / k), r = min(l, ((i + 1 - o) * l) / k); if (r - p < 0.01) continue; const c = b.jit([CREAM, ROSE, VEINED, CREAM, 0xe3c48f][(i * 2 + j * 3) % 5], 0.04), v = (s * j) / n, v2 = (s * (j + 1)) / n; along ? q(x0 + p, x0 + r, z0 + v, z0 + v2, c) : q(x0 + v, x0 + v2, z0 + p, z0 + r, c) } }
  lay(-R.x, R.x, R.z0, N.z0 - e1, true); lay(-R.x, R.x, N.z1 + e1, R.z1, true); lay(-37.7, 37.7, D.back, R.z0, true); lay(-37.7, 37.7, R.z1, D.front, true)
  for (const s of SIDES) { lay(s > 0 ? N.x + e1 : -R.x, s > 0 ? R.x : -N.x - e1, N.z0 - e1, N.z1 + e1, false); lay(s > 0 ? R.x : -37.7, s > 0 ? 37.7 : -R.x, R.z0, R.z1, false) }
}
// Flat ceilings over the aisles: a beam across at each column, a painted panel in each bay.
function aisleCeiling(b, x0, x1, z0, z1, y, n, along, tone) {
  const l = along ? x1 - x0 : z1 - z0, u = under(0, y, 0); pane(b, u, x0, x1, z0, z1, 0, dim(IVORY, 0.86))
  for (let i = 0; i < n; i++) { const p = (l * i) / n, r = (l * (i + 1)) / n, e = 0.42, c = b.jit(i % 2 ? tone : dim(tone, 0.88), 0.03), [a, k, s, t] = along ? [x0 + p + e, x0 + r - e, z0 + 0.38, z1 - 0.38] : [x0 + 0.38, x1 - 0.38, z0 + p + e, z0 + r - e]; pane(b, u, a, k, s, t, 0.035, GILT); pane(b, u, a + 0.12, k - 0.12, s + 0.12, t - 0.12, 0.065, c); const m = [(a + k) / 2, (s + t) / 2], g = 0.3; b.quad(u(m[0] - g, m[1], 0.1), u(m[0], m[1] - g, 0.1), u(m[0] + g, m[1], 0.1), u(m[0], m[1] + g, 0.1), GILT) }
}
function hall(b) {
  floors(b)
  for (const [x, z] of inner) b.at(x, F, z, () => granite(b, D.order, D.r))
  for (const [x, z] of outer) b.at(x, F, z, () => granite(b, D.order, D.r, { plain: true }))
  const e = 0.34, low2 = 8.35
  // ---- walls of the hall: marble up to the ceiling, flat pilasters across from the columns
  const mf = faceTo(0, D.front, pi), mb = faceTo(0, D.back), bands = [[F, F + 0.4, IVORY, 0.08], [F + 0.4, F + 1.5, 'cipollino'], [F + 1.5, F + 1.65, YELLOW, 0.05], [F + 1.65, F + 5.6, 'pavonazzetto'], [F + 5.6, F + 5.75, YELLOW, 0.05], [F + 5.75, 9.2, IVORY]]
  for (const [m, holes] of [[mf, frontHoles], [mb, backHoles]]) {
    K.veneer(b, m, -D.wall, D.wall, bands, { holes, du: 3.4, much: 0.25 })
    for (const x of [-R.x, ...range(18).map(bayX), R.x]) if (!holes.some((q) => x > q[0] - 0.75 && x < q[1] + 0.75)) on(b, m, x, F, 0, () => K.pilaster(b, { w: 0.6, h: D.order, out: 0.14, shaft: 0xb7c3a4, flutes: 0 }))
  }
  for (const s of SIDES) { opening(b, mb, [s * W.x - W.half, s * W.x + W.half, F, F + W.high], 0.02); for (const [c, h] of [[-16.1, 1.8], [11.5, 1.8]]) { const m = faceTo(s * D.wall, c, (-s * pi) / 2); K.veneer(b, m, -h, h, bands, { du: 4, much: 0.25 }); const k = faceTo(s * 37.7, c + sign(12 + c) * 0 + (c < 0 ? h : -h), c < 0 ? 0 : pi); pane(b, k, -0.4, 0.4, F, 9.2, 0, IVORY) } }
  // tablets of bronze with laws between the pilasters of the rear wall
  for (const x of [-3.3, 0, 3.3]) { K.framed(b, mb, x - 0.95, x + 0.95, F + 2.1, F + 4.6, GILT, S.bronze, { t: 0.1, h: 0.05 }); for (let i = 0; i < 9; i++) pane(b, mb, x - 0.74, x + 0.7 - (i % 4 === 3 ? 0.4 : 0), F + 2.4 + i * 0.22, F + 2.46 + i * 0.22, 0.09, 0xe0b060) }
  // ---- beams and ceilings of the aisles
  for (const [X, z0, z1] of [[R.x, R.z0, R.z1]]) for (const out of [true, false]) for (const [m, l] of four(X, z0, z1, e, out)) K.run(b, m, -l, l, [[0, TOP, 0.8], [0, TOP + 0.4], [0.06, TOP + 0.46], [0.02, TOP + 0.62], [0.14, low2]], [IVORY, YELLOW, WHITE, S.shade], { step: 9 })
  for (const [m, l] of four(N.x, N.z0, N.z1, e, true)) K.run(b, m, -l, l, [[0, TOP, 0.8], [0, TOP + 0.4], [0.06, TOP + 0.46], [0.02, TOP + 0.62], [0.14, low2]], [IVORY, YELLOW, WHITE, S.shade], { step: 9 })
  for (const [X, z0, z1] of [[R.x, R.z0, R.z1], [N.x, N.z0, N.z1]]) { for (const z of [z0, z1]) pane(b, under(0, TOP, z), -X - e, X + e, -e, e, 0, S.shade); for (const s of SIDES) pane(b, under(s * X, TOP, (z0 + z1) / 2), -e, e, -(z1 - z0) / 2 + e, (z1 - z0) / 2 - e, 0, S.shade) }
  aisleCeiling(b, -R.x + e, R.x - e, R.z0 + e, N.z0 - e, low2, 19, true, RED); aisleCeiling(b, -R.x + e, R.x - e, N.z1 + e, R.z1 - e, low2, 19, true, RED)
  aisleCeiling(b, -D.wall, D.wall, D.back, R.z0 - e, low2, 21, true, BLUE); aisleCeiling(b, -D.wall, D.wall, R.z1 + e, D.front, low2, 21, true, BLUE)
  for (const s of SIDES) { const q = (a, c) => (s > 0 ? [a, c] : [-c, -a]); aisleCeiling(b, ...q(N.x + e, R.x - e), N.z0 - e, N.z1 + e, low2, 5, false, RED); aisleCeiling(b, ...q(R.x + e, 37.36), R.z0 - e, R.z1 + e, low2, 7, false, BLUE) }
  // ---- towards the nave: a carved frieze, winged Victories killing bulls; the gallery's rail and its smooth green columns
  for (const [m, l] of four(N.x, N.z0, N.z1, e, false)) {
    K.run(b, m, -l, l, [[0, TOP, 0.75], [0, TOP + 0.16], [0.04, TOP + 0.16], [0.04, TOP + 0.34], [0.1, TOP + 0.42], [0.0, TOP + 0.43], [0.0, TOP + 0.93, 0.9], [0.14, TOP + 1.0], [0.34, TOP + 1.1, 0.7], [0.36, G], [0.0, G + 0.02]], [WHITE, YELLOW, WHITE, WHITE, dim(BLUE, 1.15), WHITE, IVORY, WHITE, WHITE], { step: 7 })
    const n = round((2 * l) / 3.2)
    for (let i = 0; i < n; i++) for (const s of SIDES) { const u = -l + ((i + 0.5) * 2 * l) / n; if (i % 2) { const M = flip((x, v, h) => m(u + s * 0.12 + x * 0.9, TOP + 0.45 + v * 0.46, h + 0.01), s); if (s > 0) { shape(b, (x, v, h) => m(u + x, TOP + 0.45 + v * 0.46, h + 0.01), [[-0.16, 0.02], [0.16, 0.02], [0.05, 0.3], [0.05, 0.75], [0.14, 0.86], [-0.14, 0.86], [-0.05, 0.75], [-0.05, 0.3]], GILT, 0.05, 0.02) } shape(b, M, [[0.28, 0.02], [0.62, 0.02], [0.52, 0.5], [0.36, 0.5]], YELLOW, 0.03, 0.03); shape(b, M, [[0.36, 0.48], [0.54, 0.48], [0.54, 0.84], [0.34, 0.84]], WHITE, 0.04, 0.03); shape(b, M, oval(0.42, 0.95, 0.08, 0.1, 5), YELLOW, 0.05); shape(b, M, [[0.56, 0.84], [0.56, 0.45], [1.05, 0.12], [0.9, 0.9]], GILT, 0.025); shape(b, M, stick(0.38, 0.74, 0.12, 0.62, 0.05), YELLOW, 0.055); continue } const M = flip((x, v, h) => m(u + s * 0.22 + x * 1.06, TOP + 0.45 + v * 0.46, h + 0.01), s); shape(b, M, [[0.1, 0.35], [0.95, 0.35], [1.0, 0.75], [0.8, 0.9], [0.1, 0.78]], WHITE, 0.02, 0.05); shape(b, M, [[0.85, 0.6], [1.22, 0.4], [1.24, 0.62], [0.96, 0.95]], WHITE, 0.03, 0.03); for (const x of [0.16, 0.85]) shape(b, M, stick(x, 0.02, x + 0.05, 0.4, 0.05), S.shade, 0.022); shape(b, M, [[0.3, 0.1], [0.62, 0.62], [0.52, 0.95], [0.36, 0.95], [0.32, 0.6]], YELLOW, 0.07, 0.03); shape(b, M, [[0.4, 0.86], [0.2, 0.55], [-0.12, 0.62], [0.0, 1.02]], GILT, 0.045); shape(b, M, oval(0.5, 1.03, 0.08, 0.1, 5), YELLOW, 0.08) }
  }
  const h2 = D.top2 - D.beam2 - G - 0.02
  for (const [x, z] of inner) b.at(x, G + 0.02, z, () => { b.box(0, 0, 0, 0.7, 0.42, 0.7, WHITE, 'fblr'); b.at(0, 0.42, 0, () => granite(b, h2 - 0.42, 0.21, { shaft: SEA, plain: true, base: 0, cap: 0.55 })) })
  for (const [m, l, side] of four(N.x, N.z0, N.z1, 0.05, false)) { const cs = side === 'n' || side === 's' ? range(18).map(bayX) : range(6).map((i) => -7.5 + i * 3); for (let i = 0; i < cs.length - 1; i++) { const a = cs[i] + 0.35, c = cs[i + 1] - 0.35; pane(b, m, a, c, G, G + 0.98, 0, IVORY); pane(b, m, a + 0.16, c - 0.16, G + 0.16, G + 0.8, 0.03, i % 2 ? VIOLET : SEA); b.quad(m(a, G + 0.98, 0), m(c, G + 0.98, 0), m(c, G + 0.98, -0.12), m(a, G + 0.98, -0.12), WHITE) } }
  // ---- the gallery behind: windows to the sky, a painted ceiling
  for (const [m, l, side] of four(R.x, R.z0, R.z1, 0.0, false)) { const wins = galleryWin(side); skin(b, m, -l, l, G - 0.3, 13.0, 0xf0d6b8, { holes: wins, du: 9, dv: 9 }); for (const w of wins) reveal(b, m, w, 0.36, IVORY); skin(b, m, -l, l, G, 9.95, 0xa8504a, { h: 0.04, du: 9, dv: 9 }) }
  { const y = 12.98, z0 = R.z0, z1 = R.z1, c = 0xd9b27c; aisleCeiling(b, -R.x, R.x, z0, N.z0 - 0.3, y, 19, true, c); aisleCeiling(b, -R.x, R.x, N.z1 + 0.3, z1, y, 19, true, c); for (const s of SIDES) aisleCeiling(b, s > 0 ? N.x + 0.3 : -R.x, s > 0 ? R.x : -N.x - 0.3, N.z0 - 0.3, N.z1 + 0.3, y, 5, false, c) }
  { const T2 = D.top2 - D.beam2; for (const [m, l] of four(N.x, N.z0, N.z1, 0.3, false)) K.beam(b, m, -l, l, T2, D.beam2, { plain: true, out: 0.3, step: 9, frieze: YELLOW }); for (const [m, l] of four(N.x, N.z0, N.z1, 0.3, true)) pane(b, m, -l, l, T2, 13.1, 0, IVORY); for (const z of [N.z0, N.z1]) pane(b, under(0, T2, z), -N.x - 0.3, N.x + 0.3, -0.3, 0.3, 0, S.shade); for (const s of SIDES) pane(b, under(s * N.x, T2, MID), -0.3, 0.3, -7.2, 7.2, 0, S.shade) }
  // ---- the wall over it with its row of windows, gables, the open timber roof
  for (const [m, l, side] of four(N.x, N.z0, N.z1, 0.0, false)) { const wins = highWin(side); skin(b, m, -l, l, D.top2, D.eave + 0.3, 0xf3e2c8, { holes: wins, du: 9, dv: 9 }); for (const w of wins) { reveal(b, m, w, 0.32, IVORY) } for (let i = 0; i < wins.length - 1; i++) { const a = wins[i][1] + 0.3, c = wins[i + 1][0] - 0.3; K.framed(b, m, a, c, 14.3, 15.45, YELLOW, i % 2 ? 0xa8504a : BLUE, { t: 0.09, h: 0.03 }) } if (side === 'e' || side === 'w') { tri3(b, m, [-l, D.eave + 0.28], [l, D.eave + 0.28], [0, D.ridge], 0, 0xf3e2c8); on(b, m, 0, 17.05, 0.05, () => K.portraitShield(b, side === 'e' ? 'emperor' : 'elder', { fine: 0 })) } }
  const rise = (D.ridge - 0.14 - D.eave) / 8.45, yAt = (z) => D.ridge - 0.14 - abs(z - MID) * rise, zs = N.z1 + 0.05
  for (const k of SIDES) for (let i = 0; i < 17; i++) { const a = bayX(i), c = bayX(i + 1), z0 = MID, z1 = k > 0 ? zs : MID - (zs - MID), n = 3; for (let j = 0; j < n; j++) { const p = z0 + ((z1 - z0) * j) / n, r = z0 + ((z1 - z0) * (j + 1)) / n, q = [[a, yAt(p), p], [c, yAt(p), p], [c, yAt(r), r], [a, yAt(r), r]]; b.quad(...(k > 0 ? q : q.reverse()), b.jit((i + j) % 2 ? 0x3c6278 : 0x34566b, 0.04)); if (near(b)) { const o = [(a + c) / 2, yAt((p + r) / 2) - 0.06, (p + r) / 2], g = 0.3; const s = [[o[0] - g, o[1], o[2]], [o[0], o[1] + g * rise * k, o[2] - g], [o[0] + g, o[1], o[2]], [o[0], o[1] - g * rise * k, o[2] + g]]; b.both(() => b.quad(...s, GILT)) } } }
  for (let i = 1; i < 17; i++) { // the trusses: tie, rafters, king post, struts, each 15 metres from wall to wall
    const x = bayX(i), wood = b.jit(0xa8623c, 0.05), beam = (z0, y0, z1, y1, w, h, c = wood) => { const l = hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0); b.at(x, y0, z0, () => b.box(0, -h / 2, l / 2, w, h, l, c, 'lrtd'), 0, 1, -a) }
    beam(N.z0, 15.78, N.z1, 15.78, 0.34, 0.36); pane(b, under(x, 15.6, MID), -0.1, 0.1, -7.2, 7.2, 0.02, YELLOW)
    for (const k of SIDES) { beam(MID + k * 7.4, yAt(MID + 7.4) - 0.2, MID, yAt(MID) - 0.2, 0.28, 0.3); beam(MID, 16.1, MID + k * 3.6, yAt(MID + 3.6) - 0.24, 0.2, 0.2) }
    b.box(x, 15.95, MID, 0.3, 2.5, 0.32, wood, 'fblr'); b.box(x, 15.5, MID, 0.44, 0.2, 0.5, GILT, 'fblrd')
  }
  // ---- furniture
  for (const [k, [x, z, w, d, h]] of Object.entries(things)) {
    if (abs(x) > 38) continue
    if (k.startsWith('giant')) b.at(x, F, z, () => { const west = x < 0; b.box(0, 0, 0, w, 0.24, d, IVORY); b.box(0, 0.24, 0, w - 0.25, 0.82, d - 0.25, west ? VIOLET : WHITE, 'fblr'); b.box(0, 1.06, 0, w - 0.05, 0.16, d - 0.05, IVORY, 'fblrtd'); b.at(0, 1.22, 0, () => K.dacian(b, west ? { open: false, stone: WHITE, tunic: 0xcdb0bd, cloak: 0x9a6a86, trousers: 0xc3a0b0, cap: z < 0, left: z < 0, turn: z < 0 ? 0.25 : -0.25 } : { open: false, tunic: IVORY, cloak: S.shade, cap: z > 0, left: z > 0, turn: z < 0 ? -0.2 : 0.2 }), 0, west ? 2.95 : 2.4) }, x < 0 ? pi / 2 : -pi / 2)
    else b.at(x, F, z, () => table(b, w, d, h, k))
  }
  for (const [x, z] of lampStands) if (abs(x) < 38 && z > -18) stand2(b, x, z)
  for (const x of [-5, -2, 1, 4]) for (const [z, y] of [[-11.9, 0], [7.3, 0]]) { const X = bayX(x + 8.5 + 0.0) + (x > 0 ? 6 : -6); b.at(X, low2 - 0.05, z, () => hanging(b, 2.9, 1.1)); lamp(b, X, low2 - 2.85, z, 4.5, 0.6) }
  for (const s of SIDES) for (const z of [-7, 2.4]) { b.at(s * 35.2, low2 - 0.05, z, () => hanging(b, 2.9, 1.1)); lamp(b, s * 35.2, low2 - 2.85, z, 4.5, 0.6) }
  for (const x of [-20, -6, 6, 20]) for (const z of [-15.9, 11.3]) lamp(b, x, 5.2, z, 4, 0)
  for (const s of SIDES) for (const z of [-6.4, 1.8]) lamp(b, s * 14.5, 10.4, z, 5, 0)
}
function stand2(b, x, z) { b.at(x, F, z, () => K.lampStand(b, 2.3)); lamp(b, x, F + 2.9, z, 6, 0.9) }
function table(b, w, d, h, k) { // a banker's or a clerk's table with what lies on it
  for (const s of SIDES) { b.box(s * (w / 2 - 0.2), 0, 0, 0.12, h - 0.1, d * 0.8, COL.wood, 'fblr') } b.box(0, h - 0.1, 0, w, 0.1, d, b.jit(0x9a5a38, 0.05), 'fblrtd')
  const wide = w > d, at = (u, v, fn) => b.at(wide ? u : v, h, wide ? v : u, fn), l = max(w, d)
  at(-l * 0.28, 0, () => { b.box(0, 0, 0, 0.42, 0.26, 0.3, 0x7a4a2c); b.box(0, 0.26, 0, 0.44, 0.05, 0.32, GILT) }); at(0.05, 0.05, () => { for (const [x, z, n] of [[0, 0, 3], [0.16, 0.08, 2], [-0.14, 0.1, 1]]) b.at(x, 0, z, () => b.lathe([[0.06, 0], [0.06, 0.05 * n], [0, 0.05 * n]], 6, k === 'desk' || k === 'clerk' ? IVORY : GILT)) }); at(l * 0.3, -0.04, () => { b.box(0, 0, 0, 0.36, 0.03, 0.26, COL.wood, 'fblrt'); b.box(0, 0.03, 0, 0.28, 0.01, 0.18, 0xd9b56a, 't'); b.limb([0.24, 0.02, -0.06], [0.28, 0.02, 0.14], 0.03, 0.03, IVORY, 4) })
}

// ------------------------------------------------------------------------------------------------------------ within: the two round ends
function ends(b) {
  for (const s of SIDES) {
    const free = s > 0, stone = free ? 'cipollino' : 'africano', shaft = free ? 0x9fb58c : 0x8e5450, tone = free ? 0x5b8a86 : 0x93424a
    for (const [x, z] of ENDS) if (sign(x) === s) b.at(x, F, z, () => granite(b, D.order, D.r))
    mirror(b, s, () => {
      const m = arcIn(A.x, MID, A.r, -pi / 2), U = (pi / 2) * A.r, NI = A.niche, clamp = K.clampTo(A.x, MID, A.r), sides = [5.2, 9.4, 13.6].flatMap((u) => [u, -u]), wins = range(9).map((i) => { const u = (-U + ((i + 0.5) * 2 * U) / 9); return [u - 0.66, u + 0.66, 8.75, 10.05] }), T1 = TOP, T2 = TOP + 0.85
      // floor: discs and squares again, smaller
      K.cut(b, { x0: 37.7, x1: A.x + A.r, z0: MID - A.r, z1: MID + A.r, y: F, nx: 6, nz: 12, clamp: (x, z) => (x < A.x ? [x, max(MID - A.r, min(MID + A.r, z))] : clamp(x, z)), color: () => b.jit(YELLOW, 0.05) })
      for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { const x = 37.7 + (i + 0.5) * 2.033, z = MID - A.r + j * 2 + 1; if (x > A.x && hypot(x - A.x, z - MID) > A.r - 1.25) continue; if ((i + j) % 2) b.at(x, F + 0.022, z, () => b.lathe([[0.72, 0], [0, 0.001]], 10, PAVO(b, 0.12))); else slab(b, x - 0.62, x + 0.62, z - 0.62, z + 0.62, F + 0.022, PAVO(b)) } // the nave's pattern again
      const holes = [[-NI.half, NI.half, 0, F + NI.high], ...sides.map((u) => [u - 0.78, u + 0.78, F + 1.55, F + 4.65])]
      K.veneer(b, m, -U, U, [[F, F + 0.45, IVORY, 0.08], [F + 0.45, F + 1.3, stone], [F + 1.3, T1, 'pavonazzetto'], [T2, 8.7, IVORY]], { holes, du: 1.35, much: 0.25, curved: true }); skin(b, m, -U, U, 8.7, A.eave - 0.1, IVORY, { holes: wins, du: 1.35, dv: 9 }); for (const w of wins) reveal(b, m, w, 0.42, IVORY)
      for (const u of [3.1, 7.3, 11.5, 15.7]) for (const k of SIDES) on(b, m, k * u, F, 0, () => col(b, { h: D.order, r: 0.3, shaft, half: true, fluted: false, slim: true }))
      K.beam(b, (u, v, h) => m(u, v, h + 0.32), -U, U, T1, 0.85, { plain: true, out: 0.4, step: 1.4, frieze: YELLOW }); { const n = 26; for (let i = 0; i < n; i++) { const u = -U + (2 * U * i) / n, v = u + (2 * U) / n; b.quad(m(u, T1, 0), m(v, T1, 0), m(v, T1, 0.32), m(u, T1, 0.32), S.shade); b.quad(m(u, T2, 0.32), m(v, T2, 0.32), m(v, T2, 0), m(u, T2, 0), S.shade) } }
      sides.forEach((u, i) => { K.niche(b, m, u, F + 1.55, 1.56, 3.1, 0.7, { back: tone, gable: true, deeds: 0.42 }); on(b, m, u, F + 1.55, -0.36, () => { b.box(0, 0, 0, 0.9, 0.22, 0.6, IVORY); b.at(0, 0.22, 0, () => figure(b, free ? ['toga', 'lady'][i % 2] : ['general', 'toga', 'priest'][i % 3], { stone: WHITE, robe: WHITE, cloak: free ? S.shade : 0xd9bfa8, metal: IVORY, spear: false }), 0, 2.4) }) })
      // the great niche with its statue
      const X = A.x + A.r, bx = X + NI.deep, f = faceTo(bx, MID, -pi / 2), nh = F + NI.high; pane(b, f, -NI.half, NI.half, F, nh, 0, tone); for (const k of SIDES) pane(b, faceTo(X + NI.deep / 2 - 0.1, MID + k * NI.half, k > 0 ? pi : 0), -NI.deep / 2 - 0.12, NI.deep / 2 + 0.12, F, nh, 0, dim(tone, 0.8)); b.quad([X - 0.2, nh, MID - NI.half], [bx, nh, MID - NI.half], [bx, nh, MID + NI.half], [X - 0.2, nh, MID + NI.half], IVORY); slab(b, X - 0.2, bx, MID - NI.half, MID + NI.half, F, S.africano)
      for (const k of SIDES) bar(b, m, k * (NI.half + 0.2), F, k * (NI.half + 0.2), nh, 0.4, 0.12, YELLOW); bar(b, m, -NI.half - 0.5, nh + 0.16, NI.half + 0.5, nh + 0.16, 0.32, 0.3, WHITE)
      b.at(bx - 1.0, F, MID, () => {
        b.box(0, 0, 0, 1.9, 0.95, 1.7, IVORY); b.box(0, 0.12, 0.02, 1.6, 0.7, 1.72, free ? 0x9fb58c : VIOLET, 'f')
        if (free) b.at(0, 0.95, 0, () => { figure(b, 'lady', { stone: WHITE, robe: IVORY, cloak: 0xb9d0c8, fine: 2, spear: false }); b.limb([-0.25, 0.0, 0.16], [-0.24, 0.98, 0.16], 0.014, 0.012, GILT, 5); b.at(-0.24, 0.96, 0.16, () => b.lathe([[0.07, 0], [0.06, 0.05], [0.02, 0.1], [0, 0.1]], 7, RED)) }, 0, 4.0) // Liberty with the rod and the freedman's cap
        else b.at(0, 0.95, 0, () => figure(b, 'general', { stone: WHITE, robe: WHITE, cloak: 0x9a5a78, metal: GILT, fine: 2 }), 0, 3.9)
      }, -pi / 2)
      // the wall over the columns, the ceiling: a fan of painted fields
      const g = faceTo(38.0, MID, pi / 2), y9 = A.eave - 0.12; pane(b, g, -A.r - 0.4, A.r + 0.4, G - 0.45, y9, 0, IVORY); tri3(b, g, [-A.r - 0.4, y9], [A.r + 0.4, y9], [0, A.ridge - 0.1], 0, IVORY); K.run(b, g, -A.r, A.r, [[0, TOP, 0.8], [0, TOP + 0.4], [0.06, TOP + 0.46], [0.14, G - 0.45]], [IVORY, YELLOW, WHITE], { step: 6 }); K.run(b, faceTo(37.4, MID, -pi / 2), -A.r, A.r, [[0, TOP, 0.8], [0, TOP + 0.4], [0.06, TOP + 0.46], [0.02, TOP + 0.62], [0.1, 8.36]], [IVORY, YELLOW, WHITE, S.shade], { step: 6 }); pane(b, under(37.7, TOP, MID), -0.3, 0.3, -A.r, A.r, 0, S.shade)
      on(b, g, 0, 10.0, 0.05, () => K.portraitShield(b, 'emperor', { fine: 0 }))
      const n = 14, ring = [[1, y9], [0.66, y9 + (A.ridge - 0.12 - y9) * 0.34], [0.33, y9 + (A.ridge - 0.12 - y9) * 0.67], [0.02, A.ridge - 0.12]], p = (t, [k, y], inset = 0) => { const a = -pi / 2 + (pi * t) / n; return [A.x + 0.1 + cos(a) * A.r * k, y - inset, MID + sin(a) * A.r * k] }
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { b.quad(p(i, ring[j]), p(i + 1, ring[j]), p(i + 1, ring[j + 1]), p(i, ring[j + 1]), (i + j) % 2 ? dim(tone, 0.95) : 0xeed8b4); if (j < 2) { const c = (a, k) => p(i + a, [ring[j][0] + (ring[j + 1][0] - ring[j][0]) * k, ring[j][1] + (ring[j + 1][1] - ring[j][1]) * k], 0.06); b.quad(c(0.5, 0.25), c(0.75, 0.5), c(0.5, 0.75), c(0.25, 0.5), GILT) } }
      for (let i = 0; i <= n; i += 2) b.limb(p(i, [0.985, y9 - 0.06]), p(i, [0.03, A.ridge - 0.2]), 0.12, 0.08, 0x9a5a38, 4, false)
    })
    lamp(b, s * 44, 6.5, MID, 4, 0)
  }
  // ---- the judge's platform, south-west
  { const [x, z, w, d, h] = things.tribunal; b.at(x, F, z, () => {
    b.box(0, 0, 0, w, h, d, IVORY); K.framed(b, faceTo(w / 2, 0, pi / 2), -d / 2 + 0.2, d / 2 - 0.2, 0.16, h - 0.14, YELLOW, RED, { t: 0.08, h: 0.03 }); for (let i = 0; i < 2; i++) b.box(w / 2 + 0.22 + i * 0.3, 0, -2.6, 0.32, h * (0.66 - i * 0.33), 1.1, IVORY)
    b.at(-0.5, h, 0, () => { for (const s of SIDES) { b.limb([-0.3, 0, s * 0.34], [0.3, 0.55, s * 0.34], 0.045, 0.045, IVORY, 4); b.limb([0.3, 0, s * 0.34], [-0.3, 0.55, s * 0.34], 0.045, 0.045, IVORY, 4) } b.box(0, 0.52, 0, 0.72, 0.09, 0.8, RED, 'fblrtd') }) // the folding ivory chair of a magistrate
    b.at(0.9, h, -1.7, () => table(b, 0.7, 1.3, 0.85, 'clerk')); for (const s of SIDES) { b.at(-1.9, h, s * 2.7, () => { for (let i = 0; i < 6; i++) { const a = (i * tau) / 6; b.limb([sin(a) * 0.07, 0, cos(a) * 0.07], [sin(a) * 0.07, 1.6, cos(a) * 0.07], 0.045, 0.045, 0x9a5a38, 4) } b.lathe([[0.13, 0.35], [0.13, 0.45]], 6, COL.red); b.lathe([[0.13, 1.1], [0.13, 1.2]], 6, COL.red) }) }
  }) }
  for (const k of ['clerk', 'desk']) { const [x, z, w, d, h] = things[k]; b.at(x, F, z, () => table(b, w, d, h, k)) }
  for (const k of ['benchA', 'benchB', 'benchC', 'benchD']) { const [x, z, w, d, h] = things[k], long = w > d; b.box(x, F + h - 0.12, z, w, 0.12, d, IVORY, 'fblrtd'); for (const s of SIDES) b.box(x + (long ? s * (w / 2 - 0.3) : 0), F, z + (long ? 0 : s * (d / 2 - 0.3)), long ? 0.24 : w - 0.08, h - 0.12, long ? d - 0.08 : 0.24, S.shade, 'fblr') }
  { const [x, z] = things.altar; b.at(x, F, z, () => { b.box(0, 0, 0, 1.0, 0.18, 1.0, IVORY); b.box(0, 0.18, 0, 0.74, 0.72, 0.74, WHITE, 'fblr'); b.box(0, 0.9, 0, 0.94, 0.16, 0.94, IVORY, 'fblrtd'); b.at(0, 1.06, 0, () => { b.lathe([[0.22, 0], [0.3, 0.1], [0, 0.06]], 7, S.bronze); b.lit(1.5, () => b.lathe([[0.12, 0.06], [0.16, 0.18], [0, 0.5]], 5, [COL.ember, COL.flame])) }) }); lamp(b, x, F + 1.7, z, 3.5, 0.7) }
  for (const [x, z] of lampStands) if (abs(x) > 38) stand2(b, x, z)
}

// ------------------------------------------------------------------------------------------------------------ within: the libraries. Greek to the south-west, Latin to the north-east
function library(b, s) {
  const w = L.half, xc = (L.x0 + L.x1) / 2, hx = (L.x1 - L.x0) / 2, tone = s > 0 ? 0x74916c : 0x4f7f8c, pod = F + L.podium, t1 = pod + L.order, g2 = t1 + L.beam, t2 = g2 + L.order2, up = t2 + L.beam2
  for (const [x, z] of libCols) if (sign(x) === s) b.at(x, F, z, () => col(b, { h: L.high, r: 0.26, shaft: veined(b), slim: true }))
  mirror(b, s, () => {
    // floor: great slabs of grey granite between strips of yellow marble
    const z0 = CZ - 3.0, z1 = CZ + 3.0, x0 = CT.wall, x1 = 23.7, nx = 6, nz = 3; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + ((x1 - x0) * i) / nx, c = a + (x1 - x0) / nx, p = z0 + ((z1 - z0) * j) / nz, q = p + (z1 - z0) / nz, g = 0.17; slab(b, a + g, c, p + g, q, F, b.jit(0xa7a39c, 0.045)); slab(b, a, a + g, p, q, F, YELLOW); slab(b, a + g, c, p, p + g, F, YELLOW) } slab(b, x0, L.x0, CZ - L.open, z0, F, YELLOW); slab(b, x0, L.x0, z1, CZ + L.open, F, YELLOW)
    // three steps up to the walkway before the cupboards, on three sides
    const step = 0.3; for (let i = 0; i < 3; i++) { const h = F + D.step * i, o = i * step, zs = 3.0 + o, xs = x1 + o; for (const k of SIDES) { const m = faceTo(xc, CZ + k * zs, k > 0 ? pi : 0); pane(b, m, -hx, k > 0 ? hx : hx, h, h + D.step, 0, dim(IVORY, 0.82)); slab(b, L.x0, xs + 0.3, k > 0 ? CZ + zs : CZ - (i < 2 ? zs + step : w), k > 0 ? CZ + (i < 2 ? zs + step : w) : CZ - zs, h + D.step, IVORY) } pane(b, faceTo(xs, CZ, -pi / 2), -zs, zs, h, h + D.step, 0, dim(IVORY, 0.82)); slab(b, xs, i < 2 ? xs + step : L.x1, CZ - zs - (i < 2 ? 0 : 0), CZ + zs, h + D.step, IVORY) }
    // the walls: marble, seven cupboards on each long side and two beside the statue, on two storeys
    const walls = [[faceTo(xc, CZ + w, pi), hx, range(7).map((i) => (i - 3) * 1.86)], [faceTo(xc, CZ - w), hx, range(7).map((i) => (i - 3) * 1.86)], [faceTo(L.x1, CZ, -pi / 2), w, [-3.05, 3.05]]]
    walls.forEach(([m, l, cs], k) => {
      const end = k === 2, holes = [[pod + 0.55, 2.7], [g2 + 0.5, 2.05]].flatMap(([y, h]) => cs.map((u) => [u - 0.56, u + 0.56, y, y + h])), big = end ? [[-1.35, 1.35, pod, t1 - 0.2], [-1.35, 1.35, g2, t2 - 0.1]] : []
      K.veneer(b, m, -l, l, [[F, t1, 'pavonazzetto'], [t1, g2, IVORY], [g2, up + 0.2, 'pavonazzetto']], { holes: [...holes, ...big], du: 4, much: 0.3 })
      holes.forEach(([a, c, y0, y1], i) => { cupboard(b, m, a, c, y0, y1, (i * 5 + k * 3) % 4, tone) })
      for (const [y, h, bm, r, f] of [[pod, L.order, L.beam, 0.2, 0], [g2, L.order2, L.beam2, 0.16, 1]]) {
        const z = 0.92, at = end ? [-1.9, 1.9, -4.2, 4.2] : range(8).map((i) => (i - 3.5) * 1.86).filter((u) => (k === 0 ? u > -6.4 : u < 6.4) || true)
        for (const u of at) { if (end && abs(u) > 4) continue; on(b, m, u, y, z, () => granite(b, h, r, { shaft: veined(b), plain: true, base: r * 1.1, cap: r * 2.5 })) }
        const q = (u, v, hh) => m(u, v, hh + z + 0.2), cut = z + 0.2, a = l - (end ? cut : 0), c0 = end ? -a : k ? -l : -l + cut, c1 = end ? a : k ? l - cut : l; K.beam(b, q, c0, c1, y + h, bm, { plain: true, out: 0.3, step: 9, frieze: f ? tone : YELLOW }); pane(b, (u, v, hh) => m(u, y + h, v), -l, l, 0, cut, 0, IVORY); if (!f) { const e = m; b.quad(e(-l, y + h + bm, cut), e(l, y + h + bm, cut), e(l, y + h + bm, 0), e(-l, y + h + bm, 0), S.shade) }
      }
    })
    // the statue at the end: the emperor below, a goddess of wisdom above
    const f = faceTo(L.x1, CZ, -pi / 2); for (const [y0, y1, c] of [[pod, t1 - 0.2, tone], [g2, t2 - 0.1, RED]]) { pane(b, f, -1.35, 1.35, y0, y1, -0.4, c); reveal(b, f, [-1.35, 1.35, y0, y1], 0.4, IVORY) }
    on(b, f, 0, pod, 0.45, () => { b.box(0, 0, 0, 1.3, 0.5, 1.0, IVORY); b.at(0, 0.5, 0, () => figure(b, s > 0 ? 'general' : 'toga', { stone: WHITE, robe: WHITE, cloak: 0x9a5a78, metal: GILT, spear: s > 0 }), 0, 2.75) }); on(b, f, 0, g2, 0.2, () => { b.box(0, 0, 0, 0.9, 0.2, 0.7, IVORY); b.at(0, 0.2, 0, () => { figure(b, 'lady', { stone: WHITE, robe: IVORY, cloak: tone, fine: 0, spear: false }); b.limb([-0.27, 0, 0.14], [-0.27, 1.12, 0.14], 0.013, 0.01, GILT, 3); b.at(0, 1.0, 0, () => b.lathe([[0.07, -0.05], [0.06, 0.05], [0, 0.09]], 6, GILT)) }, 0, 2.25) })
    // the wall over the entrance, with its windows; the painted vault
    const c = faceTo(L.x0, CZ, pi / 2), win = [-3.3, 0, 3.3].map((u) => [u - 0.85, u + 0.85, 7.6, 9.8]); K.veneer(b, c, -w, w, [[F, F + 1.4, tone], [F + 1.4, up + 0.2, 'pavonazzetto']], { holes: [[-L.open, L.open, 0, F + L.high], ...win], du: 4, much: 0.3 }); for (const q of win) reveal(b, c, q, 0.42, IVORY); K.framed(b, c, -L.open - 0.1, L.open + 0.1, F + L.high + 0.12, F + L.high + 0.5, YELLOW, IVORY, { t: 0.08, h: 0.03 })
    const rise = 1.75, n = 8, vy = (t) => up + 0.02 + rise * sin(pi * t), vz = (t) => CZ + w - 2 * w * t, nx2 = 7
    for (let i = 0; i < n; i++) for (let j = 0; j < nx2; j++) { const a = L.x0 + (2 * hx * j) / nx2, e = a + (2 * hx) / nx2, p = i / n, q = (i + 1) / n, pt = (x, t, o = 0) => [x, vy(t) - o, vz(t)]; b.quad(pt(e, p), pt(a, p), pt(a, q), pt(e, q), (i + j) % 2 ? dim(IVORY, 0.94) : tone, 0.95, 0.95, 0.95, 0.95); const m1 = (a + e) / 2, t = (p + q) / 2, g = 0.34, d = 0.034; b.quad(pt(m1 + g, t, 0.07), pt(m1, t - d, 0.07), pt(m1 - g, t, 0.07), pt(m1, t + d, 0.07), GILT) }
    for (const x of [L.x0, L.x1]) for (let i = 0; i < n; i++) { const p = [[x, up, vz(i / n)], [x, up, vz((i + 1) / n)], [x, vy((i + 1) / n), vz((i + 1) / n)], [x, vy(i / n), vz(i / n)]]; b.quad(...(x === L.x0 ? p.map((q) => [q[0] + 0.01, q[1], q[2]]) : p.map((q) => [q[0] - 0.01, q[1], q[2]]).reverse()), IVORY) }
    // bronze screens beside the way in
    for (const k of SIDES) { const m = faceTo(11.9, CZ + k * 2.48, pi / 2); b.both(() => { for (const u of [-0.55, -0.18, 0.18, 0.55]) pane(b, m, u - 0.03, u + 0.03, F, F + 2.6, 0, S.bronze); for (const y of [0.1, 1.3, 2.55]) pane(b, m, -0.6, 0.6, F + y, F + y + 0.08, 0.01, GILT) }) }
    // two reading tables with stools
    readers.forEach(([x, z, tw, d, h], i) => b.at(x, F, z, () => { for (const k of SIDES) b.box(0, 0, k * (d / 2 - 0.25), tw * 0.7, h - 0.1, 0.12, COL.wood, 'fblr'); b.box(0, h - 0.1, 0, tw, 0.1, d, 0x9a5a38, 'fblrtd'); for (const [u, v, r] of [[-0.2, -0.6, 0.1], [0.15, 0.3, -0.12]]) b.at(u, h + 0.005, v, () => { slab(b, -0.22, 0.22, -0.28, 0.28, 0.012, 0xf0dfb8); for (const k of SIDES) b.limb([-0.24, 0.045, k * 0.3], [0.24, 0.045, k * 0.3], 0.045, 0.045, 0xe6cf9c, 5); for (let q = 0; q < 4; q++) slab(b, -0.17, 0.16 - (q % 2) * 0.05, -0.2 + q * 0.1, -0.17 + q * 0.1, 0.03, 0x6a4030) }, r); b.at(0, h, i ? -0.1 : 0.85, () => { b.lathe([[0.1, 0], [0.03, 0.05], [0.03, 0.4], [0.1, 0.45], [0, 0.47]], 5, S.bronze); b.lit(1.5, () => b.at(0.05, 0.46, 0, () => b.lathe([[0.04, 0], [0.05, 0.06], [0, 0.18]], 4, [COL.ember, COL.flame]))) }) }))
  })
  readers.forEach(([x, z, , , h], i) => lamp(b, s * x, F + h + 0.62, z + (i ? -0.1 : 0.85), 4.5, 0.6)); lamp(b, s * 19, 7.4, CZ, 5, 0); lamp(b, s * 24.3, F + 3.6, CZ, 3, 0)
}
function cupboard(b, m, a, c, y0, y1, kind, tone) { // a cupboard let into the wall: shelves of scrolls behind wooden doors, some of them open
  const u = (a + c) / 2, deep = 0.34; pane(b, m, a, c, y0, y1, -deep, 0x5a3324); reveal(b, m, [a, c, y0, y1], deep, 0x8d5636)
  for (const s of SIDES) pane(b, m, u + s * (c - a) / 2 + (s > 0 ? 0 : -0.1), u + s * (c - a) / 2 + (s > 0 ? 0.1 : 0), y0 - 0.1, y1 + 0.1, 0.035, WHITE); pane(b, m, a, c, y1, y1 + 0.12, 0.035, WHITE); pane(b, m, a, c, y0 - 0.12, y0, 0.035, WHITE)
  if (kind === 1) { pane(b, m, a, c, y0, y1, -0.06, 0x9a5a38); pane(b, m, u - 0.02, u + 0.02, y0, y1, -0.03, 0x4a2a1c); for (const s of SIDES) for (const [v0, v1] of [[0.08, 0.45], [0.53, 0.92]]) pane(b, m, u + s * 0.28 - 0.17, u + s * 0.28 + 0.17, y0 + (y1 - y0) * v0, y0 + (y1 - y0) * v1, -0.03, 0xb9743f); return }
  const n = 4, h = (y1 - y0) / n; for (let i = 0; i < n; i++) { if (i) b.quad(m(a, y0 + i * h, -0.08), m(c, y0 + i * h, -0.08), m(c, y0 + i * h + 0.05, -0.08), m(a, y0 + i * h + 0.05, -0.08), 0x9a5a38); const w = (c - a - 0.1) / 4; for (let j = 0; j < 4; j++) { if ((i * 3 + j + kind) % 5 === 4) continue; const x = a + 0.05 + (j + 0.5) * w, y = y0 + i * h + 0.06, g = w * 0.44, C2 = [0xf0dfb8, 0xe0c790, 0xf0dfb8, 0xc65a40][(i + j * 2 + kind) % 4]; shape(b, m, [[x - g, y], [x + g, y], [x + g, y + g * 1.7], [x - g, y + g * 1.7]], C2, -0.12); if (j % 2 === 0) shape(b, m, [[x - g * 0.3, y + g * 0.6], [x + g * 0.3, y + g * 0.6], [x + g * 0.3, y + g * 1.15], [x - g * 0.3, y + g * 1.15]], 0x6a4030, -0.09); if (j % 2 && kind !== 3) shape(b, m, [[x - g * 0.8, y + g * 1.7], [x + g * 0.8, y + g * 1.7], [x + g * 0.5, y + g * 2.9], [x - g * 0.5, y + g * 2.9]], dim(C2, 0.9), -0.13) } }
}

// ------------------------------------------------------------------------------------------------------------ closed doors, and the painted sun
function shut(b) {
  const leaf = (m, a, c, y0, y1) => { pane(b, m, a, c, y0, y1, 0, 0x7a4a30); const u = (a + c) / 2; pane(b, m, u - 0.03, u + 0.03, y0, y1, 0.03, 0x3f241a); for (const s of SIDES) for (const [p, q] of [[0.06, 0.34], [0.4, 0.66], [0.72, 0.94]]) pane(b, m, u + s * (c - a) * 0.25 - (c - a) * 0.17, u + s * (c - a) * 0.25 + (c - a) * 0.17, y0 + (y1 - y0) * p, y0 + (y1 - y0) * q, 0.035, 0xb27a3c) }
  const f = faceTo(0, 13.62), r = faceTo(0, -18.25, pi); for (const k of [0, 1, 2]) { const c = (k - 1) * 3.334, a = k === 0 ? -5 : c - 1.36, e = k === 2 ? 5 : c + 1.36; leaf(f, k === 0 ? -5 : a, k === 2 ? 5 : e, F, F + D.midHigh) } for (const s of SIDES) pane(b, f, s * 1.667 - 0.32, s * 1.667 + 0.32, F, F + D.midHigh, 0, IVORY)
  for (const q of frontHoles) if (q[1] - q[0] < 6) leaf(f, q[0], q[1], F, q[3]); for (const q of backHoles) leaf(r, q[0], q[1], abs(q[0] + q[1]) > 40 ? F - 0.35 : F, q[3])
  leaf(faceTo(0, -34.6, pi), -CT.gate, CT.gate, F, F + CT.gateHigh); for (const s of SIDES) { const m = faceTo(s * 12.2, CZ, (-s * pi) / 2); for (const [a, c] of [[-3.1, -1.6], [-1.6, 1.6], [1.6, 3.1]]) leaf(m, a, c, F, F + L.high) }
  // panes behind the windows, so that nobody looks into an empty hall
  for (const [m, l, side] of four(R.x, R.z0, R.z1, 0, true)) for (const w of galleryWin(side)) pane(b, m, ...w, 0, 0x5b4a44); for (const [m, l, side] of four(N.x, N.z0, N.z1, 0, true)) for (const w of highWin(side)) pane(b, m, ...w, 0, 0x5b4a44)
  for (const s of SIDES) { mirror(b, s, () => { const h = A.r + 0.35, U = (pi / 2) * 12.8, arc = arcOut(A.x, MID, 12.8, pi / 2); for (let i = 0; i < 9; i++) { const u = -U + ((i + 0.5) * 2 * U) / 9; pane(b, arc, u - 0.75, u + 0.75, 8.7, 10.1, h - 12.8, 0x5b4a44) } }); const m = faceTo(s * 12.1, CZ, (-s * pi) / 2); for (const u of [-3.3, 0, 3.3]) pane(b, m, u - 0.85, u + 0.85, 7.6, 9.8, 0, 0x5b4a44) }
}
// Five windows high in the south-west gable let the afternoon sun into the nave; it lands 11 metres further on.
const SUN = [106.8, -142, 14.8], landing = (z, y, x = -N.x) => { const t = (y - F) / 142; return [x + 106.8 * t, z + 14.8 * t] }
const rays = range(5).map((i) => { const z = MID + (i - 2) * 3; return [[z - 0.72, 14.35], [z + 0.72, 14.35], [z + 0.72, 15.4], [z - 0.72, 15.4]].map(([a, y]) => [[-N.x, y, a], (() => { const [x, k] = landing(a, y); return [x, F + 0.035, k] })()]) })
function sunlight(b) { for (const r of rays) { const p = r.map((q) => q[1]); b.quad(p[3], p[2], p[1], p[0], 0xffedbe); b.quad(p[0], p[1], p[2], p[3], 0xffedbe) } }
function shafts(b) { for (const k of [1, 2, 3]) { const r = rays[k], mix2 = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), a = r[3], c = r[2], n = mix2(a[0], c[0], 0.2), m = mix2(a[0], c[0], 0.8), o = mix2(a[1], c[1], 0.2), p = mix2(a[1], c[1], 0.8); b.quad(n, m, mix2(m, p, 0.5), mix2(n, o, 0.5), [0.026, 0.022, 0.014], 1, 1, 0.55, 0.55); b.quad(mix2(n, o, 0.5), mix2(m, p, 0.5), p, o, [0.026, 0.022, 0.014], 0.55, 0.55, 0, 0) } } // three faint sheets, gone before they reach the floor

export default {
  id: 'ulpia', kind: 'grand', name: 'Basilica Ulpia', sub: 'With Trajan’s Column and libraries, as it stood by AD 125', notes: [
    { kind: 'known', text: 'The biggest hall in Rome was opened in AD 112, the Column behind it in 113. War booty from Dacia, today’s Romania, paid for them. In 49 BC none of this stood.' },
    { kind: 'likely', text: 'This is a combined picture of the years 113 to 125. The libraries and the northern court were probably finished only about 125, and an earlier colonnade there was taken down.' },
    { kind: 'known', text: 'Real size: about 170 by 60 metres. We show 112 columns of grey Egyptian granite on the ground floor: 96 in two rings, and 16 before the round ends.' },
    { kind: 'likely', text: 'The five yellow steps, three porches, prisoners between heaps of arms, and chariots come from fragments and coins. How many openings were doors is debated.' },
    { kind: 'guessed', text: 'You look up into open roof timbers. A flat ceiling hiding them is just as likely. Whether there was a third storey nobody can prove.' },
    { kind: 'known', text: 'The Column is a 30 metre shaft of white marble, wound 23 times by a carved band 200 metres long with 2,662 people in 155 scenes. Trajan appears nearly sixty times.' },
    { kind: 'likely', text: 'Twenty scenes stand at their real height and side: the river at the foot, Victory half-way, the great bridge above her, the king’s end near the top. Between them, plain marching and building.' },
    { kind: 'known', text: 'The real carving is harsher than ours, with cut-off heads and prisoners in pain. We show Dacians carrying their dead, families leaving, and the last herds driven from their land.' },
    { kind: 'guessed', text: 'The colours on the Column are invented. Whether any old paint survives on it is disputed. The red rope at its door is ours too: about twelve people fit on the balcony.' },
    { kind: 'known', text: 'Trajan died in 117. His ashes were put in a golden urn in the Column’s base. The statue on top was lost; Saint Peter has stood there since 1587.' },
    { kind: 'likely', text: 'Two halls beside the Column had niches for cupboards, and are usually called the libraries. Which was the Greek one is a guess; they may also have held state papers.' },
    { kind: 'guessed', text: 'The northern porch follows the city’s archaeologists; others doubt it. Cupboard doors, statues, furniture, lamps, wall colours and who sat in which round end are guesses.' },
  ],
  pieces: {
    shell: { w: 107.5, d: 38, h: 20.5, versions: ['near', 'far'], cell: 0.42, reach: 8, draw: shell },
    porches: { w: 78, d: 6, h: 17, versions: ['near', 'far'], cell: 0.3, reach: 9, draw: porches },
    column: { w: 4.1, d: 4.1, h: 26.7, versions: ['near', 'far'], cell: 0.16, reach: 7, strength: 0.7, draw: theColumn },
    court: { w: 62.8, d: 38, h: 15, versions: ['near', 'far'], cell: 0.34, reach: 9, draw: court },
    hall: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.75, draw: hall },
    ends: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.8, draw: ends },
    'library-greek': { versions: ['near'], cell: 0.24, reach: 11, strength: 0.75, draw: (b) => library(b, -1) },
    'library-latin': { versions: ['near'], cell: 0.24, reach: 11, strength: 0.75, draw: (b) => library(b, 1) },
    shut: { versions: ['near'], cell: 0.42, draw: shut },
    sunlight: { versions: ['near'], strength: 0.001, draw: sunlight }, shafts: { versions: ['near'], strength: 0.001, draw: shafts },
  },
}
