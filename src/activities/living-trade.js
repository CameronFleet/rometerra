// The people of the markets, the granaries, the stables, the ferry and the camp of the Guard: see living.js, which takes these in. Pure, but for `things`.
// Each place stands by itself: its list, its routines, its things.
import { tools } from '../people/routines.js'
import { great } from '../landmarks/great.js'
import { walkable } from '../city/world.js'
import { routines as games, turnAt, digits } from './living-games.js'
const haggling = games.haggle
const { clamp, ease, mix, wrap, arms, hand, from, between3, along, stride, idle, handOf } = tools
const { sin, cos, abs, min, max, hypot, atan2, PI, floor, round } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more })
const YARD = 0.06 // the working yards' own ground (tools/street/models/kit-farms.js `plot`)
export const places = {}, routines = {}
const goods = []
export const things = (one, hue) => { for (const f of goods) f(one, hue) }

// ---------------------------------------------------------------- The ferryman's shed: the ferry inside is part of the model, so what moves is a skiff, along the front of
// the yard, over rollers. Two men haul her in hand over hand, get their breath, and let her down again. The place between them is free for Lucius.
export const SLIP = { v: 7.5, far: 9.1, near: 5.5, long: 3.2, pull: 0.45, men: [2.6, -0.2], mine: 1.2, coil: -1.35, y: 1.02 }
places.westferry = { laid: YARD, list: () => SLIP.men.map((x, i) => ({ id: 'westferry-haul-' + (i + 1), x, z: SLIP.v, y: YARD, yaw: PI / 2, does: 'ferryhaul', stays: true, with: 'westferry-haul-' + (2 - i), look: man([GREEN, BLUE][i], i ? { hair: 0xb8b4aa } : {}), first: true })) }
const LONGWAY = SLIP.far - SLIP.near, HEAVE = 1.7, AHEAD = [0.68, 0.23]
routines.ferryhaul = { // g.s: metres she has come; g.f: how far through this heave. join(g): Lucius takes hold, and it begins; quit(g)
  stay: [600, 900], group: 2, most: 2, works: true,
  start(g) { Object.assign(g, { mode: 'haul', clock: 0, s: (g.k % 5) * SLIP.pull, f: 0, n: 0, grip: 1, guest: false, mates: true }) },
  join(g) { g.guest = true; if (g.mode !== 'haul' || g.s > LONGWAY * 0.35) (g.mode = g.s > 0.1 ? 'down' : 'haul'), (g.clock = 0); return g },
  quit(g) { g.guest = false },
  step(g, dt) {
    const was = g.f
    g.clock += dt
    g.grip = clamp(g.grip + (g.mode === 'rest' ? -2.5 : 2.5) * dt)
    if (g.mode === 'haul') {
      if (g.grip < 1) return
      g.f += dt / HEAVE
      const a = min(1, was / 0.6), b = min(1, g.f / 0.6)
      g.s = min(LONGWAY, g.s + SLIP.pull * (ease(b) - ease(a)))
      if (g.f >= 1) { g.f = 0; g.n++; if (g.s > LONGWAY - 0.03) (g.mode = 'rest'), (g.clock = 0) }
    } else if (g.mode === 'rest') { if (g.clock > 7) (g.mode = 'down'), (g.clock = 0), (g.f = 0) }
    else if (g.mode === 'down') { // the rope runs out through their hands, a length at a time
      if (g.grip < 1) return
      g.f = max(0, g.f - (dt * (g.guest ? 1.7 : 0.8)) / 1)
      g.s = max(0, g.s - SLIP.pull * (ease(was) - ease(g.f)))
      if (g.f <= 0) { if (g.s < 0.02) (g.mode = 'haul'), (g.clock = 0), (g.f = 0), (g.s = 0); else g.f = 1 }
    }
  },
  // Where the hands are on the rope, metres ahead of who holds it; w: how hard they pull.
  at(g, out = {}) {
    const f = g.f
    if (g.mode === 'down') { const k = ease(f); return (out.a = mix(AHEAD[0], AHEAD[1], k)), (out.w = 0.3), out }
    out.a = f < 0.6 ? mix(...AHEAD, ease(f / 0.6)) : mix(AHEAD[1], AHEAD[0], ease((f - 0.6) / 0.4)); out.w = f < 0.6 ? sin(PI * min(1, f / 0.6)) : 0
    return out
  },
  pose(q, o, g) {
    const { a, w } = routines.ferryhaul.at(g, H), k = ease(g.grip), S = q.size, back = (AHEAD[0] - a) / (AHEAD[0] - AHEAD[1])
    idle(q, o)
    if (k < 1) { // out of breath: the back of his hand over his brow, or both on his hips
      if (q.place.x > 0) hand(o, 1, from(o, 0.16, 0.05 + 0.1 * sin(q.t * 3), o.y + 1.72 * S), S)
      else (o.armR = o.armL = -0.35), (o.elbR = o.elbL = -1.35), (o.outR = o.outL = 0.42), (o.lean = 0.05 * sin(q.t * 3.4))
    }
    const r = { ...o } // (blended below)
    o.lean = mix(0.26, -0.3, back) - 0.08 * w; o.hipL = -0.62 + 0.16 * back; o.kneeL = 0.42 + 0.3 * (1 - back); o.hipR = 0.34 - 0.3 * back; o.kneeR = 0.22 + 0.36 * back; o.y -= 0.09; o.head = 0
    hand(o, 1, from(o, a + 0.13, -0.02, YARD + SLIP.y), S); hand(o, -1, from(o, a - 0.13, 0.02, YARD + SLIP.y - 0.02), S)
    if (k < 1) for (const l of BENDS) o[l] = mix(r[l], o[l], k)
  },
  props(g, put) {
    const { a } = routines.ferryhaul.at(g, H), bow = SLIP.far - g.s - SLIP.long / 2, k = ease(g.grip), y = mix(0.2, YARD + SLIP.y, k), x1 = SLIP.men[0] + a
    put('ferryskiff', SLIP.far - g.s, YARD + 0.17, SLIP.v, -PI / 2, 0.012 * sin(g.s * 9))
    for (let x = 4.3; x < 11; x += 1.45) put('ferryroller', x, YARD + 0.09, SLIP.v, 0, 0, 1, -g.s / 0.09)
    cord(put, bow + 0.06, YARD + 0.62, SLIP.v, x1 + 0.1, y, SLIP.v, 0.25 * (1 - k)); cord(put, x1 + 0.1, y, SLIP.v, SLIP.men[1] + 0.1, y, SLIP.v, 0.05); cord(put, SLIP.men[1] + 0.1, y, SLIP.v, SLIP.coil + 0.3, YARD + 0.1, SLIP.v, 0.1)
    put('ferrycoil', SLIP.coil, YARD, SLIP.v, 0.4, 0, 0.8 + 0.2 * (g.s / LONGWAY))
  },
}
const H = {}, BENDS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head', 'y']
// A rope from one point to another in pieces of half a metre or so, hanging `sag` low in the middle.
export function cord(put, x0, y0, z0, x1, y1, z1, sag = 0) {
  const n = max(1, round(hypot(x1 - x0, y1 - y0, z1 - z0) / 0.7))
  let X = x0, Y = y0, Z = z0
  for (let i = 1; i <= n; i++) {
    const k = i / n, x = mix(x0, x1, k), y = mix(y0, y1, k) - 4 * sag * k * (1 - k), z = mix(z0, z1, k), l = hypot(x - X, y - Y, z - Z) || 1
    put('rope', (x + X) / 2, (y + Y) / 2, (z + Z) / 2, atan2(x - X, z - Z), -atan2(y - Y, hypot(x - X, z - Z)), l * 1.02)
    X = x; Y = y; Z = z
  }
}
goods.push((one, { W, PALE, HEMP }) => {
  one('ferryskiff', (m) => { // her bow to +z, 3.2 m, flat below: the ribs' half width, the keel's height and the side's
    const R = [[-1.6, 0.36, 0.1, 0.52], [-0.7, 0.52, 0, 0.46], [0.6, 0.5, 0, 0.48], [1.25, 0.28, 0.12, 0.58], [1.6, 0.04, 0.3, 0.72]], C = 0x9a5a34, IN = 0x6d3f26, RIMC = 0x2b7f9a
    const p = (r, s, up) => [s * r[1] * (up ? 1 : 0.72), up ? r[3] : r[2], r[0]]
    for (let i = 0; i < R.length - 1; i++) {
      const a = R[i], b = R[i + 1]
      for (const s of [1, -1]) { const q = [p(a, s, 0), p(b, s, 0), p(b, s, 1), p(a, s, 1)], w = s > 0 ? [q[1], q[0], q[3], q[2]] : q; m.quad(w[1], w[0], w[3], w[2], 0, i % 2 ? 0.94 : 1, C); m.quad(...w, 0, 0.9, IN); m.box((q[2][0] + q[3][0]) / 2, (a[3] + b[3]) / 2, (a[0] + b[0]) / 2, 0.06, 0.07, b[0] - a[0] + 0.04, 0, 1, RIMC) }
      m.quad(p(a, -1, 0), p(a, 1, 0), p(b, 1, 0), p(b, -1, 0), 0, 0.85, IN)
    }
    const e = R[0]; m.quad(p(e, 1, 0), p(e, -1, 0), p(e, -1, 1), p(e, 1, 1), 0, 0.95, C); m.quad(p(e, -1, 0), p(e, 1, 0), p(e, 1, 1), p(e, -1, 1), 0, 0.85, IN)
    for (const z of [-0.8, 0.45]) m.box(0, 0.36, z, 0.92, 0.05, 0.24, 0, 1, PALE)
  })
  one('ferryroller', (m) => { m.box(0, 0, 0, 0.15, 0.15, 1.5, 0, 1, PALE); for (const s of [-1, 1]) m.box(0, 0, s * 0.752, 0.12, 0.12, 0.01, 0, 1.15, PALE); m.box(0, 0, 0, 0.19, 0.08, 1.48, 0, 0.92, W) })
  one('ferrycoil', (m) => { m.lathe([[0.42, 0, 0, 0.85, HEMP], [0.46, 0.07, 0, 1, HEMP], [0.4, 0.14, 0, 0.85, HEMP], [0.42, 0.2, 0, 1, HEMP], [0.3, 0.26, 0, 1.05, HEMP], [0.17, 0.24, 0, 0.7, W], [0.15, 0.1, 0, 0.5, W], [0, 0.1]], 9) })
})

// ---------------------------------------------------------------- The muster field: eight men of the levy in two ranks before the platform, and one who gives the word. Forward, the
// rear rank up into the gaps of the front one, shields up and spears down, back again, about turn, and home (Vegetius 1.26).
const FIELD = 0.09
export const DRILL = { rank: [13.6, 15.4], file: 1.7, forward: 2.1, T: 34 }
places.northmuster = { laid: FIELD, list: () => [
  ...[0, 1].flatMap((r) => [0, 1, 2, 3].map((f) => ({ id: `northmuster-drill-${1 + r * 4 + f}`, x: (f - 1.5) * DRILL.file, z: DRILL.rank[r], y: FIELD, yaw: PI, does: 'fielddrill', role: 'man', r, f, stays: true, with: 'northmuster-drill-9', look: man([RED, WINE, RUST, RED, WINE, RED, RED, RUST][r * 4 + f]), first: r === 0 }))),
  { id: 'northmuster-drill-9', x: 4.9, z: 13.2, y: FIELD, yaw: -PI / 2, does: 'fielddrill', role: 'word', stays: true, look: man(WOOL), first: true },
] }
const span = (u, a, b) => ease((u - a) / (b - a)) // from 0 at second a to 1 at second b
routines.fielddrill = {
  stay: [600, 900], group: 9, most: 9, works: true,
  // Where a man of rank r stands at second u: how far forward, how far into the gap, how far turned about; low: spear and shield.
  at(u, r, out = {}) {
    out.on = span(u, 4, 7.2) - span(u, 24.6, 28); out.gap = r ? span(u, 9, 11.2) - span(u, 19.4, 21.6) : 0
    out.turn = span(u, 23, 23.8) - span(u, 28.8, 29.6); out.low = span(u, 13, 13.6) - span(u, 17.6, 18.3)
    return out
  },
  step(g, dt) {
    const u = g.t % DRILL.T
    for (const m of g.members) {
      if (m.place.role !== 'man') continue
      const { r } = m.place, k = routines.fielddrill.at(u, r, D1), x = m.place.x + 0.85 * ease(k.gap * 2.2), z = m.place.z - DRILL.forward * k.on - (DRILL.rank[1] - DRILL.rank[0]) * k.gap
      const l = hypot(x - m.x, z - m.z)
      m.gait = dt > 0 ? min(1, l / dt / 0.75) : 0; m.phase += (l / 0.66) * PI * (k.gap && u > 18 && u < 22 ? -1 : 1)
      m.x = x; m.z = z; m.yaw = PI + PI * k.turn; m.low = k.low
    }
  },
  pose(q, o, g) {
    const S = q.size, u = g.t % DRILL.T
    if (q.place.role === 'word') { // the arm goes up before each order, and down with it
      idle(q, o)
      let k = 0
      for (const a of [3.6, 8.6, 12.6, 17.2, 19, 22.6, 24.2, 28.4]) k = max(k, span(u, a - 0.9, a - 0.4) * (1 - span(u, a, a + 0.25)))
      hand(o, 1, between3(from(o, 0.24, 0.34, o.y + 0.98 * S, {}), from(o, 0.34, 0.24, o.y + 2.02 * S, {}), k), S); o.lean = -0.05 * k; o.head = 0.35 * sin(g.t * 0.5) * (1 - k)
      return
    }
    idle(q, o)
    const low = q.low || 0, walk = q.gait > 0.05 ? min(1, q.gait) : 0
    o.head = 0
    if (walk) { const a = o.armR; stride(o, q.phase, 0.9 * walk); o.armR = a }
    o.hipL = mix(o.hipL, -0.55, low); o.kneeL = mix(o.kneeL, 0.5, low); o.hipR = mix(o.hipR, 0.3, low); o.y -= 0.05 * low; o.lean = 0.14 * low
    hand(o, 1, between3(from(o, 0.2, 0.4, o.y + 1.12 * S, {}), from(o, 0.12, 0.42, o.y + 1.2 * S, {}), low), S)
    hand(o, -1, between3(from(o, 0.24, -0.34, o.y + 0.98 * S, {}), from(o, 0.42, -0.16, o.y + 1.2 * S, {}), low), S)
  },
  prop(q, o, put) {
    if (q.place.role === 'word') { const l = handOf(o, -1, q.size); return put('stick', l.x, l.y, l.z, o.yaw, 1.2, 1.5) }
    const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size), low = q.low || 0
    put('rangejavelin', r.x, r.y, r.z, o.yaw, mix(-PI / 2 + 0.05, 0.04, low), 1.12)
    put('drillshield', l.x + 0.09 * sin(o.yaw), l.y, l.z + 0.09 * cos(o.yaw), o.yaw)
  },
}
const D1 = {}

// ---------------------------------------------------------------- The javelin range: five marks before a bank of earth, straw men and round butts (kit-farms.js `targets`). Three men throw,
// two each, on the word; then all of them go and pull theirs out. While Lucius throws nobody walks forward.
export const RANGE = { v: 10.2, lanes: [-8.4, 0, 8.4], mine: 4.2, T: 4.4, go: 1.95, fly: 0.72, marks: [[0.26, 2.02, 1.14], [0.04, 1.72, 1.12]], butt: [[0.42, 2.38, 1.2], [-0.4, 1.78, 1.22], [0.1, 2.12, 1.24]] }
places.northtargets = { laid: FIELD, list: () => [
  ...RANGE.lanes.map((x, i) => ({ id: 'northtargets-throw-' + (i + 1), x, z: RANGE.v, y: FIELD, yaw: PI, does: 'rangethrow', role: 'man', i, stays: true, with: 'northtargets-throw-4', look: man([RED, WINE, RUST][i]), first: true })),
  { id: 'northtargets-throw-4', x: 11.6, z: 8.6, y: FIELD, yaw: -PI / 2 - 0.4, does: 'rangethrow', role: 'word', stays: true, look: man(WOOL, { hair: 0xb8b4aa }), first: true },
] }
// A throw, u seconds in: take (down for the next one), back (behind his head), cast (over his shoulder), and what the javelin does.
export const castAt = (u, out = {}) => { const { go } = RANGE; out.take = span(u, 0.1, 0.5) * (1 - span(u, 0.7, 1.15)); out.back = span(u, 0.95, 1.6) * (1 - span(u, go - 0.16, go)); out.cast = span(u, go - 0.16, go + 0.04) * (1 - span(u, go + 0.5, go + 1.2)); out.held = u > 0.6 && u < go; out.fly = u >= go && u < go + RANGE.fly ? (u - go) / RANGE.fly : -1; return out }
// The javelin on its way: k 0 to 1, from the hand at (x, y, z) to its mark. Its point goes first and dips.
export function flight(put, k, x, y, z, to, yaw = 0) { const X = to[0] - x, Z = to[2] + 0.85 - z, Y = to[1] + 0.08 - y, up = 1.5, w = atan2(X, Z); put('rangejavelin', x + X * k, y + Y * k + 4 * up * k * (1 - k), z + Z * k, w, -atan2(Y + 4 * up * (1 - 2 * k), hypot(X, Z))) }
export const stuck = (put, u, [a, b, c], i) => put('rangejavelin', u + a + 0.05 * (i - 1), b + 0.12 + 0.03 * i, c + 0.8, PI + 0.06 * (1 - i), 0.15 + 0.04 * i)
routines.rangethrow = {
  stay: [600, 900], group: 4, most: 4, works: true, T: 4.4 * 2 + 15,
  start(g) { g.u = g.k % 5; g.guest = false },
  join(g) { g.guest = true; return g },
  quit(g) { g.guest = false },
  // Is anybody out before the marks?
  out: (g) => g.u > RANGE.T * 2 + 0.6,
  step(g, dt) {
    const { T, v } = RANGE, all = T * 2, was = g.u
    g.u += dt * (g.guest && g.u > all + 0.6 ? 2 : 1)
    if (g.guest && was <= all + 0.6 && g.u > all + 0.6) g.u = all + 0.6 // (they stand and watch him)
    if (g.u > routines.rangethrow.T) g.u = 0
    const w = g.u - all
    for (const m of g.members) {
      if (m.place.role !== 'man') continue
      const d = clamp((w - 1.2 - 0.25 * m.place.i) / 4.2) - clamp((w - 8.4 - 0.25 * m.place.i) / 4.2), z = v - (v - 2.35) * d, l = abs(z - m.z)
      m.gait = dt > 0 ? min(1, l / dt / 1.2) : 0; m.phase += (l / 0.72) * PI; m.z = z
      m.turn = span(w, 7.4, 8.3) - span(w, 13, 13.9); m.yaw = PI + PI * m.turn; m.out = w
    }
  },
  pose(q, o, g) {
    const S = q.size, w = g.u - RANGE.T * 2
    if (q.place.role === 'word') { idle(q, o); const u = g.u % RANGE.T, k = w < 0 ? span(u, 0.8, 1.3) * (1 - span(u, 1.8, 2)) : span(w, 0.3, 0.7) * (1 - span(w, 1.5, 2)); hand(o, 1, between3(from(o, 0.24, 0.34, o.y + 0.98 * S, {}), from(o, 0.5, 0.2, o.y + (w < 0 ? 2 : 1.45) * S, {}), k), S); return }
    if (w > 0) {
      idle(q, o); if (q.gait > 0.03) stride(o, q.phase, q.gait)
      const pull = span(w, 5.5, 5.9) * (1 - span(w, 7, 7.4)), jerk = 0.13 * abs(sin((w - 5.8) * 5)) * pull, armful = span(w, 6.6, 7)
      if (pull) { o.lean = 0.2 - 0.3 * jerk / 0.13; for (const s of [1, -1]) hand(o, s, from(o, 0.5 - jerk, 0.08 * s, 1.95 + 0.06 * s), S) }
      else if (armful && w < 14.5) hand(o, 1, from(o, 0.22, 0.36, o.y + 1.06 * S), S)
      return
    }
    throwing(q, o, castAt(g.u % RANGE.T, C1))
  },
  prop(q, o, put, g = q.place.group) {
    if (q.place.role !== 'man') return
    const { T, v, marks } = RANGE, w = g.u - T * 2, x = q.place.x, at = floor(g.u / T), h = handOf(o, 1, q.size)
    if (w > 0) {
      if (w < 6.6) for (let i = 0; i < 2; i++) stuck(put, x, marks[i], i)
      else if (w < 14.3) for (let i = 0; i < 2; i++) put('rangejavelin', h.x + 0.05 * i, h.y, h.z, o.yaw + 0.05 * i, -1.25 + 0.06 * i)
      else for (let i = 0; i < 2; i++) put('rangejavelin', x - 0.75 - 0.2 * i, 0.9, v + 0.1, PI, PI / 2 - 0.08)
      return
    }
    const c = castAt(g.u % T, C1)
    for (let i = 0; i < 2; i++) {
      if (i > at || (i === at && !c.held && c.fly < 0 && g.u % T < 1)) put('rangejavelin', x - 0.75 - 0.2 * i, 0.9, v + 0.1, PI, PI / 2 - 0.08) // (its point in the ground beside him)
      else if (i < at || (g.u % T > RANGE.go && c.fly < 0)) stuck(put, x, marks[i], i)
    }
    if (c.held) put('rangejavelin', h.x, h.y, h.z, o.yaw, -0.12 - 0.1 * c.back + 0.25 * c.cast)
    else if (c.fly >= 0) flight(put, c.fly, x - 0.2, 2, v - 0.6, [x + marks[min(at, 1)][0], marks[min(at, 1)][1], marks[min(at, 1)][2]])
  },
}
const C1 = {}
function throwing(q, o, c) {
  const S = q.size, rest = from(o, 0.16, 0.32, o.y + 0.96 * S, {})
  idle(q, o); o.head = 0
  o.lean = 0.3 * c.take - 0.2 * c.back + 0.34 * c.cast; o.y -= 0.05 * c.back
  o.hipL = -0.45 * c.back - 0.6 * c.cast; o.kneeL = 0.3 * c.back + 0.5 * c.cast; o.hipR = 0.1 * c.back + 0.45 * c.cast; o.kneeR = 0.45 * c.back + 0.15 * c.cast
  o.X += 0.3 * c.cast * sin(o.yaw); o.Z += 0.3 * c.cast * cos(o.yaw)
  let p = between3(rest, from(o, 0.1, 0.62, o.y + 0.9 * S, {}), c.take, {})
  p = between3(p, from(o, -0.34, 0.34, o.y + 1.72 * S, {}), c.back, {}); p = between3(p, from(o, 0.6, 0.12, o.y + 1.55 * S, {}), c.cast, {})
  hand(o, 1, p, S)
  hand(o, -1, between3(from(o, 0.14, -0.33, o.y + 0.92 * S, {}), from(o, 0.56, -0.12, o.y + 1.52 * S, {}), c.back), S)
}

// ---------------------------------------------------------------- The camp of the Guard: men with wooden swords at the straw men along the drill ground (kit-farms.js `drill`).
places.fortress = { laid: FIELD, list: () => [[-1, 26.8], [-1, 57.1], [1, 42], [1, 26.8]].map(([s, v], i) => ({ id: 'fortress-pell-' + (i + 1), x: s * 25.6, z: v + 1.5, y: FIELD, yaw: PI, does: 'pell', stays: true, look: man([RED, WINE, RUST, RED][i]), first: i !== 1 })) }
routines.pell = { // two cuts and a thrust, the shield always up; then he steps back and breathes (Vegetius 1.11)
  stay: [600, 900], works: true, T: 7.2,
  aim(q) { const u = (q.t + q.seed) % 7.2, n = min(3, floor(u / 1.25)), f = n < 3 ? (u % 1.25) / 1.25 : 0; return { u, n, back: span(f, 0.05, 0.45) * (1 - span(f, 0.5, 0.64)), hit: span(f, 0.5, 0.64) * (1 - span(f, 0.74, 0.98)), rest: span(u, 3.9, 4.6) * (1 - span(u, 6.3, 7)) } },
  pose(q, o) {
    const { n, back, hit, rest } = routines.pell.aim(q), S = q.size
    idle(q, o); o.head = 0
    o.X -= 0.35 * rest * sin(o.yaw); o.Z -= 0.35 * rest * cos(o.yaw)
    o.hipL = -0.4 - 0.25 * hit + 0.3 * rest; o.kneeL = 0.4 + 0.15 * hit - 0.3 * rest; o.hipR = 0.24; o.kneeR = 0.24; o.y -= 0.06 * (1 - rest); o.lean = 0.1 - 0.12 * back + 0.24 * hit
    const cocked = n === 2 ? from(o, -0.12, 0.36, o.y + 1.12 * S, {}) : from(o, -0.02, n ? 0.1 : 0.46, o.y + 1.85 * S, {}), struck = from(o, n === 2 ? 0.68 : 0.62, n === 1 ? 0.22 : 0.02, o.y + (n === 2 ? 1.2 : 1.42) * S, {}), ready = from(o, 0.3, 0.32, o.y + 1.15 * S, {})
    hand(o, 1, between3(between3(ready, cocked, back, {}), struck, hit), S)
    hand(o, -1, between3(from(o, 0.44, -0.2, o.y + 1.2 * S, {}), from(o, 0.22, -0.34, o.y + 0.95 * S, {}), rest), S)
  },
  prop(q, o, put) { const { n, back, hit } = routines.pell.aim(q), r = handOf(o, 1, q.size), l = handOf(o, -1, q.size); put('pellsword', r.x, r.y, r.z, o.yaw, n === 2 ? -0.05 : -0.75 - 1.0 * back + 0.75 * hit); put('drillshield', l.x + 0.09 * sin(o.yaw), l.y, l.z + 0.09 * cos(o.yaw), o.yaw) },
}
goods.push((one, { W, PALE, IRON, BRONZE }) => {
  one('rangejavelin', (m) => { m.box(0, 0, -0.1, 0.034, 0.034, 1.5, 0, 1, PALE); m.box(0, 0, 0.76, 0.022, 0.022, 0.26, 0, 1, IRON); m.box(0, 0, 0.9, 0.05, 0.03, 0.09, 0, 1.25, IRON); m.box(0, 0, 0, 0.044, 0.044, 0.18, 0, 0.85, W) }) // (his grip at its middle)
  one('drillshield', (m) => { // bent about a man, 1.1 m high; its back to who holds it
    const X = [-0.33, -0.17, 0.17, 0.33], Z = [-0.09, 0.02, 0.02, -0.09], H = [0.42, 0.55, 0.55, 0.42]
    for (let i = 0; i < 3; i++) { const a = [X[i], -H[i], Z[i]], b = [X[i + 1], -H[i + 1], Z[i + 1]], c = [X[i + 1], H[i + 1], Z[i + 1]], d = [X[i], H[i], Z[i]]; m.quad(a, b, c, d, 0, i === 1 ? 1.05 : 0.95, 0xb62a1e); m.quad(b, a, d, c, 0, 0.8, PALE) }
    m.box(0, 0, 0.05, 0.05, 0.9, 0.05, 0, 1.05, 0xe2b45c); m.box(0, 0, 0.08, 0.17, 0.2, 0.08, 0, 1.1, BRONZE)
  })
  one('pellsword', (m) => { m.box(0, 0, 0.36, 0.055, 0.03, 0.56, 0, 1, PALE); m.box(0, 0, 0.07, 0.14, 0.05, 0.05, 0, 0.9, W); m.box(0, 0, -0.08, 0.07, 0.06, 0.06, 0, 0.9, W) })
})

// ---------------------------------------------------------------- The vegetable market, before the Temple of Janus: a stall where two bargain by their fingers (living-games.js has the
// turns of it), and one with a steelyard, where the seller waits for Lucius.
const BASE = (id) => great[id]?.base ?? 0
// The open ground round a great building that isn't walked in: the game's own whole metres, `reach` metres each way.
const about = (id, reach, laid = FIELD) => ({ laid, base: () => BASE(id), ground: (o) => { const c = cos(o.yaw || 0), s = sin(o.yaw || 0); return { reach, open: (u, v) => walkable(round(o.x + u * c + v * s), round(o.z + v * c - u * s)), floor: () => laid } } })
export const GREENS = { x: 5.5, z: 14.45, sell: 13.1, buy: 15.8, stand: 15.52, top: 0.92, pairs: -1.6 }
export const SCALE = { x: 5.32, y: 1.74, z: 15, short: 0.36, hang: 0.62, zero: 0.1, notch: 0.13 } // the steelyard: its pivot, the short arm, how far the pan hangs, where the weight stands for nothing and how far for each cabbage
places.janus = { ...about('janus', 26), list: () => [
  { id: 'janus-greens-1', x: GREENS.x, z: GREENS.sell, y: FIELD, yaw: 0, does: 'greens', role: 'seller', stays: true, look: man(GREEN), first: true },
  { id: 'janus-greens-2', x: GREENS.pairs, z: GREENS.sell, y: FIELD, yaw: 0, does: 'greens', role: 'seller', stays: true, look: man(GOLD), first: true },
  { id: 'janus-greens-3', x: GREENS.pairs, z: GREENS.buy, y: FIELD, yaw: PI, does: 'greens', role: 'buyer', stays: true, with: 'janus-greens-2', look: man(BLUE), first: true },
  { id: 'janus-carry-4', x: 10, z: 19, y: FIELD, yaw: PI, does: 'carry', load: 'basket', path: [[10, 19], [8.6, 13.4]], look: man(RUST) },
] }
routines.greens = {
  ...haggling, join(g) { return (g.guest = { t: -1 }) },
  pose(q, o, g) {
    if (!g.guest) return haggling.pose(q, o, g)
    const u = g.guest.level ? g.guest.level : 0 // he follows the beam, arms folded; and nods when it is level
    idle(q, o); arms(o, -0.55, -1.75, -0.25); o.lean = 0.16 + 0.1 * abs(sin(u * 4)) * (u < 1.6 ? ease(u * 3) : 0); o.head = -0.15
  },
  prop(q, o, put, g = q.place.group) {
    if (q.place.role !== 'seller') return digitsOf(q, o, put, g)
    const x = q.place.x, t = haggling.now(g), T = GREENS
    put('markettable', x, FIELD, T.z)
    if (x === T.x) return // (what lies on that one belongs to Lucius: lend-trade.js)
    heap(put, x - 0.55, T.top + FIELD, T.z, 5); for (let i = 0; i < 4; i++) put('marketleek', x + 0.35 + 0.13 * i, T.top + FIELD + 0.05, T.z, 0.1 * (i - 1.5))
    const b = t < 0 ? null : turnAt(t, C2)
    if (b?.what === 'look') { const r = handOf(o, 1, q.size), l = handOf(o, -1, q.size); put('marketcabbage', (r.x + l.x) / 2, (r.y + l.y) / 2 + 0.04, (r.z + l.z) / 2) } else put('marketcabbage', x, T.top + FIELD + 0.13, T.z + 0.2)
    digitsOf(q, o, put, g)
  },
}
const C2 = {}, digitsOf = (q, o, put, g) => { const t = haggling.now(g); if (t < 0) return; const b = turnAt(t, C2); if (b.n && b.who === q.place.role && b.k > 0.6) { const h = handOf(o, 1, q.size); digits(put, b.n, h.x, h.y + 0.02, h.z, o.yaw, 1.5 * b.k) } }
const PILE = [[-0.2, 0, -0.08], [0.2, 0, -0.08], [0, 0, 0.22], [0, 0.27, 0.02], [0.38, 0, 0.2]]
export const heap = (put, x, y, z, n) => { for (let i = 0; i < n; i++) put('marketcabbage', x + PILE[i][0], y + 0.13 + PILE[i][1], z + PILE[i][2], i * 1.7) }
goods.push((one, { W, PALE, IRON, BRONZE }) => {
  const LEAF = 0x7fa04a, INNER = 0xb9cc7a
  one('marketcabbage', (m) => { m.lathe([[0.05, -0.13, 0, 0.8, INNER], [0.17, -0.05, 0, 0.9, LEAF], [0.18, 0.05, 0, 1, LEAF], [0.1, 0.14, 0, 1.05, INNER], [0, 0.16]], 7); for (const a of [0.4, 2.5, 4.6]) { const s = sin(a), c = cos(a); m.tri([0.13 * s - 0.09 * c, -0.08, 0.13 * c + 0.09 * s], [0.13 * s + 0.09 * c, -0.08, 0.13 * c - 0.09 * s], [0.25 * s, 0.07, 0.25 * c], 0, 1, 0x5f8a45) } })
  one('marketleek', (m) => { m.box(0, 0, 0.12, 0.055, 0.055, 0.34, 0, 1.1, 0xf3efd8); m.box(0, 0, -0.17, 0.06, 0.05, 0.26, 0, 1, LEAF); m.quad([-0.09, 0.02, -0.42], [0.09, 0.02, -0.42], [0.03, 0.02, -0.28], [-0.03, 0.02, -0.28], 0, 1, 0x5f8a45) })
  one('markettable', (m) => { m.box(0, 0.88, 0, 2.3, 0.08, 0.86, 0, 1, PALE); for (const x of [-1.02, 1.02]) for (const z of [-0.32, 0.32]) m.box(x, 0.42, z, 0.1, 0.84, 0.1, 0, 0.85, W); m.box(0, 0.7, 0.42, 2.2, 0.26, 0.04, 0, 0.9, 0x6f8a45) })
  one('scaleframe', (m) => { for (const x of [-0.85, 0.95]) { m.box(x, 1.06, 0, 0.075, 2.12, 0.075, 0, 1, W); m.box(x, 0.05, 0, 0.1, 0.1, 0.5, 0, 0.85, W) } m.box(0.05, 2.12, 0, 1.96, 0.09, 0.09, 0, 1, W) }) // (its middle under the pivot)
  one('steelyard', (m) => { m.box(0.24, 0, 0, 1.24, 0.034, 0.026, 0, 1.2, IRON); for (let i = 0; i < 6; i++) m.box(0.1 + 0.13 * i, 0.02, 0, 0.012, 0.03, 0.03, 0, 0.5, IRON); m.box(-0.36, -0.02, 0, 0.04, 0.09, 0.04, 0, 1.1, IRON); m.box(0.86, 0, 0, 0.05, 0.06, 0.05, 0, 1.2, IRON); m.box(0, 0.17, 0, 0.025, 0.34, 0.025, 0, 1.1, IRON) })
  one('greenpan', (m) => { m.lathe([[0.1, -0.03, 0, 0.8, BRONZE], [0.3, 0.05, 0, 1.2, BRONZE], [0, 0]], 9); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, c = cos(a) * 0.29, s = sin(a) * 0.29; m.quad([c - 0.008, 0.05, s], [c + 0.008, 0.05, s], [0.008, 0.6, 0], [-0.008, 0.6, 0], 0, 1, W) } })
  one('steelbob', (m) => { m.box(0, -0.08, 0, 0.014, 0.18, 0.014, 0, 1, IRON); m.lathe([[0.03, -0.32, 0, 0.8, BRONZE], [0.075, -0.25, 0, 1.1, BRONZE], [0.05, -0.17, 0, 1.2, BRONZE], [0, -0.15]], 6) })
})

// ---------------------------------------------------------------- The cattle market by the river: two drovers bargain at the head of the ox that is being led in (part of the model); a third
// feels along its back; another looks the beasts in the pens over.
const OX = [-9.6, 9.6] // its middle; it looks along +z
places.southmarket = { ...about('southmarket', 30), list: () => [
  { id: 'southmarket-drover-1', x: -8.3, z: 13, y: FIELD, yaw: -PI / 2, does: 'drover', role: 'seller', stays: true, look: man(RUST), first: true },
  { id: 'southmarket-drover-2', x: -11, z: 13, y: FIELD, yaw: PI / 2, does: 'drover', role: 'buyer', stays: true, with: 'southmarket-drover-1', look: man(BLUE), first: true },
  { id: 'southmarket-feel-3', x: -10.95, z: 9.3, y: FIELD, yaw: PI / 2, does: 'oxfeel', stays: true, look: man(GREEN, { hair: 0xb8b4aa }), first: true },
  { id: 'southmarket-wait-4', x: -7.6, z: -2.2, y: FIELD, yaw: PI - 0.2, does: 'wait', stays: true, look: man(GOLD) },
  { id: 'southmarket-wait-5', x: -8.7, z: -2.1, y: FIELD, yaw: PI + 0.25, does: 'wait', stays: true, look: man(WOOL) },
  { id: 'southmarket-carry-6', x: 2, z: 10.6, y: FIELD, yaw: PI, does: 'carry', load: 'basket', path: [[2, 10.6], [2, -1], [-10, -1.4]], look: man(WINE) },
  { id: 'southmarket-sweep-7', x: 12, z: -0.6, y: FIELD, yaw: PI / 2, does: 'sweep', path: [[12, -0.6], [18, -1]], look: man(RED) },
] }
const OXWARD = -0.95 // from each other round to the beast
routines.drover = { ...haggling,
  pose(q, o, g) {
    haggling.pose(q, o, g)
    const t = haggling.now(g), b = t < 0 ? null : turnAt(t, C2)
    if (t < 0) { idle(q, o); if (q.place.role === 'seller') o.head = 0.5 } // (nothing to tidy here: they stand and look at the beast)
    else if (b.what === 'look') { const k = b.k, s = q.place.role === 'seller' ? 1 : -1; idle(q, o); o.yaw += s * OXWARD * k; o.lean = 0.12 * k; hand(o, s > 0 ? -1 : 1, from(o, 0.3 + 0.32 * k, 0, o.y + (1 + 0.42 * k) * q.size), q.size); o.head = 0 } // both turn to it, and a hand goes out towards it
  },
  prop(q, o, put, g = q.place.group) { digitsOf(q, o, put, g) },
}
routines.oxfeel = { // his palm along the beast's back and down its shoulder; then he stands back and thinks
  stay: [600, 900], works: true, T: 12,
  pose(q, o) {
    const u = (q.t + q.seed) % 12, on = span(u, 0.4, 1.2) * (1 - span(u, 7.6, 8.4)), along1 = 0.42 * sin(u * 1.15), S = q.size
    idle(q, o); o.head = 0
    const chin = { ...o }; hand(chin, 1, from(o, 0.24, 0.02, o.y + 1.5 * S, {}), S); arms(o, -0.55, -1.5, -0.25); o.armR = chin.armR; o.elbR = chin.elbR; o.outR = chin.outR
    if (on > 0) { const A = { ...o }; o.lean = 0.24; o.hipL = -0.25; o.kneeL = 0.25; hand(o, 1, from(o, 0.62, 0.1 - along1, 1.52 + 0.04 * sin(u * 3), {}), S); hand(o, -1, from(o, 0.6, -0.34, 1.44, {}), S); for (const l of BENDS) o[l] = mix(A[l], o[l], on) }
  },
}

// ---------------------------------------------------------------- The mule station: grooms rub the mules down. The two in the yard stand harnessed (kit-farms.js `relay`); the right one is Lucius's.
export const MULE = { turn: 0.5, mine: [-3.6, 6.05], his: [-5, 6.75], off: 0.98, side: 0.47, y: 1.68 } // the middle of each, how far off a groom stands, how far out its flank is, and how high he brushes
const beside = ([x, z], s, turn = MULE.turn) => ({ x: x + s * MULE.off * cos(turn), z: z - s * MULE.off * sin(turn), yaw: turn - (s * PI) / 2 }) // s 1: on its left, where +x is when it looks along +z
export const MYPLACE = beside(MULE.mine, 1)
const yardOf = (open) => ({ laid: YARD, ground: () => ({ open, floor: () => YARD }) }) // (a yard Lucius can't enter, or only a part of it: its people have their own ground)
places.eastrelay = { ...yardOf((u, v) => u > -2.2 && u < 7.4 && v > -4.2 && v < 8 && !(u > 0.5 && u < 5.9 && v > -2.7 && v < -0.5) && !(u > 5 && v > 4.6)), list: () => [
  { id: 'eastrelay-groom-1', ...beside(MULE.his, -1), y: YARD, does: 'mulegroom', s: -1, stays: true, look: man(GREEN), first: true },
  { id: 'eastrelay-groom-2', ...beside([1.6, -7], 1, 0), y: YARD, does: 'mulegroom', s: 1, stays: true, look: man(GOLD), first: true },
  { id: 'eastrelay-carry-3', x: 4.4, z: 6.4, y: YARD, yaw: PI, does: 'carry', load: 'basket', path: [[4.4, 6.4], [0, 1.4], [-0.6, -3.6]], look: man(BLUE) },
] }
routines.mulegroom = { // long strokes from the neck to the rump, the other hand on its back; now and then the brush is knocked out, and it gets a pat
  stay: [600, 900], works: true, T: 13, BEAT: 1.3,
  aim(q) { const u = (q.t + q.seed) % 13, n = 8 * 1.3, f = u < n ? (u % 1.3) / 1.3 : 0, on = f < 0.68; return { u, n: floor(u / 1.3), go: on ? ease(f / 0.68) : 1 - ease((f - 0.68) / 0.32), off: on ? 0 : sin((PI * (f - 0.68)) / 0.32), knock: span(u, n, n + 0.4) * (1 - span(u, 12.4, 12.9)) } },
  pose(q, o) {
    const { u, n, go, off, knock } = routines.mulegroom.aim(q), S = q.size, s = q.place.s, reach = MULE.off - MULE.side - 0.02, y = MULE.y + 0.1 - 0.13 * (n % 3)
    idle(q, o); o.head = 0; o.X += 0.12 * s * (go - 0.5) * cos(o.yaw) * -1; o.Z += 0.12 * s * (go - 0.5) * sin(o.yaw)
    o.lean = 0.12 + 0.05 * sin(PI * go); o.hipL = -0.2; o.kneeL = 0.2; o.hipR = 0.14
    const at = mix(-0.42, 0.5, go) * s // to his right: the tail's side for who stands on its left
    const brush = from(o, reach - 0.14 * off, at, y, {}), tap = from(o, 0.34, 0.06 + 0.09 * abs(sin(u * 9)), o.y + 1.12 * S, {})
    hand(o, 1, between3(brush, tap, knock), S); hand(o, -1, between3(from(o, reach + 0.05, -0.3, 1.86, {}), from(o, 0.34, -0.08, o.y + 1.1 * S, {}), knock), S)
  },
  prop(q, o, put) { const h = handOf(o, 1, q.size); put('mulebrush', h.x, h.y, h.z, o.yaw) },
}
goods.push((one, { W, HEMP }) => {
  one('mulebrush', (m) => { m.box(0, 0, 0.03, 0.2, 0.09, 0.05, 0, 1, W); m.box(0, 0, 0.075, 0.18, 0.075, 0.05, 0, 1, HEMP) }) // (bristles away from him)
  one('muledust', (m) => { const N = 7, p = (i) => [0.13 * sin((i * 2 * PI) / N) * (i % 2 ? 1 : 0.78), 0.1 * cos((i * 2 * PI) / N) * (i % 2 ? 0.8 : 1), 0]; for (let i = 0; i < N; i++) m.tri([0, 0, 0.012], p(i + 1), p(i), 0, 1, 0xa9855a) })
})

// ---------------------------------------------------------------- The stables on the Appian Way: fodder from the hay cart to the mangers, and a broom.
places.southappia = { ...yardOf((u, v) => u > -3 && u < 16.6 && v > -0.6 && v < 10.6 && !(u > 8.6 && v > 3.4 && v < 8) && hypot(u - 1.6, v - 2.2) > 0.9 && hypot(u + 2.4, v - 9.4) > 1), list: () => [
  { id: 'southappia-carry-1', x: 8, z: 7, y: YARD, yaw: PI, does: 'carry', load: 'basket', path: [[8, 7], [4.4, 1.6], [4.1, -0.2]], look: man(GREEN), first: true },
  { id: 'southappia-carry-2', x: 9.4, z: 9, y: YARD, yaw: PI, does: 'carry', load: 'basket', path: [[9.4, 9], [15.2, 8.6], [15.4, 1.4], [14.1, -0.2]], look: man(BLUE) },
  { id: 'southappia-sweep-3', x: 0, z: 6, y: YARD, yaw: PI / 2, does: 'sweep', path: [[0, 6], [5, 8.6]], look: man(WINE) },
] }

// ---------------------------------------------------------------- The raised granary: three men carry sacks up the ramp and in at the door, by turns; a clerk keeps the tally at its foot.
// The door of the model is shut; a dark doorway is hung before it, and whoever goes in is behind that.
const RAMP = { foot: 9, top: 4.8, low: 0.1, high: 2.37 }
export const rampY = (v) => (v > RAMP.foot ? YARD : v < RAMP.top ? RAMP.high : mix(RAMP.high, RAMP.low, (v - RAMP.top) / (RAMP.foot - RAMP.top)))
export const SACKS = { mine: [5.05, 8.75], stand: 4.3, up: 0.25, lay: [1.78, 3.65], pile: [-4.75, 7.35] }
const LANE = 0.52, LOOP = [[-4, 7.4], [-2.3, 7.5], [-1.7, 9.3], [-LANE, 9.42], [-LANE, 4.8], [-LANE, 1.8], [LANE, 1.8], [LANE, 4.8], [LANE, 9.3], [0.3, 10.6], [-3.9, 10.4]] // (up on the left, down on the right, and round outside back to the pile)
const LAP = [0]; for (const [i, a] of LOOP.entries()) { const b = LOOP[(i + 1) % LOOP.length]; LAP.push(LAP[i] + hypot(b[0] - a[0], b[1] - a[1])) }
const IN = LAP[5], ROUNDWAY = LAP[LOOP.length]
places.eastgranary = { ...yardOf(() => false), list: () => [
  ...[0, 1, 2].map((i) => ({ id: 'eastgranary-sacks-' + (i + 1), x: LOOP[0][0], z: LOOP[0][1], y: YARD, yaw: -PI / 2, does: 'cornsacks', stays: true, with: 'eastgranary-sacks-1', look: man([RUST, BLUE, GREEN][i]), first: true })),
  { id: 'eastgranary-write-4', x: 2.15, z: 9.55, y: YARD, yaw: -PI / 2 - 0.5, does: 'write', stays: true, stands: true, look: man(WOOL), first: true },
] }
routines.cornsacks = {
  stay: [600, 900], group: 3, most: 3, works: true, PICK: 3.2, INSIDE: 2.2,
  start(g) { g.guest = false; g.ring = null },
  join(g) { g.guest = true; return g },
  quit(g) { g.guest = false },
  busy: (g) => !!g.ring?.some((m) => !m.at && abs(m.x) < 1.6), // is anybody on the ramp or at its foot?
  set(m) { let i = 0; while (i < LOOP.length - 1 && m.s >= LAP[i + 1]) i++; const a = LOOP[i], b = LOOP[(i + 1) % LOOP.length], k = (m.s - LAP[i]) / (LAP[i + 1] - LAP[i]); m.x = mix(a[0], b[0], k); m.z = mix(a[1], b[1], k); m.y = abs(m.x) < 1.1 ? rampY(m.z) : YARD; return atan2(b[0] - a[0], b[1] - a[1]) },
  step(g, dt, him) {
    const R = routines.cornsacks
    if (!g.ring) { g.ring = g.members; g.ring.forEach((m, i) => { m.s = [0, LAP[9] + 1.6, LAP[3] + 1.2][i]; m.v = 0; m.has = i === 2; m.at = i ? '' : 'pile'; m.gait = 0; m.held = 0; m.yaw = R.set(m) }) }
    for (const m of g.ring) {
      m.gait = 0
      if (m.at) {
        m.v += dt; if (m.at === 'pile') m.yaw += wrap(-PI / 2 - m.yaw) * min(1, dt * 6)
        if (g.guest && m.v > 0.25 && (m.at === 'in' ? !g.ring.some((n) => n.has && !n.at) : m.v < 0.8)) m.v = 0.25 // (the ramp is his: they wait at the pile and inside)
        if (m.v < (m.at === 'pile' ? R.PICK : R.INSIDE) || (g.guest && m.at === 'pile')) continue
        m.has = m.at === 'pile'; m.at = ''
      }
      let gap = 99; for (const n of g.ring) if (n !== m) gap = min(gap, (n.s - m.s + ROUNDWAY) % ROUNDWAY || 99) // to the next man on the way round
      const stop = m.has ? IN - m.s : ROUNDWAY - m.s, go = min((m.has ? 0.95 : 1.15) * dt, stop, max(0, gap - 1.15))
      if (go <= 0 && stop > 0) continue
      const a = R.set(m)
      if (him && hypot(m.x + 0.6 * sin(a) - him.x, m.z + 0.6 * cos(a) - him.z) < 0.6) { if ((m.held += dt) < 3) continue } else m.held = 0
      m.s += go; m.gait = dt > 0 ? go / dt : 0; m.phase += (go / 0.66) * PI
      if (m.has && m.s >= IN - 1e-6) (m.at = 'in'), (m.v = 0)
      else if (!m.has && m.s >= ROUNDWAY - 1e-6) (m.s = 0), (m.at = 'pile'), (m.v = 0)
      const to = R.set(m); m.yaw += wrap(to - m.yaw) * min(1, dt * 7)
    }
  },
  pose(q, o) {
    const S = q.size, v = q.at === 'pile' ? q.v : 0
    idle(q, o)
    if (q.gait > 0.05) stride(o, q.phase, min(1, q.gait))
    if (q.at === 'pile') { // down to it, up against his chest, and round onto the shoulder
      const low = span(v, 0.3, 1) * (1 - span(v, 1.3, 2)), arms1 = span(v, 0.3, 0.9), over = span(v, 2, 2.8), side = from(o, 0.3, 0.44, o.y + 1.62 * S, {})
      o.lean = 0.75 * low; o.hipR = o.hipL = -0.5 * low; o.kneeR = o.kneeL = 0.8 * low; o.y -= 0.07 * low; o.head = 0
      const y = mix(1.15, 0.78, low)
      if (arms1 > 0) for (const s of [1, -1]) hand(o, s, between3(from(o, 0.2, s * 0.3, o.y + 0.95, {}), between3(from(o, 0.5, s * 0.24, y, {}), s > 0 ? side : from(o, 0.28, 0.1, o.y + 1.4 * S, {}), over, {}), arms1), S)
      return
    }
    if (q.has) holdUp(o, S)
  },
  props(g, put) {
    put('cornstoredoor', 0, 2.38, 2.72, 0); put('sack', SACKS.pile[0], 0.16, SACKS.pile[1], 0, 0, 0.8)
    for (const m of g.ring || []) {
      const o = m.pose, S = m.size; if (!o) continue
      const on = from(o, 0.02, 0.42, o.y + 1.68 * S, {})
      if (m.at === 'pile') { if (m.v < 0.95) { put('sack', SACKS.pile[0], 0.46, SACKS.pile[1], 0, 0, 0.8); continue } const r = handOf(o, 1, S), l = handOf(o, -1, S), k = span(m.v, 2, 2.8), c = { x: (r.x + l.x) / 2 + 0.05 * sin(o.yaw), y: (r.y + l.y) / 2 - 0.1, z: (r.z + l.z) / 2 + 0.05 * cos(o.yaw) }, p = between3(c, on, k); put('sack', p.x, p.y + 0.1 * sin(PI * k), p.z, mix(0, o.yaw, k), 0.06 * k, 0.8) }
      else if (m.has && m.at !== 'in') put('sack', on.x, on.y, on.z, o.yaw, 0.06, 0.8)
    }
  },
}
const holdUp = (o, S) => { hand(o, 1, from(o, 0.3, 0.44, o.y + 1.62 * S, {}), S); o.lean = 0.07; o.outL = 0.16 }
goods.push((one, { W }) => one('cornstoredoor', (m) => { m.quad([-1.02, 0, 0], [1.02, 0, 0], [1.02, 2.62, 0], [-1.02, 2.62, 0], 0, 1, 0x1f1512); for (const s of [-1, 1]) m.box(s * 1.32, 1.3, 0.32, 0.07, 2.6, 0.66, 0, 1, W) }))

// ---------------------------------------------------------------- The southern warehouses: a man with baskets to the loading steps, and a clerk.
places.southwarehouses = { ...yardOf((u, v) => u > 2.6 && u < 11.4 && v > 9.6 && v < 15 && !(u > 4.6 && v > 11.2)), list: () => [
  { id: 'southwarehouses-carry-1', x: 3.7, z: 14, y: YARD, yaw: PI, does: 'carry', load: 'basket', path: [[3.7, 14], [3.9, 10.4], [9.8, 10.4]], look: man(GOLD), first: true },
  { id: 'southwarehouses-write-2', x: 2.6, z: 12, y: YARD, yaw: PI / 2, does: 'write', stays: true, stands: true, look: man(WOOL), first: true },
] }
