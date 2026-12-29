// The people of the porticoes: Salt, Livia, Octavius, Philippus, Minucius: see living.js, which takes these in. Pure, but for `things`.
// Each portico is a part of its own below: its places, its routines and its things; none needs another, only the common part before them.
import { tools, SHOW, SONG } from '../people/routines.js'
const { ease, mix, wrap, clamp, seated, hand, from, between3, along, stride, idle, handOf, ROUTINES } = tools
const { sin, cos, abs, min, max, hypot, atan2, PI, floor } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more }), gown = (c = WOOL, more) => ({ dress: 'long', c, ...more })
const FLOOR = 0.16 // the paving of the four courts
const pulse = (u, a, b, c, d) => ease((u - a) / (b - a)) * (1 - ease((u - c) / (d - c))) // up from a to b, down from c to d
const toward = (o, p) => atan2(p[0] - o.X, p[2] - o.Z)
export const places = {}, routines = {}
const goods = [] // what each portico adds to `things`
export const things = (one, hues) => { for (const f of goods) f(one, hues) }

// A sack on a man's shoulder, on his right: he holds it with that hand.
const shouldered = (o, S, put) => { const p = from(o, 0.02, 0.42, o.y + 1.68 * S, {}); put('sack', p.x, p.y, p.z, o.yaw, 0.06, 0.8) }
const holdUp = (o, S) => { hand(o, 1, from(o, 0.3, 0.44, o.y + 1.62 * S, {}), S); o.lean = 0.07; o.outL = 0.16 }

// ---- What more than one portico needs: sacks, and men who fill them with a shovel. on: where the shovel goes in, and the mouth of the sack;
// stuff: 'salt' or 'corn'.
const ROD = 1.3 // a shovel, from the upper hand to the edge of its blade
Object.assign(routines, {
  shovel: { // into the heap, up, round to the sack, over with it, and back. The long way of the shovel: from his upper hand to its edge
    stay: [600, 900], works: true, T: 4.4,
    aim(q) {
      const u = (q.t + q.seed) % 4.4, low = 1 - ease((u - 0.75) / 0.6) + ease((u - 3.6) / 0.7), turn = pulse(u, 1.1, 1.9, 2.6, 3.4), tip = pulse(u, 1.95, 2.3, 2.6, 2.95), thrust = pulse(u, 0.25, 0.6, 0.75, 1.2)
      return { u, low: clamp(low), turn, tip, thrust, full: u > 0.7 && u < 2.25, fall: clamp((u - 2.2) / 0.35) }
    },
    rod(q, o) { // its two ends, once he stands and has turned
      const { low, tip, thrust } = routines.shovel.aim(q), y = q.place.y, a = from(o, mix(-0.02, 0.0, low) + 0.12 * thrust, 0.27, y + mix(mix(1.02, 1.24, tip), 1.0, low), {}), far = mix(1.2, 0.98, low), h = mix(mix(1.12, 1.2, tip), 0.24, low), b = from(o, far + 0.14 * thrust, 0.05, y + h, {})
      return { a, b: between3(a, b, ROD / hypot(b.x - a.x, b.y - a.y, b.z - a.z)) }
    },
    pose(q, o) {
      const { low, turn, thrust, tip } = routines.shovel.aim(q), [dig, sack] = q.place.on, S = q.size
      o.yaw = toward(o, dig) + wrap(toward(o, sack) - toward(o, dig)) * turn
      o.lean = 0.1 + 0.36 * low + 0.12 * thrust + 0.06 * tip
      o.hipL = -0.18 - 0.42 * low - 0.15 * thrust; o.kneeL = 0.2 + 0.5 * low; o.hipR = 0.16 - 0.05 * low; o.kneeR = 0.08 + 0.2 * low; o.y -= 0.07 * low
      const { a, b } = routines.shovel.rod(q, o)
      hand(o, 1, a, S); hand(o, -1, between3(a, b, 0.42), S)
      o.head = 0.1 * turn
    },
    prop(q, o, put) {
      const { tip, full, fall } = routines.shovel.aim(q), { a, b } = routines.shovel.rod(q, o), dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz), kind = q.place.stuff || 'salt'
      put('shovel', a.x, a.y, a.z, atan2(dx, dz), -atan2(b.y - a.y, l), 1, -1.9 * tip)
      const p = between3(a, b, 0.88)
      if (full) put(kind + 'lump', p.x, p.y + 0.05, p.z, o.yaw, 0, 1)
      else if (fall > 0 && fall < 1) { const s = q.place.on[1]; put(kind + 'lump', mix(p.x, s[0], fall), mix(p.y, s[1] - 0.15, fall * fall), mix(p.z, s[2], fall), o.yaw, 0, 1 - 0.55 * fall) }
    },
  },
  hold: { // he holds the sack open, and shakes it down now and then. role 'mine': the sack that Lucius fills (lend-walks.js)
    stay: [600, 900], works: true,
    pose(q, o) {
      const [x, y, z] = q.place.on[0], u = (q.t + q.seed) % 7.5, k = pulse(u, 5.2, 5.5, 6.5, 6.8), b = 0.05 * sin(q.t * 17) * k, S = q.size
      o.yaw = toward(o, q.place.on[0]); o.lean = 0.36 + 0.05 * k; o.hipL = -0.3; o.kneeL = 0.32; o.hipR = 0.1; o.kneeR = 0.05
      for (const s of [1, -1]) { const p = from({ X: x, Z: z, yaw: o.yaw }, -0.06, s * 0.27, y - 0.02 + b, {}); hand(o, s, p, S) }
      o.head = 0.3 * sin(q.t * 0.4 + q.seed) * (1 - k)
    },
    prop(q, o, put) { if (q.place.role === 'mine') return put('saltheap', q.place.heap[0], q.place.y, q.place.heap[1], 0.5); const [x, y, z] = q.place.on[0], floorY = q.place.y; put('opensack', x, floorY, z, o.yaw); put((q.place.stuff || 'salt') + 'top', x, y - 0.2, z, 0.4) },
  },
})
goods.push((one, { PALE, IRON }) => {
  const CLOTH = 0xcdb088, DIM = 0xb1946c, SALTY = 0xfbf7ea, SHADY = 0xe3dcc8
  const shape = [[0, -0.6], [0.2, -0.56], [0.3, -0.3], [0.31, 0.25], [0.12, 0.5], [0.17, 0.62], [0, 0.63]]
  one('sack', (m) => { // (a full one, tied: lying along z)
    const N = 7, p = ([r, z], i) => [sin((i * 2 * PI) / N) * r, cos((i * 2 * PI) / N) * r * 0.8, z]
    for (let k = 0; k + 1 < shape.length; k++) for (let i = 0; i < N; i++) { const a = p(shape[k], i), b = p(shape[k], i + 1), c = p(shape[k + 1], i + 1), d = p(shape[k + 1], i), hue = k === 3 ? DIM : (i + k) % 3 ? CLOTH : 0xc3a57c; if (shape[k][0]) m.tri(a, b, c, 0, 1, hue); if (shape[k + 1][0]) m.tri(a, c, d, 0, 1, hue) }
  })
  one('opensack', (m) => { m.lathe([[0.24, 0, 0, 0.9, DIM], [0.33, 0.22, 0, 1, CLOTH], [0.29, 0.6, 0, 1, CLOTH], [0.31, 0.78, 0, 1.1, 0xdcc299], [0.27, 0.8, 0, 0.6, DIM], [0.24, 0.45]], 8) })
  const heaps = (k, a, b) => { one(k + 'lump', (m) => m.lathe([[0, -0.05, 0, 0.9, b], [0.13, -0.03, 0, 1, b], [0.1, 0.05, 0, 1, a], [0, 0.1]], 6, { sz: 1.2 })); one(k + 'top', (m) => m.lathe([[0.27, 0, 0, 1, b], [0.15, 0.09, 0, 1, a], [0, 0.13]], 8)) }
  heaps('salt', SALTY, SHADY); heaps('corn', 0xe0b24a, 0xc2913a)
  one('shovel', (m) => { m.box(0, 0, 0.45, 0.05, 0.05, 1.0, 0, 1, PALE); m.box(0, 0, -0.06, 0.2, 0.05, 0.05, 0, 1, PALE); m.box(0, -0.015, 1.12, 0.27, 0.03, 0.36, 0, 1, 0xb98a56); m.box(0, -0.015, 1.31, 0.27, 0.035, 0.04, 0, 1, IRON); for (const s of [-1, 1]) m.box(s * 0.135, 0.02, 1.1, 0.03, 0.08, 0.34, 0, 0.9, 0xa87a48) })
})

// ---- The Salt Portico: twelve vaults, 9 m each; the loading floor before them lies half a metre high, open to the street through
// an arch to each vault (kit-porticoes.js southporticus). Nobody but its own people walks there.
export const SALT = 0.5, bay = (i) => (i - 5.5) * 9
export const MINE = 5 // the vault where Lucius shovels: its man holds the sack for him
// By a heap: where the shovel goes in, where the sack stands, where its two men stand.
// out: how much nearer the street. Lucius's is near the arch, at a small heap of its own: whoever leaves it is in the street with a step or two.
export const pit = (m, out = 0) => ({ heap: [m + 1.6, 5.25 + out], dig: [m + 1.6, 0.78, 6.2 + out], sack: [m + 0.42, 1.3, 7.72 + out], digger: [m + 1.62, 7.35 + out], holder: [m - 0.28, 7.98 + out] })
export const NEAR = 2.6
const team = (lot, i, m, a, b, first, out) => { const p = pit(m, out); return [
  { id: `${lot}-shovel-${i}`, x: p.digger[0], z: p.digger[1], y: SALT, yaw: PI, does: 'shovel', stays: true, on: [p.dig, p.sack], look: man(a), first },
  { id: `${lot}-hold-${i + 1}`, x: p.holder[0], z: p.holder[1], y: SALT, yaw: PI / 2 + 0.35, does: 'hold', stays: true, on: [p.sack], look: man(b), first },
] }
places.southporticus = { laid: 0, list: () => [
  ...team('southporticus', 1, bay(0), WOOL, RUST), ...team('southporticus', 3, bay(7), GOLD, BLUE, true), ...team('southporticus', 5, bay(11), GREEN, WINE),
  { ...team('southporticus', 7, bay(MINE), WOOL, RED, true, NEAR)[1], role: 'mine', heap: pit(bay(MINE), NEAR).heap },
  // the big steelyard: one steadies the sack on its pan and reads the beam, the other notes it down
  ...[4, 9].flatMap((i, k) => [
    { id: 'southporticus-weigh-' + (9 + 2 * k), x: bay(i) - 1.1, z: 7.62, y: SALT, yaw: PI, does: 'weigh', stays: true, look: man([GOLD, BLUE][k]), first: !k },
    { id: 'southporticus-write-' + (10 + 2 * k), x: bay(i) - 2.55, z: 7.9, y: SALT, yaw: PI / 2 + 0.5, does: 'write', stays: true, stands: true, look: man([WOOL, GREEN][k]), first: !k },
  ]),
  { id: 'southporticus-load-13', x: bay(10), z: 6.85, y: SALT, yaw: PI, does: 'load', stays: true, track: [[bay(10), 6.8], [bay(10) - 1.9, 7.25], [bay(9) + 3, 6.95], [bay(9) + 0.65, 6.9]], on: [[bay(10), 1.9, 5.7], [bay(9) + 0.6, 1.5, 8.2]], look: man(RED) },
  // out in the street: sacks on their shoulders, to and fro
  { id: 'southporticus-lug-14', x: -20, z: 14.5, y: 0.09, yaw: PI / 2, does: 'lug', path: [[-20, 14.5], [-1, 15.5]], look: man(RED) },
  { id: 'southporticus-lug-15', x: 14, z: 14.5, y: 0.09, yaw: PI / 2, does: 'lug', path: [[14, 14.5], [31, 15]], look: man(GREEN) },
] }
Object.assign(routines, {
  weigh: { // both hands on the sack till it hangs still; off, a look up at the beam, and he calls the weight with a raised hand
    stay: [600, 900], works: true,
    pose(q, o) {
      const u = (q.t + q.seed) % 10, on = 1 - pulse(u, 3.6, 4.2, 8.8, 9.6), call = pulse(u, 4.6, 5.1, 8, 8.6), S = q.size, sway = 0.05 * sin(q.t * 2.3) * on
      o.lean = 0.3 * on - 0.1 * call; o.hipL = -0.2 * on; o.kneeL = 0.2 * on; o.hipR = 0.08
      for (const s of [1, -1]) hand(o, s, between3(from(o, 0.36, s * 0.34, o.y + 0.95 * S, {}), from(o, 0.66, s * 0.28 + sway, o.y + 1.42, {}), on), S)
      if (call) (o.armR = mix(o.armR, -2.5 + 0.12 * sin(q.t * 6), call)), (o.elbR = mix(o.elbR, -0.35, call)), (o.outR = mix(o.outR, 0.1, call))
      o.head = 0.75 * pulse(u, 6.2, 6.6, 7.8, 8.2) // (to the man with the tablet)
    },
  },
  load: { // a sack from the stack onto his shoulder, along the walk, and down on the cart; it sinks in among the others. track: his way
    stay: [600, 900], group: 1, most: 1, works: true, T: 19,
    start(g) { g.long = null },
    at(g) { // where he is on it, and which way he goes
      const line = g.places[0].track, u = g.t % 19, L = (g.long ||= line.slice(1).reduce((s, p, i) => [...s, s.at(-1) + hypot(p[0] - line[i][0], p[1] - line[i][1])], [0])), all = L.at(-1)
      const k = clamp((u - 3) / 6) - clamp((u - 12.6) / 5.4), d = k * all, go = (u > 3 && u < 9) || (u > 12.6 && u < 18); let i = 0; while (i < L.length - 2 && d > L[i + 1]) i++
      const f = (d - L[i]) / (L[i + 1] - L[i]), a = line[i], b = line[i + 1]
      return { u, x: mix(a[0], b[0], f), z: mix(a[1], b[1], f), yaw: atan2(b[0] - a[0], b[1] - a[1]) + (u > 10 ? PI : 0), go, d }
    },
    step(g, dt) {
      const m = g.members[0], w = routines.load.at(g), to = w.go ? w.yaw : w.u < 3 || w.u > 18 ? PI : 0
      m.x = w.x; m.z = w.z; m.yaw += wrap(to - m.yaw) * min(1, dt * 6)
    },
    pose(q, o, g) {
      const { u, go, d } = routines.load.at(g), S = q.size, up = pulse(u, 0.3, 1.1, 1.3, 2.6), down = pulse(u, 9.4, 10.4, 11.6, 12.4), [stack, cart] = q.place.on
      if (go) stride(o, d * 4.3, 0.9)
      if (u > 1.2 && u < 9.6) holdUp(o, S)
      if (up > 0.01) { o.lean = 0.3 * up; const l = { ...o }; for (const s of [1, -1]) hand(o, s, between3(from(o, 0.3, s * 0.35 + 0.1, o.y + 1.3, {}), { x: stack[0] - s * 0.26, y: stack[1], z: stack[2] + 0.3 }, up), S); if (u > 1.3) for (const n of ['armR', 'elbR', 'outR']) o[n] = mix(l[n], o[n], up) }
      if (down > 0.01) { o.lean = 0.42 * down; o.hipL = -0.3 * down; o.kneeL = 0.35 * down; for (const s of [1, -1]) hand(o, s, between3(from(o, 0.35, s * 0.3, o.y + 1.25, {}), { x: cart[0] + s * -0.3, y: cart[1] + 0.1 - 0.16 * ease((u - 10.6) / 0.9), z: cart[2] - 0.3 }, down), S) }
    },
    props(g, put) {
      const q = g.members[0], o = q?.pose, { u } = routines.load.at(g), [stack, cart] = g.places[0].on; if (!o) return
      const lie = (k) => put('sack', cart[0], mix(cart[1], 1.22, k), cart[2], PI / 2 + 0.35, 0, 0.8)
      const on = from(o, 0.02, 0.42, o.y + 1.68 * q.size, {})
      if (u < 1.1) lie(1)
      if (u > 0.6 && u < 9.6) { const k = ease((u - 1.1) / 1.2), p = between3({ x: stack[0], y: stack[1], z: stack[2] }, on, k); put('sack', p.x, p.y + 0.12 * sin(PI * k), p.z, mix(PI / 2, o.yaw, k), 0.06 * k, 0.8) }
      else if (u >= 9.6) { const k = ease((u - 9.6) / 0.9); if (k < 1) { const p = between3(on, { x: cart[0], y: cart[1], z: cart[2] }, k); put('sack', p.x, p.y + 0.1 * sin(PI * k), p.z, mix(o.yaw, PI / 2 + 0.35, k), 0, 0.8) } else lie(ease((u - 10.6) / 0.9)) }
      if (u >= 1.1 && u < 9.6) lie(1)
    },
  },
  lug: { ...ROUTINES.carry, // the carrier's walk (routines.js), with a sack on his shoulder
    pose(q, o) { const bend = q.going || !q.settled ? 0 : sin(PI * clamp((q.t - 0.5) / 3)); holdUp(o, q.size); o.lean += 0.12 * bend; o.hipL -= 0.3 * bend; o.kneeL += 0.4 * bend; o.head = 0.25 * bend },
    prop(q, o, put) { shouldered(o, q.size, put) },
  },
})
goods.push((one) => {
  one('saltheap', (m) => m.lathe([[1.0, 0, 0, 0.9, 0xe3dcc8], [0.7, 0.34, 0, 1, 0xfbf7ea], [0.3, 0.72, 0, 1, 0xfbf7ea], [0, 0.85]], 9))
})

// ---- The Portico of Livia. January: the vine is bare work, no harvest. One man on the block by the old stem, one at the low vine
// between two columns on the other short side; the same low vine on this side is left for Lucius (lend-walks.js).
export const ROW = { u: 46.2, v: 9.25, y: 1.1, at: [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5] } // the low vine: its arm, and where its shoots come out
const row = (s) => ROW.at.map((d) => [s * ROW.u, ROW.y + 0.04, s * (ROW.v + d), s > 0 ? -PI / 2 : PI / 2, -1.38])
export const vineRow = (put, s) => put('lowvine', s * ROW.u, 0, s * ROW.v, 0)
places.liviawalk = { list: () => [
  { id: 'liviawalk-prune-1', x: 47.05, z: 6.35, y: 0.7, yaw: -2.6, does: 'prune', stays: true, on: [[46.5, 2.15, 5.85, -1.2, -0.7], [46.6, 2.4, 5.8, -2.3, -0.9], [46.55, 2.55, 5.65, -1.7, -0.8], [46.7, 1.95, 5.95, -0.6, -0.8]], heap: [46.55, 0.86, 7.05], look: man(GREEN), first: true },
  { id: 'liviawalk-prune-8', x: -45.5, z: -ROW.v + 1.5, y: FLOOR, yaw: -PI / 2, does: 'prune', stays: true, along: true, on: row(-1), heap: [-45.6, 0.16, -ROW.v - 2.35], look: man(RUST), first: true },
  { id: 'liviawalk-sit-2', x: -47.05, z: -5.95, y: 0.81, yaw: 0.97, does: 'sit', stays: true, look: man(0xc7588a), first: true },
  { id: 'liviawalk-sit-3', x: -47.05, z: -4.85, y: 0.71, yaw: 2.17, does: 'sit', stays: true, look: man(WOOL), first: true },
  { id: 'liviawalk-sweep-4', x: 24, z: 0, y: FLOOR, yaw: PI / 2, does: 'sweep', path: [[24, 0], [36, 0]], look: man(WINE) },
  { id: 'liviawalk-carry-9', x: 41, z: 12.6, y: FLOOR, yaw: PI, does: 'carry', load: 'basket', path: [[41, 12.6], [22, 12.6]], look: man(GOLD) },
  { id: 'liviawalk-walk-5', x: 0, z: 13.4, y: FLOOR, yaw: PI / 2, does: 'walk', path: [[-20, 13.4], [16, 13.4]], look: gown(BLUE) },
  { id: 'liviawalk-walk-10', x: -30, z: 0, y: FLOOR, yaw: PI / 2, does: 'walk', path: [[-40, 0], [-6, 0], [-6, -12], [-40, -12]], look: gown(GOLD) },
  { id: 'liviawalk-argue-6', x: -1, z: -3, y: FLOOR, yaw: 0.9, does: 'argue', stays: true, with: 'liviawalk-argue-7', look: gown() },
  { id: 'liviawalk-argue-7', x: 0.6, z: -2.4, y: FLOOR, yaw: -2.2, does: 'argue', stays: true, with: 'liviawalk-argue-6', look: man(RED) },
] }
// A shoot [x, y, z, yaw, pitch] and a spot k metres up it.
const upon = (s, k) => ({ x: s[0] + k * cos(s[4]) * sin(s[3]), y: s[1] - k * sin(s[4]), z: s[2] + k * cos(s[4]) * cos(s[3]) })
routines.prune = { // the left hand takes a shoot, the hooked knife goes to its foot and is drawn towards him; the shoot goes on the heap. on: the
  // shoots; along: he moves from one to the next; heap: where they go. What is cut stays cut till Lucius is far away
  stay: [600, 900], group: 1, most: 1, works: true, always: true, T: 6,
  start(g) { g.t = 0; g.cut = 0 },
  step(g, dt, him) {
    const m = g.members[0], P = g.places[0], n = floor(g.t / 6), at = P.on[n % P.on.length]
    if (n >= g.cut && g.t % 6 > 2.2 && g.cut < P.on.length) g.cut = n + 1
    if (!him || hypot(him.x - g.x, him.z - g.z) > 40) (g.t %= 6 * P.on.length), g.t < 1 && (g.cut = 0)
    if (P.along) { const d = at[2] - m.z, s = min(abs(d), 0.75 * dt); m.z += s * (d < 0 ? -1 : 1); m.step = abs(d) > 0.02 ? min(1, (m.step || 0) + 5 * dt) : max(0, (m.step || 0) - 5 * dt); m.phase += s / 0.23 }
  },
  aim(g) { const u = g.t % 6, P = g.places[0], n = floor(g.t / 6), k = n % P.on.length; return { u, s: P.on[k], fresh: n < P.on.length && n >= g.cut - 1, take: pulse(u, 0.9, 1.5, 3.9, 4.6), knife: pulse(u, 1.3, 1.8, 2.3, 2.9), draw: ease((u - 1.95) / 0.3), off: ease((u - 2.8) / 0.9) } },
  hold(q, o, g) { // where his left hand has the shoot
    const { s, off, draw } = routines.prune.aim(g), h = q.place.heap
    return between3(between3(upon(s, 0.42), from(o, 0.42, -0.2, o.y + 1.3, {}), 0.35 * draw), from(o, 0.42, h ? -0.45 : 0, o.y + 0.95, {}), off)
  },
  pose(q, o, g) {
    const { s, take, knife, draw, off } = routines.prune.aim(g), S = q.size, w = q.step || 0
    o.yaw += 0.35 * off * take
    if (w) { const b = sin(q.phase) * w; o.hipR = -0.18 * max(0, b); o.kneeR = 0.4 * max(0, b); o.hipL = -0.18 * max(0, -b); o.kneeL = 0.4 * max(0, -b) }
    o.lean = 0.06 + 0.1 * take + 0.05 * knife
    hand(o, -1, between3(from(o, 0.28, -0.26, o.y + 0.98 * S, {}), routines.prune.hold(q, o, g), take), S)
    const foot = upon(s, 0.1), pull = from({ X: foot.x, Z: foot.z, yaw: o.yaw }, -0.16 - 0.2 * draw, 0.1, foot.y - 0.02, {})
    hand(o, 1, between3(from(o, 0.3, 0.24, o.y + 1.02 * S, {}), pull, knife), S)
    o.head = 0.3 * (1 - take) * sin(g.t * 0.9)
  },
  props(g, put) {
    const q = g.members[0], P = g.places[0], o = q?.pose, { u, s, fresh, take, off } = routines.prune.aim(g), n = floor(g.t / 6)
    if (P.along) vineRow(put, P.x < 0 ? -1 : 1)
    for (const [i, a] of P.on.entries()) put(i < g.cut ? 'spur' : 'shoot', a[0], a[1], a[2], a[3], a[4])
    if (P.heap) put('cuttings', P.heap[0], P.heap[1], P.heap[2], 0.6, 0, P.along ? 0.75 + 0.06 * g.cut : 1.6)
    if (!o) return
    const r = handOf(o, 1, q.size); put('hook', r.x, r.y, r.z, o.yaw + 0.25, -0.2)
    if (!fresh || g.cut !== n + 1) return
    const h = handOf(o, -1, q.size), y = mix(s[3], o.yaw + 0.6, off), p = mix(s[4], -0.1, off)
    if (u < 3.9 && take > 0.5) put('shoot', h.x - 0.42 * cos(p) * sin(y), h.y + 0.42 * sin(p), h.z - 0.42 * cos(p) * cos(y), y, p)
    else if (u < 4.4 && P.heap) { const k = ease((u - 3.9) / 0.5); put('shoot', mix(h.x, P.heap[0], k), mix(h.y, P.heap[1] + 0.2, k * k), mix(h.z, P.heap[2], k), y, p, 1 - 0.3 * k) }
  },
}
goods.push((one, { W, PALE, IRON }) => {
  const CANE = 0xa06a3c, OLD = 0x7a5a3c, BUD = 0xd8b98a
  one('shoot', (m) => { m.box(0, 0, 0.2, 0.035, 0.035, 0.4, 0, 1, CANE); m.box(0.02, 0.012, 0.56, 0.028, 0.028, 0.36, 0, 1.1, CANE); m.box(0.035, 0.03, 0.8, 0.02, 0.02, 0.2, 0, 1.1, CANE); for (const [i, z] of [0.12, 0.3, 0.48, 0.66].entries()) m.box(i % 2 ? 0.035 : -0.02, 0.01, z, 0.04, 0.035, 0.05, 0, 1, BUD) })
  one('spur', (m) => { m.box(0, 0, 0.05, 0.04, 0.04, 0.1, 0, 1, CANE); m.box(0, 0, 0.103, 0.036, 0.036, 0.01, 0, 1, 0xf0dcae) })
  one('lowvine', (m) => { // one old arm on a rail between two columns, 3.6 m along z, its stem from the ground in the middle; a second rail above
    for (const y of [1.02, 1.78]) m.box(0.06, y, 0, 0.06, 0.06, 3.7, 0, 1, W)
    for (let i = 0; i < 6; i++) m.box(0, 1.1 + 0.02 * (i % 2), -1.5 + i * 0.6, 0.1 + 0.02 * (i % 2), 0.1, 0.62, 0, i % 2 ? 1 : 0.9, OLD)
    m.lathe([[0.15, 0.1, 0, 0.9, OLD], [0.1, 0.5, 0, 1, OLD], [0.09, 1.1]], 6, { x: 0.02 }); m.lathe([[0.42, 0.14, 0, 1, 0x6b4a34], [0.2, 0.28, 0, 1, 0x7a5640], [0, 0.3]], 7)
  })
  one('hook', (m) => { m.box(0, 0, 0.02, 0.045, 0.045, 0.18, 0, 1, W); m.box(0, 0, 0.18, 0.02, 0.06, 0.16, 0, 1, IRON); m.box(0, -0.035, 0.28, 0.02, 0.09, 0.07, 0, 1.2, IRON); m.box(0, -0.09, 0.27, 0.02, 0.06, 0.035, 0, 1.3, IRON) })
  one('cuttings', (m) => { m.lathe([[0.42, 0, 0, 0.75, OLD], [0.34, 0.2, 0, 0.9, CANE], [0, 0.3]], 7); for (let i = 0; i < 9; i++) { const a = i * 0.7, c = cos(a), s = sin(a), y = 0.12 + 0.05 * (i % 4), e = 0.02; m.quad([-c * 0.5 - s * e, y, s * 0.5 - c * e], [-c * 0.5 + s * e, y, s * 0.5 + c * e], [c * 0.5 + s * e, y + 0.16, -s * 0.5 + c * e], [c * 0.5 - s * e, y + 0.16, -s * 0.5 - c * e], 0, 1, i % 2 ? CANE : 0xb98050) } })
})

// ---- The Portico of Octavius. A painter on his plank before the picture that isn't done, a boy grinding his colours, and two men on
// ladders who rub the bronze capitals. A third capital waits for Lucius (lend-walks.js), with a ladder of its own.
export const RUNG = 3.54, LADDER = { x: 0.84, z: 6.5 } // how high they stand, and where: metres from the column, and along the court
const COLUMNS = [-16.875, 15.125]
places.octavius = { list: () => [
  { id: 'octavius-paint-1', x: -42.55, z: -0.75, y: 1.22, yaw: -PI / 2, does: 'paint', stays: true, on: [[-43.33, 2.95, -1.05], [-43.33, 2.6, -0.6], [-43.33, 3.05, -0.55]], look: man(GOLD), first: true },
  { id: 'octavius-grind-8', x: -41.1, z: 1.9, y: FLOOR, yaw: -2.2, does: 'grind', stays: true, look: man(GREEN), first: true },
  ...COLUMNS.map((u, i) => ({ id: 'octavius-polish-' + (2 + i), x: u + LADDER.x, z: LADDER.z, y: RUNG, yaw: -PI / 2, does: 'polish', stays: true, on: [[u + 0.5, 5.4, LADDER.z - 0.12]], look: man([BLUE, RED][i]), first: true })),
  { id: 'octavius-argue-4', x: -8, z: -3.4, y: FLOOR, yaw: 2.84, does: 'argue', stays: true, with: 'octavius-argue-5', look: gown() },
  { id: 'octavius-argue-5', x: -6.4, z: -3.2, y: FLOOR, yaw: -2.54, does: 'argue', stays: true, with: 'octavius-argue-4', look: gown(BLUE) },
  { id: 'octavius-walk-6', x: 12, z: 1, y: FLOOR, yaw: PI / 2, does: 'walk', path: [[-34, 1], [34, 1]], look: gown() },
  { id: 'octavius-walk-9', x: 30, z: 3.6, y: FLOOR, yaw: -PI / 2, does: 'walk', path: [[36, 3.6], [-28, 3.4]], look: man(RUST) },
  { id: 'octavius-sweep-7', x: 18, z: -2, y: FLOOR, yaw: PI / 2, does: 'sweep', path: [[18, -2], [32, -2]], look: man(WINE) },
  { id: 'octavius-wait-10', x: 3.2, z: -4.7, y: FLOOR, yaw: PI, does: 'wait', stays: true, look: man(GREEN) }, // (before the sea fight)
  { id: 'octavius-wait-11', x: 4.4, z: -4.5, y: FLOOR, yaw: PI + 0.2, does: 'wait', stays: true, look: gown(GOLD) },
] }
Object.assign(routines, {
  paint: { // the pot in his left hand: a dip, five strokes with his whole arm, a step back on the plank with his head to one side
    stay: [600, 900], works: true,
    aim(q) { const u = q.t % 11, n = floor(q.t / 11), p = spot3(q.place.on[n % q.place.on.length]), on = pulse(u, 1.2, 1.8, 7.2, 7.9), dip = pulse(u, 0, 0.4, 0.8, 1.3), b = sin(u * 3.4); return { u, on, dip, back: pulse(u, 7.8, 8.6, 10, 10.8), p: { x: p.x, y: p.y + 0.05 * sin(u * 1.1), z: p.z + 0.26 * b } } },
    pose(q, o) {
      const { on, dip, back, p } = routines.paint.aim(q), S = q.size
      o.X += 0.12 * back; o.lean = 0.1 * on - 0.12 * back; o.hipL = -0.12 - 0.1 * on; o.kneeL = 0.16; o.hipR = 0.08
      const pot = from(o, 0.36, -0.22, o.y + 1.12 * S, {}); hand(o, -1, pot, S)
      hand(o, 1, between3(between3(from(o, 0.36, 0.26, o.y + 1.15 * S, {}), { x: pot.x, y: pot.y + 0.34, z: pot.z - 0.06 }, dip), { x: p.x + 0.3, y: p.y - 0.04, z: p.z }, on), S)
      o.head = 0.3 * back * sin(q.t * 1.3)
    },
    prop(q, o, put) {
      const { on, dip, p } = routines.paint.aim(q), l = handOf(o, -1, q.size), r = handOf(o, 1, q.size)
      put('paintpot', l.x, l.y - 0.06, l.z, 0)
      along(put, 'paintbrush', r, on > 0.5 ? p : dip > 0.4 ? { x: l.x, y: l.y, z: l.z } : from(o, 0.7, 0.1, o.y + 1.5, {}))
    },
  },
  grind: { // on his heels before a slab: the stone round and round on the colour
    stay: [600, 900], works: true,
    pose(q, o) {
      const a = q.t * 3.1, rest = pulse(q.t % 14, 11, 11.6, 13.2, 13.8), S = q.size
      tools.crouch(o, 1.05); o.lean = 0.62 - 0.3 * rest
      const c = from({ X: q.place.x, Z: q.place.z, yaw: q.place.yaw }, 0.62 + 0.09 * cos(a) * (1 - rest), 0.09 * sin(a) * (1 - rest), q.place.y + 0.36, {})
      for (const s of [1, -1]) hand(o, s, from({ X: c.x, Z: c.z, yaw: o.yaw }, -0.02, s * 0.07, c.y, {}), S)
      o.head = 0.5 * rest * sin(q.t * 1.2)
    },
    prop(q, o, put) { const at = { X: q.place.x, Z: q.place.z, yaw: q.place.yaw }, s = from(at, 0.62, 0, 0, {}), r = handOf(o, 1, q.size), l = handOf(o, -1, q.size); put('slab', s.x, q.place.y, s.z, q.place.yaw); put('rubber', (r.x + l.x) / 2, q.place.y + 0.25, (r.z + l.z) / 2, 0); for (const [i, w] of [[0, 0.62], [1, 0.85]]) { const p = from(at, 0.75 - 0.3 * i, w, 0, {}); put('paintpot', p.x, q.place.y, p.z, i, 0, 1.3) } },
  },
  polish: { // one hand on the ladder, the other with the cloth round and round on the bronze; now and then he leans back to see it shine
    stay: [600, 900], works: true,
    pose(q, o) {
      const u = (q.t + q.seed) % 9, rub = 1 - pulse(u, 6, 6.6, 8.1, 8.7), a = q.t * 5.4, [x, y, z] = q.place.on[0], S = q.size, slow = 0.1 * sin(q.t * 0.5)
      o.hipL = -0.75; o.kneeL = 1.05; o.lean = 0.06 + 0.02 * sin(a) - 0.16 * (1 - rub) // (one foot a rung higher)
      hand(o, -1, { x: x + 0.05, y: 4.72, z: LADDER.z + 0.25 }, S)
      hand(o, 1, between3(from(o, 0.3, 0.32, o.y + 1.35, {}), { x: x + 0.05, y: y + 0.09 * sin(a), z: z + slow + 0.11 * cos(a) }, rub), S)
      o.head = 0.25 * (1 - rub)
    },
    prop(q, o, put) { const h = handOf(o, 1, q.size); put('cloth', h.x, h.y, h.z, o.yaw) },
  },
})
const spot3 = ([x, y, z]) => ({ x, y, z })
goods.push((one, { W, PALE, CREAM }) => {
  one('paintpot', (m) => { m.lathe([[0.07, 0, 0, 0.9, 0xb5623a], [0.11, 0.1, 0, 1, 0xb5623a], [0.1, 0.2, 0, 1, 0x3f8696], [0, 0.18]], 6) })
  one('paintbrush', (m) => { m.box(0, 0, 0.1, 0.025, 0.025, 0.34, 0, 1, PALE); m.box(0, 0, 0.3, 0.05, 0.03, 0.09, 0, 1, 0x3f8696) })
  one('slab', (m) => { m.box(0, 0.1, 0, 0.62, 0.2, 0.5, 0, 1, 0xd8cdb8); m.lathe([[0.2, 0.205, 0, 1, 0x3f8696], [0, 0.22]], 7) })
  one('rubber', (m) => m.lathe([[0.1, -0.03, 0, 0.9, 0x8c8a86], [0.08, 0.1, 0, 1, 0xa3a09a], [0, 0.13]], 6))
  one('cloth', (m) => { m.box(0, 0, 0.03, 0.2, 0.17, 0.06, 0, 1, CREAM); m.quad([-0.1, -0.07, 0.03], [0.08, -0.07, 0.03], [0.05, -0.27, 0], [-0.07, -0.24, 0.02], 0, 0.92, CREAM) })
  one('ladder', (m) => { // against a column: its foot to +x
    const at = (y) => 0.95 - (0.45 * y) / 4.74
    for (const z of [-0.25, 0.25]) { m.quad([at(0) - 0.04, 0, z], [at(0) + 0.04, 0, z], [at(4.74) + 0.04, 4.74, z], [at(4.74) - 0.04, 4.74, z], 0, 1, PALE); m.quad([at(0), 0, z - 0.035], [at(0), 0, z + 0.035], [at(4.74), 4.74, z + 0.035], [at(4.74), 4.74, z - 0.035], 0, 0.88, PALE) }
    for (let i = 0; i < 9; i++) { const y = (4.74 * (i + 0.7)) / 9.6; m.box(at(y), y + 0.035, 0, 0.07, 0.07, 0.5, 0, 0.95, W) }
  })
  one('tarnish', (m) => { m.box(0, 0, 0, 0.2, 0.19, 0.03, 0, 1, 0x4f6b52); m.box(0.07, 0.08, 0, 0.12, 0.12, 0.026, 0, 1, 0x5c7a5e) })
  one('gleam', (m) => { for (const a of [0, PI / 4]) for (const [w, h] of [[0.02, 0.17], [0.17, 0.02]]) { const k = a ? 0.55 : 1, c = cos(a), s = sin(a), v = (x, y) => [(x * c - y * s) * k, (x * s + y * c) * k, 0.02]; m.quad(v(-w, -h), v(w, -h), v(w, h), v(-w, h), 0, 1, 0xfff6d0) } })
})

// ---- The Portico of Philippus: false hair for sale before the eyes of Hercules and the Muses (Ovid), and a lyre with its listeners.
export const BENCH = { u: -8.15, v: -1.65, y: FLOOR + 0.42 } // the listeners' bench: Lucius sits at its end towards the street
places.philippus = { list: () => [
  { id: 'philippus-strum-1', x: -11.12, z: -2.1, y: 0.72, yaw: PI / 2, does: 'strum', stays: true, look: man(RED), first: true },
  { id: 'philippus-sit-2', x: -10.93, z: -3.35, y: 0.52, yaw: 0.67, does: 'sit', stays: true, hears: 'philippus-strum-1', look: man(GOLD), first: true },
  { id: 'philippus-sit-9', x: BENCH.u + 0.05, z: BENCH.v - 0.55, y: BENCH.y, yaw: -PI / 2, does: 'sit', stays: true, hears: 'philippus-strum-1', look: man(GREEN), first: true },
  { id: 'philippus-hark-10', x: -7.3, z: -4.1, y: FLOOR, yaw: -1.0, does: 'hark', stays: true, hears: 'philippus-strum-1', look: gown(BLUE), first: true },
  { id: 'philippus-hark-11', x: -8.3, z: 1.2, y: FLOOR, yaw: -2.4, does: 'hark', stays: true, hears: 'philippus-strum-1', look: man(WOOL) },
  { id: 'philippus-wig-3', x: 11.3, z: 4.6, y: FLOOR, yaw: -PI / 2, does: 'wig', stays: true, role: 'sell', with: 'philippus-wig-4', look: man(WOOL), first: true },
  { id: 'philippus-wig-4', x: 9.78, z: 4.6, y: FLOOR, yaw: PI / 2, does: 'wig', stays: true, role: 'buy', look: gown(WINE, { hair: 0x3a1f1c }), first: true },
  { id: 'philippus-wait-12', x: 8.7, z: 6, y: FLOOR, yaw: 1.9, does: 'wait', stays: true, look: gown(GOLD, { hair: 0x5c341f }) },
  { id: 'philippus-argue-5', x: -2.5, z: -11, y: FLOOR, yaw: 0.8, does: 'argue', stays: true, with: 'philippus-argue-6', look: gown() },
  { id: 'philippus-argue-6', x: -1, z: -10, y: FLOOR, yaw: -2.3, does: 'argue', stays: true, with: 'philippus-argue-5', look: man(GREEN) },
  { id: 'philippus-walk-7', x: 1, z: 14, y: FLOOR, yaw: PI, does: 'walk', path: [[1, 14], [2.5, -11]], look: gown(BLUE) },
  { id: 'philippus-sweep-8', x: 4, z: 10, y: FLOOR, yaw: PI / 2, does: 'sweep', path: [[4, 10], [8, 10]], look: man(WINE) },
] }
const TUNE = { SHOW, SONG } // as `rehearse` in routines.js: he plays, ends, bows, and begins again
Object.assign(routines, {
  strum: { // on a stool, the lyre on his left knee
    stay: [600, 900], group: 1, most: 1, works: true,
    pose(q, o, g) {
      const u = g.t % TUNE.SHOW, play = 1 - ease((u - TUNE.SONG + 0.6) / 0.8) + ease((u - TUNE.SHOW + 0.9) / 0.9), bow = pulse(u, TUNE.SONG + 1, TUNE.SONG + 1.7, TUNE.SONG + 2.6, TUNE.SONG + 3.4), t = g.t, S = q.size, sway = sin(t * 1.55) * play
      seated(o); o.hipR = -1.42 - 0.1 * max(0, sin(t * 3.1)) * play; o.kneeR = 1.42 // (his foot beats the time)
      o.lean = 0.06 + 0.05 * sway + 0.5 * bow; o.head = 0.2 * sway + 0.12 * (1 - bow)
      hand(o, -1, from(o, 0.36, -0.3, o.y + 1.2 * S, {}), S)
      hand(o, 1, from(o, 0.46, -0.06 + 0.13 * sin(t * 6.2) * play, o.y + (1.27 + 0.05 * sin(t * 12.4) * play - 0.12 * (1 - play)) * S, {}), S)
    },
    props(g, put) { const q = g.members[0], o = q?.pose; if (!o) return; const h = handOf(o, -1, q.size); put('lyre', h.x + 0.05 * sin(o.yaw) - 0.19 * cos(o.yaw), h.y - 0.26, h.z + 0.05 * cos(o.yaw) + 0.19 * sin(o.yaw), o.yaw, o.lean * 0.6); put('settle', BENCH.u, FLOOR, BENCH.v, 0) },
  },
  hark: { // he stands and listens, his weight now on one foot, now on the other; and claps when it ends
    stay: [600, 900],
    pose(q, o) {
      const g = q.place.show, u = g ? g.t % TUNE.SHOW : 0, sway = sin((g?.t || 0) * 1.55) * (u < TUNE.SONG ? 1 : 0), side = ease(sin(q.t * 0.3 + q.seed) * 2.5 + 0.5) * 2 - 1
      idle(q, o); o.lean += 0.02 * sway; o.hipL = -0.14 * max(0, side); o.kneeL = 0.3 * max(0, side); o.hipR = -0.14 * max(0, -side); o.kneeR = 0.3 * max(0, -side)
      o.head = 0.14 * sway + 0.1 * sin(q.t * 0.4)
      if (u > TUNE.SONG + 0.4 + (q.seed % 1) && u < TUNE.SHOW - 2.2) { const b = abs(sin(q.t * 10 + q.seed)); o.lean = 0.08; for (const s of [1, -1]) hand(o, s, from(o, 0.42, s * (0.03 + 0.14 * b), o.y + 1.26 * q.size, {}), q.size) }
    },
  },
  wig: { // he combs one out on his fist and holds it over the table; she tries it on, turns before the mirror, and gives it back
    stay: [600, 900], group: 2, most: 2, works: true, T: 19,
    aim(g) { const u = g.t % 19; return { u, offer: pulse(u, 4.4, 5.2, 5.9, 6.6), take: ease((u - 5.4) / 0.5), don: pulse(u, 6, 6.9, 7.3, 8), wear: u > 6.95 && u < 13, look: pulse(u, 7.6, 8.3, 11.8, 12.4), doff: pulse(u, 12.4, 13, 13.1, 13.9), give: pulse(u, 13.3, 14.1, 14.6, 15.3), seen: u >= 5.6 && u < 14.3 } },
    pose(q, o, g) {
      const { u, offer, don, look, doff, give } = routines.wig.aim(g), S = q.size, t = g.t, crown = Math.max(don, doff)
      if (q.place.role === 'sell') {
        const mine = u < 5.6 || u > 14.3, out = max(offer, pulse(u, 13.4, 14.1, 14.5, 15.3)), comb = mine ? 1 - out : 0, b = (t * 0.9) % 1
        idle(q, o); o.head = 0.15 * sin(t * 0.7); o.lean = 0.08 + 0.2 * out
        hand(o, -1, between3(from(o, 0.36, -0.12, o.y + 1.28 * S, {}), from(o, 0.68, 0, o.y + 1.62, {}), out), S)
        if (comb > 0.01) hand(o, 1, from(o, 0.44 + 0.04 * comb, 0.12, o.y + (1.62 - 0.34 * ease(b * 1.5) * (b < 0.8 ? 1 : 5 * (1 - b))) * S, {}), S)
        else if (look) (o.armR = -0.9 - 0.25 * sin(t * 3.2)), (o.elbR = -1.1), (o.outR = 0.35) // (it suits her, he says)
        return
      }
      idle(q, o); o.lean = 0.12 * max(offer, give)
      const rest = from(o, 0.28, 0.2, o.y + 1.0 * S, {}), out = from(o, 0.66, 0, o.y + 1.62, {}), top = o.y + 1.86 * S
      if (crown > 0.01 || offer > 0.01 || give > 0.01) for (const s of [1, -1]) {
        const base = from(o, 0.28, s * 0.2, rest.y, {}), a = between3(base, from({ X: out.x, Z: out.z, yaw: o.yaw }, 0, s * 0.16, out.y, {}), max(offer, give))
        hand(o, s, between3(a, from(o, 0.08, s * 0.34, top, {}), crown), S)
      }
      if (look > 0.01) { hand(o, -1, between3(from(o, 0.28, -0.2, rest.y, {}), from(o, 0.5, -0.1, o.y + 1.62 * S, {}), look), S); hand(o, 1, between3(from(o, 0.28, 0.2, rest.y, {}), from(o, 0.12, 0.36, o.y + 1.8 * S, {}), look * (sin(t * 1.4) > 0 ? 1 : 0.55)), S) }
      o.head = 0.6 * look * sin(t * 1.5)
    },
    props(g, put) {
      const [a, b] = g.places[0].role === 'sell' ? g.members : [g.members[1], g.members[0]]; if (!a?.pose || !b?.pose) return
      const { wear, look, seen, u } = routines.wig.aim(g), l = handOf(a.pose, -1, a.size), h = { ...handOf(b.pose, 1, b.size) }, k = handOf(b.pose, -1, b.size)
      if (wear) { const o = b.pose, p = from(o, 1.86 * b.size * sin(o.lean) * 0.5 - 0.02, 0, o.y + 1.78 * b.size, {}); put('wig', p.x, p.y, p.z, o.yaw - o.head) }
      else if (seen) put('wig', (h.x + k.x) / 2, (h.y + k.y) / 2 - 0.06, (h.z + k.z) / 2, u < 7 ? -PI / 2 + PI * ease((u - 6) / 0.8) : PI / 2)
      else put('wig', l.x, l.y - 0.02, l.z, a.pose.yaw)
      if (look > 0.5) put('mirror', k.x, k.y, k.z, b.pose.yaw + PI)
      else put('mirror', 10.45, 0.965, 4.6, 0.4, -PI / 2)
    },
  },
})
goods.push((one, { W, PALE, BRONZE }) => {
  const HAIR = 0xe0ac46, DARK = 0xb9812e
  one('wig', (m) => { m.lathe([[0.29, 0, 0, 0.9, DARK], [0.315, 0.1, 0, 1, HAIR], [0.27, 0.25, 0, 1.05, HAIR], [0.15, 0.34, 0, 1, DARK], [0, 0.37]], 8, { z: -0.03 }); m.box(0, -0.08, -0.2, 0.44, 0.26, 0.14, 0, 1, DARK); for (const s of [-1, 1]) m.lathe([[0.03, -0.22, 0, 1, DARK], [0.065, -0.1, 0, 1, HAIR], [0.05, 0.04]], 5, { x: s * 0.27, z: 0.02 }) })
  one('mirror', (m) => { m.box(0, 0.02, 0, 0.035, 0.2, 0.03, 0, 1, BRONZE); const N = 8; for (let i = 0; i < N; i++) { const p = (j, r, z) => [r * sin((j * 2 * PI) / N), 0.25 + r * cos((j * 2 * PI) / N), z]; m.tri([0, 0.25, 0.02], p(i, 0.13, 0.015), p(i + 1, 0.13, 0.015), 0, 1.1, 0xf6e9b8); m.tri([0, 0.25, -0.02], p(i, 0.15, -0.01), p(i + 1, 0.15, -0.01), 0, 1, BRONZE) } })
  one('settle', (m) => { m.box(0, 0.38, 0, 0.5, 0.08, 2.3, 0, 1, PALE); for (const z of [-0.95, 0.95]) for (const x of [-0.17, 0.17]) m.box(x, 0.17, z, 0.07, 0.34, 0.07, 0, 0.85, W) })
})

// ---- The Portico of Minucius: corn against a ticket. At counter I a line of citizens: five measures each, the sack on the shoulder, over to
// the hand cart, and round to the end of the line. Over the way a full sack waits for Lucius (lend-walks.js).
export const DOLE = { full: [6.15, -2.95], cart: [7.35, 10.7], other: [-7.4, 10.7] } // the sack for Lucius, his cart, theirs
const ROUND = [[-5.5, 7.3], [-5.0, 9], [-6.05, 10.7], [-4.2, 9.6], [-3.8, 1.6], [-5.5, 1.1]] // from the counter to the cart, and back behind the last
const FRAME = [-7.08, 0.8, 7.08], OPEN = [-6.2, 1, 7.72] // the big sack the corn comes from; the citizen's own
places.minucia = { list: () => [
  { id: 'minucia-dole-1', x: -7.12, z: 8.05, y: FLOOR, yaw: 2.4, does: 'dole', stays: true, look: man(RED), first: true },
  ...[BLUE, WOOL, GREEN, RUST, GOLD].map((c, i) => ({ id: 'minucia-dole-' + (2 + i), x: -5.5, z: 7.3 - 0.95 * i, y: FLOOR, yaw: 0, does: 'dole', stays: true, with: 'minucia-dole-1', look: man(c), first: true })),
  { id: 'minucia-sit-3', x: -7.42, z: 3, y: 0.67, yaw: 1.77, does: 'sit', stays: true, look: man(BLUE) },
  { id: 'minucia-sit-4', x: -7.42, z: 1.95, y: 0.67, yaw: 1.27, does: 'sit', stays: true, look: man(GREEN) },
  { id: 'minucia-shovel-15', x: -5.72, z: -2.75, y: FLOOR, yaw: -PI / 2, does: 'shovel', stays: true, stuff: 'corn', on: [[-6.75, 0.44, -2.45], [-5.95, 0.96, -3.95]], look: man(WINE), first: true },
  { id: 'minucia-hold-16', x: -5.32, z: -4.4, y: FLOOR, yaw: -1, does: 'hold', stays: true, stuff: 'corn', on: [[-5.95, 0.96, -3.95]], look: man(GOLD), first: true },
  { id: 'minucia-write-5', x: -7.3, z: -6.9, y: FLOOR, yaw: PI / 2, does: 'write', stays: true, stands: true, look: man(WINE) },
  { id: 'minucia-wait-6', x: -6, z: -7.1, y: FLOOR, yaw: -PI / 2, does: 'wait', stays: true, look: man(RUST) },
  { id: 'minucia-wait-17', x: -4.95, z: -7.3, y: FLOOR, yaw: -PI / 2, does: 'wait', stays: true, look: man(WOOL) },
  { id: 'minucia-measure-9', x: 7.12, z: -3.25, y: FLOOR, yaw: -0.4, does: 'measure', stays: true, look: man(RED), first: true },
  { id: 'minucia-sit-7', x: 7.42, z: -7.8, y: 0.67, yaw: -1.37, does: 'sit', stays: true, look: man(GREEN) },
  { id: 'minucia-sit-8', x: 7.42, z: -6.75, y: 0.67, yaw: -1.87, does: 'sit', stays: true, look: man(GOLD) },
  { id: 'minucia-sit-11', x: 7.42, z: 6.6, y: 0.67, yaw: -1.37, does: 'sit', stays: true, look: man(GOLD) },
  { id: 'minucia-sit-12', x: 7.42, z: 7.65, y: 0.67, yaw: -1.87, does: 'sit', stays: true, look: man(GREEN) },
  { id: 'minucia-sweep-13', x: -2, z: -9, y: FLOOR, yaw: PI / 2, does: 'sweep', path: [[-2, -9], [3, -9]], look: man(WINE) },
  { id: 'minucia-walk-14', x: 0, z: 12, y: FLOOR, yaw: PI, does: 'walk', path: [[0, 12], [0, -7]], look: gown() },
] }
// The measure in both hands: dipped at a, struck level, poured out over b. w: 0 to 1, once. Returns how far it is tipped, and the pour.
const POUR = 2.4, MODII = 5 // seconds to a measure, and how many a citizen gets
function measure(q, o, w, a, b) {
  const S = q.size, dip = pulse(w, 0.02, 0.18, 0.26, 0.42), over = pulse(w, 0.42, 0.56, 0.78, 0.94), tip = pulse(w, 0.54, 0.62, 0.76, 0.84), yaw = toward(o, a), to = wrap(toward(o, b) - yaw)
  o.yaw = yaw + to * ease((w - 0.3) / 0.22) * (1 - ease((w - 0.84) / 0.16))
  o.lean = 0.1 + 0.42 * dip + 0.16 * over; o.hipL = -0.15 - 0.3 * dip; o.kneeL = 0.15 + 0.35 * dip; o.hipR = 0.06
  const at = (p) => clamp(hypot(p[0] - o.X, p[2] - o.Z), 0.4, 0.92), c = from(o, mix(mix(0.42, at(a), dip), at(b) - 0.14, over), 0, mix(mix(o.y + 1.02 * S, a[1] + 0.12, dip), b[1] + 0.34, over), {})
  for (const s of [1, -1]) hand(o, s, from({ X: c.x, Z: c.z, yaw: o.yaw }, -0.04, s * 0.2, c.y, {}), S)
  return { tip, pour: clamp((w - 0.6) / 0.2), full: w > 0.22 && w < 0.7, dip }
}
const drawMeasure = (q, o, m, b, put) => {
  const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), x = (r.x + l.x) / 2, y = (r.y + l.y) / 2, z = (r.z + l.z) / 2
  put(m.full ? 'modius' : 'modiusempty', x, y, z, o.yaw, 1.9 * m.tip + 0.7 * m.dip)
  if (m.pour > 0 && m.pour < 1) for (const k of [0, 0.5]) { const f = (m.pour * 2 + k) % 1; put('cornlump', mix(x + 0.16 * sin(o.yaw), b[0], f), mix(y, b[1] - 0.2, f * f), mix(z + 0.16 * cos(o.yaw), b[2], f), k * 5, 0, 0.7) }
}
Object.assign(routines, {
  measure: { // alone at his counter: he dips, strikes it level, and pours it back to see that the measure is true; and he looks at the sack that waits
    stay: [600, 900], works: true,
    aim: (q) => clamp(((q.t + q.seed) % 8) / POUR),
    pose(q, o) { const w = routines.measure.aim(q); q.m = measure(q, o, w, [7.08, 0.8, -2.28], [7.0, 0.8, -2.42]); if (w >= 1) o.head = 0.8 * sin(q.t * 0.8) },
    prop(q, o, put) { if (q.m) drawMeasure(q, o, q.m, [7.0, 0.8, -2.42], put) },
  },
  dole: { // the first measures out the corn; the others are the line. ring: who stands where on ROUND, in metres from the counter
    stay: [600, 900], group: 2, most: 9, works: true, GAP: 0.95, SERVED: MODII * POUR + 2.3, SET: 3.4,
    start(g) { g.long = [0]; for (const [i, a] of ROUND.entries()) { const b = ROUND[(i + 1) % ROUND.length]; g.long.push(g.long[i] + hypot(b[0] - a[0], b[1] - a[1])) } g.ring = null; g.sunk = 1 },
    put(g, m) { let i = 0; while (i < ROUND.length - 1 && m.s >= g.long[i + 1]) i++; const a = ROUND[i], b = ROUND[(i + 1) % ROUND.length], k = (m.s - g.long[i]) / (g.long[i + 1] - g.long[i]); m.x = mix(a[0], b[0], k); m.z = mix(a[1], b[1], k); return atan2(b[0] - a[0], b[1] - a[1]) },
    step(g, dt, him) {
      const D = routines.dole, L = g.long.at(-1), cart = g.long[2]
      if (!g.ring) { g.ring = g.members.slice(1); g.ring.forEach((m, i) => { m.s = (L - i * D.GAP) % L; m.at = i ? '' : 'counter'; m.v = 0; m.gait = 0; m.has = false; m.held = 0; m.yaw = D.put(g, m) }) }
      for (const [i, m] of g.ring.entries()) {
        const next = g.ring[(i + g.ring.length - 1) % g.ring.length]
        m.gait = 0
        if (m.at) {
          m.v += dt
          m.yaw += wrap((m.at === 'counter' ? atan2(OPEN[0] - m.x, OPEN[2] - m.z) : -PI / 2) - m.yaw) * min(1, dt * 7)
          if (m.v < (m.at === 'counter' ? D.SERVED : D.SET)) continue
          m.has = m.at === 'counter'; m.at = ''
        }
        const gap = (next.s - m.s + L) % L || L, stop = m.has && m.s < cart ? cart - m.s : L - m.s, go = min(1.05 * dt, max(0, gap - D.GAP), stop)
        if (go < 0.2 * dt && go < stop) continue
        const a = D.put(g, m)
        if (him && hypot(m.x + 0.6 * sin(a) - him.x, m.z + 0.6 * cos(a) - him.z) < 0.75) { if ((m.held += dt) < 3) continue } else m.held = 0 // (he waits for Lucius, but not for ever)
        m.s += go; m.gait = go / dt; m.phase += (go / 0.72) * PI
        if (m.has && m.s >= cart - 1e-6) (m.at = 'cart'), (m.v = 0)
        else if (m.s >= L - 1e-6) (m.s = 0), (m.at = 'counter'), (m.v = 0)
        const to = D.put(g, m); if (!m.at) m.yaw += wrap(to - m.yaw) * min(1, dt * 7)
      }
    },
    pose(q, o, g) {
      const D = routines.dole, S = q.size, head = g.ring?.find((m) => m.at === 'counter')
      if (q === g.members[0]) {
        const u = head ? head.v - 0.5 : -1, w = u > 0 && u < MODII * POUR ? (u % POUR) / POUR : 0
        q.m = measure(q, o, w, FRAME, OPEN); if (!w) o.head = 0.5 * sin(q.t * 0.7)
        return
      }
      if (q.gait > 0.05) stride(o, q.phase, min(1, q.gait))
      else if (!q.at) { ROUTINES.wait.pose(q, o); o.X = q.x; o.Z = q.z }
      if (q.has && !q.at) return holdUp(o, S)
      if (!q.at) { hand(o, -1, from(o, 0.3, -0.24, o.y + 0.98 * S, {}), S); return } // (the empty sack over his arm)
      const v = q.v, FULL = MODII * POUR + 0.5
      if (q.at === 'counter') {
        const lift = ease((v - FULL - 0.5) / 1), low = pulse(v, 0, 0.4, FULL + 0.4, FULL + 1.1) , b = 0.03 * sin(v * 16) * pulse(v % POUR, 2, 2.2, 2.6, 2.8)
        o.lean = 0.42 * low + 0.2 * pulse(v, FULL, FULL + 0.4, FULL + 0.7, FULL + 1.3); o.hipL = -0.3 * low; o.kneeL = 0.35 * low; o.hipR = -0.1 * low; o.kneeR = 0.2 * low
        const up = from(o, 0.3, 0.44, o.y + 1.62 * S, {})
        for (const s of [1, -1]) hand(o, s, between3(from({ X: OPEN[0], Z: OPEN[2], yaw: o.yaw }, -0.08, s * 0.27, OPEN[1] - 0.05 + b, {}), s > 0 ? up : from(o, 0.36, 0.1, o.y + 1.4 * S, {}), lift), S)
      } else {
        const down = pulse(v, 0.2, 1.1, 2.3, 3.1), press = ease((v - 1.2) / 1)
        o.lean = 0.4 * down; o.hipL = -0.3 * down; o.kneeL = 0.35 * down
        for (const s of [1, -1]) hand(o, s, between3(s > 0 && v < 1 ? from(o, 0.3, 0.44, o.y + 1.62 * S, {}) : from(o, 0.32, s * 0.24, o.y + 1 * S, {}), from(o, 0.78, s * 0.3, 1.42 - 0.24 * press, {}), down), S)
      }
    },
    props(g, put) {
      if (!g.ring) return
      const me = g.members[0], [cx, cz] = DOLE.other
      cartOf(put, DOLE.other, 1)
      if (me.pose && me.m) drawMeasure(me, me.pose, me.m, OPEN, put)
      for (const m of g.ring) {
        const o = m.pose, S = m.size, v = m.v, FULL = MODII * POUR + 0.5; if (!o) continue
        const on = from(o, 0.02, 0.42, o.y + 1.68 * S, {})
        if (m.has && !m.at) shouldered(o, S, put)
        else if (!m.at) { const l = handOf(o, -1, S); put('emptysack', l.x, l.y, l.z, o.yaw) }
        else if (m.at === 'counter') {
          if (v < FULL + 0.5) { put('opensack', OPEN[0], FLOOR, OPEN[2], 0.4, 0, 0.3 + 0.7 * ease(v / 0.45)); if (v > 0.5) put('corntop', OPEN[0], FLOOR + 0.18 + 0.5 * clamp((v - 0.5) / (MODII * POUR)), OPEN[2], 0.4, 0, 0.95) }
          else { const k = ease((v - FULL - 0.5) / 1.1), p = between3({ x: OPEN[0], y: FLOOR + 0.45, z: OPEN[2] }, on, k); put('sack', p.x, p.y + 0.1 * sin(PI * k), p.z, o.yaw, mix(-PI / 2, 0.06, k), 0.8) }
        } else { const k = ease((v - 0.2) / 0.9), p = between3(on, { x: cx, y: 1.5, z: cz }, k); put('sack', p.x, p.y + 0.08 * sin(PI * k) - 0.33 * ease((v - 1.2) / 1), p.z, mix(o.yaw, -PI / 2 + PI / 2, k), 0, 0.8) }
      }
    },
  },
})
// A hand cart along the court, and the sacks on it; whoever puts one on top presses it down between them.
export const cartOf = (put, [x, z], full = 1) => { put('handcart', x, FLOOR, z, 0); if (full) for (const [d, a] of [[-0.42, 0.15], [0.42, -0.2]]) put('sack', x + 0.02, FLOOR + 0.98, z + d, PI / 2 + a, 0, 0.72); if (full) put('sack', x, 1.17, z, 0, 0, 0.78) }
goods.push((one, { W, PALE }) => {
  const GRAIN = 0xe0b24a
  const tub = (m, full) => { m.lathe([[0, -0.14, 0, 0.7, W], [0.15, -0.14, 0, 0.9, W], [0.17, -0.04, 0, 1, 0x6d7478], [0.172, 0, 0, 1, W], [0.18, 0.13, 0, 0.6, W], [0.15, 0.12, 0, 0.6, W], [0, full ? 0.13 : -0.08]], 8); if (full) m.lathe([[0.155, 0.12, 0, 1, GRAIN], [0, 0.16]], 8) }
  one('modius', (m) => tub(m, true)); one('modiusempty', (m) => tub(m, false))
  one('emptysack', (m) => { m.box(0, -0.16, 0, 0.3, 0.4, 0.07, 0, 1, 0xcdb088); m.box(0, 0.03, 0.03, 0.31, 0.06, 0.14, 0, 0.9, 0xb1946c) })
  one('handcart', (m) => { // 1.9 m along z, its shafts to -z
    m.box(0, 0.58, 0, 1.0, 0.08, 1.8, 0, 1, PALE); for (const s of [-1, 1]) { m.box(s * 0.5, 0.75, 0, 0.06, 0.28, 1.8, 0, 1, W); m.box(s * 0.36, 0.5, -1.35, 0.06, 0.06, 1.1, 0, 1, PALE); const N = 8, X = s * 0.6, p = (i) => [X, 0.44 + 0.44 * cos((i * 2 * PI) / N), 0.1 + 0.44 * sin((i * 2 * PI) / N)]; for (let i = 0; i < N; i++) { m.tri([X, 0.44, 0.1], p(i), p(i + 1), 0, i % 2 ? 1 : 0.86, W) } }
    m.box(0, 0.75, 0.9, 1.0, 0.28, 0.06, 0, 1, W); m.box(0, 0.28, -0.75, 0.07, 0.56, 0.07, 0, 0.9, W)
  })
})
