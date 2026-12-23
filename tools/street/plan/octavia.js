// The Portico of Octavia as Septimius Severus rebuilt it in AD 203: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints, quest spots.
// Metres. The middle of the lot (41.25 x 45) is the origin; +z the front, towards the Theatre of Marcellus. The gate keeps three quarters of its height, the court only about a third of its length.
const { abs, floor, hypot, max, min } = Math, SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i), r2 = (v) => Math.round(v * 100) / 100
const R = 0.1625
export const D = {
  X: 20.6, Z: 22.5, rise: R, tread: 0.4, G: R, F: 3 * R, // the court lies one step over the street, the floor of the porticoes two more
  wall: { x: 19.6, z: -21.6, thick: 0.5 }, col: { x: 15.9, front: 15.3, out: 18.9, back: -17.9, h: 4.0, r: 0.29 }, beam: 0.7,
  edge: { x: 15.4, front: 14.8, back: -17.4, out: 19.4 }, // where the porticoes' floor ends
  gate: { x: 6.9, thick: 0.8, z0: 12.6, z1: 21.7, cols: [1.75, 4.25], front: 20.9, back: 13.4, h: 6.6, r: 0.43, high: 1.35, slope: 0.34, arch: { z: 17.1, r: 1.35, spring: 2.6 } },
  temple: { x: 8.7, n: 7, half: 4.35, front: 3.6, back: -13.2, stair: 3.25, cols: [1.65, 3.75], z: 3.0, gap: 2.6, h: 6.3, r: 0.4, high: 1.15, beam: 4.1, slope: 0.36, room: { front: -1.5, back: -12.9 }, door: { half: 1.15, high: 3.9 } },
  base: { x: 1.6, z0: 1.4, z1: 8.2, h: 0.75 }, // Alexander's riders
}
const T = D.temple, Q = D.gate, C = D.col, E = D.edge
T.y = D.G + T.n * R; T.foot = T.front + (T.n - 1) * D.tread; Q.top = D.F + Q.h; Q.eave = Q.top + Q.high * 1.02; T.top = T.y + T.h; T.eave = T.top + T.high * 1.02
export const frontRow = [8.9, 12.4], sideRow = range(9).map((i) => r2(C.back + ((C.front - C.back) * (i + 1)) / 10)), backRow = range(8).map((i) => r2(-C.x + (2 * C.x * (i + 1)) / 9))
export const inner = [...SIDES.flatMap((s) => [...frontRow.map((x) => [s * x, C.front]), [s * C.x, C.front], [s * C.x, C.back], ...sideRow.map((z) => [s * C.x, z])]), ...backRow.map((x) => [x, C.back])]
export const outer = SIDES.flatMap((s) => [...frontRow, C.x].map((x) => [s * x, C.out]))
export const cornelia = { x: -12.6, z: 10.3, yaw: 0.7 }, altars = [[-8.7, 9.7], [8.7, 9.7]]
export const people = { reader: { x: 5.6, z: -19.9, yaw: 0.5 }, look: { x: 3.6, z: 9.5, yaw: -2.2 } }
const steps = (d, top, n) => top - R * min(n, floor(d / D.tread) + 1) // d: how far past the top riser
export function height(x, z) { // the floor; null where nobody can stand
  const a = abs(x), g = Q.x - Q.thick
  if (a > D.wall.x + 0.45 || z < D.wall.z - 0.45 || z > D.Z) return 0
  if (Object.values(people).some((p) => hypot(x - p.x, z - p.z) < 0.55)) return null
  if (a > D.wall.x - D.wall.thick - 0.35 || z < D.wall.z + D.wall.thick + 0.35) return null
  if (a < Q.x + 0.35) { // the gate
    if (z > Q.z1) return a < g - 0.3 ? steps(z - Q.z1, D.F, 3) : a < g + 1.1 ? null : 0
    if (z > Q.z0) {
      if (a > g - 0.35) return abs(z - Q.arch.z) < Q.arch.r - 0.3 ? D.F : null
      return [Q.front, Q.back].some((c) => Q.cols.some((k) => hypot(a - k, z - c) < 0.85)) ? null : D.F
    }
  }
  if (z > C.out - 0.65) return z > E.out + 0.95 ? 0 : null
  if (inner.some(([c, d]) => hypot(x - c, z - d) < 0.65)) return null
  const d = a < Q.x + 0.35 ? min(E.x - a, Q.z0 - z, z - E.back) : min(E.x - a, E.front - z, z - E.back) // how far into the court
  if (d < 0) return D.F
  if (a < Q.x + 0.35 && a > g - 0.35 && z > Q.z0 - 0.3) return null
  if (a < D.base.x + 0.4 && z > D.base.z0 - 0.4 && z < D.base.z1 + 0.4) return null
  if (hypot(x - cornelia.x, z - cornelia.z) < 1.15 || altars.some(([c, e]) => abs(x - c) < 1.05 && abs(z - e) < 0.85)) return null
  const u = a - T.x, w = abs(u)
  if (w < T.half + 0.6 && z > T.back - 0.6 && z < T.foot + 0.35) {
    if (w < T.stair - 0.3 && z > T.front) return z > T.foot ? D.G : steps(z - T.front, T.y, T.n)
    if (w > T.half - 0.45 || (z > T.front - 0.1 && w > T.stair - 0.3) || z < T.room.front + 0.45) return null
    return T.cols.some((c) => hypot(w - c, z - T.z) < 0.8 || (c > 2 && hypot(w - c, z - T.z + T.gap) < 0.8)) ? null : T.y
  }
  return steps(d, D.F, 2)
}
export const boxes = { gate: [], portico: [], temples: [], court: [] }
{
  const { gate: g, portico: p, temples: t, court: c } = boxes, W = D.wall, A = Q.arch, zm = (Q.z0 + Q.z1) / 2
  for (const s of SIDES) {
    for (const [a, e] of [[Q.z0 + 0.3, A.z - A.r], [A.z + A.r, Q.z1 - 0.3]]) g.push([s * (Q.x - Q.thick / 2), (a + e) / 2, Q.thick, e - a, 0, Q.top])
    g.push([s * (Q.x - Q.thick / 2), A.z, Q.thick, 2 * A.r, A.spring + 1, Q.top])
    for (const x of Q.cols) for (const z of [Q.front, Q.back]) g.push([s * x, z, 1, 1, 0, Q.top])
    p.push([s * (W.x - W.thick / 2), (W.z + E.out) / 2, W.thick, E.out - W.z, 0, 5.4], [s * (Q.x + W.x) / 2, C.out, W.x - Q.x, 0.4, 0, D.F + 1], [s * 17.7, (W.z + E.out) / 2, 4.6, E.out - W.z, D.F + C.h, 6])
    p.push([s * (Q.x + 15.4) / 2, 17.1, 15.4 - Q.x, 4.6, D.F + C.h, 6])
    t.push([s * T.x, (T.front + T.back) / 2, 2 * T.half, T.front - T.back, 0, T.y], [s * T.x, (T.room.front + T.room.back) / 2, s > 0 ? 4.8 : 7.8, T.room.front - T.room.back, T.y, T.top], [s * T.x, (3.4 + T.back) / 2, 8.4, 3.4 - T.back, T.top, T.eave + 1.2])
    for (const e of SIDES) t.push([s * T.x + e * (T.stair + T.half) / 2, (T.front + T.foot) / 2, T.half - T.stair, T.foot - T.front, 0, T.y])
    for (const e of SIDES) for (const x of T.cols) t.push([s * T.x + e * x, T.z, 0.95, 0.95, T.y, T.top])
    for (const e of SIDES) t.push([s * T.x + e * 3.75, T.z - T.gap, 0.95, 0.95, T.y, T.top])
  }
  g.push([0, zm, 2 * Q.x, Q.z1 - Q.z0, Q.top, Q.eave + 1.2]); p.push([0, W.z + W.thick / 2, 2 * W.x, W.thick, 0, 5.4], [0, -19.7, 31, 4.6, D.F + C.h, 6])
  for (const [x, z] of [...inner, ...outer]) p.push([x, z, 0.6, 0.6, 0, D.F + C.h])
  c.push([0, (D.base.z0 + D.base.z1) / 2, 2 * D.base.x, D.base.z1 - D.base.z0, 0, 3.6], [cornelia.x, cornelia.z, 1.4, 1.4, 0, 3]); for (const [x, z] of altars) c.push([x, z, 1.4, 1, 0, 1.3]); for (const q of Object.values(people)) c.push([q.x, q.z, 0.7, 0.7, 0, 2.4])
}
const pieces = ['gate', 'portico', 'temples', 'court'].map((piece) => ({ piece }))
const views = [
  { name: 'The gate from the street', at: [3, 29], look: [0, 6, 17], fov: 74 }, { name: 'In the gate', at: [0, 17.4], look: [0, 3.4, 4], fov: 80 }, { name: 'Two temples', at: [-0.6, 11.3], look: [-9, 5, -1], fov: 92 },
  { name: 'Under the portico', at: [-17.5, 12], look: [-16.6, 2.6, -8], fov: 80 }, { name: 'The libraries', at: [0, -15.4], look: [-1, 2.6, -21], fov: 90 }, { name: 'Back to the gate', at: [3.4, -7], look: [-0.6, 5.4, 14], fov: 80 },
]
export default {
  r: 30, measures: D, walk: height, boxes, fade: {},
  views: [
    { from: [0.3, 0.13, 1], aim: [0, 4.6, 14], fit: 25, wide: 50 }, { from: [0.05, 0.1, 1], aim: [0, 5, 18], fit: 17, wide: 36 }, { from: [0.45, 0.6, 1], aim: [0, 2, 0], fit: 44, wide: 76 },
    { from: [-1, 0.3, 0.35], aim: [0, 3, 0], fit: 44, wide: 74 }, { from: [0.4, 0.42, -1], aim: [0, 3, 0], fit: 44, wide: 74 },
  ],
  outside: pieces, people: [[-3.4, 25, 2.9], [9.6, 24.4, -2.2]], doors: { temples: SIDES.map((s) => [s * T.x, T.room.front]) },
  floor: (u, v) => height(u, v) ?? 0,
  inside: {
    r: 30, ground: true, put: pieces, floor: height, views, people: [[-3.2, 15.4, 0.6, D.F], [-17.4, -4, 2.8, D.F], [12.9, 12.4, 2.4, D.G]],
    entrances: [{ name: 'The gate', at: [0, 23.6] }],
    quests: [
      { name: 'The wrong temple', at: [-7.0, 0.6], why: 'Eagles for Juno, peacocks for Jupiter: the porters mixed them up and nobody dared to change it. What else came to the wrong door?' },
      { name: 'Behind the last rider', at: [0.4, -0.4], why: 'From the street you see three bronze horsemen, and nobody who stands behind them.' },
      { name: 'Between the two library doors', at: [-1.4, -19.4], why: 'Greek on one side, Latin on the other. The reader has been on the same page all morning.' },
    ],
    light: { day: {}, dusk: { lamp: 1.1 }, night: { lamp: 1.2 } },
  },
}
