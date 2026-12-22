// The round Shrine of Vesta at the east end of the Forum, January 49 BC: its measures (the model reads them from here too), views, solid parts and people. Nobody walks in: only the Vestals did.
// The lot is 15 x 15, middle (35.01, 56.4), turned -0.3665, floor 0. The door looks to +z, as on the plan; the square lies behind, to the left (-x, -z).
const pi = Math.PI, { sin, cos } = Math
export const STEP = 0.1625, F = 3 * STEP
export const D = {
  w: 15, d: 15, steps: 3, foot: 7.4, tread: 0.4, // the round steps: the radius of the lowest one
  n: 20, ring: 5.95, r: 0.28, h: 5.1, front: 2.6, // columns: how many, the circle they stand on, their radius and height; the front gap from middle to middle
  beam: { in: 5.63, out: 6.25, high: 0.95 },
  roof: { eave: 6.86, y: 6.62, top: 9.9, vent: 1.0 }, cap: { y: 10.3, r: 1.15 }, statue: 1.95, heads: 10,
  room: { out: 3.9, in: 3.5, high: 5.85 }, door: { half: 0.95, high: 3.7 }, window: { at: -2.22, half: 0.24, low: 2.5, top: 4.5 }, // at: the window's direction, towards the square
  hearth: { r: 0.85, h: 0.72 }, screen: 2.05,
}
const a0 = Math.asin(D.front / 2 / D.ring), gap = (2 * pi - 2 * a0) / (D.n - 1)
export const angles = Array.from({ length: D.n }, (_, i) => a0 + gap * i) // of the columns, from the door towards +x and round
const boxes = [0, pi / 4, pi / 2, (3 * pi) / 4].map((t) => [0, 0, 13.6, 5.7, 0, 6.6, t])
const up = (x, z, yaw, y = 0, rank = 'citizen') => ({ x, y, z, yaw, rank, stand: true, when: 0.3 })
export const crowd = { empty: 0, ordinary: 1, full: 1, far: 90, none: 160, rows: () => [], options: { seed: 12, extra: [
  up(-1.55, 0.35, 1.75, F, 'vestal'), // she minds the fire
  up(3.15, 5.45, 0.35, F, 'vestal'), // she has stepped out for air
  up(5.0, 9.0, -2.5, 0, 'woman'), up(-4.7, 9.3, 2.5, 0, 'woman'), up(-5.7, 9.6, 2.2, 0, 'citizen'),
] } }
export default {
  r: 17, place: { yaw: -0.3665, w: D.w, d: D.d, floor: 0 },
  views: [{ from: [0.42, 0.2, 1], aim: [0, 5.6, 0], fit: 18, wide: 34 }, { from: [0.02, 0.1, 1], aim: [0, 4.6, 3], fit: 13, wide: 26 }, { from: [-1, 0.32, -0.76], aim: [0, 5.6, 0], fit: 19, wide: 36 }, { from: [0.7, 0.85, 0.7], aim: [0, 5, 0], fit: 21, wide: 38 }],
  outside: [{ piece: 'shrine' }], people: [], crowd, boxes: { shrine: boxes }, doors: { shrine: [[0, D.room.out]] },
  floor: (u, v) => { const q = Math.hypot(u, v), i = Math.floor((D.foot - q) / D.tread) + 1; return q > D.foot ? 0 : Math.min(3, i) * STEP },
}
