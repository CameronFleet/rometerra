// Porta Fontinalis: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (28.41 x 9.47) is the origin; the street runs through along z. +z looks into the city, -z out to the Field of Mars. The whole opening of the plan, 13.81 m, stays clear.
// The Capitol's cliff comes down on the left end (from x = -9 outwards), so everything that stands on the ground there is close to the arch.
import { gateBoxes } from './gates.js?v=95d2a2c6'
export const D = {
  r: 6.95, spring: 2.9, rise: 5, ring: 0.95, z0: -1.3, z1: 2.95, xl: -13.85, xr: 13.85, top: 9.75, course: 0.95, block: 2.1,
  basin: { x: 10.4, w: 5, d: 1.45, h: 0.82, spouts: [-1.5, 0, 1.5] },
  walk: { x0: 7.9, x1: 13.4, z: -4.1, n: 4, h: 3.5 },
  cobbler: { x: -7.9, z: 3.75 },
}
const { abs } = Math, B = D.basin, W = D.walk, C = D.cobbler
const columns = Array.from({ length: W.n }, (_, i) => W.x0 + ((W.x1 - W.x0) * i) / (W.n - 1))
export function height(x, z) {
  if (abs(x) < D.r - 0.36) return 0
  if (abs(x) < D.xr + 0.4 && z > D.z0 - 0.4 && z < D.z1 + 0.4) return null
  if (abs(x - B.x) < B.w / 2 + 0.4 && z > 0 && z < D.z1 + B.d + 0.4) return null
  if (x > C.x - 2.5 && x < C.x + 0.75 && z > 0 && z < C.z + 1) return null
  if (abs(z - W.z) < 0.7 && columns.some((c) => abs(x - c) < 0.7)) return null
  return 0
}
const put = ['gate', 'spring', 'portico', 'people'].map((piece) => ({ piece }))
const people = [[8.3, 5.6, 3.3], [-3.2, -5.4, 0.4]]
export default {
  r: 24,
  views: [
    { from: [0.42, 0.16, 1], aim: [1, 5, 0], fit: 24, wide: 42 }, { from: [-0.45, 0.14, -1], aim: [0, 5, 0], fit: 25, wide: 42 }, { from: [0.2, 0.22, 1], aim: [10.4, 1.6, 3], fit: 8, wide: 14 },
    { from: [0.5, 0.18, -1], aim: [10.5, 2.4, -3], fit: 10, wide: 18 }, { from: [1, 0.25, 0.2], aim: [0, 5, 0], fit: 20, wide: 34 }, { from: [0.8, 0.7, 1], aim: [0, 4, 0], fit: 30, wide: 48 },
  ],
  outside: put, people, floor: () => 0,
  boxes: { gate: gateBoxes(D), spring: [[B.x, D.z1 + B.d / 2, B.w, B.d, 0, B.h]], portico: [...columns.map((x) => [x, W.z, 0.72, 0.72, 0, W.h]), [(W.x0 + W.x1) / 2, -2.9, W.x1 - W.x0 + 0.6, 3.2, W.h, W.h + 1.5]], people: [[C.x, C.z, 0.8, 1, 0, 1.6], [C.x - 1.35, C.z - 0.1, 1.3, 0.5, 0, 0.8]] },
  inside: {
    r: 26, put, ground: true, floor: height,
    views: [
      { name: 'Leaving the city', at: [2.4, 15], look: [0, 5, 0], fov: 68 }, { name: 'Coming in from the Field of Mars', at: [2.2, -15], look: [-2, 4.6, 0], fov: 68 },
      { name: 'At the spring', at: [7.2, 8.2], look: [10.8, 1.5, 3], fov: 60 }, { name: 'In the covered walk', at: [7.0, -2.7], look: [14, 2.2, -3.2], fov: 68 },
    ],
    entrances: [{ name: 'From the city', at: [0, 14] }, { name: 'From the Field of Mars', at: [0, -14] }, { name: 'Along the covered walk', at: [15, -2.7] }],
    quests: [
      { name: 'At the spring', at: [9.4, 5.2], why: 'Everybody who comes in thirsty stops here: carters, voters from the Field of Mars, women with jars.' },
      { name: 'Under the first columns', at: [10.6, -2.6], why: 'The covered walk to the altar of Mars begins here. In January 49 BC the men who wait here watch who leaves.' },
      { name: 'Where Septimus stands in the game', at: [6.6, -7.6], why: 'The watchman’s spot today, before the covered walk.' },
      { name: 'Where the soldier stands in the game', at: [-7.5, -6.7], why: 'The levy soldier’s spot today, at the foot of the Capitol.' },
    ],
    people, light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
