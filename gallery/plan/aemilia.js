// The Basilica Aemilia (Basilica Paulli): measures (the model reads them from here too), ways in, where you can walk, what is solid, viewpoints and quest spots.
// Axes: +z the Forum square (south-west), -z the back (later Nerva's forum), -x the Argiletum and the Curia, +x the temple end. One floor for walk, shops and hall.
const { abs, max, hypot, PI: pi } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i), SIDES = [1, -1]
export const D = {
  width: 55, depth: 28.75, // the lot
  floor: 0.51, step: 0.17, tread: 0.36,
  bays: 7, bay: 3.343, middle: 5.0, pier: 0.94, // arches on each side of the middle one: 7 + 1 + 7 = 15
  half: 1.2, midHalf: 2.03, spring: 3.75, midSpring: 2.95, // clear half widths of the arches, and where they begin to curve
  end: 26.4, front: 13.1, frontIn: 12.0, back: -13.5, backIn: -12.8, wall: 0.7, // faces of the body
  walk: 8.7, shops: 4.6, hall: 3.9, // front of the shops, their back wall, the hall's side of it
  nave: [0.8, -7.6], row: -11.7, // the two rows of the nave, and the row before the back wall
  order: 5.2, r: 0.32, beam: 1.2, rail: 0.75, order2: 3.2, r2: 0.2, beam2: 0.65, // inside
  front1: 5.4, beam1: 0.9, front2: 4.0, beam3: 0.8, // outside: lower storey, its beam, the hall's upper storey, its beam
  terrace: 6.95, rail1: 12.8, railHigh: 1.0, hut: 6.9, eaveY: 11.7, eaveS: [5.05, 4.6], eaveN: [-13.95, -13.5], // the terrace: its floor, middle and height of the railing, front of the stair heads; the lower roofs: eaves (z, wall)
  shed: 12.95, eave: 15.2, ridge: 17.0, // the roofs
  doorHigh: 4.2, midDoor: 2.0, midDoorHigh: 4.4, endWalk: 10.35, endSpring: 3.0, side: 17.5445,
  thickShop: 0.5,
}
const F = D.floor
export const bayX = (k) => (k ? Math.sign(k) * (D.middle / 2 + D.bay * (abs(k) - 0.5)) : 0) // middle of bay k, -7 to 7
export const pierX = range(D.bays + 1).flatMap((k) => [D.middle / 2 + D.bay * k, -(D.middle / 2 + D.bay * k)]).sort((a, b) => a - b) // 16 pillars of the front
export const colX = pierX.slice(1, -1) // 14 columns in a row, in line with the pillars
export const sideZ = range(7).map((i) => D.endWalk - D.bay * i) // the bays of both ends
const DOORS = [bayX(-5), bayX(5)]
export const shopBays = [-6, -4, -3, -2, -1, 1, 2, 3, 4, 6]
export const trades = { '-6': 'tablets', '-4': 'coins', '-3': 'coins', '-2': 'jewels', '-1': 'coins', 1: 'coins', 2: 'coins', 3: 'scales', 4: 'coins', 6: 'books' }
// Where a shopkeeper stands behind his counter, and his customer before it: [x, z, yaw].
export const keepers = shopBays.map((k) => ({ bay: k, trade: trades[k], at: [bayX(k), 7.2, 0], customer: [bayX(k), 9.4, pi], counter: [bayX(k), 8.25, 2.1, 0.6, 1.0] }))
// What stands about in the hall: [x, z, width, depth, height above the floor].
export const things = {
  clock: [-22.6, -3.4, 1.9, 1.9, 3.4], benchA: [-24.9, -6.0, 0.55, 2.4, 0.5], benchB: [-24.9, -0.8, 0.55, 2.4, 0.5],
  slabs: [24.75, -3.4, 0.9, 6.3, 2.4], stand: [23.75, -3.4, 0.6, 0.6, 2.6], block: [21.2, -9.6, 1.3, 0.9, 1.0], shaft: [23.6, -9.75, 2.6, 0.9, 0.9], drawing: [23.7, 2.55, 1.6, 0.9, 1.0],
  benchC: [-10.86, 3.55, 2.2, 0.5, 0.5], benchD: [10.86, 3.55, 2.2, 0.5, 0.5],
}
export const poles = SIDES.flatMap((s) => [[22.56 - 0.85, 0.8 + s * 0.8], [22.56 + 0.85, 0.8 + s * 0.8]]) // the scaffold round the last column of the nave
export const lampStands = [[-19.2, -6.5], [-19.2, -0.3], [19.2, -6.5], [19.2, -0.3]]
export const ladderFoot = [21.15, 1.5, 0.5, 0.6]
export const scaffold = { x: 27.2, zs: [7.0, 8.75, 11.95, 13.0] } // the works outside, at the temple end
const inBox = (x, z, [a, c, w, d], m = 0.3) => abs(x - a) < w / 2 + m && abs(z - c) < d / 2 + m
const near = (x, z, a, c, d) => abs(x - a) < d && abs(z - c) < d
const down = (d) => (d <= 0 ? F : max(0, F - D.step * Math.ceil(d / D.tread - 1e-6)))
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  const ax = abs(x)
  if (ax > 33 || z > 20 || z < -18.5) return null
  if (z > D.front) { // the steps and the square
    if (ax > D.end + 0.1) return ax > D.end + 1.1 || z > D.front + 0.4 ? 0 : null
    if (z < D.front + 0.75 && pierX.some((p) => abs(x - p) < 0.72)) return null
    return down(z - 13.65)
  }
  if (z > D.frontIn - 0.3 && ax < D.end - 0.7) { // the arches of the front
    if (ax < D.midHalf - 0.27) return F
    return range(D.bays).some((k) => abs(ax - bayX(k + 1)) < D.half - 0.2) ? F : null
  }
  if (z > D.walk + 0.28 && z <= D.frontIn - 0.3 || (ax > D.end - 1 && abs(z - D.endWalk) < 1)) { // the walk and its two ends
    if (ax < D.end - 1) return F
    if (abs(z - D.endWalk) > D.half - 0.2) return ax > D.end + 1.1 ? 0 : null
    return ax < D.end ? F : down(ax - D.end)
  }
  if (ax > D.end - 0.1) return ax > D.end + 1.1 ? 0 : null
  if (z > D.hall - 0.3) { // the three passages between the shops
    const door = z < D.shops + 0.3
    if (ax < (door ? D.midDoor - 0.27 : D.middle / 2 - D.thickShop / 2 - 0.3)) return F
    return abs(ax - D.side) < (door ? D.half - 0.2 : D.bay / 2 - D.thickShop / 2 - 0.3) ? F : null
  }
  if (z < D.backIn + 0.1) { // the two doors at the back
    if (abs(ax - D.side) < D.half - 0.2) return z > D.back ? F : down(D.back - z)
    return z < D.back - 0.85 ? 0 : null
  }
  if (ax > D.end - D.wall - 0.3) return null
  if (z < D.row + 0.62) return abs(ax - D.side) < 1.08 ? F : null
  if (colX.some((c) => D.nave.some((n) => near(x, z, c, n, 0.6)))) return null
  if (Object.values(things).some((t) => inBox(x, z, t)) || lampStands.some(([a, c]) => hypot(x - a, z - c) < 0.62) || inBox(x, z, [22.56, 0.8, 1.9, 1.8], 0.25) || inBox(x, z, ladderFoot)) return null
  if (x > 24 && (z < -9.0 || z > 1.8)) return null // the masons' corners
  return F
}
// The terrace over the walk and the shops: look-only for now. Its floor's height, or null; the railing, the stair heads and the benches along the hall wall are closed.
export const terraceFloor = (x, z) => (abs(x) > 25.7 || z > D.rail1 - 0.4 || z < D.shops + 0.95 || (abs(abs(x) - bayX(7)) < 1.7 && z < D.hut + 0.25) ? null : D.terrace)
export const stairs = SIDES.map((s) => ({ name: s < 0 ? 'Stairs, Argiletum end' : 'Stairs, temple end', foot: [s * bayX(7), 9.8, F], top: [s * bayX(7), 7.9, D.terrace], doors: [{ at: [s * bayX(7), 8.52], wide: 1.3, high: 2.6, sill: F }, { at: [s * bayX(7), 6.82], wide: 1.3, high: 2.15, sill: D.terrace }] }))
export const spectators = [[-20.9, 12.0, 0], [-14.4, 12.05, 0.2], [-13.2, 11.9, -0.3], [-7.5, 12.05, 0.1], [-3.4, 11.9, 0.35], [3.3, 12.05, -0.2], [4.5, 11.85, -0.4], [10.9, 12.0, 0.1], [14.6, 11.95, -0.1], [20.4, 12.0, -0.3]] // places at the railing: [x, z, yaw]
// Solid parts: [u, v, width, depth, from, to].
const B = { terrace: [], galleries: [], 'stair-shut': [], 'stair-open': [], front: [], shops: [], body: [], roof: [], hall: [], works: [], shut: [], scaffold: [] }
{
  const top1 = F + D.front1, up = top1 + D.beam1, zf = (D.front + D.frontIn) / 2, thick = D.front - D.frontIn
  for (const p of pierX) { const e = abs(p) > 25; B.front.push([p, zf + 0.15, D.pier + (e ? 0.1 : 0), thick + 0.4, 0, up]) }
  B.front.push([0, zf, 2 * D.end, thick, F + D.spring + D.half, up])
  const cells = range(15).map((i) => i - 7)
  for (const p of pierX) if (abs(p) < 25) B.shops.push([p, (D.walk + D.shops) / 2, D.thickShop, D.walk - D.shops, 0, up])
  for (const k of cells) {
    const w = (k ? D.bay : D.middle) - D.thickShop
    if (k === 0 || abs(k) === 5) continue
    B.shops.push([bayX(k), (D.hall + D.shops) / 2, w + D.thickShop, D.wall, 0, up])
    B.shops.push(abs(k) === 7 ? [bayX(k), D.walk - 0.6, w, 0.4, 0, up] : [bayX(k), 8.25, w, 0.6, F, F + 1.0])
  }
  B.shops.push([0, (D.walk + D.hall) / 2, 2 * D.end - 1.4, D.walk - D.hall, up - 0.9, up])
  B.roof.push([0, 4.25, 2 * D.end, D.wall, D.terrace, 11.6])
  B.terrace.push([0, 8.85, 2 * D.end, 8.5, up, D.terrace], [0, D.rail1, 2 * D.end, 0.3, D.terrace, D.terrace + D.railHigh])
  for (const s of SIDES) {
    const [a, c] = [D.midDoor, D.middle / 2], [e, g] = [D.side - D.bay / 2, D.side + D.bay / 2]
    for (const [l, r] of [[a, c], [e, D.side - D.half], [D.side + D.half, g]]) B.shops.push([(s * (l + r)) / 2, 4.25, r - l, D.wall, 0, up])
    const X = s * (D.end - D.wall / 2)
    B.body.push([X, (D.endWalk - D.half + D.back) / 2, D.wall, D.endWalk - D.half - D.back, 0, up], [X, (D.endWalk + D.half + D.frontIn) / 2, D.wall, D.frontIn - D.endWalk - D.half, 0, up], [X, D.endWalk, D.wall, 2 * D.half, F + D.doorHigh, up], [X, (D.shops + D.back) / 2, D.wall, D.shops - D.back, up, 11.6], [X, -3.4, D.wall, 8.4, 11.6, 16])
    B.terrace.push([s * 26.1, 8.7, 0.3, 8.2, D.terrace, D.terrace + D.railHigh], [s * bayX(7), 5.75, 2.8, 2.3, D.terrace, 9.9])
    B['stair-shut'].push([s * bayX(7), 8.52, 1.3, 0.12, F, F + 2.6], [s * bayX(7), 6.82, 1.3, 0.12, D.terrace, D.terrace + 2.15])
    B['stair-open'].push([s * bayX(7) - 0.58, 7.84, 0.12, 1.3, F, F + 2.6], [s * bayX(7) - 0.58, 6.14, 0.12, 1.3, D.terrace, D.terrace + 2.15])
    B.body.push([s * (D.side + D.half + D.end) / 2, -13.15, D.end - D.side - D.half, D.wall, 0, 11.6], [s * D.side, -13.15, 2 * D.half, D.wall, F + D.doorHigh, 11.6])
    B.shut.push([s * D.side, 4.25, 2 * D.half, 0.4, F, F + D.doorHigh], [s * D.side, -13.15, 2 * D.half, 0.4, F, F + D.doorHigh])
  }
  B.shut.push([0, 4.25, 2 * D.midDoor, 0.4, F, F + D.midDoorHigh])
  B.body.push([0, -13.15, 2 * (D.side - D.half), D.wall, 0, 11.6])
  for (const x of colX) { for (const z of D.nave) B.hall.push([x, z, 0.86, 0.86, F, F + D.order]); B.hall.push([x, D.row, 0.8, 0.8, F, F + D.order]) }
  for (const [n, [x, z, w, d, h]] of Object.entries(things)) B[x > 20 ? 'works' : 'hall'].push([x, z, w, d, F, F + h])
  for (const [x, z] of lampStands) B.hall.push([x, z, 0.6, 0.6, F, F + 2.6])
  for (const s of [0.8, -7.6]) B.hall.push([0, s, 51.4, 0.8, F + D.order, F + D.order + D.beam]), B.galleries.push([0, s, 51.4, 0.4, F + D.order + D.beam, F + D.order + D.beam + D.rail])
  B.galleries.push([0, 2.4, 51.4, 3, 6.5, 6.95], [0, -10.2, 51.4, 5.2, 6.5, 6.95])
  B.roof.push([0, 2.8, 53.3, 4.5, 11.6, 12.6], [0, -10.8, 53.3, 6.2, 11.6, 12.6], [0, -3.4, 52.8, 9.6, 15.0, 17])
  for (const s of D.nave) B.roof.push([0, s, 51.4, 0.5, 11.5, 15.2])
  for (const z of scaffold.zs) B.scaffold.push([scaffold.x, z, 0.24, 0.24, 0, 8.7])
}
const outside = ['front', 'shops', 'terrace', 'stair-shut', 'body', 'roof', 'scaffold'].map((piece) => ({ piece })), within = ['hall', 'galleries', 'works'].map((piece) => ({ piece }))
const crowd = [[-15.8, 19.4, 2.7], [-17.2, 18.6, 1.2], [-11.8, 21.5, -2.8], [-12.9, 22.4, 0.6], [-19.0, 24.0, 1.9], [-14.2, 27.0, -0.4], [-8.8, 25.2, -1.5], ...spectators.map((p) => [...p, D.terrace]), [-3.4, 18.2, 2.6], [5.2, 17.4, -0.7], [6.3, 18.0, -2.0], [-9.6, 16.4, 0.4], [14.4, 16.9, 2.8], [-1.2, 10.6, 1.4, F], [-12.4, 10.8, -1.2, F], [bayX(4) - 1.3, 9.7, 2.6, F], [bayX(-6), 9.5, pi, F]]
const trade = keepers.map((k) => [...k.at, F]), buyers = keepers.filter((k) => [-3, 3, 6].includes(k.bay)).map((k) => [...k.customer, F])
export default {
  before: 'aemilia.jpg', r: 42, measures: D,
  // Every way in. at: [x, z] in the model's axes; wide: clear width; sill: height of the threshold.
  ways: [
    { name: 'The middle arch', at: [0, D.front], wide: 4.06, high: 4.95, sill: F, facing: 'sw', to: 'forum', basis: 'known', why: 'three shops of the row, the middle one and one near each end, held doors into the hall' },
    ...DOORS.map((x, i) => ({ name: i ? 'The door near the temple end' : 'The door near the Argiletum', at: [x, D.front], wide: 2.4, high: 4.2, sill: F, facing: 'sw', to: 'forum', basis: 'known', why: 'the same' })),
    { name: 'The walk from the Argiletum', at: [-27.2, D.endWalk], wide: 2.4, high: 4.2, sill: F, facing: 'nw', to: 'argiletum', basis: 'likely', why: 'the front turned the corner there: Renaissance drawings show it' },
    { name: 'The walk from the temple end', at: [27.2, D.endWalk], wide: 2.4, high: 4.2, sill: F, facing: 'se', to: null, basis: 'guessed', why: 'made like the other end' },
    ...DOORS.map((x, i) => ({ name: i ? 'Back door, temple side' : 'Back door, Argiletum side', at: [x, -14.3], wide: 2.4, high: 4.2, sill: F, facing: 'ne', to: null, basis: 'guessed', why: 'the back probably stood open between columns before it was walled up; we leave two of those gaps open' })),
  ],
  keepers,
  // The terrace, for later: floor (x, z) => height or null, boxes of its own, two stairs (show `stair-shut` or `stair-open`), where people stand to watch the square.
  terrace: { piece: 'terrace', y: D.terrace, floor: terraceFloor, boxes: B.terrace, stairs, spectators },
  fade: ['front', 'terrace', 'roof', 'galleries', 'shafts'], // what hides a player inside
  views: [{ from: [-0.62, 0.42, 1], aim: [0, 5.5, 0], fit: 47, wide: 78 }, { from: [0.1, 0.16, 1], aim: [0, 6.2, 10], fit: 27, wide: 66 }, { from: [0.95, 0.42, 0.75], aim: [6, 6, 2], fit: 42, wide: 70 }, { from: [-0.75, 0.5, -1], aim: [0, 5.5, 0], fit: 47, wide: 78 }],
  outside: [...outside, { piece: 'shut' }], people: [...crowd, ...trade, ...buyers],
  boxes: B,
  doors: { shops: [[0, 4.25], ...DOORS.map((x) => [x, 4.25])], body: [...DOORS.map((x) => [x, -13.15]), ...SIDES.map((s) => [s * 26.05, D.endWalk])], front: [[0, 12.55]] },
  floor: (u, v) => height(u, v) ?? 0,
  signs: { terrace: [{ text: 'L · AEMILIVS · PAVLLVS · RESTITVIT', x: 0, y: D.terrace + 0.52, z: D.rail1 + 0.215, w: 4.2, h: 0.36, ink: '#8a3a20' }] },
  inside: {
    r: 42, ground: true, put: [...outside, ...within], floor: height,
    people: [...crowd, ...trade, ...buyers, [-7.4, -2.6, 1.3, F], [-6.2, -2.4, -1.8, F], [-6.9, -3.7, 0.2, F], [13.2, -4.4, -1.0, F], [12.2, -4.8, 1.2, F], [3.6, -9.9, 1.5, F], [-14.6, -9.4, -1.4, F], [-20.6, -4.6, -0.9, F], [21.6, -7.0, 1.0, F], [19.9, -8.9, 2.2, F], [14.4, 2.4, -1.5, F], [-15.2, 2.5, 1.6, F]],
    sun: { patch: 'sunlight', shaft: 'shafts', at: [0, -8.4], radius: 26, when: ['day'] },
    views: [
      { name: 'Into the colour', at: [0.4, 5.6], look: [-5.4, 6.2, -7.6], fov: 84 },
      { name: 'The coloured hall', at: [-17.6, -4.6], look: [14, 6.6, -2.2], fov: 84 },
      { name: 'Rome’s first stories', at: [4.5, -6.0], look: [4.3, 6.0, 0.6], fov: 62 },
      { name: 'Traitor and brides', at: [16.2, -3.4], look: [25, 2.5, -3.4], fov: 74 },
      { name: 'The money changers', at: [-6.3, 11.3], look: [-3.6, 1.9, 7.4], fov: 82 },
      { name: 'Over the Forum', at: [-10.6, 9.6], look: [-14.4, 5.0, 22], floor: D.terrace, y: 3.7, fov: 74, free: true },
      { name: 'The water clock', at: [-18.6, -2.2], look: [-24, 3.4, -3.8], fov: 78 },
    ],
    entrances: [{ name: 'The middle arch', at: [0.2, 16.6] }, { name: 'Near the Argiletum', at: [DOORS[0], 15.2] }, { name: 'Near the temple end', at: [DOORS[1], 15.2] }, { name: 'The walk from the Argiletum', at: [-28.4, D.endWalk] }, { name: 'The walk from the temple end', at: [28.8, D.endWalk] }, { name: 'Back door, Argiletum side', at: [DOORS[0], -15.6] }, { name: 'Back door, temple side', at: [DOORS[1], -15.6] }],
    quests: [
      { name: 'What did Tarpeia ask for?', at: [22.6, -4.9], why: 'She opened the gate to the Sabines for what they wore on their arms. She meant the gold. They gave her their shields. The panel waits here to be hoisted up.' },
      { name: 'Is this coin good?', at: [bayX(-1), 9.5], why: 'Money changers sat in the New Shops along this side of the Forum. Let one ring a coin on his table and weigh it.' },
      { name: 'The hour under cover', at: [-20.8, -2.0], why: 'In 159 BC Scipio Nasica gave Rome a water clock under a roof, in this basilica: hours could be told on cloudy days and at night.' },
      { name: 'Who pays for all this?', at: [21.8, 2.5], why: 'Paullus was rebuilding with money Caesar sent from Gaul. Cicero wrote that nothing was finer. Look at the plans on the masons’ table.' },
      { name: 'Old columns, new hall', at: [12.5, -9.6], why: 'Cicero says Paullus used the ancient columns again. Which of these shafts look older than the hall?' },
    ],
    light: {
      day: { sunFrom: [-45.4, 142, 97.8], sunAt: [0, 4, 0], sunReach: 42, hemiSky: 0xe2ecff, hemiGround: 0xf6d2a8, hemiI: 1.62, lamp: 0.28, fogNear: 110 },
      dusk: { sunFrom: [-113, 40, 128], sunAt: [0, 4, 0], sunReach: 42, hemiI: 1.05, lamp: 1.15, fogNear: 110 },
      night: { sunFrom: [112, 130, 20], sunAt: [0, 4, 0], sunReach: 42, lamp: 1.2, fogNear: 110 },
    },
  },
}
