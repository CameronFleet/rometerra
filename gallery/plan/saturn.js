// The Temple of Saturn, Rome's treasury: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. Outside: the middle of the lot (18 x 32) is the origin, front = +z (steps), +x is the long side towards the open square and the Rostra.
const { abs, floor, hypot, PI: pi } = Math
const SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 18, d: 32, X: 9, Z: 16, rise: 0.1625, tread: 0.4,
  podium: { x: 8.3, back: -15.3, front: 3.1, high: 5.2 }, // 32 steps up
  fore: { front: 14.9, high: 4.225 }, // the two blocks beside the stair, 26 steps up
  stair: { half: 2.75, lower: 26, upper: 6, landing: 0.8 }, // a third of the front's width
  cols: { xs: [-7.35, -4.55, -1.75, 1.75, 4.55, 7.35], z: 2.3, gap: 2.8, deep: 2, h: 8.2, r: 0.5 },
  room: { x: 7.7, front: -6.1, back: -14.8, thick: 0.75, door: { half: 1.5, high: 5.7 } }, // the god's room; you look in, you don't go in
  beams: { x: 7.78, front: 2.73, back: -14.88, high: 1.55 }, slope: 0.36, out: 0.73,
  door: { x: 5.6, half: 1.3, high: 3.3 }, // the treasury
  board: { u: -11.2, w: 5.6, v: 1.05, h: 2.15 }, // the notice board, on the long side: u counts towards the back
  scales: { x: 6.0, z: 10.6 }, urn: { x: -5.6, z: 9.6 }, bowls: [[-3.75, 13.9], [3.75, 13.9]],
  statue: { z: -12.4 },
}
const P = D.podium, F = D.fore, S = D.stair
D.top = P.front + D.tread * (S.upper - 1) + S.landing // the face of the lower flight's top riser
D.foot = D.top + D.tread * (S.lower - 1)
D.eave = P.high + D.cols.h + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
// ---- outside: the steps and the porch. Null where nobody can stand.
export function steps(x, z) {
  const ax = abs(x)
  if (ax > P.x + 0.7) return 0 // the ground beside the temple
  if (z >= F.front + 0.4 && !(ax < S.half && z < D.foot + D.tread)) return z > D.Z + 0.1 || ax > S.half + 0.5 ? (z > F.front + 0.75 ? 0 : null) : null
  if (z > D.top - 0.001) return ax < S.half - 0.35 ? F.high - D.rise * Math.max(0, floor((z - D.top) / D.tread + 1)) : ax > P.x + 0.7 ? 0 : null
  if (z > P.front) { if (ax > S.half - 0.35) return ax > P.x + 0.7 ? 0 : null; const k = floor((z - P.front) / D.tread) + 1; return k > S.upper ? F.high : P.high - D.rise * k }
  if (z > P.back - 0.7 && ax < P.x + 0.7) { // the porch, a strip kept clear along its edges
    if (z < D.room.front + 0.4 || ax > 6.5) return null
    if (z > P.front - 1.5 && ax > S.half - 0.35) return null
    return D.cols.xs.some((c) => hypot(x - c, z - D.cols.z) < D.cols.r + 0.25) ? null : P.high
  }
  return 0
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { podium: [], temple: [], roof: [], things: [], people: [], shut: [] }
{
  const mid = (P.front + P.back) / 2, t = D.door, w = P.x - S.half
  boxes.podium.push([0, mid, 2 * P.x + 0.6, P.front - P.back + 0.6, 0, P.high], [-(P.x + S.half) / 2, (F.front + P.front) / 2, w, F.front - P.front, 0, F.high])
  boxes.podium.push([(P.x + S.half) / 2, (F.front - 1 + P.front) / 2, w, F.front - 1 - P.front, 0, F.high]) // behind the doorway
  boxes.podium.push([(S.half + t.x - t.half) / 2, F.front - 0.5, t.x - t.half - S.half, 1, 0, F.high], [(P.x + t.x + t.half) / 2, F.front - 0.5, P.x - t.x - t.half, 1, 0, F.high], [t.x, F.front - 0.5, 2 * t.half, 1, t.high, F.high])
  boxes.shut.push([t.x, F.front - 0.5, 2 * t.half, 0.4, 0, t.high])
  const c = D.cols; for (const x of c.xs) boxes.temple.push([x, c.z, 1.25, 1.25, P.high, P.high + c.h]); for (const s of SIDES) for (const i of range(c.deep)) boxes.temple.push([s * 7.35, c.z - c.gap * (i + 1), 1.25, 1.25, P.high, P.high + c.h])
  const R = D.room, B = D.beams; boxes.temple.push([0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, P.high, P.high + c.h]); boxes.roof.push([0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, P.high + c.h, D.eave + 1.6])
  boxes.things.push([D.scales.x, D.scales.z, 1.0, 1.0, F.high, F.high + 3.3], [D.urn.x, D.urn.z, 1.8, 1.8, F.high, F.high + 3.2], ...D.bowls.map(([x, z]) => [x, z, 1.1, 1.1, F.high, F.high + 1.4]))
  for (const x of [3.75, 7.45]) boxes.people.push([x, 15.6, 0.8, 0.6, 0, 2.2])
}
const outside = ['podium', 'temple', 'roof', 'tablets', 'things', 'people', 'cella', 'shut'].map((piece) => ({ piece }))
const people = [ // about the foot of the podium: readers before the board, a clerk's callers, idlers
  [10.6, 11.9, -1.7], [10.9, 10.2, -1.45], [12.3, 11.1, -1.5], [10.5, 4.6, -1.6], [11.3, -2.6, -1.35], [10.5, -8.8, -1.8], [9.6, 18.9, -2.4], [-1.1, 12.1, 3.1, 4.225 - 0.1625 * 17], [0.9, 17.8, 3.0], [-6.3, 18.4, 2.6], [1.2, 0.9, 0.3, 5.2],
]
export default {
  r: 26,
  // The treasury is a building of its own (gallery/plan/aerarium.js). A point [x, z] of its frame is [x + treasury[0], z + treasury[1]] here: the middle of the doorway in the right-hand block.
  treasury: [D.door.x, F.front],
  views: [
    { from: [1, 0.2, 0.62], aim: [2, 7.4, 1.5], fit: 33, wide: 58 }, { from: [1, 0.1, 0.02], aim: [4, 7.6, 0], fit: 37, wide: 64 }, { from: [0.12, 0.12, 1], aim: [0.6, 7.6, 6], fit: 24, wide: 50 },
    { from: [0.55, 0.1, 1], aim: [6.6, 3.0, 13], fit: 10.5, wide: 22 }, { from: [-1, 0.45, -0.75], aim: [0, 7, -1], fit: 38, wide: 72 },
  ],
  outside, people, boxes,
  fade: { roof: ['roof'] },
  doors: { podium: [[D.door.x, F.front]], temple: [[0, D.room.front]] },
  floor: (u, v) => steps(u, v) ?? 0, steps,
  signs: { tablets: [
    { text: 'AB AERARIO', x: P.x + 0.2, y: 2.83, z: -D.board.u, w: 2.7, h: 0.3, yaw: pi / 2, ink: '#a5281c' },
    { text: 'QVI AERARIO DEBENT', x: -5.5, y: 2.72, z: F.front + 0.2, w: 2.2, h: 0.22, ink: '#a5281c' },
  ] },
}
