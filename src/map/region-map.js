// M3 (W3): the map of a region outside the walls: Ostia's ground from its real plan (ostia.js), and what is marked on
// it. map.js draws both the minimap and the big page with this whenever Lucius stands there. Pure but for the canvas.
import { CX, RIVER, SHORE, STREETS, BUILDINGS, WALL, GATES, SHIPS, PROPS, POOLS, PANS, DUNES, VINES, FENCES, PLACES, ostia } from '../ostia/ostia.js'
import { QUAYS } from '../ostia/barge.js'
import { text } from '../../quests/text-ostia.js'

const LAND = '#c9c08f', GREEN = '#a6c48d', SAND = '#ecd9a6', WATER = '#318f9f', SHALLOW = '#65bfca'
const stroke = (c, pts, colour, w) => {
  c.strokeStyle = colour
  c.lineWidth = w
  c.beginPath()
  for (const [x, z] of pts) c.lineTo(x, z)
  c.stroke()
}
const block = (c, o, colour, w = o.w, d = o.d) => {
  c.save()
  c.translate(o.x, o.z)
  c.rotate(-(o.yaw || 0))
  c.fillStyle = colour
  c.fillRect(-w / 2, -d / 2, w, d)
  c.restore()
}
const ROOF = { tempietti: '#ffd18c', hercules: '#ffd18c', templeA: '#ffd18c', templeB: '#ffd18c', horrea: '#c66a45', horreaSmall: '#c66a45', magazzini: '#c66a45', office: '#b9563a', tavern: '#b9563a', bakery: '#d98a55', smithy: '#8c5a48', fullery: '#d98a55', domus: '#e48548', hut: '#a98a58', kiln: '#a98a58', tombA: '#d8cfbd', tombB: '#d8cfbd', tombC: '#d8cfbd' }
const [X0, X1, Z0, Z1] = ostia.bounds
// Ostia's ground, in the same look as the city's (map.js base): metres from Ostia's own middle.
export function ostiaGround(c, m, mini) {
  const { x, z, scale: s, hw, hh } = m
  c.save()
  c.translate(hw, hh)
  c.scale(s, s)
  c.translate(CX - x, -z)
  c.lineCap = c.lineJoin = 'round'
  c.fillStyle = WATER
  c.fillRect(-3000, -3000, 6000, 6000)
  // The far bank, and the land this side of the water, with its beach.
  c.fillStyle = GREEN
  c.beginPath()
  for (const q of [[3000, RIVER.top], [-120, RIVER.top], [-150, RIVER.top - 5], [-172, RIVER.top - 20], [-190, RIVER.top - 50], [-204, RIVER.top - 110], [-215, -3000], [3000, -3000]]) c.lineTo(...q)
  c.fill()
  const land = () => {
    c.beginPath()
    c.moveTo(3000, SHORE[0][1])
    for (const [u, v] of SHORE) c.lineTo(u, v)
    c.lineTo(SHORE.at(-1)[0], 3000)
    c.lineTo(3000, 3000)
    c.closePath()
  }
  stroke(c, SHORE, SHALLOW, 16)
  land()
  c.fillStyle = GREEN
  c.fill()
  c.save()
  land()
  c.clip()
  // Sand from the river mouth round to the cove, and trodden earth inside the walls.
  stroke(c, SHORE.filter(([u]) => u < -170), SAND, 76)
  c.fillStyle = LAND
  c.beginPath()
  for (const q of [...WALL.filter(Boolean), [-159, -140], [184, -140]]) c.lineTo(...q)
  c.fill()
  c.restore()
  for (const [u, v, w, d, a] of DUNES.map(([u, v, w, d, , a]) => [u, v, w, d, a])) oval(c, u, v, w / 2, d / 2, '#dcc48a', -a)
  for (const [u, v, w, d, a] of POOLS) oval(c, u, v, w, d, SHALLOW, -(a || 0))
  for (const [u, v, w, d] of PANS) (c.fillStyle = '#f4f1e4'), c.fillRect(u - w / 2, v - d / 2, w, d)
  for (const [u, v, a, w, d] of VINES) block(c, { x: u, z: v, yaw: a, w, d }, '#7fa35a')
  // Streets: paved ones pale with a kerb, the rest trodden.
  for (const q of STREETS) stroke(c, q.at, q.paved ? '#bfaa79' : '#cdb684', q.w + 1.6)
  for (const q of STREETS) stroke(c, q.at, q.paved ? '#f9dfac' : '#e6cf9c', q.w - 0.6)
  c.save()
  c.translate(-CX, 0)
  if (!mini || s > 4) for (const o of FENCES) block(c, o, '#a98a58', o.w, 0.9)
  for (const o of BUILDINGS) {
    if (/^(wall|roundTower|squareTower|gate|postern|quayGate|oldGate)/.test(o.k) || o.porch) continue
    if (/^oldWall/.test(o.k)) {
      block(c, o, '#8b7a66')
      continue
    }
    block(c, o, '#91513d')
    c.save()
    c.translate(o.x, o.z)
    c.rotate(-(o.yaw || 0))
    c.fillStyle = '#ffd9a4'
    c.fillRect(-o.w / 2 + 0.7, -o.d / 2 + 0.7, o.w - 1.4, o.d - 1.4)
    c.fillStyle = ROOF[o.k] || '#e48548'
    c.fillRect(-o.w * 0.43, -o.d * 0.4, o.w * 0.86, o.d * 0.5)
    c.restore()
  }
  c.restore()
  // The town wall, broken at its gates; towers; and the gates themselves.
  let run = []
  const wall = () => {
    if (run.length > 1) stroke(c, run, '#62554c', 5.6), stroke(c, run, '#ae7860', 3.4)
    run = []
  }
  for (const q of WALL) q ? run.push(q) : wall()
  wall()
  c.save()
  c.translate(-CX, 0)
  for (const o of BUILDINGS) if (/Tower$/.test(o.k)) oval(c, o.x, o.z, 4.4, 4.4, '#ae7860')
  for (const o of BUILDINGS) if (/^oldGate/.test(o.k)) block(c, o, '#ffeaba', o.w, 4)
  for (const o of GATES) block(c, o, '#62554c', o.w, 6.4), block(c, o, '#ffeaba', o.w - 1.6, 4.8)
  for (const o of PROPS) {
    if (o.k === 'pine' || o.k === 'fig' || o.k === 'cypress') oval(c, o.x, o.z, o.k === 'pine' ? 3.2 : 1.8, o.k === 'pine' ? 3.2 : 1.8, '#5f8a4c')
    else if (/^stall/.test(o.k)) block(c, { ...o, w: 4.2, d: 2.8 }, '#c66a45')
    else if (o.k === 'fishingBoat') block(c, { ...o, w: 5, d: 1.8 }, '#7b4a2c')
  }
  c.restore()
  for (const o of SHIPS) {
    if (o.id === 'cove-ship') continue // it is for him to find
    const long = /^corbita/.test(o.k) ? 21 : /^barge/.test(o.k) ? 17 : o.k === 'coaster' ? 12.6 : 5.4
    c.save()
    c.translate(o.x, o.z)
    c.rotate(-o.yaw)
    oval(c, 0, 0, long / 2, long / 6.4, '#5b3420')
    oval(c, 0, 0, long / 2.3, long / 9, '#c99a62')
    c.restore()
  }
  c.restore()
}
function oval(c, x, y, w, d, colour, a = 0) {
  c.fillStyle = colour
  c.beginPath()
  c.ellipse(x, y, w, d, a, 0, 7)
  c.fill()
}

// ---- What is marked ----
// Everything Lucius can walk to in Ostia. act: 'abroad <id>' walks there and, for a person, the stalls and the barge,
// opens what they offer (abroad.js). The fights' and the cove ship's spots stay off it: they are for the quests to show.
const mark = (key, name, sub, { x, z }, more) => ({ key: 'go:' + key, name, sub, x, z, f: 'landmark', kind: 'land', tier: 0, pri: 4, act: 'abroad ' + key, n: { id: key, name, x, z }, ...more })
const at = (id) => PLACES[id]
export const bargePin = (world) => mark(QUAYS[world].id, text.quay[world].to, text.quay[world].sub, QUAYS[world], { kind: 'land', pri: 1 })
export function ostiaList() {
  const list = [
    bargePin('ostia'),
    mark('ostia-metal', 'The metal seller', 'Copper, tin and iron', at('market'), { f: 'trade', kind: 'trade', pri: 3 }),
    mark('ostia-bank', 'The money-changer', 'Bank', at('bank'), { f: 'trade', kind: 'bank', pri: 3 }),
    mark('forum', 'Forum of Ostia', 'Landmark', at('forum'), { pri: 3 }),
    mark('temples', 'The four temples', 'Landmark', at('temples')),
    mark('office', 'The grain office', 'Landmark', at('office')),
    mark('hercules', 'Temple of Hercules', 'Landmark', at('hercules')),
    mark('beach', 'The beach', 'Landmark', at('beach')),
    mark('river-mouth', 'The river mouth', 'Landmark', at('river-mouth')),
    mark('warehouse', 'The bonded warehouse', 'On the river quay', at('warehouse'), { tier: 1, pri: 6 }),
    mark('tavern', 'The Dolphin', 'Tavern', at('tavern'), { tier: 1, pri: 6 }),
    mark('marsh', 'The salt marsh', 'Outside Porta Romana', at('marsh'), { tier: 1, pri: 6 }),
    mark('cove', 'The cove', 'Down the coast', at('cove'), { tier: 1, pri: 6 }),
  ]
  for (const [id, o] of Object.entries(text.people)) if (o.kind === 'talk') list.push(mark(id, o.name, o.role[0].toUpperCase() + o.role.slice(1), at(o.where), { f: 'people', kind: 'talk', tier: 1, pri: 5 }))
  for (const o of GATES) list.push(mark(o.id, o.name, 'Gate', inside(o), { f: 'gate', kind: 'gate', tier: 1, pri: 7, act: 'waypoint' }))
  for (const [i, q] of STREETS.entries()) {
    let long = 0, m = null
    for (let i = 0; i < q.at.length - 1; i++) {
      const [a, b] = [q.at[i], q.at[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (d > long) (long = d), (m = { x: Math.round(CX + (a[0] + b[0]) / 2), z: Math.round((a[1] + b[1]) / 2) })
    }
    list.push(mark('street' + i, q.name, q.paved ? 'Street' : 'Path', m, { f: 'road', kind: 'road', tier: q.w >= 8 ? 1 : 2, pri: 7, act: 'waypoint' }))
  }
  return list
}
const inside = (o) => ({ x: Math.round(o.x), z: Math.round(o.z) })
// What map.js needs to draw a world: its frame [x0, x1, z0, z1], its ground and its entries.
export const charts = {
  ostia: { id: 'ostia', box: [X0 - 20, X1 + 10, Z0 + 60, Z1 + 10], bounds: [X0 - 300, X1 + 300, Z0 - 260, Z1 + 260], ground: ostiaGround, list: ostiaList, paper: WATER },
}
