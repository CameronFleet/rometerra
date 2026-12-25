// What Lucius does at the forums of Trajan, Augustus, Nerva, Caesar and Peace, the Basilica Ulpia and its libraries: see lend.js, which takes these in.
import { CASE, LEAF, openRoll } from './living-fora.js'
export { text } from './quests/text-fora.js'
const { sin, cos, abs, min, max, PI } = Math
export const stations = [], lookFrom = {}, noise = {}
const SOLE = 0.09 // (how high he stands is counted from the building's floor, which already carries him; his things lie in the lot's own metres)
const parts = []
export const jobs = (kit) => Object.assign({}, ...parts.map((f) => f(kit)))

// ---- The Latin library: he takes a roll from its case, winds it open, reads three columns of it, and puts it back.
stations.push({ id: 'scroll', kind: 'scroll', lot: 'ulpia', u: 16.4, v: -26.9, y: SOLE, yaw: 0, near: (u, v) => abs(u - 16.4) < 2.8 && v < -25 && v > -28 })
lookFrom.scroll = [0.6, 0.32, 8]
noise.papyrus = [3400, 0.28, 0.05, 0]
parts.push(({ T, REST, to, pace, turnTo, noise, ahead, finish, ease, mix }) => {
  const UP = 0.85 - SOLE, COLUMN = 2.3, IN = [CASE[0] - 16.4, 0.4, CASE[1] + 26.9], BOOK = [0, 1.13, 0.41] // the roll in its case, and before his eyes
  return { scroll: {
    start(c) { c.held = false; c.wide = 0; to('take') },
    step(c, dt) {
      const t = c.t, both = (k) => { const w = c.wide / 2 + 0.05; T.rx = mix(REST.rx, -w, k); T.lx = mix(REST.lx, w, k); T.ry = T.ly = mix(REST.ry, BOOK[1] - 0.04, k); T.rz = T.lz = mix(REST.rz, BOOK[2] - 0.02, k); T.nod = 0.2 * k }
      pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt); c.quick = 18
      Object.assign(T, REST)
      if (c.at === 'take' || c.at === 'set') { // down to the case with his left hand, and up again
        const set = c.at === 'set', low = ease(t / 0.8) * (1 - ease((t - 1.1) / 0.8)), k = set ? ease(t / 0.8) : ease((t - 1.1) / 0.8)
        c.held = set ? t < 0.95 : t > 0.95
        Object.assign(T, { lean: 0.98 * low, hipR: -1.0 * low, hipL: -0.8 * low, kneeR: 1.5 * low, kneeL: 1.4 * low, twist: 0.35 * low, nod: 0.12 * low })
        const at = set ? 1 - k : k, book = [0.05, BOOK[1] - 0.04, BOOK[2]]
        c.px = mix(IN[0], book[0], at); c.py = mix(IN[1], book[1], at) + 0.1 * sin(PI * at); c.pz = mix(IN[2], book[2], at); c.up = 1 - at
        const g = set ? 1 - ease((t - 1.1) / 0.6) : ease(t / 0.7)
        T.lx = mix(REST.lx, c.px, g); T.ly = mix(REST.ly, c.py + 0.1 * c.up, g); T.lz = mix(REST.lz, c.pz, g)
        if (!set) { const r = ease((t - 1.4) / 0.5); T.rx = mix(REST.rx, -0.05, r); T.ry = mix(REST.ry, book[1], r); T.rz = mix(REST.rz, book[2], r) }
        if (c.beat < 0 && t > 0.9) (c.beat = 0), noise('papyrus', 0.6)
        if (t > 1.95) set ? finish() : to('open')
        return
      }
      if (c.at === 'open') { c.wide = LEAF * ease(t / 1.1); both(1); if (c.beat < 0) (c.beat = 0), noise('papyrus'); if (t > 1.2) to('read'); return }
      if (c.at === 'close') { c.wide = LEAF * (1 - ease(t / 0.9)); both(1); if (c.beat < 0) (c.beat = 0), noise('papyrus'); if (t > 1) to('set'); return }
      const n = Math.floor(t / COLUMN), u = t % COLUMN, wind = ease((u - 1.7) / 0.3) * (1 - ease((u - 2) / 0.3))
      c.wide = LEAF - 0.22 * wind; both(1)
      T.look = (0.16 - 0.32 * min(1, u / 1.7)) * (1 - wind); T.nod = 0.16 + 0.1 * min(1, u / 1.7)
      if (u > 1.7 && c.beat < n) (c.beat = n), noise('papyrus', 0.8)
      if (t > 3 * COLUMN - 0.4) to('close')
    },
    props(c, put) {
      if (!c.held) return
      if (c.at === 'take' || c.at === 'set') { const q = ahead(c.px, c.py, c.pz, c); return put('bookroll', q.x, q.y + UP, q.z, c.yaw, -0.75 - 0.82 * c.up) }
      const q = ahead(...BOOK, c); openRoll(put, q.x, q.y + UP, q.z, c.yaw, 0.75, c.wide)
    },
    scene(put, q, th, c) { put('rollcase', CASE[0], 0.85, CASE[1], 0.4); if (!c?.held) put('bookroll', CASE[0], 0.85 + IN[1], CASE[1], 0, -PI / 2) },
  } }
})
