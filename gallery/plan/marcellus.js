// The Theatre of Marcellus by the Tiber, as Augustus opened it in 13 BC: measures (the model reads them from here), floor, solid parts, viewpoints and quest spots. Real plan at 0.55, height at 0.62.
// Model axes: the middle of the lot (81.25 x 62.5) is the origin; the curve looks to -z (to the Capitol), the back of the stage and the river gate to +z.
// The theatre is round about the point (0, cz). `own` turns model metres into its own: X to the right as you look from the stage at the seats is -x there; Z grows from the stage line towards the top of the seats.
const { PI: pi, abs, hypot, min, max, sin, cos, atan2, sqrt } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1], r2 = (v) => +v.toFixed(2)
export const T = {
  cz: 4.95, R: 35.6, bays: 41, wall: 1.3, back: 3.1, half: 0.84, // 41 arches, as there were; depth of the arcade behind them
  low: { y0: 0, y1: 5.5, sill: 0, crown: 4.55 }, ent1: 1.05, mid: { y0: 7.0, y1: 11.9, sill: 7.45, crown: 11.0 }, ent2: 0.9, attic: 12.8, top: 20.4, // storeys: Doric, Ionic, closed attic with Corinthian pilasters
  floor: 10.0, seats1: { r: 10.6, y: 0.62, rows: 13 }, seats2: { r: 24.9, y: 8.2, rows: 8 }, deep: 0.94, rise: 0.46, walk: [22.82, 24.9, 6.14],
  gallery: { r: 32.42, y: 11.9, col: 32.75, wall: 34.3, order: 4.4, top: 18.9 }, stair: 1.3, aisles: [-1.22, -0.72, 0.72, 1.22],
  aditus: 3.7, stage: { front: -3.7, back: -8.9, y: 1.19, half: 20, n: 7, tread: 0.34, stairs: 7.2, wide: 1.5 },
  house: { back: -12.4, half: 23.4, top: 15.4, door: 1.35, high: 4.4 }, hall: { x0: 23.4, x1: 39.6, z0: -4.1, z1: -16.4, eave: 8.6 },
  terrace: { half: 22, z: -15.4, deep: 10.4, gate: 2.3, wall: 1.5 }, shrine: { x: 8.6, z: -18.5, w: 5.0, d: 5.6 }, porch: { z: -14.3, xs: [2.4, 5.2, 8.0], high: 5.6 },
}
export const own = (x, z) => [-x, T.cz - z], out = (X, Z) => [-X, T.cz - Z]
export const PLAYERS = [[10.4, -6.2], [12.8, -6.8], [15.6, -5.9]] // to one side: the way from the royal door to the stairs is free
const S = T.stage, H = T.house, Y = T.terrace, L = T.seats1
export const rim = (n = 24) => range(n + 1).map((i) => { const a = (pi * i) / n; return [Y.half * cos(a), Y.z - Y.deep * sin(a)] }) // the curved wall behind the stage
export const stairY = (r) => max(0, min(T.walk[2], ((r - (L.r - 1.2)) / T.deep) * T.rise))
export const TIGER = [-13.6, -15.2], CHAIR = [2.6, 7.6]
export function height(x, z) {
  const [X, Z] = own(x, z), a = abs(X), r = hypot(X, Z)
  if (a > 41.6 || z > 32.4 || z < -32.2 || (Z > 0 && r > T.R + 1.25)) return 0
  if (Z > 0.4 || (Z > -0.2 && r < 9)) { // inside the round
    if (hypot(X - CHAIR[0], Z - CHAIR[1]) < 1.2 || hypot(X - CHAIR[0] - 1.6, Z - CHAIR[1] + 0.5) < 0.85) return null
    if (a < T.stair - 0.45 && r > 8.9 && r < T.walk[0] + 0.7) return stairY(r)
    if (r < 9) return 0
    if (r > T.walk[0] + 0.35 && r < T.walk[1] - 0.4 && Z > 3) return T.walk[2]
    return null
  }
  if (Z > -T.aditus + 0.4) { // the open way between seats and stage, out at both ends
    if (abs(a - S.stairs) < S.wide - 0.3 && Z < S.front + S.n * S.tread) return max(0, S.y - 0.17 * Math.floor((Z - S.front) / S.tread + 1))
    if (abs(a - S.stairs) < S.wide + 0.35 && Z < S.front + S.n * S.tread + 0.2) return null
    return Z > -0.4 && a > 9 ? null : a > T.R - 1.9 && (Z > -0.75 || Z < -3.05) ? null : 0
  }
  if (Z > S.front - 0.4) return abs(a - S.stairs) < S.wide - 0.3 ? S.y : null
  if (PLAYERS.some(([p, q]) => hypot(X - p, Z - q) < 1.3)) return null
  if (Z > S.back + (a < 2.7 ? 1.15 : 2.0)) return a < S.half - 0.5 ? S.y : null
  if (Z > H.back - 0.4) return a < H.door - 0.14 ? S.y - 0 : null // through the royal door
  if (Z > H.back - 0.4 - S.n * S.tread) return a < H.door + 0.1 ? max(0, S.y - 0.17 * Math.floor((H.back - 0.4 - Z) / S.tread + 1)) : a < H.half + 0.4 ? null : a < 41.6 ? null : 0
  // the terrace behind it
  const q = sqrt((X / Y.half) ** 2 + ((min(Y.z, Z) - Y.z) / Y.deep) ** 2)
  for (const s of SIDES) if (abs(X - s * T.shrine.x) < T.shrine.w / 2 + 0.75 && abs(Z - T.shrine.z) < T.shrine.d / 2 + 0.95) return null
  if (hypot(X - TIGER[0], Z - TIGER[1]) < 1.9) return null
  if (a > 1.9 && a < T.porch.xs[2] + 0.9 && Z > T.porch.z - 0.75) return null
  if (a > T.hall.x0 - 0.5 && Z > T.hall.z1 - 3.4) return null
  if (a < Y.gate - 0.6) return 0
  return q < 0.93 ? (Z > H.back - 0.9 ? null : 0) : q < 1.08 && Z < Y.z + 2 ? null : 0
}
const boxes = { outer: [], house: [], seats: [], show: [] }, put = (l, X, Z, w, d, y0, y1, t = 0) => { const [x, z] = out(X, Z); l.push([r2(x), r2(z), w, d, y0, y1, t]) }
for (const i of range(26)) { const a = -pi / 2 + (pi * (i + 0.5)) / 26, r = 33.4; put(boxes.outer, r * sin(a), r * cos(a), 4.1, 4.4, 0, T.top, r2(a)); for (const [q, h] of [[12.5, 1.5], [16, 3.4], [19.5, 5], [22, 6], [27, 9], [30, 11]]) if (!(abs(a) < 0.13 && q < 23)) put(boxes.seats, q * sin(a), q * cos(a), q * 0.12, 3.2, 0, h, r2(a)) }
put(boxes.seats, 0, (S.front + S.back) / 2, 2 * S.half, S.front - S.back, 0, S.y)
for (const s of SIDES) {
  put(boxes.house, s * (H.door + H.half) / 2, (S.back + H.back) / 2 - 0.2, H.half - H.door, S.back - H.back, 0, H.top); put(boxes.house, s * (T.hall.x0 + T.hall.x1) / 2, (T.hall.z0 + T.hall.z1) / 2, 16.2, 12.3, 0, 11)
  put(boxes.house, s * T.shrine.x, T.shrine.z, 5, 5.6, 0, 7); const p = rim(); for (const i of range(24)) { const X = (p[i][0] + p[i + 1][0]) / 2, Z = (p[i][1] + p[i + 1][1]) / 2; if (abs(X) > Y.gate + 0.4 && s > 0) put(boxes.house, X, Z, hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), 0.5, 0, Y.wall, r2(atan2(-(p[i + 1][1] - p[i][1]), p[i + 1][0] - p[i][0]))) }
}
put(boxes.house, 0, (S.back + H.back) / 2, 2 * H.door, S.back - H.back, S.y + H.high, H.top); put(boxes.show, TIGER[0], TIGER[1], 2.6, 1.8, 0, 2)
const outside = ['outer', 'house', 'seats', 'show'].map((piece) => ({ piece }))
const people = [[4, -35, 0.4], [-9, -36.5, 0.2], [12, -34, -0.6], [1.2, 33.4, 3.0]]
export default {
  r: 54, outside, people, boxes, floor: () => 0,
  views: [
    { from: [0.5, 0.2, -1], aim: [0, 8, -4], fit: 46, wide: 84 }, { from: [0.12, 0.05, -1], aim: [0, 9, -20], fit: 26, wide: 50 }, { from: [0.4, 0.55, 1], aim: [0, 6, 2], fit: 52, wide: 86 },
    { from: [0.35, 0.02, -1], aim: [4, 5.6, -30], fit: 8, wide: 17 }, { from: [-1, 0.8, -0.5], aim: [0, 6, 0], fit: 52, wide: 88 },
  ],
  inside: {
    r: 56, put: outside, ground: true, floor: height,
    views: [
      { name: 'From the stage', at: [-1.7, 11.2], look: [0, 6.5, -20], fov: 72 }, { name: 'From the middle walk', at: [0, -18.4], look: [0, 6, 14], fov: 70 }, { name: 'Below the curve', at: [6, -41], look: [0, 9.5, -28], fov: 66 },
      { name: 'The river gate', at: [0, 34.5], look: [0, 6, 10], fov: 66 }, { name: 'The tiger', at: [12.4, 25.0], look: [13.6, 1, 20.2], fov: 58 },
    ],
    entrances: [{ name: 'River gate', at: [0, 33.6] }, { name: 'Way beside the stage, east', at: [39.8, 6.8] }, { name: 'Way beside the stage, west', at: [-39.8, 6.8] }],
    quests: [{ name: 'Before the stage', at: [0, 2.5], why: 'Every seat can hear a whisper from here.' }, { name: 'On the stage', at: [-3, 11.4], why: 'A rehearsal, and somebody forgets his line.' }, { name: 'The middle walk', at: [0, -18.9], why: 'High enough to see who comes in, and from where.' }, { name: 'Between the two small temples', at: [0, 23.6], why: 'Quiet, near the river gate. A place to wait.' }],
    people: [[-2.4, 10.4, 3.0], [3.4, 1.6, 2.8], [0.4, -18.9, 0]], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
