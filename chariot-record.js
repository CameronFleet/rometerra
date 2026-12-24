// What a race pays and what is remembered of it. Pure: no DOM. In the save's one optional key, `games`:
//   games.race = { races, wins, best (two laps, hundredths of a second), shaves, colour? }
// A build that doesn't know it carries it along untouched; anything malformed in it is dropped, never the save.
import { level } from './xp.js'
import { COLOURS } from './chariot.js'
const count = (n) => Number.isSafeInteger(n) && n >= 0
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const EMPTY = { races: 0, wins: 0, best: 0, shaves: 0 }, NONE = () => ({ ...EMPTY })
export function races(s) {
  const g = plain(s.games) ? s.games : (s.games = {}), r = plain(g.race) ? g.race : (g.race = NONE())
  for (const k of Object.keys(EMPTY)) if (!count(r[k])) r[k] = 0
  if (r.colour !== undefined && !COLOURS.includes(r.colour)) delete r.colour
  return r
}
// The same without writing to a save that has none yet.
export const seen = (s) => (plain(s.games?.race) ? races(s) : NONE())
export const colourOf = (s) => seen(s).colour || 'white'
export const paint = (s, colour) => COLOURS.includes(colour) && (races(s).colour = colour)
// Denarii, by place and by how far he has come in life: the same every time, so small that an hour of nothing but races stays inside
// docs/progression/economy.csv. Not home: nothing. More only for his very first win, and for a best time beaten by half a second.
export const FIRST = 25, BETTER = 5
export const purse = ({ home, place }, lv = 1) => (home ? (lv < 10 ? [2, 1, 0, 0] : lv < 25 ? [4, 3, 2, 1] : [5, 4, 2, 1])[place - 1] || 0 : 0)
// Athletics. The best driver, race after race for an hour, stays inside docs/PROGRESSION.md's rates (tests/chariot-record.test.js).
// Taken out of it: a little, by how far he came (share). A shorter race pays its part.
export function xpFor(lv, { home, place, shaved = 0, share = 1, laps = 2 }) {
  const full = lv < 10 ? 55 : lv < 25 ? 104 : lv < 40 ? 165 : 240
  return Math.round(((home ? full * [1.1, 1, 0.9, 0.75][place - 1] : full * 0.35 * Math.max(0, Math.min(1, share))) + 0.05 * full * Math.min(4, shaved)) * Math.min(1, laps / 3))
}
// Pay and write it down. result: { home, place, time (seconds), shaved, share, laps }.
export function settle(s, result) {
  const r = races(s), lv = level(s.xp.Athletics), xp = xpFor(lv, result), was = r.best, won = result.home && result.place === 1
  const time = Math.round((result.time || 0) * 100), counts = result.home && result.laps === 2 && time > 0 && result.state !== 'loose', // (a win counts even when the horses came home alone; a best time is his own)
    better = !!(counts && was && time < was)
  const firstWin = won && !r.wins ? FIRST : 0, gold = purse(result, lv) + (better && was - time >= 50 ? BETTER : 0)
  r.races++
  if (won) r.wins++
  r.shaves += result.shaved || 0
  if (counts && (!was || time < was)) r.best = time
  s.gold += gold + firstWin
  s.xp.Athletics += xp
  return { gold, firstWin, xp, best: r.best / 100, newBest: better }
}
