// What the part of the bigger city he stands in is called (geography.js district() asks; today's city has its own list).
// Everything that belongs to a building or a road is worked out from the plan, so it moves when they do: the Forum is what
// its own buildings enclose. No quest and no save compares these names; the sound of the river goes by 'Ripa Tiberis'.
import { PLAN } from '../city/city-plan.js'
import { island, near, regionAt, regions, river, water } from './geography.js'

const lot = (id) => PLAN.landmarks.find((q) => q.id === id)
const inLot = (q, x, z, more) => {
  const c = Math.cos(q.yaw), s = Math.sin(q.yaw), a = x - q.x, b = z - q.z
  return Math.abs(a * c - b * s) <= q.w / 2 + more && Math.abs(a * s + b * c) <= q.d / 2 + more
}
const corners = (q) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
  const u = (i * q.w) / 2, v = (j * q.d) / 2
  return [q.x + u * Math.cos(q.yaw) + v * Math.sin(q.yaw), q.z - u * Math.sin(q.yaw) + v * Math.cos(q.yaw)]
})
// The outline round a group of buildings.
function hull(ids) {
  const p = ids.map(lot).filter(Boolean).flatMap(corners).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list) => {
    const out = []
    for (const q of list) {
      while (out.length > 1 && (out.at(-1)[0] - out.at(-2)[0]) * (q[1] - out.at(-2)[1]) - (out.at(-1)[1] - out.at(-2)[1]) * (q[0] - out.at(-2)[0]) <= 0) out.pop()
      out.push(q)
    }
    return out.slice(0, -1)
  }
  return [...half(p), ...half(p.reverse())]
}
const toLine = (x, z, [a, b], [c, d]) => {
  const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)) : 0
  return Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
}
// Metres from an outline: 0 inside it.
function off(poly, x, z) {
  let inside = false, least = Infinity
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i], [c, d] = poly[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
    least = Math.min(least, toLine(x, z, poly[i], poly[j]))
  }
  return inside ? 0 : least
}
const within = (x, z, x0, x1, z0, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1
const FORUM = ['rostra', 'curia', 'aemilia', 'works', 'saturn', 'concord', 'castor', 'juturna', 'vesta', 'atrium', 'regia', 'publica']
const COURTS = { forumtrajan: 'Forum of Trajan', ulpia: 'Forum of Trajan', columncourt: 'Forum of Trajan', forumaugustus: 'Forum of Augustus', caesarforum: 'Forum of Caesar', nerva: 'Forum of Nerva', peace: 'Templum Pacis' }
const ROADS = Object.fromEntries('Flaminia Nomentana Salaria Tiburtina Praenestina Labicana Appia Ardeatina Ostiensis Aurelia Campana Triumphalis Pinciana Asinaria Latina'.split(' ').map((n) => ['via-' + n.toLowerCase(), 'Via ' + n]))
const ACROSS = ['Via Aurelia', 'Via Campana', 'Via Triumphalis']
let made = null
const plan = () => (made ??= {
  forum: hull(FORUM),
  capitol: hull(['capitol', 'moneta', 'records', 'consentes']),
  cattle: hull(['southmarket', 'portunus', 'hercules', 'maxima']),
  courts: Object.entries(COURTS).map(([id, name]) => [lot(id), name]).filter(([q]) => q),
  own: FORUM.map(lot).filter(Boolean),
  herbs: ['spes', 'juno', 'janus'].map(lot).filter(Boolean),
  roads: PLAN.roads.flatMap((r) => { const name = Object.entries(ROADS).find(([k]) => r.key === k || r.key.startsWith(k + '-'))?.[1]; return name ? [{ name, pts: r.pts }] : [] }),
})
// Which side of the river: the Tiber runs down the list, and the far bank is west of it.
function across(x, z) {
  let best = null, least = Infinity
  for (let i = 0; i + 1 < river.length; i++) {
    const d = toLine(x, z, river[i], river[i + 1])
    if (d < least) (least = d), (best = i)
  }
  const [a, b] = river[best], [c, d] = river[best + 1]
  return ((c - a) * (z - b) - (d - b) * (x - a)) * Math.sign(river.at(-1)[1] - river[0][1]) > 0
}
export function quarter(x, z) {
  const m = plan()
  if (Math.hypot(x - island[0], z - island[1]) < 37) return 'Insula Tiberina'
  const court = m.courts.find(([q]) => inLot(q, x, z, 0)) || m.courts.find(([q]) => q.ways.some(([X, Z]) => Math.hypot(X - x, Z - z) < 9)) // (and just outside its gates)
  if (court) return court[1]
  // The kitchen gardens behind the Forum's south side, up to the walls of its buildings.
  if (within(x, z, -41, 52, 50, 104) && !m.own.some((q) => inLot(q, x, z, 3))) return 'Gardens'
  const forum = off(m.forum, x, z)
  if (forum <= 6) return 'Forum Romanum'
  if (Math.hypot(x + 96, z + 172) < 34) return 'Porta Fontinalis'
  if (within(x, z, -165, -68, 14, 168)) return 'Velabrum'
  if (off(m.capitol, x, z) <= 28) return 'Capitoline'
  if (m.herbs.some((q) => inLot(q, x, z, 1))) return 'Forum Holitorium'
  if (within(x, z, -269, -171, 61, 146)) return 'Salt Quay'
  if (within(x, z, -290, -215, 15, 61)) return 'Tiber bank'
  if (off(m.cattle, x, z) <= 40 && x < -75) return 'Forum Boarium'
  if (within(x, z, 165, 300, -95, -5)) return 'Carinae'
  if (within(x, z, 65, 302, -232, 90) && !(x > 140 && z > -60) && z < 45) return 'Subura'
  if (within(x, z, 302, 400, -260, -150)) return 'Subura'
  if (near(water, x, z, 25)) return 'Ripa Tiberis'
  const r = regionAt(x, z) || nearestRegion(x, z, 60)
  if (r?.name === 'Forum Romanum') return forum < 25 ? r.name : x > -20 ? 'Subura' : z < -150 ? 'Via Lata' : z < 14 ? 'Capitoline' : 'Velabrum'
  if (r?.name === 'Circus Flaminius' && z < -215) return 'Campus Martius'
  if (r) return r.name
  if (x < -781 && z < -550) return 'Vaticanus'
  if (x < -1019 && z < 294) return 'Janiculum'
  const far = across(x, z)
  let name = '', least = Infinity
  for (const o of m.roads) if (ACROSS.includes(o.name) === far) for (let i = 0; i + 1 < o.pts.length; i++) {
    const d = toLine(x, z, o.pts[i], o.pts[i + 1])
    if (d < least) (least = d), (name = o.name)
  }
  return name
}
function nearestRegion(x, z, most) {
  let best = null, least = most
  for (const r of regions) {
    if (across(x, z) !== (r.name === 'Trans Tiberim')) continue
    const d = off(r.outline, x, z)
    if (d < least) (least = d), (best = r)
  }
  return best
}
