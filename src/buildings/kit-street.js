// What stands about in the streets and squares: which piece (tools/street/models/kit-street.js) stands for which of the city's small
// things, and which way it looks. Their places, the ground they close, what is sold or made there: all as before (world.js, marks.js,
// compita.js). What is known and what is guessed: FACTS.md, "In the streets".
const W = 0xffffff, PLAIN = [W, W, W], pi = Math.PI
// The stalls, by where they stand: [x, z, trade, what he calls out].
export const STALLS = [
  [-11, 4, 'fruit', 'Fresh figs!'], [22.6, -7.4, 'cloth', 'Good soft wool!'], [74, -24.8, 'bronze', 'Pots and pans!'], [96.5, 53.5, 'pots', 'Lamps and cups!'],
  [-132, 204, 'fish', 'Fresh mullet!'], [-51, 174, 'spice', 'Cumin and mint!'], [32, 124, 'bread', 'Warm bread!'],
]
export const stallAt = (x, z) => STALLS.map((q) => [Math.hypot(q[0] - x, q[1] - z), q]).sort((a, b) => a[0] - b[0])[0][1]
export const KEEPER = [0, -0.45] // where he stands behind his board
const few = (o, n) => Math.abs(Math.round(o.x * 7 + o.z * 3)) % n
const one = (k, boxes, more) => () => ({ parts: [{ k }], boxes, ...more })
// kind of place: (as it was asked for) => { parts, boxes for the lens and a tap, ... }
const THINGS = {
  stall: (o) => { // (the two big lots hold more: goods on both sides of the stall)
    const big = o.scale > 1.3, k = 'stall-' + stallAt(o.x, o.z)[2]
    return { scale: 1, parts: [{ k, ...(big && { s: 1.12 }) }, ...(big ? [{ k: 'crates-a', x: -2.85, z: -1.3, yaw: pi / 2 }, { k: 'crates-b', x: 2.8, z: 1 }, { k: 'crates-c', x: 2.75, z: -1.35, yaw: 0.3 }] : [])], boxes: [[0, 0.85, 3.9, 1, 0, 1], [0, 0, 4.2, 2.8, 2.3, 3]], thin: true }
  },
  argent: one('bankers', [[-2.35, 1, 3.9, 1, 0, 1], [2.3, 1, 3.7, 1, 0, 1], [0, 0.2, 9, 2.8, 2.4, 3.1]], { thin: true }),
  crates: (o) => ({ parts: [{ k: 'crates-' + 'abc'[few(o, 3)] }], boxes: [[0, 0, 2, 1, 0, 1]], small: 2 }),
  pot: (o) => ({ parts: [{ k: 'pot-' + 'abc'[few(o, 3)] }], boxes: [[0, 0, 0.8, 0.8, 0, 1.2]], small: 2 }),
  standard: (o) => ({ scale: 1.1, parts: [{ k: 'banner-' + 'abc'[few(o, 3)] }], boxes: [[0, 0, 0.6, 0.6, 0, 0.6], [0, 0.1, 1.2, 0.2, 2.7, 4.4]], thin: true, small: 2 }),
  water: one('water-lion', [[0, 0.1, 4, 3.1, 0, 0.9], [0, -1.6, 1.2, 0.5, 0, 2.1]]),
  sacra: one('sacra', [[0, 0, 0.8, 0.8, 0, 2]]),
  island: one('island', [[0, 0, 3.2, 3.2, 0, 3.6]]),
  loom: one('loom', [[0, 0, 2.3, 0.5, 0, 2.9]]),
  still: one('still', [[-0.2, -0.2, 2.2, 1, 0, 2]]),
  clay: one('clay', [[0, 0, 2.6, 1.6, 0, 0.6]]),
  fish: one('pier', [[-3.6, 0, 9.8, 2.4, 0, 1]]),
  kiln: one('kiln', [[0, 0, 2.7, 2.7, 0, 2.2]]),
  oven: one('oven', [[0, 0, 2.5, 2.5, 0, 2.2]]),
  forge: one('forge', [[-0.85, -0.25, 1.6, 1.5, 0, 2.4], [0.8, 0.2, 1, 0.5, 0, 1]]),
  board: one('board', [[0, 0, 1.9, 0.4, 0, 2.4]]),
  ash: one('ash', [[0, 0, 2.6, 1.3, 0, 1.1]]),
  // at the crossroads and by the temples (compita.js), and the numbered places (marks.js)
  lares: one('lares', [[0, 0, 2, 1.6, 0, 3.4]]),
  altar: one('altar', [[0, 0, 1.4, 1.2, 0, 1.4]]),
  shrine: one('lares', [[0, 0, 2, 1.6, 0, 3.4]]),
  fountain: (o) => ({ parts: [{ k: 'water-' + ['lion', 'ox', 'god', 'jug'][few(o, 4)] }], boxes: [[0, 0.1, 4, 3.1, 0, 0.9], [0, -1.6, 1.2, 0.5, 0, 2.1]] }),
  // the pitches where they fight, and the jars by the river
  zone: (o) => { const k = o.zone.model ? 'sign-' + SIGNS[o.zone.name] : o.zone.side ? 'gang-milo' : 'gang-clodius'; return { parts: [{ k }], boxes: [[0, 0, 4.7, 0.5, o.zone.model ? 1.8 : 0, o.zone.model ? 2.9 : 2]], thin: true } },
  jars: one('jars', [[0, 0.4, 3, 1.6, 0, 1.2]], { small: 2 }),
  stone: one('bound', [[0, 0, 0.7, 0.5, 0, 1.7]], { small: 2 }),
}
const SIGNS = { 'Cattle market': 'boarium', 'Esquiline road': 'esquiline', 'Janiculum pass': 'janiculum', 'Appian tombs': 'appia', 'Caelian school': 'caelius', 'Flavian sand': 'harena', 'Praetorian drill': 'castra', 'Aurelian frontier': 'fines' }
// Statues that stand for a temple or a holy place, by its name.
const GODS = [[/Divus Iulius/, 'caesar'], [/Bellona/, 'bellona'], [/Iuppiter Victor/, 'victor'], [/Iuppiter Stator/, 'stator'], [/Iuppiter/, 'jove'], [/Iuno/, 'juno'], [/Mater Deum/, 'cybele'], [/Apollo/, 'apollo'], [/Hercules/, 'hercules'], [/^Isi|Isis|Isidis/, 'isis'], [/Spes/, 'spes'], [/Honos/, 'honos'], [/Saxum/, 'bona']]
const god = (name = '') => GODS.find(([r]) => r.test(name))?.[1]
const drawn = (o) => (o.thing ? THINGS[o.thing] : THINGS[o.id] || (o.name && god(o.name) && one('god-' + god(o.name), [[0, 0, 1.8, 1.6, 0, 1.2], [0, 0, 0.9, 0.7, 1.2, 3.5]])))
export const takes = (o) => !!drawn(o) && (o.id !== 'zone' || !o.zone.model || o.zone.name in SIGNS)
export const places = (asked) => asked.map((o) => {
  const { parts, ...more } = drawn({ ...o, name: o.mark?.name, thing: o.thing })(o)
  return { id: o.id, ...((o.mark || o.site) && { name: o.id }), ...(o.mark && { mark: o.mark }), x: o.x, z: o.z, yaw: o.yaw, scale: o.scale, colours: PLAIN, ...more, parts: parts.map((p) => ({ ...p, k: 'street-' + p.k })) }
})
