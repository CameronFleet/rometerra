// What a race pays and what is remembered of it. Pure: no DOM. In the save's one optional key, `games`:
//   games.race = { races, wins, best (three laps, hundredths of a second), shaves, colour? }
// A build that doesn't know it carries it along untouched; anything malformed in it is dropped, never the save.
import { level } from './xp.js'
import { COLOURS } from './chariot.js'
const count = (n) => Number.isSafeInteger(n) && n >= 0
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const EMPTY = { races: 0, wins: 0, best: 0, shaves: 0 }
export function races(s) {
  const g = plain(s.games) ? s.games : (s.games = {}), r = plain(g.race) ? g.race : (g.race = { ...EMPTY })
  for (const k of Object.keys(EMPTY)) if (!count(r[k])) r[k] = 0
  if (r.colour !== undefined && !COLOURS.includes(r.colour)) delete r.colour
  return r
}
// The same without writing to a save that has none yet.
export const seen = (s) => (plain(s.games?.race) ? races(s) : { ...EMPTY })
export const colourOf = (s) => seen(s).colour || 'white'
export const paint = (s, colour) => COLOURS.includes(colour) && (races(s).colour = colour)
// Denarii by place. Not home: nothing.
export const purse = ({ home, place }) => (home ? [12, 7, 4, 2][place - 1] || 0 : 0)
// Athletics. A race with its cards is about two and a half minutes. Taken out of it: a little, by how far he came (share).
export function xpFor(lv, { home, place, shaved = 0, share = 1 }) {
  const full = lv < 10 ? 75 : lv < 25 ? 80 + 3 * (lv - 10) : 125 + 4 * Math.min(25, lv - 25)
  return Math.round(full * (home ? [1.1, 1, 0.9, 0.75][place - 1] : 0.35 * Math.max(0, Math.min(1, share))) + 4 * Math.min(6, shaved))
}
// Pay and write it down. result: { home, place, time (seconds), shaved, share, laps }.
export function settle(s, result) {
  const r = races(s), gold = purse(result), xp = xpFor(level(s.xp.Athletics), result), was = r.best
  r.races++
  if (result.home && result.place === 1) r.wins++
  r.shaves += result.shaved || 0
  const time = Math.round((result.time || 0) * 100), counts = result.home && result.laps === 3 && time > 0
  if (counts && (!was || time < was)) r.best = time
  s.gold += gold
  s.xp.Athletics += xp
  return { gold, xp, best: r.best / 100, newBest: !!(counts && was && time < was) }
}
