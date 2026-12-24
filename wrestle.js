// Wrestling at the baths. Pure rules, no DOM (wrestle-view.js draws it). The bout's own order of things, with no weapon in it:
// he shows what he is about to do, Lucius gets out of its way, and a man who has missed is off his balance.
//   - Balance, 0 to 100, for both. Nobody has any health to lose here. At nothing, he can be thrown; a throw is a fall; three falls win.
//   - One thumb, two sides. He reaches from the left or the right: tap the other side to slip it (the later, the better).
//   - While they circle, one of his arms is low: tap that side to take hold of him. At the arm that is up, he shoves back.
//   - At nothing: "Throw!", a tap anywhere, soon. And when Lucius is at nothing, one tap in time may save him, once in each fall.
export const RULES = {
  falls: 3, secs: 110,
  reach: [0.98, 0.62], sharp: 0.24, // his reach, first to last; the last part of it, when a slip is worth most
  circle: [0.8, 1.5], swap: 0.7, // between his tries; how long one arm stays low
  grip: 14, shove: 22, slip: 11, slipSharp: 22, caught: 34, wrong: 40, // what each costs the other man, or Lucius
  back: 4, // balance found again, each second
  throwIn: 1.2, saveIn: 0.85, saved: 30, missed: 34, down: 2.4, rest: 0.7,
}
export const GRADES = [
  { quick: 1.12, feint: 0, firm: 1 },
  { quick: 1, feint: 0.12, firm: 1.08 },
  { quick: 0.92, feint: 0.2, firm: 1.16 },
  { quick: 0.85, feint: 0.28, firm: 1.24 },
]
export const gradeOf = (won) => (won < 1 ? 0 : won < 3 ? 1 : won < 6 ? 2 : 3)
export function createWrestle({ grade = 0, random = Math.random } = {}) {
  const g = { t: 0, random, grade: GRADES[grade], falls: [0, 0], bal: [100, 100], state: 'circle', at: 0, till: 1.8, low: 1, swapAt: 0.9, side: 0, saves: 1, over: null, ev: [], tries: 0, tapped: -9 }
  g.low = random() < 0.5 ? 1 : 2
  return g
}
const say = (g, e) => g.ev.push(e)
const turn = (g, state, secs, more) => Object.assign(g, { state, at: g.t, till: g.t + secs }, more)
const circle = (g, k = 1) => { const [a, b] = RULES.circle; turn(g, 'circle', (a + (b - a) * g.random()) * k * g.grade.quick, { swapAt: g.t + RULES.swap * g.grade.quick }) }
function hurt(g, who, n) {
  g.bal[who] = Math.max(0, g.bal[who] - (who ? n / g.grade.firm : n))
  if (g.bal[who] > 0) return false
  if (who) turn(g, 'throw', RULES.throwIn * g.grade.quick), say(g, { type: 'open' })
  else if (g.saves > 0) g.saves--, turn(g, 'save', RULES.saveIn), say(g, { type: 'save?' })
  else fall(g, 0)
  return true
}
function fall(g, who) { // who: the one on his back
  g.falls[1 - who]++
  turn(g, 'down', RULES.down, { side: who })
  say(g, { type: 'fall', who, falls: g.falls.slice() })
}
function finish(g) {
  const [a, b] = g.falls
  g.over = a > b ? 'won' : a === b ? 'level' : 'lost'
  g.state = 'over'
  say(g, { type: 'over', result: g.over, falls: g.falls.slice() })
}
// His tap: 1 the left, 2 the right. Returns what came of it, or '' when there was nothing to do.
export function tap(g, side) {
  if (g.over || (side !== 1 && side !== 2) || g.t - g.tapped < 0.22) return ''
  g.tapped = g.t
  const left = g.till - g.t
  if (g.state === 'throw') return fall(g, 1), 'throw'
  if (g.state === 'save') { if (left > RULES.saveIn - 0.12) return ''; g.bal[0] = RULES.saved; circle(g, 1.2); say(g, { type: 'saved' }); return 'saved' }
  if (g.state === 'reach') {
    if (side === g.side) { say(g, { type: 'wrong', side }); hurt(g, 0, RULES.wrong) || circle(g, 1.2); return 'wrong' }
    const sharp = left <= RULES.sharp
    say(g, { type: 'slip', side, sharp })
    hurt(g, 1, sharp ? RULES.slipSharp : RULES.slip) || circle(g)
    return sharp ? 'sharp' : 'slip'
  }
  if (g.state === 'circle') {
    if (g.t - g.at < 0.3) return ''
    if (side === g.low) { say(g, { type: 'grip', side }); hurt(g, 1, RULES.grip) || circle(g, 1.15); return 'grip' }
    say(g, { type: 'shove', side }); hurt(g, 0, RULES.shove) || circle(g, 0.9)
    return 'shove'
  }
  return ''
}
export function tick(g, dt) {
  const step = Math.min(dt, 0.1)
  if (!g.over) {
    g.t += step
    if (g.state === 'circle') {
      for (const i of [0, 1]) g.bal[i] = Math.min(100, g.bal[i] + RULES.back * step)
      if (g.t >= g.swapAt) (g.low = 3 - g.low), (g.swapAt = g.t + RULES.swap * g.grade.quick * (0.75 + 0.6 * g.random()))
    }
    if (g.t >= g.till) {
      if (g.state === 'circle') {
        const [a, b] = RULES.reach, k = Math.min(1, g.tries++ / 16), secs = (a + (b - a) * k) * g.grade.quick
        // A feint: the other arm first, and early enough to be seen for what it is.
        turn(g, 'reach', secs, { side: g.random() < 0.5 ? 1 : 2, feint: g.random() < g.grade.feint })
        if (g.feint) (g.swapTo = g.t + secs * 0.3), (g.side = 3 - g.side)
        say(g, { type: 'reach', side: g.side, secs })
      } else if (g.state === 'reach') say(g, { type: 'caught', side: g.side }), hurt(g, 0, RULES.caught) || circle(g, 1.1)
      else if (g.state === 'throw') (g.bal[1] = RULES.missed), say(g, { type: 'away' }), circle(g)
      else if (g.state === 'save') fall(g, 0)
      else if (g.state === 'down') {
        if (Math.max(...g.falls) >= RULES.falls || g.t >= RULES.secs) finish(g)
        else { g.bal = [100, 100]; g.saves = 1; circle(g, 1.4); say(g, { type: 'again' }) }
      }
    } else if (g.state === 'reach' && g.feint && g.t >= g.swapTo) (g.feint = false), (g.side = 3 - g.side), say(g, { type: 'feint', side: g.side })
    if (!g.over && g.t >= RULES.secs && g.state !== 'down') finish(g)
  }
  const out = g.ev
  g.ev = []
  return out
}
