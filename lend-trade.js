// What Lucius does at the markets, the granaries, the stables, the ferry and the camp of the Guard: see lend.js, which takes these in.
// Each place stands by itself, in a block of its own.
import { SLIP, RANGE, castAt, flight, stuck } from './living-trade.js'
export { text } from './quests/text-trade.js'
const { sin, cos, abs, min, max, PI, floor } = Math
const YARD = 0.06, FIELD = 0.09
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

// ---- The javelin range: three javelins stand beside him; he takes one, draws back, steps and throws, three times. No score.
stations.push({ id: 'javelin', kind: 'javelin', lot: 'northtargets', u: RANGE.mine, v: RANGE.v, y: FIELD, yaw: PI, near: (u, v) => abs(u - RANGE.mine) < 3.2 && v > 6 && v < 14.5 })
Object.assign(lookFrom, { javelin: [-0.42, 0.2, 11.5] })
Object.assign(noise, { whoosh: [1300, 0.25, 0.12, 0], thud: [330, 0.12, 0.4, 95] })
makers.push(({ T, to, pace, noise, handAt, lotOf, still, thing, finish, ease, mix }) => ({ javelin: {
  start(c) { const th = thing(c.q.id); if (th.m >= 3) th.m = 0; c.g = still() ? null : lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'throw'); c.g?.R.join(c.g); to('wait') },
  end(c) { c.g?.R.quit(c.g) },
  step(c, dt) {
    const th = thing(c.q.id)
    Object.assign(T, REST)
    pace(c.q.u, c.q.v - 0.32 * (c.c?.cast || 0), dt, 3, true); T.hipR = T.hipL = T.kneeR = T.kneeL = 0
    if (c.at === 'wait') { T.look = 0.5 * sin(c.t * 1.6); if (c.t > 0.3 && (!c.g?.R.out(c.g) || c.t > 9)) to('cast'); return } // (nobody throws while a man is out there)
    if (c.at === 'look') { // a hand over his eyes
      const k = ease(c.t / 0.35)
      Object.assign(T, { rx: mix(-0.53, -0.12, k), ry: mix(0.77, 1.66, k), rz: mix(0.05, 0.34, k), lean: 0.08 * k, look: 0.12 * sin(c.t * 2) })
      if (c.t > 1.7) finish()
      return
    }
    const k = (c.c = castAt(c.t, c.c)), { take, back, cast } = k
    c.quick = c.t > RANGE.go - 0.2 && c.t < RANGE.go + 0.3 ? 40 : 14
    Object.assign(T, { lean: 0.42 * take - 0.2 * back + 0.36 * cast, twist: -0.2 * take - 0.5 * back + 0.45 * cast, nod: -0.05, hipL: -0.3 * take - 0.5 * back - 0.65 * cast, kneeL: 0.5 * take + 0.35 * back + 0.5 * cast, hipR: -0.3 * take + 0.12 * back + 0.42 * cast, kneeR: 0.5 * take + 0.45 * back + 0.12 * cast })
    T.rx = mix(mix(mix(-0.5, -0.74, take), -0.5, back), -0.14, cast); T.ry = mix(mix(mix(0.95, 0.8, take), 1.72, back), 1.42, cast); T.rz = mix(mix(mix(0.14, 0.12, take), -0.36, back), 0.64, cast)
    T.lx = mix(0.5, 0.16, back); T.ly = mix(0.8, 1.5, back); T.lz = mix(0.05, 0.56, back)
    if (c.t > RANGE.go && c.beat < 0) (c.beat = 0), noise('whoosh')
    if (c.t > RANGE.go + RANGE.fly && c.beat === 0) { c.beat = 1; th.m++; noise('thud') }
    if (c.t > 3.7) th.m >= 3 ? to('look') : to('cast')
  },
  props(c, put) { if (c.at === 'cast' && c.c?.held) { const h = handAt(-1, 0.33); c.x = h.x; c.z = h.z; c.h = h.y; put('javelin', h.x, h.y, h.z, c.yaw, -0.12 - 0.1 * c.c.back + 0.3 * c.c.cast) } },
  scene(put, q, th, c) {
    const fly = c?.at === 'cast' && c.c ? c.c.fly : -1, taken = c?.at === 'cast' && c.c && (c.c.held || (fly >= 0) || (c.t > 1 && c.beat < 1))
    for (let i = 0; i < 3; i++) {
      if (i < th.m) stuck(put, RANGE.mine, RANGE.butt[i], i)
      else if (!(i === th.m && taken)) put('javelin', RANGE.mine - 0.72 - 0.17 * i, 0.9, RANGE.v + 0.05 + 0.1 * i, PI, PI / 2 - 0.07)
    }
    if (fly >= 0 && th.m < 3) { const m = RANGE.butt[th.m]; flight(put, fly, c.x ?? q.u, c.h ?? 1.8, c.z ?? q.v, [RANGE.mine + m[0], m[1], m[2]]) }
  },
} }))
