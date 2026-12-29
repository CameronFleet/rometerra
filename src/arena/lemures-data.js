// M1 story boss 2: the Lemures of the Puticuli (spec §9.2). On the Lemuria the restless dead walk, and the head of
// the house sends them away with black beans and the clash of bronze (Ovid, Fasti 5.429-444). The plain reading:
// masked grave robbers working the paupers' pits by lamplight.
// Story bosses run in the browser only (spec §13.1). Pure logic, no DOM: Node tests it, lemures-view.js draws it.
import { city } from '../map/extent.js'
import { seeded, inShape, KINDS } from './foes.js'

// The puticuli, the old paupers' pits just outside the Porta Esquilina (the Servian gate where the Via Tiburtina
// and Praenestina leave the city; world.js / geography.js put the crossing at about 609, -219). The fight runs in
// arena-local metres (x, z from this centre); the view adds arena.x / arena.z.
export const arena = { type: 'boss', name: 'The Puticuli · outside the Esquiline gate', x: city(636), z: city(-210) }
export const gate = { name: 'Porta Esquilina', x: city(609), z: city(-219) }
// Losing wakes Lucius just inside the gate (the quest runner moves him there).
export const wake = { x: city(601), z: city(-222) }

// Every tunable number in one place. W1's progression model can overwrite these (tune(...)).
// Defaults from W1's M0 model (docs/PROGRESSION.md, "Numbers for the M1 slice"): advised combat 8; a typical slice
// player (acc 32 / def 37 / max hit 7 / HP 26) wins ~100% in ~1.8-2.1 min; one with no side play (acc 19 / def 19 /
// max 5 / HP 22) wins only sometimes and is meant to train 5-10 min first.
export const lemures = {
  shades: 9, // nine in all, as nine times the head of the house says the words
  onField: 3, // at most three drift at once; a banished one is replaced from the pits
  phaseAt: 4, // the chief joins after the fourth banishing (the bar at 50%; M0 model)
  radius: 11.5, // the trodden ground between the pits (Lucius is kept inside it)
  walk: 4.2, // Lucius's speed in the arena, m/s (the view and the simulated player both use it)
  start: { x: 0, z: 6.5 }, // where Lucius stands when the rite begins
  introMs: 2400, // the first beat falls this long after the start
  riseMs: 1600, // a shade climbing out of its pit (harmless)
  respawnMs: 2200, // delay before a banished shade's place is taken
  banishHeal: 1, // each banishing gives Lucius back this much health (the warmth returns)
  shade: { speed: 0.8, gap: 1.6 }, // drift towards Lucius (m/s) and their spacing
  grab: {
    ms: 2500, // the telegraph: ground ring + name bar colour, never sound only (spec §9.1: >= 1.8 s offline)
    r: 2.1, // ring radius, centred where Lucius stood when it began
    reach: 3.1, // a shade this close starts a grab
    dmg: [1, 3], // HP drained by a grab that lands (x drainMul)
    cool: [9000, 11000], // that shade's rest after a grab (a grab attempt about every 10-12 s per shade)
    gap: 2000, // at least this long between any two grabs starting
    most: 2, // at most two grabs winding up at once
    recoil: 4.5, // a shade that grabbed (or was dodged) falls back this far
    grace: 6000, // no grab starts in the first 6 s of the rite (time to read the field and find the beat)
    stagger: 600, // a landed grab staggers Lucius this long: rite taps are lost (not punished) meanwhile
  },
  rite: {
    pattern: ['bean', 'bronze', 'words'], // throw beans (tap), clash bronze (tap), speak the words (hold)
    beatMs: 1100,
    windowMs: 460, // the whole window around each beat (+-230 ms)
    holdMs: 520, // the words must be held at least this long
    maxGap: 3, // beats allowed between two actions before the rhythm is lost
    perRite: 9, // correct actions to fill the meter (three rounds of the pattern, ~10 s) = one shade banished
    missLoss: 1, // a wrong or off-beat action costs this much meter
    grabLoss: 2, // a grab costs this much meter (two steps); the pattern and combo survive it
    beanPush: 2.5, // beans on the beat push the nearest shade back this far (it stoops to gather them)
    pietasMs: 8, // each Pietas level above 1 widens the window by this much
    pietasCap: 80,
  },
  chief: {
    name: 'The robbers’ chief',
    level: 7,
    hp: 49, // solo (+ perFighter for each extra fighter, if story bosses ever take groups)
    perFighter: 25,
    acc: 15,
    def: 12,
    hit: 4, // max hit
    speed: 4, // ticks between blows (600 ms each)
    reach: 1.8,
    walk: 2.4,
  },
  // Built-in vow effects (used when no vowMods() is given). Spec §8.3.
  vows: { carna: { drainMul: 0.5, accMul: 1 }, jupiter: { drainMul: 1, accMul: 1.05 } },
  // Shroud of the Lemures set bonus (all three pieces): 20% chance on hit to sap the chief's accuracy for 5 ticks.
  shroud: { chance: 0.2, ticks: 5, sap: 0.25 },
}
// Overwrite numbers in place, e.g. tune({ chief: { hp: 70 }, grab: { dmg: [3, 6] } }).
export function tune(patch, into = lemures) {
  for (const [k, v] of Object.entries(patch || {}))
    if (v && typeof v === 'object' && !Array.isArray(v) && into[k] && typeof into[k] === 'object') tune(v, into[k])
    else into[k] = v
  return into
}

// The pits the shades climb out of (arena-local), and the far pit the chief comes from.
export const pits = [
  { x: -8.5, z: -3 },
  { x: 8, z: -4.5 },
  { x: 0, z: -9.5 },
  { x: -6.5, z: 6.5 },
  { x: 7.5, z: 5 },
]
export const chiefPit = pits[2]

// ---- Equipment and loot (spec §9.2, §8.2, §8.4).
export const shroudPieces = ['lemhood', 'lemshroud', 'lemring']
export const shroudSet = (kit) => kit?.head === 'lemhood' && kit?.cape === 'lemshroud' && kit?.ring === 'lemring'
export const ledger = 'chief-ledger' // a Paper (save v3 `papers`), always on the first kill
export const lootTable = {
  always: { gold: [10, 16], bag: { beans: [1, 2] } },
  first: { papers: [ledger] },
  main: [
    { w: 50, bag: { beans: [2, 4] } }, // black beans of plenty (Pietas offerings)
    { w: 30, bag: { rattle: [1, 1] } }, // a bronze rattle
    { w: 20, gold: [6, 14] },
  ],
  uniques: shroudPieces.map((kit) => ({ kit, rate: 40 })), // 1/40 per piece, rolled separately
  luck: 3, // bad-luck protection: each piece is guaranteed by kill rate x 3 (spec §8.4)
}
// Roll one kill. `first`: no ledger page yet. `kills`: kills before this one. `owned`: kit already owned.
export function lemuresLoot(seed, { first = false, kills = 0, owned = [] } = {}) {
  const r = seeded(seed)
  const span = ([lo, hi]) => lo + Math.floor(r() * (hi - lo + 1))
  const out = { gold: span(lootTable.always.gold), bag: {}, kit: [], papers: first ? [...lootTable.first.papers] : [] }
  const add = (bag) => {
    for (const [k, n] of Object.entries(bag)) out.bag[k] = (out.bag[k] || 0) + span(n)
  }
  add(lootTable.always.bag)
  let roll = r() * lootTable.main.reduce((a, e) => a + e.w, 0)
  for (const e of lootTable.main) {
    if ((roll -= e.w) > 0) continue
    if (e.bag) add(e.bag)
    if (e.gold) out.gold += span(e.gold)
    break
  }
  for (const u of lootTable.uniques) {
    const lucky = r() < 1 / u.rate
    if (lucky || (kills + 1 >= u.rate * lootTable.luck && !owned.includes(u.kit))) out.kit.push(u.kit)
  }
  return out
}

// ---- The rite: a minimal rhythm core. W4 builds riteCore({pattern, windowMs}) in slice-games.js with the same
// shape; this one can be swapped for it. feed(action, tMs) -> { hit, miss, combo, step, done }.
// Actions land on the beat (within windowMs / 2 of it), in pattern order, with at most maxGap beats between them.
// A held action (words) counts when it is released after holdMs: feed('words', t) on press, feed('release', t) on
// release. progress = share of the current round done (0..1); beatAt(t) for the view's metronome.
export function riteCore({
  pattern = lemures.rite.pattern,
  windowMs = lemures.rite.windowMs,
  beatMs = lemures.rite.beatMs,
  holdMs = lemures.rite.holdMs,
  maxGap = lemures.rite.maxGap,
  holds = [], // hotfix 19 Dec: Words is a tap now (was ['words'], a hold)
  start = 0,
  free = true, // hotfix 19 Dec: in order, no beat (Cameron could not keep the beat on a phone)
} = {}) {
  let step = 0,
    combo = 0,
    lastBeat = null,
    holdAt = null,
    rounds = 0
  const beatOf = (t) => Math.round((t - start) / beatMs)
  const off = (t) => Math.abs(t - start - beatOf(t) * beatMs)
  const result = (hit, extra = {}) => ({ hit, miss: !hit, combo, step, want: pattern[step], ...extra })
  function lose(reason) {
    step = 0
    combo = 0
    lastBeat = holdAt = null
    return result(false, { reason })
  }
  function advance() {
    step = (step + 1) % pattern.length
    combo++
    if (!step) rounds++
    return result(true, { done: !step })
  }
  return {
    feed(action, t) {
      if (action === 'release') {
        if (holdAt === null) return { hit: false, miss: false, ignored: true, combo, step, want: pattern[step] }
        const held = t - holdAt
        holdAt = null
        return held < holdMs ? lose('short') : advance()
      }
      if (holdAt !== null) return lose('held') // another button while the words are still being spoken
      if (free) {
        // A wrong press breaks the combo but keeps the place in the pattern.
        if (action !== pattern[step]) {
          combo = 0
          return result(false, { reason: 'wrong' })
        }
        return advance()
      }
      if (t < start - windowMs / 2) return lose('early')
      if (action !== pattern[step]) return lose('wrong')
      if (off(t) > windowMs / 2) return lose('offbeat')
      const b = beatOf(t)
      if (lastBeat !== null && b <= lastBeat) return lose('double')
      if (lastBeat !== null && b - lastBeat > maxGap) return lose('late')
      lastBeat = b
      if (holds.includes(action)) {
        holdAt = t
        return result(true, { pending: true })
      }
      return advance()
    },
    // A grab (or anything else) breaks the rhythm.
    break: () => lose('broken'),
    // The rhythm also lapses on its own after maxGap beats without an action.
    lapse(t) {
      if (free) return false
      if (lastBeat !== null && holdAt === null && beatOf(t) - lastBeat > maxGap && off(t) > windowMs / 2 && t > start) {
        lose('late')
        return true
      }
      return false
    },
    get progress() {
      return (step + (holdAt !== null ? 0.5 : 0)) / pattern.length
    },
    get step() {
      return step
    },
    get want() {
      return pattern[step]
    },
    get combo() {
      return combo
    },
    get holding() {
      return holdAt !== null
    },
    get rounds() {
      return rounds
    },
    beatAt(t) {
      const b = beatOf(t)
      return { beat: b, at: start + b * beatMs, phase: (((t - start) % beatMs) + beatMs) % beatMs / beatMs, next: start + (Math.floor((t - start) / beatMs) + 1) * beatMs }
    },
    pattern,
    beatMs,
    windowMs,
    holdMs,
  }
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// ---- The fight, in the localCacus style: on(type, fn) / send(msg) / tick(), events:
//   start {hp, max}            the rite begins (first beat at state.beat0)
//   rite {action, hit, combo, meter, need, want, reason?}
//   banish {k, banished, left}  a shade is sent away (k = shade id)
//   rise {k, x, z}              a shade climbs out of a pit
//   tele {id, k, sh:'circle', x, z, r, ms}   a grab winds up (ground ring; the view also colours the name bar)
//   boom {id, k, hit}           the grab resolves (cancelled: true if its shade was banished first)
//   scatter {k, x, z}           beans on the beat push the nearest shade back
//   grab {k, dmg, stagger}      a grab landed: HP drained, two meter steps lost, a short stagger (rite taps lost)
//   phase {phase: 2}            the chief appears
//   fx {to: 'chief'|'you', dmg, kind}   a blow (kind is a foes.js KINDS name)
//   hp {hp, max}                Lucius's health
//   say {m}                     a line for the notice
//   win {ms, seed}  /  lose {ms}
// sends: {t:'rite', a:'bean'|'bronze'|'words'|'release'}, {t:'fight'} (engage the chief; within reach he is engaged
//        on his own anyway), {t:'flee'} (stand down until the next fight), {t:'eat', h},
//        {t:'swap'} (a weapon swap: breaks the Vow to Carna).
// Options: where() -> Lucius's arena-local {x, z}; hero = brawl.js fighter(s); strike = brawl.js strike;
// pietas (or level) = Pietas level; vow = active vow id; vowMods(ctx) -> {drainMul, accMul} (W2's vows.js),
// ctx = {vow, phase, lapsed}; onObligation(id, 'kept'|'broken'); shroud = full Shroud set worn.
export function localLemures({
  where,
  hero,
  strike,
  random = Math.random,
  now = () => Date.now(),
  level,
  pietas = level ?? 1,
  vow = null,
  vowMods = null,
  onObligation = () => {},
  shroud = false,
}) {
  const L = lemures
  const handlers = new Map()
  const emit = (t, m = {}) => handlers.get(t)?.forEach((fn) => fn({ t, ...m }))
  const say = (m) => emit('say', { m })
  const range = ([lo, hi]) => lo + Math.floor(random() * (hi - lo + 1))
  let state = null,
    teleId = 0,
    last = now(),
    clock = 0
  function begin() {
    const t = now()
    const windowMs = L.rite.windowMs + Math.min(L.rite.pietasCap, Math.max(0, (pietas - 1) * L.rite.pietasMs))
    state = {
      t0: t,
      beat0: t + L.introMs,
      phase: 1,
      over: null,
      banished: 0,
      spawned: 0,
      meter: 0,
      need: L.rite.perRite,
      rite: riteCore({ ...L.rite, windowMs, start: t + L.introMs }),
      shades: [],
      teles: [],
      lastGrab: -Infinity,
      chief: null,
      you: { hp: hero.max, max: hero.max, fight: false, cool: 0, eatAt: -Infinity, hits: 0, grabs: 0, dodged: 0, stagger: -Infinity },
      vow,
      lapsed: false,
      exchange: null,
      sap: 0,
      stats: { hits: 0, misses: 0, grabs: 0, dodged: 0, chiefDmg: 0, youDmg: 0 },
    }
    for (let i = 0; i < Math.min(L.onField, L.shades); i++) rise(t + i * 500)
    emit('start', { hp: hero.max, max: hero.max, beat0: state.beat0 })
    emit('hp', { hp: state.you.hp, max: state.you.max })
    say('The pits are open. Throw the beans, clash the bronze, speak the words.')
  }
  function rise(at) {
    const k = ++state.spawned
    const p = where()
    // The pit furthest from Lucius that no living shade is using.
    const used = new Set(state.shades.filter((s) => !s.gone).map((s) => s.pit))
    const free = pits.map((q, i) => ({ q, i })).filter(({ i }) => !used.has(i) && pits[i] !== chiefPit)
    const pick = (free.length ? free : pits.map((q, i) => ({ q, i }))).sort((a, b) => dist(b.q, p) - dist(a.q, p))[
      Math.floor(random() * Math.min(2, free.length || 1))
    ]
    const sh = { k, pit: pick.i, x: pick.q.x, z: pick.q.z, from: at, cool: at + L.riseMs + 800, tele: null, gone: false, back: null }
    state.shades.push(sh)
    emit('rise', { k, x: sh.x, z: sh.z, at })
  }
  const mods = () => {
    if (!state.vow || state.lapsed) return { drainMul: 1, accMul: 1 }
    const m = vowMods ? vowMods({ vow: state.vow, phase: state.phase, lapsed: state.lapsed }) : L.vows[state.vow]
    return { drainMul: m?.drainMul ?? 1, accMul: m?.accMul ?? 1 }
  }
  function lapse(id) {
    if (state.vow !== id || state.lapsed) return
    state.lapsed = true
    onObligation(id, 'broken')
    say(id === 'jupiter' ? 'He struck first. Jupiter’s favour lapses.' : 'The hawthorn is dropped. Carna’s protection lapses.')
  }
  const hpMsg = () => emit('hp', { hp: state.you.hp, max: state.you.max })
  function hurt(d) {
    const y = state.you
    y.hp = Math.max(0, y.hp - d)
    state.stats.youDmg += d
    hpMsg()
    if (!y.hp) finish('lose')
  }
  function finish(how) {
    if (state.over) return
    state.over = how
    const ms = now() - state.t0
    for (const tl of state.teles) emit('boom', { id: tl.id, k: tl.k, hit: false, cancelled: true })
    state.teles.length = 0
    if (how === 'win') {
      if (state.vow && !state.lapsed) onObligation(state.vow, 'kept')
      say('The last shade sinks into the pit. The chief lies still.')
      emit('win', { ms, seed: 1 + Math.floor(random() * 2 ** 31) })
    } else {
      say('The dark closes over you.')
      emit('lose', { ms })
    }
  }
  function banish() {
    const p = where()
    const live = state.shades.filter((s) => !s.gone && now() >= s.from)
    if (!live.length) return
    // The nearest (the most dangerous) goes first; a grab it was winding up is cancelled.
    const sh = live.sort((a, b) => dist(a, p) - dist(b, p))[0]
    sh.gone = now()
    state.teles = state.teles.filter((tl) => {
      if (tl.k !== sh.k) return true
      emit('boom', { id: tl.id, k: tl.k, hit: false, cancelled: true })
      return false
    })
    state.banished++
    if (L.banishHeal && state.you.hp < state.you.max) {
      state.you.hp = Math.min(state.you.max, state.you.hp + L.banishHeal)
      hpMsg()
    }
    emit('banish', { k: sh.k, banished: state.banished, left: L.shades - state.banished })
    if (state.spawned < L.shades) rise(now() + L.respawnMs)
    if (state.banished >= L.phaseAt && !state.chief) {
      const c = L.chief
      state.phase = 2
      state.chief = { x: chiefPit.x, z: chiefPit.z, hp: c.hp, max: c.hp, cool: 2, level: c.level, from: now() + 1200 }
      emit('phase', { phase: 2 })
      say('A masked man climbs from the far pit. He bleeds: strike him.')
    }
    if (state.banished >= L.shades) {
      say('Nine shades sent away.' + (state.chief?.hp ? ' Only the chief is left.' : ''))
      if (state.chief && !state.chief.hp) finish('win')
    }
  }
  // Beans on the beat: the nearest shade stoops to gather them and falls back (Ovid's beans thrown behind), so good
  // rhythm alone keeps the hands off for longer. A grab already winding up is not stopped by it.
  function scatter(t) {
    const p = where()
    const sh = state.shades
      .filter((s) => !s.gone && !s.tele && t >= s.from + L.riseMs)
      .sort((a, b) => dist(a, p) - dist(b, p))[0]
    if (!sh || !L.rite.beanPush) return
    const d = Math.max(0.01, dist(sh, p))
    let bx = sh.x + ((sh.x - p.x) / d) * L.rite.beanPush,
      bz = sh.z + ((sh.z - p.z) / d) * L.rite.beanPush
    const k = Math.min(1, L.radius / Math.max(0.01, Math.hypot(bx, bz)))
    sh.x = bx * k
    sh.z = bz * k
    emit('scatter', { k: sh.k, x: sh.x, z: sh.z })
  }
  function rite(a) {
    if (state.banished >= L.shades) return
    const t = now()
    // Staggered by a grab: a press is lost (no meter, no miss); a release still ends the words.
    if (a !== 'release' && t < state.you.stagger) {
      emit('rite', { action: a, hit: false, combo: state.rite.combo, meter: state.meter, need: state.need, want: state.rite.want, reason: 'stagger' })
      return
    }
    const r = state.rite.feed(a, t)
    if (r.ignored) return
    if (r.hit && !r.pending) {
      state.meter++
      state.stats.hits++
      if (a === 'bean') scatter(t)
    } else if (r.miss) {
      state.meter = Math.max(0, state.meter - L.rite.missLoss)
      state.stats.misses++
    }
    emit('rite', { action: a, hit: r.hit, pending: !!r.pending, combo: r.combo, meter: state.meter, need: state.need, want: r.want, reason: r.reason })
    if (state.meter >= state.need) {
      state.meter = 0
      banish()
    }
  }
  function send(m) {
    if (!state || state.over) return true
    const y = state.you
    if (m.t === 'rite') rite(m.a)
    else if (m.t === 'fight') {
      y.fight = !!state.chief
      y.standDown = false
    } else if (m.t === 'flee') {
      // A deliberate stand-down: no auto-engaging until he fights again.
      y.fight = false
      y.standDown = true
    }
    else if (m.t === 'swap') lapse('carna')
    else if (m.t === 'eat' && now() - y.eatAt >= 1800 && y.hp < y.max) {
      y.eatAt = now()
      y.hp = Math.min(y.max, y.hp + Math.max(0, Math.min(30, Math.round(Number(m.h) || 0))))
      y.cool = Math.max(y.cool, 2)
      hpMsg()
    }
    return true
  }
  function tick() {
    const t = now(),
      dt = Math.min(500, Math.max(0, t - last))
    last = t
    if (!state || state.over) return
    const p = where()
    const y = state.you
    if (state.rite.lapse(t) && state.meter) {
      emit('rite', { action: 'lapse', hit: false, combo: 0, meter: state.meter, need: state.need, want: state.rite.want, reason: 'late' })
    }
    // Shades drift towards Lucius, keep apart, wind up grabs.
    const live = state.shades.filter((s) => !s.gone && t >= s.from + L.riseMs)
    for (const sh of live) {
      if (sh.tele) continue
      let vx = 0,
        vz = 0
      if (sh.back) {
        // Falling back after a grab.
        const d = dist(sh, sh.back)
        if (d < 0.2 || t > sh.backUntil) sh.back = null
        else {
          vx = (sh.back.x - sh.x) / d
          vz = (sh.back.z - sh.z) / d
        }
      } else {
        const d = dist(sh, p)
        if (d > 1.2) {
          vx = (p.x - sh.x) / d
          vz = (p.z - sh.z) / d
        }
      }
      for (const o of live)
        if (o !== sh) {
          const d = dist(sh, o)
          if (d < L.shade.gap && d > 0.01) {
            vx += ((sh.x - o.x) / d) * 0.8
            vz += ((sh.z - o.z) / d) * 0.8
          }
        }
      const v = Math.hypot(vx, vz)
      if (v > 0.01) {
        const sp = (sh.back ? 2.2 : L.shade.speed) * (dt / 1000)
        sh.x += (vx / v) * sp
        sh.z += (vz / v) * sp
      }
      if (
        !sh.back &&
        t >= sh.cool &&
        dist(sh, p) <= L.grab.reach &&
        t - state.lastGrab >= L.grab.gap &&
        t >= state.t0 + L.grab.grace &&
        state.teles.length < L.grab.most
      ) {
        const tl = { id: ++teleId, k: sh.k, sh: 'circle', x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, r: L.grab.r, ms: L.grab.ms, at: t + L.grab.ms, n: 'Grasping hands' }
        sh.tele = tl
        state.teles.push(tl)
        state.lastGrab = t
        const { at, ...shown } = tl
        emit('tele', shown)
      }
    }
    for (const tl of state.teles.slice()) {
      if (t < tl.at) continue
      state.teles.splice(state.teles.indexOf(tl), 1)
      const sh = state.shades.find((s) => s.k === tl.k)
      const hit = inShape(tl, p.x, p.z)
      emit('boom', { id: tl.id, k: tl.k, hit })
      if (sh) {
        sh.tele = null
        sh.cool = t + range(L.grab.cool)
        // Fall back away from Lucius.
        const d = Math.max(0.01, dist(sh, p))
        const bx = sh.x + ((sh.x - p.x) / d) * L.grab.recoil,
          bz = sh.z + ((sh.z - p.z) / d) * L.grab.recoil
        const k = Math.min(1, L.radius / Math.max(0.01, Math.hypot(bx, bz)))
        sh.back = { x: bx * k, z: bz * k }
        sh.backUntil = t + 2500
      }
      if (hit) {
        const dmg = Math.max(1, Math.round(range(L.grab.dmg) * mods().drainMul))
        state.stats.grabs++
        // Two steps of the meter and a short stagger; the pattern and the combo survive.
        state.meter = Math.max(0, state.meter - L.rite.grabLoss)
        y.stagger = t + L.grab.stagger
        emit('grab', { k: tl.k, dmg, stagger: L.grab.stagger })
        emit('rite', { action: 'grab', hit: false, combo: state.rite.combo, meter: state.meter, need: state.need, want: state.rite.want, reason: 'grab' })
        hurt(dmg)
        if (state.over) return
      } else state.stats.dodged++
    }
    // The chief: walks to Lucius, trades blows on the 600 ms round.
    const c = state.chief
    if (c && c.hp && t >= c.from) {
      const d = dist(c, p)
      if (d > 1.4) {
        const sp = Math.min(d - 1.4, L.chief.walk * (dt / 1000))
        c.x += ((p.x - c.x) / d) * sp
        c.z += ((p.z - c.z) / d) * sp
      }
    }
    clock += dt
    while (clock >= 600) {
      clock -= 600
      if (!c || !c.hp || t < c.from || state.over) break
      const d = dist(c, p)
      const yourReach = d <= hero.reach + 0.6,
        hisReach = d <= L.chief.reach + 0.3
      // An exchange opens when they come within reach of each other, and closes when they part.
      // Within reach of him Lucius fights back on his own (no need to tap him first).
      if (yourReach && !y.standDown) y.fight = true
      if (!yourReach && !hisReach) state.exchange = null
      else if (!state.exchange) {
        state.exchange = { first: null }
        c.cool = Math.max(c.cool, 1) // he needs a beat to swing; a ready fighter gets in first
      }
      if (y.cool > 0) y.cool--
      if (c.cool > 0) c.cool--
      if (state.sap > 0) state.sap--
      if (y.fight && y.cool <= 0 && yourReach) {
        const m = mods()
        const roll = {}
        const dmg = Math.min(c.hp, strike({ accuracy: Math.round(hero.accuracy * m.accMul), hit: hero.hit }, { defence: L.chief.def }, random, roll))
        y.cool = hero.speed
        if (state.exchange && !state.exchange.first) state.exchange.first = 'you'
        c.hp -= dmg
        state.stats.chiefDmg += dmg
        emit('fx', { to: 'chief', dmg, kind: roll.kind })
        if (dmg && shroud && random() < L.shroud.chance) state.sap = L.shroud.ticks
        if (!c.hp) {
          say('The chief falls. Under the mask, a man.')
          if (state.banished >= L.shades) return finish('win')
          continue
        }
      }
      if (c.cool <= 0 && hisReach) {
        const roll = {}
        const acc = Math.round(L.chief.acc * (state.sap > 0 ? 1 - L.shroud.sap : 1))
        const dmg = strike({ accuracy: acc, hit: L.chief.hit }, { defence: hero.defence, block: hero.block }, random, roll)
        c.cool = L.chief.speed
        if (state.exchange && !state.exchange.first) {
          state.exchange.first = 'him'
          lapse('jupiter')
        }
        emit('fx', { to: 'you', dmg, kind: roll.kind })
        if (dmg) hurt(dmg)
        if (state.over) return
      }
    }
  }
  return {
    on(t, fn) {
      if (!handlers.has(t)) handlers.set(t, new Set())
      handlers.get(t).add(fn)
    },
    begin,
    send,
    tick,
    // M2: a new vow made at the arena shrine mid-fight (vows.js change() has paid for it).
    vow(id) {
      if (!state || state.over) return false
      Object.assign(state, { vow: id, lapsed: false, exchange: null })
      return true
    },
    get state() {
      return state
    },
    get active() {
      return !!state && !state.over
    },
    reset() {
      state = null
    },
  }
}
export const kindIndex = (kind) => Math.max(0, KINDS.indexOf(kind))

// ---- A simulated player, for tests and for W1's tuning: plays the rite with timing jitter, dodges grabs after a
// reaction delay, and fights the chief. Pure (seeded). Returns { won, ms, hp, stats }.
export const players = {
  decent: { jitter: 95, wrong: 0.02, dodge: 0.8, react: [450, 950], skip: 0.04 },
  weakHands: { jitter: 150, wrong: 0.05, dodge: 0.55, react: [600, 1300], skip: 0.1 },
  // Never steps out of a ring: rhythm alone (the reviewer's first try).
  noDodge: { jitter: 95, wrong: 0.02, dodge: 0, react: [450, 950], skip: 0.04 },
  perfectNoDodge: { jitter: 0, wrong: 0, dodge: 0, react: [450, 950], skip: 0 },
}
export function simulate({ hero, strike, seed = 1, skill = players.decent, pietas = 5, vow = null, vowMods = null, onObligation, shroud = false, limitMs = 600000, step = 50 }) {
  let t = 10000
  let r = seed >>> 0 || 1
  const random = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646
  const brain = seeded(seed * 7 + 3)
  const gauss = () => (brain() + brain() + brain() - 1.5) * 2 // ~N(0,1)
  const p = { ...lemures.start }
  const fight = localLemures({ where: () => p, hero, strike, random, now: () => t, pietas, vow, vowMods, onObligation, shroud })
  let result = null
  fight.on('win', (m) => (result = { won: true, ms: m.ms }))
  fight.on('lose', (m) => (result = { won: false, ms: m.ms }))
  let dodge = null
  const plan = new Map() // tele id -> when the player reacts (or null: he doesn't)
  fight.on('tele', (m) => plan.set(m.id, brain() < skill.dodge ? t + skill.react[0] + brain() * (skill.react[1] - skill.react[0]) : null))
  fight.begin()
  let aim = null,
    press = null,
    release = null
  const L = lemures
  while (!result && t - fight.state.t0 < limitMs) {
    const st = fight.state
    // Dodge any ring he is standing in, once he has reacted.
    for (const tl of st.teles) {
      const when = plan.get(tl.id)
      if (when !== null && when !== undefined && t >= when && inShape(tl, p.x, p.z) && !dodge) {
        let ax = p.x - tl.x,
          az = p.z - tl.z
        let d = Math.hypot(ax, az)
        if (d < 0.1) {
          ax = -p.x || 1
          az = -p.z
          d = Math.hypot(ax, az)
        }
        let tx = tl.x + (ax / d) * (tl.r + 0.9),
          tz = tl.z + (az / d) * (tl.r + 0.9)
        if (Math.hypot(tx, tz) > L.radius - 0.5) {
          // At the edge: go round the ring towards the middle instead.
          const k = Math.hypot(tl.x, tl.z) || 1
          tx = tl.x - (tl.x / k) * (tl.r + 0.9)
          tz = tl.z - (tl.z / k) * (tl.r + 0.9)
        }
        dodge = { x: tx, z: tz }
      }
    }
    let goal = dodge
    if (!goal && st.chief?.hp && t >= st.chief.from) {
      fight.send({ t: 'fight' })
      const d = dist(st.chief, p)
      if (d > hero.reach + 0.3) goal = st.chief
    }
    if (goal) {
      const d = dist(goal, p),
        sp = L.walk * (step / 1000)
      if (d <= sp + (goal === dodge ? 0 : hero.reach)) {
        if (goal === dodge) {
          p.x = goal.x
          p.z = goal.z
          dodge = null
        }
      } else {
        p.x += ((goal.x - p.x) / d) * sp
        p.z += ((goal.z - p.z) / d) * sp
      }
      const k = Math.hypot(p.x, p.z)
      if (k > L.radius) {
        p.x *= L.radius / k
        p.z *= L.radius / k
      }
    }
    // The rite: press on (around) each beat.
    if (st.banished < L.shades) {
      const beat = L.rite.beatMs
      if (aim === null) aim = st.rite.beatAt(Math.max(t, st.beat0)).at
      if (release !== null && t >= release) {
        fight.send({ t: 'rite', a: 'release' })
        release = null
        aim = st.rite.beatAt(t + 50).next
        press = null
      }
      if (release === null && press === null) {
        if (brain() < skill.skip) aim += beat // a beat lost (distracted)
        press = aim + gauss() * skill.jitter * (dodge ? 1.4 : 1)
      }
      if (release === null && press !== null && t >= press) {
        const want = st.rite.want
        const a = brain() < skill.wrong ? L.rite.pattern[(L.rite.pattern.indexOf(want) + 1) % 3] : want
        fight.send({ t: 'rite', a })
        press = null
        aim += beat
        if (a === 'words') release = t + L.rite.holdMs + 80 + brain() * 220
      }
    }
    t += step
    fight.tick()
  }
  const st = fight.state
  return { ...(result || { won: false, ms: limitMs, timeout: true }), hp: st.you.hp, banished: st.banished, chief: st.chief?.hp ?? null, stats: st.stats, lapsed: st.lapsed }
}
