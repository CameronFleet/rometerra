// M1: vows (spec §8.3). A vow is a contract, made before a fight at a shrine with
// an offering, and it protects only while its obligation is kept. Break it and the
// protection lapses, Favour with that god drops, and amends are owed at a temple.
// Pure: no DOM. Bosses use beginFight / fight.event / endFight and vowModifiers.
import { city } from '../map/extent.js'
import { put } from '../map/places-2.js'
import { at } from '../city/city-turn.js'
import { arena as cacusArena } from '../arena/boss-data.js'
import { arena as pits } from '../arena/lemures-data.js'
import { level } from '../player/xp.js'
import { pay, money } from '../game/game.js'
import { skillOpen, isOpen } from '../buildings/gates.js'
import { TUNE } from '../player/tuning.js'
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
  const w = vows[id],
    d = cost(s, id)
  if (offering === 'coin') {
    if (money(s) < d * 16) return false
    pay(s, -d * 16)
  } else {
    if (!offerings.includes(offering) || !(s.bag[offering] > 0)) return false
    if (!--s.bag[offering]) delete s.bag[offering]
  }
  s.vows.active = id
  ;(s.pietas ??= {}).god = id // M2: the daily offering's Favour goes to the god of the last vow
  return w.name + ' made · ' + (offering === 'coin' ? d + ' d' : offering)
}
// M2: the offering's price in denarii. High Favour (TUNE.vows.favourCut) takes one off.
export const cost = (s, id) => Math.max(1, (vows[id]?.cost || 1) - (favour(s, id) >= TUNE.vows.favourCut ? 1 : 0))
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
  // M2: a lamp knocked out with a grace (e.grace s) can be relit at the arena shrine in time;
  // without one (the Lemures adapter) it breaks at once.
  vesta: (e, m) => {
    if (e.type === 'lamp-out') {
      if (!(e.grace > 0)) return true
      if (m.outAt == null) Object.assign(m, { outAt: e.t, grace: e.grace })
    } else if (e.type === 'relight') m.outAt = null
    return e.type === 'tick' && m.outAt != null && e.t - m.outAt > m.grace
  },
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
  // M2: while Vesta's lamp is out the vow gives nothing (it is not lapsed yet: relight it).
  if (!w || (ctx.fight && ctx.fight.mem?.outAt != null)) return { id: w ? id : null, damage, accuracy: 1 }
  for (const [kind, m] of Object.entries(w.protect)) damage[kind] = m
  return { id, damage, accuracy: w.accuracy || 1 }
}

// ---- M2 (W3): vows complete. Arena shrines, learning, mid-fight changes, and a watcher each
// fight type (field rivals, street brawls, Cacus, the Lemures adapter) feeds with what happens.

// Arena shrines (spec §8.3): stand at one for TUNE.vows.stand seconds to make or change a vow.
// `local` is the Lemures arena-local spot (lemures-view.js draws its own altar there).
export const arenaShrines = [
  { id: 'cacus', name: 'Altar at the fire pit', sub: 'Arena shrine · Cacus', x: cacusArena.x + 8, z: cacusArena.z - 7, fight: 'cacus' },
  { id: 'pits', name: 'Shrine at the pits', sub: 'Arena shrine · the Lemures', x: pits.x - 8, z: pits.z - 8, local: { x: -7.5, z: -7.5 }, fight: 'lemures' },
  { id: 'curtius', name: 'Altar by the Lacus Curtius', sub: 'Field shrine · Forum rivals', ...at(1, 14), fight: 'field' },
]
// Where each vow is learned (W1/PM): Mars in The Muster Line at the Ara Martis, Apollo in Mola
// Salsa at the temple of Apollo Medicus, Vesta in the Hearth quests. A quest grants the unlock
// key (gates.js unlock) and the teacher then teaches it, or W7 calls learn(s, id) directly.
export const teachers = [
  { id: 'ara-martis', vow: 'mars', name: 'Ara Martis', sub: 'Campus Martius · the Vow to Mars', x: -224, z: -176, unlock: 'vow-mars', note: 'Learned in The Muster Line' },
  { id: 'apollo-medicus', vow: 'apollo', name: 'Temple of Apollo Medicus', sub: 'Campus Martius · the Vow to Apollo', x: -214, z: 2, unlock: 'vow-apollo', note: 'Learned in Mola Salsa' },
  { id: 'aedes-vestae', vow: 'vesta', name: 'Aedes Vestae', sub: 'Forum · the Vow to Vesta', x: 46, z: 40, unlock: 'vow-vesta', note: 'Learned in the Hearth quests' },
].map(put('teacher:'))
// Why this teacher can't teach yet ('' when it can; 'known' when already learned).
export function teachBlocked(s, t) {
  const w = vows[t.vow]
  if (!skillOpen(s, 'Pietas')) return 'Learn Pietas first'
  if (v(s).known.includes(t.vow)) return 'known'
  if (t.unlock && !isOpen(s, t.unlock)) return t.note || 'Not yet'
  if (level(s.xp.Pietas || 0) < w.level) return 'Pietas ' + w.level
  return ''
}
export function teach(s, t) {
  const why = teachBlocked(s, t)
  if (why) return why === 'known' ? vows[t.vow].name + ' · already learned' : false
  learn(s, t.vow)
  return vows[t.vow].name + ' learned · ' + vows[t.vow].obligation
}
// Make a new vow in the middle of a fight, at an arena shrine. The old one (kept or not) is
// replaced; a vow broken this fight still owes amends, so pick another god.
export function change(s, fight, id, offering = 'coin', t = 0) {
  const r = make(s, id, offering)
  if (!r) return false
  if (fight) Object.assign(fight, { id, lapsed: false, mem: { start: t } })
  return r
}
// The gods with any Favour, for the Journal.
export const gods = (s) => Object.keys(vows).filter((id) => v(s).known.includes(id) || favour(s, id))

// Hooks the views fill: hooks.shrine(on, ctx) is called by fights with their own scene (the
// Lemures) when Lucius has stood at their arena shrine long enough (skills-view.js shows the vows).
export const hooks = {}
let live = null
// The watcher of the fight in progress (for the HUD), or null.
export const current = () => (live && !live.over ? live : null)
// A fight's vow watcher. ctx: { now, ring (metres) and centre (Mars), weapon (Carna),
// random, onBreak(id) }. Every method takes the time t in seconds.
export function watch(s, { now = 0, ring = 0, centre = null, weapon = null, random = Math.random, onBreak = () => {} } = {}) {
  const fight = beginFight(s, now)
  let heroLast = true // Jupiter: the hero must strike first in each exchange
  const w = {
    fight,
    over: false,
    get id() {
      return fight.id
    },
    get lapsed() {
      return fight.lapsed
    },
    get lampOut() {
      return fight.id === 'vesta' && !fight.lapsed && fight.mem.outAt != null
    },
    state() {
      return !fight.id ? 'none' : fight.lapsed ? 'broken' : this.lampOut ? 'lamp-out' : 'kept'
    },
    event(ev) {
      if (Number.isFinite(ev.t)) w.t = ev.t // the fight's own clock (a brawl counts turns)
      const was = fight.lapsed,
        id = fight.id
      const r = fight.event(ev)
      if (r === 'broken' && !was) onBreak(id, ev.type)
      return r
    },
    mods: () => vowModifiers(s, { fight }),
    // Damage the hero takes, by kind ('close', 'reach', 'missile', 'fire', 'drain', ...).
    hurt(dmg, kind = 'close') {
      if (!(dmg > 0)) return 0
      const m = vowModifiers(s, { fight }).damage[kind] ?? 1
      return m >= 1 ? dmg : Math.floor(dmg * m + random())
    },
    heroStrike(t, { missile = false, landed = false } = {}) {
      heroLast = true
      if (missile && landed) w.event({ type: 'missile-hit', t })
    },
    foeStrike(t) {
      const first = heroLast
      heroLast = false
      return w.event({ type: 'exchange', first, t })
    },
    move(t, pos) {
      if (ring && centre && pos && Math.hypot(pos.x - centre.x, pos.z - centre.z) > ring) w.event({ type: 'retreat', t })
    },
    weapon(t, id) {
      if (weapon === null) weapon = id
      else if (id !== weapon) {
        weapon = id
        w.event({ type: 'swap', t })
      }
    },
    // A fire attack landed. Under the Vow to Vesta it may knock the lamp out.
    fire(t) {
      if (fight.id !== 'vesta' || fight.lapsed || fight.mem.outAt != null || random() >= TUNE.vows.lampKnock) return false
      w.event({ type: 'lamp-out', grace: TUNE.vows.lampGrace, t })
      return true
    },
    relight(t) {
      if (!this.lampOut) return false
      w.event({ type: 'relight', t })
      return true
    },
    tick(t) {
      return w.event({ type: 'tick', t })
    },
    // At an arena shrine: a new vow for the rest of the fight.
    change(id, t, offering = 'coin') {
      const r = change(s, fight, id, offering, t)
      if (r) heroLast = true
      return r
    },
    end(won = true) {
      w.over = true
      if (live === w) live = null
      return won ? endFight(s, fight) : fight.lapsed ? 'broken' : 'none'
    },
  }
  live = w
  return w
}
