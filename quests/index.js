// M1: the quest registry. Each series file in quests/ exports `quests`, an array of
// quest records (docs/QUESTS.md); add it to `files` below. quests/example.js is a
// test fixture and is NOT registered here.
import { quests as inkAndWax } from './ink-and-wax.js'
import { quests as hearth } from './hearth.js'
import { quests as road } from './road.js' // M2 (W7): The Muster Line
import { quests as races } from './races.js' // races: Both Hands
import { quests as sand } from './sand.js' // games: A Name on the Wall
export const series = {
  act1: { name: 'Act I · The Flight', order: 0 },
  ink: { name: 'Ink and Wax', order: 1 },
  crossroads: { name: 'Crossroads', order: 2 },
  hearth: { name: 'The Hearth', order: 3 },
  bread: { name: 'Bread and Water', order: 4 },
  sand: { name: 'Sand and Blood', order: 5 },
  road: { name: 'The Long Road', order: 6 },
  tongues: { name: 'Silver Tongues', order: 7 },
  dead: { name: 'The Painted Dead', order: 8 },
  dolphin: { name: 'The Dolphin’s Ledger', order: 9 },
  atellan: { name: 'The Atellan Players', order: 10 },
  standalone: { name: 'Standalone', order: 11 },
  example: { name: 'Example (tests only)', order: 99 },
}
export const files = [inkAndWax, hearth, road, sand, races]
export const quests = {}
export function register(list, into = quests) {
  for (const q of list) {
    if (into[q.id]) throw new Error('duplicate quest ' + q.id)
    into[q.id] = q
  }
  return into
}
for (const list of files) register(list)
