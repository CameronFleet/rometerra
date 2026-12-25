// The people of the Emporium: see living.js, which takes these in. Pure, but for `things`.
// One long haulway runs through the middle of the lot (kit-farms.js, x -5.2 to 5.2). North of its middle a gang unloads jars: two men
// walk a capstan round and the crane lifts six jars out of a high wagon, a third swings its arm over by the tail, four pass the jars
// from hand to hand into a crate of straw, and a clerk keeps the tally. All seven go by one clock, g.q (see `state`).
import { ROUTINES, blank, tools } from './routines.js'

const { sin, cos, PI, floor, hypot, atan2, min, max, ceil } = Math
const { clamp, ease, mix, hand, wrap, stride, idle } = tools
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c) => ({ dress: 'tunic', c }), F = 0.09 // F: the haulway's floor over the ground

// ---- Where things stand, in the lot's metres.
export const QUAY = { mast: [3.6, -37], arm: 2.6, wagon: [1, -37], land: [4.24, -34.48], drum: [3.1, -41.4], r: 1.35, bar: 1.02, crate: [4.3, -27.2], men: [[4.4, -33.2], [4.3, -31.65], [4.2, -30.1], [4.2, -28.55]] }
const { mast: M, arm: ARM, drum: D, men: MEN } = QUAY
const LOW = 0.68, HIGH = 2.6, LAND = F + 0.05, FROM = -PI / 2, OVER = atan2(QUAY.land[0] - M[0], QUAY.land[1] - M[1]) // the load's board: in the wagon, up, on the ground; the arm's two ways
export const JARS = 6, PASS = 1.35 // seconds from one pair of hands to the next
const PARTS = [['raise', 6.5], ['over', 3.6], ['down', 6], ['empty', (2 * JARS - 1) * PASS], ['lift', 5], ['back', 3.4], ['sink', 5], ['load', 2]]
const TURNS = { raise: 1, down: 1, lift: 1, sink: 1 }
export const CYCLE = PARTS.reduce((n, q) => n + q[1], 0), EMPTY = PARTS.slice(0, 3).reduce((n, q) => n + q[1], 0)
const even = (f) => { const e = 0.14; f = clamp(f); return f < e ? (f * f) / (2 * e * (1 - e)) : f > 1 - e ? 1 - ((1 - f) ** 2) / (2 * e * (1 - e)) : (f - e / 2) / (1 - e) } // (off, steady, and to a stop)
// Where the crane is at second q of its round. h: the board's height; jib: the way its arm points; a: how far the capstan is turned.
const S = { part: '', f: 0, h: 0, jib: 0, a: 0, turning: false, full: false, u: 0 }
export function state(q) {
  let u = ((q % CYCLE) + CYCLE) % CYCLE, i = 0
  S.u = u - EMPTY
  while (i < PARTS.length - 1 && u >= PARTS[i][1]) u -= PARTS[i++][1]
  const n = (S.part = PARTS[i][0]), f = (S.f = u / PARTS[i][1]), k = even(f)
  S.h = n === 'raise' ? mix(LOW, HIGH, k) : n === 'down' ? mix(HIGH, LAND, k) : n === 'empty' ? LAND : n === 'lift' ? mix(LAND, HIGH, k) : n === 'sink' ? mix(HIGH, LOW, k) : n === 'load' ? LOW : HIGH
  S.jib = n === 'over' ? mix(FROM, OVER, k) : n === 'down' || n === 'empty' || n === 'lift' ? OVER : n === 'back' ? mix(OVER, FROM, k) : FROM
  S.a = (S.h - LOW) * 1.5
  S.turning = !!TURNS[n]
  S.full = i < 3
  return S
}
// Who pushes a bar of the capstan: where he stands and the way he looks. off: which bar.
export const atBar = (a, off, r = QUAY.r) => { const w = a + off; return { x: D[0] + r * sin(w) - 0.5 * cos(w), z: D[1] + r * cos(w) + 0.5 * sin(w), yaw: wrap(w + PI / 2) } }

// Jar number j, `u` seconds after the board came down: on the board, in somebody's hands, or (null) down in the straw.
const slot = (j) => (j === 5 ? [0, 0] : [0.38 * sin(j * 1.257 + 0.5), 0.38 * cos(j * 1.257 + 0.5)])
const HOLD = 0.72, HAND = 0.52 // a jar's foot when it is carried; where on it his hands are
const mid = (i) => [(MEN[i][0] + MEN[i + 1][0]) / 2 - 0.45, (MEN[i][1] + MEN[i + 1][1]) / 2]
const from = (i, j) => (i ? mid(i - 1) : [QUAY.land[0] + slot(j)[0], QUAY.land[1] + slot(j)[1]])
const into = (i, j) => (i < MEN.length - 1 ? mid(i) : [QUAY.crate[0] - 0.4 + 0.16 * j, QUAY.crate[1] - 0.25 + 0.2 * (j % 2)])
const P = { x: 0, y: 0, z: 0 }
function passed(i, j, f, back) { // man i with jar j, f of the way; back: his empty hands on their way to the next one
  const a = from(i, back ? j + 1 : j), b = into(i, j), last = i === MEN.length - 1
  const k = back ? 1 - ease(f) : ease(i ? (last ? f / 0.7 : f) : (f - 0.3) / 0.7)
  P.x = mix(a[0], b[0], k) - 0.1 * sin(PI * k); P.z = mix(a[1], b[1], k)
  P.y = HOLD
  if (!i) P.y = back ? mix(LAND + 0.05, HOLD, clamp(k * 1.6)) : mix(LAND + 0.05, HOLD, ease(f / 0.5))
  if (last) P.y = back ? HOLD - 0.35 * clamp(k * 3 - 2) : mix(HOLD, -0.16, ease((f - 0.6) / 0.4))
  return P
}
export function jarAt(j, u) {
  const k = u / PASS - 2 * j, i = floor(k)
  if (k < 0) { const [x, z] = slot(j); P.x = QUAY.land[0] + x; P.z = QUAY.land[1] + z; P.y = LAND + 0.05; return P }
  return i < MEN.length ? passed(i, j, k - i, false) : null
}
const A = blank(), LIMBS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head']
export const handsOn = (q, u) => { const i = q.place.n, k = u / PASS - i, j = floor(k / 2), n = floor(k); return k > -0.7 && k < 0 ? { p: passed(i, 0, 0, false), loaded: false } : k >= 0 && k < 2 * JARS ? { p: passed(i, min(j, JARS - 1), k - n, n % 2 === 1), loaded: n % 2 === 0 } : null }

const quay = { // place.role: 'turn' (off: his bar), 'guide', 'pass' (n: which in the row)
  stay: [600, 900], group: 7, most: 7, works: true,
  start(g) { g.q = 7; g.guest = false },
  // (the clock runs on when one of them looks up: seven men don't stop for that. With Lucius at the capstan the row makes haste.)
  step(g, dt) { const s = state(g.q); g.q = (g.q + dt * (g.guest && !s.turning ? 1.5 : 1)) % CYCLE },
  pose(q, o, g) {
    const s = state(g.q), role = q.place.role, S1 = q.size
    if (role === 'turn') {
      const b = atBar(s.a, q.place.off), push = s.turning ? min(1, min(s.f, 1 - s.f) * 9) : 0
      o.X = b.x; o.Z = b.z; o.yaw = b.yaw
      if (push) stride(o, (s.a * QUAY.r * PI) / 0.72 + q.place.off, push)
      else (o.hipR = -0.22), (o.kneeR = 0.3), (o.hipL = 0.06)
      o.lean = mix(0.16 + 0.02 * sin(q.t * 1.7), 0.42, push); o.y -= 0.04 * push
      grip(o, b, D, s.a + q.place.off, QUAY.bar, S1)
      o.head = push ? 0 : 0.6 * sin(q.t * 0.6 + q.seed)
    } else if (role === 'guide') {
      const w = s.jib + PI, x = M[0] + 1.15 * sin(w), z = M[1] + 1.15 * cos(w), on = s.part === 'over' || s.part === 'back', push = on ? min(1, min(s.f, 1 - s.f) * 9) : 0, way = s.part === 'back' ? -1 : 1
      // He stands behind the tail and pushes it over; back again he draws it after him.
      o.X = x - 0.5 * cos(w); o.Z = z + 0.5 * sin(w); o.yaw = w + PI / 2
      if (push) stride(o, (s.jib * 1.15 * PI) / 0.62, push)
      o.lean = mix(0.06, 0.3 * way, push); if (way < 0) o.lean = mix(0.06, -0.12, push)
      grip(o, { yaw: o.yaw }, M, w, 1.12, S1)
      o.head = on ? 0.2 : 0.5 * sin(q.t * 0.4)
    } else {
      const m = handsOn(q, s.u), i = q.place.n, k = s.u / PASS - i, w = m ? min(ease((k + 0.7) / 0.6), 1 - ease((k - 2 * JARS + 1) / 0.9)) : 0
      idle(q, A)
      if (i % 2) (A.armR = A.armL = -0.55), (A.elbR = A.elbL = -1.75), (A.outR = A.outL = -0.25) // arms folded
      const n = m ? 1 : 0
      if (n) {
        const { p, loaded } = m, a = atan2(p.x - o.X, p.z - o.Z), low = clamp((HOLD - p.y) / 0.8)
        const go = clamp(hypot(p.x - o.X, p.z - o.Z) - 0.46, 0, 0.8) * w // (a step towards it)
        o.X += go * sin(a); o.Z += go * cos(a)
        o.yaw += clamp(wrap(a - o.yaw), -1.5, 1.5) * 0.92 * w
        o.lean = 0.08 + 0.75 * low; o.hipR = -0.12 - 0.5 * low - 0.4 * go; o.hipL = 0.1 - 0.3 * low + 0.6 * go; o.kneeR = 0.15 + 0.75 * low; o.kneeL = 0.1 + 0.6 * low; o.y -= 0.09 * low
        const wide = loaded ? 0.17 : 0.24, c = cos(o.yaw), d = sin(o.yaw), y = max(p.y + HAND, i === 3 ? 0.86 : 0.5)
        for (const r of [1, -1]) hand(o, r, { x: p.x - r * wide * c, y, z: p.z + r * wide * d }, S1)
        o.head = 0
      }
      for (const l of LIMBS) o[l] = mix(A[l], n ? o[l] : A[l], w)
    }
  },
  props(g, put) {
    const s = state(g.q), [mx, mz] = M, tx = mx + ARM * sin(s.jib), tz = mz + ARM * cos(s.jib)
    put('mast', mx, F, mz); put('jib', mx, F + 4.3, mz, s.jib); put('bar', mx, 1.12, mz, s.jib + PI, 0, 1.4)
    put('wagon', QUAY.wagon[0], F, QUAY.wagon[1]); put('crate', QUAY.crate[0], F, QUAY.crate[1])
    put('capstan', D[0], F, D[1], s.a)
    for (const off of [0, PI / 2, PI, -PI / 2]) put('bar', D[0], QUAY.bar, D[1], s.a + off, 0, 1.6)
    line(put, tx, F + 4.75, tz, tx, s.h + 1.5, tz); line(put, mx, F + 4.55, mz, tx, F + 4.95, tz); line(put, mx, 0.3, mz - 0.2, D[0] + 0.2, 0.3, D[1])
    put('sling', tx, s.h, tz, s.jib)
    for (let j = 0; j < JARS; j++) {
      if (s.full) { const [x, z] = slot(j), a = s.jib - OVER, c = cos(a), n = sin(a); put('jar', tx + x * c + z * n, s.h + 0.05, tz + z * c - x * n, j); continue }
      if (s.u < 0 || s.part === 'load') { if (s.part === 'load') { const [x, z] = slot(j), a = FROM - OVER, c = cos(a), n = sin(a); put('jar', tx + x * c + z * n, s.h + 0.05, tz + z * c - x * n, j) } continue }
      const p = jarAt(j, s.u); if (p) put('jar', p.x, p.y, p.z, j)
    }
  },
}
// Both hands on a bar that goes out from `hub` the way w.
const G = { x: 0, y: 0, z: 0 }
function grip(o, b, hub, w, y, size) { const r0 = (o.X - hub[0]) * sin(w) + (o.Z - hub[1]) * cos(w); for (const s of [1, -1]) { const r = r0 + s * 0.24; G.x = hub[0] + r * sin(w); G.z = hub[1] + r * cos(w); G.y = y; hand(o, s, G, size) } }
// A rope from one point to another, in lengths of a metre or so.
export function line(put, x, y, z, X, Y, Z) {
  const l = hypot(X - x, Y - y, Z - z), n = max(1, ceil(l / 1.2)), yaw = atan2(X - x, Z - z), pitch = -Math.asin((Y - y) / (l || 1))
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; put('rope', mix(x, X, k), mix(y, Y, k), mix(z, Z, k), yaw, pitch, l / n) }
}
export const routines = { quay }

const turn = (off, i, c) => ({ id: 'emporium-quay-' + i, ...(({ x, z, yaw }) => ({ x: +x.toFixed(2), z: +z.toFixed(2), yaw: +yaw.toFixed(3) }))(atBar(0, off)), role: 'turn', off, look: man(c) })
const emporium = () => [
  ...[turn(0, 1, GREEN), turn(PI, 2, RUST),
    { id: 'emporium-quay-3', x: 4.75, z: -36.5, yaw: PI, role: 'guide', look: man(BLUE) },
    ...MEN.map(([x, z], n) => ({ id: 'emporium-quay-' + (4 + n), x, z, yaw: -PI / 2, role: 'pass', n, look: man([GOLD, WINE, WOOL, RED][n]) }))].map((q) => ({ ...q, y: F, does: 'quay', stays: true, with: q.id === 'emporium-quay-1' ? undefined : 'emporium-quay-1', first: true })),
  { id: 'emporium-write-8', x: 2.6, z: -26.5, y: F, yaw: 1.95, does: 'write', stays: true, stands: true, look: man(WOOL), first: true },
  // the rest of the long way: somebody fetches, somebody sweeps up grain
  { id: 'emporium-carry-9', x: -2.4, z: -14, y: F, yaw: 0, does: 'carry', load: 'basket', path: [[-2.4, -14], [-2.4, 34]], look: man(BLUE) },
  { id: 'emporium-carry-10', x: 2.8, z: 62, y: F, yaw: 0, does: 'carry', load: 'basket', path: [[2.8, 62], [2.6, 24]], look: man(GREEN) },
  { id: 'emporium-sweep-11', x: 4, z: 12, y: F, yaw: 0, does: 'sweep', path: [[4, 12], [4, 20]], look: man(GOLD) },
  { id: 'emporium-write-12', x: -4.6, z: 46, y: F, yaw: PI / 2, does: 'write', stays: true, stands: true, look: man(WOOL) },
  { id: 'emporium-carry-13', x: -1.2, z: -62, y: F, yaw: 0, does: 'carry', load: 'basket', path: [[-1.2, -62], [-1.2, -92]], look: man(RED) },
  { id: 'emporium-walk-14', x: 0, z: 90, y: F, yaw: PI, does: 'walk', path: [[0, 90], [0, 120]], look: { dress: 'long', c: WOOL } },
]
export const places = { emporium: { list: emporium, laid: F } }

export const things = (one, { W, PALE, HEMP, IRON }) => {
  const CLAY = 0xc56b3c, STRAW = 0xe3c06a
  one('jar', (m) => { m.lathe([[0.04, 0, 0, 0.8, CLAY], [0.14, 0.2, 0, 0.95, CLAY], [0.18, 0.44, 0, 1.05, CLAY], [0.15, 0.62, 0, 1, CLAY], [0.065, 0.72, 0, 0.95, CLAY], [0.065, 0.87, 0, 1.1, 0xe0a06a], [0.09, 0.9, 0, 0.45, W], [0, 0.89]], 7); for (const s of [-1, 1]) m.quad([s * 0.07, 0.86, 0.02], [s * 0.15, 0.82, 0.02], [s * 0.15, 0.62, 0.02], [s * 0.12, 0.62, 0.02], 0, 0.85, CLAY) })
  one('sling', (m) => { m.box(0, 0, 0, 1.15, 0.09, 1.15, 0, 1, PALE); for (const x of [-1, 1]) for (const z of [-1, 1]) m.quad([x * 0.54, 0.04, z * 0.5], [x * 0.5, 0.04, z * 0.54], [-0.02 * z, 1.55, 0.02 * x], [0.02 * z, 1.55, -0.02 * x], 0, 1, HEMP); m.box(0, 1.52, 0, 0.1, 0.18, 0.1, 0, 1, IRON) })
  one('mast', (m) => { m.box(0, 2.45, 0, 0.26, 4.9, 0.26, 0, 1, W); m.box(0, 0.1, 0, 1.7, 0.2, 0.24, 0, 0.9, W); m.box(0, 0.1, 0, 0.24, 0.2, 1.7, 0, 0.9, W); for (const y of [0.9, 4.1]) m.box(0, y, 0, 0.32, 0.12, 0.32, 0, 1, IRON) })
  one('jib', (m) => { m.quad([-0.08, 0.1, 0], [0.08, 0.1, 0], [0.08, 0.5, 2.7], [-0.08, 0.5, 2.7], 0, 1.1, PALE); m.quad([-0.08, -0.08, 0], [0.08, -0.08, 0], [0.08, 0.32, 2.7], [-0.08, 0.32, 2.7], 0, 0.75, PALE); for (const x of [-0.08, 0.08]) { m.quad([x, -0.08, 0], [x, 0.1, 0], [x, 0.5, 2.7], [x, 0.32, 2.7], 0, 0.95, PALE); m.quad([x, -1.3, 0.1], [x, -1.1, 0.1], [x, 0.24, 1.7], [x, 0.06, 1.7], 0, 0.9, PALE) } m.box(0, 0.36, 2.6, 0.2, 0.3, 0.26, 0, 1, W) })
  one('capstan', (m) => { m.lathe([[0.42, 0, 0, 0.85, W], [0.3, 0.14, 0, 1, HEMP], [0.27, 0.5, 0, 0.9, HEMP], [0.3, 0.52, 0, 1, W], [0.24, 0.86, 0, 1, W], [0.3, 0.87, 0, 0.9, IRON], [0.3, 1.02, 0, 1.1, W], [0, 1.03]], 8) })
  one('wagon', (m) => { // high wicker sides; the way it goes is z
    m.box(0, 0.6, 0, 1.66, 0.1, 2.3, 0, 0.8, W)
    for (const s of [-1, 1]) { m.box(s * 0.83, 1.3, 0, 0.07, 1.36, 2.36, 0, 1, HEMP); m.box(0, 1.3, s * 1.15, 1.66, 1.36, 0.07, 0, 0.92, HEMP); m.box(s * 0.84, 1.98, 0, 0.12, 0.09, 2.44, 0, 1, W); m.box(0, 1.98, s * 1.16, 1.76, 0.09, 0.12, 0, 1, W); for (const z of [-0.75, 0, 0.75]) m.box(s * 0.875, 1.3, z, 0.04, 1.3, 0.09, 0, 1, W) }
    for (const x of [-1, 1]) for (const z of [-0.68, 0.68]) for (let i = 0; i < 9; i++) { const a = (i * 2 * PI) / 9, b = ((i + 1) * 2 * PI) / 9, r = 0.46, q = (w, R) => [x * 1.0, 0.46 + R * cos(w), z + R * sin(w)]; m.tri(q(a, r), q(b, r), [x * 1.0, 0.46, z], 0, i % 3 ? 0.8 : 1, PALE); m.quad(q(a, r), q(b, r), [x * 0.9, 0.46 + r * cos(b), z + r * sin(b)], [x * 0.9, 0.46 + r * cos(a), z + r * sin(a)], 0, 0.8, IRON) }
  })
  one('crate', (m) => { for (const s of [-1, 1]) { m.box(s * 0.72, 0.4, 0, 0.08, 0.8, 1.5, 0, 1, PALE); m.box(0, 0.4, s * 0.72, 1.4, 0.8, 0.08, 0, 0.92, PALE); m.box(s * 0.77, 0.42, 0, 0.04, 0.12, 1.5, 0, 1, W); m.box(0, 0.42, s * 0.77, 1.5, 0.12, 0.04, 0, 1, W) } m.lathe([[1.0, 0.66, 0, 1, STRAW], [0.4, 0.78, 0, 1.08, STRAW], [0, 0.74]], 4, { turn: PI / 4 }); for (const [x, z, a] of [[0.4, 0.4, 0.3], [-0.45, 0.35, -0.2], [0.1, 0.5, 0.1]]) m.lathe([[0.14, 0.6, 0, 1, CLAY], [0.06, 0.78, 0, 1, CLAY], [0.06, 0.9, 0, 1.1, 0xe0a06a], [0.09, 0.93, 0, 0.45, W], [0, 0.92]], 6, { x, z, turn: a }) })
}
