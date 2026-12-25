// Legacy at is the NEXT step, including the conditional standoff and search
// lines. Keep records read-only. A title alone does not prove the final fee.
import { restoreCount } from './rules.js'

export const awards = {
  lamps: { xp: { Streetwise: 75 } },
  door: { xp: { Streetwise: 75 } },
  count: { xp: { Scribing: 100 } },
  junior: { denarii: 60, xp: { Scribing: 700, Streetwise: 600, Oratory: 400 },
    papers: ['ledger-leaf', 'count-tally'], unlocks: ['grain', 'aerarium'] },
  hide: { xp: { Streetwise: 1000 } },
  inspection: { xp: { Scribing: 1000 } },
  thief: { xp: { Brawling: 200 } },
  book: { denarii: 350, xp: { Scribing: 6000, Streetwise: 4000, Oratory: 2000 }, papers: ['centurion-tally'] },
  plea: { xp: { Scribing: 900 } },
  ring: { kit: ['scribaring'] },
  river: { denarii: 150, xp: { Scribing: 2500, Oratory: 2000 }, papers: ['paccius-plea', 'margin-notes'] }
}
const through = (q, step) => !!q?.done || q?.at > step
const lines = {
  inside: 'The watch is set. Start at the first bare rail.',
  counted: 'Both shortages are in the book.',
  hidden: 'I remember where you put it.',
  inspected: 'The inspection’s over. Go after the sack.',
  won: 'The sack’s back. Whose name do I put down?',
  filed: 'Your statement stands. See Philargyrus.',
  river: 'The river’s left us one last page.',
  ring: 'Keep your ring. We owe you the balance.',
  closed: 'Your account is settled.'
}
export function convert(s = {}) {
  const q = s.quests || s
  const o = q['open-door'], d = q.doors, l = q.lepidus
  const global = s.flags || {}
  const paid = new Set()
  const flags = {}
  const keep = (k, v) => {
    if (['string', 'boolean', 'number'].includes(typeof v)) flags[k] = v
  }
  for (const key of Object.keys(awards)) {
    if (s.receipts?.stories?.paid?.['saturn:' + key] === 1 || s.paid?.includes?.(key)) paid.add(key)
  }
  const credit = (key, condition) => { if (condition) paid.add(key) }
  credit('lamps', through(o, 3))
  credit('door', through(o, 4))
  credit('count', through(o, 10))
  credit('junior', through(o, 12))
  credit('hide', through(d, 3))
  credit('inspection', through(d, 10))
  credit('thief', through(d, 14))
  credit('book', through(d, 18))
  credit('plea', through(l, 2))
  credit('ring', through(l, 7) || s.kit?.owned?.includes('scribaring') || s.kit?.ring === 'scribaring')
  credit('river', through(l, 7))
  keep('crew', o?.flags?.crew ?? global.gang)
  keep('lamps', o?.flags?.lamps)
  keep('doors', o?.flags?.doors)
  const guard = d?.flags?.guard ?? global.tribunes ?? q['seven-copies']?.flags?.tribunes ??
    (d?.at === 8 ? 'told' : d?.at === 9 ? 'silent' : undefined)
  keep('guard', guard === 'tell' ? 'told' : guard)
  keep('hide', d?.flags?.hide)
  keep('petition', l?.flags?.sort)
  const decision = global.aquila || d?.flags?.aquila
  if (decision) keep('aquila', ({ name: 'named', cover: 'covered' })[decision] ?? decision)
  if (flags.aquila === 'named') flags.desk = 'sealed'
  if (flags.aquila === 'covered') flags.desk = 'repaying'
  if (d || l) flags.april = true
  keep('aprilStep', d?.at)
  const mark=d?.flags?.sparrow
  if (Number.isInteger(mark) && mark>=0 && mark<=8) {
    flags.phase=mark%3
    flags.losses=Math.floor(mark/3)
  }
  keep('petitionStep', l?.at)
  if (through(d, 10)) flags.inspected = true
  if (paid.has('thief') || l) flags.thief = true
  if (flags.hide && (through(d, 12) || d?.at === 11 || d?.at === 12)) flags.found = !['decrees', 'oil'].includes(flags.hide)
  if (through(o, 7) || d || l) flags.watch = true
  Object.assign(flags, restoreCount(s.count || o?.flags))
  if (paid.has('count') || paid.has('junior') || d || l) {
    Object.assign(flags, { bars: 31, sacks: 31, gaps: 3, dust: !!(through(o, 11) || d || l || paid.has('junior')) })
  }
  if (paid.has('junior')) flags.junior = true
  if (through(l, 6) || paid.has('ring') || global.title === 'scriba') flags.scriba = true
  const resume = (at, line) => ({ at, flags, paid: [...paid], recap: lines[line] || '' })
  if (l || paid.has('river') || paid.has('ring')) {
    if (paid.has('river') && paid.has('ring')) return resume(250, 'closed')
    if (paid.has('ring')) return resume(240, 'ring')
    if (through(l, 3) || flags.scriba || paid.has('river')) return resume(230, 'river')
    if (through(l, 2)) return resume(190, 'river')
    if (l?.at===2) return resume(180, 'filed')
    return resume(170, 'filed')
  }
  if (paid.has('book')) return resume(170, 'filed')
  if (d) {
    if (flags.aquila || through(d, 17)) return resume(160, 'filed')
    if (flags.thief) return resume(150, 'won')
    if (d.at >= 7) {
      flags.inspected = true
      return resume(140, 'inspected')
    }
    if (flags.hide || d.at > 3) return resume(120, 'hidden')
    return resume(110, 'counted')
  }
  if (paid.has('junior')) return resume(110, 'counted')
  if (flags.dust) return resume(100, 'counted')
  if (flags.gaps === 3) return resume(90, 'counted')
  if (flags.watch) return resume(80, 'inside')
  if (through(o, 6)) return resume(20)
  return resume(through(o, 3) ? 10 : 0)
}
