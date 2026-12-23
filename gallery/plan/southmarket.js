// The cattle market by the river: measures (the model reads them from here), floor, solid parts, viewpoints and quest spots. Metres; the middle of the lot (45 x 27.5) is the origin, front +z.
// Low on the west (-x), so that the two temples by the river stay in sight; the only roof is on the east.
const { abs, hypot } = Math
export const D = {
  bull: { x: -3.6, z: 6.2, w: 4.0, d: 2.0, h: 2.5, scale: 1.72 },
  hall: { x0: 4.6, x1: 21, z0: -12.6, z1: -4.2, eave: 4.0, ridge: 6.7, bays: 5 },
  pens: { x0: -21.4, w: 7.4, n: 3, z0: -12.6, z1: -3.4, h: 1.35 },
  scale: [10.4, 3.4], trough: [-14.6, 3.4], table: [16.6, -8.8], cart: [17.2, 7.6],
  oxen: [[0, -4.0, -9.6, 0.35, 0], [0, -1.9, -6.6, -2.5, 1], [1, -4.9, -8.0, -0.2, 2], [1, -2.2, -7.0, 0.3, 3], [2, -4.6, -6.6, 1.2, 4], [2, -2.3, -10, 0.15, 5]], // pen, x and z in it, turn, which beast
  led: [-9.6, 9.6], people: [[-7.4, 9.8, 1.5], [8.0, 4.6, 2.4], [-14.0, -2.4, 3.0]],
}
const H = D.hall, P = D.pens, B = D.bull
export const penX = (i) => P.x0 + i * P.w
export const posts = Array.from({ length: H.bays + 1 }, (_, i) => H.x0 + 0.3 + ((H.x1 - H.x0 - 0.6) * i) / H.bays)
const discs = [[...D.trough, 2.1], [D.scale[0] - 1.6, D.scale[1], 1.4], [D.scale[0], D.scale[1], 1.5], [D.scale[0] + 1.6, D.scale[1], 1.4], [D.scale[0] + 2.7, D.scale[1] - 0.7, 1.4], [...D.cart, 2.6], [D.cart[0] - 2.6, D.cart[1] - 0.95, 0.95], [D.led[0], D.led[1], 1.9], ...D.people.map(([x, z]) => [x, z, 0.75]), [-0.4, 8.2, 1.0]]
export function height(x, z) {
  if (x > P.x0 - 0.6 && x < P.x0 + P.n * P.w + 0.6 && z > P.z0 - 0.6 && z < P.z1 + 0.6) return null
  if (abs(x - B.x) < B.w / 2 + 0.6 && abs(z - B.z) < B.d / 2 + 0.6) return null
  if (x > H.x0 - 0.6 && x < H.x1 + 0.6) { if (z > H.z0 - 0.7 && z < H.z0 + 2.4) return null; for (const u of posts) if (hypot(x - u, z - H.z1 + 0.3) < 0.75) return null; if (abs(x - D.table[0]) < 2.0 && abs(z - D.table[1]) < 1.1) return null }
  for (const [a, c, r] of discs) if (hypot(x - a, z - c) < r) return null
  return 0
}
const hallBoxes = [[(H.x0 + H.x1) / 2, H.z0 + 0.2, H.x1 - H.x0, 0.4, 0, H.eave], [(H.x0 + H.x1) / 2, (H.z0 + H.z1) / 2, H.x1 - H.x0, H.z1 - H.z0 - 2, H.eave + 0.4, H.ridge - 0.6], ...posts.map((x) => [x, H.z1 - 0.3, 0.5, 0.5, 0, H.eave]), [D.table[0], D.table[1], 2.8, 1, 0, 1]]
const penBoxes = [[P.x0 + (P.n * P.w) / 2, P.z0, P.n * P.w, 0.2, 0, P.h], [P.x0 + (P.n * P.w) / 2, P.z1, P.n * P.w, 0.2, 0, P.h], ...[0, 1, 2, 3].map((i) => [penX(i), (P.z0 + P.z1) / 2, 0.2, P.z1 - P.z0, 0, P.h])]
const put = [{ piece: 'market' }]
export default {
  r: 28, outside: put, people: [[2.6, 9.6, 3.6], [13, 0.4, 2.8]], floor: () => 0,
  boxes: { market: [...hallBoxes, ...penBoxes, [B.x, B.z, B.w, B.d, 0, B.h], [B.x, B.z, 4, 1.2, B.h, B.h + 2.9], [...D.trough, 3.2, 1.2, 0, 0.8], [...D.cart, 3.4, 2, 0, 1.6], [...D.scale, 3.6, 0.8, 0, 2]] },
  views: [{ from: [0.3, 0.22, 1], aim: [0, 1.6, -1], fit: 19, wide: 34 }, { from: [0.05, 0.1, 1], aim: [-3.6, 3, 5], fit: 7.5, wide: 14 }, { from: [1, 0.12, 0.5], aim: [-3.6, 3.6, 6.2], fit: 6, wide: 11 }, { from: [1, 0.3, 0.45], aim: [0, 1.6, 0], fit: 19, wide: 34 }, { from: [-0.5, 0.3, -1], aim: [0, 1.6, 0], fit: 19, wide: 34 }, { from: [-0.55, 0.35, 1], aim: [-13, 1, -6], fit: 9, wide: 17 }],
  inside: {
    r: 28, put, ground: true, floor: height,
    views: [{ name: 'Under the bull', at: [2.2, 11.8], look: [-3.4, 3.6, 5.6], fov: 64 }, { name: 'The weighing place', at: [10.6, 8.2], look: [10.6, 2, 1], fov: 62 }, { name: 'The pens', at: [-10.4, 0.2], look: [-13, 1, -8], fov: 66 }],
    entrances: [{ name: 'Front', at: [0, 14.4] }, { name: 'From the river', at: [-23, 6] }, { name: 'From the city', at: [23, 0] }],
    quests: [{ name: 'Before the bull', at: [-3.6, 9.4], why: 'Everybody in the city can find the bull, so people meet here.' }, { name: 'Under the roof', at: [9.4, -7.4], why: 'Shade, a price list and people who listen.' }],
    people: [[-3.4, 9.6, 3.0]], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
