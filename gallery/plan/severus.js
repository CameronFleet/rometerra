// The Arch of Septimius Severus: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres, full size. Front = +z = towards the Forum square; -z the Capitol. The square is y = 0; the arch's own floor is `up` above it, reached by seven steps between the plinths.
// Heights in D are above the arch's own floor (sources/severus.md: Desgodetz's measured plates, Gailhabaud for the lowest course).
export const size = { width: 23.27, depth: 11.2, height: 20.88, bay: 6.766, bayHigh: 12.05, side: 2.978, sideHigh: 7.64 }
const step = 0.17, tread = 0.34, steps = 7
export const D = {
  ...size, step, tread, steps, up: step * steps,
  X: 11.6, Z: 3.525, // the body, without columns
  half: 3.383, in1: 5.985, out0: 8.963, side: 7.474, // edges of the piers; the middle of a side bay
  r: 3.383, spring: 8.67, ring: 0.55, rs: 1.489, springS: 6.15, ringS: 0.42, rc: 1.19, springC: 3.96, ringC: 0.28, // the three kinds of arch: radius, springing, width of their moulded rim
  cols: [4.684, 10.28], colZ: 4.55, colR: 0.44, pil: 0.44, pilOut: 0.2, base: 1.05, die: 0.66, // plinths: half their foot and half the carved part
  foot: 1.43, dieLow: 1.87, dieTop: 3.91, plinth: 4.37, block: 4.68, order: 13.17, frieze: 13.86, cornice: 14.26, attic: 15.21, field: 16.71, eaves: 19.65, lid: 20.27, top: 20.88,
  band: 8.3, small: 8.66, war: 9.25, // over the side bays: moulding, the small procession, the war panel up to `order`
  door: { z: 1.39, w: 0.8, y: 6.17, h: 1.78 }, // high in the south end
}
D.stairs = D.Z + 0.04 + (steps - 1) * tread // where the lowest step begins
const gapM = D.cols[0] - D.base, gap0 = D.cols[0] + D.base, gap1 = D.cols[1] - D.base
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  const ax = Math.abs(x), az = Math.abs(z)
  if (Math.hypot(x, z) > 21.5) return null
  if (az <= D.Z + 0.04) {
    if (ax < D.half - 0.3 || Math.abs(ax - D.side) < D.rs - 0.3 || (az < D.rc - 0.25 && ax < D.side)) return D.up
    return ax < D.X + 0.5 ? null : 0
  }
  if (az < D.depth / 2 + 0.4) {
    if (ax < gapM - 0.35 || (ax > gap0 + 0.35 && ax < gap1 - 0.35)) return Math.max(0, Math.min(1, (D.stairs - az) / (D.stairs - D.Z - 0.04))) * D.up
    return ax < D.X + 0.5 ? null : 0
  }
  return 0
}
const U = D.up, boxes = [], torches = []
export const LAMPS = [] // [x, y above the square, z, yaw, how strong]
for (const s of [-1, 1]) {
  boxes.push([s * (D.out0 + D.X) / 2, 0, D.X - D.out0, 2 * D.Z, 0, U + D.order], [s * (D.half + D.in1) / 2, 0, D.in1 - D.half, 2 * D.Z, U + D.springC + D.rc, U + D.order], [s * D.side, 0, 2 * D.rs, 2 * D.Z, U + D.springS + D.rs, U + D.order])
  for (const e of [-1, 1]) {
    boxes.push([s * (D.half + D.in1) / 2, e * (D.rc + D.Z) / 2, D.in1 - D.half, D.Z - D.rc, 0, U + D.springC + D.rc])
    for (const x of D.cols) boxes.push([s * x, e * (D.Z + D.depth / 2) / 2, 2 * D.base, D.depth / 2 - D.Z, 0, U + D.plinth], [s * x, e * D.colZ, 1.2, 1.2, U + D.plinth, U + D.attic])
    LAMPS.push([s * D.half, U + 2.5, e * 2.35, -s * Math.PI / 2, 1.6], [s * D.cols[0], U + 1.08, e * (D.colZ + D.base), e > 0 ? 0 : Math.PI, 1.3])
  }
  LAMPS.push([s * D.out0, U + 2.5, 0, -s * Math.PI / 2, 2.2]) // opposite the cross passage
}
boxes.push([0, 0, D.bay, 2 * D.Z, U + D.spring + D.r, U + D.order], [0, 0, 2 * D.X, 2 * D.Z, U + D.order, U + D.top])
for (const [x, y, z, a] of LAMPS) torches.push([x + Math.sin(a) * 0.25, z + Math.cos(a) * 0.25, Math.abs(Math.sin(a)) > 0.5 ? 0.5 : 0.36, Math.abs(Math.sin(a)) > 0.5 ? 0.36 : 0.5, y - 0.3, y + 0.5])
boxes.push(...torches)
const put = [{ piece: 'outside' }, { piece: 'reliefs' }, { piece: 'square' }]
export default {
  r: 30, size,
  views: [
    { from: [0.22, 0.1, 1], aim: [0, 11.6, 0], fit: 27, wide: 50 }, { from: [-0.4, 0.12, -1], aim: [0, 11.4, 0], fit: 28, wide: 50 }, { from: [0.02, 0.03, 1], aim: [0, 18.8, 0], fit: 19, wide: 28 },
    { from: [-1, 0.6, 1.1], aim: [0, 12, 0], fit: 30, wide: 52 },
  ],
  outside: put,
  people: [[1.3, 8.6, 2.9], [-1.4, 0.5, -1.2, U], [-6.9, 8.2, 0.4], [7.4, 1.6, 0.2, U], [13.6, 3.5, -2.4], [2.6, -8.4, 0.3], [-9.6, -8.1, 1.8]],
  boxes: { outside: boxes }, // everything solid; the reliefs lie on the walls
  floor: height,
  inside: {
    r: 22, put, ground: true, floor: height,
    views: [
      { name: 'The front, from the Forum', at: [3.4, 20.4], look: [0, 11.6, 0], fov: 74 },
      { name: 'The back, from the Capitol', at: [-5, -19.6], look: [0, 11.4, 0], fov: 76 },
      { name: 'A war panel: the siege machine', at: [-7.2, -11.4], look: [-7.47, 11.3, -3.5], fov: 50 },
      { name: 'The erased name', at: [0, 20.6], look: [0, 19.6, 3.5], fov: 40 },
      { name: 'Up into the vault', at: [0, 2.9], look: [0, 12.6, -1.4], fov: 78 },
      { name: 'Through the cross passage', at: [-1.9, 0], look: [8.5, 3.4, 0], fov: 66 },
    ],
    entrances: [{ name: 'From the Forum', at: [0, 12] }, { name: 'From the Capitol', at: [0, -12] }, { name: 'Round the south end', at: [-14.2, 0] }, { name: 'Round the Curia end', at: [14.2, 0] }],
    quests: [
      { name: 'Reading the erased name', at: [0, 20.6], why: 'Two brothers were named up there. One had the other killed and his name cut out. The fourth line sits deeper than the rest, and the old holes are still in the stone.' },
      { name: 'Beside the prisoners', at: [7.5, 6.7], why: 'On every plinth a soldier leads a man in a soft cap by the chain. They stand just above your head, so you look up into their faces before you see the emperor.' },
      { name: 'Below the siege machine', at: [-7.5, -11.4], why: 'An army, a ram, a city, a speech: the panel is read from the bottom up, like steps. Ask who paid for the wall that fell.' },
    ],
    people: [[-2.3, -2.4, -1.5, U], [1.6, 9.4, 3], [-8.4, 7.9, 0.7], [7.3, 2.6, 2.9, U], [-3.2, -9, 0.2], [11.5, -8.4, 2.2]],
    light: { day: { hemiI: 1.42, lamp: 0.06 }, dusk: { hemiI: 1.05, lamp: 1.2 }, night: { hemiI: 1.0, lamp: 1.3 } },
  },
}
