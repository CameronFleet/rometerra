// What Lucius does at the great houses, the Villa Publica and the gardens: see lend.js, which takes these in.
import { SQUARE, T0, at0 } from './living-homes.js'
export { text } from './quests/text-homes.js'
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math
export const stations = [], lookFrom = {}, noise = {}
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))

// ---- The Villa Publica: he goes to the end of the line and moves up with it (living-homes.js `enlist`); before the clerk he raises his right
// hand and says his name, the clerk writes, and he steps aside.
{ const [u, v] = at0(1.1, 7.3), c = cos(T0.yaw), s = sin(T0.yaw)
  stations.push({ id: 'enrol', kind: 'enrol', lot: 'villa', u, v, y: SQUARE, yaw: T0.yaw + PI, near: (x, z) => { const a = (x - T0.x) * c - (z - T0.z) * s, b = (x - T0.x) * s + (z - T0.z) * c; return abs(a) < 3.6 && b > 0.6 && b < 11 } }) }
lookFrom.enrol = [2.2, 0.36, 10] // (from the side of the table: the clerk and the line, nobody before the lens)
noise.scratch = [3200, 0.18, 0.06, 0]
parts.push(({ T, REST, to, pace, swing, turnTo, noise, lotOf, leave, finish, ease, mix }) => ({
  enrol: {
    moves: true,
    start(c) { const g = lotOf('villa')?.sim.groups.find((g) => g.does === 'enlist'); if (!g) return leave(); c.g = g; c.me = g.R.join(g); to('join') },
    end(c) { if (c.me && !c.me.over && c.g.guest === c.me) c.g.R.quit(c.g) },
    step(c, dt) {
      const m = c.me
      Object.assign(T, REST); c.y = SQUARE
      if (c.at === 'join') { if (pace(m.x, m.z, dt, 1.9) || hypot(m.x - c.u, m.z - c.v) < 0.12) to('line'); swing(); return }
      if (c.at === 'line') {
        const went = hypot(m.x - c.u, m.z - c.v), k = min(1, m.gait || 0)
        c.u = m.x; c.v = m.z; c.phase += (min(went, 0.2) / 0.62) * PI; turnTo(m.yaw, dt, 6)
        const a = sin(c.phase) * k
        T.hipR = 0.5 * a; T.hipL = -0.5 * a; T.kneeR = 0.7 * k * max(0, cos(c.phase)); T.kneeL = 0.7 * k * max(0, -cos(c.phase)); T.rz = 0.05 + 0.2 * a; T.lz = 0.05 - 0.2 * a
        if (k < 0.1) (T.look = 0.5 * sin(c.t * 0.6)), (T.lean = 0.04 * sin(c.t * 0.9))
        if (m.turn) to('name')
        return
      }
      if (c.at === 'name') { // the hand up; then he leans over to see what is written
        const u = c.t, up = ease((u - 0.2) / 0.5) * (1 - ease((u - 1.9) / 0.5)), see = ease((u - 2.2) / 0.5) * (1 - ease((u - 3.5) / 0.4))
        turnTo(c.q.yaw, dt, 6); c.quick = 18
        T.rx = mix(REST.rx, -0.5, up); T.ry = mix(REST.ry, 1.84, up); T.rz = mix(REST.rz, 0.22, up)
        T.lean = 0.3 * see - 0.04 * up; T.nod = 0.16 * see - 0.08 * up; T.lx = mix(REST.lx, 0.4, see); T.ly = mix(REST.ly, 0.86, see); T.lz = mix(REST.lz, 0.4, see)
        if (u > 1.3 + 0.4 * (c.beat + 1) && c.beat < 4) c.beat++, noise('scratch')
        if (u > 4) (m.done = true), to('off')
        return
      }
      const [x, z] = at0(1.9, 2.6); swing()
      if (pace(x, z, dt, 1.3) || c.t > 2.6) finish()
    },
  },
}))
