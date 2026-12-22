// The Theatre of Pompey with its portico, garden and Senate hall, as it stood in January 49 BC: measures (the model reads them from here), ways in, floor, solid parts,
// seats, viewpoints and quest spots. Real measures in metres times 0.62; steps, seats, doors and gates fit people.
// Axes: as the city's. +x east (from the seats over the stage and the garden to the Senate hall), -z north, +z south. Origin: the middle of theatre and portico together, city point (-531.25, -188.75).
// The theatre is round about the point (T.cx, 0). There, X is the distance back from the stage line towards the top of the seats, and a the angle from the middle stair, towards the south.
const { PI: pi, abs, hypot, floor: down, min, max, sin, cos, atan2, asin, round } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1], r2 = (v) => +v.toFixed(2)
export const STEP = 0.17, TREAD = 0.34
export const T = {
  cx: -40, R: 48.15, wall: 1.55, // outer face; the wall's thickness
  bays: 20, base: 5.3, flat: 48.1, // arches on each side; half the flat base of the temple, and how far back its face stands
  tiers: [0, 7.2, 14, 19.7, 22.4], arch: [[0, 4.9], [8.1, 12.2], [14.9, 18.2]], half: 1.02, back: 4.4, // floors and cornices; sill and crown of the arches; depth of the passage behind them
  orchestra: 13.7, chairs: 8.9, // where the seats begin, where the senators' chairs begin
  low: { r: 13.7, y: 0.75, rows: 14 }, high: { r: 30.7, y: 8.85, rows: 11 }, deep: 1.02, rise: 0.54, walk: [27.98, 30.7, 8.31],
  lowStairs: [-pi / 3, -pi / 6, pi / 6, pi / 3], highStairs: [-1.3, -pi / 4, -0.27, 0.27, pi / 4, 1.3], aisle: 0.55, broad: 1.2, doors: [-1.03, -0.52, 0.52, 1.03], // the stairs of the upper level stand between those of the lower
  stair: 2.1, channel: 2.42, // half the width of the middle stair; the water runs outside it
  gallery: { r: 41.92, y: 14.79, col: 42.35, wall: 46.6, order: 4.1, top: 21.4 }, shrines: [-0.36, 0.36],
  temple: { half: 5.3, from: 30.7, y: 11.03, porch: 35.8, cella: 40.9, cols: [-4.55, -1.65, 1.65, 4.55], colX: 36.6, r: 0.42, order: 8, door: 1.6, high: 5, statue: 46.1 },
  aditus: [-0.2, -3.9], stage: { front: -4, back: -11.4, half: 28.4, y: 1.19, steps: 2.1, house: -16.25, top: 8.9 }, royal: { half: 1.65, high: 4.3 }, side: { doors: [-10.6, 10.6], half: 1.1, high: 3.4 },
  hall: { z0: 28.6, z1: 48.05, top: 10.2 }, tribunal: { z0: 15.2, z1: 21.2, y: 4.7 },
}
export const G = { // portico, garden, Senate hall
  x0: -23.75, x1: 88.75, z: 41.875, floor: 0.51,
  col: { x0: -18, x1: 72, z: 28.2, nx: 30, nz: 19, r: 0.32, h: 5.3 }, beam: 0.8, inner: 34, outer: 34.7, east: 77.6, top: 8.1, eave: 6.62,
  hundred: { x: -22.6, gap: 2.25, n: 50, zs: [-41.0, -38.1], r: 0.21, h: 4.3 }, gate: { x: 28.03, half: 1.7, high: 4.4 }, passage: { z0: -33.9, z1: -29 },
  recess: { z: 17, half: 4.8, deep: 83.4, high: 4.7 }, house: { x: -20.9, half: 0.8, high: 2.9 },
  trees: { xs: range(10).map((i) => -1 + 6.2 * i), zs: [4.9, 17.4] }, nations: range(7).map((i) => 8.3 + 6.2 * i), fountains: [[24.2, -11.2, 2.3], [24.2, 11.2, 2.3]],
  hall: { x0: 77.6, x1: 88.5, half: 7.7, y: 1.7, front: 72.6, colX: 73.3, cols: [-6.7, -2.3, 2.3, 6.7], order: 7.4, r: 0.4, wall: 0.7, door: 1.6, high: 5, tribunal: 83.2, dais: 3.5, statue: 86.5, ceil: 10.1 },
}
export const W0 = G.floor
export const place = (X, z) => [T.cx - X, z] // from the theatre's measures to the model's
export const on = (a, r) => [T.cx - r * cos(a), r * sin(a)]
export const WALKCOLS = [...range(G.col.nx + 1).flatMap((i) => SIDES.map((s) => [G.col.x0 + (i * (G.col.x1 - G.col.x0)) / G.col.nx, s * G.col.z])),
  ...range(G.col.nz - 1).flatMap((j) => { const z = G.col.z - ((j + 1) * 2 * G.col.z) / G.col.nz; return abs(z) > 11 ? [[G.col.x0, z], [G.col.x1, z]] : [[G.col.x0, z]] })]
export const HUNDRED = G.hundred.zs.flatMap((z) => range(G.hundred.n).map((i) => [G.hundred.x + i * G.hundred.gap, z]))
export const galleryCols = (() => { const q = [], g = 0.0785; for (let i = 0; i < 18; i++) q.push(pi / 4 + (i - 7.5) * g); return q.filter((a) => a < 1.54 && a > 0.17).flatMap((a) => [a, -a]) })() // the broad stairs come up between two of them
// What stands about, [x, z, width, depth, top]: benches, statues, lamps, people carved in stone or on the stage.
export const STATUES = [ // along the walls of the walks: who, where, which way they look
  ['poet', -7.5, -32.9, 0], ['actress', 4.5, -32.9, 0], ['poet', 13.5, -32.9, 0], ['eutychis', 43.5, -32.9, 0], ['actress', 55.5, -32.9, 0],
  ['poet', -7.5, 32.9, pi], ['alcippe', 10.5, 32.9, pi], ['actress', 28.5, 32.9, pi], ['poet', 43.5, 32.9, pi], ['actress', 58.5, 32.9, pi],
]
export const BENCHES = [ // [x, z, turn] 2.4 long; the bench's back is away from the way it looks
  ...[-6.5, 6.5].flatMap((d) => SIDES.map((s) => [24.2 + d, s * 11.2, d < 0 ? pi / 2 : -pi / 2])), [36.6, 7, 0], [42.8, -7, pi], [11.8, 7, 0], [11.8, -7, pi], [49, 15.6, pi], [5.6, -15.6, 0],
  [64.2, 14.4, -pi / 2], [64.2, -14.4, -pi / 2], [-10.4, 13.6, pi / 2], [-10.4, -13.6, pi / 2],
]
export const HEDGES = [2, 14.4, 20.6, 33, 39.2, 51.6].flatMap((x) => SIDES.map((s) => [x, s * 21.4])) // clipped myrtle, 5.2 long
export const HALLBENCHES = range(14).map((i) => G.x1 - 7 - i * 7.5).filter((x, i) => abs(x - G.gate.x) >= 4 && i % 2 === 0).map((x) => [x, -G.outer - 0.42])
export const LAMPS = [[-13, -5.4], [-13, 5.4], [60.5, -6], [60.5, 6], [27.3, -21.6], [27.3, 21.6], [19.1, -3.8], [19.1, 3.8], [37.7, -3.8], [37.7, 3.8], [20.4, -14.4], [20.4, 14.4]] // lamp stands in the garden
export const PLAYERS = [ // on the stage: who, X, z, which way he looks (0 to the seats)
  ['queen', -7.4, 5.2, -0.35], ['king', -8.2, 9.2, -0.9], ['slave', -7.0, 12.2, -1.2], ['piper', -6.4, -14.2, 0.5], ['dancer', -7.2, -6.0, 0.3], ['dancer', -8.6, -8.6, 0], ['dancer', -7.0, -10.9, -0.2], ['chorus', -9.2, 14.6, -0.7], ['chorus', -8.2, 16.4, -0.8],
]
export const MULES = [[-8.4, 21, -1.35], [-7.2, 24.4, -1.5]], BOWLS = [-9.3, -20.5]
export const sitters = [ // people who have sat down: [x, z, the way they look, height of the seat]
  ...[[0, -0.55], [0, 0.45], [3, 0.5], [4, -0.6], [6, 0.1], [9, -0.4], [10, 0.5]].map(([i, o]) => { const [x, z, t] = BENCHES[i]; return [r2(x + cos(t) * o), r2(z - sin(t) * o), t, 0.48] }),
]
const inside = ([x, z, w, d], a, c, more = 0.3) => abs(a - x) < w / 2 + more && abs(c - z) < d / 2 + more
export const benchBox = ([x, z, t]) => (abs(sin(t)) > 0.5 ? [x, z, 0.55, 2.4] : [x, z, 2.4, 0.55])
const COURT = [...HEDGES.map(([x, z]) => [x, z, 5.2, 0.95]), ...BENCHES.map(benchBox), ...LAMPS.map(([x, z]) => [x, z, 0.6, 0.6]), ...G.trees.xs.flatMap((x) => G.trees.zs.flatMap((z) => SIDES.map((s) => [x, s * z, 0.8, 0.8]))), ...G.nations.flatMap((x) => SIDES.map((s) => [x, s * G.trees.zs[0], 0.95, 0.95])),
  ...sitters.map(([x, z, t]) => [x + sin(t) * 0.5, z + cos(t) * 0.5, 0.7, 0.7])]
const ONSTAGE = [...PLAYERS.map(([who, X, z]) => (who === 'piper' || who === 'dancer' ? [X, z, 1.8, 1.8] : [X, z, 1.3, 1.3])), ...SIDES.map((s) => [-5.2, s * 27.6, 0.5, 0.5]), ...MULES.map(([X, z]) => [X, z, 2.2, 2.2]), [...BOWLS, 2.4, 2.4]]
// ---- heights
const rowY = (l, r) => l.y + T.rise * down((r - l.r) / T.deep + 1e-9)
const slope = (r) => max(T.walk[2], min(T.gallery.y, T.high.y - T.rise / 4 + (T.rise * (r - T.high.r)) / T.deep)) // the broad stairs to the gallery: a smooth slope through the middle of the steps, 0.75 m on the grid's diagonal
export const stairY = (X) => (X < 13.7 ? max(0, min(0.75, 0.1875 * (down((X - 12.34) / TREAD) + 1))) : min(T.walk[2], 0.75 + 0.18 * down((X - 13.7) / TREAD + 1e-6)))
export const templeY = (X) => min(T.temple.y, T.walk[2] + STEP * (down((X - T.temple.from) / TREAD + 1e-6) + 1))
const pyramid = (top, d) => (d <= 0 ? top : top - STEP * (down(d / TREAD) + 1))
export const courtY = (x, z) => { const d = min(x - G.col.x0 - 0.5, G.col.x1 - 0.5 - x, G.col.z - 0.5 - abs(z)); return d <= 0 ? W0 : max(0, W0 - STEP * (down(d / TREAD) + 1)) }
export const hallY = (x, z) => max(courtY(x, z), pyramid(G.hall.y, max(G.hall.front - x, abs(z) - G.hall.half)))
export const VIEWSEAT = { from: 13, angle: 0.42 } // the last of the knights' rows beside the middle stair, on the south, is open to walk on: one step down from the walk. Two rows would be a drop of 1.08
function theatre(x, z) {
  const X = T.cx - x, az = abs(z), r = hypot(X, z), S = T.stage, P = T.temple, W = T.walk
  if (X > -0.2 ? r > T.R + 0.75 && !(az < T.base + 0.6 && X < T.flat + 0.75) : az > 48.7) return 0
  // ---- the two side passages, the floor before the stage, the way up to the stage
  if (X > S.front && X < 0.35 && !(X < S.front + 2.04 && az < S.steps + 2.04)) return X > T.aditus[1] + 0.42 && X < -0.75 + (r < T.chairs ? 1.2 : 0) ? 0 : null
  if (X > S.front && X < 12.34 && r < T.chairs) return max(0, X < S.front + 2.05 ? pyramid(S.y, max(X - S.front, az - S.steps)) : 0)
  if (X <= S.front) {
    if (X > S.back + 0.95) { if (az > S.half - 0.4 || (X > S.front - 1.1 && az > S.steps)) return null; if (abs(az - 2.35) < 0.65 && X < S.back + 1.5) return null; return ONSTAGE.some((q) => inside(q, X, z)) ? null : S.y }
    if (az < T.royal.half - 0.42) return X > -13.2 ? S.y : max(W0, S.y - STEP * (down((-13.2 - X) / TREAD) + 1))
    return null
  }
  // ---- up the seats
  if (X < 0) return null
  if (az < T.stair - 0.15 && X >= T.chairs - 0.5 && X < W[0] + 0.4) return stairY(X)
  const a = atan2(z, X), aa = abs(a)
  const off = abs(r * sin(aa - pi / 4)) // up the broad stairs, half way round on both sides, to the gallery
  if (off < T.broad - 0.22 && r > W[1] - 0.8 && r < T.gallery.r + 0.9) return slope(r)
  if (r >= W[0] + 0.25 && r < W[1] - 0.3 && X > 1.7) return W[2]
  if (z > 0 && a < VIEWSEAT.angle - 0.02 && r > T.low.r + VIEWSEAT.from * T.deep + 0.3 && r < W[0] + 0.3) return r < W[0] ? rowY(T.low, r) : W[2]
  if (az < P.half - 0.35 && X > W[1] - 0.6) { // the temple
    if (X < P.from) return W[2]
    if (X < P.porch) return az < 4.2 ? templeY(X) : null
    if (X < P.cella + 0.7) { if (P.cols.some((c) => abs(z - c) < P.r * 1.4 + 0.24 && abs(X - P.colX) < P.r * 1.4 + 0.24)) return null; if (X < P.cella - 0.3) return az < 4.6 ? P.y : null; return az < P.door - 0.32 ? P.y : null }
    return X < P.statue - 1.35 && az < 4.25 && !(X < 43.1 && abs(az - 1.63) < 0.3) ? P.y : null
  }
  if (r > T.gallery.r + 0.88 && r < T.gallery.wall - 0.4 && X > 1.8 && az > P.half + 1.6) return T.shrines.some((s) => abs(a - s) * r < 1.5 && r > T.gallery.wall - 1.5) ? null : T.gallery.y
  return null
}
function hall(x, z) { // inside the Senate hall
  const H = G.hall, az = abs(z)
  if (x < H.x0 + H.wall + 0.35) return az < H.door - 0.3 ? H.y : null
  if (az > H.half - H.wall - 0.4 || x > H.x1 - 1.0) return null
  if (x < 80 && abs(az - 1.64) < 0.3) return null
  if (x > 86.4 && (abs(az - 5.6) < 0.55 || (abs(az - 3.5) < 0.35 && x > 86.7))) return null
  if (x < H.tribunal) return az < 2.6 || x < H.x0 + 1.75 ? H.y : null
  if (inside([H.statue, 0, 1.8, 1.8], x, z) || SIDES.some((s) => inside([85.2, s * 2.6, 0.8, 0.8], x, z))) return null
  return max(H.y, pyramid(H.y + 0.51, max(H.tribunal + 0.68 - x, az - H.dais)))
}
// The floor's height at (x, z), or null where nobody can stand. One height for each spot.
export function height(x, z) {
  if (abs(x) > 101 || abs(z) > 60) return null
  if (x < G.x0) return theatre(x, z)
  const az = abs(z), Q = G.hundred, H = G.hall, P = G.passage
  if (az > G.z + 0.1 || x > G.x1 + 0.02) return 0
  if (z < -G.outer - 0.35) { // the hundred columns
    if (HALLBENCHES.some(([a, c]) => inside([a, c, 2.4, 0.6], x, z))) return null
    if (HUNDRED.some(([a, c]) => abs(x - a) < Q.r * 1.3 + 0.18 && abs(z - c) < Q.r * 1.3 + 0.18) || x < G.x0 + 0.7 || x > G.x1 - 0.7) return null
    return z > Q.zs[1] - 0.3 ? W0 : z > Q.zs[0] - 0.3 ? W0 - STEP : z > Q.zs[0] - 0.3 - TREAD ? STEP : 0
  }
  if (z < -G.inner + 0.35 && z > -G.outer - 0.36 && !(x > G.east)) return abs(x - G.gate.x) < G.gate.half - 0.32 ? W0 : null
  if (az > G.inner - 0.35 || (z < -33 && abs(abs(x - G.gate.x) - G.gate.half - 0.05) < 0.35)) return null
  if (x > G.east - 0.35) {
    if (z > P.z0 + 0.35 && z < P.z1 - 0.35) return x < 87.73 ? W0 : max(0, W0 - STEP * (down((x - 87.73) / TREAD) + 1))
    const d = abs(az - G.recess.z)
    if (d < G.recess.half - 0.35 && x < G.recess.deep - 1.05) return x < 78.7 && abs(d - 1.9) < 0.55 ? null : W0
    return az < H.half ? hall(x, z) : null
  }
  if (x < G.x0 + 0.44) return az < T.royal.half - 0.3 ? W0 : null
  if (WALKCOLS.some(([a, c]) => abs(x - a) < 0.68 && abs(z - c) < 0.68)) return null
  if (STATUES.some(([, a, c]) => abs(x - a) < 0.78 && abs(z - c) < 0.78)) return null
  if (H.cols.some((c) => abs(z - c) < 0.8 && abs(x - H.colX) < 0.8)) return null
  if (COURT.some((q) => inside(q, x, z)) || G.fountains.some(([a, c, r]) => hypot(x - a, z - c) < r + 0.3)) return null
  return hallY(x, z)
}
// ---- Solid parts as turned boxes: [x, z, width, depth, from, to, turn].
const boxes = { theatre: [], seats: [], portico: [], garden: [], curia: [], shut: [], shutCuria: [] }
{
  const { theatre: B, seats: S, portico: P, garden: Y, curia: C } = boxes, put = (l, X0, X1, z0, z1, y0, y1) => l.push([r2(T.cx - (X0 + X1) / 2), r2((z0 + z1) / 2), r2(X1 - X0), r2(z1 - z0), y0, y1])
  const ring = (l, a, r0, r1, half, y0, y1) => { const [x, z] = on(a, (r0 + r1) / 2); l.push([r2(x), r2(z), r2(r1 - r0), r2(2 * half), r2(y0), r2(y1), +a.toFixed(4)]) }
  const a0 = asin(T.base / T.R), w = (pi / 2 - a0) / T.bays
  for (const s of SIDES) {
    for (let i = 0; i < T.bays; i++) ring(B, s * (a0 + (i + 0.5) * w), T.gallery.wall, T.R, 1.8, 0, T.tiers[4])
    put(B, S0(-16.25), S0(-4), min(s * T.hall.z0, s * T.hall.z1), max(s * T.hall.z0, s * T.hall.z1), 0, T.hall.top)
    put(B, -16.25, -11.4, min(s * T.royal.half, s * 28.6), max(s * T.royal.half, s * 28.6), 0, T.stage.top)
    put(B, -4.1, 0, min(s * T.tribunal.z0, s * T.tribunal.z1), max(s * T.tribunal.z0, s * T.tribunal.z1), 4.3, 5.6)
    put(B, P0().porch, P0().cella, min(s * 5, s * 5.3), max(s * 5, s * 5.3), 8, 14); put(B, P0().cella, P0().cella + 0.6, min(s * 1.6, s * 5.3), max(s * 1.6, s * 5.3), 8, 20); put(B, P0().cella, T.flat, min(s * 4.7, s * 5.3), max(s * 4.7, s * 5.3), 8, 20)
    for (let k = 0; k < T.low.rows; k += 2) for (let i = 0; i < 6; i++) { const r = T.low.r + k * T.deep, g = asin(T.channel / r), h = (pi / 2 - g) / 6, a = s * (g + (i + 0.5) * h); if (s > 0 && k + 1 >= VIEWSEAT.from && abs(a) < VIEWSEAT.angle + h / 2) continue; ring(S, a, r, r + 2 * T.deep, r * h * 0.5, 0, T.low.y + k * T.rise + 0.2) }
    for (let k = 0; k < T.high.rows; k += 2) for (let i = 0; i < 9; i++) { const r = T.high.r + k * T.deep, g = asin(5.4 / r), h = (pi / 2 - g) / 9, a = s * (g + (i + 0.5) * h); if (abs(abs(a) - pi / 4) < h / 2 + 0.03) continue; ring(S, a, r, r + 2 * T.deep, r * h * 0.5, 0, T.high.y + k * T.rise + 0.2) }
    for (let i = 0; i < 5; i++) ring(S, s * (0.36 + i * 0.22), 9.1, 13.6, 1.3, 0, 1.2)
  }
  function S0(v) { return v } function P0() { return T.temple }
  put(B, T.stage.back - 0.1, T.stage.back, -28, -T.royal.half, 0, 8); put(B, T.stage.back - 0.1, T.stage.back, T.royal.half, 28, 0, 8)
  for (const c of T.temple.cols) put(B, T.temple.colX - 0.58, T.temple.colX + 0.58, c - 0.58, c + 0.58, 8, 19)
  put(S, T.temple.statue - 1, T.flat, -1.4, 1.4, 11, 16.4)
  for (const [X, z, a, d] of ONSTAGE) put(S, X - a / 2, X + a / 2, z - d / 2, z + d / 2, 1, 3.4)
  for (const s of SIDES) put(S, T.stage.back + 0.55, T.stage.back + 1.1, s * 2.35 - 0.3, s * 2.35 + 0.3, 1, 7)
  for (const s of T.shrines) ring(S, s, 45.4, 46.6, 1.2, 14.7, 18.6)
  for (const a of galleryCols) ring(B, a, 42.05, 42.65, 0.3, 14.7, 19)
  const wall = (l, x0, x1, z0, z1, y0, y1) => l.push([r2((x0 + x1) / 2), r2((z0 + z1) / 2), r2(x1 - x0), r2(z1 - z0), y0, y1]), g = G.gate, H = G.hall, R = G.recess, i = G.inner, o = G.outer
  wall(P, G.x0, g.x - g.half, -o, -i, 0, G.top); wall(P, g.x + g.half, G.x1, -o, -i, 0, G.top); wall(P, G.x0, G.x1, i, G.z, 0, 7.5)
  wall(P, G.x1 - 9, G.x1, G.passage.z1, -R.z - R.half, 0, 6.5); wall(P, G.east, G.x1, G.passage.z1, -R.z - R.half, 0, 6.5); wall(P, G.east, G.x1, R.z + R.half, i, 0, 6.5)
  for (const s of SIDES) { wall(P, R.deep - 0.75, G.x1, s * R.z - R.half, s * R.z + R.half, 0, 6.5); wall(P, G.east, G.x1, min(s * H.half, s * (R.z - R.half)), max(s * H.half, s * (R.z - R.half)), 0, 6.5); for (const e of SIDES) wall(P, 77.75, 78.25, s * R.z + e * 1.9 - 0.25, s * R.z + e * 1.9 + 0.25, 0, 5.3)
    wall(P, H.x0, H.x0 + H.wall, min(s * H.door, s * H.half), max(s * H.door, s * H.half), 0, 12); wall(P, H.x0, H.x1, min(s * (H.half - H.wall), s * H.half), max(s * (H.half - H.wall), s * H.half), 0, 12)
    wall(C, H.x0 + 2.05, H.tribunal - 0.1, min(s * 2.95, s * 7), max(s * 2.95, s * 7), 0, 2.4); wall(C, 84.85, 85.55, s * 2.6 - 0.35, s * 2.6 + 0.35, 2, 3) }
  wall(P, H.x1 - 0.6, H.x1, -H.half, H.half, 0, 12); wall(C, H.statue - 0.9, H.statue + 0.9, -0.9, 0.9, 1.7, 6.8)
  for (const c of H.cols) wall(P, H.colX - 0.55, H.colX + 0.55, c - 0.55, c + 0.55, 0, 9)
  for (const [x, z] of WALKCOLS) wall(P, x - 0.42, x + 0.42, z - 0.42, z + 0.42, 0, 6)
  for (const [x, z] of HUNDRED) wall(P, x - 0.27, x + 0.27, z - 0.27, z + 0.27, 0, 5)
  for (const [, x, z] of STATUES) wall(P, x - 0.45, x + 0.45, z - 0.45, z + 0.45, 0, 3.8)
  const tops = [...HEDGES.map(() => 0.7), ...BENCHES.map(() => 0.5), ...LAMPS.map(() => 2.6), ...range(G.trees.xs.length * 4).map(() => 6), ...range(G.nations.length * 2).map(() => 3.4), ...sitters.map(() => 1.9)]
  COURT.forEach(([x, z, w, d], k) => wall(Y, x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, tops[k]))
  for (const [x, z, r] of G.fountains) { wall(Y, x - r, x + r, z - r * 0.7, z + r * 0.7, 0, 1.6); wall(Y, x - r * 0.7, x + r * 0.7, z - r, z + r, 0, 1.6) }
  // the doors that stand in until the inside has loaded
  wall(boxes.shut, G.x0 - 0.6, G.x0 - 0.2, -T.royal.half, T.royal.half, 0, 5); for (const s of SIDES) put(boxes.shut, T.aditus[1], T.aditus[0], s * 47.55 - 0.2, s * 47.55 + 0.2, 0, 5)
  wall(boxes.shutCuria, H.x0 + 0.2, H.x0 + 0.5, -H.door, H.door, 1.7, 7)
}
// ---- The crowd (kit/crowd.js), in the clothes of 49 BC: senators on the floor before the stage, fourteen rows of knights, then citizens with women among them, the poor on the gallery.
const row = (r, y, from, to, clear, more) => ({ y, line: range(61).map((i) => on(from + ((to - from) * i) / 60, r)), free: (x, z) => { const X = T.cx - x, a = atan2(z, X); return X > 0.55 && clear(a, abs(z), z) }, ...more })
const beside = (list, r, half) => (a) => !list.some((q) => abs(a - q) * r < (abs(abs(q) - pi / 4) < 0.01 && r > 30 ? T.broad : half) + 0.38)
const rows = () => [
  ...[9.75, 11.15, 12.55].map((r, k) => row(r, 0.45, -1.3, 1.3, (a, az) => az > 2.8, { rank: 'senator', first: 0, full: 0.97, keep: true })),
  ...range(T.low.rows).map((k) => { const r = T.low.r + T.deep * k + 0.6, ok = beside(T.lowStairs, r, T.aisle); return row(r, T.low.y + T.rise * k, -1.56, 1.56, (a, az, z) => az > T.channel + 0.5 && ok(a) && !(k >= VIEWSEAT.from && z > 0 && a < VIEWSEAT.angle + 0.5 / r), { rank: 'knight', first: 0.1 + 0.02 * k, mix: 0.05 + 0.01 * k }) }),
  ...range(T.high.rows).map((k) => { const r = T.high.r + T.deep * k + 0.6, ok = beside(T.highStairs, r, T.aisle), door = beside(T.doors, r, 1.1); return row(k ? r : r + 0.13, T.high.y + T.rise * k, -1.56, 1.56, (a, az) => az > T.temple.half + 0.6 && ok(a) && (k > 4 || door(a)), { rank: k % 4 === 2 ? 'woman' : 'citizen', knee: k ? 1 : 0.42, first: 0.4 + 0.03 * k, mix: 0.25 + 0.03 * k }) }),
  row(T.gallery.r + 0.95, T.gallery.y, -1.5, 1.5, (a, az) => az > 7.2 && beside([-pi / 4, pi / 4, ...T.shrines], 43, 1.5)(a), { rank: 'poor', stand: true, full: 0.3, first: 0.8, mix: 0.3, glow: 0.3 }),
  row(T.walk[1] - 0.75, T.walk[2], -1.4, 1.4, (a, az) => az > 5.5 && beside([-pi / 4, pi / 4], 30, 1.5)(a), { rank: 'citizen', stand: true, full: 0.07, first: 0.4, mix: 0.4 }),
]
const extra = SIDES.flatMap((s) => [16.6, 18.2, 19.8].map((z, i) => ({ x: T.cx + 1.7, y: T.tribunal.y + 0.45, z: s * z, yaw: s > 0 ? pi * 0.9 : pi * 0.1, rank: i === 1 ? 'senator' : s > 0 ? 'senator' : 'woman', when: 0.2 })))
const walked = () => { const at = []; for (let X = -10; X < 45; X += 1.5) for (const z of [-1, 1]) at.push(place(X, z)); for (let a = -1.45; a < 1.5; a += 0.05) at.push(on(a, 29.4), on(a, 44.4)); for (const a of [0.12, 0.25, 0.38]) at.push(on(a, 27.4)); for (let r = 31; r < 43; r += 1) at.push(on(pi / 4, r), on(-pi / 4, r)); return at.filter(([x, z]) => height(x, z) !== null) }
export const crowd = {
  empty: 0, tenth: 0.1, ordinary: 0.7, full: 1, far: 140, none: 240, rows,
  options: { seed: 55, turn: 1, triangles: 24000, extra, favour: (x, y, z) => 0.12 * (z < 0 ? 1 : 0), views: [{ at: walked(), close: 2, middle: 6, side: 13 }, { at: range(12).map((i) => [T.cx + 6, -22 + 4 * i]), close: 2, middle: 6, side: 12 }] },
}
export const seats = [ // free places for the game: [x, z, the way they look, height of the seat]
  ...BENCHES.flatMap(([x, z, t]) => [-0.6, 0.6].map((o) => [r2(x + cos(t) * o), r2(z - sin(t) * o), t, 0.48])).filter(([x, z]) => !sitters.some(([a, c]) => hypot(x - a, z - c) < 0.8)),
  ...SIDES.flatMap((s) => [-3, -1, 1, 3].map((o) => [82.75, r2(s * G.recess.z + o), -pi / 2, W0 + 0.46])),
  ...[0.13, 0.17, 0.21, 0.25, 0.34, 0.38].map((a) => { const [x, z] = on(a, T.low.r + 13 * T.deep + 0.6); return [r2(x), r2(z), +(pi / 2 + a).toFixed(3), r2(T.low.y + 13 * T.rise)] }),
]
const outside = [{ piece: 'theatre' }, { piece: 'portico' }], within = [{ piece: 'seats' }, { piece: 'garden' }, { piece: 'curia' }]
const people = [ // [x, z, yaw, y]: strolling, talking, looking at each other
  [14.6, 0.7, -pi / 2], [16.2, -0.9, pi / 2], [33, 1.4, 1.2], [34.2, 0.9, -1.4], [47.6, -1.6, -1.5], [2.4, -2.1, 1.3], [8.2, 11.4, 0.6], [9.3, 12.2, -2.4], [39.6, -12.6, 2.4], [40.5, -13.7, -0.6], [52, 11.4, -1.7], [21, 22.6, 1.5], [44.8, -22.8, -1.6], [46.2, -22.4, 1.5], [67.4, 3.4, 1.8],
  [20.9, -8.1, 1.2], [21.8, -7.7, -1.9], [27.6, 14.1, 2.6], [28.4, 13.6, -0.5], [21.4, 7.9, 1.7], [46.4, 9.6, 1.5], [47.3, 9.9, -1.6], [5.2, -12.3, -1.5], [6.1, -12.0, 1.4], ...SIDES.flatMap((s) => { const a = s * (asin(T.base / T.R) + (18.5 * (pi / 2 - asin(T.base / T.R))) / T.bays), p = on(a, T.R - 3.6).map(r2), q = on(a, T.R + 0.75).map(r2); return [[...p, atan2(-cos(a), sin(a)), 0], [...q, atan2(cos(a), -sin(a)), 0]] }), // the last two pairs: a seller of places at his stall by each side passage, and a buyer
  [-20.6, -11.4, 0.2, W0], [-20.2, -9.6, 3.1, W0], [6.8, -30.6, 1.5, W0], [36.4, -31.2, -1.5, W0], [48.8, 30.6, 1.6, W0], [19.6, 31, -1.6, W0], [20.9, 31.4, 1.7, W0], [74.6, 18.6, 0.4, W0], [80.4, -15.4, pi / 2, W0], [31.2, -36.6, 0.5, W0], [2.2, -39.6, 1.5, W0 - STEP], [12.4, -36.4, -1.6, W0], [83.6, -31.4, -1.6, W0], [-20, 30.4, 0.3, W0], [75.2, 2.8, -1.4, 1.7],
]
export const ways = [
  { name: 'Through the hundred columns', at: [G.gate.x, -G.z], wide: 2 * G.gate.half, high: G.gate.high, sill: W0, facing: 'n', to: 'garden', basis: 'likely', was: null, why: 'the marble plan shows a hall of columns with a street before it on this side; Stanford’s study calls it a formal, perhaps the main, entrance' },
  { name: 'From the four temples', at: [G.x1, -31.45], wide: 4.2, high: 4.4, sill: W0, facing: 'e', to: 'garden', basis: 'likely', was: null, why: 'the marble plan shows a passage at this corner' },
  { name: 'North side passage of the theatre', at: [-38, -48.75], wide: 3.6, high: 4.6, sill: 0, facing: 'n', to: 'theatre', basis: 'likely', was: null, why: 'between the end of the seats and the stage, as in every Roman theatre' },
  { name: 'South side passage of the theatre', at: [-38, 48.75], wide: 3.6, high: 4.6, sill: 0, facing: 's', to: 'theatre', basis: 'likely', was: null, why: 'the same, on the other side' },
]
export const wrong = [ // the entrances guessed by the old map, in this model's axes
  { at: [-88.75, 0], why: 'the base of the temple of Venus closes this side' }, { at: [32.5, 41.88], why: 'shops stood here, walled off from the garden on the marble plan' },
]
// What to load. In the garden the theatre's inside stays in its far version behind closed doors; in the theatre the garden and the hall do.
export const draw = {
  change: 150, far: { theatre: 'far', seats: 'far', portico: 'far', garden: 'far', shut: 'far', shutCuria: 'far' },
  waiting: { theatre: 'near', portico: 'near', seats: 'far', garden: 'far', shut: 'near', shutCuria: 'near' },
  inTheatre: { theatre: 'near', portico: 'near', seats: 'near', garden: 'far', shutCuria: 'near' }, inGarden: { theatre: 'near', portico: 'near', garden: 'near', curia: 'near', seats: 'far', shut: 'near' },
  fromTop: { above: 8.2, theatre: 'near', portico: 'near', seats: 'near', garden: 'near', shutCuria: 'near' }, // from the walk upwards one looks down into the garden: load its near version there, all but the inside of the Senate hall
  doors: { shut: 'the stage house’s door to the garden and the gates of the two side passages', shutCuria: 'the Senate hall' },
}
export default {
  before: 'pompey.jpg', r: 104, size: { T, G }, crowd, seats, ways, wrong, draw, boxes,
  place: { x: -531.25, z: -188.75, yaw: 0, w: 177.5, d: 97.5 },
  views: [
    { from: [0.75, 0.62, 1], aim: [2, 0, 0], fit: 150, wide: 210 },
    { from: [-1, 0.2, 0.5], aim: [-52, 9, 4], fit: 84, wide: 130 },
    { from: [1, 0.42, 0.12], aim: [-34, 6, 0], fit: 92, wide: 130 },
    { from: [0.35, 0.12, -1], aim: [28, 4, -36], fit: 44, wide: 90 },
    { from: [-0.5, 0.05, 1], aim: [-68, 9, 34], fit: 30, wide: 60 },
  ],
  outside: [...outside, ...within], people,
  signs: {}, doors: { theatre: [[-38, 47.6], [-38, -47.6], [-24, 0]], portico: [[G.gate.x, -34.4], [87, -31.4], [77.9, 0]] },
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 100, ground: true, put: [...outside, ...within], floor: height, people,
    views: [
      { name: 'At Venus’s steps: seats, stage, garden, Senate', at: place(29.1, 0.3).map(r2), look: [10, 0, 0], fov: 80, crowd: 1 },
      { name: 'On the stage, a full house', at: [-34.4, -1.6], look: [-72, 10.4, 3], fov: 84, crowd: 1, cheer: 0.3 },
      { name: 'In by the south passage', at: [-37.7, 13.9], look: [-52, 6.4, -4], fov: 80 },
      { name: 'A seat among the knights', at: on(0.3, 27.4).map(r2), look: [-29, 3.4, -4], fov: 80 },
      { name: 'The avenue of planes', at: [57.2, 0.9], look: [-20, 7.4, -0.6], fov: 70 },
      { name: 'By sleeping Maro', at: [26.9, -6.6], look: [23.6, 1.5, -11.6], fov: 74 },
      { name: 'The Senate hall', at: [80.6, 1.2], look: [86.6, 4.2, -0.1], fov: 82 },
    ],
    entrances: [{ name: 'Through the hundred columns', at: [G.gate.x, -43.4] }, { name: 'From the four temples', at: [90, -31.4] }, { name: 'North side passage', at: [-37.9, -50] }, { name: 'South side passage', at: [-37.9, 50] }],
    quests: [
      { name: 'Four letters over the columns', at: place(20.2, 1.4).map(r2), why: 'Consul for the third time: is it tertium or tertio? Rome’s learned men fell out, and Cicero’s advice was to carve only TERT. The story comes from a letter of Tiro himself. Ask him about it.' },
      { name: 'The bench by sleeping Maro', at: [28.4, -12.6], why: 'Shade, running water, and everybody only here to be seen. The best place in Rome to meet someone by chance, on purpose.' },
      { name: 'Before Pompey’s statue', at: [84.3, 1.0], why: 'The Senate is sitting outside the old city line, so that Pompey may attend with his command. Somebody left a tablet under a bench.' },
      { name: 'The small door', at: [-20.9, 32.4], why: 'Said to lead to Pompey’s own house. Porters come and go with sealed chests, and nobody will say where they are bound.' },
      { name: 'At the painted door', at: [-34.9, 10.6], why: 'The players come and go through it, masks under their arms. One of them lost his voice at the opening, before forty thousand people, and has a grudge or a secret to sell.' },
      { name: 'Felicity’s corner, top of the seats', at: on(0.393, 44.2).map(r2), why: 'The highest spot in this part of Rome. You see who enters the garden, who leaves the Senate hall, and who follows them.' },
    ],
    light: { day: { hemiI: 1.32, lamp: 0.15, fogNear: 150, fogFar: 420 }, dusk: { lamp: 1.1, fogNear: 140, fogFar: 400 } },
  },
}
