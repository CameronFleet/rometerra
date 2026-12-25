// Legacy advance/complete take a registry argument. Use a per-save view
// so that a disabled story cannot make a paid step payable again, and
// one traveller's receipts cannot alter the next traveller's registry.
import { section, settleOnce } from '../store.js'
import { convert, awards } from './convert.js'

const contracts={
  'open-door':{ final:'junior', lamps:'lamps', doors:'door', count:'count' },
  doors:{ final:'book', hide:'hide', count:'inspection', fight:'thief' },
  lepidus:{ final:'river', sort:'plea' }
}
export function legacyRegistry(s,registry) {
  const receipts=section(s)?.paid
  if(!receipts) return registry
  const paid=key=>receipts['saturn:'+key]===1
  const view={...registry}
  for(const [id,keys] of Object.entries(contracts)) {
    const q=registry[id]
    if(!q) continue
    const steps=q.steps.map(a=>keys[a.id] && paid(keys[a.id]) ? {...a,xp:{}} : a)
    const rewards={...q.rewards}
    if(paid(keys.final)) Object.assign(rewards,{gold:0,dignitas:0,xp:{},papers:[],unlocks:[]})
    if(id==='lepidus' && paid('ring')) rewards.kit=[]
    view[id]={...q,steps,rewards}
  }
  return view
}

// On a writable draft after the backup and before selecting a resumed
// action. A story can be paused while the earlier quest passes it.
export function reconcile(s) {
  const book=section(s)
  const live=book?.slots.saturn
  if(!live) return false
  const next=convert(s)
  const q=s.quests['st-saturn']
  const data=live.data
  const copy={...s,receipts:{...s.receipts,stories:{...book,paid:{...book.paid}}}}
  const ledger=copy.receipts.stories
  for(const key of next.paid) ledger.paid['saturn:'+key]=1
  // The soldier's count has been retired. Its XP is outstanding on
  // saves between the inventory briefing and the last inventory call.
  const d=s.quests.doors
  if(d?.at>=7 && d.at<=10 && !d.done) {
    const {paid,before}=settleOnce(copy,'saturn:inspection',awards.inspection)
    if(!paid && !before) return false
  }
  if(!q.done && !data.done && next.at>(data.at??q.at)) {
    const flags={...q.flags,...data.record,...next.flags}
    const record={...flags}
    const fresh={record,recap:next.recap}
    if(data.followed) fresh.followed=true
    if(data.at!==undefined) fresh.at=next.at
    const slot={...live,token:live.token+1,data:fresh,check:null}
    copy.quests={...s.quests,'st-saturn':{...q,flags,at:data.at!==undefined?0:next.at}}
    const out=copy.receipts.stories
    out.slots={...out.slots,saturn:slot}
  }
  if(!section(copy)) return false
  Object.assign(s,copy)
  return true
}
