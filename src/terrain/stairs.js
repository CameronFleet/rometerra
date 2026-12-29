// The bigger city's public stairs (city-plan.js: roads that are steps from end to end). Pure.
// Under a stair the ground is a smooth ramp, a little below the treads, so walking, routes, saves and other players know
// nothing of steps; what is drawn (paving.js) and where feet, shadows and the dog are put (viae.js lift) is the step itself.
import { PLAN } from '../city/city-plan.js'
export const RISE = 1.95 / 12, // (the stair kit's flight: a dozen steps, 1.95 m up over 4.8 m)
  FLIGHT = 12,
  LANDING = 1.6, // metres
  UNDER = 0.3, // how far the ground lies below the ramp through the treads
  WALL = 0.4 // the side walls' thickness
const levels = (y0, y1) => Math.max(1, Math.round(Math.abs(y1 - y0) / RISE))
// One stair: { half, len, segs, runs: [{ s0, s1, y0, y1 }], steps: [{ s0, s1, y }] } (s: metres from its foot along the line)
export function stairOf({ key, pts, y, half, own }) {
  const segs = []
  let len = 0
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1], [X, Z] = pts[i], l = Math.hypot(X - x, Z - z)
    if (l < 0.05) continue
    segs.push({ x, z, l, s: len, dx: (X - x) / l, dz: (Z - z) / l, y0: y[i - 1], y1: y[i] })
    len += l
  }
  // Level at every bend, so that no step is a wedge.
  const edge = own ? 0 : 0.4 // (a stair with its own heights comes with its landings)
  const flat = [[0, edge, segs[0].y0]]
  for (let i = 1; i < segs.length; i++) {
    const a = segs[i - 1], b = segs[i], turn = Math.acos(Math.min(1, a.dx * b.dx + a.dz * b.dz))
    const r = turn > 0.12 && !(own && Math.abs(a.y1 - a.y0) + Math.abs(b.y1 - b.y0) < 0.05) && !(own && (Math.abs(a.y1 - a.y0) < 0.05 || Math.abs(b.y1 - b.y0) < 0.05)) ? Math.min(half * Math.tan(turn / 2) + 0.3, a.l * 0.45, b.l * 0.45) : 0
    flat.push([b.s - r, b.s + r, b.y0])
  }
  flat.push([len - edge, len, segs.at(-1).y1])
  const runs = [], steps = []
  // kit: what the kit has for a run (hill-kit.js): a flight of 12 or 8 steps, or a straight landing. The rest paving.js draws.
  const straight = (s0, s1) => !segs.some((q) => q.s > s0 + 0.05 && q.s < s1 - 0.05)
  // bend: a landing on which the stair turns is one piece, its corners cut on the slant (paving.js).
  const bends = segs.slice(1).filter((b, i) => { const a = segs[i]; return own && Math.acos(Math.min(1, a.dx * b.dx + a.dz * b.dz)) > 0.12 && Math.abs(a.y1 - a.y0) + Math.abs(b.y1 - b.y0) < 0.05 }).map((b) => b.s)
  const level = (s0, s1, h) => s1 - s0 > 0.01 && (runs.push({ s0, s1, y0: h, y1: h, ...(s1 - s0 > 0.9 && straight(s0, s1) && { kit: 'land' }) }), steps.push({ s0, s1, y: h }))
  flat.forEach(([a, b, h], i) => {
    level(a, b, h)
    const next = flat[i + 1]
    if (!next) return
    // The climb to the next level place, in flights of a dozen with a landing between.
    const n = Math.abs(next[2] - h) < 0.05 ? 0 : levels(h, next[2]),
      room = next[0] - b,
      flights = Math.max(1, Math.min(Math.ceil(n / FLIGHT), Math.floor((room - n * 0.24) / LANDING) + 1)),
      deep = n ? (room - (flights - 1) * LANDING) / n : 0,
      up = n ? (next[2] - h) / n : 0
    if (!n) return level(b, next[0], h)
    let s = b, at = h
    for (let f = 0; f < flights; f++) {
      // Dozens, and as many flights of eight as make the number up.
      const short = (flights * FLIGHT - n) / 4, whole = Number.isInteger(short) && short <= flights
      const count = whole ? (f < flights - short ? 12 : 8) : Math.floor((n * (f + 1)) / flights) - Math.floor((n * f) / flights)
      runs.push({ s0: s, s1: s + count * deep, y0: at, y1: at + count * up, ...((count === 12 || count === 8) && straight(s, s + count * deep) && { kit: count }) })
      // (Going down, a tread lies at the height it leaves; the ground is never above it.)
      for (let k = 0; k < count; k++) steps.push({ s0: s + k * deep, s1: s + (k + 1) * deep, y: at + (up > 0 ? k + 1 : k) * up })
      s += count * deep
      at += count * up
      if (f < flights - 1) level(s, s + LANDING, at), (s += LANDING)
    }
  })
  for (const s of bends) {
    const k = runs.findIndex((r) => Math.abs(r.s1 - s) < 0.01 && r.y0 === r.y1), j = steps.findIndex((r) => Math.abs(r.s1 - s) < 0.01)
    if (k < 0 || runs[k + 1]?.y0 !== runs[k].y0 || runs[k + 1].y1 !== runs[k].y0) continue
    const { s0, y0 } = runs[k], { s1 } = runs[k + 1]
    runs.splice(k, 2, { s0, s1, y0, y1: y0, bend: s })
    steps.splice(j, 2, { s0, s1, y: y0, bend: s })
  }
  return { key, half, len, segs, runs, steps }
}
export const stairs = PLAN ? PLAN.roads.filter((r) => r.stairs).map(stairOf) : []
export const rampAt = (o, s) => {
  const r = o.runs.find((q) => s <= q.s1) || o.runs.at(-1)
  return r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, (s - r.s0) / (r.s1 - r.s0 || 1)))
}
// The point off metres to the side of a stair's bend, where the two sides meet.
export function cornerOn(o, s, off) {
  const b = o.segs.find((q) => Math.abs(q.s - s) < 0.01), a = o.segs[o.segs.indexOf(b) - 1], nx = -a.dz - b.dz, nz = a.dx + b.dx, k = (2 * off) / (nx * nx + nz * nz)
  return { x: b.x + nx * k, z: b.z + nz * k }
}
// The point s metres along, and the way across.
export function pointOn(o, s) {
  const q = o.segs.findLast((k) => k.s <= s) || o.segs[0], t = s - q.s
  return { x: q.x + q.dx * t, z: q.z + q.dz * t, dx: q.dx, dz: q.dz }
}
// The stretches that could count for a place, in their usual order: by 32 m squares, each with every stretch that comes within
// HAND metres of it beyond the stair's own sides. (Asked hundreds of thousands of times as the city loads.) Further off: all.
const HAND = 5, SIDE = 32, squares = new Map(), none = [], every = stairs.flatMap((o) => o.segs.map((q) => [o, q]))
for (const it of every) {
  const [o, q] = it, r = o.half + HAND, X = q.x + q.dx * q.l, Z = q.z + q.dz * q.l
  for (let i = Math.floor((Math.min(q.x, X) - r) / SIDE); i <= Math.floor((Math.max(q.x, X) + r) / SIDE); i++)
    for (let j = Math.floor((Math.min(q.z, Z) - r) / SIDE); j <= Math.floor((Math.max(q.z, Z) + r) / SIDE); j++) {
      const k = i * 65536 + j
      squares.has(k) ? squares.get(k).push(it) : squares.set(k, [it])
    }
}
export const flightsBy = (x, z, more) => (more > HAND ? every : squares.get(Math.floor(x / SIDE) * 65536 + Math.floor(z / SIDE)) || none)
// Where a place is on a stair: { o, s, off } or null. more: metres beyond its sides that still count.
export function onStair(x, z, more = 0) {
  let best = null
  for (const [o, q] of flightsBy(x, z, more)) {
    const t = (x - q.x) * q.dx + (z - q.z) * q.dz
    if (t < -o.half || t > q.l + o.half) continue
    const at = Math.max(0, Math.min(q.l, t)), off = Math.hypot(x - q.x - at * q.dx, z - q.z - at * q.dz)
    if ((q.s === 0 && t < 0) || (q === o.segs.at(-1) && t > q.l)) continue
    if (off <= o.half + more && (!best || off < best.off)) best = { o, s: q.s + at, off }
  }
  return best
}
// On a stair, or within so many metres of one, its ends included: nothing is stood there.
export const nearStair = (x, z, more = 3) => flightsBy(x, z, more).some(([o, q]) => {
  const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
  return Math.hypot(x - q.x - t * q.dx, z - q.z - t * q.dz) < o.half + more
})
// The slope through a stair's treads at a place: { y, dx, dz, rise } (rise: metres up for each metre along dx, dz), or null.
export function slopeAt(x, z) {
  const on = stairs.length ? onStair(x, z) : null
  if (!on) return null
  const { dx, dz } = pointOn(on.o, on.s), a = Math.max(0, on.s - 0.4), b = Math.min(on.o.len, on.s + 0.4)
  return { y: rampAt(on.o, on.s), dx, dz, rise: (rampAt(on.o, b) - rampAt(on.o, a)) / (b - a) }
}
// The height of the step at a place, or null.
export function stepAt(x, z) {
  if (!stairs.length) return null
  const on = onStair(x, z)
  if (!on) return null
  const list = on.o.steps
  let a = 0, b = list.length - 1
  while (a < b) { const m = (a + b) >> 1; if (list[m].s1 < on.s) a = m + 1; else b = m }
  return list[a].y
}
