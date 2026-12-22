// The bakery's variants, a street of them, their signs and solid parts. Metres, front at +z.
const cream = [0xf0dcb4, 0xffffff, 0xb5402c], rose = [0xdfa080, 0xf6e6dc, 0xc9922f], straw = [0xe9c88c, 0xffffff, 0x2f7f8c], ochre = [0xe2b268, 0xf2ddd0, 0x7c2f3a], sand = [0xe6c49a, 0xffffff, 0xb5402c]
const right = (fit, aim, wide) => [{ from: [0.55, 0.4, 1], aim, fit, wide }, { from: [0.1, 0.12, 1], aim, fit: fit - 1, wide: wide - 4 }, { from: [-0.7, 0.4, -1], aim, fit: fit + 1, wide: wide + 2 }]
const yardV = [...right(15, 2.6, 31), { from: [0.35, 0.3, 1], aim: [4.2, 1.5, 0], fit: 7.5, wide: 17 }]
const worksV = [{ from: [-0.55, 0.36, 1], aim: 3, fit: 16.5, wide: 32 }, { from: [0.55, 0.42, 1], aim: 3, fit: 16.5, wide: 32 }, { from: [0.7, 0.4, -1], aim: 3, fit: 17.5, wide: 34 }]
export default {
  before: 'bakery.jpg', r: 12.5, views: yardV,
  kinds: [
    { name: 'Shop, mill yard and oven, 14 x 12 m', put: [{ piece: 'yard', tints: cream }], people: [[0, 5.5, 3.1], [0.3, 2.35, 0, 0.1], [-3.5, 5.2, 2.7]] },
    { name: 'Two storeys with a side oven, 10 x 12 m', r: 11, views: right(12.5, 3.6, 28), put: [{ piece: 'corner', tints: rose }], people: [[0, 5.5, 3.1], [0.3, 2.1, 0, 0.1]] },
    { name: "A bread contractor's works, 14 x 12 m", views: worksV, put: [{ piece: 'works', tints: straw }], people: [[0, 5.3, 3.1], [0.3, 2.2, 0, 0.1], [4.75, 0.72, 0.4, 0.55]] },
    { name: 'A unit for joined rows, 9 m', r: 11, views: right(12, 3.8, 28), put: [{ piece: 'row', tints: ochre }], people: [[-2.3, 6.2, 3.1], [-2.1, 2.9, 0, 0.1]] },
    { name: 'A street of them', r: 44, views: [{ from: [0.3, 0.3, 1], aim: 3, fit: 40, wide: 70 }, { from: [1, 0.2, 0.7], aim: [8, 3, 1], fit: 26, wide: 50 }, { from: [-1, 0.25, 0.7], aim: [-8, 3, 1], fit: 26, wide: 50 }],
      put: [{ of: 'insula', piece: 'balcony', x: -38.5, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { piece: 'yard', x: -24, tints: sand }, { piece: 'corner', x: -11, tints: rose }, { piece: 'row', x: -0.5, tints: ochre }, { piece: 'row', x: 8.5, flip: true, tints: cream }, { piece: 'works', x: 21, tints: straw }, { of: 'horreum', piece: 'grain', x: 35.5, tints: [0xdc9a74] }],
      people: [[-24, 5.6, 3.1], [-11, 5.6, 3], [1.5, 6.6, 2.2], [10.8, 6.3, 3.1], [21, 5.4, 3.1], [-30.5, 7, 1.2], [28.4, 6.6, -1]] },
  ],
  signs: {
    works: [{ text: 'PISTOR REDEMPTOR', x: 0, y: 3.65, z: 3.6 + 0.115, w: 3.7, h: 0.46, ink: '#f6dfa6', ground: '#7c2320' }],
  },
  // [u, v, width, depth, from, to]
  boxes: {
    yard: [[-2.175, -0.575, 8.25, 8.65, 0, 6.3], [4.3, 1.35, 1.9, 1.9, 0, 2.5], [2.95, 2.1, 1.1, 1.9, 0, 2], [4.55, -3.35, 3.7, 3.9, 0, 3], [6.45, 1.2, 0.5, 5.1, 0, 0.95], [5.98, 3.75, 1.5, 0.5, 0, 1.2], [2.33, -4.75, 0.75, 0.3, 0, 2.2]],
    corner: [[-1.375, -0.7, 6.25, 8.4, 0, 8], [3.3, -1.15, 2.85, 3.0, 0, 2.7], [3.3, 2.35, 1.5, 1.5, 0, 1.9], [3.25, -3.75, 2.9, 2.2, 0, 2.6]],
    works: [[0, -0.8, 3.9, 8.8, 0, 7.4], [-4.15, 1.65, 1.9, 1.9, 0, 2.5], [-4.15, -2.55, 1.9, 1.9, 0, 2.5], [-2.75, 1.1, 1.1, 1.9, 0, 2], [-6.15, -0.75, 0.6, 8.7, 0, 0.8], [-4.15, -4.93, 4.4, 0.34, 0, 2.1], [-6.15, 3.4, 0.6, 0.6, 0, 2.9], [-6.15, -0.55, 0.6, 0.6, 0, 2.9], [-6.15, -4.9, 0.6, 0.6, 0, 2.9], [-2.3, -4.05, 0.6, 1.3, 0, 0.5], [4.3, -3.0, 4.7, 2.6, 0, 2.7], [4.25, 1.6, 4.6, 2.6, 0, 0.55], [4.75, 4.5, 1.9, 1.3, 0, 1.2]],
    row: [[0, 1.2, 9, 6.2, 0, 7.8], [0, -3.9, 9, 4.1, 0, 2.4]],
  },
  doors: { yard: [[0, 5.3]], corner: [[0, 5.3]], works: [[0, 5.2]], row: [[-2.3, 5.8]] },
}
