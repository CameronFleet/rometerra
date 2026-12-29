// Porta Capena: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (26.69 x 8.9) is the origin; the Appian Way runs out along +z, the city lies towards -z. The whole opening of the plan, 12.97 m, stays clear.
// The Clivus Publicius cuts the lot's back right corner: the right pier ends at x = 9.7 and the gate stands forward of the middle, so that its paving stays free. The left end is a stump of the old wall.
import { gateBoxes } from './gates.js?v=95d2a2c6'
export const D = {
  r: 6.55, spring: 3.5, rise: 3.7, ring: 0.85, z0: 0.45, z1: 4.05, xl: -10.3, xr: 9.7, top: 8.7, course: 0.87, block: 2.0,
  water: { y: 9.0, n: 7, z: 2.25, half: 1.05, spring: 1.15, high: 2.5, pier: 0.85, top: 12.05 }, // the aqueduct on the gate: its little arches
  tank: { x0: -10.15, x1: -7.15 }, stump: [[-11.4, 5.2], [-12.4, 3.45], [-13.2, 1.75]],
  trough: { x: -9.3, z: -0.55, w: 2.6, d: 1.1, h: 0.75 }, beggar: { x: -11.9, z: -1.0 },
  drips: [[-3.9, 1.2], [-1.7, 3.1], [0.5, 0.9], [2.1, 2.5], [4.2, 1.5]],
}
const { abs } = Math, T = D.trough, G = D.beggar
export function height(x, z) {
  if (abs(x) < D.r - 0.36) return 0
  if (x > -13.7 && x < D.xr + 0.4 && z > D.z0 - 0.4 && z < D.z1 + 0.4) return null
  if (abs(x - T.x) < T.w / 2 + 0.4 && abs(z - T.z) < T.d / 2 + 0.4) return null
  if (abs(x - G.x) < 0.8 && z > G.z - 0.9 && z < 1) return null
  return 0
}
const put = ['gate', 'water', 'people'].map((piece) => ({ piece }))
const people = [[-6.0, -3.6, 0.6], [4.2, 7.4, 3.4]]
let from = D.xl
const stump = D.stump.map(([x, h]) => { const q = [(x + from) / 2, (D.z0 + D.z1) / 2, from - x, 3.2, 0, h]; from = x; return q })
export default {
  r: 24,
  views: [
    { from: [-0.4, 0.15, -1], aim: [-1, 5.2, 0], fit: 24, wide: 40 }, { from: [0.4, 0.15, 1], aim: [-1, 5.2, 0], fit: 24, wide: 40 }, { from: [0.06, -0.02, -1], aim: [0, 5.6, 2], fit: 13, wide: 24 },
    { from: [-0.6, 0.2, -1], aim: [-10, 1.6, 0], fit: 8, wide: 14 }, { from: [1, 0.25, -0.35], aim: [0, 5, 0], fit: 20, wide: 34 }, { from: [-0.8, 0.7, -1], aim: [0, 4, 0], fit: 28, wide: 46 },
  ],
  outside: put, people, floor: () => 0,
  boxes: { gate: [...gateBoxes(D), ...stump], water: [[(D.xl + D.xr) / 2, D.water.z, D.xr - D.xl, 2.4, D.water.y, D.water.top], [(D.tank.x0 + D.tank.x1) / 2, D.water.z, 3.2, 3.3, D.top, 13], [T.x, T.z, T.w, T.d, 0, T.h]], people: [[G.x, G.z, 0.9, 0.9, 0, 1.5]] },
  inside: {
    r: 26, put, ground: true, floor: height,
    views: [
      { name: 'Setting out on the Appian Way', at: [-1.6, -14], look: [0, 5.2, 2], fov: 68 }, { name: 'Coming home', at: [2, 17], look: [-1, 5.4, 2], fov: 68 },
      { name: 'Under the dripping arch', at: [2.6, -3.4], look: [-1.5, 6.6, 3], fov: 72 }, { name: 'The trough and the beggar', at: [-6.6, -5.4], look: [-10.4, 1.4, 0], fov: 62 },
    ],
    entrances: [{ name: 'From the city', at: [0, -13] }, { name: 'From the Appian Way', at: [0, 15] }, { name: 'From the Clivus Publicius', at: [12, -6] }],
    quests: [
      { name: 'Under the drip', at: [0.4, 2.2], why: 'Martial and Juvenal both remember this gate as the wet one. Whoever waits here gets a drop down his neck.' },
      { name: 'Where the carriages are loaded', at: [-3.4, -4.2], why: 'In Juvenal a man packs his whole house into one carriage here and leaves Rome. In January 49 BC half the Senate does the same.' },
      { name: 'With the beggar', at: [-11.6, -3.2], why: 'He sees everybody who goes south, and who comes back.' },
    ],
    people, light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
