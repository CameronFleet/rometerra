// The Curia Julia, Rome's senate house: its measures (the model reads them from here too), where you can walk, what is solid, seats, viewpoints and quest spots.
// Metres. +z is the front: south-west, to the Comitium and the Forum. -z is the back, which touches the south-west wall of the Forum of Caesar. +x south-east, -x north-west.
const { abs, floor, PI: pi } = Math
const SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 24, d: 30, X: 12, Z: 15,
  floor: 0.68, step: 0.17, tread: 0.34, steps: 4,
  // the room: 17.6 wide (Platner and Ashby: 17.61) and 23.6 deep (25.20: the porch has to fit on the lot as well); 18 high (about 21)
  room: { x: 8.8, back: -14, front: 9.6, high: 18 },
  body: { x: 10.2, back: -15, front: 10.8, eave: 19.4, slope: 0.42 },
  buttress: { deep: 4.6, set: 0.25, high: 15.6 }, // the four corner piers: from the body's side out to the edge of the lot
  door: { half: 1.8, high: 5.9 }, // 5.90 is the height of the real doorway
  window: { at: [-4.7, 0, 4.7], half: 1.25, sill: 10.6, spring: 13.9 },
  marble: 9.5, // how high the marble slabs go on the front; stucco above
  porch: { x: 8.6, edge: 13.6, cols: [-7.5, -2.6, 2.6, 7.5], z: 12.85, high: 6.2, r: 0.43, beam: 0.95, top: 9.35, cheek: 0.7 },
  rear: { x: 4.8, half: 1.2, high: 3.6 }, // two doors towards the Forum of Caesar, shut
  aisle: 2.7, tiers: [2.7, 4.73, 6.76], rise: 0.3, from: -9.0, to: 7.2, bench: { deep: 0.46, high: 0.44, runs: [[-8.8, -1.9], [0.1, 7.0]] },
  platform: { x: 3.0, front: -9.8, rise: 0.51 },
  statue: { z: -13.05, w: 1.7, d: 1.6, high: 2.5 }, altar: { z: -11.75, w: 0.95, d: 0.62, high: 1.05 }, chairs: [[-1.25, -11.0], [1.25, -11.0]],
  spoils: [[-2.25, -13.2], [2.25, -13.2]], stands: [[-3.7, -10.2], [3.7, -10.2], [-7.9, 8.75], [7.9, 8.75]],
  lictors: [[-3.5, 11.75], [3.5, 11.75]],
  cornice: 9.0, // half the height of the walls, as Vitruvius asks
}
D.stepFoot = D.porch.edge + D.tread * (D.steps - 1)
const F = D.floor, R = D.room, B = D.body, P = D.porch, T = D.platform
export const tierTop = (k) => F + D.rise * (k + 1) // k 0, 1, 2 from the aisle outwards
export const benchAt = (k) => (k < 2 ? D.tiers[k + 1] : R.x) - D.bench.deep / 2 // its middle, from the axis
export const platformTop = F + T.rise
// Places on the benches, 16 to a bench, 96 in all: [x, z, yaw, height of the seat, step 0..2]. A standing speaker takes the same spot 0.6 m nearer the aisle, on the step.
export const seats = SIDES.flatMap((s) => range(3).flatMap((k) => D.bench.runs.flatMap(([a, c]) => range(8).map((i) => [s * benchAt(k), +(a + ((i + 0.5) * (c - a)) / 8).toFixed(2), (-s * pi) / 2, +(tierTop(k) + D.bench.high).toFixed(2), k]))))
const near = (x, z, a, c, r, q = r) => abs(x - a) < r && abs(z - c) < q
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  const ax = abs(x)
  if (z > B.front) { // porch, steps, the ground before them
    if (z > 26 || ax > 19) return null
    if (z > D.stepFoot || ax > P.x + P.cheek + 0.4) return ax < D.X + 0.4 && z < B.front + 0.4 ? null : 0
    if (ax > P.x - 0.4) return null
    if (z < B.front + 0.4 && ax > D.door.half - 0.4) return null
    if (z > P.edge) return F - D.step * (floor((z - P.edge) / D.tread) + 1)
    if (D.lictors.some(([a, c]) => near(x, z, a, c, 0.7))) return null
    return P.cols.some((c) => near(x, z, c, P.z, P.r + 0.4)) ? null : F
  }
  if (ax > D.X + 0.4) return ax < 19 && z > -14 ? 0 : null
  if (z > R.front - 0.65) return ax < D.door.half - 0.4 ? F : null
  if (z < R.back + 0.4 || ax > R.x - 0.4) return null
  if (D.stands.some(([a, c]) => near(x, z, a, c, 0.5))) return null
  if (z > D.from && z < D.to && ax > D.aisle) {
    const k = ax > D.tiers[2] ? 2 : ax > D.tiers[1] ? 1 : 0, y = tierTop(k)
    return D.bench.runs.some(([a, c]) => z > a && z < c) && ax > benchAt(k) - D.bench.deep / 2 ? y + D.bench.high : y // you can step up on a bench
  }
  if (ax < T.x) { // platform and its two steps
    const top = platformTop
    if (z < T.front) {
      if (z < -12.05) return null
      if (near(x, z, 0, D.altar.z, 0.95, 0.75) || D.chairs.some(([a, c]) => near(x, z, a, c, 0.78, 0.71))) return null
      return top
    }
    if (z < T.front + 2 * D.tread) return top - D.step * (floor((z - T.front) / D.tread) + 1)
  }
  return F
}
// Solid parts: [u, v, width, depth, from, to].
const boxes = { body: [], front: [], roof: [], lictors: [], shut: [], hall: [] }
{
  const t = D.buttress, w = D.X - B.x, side = B.x - R.x
  for (const s of SIDES) {
    boxes.body.push([s * (B.x + R.x) / 2, (B.back + R.front) / 2, side, R.front - B.back, 0, B.eave])
    boxes.body.push([s * (B.x + w / 2), B.back + t.deep / 2, w, t.deep, 0, t.high])
    boxes.front.push([s * (B.x + w / 2), B.front - t.set - t.deep / 2, w, t.deep, 0, t.high])
    boxes.front.push([(s * (D.door.half + B.x)) / 2, (R.front + B.front) / 2, B.x - D.door.half, B.front - R.front, 0, B.eave])
    boxes.front.push([s * (P.x + P.cheek / 2), (B.front + D.stepFoot) / 2, P.cheek, D.stepFoot - B.front, 0, 1.2])
    for (const x of P.cols) if (x * s > 0) boxes.front.push([x, P.z, 2 * P.r + 0.3, 2 * P.r + 0.3, F, F + P.high])
    boxes.body.push([s * (R.x + D.rear.x + D.rear.half) / 2, (B.back + R.back) / 2, R.x - D.rear.x - D.rear.half, 1, 0, B.eave], [s * D.rear.x, (B.back + R.back) / 2, 2 * D.rear.half, 1, 0, B.eave])
  }
  boxes.body.push([0, (B.back + R.back) / 2, 2 * (D.rear.x - D.rear.half), 1, 0, B.eave])
  boxes.front.push([0, (R.front + B.front) / 2, 2 * D.door.half, B.front - R.front, F + D.door.high, B.eave], [0, (B.front + P.edge) / 2, 2 * P.x, P.edge - B.front, F + P.high, P.top - 0.4])
  boxes.roof.push([0, (B.back + B.front) / 2, 2 * B.x, B.front - B.back, F + R.high, B.eave + 1.6])
  for (const [x, z] of D.lictors) boxes.lictors.push([x, z, 0.95, 0.95, F, F + 2.4])
  boxes.shut.push([0, (R.front + B.front) / 2, 2 * D.door.half, 0.5, 0, F + D.door.high])
  boxes.hall.push([0, D.statue.z, D.statue.w, D.statue.d, F, 7.4], [0, D.altar.z, D.altar.w, D.altar.d, F, platformTop + D.altar.high])
  for (const [x, z] of D.chairs) boxes.hall.push([x, z, 0.75, 0.6, F, platformTop + 0.62])
  for (const [x, z] of D.spoils) boxes.hall.push([x, z, 1.2, 1.1, F, 4])
  for (const [x, z] of D.stands) boxes.hall.push([x, z, 0.55, 0.55, F, F + 2.8])
}
const outside = ['body', 'front', 'roof', 'lictors', 'shut'].map((piece) => ({ piece }))
const within = ['body', 'front', 'roof', 'lictors', 'hall', 'hallfront', 'ceiling'].map((piece) => ({ piece }))
// Who is about: senators in togas with the broad purple stripe (the people of kit/crowd.js, as in the Circus), the two consuls on their chairs, and callers before the house. The room works without them.
// Along the benches: walk with the aisle on your left. `glow` lets the lamps fall on them at dusk.
const benchRows = () => SIDES.flatMap((s) => range(3).flatMap((k) => D.bench.runs.map(([a, c]) => ({ line: s > 0 ? [[benchAt(k), c - 0.2], [benchAt(k), a + 0.2]] : [[-benchAt(k), a + 0.2], [-benchAt(k), c - 0.2]], y: +(tierTop(k) + D.bench.high).toFixed(2), rank: 'senator', mix: 0, first: 0.2, full: 0.7, glow: 0.5, free: (x, z) => !(x > 4 && z > 3.6) }))))
const up = (x, z, yaw, y = 0, rank = 'senator', indoors = false) => ({ x, y, z, yaw, rank, stand: true, when: 0.3, indoors })
const extra = [
  ...D.chairs.map(([x, z]) => ({ x, y: +(platformTop + 0.67).toFixed(2), z: z + 0.05, yaw: 0, rank: 'senator', when: 0.2, indoors: true })),
  up(-1.7, -2.4, 2.9, F, 'senator', true), up(-3.35, 4.9, pi / 2, tierTop(0), 'senator', true),
  up(-5.6, 12.15, pi - 0.2, F, 'citizen'), up(1.35, 14.1, -0.7, 0.51), up(0.45, 14.95, 2.5), up(-1.9, 17.3, 0.3), up(5.9, 16.6, -2.4), up(6.9, 16.0, -1.0), up(-8.6, 18.6, 1.3, 0, 'citizen'), up(-6.1, 15.6, 2.4, 0, 'woman'),
]
export const crowd = { empty: 0, ordinary: 1, full: 1, far: 220, none: 300, rows: benchRows, options: { seed: 29, room: 1.0, packed: 0.7, extra, views: [{ at: [[0, 6], [0, -2], [0, -10], [0, 16]], close: 14, middle: 30, side: 30 }] } }
const people = []
export default {
  before: 'curia.jpg', r: 26,
  // How it stands in the city: the back against the Forum of Caesar's south-west wall. at: the middle of this lot on that model's own axes. Then each rear door has one of his shops behind it.
  place: { of: 'caesar', at: [-38, 27.05], yaw: -pi / 2, w: D.w, d: D.d },
  ways: [
    { name: 'From the Comitium and the Forum, the great door', at: [0, 10.8], wide: 3.6, high: 5.9, sill: F, facing: 'sw', to: null, basis: 'known', why: 'the doorway of the later building on the same plan is 5.90 m high; its width here is chosen' },
    { name: 'To the Forum of Caesar, west', at: [-4.8, -15], wide: 2.4, high: 3.6, sill: F, facing: 'ne', to: 'caesar', basis: 'likely', shut: true, why: 'the back wall has two doors, one each side of the platform; the forum’s wall has no openings there yet, so both are shut' },
    { name: 'To the Forum of Caesar, east', at: [4.8, -15], wide: 2.4, high: 3.6, sill: F, facing: 'ne', to: 'caesar', basis: 'likely', shut: true, why: 'the other one' },
  ],
  narrow: [{ name: 'the great door', at: [0, 10.2], wide: 3.1 }, { name: 'between the middle columns of the porch', at: [0, P.z], wide: 3.5 }],
  views: [{ from: [0.34, 0.26, 1], aim: [0, 10.4, 6], fit: 30, wide: 62 }, { from: [0.05, 0.16, 1], aim: [0, 11, 6], fit: 27, wide: 56 }, { from: [-1, 0.55, 0.75], aim: [0, 9, 0], fit: 42, wide: 80 }, { from: [0.8, 0.5, -1], aim: [0, 9, 0], fit: 44, wide: 84 }],
  outside, people, crowd, boxes, seats,
  // Fade these together while the player is inside, so that the camera can look in. `sunlight` is the bright glass of the front windows: it must go with the wall.
  fade: { front: ['front', 'hallfront', 'sunlight', 'lictors'], roof: ['roof', 'ceiling'] },
  doors: { front: [[0, B.front]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: { front: [{ text: 'IMP · CAESAR', x: 0, y: F + P.high + 0.5, z: 13.375, w: 7.4, h: 0.56, ink: '#8a5320' }, { text: 'HODIE SENATVS', x: -5.35, y: F + 2.55, z: 10.975, w: 1.9, h: 0.24, ink: '#a5281c' }],
    hall: [{ text: 'VIRTVTI\nCLEMENTIAE\nIVSTITIAE\nPIETATI', x: 0, y: F + D.cornice + 4.1, z: R.back + 0.2, w: 1.9, h: 1.7, ink: '#7a3f14' }] },
  inside: {
    r: 27, ground: true, put: within, floor: height, people, seats,
    sun: { patch: 'sunlight', shaft: 'shafts', at: [-R.x, 1.2], radius: 7, when: ['day'] },
    listener: { at: [2.6, 8.6], yaw: pi }, // one spot by the door, out of the aisle
    views: [
      { name: 'Through the great door', at: [0.9, 9.1], look: [-0.5, 7.9, -14], fov: 88 },
      { name: 'What the consul sees', at: [0.3, -8.4], look: [-0.7, 7.8, 9.6], fov: 90 },
      { name: 'Winter sun on the wall', at: [6.3, 6.4], look: [-7.6, 6.0, -4.2], fov: 90 },
      { name: 'Victory of Tarentum', at: [-1.9, -5.4], look: [0.4, 6.2, -13.6], fov: 80 },
      { name: 'Before the porch', at: [4.6, 24.6], look: [-0.6, 10.2, 10.8], fov: 84 },
    ],
    entrances: [{ name: 'The steps, from the Comitium', at: [0, 17.5] }, { name: 'The great door', at: [0, 10.2] }],
    quests: [
      { name: 'Before the two chairs', at: [0, -8.3], why: 'The consuls sit above, half the Senate on each side. Whoever has to explain himself in Rome explains himself here.' },
      { name: 'The listener’s place', at: [2.6, 8.6], why: 'Out of the light and beside the door: close enough to hear a debate, and two steps from being gone.' },
      { name: 'The eagle and the snake', at: [-4.9, -12.0], why: 'Pliny admired this picture of an old father and his grown son, so alike despite their years. An eagle passes overhead with a snake. Somebody wants to know who painted it.' },
      { name: 'Beside Victory’s altar', at: [2.5, -10.7], why: 'She came from Tarentum as booty and stands among the spoils of Egypt. One of those pieces is not on the list.' },
      { name: 'The highest bench', at: [7.6, 6.0], why: 'The back row, far from the chairs, where nobody asks your opinion. A good place to count votes, or to find what a senator left under his cushion.' },
    ],
    light: {
      day: { sunFrom: [40, 142, 90], sunAt: [0, 6, -2], sunReach: 30, sunI: 1.1, hemiSky: 0xe6ecff, hemiGround: 0xf6d0a2, hemiI: 1.75, lamp: 0.3, fogNear: 110 },
      dusk: { sunFrom: [40, 142, 90], sunAt: [0, 6, -2], sunReach: 30, sunI: 0.7, hemiI: 0.95, lamp: 1.2, fogNear: 110 },
      night: { sunFrom: [40, 142, 90], sunAt: [0, 6, -2], sunReach: 30, sunI: 0.45, hemiI: 0.8, lamp: 1.25, fogNear: 110 },
    },
  },
}
