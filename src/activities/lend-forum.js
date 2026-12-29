// What Lucius does at the Forum: the Rostra, the Basilica Julia, Castor and the spring of Juturna: see lend.js, which takes these in.
import { SPEAKER, HEARD, answerOf, BOARD, KERB, SCALES } from './living-forum.js'
export { text } from '../../quests/text-forum.js'
const { sin, cos, abs, min, max, hypot, atan2, floor, PI } = Math
const SQUARE = 0.09
export const stations = [], lookFrom = {}, noise = {}
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))

// ---- The Rostra: among those on the left he cheers, on the right he boos. Clear of the platform, the stair and the spear.
const heard = (kind, u, v, near) => ({ id: kind, kind, lot: 'rostra', u, v, y: SQUARE, yaw: atan2(SPEAKER[0] - u, SPEAKER[1] - v), near: (a, b) => b > 5.2 && b < 9.2 && near(a) })
stations.push(heard('cheer', -4.35, 6.25, (a) => a > -7.5 && a <= -2.8), heard('boo', -1.05, 6.7, (a) => a > -2.8 && a < 1.6))
Object.assign(lookFrom, { cheer: [1.5, 0.14, 9.5], boo: [-1.6, 0.14, 9.5] })
Object.assign(noise, { roar1: [950, 0.95, 0.13, 0], jeer: [430, 0.85, 0.2, 0], murmur: [560, 1.3, 0.05, 0], hands: [1250, 0.05, 0.3, 0] })
parts.push(({ T, REST, to, noise, lotOf, leave, finish, ease, mix }) => {
  const group = () => lotOf('rostra')?.sim.groups.find((g) => g.does === 'contio')
  const job = (kind) => ({
    moves: true,
    start(c) { c.g = group(); if (!c.g) return leave(); to('work') },
    end(c) { if (c.at === 'work' && c.g?.stir) c.g.stir.for = 0 },
    step(c, dt) {
      const L = 5.4, k = ease(c.t / 0.35) * (1 - ease((c.t - L) / 0.5)), t = c.t
      Object.assign(T, REST); c.quick = 22; c.y = c.q.y
      if (c.at === 'look') { T.nod = -0.12; T.look = 0.6 * sin(c.t * 2.2); if (c.t > 1.5) finish(); return }
      if (t < L) c.g.R.stir(c.g, kind, c.u, c.v)
      if (kind === 'cheer') { // arms up and off the ground; then he claps; then up again
        const claps = ease((t - 1.9) / 0.3) * (1 - ease((t - 3.5) / 0.3)), hop = abs(sin(t * 5.4)), b = abs(sin(t * 9)), up = k * (1 - claps)
        T.rx = mix(mix(REST.rx, -0.68, k), -0.03 - 0.2 * b, claps); T.lx = -T.rx
        T.ry = mix(mix(REST.ry, 1.86 + 0.13 * hop, k), 1.55, claps); T.ly = mix(mix(REST.ry, 1.99 - 0.13 * hop, k), 1.6, claps)
        T.rz = T.lz = mix(mix(REST.rz, 0.04, k), 0.4, claps)
        T.lean = -0.08 * k; T.nod = -0.15 * k
        c.y += 0.13 * up * hop; T.hipR = T.hipL = -0.3 * up * (1 - hop); T.kneeR = T.kneeL = 0.55 * up * (1 - hop)
        const n = floor((t * 9) / PI); if (claps > 0.5 && n !== c.clapped) (c.clapped = n), noise('hands', 0.9)
      } else { // a hand at his mouth, and the fist
        const b = sin(t * 8.5)
        T.rx = mix(REST.rx, -0.64, k); T.ry = mix(REST.ry, 1.88 + 0.1 * b, k); T.rz = mix(REST.rz, 0.2 + 0.16 * b, k)
        T.lx = mix(REST.lx, 0.17, k); T.ly = mix(REST.ly, 1.5, k); T.lz = mix(REST.lz, 0.36, k)
        T.lean = (0.12 + 0.05 * b) * k; T.twist = (0.1 + 0.08 * b) * k; T.nod = -0.12 * k; T.hipL = -0.34 * k; T.kneeL = 0.24 * k; T.hipR = 0.16 * k
      }
      const n = floor(t / 0.8); if (t < L && n !== c.beat) (c.beat = n), noise(kind === 'cheer' ? 'roar1' : 'jeer', min(1.2, 0.5 + 0.18 * n))
      if (t > L + 0.5) to('look')
    },
  })
  return {
    cheer: { ...job('cheer'), scene() { // (what one hears of them, near by, when they answer by themselves)
      const g = group()
      if (!g?.him || g.stir || g.q < HEARD + 0.3 || g.heard === g.n) return
      g.heard = g.n
      const d = hypot(g.him.x - SPEAKER[0], g.him.z - SPEAKER[1]), kind = answerOf(g.n, g.seed)
      if (d < 26) noise(kind === 'cheer' ? 'roar1' : kind === 'boo' ? 'jeer' : 'murmur', 0.7 * (1 - d / 28))
    } },
    boo: job('boo'),
  }
})

// ---- The Basilica Julia: he sits on his heels at the side of the board, and moves the red stones three times (living-forum.js `latro`).
stations.push({ id: 'latro', kind: 'latro', lot: 'works', u: BOARD[0] + 0.88, v: BOARD[1], y: SQUARE, yaw: -PI / 2, near: (u, v) => abs(u - BOARD[0] - 0.4) < 2.4 && abs(v - BOARD[1]) < 2.8 })
lookFrom.latro = [1.4, 0.62, 7, 0.12]
noise.stone = [2100, 0.03, 0.28, 520]
parts.push(({ T, REST, to, pace, turnTo, noise, lotOf, leave, finish, clamp, ease, mix }) => ({
  latro: {
    moves: true,
    start(c) { c.g = lotOf('works')?.sim.groups.find((g) => g.does === 'latro'); if (!c.g) return leave(); to('squat') },
    end(c) { if (c.g) c.g.guest = false },
    step(c, dt) {
      const g = c.g, down = c.at === 'squat' ? ease(c.t / 0.8) : c.at === 'rise' ? 1 - ease(c.t / 0.8) : 1
      pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt)
      Object.assign(T, REST, { hipR: -1.95 * down, hipL: -1.8 * down, kneeR: 2.4 * down, kneeL: 2.3 * down, lean: 0.55 * down, nod: 0.12 * down })
      for (const [x, s] of [['rx', -1], ['lx', 1]]) T[x] = mix(REST[x], s * 0.3, down)
      T.ry = T.ly = mix(REST.ry, 0.52, down); T.rz = T.lz = mix(REST.rz, 0.62, down)
      if (c.at === 'squat') { if (c.t > 0.8) (c.n0 = -1), to('work'); return }
      if (c.at === 'rise') { if (c.t > 0.8) finish(); return }
      // He takes over when red is not just moving a stone.
      if (!g.guest) { if (g.n % 2 && g.q > 1.2) return void (T.look = 0.4 * sin(c.t)); g.guest = true; c.n0 = g.n + (g.n % 2 ? 0 : 1) }
      T.look = 0.35 * sin(c.t * 0.7) * (g.n % 2 ? 0 : 1)
      if (g.n >= c.n0 + 4 && g.q > 4.3) return to('rise')
      if (!(g.n % 2) || !g.move) return
      const p = g.R.aim(g, {}), dx = p.x - c.u, dz = p.z - c.v, z = dx * sin(c.yaw) + dz * cos(c.yaw), x = dx * cos(c.yaw) - dz * sin(c.yaw), chin = ease((g.q - 0.2) / 0.5) * (1 - ease((g.q - 1.3) / 0.5))
      c.quick = 24
      T.lean = mix(0.55, mix(0.8, 1.12, clamp((z - 0.42) / 0.35)), p.k)
      T.rx = mix(mix(T.rx, -0.08, chin), x, p.k); T.ry = mix(mix(T.ry, 1.02, chin), 0.1, p.k); T.rz = mix(mix(T.rz, 0.68, chin), z, p.k)
      if (g.q > 3.15 && c.beat !== g.n) (c.beat = g.n), noise('stone')
    },
  },
}))

// ---- The spring of Juturna: he dips a jar over the kerb and sets it down full.
stations.push({ id: 'water', kind: 'water', lot: 'juturna', u: 1.55, v: KERB, y: SQUARE, yaw: 0, near: (u, v) => abs(u - 1.7) < 2 && v < -2.9 && v > -6.4 })
lookFrom.water = [0.5, 0.5, 9]
noise.dip = [620, 0.5, 0.2, 0]
noise.drip = [1500, 0.25, 0.08, 0]
parts.push(({ T, REST, to, pace, turnTo, noise, ahead, lotOf, finish, ease, mix, clamp }) => {
  const SIDE = [0.6, 0.02, 0.06], pot = (c, a, b, k) => { c.px = mix(a[0], b[0], k); c.py = mix(a[1], b[1], k) + 0.12 * Math.sin(PI * k); c.pz = mix(a[2], b[2], k) }
  const HIGH = [0, 0.92, 0.42], WET = [0, 0.13, 0.98]
  return { water: {
    start(c) { c.px = SIDE[0]; c.py = SIDE[1]; c.pz = SIDE[2]; c.tilt = 0; to('take') },
    step(c, dt) {
      const t = c.t, grab = (k, low, side) => { // both hands on the pot (k), his back bent by low, turned to the side
        Object.assign(T, REST, { lean: 0.98 * low, hipR: -1.0 * low, hipL: -0.8 * low, kneeR: 1.5 * low, kneeL: 1.4 * low, twist: 0.75 * side, nod: 0.12 * low })
        T.rx = mix(REST.rx, c.px - 0.16, k); T.lx = mix(REST.lx, c.px + 0.16, k); T.ry = T.ly = mix(REST.ry, c.py + 0.27, k); T.rz = T.lz = mix(REST.rz, c.pz, k)
      }
      pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt); c.quick = 18
      if (c.at === 'take') { const up = ease((t - 0.7) / 0.7), low = ease(t / 0.6) * (1 - up); pot(c, SIDE, HIGH, up); grab(ease(t / 0.5), low, low); if (t > 1.5) to('dip'); return }
      if (c.at === 'dip') {
        const down = ease(t / 1) * (1 - ease((t - 2.2) / 1.1)); pot(c, HIGH, WET, down); c.tilt = 0.75 * ease((t - 0.3) / 0.7) * (1 - ease((t - 1.4) / 0.8))
        grab(1, 1.08 * down, 0)
        if (t > 0.9 && c.beat < 0) (c.beat = 0), noise('dip'); if (t > 2.5 && c.beat < 1) (c.beat = 1), noise('drip')
        if (t > 3.5) to('look'); return
      }
      if (c.at === 'look') { const k = ease(t / 0.5) * (1 - ease((t - 1.5) / 0.5)); pot(c, HIGH, [-0.1, 1.05, 0.36], k); grab(1, 0, 0); T.nod = 0.22 * k; T.lean = -0.06; if (t > 2) to('set'); return }
      const dn = ease(t / 0.8), low = dn * (1 - ease((t - 1.1) / 0.6)); pot(c, HIGH, SIDE, dn); grab(1 - ease((t - 1) / 0.4), low, low)
      if (t > 0.8 && c.beat < 0) (c.beat = 0), noise('log1', 0.6)
      if (t > 1.9) finish()
    },
    props(c, put) { if (c.px === undefined) return; const q = ahead(c.px, c.py, c.pz, c); put('waterpot', q.x, q.y, q.z, c.yaw, c.tilt, 0.85) },
    scene(put, q, th, c) {
      if (!c || !c.at || c.at === 'settle') put('waterpot', q.u + SIDE[0], SQUARE + SIDE[1], q.v + SIDE[2], 0, 0, 0.85)
      const w = lotOf('juturna')?.sim.people.find((a) => a.home === 'fetch') // (her pot stays with her between standing and walking)
      if (w?.drawn && !w.going && !(w.settled && w.blend > 0.5)) w.place.R.prop(w, w.pose, put)
    },
  } }
})
noise.log1 = [420, 0.06, 0.3, 130]

// ---- Castor: across the table from the keeper he takes the two pans between his fingers until they hang still.
stations.push({ id: 'steady', kind: 'steady', lot: 'castor', u: SCALES[0] + 0.05, v: SCALES[1] - 0.8, y: SQUARE, yaw: 0, near: (u, v) => abs(u - 11.8) < 2 && v > -6.2 && v < -0.8 && u > 10.4 })
lookFrom.steady = [1.25, 0.3, 8.5]
noise.pan = [2600, 0.12, 0.12, 0]
parts.push(({ T, REST, to, pace, turnTo, noise, lotOf, leave, finish, ease, mix }) => ({
  steady: {
    moves: true,
    start(c) { c.q1 = lotOf('castor')?.sim.people.find((q) => q.place.does === 'standard'); if (!c.q1) return leave(); c.w = c.q1.place.R.at(c.q1); c.w.guest = true; to('work') },
    end(c) { if (c.w) c.w.guest = c.w.held = false },
    step(c, dt) {
      const w = c.w, R = c.q1.place.R
      pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt)
      Object.assign(T, REST, { lean: 0.14, nod: 0.12 }); c.quick = 22
      if (c.at === 'look') { T.look = 0.25 * Math.sin(c.t * 2); if (c.t > 1.4) finish(); return }
      if (!c.on && w.q > 5.4 && w.q < 8) (c.on = true), (c.t = 0) // (both weights lie there, and the beam swings)
      if (!c.on) { T.rx = -0.3; T.lx = 0.3; T.ry = T.ly = 0.98; T.rz = T.lz = 0.4; return }
      const k = ease(c.t / 0.5) * (1 - ease((c.t - 2.3) / 0.5)); w.held = k > 0.8
      if (w.held && c.beat < 0) (c.beat = 0), noise('pan')
      T.lean = mix(0.14, 0.42, k)
      for (const s of [-1, 1]) { const p = R.pan(w, s), x = p.x - c.u + s * 0.13, n = s < 0 ? 'r' : 'l'; T[n + 'x'] = mix(s * 0.3, x, k); T[n + 'y'] = mix(0.98, p.y - SQUARE + 0.02, k); T[n + 'z'] = mix(0.4, p.z - c.v - 0.04, k) }
      if (c.t > 3) to('look')
    },
  },
}))
