// The Arch of Augustus beside the temple of Castor: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (12.4 x 4.3) is the origin; the lane runs through the middle way along z; +z looks to the Palatine, -z to the square. The ruin's plan at 0.7, its middle way widened to 4.1 m.
const { abs } = Math
export const D = {
  r: 2.05, spring: 3.95, ring: 0.36, mid: { x: 3.5, z: 1.74 }, side: { x0: 3.5, way: 5.1, x: 5.93, z: 1.4, high: 2.95 }, // half widths: middle way, middle block, side way, outer pier
  foot: 0.62, beam: 6.72, eaves: 7.62, attic: 9.05, // of the middle block
  low: { beam: 3.5, eaves: 4.26, top: 5.0 }, // of the wings
  horses: { k: 1.12, z: 0.62 },
}
export function height(x, z) {
  const ax = abs(x), az = abs(z)
  if (az < 2.55) return ax < D.r - 0.36 ? 0 : ax < 6.55 ? null : 0
  return 0
}
const boxes = []
for (const s of [-1, 1]) {
  boxes.push([(s * (D.r + D.mid.x)) / 2, 0, D.mid.x - D.r, 2 * D.mid.z, 0, D.beam], [(s * (D.side.way + D.side.x)) / 2, 0, D.side.x - D.side.way, 2 * D.side.z, 0, D.low.top], [(s * (D.side.x0 + D.side.way)) / 2, 0, 1.6, 2 * D.side.z, D.side.high, D.low.top])
  boxes.push([(s * (D.side.x0 + D.side.way)) / 2, 0, 1.6, 2.2, 0, 1.2], [s * 4.75, 0, 0.8, 0.8, D.low.top, D.low.top + 2.3])
}
boxes.push([0, 0, 2 * D.r, 2 * D.mid.z, D.spring + D.r, D.beam], [0, 0, 2 * D.mid.x + 0.5, 2 * D.mid.z + 0.5, D.beam, D.attic], [0, 0, 4, 3, D.attic, D.attic + 2.6])
const put = [{ piece: 'arch' }, { piece: 'bronzes' }]
const people = [[0.8, -4.8, 0.3], [-1.0, 0.7, 2.9], [2.6, 4.9, -2.6], [-4.6, -3.7, 0.2]]
export default {
  r: 17,
  views: [
    { from: [0.36, 0.12, 1], aim: [0, 5.6, 0], fit: 15, wide: 29 }, { from: [-0.4, 0.1, -1], aim: [0, 5.6, 0], fit: 15.5, wide: 29 }, { from: [0.02, 0.05, 1], aim: [0, 8.6, 0], fit: 8.4, wide: 17 },
    { from: [1, 0.2, 0.3], aim: [4.4, 3.2, 0], fit: 7.4, wide: 15 }, { from: [1, 0.6, 1], aim: [0, 5.6, 0], fit: 16, wide: 29 },
  ],
  outside: put, people, boxes: { arch: boxes }, floor: () => 0,
  inside: {
    r: 19, put, ground: true, floor: height,
    views: [
      { name: 'From the square', at: [-1.4, -11.5], look: [0, 6, 0], fov: 68 }, { name: 'From the spring', at: [1.6, 11], look: [0, 6, 0], fov: 68 },
      { name: 'Under the coffers', at: [0.3, 1.6], look: [0, 5.7, -0.5], fov: 76 }, { name: 'The lists on the end wall', at: [9.6, 1.1], look: [5.9, 2.5, 0], fov: 60 },
    ],
    entrances: [{ name: 'From the square', at: [0, -9] }, { name: 'From the spring', at: [0, 9] }, { name: 'Round the end', at: [8.2, 0] }],
    quests: [
      { name: 'Under the arch', at: [0, 0], why: 'Whoever goes from the square to the spring or to Vesta comes through here.' },
      { name: 'Before the lists', at: [7.4, 0], why: 'Every consul since the kings, year by year. Someone looks for a name that has been scratched out.' },
    ],
    people: people.slice(0, 3), light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
