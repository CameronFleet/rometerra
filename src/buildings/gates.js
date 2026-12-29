// M1: what is open to this player. One function, isOpen(s, key), answers for the
// story gates (the grain story and The Feud, closed at the start of a NEW journey
// until the opening quests unlock them) and for quest unlocks (skills such as
// Pietas, places such as the Aerarium interior). Pure: no DOM.
//
// - Old saves (v2, migrated) and any save without `opening` have the grain story
//   and The Feud open, exactly as before.
// - A journey begun with the M1 opening carries `opening: true`; 'feud' and 'grain'
//   open when a quest reward lists them in `unlocks` (W6: News from the Rubicon and
//   The Open Door).
// - Every other key is open only once unlocked (s.unlocks).
import { creditedGate } from '../../stories/old.js'
export const gates = { feud: 'opening', grain: 'opening' }
export function isOpen(s, key) {
  if (s?.unlocks?.includes(key) || creditedGate(s, key)) return true
  if (gates[key] === 'opening') return !s?.opening
  return false
}
export function unlock(s, key) {
  if (typeof key !== 'string' || !key) return false
  s.unlocks ??= []
  if (s.unlocks.includes(key)) return false
  s.unlocks.push(key)
  return true
}
// Skills learned through a quest. Their XP is kept at 0 (and no training method
// pays it) until unlocked; Skills shows them greyed with where they are learned.
export const lockedSkills = {
  Pietas: { key: 'pietas', note: 'Learned in The Birds Will Not Be Hurried' },
}
export const skillOpen = (s, k) => !lockedSkills[k] || isOpen(s, lockedSkills[k].key)
