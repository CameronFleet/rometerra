// What Lucius does at the Forum: the Rostra, the Basilica Julia, Castor and the spring of Juturna: see lend.js, which takes these in.
import { SPEAKER, HEARD, answerOf, BOARD } from './living-forum.js'
export { text } from './quests/text-forum.js'
const { sin, cos, abs, min, max, hypot, atan2, floor, PI } = Math
const SQUARE = 0.09
export const stations = [], lookFrom = {}, noise = {}
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))

// ---- The Rostra: among those on the left he cheers, on the right he boos. Clear of the platform, the stair and the spear.
const heard = (kind, u, v, near) => ({ id: kind, kind, lot: 'rostra', u, v, y: SQUARE, yaw: atan2(SPEAKER[0] - u, SPEAKER[1] - v), near: (a, b) => b > 5.2 && b < 9.2 && near(a) })
stations.push(heard('cheer', -4.35, 6.25, (a) => a > -7.5 && a <= -2.8), heard('boo', -1.05, 6.7, (a) => a > -2.8 && a < 1.6))
Object.assign(lookFrom, { cheer: [2.55, 0.16, 11], boo: [-2.5, 0.16, 11] })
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
        T.rx = mix(mix(REST.rx, -0.5, k), -0.03 - 0.2 * b, claps); T.lx = -T.rx
        T.ry = mix(mix(REST.ry, 1.8 + 0.16 * hop, k), 1.55, claps); T.ly = mix(mix(REST.ry, 1.96 - 0.16 * hop, k), 1.6, claps)
        T.rz = T.lz = mix(mix(REST.rz, 0.14, k), 0.4, claps)
        T.lean = -0.08 * k; T.nod = -0.15 * k
        c.y += 0.13 * up * hop; T.hipR = T.hipL = -0.3 * up * (1 - hop); T.kneeR = T.kneeL = 0.55 * up * (1 - hop)
        const n = floor((t * 9) / PI); if (claps > 0.5 && n !== c.clapped) (c.clapped = n), noise('hands', 0.9)
      } else { // a hand at his mouth, and the fist
        const b = sin(t * 8.5)
        T.rx = mix(REST.rx, -0.42, k); T.ry = mix(REST.ry, 1.7 + 0.13 * b, k); T.rz = mix(REST.rz, 0.32 + 0.1 * b, k)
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
lookFrom.latro = [2.45, 0.5, 8.5]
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
