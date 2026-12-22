// The Portico of the Dei Consentes, as repaired in AD 367: `house` (floor, small rooms, roof), `columns` (thirteen, with their beam), `gods` (the twelve, gilded, one between each two columns), `court` (altar, rail, somebody at work).
// All measures come from D in gallery/plan/consentes.js.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane } from '../kit/forum.js'
import { C, dim, lamp } from '../kit/parts.js'
import { D, line } from '../gallery/plan/consentes.js'
const pi = Math.PI, { hypot, atan2, round } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const PALE = S.luna, IVORY = S.ivory, WHITE = [1.1, 1.05, 0.85], RED = 0xa03a2e, BRICK = 0xc08a62, SEA = [1.02, 1.06, 0.86], GILT = [1.42, 0.94, 0.24], TILE = 0xc2613a, F = D.floor
const parts = (h, e = 0) => { const p = line(h, e); return [0, 1].map((i) => { const [a, c] = [p[i], p[i + 1]], l = hypot(c[0] - a[0], c[1] - a[1]), yaw = atan2(-(c[1] - a[1]), c[0] - a[0]); return { m: faceTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, yaw), l: l / 2, a, c, yaw } }) } // the two walls that look to the court at offset h
const back = (q) => faceTo(...q.m(0, 0, 0).filter((v, i) => i !== 1), q.yaw + pi)
const strip = (b, h0, y0, h1, y1, color, e = 0, e1 = e) => { const p = line(h0, e), q = line(h1, e1); for (const i of [0, 1]) b.quad([p[i][0], y0, p[i][1]], [p[i + 1][0], y0, p[i + 1][1]], [q[i + 1][0], y1, q[i + 1][1]], [q[i][0], y1, q[i][1]], color) } // from h0 (nearer the court) back to h1
const ends = (b, h0, h1, y0, ya, yb, color, e) => { for (const i of [0, 2]) { const p = line(h0, e)[i], q = line(h1, e)[i], v = [[p[0], y0, p[1]], [p[0], ya, p[1]], [q[0], yb, q[1]], [q[0], y0, q[1]]]; b.quad(...(i ? v.reverse() : v), color) } }
const spot = (i, half = 0) => { const t = i + half, n = D.long; if (t <= n) return [D.from[0], D.from[1] - t * D.gap, pi / 2]; const k = (t - n) / D.short; return [D.corner[0] + (D.last[0] - D.corner[0]) * k, D.corner[1] + (D.last[1] - D.corner[1]) * k, pi / 2 - D.bend] }

function house(b) {
  const L = b.level, top = D.eave + 0.06, e = 0.22
  // floor and steps
  const prof = []; for (let i = 0; i < D.steps; i++) { const h = D.front + (D.steps - 1 - i) * D.tread; prof.push([h, i * D.rise, i ? 0.85 : 0.75], [h, (i + 1) * D.rise]) }
  if (L) K.around(b, line(0, e), prof, [WHITE, IVORY], { open: true }); else K.around(b, line(0, e), [[D.edge, 0], [D.front, F]], [IVORY], { open: true })
  strip(b, D.front, F, D.wall, F, IVORY, e); ends(b, D.edge, D.back, 0, L ? D.rise : 0.02, L ? D.rise : 0.02, IVORY, e); ends(b, D.front, D.back, 0, F, F, IVORY, e)
  if (near(b)) for (const q of parts(-0.2, 0)) for (let u = -q.l + 0.55; u < q.l; u += 1.1) { const p = q.m(u, F + 0.004, 0.55), r = q.m(u + 0.018, F + 0.004, 0.55), s = q.m(u + 0.018, F + 0.004, -1.4), t = q.m(u, F + 0.004, -1.4); b.quad(p, r, s, t, dim(IVORY, 0.7)) }
  // eight little rooms: five and three, their front painted red so that the gold stands out
  parts(D.wall, e).forEach((q, k) => {
    const n = k ? 3 : 5, w = (2 * q.l) / n, y1 = D.beamY + 0.3, d = 0.42, h = 2.35
    if (!L) { pane(b, q.m, -q.l, q.l, F, y1, 0, RED); return }
    for (let i = 0; i < n; i++) { const u = -q.l + (i + 0.5) * w, m = (a, v, o) => q.m(u + a, v, o)
      pane(b, m, -w / 2, -d, F, F + h, 0, RED); pane(b, m, d, w / 2, F, F + h, 0, RED); pane(b, m, -w / 2, w / 2, F + h, y1, 0, RED)
      pane(b, m, -d, d, F, F + h, -0.16, dim(C.wood, 0.8)); for (const s of SIDES) { const v = [m(s * d, F, 0), m(s * d, F, -0.16), m(s * d, F + h, -0.16), m(s * d, F + h, 0)]; b.quad(...(s < 0 ? v : v.reverse()), IVORY) }
      if (near(b)) { for (const s of SIDES) { pane(b, m, s * d - 0.06, s * d + 0.06, F, F + h, 0.03, IVORY); for (const [v0, v1] of [[0.15, 1.05], [1.2, 2.2]]) pane(b, m, s * 0.21 - 0.14, s * 0.21 + 0.14, F + v0, F + v1, -0.14, dim(C.wood, 0.58)) } pane(b, m, -d - 0.12, d + 0.12, F + h, F + h + 0.14, 0.05, IVORY); pane(b, m, -w / 2, w / 2, F, F + 0.4, 0.012, dim(RED, 0.6)) }
    }
  })
  // back and end walls, brick
  for (const q of parts(D.back, e)) { const m = back(q); if (near(b)) K.ashlar(b, m, -q.l, q.l, 0, D.ridge - 0.14, BRICK, { course: 0.95, block: 1.9, vary: 0.05 }); else pane(b, m, -q.l, q.l, 0, D.ridge - 0.14, 0, BRICK) }
  ends(b, D.wall, D.back, F, D.eave - 0.05, D.ridge - 0.14, BRICK, e); ends(b, 0, D.wall, D.eave - 0.3, D.eave + 0.05, D.eave + 0.05 + (D.ridge - D.eave) * 0.42, IVORY, e)
  strip(b, D.wall, D.beamY + 0.3, 0, D.beamY + 0.3, dim(C.wood, 0.7), e) // ceiling, seen from below
  // one tiled slope down to the court
  const h0 = D.out + 0.12, h1 = D.back - 0.14, E = e + 0.14, y = (h) => top + ((D.ridge - top) * (h0 - h)) / (h0 - h1)
  const P = line(h0, E), Q = line(h1, E), pt = (i, t, s) => { const a = [0, 1].map((j) => P[i][j] + (P[i + 1][j] - P[i][j]) * t), c = [0, 1].map((j) => Q[i][j] + (Q[i + 1][j] - Q[i][j]) * t); return [a[0] + (c[0] - a[0]) * s, y(h0 + (h1 - h0) * s), a[1] + (c[1] - a[1]) * s] }
  for (const i of [0, 1]) {
    const n = near(b) ? (i ? 7 : 13) : L ? (i ? 4 : 7) : 1, r = near(b) ? 3 : 1
    for (let j = 0; j < n; j++) for (let k = 0; k < r; k++) { const up = near(b) ? 0.05 : 0, a = pt(i, j / n, k / r), c = pt(i, (j + 1) / n, k / r), d = pt(i, (j + 1) / n, (k + 1) / r), f = pt(i, j / n, (k + 1) / r); a[1] += up; c[1] += up; b.quad(a, c, d, f, b.jit(L ? TILE : dim(TILE, 0.95), L ? 0.09 : 0)); if (near(b)) b.quad([a[0], a[1] - 0.06, a[2]], [c[0], c[1] - 0.06, c[2]], c, a, dim(TILE, 0.7)) }
    if (near(b)) for (let j = 0; j <= n; j++) { if (i && !j) continue; const a = pt(i, j / n, 0), c = pt(i, j / n, 1); b.limb([a[0], a[1] + 0.06, a[2]], [c[0], c[1] + 0.05, c[2]], 0.055, 0.055, dim(TILE, 0.86), 4) }
    const a = pt(i, 0, 1), c = pt(i, 1, 1); b.quad([c[0], c[1] - 0.16, c[2]], [a[0], a[1] - 0.16, a[2]], a, c, dim(TILE, 0.8))
    if (L) b.limb([a[0], a[1] + 0.03, a[2]], [c[0], c[1] + 0.03, c[2]], 0.1, 0.1, TILE, near(b) ? 5 : 3)
  }
  for (const [i, t] of [[0, 0], [1, 1]]) { const a = pt(i, t, 0), c = pt(i, t, 1), v = [[a[0], a[1] - 0.14, a[2]], a, c, [c[0], c[1] - 0.14, c[2]]]; b.quad(...(i ? v.reverse() : v), PALE) }
}
function columns(b) {
  const L = b.level, { h, r } = D.col
  for (let i = 0; i <= D.long + D.short; i++) { const [x, z, yaw] = spot(i); b.at(x, F, z, () => { if (!L) return b.lathe([[r * 1.2, 0], [r * 1.35, h]], 3, SEA); K.column(b, { h, r, shaft: SEA, white: PALE, fluted: false, slim: true }) }, i === D.long ? yaw + D.bend / 2 : yaw) }
  // the beam: its face to the court, its back, its underside
  const y = D.beamY, t = 0.17, H = D.beam, e = D.end - 0.08
  if (L) K.around(b, line(t, e), [[0, y, 0.8], [0, y + 0.13], [0.025, y + 0.13], [0.025, y + 0.32], [0.07, y + 0.36], [0.01, y + 0.37], [0.01, y + 0.58], [0.05, y + 0.63], [0.08, y + 0.68, 0.7], [0.24, y + 0.7, 0.75], [0.24, y + 0.79], [0.28, y + H + 0.04]], [PALE, IVORY, PALE, IVORY, IVORY, 0x9c3a2c, IVORY, PALE, IVORY, PALE, IVORY], { open: true })
  else K.around(b, line(t, e), [[0, y], [0.05, y + 0.6], [0.26, y + H]], [PALE], { open: true })
  strip(b, t, y, -t, y, dim(IVORY, 0.7), e); const p = line(-t, e), q = line(t, e) // facing down is drawn both ways below
  b.both(() => strip(b, t, y + 0.001, -t, y + 0.001, dim(IVORY, 0.7), e))
  for (const i of [0, 1]) b.quad([p[i + 1][0], y, p[i + 1][1]], [p[i][0], y, p[i][1]], [p[i][0], y + H, p[i][1]], [p[i + 1][0], y + H, p[i + 1][1]], IVORY)
  for (const i of [0, 2]) { const v = [[q[i][0], y, q[i][1]], [q[i][0], y + H, q[i][1]], [p[i][0], y + H, p[i][1]], [p[i][0], y, p[i][1]]]; b.quad(...(i ? v.reverse() : v), PALE) }
  const [a, c] = parts(t, e)
  K.flatLetters(b, a.m, 'DEORVM·CONSENTIVM', 0, y + 0.145, 0.165, 5.2, { color: 0x8a3a1c, h: 0.035 }); K.flatLetters(b, c.m, 'PRAETEXTATVS', 0.1, y + 0.145, 0.165, 2.9, { color: 0x8a3a1c, h: 0.035 })
  for (const w of [a, c]) K.teeth(b, w.m, -w.l, w.l, y, H, { teeth: 0.34, out: 0.26 })
}
// The council in its pairs: Jupiter Juno, Neptune Minerva, Apollo Diana, Mars Venus, Vulcan Vesta, Mercury Ceres.
const GODS = [['toga', 'bolt'], ['lady', 'staff'], ['toga', 'trident'], ['lady', 'helmet'], ['toga', 'lyre'], ['lady', 'bow'], ['general', 'spear'], ['lady', 'apple'], ['toga', 'hammer'], ['lady', 'flame'], ['toga', 'wings'], ['lady', 'corn']]
function gods(b) {
  const L = b.level, h = D.god, g = GILT, d = dim(GILT, 0.74)
  GODS.forEach(([kind, sign], i) => { const [x, z, yaw] = spot(i, 0.5); b.at(x, F, z, () => {
    if (!L) { b.box(0, 0, 0, 0.5, D.base, 0.5, IVORY, 'f'); b.at(0, D.base, 0, () => b.lathe([[0.27, 0], [0.25, h * 0.78], [0.1, h * 0.84], [0.11, h]], 4, g, 0, 2 * pi, pi / 4)); return }
    K.pedestal(b, 0.56, D.base, 0.5, { stone: WHITE, trim: PALE, foot: 0.1, crown: 0.09 })
    b.at(0, D.base, 0, () => { K.figure(b, kind, { stone: g, robe: i % 2 ? dim(g, 0.9) : g, cloak: i % 2 ? dim(g, 0.62) : d, metal: g, leather: d, fine: 0, spear: sign === 'spear' }); if (near(b)) attribute(b, sign, g, d) }, 0, h)
  }, yaw) })
}
function attribute(b, s, g, d) { // 1 = the god's height; what each holds or wears
  const rod = (x, y0, y1, r = 0.012) => b.limb([x, y0, 0.17], [x, y1, 0.17], r, r, d, 3)
  if (s === 'bolt') { rod(-0.24, 0, 1.08); b.blob(-0.24, 1.1, 0.17, 0.025, 0.03, 0.025, g, 4) }
  if (s === 'staff') { rod(-0.24, 0, 1.02); b.lathe([[0.075, 0.97], [0.085, 1.04], [0.06, 1.0]], 6, d) } // a sceptre and a crown
  if (s === 'trident') { rod(-0.24, 0, 1.0); for (const k of [-1, 0, 1]) b.limb([-0.24 + k * 0.05, 1.0, 0.17], [-0.24 + k * 0.05, 1.14, 0.17], 0.01, 0.004, g, 3); b.box(-0.24, 0.985, 0.17, 0.12, 0.02, 0.02, g, 'fblrtd') }
  if (s === 'helmet') { b.lathe([[0.075, 0.95], [0.07, 1.02], [0, 1.07]], 6, d); b.box(0, 1.03, -0.02, 0.02, 0.1, 0.17, g, 'fblrt'); rod(-0.24, 0, 1.12) }
  if (s === 'lyre') { for (const k of SIDES) b.limb([0.2 + k * 0.03, 0.5, 0.17], [0.2 + k * 0.08, 0.74, 0.17], 0.013, 0.013, d, 3); b.box(0.2, 0.7, 0.17, 0.17, 0.02, 0.02, g, 'fblrt'); b.box(0.2, 0.46, 0.17, 0.12, 0.07, 0.05, d, 'fblrt') }
  if (s === 'bow') { let p = [-0.24, 0.3, 0.15]; for (let i = 1; i <= 4; i++) { const t = i / 4, q = [-0.24, 0.3 + 0.62 * t, 0.15 + Math.sin(t * pi) * 0.1]; b.limb(p, q, 0.012, 0.012, d, 3, false); p = q } b.box(0, 1.0, 0.02, 0.1, 0.035, 0.03, g, 'fblrt') }
  if (s === 'apple') b.blob(-0.2, 0.68, 0.2, 0.04, 0.04, 0.04, d, 5)
  if (s === 'hammer') { rod(-0.22, 0.36, 0.62, 0.014); b.box(-0.22, 0.6, 0.17, 0.13, 0.07, 0.07, d, 'fblrtd'); b.lathe([[0.075, 0.97], [0, 1.08]], 6, d) }
  if (s === 'flame') { b.at(-0.21, 0.66, 0.19, () => b.lathe([[0.02, 0], [0.06, 0.04], [0, 0.05]], 5, d)); b.at(-0.21, 0.7, 0.19, () => b.lathe([[0.03, 0], [0, 0.1]], 4, C.flame)) }
  if (s === 'wings') { rod(-0.22, 0.3, 0.78); for (const k of SIDES) { b.both(() => { b.tri([k * 0.05, 1.0, 0], [k * 0.17, 1.09, -0.02], [k * 0.06, 0.95, 0], g); b.tri([-0.22, 0.72, 0.17], [-0.22 + k * 0.1, 0.8, 0.17], [-0.22, 0.79, 0.17], g) }) } b.lathe([[0.1, 0.97], [0.06, 1.0], [0, 1.04]], 6, d) }
  if (s === 'corn') { rod(-0.24, 0, 0.92); for (const k of [-1, 0, 1]) b.limb([0.2, 0.52, 0.18], [0.2 + k * 0.05, 0.74, 0.2], 0.008, 0.022, 0xd9a03a, 3) }
}
function court(b) {
  const L = b.level, R = D.rail, A = D.altar, yaw = pi / 2 - D.bend
  b.at(A[0], 0, A[1], () => { if (L) K.pedestal(b, 0.74, 1.0, 0.74, { stone: WHITE, trim: PALE, panel: near(b) ? RED : null }); else b.box(0, 0, 0, 0.7, 1.0, 0.7, WHITE, 'fblrt'); b.at(0, 1, 0, () => (L ? b.lit(1.6, () => { for (const [x, h] of [[0, 0.42], [0.13, 0.26], [-0.13, 0.28]]) b.at(x, 0, 0, () => b.lathe([[0.07, 0], [0.11, h * 0.3], [0, h]], 5, [C.ember, C.flame])) }) : b.lathe([[0.12, 0], [0, 0.4]], 3, C.ember))) }, yaw + pi / 2)
  lamp(b, A[0], 1.5, A[1], 7, 1)
  for (const i of [2, 6, 10]) { const [x, z, w] = spot(i, 0.5), k = D.wall; K.torch(b, x + Math.sin(w) * k, F + 2.75, z + Math.cos(w) * k, w, { power: 5, halo: 0.7 }) }
  if (!L) return
  // an open bronze rail along the edge, thin, so that the gods show from below
  const n = Math.round((R.z1 - R.z0) / 1.45), c = 0x8a5a2c; for (let i = 0; i <= n; i++) { const z = R.z0 + ((R.z1 - R.z0) * i) / n; b.box(R.x, 0, z, 0.07, R.h, 0.07, c, near(b) ? 'fblrt' : 'fblr'); if (near(b)) b.at(R.x, R.h, z, () => b.lathe([[0.04, 0], [0.06, 0.05], [0, 0.11]], 5, GILT)) }
  for (const y of near(b) ? [0.3, 0.58, 0.86] : [0.45, 0.86]) b.limb([R.x, y, R.z0], [R.x, y, R.z1], 0.022, 0.022, c, 3, false)
  b.at(1.0, 0, -1.55, () => K.person(b, { long: true, tunic: 0xe9dcc2, cloak: 0x34506a, hair: 0x4a2a18, bun: true, carry: () => { b.lathe([[0.1, 0], [0.18, 0.12], [0, 0.1]], near(b) ? 7 : 5, 0xb07a4a); if (near(b)) for (const [x, z, q] of [[-0.07, 0, RED], [0.06, 0.05, 0xd9a03a], [0.02, -0.07, PALE]]) b.blob(x, 0.15, z, 0.05, 0.05, 0.05, q, 5) } }), 2.3) // she brings flowers
}
export default {
  id: 'consentes', kind: 'grand', name: 'Portico of the Twelve Gods', sub: 'Above the Forum, on the street up to the Capitol, as repaired in AD 367',
  notes: [
    { kind: 'known', text: 'The Dei Consentes are the gods in council, six gods and six goddesses. In the first century BC Varro says that their gilded statues stood by the Forum.' },
    { kind: 'likely', text: 'So in 49 BC you could probably have met these twelve. But this portico is much later, and where exactly they stood then isn’t known.' },
    { kind: 'likely', text: 'The portico is probably from the time of the Flavian emperors, over a century later; some say Hadrian’s. Older tufa under it may belong to a first one.' },
    { kind: 'known', text: 'In AD 367 the city prefect Praetextatus restored it for the old gods, when Christianity already ruled. His inscription is still on the beam. It was one of the last such works in Rome.' },
    { kind: 'known', text: 'Two rows of Corinthian columns meet at an open angle, with small rooms behind them. The columns are cipollino, a pale green-veined marble.' },
    { kind: 'guessed', text: 'The gods between the columns. Some scholars put them there, others in pairs in the rooms behind; nobody found them. The pairs, Jupiter with Juno and so on, are traditional.' },
    { kind: 'guessed', text: 'What each god holds, the red wall, the roof, the altar and the rail. The words on the beam are shortened.' },
  ],
  pieces: { house: { w: 10, d: 15, h: 6, cell: 0.17, draw: house }, columns: { cell: 0.13, draw: columns }, gods: { cell: 0.09, draw: gods }, court: { cell: 0.11, reach: 6, draw: court } },
}
