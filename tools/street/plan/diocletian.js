// The Baths of Diocletian: measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints, quest spots, and what to load where.
// The plan is Lanciani's survey at one scale, 0.592; heights are at 0.714, the scale of the Baths of Caracalla (a guess). Doors, steps, benches, trees and lamps are the size of people.
// AXES: +z is the north-east FRONT (cold side, the main gate); -z the south-west (hot room, great curve); +x the north-west (San Bernardo stands at +x, -z), -x the south-east (Viminal side).
const { abs, hypot, floor: fl, max, min, sin, cos, atan2, sqrt, PI: pi } = Math, r2 = (v) => Math.round(v * 100) / 100
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
const R = 0.1625, G = R, F = 5 * R // the garden lies one step over the street, the floor of the bath house four more
export const D = {
  X: 112.5, Z: 107.5, G, F, step: R, tread: 0.4,
  bx: 71, z1: 59.4, z0: -24.9, high: 11.4, court: 10.2, // the bath house; the top of its outer walls, and of the wall before the pool
  pool: { x: 30.8, z0: 28.9, z1: 58.4, basin: [-20, 20, 37.4, 52.8], stage: 14.5 }, // the open court of the swimming pool; the wall like a stage behind it
  cold: { x: 18.5, z0: 4.4, z1: 21.6, bay: 12, eave: 20.4, ridge: 26.5, spring: 15.6, win: 4.7 },
  yard: { x0: 41, x1: 64, z0: -9.5, z1: 34 },
  round: { z: -9, r: 7.1 }, hot: { x: 19.8, z0: -43.5 },
  wall: { z: 95.2, x: 102.1, thick: 1, top: 6 }, gate: { half: 2.35, x: 7.2, z0: 92.2, z1: 98.2, top: 7.0 } /* low on purpose: the gables show over it */, side: { half: 2.3, z: 5.2 },
  curve: { z: -62.6, out: 43.2, wall: 41.7, cols: 37.7, seat: 37, rows: 5, h: 0.34, t: 1.1, a: 1.384 /* 79.3 degrees each way */ },
  back: { z0: -87.3, z1: -70.6, hall: [47.5, 76.5], way: 80, half: 2.3 }, round2: { x: 97.7, z: -77.7, r: 8.8, high: 9, top: 14.6 },
}
D.curve.floor = G + D.curve.rows * D.curve.h // the covered walk above the seats
// Rooms and half-round halls that stand out of the outer wall: ['round' | 'room', where along it, half width or radius, how deep]. Front: along x; sides: along z.
export const FRONT = [['room', 42.6, 5.1, 6.6], ['round', 57, 9.3, 9.3], ['room', 71, 4.7, 6.6], ['round', 85.6, 7.8, 7.8], ['room', 99.3, 3.3, 10.2]]
export const SIDE = [['room', 84, 4.2, 9.8], ['round', 61, 8.6, 8.6], ['room', 33, 5, 7.2], ['room', 15, 4.8, 9.2], ['room', -16.5, 5, 7.2], ['round', -44, 8.6, 8.6]]
export const doorsOut = [[0, 1.8, 5], [36, 1.5, 4.4], [53.5, 1.5, 4.4]] // in the front of the bath house: [x, half width, height]; doors to the back garden: BACKDOOR
export const BACKDOOR = [25.4, 1.5, 4.2]
// ---- the garden. All for x > 0 and mirrored, unless it says otherwise.
export const lawns = [[13, 31, 67, 72.4], [13, 31, 82.6, 88.4], [40.5, 47.4, 67, 88.4], [60, 97, 67, 72], [77, 82, 10, 56], [90, 95.4, 10, 52], [77, 82, -56, -8], [90, 95.4, -34, -8], [30, 40, -58, -34], [47, 68, -45, -33], [47, 68, -62, -51]]
export const planes = [...[68, 76.5, 85].map((z) => [9.6, z]), [44, 70], [44, 85.4], [76, 69.5], ...[18, 33, 48].map((z) => [79.5, z]), [92.7, 22], [92.7, 42], ...[-14, -32, -50].map((z) => [79.5, z]), [92.7, -22], [35, -46], [57.5, -39], [57.5, -56.5]]
export const cypresses = [[14.6, 91.4], [21, 91.4], [27.4, 91.4], [74.4, 60.6], [74.4, -28], [24, -47.6], [44.6, -66.6]]
export const basins = [[22, 77.5], [54, 78]], BASIN = 3.1
export const bases = [[6.9, 72.2, 'general'], [6.9, 80.8, 'toga'], [6.9, 89.2, 'lady'], [17, -49.5, 'hero']] // statues beside the way in
export const benches = [[17.6, 74.2, 0], [26.4, 74.2, 0], [47.9, -47, 0], [60, -47, 0], [85.6, 28, 1], [85.6, 48, 1], [85.6, -26, 1]] // [x, z, turned along z]
export const lamps = [[4.9, 64.4], [4.9, 76.6], [4.9, 91], [33.6, 63.4], [74.2, 4.6], [97.4, 4.6], [22.6, -29.4], [44.8, -48], [76.2, -66.4], [84, -66.4]]
export const players = [[-9, -57, 1.4, 'wrestle', 0xb98a5a], [-7.3, -57, -1.5, 'wrestle', 0x5f8a5a], [-13, -61.5, 2.4, 'stand', 0xb0301f], [9, -56, 0.8, 'ball', 0xe0a13a], [15.4, -62.6, -2.3, 'ball', 0x2b8290], [2.4, -78, 2.9, 'work', 0x9a5a34], [21.8, -74.4, -0.9, 'run', 0xf6ead0]] // not mirrored
export const watchers = [[-0.62, 2], [-0.57, 2], [-0.3, 4], [0.12, 1], [0.17, 1], [0.44, 3], [0.82, 2]] // on the seats of the great curve: [angle from the back, row]
// ---- inside: the eight columns of the cold hall, two bowls, the free columns before the pool's wall (x > 0, mirrored), people
export const eight = [-17, -6, 6, 17].flatMap((x) => [[x, 6.3], [x, 19.7]])
export const bowls = [[-12, 13], [12, 13]]
export const poolCols = [4.6, 14.4, 21.4, 29.9]
export const bathers = [ // [x, z, the way they look, pose, dress, colour, height of the seat or floor]
  [-9, 44, 1.2, 'wade', 'cloth', 0xf6ead0], [-7.2, 45.4, -1.9, 'wade', 'cloth', 0xf0b02e], [12.4, 41.2, 2.6, 'wade', 'cloth', 0xe58f78], [3.4, 49, 0.4, 'wade', 'cloth', 0xf6ead0], [-15, 50.4, 2.2, 'wade', 'cloth', 0x8fc0b0], [14.2, 53.2, pi, 'sit', 'cloth', 0xe0a13a, F + 0.42], [-3.6, 37, 0, 'sit', 'cloth', 0xb0301f, F + 0.42], [33.6, 37.4, -pi / 2, 'sit', 'tunic', 0x2b8290, F + 0.5], [-33.6, 50.2, pi / 2, 'sit', 'tunic', 0x7f8c3a, F + 0.5], [24.4, 34, 0.5, 'stand', 'cloth', 0xf6ead0],
  [11.2, 22.4, pi, 'wade', 'cloth', 0xf0b02e], [-12.4, 3.4, 0, 'wade', 'cloth', 0xf6ead0], [-10.6, 3.6, -0.6, 'wade', 'cloth', 0xe58f78], [-14.6, 20.6, pi, 'sit', 'cloth', 0xf6ead0, F + 0.62], [8.6, 10.2, 0.8, 'stand', 'cloth', 0xe0a13a], [9.6, 11.4, -2.3, 'stand', 'cloth', 0xb0301f],
  [-7, -9.4, pi / 2, 'wade', 'cloth', 0xf6ead0], [29.6, -18, -pi / 2, 'sit', 'tunic', 0xe0a13a, F + 0.5],
]
// (The figures in `players`, `watchers` and `bathers` are still in the baked pieces. great-baths.js takes them out as a piece comes in: living
// people are there now, `places`, and the ground they stood on is open.)
// The water of the pool that one can be in, inside its rim; the ball game's triangle and the wrestlers' sand, both before the great curve.
export const POOL = { x0: D.pool.basin[0], x1: D.pool.basin[1], z0: D.pool.basin[2], z1: D.pool.basin[3], y: F + 0.22, rim: 0.42 }
export const TRIGON = { x: 12, z: -61.5, r: 3.6 }, RING = { x: -9, z: -61, r: 3.4 }
// ---- what the curve is at a point: how far from its middle, and the angle from the back
export const curveAt = (x, z) => [hypot(x, z - D.curve.z), atan2(x, D.curve.z - z)]
export const curvePoint = (a, r) => [r2(r * sin(a)), r2(D.curve.z - r * cos(a))]
export const curveCols = range(29).map((i) => ((i - 14) * D.curve.a * 0.985) / 14)
// ---- the people, as marked places for routines.js (its first lines say what each entry means)
export const places = (() => {
  const RED = 0xb0301f, BLUE = 0x2b8290, GOLD = 0xe0a13a, GREEN = 0x5f8a5a, RUST = 0x9a5a34, WOOL = 0xf6ead0, ROSE = 0xe58f78, PI = pi, tunic = (c) => ({ dress: 'tunic', c }), towel = (c) => ({ dress: 'towel', c })
  const out = []
  // (Every group is `first`: nobody takes over from one of them. Who gives up a place goes on to any other, and these lie too far apart for that.)
  const put = (id, does, x, z, yaw = 0, y = F, more = {}) => out.push({ id, building: 'diocletian', does, x: r2(x), z: r2(z), yaw, y: r2(y), ...more })
  const group = (id, does, y, list, more = {}) => list.forEach(([x, z, yaw = 0, own], i) => put(id + i, does, x, z, yaw, y, { with: list.map((_, j) => id + j).filter((_, j) => j !== i), ...more, ...own }))
  // ---- the open pool under the wall like a stage: laps, waders by the rim, feet in the water, talkers and a game of dice
  const w = POOL.y, lap = (x0, x1, z, d) => [[x0, z - d], [x1, z - d], [x1 + 0.6, z], [x1, z + d], [x0, z + d], [x0 - 0.6, z]]
  put('swim-a', 'swim', -12, 41, 0, w, { path: lap(-16, 16, 41, 0.9), first: true }); put('swim-b', 'swim', 8, 45, 0, w, { path: lap(-15, 15, 45, 0.9) }); put('swim-c', 'swim', -4, 45, 0, w, { path: lap(-15, 15, 45, 0.9) })
  put('wade-a', 'water', -9, 51.2, 0.3, w, { out: [-9, 54.4], first: true }); put('wade-b', 'water', -7, 51, -1.2, w, { out: [-4.2, 54.4] }); put('wade-c', 'water', 3, 51, 2.6, w, { out: [3, 54.4] }); put('wade-d', 'water', 12.4, 38.9, -0.6, w, { out: [12.4, 35.8] }); put('wade-e', 'water', -17.6, 40, 1, w)
  put('edge-a', 'sit', 14.2, 53.15, PI, F + 0.42, { look: towel(GOLD), first: true }); put('edge-b', 'sit', -3.6, 37.05, 0, F + 0.42, { look: towel(RED) }); put('edge-c', 'sit', -2.5, 37.05, 0, F + 0.42); put('edge-d', 'sit', -13.4, 53.15, PI, F + 0.42, { look: towel(0x2f8fa3) })
  group('dice-', 'dice', F, [[25.4, 35.4], [26.4, 36.2], [25.2, 36.6]], { first: true }); group('deck-', 'argue', F, [[-24.6, 40.2], [-25.6, 41]], { first: true }); group('deck2-', 'argue', F, [[24.8, 48.4], [25.8, 49.2]], { first: true })
  put('deck-sweep', 'sweep', -12, 55.6, 0, F, { path: [[-17, 55.6], [-10, 55.6]], look: tunic(GREEN) }); put('deck-carry', 'carry', 24, 55.6, 0, F, { load: 'basket', path: [[24, 55.6], [26, 40], [23.8, 35]], look: tunic(RUST) })
  put('deck-walk', 'walk', -26.4, 52, 2); put('oil-a', 'scrape', -24.2, 34.6, 0.5); put('oil-b', 'scrape', 27.2, 53, -2.2)
  // (the benches along the two walks, between the clothes that lie there)
  put('peg-a', 'sit', 33.55, 37.05, -PI / 2, F + 0.5); put('peg-b', 'sit', 33.55, 49.75, -PI / 2, F + 0.5, { look: tunic(BLUE) }); put('peg-c', 'sit', -33.55, 51.25, PI / 2, F + 0.5); put('peg-d', 'sit', -33.55, 35.55, PI / 2, F + 0.5, { look: tunic(GREEN) })
  // ---- the cold hall and the cold pools under its arches
  put('cold-a', 'water', 11.2, 22.7, PI, F + 0.42, { out: [11.2, 19.6], first: true }); put('cold-b', 'water', -10.4, 3.4, 0, F + 0.42, { out: [-10.4, 6.4] }); put('cold-c', 'water', -13, 3.2, -0.6, F + 0.42); put('cold-d', 'sit', -14.4, 21.02, PI, F + 0.62)
  group('hall-', 'argue', F, [[8.4, 9.4], [9.4, 8.6], [8.2, 8.2]], { first: true }); for (const [i, [x, z]] of [[-6.4, 15.6], [3, 16.4], [-3.4, 9.2]].entries()) put('cold-walk' + i, 'walk', x, z, i * 2)
  put('oil-c', 'scrape', -8.6, 17.4, 2.2); put('cold-sweep', 'sweep', 0, 17.8, 0, F, { path: [[-4, 17.6], [4, 17.6]], look: tunic(RUST) })
  // ---- the round room with its warm pool, and the dressing room by the garden door
  put('warm-a', 'water', -7.2, -9.8, PI / 2, F + 0.42, { out: [-3.9, -8], first: true }); put('warm-b', 'water', -7, -8, 1.9, F + 0.42); put('oil-d', 'scrape', 2.4, -12.4, -0.7); put('round-walk', 'walk', 2.4, -6, 0.6)
  put('dress-a', 'sit', 29.55, -18, -PI / 2, F + 0.5, { look: tunic(GOLD), first: true }); put('dress-b', 'sit', 29.55, -14.4, -PI / 2, F + 0.5); group('clothes-', 'argue', F, [[24.6, -11.4], [25.6, -12.2]], { first: true }); put('dress-sweep', 'sweep', 24.4, -20.6, 0, F, { path: [[24.4, -21], [24.4, -16]], look: tunic(0x2f8fa3) })
  // ---- the ground before the great curve: the three-cornered game, the ring and who watches it, weights, runners along the seats
  group('trigon', 'ball', G, [0, 1, 2].map((i) => [TRIGON.x + TRIGON.r * sin((i * 2 * PI) / 3), TRIGON.z + TRIGON.r * cos((i * 2 * PI) / 3), 0, { look: tunic([RED, BLUE, GOLD][i]) }]), { first: true })
  group('wrestle', 'wrestle', G, [[RING.x - 0.8, RING.z], [RING.x + 0.8, RING.z]], { first: true, look: tunic(RED) }); out.at(-1).look = tunic(0xf0dcb0)
  group('judges-', 'argue', G, [[-14.6, -58], [-15.4, -58.8], [-14.4, -59.4]], { first: true }); put('lift-a', 'weights', -20, -68, 0.8, G, { first: true }); put('lift-b', 'weights', -21.6, -66, 0.6, G); put('lift-c', 'weights', 21, -70, -0.8, G); put('oil-e', 'scrape', 21.4, -57, -1.6, G)
  group('pair-', 'ball', G, [[-3, -78.6], [3.4, -80.4]], { first: true })
  const track = [-1.15, -0.77, -0.38, 0, 0.38, 0.77, 1.15].map((a) => curvePoint(a, 28.6))
  for (const [i, k] of [1, 5].entries()) put('run-' + i, 'run', ...track[k], 0, G, { path: track, look: tunic([WOOL, ROSE][i]) })
  for (const [i, [a, k]] of [[-0.62, 2], [-0.57, 2], [-0.3, 4], [0.12, 1], [0.17, 1], [0.44, 3], [0.82, 2]].entries()) { const [x, z] = curvePoint(a, D.curve.seat - (D.curve.rows - k + 0.55) * D.curve.t); put('seat-' + i, 'sit', x, z, -a, G + k * D.curve.h, { look: tunic([RED, BLUE, GOLD, GREEN, WOOL, ROSE, RUST][i]), first: !(i % 3) }) }
  // ---- the garden, the halls round it and the way in
  for (const [i, [x, z, yaw]] of [[17.6, 74.2, 0], [-26.4, 74.2, 0], [47.9, -47, PI], [-60, -47, PI], [-17.2, 74.2, 0]].entries()) put('bench-' + i, 'sit', x, z + (yaw ? -0.05 : 0.05), yaw, G + 0.5, { look: tunic([GOLD, BLUE, ROSE, GREEN, RED][i]) })
  for (const [i, [x, z]] of [[-2.2, 90], [2.6, 82], [-6, 65.4], [34.6, 77], [-28.4, 79.6], [86.6, 60], [-86, 7.6], [87, -20], [-44, -28], [22, -52], [4, 65.6]].entries()) put('garden-' + i, 'walk', x, z, i, G, { look: { dress: i % 3 ? 'tunic' : 'long' } })
  group('gate-', 'argue', G, [[3, 86.4], [3.6, 87.6]], { first: true }); group('back-', 'argue', G + 0.1625, [[64.4, -72.9], [65.4, -73.7]], { first: true }); put('garden-sweep', 'sweep', 0, 70, 0, G, { path: [[-3, 69.6], [3, 69.8]], look: tunic(RUST) }); put('garden-carry', 'carry', -2.6, 78, 0, G, { load: 'basket', path: [[-2.6, 78], [-2.8, 66], [-30, 64.4]], look: tunic(BLUE) })
  return out
})()
const wingCols = range(7).map((i) => r2(D.back.hall[0] + 2.2 + i * 4.1))
export const hallCols = wingCols
// The floor inside the bath house: the pool's court, the cold hall, the round room, the dressing room by the garden, and the ways between.
const CH = { x: 18, z0: 5.2, z1: 20.8 }, RR = 5.7, DR = [21, 30, -23.9, -7.4]
function inner(x, z) {
  const ax = abs(x), Q = D.pool, [, bx, za, zb] = Q.basin, dr = hypot(x, z - D.round.z)
  if (ax < 1.85 && z > Q.z0 - 8.6 && z < Q.z0 + 0.6) return F
  if (ax < 1.55 && z > -4.4 && z < CH.z0 + 0.6) return F
  if (ax < 1.45 && z > Q.z1 - 0.7 && z < D.z1 + 0.1) return F
  if (z > Q.z0 && z < Q.z1 - 0.4) { // the court
    if (ax > Q.x + 2.3 || (z < Q.z0 + 0.4 && ax > 1.85)) return null
    if (z < Q.z0 + 0.96 && ax > 1.85 && ax < Q.x - 0.3) return null
    if (poolCols.some((c) => abs(ax - c) < 1.0 && z < Q.z0 + 2.1)) return null
    if (ax < bx + 0.95 && z > za - 0.95 && z < zb + 0.95) return null
    if (ax < bx + 1.75 && abs(z - 45.1) < 2.05) return null
    if (abs(ax - Q.x) < 0.75 && (range(8).some((i) => abs(z - Q.z0 - 2.3 - i * 3.55) < 0.75))) return null
    if ([[6.6, 55.6], [23.76, 33.6]].some(([a, c]) => hypot(ax - a, z - c) < 0.62)) return null
    return F
  }
  if (ax < CH.x - 0.75 && z > CH.z0 + 0.42 && z < CH.z1 - 0.42) {
    if (eight.some(([a, c]) => abs(x - a) < 1.2 && abs(z - c) < 1.2) || bowls.some(([a, c]) => hypot(x - a, z - c) < 2.15) || (abs(ax - 15.4) < 0.62 && (abs(z - 7.6) < 0.62 || abs(z - 18.4) < 0.62))) return null
    return F
  }
  if (dr < RR - 0.5) return dr < 2.15 || (x < -4.5 && abs(z - D.round.z) < 2.2) ? null : F
  if (x > 4.6 && x < DR[0] + 0.6 && abs(z - D.round.z) < 1.08) return F
  if (x > DR[0] + 0.4 && x < DR[1] - 1.25 && z > DR[2] + 0.35 && z < DR[3] - 0.4) return hypot(x - 22.2, z + 20) < 0.62 || hypot(x - 22.2, z + 13.2) < 0.62 ? null : F
  if (abs(x - BACKDOOR[0]) < 1.15 && z < DR[2] + 0.5 && z > D.z0 - 0.1) return F
  return null
}
const inBox = (x, z, [a, c, f, g], m = 0) => x > a - m && x < c + m && z > f - m && z < g + m
// ---- heights
const up = (t) => (t > 0 ? G : 0)
function blockSteps(x, z) { // the four steps before a door of the bath house
  const ax = abs(x)
  for (const [a, w] of doorsOut) { const t = z - D.z1, l = w + 1.6; if (abs(ax - a) < l && t > -0.1 && t < 3.6) return abs(ax - a) > w - 0.2 && t < 2.5 ? null : t < 2.2 ? F : max(G, F - R * (fl((t - 2.2) / D.tread) + 1)) }
  const [a, w] = BACKDOOR, t = D.z0 - z; if (abs(ax - a) < w + 1.15 && t > -0.1 && t < 3) return (t < 0.6 && abs(ax - a) > 1.2) || abs(ax - a) > 2.2 ? null : t < 1.2 ? F : max(G, F - R * (fl((t - 1.2) / D.tread) + 1))
  return undefined
}
export function height(x, z) {
  const ax = abs(x), W = D.wall, Q = D.gate, S = D.side, C = D.curve, B = D.back
  if (ax > 128 || z > 124 || z < -124) return null
  // ---- the front: gate, wall, halls
  if (z > W.z - W.thick - 0.35) {
    if (ax < Q.half - 0.34 && z < Q.z1 + 1.6) return up(Q.z1 - 0.6 - z)
    if (ax < Q.x + 0.35 && z < Q.z1 + 1.5) return null; if (z < 96.8 && (abs(ax - 20) < 1.6 || abs(ax - 30) < 1.6)) return null
    if (ax < W.x + 0.9) { for (const [k, u, w, d] of FRONT) if (k === 'room' ? abs(ax - u) < w + 0.8 && z < W.z + d + 0.8 : hypot(ax - u, z - W.z) < w + 0.4) return hallFloor(k, ax - u, z - W.z, w); if (z < W.z + 0.4) return null }
    return 0
  }
  if (ax > W.x - W.thick - 0.35 && z > D.round2.z) {
    if (abs(z) < S.half - 0.32 && ax < 105.6) return up(104.2 - ax)
    if (abs(z) < S.z + 0.35 && ax < 105.3) return null
    for (const [k, u, w, d] of SIDE) if (k === 'room' ? abs(z - u) < w + 0.8 && ax < W.x + d + 0.8 : hypot(z - u, ax - W.x) < w + 0.4) return hallFloor(k, z - u, ax - W.x, w)
    if (hypot(ax - D.round2.x, z - D.round2.z) < D.round2.r + 0.45) return null
    return ax < W.x + 0.4 ? null : 0
  }
  if (ax < Q.x + 0.35 && ax > Q.half - 0.34 && z > Q.z0 - 1.4) return null
  if (abs(z) < S.z + 0.35 && abs(z) > S.half - 0.32 && ax > 98.6) return null
  // ---- the back: the great curve, the wings, the round halls
  const [r, a] = curveAt(x, z)
  if (z < C.z && abs(a) < C.a - 0.012 && r < C.out + 0.9) {
    const d = r - (C.seat - C.rows * C.t)
    if (d <= 0) return garden(x, z)
    if (abs(a) > C.a - 0.03 || r > C.wall - 0.75) return null
    if (d < C.rows * C.t - 0.01) return G + C.h * (fl(d / C.t) + 1)
    return curveCols.some((q) => abs(q - a) * r < 0.62 && abs(r - C.cols) < 0.62) ? null : C.floor
  }
  if (z < C.z && r < C.out + 0.9 && r > C.seat - C.rows * C.t - 0.4 && ax < 42.6) return null
  { const u = ax - D.round2.x, v = z - D.round2.z, t = v * cos(0.75) - u * sin(0.75), w = u * cos(0.75) + v * sin(0.75); if (t > 0 && t < D.round2.r + 2.1 && abs(w) < 2.8) return null } // the little porch of the round hall
  if (z < B.z1 + 0.35) {
    if (abs(ax - B.way) < B.half - 0.32) return z < -89 ? 0 : up(z + 87.6)
    if (hypot(ax - D.round2.x, z - D.round2.z) < D.round2.r + 0.45) return null
    if (ax > B.hall[0] + 0.9 && ax < B.hall[1] - 0.9 && z > B.z0 + 1.75) return hypot(ax - 57.6, z + 72.8) < 0.8 || wingCols.some((c) => abs(ax - c) < 0.68 && (abs(z + 72) < 0.68 || abs(z + 83.2) < 0.68)) || (abs(z + 72) < 0.6 && abs(ax - 62) > 12.4) || inBox(ax, z, [55.4, 68.6, -80.4, -74.8], 0.3) || (abs(abs(ax - 62) - 10.4) < 1 && abs(z + 77.7) < 1) || (z < -85.2 && wingCols.some((c) => abs(ax - c) < 1)) ? null : G + R
    if (ax > 42.2 && ax < 104.6 && z > B.z0 - 0.45) return null
    if (z < B.z0 - 0.4 || ax > 104.5) return 0
    return null
  }
  if (hypot(ax - D.round2.x, z - D.round2.z) < D.round2.r + 0.45) return null
  // ---- the bath house
  if (ax < D.bx + 0.35 && z < D.z1 + 0.35 && z > D.z0 - 0.35) return z > D.z1 - 0.1 || z < D.z0 + 0.1 ? blockSteps(x, z) ?? null : inner(x, z)
  if (ax < D.hot.x + 0.4 && z < 0 && z > D.hot.z0 - 0.4) return null
  if (hypot(ax - D.hot.x, z + 30) < 5 || hypot(ax - D.bx, z - 9.5) < 4.6) return null
  const s = blockSteps(x, z); if (s !== undefined) return s
  return garden(x, z)
}
function hallFloor(kind, u, d, w) { // the half-round halls are open to the garden: columns in front, benches at the back
  if (kind === 'room' || d > 0 && hypot(u, d) > w - 1.9) return null
  if (abs(u) > w - 1.5) return null
  if ([0.36, 0.73].some((k) => abs(abs(u) - k * (w - 0.8)) < 0.66) && d < 0.1) return null
  if (abs(u) < 1.2 && d > w - 3.2) return null
  return G + R
}
function garden(x, z) {
  const ax = abs(x)
  if (planes.some(([a, c]) => hypot(ax - a, z - c) < 0.95) || cypresses.some(([a, c]) => hypot(ax - a, z - c) < 1.2) || basins.some(([a, c]) => hypot(ax - a, z - c) < BASIN + 0.4) || lamps.some(([a, c]) => hypot(ax - a, z - c) < 0.62)) return null
  if (bases.some(([a, c]) => abs(ax - a) < 1.05 && abs(z - c) < 1.05) || benches.some(([a, c, t]) => abs(ax - a) < (t ? 0.55 : 1.55) && abs(z - c) < (t ? 1.55 : 0.55))) return null
  if (lawns.some(([a, c, f, g]) => ax > a - 0.3 && ax < c + 0.3 && ((abs(z - f - 0.5) < 0.75) || (abs(z - g + 0.5) < 0.75)) && g - f < 30)) return null // the hedges along the long lawns' ends
  return G
}
// ---------------------------------------------------------------- solid parts: [u, v, width, depth, from, to, turn]
export const boxes = { block: [], front: [], sides: [], back: [], garden: [], shut: [], pool: [], cold: [], round: [] }
{
  const both = (l, x, z, w, d, y0, y1, t) => { for (const e of SIDES) l.push([e * x, z, w, d, y0, y1, ...(t ? [e * t] : [])].map(r2)) }
  const A = boxes.block, B = boxes.front, S = boxes.sides, K = boxes.back, g = boxes.garden, W = D.wall, C = D.curve
  // the bath house: its outer walls between the doors, the masses inside
  for (const [a, c] of [[1.8, 34.5], [37.5, 52], [55, 71]]) both(A, (a + c) / 2, D.z1 - 0.5, c - a, 1, 0, D.court)
  both(A, D.bx - 0.5, 17.2, 1, 84.3, 0, D.high); both(A, (19.8 + 23.9) / 2, D.z0 + 0.5, 4.1, 1, 0, 12); both(A, (26.9 + 71) / 2, D.z0 + 0.5, 44.1, 1, 0, 12); A.push([0, -34, 39.6, 19, 0, 16]); both(A, 20.6, -30, 5.6, 8, 0, 11); both(A, 72, 9.5, 5.4, 7.4, 0, 9)
  both(A, 52.5, 46.5, 36, 24, 0, 11.4); both(A, 29.7, 12.5, 22.6, 31, 9, 15); A.push([0, 13, 37, 17.2, 10, 24]); both(A, 45, -17, 52, 15, 8, 13)
  boxes.shut.push([0, D.z1 - 0.4, 3.6, 0.5, 0, F + 5], [BACKDOOR[0], D.z0 + 0.4, 3, 0.5, 0, F + 4.2]); for (const x of [36, 53.5]) both(A, x, D.z1 - 0.4, 3, 0.5, 0, F + 4.4); A.push([-BACKDOOR[0], D.z0 + 0.4, 3, 0.5, 0, F + 4.2])
  { // the rooms' own walls
    const p = boxes.pool, c = boxes.cold, o = boxes.round, Q = D.pool; both(p, 16.5, Q.z0 - 1.5, 28.6, 3, 0, Q.stage); both(p, Q.x + 3.7, 43.6, 0.6, 29.5, 0, 9); both(p, Q.x, 43.6, 0.8, 29.5, F + 5.5, D.high); p.push([0, 45.1, 41.2, 16.6, 0, F + 0.42]); for (const x of poolCols) both(p, x, Q.z0 + 1.05, 1.3, 1.3, 0, 13); for (const i of range(8)) both(p, Q.x, Q.z0 + 2.3 + i * 3.55, 0.8, 0.8, 0, F + 5.5)
    for (const [z, w] of [[24.8, 2.2], [0.9, 1.9]]) { const d = z > 10 ? 8 : 8.4; both(c, (w + 7.7) / 2, z, 7.7 - w, d, 0, 9); both(c, 16.9, z > 10 ? 22.6 : 3.4, 2.8, 3.6, 0, 9); both(c, 11.6, z > 10 ? 24.6 : 1.4, 7.8, 0.8, 0, 9); both(c, 11.6, z > 10 ? 22.5 : 3.5, 7.8, 3.4, 0, F + 0.62) }
    for (const e of SIDES) c.push([e * 18.4, 13, 0.8, 17, 0, 21]); c.push([0, 4.8, 37, 0.8, F + 8, 21], [0, 21.2, 37, 0.8, F + 8, 21]); for (const [x, z] of eight) c.push([x, z, 1.75, 1.75, 0, 14]); for (const [x, z] of bowls) c.push([x, z, 3, 3, 0, F + 1.5])
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) * pi) / 6, d = Math.abs(((a * 180) / pi + 360) % 90 - 45); if (d < 20 || (sin(a) < -0.9) || cos(a) < -0.9) o.push([r2(6.3 * sin(a)), r2(D.round.z + 6.3 * cos(a)), 2.2, 1, 0, 16, r2(a)]) }
    for (const s of SIDES) o.push([13.4, D.round.z + s * 1.75, 15, 0.7, 0, 6]); o.push([30.4, -15.6, 0.8, 17, 0, 8], [20.6, -17.2, 0.8, 13.4, 0, 8], [25.5, -7, 9.8, 0.8, 0, 8], [22.3, -24.4, 3.2, 1, 0, 8], [28.6, -24.4, 3.4, 1, 0, 8], [29.6, -16, 0.8, 11, 0, F + 0.5])
  }
  for (const [x, w] of doorsOut) for (const e of x ? SIDES : [1]) for (const s of SIDES) A.push([r2(e * x + s * (w + 0.75)), D.z1 + 1.15, 1.1, 2.3, 0, F + 5])
  // the outer wall and what stands out of it
  const runs = (list, from, to) => { let a = from; const out = []; for (const [, u, w] of [...list].sort((p, q) => p[1] - q[1])) { if (u - w > a + 0.05) out.push([a, u - w]); a = max(a, u + w) } if (to > a + 0.05) out.push([a, to]); return out }
  for (const [a, c] of runs(FRONT, D.gate.x, W.x)) both(B, (a + c) / 2, W.z - 0.5, c - a, 1, 0, W.top)
  both(B, (D.gate.half + D.gate.x) / 2, (D.gate.z0 + D.gate.z1) / 2, D.gate.x - D.gate.half, D.gate.z1 - D.gate.z0, 0, D.gate.top); B.push([0, 95.2, 2 * D.gate.x, 6, 4.6, D.gate.top])
  for (const [a, c] of [...runs(SIDE.filter((q) => q[1] > 0), D.side.z, W.z), ...runs(SIDE.filter((q) => q[1] < 0), -70, -D.side.z)]) both(S, W.x - 0.5, (a + c) / 2, 1, c - a, 0, W.top)
  for (const s of SIDES) both(S, 102.1, s * (D.side.z + D.side.half) / 2, 6, D.side.z - D.side.half, 0, 8)
  const hall = (l, put, k, u, w, d) => { if (k === 'room') { put(l, u, d / 2 - 0.5, 2 * w, d + 1, 0, 7); return } for (const e of SIDES) { put(l, u + e * (w - 0.6), w * 0.2 - 0.5, 1.5, w * 0.62 + 1, 0, 7); put(l, u + e * w * 0.66, w * 0.68, w * 0.5, w * 0.34, 0, 7); for (const q of [0.36, 0.73]) put(l, u + e * q * (w - 0.8), -0.5, 0.8, 0.8, 0, 5.2) } put(l, u, w * 0.84, w * 0.9, w * 0.3, 0, 7) }
  for (const [k, u, w, d] of FRONT) hall(B, (l, a, c, ww, dd, y0, y1) => both(l, a, W.z + c, ww, dd, y0, y1), k, u, w, d)
  for (const [k, u, w, d] of SIDE) hall(S, (l, a, c, ww, dd, y0, y1) => both(l, W.x + c, a, dd, ww, y0, y1), k, u, w, d)
  // the back
  const n = 16; for (let i = 0; i < n; i++) { const a = (((i + 0.5) / n) * 2 - 1) * C.a, [x, z] = curvePoint(a, (C.wall + C.out) / 2), [X, Z] = curvePoint(a, C.seat - 1.4), l = (2 * C.a) / n; K.push([x, z, r2(C.out * l), 1.6, 0, 9, r2(a)], [X, Z, r2(C.seat * l), 2.8, 0, C.floor, r2(a)]) }
  for (const a of curveCols) { const [x, z] = curvePoint(a, C.cols); K.push([x, z, 0.8, 0.8, 0, 7]) }
  const H = D.back.hall; both(K, (H[0] + H[1]) / 2, D.back.z0 + 0.5, H[1] - H[0], 1, 0, 8); both(K, 45.2, -79, 5.2, 16.7, 0, 8); both(K, (76.2 + 77.7) / 2, -79, 1.6, 16.7, 0, 8); both(K, 86.2, -79, 7.8, 16.7, 0, 8); both(K, D.round2.x, D.round2.z, 15.4, 15.4, 0, 12); both(K, D.round2.x, D.round2.z, 15.4, 15.4, 0, 12, pi / 4)
  for (const x of wingCols) for (const z of [-72, -83.2]) both(K, x, z, 0.8, 0.8, 0, 6)
  for (const [x, z] of planes) both(g, x, z, 0.8, 0.8, 0, 4); for (const [x, z] of cypresses) both(g, x, z, 1.2, 1.2, 0, 6); for (const [x, z] of basins) { both(g, x, z, 4.4, 4.4, 0, 0.8); both(g, x, z, 6, 2.4, 0, 0.8); both(g, x, z, 2.4, 6, 0, 0.8) }
  for (const [x, z] of bases) both(g, x, z, 1.5, 1.5, 0, 4); for (const [x, z] of lamps) both(g, x, z, 0.5, 0.5, 0, 2.7); for (const [x, z, t] of benches) both(g, x, z, t ? 0.6 : 2.6, t ? 2.6 : 0.6, 0, G + 0.5)
  for (const [a, c, f, h] of lawns) if (h - f < 30) for (const z of [f + 0.5, h - 0.5]) both(g, (a + c) / 2, z, c - a - 0.4, 0.8, 0, G + 0.8)
}
// Every way in. at: [x, z] in the model's axes; wide: clear width; sill: the ground there.
export const ways = [
  { name: 'The great gate', at: [0, D.gate.z1], wide: 4.7, high: 4.5, sill: 0, facing: 'ne', basis: 'known', why: 'the main entrance was in the middle of the north-east side; its form is ours' },
  { name: 'North-west gate', at: [104.9, 0], wide: 4.6, high: 4.6, sill: 0, facing: 'nw', basis: 'likely', why: 'inscriptions stood over four principal gates; which sides they were on is not said' },
  { name: 'South-east gate, from the Viminal', at: [-104.9, 0], wide: 4.6, high: 4.6, sill: 0, facing: 'se', basis: 'likely', why: 'the same on the other side; the old map had its entrance on this one' },
  ...SIDES.map((e) => ({ name: e > 0 ? 'Back way, by the north-west round hall' : 'Back way, by the south-east round hall', at: [e * D.back.way, D.back.z0], wide: 4.6, high: 4.4, sill: 0, facing: 'sw', basis: 'guessed', why: 'the survey draws a passage between the columned hall and the round one; that people came in by it is a guess' })),
]
// What to load, by where the player stands (model axes). Outside 190 m everything is far. Rooms behind the doors come later; the pattern is ready for them.
//   inside, or within 14 m of the front door or the garden door: bath house, pool, cold hall and round room near (they see each other through their doors), no `shut`; the rest of the precinct far.
//     The garden stays near while he is still outside: it lies at his feet. About 50,000 triangles at a door, 40,000 inside
//   else: everything outside near, except the side of the precinct furthest away, and `shut` near
// If a room hasn't arrived, keep `shut` drawn and closed (boxes.shut) until all three are in.
export const inBlock = (x, z) => (abs(x) < D.bx && z > D.z0 && z < D.z1) || (abs(x) < D.hot.x && z > D.hot.z0 && z < 0)
const piece = (n) => n.map((q) => ({ piece: q })), outer = ['block', 'front', 'sides', 'back', 'garden'], rooms = ['pool', 'cold', 'round'], all = (l, v) => Object.fromEntries(l.map((q) => [q, v]))
export function load(x, z) {
  const door = min(hypot(x, z - D.z1), hypot(x - BACKDOOR[0], z - D.z0)), within = inBlock(x, z)
  if (within || door < 14) return { block: 'near', ...all(rooms, 'near'), front: 'far', sides: 'far', back: 'far', garden: within ? 'far' : 'near' }
  return { ...all(outer, 'near'), ...(z > 40 ? { back: 'far' } : z < -30 ? { front: 'far' } : {}), shut: 'near' }
}
export const draw = { change: 190, far: all([...outer, 'shut'], 'far'), waiting: all([...outer, 'shut'], 'near'), load, doors: { shut: 'the front door and the garden door of the bath house, with a plain court behind' } }
const people = [ // [x, z, the way they look, height]
  [1.4, 101, pi, 0], [-2.2, 90, 0.4, G], [2.6, 82, 2.8, G], [-6, 66, 2.6, G], [16, 102.4, -2.4, 0], [-31, 103, 2.6, 0], [30, 76.6, -1.2, G], [-28.4, 79.6, 1.5, G], [58, 92, pi, G + R], [86.6, 60, 0.2, G], [-86, 6, 2, G], [87, -20, 1.2, G], [-44, -28, 0.7, G], [22, -64, 0.6, G], [-26.4, -63, 1.2, G], [62.6, -73.2, -0.6, G + R], [70, -64, -2.2, G], [-80, -66, 0.4, G], [80, -92.6, 0, 0], [4, 64.6, 0.6, G],
  [2.6, 55.6, 2.6, F], [-24, 55, 2.4, F], [27.6, 44, -1.2, F], [-3, 32.6, 0.6, F], [3.4, 15.4, -2.2, F], [-3.2, 9.2, 0.8, F], [14, 16.6, 2.4, F], [2.6, -11.4, -0.7, F], [24.4, -11.4, 2.4, F],
]
const views = [
  { name: 'Eight columns of red granite', at: [-15.2, 13.2], look: [9, 9.4, 12.6], fov: 90 },
  { name: 'The open eye', at: [0, -5.2], look: [0, 11.2, -13], fov: 96 },
  { name: 'A stage of niches over the water', at: [-14, 56.6], look: [7, 6.4, 28.9], fov: 84 },
  { name: 'Water, hall, sky: straight through', at: [0, 34.6], look: [0, 4.6, 0], fov: 74 },
  { name: 'Three roofs over the gate', at: [-11, 121], look: [1, 8.8, 60], fov: 70 },
  { name: 'The way in', at: [2.6, 90.6], look: [-2, 9.6, 44], fov: 80 },
  { name: 'The great curve', at: [-13, -52.6], look: [10, 3.4, -92], fov: 84 },
  { name: 'Under the covered walk', at: [-32.6, -84], look: [6, 4.6, -103], fov: 80 },
  { name: 'The round hall that became a church', at: [72, -57], look: [97, 7, -80], fov: 76 },
  { name: 'The hot side, facing the sun', at: [27, -61], look: [0, 10.4, -30], fov: 78 },
]
const yaw = 2.217, local = ([x, y, z]) => { const c = cos(yaw), s = sin(yaw); return [r2(x * c - z * s), y, r2(x * s + z * c)] } // a direction in the city, in the model's axes
export default {
  r: 118, size: D, ways, draw, boxes,
  place: { x: 573.75, z: -765, yaw, w: 225, d: 215 },
  views: [
    { from: [-0.34, 0.5, 1], aim: [0, 2, 12], fit: 164, wide: 250 }, { from: [0.55, 0.55, -1], aim: [0, 4, -20], fit: 160, wide: 250 }, { from: [-0.1, 0.14, 1], aim: [0, 9, 60], fit: 74, wide: 150 },
    { from: [0.5, 0.24, -1], aim: [48, 6, -72], fit: 80, wide: 150 }, { from: [0, 1, 0.02], aim: [0, 0, 0], fit: 232, wide: 400 },
  ],
  outside: piece([...outer, 'shut']), people, signs: {},
  doors: { front: [[0, 97]], sides: SIDES.map((e) => [e * 104, 0]), back: SIDES.map((e) => [e * D.back.way, D.back.z0]), block: doorsOut.flatMap(([x]) => (x ? SIDES : [1]).map((e) => [e * x, D.z1])) },
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 118, ground: true, put: piece([...outer, ...rooms]), floor: height, people, views,
    entrances: ways.map((w) => ({ name: w.name, at: [w.at[0] * (abs(w.at[1]) < 1 ? 1.005 : 1), w.at[1] + (abs(w.at[1]) < 1 ? 0 : Math.sign(w.at[1]) * 1.2)] })),
    quests: [
      { name: 'Under the open eye', at: [2.7, -10.8], why: 'When it rains, it rains into this basin, and everybody looks up. That is the moment to pass a letter behind their backs.' },
      { name: 'Columns that carry nothing', at: [-8.6, 17.2], why: 'Eight granite giants, and the roof would stand without them. A builder says one is hollow. Which one, and who hides what in it?' },
      { name: 'Clothes nobody watches', at: [28.2, -14.4], why: 'Open niches, a bench, a sleepy keeper. One tunic too many hangs here since yesterday, and there is blood money in its hem.' },
      { name: 'Four rulers over one gate', at: [-3.4, 100.8], why: 'Four gilded men in armour, each with a hand on the next. Two of them already hate each other. Which one paid for the baths?' },
      { name: 'Top row of the great curve', at: [-14.2, -98.6], why: 'From the covered walk you see every wrestler, every bet, and everyone who slips out by the back ways.' },
      { name: 'The reader who never turns a page', at: [59.6, -73.6], why: 'He sits among the scrolls all day and has not unrolled one. He is listening to the room next door.' },
      { name: 'Lead thieves', at: [87.4, -67.4], why: 'A grey sheet is missing from the round roof, and it was heavy. Somebody needed a cart, and carts leave tracks.' },
    ],
    sun: { patch: 'sunlight', shaft: 'shafts', when: ['day'], at: [0, 8], radius: 26 },
    light: { day: { hemiI: 1.42, hemiGround: 0xf0dcc4, lamp: 0.24, sunFrom: local([-86, 142, 65]), fogNear: 150, fogFar: 430 }, dusk: { lamp: 1.1, fogNear: 140, fogFar: 400, sunFrom: local([-160, 40, 60]) }, night: { lamp: 1.2, hemiI: 1.1, fogNear: 140, fogFar: 400, sunFrom: local([90, 130, 70]) } },
  },
}
