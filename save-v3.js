// M1: save version 3. New optional keys (docs/QUESTS.md), the v2 → v3 migration
// and the validation of the new keys. A malformed new key is reset to its default,
// never the whole save. Pure: no DOM.
import { level, legacyLevel, xpFor, MAX_LEVEL } from './xp.js'
export const SAVE_VERSION = 3
export const newSkills = ['Missile', 'Pietas', 'Athletics', 'Metalwork']
// Story day of 49 BC as day of year (1 = 1 Jan). New journeys start on 5 Jan;
// the grain story is set from 19 Jan (The Open Door is 18 Jan; PM, W3).
export const OPENING_DAY = 5
export const GRAIN_DAY = 19
export const v3Defaults = () => ({
  quests: {},
  papers: [],
  dignitas: 0,
  rep: {},
  calendar: OPENING_DAY,
  vows: { known: [] },
  unlocks: [],
  flags: {},
})
// Reserved for later milestones (area Fasti, tabellae, collection roll, receipts).
export const reservedKeys = ['fasti', 'tabellae', 'collection', 'receipts']
// M2 (W4, optional): `made`, recipes made at least once (the first make pays its lesson);
// `sales`, Titus's hourly tally and the Domus/Insula rests ({ key: [count, ms] }).
// M2 (W3, optional): athletics { best?, runs?, crossed? }, pietas { day?, god?, rested? }.
export const m2Keys = ['made', 'sales', 'athletics', 'pietas']
export const v3Keys = [...Object.keys(v3Defaults()), 'opening', ...reservedKeys, ...m2Keys]
const count = (n) => Number.isSafeInteger(n) && n >= 0
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const id = (k) => typeof k === 'string' && /^[a-z0-9][a-z0-9:._-]{0,63}$/i.test(k)
const scalar = (v) => ['string', 'number', 'boolean'].includes(typeof v) && (typeof v !== 'number' || Number.isFinite(v))
const ids = (a, max = 500) => Array.isArray(a) && a.length <= max && a.every(id) && new Set(a).size === a.length
const flags = (o) => plain(o) && Object.keys(o).length <= 200 && Object.entries(o).every(([k, v]) => id(k) && scalar(v))
// v2 → v3, in place. Nobody loses a level: any skill whose level would fall under
// the new curve is topped up to the new threshold of its old level (cap 60).
export function migrate(s) {
  if (s.version !== 2) return s
  const xp = plain(s.xp) ? s.xp : (s.xp = {})
  for (const k of Object.keys(xp)) {
    const v = xp[k]
    if (!count(v)) continue
    const old = Math.min(MAX_LEVEL, legacyLevel(v))
    if (level(v) < old) xp[k] = xpFor(old)
  }
  for (const k of newSkills) xp[k] ??= 0
  const d = v3Defaults()
  for (const k of Object.keys(d)) if (s[k] === undefined) s[k] = d[k]
  // The grain story and The Feud stay open as they were: a migrated save never
  // carries the `opening` gate (gates.js). The calendar follows their progress.
  const started = (count(s.step) && s.step > 0) || !!s.choice || (count(s.watch?.index) && s.watch.index > 0)
  s.calendar = Math.max(count(s.calendar) ? s.calendar : 0, started ? GRAIN_DAY : OPENING_DAY)
  delete s.opening
  s.version = SAVE_VERSION
  return s
}
// Validate the v3 keys of a save that is otherwise loading. Returns the list of
// keys that were reset (for tests).
export function cleanV3(s) {
  const reset = []
  const d = v3Defaults()
  const fix = (k) => {
    reset.push(k)
    s[k] = d[k]
  }
  if (plain(s.quests)) {
    for (const [k, q] of Object.entries(s.quests))
      if (
        !id(k) ||
        !plain(q) ||
        !count(q.at) ||
        q.at > 999 ||
        (q.done !== undefined && q.done !== true) ||
        (q.flags !== undefined && !flags(q.flags)) ||
        Object.keys(q).some((x) => !['at', 'done', 'flags'].includes(x))
      ) {
        delete s.quests[k]
        reset.push('quests.' + k)
      }
  } else fix('quests')
  if (!ids(s.papers)) fix('papers')
  if (!count(s.dignitas) || s.dignitas > 1000) fix('dignitas')
  if (plain(s.rep)) {
    for (const [k, v] of Object.entries(s.rep))
      if (!id(k) || !Number.isInteger(v) || v < 0 || v > 100) {
        delete s.rep[k]
        reset.push('rep.' + k)
      }
  } else fix('rep')
  if (!Number.isInteger(s.calendar) || s.calendar < 1 || s.calendar > 366) fix('calendar')
  const v = s.vows
  if (
    !plain(v) ||
    !ids(v.known, 20) ||
    (v.active !== undefined && !(id(v.active) && v.known.includes(v.active))) ||
    (v.favour !== undefined &&
      !(plain(v.favour) && Object.entries(v.favour).every(([k, n]) => id(k) && Number.isInteger(n) && n >= -100 && n <= 100))) ||
    (v.owed !== undefined && !ids(v.owed, 20)) ||
    Object.keys(v).some((x) => !['known', 'active', 'favour', 'owed'].includes(x))
  )
    fix('vows')
  if (!ids(s.unlocks, 200)) fix('unlocks')
  if (!flags(s.flags)) fix('flags')
  if (s.opening !== undefined && s.opening !== true) {
    delete s.opening
    reset.push('opening')
  }
  if (s.made !== undefined && !ids(s.made, 200)) {
    delete s.made
    reset.push('made')
  }
  if (
    s.sales !== undefined &&
    !(
      plain(s.sales) &&
      Object.keys(s.sales).length <= 300 &&
      Object.entries(s.sales).every(
        ([k, v]) => id(k) && Array.isArray(v) && v.length === 2 && count(v[0]) && count(v[1]),
      )
    )
  ) {
    delete s.sales
    reset.push('sales')
  }
  // M2 (W3): a malformed optional key is dropped (it comes back when next used).
  const secs = (n) => Number.isFinite(n) && n > 0 && n < 36000
  const a = s.athletics
  if (
    a !== undefined &&
    !(
      plain(a) &&
      Object.keys(a).every((x) => ['best', 'runs', 'crossed'].includes(x)) &&
      (a.crossed === undefined || ids(a.crossed, 20)) &&
      (a.best === undefined || (plain(a.best) && Object.entries(a.best).every(([k, n]) => id(k) && secs(n)))) &&
      (a.runs === undefined || count(a.runs))
    )
  ) {
    delete s.athletics
    reset.push('athletics')
  }
  const pt = s.pietas
  if (
    pt !== undefined &&
    !(
      plain(pt) &&
      Object.keys(pt).every((x) => ['day', 'god', 'rested'].includes(x)) &&
      (pt.day === undefined || count(pt.day)) &&
      (pt.god === undefined || id(pt.god)) &&
      (pt.rested === undefined || (plain(pt.rested) && Object.entries(pt.rested).every(([k, n]) => id(k) && count(n))))
    )
  ) {
    delete s.pietas
    reset.push('pietas')
  }
  for (const k of reservedKeys)
    if (s[k] !== undefined && (s[k] === null || typeof s[k] !== 'object')) {
      delete s[k]
      reset.push(k)
    }
  return reset
}
