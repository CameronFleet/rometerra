// Testing tools (Settings → Testing, shown only with ?dev=1). Pure and Node-testable.
// Every function marks the save with s.flags.dev = true: a dev save is a test save.
// Rewards are paid through the quest engine (quests.js advance/complete) wherever it
// can, so a completed quest leaves the same flags, unlocks, papers and XP as a played one.
// Nothing here talks to the multiplayer server; quest progress is never sent as an event.
import * as Q from '../quests/quests.js'
import { quests as registry } from '../../quests/index.js'
import { xpFor, level, combatLevel } from '../player/xp.js'
import { unlock } from '../buildings/gates.js'
import { items } from './game.js'
import { itemsNeeded } from '../quests/quest-status.js'

export const devFlag = (s) => ((s.flags ??= {}).dev = true)
export const isDev = (s) => !!s?.flags?.dev
// The result the engine wants to pass a step: the first choice (one without a vow),
// a won mini-game or boss, the items in the bag.
function pass(s, step) {
  if (step.type === 'choose') {
    const o = step.options?.find((x) => !x.vow) || step.options?.[0]
    return { choice: o?.id }
  }
  if (step.type === 'item')
    for (const [k, n] of Object.entries(step.need || {})) if ((s.bag[k] || 0) < n && items[k]) s.bag[k] = n
  if (step.type === 'minigame' || step.type === 'boss') return { status: 'won', dev: true }
  return {}
}
// Pass one step through the engine (forcing it on if the engine refuses).
function step1(s, id, reg) {
  const step = Q.current(s, id, reg)
  if (!step) return null
  const r = Q.advance(s, id, pass(s, step), reg)
  if (r.ok) return r
  const st = s.quests[id]
  st.at++
  if (st.at >= reg[id].steps.length) return { ok: true, done: true, rewards: Q.complete(s, id, reg) }
  return { ok: true, done: false }
}
const force = (s, id) => ((s.quests ??= {})[id] ??= { at: 0 })
// The First Day's tutorial ends with the prologue.
function endIntro(s, id) {
  if (id === 'prologue' && s.intro != null) {
    delete s.intro
    s.graduate = true
  }
}
// Complete a quest: start it if needed (requirements ignored), then pass every step.
// Returns the rewards summary, or null if it was already done.
export function devComplete(s, id, reg = registry) {
  const q = reg[id]
  if (!q || Q.done(s, id)) return null
  devFlag(s)
  force(s, id)
  let rewards = null
  for (let guard = 0; guard < q.steps.length + 2 && !Q.done(s, id); guard++) {
    const r = step1(s, id, reg)
    if (r?.done) rewards = r.rewards
    if (!r) break
  }
  if (!Q.done(s, id)) rewards = Q.complete(s, id, reg)
  endIntro(s, id)
  return rewards
}
// Jump to step n (1-based). Steps before it are passed through the engine (their flags,
// in-quest XP and grants paid); jumping back just moves the marker.
export function devJump(s, id, n, reg = registry) {
  const q = reg[id]
  if (!q) return false
  devFlag(s)
  const target = Math.max(0, Math.min(q.steps.length - 1, Math.floor(n) - 1))
  const st = force(s, id)
  if (st.done || st.at > target) {
    delete st.done
    st.at = target
  }
  while (st.at < target && !st.done) step1(s, id, reg)
  s.focus = 'q:' + id
  return true
}
// Every quest that must be done before this one, prerequisites first.
export function prereqs(id, reg = registry, out = [], seen = new Set()) {
  for (const r of reg[id]?.requires?.quests || []) {
    if (seen.has(r)) continue
    seen.add(r)
    prereqs(r, reg, out, seen)
    out.push(r)
  }
  return out
}
// Meet a quest's requirements: skill levels, gates, the date, Dignitas, the advised
// combat level (Brawling) and the items its steps ask for.
export function devMeet(s, q, reg = registry) {
  devFlag(s)
  const r = q.requires || {}
  for (const [k, lv] of Object.entries(r.skills || {}))
    if (Object.hasOwn(s.xp, k) && level(s.xp[k]) < lv) s.xp[k] = xpFor(lv)
  for (const k of r.open || []) unlock(s, k)
  if (r.feud) {
    // So many chapters of The Feud, eight stops each, settled the second way (no trust to account for).
    unlock(s, 'feud')
    if (s.watch.index < 8 * r.feud) {
      s.watch.index = 8 * r.feud
      s.watch.board = null
      while (s.watch.decisions.length < r.feud) s.watch.decisions.push(1)
    }
  }
  if (r.date) s.calendar = Math.max(s.calendar || 1, r.date)
  if (r.dignitas && Q.dignitas(s) < r.dignitas) s.dignitas = (s.dignitas || 0) + r.dignitas - Q.dignitas(s)
  if (q.advised)
    for (let guard = 0; combatLevel(s) < q.advised && guard < 60; guard++) s.xp.Brawling = xpFor(level(s.xp.Brawling) + 1)
  for (const [k, n] of Object.entries(itemsNeeded(q))) if (items[k] && (s.bag[k] || 0) < n) s.bag[k] = n
}
// Skip ahead: finish every prerequisite (meeting each one's requirements first), meet
// this quest's own, then start and follow it. Returns the ids completed on the way.
export function devSkipTo(s, id, reg = registry) {
  const q = reg[id]
  if (!q) return null
  devFlag(s)
  const done = []
  for (const p of prereqs(id, reg))
    if (!Q.done(s, p)) {
      devMeet(s, reg[p], reg)
      devComplete(s, p, reg)
      done.push(p)
    }
  devMeet(s, q, reg)
  if (!Q.state(s, id)) Q.start(s, id, reg) || force(s, id)
  if (!Q.done(s, id)) s.focus = 'q:' + id
  return done
}
// Reset quest progress (not skills, bag or coin): quests, papers, unlocks, story flags,
// Dignitas, vows and the story date. The save stays marked as a test save.
export function devReset(s) {
  s.quests = {}
  s.papers = []
  s.unlocks = []
  s.flags = { dev: true }
  s.dignitas = 0
  s.rep = {}
  s.vows = { known: [] }
  s.calendar = 5
  if (s.focus?.startsWith('q:')) delete s.focus
  return true
}
