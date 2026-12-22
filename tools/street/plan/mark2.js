// The so-called Temple of Romulus on the Sacra Via: its measures (the model reads them from here too), what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (9.7 x 9) is the origin; the front, curving inwards round the bronze door, looks to +z and should face the Sacra Via. About 0.4 of the real size.
const { abs, sqrt, hypot, asin } = Math
export const D = {
  round: { z: -1.25, r: 2.95, wall: 5.85, crown: 8.1 }, // the round room and its dome
  arc: { z: 4.86, r: 3.31, x: 2.95, high: 5.1 }, // the hollow front: a circle's middle and radius, how far it goes, its height
  hall: { x0: 2.95, x1: 4.55, front: 3.3, back: -2.7, high: 4.3, door: { half: 0.5, high: 2.7 } }, // the rooms at the sides
  cols: { xs: [3.13, 4.37], z: 3.78, plinth: 1.15, r: 0.17 }, // on high blocks before them
  door: { half: 0.72, high: 2.75, floor: 0.32, col: 1.08, r: 0.175 }, niche: { a: [0.56, 0.86], w: 0.56, y0: 1.25, y1: 2.85 },
}
D.arc.a = asin(D.arc.x / D.arc.r)
const A = D.arc, H = D.hall, R = D.round
export function height(x, z) {
  if (abs(x) < 2.25 && z > 3.35) return 0 // the hollow before the door
  return abs(x) < 5.25 && z > -4.9 && z < 4.85 ? null : 0
}
const boxes = { round: [], front: [], halls: [] }
for (let i = 0; i < 6; i++) { const z = R.z - R.r + ((i + 0.5) * 2 * R.r) / 6, w = sqrt(R.r ** 2 - (z - R.z) ** 2); boxes.round.push([0, z, 2 * w, R.r / 3, 0, R.wall + 1.2 * (w / R.r)]) }
for (const s of [-1, 1]) {
  boxes.halls.push([(s * (H.x0 + H.x1)) / 2, (H.front + H.back) / 2, H.x1 - H.x0, H.front - H.back, 0, H.high + 0.5])
  for (const x of D.cols.xs) boxes.halls.push([s * x, D.cols.z, 0.56, 0.56, 0, H.high])
  for (let i = 0; i < 4; i++) { const x = ((i + 0.5) * A.x) / 4, z = A.z - sqrt(A.r ** 2 - x ** 2); boxes.front.push([s * x, (z + R.z) / 2, A.x / 4, z - R.z, 0, A.high]) }
}
const outside = ['round', 'front', 'halls', 'things'].map((piece) => ({ piece }))
const people = [[-0.9, 4.3, 3.0], [1.4, 6.1, 3.5], [-2.6, 6.4, 2.7], [6.0, 4.4, -2.4]]
export default {
  r: 16,
  views: [
    { from: [0.42, 0.22, 1], aim: [0, 3.9, 0], fit: 11, wide: 21 }, { from: [0.02, 0.14, 1], aim: [0, 3.9, 0], fit: 10, wide: 20 }, { from: [0.12, 0.05, 1], aim: [0, 2.2, 1.6], fit: 4.6, wide: 10 },
    { from: [-0.8, 0.75, 0.9], aim: [0, 3.9, 0], fit: 11.5, wide: 21 }, { from: [0.7, 0.4, -1], aim: [0, 3.9, 0], fit: 11, wide: 21 },
  ],
  outside, people, boxes, floor: () => 0,
  inside: {
    r: 18, put: outside, ground: true, floor: height,
    views: [{ name: 'From the Sacra Via', at: [1.4, 10.5], look: [0, 4, 0], fov: 68 }, { name: 'Before the bronze doors', at: [0.4, 5.4], look: [0, 2.3, 0], fov: 74 }, { name: 'The left hall', at: [-5.6, 8.2], look: [-3.4, 2.6, 2], fov: 58 }],
    entrances: [{ name: 'From the street', at: [0, 9] }, { name: 'Before the door', at: [0, 4.6] }, { name: 'Behind', at: [0, -7] }],
    quests: [{ name: 'Before the door', at: [0, 4.4], why: 'The hollow front keeps the wind and the street’s noise out. A good place to hand something over.' }],
    people: people.slice(0, 3), light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
