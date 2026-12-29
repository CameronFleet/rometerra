// The people of the workshops: see living.js, which takes these in. The olive press outside the eastern walls, the fullery on the
// Viminal, the potters' kiln across the Tiber and the two kilns on the Esquiline. Their yards: shop-yards.js.
import { tools } from '../people/routines.js'
import { MILL } from '../buildings/shop-yards.js'
const { clamp, ease, mix, wrap, hash, arms, seated, hand, from, between3, along, stride, handOf } = tools
const { sin, cos, abs, min, max, hypot, atan2, PI, floor } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more })
const FLOOR = 0.06 // the yards' own ground lies this much over the street (kit-farms.js `plot`)

// ---- The olive mill: two men on one bar, half a turn apart, and always on the move.
const BAR = 1.34, ROUND = 2.12, LEAD = 0.27, PUSH = 0.34 // height of the bar; how far from the middle they walk; how far (radians) behind it; radians a second
const ringed = (r, a, p = {}) => { p.x = MILL.x + r * sin(a); p.z = MILL.z + r * cos(a); return p }
const START = 1.1 // the angle of the bar's first end to begin with
const pushers = [0, 1].map((k) => { const p = ringed(ROUND, START + k * PI - LEAD); return { id: 'eastpress-mill-' + (k + 1), ...p, y: FLOOR, yaw: START + k * PI - LEAD + PI / 2, does: 'mill', stays: true, with: `eastpress-mill-${2 - k}`, look: man([RUST, GREEN][k]), first: true } })
const eastpress = () => [
  ...pushers,
  ...[-6.6, 6.6].map((x, i) => ({ id: 'eastpress-press-' + (3 + i), x, z: 8.35, y: FLOOR, yaw: PI, does: 'press', stays: true, on: [[x, 0.91, 7.3]], look: man([BLUE, WINE][i]), first: !i })),
  { id: 'eastpress-carry-5', x: -3.6, z: 7.6, y: FLOOR, yaw: 0, does: 'carry', load: 'basket', path: [[-3.6, 7.6], [-3.8, 0.4], [-1, -0.9]], look: man(GOLD) },
]

// ---- The fullery: two tubs of three are trodden (the third is free for Lucius), one man rinses in the last basin, one carries.
export const TUBS = [-10.2, -7.3, -4.4], TUB = { z: 2.2, foot: 0.34, water: 0.69 } // where a foot stands in them, and the water's face
const northviminal = () => [
  ...[0, 1].map((i) => ({ id: 'northviminal-tread-' + (1 + i), x: TUBS[i], z: TUB.z - 0.05, y: TUB.foot, yaw: 0.12 * (1 - 2 * i), does: 'tread', stays: true, look: man([RUST, BLUE][i]), first: true })),
  { id: 'northviminal-rinse-3', x: 9.3, z: 4.36, y: FLOOR, yaw: PI, does: 'rinse', stays: true, water: 0.72, look: man(GREEN), first: true },
  { id: 'northviminal-carry-4', x: -8, z: 5.6, y: FLOOR, yaw: PI / 2, does: 'carry', load: 'basket', path: [[-8, 5.6], [0, 5.2], [3.4, 5.4], [7.6, 8.2]], look: man(GOLD) },
  { id: 'northviminal-sweep-5', x: -9, z: 7.6, y: FLOOR, yaw: PI / 2, does: 'sweep', path: [[-9, 7.6], [-6, 7.6]], look: man(WINE) },
]

// ---- The kilns. mouth: the middle of a fire's opening [x, z]; pile: where the stoker's logs lie.
export const MOUTH = [6.2, 3.95]
const stoker = (id, mouth, side, c) => ({ id, x: mouth[0] + side * 0.95, z: mouth[1] + 1.5, y: FLOOR, yaw: PI - side * 0.5, does: 'fire', stays: true, mouth, pile: [mouth[0] + side * 1.95, mouth[1] + 1.35], look: man(c), first: true })
const westkiln = () => [
  { id: 'westkiln-pot-1', x: -7.4, z: 0.62, y: 0.46, yaw: 0, does: 'pot', stays: true, look: man(RUST), first: true },
  stoker('westkiln-fire-2', MOUTH, 1, BLUE),
  { id: 'westkiln-carry-3', x: -1.5, z: 3.6, y: FLOOR, yaw: 0, does: 'carry', load: 'basket', path: [[-1.5, 3.6], [-1.5, 8.4], [4, 8.6]], look: man(GREEN) },
]
const eastkilns = () => [stoker('eastkilns-fire-1', [4.2, 1.65], 1, GREEN), stoker('eastkilns-fire-2', [10.1, 1.65], -1, RED)]

export const places = { eastpress: { list: eastpress, laid: FLOOR }, northviminal: { list: northviminal, laid: FLOOR }, westkiln: { list: westkiln, laid: FLOOR }, eastkilns: { list: eastkilns, laid: FLOOR } }

export const routines = {
  mill: { // g.a: the angle of the bar's first end. join(g, a) makes room for Lucius at the end nearest to a: he waits for guest.free,
    // goes to spot(g, k), and sets guest.on once his hands are on it. quit(g): the man takes his place again.
    stay: [600, 900], group: 2, most: 2, always: true,
    start(g) { g.a = START; g.v = PUSH; g.phase = 0; g.guest = null; g.off = [0, 0]; g.rest = [null, null]; g.him = null },
    join(g, a) {
      if (g.guest) return g.guest
      const k = abs(wrap(g.a - LEAD - a)) < PI / 2 ? 0 : 1, at = g.a + k * PI - LEAD
      g.rest[k] = { a: at - 0.55, r: 3.55 } // (he steps out backwards, clear of the bar)
      return (g.guest = { k, on: false, get free() { return g.off[k] > 0.7 && g.v < 0.03 } })
    },
    quit(g) { g.guest = null },
    spot(g, k, lead = LEAD) { const a = g.a + k * PI - lead; return { ...ringed(ROUND, a), yaw: a + PI / 2, a } },
    step(g, dt, him) {
      const G = g.guest, whole = [0, 1].every((k) => (G?.k === k ? G.on : g.off[k] <= 0))
      g.him = him
      g.v += clamp((whole ? PUSH : 0) - g.v, -0.7 * dt, 0.25 * dt)
      g.a = wrap(g.a + g.v * dt); g.phase += ((g.v * ROUND * dt) / 0.72) * PI
      for (const [k, m] of g.members.entries()) {
        const end = g.a + k * PI - LEAD, off = G?.k === k
        m.gait = 0
        if (off) { if (g.off[k] < 1) (g.off[k] = min(1, g.off[k] + dt / 1.5)), (m.gait = g.v < 0.05 ? 0.8 : 0) } // away from the bar
        else if (g.off[k] > 0) { // back to it: round the ring, then in
          const r = g.rest[k], d = wrap(end - r.a)
          if (abs(d) > 0.03) { const s = min(abs(d), (1.1 / r.r) * dt) * (d < 0 ? -1 : 1), n = ringed(r.r, r.a + s); if (him && hypot(n.x - him.x, n.z - him.z) < 0.7 && (r.held = (r.held || 0) + dt) < 4) { m.gait = 0 } else { r.a += s; m.gait = 1; m.turn = s < 0 ? -PI / 2 : PI / 2 } }
          else if (g.v < 0.05) (g.off[k] = max(0, g.off[k] - dt / 1.5)), (m.gait = 0.8), (r.a = end), (m.turn = PI)
        }
        const o = ease(g.off[k]), r = g.rest[k], p = r ? ringed(mix(ROUND, r.r, o), end + wrap(r.a - end) * o) : ringed(ROUND, end)
        m.x = p.x; m.z = p.z
        const to = o <= 0 ? end + PI / 2 : m.gait && !off ? r.a + m.turn : atan2(MILL.x - m.x, MILL.z - m.z)
        m.yaw = o <= 0.02 ? end + PI / 2 : m.yaw + wrap(to - m.yaw) * min(1, dt * 6)
        m.phase += ((m.gait * 1.1 * dt) / 0.72) * PI
      }
    },
    pose(q, o, g) {
      const k = g.members.indexOf(q), off = g.off[k], S = q.size, him = g.him
      const d = him ? hypot(him.x - q.x, him.z - q.z) : 9, eye = d < 2.8 ? ease(sin(g.t * 0.9 + k * 3) * 3 - 0.6) * clamp(wrap(atan2(him.x - q.x, him.z - q.z) - o.yaw), -1.2, 1.2) : 0
      if (off > 0) { // aside: a hand over his brow, then on his hips
        if (q.gait) stride(o, q.phase, q.gait)
        else { arms(o, -0.35, -1.35, 0.42); o.lean = 0.03 * sin(q.t * 1.6); if (g.off[k] >= 1 && sin(q.t * 0.7) > 0.55) (o.armR = -2.2), (o.elbR = -1.9), (o.outR = -0.2) }
        o.head = eye
        return
      }
      const go = min(1, g.v / PUSH), a = g.a + k * PI
      stride(o, g.phase + k * 1.3, 0.85 * go)
      o.lean = 0.2 + 0.2 * go; o.hipR -= 0.12 * go; o.hipL -= 0.12 * go; o.y -= 0.03 * go
      for (const [s, r] of [[1, 2.4], [-1, 1.86]]) { const p = ringed(r, a - 0.03); p.y = BAR + 0.03; hand(o, s, p, S) }
      o.head = eye || 0.12 * sin(g.phase * 0.5 + k)
    },
    props(g, put) {
      put('millbar', MILL.x, BAR, MILL.z, g.a, 0)
      for (const s of [0, PI]) put('millstone', MILL.x + 0.86 * sin(g.a + s), 1.215, MILL.z + 0.86 * cos(g.a + s), g.a + s, 0, 1, (s ? 1 : -1) * g.a * 1.4)
    },
  },
  press: { // one man at the drum of the press: the handspike over from the top, out, and in again
    stay: [60, 200], works: true,
    group1: (q) => ({ t: q.t, members: [q] }),
    pose(q, o) { windlass().pose(q, o, routines.press.group1(q)) },
    prop(q, o, put) {
      const { a, out } = windlass().at(q, routines.press.group1(q)), [x, y, z] = q.place.on[0]
      put('bar', x - sin(o.yaw) * out * cos(a), y + out * sin(a), z - cos(o.yaw) * out * cos(a), o.yaw + PI, -a)
    },
  },
  tread: { // knee up, knee down, round and round on the cloth; then he takes it out of the water, wrings it, and in again
    stay: [600, 900], works: true, T: 17,
    aim(q) { const u = (q.t + q.seed) % 17, bend = ease((u - 11) / 0.7) * (1 - ease((u - 12) / 0.7)) + ease((u - 15.2) / 0.6) * (1 - ease((u - 16.2) / 0.7)); return { bend, up: ease((u - 11.9) / 0.6) * (1 - ease((u - 15.4) / 0.5)), go: 1 - ease((u - 10.7) / 0.5) + ease((u - 16.4) / 0.6), held: u > 11.7 && u < 15.8, twist: sin(PI * clamp((u - 12.7) / 2.6)) } },
    pose(q, o) {
      const { bend, up, go, twist } = routines.tread.aim(q), S = q.size, a = q.t * 5.2 + q.seed, b = sin(a) * go
      o.yaw += 0.5 * sin(q.t * 0.33 + q.seed) * go
      o.hipR = -0.95 * max(0, b) - 0.06; o.kneeR = 1.35 * max(0, b) + 0.08; o.hipL = -0.95 * max(0, -b) - 0.06; o.kneeL = 1.35 * max(0, -b) + 0.08
      o.y += 0.02 * abs(b) - 0.16 * bend; o.X += 0.05 * b * cos(o.yaw); o.Z -= 0.05 * b * sin(o.yaw)
      o.lean = 0.12 + 0.05 * abs(b) + 0.85 * bend - 0.1 * up
      if (bend) (o.hipR -= 0.55 * bend), (o.hipL -= 0.55 * bend), (o.kneeR += 0.8 * bend), (o.kneeL += 0.8 * bend)
      arms(o, -0.25, -0.5, 0.75); o.armR += 0.35 * b; o.armL -= 0.35 * b // (for balance)
      const k = max(bend, up)
      if (k > 0.01) {
        const low = { armR: o.armR, armL: o.armL, elbR: o.elbR, elbL: o.elbL, outR: o.outR, outL: o.outL }
        for (const s of [1, -1]) hand(o, s, from(o, mix(0.5, 0.46, up), s * mix(0.2, 0.3 - 0.06 * twist, up), mix(0.78, q.place.y + (1.12 + s * 0.1 * sin(q.t * 5) * twist) * S, up)), S)
        for (const l in low) o[l] = mix(low[l], o[l], ease(k * 2))
      }
      o.head = 0.35 * sin(q.t * 0.5 + q.seed) * go
    },
    prop(q, o, put) {
      const { held } = routines.tread.aim(q), b = sin(q.t * 5.2 + q.seed), { x, z } = q.place
      if (!held) for (const s of [1, -1]) put('wad', x + s * 0.24, TUB.water - 0.05 + 0.05 * s * b, z + 0.2 * s, 0.4 + s + 0.05 * b, 0, 1)
      else { const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size); along(put, 'wrung', r, l, 0, 1); }
    },
  },
  rinse: { // at the basin: to and fro through the water, up to drip, and in again
    stay: [600, 900], works: true,
    aim(q, o) { const u = q.t % 9, up = ease((u - 6) / 0.7) * (1 - ease((u - 8) / 0.7)), a = q.t * 2.4; return { up, x: 0.26 * sin(a) * (1 - up), y: mix(q.place.water + 0.08 + 0.05 * cos(2 * a), 1.42, up), ahead: mix(0.86, 0.62, up), a } },
    pose(q, o) {
      const { up, x, y, ahead } = routines.rinse.aim(q)
      o.lean = mix(0.78, 0.12, up) + 0.04 * sin(q.t * 2.4); o.hipL = -0.3 * (1 - up); o.kneeL = 0.3 * (1 - up); o.hipR = 0.1
      for (const s of [1, -1]) hand(o, s, from(o, ahead, x + s * 0.26, y), q.size)
    },
    prop(q, o, put) {
      const { up } = routines.rinse.aim(q), r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), x = (r.x + l.x) / 2, y = (r.y + l.y) / 2, z = (r.z + l.z) / 2
      put('sheet', x, y, z, o.yaw, -1.45 * (1 - up)) // (hanging from his hands, or out on the water)
    },
  },
  pot: { // the wheel set going with a stick, the clay drawn up between his hands, a look at it, and the jug set down beside him
    stay: [600, 900], works: true, T: 21, HEAD: 0.93, // (height of the wheel's head)
    aim(q, o) {
      const u = q.t % 21, spin = ease(u / 0.5) * (1 - ease((u - 2.4) / 0.5)), grow = clamp((u - 3) / 11), off = ease((u - 16.4) / 1.4) * (1 - ease((u - 18.4) / 1.4)), look = ease((u - 14.2) / 0.5) * (1 - ease((u - 15.8) / 0.5))
      const head = from(o, 0.8, 0, 0.93, {}), side = from(o, 0.35, 0.72, FLOOR, {}), h = 0.06 + 0.36 * grow
      return { u, spin, grow, off, look, head, side, h, at: between3(head, side, off), fresh: u > 18.2 || u < 14 }
    },
    pose(q, o) {
      const S = q.size, i = routines.pot.aim(q, { ...o }), { u, spin, grow, off, look } = i
      seated(o); o.hipR = o.hipL = -1.42; o.kneeR = o.kneeL = 2.25; o.outR = o.outL = 0.1
      o.lean = 0.42 - 0.5 * look + 0.5 * off
      const a = -u * 6.5, r = 0.15 + 0.13 * sin(PI * min(1, grow * 1.4)), up = i.at.y + (off > 0.01 ? 0.22 : 0.05 + i.h * (0.45 + 0.45 * sin(q.t * 1.3)))
      const w = off > 0.01 ? 0.2 : r + 0.04
      for (const s of [1, -1]) {
        const p = from({ X: i.at.x, Z: i.at.z, yaw: o.yaw }, -0.06, s * w, up, {})
        if (s > 0 && spin) Object.assign(p, between3(p, from(o, 0.55 + 0.1 * sin(a), 0.42 + 0.1 * cos(a), 1.12, {}), spin))
        if (look) Object.assign(p, between3(p, from(o, 0.45, s * 0.3, 0.95, {}), look))
        hand(o, s, p, S)
      }
      o.head = 0.25 * look * sin(q.t * 1.4) - 0.5 * off
    },
    prop(q, o, put) {
      const at = { ...o, X: q.place.x, Z: q.place.z, yaw: q.place.yaw }, i = routines.pot.aim(q, at), turn = q.t * 9 * (1 - i.off)
      put('pottersstool', q.place.x, FLOOR, q.place.z, 0)
      const done = floor(q.t / 21) % 4
      for (let n = 0; n < done; n++) { const p = from(at, 0.05 - 0.02 * n, 1.25 + 0.42 * n, FLOOR); put('jug', p.x, p.y, p.z, n, 0, 1) }
      if (i.u < 18.4) put(i.grow < 0.3 ? 'clay' : i.grow < 0.7 ? 'bowl' : 'jug', i.at.x, i.at.y, i.at.z, turn, 0, i.grow < 0.3 ? 1 : i.grow < 0.7 ? 0.75 + 0.6 * (i.grow - 0.3) : 0.72 + 0.93 * (i.grow - 0.7))
      else put('clay', i.head.x, i.head.y, i.head.z, 0)
      if (i.spin > 0.05) { const a = -i.u * 6.5, r = handOf(o, 1, q.size); along(put, 'stick', r, { x: i.head.x + 0.33 * cos(a), y: 0.93, z: i.head.z + 0.33 * sin(a) }) }
    },
  },
  fire: { // three logs from the pile into the kiln, one by one, then the long rake through the embers
    stay: [600, 900], works: true, LOG: 2.8, T: 14.4,
    aim(q) {
      const L = 2.8, u = (q.t + q.seed) % 14.4, i = floor(u / L), v = i < 3 ? u - i * L : 0, down = i < 3 ? ease(v / 0.6) * (1 - ease((v - 0.75) / 0.6)) : 0, back = i < 3 ? ease((v - 1.3) / 0.35) * (1 - ease((v - 1.75) / 0.2)) : 0, cast = i < 3 ? ease((v - 1.75) / 0.2) * (1 - ease((v - 2.2) / 0.5)) : 0
      return { u, i, v, down, back, cast, held: i < 3 && v > 0.65 && v < 1.9, fly: i < 3 ? clamp((v - 1.9) / 0.35) : 0, rake: ease((u - 8.6) / 0.6) * (1 - ease((u - 13.7) / 0.6)), push: 0.5 + 0.5 * sin((u - 8.6) * 2.4), left: 3 - i - (i < 3 && v > 0.65 ? 1 : 0) }
    },
    pose(q, o) {
      const { v, i, down, back, cast, rake, push } = routines.fire.aim(q), S = q.size, { mouth, pile } = q.place
      const at = atan2(mouth[0] - o.X, mouth[1] - o.Z), to = atan2(pile[0] - o.X, pile[1] - o.Z)
      o.yaw = at + wrap(to - at) * ease(i < 3 ? clamp(v / 0.5) * (1 - clamp((v - 0.9) / 0.5)) : 0) * 0.85
      o.lean = 0.1 + 0.85 * down - 0.15 * back + 0.45 * cast + rake * (0.28 + 0.2 * push)
      o.hipL = -0.12 - 0.75 * down - 0.45 * cast - rake * 0.45; o.kneeL = 0.12 + 1.15 * down + 0.45 * cast + rake * 0.5; o.hipR = 0.12 - 0.75 * down + 0.15 * cast; o.kneeR = 0.05 + 1.15 * down + 0.1 * rake; o.y -= 0.2 * down + 0.05 * rake + 0.04 * cast
      const k = mix(mix(0.42, 0.55, down), 0.78, cast) - 0.22 * back, y = o.y + mix(mix(mix(1.0, 0.42, down), 0.95, back), 1.0, cast) * S
      for (const s of [1, -1]) hand(o, s, from(o, k, s * 0.24 + 0.12 * back, y), S)
      if (rake > 0) {
        const l = { armR: o.armR, armL: o.armL, elbR: o.elbR, elbL: o.elbL, outR: o.outR, outL: o.outL }, r = routines.fire.pole(q, o, push)
        hand(o, 1, r.b, S); hand(o, -1, r.f, S)
        for (const n in l) o[n] = mix(l[n], o[n], rake)
      }
    },
    pole(q, o, push) { const { mouth } = q.place, b = from(o, 0.02 + 0.26 * push, 0.16, o.y + 0.98 * q.size, {}), tip = { x: mouth[0], y: 0.3, z: mouth[1] + 0.35 - 0.75 * push }, l = hypot(tip.x - b.x, tip.y - b.y, tip.z - b.z); return { b, f: between3(b, tip, 0.42 / l), tip } },
    prop(q, o, put) {
      const { held, fly, rake, push, left, i, v } = routines.fire.aim(q), { mouth, pile } = q.place, r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), m = between3(r, l, 0.5)
      for (let n = 0; n < 4 + left; n++) put('log', pile[0] - 0.24 + 0.24 * (n % 3) + (n > 2 ? 0.12 : 0), FLOOR + 0.1 + 0.18 * floor(n / 3), pile[1], 0.06 * (n % 3 - 1))
      if (held) put('log', m.x, m.y, m.z, o.yaw + PI / 2, 0)
      else if (fly > 0 && fly < 1) { const p = from(o, 0.85, 0, o.y + 0.95), k = fly; put('log', mix(p.x, mouth[0], k), mix(p.y, 0.45, k * k) + 0.12 * sin(PI * k), mix(p.z, mouth[1] - 0.3, k), o.yaw + PI / 2 - 1.2 * k, 0) }
      if (rake > 0.5) { const { b, tip } = routines.fire.pole(q, o, push); along(put, 'rake', r, tip, -0.25); void b }
      else put('rake', mouth[0] + (q.place.x > mouth[0] ? 1.02 : -1.02), 1.35, mouth[1] + 0.12, 0, 1.45) // (it leans on the wall)
      flames(put, mouth, q.t, 0.75 + (i < 3 && v > 2.2 ? 0.35 * (1 - (v - 2.2) / 0.6) : 0) + 0.12 * (i < 3 ? i : 3))
    },
  },
}
// The fire in a kiln's mouth, hot from 0 to 2.
export const flames = (put, [x, z], t, hot) => { for (let i = 0; i < 4; i++) { const u = x - 0.42 + 0.28 * i; put('flame', u, FLOOR, z + 0.06 + 0.06 * (i % 2), 0.4 * sin(t * 3 + i * 2), 0.1 * sin(t * 7 + i), hot * (0.75 + 0.25 * sin(t * (6 + i) + i * 2)) * (i % 3 ? 1.1 : 0.7)) } }
let W = null
const windlass = () => (W ||= tools.ROUTINES.windlass)

// ---- What they hold and work on. Lying things: their middle at the origin; long ones along z.
export const things = (one, { W: OAK, PALE, IRON }) => {
  const STONE = 0xe4d3ab, SHADE = 0xc7b189
  one('millbar', (m) => m.box(0, 0, 0, 0.15, 0.15, 5.25, 0, 1, OAK))
  one('millstone', (m) => { // a round stone, flat to the outside, bulging to the middle; its axle along z, outside: +z
    const N = 9, R = [[0.03, -0.28], [0.5, -0.2], [0.63, 0], [0.63, 0.15], [0, 0.17]], p = ([r, z], i) => [sin((i * 2 * PI) / N) * r, cos((i * 2 * PI) / N) * r, z]
    for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < N; i++) { const a = p(R[k], i), b = p(R[k], i + 1), c = p(R[k + 1], i + 1), d = p(R[k + 1], i), hue = i % 3 ? STONE : SHADE; m.tri(a, d, b, 0, 1, hue); if (R[k + 1][0]) m.tri(b, d, c, 0, 1, hue) }
  })
  one('olives', (m) => { m.lathe([[0.3, 0, 0, 0.9, 0x4a4a2c], [0.24, 0.13, 0, 1, 0x6b6a34], [0, 0.2]], 6); for (let i = 0; i < 5; i++) m.box(0.2 * sin(i * 2.4), 0.13, 0.2 * cos(i * 2.4), 0.09, 0.09, 0.11, 0, 1, i % 2 ? 0x7f8c3a : 0x3d3540) })
  const WHITE = 0xfffaf0, FOLD = 0xe6dcc4
  one('wad', (m) => { m.lathe([[0.22, -0.08, 0, 0.92, FOLD], [0.3, 0, 0, 1, WHITE], [0.16, 0.12, 0, 1, FOLD], [0, 0.14]], 6, { sz: 0.8 }); m.box(0.12, 0.08, 0.06, 0.2, 0.09, 0.12, 0, 1, WHITE) })
  one('grimy', (m) => { m.lathe([[0.22, -0.08, 0, 0.85, 0xa08a62], [0.3, 0, 0, 1, 0xb59d72], [0.16, 0.12, 0, 1, 0xa08a62], [0, 0.14]], 6, { sz: 0.8 }); m.box(0.12, 0.08, 0.06, 0.2, 0.09, 0.12, 0, 1, 0xc0a97d) })
  one('wrung', (m) => { for (let i = 0; i < 5; i++) m.box(0, 0, 0.05 + i * 0.115, i % 2 ? 0.11 : 0.15, i % 2 ? 0.15 : 0.11, 0.12, 0, 1, i % 2 ? FOLD : WHITE); m.quad([-0.07, 0, 0], [0.07, 0, 0], [0.12, -0.4, -0.06], [-0.1, -0.36, -0.06], 0, 1, WHITE); m.quad([-0.07, 0, 0.6], [0.07, 0, 0.6], [0.1, -0.34, 0.66], [-0.12, -0.4, 0.66], 0, 1, WHITE) }) // (from one hand, at the origin, to the other)
  one('sheet', (m) => { for (let i = 0; i < 3; i++) { const x = -0.33 + i * 0.22, y = 0.03 * (i % 2); m.quad([x, -0.72 - y, 0.03 * i], [x + 0.22, -0.72 + y, 0.03], [x + 0.22, 0.03, 0], [x, 0.03, 0], 0, 1, i % 2 ? FOLD : WHITE) } }) // (hangs from its upper edge)
  const CLAY = 0x9a6a4c, WET = 0x87583d
  one('clay', (m) => m.lathe([[0.15, 0, 0, 1, CLAY], [0.17, 0.08, 0, 1, WET], [0.09, 0.16, 0, 1, CLAY], [0, 0.17]], 7))
  one('bowl', (m) => { m.lathe([[0.13, 0, 0, 1, CLAY], [0.24, 0.13, 0, 1, WET], [0.23, 0.24, 0, 1, CLAY], [0.19, 0.24, 0, 0.6, WET], [0, 0.12]], 7) })
  one('jug', (m) => { m.lathe([[0.13, 0, 0, 1, CLAY], [0.24, 0.17, 0, 1, WET], [0.2, 0.31, 0, 1, CLAY], [0.11, 0.38, 0, 1, WET], [0.15, 0.45, 0, 0.5, WET], [0, 0.4]], 7) })
  one('stick', (m) => m.box(0, 0, 0.2, 0.045, 0.045, 0.5, 0, 1, PALE))
  one('pottersstool', (m) => { m.box(0, 0.36, 0, 0.5, 0.08, 0.42, 0, 1, PALE); for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(x * 0.19, 0.17, z * 0.15, 0.06, 0.34, 0.06, 0, 0.85, OAK) })
  one('log', (m) => { m.box(0, 0, 0, 0.17, 0.17, 0.85, 0, 1, 0x9a6a44); for (const s of [-1, 1]) m.box(0, 0, s * 0.43, 0.13, 0.13, 0.02, 0, 1, 0xdcb27a) })
  one('rake', (m) => { m.box(0, 0, 1, 0.055, 0.055, 2.3, 0, 1, PALE); m.box(0, -0.05, 2.13, 0.3, 0.14, 0.05, 0, 1, IRON) })
  one('flame', (m) => { m.lathe([[0.12, 0, 0, 1, 0xff5a1c], [0.17, 0.2, 0, 1.2, 0xff9a2c], [0, 0.72]], 4); m.lathe([[0.07, 0.02, 0, 1.3, 0xffe27a], [0.09, 0.14, 0, 1.3, 0xffd45a], [0, 0.42]], 4, { z: 0.07 }) })
}
