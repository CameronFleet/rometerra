import { section, settleOnce } from '../store.js'
import { convert, legacy } from './convert.js'

export const materials={items:{scrap:2,clay:1}}

// The arena purse belongs to bout-record. Only the final school contract
// pays the twenty denarii, skill and standing shared by the two routes.
export function legacyRegistry(s, registry) {
  const q = registry[legacy]
  if (!q) return registry
  if (!section(s)?.paid['wall:fees']) {
    // At the standing cap only the tier point is full. Keep every other
    // part of the unpaid contract visible to both settlement paths.
    if (s.dignitas!==1000) return registry
    return {...registry,[legacy]:{...q,rewards:{...q.rewards,dignitas:0}}}
  }
  const rewards = { gold:0, xp:{}, dignitas:0, items:{}, kit:[], unlocks:[], papers:[] }
  return { ...registry, [legacy]:{...q,rewards} }
}

// old.js supplies an isolated draft. Retain a chosen name or a recorded
// draw even if the player went back to the old game to finish the errand.
export function reconcile(s) {
  const book=section(s), slot=book?.slots.wall, q=s.quests?.['st-wall']
  if (!slot || !q) return false
  const entry=convert(s)
  for (const key of entry.paid) book.paid['wall:'+key]=1
  const {data}=slot
  if (q.done || data.done) return true
  const at=data.at ?? q.at
  if (entry.at>=at) q.flags={...entry.flags,...q.flags}
  if (entry.at>at) {
    if (['lesson','bout'].includes(data.step) && ['won','lost','draw'].includes(data.judged))
      q.flags[data.step]=data.judged
    slot.token++
    slot.check=null
    slot.data={recap:entry.recap}
    if (data.followed) slot.data.followed=true
    if (s.intro!==undefined) {
      q.at=0
      slot.data.at=entry.at
    } else q.at=entry.at
  }
  // No old conversation granted the painter’s stock. A converted
  // journey beyond the painter is owed it once, including on Skip.
  if (entry.at>20 && !book.paid['wall:materials'])
    return settleOnce(s,'wall:materials',materials).paid
  return !!section(s)
}
