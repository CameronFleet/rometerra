// Quest fights in the world (20 Dec, Cameron: "Update all quest fights to use the actual combat system,
// make em challenging, introduce some mechanics i.e. dodging attacks"). Pure rules, no DOM and no three.js,
// so Node can test them; arena-view.js draws them in the city around Lucius and feeds the input in.
//
// The real combat system: Lucius's own stats (brawl.js fighter(): Brawling, kit, meal), his weapon's reach
// and speed on the 0.6 s tick, strike() rolls every blow, hits pay Brawling (or Missile) XP. On top of that,
// each foe has telegraphed special moves (a ground marker fills, then it lands), with three answers:
//   - DODGE (Space / the Dodge button): a quick step with a short invulnerability (i-frames), a cooldown and
//     a stamina cost (stamina.js); with no stamina left it is a short stumble with almost no i-frames.
//   - GUARD (F / the Guard button): a short window. A gold telegraph (a parry move) that lands inside it is
//     turned aside and leaves the foe OPEN (stunned, half defence, +50% damage) for a moment. Guard also
//     halves an ordinary blow.
//   - POSITION: stand outside the red (and inside a ring's safe middle).
// Fights have phases (a foe's health crossing a share): new moves, faster wind-ups, more men (adds).
// Fair: every special is telegraphed for at least 0.9 s, the first fight is the gentlest, and after two
// losses Retry offers a steadier fight (less damage, slower wind-ups). A lost fight never moves the quest.
import { strike } from './brawl.js'
import { inShape } from './foes.js'

export const TICK = 0.6
export const RULES = {
  dodge: { iframes: 0.42, tiredIframes: 0.12, cool: 0.85, dist: 3.2, tiredDist: 1.6, dur: 0.2 },
  guard: { window: 0.55, cool: 1.3, open: 2.6, openMul: 1.5 },
  eat: { cool: 1.8, delay: 1.2 },
  radius: 14, // the fighting ground around where the fight began; foes never leave it
  flee: 19, // Lucius further than this from the centre has run away (a loss)
  steady: { dmg: 0.6, wind: 1.3 },
  minWind: 0.9,
}

// Special moves. sh/r/r2/w as foes.js inShape(); at: where it lands ('self' around the foe, 'front' a stride
// ahead of him towards Lucius, 'you' where Lucius stands when it begins); aim: turned towards Lucius;
// lunge: the foe charges down the line as it lands; parry: gold, Guard turns it; chain: lands again at once.
export const MOVES = {
  haymaker: { name: 'Haymaker', sh: 'cone', r: 3, w: 1.5, at: 'self', aim: true, wind: 1.6, dmg: [4, 6] },
  charge: { name: 'Shoulder charge', sh: 'line', r: 7, w: 1.7, at: 'self', aim: true, lunge: true, wind: 1.6, dmg: [4, 6], range: 8 },
  club: { name: 'Club swing', sh: 'cone', r: 2.8, w: 1.8, at: 'self', aim: true, wind: 1.3, dmg: [4, 7] },
  stone: { name: 'Thrown stone', sh: 'circle', r: 1.5, at: 'you', wind: 1.4, dmg: [2, 4], range: 13 },
  smash: { name: 'Overhead smash', sh: 'circle', r: 2.1, at: 'front', wind: 1.5, dmg: [6, 9], parry: true },
  sweep: { name: 'Pole sweep', sh: 'circle', r: 3.3, at: 'self', wind: 1.5, dmg: [4, 7] },
  grab: { name: 'Lunge and grab', sh: 'line', r: 6, w: 1.5, at: 'self', aim: true, lunge: true, wind: 1.3, dmg: [5, 7], range: 7 },
  slash: { name: 'Knife slash', sh: 'cone', r: 2.7, w: 1.6, at: 'self', aim: true, wind: 1.1, dmg: [4, 6] },
  coins: { name: 'Fistful of coin', sh: 'ring', r2: 1.9, r: 5.5, at: 'self', wind: 1.4, dmg: [4, 6] },
  dart: { name: 'Knife lunge', sh: 'line', r: 6.5, w: 1.4, at: 'self', aim: true, lunge: true, wind: 1.1, dmg: [5, 8], range: 7, chain: 1 },
  sack: { name: 'Sack of denarii', sh: 'circle', r: 2.2, at: 'front', wind: 1.3, dmg: [7, 10], parry: true },
  heavy: { name: 'Big swing', sh: 'circle', r: 2.1, at: 'front', wind: 1.6, dmg: [5, 7], parry: true },
  bash: { name: 'Shield bash', sh: 'line', r: 4.5, w: 1.6, at: 'self', aim: true, lunge: true, wind: 1.3, dmg: [3, 5], range: 5 },
}

// Foes. look/kit: the art.js person; acc/def/hit/max: strike() stats; speed: ticks between blows;
// walk: m/s; keep: a ranged man keeps this far off; moves: specials; every: seconds between specials.
export const FOES = {
  ursus: { name: 'Ursus', look: 'clodian', kit: { weapon: 'gloves' }, acc: 15, def: 13, hit: 3, speed: 4, reach: 1.7, max: 28, walk: 2.4, moves: ['haymaker'], every: [3.2, 4.4], first: 2.5 },
  bassus: { name: 'Bassus', look: 'clodian', kit: { weapon: 'gloves' }, acc: 14, def: 12, hit: 4, speed: 4, reach: 1.7, max: 26, walk: 2.6, moves: ['club', 'charge'], every: [2.8, 3.8], first: 2.2 },
  big: { name: 'The big one', look: 'porter', kit: {}, acc: 12, def: 10, hit: 4, speed: 5, reach: 1.8, max: 28, walk: 2.0, moves: ['smash'], every: [3.4, 4.4], first: 1.6 },
  quiet: { name: 'The quiet one', look: 'milonian', kit: {}, acc: 15, def: 12, hit: 3, speed: 5, reach: 1.6, max: 16, walk: 2.6, keep: 6.5, moves: ['stone'], every: [2.6, 3.6], first: 1.8 },
  tough: { name: 'A Red tough', look: 'clodian', kit: { weapon: 'indigo' }, acc: 15, def: 13, hit: 4, speed: 4, reach: 1.7, max: 26, walk: 2.5, moves: ['sweep', 'haymaker'], every: [3, 4], first: 2.4 },
  brother: { name: 'His brother', look: 'clodian', kit: { weapon: 'gloves' }, acc: 14, def: 12, hit: 4, speed: 4, reach: 1.7, max: 22, walk: 2.8, flank: true, moves: ['grab'], every: [3.2, 4.2], first: 3.4 },
  thief: { name: 'The man with the sack', look: 'fuller', kit: { weapon: 'pugio' }, acc: 24, def: 22, hit: 5, speed: 3, reach: 1.6, max: 90, walk: 3, moves: ['slash'], every: [2.4, 3.2], first: 2 },
  optio: { name: 'The optio', look: 'levy', kit: { weapon: 'gladius' }, acc: 15, def: 14, hit: 3, speed: 4, reach: 1.8, max: 40, walk: 2.4, moves: ['heavy', 'bash'], every: [3, 4], first: 2.4 },
}

// The fights the quests name. foes: who stands at the start; phases: when foe 0 falls to `at` of his health,
// new moves (`moves`), a faster cadence (`pace`, a multiplier on `every`), men who join (`adds`), a shout.
// wind: a multiplier on every wind-up (above 1 is gentler). teach: the mechanics the Ready card shows.
export const FIGHTS = {
  'red-crew': {
    title: 'Ursus on the Saturn steps',
    at: { x: -46, z: 1 }, // the foot of the steps, in the Forum (Aquila stands inside the door)
    foes: ['ursus'],
    wind: 1.3,
    teach: ['dodge', 'eat'],
    phases: [{ at: 0.5, moves: ['haymaker', 'charge'], pace: 0.9, say: 'Ursus spits and lowers his head. He means to run you down.' }],
  },
  ambush: {
    title: 'Among the tombs of the Appian Way',
    foes: ['bassus', 'quiet'],
    wind: 1.15,
    teach: ['dodge', 'guard', 'eat'],
    phases: [{ at: 0.55, adds: ['big'], say: 'The big one stops watching and picks up a tomb-stone. Guard his smash (gold).' }],
  },
  crew: {
    title: 'The Red crew at the litters',
    foes: ['tough', 'brother'],
    wind: 1.05,
    teach: ['dodge', 'flank', 'eat'],
    phases: [{ at: 0.5, pace: 0.85, say: 'The tough grabs a litter pole. Keep them both in front of you.' }],
  },
  'vault-thief': {
    title: 'The man with the sack',
    foes: ['thief'],
    wind: 1,
    teach: ['dodge', 'guard', 'ring', 'eat'],
    phases: [
      { at: 0.65, moves: ['slash', 'coins'], pace: 0.95, say: 'He tears the sack and flings coin. Get in close: the ring is safe in the middle.' },
      { at: 0.3, moves: ['dart', 'sack', 'coins'], pace: 0.8, say: 'Cornered, he goes for you twice in a row. Guard the sack (gold).' },
    ],
  },
  optio: {
    title: 'Bout with the optio',
    foes: ['optio'],
    wind: 1.2,
    teach: ['guard', 'dodge'],
    phases: [{ at: 0.5, pace: 0.85, say: 'The optio stops smiling. Faster now.' }],
  },
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const roll = (r, [a, b]) => a + Math.floor(r() * (b - a + 1))
const between = (r, [a, b]) => a + r() * (b - a)

// hero: brawl.js fighter(s). centre: where the fight began (Lucius). open(x, z): may a foe stand there?
// spots: where the foes start (one per foe, the view picks walkable ones). w: a vows.js watcher (optional).
export function createArena(id, { hero, centre, open = () => true, spots = [], rand = Math.random, w = null, steady = false } = {}) {
  const def = FIGHTS[id]
  if (!def) throw new Error('No fight ' + id)
  const a = {
    id,
    def,
    t: 0,
    rand,
    w,
    open,
    steady,
    centre: { x: centre.x, z: centre.z },
    hero: { ...hero, hp: hero.max, cd: 0.6, iframe: -1, guard: -1, guardReady: 0, dodgeReady: 0, ateReady: 0 },
    foes: [],
    target: -1,
    phase: 0,
    status: 'play',
    ev: [],
    spots,
    stats: { dealt: 0, taken: 0, dodges: 0, clutch: 0, parries: 0, hitBy: 0, ate: 0 },
  }
  def.foes.forEach((f) => addFoe(a, f))
  return a
}
function spot(a, i) {
  const s = a.spots[i % Math.max(1, a.spots.length)]
  if (s) return { x: s.x, z: s.z }
  const ang = (i * 2.4) % (Math.PI * 2)
  return { x: a.centre.x + Math.sin(ang) * 6, z: a.centre.z + Math.cos(ang) * 6 }
}
function addFoe(a, kind) {
  const base = FOES[kind]
  const i = a.foes.length
  const at = spot(a, i)
  const f = { i, kind, ...base, moves: base.moves.slice(), x: at.x, z: at.z, yaw: 0, hp: base.max, cd: 1.2 + i * 0.5, next: a.t + base.first + i * 0.8, pace: 1, tele: null, open: -1, dash: null, chain: 0 }
  a.foes.push(f)
  a.ev.push({ type: 'add', i })
  return f
}
export const alive = (a) => a.foes.filter((f) => f.hp > 0)
export function windOf(a, m) {
  return Math.max(RULES.minWind, m.wind * (a.def.wind || 1) * (a.steady ? RULES.steady.wind : 1))
}
function hurtHero(a, d, kind = 'close') {
  if (a.steady) d = Math.max(1, Math.round(d * RULES.steady.dmg))
  if (d && a.w && !a.w.over) d = a.w.hurt(d, kind)
  d = Math.min(a.hero.hp, d)
  a.hero.hp -= d
  a.stats.taken += d
  return d
}
// Begin a special: fix its shape where it will land.
function cast(a, f, me, m) {
  const ang = Math.atan2(me.x - f.x, me.z - f.z)
  f.yaw = ang
  const t = { move: m, name: MOVES[m].name, sh: MOVES[m].sh, r: MOVES[m].r, r2: MOVES[m].r2, w: MOVES[m].w, parry: !!MOVES[m].parry, from: f.i }
  const M = MOVES[m]
  if (M.at === 'you') Object.assign(t, { x: me.x, z: me.z })
  else if (M.at === 'front') Object.assign(t, { x: f.x + Math.sin(ang) * 1.3, z: f.z + Math.cos(ang) * 1.3 })
  else Object.assign(t, { x: f.x, z: f.z })
  if (M.aim) t.a = ang
  t.start = a.t
  t.end = a.t + windOf(a, M) * (f.chain ? 0.75 : 1)
  f.tele = t
  a.w?.foeStrike?.(a.t)
  a.ev.push({ type: 'tele', i: f.i, tele: t })
}
function land(a, f, me) {
  const t = f.tele
  const M = MOVES[t.move]
  f.tele = null
  const inside = inShape(t, me.x, me.z)
  let hit = false,
    parried = false,
    dmg = 0
  if (t.parry && a.t <= a.hero.guard && (inside || dist(me, f) < 3.2)) {
    parried = true
    f.open = a.t + RULES.guard.open
    f.chain = 0
    a.stats.parries++
  } else if (inside && a.t > a.hero.iframe) {
    hit = true
    dmg = hurtHero(a, roll(a.rand, M.dmg), t.move === 'stone' ? 'missile' : 'close')
    a.stats.hitBy++
  } else if (inside || dist(me, t) < (t.r || 2) + 1.2) {
    // A near miss that a dodge caught at the last moment counts as a clutch dodge.
    if (a.t <= a.hero.iframe) a.stats.clutch++
  }
  if (M.lunge) {
    // He carries on down the line (stopped by walls and by Lucius if he is still in it).
    const reach = hit ? Math.max(0, Math.hypot(me.x - t.x, me.z - t.z) - 1) : t.r
    f.dash = { x0: f.x, z0: f.z, x1: t.x + Math.sin(t.a) * reach, z1: t.z + Math.cos(t.a) * reach, t0: a.t, dur: 0.28 }
  }
  a.ev.push({ type: 'land', i: f.i, tele: t, hit, dmg, parried })
  if (!parried && M.chain && f.chain < M.chain) {
    f.chain++
    f.chainMove = t.move
    f.chainAt = a.t + 0.35
  } else {
    f.chain = 0
    f.next = a.t + between(a.rand, f.every) * f.pace
  }
  if (a.hero.hp <= 0) end(a, 'lost')
}
function end(a, status) {
  if (a.status !== 'play') return
  a.status = status
  for (const f of a.foes) f.tele = null
  if (a.w && !a.w.over) a.result = a.w.end(status === 'won')
  a.ev.push({ type: status })
}
// Free a foe's step: walls (open) and the fighting ground.
function stepTo(a, f, x, z) {
  if (Math.hypot(x - a.centre.x, z - a.centre.z) > RULES.radius) return false
  // Never into Lucius (closer than a stride), unless he is already moving away from him.
  if (a.me && Math.hypot(x - a.me.x, z - a.me.z) < 1.05 && Math.hypot(x - a.me.x, z - a.me.z) < Math.hypot(f.x - a.me.x, f.z - a.me.z)) return false
  if (!a.open(x, z)) return false
  f.x = x
  f.z = z
  return true
}
function walk(a, f, gx, gz, dt) {
  const d = Math.hypot(gx - f.x, gz - f.z)
  if (d < 0.05) return false
  const sp = Math.min(d, f.walk * dt)
  const base = Math.atan2(gx - f.x, gz - f.z)
  for (const off of [0, 0.6, -0.6, 1.2, -1.2]) {
    const ang = base + off
    if (stepTo(a, f, f.x + Math.sin(ang) * sp, f.z + Math.cos(ang) * sp)) {
      f.yaw = ang
      return true
    }
  }
  return false
}
function phases(a) {
  const lead = a.foes[0]
  const list = a.def.phases || []
  while (a.phase < list.length && lead.hp <= lead.max * list[a.phase].at) {
    const ph = list[a.phase++]
    if (ph.moves && lead.hp > 0) lead.moves = ph.moves.slice()
    if (ph.pace) for (const f of a.foes) f.pace = ph.pace
    for (const k of ph.adds || []) addFoe(a, k).next = a.t + FOES[k].first
    a.ev.push({ type: 'phase', n: a.phase, say: ph.say || '' })
  }
}
// The fight's target: the tapped foe while he stands, else the nearest standing.
export function targetOf(a, me) {
  const t = a.foes[a.target]
  if (t?.hp > 0) return t
  let best = null
  for (const f of alive(a)) if (!best || dist(me, f) < dist(me, best)) best = f
  return best
}
// One step of the fight. me: where Lucius stands now ({x, z}); moving: he is walking (no blows while walking,
// as in the street fights). Returns the events since the last call (and clears them).
export function arenaTick(a, dt, me, { moving = false } = {}) {
  if (a.status !== 'play') return flush(a)
  a.t += dt
  a.me = me
  const H = a.hero
  if (dist(me, a.centre) > RULES.flee) {
    a.w?.event?.({ type: 'retreat', t: a.t })
    end(a, 'lost')
    a.fled = true
    return flush(a)
  }
  // Foes.
  const list = alive(a)
  for (const f of list) {
    if (f.dash) {
      const u = Math.min(1, (a.t - f.dash.t0) / f.dash.dur)
      const x = f.dash.x0 + (f.dash.x1 - f.dash.x0) * u,
        z = f.dash.z0 + (f.dash.z1 - f.dash.z0) * u
      if (!stepTo(a, f, x, z) || u >= 1) f.dash = null
      continue
    }
    if (f.tele) {
      if (a.t >= f.tele.end) land(a, f, me)
      if (a.status !== 'play') return flush(a)
      continue
    }
    if (a.t < f.open) continue // stunned after a parry
    if (f.chain && a.t >= f.chainAt) {
      cast(a, f, me, f.chainMove || f.moves[0])
      continue
    }
    const d = dist(me, f)
    // A special when it is due and Lucius is within its range.
    if (a.t >= f.next && f.moves.length) {
      const pool = f.moves.filter((m) => d <= (MOVES[m].range || (MOVES[m].at === 'you' ? 13 : MOVES[m].r + 0.6)))
      if (pool.length) {
        cast(a, f, me, pool[Math.floor(a.rand() * pool.length)])
        continue
      }
    }
    // Where he wants to stand: in reach, or at his distance (a thrower), or round Lucius's side (a flanker).
    let gx = me.x,
      gz = me.z,
      want = f.reach * 0.85
    // A thrower hangs back while his friends stand; alone, he closes and fights.
    const thrower = f.keep && list.length > 1
    if (thrower) want = f.keep
    if (f.flank) {
      const other = list.find((o) => o !== f)
      if (other) {
        const ang = Math.atan2(other.x - me.x, other.z - me.z) + Math.PI
        gx = me.x + Math.sin(ang) * want
        gz = me.z + Math.cos(ang) * want
        want = 0
      }
    }
    const dg = Math.hypot(gx - f.x, gz - f.z)
    if (dg > want + 0.15) {
      const k = (dg - want) / dg
      walk(a, f, f.x + (gx - f.x) * k, f.z + (gz - f.z) * k, dt)
    } else if (thrower && dg < want - 1.2) walk(a, f, f.x - (gx - f.x), f.z - (gz - f.z), dt)
    // Keep apart from each other.
    for (const o of list)
      if (o !== f && dist(o, f) < 1.2) {
        const ang = Math.atan2(f.x - o.x, f.z - o.z)
        stepTo(a, f, f.x + Math.sin(ang) * 0.05, f.z + Math.cos(ang) * 0.05)
      }
    f.yaw = Math.atan2(me.x - f.x, me.z - f.z)
    // An ordinary blow on his tick.
    f.cd -= dt
    if (f.cd <= 0 && dist(me, f) <= f.reach + 0.25) {
      f.cd = f.speed * TICK
      if (a.t <= H.iframe) continue
      const roll1 = {}
      let d0 = strike({ accuracy: f.acc, hit: f.hit }, { defence: H.defence, block: H.block }, a.rand, roll1)
      if (d0 && a.t <= H.guard) {
        d0 = Math.floor(d0 / 2)
        roll1.kind = 'block'
      }
      a.w?.foeStrike?.(a.t)
      const dmg = d0 ? hurtHero(a, d0) : 0
      a.ev.push({ type: 'blow', from: f.i, to: -1, dmg, kind: roll1.kind })
      if (H.hp <= 0) return end(a, 'lost'), flush(a)
    } else if (f.cd < 0) f.cd = 0
  }
  // Lucius's blow on his own tick.
  H.cd -= dt
  const tg = targetOf(a, me)
  if (tg && H.cd <= 0 && !moving && dist(me, tg) <= H.reach + 0.3) {
    H.cd = H.speed * TICK
    const open = a.t < tg.open
    const acc = a.w && !a.w.over ? a.w.mods().accuracy : 1
    const r1 = {}
    let d = strike({ accuracy: Math.round(H.accuracy * acc), hit: H.hit }, { defence: open ? Math.round(tg.def / 2) : tg.def }, a.rand, r1)
    if (d && open) d = Math.ceil(d * RULES.guard.openMul)
    d = Math.min(tg.hp, d)
    tg.hp -= d
    a.stats.dealt += d
    a.w?.heroStrike?.(a.t, { missile: !!H.missile, landed: d > 0 })
    a.ev.push({ type: 'blow', from: -1, to: tg.i, dmg: d, kind: r1.kind, open })
    if (tg.hp <= 0) {
      tg.tele = null
      tg.dash = null
      a.ev.push({ type: 'down', i: tg.i })
    }
    phases(a)
    if (!alive(a).length) end(a, 'won')
  } else if (H.cd < 0) H.cd = 0
  a.w?.tick?.(a.t)
  return flush(a)
}
function flush(a) {
  const out = a.ev
  a.ev = []
  return out
}
// Dodge. dir: the way he is moving ({x, z}, any length) or null. stamina: did stamina.js have enough?
// Returns the step to make ({dx, dz, dur}) or null on cooldown. The view moves Lucius (walls are its job).
export function arenaDodge(a, me, dir = null, stamina = true) {
  const D = RULES.dodge
  if (a.status !== 'play' || a.t < a.hero.dodgeReady) return null
  let dx = dir?.x || 0,
    dz = dir?.z || 0
  if (Math.hypot(dx, dz) < 0.1) {
    // Standing still: out of the nearest telegraph's way (sideways off a line), else back from the target.
    const live = a.foes.filter((f) => f.tele).map((f) => f.tele)
    const t = live.sort((p, q) => p.end - q.end)[0]
    if (t?.sh === 'line') {
      const side = (me.x - t.x) * Math.cos(t.a) - (me.z - t.z) * Math.sin(t.a)
      const s = side >= 0 ? 1 : -1
      dx = Math.cos(t.a) * s
      dz = -Math.sin(t.a) * s
    } else if (t?.sh === 'ring') {
      dx = t.x - me.x
      dz = t.z - me.z
    } else if (t && Math.hypot(me.x - t.x, me.z - t.z) > 0.6) {
      dx = me.x - t.x
      dz = me.z - t.z
    } else if (t) {
      // Aimed at his feet (a thrown stone): sideways to the thrower, towards the middle of the ground.
      const f = a.foes[t.from]
      const ux = me.x - f.x,
        uz = me.z - f.z
      dx = uz
      dz = -ux
      if (dx * (a.centre.x - me.x) + dz * (a.centre.z - me.z) < 0) (dx = -dx), (dz = -dz)
    } else {
      const f = targetOf(a, me)
      if (f) {
        dx = me.x - f.x
        dz = me.z - f.z
      }
    }
    if (Math.hypot(dx, dz) < 0.05) dx = 1
  }
  let n = Math.hypot(dx, dz)
  const far = stamina ? D.dist : D.tiredDist
  // Never off the fighting ground: a dodge that would leave it turns back in.
  if (Math.hypot(me.x + (dx / n) * far - a.centre.x, me.z + (dz / n) * far - a.centre.z) > RULES.radius) {
    dx = a.centre.x - me.x
    dz = a.centre.z - me.z
    n = Math.hypot(dx, dz) || 1
  }
  // Into a ring's middle: only as far as the middle.
  let k = far
  const ring = a.foes.find((f) => f.tele?.sh === 'ring')?.tele
  if (ring && !dir) k = Math.min(far, Math.max(0.5, Math.hypot(ring.x - me.x, ring.z - me.z) - 0.4))
  a.hero.iframe = a.t + (stamina ? D.iframes : D.tiredIframes)
  a.hero.dodgeReady = a.t + D.cool
  a.stats.dodges++
  a.w?.event?.({ type: 'dodge', t: a.t })
  a.ev.push({ type: 'dodge', tired: !stamina })
  return { dx: (dx / n) * k, dz: (dz / n) * k, dur: D.dur }
}
export function arenaGuard(a) {
  const G = RULES.guard
  if (a.status !== 'play' || a.t < a.hero.guardReady) return false
  a.hero.guard = a.t + G.window
  a.hero.guardReady = a.t + G.cool
  a.ev.push({ type: 'guard' })
  return true
}
// Eat on your feet: heals, but costs the next blow a moment. Returns the HP gained.
export function arenaEat(a, heal) {
  const H = a.hero
  if (a.status !== 'play' || !(heal > 0) || H.hp >= H.max || a.t < H.ateReady) return 0
  const was = H.hp
  H.hp = Math.min(H.max, H.hp + heal)
  H.cd = Math.max(H.cd, RULES.eat.delay)
  H.ateReady = a.t + RULES.eat.cool
  a.stats.ate++
  a.ev.push({ type: 'ate', hp: H.hp - was })
  return H.hp - was
}
// The tapped foe becomes the target. Returns true when he is a standing foe.
export function arenaTarget(a, i) {
  if (!(a.foes[i]?.hp > 0)) return false
  a.target = i
  return true
}
// Dev and tests: settle the fight now.
export function arenaSettle(a, status = 'won') {
  if (status === 'won') for (const f of a.foes) f.hp = 0
  else a.hero.hp = 0
  end(a, status)
  return flush(a)
}
// Brawling (or Missile) XP the fight pays: 2 per point of damage, as the Lemures and the old quest fights.
export const arenaXp = (a) => a.stats.dealt * 2
