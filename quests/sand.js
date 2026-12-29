// Sand and Blood 5.1 "A Name on the Wall": the letter to the fighting school, three spars, and the bout as Ferox. The words are
// text-sand.js; the spars and the bout are bosses (bout-view.js on the rules of bout.js). `side`: it is offered by Gaius,
// the Journal and one notice, never begun by itself between two story quests, and nothing waits for it.
import { day } from '../src/game/calendar.js'
import { registerPlace } from '../src/game/registry.js'
import { sites } from '../src/city/world.js'
import { great, without } from '../src/landmarks/great.js'
import { text, cast } from './text-sand.js'

const who = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? cast.narrator.name : cast[k]?.name || k)
export const lines = (list) => list.map(([k, line]) => [who(k), line])
// Pontia stands under her ladder beside the south gate; Bucco's yard is the Ludus Magnus (its sand is the middle of the site).
export const GATE = [6.4, 61.6] // in the Colosseum's own metres
const spot = (o, u, v, or) => { const q = o ? without(o, u, v) : or; return { x: Math.round(q.x), z: Math.round(q.z) } }
const yard = sites.ludus || { x: 0, z: 0 }
export const sandPlaces = {
  'sand-school': { name: 'Bucco’s school · Ludus Magnus', x: yard.x, z: yard.z + 5 },
  'sand-gate': { name: 'The bills · Colosseum, south gate', ...spot(great.colosseum, GATE[0] - 1.4, GATE[1] + 1.6, sites.colosseum || yard) },
}
// The smaller map's arena has no passage to walk in by: no school, no gate and no quest there.
if (great.colosseum) for (const [id, spec] of Object.entries(sandPlaces)) registerPlace(id, { radius: 1.5, ...spec })

const T = text, H = T.hints, S = T.steps
export const quests = !great.colosseum ? [] : [
  {
    id: 'name-on-the-wall',
    chapter: 9,
    side: true,
    series: 'sand',
    tier: 'Tiro',
    name: T.title,
    date: day(T.date.month, T.date.day),
    requires: { quests: ['prologue'], skills: { Brawling: 5 } },
    steps: [
      { id: 'gaius', type: 'talk', at: 'gaius', hint: H.gaius, lines: lines(S.gaius) },
      { id: 'bucco', type: 'talk', at: 'sand-school', hint: H.bucco, lines: lines(S.bucco) },
      { id: 'offer', type: 'talk', at: 'sand-school', hint: H.bucco, lines: lines(S.offer) },
      ...T.spars.order.map((k) => ({ id: 'spar-' + k, type: 'boss', boss: 'sand-spar', at: 'sand-school', hint: H[k], data: { spar: k } })),
      { id: 'gate', type: 'talk', at: 'sand-gate', hint: H.gate, lines: lines(S.gate) },
      { id: 'bout', type: 'boss', boss: 'sand-ferox', at: 'sand-gate', hint: H.bout },
      { id: 'wall', type: 'talk', at: 'sand-gate', hint: H.wall, lines: lines(S.wall) },
      { id: 'murrius', type: 'talk', at: 'murrius', hint: H.murrius, lines: lines(S.murrius) },
      { id: 'kiln', type: 'talk', at: 'gaius', hint: H.kiln, lines: lines(S.kiln) },
    ],
    // Beside the bout's own purse and Brawling (bout-record.js).
    rewards: { xp: { Brawling: 500 }, gold: 20 },
    close: T.close,
    page: T.commentarii,
  },
]
