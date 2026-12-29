// What Lucius does at the markets, the granaries, the stables, the ferry and the camp of the Guard: see lend.js, which takes these in.
// Each place stands by itself, in a block of its own.
import { SLIP, RANGE, castAt, flight, stuck, GREENS, SCALE, heap, MULE, MYPLACE, SACKS, rampY } from './living-trade.js'
export { text } from '../../quests/text-trade.js'
const { sin, cos, abs, min, max, PI, floor } = Math
const YARD = 0.06, FIELD = 0.09
export const stations = [], lookFrom = {}, noise = {}
const makers = []
export const jobs = (kit) => Object.assign({}, ...makers.map((f) => f(kit)))
const REST = { lean: 0, twist: 0, nod: 0, look: 0, rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0 }

// ---- The ferryman's rope: he takes the free place between the two, and they haul the skiff in together. His pull is theirs, so the
// rope goes through three pairs of hands at one speed.
stations.push({ id: 'haulin', kind: 'haulin', lot: 'westferry', u: SLIP.mine, v: SLIP.v, y: YARD, yaw: PI / 2, near: (u, v) => u > -2.5 && u < 5 && v > 6 && v < 12.5 })
Object.assign(lookFrom, { haulin: [-0.95, 0.3, 14] })
Object.assign(noise, { skiffroll: [170, 0.5, 0.2, 60], ropestrain: [260, 0.3, 0.07, 0] })
makers.push(({ T, to, pace, noise, lotOf, leave, finish, ease, mix }) => ({ haulin: {
  moves: true,
  start(c) { const g = lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'ferryhaul'); if (!g) return leave(); c.g = g; to('take') },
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
    if (g.mode === 'haul') { if (c.n !== g.n) (c.n = g.n), noise('skiffroll', 0.9), noise('ropestrain'); c.hauled = true }
    if (g.mode === 'rest' && c.hauled) to('look')
  },
} }))

// ---- The javelin range: three javelins stand beside him; he takes one, draws back, steps and throws, three times. No score.
stations.push({ id: 'javelins', kind: 'javelins', lot: 'northtargets', u: RANGE.mine, v: RANGE.v, y: FIELD, yaw: PI, near: (u, v) => abs(u - RANGE.mine) < 3.2 && v > 6 && v < 14.5 })
Object.assign(lookFrom, { javelins: [-0.42, 0.2, 11.5] })
Object.assign(noise, { javelinfly: [1300, 0.25, 0.12, 0], javelinhit: [330, 0.12, 0.4, 95] })
makers.push(({ T, to, pace, noise, handAt, lotOf, still, thing, finish, ease, mix }) => ({ javelins: {
  start(c) { const th = thing(c.q.id); if (th.m >= 3) th.m = 0; c.g = still() ? null : lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'rangethrow'); c.g?.R.join(c.g); to('wait') },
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
    if (c.t > RANGE.go && c.beat < 0) (c.beat = 0), noise('javelinfly')
    if (c.t > RANGE.go + RANGE.fly && c.beat === 0) { c.beat = 1; th.m++; noise('javelinhit') }
    if (c.t > 3.7) th.m >= 3 ? to('look') : to('cast')
  },
  props(c, put) { if (c.at === 'cast' && c.c?.held) { const h = handAt(-1, 0.33); c.x = h.x; c.z = h.z; c.h = h.y; put('rangejavelin', h.x, h.y, h.z, c.yaw, -0.12 - 0.1 * c.c.back + 0.3 * c.c.cast) } },
  scene(put, q, th, c) {
    const fly = c?.at === 'cast' && c.c ? c.c.fly : -1, taken = c?.at === 'cast' && c.c && (c.c.held || (fly >= 0) || (c.t > 1 && c.beat < 1))
    for (let i = 0; i < 3; i++) {
      if (i < th.m) stuck(put, RANGE.mine, RANGE.butt[i], i)
      else if (!(i === th.m && taken)) put('rangejavelin', RANGE.mine - 0.72 - 0.17 * i, 0.9, RANGE.v + 0.05 + 0.1 * i, PI, PI / 2 - 0.07)
    }
    if (fly >= 0 && th.m < 3) { const m = RANGE.butt[th.m]; flight(put, fly, c.x ?? q.u, c.h ?? 1.8, c.z ?? q.v, [RANGE.mine + m[0], m[1], m[2]]) }
  },
} }))

// ---- The steelyard at the vegetable market: three cabbages into the pan, then the weight along the beam, notch by notch, till it hangs level.
// Nothing is bought.
const LOADS = 3, { x: SX, y: SY, z: SZ } = SCALE, TICK = 0.62, WANT = SCALE.zero + LOADS * SCALE.notch
stations.push({ id: 'steelweigh', kind: 'steelweigh', lot: 'janus', u: GREENS.x, v: GREENS.stand, y: FIELD, yaw: PI, near: (u, v) => abs(u - GREENS.x) < 2.8 && v > 14.9 && v < 19 })
Object.assign(lookFrom, { steelweigh: [-2.15, 0.2, 8.5] })
Object.assign(noise, { cabbagedrop: [1500, 0.09, 0.12, 0], steelnotch: [2600, 0.03, 0.22, 700] })
makers.push(({ T, to, pace, noise, handAt, lotOf, thing, finish, ease, mix }) => {
  const swing = (th, dt) => { // how the beam hangs: up on the long side while the pan is too heavy
    const want = max(-0.3, min(0.3, (SCALE.zero + (th.n || 0) * SCALE.notch - (th.d ?? SCALE.zero)) * 0.95))
    dt = min(dt, 0.05); th.v = (th.v || 0) + (-((th.tilt || 0) - want) * 40 - (th.v || 0) * 3.2) * dt; th.tilt = (th.tilt || 0) + th.v * dt
  }
  const pan = (th) => [SX - SCALE.short * cos(th.tilt || 0), FIELD + SY - SCALE.short * sin(th.tilt || 0) - SCALE.hang, SZ], bob = (th) => { const d = th.d ?? SCALE.zero; return [SX + d * cos(th.tilt || 0), FIELD + SY + d * sin(th.tilt || 0), SZ] }
  const reachFor = (c, side, [x, y, z], k, dy = 0) => { const s = side > 0 ? 'l' : 'r'; T[s + 'x'] = mix(T[s + 'x'], c.u - x, k); T[s + 'y'] = mix(T[s + 'y'], y - FIELD + dy, k); T[s + 'z'] = mix(T[s + 'z'], c.v - z, k) } // (he looks along -z: his left is -x)
  return { steelweigh: {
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
        if (u > 0.3 && c.beat < 0) (c.beat = 0), (th.held = true), noise('cabbagedrop')
        if (u > 0.76 && c.beat === 0) (c.beat = 1), (th.held = false), th.n++, noise('cabbagedrop', 1.4)
        if (u >= 1) th.n >= LOADS ? to('slide') : to('load')
        return
      }
      const reach1 = ease(c.t / 0.5)
      T.lean = 0.12; T.lx = 0.3; T.ly = 0.98; T.lz = 0.36
      if (c.at === 'slide') {
        const u = max(0, c.t - 0.6), n = floor(u / TICK), f = (u % TICK) / TICK, steps = 6, one = (WANT - SCALE.zero) / steps
        if (u > 0) th.d = SCALE.zero + one * min(steps, n + ease(f / 0.55))
        if (u > 0 && n !== c.beat && n < steps) (c.beat = n), noise('steelnotch', 0.8 + 0.1 * n)
        reachFor(c, -1, bob(th), reach1, -0.14); T.look = -0.12
        if (n >= steps && u > steps * TICK + 0.5) to('look')
        return
      }
      reachFor(c, -1, bob(th), 1 - ease(c.t / 0.4), -0.14) // it hangs level: he shows it to the seller with an open hand
      const show = ease((c.t - 0.3) / 0.4) * (1 - ease((c.t - 1.9) / 0.4)); T.rx = mix(T.rx, -0.42, show); T.ry = mix(T.ry, 1.12, show); T.rz = mix(T.rz, 0.42, show); T.look = 0.1; T.nod = 0.1 * abs(sin(c.t * 4)) * show
      if (c.me) c.me.level = c.t
      if (c.t > 2.5) finish()
    },
    props(c, put) { if (thing(c.q.id).held) { const h = handAt(-1, 0.4); put('marketcabbage', h.x, h.y - 0.05, h.z) } },
    scene(put, q, th, c) {
      const n = th.n || 0, p = pan(th), b = bob(th)
      put('scaleframe', SX, FIELD, SZ); put('steelyard', SX, FIELD + SY, SZ, 0, 0, 1, th.tilt || 0); put('greenpan', ...p); put('steelbob', ...b)
      for (let i = 0; i < n; i++) put('marketcabbage', p[0] + [-0.11, 0.12, 0][i], p[1] + [0.14, 0.14, 0.33][i], p[2] + [0.02, 0, 0.03][i], i * 1.3, 0, 0.82)
      heap(put, GREENS.x - 0.62, GREENS.top + FIELD, GREENS.z - 0.1, 5)
      for (let i = 0; i < LOADS - n - (th.held ? 1 : 0); i++) put('marketcabbage', GREENS.x + [0.42, 0.78, 0.6][i], GREENS.top + FIELD + 0.13, [14.8, 14.76, 14.42][i], i)
    },
  } }
})

// ---- A mule's flank: nine long strokes from the neck to the rump; the dust goes where the brush has been. Then a pat on the neck.
const STROKES = 9, STROKE = 1.25, FAR = MULE.off - MULE.side, DUST = [[-0.4, 0.06], [0.1, 0.1], [0.42, 0.04], [-0.2, -0.05], [0.26, -0.06], [-0.44, -0.16], [0.02, -0.17], [0.44, -0.15]] // along him to his right, and up from the middle of the flank
stations.push({ id: 'mulerub', kind: 'mulerub', lot: 'eastrelay', u: MYPLACE.x, v: MYPLACE.z, y: YARD, yaw: MYPLACE.yaw, near: (u, v) => u > -3.5 && u < 2.6 && v > 2.4 && v < 10 })
Object.assign(lookFrom, { mulerub: [-1.75, 0.2, 8.5] })
Object.assign(noise, { mulestroke: [1900, 0.32, 0.1, 0], mulepat: [240, 0.09, 0.3, 90] })
makers.push(({ T, to, pace, noise, handAt, thing, finish, ease, mix }) => ({ mulerub: {
  start(c) { const th = thing(c.q.id); if (th.m >= STROKES) th.m = 0; to('work') },
  step(c, dt) {
    const th = thing(c.q.id)
    Object.assign(T, REST); pace(c.q.u, c.q.v, dt, 1, true)
    if (c.at === 'look') { // the brush down; a pat on the neck, on his left
      const k = ease(c.t / 0.4) * (1 - ease((c.t - 1.7) / 0.4)), b = abs(sin(c.t * 6))
      Object.assign(T, { lean: 0.1 * k, twist: 0.3 * k, look: 0.45 * k, lx: mix(0.53, 0.42, k), ly: mix(0.77, 1.72, k), lz: mix(0.05, FAR - 0.08 * b, k) })
      if (c.t > 0.4 && floor((c.t * 6) / PI) !== c.beat && c.t < 1.7) (c.beat = floor((c.t * 6) / PI)), noise('mulepat')
      if (c.t > 2.1) finish()
      return
    }
    const f = (c.t % STROKE) / STROKE, n = floor(c.t / STROKE), on = f < 0.66, go = on ? ease(f / 0.66) : 1 - ease((f - 0.66) / 0.34), off = on ? 0 : sin((PI * (f - 0.66)) / 0.34), into = ease(c.t / 0.5)
    c.quick = 20
    Object.assign(T, { lean: 0.12 + 0.06 * sin(PI * go), twist: 0.22 - 0.5 * go, nod: 0.04, hipL: -0.24, kneeL: 0.26, hipR: 0.18, kneeR: 0.05 + 0.1 * go })
    T.rx = mix(0.4, -0.52, go); T.ry = mix(0.9, MULE.y - YARD + 0.06 - 0.11 * (th.m % 3), into); T.rz = mix(0.2, FAR - 0.06 - 0.16 * off, into)
    T.lx = 0.3; T.ly = 1.76; T.lz = FAR - 0.02
    if (on && c.beat !== n) (c.beat = n), noise('mulestroke', 0.9)
    if (!on && c.did !== n) { c.did = n; if (++th.m >= STROKES) to('look') }
  },
  props(c, put) { if (c.at !== 'work') return; const h = handAt(-1, 0.33); put('mulebrush', h.x, h.y, h.z, c.yaw) },
  scene(put, q, th, c) {
    const s = sin(q.yaw), o = cos(q.yaw)
    if (c?.at !== 'work') put('mulebrush', q.u - 0.5 * o + 0.1 * s, YARD + 0.05, q.v + 0.5 * s + 0.1 * o, q.yaw, -PI / 2)
    for (const [i, [a, y]] of DUST.entries()) if (i >= th.m - 1) { const f = FAR + 0.02 - 0.1 * abs(a) ** 2; put('muledust', q.u + f * s - a * o, MULE.y + y, q.v + f * o + a * s, q.yaw + PI) }
  },
} }))

// ---- The granary: a sack onto his shoulder, up the ramp between the men, and down by the door; and back to the yard.
stations.push({ id: 'cornsack', kind: 'cornsack', lot: 'eastgranary', u: SACKS.stand, v: SACKS.mine[1], y: YARD, yaw: PI / 2, near: (u, v) => u > 1.5 && u < 9 && v > 7.6 && v < 13.5 })
Object.assign(lookFrom, { cornsack: [-2.4, 0.26, 9.5], sackup: [-PI / 2 - 1.35, 0.26, 12.5], sacklay: [-1.35, 0.24, 10.5], sackback: [-PI / 2 - 1.35, 0.26, 12.5] })
Object.assign(noise, { sackheft: [300, 0.2, 0.22, 0], sackdrop: [200, 0.16, 0.5, 62], ramptread: [260, 0.08, 0.2, 85] })
makers.push(({ T, to, pace, swing, turnTo, noise, handAt, lotOf, still, thing, finish, ease, mix }) => {
  const [X, Z] = SACKS.mine, [LX, LZ] = SACKS.lay, UP = [[3.4, 9.75], [SACKS.up, 9.5], [SACKS.up, 4.2], [0.98, LZ]], BACK = [[SACKS.up, 4.4], [SACKS.up, 9.5], [2.6, 10.6]]
  const up = (c) => ({ x: c.u + 0.02 * sin(c.yaw) - 0.47 * cos(c.yaw), y: c.y + 1.72, z: c.v + 0.02 * cos(c.yaw) + 0.47 * sin(c.yaw) })
  const under = (k = 1) => { T.rx = mix(T.rx, -0.46, k); T.ry = mix(T.ry, 1.62, k); T.rz = mix(T.rz, 0.3, k) }
  const walk = (c, way, dt, speed) => {
    const [x, z] = way[c.leg], there = pace(x, z, dt, speed)
    swing(); const want = abs(c.u) < 1.25 ? rampY(c.v) : YARD; c.y += (want - c.y) * min(1, dt * 14)
    const n = floor(c.phase / PI); if (n !== c.beat) (c.beat = n), noise('ramptread', c.y > 0.12 ? 1.2 : 0.7)
    return there && ++c.leg >= way.length
  }
  return { cornsack: {
    start(c) { thing(c.q.id).m = 0; const g = still() ? null : lotOf(c.o.id)?.sim.groups?.find((g) => g.does === 'cornsacks'); if (g) (c.g = g), g.R.join(g); to('lift') },
    end(c) { const th = thing(c.q.id); if (th.m === 1) th.m = 0; c.g?.R.quit(c.g) },
    step(c, dt) {
      const th = thing(c.q.id)
      Object.assign(T, REST)
      if (c.at === 'lift') { // knees, arms round it, up against his chest, and with a heave onto the shoulder
        const u = c.t, down = ease(u / 0.6) * (1 - ease((u - 0.95) / 0.7)), chest = ease((u - 0.9) / 0.7), over = ease((u - 1.8) / 0.55), dip = ease((u - 1.6) / 0.2) * (1 - ease((u - 1.82) / 0.25))
        pace(X - 0.58, Z, dt, 0.8, true); turnTo(PI / 2, dt)
        T.lean = 0.85 * down + 0.05 - 0.14 * chest * (1 - over); T.hipR = T.hipL = -0.8 * down - 0.35 * dip; T.kneeR = T.kneeL = 1.3 * down + 0.7 * dip
        T.rx = -0.26; T.lx = 0.26; T.ry = T.ly = mix(mix(0.8, 0.42, down), 1.12, chest); T.rz = T.lz = mix(0.46, 0.5, down)
        under(over); T.lx = mix(T.lx, 0.1, over); T.ly = mix(T.ly, 1.4, over); T.lz = mix(T.lz, 0.42, over)
        c.chest = chest; c.over = over
        if (u > 0.7 && th.m === 0) (th.m = 1), noise('sackheft')
        if (u > 1.85 && c.beat < 1) (c.beat = 1), noise('sackheft', 1.3)
        if (u > 2.6) (c.leg = 0), to('sackup')
        return
      }
      if (c.at === 'sackup') {
        if (c.leg === 1 && c.g?.R.busy(c.g) && c.t < 20) { under(); turnTo(-PI / 2, dt); T.lean = 0.08; return } // (whoever is on the ramp comes down first)
        const done = walk(c, UP, dt, 1.4); under(); T.lean = c.y > 0.12 && c.v > 4.8 ? 0.24 : 0.12; T.lx = 0.55; T.ly = 0.9
        if (done) to('sacklay')
        return
      }
      if (c.at === 'sacklay') {
        const u = c.t, k = ease((u - 0.5) / 0.8), off = ease((u - 1.7) / 0.5), low = k * (1 - off)
        turnTo(PI / 2, dt, 6)
        T.lean = 0.7 * low; T.hipR = T.hipL = -0.6 * low; T.kneeR = T.kneeL = 1.05 * low
        under(1 - k)
        for (const s of ['r', 'l']) { T[s + 'x'] = mix(T[s + 'x'], s === 'r' ? -0.26 : 0.26, low); T[s + 'y'] = mix(T[s + 'y'], 0.42, low); T[s + 'z'] = mix(T[s + 'z'], 0.6, low) }
        c.lay = k
        if (u > 1.3 && th.m < 2) (th.m = 2), noise('sackdrop')
        if (u > 2.4) (c.leg = 0), to('sackback')
        return
      }
      if (walk(c, BACK, dt, 1.7)) finish()
    },
    props(c, put) {
      if (thing(c.q.id).m !== 1) return
      const a = up(c)
      if (c.at === 'lift') {
        const r = { ...handAt(-1) }, l = handAt(1), h = { x: (r.x + l.x) / 2 + 0.12, y: max(0.52, (r.y + l.y) / 2 + 0.02), z: (r.z + l.z) / 2 }, j = ease(c.chest * 1.6), k = c.over
        put('sack', mix(mix(X, h.x, j), a.x, k), mix(mix(0.52, h.y, j), a.y, k) + 0.12 * sin(PI * k), mix(mix(Z, h.z, j), a.z, k), c.yaw, mix(-PI / 2, 0.06, k), 0.8)
      } else if (c.at === 'sacklay') { const k = c.lay || 0; put('sack', mix(a.x, LX, k), mix(a.y, 2.54, k) + 0.1 * sin(PI * k), mix(a.z, LZ, k), mix(c.yaw, 0, k), 0.06 * (1 - k), 0.8) }
      else put('sack', a.x, a.y, a.z, c.yaw, 0.06, 0.8)
    },
    scene(put, q, th) {
      if (th.m === 0) put('sack', X, 0.52, Z, PI / 2, -PI / 2, 0.8)
      if (th.m === 2) put('sack', LX, 2.54, LZ, 0, 0, 0.8)
    },
  } }
})
