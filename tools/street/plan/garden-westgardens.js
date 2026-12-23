// The Gardens of Caesar: a corner of the gardens he left to the people, with their statues (Cicero, Philippics 2.109). Which statues, and the plan, are guessed. Sources: sources/westgardens.md
const both = [-1, 1], pi = Math.PI, X = 15.9, Z = 9.65
// A gate stands back in a niche of the wall, 3 m deep, with a cypress at each side.
const niche = (x, z, s, D = 3, W = 7, c = 5) => [...[-1, 1].flatMap((e) => [['longwall', x + e * W, e * s > 0 ? z - s * D : z, x + e * W, e * s > 0 ? z : z - s * D], ['longwall', ...(s > 0 ? [Math.min(x + e * W, x + e * 3), z - D, Math.max(x + e * W, x + e * 3), z - D] : [Math.max(x + e * W, x + e * 3), z + D, Math.min(x + e * W, x + e * 3), z + D])], ['plant', 'cypressSlim', x + e * c, z - s * (D / 2 - 0.2), { s: 1.15 }]]), ['gate', x, z - s * D, s > 0 ? 0 : pi]]
export default {
  id: 'westgardens', name: 'Gardens of Caesar', size: [32.5, 20],
  rows: [
    ['gravel', -14, 14, -1.8, 1.8], ['gravel', -2, 2, 1.8, 9.9], ['gravel', 6, 10, -9.9, -1.8],
    ['longwall', -X, Z, -3, Z], ['longwall', 3, Z, X, Z], ['longwall', 2.6, -Z, -X, -Z], ['longwall', X, -Z, 13.4, -Z], ['longwall', -X, -Z, -X, Z], ['longwall', X, Z, X, -Z], ['gate', 0, Z], ...niche(8, -Z, -1, 2.4, 5.4, 4.2),
    ...['statue', 'lady', 'hero', 'lady'].map((k, i) => [k, -12.6 + i * 4.7, -3.6, 0]), ['statue', 13, -3.6, 0], ...both.flatMap((s) => [['lady', s * 12.6, 3.4, pi], ['hero', s * 6.6, 3.4, pi], ['boxhedge', s * 3, 4.4, s * 3, 8.2]]),
    ['bench', 14.6, 0, -pi / 2], ['bench', -14.6, 0, pi / 2], ['plant', 'pineA', -11.6, -7.2], ['plant', 'pineB', -1.6, -7.4], ['plant', 'cypressB', 14.8, -6.6], ['plant', 'cypressSlim', -4.4, 8.4], ['plant', 'cypressSlim', 4.4, 8.4], ['row', 'myrtleBed', -11, 6.6, -6, 6.6, 5, { yaw: 0 }], ['row', 'roses', 6, 6.6, 11, 6.6, 5, { yaw: 0 }],
    ['person', 'gardener', -4.6, 5.4, 2.6], ['person', 'reader', 13.6, 2.6, 4],
  ],
  ways: [[[0, 9.9], [0, 0], [13, 0]], [[0, 0], [-13, 0]], [[8, 0], [8, -9.9]]],
}
