// The Gardens of Pallas: known only by name and by the great aqueducts that ended behind them, so water is their mark: two long pools and three fountains in one line. The plan is guessed. Sources: sources/pallas.md
const both = [-1, 1], pi = Math.PI, X = 57.4, Z = 28.7
export default {
  id: 'pallas', name: 'Gardens of Pallas', size: [116.25, 58.75],
  rows: [
    ['gravel', -54, 54, 5, 8.6], ['gravel', -54, 54, -9.6, -6], ['gravel', -54, -50.4, -6, 5], ['gravel', 50.4, 54, -6, 5], ['gravel', -5, 5, -6, 5], ['gravel', 13, 17, 8.6, 29], ['gravel', 13, 17, -29, -9.6], ['gravel', -44, -10, 19.4, 22.6], ['gravel', -44, -40.8, 8.6, 19.4], ['gravel', -10, 13, 19.4, 22.6],
    ['longwall', -X, Z, 12, Z], ['longwall', 18, Z, X, Z], ['longwall', 12, -Z, -X, -Z], ['longwall', X, -Z, 18, -Z], ['longwall', -X, -Z, -X, Z], ['longwall', X, Z, X, -Z], ['gate', 15, Z], ['gate', 15, -Z, pi],
    ['basin', 0, -0.5], ['basin', 45.4, -0.5], ['basin', -45.4, -0.5], ['pool', 8, 40, -2.5, 1.5], ['pool', -40, -8, -2.5, 1.5],
    ['pergola', -39, 21, -12, 21], ['row', 'roses', -36, 13.6, 8, 13.6, 5.5, { yaw: 0 }],
    ...both.flatMap((s) => [
      ...[12, 24, 36].flatMap((x) => [['urn', s * x, 3.4]]), ['row', 'acanthus', s * 9, -4.5, s * 39, -4.5, 5, { yaw: 0 }], ['bench', s * 24, -11, 0], ['bench', s * 55.6, -0.5, -s * pi / 2], ['row', 'cypressA', ...(s > 0 ? [21, -26.4, 53, -26.4, 6.4] : [-54, -26.4, 8, -26.4, 6.9])],
      ['grove', ['pineA', 'pineB', 'plane'], ...(s > 0 ? [20, 56] : [-56, 9]), -24.5, -12, 9.5],
    ]),
    ['grove', ['pomegranate', 'laurel', 'fig'], 20, 55, 12, 27, 6.5], ['seat', 50, 14, -pi / 2],
    ['person', 'gardener', -14, 11.6, 2.8], ['person', 'waterer', 21.5, 3.6, 3.4], ['person', 'reader', -55.6, 4, 1.2],
  ],
  ways: [[[15, 29], [15, 6.8], [52, 6.8], [52, -7.8], [-52, -7.8], [-52, 6.8], [15, 6.8]], [[15, -7.8], [15, -29]], [[15, 21], [-42.4, 21], [-42.4, 6.8]]],
}
