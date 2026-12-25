import { wages } from '../parts/wages.js'
import { section } from '../store.js'
import { end } from './rules.js'

// The Balneum uses s.bath.step, unlike a registry quest. Adapt a shallow
// view for the part. The old record and the three short tales stay intact.
const common = wages('baths',[{quest:'bath',step:3,key:'toll',resume:end}])
export const {replaces,legacyRegistry} = common
export const trails = {bath:[null,null,null,'toll']}
const old = s=>s.bath?.step ?? 0
const adapted = s=>({...s,quests:{...s.quests,bath:{at:old(s)}}})
const returns = ['','Try the chest by the cold plunge.','Warm the wax over the coals.','Take the soft scrap into the steam.']

export function convert(s) {
  const n = old(s)
  const result = common.convert(adapted(s))
  if (n>=4) {
    result.flags.list = n===4 ? 'warn' : 'sell'
    result.paid.push('warn','sell')
  } else {
    result.at = n*10
    if (n) result.recap = returns[n]
  }
  return result
}

export function reconcile(s) {
  const slot = section(s)?.slots.baths, q = s.quests?.['st-baths']
  if (!slot || !q) return false
  const entry = convert(s), was = slot.data.at ?? q.at, token = slot.token
  if (!common.reconcile(adapted(s))) return false
  const paid = s.receipts.stories.paid
  // The common receipt closes both routes, including an opposite replay.
  if (paid['baths:toll']) paid['baths:warn'] = paid['baths:sell'] = 1
  if (q.done || slot.data.done || entry.at<was) return true
  if (entry.at>was || entry.flags.list) {
    slot.token = token+1
    slot.check = null
    slot.data = slot.data.followed && !entry.flags.list ? {followed:true} : {}
    if (entry.recap) slot.data.recap = entry.recap
    if (s.intro!==undefined) slot.data.at = entry.at
    else q.at = entry.at
    if (entry.flags.list) {
      q.flags = {...q.flags,...entry.flags}
      if (s.intro!==undefined) slot.data.done = true
      else q.done = true
    }
  }
  return true
}
