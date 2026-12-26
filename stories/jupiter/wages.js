import { wages } from '../parts/wages.js'
import { section } from '../store.js'
import { at, end } from './rules.js'

// Zero based, before hand-in. Birds: 5 named Zoilus, 10 the augur's lesson.
// Water for Vesta: 5 the carry. Mola Salsa: 3 the sheaves, 4 the oven.
const common = wages('jupiter',[
  { quest:'birds',step:5,key:'clue',resume:at.dish },
  { quest:'birds',step:10,key:'sign',resume:at.vow },
  { quest:'birds',step:'final',key:'birds',resume:at.tag },
  { quest:'vesta',step:5,key:'carry',resume:at.lip },
  { quest:'vesta',step:'final',key:'water',resume:at.sack },
  { quest:'mola',step:3,key:'grain',resume:at.seal },
  { quest:'mola',step:4,key:'meal',resume:at.proof },
  { quest:'mola',step:'final',key:'letter',resume:end }
])
export const { replaces,legacyRegistry,trails } = common

export function convert(s) {
  const result = common.convert(s), { birds,vesta,mola } = s.quests || {}
  if (mola?.done) {
    // All three are over, and so is this one. The hearing went ahead.
    result.flags = { vow:'offer',answer:'expose' }
  } else if (mola?.at>4) result.recap = 'You’ve made enough. Show Cornelia.'
  else if (mola?.at>3) result.recap = 'You have the spelt. Livia’s waiting.'
  else if (vesta?.done) result.recap = 'We have the water. Try the mill.'
  else if (vesta?.at>5) result.recap = 'Nearly there. Mind the water.'
  else if (vesta?.at>2) {
    // The jar is already on his hip.
    result.at = at.dip
    result.recap = 'You have the jar. Now fill it.'
  } else if (birds?.done) result.recap = 'Birds are fed. Take the tag to Cornelia.'
  return result
}
export function reconcile(s) {
  const slot = section(s)?.slots.jupiter, q = s.quests?.['st-jupiter']
  if (!slot || !q) return false
  const entry = convert(s), was = slot.data.at ?? q.at
  if (!common.reconcile(s)) return false
  if (q.done || slot.data.done) return true
  const now = slot.data.at ?? q.at, opening = s.intro !== undefined
  if (entry.at>now) {
    slot.token++
    slot.check = null
    slot.data = slot.data.followed ? { followed:true } : {}
    if (opening) slot.data.at = entry.at
    else q.at = entry.at
  }
  if (entry.at>was && entry.recap) slot.data.recap = entry.recap
  if (s.quests?.mola?.done) {
    q.flags = { ...entry.flags,...q.flags }
    if (opening) slot.data.done = true
    else q.done = true
  }
  return true
}
