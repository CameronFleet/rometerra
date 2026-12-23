// The Portico of Octavia as Septimius Severus rebuilt it after a fire, in AD 203: a gabled gate with two fronts, a colonnade round a court, the temples of Juno Regina and Jupiter Stator side by side.
// Four pieces: `gate`, `portico` (walls, columns, roofs, the library doors), `temples`, `court` (Alexander's riders, Cornelia, altars, people). All measures come from gallery/plan/octavia.js.
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { D, inner, outer, cornelia, altars, people } from '../gallery/plan/octavia.js'
const pi = Math.PI, { sin, cos, abs, max, min, round } = Math, SIDES = [1, -1]
const { STONE: S, range, faceTo, under, pane } = K
const { G, F, wall: W, col: P, edge: E, gate: Q, temple: M } = D
const WHITE = [1.12, 1.06, 0.9], PALE = S.ivory, MARBLE = [0xf3ead6, 0xe4d9c4, 0xeee2c8, 0xd9cfbc], GREEN = 0x8fab90, GREY = 0xa9a7a6, WINE = 0x7a2f35, OCHRE = 0xe0ac5c, TEAL = 0x2f7078, PLASTER = [1.06, 0.93, 0.7], GILT = S.gilt, BRONZE = 0x9a6a34, DARK = 0x5a3a24, SAND = 0xe3cda2
const near = (b) => b.level === 2
const at = (b, x, y, z, fn, yaw = 0, s = 1) => b.at(x, y, z, fn, yaw, s)
// A band between two rectangles { x, z0, z1 } at their heights, all the way round. From a wide low one to a narrow high one it looks up and out. gap: half the width left open in the front. n: pieces a side.
function band(b, A, ya, B, yb, color, { gap = 0, n = 1, sides = 'frbl' } = {}) {
  const q = (p, r, u, v) => { for (let i = 0; i < n; i++) { const t = (a, c, k) => a.map((e, j) => e + (c[j] - e) * k), c = typeof color === 'function' ? color(i) : color; b.quad(t(p, r, i / n), t(p, r, (i + 1) / n), t(v, u, (i + 1) / n), t(v, u, i / n), c) } }
  const a = (s, z) => [s * A.x, ya, z], c = (s, z) => [s * B.x, yb, z]
  if (sides.includes('f')) { if (gap) { q(a(-1, A.z1), [-gap, ya, A.z1], [-gap, yb, B.z1], c(-1, B.z1)); q([gap, ya, A.z1], a(1, A.z1), c(1, B.z1), [gap, yb, B.z1]) } else q(a(-1, A.z1), a(1, A.z1), c(1, B.z1), c(-1, B.z1)) }
  if (sides.includes('r')) q(a(1, A.z1), a(1, A.z0), c(1, B.z0), c(1, B.z1))
  if (sides.includes('b')) q(a(1, A.z0), a(-1, A.z0), c(-1, B.z0), c(1, B.z0))
  if (sides.includes('l')) q(a(-1, A.z0), a(-1, A.z1), c(-1, B.z1), c(-1, B.z0))
}
const rect = (x, z0, z1) => ({ x, z0, z1 })
// A palm leaf on a block for a roof's top and corners, seen from both sides.
function palm(b, w, h) { if (b.level) b.box(0, -0.25, 0, w * 0.5, 0.45, 0.4, WHITE, 'fblrt'); b.both(() => { const p = b.level ? [[0.16, 0.12], [0.5, 0.42], [0.34, 0.5], [0.3, 0.8], [0.14, 0.76], [0, 1]] : [[0.45, 0.4], [0, 1]]; for (const s of SIDES) p.slice(1).forEach((q, i) => b.tri([0, 0.1, 0], [s * p[i][0] * w, 0.1 + p[i][1] * h, 0], [s * q[0] * w, 0.1 + q[1] * h, 0], i % 2 ? dim(GILT, 0.8) : GILT)) }) }
// A column of the long rows: 36 triangles.
function shaft(b, stone, h = P.h, r = P.r) { if (!near(b)) return T.rowColumn(b, h, r, stone, WHITE, 3); const c = r * 2.1, w = r * 2.6; b.box(0, 0, 0, w, r * 0.7, w, WHITE, 'fblrt'); b.lathe([[r, r * 0.7], [r * 0.87, h - c]], 6, b.jit(stone, 0.04)); b.lathe([[r * 0.95, h - c, 0.7], [r * 1.6, h - r * 0.3]], 4, WHITE, 0, 2 * pi, pi / 4); b.box(0, h - r * 0.3, 0, w, r * 0.3, w, WHITE, 'fblr') }
// A bronze rail between two posts' feet p and q, 1 m high.
function rail(b, x0, x1, z) { b.both(() => { for (const y of [0.45, 0.95]) b.quad([x0, F + y, z], [x1, F + y, z], [x1, F + y + 0.09, z], [x0, F + y + 0.09, z], BRONZE); const n = 5; for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; b.quad([x - 0.035, F, z], [x + 0.035, F, z], [x + 0.035, F + 1.0, z], [x - 0.035, F + 1.0, z], dim(BRONZE, 0.75)) } }) }
// ---------------------------------------------------------------- birds: Jupiter's eagle and Juno's peacock, 1 tall, on a ground at z = 0
function eagle(b) {
  if (!b.level) return b.quad([-1.1, 0.62, 0.05], [0, 0.02, 0.05], [1.1, 0.62, 0.05], [0, 1, 0.05], GILT)
  b.blob(0, 0.46, 0.1, 0.17, 0.34, 0.12, GILT, 6); b.blob(0, 0.86, 0.16, 0.1, 0.12, 0.11, GILT, 5); b.limb([0, 0.85, 0.24], [0, 0.78, 0.36], 0.05, 0.01, OCHRE, 3)
  for (const s of SIDES) for (let i = 0; i < 4; i++) { const x = 0.12 + i * 0.28, q = [[x, 0.7 + i * 0.07], [x + 0.3, 0.77 + i * 0.07], [x + 0.24, 0.12 + i * 0.16], [x + 0.02, 0.06 + i * 0.13]].map(([u, v]) => [s * u, v, 0.09 - i * 0.015]); b.quad(...(s > 0 ? q.reverse() : q), i % 2 ? GILT : dim(GILT, 0.8)) }
}
function peacock(b) {
  const n = b.level ? 9 : 3
  for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, q = (t, r, h) => [cos(t) * r, 0.1 + sin(t) * r * 0.95, h]; b.tri([0, 0.1, 0.05], q(a, 1, 0.03), q(c, 1, 0.03), i % 2 ? TEAL : 0x3f8f86); if (b.level) { const m = (a + c) / 2, o = q(m, 0.8, 0.06), r = 0.085; b.quad([o[0] - r, o[1], o[2]], [o[0], o[1] - r, o[2]], [o[0] + r, o[1], o[2]], [o[0], o[1] + r, o[2]], GILT) } }
  if (b.level) { b.blob(0, 0.26, 0.12, 0.16, 0.22, 0.12, 0x2b5f96, 6); b.limb([0, 0.36, 0.14], [0, 0.66, 0.16], 0.09, 0.05, 0x2b5f96, 5); b.blob(0, 0.72, 0.18, 0.07, 0.07, 0.08, 0x2b5f96, 5) }
}
// ---------------------------------------------------------------- the gate
function gate(b) {
  const L = b.level, zs = [Q.front, Q.back], X = Q.x, xi = Q.x - Q.thick, A = Q.arch, B = { x0: -X, x1: X, z0: Q.back - 0.37, z1: Q.front + 0.37 }, wz = [B.z0 + 0.04, B.z1 - 0.04], H = Q.top - F
  T.steps(b, { x0: -xi - 0.7, x1: xi + 0.7, z: Q.z1, n: 3, stone: S.travertine, ends: 'lr', long: 4 }); K.paving(b, { x0: -X, x1: X, z0: Q.z0, z1: Q.z1, y: F, nx: near(b) ? 6 : 1, nz: near(b) ? 4 : 1, joint: near(b) ? 0.02 : 0, color: (i, j) => ((i + j) % 2 ? S.giallo : WHITE), bed: SAND })
  if (L) for (const [y, z] of [[F, Q.z0], [F - D.rise, Q.z0 - D.tread]]) { pane(b, faceTo(0, z, pi), -X, X, y - D.rise, y, 0, dim(S.travertine, 0.8)); if (z === Q.z0) K.slab(b, -X, X, z - D.tread, z, y - D.rise, S.travertine) }
  // side walls with the arch that leads into the portico
  for (const s of SIDES) {
    const zm = (wz[0] + wz[1]) / 2, l = (wz[1] - wz[0]) / 2
    for (const o of [1, -1]) { // outer and inner face
      const m = faceTo(s * (o > 0 ? X - 0.05 : xi), A.z, (s * o * pi) / 2, F), k = s * o, u0 = k > 0 ? A.z - wz[1] : wz[0] - A.z, u1 = k > 0 ? A.z - wz[0] : wz[1] - A.z, r = A.r, top = 4.6
      if (!L) { pane(b, m, u0, u1, o > 0 ? -F : 0, H, 0, WHITE); pane(b, m, -r, r, 0, A.spring + r * 0.8, 0.03, 0x8a6a48); continue }
      for (const [a, c] of [[u0, -r], [r, u1]]) { pane(b, m, a, c, 0.9, top, 0, o > 0 ? WHITE : PALE); pane(b, m, a, c, o > 0 ? -F : 0, 0.9, 0.04, o > 0 ? dim(S.travertine, 0.8) : WINE); if (near(b)) K.framed(b, m, a + 0.3, c - 0.3, 1.3, 4.2, o > 0 ? S.luna : GILT, o > 0 ? S.pavonazzetto : S.cipollino, { t: 0.12 }) }
      K.overArch(b, m, r, A.spring, r, top, o > 0 ? WHITE : PALE, { n: near(b) ? 8 : 4 }); if (near(b)) K.wedges(b, m, r, 0.34, A.spring, S.luna, { n: 9, h: 0.06, other: S.travertine })
      pane(b, m, u0, u1, top, H, 0, o > 0 ? WHITE : PALE); pane(b, m, u0, u1, top - 0.12, top + 0.12, 0.05, o > 0 ? S.travertine : GILT)
    }
    if (L) K.archWay(b, faceTo(s * (X - 0.05), A.z, (s * pi) / 2, F), A.r, A.spring, Q.thick - 0.05, PALE, PALE, near(b) ? 8 : 4)
    for (const [z, y] of [[wz[1], 0], [wz[0], pi]]) at(b, s * (X - 0.45), F, z - (y ? -1 : 1) * 0.06, () => (L ? K.pilaster(b, { w: 0.84, h: H, out: 0.12, shaft: WHITE, white: WHITE, flutes: 0 }) : pane(b, faceTo(0, 0), -0.42, 0.42, 0, H, 0.08, WHITE)), y)
  }
  for (const z of zs) for (const s of SIDES) for (const x of Q.cols) at(b, s * x, F, z, () => (near(b) ? K.column(b, { h: H, r: Q.r, base: Q.r * 1.05, cap: Q.r * 2.3, shaft: WHITE, white: WHITE, slim: true, sides: 8 }) : T.rowColumn(b, H, Q.r, WHITE, WHITE, z === Q.front ? 4 : 3)))
  T.entablature(b, { ...B, y: Q.top, high: Q.high, stone: WHITE, teeth: 0 })
  { // ceiling: gilt squares on blue between the beams
    const t = 0.86, y = Q.top + 0.5, i = rect(X - t, B.z0 + t, B.z1 - t); band(b, rect(X, B.z0, B.z1), Q.top, i, Q.top - 0.001, PALE); for (const s of SIDES) pane(b, under(0, Q.top, 0), ...(s > 0 ? [X - t, X] : [-X, t - X]), B.z0, B.z1, 0, PALE); for (const [a, c] of [[B.z0, i.z0], [i.z1, B.z1]]) pane(b, under(0, Q.top, 0), -i.x, i.x, a, c, 0, PALE)
    if (L) { band(b, i, y, i, Q.top, WHITE); if (near(b)) K.lozenges(b, under(0, y, 0), -i.x, i.x, i.z0, i.z1, { nu: 4, nv: 2, stone: PALE, heart: S.night, other: WINE }) } if (!near(b)) pane(b, under(0, y - 0.45, 0), -i.x, i.x, i.z0, i.z1, 0, dim(S.night, 1.6))
  }
  K.letters(b, faceTo(0, B.z1), 'INCENDIO·CORRVPTAM·REST', 0, Q.top + Q.high * 0.37, 0.44, 11.6, { color: 0x8a4418, h: 0.05, out: 0.03, thick: 0.17 })
  T.roof(b, { X, z0: B.z0, z1: B.z1, y: Q.eave, slope: Q.slope, out: 0.62, stone: WHITE, trim: S.luna, field: WINE, tiles: MARBLE, cols: 7, rows: 1, teeth: 0, eaves: false, picture: (f) => { at(b, 0, 0.12, 0, () => eagle(b), 0, 1.7); if (L) for (const s of SIDES) b.at(s * 2.9, 0.1, 0.05, () => { b.lathe([[0.42, 0], [0.42, 0.06], [0.3, 0.08], [0, 0.06]], near(b) ? 9 : 5, [GILT, GILT, WHITE]) }, 0, 1, pi / 2) } })
  const ridge = T.ridgeOf({ X, y: Q.eave, out: 0.62, slope: Q.slope }); for (const [z, y] of [[B.z1 + 0.2, 0], [B.z0 - 0.2, pi]]) if (L || !y) { at(b, 0, ridge + 0.1, z, () => palm(b, 1.7, 1.5), y); for (const s of SIDES) at(b, s * (X + 0.2), Q.eave + 0.35, z, () => palm(b, 1.1, 1.0), y) }
  for (const s of SIDES) K.torch(b, s * xi, F + 3.4, Q.front - 1.1, (-s * pi) / 2)
}
// ---------------------------------------------------------------- the colonnade, its back wall and roofs
function portico(b) {
  const L = b.level, top = F + P.h, eave = top + D.beam, out = rect(W.x + 0.45, W.z - 0.45, P.out + 0.65), mid = rect(17.65, -19.65, 17.1), inn = rect(P.x - 0.62, P.back + 0.62, P.front - 0.62), rise = 0.85, wx = W.x - W.thick, gx = Q.x - 0.1
  // floors: the court, its step, the porticoes
  K.paving(b, { x0: -E.x, x1: E.x, z0: E.back, z1: E.front, y: G, nx: near(b) ? 8 : 1, nz: near(b) ? 8 : 1, joint: near(b) ? 0.03 : 0, color: (i, j) => b.jit((i + j) % 2 ? S.travertine : SAND, near(b) ? 0.05 : 0), bed: dim(S.travertine, 0.7) })
  const e0 = rect(E.x, E.back, E.front), e1 = rect(E.x - D.tread, E.back + D.tread, E.front - D.tread); if (L) band(b, e0, F, e0, F - D.rise, dim(S.travertine, 0.78), { gap: gx }); if (L) band(b, e0, F - D.rise, e1, F - D.rise, S.travertine, { gap: gx }); band(b, e1, L ? F - D.rise : F, e1, G, dim(S.travertine, 0.78), { gap: gx })
  band(b, rect(W.x, W.z, E.out), F, L ? e0 : e1, F, (i) => (i % 2 ? 0xd9c6a4 : 0xe8d8b8), { gap: gx, n: near(b) ? 3 : 1 })
  for (const s of SIDES) { const [x0, x1] = s > 0 ? [gx, W.x] : [-W.x, -gx]; T.steps(b, { x0, x1, z: E.out, n: 3, stone: S.travertine, ends: s > 0 ? 'r' : 'l', long: 5 }) }
  // the wall: white marble slabs over a dark foot outside, painted within
  const R = rect(W.x, W.z, E.out), I = rect(wx, W.z + W.thick, E.out - 0.02)
  band(b, R, 0, R, eave, PLASTER, { sides: 'rbl', n: near(b) ? 5 : 1 }); for (const [f, l] of [['r', 0], ['l', 0], ['b', 1]]) {
    const [m, h] = T.sideOf({ x0: -W.x, x1: W.x, z0: W.z, z1: E.out }, f), n = near(b) ? 9 : 5; pane(b, m, -h, h, 0, 1.0, 0.07, WINE); if (L) { pane(b, m, -h, h, 1.0, 1.16, 0.1, PALE); for (let i = 0; i <= n; i++) { const u = -h + 0.3 + ((2 * h - 0.6) * i) / n; pane(b, m, u - 0.28, u + 0.28, 1.1, eave - 0.3, 0.06, WHITE) } }
  }
  const ends = [[1, W.x], [-1, -W.x]]; for (const [s] of ends) { const x0 = s > 0 ? wx : -W.x; pane(b, faceTo(0, E.out), x0, x0 + W.thick, F, eave, 0, WHITE) }
  if (L) for (const [f, long] of [['r', 1], ['l', 1], ['b', 0]]) { // inside: wine-red foot, ochre and green fields, pictures: Pliny lists paintings and statues here
    const m = f === 'r' ? faceTo(I.x, (I.z0 + I.z1) / 2, -pi / 2, F) : f === 'l' ? faceTo(-I.x, (I.z0 + I.z1) / 2, pi / 2, F) : faceTo(0, I.z0, 0, F), h = long ? (I.z1 - I.z0) / 2 : I.x, n = near(b) ? (long ? 5 : 0) : 0
    pane(b, m, -h, h, 0, 1.0, 0.03, WINE); pane(b, m, -h, h, 1.0, P.h + D.beam, 0, OCHRE); pane(b, m, -h, h, 0.95, 1.07, 0.05, PALE); pane(b, m, -h, h, 3.4, 3.55, 0.03, PALE)
    for (let i = 0; i < n; i++) { const u = -h + ((i + 0.5) * 2 * h) / n; K.framed(b, m, u - 0.85, u + 0.85, 1.35, 3.1, PALE, [TEAL, 0xb5533f, 0x4f7f90][i % 3], { t: 0.12 }); const g = [WHITE, GILT, PLASTER][i % 3]; for (const [x, w, t] of i % 2 ? [[-0.3, 0.2, 1.1], [0.28, 0.22, 0.95]] : [[0, 0.3, 1.2]]) { b.quad(m(u + x - w, 1.55, 0.08), m(u + x + w, 1.55, 0.08), m(u + x + w * 0.6, 1.5 + t, 0.08), m(u + x - w * 0.6, 1.5 + t, 0.08), g); pane(b, m, u + x - 0.11, u + x + 0.11, 1.5 + t, 1.76 + t, 0.085, 0xc78a5e) } }
  }
  // three doors in the back wall: Greek books, the hall of the senate, Latin books
  if (L) for (const [x, w, h, name] of [[-8.6, 1.0, 2.9, 'GRAECA'], [0, 1.25, 3.3, 'CVRIA'], [8.6, 1.0, 2.9, 'LATINA']]) { const m = faceTo(x, I.z0, 0, F); pane(b, m, -w - 0.3, w + 0.3, 0, h + 0.3, 0.07, WHITE); pane(b, m, -w, w, 0, h, 0.09, BRONZE); if (near(b)) for (const s of SIDES) for (const [a, c] of [[0.2, 1.25], [1.45, h - 0.2]]) K.framed(b, m, s * w * 0.5 - w * 0.4, s * w * 0.5 + w * 0.4, a, c, dim(BRONZE, 0.6), dim(BRONZE, 1.15), { t: 0.08, h: 0.1 }); K.flatLetters(b, m, name, 0, h + 0.42, 0.34, 2.1, { color: WINE, h: 0.03 }) }
  // columns, granite and green-veined cipollino by turns
  const paint = (x, z) => (round((x + z) / 3.3) % 2 ? GREEN : GREY)
  const flat = () => b.both(() => b.quad([-0.25, 0, 0], [0.25, 0, 0], [0.25, P.h, 0], [-0.25, P.h, 0], WHITE)); for (const [x, z] of outer) at(b, x, F, z, () => (L ? shaft(b, paint(x, 0)) : flat())); for (const [i, [x, z]] of inner.entries()) if (L || i % 2) at(b, x, F, z, () => (L ? shaft(b, i % 2 ? GREEN : GREY) : b.both(() => (abs(x) === P.x && z !== P.front ? b.quad([0, 0, 0.25], [0, 0, -0.25], [0, P.h, -0.25], [0, P.h, 0.25], WHITE) : b.quad([-0.25, 0, 0], [0.25, 0, 0], [0.25, P.h, 0], [-0.25, P.h, 0], WHITE)))))
  if (L) for (const s of SIDES) { const xs = [Q.x, 8.9, 12.4, 15.9, wx]; for (let i = 0; i < 4; i++) rail(b, min(s * xs[i], s * xs[i + 1]) + 0.25, max(s * xs[i], s * xs[i + 1]) - 0.25, P.out) }
  // beams
  const o1 = rect(P.x + 0.28, P.back - 0.28, P.front + 0.28), o2 = rect(P.x - 0.28, P.back + 0.28, P.front - 0.28); band(b, o2, eave, o2, top, WHITE, { gap: gx }); if (L) { band(b, o1, top, o1, eave, WHITE, { gap: gx }); for (const s of SIDES) { const l = P.front + 0.28; pane(b, under(0, top, 0), s * P.x - 0.28, s * P.x + 0.28, P.back - 0.28, l, 0, PALE); pane(b, under(0, top, 0), ...(s > 0 ? [gx, P.x] : [-P.x, -gx]), P.front - 0.28, l, 0, PALE) } pane(b, under(0, top, 0), -P.x, P.x, P.back - 0.28, P.back + 0.28, 0, PALE) }
  for (const s of SIDES) { const [a, c] = s > 0 ? [gx, W.x] : [-W.x, -gx]; pane(b, faceTo(0, P.out + 0.28), a, c, top, eave, 0, WHITE); if (L) { pane(b, faceTo(0, P.out - 0.28, pi), -c, -a, top, eave, 0, WHITE); pane(b, under(0, top, 0), a, c, P.out - 0.28, P.out + 0.28, 0, PALE) } }
  // roof: two slopes all round, red tiles, a cornice and a gutter; wooden ceiling
  band(b, out, eave - 0.05, out, eave + 0.14, PALE, { gap: gx }); band(b, inn, eave + 0.14, inn, eave - 0.05, PALE, { gap: gx })
  if (L) { const u = eave - 0.05; band(b, rect(o2.x, o2.z0, o2.z1), u, inn, u, PALE, { gap: gx }); for (const [A, B] of [[inn, out]]) { const f = (a, c, d, e) => pane(b, under(0, u, 0), a, c, d, e, 0, dim(C.wood, 1.1)); for (const s of SIDES) { f(...(s > 0 ? [A.x, B.x] : [-B.x, -A.x]), B.z0, B.z1); f(...(s > 0 ? [gx, A.x] : [-A.x, -gx]), A.z1, B.z1) } f(-A.x, A.x, B.z0, A.z0) } }
  const strips = (A, ya, B, yb, up) => { const y0 = min(ya, yb), side = (p, r, u, v) => { const l = (a, c, k) => a.map((e, j) => e + (c[j] - e) * k), len = Math.hypot(r[0] - p[0], r[2] - p[2]); K.ribRoof(b, (t, s, h) => { const q = up ? l(l(p, r, t), l(v, u, t), s) : l(l(u, v, t), l(r, p, t), s); return [q[0], q[1] + h, q[2]] }, len, { pitch: 2.8, rows: 1, rib: 0.42, high: 0.14 }) }
    const a = (s, z) => [s * A.x, ya, z], c = (s, z) => [s * B.x, yb, z]
    side(a(-1, A.z1), [-gx, ya, A.z1], [-gx, yb, B.z1], c(-1, B.z1)); side([gx, ya, A.z1], a(1, A.z1), c(1, B.z1), [gx, yb, B.z1]); side(a(1, A.z1), a(1, A.z0), c(1, B.z0), c(1, B.z1)); side(a(1, A.z0), a(-1, A.z0), c(-1, B.z0), c(1, B.z0)); side(a(-1, A.z0), a(-1, A.z1), c(-1, B.z1), c(-1, B.z0)) }
  strips(out, eave + 0.14, mid, eave + 0.14 + rise, true); strips(mid, eave + 0.14 + rise, inn, eave + 0.14, false)
  if (L) { const y = eave + 0.24 + rise, r = 0.13, z = mid.z1; for (const s of SIDES) { b.limb([s * gx, y, z], [s * mid.x, y, z], r, r, T.TILE[1], 4, false); b.limb([s * mid.x, y, z], [s * mid.x, y, mid.z0], r, r, T.TILE[1], 4, false) } b.limb([-mid.x, y, mid.z0], [mid.x, y, mid.z0], r, r, T.TILE[1], 4, false) }
  for (const x of [-4.3, 4.3]) K.torch(b, x, F + 3.2, I.z0, 0)
}
// ---------------------------------------------------------------- two temples: Jupiter with columns all round, Juno with a porch only
function temple(b, jove) {
  const L = b.level, X = M.half, y = M.y, H = M.h, ST = M.foot, stone = jove ? WHITE : PLASTER, room = jove ? 2.35 : 3.85, trim = jove ? S.luna : PALE, B = { x0: -M.beam, x1: M.beam, z0: M.back + 0.3, z1: M.z + 0.35 }, DR = M.door
  const o = { y: 0, h: y, stone: S.travertine, trim: WHITE, base: { high: 0.3, out: 0.18 }, cap: { high: 0.24, out: 0.14 }, course: 0.8, block: 3.6, vary: 0.05, top: null }
  if (!L) { b.box(0, 0, (M.back + M.front) / 2, 2 * X + 0.2, y, M.front - M.back, S.travertine, 'blr'); for (const s of SIDES) b.box(s * (M.stair + X) / 2, 0, (M.front + ST) / 2, X - M.stair + 0.1, y, ST - M.front, S.travertine, 'flrt') } else T.podium(b, { x0: -X, x1: X, z0: M.back, z1: ST, ...o, sides: 'blr' })
  if (L) for (const s of SIDES) { const [a, c] = s > 0 ? [M.stair, X] : [-X, -M.stair]; T.podium(b, { x0: a, x1: c, z0: M.front, z1: ST, ...o, sides: 'f' }); const m = faceTo(s * M.stair, (M.front + ST) / 2, (-s * pi) / 2), l = (ST - M.front) / 2; pane(b, m, -l, l, 0, y, 0, S.travertine); K.slab(b, a - 0.1, c + 0.1, M.front, ST + 0.12, y, WHITE) }
  T.steps(b, { x0: -M.stair, x1: M.stair, z: M.front, y0: G, n: M.n, stone: WHITE, long: 7 }); K.paving(b, { x0: -X - 0.12, x1: X + 0.12, z0: M.back - 0.12, z1: M.front, y, nx: near(b) ? 3 : 1, nz: near(b) ? 4 : 1, joint: 0, color: () => b.jit(S.travertine, near(b) ? 0.05 : 0) })
  const zb = M.back + 0.65, n = jove ? 6 : 1, gap = jove ? (M.z - zb) / 6 : M.gap
  for (const s of SIDES) {
    for (const x of M.cols) at(b, s * x, y, M.z, () => (near(b) ? K.column(b, { h: H, r: M.r, base: M.r * 1.05, cap: M.r * 2.2, shaft: stone, white: WHITE, slim: true, fluted: false, sides: 7, style: jove ? 'corinthian' : 'composite' }) : T.rowColumn(b, H, M.r, stone, WHITE)))
    for (let i = 1; i <= n; i++) at(b, s * M.cols[1], y, M.z - gap * i, () => (L ? shaft(b, stone, H, M.r) : b.box(0, 0, 0, 0.7, H, 0.7, stone, s > 0 ? 'fr' : 'fl'))); if (jove && L) at(b, s * M.cols[0], y, zb, () => shaft(b, stone, H, M.r))
  }
  // the room, its doors shut
  const R = { x0: -room, x1: room, z0: jove ? zb + 2.0 : M.room.back, z1: M.room.front }
  for (const f of 'fblr') { const [m, l] = T.sideOf(R, f, y); pane(b, m, -l, l, 0.9, H, 0, jove ? WHITE : PLASTER); pane(b, m, -l, l, 0, 0.9, 0.06, jove ? S.pavonazzetto : WINE); if (L && f !== 'f') for (const v of [3.5]) pane(b, m, -l, l, v, v + 0.07, 0.02, dim(PLASTER, 0.75)); if (!jove && f !== 'f' && L) { const k = f === 'b' ? 2 : 4; for (let i = 0; i <= k; i++) { const u = -l + 0.35 + ((2 * l - 0.7) * i) / k; pane(b, m, u - 0.32, u + 0.32, 0.9, H, 0.1, WHITE) } } }
  const d = faceTo(0, R.z1, 0, y); pane(b, d, -DR.half - 0.32, DR.half + 0.32, 0, DR.high + 0.4, 0.08, trim); pane(b, d, -DR.half, DR.half, 0, DR.high, 0.1, BRONZE)
  if (near(b)) for (const s of SIDES) for (const [a, c] of [[0.25, 1.35], [1.6, 2.55], [2.8, 3.7]]) K.framed(b, d, s * DR.half * 0.5 - 0.45, s * DR.half * 0.5 + 0.45, a, c, dim(BRONZE, 0.6), GILT, { t: 0.09, h: 0.11 })
  if (!L) { const w = 2 * M.beam, d = B.z1 - B.z0, z = (B.z0 + B.z1) / 2; b.box(0, M.top, z, w, M.high * 1.02, d, WHITE, 'fblr'); b.box(0, M.top + M.high * 0.36, z, w + 0.06, M.high * 0.32, d + 0.06, jove ? TEAL : WINE, 'fblr') } else T.entablature(b, { ...B, y: M.top, high: M.high, stone: WHITE, teeth: 0, frieze: jove ? TEAL : WINE })
  { const t = under(0, M.top + 0.02, 0); pane(b, t, B.x0, B.x1, B.z0, B.z1, 0, dim(S.night, 1.5)); if (L) { for (const s of SIDES) pane(b, under(0, M.top, 0), s * 3.75 - 0.35, s * 3.75 + 0.35, B.z0, B.z1, 0, PALE); pane(b, under(0, M.top - 0.005, 0), B.x0, B.x1, M.z - 0.35, B.z1, 0, PALE) } }
  if (near(b)) K.flatLetters(b, faceTo(0, B.z1), jove ? 'IOVI·STATORI' : 'IVNONI·REGINAE', 0, M.top + M.high * 0.38, 0.34, 5.6, { h: 0.05, color: [1.3, 1.02, 0.5], thick: 0.17 })
  // the birds sit in the wrong gables, as Pliny tells it
  T.roof(b, { X: M.beam, z0: B.z0, z1: B.z1, y: M.eave, slope: M.slope, out: 0.52, stone: WHITE, trim: S.luna, field: jove ? 0x9c3a2c : TEAL, cols: 7, rows: 1, teeth: 0, eaves: false, picture: (f) => f === 'f' && at(b, 0, 0.06, 0, () => (jove ? peacock(b) : eagle(b)), 0, 1.15) })
  const r = T.ridgeOf({ X: M.beam, y: M.eave, out: 0.52, slope: M.slope }); if (L) at(b, 0, r + 0.05, B.z1 + 0.15, () => palm(b, 1.3, 1.1))
  if (near(b)) { // the lizard and the frog on the columns
    const c = 0x5f8f4a, k = dim(c, 0.7)
    if (jove) at(b, -M.cols[0], y + 0.46, M.z + 0.52, () => { b.blob(0, 0.12, 0, 0.15, 0.11, 0.18, c, 6); for (const s of SIDES) { b.blob(s * 0.07, 0.22, 0.1, 0.045, 0.05, 0.045, GILT, 4); b.limb([s * 0.12, 0.1, -0.08], [s * 0.24, 0.02, 0.1], 0.06, 0.04, k, 4) } })
    else at(b, M.cols[0], y + 1.5, M.z + M.r * 0.97, () => { b.limb([0, -0.05, 0.03], [0.02, 0.42, 0.03], 0.07, 0.06, c, 5); b.limb([0.02, 0.42, 0.03], [-0.03, 0.62, 0.04], 0.06, 0.02, c, 4); b.limb([0, -0.05, 0.03], [0.12, -0.42, 0.02], 0.06, 0.01, c, 4); for (const s of SIDES) for (const v of [0.02, 0.36]) b.limb([0, v, 0.03], [s * 0.18, v + 0.1, 0], 0.03, 0.02, k, 3) })
  }
  K.torch(b, 1.95, y + 2.8, R.z1, 0)
}
const temples = (b) => { for (const s of SIDES) { const keep = b.lamps.length; at(b, s * M.x, 0, 0, () => temple(b, s > 0)); for (const l of b.lamps.slice(keep)) l[0] += s * M.x } }
// ---------------------------------------------------------------- in the court
// A lady seated on something 0.5 high, in bronze, looking +z: long dress to the ground, cloak over the back of the head, hands in her lap, soft shoes. About 2 m to the crown if she stood.
function matron(b) {
  const L = b.level, d = 0xb5834a, w = 0x94642f, f = 0xcd9a5c, h = 0x6a4420, n = L ? 6 : 3
  if (!L) { b.box(0, 0.3, 0.1, 0.62, 0.45, 0.8, d, 'flrt'); b.lathe([[0.32, 0.6], [0.3, 1.2], [0.12, 1.75]], 4, w); return }
  for (const s of SIDES) { b.limb([s * 0.13, 0.62, -0.08], [s * 0.16, 0.6, 0.42], 0.19, 0.17, d, n); b.limb([s * 0.15, 0.62, 0.42], [s * 0.17, 0.06, 0.5], 0.17, 0.2, s > 0 ? d : dim(d, 0.88), n); b.blob(s * 0.15, 0.06, 0.68, 0.08, 0.06, 0.15, f, 5) } // the dress over knees and shins
  b.quad([-0.14, 0.05, 0.62], [0.14, 0.05, 0.62], [0.12, 0.62, 0.56], [-0.12, 0.62, 0.56], dim(d, 0.72))
  b.lathe([[0.27, 0.5, 0.8], [0.22, 0.86], [0.27, 1.14], [0.21, 1.3], [0.08, 1.37]], 8, [d, d, d, w]) // body
  for (const s of SIDES) { b.limb([s * 0.25, 1.22, 0], [s * 0.33, 0.88, 0.1], 0.1, 0.09, w, 5); b.limb([s * 0.33, 0.88, 0.1], [s * 0.07, 0.8, 0.38], 0.08, 0.055, s > 0 ? f : w, 5) }
  b.limb([0, 1.32, 0], [0, 1.45, 0.02], 0.075, 0.07, f, 5, false); b.blob(0, 1.56, 0.04, 0.125, 0.155, 0.135, f, 8); b.box(0, 1.53, 0.17, 0.035, 0.07, 0.04, f, 'flrt')
  b.at(0, 1.6, 0, () => { b.lathe([[0.15, -0.06, 0.85], [0.155, 0.04], [0.09, 0.13], [0, 0.15]], 8, h); b.blob(0, 0.02, -0.15, 0.08, 0.08, 0.08, h, 5) }) // hair, with a knot
  b.both(() => { const t = [[-0.17, 1.66, -0.04], [0, 1.78, -0.08], [0.17, 1.66, -0.04]], m = [[-0.3, 1.24, -0.08], [0, 1.26, -0.24], [0.3, 1.24, -0.08]], u = [[-0.36, 0.55, -0.06], [0, 0.55, -0.24], [0.36, 0.55, -0.06]]; for (const [p, q] of [[m, t], [u, m]]) for (let i = 0; i < 2; i++) b.quad(p[i + 1], p[i], q[i], q[i + 1], i ? w : dim(w, 0.85)) }) // the cloak
}
function court(b) {
  const L = b.level, B = D.base, zm = (B.z0 + B.z1) / 2, metal = 0xa8743a, o = { coat: metal, mane: 0x6a4420, strap: GILT }
  b.box(0, G, zm, 2 * B.x, B.h - G, B.z1 - B.z0, WHITE, 'fblrt'); if (L) { b.box(0, G, zm, 2 * B.x + 0.24, 0.2, B.z1 - B.z0 + 0.24, S.travertine, 'fblrt'); b.box(0, B.h - 0.14, zm, 2 * B.x + 0.16, 0.14, B.z1 - B.z0 + 0.16, S.luna, 'fblrtd') }
  for (const [x, z, s, lift, arm] of [[0, 6.5, 2.0, 1, 'up'], [-0.8, 3.5, 1.8, -1, 'rein'], [0.8, 3.3, 1.8, 1, 'up']].slice(0, L ? 3 : 2)) at(b, x, B.h, z, () => { const was = L; if (x && L) b.level = 1 /* the two behind are plainer */; K.horse(b, { ...o, lift, cloth: lift > 0 ? WINE : null }); at(b, 0, 0.5, -0.06, () => K.rider(b, { metal: BRONZE, cloak: 0x7d4a26, flesh: 0xb9824a, hair: x ? 0x4f8a78 : 0x5a3a1c, arm }), 0, 1.02); b.level = was }, 0, s)
  // Cornelia, seated, in bronze
  const c = cornelia; at(b, c.x, G, c.z, () => { K.pedestal(b, 1.35, 0.95, 1.5, { stone: WHITE, trim: S.luna }); at(b, 0, 0.95, -0.1, () => { b.box(0, 0, -0.12, 0.8, 0.5, 0.66, dim(BRONZE, 0.7), 'fblrt'); if (L) b.box(0, 0.5, -0.4, 0.8, 0.75, 0.1, dim(BRONZE, 0.7), 'fblrt'); matron(b) }, 0, 1.12); if (L) K.flatLetters(b, faceTo(0, 0.68), 'CORNELIA', 0, 0.4, 0.19, 1.1, { color: WINE, h: 0.03 }) }, c.yaw)
  for (const [x, z] of altars) { if (L) at(b, x, G, z, () => { K.pedestal(b, 1.3, 1.0, 0.9, { stone: WHITE, trim: S.luna, panel: x > 0 ? TEAL : WINE }); { b.box(0, 1.0, 0, 0.8, 0.1, 0.5, 0x4a3a30, 'fblrt'); b.lit(1.5, () => b.lathe([[0.2, 1.08], [0.12, 1.3], [0, 1.55]], 4, [C.ember, C.flame])) } }); lamp(b, x, 1.7, z, 4, 0.8) }
  if (!L) return
  const p = people; at(b, p.reader.x, F, p.reader.z, () => { T.person(b, { tunic: PALE, toga: TEAL, hair: 0x8a8378, pose: 'hold' }); b.box(0, 1.08, 0.46, 0.5, 0.05, 0.3, PLASTER, 'fblrtd') }, p.reader.yaw)
  at(b, p.look.x, G, p.look.z, () => T.person(b, { tunic: 0xc7643c, cloak: OCHRE, pose: 'up' }), p.look.yaw)
}
export default {
  id: 'octavia', kind: 'grand', name: 'Portico of Octavia', sub: 'As Septimius Severus rebuilt it in AD 203', notes: [
    { kind: 'known', text: 'In 49 BC the Portico of Metellus stood here, a century old. Augustus or his sister Octavia replaced it: ancient writers differ. We show it as restored in AD 203 after fire. That gate stands.' },
    { kind: 'known', text: 'Alexander’s riders, bronzes by Lysippus, came here from Macedonia as war booty: more than twenty, it’s said. We show three. Whether they still stood here in AD 203 isn’t known.' },
    { kind: 'known', text: 'Pliny heard that porters set Jupiter’s statue in Juno’s temple, and hers in his. The priests took it for the gods’ own wish and left it so.' },
    { kind: 'guessed', text: 'So we put Juno’s peacock on Jupiter’s gable and his eagle on hers. Pliny says only that the decoration was swapped, not what it showed.' },
    { kind: 'likely', text: 'Pliny saw a lizard and a frog carved at the feet of columns here. Legend made them two builders, Saurus and Batrachus: “Lizard” and “Frog” in Greek.' },
    { kind: 'known', text: 'Cornelia, mother of the Gracchi, sat here in bronze. Pliny noticed that her shoes had no straps. Where she sat, and whether she still did in AD 203, isn’t known.' },
    { kind: 'known', text: 'Octavia founded a library here in memory of her son Marcellus, who died young. A senate hall and school are recorded too. Where they lay isn’t known: the three doors are our guess.' },
    { kind: 'guessed', text: 'The real court was about three times as long and wide. We kept the gate large and left out columns. Colours, paintings and the wooden ceilings are ours.' },
  ],
  pieces: {
    gate: { versions: ['near', 'far'], cell: 0.3, reach: 8, draw: gate }, portico: { versions: ['near', 'far'], cell: 0.4, reach: 7, draw: portico },
    temples: { versions: ['near', 'far'], cell: 0.35, reach: 8, draw: temples }, court: { versions: ['near', 'far'], cell: 0.2, reach: 5, draw: court },
  },
}
