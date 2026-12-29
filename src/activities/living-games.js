// The people of the Stadium of Domitian, the Circus Flaminius and the Amphitheatre of Taurus: see living.js, which takes these in.
// Pure, but for `things`. Each place stands by itself: its list, its routines, its things.
import { tools } from '../people/routines.js'
const { clamp, ease, mix, wrap, arms, hand, from, between3, along, stride, idle, handOf } = tools
const { sin, cos, abs, min, max, hypot, atan2, PI, floor } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more }), gown = (c = WOOL, more) => ({ dress: 'long', c, ...more })
const FLOOR = 0.16
export const places = {}, routines = {}
const goods = []
export const things = (one, hue) => { for (const f of goods) f(one, hue) }

// ---------------------------------------------------------------- The Stadium: one length, from the stone sill down the sand (-z).
// lane: Lucius's own and those of the two who run with him; from: the sill; to: the line.
export const TRACK = { lane: 5.4, others: [7.3, 9.2], from: 62.2, to: -40, long: 102.2 }
const PACE = [5.75, 6.05]
places.stadium = { list: () => [
  ...TRACK.others.map((x, k) => ({ id: 'stadium-race-' + (k + 1), x, z: TRACK.from, y: FLOOR, yaw: PI, does: 'race', role: 'run', k, stays: true, with: 'stadium-race-3', look: man([RED, GOLD][k]), first: true })),
  { id: 'stadium-race-3', x: 11.6, z: 60.4, y: FLOOR, yaw: -PI / 2, does: 'race', role: 'horn', stays: true, look: man(WOOL), first: true },
  { id: 'stadium-race-4', x: 11.9, z: TRACK.to - 1, y: FLOOR, yaw: -PI / 2 + 0.5, does: 'race', role: 'end', stays: true, with: 'stadium-race-3', look: gown(), first: true },
  { id: 'stadium-jump-5', x: -13.4, z: 49, y: FLOOR, yaw: PI, does: 'jump', stays: true, look: man(BLUE), first: true },
  { id: 'stadium-sit-6', x: -9.85, z: 73.3, y: 1.1, yaw: PI, does: 'sit', stays: true, look: man(WOOL, { hair: 0xb8b4aa }) },
  { id: 'stadium-run-7', x: -5.6, z: 48, y: FLOOR, yaw: PI, does: 'run', path: [[-5.6, 48], [-5.6, -38]], look: man(GREEN), first: true },
  { id: 'stadium-run-8', x: -8.6, z: -30, y: FLOOR, yaw: 0, does: 'run', path: [[-8.6, -42], [-8.6, 52]], look: man(RUST) },
  { id: 'stadium-weights-9', x: -9.4, z: 58.5, y: FLOOR, yaw: 0.6, does: 'weights', stays: true, look: man(WINE) },
  { id: 'stadium-sweep-10', x: 13.6, z: 68, y: FLOOR, yaw: PI, does: 'sweep', path: [[13.6, 68], [13.6, 44]], look: man(GREEN) },
] }
// A runner at full stretch: the knees high, the arms bent and pumping.
const sprint = (o, phase, k) => { stride(o, phase, 1 + 0.65 * k); o.hipR -= 0.2 * k; o.hipL -= 0.2 * k; o.elbR = o.elbL = -1.55; o.armR *= 1.5; o.armL *= 1.5; o.lean = 0.12 + 0.16 * k; o.y += 0.08 * k * abs(cos(phase)) }
routines.race = {
  // Two runners, the man with the trumpet and the judge at the line. Alone they practise their start. join(g): Lucius takes the
  // free lane; ready: they stand at the sill; he sets `set` (toes in the groove), `go` (off), and `s`, how far he is. quit(g): they turn back.
  stay: [600, 900], group: 4, most: 4, works: true,
  start(g) { Object.assign(g, { mode: 'ready', clock: 0, guest: null, horn: 0, set: 0, first: true, won: -1, mates: true }) },
  join(g) { return (g.guest ||= { s: 0, set: false, go: false, get ready() { return g.mode === 'ready' && g.members.every((m) => m.place.role !== 'run' || (m.s || 0) < 0.05) } }) },
  quit(g) { g.guest = null; g.set = 0; if (g.mode === 'run') (g.mode = 'rest'), (g.clock = 0) },
  step(g, dt, him) {
    const G = g.guest, L = TRACK.long
    g.clock += dt
    g.set = clamp(g.set + (G?.set && g.mode === 'ready' ? 3 : -4) * dt)
    g.horn = clamp(g.horn + (G?.set && (g.mode === 'ready' || g.clock < 0.8) ? 3 : -2) * dt)
    if (g.mode === 'ready' && G?.go) (g.mode = 'run'), (g.clock = 0), (g.won = -1)
    let still = true, home = true
    for (const m of g.members) {
      if (m.place.role !== 'run') continue
      const { k } = m.place // (his lane)
      m.s ??= 0; m.v ??= 0; m.gone ??= 0
      let want = 0
      if (g.mode === 'ready') { const u = (g.clock + k * 0.7) % 17, out = !G && u > 11 && u < 12.7; want = out ? 4.6 : m.s > 0.02 ? (G ? -3 : -1.5) : 0 }
      else if (g.mode === 'run') want = m.s < L ? PACE[k] + 0.35 * sin(g.clock * 0.55 + k * 2.4) + clamp(((G?.s ?? m.s) - m.s) * 0.05, -0.35, 0.5) : 0
      else if (g.mode === 'back') want = m.s > 0.02 ? -4 : 0
      // (somebody on the way back: he waits for Lucius, but not for ever)
      if (want < 0 && him && abs(him.x - m.x) < 0.8 && him.z > m.z && him.z - m.z < 1.3 && (m.held = (m.held || 0) + dt) < 3) want = 0
      else if (!want || want > 0) m.held = 0
      m.v += clamp(want - m.v, -(g.mode === 'run' && m.s >= L ? 4.5 : 9) * dt, 5.5 * dt)
      if (m.v < 0) m.v = max(m.v, -m.s / dt)
      m.s += m.v * dt
      if (g.mode === 'run' && m.s >= L && g.won < 0) g.won = (G?.s ?? 0) >= L ? 9 : k
      m.z = TRACK.from - m.s
      m.phase += ((abs(m.v) * dt) / (abs(m.v) > 3 ? 1.35 : 0.72)) * PI
      m.yaw += wrap((m.v < -0.1 ? 0 : g.mode === 'rest' && m.s > 2 ? PI + (k ? 0.9 : 1.3) : PI) - m.yaw) * min(1, dt * 7)
      if (abs(m.v) > 0.05 || (g.mode === 'run' && m.s < L)) still = false
      if (m.s > 0.05) home = false
    }
    if (g.mode === 'run' && still) (g.mode = 'rest'), (g.clock = 0)
    else if (g.mode === 'rest' && g.clock > 3.4) g.mode = 'back'
    else if (g.mode === 'back' && home) (g.mode = 'ready'), (g.clock = 0)
  },
  pose(q, o, g) {
    const role = q.place.role, S = q.size
    if (role === 'horn') { // the trumpet at his lips, or upright beside him
      idle(q, o)
      const k = ease(g.horn)
      o.lean = -0.1 * k; o.yaw += 0.35 * k
      hand(o, 1, between3(from(o, 0.24, 0.3, o.y + 1.02 * S, {}), from(o, 0.36, 0.06, o.y + 1.63 * S, {}), k), S)
      if (k > 0.05) { const l = { a: o.armL, e: o.elbL, u: o.outL }; hand(o, -1, from(o, 0.56, 0, o.y + 1.66 * S), S); o.armL = mix(l.a, o.armL, k); o.elbL = mix(l.e, o.elbL, k); o.outL = mix(l.u, o.outL, k) }
      return
    }
    if (role === 'end') { // he watches them come, and lifts the palm for the first
      idle(q, o)
      const k = g.mode === 'run' && (g.guest?.s ?? 0) > 70 || (g.mode === 'rest' && g.clock < 2.4 && g.won >= 0) ? 1 : 0
      q.up = clamp((q.up || 0) + (k ? 0.05 : -0.04))
      hand(o, 1, between3(from(o, 0.3, 0.28, o.y + 1.05 * S, {}), from(o, 0.3, 0.3, o.y + 1.98 * S, {}), ease(q.up)), S)
      o.head = 0.3 * sin(q.t * 0.4)
      return
    }
    const { k } = q.place, v = q.v || 0
    if (abs(v) > 0.3) { v > 3 ? sprint(o, q.phase, clamp((v - 2.5) / 3)) : stride(o, q.phase, min(1.1, 0.6 + abs(v) / 6)); if (v < -3) (o.elbR = o.elbL = -1.3); return }
    if (g.mode === 'rest' && q.s > 2) { // out of breath; the first of them has his arms up
      const b = sin(q.t * 5)
      if (g.won === k) { arms(o, -2.75 + 0.12 * b, -0.25, 0.3); o.lean = -0.08; o.y += 0.05 * abs(b); return }
      o.lean = 0.72 + 0.04 * b; o.hipR = o.hipL = -0.3; o.kneeR = o.kneeL = 0.42; o.y -= 0.05
      for (const s of [1, -1]) hand(o, s, from(o, 0.3, s * 0.2, o.y + 0.66 * S), S)
      return
    }
    // Loosening up: heels to the back, arms round; then the toes in the groove.
    const u = (q.t + k * 4) % 11, a = q.t * 5.5, set = ease(g.set)
    idle(q, o)
    if (u < 4) (o.hipR = -0.7 * max(0, sin(a))), (o.kneeR = 1.3 * max(0, sin(a))), (o.hipL = -0.7 * max(0, -sin(a))), (o.kneeL = 1.3 * max(0, -sin(a))), (o.elbR = o.elbL = -1.4), (o.armR = 0.4 * sin(a)), (o.armL = -0.4 * sin(a))
    else if (u < 7) (o.armR = -q.t * 3.2), (o.armL = -q.t * 3.2 - 0.4), (o.outR = o.outL = 0.2)
    else (o.lean = 0.5 + 0.12 * sin(q.t * 2.4)), (o.hipL = -0.75), (o.kneeL = 0.15), (o.hipR = 0.1), (o.kneeR = 0.5), (o.y -= 0.09), arms(o, -0.55, -0.15, 0.05)
    if (set > 0) { // standing, one foot before the other, the arms stretched out
      const w = { hipR: 0.4, kneeR: 0.45, hipL: -0.6, kneeL: 0.75, lean: 0.55, armR: -1.55, armL: -1.35, elbR: -0.15, elbL: -0.2, outR: 0.02, outL: 0.02, head: 0 }
      for (const l in w) o[l] = mix(wrap(o[l]), w[l], set)
      o.y = mix(o.y, q.y - 0.1, set)
    }
  },
  prop(q, o, put) {
    if (q.place.role === 'horn') { const g = q.place.group, r = handOf(o, 1, q.size), k = ease(g.horn); put('tuba', r.x, r.y, r.z, o.yaw, mix(-1.45, -0.12, k)) }
    if (q.place.role === 'end') { const r = handOf(o, 1, q.size); put('palm', r.x, r.y, r.z, o.yaw, -PI / 2 + 0.15) }
  },
  props(g, put) { put('goal', 10.9, FLOOR, TRACK.to, 0); for (let i = 0; i < 5; i++) put('chalk', 4.2 + 1.5 * i, FLOOR + 0.035, TRACK.to, 0) },
}
// The long jump: weights in both hands, a run, off, the weights thrown forward and drawn back, and down in the dug earth.
const JUMP = { T: 17, start: 49, off: 38.2, land: 33.6 }
routines.jump = {
  stay: [600, 900], group: 1, most: 1, works: true,
  start(g) { g.u = 0 },
  at(u) { // [z, height, what, how far through it]
    const { start, off, land } = JUMP, run = 2.7, fly = 0.72
    if (u < 3) return [start, 0, 'swing', u / 3]
    if (u < 3 + run) { const k = (u - 3) / run; return [mix(start, off, k * k * 0.55 + k * 0.45), 0, 'run', k] }
    if (u < 3 + run + fly) { const k = (u - 3 - run) / fly; return [mix(off, land, k), 3.4 * k * (1 - k) * 0.92, 'fly', k] }
    if (u < 8.6) return [land, 0, 'land', (u - 3 - run - fly) / (8.6 - 3 - run - fly)]
    if (u < 10) return [land, 0, 'see', (u - 8.6) / 1.4]
    return [mix(land, start, clamp((u - 10) / 6.4)), 0, u < 16.4 ? 'back' : 'swing', clamp((u - 10) / 6.4)]
  },
  step(g, dt) {
    const [m] = g.members, was = m.z
    g.u = (g.u + dt * (1 - ease(m.look))) % JUMP.T
    const [z, , what] = routines.jump.at(g.u)
    m.z = z; m.phase += (abs(z - was) / (what === 'run' ? 1.3 : 0.72)) * PI
    m.yaw += wrap((what === 'back' ? 0 : what === 'see' ? PI / 2 : PI) - m.yaw) * min(1, dt * 6)
  },
  pose(q, o, g) {
    const [, up, what, k] = routines.jump.at(g.u)
    if (what === 'run') { sprint(o, q.phase, 0.3 + 0.7 * k); arms(o, -0.5, -0.6, 0.1); o.armR += 0.35 * sin(q.phase); o.armL -= 0.35 * sin(q.phase); return }
    if (what === 'back') return stride(o, q.phase, 0.9)
    if (what === 'fly') { const f = ease(k * 1.7), b = ease((k - 0.62) / 0.38); o.y += up; arms(o, mix(mix(-0.4, -1.75, f), 0.35, b), -0.12, 0.08); o.hipR = mix(-0.2, -1.35, ease(k * 1.4)); o.hipL = mix(0.6, -1.3, ease(k * 1.4)); o.kneeR = o.kneeL = mix(0.7, 0.25, b); o.lean = mix(0.05, 0.5, ease(k * 1.3)); return }
    if (what === 'land') { const d = 1 - ease((k - 0.25) / 0.6); o.hipR = o.hipL = -1.25 * d; o.kneeR = o.kneeL = 1.55 * d; o.y -= 0.22 * d; o.lean = 0.5 * d; arms(o, mix(-0.1, 0.35, d), -0.15, 0.1); return }
    idle(q, o)
    if (what === 'see') { o.lean = 0.3; o.head = 0.5; return }
    const a = sin(g.u * 4.4); arms(o, -0.55 * a - 0.35, -0.15, 0.06); o.lean = 0.12 + 0.1 * a; o.hipR = o.hipL = -0.14 - 0.12 * a; o.kneeR = o.kneeL = 0.25 + 0.16 * a; o.y -= 0.03
  },
  prop(q, o, put) { for (const s of [1, -1]) { const h = handOf(o, s, q.size); put('weight', h.x, h.y, h.z, o.yaw, 0) } },
}
goods.push((one, { W, PALE, BRONZE }) => {
  one('tuba', (m) => { m.box(0, 0, 0.42, 0.045, 0.045, 1.15, 0, 1, BRONZE); m.box(0, 0, 1.03, 0.1, 0.1, 0.1, 0, 1.15, 0xe2b45c); m.box(0, 0, 1.11, 0.17, 0.17, 0.07, 0, 1.2, 0xe2b45c) }) // (his grip a little before the mouthpiece)
  one('palm', (m) => { m.box(0, 0, 0.3, 0.03, 0.03, 0.75, 0, 1, 0x7f8a45); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) m.tri([0, 0, 0.3 + i * 0.13], [0, 0, 0.38 + i * 0.13], [s * (0.24 - 0.02 * i), 0, 0.5 + i * 0.13], 0, i % 2 ? 1 : 0.85, 0x6f8f3c) })
  one('goal', (m) => { m.box(0, 0.95, 0, 0.12, 1.9, 0.12, 0, 1, PALE); m.box(0, 1.96, 0, 0.2, 0.12, 0.2, 0, 1, 0xe2b45c); for (const y of [0.5, 1.15]) m.box(0, y, 0, 0.14, 0.26, 0.14, 0, 1, 0xc8402c); m.box(0, 0.05, 0, 0.4, 0.1, 0.4, 0, 0.9, W) })
  one('chalk', (m) => m.quad([-0.75, 0, 0.09], [0.75, 0, 0.09], [0.75, 0, -0.09], [-0.75, 0, -0.09], 0, 1, 0xfffaf0))
})

// ---------------------------------------------------------------- The Circus Flaminius: stalls along both edges, a platform for speakers.
// A bargain by hands and fingers, T seconds long: who, what, how many fingers. The buyer is one of the people, or Lucius (lend-games.js).
export const BARGAIN = [[1.4, 'both', 'look'], [2, 'buyer', 'offer', 2], [2.1, 'seller', 'no', 5], [1.5, 'buyer', 'shock'], [1.9, 'buyer', 'offer', 3], [2.1, 'seller', 'heart', 4], [2, 'buyer', 'away'], [1.7, 'seller', 'call'], [2.3, 'both', 'end']]
export const LONG = BARGAIN.reduce((n, b) => n + b[0], 0)
// What goes on at second t: k rises and falls over the turn, f runs from 0 to 1.
export const turnAt = (t, out = {}) => { let u = clamp(t, 0, LONG - 0.001), i = 0; while (u >= BARGAIN[i][0]) u -= BARGAIN[i++][0]; const [T, who, what, n = 0] = BARGAIN[i]; return Object.assign(out, { i, who, what, n, f: u / T, k: ease(u / 0.35) * (1 - ease((u - T + 0.35) / 0.35)) }) }
// n fingers up from a hand at (x, y, z); yaw: the way he looks who shows them; k: how big.
export const digits = (put, n, x, y, z, yaw, k = 1) => { for (let i = 0; i < n; i++) { const d = i - (n - 1) / 2; put('finger', x + 0.045 * k * d * cos(yaw), y, z - 0.045 * k * d * sin(yaw), yaw, 0, k, -0.16 * d) } }
// The stalls: s the side, v along it. free: nobody buys there, he waits for Lucius.
export const STALLS = [{ s: 1, v: 3.1, free: true }, { s: 1, v: 62.9 }, { s: 1, v: 78.1, free: true }, { s: -1, v: 28.1 }, { s: -1, v: -46.9 }]
const SELL = 15.45, BUY = 12.75, TOP = 0.92 // how far from the middle they stand; the counter's top
places.northcircus = { list: () => [
  ...STALLS.flatMap(({ s, v, free }, i) => [
    { id: 'northcircus-haggle-' + (2 * i + 1), x: s * SELL, z: v, y: FLOOR, yaw: (-s * PI) / 2, does: 'haggle', role: 'seller', stays: true, look: man([GREEN, BLUE, GOLD, WINE, RED][i]), first: i < 3 },
    ...(free ? [] : [{ id: 'northcircus-haggle-' + (2 * i + 2), x: s * BUY, z: v, y: FLOOR, yaw: (s * PI) / 2, does: 'haggle', role: 'buyer', stays: true, with: 'northcircus-haggle-' + (2 * i + 1), look: man([WOOL, WOOL, GOLD, GREEN, BLUE][i]), first: i === 1 }]),
  ]),
  { id: 'northcircus-speak-20', x: 14.7, z: -29.5, y: 1.97, yaw: -PI / 2, does: 'speak', role: 'speaker', stays: true, look: gown(), first: true },
  ...[[8.4, -32.6], [7.2, -30.9], [8.6, -29], [7, -27.4], [8.3, -26]].map(([x, z], i) => ({ id: 'northcircus-speak-' + (21 + i), x, z, y: FLOOR, yaw: PI / 2, does: 'speak', role: 'hears', stays: true, with: 'northcircus-speak-20', look: i % 2 ? gown([0, WOOL, 0, 0xf4ead2][i]) : man([BLUE, 0, GOLD, 0, GREEN][i]), first: i < 3 })),
  { id: 'northcircus-carry-30', x: 0, z: 66, y: FLOOR, yaw: PI, does: 'carry', load: 'basket', path: [[0, 66], [2, 22], [9.4, 7.4]], look: man(RUST) },
  { id: 'northcircus-sweep-31', x: -9.4, z: 38, y: FLOOR, yaw: PI, does: 'sweep', path: [[-9.4, 38], [-9.4, 33]], look: man(WINE) },
  ...[-1, 1].map((s, i) => ({ id: 'northcircus-argue-' + (32 + i), x: -3.6 + s * 0.65, z: 52, y: FLOOR, yaw: (-s * PI) / 2, does: 'argue', stays: true, with: 'northcircus-argue-' + (33 - i), look: man([BLUE, GOLD][i]) })),
  { id: 'northcircus-walk-34', x: -8.6, z: -20, y: FLOOR, yaw: 0, does: 'walk', path: [[-8.6, -40], [-8.4, 22], [-9, 60]], look: gown() },
] }
const b0 = {}
routines.haggle = { // place.role: 'seller', 'buyer'. join(g): Lucius bargains with a seller who stands alone; he moves g.guest.t on, up to LONG. quit(g)
  stay: [600, 900], group: 1, most: 2, works: true,
  start(g) { g.free = g.places.length < 2; g.u = g.t % (LONG + 6); g.guest = null; g.bye = 9; g.mates = true },
  join(g) { return (g.guest = { t: 0 }) },
  quit(g) { g.guest = null; g.bye = 0; g.u = LONG },
  step(g, dt) { g.bye += dt; g.u = (g.u + dt) % (LONG + 6) },
  now: (g) => (g.guest ? g.guest.t : g.free ? -1 : g.u < LONG ? g.u : -1),
  pose(q, o, g) {
    const S = q.size, seller = q.place.role === 'seller', t = routines.haggle.now(g)
    idle(q, o)
    if (t < 0) { // between two customers
      if (!seller) { o.lean = 0.24; hand(o, 1, from(o, 0.62, 0.15 + 0.2 * sin(q.t * 0.7), o.y + 0.96), S); o.head = 0.4 * sin(q.t * 0.7); return }
      if (g.bye < 2.2) { const k = ease(g.bye / 0.3) * (1 - ease((g.bye - 1.7) / 0.5)); o.armR = mix(o.armR, -2.5, k); o.elbR = -0.5 + 0.35 * k * sin(q.t * 9); o.outR = 0.25; return } // (a wave after him)
      const u = q.t % 13, cry = ease((u - 7.5) / 0.4) * (1 - ease((u - 11) / 0.5)), tidy = 1 - ease((u - 6.6) / 0.6) + ease((u - 12) / 0.8)
      if (tidy > 0.02) { o.lean = 0.3 * tidy; for (const s of [1, -1]) hand(o, s, from(o, 0.6, s * 0.2 + 0.34 * sin(q.t * 0.9), TOP + 0.24 + 0.05 * sin(q.t * 3.6 + s)), S) }
      else { arms(o, -1.1 - 0.25 * sin(q.t * 4), -0.6, 0.55 * cry); o.armL = mix(-0.2, -2.1, cry); o.elbL = mix(-0.2, -1.5, cry); o.head = 0.6 * sin(q.t * 0.9) } // (calls his wares, a hand by his mouth)
      return
    }
    const b = turnAt(t, b0), mine = b.who === q.place.role, k = b.k, w = sin(q.t * 9)
    if (b.what === 'look') { // the cloth across his arms; the other feels it
      if (seller) { o.lean = 0.12 + 0.12 * k; for (const s of [1, -1]) hand(o, s, from(o, 0.5 + 0.2 * k, s * 0.24, o.y + 1.12 * S), S) }
      else { o.lean = 0.3 * k; hand(o, 1, from(o, 0.45 + 0.3 * k, 0.1 + 0.08 * sin(q.t * 4), o.y + 1.12 * S), S) }
    } else if (b.what === 'offer' || b.what === 'no' || b.what === 'heart') {
      if (mine) {
        o.lean = 0.1 * k; hand(o, 1, between3(from(o, 0.3, 0.3, o.y + 1 * S, {}), from(o, 0.45, 0.24, o.y + (1.62 + 0.03 * w) * S, {}), k), S)
        if (b.what === 'heart') hand(o, -1, from(o, 0.24, 0.02, o.y + 1.3 * S), S)
        if (b.what === 'no') (o.head = 0.45 * k * sin(q.t * 8)), (o.lean = -0.08 * k), (o.armL = -0.5 * k), (o.elbL = -1), (o.outL = 0.5 * k)
      } else { o.head = 0; if (seller) arms(o, -0.55, -1.75, -0.25); else (o.armL = -0.35), (o.elbL = -1.35), (o.outL = 0.42) }
    } else if (b.what === 'shock' && mine) { arms(o, mix(-0.1, -2.35, k), mix(-0.15, -0.5, k), 0.45 * k); o.lean = -0.14 * k; o.head = 0.2 * sin(q.t * 7) }
    else if (b.what === 'away' && mine) { const a = ease(b.f / 0.35) * (1 - ease((b.f - 0.85) / 0.15)); o.yaw += 2.3 * a; o.X += 0.35 * a * sin(o.yaw); o.Z += 0.35 * a * cos(o.yaw); stride(o, q.t * 5, b.f < 0.4 ? 0.7 : 0); o.head = -0.6 * ease((b.f - 0.5) / 0.2) }
    else if (b.what === 'call' && mine) { o.lean = 0.3 * k; hand(o, 1, from(o, 0.62, 0.2, o.y + (1.5 + 0.14 * sin(q.t * 8)) * S), S); o.armL = mix(o.armL, -1.2, k); o.elbL = -0.5 }
    else if (b.what === 'end') {
      if (g.guest) (seller ? (arms(o, mix(-0.1, -0.75, k), -1.15, 0.75 * k), (o.head = 0.3 * sin(q.t * 6))) : 0) // (no deal: a shrug)
      else { o.lean = 0.42 * k; hand(o, 1, from(o, 1.05, 0.02, o.y + (1.18 + 0.05 * w * k) * S), S) } // (hand in hand over the counter)
    }
  },
  prop(q, o, put, g = q.place.group) {
    const t = routines.haggle.now(g), S = q.size, seller = q.place.role === 'seller'
    if (t < 0) return void (seller && put('bolt', o.X + 0.95 * sin(o.yaw), TOP + 0.1, o.Z + 0.95 * cos(o.yaw), o.yaw))
    const b = turnAt(t, b0)
    if (seller) { if (b.what === 'look') { const r = handOf(o, 1, S), l = handOf(o, -1, S); put('bolt', (r.x + l.x) / 2, (r.y + l.y) / 2 + 0.08, (r.z + l.z) / 2, o.yaw) } else put('bolt', o.X + 0.95 * sin(o.yaw), TOP + 0.1, o.Z + 0.95 * cos(o.yaw), o.yaw) }
    if (b.n && b.who === q.place.role && b.k > 0.6) { const h = handOf(o, 1, S); digits(put, b.n, h.x, h.y + 0.02, h.z, o.yaw, 1.5 * b.k) }
  },
}
routines.speak = { // one speaks from the platform, the others hear him: they nod, and now and then an arm goes up or they clap
  stay: [600, 900], group: 2, most: 9, works: true, T: 21,
  pose(q, o, g) {
    const u = g.t % 21, S = q.size, cheer = ease((u - 15.5) / 0.5) * (1 - ease((u - 19.5) / 0.7))
    idle(q, o)
    if (q.place.role === 'speaker') {
      const n = floor(g.t / 4.2) % 4, v = (g.t % 4.2) / 4.2, k = ease(v * 5) * (1 - ease(v * 5 - 4)) * (1 - cheer), b = sin(g.t * 4.6), at = from(o, 0.3, -0.12, o.y + 1.12 * S, {})
      o.yaw += 0.4 * sin(g.t * 0.35); o.head = 0.35 * sin(g.t * 0.6); hand(o, -1, at, S) // (his left holds the gown's fold)
      if (n === 0) (o.armR = mix(-0.3, -1.5 + 0.12 * b, k)), (o.elbR = mix(-0.4, -0.25, k)), (o.outR = 0.45 * k)
      else if (n === 1) (o.armR = mix(-0.3, -2.6 + 0.14 * b, k)), (o.elbR = mix(-0.4, -0.3, k)), (o.lean = -0.08 * k)
      else if (n === 2) (o.armR = mix(-0.3, -1.05 + 0.3 * b, k)), (o.elbR = mix(-0.4, -0.7, k)), (o.lean = 0.16 * k)
      else { const l = from(o, 0.24, 0.05, o.y + 1.32 * S, {}); hand(o, 1, between3(from(o, 0.2, 0.32, o.y + 0.95 * S, {}), l, k), S) }
      return
    }
    const me = g.members.indexOf(q), a = g.places[0]
    o.yaw = atan2(a.x - o.X, a.z - o.Z); o.head = 0.12 * sin(q.t * 0.5 + q.seed)
    const nod = ease(sin(q.t * 0.8 + me * 2) * 4 - 2.6); o.lean += 0.07 * nod * (1 + sin(q.t * 6))
    if (!cheer) return
    if (me % 2) (o.armR = mix(o.armR, -2.75 + 0.15 * sin(q.t * 7), cheer)), (o.elbR = mix(o.elbR, -0.2, cheer))
    else { const w = abs(sin(q.t * 9 + me)); o.lean = 0.1; for (const s of [1, -1]) hand(o, s, from(o, 0.42, s * (0.03 + 0.14 * w * cheer), o.y + 1.24 * S), S) }
  },
}
goods.push((one) => {
  one('finger', (m) => m.box(0, 0.06, 0, 0.032, 0.13, 0.035, 0, 1, 0xd99a68))
  one('bolt', (m) => { m.box(0, 0, 0, 0.62, 0.13, 0.34, 0, 1, 0x2f7391); m.box(0, 0.075, 0, 0.62, 0.02, 0.34, 0, 1.1, 0x3f8aa8); m.quad([-0.31, 0.02, 0.18], [0.31, 0.02, 0.18], [0.31, -0.22, 0.2], [-0.31, -0.2, 0.2], 0, 1, 0x2f7391); m.box(0, -0.2, 0.2, 0.62, 0.05, 0.015, 0, 1, 0xe8a938) }) // (a folded cloth, one end hanging)
})

// ---------------------------------------------------------------- The Amphitheatre of Taurus: stone below, the carpenters' timber above.
// Round the oval: a from the back (0) by the right (PI / 2); r metres out from the edge of the sand.
const oval = (a, r) => [(12.1 + r) * sin(a), -(16.7 + r) * cos(a)]
export const FENCE = { x: 11.93, z: 0.4, long: 3, row: [0.5, 0.85, 1.2] } // the boards before the stone, on the right; the upper one is loose
const nailer = (n, a, c) => { const [x, z] = oval(a, 0.86), at = (d, r) => { const [u, v] = oval(a + d, r); return [u, 3.1, v] }; return { id: 'taurus-nail-' + n, x, z, y: 2.2, yaw: PI - a, does: 'nail', stays: true, on: [at(0, 1.42), at(0.018, 1.46), at(-0.018, 1.44)], look: man(c), first: true } }
places.taurus = { list: () => [
  nailer(1, 1.96, RUST), nailer(2, -1.2, GREEN), nailer(3, 0.62, BLUE),
  ...[-1, 1].map((s, i) => ({ id: 'taurus-saw-' + (4 + i), x: -6 + s * 1.22, z: -5, y: FLOOR, yaw: (-s * PI) / 2, does: 'saw', stays: true, with: 'taurus-saw-' + (5 - i), look: man([GOLD, WINE][i]), first: true })),
  { id: 'taurus-sweep-6', x: 6.4, z: -9, y: FLOOR, yaw: 0, does: 'sweep', path: [[6.4, -9], [7.4, -3.6]], look: man(WOOL), first: true },
  { id: 'taurus-sweep-7', x: -4.6, z: 9.4, y: FLOOR, yaw: PI, does: 'sweep', path: [[-4.6, 9.4], [-7.4, 3.4]], look: man(BLUE) },
  { id: 'taurus-carry-8', x: 1.4, z: 20, y: FLOOR, yaw: PI, does: 'carry', load: 'plank', path: [[1.4, 20], [0.4, 10.6], [-3, -1.6]], look: man(RUST) },
] }
routines.nail = { // on his feet before a board: five blows, and the next nail out of the bag at his belt. place.on: where the nails go
  stay: [600, 900], works: true, T: 6.4, BEAT: 0.78,
  aim(q) {
    const { T, BEAT } = routines.nail, u = (q.t + q.seed) % T, n = 5 * BEAT, v = (u % BEAT) / BEAT, i = floor((q.t + q.seed) / T), on = q.place.on
    if (u < n) return { p: on[i % on.length], back: v < 0.6 ? ease(v / 0.6) : 1 - ((v - 0.6) / 0.4) ** 2, bag: 0, in: (u / n) * 0.09, i }
    const k = (u - n) / (T - n); return { p: on[(k > 0.5 ? i + 1 : i) % on.length], back: 0.35, bag: sin(PI * k), in: k > 0.5 ? 0 : 0.09, i, k }
  },
  pose(q, o) {
    const { p, back, bag } = routines.nail.aim(q), S = q.size, d = max(0.3, hypot(p[0] - o.X, p[2] - o.Z)), hit = 1 - back
    o.lean = 0.42 + 0.08 * hit - 0.25 * bag; o.hipL = -0.42; o.kneeL = 0.5; o.hipR = 0.22; o.kneeR = 0.12; o.y -= 0.06
    hand(o, 1, between3(from(o, d - 0.3, 0.05, p[1] + 0.12, {}), from(o, 0.16, 0.42, o.y + 1.5 * S, {}), back), S)
    hand(o, -1, between3(from(o, d - 0.08, -0.05, p[1] + 0.09, {}), from(o, 0.14, -0.34, o.y + 0.98 * S, {}), bag), S)
    o.head = -0.3 * bag
  },
  prop(q, o, put) { const { p, back, bag, in: deep, k } = routines.nail.aim(q), r = handOf(o, 1, q.size); put('maul', r.x, r.y, r.z, o.yaw, -1.3 * back); if (bag < 0.3 || k > 0.8) put('nail', p[0], p[1] + 0.1 - deep, p[2], 0) },
}
goods.push((one, { PALE, IRON }) => {
  one('maul', (m) => { m.box(0, 0, 0.12, 0.04, 0.04, 0.38, 0, 1, PALE); m.box(0, 0, 0.3, 0.085, 0.22, 0.09, 0, 1, IRON); m.box(0, -0.1, 0.3, 0.1, 0.04, 0.105, 0, 1.25, IRON) }) // (its faces up and down)
  one('nail', (m) => { m.box(0, -0.04, 0, 0.018, 0.12, 0.018, 0, 1, IRON); m.box(0, 0.02, 0, 0.05, 0.016, 0.05, 0, 1.3, IRON) }) // (its head up)
  one('board1', (m) => m.box(0, 0, 0, 0.32, 0.07, 3, 0, 1, 0xb0733a))
})

// ---------------------------------------------------------------- The dyers across the Tiber: a step behind every vat, a paddle, and cloth in the hot dye. The yard: shop-yards.js.
export const VATS = { x: [-10.2, -6, 6, 10.2], z: 4.4, water: 1.76, step: 0.76, stand: 2.5 } // the second one is free for Lucius
const YARD = 0.06, DIPS = ['dipwine', 'dipgold', 'dipblue', 'dipred']
places.westdyers = { laid: YARD, list: () => [
  ...[0, 2, 3].map((k, i) => ({ id: 'westdyers-vat-' + (i + 1), x: VATS.x[k], z: VATS.stand, y: VATS.step, yaw: 0, does: 'vat', k, stays: true, look: man([RUST, WOOL, GREEN][i]), first: i < 2 })),
  { id: 'westdyers-carry-4', x: 4, z: 8, y: YARD, yaw: PI, does: 'carry', load: 'basket', path: [[4, 8], [4, 5.6], [2.6, 1.6], [-8.4, 1.2]], look: man(BLUE) },
] }
routines.vat = { // round and round with the paddle; then the cloth is lifted out to see how far it is, and let down again
  stay: [600, 900], works: true, T: 19,
  aim(q, o) {
    const u = (q.t + q.seed) % 19, up = ease((u - 13) / 1) * (1 - ease((u - 17) / 1)), a = q.t * 1.9, S = q.size
    const tip = { x: q.place.x + 0.5 * sin(a) * (1 - up), y: mix(VATS.water - 0.12, 2.75, up), z: mix(4.2 + 0.42 * cos(a), 4.1, up) }
    return { up, a, tip, top: between3(from(o, 0.28 + 0.09 * cos(a), 0.34, o.y + 1.5 * S, {}), from(o, 0.22, 0.26, o.y + 0.95 * S, {}), up) }
  },
  pose(q, o) {
    const { up, a, tip, top } = routines.vat.aim(q, o), l = hypot(tip.x - top.x, tip.y - top.y, tip.z - top.z)
    o.lean = mix(0.16 + 0.08 * cos(a), -0.08, up); o.hipL = -0.3; o.kneeL = 0.3; o.hipR = 0.14
    hand(o, 1, top, q.size); hand(o, -1, between3(top, tip, 0.42 / l), q.size); o.head = 0.12 * sin(q.t * 0.7)
  },
  prop(q, o, put) {
    const { up, a, tip } = routines.vat.aim(q, o), r = handOf(o, 1, q.size), { x, k } = q.place
    along(put, 'paddle', r, tip, -0.3)
    if (up > 0.25) put(DIPS[k], tip.x, tip.y, tip.z - 0.05, 0.1 * sin(q.t * 2)); else for (const s of [0, 2.4]) put(DIPS[k] + 'wad', x + 0.55 * sin(a - 0.7 - s), VATS.water, VATS.z + 0.55 * cos(a - 0.7 - s), a + s)
    put('stair', x, YARD, VATS.stand, 0)
  },
}
goods.push((one, { W, PALE }) => {
  one('paddle', (m) => { m.box(0, 0, 0.75, 0.055, 0.055, 1.9, 0, 1, PALE); m.box(0, 0, 1.75, 0.2, 0.04, 0.34, 0, 1, PALE) })
  one('stair', (m) => { m.box(0, 0.35, 0.05, 1.5, 0.7, 0.9, 0, 0.9, PALE); m.box(0, 0.68, 0.05, 1.56, 0.05, 0.96, 0, 1.05, PALE); m.box(0, 0.17, -0.6, 1.1, 0.34, 0.36, 0, 0.85, W) }) // (0.7 high, the lower tread to the house)
  for (const [k, c] of [['dipwine', 0x8a2c4c], ['dipgold', 0xe09a30], ['dipblue', 0x347c96], ['dipred', 0xc23c30], ['dippale', 0xf3e6c4]]) {
    one(k, (m) => { for (let i = 0; i < 3; i++) { const x = -0.33 + i * 0.22, y = 0.06 * (i % 2); m.quad([x, -0.85 - y, 0.06 * (i - 1)], [x + 0.22, -0.85 + y, 0.05], [x + 0.22, 0.04, 0], [x, 0.04, 0], 0, i % 2 ? 0.88 : 1, c) } })
    one(k + 'wad', (m) => { m.lathe([[0.24, -0.05, 0, 0.85, c], [0.32, 0.02, 0, 1, c], [0.14, 0.12, 0, 1.08, c], [0, 0.13]], 6, { sz: 0.75 }) })
  }
})

// ---------------------------------------------------------------- The shield maker: a round shield flat on the block, and the metal of its rim beaten down piece by piece.
export const BLOCK = { mine: [2.2, 3.3], his: [-2, 3.5], top: 0.94, bits: 6 } // the top: the shield's upper face at the rim
const RIM = 0.78
places.eastshields = { laid: YARD, list: () => [
  { id: 'eastshields-rim-1', x: BLOCK.his[0], z: BLOCK.his[1] + 1.32, y: YARD, yaw: PI, does: 'rim', stays: true, on: [-0.12, 0.1, 0].map((d) => [BLOCK.his[0] + d, BLOCK.top, BLOCK.his[1] + RIM - 0.05]), look: man(BLUE), first: true },
  { id: 'eastshields-carry-2', x: 7, z: 7.6, y: YARD, yaw: PI, does: 'carry', load: 'plank', path: [[7, 7.6], [1, 7.6], [-7, 7.4]], look: man(GOLD) },
] }
routines.rim = {
  stay: [600, 900], works: true,
  aim: (q) => routines.nail.aim(q),
  pose(q, o) { routines.nail.pose(q, o) },
  prop(q, o, put) {
    routines.nail.prop(q, o, put)
    const [x, z] = BLOCK.his
    put('block', x, YARD, z, 0); put('parma', x, BLOCK.top - 0.06, z, 0); for (let i = 0; i < BLOCK.bits; i++) rimAt(put, BLOCK.his, i)
  },
}
// A piece of the rim, k sixths of the way round from who stands at it; up: how far it still stands off.
export const rimAt = (put, [x, z], k, up = 0) => { const a = (k * 2 * PI) / BLOCK.bits; put('rimbit', x + RIM * sin(a), BLOCK.top + up, z + RIM * cos(a), a) }
goods.push((one, { W, PALE, BRONZE }) => {
  one('block', (m) => { m.lathe([[0.42, 0, 0, 0.85, W], [0.36, 0.4, 0, 0.95, W], [0.4, 0.78, 0, 1, W], [0, 0.78]], 8); m.box(0, 0.79, 0, 0.5, 0.05, 0.9, 0, 1, PALE) })
  one('parma', (m) => { const N = 12, p = (i, k, y) => [0.78 * k * sin((i * 2 * PI) / N), y, 0.78 * k * cos((i * 2 * PI) / N)]; for (let i = 0; i < N; i++) { m.quad(p(i, 1, 0.03), p(i + 1, 1, 0.03), p(i + 1, 0.5, 0.1), p(i, 0.5, 0.1), 0, i % 2 ? 1 : 0.94, 0xb8342a); m.tri(p(i, 0.5, 0.1), p(i + 1, 0.5, 0.1), [0, 0.13, 0], 0, 1, i % 2 ? 0xe8a938 : 0xc8402c); m.quad(p(i, 1, -0.02), p(i + 1, 1, -0.02), p(i + 1, 1, 0.03), p(i, 1, 0.03), 0, 1, PALE) } m.box(0, 0.15, 0, 0.24, 0.12, 0.24, 0, 1, BRONZE) })
  one('rimbit', (m) => { m.box(0, 0, -0.01, 0.62, 0.05, 0.09, 0, 1.1, 0xe2b45c); for (const s of [-1, 1]) m.box(s * 0.33, 0, -0.05, 0.16, 0.05, 0.08, 0, 1, 0xd0a045) }) // (across his way of looking; the middle of its outer edge at the origin)
})

// ---------------------------------------------------------------- The weavers, on the open upper floor, and two sawyers before the cartwright's shed. Nobody comes in there; one sees them from the street.
const LOFT = 3.86
places.eastweavers = { laid: YARD, list: () => [-10.1, -6.05, 2.05, 6.1].map((x, i) => ({ id: 'eastweavers-weave-' + (i + 1), x, z: -1.24, y: LOFT, yaw: PI, does: 'weave', stays: true, look: gown([BLUE, GOLD, WINE, GREEN][i]), first: i === 1 || i === 2 })) }
places.eastcartwright = { laid: YARD, list: () => [-1, 1].map((s, i) => ({ id: 'eastcartwright-saw-' + (1 + i), x: 0.4 + s * 1.22, z: 5, y: YARD, yaw: (-s * PI) / 2, does: 'saw', stays: true, with: 'eastcartwright-saw-' + (2 - i), look: man([RED, BLUE][i]), first: true })) }
routines.weave = { // the thread from hand to hand across the loom, and back; then it is beaten up, twice
  stay: [600, 900], works: true, T: 5.6,
  aim(q) { const u = (q.t + q.seed) % 5.6, over = ease((u - 0.2) / 1.5) - ease((u - 2.1) / 1.5), beat = u > 3.8 ? abs(sin(((u - 3.8) / 1.8) * 2 * PI)) : 0; return { over, beat, up: ease((u - 3.6) / 0.3) * (1 - ease((u - 5.3) / 0.3)) } },
  pose(q, o) {
    const { over, beat, up } = routines.weave.aim(q), S = q.size, x = mix(-0.42, 0.42, over)
    o.lean = 0.12 - 0.05 * up; o.hipL = -0.1; o.kneeL = 0.14; o.yaw += 0.14 * (over - 0.5) * (1 - up)
    hand(o, 1, from(o, 0.56, mix(max(0.08, x), 0.16, up), o.y + mix(1.34, 1.42 + 0.24 * beat, up) * S), S)
    hand(o, -1, from(o, 0.56, mix(min(-0.08, x), -0.16, up), o.y + mix(1.3, 1.42 + 0.24 * beat, up) * S), S)
    o.head = 0.3 * (over - 0.5) * -1
  },
  prop(q, o, put) { const { over, up } = routines.weave.aim(q), h = handOf(o, over > 0.5 || up > 0.5 ? 1 : -1, q.size); up > 0.5 ? put('batten', h.x, h.y, h.z, o.yaw + PI / 2) : put('bobbin', h.x, h.y, h.z, o.yaw + PI / 2) },
}
goods.push((one, { PALE, HEMP }) => {
  one('batten', (m) => m.box(0, 0, 0.1, 0.03, 0.09, 0.75, 0, 1, PALE))
  one('bobbin', (m) => { m.box(0, 0, 0, 0.03, 0.03, 0.34, 0, 1, PALE); m.box(0, 0, 0, 0.075, 0.075, 0.17, 0, 1, HEMP) })
})
