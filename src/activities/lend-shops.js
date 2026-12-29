// What Lucius does at the workshops: see lend.js, which takes these in. He pushes the olive mill round, treads cloth in a tub
// at the fullery, and feeds the potters' kiln.
import { MILL } from '../buildings/shop-yards.js'
import { TUBS, TUB, MOUTH, flames } from './living-shops.js'
export { text } from '../../quests/text-shops.js'
const { sin, cos, abs, min, max, hypot, atan2, floor, PI } = Math
const FLOOR = 0.06 // the yards' ground (living-shops.js)
const ROUNDS = 1.5 * 2 * PI // how far he pushes before the olives are done
export const stations = [
  { id: 'mill', kind: 'mill', lot: 'eastpress', u: 0, v: 7.1, y: FLOOR, yaw: PI, near: (u, v) => hypot(u - MILL.x, v - MILL.z) < 7 && v > -1.4 && abs(u) < 5 },
  { id: 'tread', kind: 'tread', lot: 'northviminal', u: TUBS[2], v: 4.75, y: FLOOR, yaw: 0, near: (u, v) => abs(u + 3.6) < 3.6 && v > 0.5 && v < 9 },
  { id: 'feed', kind: 'feed', lot: 'westkiln', u: 5.75, v: 5.35, y: FLOOR, yaw: PI - 0.25, near: (u, v) => abs(u - 6.2) < 3 && v > 4.4 && v < 9.5 },
]
export const lookFrom = { mill: [PI - 0.35, 0.42, 12.5], tread: [1.32, 0.13, 9], feed: [2.42, 0.58, 10.5] }
export const noise = { grind: [260, 0.55, 0.1, 0], splash: [820, 0.16, 0.2, 0], log: [380, 0.07, 0.4, 110], roar: [190, 0.7, 0.16, 0] }

const SOLE = 0.46 // where he stands in the tub, on the cloth
const STEPS = 30, LOGS = 6, PILE = [4.85, 5.2] // how many treads and logs; where his pile lies
const clamp01 = (v) => min(1, max(0, v))
export const jobs = ({ T, to, pace, swing, turnTo, noise, handAt, thing, lotOf, leave, finish, ease, mix, wrap }) => {
  const calm = () => Object.assign(T, { lean: 0, twist: 0, nod: 0, look: 0, rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05 })
  const legs = (phase, k) => { const a = sin(phase) * k; T.hipR = 0.5 * a; T.hipL = -0.5 * a; T.kneeR = 0.7 * k * max(0, cos(phase)); T.kneeL = 0.7 * k * max(0, -cos(phase)) }
  const stand = () => { T.hipR = T.hipL = T.kneeR = T.kneeL = 0 }
  return {
    // One of the two men at the bar makes room for him (living-shops.js `mill`): round the ring to the free end, hands on it, and on.
    mill: {
      moves: true,
      start(c) {
        const g = lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'mill')
        if (!g) return leave()
        const th = thing(c.q.id)
        if (th.m >= ROUNDS) th.m = 0
        c.g = g; c.me = g.R.join(g, atan2(c.u - MILL.x, c.v - MILL.z))
        calm(); to('round')
      },
      end(c) { if (c.me && c.g.guest === c.me) c.g.R.quit(c.g) },
      step(c, dt) {
        const { g, me } = c, th = thing(c.q.id), LEAD = 0.25, spot = g.R.spot(g, me.k, LEAD)
        if (c.at === 'round') { // to the free end, outside the bar's way
          calm(); swing()
          const a = atan2(c.u - MILL.x, c.v - MILL.z), d = wrap(spot.a - a), R = 3.15
          if (!me.free && abs(d) < 0.9) { stand(); T.rz = T.lz = 0.05; turnTo(atan2(MILL.x - c.u, MILL.z - c.v), dt); return }
          if (abs(d) > 0.12) { const n = a + (d < 0 ? -0.2 : 0.2) * min(1, abs(d) / 0.2); pace(MILL.x + R * sin(n), MILL.z + R * cos(n), dt, 1.5) } else to('in')
          return
        }
        if (c.at === 'in') {
          calm(); swing()
          const there = pace(spot.x, spot.z, dt, 1.2, c.t > 0.3), turned = c.t > 0.3 && turnTo(spot.yaw, dt)
          if ((there && turned) || c.t > 3) to('grip')
          return
        }
        // At the bar. His hands lie on it, one to each side; he leans into it, and it goes.
        const bar = g.a + me.k * PI, go = min(1, g.v / 0.34), start = ease(c.t / 0.5), had = c.a0 ?? g.a
        c.u = spot.x; c.v = spot.z; c.yaw = spot.yaw
        c.phase += ((g.v * 2.12 * dt) / 0.62) * PI
        calm(); legs(c.phase, 0.9 * go)
        T.lean = mix(0.12, 0.3 + 0.03 * sin(c.phase * 2), go) + 0.12 * start * (1 - go); T.hipR -= 0.1 * go; T.hipL -= 0.1 * go; T.nod = 0.1
        const far = 2.12 * sin(bar - spot.a) - 0.02, y = 1.34 - FLOOR + 0.05
        T.rx = mix(-0.53, -0.27, start); T.lx = -T.rx; T.ry = T.ly = mix(0.77, y, start); T.rz = mix(0.05, far, start) - 0.02; T.lz = T.rz + 0.04
        T.look = c.at === 'work' ? 0.25 * sin(c.t * 0.5) : 0
        if (c.at === 'grip') { if (c.t > 0.5) (me.on = true), (c.a0 = g.a), to('work'); return }
        if (c.at === 'work') {
          th.m = min(ROUNDS, th.m + max(0, wrap(g.a - had))); c.a0 = g.a
          const n = floor(th.m / 0.42); if (n !== c.beat) (c.beat = n), noise('grind', 0.8 + 0.2 * (n % 2))
          if (th.m >= ROUNDS) finish()
        }
      },
      scene(put, q, th) { // the olives in the basin: heaps that go down as the stones go over them
        const left = 1 - 0.8 * min(1, th.m / ROUNDS)
        for (let i = 0; i < 7; i++) put('olives', MILL.x + 1.16 * sin(i * 0.9), 0.66 - 0.05 * (1 - left), MILL.z + 1.16 * cos(i * 0.9), i * 2, 0, 0.3 + 0.7 * left)
      },
    },
    // Over the rim, eight times round on the cloth with his knees high, and out again. Four pieces, and each comes clean in its turn.
    tread: {
      start(c) { const th = thing(c.q.id); if (th.m >= STEPS) th.m = 0; calm(); stand(); to('up') },
      step(c, dt) {
        const th = thing(c.q.id)
        if (c.at === 'up' || c.at === 'down') { // over the rim, one leg after the other
          const L = 1.5, u = c.at === 'up' ? c.t / L : 1 - c.t / L, near = ease(u / 0.35), over = ease((u - 0.35) / 0.6)
          calm()
          if (c.at === 'up') turnTo(PI, dt, 9)
          c.u = TUBS[2]; c.v = mix(mix(c.q.v, 3.3, near), TUB.z, over)
          c.y = mix(FLOOR, SOLE, over) + 0.62 * sin(PI * clamp01((u - 0.3) / 0.7)); c.phase += dt * 6
          if (u < 0.33) legs(c.phase, 0.7)
          else { const a = sin(PI * clamp01((u - 0.3) / 0.45)), b = sin(PI * clamp01((u - 0.52) / 0.48)); T.hipR = -1.25 * a; T.kneeR = 1.5 * a; T.hipL = -1.25 * b; T.kneeL = 1.5 * b }
          T.rx = -0.72; T.lx = 0.72; T.ry = T.ly = 1.15; T.rz = T.lz = 0.12; T.lean = 0.2 * sin(PI * clamp01(u))
          if (c.t >= L) { if (c.at === 'down') return finish(); noise('splash', 1.3); to('work') }
          return
        }
        if (c.at === 'look') { calm(); stand(); T.nod = 0.35; T.lean = 0.12; if (c.t > 0.8) to('down'); return }
        const BEAT = 0.52, n = floor(c.t / BEAT), f = (c.t % BEAT) / BEAT, up = sin(PI * f), right = n % 2 === 0
        c.yaw = wrap(c.yaw + dt * 0.42) // (slowly round, so that every piece gets its share)
        c.u = TUBS[2] + (right ? 1 : -1) * 0.05 * cos(c.yaw) * up; c.v = TUB.z; c.y = SOLE + 0.03 * up
        calm(); stand()
        T.hipR = right ? -1.05 * up : 0; T.kneeR = right ? 1.35 * up : 0.05; T.hipL = right ? 0 : -1.05 * up; T.kneeL = right ? 0.05 : 1.35 * up
        T.lean = 0.12 + 0.05 * up; T.twist = (right ? -0.16 : 0.16) * up; T.nod = 0.12
        const w = (right ? 1 : -1) * up
        T.rx = -0.72; T.lx = 0.72; T.ry = 1.06 - 0.12 * w; T.ly = 1.06 + 0.12 * w; T.rz = 0.16 - 0.14 * w; T.lz = 0.16 + 0.14 * w // (arms out for balance)
        if (n !== c.beat) { if (c.beat >= 0) (th.m = min(STEPS, th.m + 1)), noise('splash', 0.8 + 0.3 * (n % 2)); c.beat = n; if (th.m >= STEPS) to('look') }
      },
      scene(put, q, th, c) {
        for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5, low = c && c.at === 'work' ? 0.04 * sin(c.t * 6 + i * 1.6) : 0; put(th.m > (i + 0.6) * (STEPS / 4) ? 'wad' : 'grimy', TUBS[2] + 0.34 * sin(a), TUB.water - 0.02 + low, TUB.z + 0.34 * cos(a), i * 1.7, 0, 0.82) }
      },
    },
    // A log from the pile at his left, a swing, and into the fire; six of them, and the kiln draws.
    feed: {
      start(c) { const th = thing(c.q.id); if (th.m >= LOGS) th.m = 0; calm(); to('work') },
      step(c, dt) {
        const th = thing(c.q.id)
        calm(); stand()
        pace(c.q.u, c.q.v, dt, 1, true)
        if (c.at === 'look') { // the heat: a hand before his face
          turnTo(c.q.yaw, dt); pace(c.q.u, c.q.v + 0.4, dt, 0.8, true)
          Object.assign(T, { rx: -0.12, ry: 1.5, rz: 0.36, lean: -0.1, nod: -0.05 })
          if (c.t > 1.6) finish()
          return
        }
        const L = 2.15, n = floor(c.t / L), v = c.t % L, down = ease(v / 0.5) * (1 - ease((v - 0.65) / 0.5)), back = ease((v - 0.95) / 0.35) * (1 - ease((v - 1.35) / 0.16)), cast = ease((v - 1.35) / 0.16) * (1 - ease((v - 1.75) / 0.35))
        const pile = atan2(PILE[0] - c.u, PILE[1] - c.v), k = ease(v / 0.4) * (1 - ease((v - 0.7) / 0.4))
        turnTo(c.q.yaw + wrap(pile - c.q.yaw) * 0.8 * k, dt, 11)
        T.lean = 0.08 + 0.8 * down - 0.16 * back + 0.42 * cast; T.twist = -0.35 * back + 0.15 * cast; T.nod = 0.1
        T.hipR = -0.75 * down + 0.2 * cast; T.hipL = -0.75 * down - 0.5 * cast; T.kneeR = 1.3 * down + 0.05; T.kneeL = 1.3 * down + 0.5 * cast
        const y = mix(mix(0.98, 0.3, down), 1.1, cast), z = mix(mix(0.42, 0.5, down), 0.62, cast) - 0.24 * back
        T.rx = -0.24; T.lx = 0.24; T.ry = T.ly = y; T.rz = T.lz = z
        c.quick = 20
        c.held = v > 0.55 && v < 1.5; c.fly = (v - 1.5) / 0.32
        if (n !== c.beat && v > 0.55) { c.beat = n; th.m++; noise('log', 0.5) } // (taken from the pile)
        if (v > 1.85 && c.fed !== n) { c.fed = n; th.hot = min(2, (th.hot || 0) + 0.18); noise('log'); noise('roar') }
        if (th.m >= LOGS && v > 2.05) to('look')
      },
      props(c, put) {
        if (c.at !== 'work') return
        const r = { ...handAt(-1) }, l = handAt(1)
        if (c.held) put('log', (r.x + l.x) / 2, (r.y + l.y) / 2, (r.z + l.z) / 2, c.yaw + PI / 2, 0)
        else if (c.fly > 0 && c.fly < 1) { const k = c.fly, x = c.u + 0.8 * sin(c.yaw), z = c.v + 0.8 * cos(c.yaw); put('log', mix(x, MOUTH[0], k), mix(1.0, 0.45, k * k) + 0.12 * sin(PI * k), mix(z, MOUTH[1] - 0.3, k), c.yaw + PI / 2 - 1.3 * k, 0) }
      },
      scene(put, q, th) {
        for (let i = 0; i < LOGS - (th.m % LOGS || (th.m ? LOGS : 0)); i++) put('log', PILE[0] - 0.2 + 0.2 * (i % 3), FLOOR + 0.1 + 0.18 * floor(i / 3), PILE[1], 0.07 * ((i % 3) - 1), 0)
        if (th.hot) flames(put, [MOUTH[0], MOUTH[1] - 0.05], (th.clock = (th.clock || 0) + 0.016), 0.6 + 0.6 * th.hot)
      },
    },
  }
}
