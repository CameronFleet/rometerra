// 22 Dec 2026: the three landmark buildings Cameron picked: the Temple of Portunus and the round temple by the Tiber
// (Forum Boarium), and the Tabularium above the Forum. This file says where they stand, which ground they block and
// how high their steps and floors are; no three.js, so the tests and the map read it too. The models are made by
// tools/landmarks/ (measurements and sources in its files); landmark-view.js draws them.
//
// Places come from the plan (reference/map-extent-imperial-plan.jpg):
//  - XI 5, the oblong temple with its short side to the bridge street, is the plan's "Fortuna Virilis": an old name for
//    the Temple of Portunus. It faces north on to that street, full size, 14 m south of the plan's dot so its steps
//    clear the paving.
//  - XI 6, the round temple below it, is "Portunus" in the plan's key and Hercules Victor today. Full size, 12 m south
//    of its dot, which leaves a lane between the two. Its door faces east.
//  - VIII 3, the Tabularium. The real front is 73.6 m long. Between the lot of Jupiter's temple and the street down
//    from the Porta Fontinalis there are 53 m here (the plan is drawn small and those do not move), so it stands at
//    0.7 of its size, all eleven arches of it, with the Temple of Concord before its right-hand end as it really was.
import { GRID, settle } from '../map/extent.js'
import { PLAN } from '../city/city-plan.js'
import { greats, greatAt, greatNear, greatWay, floorAt, uAt, vAt } from './great.js'
import { contour, elevation, colAt, rowAt, xOf, zOf } from '../map/geography.js'
// How colour and lamplight are coded in the model files (square roots, so dark tones keep their steps).
export const SHADE = 1.35,
  GLOW = 2.6
const flat = Math.PI / 2
export const landmarks = [
  {
    id: 'portunus',
    name: 'Temple of Portunus',
    mark: 'XI 5',
    x: -177,
    z: 172.3,
    yaw: -3.0904,
    scale: 1,
    w: 13.8, // its plot, paving and all
    d: 27.8,
    h: 16,
    arrive: [0, 15.2], // where "walk here" ends, in the building's own metres (u across, v out of the front)
    near: 110, // the full model is drawn from this near (metres from its walls to the lens)
    halos: [[-5.13, 4, 11.85], [5.13, 4, 11.85], [0, 9.3, 3.7], [0, 7.4, -1.6]],
    haloSize: 3.2,
    job: 'The harbour god’s old temple, rebuilt about 80–70 BC: Ionic columns under white stucco. Older maps call it Fortuna Virilis.',
  },
  {
    id: 'hercules',
    name: 'Round temple by the Tiber',
    mark: 'XI 6',
    x: -184,
    z: 200,
    yaw: flat,
    scale: 1,
    w: 20.9,
    d: 20.9,
    h: 17.8,
    round: true,
    arrive: [0, 11.6],
    near: 110,
    halos: [[0, 8.9, 1.6], ...Array.from({ length: 10 }, (_, i) => {
      const a = ((i + 0.5) * Math.PI) / 5
      return [6.05 * Math.sin(a), 9.76, 6.05 * Math.cos(a)]
    })],
    haloSize: 2.6,
    job: 'Probably a temple of Hercules, built about 120–90 BC. Twenty Corinthian columns of Greek marble stand round it. The roof and the frieze are guesses.',
  },
  {
    id: 'records', // the site's old id: visited lists and quests know it
    name: 'Tabularium',
    mark: 'VIII 3',
    x: -83.4,
    z: -54.5,
    yaw: 0.576,
    scale: 0.7,
    base: 4, // stands level at this height; the Capitol's slope rises against its left end and its back
    w: 74.4,
    d: 18.7,
    h: 31.5,
    arrive: PLAN ? [-22, 13.6] : [-12.9, 13.6], // (on the bigger map the Temple of Vespasian stands before the door: he comes to its left, ten metres from it)
    near: 170,
    halos: [
      ...Array.from({ length: 11 }, (_, i) => [(i - 5) * 6.45, 17.76, 3.9]),
      ...Array.from({ length: 6 }, (_, i) => [-35.475 + (i * 4 + 0.5) * 3.225, 27.34, 3.3]),
      [-16, 1.75, 8.4],
      [-9.8, 1.75, 8.4],
    ],
    haloSize: 2.6,
    panel: [-12.9, 6.97, 7.13, 8.6, 1.9],
    job: 'Catulus, consul in 78 BC, built it. The name may belong to only part of it. A stair of 66 or 67 steps climbs from the door. What stood on top is a guess.',
  },
]
export const landmark = Object.fromEntries(landmarks.map((o) => [o.id, o]))
for (const o of landmarks) {
  const to = PLAN?.landmarks.find((q) => q.id === o.id)
  if (to) Object.assign(o, { x: to.x, z: to.z, yaw: to.yaw, scale: to.w / o.w }, o.base !== undefined && { base: to.floor })
  else settle(o)
  o.c = Math.cos(o.yaw)
  o.s = Math.sin(o.yaw)
  o.reach = (Math.hypot(o.w, o.d) / 2) * o.scale + 2
}
// Their whole plots, as world.js landmarkLots gives the other great buildings'.
export const landmarkPlots = landmarks.map((o) => ({ kind: o.id, x: o.x, z: o.z, w: o.w * o.scale, d: o.d * o.scale, yaw: o.yaw }))
const west = [Math.min(...landmarks.map((o) => o.x - o.reach)), Math.max(...landmarks.map((o) => o.x + o.reach))]
// Into a building's own metres and back.
const uIn = (o, x, z) => ((x - o.x) * o.c - (z - o.z) * o.s) / o.scale, vIn = (o, x, z) => ((x - o.x) * o.s + (z - o.z) * o.c) / o.scale // (one at a time, where it is asked very often)
export const inside = (o, x, z) => [((x - o.x) * o.c - (z - o.z) * o.s) / o.scale, ((x - o.x) * o.s + (z - o.z) * o.c) / o.scale]
export const outside = (o, u, v) => ({ x: o.x + (u * o.c + v * o.s) * o.scale, z: o.z + (v * o.c - u * o.s) * o.scale })
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
// How far above its foot the floor, step or paving is at (u, v). The flights rise in a straight line through the middle
// of each tread, so a foot is never more than half a step out.
const floors = {
  portunus(u, v) {
    if (Math.abs(u) > 6.9 || Math.abs(v) > 13.9) return 0
    if (v < -12.75) return 0.06
    if (Math.abs(u) < 5.87 && v > -12.75 && (v < 7.6 || (Math.abs(u) > 4.62 && v < 12.75))) return 2.5
    if (Math.abs(u) <= 4.62) return clamp(0.192 + ((11.73 - v) / 0.36) * 0.1923, 0.06, 2.5)
    return 0.06
  },
  hercules(u, v) {
    const r = Math.hypot(u, v)
    return r > 10.45 ? 0 : clamp(0.27 + ((9.265 - r) / 0.465) * 0.27, 0.07, 1.08)
  },
  records: (u, v) => (Math.abs(u) < 38.6 && v > 6.9 && v < 10.9 ? 0.07 : 0),
}
// Which ground is solid at (u, v): the walls and what stands on the floor, with `pad` metres to spare.
const near = (u, v, a, b, r) => Math.hypot(u - a, v - b) < r
const walls = {
  portunus(u, v, pad) {
    const U = Math.abs(u)
    if (U > 5.93 + pad || v < -12.8 - pad || v > 12.8 + pad) return false
    if (v > 7.6 - 0.2) return U > 4.62 - pad && v < 12.8 + pad // between the cheeks: the stair
    if (v < 0.76 + pad || U > 4.35 - pad) return true
    return [-4.775, -1.592, 1.592, 4.775].some((x) => near(u, v, x, 6.71, 0.6 + pad)) || [-4.775, 4.775].some((x) => near(u, v, x, 3.652, 0.6 + pad))
  },
  hercules(u, v, pad) {
    const r = Math.hypot(u, v)
    if (r < 4.95 + pad) return true
    if (Math.abs(r - 7.4) > 1.4) return false
    const a = (Math.floor((Math.atan2(u, v) * 10) / Math.PI) + 0.5) * (Math.PI / 10)
    return near(u, v, 7.4 * Math.sin(a), 7.4 * Math.cos(a), 0.45 + pad)
  },
  records(u, v, pad) {
    const p = pad / 0.7
    if (Math.abs(u) < 37.2 + p && v > -7.8 - p && v < 7.45 + p) return true
    return [-16, -9.8].some((x) => near(u, v, x, 8.35, 0.55 + p))
  },
}
const PAD = 0.25
export const solidAt = (o, x, z, pad = PAD) => walls[o.id](...inside(o, x, z), pad)
// Is (x, z) on a landmark's plot? And how far does its floor stand above the ground there?
export function landmarkAt(x, z) {
  for (const o of landmarks) {
    if (Math.abs(x - o.x) > o.reach || Math.abs(z - o.z) > o.reach) continue
    const u = uIn(o, x, z), v = vIn(o, x, z)
    if (o.round ? Math.hypot(u, v) < o.w / 2 : Math.abs(u) < o.w / 2 && (o.id === 'records' ? v > -8 && v < 10.9 : Math.abs(v) < o.d / 2)) return o
  }
  return greats.length ? greatAt(x, z) : null
}
// Within r metres of one's plot?
export const landmarkNear = (x, z, r) =>
  greatNear(x, z, r) ||
  landmarks.some((o) => {
    if (Math.abs(x - o.x) > o.reach + r || Math.abs(z - o.z) > o.reach + r) return false
    const u = uIn(o, x, z), v = vIn(o, x, z)
    return o.round ? Math.hypot(u, v) < o.w / 2 + r : Math.abs(u) < o.w / 2 + r / o.scale && Math.abs(v) < o.d / 2 + r / o.scale
  })
// In the way of its door: the first 14 m out from the steps.
export const approach = (x, z, r) =>
  greatWay(x, z, r) ||
  landmarks.some((o) => {
    const [u, v] = inside(o, x, z).map((n) => n * o.scale)
    return Math.abs(u - o.arrive[0] * o.scale) < 5 + r && v > 0 && v < o.arrive[1] * o.scale + 14 + r
  })
export function deck(x, z) {
  if (!greats.length && (x > west[1] || x < west[0])) return 0 // all three are here
  const o = landmarkAt(x, z)
  if (!o) return 0
  if (o.great) return Math.max(o.pit ? -9 : 0, o.base + floorAt(o, uAt(o, x, z), vAt(o, x, z)) - elevation(x, z)) // (its rooms may lie under the ground)
  const h = floors[o.id](uIn(o, x, z), vIn(o, x, z)) * o.scale
  return o.base === undefined ? h : Math.max(0, o.base + h - elevation(x, z))
}
// Whole-metre cells a landmark blocks.
export function solidCells(o) {
  const out = []
  for (let x = Math.ceil(o.x - o.reach); x <= o.x + o.reach; x++) for (let z = Math.ceil(o.z - o.reach); z <= o.z + o.reach; z++) if (solidAt(o, x, z)) out.push([x, z])
  return out
}
// The ground before the Tabularium's door: the slope that climbed past its left end is eased back, so the door, the
// fire bowls and the paving stand clear. By the wall's far left corner the old slope is as it was.
export function grade() {
  const o = landmark.records,
    r = 45
  for (let j = Math.floor(rowAt(o.z - r)); j <= rowAt(o.z + r); j++)
    for (let i = Math.floor(colAt(o.x - r)); i <= colAt(o.x + r); i++) {
      const [u, v] = inside(o, xOf(i), zOf(j)).map((n) => n * o.scale)
      if (v < -2 || v > 15 || u > 22) continue
      const along = clamp((u + 24) / 8, 0, 1), // 0 at the slope, 1 from 16 m left of the middle
        out = clamp((15 - v) / 7, 0, 1) // 1 up to 8 m from the wall's line, 0 before the street
      const t = along * along * (3 - 2 * along) * out * out * (3 - 2 * out),
        k = j * GRID.width + i
      contour[k] = Math.round(contour[k] * (1 - t) + o.base * GRID.up * t)
    }
}
// What the street camera takes each building for: boxes in its own metres [u, v, width, depth, from, to, turn?].
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f(((i + 0.5) * 2 * Math.PI) / n, r))
export const boxes = {
  portunus: [
    [0, -6.1, 11.9, 13.4, -1, 15.6],
    [0, 4.2, 12, 7.3, 10.7, 15.6],
    ...[-4.775, -1.592, 1.592, 4.775].map((u) => [u, 6.71, 0.9, 0.9, 2.5, 10.8]),
    ...[-4.775, 4.775].map((u) => [u, 3.652, 0.9, 0.9, 2.5, 10.8]),
    ...[-5.13, 5.13].map((u) => [u, 10.2, 1.4, 5.2, -1, 2.5]),
  ],
  hercules: [
    ...[0, 1, 2, 3].map((i) => [0, 0, 10, 4.1, -1, 12, (i * Math.PI) / 4]),
    ...[0, 1, 2, 3].map((i) => [0, 0, 16.6, 6.9, 11.7, 15, (i * Math.PI) / 4]),
    ...[0, 1, 2, 3].map((i) => [0, 0, 9, 3.7, 15, 17.6, (i * Math.PI) / 4]),
    ...ring(20, 7.4, (a, r) => [r * Math.sin(a), r * Math.cos(a), 0.85, 0.85, 1, 11.8, a]),
  ],
  records: [
    [0, -0.2, 75, 15.6, -9, 22.6],
    [0, -0.6, 72.6, 12.6, 22.6, 31],
  ],
}
