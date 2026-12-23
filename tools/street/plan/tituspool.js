// The Baths of Titus, opened in AD 80: their measures (the model reads them from here too), what is solid, where the great stair can be walked.
// Metres. The middle of the lot (77.5 x 75) is the origin; +z the front, towards the Colosseum; y = 0 the shelf on the hill the lot lies on. Everything at 0.62 of the width and depth Palladio's plan is given.
const { abs, floor, min } = Math, SIDES = [1, -1], R = 0.1625
export const D = {
  X: 38.2, back: -37, T: 12 * R, // the terrace: how high over the shelf
  stair: { x: 7.4, n: 12, tread: 0.4, top: 32.2 },
  porch: { x: 12.6, z0: 26.6, z1: 31.2, arches: [-5, 0, 5], r: 1.6, spring: 2.75, col: 5, high: 1.25, attic: 0.45 }, // heights over the terrace
  wall: { z: 31, thick: 0.9, h: 3.7, bay: 5.12 }, // round the terrace
  hot: { x0: 1.1, x1: 12.3, z0: -9, z1: 4.6, spring: 7.2, r: 5.6 }, // the twin hot rooms
  warm: { x: 13, z0: -20, h: 7.2 },
  cold: { x: 17.4, z0: -33.6, z1: -20, spring: 11.4, r: 5.8 }, // the cold hall: three bays
  wing: { x0: 13, x1: 36.4, z0: -33.6, z1: -4, h: 6.2, court: { x0: 20.4, x1: 32.8, z0: -30, z1: -14.6 } },
}
const { T, stair: S } = D
S.foot = S.top + (S.n - 1) * S.tread
export function height(x, z) { // the shelf in front, the stair and its landing; null where nobody can stand
  const a = abs(x)
  if (a > D.X + 0.4 || z < D.back - 0.4 || z > S.foot + 0.05) return 0
  if (a < S.x - 0.35 && z > D.porch.z1 + 0.45) return z < S.top ? T : T - R * min(S.n, floor((z - S.top) / S.tread) + 1)
  return z > D.wall.z + 0.45 && a > S.x + 1.5 ? 0 : null
}
export const boxes = { front: [], terrace: [], block: [] }
{
  const { front: f, terrace: t, block: k } = boxes, P = D.porch, W = D.wall, H = D.hot, C = D.cold, G = D.wing, Q = G.court, top = T + P.col + P.high + P.attic
  f.push([0, (P.z0 + P.z1) / 2, 2 * P.x, P.z1 - P.z0, 0, top])
  for (const s of SIDES) {
    f.push([s * (S.x + 0.6), (P.z1 + S.foot) / 2, 1.2, S.foot - P.z1, 0, T + 0.5], [s * (P.x + D.X) / 2, W.z - W.thick / 2, D.X - P.x, W.thick, 0, T + W.h])
    t.push([s * (D.X - W.thick / 2), (W.z + D.back) / 2, W.thick, W.z - D.back, 0, T + W.h])
    k.push([s * (H.x0 + H.x1) / 2, (H.z0 + H.z1) / 2, H.x1 - H.x0, H.z1 - H.z0, 0, T + H.spring + H.r * 0.8], [s * (G.x0 + G.x1) / 2, (Q.z1 + G.z1) / 2, G.x1 - G.x0, G.z1 - Q.z1, 0, T + G.h + 1])
    k.push([s * (G.x0 + Q.x0) / 2, (G.z0 + Q.z1) / 2, Q.x0 - G.x0, Q.z1 - G.z0, 0, T + G.h], [s * (G.x1 + Q.x1) / 2, (G.z0 + Q.z1) / 2, G.x1 - Q.x1, Q.z1 - G.z0, 0, T + G.h])
  }
  t.push([0, W.z - (W.z - D.back) / 2, 2 * D.X, W.z - D.back, 0, T], [0, D.back + W.thick / 2, 2 * D.X, W.thick, 0, T + W.h])
  k.push([0, (C.z0 + C.z1) / 2, 2 * C.x, C.z1 - C.z0, 0, T + C.spring + C.r * 0.8], [0, (D.warm.z0 + H.z0) / 2, 2 * D.warm.x, H.z0 - D.warm.z0, 0, T + D.warm.h])
}
const outside = ['front', 'terrace', 'block'].map((piece) => ({ piece }))
export default {
  r: 54, measures: D, walk: height, boxes, fade: {}, outside, floor: (u, v) => height(u, v) ?? 0,
  people: [[-3.4, 38.4, 2.8], [2.2, 34.8, 0.4], [9.4, 38.2, -2.4]],
  views: [
    { from: [-0.28, 0.04, 1], aim: [0, 7, 10], fit: 40, wide: 78 }, { from: [0.12, 0.06, 1], aim: [0, 5, 28], fit: 17, wide: 34 }, { from: [0.45, 0.5, 1], aim: [0, 3, 0], fit: 50, wide: 90 },
    { from: [-1, 0.35, 0.35], aim: [0, 4, 0], fit: 50, wide: 90 }, { from: [0.35, 0.4, -1], aim: [0, 4, -4], fit: 50, wide: 90 },
  ],
}
