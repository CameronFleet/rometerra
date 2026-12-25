// What Lucius does at the porticoes: Salt, Livia, Octavius, Philippus, Minucius: see lend.js, which takes these in.
import { SALT, MINE, bay, pit, NEAR } from './living-walks.js'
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
