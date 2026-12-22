// The Arch of Constantine: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres, full size. Front = +z = south, the road between the Palatine and the Caelian; -z = north, the Colosseum's square; -x west, +x east.
export const size = { width: 25.7, depth: 7.4, over: 10.74, height: 21, bay: 6.5, bayHigh: 11.5, side: 3.4, sideHigh: 7.4 }
export const D = {
  ...size, X: 12.7, plinth: 0.15, Z: 3.45, half: size.bay / 2, r: size.bay / 2, spring: size.bayHigh - size.bay / 2, // wall faces; the pilasters bring the depth to 7.4, the plinths the width to 25.7; over the column pedestals it is `over` deep
  a: 6.2, b: 9.6, mid: 7.9, sr: size.side / 2, sspring: size.sideHigh - size.side / 2, // side bay: its two jambs, its middle, radius, spring
  cols: [4.65, 11.05], colZ: 4.5, colR: 0.46, ped: 0.62, pedZ: 5.12, foot: 0.25, // column axes, half a pedestal's width, its front, how far its foot stands out
  // heights
  base: 0.7, podium: 3.55, order: 12.35, frieze: 13.2, cornice: 14.0, attic: 14.95, dado: 16.36, eaves: 19.9, lid: 20.5, top: 21,
  impost: 7.6, simpost: 5.25, band: [8.35, 9.3], disc: { y: 10.62, x: 1.32, r: 1.1 }, vow: 11.93, // Constantine's frieze, the round reliefs (x from the middle of the pair), the short texts
  pair: 7.85, // middle between two columns
  relief: { z: 2.2, y0: 3.95, y1: 6.95, deep: 0.24 }, // Trajan's battle in the middle passage
  attX: 12.45, attZ: 3.2, statueZ: 4.3, statue: 2.85,
  torch: { y: 2.75, z: 2.75 }, fire: [5.85, 4.4, 0.6], // lamps on the passage walls; braziers in the corner between a pedestal and its pier: x, z, size
}
const solids = [] // [x, z, half width, half depth, how far the foot stands out, height]: what stands on the ground
for (const s of [-1, 1]) {
  solids.push([(s * (D.half + D.a)) / 2, 0, (D.a - D.half) / 2, D.Z, D.plinth], [(s * (D.b + D.X)) / 2, 0, (D.X - D.b) / 2, D.Z, D.plinth])
  for (const e of [-1, 1]) solids.push([s * D.fire[0], e * D.fire[1], 0.33, 0.33, 0, 1])
  for (const x of D.cols) for (const e of [-1, 1]) solids.push([s * x, (e * (D.pedZ + D.Z)) / 2, D.ped, (D.pedZ - D.Z) / 2, D.foot])
}
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  if (Math.hypot(x, z) > 23.5) return null
  return solids.some(([u, v, w, d, o]) => Math.abs(x - u) < w + o + 0.35 && Math.abs(z - v) < d + o + 0.35) ? null : 0
}
const boxes = solids.flatMap(([x, z, w, d, o, h]) => h ? [[x, z, 2 * w, 2 * d, 0, h]] : [[x, z, 2 * (w + o), 2 * (d + o), 0, 0.9], [x, z, 2 * w, 2 * d, 0, d > 2 ? D.sideHigh : D.podium]])
for (const s of [-1, 1]) {
  for (const x of D.cols) for (const e of [-1, 1]) boxes.push([s * x, e * D.colZ, 1.1, 1.1, D.podium, D.order])
  boxes.push([(s * (D.half + D.X)) / 2, 0, D.X - D.half, 2 * D.Z, D.sideHigh, D.order])
}
boxes.push([0, 0, 2 * D.X + 1.2, 11, D.order, D.attic], [0, 0, 2 * D.attX, 9.8, D.attic, D.top])
for (const s of [-1, 1]) for (const e of [-1, 1]) boxes.push([s * (D.half - 0.28), e * D.torch.z, 0.56, 0.36, D.torch.y - 0.2, D.torch.y + 0.5])
const put = [{ piece: 'outside' }, { piece: 'panels' }, { piece: 'road' }]
export default {
  r: 30, size,
  views: [
    { from: [0.16, 0.08, 1], aim: [0, 11.6, 0], fit: 29, wide: 50 }, { from: [-0.38, 0.14, -1], aim: [0, 11.4, 0], fit: 30, wide: 50 }, { from: [0.06, 0.04, 1], aim: [-7.85, 10.6, 3], fit: 9, wide: 20 },
    { from: [1, 0.42, 0.9], aim: [0, 11.5, 0], fit: 29, wide: 50 },
  ],
  outside: put,
  people: [[1.2, 8.4, 2.9], [-1.2, 0.6, -1.5], [-7.9, 1.2, 0.2], [8.1, 7.2, -2.6], [2.2, -9.2, 0.2], [-14.6, 2, 1.8], [7.4, -6.9, 0.4], [6.2, 8.1, -2.9]],
  boxes: { outside: boxes }, // everything solid; the reliefs lie within the walls
  floor: () => 0,
  inside: {
    r: 24, put, ground: true, floor: height,
    views: [
      { name: 'The south front, from the road', at: [2.5, 21.5], look: [0, 10.2, 0], fov: 80 },
      { name: 'The north front, from the Colosseum', at: [-4.5, -21], look: [0, 10, 0], fov: 80 },
      { name: 'Hunts and sacrifices', at: [-7.6, -17], look: [-7.85, 10.2, -3.5], fov: 34 },
      { name: 'What the Senate wrote', at: [0, 19], look: [0, 17.6, 3.2], fov: 38 },
      { name: 'Constantine’s own frieze', at: [-7.6, 15.5], look: [-7.85, 9.5, 3.5], fov: 33 },
      { name: 'Trajan’s battle in the passage', at: [1.7, 0.1], look: [-3.3, 5.35, 0], fov: 74 },
    ],
    entrances: [{ name: 'From the road south', at: [0, 15] }, { name: 'From the Colosseum', at: [0, -15] }, { name: 'Round the west end', at: [-15.5, 0] }, { name: 'Round the east end', at: [15.5, 0] }],
    quests: [
      { name: 'Which parts are second-hand?', at: [-7.85, -12], why: 'Round pictures of Hadrian’s time sit right above Constantine’s own frieze. Nearly two hundred years apart, on one wall: full, moving bodies above, short stiff rows below.' },
      { name: 'The recut face', at: [-1.7, 0], why: 'A battle of Trajan’s, with Constantine’s head put on the rider. Ask whose victory this is.' },
      { name: 'Reading the attic', at: [0, 12.5], why: 'The Senate thanks “the prompting of the divinity” and does not say which one. Everybody could read his own god into it.' },
    ],
    people: [[-1.9, -1.4, -1.5], [1.4, 9.4, 3], [-7.9, 0.4, 0.1], [8, -7.8, 2.4], [-2, -11, 0.2], [14.8, -1, 1.2]],
    light: { day: { hemiI: 1.42, lamp: 0.06 }, dusk: { hemiI: 1.05, lamp: 1.2 }, night: { hemiI: 1.0, lamp: 1.3 } },
  },
}
