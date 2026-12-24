// Hands for the race (chariot.js), to measure it with. Each looks at what a player sees and gives { lean, pull, cut }.
import { FEEL, part, LAP, leanFor, slowing, reserve, tutor, holdAt, keyLean } from './chariot.js'
const { min, max, abs } = Math
const clamp = (v, a = -1, b = 1) => min(b, max(a, v))
const F = FEEL
// Towards a line across the track.
const towards = (q, want, k = 1.5) => (part(q.s).arc || part(q.s).to < 6 ? leanFor(want - F.touch) : clamp(((want - q.d) * k) / F.across))
function roundThem(r, q, want, tuck) {
  for (const o of r.teams) if (o !== q && o.state !== 'out' && o.s - q.s > 1 && o.s - q.s < 18 && abs(o.d - q.d) < F.wide + 0.3) {
    if (tuck && o.s - q.s > 5 && q.breath < 0.75) want = o.d
    else if (o.v < q.v + 1.5) want = o.d - F.touch > F.wide + 1.4 ? o.d - F.wide - 0.7 : o.d + F.wide + 0.7
  }
  const things = [...r.things, ...r.wrecks.filter((w) => !w.gone).map((w) => ({ ...w, wide: 1.8, long: 1 }))]
  for (const w of things) if (w.s + w.long > q.s && w.s - q.s < 42 && w.s > q.s - w.long && abs(w.d - want) < w.wide + 2) want = w.d - w.wide - 2.1 > F.touch + 0.6 && q.d < w.d + 2 ? w.d - w.wide - 2.1 : w.d + w.wide + 2.1
  return want
}
// Dragged: to the side where the spare waits, and round what lies in the sand on the way.
export function rolls(q, sees = 17) {
  if (q.goal != null) return clamp((q.goalAt - q.d) * 0.5)
  const him = q.s - 4.9, next = q.trail.filter((o) => !o.hit && o.s > him && o.s < him + sees), free = [0, -1.3, 1.3, -2.2, 2.2].filter((v) => next.every((o) => abs(o.d - F.line - v) > 1.15)), want = free[0] ?? 0
  return clamp((want - q.roll) * 1.4 - (part(q.s).arc ? 0.4 : 0))
}
// Knows the game. spare: how near he goes to a post on purpose; hand: metres he is off by; tuck: rests behind others.
export function good(roll, { spare = 0.55, hand = 0.16, tuck = true, late = 7, keep = 1 } = {}) {
  let turn = -1, aim = 0
  const seen = []
  return (r, q) => {
    if (q.state === 'drag') return { lean: rolls(q), pull: 0 }
    const p = part(q.s), left = r.end - q.s
    if (turn !== q.turn) (turn = q.turn), (aim = F.touch + spare + (roll() + roll() + roll() - 1.5) * 2 * hand)
    let pull = 0, want = aim
    if (p.arc) pull = p.u > 0.62 ? 1 : -1
    else {
      const need = slowing(q.v) * 1.1 + 3 + (q.v * late) / 60
      if (p.to > 48) want = roundThem(r, q, 9, tuck)
      // Breath: some on every straight, and a good part of it kept for the last.
      const budget = keep * reserve(r, q, p)
      pull = left > p.to && p.to < need ? -1 : q.breath > budget && !q.blown && !(tuck && q.sheltered > 0 && q.breath < 0.6 && left > 260) ? 1 : 0
    }
    { const lean = towards(q, want), on = pull !== 0 || abs(lean) > 0.2; seen.push({ lean: on ? lean : 0, pull, on }) } // (thumb off, he can't lean either)
    if (seen.length > late) seen.shift()
    return seen[0]
  }
}
export const spender = (roll) => good(roll, { keep: 0 }) // the same hands, but keeps nothing back
export const careful = (roll) => good(roll, { spare: 1.9, hand: 0.3, late: 12 })
export const bold = (roll) => good(roll, { spare: 0.06, hand: 0.15 })
// One thumb on glass: moved only now and then, a quarter of a second behind what it sees, never quite still.
export function thumb(roll, { spare = 1.3, late = 18, hand = 0.5 } = {}) {
  const mind = good(roll, { spare, hand, late, tuck: false })
  let early = 0, turn = -1
  let at = { lean: 0, pull: 0 }, goal = at, next = 0
  return (r, q) => {
    const now = { ...mind(r, q) }, p = part(q.s)
    if (turn !== q.turn) (turn = q.turn), (early = roll() * 19) // (he never brakes twice at the same place)
    if (!p.arc && r.end - q.s > p.to && p.to < slowing(q.v) + 5 + early) now.pull = -1
    if (p.arc && now.pull > 0 && p.u < 0.62 + early * 0.02) now.pull = 0
    if (r.t >= next) (next = r.t + 0.1 + roll() * 0.09), (goal = { lean: now.on ? Math.round(clamp(now.lean + (roll() - 0.5) * 0.14) * 6) / 6 : 0, pull: now.pull, on: now.on })
    at = { lean: at.lean + clamp(goal.lean - at.lean, -0.16, 0.16), pull: at.pull + clamp(goal.pull - at.pull, -0.17, 0.17), on: goal.on }
    return { ...at }
  }
}
// Two hours into his life with a phone: gives them their heads whenever they'll go, slows late or not at all, over-corrects.
export function bad(roll) {
  let out = { lean: 0, pull: 0 }, next = 0, brakes = 0, turn = -1
  return (r, q) => {
    if (r.t < next) return out
    next = r.t + 0.28 + roll() * 0.3
    const p = part(q.s)
    if (turn !== q.turn) (turn = q.turn), (brakes = roll() < 0.6 ? 4 + roll() * 14 : -1) // (sometimes he forgets)
    if (q.state === 'drag') return (out = { lean: clamp(rolls(q) + roll() - 0.5), pull: 0 })
    const off = 11 - q.d + (roll() - 0.5) * 3
    out = { lean: p.arc ? -roll() * 0.7 : abs(off) < 1.3 ? 0 : clamp(off * 0.45), pull: p.arc || p.to < brakes ? (brakes < 0 ? 0 : -0.8) : q.blown ? 0 : roll() < 0.6 ? 1 : 0 }
    return out
  }
}
// A stranger, who has only what is on the screen: the pill (its arrow is the one gesture he makes), the band on the sand and the wall. He is
// `late` ms behind everything, slides as far as he guesses, does the wrong thing now and then. On the second lap he remembers the posts.
// see(r, q) gives the pill { say, way } or null: here from the rules, in the browser from the page (tests/chariot-drive.js).
const WAY = { hold: 'down', lean: 'left', back: 'left', deep: 'left', in: 'left', free: 'up', now: 'up', rest: 'off', ease: 'off' }
export const shows = (r, q) => { const m = tutor(r, q); return m.say ? { say: m.say, way: WAY[m.say] ?? (m.side < 0 ? 'left' : m.side > 0 ? 'right' : '') } : null }
export const reader = (late = 250, wrong = 0.06, see = shows) => (roll) => {
  const queue = [], slow = () => (late / 1000) * (0.8 + 0.5 * roll())
  let told = '', goal = { lean: 0, pull: 0, on: false }, at = { lean: 0, pull: 0 }, post = null, turn = -1
  const later = (f, more = 0) => queue.push({ t: more, f })
  return (r, q) => {
    const h = see(r, q), key = h ? h.say + h.way : '', p = part(q.s), do1 = (way, far) => () => (goal = way === 'off' ? { lean: 0, pull: 0, on: false } : { lean: way === 'left' ? -far : way === 'right' ? far : 0, pull: way === 'up' ? 1 : way === 'down' ? -1 : 0, on: true })
    if (key !== told) {
      told = key
      if (!h) later(() => (goal = { ...goal, lean: p.arc ? goal.lean : 0 }), r.t + slow()) // (gone: he stops sliding, and leaves the rest)
      else if (roll() > wrong) { const far = h.say === 'lean' ? 0.42 + 0.45 * roll() : 0.6 + 0.4 * roll(); later(do1(h.way || 'on', far), r.t + slow()) }
    }
    // The second time round he knows what the band is for.
    if (turn !== q.turn) (turn = q.turn), (post = q.turn >= 2 && q.state === 'drive' && roll() > wrong * 2 ? { at: holdAt + 4 - 14 * roll(), n: 0 } : null)
    if (post && !h && !p.arc && post.n === 0 && r.end - q.s > p.to && p.to < post.at) (post.n = 1), later(do1('down', 0), r.t + slow() / 2)
    if (post && !h && post.n === 1 && !p.arc && p.to < 7) (post.n = 2), later(do1('left', 0.42 + 0.45 * roll()), r.t + slow() / 2)
    if (post && !h && post.n === 2 && p.arc && p.u > 0.66) (post.n = 3), later(do1('up', 0), r.t + slow())
    while (queue.length && r.t >= queue[0].t) queue.shift().f()
    const wall = !p.arc && ((q.d > 18.5 && goal.lean > 0) || (q.d < 7.4 && goal.lean < 0 && p.to > 12)) // (nobody drives on into a wall he can see)
    const want = wall ? 0 : goal.lean
    at = { lean: at.lean + clamp(want - at.lean, -0.13, 0.13), pull: at.pull + clamp(goal.pull - at.pull, -0.13, 0.13), on: goal.on }
    return { ...at }
  }
}
export const read250 = reader(250, 0.04), read450 = reader(450, 0.08)
export const practised = (roll) => thumb(roll, { spare: 0.62, late: 13, hand: 0.3 })
// ---- Hands that must not win
export const still = () => () => ({ lean: 0, pull: 0 })
export const up = () => () => ({ lean: 0, pull: 1 })
export const down = () => () => ({ lean: 0, pull: -1 })
export const left = () => () => ({ lean: -1, pull: 0 })
export const halfleft = () => () => ({ lean: -0.5, pull: 0 })
export const wall = () => () => ({ lean: 1, pull: 0.6 })
export const bursts = () => (r) => ({ lean: 0, pull: r.t % 7 < 3 ? 1 : 0 })
// Leans on the post whatever happens (for the crashes).
export const reckless = () => (r, q) => ({ lean: q.state === 'drag' ? rolls(q) : -1, pull: part(q.s).arc || part(q.s).to < 20 ? -1 : 0.6 })
export const names = ['good', 'practised', 'thumb', 'read250', 'read450', 'bold', 'careful', 'bad', 'still', 'up', 'down', 'left', 'halfleft', 'wall', 'bursts']
// A driver with keys: down or up, nothing between, held as long as a hand holds one. How far a held key leans is chariot.js's business (keyLean).
export const keyed = (make, holds = 0.3) => (roll) => {
  const f = make(roll), held = { way: 0, up: -9 }
  let way = 0, until = 0
  return (r, q) => { const h = f(r, q), at = part(q.s); if (r.t > until) { const w = Math.abs(h.lean) > 0.25 ? Math.sign(h.lean) : 0; if (w !== way) (way = w), (until = r.t + holds) } const lean = keyLean(held, way, r.t, !!at.arc || at.to < 12); return { ...h, lean, soft: held.soft } }
}
