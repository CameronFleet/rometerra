// The insula's variants, a street of them, their signs and solid parts.
const sand = [0xe6c08c, 0xffffff, 0xb5402c], rose = [0xd99a7a, 0xf6e6dc, 0x2f7f8c], cream = [0xf0dcb4, 0xffffff, 0xc9922f], ochre = [0xdba858, 0xf2ddd0, 0x7c2f3a]
const one = (fit, aim, wide) => [{ from: [0.62, 0.36, 1], aim, fit, wide }, { from: [-0.75, 0.2, 1], aim, fit, wide }, { from: [0.12, 0.05, 1], aim: 3, fit: 11, wide: 22 }]
const block = (x, z, w, d, h) => [x, z, w, d, 0, h]
export default {
  before: 'insula.jpg',
  r: 13,
  views: one(16.5, 6.4, 34),
  kinds: [
    { name: 'Four storeys with a balcony', put: [{ piece: 'balcony', tints: sand }], people: [[0.6, 7.2, 3.1], [4.2, 6.6, 0.4]] },
    { name: 'Leaning on its props', r: 11, put: [{ piece: 'leaning', tints: rose }], views: one(13, 5, 28), people: [[0.4, 7, 3.1]] },
    { name: 'Five storeys with a terrace', put: [{ piece: 'tower', tints: cream }], views: one(19, 8, 40), people: [[0.4, 7, 3.1], [4.6, 5.6, 0.3]] },
    { name: 'A unit for joined rows', put: [{ piece: 'row', tints: ochre }], views: one(16, 6.2, 34), people: [[4.2, 7, 3.1], [-2.4, 6.8, 0.5]] },
    { name: 'A street of them', r: 36, put: [
      { piece: 'balcony', x: -24.5, tints: sand }, { piece: 'leaning', x: -12.5, tints: rose }, { piece: 'row', x: -1.5, tints: ochre }, { piece: 'row', x: 10.5, flip: true, tints: [0xe9cfa6, 0xffffff, 0x2f7f8c] }, { piece: 'tower', x: 23.5, tints: cream }],
      views: [{ from: [0.25, 0.22, 1], aim: 5.5, fit: 60, wide: 66 }, { from: [-1, 0.16, 0.62], aim: [-4, 5, 0], fit: 34, wide: 60 }, { from: [1, 0.3, 0.5], aim: [6, 6, 0], fit: 34, wide: 60 }],
      people: [[-24, 7, 3], [-12, 7.2, 3.1], [-3, 7, 0.5], [2, 8.4, 1.6], [14.5, 7, 3], [23.5, 7.4, 3.1]] },
  ],
  signs: {
    balcony: [{ text: 'CENACVLA LOCANTVR', x: 5.05, y: 3.42, z: 4.23, w: 1.5, h: 0.42, ink: '#8f2018', ground: '#f0dcb4' }],
  },
  boxes: {
    balcony: [block(0, -0.65, 12.6, 9.7, 13)], leaning: [block(-0.6, -0.5, 7.8, 8.2, 9.4), block(-1.2, -5.15, 5, 1.1, 2.7), block(4.4, 0, 0.9, 4, 2.2), block(3.3, 5, 0.5, 1.6, 2.2), block(2.55, 4.1, 0.8, 0.7, 1.2)],
    tower: [block(-2, -0.5, 8.4, 9.6, 15.4), block(4.3, -1, 4.2, 8.6, 7.9)], row: [block(0, -0.55, 12, 9.9, 12.6)],
  },
  doors: { balcony: [[3.15, 4.8]], leaning: [[-3.15, 4.2]], tower: [[3.4, 4.2]], row: [[-0.75, 5]] },
}
