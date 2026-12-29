// Buildings round the Forum that are looked at from the street, as great.js takes its buildings: the Temple of Vesta, the
// House of the Vestals, the Regia and the Domus Publica. Nobody goes in; their measures and walls are the models' own plans.
import vesta, { D as V } from '../../tools/street/plan/vesta.js'
import atrium, { D as A } from '../../tools/street/plan/atrium.js'
import regia, { D as R } from '../../tools/street/plan/regia.js'
import publica, { D as P } from '../../tools/street/plan/publica.js'
const AS = { woman: 'vendor', attendant: 'scribe', senator: 'eques', poor: 'citizen' } // who stands there, among the city's people
// Is (u, v) in one of its walls, or closer to one than his shoulders are wide?
const solid = (boxes, u, v) => boxes.some(([x, z, w, d, , , turn = 0]) => { const a = u - x, b = v - z, c = Math.cos(turn), s = Math.sin(turn); return Math.abs(a * c - b * s) < w / 2 + 0.4 && Math.abs(a * s + b * c) < d / 2 + 0.4 })
// at: where he stands before its door; piece: its one piece; edge: how near the whole of it lets him.
function seen({ crowd, ...plan }, D, { at, piece = 'house', from, closed = () => false, ...rest }) {
  const walls = Object.values(plan.boxes).flat()
  return {
    airy: true,
    sight: true, // to be seen from round it, no place to go into
    plan: { ...plan, inside: { quests: [], light: { day: {}, dusk: {} } } },
    plot: [D.w / 2, D.d / 2],
    height: (u, v) => (closed(u, v) || solid(walls, u, v) ? null : 0),
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: at,
    heart: at,
    arrive: from,
    front: [3, D.d / 2 + 3],
    ceiling: () => 99,
    outer: piece,
    inner: [],
    doors: {},
    draw: { [piece]: 90 },
    court: true, // people stand about in the open
    sooner: 40,
    people: crowd.options.extra.map((q) => [q.x, q.z, q.yaw, AS[q.rank] || q.rank, q.y]),
    ...rest,
  }
}
export const lookedAt = {
  vesta: seen(vesta, V, { name: 'Temple of Vesta', h: 13.5, piece: 'shrine', at: [0, 8.6], from: [0, 12], closed: (u, v) => Math.hypot(u, v) < V.foot + 0.15 }),
  // Inside its walls there is a court nobody goes into.
  atrium: seen(atrium, A, { name: 'House of the Vestals', h: 7.6, at: [-15.6, -2.2], from: [-18, -2.2], closed: (u, v) => Math.abs(u) < A.X + 0.3 && Math.abs(v) < A.Z + 0.3 }),
  regia: seen(regia, R, { name: 'Regia', h: 5.9, at: [0, 8], from: [0, 11], closed: (u, v) => u > -8.4 && u < 8.6 && v > -6 && v < 0.3 }),
  publica: seen(publica, P, { name: 'Domus Publica', h: 6.6, at: [0, 14.2], from: [0, 17], closed: (u, v) => Math.abs(u) < P.X + 0.3 && v > P.back - 0.3 && v < P.Z + 0.6 }),
}
