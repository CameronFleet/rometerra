// The people of the porticoes: Salt, Livia, Octavius, Philippus, Minucius: see living.js, which takes these in. Pure, but for `things`.
// Each portico is a part of its own below: its places, its routines and its things; none needs another.
import { tools } from './routines.js'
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
  { ...team('southporticus', 7, bay(MINE), WOOL, RED, true, NEAR)[1], role: 'mine' },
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
    prop(q, o, put) { if (q.place.role === 'mine') { const [u, v] = pit(bay(MINE), NEAR).heap; return put('saltheap', u, SALT, v, 0.5) } const [x, y, z] = q.place.on[0], floorY = q.place.y; put('opensack', x, floorY, z, o.yaw); put((q.place.stuff || 'salt') + 'top', x, y - 0.2, z, 0.4) },
  },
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
goods.push((one, { PALE, IRON }) => {
  const CLOTH = 0xcdb088, DIM = 0xb1946c, SALTY = 0xfbf7ea, SHADY = 0xe3dcc8
  const shape = [[0, -0.6], [0.2, -0.56], [0.3, -0.3], [0.31, 0.25], [0.12, 0.5], [0.17, 0.62], [0, 0.63]]
  one('sack', (m) => { // (a full one, tied: lying along z)
    const N = 7, p = ([r, z], i) => [sin((i * 2 * PI) / N) * r, cos((i * 2 * PI) / N) * r * 0.8, z]
    for (let k = 0; k + 1 < shape.length; k++) for (let i = 0; i < N; i++) { const a = p(shape[k], i), b = p(shape[k], i + 1), c = p(shape[k + 1], i + 1), d = p(shape[k + 1], i), hue = k === 3 ? DIM : (i + k) % 3 ? CLOTH : 0xc3a57c; if (shape[k][0]) m.tri(a, b, c, 0, 1, hue); if (shape[k + 1][0]) m.tri(a, c, d, 0, 1, hue) }
  })
  one('opensack', (m) => { m.lathe([[0.24, 0, 0, 0.9, DIM], [0.33, 0.22, 0, 1, CLOTH], [0.29, 0.6, 0, 1, CLOTH], [0.31, 0.78, 0, 1.1, 0xdcc299], [0.27, 0.8, 0, 0.6, DIM], [0.24, 0.45]], 8) })
  const heaps = (k, a, b) => { one(k + 'lump', (m) => m.lathe([[0, -0.05, 0, 0.9, b], [0.13, -0.03, 0, 1, b], [0.1, 0.05, 0, 1, a], [0, 0.1]], 6, { sz: 1.2 })); one(k + 'top', (m) => m.lathe([[0.27, 0, 0, 1, b], [0.15, 0.09, 0, 1, a], [0, 0.13]], 8)) }
  heaps('salt', SALTY, SHADY)
  one('saltheap', (m) => m.lathe([[1.0, 0, 0, 0.9, SHADY], [0.7, 0.34, 0, 1, SALTY], [0.3, 0.72, 0, 1, SALTY], [0, 0.85]], 9))
  one('shovel', (m) => { m.box(0, 0, 0.45, 0.05, 0.05, 1.0, 0, 1, PALE); m.box(0, 0, -0.06, 0.2, 0.05, 0.05, 0, 1, PALE); m.box(0, -0.015, 1.12, 0.27, 0.03, 0.36, 0, 1, 0xb98a56); m.box(0, -0.015, 1.31, 0.27, 0.035, 0.04, 0, 1, IRON); for (const s of [-1, 1]) m.box(s * 0.135, 0.02, 1.1, 0.03, 0.08, 0.34, 0, 0.9, 0xa87a48) })
})
