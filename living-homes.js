// The people of the great houses, the Villa Publica and the gardens: see living.js, which takes these in. Pure, but for `things`.
// The Villa Publica and the houses are great buildings (great.js), the gardens are laid out by gardens.js: the floor and the walls come
// from there, the people stand in the building's own metres. Each place is a part of its own below, and none needs another; what more than
// one of them does (a dish, a broom, a jug) is in the common part before them.
import { tools } from './routines.js'
import { great } from './great.js'
import { walkable } from './world.js'
import { groundOf } from './routines-lot.js'
import { D as VILLA, atTable } from './tools/street/plan/villa.js'
const { clamp, ease, mix, wrap, hash, crouch, seated, hand, from, between3, along, stride, idle, handOf, ROUTINES } = tools
const { sin, cos, abs, max, min, hypot, atan2, floor, round, PI } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a, GREY = { hair: 0xb8b4aa }
const man = (c, more) => ({ dress: 'tunic', c, ...more }), gown = (c = WOOL, more) => ({ dress: 'long', c, ...more })
const pulse = (u, a, b, c, d) => ease((u - a) / (b - a)) * (1 - ease((u - c) / (d - c))) // up from a to b, down from c to d
export const F = 0.325, SQUARE = 0.09 // the houses' floor, and the paving of a square, over the building's foot
const lotOf = (id) => ({ ...great[id], c: cos(great[id].yaw || 0), s: sin(great[id].yaw || 0) })
// The building's own ground. walks: in the open only where Lucius can go too; up: how much higher the paving lies than the plan says.
const about = (id, { walks = false, up = 0 } = {}) => ({
  base: () => great[id].base,
  ground() { const o = lotOf(id), g = groundOf(o); return { reach: g.reach, floor: (u, v) => { const h = g.floor(u, v); return h === null ? null : h + up }, open: walks ? (u, v) => g.open(u, v) && walkable(round(o.x + u * o.c + v * o.s), round(o.z + v * o.c - u * o.s)) : g.open } },
})
export const places = {}, routines = {}
const goods = []
export const things = (one, hues) => { for (const f of goods) f(one, hues) }
// Takes the still figures out of a baked piece (great-view.js, as great-baths.js does it): a triangle goes when `out` says so of all its corners.
const carving = (piece, out) => (name, m, pos, index) => {
  if (name !== piece) return 0
  const [a, y, b] = m.mid, k = m.unit, q = (i) => out(pos[i * 4] * k + a, pos[i * 4 + 1] * k + y, pos[i * 4 + 2] * k + b)
  let n = 0
  for (let i = 0; i < m.count; i += 3) if (index[i] !== index[i + 1] && q(index[i]) && q(index[i + 1]) && q(index[i + 2])) (index[i + 1] = index[i + 2] = index[i]), n++
  return n
}

// ---------------------------------------------------------------- What more than one of the places needs.
// Two hands under a dish held before him; k: how far down he sets it.
const bearing = (o, S, k = 0) => { for (const s of [1, -1]) hand(o, s, from(o, 0.42 + 0.08 * k, s * 0.17, o.y + mix(1.14, 1.0, k) * S, {}), S) }
Object.assign(routines, {
  hserve: { // a full dish there, the empty one back; path: [where it is filled, where it is wanted]
    ...ROUTINES.carry,
    pose(q, o) {
      const k = q.going || !q.settled ? 0 : sin(PI * clamp((q.t - 0.6) / 2.6))
      if (!q.going) (o.hipR = 0.03), (o.hipL = -0.06)
      o.lean = -0.03 + 0.4 * k; o.hipL -= 0.3 * k; o.kneeL += 0.35 * k
      bearing(o, q.size, k); o.head = q.going || !q.settled ? 0 : 0.5 * sin(q.t * 0.9) * (1 - k)
    },
    prop(q, o, put) { const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), full = q.going || !q.settled ? q.leg === 1 : (q.leg === 1) === q.t < 1.9; put(full ? 'hdish' : 'htray', (r.x + l.x) / 2, (r.y + l.y) / 2 + 0.03, (r.z + l.z) / 2, o.yaw) },
  },
  hstir: { // over a pot on the hearth; now and then he tastes. on: the pot's mouth
    stay: [600, 900], works: true,
    aim(q, o) {
      const u = (q.t + q.seed) % 13, taste = pulse(u, 8.6, 9.5, 10.6, 11.5), a = q.t * 2.2, [x, y, z] = q.place.on[0], S = q.size
      const tip = between3({ x: x + 0.1 * sin(a), y: y + 0.02, z: z + 0.1 * cos(a) }, from(o, 0.34, 0.06, o.y + 1.62 * S, {}), taste)
      return { taste, tip, grip: between3({ x: mix(x, o.X, 0.26) + 0.05 * sin(a), y: y + 0.42, z: mix(z, o.Z, 0.26) + 0.05 * cos(a) }, from(o, 0.36, 0.42, o.y + 1.42 * S, {}), taste) }
    },
    pose(q, o) {
      const { taste, grip } = routines.hstir.aim(q, o), S = q.size
      o.lean = 0.2 - 0.14 * taste; o.hipL = -0.16; o.kneeL = 0.16; o.hipR = 0.08
      hand(o, 1, grip, S); hand(o, -1, from(o, 0.4, -0.3, o.y + 0.98 * S, {}), S)
      o.head = 0.3 * sin(q.t * 0.5) * (1 - taste)
    },
    prop(q, o, put) { const { tip } = routines.hstir.aim(q, o), [x, y, z] = q.place.on[0]; along(put, 'hladle', handOf(o, 1, q.size), tip); put('hpot', x, y - 0.36, z) },
  },
  hchop: { // winter cabbage and leeks: the left hand holds, the knife goes along; then he pushes it together. desk: height of the table
    stay: [600, 900], works: true,
    aim(q) { const u = (q.t + q.seed) % 8, on = 1 - pulse(u, 5.6, 6, 7.4, 7.8); return { u, on, cut: on * abs(sin(q.t * 7.5)), slide: ease(u / 5.6) } },
    pose(q, o) {
      const { u, on, cut, slide } = routines.hchop.aim(q), S = q.size, y = q.place.desk
      o.lean = 0.3; o.hipL = -0.14; o.kneeL = 0.12
      const sweep = sin((u - 5.6) * 5) * (1 - on), x = mix(0.12, -0.02, slide)
      hand(o, -1, from(o, 0.5, mix(-0.14, -0.2, 1 - on), y + 0.1, {}), S)
      hand(o, 1, from(o, 0.42 + 0.03 * cut, x + 0.05 + 0.12 * sweep, y + 0.1 + 0.13 * cut, {}), S)
      o.head = 0.12 * sin(q.t * 0.6)
    },
    prop(q, o, put) {
      const { u } = routines.hchop.aim(q), h = handOf(o, 1, q.size), p = from(o, 0.56, -0.1, q.place.desk, {}), bits = floor(min(u, 5.6) / 1.4)
      put('hblock', p.x, p.y, p.z, o.yaw); put('hcabbage', p.x, p.y + 0.05, p.z, o.yaw, 0, u > 7.6 ? 0.9 : 1 - 0.09 * bits); put('hknife', h.x, h.y, h.z, o.yaw - 0.1, 0.12)
    },
  },
  hporter: { // the doorman: up and down before his door with his staff, a look out at each end
    stay: [30, 90], stand: true, keeps: true, rest: 6.5, pace: 0.72,
    pose(q, o) {
      if (!q.going) idle(q, o), (o.head = 0.8 * sin(q.t * 0.9)), (o.hipL = -0.1), (o.kneeL = 0.1)
      hand(o, 1, from(o, 0.3 + (q.going ? 0.05 * sin(q.phase) : 0), 0.34, o.y + 1.16 * q.size, {}), q.size)
    },
    prop(q, o, put) { const h = handOf(o, 1, q.size); put('hstaff', h.x, q.y + (q.going ? 0.05 * max(0, sin(q.phase)) : 0), h.z, o.yaw) },
  },
  hcopy: { ...ROUTINES.write, // a copyist on a stool of his own, his book box beside him
    prop(q, o, put) { ROUTINES.write.prop(q, o, put); const p = from(o, -0.06, 0, q.place.y - 0.5, {}); put('hstool', p.x, p.y, p.z, o.yaw); const b = from(o, 0.1, 0.62, q.place.y - 0.5, {}); put('hbooks', b.x, b.y, b.z, o.yaw) },
  },
  hdine: { // guests who eat, drink and talk by turns. role: 'lie' (y: the couch's top; the head towards the table), 'sit' (y: the seat) or 'stand' (he recites)
    stay: [600, 900], group: 2, most: 9, works: true, always: true, T: 6.4,
    turn(g) { const k = floor(g.t / 6.4), who = (i) => floor(hash(i * 1.7 + g.seed) * g.n), a = who(k); return a === who(k - 1) ? (a + 1) % g.n : a },
    pose(q, o, g) {
      const me = g.members.indexOf(q), now = routines.hdine.turn(g), u = g.t % 6.4, { role } = q.place, S = q.size, lies = role === 'lie', main = g.places.findIndex((b) => b.role === 'stand')
      const says = main >= 0 && floor(g.t / 6.4) % 4 < 2 ? main : now, talk = me === says ? pulse(u, 0.2, 0.9, 5.4, 6.2) : 0, b = sin(g.t * 5.3 + q.seed)
      if (lies) { // on his front, up on his left elbow, his feet away from the table
        o.y += 0.2 - 0.95; o.pitch = 1.5; o.lean = -0.72 - 0.12 * talk + 0.025 * sin(q.t * 1.3 + q.seed); o.hipR = -0.05; o.kneeR = 0.3 + 0.5 * ease(sin(q.t * 0.5 + q.seed) * 3 - 1.6); o.kneeL = q.place.bent || 0.12; if (q.place.bent) o.kneeR += q.place.bent
      } else if (role === 'sit') seated(o), (o.lean = 0.04 + 0.12 * talk)
      else idle(q, o)
      const other = g.members[me === says ? (me + 1 + floor(g.t / 2.1) % max(1, g.n - 1)) % g.n : says], face = other && other !== q ? clamp(wrap(atan2(other.x - o.X, other.z - o.Z) - o.yaw), -1.05, 1.05) : 0
      o.head = face * (0.85 + 0.15 * sin(q.t * 0.7)) + (talk ? 0 : 0.05 * sin(g.t * 6) * ease(sin(q.t * 0.8 + q.seed) * 4 - 2.6))
      const top = q.place.y, mouth = lies ? from(o, 0.63, 0.06, top + 0.6 * S, {}) : from(o, 0.34, 0.06, o.y + 1.6 * S, {}), low = lies ? from(o, 0.72, 0.2, top + 0.16, {}) : from(o, 0.4, 0.2, o.y + 1.12 * S, {})
      if (lies) hand(o, -1, from(o, 0.66, -0.2, top + 0.09, {}), S)
      else if (role === 'sit') hand(o, -1, from(o, 0.36, -0.16, o.y + 1.06 * S, {}), S)
      const n = floor((q.t + q.seed * 3) / 6), v = (q.t + q.seed * 3) % 6, kind = hash(n * 2.3 + q.seed), up = pulse(v, 0.6, 1.5, 2.3, 3.2) + (kind > 0.62 ? pulse(v, 3.6, 4.2, 4.7, 5.4) : 0)
      if (role !== 'stand' || talk < 0.05) { if (role !== 'stand') hand(o, 1, between3(low, mouth, kind > 0.2 ? up * (1 - talk) : 0), S) }
      if (talk) { // the hand speaks too: open to the side, a finger, or both
        const A = { armR: o.armR, elbR: o.elbR, outR: o.outR }, way = floor(hash(floor(g.t / 3.2) * 3.1 + q.seed) * 3)
        hand(o, 1, lies ? from(o, 0.78, 0.36 + 0.08 * b, top + (way ? 0.62 : 0.48) + 0.07 * b, {}) : from(o, way === 1 ? 0.56 : 0.44, way === 1 ? 0.2 : 0.46 + 0.08 * b, o.y + (way ? 1.5 : 1.28) * S + 0.07 * b, {}), S)
        for (const l in A) o[l] = mix(A[l], o[l], talk)
        if (role === 'stand') (o.armL = mix(o.armL, -0.9 - 0.12 * b, talk)), (o.elbL = mix(o.elbL, -0.9, talk)), (o.outL = mix(o.outL, 0.35, talk))
      }
    },
    prop(q, o, put) { if (q.place.role === 'stand') return; const cup = q.place.role === 'sit' ? handOf(o, -1, q.size) : null; if (cup) return put('hcup', cup.x, cup.y + 0.02, cup.z, 0); const drinks = hash(floor((q.t + q.seed * 3) / 6) * 2.3 + q.seed) <= 0.62, h = handOf(o, 1, q.size); put(drinks ? 'hcup' : 'hbread', h.x, h.y + 0.02, h.z, o.yaw) },
  },
  hprune: { // the left hand takes a shoot, the hooked knife cuts it, it goes into the basket beside him. on: the bush; every third shoot he moves on a little
    stay: [600, 900], works: true,
    shift(q, o) { const T = 15, n = floor(q.t / T), u = q.t % T, at = (i) => [-0.32, 0.12, 0.36, -0.05][((i % 4) + 4) % 4], k = ease(u / 1.1), x = mix(at(n - 1), at(n), k), go = sin(PI * clamp(u / 1.1)), b = sin(u * 9) * go; o.X -= x * cos(o.yaw); o.Z += x * sin(o.yaw); o.hipR = -0.2 * max(0, b); o.kneeR = 0.45 * max(0, b); o.hipL = -0.2 * max(0, -b); o.kneeL = 0.45 * max(0, -b); return x },
    aim(q) { const u = q.t % 5, n = floor(q.t / 5); return { u, take: pulse(u, 0.6, 1.3, 3.4, 4.2), cut: pulse(u, 1.1, 1.6, 2, 2.6), draw: ease((u - 1.7) / 0.25), off: ease((u - 2.3) / 0.8), side: 0.3 * (hash(n * 3.7 + q.seed) - 0.5), high: 0.12 * (hash(n * 5.1 + q.seed) - 0.5) } },
    pose(q, o) {
      const { take, cut, draw, off, side, high } = routines.hprune.aim(q), S = q.size, y = q.place.y + (q.place.high ?? 0.62) + high
      routines.hprune.shift(q, o)
      o.lean = 0.16 + 0.34 * take * (1 - 0.6 * off); o.hipL -= 0.24 * take; o.kneeL += 0.3 * take; o.hipR += 0.08
      const grip = from(o, 0.62, -0.1 + side, y + 0.16, {}), side1 = from(o, 0.34, -0.5, o.y + 0.9 * S, {})
      hand(o, -1, between3(from(o, 0.3, -0.24, o.y + 1.0 * S, {}), between3(grip, side1, off, {}), take), S)
      hand(o, 1, between3(from(o, 0.32, 0.24, o.y + 1.0 * S, {}), from(o, 0.56 - 0.18 * draw, 0.04 + side, y, {}), cut), S)
      o.yaw += 0.25 * off * take; o.head = 0.25 * off * take + 0.3 * (1 - take) * sin(q.t * 0.7)
    },
    prop(q, o, put) {
      const { u, take, off } = routines.hprune.aim(q), r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), b = q.place.basket
      put('hhook', r.x, r.y, r.z, o.yaw + 0.3, -0.15)
      if (b) put('hclips', b[0], q.place.y, b[1], q.seed)
      if (take > 0.6 && u < 3.5) put('htwig', l.x, l.y, l.z, o.yaw + 1.2 * off, mix(-1.2, -0.2, off))
    },
  },
  hwater: { // the jug from his hip, a thin stream along the bed, and up again. on the ground a second one waits
    stay: [600, 900], works: true,
    aim(q) { const u = (q.t + q.seed) % 11; return { u, out: pulse(u, 0.8, 1.7, 7.4, 8.3), tilt: pulse(u, 1.7, 2.5, 6.8, 7.5), side: 0.34 * sin((u - 2.2) * 1.15) } },
    pose(q, o) {
      const { out, tilt, side } = routines.hwater.aim(q), S = q.size
      o.lean = 0.02 + 0.3 * out; o.hipL = -0.22 * out; o.kneeL = 0.24 * out; o.hipR = 0.06
      o.yaw += 0.5 * side * out
      const p = between3(from(o, 0.3, 0.02, o.y + 0.98 * S, {}), from(o, 0.5, 0, o.y + 0.98 * S, {}), out)
      hand(o, 1, from({ X: p.x, Z: p.z, yaw: o.yaw }, -0.06, 0.13, p.y + 0.12 + 0.08 * tilt, {}), S); hand(o, -1, from({ X: p.x, Z: p.z, yaw: o.yaw }, 0.04, -0.13, p.y - 0.04, {}), S)
      o.head = 0.3 * (1 - out) * sin(q.t * 0.8)
    },
    prop(q, o, put) {
      const { tilt } = routines.hwater.aim(q), r = handOf(o, 1, q.size), l = handOf(o, -1, q.size)
      jugAt(put, (r.x + l.x) / 2, (r.y + l.y) / 2 - 0.12, (r.z + l.z) / 2, o.yaw, tilt, q.place.y)
      const b = q.place.basket; if (b) put('hbutt', b[0], q.place.y, b[1])
    },
  },
})
// A jug whose foot is at x, y, z, tipped forwards by tilt (0 to 1), and what runs out of it down to `ground`.
export const jugAt = (put, x, y, z, yaw, tilt, ground) => {
  put('hjug', x, y, z, yaw, 0.95 * tilt)
  if (tilt < 0.75) return
  const f = 0.2 * cos(0.95 * tilt) + 0.36 * sin(0.95 * tilt), h = y + 0.36 * cos(0.95 * tilt) - 0.2 * sin(0.95 * tilt)
  put('hstream', x + f * sin(yaw), h, z + f * cos(yaw), yaw, 0, max(0.1, h - ground - 0.04))
}
goods.push((one, { W, BRONZE, PALE, HEMP, IRON }) => {
  const LEAF = 0x7f9a4a, DARK = 0x4f7440, CLAY = 0xb8623a, TWIG = 0x7a5636, WATER = 0x9fd0dc
  one('htray', (m) => m.lathe([[0.1, 0, 0, 0.85, BRONZE], [0.27, 0.05, 0, 1, BRONZE], [0.25, 0.06, 0, 1.15, 0xd8a24a], [0, 0.03]], 9))
  one('hdish', (m) => { // bread, eggs, olives and cheese: what a kitchen has in January
    m.lathe([[0.1, 0, 0, 0.85, BRONZE], [0.27, 0.05, 0, 1, BRONZE], [0.25, 0.06, 0, 1.15, 0xd8a24a], [0, 0.03]], 9)
    m.lathe([[0.12, 0.04, 0, 0.9, 0xb8783a], [0.11, 0.11, 0, 1.05, 0xd09a54], [0, 0.14]], 7, { x: -0.07, z: 0.03 })
    for (const [x, z] of [[0.1, 0.09], [0.15, 0], [0.09, -0.08]]) m.lathe([[0.045, 0.04, 0, 0.95, 0xfff3dc], [0.03, 0.1, 0, 1, 0xfff3dc], [0, 0.115]], 5, { x, z })
    m.box(-0.03, 0.075, -0.14, 0.12, 0.05, 0.08, 0.3, 1, 0xf0dc9a)
  })
  one('hcup', (m) => m.lathe([[0.045, -0.03, 0, 0.8, BRONZE], [0.02, 0, 0, 0.9, BRONZE], [0.07, 0.04, 0, 1, 0xd8a24a], [0.08, 0.1, 0, 1.1, 0xd8a24a], [0.065, 0.09, 0, 0.7, 0x7d2a34], [0, 0.085]], 7))
  one('hbread', (m) => m.box(0, 0.02, 0.02, 0.08, 0.06, 0.1, 0, 1, 0xd09a54))
  one('hstaff', (m) => { m.box(0, 0.85, 0, 0.045, 1.7, 0.045, 0, 1, W); m.lathe([[0.04, 1.68, 0, 1, BRONZE], [0.05, 1.74, 0, 1, BRONZE], [0, 1.8]], 5) })
  one('hknife', (m) => { m.box(0, 0, 0, 0.035, 0.04, 0.13, 0, 1, W); m.box(0, -0.035, 0.18, 0.014, 0.085, 0.24, 0, 1.2, 0xa8b0b2) })
  one('hblock', (m) => m.box(0, 0.025, 0, 0.5, 0.05, 0.34, 0, 1, PALE))
  one('hcabbage', (m) => { m.lathe([[0.06, 0, 0, 0.8, LEAF], [0.13, 0.07, 0, 1, LEAF], [0.1, 0.17, 0, 1.1, 0xa9bd6a], [0, 0.21]], 7); m.lathe([[0.17, 0.05, 0, 0.9, DARK], [0.12, 0.02]], 7) })
  one('hladle', (m) => { m.box(0, 0, 0.2, 0.03, 0.03, 0.44, 0, 1, W); m.box(0, 0, 0.44, 0.09, 0.05, 0.09, 0, 1, PALE) })
  one('hpot', (m) => { m.lathe([[0.12, 0, 0, 0.8, 0x54433a], [0.21, 0.13, 0, 0.95, 0x6b5346], [0.17, 0.3, 0, 1, 0x6b5346], [0.2, 0.35, 0, 1.1, 0x7a6050], [0.17, 0.33, 0, 1, 0xb98a4a], [0, 0.32]], 8) })
  one('hstool', (m) => { m.box(0, 0.45, 0, 0.42, 0.07, 0.38, 0, 1, PALE); for (const x of [-0.16, 0.16]) for (const z of [-0.14, 0.14]) m.box(x, 0.21, z, 0.055, 0.42, 0.055, 0, 0.9, W) })
  one('hbooks', (m) => { m.lathe([[0.2, 0, 0, 0.85, 0x8a5030], [0.2, 0.38, 0, 1, 0x9a5c38], [0.17, 0.37]], 8); for (let i = 0; i < 5; i++) m.lathe([[0.045, 0.1, 0, 0.9, 0xf0e0b8], [0.045, 0.5, 0, 1.05, 0xf6e8c4], [0, 0.5]], 5, { x: 0.09 * sin(i * 1.26), z: 0.09 * cos(i * 1.26) }) })
  one('hhook', (m) => { m.box(0, 0, 0.02, 0.045, 0.045, 0.18, 0, 1, W); m.box(0, 0, 0.18, 0.02, 0.06, 0.16, 0, 1, IRON); m.box(0, -0.035, 0.28, 0.02, 0.09, 0.07, 0, 1.2, IRON) })
  one('htwig', (m) => { m.box(0, 0, 0.1, 0.022, 0.022, 0.42, 0, 1, TWIG); for (const [x, z] of [[0.05, 0.08], [-0.05, 0.16], [0.05, 0.24], [-0.03, 0.31]]) m.box(x, 0.01, z, 0.09, 0.02, 0.06, 0.4, 1, z > 0.2 ? LEAF : DARK) })
  one('hclips', (m) => { m.lathe([[0.2, 0, 0, 0.8, HEMP], [0.28, 0.3, 0, 1, HEMP], [0.26, 0.32, 0, 0.9, W], [0, 0.26]], 8); for (let i = 0; i < 7; i++) { const a = i * 0.9; m.box(0.13 * sin(a), 0.33 + 0.03 * (i % 3), 0.13 * cos(a), 0.05, 0.06, 0.32, a, 1, i % 3 ? DARK : TWIG) } })
  one('hjug', (m) => { m.lathe([[0.08, 0, 0, 0.8, CLAY], [0.16, 0.12, 0, 1, CLAY], [0.13, 0.26, 0, 1, CLAY], [0.07, 0.32, 0, 1, 0xc87448], [0.09, 0.38, 0, 1.1, 0xc87448], [0, 0.35]], 8); m.box(0, 0.34, 0.12, 0.07, 0.05, 0.14, 0, 1.05, 0xc87448); m.box(0, 0.25, -0.17, 0.035, 0.22, 0.035, 0, 0.95, CLAY); m.box(0, 0.35, -0.12, 0.035, 0.035, 0.12, 0, 0.95, CLAY) })
  one('hstream', (m) => { m.box(0, -0.5, 0, 0.035, 1, 0.035, 0, 1.1, WATER); m.box(0.012, -0.8, 0.02, 0.045, 0.4, 0.03, 0.6, 1.2, 0xc8e6ec) })
  one('hbutt', (m) => { m.lathe([[0.28, 0, 0, 0.8, W], [0.33, 0.3, 0, 1, 0x9a5c38], [0.3, 0.62, 0, 1, 0x9a5c38], [0.26, 0.6, 0, 0.6, W], [0.26, 0.54, 0, 1, WATER], [0, 0.54]], 9); m.lathe([[0.335, 0.2, 0, 1, IRON], [0.335, 0.25]], 9) })
})

// ---------------------------------------------------------------- The Villa Publica. A clerk with his lists at the table before the house; men called up for
// the consul come before him one by one, give their names and go round to the back of the line. (They took the place of four still figures.)
export const T0 = VILLA.table, at0 = (a, b) => atTable(a, b)
export const LINE = [[0.1, 1.5], [-1.5, 2.1], [-2.1, 3.3], [-2, 9], [0.1, 9.3], [0.1, 3]] // his round, in the table's metres: before the clerk, away to the left, and up again from behind
const HEIGHT = 0.86 // of the table
routines.enlist = { // place.line and join, quit, turn, done for Lucius: as `vote` in routines.js, which moves them on
  stay: [600, 900], group: 2, most: 9, works: true,
  start: (g) => ROUTINES.vote.start(g), step: (g, dt, him) => ROUTINES.vote.step(g, dt, him), join: (g) => ROUTINES.vote.join(g), quit: (g) => ROUTINES.vote.quit(g),
  pose(q, o) {
    o.y = q.place.y
    if (q.gait > 0.05) return stride(o, q.phase, min(1, q.gait))
    ROUTINES.wait.pose(q, o); o.X = q.x; o.Z = q.z; o.y = q.place.y
    if (!q.at) return
    const v = q.v, S = q.size, up = pulse(v, 0.5, 1, 2, 2.6), bow = pulse(v, 2.3, 2.7, 3, 3.5) // his right hand up while he says it, a nod, and off
    Object.assign(o, { hipR: 0.03, hipL: -0.05, kneeR: 0, kneeL: 0.04, armL: -0.1, elbL: -0.2, outL: 0.08, head: 0 })
    o.lean = 0.04 + 0.2 * bow
    hand(o, 1, between3(from(o, 0.12, 0.34, o.y + 0.86 * S, {}), from(o, 0.24, 0.36, o.y + 1.74 * S, {}), up), S)
  },
}
routines.enrol = { // the clerk: he looks up at who stands before him, writes the name down, and waves the next one on. hears: one of the line
  stay: [600, 900], works: true,
  aim(q, o) {
    const m = q.place.show?.ring?.find((m) => m.at), v = m ? m.v : -1, k = m ? pulse(v, 1.1, 1.6, 8, 9) : 0, w = q.t * 0.55
    return { m, k, call: m ? 0 : 1, p: from(o, 0.56, 0.04 - 0.16 + 0.2 * (w % 1), q.place.desk + 0.1 + 0.012 * sin(q.t * 21) * k, {}) }
  },
  pose(q, o) {
    const { m, k, call, p } = routines.enrol.aim(q, o), S = q.size, b = sin(q.t * 4)
    seated(o)
    o.lean = 0.1 + 0.22 * k
    hand(o, -1, from(o, 0.5, -0.22, q.place.desk + 0.05, {}), S)
    hand(o, 1, call ? from(o, 0.5, 0.26, o.y + (1.42 + 0.07 * b) * S, {}) : between3(from(o, 0.46, 0.2, q.place.desk + 0.16, {}), p, k), S)
    o.head = m ? clamp(wrap(atan2(m.x - o.X, m.z - o.Z) - o.yaw), -0.8, 0.8) * (1 - 0.7 * k) : 0.2 * sin(q.t * 0.6)
  },
  prop(q, o, put) { const { p } = routines.enrol.aim(q, o), h = handOf(o, 1, q.size), l = from(o, 0.6, 0, q.place.desk + 0.02, {}), s = from(o, -0.06, 0, SQUARE, {}); along(put, 'stylus', h, { x: p.x, y: h.y - 0.1, z: p.z }); put('hlist', l.x, l.y, l.z, o.yaw); put('hstool', s.x, s.y, s.z, o.yaw) },
}
goods.push((one) => one('hlist', (m) => { m.box(0, 0, 0, 0.62, 0.02, 0.36, 0, 1, 0xf6e8c4); for (const s of [-1, 1]) m.box(s * 0.32, 0.02, 0, 0.06, 0.06, 0.42, 0, 1, 0x8a5030); for (let i = 0; i < 5; i++) m.box(-0.12, 0.012, -0.12 + 0.055 * i, 0.26 - 0.04 * (i % 2), 0.004, 0.014, 0, 1, 0x5a3a2a) }))
{
  const line = LINE.map(([a, b]) => [...at0(a, b), SQUARE]), hue = [RED, GOLD, BLUE, RUST, GREEN, WOOL], [cx, cz] = at0(...T0.clerk), [sx, sz] = at0(...T0.scribe)
  places.villa = { ...about('villa', { walks: true, up: SQUARE }), list: () => [
    ...hue.map((c, i) => { const [x, z] = at0(0.1, 1.5 + 0.95 * i); return { id: 'villa-enlist-' + (i + 1), x, z, y: SQUARE, yaw: T0.yaw + PI, does: 'enlist', stays: true, with: i ? 'villa-enlist-1' : undefined, line, look: man(c), first: i < 4 } }),
    { id: 'villa-enrol-7', x: cx, z: cz, y: SQUARE + 0.5, yaw: T0.yaw + 0.1, does: 'enrol', stays: true, desk: HEIGHT, hears: 'villa-enlist-1', look: man(WOOL, GREY), first: true },
    { id: 'villa-write-8', x: sx, z: sz, y: SQUARE, yaw: T0.yaw + 0.25, does: 'write', stays: true, stands: true, look: man(0x6f8f86), first: true },
  ] }
  // The still four: a column of air round each, but nothing of the table and what lies on it.
  const four = [T0.clerk, T0.scribe, ...T0.queue], c = cos(T0.yaw), s = sin(T0.yaw)
  great.villa.carve = carving('people', (x, y, z) => {
    const u = x - T0.x, w = z - T0.z, a = u * c - w * s, b = u * s + w * c
    return four.some(([p, q], i) => (abs(a) < T0.w / 2 + 0.05 && abs(b) < T0.d / 2 + 0.05 ? y > 1.02 && !i && a < 0.3 : hypot(a - p, b - q) < 0.8))
  })
}

// ---------------------------------------------------------------- Cicero's house. A cook at the hearth, a copyist in the left wing by the way to the terrace, a doorman in
// the hall. It is a house of quests: they keep off its study, its hall's shrine, the garden and the gate room, and Lucius has nothing to do with them.
places['house-cicero'] = { ...about('house-cicero'), list: () => [
  { id: 'house-cicero-hstir-1', x: 15.45, z: -14, y: F, yaw: PI / 2, does: 'hstir', stays: true, on: [[16.35, F + 1.3, -14]], look: man(RUST), first: true },
  { id: 'house-cicero-copy-2', x: -12.9, z: 4.55, y: F + 0.5, yaw: PI, does: 'hcopy', stays: true, look: man(WOOL), first: true },
  { id: 'house-cicero-porter-3', x: -3, z: 9.6, y: F, yaw: 0, does: 'hporter', path: [[-3, 9.6], [-2.6, 12.3], [1.8, 12.3]], look: man(WINE, GREY), first: true },
] }

// ---------------------------------------------------------------- Clodia's house. Eight at table (they took the place of the eight still ones; the ninth place stays free), a lyre and a
// singer on the stage across the water, a cook, and a girl who brings the dishes from the kitchen through the garden.
{ const [A, B, C] = [[-9.75, -16], [-12.4, -13.4], [-9.75, -10.8]], K = 0.05, robe = [gown(0xf6ead8), man(0x5a8aa0), man(GOLD), gown(0xf0d8c0, { hair: 0x5a2a20 }), man(RED, GREY), man(0x8aa05a), null, gown(0xa86a9a), man(0xe8c890)]
  const at = (i) => { const a = 1.25 * (i % 3 - 1); return i < 3 ? [A[0] + a, A[1] + K, 0] : i < 6 ? [B[0] + K, B[1] - a, PI / 2] : [C[0] - a, C[1] - K, PI] }
  places['house-clodia'] = { ...about('house-clodia'), list: () => [
    ...robe.flatMap((look, i) => { if (!look) return []; const [x, z, yaw] = at(i); return [{ id: 'house-clodia-dine-' + (i + 1), x, z, y: F + 0.64, yaw, does: 'hdine', role: 'lie', stays: true, with: i ? 'house-clodia-dine-1' : undefined, look, first: true }] }),
    { id: 'house-clodia-rehearse-10', x: 14, z: -12.1, y: 2 * F, yaw: -PI / 2, does: 'rehearse', role: 'lyre', stays: true, look: gown(0x4f9aa0), first: true },
    { id: 'house-clodia-rehearse-11', x: 14, z: -14.6, y: 2 * F, yaw: -PI / 2, does: 'rehearse', role: 'sing', stays: true, with: 'house-clodia-rehearse-10', look: gown(0xd8604a), first: true },
    { id: 'house-clodia-serve-12', x: 9.4, z: 7.15, y: F, yaw: PI, does: 'hserve', path: [[9.4, 7.15], [-8.5, -12.2]], look: gown(GREEN), first: true },
    { id: 'house-clodia-hchop-13', x: 11.3, z: 7.45, y: F, yaw: 0, does: 'hchop', stays: true, desk: F + 0.95, look: man(RUST) },
  ] }
  great['house-clodia'].carve = carving('guests', () => true)
}
// What Lucius carries there (lend-homes.js): from the sideboard, out between the columns and in again, to the open side of the table.
export const BOARD = [-12.7, -7.4], WAY = [[-8.3, -8.75], [-6.65, -9.95], [-5.75, -10.7], [-5.75, -12.9], [-6.9, -13.4], [-8.3, -13.75]], TABLE = [-9.12, -13.6]

// ---------------------------------------------------------------- The house Catulus built. In the poets' room by the long water one says verses and four listen from the round bench, their cups in their
// hands; a boy carries dishes from the kitchen to the dining room, where the places lie ready and nobody is yet (that room is kept for a quest); a sweeper by the pool.
{ const P = F + 0.4875, bench = (a) => [-16 + 2.62 * sin(a), -23.7 + 2.62 * cos(a), a + PI], list = [[PI / 2 + 0.2, man(GOLD)], [PI / 2 + 0.72, gown(0xa86a9a)], [1.5 * PI - 0.2, man(BLUE, GREY)], [1.5 * PI - 0.74, man(GREEN)]]
  places['house-catulus'] = { ...about('house-catulus'), list: () => [
    { id: 'house-catulus-dine-1', x: -16, z: -22.15, y: P, yaw: PI, does: 'hdine', role: 'stand', stays: true, look: man(WOOL), first: true },
    ...list.map(([a, look], i) => { const [x, z, yaw] = bench(a); return { id: 'house-catulus-dine-' + (i + 2), x, z, y: P + 0.6, yaw, does: 'hdine', role: 'sit', stays: true, with: 'house-catulus-dine-1', look: { ...look, dress: 'tunic' }, first: true } }),
    { id: 'house-catulus-serve-6', x: 9.2, z: 21.4, y: F, yaw: PI, does: 'hserve', path: [[9.2, 21.4], [10, -1.7]], look: man(RUST), first: true },
    { id: 'house-catulus-sweep-7', x: 4.8, z: 2.4, y: F, yaw: PI, does: 'sweep', path: [[4.8, 2.4], [4.8, -6.2]], look: man(WINE) },
  ] }
}

// ---------------------------------------------------------------- The rented house of Caelius. The party isn't quite over: three guests are left on the couches, and somebody brings them the last of the food.
places['house-caelius'] = { ...about('house-caelius'), list: () => [
  { id: 'house-caelius-dine-1', x: 2.95, z: -7.7, y: F + 0.65, yaw: -0.25, does: 'hdine', role: 'lie', bent: 0.9, stays: true, look: man(BLUE), first: true },
  { id: 'house-caelius-dine-2', x: -3.45, z: -7.4, y: F + 0.62, yaw: 0.2, does: 'hdine', role: 'sit', stays: true, with: 'house-caelius-dine-1', look: man(GOLD), first: true },
  { id: 'house-caelius-dine-3', x: -2.5, z: -7.4, y: F + 0.62, yaw: 0.3, does: 'hdine', role: 'sit', stays: true, with: 'house-caelius-dine-1', look: man(0xd98a7a), first: true },
  { id: 'house-caelius-serve-4', x: 2.6, z: -2.6, y: F, yaw: PI, does: 'hserve', path: [[2.6, -2.6], [-1, -5.6]], look: man(GREEN), first: true },
] }

// ---------------------------------------------------------------- The household at work in four more houses: one sweeps the great hall of Scaurus, and one does the washing in his yard.
routines.hscrub = { // the cloth goes up and down in the tub; then it is lifted out and wrung. on: the water's face
  stay: [600, 900], works: true,
  aim(q) { const u = (q.t + q.seed) % 10, out = pulse(u, 5.8, 6.6, 8.9, 9.7); return { out, rub: (1 - out) * sin(q.t * 6.5), wring: pulse(u, 6.7, 7.2, 8.3, 8.8) } },
  pose(q, o) {
    const { out, rub, wring } = routines.hscrub.aim(q), [x, y, z] = q.place.on[0], S = q.size
    o.lean = 0.62 - 0.42 * out + 0.05 * rub; o.hipL = -0.3; o.kneeL = 0.3; o.hipR = 0.12
    for (const s of [1, -1]) { const w = s * (0.13 + 0.09 * out); hand(o, s, between3({ x: x - w * cos(o.yaw), y: y + 0.06 + 0.07 * s * rub, z: z + w * sin(o.yaw) }, from(o, 0.46, w, o.y + (1.2 + 0.07 * s * wring * sin(q.t * 5)) * S, {}), out), S) }
    o.head = 0.3 * out * sin(q.t * 0.8)
  },
  prop(q, o, put) { const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), { out } = routines.hscrub.aim(q); put(out > 0.5 ? 'hroll' : 'hcloth', (r.x + l.x) / 2, (r.y + l.y) / 2 - 0.05, (r.z + l.z) / 2, o.yaw) },
}
goods.push((one) => {
  one('hroll', (m) => { for (let i = 0; i < 4; i++) m.box(-0.18 + 0.12 * i, 0.01 * (i % 2), 0, 0.13, 0.1, 0.1, 0.25 * (i % 2 ? 1 : -1), i % 2 ? 0.92 : 1, 0xf3e6c4) })
  one('hcloth', (m) => { m.box(0, 0, 0, 0.36, 0.09, 0.26, 0.2, 1, 0xf3e6c4); m.box(0.05, -0.05, 0.05, 0.42, 0.08, 0.2, -0.3, 0.9, 0xf3e6c4) })
})
places['house-scaurus'] = { ...about('house-scaurus'), list: () => [
  { id: 'house-scaurus-sweep-1', x: -4.4, z: 3.5, y: F, yaw: PI / 2, does: 'sweep', path: [[-4.4, 3.5], [4, 3.5]], look: man(GREEN), first: true },
  { id: 'house-scaurus-hscrub-2', x: 16.4, z: -3.72, y: F, yaw: PI, does: 'hscrub', stays: true, on: [[16.4, F + 0.78, -4.5]], look: gown(BLUE), first: true },
] }

// ---- Hortensius: one sweeps under the plane tree, one waters the laurel in its tub.
places['house-hortensius'] = { ...about('house-hortensius'), list: () => [
  { id: 'house-hortensius-sweep-1', x: 10.8, z: 16.7, y: F, yaw: PI / 2, does: 'sweep', path: [[10.8, 16.7], [13.8, 16.7]], look: man(RUST), first: true },
  { id: 'house-hortensius-hwater-2', x: 15.45, z: 17.35, y: F, yaw: 1.1, does: 'hwater', stays: true, look: man(GREEN), first: true },
] }

// ---- The House of the Griffins: a woman spins by the loom, and one cuts cabbage in the kitchen.
routines.hspin = { // the distaff in the crook of her left arm; the right hand twirls the spindle, it sinks, turning, and is wound up again
  stay: [600, 900], works: true,
  aim(q) { const u = (q.t + q.seed) % 7; return { twirl: pulse(u, 0, 0.3, 0.5, 0.9), drop: ease((u - 0.5) / 4) * (1 - ease((u - 5) / 1.4)), draw: 0.5 + 0.5 * sin(q.t * 2.4) } },
  pose(q, o) {
    const { twirl, drop, draw } = routines.hspin.aim(q), S = q.size, y = o.y
    o.hipL = -0.1; o.kneeL = 0.14; o.lean = 0.04
    hand(o, -1, from(o, 0.3, -0.2, y + 1.3 * S, {}), S)
    hand(o, 1, between3(from(o, 0.42, 0.12, y + (1.24 + 0.05 * draw) * S, {}), from(o, 0.44, 0.12, y + 0.98 * S, {}), twirl), S)
    o.head = 0.35 * sin(q.t * 0.4) * drop
  },
  prop(q, o, put) {
    const { drop } = routines.hspin.aim(q), S = q.size, l = handOf(o, -1, S), p = from(o, 0.45, 0.12, o.y, {}), y = o.y + mix(0.86, 0.34, drop)
    put('hdistaff', l.x, l.y, l.z, o.yaw, -0.15); put('hspindle', p.x, y, p.z, q.t * 9); put('hthread', p.x, o.y + 1.22 * S, p.z, 0, 0, o.y + 1.22 * S - y - 0.1)
  },
}
goods.push((one, { W, PALE }) => {
  one('hdistaff', (m) => { m.box(0, 0.08, 0, 0.025, 0.62, 0.025, 0, 1, W); m.lathe([[0.03, 0.22, 0, 0.9, 0xf6ecd4], [0.09, 0.32, 0, 1, 0xf6ecd4], [0.06, 0.46, 0, 1.05, 0xf6ecd4], [0, 0.52]], 7) })
  one('hspindle', (m) => { m.box(0, 0, 0, 0.018, 0.26, 0.018, 0, 1, PALE); m.lathe([[0.02, -0.02, 0, 1, 0xf6ecd4], [0.045, 0.03, 0, 1, 0xf6ecd4], [0, 0.09]], 6); m.box(0, -0.09, 0, 0.1, 0.03, 0.1, 0, 0.9, 0xb8623a) })
  one('hthread', (m) => m.box(0, -0.5, 0, 0.01, 1, 0.01, 0, 1.1, 0xf6ecd4))
})
places['house-griffins'] = { ...about('house-griffins'), list: () => [
  { id: 'house-griffins-hspin-1', x: -3, z: 9.9, y: F, yaw: 0.9, does: 'hspin', stays: true, look: gown(WINE), first: true },
  { id: 'house-griffins-hchop-2', x: -7.4, z: 5.6, y: F, yaw: 0, does: 'hchop', stays: true, desk: F + 0.9, look: man(RUST), first: true },
] }

// ---- Quintus Cicero: one sweeps the new hall, one wipes the table with the plans.
routines.hwipe = { // round and round with a cloth, a breath on it, and on. on: the table's top, its far edge is out of reach
  stay: [600, 900], works: true,
  aim(q) { const u = (q.t + q.seed) % 9, stop = pulse(u, 6.6, 7.1, 8.2, 8.8), [x, y, z] = q.place.on[0], a = q.t * 4.2, slow = 0.34 * sin(q.t * 0.5), c = cos(q.place.yaw), s = sin(q.place.yaw), i = slow + 0.13 * sin(a), j = 0.1 * cos(a); return { stop, p: { x: x + i * c + j * s, y, z: z - i * s + j * c } } },
  pose(q, o) {
    const { stop, p } = routines.hwipe.aim(q), S = q.size
    o.lean = 0.42 - 0.26 * stop; o.hipL = -0.2; o.kneeL = 0.18; o.hipR = 0.1
    hand(o, 1, between3({ ...p, y: p.y + 0.06 }, from(o, 0.36, 0.22, o.y + 1.15 * S, {}), stop), S); hand(o, -1, from(o, 0.4, -0.34, q.place.on[0][1] + 0.05, {}), S)
    o.head = 0.4 * stop * sin(q.t * 1.2)
  },
  prop(q, o, put) { const h = handOf(o, 1, q.size); put('hrag', h.x, h.y - 0.03, h.z, o.yaw) },
}
goods.push((one) => one('hrag', (m) => m.box(0, 0, 0.02, 0.2, 0.035, 0.18, 0.3, 1, 0xf3e6c4)))
places['house-quintus'] = { ...about('house-quintus'), list: () => [
  { id: 'house-quintus-sweep-1', x: -2.8, z: 9.5, y: F, yaw: PI / 2, does: 'sweep', path: [[-2.8, 9.5], [2.7, 9.5]], look: man(GOLD), first: true },
  { id: 'house-quintus-hwipe-2', x: 3.6, z: 5.9, y: F, yaw: PI / 2, does: 'hwipe', stays: true, on: [[4.3, F + 0.93, 5.9]], look: man(BLUE), first: true },
] }

// ---------------------------------------------------------------- The gardens. It is January: nothing is picked and little is in flower. One prunes, one waters what stays green. They took the place of the still
// figures of the gardens' own tables; where such a one stood (that spot stays closed) there is now his basket or his water. [x, z, yaw, [where the old one stood]]
const TEND = {
  lucullus: { hprune: [-13.6, 16, 0, [-13, 14]], hwater: [-10, 9.6, 0, [-12, 9.4]] },
  sallust: { hprune: [-38.75, 19, PI, [-40, 20]], hwater: [13, 3.4, -PI / 2, [12, 5]] },
  maecenas: { hprune: [16, 22.6, PI, [14, 24.6]], hwater: [-25.2, 10.6, PI, [-16, 11]] },
  hortipompey: { hprune: [-19, 18, PI, [-20, 16]] },
  agrippina: { hprune: [15.2, -9.8, PI, [13, -10]], hwater: [36.8, -0.6, PI, [40, -1.4]] },
  domitia: { hprune: [26, -2.8, PI, [28, 3.2]] },
  pallas: { hprune: [-15, 12, PI / 2, [-14, 14]], hwater: [21, 10.4, 0, [21.5, 3.6]] },
  westvilla: { hprune: [-12, 14.4, -PI / 2, [-10.6, 12.2]], hwater: [16, 13.4, 0, [13.8, 6.6]] },
  westgardens: { hprune: [-6, 7.6, PI, [-4.6, 5.4]] },
}
for (const [id, who] of Object.entries(TEND)) {
  const o = great[id]
  if (!o?.laid) continue // (a garden that is switched off in gardens.js)
  places[id] = { ...about(id, { walks: true, up: 0.06 }), list: () => Object.entries(who).map(([does, [x, z, yaw, basket]], i) => ({ id: `${id}-${does}-${i + 1}`, x, z, y: o.height(x, z) + 0.06, yaw, does, stays: true, basket, look: man([GREEN, RUST, BLUE, GOLD, WINE][(id.length + 2 * i) % 5]), first: true })) }
  const l = o.laid.pieces
  for (let i = l.length - 1; i >= 0; i--) if (l[i].k === 'gardener' || l[i].k === 'waterer') l.splice(i, 1)
}
export const BED = { z: 10.6, x: [13, 16, 19], stand: 9.6 } // in the garden of Lucullus: the plants that Lucius waters
