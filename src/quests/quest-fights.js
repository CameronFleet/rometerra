// M2 (W7): story fights inside quests (Cameron: "more combat in quests"). Bassus and his two
// friends among the tombs of the Appian Way (1.4), the Red crew at the litters (1.5). The same
// rules as the crew fight on the Saturn steps (ink-view.js brawl*), with a line of foes one
// after another, eating, and the vow watcher (vows.js watch: protection, Jupiter's first
// strike, Mars's no retreat). Pure: no DOM, no clock; ink2-view.js draws it.
//
// Phone rule: no timing is needed to win. Striking into a wind-up only lets his blow land;
// ducking it gives a sure counter, a bonus for those who want it. Foes are sized so that a
// player at the quest's gate wins by striking and eating (tests/m2-wiring.test.js).
import { strike } from '../arena/brawl.js'

export const PACE = { wind: 1.5, gap: [1.4, 2.2], cool: 0.4 }
export const FOES = {
  bassus: { accuracy: 14, defence: 12, hit: 4, block: 0, max: 18 },
  big: { accuracy: 12, defence: 10, hit: 5, block: 0, max: 20 },
  quiet: { accuracy: 16, defence: 13, hit: 3, block: 0, max: 14 },
  tough: { accuracy: 14, defence: 12, hit: 4, block: 0, max: 18 },
  brother: { accuracy: 13, defence: 11, hit: 4, block: 0, max: 15 },
}
// The fights the quests name (step.data.fight).
export const FIGHTS = {
  ambush: { foes: ['bassus', 'big', 'quiet'], xpPer: 2, oratory: 0 },
  crew: { foes: ['tough', 'brother'], xpPer: 2, oratory: 10 }, // talk them down if gang = oratory and Oratory 10
}
const gap = (b) => PACE.gap[0] + b.rand() * (PACE.gap[1] - PACE.gap[0])
// hero: brawl.js fighter(s). foes: ids of FOES (or stat blocks). w: an optional vows.js watcher.
export function createFight(hero, foes, { rand = Math.random, w = null } = {}) {
  const list = foes.map((f) => (typeof f === 'string' ? { id: f, ...FOES[f] } : f))
  return { hero, foes: list, k: 0, rand, w, t: 0, mine: hero.max, his: list[0].max, phase: 'open', next: 1.6, wind: 0, cool: 0, counter: false, status: 'play', log: 'idle', dealt: 0, taken: 0, total: 0, ate: 0 }
}
export const foe = (b) => b.foes[b.k]
function land(b, log) {
  const blocked = b.hero.block && b.rand() * 100 < b.hero.block
  let d = blocked ? 0 : 1 + Math.floor(b.rand() * foe(b).hit)
  b.w?.foeStrike(b.t)
  if (d && b.w) d = b.w.hurt(d, 'close')
  b.taken = d
  b.mine = Math.max(0, b.mine - d)
  b.log = blocked ? 'block' : log
  b.phase = 'open'
  b.next = gap(b)
  if (!b.mine) end(b, 'lost')
}
function end(b, status) {
  b.status = status
  b.result = b.w ? b.w.end(status === 'won') : 'none'
}
export function fightTick(b, dt) {
  if (b.status !== 'play') return b
  b.t += dt
  b.cool = Math.max(0, b.cool - dt)
  b.w?.tick(b.t)
  if (b.phase === 'open' && (b.next -= dt) <= 0) {
    b.phase = 'windup'
    b.wind = PACE.wind
    b.log = 'windup'
  } else if (b.phase === 'windup' && (b.wind -= dt) <= 0) land(b, 'hurt')
  return b
}
// kind: 'strike' | 'duck' | 'flee'
export function fightInput(b, kind) {
  if (b.status !== 'play') return b
  if (kind === 'flee') {
    b.w?.event({ type: 'retreat', t: b.t }) // Mars: a step back breaks the vow
    end(b, 'lost')
    b.log = 'fled'
    return b
  }
  if (kind === 'duck') {
    if (b.phase !== 'windup') return b
    b.phase = 'open'
    b.next = gap(b)
    b.counter = true
    b.log = 'ducked'
    return b
  }
  if (kind !== 'strike' || b.cool > 0) return b
  b.cool = PACE.cool
  if (b.phase === 'windup') {
    land(b, 'early')
    return b
  }
  const f = foe(b)
  const acc = b.w ? b.w.mods().accuracy : 1
  let d = strike({ ...b.hero, accuracy: Math.round(b.hero.accuracy * acc) }, f, b.rand)
  b.w?.heroStrike(b.t, { landed: d > 0 })
  if (b.counter) d = Math.max(d, Math.ceil(b.hero.hit * 0.75)) + 2
  b.log = b.counter ? 'counter' : d ? 'strike' : 'miss'
  b.counter = false
  b.dealt = d
  b.total += d
  b.his = Math.max(0, b.his - d)
  if (!b.his) {
    if (b.k < b.foes.length - 1) {
      b.k++
      b.his = foe(b).max
      b.phase = 'open'
      b.next = gap(b) + 0.6
      b.log = 'down'
    } else end(b, 'won')
  }
  return b
}
// Eat in the fight: heal (HP from game.js healing) up to the hero's max. Returns the HP gained.
export function fightEat(b, heal) {
  if (b.status !== 'play' || !(heal > 0) || b.mine >= b.hero.max) return 0
  const was = b.mine
  b.mine = Math.min(b.hero.max, b.mine + heal)
  b.ate++
  b.log = 'ate'
  b.phase = 'open'
  b.next = Math.max(b.next, 1)
  return b.mine - was
}
// The best food in the bag for a quest fight (most healing first), or null.
export function bestFood(bag, healing) {
  return Object.keys(bag || {})
    .filter((k) => bag[k] > 0 && healing[k] > 0)
    .sort((a, b) => healing[b] - healing[a])[0] || null
}
// Brawling XP the fight pays: xpPer for each point of damage dealt (W1: 2, as the Lemures).
export const fightXp = (b, id) => Math.round(b.total * (FIGHTS[id]?.xpPer || 2))
