// The Basilica of Maxentius, finished by Constantine: the last and largest of Rome's basilicas (AD 308 to about 313). Pieces: `outside` (near and far), `shut` (bronze doors, drawn while the inside isn't loaded), `nave` (everything inside), `sunlight` and `shafts` by day.
// All measures come from gallery/plan/basilicaconstantine.js. Heights are over the floor F. Sources and guesses: sources/basilicaconstantine.md
import { dim } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as W from '../kit/baths.js'
import { D, F, R, T, columns, lamps, court, stalls, SUN } from '../gallery/plan/basilicaconstantine.js'
const { STONE: S, faceTo, pane, skin, slab, lamp, bar, range } = K
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, hypot } = Math, SIDES = [1, -1], near = (b) => b.level === 2, zc = D.zc
const STUCCO = [1.2, 1.12, 0.92], WARM = [1.14, 0.98, 0.74], WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GOLD = S.gilt, BLUE = 0x24586c, SKY = 0x2f7f92, RED = 0xa8402c, SCREEN = [0.98, 0.93, 0.74], DARK = 0x4a2c20
const TILES = [0xb98a44, 0xa87a3a, 0xc99a50, 0x9a7a48], TILE = 0xb58640 // gilded bronze, gone brown
const at0 = (x, z, yaw) => faceTo(x, z, yaw, F), shift = (m, c, h = 0) => (u, v, q) => m(c + u, v, q + h)
const on = (b, m, u, v, h, fn, size = 1) => K.on(b, m, u, v, h, size === 1 ? fn : () => b.at(0, 0, 0, fn, 0, size))
const mid = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
const screen = (b, m, u, w, v0, v1) => { if (near(b)) W.archWindow(b, m, u, w, v0, v1, { glass: SCREEN, grid: 0xb98a5c, light: true, glow: 0.7 }); else b.lit(0.7, () => { const r = w / 2; pane(b, m, u - r, u + r, v0, v1 - r * 0.3, 0.04, SCREEN) }) } // pierced stone, no glass
// An eight-sided panel on a flat cell with the corners A B C E, in the order the cell is drawn.
function octagon(b, [A, B, C, E], g, color, k = 1) { const P = (x, y) => mid(mid(A, B, x), mid(E, C, x), y), t = g + (1 - 2 * g) * 0.29, p = [[t, g], [1 - t, g], [1 - g, t], [1 - g, 1 - t], [1 - t, 1 - g], [t, 1 - g], [g, 1 - t], [g, t]].map((q) => P(...q)); for (let i = 1; i < 7; i++) b.tri(p[0], p[i], p[i + 1], color, k, k, k) }
const coffer = (b, cell, a, c, k = 1) => { octagon(b, cell(0.05), 0.08, dim(a, 0.62), k); octagon(b, cell(0.08), 0.17, a, k); octagon(b, cell(0.11), 0.36, c, k * 1.05) }
// ---------------------------------------------------------------- OUTSIDE
// One long side: s = 1 the Sacred Way, -1 the back. Three giant arches, deep enough to show their coffers; behind them two rows of windows.
function side(b, s) {
  const N = near(b), m = at0(0, zc + s * D.face, s > 0 ? 0 : pi), [r, sp] = D.outer, deep = D.face - D.recess, a = s > 0 ? D.west : -20.9, c = s > 0 ? 20.9 : -D.west, holes = D.bays.map((x) => [s * x - r, s * x + r, 0, sp + r + 0.3])
  if (N) { skin(b, m, a, c, -F, 0, SHADE, { du: 9, h: 0.1, holes: s > 0 ? [[D.porch.x - 5.3, D.porch.x + 5.3, -F, 0]] : [] }); skin(b, m, a, c, 0, D.terrace - 0.4, STUCCO, { holes, du: 3.4, dv: 2.5, vary: 0.03 }) } else pane(b, m, a, c, -F, D.terrace, 0, STUCCO)
  for (const [i, x] of D.bays.entries()) {
    const q = shift(m, s * x), w = shift(m, s * x, -deep), porch = s > 0 && i === 1
    if (!N) { const P = (t) => q(-cos(t) * r, sp + sin(t) * r, 0.05); pane(b, q, -r, r, 0, sp, 0.05, WARM); for (let j = 0; j < 5; j++) b.tri(q(0, sp, 0.05), P(((j + 1) * pi) / 5), P((j * pi) / 5), WARM, 0.8, 0.95, 0.95); for (let j = 0; j < 6; j++) { const V = (t, k) => q(-cos(t) * k, sp + sin(t) * k, 0.07), a0 = (j * pi) / 6, a1 = ((j + 1) * pi) / 6; b.quad(V(a0, r - 0.75), V(a1, r - 0.75), V(a1, r - 0.1), V(a0, r - 0.1), j % 2 ? SKY : 0x9a5a48); b.quad(V(a0, r), V(a1, r), V(a1, r + 0.6), V(a0, r + 0.6), 0xd9803a) } for (const u of [-3.4, 0, 3.4]) { if (!porch) screen(b, shift(q, 0, 0.05), u, 2.2, 2.3, 6.1); else pane(b, q, u - 1.2, u + 1.2, 0, 4, 0.1, DARK); screen(b, shift(q, 0, 0.05), u, 2, 7.4, u ? 10 : 11.4) } continue }
    K.overArch(b, q, r, sp, r, sp + r + 0.3, STUCCO, { n: 12 }); W.ringStones(b, q, r, 0.6, sp, 0xe8a83e, { n: 17, other: 0xb8482e, h: 0.12 })
    // the wall behind, and the arch's inside with one row of eight-sided coffers
    const doors = porch ? D.door.front.map((u) => [u - D.door.r, u + D.door.r, 0, D.door.spring + D.door.r]) : []; skin(b, w, -r, r, 0, sp, WARM, { du: 2.7, dv: 3.6, holes: doors }); W.endWall(b, w, r, sp, r, WARM, 8)
    for (const u of porch ? D.door.front : []) { const d = shift(w, u); K.overArch(b, d, D.door.r, D.door.spring, D.door.r, D.door.spring + D.door.r, WARM, { n: 8 }); W.ringStones(b, d, D.door.r, 0.26, D.door.spring, WHITE, { n: 9, other: S.porphyry }); K.archWay(b, d, D.door.r, D.door.spring, 0.35, PALE) }
    b.quad(q(-r, 0.01, 0), q(r, 0.01, 0), q(r, 0.01, -deep), q(-r, 0.01, -deep), [1.12, 0.96, 0.74]); for (const e of SIDES) { const p = [q(e * r, 0, -deep), q(e * r, 0, 0), q(e * r, sp, 0), q(e * r, sp, -deep)]; b.quad(...(e > 0 ? p : p.reverse()), STUCCO, 0.75, 0.95, 0.95, 0.75) }
    const n = 9, Q = (t, h) => q(cos(t) * r, sp + sin(t) * r, h); for (let j = 0; j < n; j++) { const cell = (o) => { const f = 1 - o / r, V = (t, h) => q(cos(t) * r * f, sp + sin(t) * r * f, h); return [V((j * pi) / n, 0), V(((j + 1) * pi) / n, 0), V(((j + 1) * pi) / n, -deep), V((j * pi) / n, -deep)] }; b.quad(...cell(0), PALE, 0.9, 0.9, 0.8, 0.8); octagon(b, cell(0.04), 0.1, j % 2 ? SKY : RED); octagon(b, cell(0.07), 0.34, GOLD, 1.1) }
    for (const u of [-3.4, 0, 3.4]) { if (!porch) screen(b, w, u, 2.2, 2.3, 6.1); screen(b, w, u, 2, 7.5, u ? 10.1 : 11.6) } bar(b, w, -r, 6.85, r, 6.85, 0.3, 0.2, WHITE)
  }
  if (N) { K.run(b, m, a, c, [[0.02, 13.0, 0.7], [0.35, 13.4], [0.35, 13.7], [0.6, 13.9], [0.6, 14.15], [-0.35, 14.2]], [WHITE, GOLD, WHITE, PALE, SHADE], { step: 50 }); pane(b, faceTo(0, zc + s * (D.face - 0.35), s > 0 ? pi : 0, F), -c, -a, D.terrace, 14.2, 0, SHADE) } else pane(b, m, a, c, 13.1, 14.2, 0.25, WHITE)
  { const z0 = zc + s * 6.9, z1 = zc + s * (D.face - (N ? 0.35 : -0.25)), [f, g] = s > 0 ? [z0, z1] : [z1, z0]; slab(b, D.west, 20.9, f, g, F + (N ? D.terrace : 14.2), 0xc9ae88) }
  // the walls that lean on the nave, over the piers
  for (const x of D.xb) { const e = 0.55, y0 = F + D.terrace, y1 = F + D.eave + 0.2, A = zc + s * 7, B = zc + s * 13.6, X = max(D.west + e, min(20.9 - e, x)); for (const t of SIDES) { const p = [[X + t * e, y0, A], [X + t * e, y0, B], [X + t * e, y1, A]]; b.tri(...(t * s < 0 ? p : p.reverse()), STUCCO, 0.95) } const p = [[X - e, y0, B], [X + e, y0, B], [X + e, y1, A], [X - e, y1, A]]; b.quad(...(s > 0 ? p : p.reverse()), N ? 0xc26a44 : TILE) }
}
function gableWall(b, m, half1, win) { // from the terrace up to the ridge, with one big half-round window
  const N = near(b); pane(b, m, -half1, half1, D.terrace - 0.1, D.eave, 0, STUCCO); b.tri(m(-half1, D.eave, 0), m(half1, D.eave, 0), m(0, D.ridge, 0), STUCCO); if (!win) return
  if (N) { W.halfWindow(b, m, D.win[0], D.win[1], { glass: SCREEN, grid: 0xb98a5c, back: 0.05, n: 9, glow: 0.8 }); for (const e of SIDES) bar(b, m, e * (half1 + 0.1), D.eave - 0.05, 0, D.ridge + 0.05, 0.4, 0.45, WHITE) } else b.lit(0.8, () => { const Q = (t) => m(-cos(t) * D.win[0], D.win[1] + sin(t) * D.win[0], 0.08); for (let i = 0; i < 4; i++) b.tri(m(0, D.win[1], 0.08), Q(((i + 1) * pi) / 4), Q((i * pi) / 4), SCREEN) })
}
function roof(b) { // the nave: a roof folded over each of the three cross vaults
  const N = near(b), Rr = F + D.ridge + 0.1, E = F + D.eave - 0.05, h = 7.45; for (const s of SIDES) for (const x of D.bays) gableWall(b, at0(x, zc + s * 7, s > 0 ? 0 : pi), D.pitch, true)
  const X0 = D.west, X1 = 20.9; gableWall(b, at0(X0, zc, -pi / 2), 7, false); gableWall(b, at0(X1, zc, pi / 2), 7, true)
  for (const [i, x] of D.bays.entries()) for (const s of SIDES) for (const e of SIDES) {
    const C = [x, Rr, zc], x9 = e < 0 ? (i ? x - D.pitch : X0 - 0.35) : i < 2 ? x + D.pitch : X1 + 0.35, corner = [x9, E, zc + s * h], Pz = [x, Rr, zc + s * h], Px = [x9, Rr, zc]
    for (const [P, flip] of [[Pz, s * e > 0], [Px, s * e < 0]]) { const n = N ? 5 : 1; for (let j = 0; j < n; j++) { const A = mid(P, corner, j / n), B = mid(P, corner, (j + 1) / n), A0 = mid(C, corner, j / n), B0 = mid(C, corner, (j + 1) / n), q = [A, B, B0, A0], col = N ? b.jit(TILES[(j + i + (e > 0 ? 1 : 0)) % 4], 0.05) : TILE; if (j < n - 1) b.quad(...(flip ? q : [...q].reverse()), col); else b.tri(...(flip ? [A, B, A0] : [A0, B, A]), col); if (N && j) b.limb(mid(A, A, 0).map((v, k) => v + (k === 1 ? 0.05 : 0)), A0.map((v, k) => v + (k === 1 ? 0.05 : 0)), 0.09, 0.09, 0xd9ab58, 3, false) } }
  }
  if (N) for (const x of [X0 - 0.2, ...D.bays, X1 + 0.2]) b.box(x, Rr - 0.1, zc, 0.6, 0.5, 0.6, GOLD, 'fblrt')
}
function apse(b) { const N = near(b), A = D.apse, n = N ? 9 : 4, L = (pi / 2) * A.out, m = K.arcOut(A.x, zc, A.out, -pi / 2), top = A.spring + 5.6
  skin(b, m, -L, L, N ? 0.9 : 0, F + top, STUCCO, { du: (2 * L) / n, dv: N ? 2.6 : 99, vary: N ? 0.03 : 0 }); if (N) { skin(b, m, -L, L, 0, 0.9, SHADE, { du: (2 * L) / n, dv: 9, h: 0.08 }); K.run(b, m, -L, L, [[0, F + top - 0.7, 0.7], [0.3, F + top - 0.25], [0.3, F + top], [-0.2, F + top + 0.02]], [WHITE, GOLD, SHADE], { step: (2 * L) / n }) }
  const P1 = (i, r) => { const t = -pi + (i * pi) / n; return [A.x + sin(t) * r, F + top, zc + cos(t) * r] }; for (let i = 0; i < n; i++) b.tri(P1(i, A.out + 0.3), P1(i + 1, A.out + 0.3), [A.x, F + top + 1.6, zc], N ? b.jit(TILES[i % 4], 0.04) : TILE)
}
function porch(b) {
  const N = near(b), P = D.porch, x = P.x, h = P.half, y1 = P.high; b.box(x, 0, 14.2, 2 * h, F, 2.4, PALE, N ? 'lrt' : 'lrft')
  for (let i = 0; i < (N ? 5 : 0); i++) b.box(x, 0, P.z + (i + 0.5) * T, 2 * h - 0.2, F - R * (i + 1) + (i === 4 ? 0.001 : 0), T, i % 2 ? PALE : WHITE, 'ft'); if (!N) b.quad([x - h, 0, 17.4], [x + h, 0, 17.4], [x + h, F, P.z], [x - h, F, P.z], PALE)
  for (const s of SIDES) b.box(x + s * (h + 0.2), 0, 15.2, 0.6, F + 0.1, 4.4, WHITE, N ? 'fblrt' : 'flrt')
  for (const c of P.cols) b.at(x + c, F, P.colZ, () => (N ? W.slimCol(b, { h: y1, r: 0.36, shaft: S.porphyry }) : b.lathe([[0.36, 0], [0.33, y1 - 0.5], [0.55, y1]], 3, [S.porphyry, WHITE])))
  const m = faceTo(x, 15.35, 0, F), H = h - 0.15; b.box(x, F + y1, 14.15, 2 * H, 0.75, 2.4, WHITE, N ? 'flrd' : 'flr'); const g = y1 + 0.75
  if (N) { pane(b, m, -H + 0.1, H - 0.1, y1 + 0.08, g - 0.08, 0.02, BLUE); K.letters(b, m, 'BASILICA·NOVA', 0, y1 + 0.17, 0.42, 5.4, { h: 0.03 }) } else pane(b, m, -H, H, y1 + 0.1, g - 0.1, 0.04, BLUE)
  b.tri(m(-H - 0.3, g, 0), m(H + 0.3, g, 0), m(0, g + 1.45, 0), S.porphyry); for (const s of SIDES) { if (N) bar(b, m, s * (H + 0.35), g + 0.05, 0, g + 1.55, 0.26, 0.35, WHITE); const p = [m(s * (H + 0.45), g, 0.4), m(0, g + 1.62, 0.4), m(0, g + 1.62, -2.5), m(s * (H + 0.45), g, -2.5)]; b.quad(...(s > 0 ? p : p.reverse()), TILE) } if (N) bar(b, m, -H - 0.3, g + 0.06, H + 0.3, g + 0.06, 0.16, 0.38, WHITE)
}
function hallway(b) { // the vestibule across the east end
  const N = near(b), H = D.hall, w = D.face, m = at0(H.out, zc, pi / 2), sp = 2.9
  // its steps and its platform
  b.quad([20.9, F, zc + w], [H.edge, F, zc + w], [H.edge, F, zc - w], [20.9, F, zc - w], [1.16, 0.98, 0.74]); if (N) for (let i = 0; i < 5; i++) b.box(H.edge + (i + 0.5) * T, 0, zc, T, F - R * (i + 1) + (i === 4 ? 0.001 : 0), 27.6, i % 2 ? PALE : WHITE, 'rt'); else b.quad([27.4, 0, zc + 13.8], [27.4, 0, zc - 13.8], [H.edge, F, zc - 13.8], [H.edge, F, zc + 13.8], PALE)
  for (const s of SIDES) b.box(26.15, 0, zc + s * 14.5, 2.5, F + 0.1, 1.4, WHITE, N ? 'fblrt' : 'fbrt')
  for (const s of SIDES) { const e = at0((20.9 + H.out) / 2, zc + s * w, s > 0 ? 0 : pi); pane(b, e, -2, 2, -F, H.top, 0, STUCCO); if (N) { screen(b, e, 0, 1.7, 1.8, 4.6); bar(b, e, -2, H.top - 0.2, 2.2, H.top - 0.2, 0.5, 0.3, WHITE) } }
  slab(b, 20.9, H.out, zc - w, zc + w, F + H.top, 0xc9ae88)
  // the end of the building over it
  const back = at0(20.9, zc, pi / 2); for (const s of SIDES) { skin(b, back, s > 0 ? 7 : -w, s > 0 ? w : -7, H.top, D.terrace + 0.6, STUCCO, { du: N ? 3 : 99, dv: N ? 2.5 : 99, vary: N ? 0.03 : 0 }); screen(b, back, s * 10.4, 2.4, 7.6, 11.6) } pane(b, back, -7, 7, H.top, D.terrace, 0, STUCCO); if (N) for (const u of [-3.4, 0, 3.4]) screen(b, back, u, 2, 7.6, 11.4)
  if (!N) { pane(b, m, -w, w, -F, H.top, 0, STUCCO); for (const c of H.arches) pane(b, m, c - 1.2, c + 1.2, 0, 3.9, 0.05, DARK); pane(b, m, -w, w, H.top - 0.6, H.top, 0.2, WHITE); return }
  const holes = H.arches.map((c) => [c - H.r, c + H.r, 0, sp + H.r]); skin(b, m, -w, w, 0, H.top - 0.5, STUCCO, { holes, du: 3, dv: 2.6 }); skin(b, m, -w, w, -F, 0, SHADE, { du: 40, dv: 9 }); K.run(b, m, -w, w, [[0.02, H.top - 0.9, 0.7], [0.3, H.top - 0.45], [0.3, H.top + 0.35], [-0.3, H.top + 0.36], [-0.3, H.top]], [WHITE, GOLD, WHITE, SHADE, SHADE], { step: 50 })
  const ib = at0(H.x1, zc, -pi / 2); skin(b, ib, -w, w, 0, 5.4, 0xf2dcb0, { holes, du: 5, dv: 6 }); for (const c of H.arches) { for (const q of [m, ib]) { const d = shift(q, c); K.overArch(b, d, H.r, sp, H.r, sp + H.r, q === m ? STUCCO : 0xf2dcb0, { n: 8 }) } W.ringStones(b, shift(m, c), H.r, 0.28, sp, WHITE, { n: 9, other: 0xe0a13a }); K.archWay(b, shift(m, c), H.r, sp, H.out - H.x1, PALE) }
  // inside it: a painted wall with five doors, a flat ceiling with panels
  const iw = at0(H.x0, zc, pi / 2), dn = [...D.door.nave.map((c) => [c, D.door.r, D.door.spring]), ...SIDES.map((s) => [s * D.door.side, D.door.sideR, 2.9])]; K.veneer(b, iw, -w, w, [[0, 1, S.porphyry], [1, 5.4, 0xf0c890]], { holes: dn.map(([c, r, q]) => [c - r, c + r, -1, q + r]), du: 5 })
  for (const [c, r, q] of dn) { const d = shift(iw, c); K.overArch(b, d, r, q, r, q + r, 0xf0c890, { n: 8 }); W.ringStones(b, d, r, 0.3, q, WHITE, { n: 9, other: S.porphyry }); K.archWay(b, d, r, q, 0.8, PALE); b.quad(d(-r, 0.01, 0), d(r, 0.01, 0), d(r, 0.01, -0.8), d(-r, 0.01, -0.8), [1.16, 0.98, 0.74]) } for (const s of SIDES) { K.framed(b, iw, s * 6.8 - 1, s * 6.8 + 1, 1.4, 4.4, GOLD, BLUE, { t: 0.1 }); K.framed(b, iw, s * 13.4 - 0.9, s * 13.4 + 0.9, 1.4, 4.4, GOLD, RED, { t: 0.1 }); pane(b, at0(22.4, zc + s * (w - 0.3), s > 0 ? pi : 0), -1.6, 1.6, 0, 5.4, 0, 0xf2dcb0) }
  b.quad([20.9, F + 5.4, zc - w], [24, F + 5.4, zc - w], [24, F + 5.4, zc + w], [20.9, F + 5.4, zc + w], PALE); for (let i = 0; i < 9; i++) { const z = zc + (i - 4) * 3.3; b.quad([21.3, F + 5.37, z - 1.3], [23.6, F + 5.37, z - 1.3], [23.6, F + 5.37, z + 1.3], [21.3, F + 5.37, z + 1.3], i % 2 ? SKY : 0xc67a50) }
  lamp(b, 22.4, F + 4.4, zc + 6, 7, 0.8); lamp(b, 22.4, F + 4.4, zc - 6, 7, 0.8)
}
function outside(b) {
  const N = near(b); for (const s of SIDES) side(b, s); roof(b); apse(b); porch(b); hallway(b)
  const w = at0(D.west, zc, -pi / 2); for (const s of SIDES) { skin(b, w, s > 0 ? 5 : -D.face, s > 0 ? D.face : -5, -F, D.terrace + 0.6, STUCCO, { du: N ? 3.4 : 99, dv: N ? 2.6 : 99, vary: N ? 0.03 : 0 }); if (N) for (const [v0, v1] of [[2.3, 6.1], [7.6, 11.4]]) screen(b, w, s * 10.4, 2.2, v0, v1) } pane(b, w, -5, 5, D.apse.spring + 5.1, D.terrace, 0, STUCCO)
  if (!N) return
  for (const [i, x] of [D.xb[1], D.xb[2]].entries()) { b.box(x, F + 14.2, zc + 14.6, 1.3, 0.7, 1.1, WHITE, 'fblrt'); b.at(x, F + 14.9, zc + 14.6, () => K.figure(b, i ? 'king' : 'lady', { stone: 0xf0c46c, robe: 0xffd98a, cloak: S.porphyry, spear: !!i, fine: 0 }), 0, 2.7) }
  for (const [i, [x, z]] of stalls.entries()) b.at(x, 0, z, () => { b.box(0, 0, 0, 2.2, 0.85, 1, 0x8a5a38, 'fblrt'); for (let j = 0; j < 4; j++) b.at(-0.78 + j * 0.52, 0.85, 0.05, () => { b.lathe([[0.2, 0], [0.24, 0.2]], 6, 0xb88a54); b.lathe([[0.23, 0.16], [0, 0.38]], 6, [0x3a2a20, 0xe0a13a, 0x8a4a28, 0xc9b070][(i + j) % 4]) }); for (const s of SIDES) b.limb([s * 1.05, 0, -0.45], [s * 1.05, 2.6, -0.45], 0.05, 0.05, 0x7d452a, 4, false); b.both(() => { for (let j = 0; j < 4; j++) { const a = -1.2 + j * 0.6; b.quad([a, 2.25, 0.85], [a + 0.6, 2.25, 0.85], [a + 0.6, 2.7, -0.5], [a, 2.7, -0.5], j % 2 ? PALE : i ? SKY : RED) } }) })
  lamp(b, D.porch.x, F + 4, 13.6, 9, 0.9); for (const x of [-14.4, 13.2]) lamp(b, x, F + 6, 13.4, 9, 0)
}
function shut(b) { const w = at0(D.porch.x, zc + D.recess, 0), e = at0(D.hall.x0, zc, pi / 2); for (const u of D.door.front) W.leaves(b, shift(w, u, -0.25), D.door.r + 0.05, 4.4); for (const u of D.door.nave) W.leaves(b, shift(e, u, -0.25), D.door.r + 0.05, 4.4); for (const s of SIDES) W.leaves(b, shift(e, s * D.door.side, -0.25), D.door.sideR + 0.05, 4.7) }
// ---------------------------------------------------------------- INSIDE
// A wall over an arch and under a vault: both edges follow the same corners as the vaults they meet, so no slit opens.
function between(b, m, half1, [r, sp, n], [top, rise, n2], color) {
  const poly = (R1, y, h1, k) => range(k + 1).map((i) => { const t = (i / k - 0.5) * pi; return [R1 * sin(t), y + h1 * cos(t)] }), low = poly(r, sp, r, n), high = poly(half1, top, rise, n2), on1 = (p, u) => { for (let i = 0; i < p.length - 1; i++) if (u <= p[i + 1][0] + 1e-9) { const [a, y] = p[i], [c, z] = p[i + 1]; return y + ((z - y) * (u - a)) / max(1e-9, c - a) } return p[p.length - 1][1] }
  const us = [...new Set([...low, ...high].map((q) => +q[0].toFixed(5)))].sort((p, q) => p - q); for (let i = 0; i < us.length - 1; i++) { const u = us[i], v = us[i + 1], out = (u + v) / 2 < -r || (u + v) / 2 > r, y = (t) => (out ? sp : on1(low, t)); b.quad(m(u, y(u), 0), m(v, y(v), 0), m(v, on1(high, v), 0), m(u, on1(high, u), 0), color) }
}
const HUE = [[SKY, GOLD], [0xb5503c, 0xf0dcb0]]
function nave(b) {
  if (!near(b)) return; const [ar, as] = D.arch, [vs, vr] = D.vault, n = 8, FIELD = 0xf7ecd0, WALL = 0xf0dcb8
  // the floor: big squares of coloured marble, discs and squares by turns
  W.slabs(b, [-21.3, 20.1, zc - D.nave, zc + D.nave], 3.2, [0xfae4b8, 0xecc4a2], { y: F, inset: null }); for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) { const x = -21.3 + (i + 0.5) * (41.4 / 13), z = zc - D.nave + (j + 0.5) * 3.2, c = [S.porphyry, S.serpentine, S.giallo][(i + 2 * j) % 3]; if ((i + j) % 2) b.quad([x - 1, F + 0.03, z + 1], [x + 1, F + 0.03, z + 1], [x + 1, F + 0.03, z - 1], [x - 1, F + 0.03, z - 1], c); else for (let k = 0; k < 10; k++) { const q = (t) => [x + 1.12 * sin((t * tau) / 10), F + 0.03, z + 1.12 * cos((t * tau) / 10)]; b.tri(q(k), q(k + 1), [x, F + 0.03, z], c) } }
  for (const s of SIDES) {
    const yaw = s > 0 ? pi : 0
    for (const [i, x] of D.bays.entries()) {
      const rect = [x - ar, x + ar, ...(s > 0 ? [zc + D.nave, zc + D.aisle] : [zc - D.aisle, zc - D.nave])], porch = s > 0 && i === 1; W.slabs(b, [x - ar - (i ? 1 : 0), x + ar + (i < 2 ? 1 : 0), rect[2], rect[3]], 2.9, [0xfae4b8, 0xe6bf96], { y: F })
      // the giant vault and its eight-sided coffers
      const M = 4, P1 = W.barrel(b, rect, 'z', as, ar, { y: F, n, m: M, field: FIELD, ends: null }); for (let g = 0; g < n; g++) for (let j = 0; j < M; j++) { const cell = (o) => [P1(g / n, j / M, o), P1((g + 1) / n, j / M, o), P1((g + 1) / n, (j + 1) / M, o), P1(g / n, (j + 1) / M, o)]; coffer(b, cell, ...HUE[(g + j + i) % 2], 0.8 + 0.2 * abs(sin(((g + 0.5) / n - 0.5) * pi))) }
      // its outer wall with two rows of windows
      const m = at0(x, zc + s * D.aisle, yaw), doors = porch ? D.door.front.map((u) => [u - D.door.r, u + D.door.r, -1, D.door.spring + D.door.r]) : []; K.veneer(b, m, -ar, ar, [[0, 1, S.porphyry], [1, 6.4, porch ? 'giallo' : 'cipollino'], [6.4, 7, WHITE, 0.12]], { holes: doors, du: 3 }); W.endWall(b, m, ar, as, ar, WALL, n)
      for (const u of [-3.4, 0, 3.4]) { if (porch) { const d = shift(m, u); K.overArch(b, d, D.door.r, D.door.spring, D.door.r, D.door.spring + D.door.r, 0xe9b85c, { n: 8 }); W.ringStones(b, d, D.door.r, 0.26, D.door.spring, WHITE, { n: 9, other: S.porphyry }) } else screen(b, m, u, 2.2, 2.3, 6.0); screen(b, m, u, 2, 7.5, u ? 10.1 : 11.6) }
      // the wall over the arch, up to the nave's vault, and its window
      const f = at0(x, zc + s * D.nave, yaw); between(b, f, D.pitch, [ar, as, n], [vs, vr, n], WALL); W.ringStones(b, f, ar, 0.42, as, WHITE, { n: 17, other: GOLD, h: 0.06 }); W.halfWindow(b, f, D.win[0] - 0.2, D.win[1] + 0.1, { glass: SCREEN, grid: 0xb98a5c, back: 0.05, n: 9, glow: 0.9 })
      for (const e of SIDES) { const w = at0(x + e * ar, zc + s * 10.15, (-e * pi) / 2), end = (i === 0 && e < 0) || (i === 2 && e > 0), r = end ? D.door.sideR : D.pass, q = 2.9, open = !(i === 0 && e < 0); K.veneer(b, w, -3.75, 3.75, [[0, 1, S.porphyry], [1, 6.4, 0xe9b08a], [6.4, 7, WHITE, 0.12]], { holes: open ? [[-r, r, -1, q + r]] : [[-0.9, 0.9, 1.5, 5]], du: 3 }); for (const t of SIDES) K.framed(b, w, t * 2.75 - 0.6, t * 2.75 + 0.6, 1.5, 5.8, GOLD, t > 0 ? BLUE : 0x8a3a34, { t: 0.1 })
        if (open) { K.overArch(b, w, r, q, r, q + r, 0xe9b08a, { n: 8 }); W.ringStones(b, w, r, 0.28, q, WHITE, { n: 9, other: S.serpentine }); if (!end && e > 0) K.archWay(b, w, r, q, 2, PALE); if (end) { K.archWay(b, w, r, q, 0.9, PALE); b.quad(w(-r, 0.01, 0), w(r, 0.01, 0), w(r, 0.01, -1.1), w(-r, 0.01, -1.1), [1.16, 0.98, 0.74]) } } else { W.nook(b, w, 0, 1.5, 1.8, 3.5, 0.6, { back: BLUE, gable: true }); on(b, w, 0, 1.5, -0.25, () => W.doll(b, s > 0 ? 'lady' : 'toga', { stone: WHITE, robe: PALE, cloak: S.porphyry }), 3.1) } }
    }
    for (const x of D.xb) { const l = max(-21.3, x - 1), r = min(20.1, x + 1); K.veneer(b, at0((l + r) / 2, zc + s * D.nave, yaw), -(r - l) / 2, (r - l) / 2, [[0, 1, S.porphyry], [1, 7, 'pavonazzetto']], { du: 2 }) }
  }
  // ---- the ends: the apse, and the doors to the vestibule
  const A = D.apse, we = at0(-21.3, zc, pi / 2), ea = at0(20.1, zc, -pi / 2); between(b, we, D.nave, [A.r, A.spring, n], [vs, vr, n], WALL); for (const s of SIDES) pane(b, we, s > 0 ? A.r : -D.nave, s > 0 ? D.nave : -A.r, 0, A.spring, 0, 0xe9b08a); K.archWay(b, we, A.r, A.spring, 0.42, 0xe9b08a, GOLD, 8); W.ringStones(b, we, A.r, 0.5, A.spring, WHITE, { n: 17, other: S.porphyry, h: 0.08 })
  K.veneer(b, ea, -D.nave, D.nave, [[0, 1, S.porphyry], [1, 6.4, 'giallo'], [6.4, 7, WHITE, 0.15], [7, vs, WALL]], { holes: D.door.nave.map((u) => [u - D.door.r, u + D.door.r, -1, D.door.spring + D.door.r]), du: 3 }); for (const u of D.door.nave) { const d = shift(ea, u); K.overArch(b, d, D.door.r, D.door.spring, D.door.r, D.door.spring + D.door.r, 0xe9b85c, { n: 8 }); W.ringStones(b, d, D.door.r, 0.26, D.door.spring, WHITE, { n: 9, other: S.porphyry }); screen(b, ea, u, 2, 7.6, 11.2) } W.endWall(b, ea, D.nave, vs, vr, WALL, n); W.halfWindow(b, ea, 3.5, 14, { glass: SCREEN, grid: 0xb98a5c, back: 0.05, n: 9, glow: 0.9 })
  { const k = 10, w = K.arcIn(A.x, zc, A.r, pi / 2), L = (pi / 2) * A.r, P1 = (i, j) => { const t = pi + (i * pi) / k, g = (j * pi) / 8; return [A.x + sin(t) * A.r * cos(g), F + A.spring + A.r * sin(g), zc + cos(t) * A.r * cos(g)] }; for (const [v0, v1, c] of [[0, 1, S.porphyry], [1, 6.1, BLUE], [6.1, 6.6, GOLD]]) skin(b, w, -L, L, F + v0, F + v1, c, { du: (2 * L) / k, dv: 9, vary: 0.03 })
    for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) { const q = [P1(i, j), P1(i + 1, j), P1(i + 1, j + 1), P1(i, j + 1)], c = i % 2 ? 0xf0c862 : 0xe0b04a; if (j < 3) { b.quad(q[3], q[2], q[1], q[0], c, 1, 1, 0.85, 0.85); b.quad(...[[0.3, 0.7], [0.7, 0.7], [0.7, 0.3], [0.3, 0.3]].map(([x, y]) => { const p = mid(mid(q[0], q[1], x), mid(q[3], q[2], x), y); return mid(p, [A.x, F + A.spring, zc], 0.012) }), j % 2 ? S.porphyry : BLUE) } else b.tri(q[3], q[1], q[0], c) }
    for (const s of SIDES) { const t = pi / 2 * -1 + s * 1.02; b.at(A.x + sin(t) * (A.r - 0.35), F, zc + cos(t) * (A.r - 0.35), () => W.slimCol(b, { h: 6.1, r: 0.3, shaft: S.giallo })) } slab(b, A.x, -21.3, zc - A.r, zc + A.r, F + 0.012, 0xe6c49a); for (let i = 0; i < k; i++) { const q = (j) => { const t = pi + (j * pi) / k; return [A.x + sin(t) * A.r, F + 0.012, zc + cos(t) * A.r] }; b.tri(q(i + 1), q(i), [A.x, F + 0.012, zc], 0xe6c49a) } }
  // ---- eight white columns, each with its piece of beam; the three cross vaults
  for (const [x, z] of columns) { const s = z > zc ? 1 : -1; b.at(x, F, z, () => { b.box(0, 0, 0, 1.75, 0.45, 1.75, PALE, 'fblrt'); b.at(0, 0.45, 0, () => K.column(b, { ...K.orderOf(9.6, 0.56), shaft: 0xf6efe0, slim: true, fluted: true })) }); b.box(x, F + 10.05, z + s * 0.15, 1.6, 0.6, 1.8, WHITE, 'fblrd'); b.box(x, F + 10.65, z + s * 0.15, 1.64, 0.3, 1.84, GOLD, 'fblr'); b.box(x, F + 10.95, z + s * 0.05, 2.1, 0.55, 2.2, PALE, 'fblrtd') }
  for (const [i, x] of D.bays.entries()) { W.crossVault(b, { x0: x - D.pitch, x1: x + D.pitch, z0: zc - D.nave, z1: zc + D.nave, spring: F + vs, rise: vr, n, m: 3, field: FIELD, boss: GOLD, panel: (w, g, j) => (j ? ((g + j) % 2 ? (i % 2 ? 0xb5503c : SKY) : 0xe9b85c) : null) }); b.at(x, F + vs + vr - 0.4, zc, () => W.hangLamp(b, 8.4, 2.4)); lamp(b, x, F + 10, zc, 13, 1) }
  // ---- the judge's platform with his chair and a clerk's desk, lamps
  { const c = court; b.box(c.x, F, c.z, 2 * c.half, 0.65, 2 * c.deep, PALE, 'flr'); slab(b, c.x - c.half, c.x + c.half, c.z - c.deep, c.z + c.deep, F + 0.65, RED); bar(b, faceTo(c.x, c.z + c.deep, 0, F), -c.half, 0.58, c.half, 0.58, 0.16, 0.1, GOLD); b.at(c.x, F + 0.65, c.z - 0.3, () => K.person(b, { long: true, tunic: 0xf6ead0, cloak: S.porphyry, sit: true }), 0); b.box(c.x, F + 0.65, c.z - 0.45, 0.9, 0.45, 0.6, GOLD, 'flrt'); b.at(c.x + 1.7, F + 0.65, c.z + 0.6, () => { b.box(0, 0, 0, 1, 0.9, 0.6, 0x7d452a, 'fblrt'); b.box(0.1, 0.9, 0, 0.5, 0.05, 0.36, PALE, 'fblrt') }) }
  for (const [x, z] of lamps) b.lamps.push(W.lampOn(b, x, z, F, 2.6)); lamp(b, -18.6, F + 3.4, zc, 9, 0); for (const s of SIDES) for (const x of [-14.4, 13.2]) lamp(b, x, F + 5.4, zc + s * 10, 9, 0)
  b.at(-23.6, F, zc, () => { b.box(0, 0, 0.3, 4.9, 0.3, 4.6, WHITE, 'flrt'); b.box(0, 0.3, 0.2, 4.4, 1.1, 4.2, S.porphyry, 'flr'); b.box(0, 1.4, 0.2, 4.7, 0.25, 4.5, WHITE, 'flrtd'); K.framed(b, faceTo(0, 2.3, 0), -1.6, 1.6, 0.5, 1.25, GOLD, WHITE, { t: 0.08 }); b.at(0, 1.65, -0.25, () => emperor(b), 0, 7.6) }, pi / 2)
}
// The seated emperor, 1 high, looking to +z: head, right arm, left hand, one shin and both feet of white marble; dress and cloak of gilded bronze over a frame. Only pieces of the marble survive.
function emperor(b) {
  const M = [1.16, 1.12, 1.02], G1 = 0xd9a548, G2 = 0x9a6a30, G3 = 0xf0c668, HAIR = 0xcfc4b0, limb = (p, q, r, r1, c, n = 7) => b.limb(p, q, r, r1, c, n, true)
  // throne
  b.box(0, 0, -0.17, 0.54, 0.31, 0.32, S.porphyry, 'flrb'); b.box(0, 0.31, -0.17, 0.58, 0.04, 0.36, GOLD, 'flrt'); b.box(0, 0, -0.36, 0.56, 0.84, 0.06, S.porphyry, 'fblr'); b.box(0, 0.84, -0.36, 0.62, 0.05, 0.1, GOLD, 'fblrtd'); for (const s of SIDES) { b.box(s * 0.27, 0.35, -0.17, 0.05, 0.13, 0.34, GOLD, 'fblrt'); b.box(s * 0.28, 0.89, -0.36, 0.07, 0.07, 0.07, GOLD, 'fblrt') }
  // the dress over chest and lap, in folds
  const folds = 16; for (let i = 0; i < folds; i++) b.at(0, 0, -0.1, () => b.lathe([[0.19, 0.33, 0.7], [0.155, 0.44], [0.172, 0.56], [0.185, 0.66], [0.15, 0.735], [0.055, 0.775]], 1, i % 2 ? G1 : G2, (i * tau) / folds, ((i + 1) * tau) / folds), 0, [1, 1, 0.7])
  for (const s of SIDES) { limb([s * 0.1, 0.4, -0.12], [s * 0.14, 0.405, s < 0 ? 0.17 : 0.13], 0.1, 0.082, G1, 8); b.blob(s * 0.14, 0.4, s < 0 ? 0.18 : 0.14, 0.082, 0.078, 0.07, G3, 8) }
  // folds that hang between and beside the shins
  const hem = (x0, x1, y0, y1, z0, z1, n) => { for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, c = x0 + ((x1 - x0) * (i + 1)) / n, k = i % 2 ? 0.018 : 0, l = i % 2 ? 0 : 0.018; b.both(() => b.quad([a, y1, z1 + k], [c, y1, z1 + l], [c, y0, z0 + l], [a, y0, z0 + k], i % 2 ? G1 : G2)) } }
  hem(-0.08, 0.09, 0.42, 0.06, 0.2, 0.17, 8); hem(0.06, 0.225, 0.4, 0.075, 0.2, 0.13, 7); hem(-0.23, -0.17, 0.39, 0.14, 0.15, 0.1, 3); for (const s of SIDES) b.both(() => b.quad([s * 0.225, 0.42, 0.18], [s * 0.24, 0.42, -0.2], [s * 0.24, 0.1, -0.2], [s * 0.225, 0.12, 0.12], G2))
  // right shin and the feet
  limb([-0.135, 0.38, 0.205], [-0.135, 0.07, 0.2], 0.062, 0.04, M, 8); limb([0.14, 0.12, 0.1], [0.14, 0.05, 0.11], 0.045, 0.042, M); for (const [x, z] of [[-0.135, 0.25], [0.145, 0.16]]) { b.box(x, 0, z - 0.02, 0.088, 0.045, 0.16, M, 'fblrt'); b.box(x, 0.045, z - 0.05, 0.07, 0.03, 0.09, M, 'fblrt'); for (let i = 0; i < 5; i++) b.box(x - 0.036 + i * 0.018, 0, z + 0.068, 0.015, 0.026, 0.024, M, 'flrt') }
  // the cloak: from the left shoulder across the body to the right hip, and down over the left arm
  limb([0.13, 0.75, -0.06], [-0.1, 0.46, 0.05], 0.05, 0.06, G3); limb([0.09, 0.755, -0.03], [-0.13, 0.5, 0.03], 0.035, 0.045, G2, 6); limb([-0.17, 0.42, 0.0], [0.16, 0.45, 0.02], 0.05, 0.05, G3)
  limb([0.17, 0.71, -0.1], [0.245, 0.51, -0.02], 0.072, 0.066, G1, 8); b.blob(0.16, 0.71, -0.09, 0.075, 0.06, 0.075, G3, 7); hem(0.2, 0.29, 0.5, 0.24, 0.04, 0.0, 5)
  // right arm raised to the staff
  b.blob(-0.18, 0.7, -0.09, 0.068, 0.062, 0.066, G3, 7); limb([-0.19, 0.695, -0.08], [-0.315, 0.615, 0.02], 0.056, 0.05, M, 8); limb([-0.315, 0.615, 0.02], [-0.3, 0.82, 0.1], 0.052, 0.033, M, 8); b.box(-0.3, 0.82, 0.115, 0.058, 0.07, 0.05, M, 'fblrtd'); for (let i = 0; i < 3; i++) b.box(-0.3, 0.826 + i * 0.02, 0.15, 0.054, 0.016, 0.03, M, 'flrtd'); limb([-0.3, 0.885, 0.13], [-0.29, 0.95, 0.15], 0.013, 0.011, M, 5)
  limb([-0.335, 0, 0.17], [-0.3, 0.99, 0.135], 0.013, 0.013, GOLD, 6); b.blob(-0.3, 1.0, 0.135, 0.032, 0.036, 0.032, GOLD, 7)
  // left hand with the globe
  limb([0.245, 0.515, 0.0], [0.235, 0.54, 0.17], 0.046, 0.034, M); b.box(0.235, 0.525, 0.21, 0.07, 0.03, 0.09, M, 'fblrtd'); b.blob(0.235, 0.61, 0.21, 0.06, 0.06, 0.06, GOLD, 9)
  // the head: long face, great eyes under straight brows, a cap of hair with a row of locks, a gold wreath
  limb([0, 0.755, -0.09], [0, 0.835, -0.075], 0.055, 0.05, M, 8); b.at(0, -0.096, -0.07, () => {
    b.at(0, 0, 0, () => b.lathe([[0, 0.795, 0.7], [0.045, 0.802, 0.8], [0.068, 0.84], [0.08, 0.89], [0.081, 0.935], [0.066, 0.972], [0, 0.985]], 10, M, 0, tau, pi / 10), 0, [0.94, 1, 1.05]); b.at(0, 0, -0.008, () => b.lathe([[0.084, 0.9, 0.7], [0.094, 0.935], [0.084, 0.975], [0.045, 1.0], [0, 1.006]], 10, HAIR, 0.75, tau - 0.75, 0), 0, [0.95, 1, 1.06])
    for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25; b.at(sin(a) * 0.078, 0.94, cos(a) * 0.084, () => b.box(0, 0, 0, 0.02, 0.032, 0.014, i % 2 ? HAIR : dim(HAIR, 0.88), 'flrdt'), a) } b.at(0, 0, 0, () => b.lathe([[0.082, 0.962], [0.093, 0.972], [0.08, 0.99]], 10, GOLD), 0, [0.96, 1, 1.05]); b.at(0, 0, 0, () => b.lathe([[0.082, 0.965], [0.06, 0.995], [0, 1.005]], 8, HAIR), 0, [0.94, 1, 1.02])
    b.box(0, 0.8, 0.066, 0.042, 0.022, 0.018, M, 'flrdt'); limb([0, 0.918, 0.078], [0, 0.873, 0.097], 0.008, 0.014, M, 5); b.box(0, 0.842, 0.077, 0.036, 0.006, 0.006, dim(HAIR, 0.62), 'f'); b.box(0, 0.834, 0.074, 0.03, 0.008, 0.01, M, 'flrdt')
    for (const s of SIDES) { b.box(s * 0.031, 0.893, 0.0755, 0.03, 0.019, 0.006, [1.3, 1.28, 1.2], 'f'); b.box(s * 0.03, 0.897, 0.079, 0.012, 0.012, 0.004, 0x4a3a30, 'f'); b.box(s * 0.032, 0.914, 0.078, 0.038, 0.007, 0.012, dim(HAIR, 0.8), 'fdt'); b.box(s * 0.079, 0.87, 0, 0.014, 0.036, 0.024, M, 'fblrt') }
  }, 0, 1.12)
}
// Daylight, by day only: the sun stands behind the building and falls through the three high windows of the back on the floor of the nave.
const dx = -SUN[0] / SUN[1], dz = -SUN[2] / SUN[1], pieceOf = (x) => range(9).map((i) => { const t = (i * pi) / 8; return [x - cos(t) * 3.3, F + D.win[1] + 0.2 + sin(t) * 3.2, zc - D.nave + 0.1] }), drop = ([x, y, z]) => [x + (y - F) * dx, F + 0.06, z + (y - F) * dz]
function sunlight(b) { for (const x of D.bays) { const p = pieceOf(x).map(drop), c = p.reduce((a, q) => a.map((v, i) => v + q[i] / p.length), [0, 0, 0]); for (let i = 0; i < p.length; i++) b.both(() => b.tri(c, p[i], p[(i + 1) % p.length], [1.16, 0.98, 0.66])) } }
function shafts(b) { for (const x of D.bays) { const p = pieceOf(x); for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], A = drop(a), B = drop(c); for (let j = 0; j < 3; j++) { const k = (t) => 0.02 * (1 - t) + 0.006; b.quad(mid(a, A, j / 3), mid(c, B, j / 3), mid(c, B, (j + 1) / 3), mid(a, A, (j + 1) / 3), [1, 0.88, 0.62], k(j / 3), k(j / 3), k((j + 1) / 3), k((j + 1) / 3)) } } } }
export default {
  id: 'basilicaconstantine', kind: 'grand', name: 'Basilica of Constantine', sub: 'The last and largest of Rome’s basilicas, begun by Maxentius about AD 308', notes: [
    { kind: 'known', text: 'Maxentius began this hall about AD 308, Constantine finished it. That is more than 350 years after January 49 BC, when none of it stood.' },
    { kind: 'known', text: 'Three giant side vaults with eight-sided coffers still stand today. The rest fell in earthquakes. Ours shows the whole hall, about half as large as the real one.' },
    { kind: 'known', text: 'Eight white marble columns, their shafts fourteen and a half metres high, stood along the nave. One survives: since 1613 or 1614 it has stood before Santa Maria Maggiore.' },
    { kind: 'known', text: 'The seated emperor was ten to twelve metres high. Ten pieces of marble survive, among them head, right hand and feet, in the courtyard of the museum on the Capitol.' },
    { kind: 'guessed', text: 'Most of his body is lost. The museum shows him with a bare marble chest and a gilded cloak; we dressed him on purpose. Throne, globe, staff and wreath are guesses.' },
    { kind: 'known', text: 'Older halls stood on rows of columns under a flat ceiling. This one is built like the cold hall of a great bath: piers and vaults of concrete.' },
    { kind: 'known', text: 'Stores for pepper and spices stood here before. The two pedlars under the arches are our memory of them.' },
    { kind: 'likely', text: 'Here the prefect of the city sat in judgement. Platform and chair are ours. When the second apse in the back wall was built is disputed; we leave it out.' },
    { kind: 'guessed', text: 'The deep arches on the outer walls, the colours and the gilded men on the roof are our choice. The windows had to be guessed in detail.' },
    { kind: 'guessed', text: 'The bronze roof is a guess. A pope did carry off bronze tiles in the seventh century, but most think they came from the Temple of Venus and Roma next door.' },
  ],
  pieces: {
    outside: { versions: ['near', 'far'], cell: 0.5, reach: 10, draw: outside }, shut: { versions: ['near'], cell: 0.5, draw: shut },
    nave: { versions: ['near'], cell: 0.42, reach: 12, ground: 0.2, strength: 0.8, draw: nave }, sunlight: { versions: ['near'], strength: 0.001, draw: sunlight }, shafts: { versions: ['near'], strength: 0.001, draw: shafts },
  },
}
