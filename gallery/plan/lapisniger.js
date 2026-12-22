// The Black Stone on the Comitium: its measures (the model reads them from here too), what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (4.4 x 3.4) is the origin; the front (+z) looks to the square. Fenced: nobody walks on it.
const { abs } = Math
export const D = { x: 2.1, z: 1.6, wall: 0.2, high: 0.62, post: 0.86, dark: { x: 1.9, z: 1.4, y: 0.06 }, lion: { x: 1.78, z: 1.28, long: 0.72 } }
export const height = (x, z) => (abs(x) < 2.6 && abs(z) < 2.1 ? null : 0)
const boxes = { stone: [[0, 0, 2 * D.x, 2 * D.z, 0, D.high]] }, outside = [{ piece: 'stone' }], people = [[-1.9, 3.1, 2.8], [3.2, 0.6, -1.7]]
export default {
  r: 9, outside, people, boxes, floor: () => 0,
  views: [{ from: [0.45, 0.6, 1], aim: [0, 0.4, 0], fit: 4.6, wide: 8 }, { from: [0, 1.4, 1], aim: [0, 0.2, 0], fit: 4.4, wide: 7.6 }, { from: [0.6, 0.25, 1], aim: [1.5, 0.7, 1.2], fit: 1.8, wide: 3.4 }, { from: [-1, 0.5, -0.7], aim: [0, 0.4, 0], fit: 4.6, wide: 8 }],
  inside: {
    r: 11, put: outside, ground: true, floor: height, views: [{ name: 'Before the black stones', at: [0.8, 4.2], look: [0, 0.3, 0], fov: 64 }], entrances: [{ name: 'From the square', at: [0, 5] }, { name: 'Behind', at: [0, -4] }],
    quests: [{ name: 'At the parapet', at: [0, 2.9], why: 'Nobody steps over it. Ask three people what lies below and you get three answers.' }], people: people.slice(1), light: { day: { lamp: 0.05 }, dusk: { lamp: 1.1 }, night: { lamp: 1.2 } },
  },
}
