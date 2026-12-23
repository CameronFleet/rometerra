// A short avenue of cypresses between low hedges, a great urn at its end (guessed).
const both = [-1, 1]
export default {
  id: 'small-walk', name: 'Cypress walk', size: [20, 14],
  rows: [
    ['gravel', -1.8, 1.8, -4, 7], ['gravel', -7.4, 7.4, -4.4, -1.6], ['urn', 0, -5.6, 0, 1.4],
    ...both.flatMap((s) => [['row', 'cypressA', s * 3, 0.4, s * 3, 5.8, 2.7], ['boxhedge', s * 9.4, 6.4, s * 9.4, -6.4], ['boxhedge', s * 9.4, -6.4, s * 2.4, -6.4], ['plant', 'roses', s * 6.2, 3.4, { yaw: 0 }], ['bench', s * 5.4, -5.5, 0], ['plant', 'cypressB', s * 8.2, -5]]),
  ],
  ways: [[[0, 7], [0, -3]], [[-6.6, -3], [6.6, -3]]],
}
