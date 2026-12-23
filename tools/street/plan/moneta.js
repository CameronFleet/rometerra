// The Temple of Juno Moneta on the Arx, with a corner of the mint: its measures (the model reads them from here too), what is solid, viewpoints.
// Metres. The middle of the lot (23 x 20) is the origin, y = 0 its floor (27.3); +z the front, towards the Forum far below to the right; the mint is on +x. The augur and the chicken coops are 5 m and more beyond the lot on -x: nothing stands on that side.
const { abs, floor, hypot } = Math
const SIDES = [1, -1]
export const D = {
  w: 23, d: 20, rise: 0.1625, tread: 0.4, below: 2.6, // `below`: how deep the foundation goes, should the hilltop fall away
  x: -3.3, // the temple's middle line; everything of the temple is measured from there
  steps: 12, podium: { x: 6.9, back: -8.9, front: 3.9 }, stair: { half: 4.9, front: 8.7 },
  cols: { xs: [-5.75, -2.05, 2.05, 5.75], z: 3.0, gap: 3.0, deep: 1, h: 6.1, r: 0.42 },
  room: { x: 6.0, front: -1.7, back: -8.3, thick: 0.6, door: { half: 1.35, high: 4.3 } },
  beams: { x: 6.12, front: 3.36, back: -8.45, high: 1.25 }, slope: 0.36, out: 1.15,
  shed: { x: 8.35, w: 4.9, back: -8.6, front: -3.2, high: 3.1, rise: 0.32 }, // the mint's open workshop: x its middle
  forge: { x: 9.7, z: -7.3 }, anvil: { x: 8.1, z: -4.1 },
}
D.high = D.steps * D.rise; D.foot = D.podium.front + (D.steps - 1) * D.tread; D.top = D.high + D.cols.h; D.eave = D.top + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
const Y = (z) => (z > D.foot ? 0 : z > D.podium.front ? D.high - D.rise * (floor((z - D.podium.front) / D.tread) + 1) : D.high)
// the living geese: [x, z, turn]
export const geese = [[-5.9, 5.0, 0.9], [-1.0, 6.2, -0.7], [-6.4, 9.2, -0.4], [4.9, 6.6, 0.5]].map(([x, z, turn]) => ({ x, z, turn, y: abs(x - D.x) < D.stair.half ? Y(z) : 0 }))
export const men = { hammer: { x: 8.1, z: -4.95, yaw: 0 }, tongs: { x: 7.15, z: -4.0, yaw: 1.5 }, feeder: { x: 5.6, z: 7.6, yaw: -0.9 } }
export function height(x, z) { // the steps and the porch; null where nobody can stand
  const u = x - D.x, a = abs(u), P = D.podium, H = D.shed
  if (geese.some((q) => hypot(x - q.x, z - q.z) < 0.5) || Object.values(men).some((q) => hypot(x - q.x, z - q.z) < 0.5)) return null
  if (abs(x - H.x) < H.w / 2 + 0.4 && z > H.back - 0.4 && z < H.front + 0.7) return null
  if (a > P.x + 0.5 || z < P.back - 0.5 || z > D.stair.front + 0.4) return 0
  if (z > P.front) return z > D.foot ? (a > D.stair.half - 0.3 ? null : 0) : a < D.stair.half - 0.35 ? Y(z) : null
  if (z > D.cols.z - 0.8) return a < 1.3 || (a > 2.8 && a < 4.5) ? D.high : null
  return z > D.room.front + 0.45 && a < 5.0 ? D.high : null
}
const boxes = { temple: [], yard: [] }
{
  const P = D.podium, S = D.stair, c = D.cols, R = D.room, B = D.beams, H = D.shed, X = D.x
  boxes.temple.push([X, (P.front + P.back) / 2, 2 * P.x + 0.4, P.front - P.back, 0, D.high], [X, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, D.high, D.top], [X, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, D.top, D.eave + 1.2])
  for (const s of SIDES) boxes.temple.push([X + s * (S.half + P.x) / 2, (P.front + S.front) / 2, P.x - S.half, S.front - P.front, 0, D.high], [X + s * 5.75, c.z - c.gap, 1.1, 1.1, D.high, D.top])
  for (const x of c.xs) boxes.temple.push([X + x, c.z, 1.1, 1.1, D.high, D.top])
  boxes.yard.push([H.x, (H.back + H.front) / 2, H.w, H.front - H.back, 0, H.high + 1.6])
  for (const q of Object.values(men)) boxes.yard.push([q.x, q.z, 0.7, 0.7, 0, 2])
}
export default {
  r: 20, measures: D, walk: height,
  views: [
    { from: [0.45, 0.16, 1], aim: [0, 6, 0], fit: 25, wide: 48 }, { from: [0.05, 0.1, 1], aim: [-2, 6.4, 3], fit: 21, wide: 44 }, { from: [0.42, -0.23, 0.87], aim: [0, 7, 0], fit: 27, wide: 50 },
    { from: [0.75, 0.22, 1], aim: [7.6, 1.8, -4.5], fit: 9, wide: 17 }, { from: [-0.8, 0.45, -1], aim: [0, 5.5, -1], fit: 28, wide: 52 },
  ],
  outside: ['temple', 'yard'].map((piece) => ({ piece })), boxes, fade: {},
  people: [[-3.2, 9.6, 3.0], [-9.4, 8.9, 1.9]],
  doors: { temple: [[D.x, D.room.front]] },
  floor: (u, v) => height(u, v) ?? 0,
}
