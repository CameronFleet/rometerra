// The Temple of the deified Vespasian and Titus, against the Tabularium: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints.
// Metres. The middle of the lot (13.75 x 20.6) is the origin, y = 0 its floor (3.9 above the Forum); +z the front and the lane, +x the Temple of Concord, which stands 3.9 lower, -z the Tabularium.
const { abs, floor, hypot } = Math
const SIDES = [1, -1]
export const D = {
  w: 13.75, d: 20.6, rise: 0.1625, tread: 0.4, below: 4, // `below`: how deep the foundation shows where the hill falls away
  steps: 15, podium: { x: 6.3, back: -9.65, front: 4.1 }, stair: { half: 5.1, front: 9.85 }, pier: { front: 5.85, half: 0.58 }, // the stair runs up between the feet of the front columns
  cols: { xs: [-5.55, -3.74, -1.93, 1.93, 3.74, 5.55], z: 5.2, back: 2.5, h: 8.9, r: 0.44 },
  room: { x: 5.85, front: 0, back: -9.35, thick: 0.75, door: { half: 1.4, high: 5.6 } },
  beams: { x: 5.96, front: 5.61, back: -9.45, high: 2.2 }, slope: 0.38, out: 0.76, lean: 0.31, // lean: how far the cornice stands out for its height
  statue: { z: -7.4 },
}
D.high = D.steps * D.rise; D.foot = D.podium.front + (D.steps - 1) * D.tread; D.top = D.high + D.cols.h; D.eave = D.top + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
// The attendants on the steps: [x, which step down from the porch, what he carries]
export const helpers = [[-3.6, 7, 'jug'], [3.7, 7, 'dish'], [-3.9, 11, 'axe'], [2.6, -5, 'priest']]
const Y = (z) => (z > D.foot ? 0 : z > D.podium.front ? D.high - D.rise * (floor((z - D.podium.front) / D.tread) + 1) : D.high)
export const standing = helpers.map(([x, n, what]) => { const z = D.podium.front + n * D.tread - 0.2; return { x, z, y: Y(z), what } })
// ---- the steps and the porch. Null where nobody can stand.
export function height(x, z) {
  const ax = abs(x), P = D.podium
  if (ax > P.x + 0.7 || z < P.back - 0.7) return 0
  if (z > D.foot) return ax > D.stair.half - 0.3 && z < D.stair.front + 0.75 ? null : 0
  if (standing.some((q) => hypot(x - q.x, z - q.z) < 0.6)) return null
  if (z > D.pier.front + 0.35) return ax < D.stair.half - 0.35 ? Y(z) : null
  if (z > D.cols.z - 0.95) return ax < 1.93 - D.pier.half - 0.2 ? Y(z) : null // up through the middle gap
  return z > D.room.front + 0.45 && ax < 4.7 ? D.high : null
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { podium: [], temple: [], roof: [], people: [] }
{
  const P = D.podium, S = D.stair, c = D.cols, R = D.room, B = D.beams
  boxes.podium.push([0, (P.front + P.back) / 2, 2 * P.x + 0.5, P.front - P.back, 0, D.high])
  for (const s of SIDES) boxes.podium.push([s * (S.half + P.x) / 2, (P.front + S.front) / 2, P.x - S.half, S.front - P.front, 0, D.high]), boxes.temple.push([s * 5.55, c.back, 1.15, 1.15, D.high, D.top])
  for (const x of c.xs) boxes.temple.push([x, c.z, 1.16, 1.3, 0, D.top])
  boxes.temple.push([0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, D.high, D.top]); boxes.roof.push([0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, D.top, D.eave + 1.2])
  for (const q of standing) boxes.people.push([q.x, q.z, 0.7, 0.7, q.y, q.y + 2])
}
export default {
  r: 20, measures: D, walk: height,
  views: [
    { from: [0.5, 0.16, 1], aim: [0, 7.4, 1], fit: 24, wide: 48 }, { from: [0.05, 0.1, 1], aim: [0, 7.8, 3], fit: 21, wide: 46 }, { from: [1, 0.12, 0.25], aim: [0, 7.6, -1], fit: 27, wide: 50 },
    { from: [0.9, -0.12, 0.55], aim: [5.9, 12.4, 1], fit: 9, wide: 18 }, { from: [-0.8, 0.45, -1], aim: [0, 7, -1], fit: 28, wide: 52 },
  ],
  outside: ['podium', 'temple', 'frieze', 'roof', 'people', 'cella'].map((piece) => ({ piece })), boxes, fade: { roof: ['roof'] },
  people: [[0.9, 12.6, 3.3], [-7.6, 11.4, 2.4], [8.0, 11.2, -2.5], [-0.2, 2.2, 2.9, D.high]],
  doors: { temple: [[0, D.room.front]] },
  floor: (u, v) => height(u, v) ?? 0,
}
