// The Basilica of Constantine, as great.js takes its buildings. Measures, floors and walls are the model's own plan.
// Its porch looks on the Sacred Way, so it stands half a circle round in its lot, as the Basilica Julia does.
import plan, { D, F, R, T, height as floor, within } from '../../tools/street/plan/basilicaconstantine.js'
const { abs, min } = Math, P = D.porch, H = D.hall
const [W, L] = [plan.place.w / 2, plan.place.d / 2]
// Up a flight of five steps whose highest is `t` metres in from here.
const up = (t) => (t > 5 * T + 0.2 ? null : Math.max(0, min(F, F - R * (t / T + 0.5))))
export const nova = {
  basilicaconstantine: {
    name: 'Basilica of Constantine',
    plan,
    yaw: plan.place.yaw,
    size: [plan.place.w, plan.place.d],
    plot: [W, L],
    height: (u, v) => (abs(u) > W || abs(v) > L ? 0 : floor(u, v)),
    slope: (u, v) => {
      if (floor(u, v) === null) return null
      if (v > P.z && abs(u - P.x) < P.half - 0.35) return up(v - P.z)
      return u > H.edge && abs(v - D.zc) < 13.55 ? up(u - H.edge) : null
    },
    // Under a roof: the vestibule across the end, and the hall with its six side rooms.
    room: (u, v) => u > -21.3 && u < H.out && abs(v - D.zc) < D.aisle + (u > H.x0 ? 1 : 0),
    into: () => 0,
    // Behind the bronze doors: the three of the porch and the five of the vestibule.
    gate: (u, v) => within(u, v) && u < 20.9,
    steps: [[P.x, 14.1], [22.4, D.zc]],
    venue: [-9, D.zc],
    heart: [-9, D.zc],
    arrive: [P.x, 21],
    front: [7, 22],
    ceiling: (u, v) => {
      const a = abs(v - D.zc)
      if (u > H.x0) return u < H.out && a < D.face ? F + 5.3 : 99
      if (u > 20.1 || a > D.aisle) return within(u, v) ? F + 4 : v > 12.9 && v < 15.4 && abs(u - P.x) < P.half ? F + P.high : 99
      if (a < D.nave) return u > -21.3 ? F + 13.4 : 99
      const x = min(...D.bays.map((c) => abs(u - c)))
      return x < D.arch[0] ? F + D.arch[1] + Math.sqrt(D.arch[0] ** 2 - x * x) - 0.3 : F + 4
    },
    outer: 'outside',
    inner: ['nave'],
    draw: { outside: 110, nave: 14 }, // (the doors change to open rooms twelve metres off; what is behind them is fetched `sooner` than that)
    sooner: 40,
    people: [[1.6, 13.9, 0.4, 'citizen'], [22.4, -6.6, 1.4, 'eques'], [-13.6, -0.6, -Math.PI / 2, 'citizen'], [4, 1.6, -2.2, 'vestal'], [-3.4, -9.6, 2.6, 'scribe'], [1.4, -9.2, Math.PI, 'citizen'], [12.4, 7.6, 0.6, 'eques']],
  },
}
