import { city } from '../map/extent.js'
import { seeded, inShape } from './foes.js'
export const arena = { type: 'boss', name: 'Cacus · Aventine fire pit', x: city(-191), z: city(308) }
export function bounty(seed) {
  const roll = seeded(seed)()
  return { gold: 12, item: roll < 0.025 ? 'fulmen' : roll < 0.125 ? 'clinker' : null }
}

// Cacus's numbers, shared with the multiplayer server: `node tools/export-boss.js > .../rome-mp/cacus.json`
// (tests/boss.test.js checks the server copy matches). One citizen can wake him alone; a second offering wakes
// him at once. Health is set by the citizens actually fighting him: a solo fighter with decent kit (Brawling ~15,
// gladius, mail) who dodges well needs about two minutes; each extra fighter adds `hp[1]`.
export const cacus = {
  hp: [340, 110], // solo, then per extra fighter (up to 8)
  def: 16,
  level: 35,
  kindleMs: 8000, // one offering: he wakes after this; a second offering wakes him at once
  offerMs: 20000, // a lone offering lapses if he hasn't woken by then
  coolMs: 120000, // the altar after he falls (or after a server start)
  everyMs: 1800000, // online, he also rises on his own every 30 minutes
  rest: [0, 2000, 1300, 1000], // pause after each attack, by phase
  // Phase 1 cycles the first 3 moves, phase 2 the first 4 (starting at Split earth), phase 3 all 5 (starting at
  // Vulcan's brand). `at: 'you'` lands where his target stands; `aim` turns it towards the target.
  moves: [
    { sh: 'cone', aim: true, w: 1.5, r: 14, ms: 2400, n: 'Furnace breath', dmg: [4, 6] },
    { sh: 'ring', r2: 3, r: 11, ms: 2500, n: 'Cinder crown', dmg: [4, 7] },
    { sh: 'circle', r: 5, ms: 2300, n: 'Hammer fall', dmg: [5, 7] },
    { sh: 'line', aim: true, w: 4, r: 16, ms: 2200, n: 'Split earth', dmg: [5, 8] },
    { sh: 'circle', at: 'you', r: 4, ms: 2300, n: 'Vulcan’s brand', dmg: [6, 9] },
  ],
}
// M2 (W3): the kind of damage each move does, for the vows (kept out of `cacus`, which the
// server's copy must match exactly). Fire for Vesta, close work for Mars.
export const moveKinds = { 'Furnace breath': 'fire', 'Cinder crown': 'fire', 'Hammer fall': 'close', 'Split earth': 'close', 'Vulcan’s brand': 'fire' }
export const vitality = (count) => cacus.hp[0] + cacus.hp[1] * Math.max(0, Math.min(8, count) - 1)
export const phaseOf = (hp, max) => (hp * 4 <= max ? 3 : hp * 5 <= max * 3 ? 2 : 1)
// One cast, in the server's telegraph shape (angles positive from south towards east, as inShape()).
export function castMove(move, target) {
  const { aim, at, ...t } = move
  const a = Math.round(Math.atan2(target.x - arena.x, target.z - arena.z) * 100) / 100
  return {
    ...t,
    ...(at === 'you' ? { x: Math.round(target.x), z: Math.round(target.z) } : { x: arena.x, z: arena.z }),
    ...(aim ? { a } : {}),
  }
}
// Which move is next. `state` = { cast, last } kept per fight.
export function nextMove(state, stage) {
  if (stage !== state.last) {
    state.cast = stage === 1 ? 0 : stage === 2 ? 3 : 4
    state.last = stage
  }
  return cacus.moves[state.cast++ % (stage + 2)]
}

// ---- Offline Cacus: the same altar, telegraphs, phases and loot, run in the browser when there's no server.
// It speaks the server's messages to boss.js (altar, fs, fi, tele, boom, fx, hp, down, kill, fsay, fgo) and takes
// its sends ({t:'act',a:'altar'}, fight, flee, eat). Pure logic (no DOM) so Node can test it.
// `strike(stats, {def}, random)` returns { dmg, kind } with kind an index into foes.js KINDS.
// scale (M2, optional): (tele, damage) -> damage the hero takes (the vow's protection).
export function localCacus({ where, strike, random = Math.random, now = () => Date.now(), scale = null }) {
  const handlers = new Map()
  const emit = (t, m) => handlers.get(t)?.forEach((fn) => fn({ t, ...m }))
  const ID = 1000
  const me = { id: 1 }
  let ritual = 0,
    offerAt = 0,
    foe = null,
    you = null,
    clock = 0,
    last = now(),
    tele = null,
    teleId = 0,
    near = false
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  function altar() {
    const t = now(),
      left = offerAt ? Math.max(0, offerAt + cacus.kindleMs - t) : 0
    emit('altar', { wait: 0, lock: Math.max(0, ritual - t), offers: offerAt ? 1 : 0, left, kindle: left, local: true })
  }
  const snapshot = () => emit('fs', { l: [[ID, foe.hp, foe.max, arena.x, arena.z, you?.fight ? me.id : 0, 4, cacus.level]] })
  const say = (m) => emit('fsay', { k: ID, m })
  function summon() {
    offerAt = 0
    const t = now()
    foe = { hp: vitality(1), max: vitality(1), phase: 1, next: t + 1500, moves: { cast: 0, last: 0 }, dmg: 0, idleAt: t }
    emit('fi', { id: ID, i: { name: 'Cacus', phase: 1 } })
    snapshot()
    say('Cacus rises on the Aventine. Who dares reclaim the herd?')
  }
  const hp = () => emit('hp', { hp: you.hp, max: you.max })
  function hurt(d) {
    if (!you || you.downUntil > now()) return
    you.hp = Math.max(0, you.hp - d)
    you.hurtAt = now()
    hp()
    if (!you.hp) {
      you.downUntil = now() + 6000
      you.fight = 0
      you.hp = you.max
      emit('down', { k: ID })
      hp()
    }
  }
  function end(slain) {
    emit('fgo', { l: [ID] })
    foe = tele = null
    ritual = slain ? now() + cacus.coolMs : 0
    if (you) you.fight = 0
    if (near) altar()
  }
  function send(m) {
    const p = where(),
      t = now()
    if (m.t === 'act' && m.a === 'altar') {
      if (foe || dist(p, arena) > 6 || t < ritual || offerAt || you?.downUntil > t) return true
      offerAt = t
      altar()
    } else if (m.t === 'fight' && foe && Array.isArray(m.s)) {
      // Clamped exactly like the server (foes.ts clampStats).
      const c = (v, lo, hi, d = lo) => (Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : d)
      const [acc, def, hit, speed, block, max] = [
        Math.round(c(m.s[0], 1, 160)),
        Math.round(c(m.s[1], 1, 160)),
        Math.round(c(m.s[2], 1, 40)),
        Math.round(c(m.s[3], 2, 6, 3)),
        Math.round(c(m.s[5], 0, 60, 0)),
        Math.round(c(m.s[6], 10, 260, 18)),
      ]
      const reach = c(m.s[4], 1.2, 7, 1.6)
      if (!you || you.max !== max) you = { hp: max, max, fight: 0, cool: 0, downUntil: 0, eatAt: 0, hurtAt: 0 }
      you.stats = { acc, def, hit, speed, reach, block }
      if (you.downUntil > t) return true
      you.fight = ID
      hp()
      snapshot()
    } else if (m.t === 'flee' && you) you.fight = 0
    else if (m.t === 'eat' && you && t - you.eatAt >= 1800 && you.hp < you.max) {
      you.eatAt = t
      you.hp = Math.min(you.max, you.hp + Math.max(0, Math.min(30, Math.round(Number(m.h) || 0))))
      you.cool = Math.max(you.cool, 2)
      hp()
    }
    return true
  }
  function tick() {
    const t = now(),
      dt = Math.min(500, Math.max(0, t - last))
    last = t
    const p = where(),
      d = dist(p, arena)
    if (d > 120) {
      // Walked away: an unfinished fight ends (he sinks back) and an offering lapses.
      if (foe) end(false)
      offerAt = 0
      near = false
      return
    }
    if (!near) {
      near = true
      altar()
    }
    if (you?.downUntil && you.downUntil <= t) {
      you.downUntil = 0
      hp()
    }
    if (!foe) {
      if (offerAt && (d > 6 || t > offerAt + cacus.offerMs)) {
        offerAt = 0
        altar()
      } else if (offerAt && t >= offerAt + cacus.kindleMs) summon()
      return
    }
    // Health comes back once out of harm's way for 8 s, as online.
    if (you && you.hp < you.max && t - you.hurtAt > 8000 && !you.downUntil) {
      you.hp = Math.min(you.max, you.hp + Math.ceil(you.max / 10))
      you.hurtAt = t - 7000
      hp()
    }
    let fighting = you?.fight === ID && !(you.downUntil > t) && d <= 16
    if (fighting) foe.idleAt = t
    else {
      if (t - foe.idleAt > 60000 && foe.hp < foe.max) {
        foe.hp = foe.max
        foe.dmg = 0
        foe.phase = 1
        emit('fi', { id: ID, i: { name: 'Cacus', phase: 1 } })
        snapshot()
      }
      if (t - foe.idleAt > 600000) {
        say('Cacus sinks back into his cave.')
        return end(false)
      }
    }
    if (tele && t >= tele.at) {
      const hit = tele.warned && !(you?.downUntil > t) && inShape(tele, p.x, p.z)
      emit('boom', { id: tele.id, hit: hit ? [me.id] : [] })
      if (hit) {
        const d = tele.dmg[0] + Math.floor(random() * (tele.dmg[1] - tele.dmg[0] + 1))
        hurt(scale ? scale(tele, d) : d)
      }
      tele = null
      if (you?.downUntil > t) fighting = false // knocked down by it: no new cast or blow this tick
    }
    if (fighting && !tele && t >= foe.next) {
      const move = castMove(nextMove(foe.moves, foe.phase), p)
      tele = { ...move, id: ++teleId, k: ID, at: t + move.ms, warned: d <= 30 }
      const { dmg, warned, at, ...shown } = tele
      emit('tele', shown)
      foe.next = t + move.ms + cacus.rest[foe.phase]
    }
    // Blows on the 600 ms round, rolled as the server does.
    clock += dt
    while (clock >= 600) {
      clock -= 600
      if (!you || !foe) break
      if (you.cool > 0) you.cool--
      if (!fighting || you.cool > 0 || d > you.stats.reach + 0.6) continue
      const r = strike(you.stats, { def: cacus.def }, random)
      you.cool = you.stats.speed
      const dmg = Math.min(foe.hp, r.dmg)
      foe.hp -= dmg
      foe.dmg += dmg
      emit('fx', { l: [[ID, me.id, 0, dmg, r.kind]] })
      const stage = phaseOf(foe.hp, foe.max)
      if (foe.hp && stage !== foe.phase) {
        foe.phase = stage
        emit('fi', { id: ID, i: { name: 'Cacus', phase: stage } })
        say(stage === 2 ? 'The mountain splits!' : 'Vulcan! Lend me your fire!')
      }
      snapshot()
      if (!foe.hp) {
        say('The stolen herd is free. The fire goes out.')
        emit('kill', { k: ID, d: foe.dmg, seed: 1 + Math.floor(random() * 2 ** 31), loot: 'boss-cacus' })
        end(true)
        break
      }
    }
  }
  return {
    me,
    online: true,
    local: true,
    on(t, fn) {
      if (!handlers.has(t)) handlers.set(t, new Set())
      handlers.get(t).add(fn)
    },
    send,
    tick,
    where: (id) => (id === me.id ? where() : null),
    get active() {
      return !!foe
    },
    reset() {
      if (foe) emit('fgo', { l: [ID] })
      foe = tele = null
      offerAt = 0
      near = false
      you = null
    },
  }
}
