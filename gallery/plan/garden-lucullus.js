// The Gardens of Lucullus: two terraces joined by great stairs, the last a stair of two opposite flights; at the top a half-round porch, and over it a small round building. Sources: sources/lucullus.md
const both = [-1, 1]
export default {
  id: 'lucullus', name: 'Gardens of Lucullus', size: [105, 71.25],
  floors: [[-51.8, 51.8, -35.3, 8, 2.6], [-51.8, 51.8, -35.3, -9, 5.2], [-4, 4, -9, -4.6, 5.2], [-5.4, 5.4, -35.3, -27.9, 9.1]],
  stairs: [[0, 8, 0, 8], [-4, -6.8, -Math.PI / 2, 4], [4, -6.8, Math.PI / 2, 4], [5.4, -31.6, Math.PI / 2, 4]],
  rows: [
    ['gravel', -3, 3, 13, 35], ['gravel', -48, 48, 26.5, 30], ['gravel', -48, 48, 10.4, 13.6], ['gravel', -48, 48, 0.6, 3.8], ['gravel', -14, 14, -4.4, 3.8], ['flags', -13, 13, -27, -10], ['gravel', -48, 48, -15.5, -12], ['gravel', 13, 19, -33.6, -12],
    ['wall', -51.8, 34.9, -3, 34.9], ['wall', 3, 34.9, 51.8, 34.9], ['wall', -51.8, 8.6, -51.8, 34.9], ['wall', 51.8, 34.9, 51.8, 8.6], ['gate', 0, 34.9],
    ...both.flatMap((s) => [
      ['pool', ...(s > 0 ? [9, 37] : [-37, -9]), 17.6, 22], ['boxhedge', s * 4, 26, s * 4, 17.6], ['row', 'roses', s * 10, 24.6, s * 36, 24.6, 5.2, { yaw: 0 }], ['row', 'myrtleBed', s * 10, 15.4, s * 36, 15.4, 5.2, { yaw: 0 }],
      ['statue', s * 6.4, 27.6 - 3, 0], ['urn', s * 5.6, 15.2], ['bench', s * 23, 31.4, Math.PI], ['bench', s * 40.5, 19.8, -s * Math.PI / 2], ['row', 'cypressSlim', s * 8, 9.4, s * 47, 9.4, 6.5],
      ['pergola', ...(s > 0 ? [15, 2.2, 46, 2.2] : [-46, 2.2, -15, 2.2])], ['row', ['pomegranate', 'fig'], s * 17, -4.4, s * 46, -4.4, 5.8], ['lady', s * 15.5, -7.9], ['row', 'acanthus', s * 13, 6.4, s * 46, 6.4, 3.3, { yaw: 0 }],
      ['grove', ['pineA', 'pineB'], ...(s > 0 ? [21, 51] : [-51, -21]), -35, -19, 8], ['row', 'cypressA', s * 21, -17, s * 48, -17, 6.7], ['bench', s * 23, -10.6, Math.PI],
    ]),
    ['basin', 0, -16.4], ['exedra', 0, -16.6], ['tholos', 0, -31.6], ['plant', 'cypressA', -13.6, -33], ['plant', 'cypressB', -9.4, -33.6], 
    ['person', 'gardener', -13, 25.4, 0.4], ['person', 'waterer', 16.8, 24, 2.7], ['person', 'reader', -5.6, -11, 0.4],
  ],
  ways: [[[0, 35.4], [0, 8], [0, 2.2], [14, 2.2], [48, 2.2]], [[0, 2.2], [12.2, 0], [12.2, -6.8], [0, -6.8], [0, -11.6], [16.5, -13.8], [16.5, -31.6], [3.6, -31.6]], [[-48, 28.2], [48, 28.2]], [[0, 2.2], [-48, 2.2]], [[0, -11.6], [-16, -13.8], [-48, -13.8]], [[16, -13.8], [48, -13.8]], [[-48, 12], [48, 12]]],
}
