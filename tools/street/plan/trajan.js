// The Forum of Trajan, without its basilica: measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// Real measures in metres, times SCALE along the ground and TALL upwards (the scale of Augustus's forum next door, so that the storeys fit). Steps, doors and lamps stay the size of people.
// Axes: -z north-west (the front of the Basilica Ulpia), +z south-east (Augustus), -x south-west (Caesar), +x north-east (the Quirinal).
export const SCALE = 0.62, TALL = 0.69
const s = (real) => real * SCALE, t = (real) => real * TALL, { abs, hypot, sin, cos, atan2, max, min, sign, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 116.25, d: 93.75, X: 58.125, Z: 46.875, // the lot
  step: 0.17, tread: 0.34, floor: 0.34, rise: 0.34 / 3, go: 0.19, kerb: 26.41, // three low yellow steps up to the walks and the great wall: their height, depth, and where the lowest one stands; `step`: at the doors
  // the walks: 88 m between their columns, 118 m between their rear walls
  col: 27.3, edge: 26.79, back: 36.6, wall: 0.9, bay: 2.84, first: -42.1, bays: 21, order: t(10), beam: t(2.2), attic: 3.9, end: 23.2, cheek: 15.75, // columns, beam and attic; `end`: face of the south-east end wall; `cheek`: where the columns stop and a wall begins
  side: { z: -44.8, half: 1.6, high: 4.4 }, tail: [29.9, 34.3], tailHalf: 1.3, // the side doors next to the basilica; the two doors in each end wall
  // half-round courts: middle, radius, the bays they open on; the niche at the back
  round: { x: 37.5, z: -12.28, r: 12.9, from: 6, bays: 9, half: 12.78 }, niche: { half: 2.6, deep: 2.6, high: 7.2 }, foot: 0.45, upper: 3.9, upperBeam: 0.9, eave: 14.4, ridge: 18.4, low: 11.2, lowEave: 9.5,
  tower: { x: 39.2, off: 15.4, w: 3.0, h: 13.2 }, // stair turrets at the shoulders
  // the bent wall: corners of its face, the columns in front of it
  mid: 12.3, face: 25.9, thick: 0.8, bend: 0.4017, out: 2.6, strip: 3.55, gate: { half: 1.9, high: 5.4 }, order2: t(14.8), beam2: 2.0, r2: t(0.72), wingTop: 14.9, midTop: 17.0,
  hall: 6.2, high: 9.2, hallDoor: { x: 6.8, half: 1.6, high: 4.4 }, hallSide: { z: 25.35, half: 1.25 },
  // the entrance court
  court: { x: 9.2, z0: 33.7, z1: 46.25, cx: 4.8, cz: 36.55, gap: 3.05, order: 4.5, beam: 1.0, high: 8.2 },
  way: { x0: -28.6, x1: -10.0, z0: 41.2, z1: 46.25, high: 5.3, at: 44.0, half: 1.6 }, // the passage from Augustus's door
  augustus: { x: -26.13, half: 1.6, high: 4.4 }, caesar: { z: 21.5, half: 1.6, high: 4.4 },
  rider: { z: 2.2, w: 3.0, d: 5.8, h: 2.9 }, yard: 11.2, terrace: { x0: 28.6, x1: 46, z0: 24.85, z1: 46.4, h: 10.6 }, shared: 14,
  booths: { z0: -41.2, z1: -28.6, out: 3.1 },
}
export const colZ = (i) => D.first + D.bay * i
// Distance in front of the bent wall's face (behind it: below 0). Its middle lies deeper than its ends.
const N = [-sin(D.bend), -cos(D.bend)]
export const before = (x, z) => min(D.face - z, (abs(x) - D.mid) * N[0] + (z - D.face) * N[1])
// A corner of a line `d` metres in front of that face, and a point on its right-hand wing, `u` from the corner.
export const bendAt = (d) => [D.mid - d * Math.tan(D.bend / 2), D.face - d]
export const wing = (u, d) => { const [x, z] = bendAt(d); return [x + u * cos(D.bend), z - u * sin(D.bend)] }
export const midCols = [2.15, 4.5, 6.85, 9.2], wingCols = [1.0, 5.53, 10.06, 14.59]
export const giants = [...midCols.flatMap((x) => [[-x, D.face - D.out], [x, D.face - D.out]]), ...wingCols.flatMap((u) => { const [x, z] = wing(u, D.out); return [[-x, z], [x, z]] })]
export const honours = [6, 13].map((i) => colZ(i) + D.bay / 2) // gilded men on plinths beside the steps
const C = D.court
export const courtCols = [...[-1.6, 1.6].map((x) => [x, C.cz]), ...[-1, 1].flatMap((e) => range(4).map((i) => [e * C.cx, C.cz + i * C.gap]))]
export const fires = [[-2.7, -2.1], [2.7, -2.1], [-2.7, 6.5], [2.7, 6.5]] // braziers round the rider
export const drum = [-53.6, 16.4, 2.0, 1.5] // a half-cut column drum near Caesar's door
export const blocks = [[-52, 37.5, 3.4, 2.2], [-47.4, 41.6, 2.4, 3.4], [-36.2, 31.2, 4.6, 2.2]] // stone in the masons' yard: x, z, width, depth
// The walls the neighbours have drawn, as they lie here.
export const walls = {
  augustus: { of: 'augustus', piece: 'wall-trajan', x: -15, z: D.Z, yaw: pi, long: 86.25 },
  caesar: { of: 'caesar', piece: 'wall-trajan', x: -D.X, z: 28.75, yaw: pi / 2, long: 36.25 },
}
const near = (x, z, a, c, d) => hypot(x - a, z - c) < d
const inBox = (x, z, a, c, w, d, m = 0.35) => abs(x - a) < w / 2 + m && abs(z - c) < d / 2 + m
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) {
  const ax = abs(x), F = D.floor, R = D.round, W = D.way
  if (z > 46.0) return abs(x - D.augustus.x) < D.augustus.half - 0.3 && z < 50 ? 0 : null
  // ---- outside, on both flanks
  if (ax > D.back + D.wall + 0.02) {
    if (abs(z - D.side.z) < D.side.half - 0.3 && ax < 38.2) return D.step
    if (abs(z - R.z) < R.half && hypot(ax - R.x, z - R.z) < R.r) return inside(x, z)
    if (ax < D.back + D.wall + 0.4 && z < D.end) return null // along the rear wall
    if (ax > 40.5 && ax > 70) return null
    if (x < 0 && z > D.yard - 0.85) { // the masons' yard
      if (z < D.yard + 0.85) return null
      if (x < -57.25) return abs(z - D.caesar.z) < D.caesar.half - 0.3 && x > -61.5 ? 0 : null
      if (z < D.end + 1.1 && x > -38.2) return null
      if ([...blocks, drum].some((q) => inBox(x, z, ...q))) return null
      if (near(x, z, -45.6, 29.6, 1.3) || near(x, z, -51.4, 31.3, 1.4) || (x < -53.6 && z > 25.3 && z < 35.2)) return null // the crane's foot, the shed
      return z < 45.9 ? 0 : null
    }
    if (hypot(ax - R.x, z - R.z) < R.r + 1.25) return inside(x, z)
    if (ax < R.x + R.r + D.niche.deep + 1.2 && abs(z - R.z) < D.niche.half + 1.25) return inside(x, z)
    for (const e of [-1, 1]) if (inBox(ax, z, D.tower.x, R.z + e * D.tower.off, D.tower.w, D.tower.w)) return null
    if (z > D.booths.z0 - 0.3 && z < D.booths.z1 + 0.3 && ax < D.back + D.wall + D.booths.out + 1.3) return null
    if (x > 0 && z > 23.6 && x < D.terrace.x1 + 3.2) return null // the old fountain and its basin
    return z > -58 ? 0 : null
  }
  if (z < -46.85) return ax < D.kerb && z > -47.6 ? 0 : ax > 27.8 && ax < 36.3 && z > -47.6 ? F : null
  // ---- the walks
  if (ax > D.edge && z < D.end - 0.3) {
    if (ax < D.col + 0.7) { if (z < -43.3 || z > D.cheek - 0.3) return null; return range(D.bays).some((i) => near(ax, z, D.col, colZ(i), 0.68)) ? null : F }
    if (ax < D.back - 0.3) return [4.6, 9.4, ...(x > 0 ? [-33.5] : [])].some((c) => inBox(ax, z, 35.4, c + 0.2, 1.9, 2.5, 0.3)) ? null : F // tables along the rear wall
    if (abs(z - D.side.z) < D.side.half - 0.3) return F
    return inside(x, z)
  }
  if (x < -D.col + 0.35 && z < D.end + 0.95 && ax > D.col + 0.35) return D.tail.some((c) => abs(ax - c) < D.tailHalf - 0.25) ? F : null
  if (ax > D.col + 0.7 && z < D.end + 0.95) return null
  if (ax > D.col + 0.45) { // the yard, close to the hall and the walk's end
    if (x > 0) return null
    if (z < D.end + 1.25 && D.tail.some((c) => abs(ax - c) < D.tailHalf - 0.25)) return D.step
    if (abs(z - D.hallSide.z) < D.hallSide.half - 0.25 && ax < D.col + 0.8) return D.step
    if (ax < 29) return x > W.x0 - 0.45 && x < W.x0 + 1 && abs(z - W.at) < W.half - 0.3 ? 0 : null
    return z < 45.9 ? (blocks.some((q) => inBox(x, z, ...q)) ? null : 0) : null
  }
  // ---- the passage from Augustus, and the entrance court
  if (x < -C.x + 0.05 && z > W.z0) {
    if (z < W.z0 + 0.35 || (z > W.z1 - 0.3 && abs(x - D.augustus.x) > D.augustus.half - 0.3)) return null
    if (x < W.x1 - 0.68) return x < W.x0 + 0.9 && abs(z - W.at) > W.half - 0.3 ? null : 0
    if (abs(z - W.at) > W.half - 0.3) return null
    return x < W.x1 - 0.34 ? 0 : x < W.x1 ? D.step : F
  }
  const d = before(x, z)
  if (d < -(D.hall + 2 * D.thick) + 0.1) { // the court
    if (ax > C.x - 0.35) return x < 0 && abs(z - W.at) < W.half - 0.3 ? F : null
    if (z > C.z1 - 0.35 || (z < C.z0 + 0.6 && abs(ax - D.hallDoor.x) > D.hallDoor.half - 0.3)) return null
    if (ax < 3.5 && z > C.z1 - 1.3) return null // the shut door's columns
    if (courtCols.some(([a, c]) => near(x, z, a, c, 0.55))) return null
    return ax < C.cx - 0.4 && z > C.cz + 0.4 ? D.step : F
  }
  if (d < -(D.hall + D.thick) + 0.3) return abs(ax - D.hallDoor.x) < D.hallDoor.half - 0.3 ? F : null
  if (d < -D.thick - 0.3) { // the hall
    if (ax > D.col - 0.75) return x < 0 && abs(z - D.hallSide.z) < D.hallSide.half - 0.25 ? F : null
    return F
  }
  if (d < 0.35) return ax < D.gate.half - 0.3 ? F : null
  // ---- the square
  if (giants.some(([a, c]) => near(x, z, a, c, 0.96))) return null
  if (d < D.strip) return ax > D.col - 1.15 ? null : F
  if (d < D.strip + 2 * D.go) return ax > D.col - 1.15 ? null : d < D.strip + D.go ? 2 * D.rise : D.rise
  if (fires.some(([a, c]) => near(x, z, a, c, 0.85))) return null
  if (inBox(x, z, 0, D.rider.z, D.rider.w, D.rider.d, 0.45)) return null
  if (honours.some((c) => near(ax, z, 25.2, c, 0.95))) return null
  if (ax > D.kerb) return z > D.cheek - 0.4 || z < -43.1 ? null : ax > D.kerb + D.go ? 2 * D.rise : D.rise
  return 0
}
// The half-round courts and the row of piers they open through.
function inside(x, z) {
  const ax = abs(x), R = D.round, F = D.floor, Q = D.niche
  if (abs(z - R.z) > R.half) return null
  if (ax < R.x + 0.45) return range(R.bays).some((i) => abs(z - colZ(R.from + i) - D.bay / 2) < D.bay / 2 - 0.68) ? F : null
  const far = hypot(ax - R.x, z - R.z)
  if (x < 0 ? (ax > 45.4 && abs(z - R.z) < 3.5) || [-1, 1].some((e) => near(ax, z, 45.2, R.z + e * 3.9, 0.7)) : inBox(ax, z, 47.7, R.z, 0.95, 2.6, 0.3) || [-1, 1].some((e) => near(ax, z, 49.8, R.z + e * (Q.half - 0.42), 0.72))) return null // the platform and its two fires; the table, the niche's columns
  if (x > 0 && ax > R.x + 11 && abs(z - R.z) < Q.half - 0.4) return ax < R.x + R.r + Q.deep - 0.4 ? F : null // the paved recess
  if (far > R.r - 0.4) return null
  if (x < 0 ? [-1, 1].some((e) => inBox(ax, z, 42.6, R.z + e * 5.4, 0.6, 3.0, 0.4)) : [-1, 1].some((e) => inBox(ax, z, 44.4, R.z + e * 5.2, 2.6, 0.6, 0.3))) return null // benches
  if (near(ax, z, 48.0, R.z - 4.6, 0.6) || near(ax, z, 48.0, R.z + 4.6, 0.6)) return null // lamps
  return F
}
// Solid parts: [u, v, width, depth, from, to, turn].
const F = D.floor, B = { square: [], walks: [], front: [], edge: [], courts: [], vestibule: [] }
B.square.push([0, D.rider.z, D.rider.w, D.rider.d, 0, 10])
for (const e of [-1, 1]) {
  for (const c of honours) B.square.push([e * 25.2, c, 1.1, 1.1, 0, 4])
  for (const [a, c] of fires) if (a * e > 0) B.square.push([a, c, 1.1, 1.1, 0, 1.6])
  for (const i of range(D.bays)) B.walks.push([e * D.col, colZ(i), 0.9, 0.9, F, F + D.order])
  B.walks.push([e * D.col, -45, 0.8, 3.6, 0, 12], [e * D.col, (D.cheek + D.end + 0.8) / 2, 0.8, D.end + 0.8 - D.cheek, 0, 12.6], [e * 32, D.end + 0.4, 9.4, 0.8, F + 4.4, 11])
  const R = D.round, b2 = D.back + D.wall / 2
  B.walks.push([e * b2, (-43.2 + R.z - R.half) / 2, D.wall, R.z - R.half + 43.2, 0, D.low], [e * b2, (R.z + R.half + D.end + 0.8) / 2, D.wall, D.end + 0.8 - R.z - R.half, 0, D.low], [e * b2, R.z, D.wall, 2 * R.half, 8.7, D.eave])
  for (const i of range(R.bays - 1)) B.courts.push([e * b2, colZ(R.from + 1 + i), D.wall, 0.8, F, F + D.order])
  for (const i of range(12)) { const a = -pi / 2 + ((i + 0.5) * pi) / 12; if (abs(a) > 0.2) B.walks.push([e * (R.x + (R.r + 0.4) * cos(a)), R.z + (R.r + 0.4) * sin(a), (pi * R.r) / 12 + 0.3, 0.8, 0, D.eave, e * (pi / 2 - a)]) }
  B.walks.push([e * (R.x + R.r + D.niche.deep + 0.4), R.z, 0.8, 2 * D.niche.half + 1.6, 0, 9])
  for (const k of [-1, 1]) B.walks.push([e * D.tower.x, R.z + k * D.tower.off, D.tower.w, D.tower.w, 0, D.tower.h], [e * (R.x + R.r + 1.3), R.z + k * (D.niche.half + 0.4), 3.4, 0.8, 0, 9])
  for (const [a, c] of [[27.7, D.tail[0] - 1.3], [D.tail[0] + 1.3, D.tail[1] - 1.3], [D.tail[1] + 1.3, 36.6]]) B.walks.push([e * (a + c) / 2, D.end + 0.4, c - a, 0.8, 0, F + 4.4])
  if (e > 0) B.walks.push([32, D.end + 0.4, 9.4, 0.8, 0, F + 4.4])
  B.edge.push([e * (D.back + D.wall + D.booths.out / 2), (D.booths.z0 + D.booths.z1) / 2, D.booths.out, D.booths.z1 - D.booths.z0, 0, 4.4])
  // the bent wall and the hall's outer wall
  const straight = (d, x0, x1, from, to, w = D.thick) => B.front.push([(e * (x0 + x1)) / 2, D.face + d + w / 2, x1 - x0, w, from, to])
  const slant = (d, from, to) => { const [x0, z0] = bendAt(-d - D.thick / 2), l = (27 - x0) / cos(D.bend); B.front.push([e * (x0 + 27) / 2, z0 - (l / 2) * sin(D.bend), l, D.thick, from, to, e * D.bend]) }
  straight(0, D.gate.half, D.mid, 0, D.midTop); slant(0, 0, D.wingTop)
  const o = D.hall + D.thick; straight(o, 0, D.hallDoor.x - D.hallDoor.half, 0, 11); straight(o, D.hallDoor.x + D.hallDoor.half, 13.8, 0, 11); straight(o, D.hallDoor.x - D.hallDoor.half, D.hallDoor.x + D.hallDoor.half, F + 4.4, 11); slant(o, 0, 11)
}
B.front.push([0, D.face + 0.4, 2 * D.gate.half, 0.8, F + D.gate.high, D.midTop], [27.3, 25.7, 0.8, 4, 0, 11], [-27.3, 27.2, 0.8, 1.2, 0, 11], [-27.3, 25.35, 0.8, 2.5, F + 4.4, 11])
for (const [x, z] of giants) B.front.push([x, z, 1.3, 1.3, F, F + D.order2])
for (const [x, z] of courtCols) B.vestibule.push([x, z, 0.6, 0.6, F, F + C.order])
for (const e of [-1, 1]) for (const [a, c] of e < 0 ? [[C.z0, D.way.at - 1.6], [D.way.at + 1.6, C.z1]] : [[C.z0, C.z1]]) B.edge.push([e * (C.x + 0.4), (a + c) / 2, 0.8, c - a, 0, C.high])
B.edge.push([-9.6, D.way.at, 0.8, 3.2, F + 4.4, C.high], [(-28.6 - 10) / 2, 40.8, 18.6, 0.8, 0, 6], [-28.2, 42, 0.8, 1.2, 0, 6], [-28.2, 45.9, 0.8, 0.9, 0, 6], [-28.2, 34.6, 0.8, 13, 0, 6.6], [-47.7, D.yard, 20, 1, 0, 5.4])
B.edge.push([(D.terrace.x0 + D.terrace.x1) / 2, (D.terrace.z0 + D.terrace.z1) / 2, D.terrace.x1 - D.terrace.x0, D.terrace.z1 - D.terrace.z0, 0, D.terrace.h], [47.2, 35.6, 2.4, 13, 0, 1], [19.2, 40, 18, 12.6, 0, 6], [-55.4, 30.2, 3, 9.4, 0, 3.6], ...[...blocks, drum].map(([x, z, w, d]) => [x, z, w, d, 0, 1.6]), [-45.6, 29.6, 1.2, 1.2, 0, 8])
const outside = [...['square', 'walks', 'front', 'edge', 'courts', 'vestibule'].map((piece) => ({ piece })), ...Object.values(walls).map(({ of, piece, x, z, yaw }) => ({ of, piece, x, z, yaw }))]
const people = [
  [-1.6, 14.6, 2.9], [0.2, 13.6, 0.4], [7.5, 7, -1.9], [-9, -4, 1.4], [-8, -5.2, -0.7], [14.5, -14, 2.6], [-17, -22, 0.8], [-15.6, -21.4, -2], [4, -30, 0.2], [19.6, 6, -1.2], [-21, 8.5, 1.8],
  [30.5, 5.4, 1.4, F], [31.4, -25, 0.3, F], [32.4, -24, -2.6, F], [-31, 1.4, 0.2, F], [-32.2, -30, 1.2, F], [-39.4, -10.2, -1.6, F], [-40.2, -14.4, -1.4, F], [-46.9, -11.4, 1.57, F + 0.8], [41.4, -10.4, 1.4, F], [42.3, -12.9, 1.2, F],
  [7.4, 40.6, -1.6, F], [-1.4, 43, 0.3, 0.17], [-16, 29.6, 1.3, F], [-49.6, 31.4, 1.2], [-39.5, 33.9, 2.6], [-45, 22.4, 1.5], [-42.6, -44.4, 1.6], [-43.4, -36, 1.4], [50.5, 31, -1.5], [44, -44.6, -1.5]]
export default {
  r: 62, scale: SCALE,
  place: { yaw: pi / 4, w: D.w, d: D.d }, // how to set the model in the city: turned by this about the lot's middle
  walls,
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold; was: where the first map had it.
  ways: [
    { name: 'From Augustus’s forum', at: [-26.13, 46.875], wide: 3.2, high: 4.4, sill: 0, facing: 'se', to: 'augustus', basis: 'likely', was: [-26, 46.9], why: 'his door; a passage leads to the entrance court, which lies on this forum’s own middle line' },
    { name: 'From Caesar’s forum', at: [-58.125, 21.5], wide: 3.2, high: 4.4, sill: 0, facing: 'sw', to: 'caesar', basis: 'guessed', was: [-58.1, 21.5], why: 'his door, into the masons’ yard' },
    { name: 'The south-west side door', at: [-37.5, -44.8], wide: 3.2, high: 4.4, sill: 0.34, facing: 'sw', to: null, basis: 'likely', was: [-36, 33.8], why: 'the old place is Caesar’s wall. The published plan leaves the walk open here, next to the basilica; from the lot’s edge at [-58, -44.8] the way is open' },
    { name: 'The north-east side door', at: [37.5, -44.8], wide: 3.2, high: 4.4, sill: 0.34, facing: 'ne', to: null, basis: 'likely', was: null, why: 'the same on the other side; the lot’s edge at [58, -44.8]' },
    { name: 'The front of the Basilica Ulpia', at: [0, -46.875], wide: 52.8, high: null, sill: 0, facing: 'nw', to: 'ulpia', basis: 'known', was: [0, -46.9], why: 'open from x -26.4 to 26.4 at height 0; the walks reach the same line at 0.34, from x 27.7 to 36.6 on both sides' },
  ],
  views: [{ from: [-0.55, 0.62, -1], aim: [0, 4, 0], fit: 104, wide: 160 }, { from: [0.1, 0.34, -1], aim: [0, 6, 6], fit: 60, wide: 110 }, { from: [-1, 0.42, 0.5], aim: [-8, 6, 6], fit: 88, wide: 140 }, { from: [0, 1, 0.02], aim: [0, 0, 0], fit: 120, wide: 190 }],
  outside, people,
  boxes: B, doors: { walks: [[-37.1, -44.8], [37.1, -44.8], [-29.9, 23.6], [-34.3, 23.6]], front: [[0, 26.3], [6.8, 33.3], [-6.8, 33.3], [-27.3, 25.35]], edge: [[-9.6, 44], [-28.2, 44]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: {
    front: [{ text: 'IMP · CAESARI · DIVI · NERVAE · F\nNERVAE · TRAIANO · AVGVSTO\nGERMANICO · DACICO', x: 0, y: 14.65, z: 22.62, w: 15, h: 2.5, yaw: pi, ink: '#8a5320' }],
    square: [{ text: 'S · P · Q · R', x: 0, y: 1.55, z: D.rider.z - D.rider.d / 2 + 0.24, w: 1.9, h: 0.75, yaw: pi, ink: '#8a5320' }, { text: 'S · P · Q · R', x: 0, y: 1.55, z: D.rider.z + D.rider.d / 2 - 0.24, w: 1.9, h: 0.75, ink: '#8a5320' }],
    vestibule: [{ text: 'EX · MANVBIIS', x: 0, y: F + C.order + C.beam + 0.62, z: C.cz + 0.42, w: 6.4, h: 0.8, ink: '#a8701c' }],
    walks: [-1, 1].flatMap((e) => [4.5, 15.5].map((i) => ({ text: 'EX · MANVBIIS', x: e * (D.col - 0.4), y: F + D.order + D.beam * 0.5, z: colZ(i), w: 4.4, h: 0.46, yaw: (-e * pi) / 2, ink: '#9a5f18' }))),
  },
  inside: {
    r: 60, ground: true, put: [...outside, { piece: 'basilica-stand-in' }], floor: height, people,
    views: [
      { name: 'Out of the great gate', at: [-3.4, 20.4], look: [9, 7, -20], fov: 86 },
      { name: 'Under the prisoners', at: [18.8, -20], look: [27, 8.4, -6], fov: 82 },
      { name: 'The bent wall and the six horses', at: [-7, -9], look: [2, 9.4, 24], fov: 84 },
      { name: 'The consul’s court', at: [-38.6, -7.6], look: [-49.5, 5.4, -14], fov: 92 },
      { name: 'The court of the griffins', at: [-7.4, 44.4], look: [5, 3.6, 34], fov: 88 },
      { name: 'The masons’ yard', at: [-56.4, 21.6], look: [-38, 4.4, 33], fov: 84 },
    ],
    entrances: [{ name: 'Augustus’s forum', at: [-26.1, 46.9] }, { name: 'Caesar’s forum', at: [-58.1, 21.5] }, { name: 'South-west side door', at: [-37.4, -44.8] }, { name: 'North-east side door', at: [37.4, -44.8] }, { name: 'Basilica Ulpia', at: [0, -46.6] }],
    quests: [
      { name: 'At the feet of the bronze horse', at: [4.6, -5], why: 'Constantius II, seeing Rome for the first time, said he could copy the horse at least. The Persian prince Ormisda answered: first build a stable like this one.' },
      { name: 'The consul’s platform', at: [-43.9, -12.3], why: 'Consuls heard cases in this forum. Gellius and his friends waited here for a judgment and argued about the words written under the statues.' },
      { name: 'Where slaves are made free', at: [44.6, -12.2], why: 'A late poet describes masters freeing slaves in this forum, before the consul. A person’s whole life changes here in one short sentence.' },
      { name: 'From the spoils', at: [0, 42.6], why: 'The gilded words say what paid for all this: the war in Dacia. A quiet court to ask whose gold it was.' },
      { name: 'The unfinished Dacian', at: [-35.5, 34.5], why: 'A prisoner in purple-veined marble, half out of the block. The mason who carves him may have been there.' },
      { name: 'Eye to eye with a prisoner', at: [17, -14], why: 'From here you can study the faces over the columns: some wear the soft cap of the nobles, some have bare heads and long hair.' },
    ],
    light: { day: { sunFrom: [-106.8, 142, -14.8], hemiI: 1.42, lamp: 0.2, fogNear: 120 }, dusk: { lamp: 1.1, fogNear: 120 } },
  },
}
