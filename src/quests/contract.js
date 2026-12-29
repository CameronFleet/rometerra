// The public contract on the notice board: does he follow it because he wants to? It used to be what the game fell back on, and stood
// under everything a new player did. No DOM here.
// `s.contract`: true, he chose it; false, we know that he didn't; anything else counts as not there (a save from before 26 Dec 2026), and
// then it is worked out each time and never written down: he chose it if he has filled one, or carries something this one asks for.
// s.track stays what it is, so an older build reads the save as ever.
import { order, recipes, task } from '../game/game.js'
import { isTracked, retrack } from './quest-pill.js'

// Everything the present contract can use: the goods, and what they are made of.
export function wanted(s) {
  const out = new Set(), made = Object.assign({}, ...Object.values(recipes))
  const add = (k) => {
    if (out.has(k)) return
    out.add(k)
    for (const q of Object.keys(made[k]?.[1] || {})) add(q)
  }
  Object.keys(order(s)[5]).forEach(add)
  return out
}
export const chosen = (s) => (typeof s.contract === 'boolean' ? s.contract : s.orders > 0 || [...wanted(s)].some((k) => s.bag?.[k] > 0))
// What he follows comes down to the board, because nothing else is on.
export const atBoard = (s) => !s.focus && !s.errand && (task(s)?.[0] ?? 'board') === 'board'
// Nothing of his own choice is followed: what is left is the board. (On the First Day the lessons lead.)
export const unasked = (s) => isTracked(s) && s.intro == null && atBoard(s) && !chosen(s)
// He follows something: the contract, or anything else instead of it.
export const choose = (s, contract) => void (s.contract = !!contract)
// The same, and it is tracked again if he had untracked everything (true: it was untracked).
export const follow = (s, contract = false) => (choose(s, contract), retrack(s))
