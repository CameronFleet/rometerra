// The spring of Juturna, between the temple of Castor and the shrine of Vesta: its measures (the model reads them from here too), what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (6.25 x 6.25) is the origin. The basin lies to -z, where the street comes in from the square; the little shrine, the altar and the well stand behind it, to +z, and the shrine looks at the water.
const { abs } = Math
export const D = {
  pool: { x: 2.98, z0: -3.02, z1: 0.62, rim: 0.42, high: 0.56, water: 0.36 },
  base: { x: 1.5, z0: -1.95, z1: -0.1, high: 0.8 }, twin: { h: 1.72, x: 1.12, z: -1.0 }, horse: { k: 1.22, x: 0.48, z: -0.98 },
  shrine: { x: 1.9, z: 2.13, w: 2.0, d: 1.66, foot: 0.45, col: 2.15, beam: 0.42, slope: 0.42 }, // faces -z
  altar: { x: 0.12, z: 1.95, w: 0.95, d: 0.7, h: 1.05 }, well: { x: -1.75, z: 1.95, r: 0.46, h: 0.8 },
}
const P = D.pool, S = D.shrine, A = D.altar, W = D.well
// Nobody walks on the lot: basin, shrine, altar and well fill it. Round it the ground is free.
export const height = (x, z) => (abs(x) < 3.45 && abs(z) < 3.45 ? null : 0)
const boxes = { basin: [[0, (P.z0 + P.z1) / 2, 2 * P.x, P.z1 - P.z0, 0, P.high]], twins: [[0, (D.base.z0 + D.base.z1) / 2, 2 * D.base.x, D.base.z1 - D.base.z0, 0, 2.5]], shrine: [[S.x, S.z, S.w, S.d, 0, 3.6], [A.x, A.z, A.w, A.d, 0, A.h], [W.x, W.z, 1.1, 1.1, 0, W.h]] }
const put = [{ piece: 'basin' }, { piece: 'twins' }, { piece: 'shrine' }, { piece: 'people' }]
const people = [[3.9, -4.3, -0.7], [-3.9, 3.6, 2.2], [4.0, 0.2, -1.4]]
export default {
  r: 11,
  views: [
    { from: [-0.42, 0.42, -1], aim: [0, 1.4, -0.4], fit: 7.6, wide: 15 }, { from: [0.1, 0.16, -1], aim: [0, 1.6, 0], fit: 7.2, wide: 14 }, { from: [-0.7, 0.5, 1], aim: [0, 1.4, 0.4], fit: 8, wide: 15 },
    { from: [-0.5, 0.25, -1], aim: [0, 1.7, -1.1], fit: 4, wide: 8 }, { from: [1, 0.5, -0.5], aim: [0, 1.4, 0], fit: 8, wide: 15 },
  ],
  outside: put, people, boxes, floor: () => 0,
  inside: {
    r: 14, put, ground: true, floor: height,
    views: [{ name: 'The twins at the water', at: [-2.6, -6.4], look: [0, 1.5, -0.9], fov: 58 }, { name: 'The shrine across the basin', at: [0.6, -5.2], look: [1.4, 1.8, 1.5], fov: 62 }, { name: 'The well and the altar', at: [-3.8, 4.6], look: [0, 1, 1.4], fov: 62 }],
    entrances: [{ name: 'From the square', at: [0, -8] }, { name: 'From the Palatine side', at: [0, 7] }],
    quests: [{ name: 'At the water’s edge', at: [-1.2, -4.1], why: 'Women fill their jars here and hear everything first. Two strangers once brought news of a victory to this spot.' }, { name: 'By the well', at: [-2.2, 3.8], why: 'Out of sight of the square. A sick man waits for a jar of the water that is said to heal.' }],
    people: people.slice(1), light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
