// The Gardens of Pallas: known only by name and by the great aqueducts that ended behind them, so water is their mark: two long pools and three fountains in one line. The plan is guessed. Sources: sources/pallas.md
const both = [-1, 1], pi = Math.PI, X = 57.4, Z = 28.7
// A gate stands back in a niche of the wall, 3 m deep, with a cypress at each side.
const niche = (x, z, s, D = 3, W = 7, c = 5) => [...[-1, 1].flatMap((e) => [['longwall', x + e * W, e * s > 0 ? z - s * D : z, x + e * W, e * s > 0 ? z : z - s * D], ['longwall', ...(s > 0 ? [Math.min(x + e * W, x + e * 3), z - D, Math.max(x + e * W, x + e * 3), z - D] : [Math.max(x + e * W, x + e * 3), z + D, Math.min(x + e * W, x + e * 3), z + D])], ['plant', 'cypressSlim', x + e * c, z - s * (D / 2 - 0.2), { s: 1.15 }]]), ['gate', x, z - s * D, s > 0 ? 0 : pi]]
export default {
  id: 'pallas', name: 'Gardens of Pallas', size: [116.25, 58.75],
  rows: [
    ['gravel', -54, 54, 5, 8.6], ['gravel', -54, 54, -9.6, -6], ['gravel', -54, -50.4, -6, 5], ['gravel', 50.4, 54, -6, 5], ['gravel', -5, 5, -6, 5], ['gravel', 13, 17, 8.6, 29.3], ['gravel', 13, 17, -29.3, -9.6], ['gravel', -44, -10, 19.4, 22.6], ['gravel', -44, -40.8, 8.6, 19.4], ['gravel', -10, 13, 19.4, 22.6],
    ['longwall', -X, Z, 8, Z], ['longwall', 22, Z, X, Z], ['longwall', 8, -Z, -X, -Z], ['longwall', X, -Z, 22, -Z], ['longwall', -X, -Z, -X, Z], ['longwall', X, Z, X, -Z], ...niche(15, Z, 1), ...niche(15, -Z, -1),
    ['basin', 0, -0.5], ['basin', 45.4, -0.5], ['basin', -45.4, -0.5], ['pool', 8, 40, -2.5, 1.5], ['pool', -40, -8, -2.5, 1.5],
    ['pergola', -39, 21, -12, 21], ['row', 'roses', -36, 12, 8, 12, 5.5, { yaw: 0 }], ['row', 'myrtleBed', -36, 16, 8, 16, 5.5, { yaw: 0 }], ['row', ['roses', 'myrtleBed'], -48, -13.4, 6, -13.4, 6, { yaw: 0 }], ['row', ['myrtleBed', 'roses'], 23, -13.4, 53, -13.4, 6, { yaw: 0 }], ['row', 'roses', 21, 11.4, 45, 11.4, 6, { yaw: 0 }],
    ...both.flatMap((s) => [
      ...[12, 24, 36].flatMap((x) => [['urn', s * x, 3.4]]), ['row', 'acanthus', s * 9, -4.5, s * 39, -4.5, 5, { yaw: 0 }], ['bench', s * 24, -11, 0], ['bench', s * 55.6, -0.5, -s * pi / 2], ['row', 'cypressA', ...(s > 0 ? [25, -26.4, 55, -26.4, 5] : [-55, -26.4, 5, -26.4, 5])],
      ['grove', ['pineA', 'pineB', 'plane'], ...(s > 0 ? [20, 56] : [-56, 9]), -24.5, -12, 9.5],
    ]),
    ['grove', ['pomegranate', 'laurel', 'fig'], 20, 55, 15, 27, 6.5], ['seat', 50, 14, -pi / 2], ['row', ['pineA', 'pineB'], -53, 25.4, 1, 25.4, 9],
    ['person', 'gardener', -14, 14, 2.8], ['person', 'waterer', 21.5, 3.6, 3.4], ['person', 'reader', -55.6, 4, 1.2],
  ],
  ways: [[[15, 29], [15, 6.8], [52, 6.8], [52, -7.8], [-52, -7.8], [-52, 6.8], [15, 6.8]], [[15, -7.8], [15, -29]], [[15, 21], [-42.4, 21], [-42.4, 6.8]]],
}
