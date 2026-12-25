// What Lucius does at the Forum: the Rostra, the Basilica Julia, Castor and the spring of Juturna: see lend.js, which takes these in.
import { SPEAKER, HEARD, answerOf } from './living-forum.js'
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
