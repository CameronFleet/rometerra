// The Temple of the Deified Trajan and Plotina, behind Trajan's Column: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints.
// Metres. The middle of the lot (32.5 x 35) is the origin, y = 0 its floor; +z the front and the northern porch of the Column's court, 7 m beyond the lot. The real one at about 0.7, like its neighbours.
const { abs, floor, hypot } = Math
const SIDES = [1, -1]
export const D = {
  w: 32.5, d: 35, rise: 0.1625, tread: 0.4, steps: 18,
  podium: { x: 11.2, back: -17.0, front: 10.0 }, stair: { half: 9.5, front: 17.1 },
  cols: { xs: [-10, -6.1, -2.15, 2.15, 6.1, 10], z: 8.95, second: 5.0, sides: [5.0, 1.05, -2.9, -6.85, -10.8, -14.75], h: 12.2, r: 0.7 }, // 17.7 m with foot and capital, 2 m thick at the foot: here 12.2 and 1.4
  room: { x: 7.1, front: 1.2, back: -16.6, thick: 0.8, door: { half: 1.9, high: 7.2 } },
  beams: { x: 10.62, front: 9.57, back: -16.7, high: 2.35 }, slope: 0.36, out: 0.9, lean: 0.36,
}
D.high = D.steps * D.rise; D.foot = D.podium.front + (D.steps - 1) * D.tread; D.top = D.high + D.cols.h; D.eave = D.top + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
const Y = (z) => (z > D.foot ? 0 : z > D.podium.front ? D.high - D.rise * (floor((z - D.podium.front) / D.tread) + 1) : D.high)
export const incense = { x: 0, z: 3.0 } // the burner before the door
export const men = { priest: { x: -1.15, z: 3.0, yaw: 1.5 }, rope: { x: 4.75, z: 8.95, yaw: 1.57 }, clerk: { x: 4.4, z: 7.0, yaw: 0.75 } } // two men measure a column with a rope
export function height(x, z) { // the steps and the porch between the columns; null where nobody can stand
  const a = abs(x), P = D.podium, c = D.cols
  if (a > P.x + 0.7 || z < P.back - 0.7) return 0
  if (z > D.foot) return a > D.stair.half - 0.3 && z < D.stair.front + 0.6 ? null : 0
  if (Object.values(men).some((q) => hypot(x - q.x, z - q.z) < 0.6) || hypot(x - incense.x, z - incense.z) < 0.7) return null
  if (z > P.front) return a < D.stair.half - 0.35 ? Y(z) : null
  if (z < D.room.front + 0.5 || a > 9.0) return null
  return [c.z, c.second].some((q) => abs(z - q) < 1.15 && c.xs.some((u) => abs(x - u) < 1.15)) ? null : D.high
}
const boxes = { podium: [], temple: [], roof: [], people: [] }
{
  const P = D.podium, S = D.stair, c = D.cols, R = D.room, B = D.beams
  boxes.podium.push([0, (P.front + P.back) / 2, 2 * P.x + 0.5, P.front - P.back, 0, D.high])
  for (const s of SIDES) { boxes.podium.push([s * (S.half + P.x) / 2, (P.front + S.front) / 2, P.x - S.half, S.front - P.front, 0, D.high]); for (const z of c.sides) boxes.temple.push([s * 10, z, 1.7, 1.7, D.high, D.top]) }
  for (const x of c.xs) { boxes.temple.push([x, c.z, 1.7, 1.7, D.high, D.top]); if (abs(x) < 9) boxes.temple.push([x, c.second, 1.7, 1.7, D.high, D.top]) }
  boxes.temple.push([0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, D.high, D.top], [0, R.back + 0.35, 2 * B.x - 0.3, 0.7, D.high, D.top])
  boxes.roof.push([0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, D.top, D.eave + 1.6])
  for (const q of Object.values(men)) boxes.people.push([q.x, q.z, 0.7, 0.7, D.high, D.high + 2])
}
export default {
  r: 28, measures: D, walk: height,
  views: [
    { from: [0.45, 0.13, 1], aim: [0, 9.6, 1], fit: 32, wide: 66 }, { from: [0.05, 0.09, 1], aim: [0, 9.8, 4], fit: 29, wide: 60 }, { from: [1, 0.12, 0.35], aim: [0, 9.4, -2], fit: 38, wide: 70 },
    { from: [0.5, 0.02, 1], aim: [3.4, 5.2, 8], fit: 10, wide: 20 }, { from: [-0.8, 0.42, -1], aim: [0, 9, -1], fit: 39, wide: 72 },
  ],
  outside: ['podium', 'temple', 'roof', 'people'].map((piece) => ({ piece })), boxes, fade: { roof: ['roof'] },
  people: [[1.6, 13.6, 2.9, Y(13.6)], [-12.6, 14.2, 2.2]],
  doors: { temple: [[0, D.room.front]] },
  floor: (u, v) => height(u, v) ?? 0,
}
