// Six tombs outside the walls (tools/street/models/kit-tombs.js, kit-view.js): Augustus's mausoleum, the pyramid of Cestius, and four of
// the game's own. Lots, solid ground, names and taps are as before,
// but for the pyramid: one could walk through the old one, and its 13 x 13 m are closed now (close, below). In the mausoleum one walks: there the game's own hall is drawn
// while he is in it (as in kit-bigbaths.js), and this while he isn't.
import { PLAN } from '../city/city-plan.js'
import { blockProp, walkable } from '../city/world.js'
const ON = true // all the tombs here at once
// One line for each: false gives the old drawing back.
export const on = {
  augustus: ON,
  mark106: ON, // the pyramid of Cestius
  easttumulus: ON, // Twin Cypress Tomb
  westtumulus: ON, // Via Aurelia Family Tomb
  eastportraits: ON, // Roadside Family Memorial
  westportraits: ON, // Tomb of the Freed Couple
}
// The mausoleum's gate, as in kit-bigbaths.js; round: how far out its wall stands (the corners of its lot are street).
export const GATES = { augustus: { z: 26.9, r: 5.3, U: 7.4, D: 13, round: 27 } }
export const has = (id) => !!PLAN && id in GATES && !!on[id]
export const takes = (o) => !!on[o.id] && !(o.id in GATES)
const two = (x, z, w, d, from, to) => [[x, z, w, d, from, to], [-x, z, w, d, from, to]]
// What stops the lens and a tap: [x, z, w, d, from, to].
const TOMBS = {
  augustus: { k: 'tomb-augustus', taps: [[0, 20.4, 10.6, 13, 0, 0.08]], boxes: [...two(17.4, 13.4, 13.6, 20, 0, 9.4), ...two(18, -8, 15, 24, 0, 9.4), [0, -19, 24, 14, 0, 9.4], ...two(6.8, 25, 3, 3.8, 0, 11.6), [0, 20.4, 16.6, 13, 9.5, 11.6], [0, 0, 36, 36, 9.4, 13.5], [0, 0, 26, 20, 13.5, 19.8], [0, 0, 20, 26, 13.5, 19.8], [0, 0, 6, 6, 19.8, 28]] },
  mark106: { k: 'tomb-pyramid', boxes: [[0, 0, 11, 11, 0, 3], [0, 0, 8, 8, 3, 6.5], [0, 0, 5, 5, 6.5, 10], [0, 0, 2, 2, 10, 14]] },
  easttumulus: { k: 'tomb-cypresses', boxes: [[0, 0, 25.4, 29.4, 0, 1.4], [0, -1, 21, 14, 1.4, 6.4], [0, -1, 14, 21, 1.4, 6.4], [0, -1, 13, 13, 6.4, 9.6], [0, 9.1, 9.7, 1.8, 0, 7], ...two(2.3, -1, 2.4, 2.4, 9.6, 21)] },
  westtumulus: { k: 'tomb-wine', boxes: [[0, 0, 19.2, 19.2, 0, 0.6], [0, -2.4, 15, 10, 0.6, 4.4], [0, -2.4, 10, 15, 0.6, 4.4], [0, -2.4, 9, 9, 4.4, 6.6], [0, 4.6, 8.1, 1.4, 0, 6.1], [0, 7.1, 2.8, 2.8, 0, 3.6], ...two(7.6, 6.6, 2.7, 4.7, 0, 1.4)] },
  eastportraits: { k: 'tomb-family', boxes: [[0, -0.1, 17.4, 9.4, 0, 0.6], [0, -0.5, 15.8, 7.2, 0.6, 7.6], [0, -0.5, 15.8, 3.6, 7.6, 9.4]] },
  westportraits: { k: 'tomb-couple', boxes: [[0, 0, 11.2, 11.2, 0, 1.2], [0, -0.1, 9.4, 7.6, 1.2, 9.8], [0, -0.3, 4.6, 7.4, 9.8, 11.6]] },
}
// Where people belong, for the figures that move, as in kit-bigbaths.js: metres and turn of the tomb. Nothing is drawn for them here.
export const people = [
  { id: 'westtumulus-pour-1', building: 'westtumulus', x: 2, z: 7.6, yaw: -1.3, y: 0.34, does: 'pour', look: { dress: 'tunic', c: 0x3a3440 }, first: true }, // a dark mourning cloak; a small jug
  { id: 'westtumulus-sit-1', building: 'westtumulus', x: 7, z: 5.6, yaw: -1.57, y: 1.24, does: 'sit', with: ['westtumulus-sit-2'], look: { dress: 'tunic', c: 0xd9a441 } },
  { id: 'westtumulus-sit-2', building: 'westtumulus', x: -7, z: 6.4, yaw: 1.57, y: 1.24, does: 'sit', with: ['westtumulus-sit-1'], look: { dress: 'long', c: 0x2f6f8c } },
  { id: 'easttumulus-tend-1', building: 'easttumulus', x: 7, z: 12.4, yaw: 0.5, y: 0.05, does: 'tend', look: { dress: 'tunic', c: 0x5f7a3a }, first: true }, // a jug for the flowers
  { id: 'easttumulus-sit-1', building: 'easttumulus', x: -5.9, z: 11.6, yaw: 0, y: 0.5, does: 'sit', look: { dress: 'long', c: 0x7a2333, hair: 0xb8b4aa } },
  { id: 'eastportraits-carve-1', building: 'eastportraits', x: 0, z: 4.35, yaw: 3.14, y: 0.34, does: 'carve', look: { dress: 'tunic', c: 0x7a4a2a }, first: true }, // for work, stone dust on it
  { id: 'eastportraits-sit-1', building: 'eastportraits', x: 4.2, z: 3.8, yaw: 0, y: 0.8, does: 'sit', look: { dress: 'long', c: 0xd9a441 } },
  { id: 'westportraits-lay-1', building: 'westportraits', x: 1.4, z: 5.1, yaw: 3.14, y: 0.34, does: 'lay flowers', look: { dress: 'tunic', c: 0xf4ead2 }, first: true }, // a wreath in the hands
]
// Where the pyramid stands (art.js sets it on free ground near its mark), so that landscape.js and big-trees.js leave out the trees that would grow in it.
export const PYRAMID = [-205, 1032]
export const onTomb = (x, z, r) => !!PLAN && on.mark106 && Math.abs(x - PYRAMID[0]) < 6.5 + r && Math.abs(z - PYRAMID[1]) < 6.5 + r
// Its ground is closed, as kit-temples.js closes the small temples'; whoever is sent there comes to stand beside it, in front if there is room.
function close({ mark, x, z }) {
  blockProp(x, z, 12.6, 12.6)
  const stop = [[0, 1], [0, -1], [-1, 0], [1, 0]].flatMap(([u, v]) => [8, 9, 10].map((r) => ({ x: Math.round(x + u * r), z: Math.round(z + v * r) }))).find((p) => walkable(p.x, p.z))
  if (mark && stop) mark.arrive ??= stop
}
const place = ({ id, x, z, yaw = 0, mark }) => ({ id, name: id, ...(mark && { mark }), x, z, yaw, parts: [{ k: TOMBS[id].k }], boxes: TOMBS[id].boxes, ...(TOMBS[id].taps && { taps: TOMBS[id].taps }) })
export const places = (asked) => [...asked.filter((o) => o.id in TOMBS).map((o) => (o.id === 'mark106' && close(o), place(o))), ...PLAN.landmarks.filter((o) => has(o.id)).map((o) => place({ ...o, x: Math.round(o.x), z: Math.round(o.z) }))]
