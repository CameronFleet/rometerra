// Hortensius' house on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// The lot is 36 x 46, middle (61, 193), turned 1.047, floor at 26 (plan v3.5.4). The front looks to +z, east-south-east, to the hilltop street. The garden with the plane tree is on the right of the door.
const { abs, hypot } = Math
export const F = 0.325, STEP = 0.1625
export const D = {
  w: 36, d: 46, X: 17.5, Z: 19.2, in: 0.34, t: 0.4, // Z: the front wall; the colonnade stands before it, on the street
  porch: { x: 8.0, z: 22.3, h: 3.15, r: 0.4, cols: [-7.4, -4.7, -1.95, 1.95, 4.7, 7.4], edge: 22.75, top: 5.0 },
  way: { x: 1.6, z0: 15.0, z1: 18.8, top: 4.0 },
  hall: { r: [-5.6, 5.6, 2.6, 15.0], top: 4.7, open: [-1.9, 1.9, 6.8, 11.0], pool: [-1.35, 1.35, 7.3, 10.5], yi: 4.95 },
  garden: { r: [6.2, 17.1, 2.6, 18.8], wall: 3.7, col: 8.75, zs: [4.2, 7.4, 10.6, 13.8, 17.0], h: 2.75, eave: 9.2, tree: [11.95, 12.6], pond: [11.2, 16.0, 4.1, 7.5] },
  back: { z0: -8.4, z1: 2.2, top: 4.5 }, room: { r: [-14.4, -9.8, -5.4, -1.2], top: 8.2 }, yard: { z: -22.4, wall: 2.6 },
}
const { way, hall: H, garden: G, porch: O } = D
// Openings: on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height
export const gaps = {
  front: { on: 'z', at: 19.0, c: 0, w: 2.7, top: 3.3 },
  garden: { on: 'x', at: 5.9, c: 9.0, w: 3.0, top: 3.2 },
}
// What stands about: [x, z, width, depth, height above the floor]
export const things = {
  mirror: [0, 3.05, 1.7, 0.6, 2.7], toga: [-2.05, 3.4, 0.8, 0.8, 2.0], stoolA: [-3.1, 4.6, 0.7, 0.7, 0.6], stoolB: [-4.0, 4.9, 0.7, 0.7, 0.6], stoolC: [4.05, 6.25, 0.7, 0.7, 0.6], books: [-5.35, 8.7, 0.6, 3.5, 2.7], booksB: [4.35, 2.85, 2.4, 0.6, 2.7], desk: [5.0, 5.55, 1.0, 2.0, 1.0], benchL: [-5.2, 11.7, 0.5, 1.5, 0.5], chest: [-5.1, 13.6, 0.8, 1.3, 0.8], masks: [-4.7, 3.0, 1.4, 0.6, 2.2], lampH: [2.0, 3.2, 0.5, 0.5, 2.2], jarsH: [5.1, 13.8, 0.8, 1.6, 1.1],
  tree: [G.tree[0], G.tree[1], 2.0, 2.0, 5], jars: [9.95, 14.3, 1.6, 1.6, 1.0], seat: [16.3, 12.2, 0.6, 2.8, 0.5], bucket: [10.5, 4.2, 0.6, 0.6, 0.5], stand: [13.6, 3.1, 0.8, 0.5, 1.3], laurelA: [16.5, 17.9, 0.8, 0.8, 1.6], laurelB: [16.5, 14.9, 0.8, 0.8, 1.6],
}
const solid = Object.values(things), free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[-1.4, 1.4, way.z0 - 1.2, way.z1], H.r, G.r], over = (x, z, [a, c, e, f], m) => x > a - m && x < c + m && z > e - m && z < f + m
const Z0 = D.Z // callers' benches stand along the wall
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  for (const q of Object.values(gaps)) { const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c; if (abs(a) < 0.62 && abs(u) < q.w / 2 - 0.24) return F }
  if (z > D.Z + 0.3 && z < 23 && abs(x) < O.x + 0.2) return O.cols.some((c) => hypot(x - c, z - O.z) < O.r + 0.3) ? null : z > O.edge ? STEP : abs(x) < O.x - 0.3 && (z > Z0 + 0.85 || abs(x) < 3.3) ? F : null
  if (z > D.Z) return z >= 23 && z < 27 && abs(x) < 17 ? 0 : null
  const m = D.in, r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m)
  if (!r || !free(x, z) || (r === H.r && over(x, z, H.pool, 0.55)) || (r === G.r && (over(x, z, G.pond, 0.6) || G.zs.some((c) => hypot(x - G.col, z - c) < 0.62)))) return null
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const cut = (a, c, q, top) => [[a, q.c - q.w / 2, 0, top], [q.c - q.w / 2, q.c + q.w / 2, F + q.top, top], [q.c + q.w / 2, c, 0, top]]
const wallX = (at, a, c, top, k) => (k ? cut(a, c, gaps[k], top) : [[a, c, 0, top]]).map(([p, q, y0, y1]) => box(at - 0.2, at + 0.2, p, q, y0, y1)), wallZ = (at, a, c, top, k) => (k ? cut(a, c, gaps[k], top) : [[a, c, 0, top]]).map(([p, q, y0, y1]) => box(p, q, at - 0.2, at + 0.2, y0, y1))
const of = (l) => l.map((k) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, F, F + h] })
const boxes = {
  house: [box(-D.X, -5.6, 2.2, D.Z, 0, 4.4), box(-D.X, D.X, D.back.z0, 2.6, 0, 4.6), ...wallZ(gaps.front.at, -5.6, 6.2, 4.7, 'front'), box(-5.6, -way.x, 15, 19, 0, 4.7), box(way.x, 6.2, 15, 19, 0, 4.7), box(-way.x, way.x, 14.8, 15.2, way.top, 4.7), ...wallX(gaps.garden.at, 2.4, 19, 4.7, 'garden'),
    ...wallX(17.3, 2.4, 19.2, G.wall), ...wallZ(19.0, 6.2, 17.5, G.wall), ...O.cols.map((c) => [c, O.z, 0.8, 0.8, F, F + O.h]), box(-D.X, D.X, -22.6, -22.2, 0, 2.6), box(-D.X, -17.1, -22.4, -8.4, 0, 2.6), box(17.1, D.X, -22.4, -8.4, 0, 2.6)],
  garden: [...G.zs.map((z) => [G.col, z, 0.7, 0.7, F, F + G.h]), box(G.pond[0] - 0.35, G.pond[1] + 0.35, G.pond[2] - 0.35, G.pond[3] + 0.35, F, F + 0.45), ...of(['tree'])],
  hall: [box(H.pool[0] - 0.3, H.pool[1] + 0.3, H.pool[2] - 0.3, H.pool[3] + 0.3, F, F + 0.3), ...of(['mirror', 'toga', 'stoolA', 'stoolB', 'stoolC', 'books', 'booksB', 'desk', 'benchL', 'chest', 'masks', 'lampH', 'jarsH'])], court: of(['jars', 'seat', 'bucket', 'stand', 'laurelA', 'laurelB']),
}
const shell = [{ piece: 'house' }, { piece: 'garden' }], street = [[-3.3, 24.2, 0.4], [4.0, 24.6, -2.4], [-6.0, 21.0, 0.3, F]]
export default {
  r: 30, place: { yaw: 1.047, w: D.w, d: D.d, floor: 26 },
  ways: [{ name: 'The street door', at: [0, 23], wide: 2.7, high: 3.3, sill: 0, facing: 'ese', basis: 'guessed', why: 'the plan turns the front to the hilltop street' }],
  views: [{ from: [0.4, 0.34, 1], aim: [2, 3.5, 8], fit: 31, wide: 56 }, { from: [0, 0.08, 1], aim: [2.5, 4, 20], fit: 25, wide: 48 }, { from: [-0.5, 0.6, -1], aim: [0, 1, -2], fit: 46, wide: 78 }, { from: [0.1, 1.5, 0.7], aim: [0, 0, 0], fit: 46, wide: 78 }],
  outside: [...shell, { piece: 'shut' }], people: street, boxes, doors: { house: [[0, 23]] }, floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 30, ground: false, floor: height, put: [...shell, { piece: 'hall' }, { piece: 'court' }, { piece: 'yard', gallery: true }],
    people: [street[0], [3.8, 5.2, 1.5, F], [14.6, 9.2, 2.9, F]],
    views: [
      { name: 'The orator\'s hall', at: [-1.0, 14.2], look: [0.55, 1.7, 3], fov: 82 },
      { name: 'Before the mirror', at: [1.3, 6.2], look: [-0.4, 1.65, 2.6], fov: 84 },
      { name: 'The fish pond', at: [10.0, 9.7], look: [13.6, 0.7, 5.4], fov: 80 },
      { name: 'Under the plane tree', at: [15.2, 17.7], look: [11.9, 3.6, 8.4], fov: 86 },
    ],
    entrances: [{ name: 'The street door', at: [0, 24.6] }],
    quests: [
      { name: 'The worn place', at: [0, 5.4], why: 'One place in the floor is worn hollow: where he stood to dress and rehearse. Stand in it. Three of his gestures win three kinds of case, and the old doorkeeper saw them all.' },
      { name: 'Feeding time', at: [13.4, 8.8], why: 'He fed his mullets with his own hand and nursed them when they were ill. He died last summer. They still come up when a shadow falls on the water. His son cannot tell one from another. Somebody must take over.' },
      { name: 'Wine for the tree', at: [10.2, 11.4], why: 'He watered a plane tree at his country house with wine. The doorkeeper keeps the custom here, a jar a month. This is the last jar. Pour it, drink it or sell it?' },
    ],
    light: { day: { hemiI: 1.4, lamp: 0.2 }, dusk: { hemiI: 1.0, lamp: 1.15 }, night: { hemiI: 0.85, lamp: 1.2 } },
  },
}
