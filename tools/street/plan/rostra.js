// The Rostra, the speakers' platform at the end of the Forum: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (16 x 6.7) is the origin; the front, with the ships' beaks, looks to +z, over the square. The stair climbs along the back from the left end (-x) to the middle.
const { abs, floor, PI: pi } = Math
export const D = {
  X: 7.3, front: 2.65, back: -3.08, high: 2.925, rise: 0.1625, tread: 0.4, // 18 steps up
  stair: { from: -7.8, to: -1.0, n: 18, wall: -0.75, rail: 0.18 }, // foot and top of the flight; `wall`: the platform's own back wall beside it
  beaks: { long: 0.68, upper: { n: 9, gap: 1.6, y: 2.02 }, lower: { n: 8, gap: 1.6, y: 1.02 }, side: [[1.75, 2.02], [0.05, 2.02], [0.9, 1.02]] },
  rail: { high: 0.95, mouth: 0.95 }, // the balustrade; `mouth`: half the gap where the speaker stands
  riders: { x: 6.2, z: 0.85, w: 1.2, d: 2.7, h: 1.15, k: 1.7 }, // Sulla (left) and Pompey (right) on horseback
  legates: [[-4.6, 0.9], [-3.2, 1.75], [-1.8, 0.9]], legateZ: -0.42, // [x, how tall]
  dial: [6.45, -2.35], bench: [3.7, -2.35],
}
const S = D.stair, F = D.high
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  if (z < -1.1 && z > -2.65 && x < S.to) return x < S.from ? 0 : F - D.rise * (S.n - 1 - floor((x - S.from) / D.tread)) // the flight
  if (abs(x) < 5.1 && z < 2 && z > (x < S.to ? 0.3 : x > 1.5 ? -1.6 : -2.65) && !(x < -0.5 && z < 0.3 && z > -1.1)) return F
  return x > -8.5 && x < 8.4 && z > -4.3 && z < 3.8 ? null : 0
}
const boxes = [
  [0, (D.front + S.wall) / 2, 2 * D.X, D.front - S.wall, 0, F], [(D.X + S.to) / 2, (S.wall + D.back) / 2, D.X - S.to, S.wall - D.back, 0, F],
  [(S.from + S.to) / 2, D.back + 0.09, S.to - S.from, 0.2, 0, 2.4], [(D.X + S.to) / 2, D.back + 0.1, D.X - S.to, 0.2, F, F + D.rail.high],
  ...[-1, 1].flatMap((s) => [[s * (D.X + D.rail.mouth) / 2, D.front - 0.1, D.X - D.rail.mouth, 0.24, F, F + D.rail.high], [s * (D.X - 0.1), s > 0 ? -0.25 : 0.95, 0.24, s > 0 ? 5.8 : 3.4, F, F + D.rail.high], [s * D.riders.x, D.riders.z, D.riders.w, D.riders.d, F, F + 4]]),
  ...D.legates.map(([x]) => [x, D.legateZ, 0.55, 0.5, F, F + 2.4]), [D.dial[0], D.dial[1], 0.7, 0.7, F, F + 2.7], [D.bench[0], D.bench[1], 2.6, 0.6, F, F + 0.5],
]
// steps of the flight, as solid blocks of three
for (let i = 0; i < 6; i++) boxes.push([S.from + 1.2 * i + 0.6 - (i === 5 ? 0.2 : 0), (S.wall + D.back) / 2, i === 5 ? 0.8 : 1.2, S.wall - D.back, 0, D.rise * (3 * i + 1)])
const put = [{ piece: 'platform' }, { piece: 'bronzes' }, { piece: 'things' }]
const listeners = [[-3.6, 6.4, 2.7], [-2.2, 7.6, 2.95], [-0.7, 6.7, 3.1], [0.9, 7.9, 3.25], [2.2, 6.6, 3.5], [3.6, 7.9, 3.6], [-4.6, 8.6, 2.6], [0.1, 9.4, 3.14]]
export default {
  r: 20,
  views: [
    { from: [0.42, 0.2, 1], aim: [0, 3, 0], fit: 15.5, wide: 30 }, { from: [0, 0.1, 1], aim: [0, 3.2, 0], fit: 17.5, wide: 32 }, { from: [-0.75, 0.4, -1], aim: [0, 2.6, 0], fit: 17, wide: 32 },
    { from: [0.7, 0.22, 1], aim: [4.4, 2.6, 2], fit: 7.5, wide: 16 }, { from: [0.1, 1, 0.75], aim: [0, 2.4, 0], fit: 17, wide: 34 },
  ],
  outside: put, people: [...listeners, [3.6, 0.9, 0.5, F], [-8.9, -5.2, 1.2]],
  boxes: { platform: boxes }, floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 20, put, ground: true, floor: height,
    views: [
      { name: 'Where the speaker stands', at: [0, 0.6], look: [-0.6, 3.6, 12], fov: 72 }, { name: 'Before the beaks', at: [-3.6, 8.4], look: [0.6, 3.2, 0], fov: 66 },
      { name: 'The stair behind', at: [-10.2, -4.9], look: [-3, 2.4, -1.4], fov: 68 }, { name: 'On the platform', at: [-4.2, 1.2], look: [4.5, 3.9, -0.8], fov: 72 },
    ],
    entrances: [{ name: 'The square', at: [0, 9] }, { name: 'The foot of the stair', at: [-9.2, -1.9] }, { name: 'The north end', at: [9.4, 4] }],
    quests: [
      { name: 'The speaker’s place', at: [0, 1.2], why: 'The gap in the balustrade, with the whole square below. Whoever stands here is heard.' },
      { name: 'By the bench', at: [1.2, -1.6], why: 'The tribunes’ bench and their box of papers: somebody to persuade before the speech.' },
      { name: 'Below the beaks', at: [-1.6, 4.6], why: 'The front of the crowd. Notices are read out here, and torn down here.' },
      { name: 'The foot of the stair', at: [-9.4, -1.9], why: 'Whoever holds the stair holds the platform.' },
    ],
    people: [...listeners.slice(3), [3.9, 0.8, 0.5, F]],
    light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
