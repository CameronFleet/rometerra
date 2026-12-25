// The people of the Forum: the Rostra, the Basilica Julia, Castor and the spring of Juturna: see living.js, which takes these in. Pure, but for `things`.
// These are great buildings (great.js): their floor and walls come from there, their people stand in the building's own metres.
import { blank, tools } from './routines.js'
import { great } from './great.js'
import { walkable } from './world.js'
import { groundOf } from './routines-lot.js'
const { clamp, ease, mix, wrap, hash, arms, crouch, hand, from, between3, stride, idle, handOf } = tools
const { sin, cos, abs, max, min, hypot, atan2, floor, round, PI } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more })
const SQUARE = 0.09 // the square's paving over the ground
// The building's own floor, but only where Lucius can go too; out to `reach` metres from its middle.
const about = (id, reach) => ({
  base: () => great[id].base,
  ground() { const o = great[id], g = groundOf(o), c = cos(o.yaw), s = sin(o.yaw); return { reach, floor: (u, v) => max(SQUARE, g.floor(u, v) ?? 0), open: (u, v) => g.open(u, v) && walkable(round(o.x + u * c + v * s), round(o.z + v * c - u * s)) } },
})
const LIMBS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head']
const blend = (o, a, k) => { for (const l in a) o[l] = mix(o[l], a[l], k) } // towards the limbs named in a

export const places = {}, routines = {}
const makers = []
export const things = (one, colours) => { for (const f of makers) f(one, colours) }

// ---- The Rostra. A man speaks at the rail, to the left of the gap (that is kept free: Lucius has business there), and those below
// answer him: they cheer, they boo, they turn to each other. No words, no names.
export const SPEAKER = [-2.9, 1.3], ROUND = 15, HEARD = 9.4 // seconds of one stretch, and when they answer
const LISTEN = [[-5.7, 6.0, GREEN], [-4.7, 7.6, RUST], [-3.2, 6.7, BLUE], [-3.5, 8.5, WOOL], [-6.4, 7.4, GOLD], [-5.6, 9.0, WINE], [-2.4, 5.8, GOLD], [0.3, 6.3, RED], [-0.7, 8.4, GREEN]]
const HANDS = [ // the speaker's right hand
  { armR: -1.25, elbR: -0.35, outR: 0.5, lean: 0.08 }, // held out over them, to the right
  { armR: -0.75, elbR: -1.75, outR: -0.2, lean: 0.12 }, // hollowed, before his breast
  { armR: -2.0, elbR: -0.8, outR: 0.2, lean: -0.05 }, // raised, he urges them on
  { armR: -1.45, elbR: -0.2, outR: 0.05, lean: 0.2 }, // the finger
  { armR: -0.15, elbR: -0.45, outR: 0.12, lean: 0.16 }, // his hand on his thigh
]
export const answerOf = (k, seed) => { const v = hash(k * 1.7 + seed); return v < 0.45 ? 'cheer' : v < 0.7 ? 'boo' : 'murmur' }
routines.contio = { // place.role: 'speak' or none. stir(g, kind, x, z): Lucius cheers or boos there; call it as long as he does
  stay: [600, 900], group: 3, most: 12, works: true,
  start(g) { g.q = 0; g.n = 0; g.stir = null; g.him = null },
  stir(g, kind, x, z) { if (g.stir?.kind === kind && g.stir.off === undefined) g.stir.for = 0.4; else g.stir = { kind, x, z, t: 0, for: 0.4 } },
  step(g, dt, him) {
    g.him = him; g.q += dt
    if (g.q >= ROUND) (g.q -= ROUND), g.n++
    const s = g.stir
    if (!s) return
    s.t += dt; s.for -= dt
    if (s.for <= 0) s.off = (s.off || 0) + dt
    if (s.off > 2.2) g.stir = null
  },
  answer(q, g) { // what he does now, and how much
    const s = g.stir
    if (s) {
      const d = hypot(q.x - s.x, q.z - s.z), k = ease((s.t - 0.35 - 0.24 * d) / 0.5) * (1 - ease(((s.off || 0) - 0.12 * d) / 0.9))
      const other = q.place.role !== 'speak' && hash(q.i * 3.1 + g.seed) > 0.75 // (there is always one who thinks otherwise, and tells him so)
      return { kind: other ? 'cross' : s.kind, k }
    }
    const late = 0.5 * hash(q.i + g.n)
    return { kind: answerOf(g.n, g.seed), k: ease((g.q - HEARD - late) / 0.6) * (1 - ease((g.q - 13 + late) / 0.8)) }
  },
  pose(q, o, g) {
    const { kind, k } = routines.contio.answer(q, g), t = q.t, S = q.size
    if (q.place.role === 'speak') {
      const T = 2.35, n = floor(g.q / T), u = g.q % T, at = (i) => HANDS[floor(hash((i + g.n * 7) * 2.3 + g.seed) * HANDS.length)], a = at(max(0, n - 1)), b = at(n), m = n ? ease(u / 0.55) : 1, beat = sin(g.q * 5.2) * ease(u) * (1 - ease((u - 1.7) / 0.5))
      idle(q, o)
      o.armL = -0.45; o.elbL = -1.35; o.outL = 0.06 // (the left holds the toga's fold)
      for (const l of ['armR', 'elbR', 'outR', 'lean']) o[l] = mix(a[l], b[l], m)
      o.armR += 0.13 * beat; o.lean += 0.03 * beat
      o.yaw += 0.42 * sin(g.q * 0.42 + g.n); o.head = 0.3 * sin(g.q * 0.9 + 1); o.hipR = -0.1 - 0.06 * beat; o.kneeR = 0.12; o.hipL = 0.06
      const quiet = { armR: -2.35, elbR: -0.25, outR: 0.22, lean: -0.06 }, open = { armR: -0.95, elbR: -0.55, outR: 0.7, lean: 0.05 }
      if (kind === 'boo') blend(o, { ...quiet, armR: -2.35 + 0.12 * sin(t * 5), head: 0.4 * sin(t * 2.4) }, k)
      else if (kind === 'cheer') blend(o, { ...open, armR: -0.95 + 0.05 * sin(t * 2) }, k)
      if (!g.stir) blend(o, quiet, ease((g.q - 12.6) / 0.6) * (1 - ease((g.q - 14.3) / 0.6))) // (hush)
      return
    }
    idle(q, o)
    o.yaw = atan2(SPEAKER[0] - o.X, SPEAKER[1] - o.Z); o.head *= 0.35; o.lean = -0.05
    if (q.seed % 1 > 0.6) (o.armR = o.armL = -0.55), (o.elbR = o.elbL = -1.75), (o.outR = o.outL = -0.25) // arms folded
    if (k <= 0) return
    const b = sin(t * 7.5 + q.seed * 5)
    if (kind === 'cheer') {
      if (q.seed % 1 < 0.45) { // both arms up, and off the ground
        blend(o, { armR: -2.75 + 0.22 * b, armL: -2.75 - 0.22 * b, elbR: -0.35, elbL: -0.35, outR: 0.28, outL: 0.28, lean: -0.1, hipR: -0.12, hipL: -0.12, kneeR: 0.22, kneeL: 0.22 }, k)
        o.y += 0.09 * k * abs(sin(t * 5 + q.seed * 3))
      } else { // he claps over his head
        const w = 0.03 + 0.17 * abs(sin(t * 9 + q.seed)), A = { ...o }
        o.lean = -0.04; for (const s of [1, -1]) hand(o, s, from(o, 0.3, s * w, o.y + 1.68 * S, {}), S)
        for (const l of LIMBS) o[l] = mix(A[l], o[l], k)
      }
    } else if (kind === 'boo') { // a fist, and a hand at his mouth
      blend(o, { armR: -2.05 + 0.38 * b, elbR: -0.75, outR: 0.12, armL: -1.75, elbL: -2.05, outL: -0.28, lean: 0.14, hipL: -0.3, kneeL: 0.2 }, k)
    } else if (kind === 'cross') { // he turns to Lucius and waves it away
      const to = clamp(wrap(atan2(g.stir.x - o.X, g.stir.z - o.Z) - o.yaw), -1.9, 1.9)
      o.yaw += to * k * 0.85
      blend(o, { armR: -1.35 + 0.3 * sin(t * 6), elbR: -0.55, outR: 0.25 + 0.3 * sin(t * 6 + 1.2), armL: 0, elbL: -0.15, outL: 0.1, lean: 0.12, head: 0.3 * sin(t * 5) }, k)
    } else { // to his neighbour
      const side = q.i % 2 ? 1 : -1
      o.yaw += 0.5 * side * k
      blend(o, { head: 0.75 * side, armR: -0.85 + 0.12 * b, elbR: -1.05, outR: 0.3, armL: 0, elbL: -0.15, outL: 0.1 }, k)
    }
    if (g.stir && kind !== 'cross' && hypot(q.x - g.stir.x, q.z - g.stir.z) < 2.2) o.head = clamp(wrap(atan2(g.stir.x - o.X, g.stir.z - o.Z) - o.yaw), -1.2, 1.2) * ease(g.stir.t * 3) * (1 - ease((g.stir.t - 1.3) / 0.6)) // (a look at him first)
  },
  prop(q, o, put) { if (q.place.role === 'speak') put('toga', o.X, o.y + 0.95 * q.size, o.Z, o.yaw, o.lean * 0.6, q.size) },
}
places.rostra = { ...about('rostra', 13), list: () => [
  { id: 'rostra-contio-1', x: SPEAKER[0], z: SPEAKER[1], y: great.rostra.base + 2.925, yaw: 0, does: 'contio', role: 'speak', stays: true, first: true, look: man(WOOL, { hair: 0x8f8a84 }) },
  ...LISTEN.map(([x, z, c], i) => ({ id: 'rostra-contio-' + (i + 2), x, z, y: SQUARE, yaw: PI, does: 'contio', with: 'rostra-contio-1', stays: true, first: i < 4 || i === 6, look: man(c) })),
] }
makers.push((one) => { // a toga over the tunic: the skirt of it, the fold over his left shoulder and the end over his arm. Its origin: his hips
  const T = 0xfff4dc, D = 0xe6d6b4
  one('toga', (m) => {
    m.lathe([[0.45, -0.8, 0, 0.9, T], [0.42, -0.35, 0, 1, T], [0.36, 0.06, 0, 1.02, T], [0.3, 0.14]], 9, { sz: 0.84 })
    for (const s of [1, -1]) { m.quad([-0.36, -0.02, 0.1 * s], [-0.02, 0.02, 0.33 * s], [0.13, 0.32, 0.3 * s], [-0.3, 0.26, 0.17 * s], 0, 1, T); m.quad([-0.02, 0.02, 0.33 * s], [0.36, 0.1, 0.12 * s], [0.4, 0.48, 0.1 * s], [0.13, 0.32, 0.3 * s], 0, 0.93, D); m.quad([0.13, 0.32, 0.3 * s], [0.4, 0.48, 0.1 * s], [0.36, 0.62, 0], [0.12, 0.6, 0.12 * s], 0, 1, T) }
    m.quad([0.24, 0.24, 0.16], [0.4, 0.24, 0.16], [0.4, 0.22, 0.52], [0.24, 0.22, 0.52], 0, 1, T); m.quad([0.41, 0.24, 0.14], [0.41, 0.22, 0.52], [0.41, -0.5, 0.46], [0.41, -0.55, 0.16], 0, 0.94, D); m.quad([0.24, 0.22, 0.53], [0.41, 0.22, 0.53], [0.41, -0.5, 0.47], [0.27, -0.46, 0.47], 0, 1, T)
  })
})
