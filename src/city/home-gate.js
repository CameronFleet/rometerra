// The way home of the bigger city: a plain arch of the old wall's stone between the Porta Fontinalis and Caesar's Forum, with a big gate in it.
// It is always shut. Only while the page around the game has a way home here (rome.home, index.html) does it stand open, and for Lucius alone:
// everybody else, and every way through the city, treats it as closed (world.js). Invented; not one of the city's sights. No three.js here:
// home-gate-view.js draws it, tools/landmarks/home-gate.mjs makes its stone.
// Its own frame: u along the wall, v through it, + towards the city; metres from the middle of the opening, on the ground.
import { gateBoxes } from '../../tools/street/plan/gates.js'

// r: half the opening; spring, rise: its straight sides and the arc over them. Its ends run into the stone of its two neighbours.
export const D = { r: 5.5, spring: 2.9, rise: 4, ring: 0.8, z0: -1.5, z1: 1.5, xl: -11.3, xr: 8.95, top: 8.6, course: 0.95, block: 2.1 }
const yaw = 5.672, s = Math.sin(yaw), c = Math.cos(yaw)
const mid = (D.xl + D.xr) / 2
// (as a landmark, for the lens: landmark-view.js cameraBoxes, view.js)
export const homeGate = { id: 'home-gate', x: -68, z: -163, yaw, s, c, scale: 1, base: 0, w: 2 * Math.max(-D.xl, D.xr), d: 3.6, h: D.top + 0.46, boxes: gateBoxes(D) }
export const within = (x, z) => { const a = x - homeGate.x, b = z - homeGate.z; return [a * c - b * s, a * s + b * c] }
export const without = (u, v) => ({ x: homeGate.x + u * c + v * s, z: homeGate.z - u * s + v * c })

// Closed for everybody: the wall from end to end, and a strip behind the opening, as far as he goes himself. [u, v, w, d]
export const closed = [[mid, 0, D.xr - D.xl, D.z1 - D.z0], [0, -2.35, 12, 1.7]]
// Kept clear in front of it: nobody stops here (world.js `working`), and nothing grows or stands here (city-plan.js). Metres from the gate.
export const forecourt = (u, v) => Math.abs(u) <= 6.2 && v >= 0 && v <= 12.75 // (whole metres are asked for: a little more than the 11 by 12 m)
export const clear = [[0, 5, 6.5], [0, 13, 6.5], [0, 20, 6.5]].map(([u, v, r]) => { const p = without(u, v); return [p.x, p.z, r] })

// How far he goes while it stands open: this wide either side of the middle, and this far through.
export const WIDE = 5, FAR = -2.5
const FRONT = 3.4, NEAR = 4 // where one stands before it; how near a way home has to be to be this one
let open = false
export const isOpen = () => open
export const opensFor = (q) => !!q && Math.hypot(q.x - homeGate.x, q.z - homeGate.z) <= NEAR
export const setOpen = (on) => (open = !!on)
const most = (u, w) => Math.max(-w, Math.min(w, u))
// Is this place in the gate? Then the free ground that belongs to it is before the gate, on the city's side (world.js nearest).
export const inGate = (p) => { const [u, v] = within(p.x, p.z); return Math.abs(u) < 6.6 && v > -4 && v < 2.8 }
export const before = (p) => without(most(within(p.x, p.z)[0], WIDE - 0.5), FRONT)
// ---- For Lucius alone (main.js), and only while it is open.
// His step from p to q (movement.js step): `walk` is the city's ground, step(open) takes it over the ground it is given.
export function throughGate(p, walk, step) {
  const [u0, v0] = within(p.x, p.z), inside = Math.abs(u0) <= WIDE + 0.01 && v0 >= FAR - 0.01 && v0 <= D.z1
  if (!open || Math.abs(u0) > 16 || Math.abs(v0) > 16 || !(inside || v0 > D.z1)) return step(walk) // (nobody comes in from behind)
  const q = step((x, z) => { if (walk(x, z)) return true; const [u, v] = within(x, z); return Math.abs(u) <= WIDE + 2.5 && v >= FAR - 2.5 && v < 2.8 }) // (more ground than he may stand on, so that no corner beside him holds him up; where he may be is said below)
  if (!q) return q
  const [u, v] = within(q.x, q.z), free = walk(Math.round(q.x), Math.round(q.z))
  if (free && !(v < FAR && Math.abs(u) < 8)) return q
  if (!inside && Math.abs(u) > WIDE + 0.01 && Math.abs(u0) > WIDE + 0.01) { // along the pier's face: he stays before it
    const to = without(u, Math.max(v, v0))
    return walk(Math.round(to.x), Math.round(to.z)) ? to : null
  }
  return without(most(u, WIDE), Math.max(FAR, v))
}
// Near enough that his way is straight in: no arrow round a corner, no helping hand (way.js).
export const straightIn = (p) => { const [u, v] = within(p.x, p.z); return open && Math.abs(u) <= WIDE && v >= FAR - 0.01 && v < 9 }
// Lucius's way to a goal in the gate: before it, and while it is open right through. journey(a, b): the city's own way.
export function wayIn(p, goal, journey) {
  const [u, v] = within(p.x, p.z), steps = open && Math.abs(u) <= WIDE && v >= FAR - 0.01 && v < 6 ? [] : journey(p, before(goal))
  return steps && open ? [...steps, farSide(goal)] : steps
}
// The last step of a way whose goal is the gate: right through it.
export const farSide = (q) => without(most(within(q.x, q.z)[0], WIDE - 0.5), FAR)
// A tap into the open gate, looked at from the city: { x, z, away } or null. o, d: the lens and the way the line goes.
export function tapped(o, d) {
  if (!open) return null
  const [, v] = within(o.x, o.z), along = d.x * s + d.z * c
  if (v <= 0 || along >= 0) return null
  const t = -v / along, x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t, [u] = within(x, z)
  if (y < 0 || Math.abs(u) > D.r || !clearAt(u, y)) return null
  return { x, z, away: t }
}
const R = (D.r ** 2 + D.rise ** 2) / (2 * D.rise)
const clearAt = (u, y) => y <= D.spring + D.rise - R + Math.sqrt(R * R - u * u)
