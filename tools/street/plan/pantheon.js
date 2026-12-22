// The Pantheon: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Real measures in metres, times one scale. Steps, doors for people and lamps stay the size of people, whatever the scale.
export const SCALE = 0.785
const s = (real) => real * SCALE
export const D = {
  z0: -9.7, // the middle of the round room, in the lot of 45 x 66
  floor: s(1.32), room: s(43.44) / 2, wall: s(56) / 2, // porch floor above the forecourt; the room's radius (its height is twice that); the drum's radius
  recesses: 7, sides: 8, open: s(4.35), deep: s(26), // seven recesses and the door make eight openings; half an opening; radius of a recess's back wall
  ring: s(22.15), split: 4.6 * Math.PI / 180, // radius of the ring of columns; how far each of a pair stands from the middle
  order: s(10.65), top: s(13.25), // columns, and columns with their beam and cornice: the attic starts here
  coffers: 28, rows: 5, eye: s(9.05) / 2,
  door: 1.75, doorHigh: s(7.53), frame: s(2.96), frameHigh: s(11.84), doorIn: s(27.1), doorOut: s(28.5), hall: s(5.7), // half widths
  block: s(16.55), blockFront: s(33.4),
  columns: 8, gap: s(4.5), lines: [s(48.2), s(43.4), s(38.8)], porchOrder: s(14.15), shaft: s(1.486) / 2,
  edge: 40.2, steps: 6, tread: 0.5, wide: 13.5, cheek: 1.5, // the porch's front edge; six steps of 17 cm (seven of 19 cm in reality)
  niche: s(11.3), nicheR: s(2.9), dish: s(0.3),
  // The sun's round on the floor: where the midday sun of late June falls through the eye (71.5 degrees up). Middle [x, z], radius; and the eye it comes from.
  sun: { at: [0, 1.55], radius: s(9.05) / 2, eye: [0, s(1.32) + s(43.44) - 0.37, -9.7] },
}
export const lineOf = (i) => (i - (D.columns - 1) / 2) * D.gap
// Porch columns [x, distance from the room's middle, row]: eight in front, then two rows of four.
export const porch = [...Array.from({ length: D.columns }, (_, i) => [lineOf(i), D.lines[0], 0]), ...[1, 2].flatMap((r) => [0, 2, 5, 7].map((i) => [lineOf(i), D.lines[r], r]))]
const E = (2 * Math.PI) / D.sides
// The floor's height, or null where nobody can stand. One height for each spot, from the forecourt to the back of the room.
export function height(x, z) {
  const v = z - D.z0, r = Math.hypot(x, v), F = D.floor, a = Math.atan2(x, v), k = Math.round(a / E), t = a - k * E, lat = r * Math.sin(t), out = r * Math.cos(t), side = Math.abs(lat), apse = Math.abs(k) === D.sides / 2
  const away = (px, pz, d) => Math.hypot(x - px, v - pz) > d
  if (r < D.room - 0.3) {
    const c = Math.floor(a / E) * E + E / 2, q = r * Math.sin(a - c), o = r * Math.cos(a - c)
    if (Math.abs(q) < 2.05 && o > D.room - 1.85) return null // the small shrines
    if (apse && Math.hypot(side - D.room * 0.925 * Math.sin(0.245), out - D.room * 0.925 * Math.cos(0.245)) < 0.95) return null
    return F + D.dish * (1 - (r / D.room) ** 2)
  }
  if (v > D.room - 1 && Math.abs(x) < D.hall && v <= D.blockFront + 0.4) { // the way in
    if (v < D.doorIn - 2) return Math.abs(x) < 3.2 - 0.35 ? F : null
    if (v < D.doorOut + 0.1) return Math.abs(x) < D.door - 0.32 ? F : null
    return Math.abs(x) < D.hall - 0.35 ? F : null
  }
  if (r < D.wall + 0.5) {
    if (k === 0) return null
    if (apse) { const e = Math.hypot(lat, out - D.room); return e < 3.2 - 0.4 && out < D.room + 0.9 && !(side < 1.95 && out > D.room + 0.5) && Math.hypot(side - 2.55, out - D.room - 0.25) > 0.7 ? F : null }
    if (side > D.open - 0.5 || out > D.deep - 0.45) return null
    if (Math.abs(k) === 2 && out > D.room + 0.5 && Math.hypot(lat / D.open, (out - D.room - 0.4) / (D.deep - D.room - 0.4)) > 0.86) return null
    for (const e of [-1, 1]) if (Math.hypot(lat - e * D.ring * Math.sin(D.split), out - D.ring * Math.cos(D.split)) < 0.95) return null
    if (Math.hypot(side - 2.35, out - D.deep + 1.15) < 0.6) return null // lamp stands
    return side < 1 && out > D.deep - 1.75 ? null : F
  }
  if (v > D.blockFront && v < D.edge) {
    if (v > D.edge - 0.5 && Math.abs(x) > D.wide - 0.35 && Math.abs(x) < D.wide + D.cheek + 0.4) return null
    if (Math.hypot(Math.abs(x) - 3.6, v - D.blockFront - 1.6) < 0.65) return null // lamp stands
    if (Math.abs(x) > D.wide + 0.1) return Math.abs(x) < D.wide + 0.4 || Math.abs(x) >= 27 ? null : 0
    if (Math.abs(x) > D.wide - 0.35) return null
    if (v < D.blockFront + 1.65 && [2, 7].some((i) => Math.abs(Math.abs(x) - Math.abs(lineOf(i))) < 1)) return null
    return v > D.blockFront + 0.4 && porch.every(([px, pz]) => away(px, pz, 1.02)) ? F : null
  }
  const end = D.edge + (D.steps - 1) * D.tread
  if (v >= D.edge && v < end && Math.abs(x) < D.wide + D.cheek + 0.3) return Math.abs(x) > D.wide - 0.3 ? null : F * (1 - (Math.floor((v - D.edge) / D.tread) + 1) / D.steps)
  if (Math.abs(x) < D.block + 0.5 && v < D.blockFront + 0.4 && v > 0) return null
  if (Math.abs(x) < 6.2 && v < 0 && v > -23.6) return null
  return Math.abs(x) < 27 && z > -36 && z < 60 ? 0 : null
}
// Solid parts: [u, v, width, depth, from, to, turn]. The round walls are short straight lengths.
const boxes = []
const ringed = (r, thick, a0, a1, n, lo, hi) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / n; boxes.push([r * Math.sin(a), D.z0 + r * Math.cos(a), 2 * r * Math.tan((a1 - a0) / n / 2) + 0.1, thick, lo, hi, a]) } }
const top = 24.75, solid = (D.wall + D.deep) / 2
ringed(solid, D.wall - D.deep, 0.3, 2 * Math.PI - 0.3, 24, 0, top)
for (let i = 0; i < D.sides; i++) { // the eight piers between the openings, and the small shrines in front of them
  const c = (i + 0.5) * E, half = E / 2 - D.open / D.room
  ringed((D.room + D.deep) / 2, D.deep - D.room, c - half, c + half, 2, 0, top)
  boxes.push([(D.room - 0.75) * Math.sin(c), D.z0 + (D.room - 0.75) * Math.cos(c), 3.5, 1.5, D.floor, D.floor + 6.4, c])
}
for (let k = 1; k < D.sides; k++) if (k !== D.sides / 2) for (const e of [-1, 1]) boxes.push([D.ring * Math.sin(k * E + e * D.split), D.z0 + D.ring * Math.cos(k * E + e * D.split), 1.1, 1.1, D.floor, D.floor + D.order, k * E])
for (const e of [-1, 1]) {
  boxes.push([e * D.room * 0.925 * Math.sin(0.245), D.z0 - D.room * 0.925 * Math.cos(0.245), 1.2, 1.2, D.floor, D.floor + D.order])
  boxes.push([e * (3.2 + D.block) / 2, D.z0 + (D.room + D.doorOut) / 2, D.block - 3.2, D.doorOut - D.room, 0, top]) // beside the way in
  boxes.push([e * (D.hall + D.block) / 2, D.z0 + (D.doorOut + D.blockFront) / 2, D.block - D.hall, D.blockFront - D.doorOut, 0, top])
  boxes.push([e * (D.door + D.hall) / 2, D.z0 + (D.doorIn + D.doorOut) / 2, D.hall - D.door, D.doorOut - D.doorIn, 0, top])
  boxes.push([e * (D.wide + D.cheek / 2), D.z0 + D.edge + 1.05, D.cheek, 2.7, 0, 1.5])
  for (const i of [2, 7]) boxes.push([e * Math.abs(lineOf(i)), D.z0 + D.blockFront + 0.6, 1.3, 1.3, D.floor, D.floor + D.porchOrder])
}
for (const [x, v] of porch) boxes.push([x, D.z0 + v, 1.45, 1.45, D.floor, D.floor + D.porchOrder])
boxes.push([0, D.z0 - 22.2, 11.6, 2.4, 0, 11.4])
const at = (deg, r) => [r * Math.sin((deg * Math.PI) / 180), D.z0 + r * Math.cos((deg * Math.PI) / 180)]
export default {
  before: 'pantheon.jpg', r: 40, scale: SCALE,
  views: [{ from: [0.42, 0.3, 1], aim: [0, 12, 2], fit: 47, wide: 84, tall: 50 }, { from: [0.06, 0.05, 1], aim: [0, 11.5, 10], fit: 32, wide: 66 }, { from: [1, 0.3, 0.16], aim: [0, 12, -2], fit: 62, wide: 92 }, { from: [-0.3, 0.02, 1], aim: [-4, 7, 24], fit: 15, wide: 34 }],
  outside: [{ piece: 'outside' }, { piece: 'within' }, { piece: 'paving' }],
  people: [[-2, 34.6, 0.4], [1.5, 36.5, 3.1], [9.6, 33.8, -0.6], [-10.5, 27.2, 1.2, D.floor], [0.8, 26, 3.1, D.floor], [17, 38, -2]],
  boxes: { outside: boxes }, doors: { outside: [[0, D.z0 + D.doorOut]] },
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 27, ground: true, put: [{ piece: 'within' }, { piece: 'outside' }, { piece: 'paving' }],
    // Painted sunlight, by day only: "sunlight" is drawn bright, unlit; "shaft" is added over the picture (no depth written). Fade both at dusk, none at night.
    sun: { patch: 'sunlight', shaft: 'shaft', at: D.sun.at, radius: D.sun.radius, eye: D.sun.eye, when: ['day'] },
    floor: height,
    views: [
      { name: 'Just inside the door', at: [0.6, 8.4], look: [-0.8, 9.6, -26], fov: 90 },
      { name: 'The sun on the floor', at: [2.8, -8.6], look: [-0.5, 6.2, 4], fov: 88 },
      { name: 'Under the eye, looking up', at: [0.9, -5], look: [-0.4, 36, -10.6], fov: 92 },
      { name: 'From a recess', at: at(135, 18.2), look: [-5, 7.4, 1.5], fov: 84 },
      { name: 'In the porch', at: [4, 26.4], look: [-3, 7.2, 12], fov: 80 },
      { name: 'On the forecourt', at: [6, 52], look: [0, 13, 20], fov: 62 },
    ],
    entrances: [{ name: 'The forecourt steps', at: [0, 36] }, { name: 'The bronze doors', at: [0, 12.6] }],
    quests: [
      { name: 'The central roundel, under the eye', at: [0, D.z0], why: 'Rain and sun both land here: a place to meet someone, or to read a sign in where the light falls.' },
      { name: 'Before Mars and Venus', at: at(180, 14.6), why: 'Cassius Dio names these two among the statues here: a vow, a dropped offering, a guard who saw something.' },
      { name: 'Beside the bronze doors', at: [2.35, 9.2], why: 'Everyone passes through this one doorway: good for a doorkeeper with a key, or for listening unseen.' },
    ],
    people: [[-1.6, 1.2, 1.3, D.floor + 0.14], [0.3, 0.7, -1.4, D.floor + 0.14], [1.2, -12.6, 2.9, D.floor + 0.22], [6.5, -12.5, -0.9, D.floor + 0.15], [-9.5, -9, 1.2, D.floor + 0.15], [7.8, -5.5, 2.4, D.floor + 0.15]],
    // The room's own light, in the shape of the looks in look.js; blend to it as the player passes the doors. The sun itself never moves.
    light: {
      day: { sun: 0xffe2b8, sunI: 0.9, hemiSky: 0xe9efff, hemiGround: 0xf3cfa2, hemiI: 1.72, lamp: 0.34, sunFrom: [86, 142, -65], sunAt: [0, 8, D.z0], sunReach: 34, fogNear: 120 },
      dusk: { sun: 0xff8f56, sunI: 0.8, hemiSky: 0x9d9ad8, hemiGround: 0x8a5048, hemiI: 0.85, lamp: 1.25, sunFrom: [160, 40, -60], sunAt: [0, 8, D.z0], sunReach: 34, fogNear: 120 },
      night: { sun: 0x9db6f2, sunI: 0.5, hemiSky: 0x6076b8, hemiGround: 0x3a2b30, hemiI: 0.72, lamp: 1.3, sunFrom: [-90, 130, -70], sunAt: [0, 8, D.z0], sunReach: 34, fogNear: 120 },
    },
  },
}
