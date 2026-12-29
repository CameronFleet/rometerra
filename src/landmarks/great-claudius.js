// The Temple of Claudius on the Caelian, as great.js takes its buildings: a level garden on top of the hill, with the temple in it and
// walls that go down the slope on the outside. He walks in the garden and up the temple's steps; its doors are shut. Measures, floor and
// walls are the model's own plan. The walls stand a little outside the city's lot, before the hill's edge (hill-kit.js draws no cliffs there).
import plan, { D, height, inTemple } from '../../tools/street/plan/divusclaudius.js'
const T = D.temple, run = T.foot - T.front + 0.4
const past = ({ a, n }, u, v) => (u - a[0]) * n[0] + (v - a[1]) * n[1] // metres outside a cut corner
export const claudius = {
  divusclaudius: {
    name: 'Temple of Claudius',
    h: T.ridge + 0.2,
    looks: 'temple',
    sight: true,
    airy: true,
    terraced: true, // (seen from below it is a hill, not a front: the lens doesn't go higher and closer for it, view.js)
    // Steps and porch are floor, not wall. What hides him from the lens is drawn as glass, and that is the whole building: so the terrace walls
    // count only as high as the garden's ground (a hand above it: boom.js takes no box that ends at its foot or lower), and trees and hedges
    // not at all, or the garden would fade with every cypress he passes.
    plan: { ...plan, boxes: { ...plan.boxes, terrace: plan.boxes.terrace.map((q) => [...q.slice(0, 5), 0.05, ...q.slice(6)]), temple: plan.boxes.temple.filter((q) => q[4] !== 0 || q[5] !== T.high) }, inside: { ...plan.inside, light: { day: {}, dusk: {} } } },
    skip: ['garden'],
    plot: [D.x, D.z],
    // The garden and its walls. Where the hill has walls of its own (+z, and the far end of +x) it ends before they do, and the city's ground goes on.
    lot: (u, v, r) => u > -D.x - r && u < (v < D.east + 1 ? D.x : 56) + r && v > -D.z - r && v < (u < D.south + 1 ? D.z : 62) + r && past(D.sw, u, v) < r && past(D.ne, u, v) < r,
    height,
    slope: (u, v) => { const [a, b] = inTemple(u, v), s = b - T.front; return s > 0 && s < run && Math.abs(a) < T.w - 1.5 && height(u, v) !== null ? T.high * (1 - s / run) : null },
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    doors: {},
    venue: [0.6, 18.9],
    heart: [0.6, 18.9],
    arrive: [0, 60],
    front: [2.4, 66],
    ceiling: (u, v) => { const [a, b] = inTemple(u, v); return Math.abs(a) < T.w && b > T.back && b < T.front ? T.top - 0.2 : 99 },
    outer: 'terrace',
    inner: [],
    draw: { terrace: 110, temple: 110, garden: 90 },
    court: true,
    sooner: 50,
    people: [],
  },
}
