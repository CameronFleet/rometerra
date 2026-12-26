import { section, settleOnce } from '../store.js'
import { convert } from './convert.js'
import { end, exit, lamp } from './rules.js'

// The last talk carries a single wage. Removing the entire reward also
// disables a tier default, without cancelling the talk or its story flags.
export function legacyRegistry(s, registry) {
  if (!registry.prologue || s.receipts?.stories?.paid?.['post:wage'] !== 1) return registry
  return { ...registry, prologue: { ...registry.prologue, rewards: { dignitas: 0 } } }
}

// The bridge calls this on its protected draft. Conversion may have run
// before a return to First Day with the switch off. Never rewind a job.
export function reconcile(s) {
  const book = section(s)
  if (!book) return false
  const slot = book.slots.post
  if (!slot) return true
  const q = s.quests['st-post']
  const copy = { ...s }
  function settle(key, award) {
    const r = settleOnce(copy, 'post:' + key, award)
    return r.paid || r.before
  }
  // An earlier save can contain the choice without its receipt.
  if (!book.paid['post:light'] && q.flags?.lamp === lamp.choice && !settle(lamp.key, { xp: lamp.xp })) return false
  if (!q.done && !slot.data.done) {
    const old = convert(s)
    for (const key of old.paid) if (!settle(key, {})) return false
    const at = slot.data.at ?? q.at
    const close = old.flags.open && s.intro == null
    if (close || old.at > at) {
      const flags = { ...old.flags, ...q.flags, ...slot.data.post }
      if (flags.sign) flags.witness = flags.sign
      if (flags.witness) delete flags.ask
      const next = { at: old.at, flags }
      const data = {}
      if (close) {
        const plan = exit({ ...next, paid: old.paid }, !!old.flags.skipped)
        if (!plan.ok) return false
        for (const { key, ...award } of plan.grants) if (!settle(key, award)) return false
        Object.assign(next, { at: end, done: true, flags: plan.state.flags })
      } else {
        next.at = 0
        data.at = old.at
        if (slot.data.followed) data.followed = true
        if (old.recap) data.recap = old.recap
      }
      const ledger = copy.receipts.stories
      const post = { token: slot.token + 1, check: old.at, data }
      copy.quests = { ...s.quests, 'st-post': next }
      copy.receipts = { ...copy.receipts, stories: { ...ledger, slots: { ...ledger.slots, post } } }
    }
  }
  if (!section(copy)) return false
  Object.assign(s, copy)
  return true
}
