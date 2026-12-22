// The fuller's workshop: its variants, a street of them, their signs and solid parts. Metres, front at +z.
const cream = [0xf0dcb4, 0xffffff, 0x2f8fa3], rose = [0xe0a488, 0xf6e6dc, 0xf0b02e], straw = [0xecd09a, 0xffffff, 0xb5402c], pale = [0xe9dcc6, 0xf2ddd0, 0xe58f78], sand = [0xe6c49a, 0xffffff, 0x7f9a44]
const wide3 = (fit, aim, wide) => [{ from: [0.5, 0.62, 1], aim, fit, wide }, { from: [0.12, 0.14, 1], aim, fit: fit - 1, wide: wide - 4 }, { from: [-0.7, 0.5, -1], aim, fit: fit + 1, wide: wide + 2 }]
const hallV = [...wide3(15.5, 2.8, 31), { from: [-0.12, 0.62, 1], aim: [4.3, 0.8, -0.2], fit: 7.5, wide: 17 }]
const narrowV = [{ from: [-0.45, 0.45, 1], aim: 3.2, fit: 12.5, wide: 28 }, { from: [0.12, 0.12, 1], aim: 3.4, fit: 11.5, wide: 25 }, { from: [0.7, 0.4, -1], aim: 3.2, fit: 13.5, wide: 30 }, { from: [-0.35, 0.5, 1], aim: [-3, 1.1, 0.8], fit: 5.5, wide: 14 }]
const courtV = [{ from: [-0.5, 0.75, 1], aim: 1.4, fit: 15.5, wide: 30 }, { from: [-0.25, 0.2, 1], aim: 1.8, fit: 15, wide: 28 }, { from: [-0.6, 0.6, -1], aim: 1.6, fit: 16.5, wide: 32 }, { from: [-0.45, 0.8, 1], aim: [-3.9, 0.8, -1.2], fit: 7.5, wide: 19 }]
const rowV = [{ from: [0.4, 0.42, 1], aim: 3.2, fit: 12, wide: 28 }, { from: [-0.1, 0.12, 1], aim: 3.2, fit: 11, wide: 25 }, { from: [-0.4, 0.75, -1], aim: 2.4, fit: 12.5, wide: 28 }]
export default {
  r: 12.5, views: hallV,
  kinds: [
    { name: 'Hall with a drying terrace, 14 x 12 m', put: [{ piece: 'hall', tints: cream }], people: [[0, 5.5, 3.1], [0.3, 2.3, 0, 0.1], [-2.9, 0.75, 2.6, 3.75]] },
    { name: 'Shop, press and drying loft, 10 x 12 m', r: 11, views: narrowV, put: [{ piece: 'narrow', tints: rose }], people: [[0, 5.0, 3.1], [0.3, 1.75, 0, 0.1]] },
    { name: 'An old courtyard house, converted, 14 x 12 m', views: courtV, put: [{ piece: 'court', tints: straw }], people: [[0, 5.6, 3.1], [0.3, 2.6, 0, 0.1], [-3.1, 3.3, -2.4]] },
    { name: 'A unit for joined rows, 9 m', r: 11, views: rowV, put: [{ piece: 'row', tints: pale }], people: [[2.35, 6.2, 3.1], [2.55, 2.9, 0, 0.1]] },
    { name: 'A street of them', r: 44, views: [{ from: [0.3, 0.36, 1], aim: 3, fit: 40, wide: 70 }, { from: [1, 0.3, 0.7], aim: [8, 3, 1], fit: 26, wide: 50 }, { from: [-1, 0.3, 0.7], aim: [-8, 3, 1], fit: 26, wide: 50 }],
      put: [{ of: 'insula', piece: 'balcony', x: -38.5, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { piece: 'hall', x: -24, tints: sand }, { piece: 'narrow', x: -11, tints: rose }, { piece: 'row', x: -0.5, tints: pale }, { piece: 'row', x: 8.5, flip: true, tints: cream }, { piece: 'court', x: 21, tints: straw }, { of: 'bakery', piece: 'yard', x: 35.5, tints: [0xe6c49a, 0xffffff, 0xb5402c] }],
      people: [[-24, 5.6, 3.1], [-11, 5.3, 3], [1.85, 6.4, 2.6], [6.1, 6.3, 3.1], [21, 5.6, 3.1], [-30.5, 7, 1.2], [28.4, 6.6, -1]] },
  ],
  signs: { hall: [{ text: 'FVLLONES', x: 0, y: 3.8, z: 3.73, w: 2.7, h: 0.5, ink: '#9c2f22', ground: '#f3e2c0' }] },
  // [u, v, width, depth, from, to]
  boxes: {
    hall: [[-2.275, -0.775, 8.35, 8.95, 0, 6.4], [2.99, 0.12, 2.14, 6.35, 0, 1.3], [6.06, 0.05, 1.2, 6.6, 0, 1.4], [4.3, -5.1, 4.8, 0.3, 0, 2.3], [6.55, -4.15, 0.3, 1.7, 0, 1.4], [5.65, -4.2, 1.4, 1.4, 0, 1.9]],
    narrow: [[1.325, -0.875, 6.35, 8.15, 0, 7.6], [-3.31, 0.25, 2.76, 1.2, 0, 1.4], [-3.92, 2.55, 1.56, 1.2, 0, 0.65], [-4.6, -2.65, 0.3, 4.6, 0, 1.8], [-3.2, -4.8, 2.7, 0.3, 0, 1.8], [-3.72, -3.95, 1.3, 1.3, 0, 1.8]],
    court: [[2.175, 2.375, 8.45, 3.25, 0, 4.2], [5.075, -2.32, 2.65, 6.15, 0, 4.8], [-4.0, -2.075, 3.4, 1.25, 0, 1.06], [-3.15, -0.875, 1.7, 1.15, 0, 0.76], [-4.85, -0.875, 1.7, 1.15, 0, 0.46], [-4.0, -2.9, 0.5, 0.42, 0, 1.55], [-2.35, -4.72, 7.9, 1.2, 0, 2.2], [2.67, -5.25, 2.15, 0.3, 0, 2.2], [-6.5, -0.7, 0.3, 9.2, 0, 1.05], [-5.48, 3.9, 2.27, 0.3, 0, 1.05], [-4.95, 2.75, 1.4, 1.4, 0, 1.9], [-6.02, -2.85, 0.6, 0.6, 0, 3.4], [-1.95, -2.85, 0.6, 0.6, 0, 3.4], [-1.95, -0.4, 0.6, 0.6, 0, 3.4], [-6.02, -0.4, 0.6, 0.6, 0, 3.4]],
    row: [[0, -0.05, 9, 3.7, 0, 7.3], [2.16, 3.05, 4.68, 2.5, 0, 7.3], [-4.31, 3.05, 0.38, 2.5, 0, 7.3], [-2.15, 2.5, 3.95, 1.3, 0, 1.4], [0, -3.9, 9, 4.1, 0, 2.3]],
  },
  floor: { row: (u, v) => (u > -4.12 && u < -0.18 && v > 1.8 && v < 4.3 ? 0.06 : 0) },
  doors: { hall: [[0, 5.3]], narrow: [[0, 5.0]], court: [[0, 5.5]], row: [[2.35, 5.8]] },
}
