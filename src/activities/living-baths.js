// The people of the Baths of Titus: see living.js, which takes these in. Nobody goes in there, so they are before the doors, on the
// bank beside the stair and in the street at its foot. (Those of the Baths of Diocletian are marked in its plan, as Caracalla's are.)
import { tools } from '../people/routines.js'
import { great, floorAt, without } from '../landmarks/great.js'
import { walkable } from '../city/world.js'
import { elevation } from '../map/geography.js'
const { ease, mix, hash, wrap, clamp, handOf, seated, arms, ROUTINES } = tools
const { sin, hypot, floor, round, atan2, PI } = Math
const RED = 0xb0301f, BLUE = 0x2b8290, GOLD = 0xe0a13a, GREEN = 0x5f8a5a, RUST = 0x9a5a34, WOOL = 0xf6ead0, ROSE = 0xe58f78
const tunic = (c) => ({ dress: 'tunic', c }), towel = (c) => ({ dress: 'towel', c })

// ---- Titus. The stair and the street are his own ground; on the bank beside the stair nobody walks: who is there stays.
const T = great.tituspool, base = T?.base ?? 0, at = (u, v) => without(T, u, v)
const high = (u, v) => { const p = at(u, v), e = elevation(p.x, p.z) - base + 0.09; return Math.abs(u) < 7.2 && v < 37 ? floorAt(T, u, v) : e }
// Three with a ball in the street, by the foot of the stair, and the fourth corner of their game: Lucius takes it (lend-baths.js).
export const FOURTH = { x: -11.4, z: 43, get y() { return high(-11.4, 43) - 0.09 } } // (y: how high the ground is there)
const RINGED = [[-14.1, 41.7], [-11.5, 40.3], [-8.9, 41.8]], YOU = 3
const D2 = 12 * 0.1625 // the landing before the doors
const tituspool = () => [
  ...RINGED.map(([x, z], i) => ({ id: 'tituspool-toss-' + (i + 1), x, z, y: high(x, z), yaw: 0, does: 'toss', stays: true, with: [1, 2, 3].filter((k) => k !== i + 1).map((k) => 'tituspool-toss-' + k), look: tunic([RED, GOLD, BLUE][i]), first: true })),
  // on a bench on the bank, waiting for the doors, and a game of dice on the other side
  ...[0, 1].map((i) => ({ id: 'tituspool-rest-' + (4 + i), x: -12.4 + 1.1 * i, z: 32.4, y: 0.56, yaw: 0, does: 'rest', stays: true, with: 'tituspool-rest-' + (5 - i), look: [towel(WOOL), tunic(GREEN)][i], first: true })),
  ...[[12, 34], [13.1, 33.6], [12.7, 34.8]].map(([x, z], i) => ({ id: 'tituspool-dice-' + (6 + i), x, z, y: 0.07, yaw: 0, does: 'dice', stays: true, with: [6, 7, 8].filter((k) => k !== 6 + i).map((k) => 'tituspool-dice-' + k), look: tunic([RUST, WOOL, ROSE][i]), first: !i })),
  { id: 'tituspool-weights-9', x: -17.4, z: 34, y: 0.07, yaw: 0.2, does: 'weights', stays: true, look: tunic(RED) },
  { id: 'tituspool-scrape-10', x: 17.6, z: 33.6, y: 0.07, yaw: -0.3, does: 'scrape', stays: true, look: towel(GOLD) },
  // before the shut doors, and up and down the stair
  ...[[2.2, 31.95], [3.2, 32]].map(([x, z], i) => ({ id: 'tituspool-argue-' + (11 + i), x, z, y: D2, yaw: 0, does: 'argue', stays: true, with: 'tituspool-argue-' + (12 - i), look: { dress: i ? 'long' : 'tunic', c: [BLUE, WOOL][i] }, first: true })),
  { id: 'tituspool-sweep-13', x: -5.6, z: 32, y: D2, yaw: 0, does: 'sweep', path: [[-5.6, 32], [-1, 32]], look: tunic(RUST) },
  { id: 'tituspool-carry-14', x: 5, z: 38, yaw: 0, does: 'carry', load: 'basket', path: [[5, 38], [-4.6, 38]], look: tunic(GREEN) },
  { id: 'tituspool-walk-15', x: -2.4, z: 38.4, yaw: 0, does: 'walk', path: [[-2.4, 38.4], [-2.4, 32.2]], look: { dress: 'long', c: ROSE } },
]
export const places = !T ? {} : { tituspool: { list: tituspool, base: () => base, ground: () => ({ open: (u, v) => { const p = at(u, v); return walkable(round(p.x), round(p.z)) }, floor: high }) } }

const B = ROUTINES.ball
export const routines = {
  // The ball goes round the three. join(g, at) puts Lucius at the fourth corner; while `on`, every other throw is to him. `at` is his
  // place, and where the ball is while he has it: { x, y, z }, set by him every frame. quit(g): the three go on without him.
  toss: {
    ...B, stay: [600, 900], works: true,
    start(g) { B.start(g); g.guest = null; g.turn = 0 },
    join(g, hold) { return (g.guest = { on: false, hold, catch: { x: 0, y: 0, z: 0 }, out: { x: 0, y: 0, z: 0 } }) },
    quit(g) { if (g.from === YOU || g.to === YOU) (g.from = 0), (g.to = 1), (g.beat = 0); g.guest = null },
    step(g, dt) {
      g.beat += dt
      if (g.beat < B.beat) return
      g.beat %= B.beat
      g.from = g.to
      g.k++
      if (g.guest?.on && g.from !== YOU && ++g.turn % 2 === 0) return void (g.to = YOU)
      let to = floor(hash(g.k * 3.3 + g.seed) * (g.from === YOU ? 3 : 2))
      if (g.from !== YOU && to >= g.from) to++
      g.to = to
    },
    pose(q, o, g) { // (as in the baths' own game, but he turns to the next man, and doesn't snap round)
      B.pose(q, o, g)
      if (g.members[g.from] === q) o.elbR = mix(-1.7, o.elbR, ease(g.beat / 0.12)) // (from where his arm was drawn back)
      const dt = clamp(q.t - (q.seen ?? q.t), 0, 0.1)
      q.seen = q.t
      q.faces = q.faces === undefined ? o.yaw : q.faces + wrap(o.yaw - q.faces) * Math.min(1, dt * 9)
      o.yaw = q.faces
    },
    props(g, put) {
      const me = g.guest, a = g.members[g.from], b = g.members[g.to], t = g.beat, mine = g.from === YOU, his = g.to === YOU
      if ((mine || his) && !me) return
      const A = mine ? me.out : handOf(a.pose, 1, a.size)
      if (mine && t < 0.12) Object.assign(me.out, me.hold)
      const B1 = his ? null : handOf(b.pose, 1, b.size), B2 = his ? null : handOf(b.pose, -1, b.size)
      const to = his ? me.catch : { x: (B1.x + B2.x) / 2, y: (B1.y + B2.y) / 2 + 0.05, z: (B1.z + B2.z) / 2 }, q = (g.ball ||= { x: 0, y: 0, z: 0 })
      if (t < 0.12) (q.x = A.x), (q.y = A.y + (mine ? 0 : 0.06)), (q.z = A.z)
      else if (t < B.flight) { const u = (t - 0.12) / (B.flight - 0.12), l = hypot(to.x - A.x, to.z - A.z); q.x = mix(A.x, to.x, u); q.y = mix(A.y, to.y, u) + (0.5 + l * 0.16) * 4 * u * (1 - u); q.z = mix(A.z, to.z, u) }
      else if (his) { const k = ease((t - B.flight) / 0.12); q.x = mix(to.x, me.hold.x, k); q.y = mix(to.y, me.hold.y, k); q.z = mix(to.z, me.hold.z, k) }
      else { const k = ease((t - B.beat + 0.42) / 0.36); q.x = mix(to.x, B1.x, k); q.y = mix(to.y, B1.y + 0.05, k); q.z = mix(to.z, B1.z, k) }
      put('ball', q.x, q.y, q.z, t * 5, t * 3)
    },
  },
  // Two on a bench: one tells the other something, by turns, and they look out over the valley.
  rest: {
    stay: [600, 900], group: 2, most: 2, works: true, always: true,
    pose(q, o, g) {
      const me = g.members.indexOf(q), u = (g.t + me * 7) % 14, tells = ease(u * 2) * (1 - ease((u - 5) * 2)), other = g.members[1 - me]
      seated(o)
      arms(o, -0.5, -0.8, 0.1)
      o.lean = 0.12 + 0.1 * sin(q.t * 0.3 + q.seed)
      const to = clamp(wrap(atan2(other.x - o.X, other.z - o.Z) - o.yaw), -0.9, 0.9)
      o.head = to * Math.max(tells, 0.8 * ease(((u + 7) % 14) * 2 - 1) * (1 - ease((((u + 7) % 14) - 5) * 2)))
      o.armR = mix(o.armR, -1.2 + 0.18 * sin(q.t * 6), tells); o.elbR = mix(o.elbR, -0.6, tells)
    },
    props(g, put) { put('bench', g.x, 0.07, g.z, 0) },
  },
}
export const things = (one, C) => {
  one('bench', (m) => { m.box(0, 0.44, 0, 2.5, 0.09, 0.5, 0, 1, C.PALE); for (const s of [-1, 1]) m.box(s * 1, 0.2, 0, 0.12, 0.4, 0.4, 0, 0.85, C.W) })
}
