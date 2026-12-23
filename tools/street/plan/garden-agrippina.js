// The Gardens of Agrippina: a long colonnade with an open walk before it, on a terrace wall (Seneca, On Anger 3.18; the wall and the colonnade's foundations dug up in 2024). Behind it a plain garden round a long pool: guessed. Sources: sources/agrippina.md
const both = [-1, 1], pi = Math.PI
export default {
  id: 'agrippina', name: 'Gardens of Agrippina', size: [156.25, 70],
  floors: [[-73, 73, -25, 26, 2.6]],
  stairs: [[0, 26, 0, 8], [-54, -25, pi, 4], [30, -25, pi, 4]],
  rows: [
    ['flags', -72.6, 72.6, 20.6, 25.6], ['gravel', -4, 4, 32.4, 34.9], ['gravel', -4, 4, 1, 20.6], ['gravel', -66, 66, 1, 4.6], ['gravel', -66, 66, -16.6, -13], ['gravel', -66, -62.4, -13, 1], ['gravel', 62.4, 66, -13, 1], ['gravel', -56, -52, -25, -16.6], ['gravel', 28, 32, -25, -16.6], ['gravel', -56, -52, -34.9, -31.4], ['gravel', 28, 32, -34.9, -31.4],
    ['stoa', -40, 17.6, -5, 17.6], ['stoa', 5, 17.6, 40, 17.6],
    ['longwall', -57, -34.4, -77.6, -34.4], ['longwall', 27, -34.4, -51, -34.4], ['longwall', 77.6, -34.4, 33, -34.4], ['longwall', -77.6, -34.4, -77.6, 26], ['longwall', 77.6, 26, 77.6, -34.4], ['gate', -54, -34.2, pi], ['gate', 30, -34.2, pi],
    ['pool', -46, 46, -8.4, -4.4],
    ...both.flatMap((s) => [
      ['row', 'roses', s * 8, -1.6, s * 44, -1.6, 7.2, { yaw: 0 }], ['row', 'myrtleBed', s * 8, -10.8, s * 44, -10.8, 7.2, { yaw: 0 }], ['urn', s * 48.6, -6.4], ['bench', s * 54, -6.4, s * pi / 2], ['lady', s * 5.6, 6.6], ['boxhedge', s * 6, 6.6, s * 6, 11.4],
      ['row', ['acanthus', 'myrtleBed'], s * 11, 10.6, s * 65, 10.6, 6, { yaw: 0 }], ['grove', ['pineA', 'pineB'], ...(s > 0 ? [33, 72] : [-51, -5]), -24.4, -17.4, 8.5], ['row', 'cypressSlim', s * 7, 33.4, s * 74, 33.4, 7.4], ['bench', s * 24, 21.4, 0], ['row', 'cypressSlim', s * 46, 17.2, s * 70, 17.2, 8], ['bench', s * 57, 19.4, 0], ['urn', s * 42, 19.6],
    ]),
    ['row', 'cypressB', -47, -32.8, 22, -32.8, 7.6], ['row', 'cypressB', 38, -32.8, 74, -32.8, 7.2], ['basin', 0, -21],
    ['person', 'reader', -27.4, 21.2, 0.2], ['person', 'gardener', 13, -10, 0.6], ['person', 'waterer', 40, -1.4, 2.8],
  ],
  ways: [[[0, 34.9], [0, 23], [0, 2.8]], [[-71, 23.4], [71, 23.4]], [[-64, 2.8], [64, 2.8], [64, -14.8], [-64, -14.8], [-64, 2.8]], [[-54, -34.8], [-54, -14.8]], [[30, -34.8], [30, -14.8]]],
}
