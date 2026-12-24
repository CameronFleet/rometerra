// The types of gladiator beside the first three (bout.js runs them; pure rules, no DOM). One idea each, felt in the hand:
//   murmillo   the wall: tap the man just as the red fills and the shield takes it, and he is open. One try for each red.
//   thracian   (bout.js) comes back in at the man's side; a blow from there counts double.
//   secutor    the hunter: after a clean dodge he charges straight back in, first blow heavy. He sees the red a moment late.
//   retiarius  throw or hit: a net over a man off balance holds him; then it lies on the sand, to be walked to.
// And how a murmillo and a secutor fight as the other man (WAYS). Which kit beats which is ours, not history (FACTS.md).
import { MOVES, WAVES, isOpen, shapesOf } from './arena.js'
import { inShape } from './foes.js'

export const TYPES = {
  murmillo: {
    name: 'Murmillo', gear: 'Tall shield, short sword', beats: 'secutor', loses: 'retiarius',
    acc: 24, def: 19, hit: 9, speed: 3, reach: 1.6, guard: 0.36, toll: 0.95, max: 80, pace: 0.84,
    kit: { weapon: 'gladius', shield: 'scutum', head: 'galea', legs: 'greaves' }, wall: true,
  },
  secutor: {
    name: 'Secutor', gear: 'Smooth helmet, short sword', beats: 'retiarius', loses: 'murmillo',
    acc: 24, def: 19, hit: 8, speed: 3, reach: 1.6, guard: 0.2, toll: 1.1, max: 73, pace: 1,
    kit: { weapon: 'gladius', shield: 'scutum', head: 'montefortino', legs: 'greaves' }, hunts: true, dim: 250,
  },
}
export const HELD = 0.12, HALF_UP = 0.6 // what a blow on the shield still costs, of what the red would; and when he tapped too soon
export const ANSWER = { more: 500, heavy: 1.45 } // his own opening from it: ms longer, and the first blow
export const BRACE = [420, 620] // ms before it lands that the tap counts; the second while he is new to it
// The secutor's own run, by a tap on the man from `near` metres or more: straight at where he stood, not to be turned or stopped.
// It lands once, by `heavy` of an ordinary blow (more on a man off balance); one who wasn't wobbles for `wobble` ms. `rest`: ms till the next.
export const CHARGE = { near: 2.9, far: 9, pace: 2.7, bump: 1.25, heavy: 1.7, flat: 1.6, wobble: 1300, rest: 5200 }
// The Samnite's: ms after his big shield stopped a blow that a tap on the man shoves him; how far; ms he wobbles; ms till the next
// chance; a tap on him at any other time takes the shield out of place for `loose` ms.
export const SHOVE = { ms: [950, 1250], push: 1.7, wobble: 1250, rest: 2600, loose: 1600 }
// The Gaul's: he hits, steps back out of the other man's reach, and the next blow (`more`) catches him walking in. He stops at full
// reach by himself (`edge`); nearer than `close` there is no room to swing (`less`). free: ms after a blow of his own in which he may
// step back, as far as `back`, without being struck from behind; push: metres a long blow sends the man back; small: against the small shield.
export const LONG = { far: 2.15, close: 1.6, more: 1.85, edge: 0.9, less: 0.65, push: 0.3, back: 3.6, free: 2600, small: 1.35 } // (small: against the small shield it is good against, more still)
export const THROW = { holds: 2000, off: [3.6, 4.6], pick: 1.1 } // ms; how far from the man it is thrown off; metres to pick it up

Object.assign(MOVES, {
  drop: { n: 'Shield down', sh: 'circle', r: 2.7, at: 'self', ms: 2000, k: 0.95 },
  answer: { n: 'Shove', sh: 'line', r: 4.4, w: 2.3, at: 'self', aim: true, lunge: true, ms: 1800, k: 0.9, range: 5 },
  forward: { n: 'Forward', sh: 'line', r: 6.5, w: 2.1, at: 'self', aim: true, lunge: true, ms: 2100, k: 1, range: 8 },
  hunt: { n: 'Charge', sh: 'line', r: 8, w: 2.2, at: 'self', aim: true, lunge: true, ms: 2000, k: 0.9, range: 10 },
  headlong: { n: 'Head down', sh: 'cone', r: 3.8, w: 2.2, at: 'self', aim: true, ms: 1900, k: 0.85 },
})
const RAN = 2.7 // stepped further than this out of the charge, he comes after you
const after = (ms) => ({ m: 'hunt', n: 'After you', moved: RAN, after: ms, k: 0.9 })
Object.assign(WAVES, {
  'hunt+': { first: 'hunt', then: [after(2350)] },
  'hunt++': { first: 'hunt', then: [after(2350), after(4650)] },
  'drop+': { first: 'drop', then: [{ m: 'answer', n: 'Shove', at: 'self', after: 900, k: 0.9 }] },
  'forward+': { first: 'forward', then: [{ m: 'smash', n: 'Shield rim', at: 'side', d: 2.8, after: 500, k: 0.9 }] },
})
// kits: what his red costs one kit, of what it costs the others.
export const TYPEWAYS = {
  // He never starts it: blows on his shield bring the shove, and he waits long between his own.
  murmillo: { turn: 1.7, walk: 2, max: 200, hit: 9.5, speed: 4, moves: ['answer', 'drop'], later: ['forward+', 'drop+', 'forward'], heat: 1.35, pace: 0.7, every: [4200, 5200], answers: 3, kits: { retiarius: 0.7, secutor: 1.45, gaul: 1.1 } },
  secutor: { turn: 2.6, walk: 3.1, max: 200, hit: 9.5, speed: 4, moves: ['hunt+', 'headlong'], later: ['hunt++', 'headlong', 'hunt+'], heat: 1.4, pace: 0.8, bite: 1.2, every: [2700, 3400], kits: { murmillo: 0.75, secutor: 1.05, retiarius: 1.4 } },
}
export const TYPESAY = {
  murmillo: 'He’s stopped waiting. He comes to you now. Go round the shield.',
  secutor: 'He charges twice now. Step aside, then step aside again.',
}

// ---- Lucius's own.
export const own = (b, S) => {
  if (S.wall) b.wall = { ms: BRACE[b.practised ? 0 : 1] }
  if (S.hunts) b.hunt = { till: 0, next: 0, a: 0 }
  // (Not in the first quest and its spars: there a tap on the man is a blow, and nothing else has been taught.)
  if (b.patient || b.goal) return
  if (S.shoves) b.shove = { till: 0, next: 0, loose: 0, ms: SHOVE.ms[b.practised ? 0 : 1] }
  if (S.long) b.gives = { near: false, used: true, set: 0 }
  if (S.throws) b.cast = { at: 'hand', x: 0, z: 0, till: 0 }
}
// The red over him that lands first.
export const over = (b, me = b.me) => shapesOf(b.q).filter((s) => inShape(s, me.x, me.z)).sort((a, c) => a.at - c.at)[0]
// Tap the man while the red is under him: true if the shield is up in time. The first tap for each red is the only one.
export function brace(b) {
  const s = b.wall && over(b)
  if (!s || s.held || s.tried) return false
  const early = s.at - b.q.t - b.wall.ms
  s[early > 0 ? 'tried' : 'held'] = true
  b.ev.push({ type: 'brace', ok: early <= 0, early: Math.max(0, early), tele: s })
  return early <= 0
}
// Pushed straight back from Lucius, as far as the sand allows.
function pushed(b, far) {
  const { q, me } = b, f = q.foes[0], d = Math.hypot(f.x - me.x, f.z - me.z) || 1, dx = (f.x - me.x) / d, dz = (f.z - me.z) / d
  if (f.wave || f.dash) return
  for (let k = 0; k < far && q.open(f.x + dx * 0.1, f.z + dz * 0.1); k += 0.1) (f.x += dx * 0.1), (f.z += dz * 0.1)
}
// Off balance for so long, if he isn't already: his own red, once begun, is not called off by it.
function wobble(b, ms) {
  const { q } = b, f = q.foes[0]
  if (f.wave || f.dash) return
  if (!isOpen(q, f)) q.stats.opens++, b.ev.push({ type: 'open', i: 0, ms, short: true })
  f.open = Math.max(f.open, q.t + ms)
  f.next = Math.max(f.next, f.open + 500)
  q.you.cool = 0
}
// The secutor puts his head down. True if he goes.
// Room for a run? Once there was, there is for a moment longer: the word was over the man when the thumb set off.
export function mayCharge(b, me = b.me) {
  const { q, hunt } = b, f = q.foes[0], d = Math.hypot(f.x - me.x, f.z - me.z)
  if (!hunt || hunt.till || q.t < hunt.next || q.status !== 'play' || d > CHARGE.far || over(b, me)) return false
  if (d >= CHARGE.near) hunt.ripe = q.t
  return d >= CHARGE.near || (d > 1.9 && q.t - (hunt.ripe ?? -1e9) < 600)
}
export function charge(b, me = b.me) {
  const { q, hunt } = b, f = q.foes[0], d = Math.hypot(f.x - me.x, f.z - me.z)
  if (!mayCharge(b, me)) return false
  const a = Math.atan2(f.x - me.x, f.z - me.z)
  Object.assign(hunt, { a, to: { x: f.x, z: f.z }, till: q.t + (d / (4.2 * CHARGE.pace)) * 1000 + 350, next: q.t + CHARGE.rest })
  b.charges = (b.charges || 0) + 1
  b.ev.push({ type: 'charge', a, x: f.x, z: f.z })
  return true
}
// The Samnite's tap on his man. True if it was a shove; at the wrong time the shield is out of place for a moment.
export function shove(b, me = b.me) {
  const { q, shove: s } = b, f = q.foes[0]
  if (!s || q.status !== 'play') return false
  if (q.t < s.till && !f.wave && Math.hypot(f.x - me.x, f.z - me.z) < 3.2) {
    Object.assign(s, { till: 0, next: q.t + SHOVE.rest })
    pushed(b, SHOVE.push)
    wobble(b, SHOVE.wobble)
    b.shoves = (b.shoves || 0) + 1
    b.ev.push({ type: 'shove', ok: true })
    return true
  }
  if (q.you.fight >= 0 && !isOpen(q, f)) s.loose = q.t + SHOVE.loose
  return false
}
// The net over a man off balance.
export function throwNet(b) {
  const { q, cast } = b, f = q.foes[0]
  if (!cast || cast.at !== 'hand' || q.status !== 'play' || !isOpen(q, f)) return false
  Object.assign(cast, { at: 'him', x: f.x, z: f.z, till: Math.max(q.t, f.open) + THROW.holds })
  f.open = cast.till
  f.next = Math.max(f.next, f.open + 600)
  b.threw = (b.threw || 0) + 1
  b.ev.push({ type: 'cast', at: 'him', ms: cast.till - q.t })
  return true
}
// On his way to a loaf or to his own net he has not turned his back on anybody (bout.js q.back).
export const fetching = (b) => !!b.going && [...b.bread, ...(b.cast?.at === 'sand' ? [b.cast] : [])].some((l) => Math.hypot(l.x - b.going.x, l.z - b.going.z) < 1.7)
export function ownTick(b, me, events) {
  const { q, hunt, cast, wall, shove: s } = b, f = q.foes[0]
  if (wall) {
    if (events.some((e) => e.type === 'boom' && e.held)) wall.took = true
    else if (events.some((e) => e.type === 'boom' && e.hit)) wall.took = false
    if (events.some((e) => e.type === 'open') && wall.took) (f.open += ANSWER.more), (f.next += ANSWER.more), (wall.heavy = true), (q.you.cool = 0)
    if (!f.wave) wall.took = false
    if (!isOpen(q, f)) wall.heavy = false
  }
  if (hunt?.till) {
    // He runs where he was looking; there, or past it, it is over. Whatever is on the ground in between is his own fault.
    const d = Math.hypot(f.x - me.x, f.z - me.z)
    if (d < CHARGE.bump + 0.25) {
      hunt.till = 0
      const open = isOpen(q, f), r = Math.round(b.kit.hit * (open ? CHARGE.heavy * 1.5 : CHARGE.flat)), dmg = Math.min(f.hp - (f.yields || 0), r)
      f.hp -= dmg
      q.stats.dealt += dmg
      b.ev.push({ type: 'bump', dmg, open })
      if (dmg) events.push({ type: 'fx', from: -1, to: 0, dmg, kind: open ? 'crit' : 'hit', open, charge: true })
      pushed(b, 0.6)
      if (!open) wobble(b, CHARGE.wobble)
      if (f.hp <= f.yields) q.finger = true
    } else if (q.t > hunt.till || Math.hypot(hunt.to.x - me.x, hunt.to.z - me.z) < 0.3) hunt.till = 0, b.ev.push({ type: 'charge', past: true })
  }
  if (s) {
    if (q.t >= s.next && q.t >= s.till && events.some((e) => e.type === 'fx' && e.from >= 0 && e.kind === 'block')) (s.till = q.t + s.ms), b.ev.push({ type: 'shove', ready: true, ms: s.ms })
    if (s.till && (f.wave || q.t >= s.till)) (s.till = 0), b.ev.push({ type: 'shove', ready: false })
  }
  if (b.gives) {
    // Hit, step back: his sword is ready again as the man walks in. Once for each blow of his own.
    const d = Math.hypot(f.x - me.x, f.z - me.z), own = events.find((e) => e.type === 'fx' && e.from === -1)
    if (own) (b.gives.used = false), (b.gives.near = d < LONG.far), own.long && pushed(b, LONG.push)
    else if (d < LONG.far - 0.1) b.gives.near = true
    if (!b.gives.used && b.gives.near && d >= LONG.far && b.mine !== false && !isOpen(q, f) && q.t - b.swung < LONG.free) (b.gives.used = true), (b.gives.set = q.t + 900), (q.you.cool = 0), (b.backs = (b.backs || 0) + 1), b.ev.push({ type: 'ready' })
  }
  if (cast?.at === 'him' && (q.t >= cast.till || !isOpen(q, f))) {
    // He throws it off, to one side: clear of him, on the sand, never right at Lucius's feet.
    for (let i = 0; i < 20; i++) {
      const a = q.random() * 2 * Math.PI, r = THROW.off[0] + q.random() * (THROW.off[1] - THROW.off[0]), x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r
      if (!q.open(x, z) || (i < 15 && Math.hypot(x - me.x, z - me.z) < 2.5)) continue
      Object.assign(cast, { at: 'sand', x, z })
      break
    }
    if (cast.at === 'him') Object.assign(cast, { at: 'sand', x: f.x, z: f.z })
    b.ev.push({ type: 'cast', at: 'sand', x: cast.x, z: cast.z })
  } else if (cast?.at === 'sand' && Math.hypot(cast.x - me.x, cast.z - me.z) < THROW.pick) (cast.at = 'hand'), b.ev.push({ type: 'cast', at: 'hand' })
}
