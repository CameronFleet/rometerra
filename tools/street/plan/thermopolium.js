// The snack bars: variants, a street of them, their signs and solid parts.
const sand = [0xecc98f, 0xffffff, 0xb5402c], rose = [0xdf9f7c, 0xf6e6dc, 0x2f7f8c], cream = [0xf4e2bc, 0xffffff, 0xc9922f], blush = [0xe7b27c, 0xf2ddd0, 0x7c2f3a]
const one = (fit, aim, wide, near = 8.6) => [{ from: [0.62, 0.36, 1], aim, fit, wide }, { from: [0.22, 0.3, 1], aim: [0, 2, 3.6], fit: near, wide: 15 }, { from: [-0.75, 0.3, 1], aim, fit, wide }]
const block = (x, z, w, d, h, y = 0) => [x, z, w, d, y, h]
export default {
  before: 'thermopolium.jpg',
  r: 11,
  views: one(15.5, 2.9, 30),
  kinds: [
    { name: 'The corner bar', put: [{ piece: 'corner', tints: sand }], people: [[0.35, 2.4, 0, 0.08], [1.7, 5.2, 3.3], [5.2, 2.2, -1.6], [4.95, -4.6, 0.2]] },
    { name: 'Rooms to rent above', put: [{ piece: 'rooms', tints: rose }], views: one(12.5, 4.1, 28, 7.6), people: [[-0.3, 2.4, 0, 0.08], [1.2, 5.1, 3.3]] },
    { name: 'The tavern with a vine yard', put: [{ piece: 'vine', tints: cream }], views: [...one(15.5, 2.3, 30, 7.4), { from: [1, 0.24, 0.62], aim: [3.6, 1.7, -0.4], fit: 10.5, wide: 18 }], people: [[-0.6, 2.3, 0, 0.08], [0.9, 5.0, 3.3], [3.4, 2.5, -1.8]] },
    { name: 'A unit for joined rows', put: [{ piece: 'row', tints: blush }], views: one(12.5, 3.8, 28, 8), people: [[0.1, 2.3, 0, 0.08], [-1.5, 5.2, 2.9], [3.1, 1.6, 0.4, 0.08]] },
    { name: 'A street of them', r: 32, put: [
      { piece: 'corner', x: -20.5, flip: true, tints: sand }, { piece: 'row', x: -9, tints: blush }, { piece: 'row', x: 0, flip: true, tints: [0xf0d6a4, 0xffffff, 0x2f7f8c] }, { piece: 'rooms', x: 10, tints: rose }, { piece: 'vine', x: 22.5, tints: cream }],
      views: [{ from: [0.25, 0.26, 1], aim: 3, fit: 40, wide: 60 }, { from: [-1, 0.2, 0.62], aim: [-8, 2.5, 0], fit: 26, wide: 50 }, { from: [1, 0.3, 0.6], aim: [12, 2.5, 0], fit: 26, wide: 50 }],
      people: [[-20.5, 5.3, 3], [-8.5, 5.3, 3.1], [-0.8, 5.3, 3], [10.4, 5.2, 3.1], [22.5, 5.2, 3], [-9.2, 2.3, 0, 0.08], [9.8, 2.4, 0, 0.08]] },
    { name: 'Among the neighbours', r: 34, put: [
      { of: 'insula', piece: 'balcony', x: -25, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { piece: 'corner', x: -10.8, tints: sand }, { piece: 'rooms', x: 2.4, tints: rose }, { of: 'horreum', piece: 'grain', x: 14.6, tints: [0xdc9a74] }, { piece: 'vine', x: 29, tints: cream }],
      views: [{ from: [0.3, 0.3, 1], aim: 4, fit: 42, wide: 66 }, { from: [-0.9, 0.24, 0.8], aim: [-14, 3.5, 0], fit: 27, wide: 50 }, { from: [0.9, 0.24, 0.8], aim: [18, 3, 0], fit: 27, wide: 50 }],
      people: [[-10.5, 5.3, 3.1], [-24.5, 6.6, 3], [2.9, 5.2, 3.1], [29.2, 5.2, 3.1], [-11.2, 2.5, 0, 0.08], [2.1, 2.4, 0, 0.08], [28.4, 2.3, 0, 0.08]] },
  ],
  signs: {
    corner: [{ text: 'ASSIBVS HIC BIBITVR\nDVPVNDIVM SI DEDERIS\nMELIORA BIBES\nQVARTVS SI DEDERIS\nVINA FALERNA BIBES', x: -5.22, y: 2.38, z: 4.13, w: 2.3, h: 1.7, ink: '#8f2018', ground: '#f6e7c4' }],
    rooms: [{ text: 'HOSPITIVM HIC LOCATVR', x: -0.3, y: 4.74, z: 4.05, w: 3.3, h: 0.34, ink: '#8f2018' }],
    row: [{ text: 'PHOENIX FELIX ET TV', x: 0, y: 5.06, z: 4.03, w: 3.4, h: 0.36, ink: '#8f2018' }],
  },
  boxes: {
    corner: [block(-1.52, -2.65, 9.85, 5.3, 5), block(-5.08, 2.05, 2.75, 4.1, 5), block(0, 3.64, 5.4, 0.9, 1.1), block(2.94, 2.1, 0.9, 2.2, 1.1), block(3.05, 3.65, 0.8, 0.95, 5), block(3.82, -2.9, 0.5, 3.2, 0.6), block(4.85, -2.7, 1.2, 1.2, 1)],
    rooms: [block(-0.45, -2.35, 7.3, 5.1, 7.4), block(0, 3.57, 5, 0.9, 1.1), block(2.07, 2, 0.9, 2.3, 1.1), block(2.85, 2.1, 0.7, 3.8, 7.4), block(-3.82, 2.1, 0.55, 3.8, 7.4), block(3.88, 0.2, 1.3, 6.6, 4.5)],
    vine: [block(-0.8, -1.55, 6.4, 2.1, 4), block(-3.55, 1.7, 0.9, 4.4, 4), block(0, 3.47, 3.8, 0.9, 1.1), block(1.98, 1.9, 0.9, 2.6, 1.1), block(2.15, 3.55, 0.5, 0.75, 4), block(-5.2, 0.05, 2.5, 4.9, 3.3), block(5.4, 4.3, 2.7, 0.3, 1.05), block(6.6, -0.6, 0.3, 9.8, 1.15), block(0.1, -5.5, 13.2, 0.3, 2), block(-6.3, -3.95, 0.3, 3, 2), block(4.6, -4.75, 3.8, 1, 0.8), block(3.2, -3.05, 1, 2.35, 0.8), block(6, -3.05, 1, 2.35, 0.8), block(4.6, -3.1, 1.2, 1.2, 0.8), block(4.95, 1.4, 1.2, 1.2, 1)],
    row: [block(0, -2.65, 9, 5.3, 7.1), block(-3.5, 2, 2, 4, 7.1), block(4.06, 2, 0.88, 4, 7.1), block(0, 3.57, 5, 0.9, 1.1), block(-2.07, 2.4, 0.9, 1.6, 1.1), block(2.07, 2.4, 0.9, 1.6, 1.1)],
  },
  // the bar rooms stand a hand's breadth above the street
  floor: {
    corner: (u, v) => (u > -3.7 && u < 3.4 && v > 0 && v < 4.2 ? 0.08 : 0), rooms: (u, v) => (u > -3.55 && u < 2.5 && v > 0.2 && v < 4.1 ? 0.08 : 0),
    vine: (u, v) => (u > -3.1 && u < 2.4 && v > -0.5 && v < 4 ? 0.08 : 0), row: (u, v) => (u > -2.5 && u < 3.62 && v > 0 && v < 4.1 ? 0.08 : 0),
  },
  doors: { corner: [[-3.2, 4.2], [3.5, 0.5]], rooms: [[-3.05, 4.1], [3.88, 3.9]], vine: [[-2.5, 4], [3.3, 4.4]], row: [[3.05, 4.1], [-3.62, 4.1]] },
}
