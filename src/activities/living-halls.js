// The people of the Curia and the theatres of Marcellus and Pompey: see living.js, which takes these in. Pure, but for `things`.
// These are great buildings (great.js): their floor and walls come from there, their people stand in the building's own metres.
import { tools, SHOW, SONG } from '../people/routines.js'
import { great } from '../landmarks/great.js'
import { walkable } from '../city/world.js'
import { groundOf } from '../people/routines-lot.js'
import { D as CURIA, seats as BENCHES, tierTop, platformTop } from '../../tools/street/plan/curia.js'
import { T as ROUND, PLAYERS } from '../../tools/street/plan/marcellus.js'
import { PLAYERS as CAST } from '../../tools/street/plan/pompey.js'
const { clamp, ease, mix, wrap, hash, arms, seated, hand, from, stride, idle, handOf } = tools
const { sin, cos, abs, max, min, hypot, atan2, floor, round, sign, PI } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a, GREY = 0xb8b4aa
const man = (c, more) => ({ dress: 'tunic', c, ...more })
// The building's own floor, but only where Lucius can go too; out to `reach` metres from its middle.
const about = (id, reach) => ({
  base: () => great[id].base,
  ground() { const o = great[id], g = groundOf(o), c = cos(o.yaw), s = sin(o.yaw); return { reach, floor: (u, v) => max(0.02, g.floor(u, v) ?? 0), open: (u, v) => g.open(u, v) && walkable(round(o.x + u * c + v * s), round(o.z + v * c - u * s)) } },
})
const LIMBS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head']
const blend = (o, a, k) => { for (const l in a) o[l] = mix(o[l], a[l], k) } // towards the limbs named in a
const handTo = (o, side, p, S, k) => { const names = side > 0 ? ['armR', 'elbR', 'outR'] : ['armL', 'elbL', 'outL'], was = names.map((l) => o[l]); hand(o, side, p, S); names.forEach((l, i) => (o[l] = mix(was[i], o[l], k))) }
const pulse = (u, a, b, c, d) => ease((u - a) / (b - a)) * (1 - ease((u - c) / (d - c))) // up from a to b, down from c to d
const near1 = (v, to, by) => v + clamp(to - v, -by, by)

export const places = {}, routines = {}
const makers = []
export const things = (one, colours) => { for (const f of makers) f(one, colours) }

// ---- The Curia. Senators sit along both sides. One rises and speaks, another answers from over the way; then the man in the chair
// stands and shows the two sides with his arm, and who thinks otherwise than those he sits with gets up and goes across: that is the
// vote. When it is counted, all go back. No words, no names, and nothing says what it is about.
// The benches on both sides of these lanes are theirs (the building's own crowd leaves them: `vacant`, great-view.js).
export const FLOOR = CURIA.floor, SCRIBE = [-3.55, -0.9], PILE = [-2.92, -0.3]
const STEP = tierTop(0), HIGH = tierTop(1), BENCH = 4.45, STAND = 3.85, CHAIR = [-1.25, -11], LANES = [[-3.19, -1], [-2.33, 1], [0.53, -1], [1.39, -1], [2.26, 1], [3.12, 1], [3.98, -1]] // (z, and the side he sits on)
const KEEPERS = [[-6.48, -2.4], [-6.48, 1.8], [6.48, -3.1], [6.48, 1.0]] // on the second bench: they stay
const TURN = 8.5 // seconds a man speaks
const rise3 = (x) => mix(FLOOR, STEP, ease((abs(x) - 2.55) / 0.35))
const GESTURES = [ // the speaker's right hand (Quintilian 11.3)
  { armR: -1.25, elbR: -0.35, outR: 0.5, lean: 0.08 }, { armR: -0.75, elbR: -1.75, outR: -0.2, lean: 0.12 }, { armR: -1.9, elbR: -0.8, outR: 0.2, lean: -0.04 }, { armR: -0.15, elbR: -0.45, outR: 0.12, lean: 0.12 },
]
routines.divide = { // role: 'chair', 'stay' or none. g.guest: Lucius is at it; g.ready: he has the tablets; g.done: he has counted
  stay: [600, 900], group: 2, most: 14, works: true,
  start(g) {
    Object.assign(g, { phase: 'talk', u: 0, n: floor(g.seed), side: 1, guest: false, ready: false, done: false, him: null })
    g.men = g.places.map((q, i) => ({ i, role: q.role || 'cross', home: sign(q.x), z: q.z, x: q.x < 0 ? -STAND : STAND, up: 0, yaw: q.yaw, gait: 0, phase: 0, held: 0, over: false }))
    g.lanes = g.men.filter((m) => m.role === 'cross'); g.chair = g.men.find((m) => m.role === 'chair')
    routines.divide.round(g)
  },
  round(g) { // who speaks, and who goes over: all but one of those opposite, and one the other way
    const own = g.lanes.filter((m) => m.home === g.side), far = g.lanes.filter((m) => m.home !== g.side), pick = (l, k) => l[floor(hash(g.n * 1.7 + k) * l.length)]
    const firm = pick(far, 3), odd = pick(own, 5)
    for (const m of g.lanes) m.goes = m.home === g.side ? m === odd : m !== firm
    g.first = pick(own, 7); g.second = pick(far, 9)
  },
  go(g, phase) { g.phase = phase; g.u = 0 },
  join(g) { g.guest = true; g.ready = g.done = false; if (g.phase === 'count') g.u = 0; if (g.side < 0 && (g.phase === 'talk' || g.phase === 'back')) (g.side = 1), g.phase === 'talk' && routines.divide.round(g) }, // (they cross the way he goes)
  quit(g) { g.guest = g.ready = false },
  step(g, dt, him) {
    const R = routines.divide, { phase } = g
    g.u += dt; g.him = him
    const over = phase === 'cross' || phase === 'count', talk = phase === 'talk' && !g.guest, who = !talk ? null : g.u < TURN ? g.first : g.second, v = g.u % TURN
    g.speaker = who && v > 0.3 && v < TURN - 1.2 ? who : null
    let still = true
    for (const m of g.men) {
      m.gait = 0
      if (m.role === 'stay') continue
      if (m.role === 'chair') { const to = phase === 'call' || over ? 1 : 0; m.up = near1(m.up, to, dt / 1.1); if (m.up !== to) still = false; continue }
      const at = (over && m.goes ? -m.home : m.home) * STAND, far = abs(at - m.x) > 0.01, wait = 0.3 + 0.2 * m.i, sits = !far && m !== g.speaker
      const want = far ? sign(at - m.x) * (PI / 2) : -sign(m.x) * (PI / 2) // (over the floor, or facing it)
      if (far || !sits || m.up > 0) m.yaw += clamp(wrap(want - m.yaw), -3.6 * dt, 3.6 * dt)
      const faces = abs(wrap(want - m.yaw)) < 0.25
      if (far && g.u < wait && m.up < 1) { still = false; continue }
      m.up = near1(m.up, sits && faces ? 0 : 1, dt / 0.95)
      if (far && m.up === 1 && faces) { // over he goes; he lets Lucius by, but doesn't wait for ever
        const s = sign(at - m.x)
        if (him && (him.x - m.x) * s > 0 && (him.x - m.x) * s < 1 && abs(him.z - m.z) < 0.62 && (m.held += dt) < 3) { still = false; continue }
        m.x = near1(m.x, at, 1.45 * dt); m.gait = 1; m.phase += (1.45 * dt / 0.72) * PI
        if (abs(at - m.x) <= 0.01) (m.x = at), (m.held = 0)
      }
      if (far || (sits && m.up > 0)) still = false
    }
    if (phase === 'talk' && (g.guest ? still : g.u > 2 * TURN)) R.go(g, 'call')
    else if (phase === 'call' && g.u > 3.2 && (!g.guest || g.ready || g.u > 9)) R.go(g, 'cross')
    else if (phase === 'cross' && still) R.go(g, 'count')
    else if (phase === 'count' && g.u > 5 && (!g.guest || g.done || g.u > 20)) R.go(g, 'back')
    else if (phase === 'back' && still && g.u > 1) (g.n += 1), (g.side = g.guest || hash(g.n * 2.3) < 0.6 ? 1 : -1), R.round(g), R.go(g, 'talk')
  },
  pose(q, o, g) {
    const m = g.men[g.members.indexOf(q)], S = q.size, up = ease(m.up), chair = m.role === 'chair', t = q.t
    q.up = m.up
    o.yaw = m.yaw
    const A = { ...o }
    // on the bench
    seated(A); arms(A, -0.6, -0.8, 0.1); A.lean = 0.05 + 0.03 * sin(t * 0.5 + q.seed); A.head = 0.35 * sin(t * 0.3 + q.seed * 3)
    if (m.role === 'cross') A.X = sign(m.x) * BENCH, A.Z = m.z
    const s = g.speaker
    if (s && s !== m) { // he listens; nods, or no, no; or a hand goes up and falls again
      const kind = hash(g.n * 3.1 + m.i * 1.3 + (g.u > TURN ? 5 : 0)), k = pulse(g.u % TURN, 2.4 + kind * 2, 2.9 + kind * 2, 4.6 + kind * 2, 5.4 + kind * 2)
      A.head = clamp(wrap(atan2(s.x - A.X, s.z - A.Z) - A.yaw), -1.15, 1.15) * ease(g.u % TURN)
      if (kind < 0.3) A.head += 0.22 * sin(t * 5) * k
      else if (kind < 0.6) A.lean += 0.09 * abs(sin(t * 3.4)) * k
      else if (kind < 0.85) blend(A, { armR: -2.1 + 0.14 * sin(t * 4), elbR: -0.55, outR: 0.15, lean: 0.14 }, k)
    } else if (g.phase !== 'talk' && !chair) A.head = 0.55 * sin(t * 0.8 + q.seed)
    if (m.up <= 0) return void Object.assign(o, A)
    // on his feet, or on his way
    if (chair) (o.Z = CHAIR[1] + 0.72), (o.y = platformTop); else (o.X = m.x), (o.y = rise3(m.x))
    if (m.gait) { stride(o, m.phase, 0.85); o.elbL = -1.3; o.armL = -0.45; o.head = 0 } // (his left keeps the toga's fold)
    else {
      idle(q, o); o.armL = -0.45; o.elbL = -1.35; o.outL = 0.06; o.armR = 0; o.elbR = -0.15; o.outR = 0.08; o.head *= 0.4
      if (s === m) {
        const T = 1.9, v = g.u % TURN - 1.3, i = max(0, floor(v / T)), w = v - i * T, at = (n) => GESTURES[floor(hash(n * 2.3 + g.n + m.i) * GESTURES.length)], k = ease(v / 0.5) * (1 - ease((g.u % TURN - TURN + 1.9) / 0.6)), a = at(max(0, i - 1)), b = at(i), z = ease(w / 0.5), now = {}
        for (const l in b) now[l] = mix(a[l], b[l], i ? z : 1)
        now.armR += 0.13 * sin(g.u * 5.4) * z
        blend(o, now, k); o.head = 0.5 * sin(g.u * 0.9); o.yaw += 0.25 * sin(g.u * 0.6) * k
      }
      if (chair && (g.phase === 'call' || g.phase === 'cross')) { // this side, and that side. (he looks along +z: his right is -x)
        const u = g.phase === 'call' ? g.u : 3.2, one = pulse(u, 1, 1.5, 2.1, 2.5), two = pulse(u, 2.2, 2.7, 3.6, 4) + (g.phase === 'cross' ? pulse(g.u + 1, 0, 1, 2.2, 3) - 1 : 0)
        handTo(o, -g.side, from(o, 0.32, -g.side * 0.95, o.y + 1.5 * S, {}), S, clamp(one)); handTo(o, g.side, from(o, 0.32, g.side * 0.95, o.y + 1.5 * S, {}), S, clamp(two))
        o.head = 0.8 * (g.side * clamp(one) - g.side * clamp(two))
      } else if (chair && g.phase === 'count') o.head = 0.85 * sin(g.u * 1.2)
    }
    if (up < 1) { const bow = 0.55 * sin(PI * up); for (const l of [...LIMBS, 'X', 'Z', 'y']) o[l] = mix(A[l], o[l], up); o.lean += bow }
  },
  prop(q, o, put) {
    const S = q.size, y = o.y + 0.95 * S
    put('foldtoga', o.X, y, o.Z, o.yaw, o.lean, S)
    put(q.up > 0.5 ? 'hangtoga' : 'laptoga', o.X, y, o.Z, o.yaw, 0, S)
  },
  props(g, put) { put('scribestool', SCRIBE[0], STEP, SCRIBE[1], 0) },
}
const lane = ([z, s], i) => ({ id: 'curia-divide-' + (i + 2), x: s * BENCH, z, y: STEP + 0.44, yaw: (-s * PI) / 2, does: 'divide', with: 'curia-divide-1', stays: true, first: true, look: man(WOOL, i % 3 ? undefined : { hair: GREY }) })
places.curia = { ...about('curia', 19), list: () => [
  { id: 'curia-divide-1', x: CHAIR[0], z: CHAIR[1], y: platformTop + 0.66, yaw: 0, does: 'divide', role: 'chair', stays: true, first: true, look: man(WOOL, { hair: GREY }) },
  ...LANES.map(lane),
  ...KEEPERS.map(([x, z], i) => ({ id: 'curia-divide-' + (i + 9), x, z, y: HIGH + 0.44, yaw: (-sign(x) * PI) / 2, does: 'divide', role: 'stay', with: 'curia-divide-1', stays: true, look: man(WOOL, i % 2 ? { hair: GREY } : undefined) })),
  { id: 'curia-write-13', x: SCRIBE[0], z: SCRIBE[1], y: STEP + 0.5, yaw: PI / 2, does: 'write', stays: true, first: true, look: man(BLUE) },
] }
// Who of the building's own crowd stays away: from the two front benches along the lanes, the four places behind, the chair, and one who would stand in a lane.
great.curia.vacant = ({ x, y, z }) => (z > -3.75 && z < 4.55 && abs(x) < 4.9) || KEEPERS.some(([a, c]) => abs(x - a) < 0.6 && abs(z - c) < 0.95) || hypot(x - CHAIR[0], z - CHAIR[1]) < 0.7
makers.push((one, { W, PALE }) => { // a senator's toga, in three parts: the origin of each is at his hips
  const T = 0xfff6e2, D = 0xe6d8bb, P = 0x7d2350
  one('foldtoga', (m) => { // the fold from his right hip over the left shoulder, and the broad stripe of the tunic. It leans with him
    for (const s of [1, -1]) { m.quad([-0.36, -0.02, 0.1 * s], [-0.02, 0.02, 0.33 * s], [0.13, 0.32, 0.3 * s], [-0.3, 0.26, 0.17 * s], 0, 1, T); m.quad([-0.02, 0.02, 0.33 * s], [0.36, 0.1, 0.12 * s], [0.4, 0.48, 0.1 * s], [0.13, 0.32, 0.3 * s], 0, 0.93, D); m.quad([0.13, 0.32, 0.3 * s], [0.4, 0.48, 0.1 * s], [0.36, 0.62, 0], [0.12, 0.6, 0.12 * s], 0, 1, T) }
    m.quad([-0.07, 0.2, 0.32], [0.03, 0.2, 0.33], [0.03, 0.56, 0.17], [-0.06, 0.56, 0.17], 0, 1, P)
    m.quad([-0.36, -0.02, 0.11], [-0.02, 0.02, 0.34], [-0.02, 0.08, 0.34], [-0.35, 0.04, 0.13], 0, 1, P)
  })
  one('hangtoga', (m) => { m.lathe([[0.5, -0.8, 0, 0.9, T], [0.46, -0.35, 0, 1, T], [0.38, 0.06, 0, 1.02, T], [0.3, 0.14]], 9, { sz: 0.84 }); m.quad([0.4, 0.2, 0.2], [0.42, 0.2, -0.05], [0.44, -0.55, -0.05], [0.44, -0.55, 0.26], 0, 0.94, D) })
  one('laptoga', (m) => { // over his knees and down before his shins
    const w = 0.37
    m.quad([-w, 0.16, 0.05], [-w, 0.13, 0.62], [w, 0.13, 0.62], [w, 0.16, 0.05], 0, 1.02, T); m.quad([-w, 0.13, 0.62], [-w - 0.03, -0.45, 0.68], [w + 0.03, -0.45, 0.68], [w, 0.13, 0.62], 0, 0.94, T); m.quad([-0.05, 0.13, 0.63], [-0.1, -0.45, 0.69], [0.06, -0.45, 0.69], [0.04, 0.13, 0.63], 0, 0.86, D)
    for (const s of [-1, 1]) { m.quad([s * w, 0.16, -0.12], [s * w, 0.13, 0.62], [s * (w + 0.03), -0.45, 0.68], [s * w, -0.1, 0.0], 0, 0.86, D) }
  })
  one('scribestool', (m) => { m.box(0, 0.46, 0, 0.42, 0.07, 0.38, 0, 1, PALE); for (const x of [-0.16, 0.16]) for (const z of [-0.14, 0.14]) m.box(x, 0.21, z, 0.055, 0.43, 0.055, 0, 0.9, W) })
})

// ---- What both theatres need: a thing carved out of a baked piece (great-view.js), a bench before the stage, masks, two pipes.
// at: [[u, v, how low, how wide, how high], ...]: a triangle goes when all of it is in one of them and it doesn't lie flat on the floor.
export const takeOut = (at) => (m, pos, index) => {
  let n = 0
  for (const [u, v, low, wide, high = 2.9] of at) {
    const [a, y, b] = m.mid, k = m.unit
    let top = 0
    const inside = (i) => { const h = pos[i * 4 + 1] * k + y; top = max(top, h); return h > low - 0.02 && h < low + high && hypot(pos[i * 4] * k + a - u, pos[i * 4 + 2] * k + b - v) < wide }
    for (let i = 0; i < m.count; i += 3) if (((top = 0), index[i] !== index[i + 1]) && inside(index[i]) && inside(index[i + 1]) && inside(index[i + 2]) && top > low + 0.08) (index[i + 1] = index[i + 2] = index[i]), n++
  }
  return n
}
export const SEAT = 0.5 // how high the benches before the stages are
// A bench: its middle, the way who sits there looks; place(s): metres to their left of the middle.
const bench = (x, z, yaw) => ({ x, z, yaw, place: (s) => [+(x + s * cos(yaw)).toFixed(3), +(z - s * sin(yaw)).toFixed(3)] })
const maskAt = (put, kind, q, o) => { const p = from(o, 0.62 * q.size * sin(o.lean), 0, o.y + (0.95 + 0.62 * cos(o.lean)) * q.size, {}); put(kind, p.x, p.y, p.z, o.yaw + o.head, o.lean * 0.9, q.size) }
const pipes = (q, o, S, t, k) => { // the two pipes at his mouth, and his fingers on them
  for (const s of [1, -1]) handTo(o, s, from(o, 0.5, 0.13 * s, o.y + (1.44 + 0.02 * sin(t * 9 + s)) * S, {}), S, k)
  o.lean = 0.04 + 0.05 * sin(t * 1.7); o.hipL = -0.1 - 0.12 * abs(sin(t * 3.4)) * k; o.kneeL = 0.16 + 0.2 * abs(sin(t * 3.4)) * k; o.head = 0.18 * sin(t * 0.85)
}
const pipesAt = (put, q, o, k) => { const S = q.size, p = k > 0.5 ? from(o, 0.27, 0, o.y + 1.66 * S, {}) : from(o, 0.2, 0.36, o.y + 0.95 * S, {}); put('playpipes', p.x, p.y, p.z, o.yaw + o.head * (k > 0.5 ? 1 : 0), k > 0.5 ? 0.42 : 1.35, S) }
makers.push((one, { W, PALE, CREAM }) => {
  one('showbench', (m) => { m.box(0, 0.46, 0, 3, 0.08, 0.42, 0, 1, PALE); for (const x of [-1.25, 1.25]) m.box(x, 0.21, 0, 0.1, 0.42, 0.34, 0, 0.9, W); m.box(0, 0.2, 0, 2.5, 0.06, 0.05, 0, 0.85, W) })
  one('playpipes', (m) => { for (const s of [-1, 1]) { const a = s * 0.02, b = s * 0.2; m.quad([a - 0.022, 0.02, 0], [a + 0.022, 0.02, 0], [b + 0.032, 0.02, 0.72], [b - 0.032, 0.02, 0.72], 0, 1.1, CREAM); m.quad([a - 0.022, -0.02, 0], [a, 0.03, 0], [b, 0.045, 0.72], [b - 0.032, -0.03, 0.72], 0, 0.85, CREAM); m.quad([a, 0.03, 0], [a + 0.022, -0.02, 0], [b + 0.032, -0.03, 0.72], [b, 0.045, 0.72], 0, 0.7, CREAM); m.box(b * 0.62, 0, 0.44, 0.07, 0.07, 0.04, 0, 1, 0xb07a34) } })
})
// A mask, its lower edge at the origin: a face with brows, eyes, nose and a great open mouth, and the hair round it.
const maskOf = (skin, hair, { sad = false, beard = false, roll = 0.1 } = {}) => (m) => {
  const Z = 0.3, D = 0x24110d, w = 0.26
  m.quad([-0.17, -0.02, Z - 0.03], [0.17, -0.02, Z - 0.03], [w, 0.2, Z], [-w, 0.2, Z], 0, 0.96, skin); m.quad([-w, 0.2, Z], [w, 0.2, Z], [w - 0.02, 0.46, Z], [-w + 0.02, 0.46, Z], 0, 1.04, skin)
  for (const s of [-1, 1]) {
    m.quad([s * w, 0.2, Z], [s * 0.29, 0.18, 0.02], [s * 0.28, 0.46, 0.02], [s * (w - 0.02), 0.46, Z], 0, 0.85, skin); m.quad([s * 0.17, -0.02, Z - 0.03], [s * 0.24, 0, 0.02], [s * 0.29, 0.18, 0.02], [s * w, 0.2, Z], 0, 0.8, skin)
    m.quad([s * 0.06, 0.28, Z + 0.012], [s * 0.19, 0.27 - (sad ? 0.03 : 0), Z + 0.012], [s * 0.18, 0.35 - (sad ? 0.03 : 0), Z + 0.012], [s * 0.07, 0.36, Z + 0.012], 0, 1, D)
    m.quad([s * 0.04, 0.39 + (sad ? 0.03 : -0.02), Z + 0.03], [s * 0.22, 0.38 + (sad ? -0.03 : 0.05), Z + 0.03], [s * 0.21, 0.42 + (sad ? -0.03 : 0.05), Z + 0.015], [s * 0.05, 0.44 + (sad ? 0.03 : -0.02), Z + 0.015], 0, 1, hair)
    m.box(s * 0.29, 0.28, 0.02, 0.06, 0.42, 0.24, 0, 0.9, hair)
  }
  m.tri([-0.05, 0.2, Z + 0.01], [0.05, 0.2, Z + 0.01], [0, 0.23, Z + 0.12], 0, 0.8, skin); m.tri([-0.05, 0.2, Z + 0.01], [0, 0.23, Z + 0.12], [0, 0.37, Z + 0.02], 0, 0.95, skin); m.tri([0, 0.23, Z + 0.12], [0.05, 0.2, Z + 0.01], [0, 0.37, Z + 0.02], 0, 0.75, skin)
  sad ? m.quad([-0.14, 0.03, Z + 0.012], [0.14, 0.03, Z + 0.012], [0.07, 0.15, Z + 0.012], [-0.07, 0.15, Z + 0.012], 0, 1, D) : m.quad([-0.08, 0.02, Z + 0.012], [0.08, 0.02, Z + 0.012], [0.18, 0.16, Z + 0.012], [-0.18, 0.16, Z + 0.012], 0, 1, D)
  m.box(0, 0.5, 0.05, 0.6, roll, 0.52, 0, 1, hair); m.box(0, 0.32, -0.24, 0.52, 0.42, 0.1, 0, 0.85, hair)
  if (beard) m.quad([-0.17, 0.0, Z], [0.17, 0.0, Z], [0.07, -0.24, Z + 0.04], [-0.07, -0.24, Z + 0.04], 0, 1, hair), m.quad([-0.17, 0.0, Z], [-0.07, -0.24, Z + 0.04], [0, -0.18, Z - 0.1], [-0.2, 0.04, Z - 0.14], 0, 0.8, hair), m.quad([0.17, 0.0, Z], [0.2, 0.04, Z - 0.14], [0, -0.18, Z - 0.1], [0.07, -0.24, Z + 0.04], 0, 0.8, hair)
}

// ---- The Theatre of Marcellus. A comedy without words, for half a minute: the running slave has his master's purse, the angry old man is
// after him with a stick, round the altar; he hides behind the piper, creeps up behind the old man and does as he does; then he is
// caught, begs, and gives it back. They bow, and begin again (SHOW and SONG as in the smaller theatres: who sits there claps at the end).
const DECK = 1.19, ALTAR = [-12.6, 11.3], WAITS = [-16.2, 12.5]
export const SEATED = bench(-7.9, 2.0, atan2(ALTAR[0] + 7.9, ALTAR[1] - 2.2))
const RING = 1.5, about2 = (a) => [ALTAR[0] + RING * sin(a), ALTAR[1] + RING * cos(a)]
// The way of each: [second, x, z]; `ring` between two seconds: round the altar, from one angle to another.
const ways = (list) => { // sampled ten times a second: where he is, which way he goes, how fast, and how far he has come
  const n = SHOW * 10 + 1, w = { x: [], z: [], yaw: [], v: [], s: [0] }
  for (let i = 0; i < n; i++) {
    const t = i / 10; let k = 0
    while (k < list.length - 2 && t >= list[k + 1][0]) k++
    const a = list[k], b = list[k + 1], u = clamp((t - a[0]) / (b[0] - a[0]))
    if (b[3]) { const [p, q] = b[3], c = about2(p + (q - p) * (0.5 * u + 0.5 * ease(u))); w.x.push(c[0]); w.z.push(c[1]) } else { const e = ease(u); w.x.push(mix(a[1], b[1], e)); w.z.push(mix(a[2], b[2], e)) }
  }
  for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1), dx = w.x[b] - w.x[a], dz = w.z[b] - w.z[a], l = hypot(dx, dz); w.v.push(l / (b - a) * 10); w.yaw.push(l > 0.02 ? atan2(dx, dz) : i ? w.yaw[i - 1] : PI); if (i) w.s.push(w.s[i - 1] + hypot(w.x[i] - w.x[i - 1], w.z[i] - w.z[i - 1])) }
  return (t, p) => { const i = min(n - 2, floor(t * 10)), k = t * 10 - i; p.x = mix(w.x[i], w.x[i + 1], k); p.z = mix(w.z[i], w.z[i + 1], k); p.v = mix(w.v[i], w.v[i + 1], k); p.s = mix(w.s[i], w.s[i + 1], k); p.yaw = w.yaw[i] + wrap(w.yaw[i + 1] - w.yaw[i]) * k; return p }
}
const ring = (t, a, b) => [t, ...about2(b), [a, b]], A0 = 1.6, LAPS = 4 * PI
const CAUGHT = [-12.3, 9.5]
const WAY = {
  slave: ways([[0, -9.5, 11.2], [0.3, -9.5, 11.2], [1.9, ...about2(A0)], [3.6, ...about2(A0)], ring(11, A0, A0 + LAPS), [11.6, ...about2(A0)], ring(13.4, A0, A0 - 3.4), [14.8, WAITS[0] + 0.1, WAITS[1] + 0.85], [18.4, WAITS[0] + 0.1, WAITS[1] + 0.85], [19.1, -15, 12.7], [20, -14.5, 10.8], [21.6, CAUGHT[0] - 0.05, CAUGHT[1] + 1.05], [31, CAUGHT[0] - 0.05, CAUGHT[1] + 1.05], [34, -9.5, 11.2], [36, -9.5, 11.2]]),
  old: ways([[0, -9.4, 12.9], [1.7, -9.4, 12.9], [3.5, ...about2(A0 - 2.5)], ring(11.1, A0 - 2.5, A0 - 2.5 + LAPS - 0.4), [11.9, ...about2(A0 - 2.9)], ring(13.3, A0 - 2.9, A0 - 4.4), [15.4, CAUGHT[0], CAUGHT[1]], [32.2, CAUGHT[0], CAUGHT[1]], [35.6, -9.4, 12.9], [36, -9.4, 12.9]]),
}
const p1 = {}
routines.comedy = { // role: 'slave', 'old', 'piper'. They wait while Lucius stands in their way.
  stay: [600, 900], group: 2, most: 3,
  start(g) { g.halt = 0; g.him = null; g.t = 0 },
  step(g, dt, him) {
    const near = him && him.y === undefined && him.x > -18 && him.x < -8.4 && him.z > 8.6 && him.z < 14 && g.members.some((q) => hypot(q.x - him.x, q.z - him.z) < 1.35)
    g.him = him; g.halt = near1(g.halt, near ? 1 : 0, dt * 2.5); g.t -= dt * g.halt
  },
  pose(q, o, g) {
    const u = g.t % SHOW, S = q.size, t = g.t, role = q.place.role, bow = pulse(u, 29.1, 29.7, 30.2, 30.8)
    idle(q, o); o.head *= 0.3; o.armR = 0; o.elbR = -0.15; o.outR = 0.08
    q.kneels = 0
    if (role === 'piper') { const k = 1 - pulse(u, 28.6, 29, 30.9, 31.6); q.plays = k; pipes(q, o, S, t, k); o.head += 0.5 * pulse(u, 14.6, 15.4, 17.8, 18.6); blend(o, { lean: 0.75, head: 0 }, bow) } else {
      const w = WAY[role](u, p1), run = clamp(w.v / 2.4), going = clamp(w.v / 0.5), sneak = role === 'slave' ? pulse(u, 18.3, 18.7, 21.5, 21.9) : 0
      o.X = w.x; o.Z = w.z; o.yaw = w.yaw
      if (going > 0) { const legs = blankLegs(); stride(legs, (w.s / mix(0.7, 1.05, run)) * PI, mix(0.75, 1.3, run) * going); for (const l of ['hipR', 'hipL', 'kneeR', 'kneeL']) o[l] = legs[l]; blend(o, { armR: legs.armR, armL: legs.armL, elbR: -0.2 - 1.2 * run, elbL: -0.2 - 1.2 * run, lean: 0.06 + 0.2 * run }, going) }
      const turned = (yaw, k) => (o.yaw += wrap(yaw - o.yaw) * k), rival = WAY[role === 'old' ? 'slave' : 'old'](u, {}), toHim = atan2(rival.x - o.X, rival.z - o.Z), house = PI
      if (role === 'slave') {
        turned(toHim, pulse(u, 2, 2.3, 3.4, 3.8)); o.head += 0.9 * sin(u * 7) * pulse(u, 2, 2.4, 3.2, 3.6)
        if (u > 4 && u < 11) o.head = -0.75 * max(0, sin(u * 2.1)) // (over his shoulder)
        turned(toHim, pulse(u, 11, 11.2, 11.6, 11.8)); blend(o, { lean: 0.6, armL: -0.7, elbL: -0.5 }, pulse(u, 11, 11.2, 11.6, 11.8)) // out of breath
        const hide = pulse(u, 14.4, 14.9, 18, 18.5) // small behind the piper
        turned(house, hide); if (hide) { const c = { ...o }; o.hipR = o.hipL = -1.95; o.kneeR = o.kneeL = 2.25; for (const l of ['hipR', 'hipL', 'kneeR', 'kneeL']) o[l] = mix(c[l], o[l], hide); o.y -= 0.5 * hide; o.lean = mix(o.lean, 0.5, hide); o.head = 0.8 * sin(u * 2.6) * hide }
        if (sneak) blend(o, { lean: 0.42, armR: -1.2 + 0.25 * sin(u * 7), armL: -1.2 - 0.25 * sin(u * 7), elbR: -1.5, elbL: -1.5, outR: 0.1, outL: 0.1 }, sneak), (o.hipR *= 1.7), (o.hipL *= 1.7), (o.kneeR *= 1.6), (o.kneeL *= 1.6) // on tiptoe, high knees
        if (u > 21.4) turned(house, ease((u - 21.4) / 0.4) * (1 - ease((u - 31) / 0.3)))
        search(o, u - 0.35, pulse(u, 21.8, 22.2, 24, 24.2)) // as the old man does, a moment later
        const caught = ease((u - 24.3) / 0.25), hop = sin(PI * clamp((u - 24.25) / 0.4)); o.y += 0.28 * hop
        const knee = ease((u - 24.6) / 0.4) * (1 - ease((u - 28) / 0.5)); q.kneels = knee
        blend(o, { armR: -2.5, armL: -2.5, outR: 0.4, outL: 0.4, elbR: -0.3, elbL: -0.3 }, caught * (1 - ease((u - 24.7) / 0.3)))
        if (knee) { blend(o, { hipR: 0, hipL: 0, kneeR: 1.52, kneeL: 1.52, lean: 0.12 }, knee); o.y -= 0.42 * knee; const give = ease((u - 25.6) / 0.5); for (const s of [1, -1]) handTo(o, s, from(o, mix(0.42, 0.55, give), 0.07 * s, o.y + mix(1.32, 1.45, give) * S + 0.03 * sin(u * 17) * (1 - give), {}), S, knee * (1 - ease((u - 27.1) / 0.4))) }
      } else {
        const shake = max(pulse(u, 1.7, 2, 3.2, 3.6), pulse(u, 5, 5.3, 10.6, 11), pulse(u, 12, 12.2, 13, 13.4))
        blend(o, { armR: -2.3 + 0.4 * sin(u * 9), elbR: -0.5, outR: 0.15 }, shake)
        blend(o, { lean: 0.65, armL: -0.7, elbL: -0.5 }, pulse(u, 11, 11.3, 11.9, 12.1))
        if (u > 15) turned(house, ease((u - 15) / 0.5) * (1 - ease((u - 24) / 0.3)) + ease((u - 28.4) / 0.5) * (1 - ease((u - 31) / 0.3)))
        search(o, u, pulse(u, 15.4, 16, 23.6, 24))
        if (u > 24) turned(toHim, ease((u - 24) / 0.3) * (1 - ease((u - 28.4) / 0.5)))
        blend(o, { armR: -2.75 + 0.1 * sin(u * 11), elbR: -0.35, outR: 0.1, lean: -0.1 }, pulse(u, 24.2, 24.6, 26.1, 26.5)) // up goes the stick
        handTo(o, -1, from(o, 0.55, -0.02, o.y + 1.12 * S, {}), S, pulse(u, 26.2, 26.7, 27.1, 27.5)) // and he has his purse
        const laugh = pulse(u, 27.3, 27.6, 28.3, 28.7); blend(o, { armL: -0.5, elbL: -1.5, outL: -0.2, lean: -0.16 + 0.07 * sin(u * 16) }, laugh)
      }
      blend(o, { lean: 0.85, armR: -0.75, elbR: -1.5, outR: -0.3, head: 0 }, bow)
    }
    if (g.halt && g.him) { const k = ease(g.halt), a = wrap(atan2(g.him.x - o.X, g.him.z - o.Z) - o.yaw); o.head = mix(o.head, clamp(a, -1.2, 1.2), k) } // (well? He is standing in their play)
    o.y += 0; q.x = o.X; q.z = o.Z
  },
  prop(q, o, put, g = q.place.group) {
    const u = g.t % SHOW, S = q.size, role = q.place.role
    if (role === 'piper') return pipesAt(put, q, o, q.plays)
    maskAt(put, role === 'old' ? 'maskold' : 'maskslave', q, o)
    if (role === 'old') { const h = handOf(o, 1, S), up = o.armR < -1.6; const tip = from(o, up ? 0.25 : 0.75, 0.42, up ? h.y + 0.8 : o.y + 0.03, {}); const dx = tip.x - h.x, dz = tip.z - h.z; put('playstick', h.x, h.y, h.z, atan2(dx, dz), -atan2(tip.y - h.y, hypot(dx, dz)), 1) }
    if ((u < 26.9) === (role === 'slave')) { const h = handOf(o, role === 'old' ? -1 : 1, S); put('playpurse', h.x, h.y - 0.04, h.z, o.yaw) }
  },
  props(g, put) { put('playaltar', ALTAR[0], DECK, ALTAR[1]); put('showbench', SEATED.x, 0, SEATED.z, SEATED.yaw) },
}
const blankLegs = () => ({ hipR: 0, hipL: 0, kneeR: 0, kneeL: 0, armR: 0, armL: 0 })
// A hand over his eyes: this way, that way, and never behind him.
const search = (o, u, k) => { if (k > 0) blend(o, { armR: -1.95, elbR: -1.75, outR: -0.1, armL: 0.35, elbL: -0.9, outL: 0.35, lean: 0.16, head: 0.95 * sin(u * 1.5) }, k) }
const rowSeat = (k, a) => { const T = ROUND; const r = T.seats1.r + T.deep * k + 0.36, x = -r * sin(a), z = T.cz - r * cos(a), stage = atan2(ALTAR[0] - x, ALTAR[1] - z); return { x: +x.toFixed(2), z: +z.toFixed(2), y: +(T.seats1.y + T.rise * k).toFixed(2), yaw: +(a + wrap(stage - a) * 0.55).toFixed(2) } }
const onBench = (b, id, s, c, hears, more) => { const [x, z] = b.place(s); return { id, x, z, y: SEAT, yaw: b.yaw, does: 'sit', stays: true, hears, look: man(c, more), first: true } }
places.marcellus = { ...about('marcellus', 42), list: () => [
  { id: 'marcellus-comedy-1', x: ALTAR[0] + 1, z: ALTAR[1], y: DECK, yaw: PI, does: 'comedy', role: 'slave', stays: true, first: true, look: man(GOLD, { hair: 0xb5532a }) },
  { id: 'marcellus-comedy-2', x: ALTAR[0] - 1, z: ALTAR[1] + 0.5, y: DECK, yaw: PI, does: 'comedy', role: 'old', with: 'marcellus-comedy-1', stays: true, first: true, look: { dress: 'long', c: WOOL, hair: GREY } },
  { id: 'marcellus-comedy-3', x: WAITS[0], z: WAITS[1], y: DECK, yaw: PI - 0.35, does: 'comedy', role: 'piper', with: 'marcellus-comedy-1', stays: true, first: true, look: { dress: 'long', c: BLUE } },
  onBench(SEATED, 'marcellus-sit-4', 1.05, RED, 'marcellus-comedy-1'), onBench(SEATED, 'marcellus-sit-5', 0.02, GREEN, 'marcellus-comedy-1', { hair: GREY }),
  ...[[1, 0.5, GOLD], [1, 0.59, WINE], [2, 0.95, BLUE], [0, 0.3, WOOL], [1, -0.4, RUST], [3, 0.35, GREEN], [3, -0.2, RED], [2, 0.5, WOOL]].map(([k, a, c], i) => ({ id: 'marcellus-sit-' + (i + 6), ...rowSeat(k, a), does: 'sit', stays: true, hears: 'marcellus-comedy-1', look: man(c) })),
] }
great.marcellus.carve = ((out) => (name, m, pos, index) => (name === 'show' ? out(m, pos, index) : 0))(takeOut(PLAYERS.map(([X, Z]) => [-X, ROUND.cz - Z, DECK, 1.35])))
makers.push((one, { W, BRONZE, PALE }) => {
  one('maskslave', maskOf(0xc9713f, 0xb5432a, { roll: 0.16 })); one('maskold', maskOf(0xe0a070, 0xe9e3d6, { sad: true, beard: true }))
  one('playaltar', (m) => { m.lathe([[0.42, 0, 0, 0.9, 0xe9dcc0], [0.42, 0.12, 0, 1, 0xfff4dc], [0.33, 0.16, 0, 1, 0xe9dcc0], [0.33, 0.78, 0, 1.05, 0xfff4dc], [0.43, 0.84, 0, 1, 0xfff4dc], [0.43, 0.94, 0, 1.05, 0xe9dcc0], [0, 0.95]], 9); m.lathe([[0.36, 0.52, 0, 1, 0x6f8a45], [0.36, 0.62, 0, 1.1, 0x6f8a45], [0.32, 0.64]], 9) })
  one('playstick', (m) => { m.box(0, 0, 0.42, 0.045, 0.045, 1.0, 0, 1, W); m.box(0, 0.05, -0.12, 0.045, 0.14, 0.05, 0, 1, W) })
  one('playpurse', (m) => { m.lathe([[0, -0.13, 0, 0.8, 0x7a3a22], [0.1, -0.08, 0, 1, 0x8d4a2a], [0.09, 0.02, 0, 1, 0x8d4a2a], [0.03, 0.07, 0, 1, 0x8d4a2a], [0.07, 0.13]], 7); m.lathe([[0.045, 0.05, 0, 1, 0xe8a938], [0.045, 0.085, 0, 1, 0xe8a938], [0, 0.09]], 5) })
})

// ---- The Theatre of Pompey: a rehearsal. Four dance to the pipes, their master beats time with his staff; one turns the wrong way,
// all stop, the master shows him the turn, he does it after him, and then it goes as it should. Across the stage two learn a scene.
const front = (X, z) => [-40 - X, z], TIME = 0.62, BAR = 8 * TIME, WRONG = 2 // (X: from the stage line towards the seats; WRONG: which dancer)
const TROUPE = [[-33.2, -5.4], [-32.5, -7.5], [-33.2, -9.6], [-32.5, -11.7]], MASTER = [-34.5, -3.1], SHOWS = [-34.8, -7.2], HOUSE = -PI / 2
const STOP = 2 * BAR - 1.3 * TIME, AGAIN = 18.6
export const LOOKS = bench(...front(2.6, -6.2), atan2(-32.8 + 42.6, -8.4 + 6.2))
// One bar: a step to his left and back, a knee up on every beat, then once round with both arms up. b: the beat, 0 to 8; way: which way round.
const dance = (o, b, way, k) => {
  const side = ease(b / 1.6) * (1 - ease((b - 2) / 1.6)), round2 = ease((b - 4.2) / 3.2), lift = abs(sin(PI * b)), left = floor(b) % 2, high = ease((b - 3.7) / 0.5) * (1 - ease((b - 7.4) / 0.6)), A = {}
  for (const l of LIMBS) A[l] = 0
  A[left ? 'hipL' : 'hipR'] = -1.05 * lift; A[left ? 'kneeL' : 'kneeR'] = 1.25 * lift; A[left ? 'hipR' : 'hipL'] = 0.08
  const sway = sin((PI * b) / 2)
  A.armR = mix(-1.0 - 0.7 * sway, -2.7, high); A.armL = mix(-1.0 + 0.7 * sway, -2.7, high); A.elbR = A.elbL = -0.5; A.outR = mix(0.7, 0.25, high); A.outL = mix(0.7, 0.25, high); A.head = 0.4 * sway * (1 - high)
  o.X += 0.25 * side * k * sin(o.yaw + PI / 2); o.Z += 0.62 * side * k * cos(o.yaw + PI / 2); o.y += 0.09 * lift * k
  o.yaw += way * 2 * PI * round2 * (k > 0 ? 1 : 0)
  blend(o, A, k)
}
routines.troupe = { // role: 'dance' (n: which), 'master', 'piper'
  stay: [600, 900], group: 2, most: 6,
  start(g) { g.t = 0; g.halt = 0; g.him = null },
  step(g, dt, him) {
    const near = him && him.x > -36 && him.x < -28.8 && him.z > -16 && him.z < -2 && g.members.some((q) => hypot(q.x - him.x, q.z - him.z) < 1.2)
    g.him = him; g.halt = near1(g.halt, near ? 1 : 0, dt * 2.5); g.t -= dt * g.halt
  },
  pose(q, o, g) {
    const u = g.t % SHOW, S = q.size, role = q.place.role, bow = pulse(u, 29.2, 29.8, 30.3, 30.9), on = u < STOP ? ease(u / 0.4) * (1 - ease((u - STOP + 0.3) / 0.3)) : ease((u - AGAIN) / 0.4) * (1 - ease((u - AGAIN - 2 * BAR + 0.1) / 0.4))
    const b = ((u < STOP ? u : u - AGAIN) / TIME + 80) % 8, bar = floor((u < STOP ? u : u - AGAIN) / BAR)
    o.X = q.place.x; o.Z = q.place.z // (q.x, q.z: where he was a moment ago)
    idle(q, o); o.head *= 0.4; o.armR = 0; o.elbR = -0.15; o.outR = 0.08
    if (role === 'piper') { q.plays = 1 - pulse(u, STOP, STOP + 0.4, AGAIN - 0.7, AGAIN - 0.2) - pulse(u, 28.7, 29.1, 34, 34.6); pipes(q, o, S, g.t, q.plays) }
    else if (role === 'dance') {
      const n = q.place.n, wrong = n === WRONG, a = pulse(u, STOP - 0.1, STOP + 0.4, AGAIN - 0.8, AGAIN - 0.2)
      if (on > 0) dance(o, b, wrong && u < STOP && bar === 1 ? 1 : -1, on)
      if (u > STOP - 0.4 && u < STOP + 0.8) o.yaw = q.place.yaw + wrap(o.yaw - q.place.yaw) * (1 - ease((u - STOP) / 0.6)) // (they turn back to the house)
      const other = TROUPE[WRONG]
      if (wrong) {
        blend(o, { armR: -2.45, elbR: -2.1, outR: 0.1, lean: 0.16 }, pulse(u, STOP + 0.5, STOP + 0.9, 11.4, 11.9)) // a hand on his head
        if (u > 11 && u < AGAIN) { o.head = clamp(wrap(atan2(SHOWS[0] - o.X, SHOWS[1] - o.Z) - o.yaw), -1, 1) * pulse(u, 11, 11.5, 13.6, 14); const k = pulse(u, 13.9, 14.2, 17, 17.4); if (k > 0) dance(o, 4 + 4 * clamp((u - 14.1) / 2.9), -1, k) }
      } else {
        o.head += clamp(wrap(atan2(other[0] - o.X, other[1] - o.Z) - o.yaw), -1.1, 1.1) * a
        blend(o, n % 2 ? { armR: -0.35, armL: -0.35, elbR: -1.35, elbL: -1.35, outR: 0.42, outL: 0.42 } : { armR: -0.55, armL: -0.55, elbR: -1.75, elbL: -1.75, outR: -0.25, outL: -0.25 }, a) // hands on the hips, or arms folded
        blend(o, { armR: -1.2, armL: -1.2, elbR: -1.0, elbL: -1.0, outR: -0.2 + 0.12 * sin(u * 20), outL: -0.2 + 0.12 * sin(u * 20) }, pulse(u, 17, 17.2, 17.9, 18.2)) // he can do it: they clap
      }
      blend(o, { armR: -2.8, armL: -2.8, outR: 0.35, outL: 0.35 }, pulse(u, AGAIN + 2 * BAR, AGAIN + 2 * BAR + 0.3, 29, 29.4))
      blend(o, { lean: 0.8, armR: -0.7, armL: -0.7, elbR: -1.2, elbL: -1.2 }, bow)
    } else { // the master
      const there = ease((u - STOP - 0.9) / 2.5) * (1 - ease((u - 16.1) / 2.5)), v = pulse(u, STOP + 0.9, STOP + 1.3, STOP + 3, STOP + 3.4) + pulse(u, 16.1, 16.5, 18.2, 18.6), way = u < 15 ? 1 : -1, home = q.place.yaw
      o.X = mix(MASTER[0], SHOWS[0], there); o.Z = mix(MASTER[1], SHOWS[1], there)
      const looks = atan2(TROUPE[WRONG][0] - o.X, TROUPE[WRONG][1] - o.Z), walk = atan2((SHOWS[0] - MASTER[0]) * way, (SHOWS[1] - MASTER[1]) * way)
      o.yaw = home + wrap(looks - home) * there; o.yaw += wrap(walk - o.yaw) * v
      if (v > 0) { const l = blankLegs(); stride(l, (there * 4.8) / 0.72 * PI, 0.9 * v); for (const n of ['hipR', 'hipL', 'kneeR', 'kneeL']) o[n] = l[n] }
      const turn = pulse(u, 12.4, 12.7, 14.6, 14.9); if (u > 12.4 && u < 15) dance(o, 4 + 4 * clamp((u - 12.5) / 2.2), 1, turn) // so
      const cross2 = pulse(u, STOP + 0.1, STOP + 0.3, STOP + 1, STOP + 1.4); blend(o, { armL: -2.6, elbL: -0.2, outL: 0.2, lean: 0.12 }, cross2) // stop!
      o.head += 0.3 * sin(u * 9) * pulse(u, STOP + 1, STOP + 1.3, 11.6, 12) + 0.15 * sin(u * 3)
      const beat = abs(sin((PI * b) / 2 + 0.3)) ** 0.7; q.tap = 0.24 * beat * on + 0.3 * abs(sin((u - STOP) * 8)) * cross2; q.staff = 1 - turn
      handTo(o, 1, from(o, 0.36, 0.34, o.y + (1.16 + q.tap) * S, {}), S, 1 - turn)
      o.hipL -= 0.3 * beat * on; o.kneeL += 0.4 * beat * on
      blend(o, { armL: -0.9, elbL: -1.2, outL: 0.3 }, pulse(u, 28.6, 29, 31, 31.6)) // like that
    }
    if (g.halt && g.him) o.head = mix(o.head, clamp(wrap(atan2(g.him.x - o.X, g.him.z - o.Z) - o.yaw), -1.2, 1.2), ease(g.halt))
    q.x = o.X; q.z = o.Z
  },
  prop(q, o, put) {
    if (q.place.role === 'piper') return pipesAt(put, q, o, q.plays)
    if (q.place.role === 'master') { const h = handOf(o, 1, q.size); put('timestaff', h.x, h.y - 1.1, h.z, o.yaw, q.staff < 0.5 ? 0.2 : 0) }
  },
  props(g, put) { put('showbench', LOOKS.x, 0, LOOKS.z, LOOKS.yaw) },
}
// Two learn a scene: she plays it, mask on; he holds the scroll, follows with his finger, looks up, and now and then puts her right.
routines.playlines = {
  stay: [600, 900], group: 2, most: 2, works: true,
  pose(q, o, g) {
    const T = 13, u = g.t % T, S = q.size, stuck = pulse(u, 7.6, 8, 10.4, 10.9), n = floor(g.t / 2.4), w = ease((g.t % 2.4) / 0.6), now = {}
    idle(q, o); o.head *= 0.3; o.armR = 0; o.elbR = -0.15; o.outR = 0.08
    if (q.place.role === 'play') {
      const a = GESTURES[(n + 3) % 4], b = GESTURES[n % 4]; for (const l in a) now[l] = mix(a[l], b[l], w)
      blend(o, { ...now, armL: -1.2 - 0.5 * sin(g.t * 0.8), elbL: -0.5, outL: 0.5 }, 1 - stuck); o.X += 0.22 * sin(g.t * 0.7); o.yaw += 0.3 * sin(g.t * 0.5)
      const him = g.places[0].role === 'play' ? g.places[1] : g.places[0]
      o.yaw += wrap(atan2(him.x - o.X, him.z - o.Z) - o.yaw) * 0.8 * stuck; blend(o, { armR: -0.9, armL: -0.9, elbR: -1.0, elbL: -1.0, outR: 0.7, outL: 0.7, head: 0 }, stuck) // how does it go on?
    } else {
      o.lean = 0.12
      for (const s of [1, -1]) hand(o, s, from(o, 0.44, 0.17 * s, o.y + 1.2 * S, {}), S)
      handTo(o, 1, from(o, 0.5, 0.12 - 0.2 * ((g.t * 0.4) % 1), o.y + 1.3 * S, {}), S, 0.7 * (1 - stuck))
      const her = g.places[0].role === 'play' ? g.places[0] : g.places[1], a = clamp(wrap(atan2(her.x - o.X, her.z - o.Z) - o.yaw), -1.2, 1.2); o.head = a * max(stuck, pulse(u, 3, 3.4, 5, 5.4))
      blend(o, { armR: -1.4 + 0.16 * sin(u * 7), elbR: -0.6, outR: 0.3 }, stuck)
    }
  },
  prop(q, o, put) { if (q.place.role === 'play') return maskAt(put, 'masktragic', q, o); const p = from(o, 0.46, 0, o.y + 1.19 * q.size, {}); put('playscript', p.x, p.y, p.z, o.yaw, -0.5) },
}
const RED2 = 0xc4506a, SKY = 0x9fc7bd
places.theatre = { ...about('theatre', 100), list: () => [
  { id: 'theatre-troupe-1', x: MASTER[0], z: MASTER[1], y: DECK, yaw: atan2(-32.8 - MASTER[0], -8.5 - MASTER[1]), does: 'troupe', role: 'master', stays: true, first: true, look: { dress: 'long', c: WOOL, hair: GREY } },
  ...TROUPE.map(([x, z], n) => ({ id: 'theatre-troupe-' + (n + 2), x, z, y: DECK, yaw: HOUSE, does: 'troupe', role: 'dance', n, with: 'theatre-troupe-1', stays: true, first: true, look: man([RED2, GOLD, SKY, 0xe07a5a][n]) })),
  { id: 'theatre-troupe-6', x: -31.2, z: -14.2, y: DECK, yaw: HOUSE + 0.5, does: 'troupe', role: 'piper', with: 'theatre-troupe-1', stays: true, first: true, look: { dress: 'long', c: RED } },
  { id: 'theatre-playlines-7', x: -32.6, z: 5.0, y: DECK, yaw: HOUSE + 0.35, does: 'playlines', role: 'play', stays: true, first: true, look: { dress: 'long', c: 0x8c2f4a, hair: 0x5a2f1c } },
  { id: 'theatre-playlines-8', x: -31.8, z: 7.6, y: DECK, yaw: HOUSE - 0.5, does: 'playlines', role: 'read', with: 'theatre-playlines-7', stays: true, first: true, look: man(GREEN) },
  { id: 'theatre-argue-9', x: -31, z: 14.4, y: DECK, yaw: 0, does: 'argue', stays: true, with: 'theatre-argue-10', look: man(BLUE) },
  { id: 'theatre-argue-10', x: -31.5, z: 16.1, y: DECK, yaw: PI, does: 'argue', stays: true, with: 'theatre-argue-9', look: man(WINE) },
  onBench(LOOKS, 'theatre-sit-11', 1.05, GOLD, 'theatre-troupe-1'), onBench(LOOKS, 'theatre-sit-12', 0.02, WINE, 'theatre-troupe-1', { hair: GREY }),
] }
great.theatre.carve = ((out) => (name, m, pos, index) => (name === 'seats' ? out(m, pos, index) : 0))(takeOut(CAST.map(([who, X, z]) => [-40 - X, z, DECK, who === 'dancer' ? 1.25 : 1.15])))
// It is a rehearsal, no show: a few look on from the rows, the senators' chairs on the floor stand empty, and nobody sits where the lens looks over his shoulder.
great.theatre.ordinary = 0.12
great.theatre.vacant = ({ x, z }) => { const X = -40 - x, r = hypot(X, z); return X > -3 && (r < 13.6 || (r < 24 && z > -13 && z < 3)) }
makers.push((one, { W, PALE, CREAM }) => {
  one('masktragic', maskOf(0xf0cfa4, 0x5a2f1c, { sad: true, roll: 0.24 }))
  one('timestaff', (m) => { m.box(0, 0.85, 0, 0.05, 1.7, 0.05, 0, 1, W); m.box(0, 1.72, 0, 0.09, 0.09, 0.09, 0, 1, 0xb07a34) })
  one('playscript', (m) => { m.box(0, 0, 0, 0.3, 0.012, 0.24, 0, 1, CREAM); for (const s of [-1, 1]) { m.box(s * 0.17, 0.01, 0, 0.055, 0.055, 0.26, 0, 0.95, CREAM); m.box(s * 0.17, 0.01, 0, 0.025, 0.025, 0.36, 0, 1, W) } })
})
