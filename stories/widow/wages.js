import { wages } from '../parts/wages.js'
import { section } from '../store.js'
import { at, end } from './rules.js'

// The Auction of the Absent, zero based before hand-in: 4 spotted the shill,
// 7 read the initials, 8 chose a skill, then the fee.
const common = wages('widow',[
  { quest:'auction',step:4,key:'spot',resume:at('follow') },
  { quest:'auction',step:7,key:'initials',resume:at('sign') },
  { quest:'auction',step:8,key:'lesson',resume:at('sign') },
  { quest:'auction',step:'final',key:'fee',resume:end }
])
export const { replaces,legacyRegistry,trails } = common
const old = s => s.quests?.auction

export function convert(s) {
  const result = common.convert(s), q = old(s)
  if (q?.done) {
    result.paid.push('speech','slip')
    result.flags.part = 'rope'
  } else if (q?.at>=8) result.recap = 'You signed. We still owe you.'
  else if (q?.at===7) {
    // The company has named its partners. Only the shared stamp is left.
    result.at = at('veil')
    result.recap = 'You’ve got both halves. Hold them up.'
  } else if (q?.at>=5) result.recap = 'You saw the hand. Follow it.'
  return result
}

export function reconcile(s) {
  const slot = section(s)?.slots.widow, q = s.quests?.['st-widow']
  if (!slot || !q) return false
  const entry = convert(s), was = slot.data.at ?? q.at
  if (!common.reconcile(s)) return false
  const paid = s.receipts.stories.paid
  if (paid['widow:lesson']) paid['widow:speech'] = paid['widow:slip'] = 1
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
  // A finished old quest closes this one. Every wage is in the ledger.
  if (old(s)?.done) {
    q.flags = { ...entry.flags,...q.flags }
    if (opening) slot.data.done = true
    else q.done = true
  }
  return true
}
