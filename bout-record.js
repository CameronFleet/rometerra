// What a bout pays and what is remembered of it. Pure: no DOM. The save's one optional key, `games`:
//   games.sand = { bouts, run, best, men: { id: [won, lost, stood, both] }, last: [the last few men, newest last],
//                  day: [the day, the men beaten on it], streak: { id: wins running } }
// A build that doesn't know it carries it along untouched; anything malformed in it is dropped, never the save.
import { level } from './xp.js'
import { pay } from './game.js'

const count = (n) => Number.isSafeInteger(n) && n >= 0
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
export const LAST = 4 // the men remembered, for "the same man again pays less"
export function sand(s) {
  const g = plain(s.games) ? s.games : (s.games = {})
  const r = plain(g.sand) ? g.sand : (g.sand = {})
  for (const k of ['bouts', 'run', 'best']) if (!count(r[k])) r[k] = 0
  if (!plain(r.men)) r.men = {}
  for (const [k, v] of Object.entries(r.men)) if (!Array.isArray(v) || v.length !== 4 || !v.every(count)) delete r.men[k]
  if (!Array.isArray(r.last)) r.last = []
  r.last = r.last.filter((k) => typeof k === 'string').slice(-LAST)
  delete r.paid
  if (!Array.isArray(r.day) || !count(r.day[0]) || r.day.slice(1).some((k) => typeof k !== 'string')) r.day = [0]
  if (!plain(r.streak)) r.streak = {}
  for (const [k, v] of Object.entries(r.streak)) if (!count(v)) delete r.streak[k]
  return r
}
// The same without writing to a save that has none yet.
export const seen = (s) => (plain(s.games?.sand) ? sand(s) : { bouts: 0, run: 0, best: 0, men: {}, last: [], day: [0], streak: {} })
export const record = (s, id) => seen(s).men[id] || [0, 0, 0, 0]
export const again = (s, id) => seen(s).last.filter((k) => k === id).length
export const wins = (s) => Object.values(seen(s).men).reduce((n, [w, , st, bo]) => n + w + st + bo, 0)
export const palms = (s) => Object.values(seen(s).men).reduce((n, [, , , bo]) => n + bo, 0)
export const losses = (s) => Object.values(seen(s).men).reduce((n, [, l]) => n + l, 0)
// The last time they met he let him stand: the crowd remembers it.
export const known = (s, id) => { const [, , st, bo] = record(s, id); return st + bo > 0 }

export const isWin = (result) => ['won', 'stood', 'both'].includes(result)
const REPEAT = [1, 0.7, 0.45, 0.3, 0.2]
// What a bout pays, in asses (16 to the denarius). A small purse that follows the crowd and falls against a man fought lately;
// and, once a day for each man, denarii for the first win over him. Together an hour of good play stays inside
// docs/progression/economy.csv (tests/bout.test.js).
const PAY = [[10, 16, 6], [25, 56, 18], [40, 140, 50], [Infinity, 150, 60]] // below this level: asses, and the day's first win
const payAt = (lv) => PAY.find(([top]) => lv < top)
export const baseFor = (lv) => payAt(lv)[1]
export const bonusFor = (lv) => payAt(lv)[2]
// crowd: as it stood when the finger went up, so letting him stand never pays more than taking the win.
// Beaten on his feet: up to half, by what he did to be liked (bout.js deeds()) and how far he had worn the other down (share).
export function purse({ result, crowd, base, match, again: n = 0, worth = 1, deeds = 0, share = 1 }) {
  if (!isWin(result) && result !== 'feet') return 0
  const by = 0.45 + (1.1 * crowd) / 100
  return Math.round(base * by * worth * (match === 'bad' ? 1.25 : 1) * (result === 'won' ? 1.1 : 1) * (result === 'feet' ? 0.5 * share ** 2 * Math.min(1, deeds / 10) : 1) * REPEAT[Math.min(4, n)])
}
// The day by his own clock.
export const today = (now = Date.now()) => Math.floor((now - new Date(now).getTimezoneOffset() * 6e4) / 864e5)
export const owed = (s, id, now) => { const [d, ...ids] = seen(s).day; return d !== today(now) || !ids.includes(id) }
// Wins running over one man; three and he is Pontia's biggest letters.
export const over = (s, id) => seen(s).streak[id] || 0
// The posts of the school: a step up for every so many wins, over anybody. Read off the record, so nothing more to save.
export const STEPS = [0, 3, 8, 16, 28]
export const rankAt = (n) => STEPS.findLastIndex((k) => n >= k)
export const rank = (s) => rankAt(wins(s))
export const toNext = (s) => { const at = STEPS[rank(s) + 1]; return at ? at - wins(s) : 0 }
// Brawling. A good player gets through some 30 to 35 bouts an hour with the bill and the walk; the best of them stays under
// docs/PROGRESSION.md's rates (2,500 an hour to level 10, 4,500 to 25, 7,000 to 40, then 10,000): tests/bout.test.js.
// Beaten: a part of it, by how much of the other man's strength he had taken (share), so walking in and out again earns nothing.
export function xpFor(lv, { result, crowd, again: n = 0, share = 1 }) {
  const full = lv < 10 ? 72 : lv < 25 ? 130 : lv < 40 ? 205 : 295
  return Math.round(full * (0.8 + (0.4 * crowd) / 100) * (isWin(result) ? 1 : 0.6 * Math.max(0, Math.min(1, share))) * [1, 0.85, 0.7, 0.55, 0.45][Math.min(4, n)])
}
// Pay and write it down. Returns { asses, bonus (d), xp, first, run, best, over }.
export function settle(s, { id, result, crowd, base, match, share = 1, worth, deeds, bonus = 0, now = Date.now() }) {
  const r = sand(s), n = again(s, id), won = isWin(result), lv = level(s.xp.Brawling)
  const asses = purse({ result, crowd, base, match, again: n, worth, deeds, share }), xp = xpFor(lv, { result, crowd, again: n, share })
  const row = (r.men[id] ??= [0, 0, 0, 0])
  const was = rank(s)
  const first = !row.some(Boolean), extra = won && owed(s, id, now) ? bonus : 0
  row[{ won: 0, stood: 2, both: 3 }[result] ?? 1]++
  if (won) {
    if (r.day[0] !== today(now)) r.day = [today(now)]
    if (!r.day.includes(id)) r.day.push(id)
  }
  r.bouts++
  r.run = won ? r.run + 1 : 0
  r.best = Math.max(r.best, r.run)
  r.streak[id] = won ? (r.streak[id] || 0) + 1 : 0
  r.last = [...r.last, id].slice(-LAST)
  pay(s, asses + extra * 16)
  s.xp.Brawling += xp
  return { asses, bonus: extra, xp, first, run: r.run, best: r.best, over: r.streak[id], up: rank(s) > was ? rank(s) : 0 }
}
