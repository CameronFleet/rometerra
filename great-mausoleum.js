// The Mausoleum of Hadrian across the Tiber, as great.js takes its buildings. Measures, floors and walls are the model's own plan.
import hadrian, { D, F, HIGH, height, climb, polar, turned } from './tools/street/plan/hadrian.js'
const { abs, min, max, sqrt, hypot } = Math
const { ramp: Q, hall: H, way: W, pass: P, tomb: T } = D
const smooth = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const vault = (x, half) => sqrt(max(0, 1 - (x / half) ** 2)) // how high a barrel is there, 0 to 1
const building = (u, v) => abs(u) < D.X && abs(v) < D.Z + 0.2
// No window in there: a light of its own, paler than the lamps alone would make it. One shaft of the four lights him up as he passes under it.
const light = {
  day: { sun: 0xffe8c8, sunI: 0.6, hemiSky: 0xe6ecff, hemiGround: 0xe8d6c0, hemiI: 1.55, lamp: 0.3 },
  dusk: { sun: 0xffb890, sunI: 0.4, hemiSky: 0xb4b4dc, hemiGround: 0x94787a, hemiI: 1.15, lamp: 0.75 },
  night: { sun: 0x9db6f2, sunI: 0.3, hemiSky: 0x8c9ccc, hemiGround: 0x685a64, hemiI: 1.05, lamp: 0.8 },
}
const plan = { ...hadrian, inside: { ...hadrian.inside, light, sun: { ...hadrian.inside.sun, at: [9.7 * Math.sin(3.6), 9.7 * Math.cos(3.6)], radius: 0.9 } } }
export const mausoleum = {
  hadrian: {
    name: 'Mausoleum of Hadrian',
    plan,
    plot: [D.w / 2, D.d / 2],
    h: 34.3, // the chariot's top (the plan's 20.8 is the drum's cornice)
    height,
    slope: () => null,
    room: (u, v) => building(u, v) && height(u, v) !== null,
    into: (u, v) => (building(u, v) ? 1 - smooth(v, 19, 26.2) : 0),
    gate: building,
    steps: [[0, 30]],
    venue: [0, 14.5],
    heart: [0, 29.4], // its name and marker at the peacock gate, not in the middle of the drum
    arrive: [0, 33],
    front: [3.4, 46],
    // The vaults as they are drawn: over the passage, the hall, the winding ramp, the way to the tomb room and that room.
    ceiling: (u, v) => {
      if (!building(u, v)) return 99
      if (abs(u) < W.x + 0.1 && v > H.r1 - 0.2) return v > 24.5 ? F + D.door.h : F + W.spring + W.rise * vault(u, W.x)
      const [r, a] = polar(u, v), [x, z] = turned(u, v)
      if (r > Q.r0 - 0.1 && r < Q.r1 + 0.1 && a > Q.a0 && a < Q.end) return climb(a) + Q.spring + Q.vault * vault(r - (Q.r0 + Q.r1) / 2, (Q.r1 - Q.r0) / 2)
      if (abs(x) < T.x && z > T.z0 && z < T.z1) return HIGH + T.spring + T.rise * vault(x, T.x)
      if (abs(x) < P.half + 0.1 && z > 0 && z < P.z1 + 0.3) return HIGH + P.h
      return r > H.r0 - 0.1 && r < H.r1 + 0.1 ? F + H.h : 99
    },
    low: 1.3,
    outer: 'tomb',
    inner: ['rooms', 'ramp', 'urns'],
    draw: { tomb: 110, fence: 110, rooms: 20, ramp: 20, urns: 20 },
    sooner: 25,
    brief: true,
    people: hadrian.inside.people.map(([u, v, facing], i) => [u, v, facing, ['citizen', 'eques', 'vestal'][i]]),
  },
}
