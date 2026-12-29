// A bout in the Colosseum: the street's own fight (arena.js: automatic blows, red to walk out of, the man off balance
// after it) with what the sand adds. Pure rules, no DOM: bout-view.js draws it, tests/bout-sim.js plays it by the hundred.
//   - Lent kit. Three styles, for Lucius and for his man; neither gear nor level decides anything.
//   - A man has a front: he turns only so fast (arena.js face), and a big shield stops what comes from there.
//   - The crowd, 0 to 100. It likes variety, nerve and a man in trouble who comes back; it yawns at repeats.
//   - The salute: with his man off balance, Lucius gives the opening away and gives it to the crowd instead.
//   - Bread: when they love him they throw it. It is the only food on the sand.
//   - After the turn (half his health) they shout for what they want to see: worth more than anything, for a while.
//   - The finger: his man never falls, he asks. Let him stand, or take the win. Nobody dies here.
//   - Losing: with the crowd on his side he walks out, else he leaves on a door.
// What a player decides, about every seven seconds: how long to stay in the red, on which side of the man to step out of it,
// and what the opening is for (a blow now, or the crowd, which is bread, the purse, and mercy).
import { MOVES, WAVES, OPEN, createQuestFight, questTick, questSend, isOpen, shapesOf, calm, gap } from './arena.js'
import { inShape } from './foes.js'
import { strike } from './brawl.js'
import { NET, NETWAY, DRAG, netBefore, netAfter, netted } from './bout-net.js'
import { TYPES, TYPEWAYS, TYPESAY, HELD, HALF_UP, ANSWER, CHARGE, LONG, own, ownTick, brace, throwNet, charge, shove, fetching } from './bout-types.js'

export const HALF = [29.4, 17.4] // the sand he can use: half-axes, a step inside the wall (great.js colosseum)
export const onSand = (u, v, r = 0) => Math.hypot(u / (HALF[0] - r), v / (HALF[1] - r)) <= 1

// ---- The styles. The same table for both men; `foe` is what a man of the arena does with it.
// turn: radians a second. guard: how often his front stops an ordinary blow. toll: how much of the red he feels.
export const STYLES = {
  samnite: {
    name: 'Samnite', gear: 'Big shield, short sword', beats: 'gaul', loses: 'thracian',
    acc: 24, def: 19, hit: 8, speed: 3, reach: 1.6, guard: 0.36, toll: 1.04, max: 78, pace: 0.92, shoves: true,
    kit: { weapon: 'gladius', shield: 'scutum', head: 'galea', legs: 'greaves' },
  },
  gaul: {
    name: 'Gaul', gear: 'Long sword, long reach', beats: 'thracian', loses: 'samnite',
    acc: 24, def: 18, hit: 12, speed: 4, reach: 3, guard: 0.12, toll: 1, max: 86,
    kit: { weapon: 'gladius', head: 'coolus', hands: 'guards' }, long: 1.5,
  },
  thracian: {
    name: 'Thracian', gear: 'Curved blade, small shield', beats: 'samnite', loses: 'gaul',
    acc: 25, def: 19, hit: 4.4, speed: 2, reach: 1.6, guard: 0.14, toll: 0.96, max: 73, pace: 1.2,
    kit: { weapon: 'pugio', shield: 'parma', head: 'montefortino', legs: 'greaves' }, curved: true, flanks: true,
  },
  ...TYPES,
  retiarius: NET,
}
export const styleOf = (k) => STYLES[k] || STYLES.samnite
export const beats = (a, b) => styleOf(a).beats === b
// 'good', 'even' or 'bad' for the one who fights as `a` against `b`.
export const match = (a, b) => (beats(a, b) ? 'good' : beats(b, a) ? 'bad' : 'even')

// ---- The moves of the arena, beside the street's (arena.js reads both from the one table).
Object.assign(MOVES, {
  shieldrush: { n: 'Shield rush', sh: 'line', r: 6.5, w: 1.9, at: 'self', aim: true, lunge: true, ms: 2200, k: 1, range: 8 },
  shortcut: { n: 'Short cut', sh: 'cone', r: 3, w: 1.9, at: 'self', aim: true, ms: 2000, k: 0.85 },
  greatsweep: { n: 'Great sweep', sh: 'circle', r: 4.3, at: 'self', ms: 2400, k: 1.1 },
  sweepover: { n: 'Great sweep', sh: 'ring', r2: 1.25, r: 4.3, at: 'self', ms: 2400, k: 1.1 }, // against a big shield: step right in, under it
  widesweep: { n: 'And again', sh: 'circle', r: 4.7, at: 'self', ms: 2500, k: 1.1 },
  shove: { n: 'Shove', sh: 'line', r: 4.2, w: 2.2, at: 'self', aim: true, lunge: true, ms: 1850, k: 1, range: 4.4 },
  feint: { n: 'Hook', sh: 'cone', r: 3, w: 1.9, at: 'self', aim: true, ms: 1900, k: 0.7 }, // he never lands it: boutTick
  longchop: { n: 'Long chop', sh: 'line', r: 5.4, w: 1.7, at: 'self', aim: true, ms: 2100, k: 1 },
  hook: { n: 'Hook', sh: 'cone', r: 3, w: 1.9, at: 'self', aim: true, ms: 1900, k: 0.7, chain: 1 },
  leap: { n: 'Leaping cut', sh: 'line', r: 6, w: 1.6, at: 'self', aim: true, lunge: true, ms: 1900, k: 0.8, range: 7 },
})
const then = {
  sand: (after = 1300) => ({ m: 'stone', n: 'Kicked sand', at: 'you', moved: 1, after, k: 0.7 }),
  rim: { m: 'smash', n: 'Shield rim', at: 'side', d: 2.8, after: 500, k: 1 },
  chop: { m: 'longchop', n: 'Long chop', at: 'turn', d: 0.9, after: 700, k: 1 },
  again: { m: 'widesweep', n: 'And again', after: 850, k: 1.1 },
  back: { m: 'smash', n: 'Backhand', at: 'behind', d: 2.8, after: 500, k: 0.8 },
}
Object.assign(WAVES, {
  'shieldrush+': { first: 'shieldrush', then: [then.rim, then.sand()] },
  'shortcut+': { first: 'shortcut', then: [then.back, then.sand()] },
  'longchop+': { first: 'longchop', then: [then.chop, then.sand(1500)] },
  'greatsweep+': { first: 'greatsweep', then: [then.again] },
  'sweepover+': { first: 'sweepover', then: [then.again] },
  'shove+': { first: 'shove', then: [then.rim] },
  'leap+': { first: 'leap', then: [then.rim, then.sand()] },
  'hook+': { first: 'hook', then: [then.back] },
})
// How a man of each style fights: before the turn, after it, and what he says with his body when it comes.
export const WAYS = {
  samnite: { turn: 2, walk: 2.3, max: 204, hit: 9.5, speed: 4, moves: ['shieldrush', 'shortcut'], later: ['shove+', 'shove', 'shieldrush+'], turned: 3.6, heat: 1.5, pace: 0.72, kits: { gaul: 1.3, secutor: 1.02 }, every: [3000, 3900] },
  gaul: { turn: 1.9, walk: 2.4, max: 202, hit: 11, speed: 5, moves: ['longchop', 'greatsweep'], later: ['greatsweep+', 'greatsweep+', 'longchop+'], pace: 0.85, kits: { thracian: 1.65, secutor: 1.3, samnite: 1.25 }, every: [3200, 4200] },
  thracian: { turn: 3.2, walk: 3.4, max: 208, hit: 9.5, speed: 3, moves: ['hook', 'leap'], later: ['feint', 'feint', 'hook+'], after: ['leap+', 'hook+', 'leap'], pace: 0.75, bite: 1.05, kits: { samnite: 1.3, secutor: 1.05, gaul: 0.8 }, every: [2700, 3500] },
  ...TYPEWAYS,
  retiarius: NETWAY,
}
export const TURN_SAY = {
  samnite: 'He turns fast now, and he shoves. Step aside, then hit him.',
  gaul: 'He’s stopped saying sorry. Two sweeps now. Stay out for both.',
  thracian: 'Now he feints. The first cut is a fake. Move for the second.',
  ...TYPESAY,
  retiarius: 'Two thrusts now. The second goes where you step. Step, then step again.',
}

// ---- The crowd.
export const CROWD = {
  start: 34, brave: 18, known: 8, // brave: the bad match on purpose; known: he let this man stand the last time
  drift: [0.1, 1.7], bored: 2.6, after: 6000, far: 9, away: 4, // points a second; ms with nothing to see; metres; points a second
  late: 900, // ms before it lands: out of the red this late is nerve
  gain: { late: 6, hit: 4.5, round: 3, salute: 15, comeback: 7, out: 4, held: 6, cast: 5 },
  fresh: [1, 0.75, 0.5, 0.3], // the same thing again among the last three
  call: { first: 3000, gap: 8000, lasts: 13000, met: 5, missed: 4 },
  bread: [48, 68, 88], rearm: 20, loaves: 5, heal: 0.17, lies: 20000,
  shout: 4000, out: 16000, // ms of an empty bar: they say so; they have him off
  won: 64, side: 50, roar: 85, // on his side (losing); roaring (both may stand)
}
export const MOODS = ['Bored', 'Watching', 'With you', 'Roaring']
export const mood = (v) => (v < 28 ? 0 : v < CROWD.side ? 1 : v < CROWD.roar ? 2 : 3)
export const CALLS = ['late', 'round', 'salute', 'hit']

// The three men, the gentlest first: what they are of WAYS, and what a win over them is worth.
export const LADDER = { gaul: 0.94, samnite: 1.1, thracian: 1.22, murmillo: 1.1, secutor: 1.18, retiarius: 1.2 }
export const WORTH = { gaul: 0.97, samnite: 1.06, thracian: 1.18, murmillo: 1.2, secutor: 1.3, retiarius: 1.6 } // (the net man: more than Bis even in a hard match)
// What he did to be liked, whatever came of it (the purse of a man who lost: bout-record.js). Waving is not on the list.
export const deeds = ({ tally: t }) => t.late + t.round + t.comeback + 2 * t.calls + 0.5 * t.hit
// How far the other man was worn down, 0 to 1 (1 is the finger).
export const worn = (b) => { const f = b.q.foes[0]; return Math.max(0, Math.min(1, 1 - (f.hp - f.yields) / (f.max - f.yields))) }

// Who stands across from him. grade: 1 is a man of the free bouts; a beginner is a little less of everything.
export function man(id, name, style, { grade = LADDER[style] } = {}) {
  const S = styleOf(style), W = WAYS[style]
  return {
    id, name, style, level: Math.round(8 * grade), human: true,
    acc: S.acc - 2, def: S.def - 1, hit: Math.max(2, Math.round(W.hit * grade)), speed: W.speed, reach: style === 'retiarius' ? S.reach : Math.min(2.6, S.reach), max: Math.round(W.max * grade),
    walk: W.walk, turn: W.turn, moves: W.moves.slice(), every: W.every.slice(), first: 2600,
  }
}
// The lent kit's numbers, as brawl.js fighter() gives them for his own.
export const lent = (style) => {
  const S = STYLES[style]
  return { accuracy: S.acc, defence: S.def, hit: S.hit, speed: S.speed, reach: S.reach, block: 0, max: S.max }
}
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const FRONT = 1.05 // radians to either side of where he faces: his shield covers that much
// Is `me` round this man's shield, beside or behind him?
export const isRound = (f, me) => Math.abs(angle(Math.atan2(me.x - f.x, me.z - f.z) - f.yaw)) > FRONT

// opts: man (above), style (Lucius's), centre, open(x, z), spot (where his man starts), random, now, steady, known,
// bite, slow, crowd: false for a spar (nobody watches), goal: { kind, n } for a spar that teaches one thing.
export function createBout({ man: foe, style, centre, open = () => true, spot, random = Math.random, steady = false, known = false, bite = 0.2, slow = 1, crowd = true, patient = false, goal = null, radius = 28, plain = false, practised = true, inView = null }) {
  // (No shove in the first quest and its spars, so there the big shield does all its own work.)
  const S = style === 'samnite' && (patient || goal) ? { ...STYLES.samnite, hit: 9, guard: 0.42, toll: 0.9 } : STYLES[style], F = styleOf(foe.style), W = WAYS[foe.style], pocket = style === 'samnite' && !plain
  const fit = (list) => list.map((k) => (pocket ? k.replace('greatsweep', 'sweepover') : k))
  const me = { x: centre.x, z: centre.z }
  const b = {
    style, foe, me, pace: S.pace || 1, crowded: crowd, goal, met: 0,
    crowd: CROWD.start + (match(style, foe.style) === 'bad' ? CROWD.brave : 0) + (known ? CROWD.known : 0),
    recent: [], seen: 0, call: null, nextCall: Infinity, bread: [], thrown: 0, armed: CROWD.bread.map(() => true), awayFor: 0,
    tally: { late: 0, hit: 0, round: 0, salute: 0, comeback: 0, out: 0, held: 0, cast: 0, calls: 0, missed: 0, loaves: 0, peak: 0 },
    result: '', did: ['', ''], sets: [fit(W.moves), fit(W.later)],
    inView, // (x, z): is that on the player's screen? Loaves are thrown where he can see them.
    ev: [], patient, flat: 0, stood: 0, heat: patient ? 1 : W.heat || 1.25, opening: null, serial: 0,
    dim: [], practised, // (false: his first bouts with this kit, and the shield's moment is wider)
    net: foe.style === 'retiarius' ? { at: 'hand', x: 0, z: 0, till: 0, vx: 0, vz: 0, px: me.x, pz: me.z, trail: [] } : null,
  }
  const def = {
    title: foe.name, fair: true, slow, radius, flee: 1e9,
    bite: bite * S.toll * (W.bite || 1) * (W.kits?.[style] || 1),
    foes: [{ ...foe, moves: fit(foe.moves), yields: Math.max(1, Math.round(foe.max * 0.07)), post: foe.style === 'retiarius' }],
    phases: goal ? [] : [{ at: 0.5, moves: fit(W.later), pace: patient ? 1.1 : W.pace, heat: patient ? 1 : W.heat || 1.25, say: TURN_SAY[foe.style] }],
  }
  // The street's dice, and what the sand adds: a shield's front, a way round it, and the three counters.
  const dice = (a, d, rnd, mine, f, off) => {
    const r = {}
    const round = isRound(f, me)
    if (mine) {
      const hooked = beats(style, foe.style) && style === 'thracian' // the curved blade goes round the shield
      const guard = (goal?.kind === 'round' ? 1 : F.guard + (foe.style === 'samnite' ? 0.24 : foe.style === 'murmillo' ? 0.4 : 0)) * (hooked ? 0.4 : 1)
      if (!off && !round && rnd() < guard) return { dmg: 0, kind: 'block' }
      let dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def }, rnd, r)
      if (dmg && round) dmg = Math.round(dmg * (S.flanks ? 2 : 1.25) + 0.3)
      // Fetching his net he has nothing between him and the blow: always a good one.
      if (off && b.net?.at === 'sand') dmg = Math.max(dmg, Math.round(S.hit * 0.8))
      if (dmg && off && b.wall?.heavy) (dmg = Math.round(dmg * ANSWER.heavy)), (b.wall.heavy = false)
      // The long sword: all of it, or no room for it.
      const far = Math.hypot(me.x - f.x, me.z - f.z), long = !!b.gives && (far >= LONG.far || b.q.t < b.gives.set) // (or it catches him walking in, after a step back)
      if (dmg && b.gives) dmg = Math.max(1, Math.round(dmg * (b.q.t < b.gives.set ? LONG.more * (beats(style, foe.style) ? LONG.small : 1) : long ? LONG.edge : far < LONG.close ? LONG.less : 1)))
      if (dmg && off && b.q.phase) dmg = Math.round(dmg * 1.45) // the second half goes quicker for a man who takes his openings
      return { dmg, kind: r.kind, round, long: long && dmg > 0 }
    }
    // Walking off with nothing on the ground to walk out of: he is struck from behind, and it hurts.
    if (b.q.back) return { dmg: Math.round(a.hit * (1.5 + 0.4 * rnd())), kind: 'hit' }
    if (style === 'samnite' && !b.shown) return (b.shown = true), { dmg: 0, kind: 'block' } // the first blow always finds the big shield
    // (The big shield: out of place after a tap from habit; ready for the next shove, it takes nearly every blow.)
    if (rnd() < (!b.shove ? S.guard : b.q.t < b.shove.loose ? 0 : b.q.t >= b.shove.next ? 0.9 : S.guard) * (beats(foe.style, style) && foe.style === 'thracian' ? 0.3 : 1)) return { dmg: 0, kind: 'block' }
    let dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def }, rnd, r)
    if (dmg && beats(style, foe.style) && style === 'samnite') dmg = Math.max(1, Math.round(dmg * 0.8)) // inside the long swing
    if (dmg && foe.style === 'samnite' && style === 'gaul') dmg += 1 // and the other way about
    if (dmg && foe.style === 'gaul' && style === 'thracian') b.q.you.cool += 1 // the long sword keeps him off his beat
    return { dmg, kind: r.kind }
  }
  b.q = createQuestFight(def, { hero: lent(style), centre, open, spots: [spot || { x: centre.x, z: centre.z - 6 }], strike: dice, random, steady })
  b.kit = S
  own(b, S)
  if (b.wall) b.q.guard = (t) => (t.held ? HELD : t.tried ? HALF_UP : 1)
  b.q.foes[0].yaw = Math.atan2(me.x - b.q.foes[0].x, me.z - b.q.foes[0].z)
  return b
}
// How fast he walks: his kit's pace, and the net round his feet.
export const paceOf = (b) => (STYLES[b.style].pace || 1) * (netted(b) ? DRAG : 1) * (b.hunt?.till ? CHARGE.pace : 1)
export const foeOf = (b) => b.q.foes[0]
// Where he walks when he goes back to his man by himself: to him; with the curved blade, in at his side.
export function wayBack(b, me) {
  const f = foeOf(b)
  if (!STYLES[b.style].flanks || isRound(f, me)) return { x: f.x, z: f.z, near: STYLES[b.style].reach }
  const off = angle(Math.atan2(me.x - f.x, me.z - f.z) - f.yaw), a = f.yaw + (off < 0 ? -1 : 1) * (FRONT + 0.4)
  return { x: f.x + Math.sin(a) * 1.3, z: f.z + Math.cos(a) * 1.3, near: 0.15 }
}
const say = (b, e) => b.ev.push(e)
function shift(b, d, why = '') {
  if (!b.crowded) return
  const was = b.crowd
  b.crowd = Math.max(0, Math.min(100, was + d))
  b.tally.peak = Math.max(b.tally.peak, b.crowd)
  if (why) say(b, { type: 'crowd', v: b.crowd, d: Math.round(d), why })
  CROWD.bread.forEach((at, i) => {
    if (b.crowd < at - CROWD.rearm) b.armed[i] = true
    if (was < at && b.crowd >= at && b.armed[i]) {
      b.armed[i] = false
      toss(b)
    }
  })
}
// Something for them to look at. The same thing among the last three is worth less each time.
function act(b, kind, gain) {
  b.tally[kind]++
  if (b.goal?.kind === kind) met(b)
  if (!b.crowded) return
  b.seen = b.q.t
  const same = b.recent.filter((k) => k === kind).length
  b.recent.push(kind)
  if (b.recent.length > 3) b.recent.shift()
  let d = gain * CROWD.fresh[same] * calmer(b, kind)
  if (b.call?.kind === kind) {
    b.call = null
    b.nextCall = b.q.t + CROWD.call.gap
    b.tally.calls++
    d = gain + CROWD.call.met
    say(b, { type: 'call', kind: '', met: true })
    return shift(b, d, 'call')
  }
  shift(b, d, d < 0 ? 'again' : kind)
}
// Good clean work wins them over; it takes a wave, what they shout for, or a man fighting back from nothing to make them roar.
const calmer = (b, kind) => (b.crowd > CROWD.won && kind !== 'salute' && kind !== 'comeback' ? 0.2 : 1)
function met(b) {
  if (b.met >= b.goal.n) return
  say(b, { type: 'goal', n: ++b.met, of: b.goal.n })
  if (b.met >= b.goal.n) finish(b, 'done')
}
// A loaf comes down near him, clear of the red and on the sand.
function toss(b) {
  if (b.thrown >= CROWD.loaves) return
  const { q, me } = b
  for (let i = 0; i < 24; i++) {
    const a = q.random() * 2 * Math.PI, r = 2.5 + q.random() * 2.5, x = me.x + Math.sin(a) * r, z = me.z + Math.cos(a) * r
    if (i < 18 && b.inView && !b.inView(x, z)) continue
    if (!q.open(x, z) || shapesOf(q).some((s) => inShape(s, x, z)) || Math.hypot(x - foeOf(b).x, z - foeOf(b).z) < 1.4) continue
    const loaf = { id: ++b.serial, x, z, at: q.t + 700, till: q.t + CROWD.lies }
    b.thrown++
    b.bread.push(loaf)
    return say(b, { type: 'bread', loaf })
  }
}
// The message he can send beside the street's: 'salute'. True if they saw it (his man must be off balance).
export function boutSend(b, m) {
  if (b.result) return false
  if (m.t === 'eat') return false // his own bag is at the gate
  if (m.t === 'brace') return brace(b)
  if (m.t === 'charge') return charge(b, m.me)
  if (m.t === 'shove') return shove(b, m.me)
  if (m.t === 'throw') return throwNet(b) && (act(b, 'cast', CROWD.gain.cast), true)
  if (m.t !== 'salute') return questSend(b.q, m.t === 'fight' ? { t: 'fight', k: m.k } : m), true
  const { q } = b, f = foeOf(b)
  if (q.status !== 'play' || !b.crowded || !isOpen(q, f)) return false
  const left = (f.open - q.t) / OPEN
  f.open = q.t
  f.next = q.t + 1000
  q.you.cool = Math.max(q.you.cool, 2)
  b.opening = null
  say(b, { type: 'salute' })
  act(b, 'salute', CROWD.gain.salute * (0.45 + 0.55 * left))
  return true
}
const finish = (b, result) => {
  if (b.result) return
  b.result = result
  for (const f of b.q.foes) calm(f)
  b.q.status = b.q.status === 'play' ? 'over' : b.q.status
  say(b, { type: 'over', result })
}
// The finger is up. Would both be sent a palm?
export const bothMay = (b) => b.crowd >= CROWD.roar && b.q.you.hp <= b.q.you.max * 0.35
// stand: true lets him stand, false takes the win.
export function decide(b, stand) {
  if (b.q.status !== 'finger' || b.result) return
  if (stand && bothMay(b)) return finish(b, 'both')
  shift(b, stand ? (b.crowd >= CROWD.side ? 14 : -16) : b.crowd >= CROWD.side ? -6 : 4)
  finish(b, stand ? 'stood' : 'won')
}
export const giveUp = (b) => (b.gaveUp = true) && finish(b, b.crowd >= CROWD.side ? 'feet' : 'door')

// One step (dt in ms); me: where Lucius stands. Returns arena.js's events and the bout's own:
// crowd { v, d, why }, call { kind, met }, bread { loaf }, ate { loaf, hp }, salute, goal { n, of }, finger, over { result }
export function boutTick(b, dt, me) {
  const { q } = b, f = foeOf(b)
  if (b.result || q.status !== 'play') return flush(b)
  const gone = (me.x - b.me.x) * (me.x - f.x) + (me.z - b.me.z) * (me.z - f.z), far = Math.hypot(me.x - f.x, me.z - f.z)
  // (Only a step of his own choosing: on his way back to his man he may well cross behind him. And never before the first red.)
  if (dt && !b.goal && b.net?.at !== 'sand' && b.mine !== false && b.began && gone / Math.max(far, 0.1) > 0.0012 * dt && far > (b.gives && q.t - (b.swung ?? -1e9) < LONG.free ? LONG.back : 1.9) && !fetching(b)) b.away = q.t // (the Gaul may give ground, after a blow of his own)
  if (!b.began) f.cd = Math.max(f.cd, 2) // no blow at all until the first red has been seen
  q.back = q.t - (b.away ?? -1e9) < 350 && !shapesOf(q).length && !isOpen(q, f) && q.t - (b.red ?? -1e9) > 500
  if (q.back) (f.cd = Math.min(f.cd, 1)), (q.you.cool = Math.max(q.you.cool, 3)) // and he has to turn round again
  if (shapesOf(q).length || isOpen(q, f)) b.red = q.t
  b.me.x = me.x
  b.me.z = me.z
  for (const s of shapesOf(q)) {
    if (inShape(s, me.x, me.z)) s.last = q.t
    // Near enough that it was meant for him: missing him pays like any other miss.
    else if (far < 3 && gap(s, me.x, me.z) < 0.7) s.warned = true
    // Close in under the long swing is an answer to it like any other: it misses him there, and that pays.
    else if (s.sh === 'ring' && far < s.r && Math.hypot(me.x - s.x, me.z - s.z) < s.r) s.warned = true
  }
  // A feint: the red is there, and then it isn't, and the real one comes to wherever he has run.
  if (f.tele?.key === 'feint' && q.t - f.tele.start >= 850) {
    calm(f)
    f.chain = 0
    f.next = q.t + 150
    f.moves = WAYS[f.style].after.slice()
    say(b, { type: 'feint' })
  }
  if (b.net) netBefore(b, dt, me)
  const phase = q.phase
  q.heat = (phase ? b.heat : 1) * Math.min(3.5, 1 + 0.45 * Math.max(0, b.stood - 1))
  const events = questTick(q, dt, me)
  if (b.net) netAfter(b, dt, me, events)
  ownTick(b, me, events)
  if (q.finger && q.status === 'play') (q.status = 'finger'), events.push({ type: 'finger' })
  // A man who only answers: so many blows on his shield, and he shoves.
  if (WAYS[f.style].answers && !q.phase && !f.wave && !isOpen(q, f)) {
    b.knocks = (b.knocks || 0) + events.filter((e) => e.type === 'fx' && e.from === -1 && e.kind === 'block').length
    if (b.knocks >= WAYS[f.style].answers) (b.knocks = 0), (f.next = Math.min(f.next, q.t + 250)), (f.moves = ['answer'])
  }
  for (const e of b.dim.filter((e) => q.t >= e.t)) say(b, e.e), b.dim.splice(b.dim.indexOf(e), 1)
  for (const e of events) {
    if (e.type === 'tele' && STYLES[b.style].dim) b.dim.push({ e, t: q.t + STYLES[b.style].dim }) // small eye holes
    else say(b, e)
    if (b.result) continue
    if (e.type === 'fx' && e.from === -1) b.swung = q.t
    if (e.type === 'fx' && e.from >= 0 && e.dmg) (b.blows = (b.blows || 0) + 1), (b.blowDmg = (b.blowDmg || 0) + e.dmg)
    if (e.type === 'tele' && !b.began) (b.began = true), (e.tele.at += 500), (e.tele.ms += 500) // the first one comes slowly
    if (e.type === 'tele' && !e.n && e.tele.key === 'skewer') f.moves = b.sets[q.phase ? 1 : 0].slice()
    else if (e.type === 'tele' && !e.n) {
      if (q.phase && WAYS[f.style].after) f.moves = (e.tele.key === 'feint' ? WAYS[f.style].after : WAYS[f.style].later).slice()
      else {
        // Never the same thing three times running.
        b.did = [b.did[1], e.tele.key]
        const all = b.sets[q.phase ? 1 : 0], other = all.filter((k) => (WAVES[k]?.first || k) !== e.tele.key)
        f.moves = b.did[0] === e.tele.key && other.length ? other : all.slice()
      }
    }
    if (e.type === 'boom') {
      // Struck in the red again and again without once walking out of it, he is hurt more each time.
      if (e.held === true) (b.stood = 0), act(b, 'held', CROWD.gain.held)
      else if (e.hit) (b.seen = q.t), ++b.stood === 2 && say(b, { type: 'stood' })
      else if (e.tele.warned) {
        b.stood = 0
        const nerve = e.tele.key !== 'sweepover' && e.tele.at - (e.tele.last ?? -1e9) < CROWD.late
        if (nerve) act(b, 'late', CROWD.gain.late)
        else b.tally.out++, shift(b, CROWD.gain.out * calmer(b)), (b.seen = q.t)
      }
    } else if (e.type === 'open') {
      b.firstOpen ??= q.t
      b.opening = { hits: 0 }
      if (b.goal?.kind === 'out') met(b)
    } else if (e.type === 'fx' && e.from === -1 && e.dmg) {
      if (e.round) act(b, 'round', CROWD.gain.round * (STYLES[b.style].flanks ? 0.5 : e.open ? 0.8 : 1)) // (with the curved blade he gets there by himself)
      if (e.open && b.opening) {
        if (!b.opening.hits++) act(b, 'hit', CROWD.gain.hit)
        else shift(b, 0.5)
        if (q.you.hp < q.you.max * 0.35 && !b.back) (b.back = true), act(b, 'comeback', CROWD.gain.comeback)
      }
    } else if (e.type === 'lost') finish(b, b.crowd >= CROWD.side ? 'feet' : 'door')
  }
  if (q.phase > phase) {
    b.seen = q.t
    shift(b, 5, 'turn')
    f.turn = WAYS[f.style].turned || f.turn
    f.next = Math.max(f.next, q.t + 1900) // a breath, so that it is seen
    b.nextCall = q.t + CROWD.call.first
  }
  if (b.crowded && q.status === 'play') {
    const s = dt / 1000
    shift(b, -(CROWD.drift[0] + (CROWD.drift[1] * b.crowd) / 100) * s)
    // Before they cool they say what they want of him; and while they are saying it they wait.
    if (!b.call && !b.patient && q.t - b.seen > CROWD.after - 1500 && q.t > (b.asked ?? -1e9) + 20000) {
      b.asked = q.t
      b.call = { kind: b.recent.at(-1) === 'hit' ? 'salute' : 'hit', till: q.t + CROWD.call.lasts }
      say(b, { type: 'call', kind: b.call.kind })
    }
    if (q.t - b.seen > CROWD.after && !(b.asked > b.seen && b.call)) shift(b, -CROWD.bored * s)
    // Nothing left of their patience: they have him taken off.
    b.flat = b.crowd < 1 && !b.patient && q.t - b.seen > 8000 ? b.flat + dt : 0 // (never a man who dodges and hits)
    if (b.flat && b.flat - dt < CROWD.shout && b.flat >= CROWD.shout) say(b, { type: 'enough', ms: CROWD.out - CROWD.shout })
    if (b.flat >= CROWD.out) return (b.thrown = 99), (b.bored = true), finish(b, 'door'), flush(b)
    b.awayFor = Math.hypot(f.x - me.x, f.z - me.z) > CROWD.far ? b.awayFor + dt : 0
    if (b.awayFor > 2500) shift(b, -CROWD.away * s)
    if (!b.call && q.t >= b.nextCall) {
      const last = b.recent.at(-1), pool = CALLS.filter((k) => k !== last && k !== b.lastCall)
      const kind = pool[Math.floor(q.random() * pool.length)]
      b.call = { kind, till: q.t + CROWD.call.lasts }
      b.lastCall = kind
      say(b, { type: 'call', kind })
    } else if (b.call && q.t >= b.call.till) {
      b.call = null
      b.nextCall = q.t + CROWD.call.gap
      b.tally.missed++
      shift(b, -CROWD.call.missed)
      say(b, { type: 'call', kind: '', met: false })
    }
  }
  for (const loaf of b.bread) {
    if (q.t < loaf.at || loaf.gone) continue
    if (q.t > loaf.till) loaf.gone = true
    else if (Math.hypot(loaf.x - me.x, loaf.z - me.z) < 1.1) {
      if (q.you.hp >= q.you.max) shift(b, 3) // not hurt: he eats it all the same, and they like that
      loaf.gone = true
      b.tally.loaves++
      q.you.hp = Math.min(q.you.max, q.you.hp + Math.round(q.you.max * CROWD.heal))
      say(b, { type: 'ate', loaf, hp: q.you.hp })
      say(b, { type: 'hp', hp: q.you.hp, max: q.you.max })
    } else continue
  }
  b.bread = b.bread.filter((l) => !l.gone)
  return flush(b)
}
function flush(b) {
  const out = b.ev
  b.ev = []
  return out
}
