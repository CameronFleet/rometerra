// The cattle market by the river, as great.js takes its buildings: the four-way arch over the lane to the Velabrum, the great altar of
// Hercules, and the market with its bronze bull. Measures, floors and walls are the models' own plans.
import ara, { height as altarFloor } from './tools/street/plan/maxima.js'
import bull, { D as M, height as marketFloor } from './tools/street/plan/southmarket.js'
import janus, { D as J, height as archFloor } from './tools/street/plan/mark48.js'
const open = { slope: () => null, into: () => 0, gate: () => false, steps: [], doors: {} } // nothing to be shut in, no stairs of its own
export const cattle = {
  mark48: {
    ...open,
    name: 'Four-way Arch',
    h: J.peak + 0.5,
    arch: true,
    plan: janus,
    plot: [5.8, 5.8],
    height: archFloor,
    room: () => false,
    venue: [0, 0],
    arrive: [0, 8],
    front: [2.2, 12],
    ceiling: () => 99,
    outer: 'arch',
    inner: [],
    draw: { arch: 90 },
    sooner: 40,
    people: [],
  },
  // He walks round it and up its steps on every side.
  maxima: {
    ...open,
    name: 'Great Altar of Hercules',
    h: 4.8,
    sight: true,
    airy: true,
    plan: { ...ara, boxes: { altar: ara.boxes.altar.filter((q) => q[5] > 1) } }, // (its steps are floor, not wall)
    plot: [5, 4.375],
    height: altarFloor,
    room: () => false,
    venue: [0.75, 1.3],
    heart: [0.75, 1.3],
    arrive: [0.75, 5.6],
    front: [2.5, 8],
    ceiling: () => 99,
    outer: 'altar',
    inner: [],
    draw: { altar: 80 },
    court: true,
    sooner: 30,
    people: [],
  },
  // Open ground between the bull, the pens and the hall; low on the river side, so that the two temples stay in sight.
  southmarket: {
    ...open,
    name: 'River Cattle Market',
    h: M.hall.ridge + 0.2,
    sight: true,
    airy: true,
    plan: { ...bull, boxes: { market: bull.boxes.market.filter((q) => q[4] < 3) } }, // (one walks about under the roof of the hall; `ceiling` keeps the lens below it)
    plot: [22.5, 13.75],
    height: marketFloor,
    room: () => false,
    venue: [0, 0],
    heart: [0, 0],
    arrive: [0, 15.2],
    front: [3, 17],
    ceiling: (u, v) => (u > M.hall.x0 && u < M.hall.x1 && v > M.hall.z0 && v < M.hall.z1 ? M.hall.eave - 0.1 : 99),
    outer: 'market',
    inner: [],
    draw: { market: 90 },
    court: true,
    sooner: 40,
    people: [],
  },
}
