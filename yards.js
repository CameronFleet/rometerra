// 22 Dec 2026: what fills the open ground between the houses, now that it is earth and not lawn: worn footpaths from
// door to door, garden plots behind low walls, sheds, stalls, handcarts, stacked timber, washing lines, wells, jars
// and weeds. Everything is low (under 2.4 m), so nothing needs to fade in front of Lucius.
// This file only decides what stands where, with no three.js; landscape.js draws each piece into the mesh its 120 m
// tile already has, so it costs no extra draw calls. Solid pieces block their cells, always leaving the street,
// every door, quest place, shrine and fighting ground clear, and never closing a way through (see `open` below).
import { SCALE, spots, plain } from './extent.js'
import { regionAt, near, water, elevation, even } from './geography.js'
import { PLAN, onSquare } from './city-plan.js'
import { objects, walkable, blockProp, freeLot, nearStreet, streetLines, zones, turf, nodes, gateSites, sites, seal, vacate, wasStall } from './world.js'
import { arena } from './boss-data.js'
import { clearings } from './clearings.js'
import { town, park } from './ground.js'
import { shrines } from './compita.js'
import { landmarkNear, approach } from './landmarks.js'
import { greatWay } from './great.js'
import { onTemple } from './kit-temples.js'
import { DENS } from './berners.js'
import { courses } from './courses.js'

const hash = (i, j, k = 0) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
// kind: [width across, depth, solid]
export const KINDS = {
  garden: [7.4, 5.6, 'walls'],
  shed: [3, 2.4, true],
  stall: [2.8, 1.8, true],
  cart: [2.4, 1.2, true],
  timber: [2.8, 1.3, true],
  line: [5.2, 0.5, true],
  well: [2, 2, true],
  jars: [1.8, 1.2, true],
  weeds: [3, 3, false],
  // What takes the place of a stall that has no street in front of it (below); all of them keep within its ground.
  bed: [2.8, 1.8, false],
  logs: [2.8, 1.8, true],
  tree: [1, 1, false],
}
// What a quarter leaves lying about (relative weights).
const MIX = {
  'Via Lata': { stall: 4, cart: 3, timber: 2, jars: 2, line: 2, garden: 2, shed: 2, well: 1, weeds: 3 },
  'Templum Pacis': { line: 4, jars: 3, stall: 2, cart: 2, timber: 1, shed: 1, well: 1, weeds: 1 },
  Aventinus: { garden: 5, line: 3, shed: 2, well: 1, jars: 1, weeds: 4, cart: 1, timber: 1 },
  'Trans Tiberim': { timber: 4, jars: 4, shed: 3, cart: 2, line: 2, garden: 2, well: 1, weeds: 3 },
  Caelimontium: { garden: 5, shed: 2, line: 2, well: 1, cart: 1, weeds: 4, jars: 1 },
  'Alta Semita': { garden: 3, well: 2, line: 2, shed: 2, stall: 1, cart: 2, timber: 2, weeds: 4 },
  Esquiliae: { shed: 3, timber: 3, garden: 3, cart: 2, jars: 2, line: 2, well: 1, weeds: 4 },
}
const COMMON = { garden: 3, shed: 2, stall: 2, cart: 2, timber: 2, line: 2, well: 1, jars: 2, weeds: 4 }

const houses = objects.filter((o) => o.shop || o.kind === 'house')
const keep = [
  ...clearings.map(([x, z, r]) => [x, z, r + 4]),
  ...shrines.flatMap((s) => [[s.x, s.z, 6], [s.at.x, s.at.z, 6]]),
  ...zones.map((z) => [z.x, z.z, 24]),
  ...turf.map((e) => [e.x, e.z, 11]),
  ...nodes.map((n) => [n.x, n.z, 7]),
  [arena.x, arena.z, 26], // Cacus
  ...gateSites.map((g) => [g.x, g.z, 20]),
  ...Object.values(sites).map((s) => [s.x, s.z, 7]),
  ...DENS.map((h) => [h.x, h.z, h.r + 2]),
  ...Object.values(courses).flatMap((c) => [c.start, ...(c.gates || [])].filter(Boolean).map((g) => [g.x, g.z, 9])),
]
if (PLAN) keep.push([-436, 268, 7]) // the litters' stand across the Tiber (litters.js STANDS; their bearers need three metres round it)
keep.push(...spots([[569, 673, 7], [666, 192, 7]])) // nooks a wall here would shut off (tests/yards.test.js)
const CELL = 40,
  bins = new Map()
const at = (i, j) => (i + 2000) * 5000 + j + 2000 // two whole numbers as one key
const bin = (x, z) => at(Math.floor(x / CELL), Math.floor(z / CELL))
const put = (map, key, v) => (map.has(key) ? map.get(key).push(v) : map.set(key, [v]))
for (const k of keep) {
  const n = Math.ceil((k[2] + 5) / CELL)
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) put(bins, bin(k[0] + i * CELL, k[1] + j * CELL), k)
}
const kept = (x, z, r) => (bins.get(bin(x, z)) || []).some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r)
const homeBins = new Map()
for (const o of houses) put(homeBins, bin(o.x, o.z), o)
function around(x, z) {
  const out = []
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...(homeBins.get(bin(x + i * CELL, z + j * CELL)) || []))
  return out
}
// Every cell under the piece and a full 1.5 m round it is open now, so whoever walks here can always pass.
function open(x, z, w, d, yaw, margin = 1.5) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  for (let u = -w / 2 - margin; u <= w / 2 + margin + 0.01; u += 0.9)
    for (let v = -d / 2 - margin; v <= d / 2 + margin + 0.01; v += 0.9) {
      const i = Math.round(x + u * c + v * s),
        j = Math.round(z - u * s + v * c)
      if (!walkable(i, j) || trodden.has(at(i, j))) return false
    }
  return true
}
function flat(x, z, most) {
  const h = elevation(x, z)
  return Math.abs(elevation(x + 3, z) - h) < most && Math.abs(elevation(x, z + 3) - h) < most && Math.abs(elevation(x - 3, z) - h) < most && Math.abs(elevation(x, z - 3) - h) < most
}
function choose(mix, r) {
  const list = Object.entries(mix)
  let t = r * list.reduce((a, [, n]) => a + n, 0)
  for (const [k, n] of list) if ((t -= n) < 0) return k
  return list[0][0]
}
// Footpaths: from each house's door side to the nearest street, and between neighbours whose way is clear.
export const paths = []
const door = (o) => {
  const l = o.depth / 2 + 3.4
  return [o.x + Math.sin(o.yaw || 0) * l, o.z + Math.cos(o.yaw || 0) * l]
}
function clearWay(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  for (let t = 1; t <= l - 1; t += 0.8) {
    const x = a[0] + ((b[0] - a[0]) * t) / l,
      z = a[1] + ((b[1] - a[1]) * t) / l
    if (!walkable(Math.round(x), Math.round(z)) || wasStall(Math.round(x), Math.round(z)) || near(water, x, z, 19) || (PLAN && !even(x, z, 2, 2, 0.6))) return false
  }
  return true
}
const centre = (x, z) => Math.abs(plain(x)) < 121 && plain(z) > -164 && plain(z) < 209
const inTown = (x, z) => !centre(x, z) && town(x, z)
for (const o of houses) {
  const a = door(o)
  if (!inTown(...a)) continue
  const p = streetLines.nearestPoint(a[0], a[1], 34)
  if (p && p.d > 3.5 && clearWay(a, [p.x, p.z])) paths.push([a, [p.x, p.z], 1.7])
  // The two nearest neighbours, each pair once.
  const by = []
  for (const q of around(o.x, o.z)) {
    if (q === o || !(q.x > o.x || (q.x === o.x && q.z > o.z)) || q.x - o.x >= 52 || Math.abs(q.z - o.z) >= 52) continue
    const d = Math.hypot(q.x - o.x, q.z - o.z)
    if (d < 52) by.push([d, q])
  }
  by
    .sort((m, n) => m[0] - n[0])
    .slice(0, 3)
    .forEach(([, q]) => {
      const b = door(q)
      if (!inTown(...b)) return
      if (clearWay(a, b) && !nearStreet((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1)) paths.push([a, b, 1.25])
    })
}

const trodden = new Set()
for (const [a, b] of paths) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))
  for (let t = 0; t <= n; t++) trodden.add(at(Math.round(a[0] + ((b[0] - a[0]) * t) / n), Math.round(a[1] + ((b[1] - a[1]) * t) / n)))
}
export const yards = []
const STEP = 8
const placed = new Map(),
  none = []
for (let i = Math.ceil((-960 * SCALE) / STEP); i <= (1290 * SCALE) / STEP; i++)
  for (let j = Math.ceil((-1060 * SCALE) / STEP); j <= (960 * SCALE) / STEP; j++) {
    const x = Math.round((i + (hash(i, j, 1) - 0.5) * 0.7) * STEP * 10) / 10,
      z = Math.round((j + (hash(i, j, 2) - 0.5) * 0.7) * STEP * 10) / 10
    if (centre(x, z) || onSquare(x, z, 3)) continue // the paved centre
    const region = regionAt(x, z)?.name
    if (!region || !town(x, z, region)) continue
    if (hash(i, j, 3) > 0.95) continue // (more than `thick` ever is, below)
    // Thick near the houses, thin where there are none.
    const by = around(x, z)
    let d = 99,
      home = null
    for (const o of by) {
      const far = Math.max(o.width, o.depth) / 2
      if (Math.abs(o.x - x) - far >= d || Math.abs(o.z - z) - far >= d) continue
      const q = Math.hypot(o.x - x, o.z - z) - far
      if (q < d) (d = q), (home = o)
    }
    const p = streetLines.nearestPoint(x, z, 40),
      way = p ? p.d : 99
    const thick = Math.max(d < 9 ? 0.85 : d < 20 ? 0.68 : d < 36 ? 0.55 : 0.45, way < 14 ? 0.95 : way < 26 ? 0.75 : way < 40 ? 0.45 : 0)
    if (hash(i, j, 3) > thick) continue
    if (park(x, z) > 0.4 || near(water, x, z, 22) || !flat(x, z, 0.75)) continue
    let kind = choose(MIX[region] || COMMON, hash(i, j, 4))
    // Stalls and carts want a street to face; washing wants a house.
    if (way < 13 && hash(i, j, 7) < 0.4) kind = 'stall'
    if (kind === 'stall' && way > 16) kind = 'garden'
    if (kind === 'line' && d > 14) kind = 'weeds'
    const yaw = kind === 'stall' && p ? Math.atan2(p.x - x, p.z - z) : home ? (home.yaw || 0) + (hash(i, j, 5) < 0.5 ? 0 : Math.PI / 2) : hash(i, j, 5) * Math.PI
    if (!flat(x, z, kind === 'garden' || kind === 'shed' ? 0.4 : 0.6)) kind = 'weeds' // on a slope, only what grows
    let [w, l, solid] = KINDS[kind]
    const r = Math.hypot(w, l) / 2
    if (nearStreet(x, z, r + 1.2) || kept(x, z, r) || !open(x, z, w, l, yaw, solid ? 1.5 : 0.2)) continue
    const key = [Math.floor(x / 12), Math.floor(z / 12)]
    let clash = false
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of placed.get(at(key[0] + a, key[1] + b)) || none) if (Math.hypot(q.x - x, q.z - z) < q.r + r + (solid && q.solid ? 1.6 : 0.3)) clash = true
    if (clash || !freeLot(x, z, w, l, 1.5, yaw)) continue // the lot check last: it is the slow one
    const y = { kind, x, z, yaw, w, d: l, r, solid: !!solid, seed: hash(i, j, 6), way, home: d }
    put(placed, at(...key), y)
    // One on a landmark's plot, or in front of its door, is left out but keeps its place, so no other piece moves.
    if (!landmarkNear(x, z, r + 1.5) && !approach(x, z, r) && !greatWay(x, z, r) && !onTemple(x, z, Math.min(w, l) / 2)) yards.push(y)
  }
// A stall wants buyers: it stays where it stands at a street's edge and by houses. Elsewhere, near a house, a kitchen bed or a
// woodpile stands in its place, or a fruit tree; further off a tree, weeds or nothing. The woodpile is solid where the stall
// was; the others open that ground again. On the first map every stall stays. (Chosen last, so that no other piece moves: each still kept the place of a stall.)
const STREET = 5, HOUSE = 16
export const emptied = [] // where nothing stands now (no tree of landscape.js comes back there either)
function instead(y) {
  const r = hash(Math.round(y.x * 10), Math.round(y.z * 10), 40)
  if (y.home < HOUSE) return r < 0.36 ? 'bed' : r < 0.6 ? 'logs' : r < 0.72 ? 'tree' : null
  return r < 0.35 ? 'tree' : r < 0.6 ? 'weeds' : null
}
for (let i = yards.length - 1; i >= 0; i--) {
  const y = yards[i], { way, home } = y
  if (PLAN && y.kind === 'stall' && (way > STREET || home >= HOUSE)) {
    const kind = instead(y), c = Math.cos(y.yaw), s = Math.sin(y.yaw)
    // (the cells blockProp would have closed for it)
    if (kind !== 'logs') for (let u = -1.15; u <= 1.151; u += 0.25) for (let v = -0.65; v <= 0.651; v += 0.25) vacate(Math.round(y.x + u * c + v * s), Math.round(y.z - u * s + v * c))
    if (!kind) emptied.push(...yards.splice(i, 1))
    else Object.assign(y, { kind, w: KINDS[kind][0], d: KINDS[kind][1], solid: KINDS[kind][2], instead: true })
  }
  delete y.way
  delete y.home
}
export const yardCells = new Set() // cells these pieces block
const block = (...a) => blockProp(...a).forEach(([i, j]) => yardCells.add(i + ',' + j))
// Block them, all chosen first. A garden's walls are solid on three sides; its beds can be walked on.
for (const y of yards) {
  if (!y.solid) continue
  if (y.kind !== 'garden') block(y.x, y.z, y.w - 0.5, Math.max(0.3, y.d - 0.5), y.yaw)
  else
    for (const [u, v, w, d] of [[0, -y.d / 2, y.w, 0.3], [-y.w / 2, 0, 0.3, y.d], [y.w / 2, 0, 0.3, y.d]]) {
      const c = Math.cos(y.yaw),
        s = Math.sin(y.yaw)
      block(y.x + u * c + v * s, y.z - u * s + v * c, w, d, y.yaw)
    }
}
for (const [i, j] of seal()) yardCells.add(i + ',' + j)
// And a trodden way from each well, shed and garden gate to the street.
for (const y of yards) {
  if (!['well', 'shed', 'garden'].includes(y.kind)) continue
  const f = y.d / 2 + 0.6,
    a = [y.x + Math.sin(y.yaw) * f, y.z + Math.cos(y.yaw) * f],
    p = streetLines.nearestPoint(a[0], a[1], 34)
  if (p && p.d > 5 && clearWay(a, [p.x, p.z])) paths.push([a, [p.x, p.z], 1.1])
}

// What stands where is settled: the lists that found the places for it go. (yardCells is for landscape.js's trees.)
for (const list of [trodden, placed, bins, homeBins]) list.clear()

export { drawYard, drawPath } from './yards-draw.js'
