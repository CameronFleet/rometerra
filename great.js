// The great buildings of the bigger city that Lucius can walk into (map 2 only): where each stands, how high its floor
// is, what is solid, and what is its room. Shapes come from the models' own plans (tools/street/plan), so floor and stone
// agree; places from the city's plan (city-plan.js). No three.js here. great-view.js draws them; landmarks.js answers for
// them together with the three smaller landmarks.
//
// The room is drawn only once it has been fetched. Until then its doors are shut: `barred` keeps Lucius out. The ground
// inside is open in the walking grid all the time, so routes and saves in there stay good.
import { PLAN } from './city-plan.js'
import pantheon, { D, height as pantheonFloor } from './tools/street/plan/pantheon.js'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const define = {
  pantheon: {
    name: 'Pantheon',
    plan: pantheon,
    plot: [22.9, 33.8], // half its width and depth, steps and all
    height: pantheonFloor,
    // A flight rises in a straight line through the middle of each tread.
    slope: (u, v) => {
      const s = v - D.z0 - D.edge
      return s > -0.25 && s < D.steps * D.tread && Math.abs(u) < D.wide ? D.floor * clamp(1 - (s + 0.25) / (D.steps * D.tread), 0, 1) : null
    },
    // Inside: past the bronze doors.
    room: (u, v) => { const t = v - D.z0; return (Math.abs(u) < D.hall && t > 0 && t < D.doorOut + 0.1) || Math.hypot(u, t) < D.wall },
    // How far in, 0 to 1: the light changes over the length of the way in.
    into: (u, v) => { const t = v - D.z0; return Math.abs(u) < D.hall && t > 0 ? 1 - smooth(t, D.room - 1, D.doorOut + 1.5) : Math.hypot(u, t) < D.wall ? 1 : 0 },
    gate: (u, v) => { const t = v - D.z0; return (Math.abs(u) < D.hall && t > 0 && t < D.doorOut + 0.8) || Math.hypot(u, t) < D.wall },
    step: [0, D.z0 + D.doorOut + 2.5], // where he waits when the doors are shut
    door: [0, D.z0 + D.doorOut],
    venue: [0, -5],
    arrive: [0, 37],
    ceiling: (u, v) => { const t = v - D.z0; return t > D.room - 0.5 && Math.abs(u) < D.hall ? D.floor + (t > D.doorIn - 2 ? D.doorHigh : D.frameHigh) : 99 },
    outer: 'outside',
    inner: 'within',
    // Metres from its walls to the lens: the full version is drawn from here, and sent for this much sooner.
    draw: { outside: 110, within: 60 },
    sooner: 60,
  },
}
export const greats = PLAN
  ? Object.entries(define).map(([id, it]) => {
      const to = PLAN.landmarks.find((q) => q.id === id)
      const o = { id, great: true, scale: 1, ...it, x: to.x, z: to.z, yaw: to.yaw, base: to.floor, w: to.w, d: to.d, h: to.h, c: Math.cos(to.yaw), s: Math.sin(to.yaw) }
      o.reach = Math.hypot(...o.plot) + 3
      o.boxes = it.plan.boxes.outside
      return o
    })
  : []
export const great = Object.fromEntries(greats.map((o) => [o.id, o]))
export const within = (o, x, z) => [(x - o.x) * o.c - (z - o.z) * o.s, (x - o.x) * o.s + (z - o.z) * o.c]
export const without = (o, u, v) => ({ x: o.x + u * o.c + v * o.s, z: o.z + v * o.c - u * o.s })
// Whose plot is this?
export function greatAt(x, z) {
  for (const o of greats) {
    if (Math.abs(x - o.x) > o.reach || Math.abs(z - o.z) > o.reach) continue
    const [u, v] = within(o, x, z)
    if (Math.abs(u) < o.plot[0] && Math.abs(v) < o.plot[1]) return o
  }
  return null
}
export const greatNear = (x, z, r) => greats.some((o) => { const [u, v] = within(o, x, z); return Math.abs(u) < o.plot[0] + r && Math.abs(v) < o.plot[1] + r })
export const greatWay = (x, z, r) => greats.some((o) => { const [u, v] = within(o, x, z); return Math.abs(u - o.arrive[0]) < 8 + r && v > 0 && v < o.arrive[1] + 14 + r })
// The floor above the building's foot. Beside a wall, where the plan has nobody standing, the floor next to it.
const RING = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 4, r = 0.35 * (1 + (i >> 3)); return [r * Math.sin(a), r * Math.cos(a)] })
export function floorAt(o, u, v) {
  const s = o.slope(u, v)
  if (s !== null) return s
  const h = o.height(u, v)
  if (h !== null) return h
  for (const [a, b] of RING) {
    const n = o.height(u + a, v + b)
    if (n !== null) return n
  }
  return 0
}
// The room he is in, or null.
export function roomIn(x, z) {
  const o = greatAt(x, z)
  return o?.room(...within(o, x, z)) ? o : null
}
// Whole-metre cells nobody can stand on: walls, and the brink of a floor that is a jump above the ground beside it.
export function greatCells(o) {
  const out = [], r = Math.ceil(o.reach), jump = o.jump ?? 0.5
  const at = (x, z) => { const [u, v] = within(o, x, z); return o.slope(u, v) ?? o.height(u, v) }
  for (let x = Math.floor(o.x) - r; x <= o.x + r; x++)
    for (let z = Math.floor(o.z) - r; z <= o.z + r; z++) {
      const [u, v] = within(o, x, z)
      if (Math.abs(u) > o.plot[0] + 1 || Math.abs(v) > o.plot[1] + 1) continue
      const h = at(x, z)
      if (h === null || NEXT.some(([a, b]) => { const n = at(x + a, z + b); return n !== null && h - n > jump })) out.push([x, z])
    }
  return out
}
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
// Buildings whose doors are shut now (great-view.js opens them once the room is there to see).
export const shut = new Set()
const beyond = (p) => { const o = shut.size && greatAt(p.x, p.z); return !!o && shut.has(o.id) && o.gate(...within(o, p.x, p.z)) }
// Would going from p to q take him through a shut door?
export const barred = (p, q) => beyond(q) && !beyond(p)
// Someone whose place is behind a shut door (a save made in there): the step outside, or null.
export function doorstep(p) {
  if (!beyond(p)) return null
  const o = greatAt(p.x, p.z), q = without(o, ...o.step)
  return { x: Math.round(q.x), z: Math.round(q.z) }
}
// How much the sun through the roof lights someone here: 0 to 1.
export function sunlit(o, x, z) {
  const sun = o.plan.inside.sun
  if (!sun) return 0
  const [u, v] = within(o, x, z)
  return 1 - smooth(Math.hypot(u - sun.at[0], v - sun.at[1]), sun.radius - 0.4, sun.radius + 0.35)
}
