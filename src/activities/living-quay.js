// The people of the Emporium and of the mint beside Juno Moneta: see living.js, which takes these in. Pure, but for `things`.
// One long haulway runs through the middle of the lot (kit-farms.js, x -5.2 to 5.2). North of its middle a gang unloads jars: two men
// walk a capstan round and the crane lifts six jars out of a high wagon, a third swings its arm over by the tail, four pass the jars
// from hand to hand into a crate of straw, and a clerk keeps the tally. All seven go by one clock, g.q (see `state`).
import { ROUTINES, blank, tools } from '../people/routines.js'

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

// ---- The mint. An anvil and three men: one lays the hot blank on the die with his tongs, one holds the punch on it, one strikes twice.
// At the second anvil the striker's place is empty: there they wait, until Lucius takes the hammer (lend-quay.js; g.guest).
export const ANVILS = { a: [7.8, 1.1], b: [7.8, 5.3] }, ROUND = 5.2, BLOWS = [2.2, 3.1], TOP = F + 0.8 // seconds for one coin; when the hammer falls; the lower die's face
// A point by an anvil as its striker sees it, who looks along +z: l to his left, y up, f beyond it.
const by = ([x, z], l, y, f, p = {}) => { p.x = x + l; p.y = y; p.z = z + f; return p }
// How far the hammer is drawn back at second t of a round: 0 on the punch, 1 up behind his shoulder.
export const swung = (t) => { let k = 0.12; for (const b of BLOWS) { const u = t - b; if (u > -0.72 && u <= 0) k = u < -0.2 ? mix(0.12, 1, ease((u + 0.72) / 0.5)) : 1 - ((u + 0.2) / 0.2) ** 2; else if (u > 0 && u < 0.18) k = 0.12 * (u / 0.18) } return k }
const FIRE = [-1.55, F + 0.68, 0.62], DISH = [-0.8, F + 0.56, 0.72], DIE = [0, TOP + 0.02, 0], NEAR = [-0.42, TOP + 0.3, 0.12]
const WAY = [[0, FIRE], [0.75, DIE], [0.95, DIE], [1.3, NEAR], [3.5, NEAR], [3.9, DIE], [4.05, DIE], [4.6, DISH], [4.75, DISH], [ROUND, FIRE]]
const tip = (at, t, p) => { let i = 0; while (i < WAY.length - 2 && t >= WAY[i + 1][0]) i++; const [t0, a] = WAY[i], [t1, b] = WAY[i + 1], k = ease((t - t0) / (t1 - t0)); return by(at, mix(a[0], b[0], k), mix(a[1], b[1], k) + 0.22 * sin(PI * k) * hypot(a[0] - b[0], a[2] - b[2]), mix(a[2], b[2], k), p) }
const punchAt = (at, t, p) => { const k = ease((t - 1.15) / 0.4) * (1 - ease((t - 3.3) / 0.35)); return by(at, mix(0.42, 0, k), mix(TOP + 0.16, TOP + 0.03, k), mix(0.1, 0, k), p) }
const T1 = {}, T2 = {}
const mint = { // place.role: 'strike', 'hold', 'feed'; place.at: which anvil
  stay: [600, 900], group: 2, most: 3, works: true,
  start(g) { g.free = !g.places.some((b) => b.role === 'strike'); g.q = g.free ? ROUND : g.seed % ROUND; g.guest = false; g.n = 0; g.struck = 0 },
  step(g, dt) {
    if (g.free && !g.guest && g.q >= ROUND) return
    const was = g.q
    g.q += dt
    if (was < BLOWS[0] && g.q >= BLOWS[0]) g.struck = !g.free || g.guest
    if (g.q >= ROUND) { g.n++; g.q = g.free && !g.guest ? ROUND : g.q - ROUND; g.struck = false }
  },
  pose(q, o, g) {
    const at = ANVILS[q.place.at], t = g.q, S1 = q.size, role = q.place.role, rest = g.free && t >= ROUND
    if (role === 'strike') {
      const k = swung(t), { grip } = hammer(at, k), c = cos(o.yaw)
      o.lean = mix(0.3, -0.1, k); o.hipR = 0.22; o.kneeR = 0.1; o.hipL = mix(-0.42, -0.3, k); o.kneeL = mix(0.4, 0.2, k); o.y -= 0.03
      hand(o, 1, grip, S1); T1.x = grip.x + 0.03 * c; T1.y = mix(grip.y, grip.y + 0.17, k); T1.z = grip.z + mix(0.2, 0.05, k); hand(o, -1, T1, S1)
      o.head = 0
    } else if (role === 'hold') {
      const p = punchAt(at, rest ? 0 : t, T1)
      tools.seated(o, 0.35)
      o.lean = 0.3 + (rest ? 0.05 * sin(q.t * 0.8) : 0)
      hand(o, 1, { x: p.x + 0.07, y: p.y + 0.1, z: p.z + 0.06 }, S1); hand(o, -1, { x: p.x + 0.1, y: p.y + (rest ? 0.02 : 0.12), z: p.z - 0.08 }, S1)
      o.head = rest ? 0.7 * sin(q.t * 0.4) : 0
    } else {
      const p = feed(at, g, q.t, T1), a = atan2(p.x - o.X, p.z - o.Z), e = grab(o, p)
      o.yaw += clamp(wrap(a - o.yaw), -1.6, 1.6) * 0.8
      o.lean = 0.2 + 0.14 * clamp((1.1 - p.y) * 2); o.hipL = -0.25; o.kneeL = 0.2; o.hipR = 0.12
      hand(o, 1, e, S1); hand(o, -1, { x: e.x + 0.1 * cos(o.yaw), y: e.y - 0.02, z: e.z - 0.1 * sin(o.yaw) }, S1)
      o.head = rest ? 0.5 * sin(q.t * 0.5 + 1) : 0
    }
  },
  props(g, put) {
    const at = ANVILS[g.places[0].at], t = g.q, rest = g.free && t >= ROUND, [x, z] = at
    put('anvil', x, F, z); put('stool', x + 0.98, F, z + 0.05); put('brazier', x + FIRE[0], F, z + FIRE[2]); put('dish', x + DISH[0], F, z + DISH[2])
    const p = punchAt(at, rest ? 0 : t, T1); put('punch', p.x, p.y, p.z)
    const f = g.members[g.places.findIndex((b) => b.role === 'feed')], s = g.members[g.places.findIndex((b) => b.role === 'strike')]
    if (s) { const h = hammer(at, swung(t)); put('hammer', h.grip.x, h.grip.y, h.grip.z, 0, h.pitch) }
    if (f?.pose) { const e = feed(at, g, f.t, T1), h = grab(f.pose, e); tools.along(put, 'tongs', h, e) ; if (!rest && (t < 0.85 || (t > 3.95 && t < 4.65))) put(t < 1 || !g.struck ? 'blank' : 'coin', e.x, e.y - 0.02, e.z) }
    if (!rest && t >= 0.85 && t <= 3.95) put(g.struck && t > BLOWS[1] ? 'coin' : 'blank', x, TOP + 0.005, z)
  },
}
const feed = (at, g, t, p) => { const q = g.free && g.q >= ROUND ? tip(at, 0, p) : tip(at, g.q % ROUND, p); if (g.free && g.q >= ROUND) (q.x += 0.1 * sin(t * 1.4)), (q.z += 0.07 * cos(t * 1.9)); return q } // (at rest he stirs the coals)
const grab = (o, p) => { const dx = o.X - p.x, dz = o.Z - p.z, l = hypot(dx, dz) || 1; return { x: p.x + (dx / l) * 0.5, y: p.y + 0.28, z: p.z + (dz / l) * 0.5 } }
const hammer = (at, k) => ({ grip: by(at, -0.06 - 0.24 * k, mix(TOP + 0.33, F + 1.62, k), mix(-0.44, -0.8, k), T2), pitch: -2.25 * k })
export const routines = { quay, mint }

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
const crew = (at, from, list) => list.map(([role, l, f, yaw, c, y = F], i) => ({ id: 'moneta-mint-' + (from + i), x: ANVILS[at][0] + l, z: ANVILS[at][1] + f, y, yaw, does: 'mint', role, at, stays: true, first: true, with: i ? 'moneta-mint-' + from : undefined, look: man(c) }))
const HOLDER = [0.98, 0.05, -PI / 2], FEEDER = [-1.0, 0.0, PI / 2]
const moneta = () => [
  ...crew('a', 1, [['strike', 0, -0.95, 0, RUST], ['hold', ...HOLDER, BLUE, F + 0.32], ['feed', ...FEEDER, GREEN]]),
  ...crew('b', 4, [['hold', ...HOLDER, GOLD, F + 0.32], ['feed', ...FEEDER, WINE]]),
  { id: 'moneta-write-6', x: 9.9, z: -0.3, y: F, yaw: -PI / 2 + 0.6, does: 'write', stays: true, stands: true, look: man(WOOL), first: true },
  { id: 'moneta-carry-7', x: 10.9, z: -1.2, y: F, yaw: 0, does: 'carry', load: 'basket', path: [[10.9, -1.2], [10.9, 1.8]], look: man(BLUE) },
]
export const places = { emporium: { list: emporium, laid: F }, moneta: { list: moneta, laid: F } }

export const things = (one, { W, BRONZE, PALE, HEMP, IRON }) => {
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
  const EMBER = 0xff8a3c, SILVER = 0xf4f6f8
  one('anvil', (m) => { m.lathe([[0.34, 0, 0, 0.85, W], [0.3, 0.52, 0, 1.1, PALE], [0, 0.52]], 8); m.box(0, 0.63, 0, 0.36, 0.22, 0.36, 0, 1, IRON); m.lathe([[0.1, 0.74, 0, 1.2, IRON], [0.1, 0.8, 0, 1.4, IRON], [0, 0.8]], 7) })
  one('stool', (m) => { m.box(0, 0.29, 0, 0.4, 0.07, 0.4, 0, 1, PALE); for (const x of [-0.14, 0.14]) for (const z of [-0.14, 0.14]) m.box(x, 0.13, z, 0.06, 0.26, 0.06, 0, 0.9, W) })
  one('punch', (m) => { m.lathe([[0.075, 0, 0, 1.2, IRON], [0.075, 0.2, 0, 1, IRON], [0.095, 0.24, 0, 1.3, IRON], [0, 0.25]], 7) })
  one('hammer', (m) => { m.box(0, 0, 0.2, 0.05, 0.05, 0.62, 0, 1, PALE); m.box(0, 0, 0.44, 0.15, 0.3, 0.15, 0, 1.05, IRON) })
  one('tongs', (m) => { for (const s of [-1, 1]) { m.quad([s * 0.06, 0.015, -0.12], [s * 0.035, 0.015, -0.12], [-s * 0.01, 0.015, 0.34], [s * 0.015, 0.015, 0.34], 0, 1, IRON); m.quad([s * 0.015, 0.015, 0.34], [-s * 0.01, 0.015, 0.34], [s * 0.045, 0.015, 0.42], [s * 0.07, 0.015, 0.42], 0, 1.1, IRON); m.quad([s * 0.07, 0.015, 0.42], [s * 0.045, 0.015, 0.42], [s * 0.02, 0.015, 0.52], [s * 0.045, 0.015, 0.52], 0, 1.2, IRON) } })
  one('blank', (m) => m.lathe([[0.07, 0, 0, 1, EMBER], [0.07, 0.03, 0, 1.2, EMBER], [0, 0.03]], 8))
  one('coin', (m) => m.lathe([[0.075, 0, 0, 0.8, SILVER], [0.075, 0.022, 0, 1, SILVER], [0, 0.022]], 8))
  one('dish', (m) => { m.lathe([[0.2, 0, 0, 0.85, W], [0.17, 0.38, 0, 1, W], [0.3, 0.52, 0, 1.1, BRONZE], [0.27, 0.53, 0, 0.8, BRONZE], [0.1, 0.45]], 8); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.15 : 0; m.box(r * cos(a), 0.49 + 0.012 * i, r * sin(a), 0.11, 0.025, 0.11, 0, 0.9 + 0.03 * i, SILVER) } })
  one('brazier', (m) => { for (let i = 0; i < 3; i++) { const a = i * 2.094; m.box(0.2 * cos(a), 0.2, 0.2 * sin(a), 0.05, 0.42, 0.05, 0, 0.9, IRON) } m.lathe([[0.16, 0.38, 0, 0.8, IRON], [0.34, 0.6, 0, 1, IRON], [0.3, 0.61, 0, 0.7, IRON], [0.24, 0.55, 0, 1, 0xd9421c], [0.1, 0.62, 0, 1.15, EMBER], [0, 0.66]], 8) })
  one('crate', (m) => { for (const s of [-1, 1]) { m.box(s * 0.72, 0.4, 0, 0.08, 0.8, 1.5, 0, 1, PALE); m.box(0, 0.4, s * 0.72, 1.4, 0.8, 0.08, 0, 0.92, PALE); m.box(s * 0.77, 0.42, 0, 0.04, 0.12, 1.5, 0, 1, W); m.box(0, 0.42, s * 0.77, 1.5, 0.12, 0.04, 0, 1, W) } m.lathe([[1.0, 0.66, 0, 1, STRAW], [0.4, 0.78, 0, 1.08, STRAW], [0, 0.74]], 4, { turn: PI / 4 }); for (const [x, z, a] of [[0.4, 0.4, 0.3], [-0.45, 0.35, -0.2], [0.1, 0.5, 0.1]]) m.lathe([[0.14, 0.6, 0, 1, CLAY], [0.06, 0.78, 0, 1, CLAY], [0.06, 0.9, 0, 1.1, 0xe0a06a], [0.09, 0.93, 0, 0.45, W], [0, 0.92]], 6, { x, z, turn: a }) })
}
