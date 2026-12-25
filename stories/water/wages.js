// Indexed by the old step BEFORE hand-in. The two possible final fees
// share the ledger key. A private ending supplies a second receipt.
import { convert } from './convert.js'
import { settleOnce } from '../store.js'
import { actions } from './rules.js'

export const main=Object.freeze([null,null,'queue','lights','weight','cargo','ledger'])
export const nia=Object.freeze([null,'lamps'])
export const story0=Object.freeze([null,null,'uncle'])
export const trails=Object.freeze({main,nia,story0})

export function keys(id,step,choice) {
  const key=trails[id]?.[step]
  if (!key) return []
  return key==='ledger' && choice==='rufus' ? [key,'private'] : [key]
}

// The pre-story game pays main and nia outside the quest registry.
// A later registry may have either. Never manufacture a missing quest.
export function legacyRegistry(s,registry) {
  const paid=s.receipts?.stories?.paid
  if (!paid) return registry
  let out=registry
  for (const [id,table] of Object.entries(trails)) {
    const q=registry[id]
    if (!q) continue
    const done=i=>table[i] && paid['water:'+table[i]]
    const final=done(table.length-1)
    if (!final && !table.some((_,i)=>done(i))) continue
    const clean={...q}
    if (final) clean.rewards={dignitas:0}
    if (q.steps) clean.steps=q.steps.map((step,i)=>{
      if (!done(i)) return step
      const row={...step,xp:{}}
      if (step.choices) row.choices=step.choices.map(c=>({...c,xp:{}}))
      return row
    })
    out={...out,[id]:clean}
  }
  return out
}

// Called on the bridge's isolated draft. Import receipts as evidence only.
// The older game has already paid the XP, purse and any tier payment.
export function reconcile(s) {
  const book=s.receipts?.stories, slot=book?.slots?.water, q=s.quests?.['st-water']
  if (!slot || !q) return true
  // A new traveller cannot take the boat or follow a second Go marker.
  if (s.opening && s.intro!=null && !s.quests.prologue?.done) return false
  const entry=convert(s)
  for (const key of entry.paid) book.paid['water:'+key]=1
  // A later grain delivery retires an accepted lamp errand. The old
  // reader no longer offers it, even if the player skips from here.
  if (entry.flags.nia===1 && Math.max(entry.at,slot.data.at??q.at)>40 && !book.paid['water:lamps']) {
    const {key,...award}=actions.find(a=>a.id==='guide').award
    if (!settleOnce(s,'water:'+key,award).paid) return false
  }
  if (q.done || slot.data.done) return true
  const flags=q.flags??={}
  for (const [key,value] of Object.entries(entry.flags)) {
    if (typeof value==='number') flags[key]=Math.max(value,flags[key]||0)
    else if (value && !flags[key]) flags[key]=value
  }
  const at=slot.data.at??q.at
  if (entry.at<=at) return true
  const data={recap:entry.recap}
  if (slot.data.followed) data.followed=true
  if (s.intro!==undefined) data.at=entry.at
  else q.at=entry.at
  slot.data=data
  slot.check=entry.at
  slot.token++
  return true
}

// A skip keeps a decision already made. Without a bargain Lucius
// publishes the roll. Earlier independent lamp errands stay separate.
export function skip({at,flags={},paid=[],data={}}) {
  const held=data.job==='settle' && data.path?.[2]
  const choice=flags.settle || (held==='rufus'?'rufus':'flavia')
  const awards=[]
  for (const a of actions) {
    if (a.at<at) continue
    for (const grant of a.awards || (a.award?[a.award]:[])) {
      if (paid.includes(grant.key) || grant.choice && grant.choice!==choice) continue
      awards.push(grant)
    }
  }
  return {at:actions.at(-1).at,choice,flags:{...flags,settle:choice},awards}
}
