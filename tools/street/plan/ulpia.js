// The Basilica Ulpia with Trajan's Column, the two libraries and the northern porch: measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// Plan after R. Meneghini's, drawn at about 0.6 of the real size. Steps, doors, lamps and tables stay the size of people.
// Axes: +z south-east (Trajan's square), -z north-west (the Column, then the Temple of the Deified Trajan), +x north-east (the Quirinal), -x south-west.
export const SCALE = 0.63
const { abs, hypot, sin, cos, max, min, sign, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
export const D = {
  floor: 0.85, step: 0.17, tread: 0.36, // five steps, one floor for hall, court, libraries and porch
  bay: 3.335, r: 0.345, order: 6.7, beam: 1.25, gallery: 8.8, order2: 4.25, beam2: 0.9, top2: 13.95, eave: 15.9, ridge: 18.9, terrace: 9.25,
  nave: { x: 28.35, z0: -9.8, z1: 5.2 }, ring: { x: 33.0, z0: -13.95, z1: 9.35 }, end: 37.7, mid: -2.3, // the inner ring of columns, the outer one, the row before each round end
  back: -17.9, rear: -18.75, front: 13.3, face: 14.1, wall: 37.3, side: 38.1, // inner and outer faces of the walls
  apse: { x: 37.9, r: 12.0, thick: 0.8, eave: 10.7, ridge: 13.9, niche: { half: 1.9, deep: 1.9, high: 6.2 } },
  tower: { x: 42.2, z0: -14.0, z1: 9.4, high: 10.0 }, // the stair rooms at the four corners
  // the front
  edge: 14.95, porchEdge: 17.25, col: 16.5, order0: 6.9, beam0: 1.4, attic: 13.0, r0: 0.36,
  porch: { mid: 6.35, side: [13.6, 19.75], xs: [1.6675, 5.0025], sx: [15.0075, 18.3425] },
  doors: [[10.005, 1.3], [16.675, 1.32], [23.345, 1.3]], doorHigh: 4.6, midHigh: 6.0, midHalf: 5.0,
  ends: [[28.9, 32.3], [33.4, 35.9]], endHigh: 4.8,
  // the last piece of the square's walks, up to its line: middle of the inner wall, face of the outer one; right side, left side
  link: { 1: { cheek: 27.92, back: 37.22 }, '-1': { cheek: 26.68, back: 35.98 }, floor: 0.34, edge: 14.5, line: 18.75 },
  // the Column's court
  court: { x: 7.8, wall: 11.5, cz: -24.6, north: -30.5, zs: [-26.4, -22.8], xs: [1.75, 4.9, 7.8], order: 4.7, r: 0.27, beam: 0.75, door: 9.7, half: 1.4, high: 4.6, back: -34.3, rear: -35.1, gate: 1.7, gateHigh: 5.2 },
  column: { z: -24.6, base: 2.05, die: 1.76, pedestal: 4.4, r: 1.16, top: 1.04, deck: 23.1, all: 26.65 },
  library: { x0: 12.3, x1: 26.3, half: 5.3, open: 3.1, post: 1.6, high: 5.0, podium: 0.51, col: 4.25, edge: 3.9, order: 4.2, beam: 0.7, order2: 3.15, beam2: 0.55, out: 31.25, wall: 9.4, eave: 10.9, ridge: 13.5 },
  gate: { x: 9.6, z1: -45.2, front: -44.4, xs: [1.95, 5.3, 8.65], sides: [-40.2], order: 8.2, r: 0.42, beam: 1.4, ridge: 14.6 },
  exit: { x: 35.35, half: 1.4, high: 4.4, edge: -18.0 },
  lot: { z: -56.25 },
}
const F = D.floor, N = D.nave, G = D.ring, A = D.apse, C = D.court, L = D.library, Q = D.gate, W = D.exit
export const bayX = (i) => (i - 8.5) * D.bay // the 18 columns along the nave
const shortZ = range(4).map((i) => N.z0 + 3 * (i + 1))
export const inner = [...range(18).flatMap((i) => [[bayX(i), N.z0], [bayX(i), N.z1]]), ...SIDES.flatMap((e) => shortZ.map((z) => [e * N.x, z]))] // 44
export const outer = [...[-G.x, ...range(18).map(bayX), G.x].flatMap((x) => [[x, G.z0], [x, G.z1]]), ...SIDES.flatMap((e) => [N.z0, ...shortZ, N.z1].map((z) => [e * G.x, z]))] // 52
export const ends = SIDES.flatMap((e) => [G.z0, N.z0, ...shortZ, N.z1, G.z1].map((z) => [e * D.end, z])) // 8 before each round end
export const facade = [8.3375, 11.6725, 21.6775, 25.0125] // half columns of the front, both sides
export const porchCols = [...SIDES.flatMap((e) => [...D.porch.xs, ...D.porch.sx].map((x) => [e * x, D.col])), [-1.6675, 13.7], [1.6675, 13.7]]
export const courtCols = SIDES.flatMap((e) => [...C.xs.map((x) => [e * x, C.north]), ...C.zs.map((z) => [e * C.x, z])])
export const gateCols = [...SIDES.flatMap((e) => [...Q.xs.map((x) => [e * x, Q.front]), ...Q.sides.map((z) => [e * Q.xs[2], z])])]
export const libCols = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([e, k]) => [e * 11.9, C.cz + k * L.post])
// What stands about: [x, z, width, depth, height above the floor]. In the libraries the same on both sides.
export const things = {
  tribunal: [-47.6, D.mid, 4.6, 6.6, 0.85], clerk: [-43.4, 1.7, 1.5, 0.8, 1.0], benchA: [-41.0, -6.6, 0.55, 3.0, 0.5], benchB: [-41.0, 2.4, 0.55, 3.0, 0.5],
  desk: [45.6, -5.2, 1.0, 2.2, 1.0], altar: [47.6, D.mid, 1.0, 1.0, 1.1], benchC: [41.4, 4.4, 3.0, 0.55, 0.5], benchD: [41.4, -9.0, 3.0, 0.55, 0.5],
  giantA: [-25.6, -7.1, 1.25, 1.25, 4.2], giantB: [-25.6, 2.5, 1.25, 1.25, 4.2], giantC: [25.6, -7.1, 1.25, 1.25, 3.6], giantD: [25.6, 2.5, 1.25, 1.25, 3.6],
  tableA: [-23.3, -16.95, 2.4, 1.0, 1.0], tableB: [-16.7, -16.95, 2.4, 1.0, 1.0], tableC: [16.7, -16.95, 2.4, 1.0, 1.0], tableD: [23.3, -16.95, 2.4, 1.0, 1.0],
}
export const readers = [[16.4, C.cz, 1.1, 2.4, 1.0], [20.8, C.cz, 1.1, 2.4, 1.0]]
export const lampStands = [[-26.9, -2.3], [26.9, -2.3], [-9.9, -8.9], [9.9, -8.9], [-9.9, 4.3], [9.9, 4.3], [-45.4, -9.0], [-45.4, 4.4], [47.4, -8.2], [47.4, 3.6], [-3.5, -20.2], [3.5, -20.2], [-10.7, -33.5], [10.7, -33.5]]
export const seaters = [[-41.0, -7.2, -pi / 2, F + 0.5], [-41.0, 3.0, -pi / 2, F + 0.5]]
const near = (x, z, [a, c], d) => abs(x - a) < d && abs(z - c) < d
const inBox = (x, z, [a, c, w, d], m = 0.3) => abs(x - a) < w / 2 + m && abs(z - c) < d / 2 + m
const blocked = (x, z) => Object.values(things).some((t) => inBox(x, z, t)) || lampStands.some((c) => hypot(x - c[0], z - c[1]) < 0.62)
const down = (d, low = 0) => max(low, d <= 0 ? F : F - D.step * Math.ceil(d / D.tread - 1e-6)) // how high d metres out from the edge of the floor
// Distance out from the floor's edge along the front: the straight part, the three porches.
export const outFront = (x, z) => { const ax = abs(x), box = (a, c, e) => max(a - ax, ax - c, z - e); return min(box(-1, 40, D.edge), box(-1, D.porch.mid, D.porchEdge), box(D.porch.side[0], D.porch.side[1], D.porchEdge)) }
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export const courtLamps = [[-2.75, -21.8], [2.75, -21.8], [-2.75, -27.4], [2.75, -27.4]] // braziers
export const frontStatues = [[-6.7, 14.62], [6.7, 14.62], [-20.35, 14.62], [20.35, 14.62]]
export function height(x, z) {
  if (courtLamps.some((c) => near(x, z, c, 0.62)) || frontStatues.some(([a, c]) => abs(x - a) < 0.72 && abs(z - c) < 0.62) || (x > -45.4 && x < -44.4 && abs(z + 4.9) < 0.8)) return null
  return height2(x, z)
}
function height2(x, z) { return z < D.back + 0.3 ? behind(x, z) : z > D.front - 0.3 ? before(x, z) : hall(x, z) }
function hall(x, z) {
  const ax = abs(x)
  if (blocked(x, z) || ends.some((c) => near(x, z, c, 0.66))) return null
  if (ax > D.wall - 0.3) {
    if (ax < D.apse.x + 0.3) return z > G.z0 && z < G.z1 ? F : null
    return hypot(ax - A.x, z - D.mid) < A.r - 0.4 ? F : null
  }
  return inner.some((c) => near(x, z, c, 0.64)) || outer.some((c) => near(x, z, c, 0.64)) ? null : F
}
function before(x, z) {
  const ax = abs(x), e = x > 0 ? 1 : -1, K = D.link[e]
  if (z > 19.8) return null
  if (z < D.face + 0.3) { // the openings
    if (porchCols.some((c) => near(x, z, c, 0.6))) return null
    return ax < D.midHalf - 0.35 || D.doors.some(([c, h]) => abs(ax - c) < h - 0.28) || D.ends.some(([a, c]) => ax > a + 0.24 && ax < c - 0.24) ? F : null
  }
  if (ax > K.cheek + 0.7) return ax < K.back - 0.3 ? down(z - D.link.edge, D.link.floor) : null
  if (ax > K.cheek - 0.72) return null
  if (porchCols.some((c) => near(x, z, c, 0.68)) || facade.some((c) => near(ax, z, [c, D.face + 0.1], 0.72))) return null
  return down(outFront(x, z))
}
function behind(x, z) {
  const ax = abs(x), k = abs(z - C.cz)
  if (z > D.rear - 0.3) { // doors in the rear wall
    if (abs(ax - C.door) < C.half - 0.28) return F
    return abs(ax - W.x) < W.half - 0.28 ? down(W.edge - z) : null
  }
  if (z < D.lot.z - 2 || ax > 48) return null
  // ---- outside: beside the libraries, behind them, the ground before the porch
  if (abs(ax - W.x) < W.half + 0.1 && z > -19.45) return abs(ax - W.x) < W.half - 0.1 ? down(W.edge - z) : null
  if (ax > L.out + 0.35) return z < D.rear - 0.4 ? 0 : null
  if (z < C.rear + 0.3) {
    if (ax < C.gate - 0.3 && z > C.rear - 0.4) return F
    if (ax < Q.x + 1.6) {
      if (z < Q.z1 - 4 * D.tread) return 0
      if (ax > Q.xs[2] - 0.72 && z > Q.z1 + 0.4) return null
      if (ax > Q.x - (z < Q.z1 + 0.35 ? 0.95 : 0.15)) return null // the blocks with the braziers
      if (gateCols.some((c) => near(x, z, c, 0.76))) return null
      return z < C.rear - 0.35 ? down(Q.z1 - z) : null
    }
    return z < C.rear - 0.4 ? 0 : null
  }
  // ---- the court
  if (z < C.back + 0.35) return ax < C.gate - 0.3 ? F : null
  if (ax < C.wall - 0.3) {
    if (lampStands.some((c) => hypot(x - c[0], z - c[1]) < 0.62) || courtCols.some((c) => near(x, z, c, 0.56))) return null
    if (ax < D.column.base + 0.3 && k < D.column.base + 0.3) return null
    if (z > -19.3 && ax < 8.3) return null
    return F
  }
  // ---- the libraries
  if (ax < L.x0 + 0.3) return k < L.open - 0.3 && !libCols.some((c) => near(x, z, c, 0.54)) ? F : null
  return ax < 23.4 && k < 2.95 && !readers.some((t) => inBox(ax, z, t)) ? F : null
}
// Solid parts: [u, v, width, depth, from, to, turn].
const B = { shell: [], porches: [], column: [], court: [], hall: [], ends: [], 'library-greek': [], 'library-latin': [], shut: [] }
{
  const S = B.shell, P = B.porches, top = F + D.order, cut = (z, w, list, high, rise = 0) => { let from = -D.side; for (const [a, c, h] of [...list, [D.side, D.side, 0]]) { if (a > from) S.push([(from + a) / 2, z, a - from, w, 0, high]); if (h) S.push([(a + c) / 2, z, c - a, w, F + h, high]); from = c } }
  const front = [...D.ends.map(([a, c]) => [a, c, D.endHigh]), ...D.doors.map(([c, h]) => [c - h, c + h, D.doorHigh])]
  cut((D.front + D.face) / 2, 0.8, [...front.map(([a, c, h]) => [-c, -a, h]), [-D.midHalf, D.midHalf, D.midHigh], ...front].sort((a, c) => a[0] - c[0]), D.attic)
  cut((D.back + D.rear) / 2, 0.85, [[-W.x - W.half, -W.x + W.half, W.high], [-C.door - C.half, -C.door + C.half, C.high], [C.door - C.half, C.door + C.half, C.high], [W.x - W.half, W.x + W.half, W.high]], 10)
  for (const e of SIDES) {
    const K = D.link[e], T = D.tower, n = 14
    P.push([e * K.cheek, 16.4, 0.8, 4.7, 0, 12.6], [e * (K.back + 0.45), 16.4, 0.9, 4.7, 0, 11])
    for (const x of facade) P.push([e * x, D.face + 0.2, 0.9, 0.9, F, F + D.order0])
    S.push([e * 37.7, -16.3, 0.8, 4.1, 0, 10], [e * 37.7, 11.6, 0.8, 4.0, 0, 10], [e * 40.2, (D.rear + T.z0) / 2, 4.0, T.z0 - D.rear, 0, T.high], [e * 40.2, (D.face + T.z1) / 2, 4.0, D.face - T.z1, 0, T.high])
    for (let i = 0; i < n; i++) { const a = -pi / 2 + ((i + 0.5) * pi) / n; S.push([e * (A.x + (A.r + 0.4) * cos(a)), D.mid + (A.r + 0.4) * sin(a), (pi * (A.r + 0.4)) / n + 0.2, 0.8, abs(a) < 0.15 ? F + 6.2 : 0, A.eave, e * (pi / 2 - a)]) }
    S.push([e * (A.x + A.r + 2.3), D.mid, 0.8, 5.4, 0, 8.4]); for (const k of SIDES) S.push([e * (A.x + A.r + 1.2), D.mid + k * 2.3, 2.8, 0.8, 0, 8.4])
  }
  B.ends.push([-44.9, D.mid - 2.6, 1.0, 1.4, 0, F + 0.7]) // the two steps of the platform
  for (const [x, z] of porchCols) P.push([x, z, 0.95, 0.95, F, F + D.order0])
  for (const [x, z] of [...inner, ...outer]) B.hall.push([x, z, 0.92, 0.92, F, top])
  for (const [x, z] of ends) B.ends.push([x, z, 0.92, 0.92, F, top])
  for (const [k, [x, z, w, d, h]] of Object.entries(things)) B[abs(x) > 38 ? 'ends' : 'hall'].push([x, z, w, d, F, F + h])
  for (const [x, z] of lampStands) B[z < -19 ? 'court' : abs(x) > 38 ? 'ends' : 'hall'].push([x, z, 0.6, 0.6, F, F + 2.6])
  const q = D.column; B.column.push([0, q.z, 2 * q.base, 2 * q.base, 0, q.pedestal], [0, q.z, 1.7, 2.3, 0, q.deck], [0, q.z, 2.3, 1.7, 0, q.deck])
  const O = B.court
  for (const [x, z] of frontStatues) B.porches.push([x, z, 0.95, 0.75, F, F + 2.9])
  for (const [x, z] of courtCols) O.push([x, z, 0.72, 0.72, F, F + C.order])
  for (const [x, z] of gateCols) O.push([x, z, 1.1, 1.1, F, F + Q.order])
  O.push([0, (Q.z1 + C.rear) / 2, 2 * Q.x, C.rear - Q.z1, F + Q.order, F + Q.order + Q.beam + 1.8]) // the porch's roof: fades when it hides him
  for (const e of SIDES) {
    O.push([e * (C.gate + 15.65) - 0, (C.back + C.rear) / 2, 0, 0, 0, 0].map((v, i) => (i === 0 ? (e * (C.gate + L.out)) / 2 : i === 2 ? L.out - C.gate : i === 3 ? 0.8 : i === 5 ? L.wall : v))) // the north wall
    for (const k of SIDES) O.push([e * 11.9, C.cz + k * (L.open + 1.55), 0.8, 3.1, 0, L.wall]); O.push([e * 11.9, C.cz, 0.8, 2 * L.open, F + L.high, L.wall], [e * 28.8, -26.93, 4.9, 16.35, 0, L.wall])
    O.push([e * 19.6, (C.back + C.cz - L.half) / 2, 15, C.cz - L.half - C.back, 0, L.wall])
    O.push([e * Q.xs[2], (C.rear + Q.front) / 2, 0.3, C.rear - Q.front, 0, F + 1.1], [e * (Q.x - 0.3), -46.0, 0.7, 1.7, 0, F])
    for (const [x, z] of courtLamps) if (x * e > 0) O.push([x, z, 0.95, 0.95, 0, F + 1.4])
    const I = B[e < 0 ? 'library-greek' : 'library-latin']
    for (const k of SIDES) I.push([e * libCols[0][0], C.cz + k * L.post, 0.6, 0.6, F, F + L.high], [e * 19.3, C.cz + k * 4.4, 14, 1.8, 0, 10])
    I.push([e * 25.2, C.cz, 2.3, 8.8, 0, 10], ...readers.map(([x, z, w, d, h]) => [e * x, z, w, d, F, F + h]))
  }
  O.push([0, (C.back + C.rear) / 2, 2 * C.gate, 0.8, F + C.gateHigh, L.wall])
  B.shut.push([0, 13.7, 2 * D.midHalf, 0.5, 0, 7], [0, (C.back + C.rear) / 2, 2 * C.gate, 0.4, 0, 6]); for (const e of SIDES) { for (const [a, c] of [...D.ends, ...D.doors.map(([c, h]) => [c - h, c + h])]) B.shut.push([(e * (a + c)) / 2, 13.7, c - a, 0.4, 0, 5.8]); for (const x of [W.x, C.door]) B.shut.push([e * x, -18.3, 2.8, 0.4, 0, 5.4]); B.shut.push([e * 11.9, C.cz, 0.4, 2 * L.open, 0, 6]) }
}
const outside = ['shell', 'porches', 'column', 'court'].map((piece) => ({ piece })), within = ['hall', 'ends', 'library-greek', 'library-latin'].map((piece) => ({ piece }))
const people = [
  [-2.6, 19.3, 2.9], [8.2, 18.4, -0.6], [9.2, 19.1, -1.9], [3.4, 15.7, 0.3, F], [-17.4, 15.3, 0.2, F],
  [-20.4, 0.8, 1.2, F], [-19.3, -0.2, -1.6, F], [6.4, -4.6, 2.0, F], [7.6, -3.9, -1.2, F], [14.8, 1.2, 0.6, F], [-6.4, 11.5, 1.4, F], [18.6, -11.9, -1.5, F], [-23.3, -15.7, pi, F], [16.4, -15.6, pi, F], [30.6, -1.2, 0.2, F], [-35.2, 5.8, 1.1, F],
  [-47.7, -1.35, 1.57, F + 0.85], [-43.2, -3.9, -1.7, F], [-42.6, -1.0, -1.5, F], [-39.9, -10.1, -0.9, F], [44.4, -5.6, 1.5, F], [43.3, -1.3, 1.4, F], [42.8, 0.4, 1.7, F], [39.7, 6.7, 2.4, F],
  [5.4, -20.7, -2.4, F], [-9.8, -28.4, 1.0, F], [9.4, -30.9, -0.8, F], [9.9, -26.8, -1.5, F], [-14.4, -26.4, 1.5, F], [18.6, -23.2, -2.0, F], [1.2, -38.4, 0.2, F], [-6.2, -49.8, 0.5], [13.4, -41.6, 1.2], [-35.9, -23.0, 2.6]]
export default {
  r: 60, scale: SCALE,
  place: { yaw: pi / 4, w: 107.5, d: 75, about: [0, -18.75] }, // turned by this. The origin is the middle of the basilica's own lot (map: ulpia); the court's lot lies behind it, centre at z -37.5 (map: columncourt)
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold.
  ways: [
    { name: 'From Trajan’s square', at: [0.62, 18.75], wide: 52, high: null, sill: 0, facing: 'se', to: 'trajan', basis: 'known', why: 'seven doors over five steps, three of them under porches; which openings were doors is debated' },
    { name: 'From the square’s south-west walk', at: [-31.5, 18.75], wide: 8.9, high: 7.2, sill: 0.34, facing: 'se', to: 'trajan', basis: 'likely', why: 'the published plan lets both walks run into the side aisles; three more steps up' },
    { name: 'From the square’s north-east walk', at: [32.8, 18.75], wide: 8.9, high: 7.2, sill: 0.34, facing: 'se', to: 'trajan', basis: 'likely', why: 'the same on the other side' },
    { name: 'South-west back door', at: [-W.x, -19.5], wide: 2.8, high: 4.4, sill: 0, facing: 'nw', to: null, basis: 'likely', why: 'marked as a possible door on the published plan; its steps reach 0.7 m past the lot' },
    { name: 'North-east back door', at: [W.x, -19.5], wide: 2.8, high: 4.4, sill: 0, facing: 'nw', to: null, basis: 'likely', why: 'the same on the other side' },
    { name: 'The northern porch', at: [0, D.lot.z], wide: 16, high: null, sill: 0, facing: 'nw', to: null, basis: 'guessed', why: 'the city’s archaeologists draw a monumental entrance here; other scholars doubt it' },
  ],
  views: [{ from: [0.72, 0.62, 1], aim: [0, 5, -14], fit: 104, wide: 150 }, { from: [0.12, 0.3, 1], aim: [0, 8, 0], fit: 62, wide: 112 }, { from: [-0.9, 0.6, -1], aim: [0, 6, -20], fit: 92, wide: 140 }, { from: [0, 1, 0.02], aim: [0, 0, -18], fit: 108, wide: 190 }],
  outside: [...outside, ...within], people,
  boxes: B,
  doors: { shell: [[0, 13.7], ...SIDES.flatMap((e) => [...D.doors.map(([x]) => [e * x, 13.7]), ...D.ends.map(([a, c]) => [(e * (a + c)) / 2, 13.7]), [e * W.x, -18.3], [e * C.door, -18.3]])], court: [[0, -34.7], [-11.9, C.cz], [11.9, C.cz]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: {
    porches: [{ text: 'BASILICA · VLPIA', x: 0, y: 11.35, z: 17.56, w: 8.2, h: 1.15, ink: '#8a5320' },
      ...SIDES.flatMap((e) => [[8.3375, 'LEG · XIII · GEM'], [11.6725, 'LEG · I · MIN'], [21.6775, 'LEG · VII · CLA'], [25.0125, 'LEG · XXX · VLP']].flatMap(([x, text]) => [['LEG', 9.7, 0.6, 0.24], [text.slice(6), 9.42, 0.8, 0.2]].map(([t, y, w, h]) => ({ text: t, x: e * x, y, z: 15.13, w, h, ink: '#8a5320' }))))], // two lines, to stay on the block
    column: [{ text: 'SENATVS·POPVLVSQVE·ROMANVS\nIMP·CAESARI·DIVI·NERVAE·F·NERVAE\nTRAIANO·AVG·GERM·DACICO·PONTIF\nMAXIMO·TRIB·POT·XVII·IMP·VI·COS·VI·P·P\nAD·DECLARANDVM·QVANTAE·ALTITVDINIS\nMONS·ET·LOCVS·TANTIS·OPERIBVS·SIT·EGESTVS', x: 0, y: 3.25, z: D.column.z + D.column.die + 0.1, w: 1.84, h: 0.74, ink: '#9c2b1c' }],
    'library-greek': [{ text: 'ΒΙΒΛΙΑ · ΕΛΛΗΝΙΚΑ', x: -L.x1 + 1.18, y: F + 5.07, z: C.cz, w: 3.0, h: 0.26, yaw: pi / 2, ink: '#8a5320' }],
    'library-latin': [{ text: 'LIBRI · LATINI', x: L.x1 - 1.18, y: F + 5.07, z: C.cz, w: 2.6, h: 0.26, yaw: -pi / 2, ink: '#8a5320' }],
  },
  inside: {
    r: 62, ground: true, put: [...outside, ...within], floor: height, people,
    sun: { patch: 'sunlight', shaft: 'shafts', at: [-19.2, -1.2], radius: 6, when: ['day'] },
    views: [
      { name: 'Out of the sun', at: [0, 10.2], look: [-8.1, 7.0, -8], fov: 88 },
      { name: 'The great nave', at: [23.6, -3.3], look: [-20, 7.6, -1.6], fov: 84 },
      { name: 'Straight up the Column', at: [3.9, -21.2], look: [0.2, 14, -24.2], fov: 92 },
      { name: 'The story begins', at: [-6.6, -21.8], look: [-0.4, 6.6, -24.6], fov: 72 },
      { name: 'The Latin library', at: [13.6, -25.9], look: [26, 5.6, -23.6], fov: 90 },
      { name: 'The hall of Liberty', at: [38.2, 3.4], look: [49, 4.8, -4.4], fov: 90 },
      { name: 'The judge’s end', at: [-38.6, -6.4], look: [-49.5, 4.2, -1.4], fov: 90 },
    ],
    entrances: [{ name: 'Trajan’s square', at: [0.6, 18.9] }, { name: 'South-west walk', at: [-31.5, 18.6] }, { name: 'North-east walk', at: [32.7, 18.6] }, { name: 'South-west back door', at: [-W.x, -20.2] }, { name: 'North-east back door', at: [W.x, -20.2] }, { name: 'Northern porch', at: [0, -55.6] }],
    quests: [
      { name: 'What does Liberty hold?', at: [44.3, -2.4], why: 'A broken piece of the marble plan of Rome has the word LIBERTATIS beside this round end. So we put Liberty here. Look at the rod in her hand, and at the red felt cap on it.' },
      { name: 'Before the judge', at: [-44.2, -3.0], why: 'The basilica was a huge courthouse. Stand where the accused stood, with the magistrate a step above you.' },
      { name: 'The river that watches', at: [-5.2, -24.0], why: 'The story on the Column begins here: the Danube, a bearded giant, rises from his own water to watch the army cross on boats.' },
      { name: 'How high was the hill?', at: [2.6, -20.9], why: 'The inscription says the Column shows how high a hill was dug away. Scholars still argue which hill, and whether it stood here.' },
      { name: 'The emperor’s own war book', at: [18.6, -21.9], why: 'Trajan wrote about his Dacian war. The book is lost but for a few words; the Column may follow it. Perhaps a copy lay in one of these cupboards.' },
      { name: 'Under the bronze roof', at: [0, -2.3], why: 'Pausanias, who had seen all of Greece, thought this forum worth a visit most of all for its roof of bronze.' },
    ],
    light: {
      day: { sunFrom: [-106.8, 142, -14.8], sunAt: [0, 4, -14], sunReach: 62, hemiSky: 0xe2ecff, hemiGround: 0xf6d2a8, hemiI: 1.62, lamp: 0.28, fogNear: 130 },
      dusk: { sunFrom: [-155.6, 40, -70.7], sunAt: [0, 4, -14], sunReach: 62, hemiI: 1.05, lamp: 1.15, fogNear: 130 },
      night: { sunFrom: [14.1, 130, 113.1], sunAt: [0, 4, -14], sunReach: 62, lamp: 1.2, fogNear: 130 },
    },
  },
}
