// Caesar's Garden Villa: a low country house looking over a walled garden. That he had a house here is likely; house and garden are guessed. Sources: sources/westvilla.md
// The game's own statue stands at (23.75, 2.75): kept free.
const both = [-1, 1], pi = Math.PI, X = 26.9, Z = 18.3
// A gate stands back in a niche of the wall, 3 m deep, with a cypress at each side.
const niche = (x, z, s, D = 3, W = 7, c = 5) => [...[-1, 1].flatMap((e) => [['longwall', x + e * W, e * s > 0 ? z - s * D : z, x + e * W, e * s > 0 ? z : z - s * D], ['longwall', ...(s > 0 ? [Math.min(x + e * W, x + e * 3), z - D, Math.max(x + e * W, x + e * 3), z - D] : [Math.max(x + e * W, x + e * 3), z + D, Math.min(x + e * W, x + e * 3), z + D])], ['plant', 'cypressSlim', x + e * c, z - s * (D / 2 - 0.2), { s: 1.15 }]]), ['gate', x, z - s * D, s > 0 ? 0 : pi]]
export default {
  id: 'westvilla', name: 'Caesar’s Garden Villa', size: [55, 37.5],
  rows: [
    ['house', -2, -10.6], ['flags', -13.4, 9.4, -4.4, -1.6], ['gravel', -4, 0, -1.6, 18.7], ['gravel', -20, 18, 8.4, 11.4], ['gravel', -20, -17, -1.6, 8.4], ['gravel', 15, 18, -1.6, 8.4], ['gravel', -20, -13.4, -4.4, -1.6], ['gravel', 9.4, 18, -4.4, -1.6], ['gravel', 18, 26, 1, 4.4],
    ['longwall', -X, Z, -9, Z], ['longwall', 5, Z, X, Z], ['longwall', X, -Z, -X, -Z], ['longwall', -X, -Z, -X, Z], ['longwall', X, Z, X, -Z], ...niche(-2, Z, 1),
    ['pool', -15, -6, 1.4, 5.4], ['pool', 2, 13, 1.4, 5.4], ...both.flatMap((s) => [['urn', -2 + s * 2.9, 0.2], ['boxhedge', -2 + s * 3, 12.2, -2 + s * 3, 14.4]]),
    ['row', 'roses', -20, 14.4, -13, 14.4, 6, { yaw: 0 }], ['row', 'roses', 9, 14.4, 16, 14.4, 6, { yaw: 0 }], ['bench', -22, 3.4, pi / 2], ['bench', 22, -3.6, 0],
    ['row', ['pineA', 'pineB'], -23.4, -14.6, -17.6, -9, 7.5], ['row', ['pineB', 'pineA'], 14, -13.4, 23.4, -9.4, 9], ['row', 'cypressB', -24.8, 8, -24.8, 15.6, 3.8], ['row', 'cypressB', 24.8, 9, 24.8, 15.6, 3.3], ['plant', 'fig', 21, 14.6],
    ['person', 'gardener', -10.6, 12.2, 2.6], ['person', 'waterer', 13.8, 6.6, 3.8],
  ],
  ways: [[[-2, 18.6], [-2, -3], [16.5, -3], [16.5, 9.9], [-18.5, 9.9], [-18.5, -3], [-2, -3]], [[16.5, 2.7], [21.6, 2.7]]],
}
