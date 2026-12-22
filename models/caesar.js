// The Forum of Caesar with the temple of Venus Genetrix, about AD 113. Outside: `temple`, `court` (square, front columns, roofs, end walls, the horse, the yard), `side` (the two storeys over the shops,
// the half-round latrine, the bankers' hall from outside) and `wall-trajan`. Seen from within: `halls` (walks, shops, bankers' hall), `cella`. All measures come from D in gallery/plan/caesar.js.
import { gable, brazier, garland, hanging } from '../kit/kit.js'
import { C, P, dim, mix, oldFace, casement } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, frontZ, frontX, shopZ, bayZ, templeCols, frontCols, innerCols, wallCols, walls, things, inShop, hallThings } from '../gallery/plan/caesar.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, asin, max, min, round } = Math
const { STONE: S, range, faceTo, arcIn, arcOut, under, on, pane, skin, lamp, bar, column, orderOf } = K
const A = D.ax, F = D.floor, TOP = F + D.order, BEAM = TOP + D.beam, TOP2 = BEAM + D.order2, POD = D.pod, TER = D.terrace, HIGH = POD + D.height, SIDES = [1, -1], near = (b) => b.level === 2
const ROSE = 0xcb6a5e, DEEP = 0xa8483f, SEA = 0x6fae9f, MYRTLE = 0x5f8250, BLUSH = 0xe3a293, PORTA = 0xcf8a78, MIST = 0xb5d3c6, WHITE = S.luna, WARM = dim(S.luna, 0.93), BRICK = 0xc87f56, TUFA = 0xb08a58, TRAV = S.travertine, BRONZE = 0x7a5630, DARK = 0x4a2c20
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], PALE = [S.luna, dim(S.luna, 0.94), S.ivory, dim(S.ivory, 0.95)]
const mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
const axis = (b, fn) => b.at(A, 0, 0, fn)
const ribs = (b, map, len, o = {}) => { // two rows of tiles, the upper lapping over the lower
  const part = (p, q, lift) => K.ribRoof(b, (u, t, h) => map(u, p + (q - p) * t, h + lift), len, { pitch: 2.4, rows: 1, rib: 0.42, high: 0.17, ...o })
  if (b.level < 2) return part(0, 1, 0)
  part(0, 0.54, 0); part(0.48, 1, 0.07)
}
// A tube through a row of points with one ring at each joint, so that nothing gapes at an elbow. r: a radius for each point.
function tube(b, pts, r, color, n = 7, caps = true) {
  const sub = (a, c) => a.map((v, k) => v - c[k]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }, cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]
  let side = null; const rings = pts.map((p, i) => { const d = unit(sub(pts[min(i + 1, pts.length - 1)], pts[max(i - 1, 0)])); if (!side) side = unit(cross(d, abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])); const dot = side[0] * d[0] + side[1] * d[1] + side[2] * d[2]; side = unit(side.map((v, k) => v - d[k] * dot)); const up = cross(d, side); return range(n).map((j) => { const a = (j * tau) / n; return p.map((v, k) => v + (side[k] * cos(a) + up[k] * sin(a)) * r[i]) }) })
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) b.quad(rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j], color)
  if (caps) for (const [i, f] of [[0, 1], [pts.length - 1, 0]]) for (let j = 0; j < n; j++) { const q = [pts[i], rings[i][(j + 1) % n], rings[i][j]]; b.tri(...(f ? q : [q[0], q[2], q[1]]), color) }
}
// A low wreath of laurel lying round a head: r its half width, h its height.
const laurel = (b, r, h, c = S.gilt) => { b.lathe([[r, -h / 2, 0.8], [r * 1.12, 0], [r * 1.02, h / 2], [r * 0.8, h * 0.6]], 9, c); for (let i = 0; i < 8; i++) { const a = 0.45 + (i * (tau - 0.9)) / 7; b.at(0, 0, 0, () => b.both(() => b.quad([-r * 0.2, -h * 0.3, r * 1.12], [r * 0.12, -h * 0.55, r * 1.17], [r * 0.34, h * 0.35, r * 1.2], [0, h * 0.5, r * 1.14], dim(c, i % 2 ? 0.86 : 1))), a) } }
// Leafy scrolls along a frieze: in every bend a curl, a flower and four leaves (acanthus), or a stem with vine leaves and grapes.
function leafy(b, map, u0, u1, v, h, { grapes = false, color = WHITE, flower = S.gilt, bend = h * 1.5, thick = 0.075 } = {}) {
  const n = max(1, round((u1 - u0) / bend)), w = (u1 - u0) / n, t = h * thick
  if (!b.level) return
  if (!near(b)) { for (let i = 0; i < n; i += 2) pane(b, map, u0 + (i + 0.2) * w, u0 + (i + 1.2) * w, v + h * 0.35, v + h * 0.65, 0.02, color); return }
  for (let i = 0; i < n; i++) {
    const c = [u0 + (i + 0.5) * w, v + h * 0.5], up = i % 2 ? -1 : 1
    if (grapes) { // the stem swings from side to side
      const S1 = 4, y = (q) => v + h * (0.5 + 0.3 * sin((i + q) * pi)); for (let j = 0; j < S1; j++) { const a = j / S1, e = (j + 1) / S1; b.quad(map(u0 + (i + a) * w, y(a) - t, 0.03), map(u0 + (i + e) * w, y(e) - t, 0.03), map(u0 + (i + e) * w, y(e) + t, 0.03), map(u0 + (i + a) * w, y(a) + t, 0.03), color) }
      const o = i % 2 ? 0.74 : 0.26, k = h * 0.24; carved(b, map, c[0], v + h * o, [[-1, -0.2], [-0.35, -0.9], [0.4, -0.8], [1, 0], [0.45, 0.85], [-0.4, 0.8]].map(([x, z]) => [x * k, z * k]), color, 0.08); if (i % 2) for (const [x, z] of [[-0.1, 0.1], [0.12, 0], [0, -0.14]]) carved(b, map, c[0] + x * h + w * 0.4, v + h * (0.42 + z), HEAD(h * 0.085), flower, 0.09)
    } else { // a running stem; from it a curl winds in round a flower, with broad leaves along the outside
      const y = (q) => v + h * (0.5 - 0.4 * cos((i + q) * pi)), T = t * 1.15; for (let j = 0; j < 5; j++) { const a = j / 5, e = (j + 1) / 5; b.quad(map(u0 + (i + a) * w, y(a) - T, 0.03), map(u0 + (i + e) * w, y(e) - T, 0.03), map(u0 + (i + e) * w, y(e) + T, 0.03), map(u0 + (i + a) * w, y(a) + T, 0.03), color) }
      c[0] = u0 + (i + 0.94) * w; c[1] = v + h * (0.5 - 0.14 * up); const q = (x, z) => [c[0] + x * h, c[1] + z * h * up] // the open side of the bend
      const ring = range(7).map((k) => { const a = pi * (0.82 - 0.27 * k), z = 0.27 - 0.018 * k; return [cos(a) * z, sin(a) * z] }); for (let k = 0; k < 6; k++) { const [a, e] = [ring[k], ring[k + 1]], g = 0.76, z = [q(a[0] * g, a[1] * g), q(e[0] * g, e[1] * g), q(...e), q(...a)].map((o) => map(o[0], o[1], 0.036)); b.quad(...(up > 0 ? z.reverse() : z), color) }
      const leafAt = (x, z, dx, dz, l) => { const g = l * 0.42, pts = [[x, z], [x + dx * l * 0.5 + dz * g, z + dz * l * 0.5 - dx * g], [x + dx * l, z + dz * l], [x + dx * l * 0.5 - dz * g, z + dz * l * 0.5 + dx * g]].map(([o, k]) => [o * h, k * h * up]); carved(b, map, c[0], c[1], up > 0 ? pts : pts.reverse(), color, 0.08) }
      leafAt(0.18, -0.2, 0.75, -0.3, 0.42); leafAt(-0.16, -0.22, -0.8, -0.15, 0.4); leafAt(0.27, 0.05, 0.9, 0.4, 0.32); carved(b, map, c[0], c[1], HEAD(h * 0.13), flower, 0.1) }
  }
}

// ------------------------------------------------------------------------------------------------------------ carved cupids, bulls and candlesticks
function carved(b, map, u, v, pts, c = WHITE, out = 0.09) { // a raised shape: a fan of facets round its middle
  const m = pts.reduce((q, p) => [q[0] + p[0] / pts.length, q[1] + p[1] / pts.length], [0, 0]), at = (p, h) => map(u + p[0], v + p[1], h)
  for (let i = 0; i < pts.length; i++) b.tri(at(pts[i], 0.035), at(pts[(i + 1) % pts.length], 0.035), at(m, out), c, 0.78, 0.78, 1.05)
}
const HEAD = (k) => [[0, -1.1], [0.85, -0.5], [0.8, 0.6], [0, 1.1], [-0.8, 0.6], [-0.85, -0.5]].map(([x, y]) => [x * k, y * k])
const shape = (dir, h) => (pts) => { const q = pts.map((p) => [p[0] * dir * h, p[1] * h]); return dir > 0 ? q : q.reverse() }
function cupid(b, map, u, v, h, dir = 1, hold = 'hand') {
  const k = shape(dir, h), c = (x, y, pts, col = WHITE, o = 0.1) => carved(b, map, u + x * dir * h, v + y * h, k(pts), col, o * h + 0.03)
  c(0, 0, [[-0.42, 0.98], [-0.5, 0.62], [-0.1, 0.5], [-0.06, 0.72]], S.ivory, 0.05) // wing
  c(0, 0, [[-0.2, 0], [-0.06, 0], [0.06, 0.42], [-0.1, 0.44]]); c(0, 0, [[0.1, 0], [0.26, 0.02], [0.12, 0.42], [-0.02, 0.42]])
  c(0, 0, [[-0.13, 0.36], [0.12, 0.36], [0.15, 0.72], [-0.13, 0.74]], WHITE, 0.15); c(0.03, 0.86, HEAD(0.125), WHITE, 0.15)
  c(0, 0, hold === 'up' ? [[0.1, 0.62], [0.36, 0.86], [0.32, 0.95], [0.08, 0.72]] : [[0.1, 0.58], [0.4, 0.56], [0.4, 0.66], [0.1, 0.72]], WHITE, 0.13)
  if (hold === 'shield') c(0.48, 0.5, range(6).map((i) => [cos((i * tau) / 6) * 0.2, sin((i * tau) / 6) * 0.2]), S.gilt, 0.12)
  if (hold === 'quiver') c(0.42, 0.3, [[-0.06, 0], [0.06, 0], [0.09, 0.5], [-0.05, 0.5]], S.gilt, 0.12)
  if (hold === 'cup') { c(0.46, 0.56, [[-0.05, 0], [0.05, 0], [0.14, 0.24], [-0.14, 0.24]], S.gilt, 0.12) }
}
function bull(b, map, u, v, h, dir) { const k = shape(dir, h), c = (pts, o = 0.12, col = S.ivory) => carved(b, map, u, v, k(pts), col, o * h + 0.03); c([[-0.75, 0], [0.5, 0], [0.62, 0.3], [0.4, 0.58], [-0.6, 0.52], [-0.82, 0.25]], 0.2); c([[0.42, 0.36], [0.72, 0.5], [0.95, 0.42], [0.86, 0.72], [0.55, 0.8]], 0.2); c([[0.66, 0.76], [0.8, 0.74], [0.92, 0.98]], 0.1, S.gilt) }
function relief(b, map, u, v, w, h, what) { // a framed panel w by h: a pair of cupids with bulls, or one swinging a garland to the next
  K.framed(b, map, u - w / 2, u + w / 2, v, v + h, S.ivory, ROSE, { t: 0.09, h: 0.035 })
  if (!near(b)) return
  const y = v + 0.1, H = h - 0.24, m = (p, q, o) => map(p, q, o + 0.03)
  if (what === 'bulls') { for (const s of SIDES) { bull(b, m, u + s * w * 0.27, y, H * 0.62, -s); cupid(b, m, u + s * w * 0.2, y + H * 0.1, H * 0.86, -s, 'up') } carved(b, m, u, y, [[-0.09, 0], [0.09, 0], [0.04, H * 0.5], [0.13, H * 0.86], [-0.13, H * 0.86], [-0.04, H * 0.5]], S.gilt, 0.1) }
  else { for (const s of SIDES) cupid(b, m, u + s * w * 0.32, y, H, -s, 'up'); const n = 7, X = (i) => u - w * 0.2 + (w * 0.4 * i) / n, Y = (i) => y + H * (0.86 - 1.7 * (i / n) * (1 - i / n)); for (let i = 0; i < n; i++) carved(b, m, (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2, [[-0.1, -0.1], [0.1, -0.1], [0.1, 0.1], [-0.1, 0.1]], [MYRTLE, S.gilt, DEEP][i % 3], 0.13) }
}

// ------------------------------------------------------------------------------------------------------------ the temple
const rail = (b, m, u0, u1) => { // a low bronze rail
  if (!near(b)) return
  const n = max(1, round((u1 - u0) / 1.6)); for (let i = 0; i <= n; i++) { const p = m(u0 + ((u1 - u0) * i) / n, 0, 0); b.box(p[0], p[1], p[2], 0.09, 0.95, 0.09, BRONZE, 'fblrt') }
  for (const v of [0.45, 0.88]) for (const h of [-0.03]) { b.both(() => pane(b, m, u0, u1, v, v + 0.08, h + 0.03, BRONZE)); b.both(() => b.quad(m(u0, v + 0.08, -0.03), m(u1, v + 0.08, -0.03), m(u1, v + 0.08, 0.04), m(u0, v + 0.08, 0.04), S.gilt)) }
}
function temple(b) { axis(b, () => shrine(b)); for (const s of SIDES) { lamp(b, A + s * 2.6, POD + 3.1, D.cellaFront + 0.75, 5.5, 0.9); lamp(b, A + s * 8.6, TER + 1.7, D.front - 1.0, 6, 1.1); if (near(b)) b.at(A + s * 2.6, POD, D.cellaFront + 0.75, () => K.lampStand(b, 2.6)) } }
function shrine(b) {
  const L = b.level, X = 3.5 * D.gap + 0.46, zf = D.row + 0.46, zb = -38.4, W = D.wide, sd = D.side
  const plinth = (m, u0, u1, y0, y1) => K.veneer(b, m, u0, u1, [[y0, y0 + 0.3, S.ivory, 0.09], [y0 + 0.3, y1 - 0.26, WHITE], [y1 - 0.26, y1, S.ivory, 0.1]], { du: 2.4 })
  // the sheer front: a platform as high as a man, with no way up to be seen
  const front = faceTo(0, D.front)
  plinth(front, -W, W, 0, TER)
  if (near(b)) for (const [u, w] of [[-3.6, 3.0], [0, 3.4], [3.6, 3.0]]) { K.framed(b, front, u - w / 2, u + w / 2, 0.55, TER - 0.5, S.shade, WHITE, { t: 0.08, h: 0.03 }) }
  for (const s of SIDES) mirror(b, s, () => {
    // outer cheek of the hidden stairs, then the closed platform behind them
    const l0 = (D.front - D.stairFoot) / 2, m = faceTo(W, (D.front + D.stairFoot) / 2, pi / 2)
    plinth(m, -l0, l0, 0, TER)
    if (L) { pane(b, faceTo(W - D.cheek, (D.up + D.stairFoot) / 2, -pi / 2), -(D.up - D.stairFoot) / 2, (D.up - D.stairFoot) / 2, 0, TER, 0, S.ivory); pane(b, faceTo(W - D.cheek / 2, D.stairFoot, pi), -D.cheek / 2, D.cheek / 2, 0, TER, 0, S.ivory); K.slab(b, W - D.cheek, W, D.stairFoot, D.up, TER, S.ivory) }
    const l1 = (D.closed - D.blockBack) / 2; plinth(faceTo(W, (D.closed + D.blockBack) / 2, pi / 2), -l1, l1, 0, POD); plinth(faceTo((W + sd) / 2, D.closed), -(W - sd) / 2, (W - sd) / 2, 0, POD); K.slab(b, sd, W, D.blockBack, D.closed, POD - (L ? 0 : 0.01), S.ivory)
    // podium wall over the stairs, and the block that ends the front steps
    const l2 = (D.stepFrom - D.closed) / 2; plinth(faceTo(sd, (D.stepFrom + D.closed) / 2, pi / 2), -l2, l2, 0, POD)
    const z1 = -18.15, bw = sd - D.stepHalf, bm = (sd + D.stepHalf) / 2
    b.box(bm, TER, (z1 + D.stepFrom) / 2, bw, POD - TER - 0.2, z1 - D.stepFrom, WHITE, 'flr'); b.box(bm, POD - 0.2, (z1 + D.stepFrom) / 2 + 0.03, bw + 0.12, 0.2, z1 - D.stepFrom + 0.06, S.ivory, 'flrt')
    if (near(b)) b.at(bm, POD, z1 + 1.0 - 1.9, () => brazier(b, 0.8))
    // the stairs, turned away from the court
    if (!L) { b.quad([sd, 0, D.stairFoot], [sd, TER, D.up], [W, TER, D.up], [W, 0, D.stairFoot], S.shade); return }
    let y = 0; const w0 = sd, w1 = W - D.cheek, flight = (z, n) => { for (let i = 0; i < n; i++) { const q = z + i * D.tread; b.quad([w1, y, q], [w0, y, q], [w0, y + D.step, q], [w1, y + D.step, q], dim(S.ivory, 0.8)); y += D.step; K.slab(b, w0, w1, q, q + D.tread, y, b.jit(WHITE, 0.03)) } }
    flight(D.stairFoot, 6); K.slab(b, w0, w1, D.landing[0], D.landing[1], y, S.ivory); flight(D.landing[1], 7)
    K.slab(b, w0, w1, D.landing[1] + 7 * D.tread, z1, TER, WHITE)
  })
  K.slab(b, -W, W, z1f, D.front, TER, WHITE)
  if (near(b)) { for (let i = -4; i < 5; i++) K.slab(b, i * 1.94 - 0.03, i * 1.94 + 0.03, z1f + 0.1, D.front - 0.1, TER + 0.012, S.shade) }
  b.at(0, TER, 0, () => { rail(b, faceTo(0, D.front - 0.12), -W + 0.15, W - 0.15); for (const s of SIDES) rail(b, faceTo(s * (W - 0.15), (D.front + D.stairFoot) / 2 - 0.06, (s * pi) / 2), -(D.front - D.stairFoot) / 2 + 0.1, (D.front - D.stairFoot) / 2 - 0.1) })
  // nine steps across the front
  const st = D.stepHalf
  if (L) for (let i = 0; i < D.steps; i++) { const y = POD - D.step * (i + 1), z = D.stepFrom + D.run * i, n = near(b) ? 4 : 1; for (let k = 0; k < n; k++) { const a = -st + (2 * st * k) / n, c = a + (2 * st) / n, col = b.jit(WHITE, 0.03); b.quad([a, y, z], [c, y, z], [c, y + D.step, z], [a, y + D.step, z], dim(S.ivory, 0.82)); if (i < D.steps - 1) b.quad([a, y, z + D.run], [c, y, z + D.run], [c, y, z], [a, y, z], col) } }
  else b.quad([-st, TER, -18.0], [st, TER, -18.0], [st, POD, D.stepFrom], [-st, POD, D.stepFrom], dim(S.ivory, 0.88))
  // Caesar's ivory chair
  if (near(b)) b.at(D.chair[0], TER, D.chair[1], () => { b.box(0, 0, 0, 1.5, 0.05, 1.3, DEEP, 'fblrt'); for (const e of SIDES) { for (const k of SIDES) b.limb([-0.3 * k, 0.05, e * 0.24], [0.3 * k, 0.6, e * 0.24], 0.05, 0.05, 0xf3e6c8, 4); b.box(0, 0.58, e * 0.27, 0.86, 0.07, 0.07, S.gilt, 'fblrtd') } b.box(0, 0.62, 0, 0.8, 0.1, 0.6, DEEP, 'fblrtd') })
  // porch floor, columns
  if (near(b)) { K.paving(b, { x0: -sd, x1: sd, z0: D.cellaFront, z1: D.stepFrom, y: POD, nx: 10, nz: 5, joint: 0, color: (i, j) => ((i + j) % 2 ? mix(S.pavonazzetto, ROSE, 0.16) : b.jit(WHITE, 0.03)) }); for (const s of SIDES) K.slab(b, s > 0 ? D.cella : -sd, s > 0 ? sd : -D.cella, zb, D.cellaFront, POD, S.ivory) } else K.slab(b, -sd, sd, zb, D.stepFrom, POD, S.ivory)
  const ord = orderOf(D.height, D.columnThick / 2)
  for (const [x, z, f] of templeCols) if (L) b.at(x, POD, z, () => column(b, { ...ord, slim: !f })); else if (f || z > -33) b.at(x, POD, z, () => b.lathe([[0.5, 0], [0.42, D.height - 1.1], [0.72, D.height]], 4, [WHITE, S.ivory], 0, tau, pi / 4))
  // beam: a white acanthus scroll on rose runs round it
  const [p, c] = K.beamProfile(b, HIGH, D.beams, { out: 0.3, frieze: ROSE })
  if (!L) { const m = [[0, HIGH, 0.8], [0.02, HIGH + 0.75], [0.02, HIGH + 1.4], [0.55, HIGH + 1.72, 0.8], [0.58, HIGH + D.beams]]; b.frame(m, -X, X, zb, zf, [WHITE, ROSE, S.ivory, WHITE], 99, 'flr') } else b.frame(p, -X, X, zb, zf, c, 3, 'flr')
  const edges = [[faceTo(0, zf), X], [faceTo(X, (zb + zf) / 2, pi / 2), (zf - zb) / 2], [faceTo(-X, (zb + zf) / 2, -pi / 2), (zf - zb) / 2]]
  for (const [m, l] of edges) { K.teeth(b, m, -l, l, HIGH, D.beams, { teeth: 0.8, out: 0.3 }); scroll(b, m, l, HIGH + 0.37 * D.beams, 0.28 * D.beams) }
  if (L) {
    const i = X - 0.92, zi = zf - 0.92, y = HIGH + 0.45
    pane(b, faceTo(0, zi, pi), -i, i, HIGH, y, 0, S.ivory); pane(b, under(0, HIGH, zf - 0.46), -X, X, -0.46, 0.46, 0, S.shade)
    for (const s of SIDES) mirror(b, s, () => { pane(b, faceTo(i, (zb + zi) / 2, -pi / 2), -(zi - zb) / 2, (zi - zb) / 2, HIGH, y, 0, S.ivory); pane(b, under(X - 0.46, HIGH, (zb + zi) / 2), -0.46, 0.46, -(zi - zb) / 2, (zi - zb) / 2, 0, S.shade) })
    K.coffers(b, under(0, y, 0), -i, i, D.cellaFront, zi, { nu: 8, nv: 3, deep: 0.3, rim: 0.2, back: ROSE }); for (const s of SIDES) K.coffers(b, under(0, y, 0), s > 0 ? D.cella : -i, s > 0 ? i : -D.cella, zb, D.cellaFront, { nu: 1, nv: 7, deep: 0.25, rim: 0.2, back: ROSE })
  }
  // the room from outside: pilasters with panels of cupids between, cut lines like small blocks above
  const cl = D.cella, y2 = HIGH + 0.5, f = faceTo(0, D.cellaFront)
  for (const s of SIDES) mirror(b, s, () => {
    const l = (D.cellaFront - D.wallBack) / 2, m = faceTo(cl, (D.cellaFront + D.wallBack) / 2, pi / 2)
    K.veneer(b, m, -l, l, [[POD, POD + 0.8, S.ivory, 0.07]]); if (near(b)) K.ashlar(b, m, -l, l, POD + 0.8, y2, WHITE, { course: 0.9, block: 2.2, vary: 0.03 }); else pane(b, m, -l, l, POD + 0.8, y2, 0, WHITE)
    if (near(b)) for (let i = 0; i < 5; i++) { on(b, m, -l + 0.45 + i * 2.8, POD, 0, () => K.pilaster(b, { w: 0.62, h: D.height, out: 0.14 })); if (i < 4) relief(b, m, -l + 0.45 + (i + 0.5) * 2.8, POD + 2.2, 1.95, 1.35, 'bulls'), relief(b, m, -l + 0.45 + (i + 0.5) * 2.8, POD + 5.1, 1.95, 1.35, 'garland') }
    // closed at the back, where the hill once stood
    const bw = faceTo((sd + cl) / 2, zb); pane(b, bw, -(sd - cl) / 2, (sd - cl) / 2, POD, y2, 0, S.ivory); if (L) { pane(b, faceTo(sd - 0.02, zb - 0.3, pi / 2), -0.3, 0.3, POD, y2, 0, S.ivory); pane(b, faceTo((sd + cl) / 2, D.wallBack + 0.3, pi), -(sd - cl) / 2, (sd - cl) / 2, POD, HIGH + D.beams, 0, S.ivory) }
  })
  temple2(b, f, y2)
  // apse block with its own low roof
  pane(b, faceTo(0, D.wallBack, pi), -cl, cl, 12, HIGH + 0.5, 0, S.ivory); pane(b, faceTo(0, D.wallBack + 0.3, pi), -cl, cl, HIGH + 0.4, HIGH + D.beams, 0, S.ivory); K.slab(b, -cl, cl, D.wallBack, D.wallBack + 0.3, HIGH + 0.5, S.ivory)
  { const z0 = D.blockBack, z1 = D.wallBack, y = 12.2; b.box(0, y - 0.3, z0 + 0.02, 2 * cl + 0.5, 0.26, 0.1, S.ivory, 'blrtd'); for (const s of SIDES) b.both(() => b.tri([s * (cl + 0.02), y - 0.05, z0], [s * (cl + 0.02), y - 0.05, z1], [s * (cl + 0.02), y + 0.3, z1], S.ivory)); b.box(0, POD, (z0 + z1) / 2, 2 * cl - 0.1, y - POD, z1 - z0, S.ivory, 'blr'); b.quad([-cl - 0.3, y - 0.02, z0], [-cl - 0.3, y + 0.3, z1], [cl + 0.3, y + 0.3, z1], [cl + 0.3, y - 0.02, z0], TILE[1]) }
  // gable
  const y = HIGH + D.beams, sl = D.slope, rake = [[0.2, y - 0.4, 0.6], [0.34, y - 0.36, 0.85], [0.34, y - 0.2, 0.6], [0.66, y - 0.2, 0.8], [0.66, y - 0.02], [0.76, y + 0.09], [0.76, y + 0.17], [0.56, y + 0.19]]
  if (near(b)) gable(b, { X, Z0: zb, Z1: zf, slope: sl, rake, colors: [S.ivory, S.ivory, S.shade, WHITE, WHITE, S.gilt, WHITE], ledge: y, field: ROSE, fieldOut: 0.02, fieldTop: y - 0.4, eave: { y: y - 0.05, inset: 0.74 }, roofY: y + 0.1, cols: 13, rows: 3, back: 3, ridge: 8, shades: PALE, dentil: { out: 0.32, y: y - 0.37, pitch: 0.56, size: 0.2, h: 0.16, color: S.ivory }, steps: 4, cover: 0.34 })
  else {
    const o = 0.74, yr = (q) => y + 0.16 + sl * (X + o - q), z = zf + o, zz = zb - o
    b.tri([-X - 0.2, y, zf + 0.08], [X + 0.2, y, zf + 0.08], [0, yr(0) - 0.38, zf + 0.08], ROSE); b.tri([X, y, zb], [-X, y, zb], [0, yr(0) - 0.38, zb], S.ivory)
    b.box(0, y, zf + 0.1, 1.3, 1.75, 0.2, WHITE, 'f'); for (const s of SIDES) b.box(s * 2.6, y, zf + 0.1, 1.6, 0.85, 0.2, S.ivory, 'f')
    for (const s of SIDES) mirror(b, s, () => { for (let i = 0; i < 2; i++) { const p = z + ((zz - z) * i) / 2, q = z + ((zz - z) * (i + 1)) / 2; b.quad([X + o, yr(X + o), p], [X + o, yr(X + o), q], [0, yr(0), q], [0, yr(0), p], PALE[i]) } b.quad([0, yr(0) - 0.42, z], [X + o, yr(X + o) - 0.3, z], [X + o, yr(X + o), z], [0, yr(0), z], WHITE) })
  }
  if (L) { pediment(b, y, zf + 0.34); const t = y + sl * (X + 0.76) + 0.14; b.at(0, t, zf + 0.42, () => b.palmette(1.5, 1.25, 0.16, S.gilt, 7, true, ROSE)); for (const s of SIDES) b.at(s * (X + 0.32), y + 0.26, zf + 0.42, () => doves(b), 0, 1.5) }
  fountains(b)
}
const z1f = -18.15
const scroll = (b, m, l, v, h) => leafy(b, m, -l, l, v, h, { bend: h * 1.15 })
function temple2(b, f, y2) { // the front of the room: an arched door between pilasters of leaves, cupids flying over it, garlands beside it
  const c = D.cella, h = D.door, sp = POD + D.spring, top = sp + h
  if (!b.level) { pane(b, f, -c, c, POD, y2, 0, WHITE); pane(b, f, -h, h, POD, sp + h * 0.7, 0.06, DARK); return }
  skin(b, f, -c, c, POD, y2, WHITE, { holes: [[-h - 0.7, h + 0.7, POD, top + 0.8]], du: 2, dv: 1.9, vary: 0.03 })
  for (const e of SIDES) skin(b, f, e < 0 ? -h - 0.7 : h, e < 0 ? -h : h + 0.7, POD, sp, S.ivory, { du: 9, dv: 9 })
  K.overArch(b, f, h, sp, h + 0.7, top + 0.8, ROSE, { n: 14 }); K.wedges(b, f, h, 0.42, sp, WHITE, { n: 13, h: 0.12, other: S.ivory }); K.wedges(b, f, h + 0.42, 0.09, sp, S.gilt, { n: 13, h: 0.09 })
  K.archWay(b, f, h, D.spring + POD, 1, S.ivory, ROSE, 10); K.slab(b, -h, h, D.cellaDoor, D.cellaFront, POD + 0.012, S.bardiglio)
  if (!near(b)) return
  for (const e of SIDES) { bar(b, f, e * (h + 0.36), POD, e * (h + 0.36), sp - 0.3, 0.6, 0.1, WHITE); bar(b, f, e * (h + 0.36) - 0.44, sp - 0.14, e * (h + 0.36) + 0.44, sp - 0.14, 0.32, 0.26, S.ivory); leafy(b, (u, v, o) => f(e * (h + 0.36) - v, POD + 0.35 + u, 0.1 + o), 0, sp - POD - 0.95, -0.27, 0.54, { grapes: true, bend: 0.42, color: MYRTLE, flower: 0x7d4a7a, thick: 0.05 }); cupid(b, (u, v, o) => f(u, v, 0.05 + o), e * (h + 0.32), top + 0.02, 0.72, -e, 'up') }
  bar(b, f, -h - 0.85, top + 0.92, h + 0.85, top + 0.92, 0.24, 0.24, S.ivory)
  for (const e of SIDES) { relief(b, f, e * 3.55, POD + 2.9, 2.3, 1.5, 'garland'); K.framed(b, f, e * 3.55 - 1.15, e * 3.55 + 1.15, POD + 0.9, POD + 2.6, S.ivory, WHITE, { t: 0.1 }) }
  for (const e of SIDES) b.at(e * (h - 0.04), POD, D.cellaDoor - 0.02, () => leaf(b, h - 0.1), pi / 2)
}
function leaf(b, w) { // a bronze door leaf reaching along +x from its hinge; its top follows the arch
  const N = 5, H = (x) => D.spring - 0.06 + sqrt(max(0, 1 - ((w - x) / w) ** 2)) * w
  for (let i = 0; i < N; i++) { const p = (w * i) / N, q = (w * (i + 1)) / N; for (const s of SIDES) { const k = [[p, 0.03, s * 0.06], [q, 0.03, s * 0.06], [q, H(q), s * 0.06], [p, H(p), s * 0.06]]; b.quad(...(s > 0 ? k : k.reverse()), BRONZE) } }
  b.quad([w, 0.03, 0.06], [w, 0.03, -0.06], [w, H(w), -0.06], [w, H(w), 0.06], BRONZE)
  for (const s of SIDES) for (const v of [0.3, 1.65, 3.0]) { b.box(w / 2, v, s * 0.08, w - 0.34, 1.15, 0.04, dim(BRONZE, 0.7), s > 0 ? 'flrtd' : 'blrtd'); b.at(w / 2, v + 0.57, s * 0.1, () => b.at(0, 0, 0, () => b.lathe([[0.2, 0], [0.13, 0.06], [0, 0.08]], 8, S.gilt), 0, 1, pi / 2), s > 0 ? 0 : pi) }
}
function doves(b) { for (const s of SIDES) b.at(s * 0.18, 0, s * 0.04, () => { b.blob(0, 0.22, 0, 0.13, 0.15, 0.22, S.gilt, 6); b.blob(0, 0.42, 0.14, 0.08, 0.09, 0.09, S.gilt, 5); b.both(() => b.tri([0, 0.24, -0.1], [0.1, 0.2, -0.46], [-0.1, 0.2, -0.46], S.gilt)) }, -s * 0.7) }
function pediment(b, y, z) { // Venus with the boy on her arm, cupids leading sea creatures: how the gable was filled is not known
  const w = { stone: WHITE, robe: WHITE, cloak: S.ivory, metal: S.gilt, fine: 0 }
  b.at(0, y + 0.02, z, () => { venus(b, 0) }, 0, 1.95)
  for (const s of SIDES) { b.at(s * 1.25, y + 0.02, z, () => winged(b), s * -0.35, 1.05); b.at(s * 2.5, y + 0.02, z, () => dolphin(b), s > 0 ? -pi / 2 : pi / 2, 0.95); b.at(s * 2.45, y + 0.42, z, () => winged(b), s * -0.4, 0.72); b.at(s * 4.0, y + 0.02, z, () => dolphin(b), s > 0 ? -pi / 2 : pi / 2, 0.7); b.at(s * 5.1, y + 0.02, z + 0.02, () => b.lathe([[0.18, 0], [0.24, 0.1], [0, 0.26]], 6, S.gilt)) }
}
function winged(b) { // a small boy with wings, 1 tall
  const c = WHITE; for (const s of SIDES) { b.limb([s * 0.07, 0.42, 0], [s * 0.1, 0, s * 0.05], 0.085, 0.055, c, 4, false); b.both(() => b.tri([s * 0.06, 0.72, -0.08], [s * 0.42, 1.0, -0.22], [s * 0.34, 0.5, -0.18], S.gilt)); b.limb([s * 0.12, 0.7, 0], [s * 0.27, 0.62 + (s > 0 ? 0.2 : 0), 0.16], 0.05, 0.04, c, 4) }
  b.lathe([[0.12, 0.36], [0.15, 0.5], [0.13, 0.72], [0.04, 0.78]], 6, c); b.blob(0, 0.89, 0.01, 0.105, 0.12, 0.11, c, 6); b.at(0, 0.93, -0.02, () => b.lathe([[0.115, -0.05], [0.1, 0.05], [0, 0.11]], 5, dim(c, 0.7)))
}
function dolphin(b, c = WHITE) { // 1 long, swimming along +z, tail curled up
  const p = [[0, 0.2, 0.62], [0, 0.26, 0.42], [0, 0.24, 0.12], [0, 0.2, -0.16], [0, 0.34, -0.42], [0, 0.6, -0.5]], r = [0.05, 0.17, 0.2, 0.15, 0.08, 0.04]
  for (let i = 0; i < 5; i++) b.limb(p[i], p[i + 1], r[i], r[i + 1], i % 2 ? c : dim(c, 0.95), 5, i === 0 || i === 4); b.both(() => { for (const s of SIDES) b.tri([0, 0.56, -0.48], [s * 0.26, 0.78, -0.56], [0, 0.7, -0.42], c); b.tri([0, 0.4, 0.16], [0, 0.58, -0.04], [0, 0.36, -0.1], c) }); for (const s of SIDES) b.box(s * 0.12, 0.31, 0.42, 0.05, 0.05, 0.05, DARK, 'fblrt')
}
function fountains(b) { // three shallow basins, joined by a low bench along the foot of the sheer front
  const f = D.fountain, L = b.level, Z = f.d / 2, X = f.w / 2, t = 0.22, W = 0x4fa3ad
  for (const s of SIDES) { const w = f.us[2] - 2 * X; b.box(s * (X + w / 2), 0, D.front + f.bench / 2, w, 0.4, f.bench, WHITE, 'f'); b.box(s * (X + w / 2), 0.4, D.front + f.bench / 2 + 0.03, w, 0.1, f.bench + 0.06, S.ivory, 'ft'); }
  for (const x of f.us) {
    if (!L) { b.box(x, 0, f.z, f.w, f.high, f.d, S.ivory, 'flr'); K.slab(b, x - X, x + X, f.z - Z, f.z + Z, f.high, W); continue }
    for (const [cx, cz, w, d] of [[0, Z - t / 2, 2 * X, t], [X - t / 2, -t / 2, t, 2 * Z - t], [-X + t / 2, -t / 2, t, 2 * Z - t]]) b.box(x + cx, 0, f.z + cz, w, f.high, d, S.ivory, 'fblrt')
    K.slab(b, x - X + t, x + X - t, f.z - Z, f.z + Z - t, 0.17, W)
    if (!near(b)) continue
    const fall = (z, y, k0) => { const q = (k) => [x, y + 0.75 * k - k0 * k * k, z + 0.5 * k]; b.lit(0.25, () => tube(b, range(5).map((i) => q(i / 4)), [0.04, 0.045, 0.05, 0.06, 0.07], 0xc9ecee, 6)); for (const [r, c, h] of [[0.36, 0x9fd6da, 0.19], [0.22, 0xd8f2f2, 0.208]]) b.at(x, h, z + 0.5, () => b.lathe([[r, 0], [0, 0.004]], 8, c)) }
    if (x) { b.box(x, 0, f.z - 0.5, 0.9, 0.5, 0.9, WHITE, 'flr'); b.box(x, 0.5, f.z - 0.5, 1.0, 0.1, 1.0, S.ivory, 'flrt'); b.at(x, 0.6, f.z - 0.55, () => { dolphin(b, S.gilt); b.at(0, 0.34, -0.02, () => winged(b), 0, 0.8) }, 0, 1.1); fall(f.z + 0.14, 0.86, 1.4) }
    else { b.at(x, 1.25, D.front + 0.06, () => lion(b)); fall(D.front + 0.3, 1.05, 1.6) }
  }
}
function lion(b) { const c = S.gilt; b.at(0, 0, 0, () => b.lathe([[0.34, 0], [0.3, 0.08], [0.17, 0.12]], 10, dim(c, 0.72)), 0, 1, pi / 2); b.blob(0, 0.03, 0.12, 0.18, 0.2, 0.12, c, 8); b.blob(0, -0.07, 0.22, 0.09, 0.07, 0.08, c, 7); for (const s of SIDES) { b.blob(s * 0.15, 0.18, 0.1, 0.05, 0.05, 0.04, c, 5); b.box(s * 0.07, 0.04, 0.225, 0.035, 0.03, 0.03, DARK, 'f') } b.box(0, -0.15, 0.24, 0.09, 0.05, 0.05, DARK, 'f') }
// Venus as Arcesilaus may have shown her: a thin dress slipping from one shoulder, a mantle lifted behind her, an apple in her hand, the boy on her shoulder. 1 tall
function venus(b, fine = 2, robe = 0xf0ded0, cloak = ROSE) {
  if (!b.level) return
  const n = fine ? 24 : 9, st = WHITE, hair = fine ? 0xc79a5a : dim(WHITE, 0.72), sway = (y) => 0.024 * sin(y * 5.4) - 0.006, hill = (d, w) => Math.exp(-(d * d) / (w * w)), turn = (a, c) => { let d = a - c; while (d > pi) d -= tau; while (d < -pi) d += tau; return d }
  // one skin from the hem to the neck: hips, waist, breasts and the bent knee swell out of it
  const R = fine ? [[0.142, 0.012, 0.8], [0.128, 0.05], [0.115, 0.14], [0.112, 0.24], [0.117, 0.34], [0.127, 0.44], [0.126, 0.5], [0.107, 0.56], [0.09, 0.615], [0.094, 0.66], [0.107, 0.7], [0.11, 0.735], [0.112, 0.765], [0.098, 0.79], [0.06, 0.81], [0.036, 0.825], [0.032, 0.88]] : [[0.142, 0.012, 0.8], [0.115, 0.24], [0.126, 0.48], [0.09, 0.615], [0.115, 0.735], [0.098, 0.79], [0.036, 0.825], [0.032, 0.88]]
  const at = (j, i) => { const [r, y] = R[j], a = (i * tau) / n, neck = y > 0.8, fold = y < 0.6 && fine ? 1 + 0.045 * (i % 2 ? -1 : 1) * min(1, (0.62 - y) * 4) : 1, bust = 0.03 * hill(y - 0.715, 0.034) * (hill(turn(a, 0.44), 0.3) + hill(turn(a, -0.44), 0.3)), knee = 0.05 * hill(turn(a, -0.42), 0.42) * hill(y - 0.27, 0.13) + 0.02 * hill(turn(a, -0.42), 0.4) * hill(y - 0.42, 0.1), seat = 0.02 * hill(turn(a, pi), 0.8) * hill(y - 0.47, 0.07), q = r * fold + bust + knee + seat; return [sin(a) * q + sway(min(y, 0.82)), y, cos(a) * q * (neck ? 0.95 : 0.74)] }
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = ((i + 0.5) * tau) / n, y = (R[j][1] + R[j + 1][1]) / 2, slip = 0.775 - 0.13 * hill(turn(a, 0.75), 0.75), k = R[j][2] || 1; b.quad(at(j, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i), y > slip ? st : i % 2 && y < 0.6 ? dim(robe, 0.93) : robe, k, k, 1, 1) }
  for (const s of SIDES) b.blob(s * 0.052 + (s < 0 ? -0.012 : 0), 0.022, 0.105 + (s < 0 ? 0.02 : 0), 0.026, 0.02, 0.045, st, fine ? 7 : 5)
  const X = sway(0.77), m = fine ? 8 : 5
  tube(b, [[X - 0.03, 0.765, 0], [X - 0.1, 0.77, 0], [-0.165, 0.735, 0.012], [-0.226, 0.7, 0.03], [-0.236, 0.735, 0.04], [-0.222, 0.83, 0.035], [-0.21, 0.9, 0.02]], [0.036, 0.037, 0.032, 0.029, 0.028, 0.024, 0.018], st, m)
  tube(b, [[X + 0.03, 0.765, 0], [X + 0.1, 0.765, 0], [0.155, 0.69, 0.005], [0.178, 0.605, 0.025], [0.178, 0.595, 0.05], [0.172, 0.605, 0.12], [0.165, 0.625, 0.175]], [0.036, 0.037, 0.032, 0.029, 0.028, 0.023, 0.017], st, m)
  b.blob(-0.205, 0.918, 0.016, 0.02, 0.026, 0.018, st, 6); b.blob(0.163, 0.63, 0.188, 0.022, 0.015, 0.024, st, 6); b.blob(0.163, 0.662, 0.192, 0.026, 0.026, 0.026, S.gilt, 7)
  // one mantle: held up in her right hand, behind her neck and shoulder, over the left arm and down
  const edge = [[-0.212, 0.945, 0.03], [-0.216, 0.935, -0.01], [-0.17, 0.885, -0.05], [-0.11, 0.835, -0.075], [-0.04, 0.81, -0.085], [0.04, 0.805, -0.085], [0.11, 0.79, -0.07], [0.155, 0.72, -0.05], [0.19, 0.635, -0.02], [0.213, 0.628, 0.03], [0.208, 0.63, 0.08], [0.17, 0.633, 0.1], [0.135, 0.62, 0.09]], hem = [0.55, 0.42, 0.24, 0.13, 0.08, 0.06, 0.07, 0.1, 0.16, 0.2, 0.18, 0.24, 0.34], rows = fine ? 5 : 2
  const P = (i, k) => { const [x, y, z] = edge[i], t = k / rows, f = (i % 2 ? 1 : -1) * 0.014 * min(1, t * 3), g = Math.hypot(x, z) || 1, wide = 1 + 0.16 * t; return [x * wide + (x / g) * f, y + (hem[i] - y) * t, z * (1 + 0.5 * t) + (z / g) * f - (abs(x) < 0.12 && z < 0 ? 0.03 * t : 0)] }
  b.both(() => { for (let i = 0; i < edge.length - 1; i++) for (let k = 0; k < rows; k++) b.quad(P(i, k + 1), P(i + 1, k + 1), P(i + 1, k), P(i, k), i % 2 ? cloak : dim(cloak, 0.85), k === rows - 1 ? 0.85 : 1, k === rows - 1 ? 0.85 : 1, 1, 1) })
  b.at(X, 0.935, 0.012, () => { b.lathe([[0, -0.062], [0.022, -0.055], [0.038, -0.028], [0.043, 0.01], [0.037, 0.042], [0, 0.06]], fine ? 11 : 6, st); b.lathe([[0.046, -0.022], [0.051, 0.02], [0.034, 0.058], [0, 0.068]], fine ? 11 : 7, hair, 0.95, tau - 0.95); b.blob(0, 0.008, -0.055, 0.026, 0.028, 0.026, hair, 7); if (fine) { b.box(0, -0.012, 0.041, 0.008, 0.024, 0.012, st, 'flrd'); for (const s of SIDES) { b.box(s * 0.016, 0.004, 0.037, 0.011, 0.005, 0.006, DARK, 'f'); b.blob(s * 0.026, 0.044, 0.018, 0.02, 0.014, 0.024, hair, 6) } b.box(0, -0.032, 0.035, 0.014, 0.004, 0.007, DEEP, 'f'); b.at(0, 0.036, -0.004, () => b.lathe([[0.046, -0.004], [0.047, 0.006], [0.034, 0.024]], 11, S.gilt, -1.1, 1.1)) } })
  if (fine) b.at(0.112 + X, 0.79, -0.02, () => winged(b), -0.45, 0.22)
}

// ------------------------------------------------------------------------------------------------------------ the square and its white columns
function horse(b) { // 1 at the shoulder, looking +z; the hooves in front are split into toes
  const g = BRONZE, d = dim(g, 0.75), n = 8
  b.at(0, 0.76, 0, () => b.lathe([[0, -0.6], [0.17, -0.56], [0.22, -0.36], [0.19, -0.05], [0.21, 0.28], [0.15, 0.47], [0, 0.54]], n, g), 0, 1, pi / 2)
  b.limb([0, 0.84, 0.36], [0, 1.18, 0.58], 0.18, 0.12, g, 7, false); b.limb([0, 1.18, 0.58], [0, 1.36, 0.66], 0.12, 0.085, g, 7); b.limb([0, 1.37, 0.62], [0, 1.24, 0.86], 0.095, 0.06, g, 6); b.limb([0, 1.24, 0.86], [0, 1.15, 0.99], 0.062, 0.05, g, 6)
  for (const s of SIDES) { b.limb([s * 0.045, 1.42, 0.63], [s * 0.06, 1.54, 0.63], 0.03, 0.004, g, 4); b.box(s * 0.075, 1.31, 0.72, 0.03, 0.035, 0.05, S.gilt, 'fblrt'); b.box(s * 0.04, 1.17, 1.0, 0.025, 0.03, 0.03, DARK, 'fblrt') }
  for (let i = 0; i < 6; i++) { const t = i / 5, y = 0.98 + 0.46 * t, z = 0.24 + 0.36 * t, w = (i % 2 ? 1 : -1) * 0.012; b.both(() => b.quad([w, y - 0.05, z - 0.02], [w, y + 0.04, z + 0.12], [w, y + 0.13, z - 0.02], [w, y + 0.03, z - 0.13], i % 2 ? d : dim(g, 0.6))) }
  const foot = (x, y, z, toes) => { if (!toes) return b.lathe([[0.05, 0], [0.045, 0.06]].map((q) => q), 6, d); b.at(x, y, z, () => { b.box(0, 0.015, -0.01, 0.1, 0.06, 0.1, g, 'fblrt'); for (let i = 0; i < 5; i++) b.limb([-0.046 + i * 0.023, 0.026, 0.03], [-0.056 + i * 0.028, 0.02, 0.125 - abs(i - 1.2) * 0.018], 0.0165, 0.0145, S.gilt, 5) }) }
  for (const s of SIDES) {
    const up = s > 0 ? 1 : 0 // the left foreleg lifted
    b.limb([s * 0.11, 0.74, 0.34], [s * 0.115, 0.42 + up * 0.12, 0.38 + up * 0.22], 0.085, 0.052, g, 6, false); b.limb([s * 0.115, 0.42 + up * 0.12, 0.38 + up * 0.22], [s * 0.115, 0.07 + up * 0.2, 0.36 + up * 0.12], 0.046, 0.034, g, 6, false); foot(s * 0.115, up * 0.2, 0.37 + up * 0.12, true)
    const k = s > 0 ? -0.06 : 0.06; b.limb([s * 0.11, 0.76, -0.4], [s * 0.12, 0.44, -0.44 + k], 0.12, 0.062, g, 6, false); b.limb([s * 0.12, 0.44, -0.44 + k], [s * 0.12, 0.06, -0.46 + k], 0.05, 0.036, g, 6, false); b.at(s * 0.12, 0, -0.45 + k, () => b.lathe([[0.058, 0], [0.044, 0.07], [0, 0.08]], 6, d))
  }
  b.limb([0, 0.88, -0.56], [0, 0.66, -0.72], 0.05, 0.075, d, 5, false); b.limb([0, 0.66, -0.72], [0, 0.26, -0.68], 0.075, 0.02, d, 5)
  // cloth, bridle
  b.both(() => { for (const s of SIDES) { b.quad([0, 0.985, -0.24], [0, 0.985, 0.16], [s * 0.17, 0.92, 0.16], [s * 0.17, 0.9, -0.24], DEEP); b.quad([s * 0.17, 0.92, 0.16], [s * 0.17, 0.9, -0.24], [s * 0.235, 0.62, -0.22], [s * 0.225, 0.62, 0.13], DEEP); b.quad([s * 0.236, 0.62, -0.22], [s * 0.226, 0.62, 0.13], [s * 0.226, 0.565, 0.13], [s * 0.236, 0.565, -0.22], S.gilt); bar(b, (u, v, h) => [s * (0.085 + h), v, u], 0.92, 1.2, 0.25, 1.12, 0.025, 0.02, S.gilt) } })
  b.at(0, 0.79, 0.34, () => b.lathe([[0.215, 0], [0.225, 0.05]], 9, S.gilt, -1.5, 1.5), 0, 1, 0.5)
}
function rider(b) { // Caesar in a cuirass, 1 tall from sole to crown if he stood
  const m = S.gilt, k = BRONZE
  for (const s of SIDES) { b.limb([s * 0.06, 0.5, 0], [s * 0.18, 0.42, 0.17], 0.075, 0.055, k, 6, false); b.limb([s * 0.18, 0.42, 0.17], [s * 0.2, 0.17, 0.1], 0.05, 0.035, k, 6, false); b.box(s * 0.2, 0.11, 0.13, 0.055, 0.06, 0.15, m, 'fblrtd'); for (let i = 0; i < 3; i++) b.both(() => b.quad([s * (0.03 + i * 0.045), 0.53, 0.1 - i * 0.02], [s * (0.07 + i * 0.045), 0.53, 0.09 - i * 0.02], [s * (0.085 + i * 0.05), 0.42, 0.15 - i * 0.02], [s * (0.035 + i * 0.05), 0.42, 0.16 - i * 0.02], i % 2 ? DEEP : m)) }
  b.at(0, 0, 0, () => b.lathe([[0.115, 0.48, 0.8], [0.1, 0.58], [0.135, 0.72], [0.115, 0.79], [0.04, 0.835]], 9, m), 0, [1, 1, 0.75])
  b.limb([0, 0.82, 0], [0, 0.88, 0.005], 0.036, 0.034, k, 6, false); b.at(0, 0.935, 0.01, () => { b.lathe([[0, -0.066], [0.03, -0.055], [0.046, -0.02], [0.048, 0.02], [0.036, 0.05], [0, 0.062]], 9, k); b.box(0, -0.014, 0.05, 0.012, 0.028, 0.016, k, 'flrd'); for (const s of SIDES) b.box(s * 0.019, 0.006, 0.043, 0.013, 0.007, 0.008, DARK, 'f'); b.at(0, 0.032, 0, () => laurel(b, 0.047, 0.018, m)) })
  tube(b, [[-0.05, 0.765, 0], [-0.125, 0.765, 0], [-0.19, 0.71, 0.05], [-0.245, 0.665, 0.105], [-0.26, 0.7, 0.14], [-0.27, 0.83, 0.2]], [0.045, 0.046, 0.038, 0.035, 0.032, 0.023], k, 7); b.blob(-0.275, 0.86, 0.207, 0.024, 0.032, 0.02, k, 6) // the right hand raised to the crowd
  tube(b, [[0.05, 0.765, 0], [0.125, 0.765, 0], [0.155, 0.68, 0.03], [0.172, 0.6, 0.065], [0.14, 0.575, 0.12], [0.06, 0.555, 0.2]], [0.045, 0.046, 0.038, 0.035, 0.03, 0.024], k, 7)
  b.both(() => { const t = [[-0.12, 0.8, 0.02], [-0.05, 0.815, -0.07], [0.06, 0.815, -0.07], [0.13, 0.79, 0.0]], w = [[-0.21, 0.42, -0.2], [-0.07, 0.36, -0.29], [0.08, 0.36, -0.29], [0.2, 0.42, -0.18]]; for (let i = 0; i < 3; i++) b.quad(w[i], w[i + 1], t[i + 1], t[i], i % 2 ? dim(DEEP, 0.8) : DEEP) }); b.limb([-0.11, 0.8, 0.05], [0.12, 0.795, 0.05], 0.028, 0.028, DEEP, 5)
}
function monument(b) { // the horse stands opposite the temple and looks at it, on a low base, its split feet at the very edge
  const h = D.horse, L = b.level, w = h.w, d = h.d
  b.at(A, 0, h.z, () => {
    b.box(0, 0, 0, w, 0.2, d, S.ivory, 'fblrt'); b.box(0, 0.2, 0, w - 0.4, h.h - 0.4, d - 0.4, WHITE, 'fblr'); b.box(0, h.h - 0.2, 0, w - 0.16, 0.2, d - 0.16, S.ivory, 'fblrtd')
    if (!L) { b.box(0, h.h, -0.7, 0.8, 1.9, 2.9, BRONZE); b.box(0, h.h + 1.9, -0.6, 0.8, 1.7, 0.7, S.gilt); b.box(0, h.h + 1.7, -2.0, 0.5, 1.2, 0.8, BRONZE); return }
    if (near(b)) { for (const s of SIDES) { K.framed(b, faceTo(0, s * (d / 2 - 0.2), s > 0 ? 0 : pi), -0.72, 0.72, 0.4, 1.12, S.gilt, ROSE, { t: 0.06, h: 0.03 }); K.framed(b, faceTo(s * (w / 2 - 0.2), 0, (s * pi) / 2), -1.5, 1.5, 0.4, 1.12, S.shade, WHITE, { t: 0.06 }) } }
    b.at(0, h.h, -0.86, () => { horse(b); b.at(0, 0.5, -0.06, () => rider(b), 0, 1.02) }, pi, 2.05)
  })
  // Caesar in armour on foot, and by him a decree cast in bronze
  const [u, z] = things.armour; b.at(A + u, 0, z, () => {
    b.box(0, 0, 0, 1.5, 0.2, 1.5, S.ivory, 'fblrt'); b.box(0, 0.2, 0, 1.16, 1.25, 1.16, WHITE, 'fblr'); b.box(0, 1.45, 0, 1.4, 0.18, 1.4, S.ivory, 'fblrtd')
    if (!L) { b.box(0, 1.63, 0, 0.7, 2.3, 0.6, BRONZE); return }
    b.at(0, 1.63, 0, () => { K.figure(b, 'general', { stone: BRONZE, robe: BRONZE, cloak: DEEP, metal: S.gilt, spear: true, fine: 1 }) }, 0, 2.35)
    for (const m of [faceTo(0.58, 0, pi / 2), faceTo(0, 0.58)]) { K.framed(b, m, -0.44, 0.44, 0.36, 1.36, S.gilt, BRONZE, { t: 0.05, h: 0.04 }); if (near(b)) for (let i = 0; i < 6; i++) pane(b, m, -0.34, 0.34 - (i === 5 ? 0.25 : 0), 0.46 + i * 0.13, 0.5 + i * 0.13, 0.05, S.gilt) }
  }, pi / 2)
}
// Roof slopes, by the distance `o` from the axis: of the walks, and of the bankers' hall beyond them.
const EO = 12.62, roofW = (o) => D.eave + ((D.top - D.eave) * (o - EO)) / 7.04, roofH = (o) => D.hall.eave + ((D.hall.top - D.hall.eave) * (o - EO)) / 7.04, IN = EO + 7.1, OUT = EO + 7.58
function court(b) {
  const L = b.level, f = D.foot, slab = mix(S.ivory, TRAV, 0.55)
  // pale travertine slabs, laid lengthwise; one grey-white strip leads from the south-east walk to the horse
  const back = -29.35, zs = D.footZ
  if (near(b)) { K.paving(b, { x0: A - f, x1: A + f, z0: D.front, z1: zs, y: 0.03, nx: 11, nz: 18, joint: 0.022, bed: 0xb39a72, color: (i, j) => b.jit(i === 5 ? mix(WHITE, slab, 0.25) : i === 0 || i === 10 ? dim(slab, 0.93) : slab, 0.06) }); for (const s of SIDES) K.paving(b, { x0: s > 0 ? A + D.wide : -9.65, x1: s > 0 ? A + f : A - D.wide, z0: back, z1: D.front, y: 0.03, nx: 1, nz: 7, joint: 0.022, bed: 0xb39a72, color: () => b.jit(dim(slab, 0.93), 0.06) }); K.paving(b, { x0: A + 7.2, x1: 22.6, z0: -40.9, z1: back, y: 0.03, nx: 6, nz: 6, joint: 0.022, bed: 0xb39a72, color: () => b.jit(slab, 0.07) }); K.paving(b, { x0: A + f, x1: 22.6, z0: back, z1: D.head - 2 * D.tread, y: 0.03, nx: 4, nz: 2, joint: 0.022, bed: 0xb39a72, color: () => b.jit(slab, 0.07) }) }
  else { const c = dim(slab, 0.97); for (const [z0, z1] of [[-15.8, 2], [2, 18], [18, zs]]) K.slab(b, A - f, A + f, z0, z1, 0.02, c); K.slab(b, A + 7, 22.6, -40.9, -24.5, 0.02, c); for (const s of SIDES) K.slab(b, A + (s > 0 ? 9 : -12.5), A + (s > 0 ? 12 : -9), -29.3, -15.8, 0.02, c) }
  if (near(b)) for (const s of SIDES) K.slab(b, s > 0 ? A + D.side : A - D.wide, s > 0 ? A + D.wide : A - D.side, D.closed, D.stairFoot, 0.028, slab)
  // three steps all round
  for (let i = 0; i < 3; i++) { const o = f + i * D.tread, z = zs + i * D.tread, y = i * D.step, q = z + D.tread, r = o + D.tread, dk = dim(S.ivory, 0.8), n = near(b) ? 5 : 1
    for (const s of SIDES) mirrorAt(b, s, () => { for (let k = 0; k < n; k++) { const a = D.head + ((z - D.head) * k) / n, c = D.head + ((z - D.head) * (k + 1)) / n; b.quad([o, y, a], [o, y, c], [o, y + D.step, c], [o, y + D.step, a], dk); if (i < 2) { const A2 = D.head + ((q - D.head) * k) / n, C2 = D.head + ((q - D.head) * (k + 1)) / n; b.quad([o, y + D.step, c], [r, y + D.step, C2], [r, y + D.step, A2], [o, y + D.step, a], b.jit(WHITE, L ? 0.03 : 0)) } } })
    b.quad([A + o, y, z], [A - o, y, z], [A - o, y + D.step, z], [A + o, y + D.step, z], dk); if (i < 2) b.quad([A - r, y + D.step, q], [A + r, y + D.step, q], [A + o, y + D.step, z], [A - o, y + D.step, z], WHITE) }
  { const e = D.edge, c = D.col + 0.6; for (const s of SIDES) K.slab(b, s > 0 ? A + e : A - c, s > 0 ? A + c : A - e, D.head, D.edgeZ, F, WHITE); K.slab(b, A - c, A + c, D.edgeZ, D.colZ + 0.6, F, WHITE) }
  // steps from the head of the north-east walk to the yard
  for (let i = 0; i < 3; i++) { const z = D.head - i * D.tread, y = F - D.step * (i + 1); b.quad([22.58, y, z], [A + f, y, z], [A + f, y + D.step, z], [22.58, y + D.step, z], dim(S.ivory, 0.8)); if (i < 2) K.slab(b, A + f, 22.58, z - D.tread, z, y, WHITE) }
  // the white columns, close together, and a second, shorter row over them
  const o = { ...orderOf(D.order, D.thick / 2), slim: true }, o2 = { ...orderOf(D.order2, D.thick2 / 2), slim: true, plinth: false, sides: 6 }
  for (const [x, z] of frontCols) for (const [y, q, h, r] of [[F, o, D.order, 0.28], [BEAM, o2, D.order2, 0.22]]) if (L) b.at(x, y, z, () => column(b, q)); else b.at(x, y, z, () => b.lathe([[r, 0], [r * 1.15, h]], 4, WHITE, 0, tau, pi / 4))
  const X = D.col - 0.3, Z = D.colZ - 0.3, zh = D.head + 0.35, mid = (zh + Z) / 2, l = (Z - zh) / 2, R = D.rear
  const prof = (y, h, out) => (L ? [[0, 0, 0.75], [0, 0.15], [0.03, 0.15], [0.03, 0.32], [0.09, 0.38], [0.01, 0.4], [0.01, 0.64, 0.9], [0.09, 0.69], [0.11, 0.76, 0.7], [out - 0.08, 0.78, 0.7], [out - 0.08, 0.89], [out, 0.985], [out - 0.18, 1]] : [[0, 0, 0.8], [0.01, 0.66], [out - 0.06, 0.8], [out - 0.02, 1]]).map(([p, v, k]) => (k ? [p, y + v * h, k] : [p, y + v * h])), cols = L ? [WHITE, S.shade, WHITE, S.ivory, WHITE, WARM, S.ivory, S.shade, WHITE, WHITE, S.ivory, WHITE] : [WHITE, S.ivory, WHITE]
  for (const [y, h, out] of [[TOP, D.beam, 0.4], [TOP2, D.beam2, 0.58]]) {
    inner(b, prof(y, h, out), X, Z, zh, cols)
    if (!L) continue
    for (const s of SIDES) mirrorAt(b, s, () => { pane(b, under(D.col, y, mid), -0.3, 0.3, -l, l + 0.3, 0, S.shade); pane(b, faceTo(D.col + 0.3, mid + 0.3, pi / 2), -l - 0.3, l + 0.3, y, y + h, 0, S.ivory) }); pane(b, under(A, y, D.colZ), -X, X, -0.3, 0.3, 0, S.shade); pane(b, faceTo(A, D.colZ + 0.3), -X - 0.6, X + 0.6, y, y + h, 0, S.ivory)
  }
  if (near(b)) { const br = (m, u0, u1) => { const n = round((u1 - u0) / 0.8); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n, t = TOP2 + 0.6, e = TOP2 + 0.697; b.quad(m(u - 0.1, t, 0.42), m(u + 0.1, t, 0.42), m(u + 0.1, e, 0.42), m(u - 0.1, e, 0.42), S.ivory); b.quad(m(u - 0.1, t, 0.1), m(u + 0.1, t, 0.1), m(u + 0.1, t, 0.42), m(u - 0.1, t, 0.42), dim(S.ivory, 0.6)); const v = u + (u1 - u0) / n / 2; if (i < n - 1) b.quad(m(v, e - 0.012, 0.14), m(v + 0.12, e - 0.012, 0.28), m(v, e - 0.012, 0.42), m(v - 0.12, e - 0.012, 0.28), ROSE) } }; for (const s of SIDES) br(faceTo(A + s * X, mid, (-s * pi) / 2), -l, l); br(faceTo(A, Z, pi), -X, X) }
  // the gallery upstairs: a low marble parapet, and a plain wall with painted panels behind (to look at only)
  for (const s of SIDES) mirrorAt(b, s, () => {
    b.box(D.col, BEAM, mid + 0.1, 0.13, 0.62, 2 * l + 0.2, WHITE, 'lr'); if (L) b.box(D.col, BEAM + 0.62, mid + 0.1, 0.24, 0.1, 2 * l + 0.2, S.ivory, 'lrtd')
    const w = faceTo(R, 0, -pi / 2), z1 = D.rearZ; for (const [v0, v1, c] of [[BEAM, BEAM + 1.1, BLUSH], [BEAM + 1.1, TOP2 + 0.5, S.ivory]]) skin(b, w, zh, z1, v0, v1, c, { du: 8, dv: 9 })
    if (near(b)) range(12).forEach((j) => K.framed(b, w, shopZ(j) - 1.5, shopZ(j) + 1.5, BEAM + 1.4, TOP2 - 0.1, j % 2 ? SEA : ROSE, WHITE, { t: 0.09 }))
    if (L) { pane(b, under(0, TOP2 + 0.5, 0), D.col + 0.3, R, zh, z1, 0, dim(S.ivory, 0.9)); K.slab(b, D.col + 0.3, R, zh, z1, BEAM, S.shade) }
  })
  b.box(A, BEAM, D.colZ, 2 * D.col, 0.62, 0.13, WHITE, 'fb'); if (L) b.box(A, BEAM + 0.62, D.colZ, 2 * D.col, 0.1, 0.24, S.ivory, 'fbtd')
  { const w = faceTo(A, D.rearZ, pi); for (const [v0, v1, c] of [[BEAM, BEAM + 1.1, BLUSH], [BEAM + 1.1, TOP2 + 0.5, S.ivory]]) skin(b, w, -R, R, v0, v1, c, { du: 8, dv: 9 }); if (near(b)) for (let i = -2; i <= 2; i++) K.framed(b, w, i * 4.76 - 1.5, i * 4.76 + 1.5, BEAM + 1.4, TOP2 - 0.1, i % 2 ? SEA : ROSE, WHITE, { t: 0.09 }); if (L) { pane(b, under(A, TOP2 + 0.5, 0), -D.col - 0.3, D.col + 0.3, D.colZ + 0.3, D.rearZ, 0, dim(S.ivory, 0.9)); K.slab(b, A - D.col - 0.3, A + D.col + 0.3, D.colZ + 0.3, D.rearZ, BEAM, S.shade) } }
  // one roof of red tiles falling to the court on three sides
  const zO = (q) => D.colZ - D.col + q, len = zO(EO) - zh, g = zh - 0.35, e1 = (t) => EO + (IN - EO) * t, e2 = (t) => EO + (OUT - EO) * t
  ribs(b, (u, t, h) => [A + e1(t), roofW(e1(t)) + h, zO(e1(t)) + (g - zO(e1(t))) * u], len)
  ribs(b, (u, t, h) => [A - e2(t), roofW(e2(t)) + h, g + (zO(e2(t)) - g) * u], len)
  ribs(b, (u, t, h) => [A - e1(t) + 2 * e1(t) * u, roofW(e1(t)) + h, zO(e1(t))], 2 * e1(0.5))
  // the lower roof of the bankers' hall
  ribs(b, (u, t, h) => [A - e2(t), roofH(e2(t)) + h, -42.0 + (zh + 42.0) * u], 18.3)
  if (L) {
    const fascia = (a, c, y) => b.both(() => b.quad([a[0], y - 0.14, a[1]], [c[0], y - 0.14, c[1]], [c[0], y + 0.06, c[1]], [a[0], y + 0.06, a[1]], TILE[0])), zE = zO(EO)
    for (const s of SIDES) { fascia([A + s * EO, zE], [A + s * EO, g], D.eave); b.limb([A + s * EO, D.eave + 0.1, zE], [A + s * IN, roofW(IN) + 0.1, zO(IN)], 0.2, 0.2, 0xf08a52, 5) } fascia([A - EO, zE], [A + EO, zE], D.eave); fascia([A - EO, zh], [A - EO, -42.0], D.hall.eave)
    b.limb([A - OUT + 0.06, roofW(OUT) + 0.05, g - 0.05], [A - OUT + 0.06, roofW(OUT) + 0.05, 41.9], 0.2, 0.2, 0xf08a52, 5); b.limb([A - OUT + 0.02, roofH(OUT) + 0.04, -42.0], [A - OUT + 0.02, roofH(OUT) + 0.04, g], 0.17, 0.17, 0xf08a52, 5)
  }
  { // the ends of the walks: the north-east one open below, both walled above
    const m = faceTo(A + (D.col + R) / 2 - 0.15, zh, pi), w = (R - D.col) / 2 + 0.15; K.beam(b, m, -w, w, TOP, D.beam, { step: 4 })
    if (L) { pane(b, under(A + (D.col + R) / 2 - 0.15, TOP, zh + 0.3), -w, w, -0.3, 0.3, 0, S.shade); pane(b, faceTo(A + (D.col + R) / 2 - 0.15, zh + 0.6), -w, w, TOP, D.ceiling, 0, S.ivory) }
    for (const [s, y0, o0, o1] of [[1, BEAM, D.col - 0.3, 19.7], [-1, 7.0, D.col - 0.3, 20.1]]) { const at = (o, y) => [A + s * o, y, zh], om = max(o0, EO); b.both(() => { b.quad(at(o0, y0), at(o1, y0), at(o1, roofW(o1) - 0.03), at(om, D.eave - 0.03), S.ivory) }); if (near(b)) { const f = faceTo(A + s * 16.3, zh, pi); for (const u of [-1.7, 1.7]) { K.framed(b, f, u - 0.75, u + 0.75, BEAM + 1.5, TOP2, WHITE, 0x5b3a26, { t: 0.12, h: 0.04 }) } } }
  }
  monument(b); ends(b); if (L) tiberius(b); else { const t = D.tiberius; b.box(t.x, 0, t.z, t.w, t.h, t.d, WHITE); b.box(t.x, t.h, t.z - 0.2, 1.9, 4.1, 2, BRONZE) }
  if (!L) { for (const s of SIDES) { const x = A + s * D.rear; pane(b, faceTo(x, 5.2, (-s * pi) / 2), -29.2, 35.65, F, 6.4, 0, s > 0 ? S.ivory : TUFA); K.slab(b, s > 0 ? A + 13.5 : x, s > 0 ? x : A - 13.5, D.head, 40.85, F + 0.01, S.ivory) } K.slab(b, A - 13.5, A + 13.5, 34.6, 40.85, F + 0.01, S.ivory); for (const j of range(12)) pane(b, faceTo(A - D.rear, shopZ(j), pi / 2), -1.55, 1.55, F, F + 3.6, 0.05, 0x5b3a26) }
  for (const s of SIDES) for (const z of [24, 6, -12]) lamp(b, A + s * 14.8, F + 3.2, z, 5, 0)
}
const mirrorAt = (b, s, fn) => b.at(A, 0, 0, fn, 0, [s, 1, 1]) // drawn for the north-east side, measured from the axis
function inner(b, prof, X, Z, z0, cols) { // a moulding round the inside of the U: it grows inwards, with mitred corners
  const q = (o, y, side, t) => (side === 1 ? [A + X - o, y, z0 + (Z - o - z0) * t] : side === -1 ? [A - X + o, y, z0 + (Z - o - z0) * t] : [A + (X - o) * (2 * t - 1), y, Z - o])
  for (let j = 0; j < prof.length - 1; j++) { const [o, y, k = 1] = prof[j], [O, Y, K2 = 1] = prof[j + 1], c = cols[j]
    for (const s of [1, -1, 0]) { const n = b.level ? (s ? 12 : 6) : 1; for (let i = 0; i < n; i++) { const a = i / n, e = (i + 1) / n, p = [q(o, y, s, a), q(o, y, s, e), q(O, Y, s, e), q(O, Y, s, a)]; b.quad(...(s === 1 ? p : p.reverse()), c, ...(s === 1 ? [k, k, K2, K2] : [K2, K2, k, k])) } } }
}
function tuscan(b) { // half a plain column, its lower third filled between the flutes, about 45 triangles
  const h = 4.96, r = 0.32
  if (!near(b)) return b.lathe([[r, 0], [r * 0.86, h - 0.2], [r * 1.3, h]], b.level ? 4 : 2, WHITE, -pi / 2, pi / 2)
  b.box(0, 0, r * 0.68, r * 2.7, 0.12, r * 1.36, WHITE, 'flrt'); b.lathe([[r * 1.3, 0.12, 0.8], [r * 1.32, 0.22], [r * 1.04, 0.3, 0.8]], 6, WHITE, -pi / 2, pi / 2)
  for (let i = 0; i < 8; i++) { const P = (k, q, y) => { const a = -pi / 2 + (k * pi) / 8; return [sin(a) * q, y, cos(a) * q] }, c = i % 2 ? WHITE : dim(WHITE, 0.86); b.quad(P(i, r, 0.3), P(i + 1, r, 0.3), P(i + 1, r * 0.97, 1.8), P(i, r * 0.97, 1.8), c); b.quad(P(i, r * 0.97, 1.8), P(i + 1, r * 0.97, 1.8), P(i + 1, r * 0.84, h - 0.5), P(i, r * 0.84, h - 0.5), WHITE) }
  b.lathe([[r * 0.84, h - 0.5, 0.8], [r * 0.95, h - 0.42], [r * 0.86, h - 0.38], [r * 0.88, h - 0.24], [r * 1.24, h - 0.13]], 7, WHITE, -pi / 2, pi / 2); b.box(0, h - 0.13, r * 0.66, r * 2.64, 0.13, r * 1.32, S.ivory, 'flrd')
}
function ends(b) { // the wall towards the Argiletum: blocks of peperino behind Tuscan columns, with two pairs of doors; and the back wall
  const L = b.level, z = D.Z, x0 = -17.2, x1 = 22.62, mid = (x0 + x1) / 2, hw = (x1 - x0) / 2, H = D.endWall, g = D.gate, st = 0xa3937a
  const out = faceTo(mid, z), inn = faceTo(mid, z - 1, pi), holes = D.gates.map((x) => [x - mid - g.half, x - mid + g.half, 0, g.high])
  K.ashlar(b, out, -hw, hw, 0, H - 0.35, st, { course: 1.14, block: 3, holes: L ? holes : [], bands: [9.6] }); if (L) skin(b, out, -hw, hw, 0, 0.5, TRAV, { holes, h: 0.05, du: 6 })
  pane(b, inn, -hw, hw, D.top - 0.3, H - 0.35, 0, st); b.box(mid, H - 0.35, z - 0.5, 2 * hw, 0.35, 1.24, TRAV, 'fbtdlr')
  // each pair of doors between broad piers
  for (const p of [0, 2]) {
    const a = D.gates[p], c = D.gates[p + 1], t = 0.46
    for (const x of [a, c]) { const d = (u, v, h) => [x + u, v, z + h]; if (L) { K.doorway(b, d, g.half, g.high, 1, { faces: 'f', t, lintel: 0.5 }); gateSteps(b, x) } else pane(b, d, -g.half, g.half, 0, g.high, 0.06, DARK) }
    if (near(b)) for (const e of SIDES) K.torch(b, (a + c) / 2 + e * ((c - a) / 2 + g.half + 0.95), 2.9, z, 0)
  }
  const n = 9, xs = range(n).map((i) => D.gates[1] + g.half + 1.25 + ((D.gates[2] - D.gates[1] - 2 * g.half - 2.5) * i) / (n - 1)); for (const x of [...xs, (D.gates[0] + D.gates[1]) / 2, (D.gates[2] + D.gates[3]) / 2]) b.at(x, 0, z + 0.01, () => tuscan(b))
  const m = (u, v, h) => [mid + u, v, z + h], W = hw - 0.05
  if (L) { K.beam(b, (u, v, h) => m(u, v, h + 0.05), -W, W, 4.96, 0.95, { out: 0.62, frieze: ROSE, ends: 'lr', step: 6 }); leafy(b, (u, v, h) => m(u, v, h + 0.09), -W + 0.3, W - 0.3, 5.28, 0.34, { bend: 0.5 }) } else pane(b, m, -W, W, 4.96, 5.9, 0.3, S.ivory)
  { const q = (u, v, h) => [A + u, v, z + h]; if (L) K.framed(b, q, -7.1, 7.1, 6.5, 8.2, TRAV, WHITE, { t: 0.14, h: 0.05 }); else pane(b, q, -7.1, 7.1, 6.5, 8.2, 0.06, WHITE) }
  for (const u of range(7).map((i) => (i - 3) * 5.2)) { if (L) { pane(b, m, u - 0.5, u + 0.5, 10.4, 12.0, 0.02, DARK); K.framed(b, m, u - 0.68, u + 0.68, 10.25, 12.15, TRAV, DARK, { t: 0.16, h: 0.03 }) } else pane(b, m, u - 0.6, u + 0.6, 10.3, 12.1, 0.03, DARK) }
  // behind the temple
  const bz = -41.375, bx0 = -9.6, bw = (x1 - bx0) / 2, bm = (x1 + bx0) / 2; K.ashlar(b, faceTo(bm, bz + 0.5), -bw, bw, 0, D.backWall - 0.35, st, { course: 1.14, block: 3, bands: [4.7] }); K.ashlar(b, faceTo(bm, bz - 0.5, pi), -bw, bw, 0, D.backWall - 0.35, st, { course: 1.7, block: 4.6, bands: [4.7] }); b.box(bm, D.backWall - 0.35, bz, 2 * bw, 0.35, 1.24, TRAV, 'fbtd'); b.box(bm, 0, bz, 2 * bw, D.backWall - 0.35, 1, st, 'l')
  { const p = -17.2, q = bx0, e = faceTo((p + q) / 2, bz - 0.5, pi), w = (q - p) / 2, under2 = (x) => roofH(A - x) + 0.03; K.ashlar(b, e, -w, w, 0, 7.2, TUFA, { course: 0.9, block: 1.9 }); b.quad([q, 7.2, bz - 0.5], [p, 7.2, bz - 0.5], [p, under2(p), bz - 0.5], [q, under2(q), bz - 0.5], TUFA); if (L) bar(b, e, -w, 7.2, w, 7.2, 0.26, 0.12, TRAV); b.quad([q, 0, bz + 0.5], [q, 0, bz - 0.5], [q, under2(q), bz - 0.5], [q, under2(q), bz + 0.5], TUFA) }
  // the alley beside the temple, shut
  const am = faceTo((-9.65 + A - D.wide) / 2, D.closed + 0.15), aw = (A - D.wide + 9.65) / 2; if (L) { pane(b, am, -aw, aw, 0, 3.4, 0, S.ivory); b.box((-9.65 + A - D.wide) / 2, 3.4, D.closed, 2 * aw, 0.18, 0.5, WHITE, 'fbtd'); pane(b, faceTo((-9.65 + A - D.wide) / 2, D.closed - 0.15, pi), -aw, aw, 0, 3.4, 0, S.ivory); K.framed(b, am, -0.75, 0.75, 0.03, 2.7, WHITE, BRONZE, { t: 0.18, h: 0.05 }); if (near(b)) for (const v of [0.4, 1.4]) K.framed(b, am, -0.48, 0.48, v, v + 0.85, dim(BRONZE, 0.7), BRONZE, { t: 0.1, h: 0.09 }) } else pane(b, am, -aw, aw, 0, 3.4, 0, S.ivory); K.slab(b, -9.65, A - D.wide, -40.9, D.closed - 0.15, 0.02, dim(TRAV, 0.85))
}
function gateSteps(b, x) { const w = D.gate.half; for (let i = 0; i < 3; i++) { const z = 40.92 + i * D.tread, y = F - D.step * (i + 1); b.quad([x - w, y, z], [x + w, y, z], [x + w, y + D.step, z], [x - w, y + D.step, z], dim(S.ivory, 0.8)); K.slab(b, x - w, x + w, z, i < 2 ? z + D.tread : D.Z, y + (i === 2 ? 0.035 : 0), WHITE) } }
function tiberius(b) { // the emperor seated, a dish in his hand; round the base the cities he helped
  const t = D.tiberius, w = t.w, d = t.d, g = BRONZE, k = dim(g, 0.8)
  b.at(t.x, 0, t.z, () => {
    b.box(0, 0, 0, w, 0.26, d, S.ivory, 'fblrt'); b.box(0, 0.26, 0, w - 0.36, t.h - 0.56, d - 0.36, WHITE, 'fblr'); b.box(0, t.h - 0.3, 0, w - 0.06, 0.3, d - 0.06, S.ivory, 'fblrtd')
    if (near(b)) { const city = (m, u, i) => { const v = 0.4, c = (p, col = S.ivory, o = 0.09) => carved(b, m, u, v, p, col, o); pane(b, m, u - 0.34, u + 0.34, 0.36, 1.68, 0.02, i % 2 ? ROSE : SEA); c([[-0.17, 0], [0.17, 0], [0.1, 0.55], [0.15, 0.88], [-0.15, 0.88], [-0.1, 0.55]], WHITE, 0.12); c([[0, 0.88], [0.1, 1.0], [0, 1.13], [-0.1, 1.0]], WHITE, 0.13); c([[-0.1, 1.08], [0.1, 1.08], [0.11, 1.2], [-0.11, 1.2]], S.gilt, 0.1); if (i % 2) c([[0.12, 0.5], [0.3, 0.68], [0.3, 0.78], [0.12, 0.66]], WHITE) }; for (const u of range(4).map((i) => (i - 1.5) * 0.92)) city(faceTo(0, d / 2 - 0.18), u, round(u * 2 + 9)); for (const s of SIDES) for (const u of range(2).map((i) => (i - 0.5) * 1.3)) city(faceTo(s * (w / 2 - 0.18), 0, (s * pi) / 2), u, round(u * 2 + 8)); for (const u of [-1.38, -0.46, 0.46, 1.38]) city(faceTo(0, -d / 2 + 0.18, pi), u, round(u + 5)) }
    b.at(0, t.h, -0.1, () => {
      b.box(0, 0, -0.35, 1.9, 0.18, 2.0, S.ivory); b.box(0, 0.18, -0.55, 1.7, 1.5, 1.3, S.gilt, 'fblrt'); b.box(0, 1.68, -1.12, 1.7, 1.4, 0.18, S.gilt, 'fblrt'); for (const s of SIDES) b.box(s * 0.82, 1.68, -0.5, 0.14, 0.5, 1.2, S.gilt, 'fblrt')
      for (const s of SIDES) { b.limb([s * 0.28, 1.85, -0.5], [s * 0.4, 1.82, 0.42], 0.34, 0.25, g, 7); b.limb([s * 0.4, 1.8, 0.42], [s * 0.36, 0.3, 0.36], 0.26, 0.19, k, 7); b.box(s * 0.36, 0.18, 0.5, 0.24, 0.16, 0.6, g, 'fblrt') }
      for (let i = 0; i < 5; i++) b.quad([-0.52 + i * 0.21, 0.42, 0.56 + (i % 2) * 0.07], [-0.31 + i * 0.21, 0.42, 0.63 - (i % 2) * 0.07], [-0.31 + i * 0.21, 1.95, 0.6 - (i % 2) * 0.04], [-0.52 + i * 0.21, 1.95, 0.56 + (i % 2) * 0.04], i % 2 ? g : k)
      b.at(0, 0, -0.55, () => b.lathe([[0.46, 1.7], [0.4, 2.2], [0.52, 2.95], [0.4, 3.25], [0.13, 3.42]], 10, [k, g, g, g]), 0, [1, 1, 0.75]); b.limb([-0.5, 1.95, -0.2], [0.42, 3.2, -0.3], 0.17, 0.2, k, 6); b.limb([0, 3.35, -0.53], [0, 3.6, -0.5], 0.14, 0.13, g, 7, false)
      b.at(0, 3.84, -0.48, () => { b.lathe([[0, -0.27], [0.12, -0.22], [0.19, -0.08], [0.2, 0.08], [0.14, 0.22], [0, 0.27]], 9, g); b.box(0, -0.05, 0.2, 0.05, 0.12, 0.07, g, 'flrd'); for (const s of SIDES) b.box(s * 0.08, 0.03, 0.17, 0.055, 0.03, 0.04, DARK, 'f'); b.box(0, -0.13, 0.17, 0.09, 0.02, 0.04, DARK, 'f'); b.at(0, 0.12, 0, () => laurel(b, 0.185, 0.07)) })
      tube(b, [[-0.2, 3.1, -0.52], [-0.5, 3.1, -0.5], [-0.68, 2.8, -0.35], [-0.78, 2.48, -0.16], [-0.76, 2.42, 0.02], [-0.62, 2.42, 0.5]], [0.17, 0.19, 0.17, 0.15, 0.13, 0.09], g, 8); b.at(-0.6, 2.48, 0.6, () => b.lathe([[0, 0], [0.24, 0.04], [0.27, 0.1], [0, 0.05]], 9, S.gilt)); tube(b, [[0.2, 3.1, -0.52], [0.5, 3.1, -0.5], [0.7, 2.85, -0.3], [0.82, 2.66, -0.08], [0.88, 2.72, 0.08], [0.92, 3.1, 0.3]], [0.17, 0.19, 0.17, 0.15, 0.13, 0.09], g, 8); b.limb([0.92, 0.2, 0.32], [0.92, 4.3, 0.32], 0.045, 0.04, S.gilt, 5)
    })
  })
}

// ------------------------------------------------------------------------------------------------------------ the south-west side: two storeys over the shops, the latrine, the bankers' hall from outside
function side(b) {
  const L = b.level, S0 = D.shop, x = S0.out, low = 5.2, top = 11.6, H = D.hall, way = shopZ(D.way), Q = D.latrine
  const seg = (z0, z1, v0, v1, col, holes, o = {}) => oldFace(b, [(u, v, h) => [x - h, v, (z0 + z1) / 2 + u], z1 - z0], v0, v1, col, holes.map((q) => ({ ...q, u0: q.u0 - (z0 + z1) / 2, u1: q.u1 - (z0 + z1) / 2 })), { flag: 0, step: 5.5, ...o })
  const counter = (j, goods) => ({ u0: shopZ(j) - 1.35, u1: shopZ(j) + 1.35, v0: 0.1, v1: 2.8, kind: 'shop', goods }), door = (z, v1 = 2.6) => ({ u0: z - 0.6, u1: z + 0.6, v0: 0.1, v1, kind: 'door' })
  // street front: tufa below, broken by two passages and a row of counters; brick above
  const h0 = [H.door - H.doorHalf, H.door + H.doorHalf], h1 = [way - S0.half, way + S0.half], hues = [DEEP, MYRTLE, P.ochre], wins = (z0, z1) => { const n = round((z1 - z0) / 2.4); return range(n).filter((i) => i % 5 !== 4).map((i) => casement(z0 + ((i + 0.5) * (z1 - z0)) / n, 6.7, 0.95, 1.5, ['open', 'half', 'ajar', 'shut', 'open'][(i * 3 + round(z0 + 50)) % 5], hues[i % 3], { sill: TRAV })) }
  seg(-41.875, h0[0], 0, low, TUFA, []); seg(h0[1], h1[0], 0, low, TUFA, [door(-28), counter(11, 2), door(-15.4), door(-10.2), counter(8, 4)]); seg(h1[1], 41.875, 0, low, TUFA, [counter(4, 1), door(16.8), counter(2, 0), door(26.4), counter(1, 3), door(38.6)])
  for (const [a, c, hh] of [[...h0, 3.6], [...h1, 3.4]]) { const m = (u, v, h) => [x - h, v, (a + c) / 2 + u], w = (c - a) / 2; pane(b, m, -w, w, hh, low, 0, TUFA); if (L) K.doorway(b, m, w, hh, 0.8, { faces: 'f', stone: TRAV, trim: TRAV, t: 0.44, lintel: 0.5, sill: 0x7d766c }); else pane(b, m, -w, w, 0, hh, 0.05, DARK); if (L) for (const e of SIDES) K.torch(b, x, 2.7, (a + c) / 2 + e * (w + 0.75), -pi / 2) }
  const m = faceTo(x, 0, -pi / 2); K.run(b, m, -41.875, 41.875, L ? [[0, low, 0.7], [0.16, low + 0.08], [0.18, low + 0.3], [0, low + 0.36]] : [[0.02, low], [0.18, low + 0.1], [0.02, low + 0.36]], TRAV, { step: 14 })
  const c0 = Q.z - 6.05, c1 = Q.z + 6.05 // the gap for the latrine
  for (const [a, c] of [[-41.875, c0], [c1, 41.875]]) {
    seg(a, c, low + 0.36, top - 0.4, BRICK, wins(a, c)); if (near(b)) for (const v of [8.75]) K.run(b, m, a, c, [[0, v], [0.07, v], [0.07, v + 0.16], [0, v + 0.18]], dim(BRICK, 1.18), { step: 14 })
    K.run(b, m, a, c, [[0, top - 0.42, 0.7], [0.28, top - 0.14], [0.3, top]], TRAV, { step: 14 })
    // the wall over the walk's roof, with small arched windows, and the roof
    const f = faceTo(-17.2, 0, pi / 2), c9 = min(c, D.head + 0.3); if (a < D.head) pane(b, f, -c9, -a, D.hall.top - 0.3, 12.6, 0, BRICK)
    if (L && a < D.head) { const n = round((c9 - a) / 2.4); for (let i = 0; i < n; i++) { const u = -c9 + ((i + 0.5) * (c9 - a)) / n; pane(b, f, u - 0.36, u + 0.36, 10.5, 11.5, 0.03, DARK); if (near(b)) { K.wedges(b, (p, q, h) => f(u + p, 11.45 + q, h), 0.4, 0.18, 0, S.shade, { n: 5, h: 0.05 }); pane(b, f, u - 0.42, u + 0.42, 11.45, 11.84, 0.028, DARK); bar(b, f, u - 0.5, 10.42, u + 0.5, 10.42, 0.12, 0.1, TRAV) } } K.run(b, f, -c9, -a, [[0, 12.28, 0.7], [0.2, 12.5], [0.2, 12.62]], TRAV, { step: 14 }) }
    ribs(b, (u, t, h) => [-23.35 + 6.4 * t, top + 0.02 + 0.98 * t + h, a - 0.1 + (c - a + 0.2) * u], c - a, { pitch: 2.2 })
    for (const [z, s] of [[a, -1], [c, 1]]) { const outer = abs(z) > 41, y0 = outer ? 0 : S0.wall - 5.1, q = [[x, y0, z], [-17.2, y0, z], [-17.2, 12.6, z], [x, top, z]]; if (outer) { const e = faceTo(-20.1, z, s > 0 ? 0 : pi); K.ashlar(b, e, -2.9, 2.9, 0, low, TUFA, { course: 1.14, block: 2.4 }); const p = [[x, low, z], [-17.2, low, z], [-17.2, 12.6, z], [x, top, z]]; b.quad(...(s > 0 ? p : p.reverse()), BRICK); bar(b, (u, v, h) => e(u, v, h), -2.9, low + 0.18, 2.9, low + 0.18, 0.36, 0.14, TRAV); if (L) for (const u of [-1.3, 1.3]) { pane(b, e, u - 0.45, u + 0.45, 6.9, 8.4, 0.03, DARK); bar(b, e, u - 0.6, 6.82, u + 0.6, 6.82, 0.14, 0.12, TRAV); bar(b, e, u - 0.6, 8.5, u + 0.6, 8.5, 0.18, 0.1, TRAV) } } else b.quad(...(s > 0 ? q : q.reverse()), BRICK) }
  }
  latrine(b, c0, c1)
  // the bankers' hall: plain wall to the temple with high windows
  const e = faceTo(H.out, (D.head + H.back) / 2, pi / 2), hl = (D.head - H.back) / 2, wh = [-6.2, -2.1, 2.1, 6.2].map((u) => [u - 0.8, u + 0.8, 4.0, 5.4])
  K.ashlar(b, e, -hl, hl, 0, 7.3, TUFA, { course: 0.9, block: 1.9, holes: L ? wh : [] }); K.run(b, e, -hl, hl, [[0, 7.2, 0.7], [0.3, 7.6], [0.34, 7.86], [0, 7.9]], TRAV, { step: 9 })
  for (const q of wh) { b.lit(L ? 1.2 : 0, () => pane(b, e, q[0], q[1], q[2], q[3], L ? -0.2 : 0.04, 0x6d4026)); if (near(b)) { for (const t of [0.25, 0.5, 0.75]) pane(b, e, q[0] + 1.6 * t - 0.03, q[0] + 1.6 * t + 0.03, q[2], q[3], -0.1, BRONZE); bar(b, e, q[0] - 0.15, q[3] + 0.12, q[1] + 0.15, q[3] + 0.12, 0.24, 0.08, TRAV); bar(b, e, q[0] - 0.15, q[2] - 0.08, q[1] + 0.15, q[2] - 0.08, 0.16, 0.14, TRAV) } }
  if (L) { const f = faceTo((H.wall + H.out) / 2, D.head - 0.02 + 0.0); pane(b, f, -0.35, 0.35, 0, 7.3, 0, TRAV) }
}
function latrine(b, c0, c1) { // half round, a roofed ring of seats about an open middle
  const Q = D.latrine, L = b.level, R = Q.r, arc = arcOut(Q.x, Q.z, R, -pi / 2), U = (pi / 2) * R, y0 = Q.floor, y1 = 10.7, n = L ? 14 : 7, zm = (c0 + c1) / 2
  K.slab(b, -23.0, Q.x, c0, c1, 7.5, dim(TRAV, 0.9)); skin(b, faceTo(-23, 0, -pi / 2), c0, c1, 5.56, 7.35, BRICK, { du: L ? 4 : 99 }); b.box(-22.9, 7.35, zm, 0.4, 0.3, c1 - c0, TRAV, 'lrt')
  skin(b, arc, -U, U, 7.5, y1 - 0.25, BRICK, { du: (2 * U) / n, dv: 9, holes: near(b) ? range(5).map((i) => { const w = (2 * U) / n, u = -U + (2 + i * 2.5) * w; return [u - 0.25, u + 0.25, 9.2, 9.8] }) : [] }); K.run(b, arc, -U, U, [[0, y1 - 0.3, 0.7], [0.2, y1 - 0.12], [0.22, y1]], TRAV, { step: (2 * U) / n })
  ribs(b, (u, t, h) => { const a = -pi / 2 + pi * u, r = R + 0.3 + (Q.inner - 0.1 - R - 0.3) * t; return [Q.x - r * cos(a), y1 + 0.02 + 0.95 * t + h, Q.z + r * sin(a)] }, 2 * U, { pitch: 1.2, rows: 2, rib: 0.34 })
  const inn = arcIn(Q.x, Q.z, Q.inner, pi / 2), V = (pi / 2) * Q.inner; K.run(b, arcOut(Q.x, Q.z, 0.001, -pi / 2), 0, 0.0001, [[0, 0], [0, 0.001]], WHITE)
  // inner edge of the ring: beam on small columns, basin in the open middle
  for (let i = 0; i < n; i++) { const p = (k, y, r = Q.inner) => { const a = -pi / 2 + (pi * k) / n; return [Q.x - r * cos(a), y, Q.z + r * sin(a)] }; b.both(() => b.quad(p(i, y1 + 0.35), p(i + 1, y1 + 0.35), p(i + 1, y1 + 0.98), p(i, y1 + 0.98), WHITE)); if (L) { b.quad(p(i, y0, R - 0.05), p(i + 1, y0, R - 0.05), p(i + 1, y0, 0.01), p(i, y0, 0.01), i % 2 ? S.ivory : WHITE); b.quad(p(i, y0 + 0.45, R - 0.05), p(i + 1, y0 + 0.45, R - 0.05), p(i + 1, y0 + 0.45, R - 0.75), p(i, y0 + 0.45, R - 0.75), WHITE); b.quad(p(i + 1, y0, R - 0.75), p(i, y0, R - 0.75), p(i, y0 + 0.45, R - 0.75), p(i + 1, y0 + 0.45, R - 0.75), S.ivory) } }
  void inn; void V
  if (near(b)) { for (let i = 0; i < 6; i++) { const a = -pi / 2 + (pi * (i + 0.5)) / 6; b.at(Q.x - Q.inner * cos(a), y0, Q.z + Q.inner * sin(a), () => column(b, { ...orderOf(3.3, 0.16), slim: true, fluted: false, plinth: false })) } b.at(Q.x - 1.3, y0, Q.z, () => { b.lathe([[0.75, 0], [0.8, 0.5], [0.66, 0.5], [0.6, 0.4]], 10, WHITE); b.lathe([[0.62, 0.4], [0, 0.41]], 10, 0x4fa3ad) }) }
  pane(b, faceTo(-17.2, 0, pi / 2), -c1, -c0, 12.2, 12.62, 0, BRICK); b.box(-17.33, 12.6, zm, 0.5, 0.2, c1 - c0, TRAV, 'lrtd'); pane(b, faceTo(-17.45, 0, -pi / 2), c0, c1, 7.5, 12.6, 0, S.ivory)
}

// ------------------------------------------------------------------------------------------------------------ within: the walks, the shops, the bankers
function ionic(b) { // a plain Ionic column for the inner row, about 100 triangles: scrolls towards the court and the wall
  const h = D.order, r = 0.33, t = 0.285, y = h - 0.36, N = 14, at = (i, q, v) => { const a = (i * tau) / N, k = i % 2 ? q * 0.9 : q; return [sin(a) * k, v, cos(a) * k] }, k = (i) => (i % 2 ? 0.62 : 1), tone = b.jit(WHITE, 0.05)
  b.box(0, 0, 0, 0.8, 0.1, 0.8, WHITE, 'fblrt'); b.lathe([[0.4, 0.1, 0.8], [0.335, 0.29, 0.85]], 7, WHITE)
  for (let i = 0; i < N; i++) b.quad(at(i, r, 0.29), at(i + 1, r, 0.29), at(i + 1, t, y), at(i, t, y), tone, k(i), k(i + 1), k(i + 1), k(i))
  b.lathe([[t, y, 0.6], [t * 1.3, y + 0.2, 0.9]], 7, WHITE); b.box(0, y + 0.18, 0, 0.7, 0.1, 0.64, WHITE, 'fblrd'); b.box(0, y + 0.28, 0, 0.74, 0.08, 0.74, S.ivory, 'fblrd')
  for (const s of SIDES) for (const e of SIDES) { const p = (a, q, o) => [s * (0.33 + o), y + 0.15 + sin(a) * q, e * 0.31 + cos(a) * q]; for (let i = 0; i < 6; i++) { const a = (i * tau) / 6, c = ((i + 1) * tau) / 6, w = [p(0, 0, 0.05), p(a, 0.13, 0), p(c, 0.13, 0)]; b.tri(...(s > 0 ? [w[0], w[2], w[1]] : w), i % 2 ? WHITE : S.shade) } }
}
const slabs = (b, x0, x1, z0, z1, nx, nz, y = F) => K.paving(b, { x0, x1, z0, z1, y, nx, nz, joint: near(b) ? 0.018 : 0, bed: 0xc2b094, color: (i, j) => b.jit((i + j) % 5 === 0 ? mix(WHITE, S.pavonazzetto, 0.5) : WHITE, 0.035) })
function walks(b) {
  const a = A + D.col + 0.6, c = A - D.col - 0.6, r = A + D.rear, l = A - D.rear, z = D.colZ + 0.6, r2 = 21.6, g = D.toAugustus
  slabs(b, a, r, D.head, 33.1, 3, 24); slabs(b, a, r2, 33.1, z, 3, 1); slabs(b, l, c, D.head - 0.3, z, 3, 25); slabs(b, l, r2, z, 36.9, 16, 1); slabs(b, l, r, 36.9, 40.92, 17, 2)
  // three steps down to the door of the Forum of Augustus
  for (let i = 0; i < 3; i++) { const x = r2 + i * D.tread, y = F - D.step * (i + 1); b.quad([x, y, 36.9], [x, y, 33.1], [x, y + D.step, 33.1], [x, y + D.step, 36.9], dim(S.ivory, 0.8)); K.slab(b, x, i < 2 ? x + D.tread : 22.65, 33.1, 36.9, y + (i === 2 ? 0.02 : 0), WHITE) }
  for (const [q, yaw] of [[33.1, 0], [36.9, pi]]) pane(b, faceTo((r2 + 22.6) / 2, q, yaw), -(22.6 - r2) / 2, (22.6 - r2) / 2, 0, F, 0, S.ivory)
  // flat ceilings of slanting squares, rose and sea green
  const o = { heart: BLUSH, other: MIST, stone: S.luna, boss: S.gilt }, y = D.ceiling, zi = D.colZ + 0.3, R = D.rear, I = D.inner, e = D.col + 0.3
  for (const s of SIDES) { const at = (p, q) => (s > 0 ? [A + p, A + q] : [A - q, A - p]), z0 = s > 0 ? D.head + 0.95 : D.head; K.lozenges(b, under(0, y, 0), ...at(e, I - 0.25), z0, zi, { nu: 2, nv: 24, ...o }); K.lozenges(b, under(0, y, 0), ...at(I + 0.25, R), z0, D.rearZ, { nu: 2, nv: 26, ...o }) }
  K.lozenges(b, under(0, y, 0), A - I + 0.25, A + I - 0.25, zi, D.innerZ - 0.25, { nu: 14, nv: 2, ...o }); K.lozenges(b, under(0, y, 0), A - I + 0.25, A + I - 0.25, D.innerZ + 0.25, D.rearZ, { nu: 14, nv: 2, ...o })
  // the inner row: Ionic, twice as far apart, under a beam of its own
  for (const [x, zc] of innerCols) b.at(x, F, zc, () => ionic(b))
  for (const s of SIDES) b.box(A + s * I, TOP, (D.head + D.innerZ) / 2 + (s > 0 ? 0.6 : 0.125), 0.5, y - TOP, D.innerZ - D.head + (s > 0 ? -0.7 : 0.25), S.ivory, 'lrdb'); b.box(A, TOP, D.innerZ, 2 * I - 0.5, y - TOP, 0.5, S.ivory, 'fbd')
  if (near(b)) { for (const s of SIDES) for (const k of SIDES) { const m = faceTo(A + s * I + k * 0.25, 7, (k * pi) / 2); bar(b, m, -30.4, TOP + 0.3, 31, TOP + 0.3, 0.12, 0.05, S.gilt) } }
  // north-east wall: marble, half columns, painted frames
  const w = faceTo(r, 0, -pi / 2), hole = [[g.z - g.half - 0.05, g.z + g.half + 0.05, 0, g.high]]
  K.veneer(b, w, D.head, D.rearZ, [[F, F + 0.28, S.ivory, 0.06], [F + 0.28, F + 1.25, 'pavonazzetto'], [F + 1.25, F + 1.4, ROSE, 0.04], [F + 1.4, TOP, 'luna'], [TOP, y, S.ivory]], { holes: hole, du: 2.4 }); pane(b, faceTo(22.6, D.head + 0.001, pi), -0.06, 0.06, F, 7, 0, S.ivory)
  bar(b, w, D.head, TOP + 0.55, D.rearZ, TOP + 0.28, 0.24, 0.16, WHITE)
  for (const q of wallCols) on(b, w, q, F, 0, () => column(b, { ...orderOf(D.order, 0.27), half: true, slim: true }))
  range(12).forEach((j) => { const u = shopZ(j); if (abs(u - g.z) < 3.4) return; K.framed(b, w, u - 1.65, u + 1.65, F + 1.85, F + 4.3, j % 2 ? SEA : ROSE, WHITE, { t: 0.1, h: 0.04 }); if (j % 3 === 1) statue(b, w, u, j); else if (near(b)) bench(b, w, u) })
  // south-east wall, between the two pairs of doors, and the judge's platform
  const m = faceTo(A, D.rearZ, pi), gh = D.gates.map((x) => [A - x - D.gate.half, A - x + D.gate.half, 0, F + D.gate.high - F])
  K.veneer(b, m, -R, R, [[F, F + 0.28, S.ivory, 0.06], [F + 0.28, F + 1.25, 'pavonazzetto'], [F + 1.25, F + 1.4, ROSE, 0.04], [F + 1.4, TOP, 'luna'], [TOP, y, S.ivory]], { holes: gh, du: 2.6 }); for (const x of D.gates) doorFrame(b, (u, v, h) => m(A - x + u, v, h), D.gate.half, F, D.gate.high)
  bar(b, m, -R, TOP + 0.55, R, TOP + 0.28, 0.24, 0.16, WHITE); for (const u of [-11.5, -7.86, -4.4, 4.4, 7.86, 11.5]) on(b, m, u, F, 0, () => column(b, { ...orderOf(D.order, 0.27), half: true, slim: true }))
  for (const u of [-9.7, 9.7, -6.1, 6.1]) K.framed(b, m, u - 1.15, u + 1.15, F + 1.85, F + 4.3, u % 2 > 0.5 ? ROSE : SEA, WHITE, { t: 0.1 })
  K.framed(b, m, -2.3, 2.3, F + 1.85, F + 4.4, S.gilt, DEEP, { t: 0.12, h: 0.04 })
  judge(b)
  for (const s of SIDES) for (const q of [26.5, 12.1, -2.3, -16.7]) if (near(b)) b.at(A + s * (D.col + 1.65), D.ceiling, q, () => hanging(b, 1.45, 0.9)); for (const s of SIDES) for (const q of [26.5, 12.1, -2.3, -16.7]) lamp(b, A + s * (D.col + 1.65), D.ceiling - 1.4, q, 5, 0.7); lamp(b, A - 5.2, 4.55, 36, 5, 0.7); lamp(b, A + 5.2, 4.55, 36, 5, 0.7); if (near(b)) for (const s of SIDES) b.at(A + s * 5.2, D.ceiling, 36, () => hanging(b, 1.45, 0.9))
}
function doorFrame(b, m, half, y0, y1, t = 0.4) { for (const s of SIDES) bar(b, m, s * (half + t / 2), y0, s * (half + t / 2), y1, t, 0.1, WHITE); bar(b, m, -half - t, y1 + t / 2, half + t, y1 + t / 2, t, 0.12, WHITE); bar(b, m, -half - t - 0.12, y1 + t + 0.08, half + t + 0.12, y1 + t + 0.08, 0.16, 0.24, S.ivory) }
function bench(b, m, u) { on(b, m, u, F, 0.3, () => { b.box(0, 0.42, 0, 2.2, 0.1, 0.46, WHITE, 'flrtd'); for (const s of SIDES) b.box(s * 0.8, 0, 0, 0.2, 0.42, 0.36, S.ivory, 'flr') }) }
function statue(b, m, u, j) { on(b, m, u, F, 0.44, () => { b.box(0, 0, 0, 0.94, 0.16, 0.72, S.ivory, 'flrt'); b.box(0, 0.16, 0, 0.8, 1.1, 0.6, WHITE, 'flr'); b.box(0, 1.26, 0, 0.92, 0.12, 0.7, S.ivory, 'flrtd'); for (let i = 0; i < 4; i++) pane(b, faceTo(0, 0.3), -0.3, 0.3 - (i === 0 ? 0.15 : 0), 0.45 + i * 0.17, 0.5 + i * 0.17, 0.02, 0xa06a48); b.at(0, 1.38, 0, () => K.figure(b, ['toga', 'general', 'toga'][j % 3], { stone: BRONZE, robe: dim(BRONZE, 0.95), cloak: dim(BRONZE, 0.75), metal: S.gilt, fine: 0 }), 0, 2.25) }) }
function judge(b) { // the praetor's platform: this end of the forum was as wide as a small basilica
  const [u, z, w, d] = things.tribunal; b.at(A + u, F, z, () => { b.box(0, 0, 0, w, 0.62, d, S.ivory, 'flr'); b.box(0, 0.62, 0, w + 0.1, 0.1, d + 0.1, WHITE, 'flrtd'); K.framed(b, faceTo(0, -d / 2, pi), -w / 2 + 0.2, w / 2 - 0.2, 0.08, 0.56, WHITE, ROSE, { t: 0.07 })
    b.box(0, 0.62, -d / 2, w + 0.1, 0.1, 0.08, WHITE, 'b'); b.box(0, 0, -d / 2, w, 0.62, 0.02, S.ivory, 'b')
    b.at(0, 0.72, 0.15, () => { for (const e of SIDES) for (const k of SIDES) b.limb([e * 0.3, 0, -0.28 * k], [e * 0.3, 0.6, 0.28 * k], 0.045, 0.045, 0xf3e6c8, 4); b.box(0, 0.6, 0, 0.8, 0.09, 0.7, DEEP, 'fblrtd') }); b.at(1.6, 0.72, 0.1, () => { b.box(0, 0.7, 0, 1.2, 0.07, 0.6, C.wood, 'fblrtd'); for (const e of SIDES) b.box(e * 0.5, 0, 0, 0.08, 0.7, 0.5, C.wood, 'fblr'); b.box(-0.2, 0.77, 0, 0.35, 0.05, 0.28, DARK, 'fblrt'); b.limb([0.1, 0.81, -0.15], [0.45, 0.81, 0.05], 0.05, 0.05, P.linen, 5) }) })
  for (const k of ['benchA', 'benchB']) { const [p, q, , l] = things[k]; b.at(A + p, F, q, () => { b.box(0, 0.42, 0, 0.55, 0.08, l, C.wood, 'fblrtd'); for (const e of SIDES) b.box(0, 0, e * (l / 2 - 0.25), 0.42, 0.42, 0.1, dim(C.wood, 0.8), 'fblr') }) }
}
// One shop front: tufa piers, white blocks where the load comes down, two rows of openings under flat brick arches, a round arch bricked up.
function shopFront(b, j) {
  const q = D.shop, m = (u, v, h) => [A - D.rear + h, F + v, shopZ(j) - u], w = q.half, e = 2.4, v1 = q.door, v2 = v1 + q.lintel, v3 = v2 + q.window, v4 = v3 + q.second, top = D.ceiling - F, L = b.level
  K.ashlar(b, m, -e, e, 0, v4, TUFA, { holes: [[-w, w, 0, v4]], course: 0.7, block: 0.85, vary: 0.08 })
  for (const [a, c] of [[v1, v2], [v3, v4]]) { // flat arches of brick wedges between white blocks
    const n = near(b) ? 5 : 1; for (let i = 0; i < n; i++) { const p = -w + (2 * w * i) / n, r = -w + (2 * w * (i + 1)) / n, k = (t) => t * 1.06; b.quad(m(p, a, 0.018), m(r, a, 0.018), m(k(r), c, 0.018), m(k(p), c, 0.018), b.jit(i === 2 ? TRAV : BRICK, 0.07)) }
    b.quad(m(-w, a, -0.8), m(w, a, -0.8), m(w, a, 0), m(-w, a, 0), dim(BRICK, 0.6)); b.quad(m(-w, c, 0), m(w, c, 0), m(w, c, -0.3), m(-w, c, -0.3), TRAV)
    for (const s of SIDES) { const k = [m(s * w, a - 0.12, 0.04), m(s * (w + 0.42), a - 0.12, 0.04), m(s * (w + 0.62), c + 0.02, 0.04), m(s * w * 1.05, c + 0.02, 0.04)]; b.quad(...(s > 0 ? k : k.reverse()), b.jit(TRAV, 0.05)) }
  }
  const m2 = (u, v, h) => m(u, v4 + (v - v4) * q.round, h)
  K.overArch(b, m2, w, v4, e, v4 + (top - v4) / q.round, TUFA, { n: 12 }); K.wedges(b, m2, w, 0.33, v4, BRICK, { n: 11, h: 0.05, other: dim(BRICK, 1.15) })
  const N = 8; for (let i = 0; i < N; i++) { const a = (pi * i) / N, c = (pi * (i + 1)) / N; b.tri(m2(0, v4, -0.28), m2(cos(a) * w, v4 + sin(a) * w, -0.28), m2(cos(c) * w, v4 + sin(c) * w, -0.28), b.jit(dim(BRICK, 0.86), 0.05)); b.quad(m2(cos(a) * w, v4 + sin(a) * w, 0), m2(cos(c) * w, v4 + sin(c) * w, 0), m2(cos(c) * w, v4 + sin(c) * w, -0.28), m2(cos(a) * w, v4 + sin(a) * w, -0.28), dim(BRICK, 0.6)) }
  // upper opening: a loft behind a bronze grid
  for (const s of SIDES) { const k = [m(s * w, v2, 0), m(s * w, v2, -0.4), m(s * w, v3, -0.4), m(s * w, v3, 0)]; b.quad(...(s < 0 ? k : k.reverse()), dim(TUFA, 0.8)) }
  const blocked = j % 3 === 0; if (blocked) skin(b, m, -w, w, v2, v3, dim(BRICK, 0.92), { h: -0.1, du: 0.5, dv: 0.21, vary: 0.09 }); else b.lit(1.3, () => pane(b, m, -w, w, v2, v3, -0.4, 0x7c4a2a)); if (near(b) && !blocked) { for (let i = 1; i < 6; i++) pane(b, m, -w + (2 * w * i) / 6 - 0.03, -w + (2 * w * i) / 6 + 0.03, v2, v3, -0.2, BRONZE); pane(b, m, -w, w, (v2 + v3) / 2 - 0.03, (v2 + v3) / 2 + 0.03, -0.18, BRONZE) }
  void L
  return m
}
const WARES = { 2: 3, 4: 4, 8: 1, 11: 2 }
function shops(b) {
  const q = D.shop
  for (let j = 0; j < 12; j++) {
    const m = shopFront(b, j), w = q.half, room = Object.entries(D.rooms).find(([, n]) => n === j)?.[0]
    const reveal = (deep, c = TUFA) => { for (const s of SIDES) { const k = [m(s * w, 0, 0), m(s * w, 0, -deep), m(s * w, q.door, -deep), m(s * w, q.door, 0)]; b.quad(...(s < 0 ? k : k.reverse()), c, 1, 0.8, 0.8, 1) } }
    if (j === D.way) { reveal(5.4, S.ivory); passage(b) } else if (room) { reveal(0.8); shopRoom(b, j, room) } else if (j in WARES) oldFace(b, [(u, v, h) => m(u, v - F, h - 0.05), 2 * w], F, F + q.door, C.wood, [{ u0: -w + 0.02, u1: w - 0.02, v0: F, v1: F + 2.5, kind: 'shop', goods: WARES[j] }], { flag: 0 })
    else if (j === D.stairs) { // the way up to the latrine: a stair behind a gate
      reveal(3.4); for (let i = 0; i < 9; i++) { const h = -0.9 - i * 0.28, y = i * 0.3; b.quad(m(-w, y, h), m(w, y, h), m(w, y + 0.3, h), m(-w, y + 0.3, h), dim(TRAV, 0.85)); b.quad(m(-w, y + 0.3, h), m(w, y + 0.3, h), m(w, y + 0.3, h - 0.28), m(-w, y + 0.3, h - 0.28), TRAV) } K.slab(b, A - D.rear - 0.9, A - D.rear, shopZ(j) - w, shopZ(j) + w, F, TRAV); pane(b, m, -w, w, 0, q.door, -3.4, dim(BRICK, 0.7)); b.at(A - D.rear - 0.25, F, shopZ(j), () => gate(b, 2 * w), pi / 2); K.framed(b, m, 1.75, 2.25, 1.5, 2.0, TRAV, ROSE, { t: 0.05, h: 0.05 })
    } else { // an office, shut: four folding leaves
      reveal(0.3); for (let i = 0; i < 4; i++) { const u = -w + (i + 0.5) * (w / 2), c = [MYRTLE, 0x8c4a35][j % 2]; pane(b, m, u - w / 4, u + w / 4, 0, q.door, -0.3, c); for (const [y0, y1] of [[0.2, 1.15], [1.35, 2.4]]) K.framed(b, m, u - 0.3, u + 0.3, y0, y1, dim(c, 0.7), c, { t: 0.07, h: -0.27 }) } bar(b, m, -w, 0.9, w, 0.9, 0.09, -0.16, P.iron, -0.24)
    }
  }
  // the end of the wall, by the doors to the Roman Forum: notices whitened and written in red
  const m = faceTo(A - D.rear, 37.55, pi / 2); K.ashlar(b, m, -3.3, 3.3, F, D.ceiling, TUFA, { course: 0.7, block: 1.6 }); K.framed(b, m, -2.2, 2.2, F + 1.2, F + 3.6, TRAV, 0xfaf0da, { t: 0.1 }); if (near(b)) for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) pane(b, m, -1.95 + k * 1.35, -0.85 + k * 1.35 - ((i * 7 + k) % 4) * 0.12, F + 1.45 + i * 0.25, F + 1.54 + i * 0.25, 0.075, i === 7 ? 0xa8302c : 0x6b4a38)
}
function gate(b, w) { b.both(() => { for (const y of [0.1, 1.0, 1.9]) b.box(0, y, 0, w, 0.07, 0.05, BRONZE, 'fbt'); for (let i = 0; i <= 10; i++) b.box((i / 10 - 0.5) * (w - 0.08), 0, 0, 0.05, 2.0, 0.05, BRONZE, 'fblr') }) }
function passage(b) {
  const z = shopZ(D.way), w = D.shop.half, x0 = A - D.rear, x1 = -21.7
  slabs(b, x1, x0, z - w, z + w, 2, 1); for (let i = 0; i < 3; i++) { const x = x1 - i * D.tread, y = F - D.step * (i + 1); b.quad([x, y, z - w], [x, y, z + w], [x, y + D.step, z + w], [x, y + D.step, z - w], dim(S.ivory, 0.8)); K.slab(b, i < 2 ? x - D.tread : -23, x, z - w, z + w, y + (i === 2 ? 0.035 : 0), WHITE) }
  pane(b, under(0, F + D.shop.door, z), -23, x0 - 0.8, -w, w, 0, TRAV)
  for (const [q, yaw] of [[z - w, 0], [z + w, pi]]) { const m = faceTo((x0 - 23) / 2, q, yaw), l = (x0 + 23) / 2; pane(b, m, -l, l, 0, 3.4, 0.012, S.ivory); K.veneer(b, m, -l + (yaw ? 0.9 : 0.01), l - (yaw ? 0.01 : 0.9), [[F, F + 1.1, DEEP, 0.03], [F + 1.1, F + 1.2, S.gilt, 0.04]], { du: 3 }) }
  lamp(b, -19.8, F + 2.3, z, 4.5, 0.7); if (near(b)) b.at(-19.8, F + D.shop.door, z, () => hanging(b, 0.7, 0.6))
}
function shopRoom(b, j, what) {
  const q = D.shop, z = shopZ(j), w = q.room2, x0 = q.room, x1 = q.back, mid = (x0 + x1) / 2, l = (x1 - x0) / 2, y = F + q.ceiling, hue = { gems: 0xd9a35e, garlands: 0xd98a78, office: 0xc9b07c }[what], dado = { gems: MYRTLE, garlands: DEEP, office: 0x7c3a2c }[what]
  K.paving(b, { x0, x1: A - D.rear, z0: z - w, z1: z + w, y: F, nx: 5, nz: 4, joint: 0, color: (i, k) => b.jit((i + k) % 2 ? TRAV : what === 'gems' ? 0xb56a52 : S.shade, 0.05) })
  for (const [m, h] of [[faceTo(x0, z, pi / 2), w], [faceTo(mid, z - w), l], [faceTo(mid, z + w, pi), l]]) { K.veneer(b, m, -h, h, [[F, F + 1.0, dado], [F + 1.0, F + 1.08, S.gilt, 0.02], [F + 1.08, y, hue]], { du: 2 }); if (near(b) && h === l) K.framed(b, m, -0.9, 0.9, F + 1.4, F + 2.7, dado, dim(hue, 1.1), { t: 0.06, h: 0.03 }) }
  const f = faceTo(x1, z, -pi / 2); skin(b, f, -w, w, F, y, hue, { holes: [[-q.half, q.half, F, F + q.door]], du: 9, dv: 9 }); K.joists(b, under(0, y, 0), x0, x1, z - w, z + w, { n: 6, deep: 0.16, wide: 0.16 })
  for (const s of SIDES) b.at(A - D.rear - 0.55, F, z + s * (q.half - 0.04), () => { b.box(0, 0, 0, 0.75, q.door - 0.1, 0.07, dado, 'fblrt') }) // leaves folded into the wall
  const [t0, t1] = inShop[what], table = (t, c = C.wood) => b.at(t[0], F, t[1], () => { b.box(0, t[4] - 0.1, 0, t[2], 0.1, t[3], c, 'fblrtd'); b.box(0, 0, 0, t[2] - 0.24, t[4] - 0.1, t[3] - 0.2, dim(c, 0.8), 'fblr') }), shelves = (t, fill) => b.at(t[0], F, t[1], () => { b.box(-t[2] / 2 + 0.03, 0, 0, 0.06, t[4], t[3], dim(C.wood, 0.7), 'rt'); for (const s of SIDES) b.box(0, 0, s * (t[3] / 2 - 0.04), t[2], t[4], 0.08, C.wood, 'fblrt'); const n = 4; for (let i = 0; i <= n; i++) { const v = 0.08 + (i * (t[4] - 0.24)) / n; b.box(0, v, 0, t[2], 0.06, t[3] - 0.1, C.wood, 'rtd'); if (i < n) fill(i, v + 0.06, t[3] - 0.3) } })
  const gem = [0x2fa36b, 0xc23a34, 0x3b78c4, 0xe0a13a, 0x8b4fa8, 0xd86f8e]
  if (what === 'gems') { // rings, seal stones and a wheel
    table(t0); shelves(t1, (i, v, l2) => { for (let k = 0; k < 5; k++) b.box(0.05, v, -l2 / 2 + (k + 0.5) * (l2 / 5), 0.4, 0.26, 0.42, k % 2 ? 0x9b5230 : 0x7a3a22, 'rfbt'), b.box(0.26, v + 0.1, -l2 / 2 + (k + 0.5) * (l2 / 5), 0.05, 0.08, 0.08, S.gilt, 'rfbt') })
    for (let i = 0; i < 9; i++) b.at(t0[0] - 1.1 + (i % 5) * 0.32, F + t0[4], t0[1] - 0.16 + ((i / 5) | 0) * 0.28, () => { b.box(0, 0, 0, 0.22, 0.04, 0.2, DARK, 'fblrt'); b.at(0, 0.04, 0, () => b.lathe([[0.055, 0], [0.075, 0.03], [0, 0.085]], 6, gem[i % 6])) }); b.at(t0[0] + 1.0, F + t0[4], t0[1], () => { b.at(0, 0.24, 0, () => b.lathe([[0.2, -0.03], [0.2, 0.03], [0, 0.03]], 10, S.shade), 0, 1, pi / 2); b.box(0, 0, 0, 0.12, 0.24, 0.3, C.wood, 'fblr') })
  } else if (what === 'garlands') { // roses, myrtle and scent for the goddess
    table(t0, 0x9b5a3a); shelves(t1, (i, v, l2) => { for (let k = 0; k < 6; k++) b.at(0.05, v, -l2 / 2 + (k + 0.5) * (l2 / 6), () => b.lathe([[0.05, 0], [0.12, 0.1], [0.1, 0.22], [0.04, 0.27], [0.07, 0.33]], 5, [0x7fb8b0, 0xd9a24a, 0xe3c6b0, 0x7a5aa0][(i + k) % 4])) })
    for (let i = 0; i < 7; i++) b.blob(t0[0] - 0.95 + i * 0.32, F + t0[4] + 0.1, t0[1] - 0.1 + (i % 2) * 0.22, 0.15, 0.12, 0.15, [ROSE, 0xf0d2c8, DEEP][i % 3], 6); for (const [k, yaw, zz] of [[0, 0, z - w + 0.05], [1, pi, z + w - 0.05]]) for (const u of [-1.4, 0, 1.4]) on(b, faceTo(mid, zz, yaw), u, F + 3.0, 0.02, () => garland(b, 1.3, 0.45, 0.11, [MYRTLE, ROSE, MYRTLE, 0xf0d2c8], 7)); for (const [p, r] of [[-18.3, -1.35], [-21.0, 1.5]]) b.at(p, F, z + r, () => { b.lathe([[0.18, 0], [0.3, 0.4], [0.26, 0.42]], 7, P.rope); for (let i = 0; i < 5; i++) b.blob(cos(i * 1.26) * 0.15, 0.48, sin(i * 1.26) * 0.15, 0.12, 0.12, 0.12, i % 2 ? ROSE : 0xf0d2c8, 5) })
  } else { // the delegates of a town far away: a table, a map, chests of letters
    table(t0); shelves(t1, (i, v, l2) => { for (let k = 0; k < 7; k++) { if ((i * 3 + k) % 5 === 0) continue; b.at(0.1, v + 0.08, -l2 / 2 + (k + 0.5) * (l2 / 7), () => b.limb([-0.25, 0, 0], [0.2, 0, 0], 0.075, 0.075, k % 2 ? P.linen : 0xd9b67e, 5)); b.at(0.1, v + 0.22, -l2 / 2 + (k + 0.6) * (l2 / 7), () => b.limb([-0.25, 0, 0], [0.18, 0, 0], 0.07, 0.07, 0xe8d3a0, 5)) } })
    b.box(t0[0], F + t0[4], t0[1] - 0.4, 0.5, 0.03, 0.7, P.linen, 'fblrt'); b.box(t0[0] + 0.05, F + t0[4], t0[1] + 0.5, 0.3, 0.05, 0.42, DARK, 'fblrt'); const m = faceTo(mid, z - w), o = 0.07; pane(b, m, -0.8, 0.8, F + 1.48, F + 2.62, o, 0xe9d3a0); if (near(b)) { pane(b, m, -0.78, 0.78, F + 1.85, F + 2.1, o + 0.012, 0x5f9fb0); for (const [p, r, c] of [[-0.4, 2.3, 0xc98a4a], [0.35, 2.35, MYRTLE], [-0.1, 1.65, 0xc98a4a]]) carved(b, (p2, v, h) => m(p2, v, h + o), p, F + r, [[-0.25, -0.1], [0.2, -0.14], [0.3, 0.08], [-0.1, 0.16]], c, 0.05) }
  }
  lamp(b, mid, F + 2.5, z, 4.5, 0.6); if (near(b)) b.at(mid, y - 0.16, z, () => hanging(b, 0.75, 0.6))
}
function bankers(b) { // a hall of square tufa pillars under two vaults
  const H = D.hall, y = H.floor, x0 = A - D.rear, x1 = H.wall, xm = A - D.inner, z0 = H.back, z1 = -25.66, s = H.size, spring = y + H.spring, z9 = -24.3
  for (let i = 0; i < 5; i++) { const z = z9 - i * D.tread, h = F + D.step * i; b.quad([x0, h, z], [x1, h, z], [x1, h + D.step, z], [x0, h + D.step, z], dim(S.ivory, 0.8)); K.slab(b, x0, x1, i < 4 ? z - D.tread : z1, z, h + D.step, WHITE) }
  K.paving(b, { x0, x1, z0, z1, y, nx: 6, nz: 13, joint: 0, color: (i, j) => b.jit((i + j) % 2 ? 0xb8866a : S.shade, 0.06) })
  const E = faceTo(x1, (D.head + z0) / 2, -pi / 2), W = faceTo(x0, 0, pi / 2), N = faceTo((x0 + x1) / 2, z0), l = (D.head - z0) / 2, hd = [[-H.door - H.doorHalf, -H.door + H.doorHalf, 0, y + H.high]], plaster = 0xf0dcb4, dadoC = 0x9c4a3a
  const band = (m, a, c, holes = []) => { skin(b, m, a, c, F, spring, plaster, { holes, du: 3, dv: 3, h: 0.01 }); K.veneer(b, m, a, c, [[F, y + 1.0, dadoC, 0.03], [y + 1.0, y + 1.1, S.gilt, 0.04]], { holes, du: 4 }) }
  band(E, -l, l); band(W, -D.head, -z0, hd); band(N, -(x1 - x0) / 2, (x1 - x0) / 2)
  // two scratched lines of the Aeneid are among the plan's signs; near them a face somebody drew while waiting
  if (near(b)) { const u = 33.0, v = 2.52, p = [[0.14, 0.02], [0.17, 0.12], [0.24, 0.15], [0.15, 0.24], [0.1, 0.36], [-0.08, 0.38], [-0.17, 0.2], [-0.1, 0.0]].map((q) => q.map((k) => k * 0.8)), c = 0x8a5a42; for (let i = 0; i < 7; i++) bar(b, W, u + p[i][0], v + p[i][1], u + p[i + 1][0], v + p[i + 1][1], 0.012, 0.012, c); bar(b, W, u + 0.03, v + 0.19, u + 0.07, v + 0.19, 0.015, 0.012, c) }
  // pillars, the flat arches between them, the vaults
  for (const z of H.pillars) { b.at(xm, y, z, () => { K.ashlar(b, faceTo(0, s / 2), -s / 2, s / 2, 0, spring - y - 0.5, TUFA, { course: 0.75, block: 2 }); for (const [m] of [[faceTo(0, -s / 2, pi)], [faceTo(s / 2, 0, pi / 2)], [faceTo(-s / 2, 0, -pi / 2)]]) K.ashlar(b, m, -s / 2, s / 2, 0, spring - y - 0.5, TUFA, { course: 0.75, block: 2 }); b.box(0, spring - y - 0.5, 0, s + 0.2, 0.24, s + 0.2, TRAV, 'fblrtd'); b.box(0, 0, 0, s + 0.14, 0.2, s + 0.14, TRAV, 'fblrt') })
    for (const [x, d] of [[x0, 1], [x1, -1]]) { b.box(x + d * 0.15, y, z, 0.3, spring - y - 0.5, s, TUFA, d > 0 ? 'fbr' : 'fbl'); b.box(x + d * 0.17, spring - y - 0.5 + y, z, 0.36, 0.24, s + 0.16, TRAV, d > 0 ? 'fbrtd' : 'fbltd') } }
  b.box(xm, spring - 0.26, (z0 + z9 + 0.3) / 2, s - 0.1, 0.26, z9 + 0.3 - z0, TRAV, 'lrdf')
  for (const [a, c] of [[x0, xm - s / 2 + 0.05], [xm + s / 2 - 0.05, x1]]) { const r = (c - a) / 2, m = (a + c) / 2, n = 8; for (let k = 0; k < 5; k++) { const p = z0 + ((z9 + 0.3 - z0) * k) / 5, q = z0 + ((z9 + 0.3 - z0) * (k + 1)) / 5; for (let i = 0; i < n; i++) { const t = (pi * i) / n, v = (pi * (i + 1)) / n, f = (g, z) => [m + cos(g) * r, spring + sin(g) * r * 0.95, z]; b.quad(f(t, q), f(v, q), f(v, p), f(t, p), (i + k) % 2 ? plaster : mix(plaster, ROSE, 0.22), 0.92, 0.92, 0.92, 0.92) } }
    for (const [z, yaw] of [[z0 + 0.01, 0], [z9 + 0.3, 0]]) { const f = faceTo(m, z, yaw), n2 = 8; if (z < -40) for (let i = 0; i < n2; i++) { const t = (pi * i) / n2, v = (pi * (i + 1)) / n2; b.tri(f(0, spring, 0), f(cos(t) * r, spring + sin(t) * r * 0.95, 0), f(cos(v) * r, spring + sin(v) * r * 0.95, 0), plaster) } else for (let i = 0; i < 10; i++) { const p = -r - 0.4 + ((2 * r + 0.8) * i) / 10, q = p + (2 * r + 0.8) / 10, h = (u) => (abs(u) >= r ? spring : spring + sqrt(r * r - u * u) * 0.95); b.quad(f(p, h(p), 0), f(q, h(q), 0), f(q, D.ceiling, 0), f(p, D.ceiling, 0), TUFA) } } }
  // side door: down to the street
  { const z = H.door, w = H.doorHalf, a = -17.3, m = (u, v, h) => [x0 + h, v, z - u]; doorFrame(b, m, w, y, y + H.high, 0.26); for (const e of SIDES) { const f = faceTo((x0 - 23) / 2, z + e * w, e > 0 ? pi : 0), l2 = (x0 + 23) / 2; pane(b, f, -l2, l2, 0, y + H.high, 0.008, dim(plaster, 0.92)) } K.slab(b, a, x0, z - w, z + w, y + 0.004, TRAV); for (let i = 0; i < 8; i++) { const x = a - i * D.tread, h = max(0, y - D.step * (i + 1)); b.quad([x, h, z - w], [x, h, z + w], [x, h + D.step, z + w], [x, h + D.step, z - w], dim(TRAV, 0.82)); K.slab(b, i < 7 ? x - D.tread : -23, x, z - w, z + w, h + (i === 7 ? 0.035 : 0), TRAV) } b.quad([-23, 3.6, z + w], [-23, 3.6, z - w], [x0, y + H.high, z - w], [x0, y + H.high, z + w], dim(plaster, 0.8)) }
  // money and old silver
  const [t1, t2, t3, cab] = hallThings, top = (t, c = C.wood) => { b.box(0, t[4] - 0.09, 0, t[2], 0.09, t[3], c, 'fblrtd'); for (const e of SIDES) for (const k of SIDES) b.box(e * (t[2] / 2 - 0.1), 0, k * (t[3] / 2 - 0.1), 0.1, t[4] - 0.09, 0.1, dim(c, 0.8), 'fblr') }
  b.at(t1[0], y, t1[1], () => { top(t1); for (let i = 0; i < 8; i++) b.at(-0.55 + (i % 4) * 0.2, t1[4], -0.2 + ((i / 4) | 0) * 0.2, () => b.lathe([[0.065, 0], [0.065, 0.05 + ((i * 3) % 4) * 0.05], [0, 0.055 + ((i * 3) % 4) * 0.05]], 6, i % 3 ? S.gilt : 0xc9c4b8)); b.box(0.45, t1[4], 0, 0.36, 0.2, 0.5, dim(C.wood, 0.7), 'fblrt'); b.limb([0.05, t1[4], 0.1], [0.05, t1[4] + 0.55, 0.1], 0.02, 0.02, BRONZE, 4); b.box(0.05, t1[4] + 0.5, 0.1, 0.5, 0.025, 0.025, BRONZE, 'fblrt'); for (const e of SIDES) b.at(0.05 + e * 0.23, t1[4] + 0.2, 0.1, () => b.both(() => b.lathe([[0, 0], [0.09, 0.03]], 6, S.gilt))) })
  const vessel = (i, k = 1) => { const c = i % 2 ? 0xd3cfc4 : S.gilt; b.lathe([[[0.07, 0], [0.03, 0.08], [0.14, 0.2], [0.15, 0.32], [0.12, 0.32]], [[0.06, 0], [0.14, 0.14], [0.07, 0.3], [0.1, 0.38]], [[0.05, 0], [0.2, 0.06], [0.22, 0.1], [0, 0.06]]][i % 3].map((q) => [q[0] * k, q[1] * k]), 7, c) }
  b.at(t2[0], y, t2[1], () => { top(t2, 0x9b5a3a); for (let i = 0; i < 5; i++) b.at((i % 2) * 0.24 - 0.12, t2[4], -0.72 + i * 0.36, () => vessel(i)) }); b.at(cab[0], y, cab[1], () => { b.box(0.31, 0, 0, 0.08, cab[4], cab[3], dim(C.wood, 0.7), 'lt'); for (const e of SIDES) b.box(0, 0, e * (cab[3] / 2 - 0.04), cab[2], cab[4], 0.08, C.wood, 'fblrt'); for (let r = 0; r < 4; r++) { b.box(0, 0.1 + r * 0.62, 0, cab[2], 0.06, cab[3] - 0.1, C.wood, 'ltd'); if (r < 3) for (let i = 0; i < 5; i++) b.at(-0.05, 0.16 + r * 0.62, -0.9 + i * 0.45, () => vessel(i + r, 1.1)) } })
  b.at(t3[0], y, t3[1], () => { b.box(0, 0, 0, 2.2, 0.75, 0.9, 0x6d3c24, 'fblr'); b.at(0, 0.75, 0, () => b.at(0, 0, 0, () => b.lathe([[0.45, -1.1], [0.45, 1.1]], 6, 0x7a4630, 0, pi), 0, [1, 0.55, 1], 0, pi / 2)); for (const e of [-0.8, 0, 0.8]) { b.box(e, 0, 0.46, 0.12, 0.78, 0.04, P.iron, 'flr') } b.box(0, 0.5, 0.48, 0.24, 0.26, 0.07, S.gilt, 'flrtd') })
  for (const z of [-28.4, -35.6]) { for (const x of [-15.2, -11.7]) { lamp(b, x, y + 2.65, z, 4.2, 0.6); if (near(b)) b.at(x, spring + 1.3, z, () => hanging(b, 1.75, 0.7)) } }
}
const halls = (b) => { walks(b); shops(b); bankers(b) }

// ------------------------------------------------------------------------------------------------------------ the room of Venus
function cella(b) {
  axis(b, () => room(b)); for (const s of SIDES) { lamp(b, A + s * 2.95, POD + 3.0, -37.45, 6.5, 0.9); lamp(b, A + s * 1.2, POD + 6.1, -31.5, 5, 0.7) }
}
function room(b) {
  const w = D.cellaIn, y = POD, z1 = D.cellaDoor, z0 = D.cellaBack, mid = (z0 + z1) / 2, l = (z1 - z0) / 2, base = 0.72, one = 3.5, v1 = y + base + one, v2 = v1 + 0.95, two = 2.35, v3 = v2 + two, spring = v3 + 0.45, zs = range(6).map((i) => D.insideFrom - D.gap * i), GIALLO = S.giallo
  // floor: long panels of yellow marble, framed by bands of the purple-veined one, small squares where the bands cross
  { const x = 2.85, zf = z0, U = 1.475, V = 0.908, t = 0.343, nx = 4, nz = 11, X0 = -(nx * U - t) / 2; K.slab(b, -w, w, zf, z1, y, S.pavonazzetto); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = X0 + i * U, c = z1 - 0.25 - j * V; K.slab(b, a, a + U - t, c - V + t, c, y + 0.018, b.jit(mix(GIALLO, S.luna, 0.3), 0.08)); if (i < nx - 1 && j < nz - 1) K.slab(b, a + U - t, a + U, c - V, c - V + t, y + 0.018, PORTA) } void x }
  const wallHue = mix(WHITE, ROSE, 0.14)
  for (const s of SIDES) {
    const m = faceTo(s * w, mid, (-s * pi) / 2), U = (z) => s * (z - mid)
    K.veneer(b, m, -l, l, [[y, y + base, S.pavonazzetto], [y + base, v1, wallHue], [v1, v2, ROSE], [v2, v3, WHITE], [v3, spring, S.ivory]], { du: 1.9 })
    // two rows of columns before the wall, purple-veined below and pink above, with flat ones behind; cupids run along the frieze between them
    const x = s * D.innerX
    b.box(s * (w - 0.3), y, mid, 0.6, 0.12, 2 * l, S.ivory, 'lrt')
    for (const z of zs) { b.box(s * (w - 0.33), y + 0.1, z, 0.66, base - 0.1, 0.62, WHITE, 'fblrt'); b.at(x, y + base, z, () => column(b, { ...orderOf(one, 0.19), shaft: S.pavonazzetto, slim: true })); on(b, m, U(z), y + base, 0, () => K.pilaster(b, { w: 0.4, h: one, out: 0.07, shaft: S.pavonazzetto, flutes: 0 })); b.box(s * (w - 0.33), v1, z, 0.66, 0.95, 0.5, S.ivory, 'fblrd'); b.box(s * (w - 0.35), v2 - 0.14, z, 0.78, 0.14, 0.62, WHITE, 'fblrtd'); b.at(x, v2, z, () => column(b, { ...orderOf(two, 0.14), shaft: PORTA, slim: true })) }
    b.box(s * (w - 0.32), v3, mid, 0.64, 0.2, 2 * l, S.ivory, 'lrd'); b.box(s * (w - 0.35), v3 + 0.2, mid, 0.78, 0.25, 2 * l, S.gilt, 'lrtd'); bar(b, m, -l, v1 + 0.07, l, v1 + 0.07, 0.14, 0.1, WHITE); bar(b, m, -l, v2 - 0.08, l, v2 - 0.08, 0.16, 0.16, WHITE)
    for (let k = 0; k < 5; k++) { const u = U(bayZ(k)); for (const e of SIDES) cupid(b, m, u + e * 0.34, v1 + 0.15, 0.66, e, ['shield', 'quiver', 'cup'][(k + (e > 0)) % 3]); K.niche(b, m, u, v2 + 0.45, 0.72, 1.35, 0.02, { back: k % 2 ? S.pavonazzetto : ROSE, t: 0.08, gable: k % 2 === 0 }); treasure(b, m, u, k, s) }
  }
  // barrel vault of slanting squares
  { const n = 12, k = 8, P0 = (i, j, r = w) => { const a = (pi * i) / n, z = z0 + ((z1 - z0) * j) / k; return [cos(a) * r, spring + sin(a) * r, z] }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { b.quad(P0(i, j + 1), P0(i + 1, j + 1), P0(i + 1, j), P0(i, j), S.ivory); const q = [P0(i + 0.5, j + 0.95, w - 0.05), P0(i + 0.95, j + 0.5, w - 0.05), P0(i + 0.5, j + 0.05, w - 0.05), P0(i + 0.05, j + 0.5, w - 0.05)]; b.quad(...q, (i + j) % 2 ? BLUSH : MIST); const r = [P0(i + 0.5, j + 0.64, w - 0.1), P0(i + 0.62, j + 0.5, w - 0.1), P0(i + 0.5, j + 0.36, w - 0.1), P0(i + 0.38, j + 0.5, w - 0.1)]; b.quad(...r, S.gilt) } }
  // wall with the door, and the wall round the apse
  const f = faceTo(0, z1, pi), g = faceTo(0, z0), dy = y + D.spring, lun = (m, c) => { for (let i = 0; i < 12; i++) { const a = (pi * i) / 12, e = (pi * (i + 1)) / 12; b.tri(m(0, spring, 0), m(cos(a) * w, spring + sin(a) * w, 0), m(cos(e) * w, spring + sin(e) * w, 0), c) } }
  { const h = D.door; for (const e of SIDES) skin(b, f, e < 0 ? -w : h, e < 0 ? -h : w, y, dy, wallHue, { du: 9, dv: 9 }); K.overArch(b, f, h, dy, w, spring, wallHue, { n: 16 }); K.wedges(b, f, h, 0.36, dy, GIALLO, { n: 11, h: 0.08, other: S.gilt }); lun(f, WHITE); for (const e of SIDES) K.framed(b, f, e * 2.75 - 0.9, e * 2.75 + 0.9, y + 0.9, y + 4.2, GIALLO, ROSE, { t: 0.1 }) }
  const ar = D.apse, as = y + 4.9
  for (const e of SIDES) { skin(b, g, e < 0 ? -w : ar, e < 0 ? -ar : w, y, as, wallHue, { du: 9, dv: 9 }); on(b, g, e * (ar + 0.42), y, 0, () => { b.box(0, 0, 0.3, 0.72, base, 0.66, WHITE, 'flrt'); b.at(0, base, 0.36, () => column(b, { ...orderOf(as - y - base, 0.24), shaft: S.pavonazzetto })) }) }
  K.overArch(b, g, ar, as, w, spring, wallHue, { n: 16 }); K.wedges(b, g, ar, 0.4, as, S.gilt, { n: 13, h: 0.14, other: ROSE }); for (const e of SIDES) cupid(b, (u, v, h) => g(u, v, h * 1.5), e * 2.5, as + 1.75, 1.15, -e, 'up'); lun(g, WHITE)
  { // the star that was seen after Caesar died, over the arch
    const m = [0, spring + 1.5]; for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, r = i % 2 ? 0.55 : 0.95, q = (t, k) => g(m[0] + cos(t) * k, m[1] + sin(t) * k, 0.04); b.tri(g(m[0], m[1], 0.12), q(a - 0.26, 0.24), q(a, r), S.gilt); b.tri(g(m[0], m[1], 0.12), q(a, r), q(a + 0.26, 0.24), dim(S.gilt, 0.8)) } }
  { const m = arcIn(0, z0, ar, 0), n = 12, V = (pi / 2) * ar, deep = (z0 - D.apseBack) / ar, sq = (p) => [p[0], p[1], z0 + (p[2] - z0) * deep], mm = (u, v, h) => sq(m(u, v, h)); K.veneer(b, mm, -V, V, [[y, y + 1.4, 'pavonazzetto'], [y + 1.4, y + 1.52, WHITE, 0.05], [y + 1.52, as - 0.24, S.pavonazzetto], [as - 0.24, as, WHITE, 0.08]], { du: (2 * V) / n, curved: true }); for (let i = 0; i < n; i++) for (const [v0, v1] of [[y + 1.62, y + 2.55], [y + 2.65, y + 3.55], [y + 3.65, as - 0.34]]) { const u = -V + (2 * V * i) / n, k = (2 * V) / n; if ((i + (v0 > y + 2.6) + (v0 > y + 3.6)) % 2) b.quad(mm(u, v0, 0.02), mm(u + k, v0, 0.02), mm(u + k, v1, 0.02), mm(u, v1, 0.02), b.jit(mix(GIALLO, S.luna, 0.2), 0.07)) } for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const Q = (p, q) => { const a = -pi / 2 + (pi * p) / n, k = (pi / 2) * (q / 5); return [sin(a) * ar * cos(k), as + sin(k) * ar, z0 - cos(a) * ar * cos(k) * deep] }; b.quad(Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1), j % 2 ? ((i % 2) ? S.gilt : WHITE) : (i % 2) ? WHITE : ROSE) } for (let i = 0; i < n; i++) { const p = mm(-V + (2 * V * i) / n, 0, 0), q = mm(-V + (2 * V * (i + 1)) / n, 0, 0); b.tri([0, y + 0.01, z0], [q[0], y + 0.01, q[2]], [p[0], y + 0.01, p[2]], S.pavonazzetto) } }
  // Venus on her base, Cleopatra and Caesar beside her
  b.at(0, y, -39.0, () => { b.box(0, 0, 0, 2.3, 0.22, 2.0, S.ivory, 'flrt'); b.box(0, 0.22, 0, 1.9, 0.95, 1.6, WHITE, 'flr'); b.box(0, 1.17, 0, 2.15, 0.18, 1.85, S.ivory, 'flrtd'); K.framed(b, faceTo(0, 0.8), -0.8, 0.8, 0.34, 1.06, S.gilt, DEEP, { t: 0.06 }); b.at(0, 1.35, 0.05, () => venus(b, 2), 0, 3.7) })
  b.at(things.pearls[0], y, things.pearls[1], () => pearls(b), 0.35); b.at(things.altar[0], y, things.altar[1], () => { b.box(0, 0, 0, 0.8, 0.14, 0.8, S.ivory, 'fblrt'); b.box(0, 0.14, 0, 0.62, 0.72, 0.62, WHITE, 'fblr'); b.box(0, 0.86, 0, 0.8, 0.14, 0.8, S.ivory, 'fblrtd'); b.at(0, 0.8, 0.32, () => garland(b, 0.5, 0.2, 0.07, [MYRTLE, ROSE], 5)); b.lathe([[0.1, 1.0], [0.3, 1.12], [0.26, 1.14], [0, 1.08]], 8, S.gilt); for (let i = 0; i < 6; i++) b.blob(cos(i) * 0.13, 1.17, sin(i * 1.05) * 0.13, 0.09, 0.08, 0.09, i % 2 ? ROSE : 0xf0d2c8, 5) }, -0.3)
  for (const s of SIDES) { b.at(s * 2.95, y, -37.45, () => K.lampStand(b, 2.55), 0, [0.8, 1, 0.8]) ; b.at(s * 1.2, spring + 3.8, -31.5, () => hanging(b, 5.3, 1.0)) }
}
function treasure(b, m, u, k, s) {
  const y = POD
  if (k === 0) { // Ajax and Medea by Timomachus, each brooding before the deed
    K.framed(b, m, u - 0.62, u + 0.62, y + 1.15, y + 3.5, S.gilt, s < 0 ? 0x35506a : 0x6a4a3a, { t: 0.09, h: 0.06 }); const o = 0.115, h = (p, v, pts, c) => carved(b, (a, d, e) => m(a, d, o + e * 0.35), u + p, y + v, pts, c, 0.05), skinC = 0xd99a6a
    pane(b, m, u - 0.52, u + 0.52, y + 1.25, y + 1.7, 0.1, 0x9a6b3e)
    if (s < 0) { h(-0.05, 1.5, [[-0.3, 0], [0.32, 0], [0.34, 0.5], [0.12, 0.6], [0.16, 1.0], [-0.2, 1.0], [-0.3, 0.45]], 0xa8433a); h(0.08, 2.65, HEAD(0.125), skinC); h(0.06, 2.75, [[-0.12, -0.02], [0.11, 0.02], [0.06, 0.1], [-0.08, 0.1]], 0x4a2c20); h(0.2, 2.1, [[-0.06, 0], [0.08, 0.02], [0.02, 0.45], [-0.08, 0.42]], skinC); bar(b, m, u - 0.4, y + 1.5, u - 0.32, y + 2.5, 0.05, 0.14, 0xd3cfc4); for (const e of [0, 1]) h(-0.36 + e * 0.12, 1.4, [[-0.1, 0], [0.14, 0], [0.1, 0.1], [-0.08, 0.1]], 0xc9b49a) } // Ajax sits, sword at hand, among slaughtered sheep
    else { h(0.1, 1.45, [[-0.2, 0], [0.22, 0], [0.16, 0.7], [0.18, 1.15], [-0.14, 1.15], [-0.14, 0.7]], 0x7a4a86); h(0.12, 2.77, HEAD(0.12), skinC); h(0.14, 2.88, [[-0.11, -0.04], [0.13, -0.16], [0.12, 0.05], [-0.04, 0.09]], 0x4a2c20); bar(b, m, u - 0.02, y + 2.0, u + 0.24, y + 2.25, 0.04, 0.15, 0xd3cfc4); for (const e of [-0.4, -0.22]) { h(e, 1.45, [[-0.08, 0], [0.08, 0], [0.06, 0.42], [-0.06, 0.42]], 0xe8d3a0); h(e, 1.96, HEAD(0.07), skinC) } } // Medea with the sword, her boys at play
    return
  }
  if (k < 4) { // the gem cabinets
    const gem = [0x2fa36b, 0xc23a34, 0x3b78c4, 0xe9b23a, 0x8b4fa8, 0xe07f9a, 0x55c0c4]
    on(b, m, u, y, 0.34, () => { b.box(0, 0, 0, 1.12, 0.1, 0.62, DARK, 'flrt'); for (const e of SIDES) b.box(e * 0.5, 0.1, 0, 0.12, 0.62, 0.52, 0x7a3a22, 'flr'); b.box(0, 0.72, 0, 1.16, 0.1, 0.62, 0x9b5230, 'flrtd'); b.box(0, 0.82, -0.16, 1.08, 1.4, 0.24, 0x5a2c20, 'flr'); b.box(0, 2.22, -0.12, 1.24, 0.12, 0.4, S.gilt, 'flrtd'); b.tri([-0.6, 2.34, 0.06], [0.6, 2.34, 0.06], [0, 2.62, 0.06], 0x9b5230); for (const e of SIDES) b.box(e * 0.56, 0.82, -0.02, 0.07, 1.4, 0.09, S.gilt, 'flr')
      const f = faceTo(0, -0.04); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const p = -0.36 + i * 0.24, q = 0.98 + r * 0.32, c = gem[(i * 3 + r * 2 + k + (s > 0 ? 3 : 0)) % 7]; pane(b, f, p - 0.1, p + 0.1, q - 0.13, q + 0.13, 0.01, 0xf3e6c8); b.lit(0.18, () => { const O = f(p, q, 0.07), e = [[0.07, 0], [0, 0.09], [-0.07, 0], [0, -0.09]]; for (let n = 0; n < 4; n++) b.tri(O, f(p + e[n][0], q + e[n][1], 0.015), f(p + e[(n + 1) % 4][0], q + e[(n + 1) % 4][1], 0.015), n % 2 ? c : dim(c, 0.75)) }) } })
    return
  }
  on(b, m, u, y, 0.42, () => { // Cleopatra in gilded bronze on the goddess's right, Caesar with a star above his head on her left
    b.box(0, 0, 0, 0.86, 0.14, 0.76, S.ivory, 'flrt'); b.box(0, 0.14, 0, 0.72, 0.76, 0.62, s < 0 ? S.serpentine : DEEP, 'flr'); b.box(0, 0.9, 0, 0.84, 0.12, 0.74, WHITE, 'flrtd')
    b.at(0, 1.02, 0, () => { if (s < 0) { const g = S.gilt; K.figure(b, 'lady', { stone: g, robe: g, cloak: dim(g, 0.8), metal: g, spear: false }); b.at(0, 0.985, 0, () => { b.lathe([[0.062, -0.03], [0.066, 0.015]], 9, S.serpentine); b.lathe([[0.07, -0.13], [0.074, 0.0], [0.05, 0.05], [0, 0.06]], 8, dim(g, 0.62), 0.75, tau - 0.75); b.limb([0, 0.02, 0.06], [0, 0.085, 0.075], 0.011, 0.014, g, 4) }); b.at(0.22, 0.6, 0.17, () => b.limb([0, -0.08, 0], [0, 0.14, 0.02], 0.012, 0.03, S.serpentine, 5)) } else { K.figure(b, 'toga', { stone: BRONZE, robe: BRONZE, cloak: dim(BRONZE, 0.8), spear: false }); for (let i = 0; i < 8; i++) b.at(0, 1.13, 0, () => b.relief([[0.013, 0.012], [0, i % 2 ? 0.045 : 0.075], [-0.013, 0.012]], 0.02, S.gilt), 0, 1, 0, (i * tau) / 8); b.limb([0, 1.0, -0.01], [0, 1.12, -0.01], 0.006, 0.006, S.gilt, 4) } }, 0, 2.2)
  })
}
function pearls(b) { // a breastplate sewn with small, dull pearls from Britain, on a stand
  b.box(0, 0, 0, 0.84, 0.16, 0.84, S.ivory, 'fblrt'); b.box(0, 0.16, 0, 0.64, 0.8, 0.64, DEEP, 'fblr'); b.box(0, 0.96, 0, 0.78, 0.12, 0.78, WHITE, 'fblrtd'); b.box(0, 1.08, 0, 0.08, 0.3, 0.08, C.wood, 'fblr')
  const R = [[0.24, 1.32], [0.2, 1.55], [0.29, 1.95], [0.25, 2.18], [0.13, 2.3]], c = 0x7c5a48, n = 12, at = (a, t) => { let i = 0; while (i < 3 && R[i + 1][1] < t) i++; const [p, q] = [R[i], R[i + 1]], r = p[0] + ((q[0] - p[0]) * (t - p[1])) / (q[1] - p[1]) + 0.012; return [sin(a) * r, t, cos(a) * r * 0.74] }
  b.at(0, 0, 0, () => b.lathe(R, n, c), 0, [1, 1, 0.74]); b.at(0, 0, 0, () => b.lathe([[0.135, 2.28], [0.15, 2.33], [0.11, 2.34]], 10, S.gilt), 0, [1, 1, 0.74]); for (const s of SIDES) b.limb([s * 0.24, 2.14, 0], [s * 0.36, 2.0, 0.02], 0.09, 0.11, c, 6)
  b.lit(0.12, () => { for (let r = 0; r < 8; r++) for (let i = -4; i <= 4; i++) { const p = at((i + (r % 2) * 0.5) * 0.3, 1.38 + r * 0.108); b.at(p[0], p[1], p[2], () => b.lathe([[0.034, 0], [0, 0.034]], 4, 0xe9e2d6), (i + (r % 2) * 0.5) * 0.3, 1, pi / 2) } })
  for (let i = -3; i <= 3; i++) { const p = at(i * 0.36, 1.33); b.at(p[0], p[1], p[2], () => b.both(() => b.quad([-0.055, -0.24, 0.03], [0.055, -0.24, 0.03], [0.05, 0, 0], [-0.05, 0, 0], i % 2 ? DEEP : S.gilt)), i * 0.36) }
}

// Stands in for `halls` and `cella` while they are not loaded: shops, gates and temple doors shut.
const shut = (b) => {
  const r = A + D.rear, l = A - D.rear, g = D.toAugustus, y = D.ceiling, q = D.shop
  for (const [x0, x1, z0, z1] of [[A + 13.7, r, D.head, 40.85], [l, A - 13.7, D.head - 0.3, 40.85], [A - 13.7, A + 13.7, D.colZ + 0.6, 40.85]]) K.slab(b, x0, x1, z0, z1, F, mix(dim(WHITE, 0.97), S.pavonazzetto, 0.1))
  for (const [x0, x1, z0, z1] of [[A + D.col + 0.3, r, D.head + 0.95, 40.85], [l, A - D.col - 0.3, D.head, 40.85], [A - D.col - 0.3, A + D.col + 0.3, D.colZ + 0.3, 40.85]]) pane(b, under(0, y, 0), x0, x1, z0, z1, 0, mix(dim(S.luna, 0.88), mix(BLUSH, MIST, 0.5), 0.42))
  const lv = b.level; b.level = 1; for (const [x, z] of innerCols) b.at(x, F, z, () => column(b, orderOf(D.order, 0.27))); b.level = lv
  const E = faceTo(r, 0, -pi / 2), W = faceTo(l, 0, pi / 2), N = faceTo(A, D.rearZ, pi)
  for (const [m, a, c] of [[E, D.head, D.rearZ], [N, -D.rear, D.rear]]) K.veneer(b, m, a, c, [[F, F + 1.25, S.pavonazzetto], [F + 1.25, F + 1.4, ROSE, 0.04], [F + 1.4, y, WHITE]], { du: 99 })
  const door = (m, u, w, h, base = F) => { K.framed(b, m, u - w - 0.34, u + w + 0.34, base, base + h + 0.4, WHITE, BRONZE, { t: 0.34, h: 0.06 }); for (const e of SIDES) for (const [a, c] of [[0.08, 0.46], [0.54, 0.92]]) K.framed(b, m, u + e * w * 0.5 - w * 0.36, u + e * w * 0.5 + w * 0.36, base + h * a, base + h * c, dim(BRONZE, 0.62), BRONZE, { t: 0.1, h: 0.1 }); pane(b, m, u - 0.025, u + 0.025, base, base + h, 0.12, dim(BRONZE, 0.4)) }
  door(E, g.z, g.half, g.high - F); for (const e of SIDES) door(faceTo(D.X + e * 0.1, D.toTrajan.z, (e * pi) / 2), 0, D.toTrajan.half, D.toTrajan.high, 0); for (const x of D.gates) { door(N, A - x, D.gate.half, D.gate.high - F); door(faceTo(x, D.Z - 0.5), 0, D.gate.half, D.gate.high, 0) }
  pane(b, W, -40.85, -D.head, F, y, 0, TUFA)
  range(12).forEach((j) => { const u = -shopZ(j), w = q.half, v = F + q.door; K.framed(b, W, u - w - 0.1, u + w + 0.1, F, v + 0.1, TRAV, [MYRTLE, 0x8c4a35][j % 2], { t: 0.1, h: 0.05 }); pane(b, W, u - w, u + w, v + q.lintel, v + q.lintel + q.window, 0.05, 0x4a2c20); for (let i = 0; i < 6; i++) { const a = (pi * i) / 6, c = (pi * (i + 1)) / 6, s = v + q.lintel + q.window + q.second; b.tri(W(u, s, 0.05), W(u + cos(a) * w, s + sin(a) * w * q.round, 0.05), W(u + cos(c) * w, s + sin(c) * w * q.round, 0.05), dim(BRICK, 0.86)) } })
  const H = D.hall, m = faceTo((l + H.wall) / 2, D.head - 0.3), w = (H.wall - l) / 2; pane(b, m, -w - 0.3, w + 0.75, F, y + 0.6, 0, TUFA); pane(b, under(0, y, 0), l, A - D.col + 0.3, D.head - 0.3, D.head, 0, S.ivory); for (const e of SIDES) { K.framed(b, m, e * w * 0.5 - 1.3, e * w * 0.5 + 1.3, F, F + 4.6, TRAV, DEEP, { t: 0.2, h: 0.05 }) }
  for (const [z, w2, h] of [[H.door, H.doorHalf, 3.6], [shopZ(D.way), q.half, 3.4]]) door(faceTo(q.out + 0.3, z, -pi / 2), 0, w2, h, 0)
  axis(b, () => { for (const s of SIDES) b.at(s * D.door, POD, D.cellaFront - 0.5, () => leaf(b, D.door - 0.005), 0, [-s, 1, 1]); b.box(0, POD + 0.03, D.cellaFront - 0.5, 0.12, D.spring + D.door - 0.12, 0.18, dim(BRONZE, 0.8), 'fblrt') })
}
const wt = walls.trajan
export default {
  id: 'caesar', kind: 'grand', name: 'Forum of Caesar', sub: 'Imperial forums, as it stood about AD 113', notes: [
    { kind: 'known', text: 'In January 49 BC building may have begun, but no temple stood here yet. Caesar opened his forum in September 46 BC. The temple shown is Trajan’s rebuilding, dedicated in AD 113.' },
    { kind: 'known', text: 'The temple’s front has no steps. Two narrow stairs hide at its sides, and behind the high front wall lies a platform like a speaker’s stage. The columns stand unusually close, wrote Vitruvius.' },
    { kind: 'known', text: 'Early in 44 BC the whole Senate came to Caesar here with new honours. He stayed in his chair. Suetonius says nothing made him more deadly enemies.' },
    { kind: 'known', text: 'Caesar’s own horse had front hooves split like toes, and let nobody else ride it. Statius describes a horse here first made for Alexander the Great; it may be the same statue.' },
    { kind: 'known', text: 'Caesar gave the temple six cabinets of cut gems, a breastplate of British pearls and two paintings by Timomachus. A golden Cleopatra stood beside the goddess. Where each stood is guessed.' },
    { kind: 'likely', text: 'Venus’s children, the cupids, decorated the temple, killing bulls and carrying garlands. Inside were purple-veined and pink columns and a yellow floor: pieces were found. Their exact places are likely, not certain.' },
    { kind: 'likely', text: 'The walks probably had two storeys: about 14 metres of columns before the roof. Little of the upper one was found, so it may have been a plain wall instead.' },
    { kind: 'likely', text: 'Shops or offices opened off the walk under the Capitol hill. Trajan’s builders put a half-round latrine above them, and a hall of tufa pillars beside the temple. Later lists name a bankers’ hall.' },
    { kind: 'guessed', text: 'The pink and green, the figures in the gable, what each shop sold, how Venus looked and the four doors to the Argiletum. The temple’s middle gap is widened so that you can walk in.' },
  ],
  pieces: {
    temple: { w: 19, d: 28, h: 18, versions: ['near', 'far'], cell: 0.28, draw: temple },
    court: { w: 40, d: 84, h: 11, versions: ['near', 'far'], cell: 0.34, draw: court },
    side: { w: 14, d: 84, h: 13, versions: ['near', 'far'], cell: 0.34, draw: side },
    'wall-trajan': { w: wt.long, d: 1.3, h: D.shared, versions: ['near', 'far'], cell: 0.35, draw: (b) => K.sharedWall(b, { long: wt.long, doors: wt.doors, high: D.shared }) },
    halls: { versions: ['near'], cell: 0.33, reach: 9, strength: 0.75, draw: halls },
    cella: { versions: ['near'], cell: 0.2, reach: 10, strength: 0.8, draw: cella },
    shut: { versions: ['near'], cell: 0.5, draw: shut },
  },
}
