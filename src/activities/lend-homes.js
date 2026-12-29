// What Lucius does at the great houses, the Villa Publica and the gardens: see lend.js, which takes these in.
import { F, SQUARE, T0, at0, BOARD, WAY, TABLE, BED, jugAt } from './living-homes.js'
export { text } from '../../quests/text-homes.js'
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math
export const stations = [], lookFrom = {}, noise = {}
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))

// ---- The Villa Publica: he goes to the end of the line and moves up with it (living-homes.js `enlist`); before the clerk he raises his right
// hand and says his name, the clerk writes, and he steps aside.
{ const [u, v] = at0(1.1, 7.3), c = cos(T0.yaw), s = sin(T0.yaw)
  stations.push({ id: 'enrol', kind: 'enrol', lot: 'villa', u, v, y: SQUARE, yaw: T0.yaw + PI, near: (x, z) => { const a = (x - T0.x) * c - (z - T0.z) * s, b = (x - T0.x) * s + (z - T0.z) * c; return abs(a) < 3.6 && b > 0.6 && b < 11 } }) }
lookFrom.enrol = [2.2, 0.36, 10] // (from the side of the table: the clerk and the line, nobody before the lens)
noise.hscratch = [3200, 0.18, 0.06, 0]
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
        if (u > 1.3 + 0.4 * (c.beat + 1) && c.beat < 4) c.beat++, noise('hscratch')
        if (u > 4) (m.done = true), to('off')
        return
      }
      const [x, z] = at0(1.9, 2.6); swing()
      if (pace(x, z, dt, 1.3) || c.t > 2.6) finish()
    },
  },
}))

// ---- Clodia: he takes a dish from the sideboard, carries it out between the columns and in again, and sets it on the table before the guests.
stations.push({ id: 'bringdish', kind: 'bringdish', lot: 'house-clodia', u: BOARD[0], v: BOARD[1] - 0.95, y: SQUARE, yaw: 0, near: (u, v) => u > -14.9 && u < -7.6 && v > -9.8 && v < -7.3 })
lookFrom.bringdish = [PI / 2, 0.42, 8.5]
noise.hplate = [2300, 0.09, 0.2, 700]
parts.push(({ T, REST, to, pace, turnTo, noise, handAt, thing, finish, ease, mix }) => {
  const TOP = F + 0.98, bear = (k, down) => { T.rx = mix(REST.rx, -0.2, k); T.lx = -T.rx; T.ry = T.ly = mix(REST.ry, mix(1.12, 0.94, down), k); T.rz = T.lz = mix(REST.rz, mix(0.42, 0.62, down), k); T.lean = 0.26 * down * k - 0.03 * k }
  return { bringdish: {
    start(c) { thing(c.q.id).m = 0; c.leg = 0; to('take') },
    step(c, dt) {
      const th = thing(c.q.id), t = c.t
      Object.assign(T, REST); c.quick = 18
      if (c.at === 'take') { const dn = ease(t / 0.6) * (1 - ease((t - 0.8) / 0.6)); turnTo(0, dt); bear(ease(t / 0.4), dn); if (t > 0.7 && !c.has) (c.has = true), noise('hplate', 0.6); if (t > 1.5) to('walk'); return }
      if (c.at === 'walk') {
        const [u, v] = WAY[c.leg], last = c.leg === WAY.length - 1
        if (pace(u, v, dt, 1.45) || (!last && hypot(u - c.u, v - c.v) < 0.25)) { if (last) to('give'); else c.leg++ }
        bear(1, 0); T.ry = T.ly = 1.12 + 0.012 * sin(c.phase * 2); return
      }
      if (c.at === 'give') {
        const dn = ease((t - 0.3) / 0.6) * (1 - ease((t - 1.2) / 0.6))
        turnTo(atan2(TABLE[0] - c.u, TABLE[1] - c.v), dt); bear(1 - ease((t - 1.1) / 0.5), dn)
        if (t > 1.05 && c.has) (c.has = false), (th.m = 1), noise('hplate')
        if (t > 1.9) to('look'); return
      }
      pace(WAY.at(-1)[0] + 0.35, WAY.at(-1)[1], dt, 0.9, true); T.look = 0.6 * sin(t * 2.2); T.nod = 0.1; if (t > 1.5) finish()
    },
    props(c, put) { if (!c.has) return; const l = { ...handAt(1) }, r = handAt(-1); put('hdish', (l.x + r.x) / 2, (l.y + r.y) / 2 + 0.03, (l.z + r.z) / 2, c.yaw) },
    scene(put, q, th, c) { if (th.m) put('hdish', TABLE[0], F + 0.72, TABLE[1], 1); if (!c?.has && !(c && th.m)) put('hdish', BOARD[0], TOP - 0.03, BOARD[1], 0) },
  } }
})

// ---- The garden of Lucullus: he takes up the jug, waters three plants of the bed by the way, and sets it down.
stations.push({ id: 'wetbed', kind: 'wetbed', lot: 'lucullus', u: BED.x[0], v: BED.stand, y: SQUARE, yaw: 0, near: (u, v) => u > 9.5 && u < 21 && v > 6 && v < 10.4 })
lookFrom.wetbed = [1.35, 0.32, 8] // (from the side: from behind, his cloak hides the jug)
noise.hpour = [1700, 0.45, 0.07, 0]
parts.push(({ T, REST, to, pace, turnTo, noise, handAt, thing, finish, ease, mix }) => ({ wetbed: {
  start(c) { thing(c.q.id).m = 0; c.i = 0; c.tilt = 0; to('take') },
  step(c, dt) {
    const t = c.t
    Object.assign(T, REST); c.quick = 18
    const hold = (k, low = 0, out = 0) => { T.rx = mix(REST.rx, -0.16, k); T.lx = mix(REST.lx, 0.15, k); T.ry = mix(REST.ry, mix(mix(1.02, 1.08, out), 0.42, low), k); T.ly = mix(REST.ly, mix(mix(0.9, 0.9, out), 0.3, low), k); T.rz = mix(REST.rz, mix(0.34, 0.44, out), k); T.lz = mix(REST.lz, mix(0.42, 0.6, out), k); T.lean = 0.85 * low + 0.2 * out; T.hipR = -0.85 * low - 0.1 * out; T.hipL = -0.65 * low - 0.25 * out; T.kneeR = 1.35 * low + 0.1 * out; T.kneeL = 1.25 * low + 0.25 * out; T.nod = 0.15 * out }
    if (c.at === 'take' || c.at === 'set') { // it stands before his feet
      const up = c.at === 'take', low = ease(t / 0.6) * (1 - ease((t - 0.8) / 0.6)); turnTo(0, dt); hold(up ? ease(t / 0.4) : 1 - ease((t - 0.8) / 0.4), low)
      c.has = up ? t > 0.7 : t < 0.7
      if (c.at === 'set' && t > 0.7 && c.beat < 0) (c.beat = 0), noise('step', 0.7)
      if (t > 1.5) to(up ? 'pour' : 'look'); return
    }
    if (c.at === 'go') { const there = pace(BED.x[c.i], BED.stand, dt, 1.3); const legs = [T.hipR, T.hipL, T.kneeR, T.kneeL]; hold(1); [T.hipR, T.hipL, T.kneeR, T.kneeL] = legs; if (there) to('pour'); return }
    if (c.at === 'pour') {
      const out = ease(t / 0.5) * (1 - ease((t - 3) / 0.5)); c.tilt = ease((t - 0.4) / 0.6) * (1 - ease((t - 2.5) / 0.5)); turnTo(0.45 * sin((t - 0.6) * 1.9) * out, dt, 4); hold(1, 0, out)
      const n = Math.floor((t - 0.9) / 0.35); if (t > 0.9 && t < 2.6 && n !== c.beat) (c.beat = n), noise('hpour')
      if (t > 3.5) (thing(c.q.id).m = ++c.i), to(c.i < BED.x.length ? 'go' : 'set'); return
    }
    pace(c.u, BED.stand - 0.7, dt, 1, true); T.look = 0.6 * sin(t * 2); T.lean = -0.04; if (t > 1.7) finish()
  },
  props(c, put) { if (!c.has) return; const l = { ...handAt(1) }, r = handAt(-1); jugAt(put, (l.x + r.x) / 2, (l.y + r.y) / 2 - 0.12, (l.z + r.z) / 2, c.yaw, c.at === 'pour' ? c.tilt : 0, 0.06) },
  scene(put, q, th, c) { if (c?.has) return; const x = c && c.at !== 'settle' && c.at !== '' && c.at !== 'take' ? c.u : BED.x[th.m >= BED.x.length ? BED.x.length - 1 : 0]; put('hjug', x, 0.06, BED.stand + 0.42, 0) },
} }))
