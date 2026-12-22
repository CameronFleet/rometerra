// The Temple of Antoninus and Faustina on the Sacra Via: its measures (the model reads them from here too), what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (9.7 x 9) is the origin; the front, with the steep stair, looks to +z, to the street. About 0.4 of the real size; the room is cut short. Seen from the street only, nobody goes up.
const { abs } = Math
export const D = {
  podium: { x: 4.32, back: -4.0, front: 1.42, high: 1.95 }, stair: { half: 3.32, n: 12, tread: 0.25, foot: 4.17 },
  cols: { xs: [-3.8, -2.32, -0.84, 0.84, 2.32, 3.8], z: 0.92, gap: 1.42, deep: 2, h: 6.5, r: 0.285 }, // six across, two more behind each corner
  room: { x: 4.02, front: -2.3, back: -3.88, thick: 0.4, door: { half: 0.86, high: 4.3 } },
  beams: { x: 4.05, front: 1.17, back: -3.88, high: 1.24 }, slope: 0.42, out: 0.52, altar: { z: 2.95, w: 1.35, d: 1.0 },
}
D.eave = D.podium.high + D.cols.h + D.beams.high * 1.02
export const height = (x, z) => (abs(x) < 5.15 && z > -4.9 && z < 4.85 ? null : 0)
const P = D.podium, S = D.stair, top = D.eave + 1.6
const boxes = { podium: [[0, (P.back + P.front) / 2, 2 * P.x, P.front - P.back, 0, P.high], [0, (P.front + S.foot) / 2, 2 * P.x, S.foot - P.front, 0, 1.2]], temple: [[0, (D.room.front + D.room.back) / 2, 2 * D.room.x, D.room.front - D.room.back, P.high, D.eave], ...D.cols.xs.map((x) => [x, D.cols.z, 0.6, 0.6, P.high, P.high + D.cols.h])], roof: [[0, (D.beams.front + D.beams.back) / 2, 2 * D.beams.x, D.beams.front - D.beams.back, D.eave - 1.2, top]] }
const outside = ['podium', 'temple', 'roof', 'things'].map((piece) => ({ piece }))
const people = [[-2.2, 5.9, 2.9], [1.5, 6.6, 3.4], [2.5, 5.5, 2.8], [-5.8, 3.6, 2.2]]
export default {
  r: 17,
  views: [
    { from: [0.42, 0.14, 1], aim: [0, 5.8, 0], fit: 13, wide: 27 }, { from: [0.03, 0.08, 1], aim: [0, 5.8, 0], fit: 12, wide: 26 }, { from: [1, 0.12, 0.35], aim: [0, 7.4, -0.6], fit: 9.5, wide: 20 },
    { from: [0.2, 0.2, 1], aim: [0, 2.2, 2.5], fit: 7.4, wide: 15 }, { from: [-1, 0.5, -0.9], aim: [0, 5.6, 0], fit: 15, wide: 28 },
  ],
  outside, people, boxes, floor: () => 0,
  inside: {
    r: 19, put: outside, ground: true, floor: height,
    views: [{ name: 'From the Sacra Via', at: [2.4, 11.5], look: [0, 6.2, 0], fov: 70 }, { name: 'At the altar', at: [-1.3, 6.4], look: [0.4, 4.2, 0], fov: 76 }, { name: 'The griffins', at: [8.6, 1.2], look: [4, 8, -1.2], fov: 56 }],
    entrances: [{ name: 'From the street', at: [0, 9] }, { name: 'Behind', at: [0, -7] }],
    quests: [{ name: 'The foot of the stair', at: [0, 5.6], why: 'The altar stands on the steps, close to the street. Whoever brings something for the empress waits here.' }],
    people: people.slice(1), light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
