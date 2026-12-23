// The tombs along the great roads outside the gates: their solid parts and their words. Metres, front (the road) at +z.
const block = (x, z, w, d, to, from = 0) => [x, z, w, d, from, to]
export default {
  // How much ground each stands on.
  size: { stone: [3.6, 2.2], altar: [3.8, 3.8], house: [5.4, 6], round: [9, 9] },
  signs: {
    stone: [{ text: 'HIC SITVS EST\nSIT TIBI\nTERRA LEVIS', x: 0, y: 1.3, z: 0.13, w: 0.86, h: 0.62, ink: '#7c2b22', ground: '#e9dcc0' }],
    altar: [{ text: 'SISTE VIATOR\nTV QVI PERLEGIS\nVALE', x: 0, y: 1.62, z: 1.33, w: 1.7, h: 0.84, ink: '#7c2b22', ground: '#f3e7cd' }],
    house: [{ text: 'SIBI ET SVIS', x: 0, y: 3.24, z: 1.84, w: 2, h: 0.34, ink: '#7c2b22', ground: '#f3e7cd' }],
    round: [{ text: 'HOC MONVMENTVM\nHEREDEM NON SEQVETVR', x: 0, y: 1.96, z: 3.76, w: 2.7, h: 0.8, ink: '#7c2b22', ground: '#f3e7cd' }],
  },
  boxes: { // [u, v, width, depth, from, to]
    stone: [block(0, 0, 3.3, 1.7, 1.9)],
    altar: [block(0, 0, 3.6, 3.6, 0.6), block(0, 0, 2.7, 2.7, 3.7)],
    house: [block(0, 0, 4.8, 5.2, 1.2), block(0, -0.2, 4.2, 4.2, 5.4)],
    round: [block(0, 0, 8.4, 8.4, 1.2), block(0, 0, 6.6, 6.6, 6), block(0, 0, 7.8, 3.4, 4), block(0, 0, 3.4, 7.8, 4)],
  },
}
