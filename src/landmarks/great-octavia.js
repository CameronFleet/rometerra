// The Portico of Octavia, as great.js takes its buildings. Measures, floor and walls are the model's own plan.
// The gate stands open: through it into the court with its two temples (shut), or by the gate's side arches into the colonnade.
import octavia, { D, height as floor } from '../../tools/street/plan/octavia.js'
const { abs, min, max } = Math
const Q = D.gate, T = D.temple, W = D.wall, E = D.edge, top = D.F + D.col.h, wx = W.x - W.thick
const under = (u, v) => abs(u) < Q.x + 0.3 && v > Q.z0 - 0.4 && v < Q.z1 + 0.4 // the gate's roof
const line = (d, y) => y + D.rise * max(0, 0.5 - d / D.tread) // straight through the middle of the treads; d: how far it is still to the foot, less than 0 on the steps
// The boxes are what the lens stops at (the floor says where he can walk). Without the colonnade's thin columns: one that passes
// behind him must not pull it to his head and let it go again.
// And behind their porches the temples are solid as wide as they stand, or it would slip in between Jupiter's columns.
const around = [-1, 1].map((s) => [s * T.x, (T.room.front + T.back) / 2, 2 * T.half + 0.3, T.room.front - T.back + 0.2, 0, T.eave])
const boxes = { ...octavia.boxes, portico: octavia.boxes.portico.filter(([, , w, d]) => w !== 0.6 || d !== 0.6), temples: [...octavia.boxes.temples, ...around] }
export const porticoes = {
  octavia: {
    name: 'Portico of Octavia',
    airy: true, // nothing to shut: open to the sky, and it takes no other building's turn
    plan: { ...octavia, boxes },
    plot: [D.X, D.Z],
    h: 11.2,
    height: (u, v) => (abs(u) > D.X || abs(v) > D.Z ? 0 : floor(u, v)),
    slope: (u, v) => {
      if (floor(u, v) === null) return null
      if (v > Q.z1 - 0.2 && abs(u) < Q.x - 0.8) return min(D.F, line(v - Q.z1 - 2 * D.tread, 0))
      return abs(abs(u) - T.x) < T.stair && v > T.front - 0.2 && v < T.foot + 0.2 ? min(T.y, line(v - T.foot, D.G)) : null
    },
    room: (u, v) => (abs(u) < wx && v > W.z + W.thick && v < D.col.out - 0.3) || (abs(u) < Q.x - Q.thick && v > 0 && v < Q.z1),
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 10], // in the court, before the riders
    heart: [0, 10],
    arrive: [0, 25],
    front: [3, 27],
    ceiling: (u, v) => {
      const a = abs(u)
      if (under(u, v)) return a > Q.x - Q.thick - 0.1 ? D.F + Q.arch.spring + 0.9 : Q.top
      if (a > E.x || v > E.front || v < E.back) return top + 0.5
      return abs(a - T.x) < T.half && v > T.back && v < T.z + 0.4 ? T.top : 99
    },
    low: 1.2,
    outer: 'gate',
    inner: ['court'],
    doors: {},
    draw: { gate: 110, portico: 110, temples: 110, court: 70 },
    court: true, // people stand about in the open
    sooner: 45,
    people: [[-3.4, 25.2, 2.9, 'citizen'], [-3.2, 15.4, 0.6, 'eques'], [-17.4, -4, 2.8, 'scribe'], [12.9, 12.4, 2.4, 'vestal']],
  },
}
