// The Gardens of Lucullus: a broad curved fountain front of arches on two levels, set into the slope; terraces at its sides with plain stairs up to the garden above it, and umbrella pines along the top.
// Found: the curved wall with its two-storey porch, water before it, made in the first century AD, some 180 m long. Here a shorter piece of it. The rest is our guess. Sources: sources/lucullus.md
const both = [-1, 1], P = Math.PI
export default {
  id: 'lucullus', name: 'Gardens of Lucullus', size: [105, 71.25],
  floors: [[-51.8, -26, -14, 6, 3.9], [26, 51.8, -14, 6, 3.9], [-51.8, 51.8, -35.3, -14, 7.8]],
  curve: { x: 0, half: 26, z0: -14, z1: 6, deep: 17, y: 7.8 },
  stairs: both.flatMap((s) => [[s * 39, 6, 0, 5], [s * 33, -14, 0, 5]]),
  rows: [
    ['gravel', -3.5, 3.5, -7, 35.6], ['gravel', -2.4, 2.4, 35.6, 40], ['gravel', -10.6, 2.4, 40, 44], ['gravel', -49, 49, 20, 23.4], ['gravel', -25, 25, 0.5, 9.4], ['gravel', -48, -27, 1, 4.6], ['gravel', 27, 48, 1, 4.6], ['gravel', -48, 48, -21, -17.4], ['earth', -48, 48, -32, -23],
    ['wall', -51.8, 31.3, -3, 31.3], ['wall', 3, 31.3, 51.8, 31.3], ['longwall', -51.8, 6.6, -51.8, 31.3], ['longwall', 51.8, 31.3, 51.8, 6.6], ['gate', 0, 31.3],
    ['basin', 0, 11], ...both.map((s) => ['plant', 'cypressSlim', s * 5, 33.7, { s: 1.15 }]),
    ...both.flatMap((s) => [
      ['boxhedge', s * 5, 28.6, s * 5, 24.6], ['boxhedge', s * 6.8, 18.4, s * 6.8, 10.4], ['row', 'roses', s * 9.5, 26.6, s * 30, 26.6, 5.2, { yaw: 0 }], ['row', 'myrtleBed', s * 9.5, 17, s * 30, 17, 4.1, { yaw: 0 }], ['row', 'acanthus', s * 10, 10.6, s * 25, 10.6, 3.2, { yaw: 0 }],
      ['statue', s * 6.6, 24.4], ['lady', s * 9, 11.2], ['bench', s * 16, 24.6, P], ['bench', s * 44, 25.4, P], ['urn', s * 35.6, 17], ['urn', s * 42.4, 17], ['row', 'cypressB', s * 49.6, 9, s * 49.6, 18, 4.4],
      ['pergola', ...(s > 0 ? [37.5, -5, 49, -5] : [-49, -5, -37.5, -5])], ['plant', 'pomegranate', s * 48.6, 3.4], ['plant', 'fig', s * 28.6, 0.4], ['bench', s * 43, 3, P],
      ['row', ['pineA', 'pineB'], s * 6, -23.6, s * 48, -23.6, 8.4], ['row', ['pineB', 'pineSmallA', 'pineA'], s * 3, -31.6, s * 49, -31.6, 9.2], ['bench', s * 10, -22], ['bench', s * 27, -22],
    ]),
    ['person', 'gardener', -13, 14, 0.4], ['person', 'waterer', -12, 9.4, 2.4], ['person', 'reader', -8, -22.2, 0.3],
  ],
  ways: [[[0, 32], [0, 21.7], [39, 21.7], [39, 6], [39, 2.8], [33, 2.8], [33, -14], [33, -19], [0, -19], [-33, -19], [-33, -14], [-33, 2.8], [-39, 2.8], [-39, 6], [-39, 21.7], [0, 21.7]], [[0, 21.7], [4.8, 17], [4.8, 5], [14, 5]], [[4.8, 5], [0, -4]], [[33, -19], [47, -19]]],
}
