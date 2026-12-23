// The Gardens of Caesar: a corner of the gardens he left to the people, with their statues (Cicero, Philippics 2.109). Which statues, and the plan, are guessed. Sources: sources/westgardens.md
const both = [-1, 1], pi = Math.PI, X = 15.9, Z = 9.65
export default {
  id: 'westgardens', name: 'Gardens of Caesar', size: [32.5, 20],
  rows: [
    ['gravel', -14, 14, -1.8, 1.8], ['gravel', -2, 2, 1.8, 9.9], ['gravel', 6, 10, -9.9, -1.8],
    ['longwall', -X, Z, -3, Z], ['longwall', 3, Z, X, Z], ['longwall', 5, -Z, -X, -Z], ['longwall', X, -Z, 11, -Z], ['longwall', -X, -Z, -X, Z], ['longwall', X, Z, X, -Z], ['gate', 0, Z], ['gate', 8, -Z, pi],
    ...['statue', 'lady', 'hero', 'lady'].map((k, i) => [k, -12.6 + i * 4.7, -3.6, 0]), ['statue', 13, -3.6, 0], ...both.flatMap((s) => [['lady', s * 12.6, 3.4, pi], ['hero', s * 6.6, 3.4, pi], ['boxhedge', s * 3, 4.4, s * 3, 8.2]]),
    ['bench', 14.6, 0, -pi / 2], ['bench', -14.6, 0, pi / 2], ['plant', 'pineA', -11.6, -7.2], ['plant', 'pineB', -1.6, -7.4], ['row', 'cypressB', 13.4, -8.2, 13.4, -5.8, 3], ['row', 'myrtleBed', -11, 6.6, -6, 6.6, 5, { yaw: 0 }], ['row', 'roses', 6, 6.6, 11, 6.6, 5, { yaw: 0 }],
    ['person', 'gardener', -4.6, 5.4, 2.6], ['person', 'reader', 13.6, 2.6, 4],
  ],
  ways: [[[0, 9.9], [0, 0], [13, 0]], [[0, 0], [-13, 0]], [[8, 0], [8, -9.9]]],
}
