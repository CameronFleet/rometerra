// The Forum of Augustus: its measures (the model reads them from here too), the shared walls and their doors, where you can walk, what is solid, viewpoints and quest spots.
// Real measures in metres, times one scale. Steps, doors and lamps stay the size of people.
// Axes: +z south-west (the way the temple looks, towards Caesar's forum), -z north-east (the Subura), -x north-west (Trajan), +x south-east (Nerva).
export const SCALE = 0.69
const s = (real) => real * SCALE, { abs, hypot, sqrt, sin, cos, asin, atan2, max, min, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 81.25, d: 86.25, X: 40.625, Z: 43.125, // the lot: the shared walls stand on its edges, half in and half out
  step: 0.17, up: 3, tread: 0.34, floor: 0.51, // three steps up to the porticoes
  // porticoes
  bay: s(3.6), first: -28.55, bays: 29, col: 19.4, edge: 18.8, back: 29.5, wall: 0.9, order: s(9.5), beam: 1.35, attic: 3.65, end: 42.6, headL: -30.6, headR: -30.85, // columns, beams, attic; `back`: face of the rear wall
  // half-round courts: opening from pier line, chord half, depth; the large pair stands in line with the temple's front
  big: { z: -12.43, half: 13.0, deep: 8.6, from: 2, piers: 10, niches: 7 }, small: { z: 29.74, half: 10.75, deep: 7.0, from: 20, piers: 8, niches: 5 },
  upper: 4.4, upperBeam: 1.0, ceiling: 14.45, ridge: 17.6, eave: 15.3, low: 12.3, lowEave: 9.7,
  pass: { z: 11.13, half: 1.6, high: 4.4, down: 38.7 }, // the way to Nerva and to Trajan, between the two courts
  // temple
  pod: s(3.55), side: 12.1, front: -11.1, run: 0.32, steps: 17, stair: 9.35, cheek: -5.9, cols: 8, gap: s(4.5), row: -12.3, height: s(17.76), thick: s(1.77), beams: 2.56,
  cella: 8.15, cellaIn: 7.3, cellaFront: -21.2, cellaDoor: -22.2, door: 3.0, doorHigh: 7.8, chord: -37.0, apse: 5.6, apseDeep: 3.3, inner: 7, innerX: 6.0, innerGap: 2.12, innerFrom: -23.5, room: 10.4,
  altar: { half: 3.0, z0: -8.3, z1: -5.5, h: 2.3 }, fountain: [10.9, -4.95],
  // the great wall: north-east side, crooked because the neighbours stayed
  cliff: 22.8, thickWall: 1.2, hall: { x0: -28.7, x1: -19.5, z: -39.9, columns: [-25.7, -22.5], high: 13.2, base: -37.2 },
  wedgeL: [[-18.6, -32.6], [-11.0, -37.2]], wedgeR: [[2.3, -42.5], [20.8, -31.3]], triple: { half: 0.95, gap: 2.5, spring: 3.3 }, single: { x: 15.3, half: 1.75, spring: 4.2 },
  arch: { x: 15.0, z: -28.9, half: 1.4, pier: 1.3, deep: 2.2, spring: 3.7, high: 7.6 }, house: { x: 31, z: -37.6, w: 17.6, d: 9.4 },
  chariot: { z: 15, w: 7.6, d: 6.1, h: 2.5 }, gate: { x: 13.8, half: 2.4, spring: 4.6 }, caesar: { x: 0, half: 1.9, high: 4.8 }, shared: 14,
}
export const colZ = (i) => D.first + D.bay * i
export const plinths = [7, 14, 21].map((i) => colZ(i) + D.bay / 2) // gilded generals on the steps, between two columns
export const templeCols = [...range(8).map((i) => [(i - 3.5) * D.gap, D.row, 1]), ...[-1, 1].flatMap((e) => range(7).map((i) => [e * 3.5 * D.gap, D.row - (i + 1) * D.gap, 0])), ...[-1, 1].flatMap((e) => [1, 2].map((i) => [e * 2.5 * D.gap, D.row - i * D.gap, 0]))]
// A half-round court as part of a circle: middle [x, z], radius, half its angle.
export const round = ({ z, half, deep }) => { const r = (half * half + deep * deep) / (2 * deep); return { x: D.back + D.wall + deep - r, z, r, a: asin(half / r) } }
export const BIG = round(D.big), SMALL = round(D.small)
// The walls shared with the neighbours: one piece each, 1 m thick, centred on the lot's edge. x, z: the middle of the piece; yaw turns its own +z side; doors [along, half width, height] with the threshold on the ground, 0.
export const walls = {
  caesar: { piece: 'wall-caesar', x: -16.875, z: D.Z, yaw: 0, long: 47.5, doors: [[16.875, D.caesar.half, D.caesar.high]] },
  trajan: { piece: 'wall-trajan', x: -D.X, z: 0, yaw: -pi / 2, long: 86.25, doors: [[D.pass.z, D.pass.half, D.pass.high]] },
  nerva: { piece: 'wall-nerva', x: D.X, z: -4.375, yaw: pi / 2, long: 77.5, doors: [[-(D.pass.z + 4.375), D.pass.half, D.pass.high]] },
}
// Distance from the crooked wall, and its line at x.
const lineAt = ([[x0, z0], [x1, z1]], x) => z0 + ((x - x0) * (z1 - z0)) / (x1 - x0)
const off = (L, x, z) => { const [[x0, z0], [x1, z1]] = L, l = hypot(x1 - x0, z1 - z0); return ((z - z0) * (x1 - x0) - (x - x0) * (z1 - z0)) / l }
const along = (L, x, z) => { const [[x0, z0], [x1, z1]] = L, l = hypot(x1 - x0, z1 - z0); return ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l }
const near = (x, z, a, c, d) => hypot(x - a, z - c) < d
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) {
  const ax = abs(x), P = D.pod
  // ---- outside the lot, and the ways through its edges
  if (z > 42.3) { if (z < 44.65 && abs(abs(x - D.gate.x) - D.gate.half - 0.68) < 0.85) return null; if (z > 43.9) return z < 58 && ax < 60 ? 0 : null; return abs(x - D.gate.x) < D.gate.half - 0.3 || abs(x) < D.caesar.half - 0.3 ? 0 : null }
  if (ax > 39.9) { if (ax > 41.4) return ax < 52 && abs(z) < 58 ? 0 : null; return abs(z - D.pass.z) < D.pass.half - 0.3 ? 0 : null }
  // ---- behind the great wall: the Subura
  const L = off(D.wedgeL, x, z), R = off(D.wedgeR, x, z)
  if (x > -11.7 && x < 2.4 && z < -41.6) return z < -43.5 ? (z > -58 ? 0 : null) : null
  if (x <= -11.7 && x > -18 && L < 0.95) { const t = along(D.wedgeL, x, z) - 4.44; if (L < -0.95) return z > -58 ? 0 : null; return [-1, 0, 1].some((k) => abs(t - k * D.triple.gap) < D.triple.half - 0.25) ? 0 : null }
  if (x > 2.3 && x < 21.6 && R < 0.95) { if (x > 21.4 && z > -43) return null; const t = along(D.wedgeR, x, z) - along(D.wedgeR, D.single.x, lineAt(D.wedgeR, D.single.x)); if (R < -0.95) return z > -58 ? 0 : null; return abs(t) < D.single.half - 0.3 ? 0 : null }
  if (z < -43.5) return z > -58 ? 0 : null
  if (x >= 21.4 && z < -31) return null
  // ---- the temple
  const zs = D.front + D.run * (D.steps - 1)
  if (ax < D.side + 0.05 && z < D.front + 0.001) {
    if (ax > D.side - 0.35) return null
    if (templeCols.some(([a, c]) => near(x, z, a, c, 0.98))) return null
    if (z > D.cellaFront + 0.35) return P
    if (ax > D.cella + 0.3) return z > -35.05 ? P : null
    if (z > D.cellaDoor - 0.35) return ax < D.door - 0.35 ? P : null
    if (ax > 5.2) return null
    if (ax > D.door - 0.45 && z > D.cellaDoor - 3.2) return null // the open leaves
    if (z > -35.0) return P
    const k = min(4, Math.floor((-35.0 - z) / 0.34) + 1)
    return z > -37.0 && ax < 4.6 ? P + k * D.step : null
  }
  if (ax < D.side + 0.35 && z < D.front + 0.4 && ax > D.stair) return ax > D.side ? null : P
  if (ax < D.side + 0.35 && z < zs + 0.4 && z > D.front) {
    if (near(ax, z, D.fountain[0], D.cheek - 0.95, 1.05)) return null // the brazier
    if (ax > D.stair + 0.35) return z < D.cheek - 0.35 && ax < D.side - 0.35 ? P : z < D.cheek + 2.2 ? null : 0
    if (ax > D.stair - 0.3) return z < D.cheek + 0.3 ? null : 0
    if (ax < D.altar.half + 0.35 && z > D.altar.z0 - 0.35) return null
    return max(0, P * (1 - (Math.floor((z - D.front) / D.run) + 1) / D.steps))
  }
  if (abs(ax - D.fountain[0]) < 1.35 && z > D.cheek - 0.4 && z < D.fountain[1] + 1.35) return null
  if (ax < D.altar.half + 0.3 && z < D.altar.z1 + 0.3 && z > D.front) return null
  // ---- the square
  const e0 = D.edge - (D.up - 1) * D.tread
  if (ax < e0) {
    if (ax < D.chariot.w / 2 + 0.4 && abs(z - D.chariot.z) < D.chariot.d / 2 + 0.4) return null
    if (abs(z - D.arch.z) < D.arch.deep / 2 + 0.35 && ax > D.side && abs(ax - D.arch.x) > D.arch.half - 0.3) return null
    if (plinths.some((c) => near(ax, z, 17.75, c, 0.95))) return null
    if (z < -30 && ax > 17.3) return null
    return 0
  }
  if (plinths.some((c) => near(ax, z, 17.75, c, 0.95))) return null
  if (abs(z - D.arch.z) < D.arch.deep / 2 + 0.35 && ax < 18.4) return null
  const head = x < 0 ? D.headL : D.headR
  if (z < head + (x < 0 ? 0 : 0.35)) { // the hall of the giant statue
    if (x > 0 || x < D.hall.x0 + 0.3 || x > D.hall.x1 - 0.3 || z < D.hall.base + 0.45) return null
    return D.hall.columns.every((c) => !near(x, z, c, D.headL - 0.35, 0.72)) ? D.floor : null
  }
  if (ax < D.edge) return z < colZ(0) - 1 ? null : D.step * (Math.floor((ax - e0) / D.tread) + 1)
  if (ax < D.back - 0.3) {
    if (ax < D.col + 0.8 && range(D.bays).some((i) => near(ax, z, D.col, colZ(i), 0.66))) return null
    return z < 42.2 ? D.floor : null
  }
  // ---- between the piers, the half-round courts, the passages
  for (const [C, q] of [[BIG, D.big], [SMALL, D.small]]) {
    if (abs(z - C.z) > q.half) continue
    if (ax < D.back + D.wall + 0.35) return range(q.piers + 1).some((i) => abs(z - colZ(q.from + i) + D.bay / 2) < D.bay / 2 - 0.72) ? D.floor : null
    if (hypot(ax - C.x, z - C.z) > C.r - 0.75) return null
    if (q === D.small) return x < 0 ? (ax > 33.4 && abs(z - C.z) < 3.3 ? null : [-1, 1].some((k) => abs(z - C.z - k * 5.6) < 1.5 && ax > 31.6 && ax < 34.6) ? null : D.floor) : near(ax, z, 33.6, C.z, 2.1) ? null : D.floor
    return near(ax, z, C.x + C.r, C.z, 2.2) ? null : D.floor
  }
  if (abs(z - D.pass.z) < D.pass.half - 0.3) return ax < D.pass.down ? D.floor : max(0, D.floor - D.step * (Math.floor((ax - D.pass.down) / D.tread) + 1))
  return null
}
// Solid parts: [u, v, width, depth, from, to, turn].
const boxes = { temple: [], court: [], cliff: [], halls: [], ...Object.fromEntries(Object.values(walls).map((w) => [w.piece, []])) }
const T = boxes.temple, C = boxes.court, K = boxes.cliff, H = boxes.halls
for (const [x, z] of templeCols) T.push([x, z, 1.5, 1.5, D.pod, D.pod + D.height])
for (const e of [-1, 1]) {
  T.push([e * (D.cella + D.cellaIn) / 2, (D.cellaFront - (e > 0 ? 38 : 40.5)) / 2, 0.85, (e > 0 ? 38 : 40.5) + D.cellaFront, D.pod, 16.2], [e * 10.1, -35.6, 4.1, 0.3, D.pod, 16.2], [e * (D.door + D.cella) / 2, (D.cellaFront + D.cellaDoor) / 2, D.cella - D.door, 1, D.pod, 16.2])
  T.push([e * (D.stair + D.side) / 2, (D.front + D.cheek) / 2, D.side - D.stair, D.cheek - D.front, 0, D.pod], [e * D.fountain[0], D.fountain[1], 2.1, 2, 0, 0.9], [e * D.fountain[0], D.cheek - 0.95, 1.4, 1.4, D.pod, D.pod + 2.2])
  for (const i of range(D.bays)) C.push([e * D.col, colZ(i), 0.9, 0.9, D.floor, D.floor + D.order])
  for (const c of plinths) C.push([e * 17.75, c, 1.1, 1.1, 0, 4])
  for (const k of [-1, 1]) C.push([e * D.arch.x + k * (D.arch.half + D.arch.pier / 2), D.arch.z, D.arch.pier, D.arch.deep, 0, D.arch.high])
  for (const q of [D.big, D.small]) { for (const i of range(q.piers)) H.push([e * (D.back + D.wall / 2), colZ(q.from + i), 1.3, 0.9, D.floor, 9]) ; const c = round(q); for (const i of range(10)) { const a = -c.a + ((i + 0.5) * 2 * c.a) / 10; H.push([e * (c.x + (c.r + 0.4) * cos(a)), c.z + (c.r + 0.4) * sin(a), (2 * c.r * c.a) / 10 + 0.2, 0.8, 0, q === D.big ? D.eave : 9, e * (pi / 2 - a)]) } }
  for (const [a, c] of [[-31, -25.6], [0.8, D.pass.z - D.pass.half], [D.pass.z + D.pass.half, 18.9], [40.6, 42.6]]) H.push([e * (D.back + D.wall / 2), (a + c) / 2, D.wall, c - a, 0, D.low])
  for (const k of [-1, 1]) H.push([e * 35.2, D.pass.z + k * (D.pass.half + 0.5), 9.7, 1, 0, 9])
}
T.push([0, (D.front - 35.6) / 2, 2 * D.side, 35.6 + D.front, 0, D.pod - 0.05], [-4.1, -38.8, 12.6, 6.4, 0, D.pod - 0.05], [0, (D.altar.z0 + D.altar.z1) / 2, 2 * D.altar.half, D.altar.z1 - D.altar.z0, 0, D.altar.h])
C.push([0, D.chariot.z, D.chariot.w, D.chariot.d, 0, 6])
{ const g = D.gate, x0 = 6.875, x1 = 40.1; C.push([(x0 + g.x - g.half) / 2, D.Z, g.x - g.half - x0, 1, 0, D.shared], [(x1 + g.x + g.half) / 2, D.Z, x1 - g.x - g.half, 1, 0, D.shared]); for (const e of [-1, 1]) C.push([g.x + e * (g.half + 0.68), D.Z + 0.68, 0.95, 0.65, 0, 8]) }
for (const w of Object.values(walls)) { let u = -w.long / 2; for (const [c, h] of [...w.doors, [w.long / 2, 0]]) { const a = u, z = c - h; boxes[w.piece].push([(a + z) / 2, 0, z - a, 1, 0, D.shared]); u = c + h } }
const run = (x0, z0, x1, z1, y = D.cliff) => { const l = hypot(x1 - x0, z1 - z0); if (l > 0.05) K.push([(x0 + x1) / 2, (z0 + z1) / 2, l, D.thickWall, 0, y, -atan2(z1 - z0, x1 - x0)]) }
const part = ([[x0, z0], [x1, z1]], a, c) => { const l = hypot(x1 - x0, z1 - z0); run(x0 + ((x1 - x0) * a) / l, z0 + ((z1 - z0) * a) / l, x0 + ((x1 - x0) * c) / l, z0 + ((z1 - z0) * c) / l) }
{
  const t = D.triple, m = 4.44; let u = 0
  for (const k of [-1, 0, 1, 2]) { const a = k > 1 ? 8.88 : m + k * t.gap - t.half; part(D.wedgeL, u, a); u = a + 2 * t.half }
  const c = along(D.wedgeR, D.single.x, lineAt(D.wedgeR, D.single.x)); part(D.wedgeR, 0, c - D.single.half); part(D.wedgeR, c + D.single.half, 21.63)
  run(-29.4, -40.6, -18.6, -40.6); run(-18.8, -41, -18.8, -32); run(-29.3, -41, -29.3, -30.6); run(-11, -42.5, 2.3, -42.5); run(-11, -42.8, -11, -37); run(20.8, -31.4, 30.4, -31.4); run(30.4, -31.4, 40.1, -28, 14)
  K.push([-34.9, -35, 10.4, 15.6, 0, 9], [D.house.x, D.house.z, D.house.w, D.house.d, 0, 7.5], [-24.1, -38.5, 3.6, 2.6, 0, 11])
}
const outside = [{ piece: 'temple' }, { piece: 'court' }, { piece: 'cliff' }, ...Object.values(walls).map(({ piece, x, z, yaw }) => ({ piece, x, z, yaw })), { piece: 'halls' }, { piece: 'colossus' }, { piece: 'cella' }]
const F = D.floor
const people = [[-3, -2, 0.4], [-1.6, -1.2, -2.6], [5.6, 8, 2.8], [-9.5, 20, 1.2], [-8.2, 21, -2.2], [12.5, 37, 0.2], [-15.6, -8, -1.4], [-24, -3, -0.6, F], [-23, -1.6, 2.4, F], [24, 9, 1.2, F], [25.4, 9.6, -1.8, F], [5.4, -9.9, 0.2, 2.02], [-6.4, -16, 0.6, D.pod], [15.4, -24, 0.4], [10, 24, -0.8]]
export default {
  r: 58, scale: SCALE,
  // How to set the model in the city: turned by this about the lot's middle (the plan's own 86.25 x 81.25 has its width along the north-east axis; here that is the depth).
  place: { yaw: -pi / 4, w: D.w, d: D.d },
  walls,
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold. was: where the first inner layout had it.
  ways: [
    { name: 'From Caesar’s forum', at: [0, 43.125], wide: 3.8, high: 4.8, sill: 0, facing: 'sw', to: 'caesar', basis: 'likely', was: [-1.5, 43.1], why: 'on the temple’s axis' },
    { name: 'From the city, by the Argiletum', at: [13.8, 43.125], wide: 4.8, high: 7, sill: 0, facing: 'sw', to: null, basis: 'guessed', was: [13.8, 43.1] },
    { name: 'From Trajan’s forum', at: [-40.625, 11.13], wide: 3.2, high: 4.4, sill: 0, facing: 'nw', to: 'trajan', basis: 'likely', was: [-40.6, -21.6], why: 'the old place falls in the half-round court; the published plan has the door here, between the two courts' },
    { name: 'From Nerva’s forum', at: [40.625, 11.13], wide: 3.2, high: 4.4, sill: 0, facing: 'se', to: 'nerva', basis: 'likely', was: null, why: 'on the published plan, between the two courts' },
    { name: 'The triple arch to the Subura', at: [-14.8, -34.9], wide: 5.7, high: 4.25, sill: 0, facing: 'ne', to: null, basis: 'known', was: [-13.8, -43.1], why: 'the wall is crooked: the lot’s edge is reached at [-15, -43]' },
    { name: 'The single arch to the Subura', at: [15.3, -34.6], wide: 3.5, high: 5.95, sill: 0, facing: 'ne', to: null, basis: 'known', was: [13.8, -43.1], why: 'the same; the lot’s edge at [14, -43]' },
  ],
  views: [{ from: [0.62, 0.62, 1], aim: [0, 5, 0], fit: 84, wide: 128 }, { from: [-0.12, 0.42, 1], aim: [0, 6, -2], fit: 46, wide: 90 }, { from: [0.55, 0.42, -1], aim: [2, 8, -14], fit: 74, wide: 112 }, { from: [0, 1, 0.02], aim: [0, 0, 0], fit: 96, wide: 170 }],
  outside, people,
  boxes, doors: { temple: [[0, D.cellaFront]], court: [[D.gate.x, D.Z]], 'wall-caesar': [[16.875, 0]], 'wall-trajan': [[D.pass.z, 0]], 'wall-nerva': [[-(D.pass.z + 4.375), 0]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: {
    temple: [{ text: 'IMP · CAESAR · AVGVSTVS · MARTI · VLTORI', x: 0, y: D.pod + D.height + 1.3, z: D.row + 0.74, w: 19.5, h: 0.8, ink: '#7a4a1c' }],
    court: [{ text: 'PATRI · PATRIAE', x: 0, y: 1.42, z: D.chariot.z + D.chariot.d / 2 - 0.32, w: 4.6, h: 0.72, ink: '#8a5320' }],
  },
  inside: {
    r: 56, ground: true, put: outside, floor: height, people,
    views: [
      { name: 'Coming in from Caesar’s forum', at: [2, 40.4], look: [-1.5, 9.5, -12], fov: 78 },
      { name: 'Under the maidens and shields', at: [-11.5, -1], look: [-23, 7.2, 13], fov: 78 },
      { name: 'The court of Aeneas', at: [-31.2, -5], look: [-38.4, 5.6, -13.6], fov: 92 },
      { name: 'The giant in his hall', at: [-24.2, -28.4], look: [-24.1, 7.2, -39], fov: 88 },
      { name: 'Before Mars, Venus and Caesar', at: [0.6, -24.4], look: [0, 6.6, -38], fov: 86 },
      { name: 'From the temple steps', at: [-6.2, -11.9], look: [6, 3.6, 30], fov: 84 },
    ],
    entrances: [{ name: 'Caesar’s forum', at: [0, 43] }, { name: 'The city gate', at: [13.8, 43] }, { name: 'Trajan’s forum', at: [-40.5, 11] }, { name: 'Nerva’s forum', at: [40.5, 11] }, { name: 'Triple arch, Subura', at: [-15, -43] }, { name: 'Single arch, Subura', at: [14.5, -43] }],
    quests: [
      { name: 'Aeneas in his niche', at: [-35, -12.5], why: 'Each statue has a name and a list of deeds under it: a riddle to read, or a line somebody has scratched out.' },
      { name: 'The foot of the giant', at: [-24, -35.8], why: 'A quiet, dark room at the end of the long walk, with a blue curtain painted behind the statue: a place to hide something, or to meet. On the side walls hang two pictures of Alexander by Apelles; Claudius had his face cut out and Augustus’s put in.' },
      { name: 'Before the lost standards', at: [0, -36], why: 'The eagles taken by the Parthians were kept here with Caesar’s sword. A thief once stole the helmet of Mars.' },
      { name: 'The praetor’s court', at: [-31.6, 29.7], why: 'The forum was built for the overflow of lawsuits: Cicero’s kind of room, with a judge, benches and a crowd that listens in.' },
      { name: 'Under the single arch', at: [15.2, -36.4], why: 'One step from white marble to the Subura. The neighbour whose house still leans on the wall sees everyone who comes and goes.' },
      { name: 'The altar on the temple steps', at: [0, -4.6], why: 'Boys put on their first toga here, and governors left for their provinces from these steps.' },
    ],
    light: { day: { sunFrom: [-14.8, 142, 106.8], hemiI: 1.42, lamp: 0.22, fogNear: 110 }, dusk: { lamp: 1.1, fogNear: 110 } },
  },
}
