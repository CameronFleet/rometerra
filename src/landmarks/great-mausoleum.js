// The Mausoleum of Hadrian across the Tiber, as great.js takes its buildings. Measures, floors and walls are the model's own plan.
import hadrian, { D, F, HIGH, height, climb, polar, turned } from '../../tools/street/plan/hadrian.js'
const { abs, min, max, sqrt, hypot } = Math
const { ramp: Q, hall: H, way: W, pass: P, tomb: T } = D
const smooth = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const vault = (x, half) => sqrt(max(0, 1 - (x / half) ** 2)) // how high a barrel is there, 0 to 1
// How high the lens may stand under a barrel: clear of it by a hand's breadth on every side, not only overhead.
const under = (x, half, spring, rise) => { let y = 99; for (const e of [-0.45, 0, 0.45]) y = min(y, spring + rise * vault(max(-half, min(half, x + e)), half)); return y }
// Between the walls and a hand's breadth clear of them (the lens may go nearer to one than he does; the giant statue counts as a wall).
const free = (u, v, m = 0.45) => {
  if (abs(u) < (v > 24.6 ? 1.15 : W.x - m) && v > H.r1 - 0.6) return true
  const [r, a] = polar(u, v), b = a > 3.1416 ? a - 6.2832 : a, [x, z] = turned(u, v)
  if (b > H.a0 && b < H.a1 + 0.02 && r > H.r0 + m && r < H.r1 - m) return (b - H.a0) * r > m && !(abs(u) < 1.3 && r < 9.7) && !(b > H.a1 - 0.06 && (r < Q.r0 + m || r > Q.r1 - m))
  if (a >= Q.a0 && a < Q.end && r > Q.r0 + (z > 0 && abs(x) < P.half - m ? 0 : m) && r < Q.r1 - m) return (Q.end - a) * r > m
  return (abs(x) < P.half - m && z > T.z1 - 0.5 && z < P.z1 + 0.2) || (abs(x) < T.x - m && z > T.z0 + m && z < T.z1 - m)
}
const building = (u, v) => abs(u) < D.X && abs(v) < D.Z + 0.2
// No window in there: a light of its own, paler than the lamps alone would make it. One shaft of the four lights him up as he passes under it.
const light = {
  day: { sun: 0xffe8c8, sunI: 0.6, hemiSky: 0xe6ecff, hemiGround: 0xe8d6c0, hemiI: 1.55, lamp: 0.3 },
  dusk: { sun: 0xffb890, sunI: 0.4, hemiSky: 0xb4b4dc, hemiGround: 0x94787a, hemiI: 1.15, lamp: 0.75 },
  night: { sun: 0x9db6f2, sunI: 0.3, hemiSky: 0x8c9ccc, hemiGround: 0x685a64, hemiI: 1.05, lamp: 0.8 },
}
// (To the lens a wall is as high as the drum round it, or it would look over the ramp's.)
const tall = (list) => list.map(([u, v, w, d, from, to, turn]) => [u, v, w, d, from, to - from > 2.9 ? 19 : to, turn])
const boxes = { ...hadrian.boxes, rooms: tall(hadrian.boxes.rooms), ramp: tall(hadrian.boxes.ramp), urns: tall(hadrian.boxes.urns) }
const plan = { ...hadrian, boxes, inside: { ...hadrian.inside, light, sun: { ...hadrian.inside.sun, at: [10 * Math.sin(3.6), 10 * Math.cos(3.6)], radius: 0.9 } } }
export const mausoleum = {
  hadrian: {
    name: 'Mausoleum of Hadrian',
    plan,
    plot: [D.w / 2, D.d / 2],
    h: 34.3, // the chariot's top (the plan's 20.8 is the drum's cornice)
    height,
    slope: () => null,
    room: building,
    into: (u, v) => (building(u, v) ? 1 - smooth(v, 19, 26.2) : 0),
    gate: building,
    steps: [[0, 30]],
    venue: [0, 14.5],
    heart: [0, 29.4], // its name and marker at the peacock gate, not in the middle of the drum
    arrive: [0, 33],
    front: [3.4, 46],
    // The vaults as they are drawn: over the passage, the hall, the winding ramp, the way to the tomb room and that room.
    ceiling: (u, v) => {
      if (!building(u, v)) return F + 4 // (looking in at the door, below its lintel)
      if (abs(u) < W.x + 0.1 && v > H.r1 - 0.2) return F + min(D.door.h, under(u, W.x, W.spring, W.rise))
      const [r, a] = polar(u, v), [x, z] = turned(u, v)
      if (abs(x) < P.half + 0.1 && z > T.z1 && z < P.z1 + 0.1) return HIGH + 3.4
      if (r > Q.r0 - 0.8 && r < Q.r1 + 0.8 && a > Q.a0 && a < Q.end + 0.05) return climb(a) + min(a > Q.end - 0.5 ? 3.5 : 9, under(r - (Q.r0 + Q.r1) / 2, (Q.r1 - Q.r0) / 2, Q.spring, Q.vault))
      return abs(x) < T.x + 0.8 && z > T.z0 - 0.8 && z < T.z1 + 0.8 ? HIGH + 3.8 : F + 3.9
    },
    // In there the lens stays between the walls: it never goes over one, whatever its height.
    low: (u, v) => (building(u, v) && !free(u, v) ? 99 : 1.3),
    outer: 'tomb',
    inner: ['rooms', 'ramp', 'urns', 'mass'],
    draw: { tomb: 110, fence: 110, rooms: 20, ramp: 20, urns: 20, mass: 20 },
    sooner: 25,
    brief: true,
    people: hadrian.inside.people.map(([u, v, facing], i) => [u, v, facing, ['citizen', 'eques', 'vestal'][i]]),
  },
}
