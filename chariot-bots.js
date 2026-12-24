// Hands for the race (chariot.js), to measure it with. Each looks at what a player sees and gives { lean, pull, cut }.
import { FEEL, part, LAP, leanFor, slowing, hint, reserve } from './chariot.js'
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
    seen.push({ lean: towards(q, want), pull })
    if (seen.length > late) seen.shift()
    return seen[0]
  }
}
export const spender = (roll) => good(roll, { keep: 0 }) // the same hands, but keeps nothing back
export const careful = (roll) => good(roll, { spare: 1.9, hand: 0.3, late: 12 })
export const bold = (roll) => good(roll, { spare: 0.12, hand: 0.12 })
// One thumb on glass: moved only now and then, a quarter of a second behind what it sees, never quite still.
export function thumb(roll, { spare = 1.05, late = 18 } = {}) {
  const mind = good(roll, { spare, hand: 0.5, late, tuck: false })
  let early = 0, turn = -1
  let at = { lean: 0, pull: 0 }, goal = at, next = 0
  return (r, q) => {
    const now = { ...mind(r, q) }, p = part(q.s)
    if (turn !== q.turn) (turn = q.turn), (early = roll() * 19) // (he never brakes twice at the same place)
    if (!p.arc && r.end - q.s > p.to && p.to < slowing(q.v) + 5 + early) now.pull = -1
    if (p.arc && now.pull > 0 && p.u < 0.62 + early * 0.02) now.pull = 0
    if (r.t >= next) (next = r.t + 0.1 + roll() * 0.09), (goal = { lean: Math.round(clamp(now.lean + (roll() - 0.5) * 0.14) * 6) / 6, pull: now.pull })
    at = { lean: at.lean + clamp(goal.lean - at.lean, -0.16, 0.16), pull: at.pull + clamp(goal.pull - at.pull, -0.17, 0.17) }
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
// A beginner: does what the screen tells him and nothing more, a third to half a second late, with a coarse thumb.
export function hints(roll) {
  const queue = []
  let told = '', goal = { lean: 0, pull: 0 }, at = { lean: 0, pull: 0 }, until = 0
  const DO = {
    hold: () => ({ lean: goal.lean < 0 ? goal.lean : 0, pull: -0.85 - roll() * 0.15 }), lean: () => ({ lean: -0.3 - roll() * 0.5, pull: goal.pull < 0 ? goal.pull : -0.6 }), free: () => ({ lean: 0, pull: 1 }), now: () => ({ lean: 0, pull: 1 }),
    ease: () => ({ lean: 0, pull: 0 }), rest: () => ({ lean: 0, pull: 0 }), pass: (h) => ({ lean: h.side * 0.7, pull: 1 }), in: () => ({ lean: -0.7, pull: goal.pull }), round: (h) => ({ lean: h.side * 0.75, pull: goal.pull }), spare: (h) => ({ lean: h.side * 0.8, pull: 0 }), hang: () => ({ lean: 0, pull: 0 }), '': () => ({ lean: 0, pull: goal.pull }),
  }
  return (r, q) => {
    const h = hint(r, q), key = h ? h.say + (h.side || '') : ''
    if (key !== told) (told = key), queue.push({ t: r.t + 0.32 + roll() * 0.18, h })
    while (queue.length && r.t >= queue[0].t) { const { h } = queue.shift(); goal = DO[h?.say || ''](h); until = r.t + 0.7 }
    if (goal.lean && r.t > until && told.startsWith('pass')) goal.lean = 0
    at = { lean: at.lean + clamp(goal.lean - at.lean, -0.12, 0.12), pull: at.pull + clamp(goal.pull - at.pull, -0.15, 0.15) }
    return { ...at }
  }
}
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
export const names = ['good', 'thumb', 'hints', 'bold', 'careful', 'bad', 'still', 'up', 'down', 'left', 'halfleft', 'wall', 'bursts']
