// The Temple of the Deified Claudius on the Caelian: measures (the model reads them from here), floor, solid parts, viewpoints. Metres; the middle of the lot is the
// origin and y = 0 is the terrace; +z is the side with the ways up. The walls stand up to 2.5 m outside the lot (112.5 x 125), before the hill's edge; two corners are cut off for the streets. The hill falls away on the other sides: the terrace walls go down there. The temple looks to -x.
const { abs, floor, hypot } = Math, SIDES = [1, -1]
const RISE = 0.1625, TREAD = 0.4
export const D = {
  x: 57.9, z: 64.1, // the faces of the walls
  foot: { w: -14.6, n: -16.6, e: -14.6, s: -10 }, // how far down each goes
  lift: 18.58, // the terrace above the river, by the city's plan
  east: 36.4, south: -23, // how far the east wall runs to +z, and the south wall to +x: past them the hill stands high enough
  // the cut corners: both ends of a slanting wall, and which way it looks (outwards)
  sw: { a: [-57.9, 61.49], b: [-54.73, 64.1], n: [-0.6357, 0.7719] }, ne: { a: [57.9, -62.04], b: [55.67, -64.1], n: [0.6783, -0.7348] },
  bay: 124.8 / 14, bays: 14, rail: { h: 1.05, d: 0.6 },
  temple: { x: 1, z: -14, steps: 16, w: 10.4, front: 12.5, back: -17.5, cols: { xs: [-9.3, -5.58, -1.86, 1.86, 5.58, 9.3], zs: [11.2, 7.4, 3.6], h: 9.6, r: 0.53 }, room: { x: 9.1, front: 0, back: -16.9, door: { half: 1.35, high: 5.6 } }, beams: 1.8, slope: 0.36, out: 0.8 },
  altar: [-27, -14],
  // garden rows: frames open towards the temple's front and back, with a path through the middle of each
  rows: { gap: 3.4, wide: 1.3, h: 0.95, south: [30, 37, 44], north: [-37, -44, -51], xs: [32, 39, 46], arm: { south: 15, north: -29 } },
  people: [[-22.6, -10.2, -2.2], [4.2, 24.6, 0.6], [-8.6, 52.4, 2.6]],
}
const T = D.temple
T.high = T.steps * RISE; T.foot = T.front + (T.steps - 1) * TREAD; T.top = T.high + T.cols.h; T.eave = T.top + T.beams; T.ridge = T.eave + 0.2 + T.slope * (T.w + T.out)
export const stand = T.cols.zs.flatMap((z, i) => T.cols.xs.filter((x, k) => !i || k === 0 || k === 5 || k === 1 || k === 4).map((x) => ({ x, z, front: !i })))
// the hedges: [x0, x1, z0, z1]
const R = D.rows
export const hedges = ['south', 'north'].flatMap((s) => R[s].flatMap((z, i) => SIDES.flatMap((e) => {
  const X = R.xs[i], w = R.wide / 2, a = [e > 0 ? R.gap : -X - w, e > 0 ? X + w : -R.gap, z - w, z + w], t = R.arm[s]
  return [a, [e * X - w, e * X + w, s === 'south' ? t : z + w, s === 'south' ? z - w : t]]
})))
// trees: [x, z, height, kind]. 0 cypress, 1 a round holm oak. None straight before or behind the temple.
export const trees = [
  ...[-49, -35, -21, 21, 35, 49].map((x, i) => [x, -58.5, 9 + (i % 3), i % 2 ? 1 : 0]), ...[-50.5, -34, 14, 30, 48].map((z, i) => [-52.5, z, 8.6 + (i % 2) * 1.4, i % 2 ? 0 : 1]), ...[-46, -28, 6, 24, 42].map((z, i) => [52.5, z, 8.6 + (i % 2) * 1.6, i % 2 ? 1 : 0]),
  ...[-42, -28, 18, 46].map((x, i) => [x, 56.5, 8.4 + (i % 2) * 1.2, i % 2 ? 1 : 0]), [-7.5, 40.5, 8.6, 0], [7.5, 40.5, 8.6, 0], [-7.5, -47.5, 9.4, 0], [7.5, -47.5, 9.4, 0],
]
export const inTemple = (x, z) => [z - T.z, T.x - x] // a place on the terrace in the temple's own measure (its front +z)
// Null where nobody can stand.
export function height(x, z) {
  if (abs(x) > D.x - D.rail.d - 0.4 || z < -D.z + D.rail.d + 0.4) return null
  if (z > D.z - 1 && !(abs(x) < 5 || (x > 28.5 && x < 37.5))) return null
  if ([D.sw, D.ne].some((q) => (x - q.a[0]) * q.n[0] + (z - q.a[1]) * q.n[1] > -D.rail.d - 0.4)) return null
  if ((x > D.x - 2.5 && z > 0 && z < D.east + 1.2) || (z > D.z - 2.5 && x < D.south + 1.2)) return null // the ends of the two walls that stop short
  if (hypot(x - D.altar[0], z - D.altar[1]) < 2.1 || D.people.some(([a, c]) => hypot(x - a, z - c) < 0.75) || trees.some(([a, c, , k]) => hypot(x - a, z - c) < (k ? 0.8 : 1.6))) return null
  if (hedges.some(([a, c, e, f]) => x > a - 0.4 && x < c + 0.4 && z > e - 0.4 && z < f + 0.4)) return null
  const [u, v] = inTemple(x, z), au = abs(u), W = T.w
  if (v > T.foot + 0.01 || v < T.back - 0.7 || au > W + 0.7) return 0
  if (v > T.front) return au < W - 1.5 ? T.high - RISE * (floor((v - T.front) / TREAD) + 1) : null
  if (au > W - 0.4 || v < T.room.front + 0.5) return null
  return stand.some((q) => abs(q.x - u) < T.cols.r + 0.35 && abs(q.z - v) < T.cols.r + 0.35) ? null : T.high
}
const box = (u, v, w, d, y0, y1) => [T.x - v, T.z + u, d, w, y0, y1] // from the temple's measure
const F = D.foot, h = D.rail.h
const slant = ({ a, b, n }, foot) => [(a[0] + b[0]) / 2 - n[0] * 0.4, (a[1] + b[1]) / 2 - n[1] * 0.4, hypot(a[0] - b[0], a[1] - b[1]), 0.8, foot, h, Math.atan2(n[0], n[1])]
// The gallery stands it on a stand-in for its hill (`around`) and lifts it all to its height. The game has its own hill and city: leave `around` out there.
const all = ['terrace', 'temple', 'garden', 'around'], Y = D.lift
export default {
  r: 88, outside: all.map((piece) => ({ piece, y: D.lift })), people: [], floor: (x, z) => height(x, z) ?? 0,
  boxes: {
    terrace: [[-D.x + 0.4, (D.sw.a[1] - D.z) / 2, 0.8, D.sw.a[1] + D.z, F.w, h], [(D.ne.b[0] - D.x) / 2, -D.z + 0.4, D.ne.b[0] + D.x, 0.8, F.n, h], [D.x - 0.4, (D.east + D.ne.a[1]) / 2, 0.8, D.east - D.ne.a[1], F.e, h], [(D.south + D.sw.b[0]) / 2, D.z - 0.4, D.south - D.sw.b[0], 0.8, F.s, h], slant(D.sw, F.w), slant(D.ne, F.n)],
    temple: [box(0, (T.front + T.back) / 2, 2 * T.w, T.front - T.back, 0, T.high), ...stand.map((q) => box(q.x, q.z, 1.3, 1.3, T.high, T.top)), box(0, (T.room.front + T.room.back) / 2, 2 * T.room.x, T.room.front - T.room.back, T.high, T.top), box(0, (T.front + T.back) / 2, 2 * T.w, T.front - T.back, T.top, T.eave + 1.2), box(0, (T.front + T.back) / 2, T.w, T.front - T.back, T.eave + 1.2, T.ridge - 0.6), [...D.altar, 3, 3, 0, 1.6]],
    garden: [...hedges.map(([a, c, e, f]) => [(a + c) / 2, (e + f) / 2, c - a, f - e, 0, R.h]), ...trees.map(([x, z, t, k]) => (k ? [x, z, 0.6, 0.6, 0, 3] : [x, z, 1.6, 1.6, 0, t * 0.6]))],
  },
  doors: { temple: [[T.x - T.room.front, T.z]] },
  views: [
    { from: [-0.72, 0.2, -1], aim: [0, Y, -20], fit: 78, wide: 136 }, { from: [-1, 0.16, 0.1], aim: [0, Y - 2, 0], fit: 74, wide: 132 }, { from: [-0.8, 0.5, 1], aim: [0, Y, 0], fit: 84, wide: 150 },
    { from: [1, 0.35, -0.7], aim: [0, Y, 0], fit: 84, wide: 150 }, { from: [-1, 0.12, 0.35], aim: [-8, Y + 8, -14], fit: 22, wide: 40 }, { from: [-1, 0.05, -0.25], aim: [-58, Y - 6.5, -48], fit: 15, wide: 28 },
  ],
  inside: {
    r: 88, put: all.map((piece) => ({ piece })), floor: height,
    views: [{ name: 'Before the temple', at: [-40, -4], look: [0, 8, -14], fov: 66 }, { name: 'Up from the south', at: [0, 58], look: [0, 7, -14], fov: 64 }, { name: 'Over the wall to the Colosseum', at: [28, -60], look: [36, 4, -120], fov: 66 }],
    entrances: [{ name: 'From the south', at: [0, 64.6] }, { name: 'Second way up', at: [33, 64.6] }],
    quests: [{ name: 'In the garden', at: [0.6, 18.9], why: 'The open middle of the terrace, where the road from the Forum ends.' }],
    people: [], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
