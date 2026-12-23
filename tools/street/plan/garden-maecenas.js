// The Gardens of Maecenas: his tower over the garden, the half-sunken hall called the Auditorium, and the walk on top of the old city bank.
// Known: the hall, and that a tower of Maecenas stood in AD 64. Its look, the pools, the planting and the plan are our guess. Sources: sources/maecenas.md
const both = [-1, 1], P = Math.PI
export default {
  id: 'maecenas', name: 'Gardens of Maecenas', size: [167.5, 105],
  floors: [[-82.4, -41.4, -51, -18, 2.6], [-30.6, 82.4, -51, -18, 2.6], [-41.4, -30.6, -51, -42.4, 2.6]],
  stairs: [[2, -18, 0, 6], [64, -18, 0, 4], [-66, -18, 0, 4]],
  rows: [
    ['longwall', -82.6, 51.4, -3, 51.4], ['longwall', 3, 51.4, 82.6, 51.4], ['longwall', 82.6, -17.4, 82.6, 51.4], ['longwall', -82.6, 51.4, -82.6, -17.4], ['gate', 0, 51.4],
    ['auditorium', -36, -18], ['tower', 36, -31],
    ['gravel', -2.4, 6.4, -10, 51], ['gravel', -70, 70, 14, 18], ['gravel', -72, 72, -10.4, -6.4], ['gravel', -80, 80, -27, -22.6], ['flags', -42, -30, -17.6, -10.4], ['flags', 30, 42, -26, -22.6],
    ['pool', 18, 48, 0, 7], ['pool', -48, -18, 0, 7], ['pergola', -64, 22.6, -46, 22.6], ['pavilion', 58, 26, P], ['basin', 2, 28],
    ...both.flatMap((s) => [['boxhedge', s * 9, 47, s * 9, 34], ['row', 'roses', s * 16, 22, s * 40, 22, 6, { yaw: 0 }], ['statue', s * 13, 3.5, (s * -P) / 2], ['bench', s * 24, 19.6, P], ['bench', s * 22, -21], ['row', ['fig', 'pomegranate'], s * 48, -14.4, s * 56, -14.4, 8], ['urn', s * 7 + 2, -13]]),
    ['row', ['pineA', 'pineB'], -78, -31, -46, -31, 10], ['row', ['pineB', 'pineA'], -24, -34, 26, -34, 12], ['row', ['pineA', 'pineB'], 48, -32, 78, -32, 10], ['row', ['holmA', 'cypressA', 'holmB'], -76, -46, 78, -46, 14], ['row', 'cypressSlim', -28.4, -40, -28.4, -29, 5],
    ['row', 'acanthus', -46, 9.6, -20, 9.6, 6], ['row', 'acanthus', 20, 9.6, 46, 9.6, 6], ['grove', ['myrtle', 'shrub', 'laurel'], 14, 76, 34, 47, 13, { share: 0.6 }], ['grove', ['shrub', 'myrtle'], -76, -14, 34, 47, 13, { share: 0.6 }],
    ['person', 'gardener', 14, 24.6, 2.8], ['person', 'waterer', -16, 11, 2.2], ['person', 'reader', 12, -21, 0.3],
  ],
  ways: [[[0, 51.8], [0, 46], [2, 40], [2, 35], [6.4, 31], [6.4, 25], [2, 21], [2, 16], [2, -8], [2, -18], [2, -24.8], [36, -24.8], [64, -24.8], [64, -18], [64, -8.4], [2, -8.4]], [[2, -24.8], [-27.4, -24.8]], [[2, -8.4], [-36, -8.4], [-36, -15.6]], [[-36, -8.4], [-66, -8.4], [-66, -18], [-66, -24.8], [-44, -24.8]], [[2, 16], [68, 16], [68, -8.4]], [[2, 16], [-68, 16], [-68, -8.4]]],
}
