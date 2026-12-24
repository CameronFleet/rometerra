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
export const CHARGE = { far: 7, pace: 3, ms: 1100, heavy: 1.6 } // from this far, this much faster, for so long; the first blow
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
  murmillo: { turn: 1.7, walk: 2, max: 200, hit: 9.5, speed: 4, moves: ['answer', 'drop'], later: ['forward+', 'drop+', 'forward'], heat: 1.35, pace: 0.7, every: [4200, 5200], answers: 3, kits: { retiarius: 0.7, secutor: 1.45 } },
  secutor: { turn: 2.6, walk: 3.1, max: 200, hit: 9.5, speed: 4, moves: ['hunt+', 'headlong'], later: ['hunt++', 'headlong', 'hunt+'], heat: 1.4, pace: 0.8, bite: 1.2, every: [2700, 3400], kits: { murmillo: 0.75, secutor: 1.15, retiarius: 1.2 } },
}
export const TYPESAY = {
  murmillo: 'He’s stopped waiting. He comes to you now. Go round the shield.',
  secutor: 'He charges twice now. Step aside, then step aside again.',
}

// ---- Lucius's own.
export const own = (b, S) => {
  if (S.wall) b.wall = { ms: BRACE[b.practised ? 0 : 1] }
  if (S.hunts) b.hunt = { till: 0, heavy: false }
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
export function ownTick(b, me, events) {
  const { q, hunt, cast, wall } = b, f = q.foes[0]
  if (wall) {
    if (events.some((e) => e.type === 'boom' && e.held)) wall.took = true
    else if (events.some((e) => e.type === 'boom' && e.hit)) wall.took = false
    if (events.some((e) => e.type === 'open') && wall.took) (f.open += ANSWER.more), (f.next += ANSWER.more), (wall.heavy = true), (q.you.cool = 0)
    if (!f.wave) wall.took = false
    if (!isOpen(q, f)) wall.heavy = false
  }
  if (hunt) {
    const d = Math.hypot(f.x - me.x, f.z - me.z)
    const step = b.mine && b.going // (a step of his own choosing comes first)
    if (events.some((e) => e.type === 'open')) (hunt.heavy = true), (hunt.due = true), (q.you.cool = 0)
    if (hunt.due && !step) {
      hunt.due = false
      if (isOpen(q, f) && d <= CHARGE.far && d > 2) (hunt.till = q.t + CHARGE.ms), (b.charges = (b.charges || 0) + 1), b.ev.push({ type: 'charge' })
    }
    if (hunt.till && (step || q.t > hunt.till || d < 2 || shapesOf(q).length)) hunt.till = 0
    if (!isOpen(q, f)) hunt.heavy = hunt.due = false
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
