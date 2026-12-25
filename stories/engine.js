import { beforeWrite, name, plain, section, settleOnce, small, validAward } from './store.js'

const stories = new Map()
const types = ['talk', 'reach', 'object', 'count', 'choose', 'fight', 'scene']
const text = (v) => typeof v === 'string' && v.trim().length > 0
const option = (v) => plain(v) ? v.id : v
function requireThat(ok, what) {
  if (!ok) throw Error('Invalid story ' + what)
}
function unique(keys, what) {
  requireThat(Array.isArray(keys) && keys.every(name) && new Set(keys).size === keys.length, what)
}
function freeze(v) {
  if (Array.isArray(v)) return Object.freeze(v.map(freeze))
  if (!plain(v)) return v
  return Object.freeze(Object.fromEntries(Object.entries(v).map(([k, value]) => [k, freeze(value)])))
}

function prepare(spec) {
  const { id, actors, places, start, actions, files } = spec
  requireThat(name(id) && id.length <= 61 && spec.v === 1 && text(spec.name), 'header')
  requireThat(typeof spec.world === 'function' && typeof spec.convert === 'function', id + ' hooks')
  unique(spec.replaces, 'old quest IDs')
  requireThat(Array.isArray(files) && new Set(files).size === files.length &&
    files.every((f) => text(f) && f.startsWith('stories/' + id + '/')) && files.includes('stories/' + id + '/story.js'), id + ' files')
  const prefix = (k) => id + ':' + k
  function table(source, kind) {
    requireThat(plain(source), kind)
    return Object.fromEntries(Object.entries(source).map(([k, v]) => {
      requireThat(name(k) && plain(v) && (v.id === undefined || v.id === k), kind + ' ID ' + k)
      return [prefix(k), { ...v, id: prefix(k) }]
    }))
  }
  const cast = table(actors, 'actor'), sites = table(places, 'place')
  requireThat(plain(start) && cast[prefix(start.contact)] && sites[prefix(start.place)], id + ' start')
  requireThat(Array.isArray(actions) && actions.length > 0, id + ' actions')
  unique(actions.map((a) => a.id), 'action IDs')
  unique(actions.filter((a) => a.award).map((a) => a.award.key), 'award IDs')
  const steps = actions.map((a, i) => {
    requireThat(Number.isInteger(a.at) && a.at >= 0 && a.at <= 999 && // (written ten apart, so that a later version can put one in between)
      (!i || a.at > actions[i - 1].at), a.id + ' position')
    requireThat(types.includes(a.type) && typeof a.safe === 'boolean', a.id + ' action')
    const { verb, text: line, place } = a.goal || {}
    requireThat(text(verb) && text(line) && sites[prefix(place)], a.id + ' goal')
    if (a.type === 'choose') {
      requireThat(Array.isArray(a.options) && a.options.length, a.id + ' options')
      unique(a.options.map(option), 'option IDs')
    }
    if (a.needs !== undefined) requireThat(typeof a.needs === 'function' || plain(a.needs), a.id + ' needs')
    if (a.award !== undefined) {
      const { key, ...award } = a.award
      requireThat(name(key) && validAward(award), a.id + ' award')
    }
    return { ...a, goal: { verb, text: line, place: prefix(place) } }
  })
  return freeze({ ...spec, actors: cast, places: sites, actions: steps,
    start: { contact: prefix(start.contact), place: prefix(start.place) } })
}

// Validate a whole set before publishing any of it.
export function registerStories(specs) {
  const ready = specs.map(prepare)
  unique([...stories.keys(), ...ready.map((q) => q.id)], 'story IDs')
  for (const q of ready) stories.set(q.id, q)
  return ready
}
export const registerStory = (spec) => registerStories([spec])[0]

const quest = (s, id) => s.quests?.['st-' + id]
const position = (s, id, slot) => slot.data.at ?? quest(s, id).at
function step(s, id, slot) {
  if (!stories.has(id) || !slot || quest(s, id).done || slot.data.done) return null
  return stories.get(id)?.actions.find((a) => a.at >= position(s, id, slot)) ?? null // (an action taken out later: the one after it)
}
export const current = (s, id) => step(s, id, section(s)?.slots[id])
// Finished, also while the First Day still keeps it private.
export const finished = (s, id) => !!(quest(s, id)?.done || section(s)?.slots[id]?.data.done)
export const goal = (s, id) => current(s, id)?.goal ?? null

// Copy only our two records. Awards prepare their own replacement fields.
// All other quests and receipts keep their identity.
function draft(s, id, book) {
  const slot = structuredClone(book.slots[id] ?? { token: 0, check: null, data: {} })
  const q = structuredClone(quest(s, id) ?? {})
  const ledger = { ...book, slots: { ...book.slots, [id]: slot } }
  const copy = { ...s, quests: { ...s.quests, ['st-' + id]: q }, receipts: { ...s.receipts, stories: ledger } }
  return { copy, ledger, slot, q }
}

function publish(s, copy) {
  for (const [k, v] of Object.entries(copy)) if (v !== s[k]) s[k] = v
}

// The old reader graduates on either a positive position OR a done marker.
// Keep both private until the player has actually left the First Day.
function move(s, q, slot, at, done = false) {
  delete slot.data.at
  delete slot.data.done
  const opening = s.intro !== undefined
  q.at = opening ? 0 : at
  if (opening) slot.data.at = at
  if (done) {
    delete slot.data.followed
    if (opening) slot.data.done = true
    else q.done = true
  }
}

export function begin(s, id, source = undefined) {
  const story = stories.get(id), book = section(s)
  if (!story || !book || book.slots[id] || quest(s, id)) return false
  const { copy, ledger, slot, q } = draft(s, id, book)
  const entry = story.convert(structuredClone(s))
  if (!plain(entry)) return false
  const first = story.actions.find((a) => a.at === (entry.at ?? story.actions[0].at))
  const paid = entry.paid === undefined ? [] : entry.paid
  if (!first || !Array.isArray(paid) || !paid.every(name)) return false
  if (entry.flags !== undefined) q.flags = structuredClone(entry.flags)
  if (entry.recap !== undefined) {
    if (!small({ recap: entry.recap })) return false
    slot.data.recap = structuredClone(entry.recap)
  }
  ledger.paid = { ...book.paid }
  for (const key of paid) ledger.paid[id + ':' + key] = 1
  move(s, q, slot, first.at)
  if (first.safe) slot.check = first.at
  if (!section(copy) || !beforeWrite(s, source)) return false
  publish(s, copy)
  return true
}
export { begin as start }

// Tracking is a player preference, independent of safe action checkpoints.
// Start and switch on a draft so a failed backup or size check changes neither.
export function follow(s, id, source) {
  const copy = { ...s }
  if (id && !current(copy, id) && (!source || !begin(copy, id, source))) return false
  const book = section(copy)
  if (!book) return false
  const slots = { ...book.slots }
  for (const [key, slot] of Object.entries(slots)) {
    if (key !== id && slot.data.followed !== true) continue
    const data = { ...slot.data }
    if (key === id) data.followed = true
    else delete data.followed
    if (!small(data)) return false
    slots[key] = { ...slot, data }
  }
  copy.receipts = { ...copy.receipts, stories: { ...book, slots } }
  publish(s, copy)
  return true
}

function park(s, q, slot, action, data) {
  if (!action.safe || !small(data) || 'at' in data || 'done' in data || 'followed' in data) return false
  const followed = slot.data.followed === true
  slot.data = structuredClone(data)
  if (followed) slot.data.followed = true
  slot.check = action.at
  move(s, q, slot, action.at)
  return true
}
export function checkpoint(s, id, data) {
  const book = section(s), action = step(s, id, book?.slots[id])
  if (!action) return false
  const { copy, slot, q } = draft(s, id, book)
  if (!park(s, q, slot, action, data) || !section(copy)) return false
  publish(s, copy)
  return true
}

function satisfied(a, evidence, s) {
  if (!plain(evidence)) return false
  if (a.type === 'choose' && !a.options.some((o) => option(o) === evidence.choice)) return false
  if (a.type === 'fight' && evidence.status !== 'won') return false
  if (typeof a.needs === 'function') return a.needs(structuredClone(evidence), structuredClone(s)) === true
  return Object.entries(a.needs || {}).every(([k, v]) => Object.hasOwn(evidence, k) && evidence[k] === v)
}

export function act(s, id, action, token, evidence = {}) {
  const book = section(s), live = book?.slots[id]
  const a = step(s, id, live), refused = { ok: false, next: a }
  if (!live) return refused
  if (token !== live.token) return { ...refused, stale: true }
  if (!a || a.id !== action || !satisfied(a, evidence, s)) return refused
  const { copy, slot, q } = draft(s, id, book)
  if (evidence.checkpoint !== undefined && !park(s, q, slot, a, evidence.checkpoint)) return refused
  if (a.type === 'choose' || a.type === 'object') {
    q.flags ??= {}
    q.flags[a.id] = a.type === 'choose' ? evidence.choice : true
  }
  const actions = stories.get(id).actions, next = actions[actions.indexOf(a) + 1] ?? null
  slot.token++
  move(s, q, slot, next?.at ?? a.at, !next)
  if (!section(copy)) return refused
  const result = { ok: true, next }
  if (a.award) {
    const { key, ...award } = a.award
    const { paid, before } = settleOnce(copy, id + ':' + key, award)
    if (!paid && !before) return refused
    if (paid) result.award = a.award
    else result.repeat = true
  }
  publish(s, copy)
  return result
}
