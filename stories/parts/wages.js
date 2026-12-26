import { name, section, settleOnce } from '../store.js'

// Step numbers are zero based, before hand-in. Resume is the next new action.
const progress = {
  main: s => s.step,
  nia: s => s.side?.nia,
  rufus: s => s.side?.rufus,
  story0: s => s.tales?.[0] === 2 && !s.unclePending ? 3 : s.tales?.[0]
}

export function wages(id, rows) {
  const replaces = [...new Set(rows.map(r => r.quest))]
  const trails = {}
  for (const { quest, step, key } of rows) {
    if (!name(quest) || !name(key) || step !== 'final' && !(Number.isSafeInteger(step) && step >= 0))
      throw Error('Invalid wage row')
    if (Object.hasOwn(progress, quest) && step !== 'final') {
      const list = trails[quest] ??= []
      while (list.length <= step) list.push(null)
      list[step] ??= key
    }
  }
  const receipt = key => id + ':' + key
  function convert(s) {
    let at = 0
    const paid = new Set()
    for (const { quest, step, key, resume = 0, kit } of rows) {
      const old = s.quests?.[quest]
      const index = progress[quest]?.(s) ?? old?.at
      if (old?.done || step !== 'final' && index > step) {
        paid.add(key)
        at = Math.max(at, resume)
      }
      if (kit && (s.kit?.owned?.includes(kit) || Object.values(s.kit || {}).includes(kit))) paid.add(key)
    }
    return { at, paid: [...paid], flags: {} }
  }

  function legacyRegistry(s, registry) {
    const paid = s.receipts?.stories?.paid
    if (!paid) return registry
    let out = registry
    for (const { quest, step, key, kit } of rows) {
      const q = out[quest]
      if (!q || !paid[receipt(key)]) continue
      const copy = { ...q }
      if (kit) copy.rewards = { ...q.rewards, kit: (q.rewards?.kit || []).filter(k => k !== kit) }
      else if (step === 'final') copy.rewards = { dignitas: 0 }
      else if (q.steps) copy.steps = q.steps.map((a, i) => {
        if (i !== step) return a
        const { grant, ...rest } = a, clean = { ...rest, xp: {} }
        if (a.choices) clean.choices = a.choices.map(c => ({ ...c, xp: {} }))
        // A choice made on the way in keeps what it gives in its options.
        if (a.options) clean.options = a.options.map(o => typeof o === 'object' ? { ...o, xp: {} } : o)
        return clean
      })
      out = { ...out, [quest]: copy }
    }
    return out
  }

  // Called on old.js's isolated draft. A paid step never implies a paid
  // neighbour. In particular a kit can be owned before the last wage.
  function reconcile(s) {
    const book = section(s), slot = book?.slots[id], q = s.quests?.['st-' + id]
    if (!slot || !q) return false
    const entry = convert(s)
    for (const key of entry.paid) book.paid[receipt(key)] = 1
    if (!q.done && !slot.data.done && entry.at > (slot.data.at ?? q.at)) {
      slot.token++
      slot.check = null
      slot.data = slot.data.followed ? { followed: true } : {}
      if (s.intro !== undefined) {
        q.at = 0
        slot.data.at = entry.at
      } else q.at = entry.at
    }
    for (const { key, owed, award } of rows) {
      if (!owed?.(s) || book.paid[receipt(key)]) continue
      if (!settleOnce(s, receipt(key), award).paid) return false
    }
    return !!section(s)
  }
  return { replaces, trails, convert, legacyRegistry, reconcile }
}
