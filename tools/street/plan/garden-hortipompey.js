// The Gardens of Pompey: an open lower garden, a terrace wall and stair, and the upper garden with his small country house and two guards.
// Known: the upper garden, the house and the guards of 52 BC. A lower garden joined to it is inferred. Everything one sees is our guess. Sources: sources/hortipompey.md
const both = [-1, 1], P = Math.PI
export default {
  id: 'hortipompey', name: 'Gardens of Pompey', size: [115, 63.75],
  floors: [[-56.8, 56.8, -31.2, -6, 2.6]],
  stairs: [[0, -6, 0, 6]],
  rows: [
    ['wall', -57, 28.6, -3, 28.6], ['wall', 3, 28.6, 57, 28.6], ['wall', 57, 28.6, 57, -5.4], ['wall', -57, -5.4, -57, 28.6], ['gate', 0, 28.6],
    ['stoa', 14, 26.6, 4, 26.6], ['stoa', -4, 26.6, -14, 26.6], ['villa', 0, -22.6],
    ['gravel', -3, 3, 0, 31.8], ['gravel', -48, 48, 10, 13.6], ['gravel', -48, 48, -14, -10.4],
    ...both.flatMap((s) => [['plant', 'cypressSlim', s * 5, 30.4, { s: 1.15 }], ['row', 'cypressB', s * 5.6, 22.6, s * 5.6, 15.4, 3.6], ['plant', 'pineA', s * 52, 23], ['plant', 'pineB', s * 38, 25.4], ['row', 'roses', s * 14, 17, s * 34, 17, 5, { yaw: 0 }], ['row', 'myrtleBed', s * 14, 0.4, s * 46, 0.4, 5.4, { yaw: 0 }], ['row', ['pomegranate', 'fig'], s * 24, 4, s * 48, 4, 8], ['bench', s * 14, 7.6], ['urn', s * 5, -1.6], ['row', 'acanthus', s * 10, -4.4, s * 34, -4.4, 6],
      ['row', ['pineA', 'holmB', 'pineB'], s * 16, -24, s * 52, -24, 8.4], ['row', 'cypressB', s * 13, -28.6, s * 53, -28.6, 6.4], ['row', 'myrtle', s * 40, 18, s * 52, 18, 5], ['bench', s * 26, -17.6]]),
    ['table', 9, 17], ['person', 'guard', -4.2, -7.4, 0], ['person', 'guard', 4.2, -7.4, 0], ['person', 'gardener', -20, 16, 2.4],
  ],
  ways: [[[0, 29.2], [0, 11.8], [0, -2], [0, -6], [0, -12.2], [46, -12.2]], [[0, -12.2], [-46, -12.2]], [[-46, 11.8], [0, 11.8], [46, 11.8]]],
}
