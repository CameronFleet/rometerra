// The Gardens of Sallust: a long valley garden with one round end, low terraces along its long side, a long pool, and the domed pavilion at the far end; the obelisk before the gate (that it stood here is known, not where).
// Known: the valley, its walls high enough to fight from, and the pavilion (after AD 126). Its shape like a racecourse is a reconstruction. Planting, pool and seats are our guess. Sources: sources/sallust.md
const both = [-1, 1], P = Math.PI, bow = Array.from({ length: 8 }, (_, i) => [P / 2 + (i * P) / 8, P / 2 + ((i + 1) * P) / 8]), at = (a, r) => [-86 + Math.cos(a) * r, -2.5 + Math.sin(a) * r]
export default {
  id: 'sallust', name: 'Gardens of Sallust', size: [277.5, 85],
  floors: [[-96, 92, -40.8, -27, 1.3], [-62, 62, -40.8, -34, 2.6]],
  stairs: [-60, 0, 60].map((x) => [x, -27, 0, 4]).concat([[-30, -34, 0, 4], [30, -34, 0, 4]]),
  rows: [
    ['longwall', -137.6, 38.6, -3, 38.6], ['longwall', 3, 38.6, 137.6, 38.6], ['longwall', 137.6, -41.4, 137.6, 38.6], ['longwall', -137.6, 38.6, -137.6, -41.4], ['longwall', -96.6, -41.4, -137.6, -41.4], ['longwall', 137.6, -41.4, 92.6, -41.4], ['gate', 0, 38.6],
    ['gravel', -86, 97, 9, 13], ['gravel', -86, 97, -18, -14], ['gravel', -3, 3, 13, 42.5], ['gravel', -8, 8, -14, 9], ['gravel', -112, -86, -18, 13], ['flags', 90, 101, -14, 9], ['gravel', -90, 88, -30.5, -27.4],
    ['pool', -74, -9, -5, 0], ['pool', 9, 74, -5, 0],
    ...bow.map(([a, c]) => ['low', ...at(c, 30), ...at(a, 30)]), ['hero', -98, -2.5, P / 2], ['seat', -109, -2.5, P / 2],
    ['obelisk', 0, -2.5], ['dome', 111.5, -2.5, -P / 2],
    ...both.flatMap((s) => [['statue', s * 7, 17], ['plant', 'cypressSlim', s * 5, 40.8, { s: 1.15 }], ['row', 'cypressB', s * 6.4, 35, s * 6.4, 21, 4.6], ['grove', ['pineA', 'pineB'], ...(s > 0 ? [104, 134] : [-134, -118]), 17, 35, 9.5]]),
    ['row', ['plane', 'holmB'], -84, -23.4, -66, -23.4, 18], ['row', ['pineA', 'cypressA', 'pineB', 'cypressA'], -92, -38.8, 90, -38.8, 6.5], ['row', 'cypressSlim', -88, -32.4, -66, -32.4, 7], ['row', 'cypressSlim', 66, -32.4, 88, -32.4, 7],
    ['row', 'roses', -80, 18, -14, 18, 8.2, { yaw: 0 }], ['row', 'roses', 14, 18, 80, 18, 8.2, { yaw: 0 }], ['row', ['acanthus', 'flowers'], -72, 3.4, -12, 3.4, 7], ['row', ['acanthus', 'flowers'], 12, 3.4, 72, 3.4, 7], ['row', 'myrtleBed', -74, -8, -14, -8, 8.5, { yaw: 0 }], ['row', 'myrtleBed', 14, -8, 74, -8, 8.5, { yaw: 0 }],
    ['grove', ['myrtle', 'shrub', 'broom'], -80, 80, 23, 26, 9, { share: 0.7 }], ['row', ['cypressA', 'cypressB'], -120, -34, -120, 6, 8], ['row', ['pineSmallA', 'holmA'], 98, -28, 130, -28, 11], ['row', 'pomegranate', 100, 22, 130, 22, 10],
    ['row', ['pomegranate', 'oliveB', 'fig'], -86, 30, -14, 30, 10.3], ['row', ['oliveB', 'pomegranate', 'fig'], 14, 30, 86, 30, 10.3],
    ['person', 'gardener', -40, 20, 2.6], ['person', 'waterer', 12, 5, 3.4], ['person', 'reader', 40, -32, 0.2],
  ],
  ways: [[[0, 39.2], [0, 11], [96, 11], [96, -2.5], [96, -16], [0, -16], [-86, -16], [-104.5, -12], [-104.5, 7], [-86, 11], [0, 11]], [[0, 11], [5, 5], [5, -10], [0, -16], [0, -27], [0, -29], [-60, -29], [-60, -27], [-60, -16]], [[0, -29], [60, -29], [60, -27], [60, -16]], [[30, -29], [30, -34], [30, -36.4]]],
}
