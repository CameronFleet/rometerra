// The Temple of Venus and Roma on the Velia, about AD 141, with the apses Maxentius gave it after the fire of 307. Its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (72.5 x 50) is the origin. The long axis is x: Roma looks to -x, the Forum; Venus to +x, the Colosseum. +z is the Sacred Way's side, where the plan's entrance is.
const { abs, floor, max, hypot, PI: pi } = Math
const SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 72.5, d: 50, rise: 0.1625, tread: 0.4,
  yard: { x: 35.9, z: 24.5, in: 32.3, n: 10 }, // the platform; `in`: the top riser of the flights at both ends
  west: { half: 20.4 }, east: { from: 16.6, to: 20.6 }, south: { half: 3, in: 20.9 }, // the flights: one broad, two small, one in the middle of the long side
  temple: { x: 27, z: 13, n: 4 }, // the edge of its floor, four steps up all round
  cols: { x: 26.6, z: 12.4, h: 7.8, r: 0.43, mid: 1.65, gap: (12.4 - 1.65) / 4, side: 20 }, // ten across, twenty down each side
  room: { x: 17.5, ante: 21, z: 8, thick: 0.8, h: 8.35, door: { half: 2.2, high: 6.4 } }, porch: [1.75, 4.75],
  beams: { x: 26.97, z: 12.77, high: 1.5 }, slope: 0.21, out: 0.705,
  walk: { rows: [20.3, 23.7], xs: range(9).map((i) => 3.9 + i * 3.4), h: 4.5, r: 0.27, high: 0.72, rise: 0.62, gate: 0.85 }, // the grey colonnades; `gate`: how much higher their middle stands
  honour: [-34, 22.45], altar: 32, silver: [32.9, 6.0],
  hall: { half: 6.6, spring: 4.6, chord: 5.2, apse: 4.3, dome: 5.5, statue: 4.5 },
  stores: [-13, -6.5, 0, 6.5, 13], store: { half: 0.95, high: 1.14 }, // the low doors in the face towards the Colosseum
}
const Y = D.yard, T = D.temple, C = D.cols, R = D.room, W = D.walk
D.deck = Y.n * D.rise; D.floor = D.deck + T.n * D.rise; D.top = D.floor + C.h; D.eave = D.top + D.beams.high * 1.02; D.ridge = D.eave + 0.2 + D.slope * (D.beams.z + D.out)
C.zs = SIDES.flatMap((s) => range(5).map((i) => s * (C.mid + i * C.gap))); C.xs = range(C.side).map((i) => -C.x + (i * 2 * C.x) / (C.side - 1))
export const people = { bride: [30.75, -0.42, pi / 2], groom: [30.75, 0.5, pi / 2], rod: [-23.6, 1.95, pi / 2 + 0.25], flowers: [6.2, 21.9, 0.35] }
const bodies = Object.values(people)
// ---- the four flights, the platform, the temple's steps and its walk behind the columns. Null where nobody can stand.
export function height(x, z) {
  const ax = abs(x), az = abs(z), down = (d) => (d > (Y.n - 1) * D.tread ? 0 : D.deck - D.rise * (floor(d / D.tread) + 1))
  if (ax > Y.x + 0.55 || az > Y.z + 0.55) return 0
  if (x < -Y.in) return az < D.west.half - 0.35 ? down(-Y.in - x) : null
  if (z > D.south.in && ax < D.south.half + 0.45) return ax < D.south.half - 0.3 ? down(z - D.south.in) : null
  if (x > Y.in && az > D.east.from - 0.4) return az > D.east.from + 0.35 && az < D.east.to - 0.35 ? down(x - Y.in) : null
  if (x > Y.x - 0.75 || az > W.rows[1] - 0.45) return null
  if (hypot(x - D.altar, z) < 1.25 || SIDES.some((s) => hypot(x - D.silver[0], z - s * D.silver[1]) < 1.05) || bodies.some(([a, c]) => hypot(x - a, z - c) < 0.85) || hypot(x + 31.55, az - 19.9) < 0.85) return null
  if (az > W.rows[0] - 0.55 && az < W.rows[0] + 0.55 && W.xs.some((c) => hypot(ax - c, az - W.rows[0]) < W.r + 0.27)) return null
  const t = max(ax - T.x, az - T.z)
  if (t > (T.n - 1) * D.tread) return D.deck
  if (C.zs.some((c) => max(abs(ax - C.x), abs(z - c)) < 0.74) || C.xs.some((c) => max(abs(x - c), abs(az - C.z)) < 0.74)) return null // the columns with their square feet
  if (t > 0) return D.floor - D.rise * (floor(t / D.tread) + 1)
  if (ax < R.ante + 0.4 && az < R.z + 0.4) return ax > R.x + 0.55 && az < R.z - R.thick - 0.35 && !D.porch.some((c) => hypot(ax - R.ante + 0.4, az - c) < 0.36 + 0.27) ? D.floor : null
  return D.floor
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { yard: [], walks: [], temple: [], roof: [], life: [] }
{
  const { deck, floor: F, top } = D, k = Y.in - D.south.half
  for (const s of SIDES) {
    boxes.yard.push([s * (D.south.half + k / 2), 0, k, 2 * Y.z, 0, deck], [34.1, s * 22.55, 3.6, 3.9, 0, deck + 0.9], [-34.1, s * 22.45, 3.6, 4.1, 0, deck + 1.1], [s * 17.9, 24.0, 28.8, 0.3, deck, deck + 0.9])
    for (const r of W.rows) for (const x of W.xs) boxes.walks.push([s * x, r, 0.7, 0.7, deck, deck + W.h], [s * x, -r, 0.7, 0.7, deck, deck + W.h])
    boxes.walks.push([0, s * 22, 63.6, 4.6, deck + W.h, deck + W.h + 1.6]); boxes.life.push([D.honour[0], s * D.honour[1], 1.2, 1.2, deck, 10], [D.silver[0], s * D.silver[1], 1.2, 1.2, deck, deck + 3.6])
    for (const z of C.zs) boxes.temple.push([s * C.x, z, 1, 1, F, top]); for (const x of C.xs.slice(1, -1)) boxes.temple.push([x, s * C.z, 1, 1, F, top])
    for (const c of D.porch) for (const e of SIDES) boxes.temple.push([s * (R.ante - 0.4), e * c, 0.8, 0.8, F, top]); for (const e of SIDES) boxes.temple.push([s * (R.x + R.ante) / 2, e * (R.z - 0.4), R.ante - R.x, 0.9, F, top])
  }
  boxes.yard.push([0, (D.south.in - Y.z) / 2, 6, Y.z + D.south.in, 0, deck], [34.1, 0, 3.6, 2 * D.east.from, 0, deck], [Y.x - 0.2, 0, 0.3, 2 * D.east.from, deck, deck + 0.9], [0, -24, 64, 0.3, deck, deck + 0.9])
  boxes.temple.push([0, 0, 2 * T.x, 2 * T.z, 0, F], [0, 0, 2 * R.x, 2 * R.z, F, top]); boxes.roof.push([0, 0, 2 * D.beams.x, 2 * D.beams.z, top, D.eave + 1.4])
  boxes.life.push([D.altar, 0, 1.7, 2, deck, deck + 1.3], [-31.55, 19.9, 0.9, 0.9, deck, deck + 2], [-31.55, -19.9, 0.9, 0.9, deck, deck + 2], ...bodies.map(([x, z]) => [x, z, 0.7, 0.7, deck, x < -20 ? F + 2 : deck + 2]))
}
const outside = ['yard', 'walks', 'temple', 'roof', 'life'].map((piece) => ({ piece })), crowd = [[-34.4, 6.2, 1.4, D.deck - 5 * D.rise], [-30.2, -5.5, 1.7, D.deck], [1.6, 23.4, 3.0, D.deck - 7 * D.rise], [29.8, 7.6, 2.4, D.deck], [37.2, -3.2, -1.7], [37.4, -4.3, -1.4]]
export default {
  r: 46, measures: D, walk: height,
  views: [
    { from: [-1, 0.22, 0.42], aim: [0, 6.4, 0], fit: 62, wide: 98 }, { from: [-1, 0.07, 0.03], aim: [-20, 7, 0], fit: 36, wide: 64 }, { from: [1, 0.1, 0.06], aim: [20, 7, 0], fit: 36, wide: 64 },
    { from: [0.95, 0.4, 0.8], aim: [0, 6, 0], fit: 64, wide: 100 }, { from: [0.1, 0.16, 1], aim: [0, 6.5, 4], fit: 60, wide: 96 }, { from: [1, 0.12, 0.25], aim: [35, 1.4, 2], fit: 13, wide: 24 },
  ],
  outside, people: crowd, boxes, fade: { roof: ['roof'] },
  doors: { temple: [[0, R.x], [0, -R.x]] },
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 52, put: outside, ground: true, floor: height,
    views: [
      { name: 'Before Roma', at: [-29.4, 0], look: [-4, 6.2, 0], fov: 66 }, { name: 'Before Venus', at: [23.6, 0], look: [4, 6.4, 0], fov: 66 }, { name: 'Between the columns', at: [9.8, 22], look: [-20, 4, 15], fov: 70 },
      { name: 'On the broad steps', at: [-35, 9], look: [-20, 6, 0], fov: 70 },
    ],
    entrances: [{ name: 'From the Sacred Way', at: [0, 25.6] }, { name: 'From the Forum', at: [-37, 0] }, { name: 'From the Colosseum', at: [37, 18.6] }, { name: 'From the Colosseum, far side', at: [37, -18.6] }],
    quests: [{ name: 'Roma’s door', at: [-19.6, 0], why: 'The whole city sits here on a throne. A good place to swear something to Rome.' }, { name: 'The altar of the newly married', at: [30.4, 2.6], why: 'Couples offer here together. Somebody is late for his own wedding.' }],
    people: crowd, light: { day: { lamp: 0.08 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
