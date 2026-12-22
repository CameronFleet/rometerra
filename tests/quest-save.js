// Saves for the quest playtests: everything a quest asks for, and him where a player would be at that step.
//   madeFor(id, at)   at: the step's number; he stands where the step before it left him
// Run in a build's own folder it also has that build write them (tests/quest-saves.js).
import { fresh } from '../game.js'
import { xpFor } from '../xp.js'
import { quests as registry } from '../quests/index.js'
import { places } from '../registry.js'
import { sites, nearest } from '../world.js'
import { stepPlace } from '../quests.js'
const LV = { Oratory: 12, Scribing: 28, Streetwise: 25, Harvest: 5, Cooking: 3, Pietas: 15, Brawling: 25, Athletics: 13 }
export const order = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans', 'muster', 'formiae', 'vesta', 'bearers', 'mola', 'auction', 'doors', 'lepidus']
export function madeFor(id, at = 0) {
  const f = fresh()
  const q = registry[id], had = order.slice(0, order.indexOf(id)), story = had.length < 8
  const s = { ...f, track: 'orders', tips: 255, graduate: true, gold: 30, x: 4, z: 4, quests: Object.fromEntries(had.map((k) => [k, { at: registry[k].steps.length, done: true }])) }
  delete s.intro
  const lv = story ? { Scribing: 10, Streetwise: 12, Brawling: 8, Oratory: 4, Pietas: 5 } : LV
  for (const [k, n] of Object.entries(lv)) s.xp[k] = xpFor(n)
  s.unlocks = had.includes('birds') ? ['pietas', ...(had.includes('rubicon') ? ['feud'] : []), ...(had.includes('open-door') ? ['grain', 'aerarium'] : [])] : []
  s.flags = { ...(had.includes('rubicon') && { 'rubicon-news': true, tribunes: 'told' }), ...(had.includes('open-door') && { gang: 'brawling', title: 'junior-scriba', 'opening-end': true }) }
  s.vows = { known: had.includes('birds') ? ['jupiter'] : [], favour: {} }
  s.calendar = Math.max(5, ...had.map((k) => (k === 'beans' ? 0 : registry[k].date || 0)))
  s.watch = { ...s.watch, index: story ? 0 : 8, decisions: story ? [] : [0] }
  s.bag = { ...s.bag, bread: 6, ...(!story && { grain: 4, ration: 1 }), ...(id === 'beans' && { beans: 9 }) }
  s.opening = f.opening ?? 1
  if (at) s.quests[id] = { at }
  if (at) s.focus = 'q:' + id
  for (let i = at - 1; i >= 0; i--) {
    const where = stepPlace(q.steps[i]), to = sites[where] || places[where]
    if (!to) continue
    const { x, z } = nearest({ x: to.x + 2, z: to.z + 1 })
    Object.assign(s, { x, z })
    break
  }
  return s
}
