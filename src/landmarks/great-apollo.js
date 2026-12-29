// The Temple of Apollo Medicus beside the Theatre of Marcellus, as great.js takes its buildings. Where it stands and which way it looks comes
// from the city's plan; measures and solid parts are the model's own (tools/street/plan/apollo.js). Low gates shut both stairs: nobody goes up.
import apollo from '../../tools/street/plan/apollo.js'
const { abs } = Math, D = apollo.measures
export const temples = {
  apollo: {
    name: 'Temple of Apollo Medicus',
    h: D.ridge,
    sight: true, // to be seen from round it, no place to go into
    airy: true,
    plan: { ...apollo, inside: { views: [], quests: [], people: [], entrances: [], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } } } },
    plot: [D.w / 2, D.d / 2],
    height: (u, v) => (abs(u) > D.w / 2 || abs(v) > D.d / 2 ? 0 : apollo.walk(u, v)),
    slope: () => null,
    room: () => false,
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [-4, D.d / 2 + 2.4], // beside the quest's place, which is before the middle
    heart: [-4, D.d / 2 + 2.4],
    arrive: [-4, D.d / 2 + 3.2],
    front: [-3, D.d / 2 + 7],
    ceiling: () => 99,
    low: 0,
    outer: 'temple',
    inner: ['people'],
    doors: {},
    draw: { temple: 80, roof: 80, relief: 60, people: 50 },
    sooner: 30,
    people: [[-6.4, 13.8, 0.6, 'citizen']],
  },
}
