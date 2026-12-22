// The Regia, the office of the high priest, January 49 BC: its measures (the model reads them from here too), views, solid parts and people. Not entered: you look in at the door and over the wall.
// The lot is 20 x 15, middle (48.46, 38.81), turned -0.3665, floor 0. +z is the front, towards Vesta; -z the Sacred Way; -x the square. No higher than 6 m: Cicero looks over it.
const { hypot, atan2 } = Math
// Corners: [x, z, height of the wall, how far its top leans out along x, along z]. Nothing is square.
export const D = {
  w: 20, d: 15,
  A: [-9.2, 6.15, 3.75, -0.16, 0.12], B: [9.0, 5.3, 3.4, 0.2, 0.26], C: [8.2, -0.75, 3.45, 0.14, 0], E: [-8.8, 0.3, 3.7, -0.12, 0], // the house: front left, front right, back right, back left
  I: [9.2, -6.3, 2.35, 0, 0], H: [-1.0, -7.1, 2.5, 0, 0], G: [-8.3, -5.0, 2.45, 0, 0], // the court's wall: three more corners make it a crooked pentagon
  ridge: [[-9.1, 3.2, 5.35], [8.75, 2.35, 4.95]], sag: 0.22, eave: 0.5, wall: 0.45,
  door: { u: 9.2, w: 1.7, h: 2.55 }, mars: { u: 4.3, w: 2.5, low: 0.75, h: 2.75 }, ops: { u: 13.6, w: 0.85, h: 1.85 }, gate: { u: 3.0, w: 1.7, h: 2.1 }, // u: along the wall, from its first corner
  room: [-1.95, 2.35], // the middle room: between which x
  laurels: [[-5.4, -2.5, 4.5], [-2.0, -4.2, 4.15]], well: [2.0, -4.6], base: [-6.9, -1.0], ram: [0.6, -2.5], shed: 5.6,
}
const wall = ([x, z], [p, q], top, t = 0.5) => [(x + p) / 2, (z + q) / 2, hypot(p - x, q - z), t, 0, top, -atan2(q - z, p - x)]
const up = (x, z, yaw, y = 0, rank = 'citizen') => ({ x, y, z, yaw, rank, stand: true, when: 0.3 })
export const crowd = { empty: 0, ordinary: 1, full: 1, far: 90, none: 160, rows: () => [], options: { seed: 21, extra: [up(2.9, 8.7, -2.6, 0, 'senator'), up(1.7, 8.5, 2.2, 0, 'attendant'), up(1.9, -2.9, -1.4, 0.05, 'attendant'), up(-11.9, 0.7, 1.1, 0, 'citizen'), up(-12.2, 5.5, 2.0, 0, 'poor')] } }
export default {
  r: 19, place: { yaw: -0.3665, w: D.w, d: D.d, floor: 0 },
  views: [{ from: [-0.75, 0.3, 1], aim: [-0.5, 2.2, 0], fit: 26, wide: 42 }, { from: [-1, 0.22, 0.12], aim: [-4, 2.4, 1.5], fit: 14, wide: 28 }, { from: [0.1, 0.12, 1], aim: [0, 2.2, 5], fit: 20, wide: 32 }, { from: [0.35, 0.75, -1], aim: [0, 1.4, 0], fit: 23, wide: 42 }],
  outside: [{ piece: 'house' }], people: [], crowd,
  boxes: { house: [[-0.2, 2.7, 17.6, 6.3, 0, 5, 0.05], wall(D.C, D.I, 2.4), wall(D.I, D.H, 2.4), wall(D.H, D.G, 2.4), wall(D.G, D.E, 2.4)] }, doors: { house: [[0, 5.75]] }, floor: () => 0,
}
