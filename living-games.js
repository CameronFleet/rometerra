// The people of the Stadium of Domitian, the Circus Flaminius and the Amphitheatre of Taurus: see living.js, which takes these in.
// Pure, but for `things`. Each place stands by itself: its list, its routines, its things.
import { tools } from './routines.js'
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
  props(g, put) { for (const x of [3.6, 10.9]) put('goal', x, FLOOR, TRACK.to, 0); for (let i = 0; i < 5; i++) put('chalk', 4.2 + 1.5 * i, FLOOR + 0.035, TRACK.to, 0) },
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
