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
import { PLAN } from '../city/city-plan.js'
import { deck } from '../landmarks/landmarks.js'
import { stepAt } from '../terrain/stairs.js'
import { elevation, servian, regionAt, gates, gateNames, gateLabels, SERVIAN_GATES } from './geography.js'
import { walkable, streets } from '../city/world.js'
import { CLASSES, HEIGHT } from '../city/streetplan.js'
export { CLASSES, HEIGHT }
const open = (x, z) => walkable(Math.round(x), Math.round(z))

// The sections (key, plate route, names, class) and their lines are in streetplan.js; world.js reroutes
// them round the landmarks (M2-W11) before the houses are placed along them.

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

// 20 Dec (Cameron: "turns in roads are janky"): each bend becomes a smooth curve. The centre line's fillet
// radius is the street's half-width, so the inner edge of the curve meets exactly where the two straight inner
// edges met (no new ground taken from the houses) and the outer edge rounds off inside the old corner.
export function fillet(pts, R) {
  if (pts.length < 3) return pts
  const out = [pts[0]]
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, pz] = pts[i - 1],
      [x, z] = pts[i],
      [qx, qz] = pts[i + 1]
    const l1 = Math.hypot(x - px, z - pz),
      l2 = Math.hypot(qx - x, qz - z)
    if (l1 < 0.01 || l2 < 0.01) {
      out.push(pts[i])
      continue
    }
    const ux = (x - px) / l1,
      uz = (z - pz) / l1,
      vx = (qx - x) / l2,
      vz = (qz - z) / l2
    const turn = Math.acos(Math.max(-1, Math.min(1, ux * vx + uz * vz)))
    if (turn < 0.06 || turn > 2.6) {
      out.push(pts[i])
      continue
    }
    const d = Math.min(R * Math.tan(turn / 2), 0.45 * l1, 0.45 * l2)
    const A = [x - ux * d, z - uz * d],
      B = [x + vx * d, z + vz * d]
    const steps = Math.max(2, Math.ceil(turn / 0.1))
    for (let s = 0; s <= steps; s++) {
      const t = s / steps,
        a = (1 - t) * (1 - t),
        b = 2 * (1 - t) * t,
        c = t * t
      out.push([a * A[0] + b * x + c * B[0], a * A[1] + b * z + c * B[1]])
    }
  }
  out.push(pts.at(-1))
  return out
}
const toSegs = (pts) => {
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
  return segs
}
export const viae = streets.map(({ key, route, name, english, cls, pts, extra }) => {
  const c = CLASSES[cls]
  // The paving draws the smoothed line (drawn); traffic, the map and lookups keep the planned one (segs).
  const drawn = toSegs(fillet(pts, c.carriage / 2 + c.kerb + c.side))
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
    route,
    name,
    english,
    cls,
    ...c,
    slabbed: c.urban || !!PLAN, // a raised footway of slabs on both sides (in the bigger city houses line the main roads outside the walls too)
    half: c.carriage / 2 + c.kerb + c.side,
    pts,
    segs,
    drawn,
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
// (22 Dec: and of a landmark's steps and floors, landmarks.js.)
export const lift = (x, z) => deck(x, z) || paved(x, z)
function paved(x, z) {
  // On a stair: up to the step that is drawn there.
  const step = stepAt(x, z)
  if (step !== null) return Math.max(0, step + 0.02 - elevation(x, z))
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return 0
  let h = 0
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (!v.slabbed) continue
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
    const side = (i % 2 ? -1 : 1) * (v.half - (v.slabbed ? 0.5 : 1.2))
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
// Round 3 (20 Dec, junctions): at a meeting of streets the wider one (then the one listed first) is laid on
// top; the other's roadway, kerbs and footways stop where they would run on to it (paving.js), so the two make
// one surface with no overlapping slabs.
export const rank = (v) => v.carriage * 1000 - viae.indexOf(v)
// The highest-ranked street other than `me` whose band (roadway + pad) covers (x, z), if it outranks `me`.
export function above(x, z, me, pad = 0) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return null
  const r0 = rank(me)
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (v === me || rank(v) < r0) continue
    const q = v.segs[list[n + 1]]
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (t < -pad || t > q.l + pad) continue
    if (Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx) <= v.carriage / 2 + v.kerb + pad) return v
  }
  return null
}
// Is any other street within reach of (x, z)? (paving lays short pieces there, so cuts follow the corner.)
export function nearOther(x, z, me, reach) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return false
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (v === me) continue
    const q = v.segs[list[n + 1]]
    const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
    if (Math.hypot(q.x + q.dx * t - x, q.z + q.dz * t - z) <= v.half + reach) return true
  }
  return false
}
// A stretch of street that runs along a higher-ranked one (the same line twice, or the first metres of a
// shallow fork) is not laid at all: the higher street is the one surface there. `q` is the piece's segment.
export function hidden(me, x, z, q) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return false
  const r0 = rank(me)
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (v === me || rank(v) < r0) continue
    const s = v.segs[list[n + 1]]
    const par = Math.abs(s.dx * q.dx + s.dz * q.dz)
    if (par < 0.85) continue
    const t = (x - s.x) * s.dx + (z - s.z) * s.dz
    if (t < 0 || t > s.l) continue
    const off = Math.abs((x - s.x) * -s.dz + (z - s.z) * s.dx)
    // Same line (near-parallel): hidden anywhere in its band; a fork: until it clears the roadway.
    if (off <= (par > 0.97 ? v.half + me.carriage / 2 : v.carriage / 2 + v.kerb)) return true
  }
  return false
}
// roadwayAt, but only counting streets that are laid at that spot (see hidden()).
export function laidRoadwayAt(x, z, skip) {
  const list = grid.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)))
  if (!list) return false
  for (let n = 0; n < list.length; n += 2) {
    const v = viae[list[n]]
    if (v === skip) continue
    const q = v.segs[list[n + 1]]
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (t < -0.5 || t > q.l + 0.5) continue
    if (Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx) > v.carriage / 2 + v.kerb) continue
    const tt = Math.max(0, Math.min(q.l, t))
    if (!hidden(v, q.x + q.dx * tt, q.z + q.dz * tt, q)) return true
  }
  return false
}
