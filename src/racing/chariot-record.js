// What a race pays and what is remembered of it. Pure: no DOM. In the save's one optional key, `games`:
//   games.race = { races, wins, best (two laps, hundredths of a second), shaves, colour?, pace?, lost? }
//   pace: how much the rivals have learnt from him, in steps; lost: 0 after a win, 1 or 2 races in a row that he didn't win
// A build that doesn't know it carries it along untouched; anything malformed in it is dropped, never the save.
import { level } from '../player/xp.js'
import { COLOURS, LEVEL, dice } from './chariot.js'
const count = (n) => Number.isSafeInteger(n) && n >= 0
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
const EMPTY = { races: 0, wins: 0, best: 0, shaves: 0 }, NONE = () => ({ ...EMPTY })
export function races(s) {
  const g = plain(s.games) ? s.games : (s.games = {}), r = plain(g.race) ? g.race : (g.race = NONE())
  for (const k of Object.keys(EMPTY)) if (!count(r[k])) r[k] = 0
  if (r.colour !== undefined && !COLOURS.includes(r.colour)) delete r.colour
  if (r.pace !== undefined && !(Number.isInteger(r.pace) && r.pace >= SLOWEST && r.pace <= QUICKEST)) delete r.pace
  if (r.lost !== undefined && ![0, 1, 2].includes(r.lost)) delete r.lost
  return r
}
// The rivals learn: a win makes them quicker, the more the farther he was ahead, two races in a row without one make them slower again, never beyond the caps. In his first races a
// runaway win (more than NEW.from seconds) teaches them faster, so that somebody good is soon in company; whoever is last gets easier ones at once. A practised
// hand settles near 55 wins in a hundred (tests/chariot-record.test.js). Only the free races: the quest's race is always the same.
export const SLOWEST = -12, QUICKEST = 40, STEP = 0.01, EASED = 5, LAST = 10, NEW = { races: 6, from: 2, by: 11, most: 16 }
export const levelOf = (s) => LEVEL + STEP * (seen(s).pace || 0)
function learn(r, won, ahead = 0, last = false) {
  const was = r.pace || 0
  r.lost = won ? 0 : last ? 2 : (r.lost || 0) % 2 + 1
  r.pace = won ? Math.min(QUICKEST, was + 1 + Math.min(5, Math.round(1.5 * ahead)) + (r.races > NEW.races ? 0 : Math.min(NEW.most, Math.round(NEW.by * Math.max(0, ahead - NEW.from))))) : r.lost === 2 ? Math.max(SLOWEST, was - (last ? LAST : EASED)) : was
  return Math.sign(r.pace - was)
}
// What Celsa knows of it: quicker, slower, top (they can't do more), or nothing.
export const talkOf = (s) => { const r = seen(s); return r.pace === undefined ? '' : r.lost === 0 ? (r.pace === QUICKEST ? 'top' : 'quicker') : r.lost === 2 && r.pace > SLOWEST ? 'slower' : '' }
// Ribbons on his chariot, for wins: how many, and when the next comes.
export const RIBBONS = [3, 8, 15]
export const ribbons = (wins) => RIBBONS.filter((n) => wins >= n).length
// Who is on form for his next race: known beforehand, never the same twice running, never his own colour.
export function starOf(s) {
  const n = seen(s).races, them = COLOURS.filter((c) => c !== colourOf(s))
  const three = (a) => { const roll = dice(a * 7919 + 17), l = [...them]; for (let i = 2; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
  const list = three(Math.floor(n / 3)), before = n > 2 ? three(Math.floor(n / 3) - 1)[2] : '' // (each once in three races)
  if (before === list[0]) [list[0], list[1]] = [list[1], list[0]]
  return list[n % 3]
}
// The same without writing to a save that has none yet.
export const seen = (s) => (plain(s.games?.race) ? races(s) : NONE())
export const colourOf = (s) => seen(s).colour || 'white'
export const paint = (s, colour) => COLOURS.includes(colour) && (races(s).colour = colour)
// Denarii, by place and by how far he has come in life: the same every time, so small that an hour of nothing but races stays inside
// docs/progression/economy.csv. Not home: nothing. More only for his very first win, and for a best time beaten by half a second.
export const FIRST = 25, BETTER = 5
export const purse = ({ home, place }, lv = 1) => (home ? (lv < 10 ? [4, 2, 1, 0] : lv < 25 ? [5, 3, 2, 1] : [6, 4, 2, 1])[place - 1] || 0 : 0)
// Athletics. The best driver, race after race for an hour, stays inside docs/PROGRESSION.md's rates (tests/chariot-record.test.js).
// Taken out of it: a little, by how far he came (share). A shorter race pays its part.
export function xpFor(lv, { home, place, shaved = 0, share = 1, laps = 2 }) {
  const full = lv < 10 ? 55 : lv < 25 ? 104 : lv < 40 ? 165 : 240
  return Math.round(((home ? full * [1.1, 1, 0.9, 0.75][place - 1] : full * 0.35 * Math.max(0, Math.min(1, share))) + 0.05 * full * Math.min(4, shaved)) * Math.min(1, laps / 3))
}
// Pay and write it down. result: { home, place, time (seconds), ahead (seconds, of the second), shaved, share, laps }. free: a race that the rivals learn from.
export function settle(s, result, free = false) {
  const r = races(s), lv = level(s.xp.Athletics), xp = xpFor(lv, result), was = r.best, won = result.home && result.place === 1
  const time = Math.round((result.time || 0) * 100), counts = result.home && result.laps === 2 && time > 0 && result.state !== 'loose' && !result.skipped, // (a win counts even when the horses came home alone; a best time is his own)
    better = !!(counts && was && time < was)
  const firstWin = won && !r.wins ? FIRST : 0, gold = purse(result, lv) + (better && was - time >= 50 ? BETTER : 0)
  r.races++
  if (won) r.wins++
  r.shaves += result.shaved || 0
  if (counts && (!was || time < was)) r.best = time
  const pace = free ? learn(r, won, result.ahead, result.place === 4) : 0
  s.gold += gold + firstWin
  s.xp.Athletics += xp
  return { gold, firstWin, xp, best: r.best / 100, newBest: better, pace, wins: r.wins, ribbon: won && RIBBONS.includes(r.wins) }
}
// A storyline's race pays through its story: only a best time is written down, no win, no purse, nothing for the rivals to learn.
export function note(s, { home, laps, time = 0, state, skipped }) {
  const t = Math.round(time * 100)
  if (home && laps === 2 && t > 0 && state === 'drive' && !skipped && (!seen(s).best || t < seen(s).best)) races(s).best = t
}
// Settings > Testing (quest-skip.js) finishes the quest's race: what winning it writes down, the purse and the word for Celsa. No time: a best
// time is only ever one he drove.
export function skipRace(s) {
  settle(s, { home: true, place: 1, time: 0, ahead: 0, shaved: 0, share: 1, laps: 2, state: 'drive' })
  s.flags = { ...s.flags, 'race-end': 'first-shy' }
}
