// The Temple of Apollo Medicus beside the Theatre of Marcellus: its measures (the model reads them from here too), what is solid, viewpoints.
// Metres. The middle of the lot (14 x 24) is the origin, y = 0 its floor; +z the front and the street, -x the theatre's side. Nobody walks on it: low gates close both stairs.
const { abs } = Math, SIDES = [1, -1]
const row = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1))
export const D = {
  w: 14, d: 24, rise: 0.1625, tread: 0.4, steps: 20,
  podium: { x: 5.12, back: -11.3, front: 10.75 },
  stair: { in: 5.12, out: 6.62, wall: 0.22, top: 3.1, back: 1.9 }, // one flight along each side of the porch, up from the front; its landing joins the porch behind the last side column
  cols: { xs: row(-4.5, 4.5, 6), front: 10.0, porch: [7.45, 4.9], half: row(1.65, -10.5, 7), h: 7.6, r: 0.42 },
  room: { x: 4.5, front: 2.05, back: -10.5, door: { half: 1.15, high: 4.7 } },
  beams: { x: 4.86, front: 10.36, back: -10.86, high: 1.6 }, slope: 0.42, out: 0.62,
  tubs: [[4.2, 11.4], [-4.2, 11.4]],
}
D.high = D.steps * D.rise; D.foot = D.stair.top + (D.steps - 1) * D.tread; D.top = D.high + D.cols.h; D.eave = D.top + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
// The sick man and the woman who helps him on the right-hand stair: [x, z, yaw, height]
const up = (n) => [D.stair.top + n * D.tread - 0.2, D.high - n * D.rise]
export const folk = { sick: [5.82, up(9)[0], Math.PI, up(9)[1]], helper: [5.82, up(12)[0], Math.PI, up(12)[1]] }
const boxes = { temple: [], roof: [], relief: [], people: [] }
{
  const P = D.podium, S = D.stair, R = D.room, B = D.beams, c = D.cols
  boxes.temple.push([0, (P.front + P.back) / 2, 2 * P.x + 0.4, P.front - P.back, 0, D.high], [0, (R.front + R.back) / 2, 2 * R.x + 0.8, R.front - R.back + 0.6, D.high, D.top])
  for (const s of SIDES) boxes.temple.push([(s * (S.in + S.out + S.wall)) / 2, (S.back + D.foot) / 2, S.out + S.wall - S.in, D.foot - S.back, 0, D.high])
  for (const x of c.xs) boxes.temple.push([x, c.front, 1.1, 1.1, D.high, D.top])
  for (const z of c.porch) for (const s of SIDES) boxes.temple.push([s * 4.5, z, 1.1, 1.1, D.high, D.top])
  for (const [x, z] of D.tubs) boxes.temple.push([x, z, 0.8, 0.8, 0, 2.6])
  for (const [x, z, , y] of Object.values(folk)) boxes.people.push([x, z, 0.7, 0.7, y, y + 2])
  boxes.roof.push([0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, D.top, D.eave + 1.2])
}
export const height = (x, z) => {
  const ax = abs(x), P = D.podium, S = D.stair
  if (ax < P.x + 0.6 && z > P.back - 0.6 && z < P.front + 0.6) return null
  if (ax < S.out + S.wall + 0.3 && z > S.back - 0.3 && z < D.foot + 0.3) return null
  return D.tubs.some(([a, c]) => abs(x - a) < 0.8 && abs(z - c) < 0.8) ? null : 0
}
export default {
  r: 20, measures: D, walk: height,
  views: [
    { from: [0.45, 0.13, 1], aim: [0, 7.4, 2], fit: 22, wide: 44 }, { from: [-0.75, 0.12, 0.8], aim: [0, 7.2, 1], fit: 26, wide: 48 },
    { from: [0.15, 0.02, 1], aim: [0, D.eave + 0.75, 10.4], fit: 11.5, wide: 20 }, { from: [1, 0.35, -0.8], aim: [0, 6.8, 0], fit: 28, wide: 50 },
  ],
  outside: ['temple', 'roof', 'relief', 'people'].map((piece) => ({ piece })), boxes, fade: { roof: ['roof', 'relief'] },
  people: [[-0.6, 14.3, 3.1], [3.6, 14.2, 3.5]],
  doors: { temple: [[0, D.room.front]] },
  floor: (u, v) => height(u, v) ?? 0,
}
