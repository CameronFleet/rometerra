// Jupiter Optimus Maximus: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres, full size. The terrace is y = 0 (26 in the city); front = +z = south-east, towards the Forum; -x is the river side, +x the Tabularium's.
export const size = { scale: 1, width: 53, depth: 62, podium: 3.85, across: [9, 9, 12, 9, 9], rows: 3, along: 6, column: 16.57, terrace: { x: 32.5, front: 55, back: -35 } }
const xs = size.across.reduce((a, g) => [...a, a.at(-1) + g], [0]).map((x, _, a) => x - a.at(-1) / 2)
const step = 9.4, zs = Array.from({ length: size.along }, (_, i) => 28.4 - i * step)
export const D = {
  ...size, xs, zs, step, r: 1.18, X: size.width / 2, Z: size.depth / 2, // r: a column's radius at the foot, 1/14 of its height
  steps: 19, tread: 0.37, stair: 17, wing: 4.5, // half the stair's width; the blocks beside it
  wall: 1.4, front: 0.9, inner: -0.5, back: -27.25, rear: -28.75, // the cella's front wall from outside to inside, the rooms' back wall, the building's back wall
  mid: 5.35, side: [6.65, 14.3], // half the middle room's width; a side room from here to here
  doors: [{ x: 0, w: 2.4, h: 10.4 }, { x: -10.5, w: 1.75, h: 7.8 }, { x: 10.5, w: 1.75, h: 7.8 }], // half widths
  order: { x: 4.45, r: 0.42, h: 8.6, zs: [-3.6, -8.7, -13.8, -18.9, -24] }, // the marble columns in the middle room
  ceiling: 15.2, low: 13.2, // rooms' ceilings above the floor
  altar: { x: 0, z: 46.4, w: 3.3, d: 2.1 }, pillar: { x: 25.6, z: 47.6, r: 2.1 }, giant: { x: -25.4, z: 45.4, w: 3.1, d: 2.6 },
  kings: Array.from({ length: 9 }, (_, i) => 5 + i * 2.1), // along the front parapet
  stone: { x: -3, z: -15.6 }, nails: { x: 5.35, z: -6.15 }, statue: { z: -22.3, w: 2.95, d: 2.9 }, goddess: { x: 10.475, z: -22.6, w: 2.1, d: 2 },
}
// Where people and carts come up, and how far the ground lies below each 5 m bay of the wall. To move an opening, change it here and bake `terrace` again
// (and the four walls, if `foot` changes): parapet, thresholds, floor, solid parts and entrances all follow.
//   openings: { edge, from, to, name }: from and to along x on the front and back edges, along z on the right (Tabularium) and left (river) ones
//   foot: metres below the terrace, less a margin. Fine stonework is drawn down to here, plain stone goes on to -27.5, so a small change in the hill shows no gap.
//         front from the river side, right from the front, back from the Tabularium's side, left from the back
export const ways = {
  now: { // map versions 1.1 and 2: the lowest ground within 4 m
    openings: [{ edge: 'front', from: -13.2, to: -2, name: 'The Clivus Capitolinus' }, { edge: 'left', from: 1.9, to: 7.7, name: 'The steps from the river side' }],
    foot: {
      front: [-24.4, -23.8, -17, -5.8, -3.9, -10.2, -18.7, -19.7, -20.8, -21.5, -22.8, -22.8, -23.9],
      right: [-24.6, -22.7, -19.9, -16.6, -13.5, -9.9, -7.3, -5.8, -6.9, -9.6, -12.3, -12.3, -9.6, -8, -8, -8, -8, -8],
      back: [-5.7, -5.7, -2, -1.7, -1.6, -1.4, -1.5, -1.5, -1.5, -1.5, -1.5, -1.6, -4.7],
      left: [-10.3, -12, -14.2, -15.9, -17.5, -19.1, -19.1, -7.1, -7.4, -10.7, -13.3, -14.8, -17.3, -18.4, -20.6, -22.6, -23.3, -23.8],
    },
  },
  trial: { // the hills as terraces, not settled: rock below three edges, so the wall is only a low course there; the steps cut 3 m into the front edge are not drawn
    openings: [{ edge: 'front', from: -7.4, to: -1.6, name: 'The Clivus Capitolinus' }, { edge: 'left', from: 50, to: 54, name: 'The steps from the river side' }, { edge: 'back', from: -25.5, to: -14.5, name: 'The cart road' }],
    foot: { front: Array(13).fill(-2.6), right: Array(18).fill(-2.6), back: Array(13).fill(-3.1), left: Array(18).fill(-2.6) },
  },
}
const way = ways.now
export const foot = way.foot, openings = way.openings
// The lengths of parapet between the openings: { edge, from, to }.
export const parapet = [['front', -D.terrace.x, D.terrace.x], ['back', -D.terrace.x, D.terrace.x], ['right', D.terrace.back, D.terrace.front], ['left', D.terrace.back, D.terrace.front]].flatMap(([edge, a, b]) => {
  const out = []
  for (const q of openings.filter((o) => o.edge === edge).sort((p, q) => p.from - q.from)) { out.push({ edge, from: a, to: q.from }); a = q.to }
  return [...out, { edge, from: a, to: b }]
})
const P = D.podium, T = D.terrace, end = D.Z + (D.steps - 1) * D.tread, E = 0.42 // E: half a person
const within = (x, z, cx, cz, w, d) => Math.abs(x - cx) < w + E && Math.abs(z - cz) < d + E
// The floor's height, or null where nobody can stand. One height for each spot.
export function height(x, z) {
  const a = Math.abs(x)
  if (a > T.x || z > T.front || z < T.back) return null
  const open = (edge, c) => openings.some((q) => q.edge === edge && c > q.from + E && c < q.to - E)
  if ((x > T.x - 0.95 && !open('right', z)) || (x < 0.95 - T.x && !open('left', z)) || (z > T.front - 0.95 && !open('front', x)) || (z < T.back + 0.95 && !open('back', x))) return null
  if (z >= D.Z && z < end) { // the great stair between its two blocks
    if (a < D.stair - 0.3) return P * (1 - (Math.floor((z - D.Z) / D.tread) + 1) / D.steps)
    return a < D.stair + D.wing + E ? null : z < D.Z + E && a < D.X + E ? null : 0
  }
  if (a < D.X + E && z < D.Z + E && z > -D.Z - E) { // on the podium
    if (a > D.X - 0.5 || z < D.rear + 0.2) return null
    if (z > D.Z - 0.5 && a > D.stair - 0.3) return null
    if (D.xs.some((cx) => D.zs.some((cz, j) => (j < D.rows || Math.abs(cx) > 20) && Math.hypot(x - cx, z - cz) < D.r * 1.42 + E))) return null
    if (z > D.front + E) return P
    if (a > D.side[1] + D.wall) return a > D.side[1] + D.wall + E && z > D.back + 0.2 ? P : null // the side walks
    const door = D.doors.find((q) => Math.abs(x - q.x) < q.w - E)
    if (z > D.inner - E) return door ? P : null
    for (const q of D.doors) if (z > D.inner - q.w - 0.1 && Math.abs(Math.abs(x - q.x) - q.w - 0.1) < 0.45) return null // open leaves
    if (a < D.mid - E) {
      if (z < D.statue.z + D.statue.d + E) return null // the god on his base fills the end
      if (a > D.order.x - 0.6 - E && D.order.zs.some((cz) => Math.abs(z - cz) < 0.6 + E)) return null
      if (Math.hypot(x - D.stone.x, z - D.stone.z) < 1.15 + E) return null
      if (Math.hypot(a - 2.7, z + 18.2) < 0.75) return null // lamp stands
      return P
    }
    if (a > D.side[0] + E && a < D.side[1] - E) return z < D.back + E || within(a, z, D.goddess.x, D.goddess.z, D.goddess.w, D.goddess.d) || Math.hypot(Math.abs(a - D.goddess.x) - 2.6, z + 19.6) < 0.75 ? null : P
    return null
  }
  if (within(x, z, D.altar.x, D.altar.z, D.altar.w, D.altar.d) || within(x, z, D.pillar.x, D.pillar.z, D.pillar.r, D.pillar.r) || within(x, z, D.giant.x, D.giant.z, D.giant.w, D.giant.d)) return null
  if (z > 52.3 && D.kings.some((k) => Math.abs(x - k) < 0.55 + E)) return null
  if (a > D.stair + 0.6 && a < D.stair + 1.9 + E && Math.abs(z - end - 1.2) < 0.95) return null // fire bowls
  if (x < -29.3 + E && z < -13.6 && z > -24.4) return null // the goose pen
  return 0
}
const top = P + D.column, boxes = [], podium = []
for (const s of [-1, 1]) {
  podium.push([s * (D.stair + D.wing / 2), (D.Z + end) / 2, D.wing, end - D.Z, 0, P])
  boxes.push([s * (D.side[1] + D.wall / 2), (D.front + D.rear) / 2, D.wall, D.front - D.rear, P, top], [s * (D.mid + D.side[0]) / 2, (D.inner + D.back) / 2, D.side[0] - D.mid, D.inner - D.back, P, top])
}
podium.push([0, 0, 2 * D.X, 2 * D.Z, 0, P])
for (const [a, b] of [[-15.7, -12.25], [-8.75, -2.4], [2.4, 8.75], [12.25, 15.7]]) boxes.push([(a + b) / 2, (D.front + D.inner) / 2, b - a, D.wall, P, top])
boxes.push([0, (D.back + D.rear) / 2, 2 * 25.1, D.back - D.rear, P, top])
for (const x of xs) zs.forEach((z, j) => { if (j < D.rows || Math.abs(x) > 20) boxes.push([x, z, 2.7, 2.7, P, top]) })
const inner = [[0, D.statue.z, 2 * D.statue.w, 2 * D.statue.d, P, P + 11], [D.stone.x, D.stone.z, 2, 2, P, P + 1.4]]
for (const s of [-1, 1]) { inner.push([s * D.goddess.x, D.goddess.z, 2 * D.goddess.w, 2 * D.goddess.d, P, P + 9]); for (const z of D.order.zs) inner.push([s * D.order.x, z, 1.2, 1.2, P, P + D.order.h]) }
const onTerrace = [[D.altar.x, D.altar.z, 2 * D.altar.w, 2 * D.altar.d, 0, 2.4], [D.pillar.x, D.pillar.z, 2 * D.pillar.r, 2 * D.pillar.r, 0, 16], [D.giant.x, D.giant.z, 2 * D.giant.w, 2 * D.giant.d, 0, 15.5], ...D.kings.map((x) => [x, 53.2, 1.1, 1.1, 0, 3.2])]
const edge = parapet.map(({ edge, from, to }) => { const m = (from + to) / 2, l = to - from; return edge === 'front' ? [m, T.front - 0.25, l, 0.5, 0, 1.15] : edge === 'back' ? [m, T.back + 0.25, l, 0.5, 0, 1.15] : [(edge === 'right' ? 1 : -1) * (T.x - 0.25), m, 0.5, l, 0, 1.15] })
const arrive = ({ edge, from, to, name }) => { const m = (from + to) / 2; return { name, at: { front: [m, T.front - 0.5], back: [m, T.back + 0.5], right: [T.x - 0.5, m], left: [0.5 - T.x, m] }[edge] } }
// The gallery stands the terrace on a stand-in for its hill (`around`: the map's ground, roads and house plots as plain blocks) and lifts it all by 26.
// The game has its own hill and city: leave `around` out, and put the pieces at the terrace's height.
const LIFT = 26, all = ['temple', 'terrace', 'wallFront', 'wallRight', 'wallBack', 'wallLeft', 'rooms', 'around']
const world = 0.5585, sunHere = ([x, y, z]) => [x * Math.cos(world) - z * Math.sin(world), y, x * Math.sin(world) + z * Math.cos(world)] // the game's sun, seen from the turned building
export default {
  before: 'jupiter.jpg', r: 62, size,
  views: [
    { from: [0.62, 0.34, 1], aim: [0, LIFT + 9, 8], fit: 92, wide: 150, tall: 60 }, { from: [-0.05, 0.1, 1], aim: [0, LIFT + 14, 25], fit: 62, wide: 110 },
    { from: [0.8, 0.13, 1], aim: [10, LIFT - 5, 34], fit: 74, wide: 130 }, { from: [-1, 0.3, -0.62], aim: [0, LIFT + 6, 0], fit: 100, wide: 150 }, { from: [0.28, 0.06, 1], aim: [2, LIFT + 21, 30], fit: 28, wide: 56 },
  ],
  outside: all.map((piece) => ({ piece, y: LIFT })),
  people: [[-7, 51, 2.6], [-9.5, 48.5, 0.6], [6.4, 45, -1.4], [3, 49.4, 2.9], [14, 40, -2.2], [-14, 42.5, 1.9], [-4, 34.6, 3, P * 9 / 19], [1.5, 29.6, 0.2, P], [-29.6, 6, 1.5]].map(([x, z, a, y = 0]) => [x, z, a, y + LIFT]),
  // solid: the temple and the terrace. The rooms' own things are in `rooms`.
  boxes: { temple: [...podium, ...boxes], terrace: [...onTerrace, ...edge], rooms: inner },
  doors: { temple: D.doors.map((q) => [q.x, D.front]) },
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 62, put: all.map((piece) => ({ piece })), floor: height,
    views: [
      { name: 'From the top of the steps, over the Forum', at: [-3, 30.3], look: [105, -17, 82], fov: 70 },
      { name: 'Coming up from the Clivus', at: [-8.2, 52.6], look: [2.5, 13.5, 20], fov: 84 },
      { name: 'At the parapet, over the Forum', at: [30.9, 47.5], look: [118, -34, 84], fov: 74 },
      { name: 'Before Jupiter', at: [0.9, -5.6], look: [-0.3, 11.2, -22], fov: 84 },
      { name: 'Queen Juno', at: [-10, -7.2], look: [-10.5, 9.2, -22], fov: 78 },
      { name: 'Minerva', at: [10, -7.2], look: [10.5, 9.2, -22], fov: 78 },
    ],
    entrances: [...openings.map(arrive), { name: 'Jupiter’s doors', at: [0, 0] }, { name: 'Juno’s doors', at: [-10.5, 0] }, { name: 'Minerva’s doors', at: [10.5, 0] }],
    quests: [
      { name: 'The wall of nails', at: [3.4, -6.15], why: 'One nail was driven here for each year, on 13 September. Count them, find a missing year, or carry the hammer.' },
      { name: 'The stone of Terminus', at: [-1.2, -14.4], why: 'The god of boundaries who refused to move for Jupiter: oaths about land, and a hole in the roof to watch the stars.' },
      { name: 'Brutus among the kings', at: [D.kings[8], 51.4], why: 'The man who drove out the kings stands among them with his sword drawn. In 49 BC that is a dangerous place to be seen.' },
      { name: 'Two sets of trophies', at: [-13.5, 40.4], why: 'Sulla’s victory on one side of the stair, Marius’s on the other, put back by Caesar. Ask people which one they look at.' },
      { name: 'The great altar', at: [3.2, 42.8], why: 'Consuls and triumphing generals sacrificed here: smoke, a crowd, and a view of who comes up the road.' },
    ],
    people: [[-11.6, 45.4, 2.6], [6.4, 45, -1.4], [3, 50, 2.9], [14, 41, -2.2], [12.5, 36.2, 0.9, P * 4 / 19], [11.2, 27.4, 1.4, P], [-10.2, 14.5, 2.7, P], [29.8, 41, 1.2], [-2.6, 5, 3.1, P], [2.2, -15.8, 2.9, P], [-1.5, -12.4, 2.7, P], [3.4, -7.6, 1.6, P], [-12.2, -16.4, 2.6, P], [12.6, -16, -2.8, P]],
    light: { day: { sunFrom: sunHere([-86, 142, 65]), hemiI: 1.42, lamp: 0.42 }, dusk: { sunFrom: sunHere([-160, 40, 60]), hemiI: 1, lamp: 1.15 } },
  },
}
