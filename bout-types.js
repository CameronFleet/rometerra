// The types of gladiator beside the first three (bout.js runs them; pure rules, no DOM). One idea each, felt in the hand:
//   murmillo   the wall: tap the man just as the red fills and the shield takes it, and he is open. One try for each red.
//   thracian   (bout.js) comes back in at the man's side; a blow from there counts double.
//   secutor    the hunter: after a clean dodge he charges straight back in, first blow heavy. He sees the red a moment late.
//   hoplomachus  the point: at the spear's length a blow counts half as much again, right up against his man hardly half. He may back off.
//   provocator   the challenger: a tap on a man he is already fighting calls the red out, there and then; dodged, he is open for longer.
//   dimachaerus  two blades: every blow that lands makes the next one heavier, till he is struck in the red or lets it drop.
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
  hoplomachus: {
    name: 'Hoplomachus', gear: 'Long spear, small round shield', beats: 'dimachaerus', loses: 'provocator',
    acc: 24, def: 19, hit: 8.4, speed: 3, reach: 3.4, guard: 0.14, toll: 1, max: 80, pace: 0.96,
    kit: { weapon: 'hasta', shield: 'parma', head: 'coolus', legs: 'greaves' }, pole: true,
  },
  provocator: {
    name: 'Provocator', gear: 'Breastplate, shield, short sword', beats: 'hoplomachus', loses: 'dimachaerus',
    acc: 24, def: 20, hit: 8, speed: 3, reach: 1.6, guard: 0.26, toll: 0.98, max: 77, pace: 1,
    kit: { weapon: 'gladius', shield: 'scutum', head: 'montefortino', armour: 'pectorale' }, dares: true,
  },
  dimachaerus: {
    name: 'Dimachaerus', gear: 'Two short blades', beats: 'provocator', loses: 'hoplomachus',
    acc: 25, def: 18, hit: 5, speed: 2, reach: 1.6, guard: 0, toll: 1.15, max: 78, pace: 1.08,
    kit: { weapon: 'pugio', head: 'coolus', legs: 'greaves' }, pair: true,
  },
}
export const HELD = 0.12, HALF_UP = 0.6 // what a blow on the shield still costs, of what the red would; and when he tapped too soon
export const ANSWER = { more: 500, heavy: 1.45 } // his own opening from it: ms longer, and the first blow
export const BRACE = [420, 620] // ms before it lands that the tap counts; the second while he is new to it
export const CHARGE = { far: 7, pace: 3, ms: 1100, heavy: 1.6 } // from this far, this much faster, for so long; the first blow
export const POINT = { back: 3.9, from: 2.4, long: 1.6, wobbling: 0.85, near: 1.8, short: 0.65 } // metres, and what a blow is worth from there: most on a man who is walking onto the point
export const DARE = { rest: 4500, more: 700, heavy: 1.35 } // ms between two; his own opening from it
export const RUN = { step: 0.17, most: 6, lasts: 4500 } // each blow in a row; ms without one, and it is gone
export const THROW = { holds: 2000, off: [3.6, 4.6], pick: 1.1 } // ms; how far from the man it is thrown off; metres to pick it up

Object.assign(MOVES, {
  drop: { n: 'Shield down', sh: 'circle', r: 2.7, at: 'self', ms: 2000, k: 0.95 },
  answer: { n: 'Shove', sh: 'line', r: 4.4, w: 2.3, at: 'self', aim: true, lunge: true, ms: 1800, k: 0.9, range: 5 },
  forward: { n: 'Forward', sh: 'line', r: 6.5, w: 2.1, at: 'self', aim: true, lunge: true, ms: 2100, k: 1, range: 8 },
  hunt: { n: 'Charge', sh: 'line', r: 8, w: 2.2, at: 'self', aim: true, lunge: true, ms: 2000, k: 0.9, range: 10 },
  headlong: { n: 'Head down', sh: 'cone', r: 3.8, w: 2.2, at: 'self', aim: true, ms: 1900, k: 0.85 },
})
Object.assign(MOVES, {
  spear: { n: 'Spear', sh: 'line', r: 8.5, w: 1.5, at: 'self', aim: true, ms: 1900, k: 0.95, range: 9 },
  spearing: { n: 'Spear round', sh: 'ring', r2: 2.1, r: 5.6, at: 'self', ms: 2300, k: 1, range: 6 }, // inside the point is safe
  butt: { n: 'The other end', sh: 'circle', r: 2.7, at: 'self', ms: 1900, k: 0.9 },
  straight: { n: 'Straight on', sh: 'line', r: 5.4, w: 2.3, at: 'self', aim: true, lunge: true, ms: 1900, k: 0.9, range: 6 },
  wide: { n: 'Wide', sh: 'cone', r: 3.9, w: 2.6, at: 'self', aim: true, ms: 1900, k: 0.9 },
  cross: { n: 'Crossed blades', sh: 'line', r: 6, w: 1.7, at: 'self', aim: true, ms: 2000, k: 0.9, range: 7 },
  whirl: { n: 'Both blades', sh: 'circle', r: 3.4, at: 'self', ms: 2000, k: 0.95 },
})
Object.assign(WAVES, {
  'spear+': { first: 'spear', then: [{ m: 'spear', n: 'And again', at: 'turn', d: 0.5, after: 1300, k: 0.9 }] },
  'spearing+': { first: 'spearing', then: [{ m: 'butt', n: 'The other end', after: 2500, k: 0.9 }] },
  'straight+': { first: 'straight', then: [{ m: 'wide', n: 'And wide', after: 2300, k: 0.9 }] },
  'wide+': { first: 'wide', then: [{ m: 'straight', n: 'And straight on', after: 1500, k: 0.9 }] },
  'cross+': { first: 'cross', then: [{ m: 'cross', n: 'Crossed blades', at: 'turn', d: 1.05, after: 250, k: 0.9 }] },
  'cross++': { first: 'cross', then: [{ m: 'cross', n: 'Crossed blades', at: 'turn', d: 1.05, after: 250, k: 0.9 }, { m: 'whirl', n: 'Both blades', after: 2300, k: 0.9 }] },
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
  secutor: { turn: 2.6, walk: 3.1, max: 200, hit: 9.5, speed: 4, moves: ['hunt+', 'headlong'], later: ['hunt++', 'headlong', 'hunt+'], heat: 1.4, pace: 0.8, bite: 1.2, every: [2700, 3400], kits: { murmillo: 0.75, secutor: 1.15 } },
}
Object.assign(TYPEWAYS, {
  hoplomachus: { turn: 2.4, walk: 2.4, max: 204, hit: 10.5, speed: 4, reach: 2.9, moves: ['spear', 'spearing'], later: ['spear+', 'spearing+'], heat: 1.45, pace: 0.8, bite: 1.35, kits: { dimachaerus: 2.2, provocator: 0.75 }, every: [2600, 3300] },
  provocator: { turn: 2.3, walk: 2.8, max: 204, hit: 9.5, speed: 4, moves: ['straight', 'wide'], later: ['straight+', 'wide+'], heat: 1.4, pace: 0.75, bite: 1.25, kits: { murmillo: 0.88, hoplomachus: 0.95, dimachaerus: 0.7 }, every: [2700, 3500] },
  dimachaerus: { turn: 3, walk: 3.2, max: 190, hit: 7, speed: 2, moves: ['cross+', 'whirl'], later: ['cross++', 'whirl', 'cross+'], heat: 1.4, pace: 0.8, bite: 1.15, kits: { provocator: 1.2, hoplomachus: 0.6 }, every: [2800, 3600] },
})
export const TYPESAY = {
  hoplomachus: 'The other end of the spear comes too now. In, then out.',
  provocator: 'He strikes twice now, and the second is another shape.',
  dimachaerus: 'Both blades, then all round. Step out twice.',
  murmillo: 'He’s stopped waiting. He comes to you now. Go round the shield.',
  secutor: 'He charges twice now. Step aside, then step aside again.',
}

// ---- Lucius's own.
export const own = (b, S) => {
  if (S.wall) b.wall = { ms: BRACE[b.practised ? 0 : 1] }
  if (S.hunts) b.hunt = { till: 0, heavy: false }
  if (S.pole) b.point = true
  if (S.dares) b.dare = { next: 0, on: false }
  if (S.pair) b.run = { n: 0, at: 0 }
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
// Call him out: a tap on the man he is already fighting, with nothing on the ground.
export function dare(b) {
  const { q } = b, f = q.foes[0]
  if (!b.dare || !b.began || q.status !== 'play' || q.t < b.dare.next || f.wave || f.chain || f.dash || isOpen(q, f) || Math.hypot(f.x - b.me.x, f.z - b.me.z) > 4 || b.net?.at === 'sand' || b.net?.at === 'you') return false
  b.dare.next = q.t + DARE.rest
  b.dare.on = true
  f.next = q.t + 120
  b.ev.push({ type: 'dare' })
  return true
}
// What a blow of his is worth, by what he is and how he stands.
export function worthOf(b, off) {
  const f = b.q.foes[0], d = Math.hypot(f.x - b.me.x, f.z - b.me.z)
  if (b.point) return d >= POINT.from ? (off ? POINT.wobbling : POINT.long) : d <= POINT.near ? POINT.short : 1
  if (b.run) return 1 + RUN.step * b.run.n
  return off && b.dare?.heavy ? ((b.dare.heavy = false), DARE.heavy) : 1
}
export function ownTick(b, me, events) {
  if (b.run) {
    const { run, q } = b
    for (const e of events) {
      if (e.type === 'fx' && e.from === -1 && e.dmg) (run.n = Math.min(RUN.most, run.n + 1)), (run.at = q.t), b.ev.push({ type: 'run', n: run.n })
      if (e.type === 'boom' && e.hit && run.n) (run.n = 0), b.ev.push({ type: 'run', n: 0 })
    }
    if (run.n && q.t - run.at > RUN.lasts) (run.n = 0), b.ev.push({ type: 'run', n: 0 })
  }
  if (b.dare) {
    const f = b.q.foes[0]
    if (b.dare.on && events.some((e) => e.type === 'open')) (f.open += DARE.more), (f.next += DARE.more), (b.dare.heavy = true), (b.dared = (b.dared || 0) + 1)
    if (b.dare.on && !f.wave && b.q.t > b.dare.next - DARE.rest + 800) b.dare.on = false
    if (!isOpen(b.q, f)) b.dare.heavy = false
  }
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
