import { fulfilled } from '../quests/quests.js'
import { fresh } from './game.js'
import { text, cast } from '../../quests/text-slice.js'
// M1: the First Day is Lucius's courier round on the Nones of January (text-slice.js
// prologue.lessons): the same lessons, flyovers and mechanics, new words.
// s.intro is an index into this list, so a lesson is never taken out of it: the third of the old
// four deliveries (the Salt Quay) is RETIRED (clarity round, 21 Dec 2026: four rounds of Go, Hand
// over, Continue were one too many) and stepped over, by new games and by saves that stopped at it.
const say = text.prologue.lessons
export const lessons = [
  ['walk', say.walk.hint, 0],
  ['map', say.map.hint],
  ['talk', say.talk.hint, 1, 'flavia'],
  ['fight', say.fight.hint, 2],
  ['eat', say.eat.hint],
  ['equip', say.equip.hint],
  ['skills', say.skills.hint],
  ['subura', say.subura.hint, 3, 'gaius'],
  ['baths', say.baths.hint, 4, 'baths'],
  ['quay', '', 5, 'porter', 'retired'],
  ['capitol', say.capitol.hint, 6, 'capitol'],
  ['journal', say.journal.hint],
  ['track', text.wiring.prologue.trackHint],
]
// The line that goes with a lesson: [speaker name ('' for Lucius's own page), line].
// Deliveries are spoken on arrival; the rest when the lesson begins.
export const spokenOnArrival = ['subura', 'baths', 'capitol', 'track']
// F3: the courier round's three stops are real deliveries (four letters each): on arrival
// Lucius hands them over and the recipient answers in the speech panel (ink-view.js deliver).
export const deliveries = ['subura', 'baths', 'capitol']
export function deliveryLines(key) {
  const d = text.wiring.deliveries[key]
  if (!d) return null
  const list = d.lines || [say[key].say]
  return {
    lines: list.map((l) => l[1]),
    who: list.map(([k]) => (k === 'narrator' ? text.wiring.narrator : k === 'lucius' ? 'Lucius' : cast[k]?.name ? cast[k].name[0].toUpperCase() + cast[k].name.slice(1) : k)),
    to: d.to,
    where: d.where,
    give: d.give,
    choice: d.choice || null, // the dead man's letter at the baths
  }
}
export function lessonLine(key) {
  const l = say[key]?.say
  if (!l) return null
  return [l[0] === 'narrator' ? '' : cast[l[0]]?.name || l[0], l[1]]
}
// Flavia's lesson: the round of twelve letters, and a cutpurse who has seen the satchel.
export const flaviaLesson = {
  lines: [say.talk.say[1], ...text.wiring.prologue.talk.map((l) => l[1]), say.fight.say[1]],
  who: ['Flavia', 'Lucius', 'Flavia', cast.cutpurse.name[0].toUpperCase() + cast.cutpurse.name.slice(1)],
  button: text.wiring.prologue.train,
}
// F3: at most two flyovers interrupt the First Day, both after a delivery on foot (never
// after a minimap tap): the Subura and the Capitol. The other five stay in Replay flyovers.
export const tutorialFlights = { subura: 3, capitol: 6 }
export const movieAfter = (key) => tutorialFlights[key]
const live = (i) => (lessons[i]?.[4] ? live(i + 1) : i)
export const lessonFor = (s) => lessons[live(s.intro)]
export const lessonCount = lessons.filter((l) => !l[4]).length
export const lessonNumber = (s) => lessons.slice(0, live(s.intro)).filter((l) => !l[4]).length + 1
// Still in the First Day: his first quest, letter included. The Journal and the map show only what it needs
// (quests-view.js, main.js) and the streets keep their names to themselves. Older saves are never beginners.
export const beginner = (s) =>
  !!s.opening && !fulfilled(s, 'prologue') && (s.intro != null || (!s.errand && !s.parked && !s.orders && !Object.keys(s.rests || {}).length && !s.legion?.runs && !Object.values(s.xp || {}).some((v) => v > 400))) && !Object.entries(s.quests || {}).some(([k, q]) => k !== 'prologue' && (q?.done || q?.at > 0))
// M1: a new journey begins with the M1 opening (5 January): the grain story and
// The Feud stay closed until the opening quests unlock 'grain' and 'feud'
// (gates.js), so `track` names the public contracts meanwhile: not his choice (contract.js).
// newJourney({ legacy: true }) starts the pre-M1 way (grain story first) for tests.
export function newJourney({ legacy = false } = {}) {
  return legacy ? { ...fresh(), track: 'main', intro: 0 } : { ...fresh(), track: 'orders', contract: false, intro: 0, opening: true }
}
export function restart(page, action) {
  return page === 'new' && action === 'erase' ? newJourney() : null
}
export function confirmButtons(btn) {
  return btn('Back up this save first', 'backup') + btn('Start a new game', 'erase') + btn('Cancel', 'close')
}
export function advanceLesson(s, key) {
  if (lessonFor(s)?.[0] !== key) return false
  if (key === 'fight' && !s.issued) {
    s.issued = true
    s.bag.bread = (s.bag.bread || 0) + 2
    if (!s.kit.owned.includes('parma')) s.kit.owned.push('parma')
  }
  s.intro = live(live(s.intro) + 1)
  if (s.intro === lessons.length) {
    delete s.intro
    s.graduate = true
  }
  return true
}
