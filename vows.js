// M1: vows (spec §8.3). A vow is a contract, made before a fight at a shrine with
// an offering, and it protects only while its obligation is kept. Break it and the
// protection lapses, Favour with that god drops, and amends are owed at a temple.
// Pure: no DOM. Bosses use beginFight / fight.event / endFight and vowModifiers.
import { level } from './xp.js'
import { pay, money } from './game.js'
import { skillOpen } from './gates.js'
// protect: damage-taken multipliers by kind; accuracy: multiplier on the player's hits.
export const vows = {
  mars: { name: 'Vow to Mars', level: 10, cost: 2, protect: { close: 0.6, reach: 0.6 }, obligation: 'Never step back out of the fighting ring', counters: 'Melee bosses, gladiators' },
  apollo: { name: 'Vow to Apollo', level: 15, cost: 2, protect: { missile: 0.6 }, obligation: 'Land a missile hit at least every 20 s', counters: 'Slingers, archers, Strix' },
  vesta: { name: 'Vow to Vesta', level: 25, cost: 3, protect: { fire: 0.5 }, obligation: 'Keep your lamp lit', counters: 'Cacus, the Fire' },
  carna: { name: 'Vow to Carna', level: 25, cost: 3, protect: { night: 0.5, drain: 0.5 }, obligation: 'Keep the hawthorn token in your hand (no weapon swaps)', counters: 'Strix, Lemures' },
  junoSospita: { name: 'Vow to Juno Sospita', level: 35, cost: 4, protect: { venom: 0.5 }, obligation: 'Leave an offering at each niche you pass', counters: 'Serpent of Lanuvium' },
  neptune: { name: 'Vow to Neptune', level: 30, cost: 4, protect: { flood: 0.5, slow: 0 }, obligation: 'Never stand on dry ground for more than 10 s', counters: 'Cloaca raid, the Flood' },
  disPater: { name: 'Vow to Dis Pater', level: 45, cost: 6, protect: { fear: 0.6 }, obligation: 'Speak to no one until the shade phase ends', counters: 'Cumae raid, Tuchulcha' },
  jupiter: { name: 'Vow to Jupiter (minor)', level: 5, cost: 1, protect: {}, accuracy: 1.05, obligation: 'Strike first in each exchange', counters: 'Everything' },
}
// Level requirements are data. Jupiter is 5 (M0 model, so the slice player can use it;
// the spec said 12).
export function setVowLevel(id, lv) {
  if (vows[id] && Number.isInteger(lv) && lv >= 1) vows[id].level = lv
}
// Offerings accepted from the bag instead of coin (one each).
export const offerings = ['libum', 'beans', 'lamp', 'wine', 'oil', 'rattle']
const v = (s) => (s.vows ??= { known: [] })
export const favour = (s, id) => s.vows?.favour?.[id] || 0
const bump = (s, id, n) => {
  const f = (v(s).favour ??= {})
  f[id] = Math.max(-100, Math.min(100, (f[id] || 0) + n))
}
export function learn(s, id) {
  if (!vows[id] || v(s).known.includes(id)) return false
  s.vows.known.push(id)
  return true
}
// Why a vow can't be made now ('' when it can).
export function blocked(s, id) {
  const w = vows[id]
  if (!w) return 'Unknown vow'
  if (!skillOpen(s, 'Pietas')) return 'Learn Pietas first'
  if (!v(s).known.includes(id)) return 'Not yet learned'
  if (level(s.xp.Pietas || 0) < w.level) return 'Pietas ' + w.level
  if (s.vows.owed?.includes(id)) return 'Make amends at a temple first'
  return ''
}
// Make a vow before a fight. offering: 'coin' (pays the cost in denarii) or a bag item.
export function make(s, id, offering = 'coin') {
  if (blocked(s, id)) return false
  const w = vows[id]
  if (offering === 'coin') {
    if (money(s) < w.cost * 16) return false
    pay(s, -w.cost * 16)
  } else {
    if (!offerings.includes(offering) || !(s.bag[offering] > 0)) return false
    if (!--s.bag[offering]) delete s.bag[offering]
  }
  s.vows.active = id
  return w.name + ' made · ' + (offering === 'coin' ? w.cost + ' d' : offering)
}
// Amends at a temple: one more offering's worth of denarii; Favour partly restored.
export function amends(s, id) {
  if (!s.vows?.owed?.includes(id) || money(s) < vows[id].cost * 16) return false
  pay(s, -vows[id].cost * 16)
  s.vows.owed = s.vows.owed.filter((x) => x !== id)
  if (!s.vows.owed.length) delete s.vows.owed
  bump(s, id, 5)
  return 'Amends made to ' + vows[id].name.replace('Vow to ', '')
}
// Obligation rules. Each returns true when the event breaks the vow.
const rules = {
  mars: (e) => e.type === 'retreat',
  apollo: (e, m) => {
    if (e.type === 'missile-hit') m.last = e.t
    return e.type === 'tick' && e.t - (m.last ?? m.start) > 20
  },
  vesta: (e) => e.type === 'lamp-out',
  carna: (e) => e.type === 'swap',
  junoSospita: (e) => e.type === 'niche-pass' && !e.offered,
  neptune: (e) => e.type === 'tick' && (e.dry || 0) > 10,
  disPater: (e) => (e.type === 'chat' || e.type === 'signal') && e.phase === 'shade',
  jupiter: (e) => e.type === 'exchange' && e.first === false,
}
// Start watching the active vow for one fight. fight.event(ev) → 'kept' | 'broken' | 'none'.
// Events: { type: 'tick'|'retreat'|'missile-hit'|'lamp-out'|'swap'|'niche-pass'|'chat'|'signal'|'exchange', t, ... }.
export function beginFight(s, t = 0) {
  const id = s.vows?.active || null
  const fight = { id, lapsed: false, mem: { start: t } }
  fight.event = (ev) => {
    if (!fight.id) return 'none'
    if (fight.lapsed) return 'broken'
    if (rules[fight.id](ev, fight.mem)) {
      fight.lapsed = true
      bump(s, fight.id, -10)
      v(s).owed = [...new Set([...(s.vows.owed || []), fight.id])]
      delete s.vows.active
      return 'broken'
    }
    return 'kept'
  }
  return fight
}
// After the fight: a kept vow is fulfilled (+2 Favour) and used up.
export function endFight(s, fight) {
  if (fight?.id && !fight.lapsed) {
    bump(s, fight.id, 2)
    if (s.vows?.active === fight.id) delete s.vows.active
    return 'kept'
  }
  return fight?.lapsed ? 'broken' : 'none'
}
// Multipliers for a boss: damage taken by kind, and the player's accuracy.
// ctx.fight (optional): a lapsed vow gives nothing.
export function vowModifiers(s, ctx = {}) {
  const id = ctx.fight ? (ctx.fight.lapsed ? null : ctx.fight.id) : s.vows?.active
  const w = id && vows[id]
  const damage = { close: 1, reach: 1, missile: 1, fire: 1, night: 1, drain: 1, venom: 1, flood: 1, fear: 1, slow: 1 }
  if (!w) return { id: null, damage, accuracy: 1 }
  for (const [k, m] of Object.entries(w.protect)) damage[k] = m
  return { id, damage, accuracy: w.accuracy || 1 }
}
