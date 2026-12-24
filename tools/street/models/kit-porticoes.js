// The porticoes and halls of the Campus, the river and the Esquiline, from one set of parts: lengths of covered walk with a closed
// ceiling, columns, painted back walls, gates. Each place adds what it is known by. What is known and what is guessed: sources/kit-porticoes.md
// Where a column stands is given by the city's solid ground (kit-porticoes.js), so roofs over open ground hang on braces.
import { P, C, dim, pi, lamp, fleck, amphora } from '../kit/parts.js'
import { flatLetters, letters, beak } from '../kit/forum.js'
const tau = 2 * pi, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i), { sin, cos, hypot, abs, max, min, round, floor } = Math
const TRAV = [0.98, 0.84, 0.56], MARBLE = [1.1, 1.05, 0.86], SHADE = [0.9, 0.8, 0.58], TUFA = 0xb9925f, TUFA2 = 0xa67c4e, SAND = 0xe3cda2, SAND2 = 0xd8bd8c, PLANK = 0xc08f58, PLANK2 = 0xa9763f, PINE = 0xb07a4a, DARK = 0x4a2c20, CEIL = 0x7a4a2c
const RED = 0xa8322a, WINE = 0x7c2320, OCHRE = 0xe0a13a, TEAL = 0x2b7280, INK = 0x33211c, SKIN = 0xc9814f, HAIR = 0x3a1f1c, CREAM = [1.06, 0.98, 0.76], GREEN = 0x5f7a3c, GREEN2 = 0x7f9a48, BRONZE = 0xa8702f, SALT = [1.2, 1.18, 1.1], PITCH = 0x3a2c28, ROPE = 0xd8b67c, WATER = 0x3f93a0
const FLOOR = 0.16 // as high as the old paving lay
// ---------------------------------------------------------------- the common parts
const near = (b) => b.level === 2
const flat = (b, x0, x1, z0, z1, y, c) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
// An upright sheet facing +z (s = 1) or -z (s = -1).
const sheet = (b, x0, x1, y0, y1, z, c, s = 1, lo = 1) => (s > 0 ? b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, lo, lo, 1, 1) : b.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], c, lo, lo, 1, 1))
const beam = (b, p, q, r, c = P.wood) => b.limb(p, q, r, r, c, near(b) ? 4 : 3, false)
// A roof slope along x from its eave (z, y) up to its top (Z, Y): tiles, the verges closed, a boarded ceiling under it.
function slope(b, x0, x1, z, y, Z, Y, { under = CEIL, thick = 0.2, step = 1.8, rows = 1, ends = [1, 1], tag = 2, tone = 0xd2643a } = {}) {
  const s = z > Z ? 1 : -1, len = x1 - x0, map = (u, v, h) => [s > 0 ? x0 + len * u : x1 - len * u, y + (Y - y) * v + h, z + (Z - z) * v]
  if (!b.level) return b.flag(tag, () => b.quad(map(0, 0, 0), map(1, 0, 0), map(1, 1, 0), map(0, 1, 0), tone))
  const n = max(1, round(len / (near(b) ? step : step * 2.6))), m = near(b) ? rows : 1, w = 0.17 / n
  b.flag(tag, () => { for (const i of range(n)) {
    for (const j of range(m)) b.quad(map(i / n, j / m, near(b) ? 0.05 : 0), map((i + 1) / n, j / m, near(b) ? 0.05 : 0), map((i + 1) / n, (j + 1) / m, 0), map(i / n, (j + 1) / m, 0), near(b) ? b.jit(dim(tone, 0.94), 0.09) : dim(tone, 0.9 + 0.13 * (i % 2)), 1, 1, 0.88, 0.88)
    if (!near(b)) continue
    const u = (i + 0.5) / n, c = b.jit(0xe67f49, 0.07), t = 0.2 // a line of cover tiles
    b.quad(map(u - w, 0, 0), map(u, 0, t), map(u, 1, t), map(u - w, 1, 0), c, 0.72, 1, 1, 0.72); b.quad(map(u, 0, t), map(u + w, 0, 0), map(u + w, 1, 0), map(u, 1, t), c, 1, 0.72, 0.72, 1); b.tri(map(u - w, 0, 0), map(u + w, 0, 0), map(u, 0, t), dim(c, 0.8))
  } })
  b.quad(map(1, 0, -thick), map(0, 0, -thick), map(0, 1, -thick), map(1, 1, -thick), under)
  b.quad(map(0, 0, -thick), map(1, 0, -thick), map(1, 0, 0.05), map(0, 0, 0.05), P.wood)
  for (const [i, e] of ends.entries()) if (e) { const u = s > 0 ? i : 1 - i, q = [map(u, 0, -thick), map(u, 1, -thick), map(u, 1, 0.06), map(u, 0, 0.06)]; b.quad(...(u ? q : q.reverse()), P.wood) }
}
// A column standing at (x, z): plinth, a shaft that swells a little, a capital. kind: 'tuscan' or 'leafy' (a corinthian's outline).
function column(b, x, z, h, r, { stone = MARBLE, cap = stone, foot = null, n = 8, kind = 'tuscan', y = FLOOR, half = 0 } = {}) {
  if (!b.level) return half ? undefined : sheet(b, x - r, x + r, y, y + h, z + r * 0.6, stone)
  b.at(x, y, z, () => {
    const a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, k = near(b) ? n : 4, c = kind === 'leafy' ? r * 2.5 : r * 1.3
    if (!near(b)) { b.lathe(foot ? [[r * 1.05, 0], [r, h * 0.36], [r * 0.86, h]] : [[r * 1.05, 0], [r * 0.86, h]], half ? 3 : 4, foot ? [foot, stone] : stone, a0, a1, pi / 4); b.box(0, h - c * 0.6, 0, r * 2.7, c * 0.6, r * 2.7, cap, 'fblr'); return }
    b.box(0, 0, 0, r * 2.9, 0.16, r * 2.9, dim(stone, 0.9), 'fblrt')
    b.lathe([[r * 1.36, 0.16], [r * 1.05, 0.38], [r, h * 0.36], [r * 0.86, h - c]], k, foot ? [foot, foot, stone] : stone, a0, a1)
    b.lathe(kind === 'leafy' ? [[r * 0.92, h - c, 0.66], [r * 1.12, h - c * 0.45, 0.95], [r * 1.55, h - r * 0.4]] : [[r * 1.02, h - c, 0.8], [r * 1.42, h - r * 0.45]], k, cap, a0, a1)
    b.box(0, h - r * 0.45, 0, r * 3, r * 0.45, r * 3, cap, 'fblrd')
  })
}
// A timber post on a stone foot.
const post = (b, x, z, y0, y1, t = 0.3, c = PINE, foot = true) => { if (!b.level) return; b.box(x, y0 + (foot ? 0.3 : 0), z, t, y1 - y0 - (foot ? 0.3 : 0), t, c, 'fblr'); if (foot && near(b)) b.box(x, y0, z, t + 0.24, 0.32, t + 0.24, TRAV, 'flrt') }
// A painted panel on a wall that faces s: a frame, the field, and a small picture in it.
function panel(b, x, y, z, w, h, field, s = 1, kind = 0) {
  if (!b.level) return
  sheet(b, x - w / 2, x + w / 2, y, y + h, z + s * 0.04, field, s)
  if (!near(b)) return
  const e = 0.13, q = z + s * 0.055
  for (const t of both) sheet(b, x + t * (w / 2 - e) - 0.04, x + t * (w / 2 - e) + 0.04, y + e, y + h - e, q, OCHRE, s)
  for (const v of [y + e, y + h - e - 0.08]) sheet(b, x - w / 2 + e, x + w / 2 - e, v, v + 0.08, q, OCHRE, s)
  const r = min(w, h) * 0.17, m = y + h * 0.52, o = z + s * 0.07
  if (kind === 1) for (const i of range(6)) { const a = (i * tau) / 6, c = ((i + 1) * tau) / 6; b.tri([x, m, o], [x + s * cos(a) * r, m + sin(a) * r, o], [x + s * cos(c) * r, m + sin(c) * r, o], CREAM) }
  if (kind === 2) b.quad([x - s * r, m, o], [x, m - r, o], [x + s * r, m, o], [x, m + r, o], CREAM)
}
// An old picture on a panel: sea or hills, and somebody in it.
function picture(b, x, y, z, w, h, i, s = 1) {
  if (!b.level) return
  const q = (a, c, u, v, o, k) => sheet(b, x + a * w, x + c * w, y + u * h, y + v * h, z + s * o, k, s)
  q(-0.5, 0.5, 0, 1, 0.05, WINE); q(-0.45, 0.45, 0.42, 0.95, 0.07, [0xe9c98c, 0x9fc3bd, 0xe3a981][i % 3]); q(-0.45, 0.45, 0.05, 0.42, 0.07, [0x3f8088, 0x8c9a55, 0xb98a50][i % 3])
  if (!near(b)) return
  const o = z + s * 0.09, t = (p, c) => b.tri(...p.map(([u, v]) => [x + s * u * w, y + v * h, o]), c)
  if (i % 3 === 0) { t([[-0.24, 0.42], [0.28, 0.36], [0.02, 0.26]], PITCH); t([[0.02, 0.44], [0.24, 0.5], [0.02, 0.84]], CREAM); t([[-0.02, 0.44], [-0.02, 0.8], [-0.2, 0.48]], 0xc8402c) } // a ship
  if (i % 3 === 1) { t([[-0.45, 0.42], [0.05, 0.42], [-0.2, 0.74]], 0x5e7f74); t([[-0.1, 0.42], [0.45, 0.42], [0.2, 0.64]], 0x77926a); t([[0.18, 0.1], [0.34, 0.1], [0.26, 0.52]], CREAM) } // hills, a woman in white
  if (i % 3 === 2) { t([[-0.3, 0.1], [-0.12, 0.1], [-0.2, 0.62]], 0x8d2c3a); t([[0.02, 0.1], [0.2, 0.1], [0.12, 0.62]], 0x2f5f78); t([[0.24, 0.1], [0.4, 0.1], [0.32, 0.5]], CREAM) } // three people
}
// Somebody at work; the tunic takes the cloth's colour.
function man(b, x, z, ry = 0, { hands = [[-0.3, 1.2, 0.42], [0.3, 1.2, 0.42]], y = FLOOR, sit = 0, c = 0xffffff } = {}) {
  if (!b.level) return
  b.at(x, y - sit, z, () => {
    if (!near(b)) { b.flag(3, () => b.box(0, 0.4, 0, 0.6, 1.1, 0.42, c, 'fblr')); b.box(0, 1.5, 0, 0.46, 0.62, 0.46, HAIR, 'fblrt'); return }
    if (!sit) for (const t of both) b.box(t * 0.16, 0, 0, 0.2, 0.7, 0.24, SKIN, 'fblr')
    b.flag(3, () => b.lathe([[0.4, 0.58, 0.8], [0.32, 1], [0.37, 1.34], [0.15, 1.5]], 5, c)); b.lathe([[0.17, 1.46, 0.7], [0.28, 1.84]], 5, SKIN); b.lathe([[0.3, 1.8, 0.8], [0.27, 2.04], [0, 2.17]], 5, HAIR); b.box(0, 1.58, -0.18, 0.44, 0.34, 0.2, HAIR, 'b'); for (const t of both) b.box(t * 0.1, 1.7, 0.25, 0.06, 0.08, 0.02, INK, 'f')
    for (const [i, h] of hands.entries()) b.limb([(i ? 1 : -1) * 0.32, 1.32, 0], h, 0.12, 0.085, SKIN, 4)
  }, ry)
}
// The basket for the tablets.
const basket = (b, x, y, z, s = 1) => b.level && b.at(x, y, z, () => { b.lathe([[0.26, 0], [0.34, 0.36], [0.3, 0.7]], near(b) ? 7 : 4, [0xb98444, 0xd0a05c]); if (near(b)) { flat(b, -0.2, 0.2, -0.2, 0.2, 0.62, CREAM); for (const i of range(3)) b.box(-0.1 + i * 0.1, 0.6, 0.06 * (i - 1), 0.05, 0.24, 0.16, i % 2 ? CREAM : PLANK, 'fblrt') } }, 0, s)
// What may lie on open ground, where people walk: nothing higher than the shin.
const coil = (b, x, z, r = 0.55) => b.at(x, FLOOR, z, () => b.lathe([[r, 0], [r * 1.1, 0.1], [r * 0.85, 0.22], [r * 0.35, 0.18]], near(b) ? 7 : 4, ROPE))
const tray = (b, x, z, c = 0xd0a05c) => b.at(x, FLOOR, z, () => { b.lathe([[0.5, 0], [0.62, 0.2]], 6, [c]); flat(b, -0.4, 0.4, -0.4, 0.4, 0.15, CREAM); for (const i of range(2)) b.box(-0.12 + i * 0.26, 0.15, 0.1 - i * 0.2, 0.2, 0.07, 0.34, i ? PLANK : CREAM, 'fblrt', i) })
const signboard = (b, x, y, z, w, h) => { if (!b.level) return; b.box(x, y, z, w, h, 0.09, CREAM, near(b) ? 'fblrd' : 'f') }
// ---------------------------------------------------------------- the Saepta: planks, rope and the pens of the thirty-five tribes
// A length of 22 m along one long side, seen from the court; z = 0 is the lot's edge. Three pens.
const palisade = (b, l, h, inner = true) => {
  if (!b.level) return sheet(b, -l / 2, l / 2, 0, h, 0.12, PLANK, -1)
  const n = round(l / (near(b) ? 1.85 : 5.5))
  for (const i of range(n)) sheet(b, -l / 2 + (l * i) / n, -l / 2 + (l * (i + 1)) / n, 0.5, h - (i % 2 ? 0.05 : 0), 0.12, near(b) ? b.jit(i % 2 ? PLANK : 0xcfa067, 0.06) : i % 2 ? PLANK : 0xcfa067, -1, 0.85)
  b.box(0, 0, 0.45, l, 0.56, 0.9, TRAV, 'fbt')
  for (const y of near(b) ? [1.2, h - 0.6] : [h - 0.6]) b.box(0, y, 0.09, l, 0.2, 0.1, PLANK2, near(b) ? 'btd' : 'b')
  if (inner) b.flag(1, () => sheet(b, -l / 2, l / 2, 0.5, h, 0.8, 0xffffff, 1, 0.82))
}
function voteSide(b) {
  const L = 22, h = 5.1
  palisade(b, L, h)
  slope(b, -L / 2, L / 2, 3.95, 4.3, -0.25, 5.75, { ends: [0, 0], step: 2.6 })
  if (!b.level) return
  b.box(0, 4, 2.35, L, 0.3, 0.3, P.wood, near(b) ? 'fbd' : 'f')
  for (const i of range(6)) { const x = -L / 2 + (L * (i + 0.5)) / 6; post(b, x, 2.35, FLOOR, 4.05, 0.3, PINE, i % 2 > 0); if (near(b) && i % 2) beam(b, [x, 3.1, 2.4], [x, 4.15, 3.7], 0.08) }
  for (const i of range(3)) {
    const x = (i - 1) * (L / 3)
    panel(b, x, 1.4, 0.8, 3.1, 2.3, [RED, TEAL, OCHRE][i], 1, i === 1 ? 1 : 2)
    signboard(b, x, 3.16, 2.62, 1.9, 0.74)
    if (near(b)) for (const t of both) { const q = (k) => [x + t * (1.85 + 1.75 * k), 1.15 - 0.22 * sin(pi * k), 2.55]; for (const k of range(2)) { const A = q(k / 2), D = q((k + 1) / 2), f = [[A[0], A[1] - 0.05, A[2]], [D[0], D[1] - 0.05, D[2]], [D[0], D[1] + 0.05, D[2]], [A[0], A[1] + 0.05, A[2]]]; b.quad(...(t > 0 ? f : [f[1], f[0], f[3], f[2]]), ROPE) } } // a rope at each side of the way in
  }
  // The gangway each voter crosses, and the basket at its end.
  b.box(1.4, 0.95, 1.7, 2.2, 0.12, 1.25, PLANK, near(b) ? 'fblrt' : 'ft'); for (const t of [0.4, 2.4]) if (near(b)) for (const s of both) b.box(t, FLOOR, 1.7 + s * 0.5, 0.14, 0.8, 0.14, PLANK2, 'fblr')
  b.quad([-2.6, 0.2, 2.32], [0.3, 1.05, 2.32], [0.3, 1.05, 1.08], [-2.6, 0.2, 1.08], PLANK2); basket(b, 2.1, 1.07, 1.7)
}
function voteQueue(b) { // at one gangway: three wait on the ramp, one drops his tablet in, a warden watches the basket
  if (!b.level) return
  for (const [i, x, y] of [[0, -3.3, FLOOR], [1, -1.7, 0.5], [2, -0.3, 0.98]]) man(b, x, 1.7, pi / 2, { y, c: [CREAM, 0xb5623a, 0x7f9a48][i], hands: [[-0.26, 1, 0.3], [0.2, 1.25, 0.42]] })
  man(b, 1.25, 1.7, pi / 2, { y: 1.07, c: CREAM, hands: [[-0.3, 0.8, 0.1], [0.12, 1.15, 0.62]] }); if (near(b)) b.box(1.9, 2.15, 1.6, 0.2, 0.28, 0.05, PLANK, 'fblrt')
}
function voteWall(b) { // the ends of the long sides: palisade only, 15.75 m
  const L = 15.75, h = 3.7
  palisade(b, L, h); b.box(0, h, 0.45, L + 0.1, 0.16, 0.95, PLANK2, near(b) ? 'fbt' : 't')
  if (!b.level) return
  for (const i of range(4)) { const x = -L / 2 + (L * (i + 0.5)) / 4; panel(b, x, 1.1, 0.8, 2.9, 1.9, [OCHRE, RED, TEAL, RED][i], 1, i % 2 ? 1 : 2); if (near(b)) b.box(x - L / 8, 0.5, 0.84, 0.24, h - 0.5, 0.1, P.wood, 'flr') }
}
const PIERS = [-14.625, -10.625, -6.625, -2.625, 5.375, 9.375, 13.375]
function voteFront(b) { // z = 0 is the lot's front edge: the first of the marble piers, with a gable over the way in
  const X = 17.9, m = 1.375, W = 4.75
  for (const x of PIERS) { if (!b.level) { sheet(b, x - 0.4, x + 0.4, 0, 5.7, -0.6, MARBLE); continue } b.box(x, FLOOR, -1, 0.82, 5.3, 0.82, MARBLE, 'fblr'); if (near(b)) { b.box(x, 0, -1, 1.05, 0.5, 1.05, dim(MARBLE, 0.92), 'fblrt'); b.box(x, 5.3, -1, 1.1, 0.34, 1.1, MARBLE, 'fblrtd'); beam(b, [x, 4.2, -1.3], [x, 5.55, -3.7], 0.11) } }
  b.box(0, 5.64, -1, 2 * X, 0.62, 0.86, TRAV, b.level ? 'fbd' : 'f')
  slope(b, -X, X, 0.35, 6.2, -1.7, 6.95, { ends: [1, 1] }); slope(b, -X, X, -4.4, 5.85, -1.7, 6.95, { ends: [1, 1] })
  if (b.level) { b.box(0, 5.5, -3.75, 2 * X, 0.26, 0.24, P.wood, near(b) ? 'fbd' : 'b'); for (const s of both) { b.box(s * 17.55, 0, -2.2, 0.6, 5.7, 3.6, PLANK, 'fblr'); if (near(b)) for (const y of [1, 4.6]) b.box(s * 17.55, y, -2.2, 0.72, 0.22, 3.7, PLANK2, 'fblr') } }
  // The gable, with the name.
  b.box(m, 6.26, -0.9, 2 * W, 1.35, 1.5, CREAM, b.level ? 'fblrd' : 'f')
  const top = 9.3, y = 7.6
  b.tri([m - W, y, -0.15], [m + W, y, -0.15], [m, top, -0.15], MARBLE); if (b.level) b.tri([m + W, y, -1.65], [m - W, y, -1.65], [m, top, -1.65], CREAM)
  for (const s of both) b.at(m, 0, -0.9, () => slope(b, -0.95, 0.95, W + 0.35, y - 0.1, 0, top + 0.12, { step: 0.95 }), (s * pi) / 2)
  letters(b, (u, v, h) => [m + u, v, -0.15 + h], 'SAEPTA', 0, 6.58, 0.72, 5.4, { color: RED })
  if (b.level) b.at(m, 8.25, -0.12, () => { b.lathe([[0.5, 0], [0.42, 0.12], [0, 0.18]], near(b) ? 10 : 6, C.gold) }, 0, 1, pi / 2)
  if (b.level) b.sway(0.03, () => { for (const [i, x] of [-12.6, -8.6, -4.6, 7.4, 11.4].entries()) { const d = () => b.quad([x - 1.05, 3.5, -0.98], [x + 1.05, 3.5, -0.98], [x + 1.05, 5.6, -0.98], [x - 1.05, 5.6, -0.98], i % 2 ? CREAM : 0xffffff); i % 2 ? d() : b.flag(3, d); if (near(b)) b.quad([x - 1.05, 3.8, -0.96], [x + 1.05, 3.8, -0.96], [x + 1.05, 3.95, -0.96], [x - 1.05, 3.95, -0.96], OCHRE) } })
}
function voteBack(b) { // z = 0 is the lot's back edge; the lists of those who stand for office
  const X = 17.9, h = 5.7
  if (!b.level) { sheet(b, -X, X, 0, h, 0, PLANK, -1); return slope(b, -X, X, 3.1, 4.95, -0.25, 6.2) }
  const n = near(b) ? 18 : 6
  for (const i of range(n)) sheet(b, -X + (2 * X * i) / n, -X + (2 * X * (i + 1)) / n, 0, h, -0.02, i % 2 ? PLANK : 0xcfa067, -1, 0.85)
  b.flag(1, () => sheet(b, -X, X, 0, h, 0.5, 0xffffff, 1, 0.82)); b.box(0, 0, 0.5, 2 * X, 0.7, 0.16, WINE, 'ft')
  slope(b, -X, X, 3.1, 4.95, -0.25, 6.2)
  b.box(0, 4.72, 1, 2 * X, 0.3, 0.3, P.wood, near(b) ? 'fbd' : 'f')
  for (const x of PIERS) { post(b, x, 1, FLOOR, 4.8, 0.36); if (near(b)) beam(b, [x, 3.5, 1.1], [x, 4.75, 2.85], 0.09) }
  for (const [i, t] of ['CONSVLES', 'PRAETORES', 'AEDILES', 'QVAESTORES'].entries()) {
    const x = [-12.6, -8.6, 7.4, 11.4][i]
    sheet(b, x - 1.45, x + 1.45, 1.1, 4.2, 0.56, CREAM)
    if (!near(b)) continue
    flatLetters(b, (u, v, k) => [x + u, v, 0.56 + k], t, 0, 3.72, 0.3, 2.5, { color: RED, h: 0.02 })
    for (const j of range(6)) for (const c of range(2)) { const w = 0.6 + 0.5 * fleck(i * 9 + j, c), a = x - 1.25 + c * 1.35; sheet(b, a, a + w, 3.3 - j * 0.3, 3.4 - j * 0.3, 0.58, INK) }
  }
  sheet(b, -5.6, 4.4, 1.1, 4.2, 0.56, RED); if (near(b)) { sheet(b, -5.4, 4.2, 1.3, 4, 0.58, OCHRE); sheet(b, -5.25, 4.05, 1.45, 3.85, 0.6, 0xf0d8a6); for (const i of range(7)) { const x = -4.6 + i * 1.33, k = [0x8d2c3a, CREAM, 0x2f5f78, CREAM, 0x6f8a45, CREAM, 0xb5623a][i]; b.tri([x - 0.42, 1.6, 0.62], [x + 0.42, 1.6, 0.62], [x, 3.2, 0.62], k); b.quad([x - 0.17, 3.05, 0.63], [x + 0.17, 3.05, 0.63], [x + 0.17, 3.45, 0.63], [x - 0.17, 3.45, 0.63], SKIN) } } // the queue, painted
}
function voteFloor(b) { // 39 m of the court: eight lanes, parted by planks and by ropes on low pegs
  const L = 39, X = 17.2, n = 8
  if (!b.level) return flat(b, -X, X, -L / 2, L / 2, FLOOR, SAND)
  for (const i of range(n)) flat(b, -X + (2 * X * i) / n, -X + (2 * X * (i + 1)) / n, -L / 2, L / 2, FLOOR, i % 2 ? SAND : SAND2)
  if (!near(b)) { for (const i of range(n - 1)) { const x = -X + (2 * X * (i + 1)) / n; flat(b, x - 0.17, x + 0.17, -L / 2, L / 2, FLOOR + 0.03, PLANK) } return }
  for (const i of range(2 * n + 4)) { const l = i % n, x = -X + (2 * X * (l + 0.5)) / n, z = -15 + 11 * floor(i / n) + 4 * fleck(i, 4), w = 0.8 + 0.6 * fleck(i, 2); b.quad([x - w, FLOOR + 0.02, z], [x - w * 0.5, FLOOR + 0.02, z + 5], [x + w, FLOOR + 0.02, z + 3], [x + w * 0.6, FLOOR + 0.02, z - 4], l % 2 ? 0xdac091 : 0xceb27f) } // where the queue has worn the sand
  for (const i of range(n - 1)) {
    const x = -X + (2 * X * (i + 1)) / n
    if (i % 2) { b.box(x, FLOOR, 0, 0.34, 0.1, L - 1.2, PLANK, 'tlr'); continue }
    for (const j of range(6)) { const z = -L / 2 + (L * (j + 0.5)) / 6; b.limb([x, FLOOR, z], [x, FLOOR + 0.22, z], 0.13, 0.11, j % 2 ? P.wood : PLANK2, 3); for (const k of range(2)) { const h = [0.19, 0.05, 0.19], u = z + (L / 12) * k; if (j > 4) continue; b.quad([x - 0.05, FLOOR + h[k], u], [x + 0.05, FLOOR + h[k], u], [x + 0.05, FLOOR + h[k + 1], u + L / 12], [x - 0.05, FLOOR + h[k + 1], u + L / 12], CREAM) } }
  }
  for (const [x, z] of [[-6.4, -9]]) tray(b, x, z) // tablets, given out to those who queue
}
function voteRopes(b) { // two masts in the side walks, and a rope of pennants high over the court
  const X = 15.77
  for (const s of both) { if (!b.level) { sheet(b, s * X - 0.13, s * X + 0.13, 0, 9.4, 0, P.wood); continue } b.limb([s * X, 0, 0], [s * X, 9.4, 0], 0.17, 0.1, P.wood, near(b) ? 6 : 3, false); b.at(s * X, 9.3, 0, () => b.lathe([[0.2, 0], [0.26, 0.2], [0, 0.42]], near(b) ? 6 : 4, C.gold)) }
  if (!b.level) return
  const y = (t) => 8.7 - 4 * 1.9 * t * (1 - t), n = near(b) ? 8 : 4
  b.sway(0.04, () => { for (const i of range(n)) { // leaves bound to the rope, thickest between two ties
    const t = i / n, q = (i + 1) / n, w = near(b) ? [0.13, 0.27, 0.13][i % 2 ? 1 : 0] : 0.18, e = near(b) ? (i % 2 ? 0.13 : 0.27) : 0.18
    b.limb([-X + 2 * X * t, y(t), 0], [-X + 2 * X * q, y(q), 0], w, e, i % 4 < 2 ? GREEN : GREEN2, 3, false)
    if (near(b) && i % 2) { const x = -X + 2 * X * q, h = y(q); b.flag(3, () => b.quad([x - 0.14, h - 1.1, 0.05], [x + 0.14, h - 1, 0.05], [x + 0.1, h, 0.05], [x - 0.1, h, 0.05], 0xffffff)) }
  } })
  // A cloth on a cross-bar at each mast, as the companies carry theirs.
  for (const s of both) { b.box(s * (X - 0.1), 8.75, 0.14, 1.9, 0.1, 0.1, P.wood, near(b) ? 'fblrtd' : 'f'); b.sway(0.04, () => { b.flag(3, () => b.quad([s * (X - 0.1) - 0.85, 6.8, 0.16], [s * (X - 0.1) + 0.85, 6.8, 0.16], [s * (X - 0.1) + 0.85, 8.75, 0.16], [s * (X - 0.1) - 0.85, 8.75, 0.16], 0xffffff)); if (near(b)) b.quad([s * (X - 0.1) - 0.85, 6.8, 0.18], [s * (X - 0.1) + 0.85, 6.8, 0.18], [s * (X - 0.1) + 0.85, 7.05, 0.18], [s * (X - 0.1) - 0.85, 7.05, 0.18], OCHRE) }) }
}
export const TRIBES = 'AEM ANI ARN CAM CLA CLV COL COR ESQ FAB FAL GAL HOR LEM MAE MEN OVF PAL PAP POB POL POM PVP QVI ROM SAB SCA SER STE SVC TER TRO VEL VET VOL'.split(' ')
const tribe = (t) => ({ step: 0.004, draw: (b) => { if (b.level) flatLetters(b, (u, v, h) => [u, v, h], t, 0, 0, 0.5, 1.45, { color: RED, h: 0 }) } })
// ---------------------------------------------------------------- the Diribitorium: one roof over the whole count
const HZ = 24.375, EAVE = 9.4, RIDGE = 17.2
function countBay(b) { // 20 m of the hall, from front to back
  const X = 10, Z = 23.375
  slope(b, -X, X, HZ + 0.45, EAVE, 0, RIDGE, { step: 2, ends: [0, 0], under: 0xe2b684 }); slope(b, -X, X, -HZ - 0.45, EAVE, 0, RIDGE, { step: 2, ends: [0, 0], under: 0xe2b684 })
  b.box(0, EAVE - 0.95, Z, 2 * X, 0.85, 0.95, TRAV, b.level ? 'fbd' : 'f'); b.flag(1, () => sheet(b, -X, X, 0, EAVE, -HZ, 0xffffff, -1, 0.85))
  if (!b.level) return
  b.box(0, RIDGE - 0.05, 0, 2 * X, 0.36, 0.7, 0xe67f49, 'fbt')
  // The famous beams: two trusses to a length.
  for (const x of [-X / 2, X / 2]) {
    b.box(x, EAVE - 0.05, 0, 0.6, 0.75, 43.2, 0xc48f5c, near(b) ? 'lrdt' : 'd'); if (near(b)) b.box(x, EAVE - 0.05, 0, 0.56, 0.28, 2 * Z, 0xc48f5c, 'lrd') /* (thin at its ends, under the slope) */; b.box(x, EAVE + 0.7, 0, 0.5, RIDGE - EAVE - 1.2, 0.5, 0xc48f5c, near(b) ? 'fblr' : 'lr')
    for (const s of both) { const c = 0xb98050; b.limb([x, EAVE + 0.1, s * (Z - 1.2)], [x, RIDGE - 0.95, 0], 0.28, 0.28, c, near(b) ? 4 : 3, false); if (near(b)) b.limb([x, EAVE + 0.9, s * 1], [x, EAVE + 3.2, s * 11.6], 0.22, 0.22, c, 4, false) }
  }
  // Hatches in the roof to count by (a guess): the sky below, a raised lid above.
  for (const s of both) { const q = (u, v, h) => [u, EAVE + (RIDGE - EAVE) * v + h, s * (HZ + 0.45) * (1 - v)], f = (h, c, e = 0) => { const Q = [q(-2.6 - e, 0.42 - e / 9, h), q(2.6 + e, 0.42 - e / 9, h), q(2.6 + e, 0.6 + e / 9, h), q(-2.6 - e, 0.6 + e / 9, h)]; b.quad(...((s > 0) === (h > 0) ? Q : Q.reverse()), c) }; f(-0.24, [1.2, 1.2, 1.12]); if (near(b)) { f(0.55, 0xb4532f, 0.25); b.quad(q(-2.85, 0.39, 0), q(2.85, 0.39, 0), q(2.85, 0.39, 0.55), q(-2.85, 0.39, 0.55), DARK); for (const t of both) b.quad(q(t * 2.85, 0.39, 0), q(t * 2.85, 0.63, 0), q(t * 2.85, 0.63, 0.55), q(t * 2.85, 0.39, 0.55), P.wood) } }
  if (near(b)) for (const s of both) b.box(0, EAVE - 0.1, s * Z, 2 * X, 0.16, 1.25, CREAM, 'fbd')
  // The back wall: windows high up, painted fields, shelves of tablets below.
  const w = -HZ + 0.5
  b.flag(1, () => sheet(b, -X, X, 0, EAVE, w, 0xffffff, 1, 0.8)); sheet(b, -X, X, 0, 1.1, w + 0.03, WINE); sheet(b, -X, X, 0, 1.2, -HZ - 0.04, WINE, -1)
  for (const i of range(5)) {
    const x = -8.5 + i * 4
    if (near(b)) { b.box(x + 2, 0, -HZ - 0.06, 0.8, EAVE - 0.2, 0.18, TRAV, 'blr') }
    for (const s of both) b.lit(1, () => sheet(b, x - 0.75, x + 0.75, 5.9, 8.1, s > 0 ? w + 0.03 : -HZ - 0.03, DARK, s))
    if (near(b)) for (const s of both) { sheet(b, x - 0.05, x + 0.05, 5.9, 8.1, s > 0 ? w + 0.06 : -HZ - 0.06, TRAV, s); sheet(b, x - 0.75, x + 0.75, 6.95, 7.05, s > 0 ? w + 0.06 : -HZ - 0.06, TRAV, s) }
    panel(b, x, 3.5, w, 2.7, 1.9, [TEAL, RED][i % 2], 1, 2)
  }
  for (const y of [1.25, 2.3]) { b.box(0, y, w + 0.28, 2 * X, 0.08, 0.5, PLANK2, near(b) ? 'ftd' : 'f'); const n = near(b) ? 4 : 3; for (const i of range(n)) { const k = fleck(i, y), x = -X + (2 * X * (i + 0.5)) / n; b.box(x, y + 0.08, w + 0.28, near(b) ? 2 + 1.8 * k : 4.4, 0.34 + 0.4 * fleck(y, i), 0.4, [CREAM, 0xc79a5a, PLANK, 0xb98444][i % 4], near(b) ? 'frt' : 'f') } }
  // The tally, hung from a beam where all can read it: ten dots to a row.
  for (const t of near(b) ? both : []) b.box(t * 1.9, 6.9, 14, 0.07, 2.5, 0.07, ROPE, 'fblr')
  b.box(0, 4.3, 14, 4.6, 2.7, 0.14, CREAM, near(b) ? 'fblrtd' : 'fb')
  if (near(b)) for (const s of [1]) { const z = 14 + s * 0.08; sheet(b, -2.3, 2.3, 6.72, 7, z, RED, s); for (const j of range(3)) for (const i of range(10)) if (i < 10 - ((j * 7 + (s > 0 ? 3 : 1)) % 6)) { const x = -1.95 + i * 0.43, y = 6.2 - j * 0.68; b.tri([x - s * 0.13, y - 0.1, z + s * 0.01], [x + s * 0.13, y - 0.1, z + s * 0.01], [x, y + 0.14, z + s * 0.01], j === 1 ? RED : INK) } }
  // The floor: small slabs, two tones; and the count itself, on mats: trays, and tablets in tens.
  flat(b, -X, X, -HZ + 0.5, HZ, FLOOR, near(b) ? 0xeedcb8 : 0xe6d0a8); if (!near(b)) return
  const n = 7, m = 12, p = (2 * X) / n, q = 46 / m
  for (const i of range(n)) for (const j of range(m)) if ((i + j) % 2) flat(b, -X + p * i + 0.07, -X + p * (i + 1) - 0.07, -23 + q * j + 0.07, -23 + q * (j + 1) - 0.07, FLOOR + 0.02, (i * 3 + j) % 5 ? 0xdfc298 : 0xd0a27c)
  for (const [x, z, c] of [[-5.6, 6, 0x4f7a7c], [4.6, -4.5, 0x8f4a3a]]) {
    flat(b, x - 1.9, x + 1.9, z - 1.25, z + 1.25, FLOOR + 0.05, c); flat(b, x - 1.7, x + 1.7, z - 1.05, z + 1.05, FLOOR + 0.06, 0xd9bd8a); if (x < 0) tray(b, x - 1.2, z + 0.3)
    for (const k of range(x < 0 ? 5 : 4)) b.box(x - 0.3 + 0.45 * k - (x < 0 ? 0 : 0.4), FLOOR + 0.06, z + (k % 2 ? 0.4 : -0.35), 0.32, 0.06 + 0.1 * fleck(k, x), 0.5, k % 3 ? CREAM : 0xc79a5a, 'fblrt')
  }
}
const countColumn = (b) => column(b, 0, 0, 8.3, 0.44, { stone: MARBLE, foot: 0xc85a3c, cap: CREAM, kind: 'leafy', n: 6 })
function countClerk(b) { // beside a front column: he reads the tablets out and drops them in the basket
  if (!b.level) return
  man(b, 0, 0, 0, { hands: [[-0.2, 1.25, 0.46], [0.24, 1.05, 0.5]] }); if (near(b)) { b.box(-0.12, 1.2, 0.52, 0.34, 0.4, 0.05, CREAM, 'fblrt', 0.2); basket(b, 0.75, FLOOR, 0.25, 0.9) }
}
const countHalf = (b) => { if (!b.level) return; b.box(0, 0, -0.1, 0.8, 3.1, 0.5, 0xc85a3c, 'flr'); b.box(0, 3.1, -0.1, 0.72, 5, 0.42, CREAM, 'flr'); b.box(0, 8.1, -0.1, 1.05, 0.5, 0.7, OCHRE, near(b) ? 'flrd' : 'f') } // square, against the back wall
function table(b, x, z, w, i = 0) { // tablets in piles of ten
  if (!b.level) return
  b.box(x, 0.95, z, w, 0.12, 1.1, PLANK, near(b) ? 'fblrtd' : 'ft'); if (near(b)) for (const t of both) b.box(x + t * (w / 2 - 0.5), FLOOR, z, 0.16, 0.8, 0.9, PLANK2, 'fblr')
  for (const k of range(near(b) ? round(w * 0.9) : 2)) { const h = 0.1 + 0.32 * fleck(k + i, w), n = near(b) ? round(w * 0.9) : 2; b.box(x - w / 2 + (w * (k + 0.5)) / n, 1.07, z + 0.2 * (k % 2 ? 1 : -1), near(b) ? 0.32 : w * 0.3, h, 0.42, k % 3 ? CREAM : 0xc79a5a, near(b) ? 'flrt' : 'ft') }
}
function countEnd(b) { // an end wall with its gable; z = 0 is the lot's edge, the hall lies at +z
  const X = HZ, G = RIDGE - 0.25
  const skin = (z, s) => b.flag(1, () => { sheet(b, -X, X, 0, EAVE, z, 0xffffff, s, 0.84); const t = [[-X, EAVE, z], [X, EAVE, z], [0, G, z]]; b.tri(...(s > 0 ? t : [t[1], t[0], t[2]]), 0xffffff) })
  skin(0.02, -1); if (!b.level) return
  skin(0.9, 1); for (const s of both) { sheet(b, -X, X, 0, 1.2, s > 0 ? 0.94 : -0.03, WINE, s); sheet(b, -X, X, EAVE - 0.5, EAVE, s > 0 ? 0.95 : -0.04, s > 0 ? RED : TRAV, s) }
  for (const s of both) b.quad([s * (X + 0.45), EAVE - 0.2, -0.1], [0, RIDGE - 0.2, -0.1], [0, RIDGE + 0.2, -0.1], [s * (X + 0.45), EAVE + 0.2, -0.1], P.wood)
  for (const i of range(near(b) ? 9 : 5)) { const n = near(b) ? 8 : 4, x = -X + 0.6 + ((2 * X - 1.2) * i) / n; b.box(x, 0, -0.02, 0.8, EAVE - 0.4, 0.2, TRAV, near(b) ? 'blr' : 'b'); }
  for (const [x, y, h] of [[-9, 10.4, 2], [0, 10.4, 3.4], [9, 10.4, 2]]) for (const s of both) { const z = s > 0 ? 0.95 : -0.02; b.lit(1, () => sheet(b, x - 1.2, x + 1.2, y, y + h, z, DARK, s)); if (near(b)) { for (const u of [-0.4, 0.4]) sheet(b, x + u - 0.05, x + u + 0.05, y, y + h, z + s * 0.03, TRAV, s); b.box(x, y - 0.22, z, 2.8, 0.22, 0.3, TRAV, s > 0 ? 'ftd' : 'btd') } }
  if (near(b)) for (const i of range(6)) panel(b, -X + 4.1 + i * 8.1, 1.9, 0.9, 5.6, 4.4, [RED, TEAL, OCHRE][i % 3], 1, i % 2 ? 1 : 2)
  for (const i of range(4)) table(b, -12.4 + i * 8.25, 2, 6.4, i)
  if (near(b)) for (const i of range(3)) basket(b, -8.2 + i * 8.25, FLOOR, 1.9, 1.15)
}
function countGate(b) { // a gable over the way in, breaking the eave; x = 0 in the middle of the way, z = 0 the lot's front edge
  const W = 5.4, y = EAVE + 0.1, top = 13.9, run = (top - EAVE) / ((RIDGE - EAVE) / (HZ + 0.45))
  b.tri([-W, y, 0.3], [W, y, 0.3], [0, top, 0.3], b.level ? RED : 0xc97a55); b.box(0, EAVE - 0.95, 0, 2 * W + 0.6, 1.05, 0.7, MARBLE, b.level ? 'fblrtd' : 'f')
  for (const s of both) { const tile = [[s * (W + 0.5), y - 0.25, 0.55], [0, top + 0.15, 0.55], [0, top + 0.15, -run], [s * (W + 0.5), y - 0.25, 0.5]]; b.flag(2, () => { if (s > 0) tile.reverse(); b.quad(...tile, 0xd2643a) }); if (near(b)) b.flag(2, () => { for (const k of range(5)) { const t = (k + 0.5) / 5, x = s * (W + 0.5) * (1 - t), v = y - 0.25 + (top - y + 0.4) * t; b.limb([x, v + 0.05, 0.6], [x, v + 0.05, -run * t], 0.14, 0.14, 0xe67f49, 3, false) } }) }
  if (!b.level) return
  for (const s of both) b.quad([s * (W + 0.5), y - 0.4, 0.56], [0, top - 0.05, 0.56], [0, top + 0.35, 0.56], [s * (W + 0.5), y, 0.56], MARBLE)
  letters(b, (u, v, h) => [u, v, 0.35 + h], 'DIRIBITORIVM', 0, EAVE - 0.68, 0.56, 8.6, { color: RED })
  b.at(0, y + 0.4, 0.45, () => { b.lathe([[0.7, 0], [0.95, 0.9], [0.86, 1.7]], near(b) ? 9 : 5, [0xd0a05c, 0xe8bd76]); for (const i of range(near(b) ? 5 : 1)) b.box(-0.5 + i * 0.25, 1.5, 0.1, 0.18, 0.9 + 0.2 * (i % 2), 0.4, CREAM, 'fblrt') }) // the basket, in the gable
  if (near(b)) for (const s of both) for (const i of range(3)) b.box(s * (1.8 + i * 0.75), y + 0.2, 0.34, 0.55, 1.3 - i * 0.35, 0.1, OCHRE, 'flrt')
}
// ---------------------------------------------------------------- the Navalia: ship-sheds, two slips under each gable
// One gable, 8 m wide, seen from the river; z = 0 is the lot's edge, the slips run back from it.
function shed(b, back) {
  const W = 4, y = 5.7, top = 8.9, z0 = back ? 0.05 : 0.35, z1 = -7.4
  for (const s of both) b.at(0, 0, (z0 + z1) / 2, () => slope(b, -(z0 - z1) / 2, (z0 - z1) / 2, W, y, 0, top, { step: 1.9 }), (s * pi) / 2)
  if (b.level) b.box(0, top - 0.02, (z0 + z1) / 2, 0.5, 0.26, z0 - z1, 0xe67f49, 'lrtfb')
  const g = z0 - 0.2, face = (z, s) => { const t = [[-W, y - 0.2, z], [W, y - 0.2, z], [0, top - 0.2, z]]; b.tri(...(s > 0 ? t : [t[1], t[0], t[2]]), 0xffffff) }
  b.flag(3, () => { if (!back) face(g, 1); if (b.level) face(z1 + 0.25, -1) })
  if (!b.level) return
  b.box(0, y - 0.55, g - 0.15, 2 * W, 0.4, 0.4, P.wood, near(b) ? 'fbd' : 'f'); b.box(0, y - 0.5, z1 + 0.4, 2 * W, 0.32, 0.32, P.wood, near(b) ? 'fbd' : 'b')
  if (near(b)) { for (const x of [-W, 0]) beam(b, [x, x ? 3.9 : 6.2, -1.2], [x, x ? 5.4 : 8.3, -5.4], 0.13); for (const u of both) beam(b, [0, 4.4, -1], [u * 2.1, 5.3, -1], 0.09) }
  if (back) return
  for (const s of near(b) ? both : []) b.quad([s * (W + 0.2), y - 0.35, z0 + 0.04], [0, top - 0.2, z0 + 0.04], [0, top + 0.22, z0 + 0.04], [s * (W + 0.2), y + 0.08, z0 + 0.04], CREAM)
  // An eye looks out of the gable, as from a ship's bow.
  b.at(0, 6.95, g + 0.03, () => { const eye = (r, k, h, c) => { const n = near(b) ? 8 : 4; for (const i of range(n)) { const a = (i * tau) / n, q = ((i + 1) * tau) / n; b.tri([0, 0, h], [cos(a) * r, sin(a) * r * k, h], [cos(q) * r, sin(q) * r * k, h], c) } }; eye(1.05, 0.55, 0, CREAM); eye(0.45, 1, 0.03, 0x2f6f86); if (near(b)) eye(0.2, 1, 0.05, INK) })
}
function shipFront(b) { shed(b, false) }
function shipBack(b) { // the inner end: a stone wall, a windlass to each pair of slips, oars and coils
  b.at(0, 0, 0, () => shed(b, true), pi) // (turned: its inside lies at +z)
  const h = 5.8
  b.flag(1, () => { sheet(b, -4, 4, 0, h, 0, 0xffffff, -1, 0.82); const z = 0; b.tri([4, h, z], [-4, h, z], [0, 8.75, z], 0xffffff) })
  if (!b.level) return
  b.flag(1, () => { sheet(b, -4, 4, 0, h, 0.55, 0xffffff, 1, 0.8); b.tri([-4, h, 0.55], [4, h, 0.55], [0, 8.75, 0.55], 0xffffff) }); for (const s of both) sheet(b, -4, 4, 0, 1.2, s > 0 ? 0.6 : -0.05, PITCH, s)
  for (const x of [-2, 2]) { b.lit(1, () => sheet(b, x - 0.6, x + 0.6, 3.9, 5, 0.6, DARK)); sheet(b, x - 0.6, x + 0.6, 3.9, 5, -0.05, DARK, -1); if (near(b)) for (const j of range(3)) b.limb([x - 1.3 + j * 0.36, FLOOR, 0.95], [x - 1.2 + j * 0.36, 3.4 + 0.1 * (j % 2), 0.66], 0.05, j % 2 ? 0.05 : 0.09, j % 2 ? PINE : 0xcfa067, 3, false) }
  if (near(b)) b.box(0, 0, -0.06, 0.8, h, 0.2, TUFA, 'blr')
}
function windlass(b) { // hauls a ship up; z = 0 is the lot's back edge
  if (!near(b)) return
  for (const t of both) b.box(t * 0.75, FLOOR, 0.9, 0.22, 1.5, 0.34, P.wood, 'fblrt'); b.at(-0.7, 1.05, 0.88, () => b.lathe([[0.14, 0], [0.22, 0.2], [0.22, 1.2], [0.14, 1.4]], 6, ROPE), 0, 1, 0, -pi / 2); beam(b, [-0.95, 1.6, 0.9], [-0.95, 0.5, 0.9], 0.05)
}
const shipTall = (b) => { if (!b.level) return sheet(b, -0.3, 0.3, 0, 8.3, 0, TUFA); column(b, 0, 0, 8.1, 0.36, { stone: TRAV, foot: PITCH, n: 6 }) }
const shipLow = (b) => { if (!b.level) return sheet(b, -0.3, 0.3, 0, 5.2, 0, TUFA); column(b, 0, 0, 5, 0.36, { stone: TRAV, foot: PITCH, n: 6 }) }
const shipPost = (b) => { if (!b.level) return; b.box(0, FLOOR, 0, 0.42, 5.1, 0.42, P.wood, 'fblr'); if (near(b)) b.box(0, FLOOR, 0, 0.7, 0.4, 0.7, TRAV, 'flrt') }
const shipRam = (b) => b.level && b.at(0, 3.4, 0.28, () => beak(b, 0.8), 0, 1.5) // a captured beak on a post
function shipSlip(b) { // two slips, 8 m wide, from front to back: greased runners over sleepers
  const Z = 31.2
  if (!b.level) return flat(b, -4, 4, -Z, Z, FLOOR, 0xc9a877)
  flat(b, -4, 4, -Z, Z, FLOOR, 0xd8bb8a)
  for (const x of [-2, 2]) { flat(b, x - 1.35, x + 1.35, -Z, Z, FLOOR + 0.03, 0xb08c62); if (near(b)) for (const j of range(5)) b.box(x, FLOOR, -Z + 6.2 + j * 12.4, 2.5, 0.12, 0.5, j % 3 ? PLANK2 : PLANK, 'fbt'); for (const s of both) flat(b, x + s * 0.55 - 0.14, x + s * 0.55 + 0.14, -Z, Z, FLOOR + 0.14, 0x9a7350) }
}
function shipKeel(b) { // a new ship begun: keel on its blocks, the first floor timbers across it; along z, 22 m
  if (!b.level) return
  b.box(0, FLOOR + 0.05, 0, 0.42, 0.13, 22, 0xcfa067, near(b) ? 'fblrt' : 't'); if (!near(b)) return
  for (const i of range(5)) b.box(0, FLOOR, -10 + i * 5, 1.1, 0.06, 0.5, PLANK2, 'fblrt')
  for (const i of range(9)) { const z = -8 + i * 2, w = 1.65 - 0.012 * z * z; for (const s of both) b.quad([s * 0.1, FLOOR + 0.18, z + s * 0.13], [s * 0.1, FLOOR + 0.18, z - s * 0.13], [s * w, FLOOR + 0.225, z - s * 0.13], [s * w, FLOOR + 0.225, z + s * 0.13], 0xe0b67a) }
}
function caulker(b) { // on a low stool under the turn of the hull, driving tow into a seam; the hull at +z
  if (!b.level) return
  man(b, 0, 0, 0, { sit: 0.55, hands: [[-0.24, 1.62, 0.52], [0.3, 1.45, 0.5]] }); b.box(0, 0, -0.05, 0.5, 0.34, 0.5, PLANK2, near(b) ? 'fblrt' : 'f'); if (!near(b)) return
  for (const t of both) b.limb([t * 0.16, 0.42, 0.1], [t * 0.2, 0.1, 0.62], 0.12, 0.1, SKIN, 4)
  beam(b, [0.32, 1.02, 0.5], [0.1, 1.24, 0.66], 0.035, PINE); b.box(0.06, 1.16, 0.62, 0.16, 0.18, 0.26, P.wood, 'fblrtd')
}
function shipGear(b) { // what the yard leaves lying: timber, a coil, oars, an adze and its chips
  if (!near(b)) return
  for (const i of range(near(b) ? 4 : 1)) b.box(-0.9 + 0.36 * (i % 3), FLOOR + (i > 2 ? 0.11 : 0), 0.3 * (i % 2), near(b) ? 0.32 : 1.1, 0.11, 5.4 - 0.5 * i, i % 2 ? PLANK : 0xcfa067, 'fblrt', 0.03 * i)
  coil(b, 1.2, 1.6); if (!near(b)) return
  coil(b, 1.5, 0.2, 0.42)
  for (const i of range(2)) { b.limb([0.7 + i * 0.4, FLOOR + 0.08, -4.2], [0.9 + i * 0.4, FLOOR + 0.08, -0.8], 0.05, 0.05, PINE, 3, false); flat(b, 0.52 + i * 0.4, 0.86 + i * 0.4, -5.2, -4.1, FLOOR + 0.1, i ? 0xa8322a : 0xe0b67a) }
  for (const i of range(6)) { const x = -2.1 + 0.9 * fleck(i, 1), z = -1.4 + 2.4 * fleck(i, 2); b.tri([x, FLOOR + 0.05, z], [x + 0.3, FLOOR + 0.05, z + 0.1], [x + 0.08, FLOOR + 0.05, z - 0.26], 0xf0d8a6) }
}
// A warship on the stocks, 41 m long, along x with her bow at +x; z = 0 the lot's edge, the yard at +z. Her sides are hidden under
// the turn of the hull below head height, because the wall and the solid ground leave only 2 m there.
function ship(b, bare) {
  const L = 41, M = 2.1, n = near(b) ? 14 : b.level ? 8 : 4
  const S = range(n + 1).map((i) => { const t = (i / n) * 2 - 1, a = abs(t); return { x: (t * L) / 2, w: max(0.03, (1 - a ** 3.2) ** 0.7), keel: 0.95 + (t < 0 ? 3.2 : 1.2) * a ** 7, top: 4.5 + (t < 0 ? 3.4 : 1.3) * a ** 5 } })
  const R = [[0.1, 0, 0], [0.66, 0.36, 0.32], [1.75, 0.68, 0.7], [1.95, 1, 1]] // half beam, share of the height
  const p = (q, k, s) => [q.x, q.keel + (q.top - q.keel) * R[k][1], M + s * R[k][0] * q.w]
  const ribs = bare && b.level
  for (const i of range(n)) for (const s of both) for (const k of b.level ? range(3) : [1]) {
    if (ribs && k === 2) continue
    const A = b.level ? [p(S[i], k, s), p(S[i + 1], k, s), p(S[i + 1], k + 1, s), p(S[i], k + 1, s)] : [p(S[i], 0, s), p(S[i + 1], 0, s), p(S[i + 1], 3, s), p(S[i], 3, s)]
    b.quad(...(s > 0 ? A : [A[1], A[0], A[3], A[2]]), bare ? (k ? 0xcfa067 : PLANK) : k === 2 ? (near(b) ? b.jit(0x9c3b2b, 0.05) : 0x9c3b2b) : k ? 0x5b3a30 : PITCH)
  }
  if (!b.level) return
  if (ribs) { for (const i of range(near(b) ? 19 : 9)) { const m = near(b) ? 18 : 8, t = (i / m) * 1.8 - 0.9, a = abs(t), q = { x: (t * L) / 2, w: (1 - a ** 3.2) ** 0.7, keel: 0.95 + (t < 0 ? 3.2 : 1.2) * a ** 7, top: 4.5 + (t < 0 ? 3.4 : 1.3) * a ** 5 }; for (const s of both) beam(b, p(q, 2, s), [q.x, q.top + 0.35, M + s * 1.95 * q.w], 0.11, 0xe0b67a) } for (const s of near(b) ? both : []) for (const i of range(n)) beam(b, p(S[i], 3, s), p(S[i + 1], 3, s), 0.08, PLANK) }
  else {
    for (const i of range(n)) b.quad([S[i].x, S[i].top - 0.5, M + 1.8 * S[i].w], [S[i + 1].x, S[i + 1].top - 0.5, M + 1.8 * S[i + 1].w], [S[i + 1].x, S[i + 1].top - 0.5, M - 1.8 * S[i + 1].w], [S[i].x, S[i].top - 0.5, M - 1.8 * S[i].w], i % 2 ? PLANK : 0xcfa067)
    for (const s of both) { for (const i of range(n)) beam(b, p(S[i], 3, s), p(S[i + 1], 3, s), 0.11, OCHRE); if (near(b)) for (const j of range(12)) { const x = -13 + j * 2.2; b.quad([x - 0.16, 3.62, M + s * 1.97], [x + 0.16, 3.62, M + s * 1.97], [x + 0.16, 3.94, M + s * 1.99], [x - 0.16, 3.94, M + s * 1.99], INK) } // oar holes
      b.at(L / 2 - 3.6, 3.9, M + s * 1.62, () => { const r = 0.5; b.quad([-r * 1.4, 0, 0], [0, -r, 0], [r * 1.4, 0, 0], [0, r, 0], CREAM); b.quad([-r * 0.45, 0, 0.03 * s], [0, -r * 0.45, 0.03 * s], [r * 0.45, 0, 0.03 * s], [0, r * 0.45, 0.03 * s], INK) }, s * 0.42) }
    b.at(L / 2 - 1.2, 1.9, M, () => beak(b, 1.7), pi / 2, 1.9)
  }
  // The stem, the curl of the stern, the blocks and the shores.
  beam(b, [L / 2 - 0.3, 2.1, M], [L / 2 + 0.7, 6.9, M], 0.2, bare ? PLANK : 0x9c3b2b)
  const curl = [[-L / 2 + 0.4, 4.2], [-L / 2 - 0.9, 7], [-L / 2 - 0.6, 9], [-L / 2 + 0.8, 10], [-L / 2 + 2, 9.4]]; for (const i of range(curl.length - 1)) b.limb([...curl[i], M], [...curl[i + 1], M], 0.26 - i * 0.03, 0.23 - i * 0.03, bare ? PLANK : OCHRE, near(b) ? 5 : 3, false)
  for (const i of range(near(b) ? 7 : 3)) { const m = near(b) ? 6 : 2, x = -15 + (30 * i) / m; b.box(x, 0, M, 0.8, 0.98, 1, PLANK2, near(b) ? 'fblr' : 'f') }
  if (near(b)) for (const i of range(6)) beam(b, [-14 + i * 5.6, FLOOR, 2.85], [-14 + i * 5.6, 2.3, 2.5], 0.08, PINE)
}
function shipWall(b) { // 21.25 m of the yard's low side wall
  const L = 21.25
  b.flag(1, () => { sheet(b, -L / 2, L / 2, 0, 2.7, 0.03, 0xffffff, -1, 0.84); if (b.level) sheet(b, -L / 2, L / 2, 0, 2.7, 0.97, 0xffffff, 1, 0.84) })
  if (!b.level) return
  b.flag(2, () => { b.quad([-L / 2, 2.62, 1.15], [L / 2, 2.62, 1.15], [L / 2, 3.05, 0.5], [-L / 2, 3.05, 0.5], 0xd2643a); b.quad([L / 2, 2.62, -0.15], [-L / 2, 2.62, -0.15], [-L / 2, 3.05, 0.5], [L / 2, 3.05, 0.5], 0xd2643a) })
  for (const s of both) sheet(b, -L / 2, L / 2, 0, 0.9, s > 0 ? 1 : 0, PITCH, s)
  if (near(b)) for (const i of range(5)) b.box(-L / 2 + 2.1 + i * 4.25, 0, 0.02, 0.6, 2.6, 0.14, TUFA, 'blr')
}
function shipTools(b) { // pitch on the fire, planks, coils: what stands behind the ships
  if (!b.level) return
  b.at(0, FLOOR, 2, () => { b.lathe([[0.6, 0], [0.55, 0.5]], near(b) ? 8 : 5, TUFA2); b.lit(2, () => flat(b, -0.35, 0.35, -0.35, 0.35, 0.52, 0xff8a3c)); b.lathe([[0.3, 0.6], [0.62, 0.95], [0.66, 1.4], [0.56, 1.42]], near(b) ? 8 : 5, 0x3a3533); b.lathe([[0.58, 1.34], [0, 1.36]], near(b) ? 8 : 5, 0x1c1614) }); lamp(b, 0, 1, 2.4, 3, 0, 2.6)
  for (const i of range(near(b) ? 4 : 1)) b.box(-3.4, FLOOR + i * 0.2, 2 + 0.1 * (i % 2), 3.8 - i * 0.2, near(b) ? 0.17 : 0.7, 0.9, i % 2 ? PLANK : 0xcfa067, 'fblrt')
  if (near(b)) for (const x of [2, 3.2]) b.at(x, FLOOR, 1.95, () => b.lathe([[0.55, 0], [0.62, 0.15], [0.5, 0.45], [0.2, 0.45]], 8, ROPE))
}
// ---------------------------------------------------------------- the salt merchants: a row of whitewashed vaults behind an arcade
const SB = 9 // one vault's width
function saltBay(b) { // z from -12.3 (back) to 12.3; the front at +z
  const W = SB / 2, zb = -12, zv = 4.2, spring = 4.6, r = 4.05, n = near(b) ? 9 : b.level ? 5 : 3
  const V = (a, R, z) => [-cos(a) * R, spring + sin(a) * R * 0.92, z]
  // The vault's back, white as what lies under it.
  b.flag(1, () => { for (const i of range(n)) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, k = 0.55; b.quad(V(a, r + k, zv), V(a, r + k, zb), V(c, r + k, zb), V(c, r + k, zv), near(b) ? b.jit(0xffffff, 0.06) : 0xffffff) } })
  const wall = (z, s, open) => { const R = r + 0.55, o = open ? 2.5 : 0; b.flag(1, () => { // the end wall, round-topped, with its opening
    for (const i of range(n)) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, A = V(a, R, z), D = V(c, R, z), lo = open ? (p) => [max(-o, min(o, p[0])), abs(p[0]) >= o ? spring - 0.4 : spring - 0.4 + sqrt0(o * o - p[0] * p[0]) * 0.92, z] : (p) => [p[0], spring, z]; const q = [lo(A), lo(D), D, A]; b.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), 0xffffff) }
    if (open) for (const t of both) sheet(b, min(t * W, t * o), max(t * W, t * o), 0, spring - 0.4, z, 0xffffff, s, 0.85); else sheet(b, -W, W, 0, spring + 0.02, z, 0xffffff, s, 0.85) }) }
  const sqrt0 = (v) => Math.sqrt(max(0, v))
  wall(zb, -1, false)
  if (!b.level) { sheet(b, -W, W, 0, spring, zv, 0xe8d6b8); return slope(b, -W, W, 12.2, 5, zv, 6.9) }
  wall(zv, 1, true); b.flag(1, () => { for (const t of both) sheet(b, min(t * W, t * 2.4), max(t * W, t * 2.4), 4.2, 6.9, zv - 0.06, 0xffffff, 1, 0.9); sheet(b, -2.4, 2.4, 6.4, 6.9, zv - 0.06, 0xffffff) }) // (closes the valleys behind the roof)
  for (const t of [-1.9, 0, 1.9]) if (near(b)) b.lit(0, () => sheet(b, t - 0.3, t + 0.3, 4, 5.3, zb - 0.03, DARK, -1)); sheet(b, -W, W, 0, 1.1, zb - 0.03, WINE, -1); if (near(b)) b.box(-W, 0, zb - 0.1, 0.9, spring + 0.6, 0.6, TUFA, 'blrt')
  // Inside the mouth: three metres of vault, then dark.
  const z2 = zv - 3.2, o = 2.5, m = near(b) ? 6 : 3
  for (const i of range(m)) { const a = (pi * i) / m, c = (pi * (i + 1)) / m, q = (t, z) => [-cos(t) * o, spring - 0.4 + sin(t) * o * 0.92, z]; b.quad(q(c, zv), q(a, zv), q(a, z2), q(c, z2), 0xcab28c, 0.9, 0.9, 0.5, 0.5); b.tri([0, spring - 0.4, z2], q(c, z2), q(a, z2), 0x5a4030) }
  for (const t of both) b.quad(...((q) => (t < 0 ? q : [q[1], q[0], q[3], q[2]]))([[t * o, 0, zv], [t * o, 0, z2], [t * o, spring - 0.4, z2], [t * o, spring - 0.4, zv]]), 0xcab28c, 0.9, 0.5, 0.5, 0.9); sheet(b, -o, o, 0, spring - 0.4, z2, 0x5a4030)
  // The walk in front: one arch to a vault, under a tiled lean-to with a closed ceiling.
  const zf = 11.6, D = 0.9, ao = 3.2, as = 2.9, top = 5
  slope(b, -W, W, 12.35, top - 0.05, zv - 0.1, 6.95, { rows: 2, ends: [0, 0], step: 1.5 })
  for (const [z, s] of near(b) ? [[zf, 1], [zf - D, -1]] : [[zf, 1]]) { const k = near(b) ? 8 : 4; for (const i of range(k)) { const a = pi * (i / k), c = pi * ((i + 1) / k), q = (t) => [-cos(t) * ao, as + sin(t) * 1.75, z], A = q(a), E = q(c), Q = [A, E, [E[0], top - 0.2, z], [A[0], top - 0.2, z]]; b.quad(...(s > 0 ? Q : [Q[1], Q[0], Q[3], Q[2]]), TUFA); if (s > 0) { b.quad(E, A, [A[0], A[1], zf - D], [E[0], E[1], zf - D], TUFA2); if (near(b)) { const f = 1.13, g = (t) => [-cos(t) * ao * f, as + sin(t) * 1.75 * f, z + 0.05], G = g(a), H = g(c), y = (p) => [p[0], min(p[1], top - 0.22), p[2]]; b.quad([A[0], A[1], z + 0.05], [E[0], E[1], z + 0.05], y(H), y(G), i % 2 ? TRAV : MARBLE) } } } }
  for (const t of both) { b.box(t * (W - 0.65), 0, zf - D / 2, 1.3, top - 0.2, D, TUFA, near(b) ? 'fblr' : 'fr'); if (near(b)) { b.box(t * (W - 0.7), as - 0.25, zf - D / 2, 1.4, 0.25, D + 0.2, TRAV, 'fblrd'); b.box(t * (W - 0.69), 0, zf - D / 2, 1.38, 1, D + 0.12, WINE, 'fblrt') } }
  flat(b, -W, W, z2, 11.65, 0.5, 0xd9bd8e); sheet(b, -W, W, 0, 0.5, 11.65, TRAV); if (near(b)) b.box(0, 0, 12, 2 * W, 0.26, 0.4, TRAV, 'ft') // the loading floor
}
function saltPatch(b) { // the back wall has seen weather: damp from the ground, drips from the valley, new plaster, bare brick
  if (!near(b)) return
  const z = zBack - 0.04, q = (p, c) => b.quad(...p.map(([x, y]) => [x, y, z]), c)
  q([[4.4, 1.1], [-4, 1.1], [-3.1, 1.9], [3.6, 1.6]], 0xcdb088); q([[-3.7, 1.8], [-4.4, 1.8], [-4.4, 5], [-3.9, 5]], 0xc9ab82); q([[3.4, 2.3], [1.7, 2.1], [1.9, 3.4], [3.1, 3.6]], 0xf4e6cc)
  q([[-1.6, 1.3], [-3.2, 1.2], [-2.9, 2.5], [-1.9, 2.2]], 0xb9674a); for (const i of range(3)) b.quad([-1.8 - 0.1 * i, 1.55 + i * 0.3, z - 0.03], [-3 + 0.05 * i, 1.55 + i * 0.3, z - 0.03], [-3 + 0.05 * i, 1.6 + i * 0.3, z - 0.03], [-1.8 - 0.1 * i, 1.6 + i * 0.3, z - 0.03], 0xe6cba0)
}
const zBack = -12.03
function saltHoist(b) { // at the back: a loading door above, a sack on its rope, a barred door below
  if (!b.level) return
  const z = zBack - 0.03
  sheet(b, -1.15, 1.15, 0, 2.9, z - 0.05, P.wood, -1); sheet(b, -1, 1, 4, 5.9, z - 0.05, DARK, -1); b.box(0, 5.95, z - 0.5, 0.26, 0.26, 1.3, P.wood, near(b) ? 'fblrtd' : 'lr')
  if (!near(b)) return
  for (const t of both) { b.box(t * 1.25, 0, z - 0.06, 0.24, 3, 0.16, TRAV, 'blr'); b.box(t * 1.12, 3.9, z - 0.06, 0.2, 2.1, 0.14, TUFA, 'blr') }
  b.box(0, 3, z - 0.08, 2.9, 0.26, 0.24, TRAV, 'blrtd'); b.box(0, 3.72, z - 0.1, 2.5, 0.2, 0.3, PLANK2, 'blrtd'); for (const y of [0.8, 2]) b.box(0, y, z - 0.08, 2.1, 0.16, 0.08, 0x5b5a5e, 'btd')
  b.limb([0, 4.1, z - 0.85], [0, 6, z - 0.85], 0.04, 0.04, ROPE, 3, false); b.at(0, 2.75, z - 0.85, () => bag(b, P.sack), 0, 0.95)
}
function saltEnd(b) { // the walk's end, closed: x = 0 the outside
  if (!b.level) return
  b.box(0.1, 0, 7.9, 0.5, 5.2, 7.6, TUFA, 'lrfb'); const t = [[-0.15, 5.1, 4.1], [-0.15, 5.1, 11.8], [-0.15, 6.7, 4.1]]; b.tri(...t, TUFA); b.lit(1, () => b.quad([-0.17, 2, 7], [-0.17, 2, 8.8], [-0.17, 4, 8.8], [-0.17, 4, 7], DARK))
}
const heap = (b, x, z, r, h, y = 0.5, c = SALT) => b.at(x, y, z, () => b.lathe(near(b) ? [[r, 0, 0.88], [r * 0.62, h * 0.45], [r * 0.2, h * 0.88], [0, h]] : [[r, 0, 0.88], [0, h]], near(b) ? 9 : b.level ? 6 : 4, c))
function saltHeap(b) { heap(b, 0, 3, 2.2, 2.5); if (!b.level) return; heap(b, 1.7, 5.4, 1.1, 1, 0.5); if (near(b)) { beam(b, [-1.6, 0.6, 5.2], [-0.6, 2.7, 4.1], 0.05); b.box(-1.62, 0.5, 5.3, 0.5, 0.5, 0.08, PLANK2, 'fblrt', 0.4) } basket(b, -2.3, 0.5, 6.4, 1.3); basket(b, -3.1, 0.5, 6.9, 1.2) }
const bag = (b, c) => b.at(0, 0.3, 0, () => b.lathe([[0.16, -0.72], [0.42, -0.42], [0.42, 0.36], [0.1, 0.66], [0.2, 0.84]], 6, c), 0, [1.45, 1, 0.76], pi / 2)
function saltSacks(b) { if (!b.level) return b.box(0, 0.5, 5.6, 5, 1.2, 1.4, 0xd9b67e, 'ft'); for (const [j, n] of (near(b) ? [4, 3, 1] : [2, 1]).entries()) for (const i of range(n)) { const w = near(b) ? 1.32 : 2.6; b.at((i - (n - 1) / 2) * w, 0.5 + j * (near(b) ? 0.56 : 0.8), 5.6 + 0.14 * (i % 2), () => (near(b) ? bag(b, i % 3 ? P.sack : 0xe6cfa2) : b.box(0, 0, 0, w, 0.8, 1.3, P.sack, 'flrt'))) } heap(b, 0, 2.6, 1.7, 1.6) }
function saltScale(b) { // a steelyard big enough for a sack
  if (!b.level) return
  for (const t of both) beam(b, [t * 1.5, 0.5, 6.3], [0, 4.3, 6.3], 0.12, P.wood); beam(b, [0, 0.5, 4.8], [0, 4.3, 6.3], 0.12, P.wood); beam(b, [-1.3, 3.42, 6.5], [2.1, 3.62, 6.5], 0.07, BRONZE)
  b.at(-1.1, 1.3, 6.5, () => { b.lathe([[0.5, 0], [0.66, 0.14]], near(b) ? 8 : 5, BRONZE); if (near(b)) { for (const i of range(3)) b.limb([cos(i * 2.1) * 0.6, 0.12, sin(i * 2.1) * 0.6], [0, 2.1, 0], 0.03, 0.03, INK, 3, false); b.at(0, 0.12, 0, () => bag(b, P.sack), 0.4, 0.75) } }); b.box(1.5, 2.8, 6.5, 0.3, 0.45, 0.3, 0x5b5a5e, 'fblrtd')
  heap(b, 0, 2.4, 1.6, 1.5); if (near(b)) for (const i of range(2)) amphora(b, 2.3 + (i % 2) * 0.55, 0.5, 5.6 + i * 0.45, 1.05)
}
function saltDoor(b) { // a shut vault: an iron-bound door
  if (!b.level) return
  sheet(b, -2.5, 2.5, 0.5, 4.2, 4.0, P.wood); const m = near(b) ? 6 : 3; for (const i of range(m)) { const a = (pi * i) / m, c = (pi * (i + 1)) / m; b.tri([0, 4.2, 4], [cos(a) * 2.5, 4.2 + sin(a) * 2.3, 4], [cos(c) * 2.5, 4.2 + sin(c) * 2.3, 4], PLANK2) }
  if (near(b)) { for (const y of [1, 2.4, 3.8]) b.box(0, y, 4.05, 4.9, 0.18, 0.1, 0x5b5a5e, 'ftd'); b.box(0, 0.5, 4.04, 0.12, 3.7, 0.08, INK, 'flr'); b.box(0.5, 2.05, 4.12, 0.3, 0.3, 0.1, C.gold, 'flrtd'); for (const i of range(2)) amphora(b, -2.9 + i * 0.7, 0.5, 5.4 + 0.3 * (i % 2), 1.1, i % 2 ? P.clay : P.clayPale) }
}
function saltSign(b) { // over the middle arches: a raised front with the trade's name and a hoist
  b.box(0, 5, 11.6, 7.2, 2.5, 0.7, CREAM, b.level ? 'fblrtd' : 'f'); b.tri([-3.7, 7.5, 11.95], [3.7, 7.5, 11.95], [0, 9, 11.95], CREAM); if (!b.level) return
  b.tri([3.7, 7.5, 11.25], [-3.7, 7.5, 11.25], [0, 9, 11.25], CREAM); for (const s of both) b.at(0, 0, 11.6, () => slope(b, -0.6, 0.6, 3.95, 7.4, 0, 9.1, { step: 0.6 }), (s * pi) / 2)
  letters(b, (u, v, h) => [u, v, 11.96 + h], 'SAL', 0, 5.45, 1.5, 4.4, { color: RED, thick: 0.17 }); heap(b, 0, 11.98, 0.75, 0.9, 7.55)
}
function mule(b) { // a pack mule with two sacks, waiting; faces +z
  if (!b.level) return
  const c = 0x8b8580, d = dim(c, 0.6); b.at(0, 1.45, 0, () => b.lathe(near(b) ? [[0, -1.1], [0.8, -0.95], [1, -0.3], [0.95, 0.5], [0.6, 1], [0, 1.1]] : [[0.7, -1], [1, 0], [0.7, 1], [0, 1.05]], near(b) ? 6 : 4, c), 0, [0.42, 0.95, 0.44], pi / 2)
  for (const u of both) for (const v of both) b.box(u * 0.23, 0, v * 0.68, 0.18, 1.35, 0.2, d, near(b) ? 'fblr' : 'fr'); b.limb([0, 1.6, 0.68], [0, 2.4, 1.45], 0.21, 0.19, c, 5, false); b.limb([0, 2.48, 1.33], [0, 2.18, 2], 0.22, 0.14, c, 5)
  if (near(b)) { for (const u of both) { b.box(u * 0.16, 2.5, 1.4, 0.08, 0.42, 0.06, c, 'fblrt'); b.at(u * 0.6, 1.2, 0, () => bag(b, P.sack), 0, 0.7) } b.limb([0, 1.6, -0.95], [0, 0.6, -1.07], 0.07, 0.05, d, 4, false) } else b.box(0, 1.2, 0, 1.6, 0.5, 0.9, P.sack, 'fblrt')
}
// ---------------------------------------------------------------- the Portico of Livia: white walks, old pictures, one vine
function liviaFront(b) { // 12 m; z = 0 is the lot's front edge
  const X = 6
  b.box(0, FLOOR + 5, -0.95, 2 * X, 0.62, 1.7, MARBLE, b.level ? 'fbd' : 'f'); slope(b, -X, X, 0.5, 5.85, -2.1, 6.95, { ends: [0, 0] }); slope(b, -X, X, -5.1, 5.6, -2.1, 6.95, { ends: [0, 0] })
  if (!b.level) return
  b.box(0, 5.3, -4.5, 2 * X, 0.24, 0.24, CREAM, near(b) ? 'fbd' : 'b'); if (!near(b)) return
  for (const x of [-4, 0, 4]) beam(b, [x, 4.2, -1.7], [x, 5.35, -4.4], 0.1, CREAM)
  for (const i of range(4)) { const x = -X + 1.5 + i * 3; b.at(x, FLOOR + 5.31, -0.08, () => { b.quad([-1.2, 0.1, 0], [0, -0.2, 0], [1.2, 0.1, 0], [0, 0, 0], GREEN) }) } // garlands on the beam
}
const liviaColumn = (b) => column(b, 0, 0, 5, 0.3, { stone: MARBLE, cap: MARBLE, kind: 'leafy', n: 6 })
const liviaInner = (b) => { if (!b.level) return; b.box(0, FLOOR, 0, 0.44, 4.7, 0.44, CREAM, 'fblr'); if (near(b)) b.box(0, FLOOR + 4.6, 0, 0.7, 0.4, 0.7, CREAM, 'fblrd') } // the second row
const liviaHalf = (b) => { if (!b.level) return; b.box(0, 0, -0.2, 0.62, 4.75, 0.55, MARBLE, 'flr'); b.box(0, 4.75, -0.2, 0.85, 0.3, 0.75, MARBLE, near(b) ? 'flrd' : 'f'); if (near(b)) b.box(0, 0, -0.2, 0.8, 0.4, 0.7, SHADE, 'flrt') }
function liviaRail(b) { // a lattice between two columns, 3.2 m, with flowers behind it
  if (!b.level) return
  b.box(0, 0.95, 0, 3.2, 0.14, 0.2, MARBLE, near(b) ? 'fbt' : 'ft'); b.box(0, 0, 0, 3.2, 0.3, 0.2, MARBLE, near(b) ? 'fbt' : 'f'); if (!near(b)) return sheet(b, -1.6, 1.6, 0.3, 0.95, 0, SHADE)
  for (const i of range(3)) for (const s of both) { const x = -1.07 + i * 1.07, w = 0.06; b.quad([x - s * 0.5 - w, 0.3, 0.03 * s], [x - s * 0.5 + w, 0.3, 0.03 * s], [x + s * 0.5 + w, 0.95, 0.03 * s], [x + s * 0.5 - w, 0.95, 0.03 * s], MARBLE) }
  for (const i of [round(fleck(1, 2))]) b.at(0, 0.95, 0.25, () => { b.lathe([[0.4, -0.2], [0.55, 0.12], [0, 0.55]], 4, i % 2 ? GREEN : GREEN2); b.lathe([[0.17, 0.3], [0, 0.62]], 3, [0xd4553c, 0xf0dfbc][i]) })
}
function liviaBack(b) { // 12 m; z = 0 is the lot's back edge, the court at +z
  const X = 6, h = 6.2
  b.flag(1, () => sheet(b, -X, X, -2, h, 0, 0xffffff, -1, 0.8)); slope(b, -X, X, 4.7, 5.25, -0.35, 6.95, { ends: [0, 0] }); if (!b.level) return
  b.flag(1, () => sheet(b, -X, X, 0, h, 0.5, 0xffffff, 1, 0.82)); sheet(b, -X, X, 0, 1.15, 0.53, WINE); sheet(b, -X, X, 4.95, 5.2, 0.53, OCHRE); b.box(0, 5.02, 1, 2 * X, 0.3, 0.4, MARBLE, near(b) ? 'fbd' : 'f')
  if (near(b)) for (const x of [-4, 0, 4]) { beam(b, [x, 4.1, 1.2], [x, 5.15, 4], 0.1, CREAM); b.box(x, -2, -0.1, 0.8, h + 1.6, 0.3, TUFA, 'blr') }
  for (const i of range(3)) picture(b, -4 + i * 4 + 0, 1.75, 0.5, 2.6, 2.4, i)
}
function liviaSide(b) { // the whole short side, 33.75 m; z = 0 the lot's edge
  const X = 16.875, h = 6.2
  b.flag(1, () => sheet(b, -X, X, -2, h, 0, 0xffffff, -1, 0.8)); slope(b, -X, X, 3.7, 5.3, -0.35, 6.95); if (!b.level) return
  b.flag(1, () => sheet(b, -X, X, 0, h, 0.9, 0xffffff, 1, 0.82)); sheet(b, -X, X, 0, 1.15, 0.93, WINE); b.box(0, 5.02, 2.4, 2 * X, 0.32, 0.4, MARBLE, near(b) ? 'fbd' : 'f')
  for (const s of both) for (const i of range(3)) { column(b, s * (3.4 + i * 3.9), 2.4, 4.85, 0.27, { kind: 'leafy', n: 6 }); picture(b, s * (5.35 + i * 3.9), 1.75, 0.9, 2.6, 2.4, i + (s > 0 ? 1 : 0)) }
  if (near(b)) for (const i of range(7)) b.box(-15 + i * 5, -2, -0.1, 0.8, h + 1.6, 0.3, TUFA, 'blr')
}
function concord(b) { // an altar under a little gable of its own, let into the middle of a short side
  if (!b.level) return
  sheet(b, -2.5, 2.5, 1.15, 5, 0.96, RED); b.box(0, 0, 1.95, 4.6, 0.36, 1.9, TRAV, 'flrt'); for (const s of both) column(b, s * 1.8, 2.5, 4, 0.2, { y: 0.36, n: 6, stone: OCHRE, cap: MARBLE })
  b.box(0, 4.3, 2.5, 4.5, 0.42, 0.5, MARBLE, 'fblrtd'); b.tri([-2.4, 4.72, 2.75], [2.4, 4.72, 2.75], [0, 5.9, 2.75], C.gold); for (const s of both) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * 2.5, 4.66, 2.85], [s * 2.5, 4.66, 1], [0, 5.98, 1], [0, 5.98, 2.85]]), MARBLE)
  b.box(0, 0.36, 2, 1.7, 1.15, 0.9, MARBLE, 'flrt'); if (near(b)) { b.box(0, 1.5, 2, 1.95, 0.16, 1.1, MARBLE, 'fblrtd'); b.box(0, 0.36, 2, 1.9, 0.2, 1.06, MARBLE, 'flrt'); letters(b, (u, v, h) => [u, v, 2.75 + h], 'CONCORDIAE', 0, 4.38, 0.26, 3.5, { color: RED, h: 0.01 }) // two joined hands on the altar
    beam(b, [-0.5, 0.9, 2.5], [0.04, 0.95, 2.52], 0.1, SHADE); beam(b, [0.5, 0.9, 2.5], [-0.04, 0.95, 2.54], 0.1, C.gold) }
  b.lit(2, () => b.at(0, 1.66, 2, () => b.lathe([[0.26, 0], [0.2, 0.2], [0, 0.75]], 5, C.flame))); lamp(b, 0, 2.4, 2.6, 4)
}
function fountain(b) {
  if (!b.level) return
  sheet(b, -2.5, 2.5, 1.15, 5, 0.96, TEAL); b.box(0, 0, 1.95, 4.8, 0.9, 1.9, MARBLE, 'flr'); for (const [x, z, w, d] of [[0, 2.8, 4.8, 0.24], [-2.28, 1.95, 0.24, 1.9], [2.28, 1.95, 0.24, 1.9]]) flat(b, x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0.9, MARBLE); flat(b, -2.2, 2.2, 1, 2.7, 0.78, WATER)
  for (const x of near(b) ? [-1.2, 0, 1.2] : [0]) { b.at(x, 2.1, 0.98, () => b.lathe([[0.36, 0], [0.32, 0.2], [0.12, 0.34]], near(b) ? 7 : 5, C.gold), 0, 1, pi / 2); if (near(b)) for (const k of range(2)) b.quad([x - 0.06, 2.05 - k * 0.55, 1.3 + k * 0.28], [x + 0.06, 2.05 - k * 0.55, 1.3 + k * 0.28], [x + 0.07, 1.5 - k * 0.7, 1.58 + k * 0.1], [x - 0.07, 1.5 - k * 0.7, 1.58 + k * 0.1], 0xcfe6e2) }
}
const leaf = (b, x, y, z, a, l, c) => { const u = cos(a), v = -sin(a), w = l * 0.36, q = (e, f, h) => [x + u * e * l + v * f * w, y + h, z + v * e * l - u * f * w]; b.quad(q(0.06, 0, 0.05), q(0.55, 1, -0.1), q(1, 0, -0.14), q(0.55, -1, -0.1), c) }
function liviaGate(b) { // over the way in: a gable with a wreath, and the old vine come over the roof; z = 0 the lot's front edge
  const W = 4.6, y = 7.1, top = 9.5
  b.box(0, 5.2, -0.6, 2 * W, 1.95, 1.5, MARBLE, b.level ? 'fblrd' : 'f'); b.tri([-W, y, 0.1], [W, y, 0.1], [0, top, 0.1], b.level ? RED : 0xd9a58a); if (!b.level) return
  b.tri([W, y, -2.2], [-W, y, -2.2], [0, top, -2.2], CREAM); for (const s of both) b.at(0, 0, -1, () => slope(b, -1.3, 1.3, W + 0.3, y, 0, top + 0.2, { step: 1.3 }), (s * pi) / 2)
  letters(b, (u, v, h) => [u, v, 0.16 + h], 'PORTICVS LIVIAE', 0, 6.35, 0.52, 7.6, { color: RED })
  const k = near(b) ? 10 : 5; for (const i of range(k)) { const e = (i / k) * tau, f = ((i + 0.8) / k) * tau, o = 0.62, n = 0.36; b.quad([cos(e) * n, 8 + sin(e) * n, 0.14], [cos(e) * o, 8 + sin(e) * o, 0.14], [cos(f) * o, 8 + sin(f) * o, 0.14], [cos(f) * n, 8 + sin(f) * n, 0.14], C.gold) }
  const n = near(b) ? 26 : 8; b.sway(0.03, () => { for (const s of both) for (const i of range(n / 2)) { // down over the eave on both sides, and hanging
    const t = fleck(i, s + 3), x = s * (W + 0.3 + 3.4 * fleck(i, s + 9)), z = 0.4 - 2.2 * t, h = 6.05 + 1.05 * t, c = [GREEN2, 0x6f8d42, 0x93aa52][i % 3]
    if (!near(b)) { b.quad([x - 0.9, h, z + 0.5], [x + 0.9, h, z + 0.5], [x + 0.9, h + 0.3, z - 0.5], [x - 0.9, h + 0.3, z - 0.5], c); continue }
    for (const j of range(3)) leaf(b, x, h + 0.12, z, i + j * 2.1, 0.95, c); if (i % 3 === 0) { const l = 1 + 1.2 * fleck(i, 4); for (const j of range(2)) b.quad([x - 0.34, 5.9 - l * (j + 1) * 0.5, 0.62], [x, 5.6 - l * (j + 1) * 0.5, 0.66], [x + 0.34, 5.9 - l * (j + 1) * 0.5, 0.62], [x, 6.25 - l * j * 0.5, 0.62], c) }
  } })
}
function vine(b) { // 8 m of trellis hung over the court from one walk's eave to the other's: x along the walk, z across
  const z0 = -12.1, z1 = 11.7, y = (t) => 5.45 - 0.9 * 4 * t * (1 - t) * 0.75, X = 3.5
  if (!b.level) { for (const x of [-1.9, 1.9]) b.quad([x - 1, 4.9, z1], [x + 1, 4.9, z1], [x + 1, 4.9, z0], [x - 1, 4.9, z0], GREEN); return }
  const at = (x, t) => [x, y(t), z1 + (z0 - z1) * t], n = near(b) ? 6 : 3
  for (const x of near(b) ? [-X, 0, X] : [-X, X]) for (const i of range(n)) { const p = at(x, i / n), q = at(x, (i + 1) / n); b.quad([x - 0.05, p[1], p[2]], [x + 0.05, p[1], p[2]], [x + 0.05, q[1], q[2]], [x - 0.05, q[1], q[2]], P.wood) }
  if (near(b)) for (const i of range(7)) { const p = at(0, (i + 0.5) / 7); b.box(0, p[1] + 0.03, p[2], 2 * X + 0.4, 0.09, 0.1, P.wood, 'fbd') }
  // Leaves in clusters: three small ones, folded along the middle, round one stalk.
  const m = near(b) ? 30 : 18
  b.sway(0.03, () => { for (const i of range(m)) {
    const t = (i + 0.5) / m, x = near(b) ? (i % 3 - 1) * X + 0.5 * (fleck(i, 3) - 0.5) : (((i * 0.618) % 1) * 2 - 1) * X, p = at(x, t), a = fleck(i, 7) * tau, c = [GREEN2, 0x6f8d42, 0x93aa52][i % 3], y0 = p[1] + 0.14 + 0.1 * (i % 3)
    if (!near(b)) { const e = 1.1; b.quad([x - e, y0, p[2]], [x, y0, p[2] + e], [x + e, y0, p[2]], [x, y0, p[2] - e], c); continue }
    for (const j of range(5)) leaf(b, x + 0.75 * (fleck(i, j + 11) - 0.5), y0 - 0.12 * (j % 2), p[2] + 1.5 * (fleck(j, i + 5) - 0.5), a + j * 1.3, 0.62 + 0.2 * fleck(j, i), b.jit(c, 0.12))
  } })
  if (near(b)) for (const i of range(6)) { const p = at((fleck(i, 1) * 2 - 1) * (X - 0.4), (i + 0.7) / 6.6); b.at(p[0], p[1] - 0.42, p[2], () => b.lathe([[0, 0], [0.13, 0.24], [0.09, 0.44]], 4, i % 3 ? 0x5b2f52 : 0x7b3f63)) }
}
function vineStem(b) { // where it grows from the ground: one old stem, thick as a man
  if (!b.level) return
  for (const [p, q, r, e] of [[[0, 0, 2], [0.5, 1.7, 2.1], 0.34, 0.26], [[0.5, 1.7, 2.1], [0, 3.4, 2], 0.26, 0.22], [[0, 3.4, 2], [0.7, 5.2, 3.6], 0.22, 0.14], [[0.2, 3, 2], [-1.6, 5, 3.6], 0.17, 0.1]]) b.limb(p, q, r, e, 0x7a5a3c, near(b) ? 6 : 4, false)
}
function vinedresser(b) { // on a block beside the old stem, cutting grapes, his basket below
  if (!b.level) return
  b.box(0, 0, 0, 0.8, 0.7, 0.7, TRAV, near(b) ? 'fblrt' : 'f'); man(b, 0, 0, 0, { y: 0.7, hands: [[-0.34, 2, 0.4], [0.3, 1.9, 0.45]] }); if (!near(b)) return
  basket(b, 0.85, FLOOR, 0.1, 1.1); for (const [x, y] of [[0.32, 2.35], [0.75, 0.95], [0.95, 0.98]]) b.at(x, y, x < 0.5 ? 0.5 : 0.1, () => b.lathe([[0, 0], [0.14, 0.2], [0.08, 0.4]], 5, 0x5b2f52))
}
function benchSeat(b) { // two on a marble bench, talking
  if (!b.level) return
  b.box(0, 0.55, 0, 2.5, 0.16, 0.75, MARBLE, near(b) ? 'fblrtd' : 'ft'); if (near(b)) for (const t of both) b.box(t * 0.95, FLOOR, 0, 0.24, 0.4, 0.6, SHADE, 'fblr')
  for (const t of both) { man(b, t * 0.55, 0, -t * 0.6, { sit: 0.05, c: t > 0 ? 0xc7588a : CREAM, hands: [[-0.24, 0.95, 0.36], t > 0 ? [0.3, 1.45, 0.5] : [0.24, 0.95, 0.36]] }); if (near(b)) for (const e of both) b.limb([t * 0.55 + e * 0.15, 0.7, 0.2], [t * 0.55 + e * 0.15, FLOOR, 0.55], 0.13, 0.1, SKIN, 4) }
}
function liviaFloor(b) { // 12 m of the court: a paved walk round grass and clipped box
  const X = 6, z0 = -16.3, z1 = 16.3
  flat(b, -X, X, z0, z1, FLOOR, b.level ? 0xe9d8b4 : 0xa9a86a); if (!b.level) return
  for (const s of both) { const a = s > 0 ? 1.9 : -11, c = s > 0 ? 11 : -1.9; flat(b, -4.9, 4.9, a, c, FLOOR + 0.03, 0x93a552); if (!near(b)) continue; flat(b, -3.6, 3.6, a + 1.2, c - 1.2, FLOOR + 0.05, 0x809848)
    for (const t of both) { b.box(t * 4.9, FLOOR, (a + c) / 2, 0.3, 0.17, c - a, GREEN, 'lrt'); b.box(0, FLOOR, t > 0 ? c : a, 9.8, 0.17, 0.3, GREEN, 'fbt') } for (const i of range(4)) { const x = -2.7 + i * 1.8, z = (a + c) / 2 + (i % 2 ? 2 : -2), k = [0xd4553c, 0xf0dfbc, 0xc7588a][(i + (s > 0 ? 1 : 0)) % 3]; for (const j of range(6)) { const u = x + 1.5 * (fleck(i, j) - 0.5), v = z + 1.7 * (fleck(j, i + 7) - 0.5), e = 0.13 + 0.07 * (j % 2); b.quad([u - e, FLOOR + 0.1, v], [u, FLOOR + 0.13, v + e], [u + e, FLOOR + 0.1, v], [u, FLOOR + 0.13, v - e], j % 3 ? k : 0xf0dfbc) } } }
}
// ---------------------------------------------------------------- three smaller ones by the Circus Flaminius
const UNDER = 0xe2b684 // roofs seen from below: pale boards
// A length of a walk that looks inward: z = 0 the lot's edge, the court at +z. The wall has two good sides: pilasters, a red foot,
// windows and painted fields towards the street, pictures or plain colour towards the court. The roof hangs on braces.
function walk(b, L, { h = 6, deep = 3.9, inside = 0.9, field = [RED, TEAL, OCHRE], bay = 4.6, ends = [0, 0] } = {}) {
  const X = L / 2, n = max(1, round(L / bay)), w = L / n
  b.flag(1, () => sheet(b, -X, X, 0, h, 0, 0xffffff, -1, 0.82)); slope(b, -X + 0.07, X - 0.07, deep, h - 0.75, -0.35, h + 0.85, { ends, under: UNDER }); if (!b.level) return
  b.flag(1, () => sheet(b, -X, X, 0, h, inside, 0xffffff, 1, 0.85)); sheet(b, -X, X, 0, 1, inside + 0.03, WINE); sheet(b, -X, X, 0, 1, -0.03, WINE, -1); b.box(0, h - 1.02, deep - 1.2, L, 0.28, 0.3, MARBLE, near(b) ? 'fbd' : 'f')
  for (const i of range(n)) {
    const x = -X + w * (i + 0.5); panel(b, x, 1.5, 0, w * 0.62, 1.9, field[i % field.length], -1, i % 2 ? 1 : 2); b.lit(1, () => sheet(b, x - 0.5, x + 0.5, h - 1.9, h - 0.8, -0.04, DARK, -1))
    if (near(b)) { b.box(x - w / 2, 0, -0.06, 0.6, h, 0.2, TUFA, 'blr'); beam(b, [x, h - 2.1, inside + 0.1], [x, h - 0.95, deep - 1.2], 0.09); b.box(x, h - 2.1, -0.08, 1.3, 0.16, 0.24, TRAV, 'btd') }
  }
}
// A figure of painted marble on its plinth. What she holds tells who she is: 0 lyre, 1 open scroll, 2 laughing mask, 3 globe,
// 4 two pipes, 5 weeping mask and club, 6 writing tablet, 7 small lyre and roses, 8 nothing: veiled, leaning on a pillar.
const MUSES = ['TERPSICHORE', 'CLIO', 'THALIA', 'VRANIA', 'EVTERPE', 'MELPOMENE', 'CALLIOPE', 'ERATO', 'POLYMNIA']
const HOLD = [[[-0.52, 1.1, 0.46], [0.02, 1.2, 0.5]], [[-0.5, 1.2, 0.46], [0.5, 1.2, 0.46]], [[-0.45, 0.8, 0.1], [0.55, 1.35, 0.36]], [[-0.36, 1.2, 0.45], [0.36, 1.2, 0.45]], [[-0.2, 1.42, 0.62], [0.2, 1.42, 0.62]], [[-0.55, 1.3, 0.36], [0.5, 1.15, 0.3]], [[-0.34, 1.2, 0.5], [0.4, 1.6, 0.5]], [[-0.45, 1.35, 0.36], [0.45, 0.8, 0.1]], [[-0.18, 1.16, 0.6], [0.14, 1.5, 0.34]]]
function statue(b, gear, { y = 0.95, robe = 0xffffff, skin = MARBLE, s = 1.12, plinth = 1.05 } = {}) {
  if (!b.level) return
  if (y) { b.box(0, 0, 0, plinth, y - 0.12, plinth, TRAV, 'fblr'); b.box(0, y - 0.12, 0, plinth + 0.16, 0.12, plinth + 0.16, MARBLE, near(b) ? 'fblrtd' : 'ft') }
  b.at(0, y, 0, () => {
    b.flag(3, () => b.lathe([[0.42, 0, 0.8], [0.33, 0.9], [0.38, 1.45], [0.14, 1.62]], near(b) ? 6 : 4, robe)); b.lathe([[0.14, 1.58], [0.22, 1.82], [0.24, 1.96], [0.17, 2.14], [0, 2.2]], near(b) ? 6 : 4, [skin, 0xb5763a, 0xb5763a, 0xb5763a]); if (!near(b)) return
    const o = HOLD[gear]; for (const [i, q] of o.entries()) b.limb([(i ? 1 : -1) * 0.34, 1.42, 0], q, 0.11, 0.08, skin, 4)
    const face = (x, y, z, r, c, sad) => b.at(x, y, z, () => { b.lathe([[r, 0], [r * 0.86, 0.12], [0, 0.2]], 7, c); for (const t of both) b.box(t * r * 0.36, 0.17, -r * 0.2, r * 0.3, 0.04, r * 0.2, INK, 't'); b.box(0, 0.16, r * 0.42, r * (sad ? 0.36 : 0.9), 0.04, r * (sad ? 0.5 : 0.2), INK, 't') }, 0, 1, pi / 2)
    if (gear === 0) lyre(b, -0.3, 0.86, 0.54, 0.8)
    if (gear === 1) { b.box(0, 0.95, 0.5, 1.05, 0.52, 0.05, CREAM, 'fblrt'); for (const t of both) b.limb([t * 0.55, 0.86, 0.5], [t * 0.55, 1.56, 0.5], 0.09, 0.09, OCHRE, 5); for (const k of range(3)) b.box(0, 1.06 + k * 0.13, 0.53, 0.8, 0.04, 0.01, INK, 'f') }
    if (gear === 2) face(0.62, 1.42, 0.42, 0.4, 0xf0c14a, false)
    if (gear === 3) { b.at(0, 1, 0.68, () => b.lathe([[0, 0], [0.29, 0.12], [0.36, 0.36], [0.29, 0.6], [0, 0.72]], 8, [0x3f7f94, C.gold, 0x3f7f94, 0x3f7f94])) }
    if (gear === 4) for (const t of both) b.limb([t * 0.05, 1.78, 0.24], [t * 0.34, 1.15, 0.95], 0.05, 0.075, OCHRE, 5)
    if (gear === 5) { face(-0.62, 1.4, 0.42, 0.42, 0xb64a34, true); b.limb([0.55, 0, 0.3], [0.5, 1.15, 0.3], 0.17, 0.08, 0x8f5f2a, 5) }
    if (gear === 6) { b.box(-0.12, 1.08, 0.5, 0.62, 0.72, 0.07, PLANK2, 'fblrt', 0, -0.2); b.box(-0.12, 1.14, 0.545, 0.48, 0.6, 0.01, 0xf0dfbc, 'f'); b.limb([0.2, 1.45, 0.62], [0.42, 1.75, 0.5], 0.03, 0.03, C.gold, 3) }
    if (gear === 7) { lyre(b, -0.5, 1.3, 0.4, 0.78, MARBLE); b.at(0, 1.98, 0, () => b.lathe([[0.28, 0], [0.34, 0.08], [0.28, 0.17]], 7, [0xc7588a, GREEN2])) }
    if (gear === 8) { b.flag(3, () => b.lathe([[0.42, 1.2, 0.85], [0.33, 1.7], [0.31, 2.05], [0, 2.32]], 6, robe, pi * 0.78, pi * 2.22)); b.box(0, 0, 0.62, 0.62, 1.1, 0.5, TRAV, 'fblrt') }
  }, 0, s)
}
const LION = 0xd49a3f, MANE = 0x9a5f26
function lion(b, y, top) { // the skin as he wears it: the head for a hood, the paws knotted on his breast, the rest down his back
  b.lathe([[0.5, y - 0.42, 0.85], [0.4, y - 0.02], [0.2, y + 0.08]], 7, MANE); b.lathe([[0.27, top - 0.22, 0.9], [0.31, top - 0.02], [0.2, top + 0.16], [0, top + 0.22]], 7, [MANE, LION, LION]); b.box(0, top - 0.04, 0.27, 0.3, 0.15, 0.2, LION, 'fblrt')
  for (const t of both) { b.box(t * 0.22, top + 0.1, 0.02, 0.12, 0.16, 0.08, LION, 'fblrt'); b.limb([t * 0.36, y - 0.05, 0.18], [-t * 0.07, y - 0.36, 0.42], 0.1, 0.07, LION, 4) } b.quad([-0.45, y - 1.2, -0.42], [0.45, y - 1.2, -0.42], [0.42, y, -0.3], [-0.42, y, -0.3], LION)
}
function lyre(b, x, y, z, h, c = C.gold) { b.at(x, y, z, () => { b.box(0, 0, 0, 0.62, 0.26, 0.12, c, 'fblrtd'); for (const t of both) { b.limb([t * 0.24, 0.2, 0], [t * 0.4, 0.6, 0], 0.06, 0.05, c, 3, false); b.limb([t * 0.4, 0.6, 0], [t * 0.26, 1, 0], 0.05, 0.04, c, 3, false) } b.box(0, 0.92, 0, 0.72, 0.07, 0.07, c, 'fbtd'); for (const i of range(3)) b.box(-0.12 + i * 0.12, 0.24, 0, 0.025, 0.7, 0.025, CREAM, 'fb') }, 0, h) }
const slab = (b, x0, x1, z0, z1, i, c) => flat(b, x0, x1, z0, z1, FLOOR + 0.02 + 0.01 * i, c)
// ---- Gnaeus Octavius: one long roof, bronze capitals, shields, and the sea fight he won
const OL = 11.09375
function octBay(b, odd) {
  const X = OL / 2, h = 6.9, top = 9.6
  slope(b, -X, X, 7.85, h, 0, top, { ends: [0, 0], under: UNDER }); slope(b, -X, X, -7.85, h, 0, top, { ends: [0, 0], under: UNDER }); b.box(0, top - 0.04, 0, OL, 0.28, 0.5, 0xe67f49, b.level ? 'fbt' : 't')
  b.box(0, h - 0.95, 6.5, OL, 0.8, 0.9, MARBLE, b.level ? 'fbd' : 'f'); b.flag(1, () => sheet(b, -X, X, 0, h, -7.5, 0xffffff, -1, 0.82)); if (!b.level) return flat(b, -X, X, -7.5, 7.5, FLOOR, 0xd9c7a2)
  sheet(b, -X, X, h - 0.62, h - 0.4, 6.97, TEAL)
  for (const x of [-X / 2, X / 2]) { b.box(x, h - 0.1, 0, 0.4, 0.42, 13.4, 0xc48f5c, near(b) ? 'lrd' : 'd'); if (near(b)) { b.box(x, h + 0.3, 0, 0.3, top - h - 0.7, 0.3, 0xc48f5c, 'fblr'); for (const t of both) beam(b, [x, h + 0.35, t * 0.3], [x, h + 1.25, t * 3.6], 0.11, 0xb98050) } }
  // The back wall, outside: pilasters, high windows, and ships painted in the fields.
  sheet(b, -X, X, 0, 1.1, -7.54, 0x2f5f78, -1)
  for (const i of range(2)) { const x = -X / 2 + i * X; panel(b, x, 1.7, -7.5, 3.6, 2, i ? OCHRE : RED, -1, 1); b.lit(1, () => sheet(b, x - 0.7, x + 0.7, 4.5, 5.9, -7.54, DARK, -1)); if (near(b)) { b.box(x - X / 2, 0, -7.56, 0.7, h, 0.2, TUFA, 'blr'); b.box(x, 4.3, -7.58, 1.7, 0.18, 0.26, TRAV, 'btd') } }
  // Inside: the sea fight, one long picture.
  const z = -6.98, q = (x0, x1, y0, y1, o, c) => sheet(b, x0, x1, y0, y1, z + o, c)
  b.flag(1, () => q(-X, X, 0, h, 0, 0xffffff)); q(-X, X, 0, 1.1, 0.03, WINE); q(-X, X, 1.3, 3.3, 0.03, 0x3f8696); q(-X, X, 3.3, 5.2, 0.03, odd ? 0xe9c98c : 0xe8b88e); q(-X, X, 5.2, 5.5, 0.04, OCHRE)
  for (const [i, x] of (odd ? [-3.6, 1.2] : [-2.2, 3.4]).entries()) {
    const c = i ^ odd ? 0x9c3b2b : 0x3b3f66, t = (p, k, o = 0.08) => b.tri(...p.map(([u, v]) => [x + u, v, z + o]), k); b.quad([x - 1.7, 2.7, z + 0.07], [x + 1.6, 2.7, z + 0.07], [x + 2, 3.5, z + 0.07], [x - 2.1, 3.5, z + 0.07], c)
    if (!near(b)) continue
    t([[-2.1, 3.5], [-1.5, 3.5], [-2.3, 4.5]], c); t([[1.6, 2.7], [2.6, 2.75], [1.8, 3.1]], C.gold); t([[0, 3.6], [1.3, 3.8], [0, 5]], CREAM); t([[-0.1, 3.6], [-0.1, 4.9], [-1.1, 3.8]], i ? CREAM : 0xd98a5a); for (const j of range(6)) b.quad([x - 1.5 + j * 0.5, 2.1, z + 0.06], [x - 1.42 + j * 0.5, 2.1, z + 0.06], [x - 1.2 + j * 0.5, 2.9, z + 0.06], [x - 1.28 + j * 0.5, 2.9, z + 0.06], CREAM)
  }
  // The floor: a strip of waves along each side of a pale walk, and squares in it.
  flat(b, -X, X, -7, 7.5, FLOOR, 0xe9d8b4); for (const s of both) slab(b, -X, X, s * 5.1 - 0.75, s * 5.1 + 0.75, 0, 0x4a5560)
  if (near(b)) { for (const s of both) for (const i of range(9)) { const x = -X + (OL * (i + 0.5)) / 9; b.tri([x - 0.62, FLOOR + 0.04, s * 5.1 + 0.5], [x + 0.62, FLOOR + 0.04, s * 5.1 + 0.5], [x + 0.25, FLOOR + 0.04, s * 5.1 - 0.55], CREAM) } for (const i of range(4)) for (const j of range(3)) { const x = -X + (OL * (i + 0.5)) / 4, v = -2.7 + j * 2.7; b.quad([x - 1.05, FLOOR + 0.03, v], [x, FLOOR + 0.03, v + 1.05], [x + 1.05, FLOOR + 0.03, v], [x, FLOOR + 0.03, v - 1.05], (i + j) % 2 ? 0xc98a68 : 0x9fb0a6) } }
}
const octColumn = (b) => column(b, 0, 0, 5.9, 0.4, { cap: b.level ? 0xd08a3a : MARBLE, kind: 'leafy', n: 7 })
const octHalf = (b) => { if (!b.level) return; b.box(0, 0, -0.12, 0.62, 5.2, 0.45, MARBLE, 'flr'); b.box(0, 5.2, -0.12, 0.9, 0.55, 0.65, 0xd08a3a, near(b) ? 'flrd' : 'f') }
function shield(b) { // a round shield of the king's guard, hung between two columns
  if (!b.level) return
  b.at(0, 5.05, 6.98, () => { b.lathe([[0.86, 0], [0.8, 0.1], [0.5, 0.2], [0, 0.26]], near(b) ? 10 : 6, [0xd9a13c, 0xb8762f, 0xe6b950]) }, 0, 1, pi / 2)
}
function octGate(b) { // over the way in: the name on a raised block, and a ship's bow to each side
  b.box(0, 6.6, 6.6, 9, 2.1, 1.1, MARBLE, b.level ? 'fblrt' : 'f'); if (!b.level) return
  b.box(0, 8.7, 6.6, 9.5, 0.26, 1.5, TRAV, near(b) ? 'fblrtd' : 'ft'); letters(b, (u, v, h) => [u, v, 7.16 + h], 'CN OCTAVIVS', 0, 7.6, 0.8, 7.6, { color: 0xa8702f })
  for (const s of both) b.at(s * 5.6, 7.1, 6.9, () => beak(b, 0.9), 0, 1.5)
}
function octEnd(b) { // 15 m, z = 0 the lot's edge
  const X = 7.5, h = 6.9, t = 9.4
  const skin = (z, s) => b.flag(1, () => { sheet(b, -X, X, 0, h, z, 0xffffff, s, 0.84); const q = [[-X, h, z], [X, h, z], [0, t, z]]; b.tri(...(s > 0 ? q : [q[1], q[0], q[2]]), 0xffffff) })
  skin(0.05, -1); if (!b.level) return
  skin(0.9, 1); for (const s of both) { sheet(b, -X, X, 0, 1.1, s > 0 ? 0.94 : 0.01, s > 0 ? WINE : 0x2f5f78, s); b.quad(...((q) => (s > 0 ? q : [q[1], q[0], q[3], q[2]]))([[-7.95 * s, 6.7, -0.12], [0, 9.42, -0.12], [0, 9.8, -0.12], [-7.95 * s, 7.08, -0.12]]), MARBLE) }
  panel(b, 0, 2, 0.05, 4.4, 3, RED, -1, 2); for (const s of both) panel(b, s * 5, 2, 0.05, 2.6, 3, TEAL, -1, 1); if (near(b)) for (const s of both) for (const x of [2.9, 7]) b.box(s * x, 0, 0, 0.7, h, 0.2, TUFA, 'blr')
}
function octProw(b) { // the bow of the king's ship on its cradle; z = 0 the wall's edge
  if (!b.level) return
  const P = [[0.15, 0.7, 3], [0.9, 1.5, 2.9], [1.15, 2.5, 3.05]], z0 = 0.95
  for (const s of both) for (const i of range(2)) { const [w, y, z] = P[i], [W, Y, Z] = P[i + 1], q = [[s * w, y, z0], [0, y, z - 0.1], [0, Y, Z - 0.1], [s * W, Y, z0]]; b.quad(...(s < 0 ? q : q.reverse()), i ? 0x9c3b2b : 0x4a2f38) }
  b.tri([-1.15, 2.5, z0], [0, 2.5, 2.95], [1.15, 2.5, z0], PLANK); beam(b, [0, 1, 2.75], [0, 4, 2.7], 0.15, OCHRE); b.at(0, 1.15, 2.2, () => beak(b, 0.7), 0, 1.1); for (const s of both) { b.box(s * 0.7, 0, 1.7, 0.3, 1.2, 1.5, PLANK2, near(b) ? 'fblrt' : 'f') }
  if (near(b)) for (const s of both) { b.at(s * 0.86, 2, 1.75, () => { b.quad([-0.42, 0, 0], [0, -0.24, 0], [0.42, 0, 0], [0, 0.24, 0], CREAM); b.quad([-0.14, 0, 0.02], [0, -0.14, 0.02], [0.14, 0, 0.02], [0, 0.14, 0.02], INK) }, s * 0.98); b.box(s * 5, 1.9, 0.95, 2.6, 3, 0.05, s > 0 ? RED : OCHRE, 'f'); b.at(s * 5, 3.4, 0.99, () => b.lathe([[0.95, 0], [0.86, 0.1], [0.4, 0.2], [0, 0.26]], 9, [0xd9a13c, 0xb8762f, 0xe6b950]), 0, 1, pi / 2) }
}
function octPainter(b) { // a painter at the picture that is not done yet, his pots on the plank
  if (!b.level) return
  sheet(b, -3.6, 3.6, 1.4, 5.2, 0.97, CREAM); sheet(b, -3.6, 0.6, 1.4, 3.1, 0.99, 0x3f8696); sheet(b, -3.6, -0.4, 3.1, 5.2, 0.99, 0xe9c98c); b.quad([-3, 2.6, 1.01], [0.2, 2.6, 1.01], [0.6, 3.4, 1.01], [-3.4, 3.4, 1.01], 0x9c3b2b)
  if (near(b)) for (const [p, q] of [[[0.8, 2.6], [2.4, 2.6]], [[2.4, 2.6], [2.9, 3.4]], [[0.8, 3.4], [2.9, 3.4]], [[1.5, 3.4], [1.5, 4.8]]]) b.limb([...p, 1.0], [...q, 1.0], 0.025, 0.025, 0x9c6b52, 3, false)
  b.box(0.5, 1.1, 2, 3.6, 0.12, 0.9, PLANK, near(b) ? 'fblrtd' : 'f'); for (const x of near(b) ? [-1, 2] : []) for (const s of both) beam(b, [x, FLOOR, 2 + s * 0.5], [x, 1.1, 2], 0.07); man(b, 0.7, 2, pi, { y: 1.22, hands: [[-0.28, 1.1, 0.45], [0.26, 1.6, 0.62]] })
  if (near(b)) for (const [i, c] of [0x9c3b2b, 0x3f8696, OCHRE].entries()) b.at(1.35 + i * 0.32, 1.22, 2.1, () => b.lathe([[0.1, 0], [0.13, 0.22], [0, 0.2]], 5, [P.clay, c]))
}
function polisher(b) { // on a ladder at a column, rubbing the bronze till it shines; the column stands at the origin
  if (!b.level) return
  for (const t of both) beam(b, [0.95, FLOOR, t * 0.25], [0.5, 4.9, t * 0.25], 0.06, PINE); if (near(b)) for (const i of range(9)) { const k = (i + 0.7) / 9.6; b.box(0.95 - 0.45 * k, FLOOR + 4.74 * k, 0, 0.07, 0.07, 0.5, PLANK, 'lrt') }
  man(b, 0.95, 0, -pi / 2, { y: 3.15, hands: [[-0.24, 1.75, 0.55], [0.24, 1.95, 0.5]] })
}
// ---- Philippus: the Muses round their Hercules
const PW = 26.25, PD = 37.5
function philSide(b) { // one long side, 37.5 m, with pictures between the statues
  walk(b, PD, { h: 6.2, field: [TEAL, RED], ends: [1, 1] }); if (b.level) for (const i of range(6)) picture(b, -11.5 + i * 4.6, 1.7, 0.9, 2.5, 2.5, i)
}
const muse = (gear) => (b) => b.at(0, 0, 2.05, () => { statue(b, gear); if (near(b)) flatLetters(b, (u, v, h) => [u, v, 0.53 + h], MUSES[gear], 0, 0.32, 0.24, min(0.98, 0.15 * MUSES[gear].length), { color: RED, h: 0.01 }) })
function philTemple(b) { // the temple's front, let into the back wall: Hercules with the lyre of the Muses
  const W = 6.4, h = 6.6, z = 1.9
  walk(b, PW, { h: 6.2, field: [OCHRE, TEAL], inside: 0.5, ends: [1, 1] }); b.box(0, 0, 0.44, 2 * W, h + 0.9, 0.2, MARBLE, b.level ? 'fblrt' : 'f'); b.tri([-W - 0.5, h + 0.9, z], [W + 0.5, h + 0.9, z], [0, h + 4, z], b.level ? 0x2f5f78 : 0xc9b8a0); if (!b.level) return
  b.box(0, h, z - 0.7, 2 * W + 0.7, 0.9, 1.5, MARBLE, near(b) ? 'fblrd' : 'f'); b.flag(1, () => b.tri([W + 0.5, h + 0.9, 0.3], [-W - 0.5, h + 0.9, 0.3], [0, h + 4, 0.3], 0xffffff)); b.flag(1, () => sheet(b, -W - 0.3, W + 0.3, h - 0.4, h + 0.9, 0.3, 0xffffff, -1)); panel(b, 0, h + 1.15, 0.3, 4.4, 1.3, TEAL, -1, 2); for (const s of both) b.at(0, 0, 0.95, () => slope(b, -1.15, 1.15, W + 0.8, h + 0.75, 0, h + 4.25, { step: 1.15 }), (s * pi) / 2)
  letters(b, (u, v, e) => [u, v, z + 0.07 + e], 'HERCVLI MVSARVM', 0, h + 0.3, 0.5, 9.6, { color: RED }); b.at(0, h + 1.35, z + 0.08, () => lyre(b, 0, 0, 0, 1.8))
  sheet(b, -W + 0.2, W - 0.2, 0.3, h, 0.57, RED); sheet(b, -1.7, 1.7, 0.6, 5.3, 0.6, DARK, 1, 0.8); b.box(0, 5.3, 0.62, 4, 0.36, 0.3, MARBLE, 'flrd'); for (const s of both) { b.box(s * 1.85, 0.3, 0.64, 0.3, 5, 0.2, MARBLE, 'flr'); for (const x of [2.9, 5.8]) { b.at(s * x, 0, 0.6, () => column(b, 0, 0, h - FLOOR, 0.34, { kind: 'leafy', n: 6, half: 1 })) } panel(b, s * 4.35, 1.6, 0.56, 1.7, 2.8, OCHRE, 1, 1) }
  b.box(0, 0, 0.75, 2 * W, 0.32, 0.5, TRAV, near(b) ? 'ftlr' : 'f'); b.at(0, 0.3, 0.74, () => { statue(b, 0, { y: 0.9, robe: 0xc9a06a, skin: 0xb8813a, s: 1.4, plinth: 0.62 }); if (near(b)) b.at(0, 0.9, 0, () => lion(b, 1.62, 2.02), 0, 1.4) }); lamp(b, 0, 3.6, 1.6, 4)
}
function philFront(b) { // the street side: a walk between two rows of nothing but light, and the lyre over the gate
  const X = PW / 2, h = 5.4
  b.box(0, h, -1, PW, 0.62, 0.9, MARBLE, b.level ? 'fbd' : 'f'); slope(b, -X, X, 0.4, h + 0.55, -2, h + 1.75, { under: UNDER }); slope(b, -X, X, -4.3, h + 0.4, -2, h + 1.75, { under: UNDER })
  b.box(0.4, h + 0.5, -0.85, 7, 1.15, 1.3, MARBLE, b.level ? 'fblr' : 'f'); b.tri([-3.3, h + 1.65, -0.15], [4.1, h + 1.65, -0.15], [0.4, h + 3.7, -0.15], b.level ? 0x2f5f78 : 0xb9b0a0); if (!b.level) return
  b.box(0, h - 0.1, -3.7, PW, 0.24, 0.24, CREAM, near(b) ? 'fbd' : 'b'); for (const s of both) b.at(0.4, 0, -1, () => slope(b, -1.2, 1.2, 4, h + 1.55, 0, h + 3.9, { step: 1.2, under: UNDER }), (s * pi) / 2); b.flag(1, () => { b.tri([4.1, h + 1.65, -1.7], [-3.3, h + 1.65, -1.7], [0.4, h + 3.7, -1.7], 0xffffff); sheet(b, -3.1, 3.9, h + 0.5, h + 1.65, -1.52, 0xffffff, -1) }); if (near(b)) b.quad([1.6, h + 2.2, -1.73], [0.4, h + 1.75, -1.73], [-0.8, h + 2.2, -1.73], [0.4, h + 2.9, -1.73], TEAL)
  letters(b, (u, v, e) => [0.4 + u, v, -0.19 + e], 'PHILIPPI', 0, h + 1.08, 0.5, 5.2, { color: RED }); lyre(b, 0.4, h + 1.8, -0.05, 1.35); if (near(b)) for (const x of [-9.625, -5.625, 6.375, 10.375]) beam(b, [x, h - 1.1, -1.3], [x, h, -3.6], 0.1, CREAM)
}
function philFloor(b) { // the court: a great round in the paving with nine rays, one to a Muse
  const X = 12.4, Z = 18.2; flat(b, -X, X, -Z, Z, FLOOR, b.level ? 0xe9d8b4 : 0xd3c29c); if (!b.level) return
  const n = near(b) ? 18 : 9, ring = (r, i, c) => { for (const j of range(n)) { const a = (j * tau) / n, e = ((j + 1) * tau) / n; b.tri([0, FLOOR + 0.02 * i, 0], [cos(e) * r, FLOOR + 0.02 * i, sin(e) * r], [cos(a) * r, FLOOR + 0.02 * i, sin(a) * r], c(j)) } }
  ring(7.4, 1, () => 0x7f4a40); ring(6.9, 2, (j) => (near(b) ? j % 2 : 0) ? 0xf0dfbc : [0xc98a68, 0x8fa89c, 0xd9b36a][floor(j / (near(b) ? 2 : 1)) % 3]); ring(2, 3, () => 0x2f5f78)
  if (!near(b)) return
  b.quad([-0.9, FLOOR + 0.08, 1], [-0.45, FLOOR + 0.08, 1.2], [-0.45, FLOOR + 0.08, -1.2], [-1.1, FLOOR + 0.08, -0.9], OCHRE); b.quad([0.45, FLOOR + 0.08, 1.2], [0.9, FLOOR + 0.08, 1], [1.1, FLOOR + 0.08, -0.9], [0.45, FLOOR + 0.08, -1.2], OCHRE); flat(b, -0.6, 0.6, 0.9, 1.3, FLOOR + 0.09, OCHRE)
  for (const s of both) { for (const t of both) { flat(b, s * 8.8 - 1.7, s * 8.8 + 1.7, t * 13.2 - 3.4, t * 13.2 + 3.4, FLOOR + 0.02, 0x7f4a40); flat(b, s * 8.8 - 1.45, s * 8.8 + 1.45, t * 13.2 - 3.15, t * 13.2 + 3.15, FLOOR + 0.03, 0xd9b36a); for (const j of range(3)) b.quad([s * 8.8 - 1, FLOOR + 0.05, t * 13.2 - 2.1 + j * 2.1], [s * 8.8, FLOOR + 0.05, t * 13.2 - 1.2 + j * 2.1], [s * 8.8 + 1, FLOOR + 0.05, t * 13.2 - 2.1 + j * 2.1], [s * 8.8, FLOOR + 0.05, t * 13.2 - 3 + j * 2.1], j % 2 ? 0xf0dfbc : 0xc98a68) } }
}
function wigs(b) { // Ovid: hair is bought openly, before the eyes of Hercules and the Muses
  if (!b.level) return
  b.box(0, 0.85, 2.5, 2.6, 0.1, 0.8, PLANK, near(b) ? 'fblrtd' : 'ft'); b.flag(3, () => sheet(b, -1.3, 1.3, 0.2, 0.86, 2.88, 0xffffff)); for (const t of both) b.box(t * 1.2, 0, 1.2, 0.12, 2.5, 0.12, P.wood, 'fblr'); b.box(0, 2.4, 1.2, 2.6, 0.1, 0.1, P.wood, 'fbd')
  for (const [i, x] of [-0.95, -0.32, 0.32, 0.95].entries()) { const c = [0xd9a441, 0x3a1f1c, 0xa8482a, 0xe3c27a][i]; b.at(x, 0.95, 2.5, () => { b.lathe([[0.07, 0], [0.09, 0.2]], 4, PLANK2); b.lathe([[0.17, 0.18], [0.24, 0.42], [0, 0.62]], near(b) ? 6 : 4, c) }); if (near(b)) b.quad([x - 0.14, 1.6, 1.28], [x + 0.14, 1.6, 1.28], [x + 0.08, 2.4, 1.28], [x - 0.08, 2.4, 1.28], [0xa8482a, 0xe3c27a, 0xd9a441, 0x3a1f1c][i]) }
  man(b, -0.4, 1.75, 0, { hands: [[-0.26, 1.15, 0.45], [0.34, 1.35, 0.5]], c: CREAM })
}
function player(b) { // on a stool, playing; a boy stands and listens
  if (!b.level) return
  b.box(0, 0, 2, 0.6, 0.55, 0.55, PLANK2, near(b) ? 'fblrt' : 'f'); man(b, 0, 2, 0, { sit: 0.28, hands: [[-0.2, 1.2, 0.42], [0.18, 1.35, 0.46]] }); if (near(b)) { lyre(b, -0.02, 0.82, 2.5, 0.72); for (const e of both) b.limb([e * 0.15, 0.6, 2.2], [e * 0.17, FLOOR, 2.6], 0.13, 0.1, SKIN, 4) }
  b.at(1.25, FLOOR, 2.2, () => man(b, 0, 0, 0, { y: 0, c: OCHRE, hands: [[-0.2, 1, 0.3], [0.2, 1, 0.3]] }), -0.9, 0.72)
}
// ---- Minucia: corn against tickets
const MW = 18.75, MD = 28.75, GRAIN = 0xe0b24a
function minSide(b) { // 28.75 m: four counters with numbers over them
  walk(b, MD, { h: 5.8, deep: 3.7, field: [OCHRE, RED], ends: [1, 1] }); if (!b.level) return
  for (const i of range(4)) { const x = -7.2 + i * 4.8; sheet(b, x - 1.35, x + 1.35, 1.05, 3.1, 0.94, DARK); b.box(x, 0.9, 1.15, 3, 0.16, 0.8, TRAV, near(b) ? 'fblrt' : 'ft'); b.box(x, 3.1, 1, 3.1, 0.62, 0.22, CREAM, near(b) ? 'fblrtd' : 'f'); if (near(b)) for (const j of range(4)) b.box(x - 1 + j * 0.66, 1.05, 0.98, 0.07, 2.05, 0.07, 0x5b5a5e, 'flr') }
}
const NUMBERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const number = (t) => (b) => { if (b.level) flatLetters(b, (u, v, h) => [u, v, h], t, 0, 0, 0.42, 0.34 * t.length, { color: RED, h: 0 }) }
function minServe(b) { // one clerk pours a measure of corn into a sack, one man holds it open
  if (!b.level) return
  man(b, -0.75, 1.9, 0.9, { hands: [[-0.2, 1.4, 0.5], [0.24, 1.4, 0.52]] }); b.at(-0.28, 1.5, 2.25, () => b.lathe([[0.24, 0], [0.26, 0.42], [0.1, 0.4]], near(b) ? 7 : 4, [PLANK2, GRAIN]), 0, 1, 0, -0.9)
  if (near(b)) b.quad([0.02, 0.85, 2.35], [0.2, 0.85, 2.35], [0.16, 1.6, 2.32], [0.04, 1.6, 2.32], GRAIN); b.at(0.12, FLOOR, 2.35, () => b.lathe([[0.3, 0], [0.42, 0.3], [0.34, 0.66], [0, 0.6]], near(b) ? 7 : 4, [P.sack, P.sack, GRAIN]))
  man(b, 0.95, 2.1, -1.2, { c: 0xb5623a, hands: [[-0.2, 0.85, 0.5], [0.2, 0.85, 0.5]] })
}
function minWait(b) { // two who wait their turn, tickets in hand
  if (!b.level) return
  for (const [i, x] of [-0.55, 0.6].entries()) { man(b, x, 2.1, pi / 2 - 0.3 * i, { c: i ? 0x6f8d42 : 0xffffff, hands: [[-0.26, 0.8, 0.12], [0.22, 1.25, 0.4]] }); if (near(b)) b.box(x + 0.42, 1.36, 1.88 - 0.05 * i, 0.03, 0.22, 0.16, CREAM, 'fblrt') }
}
function minCorn(b) { heap(b, 0, 2, 0.95, 1.15, FLOOR, GRAIN); if (!b.level) return; b.at(1.25, FLOOR, 2.1, () => b.lathe([[0.34, 0], [0.38, 0.55], [0.3, 0.5]], near(b) ? 7 : 4, [PLANK2, GRAIN])); if (near(b)) for (const i of range(2)) b.at(-1.4, FLOOR + 0.05 + i * 0.5, 1.7 + 0.1 * i, () => bag(b, P.sack), 0.2, 0.85) }
function minBack(b) { // Hercules the Guardian in bronze, before a painted wall
  walk(b, MW, { h: 5.8, deep: 3.7, field: [RED, OCHRE], inside: 0.5, ends: [1, 1] }); b.box(0, 0, 0.29, 5.6, 8, 0.5, CREAM, b.level ? 'fblrt' : 'f'); if (!b.level) return
  b.flag(1, () => sheet(b, -2.8, 2.8, 5, 7.9, 0.02, 0xffffff, -1)); panel(b, 0, 6.75, 0.02, 4.6, 0.95, RED, -1, 1)
  sheet(b, -2.5, 2.5, 0.4, 7.4, 0.57, 0x2f5f78); b.box(0, 7.9, 0.5, 6.1, 0.4, 1.3, MARBLE, near(b) ? 'fblrtd' : 'ft'); for (const s of both) { b.box(s * 2.65, 0, 0.55, 0.5, 7.9, 0.4, MARBLE, 'flr'); panel(b, s * 5.8, 1.5, 0.5, 4, 2.4, OCHRE, 1, 1) }
  b.at(0, 0, 0.8, () => { b.box(0, 0, 0, 1.2, 1.5, 0.6, TRAV, near(b) ? 'fblrt' : 'f'); b.at(0, 1.5, 0, () => { const c = 0xb8813a, d = 0x8f5f2a; for (const s of both) b.limb([s * 0.2, 0, 0], [s * 0.17, 1.3, 0], 0.15, 0.2, c, near(b) ? 6 : 4); b.lathe([[0.52, 0.62, 0.85], [0.36, 1.45], [0.35, 1.52], [0.46, 2.05], [0.2, 2.3]], near(b) ? 7 : 4, [LION, MANE, LION, LION]); if (near(b)) lion(b, 2.28, 2.72); b.lathe([[0.15, 2.25], [0.25, 2.5], [0.2, 2.75], [0, 2.86]], near(b) ? 6 : 4, c); b.limb([0.42, 2.1, 0], [0.62, 1.3, 0.1], 0.14, 0.1, c, 4); b.limb([0.62, 1.35, 0.1], [0.72, 0, 0.12], 0.08, 0.17, d, 5); b.limb([-0.42, 2.1, 0], [-0.55, 1.25, 0.25], 0.14, 0.1, c, 4); }) })
  if (near(b)) flatLetters(b, (u, v, e) => [u, v, 1.2 + e], 'CVSTODI', 0, 0.85, 0.26, 1.05, { color: RED, h: 0.01 }); lamp(b, 0, 3.4, 1.6, 4)
}
function minFront(b) { // the street side: ears of corn beside the name
  const X = MW / 2, h = 5
  b.box(0, h, -1, MW, 0.6, 0.85, CREAM, b.level ? 'fbd' : 'f'); slope(b, -X, X, 0.4, h + 0.5, -1.9, h + 1.6, { under: UNDER }); slope(b, -X, X, -4, h + 0.35, -1.9, h + 1.6, { under: UNDER }); b.box(0, h + 0.5, -0.8, 7.4, 2.3, 1.1, CREAM, b.level ? 'fblrt' : 'f'); if (!b.level) return
  b.flag(1, () => sheet(b, -3.7, 3.7, h + 0.5, h + 2.8, -1.38, 0xffffff, -1)); panel(b, 0, h + 1.35, -1.38, 6, 1.1, RED, -1, 1)
  b.box(0, h + 2.8, -0.8, 7.9, 0.24, 1.5, MARBLE, near(b) ? 'fblrtd' : 'ft'); b.box(0, h - 0.05, -3.45, MW, 0.24, 0.24, CREAM, near(b) ? 'fbd' : 'b'); letters(b, (u, v, e) => [u, v, -0.24 + e], 'MINVCIA', 0, h + 1.4, 0.9, 4.4, { color: RED })
  for (const s of both) { const n = near(b) ? 5 : 2; for (const i of range(n)) { const y = h + 0.8 + (i * 1.5) / n; for (const t of both) b.quad([s * 3.05, y, -0.22], [s * 3.05 + t * 0.34, y + 0.22, -0.2], [s * 3.05 + t * 0.3, y + 0.52, -0.2], [s * 3.05, y + 0.3, -0.22], GRAIN) } } // an ear of corn at each side
}
function minFloor(b) { // rough paving in two tones, trodden pale before the counters, corn spilt where it is poured
  const X = 8.7, Z = 13.8; flat(b, -X, X, -Z, Z, FLOOR, b.level ? 0xd8c39a : 0xcbb58a); if (!near(b)) return
  for (const i of range(5)) for (const j of range(8)) if ((i + j) % 2) flat(b, -X + i * 3.48 + 0.06, -X + (i + 1) * 3.48 - 0.06, -Z + j * 3.45 + 0.06, -Z + (j + 1) * 3.45 - 0.06, FLOOR + 0.02, (i * 2 + j) % 3 ? 0xc8ab7d : 0xbf9a72)
  for (const s of both) for (const i of range(4)) { const x = s * (4.3 + 0.7 * fleck(i, s + 2)), z = -7.2 + i * 4.8, w = 1.5 + 0.5 * fleck(i, 6); b.quad([x - w, FLOOR + 0.035, z + 0.3], [x - 0.3, FLOOR + 0.035, z + 1.3], [x + w, FLOOR + 0.035, z + 0.5], [x + 0.4, FLOOR + 0.035, z - 1.2], 0xdfcba2) }
  for (const [x, z] of [[-6, -7.2], [-6, 7.2], [6, 0], [-5.8, 2.4], [6, 2.4]]) for (const i of range(6)) { const u = x + 1.5 * (fleck(i, x) - 0.5), v = z + 1.5 * (fleck(z, i) - 0.5), k = 0.08 + 0.12 * fleck(i, z); b.quad([u - k, FLOOR + 0.06, v], [u, FLOOR + 0.06, v + k], [u + k * 1.4, FLOOR + 0.06, v], [u, FLOOR + 0.06, v - k], GRAIN) }
  for (const i of range(5)) { const x = -5.6 + 11 * fleck(i, 3), z = -9 + 18 * fleck(i, 8), k = 0.2 + 0.25 * fleck(i, 1); b.quad([x - k, FLOOR + 0.05, z], [x, FLOOR + 0.05, z + k * 0.7], [x + k * 1.3, FLOOR + 0.05, z], [x, FLOOR + 0.05, z - k * 0.8], GRAIN) }
  coil(b, 2.6, -11, 0.45); tray(b, -2.8, 9.6, GRAIN)
}
const minColumn = (b) => column(b, 0, 0, h5, 0.36, { stone: CREAM, foot: 0xc85a3c, n: 7 }), h5 = 4.85
const philColumn = (b) => column(b, 0, 0, 5.25, 0.36, { stone: MARBLE, kind: 'leafy', n: 7 })
// ---------------------------------------------------------------- somebody at work, and a bench
const teller = (b) => man(b, 0, 0, 0, { hands: [[-0.26, 1.15, 0.5], [0.22, 1.32, 0.44]], y: 0 })
const place = (draw) => ({ step: 0.006, draw })
const named = (list) => Object.fromEntries(Object.entries(list).map(([k, p]) => ['port-' + k, typeof p === 'function' ? place(p) : p]))
export default {
  id: 'porticoes', kind: 'street', name: 'Porticoes and halls', sub: 'Voting pens, a counting hall, ship-sheds, a salt store, a garden walk', notes: [],
  pieces: named({
    'vote-side': voteSide, 'vote-wall': voteWall, 'vote-queue': voteQueue, 'vote-front': voteFront, 'vote-back': voteBack, 'vote-floor': voteFloor, 'vote-ropes': voteRopes, ...Object.fromEntries(TRIBES.map((t) => ['tribe-' + t, tribe(t)])),
    'count-bay': countBay, 'count-column': countColumn, 'count-half': countHalf, 'count-clerk': countClerk, 'count-end': countEnd, 'count-gate': countGate,
    'ship-front': shipFront, 'ship-back': shipBack, windlass, 'ship-tall': shipTall, 'ship-low': shipLow, 'ship-post': shipPost, 'ship-ram': shipRam, 'ship-slip': shipSlip, 'ship-keel': shipKeel, 'ship-gear': shipGear, caulker, 'ship-new': (b) => ship(b, true), 'ship-old': (b) => ship(b, false), 'ship-wall': shipWall, 'ship-tools': shipTools,
    'salt-bay': saltBay, 'salt-end': saltEnd, 'salt-patch': saltPatch, 'salt-hoist': saltHoist, 'salt-heap': saltHeap, 'salt-sacks': saltSacks, 'salt-scale': saltScale, 'salt-door': saltDoor, 'salt-sign': saltSign, mule,
    'livia-front': liviaFront, 'livia-column': liviaColumn, 'livia-inner': liviaInner, 'livia-half': liviaHalf, 'livia-rail': liviaRail, 'livia-back': liviaBack, 'livia-side': liviaSide, concord, fountain, vine, 'vine-stem': vineStem, 'livia-floor': liviaFloor, 'livia-gate': liviaGate, vinedresser, bench: benchSeat,
    'oct-bay': (b) => octBay(b, 0), 'oct-bay-b': (b) => octBay(b, 1), 'oct-column': octColumn, 'oct-half': octHalf, 'oct-shield': shield, 'oct-gate': octGate, 'oct-end': octEnd, 'oct-prow': octProw, 'oct-painter': octPainter, polisher,
    'phil-side': philSide, 'phil-temple': philTemple, 'phil-front': philFront, 'phil-floor': philFloor, 'phil-column': philColumn, ...Object.fromEntries(range(9).map((i) => ['muse-' + i, muse(i)])), wigs, player,
    'min-side': minSide, 'min-back': minBack, 'min-front': minFront, 'min-floor': minFloor, 'min-column': minColumn, 'min-serve': minServe, 'min-wait': minWait, 'min-corn': minCorn, ...Object.fromEntries(NUMBERS.map((t) => ['number-' + t, { step: 0.004, draw: number(t) }])),
    teller,
  }),
}
