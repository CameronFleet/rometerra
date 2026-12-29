import { createQuestFight, questSend, questTick, FOES, STRIDE, OPEN_HIT, isOpen } from '../../../src/arena/arena.js'
import { drawFight } from './paving.js'
import { fighter, strike } from '../../../src/arena/brawl.js'
import { inShape } from '../../../src/arena/foes.js'

const sequences = [['slash'], ['coins', 'dart', 'slash'], ['sack', 'dart', 'coins', 'dart']]
const thief = {
  ...FOES.thief, name: 'The Sparrow', look: 'nia:sparrow', max: 455, acc: 17, hit: 3, def: 20,
  walk: 3.7, first: 2400, every: [1800, 2300], moves: sequences[0]
}
export const sparrow = {
  title: 'The Sparrow', fair: true, radius: 12, flee: 15,
  slow: 1, bite: 0.26, foes: [thief], phases: [
    { at: 0.56, moves: sequences[1], pace: 0.95, say: 'Silver spills from the purse.' },
    { at: 1/3, moves: sequences[2], pace: 0.9, say: 'The seam splits.' }
  ]
}

function roll(a, d, rng) {
  const result = {}
  const dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def, block: d.block }, rng, result)
  return { dmg, kind: result.kind }
}
const distance = (a, b) => Math.hypot(a.x-b.x, a.z-b.z)
const target = { slash: 'Step aside', coins: 'Close in', sack: 'Step clear', dart: 'Sidestep' }

// The only source of directional text. A cue changes the moment the same
// predicate used by arena.boom says the player's feet have left danger.
export function cue(q, me) {
  const f = q.foes[0], t = f.tele
  if (q.status !== 'play') return ''
  if (!t) return isOpen(q, f) && q.you.fight < 0 ? 'Tap the Sparrow' : ''
  if (!inShape(t, me.x, me.z)) return 'Clear'
  return t.key === 'dart' && f.chain ? 'Sidestep again' : target[t.key]
}

// Stand-alone adapter for the same fight link, movement and street commands.
// questTick owns every roll, cast, collision, dash, opening, phase and outcome.
export function encounter({ hero, still = false, phase = 0, losses = 0, random, scale, onEnd, onPhase, takeFood }) {
  const me = { x: -1, z: 1.45 }
  const centre = { x: 0, z: 0 }
  const open = (x, z) => z >= -4.55 && Math.hypot(x,z) <= 12
  // Even a veteran must wrong-foot her once. Only a deliberate step out
  // of danger and arena's own clean opening can lower the finishing guard.
  let step = false, outplayed = false, guarding = false
  function blow(a,d,rng,ours,target,open) {
    const hit = roll(a,d,rng)
    if (ours && !outplayed && Math.round(Math.max(1,hit.dmg) * (open ? OPEN_HIT : 1)) >= target.hp) {
      guarding = true
      return { dmg:0, kind:'block' }
    }
    return hit
  }
  const q = createQuestFight(sparrow, { hero, centre, spots: [{ x: 1, z: -1.45 }], open, strike: blow, random, scale, steady: losses >= 2 })
  const f = q.foes[0]
  q.phase = phase
  if (phase) {
    const start = sparrow.phases[phase-1]
    f.hp = Math.floor(start.at*f.max)
    f.pace = start.pace
  }
  let index = 0, walking, started = false, ended = false, food = 3
  let slowUntil = 0, moment = ''
  function slow(reason,ms) {
    if (still || (moment === 'split' && q.t < slowUntil)) return
    moment = reason
    slowUntil = q.t + ms
  }
  let chasing = false
  let opening = false, lunge = false, tell = ''
  const move = () => sequences[q.phase][index % sequences[q.phase].length]
  f.moves = [move()]
  function end(result) {
    if (ended) return
    ended = true
    lunge = false
    onEnd?.(result, q.phase)
  }
  function attack() {
    if (ended) return
    started = true
    chasing = true
    walking = null
    if (opening && hero.reach < 3) {
      lunge = true
      opening = false
    }
    questSend(q, { t: 'fight', k: f.id })
  }
  function walk(point) {
    const z = Math.max(-4.55,point.z)
    if (!started || ended || !open(point.x, z)) return false
    if (f.tele && inShape(f.tele,me.x,me.z)) step = true
    chasing = false
    walking = { x: point.x, z }
    questSend(q, { t: 'flee' })
    lunge = false
    return true
  }
  function eat() {
    if (!food || !started || ended || q.you.hp === q.you.max || q.t-q.you.eatAt < 1800) return
    const h = takeFood ? takeFood() : 8
    if (!(h > 0)) return
    questSend(q, { t: 'eat', h })
    if (!takeFood) food--
  }
  function tick(ms) {
    if (!started || ended) return []
    const goal = walking || (chasing && f)
    if (goal) {
      const d = distance(me,goal), stop = walking ? 0 : hero.reach*0.86
      if (d > stop) {
        const k = Math.min(d-stop, STRIDE*ms/1000)/d
        me.x += (goal.x-me.x)*k
        me.z += (goal.z-me.z)*k
      } else {
        walking = null
        chasing = false
      }
    }
    // The backswing is visible before the stamp on the ground. Step away
    // before throwing coins so the usual melee distance isn't already safe.
    tell = ''
    f.walk = thief.walk
    if (!f.wave && !f.dash && !f.chain) {
      f.moves = [move()]
      if (q.t >= f.next-580 && distance(me,f) <= 6.5) {
        tell = move()
        if (tell === 'coins') {
          f.walk = 0
          const d = distance(me,f) || 1
          const k = Math.min(Math.max(0,3.65-d), 4.5*ms/1000)/d
          const x = f.x+(f.x-me.x)*k, z = f.z+(f.z-me.z)*k
          if (open(x,z)) Object.assign(f, { x,z })
        }
      }
    }
    const events = questTick(q, ms, me)
    for (const e of events) {
      if (e.type === 'phase') {
        index = 0
        if (q.phase === 2) slow('split',300)
        onPhase?.(q.phase)
      }
      if (e.type === 'tele' && !f.chain) {
        index++
        step = false
      }
      if (e.type === 'open') {
        opening = true
        if (step) {
          slow('dodge',160)
          outplayed = true
          guarding = false
        }
      }
      if (e.type === 'fx' && e.from === -1 && lunge) {
        e.lunge = true
        lunge = false
      }
      if (e.type === 'won' || e.type === 'lost') end(e.type)
    }
    return events
  }
  return { q, me, f, attack, walk, eat, tick, leave: () => end('left'),
    get slow() { return !ended && q.t < slowUntil ? moment : '' },
    get frameMs() { return this.slow ? 40 : 20 },
    get food() { return food }, get started() { return started }, get ended() { return ended },
    get hint() {
      if (guarding && !f.tele && !ended) return 'Dodge to open her guard.'
      return cue(q,me)
    }, get tell() { return f.tele?.key || tell } }
}

// Isolated entry for doors.fight. The quest owns inventory, retry state,
// advancement and XP. Never register a second global arena or render loop.
export function mount(ctx) {
  const fight = encounter({
    hero:ctx.stats || fighter(ctx.s), still:ctx.still, phase:ctx.phase, losses:ctx.losses,
    random:ctx.random, scale:ctx.scale, onPhase:ctx.onPhase,
    takeFood:ctx.takeFood, onEnd:status => ctx.onEnd?.(status)
  })
  return drawFight(ctx, fight)
}
