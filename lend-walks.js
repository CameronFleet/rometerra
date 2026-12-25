// What Lucius does at the porticoes: Salt, Livia, Octavius, Philippus, Minucius: see lend.js, which takes these in.
import { SALT, MINE, bay, pit, NEAR, ROW, vineRow } from './living-walks.js'
export { text } from './quests/text-walks.js'
const { sin, cos, abs, min, max, hypot, atan2, floor, PI } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
export const stations = [], lookFrom = {}, noise = {}
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))
const calm = (T) => Object.assign(T, { lean: 0, twist: 0, nod: 0, look: 0, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05 })

// ---- Salt: up on the loading floor, eight shovels into the sack that one of the men holds open, and down into the street again.
const HERE = pit(bay(MINE), NEAR), LOADS = 8, OUT = 13.4
stations.push({ id: 'salt', kind: 'salt', lot: 'southporticus', u: bay(MINE) + 0.9, v: OUT, y: 0.09, yaw: PI, near: (u, v) => abs(u - bay(MINE)) < 5 && v > 11.6 && v < 17.5 })
lookFrom.salt = [PI - 0.42, 0.2, 9.5]
Object.assign(noise, { scrape: [2300, 0.28, 0.13, 0], pour: [3600, 0.4, 0.1, 0] })
const kerb = (v) => (v > 12.45 ? 0.09 : v > 11.8 ? 0.26 : SALT) // the street, the step, the floor
parts.push(({ T, to, pace, swing, turnTo, noise, handAt, thing, finish, ease, mix, wrap }) => ({
  salt: {
    start(c) { const th = thing(c.q.id); if (th.m >= LOADS) th.m = 0; calm(T); to('go') },
    step(c, dt) {
      const th = thing(c.q.id), [x, z] = HERE.digger
      if (c.at === 'go' || c.at === 'back') { // over the step
        calm(T); swing()
        const there = c.at === 'go' ? pace(x, z, dt, 2) : pace(c.q.u, c.q.v, dt, 2), h = kerb(c.v)
        c.y += (h - c.y) * min(1, dt * 9)
        if (abs(h - c.y) > 0.05) (T.hipL -= 0.5), (T.kneeL += 0.6)
        if (there) c.at === 'go' ? to('work') : ((c.y = kerb(c.v)), finish())
        return
      }
      if (c.at === 'look') { calm(T); T.rx = -0.12; T.ry = 1.48; T.rz = 0.3; T.lean = -0.06; T.nod = 0.1; turnTo(PI - 0.9, dt); if (c.t > 1.3) to('back'); return } // (the back of his hand over his brow)
      const L = 2.9, n = floor(c.t / L), u = c.t % L, up3 = (a, b, d, e) => ease((u - a) / (b - a)) * (1 - ease((u - d) / (e - d)))
      const low = clamp(1 - ease((u - 0.6) / 0.45) + ease((u - 2.45) / 0.45)), turn = up3(0.8, 1.35, 1.8, 2.4), tip = up3(1.4, 1.6, 1.8, 2.1), thrust = up3(0.2, 0.5, 0.6, 0.9)
      const a = atan2(HERE.dig[0] - c.u, HERE.dig[2] - c.v), b = atan2(HERE.sack[0] - c.u, HERE.sack[2] - c.v)
      c.quick = 18
      turnTo(a + wrap(b - a) * turn, dt, 9)
      T.lean = 0.12 + 0.34 * low + 0.14 * thrust; T.nod = 0.1; T.twist = 0; T.look = 0
      T.hipL = -0.15 - 0.6 * low - 0.15 * thrust; T.kneeL = 0.2 + 0.75 * low; T.hipR = 0.15 - 0.2 * low; T.kneeR = 0.1 + 0.55 * low
      c.rod = { back: [-0.3, mix(mix(1.0, 1.2, tip), 0.86, low), 0.12 + 0.14 * thrust], tip: [0, mix(mix(1.1, 1.14, tip), 0.24, low), mix(1.32, 1.12, low) + 0.12 * thrust], roll: tip }
      const { back: r, tip: e } = c.rod, k = 0.42
      T.rx = r[0]; T.ry = r[1]; T.rz = r[2]; T.lx = mix(r[0], e[0], k) + 0.06; T.ly = mix(r[1], e[1], k); T.lz = mix(r[2], e[2], k)
      c.full = u > 0.58 && u < 1.55; c.fall = (u - 1.5) / 0.3
      if (n !== c.beat && u > 0.45) (c.beat = n), noise('scrape')
      if (u > 1.7 && c.cast !== n) { c.cast = n; th.m = min(LOADS, th.m + 1); noise('pour') }
      if (th.m >= LOADS && u > 2.3) to('look')
    },
    props(c, put) {
      if (c.at !== 'work' || !c.rod) return put('shovel', c.at === 'go' ? HERE.dig[0] - 0.35 : HERE.dig[0], 1.5, HERE.dig[2] + 0.45, PI, 0.95, 1)
      const r = { ...handAt(-1) }, l = { ...handAt(1) }, dx = l.x - r.x, dy = l.y - r.y, dz = l.z - r.z, d = hypot(dx, dy, dz) || 1, f = 1.18 / d
      put('shovel', r.x, r.y, r.z, atan2(dx, dz), -atan2(dy, hypot(dx, dz)), 1, -1.9 * c.rod.roll)
      const x = r.x + dx * f, y = r.y + dy * f, z = r.z + dz * f, [X, , Z] = HERE.sack
      if (c.full) put('saltlump', x, y + 0.05, z, c.yaw)
      else if (c.fall > 0 && c.fall < 1) put('saltlump', mix(x, X, c.fall), mix(y, 1.05, c.fall ** 2), mix(z, Z, c.fall), c.yaw, 0, 1 - 0.5 * c.fall)
    },
    scene(put, q, th, c) { // the sack, and the salt in it
      const [x, , z] = HERE.sack
      put('opensack', x, SALT, z, 0.3); put('salttop', x, SALT + 0.2 + 0.07 * th.m, z, 0.4, 0, min(1.05, 0.8 + 0.04 * th.m))
      if (!c?.at || c.at === 'settle') put('shovel', HERE.dig[0], 1.5, HERE.dig[2] + 0.45, PI, 0.95) // (it stands in the heap)
    },
  },
}))

// ---- Livia: the low vine between two columns. He takes a shoot in his left hand, draws the hooked knife through its foot, lays it down
// beside him, and goes on to the next: six, and the vine is ready for spring.
const PLACE = 45.52
stations.push({ id: 'prune', kind: 'prune', lot: 'liviawalk', u: 44.9, v: ROW.v + ROW.at[0], yaw: PI / 2, near: (u, v) => abs(v - ROW.v) < 3.2 && u > 41.5 })
lookFrom.prune = [PI + 0.75, 0.2, 7.5]
Object.assign(noise, { snip: [1900, 0.09, 0.4, 0], drop: [900, 0.12, 0.13, 0] })
parts.push(({ T, to, pace, turnTo, noise, handAt, thing, finish, ease, mix }) => {
  const HEAP = [45.55, 0.16, ROW.v + 2.2], N = ROW.at.length
  return { prune: {
    start(c) { const th = thing(c.q.id); if (th.m >= N) th.m = 0; calm(T); to('go') },
    step(c, dt) {
      const th = thing(c.q.id)
      if (c.at === 'go' || c.at === 'work') calm(T)
      if (c.at === 'look') { // a pace back, the knife down
        calm(T); pace(PLACE - 0.6, ROW.v + 1, dt, 1, true); turnTo(PI / 2, dt); T.look = 0.5 * cos(c.t * 1.6); T.lean = -0.05
        if (c.t > 1.9) finish()
        return
      }
      const i = min(N - 1, th.m), there = pace(PLACE, ROW.v + ROW.at[c.at === 'go' ? i : c.i], dt, 1.1, true) // (sideways, his face to the vine)
      turnTo(PI / 2, dt)
      T.rx = -0.3; T.ry = 1.0; T.rz = 0.34; T.lx = 0.3; T.ly = 1.0; T.lz = 0.34
      if (c.at === 'go') { if (there && c.t > 0.3) (c.i = i), to('work'); return }
      const u = c.t, take = ease(u / 0.45), cut = ease((u - 0.4) / 0.4) * (1 - ease((u - 1.35) / 0.35)), draw = ease((u - 0.85) / 0.25), off = ease((u - 1.35) / 0.5), back = ease((u - 2.25) / 0.35)
      c.quick = 18
      const grip = mix(1, 0, back)
      T.lx = mix(0.3, mix(0.05, 0.62, off), take * grip); T.ly = mix(1.0, mix(1.44, 0.72, off), take * grip); T.lz = mix(0.34, mix(0.64 - 0.14 * draw, 0.22, off), take * grip)
      T.rx = mix(-0.3, -0.12, cut); T.ry = mix(1.0, 1.1, cut); T.rz = mix(0.34, 0.56 - 0.24 * draw, cut)
      T.lean = 0.05 + 0.12 * take * (1 - off) + 0.16 * off * grip; T.twist = 0.35 * off * grip; T.nod = 0.15; T.look = 0.4 * off * grip
      T.hipL = -0.2 * off * grip; T.kneeL = 0.3 * off * grip; T.kneeR = 0.15 * off * grip
      if (u > 0.92 && c.beat < 0) (c.beat = 0), (th.m = max(th.m, c.i + 1)), noise('snip')
      c.has = c.beat >= 0 && u < 2.0; c.fall = (u - 2.0) / 0.3
      if (u > 2.25 && c.beat === 0) (c.beat = 1), noise('drop')
      if (u > 2.5) th.m >= N ? to('look') : to('go')
    },
    props(c, put) {
      const r = { ...handAt(-1) }
      if (c.at === 'go' || c.at === 'work') put('hook', r.x, r.y, r.z, c.yaw - 0.25, -0.15)
      if (c.at !== 'work') return
      const l = handAt(1), k = ease((c.t - 1.35) / 0.5), y = c.yaw, p = mix(-1.45, -0.25, k), at = 0.38
      if (c.has) put('shoot', l.x - at * cos(p) * sin(y), l.y + at * sin(p), l.z - at * cos(p) * cos(y), y, p)
      else if (c.fall > 0 && c.fall < 1) put('shoot', l.x, mix(l.y, 0.25, c.fall ** 2), l.z, y, p)
    },
    scene(put, q, th) {
      vineRow(put, 1)
      for (const [i, d] of ROW.at.entries()) put(i < th.m ? 'spur' : 'shoot', ROW.u, ROW.y + 0.04, ROW.v + d, -PI / 2, -1.38)
      if (th.m) put('cuttings', HEAP[0], HEAP[1], HEAP[2], 0.4, 0, 0.45 + 0.09 * th.m)
    },
  } }
})
