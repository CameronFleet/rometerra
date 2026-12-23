// The Gardens of Lucullus: a broad curved fountain front of arches on two levels, set into the slope; terraces at its sides with plain stairs up to the garden above it, and umbrella pines along the top.
// Found: the curved wall with its two-storey porch, water before it, made in the first century AD, some 180 m long. Here a shorter piece of it. The rest is our guess. Sources: sources/lucullus.md
const both = [-1, 1], P = Math.PI
export default {
  id: 'lucullus', name: 'Gardens of Lucullus', size: [105, 71.25],
  floors: [[-51.8, 51.8, -35.3, 6, 3.9], [-51.8, 51.8, -35.3, -10, 7.8]],
  curve: { x: 0, half: 26, z0: -10, z1: 6, deep: 9, y: 7.8 },
  stairs: both.flatMap((s) => [[s * 39, 6, 0, 5], [s * 33, -10, 0, 5]]),
  rows: [
    ['gravel', -3.5, 3.5, 2, 35], ['gravel', -49, 49, 20, 23.4], ['gravel', -25, 25, 0.5, 9.4], ['gravel', -48, -27, 0.8, 4.2], ['gravel', 27, 48, 0.8, 4.2], ['gravel', -48, 48, -20, -16.4], ['gravel', -28, 28, -16.4, -13], ['earth', -48, 48, -32, -23],
    ['wall', -51.8, 34.9, -3, 34.9], ['wall', 3, 34.9, 51.8, 34.9], ['wall', -51.8, 6.6, -51.8, 34.9], ['wall', 51.8, 34.9, 51.8, 6.6], ['gate', 0, 34.9],
    ['basin', 0, 12.4],
    ...both.flatMap((s) => [
      ['boxhedge', s * 5, 31.5, s * 5, 25], ['boxhedge', s * 6.8, 18.4, s * 6.8, 10.4], ['row', 'roses', s * 9.5, 26.6, s * 30, 26.6, 5.2, { yaw: 0 }], ['row', 'myrtleBed', s * 9.5, 17, s * 30, 17, 4.1, { yaw: 0 }], ['row', 'acanthus', s * 10, 10.6, s * 25, 10.6, 3.2, { yaw: 0 }],
      ['statue', s * 6.6, 24.4], ['lady', s * 9, 11.2], ['bench', s * 16, 24.6, P], ['bench', s * 44, 25.4, P], ['urn', s * 35.6, 17], ['urn', s * 42.4, 17], ['row', 'cypressB', s * 49.6, 9, s * 49.6, 18, 4.4],
      ['pergola', ...(s > 0 ? [36, -5, 49, -5] : [-49, -5, -36, -5])], ['plant', 'pomegranate', s * 48.6, 3.4], ['plant', 'fig', s * 29, -4], ['bench', s * 43, 3, P],
      ['row', ['pineA', 'pineB'], s * 6, -22, s * 48, -22, 8.4], ['row', ['pineB', 'pineSmallA', 'pineA'], s * 3, -31.6, s * 49, -31.6, 9.2], ['bench', s * 10, -21.2], ['bench', s * 27, -21.2],
    ]),
    ['person', 'gardener', -13, 14, 0.4], ['person', 'waterer', -12, 9.4, 2.4], ['person', 'reader', -8, -20.4, 0.3],
  ],
  ways: [[[0, 35.4], [0, 21.7], [39, 21.7], [39, 6], [39, 2.5], [33, 2.5], [33, -10], [33, -18], [0, -18], [-33, -18], [-33, -10], [-33, 2.5], [-39, 2.5], [-39, 6], [-39, 21.7], [0, 21.7]], [[0, 21.7], [4.8, 17], [4.8, 7.2], [17, 7.2]], [[33, -18], [47, -18]], [[0, -14.6], [20, -14.6]]],
}
