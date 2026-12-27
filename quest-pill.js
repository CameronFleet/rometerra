// The followed quest in the street: one slim line while something is tracked, the whole card for a moment when its step
// changes or when the line is tapped, and nothing at all once the player has untracked it. No DOM here.
//
// `s.untracked` (true, or not there at all) lies beside s.focus, s.errand and s.track and changes none of them: older
// builds don't know it, keep it, and simply show the quest again. Only the player turns tracking on again, by starting,
// tracking or walking to a quest, or by taking a job: a finished quest that hands over to the next one leaves it alone.
export const OPEN_MS = 4000
export const isTracked = (s) => s.untracked !== true
export const untrack = (s) => void (s.untracked = true)
export const retrack = (s) => {
  const was = !isTracked(s)
  delete s.untracked
  return was
}
const main = ['follow', 'walk', 'visit', 'track', 'guide', 'unpark', 'resumeJob']
const quests = ['begin', 'follow', 'golog', 'track']
// Does this button (data-act) choose what to follow?
export const choosesQuest = (a, k) => (a === 'm1' ? quests.includes(k) : main.includes(a))
// What stands over the bottom bar: '' nothing, 'slim' one line, 'open' the card with its buttons.
//   fight: he fights, or the bar over his head still stands after it (field.js `over`): the street is his
//   walk: he walks to a place picked on the map (its own line, with Stop, also when no quest is tracked)
export function pillState({ tracked, walk = false, open = false, fight = false }) {
  if (fight || !tracked && !walk) return ''
  return open ? 'open' : 'slim'
}
// When it stands open: after a new step for OPEN_MS (never over a fight or a story card: then as soon as that is over),
// or from a tap until the next one. A fight shuts it: it comes back small, unless there was a new step meanwhile.
// On a phone it also shuts by itself once he has gone on a few steps (`walks`).
export const ON = 6 // metres
export function pillClock() {
  let from = null, // where he was when he tapped it
    waiting = false,
    until = 0,
    held = false
  return {
    step: () => void (waiting = true),
    tap: () => void ((held = !held), (until = 0), (from = null)), // (in its four seconds a tap keeps it)
    away: () => void (held = false), // he taps the street
    walks({ x, z }) {
      if (!held) return
      from ??= { x, z }
      if (Math.hypot(x - from.x, z - from.z) > ON) held = false
    },
    shut: () => void ((held = waiting = false), (until = 0)),
    open(now, busy, fight = false) {
      if (fight) return (held = false), (until = 0), false
      if (busy) {
        if (now < until) (waiting = true), (until = 0)
        return held
      }
      if (waiting) (waiting = false), (until = now + OPEN_MS)
      return held || now < until
    },
  }
}
// What a lesson asks for, in words that hold without the card's Go and Train.
const alone = { talk: 'Speak to Flavia at her office', fight: 'Tap a pickpocket in the street to fight him', capitol: 'Letters 9–12 · the temple of Jupiter Capitolinus' }
export const plainHint = ([key, hint], s) => (isTracked(s) ? hint : alone[key] || hint)
