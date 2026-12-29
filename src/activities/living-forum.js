// The people of the Forum: the Rostra, the Basilica Julia, Castor and the spring of Juturna: see living.js, which takes these in. Pure, but for `things`.
// These are great buildings (great.js): their floor and walls come from there, their people stand in the building's own metres.
import { blank, tools } from '../people/routines.js'
import { great } from '../landmarks/great.js'
import { walkable } from '../city/world.js'
import { groundOf } from '../people/routines-lot.js'
const { clamp, ease, mix, wrap, hash, arms, crouch, hand, from, between3, stride, idle, handOf } = tools
const { sin, cos, abs, max, min, hypot, atan2, floor, round, PI } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, RUST = 0xb5623a
const man = (c, more) => ({ dress: 'tunic', c, ...more })
const SQUARE = 0.09 // the square's paving over the ground
// The building's own floor, but only where Lucius can go too; out to `reach` metres from its middle.
const about = (id, reach) => ({
  base: () => great[id].base,
  ground() { const o = great[id], g = groundOf(o), c = cos(o.yaw), s = sin(o.yaw); return { reach, floor: (u, v) => max(SQUARE, g.floor(u, v) ?? 0), open: (u, v) => g.open(u, v) && walkable(round(o.x + u * c + v * s), round(o.z + v * c - u * s)) } },
})
const LIMBS = ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'lean', 'head']
const blend = (o, a, k) => { for (const l in a) o[l] = mix(o[l], a[l], k) } // towards the limbs named in a

export const places = {}, routines = {}
const makers = []
export const things = (one, colours) => { for (const f of makers) f(one, colours) }

// ---- The Rostra. A man speaks at the rail, to the left of the gap (that is kept free: Lucius has business there), and those below
// answer him: they cheer, they boo, they turn to each other. No words, no names.
export const SPEAKER = [-2.9, 1.3], ROUND = 15, HEARD = 9.4 // seconds of one stretch, and when they answer
const LISTEN = [[-5.7, 6.0, GREEN], [-4.7, 7.6, RUST], [-3.2, 6.7, BLUE], [-3.5, 8.5, WOOL], [-6.4, 7.4, GOLD], [-5.6, 9.0, WINE], [-2.4, 5.8, GOLD], [0.3, 6.3, RED], [-0.7, 8.4, GREEN]]
const HANDS = [ // the speaker's right hand
  { armR: -1.25, elbR: -0.35, outR: 0.5, lean: 0.08 }, // held out over them, to the right
  { armR: -0.75, elbR: -1.75, outR: -0.2, lean: 0.12 }, // hollowed, before his breast
  { armR: -2.0, elbR: -0.8, outR: 0.2, lean: -0.05 }, // raised, he urges them on
  { armR: -1.45, elbR: -0.2, outR: 0.05, lean: 0.2 }, // the finger
  { armR: -0.15, elbR: -0.45, outR: 0.12, lean: 0.16 }, // his hand on his thigh
]
export const answerOf = (k, seed) => { const v = hash(k * 1.7 + seed); return v < 0.45 ? 'cheer' : v < 0.7 ? 'boo' : 'murmur' }
routines.contio = { // place.role: 'speak' or none. stir(g, kind, x, z): Lucius cheers or boos there; call it as long as he does
  stay: [600, 900], group: 3, most: 12, works: true,
  start(g) { g.q = 0; g.n = 0; g.stir = null; g.him = null },
  stir(g, kind, x, z) { if (g.stir?.kind === kind && g.stir.off === undefined) g.stir.for = 0.4; else g.stir = { kind, x, z, t: 0, for: 0.4 } },
  step(g, dt, him) {
    g.him = him; g.q += dt
    if (g.q >= ROUND) (g.q -= ROUND), g.n++
    const s = g.stir
    if (!s) return
    s.t += dt; s.for -= dt
    if (s.for <= 0) s.off = (s.off || 0) + dt
    if (s.off > 2.2) g.stir = null
  },
  answer(q, g) { // what he does now, and how much
    const s = g.stir
    if (s) {
      const d = hypot(q.x - s.x, q.z - s.z), k = ease((s.t - 0.35 - 0.24 * d) / 0.5) * (1 - ease(((s.off || 0) - 0.12 * d) / 0.9))
      const other = q.place.role !== 'speak' && hash(q.i * 3.1 + g.seed) > 0.75 // (there is always one who thinks otherwise, and tells him so)
      return { kind: other ? 'cross' : s.kind, k }
    }
    const late = 0.5 * hash(q.i + g.n)
    return { kind: answerOf(g.n, g.seed), k: ease((g.q - HEARD - late) / 0.6) * (1 - ease((g.q - 13 + late) / 0.8)) }
  },
  pose(q, o, g) {
    const { kind, k } = routines.contio.answer(q, g), t = q.t, S = q.size
    if (q.place.role === 'speak') {
      const T = 2.35, n = floor(g.q / T), u = g.q % T, at = (i) => HANDS[floor(hash((i + g.n * 7) * 2.3 + g.seed) * HANDS.length)], a = at(max(0, n - 1)), b = at(n), m = n ? ease(u / 0.55) : 1, beat = sin(g.q * 5.2) * ease(u) * (1 - ease((u - 1.7) / 0.5))
      idle(q, o)
      o.armL = -0.45; o.elbL = -1.35; o.outL = 0.06 // (the left holds the toga's fold)
      for (const l of ['armR', 'elbR', 'outR', 'lean']) o[l] = mix(a[l], b[l], m)
      o.armR += 0.13 * beat; o.lean += 0.03 * beat
      o.yaw += 0.42 * sin(g.q * 0.42 + g.n); o.head = 0.3 * sin(g.q * 0.9 + 1); o.hipR = -0.1 - 0.06 * beat; o.kneeR = 0.12; o.hipL = 0.06
      const quiet = { armR: -2.35, elbR: -0.25, outR: 0.22, lean: -0.06 }, open = { armR: -0.95, elbR: -0.55, outR: 0.7, lean: 0.05 }
      if (kind === 'boo') blend(o, { ...quiet, armR: -2.35 + 0.12 * sin(t * 5), head: 0.4 * sin(t * 2.4) }, k)
      else if (kind === 'cheer') blend(o, { ...open, armR: -0.95 + 0.05 * sin(t * 2) }, k)
      if (!g.stir) blend(o, quiet, ease((g.q - 12.6) / 0.6) * (1 - ease((g.q - 14.3) / 0.6))) // (hush)
      return
    }
    idle(q, o)
    o.yaw = atan2(SPEAKER[0] - o.X, SPEAKER[1] - o.Z); o.head *= 0.35; o.lean = -0.05
    if (q.seed % 1 > 0.6) (o.armR = o.armL = -0.55), (o.elbR = o.elbL = -1.75), (o.outR = o.outL = -0.25) // arms folded
    if (k <= 0) return
    const b = sin(t * 7.5 + q.seed * 5)
    if (kind === 'cheer') {
      if (q.seed % 1 < 0.45) { // both arms up, and off the ground
        blend(o, { armR: -2.75 + 0.22 * b, armL: -2.75 - 0.22 * b, elbR: -0.35, elbL: -0.35, outR: 0.28, outL: 0.28, lean: -0.1, hipR: -0.12, hipL: -0.12, kneeR: 0.22, kneeL: 0.22 }, k)
        o.y += 0.09 * k * abs(sin(t * 5 + q.seed * 3))
      } else { // he claps over his head
        const w = 0.03 + 0.17 * abs(sin(t * 9 + q.seed)), A = { ...o }
        o.lean = -0.04; for (const s of [1, -1]) hand(o, s, from(o, 0.3, s * w, o.y + 1.68 * S, {}), S)
        for (const l of LIMBS) o[l] = mix(A[l], o[l], k)
      }
    } else if (kind === 'boo') { // a fist, and a hand at his mouth
      blend(o, { armR: -2.05 + 0.38 * b, elbR: -0.75, outR: 0.12, armL: -1.75, elbL: -2.05, outL: -0.28, lean: 0.14, hipL: -0.3, kneeL: 0.2 }, k)
    } else if (kind === 'cross') { // he turns to Lucius and waves it away
      const to = clamp(wrap(atan2(g.stir.x - o.X, g.stir.z - o.Z) - o.yaw), -1.9, 1.9)
      o.yaw += to * k * 0.85
      blend(o, { armR: -1.35 + 0.3 * sin(t * 6), elbR: -0.55, outR: 0.25 + 0.3 * sin(t * 6 + 1.2), armL: 0, elbL: -0.15, outL: 0.1, lean: 0.12, head: 0.3 * sin(t * 5) }, k)
    } else { // to his neighbour
      const side = q.i % 2 ? 1 : -1
      o.yaw += 0.5 * side * k
      blend(o, { head: 0.75 * side, armR: -0.85 + 0.12 * b, elbR: -1.05, outR: 0.3, armL: 0, elbL: -0.15, outL: 0.1 }, k)
    }
    if (g.stir && kind !== 'cross' && hypot(q.x - g.stir.x, q.z - g.stir.z) < 2.2) o.head = clamp(wrap(atan2(g.stir.x - o.X, g.stir.z - o.Z) - o.yaw), -1.2, 1.2) * ease(g.stir.t * 3) * (1 - ease((g.stir.t - 1.3) / 0.6)) // (a look at him first)
  },
  prop(q, o, put) { if (q.place.role === 'speak') put('toga', o.X, o.y + 0.95 * q.size, o.Z, o.yaw, o.lean * 0.6, q.size) },
}
places.rostra = { ...about('rostra', 13), list: () => [
  { id: 'rostra-contio-1', x: SPEAKER[0], z: SPEAKER[1], y: great.rostra.base + 2.925, yaw: 0, does: 'contio', role: 'speak', stays: true, first: true, look: man(WOOL, { hair: 0x8f8a84 }) },
  ...LISTEN.map(([x, z, c], i) => ({ id: 'rostra-contio-' + (i + 2), x, z, y: SQUARE, yaw: PI, does: 'contio', with: 'rostra-contio-1', stays: true, first: i < 4 || i === 6, look: man(c) })),
] }
makers.push((one) => { // a toga over the tunic: the skirt of it, the fold over his left shoulder and the end over his arm. Its origin: his hips
  const T = 0xfff4dc, D = 0xe6d6b4
  one('toga', (m) => {
    m.lathe([[0.5, -0.8, 0, 0.9, T], [0.46, -0.35, 0, 1, T], [0.38, 0.06, 0, 1.02, T], [0.3, 0.14]], 9, { sz: 0.84 })
    for (const s of [1, -1]) { m.quad([-0.36, -0.02, 0.1 * s], [-0.02, 0.02, 0.33 * s], [0.13, 0.32, 0.3 * s], [-0.3, 0.26, 0.17 * s], 0, 1, T); m.quad([-0.02, 0.02, 0.33 * s], [0.36, 0.1, 0.12 * s], [0.4, 0.48, 0.1 * s], [0.13, 0.32, 0.3 * s], 0, 0.93, D); m.quad([0.13, 0.32, 0.3 * s], [0.4, 0.48, 0.1 * s], [0.36, 0.62, 0], [0.12, 0.6, 0.12 * s], 0, 1, T) }
    m.quad([0.24, 0.24, 0.16], [0.4, 0.24, 0.16], [0.4, 0.22, 0.52], [0.24, 0.22, 0.52], 0, 1, T); m.quad([0.41, 0.24, 0.14], [0.41, 0.22, 0.52], [0.41, -0.5, 0.46], [0.41, -0.55, 0.16], 0, 0.94, D); m.quad([0.24, 0.22, 0.53], [0.41, 0.22, 0.53], [0.41, -0.5, 0.47], [0.27, -0.46, 0.47], 0, 1, T)
  })
})

// ---- The Basilica Julia. In the green court, the emptiest of the four, two men plead by turns before those on the platform (seated in
// the building's own crowd, julia.js), and scribes take it down. In the end aisle two squat over the board of squares scratched there.
const COURT = 6.84, HALL = 1.625, AISLE = 1.1375, TURN = 9.5
routines.plead = {
  stay: [600, 900], group: 2, most: 2, works: true,
  start(g) { g.q = 0 },
  step(g, dt) { g.q += dt },
  pose(q, o, g) {
    const me = g.members.indexOf(q), n = floor(g.q / TURN), u = g.q % TURN, other = g.places[1 - me], judge = atan2(COURT - o.X, -3.8 - o.Z), rival = atan2(other.x - o.X, other.z - o.Z)
    const mine = n % 2 === me, k = mine ? ease(u / 0.8) * (1 - ease((u - TURN + 0.7) / 0.7)) : 0, side = ease(sin(g.q * 0.55 + me * 2) * 3 - 0.8)
    idle(q, o)
    o.yaw = judge + wrap(rival - judge) * (mine ? 0.85 * side * k : 0.45 + 0.4 * side)
    const T = 1.9, i = floor(u / T), v = u % T, at = (j) => HANDS[floor(hash(j * 2.9 + n + g.seed) * HANDS.length)], a = at(max(0, i - 1)), b = at(i), m = i ? ease(v / 0.45) : 1
    if (mine) {
      const now = {}; for (const l of ['armR', 'elbR', 'outR', 'lean']) now[l] = mix(a[l], b[l], m)
      now.armR += 0.14 * sin(g.q * 6) * ease(v)
      blend(o, { ...now, armL: -0.45, elbL: -1.35, outL: 0.06, hipR: -0.14, kneeR: 0.14, hipL: 0.06, head: 0.25 * sin(g.q * 1.1) }, k)
    } else { // he listens: no, no; and near the end up goes his finger
      const no = ease(sin(g.q * 0.9 + me) * 3 - 1.4), up = ease((u - TURN + 2.4) / 0.4) * (1 - ease((u - TURN + 0.4) / 0.4))
      blend(o, { armR: -0.55, armL: -0.55, elbR: -1.75, elbL: -1.75, outR: -0.25, outL: -0.25 }, ease((u - 0.8) / 0.6) * (1 - ease((u - TURN + 2.6) / 0.4)))
      o.head = 0.32 * sin(g.q * 5.5) * no; blend(o, { armR: -2.2, elbR: -0.7, outR: 0.15, lean: 0.12 }, up)
    }
  },
  prop(q, o, put) { put('toga', o.X, o.y + 0.95 * q.size, o.Z, o.yaw, o.lean * 0.6, q.size) },
  props(g, put) { put('scribeseat', SCRIBE[0], HALL, SCRIBE[1], SCRIBE[2]) },
}
const SCRIBE = [COURT - 1.85, -1.45, 0.75]

// The board: eight by eight, a hand's breadth to a square. White has the half towards the square, red a quarter at the other side, and
// each moves one stone one step by turns. (The rules are lost; more than this is not shown.) join(g): from now on Lucius moves for red.
export const BOARD = [-27.9, 3.5], STEP = 0.12, MOVE = 5.4
const taken = new Set(['4,5', '5,5', '1,4', '2,4', '6,1', '6,2']) // (the counters that lie in the marble's own picture, julia.js)
const field = (i, j, p = {}) => { p.x = BOARD[0] - 0.42 + STEP * i; p.z = BOARD[1] - 0.42 + STEP * j; p.y = AISLE + 0.03; return p }
const D1 = {}, D2 = {}
routines.latro = {
  stay: [600, 900], group: 2, most: 2, works: true,
  start(g) { g.q = 0; g.n = 0; g.guest = false; g.men = [[0, 1, 5], [0, 3, 4], [0, 4, 6], [0, 6, 5], [0, 7, 6], [1, 4, 2], [1, 5, 3], [1, 7, 1], [1, 5, 0]].map(([side, i, j]) => ({ side, i, j })); routines.latro.choose(g) },
  choose(g) {
    const side = g.n % 2, can = []
    for (const m of g.men) if (m.side === side && m !== g.last?.[side]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = m.i + a, j = m.j + b
      if (i < (side ? 4 : 0) || i > 7 || j < (side ? 0 : 4) || j > (side ? 3 : 7) || taken.has(i + ',' + j) || g.men.some((o) => o.i === i && o.j === j)) continue
      can.push({ m, i, j })
    }
    g.move = can[floor(hash(g.n * 1.9 + g.seed) * can.length)] || null
    ;(g.last ||= [])[side] = g.move?.m
  },
  step(g, dt) {
    g.q += dt
    if (g.q < MOVE) return
    if (g.move) (g.move.m.i = g.move.i), (g.move.m.j = g.move.j)
    g.q -= MOVE; g.n++; routines.latro.choose(g)
  },
  // Where the hand of whoever is to move goes, and how far it is on its way there (k).
  aim(g, p = {}) {
    const { m, i, j } = g.move, go = ease((g.q - 2.5) / 0.7); field(m.i, m.j, D1); field(i, j, D2)
    between3(D1, D2, go, p); p.y += 0.05 * sin(PI * go)
    p.k = ease((g.q - 1.5) / 0.7) * (1 - ease((g.q - 3.4) / 0.7))
    return p
  },
  pose(q, o, g) {
    const me = g.members.indexOf(q), mine = g.move && g.n % 2 === me && !(me && g.guest), S = q.size
    crouch(o, 1); o.lean = 0.5; arms(o, -0.75, -1.15, 0.1)
    o.head = 0.18 * sin(q.t * 0.7 + q.seed)
    if (me && g.guest) { arms(o, -0.55, -1.75, -0.2); o.lean = 0.3; o.head = 0.5 + 0.12 * sin(q.t); return } // (he has made room, and watches Lucius)
    if (mine) {
      const p = routines.latro.aim(g, {}), A = { ...o }, d = (p.x - o.X) * sin(o.yaw) + (p.z - o.Z) * cos(o.yaw)
      o.X += 0.7 * (p.x + 0.2 * cos(o.yaw) - o.X) * p.k // (he shifts over on his heels: the stone is before his right hand)
      o.lean = mix(0.95, 1.35, clamp((d - 0.4) / 0.4)); hand(o, 1, { x: p.x, y: p.y + 0.05, z: p.z }, S)
      for (const l of ['armR', 'elbR', 'outR', 'lean']) o[l] = mix(A[l], o[l], p.k)
      blend(o, { armR: -1.5, elbR: -2.15, outR: -0.25 }, ease((g.q - 0.2) / 0.5) * (1 - ease((g.q - 1.3) / 0.5))) // (a hand at his chin)
    } else if (g.q > 3.9) blend(o, { head: 0.35 * sin(q.t * 6) }, ease((g.q - 3.9) / 0.3) * (1 - ease((g.q - 4.9) / 0.4))) // he sees what that means
  },
  props(g, put) {
    for (const m of g.men) { if (m === g.move?.m) continue; const p = field(m.i, m.j, D1); put(m.side ? 'redman' : 'whiteman', p.x, AISLE + 0.012, p.z) }
    if (g.move) { const p = routines.latro.aim(g, {}); put(g.move.m.side ? 'redman' : 'whiteman', p.x, p.y - 0.018, p.z) }
  },
}
places.works = { ...about('works', 34), list: () => [
  { id: 'works-plead-1', x: COURT - 1.2, z: -0.35, y: HALL, yaw: PI, does: 'plead', stays: true, first: true, look: man(WOOL) },
  { id: 'works-plead-2', x: COURT + 1.3, z: -0.2, y: HALL, yaw: PI, does: 'plead', with: 'works-plead-1', stays: true, first: true, look: man(WINE) },
  { id: 'works-write-3', x: SCRIBE[0], z: SCRIBE[1], y: HALL + 0.5, yaw: SCRIBE[2], does: 'write', stays: true, first: true, look: man(BLUE) },
  { id: 'works-write-4', x: COURT + 1.95, z: 0.95, y: HALL, yaw: -2.3, does: 'write', stays: true, stands: true, look: man(GREEN) },
  { id: 'works-latro-5', x: BOARD[0] - 0.05, z: BOARD[1] + 0.86, y: AISLE, yaw: PI, does: 'latro', stays: true, first: true, look: man(GOLD) },
  { id: 'works-latro-6', x: BOARD[0] + 0.2, z: BOARD[1] - 0.86, y: AISLE, yaw: 0, does: 'latro', with: 'works-latro-5', stays: true, first: true, look: man(RUST) },
  { id: 'works-carry-7', x: -4.4, z: 6.7, y: HALL, yaw: PI / 2, does: 'carry', load: 'basket', path: [[-4.4, 6.7], [5.6, 6.7]], look: man(RED) },
] }
makers.push((one, { W, PALE }) => {
  one('whiteman', (m) => m.lathe([[0.042, 0, 0, 0.85, 0xfff6e0], [0.042, 0.022, 0, 1, 0xfff6e0], [0.02, 0.036, 0, 1.05, 0xfff6e0], [0, 0.037]], 7))
  one('redman', (m) => m.lathe([[0.042, 0, 0, 0.85, 0x9a2f30], [0.042, 0.022, 0, 1, 0x9a2f30], [0.02, 0.036, 0, 1.1, 0x9a2f30], [0, 0.037]], 7))
  one('scribeseat', (m) => { m.box(0, 0.46, 0, 0.42, 0.07, 0.38, 0, 1, PALE); for (const x of [-0.16, 0.16]) for (const z of [-0.14, 0.14]) m.box(x, 0.21, z, 0.055, 0.43, 0.055, 0, 0.9, W) })
})

// ---- The spring of Juturna. One woman dips a jug over the kerb and fills the big pot beside her; another comes and goes with a pot on
// her head. The place at the edge that the city's own map leads to, 1.2 m left of the middle, stays free.
export const KERB = -3.4, DIP = -2.4 // how near they stand to the kerb, and where the water is dipped
const JUG = 0.8, GRIP = 0.3, STORE = [0.8, -3.75], HOME = [-6.9, -9.0]
// Along a list of [second, point, tilt]: where the pot's foot is at second u, and how far it is tipped.
const along3 = (keys, u, p) => { let i = 0; while (i < keys.length - 2 && u >= keys[i + 1][0]) i++; const [t0, a, r] = keys[i], [t1, b, s] = keys[i + 1], k = ease((u - t0) / (t1 - t0)); between3(a, b, k, p); p.tilt = mix(r, s, k); return p }
const V = (x, y, z) => ({ x, y, z })
const holdPot = (o, p, S, wide = 0.17, sides = [1, -1]) => { for (const s of sides) hand(o, s, { x: p.x - s * wide * cos(o.yaw), y: p.y + GRIP * JUG, z: p.z + s * wide * sin(o.yaw) }, S) }
routines.draw = {
  stay: [600, 900], works: true, T: 15.5,
  aim(q) {
    const { x } = q.place, A = V(x + 0.1, 0.57, -2.86), B = V(x, 0.2, DIP), D = V(STORE[0] - 0.06, 0.82, STORE[1] + 0.3)
    const u = q.t % 15.5, p = along3([[0.6, A, 0], [1.7, V(x, 0.62, -2.5), 0.3], [2.4, B, 0.7], [3.4, B, 0], [4.7, V(x, 0.98, -2.95), 0], [6.1, D, 0], [7, D, -1.5], [8.2, D, -1.5], [8.9, D, 0], [10.4, A, 0]], u, {})
    p.u = u; p.k = ease(u / 0.6) * (1 - ease((u - 10.4) / 0.6)); p.low = ease((u - 0.7) / 1.4) * (1 - ease((u - 3.3) / 1.3)); p.turn = ease((u - 4.6) / 1.3) * (1 - ease((u - 8.9) / 1.3))
    return p
  },
  pose(q, o) {
    const p = routines.draw.aim(q), S = q.size
    idle(q, o)
    o.yaw = q.place.yaw + 1.75 * p.turn
    const A = { ...o }
    o.lean = 0.16 + 0.85 * p.low; o.y -= 0.24 * p.low; o.hipR = o.hipL = -0.75 * p.low; o.kneeR = o.kneeL = 1.15 * p.low; o.head = 0
    holdPot(o, p, S)
    for (const l of ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL', 'lean', 'head']) o[l] = mix(A[l], o[l], p.k)
    blend(o, { armR: -2.15, elbR: -1.95, outR: -0.2, lean: -0.08 }, ease((p.u - 11.3) / 0.6) * (1 - ease((p.u - 13) / 0.6))) // the back of her hand over her brow
  },
  prop(q, o, put) {
    const p = routines.draw.aim(q)
    put('waterpot', STORE[0], SQUARE, STORE[1], 0.4, 0, 1.25); put('waterpot', HOME[0], SQUARE, HOME[1], 1, 0, 1.25) // (and the other woman's)
    put('waterpot', p.x, p.y, p.z, p.turn ? 1.75 * p.turn : 0, p.tilt < 0 ? -p.tilt : p.tilt, JUG)
    if (p.tilt < -1.1) put('trickle', STORE[0], 0.72, STORE[1], 0)
  },
}
// To and fro with one pot: dipped at the spring, on her head to the big pot, tipped out there, and back under her arm.
routines.fetch = {
  stay: [30, 90], stand: true, keeps: true, rest: 9.6, pace: 0.85,
  aim(q, o) {
    const S = q.size, spring = q.z > -6.4, u = q.going || !q.settled ? -1 : q.t, hip = from(o, 0.08, -0.42, o.y + 0.82 * S, {}), head = from(o, 0, 0, o.y + 2.03 * S, {}), high = from(o, 0.42, 0, o.y + 1.62 * S, {}), mid = from(o, 0.5, 0, o.y + 0.95 * S, {})
    let p
    if (u < 0) p = { ...(q.full ? head : hip), tilt: 0 }
    else if (spring) p = along3([[0.5, q.full ? head : hip, 0], [1.4, mid, 0], [2.4, V(o.X, 0.2, DIP), 0.7], [3.4, V(o.X, 0.2, DIP), 0], [4.7, mid, 0], [5.5, high, 0], [6.4, head, 0]], u, {}), (q.full = u > 5)
    else p = along3([[0.6, head, 0], [1.5, high, 0], [2.6, V(HOME[0], 0.8, HOME[1] - 0.28), 0], [3.4, V(HOME[0], 0.8, HOME[1] - 0.28), 1.5], [4.8, V(HOME[0], 0.8, HOME[1] - 0.28), 1.5], [5.6, mid, 0], [6.6, hip, 0]], u, {}), (q.full = u < 4)
    p.u = u; p.spring = spring; p.low = spring && u > 0 ? ease((u - 1.2) / 1.2) * (1 - ease((u - 3.4) / 1.2)) : 0
    p.both = u < 0 ? 0 : ease((u - 0.5) / 0.6) * (1 - ease((u - (spring ? 6.6 : 5.9)) / 0.6))
    return p
  },
  stepTo(q, o) { // up to the kerb, or to the big pot, and back
    const u = q.going || !q.settled ? 0 : q.t, k = ease(u / 1.2) * (1 - ease((u - 7) / 1.3)), spring = q.z > -6.4
    const yaw = spring ? 0 : atan2(HOME[0] - q.x, HOME[1] - q.z), far = spring ? KERB - q.z : hypot(HOME[0] - q.x, HOME[1] - q.z) - 0.62
    o.yaw += wrap(yaw - o.yaw) * ease(u / 0.8) * (u ? 1 : 0)
    o.X += far * k * (spring ? 0 : sin(yaw)); o.Z += far * k * (spring ? 1 : cos(yaw))
    if (u && ((u < 1.2) || (u > 7 && u < 8.3))) stride(o, u * 5, 0.5)
  },
  pose(q, o) {
    routines.fetch.stepTo(q, o)
    const p = routines.fetch.aim(q, { ...o }), S = q.size, legs = { hipR: o.hipR, hipL: o.hipL, kneeR: o.kneeR, kneeL: o.kneeL }
    o.lean = 0.02 + 0.98 * p.low; o.y -= 0.24 * p.low
    o.hipR = legs.hipR - 0.75 * p.low; o.hipL = legs.hipL - 0.75 * p.low; o.kneeR = legs.kneeR + 1.15 * p.low; o.kneeL = legs.kneeL + 1.15 * p.low
    o.head = p.both || q.going ? 0 : 0.5 * sin(q.t * 0.7)
    // One hand steadies it on her head; under her arm the left holds it.
    if (q.full) hand(o, 1, from(o, 0.06, 0.16, o.y + 2.16 * S, {}), S); else hand(o, -1, from(o, 0.3, -0.42, o.y + 1.02 * S, {}), S)
    if (p.both > 0) { const A = { ...o }; holdPot(o, p, S); for (const l of ['armR', 'armL', 'elbR', 'elbL', 'outR', 'outL']) o[l] = mix(A[l], o[l], p.both) }
  },
  prop(q, o, put) {
    const p = routines.fetch.aim(q, { ...o })
    put('waterpot', p.x, p.y, p.z, o.yaw, p.tilt, JUG)
    if (p.tilt > 1.2) put('trickle', HOME[0], 0.72, HOME[1], 0)
  },
}
const woman = (c, hair) => ({ dress: 'long', c, hair })
places.juturna = { ...about('juturna', 14), list: () => [
  { id: 'juturna-draw-1', x: 0.12, z: KERB, y: SQUARE, yaw: 0, does: 'draw', stays: true, first: true, look: woman(0x3b8a86, 0x3a1f1c) },
  { id: 'juturna-fetch-2', x: -2.75, z: -4.6, y: SQUARE, yaw: 0, does: 'fetch', path: [[-2.75, -4.6], [-6.4, -8.4]], first: true, look: woman(0xd98a7a, 0x6a4028) },
] }
makers.push((one, { BRONZE }) => {
  const CLAY = 0xc56b3c, PALE = 0xe0a06a
  one('waterpot', (m) => { m.lathe([[0.1, 0, 0, 0.8, CLAY], [0.19, 0.2, 0, 1, CLAY], [0.2, 0.3, 0, 1.05, PALE], [0.17, 0.37, 0, 1, CLAY], [0.075, 0.45, 0, 1, CLAY], [0.12, 0.54, 0, 0.5, 0x2f6f78], [0, 0.5]], 8); for (const s of [-1, 1]) m.quad([s * 0.08, 0.5, 0.025], [s * 0.22, 0.44, 0.025], [s * 0.2, 0.3, 0.025], [s * 0.17, 0.33, 0.025], 0, 0.85, CLAY) })
  one('trickle', (m) => { m.box(0, 0.06, 0, 0.05, 0.26, 0.05, 0, 1.1, 0x8fd2d6) })
})

// ---- The temple of Castor: before the room where the standards lie, their keeper tries a weight that was brought to him: the standard
// in one pan, the other in the other, and he waits until the beam stands still. The table stands just clear of the open door.
export const SCALES = [10.95, -2.95], TRY = 13, PIVOT = 1.66, ARM = 0.36
const HANG = 0.42, REST_X = 0.46, light = (n) => n % 3 === 1
routines.standard = {
  stay: [600, 900], works: true,
  at(q) { // the beam, moved on by q.t itself (a man alone has no group): what lies in the pans, and how it swings
    const w = (q.scales ||= { q: 0, n: 0, tilt: 0, v: 0, t: q.t, guest: false, held: false }), dt = clamp(q.t - w.t, 0, 0.1)
    w.t = q.t; w.q += dt * (w.guest && (w.q < 5.2 || w.q > 9) ? 1.7 : 1)
    if (w.q >= TRY) (w.q -= TRY), w.n++
    const a = w.q > 2.2 && w.q < 11, b = w.q > 5 && w.q < 11, to = (a ? 0.26 : 0) - (b ? (light(w.n) ? 0.17 : 0.26) : 0)
    for (let i = 0; i < 2; i++) { w.v += (-(w.tilt - (w.held ? to * 0.2 : to)) * 26 - w.v * (w.held ? 9 : 1.15)) * (dt / 2); w.tilt = clamp(w.tilt + (w.v * dt) / 2, -0.4, 0.4) }
    return w
  },
  pan(w, s, p = {}) { p.x = SCALES[0] + s * ARM * cos(w.tilt); p.y = PIVOT + s * ARM * sin(w.tilt) - HANG; p.z = SCALES[1]; return p }, // s -1: the standard's, 1: the other
  lies(w, s, p = {}) { // where the weight of that side is
    const [on, off] = s < 0 ? [2.2, 11] : [5, 11], k = ease((w.q - on + 1) / 1) * (1 - ease((w.q - off) / 1)), pan = routines.standard.pan(w, s)
    p.x = mix(SCALES[0] + s * REST_X, pan.x, k); p.y = mix(0.92, pan.y + 0.02, k) + 0.12 * sin(PI * k); p.z = SCALES[1] + 0.2 * (1 - k); return p
  },
  pose(q, o) {
    const w = routines.standard.at(q), S = q.size
    idle(q, o); o.lean = 0.16; o.armR = o.armL = -0.55; o.elbR = o.elbL = -0.7; o.outR = o.outL = 0.05
    for (const [s, on] of [[-1, 2.2], [1, 5]]) { // (his right hand serves the pan at -x: he looks along -z)
      const k = max(ease((w.q - on + 1.7) / 0.6) * (1 - ease((w.q - on - 0.15) / 0.6)), ease((w.q - 10.3) / 0.6) * (1 - ease((w.q - 12.1) / 0.6))), side = s < 0 ? -1 : 1
      if (k <= 0) continue
      const p = routines.standard.lies(w, s), A = { ...o }
      hand(o, side, { x: p.x, y: p.y + 0.14, z: p.z + 0.05 }, S)
      const m = { ...o }; Object.assign(o, A)
      for (const l of side > 0 ? ['armR', 'elbR', 'outR'] : ['armL', 'elbL', 'outL']) o[l] = mix(A[l], m[l], k)
    }
    const eye = ease((w.q - 5.8) / 0.6) * (1 - ease((w.q - 9.8) / 0.5)), told = ease((w.q - 8.2) / 0.4) * (1 - ease((w.q - 9.7) / 0.4))
    o.lean += 0.16 * eye; o.head = 0.12 * sin(q.t * 0.7) * (1 - eye)
    if (light(w.n)) (o.head += 0.38 * sin(w.q * 7) * told), blend(o, { armR: -1.5, elbR: -1.1, outR: 0.1 }, told) // too light: no, no, and up goes the finger
    else o.lean += 0.09 * abs(sin(w.q * 4)) * told // it will do
  },
  prop(q, o, put) {
    const w = routines.standard.at(q), [x, z] = SCALES
    put('trytable', x, SQUARE, z); put('beam', x, PIVOT, z, 0, 0, 1, w.tilt)
    for (const s of [-1, 1]) { const p = routines.standard.pan(w, s), g = routines.standard.lies(w, s); put('pan', p.x, p.y, p.z); put(s < 0 ? 'standard' : 'brought', g.x, g.y, g.z) }
  },
}
places.castor = { ...about('castor', 24), list: () => [
  { id: 'castor-weigh-1', x: SCALES[0] + 0.05, z: SCALES[1] + 0.82, y: SQUARE, yaw: PI, does: 'standard', stays: true, first: true, look: man(WOOL, { hair: 0x8f8a84 }) },
] }
makers.push((one, { W, BRONZE, PALE }) => {
  one('trytable', (m) => { m.box(0, 0.79, 0, 1.24, 0.07, 0.52, 0, 1, PALE); for (const x of [-0.54, 0.54]) for (const z of [-0.2, 0.2]) m.box(x, 0.38, z, 0.08, 0.76, 0.08, 0, 0.85, W); m.box(0, 0.86, 0, 0.26, 0.06, 0.2, 0, 1, BRONZE); m.box(0, 1.25, 0, 0.045, 0.86, 0.045, 0, 1.05, BRONZE) })
  one('beam', (m) => { m.box(0, 0, 0, 0.76, 0.035, 0.035, 0, 1.25, BRONZE); m.box(0, 0.07, 0, 0.025, 0.16, 0.025, 0, 1.4, BRONZE) })
  one('pan', (m) => { m.lathe([[0.03, -0.02, 0, 0.9, BRONZE], [0.15, 0.035, 0, 1.3, BRONZE], [0, 0]], 8); for (let i = 0; i < 3; i++) { const a = i * 2.094, c = cos(a) * 0.14, s = sin(a) * 0.14; m.quad([c - 0.006, 0.03, s], [c + 0.006, 0.03, s], [0.006, 0.42, 0], [-0.006, 0.42, 0], 0, 1, W) } })
  one('standard', (m) => m.lathe([[0.055, 0, 0, 0.9, 0x3d3a3c], [0.09, 0.055, 0, 1.1, 0x3d3a3c], [0.055, 0.12, 0, 1.25, 0x3d3a3c], [0, 0.12]], 8))
  one('brought', (m) => { m.box(0, 0.055, 0, 0.15, 0.11, 0.13, 0, 1, 0xcfc4ae); m.box(0, 0.125, 0, 0.07, 0.03, 0.03, 0, 1, 0x6d7478) })
})
