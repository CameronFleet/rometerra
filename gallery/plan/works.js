// The working places: farms, workshops, stores, a watch post and a drill ground, each alone on its lot. Metres, front at +z.
const at = (piece, name, fit, aim = 2.6, from = [0.42, 0.5, 1]) => ({ name, r: fit * 0.8, views: [{ from, aim, fit, wide: fit * 1.5 }], put: [{ piece: 'farm-' + piece, tints: [0xf0dcb4, 0xffffff, 0xc8452f] }], people: [[0, fit * 0.42, 3.1]] })
export default {
  r: 20, views: [{ from: [0.42, 0.5, 1], aim: 2.6, fit: 26, wide: 40 }],
  kinds: [
    at('fullery', 'A fullery', 25), at('orchards', 'A press among olive trees', 25), at('stores', 'Two stores and a crane', 44, 4), at('stables', 'An inn with stables', 34, 3), at('dovecote', 'A farm with a pigeon tower', 34, 5), at('watch', 'The watch on the Janiculum', 34, 10),
    at('dyers', 'Dyers', 27, 4), at('pottery', 'A pottery', 24, 2.6), at('ferry', 'A boathouse', 20, 2.6), at('fold', 'A sheepfold', 27, 2.6), at('olives', 'An olive mill', 29, 2), at('grain', 'A threshing floor', 24, 2), at('weavers', 'Weavers', 27, 4), at('twins', 'Two kilns', 27, 3), at('lamps', 'A lamp maker', 18, 3),
    at('relay', 'A relay station', 33, 2.6), at('cartwright', 'A cartwright', 20, 2.8), at('shields', 'A shield maker', 22, 3), at('presses', 'Two lever presses', 27, 3), at('granary', 'A raised store', 21, 4), at('benches', 'A stand', 27, 4), at('posts', 'The turning posts', 12, 3), at('muster', 'A muster ground', 27, 3), at('targets', 'Targets', 22, 1.2),
  ],
}
