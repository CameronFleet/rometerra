import { dispatch } from '../../src/game/chronicle.js'
import { level } from '../../src/player/xp.js'
import { section, settleOnce } from '../store.js'
import { actions, at, next, tiersOf } from './rules.js'

// The old Feud is no quest record. s.watch.index counts up to 96 dispatches, eight to a
// chapter, and s.watch.board is the one now open. The first seven dispatches are the
// story's seven jobs, a chapter is one tier. Nothing in s.watch is changed here but the
// open board, and that only together with the receipt that pays for it.
export const replaces = ['feud']
export const trails = {}
export const legacyRegistry = (_,registry) => registry
const recaps = [,
  'Both gangs left receipts. Try the shutter round the back.',
  'The boy saw their runner on the Sacred Way.',
  'One sign, two faces. Now mend that wheel.',
  'The wheelwright pays both. Look in the gate book.',
  'They’re at the bridge. Our friends can help.',
  'The families are across. We’re short a wheel.',
  'Red takes your money. Indigo takes it again.'
]
// An open board counts as delivered: whoever stands in the street with it gets the fee and the credit.
const delivered = s => (s.watch?.index || 0)+(s.watch?.board ? 1 : 0)
const owns = (s,k) => s.kit?.owned?.includes(k) || Object.values(s.kit || {}).includes(k)

export function convert(s) {
  const index = s.watch?.index || 0, n = Math.min(7,delivered(s)), paid = [], flags = {}
  for (let i=1;i<=Math.min(7,index);i++) paid.push('fee-'+i)
  for (let i=1;i<=Math.floor(index/8);i++) paid.push('tier-'+i)
  if (index>=8 || owns(s,'cingulum')) paid.push('cingulum')
  if (index>=16 || owns(s,'pilum')) paid.push('pilum')
  // What he once decided still stands: the seat in the cart, the runners warned or sold.
  const old = s.watch?.decisions || []
  if (next(n)>at('answer')) flags.answer = old[10]===1 ? 'name' : 'protect'
  if (next(n)>at('seat')) flags.seat = old[0]===1 ? 'chest' : 'family'
  return { at:next(n),paid,flags,...(n && { recap:recaps[n] }) }
}

// What an open dispatch would have paid, both answers of a chapter's end included.
export function boardFee(s) {
  const m = dispatch(s), b = s.watch.board, last = m.leg===7
  const pay = level(s.xp.Streetwise)+Math.max(4,m.pay-Math.max(0,(b.hints || 0)-level(s.xp.Scribing)))
  return { denarii:pay+(last ? 45 : 0),xp:{ Streetwise:16,...(b.tiles ? { Scribing:30 } : { Brawling:10 }) },
    ...(last && { items:{ tonic:1 } }) }
}

// Called on the bridge's isolated draft.
export function reconcile(s) {
  const slot = section(s)?.slots.feud, q = s.quests?.['st-feud']
  if (!slot || !q) return false
  const entry = convert(s), has = k => !!s.receipts.stories.paid['feud:'+k]
  const mark = keys => { for (const k of keys) s.receipts.stories.paid['feud:'+k] = 1 }
  mark(entry.paid)
  if (s.watch?.board) {
    const no = s.watch.index+1
    if (!has('fee-'+no) && !has('old-'+no) && !settleOnce(s,'feud:old-'+no,boardFee(s)).paid) return false
    if (no<=7) mark(['fee-'+no])
    s.watch = { ...s.watch,board:null }
  }
  if (q.done || slot.data.done) return !!section(s)
  const opening = s.intro!==undefined, now = slot.data.at ?? q.at
  if (entry.at>now) {
    slot.token++
    slot.check = null
    slot.data = { ...(slot.data.followed && { followed:true }),...(entry.recap && { recap:entry.recap }) }
    if (opening) slot.data.at = entry.at
    else q.at = entry.at
  }
  const reached = slot.data.at ?? q.at
  if (Object.keys(entry.flags).length) q.flags = { ...entry.flags,...q.flags }
  // Jobs he did as old dispatches paid their fee then. The belt, the posts and the
  // training that go with them in the story are owed, and settled here once.
  for (const a of actions) if (a.at<reached)
    for (const { key,choice,...award } of a.awards || [])
      if (!choice && !has(key) && !settleOnce(s,'feud:'+key,purse(s,key,award)).paid) return false
  return !!section(s)
}
// A job's fee grows with Streetwise, exactly as the old dispatches' fee did.
export const purse = (s,key,award) => key.startsWith('fee-') ? { ...award,denarii:award.denarii+level(s.xp.Streetwise) } : award
export const postsOf = tiersOf
