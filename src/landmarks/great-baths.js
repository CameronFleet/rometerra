// The great imperial baths, as great.js takes its buildings. Measures, floors and walls are the models' own plans.
import caracalla, { D, ROOMS, DOORS, POOL, TRIGON, RING, places, hotPoint, doorsOut, inBlock, height as floor } from '../../tools/street/plan/caracalla.js'
import diocletian, { D as Z, FRONT, SIDE, curveAt, inBlock as inHouse, height as ground, players, watchers, bathers, curvePoint, places as marked } from '../../tools/street/plan/diocletian.js'
import { POOL as WATER, TRIGON as THREE, RING as SAND } from '../../tools/street/plan/diocletian.js'
const { abs, hypot, min, max } = Math
// What Lucius's own bath (bathe.js) needs to know of a building, in its metres:
//   water  what he swims in; wall: its z0 side is a wall, no edge; face: how far the water's face, and rim: how far its stone rim, stand
//          over the floor beside it (0, 0: the building's `under` has the face already)
//   to     where he goes when he gets in: at least this far from x0, x1, z0, z1      open(u, v): ground that is his only while he bathes
//   side   from where he can get in, and court: where he keeps the towel on: [how far to either side, from v, to v]
//   far    metres from where he got in; past that something has taken him away       trigon, ring: the two games
const bathing = {
  caracalla: {
    water: { x0: POOL.x0, x1: POOL.x1, z0: POOL.z0, z1: D.pool.z1, y: POOL.y, wall: true, face: 0, rim: 0 }, to: [1.6, 1.6, 2, 2.7], far: 45,
    open: (u, v) => u > POOL.x0 && u < POOL.x1 && v > POOL.z0 && v < D.pool.z1 + 0.75,
    side: [D.pool.x + 3.4, POOL.z0, D.pool.z1 + 3.2], court: [D.pool.x + 6, -Infinity, D.pool.z1 + 5], trigon: TRIGON, ring: RING,
  },
  diocletian: {
    water: { ...WATER, wall: false, face: WATER.y - Z.F }, to: [1.6, 1.6, 2, 2], far: 60,
    open: (u, v) => abs(u) < WATER.x1 + 0.95 && v > WATER.z0 - 0.95 && v < WATER.z1 + 0.95 && !(abs(u) > WATER.x1 - 0.1 && abs(v - 45.1) < 2.05), // (there a step stands before the rim)
    side: [WATER.x1 + 4, WATER.z0 - 4, WATER.z1 + 4], court: [Z.pool.x + 3.4, Z.pool.z0 - 0.5, Z.pool.z1], trigon: THREE, ring: SAND,
  },
}
// The still figures in the baked pieces of Diocletian's baths, [u, v, how low, how wide]: a triangle goes when all of it is in one of them
// and it doesn't lie flat on the floor, as the paving does.
const FIGURES = {
  garden: players.map(([u, v]) => [u, v, Z.G - 0.02, 1.35]),
  back: watchers.map(([a, k]) => [...curvePoint(a, Z.curve.seat - (Z.curve.rows - k + 0.55) * Z.curve.t), Z.G + k * Z.curve.h - 0.52, 0.95]),
  ...Object.fromEntries([['pool', (v) => v > 25], ['cold', (v) => v > 1 && v < 25], ['round', (v) => v < 1]].map(([k, here]) => [k, bathers.filter((q) => here(q[1])).map(([u, v, , pose, , , y]) => [u, v, pose === 'wade' ? Z.F + 0.28 : pose === 'sit' ? y - 0.52 : Z.F - 0.02, 0.95])])),
}
// m: the piece as it was baked; pos, index: its corners and triangles, unpacked. Returns how many went.
export function carve(name, m, pos, index) {
  let n = 0
  for (const [u, v, low, wide] of FIGURES[name] || []) {
    const [a, y, b] = m.mid, k = m.unit
    let top = 0
    const inside = (i) => { const h = pos[i * 4 + 1] * k + y; top = max(top, h); return h > low && h < low + 2.9 && hypot(pos[i * 4] * k + a - u, pos[i * 4 + 2] * k + b - v) < wide }
    for (let i = 0; i < m.count; i += 3) if (((top = 0), index[i] !== index[i + 1]) && inside(index[i]) && inside(index[i + 1]) && inside(index[i + 2]) && top > low + 0.08) (index[i + 1] = index[i + 2] = index[i]), n++
  }
  return n
}
const inside = ([a, b, c, d], u, v, r = 0) => u > a - r && u < b + r && v > c - r && v < d + r
const T = D.front, S = D.side, B = D.back, L = D.library, H = D.halls, Y = D.yard, F = D.F
const lot = (u, v) => abs(u) < 119.8 && abs(v) < 116.4
const books = (u, v) => inside([L.x0, L.x1, 96.2, L.z1], u, v)
// Where each vault begins, above the bath house's floor.
const HIGH = { side: 8.9, change: 7, vest: 9.4, flank: 10.2, cold: 14.9, north: 9.4, south: 5, warm: 6.5, passage: 3.7, care: 6, sweat: 5.4 }
// The nearest of the six doors to the outside: [how far, which kind (0: to the side halls, 1: to the yards, 2: to the garden)].
const door = (u, v) => doorsOut.map(([a, c], k) => [hypot(abs(u) - a, v - c), k]).sort((p, q) => p[0] - q[0])[0]
// What is drawn, by where he stands. Its rooms look through one another, so in the bath house all four parts are there and the
// precinct is the distant one; outside, only what shows through the door he is at. (Never more than about 95,000 triangles.)
const ALL = ['pool', 'cold', 'yards', 'hot'], BEHIND = [['pool', 'cold'], ['pool', 'yards', 'hot'], ['hot', 'cold']]
const byDoor = (u, v) => { // just inside a door, where the garden shows through it: the parts that can be seen from there
  const a = abs(u)
  return inside([ROOMS.vest[0], ROOMS.vest[1], -66.4, ROOMS.vest[3]], a, v) ? ['yards', 'hot'] : inside([ROOMS.side[0], ROOMS.side[1], -66.4, -58], a, v) ? ['pool', 'cold', 'yards'] : inside([ROOMS.care[0], ROOMS.care[1], 6.5, 12.6], a, v) ? ['hot', 'cold'] : null
}
const GATES = [[0, -117], [-120.5, S.z], [120.5, S.z], [B.gate, 117]]
function sees(name, u, v) {
  const within = inBlock(u, v), [far, k] = door(u, v)
  if (name === 'block') return true
  if (within) {
    const few = byDoor(u, v)
    return name === 'garden' ? !!few : name === 'bath' || (few || ALL).includes(name)
  }
  const at = far < 10
  if (name === 'garden') return lot(u, v) || GATES.some(([a, c]) => hypot(u - a, v - c) < 25)
  // (These go a few steps sooner than the rooms come: their change takes a second, and the two must not come together.)
  if (name === 'range') return far > 17
  if (name === 'back') return v > -20 && far > 17
  if (name === 'library') return v > L.z0 - 24 && u > L.x0 - 18 && u < L.x1 + 10
  return at && (name === 'bath' || BEHIND[k].includes(name))
}
// ---- Diocletian's. Its gates: [u, v]. What is only looked at from the garden is one wall, halls standing out of it, and the great curve.
const WAYS = diocletian.ways.map((w) => w.at)
const hall = (list, along, out) => list.some(([k, at, w]) => k === 'round' && out > -1 && hypot(along - at, out) < w)
const curve = (u, v) => { const [r, a] = curveAt(u, v); return v < Z.curve.z && abs(a) < Z.curve.a && r < Z.curve.wall }
const precinct = (u, v) => (abs(u) < Z.wall.x - 0.5 && v < Z.wall.z - 0.5 && v > Z.back.z0) || curve(u, v) || hall(FRONT, abs(u), v - Z.wall.z) || hall(SIDE, v, abs(u) - Z.wall.x) || (abs(u) < Z.gate.half && v < Z.gate.z1) || (abs(v) < Z.side.half && abs(u) < 105)
// Pool, cold hall and round room are one walk and look through one another: all three are there within 14 m of its two open doors
// and inside, and the precinct is the distant one then (the model's own `load`). Never more than about 50,000 triangles.
function seesZ(name, u, v) {
  if (diocletian.draw.load(u, v)[name] !== 'near') return false
  return name !== 'garden' || precinct(u, v) || WAYS.some(([a, c]) => hypot(u - a, v - c) < 25)
}
// How high it is over the floor inside the bath house.
function highZ(u, v) {
  const a = abs(u)
  if (v > 58.2) return 5
  if (v > 28.9) return a > 30.4 ? 5.4 : 99 // (the pool lies under the sky)
  if (v > 20.6) return 4.2
  if (v > 5.2) return 13.4
  if (hypot(u, v + 9) < 5.7) return 9
  if (u > 21 && v < -7.4) return v < -23.9 ? 4.2 : 4.8
  return a < 2 ? 3.8 : 3.3
}
export const baths = {
  caracalla: {
    name: 'Baths of Caracalla',
    plan: caracalla,
    plot: [120.5, 117],
    height: (u, v) => (abs(u) > 120.5 || abs(v) > 117 ? 0 : floor(u, v)),
    // Six steps up from the street at each gate.
    slope: (u, v) => {
      const up = (t) => (t > -0.25 && t < 3 ? D.step * min(6, max(0, t / D.tread + 0.5)) : null)
      if (v < T.z1 && abs(u) < T.gate - 0.34) return up(v - T.arcade - 1)
      if (abs(u) > S.x0 - 0.5 && abs(u) < 120.45 && abs(v - S.z) < S.half - 0.32) return up(120.2 - abs(u))
      if (v > B.z && v < 116.95 && abs(u - B.gate) < B.half - 0.32) return up(116.7 - v)
      return null
    },
    // Walls all round, the garden inside them: one room, open to the sky, with roofed ones in it.
    room: lot,
    into: () => 0,
    gate: (u, v) => inBlock(u, v) || books(u, v),
    steps: [...doorsOut.flatMap(([a, c, s]) => [1, -1].map((e) => [e * a, c + s * 4.2])), [L.door, 92.4]],
    venue: [0, -29.4],
    heart: [0, -29.4],
    arrive: [0, -121],
    front: [0, 0],
    ceiling: (u, v) => {
      const a = abs(u)
      if (inBlock(u, v)) {
        const at = DOORS.find((q) => q[5] && inside(q, a, v, 0.05))
        if (at) return F + at[5]
        const r = Object.keys(HIGH).find((k) => inside(ROOMS[k], a, v, 0.05))
        if (r) return F + HIGH[r]
        if (hypot(u, v - D.hot.z) < D.hot.out) return F + D.hot.spring
        if (inside(ROOMS.yard, a, v)) return a < Y.row + 0.4 || v < Y.rowN + 0.4 || v > Y.rowS - 0.4 ? F + 5.7 : 99
        return a > 37 && a < 46.6 ? F + 8.6 : 99
      }
      if (books(u, v)) return v < L.z0 ? 6.4 : L.high
      if (v < T.z1) return v < T.arcade && a > T.gate + 0.2 ? 4.6 : 5.2
      if (a > S.x0 - 0.5 && abs(v - S.z) < S.half + 0.2) return 5
      if (v > B.z - 0.3 && abs(u - B.gate) < B.half + 0.2) return 5
      return a > H.walk - 0.6 && v > H.z0 && v < H.z1 ? 6.4 : 99
    },
    low: 1.4,
    outer: 'block',
    inner: [...ALL, 'library'],
    doors: { shut: 'bath', shutlib: 'library' },
    sees,
    draw: { block: 110, range: 110, garden: 110, back: 110, pool: 1, cold: 1, yards: 1, hot: 1, library: 1 },
    sooner: 45,
    people: [], // (they are all in its marked places: routines.js)
    gone: 14, // (standing figures until then: art.js keeps their numbers free)
    places,
    bathing: bathing.caracalla,
    steam: [[0, F, 15.5], ...[2, 3, 4, 5, 6].map((k) => { const [x, z] = hotPoint(k, 0, 13.4); return [x, F, z] })],
    // Under the open-air pool's water the floor is a man's chest lower than its face: only for who bathes (bathe.js).
    under: (u, v) => (abs(u) < D.pool.x && v > D.pool.z0 && v < D.pool.z1 ? POOL.y : 0),
  },
  diocletian: {
    name: 'Baths of Diocletian',
    plan: diocletian,
    plot: [Z.X, Z.Z],
    h: Z.cold.ridge,
    height: (u, v) => (abs(u) > Z.X || abs(v) > Z.Z ? 0 : ground(u, v)),
    slope: () => null,
    room: precinct,
    into: () => 0,
    gate: (u, v) => inHouse(u, v) || (v > 50 && inHouse(u, v - 0.9)) || (v < -20 && inHouse(u, v + 0.9)), // (a step before the leaves)
    steps: [[0, 66], [25.4, -29.6]], // its two open doors
    venue: [0, 80],
    heart: [0, 101], // its name on the map stands at the great gate
    arrive: [0, 104],
    front: [0, 0],
    ceiling: (u, v) => {
      const a = abs(u), [r] = curveAt(u, v)
      if (inHouse(u, v)) return Z.F + highZ(u, v)
      if (a < Z.gate.half + 0.2 && v > Z.gate.z0 - 0.3) return 4.5
      if (abs(v) < Z.side.half + 0.2 && a > 98.5) return 4.4
      if (abs(a - Z.back.way) < Z.back.half + 0.2 && v < Z.back.z1) return 4.3
      if (curve(u, v)) return r > Z.curve.cols - 0.8 ? Z.curve.floor + 4.4 : 99
      if (hall(FRONT, a, v - Z.wall.z) || hall(SIDE, v, a - Z.wall.x)) return 5
      return a > Z.back.hall[0] && a < Z.back.hall[1] && v < -71 ? (v < -74 && v > -81.5 ? 5.4 : 4.8) : 99
    },
    low: 1.4,
    outer: 'block',
    inner: ['cold', 'pool', 'round'],
    doors: { shut: 'pool' },
    sees: seesZ,
    draw: { block: 110, front: 110, sides: 110, back: 110, garden: 110, pool: 1, cold: 1, round: 1 },
    sooner: 45,
    court: true, // people stand about in the open
    people: [], // (they are all in its marked places: routines.js)
    gone: 29, // (standing figures until then: art.js keeps their numbers free)
    places: marked,
    bathing: bathing.diocletian,
    carve,
    steam: [[-6.8, Z.F, -9], [-7.6, Z.F, -9], ...Array.from({ length: 4 }, () => [0, Z.F, -30])], // the warm pool, and the shut hot room, where nobody sees it (as many as Caracalla's: the two share one mist)
    under: (u, v) => (abs(u) < WATER.x1 + 0.6 && v > WATER.z0 - 0.6 && v < WATER.z1 + 0.6 ? Z.F : 0), // (bathe.js lifts and sinks him from there)
  },
}
