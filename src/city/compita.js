// Graphics round (21 Dec 2026, A1): the crossroads shrines and altars. They were one blank cream box each, some in
// the middle of the road. A compitum is now a small shrine to the two Lares (steps, painted niche, gable, garland,
// lamp); the temple rites, vow teachers and arena shrines have a carved altar with a fire on it.
// The place a rite is made (pietas.js, vows.js) does not move: the shrine stands beside it, off the roadway and
// facing it, and is solid. No three.js here; the tests place them too.
import { crossroads, temples } from '../player/pietas.js'
import { arenaShrines, teachers } from '../quests/vows.js'
import { walkable, blockProp, nearStreet } from './world.js'
import { roadwayAt } from '../map/viae.js'

const open = (x, z) => walkable(Math.round(x), Math.round(z))
// The best spot round a rite's place: off the roadway, on open ground, on a footway's edge if there is one.
export function spotFor(q, half = 1.1) {
  let best = null
  for (const r of [1.9, 2.4, 2.9, 3.4, 4.2, 5, 5.8])
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        x = q.x + Math.sin(a) * r,
        z = q.z + Math.cos(a) * r
      let bad = 0
      for (const [u, v] of [[0, 0], [half, half], [half, -half], [-half, half], [-half, -half]]) {
        if (!open(x + u, z + v)) bad += 4
        if (roadwayAt(x + u, z + v)) bad += 3
      }
      const score = bad + r * 0.2 + (nearStreet(x, z, 6) ? 0 : 0.5) + Math.cos(a) * 0.5 // behind the place, as the camera sees it
      if (!best || score < best.score) best = { score, bad, x, z, yaw: Math.atan2(q.x - x, q.z - z) }
    }
  return best
}
export const shrines = [
  ...crossroads.map((q) => ({ ...q, kind: 'lares' })),
  ...[...temples, ...teachers, ...arenaShrines.filter((q) => q.id !== 'pits')].map((q) => ({ ...q, kind: 'altar' })),
].map((q) => ({ id: q.id, kind: q.kind, at: { x: q.x, z: q.z }, ...spotFor(q, q.kind === 'lares' ? 1 : 0.7) }))
// Solid, but never over the place itself or the ground you stand on beside it. The altar in Cacus's own arena is
// not: a boss fight needs the whole floor.
for (const s of shrines) s.cells = s.id === 'cacus' ? [] : blockProp(s.x, s.z, s.kind === 'lares' ? 1.6 : 0.9, s.kind === 'lares' ? 1.2 : 0.7, s.yaw)

export function drawLares({ box, cyl, rock, prism, stone, trim, ivory, brick, red, wine, gold, leaf }) {
  // Steps and podium.
  box(0, 0.12, 0, 2.3, 0.24, 1.9, trim)
  box(0, 0.33, -0.08, 2, 0.2, 1.6, stone)
  box(0, 0.8, -0.15, 1.7, 0.78, 1.2, wine)
  box(0, 1.22, -0.15, 1.9, 0.12, 1.38, ivory)
  // The niche: a painted back between two cheeks, a tiled gable over it.
  box(0, 2.05, -0.66, 1.6, 1.6, 0.14, 0x1f5b66)
  for (const s of [-1, 1]) {
    box(s * 0.78, 2.05, -0.25, 0.16, 1.6, 0.9, stone)
    cyl(s * 0.78, 2.02, 0.28, 0.11, 1.5, ivory, 8)
    cyl(s * 0.78, 2.78, 0.28, 0.16, 0.12, gold, 8)
  }
  box(0, 2.92, -0.18, 2, 0.16, 1.24, ivory)
  prism(0, 3, -0.18, 1.96, 0.5, 1.1, red)
  for (const s of [-1, 1]) box(s * 0.52, 3.29, -0.18, 1.22, 0.1, 1.36, brick, -s * 0.47)
  cyl(0, 3.22, 0.4, 0.12, 0.06, gold, 10, 1, 0, 0, Math.PI / 2)
  // The twin Lares, dancing: short tunics, one arm up with the drinking horn.
  for (const s of [-1, 1]) {
    const x = s * 0.36
    for (const f of [-0.07, 0.07]) box(x + f, 1.42, -0.2, 0.07, 0.28, 0.08, 0xb9805a)
    cyl(x, 1.74, -0.2, 0.21, 0.44, ivory, 8, 0.55)
    box(x, 1.8, -0.09, 0.24, 0.06, 0.06, red)
    rock(x, 2.1, -0.2, 0.1, 0.13, 0.1, 0xc98f66)
    rock(x, 2.19, -0.22, 0.12, 0.08, 0.12, 0x4a2c1e)
    box(x + s * 0.2, 2.12, -0.17, 0.07, 0.36, 0.07, 0xc98f66, -s * 0.5)
    cyl(x + s * 0.3, 2.34, -0.17, 0.06, 0.2, gold, 6, 0.4, s * 0.6)
    box(x - s * 0.19, 1.8, -0.12, 0.07, 0.3, 0.07, 0xc98f66, -s * 0.6)
  }
  // A garland across the front, a lamp and the day's offerings.
  for (let i = -4; i <= 4; i++) {
    const y = 2.55 + i * i * 0.014
    rock(i * 0.17, y, 0.36, 0.1, 0.09, 0.08, leaf[(i + 4) % leaf.length])
    if (i % 2) rock(i * 0.17, y - 0.03, 0.43, 0.045, 0.045, 0.04, i % 4 === 1 ? red : gold)
  }
  cyl(0, 1.33, 0.3, 0.13, 0.08, brick, 8)
  rock(0, 1.45, 0.3, 0.045, 0.11, 0.045, 0xffb93b)
  for (const s of [-1, 1]) {
    cyl(s * 0.45, 1.31, 0.3, 0.13, 0.05, gold, 8)
    rock(s * 0.45, 1.36, 0.3, 0.08, 0.06, 0.08, s > 0 ? 0xc4552f : 0xe0b060)
  }
}
export function drawAltar({ box, cyl, rock, stone, trim, ivory, red, gold, wood, leaf }) {
  box(0, 0.08, 0, 1.7, 0.16, 1.4, trim)
  box(0, 0.24, 0, 1.4, 0.16, 1.1, stone)
  box(0, 0.72, 0, 1, 0.82, 0.74, ivory)
  box(0, 0.4, 0, 1.12, 0.1, 0.86, trim)
  box(0, 1.18, 0, 1.2, 0.12, 0.94, trim)
  for (const s of [-1, 1]) cyl(s * 0.5, 1.29, 0, 0.1, 0.9, stone, 10, 1, 0, 0, Math.PI / 2)
  // A swag of laurel on the front, and the fire.
  for (let i = -3; i <= 3; i++) rock(i * 0.12, 0.72 + i * i * 0.022, 0.4, 0.07, 0.06, 0.05, i % 3 ? leaf[1] : red)
  for (const a of [-0.5, 0.5]) box(0, 1.29, 0, 0.56, 0.07, 0.09, wood, 0, a)
  for (const [x, z, h] of [[0, 0, 0.26], [-0.12, 0.06, 0.17], [0.13, -0.05, 0.19]]) rock(x, 1.36 + h * 0.6, z, 0.075, h, 0.075, h > 0.2 ? 0xffb02e : 0xf0641e)
  box(0, 0.92, 0.38, 0.3, 0.05, 0.03, gold)
}
export const draw = (kit, kind) => (kind === 'lares' ? drawLares : drawAltar)(kit)
