// The Shrine of Vesta in the Forum as it stood in January 49 BC, after the coin of 55 BC: a ribbed cone of bronze, a figure on its top, dragon heads round the eaves, slim columns set close, bronze screens between them,
// and the fire seen through the door. One piece, `shrine`. All measures come from D in gallery/plan/vesta.js. Sources and guesses: sources/vesta.md.
import { C, dim, mix, pi, lamp, fleck } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { D, F, STEP, angles } from '../gallery/plan/vesta.js'
const tau = 2 * pi, { sin, cos, max, min } = Math, both = [1, -1], { STONE: S, range, faceTo, pane } = K, lerp = (a, c, t) => a + (c - a) * t
const STUCCO = [1.1, 1.03, 0.8], TUFA = 0xc2a67c, TRAV = S.travertine, BRONZE = 0xb8742e, GOLD = 0xd9a040, GREEN = 0x5f8f76, SOOT = 0x4a342a, SCREEN = 0x8a5a2c, MAT = 0xc9a55c, WARM = 0xc77a48
const R = D.room, B = D.beam, T = D.roof, H = D.hearth
const polar = (a, r, y) => [sin(a) * r, y, cos(a) * r]
// one patch of a round wall between two directions; out: seen from outside
const arc = (b, a, c, r, y0, y1, color, out = true, h = 0) => { const q = [polar(a, r + h, y0), polar(c, r + h, y0), polar(c, r + h, y1), polar(a, r + h, y1)]; b.quad(...(out ? q : [q[1], q[0], q[3], q[2]]), color) }

// A slim Ionic column in white stucco, its scrolls looking outwards. About 200 triangles; 10 from afar.
function column(b) {
  const { r, h } = D, t = r * 0.86, cap = 0.34, base = 0.26, top = h - cap, L = b.level
  if (!L) { b.lathe([[r * 1.05, 0], [t, h]], 4, STUCCO, 0, tau, pi / 4); return }
  b.lathe(L === 2 ? [[r * 1.4, 0, 0.8], [r * 1.42, base * 0.42], [r * 1.12, base * 0.6, 0.65], [r * 1.02, base]] : [[r * 1.4, 0], [r * 1.02, base]], L === 2 ? 8 : 5, S.ivory)
  const n = L === 2 ? 14 : 6, tone = b.jit(STUCCO, 0.03), P = (i, k, y) => { const a = (i * tau) / n, q = k * (L === 2 && i % 2 ? 0.88 : 1); return [sin(a) * q, y, cos(a) * q] }, d = (i) => (L === 2 && i % 2 ? 0.6 : 1)
  for (let i = 0; i < n; i++) b.quad(P(i, r, base), P(i + 1, r, base), P(i + 1, t, top), P(i, t, top), tone, d(i), d(i + 1), d(i + 1), d(i))
  const X = r * 1.12, Q = r * 0.62, y = top + cap * 0.42, Z = r * 1.05
  b.box(0, top + cap * 0.55, 0, 2 * X, cap * 0.3, 2 * Z - 0.02, STUCCO, 'fblr'); b.box(0, top + cap * 0.84, 0, r * 2.75, cap * 0.16, r * 2.5, S.ivory, 'fblrd')
  if (L < 2) { for (const s of both) b.box(s * X, y - Q, 0, Q * 1.7, Q * 1.8, 2 * Z, STUCCO, 'fblrd'); return }
  b.lathe([[t, top, 0.7], [r * 1.18, top + cap * 0.5]], 8, S.shade)
  for (const s of both) {
    b.at(s * X, y, Z, () => b.lathe([[Q, 0], [Q, 2 * Z]], 7, STUCCO), 0, 1, -pi / 2)
    for (const f of both) { const m = faceTo(s * X, f * Z, f > 0 ? 0 : pi, y); for (const [k, h, c, e] of [[1, 0.005, STUCCO, 8], [0.66, 0.02, dim(STUCCO, 0.6), 6], [0.36, 0.035, STUCCO, 5]]) for (let i = 0; i < e; i++) { const p = (i * tau) / e, q = p + tau / e; b.tri(m(0, 0, h), m(cos(p) * Q * k, sin(p) * Q * k, h), m(cos(q) * Q * k, sin(q) * Q * k, h), c) } }
  }
}
// A crested dragon's head on a curling neck, as on the coin: it looks outwards (+z) from the eaves. 1.35 high.
function dragon(b) {
  if (!b.level) { b.limb([0, -0.05, 0.05], [0, 1.2, 0.1], 0.21, 0.13, GOLD, 3, false); b.limb([0, 1.22, -0.1], [0, 1.0, 0.62], 0.2, 0.05, GOLD, 3, false); return }
  const n = b.level === 2 ? 5 : 3, neck = [[0, -0.1, 0.02], [0, 0.32, 0.26], [0, 0.66, 0.2], [0, 1.0, 0.06], [0, 1.16, 0.2]], fat = [0.2, 0.17, 0.13, 0.12, 0.13]
  for (let i = 0; i < 4; i++) b.limb(neck[i], neck[i + 1], fat[i], fat[i + 1], i ? GOLD : mix(GOLD, GREEN, 0.35), n, false)
  b.limb([0, 1.18, 0.1], [0, 1.1, 0.62], 0.14, 0.05, GOLD, n); b.limb([0, 1.06, 0.16], [0, 0.9, 0.5], 0.09, 0.035, dim(GOLD, 0.8), n > 3 ? 4 : 3)
  if (b.level === 2) for (const s of both) { b.limb([s * 0.08, 1.24, 0.14], [s * 0.15, 1.42, -0.02], 0.05, 0.01, GOLD, 3, false); b.box(s * 0.09, 1.17, 0.3, 0.06, 0.07, 0.08, C.dark, 'flrt') }
  b.both(() => { for (const [y, z, u, v] of [[0.42, 0.1, 0.62, -0.18], [0.68, 0.06, 0.9, -0.26], [0.96, -0.04, 1.2, -0.28]]) b.tri([0, y, z], [0, y + 0.24, z - 0.06], [0, u, v], mix(GOLD, C.red, 0.35)) })
}
// A bronze screen between two columns: rails and slanting bars, w wide, drawn on a map.
function screen(b, m, w, h) {
  const u = w / 2, line = (a, c, d, e, t, col, o = 0) => { const l = Math.hypot(d - a, e - c), x = (-(e - c) / l) * t / 2, y = ((d - a) / l) * t / 2; b.both(() => b.quad(m(a - x, c - y, o), m(d - x, e - y, o), m(d + x, e + y, o), m(a + x, c + y, o), col)) }
  if (!b.level) return b.both(() => pane(b, m, -u, u, 0.08, h, 0, mix(SCREEN, S.shade, 0.25)))
  for (const v of [0.12, h * 0.5, h - 0.06]) line(-u, v, u, v, 0.11, v > h - 0.1 ? GOLD : SCREEN, 0.02)
  const n = b.level === 2 ? 3 : 1; for (const [lo, hi] of [[0.12, h * 0.5], [h * 0.5, h - 0.06]]) for (let i = 0; i < n; i++) { const a = lerp(-u, u, i / n), c = lerp(-u, u, (i + 1) / n); line(a, lo, c, hi, 0.05, SCREEN); line(a, hi, c, lo, 0.05, SCREEN, 0.012) }
  if (b.level === 2) for (const e of both) b.box(...m(e * (u - 0.02), 0, 0), 0.07, h, 0.07, SCREEN, 'fblr')
}
// Smoke that leaves the roof to one side in soft puffs and drifts with the wind.
function smoke(b, x, y, z) {
  const all = [[0, 0.1, 0, 0.34], [0.28, 0.56, 0.12, 0.5], [0.78, 1.02, -0.04, 0.58], [0.95, 1.6, 0.34, 0.5], [1.5, 1.95, 0.12, 0.6], [1.98, 2.55, 0.42, 0.42], [2.55, 2.85, 0.24, 0.3], [2.95, 3.2, 0.45, 0.17]], puffs = b.level === 2 ? all : b.level ? all.filter((_, i) => i !== 3 && i !== 5) : [all[1], all[2], all[4]]
  b.sway(0.05, () => b.lit(0.1, () => { for (const [i, [u, v, w, r]] of puffs.entries()) { const c = mix([0.95, 0.82, 0.7], [1.25, 1.14, 1.0], u / 3), n = b.level === 2 ? 8 : b.level ? 6 : 4; b.at(x + u, y + v, z + w, () => b.lathe(b.level ? [[0, -r], [r * 0.66, -r * 0.76], [r * 1.02, -r * 0.12], [r * 0.8, r * 0.6], [0, r]] : [[0, -r], [r * 1.1, 0], [0, r]], n, c), i * 1.3, 1, 0.5 * sin(i * 2.1), 0.5 * cos(i * 3.3)) } }))
}
function fire(b, x, y, z, s) {
  const tongues = b.level === 2 ? [[0, 0, 1.5, 0.34], [0.34, 0.12, 0.95, 0.24], [-0.32, 0.16, 1.1, 0.24], [0.08, -0.34, 0.9, 0.24], [-0.14, 0.38, 0.75, 0.2], [0.28, -0.26, 0.6, 0.18], [-0.36, -0.2, 0.62, 0.18]] : [[0, 0, 1.5, 0.45]]
  b.lit(2.2, () => { for (const [u, v, h, r] of tongues) b.at(x + u * s, y, z + v * s, () => b.lathe([[r * 0.7, 0], [r, h * 0.24], [r * 0.52, h * 0.62], [0, h]], b.level === 2 ? 5 : 4, [C.ember, C.ember, C.flame]), u * 7, s) })
}

function shrine(b) {
  const L = b.level, n = L === 2 ? 40 : L ? 20 : 16, wide = D.foot - (D.steps - 1) * D.tread
  // three round steps and the floor
  if (L === 2) for (let i = 0; i < D.steps; i++) { const r = D.foot - i * D.tread; for (let j = 0; j < n; j++) { const a = (j * tau) / n, c = ((j + 1) * tau) / n, t = b.jit(TRAV, 0.05); arc(b, a, c, r, i * STEP, (i + 1) * STEP, dim(t, 0.8)); b.quad(polar(a, r, (i + 1) * STEP), polar(c, r, (i + 1) * STEP), polar(c, i < 2 ? r - D.tread : 5.2, (i + 1) * STEP), polar(a, i < 2 ? r - D.tread : 5.2, (i + 1) * STEP), t) } }
  else b.lathe(L ? range(D.steps).flatMap((i) => [[D.foot - i * D.tread, i * STEP, 0.8], [D.foot - i * D.tread, (i + 1) * STEP]]).concat([[5.2, F]]) : [[D.foot, 0, 0.8], [wide, F], [5.2, F]], n, TRAV)
  b.lathe([[5.2, F], [0, F]], L ? 24 : 12, L ? [dim(TRAV, 0.93)] : dim(TRAV, 0.93))
  // the ring of columns, and the screens
  for (const a of angles) b.at(sin(a) * D.ring, F, cos(a) * D.ring, () => column(b), a)
  for (let i = 0; i < D.n - 1; i++) { const a = angles[i], c = angles[i + 1], m = (a + c) / 2, k = D.ring * cos((c - a) / 2); screen(b, faceTo(sin(m) * k, cos(m) * k, m, F), 2 * D.ring * sin((c - a) / 2) - 2 * D.r, D.screen) }
  if (L) for (const s of both) { const w = D.front / 2 - D.r; screen(b, faceTo(s * w, D.ring - 0.15 - w / 2, pi / 2, F), w - 0.06, D.screen) } // the gate in front stands open
  // the beam, its underside, the ceiling of the walk
  const y = F + D.h, e = y + B.high, N = L === 2 ? 40 : L ? 20 : 16
  b.lathe([[B.in, y], [B.out, y]], N, S.shade) // seen from below
  b.lathe(L === 2 ? [[B.out, y, 0.8], [B.out, y + 0.3], [B.out + 0.07, y + 0.3], [B.out + 0.07, y + 0.38], [B.out + 0.01, y + 0.4], [B.out + 0.01, y + 0.68, 0.9], [B.out + 0.14, y + 0.74], [T.eave - 0.12, y + 0.8, 0.7], [T.eave - 0.1, e]] : [[B.out, y, 0.8], [B.out + 0.02, y + 0.38], [B.out + 0.02, y + 0.7], [T.eave - 0.1, y + 0.8, 0.75], [T.eave - 0.1, e]], N, L === 2 ? [STUCCO, S.shade, S.ivory, S.shade, 0xa53a28, S.ivory, S.shade, STUCCO] : [STUCCO, 0xa53a28, S.shade, STUCCO])
  if (L) { b.lathe([[B.in, y + 0.55, 0.8], [B.in, y]], N, STUCCO); b.lathe([[R.out, y + 0.5], [B.in, y + 0.5]], 20, 0x4f7f90); if (L === 2) for (const a of angles) b.at(0, 0, 0, () => b.box(0, y + 0.3, (R.out + B.in) / 2, 0.22, 0.2, B.in - R.out, S.ivory, 'lrd'), a) }
  // a row of beads under the roof's edge, as on the coin
  const beads = L === 2 ? 60 : 0; for (let i = 0; i < beads; i++) { const a = (i * tau) / beads; b.at(sin(a) * (T.eave - 0.06), e - 0.02, cos(a) * (T.eave - 0.06), () => b.lathe([[0, -0.11], [0.12, 0], [0, 0.11]], 4, GOLD), a) }
  // the bronze cone: sheets between standing seams; green at the foot, black at the smoke hole
  const seams = L === 2 ? 40 : L ? 20 : 16, rows = L === 2 ? 5 : L ? 3 : 1, at = (a, s, h = 0) => polar(a, lerp(T.eave, T.vent, s) + h * 0.5, lerp(T.y, T.top, s) + h * 0.86)
  const tone = (i, s) => { const f = fleck(i, Math.round(s * 9)), c = mix(BRONZE, GOLD, 0.45 * f); return s > 0.78 ? mix(c, SOOT, 0.45) : s > 0.55 ? mix(c, SOOT, 0.14) : f > 0.74 && s < 0.4 ? mix(c, GREEN, 0.4) : c }
  for (let i = 0; i < seams; i++) for (let j = 0; j < rows; j++) {
    const a = (i * tau) / seams, c = ((i + 1) * tau) / seams, s = j / rows, t = (j + 1) / rows, q = L === 2 ? b.jit(tone(i, s), 0.04) : mix(tone(5, s), tone(i, s), 0.4), lip = L === 2 ? 0.05 : 0
    b.quad(at(a, s, lip), at(c, s, lip), at(c, t), at(a, t), L < 2 && i % 2 ? dim(q, 0.86) : q)
    if (L === 2) { const w = 0.075 / lerp(T.eave, T.vent, s), v = 0.075 / lerp(T.eave, T.vent, t), k = dim(q, 1.12); b.quad(at(a - w, s), at(a, s, 0.2), at(a, t, 0.17), at(a - v, t), k, 0.7, 1, 1, 0.7); b.quad(at(a, s, 0.2), at(a + w, s), at(a + v, t), at(a, t, 0.17), k, 1, 0.7, 0.7, 1) }
  }
  b.lathe([[T.eave - 0.12, e - 0.02, 0.8], [T.eave, T.y], [T.eave + 0.02, T.y + 0.06]], N, GOLD)
  for (let i = 0; i < D.heads; i++) { const a = ((i + 0.5) * tau) / D.heads; b.at(sin(a) * (T.eave - 0.24), T.y + 0.1, cos(a) * (T.eave - 0.24), () => dragon(b), a) }
  // the smoke hole under a bronze cap on legs, which carries the figure
  b.lathe([[T.vent + 0.12, T.top - 0.12], [T.vent + 0.12, T.top + 0.1], [T.vent - 0.1, T.top + 0.1], [T.vent - 0.14, T.top - 0.3, 0.5]], L === 2 ? 14 : 8, [GOLD, GOLD, SOOT])
  b.lit(1.7, () => b.at(0, T.top - 0.12, 0, () => b.lathe([[T.vent - 0.1, 0], [0, 0]], L === 2 ? 14 : 8, 0xa84a1e)))
  if (L) for (let i = 0; i < 5; i++) { const a = ((i + 0.5) * tau) / 5; b.limb(polar(a, T.vent - 0.02, T.top), polar(a, D.cap.r - 0.25, D.cap.y + 0.1), 0.06, 0.06, GOLD, 4, false) }
  b.lathe([[0.2, D.cap.y + 0.06, 0.6], [D.cap.r, D.cap.y, 0.7], [D.cap.r, D.cap.y + 0.08], [0.34, D.cap.y + 0.5], [0.3, D.cap.y + 0.62], [0, D.cap.y + 0.62]], L === 2 ? 14 : 8, [SOOT, GOLD, mix(BRONZE, SOOT, 0.2), GOLD, GOLD])
  b.at(0, D.cap.y + 0.62, 0, () => { // she holds a staff and a dish out over the city
    K.figure(b, 'lady', { stone: GOLD, robe: GOLD, cloak: mix(GOLD, BRONZE, 0.5) }); b.limb([-0.25, 0, 0.18], [-0.25, 1.18, 0.18], 0.022, 0.018, GOLD, L === 2 ? 5 : 3); if (L) { b.at(0.22, 0.615, 0.2, () => b.lathe([[0.03, 0], [0.09, 0.03], [0, 0.02]], 7, GOLD)); b.lathe([[0.2, -0.02], [0.2, 0.02], [0, 0.02]], 8, GOLD) }
  }, pi + 0.9, D.statue)
  smoke(b, 0.95, T.top + 0.2, 0.2)
  if (L === 2) b.lit(2.4, () => { for (let i = 0; i < 12; i++) { const t = fleck(i, 3), x = 0.7 + 2.2 * t + 0.7 * (fleck(i, 5) - 0.5), v = T.top + 0.5 + 2.7 * t, z = 0.3 + 1.1 * (fleck(i, 8) - 0.3), k = 0.05 + 0.03 * fleck(i, 9); b.both(() => { b.quad([x - k, v, z], [x, v - k, z], [x + k, v, z], [x, v + k, z], C.flame); b.quad([x, v, z - k], [x, v - k, z], [x, v, z + k], [x, v + k, z], C.flame) }) } })
  // the room: white blocks, a dark foot, the door, a barred window towards the square
  const half = D.door.half / R.out, M = L === 2 ? 24 : L ? 16 : 10, step = (tau - 2 * half) / M, W = D.window, courses = L === 2 ? 8 : 1, top = y + 0.5, wrap = (a) => ((a + 9 * pi) % tau) - pi
  const hole = (a, c) => { const m = wrap((a + c) / 2); return Math.abs(m - W.at) < W.half + (L ? 0 : 0.1) }
  for (let i = 0; i < M; i++) {
    const a = half + i * step, c = a + step, open = L && hole(a, c)
    for (let j = 0; j < courses; j++) { const v0 = lerp(F, top, j / courses), v1 = lerp(F, top, (j + 1) / courses), o = courses > 1 && !open && j % 2 ? step / 2 : 0, parts = open ? [[v0, min(v1, F + W.low)], [max(v0, F + W.top), v1]] : [[v0, v1]]; for (const [p, q] of parts) if (q - p > 0.02) { const t = j || L < 2 ? b.jit(STUCCO, L === 2 ? 0.035 : 0) : TUFA; if (o) { arc(b, a, a + o, R.out, p, q, t); arc(b, a + o, c, R.out, p, q, b.jit(t, 0.02)) } else arc(b, a, c, R.out, p, q, t) } }
    if (L === 2) for (let j = 1; j < courses; j++) { const v = lerp(F, top, j / courses); if (!open || v < F + W.low || v > F + W.top) arc(b, a, c, R.out, v - 0.018, v + 0.018, dim(STUCCO, 0.7), true, 0.02) }
    if (L < 2) arc(b, a, c, R.out, F, F + 0.66, TUFA, true, 0.05)
    if (!L) { if (hole(a, c)) b.lit(2.4, () => arc(b, a, c, R.out, F + W.low, F + W.top, 0xd9742c, true, 0.06)) }
    if (L) for (const [p, q, k] of open ? [[F, F + W.low, 0.9], [F + W.top, top, 0.5]] : [[F, F + 2.7, 0.95], [F + 2.7, top, 0.6]]) arc(b, a, c, R.in, p, q, dim(WARM, k), false)
  }
  if (!L) b.lit(2.4, () => pane(b, faceTo(0, R.out * cos(half) + 0.02, 0, F), -D.door.half, D.door.half, 0, D.door.high, 0, 0xe0762a))
  else {
    b.at(0, 0, 0, () => { const z = R.out * cos(half), t = z - R.in + 0.22, m = faceTo(0, z, 0, F), q = D.door; K.doorway(b, m, q.half, q.high, t, { stone: S.ivory, trim: STUCCO, sill: TRAV, faces: 'f', t: 0.26, lintel: 0.42 }); 
      pane(b, m, -q.half, q.half, q.high, top - F, 0, STUCCO); pane(b, faceTo(0, z - t, pi, F), -q.half, q.half, q.high, top - F, 0, dim(WARM, 0.5))
      for (const s of both) b.at(s * q.half, F + 0.02, z - t + 0.05, () => { b.box(s * 0.05, 0, -0.42, 0.08, q.high - 0.06, 0.84, SCREEN, 'fblrt'); if (L === 2) for (const v of [0.35, 1.5, 2.65]) b.box(s * 0.05 - s * 0.045, v, -0.42, 0.03, 0.8, 0.56, GOLD, s > 0 ? 'l' : 'r') }) }) // bronze leaves folded back into the room
    { const y0 = F + W.low, y1 = F + W.top, mid = range(M).map((i) => [half + i * step, half + (i + 1) * step]).filter(([a, c]) => hole(a, c)), a = mid[0]?.[0], c = mid.at(-1)?.[1]; if (mid.length) {
      for (const [u, k] of [[a, 1], [c, -1]]) { const q = [polar(u, R.out, y0), polar(u, R.in, y0), polar(u, R.in, y1), polar(u, R.out, y1)]; b.quad(...(k > 0 ? q : q.reverse()), STUCCO) }
      const g = (a + c) / 2, r = R.out * cos((c - a) / 2), m = faceTo(sin(g) * r, cos(g) * r, g, y0), u = R.out * sin((c - a) / 2), h = y1 - y0; b.quad(m(-u, 0, 0), m(u, 0, 0), m(u, 0, -0.5), m(-u, 0, -0.5), S.ivory); b.quad(m(-u, h, -0.5), m(u, h, -0.5), m(u, h, 0), m(-u, h, 0), S.shade)
      for (const [p, q, v, w] of [[-u - 0.2, u + 0.2, -0.18, 0], [-u - 0.2, u + 0.2, h, h + 0.2], [-u - 0.2, -u, 0, h], [u, u + 0.2, 0, h]]) K.bar(b, m, p, (v + w) / 2, q, (v + w) / 2, w - v, 0.16, S.ivory)
      b.both(() => { for (let i = 1; i < 4; i++) pane(b, m, -u + (i * u) / 2 - 0.025, -u + (i * u) / 2 + 0.025, 0, h, -0.08, SCREEN); for (let i = 1; i < 4; i++) pane(b, m, -u, u, (h * i) / 4 - 0.025, (h * i) / 4 + 0.025, -0.07, SCREEN) }) } }
    // inside: a soot-dark cone overhead, the round hearth, reed mats round the holy store
    b.lathe([[T.vent - 0.14, T.top - 0.35, 0.4], [R.in, top - 0.02, 0.9]], 14, 0x7a4630); b.lathe([[R.in, top - 0.02], [R.out, top - 0.02]], 14, S.shade)
    b.lathe([[H.r * 1.12, F], [H.r * 1.12, F + 0.14], [H.r * 0.94, F + 0.2], [H.r * 0.94, F + H.h - 0.12], [H.r * 1.08, F + H.h], [H.r * 0.86, F + H.h], [H.r * 0.8, F + H.h - 0.08]], L === 2 ? 14 : 8, [TRAV, TRAV, TUFA, TRAV, TRAV, SOOT]); b.lit(1.5, () => b.at(0, F + H.h - 0.07, 0, () => b.lathe([[H.r * 0.82, 0], [0, 0.1]], 10, 0xd0521c)))
    if (L === 2) { for (let i = 0; i < 6; i++) { const a = i * 1.05; b.limb([sin(a) * 0.62, F + H.h, cos(a) * 0.62], [-sin(a) * 0.1, F + H.h + 0.3, -cos(a) * 0.1], 0.07, 0.06, 0x6a3a24, 5) } for (let i = 0; i < 9; i++) { const x = -1.8 + i * 0.4, z = -2.35 - 0.07 * (i % 2); pane(b, faceTo(x + 0.2, z), -0.2, 0.2, F, F + 2.5, 0, b.jit(MAT, 0.12)) } for (const v of [0.5, 1.4, 2.35]) pane(b, faceTo(0, -2.28), -1.8, 1.8, F + v - 0.04, F + v + 0.04, 0, 0x9c3a2c) }
    else pane(b, faceTo(0, -2.35), -1.8, 1.8, F, F + 2.5, 0, MAT)
    fire(b, 0, F + H.h, 0, 1)
  }
  lamp(b, 0, F + 1.9, 0, 9, 1); lamp(b, 0, F + 2.0, R.out + 0.9, 5.5, 0); lamp(b, ...polar(D.window.at, R.out + 0.8, F + 3.2), 5, 0)
  for (const a of [1.1, 2.6, -1.1, -2.9]) lamp(b, ...polar(a, 4.8, F + 3.3), 3.2, 0)
  lamp(b, 0.2, T.top + 0.45, 0.1, 3, 0.7)
}
export default {
  id: 'vesta', kind: 'grand', name: 'Shrine of Vesta', sub: 'Roman Forum, January 49 BC',
  notes: [
    { kind: 'known', text: 'A coin struck in Rome about 55 BC shows this shrine: a ribbed, pointed roof, a figure on top with staff and dish, crested heads at the eaves, slim columns. We built from the coin.' },
    { kind: 'known', text: 'There is no statue of Vesta inside. Ovid expected one under the dome and learned better: the goddess is the living flame, and a flame has no portrait.' },
    { kind: 'known', text: 'In 241 BC the shrine burned. Lucius Caecilius Metellus ran in, where no man may go, and carried out the holy things. The story says it cost him his sight.' },
    { kind: 'known', text: 'Pliny says the roof was covered in Syracusan bronze, but not since when. Ovid says the first one was straw, over walls of woven twigs, like the round huts of early Rome.' },
    { kind: 'guessed', text: 'The count of twenty columns, the metal screens, the window, the smoke hole and the exact sizes are borrowed from the later shrine on this spot. For 49 BC nobody knows them.' },
    { kind: 'guessed', text: 'The colours, the ten dragon heads all round, the little cap over the smoke hole, and the window that glows towards the square.' },
  ],
  pieces: { shrine: { w: 15, d: 15, draw: shrine, reach: 7 } },
}
