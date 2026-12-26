import { wages } from '../parts/wages.js'
import { section, settleOnce } from '../store.js'
import { actions, at, end } from './rules.js'

// Three old errands, played in any order. Zero based before hand-in: Letters for
// Formiae 4 rode the road, 8 won the ambush, 10 read the Greek, 12 chose a skill.
const common = wages('horse',[
  { quest:'muster',step:'final',key:'muster' },
  { quest:'rufus',step:0,key:'ask' },
  { quest:'rufus',step:1,key:'mount' },
  { quest:'formiae',step:4,key:'road' },
  { quest:'formiae',step:10,key:'line' },
  { quest:'formiae',step:12,key:'lesson' },
  { quest:'formiae',step:'final',key:'fee' }
])
export const { replaces,legacyRegistry,trails } = common

// Where a half-finished Formiae goes on. Before the gate nothing has happened yet.
const formiae = [null,null,null,'gate','gate','bassus','bassus','bassus','bassus','receipt','receipt','lesson','lesson']
const recaps = {
  pens:'You held the line. Now find the lad.',
  altar:'You held the line. Touch the altar.',
  wax:'You’ve got the bay. Try Cicero’s front door.',
  gate:'You’ve got the letter. Take the reins.',
  bassus:'The letter’s on the road. So is Bassus.',
  receipt:'You’ve earned your receipt.',
  lesson:'Let me have that slip.'
}
export function convert(s) {
  const result = common.convert(s), q = s.quests || {}, flags = result.flags
  // The drill also pays on the field, before the altar.
  const drilled = q.muster?.done || s.legion?.paid, mounted = s.side?.rufus===2, letter = q.formiae?.done
  if (drilled && !result.paid.includes('muster')) result.paid.push('muster')
  if (letter) result.paid.push('spear','sandals')
  // A letter already on the road goes first. Otherwise the first job not yet done.
  let id = !letter && formiae[q.formiae?.at || 0]
  if (!id) {
    if (drilled && mounted && letter) {
      Object.assign(flags,{ line:'copy',rider:'groom',lesson:'spear' })
      return { ...result,at:end }
    }
    id = !drilled ? null : q.muster?.done || !q.muster ? mounted ? 'wax' : 'pens' : 'altar'
  }
  result.at = id ? at(id) : 0
  if (id) result.recap = recaps[id]
  if (result.at>at('line')) flags.line = 'copy'
  if (result.at>at('rider')) flags.rider = 'groom'
  return result
}

// Called on the bridge's isolated draft.
export function reconcile(s) {
  const slot = section(s)?.slots.horse, q = s.quests?.['st-horse']
  if (!slot || !q) return false
  const entry = convert(s)
  if (!common.reconcile(s)) return false
  const paid = s.receipts.stories.paid
  for (const key of entry.paid) paid['horse:'+key] = 1
  if (paid['horse:lesson']) paid['horse:spear'] = paid['horse:sandals'] = 1
  if (q.done || slot.data.done) return true
  const old = s.quests, whole = old.formiae?.done && (old.muster?.done || s.legion?.paid) && s.side?.rufus===2
  const opening = s.intro!==undefined, now = slot.data.at ?? q.at
  if (entry.at>now || whole) {
    slot.token++
    slot.check = null
    slot.data = { ...(slot.data.followed && { followed:true }),...(entry.recap && { recap:entry.recap }) }
    q.flags = { ...entry.flags,...q.flags }
    if (opening) slot.data.at = entry.at
    else q.at = entry.at
    // All three errands behind him. Every wage is in the ledger.
    if (whole) {
      if (opening) slot.data.done = true
      else q.done = true
    }
  }
  // A letter that had already left passes jobs he never did. Their old quests rest
  // from now on, so what they owed is settled here, as Skip would.
  const reached = slot.data.at ?? q.at
  for (const a of actions) if (a.at<reached || whole)
    for (const { key,choice,...award } of a.awards || [])
      if (!choice && !s.receipts.stories.paid['horse:'+key] && !settleOnce(s,'horse:'+key,award).paid) return false
  return !!section(s)
}
