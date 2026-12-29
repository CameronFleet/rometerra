// M1: the quest engine (spec §6.1, §7.4). Pure and data-driven: a quest is a
// record of steps; the runner (quests-view.js) shows a step and reports its
// result back here with advance(). Quest data lives in quests/*.js and is
// registered in quests/index.js. State lives in the save:
//   s.quests[id] = { at: stepIndex, done?: true, flags?: { [stepId]: choice } }
//   s.flags (global story flags), s.unlocks, s.papers, s.rep, s.dignitas, s.calendar
// See docs/QUESTS.md for the schema.
import { useQuests, view, knownAs, credits, resting, promote, validTitle, trailPaid, feudTiers } from '../../stories/old.js'
import { items, pay } from '../game/game.js'
import { equipment } from '../player/kit.js'
import { level } from '../player/xp.js'
import { isOpen, unlock } from '../buildings/gates.js'
import { dateLabel } from '../game/calendar.js'
import { learn } from './vows.js'
import { quests as registry, series as seriesInfo } from '../../quests/index.js'
export { dateLabel, romanDate, englishDate, day } from '../game/calendar.js'
export const tiers = ['Tiro', 'Miles', 'Optio', 'Centurio', 'Legatus']
// Fixed quest XP (total over all skills) per tier, and the Dignitas each is worth.
export const tierXp = {
  Tiro: [300, 600],
  Miles: [1000, 2500],
  Optio: [3000, 6000],
  Centurio: [8000, 15000],
  Legatus: [20000, 40000],
}
// Prologue and interludes use tier 'none': no XP band, no Dignitas (M0 model).
export const tierDignitas = { none: 0, Tiro: 1, Miles: 2, Optio: 3, Centurio: 4, Legatus: 5 }
useQuests(registry, tierDignitas)
export const stepTypes = ['talk', 'reach', 'item', 'minigame', 'boss', 'choose', 'card', 'scene', 'cutscene']
// M2 (W7): chapters of The Feud finished (eight dispatches each), for requires.feud.
// The story that replaces it counts by its own tiers, and while it can be played it keeps no other quest shut.
export const feudChapters = feudTiers
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
// Lines may carry a history tag, '[H:key] text' (key in FACTS.md); shown without it.
export const plainLine = (line) => String(line).replace(/^\[H(:[\w-]+)?\]\s*/, '')
export const quest = (id, reg = registry) => reg[id]
export const state = (s, id) => s.quests?.[id]
export const done = (s, id) => !!s.quests?.[id]?.done
export const started = (s, id) => !!s.quests?.[id] && !s.quests[id].done && !resting(s, id)
export const fulfilled = (s, id) => done(s, id) || credits(s).has(id)
export { resting, knownAs }
// Story-gate keys a quest needs open (gates.js) as well as the other requirements.
export function missing(s, q, reg = registry) {
  const r = q.requires || {},
    out = []
  for (const id of r.quests || [])
    if (!fulfilled(s, id)) out.push({ kind: 'quest', id, text: 'Finish ' + (knownAs(id) || reg[id]?.name || id) })
  for (const [k, lv] of Object.entries(r.skills || {}))
    if (level(s.xp?.[k] || 0) < lv) out.push({ kind: 'skill', id: k, need: lv, text: k + ' ' + lv })
  if (r.dignitas && dignitas(s) < r.dignitas)
    out.push({ kind: 'dignitas', need: r.dignitas, text: 'Dignitas ' + r.dignitas })
  if (r.date && (s.calendar || 1) < r.date)
    out.push({ kind: 'date', need: r.date, text: 'From ' + dateLabel(r.date).english })
  for (const k of r.open || []) if (!isOpen(s, k)) out.push({ kind: 'open', id: k, text: 'Not yet open' })
  // M2 (W7): The Feud's chapters (spec: 1.4 needs Feud ch. 1). The Feud must be open too.
  if (r.feud && !knownAs('feud') && (feudChapters(s) < r.feud || !isOpen(s, 'feud')))
    out.push({ kind: 'feud', need: r.feud, text: 'The Feud, chapter ' + r.feud })
  return out
}
// Quests that can be started now (not started, not done, requirements met).
export const available = (s, reg = registry) =>
  Object.values(reg).filter((q) => !state(s, q.id) && !resting(s, q.id) && !missing(s, q, reg).length)
export function start(s, id, reg = registry) {
  return openQuest(s, id, view(s, reg))
}
function openQuest(s, id, reg) {
  const q = reg[id]
  if (!q || resting(s, id) || state(s, id) || missing(s, q, reg).length) return false
  ;(s.quests ??= {})[id] = { at: 0 }
  skip(s, id, reg)
  return true
}
// M2 (W6): a step may carry `when` and is passed over unless it holds:
//   { step: stepId, in: [values] } / { step, not: [values] }   (this quest's recorded flags)
//   { flag: key, in: [...] } / { flag, not: [...] } / { flag }   (global story flags)
// e.g. The Doors of Saturn plays 'found' only if the ledger was hidden somewhere unsafe.
export function applies(s, id, step) {
  const w = step?.when
  if (!w) return true
  const v = w.flag ? s.flags?.[w.flag] : s.quests?.[id]?.flags?.[w.step]
  if (w.in) return w.in.includes(v)
  if (w.not) return !w.not.includes(v)
  return v !== undefined && v !== null && v !== false
}
function skip(s, id, reg) {
  const st = s.quests[id],
    steps = reg[id].steps
  while (st.at < steps.length && !applies(s, id, steps[st.at])) st.at++
}
// F3 (21 Dec): a step may have a second half, `then` (a step of its own, e.g. the fight after the posting run).
// Saves hold a step's index, so a new beat goes here rather than between two steps: every save keeps its place.
// The first half's win is kept as this quest's flag `<step id>-done` until the second half is won.
const halfway = (step) => step.id + '-done'
// The step the player is on, or null (not started or finished).
export function current(s, id, reg = registry) {
  return currentStep(s, id, view(s, reg))
}
function currentStep(s, id, reg) {
  const st = state(s, id),
    q = reg[id]
  if (!q || !st || st.done || resting(s, id)) return null
  const step = q.steps[st.at]
  return (step?.then && st.flags?.[halfway(step)] ? step.then : step) || null
}
export function flag(s, key, value = true) {
  if (key === 'title' && validTitle(value)) {
    promote(s, value)
    return s.flags.title
  }
  s.flags ??= {}
  if (value === undefined || value === null || value === false) delete s.flags[key]
  else s.flags[key] = value
  return value
}
export const getFlag = (s, key) => s.flags?.[key]
const addRep = (s, rep = {}) => {
  s.rep ??= {}
  for (const [k, n] of Object.entries(rep)) s.rep[k] = Math.max(0, Math.min(100, (s.rep[k] ?? 50) + n))
}
// In-quest XP (docs/PROGRESSION.md "In-quest XP"): a step or a chosen option may
// carry xp: { Skill: n }, paid when it is completed. Not counted in the tier band.
const addXp = (s, xp = {}) => {
  for (const [k, n] of Object.entries(xp)) if (Object.hasOwn(s.xp || {}, k)) s.xp[k] += n
}
const hasItems = (s, need = {}) => Object.entries(need).every(([k, n]) => (s.bag?.[k] || 0) >= n)
// Has the step's condition been met by this result? Steps the runner simply shows
// (talk, card, scene, reach) pass with any result.
export function satisfied(s, step, result = {}) {
  switch (step.type) {
    case 'item':
      return hasItems(s, step.need)
    case 'minigame':
    case 'boss':
      return result.status === 'won' || result.won === true
    case 'choose':
      return !!step.options?.some((o) => o.id === result.choice)
    default:
      return true
  }
}
// In-quest XP and items a step pays when it is passed (step.grant = { xp, items }),
// e.g. a household's food before a fight. Fixed quest awards stay in rewards.
export function grant(s, g) {
  if (!g) return
  for (const [k, n] of Object.entries(g.xp || {})) if (Object.hasOwn(s.xp, k)) s.xp[k] += n
  for (const [k, n] of Object.entries(g.items || {})) if (items[k]) s.bag[k] = (s.bag[k] || 0) + n
  if (g.asses > 0) pay(s, g.asses) // coin in asses (16 to the denarius; a sestertius is 4)
}
// The Commentarii page of a finished quest: close may be a function of the save
// (a page that depends on a choice, e.g. the reading of the Lemures).
export const closeText = (s, q) => plainLine((typeof q.close === 'function' ? q.close(s) : q.close) || '')
// Report a step's result. Returns { ok, done, step, next, rewards? }.
export function advance(s, id, result = {}, reg = registry) {
  reg = view(s, reg)
  if (!state(s, id) && !openQuest(s, id, reg)) return { ok: false }
  const step = currentStep(s, id, reg)
  if (!step || !satisfied(s, step, result)) return { ok: false, step }
  const st = s.quests[id]
  if (step.type === 'item' && step.consume !== false)
    for (const [k, n] of Object.entries(step.need || {})) {
      s.bag[k] -= n
      if (!s.bag[k]) delete s.bag[k]
    }
  if (step.type === 'choose') {
    const o = step.options.find((x) => x.id === result.choice)
    ;(st.flags ??= {})[step.id] = o.id
    for (const [k, v] of Object.entries(o.flags || {})) flag(s, k, v)
    addRep(s, o.rep)
    addXp(s, o.xp)
  }
  // M2 (W6): a mini-game step with `keep: key` records the game's result.flags[key] (a
  // scalar) under this step's id, for later steps' `when` (the ledger's hiding place).
  if (step.keep && plain(result.flags)) {
    const v = result.flags[step.keep]
    if (['string', 'number', 'boolean'].includes(typeof v)) (st.flags ??= {})[step.id] = v
  }
  for (const [k, v] of Object.entries(step.flags || {})) flag(s, k, v)
  addXp(s, step.xp)
  grant(s, step.grant)
  const whole = reg[id].steps[st.at]
  if (step.then) {
    ;(st.flags ??= {})[halfway(step)] = true
    return { ok: true, done: false, step, next: step.then }
  }
  if (whole.then === step) delete st.flags[halfway(whole)]
  st.at++
  skip(s, id, reg)
  if (st.at >= reg[id].steps.length) return { ok: true, done: true, step, rewards: finishQuest(s, id, reg) }
  return { ok: true, done: false, step, next: reg[id].steps[st.at] }
}
// Finish a quest and pay its rewards. The calendar moves only at a milestone
// (rewards.calendar or quest.milestone) and never for a recollection.
export function complete(s, id, reg = registry) {
  return finishQuest(s, id, view(s, reg))
}
function finishQuest(s, id, reg) {
  const q = reg[id]
  if (!q || done(s, id) || resting(s, id)) return null
  const st = ((s.quests ??= {})[id] ??= { at: 0 })
  st.at = q.steps.length
  st.done = true
  // paidBefore: a view of its own has already paid the award (The Muster Line's drill): only the rest is given here.
  const r = { ...q.rewards, ...(q.paidBefore?.(s) ? { xp: {}, gold: 0, dignitas: 0 } : {}) }
  const out = { xp: {}, gold: 0, items: {}, kit: [], papers: [], unlocks: [], vows: [], close: closeText(s, q), hook: q.hook }
  for (const k of r.unlocks || []) if (unlock(s, k)) out.unlocks.push(k)
  for (const k of r.vows || []) if (learn(s, k)) out.vows.push(k)
  for (const [k, n] of Object.entries(r.xp || {}))
    if (Object.hasOwn(s.xp, k)) {
      s.xp[k] += n
      out.xp[k] = n
    }
  for (const p of r.papers || [])
    if (!(s.papers ??= []).includes(p)) {
      s.papers.push(p)
      out.papers.push(p)
    }
  addRep(s, r.rep)
  const dig = r.dignitas ?? tierDignitas[q.tier] ?? 0
  s.dignitas = (s.dignitas || 0) + dig
  out.dignitas = dig
  for (const [k, n] of Object.entries(r.items || {}))
    if (items[k]) {
      s.bag[k] = (s.bag[k] || 0) + n
      out.items[k] = n
    }
  for (const k of r.kit || [])
    if (equipment[k] && !s.kit.owned.includes(k)) {
      s.kit.owned.push(k)
      out.kit.push(k)
    }
  if (r.gold) {
    s.gold += r.gold
    out.gold = r.gold
  }
  for (const [k, v] of Object.entries(r.flags || {})) flag(s, k, v)
  const milestone = r.calendar ?? q.milestone
  if (milestone && !q.recollection) s.calendar = Math.max(s.calendar || 1, milestone)
  if (s.focus === 'q:' + id) delete s.focus
  return out
}
// Legacy Act I progress counts towards Dignitas: the grain story is a Tiro quest
// and each finished Feud chapter is worth 1 (spec §6.1, Act I = 13).
export const legacyDignitas = (s) => (s.choice || trailPaid(s, 'main', 6) ? 1 : 0) + feudTiers(s)
export const dignitas = (s) => (s.dignitas || 0) + legacyDignitas(s)
// How many other quests list this one as a requirement (for the recommended order).
const opens = (id, reg) => Object.values(reg).filter((q) => q.requires?.quests?.includes(id)).length
// The "next best quest": one in progress first, else the earliest available by
// story date, preferring story quests over recollections, lower tiers, and quests
// that open the most others.
export function nextBest(s, reg = registry) {
  // M2 (W7): chapter (default 1): the M1 slice is offered before any M2 quest (chapter 2), so the
  // opening's chain is unchanged. M2-W10 (the blind review: every M2 quest ended by routing into Nine
  // Black Beans, a May recollection): a recollection comes after every quest in story order, so the
  // suggestions run forward by date; it is begun from the Journal, never chained.
  const order = (a, b) =>
    Number(!!a.recollection) - Number(!!b.recollection) ||
    (a.chapter || 1) - (b.chapter || 1) ||
    (a.date || 0) - (b.date || 0) ||
    tiers.indexOf(a.tier) - tiers.indexOf(b.tier) ||
    opens(b.id, reg) - opens(a.id, reg) ||
    a.id.localeCompare(b.id)
  const going = Object.values(reg).filter((q) => started(s, q.id)).sort(order)
  return going[0] || available(s, reg).filter((q) => !q.side).sort(order)[0] || null // (side: begun by the player, never offered over the story)
}
// Finished quests as Commentarii pages, in story order (recollections by their own date).
export const commentarii = (s, reg = registry) =>
  Object.values(reg)
    .filter((q) => done(s, q.id) && (q.page || q.close))
    .sort((a, b) => (a.date || 0) - (b.date || 0) || (a.dayOrder || 0) - (b.dayOrder || 0)) // dayOrder: same-day order (Birds at dawn before Seven Copies)
    // q.page: the longer diary page, when a quest has one (the close is its last line on the card).
    .map((q) => ({ id: q.id, name: q.name, date: q.date, recollection: !!q.recollection, text: q.page ? plainLine(q.page) : closeText(s, q) }))
// Quests grouped by series for the Journal: [{ id, name, quests: [{ q, status, missing }] }].
export function bySeries(s, reg = registry) {
  const groups = {}
  for (const q of Object.values(reg)) {
    if (resting(s, q.id)) continue
    const g = (groups[q.series] ??= { id: q.series, name: seriesInfo[q.series]?.name || q.series, order: seriesInfo[q.series]?.order ?? 99, quests: [] })
    const miss = missing(s, q, reg)
    g.quests.push({ q, status: done(s, q.id) ? 'done' : started(s, q.id) ? 'active' : miss.length ? 'locked' : 'open', missing: miss })
  }
  return Object.values(groups)
    .sort((a, b) => a.order - b.order)
    .map((g) => ({ ...g, quests: g.quests.sort((a, b) => (a.q.date || 0) - (b.q.date || 0)) }))
}
// M2 (W7): the lines a talk/scene/cutscene shows for this save. step.byFlag = { flag, lines: { value: [...] },
// replace? }: lines keyed by a global story flag (the consequences of M1 choices) go before the step's
// own lines, or replace them (replace: true). Unknown or unset flags show the step's own lines.
export function stepLines(s, step) {
  const own = step?.lines || []
  const b = step?.byFlag
  const extra = b && b.lines?.[s.flags?.[b.flag]]
  if (!extra?.length) return own
  return b.replace ? extra : [...extra, ...own]
}
// Where a step happens: a site/place id or coordinates (for the Go arrow).
export const stepPlace = (step) => step?.at || step?.npc || step?.site || null
export const isPlain = plain
