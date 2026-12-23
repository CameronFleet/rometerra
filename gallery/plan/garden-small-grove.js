// A small grove of umbrella pines with a way through and two seats: open all round, no wall (guessed). It can be turned any way: every crown stays over the lens.
const pi = Math.PI
export default {
  id: 'small-grove', name: 'Pine grove', size: [28, 20],
  rows: [
    ['gravel', -1.6, 1.6, -10, 10], ['gravel', -11, -1.6, -1.5, 1.5],
    ['plant', 'pineA', -8.4, -6.2], ['plant', 'pineB', 7.2, -7], ['plant', 'pineA', 10, 3.4, { s: 0.92 }], ['plant', 'pineB', -7.6, 6.4, { s: 0.95 }], ['plant', 'pineA', 3.6, 7.6, { s: 0.85 }],
    ['lady', -11.8, 0, pi / 2], ['bench', -6.4, -2.4, 0], ['bench', 4.4, -2.4, -pi / 2], ['row', 'acanthus', -4.4, 3, -9.4, 3, 2.5, { yaw: 0 }], ['row', 'myrtleBed', 6.4, -0.6, 11.4, -0.6, 5, { yaw: 0 }],
    ['person', 'reader', 5.6, -3.8, -1.2],
  ],
  ways: [[[0, 10], [0, -10]], [[0, 0], [-10, 0]]],
}
