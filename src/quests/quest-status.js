// Quest list and quest log (OSRS quest-helper style), pure and Node-testable.
// - questStatus(s, q): 'done' | 'active' | 'ready' | 'locked', with a colour
//   (green, yellow, red) and a colour-blind-safe icon and word.
// - requirements(s, q): every requirement as { kind, text, ok } (quests, skills,
//   Dignitas, the date, gates.js unlocks), plus advisory lines (items the steps ask
//   for, the advised combat level) that never block.
// - questList(s, { hideLocked }): every registered quest grouped by series.
// - questLog(s, q, hint): the steps, done ones ticked, the current one marked.
// The runner (quests-view.js) renders these; nothing here touches the DOM.
import * as Q from './quests.js'
import { quests as registry, series as seriesInfo } from '../../quests/index.js'
import { level, combatLevel } from '../player/xp.js'
import { isOpen, lockedSkills } from '../buildings/gates.js'
import { items } from '../game/game.js'
import { dateLabel } from '../game/calendar.js'

export const look = {
  done: { colour: 'green', icon: '✓', word: 'Done' },
  active: { colour: 'yellow', icon: '◐', word: 'In progress' },
  ready: { colour: 'red', icon: '○', word: 'Not started' },
  locked: { colour: 'red', icon: '✕', word: 'Not started · locked' },
}
export function questStatus(s, q, reg = registry) {
  if (Q.done(s, q.id)) return 'done'
  if (Q.resting(s, q.id)) return 'locked'
  if (Q.started(s, q.id)) return 'active'
  return Q.missing(s, q, reg).length ? 'locked' : 'ready'
}
// The quest whose rewards unlock a gate key (to say where a gate opens).
export function unlockedBy(key, reg = registry) {
  return Object.values(reg).find((q) => q.rewards?.unlocks?.includes(key)) || null
}
const gateText = (key, reg) => {
  if (key === 'feud') return 'The Feud is open'
  if (key === 'grain') return 'The grain story is open'
  const skill = Object.entries(lockedSkills).find(([, v]) => v.key === key)?.[0]
  return skill ? skill + ' learned' : (key[0].toUpperCase() + key.slice(1)).replace(/-/g, ' ') + ' open'
}
// Items the quest's steps will ask for (item steps), summed.
export function itemsNeeded(q) {
  const out = {}
  for (const st of q.steps || []) if (st.type === 'item') for (const [k, n] of Object.entries(st.need || {})) out[k] = (out[k] || 0) + n
  return out
}
export function requirements(s, q, reg = registry) {
  const r = q.requires || {},
    out = []
  for (const id of r.quests || [])
    out.push({ kind: 'quest', id, text: 'Finish ' + (Q.knownAs(id) || reg[id]?.name || id), ok: Q.fulfilled(s, id) })
  for (const [k, lv] of Object.entries(r.skills || {})) {
    const have = level(s.xp?.[k] || 0)
    out.push({ kind: 'skill', id: k, need: lv, have, text: k + ' ' + lv + ' (you have ' + have + ')', ok: have >= lv })
  }
  if (r.dignitas) {
    const have = Q.dignitas(s)
    out.push({ kind: 'dignitas', need: r.dignitas, have, text: 'Dignitas ' + r.dignitas + ' (you have ' + have + ')', ok: have >= r.dignitas })
  }
  if (r.date) out.push({ kind: 'date', need: r.date, text: 'From ' + dateLabel(r.date).english, ok: (s.calendar || 1) >= r.date })
  for (const k of r.open || []) {
    const by = unlockedBy(k, reg)
    out.push({ kind: 'open', id: k, text: gateText(k, reg) + (by ? ' (from ' + by.name + ')' : ''), ok: isOpen(s, k) })
  }
  // M2 (W7): The Feud open and n chapters finished (quests.js requires.feud).
  if (r.feud && !Q.knownAs('feud')) {
    const have = Q.feudChapters(s)
    out.push({ kind: 'feud', need: r.feud, have, text: 'The Feud, chapter ' + r.feud + ' (you have ' + have + ')', ok: isOpen(s, 'feud') && have >= r.feud })
  }
  // Advisory: never blocks starting, but worth knowing before you go.
  for (const [k, n] of Object.entries(itemsNeeded(q))) {
    const have = s.bag?.[k] || 0
    out.push({ kind: 'item', id: k, need: n, have, advisory: true, text: 'Bring ' + n + ' ' + (items[k]?.[0] || k).toLowerCase() + ' (you have ' + have + ')', ok: have >= n })
  }
  if (q.advised) {
    const have = combatLevel(s)
    out.push({ kind: 'combat', need: q.advised, have, advisory: true, text: 'Advised combat ' + q.advised + ' (you are ' + have + ')', ok: have >= q.advised })
  }
  return out
}
export const canStart = (s, q, reg = registry) => questStatus(s, q, reg) === 'ready'
// Every registered quest by series: [{ id, name, quests: [{ q, status, ...look }] }].
// hideLocked drops the quests that can't be started yet (done and in-progress stay).
export function questList(s, { hideLocked = false } = {}, reg = registry) {
  const groups = {}
  for (const q of Object.values(reg)) {
    if (Q.resting(s, q.id)) continue
    const status = questStatus(s, q, reg)
    if (hideLocked && status === 'locked') continue
    const g = (groups[q.series] ??= { id: q.series, name: seriesInfo[q.series]?.name || q.series, order: seriesInfo[q.series]?.order ?? 99, quests: [] })
    g.quests.push({ q, status, ...look[status] })
  }
  return Object.values(groups)
    .sort((a, b) => a.order - b.order)
    .map((g) => ({ ...g, quests: g.quests.sort((a, b) => (a.q.date || 0) - (b.q.date || 0) || (a.q.dayOrder || 0) - (b.q.dayOrder || 0)) }))
}
// Counts for the list header: { done, active, ready, locked, total }.
export function tally(s, reg = registry) {
  const out = { done: 0, active: 0, ready: 0, locked: 0, total: 0 }
  for (const q of Object.values(reg)) {
    if (Q.resting(s, q.id)) continue
    out[questStatus(s, q, reg)]++
    out.total++
  }
  return out
}
// The quest the HUD's log button opens: the followed one, else the next best in progress.
export function currentQuest(s, reg = registry) {
  const id = s.focus?.startsWith('q:') ? s.focus.slice(2) : null
  if (id && Q.started(s, id) && reg[id]) return reg[id]
  const going = Q.nextBest(s, reg)
  return going && Q.started(s, going.id) ? going : null
}
// The steps of a quest for its log. hint(step) gives each step's one-line text
// (the runner's stepHint); consecutive steps with the same text fold into one line.
// Returns [{ at, state: 'done' | 'current' | 'todo', text }].
export function questLog(s, q, hint = (st) => st.hint || st.type, reg = registry) {
  const st = Q.state(s, q.id)
  const at = !st ? -1 : st.done ? q.steps.length : st.at
  const out = []
  q.steps.forEach((step, i) => {
    const state = i < at ? 'done' : i === at ? 'current' : 'todo'
    const text = hint(step) || 'Read on'
    const prev = out[out.length - 1]
    if (prev && prev.text === text && prev.state === state) return
    // A current step folds a done line with the same text into itself.
    if (prev && prev.text === text && state === 'current') {
      prev.state = 'current'
      prev.at = i
      return
    }
    out.push({ at: i, state, text })
  })
  return out
}
// Where a quest begins: its first step that has a place.
export const startStep = (q) => (q.steps || []).find((st) => Q.stepPlace(st)) || null
