// What is remembered of his games at the baths, and what they give. Pure: no DOM. In the save's one optional key, `games`:
//   games.bath = { trigon: { played, won, best }, wrestle: { played, won, best } }
// A build that doesn't know it carries it along untouched; anything malformed in it is dropped, never the save.
// No money changes hands. A game gives a little Athletics, and as much to lose as to win nearly: it's for the fun of it.
const count = (n) => Number.isSafeInteger(n) && n >= 0, plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o)
export const GAMES = ['trigon', 'wrestle'], NEW = { played: 0, won: 0, best: 0 }
export const XP = { won: 8, level: 6, lost: 4, first: 12 } // first: once ever for each game, at the first win
export const seen = (s, k) => {
  const r = plain(s.games?.bath) && plain(s.games.bath[k]) ? s.games.bath[k] : {}
  return Object.fromEntries(Object.keys(NEW).map((f) => [f, count(r[f]) ? r[f] : 0]))
}
// result: 'won', 'level' or 'lost'; best: his longest run of catches, or falls in one match (higher is better).
export function settle(s, k, { result, best = 0 }) {
  if (!GAMES.includes(k) || !(result in XP)) return { xp: 0 }
  const was = seen(s, k), first = result === 'won' && !was.won, xp = XP[result] + (first ? XP.first : 0)
  if (!plain(s.games)) s.games = {}
  if (!plain(s.games.bath)) s.games.bath = {}
  s.games.bath[k] = { played: was.played + 1, won: was.won + (result === 'won' ? 1 : 0), best: Math.max(was.best, count(best) ? best : 0) }
  s.xp.Athletics = (s.xp.Athletics || 0) + xp
  return { xp, first, record: count(best) && best > was.best && was.played > 0 }
}
