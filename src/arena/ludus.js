// The Ludus Magnus on the bigger map: an oval arena with its ring of seats inside a square court, as the map draws it. What is
// drawn (kit-arenas.js), where one can walk (architecture.js) and the map's picture (atlas-paint.js) all go by ON: false, and the
// old yard comes back whole, with its own walls, ground and picture.
import { PLAN } from '../city/city-plan.js'
export const ON = true
export const stands = (o) => ON && !!PLAN && o.style === 'ludus'
// In the lot's own metres (x to the right, z to the front), half measures. earth: the level ground round the sand, where the
// spars are fought (their ring is 11.5 m, bout-view.js); out: the curved wall's outer face; way: the way in at the front; four
// covered ways lead under the seats to the corner courts, straight out from the middle.
export const RING = { sand: [13.2, 7.125], earth: [17.7, 11.8], out: [28.125, 18.75], way: 3.8, turn: (51.5 * Math.PI) / 180, half: 1.6 }
export const COLUMNS = [[24.4, 14.9], [24.4, 11.2], [21, 14.9]], FOUNTAIN = [22.2, 12.6], POST = 16.1 // (in each corner, mirrored; a post at either end)
const [A, B] = RING.earth, [X, Z] = RING.out, l = Math.hypot(X * Math.cos(RING.turn), Z * Math.sin(RING.turn))
export const OUT = [(X * Math.cos(RING.turn)) / l, (Z * Math.sin(RING.turn)) / l] // the way a covered way runs
export const aside = (u, v) => Math.abs(Math.abs(u) * OUT[1] - Math.abs(v) * OUT[0]) // metres from the middle of the nearest one
const BODY = 0.42 // as architecture.js keeps him off a wall
const by = (u, v, p, r) => Math.hypot(u - p[0], v - p[1]) < r + BODY
// Is (u, v) closed? null: outside this, where the court's outer walls stand as they always have.
export function closed(u, v) {
  if (Math.abs(u) > 26.5 || v < -17.3 || v > 16.6) return null
  const a = Math.abs(u), b = Math.abs(v)
  if (Math.hypot(u / (A - BODY), v / (B - BODY)) >= 1 && Math.hypot(u / (X + BODY), v / (Z + BODY)) <= 1) return !(v > 0 && a < RING.way - BODY) && aside(u, v) >= RING.half - BODY
  return COLUMNS.some((p) => by(a, b, p, 0.36)) || by(a, b, FOUNTAIN, 0.8) || by(a, v, [POST, 0], 0.75)
}
