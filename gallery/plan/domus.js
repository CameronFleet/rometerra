// The atrium houses: variants, a street of them, their signs and solid parts.
const cream = [0xf4e4c2, 0xffffff, 0xb5402c], sand = [0xecd0a0, 0xf6e6dc, 0x2f7f8c], rose = [0xe6b494, 0xffffff, 0xc9922f], ochre = [0xe9c07c, 0xf2ddd0, 0x7c2f3a]
const one = (fit, aim, wide) => [{ from: [0.42, 0.88, 1], aim, fit, wide }, { from: [-0.45, 0.4, 1], aim, fit, wide }, { from: [-0.1, 1.9, 1], aim, fit: fit * 0.95, wide }]
const block = (x, z, w, d, h, y = 0) => [x, z, w, d, y, h]
const all = (q, h, w = 0.6, d = w) => q.map(([x, z]) => block(x, z, w, d, h))
// u from the door's middle: half its width, the front, the passage's end, its two heights, half the step's width, how far the step reaches.
const way = (u, v, half, front, end, lo, hi, wide, out) => (Math.abs(u) < half && v <= front && v >= end ? lo + ((hi - lo) * (front - v)) / (front - end) : Math.abs(u) < wide && v > front && v < out ? (v < front + 0.33 && Math.abs(u) < half + 0.25 ? lo : 0.14) : 0)
const within = (u, v, x0, x1, z0, z1) => u > x0 && u < x1 && v > z0 && v < z1
export default {
  before: 'domus.jpg',
  r: 12,
  views: one(16, 2.2, 32),
  kinds: [
    { name: 'The atrium house, 14 x 12 m', put: [{ piece: 'atrium', tints: cream }], views: [...one(16, 2.2, 32), { from: [0.02, 0.16, 1], aim: [-4.35, 1.8, 3], fit: 5.6, wide: 12 }], people: [[-2.2, 5.6, 0.4], [0.5, 5.75, 3.1], [3.6, 5.35, 0.2], [4.7, 5.4, -0.3]] },
    { name: 'The old stone house, 10 x 12 m', put: [{ piece: 'old', tints: ochre }], views: one(13.5, 2.8, 28), people: [[0.4, 5.6, 3.1], [-3, 5.3, 0.2]] },
    { name: 'With a garden court, 14 x 12 m', put: [{ piece: 'garden', tints: rose }], views: [...one(16.5, 2.6, 32), { from: [0.75, 0.75, 1], aim: [4.4, 1.2, -1], fit: 9, wide: 17 }], people: [[-2.95, 5.5, 0.4], [0.4, 5.75, 3.1], [3.5, -2.3, 0.5]] },
    { name: 'The great house, 27 x 24 m', r: 21, put: [{ piece: 'grand', tints: cream }], views: [{ from: [0.42, 0.8, 1], aim: [0, 1.5, 0], fit: 32, wide: 50 }, { from: [-0.3, 0.26, 1], aim: [0, 2.4, 8], fit: 19, wide: 34 }, { from: [0.25, 1, -1], aim: [0, 1, -4], fit: 28, wide: 44 }, { from: [0, 0.12, 1], aim: [0, 2.3, 8], fit: 7, wide: 16 }],
      people: [[2.9, 12.2, 0.3], [-9, 11, 0.4], [-10.6, 11.1, -0.2], [9.6, 11, 0.1], [4.6, 12.3, 3.1], [-3.4, -2, 2.6, 0.35], [3.9, 6.2, -2, 1.15]] },
    { name: 'A street of them', r: 34, put: [{ piece: 'atrium', x: -22, tints: sand }, { piece: 'old', x: -9.5, tints: ochre }, { piece: 'garden', x: 3, tints: rose }, { piece: 'atrium', x: 17.5, flip: true, tints: cream }, { piece: 'old', x: 30, flip: true, tints: sand }],
      views: [{ from: [0.3, 0.6, 1], aim: [2, 2, 0], fit: 44, wide: 64 }, { from: [-1, 0.3, 0.7], aim: [-10, 2, 0], fit: 26, wide: 50 }, { from: [1, 0.45, 0.6], aim: [14, 2, 0], fit: 28, wide: 50 }], people: [[-21.5, 5.7, 3.1], [-9, 5.6, 3], [3.5, 5.7, 3.1], [17, 5.7, 3], [21, 5.5, 0.4]] },
    { name: 'Among the neighbours', r: 36, put: [{ of: 'insula', piece: 'balcony', x: -26, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { piece: 'atrium', x: -11.5, tints: cream }, { of: 'thermopolium', piece: 'rooms', x: 1.5, tints: [0xdf9f7c, 0xf6e6dc, 0x2f7f8c] }, { piece: 'garden', x: 14.5, tints: rose }, { of: 'insula', piece: 'leaning', x: 27.5, tints: [0xd99a7a, 0xf6e6dc, 0x2f7f8c] }],
      views: [{ from: [0.25, 0.5, 1], aim: [0, 3.5, 0], fit: 42, wide: 64 }, { from: [-0.6, 0.4, 1], aim: [-8, 3, 0], fit: 28, wide: 50 }], people: [[-11, 5.7, 3.1], [2, 5.3, 3.1], [14.9, 5.7, 3.1], [-25.4, 6.8, 3], [28, 6.8, 3]] },
  ],
  signs: {
    atrium: [{ text: 'C·SALLVSTIVM\nAED·O·V·F', x: 4.55, y: 1.86, z: 4.26, w: 2.5, h: 0.95, ink: '#a3261a' }],
    garden: [{ text: 'LOCATVR', x: 5.0, y: 2.0, z: 4.09, w: 1.7, h: 0.4, ink: '#8f2018' }],
    grand: [{ text: 'M·CASELLIVM·AED\nVICINI·ROGANT', x: 9.9, y: 1.92, z: 9.935, w: 3.2, h: 0.95, ink: '#a3261a' }],
  },
  boxes: {
    atrium: [block(-5.71, 3.1, 1.18, 2.2, 5), block(1.36, 3.1, 9.87, 2.2, 5), block(-5.85, -1.68, 0.9, 7.35, 5), block(5.45, -1.68, 1.7, 7.35, 5), block(0, -4.93, 12.6, 0.85, 5), block(0, -1.08, 3, 2.65, 1.6), block(0, -2.98, 1.5, 0.62, 2), block(3.6, -2.4, 0.6, 1, 1.7), block(-3.3, 0.9, 0.5, 0.5, 2), block(4.2, 4.46, 3.4, 0.55, 0.6), ...all([[-5.85, 4.62], [-2.85, 4.62]], 1.8), block(2.2, 4.5, 0.5, 0.5, 1)],
    old: [block(0, -0.67, 8.7, 9.65, 6.5), block(3.25, 4.45, 2, 0.55, 0.6)],
    garden: [block(-5.74, 3.1, 1.33, 2.2, 5), block(-0.61, 3.1, 5.83, 2.2, 5), block(-5.9, -0.12, 1, 4.35, 5), block(1.95, -0.12, 0.7, 4.35, 5), block(-2.05, -3.95, 8.7, 3.2, 7), block(-2.05, -0.4, 2, 1.6, 1.6), ...all([[-5.8, 4.62], [-2.8, 4.62]], 1.8), block(4.45, 3.9, 4.3, 0.3, 2.9), block(6.45, -0.7, 0.3, 9.4, 3), block(4.45, -5.4, 4.3, 0.3, 4), block(4.3, 4.3, 2.6, 0.55, 0.6)],
    grand: [block(-4.02, 9.5, 5.75, 2.2, 6.4), block(4.02, 9.5, 5.75, 2.2, 6), ...[-1, 1].flatMap((s) => [block(s * 6.25, 4.7, 1.3, 7.4, 6.4), block(s * 4.45, 0.5, 4.9, 1, 6.4), ...all([[s * 2.6, 2.45], [s * 2.6, 6.8], [s * 2.25, 11.55]], 4.6)]), block(0, 4.6, 3.5, 2.6, 1.7), block(0, 2.75, 1.8, 0.7, 2.1),
      ...Array.from({ length: 10 }, (_, i) => all([[-9.9 + 2.2 * i, -8.75], [-9.9 + 2.2 * i, -2.55]], 3.5)).flat(), ...all([[-9.9, -4.62], [-9.9, -6.68], [9.9, -4.62], [9.9, -6.68]], 3.5), block(0, -5.65, 8, 2.3, 0.6), ...[-1, 1].flatMap((s) => [block(s * 5.2, -3.7, 6.6, 0.5, 0.5), block(s * 5.2, -7.6, 6.6, 0.5, 0.5), ...all([[s * 4.75, -5.65], [s * 6.35, -5.6], [s * 8.4, -5.6]], 2)]), block(9.87, 4.95, 5.95, 9.9, 5), block(-9.87, 4.95, 5.95, 9.9, 7), block(12.7, -5.75, 0.35, 11.4, 4.6), block(-12.7, -5.75, 0.35, 11.4, 4.6), block(0, -11.3, 25.7, 0.35, 4.6), block(9.9, 10.16, 4.4, 0.55, 0.6), block(-9.9, 10.16, 4.4, 0.55, 0.6)],
  },
  // steps at the doors, and the passages that climb to the halls
  floor: {
    atrium: (u, v) => (within(u, v, -5.4, 4.6, -4.5, 2) ? 1.05 : way(u + 4.35, v, 0.77, 4.2, 2, 0.24, 1.05, 1.5, 4.9)), old: (u, v) => (Math.abs(u + 3.05) < 0.95 && v > 4.1 && v < 4.75 ? 0.2 : 0),
    garden: (u, v) => (within(u, v, -5.4, 1.6, -2.35, 2.05) ? 1.05 : way(u + 4.3, v, 0.77, 4.2, 2.05, 0.24, 1.05, 1.5, 4.9)), // the hall, the master's room, three steps down, then the walks round the garden
    grand: (u, v) => (within(u, v, -5.6, 5.6, 1, 8.41) || within(u, v, -2, 2, 0, 1.01) ? 1.15 : within(u, v, -2, 2, -1.2, 0.01) ? 1.15 + (0.8 * v) / 1.2 : within(u, v, -9.6, 9.6, -8.45, -2.85) ? 0.04 : within(u, v, -12.5, 12.5, -11.1, 0) ? 0.35 : way(u, v, 1.15, 10.6, 8.4, 0.3, 1.15, 2.3, 11.7)),
  },
  doors: { atrium: [[-4.35, 4.6]], old: [[-3.05, 4.6]], garden: [[-4.3, 4.6]], grand: [[0, 11.2]] },
}
