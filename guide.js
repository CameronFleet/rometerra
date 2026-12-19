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
