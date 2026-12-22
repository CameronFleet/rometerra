// The Domus Publica on the Sacred Way, the high priest's official house, January 49 BC: its measures (the model reads them from here too), views, solid parts and people. Not entered: you look in at the open door.
// The lot is 21 x 26, middle (68.89, 50.45), turned 2.7751, floor 0. +z is the front, to the Sacred Way. No higher than 7 m: Cicero looks over it.
export const F = 0.325
export const D = {
  w: 21, d: 26, X: 10, Z: 12.3, back: -12.6, // the outer walls
  shop: { x0: 4.2, top: 3.5 }, porch: { x: 3.1, z: 8.2, top: 4.45, cols: [-2.15, 2.15], colz: 11.75, h: 3.7, r: 0.31 }, // between two shops: the open porch before the door
  hall: { z0: -3.2, z1: 8.2, top: 4.9, r: [-5.6, 5.6, -2.9, 7.9], high: 4.5, open: [-1.8, 1.8, 0.9, 4.5], pool: [-1.3, 1.3, 1.4, 4.0], yi: 5.0, ridge: 6.3 },
  garden: { wall: 3.95, walls: [-9.65, 9.65, -12.25, -3.5], cols: [-7.0, 7.0, -10.0, -5.8], nx: 6, nz: 3, h: 2.45, top: 3.8 },
}
export const gaps = { front: { on: 'z', at: 8.05, c: 0, w: 2.6, top: 3.2 }, back: { on: 'z', at: -3.2, c: 0, w: 3.4, top: 3.0 } }
const { hall: H, garden: G, porch: O } = D, box = (x0, x1, z0, z1, a, c) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, a, c], up = (x, z, yaw, y = 0, rank = 'citizen') => ({ x, y, z, yaw, rank, stand: true, when: 0.3 })
export const crowd = { empty: 0, ordinary: 1, full: 1, far: 90, none: 160, rows: () => [], options: { seed: 33, extra: [up(1.75, 0.1, 0.35, F, 'woman'), up(-1.75, 8.9, 0.5, F, 'attendant'), up(2.0, 14.2, -2.6, 0, 'senator'), up(3.0, 14.9, -2.2, 0, 'citizen'), up(-6.6, 14.3, 2.9, 0, 'woman')] } }
export default {
  r: 21, place: { yaw: 2.7751, w: D.w, d: D.d, floor: 0 },
  views: [{ from: [0.5, 0.32, 1], aim: [0.5, 2.8, 5], fit: 23, wide: 42 }, { from: [0.02, 0.08, 1], aim: [0, 2.9, 11], fit: 13, wide: 28 }, { from: [-0.6, 0.9, 0.7], aim: [0, 1.5, -1], fit: 29, wide: 48 }, { from: [0.6, 0.6, -1], aim: [0, 2, -4], fit: 27, wide: 46 }],
  outside: [{ piece: 'house' }], people: [], crowd,
  boxes: { house: [box(-D.X, -O.x, O.z, D.Z, 0, 4.2), box(O.x, D.X, O.z, D.Z, 0, 4.2), box(-D.X, D.X, H.z0, H.z1, 0, 5.4), box(-D.X, D.X, D.back, H.z0, 0, G.wall), ...O.cols.map((x) => [x, O.colz, 0.8, 0.8, F, F + O.h])] },
  doors: { house: [[0, 12.7]] }, floor: (u, v) => (Math.abs(u) < O.x && v > O.z ? (v < D.Z ? F : v < D.Z + 0.4 ? F / 2 : 0) : 0),
}
