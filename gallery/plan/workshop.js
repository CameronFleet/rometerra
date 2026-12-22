// The workshops: a smith, a carpenter, a potter and a coppersmith's row unit; a street of them, their signs and solid parts. Metres, front at +z.
const cream = [0xf0dcb4, 0xffffff, 0x2f8fa3], rose = [0xdfa58c, 0xf6e6dc, 0xb5402c], straw = [0xecd09a, 0xffffff, 0x2f7f8c], pale = [0xe9dcc6, 0xf2ddd0, 0xe58f78], sand = [0xe6c49a, 0xffffff, 0xc9922f]
const smithyV = [{ from: [0.5, 0.62, 1], aim: 1.8, fit: 15.5, wide: 31 }, { from: [0.12, 0.14, 1], aim: 2.4, fit: 14.5, wide: 27 }, { from: [-0.7, 0.5, -1], aim: 1.8, fit: 16.5, wide: 33 }, { from: [0.15, 0.6, 1], aim: [4.4, 0.9, -1.2], fit: 6.5, wide: 17 }]
const carpenterV = [{ from: [0.5, 0.5, 1], aim: 3.2, fit: 12.5, wide: 28 }, { from: [0.12, 0.12, 1], aim: 3.4, fit: 11.5, wide: 25 }, { from: [0.7, 0.45, -1], aim: 3, fit: 13.5, wide: 30 }, { from: [0.45, 0.5, 1], aim: [3.2, 1.7, -0.5], fit: 6, wide: 15 }]
const potterV = [{ from: [-0.5, 0.7, 1], aim: 1.3, fit: 15.5, wide: 30 }, { from: [-0.12, 0.16, 1], aim: 1.8, fit: 14.5, wide: 27 }, { from: [-0.6, 0.6, -1], aim: 1.4, fit: 16.5, wide: 32 }, { from: [-0.2, 0.6, 1], aim: [-4.2, 1, 0], fit: 6.5, wide: 17 }]
const rowV = [{ from: [0.4, 0.42, 1], aim: 3.6, fit: 12, wide: 28 }, { from: [-0.1, 0.1, 1], aim: 2.4, fit: 9.5, wide: 20 }, { from: [-0.4, 0.75, -1], aim: 2.4, fit: 12.5, wide: 28 }]
export default {
  before: 'workshop.jpg',
  r: 12.5, views: smithyV,
  kinds: [
    { name: 'A blacksmith and wheel yard, 14 x 12 m', put: [{ piece: 'smithy', tints: cream }], people: [[0, 5.5, 3.1], [0.3, 2.45, 0, 0.1]] },
    { name: 'A carpenter, 10 x 12 m', r: 11, views: carpenterV, put: [{ piece: 'carpenter', tints: straw }], people: [[0, 5.0, 3.1], [0.35, 1.95, 0, 0.1]] },
    { name: 'A potter with a kiln, 14 x 12 m', views: potterV, put: [{ piece: 'potter', tints: rose }], people: [[0, 5.5, 3.1], [0.3, 2.45, 0, 0.1]] },
    { name: 'A coppersmith, a unit for joined rows', r: 11, views: rowV, put: [{ piece: 'row', tints: pale }], people: [[2.3, 6.0, 3.1], [2.55, 2.9, 0, 0.1]] },
    { name: 'A street of them', r: 44, views: [{ from: [0.3, 0.36, 1], aim: 3, fit: 40, wide: 70 }, { from: [1, 0.3, 0.7], aim: [8, 3, 1], fit: 26, wide: 50 }, { from: [-1, 0.3, 0.7], aim: [-8, 3, 1], fit: 26, wide: 50 }],
      put: [{ of: 'insula', piece: 'balcony', x: -38.5, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { piece: 'smithy', x: -24, tints: sand }, { piece: 'carpenter', x: -11, tints: pale }, { piece: 'row', x: -0.5, tints: rose }, { piece: 'row', x: 8.5, flip: true, tints: cream }, { piece: 'potter', x: 21, tints: straw }, { of: 'fullonica', piece: 'narrow', x: 34.5, tints: [0xe0a488, 0xf6e6dc, 0xf0b02e] }],
      people: [[-24, 5.6, 3.1], [-11, 5.3, 3], [1.8, 6.4, 2.6], [6.2, 6.3, 3.1], [21, 5.6, 3.1], [-30.5, 7, 1.2], [28.4, 6.6, -1]] },
  ],
  signs: {
    smithy: [{ text: 'FERRARIVS', x: 0, y: 3.42, z: 3.88, w: 2.5, h: 0.42, ink: '#f7dfa8', ground: '#6f2a20' }],
    potter: [{ text: 'VASA · LVCERNAE', x: 0, y: 3.28, z: 3.93, w: 2.7, h: 0.36, ink: '#9c2f22', ground: '#f3e2c0' }],
  },
  // [u, v, width, depth, from, to, turn]
  boxes: {
    smithy: [[-2.25, 1.2, 8.4, 5.3, 0, 5.1],
      [-6.33, -3.525, 0.24, 4.15, 0, 3.2], [-3.9, -5.48, 5.1, 0.24, 0, 2.5], [-4.0, -3.5, 3.5, 3.0, 0, 1.3], [-1.43, -3.65, 0.2, 0.2, 0, 2.3], [-3.9, -3.525, 5.8, 4.8, 2.23, 3.5], // the coal shed: walls, heap, post, roof
      [6.65, -2.37, 0.3, 6.55, 0, 1.6], [3.52, -5.6, 5.95, 0.3, 0, 2.4], [-1.02, -5.6, 0.65, 0.3, 0, 2.4], [-0.07, -5.6, 1.22, 0.2, 0, 2.1], [4.45, -4.5, 2.5, 1.9, 0, 6.9], [2.3, -4.4, 1.9, 0.85, 0, 1.7], [1.02, -4.4, 0.6, 0.6, 0, 1.9], [3.0, -5.05, 0.6, 0.6, 0, 0.5], [4.12, -1.87, 2.6, 0.95, 0, 2.2], [5.98, -2.0, 0.86, 1.7, 0, 0.65], [4.7, 0.7, 2.44, 2.44, 0, 0.6], [4.7, 2.85, 1.76, 1.76, 0, 0.85], [6.2, -0.02, 0.55, 1.76, 0, 1.8], [2.36, 3.3, 0.75, 0.75, 0, 0.6]],
    carpenter: [[-1.375, -0.75, 6.25, 8.1, 0, 7.6], [-1.375, -0.55, 6.4, 8.55, 3.1, 7.6], [-1.375, 4.75, 2.3, 0.5, 3.95, 4.75], // the house, its upper floor stepping out, the hoisted boards
      [4.76, -2.2, 0.3, 5.5, 0, 1.7], [3.25, -4.8, 3.0, 0.3, 0, 1.7], [3.5, -2.6, 1.46, 3.0, 0, 4.8], [3.5, -2.6, 0.45, 3.7, 2.3, 2.7], [4.32, 1.85, 0.7, 2.1, 0, 1.3], [3.69, 1.93, 0.62, 0.7, 0, 2.2], [2.08, 1.43, 0.68, 3.2, 0, 3.2], [2.1, 3.7, 0.66, 0.66, 0, 0.6]],
    potter: [[2.25, 2.1, 8.4, 3.6, 0, 3.7],
      [2.475, -5.52, 8.05, 0.26, 0, 3.4], [-1.42, -4.3, 0.26, 2.7, 0, 3.1], [6.37, -4.3, 0.26, 2.7, 0, 3.1], [0.475, -3.04, 0.2, 0.2, 0, 2.4], [2.475, -3.04, 0.2, 0.2, 0, 2.4], [4.475, -3.04, 0.2, 0.2, 0, 2.4], [0.75, -5.05, 3.7, 0.5, 0, 2.1], [3.97, -5.1, 1.4, 0.65, 0, 1.5], [2.475, -4.1, 8.75, 3.1, 2.23, 3.5], // the drying shed: walls, posts, shelves, jars, roof
      [-6.75, -2.25, 0.3, 6.7, 0, 1.5], [-4.1, -5.6, 5.0, 0.3, 0, 1.5], [-4.8, -2.85, 3.3, 3.3, 0, 3.3], [-4.8, -0.98, 1.75, 0.6, 0, 1.3], [-3.9, 0.05, 1.0, 0.95, 0, 2.2], [-6.05, 0.05, 0.95, 1.2, 0, 0.8], [-4.3, 2.4, 1.2, 1.2, 0, 1.4], [-4.35, 1.6, 0.8, 0.8, 0, 2.0], [-5.2, 2.25, 0.7, 1.3, 0, 0.5], [-6.17, 2.5, 0.95, 2.0, 0, 1.2], [-2.15, 2.2, 0.38, 2.75, 0, 2.4], [3.2, -1.425, 2.4, 1.15, 0, 0.55], [5.75, -0.2, 0.65, 1.0, 0, 4.2], [1.95, 4.3, 0.85, 0.65, 0, 1.1]],
    row: [[0, -0.4, 9, 3.4, 0, 7.8], [-4.2, 2.8, 0.6, 3, 0, 7.8], [2.2, 2.8, 4.6, 3, 0, 7.8], [0, 2.8, 9, 3, 2.8, 7.8], // the house, round the open work bay
      [-2.9, 1.9, 1.5, 1.2, 0, 2.8], [-2.92, 3.55, 1.1, 1.4, 0, 1.95], [-1.05, 2.9, 0.8, 0.65, 0, 2.2], [-0.5, 2.85, 0.55, 0.55, 0, 1.3], [-1.05, 3.55, 1.75, 0.55, 1.1, 2.8], // furnace, the man at the stake, the weigher, his child, the scales
      [0, -4.02, 9, 3.86, 0, 2.2], [0.36, 4.8, 0.8, 0.8, 0, 0.65], [0, 4.72, 8.5, 0.55, 2.45, 3.45], [0, 5.1, 1.0, 1.1, 4.4, 5.7]], // back yard, cauldron, the pole of pans, the hanging sign
  },
  doors: { smithy: [[0, 5.3]], carpenter: [[0, 5.0]], potter: [[0, 5.4]], row: [[2.3, 5.8]] },
}
