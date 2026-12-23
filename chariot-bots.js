// Three hands for the race (chariot.js), to measure it with. Each looks at what a player sees and gives { lean, pull, cut }.
import { FEEL, part, LAP, place } from './chariot.js'
const clamp = (v, a = -1, b = 1) => Math.min(b, Math.max(a, v))
const F = FEEL
// Leans towards a line across the track, against the swing he feels.
const towards = (q, want, k = 1.5) => clamp(((want - q.d) * k - Math.max(0, (q.out || 0) - F.own)) / F.across)
function roundThem(r, q, want) {
  for (const o of r.teams) if (o !== q && o.state !== 'out' && o.s - q.s > 1 && o.s - q.s < 18 && Math.abs(o.d - q.d) < F.wide + 0.3 && o.v < q.v + 1.5) want = o.d - F.touch > F.wide + 1.4 ? o.d - F.wide - 0.7 : o.d + F.wide + 0.7
  for (const w of r.wrecks) if (!w.gone && w.s > q.s && w.s - q.s < 40 && Math.abs(w.d - q.d) < 3.4) want = w.d > 12 ? w.d - 4 : w.d + 4
  return want
}
// Knows the game. spare: how near he goes to a post on purpose; hand: metres he is off by.
// Dragged: rolls to where nothing lies next.
export function rolls(q, sees = 19) {
  const him = q.s - 4.9, next = q.trail.filter((o) => !o.hit && o.s > him && o.s < him + sees), free = [0, -1.3, 1.3, -2.2, 2.2].filter((v) => next.every((o) => Math.abs(o.d - F.line - v) > 1.15)), want = free[0] ?? 0
  return clamp((want - q.roll) * 1.4 - (part(q.s).arc ? 0.4 : 0))
}
export function good(roll, { spare = 0.4, hand = 0.16, into = 11.6 } = {}) {
  let turn = -1, aim = 0
  const seen = []
  return (r, q) => {
    if (q.state === 'drag') return { lean: rolls(q), pull: 0 }
    const p = part(q.s), left = r.end - q.s
    if (turn !== q.turn) (turn = q.turn), (aim = F.touch + spare + (roll() + roll() + roll() - 1.5) * 2 * hand)
    let pull = 0, want = aim
    if (p.arc) pull = p.u > 0.58 ? 1 : q.v > into ? -1 : -0.6
    else {
      const need = (q.v * q.v - into * into) / (2 * F.brake * 0.85) + 5
      if (p.to > 55) want = roundThem(r, q, 9)
      const budget = left < LAP ? 0.02 : 0.55 * (left / r.end) + 0.12
      pull = left > p.to && p.to < need ? -1 : q.breath > budget && !q.blown ? 1 : 0
      if (left < 170 && !q.blown) pull = 1
    }
    seen.push({ lean: towards(q, want), pull })
    if (seen.length > 7) seen.shift() // his own reaction: about a tenth of a second
    return seen[0]
  }
}
export const careful = (roll) => good(roll, { spare: 1.9, hand: 0.25, into: 11.6 })
// Two hours into his life with a phone: gives them their heads whenever they'll go, slows late or not at all, over-corrects.
export function bad(roll) {
  let out = { lean: 0, pull: 0 }, next = 0, brakes = 0, turn = -1
  return (r, q) => {
    if (r.t < next) return out
    next = r.t + 0.28 + roll() * 0.3
    const p = part(q.s)
    if (turn !== q.turn) (turn = q.turn), (brakes = roll() < 0.6 ? 4 + roll() * 14 : -1) // (sometimes he forgets)
    if (q.state === 'drag') return (out = { lean: 0, pull: 0, cut: roll() < 0.01 })
    const want = p.arc ? 8.6 : 11, off = want - q.d + (roll() - 0.5) * 3
    out = { lean: Math.abs(off) < 1.3 ? 0 : clamp(off * 0.45), pull: p.arc || p.to < brakes ? (brakes < 0 ? 0 : -0.8) : q.blown ? 0 : roll() < 0.6 ? 1 : 0 }
    return out
  }
}
// One thumb on glass: eight directions or so, moved only now and then, a quarter of a second behind what it sees, never quite still.
export function thumb(roll, { spare = 0.75, into = 11.8 } = {}) {
  const seen = []
  let at = { lean: 0, pull: 0 }, goal = { lean: 0, pull: 0 }, next = 0, aim = F.touch + spare, turn = -1
  return (r, q) => {
    seen.push({ d: q.d, v: q.v, out: q.out || 0, p: part(q.s), breath: q.breath, blown: q.blown, near: roundThem(r, q, 9.5), left: r.end - q.s })
    if (seen.length > 13) seen.shift()
    const e = seen[0]
    if (q.state === 'drag') { const to = rolls(q, 14); at = { lean: at.lean + clamp(Math.round(to * 3) / 3 - at.lean, -0.14, 0.14), pull: 0 }; return { ...at } }
    if (turn !== q.turn) (turn = q.turn), (aim = F.touch + spare + (roll() + roll() - 1) * 0.55)
    if (r.t >= next) {
      next = r.t + 0.1 + roll() * 0.09
      const want = e.p.arc || e.p.to < 60 ? aim : e.near
      const lean = clamp(((want - e.d) * 1.25 - Math.max(0, e.out - F.own)) / F.across)
      const need = (e.v * e.v - into * into) / (2 * F.brake * 0.8) + 9
      const pull = e.p.arc ? (e.p.u > 0.55 ? 1 : -0.85) : e.left > e.p.to && e.p.to < need ? -1 : (e.breath > 0.1 + 0.5 * (e.left / r.end) || e.left < 190) && !e.blown ? 1 : 0
      goal = { lean: Math.round(clamp(lean + (roll() - 0.5) * 0.16) * 5) / 5, pull }
    }
    // (the thumb takes about a tenth of a second to get there)
    at = { lean: at.lean + clamp(goal.lean - at.lean, -0.16, 0.16), pull: at.pull + clamp(goal.pull - at.pull, -0.17, 0.17) }
    return { ...at }
  }
}
// Leans on the post whatever happens; once he is down he holds on, and cuts himself loose late.
export const reckless = () => (r, q) => ({ lean: q.state === 'drag' ? rolls(q) : part(q.s).arc || part(q.s).to < 30 ? -1 : 0, pull: part(q.s).arc ? -1 : part(q.s).to < 14 ? -1 : 0.6, cut: (q.spares || 0) > 0 && q.state === 'drag' && r.t - q.fell.t > 7 })
export const still = () => () => ({ lean: 0, pull: 0 }) // never touches the glass
