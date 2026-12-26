import { applyGoods, beforeWrite, name, plain, section, settleOnce, small, validAward } from './store.js'
import { bind, reconcile } from './old.js'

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

const choices = value => Array.isArray(value) ? value : [value]
function validChoice(value) {
  if (value === undefined) return true
  const list = choices(value)
  return list.length > 0 && list.every(name) && new Set(list).size === list.length
}

function grants(a) {
  return [...(a.award === undefined ? [] : [a.award]), ...(a.awards ?? [])]
}

export function prepare(spec) {
  const { id, actors, places, start, actions, files } = spec
  requireThat(name(id) && id.length <= 61 && spec.v === 1 && text(spec.name), 'header')
  requireThat(typeof spec.world === 'function' && typeof spec.convert === 'function', id + ' hooks')
  requireThat(spec.skip === undefined || typeof spec.skip === 'function', id + ' skip')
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
  requireThat(plain(start) && (start.line === undefined || text(start.line)) && cast[prefix(start.contact)] && sites[prefix(start.place)], id + ' start')
  requireThat(Array.isArray(actions) && actions.length > 0, id + ' actions')
  unique(actions.map((a) => a.id), 'action IDs')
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
    requireThat(a.awards === undefined || Array.isArray(a.awards), a.id + ' awards')
    for (const grant of grants(a)) {
      requireThat(plain(grant), a.id + ' award')
      const { key, choice, ...award } = grant
      requireThat(validChoice(choice) && (choice === undefined || a.type !== 'choose' ||
        choices(choice).every(v => a.options.some(o => option(o) === v))), a.id + ' award choice')
      requireThat(name(key) && validAward(award), a.id + ' award')
    }
    return { ...a, goal: { verb, text: line, place: prefix(place) } }
  })
  unique(steps.flatMap(grants).map(g => g.key), 'award IDs')
  return freeze({ ...spec, actors: cast, places: sites, actions: steps,
    start: { ...start, contact: prefix(start.contact), place: prefix(start.place) } })
}

// Validate a whole set before publishing any of it.
export function registerStories(specs) {
  const ready = specs.map(prepare)
  unique([...stories.keys(), ...ready.map((q) => q.id)], 'story IDs')
  for (const q of ready) {
    stories.set(q.id, q)
    bind(q)
  }
  return ready
}
export const registerStory = (spec) => registerStories([spec])[0]

export const waiting = (s, id) => id !== 'post' && s.intro !== undefined
const quest = (s, id) => s.quests?.['st-' + id]
const position = (s, id, slot) => slot.data.at ?? quest(s, id).at
export const replaying = s => s.receipts?.storyReplay?.id
const runFor = (s, id) => replaying(s) === id ? s.receipts?.storyReplay : null
function step(s, id, slot) {
  const run = runFor(s, id)
  if (waiting(s, id) || !stories.has(id) || !slot || !run && (quest(s, id).done || slot.data.done)) return null
  const at = run?.slot.data.at ?? run?.quest.at ?? position(s, id, slot)
  return stories.get(id).actions.find(a => a.at >= at) ?? null // (an action taken out later: the one after it)
}
export const current = (s, id) => step(s, id, section(s)?.slots[id])
// Finished, also while the First Day still keeps it private.
export const finished = (s, id) => !!(quest(s, id)?.done || section(s)?.slots[id]?.data.done)
export const goal = (s, id) => current(s, id)?.goal ?? null

// Only the mounted world and its evidence checks see this run as the quest.
// The city, other stories and wage readers always see the original.
export function playing(s, id) {
  const book = s.receipts?.stories, run = runFor(s, id)
  if (!run) return s
  const stories = { ...book, slots: { ...book.slots, [id]: run.slot } }
  const { storyReplay, ...receipts } = s.receipts
  return { ...s, quests: { ...s.quests, ['st-' + id]: run.quest }, receipts: { ...receipts, stories } }
}

// Copy only our two records. Awards prepare their own replacement fields.
// All other quests and receipts keep their identity.
function draft(s, id, book) {
  const slot = structuredClone(book.slots[id] ?? { token: 0, check: null, data: {} })
  const ledger = { ...book, slots: { ...book.slots, [id]: slot } }
  const copy = { ...s, receipts: { ...s.receipts, stories: ledger } }
  if (runFor(s, id)) {
    const run = copy.receipts.storyReplay = structuredClone(s.receipts.storyReplay)
    return { copy, ledger, slot: run.slot, q: run.quest }
  }
  const q = structuredClone(quest(s, id) ?? {})
  copy.quests = { ...s.quests, ['st-' + id]: q }
  return { copy, ledger, slot, q }
}

function publish(s, copy) {
  // First Day reads these markers even with the Post switch off.
  if (quest(copy, 'post') !== quest(s, 'post')) {
    if (copy.receipts.stories.paid['post:starter']) copy.issued = true
    if (quest(copy, 'post').done && copy.intro == null) copy.graduate = true
  }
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

// An old completion can close the last job during reconciliation.
function refresh(s, id) {
  return reconcile(s, id) && section(s) && (current(s, id) || finished(s, id))
}

export function begin(s, id, source = undefined) {
  const story = stories.get(id), book = section(s)
  if (waiting(s, id) || !story || !book || book.slots[id] || quest(s, id)) return false
  const { copy, ledger, slot, q } = draft(s, id, book)
  let entry
  try { entry = story.convert(structuredClone(s)) }
  catch (error) { console.warn(error); return false }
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
  if (!section(copy) || !beforeWrite(s, source) || !refresh(copy, id)) return false
  publish(s, copy)
  return true
}
export { begin as start }

export function replay(s, id, token, source) {
  const story = stories.get(id), copy = { ...s }
  if (!story || id === 'post' || waiting(s, id) || replaying(s)) return false
  if (!quest(s, id) && (token !== -1 || !source || !begin(copy, id, source))) return false
  const book = section(copy), live = book?.slots[id]
  if (!live || token !== (quest(s, id) ? live.token : -1)) return false
  const first = story.actions[0], at = position(copy, id, live)
  const done = finished(copy, id)
  if (!done && at <= first.at) {
    if (!follow(copy, id)) return false
  } else {
    // Close every branch already passed, including the unchosen private fee.
    const paid = { ...book.paid }
    for (const a of story.actions) {
      if (!done && a.at >= at) break
      for (const g of grants(a)) paid[id + ':' + g.key] = 1
    }
    const run = { id, quest: { at: first.at, flags: {} },
      slot: { token: live.token + 1, check: first.safe ? first.at : null, data: { followed: true } } }
    copy.receipts = { ...copy.receipts, stories: { ...book, paid }, storyReplay: run }
    if (!section(copy)) return false
  }
  publish(s, copy)
  return true
}

// Tracking is a player preference, independent of safe action checkpoints.
// Start and switch on a draft so a failed backup or size check changes neither.
export function follow(s, id, source) {
  if (id && waiting(s, id)) return false
  const copy = { ...s }, previous = s.intro === undefined && replaying(s)
  if (previous) {
    const book = section(s)
    if (!book) return false
    copy.receipts = { ...s.receipts }
    delete copy.receipts.storyReplay
    if (!id) {
      publish(s, copy)
      return true
    }
  }
  if (id && quest(copy, id)) {
    if (!current(copy, id) || !refresh(copy, id)) return false
  } else if (id && (!source || !begin(copy, id, source))) return false
  if (id && finished(copy, id)) {
    publish(s, copy)
    return true
  }
  const book = section(copy)
  if (!book) return false
  const slots = { ...book.slots }
  for (const [key, slot] of Object.entries(slots)) {
    if (waiting(s, key) || key !== id && slot.data.followed !== true) continue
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
  if (token !== (runFor(s, id)?.slot ?? live).token) return { ...refused, stale: true }
  if (!a || a.id !== action || !satisfied(a, evidence, playing(s, id))) return refused
  const { copy, slot, q } = draft(s, id, book)
  if (evidence.effects !== undefined && !applyGoods(copy, evidence.effects, !!runFor(s, id))) return refused
  if (evidence.checkpoint !== undefined && !park(s, q, slot, a, evidence.checkpoint)) return refused
  if (a.type === 'choose' || a.type === 'object') {
    q.flags ??= {}
    q.flags[a.id] = a.type === 'choose' ? evidence.choice : true
  }
  const actions = stories.get(id).actions, next = actions[actions.indexOf(a) + 1] ?? null
  return commit(s, id, { copy, slot, q }, a, next, refused, evidence.choice)
}

export function skip(s, id, token) {
  const live = section(s)?.slots[id], story = stories.get(id), copy = { ...s }
  const refused = { ok: false, next: step(s, id, live) }
  if (!refused.next || !live || runFor(s, id) || !story?.skip || live.token !== token || !reconcile(copy, id)) return refused
  const book = section(copy), next = step(copy, id, book?.slots[id])
  if (book && refused.next && finished(copy, id)) {
    publish(s, copy)
    return { ok: true, next: null }
  }
  if (!next) return refused
  const d = draft(copy, id, book)
  const paid = Object.keys(book.paid).filter(k => k.startsWith(id + ':')).map(k => k.slice(id.length + 1))
  const plan = story.skip(structuredClone({ at: next.at, flags: d.q.flags || {}, data: d.slot.data, paid }))
  if (!plain(plan) || plan.ok === false) return refused
  const end = plan.state ?? plan, awards = plan.awards ?? plan.grants
  if (!plain(end) || !story.actions.some(a => a.at === end.at) || !Array.isArray(awards)) return refused
  const keys = new Set()
  for (const grant of awards) {
    if (!plain(grant)) return refused
    const { key, choice, ...award } = grant
    if (!validChoice(choice) || !name(key) || keys.has(key) || !validAward(award)) return refused
    keys.add(key)
  }
  if (end.flags !== undefined) d.q.flags = structuredClone(end.flags)
  return commit(s, id, d, { at: end.at, awards, exitOpening: true }, null, refused, end.choice ?? plan.choice)
}

function commit(s, id, { copy, slot, q }, a, next, refused, selected) {
  const exit = id === 'post' && a.exitOpening && s.intro != null
  if (exit) delete copy.intro
  slot.token++
  move(copy, q, slot, next?.at ?? a.at, !next)
  const real = copy.receipts.stories.slots[id]
  const result = { ok: true, next }
  if (runFor(copy, id) && (!next || !finished(s, id) && next.at >= position(s, id, real))) {
    delete copy.receipts.storyReplay
    if (!finished(s, id)) {
      if (!follow(copy, id)) return refused
      result.next = current(copy, id)
      result.rejoined = !!result.next
    }
  }
  if (!section(copy)) return refused
  if (a.awards) result.awards = []
  for (const grant of grants(a)) {
    const { key, choice, ...award } = grant
    if (choice !== undefined && !choices(choice).includes(selected)) continue
    // `purse(save, key, award)`: a story may fit its pay to the player, as the old dispatches did.
    const purse = stories.get(id).purse, due = purse ? purse(copy, key, award) : award
    const { paid, before } = settleOnce(copy, id + ':' + key, due)
    if (!paid && !before) return refused
    if (paid) {
      const got = purse ? { ...grant, ...due } : grant
      if (grant === a.award) result.award = got
      result.awards?.push(got)
    } else result.repeat = true
  }
  if (exit) {
    delete s.intro
    result.exitOpening = true
  }
  publish(s, copy)
  return result
}
