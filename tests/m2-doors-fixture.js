// M2 (W6): save fixtures for The Doors of Saturn playtests (tests/m2-doors.js, tests/m2-mood-mp.js).
// The end of M1 with the 1.7 gates met (docs/PROGRESSION.md §4: 1.6, The Muster Line and the skills),
// standing by Aquila at the treasury.
import { fresh } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { quests as registry } from '../quests/index.js'
const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: registry[id]?.steps.length || 1, done: true }]))
export const slice = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']
export function doorsSave(more = {}) {
  const f = fresh()
  return {
    ...f,
    track: 'orders',
    tips: 255,
    x: -47,
    z: -8,
    quests: done([...slice, 'auction', 'muster']),
    unlocks: ['feud', 'grain', 'aerarium', 'pietas'],
    flags: { 'rubicon-news': true, tribunes: 'told', gang: 'oratory', 'treasury-short': true, title: 'junior-scriba', 'opening-end': true },
    calendar: 75,
    dignitas: 9,
    xp: { ...f.xp, Brawling: xpFor(25), Scribing: xpFor(28), Streetwise: xpFor(25), Oratory: xpFor(19), Pietas: xpFor(15), Athletics: xpFor(13) },
    gold: 500,
    ...more,
  }
}
