// The public latrine: a grand one, a plain one, jars in an alley, a street of them; their seats, signs and solid parts. Metres, front at +z.
const cream = [0xf0dcb4, 0xffffff, 0xb5402c], rose = [0xe0a488, 0xf6e6dc, 0x2f8fa3], straw = [0xecd09a, 0xffffff, 0x2f7f8c], sand = [0xe6c49a, 0xf6e6dc, 0x7f9a44]
const grandV = [{ from: [0, 0.4, 1], aim: [0, 1, -0.6], fit: 14.5, wide: 26 }, { from: [0.55, 0.75, 1], aim: [0, 0.9, -0.6], fit: 15.5, wide: 27 }, { from: [-0.1, 0.5, 1], aim: [0.6, 1.6, -4], fit: 6.5, wide: 14 }, { from: [-0.5, 0.45, -1], aim: 1.6, fit: 15.5, wide: 29 }]
const plainV = [{ from: [0.12, 0.45, 1], aim: [0, 1, -0.6], fit: 10, wide: 22 }, { from: [0.6, 0.6, 1], aim: [0, 1, -0.6], fit: 11, wide: 23 }, { from: [0.1, 0.45, 1], aim: [-1.2, 1.4, -3], fit: 5.5, wide: 12 }, { from: [-0.5, 0.45, -1], aim: 1.3, fit: 11.5, wide: 24 }]
const jarV = [{ from: [0.3, 0.45, 1], aim: 0.8, fit: 5, wide: 12 }, { from: [0.5, 0.5, -1], aim: 0.8, fit: 5.5, wide: 12 }]
const slab = (x0, x1, z0, z1, h, from = 0) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, from, h] // a solid from its edges
const within = (u, v, x0, x1, z0, z1) => u > x0 && u < x1 && v > z0 && v < z1
// [x, z, facing, height of the seat above the ground outside]. The same numbers as `size` and seatsOf() in models/forica.js.
const at = (x, z, turn, y, more) => Object.assign([+x.toFixed(3), +z.toFixed(3), +turn.toFixed(4), y], more)
const back = (n, x0, z, y, marks) => Array.from({ length: n }, (_, i) => at(x0 + 1.15 * i, z, 0, y, marks[i]))
const flank = (n, x, z0, y) => Array.from({ length: n }, (_, i) => at(x, z0 + 1.15 * i, x < 0 ? Math.PI / 2 : -Math.PI / 2, y))
export default {
  r: 12, views: grandV,
  kinds: [
    { name: 'Twenty marble seats, 14 x 12 m', put: [{ piece: 'grand', tints: cream }, { piece: 'sitters', tints: cream }], people: [[2.4, 5.2, 3.1], [1.7, 1.2, 3.1, 0.14]] },
    { name: 'The same, empty', put: [{ piece: 'grand', tints: rose }], people: [[1.725, -2.6, 3.1, 0.14]] },
    { name: 'Eight wooden seats, 10 x 9 m', r: 9, views: plainV, put: [{ piece: 'plain', tints: straw }, { piece: 'sittersPlain', tints: straw }], people: [[2.65, 3.7, 3.1]] },
    { name: 'Jars in an alley corner', r: 5, views: jarV, put: [{ piece: 'jar', tints: sand }], people: [[-0.42, 0.75, 3.14]] },
    { name: 'A street with both', r: 36, views: [{ from: [0.2, 0.38, 1], aim: [0, 2, 0], fit: 34, wide: 60 }, { from: [1, 0.4, 0.8], aim: [6, 2, 0], fit: 24, wide: 46 }],
      put: [{ of: 'insula', piece: 'balcony', x: -29, tints: [0xe6c08c, 0xffffff, 0xb5402c] }, { of: 'baths', piece: 'round', x: -14.5, tints: rose }, { piece: 'grand', tints: cream }, { piece: 'sitters', tints: cream }, { of: 'workshop', piece: 'carpenter', x: 13, tints: straw }, { piece: 'plain', x: 23.5, z: 1.3, tints: sand }, { piece: 'sittersPlain', x: 23.5, z: 1.3 }, { piece: 'jar', x: 30.8, z: 1.5, tints: [0xe6c08c, 0xffffff, 0xb5402c] }],
      people: [[2.4, 5.4, 3.1], [-14.5, 5.6, 3.1], [13, 5.3, 3], [26, 5.4, 3.1], [-6, 6.6, 1.3]] },
  ],
  signs: {
    grand: [{ text: 'VT BENE CACARET\nVENTREM PALPAVIT SOLON', x: -3.15, y: 2.36, z: -5.36, w: 2.8, h: 0.5, ink: '#5a2018' }, { text: 'DVRVM CACANTES\nMONVIT VT NITANT THALES', x: 3.15, y: 2.36, z: -5.36, w: 2.8, h: 0.5, ink: '#5a2018' }],
    plain: [{ text: 'CACATOR\nCAVE\nMALVM', x: 0.24, y: 2.42, z: -3.72, w: 0.98, h: 0.66, ink: '#8f2018' }],
  },
  // Every seat: [x, z, facing, height of the seat above the ground outside]. `free`: kept for the player, clear floor in front, nothing overhead. `talker`: his neighbour.
  // Whoever sits puts his feet on the floor, 0.54 m below the seat.
  seats: {
    grand: [...back(8, -4.025, -4.93, 0.68, { 4: { talker: true }, 5: { free: true } }), ...flank(6, -5.83, -3.4, 0.68), ...flank(6, 5.83, -3.4, 0.68)],
    plain: [...back(5, -2.35, -3.27, 0.62, { 2: { talker: true }, 3: { free: true } }), ...flank(3, -3.47, -2.15, 0.62)],
  },
  stand: { jar: [[-0.42, 0.75, Math.PI], [0.72, 0.7, Math.PI]] }, // where somebody stands, facing the jars
  // [u, v, width, depth, from, to]
  boxes: {
    grand: [slab(-6.82, 6.82, -5.98, -5.32, 3.95), slab(-1.65, 1.65, -5.9, -5.3, 4.7, 3.8), slab(-6.82, -6.22, -5.4, 4.28, 2.45), slab(6.22, 6.82, -5.4, 4.28, 2.45), // walls
      slab(-6.3, -3.55, 3.72, 4.28, 1.25), slab(-1.25, 1.25, 3.72, 4.28, 1.25), slab(3.55, 6.3, 3.72, 4.28, 1.25), slab(-0.5, 0.5, 3.62, 4.38, 1.85), // the front, the spout's pier
      ...[-3.35, -1.45, 1.45, 3.35].map((x) => slab(x - 0.26, x + 0.26, 3.7, 4.3, 2.9)), ...[-2.4, 2.4].map((x) => slab(x - 1.35, x + 1.35, 3.6, 4.4, 2.9, 2.4)), // piers and beams of the doors
      ...[-3.11, -1.69, 1.69, 3.11].map((x) => slab(x - 0.06, x + 0.06, 3.08, 3.8, 2.4)), // the leaves
      slab(-6.3, 6.3, -5.4, -4.5, 0.68), slab(-6.3, -5.4, -4.5, 3.07, 0.68), slab(5.4, 6.3, -4.5, 3.07, 0.68), slab(-0.85, 0.85, -5.4, -5.08, 3.8, 2.3), // benches, Fortuna's shrine
      slab(-0.68, 0.68, 2.4, 3.76, 1.08), slab(-6.3, -5.45, 3.07, 3.8, 1.7), slab(5.45, 6.3, 3.07, 3.8, 1.7), slab(-5.35, -4.95, 3.3, 3.7, 1.05), slab(0.8, 1.36, 3.02, 3.58, 1.5)], // basin, buckets, water jar
    plain: [slab(-4.42, 4.42, -4.27, -3.66, 3.1), slab(-4.42, -3.86, -3.74, 2.78, 2.15), slab(3.86, 4.42, -3.74, 2.78, 2.15), slab(-3.94, 1.75, 2.26, 2.78, 1.2), slab(3.55, 3.94, 2.26, 2.78, 1.2), // walls
      slab(1.75, 1.95, 2.34, 2.7, 2.7), slab(3.35, 3.55, 2.34, 2.7, 2.7), slab(1.5, 3.8, 1.9, 3.15, 3.2, 2.5), slab(1.94, 2.08, 1.1, 2.34, 2.0), // posts, the little roof, the open door
      slab(-3.94, 2.95, -3.74, -2.89, 0.64), slab(-3.94, -3.09, -2.89, 0.85, 0.64), slab(2.9, 3.98, -3.74, -2.42, 2.1), slab(3.2, 3.94, -1.42, -0.68, 1.05), slab(3.12, 3.94, -0.2, 0.6, 1.7)], // benches, cistern, hand basin, bucket
    jar: [slab(-1.77, 1.77, -1.17, -0.69, 1.9), slab(-1.77, -1.29, -0.76, 0.97, 1.5), slab(-0.92, 0.08, -0.8, 0.2, 1.08), slab(0.35, 1.2, -0.62, 0.12, 0.92)],
  },
  floor: {
    grand: (u, v) => (within(u, v, -6.3, 6.3, -5.4, 3.8) || within(u, v, -3.15, -1.65, 3.7, 4.57) || within(u, v, 1.65, 3.15, 3.7, 4.57) ? 0.14 : 0),
    plain: (u, v) => (within(u, v, -3.94, 3.94, -3.74, 2.34) || within(u, v, 1.95, 3.35, 2.3, 3.0) ? 0.08 : 0),
  },
  doors: { grand: [[2.4, 5.2], [-2.4, 5.2]], plain: [[2.65, 3.6]] },
}
