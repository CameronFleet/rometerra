import { great, greatAt } from '../landmarks/great.js'
import { gardens } from '../terrain/gardens.js'
import { inSmall } from '../terrain/small-gardens.js'
import { PLAN } from '../city/city-plan.js'
import { cityMood } from '../city/city-mood.js'
import { FEUD, tracked } from '../ui/journal.js'
import { zones } from '../city/world.js'
import { sandPlaces } from '../../quests/sand.js'
import { racePlaces } from '../../quests/races.js'
// Which music belongs where he is: the words of music.json's `where`, the closest first. A word without a piece is silence, so a
// place is quiet until its batch comes, and needs nothing here then.
// Spots with music of their own, ahead of the quarter's: [word, place, metres].
const drill = zones.find((z) => z.name === 'Praetorian drill')
const spots = [
  ...(great.colosseum ? [['arena-gate', sandPlaces['sand-gate'], 25], ['training', sandPlaces['sand-school'], 30]] : []), // Pontia; Bucco's school
  ...(great.circus ? [['stable', racePlaces['race-stables'], 25]] : []), // Celsa and Tonsor
  ...(drill ? [['legions', drill, 45]] : []),
] // (the smaller map has no school, gate or stables)
const toLine = (p, [a, b], [c, d]) => {
  const l = (c - a) ** 2 + (d - b) ** 2, k = l ? Math.max(0, Math.min(1, ((p.x - a) * (c - a) + (p.z - b) * (d - b)) / l)) : 0
  return Math.hypot(p.x - a - k * (c - a), p.z - b - k * (d - b))
}
// The Appian Way outside the Porta Capena, with its tombs.
const appia = PLAN?.roads.find((r) => r.key === 'via-appia')?.pts || []
const tombs = (p) => appia.some((q, i) => i && toLine(p, appia[i - 1], q) < 45)
const garden = (p) => !!PLAN && (!!gardens[greatAt(p.x, p.z)?.id] || inSmall(p.x, p.z))
export const nearWord = (p) => spots.find(([, at, reach]) => Math.hypot(p.x - at.x, p.z - at.z) < reach)?.[0] || (garden(p) ? 'gardens' : tombs(p) ? 'tombs' : undefined)
// What the story says: the city's mood ('flight' after the Rubicon, 'legions' while Caesar's men are in it), and whether he follows The Feud.
export const storyWords = (s) => ({ mood: { flight: 'flight', arrival: 'legions' }[cityMood(s).id], feud: s.intro == null && tracked(s, FEUD) })
//   at: { mood, near, feud, bout, race, spar, drill, cacus, fight, bath, region, quarter, inside, small, game, light }   light: 'day', 'dusk', 'night' (lighting.js: a quest sets it)
//   game: the quest game on the table ('auction'), ahead of the place. small: a shop or a flat, where the street is still heard.
//   inside: the name of the building he is in. A name becomes a word in small letters with dashes: 'Forum Boarium' → 'forum-boarium'.
// At dusk each word is tried with '-dusk' first, then 'dusk', then by day; at night only the night's own words, or silence.
const kinds = { 'Forum Romanum': 'forum', Palatium: 'palatine', Capitoline: 'temple' } // (these are quiet until they have their own; elsewhere it is the street's)
export const slug = (name) => name.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const indoors = (own) => (/^(templ|aedes|pantheon|dei-consentes)/.test(own) ? 'temple' : /(^|-)(domus|house)(-|$)/.test(own) ? 'palatine' : /^(baths|thermae)(-|$)/.test(own) ? 'baths' : '')
export function placeWords({ mood, near, feud, bout, race, spar, drill, cacus, fight, bath, region, quarter = '', inside, small, game, light = 'day' } = {}) {
  if (bout) return ['bout']
  if (race) return ['race'] // (its music is told by the race itself: music.js racing())
  if (cacus) return ['cacus']
  if (spar) return ['training']
  if (drill) return ['legions']
  if (fight) return ['fight']
  if (small) return [...new Set([game, slug(inside || ''), !/^(insula|domus)$/i.test(inside) && 'shop', ...placeWords({ mood, near, feud, region, quarter, light })].filter(Boolean))]
  const own = slug(inside || quarter)
  const words = bath ? ['baths'] : inside ? [own, indoors(own), 'inside'] : region ? [own, quarter.startsWith('Ostia') ? 'ostia' : 'road'] : [mood, near, own, ...(kinds[quarter] ? [kinds[quarter]] : [feud && 'feud', 'street'])]
  const list = light === 'dusk' ? [...words.filter(Boolean).map((w) => w + '-dusk'), 'dusk', ...words] : light === 'night' ? [...words.filter(Boolean).map((w) => w + '-night'), 'night', ...(words.includes('ostia') ? ['ostia-dusk'] : [])] : words
  return [...new Set([game, ...list].filter(Boolean))]
}
