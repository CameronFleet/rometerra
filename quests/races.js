// Sand and Blood "Both Hands": the letter for Sura, the ride, and the race Lucius never asked for. The words are text-races.js;
// the ride and the race are bosses (circus-race.js, on the rules of chariot.js). `side`: begun by the player, never by itself.
import { day } from '../src/game/calendar.js'
import { registerPlace } from '../src/game/registry.js'
import { great, without } from '../src/landmarks/great.js'
import { text, cast } from './text-races.js'

const who = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? cast.narrator.name : cast[k]?.name || k)
export const lines = (list) => list.map(([k, line]) => [who(k), line])
// Celsa stands outside the starting gates, by the way in.
export const STABLES = [-192, -14] // in the Circus's own metres
const o = great.circus, spot = o ? without(o, STABLES[0] - 3, STABLES[1]) : { x: 0, z: 0 }
export const racePlaces = { 'race-stables': { name: 'The stables · Circus Maximus', x: Math.round(spot.x), z: Math.round(spot.z) } }
// Where she and Sura stand, measured from where Lucius stops (quest-cast.js).
const from = (u, v) => { if (!o) return [0, 0]; const q = without(o, STABLES[0] + u, STABLES[1] + v); return [q.x - racePlaces['race-stables'].x, q.z - racePlaces['race-stables'].z] }
export const CELSA = from(0, 0), SURA = from(-0.6, 2.4)
if (o) for (const [id, spec] of Object.entries(racePlaces)) registerPlace(id, { radius: 1.5, ...spec })

const S = text.steps, H = text.hints, at = 'race-stables'
// How the race ended is a flag (circus-race.js): the place or what befell him, and "-shy" after it when he passed no post close.
const ends = Object.entries(text.after), both = (f) => Object.fromEntries(ends.flatMap(([k, l]) => [[k, f(k, l, false)], [k + '-shy', f(k, l, true)]]))
const told = (k) => S.done.map((l, i) => (i === 2 && text.done3[k] ? [l[0], text.done3[k]] : l))
export const quests = !o ? [] : [ // (the smaller map has no Circus to drive in)
  {
    id: 'both-hands',
    chapter: 9,
    side: true,
    series: 'sand',
    tier: 'Tiro',
    name: text.title,
    date: day(text.date.month, text.date.day),
    requires: { quests: ['prologue'] },
    steps: [
      { id: 'titus', type: 'talk', at: 'titus', hint: H.titus, lines: lines(S.titus) },
      { id: 'sura', type: 'talk', at, hint: H.sura, lines: lines(S.sura) },
      { id: 'ride', type: 'boss', boss: 'race-ride', at, hint: H.walk },
      { id: 'race', type: 'boss', boss: 'race-white', at, hint: H.race, loseText: text.after.out[0][1] },
      { id: 'celsa', type: 'talk', at, hint: H.celsa, lines: lines(S.colour.slice(1)), byFlag: { flag: 'race-end', lines: both((k, l, shy) => lines([...l, ...(shy ? S.shy : S.colour.slice(0, 1))])) } },
      { id: 'colour', type: 'choose', at, hint: H.colour, prompt: text.colour.note, options: text.colour.options.map((c) => ({ id: c.id, label: c.label, flags: { 'race-colour': c.id }, reply: [[who('celsa'), text.colour.chosen[1]]] })) },
      { id: 'sura2', type: 'talk', at, hint: H.sura2, lines: lines(S.sura2) },
      { id: 'done', type: 'talk', at: 'titus', hint: H.done, lines: lines(S.done), byFlag: { flag: 'race-end', replace: true, lines: both((k) => lines(told(k))) } },
    ],
    // Beside the race's own purse and Athletics (chariot-record.js).
    rewards: { xp: { Athletics: 400 }, gold: 30 },
    close: text.close,
    after: text.whenever, // on the closing card, with what he has earned; only then the next story
    page: text.commentarii,
  },
]
