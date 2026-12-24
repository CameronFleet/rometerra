// The baths of Constantine, Trajan, Nero, Agrippa and Philip, from outside (tools/street/models/kit-bigbaths.js, kit-view.js). Their rooms
// are the game's own (art.js monument, thermae.js): those are drawn while he is in there, these while he isn't. Nothing here closes any ground.
import { PLAN } from './city-plan.js'
// One line for each: false gives the old drawing back, outside and in.
export const on = {
  constantine: true,
  trajan: true,
  neronis: true,
  agrippa: true,
  philip: true,
}
// The gate, in the lot's own metres: z where the front wall stands, r half the way through it, U half the hall drawn behind it, D how deep that is.
export const GATES = {
  constantine: { z: 79.2, r: 4.65, U: 14, D: 14 },
  trajan: { z: 64.5, r: 7.2, U: 13.3, D: 14 },
  neronis: { z: 33.44, r: 10.3, U: 16.9, D: 14 },
  agrippa: { z: 36.08, r: 5.27, U: 8.3, D: 13.5 },
  philip: { z: 23.44, r: 3.87, U: 6.1, D: 12 },
}
export const has = (id) => !!PLAN && !!on[id]
// What stops the lens and a tap: [x, z, w, d, from, to]. The gate and the hall behind it stay free.
const two = (x, z, w, d, from, to) => [[x, z, w, d, from, to], [-x, z, w, d, from, to]]
const gate = (id, wide, back, tall, arch) => { const { z, r, U } = GATES[id]; return [...two((r + wide) / 2, z - 0.8, wide - r, 1.6, 0, tall), ...two((U + wide) / 2 + 0.05, z - back / 2 - 0.8, Math.max(0.3, wide - U), back - 1.6, 0, tall), [0, z - back / 2, 2 * wide, back, arch, tall]] }
const ring = (x, front, back, d, h) => [...two(x - d / 2, (front - back) / 2, d, front + back, 0, h), [0, -back + d / 2, 2 * (x - d), d, 0, h]]
const BOXES = {
  constantine: [...ring(68.7, 79.2, 81.1, 10, 11.4), ...two(42.4, 75, 52, 11, 0, 12), ...gate('constantine', 16.2, 15.2, 14, 11.3), [-11.8, 76, 6, 4, 14, 20], [11.8, 76, 6, 4, 14, 20], [0, 38, 72, 32, 0, 13.5], [0, 38, 37, 37, 13.5, 25], [0, 38, 26, 26, 25, 36], [0, -14, 28, 60, 0, 19], [0, -14, 18, 60, 19, 25.5], ...two(22, -14, 16, 60, 0, 11)],
  trajan: [...ring(93, 64.5, 69.2, 11, 12), ...two(21.5, 59, 16, 11, 0, 12), ...two(42.3, 58, 26, 13, 0, 21.5), ...two(74, 59, 38, 11, 0, 12), ...two(32, 66.9, 3, 3.6, 0, 19), ...two(52.6, 66.9, 3, 3.6, 0, 19), ...gate('trajan', 13.9, 15.2, 16.6, 13.3), [0, 29, 34, 30, 0, 22], [0, -4, 74, 30, 0, 26], [0, -4, 74, 18, 26, 32], ...two(53, -4, 22, 22, 0, 18)],
  neronis: [...ring(54.3, 33.44, 34.05, 8, 13), ...two(35.7, 29.4, 37, 8, 0, 13), ...gate('neronis', 17.5, 14.8, 17.6, 14.8), [0, 26, 18, 15, 17.6, 23], [0, 3, 62, 20, 0, 18], [0, -16.4, 26, 20, 0, 17]],
  agrippa: [...ring(27.45, 36.08, 36.8, 6, 10.2), ...two(18, 33, 19, 6, 0, 10.2), ...gate('agrippa', 8.9, 7, 10.9, 7.9), [0, 13.5, 22, 31, 8, 21], [0, 13.5, 31, 22, 8, 21], [0, 13.5, 20, 20, 21, 27], ...two(14.5, -16, 11, 20, 0, 11.5)],
  philip: [...ring(20, 23.44, 23.7, 5, 8.6), ...two(13.2, 21, 13.6, 5, 0, 8.8), ...gate('philip', 6.7, 12.2, 11, 7.4), [0, 1, 16, 20, 0, 15.5], [-10.5, -14.5, 9, 9, 0, 12], [10.4, 3, 2.4, 9, 4, 24]],
}
export const places = () => PLAN.landmarks.filter((q) => has(q.id)).map(({ id, x, z, yaw }) => {
  const { z: v, U, D } = GATES[id], parts = [{ k: 'bigbath-' + id }]
  // (The two largest are two pieces: what lies behind the front takes its near version from closer by.)
  if (/^(constantine|trajan)$/.test(id)) parts.push({ k: `bigbath-${id}-back`, small: 1.7 })
  return { id, name: id, x: Math.round(x), z: Math.round(z), yaw, parts, boxes: BOXES[id], taps: [[0, v - D / 2, 2 * U, D, 0, 0.08]] }
})
// Is he to see the rooms (true) or the new house? He in the lot at (u, v), the lens at (eu, ev), all in its own metres; was: what he saw
// a moment ago. The house keeps up a hall behind its gate, as deep as the lens can hang behind him, and it is changed for the rooms once
// the lens itself has come in through the gate, or he has gone to that hall's end or side. Each border has half a metre of slack both ways.
export function within({ w, d }, { z, U, D }, u, v, eu, ev, was) {
  const s = was ? 0.6 : -0.6
  if (Math.abs(u) > w / 2 || Math.abs(v) > d / 2) return false
  if (v < z - D + 1.6 + s || (v < z - 1.6 && Math.abs(u) > U - 1 - s)) return true
  return ev < z - 1.2 + s && Math.abs(eu) < w / 2 && ev > -d / 2
}
