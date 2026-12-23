// The Temple of the Deified Claudius on the Caelian. `terrace`: the walls that go down the hill (rough travertine arches to -x, arches with fountains to -z, niches to +x), rail and walks;
// `temple`: six columns in front, looking to -x, and its altar; `garden`: clipped rows and trees. All measures come from D in gallery/plan/divusclaudius.js.
import { readFileSync } from 'node:fs'
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import * as T from '../kit/temple.js'
import * as H from '../kit/holitorium.js'
import { archPane, archivolt } from '../kit/hall.js'
import { hedge, cypress, clump } from '../kit/villa.js'
import { dim, lamp } from '../kit/parts.js'
import { D, stand, hedges, trees } from '../gallery/plan/divusclaudius.js'
const pi = Math.PI, { max, round, sin, cos } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TRAV = S.travertine, ROUGH = [[0.96, 0.82, 0.56], [0.84, 0.7, 0.47], [1.06, 0.93, 0.67], [0.76, 0.62, 0.41]], DARK = 0x4a3628, BRICK = [0.8, 0.4, 0.23], BRICK2 = [0.7, 0.33, 0.18], STUCCO = [1.12, 1.04, 0.82], WATER = 0x6fa9a8, GRAVEL = 0xdcc497, PALE = [1.05, 0.97, 0.78]
const shift = (m, u, v = 0, h = 0) => (a, c, e) => m(a + u, c + v, e + h)
const WALL = { w: faceTo(-D.x, 0, -pi / 2), n: faceTo(0, -D.z, pi), e: faceTo(D.x, 0, pi / 2), s: faceTo(0, D.z) }
// One block left as it came from the quarry: its face stands out, lit on top and dark below.
function block(b, m, u0, u1, v0, v1, out, sides = 3) { // sides: 1 left, 2 right, 3 both
  const c = b.jit(ROUGH[Math.floor(b.rand() * 4)], 0.06), g = 0.05, k = 0.1, P = (u, v, h) => m(u, v, h), a = u0 + g, e = u1 - g, f = v0 + g, t = v1 - g
  const A = P(a + k, f + k, out), B = P(e - k, f + k, out), C = P(e - k, t - k, out), E = P(a + k, t - k, out)
  b.quad(A, B, C, E, c)
  b.quad(P(a, t, 0), E, C, P(e, t, 0), dim(c, 1.08)); b.quad(P(a, f, 0), P(e, f, 0), B, A, dim(c, 0.62)); if (sides & 1) b.quad(P(a, f, 0), A, E, P(a, t, 0), dim(c, 0.85)); if (sides & 2) b.quad(B, P(e, f, 0), P(e, t, 0), C, dim(c, 0.8))
}
// A bay of the west front: a flat arch below, a round one above, half-finished pillars on both sides. Middle at u = 0.
function roughBay(b, m, G, last) {
  const L = b.level, w = D.bay / 2, r = 1.95, y1 = G + 6.5, y2 = y1 + 0.5, sp = y2 + 3.7, top = -0.9, back = dim(ROUGH[3], 0.55)
  const pil = 0.62
  if (!L) {
    pane(b, m, -w, w, G, -0.1, 0, ROUGH[0]); pane(b, m, -r, r, G + 0.5, y1 - 1.2, 0.05, DARK); pane(b, m, -r, r, y2, sp, 0.05, DARK); archPane(b, m, r, sp, 0.05, DARK, 3)
    b.quad(m(-w - pil, G, 0.3), m(-w + pil, G, 0.3), m(-w + pil, top, 0.3), m(-w - pil, top, 0.3), ROUGH[2]); return
  }
  // wall round the openings, the openings themselves
  for (const e of SIDES) { const [a, c] = e > 0 ? [r, w] : [-w, -r]; pane(b, m, a, c, G, y1, 0, back); pane(b, m, a, c, y2, sp, 0, back) }
  pane(b, m, -r, r, y1 - 1.2, y1, 0, back); K.overArch(b, shift(m, 0, 0, 0), r, sp, w, top, back, { n: 8, vary: 0.02 })
  const low = shift(m, 0, G), up = shift(m, 0, y2)
  for (const e of SIDES) { const q = [m(e * r, G, -1.4), m(e * r, G, 0), m(e * r, y1 - 1.2, 0), m(e * r, y1 - 1.2, -1.4)]; b.quad(...(e > 0 ? q : q.reverse()), ROUGH[3]) }
  b.quad(m(-r, y1 - 1.2, -1.4), m(r, y1 - 1.2, -1.4), m(r, y1 - 1.2, 0), m(-r, y1 - 1.2, 0), dim(ROUGH[3], 0.6))
  pane(b, low, -r, r, 0, 5.3, -1.4, DARK); K.archWay(b, up, r, 3.7, 1.4, ROUGH[3], ROUGH[3], 6); pane(b, up, -r, r, 0, 3.7, -1.4, DARK); archPane(b, up, r, 3.7, -1.4, DARK, 6)
  pane(b, low, -1.1, 1.1, 0, 3.1, -1.34, 0x7c4a2c); b.quad(m(-r, y2, 0), m(r, y2, 0), m(r, y2, -1.4), m(-r, y2, -1.4), ROUGH[2])
  // rough blocks beside the openings; the stones of the flat arch; those of the round one
  const N = near(b), rows = (v0, v1, n) => { for (let j = 0; j < n; j++) for (const e of SIDES) { const a = r + (j % 2 ? 0 : -0.08), c = w - pil; block(b, m, e > 0 ? a : -c, e > 0 ? c : -a, v0 + ((v1 - v0) * j) / n, v0 + ((v1 - v0) * (j + 1)) / n, 0.14 + 0.2 * b.rand(), e > 0 ? 1 : 2) } }
  rows(G, y1, N ? 4 : 3); rows(y2, sp + 2.1, N ? 3 : 2)
  const k = N ? 5 : 3; for (let i = 0; i < k; i++) block(b, m, -r + (2 * r * i) / k, -r + (2 * r * (i + 1)) / k, y1 - 1.2, y1 + (i === (k - 1) / 2 ? 0.1 : -0.05), i === (k - 1) / 2 ? 0.42 : 0.2 + 0.1 * b.rand(), i === (k - 1) / 2 ? 3 : 0)
  const n = N ? 7 : 5; for (let i = 0; i < n; i++) { const a = pi - (pi * i) / n - 0.03, c = pi - (pi * (i + 1)) / n + 0.03, R = r + (i === (n - 1) / 2 ? 1.35 : 1.0), h = i === (n - 1) / 2 ? 0.46 : 0.2 + 0.12 * b.rand(), p = (t, q, o) => m(cos(t) * q, sp + sin(t) * q, o), col = b.jit(ROUGH[i % 4], 0.05); b.quad(p(a, r, h), p(c, r, h), p(c, R, h), p(a, R, h), col); b.quad(p(a, R, h), p(c, R, h), p(c, R, 0), p(a, R, 0), dim(col, 1.05)); b.quad(p(c, r, 0), p(c, r, h), p(a, r, h), p(a, r, 0), dim(col, 0.6)) }
  // pillars: rough drums, only the capital is finished
  for (const u of last ? [-w, w] : [-w]) for (const [a, c, q] of [[G, y1 - 0.5, 3], [y2, top - 0.5, 3]]) {
    const d = N ? q : 2; for (let j = 0; j < d; j++) { const e = pil + (j % 2 ? 0.02 : 0.12); block(b, m, u - e, u + e, a + ((c - a) * j) / d, a + ((c - a) * (j + 1)) / d, 0.36 + 0.14 * b.rand()) }
    on(b, m, u, c, 0, () => { b.box(0, 0, 0.27, 1.62, 0.5, 0.56, S.ivory, 'flrtd') })
  }
}
// The courses that run along above the bays.
function bands(b, m, u0, u1, list) { for (const [y, h, out, c] of list) { pane(b, m, u0, u1, y, y + h, out, c); if (b.level) { b.quad(m(u0, y + h, out), m(u1, y + h, out), m(u1, y + h, -0.1), m(u0, y + h, -0.1), dim(c, 1.06)); b.quad(m(u0, y, -0.1), m(u1, y, -0.1), m(u1, y, out), m(u0, y, out), dim(c, 0.6)); b.quad(m(u0, y, -0.1), m(u0, y, out), m(u0, y + h, out), m(u0, y + h, -0.1), dim(c, 0.85)); b.quad(m(u1, y, out), m(u1, y, -0.1), m(u1, y + h, -0.1), m(u1, y + h, out), dim(c, 0.85)) } } }
// A bay of the north front: a high plain arch in brick with a basin at its foot. what: 'prow' for the ship's bow.
function fountain(b, m, G, w, what) {
  const L = b.level, r = 2.75, sp = G + 8.6, top = -0.9, q = shift(m, 0, G)
  if (!L) { pane(b, m, -w, w, G, -0.1, 0, BRICK); pane(b, q, -r, r, 1.1, 8.6, 0.05, DARK); archPane(b, q, r, 8.6, 0.05, DARK, 4); pane(b, q, -r, r, 0, 1.1, 0.06, TRAV); return }
  const N = near(b)
  for (const e of SIDES) { const [a, c] = e > 0 ? [r, w] : [-w, -r]; if (N) for (let j = 0; j < 4; j++) pane(b, q, a, c, (8.6 * j) / 4, (8.6 * (j + 1)) / 4, 0, b.jit(j % 2 ? BRICK : BRICK2, 0.04)); else pane(b, q, a, c, 0, 8.6, 0, BRICK) }
  K.overArch(b, m, r, sp, w, top, BRICK, { n: 8, vary: 0.02 }); K.archWay(b, q, r, 8.6, 2.2, BRICK2, 0xd9b98a, 8); pane(b, q, -r, r, 0, 8.6, -2.2, 0x6a4634); archPane(b, q, r, 8.6, -2.2, 0x6a4634, 8)
  archivolt(b, q, r, 0.62, 8.6, S.ivory, { n: N ? 10 : 6, foot: true })
  // flat strip between two bays, a small window over the arch
  on(b, m, -w, G, 0, () => K.pilaster(b, { w: 0.95, h: top - G, out: 0.22, shaft: PALE, white: S.ivory, flutes: 0 }))
  // basin with water, and what pours into it
  pane(b, q, -r, r, 0, 1.0, 0.1, TRAV); b.quad(q(-r, 1.0, 0.1), q(r, 1.0, 0.1), q(r, 1.0, -0.25), q(-r, 1.0, -0.25), S.ivory); b.quad(q(-r, 0.82, -0.25), q(r, 0.82, -0.25), q(r, 0.82, -2.2), q(-r, 0.82, -2.2), WATER)
  if (what === 'prow') on(b, m, 0, G + 2.3, -2.1, () => { // the bow of a ship with a boar's head at the waterline
    const P = [[-1.15, 1.7, 0], [0, 2.1, 1.75], [1.15, 1.7, 0], [0.75, 0.2, 0], [0, 0.15, 1.35], [-0.75, 0.2, 0]]; b.quad(P[5], P[4], P[1], P[0], S.luna); b.quad(P[4], P[3], P[2], P[1], dim(S.luna, 0.9)); b.tri(P[0], P[1], P[2], S.ivory); b.tri(P[5], P[3], P[4], dim(S.luna, 0.6))
    b.limb([0, 2.0, 1.6], [0, 2.9, 1.5], 0.16, 0.08, S.ivory, 5); b.blob(0, 0.55, 1.6, 0.32, 0.32, 0.45, S.ivory, 7); b.limb([0, 0.5, 1.9], [0, 0.44, 2.2], 0.15, 0.13, S.ivory, 6)
  }); else if (N) on(b, m, 0, G + 3.0, -2.2, () => { b.blob(0, 0, 0.12, 0.3, 0.34, 0.26, S.gilt, 7) })
  b.at(0, 0, 0, () => { const y = what === 'prow' ? 2.7 : 2.9, h = what === 'prow' ? 0.0 : -1.95; for (const [x, w] of [[0, 0.1]]) { b.quad(q(x - w, 0.84, h + 0.12), q(x + w, 0.84, h + 0.12), q(x + w, y, h), q(x - w, y, h), 0xd5efe9); b.quad(q(x - 0.5, 0.86, h - 0.3), q(x + 0.5, 0.86, h - 0.3), q(x + 0.4, 0.86, h + 0.35), q(x - 0.4, 0.86, h + 0.35), 0xcfe9e4) } })
}
// A bay of the east side: a niche between two columns, round or square by turns.
function niche(b, m, G, w, roundOne, wide) { // wide: the great recess in the middle
  const L = b.level, r = wide ? 3.0 : 2.1, y = G + 1.4, sp = y + (roundOne ? 5.2 : 7.0), top = -0.9, back = roundOne ? 0x9fc3b4 : 0xd9a45a
  if (!L) { pane(b, m, -w, w, G, -0.1, 0, BRICK); pane(b, m, -r, r, y, sp, 0.05, dim(back, 0.6)); if (roundOne) archPane(b, m, r, sp, 0.05, dim(back, 0.6), 3); b.quad(m(-w - 0.5, G, 0.3), m(-w + 0.5, G, 0.3), m(-w + 0.5, top, 0.3), m(-w - 0.5, top, 0.3), PALE); return }
  const q = shift(m, 0, y); pane(b, m, -w, w, G, y, 0.12, TRAV); b.quad(m(-w, y, 0.12), m(w, y, 0.12), m(w, y, -0.05), m(-w, y, -0.05), S.ivory)
  for (const e of SIDES) { const [a, c] = e > 0 ? [r, w] : [-w, -r]; pane(b, m, a, c, y, sp, 0, b.jit(BRICK, 0.04)) }
  if (roundOne) {
    K.overArch(b, m, r, sp, w, top, BRICK, { n: 8, vary: 0.02 }); const n = 6, P = (i, v) => { const a = pi - (pi * i) / n; return q(cos(a) * r, v, -sin(a) * r * 0.75) }, V = (i, j) => { const a = pi - (pi * i) / n, t = (j * pi) / 6; return q(cos(a) * r * cos(t) , 5.2 + sin(t) * r, -sin(a) * r * 0.75 * cos(t)) }
    for (let i = 0; i < n; i++) { b.quad(P(i, 0), P(i + 1, 0), P(i + 1, 5.2), P(i, 5.2), dim(back, 0.72 + 0.05 * i)); for (let j = 0; j < 3; j++) j < 2 ? b.quad(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1), i % 2 ? S.ivory : 0x5fa3a0) : b.tri(V(i, 2), V(i + 1, 2), V(i, 3), i % 2 ? S.ivory : 0x5fa3a0) }
    b.quad(q(-r, 0, 0), q(r, 0, 0), q(r, 0, -r * 0.75), q(-r, 0, -r * 0.75), S.ivory); archivolt(b, q, r, 0.4, 5.2, S.ivory, { n: 8, foot: false })
  } else {
    pane(b, m, -w, w, sp, top, 0, BRICK2); for (const e of SIDES) { const p = [q(e * r, 0, -1.3), q(e * r, 0, 0), q(e * r, 7, 0), q(e * r, 7, -1.3)]; b.quad(...(e > 0 ? p : p.reverse()), dim(back, 0.75)) } pane(b, q, -r, r, 0, 7, -1.3, back); b.quad(q(-r, 0, 0), q(r, 0, 0), q(r, 0, -1.3), q(-r, 0, -1.3), S.ivory); b.quad(q(-r, 7, -1.3), q(r, 7, -1.3), q(r, 7, 0), q(-r, 7, 0), dim(back, 0.5)); pane(b, m, -r - 0.4, r + 0.4, sp, sp + 0.45, 0.1, S.ivory)
  }
  on(b, m, -w, G + 1.4, 0.0, () => K.column(b, { h: top - G - 1.4, r: 0.42, half: true, shaft: PALE, white: S.ivory, fluted: false, slim: true }))
}
function rail(b, m, u0, u1) { // along the edge, seen from both sides
  const { h, d } = D.rail, L = b.level
  pane(b, m, u0, u1, -0.05, h, 0, TRAV); if (!L) return
  b.quad(m(u0, h, 0.08), m(u1, h, 0.08), m(u1, h, -d), m(u0, h, -d), S.ivory); pane(b, m, u0, u1, h - 0.18, h, 0.08, S.ivory); b.quad(m(u1, 0, -d), m(u0, 0, -d), m(u0, h, -d), m(u1, h, -d), TRAV)
  if (!near(b)) return
  const n = round((u1 - u0) / D.bay); for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, c = a + (u1 - u0) / n; pane(b, m, a + 0.7, c - 0.7, 0.22, h - 0.32, 0.015, dim(TRAV, 0.8)) }
}
function terrace(b) {
  const L = b.level, { x: X, z: Z, foot: F, bay } = D, SW = D.sw, NE = D.ne, west = [[-0.9, 0.35, 0.34, S.ivory], [-0.55, 0.3, 0.42, TRAV], [-0.25, 0.37, 0.58, S.ivory]], plain = [[-0.9, 0.45, 0.24, S.ivory], [-0.3, 0.42, 0.5, S.ivory]]
  const m = WALL.w; for (let i = 0; i < D.bays; i++) roughBay(b, shift(m, -Z + bay * (i + 0.5)), F.w, i === D.bays - 1)
  pane(b, m, SW.a[1] - 0.79, SW.a[1], F.w, -0.1, L ? 0 : 0.02, ROUGH[1])
  bands(b, m, -Z, SW.a[1], L ? [[F.w + 6.5, 0.5, 0.52, TRAV], ...west] : [[-0.9, 0.9, 0.4, S.ivory]])
  if (L) for (const u of [-3.5, 0.5, 4.5].map((k) => k * bay)) K.torch(b, -X + 1.38, F.w + 3.7, u, -pi / 2, { power: 7, halo: 0.9 })
  // north: u runs to -x; the rough stone turns the corner for two bays, then plain arches
  const n = WALL.n, u1 = X, cut = u1 - 2 * bay
  for (let i = 0; i < 2; i++) roughBay(b, shift(n, cut + bay * (i + 0.5)), F.n + 1.6, false)
  if (L) { pane(b, n, cut, u1, F.n, F.n + 1.6, 0.3, ROUGH[1]); b.quad(n(cut, F.n + 1.6, 0.3), n(u1, F.n + 1.6, 0.3), n(u1, F.n + 1.6, 0), n(cut, F.n + 1.6, 0), ROUGH[2]) } else pane(b, n, cut, u1, F.n, F.n + 1.6, 0, ROUGH[1])
  if (L) bands(b, n, cut, u1, [[F.n + 8.1, 0.5, 0.52, TRAV]])
  const x0 = 0.4 - NE.b[0], count = 11, w = (cut - x0) / count / 2; pane(b, n, x0 - 0.4, x0, F.n, -0.1, 0, BRICK); for (let i = 0; i < count; i++) fountain(b, shift(n, x0 + w * (2 * i + 1)), F.n, w, i % 5 === 3 ? 'prow' : '')
  bands(b, n, -NE.b[0], X, L ? plain : [[-0.9, 0.9, 0.4, S.ivory]])
  if (L) for (const i of [1, 5, 9]) K.torch(b, -x0 - w * 2 * i, F.n + 4.2, -Z - 0.22, pi, { power: 7, halo: 0.9 })
  // east: u runs to -z
  const e = WALL.e, a = -D.east, top = -NE.a[1], N = 13, v = (top - a) / N / 2; for (let i = 0; i < N; i++) niche(b, shift(e, a + v * (2 * i + 1)), F.e, v, i !== 6 && i % 2 === 0, i === 6)
  bands(b, e, a, top, L ? plain : [[-0.9, 0.9, 0.4, S.ivory]])
  // south: a plain wall with buttresses, as low as the hill lets it be
  const s = WALL.s, s1 = D.south, s0 = SW.b[0]; K.ashlar(b, s, s0, s1, F.s, -0.3, TRAV, { course: 1.6, block: 4.6, vary: 0.05 }); if (L) for (let i = 0; i < 5; i++) on(b, s, s0 + 1.6 + i * 7.1, F.s, 0, () => b.box(0, 0, 0.2, 1.3, -F.s - 0.5, 0.4, ROUGH[2], 'flrt')); bands(b, s, s0, s1, [[-0.3, 0.42, 0.5, S.ivory]])
  // ends of the walls that stop short, where the hill takes over
  b.box(X - 1, F.e, D.east + 0.35, 2, D.rail.h - F.e, 0.7, TRAV, 'frt'); b.box(D.south - 0.0, F.s, Z - 1, 0.7, D.rail.h - F.s, 2, TRAV, 'frt')
  rail(b, m, -Z, SW.a[1]); rail(b, n, -NE.b[0], X); rail(b, e, a, top); rail(b, s, s0, s1)
  // the two corners cut off for the streets: a short slanting wall in plain stone
  for (const [q, foot] of [[SW, F.w], [NE, F.n]]) { const l = Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]) / 2, k = faceTo((q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, Math.atan2(q.n[0], q.n[1])); K.ashlar(b, k, -l, l, foot, -0.3, TRAV, { course: 1.6, block: 2.4, vary: 0.05 }); bands(b, k, -l, l, L ? plain : [[-0.9, 0.9, 0.4, S.ivory]]); rail(b, k, -l, l) }
  const flat = (pts) => b.both(() => { for (let i = 1; i < pts.length - 1; i++) b.tri(...[pts[0], pts[i], pts[i + 1]].map(([x, z]) => [x, 0.05, z]), GRAVEL) }); flat([[-50.9, 57.1], [-57.3, 57.1], [-57.3, 61.2], [-54.5, 63.5], [-50.9, 63.5]]); flat([[50.9, -57.1], [57.3, -57.1], [57.3, -61.8], [55.4, -63.5], [50.9, -63.5]])
  // walks inside the rail: the hill's own edge lies under them
  const p = 7, j = D.rail.d; K.slab(b, -X + j, -X + p, -Z + j, Z - p, 0.05, GRAVEL); K.slab(b, X - p, X - j, -Z + p, D.east, 0.05, GRAVEL); K.slab(b, -X + p, X - p, -Z + j, -Z + p, 0.05, GRAVEL); K.slab(b, -X + p, D.south, Z - p, Z - j, 0.05, GRAVEL); K.slab(b, D.south, D.south + 5, Z - p, Z - 1.6, 0.05, GRAVEL); K.slab(b, X - p, X - 1.6, D.east, D.east + 5, 0.05, GRAVEL)
}
function temple(b) {
  const Q = D.temple, L = b.level, N = near(b), W = Q.w, R = Q.room, c = Q.cols, y = Q.high, d = R.door
  b.at(Q.x, 0, Q.z, () => {
    const st = W - 1.2; T.podium(b, { x0: -W, x1: W, z0: Q.back, z1: Q.front, h: y, stone: TRAV, trim: S.ivory, course: 1.1, block: 8, base: { high: 0.4, out: 0.24 }, cap: { high: 0.32, out: 0.2 }, sides: 'fblr', holes: { f: [[-st, st, 0, y]] }, top: null }); K.paving(b, { x0: -W, x1: W, z0: R.front, z1: Q.front, y, nx: N ? 8 : 1, nz: N ? 5 : 1, joint: N ? 0.012 : 0, color: () => b.jit(TRAV, N ? 0.05 : 0), bed: dim(TRAV, 0.6) })
    for (const [x0, x1, z0, z1] of [[-W - 0.2, 1 - W, Q.back - 0.2, R.front], [W - 1, W + 0.2, Q.back - 0.2, R.front], [-W, W, Q.back - 0.2, R.back + 0.2]]) K.slab(b, x0, x1, z0, z1, y, TRAV)
    T.steps(b, { x0: -st, x1: st, z: Q.front, n: Q.steps, stone: S.ivory, ends: 'lr', long: 21 })
    for (const s of SIDES) b.box(s * (W - 0.6), 0, Q.front + 1.6, 1.2, y, 3.2, TRAV, L ? 'flrt' : 'ft')
    for (const q of stand) if (L || q.front || Math.abs(q.x) > 9) b.at(q.x, y, q.z, () => (q.front ? K.column(b, { h: c.h, r: c.r, shaft: PALE, white: S.luna, slim: true, fluted: N }) : T.rowColumn(b, c.h, c.r, PALE, S.luna, 3)))
    const room = { x0: -R.x, x1: R.x, z0: R.back, z1: R.front }
    for (const s of 'fblr') {
      const [m, l] = T.sideOf(room, s, y), holes = s === 'f' && L ? [[-d.half, d.half, 0, d.high]] : []
      K.ashlar(b, m, -l, l, L ? 1.4 : 0, c.h, STUCCO, { holes, course: 1.5, block: 4.2, vary: 0.03 }); if (L) K.ashlar(b, m, -l, l, 0, 1.4, 0xa84a34, { holes, course: 1.4, block: 18, vary: 0 })
      const n = s === 'f' ? 0 : s === 'b' ? 5 : 5; if (L) for (let i = 0; i < n; i++) on(b, m, -l + 0.5 + ((2 * l - 1) * i) / (n - 1), 0, 0, () => K.pilaster(b, { w: 0.86, h: c.h, out: 0.16, shaft: PALE, white: S.luna, flutes: 0 }))
    }
    const f = faceTo(0, R.front, 0, y); if (!L) pane(b, f, -d.half, d.half, 0, d.high, 0.04, 0x6a4a2a); else {
      K.doorway(b, f, d.half, d.high, 0.3, { stone: S.ivory, trim: S.gilt, faces: 'f', t: 0.36, lintel: 0.6 })
      for (const s of SIDES) b.at(s * d.half, y, R.front - 0.22, () => T.smallLeaf(b, d.half, d.high, { bronze: 0x8a5a2c, gold: S.gilt, ring: N }), 0, [-s, 1, 1]); for (const s of SIDES) K.torch(b, s * 2.6, y + 2.7, R.front, 0, { power: 7, halo: 0.9 })
    }
    H.roof(b, { beams: { x: W - 0.35, back: Q.back + 0.25, front: Q.front - 0.5, high: Q.beams }, room: R, top: Q.top, eave: Q.eave, slope: Q.slope, out: Q.out }, { stone: STUCCO, trim: S.ivory, frieze: 0x3f6f8a, field: 0x9c3a2c, tiles: T.TILE, teeth: 0.7, picture: (k) => { // a star in a wreath, for one who has gone to the gods
      if (!k.level) return
      k.at(0, 1.35, 0.1, () => { T.star(k, 0, 0, 0, 0.85, S.gilt, { points: 8, faces: [1] }); const n = N ? 11 : 8; for (let i = 0; i < n; i++) { const a = (i * 2 * pi) / n; k.blob(sin(a) * 1.15, cos(a) * 1.15, 0.02, 0.24, 0.24, 0.12, i % 2 ? 0x7d9a40 : 0x5f7a34, 4) } })
    } })
  }, -pi / 2)
  // the altar before the steps
  const [ax, az] = D.altar; if (!L) return b.box(ax, 0, az, 2.4, 1.6, 2.4, S.luna, 'fblrt')
  b.box(ax, 0, az, 3.2, 0.3, 3.2, TRAV, 'fblrt'); b.box(ax, 0.3, az, 2.0, 1.2, 2.0, S.luna, 'fblr'); b.box(ax, 1.5, az, 2.4, 0.22, 2.4, S.ivory, 'fblrtd')
  if (N) for (const [m] of [[faceTo(ax - 1, az, -pi / 2)], [faceTo(ax, az + 1)]]) K.swags(b, m, -0.9, 0.9, 1.0, 1, { wide: 0.9, color: 0x7d9a40, h: 0.06 })
  b.lit(1.5, () => b.at(ax, 1.72, az, () => b.lathe([[0.3, 0], [0.22, 0.3], [0, 0.75]], 5, [0xffb24a, 0xff8a3a]))); lamp(b, ax, 3.4, az, 2.5, 0)
  const look = [{ tunic: 0xf1e6cf, cloak: 0xf6ecd8 }, { tunic: 0xc9a070, staff: true }, { long: true, tunic: 0xe2c9a0, cloak: 0x3f6f8a, bun: true }]; for (const [i, [x, z, t]] of D.people.entries()) b.at(x, 0, z, () => K.person(b, look[i]), t)
}
function garden(b) {
  const L = b.level, h = D.rows.h, bed = 0.55
  for (const [a, c, e, f] of hedges) { if (near(b)) K.slab(b, a - bed, c + bed, e - bed, f + bed, 0.025, 0xb98f62); L ? hedge(b, a, c, e, f, 0, h, { bay: near(b) ? 7 : 12 }) : b.box((a + c) / 2, 0, (e + f) / 2, c - a, h, f - e, 0x4f7038, 'fbt') }
  K.slab(b, -2.4, 2.4, 0.6, 61.8, 0.035, GRAVEL); K.slab(b, -2.4, 2.4, -58.6, -28.6, 0.035, GRAVEL); K.slab(b, -46, -2.4, 0.6, 5.2, 0.035, GRAVEL); K.slab(b, -46, -30, -28, 0.6, 0.035, GRAVEL)
  const OAK = [0x3f5f34, 0x55773c, 0x6d8f48]
  for (const [i, [x, z, t, k]] of trees.entries()) {
    if (!k) { cypress(b, x, 0, z, t, { r: 0.95, seed: i }); continue }
    const y = t * 0.62; if (!L) { b.at(x, y, z, () => b.lathe([[0, -1.6], [2.8, 0], [0, 2.6]], 5, OAK[1], 0, 2 * pi, i)); continue }
    b.limb([x, 0, z], [x + 0.2, y - 0.6, z], 0.34, 0.22, 0x7e5a3e, 5, false); b.sway(0.03, () => { clump(b, x, y + 0.5, z, 2.5, 2.1, { tones: OAK, seed: i, n: 6 }); clump(b, x + (i % 3 ? 1.5 : -1.5), y - 0.3, z + 0.7, 1.8, 1.4, { tones: OAK, seed: i + 3, n: 5 }) })
  }
}
// The gallery's stand-in for the hill and the town round it: the plan's ground, streets and house plots as plain shapes, and the amphitheatre as a drum. Not for the game.
function around(b) {
  const read = (f) => JSON.parse(readFileSync(new URL(`../plan/v3.5.12/${f}.json`, import.meta.url), 'utf8')), g = read('hills'), c = cos(0.4189), s = sin(0.4189), { abs, hypot, floor } = Math
  const city = (u, v) => [388.75 + u * c + v * s, 305 - u * s + v * c], here = (x, z) => [(x - 388.75) * c - (z - 305) * s, (x - 388.75) * s + (z - 305) * c], sea = D.lift
  const high = (u, v) => { const [x, z] = city(u, v), i = (x - g.origin[0]) / g.step, j = (z - g.origin[1]) / g.step, a = floor(i), k = floor(j), f = (p, q) => g.heights[q * g.columns + p] || 0, e = i - a, h = j - k; return (f(a, k) * (1 - e) + f(a + 1, k) * e) * (1 - h) + (f(a, k + 1) * (1 - e) + f(a + 1, k + 1) * e) * h - sea }
  const line = (a, c, n) => Array.from({ length: n + 1 }, (_, i) => a + ((c - a) * i) / n), X = D.x + 0.02, Z = D.z + 0.02
  const us = [...line(-190, -X, 36), ...line(-X, X, 24).slice(1), ...line(X, 190, 36).slice(1)], vs = [...line(-250, -Z, 50), ...line(-Z, Z, 28).slice(1), ...line(Z, 170, 28).slice(1)], on = (u, v) => abs(u) < X && abs(v) < Z
  // at the walls the ground is read a little outside them, on the terrace it is level
  const P = (u, v, du, dv) => { const e = 1.6; return [u, high(abs(abs(u) - X) < 0.1 ? u + du * e : u, abs(abs(v) - Z) < 0.1 ? v + dv * e : v), v] }
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
    const mu = (us[i] + us[i + 1]) / 2, mv = (vs[j] + vs[j + 1]) / 2; if (on(mu, mv) && mu * mv < 0 && abs(mu) > X - 4.9 && abs(mv) > Z - 4.7) { const y = high(Math.sign(mu) * (X + 3), Math.sign(mv) * (Z + 3)); b.quad([us[i], y, vs[j + 1]], [us[i + 1], y, vs[j + 1]], [us[i + 1], y, vs[j]], [us[i], y, vs[j]], 0xb5ad70); continue }
    if (on(mu, mv)) { b.quad([us[i], 0, vs[j + 1]], [us[i + 1], 0, vs[j + 1]], [us[i + 1], 0, vs[j]], [us[i], 0, vs[j]], b.jit(0xa9ad68, 0.03)); continue }
    const du = Math.sign(mu), dv = Math.sign(mv), q = [P(us[i], vs[j + 1], du, dv), P(us[i + 1], vs[j + 1], du, dv), P(us[i + 1], vs[j], du, dv), P(us[i], vs[j], du, dv)], y = q.map((e) => e[1]); b.quad(...q, b.jit(max(...y) - Math.min(...y) > 4 ? 0xb79a72 : 0xb5ad70, 0.05))
  }
  const roads = read('roads'); for (const r of Array.isArray(roads) ? roads : roads.roads) for (let i = 0; i < r.pts.length - 1; i++) {
    const a = here(...r.pts[i]), e = here(...r.pts[i + 1]), l = hypot(e[0] - a[0], e[1] - a[1]); if (l < 0.1 || max(...[a, e].map((q) => hypot(q[0], q[1] + 40))) > 190) continue
    const w = r.half || 2.5, d = [((e[0] - a[0]) / l) * w, ((e[1] - a[1]) / l) * w], n = max(1, round(l / 6)), at = (t, k) => { const u = a[0] + (e[0] - a[0]) * t, v = a[1] + (e[1] - a[1]) * t; return [u - d[1] * k, high(u, v) + 0.25, v + d[0] * k] }
    for (let k = 0; k < n; k++) b.quad(at(k / n, 1), at((k + 1) / n, 1), at((k + 1) / n, -1), at(k / n, -1), 0x8a8073)
  }
  const walls = [0xe8c99a, 0xd9a878, 0xeedcb4, 0xc98a62, 0xe3b98a]; for (const [k, q] of read('plots').entries()) { const [u, v] = here(q.x, q.z); if (hypot(u, v + 40) > 185) continue; const y = high(u, v), h = 7 + (k % 5) * 1.4; b.box(u, y - 3, v, q.w, h + 3, q.d, walls[k % 5], 'fblrt', (q.yaw || 0) - 0.4189); b.at(u, y + h, v, () => b.box(0, 0, 0, q.w + 0.8, 0.5, q.d + 0.8, T.TILE[k % 4], 'fblrt'), (q.yaw || 0) - 0.4189) }
  const [au, av] = here(345, 124); b.at(au, high(au, av), av, () => b.lathe([[56, 0], [56, 34]], 32, 0xd9c39a))
}
export default {
  id: 'divusclaudius', kind: 'grand', name: 'Temple of Claudius', sub: 'On the Caelian, built after AD 54',
  notes: [
    { kind: 'known', text: 'Agrippina began it for her dead husband, the emperor Claudius. Nero pulled most of it down, and Vespasian put it back. It is a century later than Caesar’s war.' },
    { kind: 'known', text: 'The west side of the terrace was travertine, its blocks left rough. Some of its arches still stand under the bell tower of Santi Giovanni e Paolo.' },
    { kind: 'known', text: 'Nero turned the east side into a wall of niches with water, fed by his branch of the Claudian aqueduct.' },
    { kind: 'likely', text: 'A marble map of Rome shows long narrow strips round the temple. They are read as clipped hedges.' },
    { kind: 'guessed', text: 'Nothing of the temple itself is left. Its front is disputed. A colonnade probably ran round the terrace; we left it out to show temple and garden. Fountains and trees are guesses.' },
  ],
  pieces: { terrace: { w: 117.5, d: 130, h: 18, ground: 0, cell: 0.8, reach: 10, draw: terrace }, temple: { w: 40, d: 24, h: 19, cell: 0.6, reach: 9, draw: temple }, garden: { w: 112, d: 126, h: 11, cell: 0.8, reach: 8, draw: garden }, around: { versions: ['near'], w: 380, d: 420, h: 40, ground: 0, cell: 6, reach: 4, draw: (b) => around(b) } },
}
