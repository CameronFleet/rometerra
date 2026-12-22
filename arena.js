// Quest fights in the street, on the game's own combat (Cameron, 20 Dec 08:26: "It should match exactly what
// it's like when attacking enemies outside of quests. Dodging is simply a click to move the character away, like
// the Cacus boss fights. The enemies should do a combination of that and normal unavoidable attacks (that can
// miss)."). Pure rules, no DOM: a local fight link in the shape of the offline Cacus (boss-data.js localCacus),
// for several foes. field.js runs it exactly as it runs Cacus: patrol.startBoss(foe, link) sends 'fight' with
// Lucius's stats, his blows land on the 600 ms round with strike() when he is in reach, Eat sends 'eat', and the
// health and knock-down come back through patrol.bossHealth / bossDown. Each foe also:
//   - strikes Lucius with ordinary blows on his own round when in reach (rolled, they can miss, no dodging them);
//   - winds up telegraphed moves painted on the ground with Cacus's own telegraph (boss.js paintTele), which land
//     on whoever is still standing in the shape when they fill: tap or click away to step out.
// Walking out of a telegraph pays (F3, 21 Dec): the man is off balance for OPEN ms, and Lucius's blows on him then
// cannot miss and hit half as hard again. Standing in one costs a share of Lucius's health (the fight's `bite`).
// The street's own rivals (field.js) and the First Day's lesson run on these rules too: see streetFight() below.
// Fights have phases (the first foe's health crossing a share: new moves, a faster cadence, men who join).
import { inShape } from './foes.js'

export const ROUND = 600 // ms, the game's tick
export const STEADY = { dmg: 0.6, ms: 1.3 } // the steadier retry after two losses
export const RADIUS = 14 // foes keep to the ground round where the fight began
export const FLEE = 30 // Lucius further than this from it has walked away (a loss)
export const OPEN = 2400 // ms a man is off balance after a telegraph Lucius stood in and walked out of
export const OPEN_HIT = 1.5 // his blows then: never miss, half as hard again
export const WARN = 1800 // no telegraph anywhere gives less warning than this

// Moves, Cacus-style: sh/r/r2/w as inShape(); ms: the wind-up (Cacus's are 2.2-2.5 s); at: 'self' round the foe,
// 'front' a stride ahead of him, 'you' where Lucius stands when it starts; aim: turned at Lucius; lunge: he
// charges down the line as it lands; chain: casts again at once. k: how hard it lands, as a multiple of the
// fight's bite (a share of Lucius's full health). min: only when Lucius stands further off than this.
export const MOVES = {
  haymaker: { n: 'Haymaker', sh: 'cone', r: 3, w: 1.5, at: 'self', aim: true, ms: 2300, k: 1 },
  charge: { n: 'Shoulder charge', sh: 'line', r: 7, w: 1.8, at: 'self', aim: true, lunge: true, ms: 2300, k: 1, range: 8 },
  club: { n: 'Club swing', sh: 'cone', r: 3, w: 1.8, at: 'self', aim: true, ms: 2000, k: 1 },
  stone: { n: 'Thrown stone', sh: 'circle', r: 1.6, at: 'you', ms: 2000, k: 0.5, range: 13 },
  smash: { n: 'Overhead smash', sh: 'circle', r: 2.4, at: 'front', ms: 2200, k: 1.2 },
  sweep: { n: 'Pole sweep', sh: 'circle', r: 3.3, at: 'self', ms: 2200, k: 1 },
  grab: { n: 'Lunge and grab', sh: 'line', r: 6, w: 1.6, at: 'self', aim: true, lunge: true, ms: 2000, k: 1, range: 7 },
  slash: { n: 'Knife slash', sh: 'cone', r: 2.8, w: 1.6, at: 'self', aim: true, ms: 1800, k: 0.9 },
  coins: { n: 'Fistful of coin', sh: 'ring', r2: 1.9, r: 6, at: 'self', ms: 2100, k: 0.9 },
  dart: { n: 'Knife lunge', sh: 'line', r: 6.5, w: 1.5, at: 'self', aim: true, lunge: true, ms: 1800, k: 0.9, range: 7, chain: 1 },
  sack: { n: 'Sack of denarii', sh: 'circle', r: 2.5, at: 'front', ms: 2000, k: 1.25 },
  heavy: { n: 'Big swing', sh: 'circle', r: 2.3, at: 'front', ms: 2200, k: 1.1 },
  swing: { n: 'Wide swing', sh: 'cone', r: 2.8, w: 1.7, at: 'self', aim: true, ms: 2100, k: 1 },
  pelt: { n: 'Thrown stone', sh: 'circle', r: 1.6, at: 'you', ms: 2100, k: 0.8, range: 13, min: 3.2 },
  bash: { n: 'Shield bash', sh: 'line', r: 4.5, w: 1.7, at: 'self', aim: true, lunge: true, ms: 2000, k: 0.8, range: 5 },
}

// Foes: post: he stands his ground (a street rival). stones: he answers a slinger's shot with stones.
// look/kit the art.js person; acc/def/hit/max strike() stats; speed ticks between ordinary blows; walk m/s;
// keep: a thrower hangs back this far while his friends stand; flank: circles behind Lucius; every: ms between moves.
export const FOES = {
  ursus: { name: 'Ursus', level: 8, look: 'clodian', kit: { weapon: 'gloves' }, acc: 18, def: 13, hit: 4, speed: 4, reach: 1.7, max: 34, walk: 2.4, moves: ['haymaker'], every: [3000, 4000], first: 3000 },
  bassus: { name: 'Bassus', level: 11, look: 'clodian', kit: { weapon: 'gloves' }, acc: 35, def: 12, hit: 15, speed: 4, reach: 1.7, max: 32, walk: 2.6, moves: ['club', 'charge'], every: [3050, 4000], first: 2600 },
  big: { name: 'The big one', level: 12, look: 'porter', kit: {}, acc: 30, def: 10, hit: 14, speed: 5, reach: 1.8, max: 35, walk: 2, moves: ['smash'], every: [3400, 4350], first: 2000 },
  quiet: { name: 'The quiet one', level: 10, look: 'milonian', kit: {}, acc: 33, def: 12, hit: 14, speed: 5, reach: 1.6, max: 20, walk: 2.6, keep: 6.5, moves: ['stone'], every: [2850, 3800], first: 2200 },
  tough: { name: 'A Red tough', level: 13, look: 'clodian', kit: { weapon: 'indigo' }, acc: 32, def: 13, hit: 14, speed: 4, reach: 1.7, max: 31, walk: 2.5, moves: ['sweep', 'haymaker'], every: [3400, 4400], first: 2800 },
  brother: { name: 'His brother', level: 12, look: 'clodian', kit: { weapon: 'gloves' }, acc: 31, def: 12, hit: 13, speed: 4, reach: 1.7, max: 26, walk: 2.8, flank: true, moves: ['grab'], every: [3600, 4600], first: 3800 },
  thief: { name: 'The man with the sack', level: 22, look: 'fuller', kit: { weapon: 'pugio' }, acc: 46, def: 22, hit: 17, speed: 3, reach: 1.6, max: 96, walk: 3, moves: ['slash'], every: [2650, 3400], first: 2400 },
  tearer: { name: 'The man with the scraper', level: 6, look: 'porter', kit: {}, acc: 16, def: 10, hit: 4, speed: 4, reach: 1.7, max: 30, walk: 2.4, moves: ['swing'], every: [2200, 3000], first: 1800 },
  optio: { name: 'The optio', level: 10, look: 'levy', kit: { weapon: 'gladius' }, acc: 38, def: 14, hit: 16, speed: 4, reach: 1.8, max: 67, walk: 2.4, moves: ['heavy', 'bash'], every: [3250, 4200], first: 2800 },
}

// The fights the quests name. phases: when foe 0 falls to `at` of his health: moves, pace (x every), adds, say.
// slow: a multiplier on every wind-up (the first fight is the gentlest). bite: the share of Lucius's health a
// telegraph takes when he stands in it (0.1 in the First Day, 0.2 by Seven Copies, 0.3 or so from The Open Door). at: the fight's own ground.
// open: how long a man is off balance here, in ms (OPEN unless given): from the Appian Way on they recover sooner,
// hit harder and take more putting down, so that even a careful player can lose (22 Dec).
export const FIGHTS = {
  copies: {
    title: 'The man tearing them down',
    foes: ['tearer'],
    slow: 1.1,
    bite: 0.22,
    phases: [{ at: 0.5, moves: ['swing', 'smash'], pace: 0.9, say: 'He throws the scraper away and picks up the board.' }],
  },
  'red-crew': {
    title: 'Ursus on the Saturn steps',
    at: { x: -46, z: 1 }, // the foot of the steps, in the Forum (Aquila stands inside the door)
    foes: ['ursus'],
    slow: 1.15,
    bite: 0.32,
    phases: [{ at: 0.5, moves: ['haymaker', 'charge'], pace: 0.9, say: 'Ursus spits and lowers his head. He means to run you down.' }],
  },
  ambush: {
    title: 'Among the tombs of the Appian Way',
    foes: ['bassus', 'quiet'],
    slow: 1.05,
    bite: 0.27,
    open: 1400,
    phases: [{ at: 0.55, adds: ['big'], say: 'The big one stops watching and picks up a tomb-stone.' }],
  },
  crew: {
    title: 'The Red crew at the litters',
    foes: ['tough', 'brother'],
    slow: 1,
    bite: 0.37,
    open: 1500,
    phases: [{ at: 0.5, pace: 0.85, say: 'The tough grabs a litter pole. Keep them both in front of you.' }],
  },
  'vault-thief': {
    title: 'The man with the sack',
    foes: ['thief'],
    slow: 1,
    bite: 0.37,
    open: 1500,
    phases: [
      { at: 0.65, moves: ['slash', 'coins'], pace: 0.95, say: 'He tears the sack and flings coin. Close in: the ring is safe in the middle.' },
      { at: 0.3, moves: ['dart', 'sack', 'coins'], pace: 0.8, say: 'Cornered, he goes for you twice in a row.' },
    ],
  },
  optio: {
    title: 'Bout with the optio',
    foes: ['optio'],
    slow: 1.1,
    bite: 0.36,
    open: 1500,
    phases: [{ at: 0.5, pace: 0.85, say: 'The optio stops smiling. Faster now.' }],
  },
}

// ---- The street's own rivals (field.js): one man at his post, the same numbers and health as before (so the same
// XP and purse), and a wind-up or two by his level. lv: Lucius's Brawling. lesson: the First Day's cutpurse.
export const STREET_LEASH = 10 // Lucius further than this from him has broken away
export const biteAt = (lv) => (lv > 12 ? 0.27 : Math.min(0.32, 0.2 + 0.03 * (lv - 1)))
export function streetFight(e, lv, lesson = false) {
  const gap = Math.max(0, e.level - lv - 1)
  const moves = ['swing', 'pelt']
  if (e.level >= 6) moves.push('smash')
  if (e.level >= 12) moves.push('sweep')
  return {
    title: e.role,
    street: true,
    slow: lesson ? 1.25 : e.level <= 3 ? 1.1 : 1,
    bite: lesson ? 0.14 : biteAt(e.level),
    flee: STREET_LEASH,
    foes: [
      {
        name: e.role,
        level: e.level,
        acc: 8 + e.level + gap * 4,
        def: 5 + e.level + gap * 2,
        hit: lesson ? 2 : 2 + Math.floor(e.level / 2) + gap * 2,
        speed: 3,
        reach: 1.8,
        max: 4 + 2 * e.level + gap * 3,
        walk: 0,
        post: true,
        stones: true,
        moves,
        every: lesson ? [1000, 1500] : [1500, 2300],
        first: lesson ? 700 : 1000,
      },
    ],
  }
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const FOE_ID = 2000 // ids for field.js (turf keys are below 1000, Cacus is 1000)

// id: a FIGHTS key. hero: brawl.js fighter(s) (his health and his defence before he first attacks).
// id may also be a fight itself (streetFight). strike(att, def, random, hero) -> { dmg, kind } (the street's dice;
// hero: true for Lucius's own blow). scale(dmg) -> the damage he takes (a vow's protection). open(x, z): may a foe stand there?
export function createQuestFight(id, { hero, centre, spots = [], open = () => true, strike, scale = null, random = Math.random, steady = false, now = 0 }) {
  const def = typeof id === 'object' ? id : FIGHTS[id]
  if (!def) throw new Error('No fight ' + id)
  const q = {
    id,
    def,
    t: now,
    random,
    strike,
    scale,
    open,
    steady,
    centre: { x: centre.x, z: centre.z },
    spots,
    foes: [],
    you: { hp: hero.max, max: hero.max, stats: { acc: hero.accuracy, def: hero.defence, hit: hero.hit, speed: hero.speed, reach: hero.reach, block: hero.block || 0 }, fight: -1, cool: 0, eatAt: -1e9, missed: 0 },
    phase: 0,
    status: 'play',
    clock: 0,
    ev: [],
    stats: { dealt: 0, taken: 0, boomHits: 0, booms: 0, blowsTaken: 0, misses: 0, opens: 0 },
  }
  def.foes.forEach((k) => addFoe(q, k))
  return q
}
function addFoe(q, kind) {
  const b = typeof kind === 'object' ? kind : FOES[kind]
  const i = q.foes.length
  const s = q.spots[i % Math.max(1, q.spots.length)] || { x: q.centre.x + Math.sin(i * 2.4) * 6, z: q.centre.z + Math.cos(i * 2.4) * 6 }
  const f = { ...b, i, kind, id: FOE_ID + i, boss: true, human: true, x: s.x, z: s.z, yaw: 0, hp: b.max, moves: b.moves.slice(), pace: 1, next: q.t + b.first + i * 700, cd: 2 + i, tele: null, dash: null, chain: 0, open: 0 }
  q.foes.push(f)
  q.ev.push({ type: 'add', i })
  return f
}
export const standing = (q) => q.foes.filter((f) => f.hp > 0)
export const msOf = (q, m) => Math.round(m.ms * (q.def.slow || 1) * (q.steady ? STEADY.ms : 1))
export const isOpen = (q, f) => f.hp > 0 && q.t < f.open
// What a telegraph takes from a Lucius with this much full health, give or take a tenth.
export const biteOf = (q, m) => Math.max(1, Math.round(q.you.max * (q.def.bite || 0.3) * m.k * (0.9 + 0.2 * q.random())))
function hurt(q, d) {
  if (q.scale) d = Math.max(0, Math.round(q.scale(d)))
  if (q.steady && d) d = Math.max(1, Math.round(d * STEADY.dmg))
  d = Math.min(q.you.hp, d)
  q.you.hp -= d
  q.stats.taken += d
  q.ev.push({ type: 'hp', hp: q.you.hp, max: q.you.max })
  if (!q.you.hp) end(q, 'lost')
  return d
}
function end(q, status) {
  if (q.status !== 'play') return
  q.status = status
  for (const f of q.foes) f.tele = null
  q.ev.push({ type: status })
}
// The link field.js talks to (the same messages as the offline Cacus).
export function questSend(q, m) {
  if (q.status !== 'play') return
  if (m.t === 'fight') {
    const i = q.foes.findIndex((f) => f.id === m.k && f.hp > 0)
    if (i < 0) return
    if (Array.isArray(m.s)) {
      const [acc, def, hit, speed, reach, block] = m.s
      Object.assign(q.you.stats, { acc, def, hit, speed: Math.max(2, Math.min(6, speed || 3)), reach: reach || 1.6, block: block || 0 })
    }
    q.you.fight = i
    q.ev.push({ type: 'hp', hp: q.you.hp, max: q.you.max })
  } else if (m.t === 'flee') q.you.fight = -1
  else if (m.t === 'eat' && q.t - q.you.eatAt >= 1800 && q.you.hp < q.you.max) {
    q.you.eatAt = q.t
    q.you.hp = Math.min(q.you.max, q.you.hp + Math.max(0, Math.min(30, Math.round(Number(m.h) || 0))))
    q.you.cool = Math.max(q.you.cool, 2)
    q.ev.push({ type: 'hp', hp: q.you.hp, max: q.you.max })
  }
}
function cast(q, f, me, key) {
  const M = MOVES[key]
  const a = Math.atan2(me.x - f.x, me.z - f.z)
  f.yaw = a
  const t = { key, n: M.n, sh: M.sh, r: M.r, r2: M.r2, w: M.w, start: q.t }
  if (M.at === 'you') Object.assign(t, { x: me.x, z: me.z })
  else if (M.at === 'front') Object.assign(t, { x: f.x + Math.sin(a) * 1.3, z: f.z + Math.cos(a) * 1.3 })
  else Object.assign(t, { x: f.x, z: f.z })
  if (M.aim) t.a = a
  t.ms = Math.max(WARN, Math.round(msOf(q, M) * (f.chain ? 0.75 : 1)))
  t.warned = inShape(t, me.x, me.z) // was Lucius ever in it? (walking out of it pays)
  t.at = q.t + t.ms
  f.tele = t
  q.ev.push({ type: 'tele', i: f.i, tele: t })
}
function boom(q, f, me) {
  const t = f.tele
  const M = MOVES[t.key]
  f.tele = null
  const hit = inShape(t, me.x, me.z)
  q.stats.booms++
  let dmg = 0
  if (hit) {
    q.stats.boomHits++
    dmg = hurt(q, biteOf(q, M))
  }
  if (M.lunge) {
    const reach = hit ? Math.max(0, Math.hypot(me.x - t.x, me.z - t.z) - 1) : t.r
    f.dash = { x0: f.x, z0: f.z, x1: t.x + Math.sin(t.a) * reach, z1: t.z + Math.cos(t.a) * reach, t0: q.t, ms: 280 }
  }
  q.ev.push({ type: 'boom', i: f.i, tele: t, hit, dmg })
  if (M.chain && f.chain < M.chain) {
    f.chain++
    f.chainKey = t.key
    f.chainAt = q.t + 350
  } else {
    f.chain = 0
    f.next = q.t + (f.every[0] + q.random() * (f.every[1] - f.every[0])) * f.pace
    // He swung at a man who is no longer there: off balance, open to a sure, heavy blow.
    if (t.warned && !hit && q.status === 'play') {
      const ms = q.def.open || OPEN
      f.open = q.t + ms
      f.next = Math.max(f.next, f.open + 600)
      q.stats.opens++
      q.ev.push({ type: 'open', i: f.i, ms })
    }
  }
}
function stepTo(q, f, x, z, me) {
  if (Math.hypot(x - q.centre.x, z - q.centre.z) > RADIUS || !q.open(x, z)) return false
  const d1 = Math.hypot(x - me.x, z - me.z)
  if (d1 < 1.05 && d1 < dist(f, me)) return false
  f.x = x
  f.z = z
  return true
}
function walk(q, f, gx, gz, dt, me) {
  const d = Math.hypot(gx - f.x, gz - f.z)
  if (d < 0.05) return
  const sp = Math.min(d, (f.walk * dt) / 1000)
  const base = Math.atan2(gx - f.x, gz - f.z)
  for (const off of [0, 0.6, -0.6, 1.2, -1.2]) if (stepTo(q, f, f.x + Math.sin(base + off) * sp, f.z + Math.cos(base + off) * sp, me)) return
}
function phases(q) {
  const lead = q.foes[0],
    list = q.def.phases || []
  while (q.phase < list.length && lead.hp <= lead.max * list[q.phase].at) {
    const ph = list[q.phase++]
    if (ph.moves && lead.hp > 0) lead.moves = ph.moves.slice()
    if (ph.pace) for (const f of q.foes) f.pace = ph.pace
    for (const k of ph.adds || []) addFoe(q, k)
    q.ev.push({ type: 'phase', say: ph.say || '' })
  }
}
// One step (dt in ms). me: where Lucius stands. Returns the events since the last call.
export function questTick(q, dt, me) {
  if (q.status !== 'play') return flush(q)
  q.t += dt
  if (dist(me, q.centre) > (q.def.flee || FLEE)) {
    q.fled = true
    end(q, 'lost')
    return flush(q)
  }
  const live = standing(q)
  for (const f of live) {
    if (f.dash) {
      const u = Math.min(1, (q.t - f.dash.t0) / f.dash.ms)
      if (!stepTo(q, f, f.dash.x0 + (f.dash.x1 - f.dash.x0) * u, f.dash.z0 + (f.dash.z1 - f.dash.z0) * u, me) || u >= 1) f.dash = null
      continue
    }
    if (f.tele) {
      if (inShape(f.tele, me.x, me.z)) f.tele.warned = true
      if (q.t >= f.tele.at) boom(q, f, me)
      if (q.status !== 'play') return flush(q)
      continue
    }
    if (f.chain && q.t >= f.chainAt) {
      cast(q, f, me, f.chainKey)
      continue
    }
    if (isOpen(q, f)) continue
    const d = dist(me, f)
    if (q.t >= f.next) {
      const pool = f.moves.filter((k) => d >= (MOVES[k].min || 0) && d <= (MOVES[k].range || (MOVES[k].at === 'you' ? 13 : MOVES[k].r + 0.6)))
      if (pool.length) {
        cast(q, f, me, pool[Math.floor(q.random() * pool.length)])
        continue
      }
    }
    if (f.post) {
      f.yaw = Math.atan2(me.x - f.x, me.z - f.z)
      continue
    }
    // Where he wants to stand: in reach; a thrower hangs back while his friends stand; a flanker goes round.
    let gx = me.x,
      gz = me.z,
      want = f.reach * 0.85
    const thrower = f.keep && live.length > 1
    if (thrower) want = f.keep
    if (f.flank && live.length > 1) {
      const o = live.find((x) => x !== f)
      const a = Math.atan2(o.x - me.x, o.z - me.z) + Math.PI
      gx = me.x + Math.sin(a) * want
      gz = me.z + Math.cos(a) * want
      want = 0
    }
    const dg = Math.hypot(gx - f.x, gz - f.z)
    if (dg > want + 0.15) walk(q, f, f.x + ((gx - f.x) * (dg - want)) / dg, f.z + ((gz - f.z) * (dg - want)) / dg, dt, me)
    else if (thrower && dg < want - 1.2) walk(q, f, 2 * f.x - gx, 2 * f.z - gz, dt, me)
    for (const o of live)
      if (o !== f && dist(o, f) < 1.2) {
        const a = Math.atan2(f.x - o.x, f.z - o.z)
        stepTo(q, f, f.x + Math.sin(a) * 0.05, f.z + Math.cos(a) * 0.05, me)
      }
    f.yaw = Math.atan2(me.x - f.x, me.z - f.z)
  }
  // Ordinary blows on the 600 ms round, both ways, rolled with the street's dice.
  q.clock += dt
  while (q.clock >= ROUND && q.status === 'play') {
    q.clock -= ROUND
    const Y = q.you
    for (const f of standing(q)) {
      if (f.tele || f.dash || isOpen(q, f) || --f.cd > 0) continue
      const reach = f.stones && q.you.fight === f.i ? Math.max(f.reach, Y.stats.reach) : f.reach
      if (dist(me, f) > reach + 0.3) {
        f.cd = 1
        continue
      }
      f.cd = f.speed
      const r = q.strike({ acc: f.acc, hit: f.hit }, { def: Y.stats.def, block: Y.stats.block }, q.random, false)
      q.stats.blowsTaken++
      if (!r.dmg) q.stats.misses++
      q.ev.push({ type: 'fx', from: f.i, to: -1, dmg: r.dmg, kind: r.kind })
      if (r.dmg) hurt(q, r.dmg)
      if (q.status !== 'play') return flush(q)
    }
    if (Y.cool > 0) Y.cool--
    const tg = q.foes[Y.fight]
    if (!tg || tg.hp <= 0 || Y.cool > 0 || dist(me, tg) > Y.stats.reach + 0.6) continue
    // Off balance, he can't be missed; and Lucius never misses three times running.
    const open = isOpen(q, tg)
    const sure = open || Y.missed >= 2
    const r = q.strike({ acc: Y.stats.acc, hit: Y.stats.hit }, { def: sure ? 0 : tg.def }, q.random, true)
    if (sure && !r.dmg) Object.assign(r, { dmg: 1, kind: 'hit' })
    if (open) Object.assign(r, { dmg: Math.round(r.dmg * OPEN_HIT), kind: 'crit' })
    Y.missed = r.dmg ? 0 : Y.missed + 1
    Y.cool = Y.stats.speed
    const dmg = Math.min(tg.hp, r.dmg)
    tg.hp -= dmg
    q.stats.dealt += dmg
    q.ev.push({ type: 'fx', from: -1, to: tg.i, dmg, kind: r.kind, open })
    if (!tg.hp) {
      tg.tele = tg.dash = null
      Y.fight = -1
      q.ev.push({ type: 'down', i: tg.i })
    }
    phases(q)
    if (!standing(q).length) end(q, 'won')
  }
  return flush(q)
}
function flush(q) {
  const out = q.ev
  q.ev = []
  return out
}
// Where a careful player steps to leave a telegraph (the balance sim and the playtest bot), or null when clear.
export function stepOut(t, me, from) {
  if (!inShape(t, me.x, me.z)) return null
  let dx, dz, k
  if (t.sh === 'line') {
    const side = (me.x - t.x) * Math.cos(t.a) - (me.z - t.z) * Math.sin(t.a) >= 0 ? 1 : -1
    ;[dx, dz, k] = [Math.cos(t.a) * side, -Math.sin(t.a) * side, t.w / 2 + 0.8]
  } else if (t.sh === 'ring') {
    ;[dx, dz, k] = [t.x - me.x, t.z - me.z, Math.max(0.3, Math.hypot(t.x - me.x, t.z - me.z) - (t.r2 || 0) + 0.6)]
  } else if (Math.hypot(me.x - t.x, me.z - t.z) > 0.5) {
    ;[dx, dz, k] = [me.x - t.x, me.z - t.z, t.r - Math.hypot(me.x - t.x, me.z - t.z) + 0.8]
  } else {
    ;[dx, dz, k] = [me.z - from.z, -(me.x - from.x), t.r + 0.8]
  }
  const n = Math.hypot(dx, dz) || 1
  return { x: me.x + (dx / n) * k, z: me.z + (dz / n) * k }
}
// May Lucius go back to his man now? Not while a telegraph covers the ground beside him or the way there. (A blow
// winding up somewhere else is no reason to wait.)
export function safeBack(q, me, tg, reach = 1.6) {
  const d = dist(me, tg)
  const k = d > 0.01 ? Math.max(0, d - reach * 0.8) / d : 0
  for (const f of q.foes)
    if (f.tele && f.hp > 0)
      for (let i = 0; i <= 8; i++) if (inShape(f.tele, me.x + ((tg.x - me.x) * k * i) / 8, me.z + ((tg.z - me.z) * k * i) / 8)) return false
  return true
}
export const questXp = (q) => q.stats.dealt * 2
