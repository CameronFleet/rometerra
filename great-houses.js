// The great houses on the Palatine, as great.js takes its buildings: Cicero's, Clodia's, Scaurus's and the one Catulus built.
// Each is one plot under several roofs with open courts between them. Measures, floors and walls are the models' own plans.
import cicero, { D as C, gaps as Cg } from './tools/street/plan/cicero.js'
import clodia, { D as L, gaps as Lg } from './tools/street/plan/clodia.js'
import scaurus, { D as S, gaps as Sg } from './tools/street/plan/scaurus.js'
import catulus, { D as K, gaps as Kg } from './tools/street/plan/catulus.js'
import griffins, { D as G, gaps as Gg } from './tools/street/plan/griffins.js'
import hortensius, { D as H, F as Hf, gaps as Hg } from './tools/street/plan/hortensius.js'
import quintus, { D as Q, gaps as Qg } from './tools/street/plan/quintus.js'
import caelius, { D as E, gaps as Eg } from './tools/street/plan/caelius.js'
const within = ([a, b, c, d], u, v) => u > a && u < b && v > c && v < d
const box = (q) => [q.x0 ?? -q.x, q.x1 ?? q.x, q.z0, q.z1]
// roofs: [[u from, u to, v from, v to], height of the ceiling, the hole in it open to the sky?], the first that fits counts.
// closed: the side doors nobody can use yet (names of the plan's gaps). indoors: past the doors, courts and gardens too.
function house(plan, D, gaps, { roofs, indoors, closed = [], inner, shell, sees = 110, rooms = 20, height = plan.inside.floor, ...rest }) {
  const doors = closed.map((k) => gaps[k])
  const barred = (u, v) => doors.some((q) => { const [a, b] = q.on === 'x' ? [u, v] : [v, u]; return Math.abs(a - q.at) < 0.9 && Math.abs(b - q.c) < q.w / 2 })
  const roof = (u, v) => roofs.find(([q]) => within(q, u, v))
  return {
    plan,
    plot: [D.w / 2, D.d / 2],
    height: (u, v) => (doors.length && barred(u, v) ? null : height(u, v)),
    slope: () => null,
    room: indoors,
    gate: indoors,
    // Under a roof the room's own light; below the hole in a hall's roof a good part of the day's.
    into: (u, v) => { const q = roof(u, v); return !q ? 0 : q[2] && within(q[2], u, v) ? 0.6 : 1 },
    ceiling: (u, v) => { const q = roof(u, v); return !q || (q[2] && within(q[2], u, v)) ? 99 : q[1] },
    steps: plan.inside.entrances.map((q) => q.at),
    front: [3, D.d / 2 + 4],
    low: 1.3, // the lens keeps out of tables, beds and shrubs below this height, and may look across them
    outer: 'house',
    inner,
    draw: { ...Object.fromEntries(shell.map((k) => [k, sees])), ...Object.fromEntries(inner.map((k) => [k, rooms])) },
    sooner: 20, // (their rooms are heavy: fetched from 40 m, let go from 60)
    brief: true,
    ...rest,
  }
}
// Its own places for people, with who they are. (Whoever stands on a raised floor is lifted with it: no height of his own.)
const folk = (plan, from, who) => plan.inside.people.slice(from).map(([u, v, facing, up], i) => [u, v, facing, who[i % who.length], plan.inside.floor(u, v) > 0.5 ? undefined : up])
const plot = (D) => (u, v, r = 0) => Math.abs(u) < D.w / 2 + r && Math.abs(v) < D.d / 2 + r
const walls = (D, u, v) => Math.abs(u) < D.X - 0.3 && Math.abs(v) < D.Z - 0.3

const lower = ['foot', 'lamps', 'griffins', 'columns', 'yellow', 'cubes', 'pass'], LOWER = lower.map((k) => box(G[k]))

export const houses = {
  'house-cicero': house(cicero, C, Cg, {
    name: 'Cicero’s House',
    h: 8,
    shell: ['house', 'court', 'terrace'],
    inner: ['hall', 'study', 'dining', 'service'], // (the plan's `barricade` stands from 22 January)
    // The lot, and the terrace over the Forum along its left side.
    plot: [-C.terrace.x0, C.terrace.z1],
    lot: (u, v, r = 0) => plot(C)(u, v, r) || within([C.terrace.x0 - r, 0, C.terrace.z0 - r, C.terrace.z1 + r], u, v),
    indoors: (u, v) => (walls(C, u, v) && !(Math.abs(u) < C.porch.x && v > C.porch.z - 0.3)) || within([C.terrace.x0, -C.X + 0.31, C.terrace.z0, C.terrace.z1], u, v),
    roofs: [
      [[-C.way.x, C.way.x, C.way.z0 - 0.4, C.way.z1 + 0.4], C.way.top],
      [box(C.hall), C.hall.top, C.hall.open],
      [[-C.X, C.ala.right, C.ala.z0, C.ala.z1], C.ala.top],
      [box(C.back), C.back.top], [box(C.study), C.study.top], [box(C.dining), C.dining.top], [box(C.store), C.store.top], [box(C.kitchen), C.kitchen.top],
      [box(C.court), C.court.top, [-C.court.col[0], C.court.col[0], C.court.col[1], C.court.col[2]]],
    ],
    // From the terrace he sees the whole Forum: the haze draws back over his first four metres out there.
    clear: (u, v) => (v > C.terrace.z0 && v < C.terrace.z1 ? Math.min(1, Math.max(0, (-16 - u) / 4)) : 0),
    // Its wall is thinner than a cell: the outermost metre of the terrace stays closed, or a route goes over the wall.
    height: (u, v) => (u < -C.X && (u < C.terrace.x0 + 1.1 || v < C.terrace.z0 + 1.1 || v > C.terrace.z1 - 1.1) ? null : cicero.inside.floor(u, v)),
    venue: [0, 12],
    arrive: [0, 22],
    people: folk(cicero, 2, ['scribe', 'citizen', 'scribe', 'citizen', 'eques', 'vendor', 'citizen', 'vendor', 'citizen']).map(([u, ...q]) => [Math.max(u, -21.4), ...q]), // (clear of the closed metre)
  }),
  'house-clodia': house(clodia, L, Lg, {
    name: 'Clodia’s House',
    h: 8,
    shell: ['house', 'garden'],
    inner: ['hall', 'plants', 'quiet', 'dining', 'kitchen', 'guests'],
    // The hill behind the garden wall drops a metre at every step: nobody walks there.
    lot: (u, v, r = 0) => Math.abs(u) < L.w / 2 + r && v < L.d / 2 + r && v > -L.d / 2 - 3 - r,
    plot: [L.w / 2, L.d / 2 + 3],
    height: (u, v) => (v < -L.d / 2 ? null : clodia.inside.floor(u, v)),
    indoors: (u, v) => walls(L, u, v) && !(Math.abs(u) < L.porch.x && v > L.porch.z - 0.3),
    roofs: [
      [[-L.way.x, L.way.x, L.way.z0 - 0.4, L.way.z1 + 0.4], L.way.top],
      [box(L.hall), L.hall.top, L.hall.open],
      [box(L.quiet), L.quiet.top], [box(L.kitchen), L.kitchen.top], [box(L.dining), L.dining.top],
      [[L.walk.x0, L.walk.x1, L.walk.front, L.walk.z1], L.walk.top], [[L.walk.side, L.walk.x1, -L.Z, L.walk.z1], L.walk.top],
    ],
    venue: [0, 14.2],
    arrive: [0, 22.4],
    people: folk(clodia, 2, ['citizen', 'vestal', 'eques', 'vendor', 'vendor', 'citizen']).map(([u, v, ...q]) => (v < -17 && u < -7.5 ? [-7.4, -17.4, ...q] : [u, v, ...q])), // (half a step nearer the way)
  }),
  'house-scaurus': house(scaurus, S, Sg, {
    name: 'The House of Scaurus',
    h: 14.7,
    shell: ['house', 'garden'],
    inner: ['hall', 'left', 'right'],
    indoors: (u, v) => walls(S, u, v) && !(Math.abs(u) < S.porch.x && v > S.porch.z - 0.4),
    roofs: [
      [[-S.way.x, S.way.x, S.way.z0 - 0.4, S.way.z1 + 0.4], S.way.top],
      [box(S.hall), S.hall.top, S.hall.open],
      [box(S.tab), S.tab.top], [box(S.gal), S.gal.top], [box(S.dine), S.dine.top], [box(S.old), S.old.top, S.old.open], [box(S.store), S.store.top],
      [[S.left, 8, S.walk.z, S.back], S.walk.order + 0.8],
    ],
    venue: [0, 18.2],
    arrive: [0, 30],
    people: folk(scaurus, 1, ['eques', 'citizen', 'vendor', 'citizen', 'vendor']),
  }),
  'house-catulus': house(catulus, K, Kg, {
    name: 'The House Catulus Built',
    h: 9,
    shell: ['house', 'garden', 'courts'],
    inner: ['hall', 'chamber', 'dining', 'kitchen', 'poets'],
    indoors: (u, v) => walls(K, u, v) && !(Math.abs(u) < K.fore.x && v > 25),
    roofs: [
      [[-K.way.x, K.way.x, K.way.z0 - 0.4, K.way.z1 + 0.4], K.way.top],
      [box(K.hall), K.hall.top, K.hall.open],
      [box(K.back), K.back.top], [box(K.chamber), K.chamber.top], [box(K.dining), K.dining.top], [box(K.kitchen), K.kitchen.top], [box(K.poets), K.poets.up + K.poets.top],
      [box(K.court), K.court.top, [-K.court.col[0], K.court.col[0], K.court.col[1], K.court.col[2]]],
      [[-K.maze.x, K.maze.x, K.maze.walk, K.maze.z1], K.court.top],
      [[K.garden.col, K.garden.x1, K.garden.z0, K.garden.z1], K.garden.top],
    ],
    venue: [0, 20.4],
    arrive: [0, 30],
    people: folk(catulus, 2, ['citizen', 'scribe', 'vendor', 'citizen', 'citizen', 'vestal', 'vendor', 'citizen']).map(([u, v, ...q]) => (u === 15.2 && v === -7 ? [15.4, -8, ...q] : [u, v, ...q])), // (a step nearer the way)
  }),
  // Small and old, with painted rooms under the ground: `pit` is the hole they need in it (land.js cuts it out).
  'house-griffins': house(griffins, G, Gg, {
    name: 'The House of the Griffins',
    h: 9.5,
    shell: ['house', 'court'],
    inner: ['hall', 'kitchen', 'ways', 'griffins', 'columns', 'yellow', 'cubes'],
    pit: griffins.pit,
    under: (u, v) => (LOWER.some((q) => within(q, u, v)) ? G.L : null),
    indoors: (u, v) => walls(G, u, v) && !(Math.abs(u) < G.porch.x && v > G.porch.z),
    roofs: [
      [box(G.hall), G.hall.top, G.hall.open], [box(G.kitchen), G.kitchen.top], [box(G.head), G.head.top],
      ...LOWER.map((q, i) => [q, G.L + G[lower[i]].h + (G[lower[i]].rise || 0) * 0.6]),
      [[-G.X, G.X, -G.Z, G.Z], 3.2],
    ],
    // On the stairs the ceiling goes down with him.
    ceiling: (u, v) => {
      const y = griffins.inside.floor(u, v)
      if (u > G.stair.x0 && ((v < G.head.z0 && v > G.foot.z1) || v < G.foot.z0 - 0.6)) return (y ?? G.L) + 2.9
      const q = within(box(G.hall), u, v) ? G.hall : null
      if (q) return within(q.open, u, v) ? 99 : q.top
      const i = LOWER.findIndex((r) => within(r, u, v))
      return i >= 0 ? G.L + G[lower[i]].h + (G[lower[i]].rise || 0) * 0.6 : within(box(G.kitchen), u, v) ? G.kitchen.top : 3.2
    },
    venue: [0, 11],
    arrive: [0, 20],
    people: folk(griffins, 2, ['vestal', 'citizen', 'vendor', 'citizen', 'scribe', 'vendor', 'citizen', 'vendor']),
  }),
  // Behind its back wall is a yard nobody goes into; the garden with the plane tree lies to the right of the hall.
  'house-hortensius': house(hortensius, H, Hg, {
    name: 'The House of Hortensius',
    h: 9.3,
    shell: ['house', 'garden'],
    inner: ['hall', 'court'],
    indoors: (u, v) => Math.abs(u) < H.X - 0.3 && v > 2.4 && v < H.Z - 0.3,
    roofs: [
      [[-H.way.x, H.way.x, H.way.z0 - 0.4, H.way.z1 + 0.4], H.way.top],
      [H.hall.r, H.hall.top, H.hall.open],
      [[H.garden.r[0] - 0.3, H.garden.eave, H.garden.r[2], H.garden.r[3]], Hf + H.garden.h + 0.3],
    ],
    venue: [0, 13.4],
    arrive: [0, 28],
    people: folk(hortensius, 1, ['scribe', 'vendor']),
  }),
  'house-quintus': house(quintus, Q, Qg, {
    name: 'Quintus Cicero’s House',
    h: 7.9,
    shell: ['house'],
    inner: ['hall', 'mended'],
    indoors: (u, v) => Math.abs(u) < Q.X - 0.3 && v > 0.4 && v < (u < Q.wing.x1 ? Q.wing.z1 : Q.Z) - 0.3,
    roofs: [
      [[-Q.way.x, Q.way.x, Q.way.z0 - 0.4, Q.way.z1 + 0.4], Q.way.top],
      [Q.hall.r, Q.hall.top, Q.hall.open], [Q.mended.r, Q.mended.top],
    ],
    venue: [0, 9.8],
    arrive: [0, 22],
    people: folk(quintus, 1, ['vendor', 'scribe', 'citizen']),
  }),
  // A gallery runs round the hall upstairs, to look at only: the lens stays under it.
  'house-caelius': house(caelius, E, Eg, {
    name: 'The Rented House',
    h: 11.1,
    shell: ['house'],
    inner: ['hall', 'party'],
    indoors: (u, v) => Math.abs(u) < E.X - 0.3 && v > E.low.z0 + 0.2 && v < E.Z - 0.3,
    roofs: [
      [[-E.way.x, E.way.x, E.way.z0 - 0.4, E.way.z1 + 0.4], E.way.top],
      [E.hall.r, E.hall.walk - 0.1, E.hall.open], [E.party.r, E.party.top],
    ],
    venue: [0, 6.2],
    arrive: [0, 18],
    people: folk(caelius, 1, ['scribe', 'citizen']),
  }),
}
