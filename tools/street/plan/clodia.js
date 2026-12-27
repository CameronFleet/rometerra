// Clodia's house on the Palatine, January 49 BC: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// From the city to the model: the lot in plan/palatine/outline.json is 32 x 42, middle (163, 169), turned -2.094, floor at 24.06. With dx, dz from that middle, c = cos(-2.094), s = sin(-2.094):
//   x = dx * c - dz * s,   z = dx * s + dz * c.
// So the door (144.81, 158.51) is at (0, +21): the front looks to +z, west-north-west, over Clodia's lane at Cicero's garden wall. The lane comes along the front from +x. The left side (-x, north-north-east) and
// the back (-z) stand on the edge of the hill, some 10 m above the slope and 24 m above the valley: the temple of Venus and Roma lies straight off the left side, the Colosseum beyond the back left corner.
// The right side (+x) is level ground as far as the cross street, 24 m away: the kitchen door and the garden gate are there.
const { abs, max, min, PI: pi } = Math, SIDES = [1, -1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const step = 0.1625, F = 2 * step
export const D = {
  w: 32, d: 42, X: 15.6, Z: 20.6, F, step, in: 0.34, t: 0.4, // X, Z: the outer faces of the walls; the eaves stay inside the lot
  porch: { x: 2.3, z: 18.0, top: 4.2 },
  way: { x: 1.5, z0: 15.6, z1: 17.8, top: 4.0 }, // the passage from the street door
  hall: { x: 5.4, z0: 5.4, z1: 15.6, top: 5.7, open: [-1.75, 1.75, 8.2, 12.8], pool: [-1.25, 1.25, 8.7, 12.3], col: [2.05, 7.9, 13.1] },
  quiet: { x0: -15.2, x1: -5.8, z0: 5.4, z1: 12.2, top: 4.5 },
  kitchen: { x0: 5.8, x1: 15.2, z0: 5.4, z1: 12.2, top: 4.2 },
  walk: { x0: -5.8, z1: 5.0, x1: 15.2, front: 1.7, side: 11.8, order: 2.95, top: 4.3 }, // the covered walk on two sides of the garden: its columns stand at z = front and x = side
  dining: { x0: -15.2, x1: -6.8, z0: -20.2, z1: -6.8, top: 5.7 },
  canal: { x0: -3.2, x1: 9.2, z: -13.4, half: 1.0, rim: 0.28 },
  bridge: { x: 1.3, up: 4 * step, flat: 1.2, run: 1.6 }, // half its width, its height, half its level middle, the length of each slope
  stage: { x: 13.45, z0: -15.8, z1: -11.0, up: 2 * step },
  terrace: { x0: -15.6, rail: 0.95, thick: 0.34 }, // the open corner between the two best rooms, over the edge of the hill
}
const { porch, way, hall: H, quiet: S, kitchen: K, walk: W, dining: N, canal: C, bridge: B, stage: G, terrace: T } = D
// Openings. on: the axis the wall looks along; at: the wall's middle; c: the opening's middle; w: width; top: height; low: sill; out: through the outer wall
const X = D.X - D.t / 2
export const gaps = {
  front: { on: 'z', at: porch.z - 0.1, c: 0, w: 2.7, top: 3.4 },
  back: { on: 'z', at: 5.2, c: 0, w: 5.4, top: 4.0 }, // hall to garden: nothing between
  quietH: { on: 'x', at: -5.6, c: 7.0, w: 2.4, top: 2.9 }, quietT: { on: 'z', at: 5.2, c: -8.2, w: 2.4, top: 2.9 },
  window: { on: 'x', at: -X, c: 8.8, w: 3.6, low: 1.1, top: 3.3, out: 1 },
  kitchenG: { on: 'z', at: 5.2, c: 10.1, w: 2.5, top: 2.8 }, kitchenS: { on: 'x', at: X, c: 8.6, w: 2.6, top: 2.8, out: 1 },
  gate: { on: 'x', at: X, c: -6.6, w: 2.6, top: 2.9, out: 1 },
  dineG: { on: 'x', at: -6.6, c: C.z, w: 8.4, top: 4.2 }, dineT: { on: 'z', at: -6.6, c: -9.4, w: 2.4, top: 3.2 },
  view1: { on: 'x', at: -X, c: -17.3, w: 2.7, low: 0.95, top: 3.8, out: 1 }, view2: { on: 'x', at: -X, c: C.z, w: 2.9, low: 0.95, top: 3.8, out: 1 }, view3: { on: 'x', at: -X, c: -9.5, w: 2.7, low: 0.95, top: 3.8, out: 1 },
}
const windows = ['window', 'view1', 'view2', 'view3']
export const hallCols = SIDES.flatMap((e) => [H.col[1], H.col[2]].map((z) => [e * H.col[0], z]))
export const dineCols = SIDES.map((e) => [-6.6, C.z + e * 1.6])
export const walkCols = [...[-5.4, -1.85, 1.85, 5.15, 8.5].map((x) => [x, W.front]), ...[W.front, -1.6, -4.95, -8.25, -11.6, -15.2, -17.8].map((z) => [W.side, z])]
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  masksL: [-5.2, 12.1, 0.45, 5.6, 3.1], masksR: [5.2, 12.1, 0.45, 5.6, 3.1], cornerR: [5.1, 15.2, 0.5, 0.6, 0.1], strongbox: [4.85, 7.3, 0.85, 1.3, 0.85], lampH1: [-4.7, 5.95, 0.5, 0.5, 2.3], lampH2: [4.7, 5.95, 0.5, 0.5, 2.3], cloaks: [-3.6, 15.2, 2.4, 0.6, 1.0], urn: [3.6, 15.1, 0.8, 0.8, 1.6],
  books: [-9.6, 11.95, 4.4, 0.5, 3.2], desk: [-14.65, 8.8, 0.95, 2.9, 0.95], chair: [-13.65, 8.0, 0.65, 0.65, 1], bed: [-13.6, 11.6, 2.4, 1.05, 0.8], shrine: [-6.25, 10.4, 0.85, 1.4, 2.5], portrait: [-12.3, 5.75, 2.4, 0.65, 2.9], cage: [-10.35, 5.9, 0.55, 0.55, 2.1], lyre: [-14.75, 6.1, 0.6, 0.6, 1.2], lampQ: [-12.15, 11.7, 0.5, 0.5, 2.3], capsa: [-6.75, 11.75, 0.6, 0.6, 0.6], stoolQ: [-9.0, 9.9, 0.6, 0.5, 0.5],
  couchA: [-9.75, -16.0, 4.9, 1.8, 0.9], couchB: [-12.4, C.z, 1.8, 4.9, 0.9], couchC: [-9.75, -10.8, 4.9, 1.8, 0.9], tableD: [-9.6, C.z, 1.3, 1.3, 0.7],
  board: [-13.4, -7.2, 2.6, 0.7, 1.4], crater: [-7.55, -7.6, 0.9, 0.9, 1.2], lampD1: [-14.6, -7.35, 0.5, 0.5, 2.6], lampD2: [-14.7, -19.7, 0.5, 0.5, 2.6], fireD: [-7.7, -19.3, 0.85, 0.85, 1.0], dice: [-11.2, -19.2, 1.0, 0.9, 0.7], stoolA: [-12.3, -19.3, 0.55, 0.6, 0.5], stoolB: [-10.0, -19.4, 0.55, 0.6, 0.5],
  hearth: [8.9, 11.55, 5.4, 1.2, 0.95], tableK: [10.2, 8.5, 2.8, 1.05, 0.95], jarsK: [6.3, 7.6, 0.8, 3.0, 1.1], sinkK: [14.7, 11.4, 0.8, 1.5, 0.95], fishK: [13.9, 6.05, 1.7, 1.0, 0.75], boatsK: [7.4, 5.75, 2.2, 0.6, 1.8], woodK: [12.6, 11.65, 1.4, 1.0, 0.9],
  bedR1: [6.45, -2.4, 8.3, 5.2, 0.5], bedR2: [6.45, -10.05, 8.3, 3.8, 0.5], bedR3: [6.45, -18.6, 8.3, 3.1, 0.5], bedL1: [-4.2, -1.5, 3.8, 3.8, 0.5],
  venus: [0, -19.25, 2.6, 1.9, 3.8], benchV: [-3.6, -19.7, 2.2, 0.55, 0.5], tubV1: [-5.6, -19.5, 0.6, 0.6, 1.5],
  jarP: [1.6, 18.55, 1.0, 0.8, 0.5], peaA: [-14.4, -3.2, 1.1, 0.6, 0.8], peaB: [-12.75, -3.5, 0.8, 0.9, 0.9], peaC: [10.6, -6.2, 0.9, 0.7, 0.9], altar: [-14.55, 3.75, 0.7, 0.7, 1.0], myrtle: [-13.0, 4.35, 2.0, 0.75, 1.3], benchT: [-10.6, -5.95, 2.6, 0.55, 0.5], tubT: [-6.4, -5.9, 0.6, 0.6, 1.5], tubW1: [-3.6, 4.6, 0.6, 0.6, 1.5], tubW2: [3.6, 4.6, 0.6, 0.6, 1.5],
  seatP: [-2.05, 19.3, 0.5, 1.5, 0.5], wreath: [2.0, 19.0, 0.45, 0.45, 0.7], leafK: [15.0, 6.45, 0.35, 1.55, 2.7], leafG: [15.0, -8.65, 0.35, 1.5, 2.8], leafG2: [15.0, -4.55, 0.35, 1.5, 2.8],
}
const solid = Object.entries(things).filter(([, q]) => q[2]).map(([, q]) => q)
const free = (x, z) => !solid.some(([a, c, w, d]) => abs(x - a) < w / 2 + 0.24 && abs(z - c) < d / 2 + 0.24)
const rooms = [[0.1 - way.x, way.x - 0.1, way.z0 - 1.2, way.z1], [-H.x, H.x, H.z0, H.z1], ...[S, K, N].map((q) => [q.x0, q.x1, q.z0, q.z1])]
const near = (l, x, z, r) => l.some(([a, c]) => abs(x - a) < r && abs(z - c) < r)
export const bridgeAt = (z) => { const q = abs(z - C.z); return F + (q < B.flat ? B.up : q < B.flat + B.run ? (B.up * (B.flat + B.run - q)) / B.run : 0) }
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) { const y = ground(x, z); return y === null || !free(x, z) ? null : y }
function ground(x, z) {
  for (const [k, q] of Object.entries(gaps)) {
    if (windows.includes(k)) continue
    const a = q.on === 'x' ? x - q.at : z - q.at, u = q.on === 'x' ? z - q.c : x - q.c
    if (abs(a) < 0.62 && x < D.X && abs(u) < q.w / 2 - 0.24) return k === 'dineG' && near(dineCols, x, z, 0.44) ? null : F
  }
  if (abs(x) < porch.x && z < porch.z + 0.5 && z > way.z1 && abs(x) > 1.1) return null // the garland round the door
  // the porch, the lane before it, and level ground before the two doors on the right
  if (z > porch.z && z < D.Z + 0.35 && x < D.X) return abs(x) > porch.x - D.in ? null : z > D.Z ? step : F
  if (z >= D.Z + 0.35 && x < D.X) return z < 23.6 && x > -4 && x < 20 && (abs(x) < 2.3 || z > D.Z + 0.9) ? 0 : null
  if (x >= D.X) { for (const q of [gaps.kitchenS, gaps.gate]) if (x < D.X + 0.4 && abs(z - q.c) < 1.35) return abs(z - q.c) < 1.05 ? step : null; return x < 21 && x >= D.X + 0.4 && z > -12 && z < 23.6 ? 0 : null }
  const m = D.in, r = rooms.find(([a, c, e, f]) => x > a + (a === -15.2 ? 0.92 : m) && x < c - m && z > e + m && z < f - m)
  if (r) {
    if (r[1] === H.x && r[0] === -H.x) { if (near(hallCols, x, z, 0.48)) return null; if (abs(x) < H.pool[1] + 0.55 && z > H.pool[2] - 0.55 && z < H.pool[3] + 0.55) return null }
    return F
  }
  // the garden, its walk and the terrace
  if (x < T.x0 + T.thick + 0.3 || x > W.x1 - m || z > W.z1 - m || z < N.z0 + m) return null
  if (x < W.x0 && z > W.z1 - m) return null
  if (x < N.x1 + 0.4 + m && z < N.z1 + 0.4 + m) return null // the dining room's outer walls
  if (near(walkCols, x, z, 0.46)) return null
  if (x > G.x - 0.25 && z > G.z0 - 0.25 && z < G.z1 + 0.25) return null
  const q = abs(z - C.z)
  if (abs(x) < B.x - 0.36 && q < B.flat + B.run) return bridgeAt(z)
  if (x > C.x0 - 0.55 && x < C.x1 + 0.55 && q < C.half + 0.55) return null
  if (abs(x) < B.x + 0.25 && abs(x) >= B.x - 0.36 && q < B.flat + B.run + 0.2) return null // the bridge's cheeks
  return F
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const box = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
const cut = (a, c, list, top) => { const out = []; let p = a; for (const q of list.sort((m, n) => m.c - n.c)) { out.push([p, q.c - q.w / 2, 0, top]); if (q.low) out.push([q.c - q.w / 2, q.c + q.w / 2, 0, F + q.low]); out.push([q.c - q.w / 2, q.c + q.w / 2, F + q.top, top]); p = q.c + q.w / 2 } out.push([p, c, 0, top]); return out.filter((q) => q[1] - q[0] > 0.02) }
const wallX = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(at - t / 2, at + t / 2, p, q, y0, y1)), wallZ = (at, a, c, top, l = [], t = D.t) => cut(a, c, l.map((k) => gaps[k]), top).map(([p, q, y0, y1]) => box(p, q, at - t / 2, at + t / 2, y0, y1))
const post = ([x, z], r, y0, y1) => [x, z, 2 * r, 2 * r, y0, y1]
const thing = (k, y = F) => { const [x, z, w, d, h] = things[k]; return [x, z, w, d, y, y + h] }, of = (l) => l.filter((k) => things[k][2]).map((k) => thing(k))
const boxes = {
  house: [box(-D.X, -porch.x, 16, D.Z, 0, 4.7), box(porch.x, D.X, 16, D.Z, 0, 7.3), box(-D.X, -5.8, 12.4, 16, 0, 4.7), box(5.8, D.X, 12.4, 16, 0, 7.3), box(-porch.x, porch.x, porch.z, D.Z, porch.top, 5.1),
    ...wallZ(gaps.front.at, -porch.x, porch.x, 5.1, ['front']), box(-porch.x, -way.x, 15.8, porch.z, 0, 5), box(way.x, porch.x, 15.8, porch.z, 0, 5),
    ...wallX(-X, N.z0 - 0.4, -6.4, 6, ['view1', 'view2', 'view3']), ...wallX(-X, 5, 12.4, 4.6, ['window']), ...wallX(X, -D.Z, 12.4, 4.3, ['gate', 'kitchenS']), box(-D.X, D.X, -D.Z, N.z0, 0, 4.2),
    ...wallX(gaps.dineG.at, -D.Z, -6.4, 6, ['dineG']), ...wallZ(gaps.dineT.at, -D.X, -6.4, 6, ['dineT']), ...dineCols.map((q) => post(q, 0.24, F, F + 4.2)), ...of(['seatP', 'wreath'])],
  garden: [post([7.4, -2.6], 0.3, F, 6), post([5.4, -18.4], 0.3, F, 5.4), post([-4.2, -1.6], 1.1, F + 1.9, 4.8), ...walkCols.map((q) => post(q, 0.23, F, F + W.order)), box(T.x0, T.x0 + T.thick, -6.4, 5, 0, F + T.rail), box(C.x0 - C.rim, -B.x, C.z - C.half - C.rim, C.z + C.half + C.rim, 0, F + 0.3), box(B.x, C.x1 + C.rim, C.z - C.half - C.rim, C.z + C.half + C.rim, 0, F + 0.3), box(G.x, W.x1, G.z0, G.z1, 0, F + 1.4),
    ...of(['bedR1', 'bedR2', 'bedR3', 'bedL1', 'venus', 'benchV', 'tubV1', 'altar', 'myrtle', 'benchT', 'tubT', 'tubW1', 'tubW2', 'leafG'])],
  hall: [...wallX(-5.6, 5, 16, 6, ['quietH']), ...wallX(5.6, 5, 16, 6), ...wallZ(5.2, -D.X, D.X, 6, ['quietT', 'back', 'kitchenG']), box(-5.6, -way.x, 15.6, 16, 0, 6), box(way.x, 5.6, 15.6, 16, 0, 6), ...hallCols.map((q) => post(q, 0.26, F, 5.6)), box(-1.6, 1.6, 8.35, 12.65, F, F + 0.3), ...of(['masksL', 'masksR', 'strongbox', 'lampH1', 'lampH2', 'cloaks', 'urn'])],
  quiet: of(['books', 'desk', 'chair', 'bed', 'shrine', 'portrait', 'cage', 'lyre', 'lampQ', 'capsa', 'stoolQ']),
  dining: of(['couchA', 'couchB', 'couchC', 'tableD', 'board', 'crater', 'lampD1', 'lampD2', 'fireD', 'dice', 'stoolA', 'stoolB']),
  kitchen: of(['hearth', 'tableK', 'jarsK', 'sinkK', 'fishK', 'boatsK', 'woodK', 'leafK']),
}
// Nine places on three couches: [x, z, which couch, along it]. One is kept free, by the open front: it is the player's.
export const places = ['couchA', 'couchB', 'couchC'].flatMap((k) => [-1, 0, 1].map((i) => ({ couch: k, along: i * 1.25 })))
export const freePlace = 6
const shell = ['house', 'garden'].map((piece) => ({ piece })), inner = ['plants', 'hall', 'quiet', 'dining', 'kitchen', 'guests'].map((piece) => ({ piece }))
const lane = [[-2.6, 22.4, 0.9], [1.6, 22.7, -2.6], [7.4, 22.2, -1.5]]
export default {
  r: 30, place: { yaw: -2.094, w: D.w, d: D.d, floor: 24.06 },
  ways: [
    { name: 'The lane door', at: [0, D.Z], wide: 4.6, high: 4.2, sill: 0, facing: 'wnw', basis: 'guessed', why: 'opens on the lane behind Cicero\'s garden' },
    { name: 'The kitchen door', at: [D.X, gaps.kitchenS.c], wide: 2.6, high: 2.8, sill: 0, facing: 'ssw', basis: 'guessed', why: 'for cooks and carriers, on the side of the cross street' },
    { name: 'The garden gate', at: [D.X, gaps.gate.c], wide: 2.6, high: 2.9, sill: 0, facing: 'ssw', basis: 'guessed', why: 'for guests who know the way' },
  ],
  views: [{ from: [-0.62, 0.66, -0.75], aim: [0, 1, -2], fit: 46, wide: 80 }, { from: [0.35, 0.2, 1], aim: [1.5, 3.6, 16], fit: 27, wide: 50 }, { from: [0.8, 0.85, 0.5], aim: [0, 0, -1], fit: 46, wide: 80 }, { from: [-0.1, 1.6, -0.6], aim: [0, 0, -2], fit: 46, wide: 80 }],
  outside: [...shell, { piece: 'shut' }], people: [...lane, [-1.2, -6.8, 2.8, F], [13.3, 3.4, -1.8, F]], boxes,
  // What hangs and grows over people's heads there, measured on the model: a story's talk looks past it (room-shot.js); it stops neither him nor the lens.
  leaves: [[-4.2, -1.6, 3.2, 3.2, 1.65, 5.2], [7.6, -2.9, 4.6, 3.8, 4.1, 8], // the two trees
    [1.5, -2.2, 9, 0.5, 3.5, 4.6], [0.3, -6.4, 11.3, 0.5, 3.85, 5, -0.48], [9.4, -6, 5.4, 0.5, 3, 4.9, 0.95], [3.5, -0.8, 4, 0.5, 2.9, 4.5, 0.88], // the lanterns on their lines
    [3, 1.2, 18.4, 1.1, 2.9, 4.6], [11.3, -8.2, 1, 19.8, 3.2, 4.6], // the eaves of the covered walk
    ...[-4.8, -3, -1.1, 1.1, 3.2].map((z) => [-6.3, z, 0.6, 0.6, 2.6, 3.4]),
    [-15.3, -0.8, 0.5, 10.6, 2.3, 3.1], [-15.3, -3.4, 0.6, 1.2, 1.4, 2.9], [-15.4, 1.2, 0.8, 1, 1.5, 2.8]], // the garland along the dining room and what stands under it
  doors: { house: [[0, D.Z], [D.X, gaps.kitchenS.c], [D.X, gaps.gate.c]] },
  floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 30, ground: false, floor: height,
    places, freePlace, put: [...shell, ...inner, { piece: 'valley', gallery: true }], // `guests`: the diners and musicians, a piece of its own, so that the game can seat its own people instead
    people: [...lane.slice(0, 2), [-3.2, 6.6, 1.2, F], [3.4, 3.4, -2.2, F], [-8.0, -17.6, -0.6, F], [7.6, 10.1, 0.1, F], [12.0, 9.9, 2.6, F], [-9.2, -4.6, -2.0, F]],
    views: [
      { name: 'The hall of ancestors', at: [3.7, 10.9], look: [-4.6, 2.05, 10.5], fov: 90 },
      { name: 'The garden, lamps lit', at: [9.6, -6.9], look: [-6.6, 1.9, -13.2], fov: 84 },
      { name: 'Dinner is served', at: [-6.0, -13.4], look: [-13, 1.75, -13.4], fov: 90 },
      { name: 'From the bridge over Baiae', at: [0.3, -13.0], look: [12.5, 1.1, -13.9], fov: 84 },
      { name: 'Her own room', at: [-7.1, 8.7], look: [-13.2, 1.6, 7.3], fov: 90 },
      { name: 'The edge of the hill', at: [-13.2, 3.0], look: [-50, 1, -50], fov: 80 },
    ],
    entrances: [{ name: 'The lane door', at: [0, 22.3] }, { name: 'The kitchen door', at: [18.4, gaps.kitchenS.c] }, { name: 'The garden gate', at: [18.4, gaps.gate.c] }],
    quests: [
      { name: 'Flowers on the threshold', at: [0.6, 19.4], why: 'Somebody stood outside all night and left a garland, a burnt-out torch and a bad poem. The doorkeeper wants to know whose hand it is.' },
      { name: 'Dinner by boat', at: [10.4, C.z], why: 'The fish goes to table by water. Load the little boats, light their lamps and send them down the canal, and mind the bridge.' },
      { name: 'The ninth place', at: [-7.5, -13.4], why: 'Nine places, eight guests. Take the empty one, say little, and hear who is for Caesar and who has already packed for Pompey.' },
      { name: 'Venus has lost her gold', at: [0, -17.4], why: 'In court Cicero asked whether Clodia had stripped her own Venus of its ornaments. True or not, a necklace is missing today, and she would like it back.' },
      { name: 'The blind ancestor', at: [-3.9, 11.6], why: 'Appius the Blind built the road and the aqueduct. Cicero called him up from the dead to scold her. His cupboard has been turned to face the wall.' },
      { name: 'The sparrow', at: [-13.4, 2.6], why: 'A small altar over the valley, for a small bird. A dead poet wrote its epitaph. Bring crumbs; she still does.' },
    ],
    light: {
      day: { hemiI: 1.5, lamp: 0.25, fogNear: 150, fogFar: 620 }, dusk: { hemiI: 1.0, lamp: 1.2, fogNear: 130, fogFar: 560 }, night: { hemiI: 0.85, lamp: 1.25, fogNear: 130, fogFar: 560 },
    },
  },
}
