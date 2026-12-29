// The part of the bigger city that its plan has turned (22 Dec 2026: the Roman Forum, 21 degrees clockwise, to lie as the
// ruins do). Everything placed there by hand goes through the one function here, so nobody has numbers of their own for it:
// people, quest spots, shrines, the dog's places, cameras, and old saves. Today's city, or a plan that turns nothing: each
// point comes back as it was. The turn itself is in the plan (city-plan.js, `turn`).
import { PLAN } from './city-plan.js'
import { city } from '../map/extent.js'

const T = PLAN?.turn
const c = T ? Math.cos(T.yaw) : 1, s = T ? Math.sin(T.yaw) : 0
// Was this point, in the city as it lay before (its own metres), in the part that turns?
export function turns(x, z) {
  if (!T) return false
  let inside = false
  for (let i = 0, j = T.area.length - 1; i < T.area.length; j = i++) {
    const [a, b] = T.area[i], [p, q] = T.area[j]
    if (b > z !== q > z && x < ((p - a) * (z - b)) / (q - b) + a) inside = !inside
  }
  return inside
}
// The same point turned, wherever it is: for things that belong to the Forum but start or end outside it (a road, a camera).
export const round = (x, z) => (T ? [T.about[0] + (x - T.about[0]) * c + (z - T.about[1]) * s, T.about[1] - (x - T.about[0]) * s + (z - T.about[1]) * c] : [x, z])
// (Back again, wherever it is.)
export const unround = (x, z) => (T ? [T.about[0] + (x - T.about[0]) * c - (z - T.about[1]) * s, T.about[1] + (x - T.about[0]) * s + (z - T.about[1]) * c] : [x, z])
// And back again, for a point that has been turned (an old build must find its save where that place used to be).
export function unturned(x, z) {
  if (!T) return [x, z]
  const a = x - T.about[0], b = z - T.about[1], X = T.about[0] + a * c - b * s, Z = T.about[1] + a * s + b * c
  return turns(X, Z) ? [X, Z] : [x, z]
}
export const turned = (x, z) => (turns(x, z) ? round(x, z) : [x, z])
export const YAW = T ? T.yaw : 0 // what a direction in there gains
export const yawAt = (x, z, yaw = 0) => (turns(x, z) ? yaw + T.yaw : yaw)
// A place written in the first map's metres: [x, z] where it is now. Whole metres stay whole.
export function placed(x, z) {
  const X = city(x), Z = city(z)
  if (!turns(X, Z)) return [X, Z]
  const whole = Number.isInteger(X) && Number.isInteger(Z)
  return round(X, Z).map((n) => (whole ? Math.round(n) : Math.round(n * 10) / 10))
}
export const direction = ([x, z]) => (T ? [x * c + z * s, z * c - x * s] : [x, z]) // (a way to go, not a place)
export const at = (x, z) => { const [X, Z] = placed(x, z); return { x: X, z: Z } }
// The same for a thing with x and z: changes it and hands it back (as settle() in extent.js, turned as well).
export const lay = (o) => Object.assign(o, at(o.x, o.z))
