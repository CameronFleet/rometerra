// What Lucius does before the Baths of Titus: see lend.js, which takes these in. Three young men throw a ball in the street; he is the
// fourth. (At Diocletian's he swims, as at Caracalla's: bathe.js.)
import { FOURTH } from './living-baths.js'
import { tools } from '../people/routines.js'
export { text } from '../../quests/text-baths.js'
const { sin, cos, atan2, PI } = Math
const CATCHES = 6, SOLE = 0.09 // how many before he has had enough; he stands on the common ground there
const { beat: BEAT, flight: FLIGHT } = tools.ROUTINES.ball
export const stations = [
  { id: 'toss', kind: 'toss', lot: 'tituspool', u: FOURTH.x, v: FOURTH.z, y: SOLE, yaw: PI, near: (u, v) => Math.hypot(u - FOURTH.x, v - 41.8) < 5.5 },
]
export const lookFrom = { toss: [PI + 0.45, 0.32, 11.5] }
export const noise = { palm: [520, 0.05, 0.3, 130], whisk: [900, 0.12, 0.1, 0] }
export const jobs = ({ T, to, pace, turnTo, noise, handAt, lotOf, leave, finish, ease, mix }) => {
  const ready = () => Object.assign(T, { rx: -0.3, ry: 1.1, rz: 0.36, lx: 0.3, ly: 1.1, lz: 0.36, lean: 0.14, twist: 0, nod: 0, look: 0, hipR: -0.3, hipL: -0.3, kneeR: 0.55, kneeL: 0.55 })
  return {
    toss: {
      moves: true,
      start(c) {
        const g = lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'toss')
        if (!g) return leave()
        c.g = g; c.got = 0; c.had = false; c.me = g.R.join(g, { x: c.u, y: 1.2, z: c.v })
        to('play')
      },
      end(c) { if (c.me && c.g.guest === c.me) c.g.R.quit(c.g) },
      step(c, dt) {
        const { g, me } = c, t = g.beat, his = me.on && g.to === 3, mine = me.on && g.from === 3
        pace(c.q.u, c.q.v, dt, 0.9, true)
        ready()
        if (c.at === 'look') { // a hand up to the three
          Object.assign(T, { hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, lean: 0, lx: 0.53, ly: 0.77, lz: 0.05, rx: -0.55 + 0.1 * sin(c.t * 9), ry: 1.8, rz: 0.2 })
          turnTo(PI, dt)
          if (c.t > 1.5) finish()
          return
        }
        if (c.t > 0.7) me.on = true
        const who = mine ? g.members[g.to] : g.members[g.from], ball = !his && !mine && g.ball ? g.ball : who
        if (ball) turnTo(atan2(ball.x - c.u, ball.z - c.v), dt, 6)
        const bob = 0.05 * sin(c.t * 6); T.hipR -= bob; T.hipL -= bob; T.kneeR += 2 * bob; T.kneeL += 2 * bob
        // Where he takes it: before his breast, on the line to who throws.
        const a = c.yaw, base = (me.ground ??= FOURTH.y)
        me.catch.x = c.u + 0.5 * sin(a); me.catch.z = c.v + 0.5 * cos(a); me.catch.y = base + 1.32
        if (his) {
          const up = ease((t - 0.3) / 0.45), hold = ease((t - FLIGHT) / 0.25), back = ease((t - BEAT + 0.45) / 0.38)
          T.rx = mix(-0.3, -0.13, up); T.lx = -T.rx; T.ry = T.ly = mix(mix(1.1, 1.32, up), 1.12, hold); T.rz = T.lz = mix(mix(0.36, 0.5, up), 0.34, hold)
          T.lean = 0.14 - 0.1 * up + 0.1 * hold - 0.2 * back; T.twist = -0.55 * back
          T.rx = mix(T.rx, -0.62, back); T.ry = mix(T.ry, 1.5, back); T.rz = mix(T.rz, -0.12, back)
          T.lx = mix(T.lx, 0.2, back); T.ly = mix(T.ly, 1.35, back); T.lz = mix(T.lz, 0.5, back)
          T.hipL = mix(T.hipL, -0.6, back); T.kneeL = mix(T.kneeL, 0.8, back)
          if (t > FLIGHT && !c.had) (c.had = true), noise('palm')
          const r = handAt(-1), x = r.x, y = r.y, z = r.z, l = handAt(1), k = 0.5 * (1 - back)
          me.hold.x = mix(x, l.x, k); me.hold.y = mix(y, l.y, k) + 0.08; me.hold.z = mix(z, l.z, k)
        } else if (mine) {
          const go = ease(t / 0.16) * (1 - ease((t - 0.4) / 0.4))
          if (c.had) (c.had = false), c.got++, noise('whisk')
          T.rx = mix(-0.35, -0.38, go); T.ry = mix(1.15, 1.72, go); T.rz = mix(0.36, 0.5, go)
          T.twist = 0.4 * go; T.lean = 0.14 + 0.22 * go; T.hipL = mix(T.hipL, -0.75, go); T.hipR = mix(T.hipR, 0.25, go); T.kneeR = mix(T.kneeR, 0.25, go)
          if (t < 0.12) { const r = handAt(-1); me.hold.x = r.x; me.hold.y = r.y + 0.08; me.hold.z = r.z }
          if (c.got >= CATCHES && t > FLIGHT + 0.1) (me.on = false), to('look')
        }
      },
    },
  }
}
