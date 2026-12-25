// The people of the forums of Trajan, Augustus, Nerva, Caesar and Peace, the Basilica Ulpia and its libraries: see living.js, which takes these in. Pure, but for `things`.
// These are great buildings (great.js): their floor and walls come from there, their people stand in the building's own metres.
import { tools } from './routines.js'
import { great } from './great.js'
import { walkable } from './world.js'
import { groundOf } from './routines-lot.js'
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
