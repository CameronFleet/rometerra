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
import { city, SCALE } from '../map/extent.js'
import { at as inCity } from '../city/city-turn.js'
import { inShape } from './foes.js'

export const ROUND = 600 // ms, the game's tick
export const STEADY = { dmg: 0.6, ms: 1.3, heat: 0 } // the steadier retry after two losses (heat: how much of a later phase's extra cost stays)
export const RADIUS = 14 // foes keep to the ground round where the fight began
export const FLEE = 30 // Lucius further than this from it has walked away (a loss)
export const OPEN = 2400 // ms a man is off balance after a telegraph Lucius stood in and walked out of
export const OPEN_HIT = 1.5 // his blows then: never miss, half as hard again
export const WARN = 1800 // no telegraph anywhere gives less warning than this
// What a safe spot assumes of the player (safeSpot below): this long to see the red, this pace, this far clear of it.
export const REACT = 600
export const STRIDE = 4.5
export const CLEAR = 0.3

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

// Waves: a move with more red after it, in the later phases. The first shape is a move above; each `then` is painted
// `after` ms later (its full warning runs from there) where a careless step would go. at: 'behind' or 'side' of Lucius
// (d metres off, either side); 'turn': from the man himself, swung round by d; 'you' with moved: at Lucius's feet, if
// he has stepped away since the wave began. Standing still, only the first one hits; stepping out, look for the ground
// that is clear of all of them. There always is some: see fair(). k: as in MOVES (his own, not the move's).
const chase = (n, k = 1.2) => ({ m: 'stone', n, at: 'you', moved: 1, after: 1300, k })
const behind = (n, k = 1.4) => ({ m: 'smash', n, at: 'behind', d: 2.8, after: 500, k })
const side = (n, k = 1.4) => ({ m: 'smash', n, at: 'side', d: 2.8, after: 500, k })
const turn = (n, k = 1.4) => ({ m: 'charge', n, at: 'turn', d: 1, after: 500, k })
export const WAVES = {
  'charge+': { first: 'charge', then: [side('Kicked bench', 1.2), chase('Thrown stool')] },
  'haymaker+': { first: 'haymaker', then: [behind('Kicked bench', 1.2), chase('Thrown stool')] },
  'club+': { first: 'club', then: [behind('Falling tomb-stone', 1.1), chase('Thrown club', 1)] },
  'rush+': { first: 'charge', then: [side('Falling tomb-stone', 1.1), chase('Thrown club', 1)] },
  'smash+': { first: 'smash', then: [turn('Rolling stone', 1.1)] },
  'sweep+': { first: 'sweep', then: [behind('Litter pole'), chase('Thrown brick')] },
  'pole+': { first: 'haymaker', then: [turn('Litter pole'), chase('Thrown brick')] },
  'grab+': { first: 'grab', then: [side('Tipped litter')] },
  'slash+': { first: 'slash', then: [behind('Sack of denarii', 1), chase('Thrown knife', 0.7)] },
  'sack+': { first: 'sack', then: [turn('Knife lunge', 1), chase('Thrown knife', 0.7)] },
  'heavy+': { first: 'heavy', then: [turn('Shield rush'), chase('Thrown javelin')] },
  'bash+': { first: 'bash', then: [side('Big swing'), chase('Thrown javelin')] },
}
const moveOf = (key) => MOVES[WAVES[key]?.first || key]

// Foes: post: he stands his ground (a street rival). stones: he answers a slinger's shot with stones.
// look/kit the art.js person; acc/def/hit/max strike() stats; speed ticks between ordinary blows; walk m/s;
// keep: a thrower hangs back this far while his friends stand; flank: circles behind Lucius; every: ms between moves.
export const FOES = {
  ursus: { name: 'Ursus', level: 8, look: 'clodian:ursus', kit: { weapon: 'gloves' }, acc: 18, def: 13, hit: 4, speed: 4, reach: 1.7, max: 34, walk: 2.4, moves: ['haymaker'], every: [3000, 4000], first: 3000 },
  bassus: { name: 'Bassus', level: 11, look: 'clodian:bassus', kit: { weapon: 'gloves' }, acc: 17, def: 12, hit: 5, speed: 4, reach: 1.7, max: 26, walk: 2.6, moves: ['club', 'charge'], every: [3800, 5000], first: 2600 },
  big: { name: 'The big one', level: 12, look: 'porter', kit: {}, acc: 12, def: 10, hit: 4, speed: 5, reach: 1.8, max: 28, walk: 2, moves: ['smash'], every: [4800, 6000], first: 2000 },
  quiet: { name: 'The quiet one', level: 10, look: 'milonian', kit: {}, acc: 15, def: 12, hit: 4, speed: 5, reach: 1.6, max: 16, walk: 2.6, keep: 6.5, moves: ['stone'], every: [6000, 7500], first: 2200 },
  tough: { name: 'A Red tough', level: 13, look: 'clodian', kit: { weapon: 'indigo' }, acc: 18, def: 13, hit: 6, speed: 4, reach: 1.7, max: 26, walk: 2.5, moves: ['sweep', 'haymaker'], every: [3900, 5000], first: 2800 },
  brother: { name: 'His brother', level: 12, look: 'clodian:brother', kit: { weapon: 'gloves' }, acc: 17, def: 12, hit: 5, speed: 4, reach: 1.7, max: 22, walk: 2.8, flank: true, moves: ['grab'], every: [4200, 5300], first: 3800 },
  thief: { name: 'The man with the sack', level: 22, look: 'fuller', kit: { weapon: 'pugio' }, acc: 28, def: 22, hit: 8, speed: 3, reach: 1.6, max: 96, walk: 3, moves: ['slash'], every: [3200, 4100], first: 2400 },
  tearer: { name: 'The man with the scraper', level: 6, look: 'porter', kit: {}, acc: 16, def: 10, hit: 4, speed: 4, reach: 1.7, max: 30, walk: 2.4, moves: ['swing'], every: [2200, 3000], first: 1800 },
  optio: { name: 'The optio', level: 10, look: 'levy', kit: { weapon: 'gladius' }, acc: 20, def: 14, hit: 6, speed: 4, reach: 1.8, max: 56, walk: 2.4, moves: ['heavy', 'bash'], every: [3400, 4400], first: 2800 },
}

// The fights the quests name. phases: when foe 0 falls to `at` of his health: moves, pace (x every), adds, say; also:
// other men's new moves, by kind; heat: standing in the red costs this many times the bite from here on. fair: no red is painted that leaves Lucius no clear ground in reach (fair() below).
// slow: a multiplier on every wind-up (the first fight is the gentlest). bite: the share of Lucius's health a
// telegraph takes when he stands in it (0.1 in the First Day, 0.2 by Seven Copies, 0.3 or so from The Open Door). at: the fight's own ground.
export const FIGHTS = {
  copies: {
    title: 'The man tearing them down',
    ...(SCALE > 1 && { at: { x: -18.5, z: -32.6 } }), // on the open ground before the Rostra: the notices went up on the platform
    foes: ['tearer'],
    slow: 1.1,
    bite: 0.22,
    phases: [{ at: 0.5, moves: ['swing', 'smash'], pace: 0.9, say: 'He throws the scraper away and picks up the board.' }],
  },
  'red-crew': {
    fair: true,
    title: 'Ursus on the Saturn steps',
    at: inCity(-46, 1), // the foot of the steps, in the Forum (Aquila stands inside the door)
    foes: ['ursus'],
    slow: 1.15,
    bite: 0.32,
    phases: [{ at: 0.85, moves: ['haymaker+', 'charge+'], pace: 1.1, heat: 1.9, say: 'Ursus spits and lowers his head. He means to run you down.' }],
  },
  ambush: {
    fair: true,
    title: 'Among the tombs of the Appian Way',
    foes: ['bassus', 'quiet'],
    slow: 1.05,
    bite: 0.24,
    phases: [{ at: 0.7, moves: ['club+', 'rush+'], heat: 2.55, adds: ['big'], also: { big: ['smash+'] }, say: 'The big one stops watching and picks up a tomb-stone.' }],
  },
  crew: {
    fair: true,
    title: 'The Red crew at the litters',
    foes: ['tough', 'brother'],
    slow: 1,
    bite: 0.31,
    phases: [{ at: 0.8, moves: ['sweep+', 'pole+'], also: { brother: ['grab+'] }, pace: 0.85, heat: 1.75, say: 'The tough grabs a litter pole. Keep them both in front of you.' }],
  },
  'vault-thief': {
    fair: true,
    title: 'The man with the sack',
    foes: ['thief'],
    slow: 1,
    bite: 0.25,
    phases: [
      { at: 0.8, moves: ['slash+', 'coins'], pace: 0.9, heat: 2.4, say: 'He tears the sack and flings coin. Close in: the ring is safe in the middle.' },
      { at: 0.45, moves: ['dart', 'sack+', 'slash+'], pace: 0.8, heat: 2.4, say: 'Cornered, he goes for you twice in a row.' },
    ],
  },
  optio: {
    fair: true,
    title: 'Bout with the optio',
    foes: ['optio'],
    slow: 1.1,
    bite: 0.33,
    phases: [{ at: 0.65, moves: ['heavy+', 'bash+'], pace: 1, heat: 1.7, say: 'The optio stops smiling. Faster now.' }],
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
export function createQuestFight(id, { hero, centre, spots = [], open = () => true, strike, scale = null, random = Math.random, steady = false, now = 0, phase = 0 }) {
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
    heat: 1,
    status: 'play',
    clock: 0,
    ev: [],
    stats: { dealt: 0, taken: 0, boomHits: 0, booms: 0, blowsTaken: 0, misses: 0, opens: 0 },
  }
  def.foes.forEach((k) => addFoe(q, k))
  // A story retry replays the normal threshold changes, including adds and pace.
  if (phase && def.phases?.[phase - 1]) {
    q.foes[0].hp = Math.floor(q.foes[0].max * def.phases[phase - 1].at)
    phases(q)
  }
  return q
}
function addFoe(q, kind) {
  const b = typeof kind === 'object' ? kind : FOES[kind]
  const i = q.foes.length
  const s = q.spots[i % Math.max(1, q.spots.length)] || { x: q.centre.x + Math.sin(i * 2.4) * 6, z: q.centre.z + Math.cos(i * 2.4) * 6 }
  const f = { ...b, i, kind, id: FOE_ID + i, boss: true, human: true, x: s.x, z: s.z, yaw: 0, hp: b.max, moves: b.moves.slice(), pace: 1, next: q.t + b.first + i * 700, cd: 2 + i, tele: null, more: [], wave: null, dash: null, chain: 0, open: 0 }
  q.foes.push(f)
  q.ev.push({ type: 'add', i })
  return f
}
// All the red on the ground.
export const shapesOf = (q) => q.foes.flatMap((f) => (f.hp > 0 ? (f.tele ? [f.tele, ...f.more] : f.more) : []))
export function calm(f) {
  f.tele = f.wave = null
  f.more = []
}
export const standing = (q) => q.foes.filter((f) => f.hp > 0)
export const msOf = (q, m) => Math.round(m.ms * (q.def.slow || 1) * (q.steady ? STEADY.ms : 1))
export const isOpen = (q, f) => f.hp > 0 && q.t < f.open
// What a telegraph takes from a Lucius with this much full health, give or take a tenth.
// heat: a later phase's red costs this many times as much (FIGHTS phases); the steadier try takes that off again.
export const heatOf = (q) => 1 + (q.heat - 1) * (q.steady ? STEADY.heat : 1)
export const biteOf = (q, m) => Math.max(1, Math.round(q.you.max * (q.def.bite || 0.3) * heatOf(q) * m.k * (0.9 + 0.2 * q.random())))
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
  for (const f of q.foes) calm(f)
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
// One shape of a move, painted now. place: a wave's own placing (see WAVES), else the move's.
function shape(q, f, me, key, place, side = 1) {
  const M = MOVES[key]
  const a = Math.atan2(me.x - f.x, me.z - f.z)
  const t = { key, k: place?.k || M.k, n: place?.n || M.n, sh: M.sh, r: M.r, r2: M.r2, w: M.w, start: q.t }
  const at = place?.at || M.at
  if (at === 'you') Object.assign(t, { x: me.x, z: me.z })
  else if (at === 'front') Object.assign(t, { x: f.x + Math.sin(a) * 1.3, z: f.z + Math.cos(a) * 1.3 })
  else if (at === 'behind' || at === 'side') {
    const b = at === 'side' ? a + (side * Math.PI) / 2 : a
    Object.assign(t, { x: me.x + Math.sin(b) * place.d, z: me.z + Math.cos(b) * place.d })
  } else Object.assign(t, { x: f.x, z: f.z })
  if (M.aim) t.a = at === 'turn' ? a + side * place.d : a
  t.ms = Math.max(WARN, Math.round(msOf(q, M) * (f.chain ? 0.75 : 1)))
  t.at = q.t + t.ms
  t.warned = inShape(t, me.x, me.z) // was Lucius ever in it? (walking out of it pays)
  return t
}
// (REACT and a little more: he may be walking the wrong way when it appears.)
// May this shape be painted now? Only if that leaves Lucius a spot clear of all the red that he can still reach.
const fair = (q, me, t) => !q.def.fair || !!safeSpot(q, me, { shapes: [...shapesOf(q), t], react: REACT + 400 })
function cast(q, f, me, key) {
  const W = WAVES[key]
  const t = shape(q, f, me, W?.first || key)
  if (!fair(q, me, t)) return false
  f.yaw = Math.atan2(me.x - f.x, me.z - f.z)
  f.tele = t
  f.wave = { left: (W?.then || []).map((x) => ({ ...x, due: q.t + x.after })), from: { x: me.x, z: me.z }, warned: false, hit: false }
  q.ev.push({ type: 'tele', i: f.i, n: 0, tele: t })
  return true
}
// A man's wave: paint what is due, land what is full, and when all of it is down, count the cost.
function wave(q, f, me) {
  const W = f.wave
  for (const x of W.left.filter((x) => q.t >= x.due)) {
    const s = q.random() < 0.5 ? 1 : -1
    const t = !(x.moved && dist(me, W.from) < x.moved) && [s, -s].map((side) => shape(q, f, me, x.m, x, side)).find((t) => fair(q, me, t))
    if (t) {
      f.more.push(t)
      q.ev.push({ type: 'tele', i: f.i, n: 1, tele: t })
    }
    // No fair place for it: he looks again for a moment, then lets it go.
    if (t || q.t > x.due + 400) W.left.splice(W.left.indexOf(x), 1)
  }
  for (const t of [f.tele, ...f.more]) {
    if (!t) continue
    if (inShape(t, me.x, me.z)) t.warned = true
    if (q.t < t.at) continue
    boom(q, f, me, t)
    if (q.status !== 'play') return
  }
  if (f.tele || f.more.length || W.left.length) return
  f.wave = null
  const M = MOVES[W.key]
  if (M.chain && f.chain < M.chain) {
    f.chain++
    f.chainKey = W.key
    f.chainAt = q.t + 350
    return
  }
  f.chain = 0
  f.next = q.t + (f.every[0] + q.random() * (f.every[1] - f.every[0])) * f.pace
  // He swung at a man who is no longer there: off balance, open to a sure, heavy blow.
  if (W.warned && !W.hit) {
    f.open = q.t + OPEN
    f.next = Math.max(f.next, f.open + 600)
    q.stats.opens++
    q.ev.push({ type: 'open', i: f.i, ms: OPEN })
  }
}
function boom(q, f, me, t) {
  const M = MOVES[t.key]
  const first = t === f.tele
  if (first) f.tele = null
  else f.more = f.more.filter((x) => x !== t)
  const under = inShape(t, me.x, me.z), share = under ? (q.guard?.(t) ?? 1) : 1, held = share < 0.5, hit = under && !held // games (held: on a murmillo's shield, bout-types.js)
  q.stats.booms++
  let dmg = 0
  const W = f.wave
  W.warned ||= t.warned
  if (hit) {
    W.hit = true
    q.stats.boomHits++
    dmg = hurt(q, Math.round(biteOf(q, t) * share))
  } else if (held) dmg = hurt(q, Math.max(1, Math.round(biteOf(q, t) * share))) // games
  if (first) W.key = t.key
  if (first && M.lunge) {
    const reach = under ? Math.max(0, Math.hypot(me.x - t.x, me.z - t.z) - 1) : t.r
    f.dash = { x0: f.x, z0: f.z, x1: t.x + Math.sin(t.a) * reach, z1: t.z + Math.cos(t.a) * reach, t0: q.t, ms: 280 }
  }
  q.ev.push({ type: 'boom', i: f.i, n: first ? 0 : 1, tele: t, hit, dmg, ...(held && { held }) })
}
function stepTo(q, f, x, z, me) {
  if (Math.hypot(x - q.centre.x, z - q.centre.z) > (q.def.radius || RADIUS) || !q.open(x, z)) return false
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
// He keeps his face to Lucius: at once in the street; a man of the arena turns no faster than `turn` (radians a second),
// so his shield has a front, and Lucius can get round it (bout.js).
function face(f, me, dt) {
  const to = Math.atan2(me.x - f.x, me.z - f.z)
  if (!f.turn) return void (f.yaw = to)
  const off = Math.atan2(Math.sin(to - f.yaw), Math.cos(to - f.yaw)), most = (f.turn * dt) / 1000
  f.yaw += Math.max(-most, Math.min(most, off))
}
function phases(q) {
  const lead = q.foes[0],
    list = q.def.phases || []
  while (q.phase < list.length && lead.hp <= lead.max * list[q.phase].at) {
    const ph = list[q.phase++]
    if (ph.moves && lead.hp > 0) lead.moves = ph.moves.slice()
    if (ph.heat) q.heat = ph.heat
    if (ph.pace) for (const f of q.foes) f.pace = ph.pace
    for (const k of ph.adds || []) addFoe(q, k)
    for (const f of q.foes) if (ph.also?.[f.kind]) f.moves = ph.also[f.kind].slice()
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
    if (f.wave && f.dash) wave(q, f, me)
    if (q.status !== 'play') return flush(q)
    if (f.dash) {
      const u = Math.min(1, (q.t - f.dash.t0) / f.dash.ms)
      if (!stepTo(q, f, f.dash.x0 + (f.dash.x1 - f.dash.x0) * u, f.dash.z0 + (f.dash.z1 - f.dash.z0) * u, me) || u >= 1) f.dash = null
      continue
    }
    if (f.wave) {
      wave(q, f, me)
      if (q.status !== 'play') return flush(q)
      continue
    }
    if (f.chain && q.t >= f.chainAt) {
      if (!cast(q, f, me, f.chainKey)) f.chainAt = q.t + 200
      continue
    }
    if (isOpen(q, f)) continue
    const d = dist(me, f)
    if (q.t >= f.next) {
      const pool = f.moves.filter((k) => d >= (moveOf(k).min || 0) && d <= (moveOf(k).range || (moveOf(k).at === 'you' ? 13 : moveOf(k).r + 0.6)))
      if (pool.length) {
        if (cast(q, f, me, pool[Math.floor(q.random() * pool.length)])) continue
        f.next = q.t + 200 // no clear ground left for Lucius just now: he waits
      }
    }
    if (f.post) {
      face(f, me, dt)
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
    face(f, me, dt)
  }
  // Ordinary blows on the 600 ms round, both ways, rolled with the street's dice.
  q.clock += dt
  while (q.clock >= ROUND && q.status === 'play') {
    q.clock -= ROUND
    const Y = q.you
    for (const f of standing(q)) {
      if (f.wave || f.dash || isOpen(q, f) || --f.cd > 0) continue
      const reach = (f.stones && q.you.fight === f.i ? Math.max(f.reach, Y.stats.reach) : f.reach) + (q.back ? 1.8 : 0) // (back: he has turned his back on a man of the arena, bout.js)
      if (dist(me, f) > reach + 0.3) {
        f.cd = 1
        continue
      }
      f.cd = f.speed
      const r = q.strike({ acc: f.acc, hit: f.hit }, { def: Y.stats.def, block: Y.stats.block }, q.random, false, f)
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
    const r = q.strike({ acc: Y.stats.acc, hit: Y.stats.hit }, { def: sure ? 0 : tg.def }, q.random, true, tg, open)
    if (sure && !r.dmg && r.kind !== 'block') Object.assign(r, { dmg: 1, kind: 'hit' })
    if (open) Object.assign(r, { dmg: Math.round(r.dmg * OPEN_HIT), kind: 'crit' })
    Y.missed = r.dmg ? 0 : Y.missed + 1
    Y.cool = Y.stats.speed
    const dmg = Math.min(tg.hp - (tg.yields || 0), r.dmg) // (yields: a man of the arena raises his finger sooner than fall)
    tg.hp -= dmg
    q.stats.dealt += dmg
    q.ev.push({ type: 'fx', from: -1, to: tg.i, dmg, kind: r.kind, open, round: !!r.round, ...(r.long && { long: true }) })
    if (!tg.hp) {
      calm(tg)
      tg.dash = null
      Y.fight = -1
      q.ev.push({ type: 'down', i: tg.i })
    }
    phases(q)
    if (tg.yields && tg.hp <= tg.yields) end(q, 'finger')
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
// How far a point is from the red of a shape (0 inside it).
export function gap(s, x, z) {
  if (inShape(s, x, z)) return 0
  const dx = x - s.x,
    dz = z - s.z,
    d = Math.hypot(dx, dz)
  if (s.sh === 'circle') return d - s.r
  if (s.sh === 'ring') return d > s.r ? d - s.r : (s.r2 || 0) - d
  if (s.sh === 'line') {
    const along = dx * Math.sin(s.a) + dz * Math.cos(s.a),
      across = Math.abs(dx * Math.cos(s.a) - dz * Math.sin(s.a))
    return Math.hypot(Math.max(0, -along, along - s.r), Math.max(0, across - s.w / 2))
  }
  const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - s.a), Math.cos(Math.atan2(dx, dz) - s.a)))
  if (off <= s.w / 2) return d - s.r
  // Beside the cone: the nearest point of its straight edge.
  const on = Math.min(s.r, Math.max(0, d * Math.cos(off - s.w / 2)))
  return Math.hypot(d * Math.cos(off - s.w / 2) - on, d * Math.sin(off - s.w / 2))
}
// The nearest paving stone clear of all the red (by CLEAR on every side) that Lucius can walk to in time: REACT ms to
// see it, STRIDE m/s, round walls, and out of each shape on the way before it lands. Null if there is none.
// path: the stones on the way there.
// The fights use it to hold back red that would leave nowhere to go; the sims and playtest bots, to choose a step.
export function safeSpot(q, me, { shapes = shapesOf(q), react = REACT, reach = 7 } = {}) {
  const clear = (x, z) => shapes.every((s) => gap(s, x, z) >= CLEAR)
  const men = q.foes.filter((f) => f.hp > 0)
  // On from one stone to the next: when he steps off, how long he has walked, and whether he was caught on the way.
  const inTime = (ax, az, bx, bz, from, to) => {
    for (let i = 0; i <= 4; i++) {
      const x = ax + ((bx - ax) * i) / 4,
        z = az + ((bz - az) * i) / 4,
        t = q.t + react + ((from + ((to - from) * i) / 4) / STRIDE) * 1000
      if (shapes.some((s) => t >= s.at && inShape(s, x, z))) return false
    }
    return true
  }
  const done = new Set()
  const open = []
  const cx = Math.round(me.x),
    cz = Math.round(me.z)
  for (let x = cx - 1; x <= cx + 1; x++)
    for (let z = cz - 1; z <= cz + 1; z++) {
      const d = Math.hypot(x - me.x, z - me.z)
      if (d < 1 && q.open(x, z) && inTime(me.x, me.z, x, z, 0, d)) open.push({ x, z, d, path: [{ x, z }] })
    }
  while (open.length) {
    let k = 0
    for (let i = 1; i < open.length; i++) if (open[i].d < open[k].d) k = i
    const c = open.splice(k, 1)[0]
    const id = c.x + ',' + c.z
    if (done.has(id)) continue
    done.add(id)
    if (clear(c.x, c.z) && men.every((f) => dist(f, c) > 0.8) && dist(c, q.centre) < (q.def.flee || FLEE) - 1) return { x: c.x, z: c.z, path: c.path, ms: react + (c.d / STRIDE) * 1000 }
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        const x = c.x + dx,
          z = c.z + dz,
          d = c.d + Math.hypot(dx, dz)
        if ((!dx && !dz) || d > reach || done.has(x + ',' + z)) continue
        if (!q.open(x, z) || !q.open(x, c.z) || !q.open(c.x, z) || !inTime(c.x, c.z, x, z, c.d, d)) continue
        open.push({ x, z, d, path: [...c.path, { x, z }] })
      }
  }
  return null
}
// May Lucius go back to his man now? Not while a telegraph covers the ground beside him or the way there. (A blow
// winding up somewhere else is no reason to wait.)
export function safeBack(q, me, tg, reach = 1.6) {
  const d = dist(me, tg)
  const k = d > 0.01 ? Math.max(0, d - reach * 0.8) / d : 0
  for (const s of shapesOf(q)) for (let i = 0; i <= 8; i++) if (inShape(s, me.x + ((tg.x - me.x) * k * i) / 8, me.z + ((tg.z - me.z) * k * i) / 8)) return false
  return true
}
// Walk `far` metres along a safe spot's path (the sims and tests).
export function stroll(me, path, far) {
  while (path.length && far > 0) {
    const [to] = path
    const d = dist(me, to)
    if (d <= far) {
      Object.assign(me, to)
      path.shift()
    } else {
      me.x += ((to.x - me.x) * far) / d
      me.z += ((to.z - me.z) * far) / d
    }
    far -= d
  }
}
export const questXp = (q) => q.stats.dealt * 2
