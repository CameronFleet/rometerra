// The race grounds and small arenas: long stands and round ends from one set of parts, and each place adds what it is known by.
// What is known and what is guessed: sources/kit-arenas.md. The closed ground is the old one's (kit-arenas.js), so nothing solid
// leaves the stands, the strip in the middle and the few spots by the ways in.
import { RING, OUT, COLUMNS, FOUNTAIN } from '../../../src/arena/ludus.js'
import { OFF } from '../../../src/buildings/kit-arenas.js'
import { P, dim, pi, sack, hull, rope, fleck } from '../kit/parts.js'
import { figure, trophy, letters, flatLetters, moneyTable, ox, beak, lyingLion } from '../kit/forum.js'
const tau = 2 * pi, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i), { sin, cos, hypot, max, min, round, floor, atan2 } = Math
const TRAV = [0.98, 0.84, 0.56], MARBLE = [1.1, 1.05, 0.86], SHADE = [0.9, 0.8, 0.58], CREAM = [1.06, 0.98, 0.76], PALE = [1.02, 0.93, 0.7]
const TUFA = 0xb9925f, PLANK = 0xc08f58, PLANK2 = 0xa9763f, PINE = 0xb07a4a, SAND = 0xe3c48f, SAND2 = 0xd9b780, EARTH = 0xcfa56c, EARTH2 = 0xc0955c, GRASS = 0x8fa850, GRASS2 = 0x7d9845, GREEN = 0x5f7a3c, GREEN2 = 0x7f9a48
const RED = 0xa8322a, WINE = 0x7c2320, OCHRE = 0xe0a13a, TEAL = 0x2b7280, DEEP = 0x4a2f28, BRICK = 0xb5603c, BRICK2 = 0xa65433, BRONZE = 0xa8702f, PITCH = 0x3a2c28, MUD = 0xcdb48a, WET = 0xa98f68, WATER = 0x86aea2, POOL = 0x5f9aa0, ROBE = 0x8d2c3a
const FLOOR = 0.16 // as high as the old sand lay
const near = (b) => b.level === 2
const flat = (b, x0, x1, z0, z1, y, c) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
const sheet = (b, x0, x1, y0, y1, z, c, s = 1, lo = 1) => (s > 0 ? b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, lo, lo, 1, 1) : b.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], c, lo, lo, 1, 1))
const beam = (b, p, q, r, c = P.wood) => b.limb(p, q, r, r, c, near(b) ? 4 : 3, false)
const patch = (b, x, z, w, d, y, c, turn = 0) => { const n = near(b) ? 8 : 5, q = (j) => { const i = j % n, a = (i * tau) / n + turn, k = 0.62 + 0.62 * fleck(i, x + z); return [x + sin(a) * w * k, y, z + cos(a) * d * k] }; for (const i of range(n)) b.tri([x, y, z], q(i), q((i + 1) % n), c) }
// A jar, 1.2 high at s = 1, plain enough to stand in rows.
const jar = (b, x, y, z, s = 1, c = P.clay) => b.at(x, y, z, () => b.lathe([[0.06, 0], [0.26, 0.6], [0.1, 1], [0.13, 1.2]], near(b) ? 5 : 4, [c, dim(c, 0.94), dim(c, 0.8)]), 0, s)
// Ground in a half circle, plain, a little uneven in tone towards the edge.
const fan = (b, R, c, edge = c, k = 0.72) => { const n = near(b) ? 16 : b.level ? 10 : 4, p = (t, r) => [r * sin(t), FLOOR, -r * cos(t)]; for (const i of range(n)) { const a = -pi / 2 + (pi * i) / n, q = a + pi / n; b.tri([0, FLOOR, 0], p(q, R * k), p(a, R * k), c); b.quad(p(a, R * k), p(q, R * k), p(q, R), p(a, R), near(b) ? b.jit(edge, 0.03) : edge) } }
// ---------------------------------------------------------------- stands
// A stand is a profile drawn along a line: r runs from the edge of the sand (0) outwards. Straight, seen from the sand with the lot's
// edge at z = 0; or round the middle, u the angle from the far end to the right.
const straight = (deep) => (u, y, r) => [u, y, deep - r]
const round_ = (a, c = a, k = 1) => (u, y, r) => [(a + r) * sin(u), y, -(c + r * k) * cos(u)]
const cuts = (u0, u1, n) => range(n + 1).map((i) => u0 + ((u1 - u0) * i) / n)
// steps: [r, y, colour, flag]: a face from the point before to this one.
function sweep(b, map, us, steps, shake = 0.04) {
  for (let i = 1; i < steps.length; i++) {
    const [r0, y0] = steps[i - 1], [r1, y1, c, f, lo = 1] = steps[i]
    if (c === undefined) continue
    const go = () => { for (let k = 1; k < us.length; k++) b.quad(map(us[k - 1], y0, r0), map(us[k], y0, r0), map(us[k], y1, r1), map(us[k - 1], y1, r1), near(b) && shake ? b.jit(c, shake) : c, lo, lo, 1, 1) }
    f ? b.flag(f, go) : go()
  }
}
const rows = (n, r, y, dr, dy, riser, tread, b) => (b && b.level === 1) ? range(4).map((i) => [r + (n * dr * (i + 1)) / 4, y + (n * dy * (i + 1)) / 4, i % 2 ? dim(tread, 0.93) : dim(tread, 0.86)]) : range(n).flatMap((i) => [[r + i * dr, y + (i + 1) * dy, riser, 0, 0.8], [r + (i + 1) * dr, y + (i + 1) * dy, tread]])
// The end of a stand, seen from the side: s = 1 looks towards larger u.
function cap(b, map, u, steps, c, s = 1, flag = 0) {
  const go = () => { for (let i = 1; i < steps.length; i++) { const [r0, y0] = steps[i - 1], [r1, y1] = steps[i]; if (r1 - r0 < 0.02 || (!y0 && !y1)) continue; const q = [map(u, 0, r1), map(u, 0, r0), map(u, y0, r0), map(u, y1, r1)]; b.quad(...(s > 0 ? q.reverse() : q), c, 1, 1, 1, 1) } }
  flag ? b.flag(flag, go) : go()
}
// Steps between the seats, two to a row, u0 to u1.
function stairs(b, map, u0, u1, n, r, y, dr, dy, c = MARBLE) {
  if (!near(b)) return b.quad(map(u0, y + 0.1, r - 0.1), map(u1, y + 0.1, r - 0.1), map(u1, y + n * dy + 0.12, r + n * dr), map(u0, y + n * dy + 0.12, r + n * dr), c)
  for (const i of range(n)) { // half a row high, half a row deep, closed at its sides
    const a = r + (i - 0.5) * dr, z = a + dr / 2, lo = y + i * dy, hi = lo + dy / 2
    b.quad(map(u0, lo, a), map(u1, lo, a), map(u1, hi, a), map(u0, hi, a), dim(c, 0.85)); b.quad(map(u0, hi, a), map(u1, hi, a), map(u1, hi, z), map(u0, hi, z), c)
    b.quad(map(u0, lo, z), map(u0, lo, a), map(u0, hi, a), map(u0, hi, z), dim(c, 0.75)); b.quad(map(u1, lo, a), map(u1, lo, z), map(u1, hi, z), map(u1, hi, a), dim(c, 0.75))
    b.quad(map(u0, hi + dy / 2 + 0.015, z + 0.01), map(u1, hi + dy / 2 + 0.015, z + 0.01), map(u1, hi + dy / 2 + 0.015, z + dr / 2), map(u0, hi + dy / 2 + 0.015, z + dr / 2), c)
  }
}
// Cloths and cushions left on the rows to keep a place.
function cloths(b, map, u0, u1, n, r, y, dr, dy, count, wide = 1) {
  if (!near(b)) return
  for (const i of range(count)) { const j = floor(fleck(i, u0 + 3) * n), u = u0 + (u1 - u0) * (0.04 + 0.92 * fleck(i, u1 + 7)), w = wide * (0.45 + 0.7 * fleck(i, 5)), Y = y + (j + 1) * dy + 0.05, a = r + j * dr, d = min(dr * 0.8, 0.75), go = () => { b.quad(map(u - w, Y, a - 0.03), map(u + w, Y, a - 0.03), map(u + w, Y, a + d), map(u - w, Y, a + d), i % 3 ? 0xffffff : OCHRE); b.quad(map(u - w, Y - 0.3, a - 0.04), map(u + w, Y - 0.3, a - 0.04), map(u + w, Y, a - 0.03), map(u - w, Y, a - 0.03), i % 3 ? 0xffffff : OCHRE) }
    i % 3 ? b.flag(3, go) : go() }
}
// One bay of an outer wall, seen from outside: from A (left) to B (right).
const facet = (A, B) => { const w = hypot(B[0] - A[0], B[2] - A[2]), x = (B[0] - A[0]) / w, z = (B[2] - A[2]) / w; return Object.assign((u, v, h) => [A[0] + x * u - z * h, v, A[2] + z * u + x * h], { w }) }
const outside = (map, u0, u1, r) => facet(map(u1, 0, r), map(u0, 0, r))
const lay = (b, F, u0, u1, v0, v1, h, c, ...k) => b.quad(F(u0, v0, h), F(u1, v0, h), F(u1, v1, h), F(u0, v1, h), c, ...k)
function arch(b, F, y0, y1, half, { stone = TRAV, inner = dim(stone, 0.8), back = DEEP, deep = 0.9, n = 6, rise = 1, top = 0.55, foot = 0, flag = 0, m = F.w / 2, plain = false } = {}) {
  const s = y1 - top - half * rise, W = F.w, k = near(b) ? n : 4, a = (i) => { const t = pi - (pi * i) / k; return [m + half * cos(t), s + half * rise * sin(t)] }, wall = (fn) => (flag ? b.flag(flag, fn) : fn())
  if (!near(b) || plain) { wall(() => lay(b, F, 0, W, y0, y1, 0, stone)); lay(b, F, m - half, m + half, y0 + foot, s, 0.04, back); for (const i of range(k)) { const p = a(i), q = a(i + 1); b.tri(F(m, s, 0.04), F(q[0], q[1], 0.04), F(p[0], p[1], 0.04), back) } return }
  wall(() => {
    lay(b, F, 0, m - half, y0, y1, 0, stone); lay(b, F, m + half, W, y0, y1, 0, stone); if (foot) lay(b, F, m - half, m + half, y0, y0 + foot, 0, stone)
    for (const i of range(k)) { const p = a(i), q = a(i + 1); b.quad(F(p[0], p[1], 0), F(q[0], q[1], 0), F(q[0], y1, 0), F(p[0], y1, 0), stone) }
  })
  const e = y0 + foot
  b.quad(F(m - half, e, 0), F(m - half, e, -deep), F(m - half, s, -deep), F(m - half, s, 0), inner); b.quad(F(m + half, e, -deep), F(m + half, e, 0), F(m + half, s, 0), F(m + half, s, -deep), inner)
  if (foot) b.quad(F(m - half, e, 0), F(m + half, e, 0), F(m + half, e, -deep), F(m - half, e, -deep), stone)
  for (const i of range(k)) { const p = a(i), q = a(i + 1); b.quad(F(p[0], p[1], -deep), F(q[0], q[1], -deep), F(q[0], q[1], 0), F(p[0], p[1], 0), inner) }
  lay(b, F, m - half, m + half, e, s, -deep, back, 0.75, 0.75, 1, 1); for (const i of range(k)) { const p = a(i), q = a(i + 1); b.tri(F(m, s, -deep), F(q[0], q[1], -deep), F(p[0], p[1], -deep), back) }
}
// A flat pilaster with foot and head, on the joint of two bays.
function pilaster(b, F, u, y0, y1, w = 0.62, h = 0.26, c = MARBLE, head = c, foot = true) {
  if (!b.level) return
  lay(b, F, u - w / 2, u + w / 2, y0, y1, h, c); if (!near(b)) return
  b.quad(F(u - w / 2, y0, 0), F(u - w / 2, y0, h), F(u - w / 2, y1, h), F(u - w / 2, y1, 0), dim(c, 0.85)); b.quad(F(u + w / 2, y0, h), F(u + w / 2, y0, 0), F(u + w / 2, y1, 0), F(u + w / 2, y1, h), dim(c, 0.85))
  for (const [v, k, col] of [...(foot ? [[y0, 0.4, dim(c, 0.9)]] : []), [y1 - 0.42, 0.42, head]]) { const e = w / 2 + 0.1, H = h + 0.1; lay(b, F, u - e, u + e, v, v + k, H, col); for (const s of both) { const q = [F(u + s * e, v, 0), F(u + s * e, v, H), F(u + s * e, v + k, H), F(u + s * e, v + k, 0)]; b.quad(...(s < 0 ? q : q.reverse()), dim(col, 0.85)) } }
}
function ledge(b, F, y, t, h, c) { // a cornice along a bay
  if (!b.level) return
  lay(b, F, -0.02, F.w + 0.02, y, y + t, h, c); if (!near(b)) return
  b.quad(F(0, y + t, h), F(F.w, y + t, h), F(F.w, y + t, 0), F(0, y + t, 0), c); b.quad(F(0, y, 0), F(F.w, y, 0), F(F.w, y, h), F(0, y, h), dim(c, 0.7))
}
const statue = (b, F, u, y, h, tall, what, o) => { const p = F(u, y, h), q = F(u, y, h + 1); b.at(p[0], y, p[2], () => { b.box(0, 0, 0, 0.9, 0.5, 0.8, TRAV, near(b) ? 'flrt' : 'f'); b.at(0, 0.5, 0, () => figure(b, what, { fine: 0.5, spear: false, ...o }), 0, tall) }, atan2(q[0] - p[0], q[2] - p[2])) }
// ---------------------------------------------------------------- the Stadium of Domitian: a Greek running track in pale stone
// Seats of marble; outside two storeys of travertine arches, half-columns between, painted statues in some of them.
const SL = 26.8, SI = 15.6, SO = 14.3, ST = { n: 10, r: 1.7, y: 1.3, dr: 0.98, dy: 0.66 }, SQ = [ST.n, ST.r, ST.y, ST.dr, ST.dy], TOP = 7.9, HIGH = 10.1
const DRESSED = [['toga', { robe: CREAM, cloak: 0x8d2c3a }], ['lady', { robe: 0x2f6f86, cloak: OCHRE }], ['toga', { robe: 0xb9603c, cloak: CREAM }], ['toga', { robe: 0xd9a441, cloak: CREAM }], ['lady', { robe: CREAM, cloak: 0x5d7a4a }], ['priest', { robe: CREAM, cloak: 0x7c4a7c }]]
const staSteps = (b) => [[0, 0], [0, 0.95, RED], [0, 1.3, MARBLE], [ST.r, 1.3, PALE], ...rows(...SQ, SHADE, MARBLE, b), [12.4, 7.9, PALE], [12.4, HIGH - 1.1, 0xffffff, 1], [SO, HIGH - 1.1, TRAV]]
function staBays(b, map, list, from) { // list: the joints
  for (const i of range(list.length - 1)) {
    const F = outside(map, list[i], list[i + 1], SO), k = from + i, W = F.w, open = k < 9 && k % 5 === 2
    if (!b.level) continue
    arch(b, F, 0, 4.9, 1.55, { top: 0.75, n: 5, back: open || k % 5 === 2 ? RED : [0x5a3a30, 0x4a3a3c][k % 2], deep: 1.1 })
    arch(b, F, 4.9, HIGH, 1.2, { top: 1.75, foot: 0.75, n: 5, back: [TEAL, WINE][k % 2], plain: true }); if (near(b)) lay(b, F, W / 2 - 1.4, W / 2 + 1.4, 5.45, 5.68, 0.12, MARBLE)
    pilaster(b, F, 0, 0, 4.9, 0.7, 0.28); pilaster(b, F, 0, 5.2, HIGH - 0.6, 0.6, 0.24, MARBLE, 0xe2b45c, false)
    ledge(b, F, 4.75, 0.45, 0.42, MARBLE); ledge(b, F, HIGH - 0.6, 0.6, 0.5, MARBLE)
    if (open && near(b)) statue(b, F, W / 2, 0, -0.45, 2.35, ...DRESSED[k % 6])
    if (near(b)) lay(b, F, W / 2 - 0.2, W / 2 + 0.2, 4.05, 4.65, 0.1, 0xe2b45c) // the keystone
  }
}
function staSeats(b, map, us) {
  if (!b.level) { sweep(b, map, us, [[0, 0], [0, 1.3, PALE], [12.4, TOP, MARBLE], [12.4, HIGH, TRAV], [SO, HIGH, MARBLE], [SO, 0, TRAV]]); return }
  sweep(b, map, us, staSteps(b))
  sweep(b, map, us, [[SO - 0.5, HIGH - 1.1], [SO - 0.5, HIGH, TRAV], [SO, HIGH, MARBLE]])
}
function staSide(b, v = 0, tribune = false) { // 26.8 m of a long side: five bays
  const map = straight(SI), X = SL / 2, us = [-X, X]
  staSeats(b, map, us)
  staBays(b, map, cuts(-X, X, 5), v)
  if (!b.level) return
  for (const x of [-X + 0.6]) stairs(b, map, x - 0.6, x + 0.6, ...SQ)
  for (const x of [-6.7, 6.7]) { const z = SI + 0.03; sheet(b, x - 0.75, x + 0.75, 0, 1.05, z, DEEP); if (near(b)) sheet(b, x - 0.95, x + 0.95, 1.0, 1.22, z + 0.02, 0xe2b45c) } // doors in the foot of the stand
  cloths(b, map, -X + 1.3, X, ...SQ, 7)
  if (!tribune) return
  // The place of the giver of the games: a marble box with a canopy, over the rows.
  b.box(0, 1.3, 11.4, 6.4, 1.9, 5, MARBLE, 'flrt'); flat(b, -2.9, 2.9, 9.1, 13.7, 3.24, RED)
  for (const s of both) for (const z of [9.3, 13.5]) { b.limb([s * 2.8, 3.2, z], [s * 2.8, 6.6, z], 0.2, 0.17, 0x9a4f63, near(b) ? 6 : 3, false); if (near(b)) b.box(s * 2.8, 6.45, z, 0.6, 0.25, 0.6, 0xe2b45c, 'fblrd') }
  b.box(0, 6.65, 11.4, 6.8, 0.5, 5.2, MARBLE, 'fblrd'); b.tri([-3.4, 7.15, 14], [3.4, 7.15, 14], [0, 8.4, 14], CREAM); for (const s of both) { const q = [[s * 3.5, 7.1, 14.1], [s * 3.5, 7.1, 8.7], [0, 8.5, 8.7], [0, 8.5, 14.1]]; b.flag(2, () => b.quad(...(s > 0 ? q : q.reverse()), 0xd2643a)) }
  if (near(b)) { b.box(0, 3.24, 11.2, 1.1, 0.6, 0.9, 0xe2b45c, 'flrt'); b.box(0, 3.8, 10.8, 1.1, 1.1, 0.16, 0xe2b45c, 'flrt'); b.at(0, 7.55, 14.02, () => b.lathe([[0.42, 0], [0.34, 0.1], [0.2, 0.06]], 10, GREEN2), 0, 1, pi / 2) }
  b.sway(0.03, () => b.flag(3, () => { for (const s of both) b.quad([s * 2 - 0.7, 1.45, 13.96], [s * 2 + 0.7, 1.45, 13.96], [s * 2 + 0.7, 2.95, 13.96], [s * 2 - 0.7, 2.95, 13.96], 0xffffff) }))
}
function staApse(b) { // a quarter of the round end
  const map = round_(17.5, 18, 0.93), us = cuts(0, pi / 2, near(b) ? 6 : b.level ? 5 : 2)
  staSeats(b, map, us)
  staBays(b, map, cuts(0, pi / 2, b.level ? 7 : 1), 2)
  if (!b.level) return
  for (const i of [1, 2]) stairs(b, map, (i * pi) / 6 - 0.03, (i * pi) / 6 + 0.03, ...SQ)
  cloths(b, map, 0.05, pi / 2 - 0.05, ...SQ, 6, 0.035)
}
// The front: z = 0 is the lot's edge; the wall stands 2.2 to 3.4 behind it. Two storeys, a great arch over the way in.
function staFront(b) {
  const X = 32, H = 4.1, Z = -2.1, E = -3.5, up = 11.4, A = 5.4
  if (!b.level) { for (const s of both) { sheet(b, s > 0 ? H : -X, s > 0 ? X : -H, 0, HIGH, Z, TRAV); sheet(b, s > 0 ? H : -X, s > 0 ? X : -H, 0, HIGH, E, TRAV, -1) } b.box(0, 6.9, (Z + E) / 2, 2 * A, up - 6.9, Z - E, MARBLE, 'fbtd'); return }
  for (const s of both) {
    const a = s > 0 ? A : -X, L = (X - A) / 5
    for (const i of range(5)) for (const f of both) { // both faces
      const p = [a + L * i, 0, f > 0 ? Z : E], q = [a + L * (i + 1), 0, f > 0 ? Z : E], F = f > 0 ? facet(p, q) : facet(q, p), k = s > 0 ? i : 4 - i, open = f > 0 && k % 2 === 0
      if (f > 0) { arch(b, F, 0, 4.9, 1.5, { top: 0.75, deep: open ? 0.6 : 0.5, back: open ? RED : 0x5a3a30 }); arch(b, F, 4.9, HIGH, 1.2, { top: 1.75, foot: 0.75, n: 5, plain: true, back: [WINE, TEAL][k % 2] }); pilaster(b, F, s > 0 ? L : 0, 0, 4.9, 0.7, 0.28); pilaster(b, F, s > 0 ? L : 0, 5.3, HIGH - 0.6, 0.6, 0.24, MARBLE, 0xe2b45c); if (open && k) statue(b, F, L / 2, 0, -0.1, 2.3, ...DRESSED[(k + (s > 0 ? 1 : 3)) % 6]) }
      else { b.flag(1, () => lay(b, F, 0, L, 1.2, HIGH, 0, 0xffffff)); lay(b, F, 0, L, 0, 1.2, 0.03, RED); if (near(b)) { lay(b, F, 0, L, 1.2, 1.36, 0.04, OCHRE); lay(b, F, 0.8, L - 0.8, 2.2, 6.4, 0.03, [TEAL, OCHRE][i % 2]); lay(b, F, 1, L - 1, 2.4, 6.2, 0.05, [WINE, RED][i % 2]) } }
      ledge(b, F, 4.75, 0.45, 0.36, MARBLE); ledge(b, F, HIGH - 0.6, 0.6, 0.44, MARBLE)
    }
    flat(b, s > 0 ? A : -X, s > 0 ? X : -A, E, Z, HIGH, MARBLE)
    const x = s * X; b.quad(...((q) => (s > 0 ? q : q.reverse()))([[x, 0, Z], [x, 0, E], [x, HIGH, E], [x, HIGH, Z]]), TRAV)
  }
  for (const f of both) { const p = [-A, 0, f > 0 ? Z + 0.25 : E - 0.25], q = [A, 0, p[2]], F = f > 0 ? facet(p, q) : facet(q, p), n = near(b) ? 8 : 4, s = 4.4
    const a = (i) => { const t = pi - (pi * i) / n; return [A + H * cos(t), s + 3 * sin(t)] }
    lay(b, F, 0, A - H, 0, 8.6, 0, MARBLE); lay(b, F, A + H, 2 * A, 0, 8.6, 0, MARBLE)
    for (const i of range(n)) { const c = a(i), d = a(i + 1); b.quad(F(c[0], c[1], 0), F(d[0], d[1], 0), F(d[0], 8.6, 0), F(c[0], 8.6, 0), MARBLE); if (f > 0) b.quad(F(c[0], c[1], -1.9), F(d[0], d[1], -1.9), F(d[0], d[1], 0), F(c[0], c[1], 0), dim(TRAV, 0.85)) }
    if (f > 0) { b.quad(F(A - H, 0, 0), F(A - H, 0, -1.9), F(A - H, s, -1.9), F(A - H, s, 0), TRAV); b.quad(F(A + H, 0, -1.9), F(A + H, 0, 0), F(A + H, s, 0), F(A + H, s, -1.9), TRAV) }
    ledge(b, F, 8.5, 0.4, 0.4, 0xe2b45c); b.flag(1, () => lay(b, F, 0, 2 * A, 8.9, up, 0, MARBLE)); ledge(b, F, up, 0.35, 0.35, MARBLE)
    if (f > 0) letters(b, F, 'STADIVM', A, 9.45, 1.15, 8, { color: 0xb5702a })
    for (const u of near(b) ? [0.65, 2 * A - 0.65] : []) pilaster(b, F, u, 0, 8.5, 0.8, 0.26, 0xd9b078)
  }
  flat(b, -A, A, E - 0.25, Z + 0.25, up + 0.35, MARBLE); for (const s of both) { const q = [[s * A, 0, Z + 0.25], [s * A, 0, E - 0.25], [s * A, up, E - 0.25], [s * A, up, Z + 0.25]]; b.quad(...(s > 0 ? q : q.reverse()), TRAV) }
  // Victory with her wreath, gilded, over the way in.
  b.at(0, up + 0.35, (Z + E) / 2, () => { b.box(0, 0, 0, 1.5, 0.6, 1.2, MARBLE, 'fblrt'); b.at(0, 0.6, 0, () => figure(b, 'lady', { robe: 0xe2b45c, cloak: 0xd29a3c, stone: 0xe8c274, spear: false }), 0, 3); if (near(b)) b.both(() => { for (const s of both) b.quad([s * 0.2, 2.6, -0.2], [s * 1.5, 3.7, -0.5], [s * 1.25, 1.9, -0.45], [s * 0.3, 1.5, -0.2], 0xe2b45c) }) })
}
function staFloor(b) { // 22 m of the track: fine sand, raked across
  const L = 22, X = 17.4
  if (!b.level) return flat(b, -X, X, -L / 2, L / 2, FLOOR, SAND)
  const n = near(b) ? 5 : 1
  for (const i of range(n)) flat(b, -X, X, -L / 2 + (L * i) / n, -L / 2 + (L * (i + 1)) / n, FLOOR, i % 2 ? SAND : 0xe8cb98)
  if (near(b)) for (const i of range(3)) patch(b, (fleck(i, 3) - 0.5) * 28, (fleck(i, 8) - 0.5) * 18, 1 + fleck(i, 2), 0.7, FLOOR + 0.02, i % 2 ? SAND2 : 0xecd3a6)
}
const staEnd = (b) => fan(b, 17.9, SAND, 0xe8cb98)
// The stands' ends beside the front wall: s = 1 closes the right stand, seen from the way in.
function staCap(b) { const map = straight(SI); cap(b, map, 0, b.level ? [...staSteps(b).slice(0, -2), [SO, HIGH - 1.1]] : [[0, 0], [0, 1.3], [12.4, TOP], [SO, HIGH]], TRAV, 1); cap(b, map, 0, [[12.4, 0], [12.4, HIGH], [SO, HIGH]], TRAV, 1) }
function staStart(b) { // the stone sill where the runners set their toes, two grooves in it: flat, one walks over it
  if (!b.level) return
  b.box(0, FLOOR, 0, 27, 0.08, 1.3, dim(TRAV, 0.94), near(b) ? 'fblrt' : 't')
  if (!near(b)) return
  for (const z of [-0.24, 0.16]) flat(b, -13.3, 13.3, z, z + 0.09, FLOOR + 0.095, 0x7a5a3c)
  // by it: a discus or two, jumping weights, a cloth with oil flasks
  for (const [x, z] of [[-14.6, 1.6], [-15.3, 2.3]]) b.at(x, FLOOR, z, () => b.lathe([[0.34, 0], [0.34, 0.07], [0, 0.1]], 7, BRONZE))
  b.flag(3, () => flat(b, 13.6, 15.6, 1.2, 2.6, FLOOR + 0.03, 0xffffff)); for (const i of range(3)) jar(b, 14 + i * 0.5, FLOOR + 0.03, 1.6 + 0.3 * (i % 2), 0.17, [0xc8643a, 0x2f2620, BRONZE][i]); for (const s of both) b.box(14.9 + s * 0.2, FLOOR + 0.03, 2.2, 0.16, 0.14, 0.4, 0xb0a48c, 'fblrt')
}
function staPit(b) { // the soft ground the jumpers land in, dug over: flat
  if (!b.level) return
  flat(b, -2, 2, -7.5, 7.5, FLOOR + 0.02, PLANK); flat(b, -1.85, 1.85, -7.35, 7.35, FLOOR + 0.035, 0xf0dcb0)
  if (near(b)) for (const i of range(7)) patch(b, -1 + 2 * fleck(i, 1), -6 + 1.9 * i, 0.5, 0.35, FLOOR + 0.05, i % 2 ? SAND2 : 0xe6cd9a)
}
function staPrizes(b) { // on the closed spot to the right of the way in: the table with the oak wreaths (3.2 x 3.2)
  if (!b.level) return flat(b, -1.5, 1.5, -1.5, 1.5, 0.6, MARBLE)
  b.box(0, 0, 0, 3.1, 0.5, 3, MARBLE, 'fblrt')
  b.at(0, 0.5, 0, () => {
    b.box(0, 0.82, 0, 2.5, 0.1, 1.1, 0xe2b45c, 'fblrtd'); for (const s of both) b.box(s * 0.95, 0, 0, 0.24, 0.82, 0.8, MARBLE, 'fblr')
    if (!near(b)) return
    for (const x of [-0.85, 0, 0.85]) { b.at(x, 0.92, 0.1, () => b.lathe([[0.3, 0], [0.36, 0.07], [0.28, 0.14], [0.2, 0.08]], 9, [GREEN, GREEN2])) }
    b.flag(3, () => b.quad([-0.6, 0.2, 0.57], [0.6, 0.2, 0.57], [0.6, 0.92, 0.57], [-0.6, 0.92, 0.57], 0xffffff))
    jar(b, 1.2, 0, -1, 1.05, 0xb5532f); jar(b, 0.55, 0, -1.1, 0.95, 0x2f2620); jar(b, -1.2, 0, 0.95, 0.8, 0xb5532f)
  })
}
function staJudges(b) { // and to the left: the judges' bench, a palm in a jar, the trumpet
  b.box(0, 0, 0, 3.1, 0.5, 3, MARBLE, 'fblrt'); if (!b.level) return
  b.box(0, 0.5, -0.6, 2.6, 0.5, 0.65, 0x9a4f63, 'fblrt'); b.box(0, 1, -0.95, 2.6, 0.7, 0.14, 0x9a4f63, 'fblrt')
  if (!near(b)) return
  b.flag(3, () => { b.box(-0.7, 1, -0.55, 0.8, 0.1, 0.5, 0xffffff, 'fblrt'); b.box(0.75, 1, -0.55, 0.8, 0.1, 0.5, 0xffffff, 'fblrt') })
  b.at(1.1, 0.5, 0.85, () => { b.lathe([[0.16, 0], [0.32, 0.3], [0.2, 0.62], [0.26, 0.7]], 7, BRONZE); b.both(() => { for (const i of range(6)) { const a = i * 1.05, c = sin(a), d = cos(a); b.tri([d * 0.07, 0.66, -c * 0.07], [-d * 0.07, 0.66, c * 0.07], [c * 0.75, 1.9 + 0.3 * (i % 2), d * 0.75], i % 2 ? GREEN : GREEN2) } }) })
  b.limb([-1.2, 0.56, 0.9], [0.3, 0.56, 0.75], 0.03, 0.05, 0xe2b45c, 5); b.limb([0.3, 0.56, 0.75], [0.62, 0.62, 0.72], 0.05, 0.19, 0xe2b45c, 6)
}
// ---------------------------------------------------------------- the Circus Flaminius: a green, a market and a meeting place
// No stone seats, no real barrier. Along the edges grass banks with a few planks to sit on, stalls, the speakers' platform and spoils.
const FD = 8, FL = 25 // r = 0 at 12 m from the middle, 20 at the lot's edge
const bankSteps = [[0.15, 0], [0.15, 0.45, TUFA], [0.6, 0.45, 0xcaa572], [2.2, 1.35, GRASS], [4, 2.35, GRASS2], [5.2, 2.75, GRASS], [6.1, 2.65, GRASS2], [7.6, 0, GRASS]]
function bankAt(b, map, us) { sweep(b, map, us, b.level ? bankSteps : [[0.15, 0], [0.6, 0.45, TUFA], [4.6, 2.6, GRASS], [7.6, 0, GRASS2]], 0.06) }
function plankSeats(b, map, u0, u1, list = [1, 2, 3]) { // boards on stones, along the slope: where one sits
  for (const i of list) { const r = 0.4 + i * 1.05, y = 0.45 + i * 0.58 + 0.24; b.quad(map(u0, y, r), map(u1, y, r), map(u1, y, r + 0.5), map(u0, y, r + 0.5), PLANK); b.quad(map(u0, y - 0.1, r), map(u1, y - 0.1, r), map(u1, y, r), map(u0, y, r), PLANK2); if (near(b)) b.quad(map(u0, y - 0.3, r + 0.08), map(u1, y - 0.3, r + 0.08), map(u1, y - 0.1, r + 0.08), map(u0, y - 0.1, r + 0.08), 0x6a5136) }
}
function flaBank(b, v = 0) {
  const map = straight(FD), X = FL / 2, us = cuts(-X, X, near(b) ? 7 : b.level ? 2 : 1)
  bankAt(b, map, us)
  if (!b.level) return b.at(v ? 6 : -3, 1.8, FD - 5.4, () => b.lathe([[2.4, 0.6], [0, 6]], 3, GREEN))
  for (const [a, c] of v ? [[-9.5, -3], [3, 10]] : [[-11, -6.5], [-4.5, 4.5]]) { plankSeats(b, map, a, c); if (near(b)) { const go = (u, i, w) => b.flag(3, () => { const r = 0.42 + i * 1.05, y = 0.45 + i * 0.58 + 0.29; b.quad(map(u, y, r), map(u + w, y, r), map(u + w, y, r + 0.45), map(u, y, r + 0.45), 0xffffff) }); go(a + 1, 2, 1.1); go((a + c) / 2, 1, 0.9); go(c - 1.6, 3, 1.2) } }
  for (const [x, h, c] of v ? [[-7, 8.4, GREEN], [5.6, 7.4, GREEN2]] : [[-3, 7.6, GREEN2], [9, 8.6, GREEN]]) { const z = FD - 5.6; b.limb([x, 2, z], [x + 0.2, 5, z], 0.26, 0.17, 0x7a5638, near(b) ? 5 : 3, false); b.blob(x, 5.9, z, 2.5, 1.7, 2.1, c, near(b) ? 8 : 5); if (near(b)) { b.blob(x + 1.2, 6.9 + h * 0.06, z + 0.2, 1.6, 1.2, 1.5, GREEN2, 7) } }
  if (!near(b)) return
  for (const i of range(3)) { const u = -X + 1 + 23 * fleck(i, v + 2), r = 1 + 3 * fleck(i, 9), y = 0.45 + 0.56 * (r - 0.6) + 0.12, p = (du, dr, dy) => map(u + du, y + dy, r + dr); b.both(() => b.tri(p(-0.35, 0, 0), p(0.35, 0.1, 0), p(0.05, 0.1, 0.42), i % 2 ? 0xa9bf5e : GREEN2)) } // tufts
  for (const i of range(4)) { const u = -X + 2 + 21 * fleck(i, v + 5), p = (du, dr) => map(u + du, 0.5 + 0.56 * dr, 0.7 + dr); b.quad(p(-0.7, 0), p(0.6, 0), p(0.9, 1.4), p(-0.5, 1.5), EARTH) } // worn paths up the bank
}
function flaApse(b) { // a quarter of the round end: the bank, with a row of tall trees
  const map = round_(11.5), us = cuts(0, pi / 2, near(b) ? 8 : b.level ? 4 : 2)
  bankAt(b, map, us)
  for (const i of range(4)) { const a = 0.2 + i * 0.39, p = map(a, 0, 5.3); if (!b.level) { if (i % 2) b.at(p[0], 1.8, p[2], () => b.lathe([[1.4, 0], [0, 9.5]], 3, GREEN)); continue } b.limb([p[0], 2.2, p[2]], [p[0], 4.4, p[2]], 0.24, 0.18, 0x7a5638, near(b) ? 5 : 3, false); b.blob(p[0], 6.2, p[2], 1.25, 2.6, 1.25, i % 2 ? GREEN : GREEN2, near(b) ? 7 : 5); b.blob(p[0], 9.2, p[2], 0.85, 2.2, 0.85, i % 2 ? GREEN2 : GREEN, near(b) ? 6 : 4) }
  if (b.level) { plankSeats(b, map, 0.15, 0.62); plankSeats(b, map, 0.85, 1.4) }
}
// A stall facing +z: a counter, goods, an awning. 5 wide.
function stall(b, x, z, what, hue = 0) {
  b.at(x, 0, z, () => {
    const W = 4.8
    if (!b.level) return b.flag(3, () => b.quad([-W / 2, 2.7, 1.9], [W / 2, 2.7, 1.9], [W / 2, 3.7, -1.9], [-W / 2, 3.7, -1.9], hue % 2 ? 0xffffff : CREAM))
    for (const s of both) { b.limb([s * (W / 2 - 0.1), 0, 1.6], [s * (W / 2 - 0.1), 2.75, 1.6], 0.08, 0.07, PINE, 3, false); b.limb([s * (W / 2 - 0.1), 0, -1.7], [s * (W / 2 - 0.1), 3.65, -1.7], 0.09, 0.08, PINE, 3, false) }
    const n = near(b) ? 4 : 1
    b.sway(0.03, () => { for (const i of range(n)) { const a = -W / 2 + (W * i) / n, c = a + W / n, go = () => { b.both(() => b.quad([a, 2.7, 1.9], [c, 2.7, 1.9], [c, 3.7, -1.9], [a, 3.7, -1.9], i % 2 ? CREAM : 0xffffff)); if (near(b)) b.quad([a, 2.42, 1.92], [c, 2.42, 1.92], [c, 2.7, 1.9], [a, 2.7, 1.9], i % 2 ? CREAM : 0xffffff) }; i % 2 ? go() : b.flag(3, go) } })
    b.box(0, 0, -1.85, W, 2.1, 0.08, PLANK2, 'fb')
    b.box(0, 0.78, 0.75, W - 0.8, 0.1, 0.95, PLANK, near(b) ? 'fblrtd' : 'ft'); for (const s of both) b.box(s * 1.7, 0, 0.75, 0.12, 0.78, 0.8, PLANK2, 'fblr')
    if (!near(b)) return
    const T = 0.88
    if (what === 'pots') { for (const i of range(4)) jar(b, -1.5 + i, T, 0.7, 0.42 + 0.12 * (i % 3), [0xc8643a, 0x2f2620, 0xd98a4a][i % 3]); for (const i of range(2)) jar(b, -1.2 + i * 1.5, 0, -1.1, 1, i % 2 ? 0xb8754a : 0xc98a5a) }
    if (what === 'fruit') for (const i of range(4)) b.at(-1.5 + i, T, 0.75, () => { b.lathe([[0.3, 0], [0.42, 0.2]], 6, 0xb98444); b.lathe([[0.4, 0.16], [0, 0.44]], 6, [0xb8322a, 0xe0a13a, 0x7f9a48, 0x6a3a5a][i]) })
    if (what === 'cloth') { for (const i of range(4)) b.box(-1.5 + i, T, 0.75, 0.7, 0.14 + 0.09 * (i % 3), 0.6, [0x8d2c3a, 0x2f6f86, OCHRE, CREAM][i], 'fblrt'); for (const i of range(3)) b.both(() => b.quad([-1.7 + i * 1.3, 1, -1.7], [-0.8 + i * 1.3, 1, -1.7], [-0.8 + i * 1.3, 2.7, -1.7], [-1.7 + i * 1.3, 2.7, -1.7], [0x2f6f86, OCHRE, 0x8d2c3a][i])) }
    if (what === 'bread') { for (const i of range(5)) b.at(-1.6 + i * 0.75, T, 0.62 + 0.24 * (i % 2), () => b.lathe([[0.26, 0], [0, 0.17]], 7, i % 3 ? 0xc98a45 : 0xa86a35)); sack(b, -1.4, 0, -1.1, 0.3, 1.1) }
    if (what === 'coins') { b.at(0, 0, 0.75, () => moneyTable(b, { w: 2.2, d: 1, h: 0.95 })); b.box(-1.5, 0, -1.1, 0.9, 0.55, 0.6, 0x6a4430, 'fblrt'); b.box(-1.5, 0.2, -0.79, 0.94, 0.08, 0.02, 0xc9a04a, 'f') }
    if (what === 'baskets') for (const i of range(6)) b.at(-1.7 + (i % 3) * 1.6, i < 3 ? T : 0, i < 3 ? 0.75 : -1, () => b.lathe([[0.24, 0], [0.36, 0.34 + 0.12 * (i % 2)], [0.3, 0.5]], 6, [0xb98444, 0xd0a05c]))
  })
}
const WARES = ['pots', 'fruit', 'cloth', 'bread', 'coins', 'baskets']
function flaMarket(b, v = 0) { // 25 m of the edge: four stalls under the wall of the river merchants
  const X = FL / 2
  for (const i of range(3)) stall(b, (i - 1) * 7.6, 4.9, WARES[(i + v * 3) % 6], i)
  if (!b.level) { b.flag(1, () => { sheet(b, -X, X, 0, 2.9, 1.9, 0xffffff); sheet(b, -X, X, 0, 2.9, 1.1, 0xffffff, -1) }); flat(b, -X, X, 1.1, 1.9, 2.9, 0xd2643a); return flat(b, -X, X, 0.4, FD - 0.2, 0.1, EARTH2) }
  // The wall behind them, plastered, with a tiled top and notices of sales.
  for (const s of both) { b.flag(1, () => sheet(b, -X, X, 0.7, 2.7, 1.5 + s * 0.35, 0xffffff, s)); sheet(b, -X, X, 0, 0.7, 1.5 + s * 0.38, RED, s); b.flag(2, () => { const q = [[-X, 2.65, 1.5 + s * 0.6], [X, 2.65, 1.5 + s * 0.6], [X, 3.05, 1.5], [-X, 3.05, 1.5]]; b.quad(...(s > 0 ? q : q.reverse().map((p) => p)), 0xd2643a) }) }
  flat(b, -X, X, 0.4, FD - 0.1, 0.12, EARTH2)
  if (!near(b)) return
  for (const i of range(6)) { const x = -10.4 + i * 4.2; sheet(b, x - 1, x + 1, 1, 2.3, 1.11, [CREAM, OCHRE, TEAL][i % 3], -1); if (i % 3 === 0) for (const k of range(4)) sheet(b, x - 0.8, x + 0.1 + 0.7 * fleck(k, i), 2.05 - k * 0.25, 2.13 - k * 0.25, 1.09, RED, -1) }
  for (const i of range(3)) { const x = -11 + i * 7.4; if (i % 2) { sack(b, x, 0.12, 6.4, 0.5, 1.1); sack(b, x + 0.5, 0.12, 5.8, -0.3, 1.1) } else { jar(b, x, 0.12, 6.2, 0.95); jar(b, x + 0.4, 0.12, 5.8, 0.95, 0xc98a5a) } }
}
function flaSpeak(b) { // the platform where tribunes speak to the people: tufa, a rail, a bench, two urns for a vote
  const map = straight(FD), X = FL / 2
  for (const s of both) { const us = s > 0 ? cuts(5.8, X, near(b) ? 2 : 1) : cuts(-X, -5.8, near(b) ? 2 : 1); bankAt(b, map, us); cap(b, map, s * 5.8, b.level ? bankSteps : [[0.15, 0], [0.6, 0.45], [4.6, 2.6], [7.6, 0]], GRASS2, -s) }
  b.box(0, 0, 3.7, 11.2, 1.75, 6, TUFA, 'fblrt'); if (!b.level) return
  b.box(0, 1.75, 3.7, 11.6, 0.2, 6.3, TRAV, near(b) ? 'fblrtd' : 'fblrt'); flat(b, -5.2, 5.2, 1, 6.4, 1.97, 0xd9bd8a)
  sheet(b, -5.6, 5.6, 0, 0.4, 6.74, dim(TUFA, 0.8))
  // the painted back screen, a bench for the magistrates before it
  b.flag(1, () => sheet(b, -4.2, 4.2, 1.95, 4.7, 1.3, 0xffffff)); sheet(b, -4.2, 4.2, 0, 4.7, 1.1, PLANK, -1); for (const s of both) b.box(s * 4.3, 0, 1.2, 0.3, 5, 0.3, PINE, 'fblrt'); b.box(0, 4.7, 1.2, 9, 0.24, 0.5, PINE, 'fblrtd')
  sheet(b, -3.7, 3.7, 2.3, 4.4, 1.33, RED)
  b.box(0, 1.95, 2.2, 5.6, 0.5, 0.7, PLANK, near(b) ? 'fblrt' : 'ft')
  if (!near(b)) return
  flatLetters(b, (u, v, h) => [u, v, 1.34 + h], 'CONTIO', 0, 3, 0.8, 4.6, { color: CREAM })
  for (const x of [-5.3, -2.7, 0, 2.7, 5.3]) b.box(x, 1.95, 6.55, 0.14, 0.85, 0.14, PINE, 'fblrt'); b.box(0, 2.72, 6.55, 10.7, 0.12, 0.14, PLANK, 'fblrtd'); b.box(0, 2.3, 6.55, 10.7, 0.08, 0.08, PLANK, 'fbtd')
  for (const s of both) b.at(s * 4.2, 1.95, 5.2, () => { b.box(0, 0, 0, 0.6, 0.7, 0.6, MARBLE, 'fblrt'); b.at(0, 0.7, 0, () => b.lathe([[0.1, 0], [0.3, 0.4], [0.16, 0.7], [0.24, 0.8]], 7, BRONZE)) })
  for (const x of [-1.6, 0, 1.6]) for (const y of [0.85]) b.at(x, y, 6.7, () => b.lathe([[0.42, 0], [0.34, 0.08], [0, 0.12]], 8, [0xe2b45c, 0xa8322a]), 0, 1, pi / 2)
  for (const i of range(4)) { b.box(-6.0, 0, 5.8 - i * 0.55, 0.9, 1.75 - i * 0.42, 0.55, i % 2 ? TRAV : dim(TRAV, 0.92), 'flt') }
}
// A stone-thrower taken from the king, 3.4 long, looking +z.
function engine(b) {
  if (!b.level) return b.box(0, 0.2, 0, 1, 1.5, 3, PLANK2, 'fblrt')
  for (const s of both) { beam(b, [s * 0.32, 1.25, 1.3], [s * 0.75, 0, 1.7], 0.09); beam(b, [s * 0.22, 1.05, -0.5], [s * 0.5, 0, -1.2], 0.08) }
  b.box(0, 1.1, -0.2, 0.36, 0.26, 3.4, PLANK, near(b) ? 'fblrtd' : 'lrt'); b.box(0, 0.75, 1.25, 2, 0.16, 0.42, PLANK2, near(b) ? 'fblrtd' : 'ft'); b.box(0, 1.85, 1.25, 2, 0.16, 0.42, PLANK2, near(b) ? 'fblrtd' : 'ft')
  for (const s of both) { for (const k of [0.38, 0.95]) b.box(s * k, 0.9, 1.25, 0.12, 0.96, 0.4, PLANK2, 'fblr'); b.limb([s * 0.66, 0.9, 1.25], [s * 0.66, 1.86, 1.25], 0.16, 0.16, 0xe8d3a0, near(b) ? 6 : 3, false); b.limb([s * 0.66, 1.38, 1.25], [s * 1.75, 1.42, 0.75], 0.08, 0.05, P.wood, near(b) ? 5 : 3); if (near(b)) b.limb([s * 1.72, 1.42, 0.76], [0, 1.4, -1.3], 0.025, 0.025, P.rope, 3, false) }
  if (near(b)) { b.box(0, 2.0, 1.25, 2.05, 0.08, 0.48, BRONZE, 'fblrt'); b.blob(0, 1.5, -0.4, 0.17, 0.17, 0.17, 0xb0a48c, 6); for (const s of both) b.at(s * 0.18, 1.2, -1.75, () => b.lathe([[0.26, 0], [0.26, 0.06], [0, 0.06]], 6, P.wood), 0, 1, 0, (s * -pi) / 2) }
}
function flaSpoils(b) { // the king's arms and engines, set out for the triumph, and his statue in gold
  const X = FL / 2
  b.box(0, 0, 3.8, FL - 0.4, 0.7, 6.2, TUFA, b.level ? 'fblrt' : 'ft'); if (b.level) b.box(0, 0.7, 3.8, FL - 0.1, 0.16, 6.5, TRAV, near(b) ? 'fblrtd' : 'fblrt')
  const Y = 0.86
  b.box(0, Y, 3, 2.2, 1.3, 2.2, 0x9a4f63, b.level ? 'fblrt' : 'ft'); b.at(0, Y + 1.3, 3, () => figure(b, 'king', { stone: 0xe8b84c, robe: 0xe2b45c, cloak: 0xd29a3c, metal: 0xe8c274, fine: 1 }), 0, 3.1)
  if (!b.level) return sheet(b, -X + 0.2, X - 0.2, Y, 2.8, 0.72, PLANK2)
  for (const s of both) { b.at(s * 5.1, Y, 3.6, () => engine(b)); for (const [i, x] of [2.4, 8.3].entries()) b.at(s * x, Y, i === 1 ? 2 : 1.7, () => trophy(b, { cloth: [0x8d2c3a, 0x2f6f86, OCHRE][i], shield: [0x3f7a5a, 0xa8322a, 0x2f5f78][i], fine: 0.5 }), -s * 0.15, 3) }
  if (!b.level) return
  sheet(b, -X + 0.2, X - 0.2, Y, 2.8, 0.72, PLANK2); sheet(b, -X + 0.2, X - 0.2, 0.7, 2.8, 0.66, PLANK, -1); for (const x of [-12, -6, 0, 6, 12]) b.box(x, 0.7, 0.7, 0.24, 2.4, 0.24, PINE, 'fblrt')
  if (!near(b)) return
  // shields hung on the boards, heaps of armour, the silver on its litter
  for (const i of range(8)) { const x = -10.5 + i * 3; b.at(x, 1.9, 0.76, () => { b.lathe([[0.56, 0], [0.44, 0.1], [0, 0.22]], 7, [0xe2b45c, [RED, TEAL, WINE, 0x5f7a3c][i % 4]]) }, 0, 1, pi / 2) }
  for (const s of both) {
    b.at(s * 9.6, Y, 4.9, () => { b.box(0, 0.42, 0, 2.6, 0.12, 1, PLANK, 'fblrtd'); for (const z of [-0.4, 0.4]) b.limb([-1.9, 0.5, z], [1.9, 0.5, z], 0.05, 0.05, PINE, 4); for (const x of [-1, 1]) for (const z of [-0.35, 0.35]) b.box(x, 0, z, 0.1, 0.42, 0.1, PINE, 'fblr'); for (const i of range(4)) b.at(-0.9 + i * 0.6, 0.54, 0.1 * (i % 2), () => b.lathe([[0.1, 0], [0.24, 0.3], [0.12, 0.6 + 0.3 * (i % 2)]], 6, i % 2 ? 0xd4d6cf : 0xe2b45c)) })
    for (const i of range(3)) b.at(s * (2 + 0.6 * i), Y, 5.6 + 0.35 * fleck(i, 3), () => b.lathe([[0.24, 0], [0.22, 0.2], [0, 0.36]], 6, i % 2 ? BRONZE : 0xe2b45c)) // helmets
    for (const i of range(4)) b.limb([s * (11.6 - 0.14 * i), Y, 5.9], [s * (12.05 - 0.2 * i), 3.4, 5.2], 0.035, 0.03, PINE, 3)
  }
}
const flaMidOf = (v) => (b) => { // across: x -2.2..2.2, along z
  const n = 2
  for (const i of range(n)) for (const s of [i % 2 ? 1 : -1]) b.at(0, 0, (i - 0.5) * 7.2, () => stall(b, 0, 0, WARES[(i * 2 + v * 3 + 1) % 6], i + v), (s * pi) / 2)
  if (!near(b)) return
  for (const s of both) { jar(b, s * 1.3, 0, 6.8, 0.95, 0xc98a5a); jar(b, s * 0.8, 0, 7, 0.95); sack(b, s * 1.2, 0, -6.9, 0.6, 1.1) }
}
function flaPost(b) { // the turning post: three cones of timber on a low mound; the round side to +z
  if (!b.level) return b.lathe([[1.5, 0], [0, 4.6]], 4, 0x8a5a36)
  const c = near(b) ? 8 : 5
  b.lathe(b.level ? [[2.25, 0], [2.25, 0.5], [0, 0.62]] : [[2.2, 0], [0, 0.6]], near(b) ? 12 : 6, [TUFA, GRASS])
  for (const [x, z] of [[-1.15, -0.2], [0, 1], [1.15, -0.2]]) b.at(x, 0.4, z, () => b.lathe(b.level ? [[0.5, 0], [0.42, 0.9], [0.34, 1.9], [0.18, 3.5], [0, 4.3]] : [[0.5, 0], [0, 4.3]], c, b.level ? [0x8a5a36, 0x9a6840, 0x8a5a36, 0xe2b45c] : 0x8a5a36))
  if (near(b)) b.at(0, 0.6, -1.4, () => { b.box(0, 0, 0, 0.9, 0.8, 0.6, TRAV, 'fblrt'); b.at(0, 0.8, 0, () => b.lathe([[0.26, 0], [0.34, 0.16]], 7, [BRONZE])) }) // a small altar to those below, for the Taurian games
}
function flaFront(b) { // z = 0 is the lot's edge, the wall 1.5 to 2.5 behind it; the way in between two masts
  const X = 19.6, A = 2.9, Z = -2, y = 2.2
  for (const s of both) {
    const a = s > 0 ? A : -X, c = s > 0 ? X : -A
    if (!b.level) { sheet(b, a, c, 0, 2.6, Z, 0xffffff); sheet(b, a, c, 0, 2.6, Z - 0.6, 0xffffff, -1); continue }
    for (const f of both) { b.flag(1, () => sheet(b, a, c, 0.7, y, Z + f * 0.35, 0xffffff, f)); sheet(b, a, c, 0, 0.7, Z + f * 0.38, RED, f); b.flag(2, () => { const q = [[a, y - 0.05, Z + f * 0.62], [c, y - 0.05, Z + f * 0.62], [c, y + 0.45, Z], [a, y + 0.45, Z]]; b.quad(...(f > 0 ? q : q.reverse()), 0xd2643a) }) }
    b.box(s * A, 0, Z, 0.9, 5.2, 0.9, TUFA, 'fblrt'); b.box(s * A, 5.2, Z, 1.2, 0.3, 1.2, TRAV, near(b) ? 'fblrtd' : 'fblrt')
    b.at(s * A, 5.5, Z, () => trophy(b, { cloth: 0x8d2c3a, shield: s > 0 ? 0x2f6f86 : 0xa8322a, fine: near(b) ? 1 : 0.5 }), 0, 2.6)
    if (!near(b)) continue
    for (const i of range(4)) { const x = s * (5.4 + i * 3.7); sheet(b, x - 1.2, x + 1.2, 0.9, 1.95, Z + 0.37, [CREAM, OCHRE, TEAL, CREAM][i]); if (i % 3 === 0) for (const k of range(4)) sheet(b, x - 1, x + 0.2 + 0.7 * fleck(k, i + s), 1.72 - k * 0.2, 1.79 - k * 0.2, Z + 0.39, k ? 0x33211c : RED) }
  }
  b.box(0, 4.25, Z, 5.6, 0.95, 0.5, 0xffffff, near(b) ? 'fblrtd' : 'fbtd'); if (!b.level) return
  letters(b, (u, v, h) => [u, v, Z + 0.25 + h], 'FLAMINIVS', 0, 4.42, 0.6, 4.6, { color: RED })
  if (near(b)) letters(b, (u, v, h) => [-u, v, Z - 0.25 - h], 'CIRCVS', 0, 4.42, 0.6, 3.6, { color: RED })
}
function flaFloor(b) { // 26 m of the green: worn earth, grass at the edges
  const L = 26, X = 11.9
  if (!b.level) return flat(b, -X, X, -L / 2, L / 2, FLOOR, EARTH)
  const n = near(b) ? 6 : 2, w = (i, s) => 7.6 + 2.2 * fleck(i, s)
  for (const i of range(n)) { const a = -L / 2 + (L * i) / n, c = a + L / n, m = (i + 1) % n; b.quad([-w(i, 1), FLOOR, a], [-w(m, 1), FLOOR, c], [w(m, 2), FLOOR, c], [w(i, 2), FLOOR, a], i % 2 ? EARTH : 0xd4ac74); b.quad([-X, FLOOR, a], [-X, FLOOR, c], [-w(m, 1), FLOOR, c], [-w(i, 1), FLOOR, a], i % 2 ? GRASS : 0x99ad58); b.quad([w(i, 2), FLOOR, a], [w(m, 2), FLOOR, c], [X, FLOOR, c], [X, FLOOR, a], i % 2 ? 0x99ad58 : GRASS) }
  if (near(b)) for (const i of range(5)) patch(b, (fleck(i, 3) - 0.5) * 19, (fleck(i, 8) - 0.5) * 22, 1.1 + fleck(i, 2), 0.8 + 0.5 * fleck(i, 4), FLOOR + 0.02, [EARTH2, 0xdcb983, 0x9fae62][i % 3])
}
const flaEnd = (b) => fan(b, 11.9, EARTH, GRASS, 0.66)
const flaCap = (b) => cap(b, straight(FD), 0, b.level ? bankSteps : [[0.15, 0], [0.6, 0.45], [4.6, 2.6], [7.6, 0]], GRASS2, 1)
function flaMats(b, v = 0) { // goods laid out on cloths on the ground, none above the shin
  if (!b.level) return
  b.flag(3, () => flat(b, -1.5, 1.5, -1, 1, FLOOR + 0.03, 0xffffff)); flat(b, -1.3, 1.3, -0.8, 0.8, FLOOR + 0.045, v ? 0xe8cf9c : CREAM)
  if (!near(b)) return
  for (const i of range(5)) { const x = -1 + 0.5 * i, z = i % 2 ? 0.3 : -0.35; v ? b.at(x, FLOOR + 0.04, z, () => b.lathe([[0.12, 0], [0.24, 0.1], [0.2, 0.05], [0, 0.04]], 7, [0xc8643a, 0x2f2620, 0xd98a4a][i % 3])) : b.at(x, FLOOR + 0.04, z, () => b.lathe([[0.2, 0], [0.24, 0.1], [0, 0.17]], 6, [0xb98444, [0xb8322a, 0x7f9a48, OCHRE][i % 3]])) }
}
function flaTrough(b) { // on the closed spots by the way in: a trough for the animals, hitching rail
  if (!b.level) return flat(b, -1, 1, -1.3, 1.3, 0.7, TRAV)
  b.box(0, 0, 0, 1.3, 0.72, 2.7, TRAV, 'fblr'); flat(b, -0.65, 0.65, -1.35, 1.35, 0.72, TRAV); flat(b, -0.45, 0.45, -1.15, 1.15, 0.74, POOL)
  if (near(b)) { b.box(0, 0, -1.2, 0.5, 1.5, 0.4, TUFA, 'fblrt'); b.limb([0, 1.2, -1], [0, 1.12, -0.6], 0.06, 0.05, BRONZE, 5); b.limb([0, 1.1, -0.62], [0, 0.72, -0.5], 0.035, 0.05, [1.2, 1.35, 1.35], 4, false); for (const s of both) b.box(-1, 0, s * 1.1, 0.16, 1.1, 0.16, PINE, 'fblrt'); b.box(-1, 0.85, 0, 0.12, 0.12, 2.5, PINE, 'fblrtd') }
}
// ---------------------------------------------------------------- "Hadrian's Circus": Trajan's basin for fights between ships, drained
const HI = 10.5, HL = 24.9, HO = 9.2, HT = 7.1, HQ = [4, 1.4, 3.5, 1.45, 0.72]
const hadSteps = (b) => [[0, 0], [0, 0.6, 0x7f8f78], [0, 1.95, 0xa9a689], [0, 2.75, 0xffffff, 1], [0.05, 3.5, TRAV], [1.4, 3.5, PALE], ...rows(...HQ, BRICK, PALE, b), [HO, 6.38, PALE]]
function hadBays(b, map, list, from = 0) {
  if (!b.level) return
  for (const i of range(list.length - 1)) {
    const F = outside(map, list[i], list[i + 1], HO), k = from + i
    arch(b, F, 0, 4.6, 1.5, { stone: 0xffffff, flag: 1, inner: BRICK2, back: k % 3 ? DEEP : PLANK2, top: 0.8, deep: 0.8, n: 5 }); lay(b, F, 0, F.w, 4.6, 7.4, 0, BRICK2)
    pilaster(b, F, 0, 0, 7.4, 0.85, 0.3, BRICK, TRAV); ledge(b, F, 4.5, 0.32, 0.22, TRAV); ledge(b, F, 7.2, 0.4, 0.34, TRAV)
    if (near(b)) { const m = F.w / 2; lay(b, F, m - 0.45, m + 0.45, 5.3, 6.5, 0.02, DEEP); for (const s of both) lay(b, F, m + s * 0.55 - 0.1, m + s * 0.55 + 0.1, 5.2, 6.6, 0.05, TRAV); if (k % 3 === 0) for (const y of [1.1, 2.2]) lay(b, F, m - 1.4, m + 1.4, y, y + 0.16, -0.7, P.wood) }
  }
}
function hadSeats(b, map, us) {
  if (!b.level) return sweep(b, map, us, [[0, 0], [0, 3.5, 0xb9b48f], [HO, HT, BRICK], [HO, 0, BRICK2]])
  sweep(b, map, us, hadSteps(b)); sweep(b, map, us, [[HO - 0.6, 6.38], [HO - 0.6, 7.6, BRICK], [HO, 7.6, TRAV]])
}
function hadWall(b, map, u, w, k) { // on the basin's wall: a sluice, or a bronze head that pours
  const q = (du, y, r) => map(u + du * w, y, r)
  const lay2 = (a, c, y0, y1, h, col) => b.quad(q(a, y0, -h), q(c, y0, -h), q(c, y1, -h), q(a, y1, -h), col)
  if (k) { lay2(-1.5, 1.5, 0, 2.5, 0.03, TRAV); lay2(-1.15, 1.15, 0, 2.1, 0.05, DEEP); if (near(b)) { lay2(-1.1, 1.1, 0.7, 2.1, 0.09, PLANK2); for (const x of [-0.75, 0, 0.75]) lay2(x - 0.07, x + 0.07, 0.6, 2.1, 0.12, BRONZE) } return }
  if (!near(b)) return
  lay2(-0.32, 0.32, 2.05, 2.7, 0.06, BRONZE); lay2(-0.14, 0.14, 2.14, 2.34, 0.09, DEEP); lay2(-0.16, 0.16, 0.2, 2.05, 0.02, 0x6f8a6a)
}
function hadSide(b) {
  const map = straight(HI), X = HL / 2, us = [-X, X]
  hadSeats(b, map, us); hadBays(b, map, cuts(-X, X, 5))
  if (!b.level) return
  for (const x of [-X + 0.55]) stairs(b, map, x - 0.55, x + 0.55, ...HQ, TRAV)
  hadWall(b, map, 0, 1, 1); for (const x of [-8.3, -4.2, 4.2, 8.3]) hadWall(b, map, x, 1, 0)
  cloths(b, map, -X + 1.5, X, ...HQ, 4)
}
function hadApse(b) {
  const map = round_(13.9), us = cuts(0, pi / 2, near(b) ? 7 : b.level ? 4 : 2)
  hadSeats(b, map, us); hadBays(b, map, cuts(0, pi / 2, 7), 1)
  if (!b.level) return
  stairs(b, map, pi / 4 - 0.035, pi / 4 + 0.035, ...HQ, TRAV); hadWall(b, map, 0.34, 0.072, 1); hadWall(b, map, 1.2, 0.072, 0)
  cloths(b, map, 0.1, 1.45, ...HQ, 5, 0.05)
}
function hadCap(b) { const map = straight(HI); cap(b, map, 0, b.level ? hadSteps(b) : [[0, 0], [0, 3.5], [HO, HT]], BRICK, 1); cap(b, map, 0, [[HO - 0.6, 0], [HO - 0.6, 7.6], [HO, 7.6]], BRICK, 1) }
function hadFloor(b) { // 22 m of the basin's bed: pale mud, still damp, thin pools: all of it flat
  const L = 22, X = 13.8
  if (!b.level) return flat(b, -X, X, -L / 2, L / 2, FLOOR, MUD)
  const n = near(b) ? 4 : 1
  for (const i of range(n)) flat(b, -X, X, -L / 2 + (L * i) / n, -L / 2 + (L * (i + 1)) / n, FLOOR, near(b) ? b.jit(MUD, 0.04) : MUD)
  for (const s of both) for (const i of range(near(b) ? 2 : 1)) { const x = s * (6.4 + 5 * fleck(i, s + 3)), z = -6 + i * 10 + 2 * fleck(i, 5), w = 1.6 + 1.3 * fleck(i, 6); patch(b, x, z, w * 1.35, w * 1.8, FLOOR + 0.02, WET); if ((i + s) % 2 === 0 || !near(b)) patch(b, x + 0.2, z, w * 0.8, w * 1.3, FLOOR + 0.035, WATER, 0.5) }
  if (!near(b)) return
  for (const s of both) { flat(b, s * 13 - 0.35, s * 13 + 0.35, -L / 2, L / 2, FLOOR + 0.025, WET); for (const i of range(1)) { const z = -8 + 5 * i + 2 * fleck(i, s); b.quad([s * 9, FLOOR + 0.03, z], [s * 9 + 0.5, FLOOR + 0.03, z + 0.2], [s * 9 + 1.6, FLOOR + 0.03, z - 0.9], [s * 9 + 1.2, FLOOR + 0.03, z - 1.1], dim(WET, 0.92)) } }
}
function hadEnd(b) { fan(b, 13.9, MUD); if (b.level) { patch(b, 0.6, -8.5, 5.5, 2.4, FLOOR + 0.02, WET); patch(b, 0, -8.7, 4, 1.5, FLOOR + 0.035, WATER) } }
function hadShip(b, v = 0) { // on the stone bed in the middle, 33 m long: a warship of the show on its props, bow to +z
  const L = 29, y = 1.35, S = [[0xa8322a, OCHRE], [0x2b7280, CREAM]][v]
  b.box(0, 0, 0, 5.6, 0.6, 33.4, TUFA, 'fblrt'); if (b.level) b.box(0, 0.6, 0, 5.9, 0.18, 33.7, TRAV, near(b) ? 'fblrtd' : 'fblrt')
  if (!b.level) { for (const s of both) { const q = [[s * 0.4, 1, -12], [s * 0.4, 1, 12], [s * 2.1, 3.3, 10], [s * 2.1, 3.3, -11]]; b.both(() => b.quad(...q, S[0])) } b.quad([-2, 3, 10], [2, 3, 10], [2, 3, -11], [-2, 3, -11], PLANK); b.both(() => { b.tri([-1.8, 3, -10], [1.8, 3, -10], [0, 7, -15], S[0]); b.tri([-1.8, 3, 10], [1.8, 3, 10], [0, 4.6, 15], S[0]) }); return }
  b.at(0, 0, 0, () => hull(b, { L, B: 4.3, H: 3.5, keel: y, rise: 1.2, stern: 3.2, color: S[0], wale: S[1], deck: PLANK, fore: 0.1, deckAt: 0.2 }), -pi / 2)
  for (const i of range(near(b) ? 6 : 3)) { const z = -11 + (22 * i) / (near(b) ? 5 : 2); for (const s of both) beam(b, [s * 2.6, 0.78, z], [s * 1.75, 2.8, z], 0.12); b.box(0, 0.78, z, 1.5, 0.62, 0.5, P.wood, 'fblr') }
  b.box(0, 2.25, 9.9, 0.55, 0.7, 4.2, S[0], near(b) ? 'fblrtd' : 'flr'); b.at(0, 2.6, 11.95, () => beak(b, 1.1), 0, 1.35) // the ram, on the end of the keel
  for (const s of both) { const q = (z, h) => [s * 0.06 + s * (15 - z) * 0.17, h, z]; if (near(b)) { b.at(s * 1.05, 3.55, 11.6, () => b.lathe([[0.36, 0], [0.3, 0.05], [0, 0.08]], 8, [CREAM, CREAM]), s * 1.15, 1, pi / 2); b.at(s * 1.09, 3.55, 11.63, () => b.lathe([[0.17, 0.04], [0, 0.12]], 6, PITCH), s * 1.15, 1, pi / 2) } }
  // The curled stern, the fighters' tower, the mast laid down along the deck, oars tied up.
  for (const [i, x] of [-0.4, 0, 0.4].entries()) { const p = [[x, 6.6, -14], [x * 1.4, 8.4, -14.4], [x * 1.8, 9.6, -13.6], [x * 2, 9.7, -12.7]]; for (const k of range(near(b) ? 3 : 1)) b.limb(p[k], p[near(b) ? k + 1 : 3], 0.13, 0.09, i === 1 ? OCHRE : S[1], near(b) ? 4 : 3, false) }
  b.box(0, 3.4, 5, 2.4, 2.5, 2.4, PLANK2, 'fblrt'); b.box(0, 5.9, 5, 2.8, 0.7, 2.8, S[0], near(b) ? 'fblrtd' : 'fblrt'); if (near(b)) { for (const s of both) for (const t of both) b.box(s * 1.1, 6.6, 5 + t * 1.1, 0.6, 0.5, 0.6, S[1], 'fblrt'); for (const s of both) { b.box(s * 1.21, 4.3, 5, 0.03, 0.9, 0.5, PITCH, 'lr') } b.box(0, 4.3, 6.21, 0.5, 0.9, 0.03, PITCH, 'f') }
  b.limb([0.3, 3.55, 3.4], [0.5, 4.4, -11], 0.17, 0.1, PINE, near(b) ? 6 : 3)
  if (!near(b)) return
  for (const s of both) { for (const i of range(7)) b.at(s * 2.13, 3.25, -8 + i * 2, () => b.lathe([[0.46, 0], [0.32, 0.08], [0, 0.13]], 6, [S[1], i % 2 ? CREAM : S[0]]), (s * pi) / 2, 1, 0); for (const i of range(6)) b.limb([s * 1.5, 3.85, -9 + 0.2 * i], [s * (1.62 - 0.05 * i), 3.75, 2.4 - 0.2 * i], 0.05, 0.04, PLANK, 3, false) }
}
function hadGap(b) { // the stone bed's end: bollards, a coil, an anchor (3 m)
  b.box(0, 0, 0, 5.6, 0.6, 2.6, TUFA, 'fblrt'); if (!b.level) return
  b.box(0, 0.6, 0, 5.9, 0.18, 2.9, TRAV, 'fblrt'); for (const s of both) b.at(s * 1.9, 0.78, 0.4, () => b.lathe([[0.32, 0], [0.24, 0.35], [0.36, 0.75], [0, 0.85]], near(b) ? 8 : 5, TRAV))
  if (near(b)) { b.at(0.2, 0.78, 0.5, () => b.lathe([[0.6, 0], [0.66, 0.14], [0.45, 0.3], [0.2, 0.22]], 8, P.rope)); b.limb([-0.9, 0.85, -0.7], [0.9, 1, -0.7], 0.07, 0.07, PITCH, 4); b.limb([0.9, 1, -1.1], [0.9, 1, -0.3], 0.13, 0.13, 0x8a8f88, 4); rope(b, [1.9, 1.3, 0.4], [-1.9, 1.3, 0.4], 0.35) }
}
function hadFront(b) { // z = 0 is the lot's edge; the wall 2.6 to 3.8 behind it. Two towers with the wheels of the sluices, a bridge between them
  const X = 23.6, H = 4, T = 9, Z = -2.4, E = -3.7
  for (const s of both) {
    const a = s > 0 ? T : -X, L = (X - T) / 3
    if (!b.level) { b.box(s * (H + X) / 2, 0, (Z + E) / 2, X - H, 7.6, Z - E, BRICK, 'fblrt'); b.box(s * (H + T) / 2, 7.6, (Z + E) / 2, T - H, 3, Z - E, BRICK, 'fblrt'); continue }
    for (const i of range(3)) for (const f of both) { const p = [a + L * i, 0, f > 0 ? Z : E], q = [a + L * (i + 1), 0, p[2]], F = f > 0 ? facet(p, q) : facet(q, p)
      if (f > 0) { arch(b, F, 0, 4.6, 1.5, { stone: 0xffffff, flag: 1, inner: BRICK2, back: i % 2 ? PLANK2 : DEEP, top: 0.8, deep: 0.5 }); lay(b, F, 0, L, 4.6, 7.4, 0, BRICK2); pilaster(b, F, s > 0 ? L - 0.4 : 0.4, 0, 7.4, 0.85, 0.28, BRICK, TRAV); ledge(b, F, 4.5, 0.32, 0.22, TRAV) }
      else { lay(b, F, 0, L, 0, 2, 0, 0xa9a689); b.flag(1, () => lay(b, F, 0, L, 2, 7.4, 0, 0xffffff)); if (near(b)) lay(b, F, 0, L, 2.9, 3.2, 0.03, TEAL) }
      ledge(b, F, 7.2, 0.4, 0.34, TRAV) }
    flat(b, a, s > 0 ? X : -T, E, Z, 7.6, TRAV); { const q = [[s * X, 0, Z], [s * X, 0, E], [s * X, 7.6, E], [s * X, 7.6, Z]]; b.quad(...(s > 0 ? q : q.reverse()), BRICK2) }
    const m = s * (H + T) / 2, w = T - H, D = Z - E + 0.5, z = (Z + E) / 2
    b.flag(1, () => b.box(m, 0, z, w, 10.2, D, 0xffffff, 'fblr')); b.box(m, 0, z, w + 0.2, 0.8, D + 0.16, TRAV, 'fblrt'); b.box(m, 7.2, z, w + 0.3, 0.35, D + 0.3, TRAV, near(b) ? 'fblrtd' : 'fblrt')
    b.flag(2, () => { for (const f of both) { const q = [[m - w / 2 - 0.4, 10, z + f * (D / 2 + 0.5)], [m + w / 2 + 0.4, 10, z + f * (D / 2 + 0.5)], [m + w / 2 + 0.4, 11.5, z], [m - w / 2 - 0.4, 11.5, z]]; b.quad(...(f > 0 ? q : q.reverse()), 0xd2643a) } }); for (const e of both) { const x = m + e * w / 2, q = [[x, 10, z + D / 2], [x, 10, z - D / 2], [x, 11.45, z]]; b.tri(...(e > 0 ? q : q.reverse()), CREAM) }
    b.quad([m - w / 2 - 0.4, 10, z + D / 2 + 0.5], [m - w / 2 - 0.4, 10, z - D / 2 - 0.5], [m + w / 2 + 0.4, 10, z - D / 2 - 0.5], [m + w / 2 + 0.4, 10, z + D / 2 + 0.5], P.wood)
    for (const f of both) { const at = z + f * (D / 2 + 0.02); if (!near(b)) { sheet(b, m - 0.9, m + 0.9, 7.9, 9.4, at, DEEP, f); continue } for (const x of [-1.2, 1.2]) sheet(b, m + x - 0.55, m + x + 0.55, 7.9, 9.3, at, DEEP, f); b.at(m, 4.6, at + f * 0.1, () => { b.lathe([[1.5, -0.1], [1.5, 0.12], [1.2, 0.12], [1.2, -0.1]], 12, [PLANK2, PLANK, PLANK2]); for (const i of range(4)) b.box(0, 0, 0, 0.16, 0.12, 2.7, PLANK, 'fblrt', (i * pi) / 4); b.lathe([[0.26, 0], [0.26, 0.3], [0, 0.3]], 7, BRONZE) }, f < 0 ? pi : 0, 1, pi / 2); sheet(b, m - 1.7, m + 1.7, 0.9, 2.5, at, 0x5a3a30, f) }
  }
  if (!b.level) return b.box(0, 5.6, (Z + E) / 2, 2 * H, 1.7, 1, PLANK, 'fbtd')
  b.box(0, 5.3, (Z + E) / 2, 2 * H, 0.35, 1.5, PLANK, 'fbtd'); for (const s of both) { b.box(0, 5.65, (Z + E) / 2 + s * 0.7, 2 * H, 1.3, 0.12, CREAM, 'fbtd') }
  letters(b, (u, v, h) => [u, v, (Z + E) / 2 + 0.77 + h], 'NAVMACHIA', 0, 5.9, 0.85, 6.9, { color: 0xa8322a })
  if (near(b)) for (const x of [-2.4, 0, 2.4]) { b.limb([x, 5.3, (Z + E) / 2 + 0.4], [x, 4.7, (Z + E) / 2 + 0.4], 0.05, 0.05, BRONZE, 4, false); b.at(x, 4.35, (Z + E) / 2 + 0.4, () => b.lathe([[0.12, 0], [0.22, 0.2], [0.1, 0.42]], 6, 0xe2b45c)) }
}
function hadStore(b, v = 0) { // on the closed spots by the way in, 3.2 x 3.2: oars and shields, or a skiff on trestles
  if (!b.level) return flat(b, -1.3, 1.3, -1.5, 1.5, 1.3, v ? 0x2b7280 : PLANK)
  if (v) { for (const z of [-1, 1]) { b.box(0, 0.62, z, 1.7, 0.14, 0.16, PINE, 'fblrtd'); for (const s of both) beam(b, [s * 0.75, 0, z], [s * 0.6, 0.65, z], 0.07) } b.at(0, 0, 0, () => hull(b, { L: 3.3, B: 1.5, H: 1.4, keel: 0.8, rise: 0.3, stern: 0.3, color: 0x2b7280, wale: OCHRE, deckAt: 0.5 }), pi / 2); return }
  b.box(0, 0, -1.4, 3, 2, 0.14, PLANK2, 'fblrt'); for (const i of range(near(b) ? 7 : 3)) b.limb([-1.2 + 0.4 * i, 0, -0.5], [-1.1 + 0.4 * i, 3.2, -1.3], 0.05, 0.05, PLANK, 3, false)
  if (!near(b)) return
  for (const i of range(3)) b.at(-1 + i, 0.55, 0.2, () => b.lathe([[0.5, 0], [0.4, 0.08], [0, 0.18]], 8, [OCHRE, i % 2 ? RED : TEAL]), 0, 1, 1.15)
  b.box(0.8, 0, 1.1, 1.2, 0.6, 0.7, 0x6a4430, 'fblrt'); b.box(-0.8, 0, 1.1, 0.9, 0.5, 0.7, PLANK, 'fblrt')
}
// ---------------------------------------------------------------- Taurus' amphitheatre: a ring of stone, wooden stands standing up out of it
// An oval: the sand 11.9 x 15.8 (half), 11 m of stand. The front quarter ends at the way in.
const TA = 12.1, TB = 16.7, TO = 10.4, WAY = 3.6, STONE_H = 5.6, WOOD_H = 10.6, oval = round_(TA, TB), tau_ = (u, y, r) => { const p = oval(u, y, r); return p[2] > 0 && Math.abs(p[0]) < WAY ? [WAY, y, (TB + r) * Math.sqrt(1 - (WAY / (TA + r)) ** 2)] : p } /* the way in is cut straight */, TQ = [7, 1.3, 2.2, 1.15, 0.86]
const tauSteps = (b) => [[0, 0], [0, 1.75, 0xffffff, 1], [0, 2.2, TRAV], [1.3, 2.2, TRAV], ...rows(...TQ, 0xb98350, PLANK, b), [TO - 0.2, 8.22, PLANK2]]
function tauRing(b, u0, u1, bays, from) {
  const us = cuts(u0, u1, near(b) ? bays * 2 : b.level ? bays : 2)
  if (!b.level) return sweep(b, tau_, us, [[0, 0], [0, 2.2, TRAV], [9.4, 8.2, PLANK], [TO, WOOD_H, PINE], [TO, STONE_H, PLANK2], [TO, 0, TRAV]])
  sweep(b, tau_, us, tauSteps(b)); cloths(b, tau_, u0 + 0.05, u1 - 0.05, ...TQ, 10, 0.05)
  for (const i of range(2)) { const u = u0 + ((u1 - u0) * (i + 0.5)) / 2; stairs(b, tau_, u - 0.035, u + 0.035, ...TQ, CREAM) }
  const js = cuts(u0, u1, bays)
  for (const i of range(bays)) {
    const F = outside(tau_, js[i], js[i + 1], TO), W = F.w, k = from + i, m = W / 2
    // below: blocks of stone, deep arches; heads of bulls on the keystones
    arch(b, F, 0, STONE_H, 1.5, { stone: TRAV, inner: TUFA, top: 1.25, deep: 1, back: k % 2 ? WINE : DEEP }); if (near(b)) for (const y of [0.95, 1.9, 2.85, 3.8]) for (const [a, c] of [[0.4, m - 1.5], [m + 1.5, W - 0.4]]) lay(b, F, a, c, y, y + 0.07, 0.015, dim(TRAV, 0.72))
    b.at(...F(0, 0, 0.1), () => b.lathe(near(b) ? [[0.62, 0], [0.62, 0.35], [0.5, 0.42], [0.43, 4.2], [0.62, 4.6]] : [[0.5, 0], [0.45, 4.6]], near(b) ? 8 : 4, TRAV)); ledge(b, F, STONE_H - 1, 0.35, 0.62, MARBLE); ledge(b, F, STONE_H - 0.35, 0.4, 0.75, MARBLE)
    if (near(b) && k % 2) { const p = F(m, 4.02, 0.12); b.at(p[0], p[1], p[2], () => { b.box(0, 0, 0, 0.34, 0.5, 0.2, 0xe2b45c, 'flrtd'); for (const s of both) b.limb([s * 0.14, 0.42, 0.1], [s * 0.46, 0.66, 0.12], 0.07, 0.02, CREAM, 4) }, atan2(F(m, 0, 1)[0] - F(m, 0, 0)[0], F(m, 0, 1)[2] - F(m, 0, 0)[2])) }
    // above: the carpenters' work: posts, crosses, boards painted red, an open gallery under a boarded roof
    const h = -0.35; lay(b, F, 0, W, STONE_H, 8.15, h, k % 2 ? 0xbf6a44 : 0xc98a4c); b.box(...F(0, STONE_H, h + 0.1), 0.34, WOOD_H - STONE_H, 0.34, PINE, 'fblr', atan2(F(0, 0, 1)[0] - F(0, 0, 0)[0], F(0, 0, 1)[2] - F(0, 0, 0)[2]))
    for (const y of near(b) ? [STONE_H + 0.1, 8, 9] : [8]) lay(b, F, 0, W, y, y + 0.24, h + 0.18, PINE)
    if (near(b)) { b.limb(F(0.1, STONE_H + 0.2, h + 0.12), F(W - 0.1, 8, h + 0.12), 0.09, 0.09, PLANK, 3, false); b.limb(F(W - 0.1, STONE_H + 0.2, h + 0.12), F(0.1, 8, h + 0.12), 0.09, 0.09, PLANK, 3, false) }
    const e = 2.6, hi = WOOD_H + 0.75 // the roof of the gallery: pale boards, falling outwards; its underside closed
    const o = (u, v, d) => tau_(u, v, TO + d), A = js[i], B = js[i + 1]
    b.flag(2, () => b.quad(o(B, WOOD_H, 0.35), o(A, WOOD_H, 0.35), o(A, hi, -e), o(B, hi, -e), k % 2 ? 0xe0a566 : 0xd59a5c)); b.quad(o(A, WOOD_H - 0.12, 0.35), o(B, WOOD_H - 0.12, 0.35), o(B, hi - 0.12, -e), o(A, hi - 0.12, -e), PLANK2)
    b.quad(o(A, hi - 0.35, -e), o(B, hi - 0.35, -e), o(B, hi, -e), o(A, hi, -e), RED); b.quad(o(B, WOOD_H - 0.12, 0.35), o(A, WOOD_H - 0.12, 0.35), o(A, WOOD_H, 0.35), o(B, WOOD_H, 0.35), RED)
    b.limb(o(A, 8.2, 0.05 - e), o(A, hi - 0.3, 0.05 - e), 0.1, 0.09, PINE, near(b) ? 4 : 3, false)
    if (k % 2 === 0) { const p = o((A + B) / 2, 0, -0.35); b.limb([p[0], hi - 0.4, p[2]], [p[0], 14, p[2]], 0.12, 0.08, PINE, near(b) ? 5 : 3, false); b.at(p[0], 14, p[2], () => b.lathe([[0.16, 0], [0, 0.35]], 5, 0xe2b45c)) } // the masts
  }
  for (const y of [1.2]) if (near(b)) sweep(b, tau_, us, [[-0.03, y], [-0.03, y + 0.14, OCHRE]], 0)
}
const tauBack = (b) => tauRing(b, 0, pi / 2, 6, 0)
const GAP = pi - Math.asin(WAY / (TA + TO)) // the way in
function tauFront(b) {
  tauRing(b, pi / 2, GAP, 5, 6)
  // the wall of the way in, from the sand to the street: the stand's end, plastered below
  const steps = b.level ? [...tauSteps(b).slice(0, -1), [TO, 8.2]] : [[0, 0], [0, 2.2], [9.4, 8.2], [TO, 8.2]]
  cap(b, tau_, GAP, steps, 0xd8a066, 1); if (!b.level) return
  const z0 = tau_(GAP, 0, 0)[2], z1 = tau_(GAP, 0, TO)[2], x = WAY - 0.03; b.flag(1, () => b.quad([x, 0, z0], [x, 0, z1], [x, 2.2, z1], [x, 2.2, z0], 0xffffff)); b.quad([x - 0.02, 0, z0], [x - 0.02, 0, z1], [x - 0.02, 0.9, z1], [x - 0.02, 0.9, z0], RED)
}
function tauGate(b) { // over the way in, at the oval's front (z = 0 is the middle of the lot): spoils, the name, the bull
  const Z = 27, D = 2.4, H = 3.1, W = 5.2, top = 8.4, E = Z - D
  if (!b.level) { b.box(0, 4.9, Z - D / 2, 2 * W, top - 4.9, D, MARBLE, 'fbtd'); for (const s of both) b.box(s * (H + W) / 2, 0, Z - D / 2, W - H, 4.9, D, MARBLE, 'fblr'); return b.at(0, top, Z - D / 2, () => ox(b, { coat: 0xe2b45c, bull: true }), -pi / 2, 1.6) }
  const n = near(b) ? 8 : 4, s0 = 2.7, a = (i) => { const t = pi - (pi * i) / n; return [H * cos(t), s0 + 2.15 * sin(t)] }
  for (const f of both) { const F = f > 0 ? (u, v, h) => [u, v, Z + h] : (u, v, h) => [-u, v, E - h]
    for (const s of both) lay(b, F, s > 0 ? H : -W, s > 0 ? W : -H, 0, 5.6, 0, MARBLE)
    for (const i of range(n)) { const p = a(i), q = a(i + 1); b.quad(F(p[0], p[1], 0), F(q[0], q[1], 0), F(q[0], 5.6, 0), F(p[0], 5.6, 0), MARBLE); if (f > 0) b.quad(F(p[0], p[1], -D), F(q[0], q[1], -D), F(q[0], q[1], 0), F(p[0], p[1], 0), TRAV) }
    lay(b, F, -W, W, 5.6, 6.9, 0, RED); lay(b, F, -W, W, 6.9, top, 0, CREAM); F.w = 2 * W; const G = Object.assign((u, v, h) => F(u - W, v, h), { w: 2 * W }); ledge(b, G, 5.45, 0.25, 0.25, 0xe2b45c); ledge(b, G, 6.8, 0.22, 0.25, 0xe2b45c); ledge(b, G, top, 0.4, 0.45, MARBLE)
    if (f > 0) letters(b, F, 'STATILIVS TAVRVS'.replace(' ', '·'), 0, 7.25, 0.78, 9.2, { color: 0xa8322a })
    if (near(b) && f > 0) { for (const i of range(7)) { const x = -4.4 + i * 1.47; if (i % 2) b.at(x, 6.2, Z + 0.03, () => b.lathe([[0.42, 0], [0.32, 0.09], [0, 0.16]], 8, [0xe2b45c, TEAL]), 0, 1, pi / 2); else for (const s of both) b.limb([x - s * 0.5, 5.75, Z + 0.07], [x + s * 0.5, 6.7, Z + 0.07], 0.05, 0.04, CREAM, 3) } for (const s of both) pilaster(b, G, W + s * (H + W) / 2, 0, 5.5, 0.9, 0.3, 0xd9a06a, 0xe2b45c) }
  }
  for (const s of both) { const q = [[s * W, 0, Z], [s * W, 0, E], [s * W, top, E], [s * W, top, Z]], r = [[s * H, 0, Z], [s * H, 0, E], [s * H, s0, E], [s * H, s0, Z]]; b.quad(...(s > 0 ? q : q.reverse()), TRAV); b.quad(...(s > 0 ? r.reverse() : r), TRAV) }
  flat(b, -W, W, E, Z, top + 0.4, MARBLE)
  b.box(0, top + 0.4, Z - D / 2, 4.6, 0.7, 1.7, 0x9a4f63, 'fblrt'); b.at(-0.1, top + 1.1, Z - D / 2, () => ox(b, { coat: 0xe2b45c, light: 0xeac06a, horn: CREAM, muzzle: BRONZE, bull: true, pillar: near(b) }), 0, 1.7)
}
function tauFloor(b) {
  const n = near(b) ? 20 : b.level ? 12 : 8, p = (i, k) => { const t = (i * tau) / n; return [(TA + 0.1) * k * sin(t), FLOOR, (TB + 0.1) * k * cos(t)] }
  for (const i of range(n)) { b.tri([0, FLOOR, 0], p(i, 0.62), p(i + 1, 0.62), SAND); if (b.level) b.quad(p(i, 0.62), p(i, 1), p(i + 1, 1), p(i + 1, 0.62), near(b) ? b.jit(0xe8cb98, 0.03) : 0xe8cb98); else b.quad(p(i, 0.62), p(i, 1), p(i + 1, 1), p(i + 1, 0.62), SAND) }
  flat(b, -3.3, 3.3, TB - 1, 27, FLOOR - 0.02, b.level ? SAND2 : SAND)
  if (near(b)) for (const i of range(6)) patch(b, (fleck(i, 3) - 0.5) * 16, (fleck(i, 8) - 0.5) * 22, 1.2 + fleck(i, 2), 0.8, FLOOR + 0.02, i % 2 ? SAND2 : 0xecd3a6)
}
// ---------------------------------------------------------------- the Circus of Nero: a private course in the gardens across the river
// Low seats of pale stone; along their top a garden of cypresses and box; in the middle the red obelisk, plain, without signs.
const NI = 9.5, NL = 24.6, NO = 8.5, NQ = [5, 1, 1.15, 0.85, 0.5]
const nerSteps = (b) => [[0, 0], [0, 0.85, 0xffffff, 1], [0, 1.15, MARBLE], [1, 1.15, PALE], ...rows(...NQ, SHADE, MARBLE, b), [5.35, 4.15, MARBLE], [5.7, 4.15, MARBLE], [5.7, 3.95, SHADE], [8, 3.95, GRASS], [8, 4.7, MARBLE], [NO, 4.7, MARBLE]]
function nerTop(b, map, us, list) { // the garden along the top: box hedge, cypresses, flowers
  if (!b.level) return
  sweep(b, map, us, [[6, 3.95], [6, 4.75, GREEN], [6.6, 4.75, GREEN2], [6.6, 3.95, GREEN]], 0.08)
  for (const [u, k] of list) { const p = map(u, 0, 7.3); k ? (b.blob(p[0], 6.1, p[2], 0.75, 2.1, 0.75, GREEN, near(b) ? 6 : 4), b.blob(p[0], 8.5, p[2], 0.5, 1.7, 0.5, GREEN2, near(b) ? 5 : 4)) : b.blob(p[0], 4.7, p[2], 0.8, 0.8, 0.8, near(b) ? GREEN2 : GREEN, 5) }
}
function nerBays(b, map, list, from = 0) { // the garden wall outside: painted trellis and shrubs between pilasters
  for (const i of range(list.length - 1)) {
    const F = outside(map, list[i], list[i + 1], NO), m = F.w / 2, k = from + i
    if (!b.level) { lay(b, F, 0, F.w, 0, 4.7, 0, CREAM); continue }
    b.flag(1, () => lay(b, F, 0, F.w, 0.8, 4.7, 0, 0xffffff)); lay(b, F, 0, F.w, 0, 0.8, 0.02, RED); pilaster(b, F, 0, 0, 4.4, 0.6, 0.25, MARBLE); ledge(b, F, 4.4, 0.35, 0.34, MARBLE)
    lay(b, F, m - 1.7, m + 1.7, 1.15, 3.95, 0.03, k % 2 ? TEAL : 0x4d6f48); if (!near(b)) continue
    for (const q of range(3)) { const x = m - 1.1 + 1.1 * q, h = 1.9 + 0.7 * fleck(q, k); b.tri(F(x - 0.42, 1.2, 0.05), F(x + 0.42, 1.2, 0.05), F(x, 1.2 + h, 0.05), q % 2 ? GREEN2 : 0x8fa850); b.quad(F(x - 0.12, 0.9 + h, 0.07), F(x, 0.78 + h, 0.07), F(x + 0.12, 0.9 + h, 0.07), F(x, 1.02 + h, 0.07), [RED, OCHRE, CREAM][(q + k) % 3]) }
    for (const x of [-1.76, 1.76]) lay(b, F, m + x - 0.06, m + x + 0.06, 1.05, 4.05, 0.05, OCHRE); for (const y of [1.05, 3.95]) lay(b, F, m - 1.8, m + 1.8, y, y + 0.1, 0.05, OCHRE)
  }
}
const nerFar = [[0, 0], [0, 1.15, PALE], [5.3, 4.15, MARBLE], [NO, 5, GREEN]]
function nerSide(b) {
  const map = straight(NI), X = NL / 2, us = [-X, X]
  sweep(b, map, us, b.level ? nerSteps(b) : nerFar); nerBays(b, map, cuts(-X, X, b.level ? 4 : 1)); if (!b.level) return b.both(() => b.tri([-1.2, 4.5, 2], [1.2, 4.5, 2], [0, 10, 2], GREEN))
  nerTop(b, map, us, near(b) ? range(5).map((i) => [-9.8 + i * 4.9, i % 2 === 0]) : [[-7, 1], [7, 1]])
  stairs(b, map, -X + 0.05, -X + 1.1, ...NQ); cloths(b, map, -X + 1.4, X, ...NQ, 3)
}
function nerApse(b) {
  const map = round_(12.95, 13.4, 0.96), us = cuts(0, pi / 2, near(b) ? 7 : b.level ? 4 : 2)
  sweep(b, map, us, b.level ? nerSteps(b) : nerFar); nerBays(b, map, cuts(0, pi / 2, b.level ? 6 : 1)); if (!b.level) return
  nerTop(b, map, us, range(near(b) ? 6 : 3).map((i) => [0.13 + (i * 1.32) / (near(b) ? 5 : 2), i % 2 === 0]))
  stairs(b, map, pi / 4 - 0.04, pi / 4 + 0.04, ...NQ); cloths(b, map, 0.1, 1.45, ...NQ, 5, 0.05)
}
const nerCap = (b) => cap(b, straight(NI), 0, b.level ? nerSteps(b) : [[0, 0], [0, 1.15], [5.3, 4.15], [NO, 4.7]], CREAM, 1)
function nerBar(b) { // half the barrier, 35 m to its end at +z: a low wall with a channel of water and roses, the turning posts beyond
  const X = 2.5, L = 32.4
  if (!b.level) { b.box(0, 0, L / 2, 2 * X, 1.1, L, MARBLE, 'flrt'); for (const s of both) b.at(s * 1.3, 0.8, 33.4, () => b.lathe([[0.6, 0], [0, 4.6]], 3, 0xe2b45c)); return }
  for (const s of both) { b.flag(1, () => { const q = [[s * X, 0.3, L], [s * X, 0.3, 0], [s * X, 0.95, 0], [s * X, 0.95, L]]; b.quad(...(s > 0 ? q : q.reverse()), 0xffffff) }); b.box(s * (X + 0.02), 0, L / 2, 0.14, 0.3, L, TRAV, 'lrt'); b.box(s * (X - 0.2), 0.95, L / 2, 0.5, 0.2, L, MARBLE, near(b) ? 'lrtd' : 'lrt') }
  flat(b, -X + 0.4, X - 0.4, 3.2, L, 0.85, GRASS2); flat(b, -0.75, 0.75, 4, L - 1, 0.95, POOL); for (const s of both) b.box(s * 0.85, 0.85, L / 2 + 1.5, 0.2, 0.2, L - 5, MARBLE, 'lrt')
  for (const i of range(near(b) ? 5 : 3)) for (const s of both) b.blob(s * 1.65, 1.1, 5 + (i * 25.5) / (near(b) ? 4 : 2), 0.5, 0.5, 0.75, i % 2 ? GREEN2 : GREEN, 5)
  if (near(b)) for (const i of range(5)) b.at(0, 0.95, 7 + i * 5.4, () => b.lathe([[0.16, 0], [0.07, 0.7], [0, 0.95]], 5, [1.35, 1.5, 1.5]))
  // a small shrine, a statue on a column, and the posts: three gilded cones on a round base
  b.at(0, 0.85, 22.6, () => { b.box(0, 0, 0, 1.5, 0.5, 1.5, MARBLE, 'fblrt'); b.lathe([[0.42, 0.5], [0.34, 4.2], [0.6, 4.6]], near(b) ? 8 : 5, [0x9a4f63, MARBLE]); b.at(0, 4.6, 0, () => figure(b, 'lady', { robe: 0xe2b45c, cloak: 0xd29a3c, stone: 0xe8c274, spear: false, fine: 0.5 }), 0, 2.1) })
  b.at(0, 0, L, () => { b.lathe([[X, 0], [X, 1.15]], near(b) ? 9 : 5, MARBLE, -pi / 2, pi / 2); for (const i of range(near(b) ? 9 : 5)) { const n = near(b) ? 9 : 5, a = -pi / 2 + (pi * i) / n, q = a + pi / n; b.tri([0, 1.15, 0], [X * sin(a), 1.15, X * cos(a)], [X * sin(q), 1.15, X * cos(q)], PALE) } for (const [x, z] of [[-1.35, 0.5], [0, 1.6], [1.35, 0.5]]) b.at(x, 1.15, z, () => b.lathe(near(b) ? [[0.6, 0], [0.5, 1.4], [0.56, 1.5], [0.36, 2.9], [0.42, 3], [0.14, 4.3], [0, 4.7]] : [[0.6, 0], [0, 4.7]], near(b) ? 7 : 5, near(b) ? [0xe2b45c, BRONZE, 0xe2b45c, BRONZE, 0xe2b45c, 0xe2b45c] : 0xe2b45c)) })
}
function nerObelisk(b) { // red granite without a sign on it, a gilded ball on its point
  const h = 21, w = 2.3, y = 3.2, c = [0xc26a50, 0xb35c44]
  b.box(0, 0, 0, 4.4, 1.25, 4.4, MARBLE, 'fblrt'); b.box(0, 1.2, 0, 3.7, 0.5, 3.7, PALE, 'fblrt'); b.box(0, 1.7, 0, 2.9, 1.5, 2.9, 0xc26a50, 'fblrt')
  const q = (r, v) => [[-r, v, r], [r, v, r], [r, v, -r], [-r, v, -r]], n = near(b) ? 4 : 1, R = (i) => q((w / 2) * (1 - (0.34 * i) / n), y + ((h - 1.8) * i) / n)
  for (const k of range(4)) { const j = (k + 1) % 4; for (const i of range(n)) b.quad(R(i)[k], R(i)[j], R(i + 1)[j], R(i + 1)[k], near(b) ? b.jit(c[k % 2], 0.03) : c[k % 2]); b.tri(R(n)[k], R(n)[j], [0, y + h, 0], 0xd07c5e) }
  if (!b.level) return
  b.blob(0, y + h + 0.45, 0, 0.6, 0.6, 0.6, 0xe2b45c, near(b) ? 8 : 5); if (near(b)) { for (const s of both) for (const e of both) b.at(s * 1.05, 3.2, e * 1.05, () => b.blob(0, 0.05, 0, 0.26, 0.2, 0.26, BRONZE, 5)); for (const e of both) for (const v of range(3)) sheet(b, -1 + 0.1 * v, 1 - 0.1 * v, 2.75 - v * 0.33, 2.87 - v * 0.33, e * 1.47, 0x6a3428, e) }
}
function nerGates(b) { // across the sand at the near end: three ways to drive out of. Its piers stand where the ground is closed; z = 0 their middle
  const X = 12.9, H = 4.2, P0 = [[-7.2, 3.3], [7.2, 3.3]]
  for (const [x, w] of P0) { b.flag(1, () => b.box(x, 0, 0, w, H, 3, 0xffffff, 'fblr')); if (b.level) { b.box(x, 0, 0, w + 0.14, 0.7, 3.14, TRAV, 'fblrt'); for (const s of both) { sheet(b, x - 1, x + 1, 1.2, 3.4, s * 1.52, s > 0 ? TEAL : RED, s); if (near(b)) b.at(x, 2.3, s * 1.54, () => b.lathe([[0.7, 0], [0.58, 0.1], [0, 0.18]], 9, [0xe2b45c, CREAM]), 0, 1, (s * pi) / 2) } } }
  b.box(0, H, 0, 2 * X, 0.7, 2.6, MARBLE, b.level ? 'fblrd' : 'fbd')
  for (const s of both) { const q = [[-X - 0.2, 4.85, s * 1.8], [X + 0.2, 4.85, s * 1.8], [X + 0.2, 6, 0], [-X - 0.2, 6, 0]]; b.flag(2, () => b.quad(...(s > 0 ? q : q.reverse()), 0xd2643a)); if (!b.level) continue; const e = [[s * X, 4.85, 1.7], [s * X, 4.85, -1.7], [s * X, 5.95, 0]]; b.tri(...(s > 0 ? e : e.reverse()), CREAM); const u = [[-X - 0.2, 4.84, s * 1.3], [X + 0.2, 4.84, s * 1.3], [X + 0.2, 4.84, s * 1.8], [-X - 0.2, 4.84, s * 1.8]]; b.quad(...(s > 0 ? u : u.reverse()), P.wood) }
  if (!b.level) return
  // the leaves stand open against the piers; over each way a painted board in the colour of the team that starts there
  for (const [i, x] of [-10.9, 0, 10.9].entries()) for (const s of both) { sheet(b, x - 1.3, x + 1.3, H + 0.12, H + 0.6, s * 1.33, [0xc42a1e, CREAM, 0x2f8f45][i], s) }
  for (const s of both) for (const x of [5.4, 9]) { const u = s * x, e = x < 6 ? -s : s; for (const y of near(b) ? [0.3, 1.5, 2.8] : [1.5]) b.box(u + e * 0.06, y, 0, 0.1, 0.18, 2.4, PLANK2, near(b) ? 'fblrtd' : 'lr'); if (near(b)) for (const z of [-1.1, -0.4, 0.4, 1.1]) b.box(u + e * 0.06, 0.2, z, 0.08, 2.9, 0.16, PLANK, 'fblr') }
}
function nerFront(b) { // z = 0 the lot's edge, the wall 2 to 3 behind it; the way in under a trellis arch
  const X = 21.8, A = 3.5, Z = -2.1, E = -3
  for (const s of both) {
    const a = s > 0 ? A : -X, c = s > 0 ? X : -A
    for (const f of both) { const z = f > 0 ? Z : E, F = f > 0 ? facet([a, 0, z], [c, 0, z]) : facet([c, 0, z], [a, 0, z]); if (!b.level) { lay(b, F, 0, F.w, 0, 4.4, 0, CREAM); continue }
      b.flag(1, () => lay(b, F, 0, F.w, 0.8, 4.4, 0, 0xffffff)); lay(b, F, 0, F.w, 0, 0.8, 0.02, RED); ledge(b, F, 4.3, 0.35, 0.3, MARBLE)
      for (const i of range(4)) { const m = (F.w * (i + 0.5)) / 4; lay(b, F, m - 1.7, m + 1.7, 1.2, 3.9, 0.03, i % 2 ? TEAL : 0x4d6f48); pilaster(b, F, m - F.w / 8 + 0.35, 0, 4.3, 0.6, 0.22, MARBLE); if (near(b)) for (const q of range(3)) { const x = m - 1.1 + 1.1 * q, h = 1.8 + 0.6 * fleck(q, i + f); b.tri(F(x - 0.42, 1.25, 0.05), F(x + 0.42, 1.25, 0.05), F(x, 1.25 + h, 0.05), q % 2 ? GREEN2 : 0x8fa850) } } }
    if (!b.level) continue
    flat(b, a, c, E, Z, 4.65, MARBLE); b.box(s * (A + 0.6), 0, (Z + E) / 2, 1.3, 6.1, 1.5, MARBLE, 'fblrt'); if (near(b)) { b.box(s * (A + 0.6), 0, (Z + E) / 2, 1.5, 0.6, 1.7, 0x9a4f63, 'fblrt'); b.box(s * (A + 0.6), 6.1, (Z + E) / 2, 1.6, 0.3, 1.8, 0xe2b45c, 'fblrtd') } b.at(s * (A + 0.6), 6.4, (Z + E) / 2, () => b.lathe([[0.3, 0], [0.55, 0.5], [0.42, 0.9]], near(b) ? 7 : 4, 0x9a4f63)); b.blob(s * (A + 0.6), 7.7, (Z + E) / 2, 0.7, 0.7, 0.7, GREEN, 5)
    b.box(s * X, 0, (Z + E) / 2, 0.8, 4.65, 1.4, MARBLE, 'fblrt')
  }
  b.box(0, 5, (Z + E) / 2, 2 * A, 0.95, 0.5, 0x4d6f48, 'fbtd'); if (b.level) for (const s of both) letters(b, (u, v, h) => [s * u, v, (Z + E) / 2 + s * (0.25 + h)], 'HORTI·NERONIS', 0, 5.2, 0.55, 6, { color: 0xe2b45c })
}
function nerFloor(b) { const L = 22, X = 12.9; if (!b.level) return flat(b, -X, X, -L / 2, L / 2, FLOOR, SAND); const n = near(b) ? 3 : 1; for (const i of range(n)) flat(b, -X, X, -L / 2 + (L * i) / n, -L / 2 + (L * (i + 1)) / n, FLOOR, near(b) ? b.jit(0xe6cb9c, 0.03) : 0xe6cb9c); if (near(b)) for (const s of both) { for (const e of [0, 1.1]) for (const k of [0]) { const x = s * (6.4 + e); b.quad([x - 0.12, FLOOR + 0.015, L / 2], [x + 0.12, FLOOR + 0.015, L / 2], [x + 0.3 * s + 0.12, FLOOR + 0.015, -L / 2], [x + 0.3 * s - 0.12, FLOOR + 0.015, -L / 2], SAND2) } patch(b, s * 9.5, (fleck(s, 4) - 0.5) * 14, 1.5, 0.9, FLOOR + 0.02, SAND2) } }
const nerEnd = (b) => fan(b, 12.95, 0xe6cb9c)
// ---------------------------------------------------------------- the Ludus Magnus: an oval arena in a square court
// Seven rows of seats behind a curved wall; four covered ways run under them to the corner courts, each with its arcade and its
// three-sided fountain. The measures are ludus.js's: the ground one walks on goes by them too.
const SEAT = dim(CREAM, 0.86)
const [LA, LC] = RING.earth, LO = RING.out[0] - LA, LK = (RING.out[1] - LC) / LO, LQ = [7, 1, 1.25, 1.15, 0.48], LT = 4.61, LTOP = 6, LW = LO - 0.75, LH = 2.55
const lud_ = round_(LA, LC, LK), LU = pi / 2 - RING.turn // a covered way's middle, as an angle from the back
const ludSteps = (b) => [[0, 0], [0, 0.9, WINE], [0, 1.15, 0xffffff, 1], [0, 1.25, TRAV], [1, 1.25, TRAV], ...rows(...LQ, 0xb98350, SEAT, b), [LW, LT, TRAV], [LW, LTOP, 0xffffff, 1], [LO, LTOP, TRAV]]
const ludFar = [[0, 0], [0, 1.25, WINE], [9.05, LT, SEAT], [LW, LTOP, 0xd9a868], [LO, LTOP, TRAV], [LO, 0, 0xffffff, 1]]
// The angle at which a line, `off` metres to the side of a covered way's middle, crosses the ring at r.
const ludEdge = (u, off) => (r) => { const f = cos(u) > 0 ? 1 : -1; let lo = u - 0.4, hi = u + 0.4; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, p = lud_(m, 0, r); f * p[0] * OUT[1] + p[2] * OUT[0] < off ? (lo = m) : (hi = m) } return lo }
const ludWay = (r) => pi - Math.asin(RING.way / (LA + r)), fixed = (u) => () => u
const between = (f, g) => (t, y, r) => lud_(f(r) + (g(r) - f(r)) * t, y, r)
function ludArc(b, f, g, bays, from) { // a stretch of the ring between two edges, each an angle for every r
  const map = between(f, g), us = cuts(0, 1, near(b) ? bays * 3 : b.level ? bays * 2 : bays)
  if (!b.level) return sweep(b, map, us, ludFar)
  sweep(b, map, us, ludSteps(b)); cloths(b, map, 0.05, 0.95, ...LQ, bays * 3, 0.09 / bays)
  const mid = 0.5, w = 0.55 / (bays * 5); stairs(b, map, mid - w, mid + w, ...LQ, MARBLE); ludBays(b, map, cuts(0, 1, bays), from)
}
function ludBays(b, map, js, from, foot = 0) { // the curved wall outside: arches, and small windows above, in brick and travertine
  for (const i of range(js.length - 1)) {
    const F = outside(map, js[i], js[i + 1], LO), W = F.w, m = W / 2, k = from + i, e = i < js.length - 2 || foot ? 0 : from === 11 ? 1.95 : 0.42 // (clear of a covered way's mouth, and of the gate)
    if (!foot) { arch(b, F, 0, 4.2, min(1.25, W * 0.3), { stone: 0xffffff, flag: 1, inner: BRICK2, back: k % 3 ? DEEP : PLANK2, top: 0.8, deep: 0.45, n: 5 }); pilaster(b, F, e, 0, 4, 0.6, 0.12, TRAV) }
    b.flag(1, () => lay(b, F, 0, W, foot || 4.2, LTOP, 0, 0xffffff)); lay(b, F, m - 0.5, m + 0.5, 4.75, 5.5, 0.02, DEEP); if (near(b)) lay(b, F, m - 0.75, m + 0.75, 4.55, 4.75, 0.1, TRAV)
    pilaster(b, F, e, 4.5, LTOP - 0.4, 0.5, 0.2, TRAV, TRAV, false); ledge(b, F, 4.15, 0.35, 0.34, TRAV); ledge(b, F, LTOP - 0.38, 0.4, 0.4, TRAV)
  }
}
function ludTunnel(b, u) { // one covered way: its two walls, the seats over it, its mouths
  const f = ludEdge(u, -RING.half), g = ludEdge(u, RING.half), map = between(f, g), [n, r0, y0, dr, dy] = LQ, r1 = r0 + 3 * dr, y1 = y0 + 4 * dy
  sweep(b, map, [0, 0.5, 1], [[r1, LH], [r1, y1 + 0.35, TRAV], [r1 + 0.3, y1 + 0.35, TRAV], [r1 + 0.3, y1, TRAV], [r1 + dr, y1, SEAT], ...range(3).flatMap((i) => [[r1 + (i + 1) * dr, y1 + (i + 1) * dy, 0xb98350], [r1 + (i + 2) * dr, y1 + (i + 1) * dy, SEAT]]), [LW, LT, TRAV], [LW, LTOP, 0xffffff, 1], [LO, LTOP, TRAV]])
  const rs = cuts(r1, LO, near(b) ? 4 : 1); for (const i of range(rs.length - 1)) b.quad(map(0, LH, rs[i]), map(1, LH, rs[i]), map(1, LH, rs[i + 1]), map(0, LH, rs[i + 1]), i % 2 ? SHADE : dim(SHADE, 0.9))
  const prof = [...ludSteps(b)].map((q) => [q[0], q[1]]), low = prof.filter(([r]) => r <= r1 + 0.01)
  for (const t of both) { // the side walls: up to the seats where it is open, to the ceiling where it is covered
    const e = t > 0 ? 1 : 0, wall = (ra, ya, rb, yb, c, lo = 0) => { const q = [map(e, lo, ra), map(e, lo, rb), map(e, yb, rb), map(e, ya, ra)]; b.quad(...(t > 0 ? q.reverse() : q), c, 1, 1, 1, 1) }
    for (let i = 1; i < low.length; i++) { const [ra, ya] = low[i - 1], [rb, yb] = low[i]; if (rb - ra > 0.02) b.flag(1, () => wall(ra, ya, rb, yb, 0xffffff)) }
    b.flag(1, () => wall(r1, LH, LO, LH, 0xffffff)); if (near(b)) { const s = t > 0 ? -0.012 : 0.012, q = [0.02, LO].map((r) => [map(e + s, 0, r), map(e + s, 0.85, r)]); b.quad(...(t > 0 ? [q[0][1], q[1][1], q[1][0], q[0][0]] : [q[0][0], q[1][0], q[1][1], q[0][1]]), WINE) }
  }
  ludBays(b, map, [0, 1], 1, LH); const F = outside(map, 0, 1, LO); for (const s of both) lay(b, F, F.w / 2 + s * (F.w / 2 + 0.15) - 0.18, F.w / 2 + s * (F.w / 2 + 0.15) + 0.18, 0, LH + 0.4, 0.1, TRAV); lay(b, F, -0.3, F.w + 0.3, LH, LH + 0.45, 0.12, 0xe2b45c)
}
function ludBack(b) { if (!b.level) return ludArc(b, fixed(0), fixed(pi / 2), 4, 0); const f = ludEdge(LU, -RING.half), g = ludEdge(LU, RING.half); ludArc(b, fixed(0), f, 3, 0); ludTunnel(b, LU); ludArc(b, g, fixed(pi / 2), 3, 4) }
function ludFront(b) {
  const u = pi - LU, f = ludEdge(u, -RING.half), g = ludEdge(u, RING.half)
  if (b.level) ludArc(b, fixed(pi / 2), f, 3, 7), ludTunnel(b, u), ludArc(b, g, ludWay, 2, 11)
  else ludArc(b, fixed(pi / 2), ludWay, 4, 7) // (so far off the covered ways are not seen)
  const at = (r) => lud_(ludWay(r), 0, r)[2], steps = (b.level ? ludSteps(b) : ludFar.slice(0, -1)).map((q) => [q[0], q[1]]), x = RING.way
  b.flag(1, () => { for (let i = 1; i < steps.length; i++) { const [ra, ya] = steps[i - 1], [rb, yb] = steps[i]; if (rb - ra > 0.02) b.quad([x, 0, at(rb)], [x, 0, at(ra)], [x, ya, at(ra)], [x, yb, at(rb)], 0xffffff, 1, 1, 1, 1) } })
  if (b.level) b.quad([x - 0.02, 0, at(LO)], [x - 0.02, 0, at(0)], [x - 0.02, 0.9, at(0)], [x - 0.02, 0.9, at(LO)], WINE)
}
function ludGate(b) { // over the way in: travertine, a board with the name, two crossed swords and a shield above
  const Z = 18.98, E = 17.05, H = RING.way + 0.04, W = 5.4, top = 8.8, D = Z - E
  if (!b.level) { b.box(0, 5, (Z + E) / 2, 2 * W, top - 5, D, TRAV, 'fbtd'); for (const s of both) b.box((s * (H + W)) / 2, 0, (Z + E) / 2, W - H, 5, D, TRAV, 'fblr'); return }
  const n = near(b) ? 8 : 4, s0 = 2.6, q = (i) => { const t = pi - (pi * i) / n; return [H * cos(t), s0 + 2.1 * sin(t)] }
  for (const f of both) { const F = f > 0 ? (u, v, h) => [u, v, Z + h] : (u, v, h) => [-u, v, E - h], G = Object.assign((u, v, h) => F(u - W, v, h), { w: 2 * W })
    for (const s of both) lay(b, F, s > 0 ? H : -W, s > 0 ? W : -H, 0, 5, 0, TRAV); for (const i of range(n)) { const c = q(i), d = q(i + 1); b.quad(F(c[0], c[1], 0), F(d[0], d[1], 0), F(d[0], 5, 0), F(c[0], 5, 0), TRAV); if (f > 0) b.quad(F(c[0], c[1], -D), F(d[0], d[1], -D), F(d[0], d[1], 0), F(c[0], c[1], 0), SHADE) }
    lay(b, F, -W, W, 5, 6.6, 0, RED); lay(b, F, -W, W, 6.6, top, 0, CREAM); ledge(b, G, 4.85, 0.25, 0.22, 0xe2b45c); ledge(b, G, 6.5, 0.25, 0.22, 0xe2b45c); ledge(b, G, top, 0.35, 0.4, TRAV)
    if (f > 0) { letters(b, F, 'LVDVS', 0, 5.33, 0.95, 4.2, { color: CREAM }); for (const s of both) b.limb([-s * 1.5, 6.95, Z + 0.1], [s * 1.5, 8.5, Z + 0.1], 0.1, 0.05, 0xb8bcb4, near(b) ? 4 : 3); b.at(0, 7.7, Z + 0.1, () => b.lathe([[0.85, 0], [0.7, 0.14], [0.2, 0.26], [0, 0.36]], near(b) ? 10 : 6, [0xe2b45c, RED, 0xe2b45c]), 0, 1, pi / 2) }
    if (f > 0) for (const s of both) { const r = [[s * H, 0, Z], [s * H, 0, E], [s * H, s0, E], [s * H, s0, Z]], o = [[s * W, 0, Z], [s * W, 0, E], [s * W, top, E], [s * W, top, Z]]; b.quad(...(s > 0 ? r.reverse() : r), TRAV); b.quad(...(s > 0 ? o : o.reverse()), TRAV) } }
  flat(b, -W, W, E, Z, top + 0.35, TRAV)
}
function ludCorner(b) { // the back right corner of the court: its two outer walls, the arcade along them, the fountain
  const X = 27.85, XI = 26.95, Z = 18.15, ZI = 17.72, x0 = 5.5, z0 = 3.2, top = 4.4, CX = COLUMNS[0][0], CZ = COLUMNS[0][1], y0 = 3.15, y1 = 4.1
  const walls = [[facet([X, 0, -Z], [x0, 0, -Z]), 6], [facet([X, 0, -z0], [X, 0, -Z]), 4]]
  for (const [F, n] of walls) { const W = F.w
    if (!b.level) { lay(b, F, 0, W, 0, top, 0, 0xa8583a); continue }
    for (const i of range(n)) { const L = W / n, G = Object.assign((u, v, h) => F(u + i * L, v, h), { w: L }); arch(b, G, 0, 3.6, 1.05, { stone: BRICK, inner: BRICK2, back: i % 2 ? PLANK2 : DEEP, top: 0.7, deep: 0.3, n: 5 }); lay(b, G, 0, L, 3.6, top, 0, 0xc06a45); pilaster(b, G, 0, 0, 3.5, 0.55, 0.16, TRAV) }
    ledge(b, F, 3.55, 0.3, 0.3, TRAV); ledge(b, F, top - 0.25, 0.32, 0.34, TRAV)
  }
  flat(b, XI, X, -Z, -z0, top + 0.05, TRAV); flat(b, x0, XI, -Z, -ZI, top + 0.05, TRAV)
  b.flag(1, () => { b.quad([XI, 0, -z0], [XI, 0, -ZI], [XI, top, -ZI], [XI, top, -z0], 0xffffff, 1, 1, 1, 1); sheet(b, x0, XI, 0, top, -ZI, 0xffffff) })
  if (b.level) { b.quad([XI - 0.02, 0, -z0], [XI - 0.02, 0, -ZI], [XI - 0.02, 0.9, -ZI], [XI - 0.02, 0.9, -z0], TEAL); sheet(b, x0, XI, 0, 0.9, -ZI + 0.02, TEAL) }
  // the arcade's roof, high at the walls; the curved wall takes its ends
  const e = 0.35, xi = CX - e, zi = CZ - e, xa = 13, za = 7.6
  b.flag(2, () => { const c = (i) => (near(b) ? b.jit([0xd2643a, 0xc95c34][i % 2], 0.05) : 0xd2643a), k = b.level ? (near(b) ? 8 : 3) : 1
    for (const i of range(k)) { const a = i / k, d = (i + 1) / k, w = (t) => [xa + (XI - xa) * t, xa + (xi - xa) * t], q = (t) => [za + (ZI - za) * t, za + (zi - za) * t]
      b.quad([w(a)[1], y0, -zi], [w(d)[1], y0, -zi], [w(d)[0], y1, -ZI], [w(a)[0], y1, -ZI], c(i)); b.quad([xi, y0, -q(d)[1]], [xi, y0, -q(a)[1]], [XI, y1, -q(a)[0]], [XI, y1, -q(d)[0]], c(i + 1)) } })
  if (!b.level) return b.at(FOUNTAIN[0], 0, -FOUNTAIN[1], () => ludFountain(b), LF, 0.8)
  b.quad([xi, y0 - 0.12, -zi], [xa, y0 - 0.12, -zi], [xa, y1 - 0.12, -ZI], [XI, y1 - 0.12, -ZI], PLANK2); b.quad([xi, y0 - 0.12, -za], [xi, y0 - 0.12, -zi], [XI, y1 - 0.12, -ZI], [XI, y1 - 0.12, -za], PLANK2)
  b.box((xa + xi) / 2, y0 - 0.3, -zi - 0.1, xi - xa, 0.32, 0.3, TRAV, 'fbd'); b.box(xi + 0.1, y0 - 0.3, -(za + zi) / 2, 0.3, 0.32, zi - za, TRAV, 'lrd')
  for (const [x, z] of COLUMNS) b.at(x, FLOOR, -z, () => { b.lathe(near(b) ? [[0.44, 0], [0.44, 0.18], [0.33, 0.28], [0.28, 2.4], [0.45, 2.6]] : [[0.36, 0], [0.32, 2.6]], near(b) ? 7 : 4, TRAV); if (near(b)) b.box(0, 2.58, 0, 0.94, 0.14, 0.94, TRAV, 'fblrtd') })
  b.at(FOUNTAIN[0], 0, -FOUNTAIN[1], () => ludFountain(b), LF, 0.8)
  if (near(b)) for (const [i, x] of [22.6, 18.8].entries()) { sheet(b, x - 0.95, x + 0.95, 1.2, 2.75, -ZI + 0.03, OCHRE); sheet(b, x - 0.85, x + 0.85, 1.3, 2.65, -ZI + 0.05, CREAM); for (const s of both) { const u = x + s * 0.42; b.tri([u - 0.24, 1.35, -ZI + 0.07], [u + 0.24, 1.35, -ZI + 0.07], [u, 2.15, -ZI + 0.07], (s > 0) === !i ? TEAL : RED); b.at(u, 2.22, -ZI + 0.07, () => b.lathe([[0.13, 0], [0, 0.03]], 6, 0xc9814f), 0, 1, pi / 2) } }
}
const LF = atan2(-OUT[0], OUT[1]) // the fountain's point looks at the curved wall
function ludPost(b) { // a practice post, taller than a man, padded with straw and hung with an old shield
  if (!b.level) return sheet(b, -0.4, 0.4, 0, 3.2, 0, 0xd8b45c)
  b.box(0, 0, 0, 1.5, 0.45, 1.5, P.wood, 'fblrt'); b.limb([0, 0.4, 0], [0, 3.4, 0], 0.22, 0.17, PINE, near(b) ? 6 : 4); if (!b.level) return
  b.at(0, 1.1, 0, () => b.lathe([[0.36, 0], [0.5, 0.3], [0.5, 1.3], [0.34, 1.6]], near(b) ? 7 : 4, 0xd8b45c)); if (!near(b)) return
  for (const y of [1.35, 2.35]) b.at(0, y, 0, () => b.lathe([[0.53, 0], [0.53, 0.12]], 7, 0x7a4a2c)); b.box(0, 2.85, 0, 1.3, 0.12, 0.12, PINE, 'fblrtd'); b.at(-0.1, 1.9, 0.5, () => b.lathe([[0.42, 0], [0.34, 0.07], [0, 0.13]], 7, [0x7a4a2c, RED]), 0, 1, pi / 2); b.at(0, 3.05, 0, () => b.lathe([[0.22, 0], [0.24, 0.25], [0, 0.45]], 6, 0xd8b45c))
}
function ludFountain(b) { // one of the corner fountains: a three-sided basin
  const T = (r, y) => [0, 1, 2].map((i) => [r * sin((i * tau) / 3), y, r * cos((i * tau) / 3)]), R = 1.05, ring = (r0, y0, r1, y1, c) => { const p = T(r0, y0), q = T(r1, y1); for (const i of range(3)) { const j = (i + 1) % 3; b.quad(p[i], p[j], q[j], q[i], c) } }
  ring(R, 0, R, 0.75, TRAV); if (!b.level) { b.tri(...T(R, 0.75), POOL); return }
  ring(R, 0.75, R - 0.2, 0.75, MARBLE); b.tri(...T(R - 0.2, 0.66), POOL); b.lathe([[0.2, 0.6], [0.14, 1.5], [0.42, 1.75], [0.36, 1.8]], near(b) ? 7 : 4, [TRAV, TRAV, MARBLE])
  if (near(b)) { b.at(0, 1.78, 0, () => b.lathe([[0.07, 0], [0.03, 0.4], [0, 0.45]], 4, [1.35, 1.5, 1.5])); for (const i of range(3)) { const a = (i * tau) / 3 + pi / 3; b.limb([0.38 * sin(a), 1.74, 0.38 * cos(a)], [0.46 * sin(a), 0.68, 0.46 * cos(a)], 0.03, 0.05, [1.35, 1.5, 1.5], 3, false) } }
}
function ludFloor(b) { // the court's paving, the level earth, and the sand, as long and as narrow as the map has it
  const n = near(b) ? 36 : b.level ? 18 : 8, [sx, sz] = RING.sand, e = (i, k) => { const t = (i * tau) / n; return [LA * k * sin(t), FLOOR - 0.015, LC * k * cos(t)] }, p = (i, k) => { const t = (i * tau) / n; return [sx * k * sin(t), FLOOR, sz * k * cos(t)] }
  flat(b, -27, 27, -17.75, 17.75, FLOOR - 0.03, 0xcdb18a); flat(b, -RING.way, RING.way, 10.5, 18.8, FLOOR - 0.022, TRAV)
  for (const i of range(n)) { b.tri([0, FLOOR - 0.015, 0], e(i, 1.015), e(i + 1, 1.015), near(b) ? b.jit(0xb98f5c, 0.02) : 0xb98f5c); b.tri([0, FLOOR, 0], p(i, 1), p(i + 1, 1), 0xf0cf92) }
  if (near(b)) { for (const i of range(n)) b.quad(p(i, 1), p(i, 1.035), p(i + 1, 1.035), p(i + 1, 1), CREAM); for (const i of range(5)) patch(b, (fleck(i, 3) - 0.5) * 16, (fleck(i, 8) - 0.5) * 8, 1.1 + fleck(i, 2), 0.6, FLOOR + 0.015, i % 2 ? 0xe3bd7e : 0xf6dcab) }
}
// ---------------------------------------------------------------- the Amphitheatrum Castrense: red brick, three storeys, built into the city's wall
const CA = 14.5, CB = 20.5, CO = 14.4, CK = 0.88, CW = 4.05, CH = 12.6, CQ = [8, 1.2, 2.6, 1.2, 0.76], cov = round_(CA, CB, CK)
const cas_ = (u, y, r) => { const p = cov(u, y, r); return p[2] > 0 && Math.abs(p[0]) < CW ? [CW, y, (CB + r * CK) * Math.sqrt(1 - (CW / (CA + r)) ** 2)] : p }, CGAP = pi - Math.asin(CW / (CA + CO))
const casSteps = (b) => [[0, 0], [0, 0.8, WINE], [0, 2.25, 0xffffff, 1], [0, 2.6, TRAV], [1.2, 2.6, TRAV], ...rows(...CQ, 0xb06a4a, 0xe2c79a, b), [CO - 2.4, 8.68, TRAV], [CO - 2.4, 11.2, BRICK], [CO, 11.2, 0xc98a60]]
function casRing(b, u0, u1, bays, from) {
  const us = cuts(u0, u1, near(b) ? bays : b.level ? 4 : 2), js = cuts(u0, u1, bays)
  if (!b.level) return sweep(b, cas_, us, [[0, 0], [0, 2.6, WINE], [11, 8.7, 0xe2c79a], [12.2, CH, BRICK], [CO, CH, TRAV], [CO, 0, BRICK2]])
  sweep(b, cas_, us, casSteps(b)); sweep(b, cas_, us, [[CO - 0.5, 11.2], [CO - 0.5, CH, BRICK], [CO, CH, TRAV]]); cloths(b, cas_, u0 + 0.05, u1 - 0.06, ...CQ, 9, 0.045)
  for (const i of range(2)) { const u = u0 + ((u1 - u0) * (i + 0.4)) / 2; stairs(b, cas_, u - 0.03, u + 0.03, ...CQ, TRAV); if (near(b)) { const q = (d, y) => cas_(u + d, y, CO - 2.43); b.quad(q(-0.035, 8.7), q(0.035, 8.7), q(0.035, 10.8), q(-0.035, 10.8), DEEP) } }
  for (const i of range(bays)) {
    const F = outside(cas_, js[i], js[i + 1], CO), W = F.w, m = W / 2, k = from + i
    // half-columns of brick with leafy heads below; the arches walled up; pilasters above; a plain top with brackets for the masts
    arch(b, F, 0, 5.2, 1.7, { stone: BRICK, inner: BRICK2, back: 0xc98a60, top: 1.1, deep: 0.4, n: 5 }); arch(b, F, 5.2, 9.7, 1.35, { stone: 0xffffff, flag: 1, inner: BRICK2, back: DEEP, top: 1.15, foot: 0.8, deep: 0.7, n: 4 }); lay(b, F, 0, W, 9.7, CH, 0, BRICK2)
    b.at(...F(0, 0, 0.08), () => b.lathe(near(b) ? [[0.6, 0], [0.6, 0.4], [0.46, 0.5], [0.4, 3.9], [0.44, 3.95], [0.72, 4.6]] : [[0.5, 0], [0.42, 4.6]], near(b) ? 8 : 4, near(b) ? [TRAV, TRAV, 0xc06a45, 0xc06a45, 0xe0b070] : 0xc06a45)); pilaster(b, F, 0, 5.7, 9.4, 0.62, 0.24, 0xc06a45, 0xe0b070, false)
    ledge(b, F, 4.7, 0.5, 0.6, TRAV); ledge(b, F, 9.3, 0.4, 0.45, TRAV); ledge(b, F, CH - 0.35, 0.4, 0.4, TRAV)
    if (near(b)) { lay(b, F, m - 0.35, m + 0.35, 10.5, 11.5, 0.02, DEEP); for (const s of both) { const p = F(m + s * W * 0.27, 0, 0.2); b.box(p[0], 10.6, p[2], 0.3, 0.45, 0.45, TRAV, 'fblrtd', atan2(F(0, 0, 1)[0] - F(0, 0, 0)[0], F(0, 0, 1)[2] - F(0, 0, 0)[2])) } }
  }
  if (near(b)) for (const i of range(bays)) if ((from + i) % 2 === 0) { const u = (js[i] + js[i + 1]) / 2, w = 0.05, q = (d, y) => cas_(u + d, y, -0.03); b.flag(3, () => b.quad(q(-w, 1), q(w, 1), q(w, 2.3), q(-w, 2.3), 0xffffff)) } // cloths over the podium
}
const casBack = (b) => casRing(b, 0, pi / 2, 6, 0)
function casFront(b) {
  casRing(b, pi / 2, CGAP, 5, 6)
  cap(b, cas_, CGAP, b.level ? [...casSteps(b).slice(0, -1), [CO, 11.2]] : [[0, 0], [0, 2.6], [11, 8.7], [12.2, CH], [CO, CH]], BRICK, 1); if (!b.level) return
  const z0 = cas_(CGAP, 0, 0)[2], z1 = cas_(CGAP, 0, CO)[2], x = CW - 0.03; b.quad([x, 0, z0], [x, 0, z1], [x, 1, z1], [x, 1, z0], WINE); cap(b, cas_, CGAP, [[CO - 0.5, 0], [CO - 0.5, CH], [CO, CH]], BRICK, 1)
}
function casDoor(b) { // the second way to the sand, at the back: barred, and it stays shut. z = 0 is the podium's face
  if (!b.level) return sheet(b, -1.6, 1.6, 0, 2.4, 0.04, DEEP)
  b.box(0, 0, -0.1, 4.4, 3.3, 0.7, TRAV, 'fblrt'); sheet(b, -1.6, 1.6, FLOOR, 2.75, 0.27, DEEP); b.box(0, 3.3, -0.1, 4.9, 0.35, 1, 0xe0b070, 'fblrtd'); for (const i of range(near(b) ? 7 : 3)) b.box(-1.35 + (i * 2.7) / (near(b) ? 6 : 2), FLOOR, 0.31, 0.12, 2.6, 0.1, PITCH, 'flr'); for (const y of near(b) ? [0.9, 1.8] : [1.8]) b.box(0, y, 0.36, 3.2, 0.13, 0.08, PITCH, 'ftd')
  if (near(b)) for (const s of both) { b.at(s * 1.75, 3.65, -0.1, () => lyingLion(b, { stone: 0xe0b070 }), s * 0.3, 0.9); b.at(s * 1.9, 2.2, 0.3, () => b.lathe([[0.2, 0], [0.26, 0.12], [0, 0.2]], 6, BRONZE), 0, 1, pi / 2) }
}
function casGate(b) { // over the way in; z = 0 the middle of the lot
  const Z = 33.35, D = 2, E = Z - D, H = 3.7, W = 5.6, top = 10.4
  if (!b.level) { b.box(0, 5.4, Z - D / 2, 2 * W, top - 5.4, D, BRICK, 'fbtd'); for (const s of both) b.box(s * (H + W) / 2, 0, Z - D / 2, W - H, 5.4, D, BRICK, 'fblr'); return }
  const n = near(b) ? 8 : 4, s0 = 2.9, a = (i) => { const t = pi - (pi * i) / n; return [H * cos(t), s0 + 2.4 * sin(t)] }
  for (const f of both) { const F = f > 0 ? (u, v, h) => [u, v, Z + h] : (u, v, h) => [-u, v, E - h], G = Object.assign((u, v, h) => F(u - W, v, h), { w: 2 * W })
    for (const s of both) lay(b, F, s > 0 ? H : -W, s > 0 ? W : -H, 0, 6.2, 0, BRICK); for (const i of range(n)) { const p = a(i), q = a(i + 1), o = (t, k) => [t[0] * k, s0 + (t[1] - s0) * k]; b.quad(F(p[0], p[1], 0), F(q[0], q[1], 0), F(q[0], 6.2, 0), F(p[0], 6.2, 0), BRICK); if (near(b)) { const P1 = o(p, 1.16), Q1 = o(q, 1.16); b.quad(F(...p, 0.06), F(...q, 0.06), F(...Q1, 0.06), F(...P1, 0.06), i % 2 ? 0xe0b070 : 0xc06a45) } if (f > 0) b.quad(F(p[0], p[1], -D), F(q[0], q[1], -D), F(q[0], q[1], 0), F(p[0], p[1], 0), BRICK2) }
    lay(b, F, -W, W, 6.2, top, 0, 0xc06a45); ledge(b, G, 6.1, 0.35, 0.35, TRAV); ledge(b, G, top - 0.1, 0.4, 0.45, TRAV); if (f > 0) { b.box(0, 7, Z + 0.06, 9.4, 1.5, 0.14, CREAM, 'fblrtd'); letters(b, F, 'CASTRENSE', 0, 7.35, 0.85, 7.8, { color: WINE, h: 0.15 }) }
    if (near(b)) for (const s of both) { pilaster(b, G, W + s * 5, 0, 6.1, 0.8, 0.28, 0xc06a45, 0xe0b070); if (f > 0) b.at(s * 3.4, 9.35, Z + 0.05, () => b.lathe([[0.5, 0], [0.4, 0.1], [0, 0.18]], 9, [0xe0b070, WINE]), 0, 1, pi / 2) } }
  for (const s of both) { const q = [[s * W, 0, Z], [s * W, 0, E], [s * W, top, E], [s * W, top, Z]], r = [[s * H, 0, Z], [s * H, 0, E], [s * H, s0, E], [s * H, s0, Z]]; b.quad(...(s > 0 ? q : q.reverse()), BRICK2); b.quad(...(s > 0 ? r.reverse() : r), BRICK2) }
  flat(b, -W, W, E, Z, top + 0.3, TRAV)
}
function casFloor(b) {
  const n = near(b) ? 22 : b.level ? 12 : 8, p = (i, k) => { const t = (i * tau) / n; return [(CA + 0.1) * k * sin(t), FLOOR, (CB + 0.1) * k * cos(t)] }
  for (const i of range(n)) { b.tri([0, FLOOR, 0], p(i, 0.7), p(i + 1, 0.7), 0xe3c08c); b.quad(p(i, 0.7), p(i, 1), p(i + 1, 1), p(i + 1, 0.7), b.level ? 0xdcb57f : 0xe3c08c) } flat(b, -3.7, 3.7, CB - 1, 33.3, FLOOR - 0.02, SAND2)
  if (near(b)) for (const i of range(5)) patch(b, (fleck(i, 3) - 0.5) * 18, (fleck(i, 8) - 0.5) * 26, 1.3 + fleck(i, 2), 0.8, FLOOR + 0.02, i % 2 ? 0xd2a873 : 0xead0a0)
}
// ----------------------------------------------------------------
const PLACE = { sta: 'stadium', fla: 'northcircus', had: 'hadriancircus', tau: 'taurus', ner: 'nerocircus', lud: 'ludus', cas: 'castrense' }
// (Only what stands is baked.)
const named = (list) => Object.fromEntries(Object.entries(list).filter(([k]) => !OFF.includes(PLACE[k.slice(0, 3)])).map(([k, draw]) => ['arena-' + k, { step: 0.006, draw }]))
export default {
  id: 'arenas', kind: 'street', name: 'Race grounds and small arenas', sub: 'A running track, a market green, a basin for ship fights, a ring of stone and wood, a garden circus, a school of fighters, a brick arena in the wall', notes: [],
  pieces: named({
    'sta-side': (b) => staSide(b, 9), 'sta-side-b': (b) => staSide(b, 3), 'sta-tribune': (b) => staSide(b, 0, true), 'sta-cap': staCap, 'sta-apse': staApse, 'sta-front': staFront, 'sta-floor': staFloor, 'sta-end': staEnd, 'sta-start': staStart, 'sta-pit': staPit, 'sta-prizes': staPrizes, 'sta-judges': staJudges,
    'fla-bank': (b) => flaBank(b, 0), 'fla-bank-b': (b) => flaBank(b, 1), 'fla-apse': flaApse, 'fla-market': (b) => flaMarket(b, 0), 'fla-market-b': (b) => flaMarket(b, 1), 'fla-speak': flaSpeak, 'fla-spoils': flaSpoils, 'fla-mid': flaMidOf(0), 'fla-mid-b': flaMidOf(1), 'fla-post': flaPost, 'fla-front': flaFront, 'fla-floor': flaFloor, 'fla-end': flaEnd, 'fla-trough': flaTrough, 'fla-mats': (b) => flaMats(b, 0), 'fla-mats-b': (b) => flaMats(b, 1), 'fla-cap': flaCap,
    'had-side': hadSide, 'had-apse': hadApse, 'had-cap': hadCap, 'had-floor': hadFloor, 'had-end': hadEnd, 'had-ship': (b) => hadShip(b, 0), 'had-ship-b': (b) => hadShip(b, 1), 'had-gap': hadGap, 'had-front': hadFront, 'had-store': (b) => hadStore(b, 0), 'had-skiff': (b) => hadStore(b, 1),
    'tau-back': tauBack, 'tau-front': tauFront, 'tau-gate': tauGate, 'tau-floor': tauFloor,
    'ner-side': nerSide, 'ner-apse': nerApse, 'ner-cap': nerCap, 'ner-bar': nerBar, 'ner-obelisk': nerObelisk, 'ner-gates': nerGates, 'ner-front': nerFront, 'ner-floor': nerFloor, 'ner-end': nerEnd,
    'lud-back': ludBack, 'lud-front': ludFront, 'lud-corner': ludCorner, 'lud-gate': ludGate, 'lud-post': ludPost, 'lud-floor': ludFloor,
    'cas-back': casBack, 'cas-front': casFront, 'cas-gate': casGate, 'cas-door': casDoor, 'cas-floor': casFloor,
  }),
}
