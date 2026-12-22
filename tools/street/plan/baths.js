// The neighbourhood baths: their variants, a street of them, their signs and solid parts. Metres, front at +z.
const cream = [0xf0dcb4, 0xffffff, 0x2f8fa3], rose = [0xe6b494, 0xfaeadc, 0xb5402c], straw = [0xecd09a, 0xf4e4d8, 0xc9922f], pale = [0xf2e6cc, 0xffffff, 0x2f7f8c], sand = [0xe6c49a, 0xf6e6dc, 0x7f9a44]
const three = (side, fit, aim, wide) => [{ from: [0.5 * side, 0.72, 1], aim, fit, wide }, { from: [-0.45 * side, 0.42, 1], aim, fit, wide }, { from: [0.6 * side, 0.6, -1], aim, fit: fit + 1, wide: wide + 2 }]
const roundV = [...three(1, 15.5, 2.6, 31), { from: [0.35, 0.5, 1], aim: [4.3, 1.4, -0.6], fit: 7, wide: 17 }]
const fourV = [...three(1, 13, 2.8, 28), { from: [0.02, 0.1, 1], aim: [-1.6, 1.7, 3.9], fit: 6, wide: 14 }]
const courtV = [...three(-1, 15.5, 1.8, 31), { from: [-0.25, 0.75, 1], aim: [-4.2, 0.6, 1], fit: 7, wide: 17 }]
const greatV = [{ from: [0.3, 0.85, 1], aim: [0, 1, 0], fit: 31, wide: 50 }, { from: [-0.45, 0.6, 1], aim: [-2, 1, 1], fit: 29, wide: 46 }, { from: [0.35, 0.7, -1], aim: [0, 1, 0], fit: 31, wide: 48 }, { from: [0, 0.14, 1], aim: [0, 2.4, 9], fit: 9, wide: 20 }]
const slab = (x0, x1, z0, z1, h, from = 0) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, from, h] // a solid from its edges
const within = (u, v, x0, x1, z0, z1) => u > x0 && u < x1 && v > z0 && v < z1
const pot = (x, z, h = 1.6) => slab(x - 0.28, x + 0.28, z - 0.28, z + 0.28, h)
// The round cold room of the large baths, in slices, with its doorway on the right.
const C = { x: -9.7, z: -3.3, r: 2.9 }
const ring = Array.from({ length: 12 }, (_, i) => { const z0 = -6.6 + i * 0.55, z1 = z0 + 0.55, d = Math.abs((z0 + z1) / 2 - C.z), c = d < C.r ? Math.sqrt(C.r ** 2 - d ** 2) : 0; return [slab(-13, C.x - c, z0, z1, 6.4), ...(d < 0.6 ? [] : [slab(C.x + c, -6.1, z0, z1, 6.4)])] }).flat()
const who = (x, z, h = 2.1) => slab(x - 0.3, x + 0.3, z - 0.3, z + 0.3, h) // somebody drawn into the model
export default {
  before: 'baths.jpg', r: 12.5, views: roundV,
  kinds: [
    { name: 'The everyday baths, 14 x 12 m', put: [{ piece: 'round', tints: cream }], people: [[0, 5.5, 3.1], [0.35, 2.45, 0, 0.1], [3.1, 4.6, 0.5]] },
    { name: 'Four rooms in a row, 10 x 12 m', r: 11, views: fourV, put: [{ piece: 'four', tints: rose }], people: [[0, 5.5, 3.1], [0.35, 2.45, 0, 0.1], [-3.1, 5.2, 2.8]] },
    { name: 'With an exercise court and a pool, 14 x 12 m', views: courtV, put: [{ piece: 'court', tints: straw }], people: [[0, 5.5, 3.1], [0.35, 2.45, 0, 0.1], [-2.5, 2.7, -1.6, 0.045]] },
    { name: 'The large baths, 26 x 24 m', r: 21, views: greatV, put: [{ piece: 'great', tints: pale }], people: [[0.3, 13, 3.1], [1.85, 9.0, -1.5, 0.15], [8.1, 12, 3.1], [9.2, 12.2, -2.4], [-6.4, 8.8, 1.2, 0.05], [-4.6, 9.2, -1.8, 0.05], [-0.6, 1.4, 0.6, 0.3], [-3.6, -2.2, 0.9, 0.3], [5.3, 11.9, 3]] },
    { name: 'A street of them', r: 44, views: [{ from: [0.3, 0.45, 1], aim: 3, fit: 40, wide: 70 }, { from: [1, 0.35, 0.7], aim: [8, 3, 1], fit: 26, wide: 50 }, { from: [-1, 0.35, 0.7], aim: [-8, 3, 1], fit: 26, wide: 50 }],
      put: [{ of: 'insula', piece: 'balcony', x: -36, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { piece: 'round', x: -21.5, tints: sand }, { of: 'bakery', piece: 'corner', x: -8.5, tints: [0xdfa080, 0xf6e6dc, 0xc9922f] }, { piece: 'four', x: 2.5, tints: cream }, { of: 'domus', piece: 'atrium', x: 15.5, tints: [0xecd0a0, 0xf6e6dc, 0x2f7f8c] }, { piece: 'court', x: 30.5, tints: rose }],
      people: [[-21.5, 5.6, 3.1], [-8.5, 5.6, 3], [2.5, 5.5, 3.1], [15.4, 5.8, 3], [30.5, 5.5, 3.1], [9, 6.8, 1.2]] },
  ],
  signs: {
    round: [{ text: 'BALNEVM', x: 0, y: 3.58, z: 4.39, w: 2.5, h: 0.46, ink: '#9c2f22' }, { text: 'QVADRANTE', x: 0, y: 0.65, z: 3.94, w: 1.7, h: 0.32, ink: '#f6dfa6' }],
    four: [{ text: 'BALNEVM', x: 0, y: 3.4, z: 3.92, w: 2.3, h: 0.46, ink: '#8f2018' }, { text: 'QVADRANTE', x: 0, y: 0.65, z: 3.94, w: 1.7, h: 0.32, ink: '#7c2320' }],
    court: [{ text: 'BALNEVM', x: 0, y: 3.61, z: 4.35, w: 2.5, h: 0.46, ink: '#9c2f22' }, { text: 'QVADRANTE', x: 0, y: 0.65, z: 3.94, w: 1.7, h: 0.32, ink: '#f6dfa6' }],
    great: [{ text: 'BALNEVM', x: 0, y: 3.98, z: 10.83, w: 2.3, h: 0.44, ink: '#9c2f22' }, { text: 'VIRI', x: 0, y: 3.27, z: 11.02, w: 0.95, h: 0.28, ink: '#5a2018' }, { text: 'MVLIERES', x: 8.05, y: 3.08, z: 10.23, w: 1.5, h: 0.3, ink: '#9c2f22' }],
  },
  // [u, v, width, depth, from, to]
  boxes: {
    round: [who(4.3, -1.25), who(-4.75, 4.6, 1.8), slab(-5.4, 2.2, -5.2, 0.3, 5.3), slab(-6.6, -5.4, -3.55, -1.35, 3.8), slab(-6.3, -2.4, 1.35, 2.95, 5.4), slab(-5.75, -2.95, 0.4, 1.35, 5.4), slab(-5.75, -2.95, 2.95, 3.9, 5.4), slab(-2.95, 2.2, 0.3, 3.9, 4.5), slab(2.2, 5.26, -4.71, -2.29, 3.6), slab(3.8, 4.8, -4.6, -3.6, 6.7), slab(5.55, 6.45, -4.85, -1.85, 1.65), slab(4.75, 6.4, 0.05, 2.3, 0.9), slab(4.08, 4.6, 0.25, 1.35, 0.65), slab(6.44, 6.8, 0.9, 1.5, 1.6), slab(6.47, 6.77, -5.45, 3.95, 1.15), slab(2.2, 6.5, -5.45, -5.15, 2), slab(4.45, 6.5, 3.65, 3.95, 1.15), slab(-5.34, -3.36, 4.16, 4.74, 0.5), pot(1.85, 4.32)],
    four: [who(3.4, 3.35, 1.8), who(2.45, -0.15), slab(-4.4, 1.7, -5.3, 3.9, 5), slab(1.7, 4.36, -5.36, -3.24, 3.6), slab(3.0, 4.0, -5.3, -4.3, 6.7), slab(1.7, 3.05, -0.75, 1.5, 0.8), slab(4.0, 4.6, -2.35, -0.05, 1.45), slab(4.53, 4.83, -5.45, 2.45, 1.1), slab(3.75, 4.6, 2.15, 2.45, 1.1), slab(3.95, 4.45, 0.15, 0.65, 0.65), slab(2.93, 4.51, 2.91, 3.49, 0.5), pot(4.6, 4.0), pot(-1.8, 4.3)],
    court: [who(-5.4, 2.6), who(-5.3, 0.5), slab(-6.6, 3.2, -5.5, -2.3, 5), slab(-1.9, 1.9, -2.3, 3.9, 4), slab(1.9, 5.9, -2.3, 1.9, 5), slab(3.14, 5.31, -5.42, -2.44, 3.6), slab(3.2, 4.2, -4.92, -3.92, 6.7), slab(-6.3, -3.15, -0.3, 1.6, 0.42), slab(-6.67, -6.37, -2.3, 4, 1.15), slab(-6.4, -3.4, 3.65, 3.95, 1.15), slab(5.3, 6.7, -5.5, -5.2, 1.7), slab(5.92, 6.72, -1.25, 1.45, 1.55), slab(4.74, 5.9, 1.94, 2.54, 0.5), pot(2.55, 2.4), pot(5.6, 3.3), slab(-6.3, -5.55, 3.1, 3.6, 0.4), ...[-6.3, -4.85, -3.4].map((x) => slab(x - 0.25, x + 0.25, -1.25, -0.75, 2.6))],
    great: [who(5.55, -5.1), who(-0.6, -4.85, 1.8), who(-8.9, 11.25, 1.8), who(-5.2, 5.5), ...ring, slab(-6.4, 1.6, -5.6, -5.3, 5.8), slab(1.3, 1.6, -5.6, 0, 5.8), slab(-6.4, -3.5, -0.3, 0, 5.8), slab(-1.3, 1.6, -0.3, 0, 5.8), slab(-6.4, -3.5, 0, 0.2, 3.2), slab(-1.3, -1, 0, 0.2, 3.2), slab(-1.85, 1.25, -5.3, -4.72, 0.8), slab(-6.05, -3.95, -5.3, -4.72, 0.8), slab(0.72, 1.3, -4.25, -0.85, 0.8), slab(C.x - 1.15, C.x + 1.15, C.z - 1.15, C.z + 1.15, 0.72), slab(C.x - 1.6, C.x + 1.6, C.z - 0.65, C.z + 0.65, 0.72), slab(C.x - 0.65, C.x + 0.65, C.z - 1.6, C.z + 1.6, 0.72), // cold room, changing room, their benches and basin
      slab(-6.4, -0.4, -10.6, -5.6, 5.1), slab(-0.4, 5, -10.6, -5.6, 6.1), slab(1.1, 3.5, -11.8, -10.6, 4.1), slab(-10.15, -6.4, -9.3, -6.6, 5.4), slab(-9.6, -6.8, -10.4, -9.3, 5.4), slab(2.5, 13, 1.6, 10.2, 5.2), slab(8.4, 13, -4.4, 1.6, 5.1), slab(8.4, 13, -10.6, -4.4, 6), slab(9.6, 11.8, -11.7, -10.6, 4), // the hot rooms and the women's side
      slab(5, 8.4, -9.3, -6.4, 3.9), slab(6.4, 7.6, -9.1, -7.9, 9), slab(5, 8.4, -10.6, -10.3, 2.3), slab(1.6, 2.65, -0.15, 0.15, 2.7), slab(1.6, 4.9, -5.6, -4.55, 1.95), slab(3.7, 7.1, 0.5, 1.4, 1.45), slab(1.8, 4.4, -2.9, 0.1, 2.1), slab(2.35, 2.65, 0, 1.6, 2.7), slab(4.85, 5.35, -2.45, -1.95, 0.65), // the furnace yard
      slab(-13, -2.5, 10.44, 10.8, 3.1), slab(-13, -12.64, 0, 10.8, 3.85), slab(-7.9, -1.1, 4, 7.3, 0.44), slab(-9.7, -8.7, 9.4, 10.2, 0.4), ...Array.from({ length: 6 }, (_, i) => -10.4 + 2.5 * i).map((x) => slab(x - 0.31, x + 0.31, 2.09, 2.71, 2.9)), ...[4.817, 7.233, 9.65].map((z) => slab(-10.71, -10.09, z - 0.31, z + 0.31, 2.9)), // the court
      slab(-2.5, -0.95, 10.5, 10.8, 6), slab(0.95, 2.5, 10.5, 10.8, 6), slab(-2.5, 2.5, 7.6, 7.9, 6), slab(2.2, 2.5, 7.6, 10.8, 6), slab(-2.5, -2.2, 7.6, 8.25, 6), slab(-2.5, -2.2, 9.95, 10.8, 6), slab(0.7, 1.26, 8.9, 10.1, 1.25), slab(-1.85, -0.99, 10.35, 10.5, 3.1), slab(0.99, 1.85, 10.35, 10.5, 3.1), slab(-1.39, -0.95, 10.8, 10.98, 3.1), slab(0.95, 1.39, 10.8, 10.98, 3.1), // the entrance
      slab(-9.94, -6.46, 10.81, 11.39, 0.5), slab(-5.44, -3.16, 10.81, 11.39, 0.5), pot(-1.85, 11.3, 1.9), pot(1.85, 11.3, 1.9)],
  },
  floor: {
    court: (u, v) => (within(u, v, -6.55, -1.9, -2.3, -0.8) ? 0.16 : within(u, v, -3.15, -2.79, 0.1, 1.1) ? 0.21 : 0),
    // entrance hall, turning left into the court; the porches; the changing room; the round cold room
    great: (u, v) => (within(u, v, -2.5, 2.2, 7.9, 10.5) || within(u, v, -0.95, 0.95, 10.4, 10.81) ? 0.15 : within(u, v, -1.45, 1.45, 10.8, 11.53) ? 0.12 : within(u, v, 7.1, 9, 10.2, 10.8) ? 0.13
      : Math.hypot(u - C.x, v - C.z) < C.r || within(u, v, -7, -6, -3.96, -2.64) || within(u, v, -6.1, 1.3, -5.3, -0.3) || within(u, v, -3.5, -1.3, -0.35, 0.01) || within(u, v, -12.64, 2.5, 0, 2.76) || within(u, v, -12.64, -10.2, 0, 10.44) ? 0.3
      : within(u, v, -7.55, -6.45, 3.62, 4.02) || within(u, v, -2.55, -1.45, 3.62, 4.02) ? 0.22 : within(u, v, -12.6, 2.5, 0, 10.5) ? 0.04 : 0),
  },
  // Painted sunlight on the wall of the round cold room, by day only: drawn bright, unlit; fade it at dusk, none at night. at: [x, z], y: its height.
  sun: { great: { patch: 'sunlight', at: [-7.41, -5.02], y: 3.2, radius: 0.62, eye: [-9.7, 6.3, -3.3], when: ['day'] } },
  doors: { round: [[0, 5.3]], four: [[0, 5.3]], court: [[0, 5.3]], great: [[0, 11.9]] },
}
