// The House of the Vestals, January 49 BC: its measures (the model reads them from here too), views, solid parts and people. Not entered: you look in over the low gate, or from the square over the wall.
// The lot is 28.75 x 15, middle (58.19, 69.14), turned -0.3665, floor 0. The door is on the short side towards the shrine (-x), as on the plan; +z is the side of the hill.
export const D = {
  w: 28.75, d: 15, X: 13.75, Z: 6.95, // outer faces of the walls
  south: { z: 2.3, top: 6.3 }, west: { x: -9.2, top: 3.95 }, wall: 3.5, t: 0.4, // the two rows of rooms, and the closed wall round the rest of the court
  walk: { z: 0.2, h: 2.75, n: 8, x0: -8.5, x1: 13.0 }, // the covered walk before the six rooms
  tree: [4.4, -3.1], mill: [-6.7, -5.4], jars: [11.2, -5.9], altar: [-1.6, -3.0], grille: 4.9,
}
export const gaps = [{ on: 'x', at: -D.X, c: -2.0, w: 2.3, top: 2.95 }, { on: 'x', at: D.west.x, c: -2.0, w: 2.3, top: 2.95 }]
export const doors = Array.from({ length: 7 }, (_, i) => D.walk.x0 + ((D.walk.x1 - D.walk.x0) * (i + 0.5)) / 7) // six rooms and the stairs
const box = (x0, x1, z0, z1, top) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, top], up = (x, z, yaw, y = 0, rank = 'vestal') => ({ x, y, z, yaw, rank, stand: true, when: 0.3 })
export const crowd = { empty: 0, ordinary: 1, full: 1, far: 90, none: 160, rows: () => [], options: { seed: 6, extra: [up(-6.4, -4.2, 2.9), up(2.2, -2.6, 1.6), up(9.6, -4.9, 2.4), up(8.2, -4.4, 1.9, 0, 'attendant'), up(-15.6, 0.3, -1.4, 0, 'attendant'), up(-17.4, -4.4, 1.2, 0, 'woman')] } }
export default {
  r: 21, place: { yaw: -0.3665, w: D.w, d: D.d, floor: 0 },
  views: [{ from: [-0.75, 0.62, -1], aim: [-1, 2.6, -1], fit: 25, wide: 46 }, { from: [-1, 0.14, -0.12], aim: [-9, 2.6, -1.6], fit: 14, wide: 30 }, { from: [0.35, 1.05, -1], aim: [1, 1.8, -1.5], fit: 25, wide: 42 }, { from: [0.6, 0.45, 1], aim: [0, 3, 0], fit: 28, wide: 50 }],
  outside: [{ piece: 'house' }], people: [], crowd,
  boxes: { house: [box(-D.X, D.X, D.south.z, D.Z, 6.8), box(-D.X, D.west.x, -D.Z, D.south.z, 4.4), box(D.west.x, D.X, -D.Z, -D.Z + D.t, D.wall), box(D.X - D.t, D.X, -D.Z, D.south.z, D.wall)] }, doors: { house: [[-D.X, -2]] }, floor: () => 0,
}
