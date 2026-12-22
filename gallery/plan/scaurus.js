// The house of Scaurus on the Palatine, for sale in January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// From the city to the model: the lot in plan/palatine/outline.json is 46 x 56, middle (37, 232), turned 1.047, floor at 25. With dx, dz from that middle, c = cos(1.047), s = sin(1.047):
//   x = dx * c - dz * s,   z = dx * s + dz * c.
// So the street door (61.25, 246) is at (0, +28): the front looks to +z, east-south-east, to the hilltop street. -x is south-south-west: the edge of the hill, with the Circus Maximus 25 m below. -z is
// west-north-west: a sheer drop behind the left half of the garden, and Quintus Cicero's roofs behind the right half. +x is a narrow lane beside Hortensius's house.
const { abs, max, min, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
const step = 0.1625, F = 2 * step
export const D = {
  w: 46, d: 56, X: 22.5, Z: 27.5, F, step, in: 0.34, t: 0.4, // X, Z: the outer faces of the walls; the eaves stay inside the lot
  porch: { x: 3.6, z: 24.7, top: 6.0, col: [2.45, 27.0] },
  way: { x: 1.9, z0: 21.7, z1: 24.3, top: 5.4 }, // the passage from the street door
  // THE HALL: four columns of 38 Roman feet (11.25 m). 50 feet wide, because Vitruvius wants a hall three quarters as high as it is wide; 21.2 long, the diagonal of that square, his third rule of length
  hall: { x: 7.5, z0: 0, z1: 21.2, t: 0.5, col: [3.05, 6.5, 14.7], order: 11.25, r: 0.62, beam: 0.78, top: 12.55, open: [-2.5, 2.5, 7.1, 14.1], pool: [-1.75, 1.75, 7.85, 13.35], wall: 13.15, ridge: 14.35 },
  tab: { x: 4.2, z0: -5, z1: -0.5, top: 5.2 }, // the reception room between hall and garden
  gal: { x0: -16.6, x1: -8, z0: 6.4, z1: 21.2, top: 5.3 }, // the picture gallery
  dine: { x0: -16.6, x1: -8, z0: -5, z1: 6, top: 5.1 }, // the dining room under dust sheets
  old: { x0: 8, x1: 22.1, z0: 9.4, z1: 21.2, top: 4.4, open: [13.2, 16.9, 13.4, 17.1], pool: [13.9, 16.2, 14.1, 16.4] }, // a small old hall, where the caretaker lives
  store: { x0: 8, x1: 22.1, z0: 1.4, z1: 9, top: 4.1 },
  left: -17, back: -5.4, yard: 1.0, // outer faces: the left wing, the garden front, the wall on the kitchen yard
  walk: { z: -8.2, n: 9, x0: -16.5, x1: 7.6, order: 3.1 }, // the colonnade on the garden
  garden: { rail: 0.5, thick: 0.4, turn: -3, high: 3.0, gate: 12.6 }, // rail: the low wall on the view; turn: where the back wall becomes high; gate: from here the left wall is high
  pool: [-2.4, 2.4, -24, -12.2], // the dry pool
  bones: { x0: -17.4, x1: -7.6, z: -20.6, half: 1.95, high: 3.55, n: 11 }, // 8.4 of backbone and 3.4 of head: 40 Roman feet
}
const { porch, way, hall: H, tab: T, gal: A, dine: N, old: O, store: S, walk: W, garden: G, pool: Q, bones: B } = D
const X = D.X - D.t / 2, XL = D.left + D.t / 2, ZB = D.back + D.t / 2, ZY = D.yard + D.t / 2, HX = H.x + H.t / 2
// Openings a person walks through, and one window. on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height; low: sill
export const gaps = {
  front: { on: 'z', at: 24.5, c: 0, w: 3.2, top: 4.6 }, wayIn: { on: 'z', at: 21.45, c: 0, w: 3.8, top: 5.0 },
  tabH: { on: 'z', at: -0.25, c: 0, w: 6.4, top: 4.7 }, tabG: { on: 'z', at: ZB, c: 0, w: 3.6, top: 3.6, out: 1 },
  galH: { on: 'x', at: -HX, c: 17.6, w: 3.0, top: 3.9 }, dineH: { on: 'x', at: -HX, c: 3.0, w: 2.8, top: 3.6 }, oldH: { on: 'x', at: HX, c: 17.6, w: 3.0, top: 3.4 }, storeH: { on: 'x', at: HX, c: 4.6, w: 2.8, top: 3.2 },
  galD: { on: 'z', at: 6.2, c: -12.3, w: 2.8, top: 3.3 }, galW: { on: 'x', at: XL, c: 13.0, w: 2.8, top: 3.2, out: 1 },
  dineG: { on: 'z', at: ZB, c: -12.3, w: 5.0, top: 3.6, out: 1 }, window: { on: 'x', at: XL, c: 1.0, w: 2.4, low: 1.2, top: 3.2, out: 1 },
  oldS: { on: 'z', at: 9.2, c: 11.2, w: 2.8, top: 3.0 }, service: { on: 'x', at: X, c: 15.2, w: 2.8, top: 3.0, out: 1 }, storeY: { on: 'z', at: ZY, c: 12.4, w: 2.8, top: 2.9, out: 1 },
  gate: { on: 'x', at: -X, c: 17.5, w: 2.8, top: 2.9, out: 1 },
}
export const giants = [[-H.col[0], H.col[1]], [H.col[0], H.col[1]], [-H.col[0], H.col[2]], [H.col[0], H.col[2]]]
export const walkCols = range(W.n).map((i) => [W.x0 + ((W.x1 - W.x0) * i) / (W.n - 1), W.z])
export const porchCols = [[-porch.col[0], porch.col[1]], [porch.col[0], porch.col[1]]]
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  // the hall
  baseL: [-3.0, 25.55, 0.95, 0.95, 0.85], baseR: [3.0, 25.55, 0.95, 0.95, 0.85], sheetA: [6.55, 9.4, 1.3, 2.9, 1.1], statueA: [-6.4, 9.4, 1.0, 1.0, 2.6], statueB: [6.5, 1.3, 1.0, 1.0, 2.6], plinthA: [-6.4, 12.7, 1.0, 1.0, 1.1], chestH: [6.6, 13.2, 0.9, 1.5, 0.85], lampH1: [-2.3, 15.75, 0.5, 0.5, 2.5], lampH2: [-6.5, 20.4, 0.5, 0.5, 2.5], tower: [-5.75, 6.7, 2.2, 1.7, 7.0], bucket: [2.6, 15.75, 0.5, 0.5, 0.7],
  // the reception room
  desk: [-0.95, -2.6, 2.3, 1.0, 0.9], gems: [3.55, -3.4, 0.9, 1.5, 1.5], seatT: [-0.95, -3.7, 0.7, 0.7, 1.1], rolled: [-3.65, -2.0, 0.6, 2.2, 0.6],
  // the picture gallery
  crateA: [-8.9, 13.0, 1.2, 2.2, 1.5], lean: [-15.8, 9.6, 0.9, 2.4, 1.8], easel: [-12.6, 19.9, 1.8, 0.9, 2.4], ladder: [-15.75, 17.2, 0.9, 0.7, 3.3], bench: [-12.3, 13.0, 1.0, 2.6, 0.55], crateB: [-9.3, 20.2, 1.6, 1.0, 1.0], urnG: [-15.9, 20.4, 0.8, 0.8, 1.4], headA: [-16.2, 14.6, 0.55, 0.55, 1.9], headB: [-16.2, 11.7, 0.55, 0.55, 1.3], headC: [-16.2, 6.8, 0.55, 0.55, 1.9],
  // the dining room: every shape under its sheet
  couchA: [-15.2, -1.0, 1.2, 3.5, 1.0], couchB: [-13.0, 1.5, 3.3, 1.2, 1.0], couchC: [-9.4, -1.0, 1.2, 3.5, 1.0], tableD: [-12.3, -1.0, 1.25, 1.25, 0.6], chairD: [-15.6, 3.1, 0.9, 0.9, 1.1], statueD: [-15.8, -4.1, 1.0, 1.0, 2.5], lampD: [-15.6, 4.9, 0.6, 0.6, 2.1], stackD: [-8.9, -4.2, 1.1, 1.0, 1.6], foldA: [-14.72, -4.4, 0.4, 1.2, 3.5], foldB: [-9.9, -4.4, 0.4, 1.2, 3.5],
  // the old hall
  bed: [20.7, 20.4, 2.2, 1.1, 0.9], fire: [19.3, 18.2, 0.8, 0.8, 1.0], table: [17.6, 20.3, 1.5, 0.9, 0.85], stool: [16.4, 20.2, 0.6, 0.5, 0.5], cradle: [21.1, 18.6, 0.8, 1.0, 0.6], leafA: [21.93, 13.1, 0.4, 1.5, 3.0], leafB: [21.93, 17.3, 0.4, 1.5, 3.0], basket: [17.6, 19.3, 0.55, 0.55, 0.5], shrine: [10.4, 20.8, 1.3, 0.8, 2.4], loom: [21.5, 11.6, 0.8, 2.0, 2.2], jars: [16.8, 9.85, 3.0, 0.8, 1.1], trunk: [20.6, 9.95, 1.4, 0.8, 0.8],
  // the store: what will be sold with the house, or without it
  sheetB: [20.3, 6.8, 3.0, 1.6, 1.4], sheetC: [20.6, 3.0, 2.4, 1.5, 1.1], bronzes: [16.2, 8.3, 3.4, 0.9, 2.0], crates: [9.1, 8.1, 1.8, 1.5, 1.6], columns: [16.6, 2.2, 3.4, 1.0, 0.9], litter: [16.8, 5.3, 4.0, 1.7, 1.6], carts: [9.0, 2.1, 1.4, 1.0, 1.0],
  // the garden and the yard
  skull: [-5.0, -25.2, 3.4, 2.0, 1.5], bedA: [7.6, -14.0, 4.6, 2.8, 0.7], bedB: [15.8, -14.0, 6.0, 2.8, 0.7], bedC: [7.6, -20.6, 4.6, 3.4, 0.7], bedD: [15.8, -20.6, 6.0, 3.4, 0.7], bedE: [12.6, -26.0, 16.0, 1.2, 0.8], benchG: [21.6, -17.2, 0.5, 2.4, 0.5], dial: [11.4, -17.4, 0.8, 0.8, 1.2], barrow: [18.4, -10.6, 1.9, 0.9, 0.9],
  wildA: [-12.6, -13.2, 5.4, 2.4, 0.9], wildB: [-20.6, -9.6, 1.6, 3.0, 0.9], wildC: [-12.0, -25.4, 5.0, 1.5, 0.9], base1: [-5.3, -11.4, 0.95, 0.95, 1.1], fallen: [-20.6, -2.4, 1.1, 3.0, 0.8], tubA: [-17.6, 4.9, 0.8, 0.8, 1.5], tubB: [-17.6, 9.6, 0.8, 0.8, 0.9], tubC: [-17.6, -2.4, 0.8, 0.8, 1.2], seatV: [-21.3, 6.2, 0.6, 2.6, 0.55],
  well: [19.6, -3.4, 1.1, 1.1, 0.9], oven: [20.9, -0.3, 1.8, 1.7, 1.6], coop: [9.4, -1.6, 1.6, 2.6, 1.3], wood: [15.9, 0.35, 2.4, 0.9, 1.0], tubW: [16.4, -4.6, 0.9, 0.9, 0.8], line: [16.2, -5.6, 6.0, 0.4, 2.5], ivy: [21.5, -8.9, 1.3, 1.9, 2.5], gateA: [-21.97, 15.42, 0.3, 1.3, 2.5], gateB: [-21.97, 19.58, 0.3, 1.3, 2.5], hen1: [11.4, -3.0, 0.3, 0.5, 0.5], hen2: [12.2, -1.7, 0.5, 0.4, 0.5], hen3: [13.4, -3.6, 0.5, 0.4, 0.5], hen4: [11.8, -4.4, 0.4, 0.5, 0.5],
}
const solid = Object.entries(things).filter(([, q]) => q[2]).map(([, q]) => q)
const free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[-1.36, 1.36, way.z0, way.z1], [-H.x, H.x, H.z0, H.z1], [-T.x, T.x, T.z0, T.z1], ...[A, N, O, S].map((q) => [q.x0, q.x1, q.z0, q.z1])]
const near = (l, x, z, r) => l.some(([a, c]) => abs(x - a) < r && abs(z - c) < r)
const inPool = (x, z, [a, c, e, f], m) => x > a - m && x < c + m && z > e - m && z < f + m
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) { const y = ground(x, z); return y === null || !free(x, z) ? null : y }
function ground(x, z) {
  for (const [k, q] of Object.entries(gaps)) {
    if (k === 'window') continue
    const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c
    if (abs(a) < 0.72 && abs(u) < q.w / 2 - 0.24) return (k === 'gate' || k === 'service') && abs(a) > 0.3 && x * Math.sign(q.at) > abs(q.at) ? F / 2 : F
  }
  // before the three doors
  if (z > porch.z && z < D.Z + 0.3) return near(porchCols, x, z, 0.5) || abs(x) > porch.x - D.in ? null : z > D.Z ? step : F
  if (z >= D.Z + 0.3) return z < 32 && abs(x) < 15 && (abs(x) < 3.6 || z > D.Z + 0.9) ? 0 : null
  if (x > D.X) return x < 25.5 && abs(z - gaps.service.c) < (x < D.X + 0.7 ? 1.15 : 5) ? 0 : null
  if (x < -D.X) return x > -25.5 && z < 22 && z > 14 && (x < -D.X - 0.7 || abs(z - gaps.gate.c) < 1.15) ? 0 : null
  const m = D.in, r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m)
  if (r) return near(giants, x, z, 1.16) || inPool(x, z, H.pool, 0.55) || inPool(x, z, O.pool, 0.5) ? null : F
  // the walk on the left, the garden and the kitchen yard
  const left = x > -D.X + (z > G.gate ? 0.8 : 1.15) && x < D.left - m && z < 21.7 - m, garden = x > -D.X + 1.15 && x < D.X - 0.8 && z > -D.Z + (x < G.turn + 0.4 ? 1.15 : 0.8) && z < (x > 8 + m ? D.yard - m : D.back - m)
  if (!(left && z > -D.Z + 1.15) && !garden) return null
  if (near(walkCols, x, z, 0.46) || inPool(x, z, Q, 0.75)) return null
  if (x > B.x0 - 0.3 && x < B.x1 + 0.3 && abs(abs(z - B.z) - B.half) < 0.62) return null // the feet of the ribs
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const cut = (a, c, list, top) => { const out = []; let p = a; for (const q of list.sort((m, n) => m.c - n.c)) { out.push([p, q.c - q.w / 2, 0, top]); if (q.low) out.push([q.c - q.w / 2, q.c + q.w / 2, 0, F + q.low]); out.push([q.c - q.w / 2, q.c + q.w / 2, F + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, 0, top]); return out.filter((q) => q[1] - q[0] > 0.02) }
const wallX = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(at - t / 2, at + t / 2, p, q, y0, y1)), wallZ = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(p, q, at - t / 2, at + t / 2, y0, y1))
const post = ([x, z], r, y0, y1) => [x, z, 2 * r, 2 * r, y0, y1]
const of = (l) => l.map((k) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, F, F + h] })
const boxes = {
  house: [box(-D.X, -porch.x, 21.7, D.Z, 0, 5.2), box(porch.x, D.X, 21.7, D.Z, 0, 5.2), ...wallZ(gaps.front.at, -porch.x, porch.x, 7, ['front']), box(-porch.x, -way.x, way.z0, way.z1, 0, 7), box(way.x, porch.x, way.z0, way.z1, 0, 7), box(-porch.x, porch.x, porch.z, D.Z, porch.top, 7.4), ...of(['baseL', 'baseR']), ...porchCols.map((q) => post(q, 0.3, F, porch.top)),
    ...wallX(-HX, -0.5, 21.7, 13.2, ['galH', 'dineH'], H.t), ...wallX(HX, -0.5, 21.7, 13.2, ['oldH', 'storeH'], H.t), ...wallZ(-0.25, -8, 8, 13.2, ['tabH'], H.t), ...wallZ(21.45, -8, 8, 13.2, ['wayIn'], H.t),
    ...wallX(XL, D.back, 21.7, 5.7, ['galW', 'window']), ...wallZ(ZB, D.left, 8, 5.4, ['tabG', 'dineG']), box(-8, -T.x, T.z0, T.z1, 0, 6), box(T.x, 8, D.back, T.z1, 0, 6), ...wallX(X, D.yard, 21.7, 4.7, ['service']), ...wallZ(ZY, 8, D.X, 4.3, ['storeY']), ...walkCols.map((q) => post(q, 0.24, F, F + W.order))],
  garden: [box(-D.X, -D.X + G.thick, -D.Z, G.gate, 0, F + G.rail), ...wallX(-X, G.gate, 21.7, F + G.high, ['gate']), box(-D.X, G.turn, -D.Z, -D.Z + G.thick, 0, F + G.rail), box(G.turn, D.X, -D.Z, -D.Z + G.thick, 0, F + G.high), box(D.X - G.thick, D.X, -D.Z, D.yard, 0, F + G.high),
    box(Q[0] - 0.4, Q[1] + 0.4, Q[2] - 0.4, Q[3] + 0.4, F, F + 0.5), box(B.x0, B.x1, B.z - B.half - 0.2, B.z - B.half + 0.25, F, F + 2), box(B.x0, B.x1, B.z + B.half - 0.25, B.z + B.half + 0.2, F, F + 2),
    ...of(['skull', 'bedA', 'bedB', 'bedC', 'bedD', 'bedE', 'benchG', 'dial', 'barrow', 'wildA', 'wildB', 'wildC', 'base1', 'fallen', 'tubA', 'tubB', 'tubC', 'seatV', 'well', 'oven', 'coop', 'wood', 'tubW', 'line', 'ivy', 'gateA', 'gateB', 'hen1', 'hen2', 'hen3', 'hen4'])],
  hall: [...giants.map((q) => post(q, 0.72, F, F + H.order)), box(H.pool[0] - 0.3, H.pool[1] + 0.3, H.pool[2] - 0.3, H.pool[3] + 0.3, F, F + 0.3), ...of(['sheetA', 'statueA', 'statueB', 'plinthA', 'chestH', 'lampH1', 'lampH2', 'tower', 'bucket', 'desk', 'gems', 'seatT', 'rolled'])],
  left: [...wallZ(6.2, D.left, -8, 5.4, ['galD']), ...of(['crateA', 'lean', 'easel', 'ladder', 'bench', 'crateB', 'urnG', 'headA', 'headB', 'headC', 'couchA', 'couchB', 'couchC', 'tableD', 'chairD', 'statueD', 'lampD', 'stackD', 'foldA', 'foldB'])],
  right: [...wallZ(9.2, 8, D.X, 4.4, ['oldS']), box(O.pool[0] - 0.3, O.pool[1] + 0.3, O.pool[2] - 0.3, O.pool[3] + 0.3, F, F + 0.3), ...of(['bed', 'fire', 'table', 'stool', 'shrine', 'loom', 'jars', 'trunk', 'cradle', 'basket', 'leafA', 'leafB', 'litter', 'sheetB', 'sheetC', 'bronzes', 'crates', 'columns', 'carts'])],
}
const shell = ['house', 'garden'].map((piece) => ({ piece })), inner = ['hall', 'left', 'right'].map((piece) => ({ piece }))
const street = [[-4.6, 30.2, 2.6], [-3.7, 30.7, -2.2], [9.5, 30.8, 1.5]]
export default {
  r: 38, place: { yaw: 1.047, w: D.w, d: D.d, floor: 25 },
  ways: [
    { name: 'The street door', at: [0, D.Z], wide: 3.2, high: 4.6, sill: 0, facing: 'ese', basis: 'guessed', why: 'the front looks to the hilltop street of our plan' },
    { name: 'The service door', at: [D.X, gaps.service.c], wide: 2.8, high: 3.0, sill: 0, facing: 'nne', basis: 'guessed', why: 'the caretaker\'s own door, on the lane beside Hortensius\'s house' },
    { name: 'The garden gate', at: [-D.X, gaps.gate.c], wide: 2.8, high: 2.9, sill: 0, facing: 'ssw', basis: 'guessed', why: 'opens on the edge of the hill, over the Circus' },
  ],
  views: [{ from: [-0.62, 0.5, 1], aim: [0, 4, 0], fit: 62, wide: 100 }, { from: [0.05, 0.12, 1], aim: [0, 5.6, 16], fit: 28, wide: 56 }, { from: [-1, 0.62, -0.75], aim: [-3, 2, -4], fit: 62, wide: 100 }, { from: [0.1, 1.5, 0.7], aim: [0, 0, 0], fit: 60, wide: 104 }],
  signs: { house: [{ text: 'DOMVS VENALIS', x: -5.75, y: 3.05, z: D.Z + 0.07, w: 3.3, h: 0.62, yaw: 0, ink: '#8f2a1c', ground: '#f4e6c4' }] },
  outside: [...shell, { piece: 'shut' }], people: [...street, [12.6, -11.2, 2.4, F]], boxes,
  doors: { house: [[0, D.Z], [D.X, gaps.service.c]], garden: [[-D.X, gaps.gate.c]] },
  floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 38, ground: false, floor: height,
    put: [...shell, ...inner, { piece: 'valley', gallery: true }], // `valley` is a painted stand-in for the city below, for the gallery only: the game has the real one
    people: [[9.5, 30.8, 1.5], [2.95, 11.0, -0.9, F], [3.1, 9.7, -0.5, F], [-2.9, 10.4, 1.3, F], [18.0, 18.0, 1.3, F], [12.6, -11.2, 2.4, F]], // two buyers and the caretaker; his wife; the gardener
    views: [
      { name: 'Through the door', at: [0.2, 23.2], look: [-0.1, 5.4, 8], fov: 84 },
      { name: 'Under the four giants', at: [-6.4, 2.0], look: [0.6, 7.6, 11.5], fov: 92 },
      { name: 'Where the pictures hung', at: [-8.9, 7.6], look: [-14.6, 2.3, 17], fov: 84 },
      { name: 'Dust sheets', at: [-10.9, -4.3], look: [-13.3, 1.1, 0.4], fov: 90 },
      { name: 'The caretaker\'s hall', at: [18.4, 13.4], look: [19.5, 1.3, 20.0], fov: 84 },
      { name: 'Inside the monster', at: [-10.9, -20.6], look: [-24, 0.4, -18.8], fov: 86 },
    ],
    entrances: [{ name: 'The street door', at: [0, 29.4] }, { name: 'The service door', at: [24.4, gaps.service.c] }, { name: 'The garden gate', at: [-24.4, gaps.gate.c] }],
    quests: [
      { name: 'Count the giants', at: [0, 5.6], why: 'Three hundred and sixty columns stood in Scaurus\'s theatre for one month. How many of the largest came home with him, and how were they got up the hill past the temples?' },
      { name: 'Where Clodius lay', at: [0.2, 18.3], why: 'Three years ago this month the murdered Clodius lay on this floor, and a crowd filled the hall that night. A dry garland still marks the place. The caretaker keeps one lamp burning. Ask him why.' },
      { name: 'The pale squares', at: [-10.8, 12.9], why: 'Scaurus brought the pictures of a whole Greek city to Rome to pay its debts. Clean squares show where some hung. A few name tags are left, one of them on the floor. Which picture did it belong to?' },
      { name: 'Guess the price', at: [-0.9, -1.4], why: 'Clodius paid 14,800,000 for the house he lived in. The bidding tablets on the table are blank. With Caesar on the march, what would anybody give?' },
      { name: 'The crocodile\'s pool', at: [3.8, -18.0], why: 'Scaurus showed Rome its first hippopotamus and five crocodiles. The gardener swears that one crocodile retired here. The pool is dry, but there is a ring and a chain.' },
      { name: 'Andromeda\'s monster', at: [-13.0, -20.6], why: 'Forty feet of bones from Joppa, shown as the beast that came for Andromeda. Walk down inside its ribs to the edge of the hill, and look over the Circus to the Aventine.' },
    ],
    light: { day: { hemiI: 1.5, lamp: 0.25, fogNear: 150, fogFar: 620 }, dusk: { hemiI: 1.0, lamp: 1.15, fogNear: 130, fogFar: 560 }, night: { hemiI: 0.85, lamp: 1.2, fogNear: 130, fogFar: 560 } },
  },
}
