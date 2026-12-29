// The Baths of Titus, as great.js takes its buildings: seen from outside, on the hill above the Colosseum. Measures, floor and walls are
// the model's own plan. The great stair can be climbed to the shut bronze doors; the terrace and the bath house behind them can't be entered.
import titus, { D, height as floor } from '../../tools/street/plan/tituspool.js'
const { abs, min, max } = Math, S = D.stair
export const hillBaths = {
  tituspool: {
    name: 'Baths of Titus',
    h: 18.5,
    sight: true, // only looked at: nobody goes in (and it takes the plain building's place)
    airy: true, // nothing to shut
    plan: { ...titus, inside: { views: [], quests: [{ name: 'Before the shut doors', at: [0, 32], why: 'The whole valley lies below, the Colosseum in the middle of it. And who shuts a bath house by day?' }], light: { day: {}, dusk: { lamp: 1.1 }, night: { lamp: 1.2 } } } },
    plot: [38.75, 37.5],
    height: floor,
    slope: (u, v) => (abs(u) < S.x - 0.3 && v > D.porch.z1 + 0.4 && v < S.foot + 0.3 ? min(D.T, (D.T / S.n) * max(0, 0.5 - (v - S.foot) / S.tread)) : null), // straight through the middle of the treads
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 38.4], // before the stair, where the city's own steps come up
    heart: [0, 38.4],
    arrive: [0, 40.5],
    front: [7, 42],
    ceiling: () => 99,
    low: 0,
    outer: 'front',
    inner: ['terrace'],
    doors: {},
    court: true, // people stand about in the open
    draw: { front: 110, block: 110, terrace: 110 },
    sooner: 45,
    people: [], // (living-baths.js)
    gone: 3, // (standing figures until then: art.js keeps their numbers free)
  },
}
