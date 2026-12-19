// Round 14: the named streets and roads of Rome, January 49 BC.
// Pure data and geometry (no three.js), shared by the paving (paving.js), the
// traffic (traffic.js), the city map and the HUD. Sources: docs/ROADS.md and
// docs/ROADS-RESEARCH-raw.md.
//
// The game's layout follows the imperial marble-plan style reference, so each
// named section is laid along one of the printed routes in geography.js (by
// metres along it) or, for two short streets the plate does not print, along
// open ground we checked is walkable. Where the plate's name is later than
// 49 BC the label uses the Republican name and the note says so.
import { roadNames, roads, servian, regionAt, gates, gateNames, gateLabels, SERVIAN_GATES } from './geography.js'
import { walkable } from './world.js'
const open = (x, z) => walkable(Math.round(x), Math.round(z))

// Widths in metres. carriage = the paved roadway (silex), side = raised
// footway (crepido) in town or a gravel verge (glarea) in the country,
// kerb = the kerbstones (margines) between them.
export const CLASSES = {
  artery: { carriage: 6.4, side: 2.3, kerb: 0.35, urban: true }, // main streets: Via Sacra, Via Lata, Argiletum...
  street: { carriage: 4.6, side: 1.5, kerb: 0.3, urban: true }, // ordinary vici and clivi
  lane: { carriage: 3, side: 0.9, kerb: 0.25, urban: true }, // narrow semitae and back lanes
  via: { carriage: 4.4, side: 2.8, kerb: 0.4, urban: false }, // consular roads beyond the built city
}
// Heights (m) of the paving above the ground. People and props standing on a
// footway are lifted by `lift()` so their feet are on the slabs.
export const HEIGHT = { crown: 0.05, kerb: 0.17, side: 0.14 }

// [key, route on the plate | points, from m, to m, Latin name, English, class, kind, fact id]
// `null` names mean the stretch is paved but has no name we can source.
const SPEC = [
  ['via-sacra', 'Via Sacra', 0, Infinity, 'Sacra Via', 'the Sacred Way', 'artery'],
  ['via-flaminia-urbs', 'Via Flaminia / Lata', 140, Infinity, 'Via Flaminia', 'across the Campus Martius (later “Via Lata”)', 'artery'],
  ['via-flaminia', 'Via Flaminia / Lata', 0, 140, 'Via Flaminia', 'the Flaminian Way, to Ariminum', 'via'],
  ['argiletum', 'Argiletum', 0, Infinity, 'Argiletum', 'from the Subura into the Forum', 'artery'],
  ['vicus-tuscus', 'Vicus Tuscus', 0, Infinity, 'Vicus Tuscus', 'the Etruscan Street', 'artery'],
  ['vicus-iugarius', 'Vicus Iugarius', 0, Infinity, 'Vicus Iugarius', 'the street of Juno Juga', 'street'],
  ['subura', 'Subura', 0, 140, 'Subura', 'the street through the Subura', 'artery'],
  ['clivus-suburanus', 'Subura', 140, Infinity, 'Clivus Suburanus', 'the Subura slope, to the Esquiline gate', 'street'],
  ['alta-semita', 'Nomentana', 30, 690, 'Alta Semita', 'the High Path along the Quirinal', 'street'],
  ['via-nomentana', 'Nomentana', 690, Infinity, 'Via Nomentana', 'the road to Nomentum', 'via'],
  ['via-nomentana-in', 'Nomentana', 0, 30, null, null, 'street'],
  ['via-salaria', 'Salaria', 0, Infinity, 'Via Salaria', 'the Salt Road', 'via'],
  ['vicus-longus', 'Vicus Longus', 0, 702, 'Vicus Longus', 'the Long Street', 'street'],
  ['vicus-longus-out', 'Vicus Longus', 702, Infinity, null, null, 'via'],
  ['vicus-patricius', 'Vicus Patricius', 0, Infinity, 'Vicus Patricius', 'the Patricians’ Street', 'street'],
  ['via-tiburtina-in', 'Tiburtina', 0, 326, null, null, 'street'],
  ['via-tiburtina', 'Tiburtina', 326, Infinity, 'Via Tiburtina', 'the road to Tibur', 'via'],
  ['via-praenestina', 'Praenestina', 0, Infinity, 'Via Praenestina', 'the road to Praeneste', 'via'],
  ['via-praenestina-2', 'Praenestina vetus', 0, Infinity, 'Via Praenestina', 'the road to Praeneste', 'via'],
  ['via-labicana-in', 'Labicana', 0, 380, null, null, 'street'],
  ['via-labicana', 'Labicana', 380, Infinity, 'Via Labicana', 'the road to Labici', 'via'],
  ['via-appia-in', 'Appia', 0, 90, 'Via Appia', 'the Appian Way', 'artery'],
  ['via-appia', 'Appia', 90, Infinity, 'Via Appia', 'the Appian Way, queen of roads', 'via'],
  ['via-latina', 'Latina', 0, Infinity, 'Via Latina', 'the Latin Way', 'via'],
  ['via-ardeatina', 'Ardeatina', 0, Infinity, 'Via Ardeatina', 'the road to Ardea', 'via'],
  ['via-ostiensis', 'Ostiensis', 0, Infinity, 'Via Ostiensis', 'the road to Ostia', 'via'],
  ['via-aurelia', 'Aurelia', 0, Infinity, 'Via Aurelia', 'the Aurelian Way, up the coast', 'via'],
  ['via-aurelia-2', 'Aurelia vetus', 0, Infinity, 'Via Aurelia', 'the Aurelian Way, up the coast', 'via'],
  ['via-campana', 'Portuensis', 0, Infinity, 'Via Campana', 'the salt-flats road (later Via Portuensis)', 'via'],
  ['via-triumphalis', 'Triumphalis', 0, Infinity, null, null, 'via'],
  ['via-pinciana', 'Pinciana', 0, Infinity, null, null, 'via'],
  ['via-aurelia-nova', 'Aurelia nova', 0, Infinity, null, null, 'via'],
  ['via-asinaria', 'Asinaria', 0, Infinity, null, null, 'via'],
  ['clivus-scauri', 'Clivus Scauri', 0, 369, 'Clivus Scauri', 'the Scaurus slope, up the Caelian', 'street'],
  ['clivus-scauri-out', 'Clivus Scauri', 369, Infinity, null, null, 'via'],
  ['vicus-capitis-africae', 'Vicus Capitis Africae', 0, Infinity, null, null, 'lane'],
  ['vicus-pallacinae', 'Vicus Pallacinae', 0, Infinity, 'Vicus Pallacinae', 'the Pallacina street', 'street'],
  ['vicus-tiberinus', 'Vicus Tiberinus', 0, Infinity, null, null, 'street'],
  ['vicus-trans-tiberim', 'Vicus Trans Tiberim', 0, Infinity, null, null, 'lane'],
  ['vicus-portae', 'Vicus Portae', 0, Infinity, null, null, 'street'],
  ['clivus-publicius', 'Clivus Publicius', 0, Infinity, 'Clivus Publicius', 'the Publician slope, up the Aventine', 'street'],
  // Not printed on the plate: laid on open ground (tests/viae.test.js checks it is walkable).
  ['clivus-capitolinus', [[-46, -36], [-62, -36], [-80, -30], [-100, -26], [-112, -22]], 0, Infinity, 'Clivus Capitolinus', 'the Capitol slope', 'street'],
  ['via-nova', [[70, 40], [40, 52], [10, 58], [-20, 66], [-50, 76]], 0, Infinity, 'Nova Via', 'the New Street under the Palatine', 'lane'],
]

// One short sourced fact per named street, shown the first time Lucius walks
// it. Each ends with the source's short title; full references in docs/ROADS.md.
export const FACTS = {
  'via-sacra': ['Rome’s oldest and most famous street, running from the top of the Velia down to the Forum and the Regia. Romans said “Sacra via”, in that order.', 'Platner & Ashby, Sacra Via'],
  'via-flaminia-urbs': ['Built by the censor Gaius Flaminius in 220 BC and run dead straight across the Campus Martius to the Mulvian bridge. Its town stretch was only called “Via Lata” from the 4th century AD.', 'Platner & Ashby, Via Flaminia'],
  'via-flaminia': ['The Flaminian Way runs about 200 miles north to Ariminum on the Adriatic, the town Caesar has just seized after crossing into Italy.', 'Wikipedia, Via Flaminia'],
  argiletum: ['The trade street from the Subura into the Forum, entering between the Curia and the Basilica Aemilia. The Cloaca Maxima gathers the hills’ water beneath it.', 'Platner & Ashby, Argiletum; Cloaca Maxima'],
  'vicus-tuscus': ['The Etruscan Street runs from the Forum past the temple of Castor, along the Palatine to the cattle market and the Circus Maximus. It is a busy street of shops.', 'Platner & Ashby, Vicus Tuscus'],
  'vicus-iugarius': ['This street leaves the Forum between the Basilica Iulia’s site and the temple of Castor for the Porta Carmentalis. Festus ties its name to an altar of Juno Juga. Before Augustus its line lay a little further south-east.', 'Platner & Ashby, Vicus Jugarius'],
  subura: ['The crowded valley between the Viminal and the Esquiline. The Argiletum links it to the Forum, and the Clivus Suburanus climbs out of it.', 'Platner & Ashby, Subura'],
  'clivus-suburanus': ['The slope from the Subura up between the Oppius and Cispius to the Porta Esquilina, where the roads to Tibur, Praeneste and Labici begin. The name itself is first found in Martial.', 'Platner & Ashby, Clivi'],
  'alta-semita': ['The High Path follows the Quirinal ridge to the Porta Collina. A semita is a narrow way, “half an iter”, as Varro puts it. The name itself is known from later lists.', 'Platner & Ashby, Alta Semita; Varro, LL 5.35'],
  'via-nomentana': ['This road splits from the Salaria just outside the Porta Collina. It was once the Via Ficulensis, the road to Ficulea.', 'Platner & Ashby, Via Nomentana'],
  'via-salaria': ['The Salt Road is one of Rome’s oldest, the Sabines’ track for salt from the Tiber mouth. It leaves by the Porta Collina.', 'Platner & Ashby, Via Salaria'],
  'vicus-longus': ['The Long Street runs up the valley between the Quirinal and the Viminal. Livy first mentions it for the year 296 BC.', 'Platner & Ashby, Vici'],
  'vicus-patricius': ['This street branches off the Subura and runs between the Cispius and the Viminal towards the Porta Viminalis. The name is only attested in imperial sources.', 'Platner & Ashby, Vici'],
  'via-tiburtina': ['The road to Tibur probably leaves by the Porta Esquilina. It is tentatively dated to about 307 BC.', 'Platner & Ashby, Via Tiburtina; Wikipedia, Via Tiburtina'],
  'via-praenestina': ['This road leaves the Porta Esquilina for Praeneste. Livy still calls its first stretch the Via Gabina, the road to Gabii.', 'Platner & Ashby, Via Praenestina'],
  'via-labicana': ['The road to Labici also leaves by the Porta Esquilina, according to Strabo.', 'Platner & Ashby, Via Labicana'],
  'via-appia-in': ['Appius Claudius built this road to Capua in 312 BC. It was only gravel at first, and its first mile was paved with lava as late as 189 BC.', 'Platner & Ashby, Via Appia; Livy 38.28'],
  'via-appia': ['The Appian Way leaves by the Porta Capena. Lava paving reached Bovillae in 293 BC, and a milestone from about 250 BC still survives.', 'Platner & Ashby, Via Appia'],
  'via-latina': ['The Latin Way branches off the Appia just outside the Porta Capena. It may be even older than the Appia.', 'Platner & Ashby, Via Latina'],
  'via-ardeatina': ['The road to Ardea, 24 miles away, leaves by the Porta Naevia.', 'Platner & Ashby, Via Ardeatina'],
  'via-ostiensis': ['The road to Ostia and the sea leaves by the Porta Trigemina, under the Aventine.', 'Platner & Ashby, Via Ostiensis'],
  'via-aurelia': ['Probably laid out by the censor C. Aurelius Cotta about 241 BC. It crosses the Tiber and climbs the Janiculum towards the Etruscan coast.', 'Platner & Ashby, Via Aurelia'],
  'via-campana': ['This road runs down the right bank to the salt beds at the river mouth and is “probably of very early origin”. Its first stretch later became the Via Portuensis to Claudius’s harbour.', 'Platner & Ashby, Via Campana'],
  'clivus-scauri': ['A slope up the Caelian. The name only appears in late sources but is probably ancient.', 'Platner & Ashby, Clivus Scauri'],
  'vicus-pallacinae': ['Cicero, speaking in 80 BC, mentions the Pallacinae baths and a murder “in vico Pallacinae”.', 'Cicero, Pro Roscio Amerino 18'],
  'clivus-publicius': ['The aediles L. and M. Publicius Malleolus built and paved this slope up the Aventine about 238 BC.', 'Platner & Ashby, Clivi; Varro, LL 5.158'],
  'clivus-capitolinus': ['The main climb from the Forum to the Capitol. It was made fit for carts in the days of the kings and paved by the censors in 174 BC.', 'Platner & Ashby, Clivus Capitolinus'],
  'via-nova': ['A very old street off the Sacra Via, running along the Palatine’s north slope above the temple of Vesta. Inside the walls only the Sacra and Nova were called “via”.', 'Platner & Ashby, Nova Via'],
}
// The Servian gate each consular road left by in 49 BC (the plate's gates are Aurelian, AD 271-275).
export const SERVIAN_GATE = {
  'via-flaminia': 'Porta Fontinalis',
  'via-nomentana': 'Porta Collina',
  'via-salaria': 'Porta Collina',
  'via-tiburtina': 'Porta Esquilina',
  'via-praenestina': 'Porta Esquilina',
  'via-praenestina-2': 'Porta Esquilina',
  'via-labicana': 'Porta Esquilina',
  'via-appia': 'Porta Capena',
  'via-latina': 'Porta Capena',
  'via-ardeatina': 'Porta Naevia',
  'via-ostiensis': 'Porta Trigemina',
  'via-aurelia': 'Porta Flumentana',
  'via-aurelia-2': 'Porta Flumentana',
  'via-campana': 'Porta Flumentana',
}

function slice(pts, from, to) {
  const out = []
  let s = 0
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [X, Z] = pts[i],
      l = Math.hypot(X - x, Z - z)
    const a = Math.max(from, s),
      b = Math.min(to, s + l)
    if (b > a) {
      const p = (t) => [x + ((X - x) * (t - s)) / l, z + ((Z - z) * (t - s)) / l]
      if (!out.length) out.push(p(a))
      out.push(p(b))
    }
    s += l
  }
  return out
}
export const viae = SPEC.map(([key, route, from, to, name, english, cls, extra]) => {
  const source = typeof route === 'string' ? roads[roadNames.indexOf(route)] : route
  if (!source) throw new Error('unknown route ' + route)
  const pts = slice(source, from, to)
  const c = CLASSES[cls]
  const segs = []
  let len = 0
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [X, Z] = pts[i],
      l = Math.hypot(X - x, Z - z)
    if (l < 0.01) continue
    segs.push({ x, z, X, Z, l, s: len, dx: (X - x) / l, dz: (Z - z) / l })
    len += l
  }
  return {
    key,
    route: typeof route === 'string' ? route : null,
    name,
    english,
    cls,
    ...c,
    half: c.carriage / 2 + c.kerb + c.side,
    pts,
    segs,
    len,
    ...extra,
  }
})
export const named = viae.filter((v) => v.name)
export const byKey = Object.fromEntries(viae.map((v) => [v.key, v]))

// Spatial hash of every segment (16 m cells) for point queries.
const CELL = 16
const grid = new Map()
const cellKey = (i, j) => i * 65536 + j
viae.forEach((v, vi) =>
  v.segs.forEach((q, si) => {
    const r = v.half + 1
    for (let i = Math.floor((Math.min(q.x, q.X) - r) / CELL); i <= Math.floor((Math.max(q.x, q.X) + r) / CELL); i++)
      for (let j = Math.floor((Math.min(q.z, q.Z) - r) / CELL); j <= Math.floor((Math.max(q.z, q.Z) + r) / CELL); j++) {
        const k = cellKey(i, j)
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(vi, si)
      }
  }),
)
// Where (x, z) sits relative to the nearest street: the section, metres along
// it, signed lateral offset (positive = left of travel), or null off-road.
export function locate(x, z, margin = 0) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return null
  let best = null
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]],
      q = v.segs[list[n + 1]]
    const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
    const px = q.x + t * q.dx,
      pz = q.z + t * q.dz
    const d = Math.hypot(x - px, z - pz)
    if (d > v.half + margin) continue
    // Prefer the wider street where two meet.
    const score = d - v.half * 0.5
    if (!best || score < best.score)
      best = { via: v, s: q.s + t, lateral: (x - q.x) * -q.dz + (z - q.z) * q.dx, d, score }
  }
  return best
}
// The named street at a point (the paved width plus a step), or null.
export function viaAt(x, z) {
  const hit = locate(x, z, 0.5)
  return hit && hit.via.name ? hit.via : null
}
// Height of the paving surface at a point: footways in town are raised.
export function lift(x, z) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return 0
  let h = 0
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (!v.urban) continue
    const q = v.segs[list[n + 1]]
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (t < 0 || t > q.l) continue
    const d = Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx)
    if (d <= v.carriage / 2) return 0 // on a roadway: the carriage wins at crossings
    if (d <= v.half) h = HEIGHT.side
  }
  return h
}
// Point and heading `s` metres along a section.
export function along(v, s) {
  s = Math.max(0, Math.min(v.len, s))
  for (const q of v.segs)
    if (s <= q.s + q.l || q === v.segs.at(-1)) {
      const t = s - q.s
      return { x: q.x + q.dx * t, z: q.z + q.dz * t, dx: q.dx, dz: q.dz }
    }
  return { x: v.pts[0][0], z: v.pts[0][1], dx: 1, dz: 0 }
}
export const insideServian = (x, z) => {
  let c = false
  for (let i = 0, j = servian.length - 1; i < servian.length; j = i++) {
    const [a, b] = servian[i],
      [cc, d] = servian[j]
    if (b > z !== d > z && x < ((cc - a) * (z - b)) / (d - b) + a) c = !c
  }
  return c
}
export const urbanAt = (x, z) => !!regionAt(x, z)

// Milestones (miliaria): one beside each consular road just outside the
// city gate it leaves by, on the verge, numbered I (the first Roman mile).
export const milestones = []
for (const v of viae) {
  if (v.cls !== 'via' || !v.name) continue
  // Where the road passes its city gate (the plate's gates).
  let best = null
  for (let s = 0; s <= v.len; s += 4) {
    const p = along(v, s)
    for (const [gi, [gx, gz]] of gates.entries()) {
      const d = Math.hypot(p.x - gx, p.z - gz)
      if (d < 30 && (!best || d < best.d)) best = { d, gi, s }
    }
  }
  if (!best) continue
  // Count outward: the way that leads further from the Forum.
  const a = along(v, best.s - 10),
    b = along(v, best.s + 10)
  const dir = Math.hypot(b.x, b.z) > Math.hypot(a.x, a.z) ? 1 : -1
  const s = best.s + dir * 34
  if (s < 0 || s > v.len) continue
  const p = along(v, s)
  const side = v.carriage / 2 + v.kerb + 1.4
  if (!open(p.x - p.dz * side, p.z + p.dx * side)) continue
  milestones.push({
    via: v.key,
    name: v.name,
    // The arch it stands beyond, and the Servian gate its miles were counted from.
    arch: gateLabels[best.gi],
    gate: SERVIAN_GATES[gateNames[best.gi]][0],
    servian: SERVIAN_GATE[v.key] || null,
    x: p.x - p.dz * side,
    z: p.z + p.dx * side,
    yaw: Math.atan2(p.dx, p.dz),
  })
}
// Stepping stones (as at Pompeii) across a few town streets, mid-block.
// (Pompeii's are there because its streets carried water and had few sewers;
// so only the crowded, wet valley streets get them, not the Sacra Via.)
export const crossings = [
  ['subura', 0.5],
  ['vicus-longus', 0.3],
  ['alta-semita', 0.4],
  ['clivus-suburanus', 0.45],
  ['vicus-longus', 0.7],
].map(([key, f]) => {
  const v = byKey[key]
  const p = along(v, v.len * f)
  return { via: key, ...p, width: v.carriage }
}).filter((c) => open(c.x, c.z))
// Street-name boards at both ends of each named town section and every
// ~140 m between, on the footway edge (a game convenience: Rome had no
// street signs).
export const boards = []
for (const v of named) {
  if (!v.urban && v.cls !== 'via') continue
  const n = Math.max(1, Math.round(v.len / 140))
  for (let i = 0; i <= n; i++) {
    const s = Math.min(v.len - 6, Math.max(6, (v.len * i) / n))
    const p = along(v, s)
    const side = (i % 2 ? -1 : 1) * (v.half - (v.urban ? 0.5 : 1.2))
    if (!open(p.x - p.dz * side, p.z + p.dx * side)) continue
    boards.push({ via: v.key, name: v.name, x: p.x - p.dz * side, z: p.z + p.dx * side, yaw: Math.atan2(p.dx, p.dz), side: Math.sign(side) })
  }
}

// The fact for a section: its own, or that of the first stretch with the same name
// (the plate prints Via Aurelia and Via Praenestina twice).
export function factKey(v) {
  if (!v?.name) return null
  if (FACTS[v.key]) return v.key
  return named.find((o) => o.name === v.name && FACTS[o.key])?.key || null
}
// Is (x, z) on the roadway of a section other than `skip`? (Kerbs and
// footways stop where another street's roadway crosses.)
export function roadwayAt(x, z, skip) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return false
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (v === skip) continue
    const q = v.segs[list[n + 1]]
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (t < -0.5 || t > q.l + 0.5) continue
    if (Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx) <= v.carriage / 2 + v.kerb) return true
  }
  return false
}
