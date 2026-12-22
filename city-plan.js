// The approved plan of the bigger city (map 2, extent.js), as the game uses it; null on map 1, which never fetches it.
// The page puts the data there before the game starts (index.html, a plain script: a module that waits for another is run
// out of turn by older phones); in node it is read here. Written by tools/new-city/convert.mjs from the designer's files: never by hand.
// Everything is in the new city's own metres, so nothing here goes through city() or settle().
import { SCALE, city } from './extent.js'
import { unpack, heightIn, bedIn } from './plan-code.js'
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
  // Hangings: { of: the house's n, piece, side, v: along its wall }. Washing: [piece, x, z, yaw].
  // Loose things: [kit, piece, x, z, yaw, scale across (less than 0: turned over), scale up, solid parts]. Clearings: [x, z, radius], nothing planted there.
  // Shrines: { id, x, z, yaw, w, d, put: [[piece, x, height above the shrine's ground, z, yaw, tints]], boxes: [[u, v, w, d, from, to]] }
  const h = hangings && columns(hangings.columns, hangings.count)
  const hung = Array.from({ length: hangings?.count || 0 }, (_, i) => ({ of: h.of[i], piece: hangings.pieces[h.piece[i]], side: h.side[i], v: h.v[i] / 100 })).filter((q) => !houses[q.of].gone)
  return { hung: WITH.hangings ? hung : [], washing: WITH.washing ? washing : [], loose: WITH.finds ? loose : [], clearings: WITH.finds ? clearings : [], shrines: WITH.shrines ? shrines : [], openEnds, meta, small, turn, roads: squared(ways, landmarks), plots: houses, landmarks, places, shared, walls, planting, arches, paved: [...paved, ...walks(landmarks)], edges, gaps, ground, sunk: new Map(sunk.map(([k, cm]) => [k, cm / 100])), heights: heights && { ...heights, data: unpack(heights.data, new Uint16Array(heights.columns * heights.rows)) } }
  return { hung: WITH.hangings ? hung : [], washing: WITH.washing ? washing : [], loose: WITH.finds ? loose : [], clearings: WITH.finds ? clearings : [], shrines: WITH.shrines ? shrines : [], meta, roads: squared(ways, landmarks), plots: houses, landmarks, places, shared, walls, planting, arches, paved: [...paved, ...walks(landmarks)], edges, gaps, ground, sunk: new Map(sunk.map(([k, cm]) => [k, cm / 100])), heights: heights && { ...heights, data: unpack(heights.data, new Uint16Array(heights.columns * heights.rows)) } }
}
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
    new Function(readFileSync(new URL('./city-data.js', import.meta.url), 'utf8'))()
  }
  if (!globalThis.ROME_PLAN) throw new Error('city-data.js is missing: map 2 needs its plan')
  return globalThis.ROME_PLAN
}
export const PLAN = SCALE === 1 ? null : read(data())
// Is a place on one of the plan's paved squares (or within `more` metres of one)? { id, poly: four corners }
const spans = PLAN?.paved.map(({ poly }) => [Math.min(...poly.map((p) => p[0])), Math.max(...poly.map((p) => p[0])), Math.min(...poly.map((p) => p[1])), Math.max(...poly.map((p) => p[1]))]) || []
export const onSquare = (x, z, more = 0) => spans.some(([a, b, c, d], n) => {
  if (x < a - more || x > b + more || z < c - more || z > d + more) return false
  const { poly } = PLAN.paved[n], side = poly.map(([p, q], i) => { const [r, s] = poly[(i + 1) % 4]; return ((r - p) * (z - q) - (s - q) * (x - p)) / Math.hypot(r - p, s - q) })
  return Math.min(...side) > -more || Math.max(...side) < more
})
// The plan's height at a place, in metres (before the game levels the ground under its buildings). Only while the
// converter works: the page gets the finished ground instead (PLAN.ground, geography.js).
export const planHeight = (x, z) => heightIn(PLAN.heights, x, z)
export const bedHeight = (x, z) => bedIn(PLAN.heights, x, z)
