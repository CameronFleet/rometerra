// The people of the Curia and the theatres of Marcellus and Pompey: see living.js, which takes these in. Pure, but for `things`.
// These are great buildings (great.js): their floor and walls come from there, their people stand in the building's own metres.
import { tools } from './routines.js'
import { great } from './great.js'
import { walkable } from './world.js'
import { groundOf } from './routines-lot.js'
import { D as CURIA, seats as BENCHES, tierTop, platformTop } from './tools/street/plan/curia.js'
const { clamp, ease, mix, wrap, hash, arms, seated, hand, from, stride, idle } = tools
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
      const at = (over && m.goes ? -m.home : m.home) * STAND, far = abs(at - m.x) > 0.01, wait = 0.3 + 0.34 * m.i, sits = !far && m !== g.speaker
      const want = far ? sign(at - m.x) * (PI / 2) : -sign(m.x) * (PI / 2) // (over the floor, or facing it)
      if (far || !sits || m.up > 0) m.yaw += clamp(wrap(want - m.yaw), -3.6 * dt, 3.6 * dt)
      const faces = abs(wrap(want - m.yaw)) < 0.25
      if (far && g.u < wait && m.up < 1) { still = false; continue }
      m.up = near1(m.up, sits && faces ? 0 : 1, dt / 0.95)
      if (far && m.up === 1 && faces) { // over he goes; he lets Lucius by, but doesn't wait for ever
        const s = sign(at - m.x)
        if (him && (him.x - m.x) * s > 0 && (him.x - m.x) * s < 1 && abs(him.z - m.z) < 0.62 && (m.held += dt) < 3) { still = false; continue }
        m.x = near1(m.x, at, 1.25 * dt); m.gait = 1; m.phase += (1.25 * dt / 0.72) * PI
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
