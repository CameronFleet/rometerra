// Domitian's palace on the Palatine: its measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// Real measures in metres, times one scale. Steps, doors, couches, statues and lamps keep their own size.
// Axes: -z north-east (the street side, the Clivus Palatinus), +z south-west (the Circus Maximus), -x north-west (the great houses), +x south-east.
export const SCALE = 0.625
const s = (real) => real * SCALE, { abs, hypot, floor, max, min, sqrt, atan2, sin, cos, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
const step = 0.1625, F = 8 * step, LOW = F - 40 * step // the state rooms stand eight steps above the street; the sunken court lies forty below them
export const D = {
  w: 108, d: 104, X: 54, Z: 52, F, LOW, step, tread: 0.4, in: 0.36,
  ax: -27, // the line through throne hall, great court and dining hall
  west: -52.6, mid: -3, strip: [-1.6, 23.4], // outer face of the state wing, its other side, and the inside of the private wing
  // the front: 22 columns of green-veined marble on the edge of a podium
  front: { edge: -48.8, col: -48.1, wall: -43.2, order: 8.4, thick: 0.86, gap: 1.9, bay: 2.25, beam: 1.5, flight: 10.6, shut: -47.35 },
  throne: { x: 9.55, z0: -42, z1: -18, high: 17.5, door: 1.9, back: -15, ways: 6.9, half: 1.35, niches: [-36.5, -30, -23.5], order: s(8), thick: 0.62, col: 8.75, colZ: [-40.9, -38.35, -34.65, -31.85, -28.15, -25.35, -21.65, -19.1], apse: 4.3, deep: 2.3, dais: [4.6, -21.2] },
  basilica: { x0: -52, x1: -40, c: -46, z0: -42, z1: -22, row: 3.45, colZ: range(6).map((i) => -39.4 + 3 * i), order: 5.6, thick: 0.62, apse: 3.3, door: 1.5, way: [-41.1, 1.15], high: 13 },
  shrine: { x0: -14, x1: -3.2, z0: -42, z1: -27.4, door: 1.4, side: -35, high: 10.2 },
  cellar: { x0: -13, x1: -3.2, z0: -25.6, z1: -17, door: -21.3, high: 4.2 },
  court: { x0: -44.2, x1: -9.8, z0: -15, z1: 23, c: 4, col: [13.2, 14.4], n: [10, 12], order: 5.6, thick: 0.6, edge: 0.62, sunk: step, pool: [8.5, 9.6], isle: 6.4 },
  hall8: { x: -47.6, a: 2.8, z: 4, half: 1.6, steps: [-54, -50.8] }, corridor: { z: 4, half: 1.6 },
  dining: { x: 9.15, z0: 24.3, z1: 43.5, high: 16.8, colZ: range(6).map((i) => 26 + 3.1 * i), col: 7.95, order: 7.2, thick: 0.72, doors: [[0, 1.9], [-5.6, 1.3], [5.6, 1.3]], apse: 4.6, deep: 2.6, back: 46.9, ways: 7.3, half: 1.3, wall: 1.3 },
  fountains: { xs: [-43.7, -10.3], w: 6.2, z: 33.9, a: 2.9, b: 5.4, door: 1.3, north: [-41.4, -12.6], south: [-43.7, -10.3] },
  terrace: { z0: 44.8, shut: 50.45, x0: -52, steps: [-6, 2.1], top: 48.8 },
  minerva: { z0: -46.8, z1: -14.4, x: 10.9, col: [8.6, 0], colZ: [-43.2, -18], pool: [6.0, -39.4, -24.2], isle: [2.9, -36.0, -30.2], bridge: 1.35, order: 4.4 },
  // the sunken court: an open stair down the middle between two eight-sided rooms, then the court with its pool
  sunk: { x: 10.9, x0: 2.8, x1: 19, z0: -4.4, z1: 30, shaft: [8.4, 13.4, -13.6], stair: { half: 1.9, z: -13.2, n: 20, tread: 0.36, land: 2 }, front: 2.2, rooms: { x: 5.25, z: -1.35, a: 2.45, door: 1.25 }, pool: [4.9, 11, 22.6], order: 4.6, shut: 1.4 },
  curve: { z: 64.6, r: 18.1, deep: 5.5, shut: 1.15, way: 2.1, wall: 34.6, study: [0, 7.9, 35.2, 40], door: [37.6, 1.3] },
  stadium: { x0: 24.6, x1: 53, z0: -49.6, z1: 50.8, pier: [28.2, 49.4], bay: 4, rows: [-45, 47], doors: [[-31, 1.6], [25, 1.6]], stepTread: 0.36, order: 5.2, basins: [-37.5, 37.5], basin: 4.2, spine: 38.8 },
}
const T = D.front, H = D.throne, B = D.basilica, R = D.shrine, K = D.cellar, C = D.court, O = D.hall8, N = D.dining, Y = D.fountains, W = D.terrace, M = D.minerva, U = D.sunk, V = D.curve, A = D.stadium
export const frontX = [...range(11).flatMap((i) => SIDES.map((e) => D.ax + e * (T.gap + T.bay * i)))].sort((a, b) => a - b)
export const courtCols = [...range(C.n[0]).flatMap((i) => SIDES.map((e) => [D.ax - C.col[0] + (2 * C.col[0] * i) / (C.n[0] - 1), C.c + e * C.col[1]])), ...range(C.n[1] - 2).flatMap((i) => SIDES.map((e) => [D.ax + e * C.col[0], C.c - C.col[1] + (2 * C.col[1] * (i + 1)) / (C.n[1] - 1)]))]
export const throneCols = H.colZ.flatMap((z) => SIDES.map((e) => [D.ax + e * H.col, z])), basilicaCols = B.colZ.flatMap((z) => SIDES.map((e) => [B.c + e * B.row, z])), diningCols = N.colZ.flatMap((z) => SIDES.map((e) => [D.ax + e * N.col, z]))
export const minervaCols = [...range(8).flatMap((i) => SIDES.map((e) => [M.x + e * M.col[0], M.colZ[0] + ((M.colZ[1] - M.colZ[0]) * i) / 7])), ...range(5).flatMap((i) => M.colZ.map((z) => [M.x - M.col[0] + (2 * M.col[0] * (i + 1)) / 6, z]))]
export const piers = range(24).map((i) => A.rows[0] + A.bay * i)
const stairLen = 2 * U.stair.n * U.stair.tread + U.stair.land
export const stairFoot = U.stair.z + stairLen
// Height on the way down, as a smooth slope; the steps are drawn.
export const stairAt = (z) => { const t = z - U.stair.z, f = U.stair.n * U.stair.tread, h = U.stair.n * step; return t <= 0 ? F : t < f ? F - (h * t) / f : t < f + U.stair.land ? F - h : max(LOW, F - h - (h * (t - f - U.stair.land)) / f) }
const inRect = (x, z, x0, x1, z0, z1, m = D.in) => x > x0 + m && x < x1 - m && z > z0 + m && z < z1 - m
const hitCol = (l, x, z, r) => l.some(([a, c]) => abs(x - a) < r && abs(z - c) < r)
const oct = (x, z, a) => { const u = abs(x), v = abs(z); return u < a && v < a && u + v < a * 1.414 }
// What stands about: [x, z, width, depth, height above its floor]
export const things = {
  // state rooms
  flies: [-23.9, -19.0, 0.6, 0.6, 0.75], standA: [-32.3, -22.5, 0.6, 0.6, 2.6], standB: [-21.7, -22.5, 0.6, 0.6, 2.6],
  benchA: [-47.7, -34.4, 1.7, 0.5, 0.5], benchB: [-47.7, -32.2, 1.7, 0.5, 0.5], benchC: [-47.7, -30, 1.7, 0.5, 0.5], judge: [-46, -19.9, 0.9, 0.8, 1.3], clock: [-44.2, -23.3, 0.8, 0.8, 1.5],
  shrineA: [-12.8, -30.4, 0.6, 0.6, 2.6], shrineB: [-4.4, -30.4, 0.6, 0.6, 2.6],
  jarsA: [-8.1, -17.8, 9.4, 1.2, 1.4], jarsB: [-8.1, -24.9, 9.4, 1.1, 1.4], jarsC: [-12.4, -21.3, 1.0, 5.0, 1.4],
  // the great court
  seatA: [-43.65, 12, 0.55, 2.4, 0.5], seatB: [-43.65, -6.5, 0.55, 2.4, 0.5], seatC: [-10.35, 12, 0.55, 2.4, 0.5], seatD: [-10.35, -6.5, 0.55, 2.4, 0.5],
  fireA: [-37.4, -7.4, 0.7, 0.7, 2.6], fireB: [-16.6, -7.4, 0.7, 0.7, 2.6], fireC: [-37.4, 15.4, 0.7, 0.7, 2.6], fireD: [-16.6, 15.4, 0.7, 0.7, 2.6],
  // the dining hall: couches round four tables, and the fountain rooms' statues
  setA: [-31.9, 29.0, 4.2, 3.2, 1.0], setB: [-22.1, 29.0, 4.2, 3.2, 1.0], setC: [-31.9, 37.6, 4.2, 3.2, 1.0], setD: [-22.1, 37.6, 4.2, 3.2, 1.0],
  eros: [-46.6, 25.6, 0.9, 0.9, 2.9], satyr: [-7.2, 25.6, 0.9, 0.9, 2.9],
  viewA: [-48.6, 45.2, 2.4, 0.5, 0.5], viewB: [-39.2, 45.2, 2.4, 0.5, 0.5],
  // the private wing
  owl: [-0.95, -30, 0.5, 2.4, 0.5], bedA: [4.6, -9.6, 1.6, 4.2, 0.8], bedB: [17.2, -9.6, 1.6, 4.2, 0.8], fireE: [0.2, -15.4, 0.7, 0.7, 2.6], fireF: [21.6, -15.4, 0.7, 0.7, 2.6],
  desk: [3.0, 36.2, 1.9, 0.9, 1.0], shelf: [0.35, 38.2, 0.6, 2.6, 2.4],
  bed: [5.65, -3.2, 2.3, 1.0, 0.8], tub: [16.15, -3.15, 2.2, 1.0, 0.8],
  lowA: [3.45, 9, 0.5, 2.4, 0.5], lowB: [18.35, 9, 0.5, 2.4, 0.5], lowC: [3.45, 21, 0.5, 2.4, 0.5], lowD: [18.35, 21, 0.5, 2.4, 0.5], fireG: [4.2, 28.4, 0.7, 0.7, 2.6], fireH: [17.6, 28.4, 0.7, 0.7, 2.6],
  // the garden stadium
  ...Object.fromEntries(range(5).flatMap((i) => [32.4, 45.2].map((x, k) => ['bed' + k + i, [x, -31 + 16 * i, 2.3, 11, 0.9]]))),
  barrow: [35.6, -10.4, 1.2, 0.8, 0.8], fireI: [33.4, -44.4, 0.7, 0.7, 2.6], fireJ: [44.2, -44.4, 0.7, 0.7, 2.6], fireK: [33.4, 45, 0.7, 0.7, 2.6], fireL: [44.2, 45, 0.7, 0.7, 2.6],
}
const inside = ([x, z, w, d], a, c, more = 0.28) => abs(a - x) < w / 2 + more && abs(c - z) < d / 2 + more
const free = (x, z) => !Object.values(things).some((t) => inside(t, x, z))
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) { const y = ground(x, z); return y === null || !free(x, z) ? null : y }
function ground(x, z) {
  const u = x - D.ax, au = abs(u), m = D.in
  if (abs(x) > 54 || abs(z) > 52) { // the level ground before the three ways in
    if (z < -52) return z > -58 && x < -10 && x > -54 ? 0 : null
    if (x < -54) return x > -60 && abs(z - 4) < 12 ? 0 : null
    return z > 52 && z < 56 && abs(x - W.steps[0]) < 6 ? 0 : null
  }
  // ---- the front steps and the columned porch
  if (z < T.edge) return x > -53.4 && x < D.mid ? (au < T.flight - 0.3 ? min(F, step * (floor((z + 52) / D.tread) + 1)) : au > T.flight + 1.3 ? (z < T.edge - 0.6 && x < -10 ? 0 : null) : null) : null
  if (x < D.mid && z < T.wall - 0) {
    if (x < D.west + 0.7 || x > D.mid - 0.4) return null
    if (z < T.shut && au > T.flight - 0.3) return null
    if (hitCol(frontX.map((a) => [a, T.col]), x, z, T.thick / 2 * 1.36 + 0.26)) return null
    return z < T.wall - m || doorFront(x) ? F : null
  }
  // ---- the three halls behind it
  if (x < D.mid && z < H.z0 + m) return doorFront(x) ? F : null
  if (au < H.x - m && z < H.z1 - m) {
    if (hitCol(throneCols, x, z, 0.72)) return null
    if (H.niches.some((c) => abs(z - c) < 1.5) && au > H.x - 1.0) return null
    if (z > H.dais[1] && au < H.dais[0]) return throne(u, z)
    return F
  }
  if (z < H.back + m && z >= H.z1 - m && au < H.x) return abs(au - H.ways) < H.half - 0.2 ? F : au < H.apse - 0.3 && z < H.z1 + 1.0 ? throne(u, z) : null
  if (x < B.x1 && z < H.back + m) {
    if (abs(x - B.way[0]) < B.way[1] - 0.05 && z > B.z1 - 1) return F
    if (!inRect(x, z, B.x0, B.x1, B.z0, B.z1)) return hypot(x - B.c, z - B.z1) < B.apse - m && z > B.z1 - m && z < B.z1 + 1.6 ? F + 2 * step : null
    return hitCol(basilicaCols, x, z, 0.68) ? null : F
  }
  if (x > R.x0 && x < D.strip[0] + m && z < R.z1) {
    if (abs(z - R.side) < 1.4 - 0.15 && x > R.x1 - m - 0.1) return F
    if (!inRect(x, z, R.x0, R.x1, R.z0, R.z1)) return null
    return z > -31.4 && abs(x + 8.6) < 3.6 ? null : F // the altar with its two flights
  }
  if (x > K.x0 && x < D.strip[0] + m && z > K.z0 && z < K.z1) return abs(z - K.door) < 1.25 && x > K.x1 - m - 0.1 ? F : inRect(x, z, K.x0, K.x1, K.z0, K.z1) ? F : null
  // ---- the way in from the north-west: steps, then the eight-sided hall
  if (x < C.x0 + m && z > C.z0 && z < C.z1 + 1) {
    if (abs(z - O.z) < 2.6 && x < O.steps[1]) return min(F, step * (floor((x + 54) / D.tread) + 1))
    if (x < -52.6 && z > C.z0) return null
    if (abs(z - O.z) < O.half - 0.2 && x >= O.steps[1]) return F
    return oct(x - O.x, z - O.z, O.a - m) ? F : null
  }
  // ---- the great court
  if (x < C.x1 && z > C.z0 && z < C.z1) {
    if (!inRect(x, z, C.x0, C.x1, C.z0, C.z1)) return (z > C.z1 - 1 ? doorSouth(x) : z < C.z0 + 1 ? doorNorth(x) : abs(z - O.z) < O.half - 0.2) ? F : null
    if (hitCol(courtCols, x, z, 0.66)) return null
    const v = z - C.c
    if (au < C.col[0] - C.edge && abs(v) < C.col[1] - C.edge) return au < C.pool[0] + 0.45 && abs(v) < C.pool[1] + 0.45 ? null : F - C.sunk
    return F
  }
  if (x >= C.x1 - m && x < D.strip[0] + m && z > K.z1 && z < 24) return abs(z - D.corridor.z) < D.corridor.half - 0.2 ? F : null
  // ---- the dining hall and its two fountain rooms
  if (x < D.mid && z >= C.z1 && z < W.z0) {
    if (z < N.z0 + m) return doorSouth(x) ? F : null
    if (au < N.x + N.wall + m && au > N.x - m) return N.colZ.slice(2, 3).some((c) => abs(z - c - 1.55) < 1.25) ? F : null
    if (au < N.x) {
      if (z > N.z1 - m) return abs(au - N.ways) < N.half - 0.15 ? F : null
      if (hitCol(diningCols, x, z, 0.76)) return null
      if (au > 6.4 && ['setA', 'setC'].some((k) => abs(z - things[k][1]) < 2)) return null
      return z > N.z1 - 2.9 && au < 5 ? null : F // the high table
    }
    for (const c of Y.xs) if (abs(x - c) < Y.w - m + 0.05) {
      if (z > N.z1 - m) return abs(x - c) < Y.door - 0.15 ? F : null
      return hypot((x - c) / (Y.a + 0.35), (z - Y.z) / (Y.b + 0.35)) < 1 ? null : F
    }
    return null
  }
  // ---- the terrace over the Circus, with steps down at its end
  if (x < D.strip[0] + 0.4 && z >= W.z0) {
    if (x < W.x0 + 0.5) return null
    if (abs(x - W.steps[0]) < W.steps[1] - 0.2 && z > W.top - 0.6) return z < W.top ? F : min(F, F - step * (floor((z - W.top) / D.tread) + 1) + step)
    if (abs(x - W.steps[0]) < W.steps[1] + 1.0 && z > W.top - 0.6) return null
    if (x > W.steps[0]) return z > W.z0 + m && z < W.top - 0.6 ? F : null
    if (z < W.z0 + m) return null
    return (au < N.apse + 1.2 && z < N.back + 0.3) || z > W.shut ? null : F
  }
  // ---- the garden stadium, down at street level
  if (x > D.strip[1] - m) return stadium(x, z)
  // ---- the private wing
  if (z < M.z1 - 0) { // Minerva's court: a pool with her shrine on an island
    if (!inRect(x, z, D.strip[0], D.strip[1], M.z0, 99)) return null
    if (hitCol(minervaCols, x, z, 0.6)) return null
    const a = abs(x - M.x)
    if (a < M.pool[0] + 0.4 && z > M.pool[1] - 0.4 && z < M.pool[2] + 0.4) return a < M.bridge - 0.15 && z > M.isle[2] - 0.3 ? F : a < M.isle[0] - 0.4 && z > M.isle[1] + 3.0 && z < M.isle[2] - 0.2 ? F : null
    return F
  }
  const a = abs(x - U.x)
  if (z < U.front + 0.3) { // the stair, between two rooms below
    if (a < U.stair.half - 0.25) return z < U.stair.z ? F : stairAt(z)
    if (z > -4.4 && a < 8.1) { const q = U.rooms; return a > q.x - q.a + m && oct(a - q.x, z - q.z, q.a - m + 0.02) ? LOW : z > q.z + 1 && abs(a - q.x) < q.door - 0.1 ? LOW : null }
  } else if (a < 8.1 && z < U.z1) return a < U.pool[0] + 0.4 && z > U.pool[1] - 0.4 && z < U.pool[2] + 0.4 ? null : a < 8.1 - 0.7 && z < U.z1 - 0.7 ? LOW : null
  if (x < D.strip[0] + m) return null
  if (a < 8.1 + U.shut && z > -4.4 - U.shut && z < U.z1 + U.shut) return null
  if (a < 2.5 + U.shut && z > U.shaft[2] - 0.3 && z < 0) return a < U.stair.half - 0.25 && z < U.stair.z ? F : null
  if (z < V.wall - m) return F
  const [q0, q1, q2, q3] = V.study
  if (z > q2 && z < q3 && x < U.x - V.way + 0.25) return inRect(x, z, q0, q1, q2, q3) || (x >= q1 - m && abs(z - V.door[0]) < V.door[1] - 0.1) ? F : null
  // ---- the curved front: a gallery along a hollow curve, looking over the Circus
  const r = hypot(x - U.x, z - V.z)
  if (r > V.r + V.deep - m) return a < V.way - 0.2 ? F : null
  return r > V.r + V.shut ? F : null
}
const doorFront = (x) => abs(x - D.ax) < H.door - 0.2 || abs(x - B.c) < B.door - 0.2 || abs(x + 8.6) < R.door - 0.15
const doorNorth = (x) => abs(abs(x - D.ax) - H.ways) < H.half - 0.2 || abs(x - B.way[0]) < B.way[1] - 0.05
const doorSouth = (x) => N.doors.some(([c, h]) => abs(x - D.ax - c) < h - 0.15) || Y.north.some((c) => abs(x - c) < Y.door - 0.1)
const throne = (u, z) => (abs(u) < 1.3 && z > -18.9 ? null : F + step * min(3, 1 + floor(min((H.dais[0] - abs(u)) / 0.45, (z - H.dais[1]) / 0.45))))
function stadium(x, z) {
  for (const [c, h] of A.doors) {
    if (abs(z - c) < h - 0.2 && x < A.x0 + 8 * A.stepTread) return x < A.x0 ? F : max(0, F - step * (floor((x - A.x0) / A.stepTread) + 1))
    if (abs(z - c) >= h - 0.2 && abs(z - c) < h + 1.3 && x < A.x0 + 8 * A.stepTread + 0.3) return null
  }
  if (!inRect(x, z, A.x0, A.x1, A.z0, A.z1)) return null
  if (piers.some((c) => abs(z - c) < 0.75) && A.pier.some((p) => abs(x - p) < 0.75)) return null
  if (abs(x - A.spine) < 1.2 && abs(z) < 32) return range(8).some((i) => abs(z - (-28 + 8 * i)) < 1.1) ? null : 0
  if (A.basins.some((c) => hypot(x - A.spine, z - c) < A.basin + 0.4 && (z - c) * Math.sign(c) < 0.6)) return null
  return 0
}
// ---- solid: walls for the camera and for people. [x, z, width, depth, from, to]
const span = (x0, x1, z0, z1, y0, y1) => [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1]
// a wall along x (or along z) with gaps [from, to, head]: solid beside them and over their heads
const alongX = (x0, x1, z0, z1, y0, y1, gaps = []) => gapped(x0, x1, gaps, y0, y1).map(([a, c, p, q]) => span(a, c, z0, z1, p, q))
const alongZ = (x0, x1, z0, z1, y0, y1, gaps = []) => gapped(z0, z1, gaps, y0, y1).map(([a, c, p, q]) => span(x0, x1, a, c, p, q))
function gapped(a, c, gaps, y0, y1) { const out = []; let at = a; for (const [p, q, head] of [...gaps].sort((m, n) => m[0] - n[0])) { if (p > at) out.push([at, p, y0, y1]); if (head < y1) out.push([p, q, head, y1]); at = q } if (at < c) out.push([at, c, y0, y1]); return out }
const gap = (c, h, head) => [c - h, c + h, head], ax = D.ax, dx = N.x + N.wall
const boxes = {
  state: [
    ...alongX(D.west, D.strip[0], T.wall, H.z0, 0, 14, [gap(ax, H.door, F + 5.6), gap(B.c, B.door, F + 4.4), gap(-8.6, R.door, F + 4.4)]), ...frontX.map((x) => [x, T.col, T.thick, T.thick, F, F + T.order]), span(ax - 25.6, ax + 24.4, -49, T.wall, F + T.order, F + T.order + 1.6),
    ...SIDES.flatMap((e) => alongZ(...(e > 0 ? [ax + H.x, ax + 11.8] : [ax - 11.8, ax - H.x]), T.wall, H.back, F, 19.6)), span(ax - 11.8, ax + 11.8, T.wall, H.back, F + H.high, 20.5), ...alongX(ax - H.x, ax + H.x, H.z1, H.back, F, 19.6, [gap(ax - H.ways, H.half, F + 4.2), gap(ax, H.apse, F + 8.6), gap(ax + H.ways, H.half, F + 4.2)]), span(ax - H.apse, ax + H.apse, H.z1 + H.deep, H.back, F, 19.6),
    span(D.west, B.x0, T.wall, H.back, 0, 14.6), ...alongX(B.x0, B.x1, B.z1 + B.apse, H.back, F, 14.6, [gap(B.way[0], B.way[1], F + 3.6)]), span(D.west, B.x1, B.z0, H.back, F + B.high, 15.2),
    span(ax + 11.8, R.x0, T.wall, H.back, F, 12), span(R.x0, D.strip[0], R.z1, K.z0, F, 12), span(R.x0, D.strip[0], K.z1, H.back, F, 12), span(R.x0, D.strip[0], R.z0, R.z1, F + R.high, 12.5), span(R.x0, D.strip[0], K.z0, K.z1, F + K.high, 12.5),
    span(-54, -50.4, C.z0, O.z - 2.6, 0, 8.6), span(-54, -50.4, O.z + 2.6, C.z1 + 1.3, 0, 8.6), span(D.west, C.x0, C.z0, O.z - O.a, 0, 9), span(D.west, C.x0, O.z + O.a, C.z1 + 1.3, 0, 9), span(C.x1, D.strip[0], C.z0, O.z - 1.6, 0, 9), span(C.x1, D.strip[0], O.z + 1.6, C.z1 + 1.3, 0, 9), span(C.x1, D.strip[0], O.z - 1.6, O.z + 1.6, F + 4.2, 9),
    ...courtCols.map(([x, z]) => [x, z, 0.6, 0.6, F, F + C.order]),
    ...SIDES.flatMap((e) => alongZ(...(e > 0 ? [ax + N.x, ax + dx] : [ax - dx, ax - N.x]), C.z1, W.z0, F, 18.9, [gap(33.75, 1.3, F + 5)])), ...alongX(D.west, D.strip[0], C.z1, C.z1 + 1.3, F, 9, [...N.doors.map(([c, h]) => gap(ax + c, h, F + (c ? 5 : 6.2))), ...Y.north.map((x) => gap(x, Y.door, F + 3.8))]), span(ax - dx, ax + dx, C.z1, C.z1 + 1.3, F + 7.7, 18.9), span(ax - dx, ax + dx, C.z1, W.z0, F + N.high, 19.5),
    ...alongX(D.west, D.strip[0], N.z1, W.z0, F, 7.8, [...SIDES.map((e) => gap(ax + e * N.ways, N.half, F + 4.2)), gap(ax, N.apse, 7.8), ...Y.south.map((x) => gap(x, Y.door, F + 3.8))]), span(ax - 5.4, ax + 5.4, N.z1 + 2.7, 47, F, 11), span(D.west, Y.xs[0] - Y.w, C.z1, W.z0, 0, 7.8), span(Y.xs[1] + Y.w, D.strip[0], C.z1, W.z0, 0, 7.8),
  ],
  private: [
    span(D.mid, A.x0, -48, M.z0, 0, 8.6), ...alongZ(D.strip[1], A.x0, -48, 52, 0, 8.7, A.doors.map(([z, h]) => gap(z, h, F + 3.9))), ...minervaCols.map(([x, z]) => [x, z, 0.5, 0.5, F, F + 4.4]), span(M.x - 2.2, M.x + 2.2, M.isle[1], M.isle[1] + 1.7, F, F + 5),
    ...alongX(D.strip[0], U.x + V.way, V.wall, V.study[2], F, 9.4, [gap(U.x, V.way, F + 4.2)]), span(U.x + V.way, D.strip[1], V.wall, 41, F, 9.4), span(D.strip[0], V.study[0], V.study[2], 43, F, 9.4), span(V.study[0], U.x - V.way, V.study[3], 41, F, 9.4), span(V.study[0], U.x + V.way, V.study[2], 41, F + 4.6, 9.4),
  ],
  sunk: [span(U.x0 - 1.2, U.x0, U.z0, U.z1, LOW, F), span(U.x1, U.x1 + 1.2, U.z0, U.z1, LOW, F), span(U.x0, U.x1, U.z1, U.z1 + 1.2, LOW, F)],
  stadium: [span(A.x1, 54, -50.8, 52, 0, 8.4), span(A.x0, 54, -50.8, A.z0, 0, 8.4), span(A.x0, 54, A.z1, 52, 0, 8.4), ...piers.flatMap((z) => A.pier.map((x) => [x, z, 0.8, 1.1, 0, 5.9])), ...range(8).map((i) => [A.spine, -28 + 8 * i, 1.1, 1.1, 0, 3.1])],
  throne: throneCols.map(([x, z]) => [x, z, 0.62, 0.62, F, F + 5]), basilica: basilicaCols.map(([x, z]) => [x, z, 0.62, 0.62, F, F + 5.6]), dining: diningCols.map(([x, z]) => [x, z, 0.72, 0.72, F, F + 7.2]),
  close: Object.entries(things).map(([, [x, z, w, d, h]]) => { const y = floorBy(x, z); return [x, z, w, d, y, y + h] }),
}
function floorBy(x, z) { for (let r = 0.6; r < 4; r += 0.3) for (let i = 0; i < 12; i++) { const y = ground(x + r * sin((i * pi) / 6), z + r * cos((i * pi) / 6)); if (y !== null) return y } return F }
const seat = (k, yaw, n = 2) => { const [x, z, w, d] = things[k], y = floorBy(x, z) + 0.5; return range(n).map((i) => { const t = ((i + 0.5) / n - 0.5) * 0.86; return [w > d ? x + t * w : x, w > d ? z : z + t * d, yaw, y] }) }
const SEATS = [...['seatA', 'seatB', 'owl', 'lowA', 'lowC'].flatMap((k) => seat(k, pi / 2)), ...['seatC', 'seatD', 'lowB', 'lowD'].flatMap((k) => seat(k, -pi / 2)), ...['viewA', 'viewB'].flatMap((k) => seat(k, 0)), ...['benchA', 'benchB', 'benchC'].flatMap((k) => seat(k, 0))]
const rooms = ['close', 'throne', 'basilica', 'shrine', 'dining', 'small'].map((piece) => ({ piece })), shell = ['state', 'private', 'sunk', 'stadium'].map((piece) => ({ piece }))
const crowd = [[-24.4, -50.6, pi + 0.3, 5 * step], [-31.5, -52.9, 0.4], [-20.6, -44.4, 0.7, F], [-40, -45.6, -1.3, F], [-39.6, 1, -1.5, F], [-14.6, 6.4, 1.3, F], [-29, -6.8, 0.2, F - step], [-33, 21.2, 2.4, F], [-46, 48.2, 0.1, F], [-19, 48.6, -0.3, F], [0.4, -36, 1.4, F], [12.4, -31.4, -2.6, F], [21.6, 8, -1.6, F], [5.2, 24.4, 1.2, LOW], [16.6, 27.2, -2.4, LOW], [30.2, -13, 0.4, 0], [47.6, 6, -1.2, 0], [36.4, 38, 2.4, 0]]
const inPeople = [...crowd, [-31.6, -27, 0.6, F], [-23.2, -30.2, -2.2, F], [-44.8, -26.2, -0.3, F], [-43.6, -35, 0.4, F], [-11.6, -34.6, 0.6, F], [-9.4, -21.4, -1.2, F], [-30.6, 34.6, 2.2, F], [-23.2, 32.6, -1.2, F], [-48.4, 30, 1.2, F], [2.0, 39.0, 2.9, F]]
export default {
  r: 76, scale: SCALE, place: { yaw: -0.5236, w: D.w, d: D.d },
  pit: [[2.6, -4.6], [8.2, -4.6], [8.2, -13.8], [13.6, -13.8], [13.6, -4.6], [19.2, -4.6], [19.2, 30.2], [2.6, 30.2]],
  // Every way in: at the threshold, in the model's axes; sill: its height.
  ways: [
    { name: 'From the Clivus Palatinus', at: [ax, -52], wide: 2 * T.flight, high: T.order, sill: 0, facing: 'ne', basis: 'known', why: 'the porch of the state rooms looked up the street from the Sacred Way; its steps are guessed' },
    { name: 'From the great houses', at: [-54, O.z], wide: 2 * O.half, high: 4.2, sill: 0, facing: 'nw', basis: 'likely', why: 'the eight-sided hall on the west side of the great court was an entrance' },
    { name: 'From above the Circus', at: [W.steps[0], 52], wide: 2 * W.steps[1], high: 9, sill: 0, facing: 'sw', basis: 'guessed', why: 'no public door is known on this side; this one is ours' },
  ],
  views: [{ from: [-0.62, 0.62, -1], aim: [-4, 3, -4], fit: 96, wide: 172 }, { from: [0.42, 0.72, 1], aim: [2, 1, 6], fit: 98, wide: 172 }, { from: [0.02, 1, 0.12], aim: [0, 0, 0], fit: 112, wide: 220 }, { from: [-0.1, 0.24, -1], aim: [-27, 8, -46], fit: 54, wide: 100 }],
  outside: [...shell, { piece: 'shut' }], people: crowd, boxes,
  doors: { state: [[ax, T.wall], [B.c, T.wall], [-8.6, T.wall], [-50.6, O.z], [W.steps[0], 50]], stadium: A.doors.map(([z]) => [A.x0, z]) },
  seats: SEATS, floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 74, ground: true, put: [...shell, ...rooms], floor: height, people: inPeople,
    views: [
      { name: 'Under the porch', at: [-14.2, -45.6], look: [-34, 5.6, -45.2], fov: 78 },
      { name: 'The throne hall', at: [-26.2, -41.0], look: [-27.3, 7.6, -18], fov: 88 },
      { name: 'At the feet of Hercules', at: [-31.6, -33.6], look: [-37.2, 4.9, -36.9], fov: 84 },
      { name: 'The hall of judgement', at: [-45.2, -40.8], look: [-46.2, 5.2, -22], fov: 84 },
      { name: 'The shrine', at: [-7.8, -40.6], look: [-8.8, 5.2, -28], fov: 84 },
      { name: 'The store room', at: [-4.4, -19.8], look: [-8.4, 3.2, -25.6], fov: 92 },
      { name: 'The great court and its maze', at: [-35.6, -9.0], look: [-23, 1.4, 8], fov: 80 },
      { name: 'The walls that see behind you', at: [-12.0, 6.9], look: [-9.7, 2.9, 10.6], fov: 82 },
      { name: 'The dining hall', at: [-26.0, 25.6], look: [-27.3, 6.8, 44], fov: 88 },
      { name: 'Between water and table', at: [-39.6, 25.4], look: [-43.8, 3.0, 35.5], fov: 84 },
      { name: 'Over the Circus', at: [-42.6, 45.7], look: [-34, 2.2, 56], fov: 78 },
      { name: 'Minerva on her island', at: [14.8, -21.2], look: [10.3, 3.0, -34], fov: 80 },
      { name: 'Down into the quiet', at: [10.9, -13.6], look: [10.9, -3.0, 6], fov: 82 },
      { name: 'The sunken court', at: [4.6, 5.0], look: [12.4, -2.6, 24], fov: 84 },
      { name: 'From the gallery above it', at: [0.9, 12.3], look: [11, -4.6, 17], y: 2.7, fov: 88 },
      { name: 'The bedroom', at: [5.65, 0.5], look: [5.2, -3.5, -4], fov: 92 },
      { name: 'The study', at: [7.4, 37.6], look: [0.8, 2.7, 36.9], fov: 86 },
      { name: 'The hollow front', at: [2.2, 45.2], look: [17.5, 3.4, 43.4], fov: 84 },
      { name: 'The long garden', at: [34.4, -45.4], look: [39.4, 2.6, -10], fov: 80 },
      { name: 'Under its arches', at: [51.0, 20.6], look: [48.0, 2.6, -10], fov: 80 },
      { name: 'The eight-sided hall', at: [-49.4, 4.2], look: [-45.6, 5.2, 4.6], fov: 94 },
    ],
    entrances: [{ name: 'The front steps', at: [ax, -52.6] }, { name: 'The western door', at: [-54.6, O.z] }, { name: 'The Circus steps', at: [W.steps[0], 52.6] }],
    quests: [
      { name: 'The empty chair', at: [-27, -23], why: 'The biggest room in Rome, built round one seat, and nobody is in it. A cloak lies over the arm. Someone wants it back.' },
      { name: 'The walls that see behind you', at: [-11.4, 2.2], why: 'Polished stone shows who is following you. One wall shows a cloaked man when the walk is empty.' },
      { name: 'The eight-sided maze', at: [-27, -7.5], why: 'Water, low walls and one way to the middle. Something shines under the jet and you must read the way in from the rim.' },
      { name: 'The five openings', at: [-39.2, 30], why: 'From behind the fountain you see every couch in the dining hall, and the water hides what you say.' },
      { name: 'The bedroom below', at: [5.65, -1.35], why: 'A pillow, a hilt with no blade, two small household gods with a lamp. Work out what happened here.' },
      { name: 'The study', at: [5.0, 37.6], why: 'A drawing of the maze on the wall, a tablet of names on the desk and hundreds of scrolls: one is on the wrong shelf.' },
    ],
    light: {
      day: { hemiI: 1.5, lamp: 0.24, fogNear: 130 }, dusk: { hemiI: 0.95, lamp: 1.15, fogNear: 120 }, night: { hemiI: 0.8, lamp: 1.2, fogNear: 120 },
    },
  },
}
