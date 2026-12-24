// What a race pays and what is remembered of it. Pure: no DOM. In the save's one optional key, `games`:
//   games.race = { races, wins, best (three laps, hundredths of a second), shaves, colour?, paid: [when the hour began, purses in it] }
// A build that doesn't know it carries it along untouched; anything malformed in it is dropped, never the save.
import { level } from './xp.js'
import { COLOURS } from './chariot.js'
const count = (n) => Number.isSafeInteger(n) && n >= 0
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const EMPTY = { races: 0, wins: 0, best: 0, shaves: 0 }, NONE = () => ({ ...EMPTY, paid: [0, 0] })
export function races(s) {
  const g = plain(s.games) ? s.games : (s.games = {}), r = plain(g.race) ? g.race : (g.race = NONE())
  for (const k of Object.keys(EMPTY)) if (!count(r[k])) r[k] = 0
  if (!Array.isArray(r.paid) || r.paid.length !== 2 || !r.paid.every(count)) r.paid = [0, 0]
  if (r.colour !== undefined && !COLOURS.includes(r.colour)) delete r.colour
  return r
}
// The same without writing to a save that has none yet.
export const seen = (s) => (plain(s.games?.race) ? races(s) : NONE())
export const colourOf = (s) => seen(s).colour || 'white'
export const paint = (s, colour) => COLOURS.includes(colour) && (races(s).colour = colour)
// Three full purses in any hour, then small change: an hour of nothing else stays inside docs/progression/economy.csv.
export const FULL = 3
export const thin = (s, now = Date.now()) => { const [from, n] = seen(s).paid; return now - from < 3.6e6 && now >= from && n >= FULL }
// Denarii, by place and by how far he has come in life. Not home: nothing.
export const purse = ({ home, place }, lv = 1, late = false) => (home ? Math.max(1, Math.round((lv < 10 ? 10 : lv < 25 ? 20 : 36) * ([1, 0.6, 0.35, 0.2][place - 1] || 0) * (late ? 0.12 : 1))) : 0)
// Athletics. The best driver, race after race for an hour, stays inside docs/PROGRESSION.md's rates (tests/chariot-record.test.js).
// Taken out of it: a little, by how far he came (share). A shorter race pays its part.
export function xpFor(lv, { home, place, shaved = 0, share = 1, laps = 3 }) {
  const full = lv < 10 ? 55 : lv < 25 ? 104 : lv < 40 ? 165 : 240
  return Math.round(((home ? full * [1.1, 1, 0.9, 0.75][place - 1] : full * 0.35 * Math.max(0, Math.min(1, share))) + 0.05 * full * Math.min(4, shaved)) * Math.min(1, laps / 3))
}
// Pay and write it down. result: { home, place, time (seconds), shaved, share, laps }.
export function settle(s, result, now = Date.now()) {
  const r = races(s), lv = level(s.xp.Athletics), late = thin(s, now), gold = purse(result, lv, late), xp = xpFor(lv, result), was = r.best
  if (now - r.paid[0] >= 3.6e6 || now < r.paid[0]) r.paid = [Math.floor(now), 0]
  if (gold) r.paid[1]++
  r.races++
  if (result.home && result.place === 1) r.wins++
  r.shaves += result.shaved || 0
  const time = Math.round((result.time || 0) * 100), counts = result.home && result.laps === 3 && time > 0
  if (counts && (!was || time < was)) r.best = time
  s.gold += gold
  s.xp.Athletics += xp
  return { gold, xp, thin: late, best: r.best / 100, newBest: !!(counts && was && time < was) }
}
