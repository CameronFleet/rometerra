// What Lucius does at the Stadium of Domitian, the Circus Flaminius and the Amphitheatre of Taurus: see lend.js, which takes these
// in. Each place stands by itself, in a block of its own.
import { TRACK, STALLS, LONG, turnAt, digits, FENCE, VATS, BLOCK, rimAt } from './living-games.js'
export { text } from '../../quests/text-games.js'
const { sin, cos, abs, min, max, PI, floor } = Math
const FLOOR = 0.16
export const stations = [], lookFrom = {}, noise = {}
const makers = []
export const jobs = (kit) => Object.assign({}, ...makers.map((f) => f(kit)))
const clamp01 = (v) => min(1, max(0, v))
const REST = { lean: 0, twist: 0, nod: 0, look: 0, rx: -0.53, ry: 0.77, rz: 0.05, lx: 0.53, ly: 0.77, lz: 0.05, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0 }

// ---- The Stadium: one length against two runners. The button is his stride: tapped in time with its beat he runs faster. Untapped he
// arrives all the same, and nothing hangs on who is first. With less motion the others stand, and he runs alone.
const BEAT = 0.7, SLOW = 5.3, MORE = 1.35 // seconds between two taps; metres a second without them, and what they add
stations.push({ id: 'race', kind: 'race', lot: 'stadium', u: TRACK.lane, v: TRACK.from, y: FLOOR, yaw: PI, near: (u, v) => abs(u - TRACK.lane) < 7 && v > 55 && v < 70 })
Object.assign(lookFrom, { race: [2.5, 0.2, 10], sprint: [2.05, 0.2, 11.5] })
Object.assign(noise, { horn: [880, 0.42, 0.3, 392], pat: [230, 0.07, 0.17, 75] })
makers.push(({ T, to, pace, turnTo, noise, lotOf, still, finish, ease, mix }) => {
  const legs = (phase, k) => { const a = sin(phase); T.hipR = -0.25 * k + 0.85 * k * a; T.hipL = -0.25 * k - 0.85 * k * a; T.kneeR = 0.15 + 1.45 * k * max(0, cos(phase)); T.kneeL = 0.15 + 1.45 * k * max(0, -cos(phase)) }
  const run = (c, dt, k) => { // k: how hard
    const was = floor(c.phase / PI)
    c.phase += ((c.sp * dt) / 1.35) * PI
    legs(c.phase, 0.35 + 0.65 * k)
    const a = sin(c.phase) * (0.4 + 0.6 * k) // (the arm goes with the other leg)
    Object.assign(T, { lean: 0.1 + 0.2 * k, twist: 0.16 * a, nod: 0, look: 0, rx: -0.4, lx: 0.4, ry: 1.02 - 0.1 * a, ly: 1.02 + 0.1 * a, rz: 0.24 - 0.3 * a, lz: 0.24 + 0.3 * a })
    c.y = FLOOR + 0.08 * k * abs(cos(c.phase)); c.quick = 30
    if (floor(c.phase / PI) !== was) noise('pat', 0.5 + 0.4 * k)
  }
  const pulse = (k) => { const el = document.getElementById?.('lendLabel'); if (el) el.style.boxShadow = k ? `0 0 0 ${(7 * k).toFixed(1)}px #ffe08acc` : '' }
  return { race: {
    get button() { return this.on ? 'stride' : 'stop' },
    on: false,
    start(c) {
      const g = still() ? null : lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'race')
      if (g) (c.g = g), (c.me = g.R.join(g))
      Object.assign(c, { s: 0, sp: 0, push: 0, tapped: -1, horn: 0 })
      to('ready')
    },
    end(c) { this.on = false; pulse(0); if (c.me && c.g.guest === c.me) c.g.R.quit(c.g) },
    tap(c, kind) { // near the beat it helps most
      if (kind !== 'stride' || c.at !== 'sprint') return false
      if (c.t - c.tapped < 0.3) return true
      const off = c.t % BEAT
      c.tapped = c.t; c.push = min(1, c.push + (min(off, BEAT - off) < 0.2 ? 0.36 : 0.24))
      return true
    },
    step(c, dt) {
      const me = c.me, a = c.t * 5
      if (c.at === 'ready') { // his toes to the groove, and he loosens up
        const k = min(1, c.t * 2)
        pace(c.q.u, c.q.v, dt, 1.2, true); turnTo(PI, dt)
        Object.assign(T, REST, { hipR: -0.6 * k * max(0, sin(a)), kneeR: 1.1 * k * max(0, sin(a)), hipL: -0.6 * k * max(0, -sin(a)), kneeL: 1.1 * k * max(0, -sin(a)), rz: 0.1 + 0.2 * sin(a), lz: 0.1 - 0.2 * sin(a), ry: 0.95, ly: 0.95, look: -0.5 * ease(sin(c.t * 0.9)) })
        if (c.t > 1.6 && (!me || me.ready)) { if (me) me.set = true; to('set') }
        return
      }
      if (c.at === 'set') { // standing, the arms stretched out; two short calls and a long one
        const k = ease(c.t / 0.5)
        Object.assign(T, REST, { lean: 0.42 * k, hipR: 0.35 * k, kneeR: 0.35 * k, hipL: -0.6 * k, kneeL: 0.75 * k, rx: -0.22, lx: 0.22, ry: mix(0.77, 1.2, k), ly: mix(0.77, 1.1, k), rz: 0.68 * k, lz: 0.66 * k })
        if (c.horn < 3 && c.t > [0.9, 1.35, 1.95][c.horn]) { noise('horn', c.horn === 2 ? 1.3 : 0.7); c.horn++ }
        if (c.t > 2) { if (me) me.go = true; this.on = true; to('sprint') }
        return
      }
      if (c.at === 'sprint') {
        c.push = max(0, c.push - 0.22 * dt)
        c.sp += (min(SLOW + MORE * c.push + 0.4 * ease((c.s - 80) / 15), 7) - c.sp) * min(1, dt * 1.6)
        c.s += c.sp * dt; c.u = c.q.u; c.v = c.q.v - c.s
        if (me) me.s = c.s
        run(c, dt, clamp01((c.sp - 2) / 3.6))
        const f = (c.t % BEAT) / BEAT
        pulse(still() ? 0 : max(0, 1 - f * 3.2))
        if (c.s >= TRACK.long) { this.on = false; pulse(0); c.first = !c.g || c.g.won < 0 || c.g.won === 9; c.puff = 0; to('down') } // (`down`: no button any more)
        return
      }
      if (!c.puff) {
        c.sp = max(0, c.sp - 4.2 * dt)
        c.v -= c.sp * dt
        if (c.sp > 0.5) run(c, dt, clamp01((c.sp - 1) / 5))
        else { c.y = FLOOR; c.quick = 0; c.puff = 1; c.t = 0 }
        return
      }
      // Arms up if he was first; then hands on his knees, and a look at the other two.
      const cheer = c.first ? ease(c.t / 0.4) * (1 - ease((c.t - 1.5) / 0.4)) : 0, b = sin(c.t * 6), low = (1 - cheer) * (1 - ease((c.t - 2.9) / 0.5))
      if (c.t > 0.3) turnTo(PI - 1.3, dt, 4)
      Object.assign(T, REST, { lean: 0.62 * low + 0.03 * b, hipR: -0.35 * low, hipL: -0.35 * low, kneeR: 0.5 * low, kneeL: 0.5 * low, look: 0.4 * (1 - low) })
      T.rx = mix(-0.5, -0.3, low); T.ry = mix(mix(0.77, 0.62, low), 1.95 + 0.05 * b, cheer); T.rz = mix(0.05, 0.42, low); if (cheer) T.rx = -0.62, T.rz = 0.12
      T.lx = -T.rx; T.ly = T.ry; T.lz = T.rz
      if (c.t > 3.5) finish()
    },
  } }
})

// ---- The Circus Flaminius: he bargains over a cloth, by fingers and faces, three rounds; no money, and nothing is bought.
const AT = 11.7, NEAR = 12.7 // where he walks to, and where he stands, close to the counter
STALLS.forEach(({ s, v, free }, i) => { if (free) stations.push({ id: 'haggle' + i, kind: 'haggle', lot: 'northcircus', s, stall: `northcircus-haggle-${2 * i + 1}`, u: s * AT, v, y: FLOOR, yaw: (s * PI) / 2, near: (a, b) => abs(b - v) < 3.2 && s * a > 7.5 && s * a < 14 }) })
Object.assign(lookFrom, { haggle: [-2.4, 0.17, 10] })
Object.assign(noise, { rustle: [2100, 0.16, 0.09, 0] })
makers.push(({ T, to, pace, turnTo, noise, handAt, lotOf, leave, finish, ease, mix }) => ({ haggle: {
  start(c) {
    const g = lotOf(c.o.id)?.sim.groups.find((g) => g.does === 'haggle' && g.places[0].id === c.q.stall)
    if (!g) return leave()
    c.g = g; to('up')
  },
  end(c) { if (c.me && c.g.guest === c.me) c.g.R.quit(c.g) },
  step(c, dt) {
    Object.assign(T, REST)
    if (c.at === 'up') { if (pace(c.q.s * NEAR, c.q.v, dt, 1.2, true) || c.t > 2) (c.me = c.g.R.join(c.g)), to('deal'); return }
    c.me.t = min(LONG, c.t)
    const b = (c.b = turnAt(c.t, c.b)), k = b.k, w = sin(c.t * 9), mine = b.who === 'buyer'
    if (b.i !== c.beat) { c.beat = b.i; if (b.what === 'look' || b.what === 'offer') noise('rustle') }
    if (b.what === 'look') Object.assign(T, { lean: 0.32 * k, nod: 0.12, rx: mix(-0.5, -0.08 + 0.08 * sin(c.t * 5), k), ry: mix(0.77, 1.04, k), rz: mix(0.05, 0.8, k) })
    else if (b.what === 'offer') Object.assign(T, { lean: 0.1 * k, rx: mix(-0.5, -0.34, k), ry: mix(0.77, 1.62 + 0.03 * w, k), rz: mix(0.05, 0.42, k), lx: 0.44, ly: 0.86, lz: 0.12, nod: -0.05 * k })
    else if (b.what === 'shock') Object.assign(T, { lean: -0.12 * k, rx: mix(-0.53, -0.72, k), lx: mix(0.53, 0.72, k), ry: mix(0.77, 1.75, k), ly: mix(0.77, 1.75, k), rz: 0.2 * k, lz: 0.2 * k, look: 0.35 * k * sin(c.t * 7) })
    else if (b.what === 'away') T.look = -0.7 * ease((b.f - 0.45) / 0.2) * (1 - ease((b.f - 0.85) / 0.15))
    else if (b.what === 'call') Object.assign(T, { rx: -0.2, lx: 0.2, ry: 1.08, ly: 1.02, rz: 0.26, lz: 0.28, lean: -0.05 }) // (arms folded: he lets him talk)
    else if (b.what === 'end') Object.assign(T, { rx: mix(-0.53, -0.62, k), lx: mix(0.53, 0.62, k), ry: mix(0.77, 1.2, k), ly: mix(0.77, 1.2, k), rz: 0.05 + 0.3 * k, lz: 0.05 + 0.3 * k, look: 0.25 * k * sin(c.t * 5) })
    else if (!mine) Object.assign(T, { lx: 0.44, ly: 0.86, lz: 0.12, lean: 0.03, nod: 0.05 * sin(c.t * 3) })
    // Half a turn and two steps away, till he is called back.
    if (b.what === 'away' && b.f < 0.8) { turnTo(c.q.yaw + c.q.s * 2.2 * (b.f < 0.4 ? 1 : 0.8), dt, 6); if (b.f < 0.45) pace(c.q.s * (NEAR - 0.8), c.q.v, dt, 1.1, true) }
    else { pace(c.q.s * NEAR, c.q.v, dt, 1.1, true); turnTo(c.q.yaw, dt, 6) }
    if (c.t >= LONG) finish()
  },
  props(c, put) { if (c.at === 'deal' && c.b?.n && c.b.who === 'buyer' && c.b.k > 0.6) { const h = handAt(-1, 0.42); digits(put, c.b.n, h.x, h.y + 0.04, h.z, c.yaw, 2 * c.b.k) } },
} }))

// ---- The Amphitheatre of Taurus: a board before the stone has come loose at one end. He lifts it and drives three nails.
const FACE = FENCE.x - 0.04, NAILS = [1.22, 0.98, 0.3], HANG = 0.21, BLOW = 0.68, BLOWS = 4 // the boards' face; where the nails go, from the boards' middle; how far it hangs; seconds, and blows to a nail
const REACH = 0.7, LEVEL = FENCE.row[2]
stations.push({ id: 'board', kind: 'board', lot: 'taurus', u: FACE - REACH, v: FENCE.z + NAILS[0] - 0.1, y: FLOOR, yaw: PI / 2, near: (u, v) => u > 7 && u < 13 && abs(v - FENCE.z - 1) < 4 })
Object.assign(lookFrom, { board: [-1.95, 0.18, 8.5] })
Object.assign(noise, { nail: [1700, 0.05, 0.4, 420], plankdown: [420, 0.1, 0.35, 120] })
makers.push(({ T, to, pace, turnTo, noise, handAt, thing, finish, ease, mix }) => ({ board: {
  start(c) { const th = thing(c.q.id); if (th.m >= 3) Object.assign(th, { m: 0, deep: 0, up: 0 }); to('take') },
  end(c) { const th = thing(c.q.id); if (!th.m) (th.up = 0), (th.deep = 0) }, // (without a nail in it the end comes down again)
  step(c, dt) {
    const th = thing(c.q.id), n = c.at, stand = FENCE.z + NAILS[min(2, th.m)] - 0.1
    Object.assign(T, REST)
    if (n === 'take' || n === 'down') { // the hammer lies at his feet
      const k = ease(sin(PI * clamp01(c.t / 1.1)) * 1.15)
      Object.assign(T, { lean: 0.95 * k, hipR: -0.75 * k, hipL: -0.75 * k, kneeR: 1.25 * k, kneeL: 1.25 * k, rx: mix(-0.5, -0.26, k), ry: mix(0.77, 0.2, k), rz: mix(0.1, 0.5, k) })
      c.tool = n === 'take' ? c.t > 0.55 : c.t < 0.55
      if (c.t >= 1.1) n === 'take' ? to(th.m ? 'work' : 'lift') : to('look')
      return
    }
    if (n === 'lift') { // he reaches down for the loose end, and up it comes
      const down = ease(c.t / 0.5) * (1 - ease((c.t - 0.6) / 0.7)), y = LEVEL - FLOOR - 0.12 - 0.36 * (1 - (th.up || 0))
      th.up = Math.max(th.up || 0, ease((c.t - 0.6) / 0.7))
      Object.assign(T, { lean: 0.12 + 0.45 * down, hipR: -0.35 * down, hipL: -0.35 * down, kneeR: 0.6 * down, kneeL: 0.6 * down, lx: 0.18, ly: y, lz: 0.6, rx: -0.4, ry: 0.95, rz: 0.2 })
      if (c.t > 1.4) noise('plankdown', 0.6), to('work')
      return
    }
    if (n === 'look') { // a step back, and he tries it with his palm first
      const k = ease(c.t / 0.3) * (1 - ease((c.t - 0.9) / 0.3))
      if (c.t < 1) Object.assign(T, { lean: 0.12, rx: -0.1, ry: mix(0.8, 1.06, k), rz: mix(0.2, 0.62 + 0.04 * sin(c.t * 18), k) })
      else pace(FACE - REACH - 0.5, c.v, dt, 1, true), Object.assign(T, { rx: -0.44, ry: 0.96, rz: 0.1, look: 0.4 * sin(c.t * 2) })
      if (c.t > 0.4 && c.beat < 0) (c.beat = 0), noise('plankdown', 0.5)
      if (c.t > 2.2) finish()
      return
    }
    // Four blows to a nail; then along to the next.
    if (abs(c.v - stand) > 0.05 && !(th.deep > 0)) { pace(FACE - REACH, stand, dt, 0.9, true); Object.assign(T, { rx: -0.3, ry: 1, rz: 0.25, lx: 0.16, ly: 1.02, lz: 0.58 }); c.t = 0; c.beat = -1; c.cock = 0.3; return }
    const f = (c.t % BLOW) / BLOW, b = floor(c.t / BLOW), back = ease(f / 0.5) * (1 - ease((f - 0.5) / 0.16)), hit = ease((f - 0.5) / 0.16) * (1 - ease((f - 0.72) / 0.28))
    c.cock = back - 0.3 * hit; c.quick = 24
    Object.assign(T, { lean: 0.1 + 0.07 * hit - 0.04 * back, twist: -0.34 * back + 0.12 * hit, nod: -0.02, hipR: 0.2, hipL: -0.28 - 0.06 * hit, kneeR: 0.08, kneeL: 0.32 + 0.1 * hit })
    T.lx = 0.14; T.ly = LEVEL - FLOOR; T.lz = 0.62
    T.rx = mix(-0.1, -0.5, back); T.ry = mix(LEVEL - FLOOR - 0.28, 1.16, back); T.rz = mix(0.52, 0.02, back)
    if (f > 0.62 && b !== c.beat) { c.beat = b; th.deep = (th.deep || 0) + 1; noise('nail', 0.8 + 0.08 * th.deep); if (th.deep >= BLOWS) { th.m++; th.deep = 0; if (th.m >= 3) to('down') } }
  },
  props(c, put) { if (!c.tool) return; const h = handAt(-1, 0.41); put('maul', h.x, h.y, h.z, c.yaw, c.at === 'work' ? -PI / 2 + 0.1 - 0.9 * (c.cock || 0) : 0.2) },
  scene(put, q, th, c) {
    const { x, z, long, row } = FENCE, a = HANG * (1 - (th.up || 0)), l = long / 2 - 0.1
    for (const y of row.slice(0, 2)) put('board1', x, y, z, 0, 0, 1, PI / 2)
    put('board1', x - 0.02, LEVEL - l * sin(a), z - l + l * cos(a), 0, a, 1, PI / 2)
    for (const d of [-1.3, 1.3]) for (const y of d < 0 ? row : row.slice(0, 2)) put('nail', FACE - 0.05, y, z + d, 0, 0, 1, PI / 2)
    for (let i = 0; i < 3; i++) if (i < th.m || (i === th.m && c?.at === 'work' && (th.up || 0) > 0.9)) put('nail', FACE - 0.03 - (i < th.m ? 0.02 : 0.1 - 0.02 * (th.deep || 0)), LEVEL, z + NAILS[i], 0, 0, 1, PI / 2)
    if (!c?.tool) put('maul', x - 0.75, FLOOR + 0.06, q.v + 0.3, 0.6, 0, 1, PI / 2)
  },
} }))

// ---- The dyers: up on the step, ten times round with the paddle, the cloth out to see its colour, and down again.
const YARD = 0.06, ROUNDS = 10, VAT = VATS.x[1]
stations.push({ id: 'stir', kind: 'stir', lot: 'westdyers', u: VAT, v: 1.6, y: YARD, yaw: 0, near: (u, v) => abs(u - VAT) < 3 && v > 0.4 && v < 2.9 })
Object.assign(lookFrom, { stir: [1.64, 0.3, 9] })
Object.assign(noise, { slosh: [640, 0.3, 0.13, 0], tread: [260, 0.08, 0.22, 85] })
makers.push(({ T, to, turnTo, noise, handAt, thing, finish, ease, mix }) => {
  const tipOf = (c) => { const a = c.phase, k = c.lift || 0; return [VAT + 0.5 * sin(a) * (1 - k), mix(VATS.water - 0.12, 2.8, k), mix(4.2 + 0.42 * cos(a), 4.1, k)] }
  return { stir: {
    start(c) { const th = thing(c.q.id); if (th.m >= ROUNDS) th.m = 0; to('climb') },
    step(c, dt) {
      const th = thing(c.q.id)
      Object.assign(T, REST); c.u = c.q.u
      if (c.at === 'climb' || c.at === 'down') { // two treads up, and later two down
        const u = clamp01(c.t / 1.3), k = c.at === 'climb' ? u : 1 - u, a = sin(PI * clamp01(u * 2)), b = sin(PI * clamp01(u * 2 - 1))
        turnTo(0, dt, 7)
        c.v = mix(c.q.v - 0.05, VATS.stand - 0.05, k); c.y = mix(YARD, YARD + 0.7, k < 0.5 ? ease(k * 2) * 0.5 : 0.5 + 0.5 * ease(k * 2 - 1))
        Object.assign(T, { hipR: -1 * a, kneeR: 1.2 * a, hipL: -1 * b, kneeL: 1.2 * b, lean: 0.14, rx: -0.6, lx: 0.6, ry: 0.95, ly: 0.95, rz: 0.15, lz: 0.15 })
        if (c.t > 0.65 && c.beat < 0) (c.beat = 0), noise('tread')
        if (u >= 1) c.at === 'climb' ? (noise('tread'), (c.phase = 0), to('work')) : finish()
        return
      }
      if (c.at === 'work') {
        c.phase += dt * 3.3 * ease(c.t / 0.8); th.m = min(ROUNDS, th.m + (dt * 3.3 * ease(c.t / 0.8)) / (2 * PI)); c.lift = 0
        const n = floor(c.phase / PI); if (n !== c.beat) (c.beat = n), noise('slosh', 0.7 + 0.3 * (n % 2))
        if (th.m >= ROUNDS) to('raise')
      } else { // 'raise': the cloth hangs from the paddle, and drips
        c.lift = ease(c.t / 0.8) * (1 - ease((c.t - 2.6) / 0.7))
        if (c.t > 3.4) return to('down')
      }
      const a = c.phase, k = c.lift
      Object.assign(T, { lean: mix(0.2 + 0.1 * cos(a), -0.06, k), twist: 0.2 * sin(a) * (1 - k), nod: mix(0.1, -0.2, k), hipR: 0.18, hipL: -0.32, kneeL: 0.32, kneeR: 0.05,
        rx: mix(-0.3 + 0.1 * sin(a), -0.24, k), ry: mix(1.42, 0.86, k), rz: mix(0.34 + 0.12 * cos(a), 0.3, k), lx: mix(0.06 + 0.12 * sin(a), 0.02, k), ly: mix(1.2, 1.12, k), lz: mix(0.6 + 0.08 * cos(a), 0.58, k) })
      c.quick = 14
    },
    props(c, put) {
      if (c.at !== 'work' && c.at !== 'raise') return
      const [x, y, z] = tipOf(c), h = handAt(-1, 0.34), X = x - h.x, Y = y - h.y, Z = z - h.z, l = Math.hypot(X, Y, Z), f = 0.02 * l - 0.3
      put('paddle', h.x + (X / l) * f, h.y + (Y / l) * f, h.z + (Z / l) * f, Math.atan2(X, Z), -Math.atan2(Y, Math.hypot(X, Z)))
      if (c.lift > 0.25) put('dipgold', x, y, z - 0.05, 0.1 * sin(c.t * 3))
    },
    scene(put, q, th, c) { // pale at first; it takes the colour as he stirs
      put('stair', VAT, YARD, VATS.stand, 0)
      if (!c || (c.at !== 'work' && c.at !== 'raise')) put('paddle', VAT - 0.95, 1.9, VATS.z + 0.5, PI / 2) // (across the rim)
      if (c?.lift > 0.25) return
      const a = c ? c.phase : 0.8
      for (let i = 0; i < 3; i++) put(th.m > 2.5 * (i + 1) ? 'dipgoldwad' : 'dippalewad', VAT + 0.55 * sin(a - 0.7 - i * 1.7), VATS.water, VATS.z + 0.55 * cos(a - 0.7 - i * 1.7), a + i)
    },
  } }
})

// ---- The shield maker: the rim goes on in six pieces, three blows to each, and the shield is turned after every one.
const PIECES = BLOCK.bits, KNOCK = 0.62, HITS = 3, [BX, BZ] = BLOCK.mine
stations.push({ id: 'rim', kind: 'rim', lot: 'eastshields', u: BX, v: BZ + 1.46, y: YARD, yaw: PI, near: (u, v) => abs(u - BX) < 2.6 && v > 3.6 && v < 7.6 })
Object.assign(lookFrom, { rim: [1.3, 0.32, 9] })
Object.assign(noise, { rim: [2300, 0.07, 0.34, 520], boardslide: [900, 0.3, 0.08, 0] })
makers.push(({ T, to, pace, noise, handAt, thing, finish, ease, mix }) => ({ rim: {
  start(c) { const th = thing(c.q.id); if (th.m >= PIECES) th.m = 0; th.off = 1; to('take') },
  step(c, dt) {
    const th = thing(c.q.id), top = BLOCK.top - YARD
    Object.assign(T, REST)
    pace(c.q.u, c.q.v, dt, 1, true); T.hipR = 0.16; T.hipL = -0.3; T.kneeL = 0.34; T.kneeR = 0.06
    if (c.at === 'take') { // the hammer lies on the shield
      const k = ease(sin(PI * clamp01(c.t / 0.9)) * 1.15); c.tool = c.t > 0.45
      Object.assign(T, { lean: 0.42 * k, rx: mix(-0.5, -0.2, k), ry: mix(0.8, top + 0.12, k), rz: mix(0.1, 0.72, k) })
      if (c.t > 0.9) to('work')
      return
    }
    if (c.at === 'look') { // both hands on it: it sits
      const k = ease(c.t / 0.3); c.tool = c.t < 0.2
      Object.assign(T, { lean: 0.34 * k, rx: mix(-0.5, -0.34, k), lx: mix(0.5, 0.34, k), ry: mix(0.8, top + 0.1, k), ly: mix(0.8, top + 0.1, k), rz: mix(0.1, 0.72, k), lz: mix(0.1, 0.72, k), look: 0.35 * sin(c.t * 3) })
      if (c.t > 1.5) finish()
      return
    }
    const L = HITS * KNOCK + 0.75, u = c.t % L, on = u < HITS * KNOCK, f = (u % KNOCK) / KNOCK, b = floor(c.t / L) * HITS + min(HITS - 1, floor(u / KNOCK))
    const back = on ? ease(f / 0.5) * (1 - ease((f - 0.5) / 0.17)) : 0.25, hit = on ? ease((f - 0.5) / 0.17) * (1 - ease((f - 0.74) / 0.26)) : 0, turn = on ? 0 : ease((u - HITS * KNOCK - 0.08) / 0.55)
    c.cock = back; c.quick = 24
    Object.assign(T, { lean: 0.32 + 0.08 * hit - 0.06 * back, twist: -0.22 * back, nod: 0.14 })
    T.rx = mix(-0.08, -0.4, back); T.ry = mix(top + 0.12, 1.5, back); T.rz = mix(0.34, 0.16, back)
    T.lx = mix(0.3, 0.06, turn); T.ly = top + 0.09; T.lz = mix(0.62, 0.74, turn) // (the left holds the piece, and turns the shield)
    if (on && f > 0.64 && b !== c.beat) { c.beat = b; th.n = (b % HITS) + 1; noise('rim', 0.75 + 0.12 * (b % HITS)); if (th.n === HITS) th.m = min(PIECES, th.m + 1), (th.n = 0), (th.off = 0) }
    if (!on && th.m >= PIECES) return to('look')
    if (turn > 0 && !(th.off > 0)) noise('boardslide')
    if (!on) th.off = max(turn, th.off || 0)
  },
  props(c, put) { if (!c.tool) return; const h = handAt(-1, 0.41); put('maul', h.x, h.y, h.z, c.yaw, c.at === 'work' ? -1.25 * (c.cock || 0) : 0) },
  scene(put, q, th, c) {
    const n = th.m, off = th.off ?? 1
    put('block', BX, YARD, BZ, 0); put('parma', BX, BLOCK.top - 0.06, BZ, (off * 2 * PI) / PIECES)
    for (let i = 0; i < n; i++) rimAt(put, BLOCK.mine, off + i)
    if (c?.at === 'work' && n < PIECES && off >= 1) rimAt(put, BLOCK.mine, 0, 0.05 - 0.016 * (th.n || 0)) // (the next one, still loose)
    if (!c?.tool) put('maul', BX - 0.1, BLOCK.top + 0.1, BZ + 0.1, 2.6)
  },
} }))
