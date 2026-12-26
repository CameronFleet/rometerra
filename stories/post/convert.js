import { end } from './rules.js'

// Read the old save after v3 migration. Optional evidence comes from a surviving
// delivery/scene record. ink-view itself did not persist the towel answer.
export function convert(s = {}) {
  const q = s.quests?.prologue
  const i = s.intro
  const recorded = s.witness ?? s.signature ?? q?.flags?.witness ?? q?.flags?.baths ?? s.flags?.witness
  const flags = {}
  const paid = new Set()
  for (const [key, value] of Object.entries(s.receipts?.stories?.paid || {}))
    if (key.startsWith('post:') && value === 1) paid.add(key.slice(5))
  if (typeof recorded === 'string' && recorded) flags.witness = /^(towel|bath\s*keeper|keeper)$/i.test(recorded.trim()) ? 'keeper' : recorded
  if (s.issued || s.issuedGear) paid.add('starter')
  if (s.kit?.owned?.includes('parma') || s.kit?.shield === 'parma') flags.parma = true
  if (s.kit?.shield === 'parma' || i >= 6) flags.equipped = true
  if (s.ate || i >= 5) flags.ate = true
  if (s.rescued || s.fireRescue || s.tales?.[1] >= 3) flags.rescued = true
  if (s.tales?.[1] > 0) flags.fireStep = s.tales[1]
  if (i >= 4 || s.fought) paid.add('bout')
  if (i >= 8 || s.deliveries?.subura) flags.subura = true
  if (i >= 9 || s.deliveries?.baths) flags.baths = true
  if (i >= 11 || s.deliveries?.capitol) flags.capitol = true
  const other = Object.entries(s.quests || {}).some(([k, v]) =>
    k !== 'prologue' && k !== 'st-post' && (v?.done || v?.at > 0))
  const veteran = s.veteran || other || (s.version && !s.opening && i == null) ||
    s.step > 0 || s.watch?.index > 0 || (i == null && (s.errand || s.parked || s.orders ||
    Object.keys(s.rests || {}).length || s.legion?.runs || Object.values(s.xp || {}).some(x => x > 400)))
  const result = (at, recap = '') => ({ at, flags, paid: [...paid], recap })
  // The retired title skip removed intro and left the prologue card waiting.
  if (s.skipped || s.graduate || q?.done || veteran || (s.opening && i == null) || i >= 13) {
    // Graduation and the orders board both precede Flavia’s last talk.
    if (q?.done === true) paid.add('wage')
    if (veteran) paid.add('starter')
    flags.open = true
    flags.skipped = !!s.skipped || !!(s.opening && i == null && !s.graduate && !q?.done && !veteran)
    return result(end)
  }
  if (flags.capitol || flags.baths) {
    if (!flags.witness) flags.ask = true
    if (flags.capitol) return result(290, 'Nysa’s waiting at Salt Quay.')
    return result(190, 'Take that wet tag to Gaius.')
  }
  if (flags.subura) {
    flags.advance = 5
    return result(140, 'Buy the oil. Felix will meet you at the baths.')
  }
  if (i >= 4 || s.fought) {
    flags.hurt = true
    return result(!flags.ate ? 40 : !flags.equipped ? 50 : 60, 'Bag’s safe. Look for a tag with an eel.')
  }
  if (i > 0 || q?.at >= 2) return result(10, 'He’s got my bag!')
  return result(0)
}
