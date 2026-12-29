// The great buildings of the bigger city that Lucius can walk into (map 2 only): where each stands, how high its floor
// is, what is solid, and what is its room. Shapes come from the models' own plans (tools/street/plan), so floor and stone
// agree; places from the city's plan (city-plan.js). No three.js here. great-view.js draws them; landmarks.js answers for
// them together with the three smaller landmarks.
//
// The room is drawn only once it has been fetched. Until then its doors are shut: `barred` keeps Lucius out. The ground
// inside is open in the walking grid all the time, so routes and saves in there stay good.
import { CELLS } from '../../models/great-cells.js'
import { lookedAt } from './great-seen.js'
import lapis, { height as lapisFloor } from '../../tools/street/plan/lapisniger.js'
import mensae, { height as mensaeFloor } from '../../tools/street/plan/mensae.js'
import { PLAN } from '../city/city-plan.js'
import pantheon, { D, height as pantheonFloor } from '../../tools/street/plan/pantheon.js'
import colosseum, { A, B, D as DEEP, size as C, box as BOX, where, floor as arenaFloor, rings } from '../../tools/street/plan/colosseum.js'
import augustus, { D as F, height as forumFloor, walls as party } from '../../tools/street/plan/augustus.js'
import nerva, { D as N, height as nervaFloor, walls as nervaWalls, endZ, wingZ } from '../../tools/street/plan/nerva.js'
import caesar, { D as V, height as caesarFloor, walls as caesarWalls } from '../../tools/street/plan/caesar.js'
import trajan, { D as J, height as trajanFloor, before } from '../../tools/street/plan/trajan.js'
import peace, { D as Q, height as peaceFloor } from '../../tools/street/plan/peace.js'
import curia, { D as S, height as curiaFloor } from '../../tools/street/plan/curia.js'
import aemilia, { D as P, height as aemiliaFloor, bayX, spectators } from '../../tools/street/plan/aemilia.js'
import constantine, { height as constantineFloor } from '../../tools/street/plan/constantine.js'
import jupiter, { D as I, height as jupiterFloor } from '../../tools/street/plan/jupiter.js'
import circus, { size as K, where as bay, floor as trackFloor, seatY, gate as start, ways as paths, off as spotIn, ARCH, room as cellar, zones as blocks } from '../../tools/street/plan/circus.js'
import pompey, { T as X, G as Y, W0, place as fromStage, height as pompeyFloor } from '../../tools/street/plan/pompey.js'
import ulpia, { D as U, height as ulpiaFloor } from '../../tools/street/plan/ulpia.js'
import titus, { D as R, height as titusFloor } from '../../tools/street/plan/titus.js'
import { houses } from './great-houses.js'
import { market } from './great-market.js'
import { temples } from './great-apollo.js'
import { venusRoma } from './great-roma.js'
import { baths } from './great-baths.js'
import { nova } from './great-constantine.js'
import { theatres } from './great-marcellus.js'
import { cattle } from './great-cattle.js'
import { claudius } from './great-claudius.js'
import { mausoleum } from './great-mausoleum.js'
import { porticoes } from './great-octavia.js'
import { hillBaths } from './great-titus.js'
import { gardens } from '../terrain/gardens.js'
import saturn, { D as O, steps as saturnFloor } from '../../tools/street/plan/saturn.js'
import fabius, { height as fabiusFloor } from '../../tools/street/plan/mark4.js'
import fontinalis, { height as fontinalisFloor } from '../../tools/street/plan/mark138.js'
import capena, { height as capenaFloor } from '../../tools/street/plan/mark129.js'
import villa, { height as villaFloor } from '../../tools/street/plan/villa.js'
import augustusArch, { height as augustusArchFloor } from '../../tools/street/plan/mark3.js'
import faustina, { height as faustinaFloor } from '../../tools/street/plan/mark1.js'
import romulus, { height as romulusFloor } from '../../tools/street/plan/mark2.js'
import concord, { D as CC, height as concordFloor } from '../../tools/street/plan/concord.js'
import vespasian, { D as VE, height as vespasianFloor } from '../../tools/street/plan/vespasian.js'
import consentes, { height as consentesFloor } from '../../tools/street/plan/consentes.js'
import moneta, { D as MO, height as monetaFloor } from '../../tools/street/plan/moneta.js'
import divi, { D as TD, height as diviFloor } from '../../tools/street/plan/divi.js'
import castor, { D as KP, height as castorFloor } from '../../tools/street/plan/castor.js'
import juturna, { height as juturnaFloor } from '../../tools/street/plan/juturna.js'
import julia, { D as JU, HALL as KH, faceX, faceZ, height as juliaFloor } from '../../tools/street/plan/julia.js'
import rostra, { D as G, height as rostraFloor } from '../../tools/street/plan/rostra.js'
import severus, { height as severusFloor } from '../../tools/street/plan/severus.js'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// Built, but not to be seen yet: on this list a building stays the plain one it was. (To let one out, take it off.)
const WAITING = []
// (The side stairs of Castor's temple have a parapet to the square: a cell that close to it would let him step through.)
const twinsFloor = (u, v) => { const h = castorFloor(u, v); return v > 15.6 && v < 16.5 && Math.abs(u) > KP.tongue.x && h > 0.6 ? null : h }
const spot = (i, t) => { const p = spotIn(i, 0, 0, t); return [p[0], p[2]] }
const inGates = (u, v) => u > -176 && u < -120 && Math.hypot(start.cx - u, v - start.cz) < start.r
const define = {
  ...lookedAt,
  ...houses,
  pantheon: {
    name: 'Pantheon',
    plan: pantheon,
    plot: [22.9, 33.8], // half its width and depth, steps and all
    height: pantheonFloor,
    // A flight rises in a straight line through the middle of each tread.
    slope: (u, v) => {
      const s = v - D.z0 - D.edge
      return s > -0.25 && s < D.steps * D.tread && Math.abs(u) < D.wide ? D.floor * clamp(1 - (s + 0.25) / (D.steps * D.tread), 0, 1) : null
    },
    // Inside: past the bronze doors.
    room: (u, v) => { const t = v - D.z0; return (Math.abs(u) < D.hall && t > 0 && t < D.doorOut + 0.1) || Math.hypot(u, t) < D.wall },
    // How far in, 0 to 1: the light changes over the length of the way in.
    into: (u, v) => { const t = v - D.z0; return Math.abs(u) < D.hall && t > 0 ? 1 - smooth(t, D.room - 1, D.doorOut + 1.5) : Math.hypot(u, t) < D.wall ? 1 : 0 },
    gate: (u, v) => { const t = v - D.z0; return (Math.abs(u) < D.hall && t > 0 && t < D.doorOut + 0.8) || Math.hypot(u, t) < D.wall },
    steps: [[0, D.z0 + D.doorOut + 2.5]], // where he waits when the doors are shut
    venue: [0, -5],
    arrive: [0, 37],
    front: [16, 90], // open ground before it, from the street to the door: half its width, and how far out
    ceiling: (u, v) => { const t = v - D.z0; return t > D.room - 0.5 && Math.abs(u) < D.hall ? D.floor + (t > D.doorIn - 2 ? D.doorHigh : D.frameHigh) : 99 },
    tight: (u, v) => { const r = Math.hypot(u, v - D.z0); return r > D.room - 0.5 && r < D.deep - 0.4 && v < D.z0 + D.room * 0.9 }, // the mouths of the recesses, between their columns
    low: 5, // the lens keeps out of statues and shrines (nobody can stand there) below this height
    outer: 'outside',
    inner: 'within',
    // Metres from its walls to the lens: the full version is drawn from here, and sent for this much sooner.
    draw: { outside: 110, within: 60 },
    sooner: 60,
    // Who is in there: [u, v, facing, who]
    people: [[-1.6, 2.4, 1.3, 'scribe'], [0.3, 1.9, -1.4, 'eques'], [6.5, -12.5, -0.9, 'citizen'], [-9.5, -9, 1.2, 'vestal'], [7.8, -5.5, 2.4, 'vendor']],
  },
  colosseum: {
    name: 'Amphitheatrum Flavium · Colosseum',
    plan: colosseum,
    plot: [A + C.paving + 0.5, B + C.paving + 0.5],
    round: true,
    // The street, the corridor, the four passages, the sand and the emperor's box. The seats are only to look at for now.
    height: (u, v) => {
      const h = arenaFloor(u, v)
      if (h === null || h === 0 || passage(u, v)) return h
      const { d } = where(u, v)
      return d > C.ring - 0.1 && d < DEEP + 0.35 ? null : h
    },
    slope: (u, v) => {
      const d = B + v
      return v < 0 && Math.abs(u) < BOX.way && d > BOX.from - 0.2 && d < BOX.to ? C.floor + (BOX.y - C.floor) * clamp((d - BOX.from) / (BOX.to - BOX.from), 0, 1) : null
    },
    jump: 1.3, // (the box's stairs climb 1.2 m in a diagonal step)
    room: (u, v) => where(u, v).d > 1,
    into: (u, v) => (where(u, v).d > 1 ? 1 : 0),
    gate: (u, v) => where(u, v).d > C.back - 1.2, // the doors stand in the passages; the corridor is always open
    steps: [[0, B - 3.5], [A - 3.5, 0], [0, 3.5 - B], [3.5 - A, 0]],
    venue: [0, 3],
    arrive: [0, B + 9],
    front: [9, B + 16],
    ceiling: (u, v) => { const { d } = where(u, v); return d < C.ring ? C.arch[0][1] : passage(u, v) && d < DEEP - 0.5 ? C.wayTop : 99 },
    // The top of the seats under a lens that has gone out over them.
    // (his: how high he stands. From the emperor's box it stays out from under the vault behind him.)
    bowl: (u, v, his) => {
      const { d } = where(u, v)
      if (his > 3.5 && v < 0 && d < 28.6) return 99
      if (d > DEEP || passage(u, v) || d < C.ring) return 0 // (the corridor round the outside runs under the seats)
      for (const r of rings) if (d <= r.d0 && d >= r.d1) return r.y
      return d > 6.6 ? 24 : 0
    },
    outer: 'outside',
    inner: 'inside',
    draw: { outside: 200, awning: 200, inside: 130 },
    sooner: 70,
    people: [-1, 1].flatMap((s) => [-13, -10, 6, 9].map((v, i) => [s * (10 + i * 2), v, -s * (1.18 + 0.17 * i), i ? 'arena' : 'soldier'])),
  },
  forumaugustus: {
    name: 'Forum of Augustus',
    plan: augustus,
    yaw: augustus.place.yaw, // (its long axis runs across the lot the city's plan has)
    size: [augustus.place.w, augustus.place.d],
    plot: [41.3, 44],
    height: forumFloor,
    slope: (u, v) => {
      const run = F.steps * F.run
      return Math.abs(u) < F.stair && v > F.front - 0.1 && v < F.front + run && forumFloor(u, v) !== null ? F.pod * clamp(1 - (v - F.front) / run, 0, 1) : null
    },
    // The whole forum is one open room: the lens stays in it. Behind the great wall is the street.
    room: (u, v) => Math.abs(u) < 40 && v < 42.6 && v > (u < -18.8 ? -40.4 : u < -11 ? -32.6 - ((u + 18.6) * 4.6) / 7.6 : u < 2.3 ? -42.5 : u < 20.8 ? -42.5 + ((u - 2.3) * 11.2) / 18.5 : -31.4),
    into: () => 0,
    // Shut until they are there to see: the halls behind the colonnades, the giant's hall and the temple's own.
    gate: (u, v) => (Math.abs(u) > F.back - 0.8 && Math.abs(u) < 40 && v > -31 && v < 42.6) || (u < -18.8 && u > -29.3 && v < F.headL + 0.8 && v > -40.6) || (Math.abs(u) < F.cella + 0.4 && v < F.cellaFront + 0.8 && v > -41),
    steps: [[-26.5, F.pass.z], [26.5, F.pass.z], [0, F.cellaFront + 2.5], [-24.1, F.headL + 2.4]],
    venue: [0, 2],
    arrive: [F.gate.x, 48],
    front: [0, 0],
    ceiling: (u, v) => (Math.abs(u) < F.cella && v < F.cellaFront ? F.room : Math.abs(u) > F.back ? (Math.abs(v - F.pass.z) < 2 ? 4.8 : F.lowEave - 0.5) : Math.abs(u) > F.edge ? F.ceiling - 0.4 : 99),
    low: 3.5,
    outer: 'court',
    inner: ['halls', 'colossus', 'cella'],
    draw: { court: 110, temple: 110, cliff: 110, ...Object.fromEntries(Object.values(party).map((w) => [w.piece, 110])), halls: 45, colossus: 45, cella: 45 },
    sooner: 50,
    // The walls it shares with its neighbours stand on the lot's edges, each a piece with a place of its own.
    set: Object.fromEntries(Object.values(party).map((w) => [w.piece, w])),
    stroll: { people: 12, floor: 0, box: [-17.5, 18.5, -4, 41], posts: [[7.2, 8, 1.2], [8.6, 8.6, -1.95], [-7.4, 27, 0.5], [-6.7, 28.3, -2.65], [12.5, 33, -1.6], [11.1, 33, 1.55], [-12.6, 2.4, 2.9]] },
    people: [[-3, -2, 0.4, 'eques'], [-9.5, 20, 1.2, 'citizen'], [-8.2, 21, -2.2, 'scribe'], [-15.6, -8, -1.4, 'vendor'], [-24, -3, -0.6, 'citizen'], [24, 9, 1.2, 'eques'], [10, 24, -0.8, 'vestal']],
  },
  nerva: {
    name: 'Forum of Nerva',
    plan: nerva,
    yaw: nerva.place.yaw,
    size: [N.w, N.d],
    plot: [17.3, 46.6],
    height: nervaFloor,
    slope: (u, v) => {
      const run = N.steps * N.run
      return Math.abs(u) < N.stair - 0.3 && v > N.front - 0.1 && v < N.front + run && nervaFloor(u, v) !== null ? N.pod * clamp(1 - (v - N.front) / run, 0, 1) : null
    },
    room: (u, v) => Math.abs(u) < 16.2 && v < endZ(u) - 0.3 && v > (u > 0 ? -44 : wingZ(u) + 0.3),
    into: () => 0,
    // Shut until they are there to see: the temple's room, and the bookseller's hall with the way through to the Subura.
    gate: (u, v) => {
      const du = u - N.shoe.x, dv = v - N.shoe.z
      return (Math.abs(u) < N.cella && v < N.cellaFront - 0.2 && v > N.back) || (u > 7 && v < wingZ(u) - 0.5 && v > -44 && !(dv <= 0 ? Math.abs(du) < N.shoe.r + 0.3 : Math.hypot(du, dv) < N.shoe.r + 0.3))
    },
    steps: [[N.wing.arch.u, -24], [0, N.cellaFront + 1.6], [N.shoe.x, -44.6]],
    venue: [2, 4],
    arrive: [0, 49],
    front: [0, 0],
    ceiling: (u, v) => (Math.abs(u) < N.cella && v < N.cellaFront ? N.pod + 8.4 : u > 7 && v < wingZ(u) + 0.3 && v > -42 ? (v > wingZ(u, N.wing.thick) - 0.4 ? 5.6 : N.hall.high - 0.3) : 99),
    low: 3,
    outer: 'colonnade',
    inner: ['halls', 'cella'],
    draw: { colonnade: 110, temple: 110, ends: 110, 'wall-peace': 110, halls: 45, cella: 45 },
    sooner: 50,
    set: { 'wall-peace': nervaWalls.peace }, // (the wall towards Augustus is his)
    stroll: { people: 7, floor: 0, box: [-12.4, 12.4, -5, 39], posts: [[7.2, 13, 2.4], [8.2, 11.9, -0.75], [-7.5, 3.5, 0.3], [-7.1, 4.9, -2.85], [-6.6, 33.4, 1.9]] },
    people: [[-3.4, 24.6, 0.15, 'citizen'], [3.9, 20.2, 3, 'eques'], [11.35, 26.7, 1.6, 'vendor'], [-11.2, 10.1, -1.6, 'scribe'], [6.2, -2.3, 2.7, 'citizen'], [-2.4, 30.4, 0, 'vestal']],
  },
  caesarforum: {
    name: 'Forum of Caesar',
    plan: caesar,
    yaw: caesar.place.yaw,
    size: [V.w, V.d],
    plot: [23.2, 42],
    height: caesarFloor,
    slope: (u, v) => (Math.abs(u - V.ax) < V.stepHalf - 0.3 && v > V.stepFrom && v < V.stepFrom + V.run * V.steps ? V.pod - ((v - V.stepFrom) / V.run) * V.step : null),
    jump: 0.9, // (the temple's steps are steep, and lie across the grid)
    room: (u, v) => u > -22.2 && u < 22.6 && Math.abs(v) < 40.8,
    into: () => 0,
    // Its walks run all round the square just inside the walls, so while they are not there every outer door is shut.
    gate: (u, v) => u > -22.8 && u < 22.7 && Math.abs(v) < 41.2,
    steps: [[19.3, 43.6], [-24.6, 3.05], [-24.6, V.hall.door], [24.6, V.toAugustus.z], [24.6, V.toTrajan.z]],
    venue: [1, 12],
    arrive: [19.3, 45], // (the Curia stands before the other pair of its front doors, plan v3.4.2)
    front: [0, 0],
    ceiling: (u, v) => {
      const a = Math.abs(u - V.ax)
      if (a < V.cella && v < V.cellaFront) return V.pod + 7.5
      if (u < V.hall.out && v < V.head) return 5.2
      if (u < -17) return V.floor + V.shop.ceiling
      return (a > V.col || v > V.colZ) && v > V.head ? V.ceiling : 99
    },
    low: 3,
    outer: 'court',
    inner: ['halls', 'cella'],
    draw: { court: 110, temple: 110, side: 110, 'wall-trajan': 110, halls: 45, cella: 45 },
    sooner: 50,
    set: { 'wall-trajan': caesarWalls.trajan }, // (the wall towards Augustus is his)
    stroll: { people: 9, floor: 0, box: [-8, 14, -12, 32], posts: [[-3.2, 27, 1.3], [-1.8, 27.4, -1.85], [9.6, 11, 0.2], [9.9, 12.4, -2.95], [2.6, -8.2, 3.1]] },
    people: [[0.2, 12.4, 2.8, 'citizen'], [7.6, 22, 1.2, 'eques'], [8.9, 22.8, -2.1, 'scribe'], [-4.4, -8.6, 2.6, 'vestal'], [10.2, -6, 0.3, 'citizen'], [-3.6, 18.5, 0.6, 'vendor']],
  },
  peace: {
    name: 'Temple of Peace',
    plan: peace,
    yaw: peace.place.yaw,
    size: [Q.w, Q.d],
    plot: [41, 38.7],
    height: peaceFloor,
    slope: () => null,
    room: (u, v) => Math.abs(u) < 37.6 && v < 38 && v > -36,
    into: () => 0,
    // Shut until they are there to see: the hall of the goddess behind the big columns, and the room with the plan of Rome.
    gate: (u, v) => v < -25.5 && v > -36.6 && (Math.abs(u) < Q.hall.x || (u > Q.plan.x0 && u < Q.plan.x1)),
    steps: [[0, -23.8], [Q.plan.door, -23.8]],
    venue: [0, 28],
    arrive: [43, Q.side.z],
    front: [0, 0],
    ceiling: (u, v) => {
      const a = Math.abs(u)
      if (v < -25.4) return Q.rise + (a < Q.hall.x ? 10 : 9.4)
      if (a > Q.wall) return Q.rise + Q.recess.high
      if (a > Q.col || (v < Q.row && a > Q.porch.X)) return Q.rise + Q.order + Q.beam
      return 99
    },
    // The lens keeps out of the statues and flower beds; over the tables under the marble map it may look across.
    low: (u, v) => (v < -25.8 && u > Q.plan.x0 && u < Q.plan.x1 ? 1.3 : 3),
    outer: 'garden',
    inner: ['hall', 'plan'],
    draw: { garden: 110, walks: 110, front: 110, hall: 45, plan: 45 },
    sooner: 50,
    set: {}, // (the wall towards the Forum of Nerva is Nerva's)
    stroll: { people: 11, floor: 0, box: [-26, 27, -15, 35], posts: [[-1.2, 30.4, 1.6], [0.2, 30.4, -1.55], [17.6, 6.5, 1.6], [19, 6.5, -1.55], [-15, 18, 1.5], [-2, 7, -0.4], [6, -4.6, 2.7]] },
    people: [[7, 32.6, 2.6, 'citizen'], [-3, 25.6, 2.6, 'eques'], [6.4, 13.8, -0.9, 'scribe'], [-6.2, 3.4, -1.9, 'vestal'], [15.9, 7.2, 0, 'citizen'], [-20.6, 31.6, 2.9, 'vendor']],
  },
  // The Senate house (its front turned to the Comitium with the Forum, 22 Dec 2026). One high room behind a porch. A few
  // senators sit about and talk; the benches fill on the day of a sitting (senate.js).
  curia: {
    name: 'Curia',
    plan: curia,
    plot: [S.X, S.Z],
    height: (u, v) => (Math.abs(u) > S.X || v < -S.Z || v > S.Z ? 0 : curiaFloor(u, v)),
    slope: (u, v) => { const from = S.porch.edge, long = S.tread * S.steps; return Math.abs(u) < S.porch.x - 0.4 && v > from && v < from + long ? S.floor * clamp(1 - (v - from) / long, 0, 1) : null },
    room: (u, v) => Math.abs(u) < S.room.x + 0.1 && v > S.room.back - 0.1 && v < S.room.front + 0.2,
    into: (u, v) => (Math.abs(u) < S.room.x + 0.1 && v > S.room.back ? 1 - smooth(v, S.room.front - 1.5, S.body.front + 0.3) : 0),
    gate: (u, v) => Math.abs(u) < S.body.x && v > S.body.back && v < S.body.front + 0.3,
    steps: [[0, S.porch.edge - 0.4]],
    venue: [0, 4],
    arrive: [0, 18],
    front: [6, 26],
    ceiling: (u, v) => (v < S.room.front ? S.floor + S.room.high : v < S.body.front ? S.floor + S.door.high : v < S.porch.edge ? S.floor + S.porch.high : 99),
    low: 3,
    outer: 'body',
    inner: ['hall', 'hallfront', 'ceiling'],
    draw: { body: 110, front: 110, roof: 110, lictors: 60, hall: 40, hallfront: 40, ceiling: 40 },
    sooner: 50,
    callers: 45,
    ordinary: 0.14, // six or seven senators on the benches; all of them on the day of a sitting (senate.js)
    people: [[1.7, 5.4, -1.2, 'eques'], [0.6, 5.9, 1.9, 'citizen'], [-1.9, -5.6, 0.7, 'eques'], [-1.0, -4.6, -2.4, 'scribe']],
  },
  // The Basilica Aemilia (on the Forum's long side, turned with it): the walk with its shops behind fifteen arches, and the
  // coloured hall behind them. People stand up on the terrace; the doors of its stairs stay shut.
  aemilia: {
    name: 'Basilica Aemilia',
    plan: aemilia,
    plot: [P.width / 2, P.depth / 2],
    height: (u, v) => (Math.abs(u) > P.width / 2 + 0.6 || v > 15.3 || v < -15.3 ? 0 : aemiliaFloor(u, v)),
    slope: (u, v) => { const long = 3 * P.tread; return Math.abs(u) < P.end && v > 13.65 && v < 13.65 + long ? P.floor * clamp(1 - (v - 13.65) / long, 0, 1) : null },
    room: (u, v) => Math.abs(u) < P.end - 0.3 && v > P.back && v < P.frontIn,
    into: (u, v) => (Math.abs(u) < P.end && v > P.back ? 1 - smooth(v, P.hall - 1, P.shops + 1) : 0),
    gate: (u, v) => Math.abs(u) < P.end - 0.8 && v > P.back - 0.2 && v < P.shops + 0.2,
    steps: [[0, 13.4]],
    venue: [0, -3.4],
    arrive: [0, 18],
    front: [5, 22],
    ceiling: (u, v) => (v > P.hall ? P.floor + P.front1 : v < P.nave[0] && v > P.nave[1] ? P.shed : v < P.row ? 5.5 : 6.4),
    low: 3,
    outer: 'body',
    inner: ['hall', 'galleries', 'works'],
    skip: ['stair-open'], // (as they would stand open)
    draw: { front: 120, shops: 90, terrace: 120, body: 120, roof: 120, scaffold: 70, 'stair-shut': 60, hall: 45, galleries: 45, works: 40 },
    sooner: 50,
    people: [
      ...[1, 3, 4, 6, 8, 9].map((i) => [...spectators[i], i % 3 ? 'citizen' : 'eques', P.terrace]),
      ...[[-3, 'vendor'], [1, 'citizen'], [3, 'eques'], [-6, 'scribe'], [4, 'vendor']].map(([k, job]) => [bayX(k), 7.2, 0, job]),
      [bayX(-3), 9.4, Math.PI, 'citizen'], [bayX(3), 9.4, Math.PI, 'eques'],
      [-7.4, -2.6, 1.3, 'eques'], [-6.2, -2.4, -1.8, 'citizen'], [13.2, -4.4, -1, 'scribe'], [12.2, -4.8, 1.2, 'citizen'], [-20.6, -4.6, -0.9, 'vestal'],
    ],
  },
  forumtrajan: {
    name: 'Forum of Trajan',
    plan: trajan,
    yaw: trajan.place.yaw,
    size: [J.w, J.d],
    plot: [58, 46.8],
    height: trajanFloor,
    slope: () => null,
    // The square, the walks, the round courts, all that lies behind the bent wall, and the masons' yard. The flanks are street.
    room: (u, v) => Math.abs(v) < 46.2 && (Math.abs(u) < J.back + 0.5 || (u < 0 && u > -57.4 && v > J.yard + 0.6) || inCourt(u, v)),
    into: () => 0,
    // Shut until they are there to see: the walks, the courts, the hall behind the bent wall and the way to Augustus.
    gate: (u, v) => {
      const a = Math.abs(u)
      return (a > J.edge - 0.2 && a < J.back + 1.6 && v < J.end + 1.2) || inCourt(u, v) || (u > J.way.x0 - 0.4 && u < J.col && v > 20 && before(u, v) < -0.4)
    },
    steps: [[25.6, -30], [-25.6, -30], [41.4, J.side.z], [-41.4, J.side.z], [0, 23], [J.augustus.x, 48.6], [-32, 26.6], [-30.6, J.way.at]],
    venue: [4.6, -5],
    arrive: [44, J.side.z],
    front: [0, 0],
    ceiling: (u, v) => {
      const a = Math.abs(u), d = before(u, v), C = J.court
      if (inCourt(u, v)) return J.eave - 2
      if (v < J.end && a > J.col) return J.floor + J.order + 0.5
      if (v > 20 && a < J.col && d < 0) {
        if (d > -J.hall - 2 * J.thick) return J.high - 0.3
        if (u < J.way.x1) return J.way.high - 0.4
        return a > C.cx || v < C.cz ? J.floor + C.order : 99
      }
      return 99
    },
    low: 3,
    outer: 'square',
    inner: ['courts', 'vestibule'],
    draw: { square: 110, walks: 110, front: 110, edge: 110, courts: 45, vestibule: 45 },
    sooner: 50,
    set: {}, // (the walls towards Augustus and Caesar are theirs)
    // Some of the street's walkers (crowd-pool.js): about the square, round the rider and before the great gate.
    stroll: { people: 14, floor: 0, box: [-24, 24, -44, 15], posts: [[6, 0.8, -1.35], [6.3, 3.6, -1.8], [-5.8, 4.4, 1.9], [-6.1, 0.6, 1.3], [1.3, -5.8, -0.15], [-1.5, -6.2, 0.18], [5.2, 13.4, 0.9], [6.4, 14.3, -2.2], [-5.2, 12.6, -0.8], [-6.2, 13.6, 2.3]] },
    people: [[7.5, 7, -1.9, 'citizen'], [-9, -4, 1.4, 'eques'], [-8, -5.2, -0.7, 'scribe'], [19.6, 6, -1.2, 'vestal'], [30.5, 7.4, 1.4, 'citizen'], [-39.4, -10.2, -1.6, 'eques'], [-49.6, 34.4, 1.2, 'vendor']],
  },
  // The basilica closes Trajan's square; the Column's court and its two libraries lie behind it, on a narrower lot.
  ulpia: {
    name: 'Basilica Ulpia',
    plan: ulpia,
    takes: ['columncourt'],
    yaw: ulpia.place.yaw,
    size: [ulpia.place.w, ulpia.place.d],
    plot: [ulpia.place.w / 2, ulpia.place.d / 2],
    mid: ulpia.place.about[1],
    lot: (u, v, r) => (v > -19.6 - r ? Math.abs(u) < 53.75 + r && v < U.link.line + r : Math.abs(u) < U.library.out + r && v > U.lot.z - r),
    height: ulpiaFloor,
    slope: () => null,
    room: (u, v) => {
      const a = Math.abs(u)
      return v > U.back ? v < U.front && (a < U.wall || Math.hypot(a - U.apse.x, v - U.mid) < U.apse.r) : v < U.rear && v > U.court.back && a < U.library.x1
    },
    into: () => 0,
    // Shut until they are there to see: the hall with its round ends, and the Column's court with the libraries.
    gate: (u, v) => v < 13.4 && v > -34.5 && (v > -18.1 ? Math.abs(u) < 50 : Math.abs(u) < U.library.x1),
    steps: [[0, 18.3], [-31.5, 18], [32.8, 18], [-U.exit.x, -20.6], [U.exit.x, -20.6], [0, -37]],
    venue: [0, U.mid],
    arrive: [0, -57.5],
    front: [0, 0],
    ceiling: (u, v) => {
      const a = Math.abs(u), C = U.court
      if (v > U.rear) {
        if (v > U.face) return a < U.porch.mid || a > U.porch.side[0] ? U.floor + U.order0 : 99
        if (v > U.front || v < U.back) return U.floor + 4.4
        if (a > U.wall) return U.apse.eave
        return a < U.nave.x && v > U.nave.z0 && v < U.nave.z1 ? U.top2 : U.floor + U.order
      }
      if (v < C.back) return v < C.rear ? U.floor + U.gate.order : U.floor + C.gateHigh
      if (a > C.wall) return U.floor + (a < U.library.x0 ? U.library.high : U.library.order + U.library.order2)
      return a > C.x || v < C.north ? U.floor + C.order : 99
    },
    low: 3,
    outer: 'shell',
    inner: ['hall', 'ends', 'library-greek', 'library-latin'],
    fine: ['column'], // (its carving breaks up into dots from far off: changes at its own distance)
    draw: { shell: 110, porches: 110, court: 110, column: 90, hall: 45, ends: 45, 'library-greek': 45, 'library-latin': 45 },
    sooner: 50,
    // About the nave; a queue before the judge, clerks at the tables by the back wall, readers in both libraries.
    stroll: { people: 10, floor: ulpiaFloor(0, U.mid), box: [-37, 37, -8, 3.4], posts: [[-39.4, -2.3, -1.57], [-38.1, -2.8, -1.5], [-36.8, -1.9, -1.65], [-23.3, -15.7, 3.14], [16.7, -15.7, 3.14], [13.6, -1, 1.9], [14.9, -1.5, -1.25], [-9.4, -5.6, 0.5], [18.6, -24, -1.57], [18.8, -25.3, 1.57], [-18.6, -24, 1.57], [-18.8, -25.3, -1.57]] },
    people: [[-20.4, 0.8, 1.2, 'eques'], [-19.3, -0.2, -1.6, 'scribe'], [6.4, -4.6, 2, 'citizen'], [7.6, -3.9, -1.2, 'vendor'], [-43.2, -3.9, -1.7, 'eques'], [43.3, -1.3, 1.4, 'vestal'], [5.4, -20.7, -2.4, 'citizen'], [-14.4, -26.4, 1.5, 'scribe']],
  },
  // On the Capitol: the temple and the whole terrace round it, 26 m up. The terrace goes further to the front than to the back.
  capitol: {
    name: 'Temple of Jupiter Best and Greatest',
    plan: jupiter,
    plot: [I.terrace.x, (I.terrace.front - I.terrace.back) / 2],
    mid: (I.terrace.front + I.terrace.back) / 2, // the lot's middle, before or behind the building's own
    height: jupiterFloor,
    slope: (u, v) => {
      const run = I.steps * I.tread
      return Math.abs(u) < I.stair - 0.7 && v > I.Z - 0.1 && v < I.Z + run && jupiterFloor(u, v) !== null ? I.podium * clamp(1 - (v - I.Z) / run, 0, 1) : null
    },
    jump: 1.2, // (nineteen steep steps, across the grid)
    room: (u, v) => Math.abs(u) < I.side[1] && v < I.front && v > I.back,
    into: () => 0,
    gate: (u, v) => Math.abs(u) < I.side[1] + 0.5 && v < I.front - 0.1 && v > I.back,
    steps: I.doors.map((q) => [q.x, I.front + 2.4]),
    venue: [1, -5],
    arrive: [-20, -39], // the cart road, behind
    front: [0, 0],
    ceiling: (u, v) => (v < I.front && v > I.back && Math.abs(u) < I.side[1] ? I.podium + I.ceiling : Math.abs(v) < I.Z && Math.abs(u) < I.X ? I.podium + I.column - 0.5 : 99),
    low: 3,
    outer: 'temple',
    inner: 'rooms',
    draw: { temple: 110, terrace: 110, wallFront: 110, wallRight: 110, wallBack: 110, wallLeft: 110, rooms: 45 },
    sooner: 50,
    people: [[-11.6, 44.4, 2.6, 'eques'], [6.4, 45, -1.4, 'citizen'], [14, 42, -2.2, 'scribe'], [11.2, 27.4, 1.4, 'vestal'], [29.6, 42.6, -2.6, 'vendor'], [2.2, -15.8, 2.9, 'citizen'], [-12.2, -16.4, 2.6, 'vestal']],
  },
  // The street, the arches on it, the vaulted walk under the seats, two blocks of seats and the track.
  circus: {
    name: 'Circus Maximus',
    plan: circus,
    plot: [181.5, 42.5],
    height: trackFloor,
    slope: () => null,
    room: (u, v) => { const { i, t } = bay(u, v); return i < 0 ? inGates(u, v) : t < K.face - 0.2 },
    into: (u, v) => { const { i, t } = bay(u, v); return i < 0 ? +inGates(u, v) : +(t < K.face - 0.2) },
    // The doors stand between the arches on the street and the walk under the seats.
    gate: (u, v) => { const { i, t } = bay(u, v); return i < 0 ? inGates(u, v) : t < (i === ARCH ? 10 : K.room - 0.1) },
    steps: [spot(paths[0], 21), spot(paths[1], 21), [186, 0]],
    venue: [-20, 14],
    arrive: spot(paths[1], 23),
    front: [0, 0],
    ceiling: (u, v) => { const { i, t, o } = bay(u, v); return i < 0 || t < 0 || t > K.face ? 99 : i === ARCH ? 6 : paths.includes(i) && Math.abs(o) < K.way ? (t < K.open ? 99 : 4.3) : t > K.gallery[0] && trackFloor(u, v) !== null && trackFloor(u, v) < 1 ? 4.2 : 99 },
    // The top of the seats under a lens that has gone out over them.
    bowl: (u, v) => { const { i, t, o } = bay(u, v); return i < 0 || t < 0 || t > K.face || (paths.includes(i) && Math.abs(o) < K.way) ? 0 : t > K.B.t + K.B.rows * K.B.deep ? 13 : seatY(t) + 1.2 },
    doors: { 'shut-west': 'under-west', 'shut-midwest': 'under-midwest', 'shut-middle': 'under-middle', 'shut-mideast': 'under-mideast', 'shut-bend': 'under-bend', 'shut-gates': 'under-west' },
    outer: 'stand-middle',
    inner: ['under-west', 'under-midwest', 'under-middle', 'under-mideast', 'under-bend'],
    draw: { ...Object.fromEntries(['west', 'midwest', 'middle', 'mideast', 'bend'].flatMap((s) => [['stand-' + s, 110], ['under-' + s, 45]])), gates: 110, 'barrier-west': 110, 'barrier-east': 110, sand: 110 },
    sooner: 50,
    people: [],
  },
  // Theatre, garden and Senate hall in one: the plan has a lot for the theatre and one for the portico, and this takes both.
  theatre: {
    name: 'Theatre of Pompey',
    plan: pompey,
    at: pompey.place,
    takes: ['porticus'],
    yaw: 0,
    size: [pompey.place.w, pompey.place.d],
    plot: [pompey.place.w / 2, pompey.place.d / 2],
    // The theatre is broader than its garden, and round behind.
    lot: (u, v, r) => (u < Y.x0 ? (u > X.cx ? Math.abs(v) < X.R + 0.6 + r : Math.hypot(u - X.cx, v) < X.R + 0.6 + r) : Math.abs(v) < Y.z + r && u < Y.x1 + r),
    height: pompeyFloor,
    slope: () => null,
    room: (u, v) => (u < Y.x0 ? (u < X.cx ? Math.hypot(u - X.cx, v) : Math.abs(v)) < X.gallery.wall : Math.abs(v) < Y.inner && u < Y.x1),
    into: () => 0,
    // Shut until they are there to see: the theatre, and the Senate hall. The garden is always open.
    gate: (u, v) => (u < Y.x0 - 0.1 ? (u < X.cx ? Math.hypot(u - X.cx, v) : Math.abs(v)) < 47.3 : u > Y.hall.x0 + 0.35 && u < Y.x1 && Math.abs(v) < Y.hall.half),
    steps: [[-38, 50.4], [-38, -50.4], [-22, 0], [Y.hall.front + 2.6, 0]],
    venue: fromStage(5.5, 0),
    heart: fromStage(5.5, 0), // where its name is on the map, and where people are sent
    arrive: [Y.gate.x, -46],
    front: [0, 0],
    ceiling: (u, v) => {
      const a = Math.abs(v), t = X.cx - u, H = Y.hall
      if (u >= Y.x0) {
        if (u > H.x0) return a < H.half ? H.ceil : 4.4
        return a > Y.col.z || u < Y.col.x0 || u > Y.col.x1 ? (a < 8.6 && u > Y.col.x1 ? H.y + H.order : W0 + Y.col.h) : 99
      }
      const r = Math.hypot(t, v)
      if (t < X.stage.back) return X.stage.y + X.royal.high
      if (t < 0.4 && t > X.stage.front && a > X.low.r) return 4.6
      if (a < X.temple.half && t > X.temple.porch) return X.temple.y + X.temple.order
      return r > X.gallery.r ? X.gallery.y + X.gallery.order : 99
    },
    // Over the rows of seats; in the garden, out of statues and trees.
    bowl: (u, v, his) => {
      if (u >= Y.x0) return pompeyFloor(u, v) === null ? his + 2.4 : 0
      const t = X.cx - u, r = Math.hypot(t, v)
      if (t < 0) return pompeyFloor(u, v) === null ? his + 2.4 : 0
      if (r < X.low.r) return 0
      if (r < X.walk[0]) return X.low.y + X.rise * Math.floor((r - X.low.r) / X.deep)
      if (r < X.walk[1]) return X.walk[2]
      return r < X.gallery.r ? X.high.y + X.rise * Math.floor((r - X.high.r) / X.deep) : X.gallery.y
    },
    outer: 'theatre',
    inner: ['seats', 'garden', 'curia'],
    doors: { shut: 'seats', shutCuria: 'curia' }, // which room each set of doors stands for
    draw: { theatre: 110, portico: 110, seats: 45, garden: 45, curia: 45 },
    // Only what he can see from where he stands, y up: from the upper walk he looks down into the garden.
    sees: (name, u, v, y) => (name === 'seats' ? u < -8 : name === 'garden' ? u > -32 || y > pompey.draw.fromTop.above : name === 'curia' ? u > 40 : true),
    crowdAt: [X.cx, 0],
    court: true, // people stand about in the open
    sooner: 50,
    people: [[14.6, 0.7, -1.57, 'eques'], [16.2, -0.9, 1.57, 'citizen'], [33, 1.4, 1.2, 'vestal'], [47.6, -1.6, -1.5, 'scribe'], [-20.6, -11.4, 0.2, 'citizen'], [2.2, -39.6, 1.5, 'vendor'], [75.2, 2.8, -1.4, 'eques']],
  },
  // The Temple of Saturn: up the narrow stair between its two blocks and in among the columns; the god is seen from his door.
  // The treasury's doors (piece `shut`) are in the right-hand block and stay shut out here: its vaults are a scene of their own (aerarium-view.js).
  saturn: {
    name: 'Temple of Saturn',
    plan: { ...saturn, inside: { quests: [], light: { day: {}, dusk: {} } } },
    plot: [O.X, O.Z],
    height: (u, v) => (Math.abs(u) > O.X || Math.abs(v) > O.Z ? 0 : saturnFloor(u, v)),
    // Two flights with a landing between them, each in a straight line through its steps.
    slope: (u, v) => {
      const F = O.fore.high, H = O.podium.high, up = O.podium.front, end = O.foot + O.tread
      if (Math.abs(u) > O.stair.half - 0.35 || v < up || v > end) return null
      const top = up + O.stair.upper * O.tread
      return v > O.top ? F * (1 - (v - O.top) / (end - O.top)) : v > top ? F : H - ((H - F) * (v - up)) / (top - up)
    },
    room: (u, v) => Math.abs(u) < 7.7 && v < O.beams.front && v > O.room.front,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, -4],
    heart: [0, -4],
    arrive: [0, 20],
    front: [3, 22],
    ceiling: (u, v) => (Math.abs(u) < O.beams.x && v < O.beams.front && v > O.room.front ? O.podium.high + O.cols.h - 0.4 : 99),
    low: 3,
    outer: 'podium',
    inner: ['cella'],
    doors: {},
    draw: { podium: 110, temple: 110, roof: 110, tablets: 110, things: 110, people: 110, shut: 110, cella: 60 },
    court: true, // people stand about in the open
    airy: true, // an open porch, no hall to be shut in
    sooner: 50,
    people: [[4.2, -3.4, 2.7, 'citizen'], [10.6, 11.9, -1.7, 'scribe'], [10.6, 10, -1.45, 'eques'], [10.5, -3.6, -1.6, 'citizen']],
  },
  // The Arch of Fabius over the Sacra Via, where it comes down to the square; Libo's well-head beside it.
  mark4: {
    name: 'Arch of Fabius',
    h: 10.8,
    arch: true,
    plan: fabius,
    yaw: 2.13,
    size: [16, 3.3],
    plot: [8.45, 2.05],
    height: fabiusFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 5],
    arrive: [0, 9],
    front: [3, 12],
    ceiling: () => 99,
    outer: 'arch',
    inner: ['statues'],
    draw: { arch: 80, statues: 80, beside: 80 },
    sooner: 40,
    people: [[0.8, 5.2, 2.9, 'citizen'], [-6.6, 2.7, 3, 'eques'], [1.1, -4.8, 0.2, 'vendor']],
  },
  // Two gates of the old wall, each over its road, with the whole street clear below. The Porta Fontinalis stands against the
  // Capitol: its left end is in the cliff, where nobody walks.
  mark138: {
    name: 'Porta Fontinalis',
    h: 11.4,
    arch: true,
    plan: fontinalis,
    plot: [14.2, 4.73],
    height: (u, v) => (u < -8.6 && Math.abs(v) < 5 ? null : fontinalisFloor(u, v)),
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 7],
    arrive: [0, 10],
    front: [3, 13],
    ceiling: () => 99,
    outer: 'gate',
    inner: ['spring'],
    draw: { gate: 110, spring: 80, portico: 80, people: 60 },
    sooner: 40,
    people: [[9.5, 5.3, 3.1, 'citizen'], [-5.4, 5.6, 0.7, 'eques']],
  },
  // The Porta Capena: the Appian Way goes out below the leaking aqueduct.
  mark129: {
    name: 'Porta Capena',
    h: 13.2,
    arch: true,
    plan: capena,
    plot: [13.35, 4.45],
    height: capenaFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, -7],
    arrive: [0, -10],
    front: [3, -13],
    ceiling: () => 99,
    outer: 'gate',
    inner: ['water'],
    draw: { gate: 110, water: 110, people: 60 },
    sooner: 40,
    people: [[-6.2, -3.4, 0.5, 'vendor'], [6.2, 5.6, 3.5, 'citizen']],
  },
  // The Villa Publica on the Campus Martius: three houses in a garden, seen from outside. Between them two open ways lead through;
  // the right one goes straight to the altar of Mars.
  villa: {
    name: 'Villa Publica',
    h: 9.2,
    sight: true, // only looked at: nobody goes in
    airy: true, // nothing to shut
    plan: villa,
    plot: [66.87, 15],
    height: villaFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 7],
    heart: [0, 7],
    arrive: [0, 13],
    front: [3, 17],
    ceiling: () => 99,
    outer: 'house',
    inner: ['garden'],
    doors: {},
    court: true, // people stand about in the open
    draw: { house: 110, garden: 80, people: 60 },
    sooner: 40,
    people: [[3.4, 5.6, 2.6, 'citizen'], [21, 1.5, 3.3, 'eques'], [-22, 8.6, 0.4, 'scribe']],
  },
  // The Arch of Augustus between Castor and the round shrine: one goes through the middle way.
  mark3: {
    name: 'Arch of Augustus',
    h: 11.7,
    arch: true,
    plan: augustusArch,
    plot: [6.55, 2.55],
    height: augustusArchFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 5],
    arrive: [0, 8],
    front: [3, 11],
    ceiling: () => 99,
    outer: 'arch',
    inner: ['bronzes'],
    draw: { arch: 80, bronzes: 80 },
    sooner: 40,
    people: [[0.8, -4.8, 0.3, 'eques'], [2.6, 4.9, -2.6, 'vestal'], [-4.6, -3.7, 0.2, 'citizen']],
  },
  // The Temple of Antoninus and Faustina, seen from the street: nobody goes up.
  mark1: {
    name: 'Temple of Antoninus and Faustina',
    h: 13.5,
    arch: true, // (stands by the road to be looked at, like the arches)
    looks: 'temple', // on the paper map
    plan: faustina,
    plot: [5.15, 4.9],
    height: faustinaFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 5.6],
    arrive: [0, 8],
    front: [3, 13],
    ceiling: () => 99,
    outer: 'podium',
    inner: ['things'],
    draw: { podium: 80, temple: 80, roof: 80, things: 80 },
    sooner: 40,
    people: [[-2.2, 5.9, 2.9, 'citizen'], [2.5, 5.5, 2.8, 'vestal'], [-5.8, 3.6, 2.2, 'vendor']],
  },
  // The so-called Temple of Romulus: a round room behind a hollow front, its bronze door on the Sacra Via.
  mark2: {
    name: 'Temple of Romulus',
    h: 8.7,
    arch: true,
    looks: 'hearth', // (the paper map's round building)
    plan: romulus,
    yaw: Math.PI,
    size: [9.7, 9],
    plot: [5.25, 4.9],
    height: romulusFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 4.4],
    arrive: [0, 8],
    front: [3, 12],
    ceiling: () => 99,
    outer: 'round',
    inner: ['things'],
    draw: { round: 80, front: 80, halls: 80, things: 80 },
    sooner: 40,
    people: [[1.4, 6.1, 3.5, 'citizen'], [-2.6, 6.4, 2.7, 'scribe']],
  },
  // The Temple of Concord, below the Tabularium: its room lies crosswise behind a narrower porch, fourteen steps up between two blocks.
  concord: {
    name: 'Temple of Concord',
    airy: true,
    plan: { ...concord, inside: { quests: [], light: { day: {}, dusk: {} } } },
    plot: [14.25, 10.5],
    height: concordFloor,
    slope: (u, v) => {
      const run = v - CC.porch.front
      return run > 0 && run < CC.steps * CC.tread && concordFloor(u, v) !== null && Math.abs(u) < CC.stair.half ? clamp(CC.high - CC.rise * (run / CC.tread + 0.5), 0, CC.high) : null
    },
    room: (u, v) => (concordFloor(u, v) ?? 0) > CC.high - 0.3,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 2.4], // the porch, before her door
    heart: [0, 2.4],
    arrive: [0, 13],
    front: [4, 18],
    ceiling: (u, v) => (Math.abs(u) < CC.low.x && v < CC.low.front ? CC.top - 0.4 : 99),
    low: 0,
    outer: 'podium',
    inner: ['cella'],
    doors: {},
    draw: { podium: 110, temple: 110, roof: 110, crowning: 110, guards: 80, people: 70, cella: 60 },
    sooner: 50,
    people: [[9.3, 13.3, 3.4, 'vendor'], [-3.6, 12.6, 2.8, 'citizen'], [1.2, 14.8, 3.3, 'eques'], [-4.2, 1.2, -1.5, 'citizen']],
  },
  // The Temple of the deified Vespasian and Titus, between Concord and the lane from the Asylum's stair: the steps run up between
  // the feet of the front columns, and he goes through the middle gap. On Concord's side the hill falls away under its foundation.
  vespasian: {
    name: 'Temple of Vespasian',
    airy: true,
    arch: true, // (new on this map: no plain building of the old one makes way for it)
    looks: 'temple',
    plan: { ...vespasian, inside: { quests: [], light: { day: {}, dusk: {} } } },
    plot: [6.875, 10.3],
    height: vespasianFloor,
    slope: (u, v) => {
      const run = v - VE.podium.front
      return run > 0 && run < VE.steps * VE.tread && Math.abs(u) < VE.stair.half && vespasianFloor(u, v) !== null ? clamp(VE.high - VE.rise * (run / VE.tread + 0.5), 0, VE.high) : null
    },
    room: (u, v) => (vespasianFloor(u, v) ?? 0) > VE.high - 0.3,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 2.2], // the porch, before the gods' door
    heart: [0, 2.2],
    arrive: [0, 12.6],
    front: [4, 14],
    ceiling: (u, v) => (Math.abs(u) < VE.beams.x && v < VE.beams.front ? VE.top - 0.4 : 99),
    low: 0,
    outer: 'podium',
    inner: ['cella'],
    doors: {},
    draw: { podium: 110, temple: 110, frieze: 90, roof: 110, people: 70, cella: 60 },
    sooner: 50,
    people: [[-3.2, 12.4, 2.6, 'citizen'], [2.9, 11.9, -2.7, 'eques'], [-3.4, 1.4, 1.2, 'scribe']],
  },
  // The Portico of the Dei Consentes, on its terrace over the Forum: twelve gilt gods between columns that meet at an angle, and a
  // paved court before them. One comes in from the street in front; the gods look to the side, over the wall, at the square.
  consentes: {
    name: 'Dei Consentes',
    airy: true,
    plan: consentes,
    plot: [5, 7.5],
    height: consentesFloor,
    slope: () => null,
    room: (u, v) => Math.abs(u) < 5 && Math.abs(v) < 7.5 && consentesFloor(u, v) !== null, // (the court)
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 0],
    heart: [0, 0], // in the court, before the gods
    arrive: [1.5, 9],
    front: [3, 10],
    ceiling: () => 99,
    low: 0,
    outer: 'house',
    inner: ['court'],
    doors: {},
    draw: { house: 110, columns: 90, gods: 90, court: 60 },
    sooner: 40,
    people: [[2.6, 4.9, -2.2, 'citizen']],
  },
  // The Temple of the Deified Trajan, behind his Column. Its broad steps and its porch can be walked, the room stays shut.
  divi: {
    name: 'Temple of the Deified Trajan',
    airy: true,
    looks: 'temple',
    plan: { ...divi, inside: { quests: [], light: { day: {}, dusk: {} } } },
    plot: [TD.w / 2, TD.d / 2],
    height: diviFloor,
    slope: (u, v) => {
      const run = v - TD.podium.front
      return run > 0 && run < TD.steps * TD.tread && Math.abs(u) < TD.stair.half && diviFloor(u, v) !== null ? clamp(TD.high - TD.rise * (run / TD.tread + 0.5), 0, TD.high) : null
    },
    room: (u, v) => (diviFloor(u, v) ?? 0) > TD.high - 0.3,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [2.2, 3], // the porch, beside the burner before the door
    heart: [2.2, 3],
    arrive: [0, 19],
    front: [0, 20],
    ceiling: (u, v) => (Math.abs(u) < TD.beams.x && v < TD.beams.front ? TD.top - 0.4 : 99),
    low: 0,
    outer: 'temple',
    inner: [],
    doors: {},
    draw: { podium: 110, temple: 110, roof: 110, people: 70 },
    sooner: 40,
    people: [[1.6, 13.6, 2.9, 'citizen'], [-12.6, 14.2, 2.2, 'scribe']],
  },
  // The Temple of Juno Moneta on the Arx, a corner of the mint at its side and her geese before it. The temple stands left of the
  // middle of its lot (MO.x); its steps and its porch can be walked, the room stays shut.
  moneta: {
    name: 'Temple of Juno Moneta',
    airy: true,
    looks: 'temple',
    plan: { ...moneta, inside: { quests: [], light: { day: {}, dusk: {} } } },
    plot: [11.5, 10],
    height: monetaFloor,
    slope: (u, v) => {
      const run = v - MO.podium.front
      return run > 0 && run < MO.steps * MO.tread && Math.abs(u - MO.x) < MO.stair.half && monetaFloor(u, v) !== null ? clamp(MO.high - MO.rise * (run / MO.tread + 0.5), 0, MO.high) : null
    },
    room: (u, v) => (monetaFloor(u, v) ?? 0) > MO.high - 0.3,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [MO.x, 0.6], // the porch, before her door
    heart: [MO.x, 0.6],
    arrive: [MO.x, 11.4],
    front: [0.5, 12.5],
    ceiling: (u, v) => (Math.abs(u - MO.x) < MO.beams.x && v < MO.beams.front ? MO.top - 0.4 : 99),
    low: 0,
    outer: 'temple',
    inner: [],
    doors: {},
    draw: { temple: 110, yard: 90 },
    sooner: 40,
    people: [[-3.2, 9.6, 3.0, 'citizen'], [-9.4, 8.9, 1.9, 'vendor']],
  },
  // The Temple of Castor and Pollux: a stair on either side of the speakers' platform, eleven steps more to the porch, and the
  // strongrooms of the bankers in the podium's long sides. Its front looks on the square, half a circle round in its lot.
  castor: {
    name: 'Temple of Castor and Pollux',
    airy: true,
    plan: { ...castor, inside: { quests: [], light: { day: {}, dusk: {} } } },
    yaw: castor.place.yaw,
    size: [castor.place.w, castor.place.d],
    plot: [castor.place.w / 2, castor.place.d / 2],
    height: twinsFloor,
    slope: (u, v) => {
      const h = twinsFloor(u, v), up = Math.abs(u)
      if (!h) return null
      if (v > KP.podium.front && v < KP.foot + 0.4) return clamp(KP.high - KP.rise * ((v - KP.podium.front) / KP.tread + 0.5), KP.deckY, KP.high)
      return v > KP.deck.front + 0.35 && up > KP.tongue.x - 0.3 ? clamp(KP.deckY - KP.rise * ((up - KP.tongue.x) / KP.tread + 0.5), 0, KP.deckY) : null
    },
    room: (u, v) => (twinsFloor(u, v) ?? 0) > KP.deckY - 0.3,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 4], // the porch, before the twins' door
    heart: [0, 4],
    arrive: [0, 20],
    front: [4, 24],
    ceiling: (u, v) => (Math.abs(u) < KP.beams.x && v < KP.podium.front ? KP.top - 0.4 : 99),
    low: 0,
    outer: 'podium',
    inner: ['cella'],
    doors: {},
    draw: { podium: 110, temple: 110, roof: 110, riders: 110, vaults: 70, people: 70, cella: 60 },
    sooner: 50,
    people: [[-2.6, 18.6, 2.6, 'citizen'], [3.1, 18.7, -2.7, 'eques'], [-5.4, 18.6, 2.2, 'vendor'], [4.4, 19.7, -2.6, 'scribe'], [12.0, 0.4, -1.1, 'eques'], [2.4, 2.6, 2.6, 'citizen']],
  },
  // The spring of Juturna: the twins and their horses in the basin, the little shrine, the well. One walks round it.
  juturna: {
    name: 'Lacus Juturnae',
    airy: true,
    sight: true, // to be seen from round it, no place to go into
    plan: juturna,
    plot: [3.45, 3.45],
    height: juturnaFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [-1.2, -4.1], // at the water's edge
    heart: [-1.2, -4.1],
    arrive: [-1.2, -5],
    front: [2, 6],
    ceiling: () => 99,
    outer: 'basin',
    inner: ['people'],
    doors: {},
    draw: { basin: 70, twins: 70, shrine: 70, people: 60 },
    sooner: 40,
    people: [[3.9, -4.3, -0.7, 'vestal'], [-4.2, 0.6, 1.5, 'citizen']],
  },
  // The Basilica Julia (`works` in the city's plan): steps on three sides, two aisles all round, four courts sitting in the hall,
  // and shops along the street behind with three ways through. Its front looks on the square, so it stands half a circle round in its lot.
  works: {
    name: 'Basilica Julia',
    plan: julia,
    yaw: julia.place.yaw,
    size: [julia.place.w, julia.place.d],
    plot: [julia.place.w / 2, julia.place.d / 2],
    height: (u, v) => (Math.abs(u) > julia.place.w / 2 || Math.abs(v) > julia.place.d / 2 ? 0 : juliaFloor(u, v)),
    slope: (u, v) => {
      const o = Math.max(Math.abs(u) - JU.X, v - JU.Zf) - JU.landing, d = JU.Zb - 0.35 - v // out from the ledge in front and at the ends; back from the shops' inner side
      const down = o > 0 && v > JU.Zb - 0.7 ? o : o < 0 && d > 0 && v > JU.back - 0.7 ? d : -1
      return down < 0 || juliaFloor(u, v) === null ? null : clamp(JU.walk - JU.rise * (down / JU.tread + 0.5), 0, JU.walk)
    },
    room: (u, v) => Math.abs(u) < JU.X && v < JU.Zf && v > JU.Zb,
    into: () => 0,
    gate: (u, v) => Math.abs(u) < faceX(1) - 0.3 && Math.abs(v - JU.zc) < faceZ(1) - 0.3,
    steps: [[0, 10.5], [10.26, 10.5], [-10.26, 10.5], [27.4, JU.zc], [-27.4, JU.zc], [0, -9.9], [20.52, -9.9], [-20.52, -9.9]],
    venue: [0, 4.1],
    heart: [0, 4.1],
    arrive: [0, 18],
    front: [5, 22],
    ceiling: (u, v) => (Math.abs(u) < KH.x && v > KH.z0 && v < KH.z1 ? JU.eave - 0.6 : Math.abs(u) < JU.X && v < JU.Zf && v > JU.Zb ? JU.crown - 0.2 : 99),
    low: 3,
    outer: 'front',
    inner: ['hall', 'galleries', 'courts'],
    draw: { steps: 110, front: 110, upper: 110, roof: 110, shops: 110, scaffold: 110, hall: 45, galleries: 45, courts: 45 },
    sooner: 50,
    callers: 45, // those who sit on its steps
    people: [[1.8, 18.8, 2.6, 'citizen'], [13.2, 18.4, -2.8, 'eques'], [14.4, 19.2, -0.4, 'scribe'], [-9.9, 18.5, 0.6, 'vendor'], [-10.3, -16.6, -0.3, 'citizen'], [17.1, -16.8, 0.1, 'vestal']],
  },
  // The speakers' platform: up the stair along its back, and over the crowd from the gap in the balustrade.
  rostra: {
    name: 'Rostra',
    plan: rostra,
    plot: [8, 3.35],
    height: rostraFloor,
    slope: (u, v) => {
      const S = G.stair, h = G.rise * ((u - S.from) / G.tread + 0.5)
      return v < -1.1 && v > -2.65 && h > 0 && u < S.to + 0.2 ? Math.min(h, G.high) : null
    },
    room: (u, v) => { const h = rostraFloor(u, v); return h !== null && h > G.high - 0.5 },
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 1.2],
    heart: [0, 1.2], // the speaker's place
    arrive: [0, 9],
    front: [3, 10],
    ceiling: () => 99,
    low: 0,
    outer: 'platform',
    inner: ['things'],
    doors: {},
    draw: { platform: 110, bronzes: 110, things: 60 },
    court: true,
    airy: true,
    sooner: 50,
    people: [[3.9, 0.8, 0.5, 'eques'], [-2.2, 7.6, 2.95, 'citizen'], [0.9, 7.9, 3.25, 'vendor'], [2.4, 6.6, 3.5, 'citizen']],
  },
  // An arch: no room and no doors. The road goes through it, on ground of its own that is level this far.
  'arch-severus': {
    name: 'Arch of Septimius Severus',
    arch: true,
    plan: severus,
    plot: [12.2, 6.2],
    height: severusFloor,
    jump: 0.9, // (its seven steps, taken slantwise)
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 9],
    arrive: [0, 13],
    front: [4, 16],
    ceiling: () => 99,
    outer: 'outside',
    inner: ['reliefs'],
    draw: { outside: 90, reliefs: 45 },
    sooner: 40,
    people: [],
  },
  'arch-titus': {
    name: 'Arch of Titus',
    arch: true,
    plan: titus,
    plot: [7.3, 6],
    height: titusFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 5],
    arrive: [0, 9],
    front: [4, 14],
    ceiling: () => 99,
    outer: 'outside',
    inner: ['panels'],
    draw: { outside: 90, panels: 160 },
    sooner: 40,
    people: [],
  },
  'arch-constantine': {
    name: 'Arch of Constantine',
    arch: true,
    plan: constantine,
    plot: [14.2, 6.8],
    height: constantineFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 9],
    arrive: [0, 13],
    front: [4, 16],
    ceiling: () => 99,
    outer: 'outside',
    inner: ['panels'],
    draw: { outside: 90, panels: 160 },
    sooner: 40,
    people: [],
  },
  // The Black Stone on the Comitium, fenced: one walks round it.
  lapisniger: {
    name: 'Lapis Niger',
    arch: true, // (stands in the square to be looked at)
    looks: 'none', // (too small for the paper map)
    at: { x: -8, z: -63.2, yaw: -0.7854, w: 4.4, d: 3.4, floor: 0 }, // (from plan v3.5.8. WHEN THAT PLAN IS IN, THIS LINE GOES: the plan has the lot itself)
    plan: lapis,
    plot: [2.6, 2.1],
    h: 1.4,
    height: lapisFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 2.9],
    arrive: [0, 5],
    front: [2, 6],
    ceiling: () => 99,
    outer: 'stone',
    inner: [],
    doors: {},
    draw: { stone: 60 },
    sooner: 30,
    people: [[-1.9, 3.1, 2.8, 'citizen'], [3.2, 0.6, -1.7, 'scribe']],
  },
  // Four money changers' tables before the Basilica Aemilia; people pass between them.
  mensae: {
    name: 'The bankers’ tables',
    arch: true, // (stands in the square to be looked at)
    looks: 'none', // (too small for the paper map)
    at: { x: 10.34, z: -29.77, yaw: -0.4887, w: 14, d: 2.4, floor: 0 }, // (from plan v3.5.8. WHEN THAT PLAN IS IN, THIS LINE GOES: the plan has the lot itself)
    plan: mensae,
    plot: [7.1, 1.5],
    h: 2,
    height: mensaeFloor,
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 2],
    arrive: [0, 4],
    front: [2, 6],
    ceiling: () => 99,
    outer: 'tables',
    inner: [],
    doors: {},
    draw: { tables: 60 },
    sooner: 30,
    people: [[-4.9, 1.9, -2.6, 'eques'], [2.9, 1.9, -2.5, 'citizen'], [0, -2, 1.5, 'vendor']],
  },
  ...baths,
  ...nova,
  ...theatres,
  ...market,
  ...temples,
  ...cattle,
  ...claudius,
  ...mausoleum,
  ...venusRoma,
  ...porticoes,
  ...hillBaths,
  ...gardens,
}
const inCourt = (u, v) => Math.abs(u) > J.back - 0.4 && Math.abs(v - J.round.z) < J.round.half && (Math.hypot(Math.abs(u) - J.round.x, v - J.round.z) < J.round.r || (Math.abs(u) < 54 && Math.abs(v - J.round.z) < J.niche.half))
function passage(u, v) {
  return (Math.abs(u) < C.way && Math.abs(v) > B - DEEP - 0.6) || (Math.abs(v) < C.way && Math.abs(u) > A - DEEP - 0.6)
}
export const greats = PLAN
  ? Object.entries(define).filter(([id]) => !WAITING.includes(id)).map(([id, it]) => {
      const to = it.at ? { ...PLAN.landmarks.find((q) => q.id === id), ...it.at } : PLAN.landmarks.find((q) => q.id === id) || PLAN.arches.find((q) => q.id === id) || PLAN.small.find((q) => q.id === id)
      const yaw = it.yaw ?? to.yaw, [w, d] = it.size ?? [to.w, to.d]
      const o = { id, great: true, scale: 1, ...it, x: to.x, z: to.z, yaw, base: to.floor ?? to.ground ?? 0, w, d, h: it.h ?? to.h, c: Math.cos(yaw), s: Math.sin(yaw), inners: [it.inner].flat() }
      o.mid ??= 0
      o.reach = Math.hypot(...o.plot) + Math.abs(o.mid) + 3
      // What is solid, in the building's own metres: every piece's boxes but its shut doors', each piece where it stands.
      o.boxes = Object.entries(it.plan.boxes).filter(([k]) => !k.startsWith('shut') && !it.skip?.includes(k)).flatMap(([k, list]) => {
        const at = it.set?.[k]
        if (!at) return list
        const c = Math.cos(at.yaw), s = Math.sin(at.yaw)
        return list.map(([u, v, w, d, from, to, turn = 0]) => [at.x + u * c + v * s, at.z + v * c - u * s, w, d, from, to, turn + at.yaw])
      })
      return o
    })
  : []
// ---- What the walls of a forum hide from a lens inside it: { of, x, z, X, Z, top }, every long piece that stands on the ground
// and is taller than two men on each other's shoulders, as lines of six metres at most.
const JOINT = 0.3 // metres each line is longer at either end than its wall: two walls that meet in a corner leave no slit
const SCREENS = greats.filter((o) => o.set || o.id === 'ulpia').flatMap((o) => o.boxes.flatMap(([u, v, w, d, from, to, turn = 0]) => {
  const l = Math.max(w, d)
  if (from > 0.5 || to < 7 || l < 4 || (Math.min(w, d) > 1.3 && l < 8)) return [] // (nor a statue)
  const a = turn + (w >= d ? 0 : -Math.PI / 2), n = Math.ceil(l / 6), long = l + JOINT * 2
  const end = (k) => { const m = u + k * Math.cos(a), n = v - k * Math.sin(a); return { x: o.x + m * o.c + n * o.s, z: o.z + n * o.c - m * o.s } }
  return Array.from({ length: n }, (_, i) => { const p = end((i / n - 0.5) * long), q = end(((i + 1) / n - 0.5) * long); return { of: o, x: p.x, z: p.z, X: q.x, Z: q.z, top: o.base + to - 0.3 } })
}))
// For a lens there: a test whether something at x, z, as high as `top` and as wide as `wide` to either side, is wholly behind
// them. Null where the lens is not inside a forum. solid: is that building drawn solid (not faded)?
export function screened(eye, solid = () => true) {
  if (!greats.some((o) => o.set && Math.abs((eye.x - o.x) * o.c - (eye.z - o.z) * o.s) < o.w / 2 && Math.abs((eye.x - o.x) * o.s + (eye.z - o.z) * o.c - o.mid) < o.d / 2)) return null
  const near = SCREENS.filter((q) => Math.hypot(q.x - eye.x, q.z - eye.z) < 130 && solid(q.of)), spans = []
  return (x, z, top, wide) => {
    const dx = x - eye.x, dz = z - eye.z, l = Math.hypot(dx, dz), c = dx / l, s = dz / l
    if (l < wide * 1.5) return false
    // Each wall covers a stretch of it from side to side, if the line from the lens to its top passes below the wall's.
    // Together they must leave no gap: through an arch one sees a whole house, far enough off.
    spans.length = 0
    for (const q of near) {
      const a = (q.x - eye.x) * c + (q.z - eye.z) * s, b = (q.X - eye.x) * c + (q.Z - eye.z) * s // how far along the line of sight its ends are
      if (a < 0.5 || b < 0.5 || a > l || b > l || eye.y + ((top - eye.y) * a) / l >= q.top || eye.y + ((top - eye.y) * b) / l >= q.top) continue
      const u = (((q.z - eye.z) * c - (q.x - eye.x) * s) * l) / a, v = (((q.Z - eye.z) * c - (q.X - eye.x) * s) * l) / b
      if (Math.max(u, v) > -wide && Math.min(u, v) < wide) spans.push(u < v ? [u, v] : [v, u])
    }
    spans.sort((m, n) => m[0] - n[0])
    let to = -wide
    for (const [u, v] of spans) { if (u > to) return false; if (v > to) to = v; if (to >= wide) return true }
    return false
  }
}
export const great = Object.fromEntries(greats.map((o) => [o.id, o]))
// Where a button for the whole building stands: in the middle (on a phone a little to the right, off the stick), under him, and always clear of the quest's strip, open or shut.
export function lowMiddle() {
  const strip = document.querySelector('#quest')?.parentElement.getBoundingClientRect(), side = innerHeight < 460 // (it opens into a card with Go)
  return [Math.round(innerWidth < 500 ? Math.max(innerWidth / 2 + 16, 204) : innerWidth / 2), Math.round(Math.max(150, Math.min(innerHeight - (side ? 118 : 172), strip?.height ? strip.top - 32 : 9999)))]
}
// Whether he is in one of them: on its floor, in its seats or in its gates.
export function inGreat(o, p, more = 8) {
  if (!o) return false
  const [u, v] = within(o, p.x, p.z), a = o.w / 2 + more, b = o.d / 2 + more
  return o.round ? (u / a) ** 2 + (v / b) ** 2 < 1 : Math.abs(u) < a && Math.abs(v) < b
}
export const within = (o, x, z) => [(x - o.x) * o.c - (z - o.z) * o.s, (x - o.x) * o.s + (z - o.z) * o.c]
export const without = (o, u, v) => ({ x: o.x + u * o.c + v * o.s, z: o.z + v * o.c - u * o.s })
// (The same two numbers one at a time, for what is asked hundreds of thousands of times: a pair made for each would have to be cleared away.)
export const uAt = (o, x, z) => (x - o.x) * o.c - (z - o.z) * o.s
export const vAt = (o, x, z) => (x - o.x) * o.s + (z - o.z) * o.c
const on = (o, u, v, r) => (o.lot ? o.lot(u, v, r) : o.round ? Math.hypot(u / (o.plot[0] + r), v / (o.plot[1] + r)) < 1 : Math.abs(u) < o.plot[0] + r && Math.abs(v - o.mid) < o.plot[1] + r)
// Whose plot is this?
// (Asked thousands of times a second: the numbers lie in plain rows, so that asking makes nothing that has to be cleared away.)
let rows = null
export function greatAt(x, z) {
  rows ??= new Float64Array(greats.flatMap((o) => [o.x - o.reach, o.x + o.reach, o.z - o.reach, o.z + o.reach]))
  for (let i = 0, k = 0; i < greats.length; i++, k += 4) {
    if (x < rows[k] || x > rows[k + 1] || z < rows[k + 2] || z > rows[k + 3]) continue
    const o = greats[i]
    if (on(o, uAt(o, x, z), vAt(o, x, z), 0)) return o
  }
  return null
}
// Every place inside that a job, a meeting, a target or a spawn may use: the plans' own spots, but only where he can
// stand. Draw them from here, never from a plan: the Colosseum's plan also has two up on the high seats, which nobody
// can reach on foot yet. tests/great.test.js walks to each from the Forum.
const SEATS = (o, u, v) => o.id === 'colosseum' && o.height(u, v) > 4.5
export const spots = greats.flatMap((o) =>
  o.plan.inside.quests.filter(({ at: [u, v] }) => o.height(u, v) !== null && !SEATS(o, u, v)).map(({ name, at, why }) => ({ building: o.id, name, why, ...without(o, ...at) })))
// Walls that stand between two buildings and are drawn once, by the finished one: where, which way, how long.
export const shared = greats.flatMap((o) => Object.values(o.set || {}).map((q) => ({ ...without(o, q.x, q.z), yaw: o.yaw + q.yaw, long: q.long })))
export const greatNear = (x, z, r) => {
  for (let i = 0; i < greats.length; i++) if (on(greats[i], uAt(greats[i], x, z), vAt(greats[i], x, z), r)) return true
  return false
}
export const greatWay = (x, z, r) => {
  for (let i = 0; i < greats.length; i++) { const o = greats[i], v = vAt(o, x, z); if (Math.abs(uAt(o, x, z)) < o.front[0] + r && v > 0 && v < o.front[1] + r) return true }
  return false
}
// How far the haze draws back for a view from high up: 0 to 1.
const lookouts = greats.filter((o) => o.clear)
export const clearAt = (x, z) => lookouts.reduce((k, o) => (Math.hypot(x - o.x, z - o.z) < o.reach ? Math.max(k, o.clear(...within(o, x, z))) : k), 0)
// The floor above the building's foot. Beside a wall, where the plan has nobody standing, the floor next to it.
const RING = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 4, r = 0.35 * (1 + (i >> 3)); return [r * Math.sin(a), r * Math.cos(a)] })
export function floorAt(o, u, v) {
  const s = o.slope(u, v)
  if (s !== null) return s
  const h = o.height(u, v)
  if (h !== null) return h
  for (const [a, b] of RING) {
    const n = o.height(u + a, v + b)
    if (n !== null) return n
  }
  return o.under?.(u, v) ?? 0
}
// The holes in the ground that rooms under it need: outlines of right angles, in the city's metres.
export const pits = greats.filter((o) => o.pit).map((o) => o.pit.map(([u, v]) => without(o, u, v)))
// Where the street's walkers go about inside, for crowd-pool.js. free(x, z): may he stand there?
export const strolls = (free) => greats.filter((o) => o.stroll).map((o) => {
  const { people, floor, box: [u0, u1, v0, v1], posts } = o.stroll
  const level = (u, v) => { const h = o.height(u, v); return h !== null && Math.abs(h - floor) < 0.02 }
  const clear = (x, z) => { const [u, v] = within(o, x, z); return u > u0 && u < u1 && v > v0 && v < v1 && [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].every(([a, b]) => level(u + a, v + b)) }
  return {
    ...without(o, (u0 + u1) / 2, (v0 + v1) / 2), r: Math.hypot(u1 - u0, v1 - v0) / 2, people, building: o.id,
    open: (x, z) => free(x, z) && clear(x, z),
    clear,
    posts: posts.map(([u, v, facing]) => ({ ...without(o, u, v), yaw: o.yaw + facing })),
  }
})
// The room he is in, or null.
export function roomIn(x, z) {
  const o = greatAt(x, z)
  return o?.room(uAt(o, x, z), vAt(o, x, z)) ? o : null
}
// Whole-metre cells nobody can stand on (cellsOf), as they were worked out beforehand (great-cells.js, tools/bake-cells.mjs). For a
// building that is not in there, or stands or is built otherwise by now, they are worked out here.
export const planOf = (o) => [o.x, o.z, o.yaw, o.reach, o.jump ?? 0.8, o.boxes.length, o.boxes.reduce((n, b) => n + b.reduce((m, v, i) => m + (v || 0) * (i + 1), 0), 0)].map((v) => Math.round(v * 1e6) / 1e6)
export function bakedCells(o) {
  const known = CELLS[o.id], plan = known && planOf(o)
  if (!known || known[0].some((v, i) => Math.abs(v - plan[i]) > 1e-3)) return null
  const out = []
  let x = Math.floor(o.x) - Math.ceil(o.reach)
  if (known[1]) for (const column of known[1].split(',')) {
    const runs = column.split(' ')
    let z = Math.floor(o.z) - Math.ceil(o.reach)
    x += +runs[0]
    for (let i = 1; i < runs.length; i++) {
      const [step, n = 1] = runs[i].split(':')
      z += +step
      for (let k = +n; k > 0; k--) out.push([x, z++])
    }
  }
  return out
}
export const greatCells = (o) => bakedCells(o) || cellsOf(o)
// Worked out: walls, and the brink of a floor that is a jump above the ground beside it.
export function cellsOf(o) {
  const out = [], r = Math.ceil(o.reach), jump = o.jump ?? 0.8, walled = new Set()
  // (The plan leaves the thickness of a wall's flat faces to its boxes, where the wall itself is round.)
  for (const [u, v, w, d, from, to, turn = 0] of o.boxes) {
    const m = without(o, u, v), c = Math.cos(o.yaw + turn), s = Math.sin(o.yaw + turn), e = Math.hypot(w, d) / 2
    for (let x = Math.ceil(m.x - e); x <= m.x + e; x++)
      for (let z = Math.ceil(m.z - e); z <= m.z + e; z++) {
        const a = x - m.x, b = z - m.z
        if (Math.abs(a * c - b * s) > w / 2 || Math.abs(a * s + b * c) > d / 2) continue
        const h = floorAt(o, uAt(o, x, z), vAt(o, x, z))
        if (from < h + 1.6 && to > h + 0.6) walled.add(x + ',' + z)
      }
  }
  // In the narrow places (`tight`) a metre can fall just beside the way through: there a spot half a step off counts.
  const at = (x, z) => {
    const u = uAt(o, x, z), v = vAt(o, x, z), h = o.slope(u, v) ?? o.height(u, v)
    if (h !== null || !o.tight?.(u, v)) return h
    for (let i = 0; i < 8; i++) {
      const n = o.height(u + RING[i][0], v + RING[i][1])
      if (n !== null) return n
    }
    return null
  }
  for (let x = Math.floor(o.x) - r; x <= o.x + r; x++)
    for (let z = Math.floor(o.z) - r; z <= o.z + r; z++) {
      const u = uAt(o, x, z), v = vAt(o, x, z)
      if (!on(o, u, v, 1)) continue
      const own = at(x, z), h = own ?? (on(o, u, v, 0) ? null : 0) // (just past the lot's edge is the street, unless a wall stands there)
      if (h === null || walled.has(x + ',' + z) || NEXT.some(([a, b]) => { const n = at(x + a, z + b); return n !== null && h - n > jump })) out.push([x, z])
    }
  return out
}
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
// Buildings whose doors are shut now (great-view.js opens them once the room is there to see).
export const shut = new Set()
const beyond = (p) => { const o = shut.size && greatAt(p.x, p.z); return !!o && shut.has(o.id) && o.gate(...within(o, p.x, p.z)) }
// Would going from p to q take him through a shut door?
export const barred = (p, q) => beyond(q) && !beyond(p)
// Someone whose place is behind a shut door (a save made in there): the step outside, or null.
export function doorstep(p) {
  if (!beyond(p)) return null
  const o = greatAt(p.x, p.z), all = o.steps.map((q) => without(o, ...q)),
    q = all.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]
  return { x: Math.round(q.x), z: Math.round(q.z) }
}
// How much the sun through the roof lights someone here: 0 to 1.
export function sunlit(o, x, z) {
  const sun = o.plan.inside.sun
  if (!sun) return 0
  const [u, v] = within(o, x, z)
  return 1 - smooth(Math.hypot(u - sun.at[0], v - sun.at[1]), sun.radius - 0.4, sun.radius + 0.35)
}
// Forums whose roof lies between the lens and him: the line goes in from above, through what is over a covered walk, a room or a
// passage. (Their boxes are walls and columns: a line that passes between two columns would leave him hidden under the roof.)
const FORUMS = Object.values(greats).filter((o) => o.set)
export function roofsBetween(eye, him, out = new Set()) {
  out.clear()
  const dx = him.x - eye.x, dy = him.y - eye.y, dz = him.z - eye.z, n = Math.ceil(Math.hypot(dx, dy, dz) * 2)
  if (dy >= 0 || n > 400) return out // (from below, or from high over the city)
  for (const o of FORUMS) {
    if (Math.hypot(him.x - o.x, him.z - o.z) > Math.hypot(o.w, o.d) / 2 + n / 2) continue
    let over = 0 // how high above a roof the line is, where it is over one
    for (let i = 0; i <= n; i++) {
      const [u, v] = within(o, eye.x + (dx * i) / n, eye.z + (dz * i) / n)
      const roof = Math.abs(u) < o.w / 2 && Math.abs(v) < o.d / 2 && o.room(u, v) ? o.ceiling(u, v) : 99, up = eye.y + (dy * i) / n - o.base - roof
      // Down through it, or out at its edge through the beams and the storey over the columns.
      if (roof < 20 ? (over && up <= 0) || (up > 0 && up < 0.6) : over && over < 3.5) { out.add(o); break }
      over = roof < 20 && up > 0 ? up : 0
    }
  }
  return out
}

// What lies over a building's rooms and covered walks, in low boxes as its plan's are: from its ceiling 1.2 m up.
export function ceilings(o) {
  const out = [], last = new Map(), W = Math.ceil(o.w / 2), D = Math.ceil(o.d / 2)
  for (let v = -D + 0.5; v < D; v++) {
    let run = null
    const row = []
    for (let u = -W + 0.5; u <= W + 0.5; u++) {
      const roof = u < W && o.room(u, v) ? o.ceiling(u, v) : 99, high = roof < 20 ? Math.round(roof * 4) / 4 : 0
      if (run && run.high !== high) row.push(run), (run = null)
      if (high) run ? (run.to = u + 0.5) : (run = { from: u - 0.5, to: u + 0.5, high })
    }
    const now = new Map()
    for (const q of row) {
      const key = q.from + ',' + q.to + ',' + q.high, was = last.get(key)
      if (was) was[3]++, (was[1] += 0.5), now.set(key, was)
      else { const b = [(q.from + q.to) / 2, v, q.to - q.from, 1, q.high, q.high + 1.2]; out.push(b), now.set(key, b) }
    }
    last.clear()
    for (const [k, b] of now) last.set(k, b)
  }
  return out
}
