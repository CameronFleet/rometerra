// What Lucius does at the forums of Trajan, Augustus, Nerva, Caesar and Peace, the Basilica Ulpia and its libraries: see lend.js, which takes these in.
import { CASE, LEAF, openRoll, BENCH, TOPS, coinWay, heaps, ACROSS, RING, BED } from './living-fora.js'
export { text } from '../../quests/text-fora.js'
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

// ---- The Forum of Caesar: across the changer's table he tries three coins: a close look, let fall on the wood, an ear to it.
stations.push({ id: 'ringcoin', kind: 'ringcoin', lot: 'caesarforum', u: BENCH[0] - 0.82, v: BENCH[1], y: SOLE, yaw: PI / 2, near: (u, v) => u > -15 && u < -11 && abs(v - BENCH[1]) < 2.3 })
lookFrom.ringcoin = [1.0, 0.32, 6.5]
noise.coinsilver = [4200, 0.35, 0.16, 0]
noise.coindull = [900, 0.06, 0.3, 210]
parts.push(({ T, REST, to, pace, turnTo, noise, lotOf, leave, finish, ease, mix }) => {
  const BANK = 1.36, P = {}, E = {}, SECS = 7.4, eye = (c) => { E.x = c.q.u + 0.36; E.y = BANK + 1.3; E.z = c.q.v + 0.06; return E }
  return { ringcoin: {
    moves: true,
    start(c) { c.man = lotOf('caesarforum')?.sim.people.find((q) => q.place.does === 'changer'); if (!c.man) return leave(); to('wait') },
    end(c) { if (c.man) c.man.place.guest = false },
    step(c, dt) {
      const m = c.man, t = c.t % SECS, n = Math.floor(c.t / SECS)
      pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt); c.quick = 22
      Object.assign(T, REST, { lean: 0.12, nod: 0.1 }); T.lx = 0.3; T.ly = 1.02; T.lz = 0.4
      if (c.at === 'wait') { T.look = 0.2 * sin(c.t); if (m.t % RING > 7.3 || m.t % RING < 0.4) (m.place.guest = true), to('work'); return } // (until the man has laid his own coin down)
      if (c.at === 'look') { T.look = -0.35; T.nod = 0; if (c.t > 1.2) finish(); return }
      if (n > 2) return to('look')
      const p = coinWay(t, eye(c), ACROSS, P), falls = t > 4.25 && t < 5.7, k = ease(t / 0.7) * (1 - ease((t - 6.9) / 0.5))
      const x = p.x - c.u, z = p.z - c.v, y = falls ? TOPS + 0.4 : p.y + 0.05 // (he looks along +u: to his left is -v)
      T.rx = mix(-0.35, -z, k); T.ry = mix(1.0, y - BANK, k); T.rz = mix(0.35, x - 0.03, k)
      const look = ease((t - 1.4) / 0.4) * (1 - ease((t - 3.6) / 0.4)), ear = ease((t - 4.4) / 0.2) * (1 - ease((t - 5.7) / 0.3))
      T.lean = 0.3 - 0.18 * look; T.nod = 0.18 - 0.05 * look; T.look = -0.45 * ear
      if (n === 1) T.look += 0.3 * sin(t * 8) * ease((t - 5.4) / 0.2) * (1 - ease((t - 6.4) / 0.3)) // (that one is no good)
      if (t > 4.58 && c.beat < n) (c.beat = n), noise(n === 1 ? 'coindull' : 'coinsilver')
    },
    props(c, put) { if (c.at !== 'work') return; const p = coinWay(c.t % SECS, eye(c), ACROSS, P), t = c.t % SECS; put('foracoin', p.x, p.y, p.z, 0, ease((t - 1.2) / 0.5) * (1 - ease((t - 3.4) / 0.6)) * 1.2) },
    scene: (put) => heaps(put, ACROSS),
  } }
})

// ---- The Forum of Peace: he goes along a bed of roses with a full jar and waters it in three places. The earth stays dark there.
stations.push({ id: 'roses', kind: 'roses', lot: 'peace', u: 11.12, v: 19.7, y: 0.09, yaw: PI / 2, near: (u, v) => u > 8.6 && u < 11.9 && v > 17.4 && v < 22.2 })
lookFrom.roses = [0.75, 0.3, 8]
noise.bedwater = [900, 0.9, 0.12, 0]
noise.jardown = [420, 0.06, 0.3, 130]
parts.push(({ T, REST, to, pace, turnTo, noise, ahead, thing, finish, ease, mix }) => {
  const SIDE = [0.5, 0.01, 0.12], HIGH = [0, 0.8, 0.42], OVER = [0, 0.98, 0.52], STEP = 0.8, SECS = 2.9
  const set = (c, a, b, k) => { c.px = mix(a[0], b[0], k); c.py = mix(a[1], b[1], k); c.pz = mix(a[2], b[2], k) }
  return { roses: {
    start(c) { set(c, SIDE, SIDE, 0); c.tilt = 0; to('take') },
    step(c, dt) {
      const t = c.t, hold = (k, low, side) => { // both hands on the jar (k), his back bent by low, turned to the side
        T.lean = 0.98 * low + 0.04; if (low > 0.01) (T.hipR = -1.0 * low), (T.hipL = -0.8 * low), (T.kneeR = 1.5 * low), (T.kneeL = 1.4 * low)
        T.twist = 0.7 * side; T.nod = 0.12
        T.rx = mix(REST.rx, c.px - 0.17, k); T.lx = mix(REST.lx, c.px + 0.17, k); T.ry = T.ly = mix(REST.ry, c.py + 0.24, k); T.rz = T.lz = mix(REST.rz, c.pz, k)
      }
      Object.assign(T, REST); c.quick = 18
      if (c.at === 'take') { pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt); const up = ease((t - 0.7) / 0.7), low = ease(t / 0.6) * (1 - up); set(c, SIDE, HIGH, up); hold(ease(t / 0.5), low, low); if (t > 1.5) to('pour'); return }
      if (c.at === 'pour') {
        const n = Math.floor(t / SECS), u = t % SECS, k = ease((u - 0.8) / 0.5) * (1 - ease((u - 2.3) / 0.45))
        if (n > 2) return to('back')
        pace(c.q.u, c.q.v + n * STEP, dt, 1.1, true); turnTo(c.q.yaw, dt)
        set(c, HIGH, OVER, k); c.tilt = 1.15 * k; c.flow = k > 0.85; hold(1, 0, 0); T.lean = 0.04 + 0.14 * k
        if (c.flow && c.beat < n) { c.beat = n; noise('bedwater'); const th = thing(c.q.id); th.wet = Math.max(th.wet || 0, n + 1) }
        return
      }
      c.flow = false; c.tilt = 0
      if (c.at === 'back') { set(c, HIGH, HIGH, 0); hold(1, 0, 0); const there = pace(c.q.u, c.q.v, dt, 1.1, true); T.look = 0.3; if (there || t > 4) to('set'); return }
      pace(c.q.u, c.q.v, dt, 1, true); turnTo(c.q.yaw, dt)
      const dn = ease(t / 0.8), low = dn * (1 - ease((t - 1.1) / 0.6)); set(c, HIGH, SIDE, dn); hold(1 - ease((t - 1) / 0.4), low, low)
      if (t > 0.8 && c.beat < 0) (c.beat = 0), noise('jardown', 0.6)
      if (t > 1.9) finish()
    },
    props(c, put) {
      if (c.px === undefined) return
      let q = ahead(c.px, c.py, c.pz, c); put('gardenjar', q.x, q.y, q.z, c.yaw, c.tilt)
      if (c.flow) (q = ahead(0, 0.72, 1.06, c)), put('gardenpour', q.x, q.y, q.z, c.yaw)
    },
    scene(put, q, th, c) {
      if (!c || !c.at || c.at === 'settle') put('gardenjar', q.u + SIDE[2], q.y + SIDE[1], q.v - SIDE[0], 0) // (he looks along +u: his left is -v)
      for (let i = 0; i < (th.wet || 0); i++) put('wetsoil', BED - 0.1, 0.095, q.v + i * STEP)
    },
  } }
})
