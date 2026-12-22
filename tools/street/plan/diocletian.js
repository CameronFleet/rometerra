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
// ---- what the curve is at a point: how far from its middle, and the angle from the back
export const curveAt = (x, z) => [hypot(x, z - D.curve.z), atan2(x, D.curve.z - z)]
export const curvePoint = (a, r) => [r2(r * sin(a)), r2(D.curve.z - r * cos(a))]
export const curveCols = range(29).map((i) => ((i - 14) * D.curve.a * 0.985) / 14)
const wingCols = range(7).map((i) => r2(D.back.hall[0] + 2.2 + i * 4.1))
export const hallCols = wingCols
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
    if (watchers.some(([q, k]) => abs(q - a) * r < 0.95 && abs(d - (k - 0.6) * C.t) < 1.3)) return null
    if (d <= 0) return garden(x, z)
    if (abs(a) > C.a - 0.03 || r > C.wall - 0.75) return null
    if (d < C.rows * C.t - 0.01) return G + C.h * (fl(d / C.t) + 1)
    return curveCols.some((q) => abs(q - a) * r < 0.62 && abs(r - C.cols) < 0.62) ? null : C.floor
  }
  if (z < C.z && r < C.out + 0.9 && ax < 42.6) return null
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
  if (ax < D.bx + 0.35 && z < D.z1 + 0.35 && z > D.z0 - 0.35) return z > D.z1 - 0.1 || z < D.z0 + 0.1 ? blockSteps(x, z) ?? null : null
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
  if (players.some(([a, c]) => hypot(x - a, z - c) < 1.1)) return null
  if (lawns.some(([a, c, f, g]) => ax > a - 0.3 && ax < c + 0.3 && ((abs(z - f - 0.5) < 0.75) || (abs(z - g + 0.5) < 0.75)) && g - f < 30)) return null // the hedges along the long lawns' ends
  return G
}
// ---------------------------------------------------------------- solid parts: [u, v, width, depth, from, to, turn]
export const boxes = { block: [], front: [], sides: [], back: [], garden: [], shut: [] }
{
  const both = (l, x, z, w, d, y0, y1, t) => { for (const e of SIDES) l.push([e * x, z, w, d, y0, y1, ...(t ? [e * t] : [])].map(r2)) }
  const A = boxes.block, B = boxes.front, S = boxes.sides, K = boxes.back, g = boxes.garden, W = D.wall, C = D.curve
  // the bath house: its outer walls between the doors, the masses inside
  for (const [a, c] of [[1.8, 34.5], [37.5, 52], [55, 71]]) both(A, (a + c) / 2, D.z1 - 0.5, c - a, 1, 0, D.court)
  both(A, D.bx - 0.5, 17.2, 1, 84.3, 0, D.high); both(A, (19.8 + 23.9) / 2, D.z0 + 0.5, 4.1, 1, 0, 12); both(A, (26.9 + 71) / 2, D.z0 + 0.5, 44.1, 1, 0, 12); A.push([0, -34, 39.6, 19, 0, 16]); both(A, 20.6, -30, 5.6, 8, 0, 11); both(A, 72, 9.5, 5.4, 7.4, 0, 9)
  both(A, 52.5, 46.5, 36, 24, 0, 11.4); both(A, 29.7, 12.5, 22.6, 31, 9, 15); A.push([0, 13, 37, 17.2, 10, 24]); both(A, 45, -17, 52, 15, 6, 13)
  boxes.shut.push([0, D.z1 - 0.4, 3.6, 0.5, 0, F + 5]); for (const x of [36, 53.5]) both(boxes.shut, x, D.z1 - 0.4, 3, 0.5, 0, F + 4.4); both(boxes.shut, BACKDOOR[0], D.z0 + 0.4, 3, 0.5, 0, F + 4.2)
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
  for (const [x, z] of players) g.push([x, z, 0.8, 0.8, 0, G + 2])
}
// Every way in. at: [x, z] in the model's axes; wide: clear width; sill: the ground there.
export const ways = [
  { name: 'The great gate', at: [0, D.gate.z1], wide: 4.7, high: 4.5, sill: 0, facing: 'ne', basis: 'known', why: 'the main entrance was in the middle of the north-east side; its form is ours' },
  { name: 'North-west gate', at: [104.9, 0], wide: 4.6, high: 4.6, sill: 0, facing: 'nw', basis: 'likely', why: 'inscriptions stood over four principal gates; which sides they were on is not said' },
  { name: 'South-east gate, from the Viminal', at: [-104.9, 0], wide: 4.6, high: 4.6, sill: 0, facing: 'se', basis: 'likely', why: 'the same on the other side; the old map had its entrance on this one' },
  ...SIDES.map((e) => ({ name: e > 0 ? 'Back way, by the north-west round hall' : 'Back way, by the south-east round hall', at: [e * D.back.way, D.back.z0], wide: 4.6, high: 4.4, sill: 0, facing: 'sw', basis: 'guessed', why: 'the survey draws a passage between the columned hall and the round one; that people came in by it is a guess' })),
]
// What to load, by where the player stands (model axes). Outside 190 m everything is far. Rooms behind the doors come later; the pattern is ready for them.
//   within 14 m of a door of the bath house: bath house near, everything else far, so that rooms can be added there
//   else: everything near, except the side of the precinct furthest away
export const inBlock = (x, z) => (abs(x) < D.bx && z > D.z0 && z < D.z1) || (abs(x) < D.hot.x && z > D.hot.z0 && z < 0)
const piece = (n) => n.map((q) => ({ piece: q })), outer = ['block', 'front', 'sides', 'back', 'garden'], all = (l, v) => Object.fromEntries(l.map((q) => [q, v]))
export function load(x, z) {
  const door = min(...doorsOut.map(([a]) => hypot(abs(x) - a, z - D.z1)))
  if (inBlock(x, z) || door < 14) return { block: 'near', front: 'far', sides: 'far', back: 'far', garden: 'far', shut: 'near' }
  return { ...all(outer, 'near'), ...(z > 40 ? { back: 'far' } : z < -30 ? { front: 'far' } : {}), shut: 'near' }
}
export const draw = { change: 190, far: all([...outer, 'shut'], 'far'), waiting: all([...outer, 'shut'], 'near'), load, doors: { shut: 'the five front doors and two garden doors of the bath house, and the pool behind its wall' } }
const people = [ // [x, z, the way they look, height]
  [1.4, 101, pi, 0], [-2.2, 90, 0.4, G], [2.6, 82, 2.8, G], [-6, 66, 2.6, G], [16, 102.4, -2.4, 0], [-31, 103, 2.6, 0], [30, 76.6, -1.2, G], [-28.4, 79.6, 1.5, G], [58, 92, pi, G + R], [86.6, 60, 0.2, G], [-86, 6, 2, G], [87, -20, 1.2, G], [-44, -28, 0.7, G], [22, -64, 0.6, G], [-26.4, -63, 1.2, G], [62.6, -73.2, -0.6, G + R], [70, -64, -2.2, G], [-80, -66, 0.4, G], [80, -92.6, 0, 0], [4, 64.6, 0.6, G],
]
const views = [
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
    r: 118, ground: true, put: piece([...outer, 'shut']), floor: height, people, views,
    entrances: ways.map((w) => ({ name: w.name, at: [w.at[0] * (abs(w.at[1]) < 1 ? 1.005 : 1), w.at[1] + (abs(w.at[1]) < 1 ? 0 : Math.sign(w.at[1]) * 1.2)] })),
    quests: [
      { name: 'Four rulers over one gate', at: [-3.4, 100.8], why: 'Four gilded men in armour, each with a hand on the next. Two of them already hate each other. Which one paid for the baths?' },
      { name: 'Top row of the great curve', at: [-14.2, -98.6], why: 'From the covered walk you see every wrestler, every bet, and everyone who slips out by the back ways.' },
      { name: 'The reader who never turns a page', at: [59.6, -73.6], why: 'He sits among the scrolls all day and has not unrolled one. He is listening to the room next door.' },
      { name: 'Lead thieves', at: [87.4, -67.4], why: 'A grey sheet is missing from the round roof, and it was heavy. Somebody needed a cart, and carts leave tracks.' },
    ],
    light: { day: { sunFrom: local([-86, 142, 65]), fogNear: 150, fogFar: 430 }, dusk: { lamp: 1.1, fogNear: 140, fogFar: 400, sunFrom: local([-160, 40, 60]) }, night: { lamp: 1.2, hemiI: 1.1, fogNear: 140, fogFar: 400, sunFrom: local([90, 130, 70]) } },
  },
}
