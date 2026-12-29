// The approved plan of the bigger city (map 2, extent.js), as the game uses it; null on map 1, which never fetches it.
// The page puts the data there before the game starts (index.html, a plain script: a module that waits for another is run
// out of turn by older phones); in node it is read here. Written by tools/new-city/convert.mjs from the designer's files: never by hand.
// Everything is in the new city's own metres, so nothing here goes through city() or settle().
import { SCALE, city } from '../map/extent.js'
import { unpack, heightIn, bedIn } from './plan-code.js'
import { clear as beforeGate } from './home-gate.js'
// What is shown so far of the plan's dressing. Each can be left out by itself: false, and the city is as if the plan had none of it.
//   houses: the plan's own house models (house-kit.js), or the older ones standing in; words: painted words and shop boards;
//   shrines, hangings (on blank walls), washing (over lanes); finds: single things at the stairs, in courts and off the path
export const WITH = { houses: true, words: true, shrines: true, hangings: true, washing: true, finds: true }
// No house in Cacus's fire pit (boss-data.js: he and his fight need 16 m clear every way).
const PIT = [city(-191), city(308), 17]
function inPit(q) {
  const c = Math.abs(Math.cos(q.yaw)), s = Math.abs(Math.sin(q.yaw))
  return Math.abs(q.x - PIT[0]) < PIT[2] + (q.w * c + q.d * s) / 2 && Math.abs(q.z - PIT[1]) < PIT[2] + (q.w * s + q.d * c) / 2
}
function read({ meta, heights, ground, roads, plots, landmarks, places, shared, walls = [], planting = [], arches = [], paved = [], openEnds = [], edges = [], gaps = [], sunk = [], hangings, washing = [], loose = [], clearings = [], shrines = [], small = [], turn = null }) {
  const columns = (o, n) => Object.fromEntries(Object.entries(o).map(([k, text]) => [k, unpack(text, new Float64Array(n))]))
  // Roads: { key, cls, half, carts, stairs, own, pts: [[x, z]], y: [height at each] } (own: its heights are to be kept to
  // exactly, the hill round it is already cut to them)
  // Walls: { id, rock, pts, foot, top } (retaining.js). Planting: { id, kind, poly, holes }, closed to walking.
  // Arches: { id, name, x, z, yaw, w, d, h, ground, over, faces, bays, real, clear }: streets run through them.
  const r = columns(roads.points, roads.count)
  let at = 0
  const ways = roads.list.map(([key, cls, half, carts, n, steps, own]) => {
    const pts = [], y = []
    for (let i = 0; i < n; i++, at++) pts.push([r.x[at] / 100, r.z[at] / 100]), y.push(r.y[at] / 100)
    return { key, cls, half, carts: !!carts, stairs: steps || null, own: !!own, pts, y }
  })
  const p = columns(plots.columns, plots.count)
  const houses = Array.from({ length: plots.count }, (_, i) => {
    const [w, d] = plots.sizes[p.size[i]]
    return { n: i, x: p.x[i] / 100, z: p.z[i] / 100, yaw: p.yaw[i] / 1e4, w, d, sign: plots.trades[p.trade[i]], model: plots.models[p.model[i]], row: p.row[i], left: !!(p.flags[i] & 1), right: !!(p.flags[i] & 2), street: !!(p.flags[i] & 4), aquila: !!(p.flags[i] & 8), kept: !!(p.flags[i] & 16), seed: i * 2654435761 % 4294967296 / 4294967296 }
  })
  for (const q of houses) if (inPit(q)) q.gone = true // (its place in the list stays: hangings go by number)
  if (WITH.houses) more(houses)
  // Hangings: { of: the house's n, piece, side, v: along its wall }. Washing: [piece, x, z, yaw].
  // Loose things: [kit, piece, x, z, yaw, scale across (less than 0: turned over), scale up, solid parts]. Clearings: [x, z, radius], nothing planted there.
  // Shrines: { id, x, z, yaw, w, d, put: [[piece, x, height above the shrine's ground, z, yaw, tints]], boxes: [[u, v, w, d, from, to]] }
  const h = hangings && columns(hangings.columns, hangings.count)
  const hung = Array.from({ length: hangings?.count || 0 }, (_, i) => ({ of: h.of[i], piece: hangings.pieces[h.piece[i]], side: h.side[i], v: h.v[i] / 100 })).filter((q) => !houses[q.of].gone && !houses[q.of].other)
  return { hung: WITH.hangings ? hung : [], washing: WITH.washing ? washing : [], loose: WITH.finds ? [...loose, ...MORE] : [], clearings: WITH.finds ? [...clearings, ...MORE.map(([, , x, z]) => [x, z, 3]), ...beforeGate] : [], shrines: WITH.shrines ? shrines : [], openEnds, meta, small, turn, roads: squared(ways, landmarks), plots: houses, landmarks, places, shared, walls, planting, arches, paved: [...paved, ...walks(landmarks)], edges, gaps, ground, sunk: new Map(sunk.map(([k, cm]) => [k, cm / 100])), heights: heights && { ...heights, data: unpack(heights.data, new Uint16Array(heights.columns * heights.rows)) } }
}
// ---- Street models the plan has no place for, put where they suit it. A house is known by its place, so that a newer plan
// that has another one there leaves it as it is.
// Another model on a lot of the same size: [x, z, the model there, the new one, turned over?, its trade]. The corner bar and
// the corner shop are open on two streets: turned so that both are.
const OTHER = [
  [196.2, -90.2, 'insula/modest', 'thermopolium/corner', true, 'CAUPONA'], [289.5, -210.5, 'insula/tower', 'thermopolium/corner', true, 'CAUPONA'], [371.9, 402.7, 'insula/balcony', 'thermopolium/corner', false, 'CAUPONA'],
  [159.5, -23.9, 'insula/row', 'taberna/corner', true], [-377.1, 383.6, 'insula/row', 'taberna/corner', false], [73.3, 632.5, 'insula/row', 'taberna/corner', false], [-353.8, 351.3, 'insula/row', 'taberna/corner', false],
]
// Shops nobody is let into have their boards up: [x, z].
const SHUT = [[-31.9, 48.3], [114.3, 62.9], [-196.4, 4], [259.7, -67.8], [284, -44.4], [82.8, -255.2], [358.9, -204.4], [141.4, 443.6], [-354.3, 316.1], [-353.8, 351.3]]
// Houses on a base of steps where the street falls: [x, z, how far up the house stands, base, how far up that stands, is it
// turned over, is the house, its rail]. Metres above the ground at the lot's middle; which house may stand on which base:
// tools/street/plan/vicus.js. Only houses nobody walks into: such a lot is closed whole.
const RAISED = [
  [114.3, 62.9, 0.65, 'base9_1', 0, false], [284, -44.4, 0.65, 'base9_1', 0, true], [-353.8, 351.3, 0.65, 'base12_1', 0, true],
  [-281.84, -83.5, 0.2, 'base9_1', -0.45, false, false], [278.23, 210.46, 0.2, 'base12_1', -0.45, false, false], [223.99, 363.7, 0.54, 'base14_1', -0.11, false, false],
  [171.14, 351.95, 0.62, 'base14_2', -0.68, false, false], [156.47, 369.35, 0.4, 'base14_2', -0.9, true, true], [168.6, 376.35, 0.65, 'base14_2', -0.65, true, true], [94.28, -317.74, 0.46, 'base12_2', -0.84, false, false, 'rail12_2'],
  [339.73, 474.49, 0.83, 'base14_3', -1.12, true, true], [313.01, 484.39, 0.77, 'base12_3', -1.18, false, false, 'rail12_3'], [668.84, 391.22, 1, 'base14_4', -1.6, false, false],
]
function more(houses) {
  const at = (x, z) => houses.find((q) => Math.abs(q.x - x) < 0.3 && Math.abs(q.z - z) < 0.3 && !q.gone && !q.kept)
  for (const [x, z, was, model, flip, sign] of OTHER) { const q = at(x, z); if (q?.model === was) Object.assign(q, { model, flip, other: true }, sign && { sign }) } // (what hung on its walls goes)
  const closed = (q) => !q.street || q.sign === 'DOMVS'
  for (const [x, z] of SHUT) { const q = at(x, z); if (q && closed(q) && /^taberna/.test(q.model)) (q.with ??= []).push(['taberna-' + (q.model === 'taberna/corner' ? 'closedcorner' : 'closed'), 0]) }
  for (const [x, z, up, base, y, over, flip, rail] of RAISED) {
    const q = at(x, z)
    if (!q || !closed(q) || base.slice(4, -2) !== String(Math.floor(q.w))) continue
    q.up = up
    if (flip !== undefined) q.flip = flip
    ;(q.with ??= []).push(['vicus-' + base, y - up, over])
    if (rail) q.with.push(['vicus-' + rail, 0, over])
  }
}
// Single things beside crossings, off the paving and clear all round; a gate or an arch in the gap between two houses; a wall
// that holds the bank behind a house. As `loose` below, and last how far each stands above the ground at its place.
const STALL = [[0, 0, 2.8, 1.9]], CART = [[0.4, 0, 2.9, 1.55]], ROUND = [[0, 0, 1.35, 1.35]], TREE = [[0, 0.2, 1.65, 2]]
const GATE = [[-1.63, 3.7, 1.36, 0.8], [1.63, 3.7, 1.36, 0.8]], ARCH = [[-1.93, 2.45, 0.9, 2.6], [1.93, 2.45, 0.9, 2.6]], HOLD = [[0, 0, 3.4, 1.2]]
const MORE = [
  ['taberna', 'stallfish', 175, -94, 2.03, 1, 1, STALL], ['taberna', 'stallfish', -132, 75, 0.69, 1, 1, STALL], ['taberna', 'stallfish', 236, -141, 1.63, 1, 1, STALL],
  ['taberna', 'cart', 149, -148, -0.49, 1, 1, CART], ['taberna', 'cart', -130, -112, -2.39, 1, 1, CART], ['taberna', 'cart', 389, -213, 0.46, 1, 1, CART],
  ['aedes', 'altarRound', 81, 166, 1.54, 1, 1, ROUND], ['aedes', 'altarRound', -202, 76, 2.27, 1, 1, ROUND], ['aedes', 'altarRound', 134, 193, -0.53, 1, 1, ROUND],
  ['aedes', 'tree', 231, -93, -1.11, 1, 1, TREE], ['aedes', 'tree', -165, 142, 0.05, 1, 1, TREE], ['aedes', 'tree', -338, 49, 0.9, 1, 1, TREE],
  ['vicus', 'arch', -47, -108.7, -0.785, 1, 1, ARCH], ['vicus', 'arch', -191.8, -479.6, -1.212, 1, 1, ARCH], ['vicus', 'arch', 512.1, -372.2, 0.913, 1, 1, ARCH],
  ['vicus', 'gate', -183.4, 382.7, -0.704, 1, 1, GATE], ['vicus', 'gate', 300.5, 372.5, -0.112, 1, 1, GATE], ['vicus', 'gate', -564.3, -18, 0.876, 1, 1, GATE],
]
// Behind these houses: [x, z, yaw, depth and number of pieces, how far its top stands above the ground at the house's middle].
for (const [x, z, yaw, d, n] of [[504.46, 123.14, -0.043, 11.5, 3], [514.06, 123.55, -0.043, 11.5, 3], [-88.69, 711.64, 1.67, 12, 4]])
  for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 3.025, v = -d / 2 - 0.75; MORE.push(['vicus', 'retain', x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw), yaw, 1, 1, HOLD, -1]) }
// A stair that comes up askew onto a great building's terrace turns on its last landing and goes in square to the edge: no
// step or side wall reaches in over the floor, and the edge does not run across the steps. (Each terrace: how far its front
// lies before the building's middle, in metres.) A stair that is square to it already is left as the plan has it.
const TERRACES = { capitol: 55 }
const RISE = 1.95 / 12, TREAD = 0.4, LEVEL = 1.6 // (the stairs' own measures: stairs.js, which reads this file)
function squared(roads, landmarks) {
  for (const { id, x, z, yaw } of landmarks) if (TERRACES[id]) for (const r of roads) {
    const c = Math.cos(yaw), s = Math.sin(yaw), n = r.pts.length - 1, [ex, ez] = r.pts[n]
    const before = ([a, b]) => (a - x) * s + (b - z) * c - TERRACES[id] // metres before the edge
    if (!r.stairs || !r.own || n < 3 || Math.hypot(ex - x, ez - z) > 90 || Math.abs(before([ex, ez])) > 1.5) continue
    const [px, pz] = r.pts[n - 1], l = Math.hypot(ex - px, ez - pz), turn = Math.acos(Math.min(1, -((ex - px) * s + (ez - pz) * c) / l))
    if (turn < 0.05 || turn > 1.2 || Math.abs(r.y[n - 1] - r.y[n - 2]) > 0.05) continue
    // Landings longer than they need be give up the rest, so that there is room for the turn.
    const pts = [r.pts[0]], y = [r.y[0]]
    for (let i = 1; i < n - 1; i++) {
      const [a, b] = r.pts[i - 1], [d, e] = r.pts[i], long = Math.hypot(d - a, e - b), k = Math.abs(r.y[i] - r.y[i - 1]) < 0.05 ? Math.min(1, LEVEL / long) : 1, [f, g] = pts[i - 1]
      pts.push([f + (d - a) * k, g + (e - b) * k]), y.push(r.y[i])
    }
    const round = r.half * Math.tan(turn / 2) + 0.3, [f, g] = pts.at(-1), corner = [f + ((ex - px) / l) * round, g + ((ez - pz) / l) * round], top = [corner[0] - s * round, corner[1] - c * round]
    if (before(top) < Math.round(Math.abs(r.y[n] - r.y[n - 1]) / RISE) * TREAD * 0.8) continue // (no room: as it was)
    const end = [top[0] - s * before(top), top[1] - c * before(top)]
    // A way that met its old end meets the new one.
    for (const q of roads) if (q !== r) for (const i of [0, q.pts.length - 1]) if (Math.hypot(q.pts[i][0] - ex, q.pts[i][1] - ez) < 0.3) q.pts[i] = end
    r.y = [...y, r.y[n - 1], r.y[n - 1], r.y[n]]
    r.pts = [...pts, corner, top, end]
  }
  return roads
}
// The great forums stand in the city, not on bare sand: a strip of slabs runs along their outer walls, from street to street and
// into the ways between them. (Each: the sides that have it, in the forum's own frame: + or - across, + or - along. The sides
// towards the Forum Romanum are that forum's own.)
const WALKS = { caesarforum: ['-u', '-v'], forumaugustus: ['+u', '-v'], nerva: ['+u'], peace: ['+u', '+v'] }, WALK = 6 // metres
function walks(landmarks) {
  return landmarks.flatMap(({ id, x, z, yaw, w, d }) => (WALKS[id] || []).map((side) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (u, v) => [x + u * c + v * s, z - u * s + v * c], k = side[0] === '+' ? 1 : -1, a = w / 2, b = d / 2
    return { id: 'walk-' + id + side, poly: side[1] === 'u' ? [at(k * (a - 0.5), -b - WALK), at(k * (a - 0.5), b), at(k * (a + WALK), b), at(k * (a + WALK), -b - WALK)] : [at(-a - WALK, k * (b - 0.5)), at(a, k * (b - 0.5)), at(a, k * (b + WALK)), at(-a - WALK, k * (b + WALK))] }
  }))
}
// The open square between the Arch of Constantine and the amphitheatre, under all three passages and up to the amphitheatre's
// own slabs (in three parts, each four corners: beside the ramp of the street to the south there is a bank). A plan that has a square of this name keeps its own.
const OPEN = { 'square-constantine': [[[237, 72], [299, 72], [277, 127], [237, 127]], [[243.5, 127], [277, 127], [279, 133], [243.5, 133]], [[267, 133], [279, 133], [300, 163], [271, 158]]] }
const opens = (paved) => Object.entries(OPEN).flatMap(([id, polys]) => (paved.some((q) => q.id.startsWith(id)) ? [] : polys.map((poly, i) => ({ id: id + '-' + (i + 1), poly }))))
function data() {
  if (!globalThis.ROME_PLAN && typeof process !== 'undefined') {
    const { readFileSync } = process.getBuiltinModule('node:fs')
    new Function(readFileSync(new URL('../../models/city-data.js', import.meta.url), 'utf8'))()
  }
  if (!globalThis.ROME_PLAN) throw new Error('city-data.js is missing: map 2 needs its plan')
  return globalThis.ROME_PLAN
}
export const PLAN = SCALE === 1 ? null : read(data())
// Is a place on one of the plan's paved squares (or within `more` metres of one)? { id, poly: four corners }
const spans = PLAN?.paved.map(({ poly }) => [Math.min(...poly.map((p) => p[0])), Math.max(...poly.map((p) => p[0])), Math.min(...poly.map((p) => p[1])), Math.max(...poly.map((p) => p[1]))]) || []
export const onSquare = (x, z, more = 0) => {
  for (let n = 0; n < spans.length; n++) {
    const t = spans[n]
    if (x < t[0] - more || x > t[1] + more || z < t[2] - more || z > t[3] + more) continue
    const { poly } = PLAN.paved[n]
    let least = Infinity, most = -Infinity // (of how far it lies inside each side)
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % 4], far = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])
      least = Math.min(least, far)
      most = Math.max(most, far)
    }
    if (least > -more || most < more) return true
  }
  return false
}
// The plan's height at a place, in metres (before the game levels the ground under its buildings). Only while the
// converter works: the page gets the finished ground instead (PLAN.ground, geography.js).
export const planHeight = (x, z) => heightIn(PLAN.heights, x, z)
export const bedHeight = (x, z) => bedIn(PLAN.heights, x, z)
