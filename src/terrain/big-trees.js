// The big umbrella pines and the cypresses of the bigger city, beside what its makers plant (plants.js): rows of pines along the
// great roads outside the centre, groups of them on the crests of the hills and by the Tiber, cypresses by tombs, temples and
// garden walls, and in open groves some of the small pines grown big. All worked out from the game's own streets, lots, doors,
// stairs, places and heights, always with the same result. hill-view.js asks for it once, before it draws what grows.
import { PLAN, onSquare } from '../city/city-plan.js'
import { bounds, elevation, near, water, onBridge, onFlags, hills, gates, aqueducts, segments } from '../map/geography.js'
import { streetLines, freeLot, shops, sites, walkable, wasStall, zones, opens } from '../city/world.js'
import { toLocal, insidePoly } from '../city/streetplan.js'
import { byKey, along, milestones, boards } from '../map/viae.js'
import { nearStair } from './stairs.js'
import { walls, byWall } from './retaining.js'
import { greatNear, greatWay, spots } from '../landmarks/great.js'
import { yards, paths } from '../buildings/yards.js'
import { onTomb } from '../buildings/kit-tombs.js'
import { courses } from '../player/courses.js'
import { clearings } from '../city/clearings.js'
import { hides, roll } from '../buildings/hill-kit.js'
import { padAt } from '../map/junctions.js'
import { planted, plant } from './plants.js'
// What is planted. Take a word out and that kind stays away; an empty list, and the city is as it was before.
export const takes = ['road', 'crest', 'river', 'hill', 'centre', 'grove', 'tomb', 'temple', 'garden', 'yard', 'fronts']
// Under its crown, its top, how wide it reaches (metres; gallery/plan/horti.js of the models).
const SHAPE = { pineA: [10, 13.4, 5], pineB: [8.8, 11.8, 4.9], cypressA: [0.6, 10, 1.1], cypressB: [0.6, 7.6, 1], cypressSlim: [0.6, 6.2, 0.6] }
// Lots of gardens still to come: nothing of ours on them or within EDGE of them.
export const RESERVED = ['sallust', 'hortipompey', 'lucullus', 'agrippina', 'domitia', 'maecenas', 'pallas', 'westvilla', 'westgardens']
export const EDGE = 4
// Plots of the small gardens still to come: middle, turn, width, depth.
export const PLOTS = [
  ...[[-408, -770, 1.023], [1173, 58, 0.2509], [-322, -948, -1.274], [1094, 316, -0.2458], [1052, 410, 2.8966], [-270, -818, -1.212], [915, -1160, -2.5028], [1500, -479, -2.7331], [-210, 1159, -1.9322], [-765, 772, 0.6396]].map((q) => [...q, 11, 8.5]),
  ...[[-192, -776, 0.0839], [837, -1100, -2.5028], [846, 1036, 2.6538]].map((q) => [...q, 20, 14]),
  ...[[1428, 577, -0.7119], [-1458, -1091, -0.962], [-1257, -641, 1.9441], [-864, 1021, -1.667], [1473, -971, -2.6634], [-1500, -521, 0.7857], [1461, -287, 0.0623], [987, 1111, 2.6538], [1464, 667, 2.4297], [1014, -1235, -2.5028]].map((q) => [...q, 28, 20]),
].map(([x, z, yaw, w, d]) => ({ x, z, yaw, w, d }))
// What Cicero sees from his terrace, looking down on the Forum: a fan from the terrace, wide enough for the whole of it.
export const FAN = { x: 116, z: 150, from: [-150, 60], to: [130, -140], far: 540 }
const ROADS = ['via-appia-in', 'via-appia', 'via-latina', 'via-ardeatina', 'via-ostiensis', 'via-campana', 'via-aurelia', 'via-aurelia-2', 'via-flaminia', 'via-flaminia-urbs', 'via-salaria', 'via-nomentana', 'via-tiburtina', 'via-praenestina', 'via-praenestina-2', 'via-labicana']
const CENTRE = 430, BEAT = 12 // metres from the Forum; metres from one pine of a row to the next
const TOMBS = ['hadrian', 'augustus', 'easttumulus', 'westtumulus', 'eastportraits', 'westportraits'], TEMPLES = ['sol', 'diana', 'minerva', 'regina', 'divusclaudius', 'eastminerva', 'medica']
export function inFan(x, z, more = 0) {
  const u = x - FAN.x, v = z - FAN.z, a = FAN.from[0] - FAN.x, b = FAN.from[1] - FAN.z, c = FAN.to[0] - FAN.x, d = FAN.to[1] - FAN.z
  return Math.hypot(u, v) < FAN.far && (a * v - b * u) / Math.hypot(a, b) > -more && (c * v - d * u) / Math.hypot(c, d) < more
}
export const onLot = (o, x, z, more = 0) => { const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), a = x - o.x, b = z - o.z; return Math.abs(a * c - b * s) < o.w / 2 + more && Math.abs(a * s + b * c) < o.d / 2 + more } // (toLocal, without a pair for each)
const onOne = (list, x, z, more) => { for (let i = 0; i < list.length; i++) if (onLot(list[i], x, z, more)) return true; return false }
// Footpaths still to come, from the gates of the great gardens to the nearest street.
export const TO_GATES = [
  [[21.3, -903.7], [21, -898], [12, -891]], [[397.6, -998.5], [399, -994], [414, -966], [419, -961], [423, -962]], [[935.5, -432], [936, -427], [940, -428], [971, -391]],
  [[-211.8, -999.7], [-211, -996], [-171, -996], [-131, -985], [-91, -979], [-80, -979]], [[-1424.9, -531.6], [-1425, -533], [-1426, -539]], [[-1342, -544.7], [-1342, -547], [-1348, -564]],
  [[-1360.8, -471.8], [-1361, -471], [-1374, -468], [-1414, -462], [-1436, -459], [-1438, -461], [-1466, -497], [-1475, -507]], [[-1126.5, -157.1], [-1128, -153], [-1088, -132], [-1062, -128], [-1022, -167], [-995, -194]],
  [[-1101, -235.4], [-1100, -240], [-1060, -278], [-1048, -289]], [[1162.8, -15.7], [1161, -11], [1164, 32]], [[1180.4, -64], [1182, -68], [1190, -78]], [[-760.8, 591.5], [-761, 596], [-753, 609], [-743, 618], [-740, 616]],
  [[-755, 643.4], [-755, 645], [-749, 646], [-739, 646], [-736, 643], [-736, 619], [-738, 617]], [[-747, 626.5], [-747, 623], [-740, 616]],
]
// Things by 24 m squares.
class Near {
  constructor(list = []) { this.by = new Map(); for (const p of list) this.add(p) }
  add(p) { const k = Math.floor(p[0] / 24) * 65536 + Math.floor(p[1] / 24); this.by.has(k) ? this.by.get(k).push(p) : this.by.set(k, [p]) }
  some(x, z, r, ask = () => true) {
    for (let i = Math.floor((x - r) / 24); i <= Math.floor((x + r) / 24); i++) for (let j = Math.floor((z - r) / 24); j <= Math.floor((z + r) / 24); j++)
    {
      const list = this.by.get(i * 65536 + j)
      if (list) for (let n = 0; n < list.length; n++) { const p = list[n], d = Math.hypot(p[0] - x, p[1] - z); if (d < r && ask(p, d)) return true }
    }
    return false
  }
}
const AQUA = segments(aqueducts) // the arcades
let keep = null
const strip = (list, step) => list.flatMap(([a, b]) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]) })
const ready = () => (keep ??= {
  places: new Near([...clearings.map(([x, z, r]) => [x, z, r + 1]), ...PLAN.clearings.map(([x, z, r]) => [x, z, r + 1]), ...Object.values(sites).map((p) => [p.x, p.z, 4]), ...PLAN.places.map((p) => [p.x, p.z, 4]), ...spots.map((p) => [p.x, p.z, 4]), ...gates.map(([x, z]) => [x, z, 19]), ...PLAN.arches.map((p) => [p.x, p.z, 14]), ...zones.map((p) => [p.x, p.z, 12]), ...PLAN.loose.map(([, , x, z]) => [x, z, 2.5]), ...[...milestones, ...boards].map((p) => [p.x, p.z, 2])]),
  gateways: new Near(strip(TO_GATES.flatMap((l) => l.slice(1).map((p, i) => [l[i], p])), 1.5)),
  ways: new Near(strip([...paths, ...Object.values(courses).flatMap((c) => [c.start, ...c.gates].map((q, i, l) => [q, l[(i + 1) % l.length]].map((p) => [p.x, p.z])))], 1.5)),
  doors: new Near([...PLAN.plots, ...shops].map((q) => [q.x, q.z, q])),
  walls: new Near(walls.flatMap((w) => w.segs.flatMap((q) => Array.from({ length: Math.ceil(q.l / 4) + 1 }, (_, i) => [q.x + q.dx * Math.min(q.l, i * 4), q.z + q.dz * Math.min(q.l, i * 4), q])))),
  lots: [...PLAN.landmarks.filter((o) => RESERVED.includes(o.id)), ...PLOTS],
  great: PLAN.landmarks.filter((o) => o.kind !== 'terrace'),
  fronts: PLAN.landmarks.filter((o) => FRONTS.includes(o.id)),
  beds: PLAN.planting.filter((p) => !/scrub|rock|wall cap|closed yard/.test(p.kind)).map(({ poly }) => { const x = poly.map((p) => p[0]), z = poly.map((p) => p[1]); return { poly, x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) } }),
})
// Workshops whose front stays clear for 12 m: what the makers planted there moves to the side or behind.
export const FRONTS = ['northviminal', 'southfarms', 'eastkilns', 'eastlamps']
export const inFront = (o, x, z) => { const [u, v] = toLocal(o, x, z); return Math.abs(u) < o.w / 2 + 1.5 && v > 0 && v < o.d / 2 + 13 }
// Before a door; and before the whole width of a shop, so that its counter, its sign and its keeper are seen and tapped.
const atDoor = (q, x, z) => { const w = q.w ?? q.width, d = q.d ?? q.depth, [u, v] = toLocal(q, x, z); const open = opens(q); return Math.abs(u) < (open ? w / 2 + 0.6 : Math.min(w / 2, 3) + 1) && v > 0 && v < d / 2 + (open ? 9 : 5) }
// May a trunk stand here? Its middle, and how wide the clear ground round it must be.
export function clear(x, z, wide = 2.4) {
  const { places, ways, gateways, doors, lots, great, fronts, beds, walls } = keep || ready()
  if (x < bounds[0] + 6 || x > bounds[1] - 6 || z < bounds[2] + 6 || z > bounds[3] - 6) return false
  if (inFan(x, z, 6) || Math.hypot(x - FAN.x, z - FAN.z) < 90 || onOne(lots, x, z, EDGE + 1.5) || onOne(great, x, z, 1.5) || fronts.some((o) => inFront(o, x, z))) return false
  if (!freeLot(x, z, wide, wide, 0.8) || !walkable(Math.round(x), Math.round(z)) || wasStall(Math.round(x), Math.round(z))) return false
  if ((streetLines.nearestPoint(x, z, 8)?.d ?? 9) < 1.1 || padAt(x, z, 2)) return false
  if (near(water, x, z, 21) || near(AQUA, x, z, 7) || onBridge(x, z, 5) || onSquare(x, z, 3) || onFlags(x, z, 6)) return false
  if (greatNear(x, z, 2) || greatWay(x, z, 3) || nearStair(x, z, 3.5)) return false
  if (places.some(x, z, 19, (p, d) => d < p[2]) || ways.some(x, z, 1.9) || gateways.some(x, z, 3)) return false
  if (doors.some(x, z, 24, (p) => atDoor(p[2], x, z))) return false
  if (walls.some(x, z, 7, ([, , q]) => { const n = byWall(q, x, z); return n && n.back > -1.8 && n.back < 3.6 })) return false
  if (beds.some((b) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && insidePoly(b.poly, x, z))) return false
  return Math.hypot(elevation(x + 1.5, z) - elevation(x - 1.5, z), elevation(x, z + 1.5) - elevation(x, z - 1.5)) / 3 < 0.7
}
const onStairs = (k, x, z, s = 1) => hides(x, z, elevation(x, z) + SHAPE[k][1] * s, SHAPE[k][2] * s)
const crest = (x, z) => { let sum = 0; for (let i = 0; i < 6; i++) sum += elevation(x + 48 * Math.cos(i * 1.0472), z + 48 * Math.sin(i * 1.0472)); return elevation(x, z) - sum / 6 }
// Where nobody has turned it the lens stands south of him, up to 37 m off and 12 high: as high as a pine's crown. In the open a
// big pine keeps out of its way for whoever walks a street or stands at a place.
const BACK = [Math.sin(0.14), Math.cos(0.14)]
const beforeLens = (x, z) => [25, 31, 37].some((d) => { const X = x - BACK[0] * d, Z = z - BACK[1] * d; return (streetLines.nearestPoint(X, Z, 8)?.d ?? 9) < 2.5 || ready().places.some(X, Z, 5) })
const LOVED = hills.filter(([name]) => name === 'Aventine' || name === 'Janiculum') // (their skylines first)
const loved = (x, z) => LOVED.some(([, a, b, r, q]) => ((x - a) / r) ** 2 + ((z - b) / q) ** 2 < 1.1)
// Where a story's fight is on open ground: nothing tall between it and the lens, as far as the two of them get about in it.
export const FIGHTS = [[-519, 30]] // (the bout with the optio: stories/horse/street.js)
export const beforeFight = (x, z) => FIGHTS.some(([a, b]) => { const u = x - a, v = z - b, along = u * BACK[0] + v * BACK[1]; return along > 0 && along < 46 && Math.abs(u * BACK[1] - v * BACK[0]) < 11 })
export function* bigTrees() {
  if (!PLAN || !takes.length) return
  for (const o of takes.includes('fronts') ? ready().fronts : []) {
    const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), a = o.w / 2 + 2.6, b = o.d / 2 + 2.6, free = []
    for (let t = b - 4; t > -b; t -= 3) free.push([a, t], [-a, t])
    for (let t = -a + 3; t < a; t += 3) free.push([t, -b])
    const there = free.map(([u, v]) => [o.x + u * c + v * s, o.z - u * s + v * c])
    for (let i = planted.length; i--; ) {
      const p = planted[i]
      if (!/^(pine|cypress|olive|holm|plane|fig|pomegranate|laurel)/.test(p.k) || !inFront(o, p.x, p.z) || onLot(o, p.x, p.z)) continue
      const j = there.findIndex(([x, z]) => clear(x, z, 1.4) && !planted.some((q) => Math.hypot(q.x - x, q.z - z) < 2.4))
      if (j < 0) { planted.splice(i, 1); continue }
      const [[x, z]] = there.splice(j, 1)
      Object.assign(p, { x, z, y: elevation(x, z) - 0.08 })
    }
  }
  const stood = new Near(planted.map((p) => [p.x, p.z, p])), mine = new Near(), out = []
  const put = (why, k, x, z, how) => { if (!takes.includes(why) || beforeFight(x, z)) return; mine.add([x, z, SHAPE[k][2]]); out.push([why, k, x, z, how]) }
  const slim = (why, x, z, tall) => {
    const k = tall ? 'cypressA' : roll(x, z, 43) < 0.5 ? 'cypressB' : 'cypressSlim'
    if (!clear(x, z, 1.4) || onTomb(x, z, 1) || (streetLines.nearestPoint(x, z, 8)?.d ?? 9) < 1.8 || mine.some(x, z, 3.2) || stood.some(x, z, 2.2) || onStairs(k, x, z)) return
    put(why, k, x, z, { s: 0.9 + roll(x, z, 44) * 0.2, yaw: roll(x, z, 45) * 6.283 })
  }
  yield
  // Rows: the same beat on both sides, so that the crowns meet over the road. What has no neighbour in its row is left out.
  for (const key of ROADS) {
    const v = byKey[key], off = v.half + 1.3, row = new Map()
    for (let i = 0; i * BEAT < v.len - 8; i++) for (const side of [-1, 1]) {
      const p = along(v, 4 + i * BEAT), x = p.x - p.dz * off * side, z = p.z + p.dx * off * side
      if (Math.hypot(x, z) < CENTRE || !clear(x, z) || onStairs('pineA', x, z, 1.1) || mine.some(x, z, 8) || stood.some(x, z, 2.5)) continue
      if (roll(x, z, 57) < 0.07) continue // (one is missing here and there)
      row.set(i * side || side * 0.5, [x, z])
    }
    for (const [i, [x, z]] of row) {
      const n = Math.abs(i) < 1 ? 0 : Math.abs(i), at = (k, s) => row.has(k ? k * s : s * 0.5), s = Math.sign(i)
      if (![n - 1, n + 1].some((k) => k >= 0 && (at(k, s) || at(k, -s)))) continue
      put('road', 'pineA', x, z, { sx: 1.02 + roll(x, z, 58) * 0.3, sz: 1.02 + roll(x, z, 59) * 0.3, sy: 0.92 + roll(x, z, 31) * 0.24, yaw: roll(x, z, 32) * 6.283 })
    }
    yield
  }
  // Groups, on the crests and by the river.
  const places = []
  for (let x = bounds[0] + 30; x < bounds[1] - 30; x += 24) for (let z = bounds[2] + 30; z < bounds[3] - 30; z += 24) {
    const X = x + (roll(x, z, 33) - 0.5) * 16, Z = z + (roll(x, z, 34) - 0.5) * 16, bank = near(water, X, Z, 46)
    if (!bank && elevation(X, Z) < 5) continue
    if (!freeLot(X, Z, 3, 3, 0.8)) continue
    const up = crest(X, Z)
    if (bank || up > 1.6) places.push([X, Z, (bank ? 2 : up) + roll(X, Z, 35) * 2 + (loved(X, Z) ? 3 : 0), bank])
  }
  yield
  const groups = new Near(), centre = new Near()
  let n = 0
  for (const [X, Z, , bank] of places.sort((a, b) => b[2] - a[2])) {
    if (n >= 230) break
    if (groups.some(X, Z, loved(X, Z) ? 34 : 48)) continue
    const want = 3 + Math.floor(roll(X, Z, 36) * 5), got = []
    for (let i = 0; i < 22 && got.length < want; i++) {
      const a = i * 2.4 + roll(X, Z, 37) * 6, r = 3.9 * Math.sqrt(i), x = X + r * Math.cos(a), z = Z + r * Math.sin(a), k = roll(x, z, 38) < 0.6 ? 'pineA' : 'pineB'
      if (got.some((q) => Math.hypot(q[1] - x, q[2] - z) < 6.6) || mine.some(x, z, 8) || !clear(x, z, 3.4) || (streetLines.nearestPoint(x, z, 8)?.d ?? 9) < 3 || beforeLens(x, z) || onStairs(k, x, z, 1.1)) continue
      got.push([k, x, z])
    }
    if (got.length < 3) continue
    n++, groups.add([X, Z])
    for (const [k, x, z] of got) put(bank ? 'river' : 'crest', k, x, z, { s: 0.92 + roll(x, z, 39) * 0.2, yaw: roll(x, z, 40) * 6.283 })
    // A few cypresses by them, as at a villa's edge.
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + roll(X, Z, 47) * 6, r = 9 + i * 1.1; if (roll(X + i, Z, 48) < 0.45) slim('hill', X + r * Math.cos(a), Z + r * Math.sin(a), roll(X, Z + i, 49) < 0.6) }
    if (n % 10 === 0) yield
  }
  yield
  // Near the Forum, where something may grow outside Cicero's view: single pines.
  let few = 0
  const about = []
  for (let x = -324; x <= 330; x += 9) for (let z = -324; z <= 330; z += 9) if (Math.hypot(x, z) < 330) about.push([x, z, Math.hypot(x, z) / 330 + roll(x, z, 56)])
  for (const [x, z] of about.sort((a, b) => a[2] - b[2])) {
    if (few >= 30) break
    const X = x + (roll(x, z, 50) - 0.5) * 6, Z = z + (roll(x, z, 51) - 0.5) * 6, k = roll(x, z, 52) < 0.6 ? 'pineB' : 'pineA'
    if (centre.some(X, Z, 26) || mine.some(X, Z, 9) || !clear(X, Z, 3) || beforeLens(X, Z) || onStairs(k, X, Z)) continue
    centre.add([X, Z]), few++
    put('centre', k, X, Z, { s: 0.86 + roll(X, Z, 53) * 0.14, yaw: roll(X, Z, 54) * 6.283 })
  }
  yield
  // In the groves, away from his ways, a small pine is a big one if there is room for its crown.
  for (const p of takes.includes('grove') ? planted : []) {
    if (!/^pineSmall/.test(p.k) || roll(p.x, p.z, 41) > 0.6) continue
    const k = p.k === 'pineSmallA' ? 'pineA' : 'pineB'
    if ((streetLines.nearestPoint(p.x, p.z, 12)?.d ?? 12) < 7 || mine.some(p.x, p.z, 8) || !clear(p.x, p.z, 4) || onStairs(k, p.x, p.z)) continue
    const s = 0.86 + roll(p.x, p.z, 42) * 0.2
    Object.assign(p, { k, sx: s, sy: s, sz: s })
    mine.add([p.x, p.z, 5])
  }
  yield
  // Cypresses round tombs and temples, clear of the way in; and at the corners of gardens and closed yards.
  for (const o of PLAN.landmarks) {
    const tomb = TOMBS.includes(o.id)
    if (!tomb && !TEMPLES.includes(o.id)) continue
    const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), a = o.w / 2 + 3.4, b = o.d / 2 + 3.4
    for (const [long, wide, turn] of [[a, b, 0], [b, a, 1]]) for (const side of [-1, 1]) for (let t = -long; t <= long + 0.01; t += (2 * long) / Math.max(2, Math.round((2 * long) / 5.5))) {
      if (Math.abs(t) < 6) continue // (the way in, whichever side it is on)
      const [u, v] = turn ? [side * wide, t] : [t, side * wide]
      slim(tomb ? 'tomb' : 'temple', o.x + u * c + v * s, o.z - u * s + v * c, true)
    }
  }
  yield
  for (const y of yards) {
    if (y.kind !== 'garden' || roll(y.x, y.z, 46) > 0.3) continue
    const c = Math.cos(y.yaw || 0), s = Math.sin(y.yaw || 0), v = -y.d / 2 - 1.1, m = Math.max(1, Math.round(y.w / 3.4)), tall = roll(y.x, y.z, 55) < 0.5
    for (let i = 0; i <= m; i++) { const u = (i / m - 0.5) * y.w; slim('garden', y.x + u * c + v * s, y.z - u * s + v * c, tall) }
  }
  for (const { kind, poly } of PLAN.planting) {
    if (kind !== 'closed yard') continue
    const X = poly.reduce((a, p) => a + p[0], 0) / poly.length, Z = poly.reduce((a, p) => a + p[1], 0) / poly.length
    for (const [x, z] of poly) { const l = Math.hypot(X - x, Z - z) || 1; slim('yard', x + ((X - x) / l) * 1.8, z + ((Z - z) / l) * 1.8) }
  }
  for (const [, k, x, z, how] of out) plant(k, x, elevation(x, z) - 0.08, z, how)
  keep = null
  return out
}
