// Mini-game guidance: the pure half (no DOM). Which "how this works" cards a player
// has seen (localStorage, never the save), and the hint trigger: show the game's
// nextHint after the player has been idle a while or has made two wrong moves in a row.
// The drawing half is guide-ui.js; the contract is in docs/QUESTS.md "Mini-game guidance".

export const STORE = 'rometerra.guide'
export const IDLE_MS = 15000
export const WRONGS = 2

// { seen: { [helpKey]: true }, off: bool }. Anything malformed reads as a fresh player.
export function readGuide(storage) {
  let v = null
  try {
    v = JSON.parse(storage?.getItem(STORE) || 'null')
  } catch {}
  const seen = {}
  if (v && typeof v.seen === 'object' && v.seen) for (const [k, x] of Object.entries(v.seen)) if (x === true && typeof k === 'string') seen[k] = true
  return { seen, off: v?.off === true }
}
export function markSeen(storage, key) {
  const g = readGuide(storage)
  g.seen[key] = true
  try {
    storage?.setItem(STORE, JSON.stringify(g))
  } catch {}
  return g
}

// A hint's identity: the same element and gesture.
export const hintKey = (h) => (h ? h.id + '|' + h.kind : '')

// The trigger. Feed it every input (activity), every input's outcome (result), and call
// update() every frame with the game's current nextHint. Times are ms.
//  - idle: no input for idleMs -> show.
//  - wrong: wrongs moves in a row that were wrong -> show.
//  - shown hints stay until the player makes progress (score rises or the hint moves on).
export function tracker({ idleMs = IDLE_MS, wrongs = WRONGS, now = 0 } = {}) {
  return {
    idleMs,
    wrongs,
    last: now, // last input
    streak: 0, // wrong moves in a row
    on: false, // a hint is showing
    why: '', // 'idle' | 'wrong'
    key: '',
    score: null,
    activity(t) {
      this.last = t
    },
    // A tap or a key while a hint rings every choice (`any`): it has been seen, so it goes until he is idle again.
    tap(hint, t) {
      if (!this.on || !hint?.any) return
      this.on = false
      this.streak = 0
      this.last = t
    },
    // ev: what the game said about the move (st.last set by this input, '' if nothing),
    // wrongList: the game's wrong events, before/after: { misses, score }.
    result(ev, wrongList, before, after) {
      const wrong = (ev && wrongList.includes(ev)) || after.misses > before.misses
      if (wrong) this.streak++
      else if (after.score > before.score) this.streak = 0
    },
    update(hint, score, t) {
      const key = hintKey(hint)
      if (this.score == null) this.score = score
      // Progress (the hinted thing done, or a point scored) clears a showing hint and the streak.
      if (score > this.score || (this.on && key !== this.key)) {
        this.on = false
        this.streak = 0
        this.last = t
      }
      this.score = score
      if (!this.on && hint) {
        if (this.streak >= this.wrongs) (this.on = true), (this.why = 'wrong')
        else if (t - this.last >= this.idleMs) (this.on = true), (this.why = 'idle')
        if (this.on) this.key = key
      }
      if (!hint) this.on = false
      return this.on
    },
  }
}

// The guided first move (blind test, 21 Dec 2026: the ghost hand used to show a neutral, often
// wrong, move, and following it cost a life). The very first time a player meets a game, the first
// move is the right one: yellow, with the hand on it and one plain line saying why. Until it is made
// the game waits (no clock). Any other click or key ends the guidance, and is not
// played, so it can't cost a life. Then he is on his own,
// with the idle and two-wrong-moves hints above.
// A hint may carry `part` (which stroke of a long trace): the move is done when the part is.
export const sameMove = (a, b) => !!a && !!b && a.id === b.id && a.kind === b.kind && (a.part ?? '') === (b.part ?? '')
export const FIELD_REACH = 70 // px: how near the ring a tap in an open field must land
// Does a touch on region `id` at (x, y) make (or begin) the guided move? `at` is the ring's place in px
// for a spot in a field; `from` is the thing to pick up first.
export function onFirstMove(first, id, { x = 0, y = 0, at = null } = {}) {
  if (!first || id == null) return false
  if (id === first.from || first.any?.includes(id)) return true
  if (id !== first.id) return false
  return first.kind === 'drag' || !at || Math.hypot(x - at[0], y - at[1]) <= FIELD_REACH
}
