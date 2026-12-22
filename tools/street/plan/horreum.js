// The warehouse: where things stand in the gallery and in the game. Metres, front at +z.
const OCHRE = 0xe6b878, CREAM = 0xf2dcae, ROSE = 0xdc9a74, STRAW = 0xe9c88c, SAND = 0xd9b083
const grainV = [{ from: [0.62, 0.42, 1], aim: 3, fit: 17, wide: 32 }, { from: [-0.1, 0.12, 1], aim: 3, fit: 15, wide: 28 }, { from: [-1, 0.5, -0.8], aim: 3, fit: 19, wide: 34 }]
const oilV = [{ from: [0.62, 0.38, 1], aim: 3.2, fit: 14, wide: 30 }, { from: [-0.12, 0.12, 1], aim: 3.4, fit: 12.5, wide: 27 }, { from: [-1, 0.5, -0.8], aim: 3.2, fit: 16, wide: 32 }]
const rowV = [{ from: [0.5, 0.42, 1], aim: 3, fit: 30, wide: 60 }, { from: [0.15, 0.13, 1], aim: [0, 3.2, 4], fit: 17, wide: 34 }, { from: [-0.6, 0.5, -1], aim: 3, fit: 34, wide: 60 }]
const courtV = [{ from: [0.42, 0.55, 1], aim: 2.5, fit: 42, wide: 66 }, { from: [0.12, 0.09, 1], aim: [0, 3.8, 12], fit: 16, wide: 34 }, { from: [0.1, 1.15, 1], aim: [0, 1, 0], fit: 36, wide: 60 }, { from: [-0.8, 0.45, -1], aim: 3, fit: 46, wide: 66 }]
const laneV = [{ from: [0.55, 0.42, 1], aim: 3, fit: 60, wide: 96 }, { from: [1, 0.16, 0.55], aim: [4, 3, 8], fit: 34, wide: 60 }]
const F1 = 3.85, F2 = 1.55, F4 = 12.75
export default {
  before: 'horreum.jpg',
  r: 13, views: grainV,
  kinds: [
    { name: "Grain dealer's store, 14 x 12 m", r: 13, views: grainV, put: [{ piece: 'grain', tints: [OCHRE] }], people: [[0, 2.35, 0, 0.08], [-0.6, 5.7, 3.1], [4.9, 5.7, 2.6]] },
    { name: "Oil dealer's store, 10 x 12 m", r: 12, views: oilV, put: [{ piece: 'oil', tints: [ROSE] }], people: [[0.1, 2.55, 0, 0.12], [0.3, 5.3, 3.1]] },
    { name: 'Lock-up row for the quay, 24 x 14 m', r: 21, views: rowV, put: [{ piece: 'row', tints: [CREAM] }], people: [[1.9, 6.9, 0.4], [-7.2, 9.2, 2.8], [9.75, 5.5, 3.1, 0.85]] },
    { name: 'Courtyard warehouse, 42 x 26 m', r: 32, views: courtV, put: [{ piece: 'court', tints: [STRAW] }], people: [[-2.6, 14.4, 0.2], [2.9, 15.6, 2.7], [-4.6, -0.6, 1, 0.02], [7, -0.4, -0.6, 0.02], [6.2, 16.6, -2]] },
    { name: 'A street of stores', r: 36, views: [{ from: [0.5, 0.4, 1], aim: 3, fit: 46, wide: 74 }, { from: [0.9, 0.18, 0.6], aim: [6, 3, 2], fit: 26, wide: 50 }],
      put: [{ piece: 'grain', x: -25, tints: [ROSE] }, { piece: 'oil', x: -12.4, tints: [CREAM] }, { piece: 'grain', x: 0.2, flip: true, tints: [STRAW] }, { piece: 'oil', x: 12.8, flip: true, tints: [OCHRE] }, { piece: 'grain', x: 25.4, tints: [SAND] }], people: [[-12.4, 5.3, 3.1], [0, 5.7, 3.1], [8, 7, 1.4]] },
    { name: 'A quay lane at Ostia', r: 62, views: laneV,
      put: [{ piece: 'row', x: -45, tints: [CREAM] }, { piece: 'row', x: -21, flip: true, tints: [ROSE] }, { piece: 'row', x: 3, tints: [OCHRE] }, { piece: 'court', x: 39.5, z: -6.2, tints: [STRAW] }], people: [[-20, 9, 2], [4.4, 8.6, 2.8], [39, 9.4, 0]] },
  ],
  signs: {
    grain: [{ text: 'FRVMENTVM', x: 0, y: 3.6, z: F1 + 0.115, w: 3.2, h: 0.55, ink: '#8f2018', ground: '#f3dfae' }],
    oil: [{ text: 'OLEVM', x: 0, y: 5.05, z: F2 + 0.115, w: 2.6, h: 0.6, ink: '#8f2018', ground: '#f3dfae' }],
    court: [{ text: 'HORREA', x: 0, y: 6.25, z: F4 + 0.105, w: 4, h: 0.85, ink: '#8f2018', ground: '#f3dfae' }],
  },
  // [u, v, width, depth, from, to]
  boxes: {
    grain: [[0, -0.75, 12.2, 9.2, 0, 7.4], [-4.1, 4.55, 2.3, 1.45, 0, 0.75], [4.1, 4.25, 2.5, 0.8, 0, 0.75], [-2.6, 4.6, 0.8, 1.5, 0, 0.8], [2.4, 4.25, 0.8, 0.8, 0, 0.8]],
    oil: [[0, -1.95, 8.4, 7, 0, 7.6], [0, 3.5, 8.5, 0.9, 0, 3.1], [3.5, 4.7, 1.2, 1.2, 0, 1.1]],
    row: [[0, -0.95, 24, 10.9, 0, 8], [-7.675, 5.5, 8.65, 2, 0, 0.85], [7.675, 5.5, 8.65, 2, 0, 0.85]],
    court: [
      [-11.075, 9.1, 18.85, 6.4, 0, 7.6], [11.075, 9.1, 18.85, 6.4, 0, 7.6], [0, -9.1, 41, 6.4, 0, 7.6], [-17.4, 0, 6.2, 11.8, 0, 6], [17.4, 0, 6.2, 11.8, 0, 6],
      [-2.6, 9.275, 1.9, 6.95, 0, 9], [2.6, 9.275, 1.9, 6.95, 0, 9],
...Array.from({ length: 9 }, (_, i) => -12.1 + i * 3.025).flatMap((u) => (Math.abs(u) < 0.1 ? [-1] : [-1, 1]).map((t) => [u, t * 3.92, 0.6, 0.6, 0, 3])), // the columns
      ...[-1, 1].flatMap((t) => [-1, 1].map((q) => [t * 12.32, q * 1.233, 0.6, 0.6, 0, 3])),
      [9.4, -0.6, 1.4, 1.4, 0, 1.2], [11, -0.4, 1.4, 1.4, 0, 1.2], [-9.4, -0.9, 1.6, 1.2, 0, 1], [-1.3, 6.9, 0.5, 1.5, 0, 0.5],
    ],
  },
  // The courtyard's walk is a low step up (0.35 m) all round, broken at the gate.
  floor: { court: (u, v) => { const U = Math.abs(u), V = Math.abs(v); return U < 14.3 && V < 5.9 && (U > 12.1 || V > 3.7) && !(v > 0 && U < 1.9) ? 0.35 : 0 } },
  doors: { grain: [[0, 5.4]], oil: [[0, 5.2]], row: [[0, 5.4]], court: [[0, 14]] },
}
