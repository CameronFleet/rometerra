// The people of the markets, the granaries, the stables, the ferry and the camp of the Guard: see living.js, which takes these in. Pure, but for `things`.
// Each place stands by itself: its list, its routines, its things.
import { tools } from './routines.js'
const { clamp, ease, mix, wrap, arms, hand, from, between3, along, stride, idle, handOf } = tools
const { sin, cos, abs, min, max, hypot, atan2, PI, floor, round } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more })
const YARD = 0.06 // the working yards' own ground (tools/street/models/kit-farms.js `plot`)
export const places = {}, routines = {}
const goods = []
export const things = (one, hue) => { for (const f of goods) f(one, hue) }

// ---------------------------------------------------------------- The ferryman's shed: the ferry inside is part of the model, so what moves is a skiff, along the front of
// the yard, over rollers. Two men haul her in hand over hand, get their breath, and let her down again. The place between them is free for Lucius.
export const SLIP = { v: 7.5, far: 9.1, near: 5.5, long: 3.2, pull: 0.45, men: [2.6, -0.2], mine: 1.2, coil: -1.35, y: 1.02 }
places.westferry = { laid: YARD, list: () => SLIP.men.map((x, i) => ({ id: 'westferry-haul-' + (i + 1), x, z: SLIP.v, y: YARD, yaw: PI / 2, does: 'haul', stays: true, with: 'westferry-haul-' + (2 - i), look: man([GREEN, BLUE][i], i ? { hair: 0xb8b4aa } : {}), first: true })) }
const LONGWAY = SLIP.far - SLIP.near, HEAVE = 1.7, AHEAD = [0.68, 0.23]
routines.haul = { // g.s: metres she has come; g.f: how far through this heave. join(g): Lucius takes hold, and it begins; quit(g)
  stay: [600, 900], group: 2, most: 2, works: true,
  start(g) { Object.assign(g, { mode: 'haul', clock: 0, s: (g.k % 5) * SLIP.pull, f: 0, n: 0, grip: 1, guest: false, mates: true }) },
  join(g) { g.guest = true; if (g.mode !== 'haul' || g.s > LONGWAY * 0.35) (g.mode = g.s > 0.1 ? 'down' : 'haul'), (g.clock = 0); return g },
  quit(g) { g.guest = false },
  step(g, dt) {
    const was = g.f
    g.clock += dt
    g.grip = clamp(g.grip + (g.mode === 'rest' ? -2.5 : 2.5) * dt)
    if (g.mode === 'haul') {
      if (g.grip < 1) return
      g.f += dt / HEAVE
      const a = min(1, was / 0.6), b = min(1, g.f / 0.6)
      g.s = min(LONGWAY, g.s + SLIP.pull * (ease(b) - ease(a)))
      if (g.f >= 1) { g.f = 0; g.n++; if (g.s > LONGWAY - 0.03) (g.mode = 'rest'), (g.clock = 0) }
    } else if (g.mode === 'rest') { if (g.clock > 7) (g.mode = 'down'), (g.clock = 0), (g.f = 0) }
    else if (g.mode === 'down') { // the rope runs out through their hands, a length at a time
      if (g.grip < 1) return
      g.f = max(0, g.f - (dt * (g.guest ? 1.7 : 0.8)) / 1)
      g.s = max(0, g.s - SLIP.pull * (ease(was) - ease(g.f)))
      if (g.f <= 0) { if (g.s < 0.02) (g.mode = 'haul'), (g.clock = 0), (g.f = 0), (g.s = 0); else g.f = 1 }
    }
  },
  // Where the hands are on the rope, metres ahead of who holds it; w: how hard they pull.
  at(g, out = {}) {
    const f = g.f
    if (g.mode === 'down') { const k = ease(f); return (out.a = mix(AHEAD[0], AHEAD[1], k)), (out.w = 0.3), out }
    out.a = f < 0.6 ? mix(...AHEAD, ease(f / 0.6)) : mix(AHEAD[1], AHEAD[0], ease((f - 0.6) / 0.4)); out.w = f < 0.6 ? sin(PI * min(1, f / 0.6)) : 0
    return out
  },
  pose(q, o, g) {
    const { a, w } = routines.haul.at(g, H), k = ease(g.grip), S = q.size, back = (AHEAD[0] - a) / (AHEAD[0] - AHEAD[1])
    idle(q, o)
    if (k < 1) { // out of breath: the back of his hand over his brow, or both on his hips
      if (q.place.x > 0) hand(o, 1, from(o, 0.16, 0.05 + 0.1 * sin(q.t * 3), o.y + 1.72 * S), S)
      else (o.armR = o.armL = -0.35), (o.elbR = o.elbL = -1.35), (o.outR = o.outL = 0.42), (o.lean = 0.05 * sin(q.t * 3.4))
    }
    const r = { ...o } // (blended below)
    o.lean = mix(0.26, -0.3, back) - 0.08 * w; o.hipL = -0.62 + 0.16 * back; o.kneeL = 0.42 + 0.3 * (1 - back); o.hipR = 0.34 - 0.3 * back; o.kneeR = 0.22 + 0.36 * back; o.y -= 0.09; o.head = 0
    hand(o, 1, from(o, a + 0.13, -0.02, YARD + SLIP.y), S); hand(o, -1, from(o, a - 0.13, 0.02, YARD + SLIP.y - 0.02), S)
    if (k < 1) for (const l of BENDS) o[l] = mix(r[l], o[l], k)
  },
  props(g, put) {
    const { a } = routines.haul.at(g, H), bow = SLIP.far - g.s - SLIP.long / 2, k = ease(g.grip), y = mix(0.2, YARD + SLIP.y, k), x1 = SLIP.men[0] + a
    put('skiff', SLIP.far - g.s, YARD + 0.17, SLIP.v, -PI / 2, 0.012 * sin(g.s * 9))
    for (let x = 4.3; x < 11; x += 1.45) put('roller', x, YARD + 0.09, SLIP.v, 0, 0, 1, -g.s / 0.09)
    cord(put, bow + 0.06, YARD + 0.62, SLIP.v, x1 + 0.1, y, SLIP.v, 0.25 * (1 - k)); cord(put, x1 + 0.1, y, SLIP.v, SLIP.men[1] + 0.1, y, SLIP.v, 0.05); cord(put, SLIP.men[1] + 0.1, y, SLIP.v, SLIP.coil + 0.3, YARD + 0.1, SLIP.v, 0.1)
    put('coil', SLIP.coil, YARD, SLIP.v, 0.4, 0, 0.8 + 0.2 * (g.s / LONGWAY))
  },
}
const H = {}, BENDS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head', 'y']
// A rope from one point to another in pieces of half a metre or so, hanging `sag` low in the middle.
export function cord(put, x0, y0, z0, x1, y1, z1, sag = 0) {
  const n = max(1, round(hypot(x1 - x0, y1 - y0, z1 - z0) / 0.7))
  let X = x0, Y = y0, Z = z0
  for (let i = 1; i <= n; i++) {
    const k = i / n, x = mix(x0, x1, k), y = mix(y0, y1, k) - 4 * sag * k * (1 - k), z = mix(z0, z1, k), l = hypot(x - X, y - Y, z - Z) || 1
    put('rope', (x + X) / 2, (y + Y) / 2, (z + Z) / 2, atan2(x - X, z - Z), -atan2(y - Y, hypot(x - X, z - Z)), l * 1.02)
    X = x; Y = y; Z = z
  }
}
goods.push((one, { W, PALE, HEMP }) => {
  one('skiff', (m) => { // her bow to +z, 3.2 m, flat below: the ribs' half width, the keel's height and the side's
    const R = [[-1.6, 0.36, 0.1, 0.52], [-0.7, 0.52, 0, 0.46], [0.6, 0.5, 0, 0.48], [1.25, 0.28, 0.12, 0.58], [1.6, 0.04, 0.3, 0.72]], C = 0x9a5a34, IN = 0x6d3f26, RIMC = 0x2b7f9a
    const p = (r, s, up) => [s * r[1] * (up ? 1 : 0.72), up ? r[3] : r[2], r[0]]
    for (let i = 0; i < R.length - 1; i++) {
      const a = R[i], b = R[i + 1]
      for (const s of [1, -1]) { const q = [p(a, s, 0), p(b, s, 0), p(b, s, 1), p(a, s, 1)], w = s > 0 ? [q[1], q[0], q[3], q[2]] : q; m.quad(w[1], w[0], w[3], w[2], 0, i % 2 ? 0.94 : 1, C); m.quad(...w, 0, 0.9, IN); m.box((q[2][0] + q[3][0]) / 2, (a[3] + b[3]) / 2, (a[0] + b[0]) / 2, 0.06, 0.07, b[0] - a[0] + 0.04, 0, 1, RIMC) }
      m.quad(p(a, -1, 0), p(a, 1, 0), p(b, 1, 0), p(b, -1, 0), 0, 0.85, IN)
    }
    const e = R[0]; m.quad(p(e, 1, 0), p(e, -1, 0), p(e, -1, 1), p(e, 1, 1), 0, 0.95, C); m.quad(p(e, -1, 0), p(e, 1, 0), p(e, 1, 1), p(e, -1, 1), 0, 0.85, IN)
    for (const z of [-0.8, 0.45]) m.box(0, 0.36, z, 0.92, 0.05, 0.24, 0, 1, PALE)
  })
  one('roller', (m) => { m.box(0, 0, 0, 0.15, 0.15, 1.5, 0, 1, PALE); for (const s of [-1, 1]) m.box(0, 0, s * 0.752, 0.12, 0.12, 0.01, 0, 1.15, PALE); m.box(0, 0, 0, 0.19, 0.08, 1.48, 0, 0.92, W) })
  one('coil', (m) => { m.lathe([[0.42, 0, 0, 0.85, HEMP], [0.46, 0.07, 0, 1, HEMP], [0.4, 0.14, 0, 0.85, HEMP], [0.42, 0.2, 0, 1, HEMP], [0.3, 0.26, 0, 1.05, HEMP], [0.17, 0.24, 0, 0.7, W], [0.15, 0.1, 0, 0.5, W], [0, 0.1]], 9) })
})
