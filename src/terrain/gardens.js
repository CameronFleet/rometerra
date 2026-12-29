// The gardens of the rich in the bigger city, laid out from small tables (tools/street/plan/garden-<id>.js) by one function (tools/street/plan/gardens.js), as great.js
// takes its buildings: he walks in at the gate, up the stairs and along the ways. What stands in them is drawn by garden-view.js, all gardens in one go; their plants
// go in with the city's (plants.js). Pure: no three.js.
import { PLAN } from '../city/city-plan.js'
import { paths, HALF } from '../../models/garden-paths.js'
import { lay, crown, roofs } from '../../tools/street/plan/gardens.js'
import lucullus from '../../tools/street/plan/garden-lucullus.js'
import sallust from '../../tools/street/plan/garden-sallust.js'
import maecenas from '../../tools/street/plan/garden-maecenas.js'
import hortipompey from '../../tools/street/plan/garden-hortipompey.js'
import agrippina from '../../tools/street/plan/garden-agrippina.js'
import domitia from '../../tools/street/plan/garden-domitia.js'
import pallas from '../../tools/street/plan/garden-pallas.js'
import westvilla from '../../tools/street/plan/garden-westvilla.js'
import westgardens from '../../tools/street/plan/garden-westgardens.js'
// What a tap on it says.
const NOTES = {
  lucullus: 'General Lucullus laid out a garden here about 60 BC. This wide curved fountain front came a century later, probably from another owner; part of its wall was found. Stairs and planting are our guess.',
  sallust: 'Sallust, rich from Africa, laid out this valley garden after 49 BC, then wrote against greed. The domed pavilion is Hadrian’s. The obelisk came later too; its spot and the planting are our guess.',
  maecenas: 'Paupers were buried here before Maecenas, Augustus’ friend, made his garden. Nero is said to have watched Rome burn from its tower. How the tower looked, and whether Maecenas built it, isn’t known.',
  hortipompey: 'Pompey’s own garden. Plutarch says voters once came here to collect their bribes. In 52 BC Pompey hid in his upper gardens behind soldiers. Where they lay is disputed; the layout is our guess.',
  agrippina: 'In 2024 a river wall and a colonnade’s foundations were found, probably Agrippina’s garden; Seneca mentions such a colonnade. Later than 49 BC. Columns and planting are our guess; a street replaces the river.',
  pallas: 'Probably the garden of Pallas, once a slave, who died one of Rome’s richest men, over a century after 49 BC. Great aqueducts ended behind it. The pools and everything else here are our guess.',
  domitia: 'Domitia was either Nero’s aunt or the emperor Domitian’s wife; scholars disagree. Hadrian was buried here. All this is later than 49 BC, and nobody knows how it looked: the trees are our guess.',
}
const TABLES = [lucullus, sallust, maecenas, hortipompey, agrippina, domitia, pallas, westvilla, westgardens]
// Switched off here, by its id, a garden is not there at all: its lot has the old drawing again (`const OFF = ['sallust']`; every id in the list: all of them).
const OFF = []
// What else the map shows from above: half the width, half the depth, how high, and its roof (kind of the painter's: 'dome', 'flat' or a tiled one).
const TOPS = { dome: [11.8, 4.3, 9, 'tiles', 4.7], tower: [3.9, 3.9, 21, 'tiles', 0], villa: [8.5, 4.2, 4.6, 'tiles', -0.8], auditorium: [5.3, 9.4, 4.6, 'tiles', -9.4], obelisk: [0.9, 0.9, 12, 'flat', 0] }
const THICK = 1.15 // metres: whoever walks goes from one whole metre to the next, and would step through a thinner wall
function garden(G) {
  const lot = PLAN.landmarks.find((q) => q.id === G.id), cos = Math.cos(lot.yaw), sin = Math.sin(lot.yaw), local = ([x, z]) => [(x - lot.x) * cos - (z - lot.z) * sin, (x - lot.x) * sin + (z - lot.z) * cos]
  const o = lay(G), [w, d] = G.size, start = G.ways[0][0], next = G.ways[0][1], l = Math.hypot(next[0] - start[0], next[1] - start[1]), dir = [(next[0] - start[0]) / l, (next[1] - start[1]) / l]
  const inside = [start[0] + dir[0] * 5, start[1] + dir[1] * 5]
  // Solid things: a long one never thinner than a step.
  const solid = o.solid.map(([u, v, a, b, from, to, turn]) => [u, v, a, b < THICK && a > 3 ? THICK : b, from, to, turn])
  const flat = G.rows.filter(([k]) => ['gravel', 'flags', 'pool', 'lawn'].includes(k)).map(([k, ...q]) => [k, q.slice(0, 4)]).map(([k, box]) => ({ box, y: o.ground((box[0] + box[1]) / 2, (box[2] + box[3]) / 2), water: k === 'pool', green: k === 'lawn' })).sort((p, q) => p.green - q.green)
  return {
    name: G.name, note: NOTES[G.id], kit: true, sight: true, airy: true, court: true, h: 12, // (kit: garden-view.js draws it, not great-view.js)
    plan: { boxes: { all: solid }, inside: { views: [], quests: (G.quests || []).map((at) => ({ name: G.name, at, why: '' })), light: { day: {}, dusk: {} } } },
    plot: [w / 2, d / 2], height: o.height, slope: o.slope, jump: 0.85, room: () => false, into: () => 0, gate: () => false, steps: [],
    venue: inside, heart: inside, arrive: [start[0] - dir[0] * 2.5, start[1] - dir[1] * 2.5], front: [2.4, d / 2 + 4], ceiling: o.ceiling, low: 0,
    outer: 'none', inner: [], doors: {}, draw: {}, sooner: 0, people: [],
    laid: { ...o, floors: G.floors || [], curve: G.curve, half: HALF, paths: (paths[G.id] || []).map((l) => l.map(local)), tops: o.pieces.filter((p) => TOPS[p.k]).map((p) => { const [a, b, h, roof, back] = TOPS[p.k], c = Math.cos(p.yaw), s = Math.sin(p.yaw), turn = Math.abs(s) > 0.7; return { k: p.k, roof, x: p.x + back * s, z: p.z + back * c, y: p.y, w: turn ? b : a, d: turn ? a : b, h } }), grounds: flat, trees: o.plants.filter((p) => crown[p.k]?.[1] * p.sy > 4).map((p) => ({ x: p.x, z: p.z, r: crown[p.k][2] * p.sx })), roofs: o.over.filter((q) => roofs[q.k] && q.k !== 'pergola').map((q) => { const [a, b, , top] = roofs[q.k], c = Math.abs(q.c), s = Math.abs(q.s); return { x: q.x, z: q.z, y: q.y, w: a * q.sx * c + b * q.sz * s, d: a * q.sx * s + b * q.sz * c, h: top - 2 } }) },
  }
}
export const gardens = PLAN ? Object.fromEntries(TABLES.filter((G) => !OFF.includes(G.id)).map((G) => [G.id, garden(G)])) : {}
