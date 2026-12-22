// The Arch of Titus: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres, full size. The road through the arch is y = 0 (1.3 in the city). Front = +z = towards the Colosseum; -z the Forum; -x the Palatine side (spoils of Jerusalem), +x the Velia side (Titus in his chariot).
export const size = { width: 13.5, depth: 4.75, height: 15.4, bay: 5.36, bayHigh: 8.3 }
export const D = {
  ...size, X: size.width / 2, Z: size.depth / 2, half: size.bay / 2, r: size.bay / 2, spring: size.bayHigh - size.bay / 2,
  // heights, read off the measured drawing (sources/titus.md): plinth, podium, column blocks, column top, beam, frieze, cornice, attic
  plinth: 0.55, out: 0.26, podium: 2.68, block: 3.12, order: 9.3, frieze: 9.78, cornice: 10.26, attic: 11.0, dado: 11.85, eaves: 14.42, lid: 14.98, top: 15.4, stand: 15.72,
  cols: [3.45, 6.3], colZ: 1.94, colR: 0.32, wallX: 6.42, wallZ: 1.83, face: 2.06, ring: 0.37, // wall faces; `face` is the front of the arch's own ring and jambs, `ring` its width
  impost: 5.24, panel: { z: 1.8, y0: 3.14, y1: 5.18, deep: 0.2 }, // the two reliefs: half their length along the road, foot and head
  inside: 0.14, // how far the plinth stands into the passage
  torch: { z: 1.62, y: 2.35 }, lamps: { x: 4.87, y: 2.05 },
}
// The floor's height at (x, z), or null where nobody can stand. Level here; in the city the road rises to the arch from both sides.
export function height(x, z) {
  const ax = Math.abs(x), az = Math.abs(z)
  if (Math.hypot(x, z) > 19.5) return null
  if (ax < D.half - D.inside - 0.4) return ax > 1.75 && Math.abs(az - D.torch.z) < 0.5 ? null : 0 // clear of the lamps
  if (Math.abs(ax - D.lamps.x) < 0.5 && az < D.Z + 1) return null
  return ax < D.X + D.out + 0.35 && az < D.Z + D.out + 0.35 ? null : 0
}
const w = D.X - D.half, m = (D.X + D.half) / 2, up = D.block
const boxes = []
for (const s of [-1, 1]) {
  boxes.push([s * (m + (D.out - D.inside) / 2), 0, w + D.out + D.inside, D.depth + 2 * D.out, 0, D.plinth], [s * m, 0, w, D.depth, 0, D.podium], [s * (D.half + D.wallX) / 2, 0, D.wallX - D.half, 2 * D.face, D.podium, D.order])
  for (const x of D.cols) for (const e of [-1, 1]) boxes.push([s * x, e * D.colZ, 0.84, 0.84, D.podium, D.order])
}
boxes.push([0, 0, D.width, D.depth, D.order, D.top])
const torches = []
for (const s of [-1, 1]) for (const e of [-1, 1]) torches.push([s * (D.half - 0.31), e * D.torch.z, 0.62, 0.4, D.torch.y - 0.3, D.torch.y + 0.5], [s * D.lamps.x, e * (D.Z + 0.31), 0.4, 0.62, D.lamps.y - 0.3, D.lamps.y + 0.5])
boxes.push(...torches)
const put = [{ piece: 'outside' }, { piece: 'panels' }, { piece: 'road' }]
export default {
  r: 24, size,
  views: [
    { from: [0.3, 0.1, 1], aim: [0, 8.4, 0], fit: 17.5, wide: 36 }, { from: [-0.42, 0.13, -1], aim: [0, 8.2, 0], fit: 18.5, wide: 36 }, { from: [0.02, 0.02, 1], aim: [0, 12.4, 0], fit: 8.6, wide: 19 },
    { from: [1, 0.5, 1.1], aim: [0, 9.5, 0], fit: 20, wide: 36 },
  ],
  outside: put,
  people: [[0.9, 5.4, 2.9], [-1.1, 0.4, -1.5], [-5.4, 4.4, 0.5], [5.6, 4.6, -2.4], [1.4, -6.2, 0.2], [-8.6, 1.2, 1.8]],
  boxes: { outside: boxes }, // everything solid; the reliefs lie within the walls
  floor: () => 0,
  inside: {
    r: 20, put, ground: true, floor: height,
    views: [
      { name: 'The front, from the Colosseum side', at: [2.2, 15.5], look: [0, 8.2, 0], fov: 66 },
      { name: 'The back, from the Forum side', at: [-3.2, -14.8], look: [0, 8, 0], fov: 68 },
      { name: 'The spoils of Jerusalem', at: [1.55, 0.35], look: [-2.68, 3.85, -0.05], fov: 74 },
      { name: 'Titus in his chariot', at: [-1.55, 0.35], look: [2.68, 3.85, -0.05], fov: 74 },
      { name: 'Up into the vault', at: [0, 1.5], look: [0, 8.1, -0.35], fov: 78 },
    ],
    entrances: [{ name: 'From the Colosseum', at: [0, 12] }, { name: 'From the Forum', at: [0, -12] }, { name: 'Round the Palatine side', at: [-9.5, 0] }, { name: 'Round the north side', at: [9.5, 0] }],
    quests: [
      { name: 'Below the menorah', at: [-1.5, 0], why: 'What an army carried out of the Temple in Jerusalem, shown to the whole city. Someone stands here for whom it was never a triumph.' },
      { name: 'Below the chariot', at: [1.5, 0], why: 'A goddess leads the horses, another crowns the driver. Ask who is a person here and who is an idea.' },
      { name: 'Reading the attic', at: [0, 9.4], why: 'Four lines of gilt letters that say who paid, whom they honour, and that he is already a god.' },
    ],
    people: [[-1.7, -1.1, -1.5], [1.3, 7.2, 3], [-5, 5.2, 0.7], [4.9, -4.8, 2.4], [-1.2, -8, 0.2]],
    light: { day: { hemiI: 1.42, lamp: 0.06 }, dusk: { hemiI: 1.05, lamp: 1.2 }, night: { hemiI: 1.0, lamp: 1.3 } },
  },
}
