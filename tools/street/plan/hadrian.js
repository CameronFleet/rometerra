// The Mausoleum of Hadrian (today's Castel Sant'Angelo), finished AD 139: its measures (the model reads them from here too), the way in, where you can walk, what is solid, viewpoints and quest spots.
// The lot is 56.25 square, middle (-935, -680), turned 0.0873, floor at 0 (plan v3.5.9 and the game's city data). The door looks to +z, south, straight at the bridge: its middle lies at (-1.2, 71) here.
// Two thirds of the real size. Doors, steps and the ramp stay the size of people. Angles run from +z towards +x: x = r sin a, z = r cos a.
const { abs, sin, cos, hypot, atan2, PI: pi } = Math, tau = 2 * pi
export const SCALE = 0.67, F = 0.325, STEP = 0.1625
export const D = {
  w: 56.25, d: 56.25, X: 26.4, Z: 26.4, F, rail: { at: 27.75, h: 1.9, gate: 2.75, wide: 6.6 }, // X, Z: the walls of the base; rail: the bronze fence, its gate pillars at +-gate and +-wide
  base: { top: 6.6, frieze: [5.0, 6.0] }, drum: { r: 20.6, top: 19.6, cap: 20.8, pilasters: 28 },
  mound: [[19.7, 20.75], [14, 23.1], [8.4, 25.1], [0, 25.6]], block: { half: 4.1, y0: 24.6, top: 27.9 }, crown: 28.2,
  door: { w: 3.0, h: 4.1 }, way: { x: 1.6, z0: 12.5, z1: 26.0, spring: 4.2, rise: 1.3 },
  hall: { a0: -0.42, a1: 0.32, r0: 7.6, r1: 12.6, h: 6.0 }, // the first room, with the giant statue
  ramp: { r0: 8.0, r1: 12.0, a0: 0.32, a1: 5.3, end: 5.72, rise: 6.4, spring: 3.2, vault: 1.45 },
  pass: { a: 5.52, half: 1.4, h: 3.9, z0: 3.9, z1: 8.0 }, tomb: { x: 3.9, z0: -3.5, z1: 3.9, spring: 3.6, rise: 2.4 }, // both in axes turned by pass.a
}
const { rail: R, way: W, hall: H, ramp: Q, pass: P, tomb: T } = D
export const HIGH = F + Q.rise
export const polar = (x, z) => [hypot(x, z), ((atan2(x, z) % tau) + tau) % tau]
export const climb = (a) => F + Q.rise * Math.min(1, Math.max(0, (a - Q.a0) / (Q.a1 - Q.a0)))
export const turned = (x, z) => { const c = cos(P.a), s = sin(P.a); return [x * c - z * s, x * s + z * c] } // into the axes of the passage and the tomb room
export const back = (u, v) => { const c = cos(P.a), s = sin(P.a); return [u * c + v * s, -u * s + v * c] }
// What stands in the tomb room, in its own axes: [x, z, width, depth, height]
export const things = { altar: [0, 0.1, 1.3, 1.0, 1.0], lampA: [-3.2, 3.2, 0.5, 0.5, 2], lampB: [3.2, -2.8, 0.5, 0.5, 2] }
// The floor's height at (x, z), or null where nobody can stand.
export function height(x, z) {
  const ax = abs(x), az = abs(z), m = 0.32
  if (ax > 28.4 || az > 28.4) return ax < 46 && az < 46 ? 0 : null
  if (z > D.Z - 0.1) { if (ax > (z > 27.3 ? R.gate - 0.85 : z > D.Z + 0.55 ? 1.9 : 1.15)) return null; return z > D.Z + 0.55 ? 0 : z > D.Z + 0.15 ? STEP : F }
  if (ax < (z > 24.6 ? 1.15 : z > 13 ? 1.1 : W.x - m) && z > 11.8) return F
  const [r, a] = polar(x, z), b = a > pi ? a - tau : a
  if (b > H.a0 && b < H.a1 + 0.02 && r > H.r0 && r < H.r1) return (b - H.a0) * r > m && r > H.r0 + m && r < H.r1 - m && (r > 9.8 || abs(x) > 2.4) && !(b > H.a1 - 0.06 && (r < Q.r0 + 0.8 || r > Q.r1 - 0.75)) ? F : null // (the giant stands before the inner wall)
  if (a >= Q.a0 && a < Q.end && r > Q.r0 && r > Q.r0 + (abs(a - P.a) * r < P.half - 0.42 ? 0 : 0.8) && r < Q.r1 - 0.75 && (Q.end - a) * r > m) return climb(a)
  const [u, v] = turned(x, z)
  if (abs(u) < P.half - 0.42 && v > P.z0 - 0.5 && v < P.z1 + 0.2) return HIGH
  if (abs(u) < T.x - m && v > T.z0 + m && v < T.z1 - m) return Object.values(things).some(([p, q, w, d]) => abs(u - p) < w / 2 + 0.26 && abs(v - q) < d / 2 + 0.26) ? null : HIGH
  return null
}
// ---- solid: [x, z, width, depth, from, to, turn]
const X = D.X, gate = D.door.w / 2, boxes = { tomb: [], fence: [], rooms: [], ramp: [], urns: [] }, tb = boxes.tomb
for (const e of [-1, 1]) {
  tb.push([e * (X + gate) / 2, X - 0.4, X - gate, 0.8, 0, D.base.top], [e * (X - 0.4), 0, 0.8, 2 * X, 0, D.base.top])
  boxes.fence.push([e * (R.gate + 28) / 2, R.at, 28 - R.gate, 0.4, 0, R.h], [e * R.at, 0, 0.4, 2 * R.at, 0, R.h])
  boxes.rooms.push([e * (W.x + 0.4), (W.z0 + 25.6) / 2, 0.8, 25.6 - W.z0, F, 6])
}
tb.push([0, -X + 0.4, 2 * X, 0.8, 0, D.base.top], [0, X - 0.4, 2 * gate, 0.8, F + D.door.h, D.base.top]); boxes.fence.push([0, -R.at, 56, 0.4, 0, R.h])
const wall = (l, r, a0, a1, n, y, h, thick = 0.5) => { for (let i = 0; i < n; i++) { const a = a0 + ((i + 0.5) * (a1 - a0)) / n, w = ((a1 - a0) * r) / n + 0.12, f = y(a); l.push([r * sin(a), r * cos(a), w, thick, f - 0.3, f + h, a]) } }
const flat = () => F
wall(boxes.rooms, H.r0 - 0.25, H.a0, H.a1, 3, flat, 6); for (const [a, c] of [[H.a0, -0.13], [0.13, H.a1]]) wall(boxes.rooms, H.r1 + 0.25, a, c, 2, flat, 6)
{ const a = H.a0 - 0.03, r = (H.r0 + H.r1) / 2; boxes.rooms.push([r * sin(a), r * cos(a), 0.5, H.r1 - H.r0, F, 6, a]) }
boxes.rooms.push([0, 8.4, 1.8, 1.5, F, 5.4])
wall(boxes.ramp, Q.r1 + 0.25, Q.a0, Q.end, 26, climb, 5); wall(boxes.ramp, Q.r0 - 0.25, Q.a0, P.a - 0.18, 24, climb, 5); wall(boxes.ramp, Q.r0 - 0.25, P.a + 0.18, Q.end, 1, climb, 5)
{ const a = Q.end + 0.025, r = (Q.r0 + Q.r1) / 2; boxes.ramp.push([r * sin(a), r * cos(a), 0.4, Q.r1 - Q.r0, HIGH, HIGH + 4, a]) }
const room = (u, v, w, d, y0, y1) => { const [x, z] = back(u, v); return [x, z, w, d, y0, y1, P.a] }
for (const e of [-1, 1]) boxes.urns.push(room(e * (P.half + 0.25), (P.z0 + P.z1) / 2, 0.5, P.z1 - P.z0 - 0.4, HIGH, HIGH + P.h), room(e * (T.x + 0.25), (T.z0 + T.z1) / 2, 0.5, T.z1 - T.z0, HIGH, HIGH + 6), room(e * (P.half + T.x) / 2, T.z1 + 0.25, T.x - P.half, 0.5, HIGH, HIGH + 6))
boxes.urns.push(room(0, T.z0 - 0.25, 2 * T.x, 0.5, HIGH, HIGH + 6), ...Object.values(things).map(([u, v, w, d, h]) => room(u, v, w, d, HIGH, HIGH + h)))
const spot = (r, a) => [r * sin(a), r * cos(a)], at = (r, a) => spot(r, a).map((v) => +v.toFixed(2)), inRoom = (u, v) => back(u, v).map((q) => +q.toFixed(2))
const shell = [{ piece: 'tomb' }, { piece: 'fence' }], street = [[-3.4, 30.6, 2.7], [-2.2, 31.2, -2.4], [6.2, 30.2, -0.5]], [gx, gz] = inRoom(2.9, -1.0)
export default {
  r: 40, scale: SCALE, place: { yaw: 0.0873, w: D.w, d: D.d, floor: 0 },
  ways: [{ name: 'The bronze door', at: [0, 28.1], wide: 3.0, high: 4.1, sill: 0, facing: 's', basis: 'known', why: 'the ancient entrance looks at the bridge' }],
  views: [{ from: [0.42, 0.3, 1], aim: [0, 13, 0], fit: 58, wide: 96 }, { from: [0.06, 0.03, 1], aim: [0, 14.5, 20], fit: 50, wide: 88 }, { from: [-0.6, 0.5, -1], aim: [0, 11, 0], fit: 62, wide: 104 }, { from: [0.1, 1.5, 0.7], aim: [0, 6, 0], fit: 64, wide: 100 }],
  outside: [...shell, { piece: 'shut' }], people: street, boxes, doors: { tomb: [[0, D.Z]] }, floor: (x, z) => height(x, z) ?? 0,
  inside: {
    r: 40, ground: false, floor: height, sun: { patch: 'sunlight', shaft: 'shafts', at: [0, 0], radius: 12, when: ['day'] }, put: [...shell, { piece: 'rooms' }, { piece: 'ramp' }, { piece: 'urns' }, { piece: 'mass' }, { piece: 'ground', gallery: true }],
    people: [street[0], [...at(11.4, -0.2), 1.0, F], [gx, gz, P.a + 1.5, HIGH]],
    views: [
      { name: 'The emperor in the dark', at: [0.3, 21], look: [0, 3.2, 8.4], fov: 78 },
      { name: 'Up the winding ramp', at: at(10.5, 1.0), look: [...spot(9.2, 1.75)].flatMap((v, i) => (i ? [climb(1.75) + 1.7, v] : [v])), fov: 86 },
      { name: 'Light from above', at: at(10.6, 3.0), look: [...spot(9.0, 3.72)].flatMap((v, i) => (i ? [climb(3.72) + 2.3, v] : [v])), fov: 86 },
      { name: 'The room of the urns', at: inRoom(-0.9, 3.4), look: [...back(0.4, -3.5)].flatMap((v, i) => (i ? [HIGH + 1.9, v] : [v])), fov: 90 },
    ],
    entrances: [{ name: 'From the bridge', at: [0, 34] }],
    quests: [
      { name: 'The peacock that turned', at: [2.0, 30.0], why: 'Four gilded peacocks guard the gate. Every morning one of them looks the other way. The gatekeeper swears that nobody has touched it.' },
      { name: 'Four shafts of light', at: at(9.7, 3.6), why: 'Four shafts let air and light into the ramp. At one hour a day the beams fall in the right order. Somebody has scratched a mark where each one lands.' },
      { name: 'The urn without a name', at: inRoom(-2.3, -1.6), why: 'Every urn in this room has its label but one. The keeper dusts it first, and won’t say why.' },
    ],
    light: { day: { hemiI: 1.25, lamp: 0.55 }, dusk: { hemiI: 1.0, lamp: 1.15 }, night: { hemiI: 0.85, lamp: 1.2 } },
  },
}
