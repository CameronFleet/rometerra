// Cicero's house on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// From the city to the model: the lot in plan/palatine/outline.json is 36 x 38, middle (115.7, 162.41), turned -2.094, floor at 24.2. With dx, dz from that middle, c = cos(-2.094), s = sin(-2.094):
//   x = dx * c - dz * s,   z = dx * s + dz * c.
// So the front door (99.24, 152.92) is at (0, +19): the front looks to +z, west-north-west, to the hilltop street. The terrace is the strip x -24.2 to -18, z -18.6 to 20.4: off the left side, looking
// north-north-east; its western end is the one at +z, by the street. The Forum lies to the front left, 24 m down. The cross street runs along x = 22, Clodia's lane along z = -22.
const { abs, hypot, max, min, PI: pi } = Math, SIDES = [1, -1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const step = 0.1625, F = 2 * step
export const D = {
  w: 36, d: 38, X: 17.6, Z: 18.5, F, step, in: 0.34, t: 0.4, // X, Z: the outer faces of the walls; the eaves stay inside the lot
  porch: { x: 2.6, z: 16.2, top: 4.3, col: [1.72, 18.05] },
  way: { x: 1.55, z0: 13.8, z1: 16, top: 4.0 }, // the passage from the street door
  hall: { x: 5.6, z0: 2.2, z1: 13.8, top: 5.1, open: [-2, 2, 5.7, 10.7], pool: [-1.5, 1.5, 6.2, 10.2] },
  ala: { z0: 2.2, z1: 5.2, right: 9.5, top: 4.2 }, // the hall's two wings; the left one runs on to the terrace
  back: { x: 3, z0: -2.6, z1: 1.8, top: 4.5 }, // the reception room between hall and garden
  court: { x: 7.4, z0: -18.1, z1: -3, col: [4.7, -15.4, -5.7], n: [4, 4], order: 3.0, top: 4.0 },
  study: { x0: -17.2, x1: -7.8, z0: -6.2, z1: 1.8, top: 4.7 },
  dining: { x0: -17.2, x1: -7.8, z0: -14.6, z1: -6.6, top: 4.9 },
  store: { x0: 7.8, x1: 17.2, z0: -10.2, z1: -1, top: 3.9 }, // the gate room, where the household packs
  kitchen: { x0: 7.8, x1: 17.2, z0: -18.1, z1: -10.6, top: 3.9 },
  // THE TERRACE OVER THE FORUM, a piece of its own: change these and nothing in the house moves. foot: how far its wall goes down
  terrace: { x0: -24.2, x1: -17.6, z0: -18.6, z1: 20.4, rail: 0.95, thick: 0.34, foot: -4.4, look: { z: 13.2, up: 16 * step }, stair: { z: 6.0, x: -21.0, tread: 0.4, n: 16, land: 0.8 } },
}
const { porch, way, hall: H, ala: A, back: R, court: C, study: S, dining: N, store: G, kitchen: K, terrace: T } = D
// Openings a person walks through, and the study's window. on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height; low: sill; thick: the wall
const X = D.X - D.t / 2, Zb = D.Z - D.t / 2
export const gaps = {
  front: { on: 'z', at: porch.z - 0.1, c: 0, w: 2.7, top: 3.4 },
  back: { on: 'z', at: 2.0, c: 0, w: 5.0, top: 3.9 }, // hall to reception room
  garden: { on: 'z', at: -2.8, c: 0, w: 3.4, top: 3.3 },
  alaL: { on: 'x', at: -5.8, c: 3.7, w: 2.7, top: 3.5 }, alaR: { on: 'x', at: 5.8, c: 3.7, w: 2.7, top: 3.5 },
  walk: { on: 'x', at: -X, c: 3.7, w: 2.5, top: 3.0, out: 1 },
  studyN: { on: 'z', at: 2.0, c: -9.7, w: 2.4, top: 2.9 }, studyT: { on: 'x', at: -X, c: -4.7, w: 2.4, top: 2.9, out: 1 }, studyG: { on: 'x', at: -7.6, c: -4.7, w: 2.4, top: 2.9 },
  window: { on: 'x', at: -X, c: -1.05, w: 4.1, low: 1.15, top: 3.3, out: 1 },
  dineT: { on: 'x', at: -X, c: -10.6, w: 6.0, top: 3.6, out: 1 }, dineG: { on: 'x', at: -7.6, c: -8.1, w: 2.4, top: 2.9 },
  storeG: { on: 'x', at: 7.6, c: -6.2, w: 2.4, top: 2.8 }, gate: { on: 'x', at: X, c: -6.2, w: 3.0, top: 3.2, out: 1 },
  kitchenG: { on: 'x', at: 7.6, c: -13.4, w: 2.4, top: 2.8 }, kitchenS: { on: 'z', at: -10.4, c: 9.7, w: 2.4, top: 2.8 }, lane: { on: 'z', at: -Zb, c: 14.4, w: 2.4, top: 2.7, out: 1 },
}
export const dineCols = [-1, 1].map((e) => [-X, gaps.dineT.c + e * 1.6]) // two columns in the dining room's wide opening
export const courtCols = [...range(C.n[0]).flatMap((i) => [C.col[1], C.col[2]].map((z) => [-C.col[0] + (2 * C.col[0] * i) / (C.n[0] - 1), z])), ...range(C.n[1] - 2).flatMap((i) => SIDES.map((e) => [e * C.col[0], C.col[1] + ((C.col[2] - C.col[1]) * (i + 1)) / (C.n[1] - 1)]))]
export const porchCols = SIDES.map((e) => [e * porch.col[0], porch.col[1]])
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  foldA: [-16.87, -3.2, 0.5, 0.14, 3.3], foldB: [-16.87, 1.1, 0.5, 0.14, 3.3],
  lampH: [4.6, 5.5, 0.5, 0.5, 2.3], well: [-2.8, 5.05, 0.9, 0.9, 0.7], curtain: [-2.05, 1.6, 1.0, 0.3, 3.8], folded: [-2.05, -2.2, 0.35, 0.85, 3.1],
  seatA: [-2.28, 17.1, 0.5, 1.4, 0.5], seatB: [2.28, 17.1, 0.5, 1.4, 0.5],
  marble: [0, 5.0, 1.7, 0.6, 0.85], strongbox: [-4.95, 12.6, 0.8, 1.2, 0.8], shrine: [4.98, 8.2, 0.85, 1.5, 2.6], crateH: [3.9, 12.9, 1.3, 0.8, 0.7], ownbox: [9.0, 3.7, 1.0, 1.75, 1.6],
  seatC: [-2.3, -0.4, 0.75, 0.8, 1.1], tableR: [-1.0, -1.35, 0, 0, 0], chestR: [2.35, 0.5, 0.8, 1.7, 0.8],
  desk: [-16.55, -1.0, 1.0, 3.5, 0.95], chair: [-15.6, -2.55, 0.65, 0.65, 1], sort: [-12.05, -2.2, 2.7, 1.25, 0.95], booksN: [-14.05, 1.55, 5.4, 0.5, 3.4], booksS: [-12.2, -5.95, 6.0, 0.5, 3.4], bed: [-8.4, -1.5, 1.05, 2.3, 0.8],
  capsaA: [-9.4, -3.05, 0.6, 0.6, 0.7], capsaB: [-13.5, -3.45, 0.55, 0.55, 0.7], capsaC: [-9.62, -2.4, 0.5, 0.5, 0.5], lampS: [-16.1, 1.05, 0.6, 0.6, 2.4], ladder: [-12.5, 0.95, 0.5, 0.8, 3.1], trunk: [-8.35, 0.5, 0.75, 1.1, 0.7],
  couchA: [-11.0, -14.0, 4.2, 1.1, 0.9], couchB: [-8.4, -12.15, 1.1, 2.6, 0.9], couchC: [-11.0, -10.3, 4.2, 1.1, 0.9], tableD: [-10.5, -12.15, 1.0, 1.0, 0.7], curtA: [-16.98, -13.3, 0.4, 0.9, 3.5], curtB: [-16.98, -7.9, 0.4, 0.9, 3.5], lampD: [-16.4, -14.0, 0.5, 0.5, 2.4], fireD: [-15.4, -13.0, 0.8, 0.8, 1.0],
  hearth: [16.6, -14.4, 1.2, 5.0, 0.95], tableK: [11.9, -14.6, 2.4, 1.0, 0.9], jarsK: [8.35, -16.7, 0.8, 2.4, 1.1], sinkK: [10.6, -17.7, 2.0, 0.7, 0.9], woodK: [16.75, -17.7, 1.2, 1.5, 0.9], leafK: [15.55, -17.45, 0.12, 1.25, 2.6],
  chestA: [16.3, -9.4, 1.6, 0.9, 0.8], chestB: [14.4, -9.5, 1.3, 0.85, 0.75], chestC: [16.5, -2.0, 1.1, 1.2, 0.8], jarsG: [10.0, -1.6, 3.6, 0.8, 1.1], cart: [13.4, -2.6, 2.6, 1.5, 1.4], beams: [12.2, -9.75, 2.6, 0.5, 0.8], sacks: [11.7, -9.1, 1.8, 0.8, 0.7], shafts: [11.6, -2.6, 1.0, 0.85, 0.7], heap: [8.5, -3.2, 1.35, 2.5, 1.8], leafA: [17.0, -3.95, 0.35, 1.55, 3.2], leafB: [17.0, -8.45, 0.35, 1.55, 3.2],
  bedL: [-2.45, -8.35, 2.9, 1.5, 0.6], bedR: [2.45, -8.35, 2.9, 1.5, 0.6], bedL2: [-2.45, -12.75, 2.9, 1.5, 0.6], bedR2: [2.45, -12.75, 2.9, 1.5, 0.6], basin: [0, -10.55, 0, 0, 0], base: [0, -13.0, 0.95, 0.95, 1.0],
  tub1: [-6.95, -9.8, 0.55, 0.55, 1.5], tub2: [6.95, -9.8, 0.55, 0.55, 1.5], tub3: [6.95, -17.6, 0.55, 0.55, 1.5], tub4: [-6.95, -3.45, 0.55, 0.55, 1.5],
  benchG: [0, -17.75, 2.4, 0.5, 0.5],
  benchT: [-18.05, 0.35, 0, 0, 0], tubA: [-18.2, -2.9, 0.75, 0.75, 1.8], tubB: [-18.2, 1.1, 0.75, 0.75, 1.8], tubC: [-18.2, -6.8, 0.75, 0.75, 1.8], tubD: [-18.2, -14.5, 0.75, 0.75, 1.8], seatT: [-23.35, -14.6, 0.55, 2.6, 0.5], seatU: [-23.35, -4.0, 0.55, 2.6, 0.5], basinT: [-20.9, -18.0, 2.4, 0.7, 1.2],
  dial: [-21.2, 17.2, 0.7, 0.7, 1.2], seatL: [-18.45, 17.2, 0.5, 2.6, 0.5],
}
const solid = Object.entries(things).filter(([, q]) => q[2]).map(([, q]) => q)
const free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[0.12 - way.x, 0.72, way.z0 - 1.2, way.z1], [-H.x, H.x, H.z0, H.z1], [H.x + 0.4, A.right, A.z0, A.z1], [-X - 0.2 + D.t, -H.x - 0.4, A.z0, A.z1], [-R.x, R.x, R.z0, R.z1], [-C.x, C.x, C.z0, C.z1], ...[S, N, G, K].map((q) => [q.x0, q.x1, q.z0, q.z1])]
const near = (l, x, z, r) => l.some(([a, c]) => abs(x - a) < r && abs(z - c) < r)
const { stair, look } = T, run = stair.n * stair.tread + stair.land
export const stairAt = (z) => { const t = z - stair.z, half = (stair.n / 2) * stair.tread, h = (stair.n / 2) * step; return F + (t <= 0 ? 0 : t < half ? (h * t) / half : t < half + stair.land ? h : min(2 * h, h + (h * (t - half - stair.land)) / half)) }
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) { const y = ground(x, z); return y === null || !free(x, z) ? null : y }
function ground(x, z) {
  // through the openings
  for (const [k, q] of Object.entries(gaps)) {
    if (k === 'window') continue
    const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c
    if (abs(a) < 0.62 && abs(u) < q.w / 2 - 0.24) return k === 'dineT' && near(dineCols, x, z, 0.42) ? null : F
  }
  // the terrace
  if (x < -D.X && x > T.x0 && z > T.z0 && z < T.z1) {
    const a = T.x0 + T.thick + 0.26, c = T.x1 - 0.3
    if (x < a || x > c || z < T.z0 + T.thick + 0.2 || z > T.z1 - T.thick - 0.26) return null
    if (z < stair.z - 0.3) return F
    if (z > stair.z + run + 0.3) return x > T.x1 - 1.0 || (z < look.z + T.thick + 0.45 && x < stair.x + 0.3) ? null : F + look.up
    return x > stair.x + 0.3 && x < (z > 10.5 ? T.x1 - 1.0 : c - 0.1) ? stairAt(z) : null // the top of the stair keeps clear of the eaves
  }
  // the porch, and level ground before the three doors
  if (z > porch.z && z < D.Z + 0.35) return near(porchCols, x, z, 0.44) || abs(x) > porch.x - D.in ? null : z > D.Z ? step : F
  if (z >= D.Z + 0.35) return z < 23 && abs(x) < 15 && (abs(x) < 2.6 || z > D.Z + 0.9) ? 0 : null
  if (x > D.X) return x < 21 && abs(z - gaps.gate.c) < (x < D.X + 0.9 ? 1.5 : 5) ? (x < D.X + 0.9 ? F * (1 - (x - D.X) / 0.9) : 0) : null
  if (z < -D.Z) return z > -21.8 && abs(x - gaps.lane.c) < (z > -D.Z - 0.8 ? 1.2 : 3) ? (z > -D.Z - 0.8 ? step : 0) : null
  const m = D.in, r = rooms.find(([a, c, e, f]) => x > a + m && x < c - m && z > e + m && z < f - m)
  if (!r) return null
  if (r[1] === H.x && abs(x) < H.pool[1] + 0.55 && z > H.pool[2] - 0.55 && z < H.pool[3] + 0.55) return null
  if (r[1] === C.x) {
    if (near(courtCols, x, z, 0.46)) return null
    if (hypot(x, z - things.basin[1]) < 1.55) return null
  }
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const cut = (a, c, list, top) => { const out = []; let p = a; for (const q of list.sort((m, n) => m.c - n.c)) { out.push([p, q.c - q.w / 2, 0, top]); if (q.low) out.push([q.c - q.w / 2, q.c + q.w / 2, 0, F + q.low]); out.push([q.c - q.w / 2, q.c + q.w / 2, F + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, 0, top]); return out.filter((q) => q[1] - q[0] > 0.02) }
const wallX = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(at - t / 2, at + t / 2, p, q, y0, y1)), wallZ = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(p, q, at - t / 2, at + t / 2, y0, y1))
const post = ([x, z], r, y0, y1) => [x, z, 2 * r, 2 * r, y0, y1]
const thing = (k, y = F) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, y, y + h] }
const of = (l) => l.filter((k) => things[k][2]).map((k) => thing(k, k === 'dial' || k === 'seatL' ? F + look.up : F))
const boxes = {
  house: [box(-D.X, -porch.x, 14.2, D.Z, 0, 4.4), box(porch.x, D.X, 14.2, D.Z, 0, 7.3), box(-D.X, -6, 5.6, 14.2, 0, 4.4), box(6, D.X, 5.6, 14.2, 0, 7.3), box(-porch.x, porch.x, porch.z, D.Z, porch.top, 5.2),
    ...wallZ(gaps.front.at, -porch.x, porch.x, 5.2, ['front']), box(-porch.x, -way.x, way.z0, way.z1, 0, 5), box(way.x, porch.x, way.z0, way.z1, 0, 5), ...porchCols.map((q) => post(q, 0.24, F, 4.3)),
    ...wallX(-X, -D.Z, 5.6, 5, ['walk', 'studyT', 'window', 'dineT']), ...dineCols.map((q) => post(q, 0.24, F, F + 3.6)), ...wallX(X, -D.Z, 6, 4.3, ['gate']), ...wallZ(-Zb, -D.X, D.X, 4.4, ['lane'])],
  court: [...wallX(-7.6, -D.Z, 1.8, 4, ['studyG', 'dineG']), ...wallX(7.6, -D.Z, 1.8, 4, ['storeG', 'kitchenG']), ...courtCols.map((q) => post(q, 0.24, F, F + C.order)), ...of(['bedL', 'bedR', 'bedL2', 'bedR2', 'base', 'benchG', 'tub1', 'tub2', 'tub3', 'tub4']), [0, things.basin[1], 2.3, 2.3, F, F + 0.6]],
  hall: [...wallX(-5.8, H.z0, 13.8, 5.5, ['alaL']), ...wallX(5.8, H.z0, 13.8, 5.5, ['alaR']), ...wallZ(2, -D.X, D.X, 5.5, ['studyN', 'back']), ...wallZ(5.4, -D.X, -6, 5), ...wallZ(5.4, 6, D.X, 5), box(9.5, 9.9, 2.2, 5.2, 0, 5), ...wallZ(-2.8, -7.6, 7.6, 4.9, ['garden']), box(-3.4, -3, -2.6, 1.8, 0, 4.9), box(3, 3.4, -2.6, 1.8, 0, 4.9), box(-1.8, 1.8, 5.9, 10.5, F, F + 0.3), ...of(['seatA', 'seatB', 'marble', 'strongbox', 'shrine', 'crateH', 'ownbox', 'seatC', 'chestR', 'lampH', 'well', 'curtain', 'folded'])],
  study: [...wallZ(-6.4, -D.X, -7.6, 5), ...of(['desk', 'chair', 'sort', 'booksN', 'booksS', 'bed', 'foldA', 'foldB', 'capsaA', 'capsaB', 'capsaC', 'lampS', 'ladder', 'trunk'])],
  dining: [...wallZ(-14.8, -D.X, -7.6, 5), ...of(['couchA', 'couchB', 'couchC', 'tableD', 'lampD', 'fireD', 'curtA', 'curtB'])],
  service: [...wallZ(-10.4, 7.6, D.X, 4.3, ['kitchenS']), ...wallZ(-0.8, 7.6, D.X, 4.3), ...of(['hearth', 'tableK', 'jarsK', 'sinkK', 'chestA', 'chestB', 'chestC', 'jarsG', 'cart', 'beams', 'sacks', 'shafts', 'heap', 'leafA', 'leafB', 'leafK', 'woodK'])],
  terrace: [box(T.x0, T.x0 + T.thick, T.z0, look.z, T.foot, F + T.rail), box(T.x0, T.x0 + T.thick, look.z, T.z1, T.foot, F + look.up + T.rail), box(T.x0, T.x1, T.z0, T.z0 + T.thick, T.foot, F + T.rail), box(T.x0, T.x1, T.z1 - T.thick, T.z1, T.foot, F + look.up + T.rail), box(T.x0, stair.x, stair.z, look.z, 0, F + 1.6), box(T.x0, stair.x, look.z, look.z + 0.3, 0, F + look.up + T.rail),
    ...of(['tubA', 'tubB', 'tubC', 'tubD', 'seatT', 'seatU', 'basinT', 'dial', 'seatL'])],
}
const LV = F + look.up
// ---- Tiro's study, for the story: he is away, ill in Greece, and the household keeps the room ready for him.
// Three cords of letters, one for each road. free: pegs left empty for letters that come later.
export const cords = [
  { road: 'over the sea to Greece', from: [-16.9, F + 3.5, -3.15], to: [-8.0, F + 3.55, -3.35], n: 15, sag: 0.16, free: [4, 10] },
  { road: 'south, the Appian Way', from: [-16.9, F + 3.62, -2.0], to: [-8.0, F + 3.6, -2.1], n: 14, sag: 0.16, free: [3, 9] },
  { road: 'north, the Flaminian Way', from: [-16.9, F + 3.55, -0.75], to: [-8.0, F + 3.5, -0.7], n: 15, sag: 0.16, free: [5, 11] },
]
// Every peg: put the piece `letter` at x, y, z, yaw and it hangs there.
export const pegs = cords.flatMap((c, cord) => range(c.n).map((i) => { const t = (i + 0.7) / (c.n + 0.4), at = (k) => c.from[k] + (c.to[k] - c.from[k]) * t; return { cord, i, x: +at(0).toFixed(3), y: +(at(1) - c.sag * 4 * t * (1 - t)).toFixed(3), z: +at(2).toFixed(3), yaw: +Math.atan2(c.from[2] - c.to[2], c.to[0] - c.from[0]).toFixed(4), free: c.free.includes(i) } }))
// What lies on the desk, each thing a piece: [piece, along the desk, across it, turn, height over the top]. Along: + is towards the terrace door; across: + is towards the chair. The two lists go item by item.
const deskTop = F + 0.92, onDesk = (l) => l.map(([piece, a, c, turn = 0, up = 0]) => ({ piece, x: +(things.desk[0] + c).toFixed(3), y: +(deskTop + up).toFixed(3), z: +(things.desk[1] - a).toFixed(3), yaw: +(pi / 2 + turn).toFixed(3) }))
export const desk = {
  tidy: onDesk([['deskRoll', -1.3, -0.12], ['deskRoll', -1.3, 0.0], ['deskRoll', -1.3, 0.12], ['deskRoll', -1.3, -0.06, 0, 0.1], ['deskTablets', -0.1, 0.12], ['deskTablets', 1.3, 0.1], ['deskPens', 0.55, -0.2], ['deskLamp', -0.7, -0.15], ['deskLetter', 0.65, 0.17]]),
  untidy: onDesk([['deskRoll', -1.35, 0.1, 0.7], ['deskRoll', -0.35, -0.2, -0.5], ['deskRoll', 0.9, 0.22, 1.1], ['deskRoll', 1.35, -0.2, 0.2], ['deskTablets', -0.75, 0.2, -0.6], ['deskTablets', 0.45, -0.05, 0.9], ['deskPens', 1.45, 0.2, 2], ['deskLamp', -1.45, -0.28, 1], ['deskLetter', 0.05, 0.18, -0.5]]),
  stand: { at: [-14.8, -0.95], look: [-16.5, 1.2, -0.95] }, beside: { at: [-14.9, 0.55], yaw: -2.2 }, // the player before the desk, 2 m clear; somebody of the household next to him
}
const shell = ['house', 'court', 'terrace'].map((piece) => ({ piece })), inner = ['hall', 'study', 'dining', 'service', 'barricade'].map((piece) => ({ piece })) // barricade: the timber by the street door; leave it out before 22 January
const street = [[-5.6, 20.4, 0.5], [-4.5, 21.0, -1.2], [2.6, 21.2, 2.8], [8.6, 21.4, 1.4]]
export default {
  r: 31, place: { yaw: -2.094, w: D.w, d: D.d, floor: 24.2 },
  ways: [
    { name: 'The street door', at: [0, D.Z], wide: 3.4, high: 4.3, sill: 0, facing: 'wnw', basis: 'guessed', why: 'the front looks to the hilltop street of our plan' },
    { name: 'The cart gate', at: [D.X, gaps.gate.c], wide: 3, high: 3.2, sill: 0, facing: 'ssw', basis: 'guessed', why: 'a back gate for goods, on the cross street' },
    { name: 'The kitchen door', at: [gaps.lane.c, -D.Z], wide: 2.4, high: 2.7, sill: 0, facing: 'ese', basis: 'guessed', why: 'opens to the lane between this garden and Clodia\'s' },
  ],
  views: [{ from: [-0.5, 0.62, 1], aim: [-3, 1, 1], fit: 50, wide: 84 }, { from: [0.06, 0.2, 1], aim: [0, 3.2, 16], fit: 25, wide: 50 }, { from: [-1, 0.7, -0.42], aim: [-5, 0, -1], fit: 50, wide: 84 }, { from: [0.12, 1.5, 0.7], aim: [-3, 0, 0], fit: 50, wide: 86 }],
  outside: [...shell, { piece: 'shut' }], people: [...street, [-22.6, -9, -1.5, F], [-22.4, 16.0, -1.2, LV]], boxes,
  doors: { house: [[0, D.Z], [D.X, gaps.gate.c], [gaps.lane.c, -D.Z]] },
  floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 31, ground: false, floor: height,
    pegs, desk, put: [...shell, ...inner, ...desk.tidy, { piece: 'valley', gallery: true }], // `valley` is a painted stand-in for the city, for the gallery only: the game has the real one
    people: [...street.slice(0, 2), [3.3, 10.8, -1.2, F], [-3.7, 7.4, 1.6, F], [-1.4, -0.6, 1.2, F], [-22.4, -9.6, -1.4, F], [-19.5, 18.6, -1.0, LV], [15.4, -8.2, 0.9, F], [11.0, -4.7, 2.2, F], [12.2, -13.1, 3.0, F], [-6.1, -13.3, 1.4, F]],
    views: [
      { name: 'The front hall', at: [1.0, 13.2], look: [-0.35, 1.9, 0], fov: 84 },
      { name: 'Tiro\'s study', at: [-8.8, -4.3], look: [-15.2, 2.0, -0.6], fov: 88 },
      { name: 'Among the letters', at: [-14.6, -3.9], look: [-10.4, 2.3, 1.2], fov: 88 },
      { name: 'The dining room', at: [-12.2, -11.7], look: [-24, 1.7, -11.3], fov: 88 },
      { name: 'The garden where Liberty stood', at: [3.2, -4.4], look: [-1.0, 1.2, -13], fov: 82 },
      { name: 'The lookout over the Forum', at: [-20.2, 18.0], look: [-60, -9, 128], fov: 72 },
    ],
    entrances: [{ name: 'The street door', at: [0, 20.5] }, { name: 'The cart gate', at: [19.8, gaps.gate.c] }, { name: 'The kitchen door', at: [gaps.lane.c, -20.6] }],
    quests: [
      { name: 'The wall of quick writing', at: [-9.9, -0.7], why: 'Tiro\'s shorthand covers the wall over his bed. One line is in red, the last he wrote before he went to Greece. Only his pupils can read it.' },
      { name: 'Letters on the line', at: [-14.5, -3.7], why: 'Every letter hangs on the cord of the road it came by. Tiro lies ill in Greece, and the free pegs wait for his answers.' },
      { name: 'Minerva\'s empty niche', at: [3.9, 8.2], why: 'Cicero carried her to the Capitol the night he fled, nine years ago. The niche is empty still. The household wants something in it before the master\'s luck runs out.' },
      { name: 'Where Liberty stood', at: [0, -14.3], why: 'His enemy pulled the house down and set up a goddess here, stolen from a grave in Greece. The household kept her empty base in the garden. Scrape off the moss and read it.' },
      { name: 'Barricades', at: [-0.2, 14.6], why: 'From 22 January, the master\'s orders: timber across the door and a watch at night. The beams are ready. Who is still outside?' },
      { name: 'What to take', at: [12.4, -6.2], why: 'One cart and a houseful of things. Choose what goes to Formiae and what stays behind for whoever comes through the door.' },
    ],
    light: {
      day: { hemiI: 1.5, lamp: 0.2, fogNear: 150, fogFar: 620 }, dusk: { hemiI: 1.0, lamp: 1.15, fogNear: 130, fogFar: 560 }, night: { hemiI: 0.85, lamp: 1.2, fogNear: 130, fogFar: 560 },
    },
  },
}
