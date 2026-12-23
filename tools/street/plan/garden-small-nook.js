// A corner to sit in: one umbrella pine, a bench, a low wall and herbs (guessed).
export default {
  id: 'small-nook', name: 'Garden corner', size: [11, 8.5],
  rows: [
    ['gravel', -3.4, 3.4, -1.4, 4.2], ['low', 5.1, -3.9, -5.1, -3.9], ['low', -5.1, -3.9, -5.1, 1.1], ['plant', 'pineA', -3.4, -2.3, { s: 0.95 }], ['bench', 1.2, -2.2, 0],
    ['plant', 'cypressA', 4.4, -2.6], ['plant', 'herbs', 4.3, 0.6, { yaw: 1.571 }], ['plant', 'roses', -4.1, 2.8, { yaw: 1.571, s: 0.8 }],
  ],
  ways: [[[1, 4.2], [1, -0.6]]],
}
