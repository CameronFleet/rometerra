// The Temple of Concord at the foot of the Capitol: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (28.5 x 21) is the origin; +z the square and the steps, -z the wall of the Tabularium. Unlike every other temple here the room lies crosswise: three times as broad as deep, behind a narrower porch.
const { abs, floor, hypot, PI: pi } = Math
const SIDES = [1, -1]
export const D = {
  w: 28.5, d: 21, rise: 0.1625, tread: 0.4,
  steps: 14, stair: { half: 6.6, front: 10.0 }, // between two blocks that carry statues, 10.0 their front
  wide: { x: 13.3, back: -9.9, front: 0.05 }, // the podium under the room
  porch: { x: 9.2, front: 5.1 }, // and under the porch
  cols: { xs: [-8.35, -5.1, -1.85, 1.85, 5.1, 8.35], z: 4.3, gap: 2.7, h: 7.4, r: 0.45 },
  room: { x: 13.1, front: -0.3, back: -9.6, thick: 0.75, h: 9.5, door: { half: 2.15, high: 5.5 } }, // the threshold that survives is about 7 m long
  windows: { x: 10.9, half: 0.85, low: 4.1, high: 7.1 },
  low: { x: 8.78, front: 4.73, back: -0.3, high: 1.4, slope: 0.36, out: 0.658 }, // the porch's beams and roof
  main: { x: 13.2, front: -0.2, back: -9.7, high: 1.5, slope: 0.36, out: 0.705 }, // the room's beams and roof, a good step higher
  statue: { z: -7.7 }, guards: [[-7.9, 7.9], [7.9, 7.9]],
}
D.high = D.steps * D.rise; D.foot = D.porch.front + (D.steps - 1) * D.tread
D.top = D.high + D.cols.h; D.eave = D.top + D.low.high * 1.02; D.ridge = D.eave + 0.2 + D.low.slope * (D.low.x + D.low.out)
D.top2 = D.high + D.room.h; D.eave2 = D.top2 + D.main.high * 1.02; D.ridge2 = D.eave2 + 0.2 + D.main.slope * ((D.main.front - D.main.back) / 2 + D.main.out)
export const senators = [[2.7, 3.0], [3.75, 2.55]], clerk = [-6.35, 2.2]
// ---- the steps and the porch. Null where nobody can stand.
export function height(x, z) {
  const ax = abs(x)
  if (z > D.foot) return ax > D.stair.half - 0.3 && ax < D.porch.x + 0.5 && z < D.stair.front + 0.75 ? null : 0
  if (z > 0.5) {
    if (ax > D.porch.x + 0.85) return 0
    if (z > D.porch.front) return ax < D.stair.half - 0.35 ? D.high - D.rise * (floor((z - D.porch.front) / D.tread) + 1) : null
    if (ax > 7.4 || (z > D.porch.front - 0.3 && ax > D.stair.half - 0.35)) return null
    if (senators.some(([a, c]) => hypot(x - a, z - c) < 0.55)) return null
    if (hypot(x - clerk[0], z - clerk[1]) < 1.25) return null
    return D.cols.xs.some((c) => hypot(x - c, z - D.cols.z) < D.cols.r + 0.25) ? null : D.high
  }
  return ax > D.wide.x + 0.7 || z < D.wide.back - 0.6 ? 0 : z > 0.4 && ax > D.porch.x + 0.85 ? 0 : null
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { podium: [], temple: [], roof: [], guards: [], people: [] }
{
  const c = D.cols, R = D.room, W = D.wide, P = D.porch
  boxes.podium.push([0, (W.front + W.back) / 2, 2 * W.x + 0.5, W.front - W.back + 0.3, 0, D.high], [0, (P.front + W.front) / 2, 2 * P.x + 0.4, P.front - W.front, 0, D.high])
  for (const s of SIDES) { boxes.podium.push([s * (D.stair.half + P.x) / 2, (P.front + D.stair.front) / 2, P.x - D.stair.half, D.stair.front - P.front, 0, D.high]); boxes.temple.push([s * 8.35, c.z - c.gap, 1.2, 1.2, D.high, D.top]) }
  for (const x of c.xs) boxes.temple.push([x, c.z, 1.2, 1.2, D.high, D.top])
  boxes.temple.push([0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, D.high, D.top2])
  boxes.roof.push([0, (D.main.front + D.main.back) / 2, 2 * D.main.x, D.main.front - D.main.back, D.top2, D.eave2 + 1.2], [0, (D.low.front + D.low.back) / 2, 2 * D.low.x, D.low.front - D.low.back, D.top, D.eave + 1.6])
  for (const [x, z] of D.guards) boxes.guards.push([x, z, 1.6, 1.6, D.high, D.high + 3.8])
  boxes.people.push([clerk[0], clerk[1], 1.6, 1.3, D.high, D.high + 1.5], ...senators.map(([x, z]) => [x, z, 0.7, 0.7, D.high, D.high + 2]))
}
const outside = ['podium', 'temple', 'roof', 'crowning', 'guards', 'people', 'cella'].map((piece) => ({ piece }))
const people = [ // at the foot of the steps
  [9.3, 13.3, 3.4], [-3.6, 12.6, 2.8], [-4.9, 14.0, 3.6], [1.2, 14.8, 3.3], [-4.6, 6.3, 2.9, 2.275 - 0.1625 * 4], [-5.0, 8.3, 3.0, 2.275 - 0.1625 * 9], [4.4, 7.1, 3.4, 2.275 - 0.1625 * 6], [-4.2, 2.4, -1.5, 2.275],
]
export default {
  r: 26, measures: D, walk: height,
  views: [
    { from: [0.42, 0.2, 1], aim: [0, 7.2, 0], fit: 36, wide: 56 }, { from: [0.04, 0.12, 1], aim: [0, 7.8, 0], fit: 32, wide: 54 }, { from: [1, 0.35, 0.75], aim: [0, 7, -2], fit: 36, wide: 58 },
    { from: [-0.35, 0.08, 1], aim: [-7.9, 2.6, 9.5], fit: 9, wide: 19 }, { from: [-0.7, 0.55, -1], aim: [0, 7, -2], fit: 38, wide: 62 },
  ],
  outside, people, boxes, fade: { roof: ['roof', 'crowning'] },
  doors: { temple: [[0, D.room.front]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: { podium: [{ text: 'L · OPIMIVS · COS', x: -7.9, y: 1.62, z: D.stair.front + 0.1, w: 1.7, h: 0.24, ink: '#6b4a33' }] },
}
