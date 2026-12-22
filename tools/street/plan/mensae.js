// The bankers' tables before the Basilica Aemilia: their measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (14 x 2.4) is the origin; the front (+z) looks to the square, the shops lie behind (-z). People pass between the tables: 2.4 m.
const { abs } = Math
export const D = { xs: [-5.85, -1.95, 1.95, 5.85], w: 1.5, d: 0.7, h: 0.95, z: 0.5, seat: -0.48 }
export const height = (x, z) => (D.xs.some((t) => abs(x - t) < 1.18) && z > -1.45 && z < 1.3 ? null : 0)
const boxes = { tables: D.xs.map((x) => [x, 0, D.w, 2, 0, 1.1]) }, outside = [{ piece: 'tables' }], people = [[-4.9, 1.9, -2.6], [2.9, 1.9, -2.5], [0, -2.0, 1.5]]
export default {
  r: 13, outside, people, boxes, floor: () => 0,
  views: [{ from: [0.45, 0.35, 1], aim: [0, 0.9, 0], fit: 13, wide: 17 }, { from: [-0.4, 0.3, 1], aim: [-5.7, 0.9, 0], fit: 2.3, wide: 5 }, { from: [-0.5, 0.3, 1], aim: [2, 0.9, 0], fit: 2.3, wide: 5 }, { from: [-0.6, 0.5, -1], aim: [0, 0.9, 0], fit: 13, wide: 17 }],
  inside: {
    r: 15, put: outside, ground: true, floor: height, views: [{ name: 'Along the tables', at: [-8.6, 3.4], look: [0, 0.8, 0.2], fov: 62 }, { name: 'The one that is shut', at: [6.6, 3.6], look: [5.7, 0.8, 0], fov: 60 }],
    entrances: [{ name: 'From the square', at: [0, 4] }, { name: 'From the shops', at: [0, -3] }, { name: 'Between the first two', at: [-3.9, 0] }, { name: 'Between the last two', at: [3.9, 0] }],
    quests: [{ name: 'Before the money changer', at: [-5.85, 2.0], why: 'He can tell where a coin has been.' }, { name: 'At the covered table', at: [5.85, 2.0], why: 'Its owner left before dawn. Who knew?' }],
    people: people.slice(2), light: { day: { lamp: 0.05 }, dusk: { lamp: 1.1 }, night: { lamp: 1.2 } },
  },
}
