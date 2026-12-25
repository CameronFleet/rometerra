// What Lucius does at the Stadium of Domitian, the Circus Flaminius and the Amphitheatre of Taurus: see lend.js, which takes these
// in. Each place stands by itself, in a block of its own.
import { TRACK } from './living-games.js'
export { text } from './quests/text-games.js'
const { sin, cos, abs, min, max, PI, floor } = Math
const FLOOR = 0.16
export const stations = [], lookFrom = {}, noise = {}
const makers = []
export const jobs = (kit) => Object.assign({}, ...makers.map((f) => f(kit)))
const clamp01 = (v) => min(1, max(0, v))
const REST = { lean: 0, twist: 0, nod: 0, look: 0, rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0 }

// ---- The Stadium: one length against two runners. The button is his stride: tapped in time with its beat he runs faster. Untapped he
// arrives all the same, and nothing hangs on who is first. With less motion the others stand, and he runs alone.
const BEAT = 0.7, SLOW = 5.3, MORE = 1.35 // seconds between two taps; metres a second without them, and what they add
stations.push({ id: 'race', kind: 'race', lot: 'stadium', u: TRACK.lane, v: TRACK.from, y: FLOOR, yaw: PI, near: (u, v) => abs(u - TRACK.lane) < 7 && v > 55 && v < 70 })
Object.assign(lookFrom, { race: [2.5, 0.2, 10], sprint: [2.05, 0.2, 11.5] })
Object.assign(noise, { horn: [880, 0.42, 0.3, 392], pat: [230, 0.07, 0.17, 75] })
makers.push(({ T, to, pace, turnTo, noise, lotOf, still, finish, ease, mix }) => {
  const legs = (phase, k) => { const a = sin(phase); T.hipR = -0.25 * k + 0.85 * k * a; T.hipL = -0.25 * k - 0.85 * k * a; T.kneeR = 0.15 + 1.45 * k * max(0, cos(phase)); T.kneeL = 0.15 + 1.45 * k * max(0, -cos(phase)) }
  const run = (c, dt, k) => { // k: how hard
    const was = floor(c.phase / PI)
    c.phase += ((c.sp * dt) / 1.35) * PI
    legs(c.phase, 0.35 + 0.65 * k)
    const a = sin(c.phase) * (0.4 + 0.6 * k) // (the arm goes with the other leg)
    Object.assign(T, { lean: 0.1 + 0.2 * k, twist: 0.16 * a, nod: 0, look: 0, rx: -0.4, lx: 0.4, ry: 1.02 - 0.1 * a, ly: 1.02 + 0.1 * a, rz: 0.24 - 0.3 * a, lz: 0.24 + 0.3 * a })
    c.y = FLOOR + 0.08 * k * abs(cos(c.phase)); c.quick = 30
    if (floor(c.phase / PI) !== was) noise('pat', 0.5 + 0.4 * k)
  }
  const pulse = (k) => { const el = document.getElementById?.('lendLabel'); if (el) el.style.boxShadow = k ? `0 0 0 ${(7 * k).toFixed(1)}px #ffe08acc` : '' }
  return { race: {
    get button() { return this.on ? 'stride' : 'stop' },
    on: false,
    start(c) {
      const g = still() ? null : lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'race')
      if (g) (c.g = g), (c.me = g.R.join(g))
      Object.assign(c, { s: 0, sp: 0, push: 0, tapped: -1, horn: 0 })
      to('ready')
    },
    end(c) { this.on = false; pulse(0); if (c.me && c.g.guest === c.me) c.g.R.quit(c.g) },
    tap(c, kind) { // near the beat it helps most
      if (kind !== 'stride' || c.at !== 'sprint') return false
      if (c.t - c.tapped < 0.3) return true
      const off = c.t % BEAT
      c.tapped = c.t; c.push = min(1, c.push + (min(off, BEAT - off) < 0.2 ? 0.36 : 0.24))
      return true
    },
    step(c, dt) {
      const me = c.me, a = c.t * 5
      if (c.at === 'ready') { // his toes to the groove, and he loosens up
        const k = min(1, c.t * 2)
        pace(c.q.u, c.q.v, dt, 1.2, true); turnTo(PI, dt)
        Object.assign(T, REST, { hipR: -0.6 * k * max(0, sin(a)), kneeR: 1.1 * k * max(0, sin(a)), hipL: -0.6 * k * max(0, -sin(a)), kneeL: 1.1 * k * max(0, -sin(a)), rz: 0.1 + 0.2 * sin(a), lz: 0.1 - 0.2 * sin(a), ry: 0.95, ly: 0.95, look: -0.5 * ease(sin(c.t * 0.9)) })
        if (c.t > 1.6 && (!me || me.ready)) { if (me) me.set = true; to('set') }
        return
      }
      if (c.at === 'set') { // standing, the arms stretched out; two short calls and a long one
        const k = ease(c.t / 0.5)
        Object.assign(T, REST, { lean: 0.42 * k, hipR: 0.35 * k, kneeR: 0.35 * k, hipL: -0.6 * k, kneeL: 0.75 * k, rx: -0.22, lx: 0.22, ry: mix(0.77, 1.2, k), ly: mix(0.77, 1.1, k), rz: 0.68 * k, lz: 0.66 * k })
        if (c.horn < 3 && c.t > [0.9, 1.35, 1.95][c.horn]) { noise('horn', c.horn === 2 ? 1.3 : 0.7); c.horn++ }
        if (c.t > 2) { if (me) me.go = true; this.on = true; to('sprint') }
        return
      }
      if (c.at === 'sprint') {
        c.push = max(0, c.push - 0.22 * dt)
        c.sp += (min(SLOW + MORE * c.push + 0.4 * ease((c.s - 80) / 15), 7) - c.sp) * min(1, dt * 1.6)
        c.s += c.sp * dt; c.u = c.q.u; c.v = c.q.v - c.s
        if (me) me.s = c.s
        run(c, dt, clamp01((c.sp - 2) / 3.6))
        const f = (c.t % BEAT) / BEAT
        pulse(still() ? 0 : max(0, 1 - f * 3.2))
        if (c.s >= TRACK.long) { this.on = false; pulse(0); c.first = !c.g || c.g.won < 0 || c.g.won === 9; c.puff = 0; to('down') } // (`down`: no button any more)
        return
      }
      if (!c.puff) {
        c.sp = max(0, c.sp - 4.2 * dt)
        c.v -= c.sp * dt
        if (c.sp > 0.5) run(c, dt, clamp01((c.sp - 1) / 5))
        else { c.y = FLOOR; c.quick = 0; c.puff = 1; c.t = 0 }
        return
      }
      // Arms up if he was first; then hands on his knees, and a look at the other two.
      const cheer = c.first ? ease(c.t / 0.4) * (1 - ease((c.t - 1.5) / 0.4)) : 0, b = sin(c.t * 6), low = (1 - cheer) * (1 - ease((c.t - 2.9) / 0.5))
      if (c.t > 0.3) turnTo(PI - 1.3, dt, 4)
      Object.assign(T, REST, { lean: 0.62 * low + 0.03 * b, hipR: -0.35 * low, hipL: -0.35 * low, kneeR: 0.5 * low, kneeL: 0.5 * low, look: 0.4 * (1 - low) })
      T.rx = mix(-0.5, -0.3, low); T.ry = mix(mix(0.77, 0.62, low), 1.95 + 0.05 * b, cheer); T.rz = mix(0.05, 0.42, low); if (cheer) T.rx = -0.62, T.rz = 0.12
      T.lx = -T.rx; T.ly = T.ry; T.lz = T.rz
      if (c.t > 3.5) finish()
    },
  } }
})
