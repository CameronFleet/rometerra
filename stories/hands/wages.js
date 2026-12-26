import { wages } from '../parts/wages.js'
import { section } from '../store.js'
import { at,end } from './rules.js'

// The old errand paid once, at the end: 30 denarii and 400 Athletics. The
// other rows only say where somebody who had begun it goes on from. The purse
// of the old race belongs to that race and stays there.
const common = wages('hands',[
  { quest:'both-hands',step:2,key:'ride',resume:at('laps') },
  { quest:'both-hands',step:3,key:'race',resume:at('colours') },
  { quest:'both-hands',step:5,key:'colour',resume:end },
  { quest:'both-hands',step:'final',key:'fee',resume:end }
])
export const { replaces,legacyRegistry,trails } = common
const old = s => s.quests?.['both-hands']
const cloth = s => { const c = s.flags?.['race-colour']; return ['white','red','blue','green'].includes(c) ? c : 'white' }

export function convert(s) {
  const result = common.convert(s), q = old(s)
  if (q?.done) result.flags = { laps:'placed',colours:cloth(s),hand:'gentle' }
  else if (q?.at>=6) {
    result.flags = { laps:'placed',colours:cloth(s) }
    result.recap = 'Your ribbon’s waiting.'
  } else if (q?.at>=4) {
    result.flags = { laps:'placed' }
    result.recap = 'You came home. Now choose your colours.'
  } else if (q?.at===3) result.recap = 'You’ve done the bend. White bay, over there.'
  return result
}
export function reconcile(s) {
  const slot = section(s)?.slots.hands, q = s.quests?.['st-hands']
  if (!slot || !q) return false
  const entry = convert(s), was = slot.data.at ?? q.at
  if (!common.reconcile(s)) return false
  if (q.done || slot.data.done) return true
  if (entry.at>was) {
    q.flags = { ...entry.flags,...q.flags }
    if (entry.recap) slot.data.recap = entry.recap
  }
  // A finished old errand closes this one. Its wage is in the ledger.
  if (old(s)?.done) {
    q.flags = { ...entry.flags,...q.flags }
    if (s.intro!==undefined) slot.data.done = true
    else q.done = true
  }
  return true
}
