// The three temples at the vegetable market, as great.js takes its buildings: Janus, Juno Sospita and Hope. Where they stand and which way they
// look comes from the city's plan; measures, floor and solid parts are the models' own (tools/street/plan/holitorium.js).
import janus from './tools/street/plan/janus.js'
import juno from './tools/street/plan/juno.js'
import spes from './tools/street/plan/spes.js'
const { abs, min, max } = Math
// porch: a spot just behind the front columns. Null where they stand too close for him: he climbs the steps, and no farther.
function temple(name, plan, porch, people) {
  const D = plan.measures, P = D.podium, run = D.steps * 0.4
  const on = (u, v) => abs(u) < P.x + 0.3 && v < P.front && v > P.back - 0.3
  const floor = (u, v) => (!porch && on(u, v) ? null : plan.walk(u, v))
  const under = (u, v) => abs(u) < P.x && v < P.front && v > P.back && floor(u, v) !== null
  return {
    name,
    h: D.ridge,
    sight: !porch,
    airy: true, // from its porch he sees the whole market
    plan: { ...plan, inside: { views: [], quests: [], people: [], entrances: [], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } } } },
    plot: [D.w / 2, D.d / 2],
    height: (u, v) => (abs(u) > D.w / 2 || abs(v) > D.d / 2 ? 0 : floor(u, v)),
    // He goes up the steps on one straight line.
    slope: (u, v) => (abs(u) > D.stair || v < P.front - 0.2 || v > P.front + run || floor(u, v) === null ? null : D.high * (1 - min(1, max(0, (v - P.front + 0.2) / run)))),
    room: under, // the porch and the walks under the roof
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: porch || [1.6, D.d / 2 + 1.4],
    heart: porch || [1.6, D.d / 2 + 1.4],
    arrive: [1.6, D.d / 2 + 2.5],
    front: [3, D.d / 2 + 7],
    ceiling: (u, v) => (abs(u) < D.beams.x && v > D.beams.back && v < D.beams.front ? D.top - 0.1 : 99),
    low: 0,
    outer: 'temple',
    inner: ['market'],
    doors: {},
    draw: { temple: 70, roof: 70, market: 70 },
    sooner: 30,
    people,
  }
}
export const market = {
  janus: temple('Temple of Janus', janus, [0, 4.15], [[-1.4, 10, 0.4, 'citizen']]),
  juno: temple('Temple of Juno Sospita', juno, [0, 3.8], [[2.6, 11.2, 3, 'vestal']]),
  spes: temple('Temple of Hope', spes, null, [[-3.2, 9.3, 3.1, 'citizen']]),
}
