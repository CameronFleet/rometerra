import { wages } from '../parts/wages.js'
import { section, settleOnce } from '../store.js'
import { actions, at, end } from './rules.js'

// Two old errands. Zero based before hand-in: The Morning Call 2 sorted the
// callers, 6 made the copy, 7 took the change. The Bearers' Strike 5 made the
// deal, 8 won the street, 10 chose a skill.
const common = wages('breakfast',[
  { quest:'morning-call',step:2,key:'sort' },
  { quest:'morning-call',step:6,key:'copy' },
  { quest:'morning-call',step:7,key:'change' },
  { quest:'morning-call',step:'final',key:'fee' },
  { quest:'bearers',step:5,key:'deal' },
  { quest:'bearers',step:10,key:'lesson' },
  { quest:'bearers',step:'final',key:'wage' }
])
export const { replaces,legacyRegistry,trails } = common

const recaps = {
  letter:'They’re all in. Take the letter through.',
  lift:'We’ve settled. Take your end.',
  receipt:'The slope’s clear. Bring her the contract.',
  lesson:'Your receipt’s signed. Pick your lesson.'
}
const fill = { knot:'dining',offer:'private',rexes:'out',letter:'aloud',lesson:'oratory' }
export function convert(s) {
  const result = common.convert(s), q = s.quests || {}, call = q['morning-call'], strike = q.bearers
  if (strike?.done) result.paid.push('oratory','scribing')
  // Callers once sorted stay sorted. A settled contract is never argued again.
  const first = call?.done || call?.at>2 ? 'letter' : null
  const second = strike?.done ? null : strike?.at>10 ? 'lesson' : strike?.at>8 ? 'receipt' : strike?.at>5 ? 'lift' : null
  const id = second || first
  if (call?.done && strike?.done) return { ...result,at:end,flags:{ ...fill } }
  result.at = id ? at(id) : 0
  if (id) result.recap = recaps[id]
  for (const k of ['knot','offer','rexes','letter']) if (result.at>at(k)) result.flags[k] = fill[k]
  return result
}

// Called on the bridge's isolated draft.
export function reconcile(s) {
  const slot = section(s)?.slots.breakfast, q = s.quests?.['st-breakfast']
  if (!slot || !q) return false
  const entry = convert(s)
  if (!common.reconcile(s)) return false
  const paid = s.receipts.stories.paid
  for (const key of entry.paid) paid['breakfast:'+key] = 1
  if (paid['breakfast:lesson']) paid['breakfast:oratory'] = paid['breakfast:scribing'] = 1
  if (q.done || slot.data.done) return true
  const whole = s.quests['morning-call']?.done && s.quests.bearers?.done
  const opening = s.intro!==undefined, now = slot.data.at ?? q.at
  if (entry.at>now || whole) {
    slot.token++
    slot.check = null
    slot.data = { ...(slot.data.followed && { followed:true }),...(entry.recap && { recap:entry.recap }) }
    q.flags = { ...entry.flags,...q.flags }
    if (opening) slot.data.at = entry.at
    else q.at = entry.at
    // Both errands behind him. Every wage is in the ledger.
    if (whole) {
      if (opening) slot.data.done = true
      else q.done = true
    }
  }
  // Going on in the middle passes jobs he never did here. Their old quests rest from
  // now on, so what they still owed is settled now, as Skip would.
  const reached = slot.data.at ?? q.at
  for (const a of actions) if (a.at<reached || whole)
    for (const { key,choice,...award } of a.awards || [])
      if (!choice && !s.receipts.stories.paid['breakfast:'+key] && !settleOnce(s,'breakfast:'+key,award).paid) return false
  return !!section(s)
}
