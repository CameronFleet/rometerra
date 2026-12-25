// What Lucius does at the markets, the granaries, the stables, the ferry and the camp of the Guard: see lend.js, which takes these in.
// Each place stands by itself, in a block of its own.
import { SLIP, RANGE, castAt, flight, stuck, GREENS, SCALE, heap } from './living-trade.js'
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

// ---- The steelyard at the vegetable market: three cabbages into the pan, then the weight along the beam, notch by notch, till it hangs level.
// Nothing is bought.
const LOADS = 3, { x: SX, y: SY, z: SZ } = SCALE, TICK = 0.62, WANT = SCALE.zero + LOADS * SCALE.notch
stations.push({ id: 'greens', kind: 'greens', lot: 'janus', u: GREENS.x, v: GREENS.stand, y: FIELD, yaw: PI, near: (u, v) => abs(u - GREENS.x) < 2.8 && v > 14.9 && v < 19 })
Object.assign(lookFrom, { greens: [-2.15, 0.2, 8.5] })
Object.assign(noise, { leaf: [1500, 0.09, 0.12, 0], tick: [2600, 0.03, 0.22, 700] })
makers.push(({ T, to, pace, noise, handAt, lotOf, thing, finish, ease, mix }) => {
  const swing = (th, dt) => { // how the beam hangs: up on the long side while the pan is too heavy
    const want = max(-0.3, min(0.3, (SCALE.zero + (th.n || 0) * SCALE.notch - (th.d ?? SCALE.zero)) * 0.95))
    dt = min(dt, 0.05); th.v = (th.v || 0) + (-((th.tilt || 0) - want) * 40 - (th.v || 0) * 3.2) * dt; th.tilt = (th.tilt || 0) + th.v * dt
  }
  const pan = (th) => [SX - SCALE.short * cos(th.tilt || 0), FIELD + SY - SCALE.short * sin(th.tilt || 0) - SCALE.hang, SZ], bob = (th) => { const d = th.d ?? SCALE.zero; return [SX + d * cos(th.tilt || 0), FIELD + SY + d * sin(th.tilt || 0), SZ] }
  const reachFor = (c, side, [x, y, z], k, dy = 0) => { const s = side > 0 ? 'l' : 'r'; T[s + 'x'] = mix(T[s + 'x'], c.u - x, k); T[s + 'y'] = mix(T[s + 'y'], y - FIELD + dy, k); T[s + 'z'] = mix(T[s + 'z'], c.v - z, k) } // (he looks along -z: his left is -x)
  return { greens: {
    start(c) { const th = thing(c.q.id); Object.assign(th, { n: 0, d: SCALE.zero, held: false }); const g = lotOf(c.o.id)?.sim.groups?.find((g) => g.does === 'greens' && g.places[0].id === 'janus-greens-1'); if (g) (c.g = g), (c.me = g.R.join(g)); to('load') },
    end(c) { const th = thing(c.q.id); th.held = false; if (c.me && c.g.guest === c.me) c.g.R.quit(c.g) },
    step(c, dt) {
      const th = thing(c.q.id)
      Object.assign(T, REST); pace(c.q.u, c.q.v, dt, 1, true)
      swing(th, dt)
      if (c.at === 'load') { // one from the heap on his right, across, and down into the pan
        const u = c.t / 1.5, down = ease(u / 0.3) * (1 - ease((u - 0.34) / 0.2)), over = ease((u - 0.36) / 0.34) * (1 - ease((u - 0.84) / 0.16))
        T.lean = 0.12 + 0.3 * down + 0.1 * over; T.twist = -0.3 * down + 0.42 * over; T.nod = 0.1
        const from = [GREENS.x + 0.42, GREENS.top + FIELD + 0.2, 14.86]
        reachFor(c, -1, from, down); const p = pan(th); reachFor(c, -1, [p[0] + 0.05, p[1] + 0.24, p[2]], over); T.lx = 0.34; T.ly = 1; T.lz = 0.4
        if (u > 0.3 && c.beat < 0) (c.beat = 0), (th.held = true), noise('leaf')
        if (u > 0.76 && c.beat === 0) (c.beat = 1), (th.held = false), th.n++, noise('leaf', 1.4)
        if (u >= 1) th.n >= LOADS ? to('slide') : to('load')
        return
      }
      const reach1 = ease(c.t / 0.5)
      T.lean = 0.12; T.lx = 0.3; T.ly = 0.98; T.lz = 0.36
      if (c.at === 'slide') {
        const u = max(0, c.t - 0.6), n = floor(u / TICK), f = (u % TICK) / TICK, steps = 6, one = (WANT - SCALE.zero) / steps
        if (u > 0) th.d = SCALE.zero + one * min(steps, n + ease(f / 0.55))
        if (u > 0 && n !== c.beat && n < steps) (c.beat = n), noise('tick', 0.8 + 0.1 * n)
        reachFor(c, -1, bob(th), reach1, -0.14); T.look = -0.12
        if (n >= steps && u > steps * TICK + 0.5) to('look')
        return
      }
      reachFor(c, -1, bob(th), 1 - ease(c.t / 0.4), -0.14) // it hangs level: he shows it to the seller with an open hand
      const show = ease((c.t - 0.3) / 0.4) * (1 - ease((c.t - 1.9) / 0.4)); T.rx = mix(T.rx, -0.42, show); T.ry = mix(T.ry, 1.12, show); T.rz = mix(T.rz, 0.42, show); T.look = 0.1; T.nod = 0.1 * abs(sin(c.t * 4)) * show
      if (c.me) c.me.level = c.t
      if (c.t > 2.5) finish()
    },
    props(c, put) { if (thing(c.q.id).held) { const h = handAt(-1, 0.4); put('cabbage', h.x, h.y - 0.05, h.z) } },
    scene(put, q, th, c) {
      const n = th.n || 0, p = pan(th), b = bob(th)
      put('scaleframe', SX, FIELD, SZ); put('steelyard', SX, FIELD + SY, SZ, 0, 0, 1, th.tilt || 0); put('greenpan', ...p); put('bob', ...b)
      for (let i = 0; i < n; i++) put('cabbage', p[0] + [-0.11, 0.12, 0][i], p[1] + [0.14, 0.14, 0.33][i], p[2] + [0.02, 0, 0.03][i], i * 1.3, 0, 0.82)
      heap(put, GREENS.x - 0.62, GREENS.top + FIELD, GREENS.z - 0.1, 5)
      for (let i = 0; i < LOADS - n - (th.held ? 1 : 0); i++) put('cabbage', GREENS.x + [0.42, 0.78, 0.6][i], GREENS.top + FIELD + 0.13, [14.8, 14.76, 14.42][i], i)
    },
  } }
})
