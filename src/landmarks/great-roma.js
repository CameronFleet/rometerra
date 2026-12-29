// The Temple of Venus and Roma, as great.js takes its buildings. Measures, floor and solid parts are the model's own plan.
import roma, { D, height as floor } from '../../tools/street/plan/roma.js'
const { abs, max, min } = Math
const Y = D.yard, T = D.temple, W = D.walk
// A flight as one straight line: d metres out from its top riser, n steps from `low` up to `high`.
const line = (d, n, low, high) => { const run = n * D.tread; return d < -D.tread || d > run ? null : high - (high - low) * min(1, max(0, (d + D.tread / 2) / run)) }
const under = (u, v) => abs(u) < W.xs.at(-1) + 0.4 && abs(v) > W.rows[0] - 0.3 && abs(v) < W.rows[1] + 0.4
const porch = (u, v) => abs(u) < T.x && abs(v) < T.z
export const venusRoma = {
  roma: {
    name: 'Temple of Venus and Roma',
    plan: { ...roma, inside: { ...roma.inside, views: [] } },
    plot: [D.w / 2, D.d / 2],
    height: (u, v) => (abs(u) > D.w / 2 || abs(v) > D.d / 2 ? 0 : floor(u, v)),
    slope: (u, v) => {
      if (floor(u, v) === null) return null
      if (u < -Y.in + D.tread && abs(v) < D.west.half) return line(-Y.in - u, Y.n, 0, D.deck)
      if (u > Y.in - D.tread && abs(v) > D.east.from && abs(v) < D.east.to) return line(u - Y.in, Y.n, 0, D.deck)
      if (v > D.south.in - D.tread && abs(u) < D.south.half) return line(v - D.south.in, Y.n, 0, D.deck)
      return line(max(abs(u) - T.x, abs(v) - T.z), T.n, D.deck, D.floor)
    },
    room: (u, v) => porch(u, v) || under(u, v),
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [-23.5, 0],
    heart: [-23.5, 0],
    arrive: [0, 27],
    front: [8, 30],
    ceiling: (u, v) => (porch(u, v) ? D.top + 0.4 : under(u, v) ? D.deck + W.h : 99),
    low: 3,
    outer: 'yard',
    inner: [],
    doors: {},
    draw: { yard: 42, walks: 42, temple: 42, roof: 42, life: 42 },
    fine: ['yard', 'walks', 'temple', 'roof', 'life'], // (it stands beside the whole Forum: in full only for who is at it)
    court: true, // people stand about in the open
    airy: true, // open porches, no hall to be shut in
    sooner: 50,
    people: [[-30, -6, 1.7, 'citizen'], [-29.6, 8.6, 1.3, 'scribe'], [29.8, 6.4, 2.2, 'vestal'], [11.5, 17.4, 0.4, 'eques'], [-9, 22, 2.8, 'citizen']],
  },
}
