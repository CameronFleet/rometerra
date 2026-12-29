// Villa Publica: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (133.75 x 30) is the origin; the front looks to +z. Three houses in one row: the middle one two storeys high as on the coin, a long low one on either side.
// Between them lie two open garden ways, 6 m wide: the right one (x 18 to 24) leads straight to the altar of Mars behind the lot, at x 21.8, z -18.5.
export const D = {
  bay: 4, z0: -13, z1: -5, back: -8.8, half: 1.35, spring: 1.6, thick: 0.6, top: 4.7,
  houses: [{ x0: -18, n: 9, door: [4] }, { x0: -60, n: 9, door: [1, 7] }, { x0: 24, n: 9, door: [1, 7] }],
  upper: { x: 16, z0: -12.7, z1: -7.1, wall: -9.0, h: 2.75, eave: 7.8, ridge: 9.0, n: 13 }, wing: { eave: 4.7, ridge: 6.25 },
  beds: [[26, 41, -0.6, 12.4], [44.5, 59.5, -0.6, 12.4], [-41, -26, -0.6, 12.4], [-59.5, -44.5, -0.6, 12.4]],
  hedges: [[5, 17, 12.6, 13.4], [-17, -5, 12.6, 13.4]],
  trees: [[33.5, 6, 6.4, 3.1], [52, 5, 5.8, 2.8], [-33.5, 5.4, 6.0, 3.0], [-52, 6.4, 6.6, 3.1]],
  cypresses: [[63.4, -10.5, 8.6], [63.2, -4.5, 7.4], [63.5, 1.6, 8], [-63.4, -10.5, 8], [-63.2, -4.5, 8.8], [-63.5, 1.6, 7.6], [16.2, 11.4, 6.4], [-16.2, 11.4, 6.8]],
  tubs: [[-2.6, -4.1], [2.6, -4.1]], statues: [[-6, -4.0], [6, -4.0]],
  table: { x: -7.4, z: 1.4, yaw: 0.75, w: 2.4, d: 0.85, queue: [[0.35, 1.5], [0.6, 3.1]], clerk: [-0.35, -0.95], scribe: [1.75, -0.35] },
  rack: { x: 9.6, z: -0.6, w: 3.6 },
}
const { abs, sin, cos, hypot } = Math, T = D.table
export const atTable = (u, v) => [T.x + u * cos(T.yaw) + v * sin(T.yaw), T.z + v * cos(T.yaw) - u * sin(T.yaw)]
const spots = [[...atTable(0, 0), 1.75], [...atTable(...T.clerk), 0.85], [...atTable(...T.scribe), 0.8], ...T.queue.map((q) => [...atTable(...q), 0.75]), ...D.tubs.map((p) => [...p, 0.8]), ...D.statues.map((p) => [...p, 0.95]), ...D.cypresses.map(([x, z, h]) => [x, z, h * 0.12 + 0.4])]
const inside = (x, z, a, c, e, f, o) => x > a - o && x < c + o && z > e - o && z < f + o
export function height(x, z) {
  for (const h of D.houses) if (inside(x, z, h.x0, h.x0 + h.n * D.bay, D.z0, D.z1, 0.55)) return null
  for (const [a, c, e, f] of D.beds) if (inside(x, z, a, c, e, f, 0.4)) return null
  for (const [a, c, e, f] of D.hedges) if (inside(x, z, a, c, e, f, 0.4)) return null
  if (abs(x - D.rack.x) < D.rack.w / 2 + 0.5 && abs(z - D.rack.z) < 0.9) return null
  for (const [a, c, r] of spots) if (hypot(x - a, z - c) < r) return null
  return 0
}
const put = ['house', 'garden', 'people'].map((piece) => ({ piece }))
const people = [[3.4, 5.6, 2.6], [21, 1.5, 3.3], [-22, 8.6, 0.4]]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1], U = D.upper
export default {
  r: 68,
  views: [
    { from: [-0.25, 0.24, 1], aim: [0, 3, -4], fit: 40, wide: 72 }, { from: [0.22, 0.1, 1], aim: [0, 4, -6], fit: 17, wide: 27 }, { from: [0.55, 0.16, 1], aim: [-6.6, 1.4, 2], fit: 6, wide: 10 },
    { from: [0.06, 0.12, 1], aim: [21.5, 2.4, -7], fit: 12, wide: 20 }, { from: [0.4, 0.22, -1], aim: [18, 3, -9], fit: 22, wide: 40 }, { from: [0.8, 0.3, 1], aim: [42, 3, 0], fit: 22, wide: 36 },
  ],
  outside: put, people, floor: () => 0,
  boxes: {
    house: [...D.houses.map((h, i) => box(h.x0, h.x0 + h.n * D.bay, D.z0, D.z1, 0, i ? D.wing.ridge - 0.6 : D.top)), box(-U.x, U.x, U.z0, U.z1 + 0.2, D.top, U.ridge - 0.4)],
    garden: [...D.beds.map((b) => box(...b, 0, 0.8)), ...D.hedges.map((b) => box(...b, 0, 0.9)), ...D.trees.map(([x, z]) => [x, z, 0.7, 0.7, 0, 3]), ...D.statues.map((p) => [...p, 0.9, 0.9, 0, 3.1]), [D.rack.x, D.rack.z, D.rack.w, 0.5, 0, 1.9]],
    people: [[...atTable(0, 0), 1.6, 1.6, 0, 0.9], ...[T.clerk, T.scribe, ...T.queue].map((q) => [...atTable(...q), 0.7, 0.7, 0, 2])],
  },
  inside: {
    r: 68, put, ground: true, floor: height,
    views: [
      { name: 'Coming to be counted', at: [3.2, 13.6], look: [-3, 3.6, -5], fov: 68 }, { name: 'The census table', at: [-9.6, 7], look: [-6.4, 1.5, 1.4], fov: 60 },
      { name: 'The way to the altar of Mars', at: [21.4, 9.5], look: [21.8, 2, -16], fov: 66 }, { name: 'From the altar', at: [23, -18], look: [8, 4, -11], fov: 70 },
    ],
    entrances: [{ name: 'Front', at: [0, 14.6] }, { name: 'From the altar of Mars', at: [21, -14.6] }, { name: 'From the Capitol side', at: [65.4, 8] }],
    quests: [
      { name: 'At the census table', at: [-3.2, 3.6], why: 'Every citizen states his name, age and property here on oath.' },
      { name: 'By the arms', at: [9.6, 1.6], why: 'Varro says the troops called up for the consul show their weapons here.' },
      { name: 'In the garden way', at: [21.2, -3], why: 'The short way to the altar of Mars, seen between the houses.' },
    ],
    people, light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
