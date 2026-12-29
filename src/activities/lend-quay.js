// What Lucius does at the Emporium and the mint: see lend.js, which takes these in. He walks the capstan round with the gang (living-quay.js), and
// carries jars from the landing to the store; at the mint he takes the hammer at the second anvil.
import { QUAY, state, atBar, ANVILS, BLOWS, ROUND, TOP, swung } from './living-quay.js'
export { text } from '../../quests/text-quay.js'

const { sin, cos, abs, hypot, floor, PI } = Math
const [DX, DZ] = QUAY.drum, F = 0.09
const PILE = { u: -4.3, v: -34.2 }, STORE = { u: -4.7, v: -25.4 }, TIMES = 3 // the jars he fetches, and where to
export const stations = [
  { id: 'crane', kind: 'crane', lot: 'emporium', u: DX - 2.5, v: DZ + 0.2, y: F, yaw: PI / 2, near: (u, v) => hypot(u - DX, v - DZ) < 4 },
  { id: 'jar', kind: 'jar', lot: 'emporium', u: PILE.u, v: PILE.v + 1.05, y: F, yaw: PI, near: (u, v) => abs(u - PILE.u) < 2.6 && v > PILE.v - 2 && v < PILE.v + 4 },
  { id: 'coin', kind: 'coin', lot: 'moneta', u: ANVILS.b[0], v: ANVILS.b[1] - 0.95, y: F, yaw: 0, near: (u, v) => hypot(u - ANVILS.b[0], v - ANVILS.b[1]) < 3 && u > 4.8 },
]
export const lookFrom = { crane: [2.18, 0.42, 17, 0.12], jar: [-2.69, 0.3, 12], coin: [0.12, 0.36, 10.5] }
export const noise = { jar: [900, 0.06, 0.25, 210], clang: [2300, 0.16, 0.5, 620] }

export const jobs = ({ T, REST, to, pace, swing, turnTo, bendDown, noise, handAt, ahead, thing, lotOf, finish, leave, clamp, ease, mix, wrap }) => {
  // Both hands on the jar before him; free: they let go of it.
  const hold = (c, free) => { T.rx = mix(-0.2, -0.5, free); T.lx = -T.rx; T.ry = T.ly = mix(c.y1 + 0.42, 0.78, free); T.rz = T.lz = mix(c.z1, 0.08, free) }
  return {
  crane: {
    moves: true, button: 'leave',
    start(c) {
      const g = lotOf('emporium')?.sim.groups.find((g) => g.does === 'quay')
      if (!g) return leave()
      c.g = g; c.n = 0; c.push = 0; c.part = ''; g.guest = true
      const s = state(g.q), d = [PI / 2, -PI / 2].map((off) => { const b = atBar(s.a, off); return hypot(b.x - c.u, b.z - c.v) })
      c.off = d[0] <= d[1] ? PI / 2 : -PI / 2
      to('join')
    },
    end(c) { if (c.g) c.g.guest = false },
    step(c, dt) {
      const s = state(c.g.q), b = atBar(s.a, c.off, QUAY.r)
      if (c.at === 'look') { // off the bar, a step out of its way, and a look up
        pace(c.away.u, c.away.v, dt, 1.4)
        if (c.t > 0.5) turnTo(Math.atan2(QUAY.mast[0] - c.u, QUAY.mast[1] - c.v), dt, 5)
        Object.assign(T, REST, { hipR: T.hipR, hipL: T.hipL, kneeR: T.kneeR, kneeL: T.kneeL, nod: -0.25 * ease(c.t - 0.4) })
        if (c.t > 1.9) finish()
        return
      }
      if (c.at === 'join') { // the bar may be going round: he comes up behind it
        Object.assign(T, REST)
        pace(b.x, b.z, dt, 2.4); swing()
        if (hypot(b.x - c.u, b.z - c.v) < 0.16 || c.t > 5) (c.from1 = { u: c.u, v: c.v }), to('work')
        return
      }
      const k = ease(c.t / 0.4), push = s.turning ? Math.min(1, Math.min(s.f, 1 - s.f) * 9) : 0, a = (s.a * QUAY.r * PI) / 0.62, w = sin(a)
      c.u = mix(c.from1.u, b.x, k); c.v = mix(c.from1.v, b.z, k)
      if (k < 1) turnTo(b.yaw, dt, 12); else c.yaw += wrap(b.yaw - c.yaw) * Math.min(1, dt * 14)
      Object.assign(T, { rx: -0.24, lx: 0.24, ry: QUAY.bar - F + 0.02, ly: QUAY.bar - F + 0.02, rz: 0.5, lz: 0.5, twist: 0, seat: 0 })
      T.lean = mix(0.2, 0.46, push); T.nod = mix(0, 0.05, push); T.look = (1 - push) * 0.5 * sin(c.t * 0.9)
      T.hipR = mix(-0.2, 0.55 * w, push); T.hipL = mix(0.1, -0.55 * w, push)
      T.kneeR = mix(0.25, 0.8 * Math.max(0, cos(a)), push); T.kneeL = mix(0.05, 0.8 * Math.max(0, -cos(a)), push)
      if (s.turning) c.push += dt
      const m = floor(s.a / 0.5)
      if (push > 0.4 && m !== c.beat) (c.beat = m), noise(m % 3 ? 'pawl' : 'creak', 0.8)
      if (c.part && s.part !== c.part) { if (c.push > 3.5) { c.n++; if (s.part === 'over' || s.part === 'back') noise('step', 0.8) } c.push = 0 }
      c.part = s.part
      if (c.n >= 2) { c.away = c.v - DZ < DX - c.u ? (c.u < DX ? { u: DX - 2.4, v: DZ - 0.6 } : { u: DX - 0.3, v: DZ - 2.4 }) : { u: DX - 2.3, v: DZ + 1 }; to('look') }
    },
  },
  // He takes the hammer from beside the anvil; the two men who waited lay the blank and hold the punch, and he strikes (living-quay.js `mint`).
  coin: {
    moves: true,
    start(c) {
      c.g = lotOf('moneta')?.sim.groups.find((g) => g.does === 'mint' && g.free)
      if (!c.g) return leave()
      c.g.mates = true
      to('take')
    },
    end(c) { if (c.g) c.g.guest = c.g.mates = false },
    step(c, dt) {
      const at = c.at, g = c.g
      if (at === 'take' || at === 'down') {
        const L = 1.1, k = sin(PI * clamp(c.t / L))
        c.quick = 0
        bendDown(ease(k * 1.15), -0.4)
        T.rx = mix(-0.5, -0.42, k); T.ry = mix(0.77, 0.16, k); T.rz = mix(0.1, 0.5, k); T.lx = mix(0.53, 0.35, k); T.ly = mix(0.77, 0.5, k); T.lz = mix(0.05, 0.35, k)
        c.has = at === 'take' ? c.t > L / 2 : c.t < L / 2
        c.k1 = 0.1
        if (c.t >= L) at === 'take' ? ((g.guest = true), g.q >= ROUND && (g.q = 0), (c.n0 = g.n), to('work')) : to('look')
        return
      }
      if (at === 'look') { // he bends over what he has made
        Object.assign(T, REST, { lean: 0.28, nod: 0.15, look: 0.35 })
        if (c.t > 1.5) finish()
        return
      }
      const k = (c.k1 = swung(g.q)), hit = clamp(1 - k * 1.2)
      c.quick = 34
      T.lean = mix(0.3, -0.06, k); T.twist = -0.35 * k; T.nod = 0.05; T.look = 0
      T.rx = mix(-0.08, -0.42, k); T.ry = mix(TOP - F + 0.31, 1.72, k); T.rz = mix(0.5, 0.1, k)
      T.lx = mix(0.02, -0.18, k); T.ly = T.ry + mix(0.02, 0.05, k); T.lz = T.rz + mix(0.16, 0.12, k)
      T.hipR = 0.24; T.kneeR = 0.08; T.hipL = -0.32 - 0.12 * hit; T.kneeL = 0.3 + 0.16 * hit
      const s = g.n * 9 + BLOWS.filter((b) => g.q >= b).length
      if (s !== c.beat) { if (c.beat >= 0 && s > c.beat && s % 9) noise('clang', 0.9); c.beat = s }
      if (g.n - c.n0 >= 3) (g.guest = false), (g.q = ROUND), to('down')
    },
    props(c, put) { if (!c.has) return; const h = handAt(-1); put('hammer', h.x, h.y, h.z, c.yaw - 0.1, c.at === 'work' ? 0.05 - 2.1 * (c.k1 || 0) : 0.2) },
    scene(put, q, th, c) { if (!c?.has) put('hammer', q.u - 0.45, F + 0.08, q.v + 0.3, 0.5, 0, 1, PI / 2) },
  },
  // One after another, in both arms, from the landing to the store.
  jar: {
    start(c) { const th = thing('jar'); if (!(th.n < TIMES)) th.n = 0; c.has = false; to('take') },
    step(c, dt) {
      const th = thing('jar'), L = 1.5, at = c.at, k = clamp(c.t / L)
      c.y1 = 0.62; c.z1 = 0.4
      if (at === 'take' || at === 'put') {
        const low = at === 'take' ? 1 - ease((k - 0.45) / 0.5) : ease(k / 0.5), here = ease(at === 'take' ? k / 0.4 : 1 - (k - 0.6) / 0.4) * low
        T.hipR = T.hipL = -0.95 * here; T.kneeR = T.kneeL = 1.4 * here; T.lean = 0.72 * here; T.twist = 0; T.nod = 0.1 * here; T.look = 0
        c.y1 = mix(0.62, 0.07, low); c.z1 = mix(0.4, 0.62, low)
        const free = at === 'take' ? 1 - ease(k / 0.35) : ease((k - 0.62) / 0.35)
        hold(c, free)
        if (at === 'take' && !c.has && k > 0.45) (c.has = true), noise('jar', 0.7)
        if (at === 'put' && c.has && k > 0.55) (c.has = false), th.n++, noise('jar')
        if (k >= 1) at === 'take' ? to('go') : to(th.n >= TIMES ? 'look' : 'back')
        return
      }
      const go = at === 'go', u = go ? STORE.u : PILE.u, v = go ? STORE.v - 1.05 : PILE.v + 1.05
      if (at === 'look') {
        Object.assign(T, REST, { rx: -0.42, ry: 0.98, rz: 0.12, look: 0.4 * sin(c.t * 2) })
        T.hipR = T.hipL = T.kneeR = T.kneeL = 0
        turnTo(-0.6, dt, 4)
        if (c.t > 1.4) finish()
        return
      }
      T.twist = T.look = T.nod = 0
      const there = pace(u, v, dt, go ? 1.7 : 2.3)
      if (go) (T.lean = -0.07), hold(c, 0)
      else (T.lean = 0.03), swing()
      if (hypot(u - c.u, v - c.v) < 0.12 && turnTo(go ? 0 : PI, dt, 9) && there) to(go ? 'put' : 'take')
    },
    props(c, put) { if (!c.has) return; const q = ahead(0, c.y1, c.z1, c); put('jar', q.x, q.y, q.z, c.yaw) },
    scene(put, q, th, c) {
      const n = th.n || 0, gone = n + (c?.has ? 1 : 0), first = [[0, 0.16], [-0.42, 0.1], [0.42, 0.1]]
      for (const [o, y] of [[PILE, 0], [STORE, 0]]) put('board', o.u, F + y, o.v, 0, 0, 2.2)
      first.forEach(([x, z], i) => { if (i >= gone) put('jar', PILE.u + x, F + 0.05, PILE.v + z, i); if (i < n) put('jar', STORE.u + x, F + 0.05, STORE.v - z, i + 2) })
      for (const [x, z, a] of [[-0.6, -0.4, 1], [-0.18, -0.42, 3], [0.26, -0.4, 5], [0.64, -0.36, 2]]) put('jar', PILE.u + x, F + 0.05, PILE.v + z, a), put('jar', STORE.u + x, F + 0.05, STORE.v - z, a + 1)
    },
  },
  }
}
