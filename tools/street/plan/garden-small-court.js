// A small garden with a fountain in the middle, for open grass (guessed; the kinds of plant are in sources/horti.md). Only big pines, whose crowns stay over the lens, and slim cypresses, so it can be turned any way.
const both = [-1, 1], pi = Math.PI
export default {
  id: 'small-court', name: 'Garden', size: [28, 20],
  rows: [
    ['gravel', -1.8, 1.8, 3, 10], ['gravel', -5.8, 5.8, -4.8, 5.4], ['gravel', -12, 12, -1.4, 1.8],
    ['low', -13.6, 9.6, -2, 9.6], ['low', 2, 9.6, 13.6, 9.6], ['low', 13.6, -9.6, -13.6, -9.6], ['low', -13.6, -9.6, -13.6, 9.6], ['low', 13.6, 9.6, 13.6, -9.6],
    ['basin', 0, 0], ['bench', 0, -5.6, 0],
    ...both.flatMap((s) => [['plant', 'pineA', s * 9.6, -6.2, { s: 0.95 }], ['row', 'cypressA', s * 3.4, 8, s * 12, 8, 4.3], ['plant', 'roses', s * 9, 4.4, { yaw: 0 }], ['plant', 'myrtleBed', s * 9, -3.2, { yaw: 0 }], ['bench', s * 12.4, 0.2, (-s * pi) / 2]]),
    ['person', 'gardener', -7, 3, 1.9],
  ],
  ways: [[[0, 10], [0, 4.4], [4.4, 4.2], [4.4, 0.2], [10.6, 0.2]], [[0, 4.4], [-4.4, 4.2], [-4.4, 0.2], [-10.6, 0.2]], [[4.4, 0.2], [4.4, -3.7], [-4.4, -3.7], [-4.4, 0.2]]],
}
