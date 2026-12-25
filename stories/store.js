// Only this namespace belongs to stories. An unreadable ledger might contain
// an earned payment, so never repair it by silently starting another one.
import { items, skills, money, pay } from '../game.js'
import { equipment } from '../kit.js'

export const plain = (v) => !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
export const name = (k) => typeof k === 'string' && /^[a-z0-9][a-z0-9._-]{0,63}$/i.test(k) && !Object.hasOwn(Object.prototype, k)
const id = (k) => typeof k === 'string' && /^[a-z0-9][a-z0-9:._-]{0,63}$/i.test(k)
const count = (n) => Number.isSafeInteger(n) && n >= 0
const position = (n) => count(n) && n <= 999
const scalar = (v) => typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v)
const only = (o, keys) => plain(o) && Object.keys(o).every((k) => keys.includes(k))
const receipt = (k) => typeof k === 'string' && k.split(':').length === 2 && k.split(':').every(name)
const flags = (o) => plain(o) && Object.keys(o).length <= 200 && Object.entries(o).every(([k, v]) => id(k) && scalar(v))

// Reject things JSON would lose, and measure bytes, including non-ASCII dialogue.
export function small(data) {
  if (!plain(data)) return false
  try {
    const raw = JSON.stringify(data, function (k, v) {
      // Dates and custom toJSON methods can otherwise disguise a non-plain value.
      if (this[k] !== v || (v !== null && !scalar(v) && !Array.isArray(v) && !plain(v))) throw Error('Invalid checkpoint')
      return v
    })
    return new TextEncoder().encode(raw).length < 2048
  } catch {
    return false
  }
}

function validSlot(q, slot) {
  return only(q, ['at', 'done', 'flags']) && position(q.at) &&
    (!('done' in q) || q.done === true) && (!('flags' in q) || flags(q.flags)) &&
    only(slot, ['token', 'check', 'data']) && count(slot.token) &&
    (slot.check === null || position(slot.check)) && small(slot.data) &&
    (!('at' in slot.data) || (q.at === 0 && position(slot.data.at) && !q.done)) &&
    (!('done' in slot.data) || ('at' in slot.data && slot.data.done === true))
}

export function section(s) {
  if (s.quests !== undefined && !plain(s.quests)) return null
  if (s.receipts !== undefined && !plain(s.receipts)) return null
  const book = s.receipts && Object.hasOwn(s.receipts, 'stories') ? s.receipts.stories : { v: 1, paid: {}, slots: {} }
  if (!only(book, ['v', 'paid', 'slots']) || book.v !== 1 || !plain(book.paid) || !plain(book.slots)) return null
  if (!Object.entries(book.paid).every(([k, v]) => receipt(k) && v === 1)) return null
  for (const [k, slot] of Object.entries(book.slots))
    if (!name(k) || k.length > 61 || !validSlot(s.quests?.['st-' + k], slot)) return null
  for (const k of Object.keys(s.quests || {}))
    if (k.startsWith('st-') && !Object.hasOwn(book.slots, k.slice(3))) return null
  return book
}

const ids = (a, known) => Array.isArray(a) && a.every(known) && new Set(a).size === a.length
const amounts = (o, table) => plain(o) && Object.entries(o).every(([k, n]) => Object.hasOwn(table, k) && count(n))
export function validAward(a) {
  return only(a, ['denarii', 'asses', 'dignitas', 'items', 'kit', 'xp', 'papers', 'unlocks']) &&
    Object.values(a).every((v) => v != null) &&
    count(a.denarii ?? 0) && count(a.asses ?? 0) && count(a.dignitas ?? 0) &&
    amounts(a.items ?? {}, items) && amounts(a.xp ?? {}, skills) &&
    ids(a.kit ?? [], (k) => name(k) && Object.hasOwn(equipment, k)) &&
    ids(a.papers ?? [], id) && ids(a.unlocks ?? [], id)
}

// Return whether the key was already paid, separately from a refused grant.
// Prepare only the changed fields. The live inventory must survive a late failure.
export function settleOnce(s, key, award, source = undefined) {
  const book = section(s), refused = { paid: false, before: false }
  if (!book || !receipt(key)) return refused
  if (book.paid[key]) return { paid: false, before: true }
  if (!validAward(award)) return refused
  const patch = {}
  if (award.dignitas) {
    patch.dignitas = s.dignitas + award.dignitas
    if (!count(patch.dignitas) || patch.dignitas > 1000) return refused
  }
  const coins = (award.denarii || 0) * 16 + (award.asses || 0)
  if (coins) {
    if (!count(money(s) + coins)) return refused
    Object.assign(patch, { gold: s.gold, asses: s.asses })
    pay(patch, coins)
  }
  for (const [field, gains] of [['bag', award.items], ['xp', award.xp]]) {
    if (!gains) continue
    patch[field] = { ...s[field] }
    for (const [k, n] of Object.entries(gains)) {
      const total = (s[field][k] ?? 0) + n
      if (!count(total)) return refused
      patch[field][k] = total
    }
  }
  // A stored piece and another worn copy can share an ID (kit.js).
  const addNew = (a, b) => [...a, ...b.filter((k) => !a.includes(k))]
  if (award.kit) patch.kit = { ...s.kit, owned: addNew(s.kit.owned, award.kit) }
  for (const [field, max] of [['papers', 500], ['unlocks', 200]]) {
    if (!award[field]) continue
    patch[field] = addNew(s[field], award[field])
    if (patch[field].length > max) return refused
  }
  patch.receipts = { ...s.receipts, stories: { ...book, paid: { ...book.paid, [key]: 1 } } }
  if (!beforeWrite(s, source)) return refused
  Object.assign(s, patch)
  return { paid: true, before: false }
}

// The caller owns the tab and the normal save. Only the recovery copy is
// written here. Never serialise a decoded save in place of its original text.
export const beforeKey = (key) => key + '.before-stories'
export function keepBefore(store, key, raw) {
  if (raw === null) return true
  try {
    const original = JSON.parse(raw)
    if (!plain(original) || !section(original)) return false
    if (original.receipts?.stories) return true
    const seen = new Set()
    for (let n = 1; ; n++) {
      const copy = beforeKey(key) + (n === 1 ? '' : n)
      const previous = store.getItem(copy)
      if (previous === raw) return true
      if (previous == null) {
        store.setItem(copy, raw)
        return store.getItem(copy) === raw
      }
      // A store returning the same unrelated text for every key cannot
      // be trusted to keep a separate copy.
      if (seen.has(previous)) return false
      seen.add(previous)
    }
  } catch {
    return false
  }
}

// Pure in-memory callers have no storage. For a persisted journey pass the
// tab's { store, key, raw } to its first begin or stand-alone settlement.
export function beforeWrite(s, source) {
  if (source === undefined || s.receipts?.stories) return true
  try {
    const { store, key } = source
    if (typeof key !== 'string' || !key) return false
    const raw = Object.hasOwn(source, 'raw') ? source.raw : store.getItem(key)
    return keepBefore(store, key, raw)
  } catch {
    return false
  }
}
