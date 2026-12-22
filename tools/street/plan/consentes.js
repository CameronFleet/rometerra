// The Portico of the Dei Consentes above the Forum: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (10 x 15) is the origin; floor 0 is the city's 8.45. Two rows of columns meet at an open angle round a paved court; the gods look to +x, over the retaining wall to the Forum. The way in is from the street at the +z end.
const { abs, sin, cos, PI: pi, tan } = Math
export const D = {
  gap: 1.08, long: 8, short: 4, from: [-1.5, 7.05], bend: 0.61, // columns: 8 gaps towards -z, then 4 more turned by `bend` to the court
  steps: 3, rise: 0.16, tread: 0.24, front: 0.42, // the floor's edge before the columns
  col: { h: 3.45, r: 0.16 }, beam: 0.82, out: 0.3, end: 0.3, wall: -1.7, back: -3.2, ridge: 5.75, base: 0.92, god: 1.72,
  rail: { x: 4.82, z0: -7.3, z1: 3.0, h: 0.95 }, altar: [2.5, -2.6],
}
D.floor = D.steps * D.rise; D.beamY = D.floor + D.col.h; D.eave = D.beamY + D.beam; D.edge = D.front + (D.steps - 1) * D.tread
D.corner = [D.from[0], D.from[1] - D.long * D.gap]
const dir = [sin(D.bend), -cos(D.bend)]; D.last = [D.corner[0] + dir[0] * D.short * D.gap, D.corner[1] + dir[1] * D.short * D.gap]
D.normal = [cos(D.bend), sin(D.bend)] // of the turned row, to the court
// the line of the columns moved h to the court (h < 0: backwards), its ends longer by e
export const line = (h, e = 0) => { const [x, z] = D.corner, k = h * tan(D.bend / 2), n = D.normal; return [[x + h, D.from[1] + e], [x + h, z + k], [D.last[0] + n[0] * h + dir[0] * e, D.last[1] + n[1] * h + dir[1] * e]] }
const A = D.altar, off = (x, z) => Math.min(x - D.corner[0], (x - D.corner[0]) * D.normal[0] + (z - D.corner[1]) * D.normal[1])
export function height(x, z) {
  if (abs(x) > 5.2 || abs(z) > 7.9) return 0
  if (off(x, z) < D.edge + 0.38 || (x > D.rail.x - 0.42 && z < D.rail.z1 + 0.35)) return null
  if (abs(x - A[0]) < 0.8 && abs(z - A[1]) < 0.8) return null
  if (abs(x - 1) < 0.75 && abs(z + 1.55) < 0.75) return null // the woman with the flowers
  return 0
}
const boxes = { house: [], gods: [] }
for (let i = 0; i < 8; i++) boxes.house.push([(D.back + D.edge) / 2 + D.corner[0], D.from[1] - (i + 0.5) * D.gap, D.edge - D.back, D.gap, 0, D.eave])
for (let i = 0; i < 8; i++) for (const h of [-2.6, -1.6, -0.5]) { const t = ((i + 0.5) * D.short * D.gap) / 8; boxes.house.push([D.corner[0] + dir[0] * t + D.normal[0] * h, D.corner[1] + dir[1] * t + D.normal[1] * h, 0.9, 0.9, 0, D.eave]) }
boxes.house.push([A[0], A[1], 0.8, 0.8, 0, 1.1]); boxes.gods.push([D.rail.x, (D.rail.z0 + D.rail.z1) / 2, 0.1, D.rail.z1 - D.rail.z0, 0, D.rail.h])
const outside = ['house', 'columns', 'gods', 'court'].map((piece) => ({ piece })), people = [[2.6, 4.9, -2.2], [3.2, 1.0, -1.2]]
export default {
  r: 17, outside, people, boxes, floor: () => 0,
  views: [
    { from: [1, 0.12, 0.25], aim: [-1, 2.6, 0], fit: 15, wide: 21 }, { from: [1, 0.05, -0.28], aim: [-1, 2.6, 0], fit: 15, wide: 21 }, { from: [1, 0.12, 0.1], aim: [-1.4, 2.4, 3.4], fit: 6.4, wide: 10 },
    { from: [0.9, 0.9, 0.5], aim: [-0.6, 1.6, 0], fit: 15.5, wide: 21 }, { from: [-1, 0.5, -0.8], aim: [-1, 2.4, 0], fit: 15, wide: 21 },
  ],
  inside: {
    r: 19, put: outside, ground: true, floor: height,
    views: [{ name: 'From the street', at: [3.6, 9.4], look: [-1, 2.3, -1], fov: 68 }, { name: 'Before Jupiter', at: [2.4, 5.4], look: [-1.5, 2.3, 5.4], fov: 66 }, { name: 'In the bend', at: [2.8, 1.2], look: [-0.9, 2.4, -3], fov: 72 }],
    entrances: [{ name: 'From the street', at: [2.5, 9] }, { name: 'The court', at: [0, 0] }],
    quests: [{ name: 'In the court', at: [0.6, 0.4], why: 'Twelve gods hear every word. A good place for an oath, and a bad one for a lie.' }],
    people, light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
