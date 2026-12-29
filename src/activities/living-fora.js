// The people of the forums of Trajan, Augustus, Nerva, Caesar and Peace, the Basilica Ulpia and its libraries: see living.js, which takes these in. Pure, but for `things`.
// These are great buildings (great.js): their floor and walls come from there, their people stand in the building's own metres.
import { tools } from '../people/routines.js'
import { great } from '../landmarks/great.js'
import { walkable } from '../city/world.js'
import { groundOf } from '../people/routines-lot.js'
const { clamp, ease, mix, wrap, hash, arms, seated, hand, from, stride, idle, handOf, ROUTINES } = tools
const { sin, cos, abs, max, min, hypot, atan2, floor, round, PI } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a, GREY = 0x8f8a84
const man = (c, more) => ({ dress: 'tunic', c, ...more })
const SQUARE = 0.09 // the squares' paving over the ground
// The building's own floor, but only where Lucius can go too; out to `reach` metres from its middle.
const about = (id, reach) => ({
  base: () => great[id].base,
  ground() { const o = great[id], g = groundOf(o), c = cos(o.yaw), s = sin(o.yaw); return { reach, floor: (u, v) => max(SQUARE, g.floor(u, v) ?? 0), open: (u, v) => g.open(u, v) && walkable(round(o.x + u * c + v * s), round(o.z + v * c - u * s)) } },
})
const LIMBS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head']
const blend = (o, a, k) => { for (const l in a) o[l] = mix(o[l], a[l], k) } // towards the limbs named in a
const towards = (o, a, k) => { for (const l of [...LIMBS, 'X', 'Z', 'y']) o[l] = mix(o[l], a[l], k); o.yaw += wrap(a.yaw - o.yaw) * k } // towards a whole other pose
const pulse = (t, a, b, r = 0.5) => ease((t - a) / r) * (1 - ease((t - b) / r)) // up from a, down from b

export const places = {}, routines = {}
const makers = []
export const things = (one, colours) => { for (const f of makers) f(one, colours) }

// ---- The Basilica Ulpia and its libraries. Readers hold an open roll in both hands and wind it on; one reads out and a copyist
// writes it down; an attendant carries rolls between a cupboard, three steps up, and the end of a table.
const HALL = 0.85, TOP = HALL + 1 // the floor, and the tables' tops
export const LEAF = 0.4 // how wide a roll is open
// An open roll between two hands: its middle, the way of who holds it, how wide (0 to LEAF).
export const openRoll = (put, x, y, z, yaw, tilt, wide) => {
  for (const s of [-1, 1]) put('bookroll', x + s * (wide / 2 + 0.03) * cos(yaw), y, z - s * (wide / 2 + 0.03) * sin(yaw), yaw, -tilt, 1)
  if (wide > 0.06) put(wide > 0.3 ? 'bookleaf3' : wide > 0.18 ? 'bookleaf2' : 'bookleaf1', x, y, z, yaw, -tilt, 1)
}
routines.readroll = { // place.role 'aloud': he reads out to whoever writes
  stay: [600, 900], works: true, T: 7,
  aim(q, o) { const u = (q.t + q.seed) % 7, wind = pulse(u, 5.2, 6.1, 0.4), p = from(o, 0.42, 0, o.y + 1.2 * q.size, {}); p.wide = LEAF - 0.24 * wind; p.u = u; return p },
  pose(q, o) {
    idle(q, o); o.lean = 0.1
    const p = routines.readroll.aim(q, o), w = p.wide / 2 + 0.03
    for (const s of [1, -1]) hand(o, s, from(o, 0.4, s * w, p.y - 0.03, {}), q.size)
    o.head = q.place.role ? 0.3 * ease(sin(q.t * 0.7) * 3 - 1.6) : 0.22 * (1 - 2 * ((p.u / 1.75) % 1)) * (p.u < 5.2 ? 1 : 0)
    if (q.place.role) { const k = pulse((q.t + 2) % 9, 1, 3.4), b = sin(q.t * 5); blend(o, { armR: -1.2 + 0.14 * b, elbR: -0.6, outR: 0.4 }, k); o.lean += 0.03 * b * k }
  },
  prop(q, o, put) { const p = routines.readroll.aim(q, o); openRoll(put, p.x, p.y, p.z, o.yaw, 0.75, p.wide) },
}
routines.copyroll = { // as `write` (routines.js), but with a reed pen on papyrus
  stay: [600, 900], works: true,
  pose: (q, o) => ROUTINES.write.pose(q, o),
  prop(q, o, put) {
    ROUTINES.write.prop(q, o, (kind, x, y, z, yaw, pitch, size) => { if (kind === 'tablet') { put('bookleaf3', x, y + 0.01, z, yaw, pitch, 1); put('bookroll', x - 0.23 * cos(yaw), y + 0.03, z + 0.23 * sin(yaw), yaw, pitch, 1) } else put('stylus', x, y, z, yaw, pitch, size) })
    if (!q.place.stands) put('readstool', o.X, q.place.y - 0.5, o.Z, o.yaw)
  },
}
export const SHELF = [21.16, -22.0], ENDS = [16.4, -22.5], SLOTS = [[16.12, -23.6], [16.68, -23.6]]
const CUP = -20.02, UP = 0.51, stairs = (z) => HALL + UP * ease((z + 21.6) / 0.75) // where he stands before the cupboard, and the steps up to it
routines.shelveroll = {
  stay: [30, 90], stand: true, keeps: true, rest: 9.2, pace: 0.8,
  at(q) { const u = q.going || !q.settled ? 0 : q.t; return { u, shelf: q.x > 18, on: !!u } },
  stepTo(q, o) {
    const { u, shelf } = routines.shelveroll.at(q)
    if (!u) return
    if (!shelf) { o.yaw += wrap(PI - o.yaw) * ease(u / 0.8); o.Z += (-22.74 - q.z) * pulse(u, 0.1, 7.4, 0.9); o.X += (ENDS[0] - q.x) * pulse(u, 0.1, 7.4, 0.9); return }
    const k = ease((u - 0.4) / 2) * (1 - ease((u - 6.7) / 2)), turn = ease((u - 6.1) / 0.7)
    o.yaw += wrap(-o.yaw) * ease(u / 0.6) + PI * turn
    o.Z += (CUP - q.z) * k; o.X += (SHELF[0] - q.x) * ease(u / 1) * (1 - ease((u - 7.6) / 1)); o.y = stairs(o.Z)
    if ((u > 0.4 && u < 2.4) || (u > 6.7 && u < 8.7)) stride(o, u * 5.4, 0.7)
  },
  roll(q, o) { // where the roll is, or null while his hands are empty; reach: how far his right hand is on its way out
    const { u, shelf, on } = routines.shelveroll.at(q), p = handOf(o, 1, q.size)
    if (!on) return p
    return (shelf ? u > 3.4 && u < 5 : u > 2.1 && u < 4.4) ? null : p
  },
  pose(q, o) {
    if (!q.going) idle(q, o)
    routines.shelveroll.stepTo(q, o)
    const { u, shelf } = routines.shelveroll.at(q), S = q.size
    hand(o, 1, from(o, 0.36, 0.16, o.y + 1.12 * S, {}), S)
    if (!u) return
    const A = { ...o }, side = (q.slot || 0) ^ 1
    let k, p
    if (shelf) { k = pulse(u, 2.5, 3.5, 0.7) + pulse(u, 4.2, 5.1, 0.7); p = { x: SHELF[0] + (u < 4 ? 0.18 : -0.16), y: HALL + UP + (u < 4 ? 1.62 : 1.3), z: CUP + 0.62 } } else {
      const n = u < 3.2 ? side : side ^ 1; k = pulse(u, 1.2, 2.2, 0.7) + pulse(u, 3.6, 4.5, 0.7); p = { x: SLOTS[n][0], y: TOP + 0.12, z: SLOTS[n][1] + 0.05 }
      if (u > 5 && !q.done) (q.slot = side), (q.done = true); if (u < 4.9) q.done = false
      o.lean = 0.34 * min(1, k)
    }
    hand(o, 1, p, S); for (const l of ['armR', 'elbR', 'outR']) o[l] = mix(A[l], o[l], min(1, k))
  },
  prop(q, o, put) {
    const { u, shelf, on } = routines.shelveroll.at(q), p = routines.shelveroll.roll(q, o)
    if (p) put('bookroll', p.x, p.y + 0.03, p.z, o.yaw + 0.3, -0.25)
    // what lies on the table: one roll, and while he is there the other too
    const has = q.slot || 0, swap = on && !shelf && !q.done, there = swap ? [u > 2.1 ? has ^ 1 : -1, u < 4.4 ? has : -1] : [has]
    for (const n of there) if (n >= 0) put('bookroll', SLOTS[n][0], TOP + 0.05, SLOTS[n][1], 0.15 - 0.4 * n)
  },
}
export const CASE = [16.94, -26.14] // the round case of rolls at the end of the first table: Lucius takes one from it
places.ulpia = { ...about('ulpia', 58), list: () => [
  // the Latin library
  { id: 'ulpia-readroll-1', x: 15.15, z: -24.9, y: HALL, yaw: PI / 2, does: 'readroll', stays: true, first: true, look: man(BLUE) },
  { id: 'ulpia-copyroll-2', x: 21.82, z: -24.85, y: HALL + 0.5, yaw: -PI / 2, does: 'copyroll', desk: TOP, stays: true, first: true, look: man(GREEN) },
  { id: 'ulpia-readroll-3', x: 22.75, z: -22.75, y: HALL, yaw: -2.75, does: 'readroll', role: 'aloud', stays: true, first: true, look: man(WOOL, { hair: GREY }) },
  { id: 'ulpia-shelveroll-4', x: SHELF[0], z: SHELF[1], y: HALL, yaw: 0, does: 'shelveroll', path: [SHELF, ENDS], first: true, look: man(RUST) },
  // the Greek one
  { id: 'ulpia-copyroll-5', x: -21.82, z: -24.85, y: HALL + 0.5, yaw: PI / 2, does: 'copyroll', desk: TOP, stays: true, first: true, look: man(GOLD) },
  { id: 'ulpia-readroll-6', x: -16.4, z: -22.6, y: HALL, yaw: PI, does: 'readroll', stays: true, first: true, look: man(WINE) },
  // the great hall
  { id: 'ulpia-write-7', x: 23.3, z: -16.0, y: HALL, yaw: PI, does: 'write', desk: TOP, stands: true, stays: true, look: man(GREEN) },
  { id: 'ulpia-sweep-8', x: -14, z: 1.6, y: HALL, yaw: PI / 2, does: 'sweep', path: [[-14, 1.6], [-3, 1.6]], look: man(RED) },
] }
const barrel = (m, x, y, long, r, c) => { // a roll of papyrus, lying along z
  const at = (i, z) => [x + r * cos((i * PI) / 3), y + r * sin((i * PI) / 3), z]
  for (let i = 0; i < 6; i++) m.quad(at(i, -long / 2), at(i + 1, -long / 2), at(i + 1, long / 2), at(i, long / 2), 0, i % 2 ? 1 : 0.9, c)
  for (const e of [-1, 1]) m.box(x, y, e * (long / 2), r * 1.3, r * 1.3, 0.012, 0, 0.72, c)
}
makers.push((one, { W, PALE }) => {
  const PAPER = 0xf0dfb8, INK = 0x5a3a2c
  one('bookroll', (m) => barrel(m, 0, 0, 0.34, 0.036, PAPER))
  for (const [n, w] of [[1, 0.14], [2, 0.26], [3, LEAF]]) one('bookleaf' + n, (m) => { m.box(0, 0, 0, w, 0.008, 0.31, 0, 1.04, PAPER); for (let c = 0; c < n - (n > 2 ? 1 : 0); c++) for (let i = 0; i < 5; i++) m.box((c - (n > 1 ? 0.5 : 0)) * (w / 2.1), 0.006, 0.105 - i * 0.05, w / 3, 0.004, 0.016, 0, 1, INK) })
  one('rollcase', (m) => { m.lathe([[0.19, 0, 0, 0.85, W], [0.2, 0.05, 0, 1.1, PALE], [0.19, 0.08, 0, 1, W], [0.19, 0.33, 0, 1.1, PALE], [0.2, 0.38, 0, 1, W], [0.17, 0.38, 0, 0.45, W], [0, 0.34]], 9); for (const [x, z, h] of [[-0.09, 0.05, 0.47], [0.02, -0.1, 0.45], [0.09, 0.07, 0.48], [-0.08, -0.07, 0.44]]) m.lathe([[0.036, 0.3, 0, 0.9, PAPER], [0.036, h, 0, 1, PAPER], [0, h, 0, 0.7, PAPER]], 5, { x, z }) })
  one('readstool', (m) => { m.box(0, 0.46, 0, 0.42, 0.07, 0.38, 0, 1, PALE); for (const x of [-0.16, 0.16]) for (const z of [-0.14, 0.14]) m.box(x, 0.21, z, 0.055, 0.43, 0.055, 0, 0.9, W) })
})

// ---- The Forum of Trajan: a school in the round court on the right. The master names a boy, who stands up, and says his piece; the
// others listen, or write on their knees. No words of it are told.
export const LESSON = 15
const COURT = 0.34, SEAT = COURT + 0.54, MASTER = [44.4, -14.2]
routines.school = { // the first place is the master's
  stay: [600, 900], group: 3, most: 7, works: true,
  start(g) { g.q = 0; g.turn = 0 },
  step(g, dt) {
    if (!g.boys) { g.boys = true; for (const q of g.members.slice(1)) if (q) q.size *= 0.74 + 0.05 * hash(q.i) }
    g.q += dt; if (g.q >= LESSON) (g.q -= LESSON), g.turn++
  },
  up: (g, i) => (i === 1 + ((g.turn * 2) % (g.places.length - 1)) ? pulse(g.q, 1.6, 9.6, 0.9) : 0), // is it that boy's turn, and how far is he on his feet
  pose(q, o, g) {
    const R = routines.school, i = g.places.indexOf(q.place), u = g.q
    if (!i) {
      const b = g.places[1 + ((g.turn * 2) % (g.places.length - 1))], well = hash(g.turn * 1.3 + g.seed) > 0.35
      seated(o); arms(o, -0.55, -0.85, 0.12); o.lean = 0.06
      o.head = clamp(wrap(atan2(b.x - o.X, b.z - o.Z) - o.yaw), -1, 1) * pulse(u, 0.2, 11.4)
      blend(o, { armR: -1.45, elbR: -0.15, outR: 0.1, lean: 0.14 }, pulse(u, 0.4, 1.8)) // (you)
      blend(o, { armR: -0.95 + 0.16 * sin(g.q * 4.6), elbR: -0.7, outR: 0.15 }, pulse(u, 2.8, 8.6)) // (he beats time)
      if (well) o.lean += 0.12 * abs(sin(u * 4)) * pulse(u, 9.3, 11, 0.3) // (good)
      else (o.head += 0.35 * sin(u * 7) * pulse(u, 9.3, 11, 0.3)), blend(o, { armR: -1.3, elbR: -1.3 }, pulse(u, 9.3, 11, 0.3)) // (once more)
      return
    }
    ROUTINES.write.pose(q, o); o.y += 0.95 * (1 - q.size)
    const k = R.up(g, i)
    if (k > 0) {
      const S = { ...o, X: q.x + 0.42 * sin(q.place.yaw), Z: q.z + 0.42 * cos(q.place.yaw), y: COURT }
      idle(q, S); S.lean = 0.03; S.armL = -0.1; S.head = 0
      blend(S, { armR: -1.0 + 0.2 * sin(u * 2.3), elbR: -0.7 + 0.2 * sin(u * 1.7), outR: 0.35 + 0.15 * sin(u * 1.1) }, pulse(u, 3, 8.6))
      towards(o, S, k)
    } else if (u > 2 && u < 9.6) { const b = g.places[1 + ((g.turn * 2) % (g.places.length - 1))]; o.head = clamp(wrap(atan2(b.x - o.X, b.z - o.Z) - o.yaw), -1, 1) * pulse(u, 2.2 + 0.6 * hash(i), 8.4) * (hash(i + g.turn) > 0.4 ? 1 : 0) }
  },
  prop(q, o, put) {
    const g = q.place.group, i = g.places.indexOf(q.place)
    if (!i) return put('readstool', o.X, COURT, o.Z, o.yaw)
    if (routines.school.up(g, i) > 0) { const l = handOf(o, -1, q.size); put('tablet', l.x, l.y - 0.1, l.z, o.yaw, 1.4, 0.8) } else ROUTINES.write.prop(q, o, put)
    if (q.place.stool) put('readstool', q.x, COURT, q.z, q.place.yaw)
  },
}
places.forumtrajan = { ...about('forumtrajan', 60), list: () => [
  { id: 'forumtrajan-school-1', x: MASTER[0], z: MASTER[1], y: COURT + 0.5, yaw: PI, does: 'school', stays: true, first: true, look: man(WOOL, { hair: GREY }) },
  ...[[43.55, -17.46, 0, RED], [44.4, -17.46, 0, BLUE], [45.25, -17.46, 0, GREEN]].map(([x, z, yaw, c], i) => ({ id: 'forumtrajan-school-' + (i + 2), x, z, y: SEAT, yaw, does: 'school', with: 'forumtrajan-school-1', stays: true, first: true, look: man(c) })),
  ...[[42.1, -16.3, 0.85, GOLD], [46.7, -16.3, -0.85, WINE]].map(([x, z, yaw, c], i) => ({ id: 'forumtrajan-school-' + (i + 5), x, z, y: COURT + 0.5, yaw, does: 'school', with: 'forumtrajan-school-1', stool: true, stays: true, first: true, look: man(c) })),
  { id: 'forumtrajan-wait-7', x: 40.4, z: -19.2, y: COURT, yaw: 0.9, does: 'wait', stays: true, look: man(RUST, { hair: GREY }) }, // (who brought a boy, and takes him home)
  { id: 'forumtrajan-sweep-8', x: 33, z: -34.6, y: COURT, yaw: PI, does: 'sweep', path: [[31, -26], [31, -38]], look: man(GREEN) },
] }

// ---- The Forum of Caesar: a money changer at his table in the pillared hall tries coin after coin by its ring; across tables and in the
// shops people bargain. What it costs is not told.
const WALK = 0.51, BANK = 1.36
export const BENCH = [-11.35, -32], TOPS = BANK + 0.95, RING = 9 // the changer's table (hallThings, caesar.js), its height, seconds to a coin
const OLD = -32.36, NEW = -31.76, DROP = -32.04, NEAR = -11.16 // along the table: the two heaps, and where a coin is let fall; how far across, on the changer's side
export const ACROSS = -11.58 // and on Lucius's
const V = (x, y, z) => ({ x, y, z })
// Along a list of [second, point]: where a thing is at second t.
const along = (keys, t, p = {}) => { let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], k = ease((t - a) / (b - a)); p.x = mix(A.x, B.x, k); p.y = mix(A.y, B.y, k); p.z = mix(A.z, B.z, k); return p }
// The way of one coin: off the first heap, up before his eyes, let fall, and onto the other. x: whose side of the table.
export const coinWay = (t, eye, x, p = {}) => {
  if (t > 4.3 && t < 5.6) { const u = t - 4.3; p.x = x; p.z = DROP; p.y = TOPS + 0.05 + (u < 0.28 ? 0.34 * (1 - (u / 0.28) ** 2) : 0.11 * abs(sin((u - 0.28) * 9)) * max(0, 1 - (u - 0.28) / 0.8)); return p }
  const at = (z, y) => V(x, TOPS + y, z)
  return along([[0.9, at(OLD, 0.05)], [1.8, eye], [3.3, eye], [4.2, at(DROP, 0.36)], [4.3, at(DROP, 0.36)], [5.6, at(DROP, 0.05)], [6.2, at(DROP, 0.05)], [7.2, at(NEW, 0.05)], [9, at(NEW, 0.05)]], max(0.9, t), p)
}
export const heaps = (put, x) => { put('foracoins', x, TOPS, OLD); put('foracoins', x, TOPS, NEW, 1.2) }
routines.changer = {
  stay: [600, 900], works: true,
  coin(q, o) { const e = from(o, 0.34, 0.04, o.y + 1.42 * q.size, {}); return coinWay(q.t % RING, e, NEAR) },
  pose(q, o) {
    idle(q, o); const t = q.t % RING, S = q.size
    o.lean = 0.36 - 0.24 * pulse(t, 1.4, 3.6); arms(o, -0.62, -0.75, 0.05)
    if (q.place.guest) { o.lean = 0.1; o.head = 0.3 * sin(q.t); arms(o, -0.55, -1.7, -0.2); return } // (he lets Lucius try)
    const A = { ...o }, p = routines.changer.coin(q, o), k = t < 4.4 || t > 5.4 ? ease((t - 0.1) / 0.6) * (1 - ease((t - 7.5) / 0.6)) : 1
    hand(o, 1, t > 4.3 && t < 5.7 ? V(NEAR, TOPS + 0.4, DROP) : V(p.x, p.y + 0.05, p.z), S); for (const l of ['armR', 'elbR', 'outR']) o[l] = mix(A[l], o[l], k)
    o.head = 0.42 * pulse(t, 4.5, 5.7, 0.25) // (an ear to it)
  },
  prop(q, o, put) {
    heaps(put, NEAR)
    if (!q.place.guest) { const p = routines.changer.coin(q, o); put('foracoin', p.x, p.y, p.z, 0, pulse(q.t % RING, 1.4, 3.8) * 1.2) }
  },
}
// Two face each other over a price: one names it, the other will not have it, and at last they shake hands. The first is the seller; item: what he shows.
export const DEAL = 26
routines.bargain = {
  stay: [600, 900], group: 2, most: 2, works: true,
  start(g) { g.q = 0 },
  step(g, dt) { g.q = (g.q + dt) % DEAL },
  pose(q, o, g) {
    const me = g.places.indexOf(q.place), other = g.places[1 - me], u = g.q, turn = floor(u / 4.4), v = u % 4.4, S = q.size
    idle(q, o); o.yaw = atan2(other.x - o.X, other.z - o.Z); o.head = 0.1 * sin(q.t); o.armR = o.armL = 0; o.elbR = o.elbL = -0.15; o.outR = o.outL = 0.08
    const talk = turn < 5, mine = talk && turn % 2 === me, b = sin(u * 6.5)
    if (mine) { const k = pulse(v, 0.2, 3.5); blend(o, me ? { armR: -1.25 + 0.12 * b, elbR: -0.75, outR: 0.15, lean: 0.14 } : { armR: -0.85 + 0.15 * b, elbR: -1.0, outR: 0.55, lean: 0.08 }, k) }
    else if (talk) { o.head += 0.36 * sin(u * 6) * pulse(v, 1.6, 3, 0.3); if (me) blend(o, { armR: -0.55, armL: -0.55, elbR: -1.75, elbL: -1.75, outR: -0.25, outL: -0.25, lean: -0.05 }, pulse(v, 0.3, 3.9)); else blend(o, { armR: -0.9, elbR: -1.5, outR: 0.6, lean: -0.08 }, pulse(v, 1.8, 3.4)) }
    const deal = pulse(u, 22.2, 24.6, 0.6)
    if (deal > 0) {
      const A = { ...o }, gap = hypot(other.x - q.x, other.z - q.z), near = max(0, gap - 1.12) / 2
      o.lean = 0.12 + min(0.3, near * 0.9); o.X += min(near, q.place.table ? 0 : near) * sin(o.yaw); o.Z += min(near, q.place.table ? 0 : near) * cos(o.yaw)
      const A2 = { ...o }; hand(o, 1, V((q.x + other.x) / 2, o.y + 1.02 + 0.05 * sin(u * 11), (q.z + other.z) / 2), S)
      for (const l of ['armR', 'elbR', 'outR']) o[l] = mix(A[l], o[l], deal); o.lean = mix(A.lean, A2.lean, deal); o.X = mix(A.X, A2.X, deal); o.Z = mix(A.Z, A2.Z, deal)
    }
    if (!me && q.place.item) { const A = { ...o }; hand(o, -1, from(o, 0.42, -0.12, o.y + (1.05 + 0.3 * pulse(v, 0.4, 3.2) * (talk && !turn % 2 ? 1 : 0.4)) * S, {}), S); void A }
  },
  prop(q, o, put) { if (!q.place.item) return; const h = handOf(o, -1, q.size); put(q.place.item, h.x, h.y + 0.05, h.z, o.yaw, -1.1) },
}
const deal = (id, i, a, b, y, looks, more) => [a, b].map(([x, z], k) => ({ id: `${id}-bargain-${i + k}`, x, z, y, yaw: atan2([a, b][1 - k][0] - x, [a, b][1 - k][1] - z), does: 'bargain', with: `${id}-bargain-${i + 1 - k}`, stays: true, first: true, look: looks[k], ...(k ? {} : more), table: more?.table }))
places.caesarforum = { ...about('caesarforum', 45), list: () => [
  { id: 'caesarforum-changer-1', x: -10.76, z: -32, y: BANK, yaw: -PI / 2, does: 'changer', stays: true, first: true, look: man(WOOL, { hair: GREY }) },
  ...deal('caesarforum', 2, [-15.7, -30.62], [-15.7, -29.15], BANK, [man(GREEN), man(RED)], { table: true }),
  ...deal('caesarforum', 4, [-20.2, 7.7], [-18.95, 7.9], WALK, [man(BLUE), man(GOLD)], { item: 'foracoin' }), // the gem cutter's
  ...deal('caesarforum', 6, [-20.1, -1.55], [-18.85, -1.75], WALK, [man(WINE), { dress: 'long', c: 0x9fc0c4, hair: 0x3a1f1c }], { item: 'rosewreath' }),
  { id: 'caesarforum-carry-8', x: -11.8, z: 24, y: WALK, yaw: PI, does: 'carry', load: 'basket', path: [[-11.8, 24], [-11.8, 10]], look: man(RUST) },
  { id: 'caesarforum-sweep-9', x: 17.5, z: 24, y: WALK, yaw: PI, does: 'sweep', path: [[17.5, 24], [17.5, 14]], look: man(GREEN) },
] }
makers.push((one, { BRONZE }) => {
  const SILVER = 0xd8d4c8, LEAFY = 0x5f7a3a, ROSE = 0xc4566a
  one('foracoin', (m) => m.lathe([[0.034, 0, 0, 0.85, SILVER], [0.034, 0.012, 0, 1.15, SILVER], [0, 0.012]], 7))
  one('foracoins', (m) => { for (const [x, z, h] of [[0, 0, 0.07], [0.09, 0.03, 0.05], [-0.07, 0.07, 0.035], [0.03, -0.09, 0.055]]) m.lathe([[0.036, 0, 0, 0.8, h > 0.05 ? SILVER : BRONZE], [0.036, h, 0, 1.1, h > 0.05 ? SILVER : BRONZE], [0, h]], 6, { x, z }) })
  one('rosewreath', (m) => { for (let i = 0; i < 9; i++) { const a = (i * 2 * PI) / 9; m.box(0.19 * cos(a), 0, 0.19 * sin(a), 0.1, 0.08, 0.1, 0, 1, i % 3 ? LEAFY : ROSE) } })
})

// ---- The Forum of Peace: gardeners among the rose beds. One hoes, one cuts, one sets out the potted plants, one goes along with the jar.
export const JAR = 0.5, BED = 11.85 // how high the jar is; where the bed begins that Lucius waters
const jarHands = (o, p, S) => { for (const s of [1, -1]) hand(o, s, { x: p.x - s * 0.17 * cos(o.yaw), y: p.y + 0.24, z: p.z + s * 0.17 * sin(o.yaw) }, S) }
routines.bedhoe = {
  stay: [600, 900], works: true, T: 1.5,
  aim(q, o) {
    const t = q.t % 24, rest = pulse(t, 19, 22.6, 0.7), u = (q.t % 1.5) / 1.5, up = (ease(u / 0.5) * (1 - ease((u - 0.55) / 0.16))) * (1 - rest), side = 0.16 * sin(floor(q.t / 1.5) * 1.9)
    const top = from(o, 0.26 - 0.06 * up, 0.12, o.y + (1.06 + 0.3 * up) * q.size, {}), tip = from(o, 0.84, side, o.y + 0.04 + 0.75 * up, {})
    return { top, tip, up, rest }
  },
  pose(q, o) {
    const { top, tip, up, rest } = routines.bedhoe.aim(q, o), l = hypot(tip.x - top.x, tip.y - top.y, tip.z - top.z), p = {}
    o.lean = mix(0.48 - 0.3 * up, 0.06, rest); o.hipL = -0.3; o.kneeL = 0.32; o.hipR = 0.2; o.kneeR = 0.08
    for (const k of ['x', 'y', 'z']) p[k] = mix(top[k], tip[k], 0.46 / l)
    hand(o, 1, top, q.size); hand(o, -1, p, q.size)
    if (rest > 0) blend(o, { armL: -2.1, elbL: -1.95, outL: -0.2 }, rest) // (the back of his hand over his brow)
    o.head = 0.4 * rest * sin(q.t)
  },
  prop(q, o, put) { const { tip } = routines.bedhoe.aim(q, { ...o }), h = handOf(o, 1, q.size); tools.along(put, 'gardenhoe', h, tip, -0.12) },
}
routines.rosecut = { // place.basket: where the cuttings go
  stay: [600, 900], works: true, T: 6,
  pose(q, o) {
    const u = q.t % 6, n = floor(q.t / 6), side = 0.22 * sin(n * 2.3), S = q.size, k = 1 - pulse(u, 3.7, 5.1, 0.6)
    idle(q, o); o.lean = 0.12 + 0.24 * k; o.yaw += -1.1 * (1 - k); o.head = 0
    const at = from({ X: q.x, Z: q.z, yaw: q.place.yaw }, 0.6, side, q.place.y + 0.86, {}), b = q.place.basket
    if (k > 0.5) { hand(o, -1, at, S); hand(o, 1, { x: at.x, y: at.y - 0.1 + 0.05 * abs(sin(q.t * 6)) * pulse(u, 1.4, 3.1), z: at.z }, S) } else hand(o, -1, { x: b[0], y: q.place.y + 0.78, z: b[1] }, S)
  },
  prop(q, o, put) {
    const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), b = q.place.basket
    put('rosehook', r.x, r.y, r.z, o.yaw, -0.3); put('basket', b[0], q.place.y, b[1], 0.3, 0, 0.9)
    if (q.t % 6 > 3.2 && q.t % 6 < 4.7) put('rosesprig', l.x, l.y, l.z, o.yaw, 0.3)
  },
}
routines.potplant = { // on his heels before the pots, pressing the earth down round one after another
  stay: [600, 900], works: true,
  pose(q, o) {
    const u = q.t % 7, n = floor(q.t / 7), side = 0.24 * sin(n * 2.7), b = sin(q.t * 5) * pulse(u, 0.8, 4.6)
    tools.crouch(o, 1); o.lean = 0.5; o.head = 0.15 * sin(q.t * 0.8)
    for (const s of [1, -1]) hand(o, s, from(o, 0.62, side + s * 0.14, q.place.y + 0.6 + 0.05 * s * b + 0.12 * (1 - pulse(u, 0.4, 5.4)), {}), q.size)
  },
}
routines.waterbed = { // along his path with the jar; at each end he pours it over the bed (place.bed: which way that lies)
  stay: [30, 90], stand: true, keeps: true, rest: 5.6, pace: 0.7,
  aim(q, o) {
    const u = q.going || !q.settled ? 0 : q.t, k = u ? pulse(u, 0.9, 3.7, 0.7) : 0, p = from(o, 0.42 + 0.14 * k, 0, o.y + (0.86 + 0.16 * k) * q.size, {})
    p.k = k; p.tilt = 1.15 * k; return p
  },
  pose(q, o) {
    if (!q.going) idle(q, o)
    const u = q.going || !q.settled ? 0 : q.t, m = u ? pulse(u, 0.1, 4.4, 0.8) : 0
    o.yaw += wrap(q.place.bed - o.yaw) * m; o.X += 0.45 * m * sin(q.place.bed); o.Z += 0.45 * m * cos(q.place.bed)
    const p = routines.waterbed.aim(q, o)
    o.lean = 0.06 + 0.12 * p.k; o.head = 0; jarHands(o, p, q.size)
  },
  prop(q, o, put) { const p = routines.waterbed.aim(q, o); put('gardenjar', p.x, p.y, p.z, o.yaw, p.tilt); if (p.k > 0.85) { const s = from(o, 1.1, 0, q.place.y + 0.72, {}); put('gardenpour', s.x, s.y, s.z, o.yaw) } },
}
places.peace = { ...about('peace', 41), list: () => [
  { id: 'peace-bedhoe-1', x: 15.55, z: 11.4, y: SQUARE, yaw: -PI / 2, does: 'bedhoe', stays: true, first: true, look: man(GREEN) },
  { id: 'peace-rosecut-2', x: 11.2, z: 1.2, y: SQUARE, yaw: PI / 2, does: 'rosecut', basket: [11.35, 2.05], stays: true, first: true, look: man(RED) },
  { id: 'peace-rosecut-3', x: -15.3, z: 24.2, y: SQUARE, yaw: PI / 2, does: 'rosecut', basket: [-15.4, 25.05], stays: true, look: man(BLUE) },
  { id: 'peace-bedhoe-4', x: -11.1, z: 10.6, y: SQUARE, yaw: -PI / 2, does: 'bedhoe', stays: true, look: man(GOLD) },
  { id: 'peace-potplant-5', x: 20.7, z: 31.05, y: SQUARE, yaw: PI, does: 'potplant', stays: true, first: true, look: man(WINE) },
  { id: 'peace-waterbed-6', x: 21, z: 25.5, y: SQUARE, yaw: PI, does: 'waterbed', bed: PI / 2, path: [[21, 25.5], [21, 20]], first: true, look: man(RUST) },
] }
makers.push((one, { W, PALE, IRON }) => {
  const CLAY = 0xc56b3c, WATER = 0x8fd2d6
  one('gardenjar', (m) => { m.lathe([[0.09, 0, 0, 0.8, CLAY], [0.17, 0.16, 0, 1, CLAY], [0.18, 0.28, 0, 1.08, CLAY], [0.08, 0.4, 0, 1, CLAY], [0.12, JAR, 0, 0.5, 0x2f6f78], [0, JAR - 0.05]], 8); for (const s of [-1, 1]) m.quad([s * 0.08, 0.46, 0.025], [s * 0.2, 0.4, 0.025], [s * 0.19, 0.27, 0.025], [s * 0.16, 0.3, 0.025], 0, 0.85, CLAY) })
  one('gardenpour', (m) => { for (const [x, z, h] of [[0, 0, 0.3], [0.05, 0.05, 0.22], [-0.05, 0.07, 0.24]]) m.box(x, 0.12, z, 0.03, h, 0.03, 0, 1.1, WATER) })
  one('wetsoil', (m) => m.lathe([[0.26, 0, 0, 1, 0x4a3324], [0, 0.012, 0, 1, 0x4a3324]], 8))
  one('gardenhoe', (m) => { m.box(0, 0, 0.62, 0.045, 0.045, 1.3, 0, 1, PALE); m.box(0, -0.07, 1.26, 0.2, 0.2, 0.03, 0, 1.1, IRON) })
  one('rosehook', (m) => { m.box(0, 0, 0.02, 0.035, 0.035, 0.14, 0, 1, W); m.box(0, 0, 0.16, 0.012, 0.05, 0.16, 0, 1.3, IRON); m.box(0, -0.04, 0.24, 0.012, 0.09, 0.04, 0, 1.3, IRON) })
  one('rosesprig', (m) => { m.box(0, 0.1, 0, 0.02, 0.32, 0.02, 0, 1, 0x4f6a34); for (const [x, y, z] of [[0.05, 0.12, 0], [-0.05, 0.18, 0.02], [0, 0.05, 0.05]]) m.box(x, y, z, 0.09, 0.05, 0.07, 0, 1, 0x5f7a3a); m.box(0, 0.28, 0, 0.09, 0.08, 0.09, 0, 1.1, 0xc4566a) })
})

// ---- The Forum of Augustus: a man who cannot write well has a scribe put his request on paper. He tells it, the scribe asks, the sheet changes hands.
export const PLEA = 26
const level = (id, u, v) => great[id].height(u, v) ?? SQUARE
routines.petition = { // the first place is the scribe's
  stay: [600, 900], group: 2, most: 2, works: true,
  start(g) { g.q = 0 },
  step(g, dt) { g.q = (g.q + dt) % PLEA },
  sheet(g) { const u = g.q; return u < 18.6 ? 'scribe' : u < 24.6 ? 'client' : null },
  meet: (g, S, p = {}) => { const [a, b] = g.places; p.x = mix(a.x, b.x, 0.5); p.z = mix(a.z, b.z, 0.5); p.y = b.y + 1.12; return p },
  pose(q, o, g) {
    const u = g.q, me = g.places.indexOf(q.place), give = me ? pulse(u, 18, 19, 0.6) : pulse(u, 17.2, 18.9, 0.6), S = q.size
    if (!me) {
      ROUTINES.write.pose(q, o)
      const ask = pulse(u, 7.6, 10.4) + pulse(u, 13.4, 14.8), idleNow = pulse(u, 19.4, 25.4)
      blend(o, { armR: -1.5, elbR: -0.9, outR: 0.2, lean: 0.04, head: 0.12 * sin(u * 3) }, min(1, ask))
      blend(o, { armR: -0.55, elbR: -0.8, armL: -0.55, elbL: -0.8, lean: 0.1, head: 0 }, idleNow)
    } else {
      idle(q, o); o.head = 0
      const T = 2.6, n = floor(u / T), v = u % T, kind = floor(hash(n * 1.7 + g.seed) * 3), tell = pulse(u, 0.4, 7.4) + pulse(u, 9.6, 15.6), b = sin(u * 6)
      const how = [{ armR: -1.15 + 0.14 * b, elbR: -0.6, outR: 0.2 }, { armR: -0.8 + 0.12 * b, armL: -0.8 + 0.12 * b, elbR: -1, elbL: -1, outR: 0.55, outL: 0.55 }, { armR: -0.85, elbR: -2.0, outR: -0.25, lean: 0.12 }][kind]
      blend(o, how, min(1, tell) * pulse(v, 0, 2.1, 0.45))
      o.lean += 0.08 * abs(sin(u * 4)) * pulse(u, 24, 25.6, 0.4) // (thanks)
      const read = pulse(u, 19.8, 23.8)
      if (read > 0) { const A = { ...o }, p = from(o, 0.4, 0, o.y + 1.16 * S, {}); for (const s of [1, -1]) hand(o, s, from(o, 0.38, s * 0.2, p.y, {}), S); for (const l of LIMBS) o[l] = mix(A[l], o[l], read); o.head = 0.2 * sin(u * 2.4) * read }
    }
    if (give > 0) { const A = { ...o }; o.lean = me ? 0.16 : 0.34; hand(o, 1, routines.petition.meet(g, S), S); for (const l of ['armR', 'elbR', 'outR', 'lean']) o[l] = mix(A[l], o[l], give) }
  },
  prop(q, o, put) {
    const g = q.place.group, me = g.places.indexOf(q.place), u = g.q, has = routines.petition.sheet(g)
    if (!me) {
      put('readstool', q.x, q.place.y - 0.5, q.z, q.place.yaw); put('rollcase', q.place.box[0], q.place.y - 0.5, q.place.box[1], 0.7)
      if (u < 16.8 && has) return routines.copyroll.prop({ ...q, place: { ...q.place, stands: true } }, o, put)
    } else if (has === 'scribe') return
    if (!has || (me ? has !== 'client' : has !== 'scribe')) return
    const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), two = me && u > 20.1 && u < 23.8
    put('bookleaf2', two ? (r.x + l.x) / 2 : r.x, (two ? (r.y + l.y) / 2 : r.y) + 0.02, two ? (r.z + l.z) / 2 : r.z, o.yaw, -0.75)
  },
}
const PLACE = [-24.6, 26.4]
places.forumaugustus = { ...about('forumaugustus', 45), list: () => [
  { id: 'forumaugustus-petition-1', x: PLACE[0], z: PLACE[1], y: level('forumaugustus', ...PLACE) + 0.5, yaw: PI / 2, does: 'petition', box: [PLACE[0] - 0.1, PLACE[1] + 0.62], stays: true, first: true, look: man(BLUE) },
  { id: 'forumaugustus-petition-2', x: PLACE[0] + 1.3, z: PLACE[1] + 0.05, yaw: -PI / 2, does: 'petition', with: 'forumaugustus-petition-1', stays: true, first: true, look: man(RUST) },
  { id: 'forumaugustus-wait-3', x: PLACE[0] + 1.75, z: PLACE[1] + 1.6, yaw: -2.2, does: 'wait', stays: true, first: true, look: man(GREEN, { hair: GREY }) },
  { id: 'forumaugustus-sweep-4', x: 23, z: 28, yaw: PI, does: 'sweep', path: [[23, 28], [23, 14]], look: man(WINE) },
  { id: 'forumaugustus-carry-5', x: -22.5, z: 12, yaw: PI, does: 'carry', load: 'basket', path: [[-22.5, 12], [-22.5, -2]], look: man(GOLD) },
] }

// ---- The Forum of Nerva, the way through to the Subura: people pass with their loads, one sweeps, and the bookseller looks over a roll.
places.nerva = { ...about('nerva', 47), list: () => [
  { id: 'nerva-readroll-1', x: 14.28, z: -31.9, yaw: -PI / 2, does: 'readroll', stays: true, first: true, look: man(WINE) },
  { id: 'nerva-carry-2', x: -4, z: 36, yaw: PI, does: 'carry', load: 'basket', path: [[-4, 36], [-10.5, -18]], first: true, look: man(GREEN) },
  { id: 'nerva-carry-3', x: 10, z: 6, yaw: 0, does: 'carry', load: 'plank', path: [[10, 6], [4, 34]], look: man(BLUE) },
  { id: 'nerva-sweep-4', x: -9, z: 20, yaw: PI, does: 'sweep', path: [[-9, 20], [-9, 10]], first: true, look: man(RUST) },
  { id: 'nerva-walk-5', x: 2, z: 38, yaw: PI, does: 'walk', path: [[2, 38], [10.5, -6]], look: { dress: 'long', c: WOOL, hair: 0x5c341f } },
] }
