import { fresh } from './game.js'
export const lessons = [
  ['walk', 'Tap the street to walk', 0],
  ['map', 'Tap open ground on the minimap'],
  ['talk', 'Speak to Flavia · tap Go', 1, 'flavia'],
  ['fight', 'Tap Train to face a pickpocket', 2],
  ['eat', 'Inventory → Flatbread → Eat'],
  ['equip', 'Equipment → Shield → Painted parma'],
  ['skills', 'Open Skills · see Brawling XP'],
  ['subura', 'Walk to Subura', 3, 'gaius'],
  ['baths', 'Walk to the baths', 4, 'baths'],
  ['quay', 'Walk to Salt Quay', 5, 'porter'],
  ['capitol', 'Walk to the Capitol', 6, 'capitol'],
  ['journal', 'Open Quests'],
  ['track', 'Tap Track on a storyline'],
]
// After the introductory scenes, each camera pass waits for arrival on foot.
export function movieAfter(key) {
  const i = lessons.findIndex((row) => row[0] === key)
  if (i < 0) return
  return i < 6 ? lessons[i + 1][2] : lessons[i][2]
}
export const lessonFor = (s) => lessons[s.intro]
// M1: a new journey begins with the M1 opening (5 January): the grain story and
// The Feud stay closed until the opening quests unlock 'grain' and 'feud'
// (gates.js), so the strip follows the public contracts meanwhile.
// newJourney({ legacy: true }) starts the pre-M1 way (grain story first) for tests.
export function newJourney({ legacy = false } = {}) {
  return legacy ? { ...fresh(), track: 'main', intro: 0 } : { ...fresh(), track: 'orders', intro: 0, opening: true }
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
  if (++s.intro === lessons.length) {
    delete s.intro
    s.graduate = true
  }
  return true
}
