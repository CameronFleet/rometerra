// M1 fix round (F4, presentation): pure helpers for how people and numbers are shown
// (Node-testable, no DOM).
// - speakerOf(name): the speech panel's label for a speaker: { name, role, kind }, where
//   kind is 'narrator' (Lucius's own page: no avatar letter, italic, a wax mark),
//   'lucius' (his replies), 'history' (a fact footnote) or 'person'. Every named person
//   in the slice's cast gets a short role subtitle (from text-slice.js's cast notes).
// - purse(n): the HUD's money label for n asses, short enough for a 375 px header
//   (4-digit denarii and more are abbreviated; the full sum is the title).
import { cast as castM1 } from '../../quests/text-slice.js'
import { cast as castSand } from '../../quests/text-sand.js' // games
import { cast as castM2 } from '../../quests/text-ink2.js' // M2 (W6): the new cast's names and roles
// M1's cast first (and in M1's order), so a name or word both use keeps its M1 key.
const cast = { ...castM1 }
for (const [k, c] of Object.entries(castM2)) cast[k] ??= c
import { cast as castRaces } from '../../quests/text-races.js' // races
for (const [k, c] of Object.entries(castRaces)) cast[k] ??= c
for (const [k, c] of Object.entries(castSand)) cast[k] ??= c
import { coins } from '../game/game.js'

// One short role per cast key, distilled from cast[k].who.
export const roles = {
  lucius: 'courier · you',
  flavia: 'copyist in the Forum',
  aquila: 'senior clerk of the treasury',
  rex: 'senator of Pompey’s party',
  doorman: 'Aquila’s doorkeeper',
  landlord: 'your landlord in the Subura',
  augur: 'augur of the public college',
  pullarius: 'keeper of the sacred chickens',
  rival: 'rival chicken-keeper',
  keeper: 'night keeper of the Capitol',
  grainseller: 'grain-seller below the Capitol',
  'consul-man': 'freedman of the consul Lentulus',
  rider: 'post rider from the north',
  gateguard: 'watchman at the gate',
  carter: 'hires out carriages',
  gang: 'head of a Red crew',
  tough: 'gang muscle',
  paterfamilias: 'fuller on the Esquiline',
  chief: 'leader of the pit robbers',
  cutpurse: 'Forum pickpocket',
  bathkeeper: 'keeps the bath house',
  porter: 'grain porter',
  gaius: 'seal-cutter in the Subura',
  rumour: 'sells chickpeas and news',
  crowd: 'a citizen',
  soldier: 'man of the levy',
  looter: 'looter',
  matron: 'a senator’s wife on the Palatine',
  steward: 'steward of a great house',
  oldporter: 'porter of a shut house',
  // M2 (W6): The Doors of Saturn. W7 adds the rest of the M2 cast.
  metellus: 'tribune of the plebs',
  centurion: 'centurion, for Caesar',
  smith: 'sent for with hammers',
  // races: the Circus.
  sura: 'drives for the Whites',
  celsa: 'keeps the stables at the Circus',
  starter: 'drops the cloth',
  // games: the arena.
  bucco: 'owns the fighting school',
  trainer: 'trainer at the school',
  pontia: 'paints the bills at the arena',
  segomar: 'gladiator · a Gaul',
  rusticus: 'gladiator · a Samnite',
  bis: 'gladiator · a Thracian',
}
// Lucius's own voice on the page, whatever a scene calls it.
export const narrator = 'Lucius, later'
const narrators = new Set(['lucius, later', 'commentarii', 'narrator'])
const norm = (n) => String(n || '').trim().toLowerCase()
// Names a speaker goes by → cast key: the full name, each word of it (Ancharius, Corax,
// Cursor, Aquila…), without an article ('the carter' → 'carter').
const byName = new Map()
for (const [k, c] of Object.entries(cast)) {
  if (!c.name || k === 'narrator') continue
  const full = norm(c.name)
  byName.set(full, k)
  byName.set(full.replace(/^(the|a|an) /, ''), k)
}
for (const [k, c] of Object.entries(cast)) {
  if (!c.name || k === 'narrator' || /^(the|a|an) /i.test(c.name)) continue
  for (const word of norm(c.name).split(' ')) if (word.length > 2 && !byName.has(word)) byName.set(word, k)
}
export function castKey(name) {
  const n = norm(name)
  return byName.get(n) ?? byName.get(n.replace(/^(the|a|an) /, ''))
}
export function speakerOf(name) {
  const n = String(name || '').trim()
  if (narrators.has(norm(n))) return { name: narrator, role: 'his own account', kind: 'narrator' }
  if (n === 'History') return { name: 'History', role: '', kind: 'history' }
  if (n === 'Lucius') return { name: 'Lucius', role: roles.lucius, kind: 'lucius' }
  // 'Pylades · porter': the role is already in the name.
  const [head, given] = n.split(' · ')
  if (given) return { name: head, role: given, kind: 'person' }
  const k = castKey(n)
  return { name: n, role: (k && roles[k]) || '', kind: 'person' }
}

export function purse(n) {
  const d = Math.floor(n / 16),
    a = n % 16
  let text
  if (d >= 10000) text = Math.floor(d / 1000) + 'k d'
  else if (d >= 1000) text = d.toLocaleString('en-GB') + ' d'
  else if (d >= 100 && a) text = d + ' d'
  else if (a) text = d + ' d ' + a + ' as'
  else text = coins(n)
  return { text, title: coins(n) }
}
