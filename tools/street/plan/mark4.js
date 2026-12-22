// The Arch of Fabius over the Sacra Via: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. The middle of the lot (16 x 3.3) is the origin; the street runs through along z, the front (+z) looks out of the Forum, -z into it. The arch fills the middle; Libo's well-head stands to its left (-x), the right side is free to walk.
const { abs } = Math
export const D = {
  X: 4.8, Z: 1.2, r: 2.6, spring: 3.5, ring: 0.62, plinth: 0.55, out: 0.16, impost: 3.14,
  beam: 6.86, top: 7.86, statue: { x: [-2.7, 0, 2.7], foot: 0.62, h: 2.35 },
  puteal: { x: -6.95, z: 0.55, r: 0.66, h: 0.92, base: 0.95 },
}
const P = D.puteal
export function height(x, z) {
  const ax = abs(x)
  if (az(z) && ax < D.r - 0.36) return 0
  if (ax < D.X + 0.5 && abs(z) < D.Z + 0.5) return null
  if (x < 0 && x > P.x - P.base - 0.45 && z > -1.7 && z < P.z + P.base + 0.45) return null // the well-head, and the narrow strip between it and the pier
  return 0
}
function az(z) { return abs(z) < D.Z + 0.6 }
const w = D.X - D.r, m = (D.X + D.r) / 2, arch = []
for (const s of [-1, 1]) {
  arch.push([s * m, 0, w + 0.2, 2 * D.Z + 0.2, 0, D.spring])
  for (let i = 0; i < 4; i++) { const y0 = D.spring + (D.r * i) / 4, x0 = Math.sqrt(Math.max(0, D.r ** 2 - ((D.r * (i + 1)) / 4) ** 2)); arch.push([(s * (x0 + D.X)) / 2, 0, D.X - x0, 2 * D.Z, y0, D.spring + (D.r * (i + 1)) / 4]) }
}
arch.push([0, 0, 2 * D.X + 0.7, 2 * D.Z + 0.7, D.spring + D.r, D.top], ...D.statue.x.map((x) => [x, 0, 1, 1, D.top, D.top + 3]))
const put = [{ piece: 'arch' }, { piece: 'statues' }, { piece: 'beside' }]
const people = [[0.8, 5.2, 2.9], [-1.0, 0.6, 0.3], [1.1, -4.8, 0.2], [-6.6, 2.7, 3.0], [6.6, 0.4, 2.9], [-3.9, 4.4, 1.9]]
export default {
  r: 20,
  views: [
    { from: [0.36, 0.13, 1], aim: [0, 5.2, 0], fit: 15, wide: 30 }, { from: [-0.4, 0.1, -1], aim: [0, 5.2, 0], fit: 16, wide: 30 }, { from: [0.02, 0.03, 1], aim: [0, 7.2, 0], fit: 10.8, wide: 22 },
    { from: [-0.5, 0.35, 0.8], aim: [-6.7, 1.2, 0], fit: 4, wide: 9 }, { from: [1, 0.2, 0.25], aim: [0, 5, 0], fit: 15, wide: 28 }, { from: [1, 0.55, 1], aim: [0, 5, 0], fit: 20, wide: 34 },
  ],
  outside: put, people, boxes: { arch, beside: [[P.x, P.z, 2 * P.base, 2 * P.base, 0, P.h + 0.3], [P.x, -1, 0.8, 0.6, 0, 1.9]] }, floor: () => 0,
  inside: {
    r: 22, put, ground: true, floor: height,
    views: [
      { name: 'Coming down to the Forum', at: [1.2, 12.5], look: [0, 5.4, 0], fov: 66 }, { name: 'Leaving the Forum', at: [-1.6, -11.5], look: [0, 5.4, 0], fov: 68 },
      { name: 'Under the arch', at: [0.6, 1.9], look: [-1, 5.4, -1.4], fov: 74 }, { name: 'Libo’s well-head', at: [-4.6, 4.4], look: [-7, 1, 0.3], fov: 60 },
    ],
    entrances: [{ name: 'From the Velia', at: [0, 12] }, { name: 'From the Forum', at: [0, -12] }, { name: 'Round the left pier', at: [-9, 4] }, { name: 'Round the right pier', at: [6.6, 4] }],
    quests: [
      { name: 'Under the arch', at: [0, 0], why: 'Everybody going to the Forum from the Velia is squeezed through here. Cicero complains of being shoved against it.' },
      { name: 'At Libo’s well-head', at: [-6.8, 2.5], why: 'Moneylenders meet here. In January 49 BC nobody will lend.' },
    ],
    people: [[-0.9, 0.7, 0.3], [-6.6, 2.7, 3.0], [1.1, -4.8, 0.2]],
    light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
