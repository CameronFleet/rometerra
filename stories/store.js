// Only this namespace belongs to stories. An unreadable ledger might contain
// an earned payment, so never repair it by silently starting another one.
import { items, skills, money, pay, add, has, consume, spare, healing } from '../src/game/game.js'
import { honour, promote, validTitle } from './old.js'
import { equipment, equip } from '../src/player/kit.js'
import { vows } from '../src/quests/vows.js'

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
  // Version 1 accepts only three slot keys and each checkpoint needs its
  // own 2 KB allowance. Keep the temporary run beside the closed ledger.
  if (s.receipts && Object.hasOwn(s.receipts, 'storyReplay')) {
    const r = s.receipts.storyReplay
    if (!only(r, ['id', 'quest', 'slot']) || !name(r.id) || r.id === 'post' || !book.slots[r.id] ||
      !validSlot(r.quest, r.slot) || r.slot.token <= book.slots[r.id].token || r.quest.done || r.slot.data.done) return null
  }
  for (const k of Object.keys(s.quests || {}))
    if (k.startsWith('st-') && !Object.hasOwn(book.slots, k.slice(3))) return null
  return book
}

const ids = (a, known) => Array.isArray(a) && a.every(known) && new Set(a).size === a.length
const amounts = (o, table) => plain(o) && Object.entries(o).every(([k, n]) => Object.hasOwn(table, k) && count(n))
export function validAward(a) {
  return only(a, ['denarii', 'asses', 'dignitas', 'items', 'kit', 'xp', 'papers', 'unlocks', 'vows', 'title']) &&
    (a.title === undefined || validTitle(a.title)) &&
    Object.values(a).every((v) => v != null) &&
    count(a.denarii ?? 0) && count(a.asses ?? 0) && count(a.dignitas ?? 0) &&
    amounts(a.items ?? {}, items) && amounts(a.xp ?? {}, skills) &&
    ids(a.kit ?? [], (k) => name(k) && Object.hasOwn(equipment, k)) &&
    ids(a.papers ?? [], id) && ids(a.unlocks ?? [], id) && ids(a.vows ?? [], (k) => Object.hasOwn(vows, k))
}

const stack = (item, n) => typeof item === 'string' && Object.hasOwn(items, item) && count(n) && n > 0

// Commands describe the player's gesture. Only act may spend anything.
export function goods(s) {
  return {
    has: (item, n = 1) => stack(item, n) && has(s, { [item]: n }),
    pay: asses => ({ op: 'pay', asses }),
    take: (item, n = 1) => ({ op: 'take', item, n }),
    give: (item, n = 1) => ({ op: 'give', item, n }),
    eat: () => ({ op: 'eat' }),
    equip: kit => ({ op: 'equip', kit }),
  }
}

// Called only on the step draft. The game mutates bag and kit in place.
export function applyGoods(copy, effects, replay = false) {
  if (!Array.isArray(effects)) return false
  const gifts = {}
  copy.bag = { ...copy.bag }
  copy.kit = { ...copy.kit }
  for (const command of effects) {
    if (!plain(command)) return false
    const { op, asses, item, n, kit } = command
    if (op === 'pay') {
      if (!count(asses) || !pay(copy, -asses)) return false
    } else if (op === 'take' || op === 'give') {
      if (!stack(item, n)) return false
      // A replay can hand a prop straight back in this gesture, but cannot
      // put it in the bag or use a free meal. Other costs are real.
      if (replay && op === 'give') {
        gifts[item] = (gifts[item] || 0) + n
        continue
      }
      const returned = Math.min(gifts[item] || 0, n)
      if (returned) gifts[item] -= returned
      if (op === 'take' && !has(copy, { [item]: n - returned })) return false
      add(copy, item, op === 'take' ? returned - n : n)
      if (!count(copy.bag[item] ?? 0)) return false
    } else if (op === 'eat') {
      const food = Object.keys(healing).find(k => spare(copy, k) && Math.min(12, healing[k]) > copy.meal)
      if (!food || !consume(copy, food)) return false
    } else if (op === 'equip') {
      if (typeof kit !== 'string' || !Object.hasOwn(equipment, kit) || !equip(copy.kit, kit)) return false
    } else return false
  }
  return true
}

// Return whether the key was already paid, separately from a refused grant.
// Prepare only the changed fields. The live inventory must survive a late failure.
export function settleOnce(s, key, award, source = undefined) {
  const book = section(s), refused = { paid: false, before: false }
  if (!book || !receipt(key)) return refused
  if (book.paid[key]) return { paid: false, before: true }
  if (!validAward(award)) return refused
  const paid = { ...book.paid, [key]: 1 }
  const patch = { receipts: { ...s.receipts, stories: { ...book, paid } } }
  if (award.title && ('title' in s.flags || Object.keys(s.flags).length < 200)) {
    patch.flags = s.flags
    promote(patch, award.title)
  }
  const dignity = award.dignitas ?? honour(s, { ...s, ...patch }, key)
  if (dignity) {
    if (!count(s.dignitas) || s.dignitas > 1000 || !count(dignity)) return refused
    patch.dignitas = Math.min(1000, s.dignitas + dignity)
  }
  const coins = (award.denarii || 0) * 16 + (award.asses || 0)
  if (coins) {
    if (!count(money(s))) return refused
    Object.assign(patch, { gold: s.gold, asses: s.asses })
    pay(patch, Math.min(coins, Number.MAX_SAFE_INTEGER - money(s)))
  }
  for (const [field, gains] of [['bag', award.items], ['xp', award.xp]]) {
    if (!gains) continue
    patch[field] = { ...s[field] }
    for (const [k, n] of Object.entries(gains)) {
      const before = s[field][k] ?? 0
      if (!count(before)) return refused
      patch[field][k] = Math.min(Number.MAX_SAFE_INTEGER, before + n)
    }
  }
  // A stored piece and another worn copy can share an ID (kit.js).
  const addNew = (a, b) => [...a, ...b.filter((k) => !a.includes(k))]
  if (award.kit) patch.kit = { ...s.kit, owned: addNew(s.kit.owned, award.kit) }
  if (award.vows) patch.vows = { ...s.vows, known: addNew(s.vows?.known ?? [], award.vows) }
  for (const [field, max] of [['papers', 500], ['unlocks', 200]]) {
    if (!award[field]) continue
    if (s[field].length > max) return refused
    patch[field] = addNew(s[field], award[field]).slice(0, max)
  }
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
