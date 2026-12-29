// The baths of Constantine, Trajan, Nero, Agrippa and Philip, from outside (tools/street/models/kit-bigbaths.js, kit-view.js). Their rooms
// are the game's own (art.js monument, thermae.js): those are drawn while he is in there, these while he isn't. Nothing here closes any ground.
import { PLAN } from '../city/city-plan.js'
const ON = true // all the baths here at once
// One line for each: false gives the old drawing back, outside and in.
export const on = {
  constantine: ON,
  trajan: ON,
  neronis: ON,
  agrippa: ON,
  philip: ON,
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
// Where people belong, for the figures that move: x, z, yaw in the lot's own metres and turn (yaw 0 looks out of the front), y the floor
// or the seat above the lot's middle. Nothing is drawn for them here, and nobody who stands still may stand there.
export const people = [
  { id: 'constantine-guard-1', building: 'constantine', x: 7.8, z: 80.3, yaw: 0, y: 0, does: 'guard', look: { dress: 'tunic', c: 0xa8402f }, first: true }, // a belt and a staff
  { id: 'constantine-sell-1', building: 'constantine', x: 9.3, z: 79.8, yaw: 0, y: 0, does: 'sell', look: { dress: 'tunic', c: 0xd9a441 }, first: true }, // a green cloak
  { id: 'constantine-wait-1', building: 'constantine', x: 10.7, z: 80.5, yaw: -0.9, y: 0, does: 'wait', look: { dress: 'long', c: 0xf0e2c0 } }, // for bathing; a pale blue cloth over it
  { id: 'constantine-towels-1', building: 'constantine', x: 11.6, z: 79.9, yaw: 0.2, y: 0, does: 'towels', look: { dress: 'tunic', c: 0xf4ead2 } }, // folded towels on the arm
  { id: 'constantine-serve-1', building: 'constantine', x: 69.06, z: 18.02, yaw: 1.67, y: 0, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a }, first: true }, // for work
  { id: 'constantine-sit-1', building: 'constantine', x: 69, z: -5.64, yaw: 1.67, y: 0.56, does: 'sit', with: ['constantine-sit-2', 'constantine-sit-3'], look: { dress: 'tunic', c: 0x2f6f8c } },
  { id: 'constantine-sit-2', building: 'constantine', x: 69, z: -6.59, yaw: 1.22, y: 0.56, does: 'sit', with: ['constantine-sit-1', 'constantine-sit-3'], look: { dress: 'tunic', c: 0xa8402f } },
  { id: 'constantine-sit-3', building: 'constantine', x: 69, z: -8.44, yaw: 1.67, y: 0.56, does: 'sit', with: ['constantine-sit-1', 'constantine-sit-2'], look: { dress: 'tunic', c: 0xd9a441, hair: 0xb8b4aa } },
  { id: 'constantine-serve-2', building: 'constantine', x: 26.92, z: -81.46, yaw: 3.24, y: -7.9, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a } }, // for work
  { id: 'constantine-sit-4', building: 'constantine', x: -14.36, z: -81.4, yaw: 3.24, y: -7.44, does: 'sit', with: ['constantine-sit-5', 'constantine-sit-6'], look: { dress: 'tunic', c: 0x5f7a3a } },
  { id: 'constantine-sit-5', building: 'constantine', x: -15.31, z: -81.4, yaw: 2.79, y: -7.44, does: 'sit', with: ['constantine-sit-4', 'constantine-sit-6'], look: { dress: 'tunic', c: 0x6e3247 } },
  { id: 'constantine-sit-6', building: 'constantine', x: -17.16, z: -81.4, yaw: 3.24, y: -7.44, does: 'sit', with: ['constantine-sit-4', 'constantine-sit-5'], look: { dress: 'tunic', c: 0x2f6f8c, hair: 0xb8b4aa } },
  { id: 'constantine-serve-3', building: 'constantine', x: -69.06, z: -69.27, yaw: -1.47, y: -8.5, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a } }, // for work
  { id: 'trajan-guard-1', building: 'trajan', x: 8.3, z: 65.7, yaw: 0, y: 0, does: 'guard', look: { dress: 'tunic', c: 0xa8402f }, first: true }, // a belt and a staff
  { id: 'trajan-wait-1', building: 'trajan', x: 9.3, z: 66.7, yaw: -0.8, y: 0, does: 'wait', look: { dress: 'long', c: 0xf0e2c0 } }, // for bathing; a pale blue cloth over it
  { id: 'trajan-sell-1', building: 'trajan', x: -9.2, z: 65.4, yaw: 0, y: 0, does: 'sell', look: { dress: 'tunic', c: 0xd9a441 }, first: true }, // a green cloak
  { id: 'trajan-wait-2', building: 'trajan', x: -8.4, z: 66.9, yaw: 0.5, y: 0, does: 'wait', look: { dress: 'long', c: 0xf0e2c0 } }, // for bathing; a pale blue cloth over it
  { id: 'trajan-towels-1', building: 'trajan', x: 9.4, z: 65.2, yaw: 0, y: 0, does: 'towels', look: { dress: 'tunic', c: 0xf4ead2 } }, // folded towels on the arm
  { id: 'trajan-serve-1', building: 'trajan', x: 93.36, z: -1.88, yaw: 1.67, y: -1.7, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a }, first: true }, // for work
  { id: 'trajan-serve-2', building: 'trajan', x: -93.36, z: -29.61, yaw: -1.47, y: -1.3, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a } }, // for work
  { id: 'trajan-sit-1', building: 'trajan', x: -3.96, z: -69.5, yaw: 3.24, y: -1.54, does: 'sit', with: ['trajan-sit-2', 'trajan-sit-3'], look: { dress: 'tunic', c: 0x2f6f8c } },
  { id: 'trajan-sit-2', building: 'trajan', x: -4.91, z: -69.5, yaw: 2.79, y: -1.54, does: 'sit', with: ['trajan-sit-1', 'trajan-sit-3'], look: { dress: 'tunic', c: 0xa8402f } },
  { id: 'trajan-sit-3', building: 'trajan', x: -6.76, z: -69.5, yaw: 3.24, y: -1.54, does: 'sit', with: ['trajan-sit-1', 'trajan-sit-2'], look: { dress: 'tunic', c: 0xd9a441, hair: 0xb8b4aa } },
  { id: 'neronis-guard-1', building: 'neronis', x: -11.5, z: 34.04, yaw: 0, y: 0, does: 'guard', look: { dress: 'tunic', c: 0xa8402f }, first: true }, // a belt and a staff
  { id: 'neronis-sell-1', building: 'neronis', x: -15.7, z: 33.84, yaw: 0, y: 0, does: 'sell', look: { dress: 'tunic', c: 0xd9a441 }, first: true }, // a green cloak
  { id: 'neronis-wait-1', building: 'neronis', x: 15.6, z: 34.04, yaw: -0.3, y: 0, does: 'wait', look: { dress: 'long', c: 0xf0e2c0 } }, // for bathing; a pale blue cloth over it
  { id: 'agrippa-guard-1', building: 'agrippa', x: -8.2, z: 36.48, yaw: 0, y: 0, does: 'guard', look: { dress: 'tunic', c: 0xa8402f }, first: true }, // a belt and a staff
  { id: 'agrippa-wait-1', building: 'agrippa', x: -9.3, z: 36.43, yaw: 0.3, y: 0, does: 'wait', look: { dress: 'long', c: 0xf0e2c0 } }, // for bathing; a pale blue cloth over it
  { id: 'agrippa-sell-1', building: 'agrippa', x: -10.4, z: 36.38, yaw: 0, y: 0, does: 'sell', look: { dress: 'tunic', c: 0xd9a441 }, first: true }, // a green cloak
  { id: 'agrippa-serve-1', building: 'agrippa', x: 27.81, z: 16.28, yaw: 1.67, y: 0, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a }, first: true }, // for work
  { id: 'agrippa-sit-1', building: 'agrippa', x: 27.75, z: 1.08, yaw: 1.67, y: 0.46, does: 'sit', with: ['agrippa-sit-2', 'agrippa-sit-3'], look: { dress: 'tunic', c: 0x2f6f8c } },
  { id: 'agrippa-sit-2', building: 'agrippa', x: 27.75, z: 0.13, yaw: 1.22, y: 0.46, does: 'sit', with: ['agrippa-sit-1', 'agrippa-sit-3'], look: { dress: 'tunic', c: 0xa8402f } },
  { id: 'agrippa-sit-3', building: 'agrippa', x: 27.75, z: -1.72, yaw: 1.67, y: 0.46, does: 'sit', with: ['agrippa-sit-1', 'agrippa-sit-2'], look: { dress: 'tunic', c: 0xd9a441, hair: 0xb8b4aa } },
  { id: 'agrippa-serve-2', building: 'agrippa', x: -27.81, z: 15.35, yaw: -1.47, y: 0, does: 'serve', look: { dress: 'tunic', c: 0x7a4a2a } }, // for work
  { id: 'agrippa-sit-4', building: 'agrippa', x: -3.1, z: -37.1, yaw: 3.24, y: 0.46, does: 'sit', with: ['agrippa-sit-5', 'agrippa-sit-6'], look: { dress: 'tunic', c: 0x5f7a3a } },
  { id: 'agrippa-sit-5', building: 'agrippa', x: -4.05, z: -37.1, yaw: 2.79, y: 0.46, does: 'sit', with: ['agrippa-sit-4', 'agrippa-sit-6'], look: { dress: 'tunic', c: 0x6e3247 } },
  { id: 'agrippa-sit-6', building: 'agrippa', x: -5.9, z: -37.1, yaw: 3.24, y: 0.46, does: 'sit', with: ['agrippa-sit-4', 'agrippa-sit-5'], look: { dress: 'tunic', c: 0x2f6f8c, hair: 0xb8b4aa } },
  { id: 'philip-sell-1', building: 'philip', x: -6.1, z: 23.64, yaw: 0, y: 0, does: 'sell', look: { dress: 'tunic', c: 0xd9a441 }, first: true }, // a green cloak
  { id: 'philip-wait-1', building: 'philip', x: -7.3, z: 23.54, yaw: 0, y: 0, does: 'wait', look: { dress: 'long', c: 0xf0e2c0 } }, // for bathing; a pale blue cloth over it
  { id: 'philip-guard-1', building: 'philip', x: 6.2, z: 23.54, yaw: 0, y: 0, does: 'guard', look: { dress: 'tunic', c: 0xa8402f }, first: true }, // a belt and a staff
]
// Is he to see the rooms (true) or the new house? He in the lot at (u, v), the lens at (eu, ev), all in its own metres; was: what he saw
// a moment ago. The house keeps up a hall behind its gate, as deep as the lens can hang behind him, and it is changed for the rooms once
// the lens itself has come in through the gate, or he has gone to that hall's end or side. Each border has half a metre of slack both ways.
// round: the lot's wall is a ring that far out, and its corners are street (kit-tombs.js).
export function within({ w, d }, { z, U, D, round }, u, v, eu, ev, was) {
  const s = was ? 0.6 : -0.6
  if (round ? Math.hypot(u, v) > round : Math.abs(u) > w / 2 || Math.abs(v) > d / 2) return false
  if (v < z - D + 1.6 + s || (v < z - 1.6 && Math.abs(u) > U - 1 - s)) return true
  return ev < z - 1.2 + s && Math.abs(eu) < w / 2 && ev > -d / 2
}
