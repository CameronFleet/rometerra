// What Lucius does at the porticoes: Salt, Livia, Octavius, Philippus, Minucius: see lend.js, which takes these in.
import { SALT, MINE, bay, pit, NEAR, ROW, vineRow, LADDER, RUNG, BENCH, DOLE, cartOf } from './living-walks.js'
export { text } from '../../quests/text-walks.js'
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
lookFrom.prune = [-1.5, 0.22, 8] // (from his right: the knife and the shoot against the wall)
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

// ---- Octavius: up a ladder, and the green comes off a bronze capital patch by patch.
const COLUMN = -12.875, RUBS = 4 // the capital that is his, and how many rubs a patch takes
const PATCHES = [[0.75, 5.36], [0.3, 5.56], [-0.05, 5.3], [-0.4, 5.55], [-0.75, 5.36]] // round the capital from the side he stands on, and how high
stations.push({ id: 'polish', kind: 'polish', lot: 'octavius', u: COLUMN + 2, v: 6.1, yaw: -PI / 2, near: (u, v) => hypot(u - COLUMN - 1.6, v - 6) < 3.4 })
lookFrom.polish = [1.05, 0.1, 15, -0.1] // (from far: he is up at the capital)
Object.assign(noise, { rub: [2900, 0.16, 0.12, 0], rung: [330, 0.07, 0.3, 105] })
parts.push(({ T, to, pace, swing, turnTo, noise, handAt, thing, finish, ease, mix }) => {
  const N = PATCHES.length * RUBS, rail = (y) => COLUMN + 0.95 - (0.45 * (y - 0.16)) / 4.74 + 0.22
  const spot = ([a, y]) => { const r = 0.43 + 0.13 * max(0, y - 5.3); return { x: COLUMN + r * cos(a), y, z: LADDER.z + r * sin(a), a } }
  return { polish: {
    start(c) { const th = thing(c.q.id); if (th.m >= N) th.m = 0; calm(T); to('go') },
    step(c, dt) {
      const th = thing(c.q.id), H = RUNG - 0.16
      if (c.at === 'go' || c.at === 'off') { // to its foot, and away from it
        calm(T); swing()
        const there = c.at === 'go' ? pace(rail(0.16), LADDER.z, dt, 1.2) : pace(c.q.u, c.q.v, dt, 1.2), turned = turnTo(-PI / 2, dt, c.at === 'go' && there ? 8 : 0)
        c.y = 0.16
        if (there && (turned || c.at === 'off')) c.at === 'go' ? to('climb') : finish()
        return
      }
      calm(T); turnTo(-PI / 2, dt)
      if (c.at === 'climb' || c.at === 'descend') { // hand over hand, a rung for each foot
        const L = 3.6, k = clamp(c.t / L), s = c.at === 'climb' ? k : 1 - k, n = s * 7, f = n % 1, odd = floor(n) % 2, a = sin(PI * f)
        c.y = 0.16 + (H * (floor(n) + ease(f))) / 7; if (s >= 1) c.y = RUNG
        c.u = rail(c.y); c.v = LADDER.z
        T.hipR = odd ? -0.25 : -0.3 - 0.95 * a; T.kneeR = odd ? 0.35 : 0.4 + 1.1 * a; T.hipL = odd ? -0.3 - 0.95 * a : -0.25; T.kneeL = odd ? 0.4 + 1.1 * a : 0.35
        T.lean = 0.05; T.nod = c.at === 'climb' ? -0.2 : 0.25
        T.rx = -0.25; T.lx = 0.25; T.ry = 1.35 + (odd ? 0.28 * f : 0.28 * (1 - f)); T.ly = 1.35 + (odd ? 0.28 * (1 - f) : 0.28 * f); T.rz = T.lz = 0.3
        c.quick = 20
        if (floor(n) !== c.beat) (c.beat = floor(n)), noise('rung', 0.7)
        if (k >= 1) to(c.at === 'climb' ? 'work' : 'off')
        return
      }
      c.y = RUNG; c.u = rail(RUNG); c.v = LADDER.z
      T.hipL = -0.85; T.kneeL = 1.2; T.lx = 0.25; T.ly = 1.3; T.lz = 0.26 // (one foot a rung higher, his left hand on the ladder)
      if (c.at === 'look') { T.lean = -0.16; T.rx = -0.45; T.ry = 1.1; T.rz = 0.25; T.nod = -0.15; if (c.t > 1.5) to('descend'); return }
      const B = 0.62, n = floor(c.t / B), a = (c.t / B) * 2 * PI, p = spot(PATCHES[min(PATCHES.length - 1, floor(th.m / RUBS))])
      c.quick = 26
      T.rx = clamp(-(p.z - c.v) * -1, -0.5, 0.45) + 0.075 * cos(a); T.ry = p.y - c.y + 0.07 * sin(a); T.rz = c.u - p.x - 0.04
      T.lean = 0.06 + 0.03 * sin(a); T.twist = 0.05 * sin(a); T.nod = -0.2; T.look = 0.4 * T.rx
      if (n !== c.beat) { if (c.beat >= 0) th.m = min(N, th.m + 1); c.beat = n; noise('rub', 0.8 + 0.3 * (n % 2)); if (th.m >= N) to('look') }
    },
    props(c, put) { if (c.at === 'work' || c.at === 'look') { const h = handAt(-1); put('cloth', h.x, h.y, h.z, c.yaw) } },
    scene(put, q, th, c) {
      put('ladder', COLUMN, 0.16, LADDER.z, 0)
      for (const [i, s] of PATCHES.entries()) {
        const p = spot(s), left = clamp(1 - (th.m - i * RUBS) / RUBS), done = th.m - (i + 1) * RUBS
        if (left > 0.05) put('tarnish', p.x, p.y, p.z, PI / 2 - p.a, 0.25, 0.35 + 0.65 * left)
        else if (c && (done < 3 || c.at === 'look')) put('gleam', COLUMN + (p.x - COLUMN) * 1.12, p.y, LADDER.z + (p.z - LADDER.z) * 1.12, PI / 2 - p.a, 0.2, 0.7 + 0.3 * sin(c.t * 5 + i))
      }
    },
  } }
})

// ---- Philippus: a place on the listeners' bench, and a pair of hands: the work is lend.js's own `sit`, as in the theatres.
{ const u = BENCH.u, v = BENCH.v + 0.6; stations.push({ id: 'sit-philippus', kind: 'sit', lot: 'philippus', u: u - 0.8, v, yaw: -PI / 2, on: { u: u + 0.02, v, y: BENCH.y }, near: (a, b) => hypot(a - u, b - v) < 3.6 }) }
lookFrom.philippus = [2.45, 0.32, 9.5] // (past his left shoulder, so that he doesn’t hide the player)

// ---- Minucius: a full sack from the counter onto his shoulder, down the length of the court, and onto the hand cart by the street.
stations.push({ id: 'corn', kind: 'corn', lot: 'minucia', u: 5.2, v: DOLE.full[1] + 0.1, yaw: PI / 2, near: (u, v) => hypot(u - 4.9, v - DOLE.full[1]) < 3.2 })
Object.assign(lookFrom, { corn: [-2.5, 0.28, 9], cornwalk: [-PI / 2 - 0.55, 0.3, 11], cornset: [-2.3, 0.28, 9] })
Object.assign(noise, { heave: [300, 0.2, 0.22, 0], thud: [200, 0.16, 0.55, 62] })
parts.push(({ T, to, pace, swing, turnTo, noise, handAt, thing, finish, ease, mix }) => {
  const [X, Z] = DOLE.full, [CX, CZ] = DOLE.cart, WAY = [[4.5, -1.2], [4.4, 8.4], [5.95, CZ]], up = (c) => ({ x: c.u + 0.02 * sin(c.yaw) - 0.47 * cos(c.yaw), y: c.y + 1.72, z: c.v + 0.02 * cos(c.yaw) + 0.47 * sin(c.yaw) })
  const under = (k = 1) => { T.rx = mix(T.rx, -0.46, k); T.ry = mix(T.ry, 1.62, k); T.rz = mix(T.rz, 0.3, k) }
  return { corn: {
    start(c) { thing(c.q.id).m = 0; calm(T); to('lift') },
    step(c, dt) {
      const th = thing(c.q.id)
      calm(T)
      if (c.at === 'lift') { // knees, arms round it, up against his chest, and with a heave onto the shoulder
        const u = c.t, down = ease(u / 0.6) * (1 - ease((u - 0.95) / 0.7)), chest = ease((u - 0.9) / 0.7), over = ease((u - 1.8) / 0.55), dip = ease((u - 1.6) / 0.2) * (1 - ease((u - 1.82) / 0.25))
        pace(5.45, Z, dt, 0.8, true); if (c.t < 1.6) turnTo(PI / 2, dt)
        T.lean = 0.85 * down + 0.05 - 0.14 * chest * (1 - over); T.hipR = T.hipL = -0.8 * down - 0.35 * dip; T.kneeR = T.kneeL = 1.3 * down + 0.7 * dip
        T.rx = -0.26; T.lx = 0.26; T.ry = T.ly = mix(mix(0.8, 0.42, down), 1.12, chest); T.rz = T.lz = mix(0.46, 0.5, down)
        under(over); T.lx = mix(T.lx, 0.1, over); T.ly = mix(T.ly, 1.4, over); T.lz = mix(T.lz, 0.42, over)
        c.k = Math.max(c.k, 0); c.chest = chest; c.over = over
        if (u > 0.7 && th.m === 0) (th.m = 1), noise('heave')
        if (u > 1.85 && c.beat < 1) (c.beat = 1), noise('heave', 1.3)
        if (u > 2.6) (c.leg = 0), to('cornwalk')
        return
      }
      if (c.at === 'cornwalk') {
        const [x, z] = WAY[c.leg], there = pace(x, z, dt, 1.55)
        swing(); under(); T.lean = 0.12; T.look = 0.15; T.hipR *= 0.9; T.hipL *= 0.9
        const n = floor(c.phase / PI); if (n !== c.beat) (c.beat = n), noise('step', 0.6)
        if (there && ++c.leg >= WAY.length) to('cornset')
        return
      }
      if (c.at === 'cornset') { // over the side, and pressed down between the others
        const u = c.t, turned = turnTo(PI / 2, dt, 6), k = ease((u - 0.5) / 0.8), press = ease((u - 1.35) / 0.8), off = ease((u - 2.3) / 0.5)
        void turned
        T.lean = 0.42 * k * (1 - off); T.hipL = -0.35 * k * (1 - off); T.kneeL = 0.4 * k * (1 - off); T.kneeR = 0.15 * k * (1 - off)
        under(1 - k); const h = mix(1.32, 1.06, press)
        for (const s of ['r', 'l']) { T[s + 'x'] = mix(T[s + 'x'], s === 'r' ? -0.28 : 0.28, k * (1 - off)); T[s + 'y'] = mix(T[s + 'y'], h, k * (1 - off)); T[s + 'z'] = mix(T[s + 'z'], 0.72, k * (1 - off)) }
        c.lay = k; c.press = press
        if (u > 1.25 && th.m < 2) (th.m = 2), noise('thud')
        if (u > 3) to('look')
        return
      }
      T.rx = -0.12; T.ry = 1.48; T.rz = 0.3; T.lean = -0.06; T.nod = 0.1 // (the back of his hand over his brow)
      turnTo(-PI / 2 - 0.4, dt, 4)
      if (c.t > 1.5) finish()
    },
    props(c, put) {
      if (c.at === 'lift') {
        if (!thing(c.q.id).m) return
        const r = { ...handAt(-1) }, l = handAt(1), a = up(c), h = { x: (r.x + l.x) / 2 + 0.12 * sin(c.yaw), y: Math.max(0.62, (r.y + l.y) / 2 + 0.02), z: (r.z + l.z) / 2 + 0.12 * cos(c.yaw) }, j = ease(c.chest * 1.6), k = c.over
        const x = mix(mix(X, h.x, j), a.x, k), y = mix(mix(0.62, h.y, j), a.y, k), z = mix(mix(Z, h.z, j), a.z, k)
        put('sack', x, y + 0.12 * sin(PI * k), z, c.yaw, mix(-PI / 2, 0.06, k), 0.8)
      } else if (c.at === 'cornwalk') { const a = up(c); put('sack', a.x, a.y, a.z, c.yaw, 0.06, 0.8) }
      else if (c.at === 'cornset') { const a = up(c), k = c.lay || 0; put('sack', mix(a.x, CX, k), mix(a.y, 1.5, k) + 0.08 * sin(PI * k) - 0.33 * (c.press || 0), mix(a.z, CZ, k), mix(c.yaw, 0, k), 0.06 * (1 - k), 0.8) }
    },
    scene(put, q, th, c) {
      cartOf(put, DOLE.cart, 1)
      if (!c?.at || th.m === 0) put('sack', X, 0.62, Z, PI / 2, -PI / 2, 0.8) // (the next one stands there when he has gone)
    },
  } }
})
