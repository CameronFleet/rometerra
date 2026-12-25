// What Lucius does at the markets, the granaries, the stables, the ferry and the camp of the Guard: see lend.js, which takes these in.
// Each place stands by itself, in a block of its own.
import { SLIP } from './living-trade.js'
export { text } from './quests/text-trade.js'
const { sin, cos, abs, min, max, PI, floor } = Math
const YARD = 0.06
export const stations = [], lookFrom = {}, noise = {}
const makers = []
export const jobs = (kit) => Object.assign({}, ...makers.map((f) => f(kit)))
const REST = { lean: 0, twist: 0, nod: 0, look: 0, rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0 }

// ---- The ferryman's rope: he takes the free place between the two, and they haul the skiff in together. His pull is theirs, so the
// rope goes through three pairs of hands at one speed.
stations.push({ id: 'haulin', kind: 'haulin', lot: 'westferry', u: SLIP.mine, v: SLIP.v, y: YARD, yaw: PI / 2, near: (u, v) => u > -2.5 && u < 5 && v > 6 && v < 12.5 })
Object.assign(lookFrom, { haulin: [-2.1, 0.24, 10.5] })
Object.assign(noise, { rumble: [170, 0.5, 0.2, 60], strain: [260, 0.3, 0.07, 0] })
makers.push(({ T, to, pace, noise, lotOf, leave, finish, ease, mix }) => ({ haulin: {
  moves: true,
  start(c) { const g = lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'haul'); if (!g) return leave(); c.g = g; to('take') },
  end(c) { if (c.held) c.g.R.quit(c.g) },
  step(c, dt) {
    const g = c.g
    Object.assign(T, REST)
    pace(c.q.u, c.q.v, dt, 1, true)
    if (c.at === 'take') { // he bends to it and has it in his hands
      const k = ease(c.t / 0.6)
      Object.assign(T, { lean: 0.25 * k, rx: mix(-0.53, -0.03, k), lx: mix(0.53, 0.03, k), ry: mix(0.77, SLIP.y, k), ly: mix(0.77, SLIP.y, k), rz: mix(0.05, 0.6, k), lz: mix(0.05, 0.4, k) })
      if (c.t > 0.7) (c.held = true), g.R.join(g), to('work')
      return
    }
    if (c.at === 'look') { // the back of his hand over his brow, and a look at her
      const k = ease(c.t / 0.3) * (1 - ease((c.t - 1.3) / 0.3))
      Object.assign(T, { rx: mix(-0.53, -0.08 + 0.1 * sin(c.t * 4), k), ry: mix(0.77, 1.62, k), rz: mix(0.05, 0.3, k), lean: -0.04, look: -0.3 * k })
      if (c.t > 1.8) finish()
      return
    }
    const { a, w } = (c.h = g.R.at(g, c.h)), back = 1 - (a - 0.23) / 0.45
    Object.assign(T, { lean: mix(0.24, -0.28, back) - 0.08 * w, nod: 0.05 * w, hipL: -0.6 + 0.16 * back, kneeL: 0.42 + 0.3 * (1 - back), hipR: 0.32 - 0.28 * back, kneeR: 0.22 + 0.34 * back, rx: -0.03, lx: 0.03, ry: SLIP.y, ly: SLIP.y - 0.02, rz: a + 0.12, lz: a - 0.12 })
    c.quick = 22
    if (g.mode === 'haul') { if (c.n !== g.n) (c.n = g.n), noise('rumble', 0.9), noise('strain'); c.hauled = true }
    if (g.mode === 'rest' && c.hauled) to('look')
  },
} }))
