import { great } from './great.js'
import { sandPlaces } from './quests/sand.js'
import { racePlaces } from './quests/races.js'
// Which music belongs where he is: the words of music.json's `where`, the closest first. A word without a piece is silence, so a
// place is quiet until its batch comes, and needs nothing here then.
// People with music of their own, ahead of the quarter's: Pontia at the arena's gate, Celsa and Tonsor before the stables.
const spots = [...(great.colosseum ? [['arena-gate', sandPlaces['sand-gate']]] : []), ...(great.circus ? [['stable', racePlaces['race-stables']]] : [])] // (the smaller map has neither)
export const nearWord = (p, reach = 25) => spots.find(([, at]) => Math.hypot(p.x - at.x, p.z - at.z) < reach)?.[0]
//   at: { near, bout, race, cacus, fight, bath, region, quarter, inside, light }   light: 'day', 'dusk', 'night' (lighting.js: a quest sets it)
//   inside: the name of the building he is in. A name becomes a word in small letters with dashes: 'Forum Boarium' → 'forum-boarium'.
// At dusk each word is tried with '-dusk' first, then 'dusk', then by day; at night only the night's own words, or silence.
const kinds = { 'Forum Romanum': 'forum', Palatium: 'palatine', Capitoline: 'temple' } // (these are quiet until they have their own; elsewhere it is the street's)
export const slug = (name) => name.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const indoors = (own) => (/^(templ|aedes|pantheon|dei-consentes)/.test(own) ? 'temple' : /(^|-)(domus|house)(-|$)/.test(own) ? 'palatine' : /^(baths|thermae)(-|$)/.test(own) ? 'baths' : '')
export function placeWords({ near, bout, race, cacus, fight, bath, region, quarter = '', inside, light = 'day' } = {}) {
  if (bout) return ['bout']
  if (race) return ['race'] // (its music is told by the race itself: music.js racing())
  if (cacus) return ['cacus']
  if (fight) return ['fight']
  const own = slug(inside || quarter)
  const words = bath ? ['baths'] : inside ? [own, indoors(own), 'inside'] : region ? [own, quarter.startsWith('Ostia') ? 'ostia' : 'road'] : [near, own, kinds[quarter] || 'street']
  const list = light === 'dusk' ? [...words.filter(Boolean).map((w) => w + '-dusk'), 'dusk', ...words] : light === 'night' ? [...words.filter(Boolean).map((w) => w + '-night'), 'night', ...(words.includes('ostia') ? ['ostia-dusk'] : [])] : words
  return [...new Set(list.filter(Boolean))]
}
