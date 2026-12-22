// The shops: three row units, a corner, their night shutters, three stalls. Metres, front at +z.
//
// JOINS. `fish`, `herbs` and `books` are 9 m wide with blind party walls at u = +/-4.5 and take a plot of 9.1, like the other row units; fronts at v = 4.3, backs at -2.6 and
//   eaves at 6.7 (`books` 7.5) match the joined houses, so the roofs run on. `flip` works. `corner` joins on the left and at the back like the vicus `corner`, fronts at +z and +x.
// NIGHT. `closed` puts the boards up in the grooved threshold of any of the three (same x, z, yaw, flip as the shop, no tints), `closedcorner` in the corner's two openings.
//   The lamps inside are then out: with a `closed` piece up, use only the first lamp in the shop's list, the one by the door. Stalls are packed away at night.
// SLOPES. All four may stand on a base 0.65 m high, turned either way: `pairs`. The way in, right of the counter, is 1.9 m clear. None may stand on the higher bases.
const N = Math.PI
export const pairs = { 'taberna/fish': { width: 9, 1: [0, 1] }, 'taberna/herbs': { width: 9, 1: [0, 1] }, 'taberna/books': { width: 9, 1: [0, 1] }, 'taberna/corner': { width: 12, 1: [0, 1] } }
const sky = [0xe4dcc4, 0xffffff, 0x2f7f8c], honey = [0xe6b860, 0xf6e6dc, 0x5f7a4a], rose = [0xcf8a6c, 0xf2ddd0, 0xb9812f], sand = [0xecc98f, 0xffffff, 0xb5402c], cream = [0xf0dcb4, 0xffffff, 0x7c2f3a], straw = [0xe9cfa6, 0xf4e4d8, 0x2f5f86]
const one = (aim, fit = 11.5) => [{ from: [0.42, 0.3, 1], aim, fit, wide: 27 }, { from: [0.06, 0.16, 1], aim: [-0.2, 2.1, 3.4], fit: 7.4, wide: 16 }, { from: [-0.5, 0.6, -1], aim: 3, fit: 12.5, wide: 28 }]
const block = (x, z, w, d, to, from = 0) => [x, z, w, d, from, to]
// A row unit: the house behind the shop, its two piers and what is over the opening; then the counter, `far` its depth behind the front.
const unit = (eave, deep) => [block(0, -0.85, 9, 3.5, eave + 1.3), block(-3.7, 2.6, 1.6, 3.4, eave), block(4.05, 2.6, 0.9, 3.4, eave), block(0, 2.6, 9, 3.4, eave + 1, 2.95), block(-0.62, 4.12 - deep / 2, 4.6, deep, 1.4), block(0, -4.3, 9, 3.4, 2.2)]
const sellers = { fish: [0.25, 1.88, 0, 0.08], herbs: [-0.2, 2.05, 0, 0.08], books: [-0.4, 2.55, 0, 0.08] }
const people = (k, x = 0) => { const [u, v, a, y] = sellers[k]; return [x + u, v, a, y] }
export default {
  r: 11,
  views: one(3.7),
  kinds: [
    { name: 'The fishmonger', put: [{ piece: 'fish', tints: sky }], people: [people('fish'), [2.2, 5.6, 3.7]] },
    { name: 'Herbs and greens', put: [{ piece: 'herbs', tints: honey }], people: [people('herbs'), [2.1, 5.6, 3.7]] },
    { name: 'The bookseller', put: [{ piece: 'books', tints: rose }], people: [people('books'), [2.1, 5.7, 3.7]] },
    { name: 'A corner shop, open on two streets', put: [{ piece: 'corner', tints: sand }], r: 12, views: [{ from: [0.9, 0.34, 1], aim: [0.6, 3.2, 0.6], fit: 15.5, wide: 32 }, { from: [0.2, 0.14, 1], aim: [0.8, 2.1, 3.4], fit: 8, wide: 17 }, { from: [1, 0.14, 0.1], aim: [3.4, 2.1, -0.2], fit: 8, wide: 17 }, { from: [-0.8, 0.75, -1], aim: 3, fit: 16.5, wide: 34 }], people: [[1.6, 1.7, 0, 0.08], [1.7, 0.6, 1.57, 0.08], [0.2, 6.1, 2.8], [6.2, -1.6, -1.9]] },
    { name: 'Closed for the night', r: 20, put: [{ piece: 'fish', x: -9.1, tints: sky }, { piece: 'closed', x: -9.1 }, { piece: 'books', tints: rose }, { piece: 'closed' }, { piece: 'corner', x: 10.55, tints: sand }, { piece: 'closedcorner', x: 10.55 }], views: [{ from: [0.42, 0.2, 1], aim: [1, 3.2, 1], fit: 24, wide: 46 }, { from: [0.1, 0.08, 1], aim: [0, 2.6, 3], fit: 9, wide: 24 }], people: [[4, 7, -1.4]] },
    { name: 'One step up, on a sloping street', r: 16, put: [{ of: 'vicus', piece: 'base9_1', x: -5.6 }, { piece: 'herbs', x: -5.6, y: 0.65, tints: honey }, { of: 'vicus', piece: 'base12_1', x: 5.6, flip: true }, { piece: 'corner', x: 5.6, y: 0.65, tints: sand }], views: [{ from: [0.35, 0.3, 1], aim: [0, 3.4, 1], fit: 23, wide: 40 }, { from: [0.1, 0.16, 1], aim: [-4, 2.4, 3], fit: 9.5, wide: 24 }], people: [[-3.4, 5.1, 3, 0.65], [6.6, 5.2, 3.1, 0.65]] },
    { name: 'Stalls', r: 9, put: [{ piece: 'stallfish', x: -3.9, tints: sky }, { piece: 'stallgreens', x: 0, tints: honey }, { piece: 'cart', x: 3.9, z: 0.2, yaw: -0.4 }], views: [{ from: [0.35, 0.35, 1], aim: 1.3, fit: 12, wide: 20 }, { from: [-0.1, 0.2, 1], aim: [-1.9, 1.3, 0], fit: 7, wide: 14 }, { from: [-0.4, 0.4, -1], aim: 1.3, fit: 12, wide: 20 }], people: [[-3.8, -0.8, 0], [0.2, -1.1, 0.1], [-3.3, 1.9, 3.3], [2.2, 1.9, 2.4], [4.6, -1.3, 0.2]] },
    { name: 'A street of shops', r: 42, put: [
      { of: 'vicus', piece: 'end', x: -36.45, flip: true, tints: straw }, { of: 'thermopolium', piece: 'row', x: -25.85, tints: cream }, { piece: 'fish', x: -16.75, tints: sky }, { piece: 'books', x: -7.65, flip: true, tints: rose }, { of: 'vicus', piece: 'plain', x: 2.95, tints: cream }, { piece: 'herbs', x: 13.55, flip: true, tints: honey }, { of: 'bakery', piece: 'row', x: 22.65, tints: rose }, { piece: 'corner', x: 33.2, tints: sand },
      { of: 'vicus', piece: 'plainb', x: 33.2, z: -12.05, yaw: N / 2, tints: straw }, { piece: 'stallgreens', x: 3.4, z: 10.4, yaw: N, tints: sky }, { piece: 'cart', x: -12, z: 11, yaw: 0.3 }],
      views: [{ from: [0.3, 0.22, 1], aim: [0, 3.4, 0], fit: 40, wide: 78 }, { from: [-0.8, 0.16, 1], aim: [-14, 3.4, 2], fit: 22, wide: 44 }, { from: [1, 0.24, 0.9], aim: [28, 3.2, 0], fit: 24, wide: 44 }, { from: [-0.2, 0.7, -1], aim: [2, 3, 0], fit: 44, wide: 84 }],
      people: [people('fish', -16.75), [-14.6, 5.7, 3.7], [-7.2, 2.55, 0, 0.08], [-8, 6, 3], [13.75, 2.05, 0, 0.08], [11.5, 5.8, 2.6], [35.4, 6.2, 3.1], [34.8, 1.7, 0, 0.08], [3.2, 11.6, N], [-3, 8, 1.5]] },
  ],
  signs: {
    fish: [{ text: 'LIQVAMEN OPTIMVM', x: 0.35, y: 3.55, z: 4.33, w: 4.2, h: 0.4, ink: '#f7eed6', ground: '#1d5468' }],
    herbs: [{ text: 'POMARI ROG', x: -3.69, y: 3.19, z: 4.345, w: 1.24, h: 0.34, ink: '#8f2018' }],
    books: [
      { text: 'CVI DONO\nLEPIDVM\nNOVVM\nLIBELLVM\nARIDA MODO\nPVMICE\nEXPOLITVM', x: -3.38, y: 5.62, z: 4.45, w: 1.36, h: 2.2, ink: '#4a2a22' },
      { text: 'ENNIVS\nPLAVTVS\nCATVLLVS\nLVCILIVS\nLVCRETIVS\nACCIVS\nVARRO', x: 4.05, y: 1.99, z: 4.37, w: 0.66, h: 1.62, ink: '#8f2018' },
      { text: 'HOMERVS\nSAPPHO\nPINDARVS\nALCAEVS\nNAEVIVS\nCATO\nCALVVS', x: -3.58, y: 1.99, z: 4.37, w: 0.96, h: 1.62, ink: '#4a2a22' }],
  },
  boxes: {
    fish: [...unit(6.7, 1.95), block(-0.6, 1.15, 4, 0.55, 2.7), block(2.95, 1.3, 0.95, 0.5, 1.05), block(0, 4.8, 8.6, 1, 5.1, 3.9), block(-0.25, 4.75, 0.4, 0.4, 0.75)],
    herbs: [...unit(6.7, 1.6), block(-0.6, 1.15, 4, 0.55, 2.7), block(2.95, 1.4, 0.75, 0.75, 1.3), block(0.6, 4.9, 7.2, 1.2, 3.8, 3.35), block(4.12, 4.5, 0.5, 0.5, 3.3)],
    books: [...unit(7.5, 0.85), block(-0.55, 1.7, 4.8, 0.9, 2.8), block(3.05, 1.9, 0.95, 1.7, 2.9), block(-3.38, 4.45, 1.9, 0.35, 7.1, 4.1)],
    corner: [block(-4.2, 0.85, 3.6, 6.9, 8), block(0.85, -4.2, 6.9, 3.6, 8), block(0.85, 0.85, 6.9, 6.9, 8, 2.95), block(3.9, 3.9, 0.9, 0.9, 3), block(1.47, 3.2, 3.9, 1.85, 1.45), block(3.35, 0.87, 1.6, 2.75, 1.4), block(0.6, -2.2, 4.3, 0.45, 2.7), block(-2.2, 0.8, 0.45, 3.7, 2.7), block(-5.88, -4.3, 0.24, 3.4, 2.2), block(-4.18, -5.88, 3.16, 0.24, 2.2), block(1.25, 4.9, 0.4, 0.4, 0.75), block(0.6, 4.85, 6.2, 1.1, 3.9, 3.05), block(4.85, -0.6, 1.1, 6.2, 3.9, 3.05)],
    closed: [block(0.35, 4.2, 6.5, 0.2, 2.95)], closedcorner: [block(0.52, 4.2, 5.85, 0.2, 2.95), block(4.2, 0.52, 0.2, 5.85, 2.95)],
    stallfish: [block(0, 0, 2.8, 1.35, 1.3), block(0, 0.95, 2.4, 0.7, 0.5), block(0, 0, 3.1, 1.9, 3.1, 2.4)], stallgreens: [block(0, 0.05, 2.7, 1.2, 1.4), block(0, -0.1, 3.1, 2, 3.1, 2.4)], cart: [block(0, 0, 2.1, 1.55, 1.7), block(1.5, 0, 0.9, 1, 1.05)],
  },
  // the shop floor is a step above the street
  floor: { ...Object.fromEntries(['fish', 'herbs', 'books'].map((k) => [k, (u, v) => (u > -2.9 && u < 3.6 && v > 0.9 && v < 4.35 ? 0.08 : 0)])), corner: (u, v) => (u > -2.4 && v > -2.4 && u < 4.35 && v < 4.35 ? 0.08 : 0) },
  // [0]: where a customer stops; then the way in, and the door to the rooms upstairs (the bookseller's stair is inside the shop)
  doors: { fish: [[0.95, 5.5], [2.65, 5.4], [-3.72, 5.4]], herbs: [[-0.4, 5.5], [2.65, 5.4], [-3.72, 5.4]], books: [[-0.4, 5.5], [2.65, 5.4]], corner: [[2.8, 5.5], [5.5, 1], [-1.5, 5.4], [5.4, -1.5], [-4.6, 5.4], [5.4, -4.6]], stallfish: [[0, 2.4]], stallgreens: [[0, 1.9]], cart: [[0, 1.9]] },
}
