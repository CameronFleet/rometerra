// Only the switches are eager. A retired story still owes this save a wage
// calculation, never a world, actor, recording or scene.
import { on } from './switch.js'

const archived = null // build.js supplies replacement IDs even if a module fails
const contracts = new Map()
let quests, tiers
export function useQuests(registry, tierDignitas) {
  quests = registry
  tiers = tierDignitas
}

export function bind(story, wages = story.wages, switches = on) {
  const { id, replaces } = story
  if (!replaces.length && !wages) return
  contracts.set(id, { id, replaces, switches, wages, name: story.name })
}
// What the player now knows a replaced quest as, for "needs …" lines.
export function knownAs(key) {
  for (const { id, name, switches, replaces } of contracts.values())
    if (name && switches?.[id] && replaces.includes(key)) return name
}

let warning = false
function unavailable(id, replaces, error) {
  // Never guess which of an unreadable story's wages remain outstanding.
  // Source-only builds lack the release table if story.js itself is missing.
  contracts.set(id, { id, replaces: replaces ?? Object.keys(quests || {}), failed: true })
  if (!warning) console.warn('Story unavailable: ' + id + ' · ' + (error?.message || 'load failed'))
  warning = true
}
export function reportUnavailable(notify) {
  if (warning) notify('A story could not load. Its quests are paused for this visit.')
  warning = false
}

export async function readStory(id, retry = false, remember = () => {}) {
  const suffix = retry ? '?retry' : ''
  let story
  if (archived && !on[id]) {
    if (!Object.hasOwn(archived, id)) return null
    story = { id, replaces: archived[id] }
  } else {
    story = (await import('./' + id + '/story.js' + suffix)).story
    if (!story && !on[id]) return null
    if (story?.id !== id) throw Error('Wrong story in ' + id)
    remember(story.replaces)
    if (!story.files.includes('stories/' + id + '/wages.js')) return story
  }
  const { legacyRegistry, reconcile, trails } = await import('./' + id + '/wages.js' + suffix)
  if (typeof legacyRegistry !== 'function' || typeof reconcile !== 'function') throw Error('Missing wages for ' + id)
  return { ...story, wages: { legacyRegistry, reconcile, trails } }
}

const ledger = s => s?.receipts?.stories
// The short-lived preview stored the run inside its real slot. Move just
// that run on read, leaving both checkpoints and every paid key intact.
export function readReplay(s) {
  const slots = ledger(s)?.slots
  if (!slots || Object.hasOwn(s.receipts, 'storyReplay')) return
  const prior = Object.keys(slots).filter(id => slots[id]?.replay?.quest && slots[id].replay.slot)
  if (prior.length !== 1) return
  const [id] = prior
  s.receipts.storyReplay = { ...slots[id].replay, id }
  delete slots[id].replay
}

const keys = s => Object.keys(ledger(s)?.paid || {})
const owners = s => new Set(keys(s).map(k => k.split(':')[0]))

async function attempt(id, switches, read) {
  let replaces = archived?.[id]
  for (const retry of [false, true]) {
    try {
      const story = await read(id, retry, ids => { if (Array.isArray(ids)) replaces = ids })
      if (!story && !switches[id]) return null
      if (story?.id !== id) throw Error('Wrong story in ' + id)
      if (switches[id]) {
        const { prepare } = await import('./engine.js')
        prepare(story)
        for (const place of Object.values(story.places))
          if (!Number.isFinite(place.x) || !Number.isFinite(place.z)) throw Error('Invalid place in ' + id)
      }
      bind(story, story.wages, switches)
      return story
    } catch (error) {
      if (retry) unavailable(id, replaces, error)
    }
  }
  return null
}

// Only known slots can select a module. Enabled slots are loaded separately
// by the game for play, before the opening can offer an old quest.
export async function prepare(s, switches = on, read = readStory) {
  if (!ledger(s)) return
  const ids = owners(s)
  for (const id of Object.keys(ledger(s).slots || {})) ids.add(id)
  for (const id of ids) {
    if (!Object.hasOwn(switches, id) || switches[id]) continue
    // A disabled story has no runtime to dismiss its temporary run.
    if (s.receipts.storyReplay?.id === id) delete s.receipts.storyReplay
    if (contracts.has(id)) continue
    await attempt(id, switches, read)
  }
}

export async function playable(switches, read = readStory) {
  const ids = Object.keys(switches).filter(id => switches[id])
  return (await Promise.all(ids.map(id => attempt(id, switches, read)))).filter(Boolean)
}

// A ring or a step can have its own receipt. Only losing the final
// wage cancels the tier payment. A wage without coin can say dignitas: 0.
function finalWasPaid(before, after) {
  if (!before) return false
  if (!after) return true
  if (before.dignitas !== 0 && after.dignitas === 0) return true
  if (before.gold) return !after.gold
  const left = r => Object.values(r.xp || {}).some(Boolean) || Object.values(r.items || {}).some(Boolean) || r.papers?.length
  return left(before) && !left(after)
}

function adjusted(s, reg, contract) {
  if (!contract?.wages) return reg
  let out = contract.wages.legacyRegistry(s, reg)
  for (const id of contract.replaces) {
    const q = out[id]
    if (q && finalWasPaid(reg[id]?.rewards, q.rewards) && q.rewards?.dignitas !== 0)
      out = { ...out, [id]: { ...q, rewards: { ...q.rewards, dignitas: 0 } } }
  }
  return out
}

export function view(s, registry) {
  if (!ledger(s)) return registry
  for (const id of owners(s)) {
    const contract = contracts.get(id)
    try { registry = adjusted(s, registry, contract) }
    catch (error) { unavailable(id, contract.replaces, error) }
  }
  return registry
}

// Compare the same wage table either side of just this receipt, so the
// story doesn't need to copy the old tier or maintain a second key map.
export function honour(s, after, key) {
  const contract = contracts.get(key.split(':')[0])
  if (!quests || !contract?.wages) return 0
  const before = adjusted(s, quests, contract), next = adjusted(after, quests, contract)
  let sum = 0
  for (const id of contract.replaces) {
    const q = before[id]
    if (q && finalWasPaid(q.rewards, next[id]?.rewards)) sum += q.rewards?.dignitas ?? tiers[q.tier] ?? 0
  }
  return sum
}

// Evidence for requirements only. Keep the old flags, journal and progress
// intact even when a completed story opens the same door.
export function credits(s) {
  const done = new Set()
  const slots = ledger(s)?.slots
  if (slots) for (const { id, replaces } of contracts.values()) {
    const slot = slots[id], q = s.quests?.['st-' + id]
    if (slot && q && (q.done || slot.data?.done)) for (const key of replaces) done.add(key)
  }
  return done
}

export function creditedGate(s, key) {
  if (!ledger(s)) return false
  for (const id of credits(s)) if (id === key || quests?.[id]?.rewards?.unlocks?.includes(key)) return true
  return false
}

// The Feud's old dispatches lie in s.watch, a number and a board, without a quest record. An open board is
// played or left the old way first: nothing of it is lost while the story waits for its first Talk.
export function resting(s, key) {
  if (key === 'feud' && s.watch?.board) return false
  const at = key === 'main' ? s.step : key === 'nia' ? s.side?.nia : key === 'rufus' ? s.side?.rufus : key === 'story0' ? s.tales?.[0] : key === 'bath' ? s.bath?.step : key === 'feud' ? s.watch?.index : 0
  const record = at || s.quests?.[key]
  if (record?.done) return false
  for (const { id, switches, replaces, failed } of contracts.values())
    if (replaces.includes(key) && (failed || switches[id] && (!record || ledger(s)?.slots?.[id]))) return true
  return false
}

export const hasWages = id => !!contracts.get(id)?.wages

// A converter can replace its slot and settle outstanding grants. Give it
// isolated input and publish only its own records and the award fields.
export function reconcile(draft, id) {
  const wages = contracts.get(id)?.wages
  if (!wages) return true
  const before = ledger(draft)
  try {
    const copy = structuredClone(draft)
    if (wages.reconcile(copy) !== true) return false
    const after = ledger(copy)
    if (Object.keys(before.paid).some(k => after.paid[k] !== 1)) return false
    if (Object.keys(after.paid).some(k => !before.paid[k] && !k.startsWith(id + ':'))) return false
    const slot = after.slots[id], key = 'st-' + id
    if (slot.token < before.slots[id].token) return false
    const slots = { ...before.slots, [id]: slot }
    draft.receipts = { ...draft.receipts, stories: { ...before, slots, paid: after.paid } }
    draft.quests = { ...draft.quests, [key]: copy.quests[key] }
    for (const field of ['gold', 'asses', 'dignitas', 'xp', 'bag', 'kit', 'papers', 'unlocks'])
      if (JSON.stringify(copy[field]) !== JSON.stringify(draft[field])) draft[field] = copy[field]
    // The old board is settled in the ledger. It leaves the street with that very write, never before.
    if (id === 'feud' && draft.watch?.board && copy.watch?.board === null) draft.watch = { ...draft.watch, board: null }
    promote(draft, titleOf(copy))
    return true
  } catch (error) {
    console.warn(error)
    return false
  }
}

// Older errands store an index, not a quest record. Each slot supplies
// the local receipt key at each old index, including any unpaid speeches.
export function trailPaid(s, key, at) {
  const book = ledger(s)
  if (!book?.paid) return false
  for (const { id, wages } of contracts.values()) {
    const receipt = wages?.trails?.[key]?.[at]
    if (receipt && book.paid[id + ':' + receipt] === 1) return true
  }
  return false
}

// The Feud's charters. A chapter finished the old way or a tier earned in the new story opens the same post, and a
// post bought on a tier of the story lies in the ledger: the old list only takes what the old count allows.
const paidFeud = (s, key) => ledger(s)?.paid?.['feud:' + key] === 1
export const feudPaid = paidFeud
export const feudTier = (s, n) => (s.watch?.index || 0) >= n * 8 || paidFeud(s, 'tier-' + n)
export const feudTiers = s => Array.from({ length: 12 }, (_, i) => feudTier(s, i + 1)).filter(Boolean).length
export const hasPost = (s, i) => !!s.posts?.includes(i) || paidFeud(s, 'post-' + i)
export function addPost(s, i) {
  if ((i + 1) * 8 <= s.watch.index) s.posts.push(i)
  else s.receipts.stories = { ...s.receipts.stories, paid: { ...s.receipts.stories.paid, ['feud:post-' + i]: 1 } }
}

// Titles have one home, including on saves that predate stories.
const posts = ['junior-scriba', 'scriba']
export const validTitle = title => posts.includes(title)
export const titleOf = s => s.flags?.title
export function promote(s, title) {
  if (!validTitle(title) || posts.indexOf(title) <= posts.indexOf(titleOf(s))) return false
  s.flags = { ...s.flags, title }
  return true
}
