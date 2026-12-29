import { FOES, STRIDE, OPEN_HIT, createQuestFight, questTick, questSend, safeSpot, shapesOf } from '../../src/arena/arena.js'
import { fighter, strike } from '../../src/arena/brawl.js'
import { vowModifiers } from '../../src/quests/vows.js'
import { inShape } from '../../src/arena/foes.js'

const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
export const radius = 4.8

export function definition({ opponents, moves, phases = [] }) {
  if (!opponents.length || phases.length > 2) throw Error('Expected opponents and at most two phase changes')
  const foes = opponents.map(o => ({ ...FOES.ursus, ...o, moves:o.moves || moves }))
  return { title:foes[0].name, fair:true, foes, phases, radius, flee:radius+2, bite:.3 }
}

// Both the live ring and the timing test use the same motion, cooldowns,
// warning shapes and brawl rolls. Only an explicit step can lower the guard.
export function bout(create) {
  const me = { x:-.57,z:.64 }
  const open = (x,z) => Math.hypot(x,z) <= radius
  const spots = Array.from({length:8},(_,i) => i ? { x:2.6*Math.cos(2.4*i),z:2.6*Math.sin(2.4*i) } : { x:.57,z:-.64 })
  const q = create({ centre:{x:0,z:0}, open, spots })
  let goal, outplayed = false, guard = false, stepping = false
  const roll = q.strike
  q.strike = (a,d,rng,ours,f,opening) => {
    const blow = roll(a,d,rng,ours,f,opening)
    if (ours && !outplayed && Math.round(Math.max(1,blow.dmg)*(opening ? OPEN_HIT : 1)) >= f.hp) {
      guard = true
      return { kind:'block', dmg:0 }
    }
    return blow
  }
  function attack(f) {
    goal = f
    questSend(q,{ t:'fight', k:f.id })
  }
  function walk(p) {
    if (!open(p.x,p.z)) return
    questSend(q,{ t:'flee' })
    goal = { x:p.x,z:p.z }
  }
  function tick() {
    if (goal?.hp === 0) goal = null
    if (goal) {
      const d = distance(me,goal)
      const stop = goal.hp ? Math.min(1.45,q.you.stats.reach*.84) : 0
      if (d > stop) {
        const k = Math.min(d-stop,STRIDE*.02)/d
        if (!goal.hp && shapesOf(q).length) stepping = true
        me.x += (goal.x-me.x)*k
        me.z += (goal.z-me.z)*k
      } else if (!goal.hp) goal = null
    }
    const events = questTick(q,20,me)
    for (const e of events) {
      if (e.type === 'boom' && stepping && !e.hit) outplayed = true
      if (e.type === 'boom' && !shapesOf(q).length) stepping = false
    }
    return events
  }
  return { me,q,attack,walk,tick, get guard() { return guard && !outplayed } }
}

// Wait a human reaction time before leaving red. Let the blow finish
// before turning back, even if Lucius has already reached safety.
export function careful({ q, me, guard }) {
  const danger = shapesOf(q)
  if (danger.length) {
    if (danger.some(t => q.t-t.start < 600)) return
    if (guard || danger.some(t => inShape(t,me.x,me.z))) {
      const p = safeSpot(q,me,{ react:0 })
      if (p && distance(me,p)>.01) return { walk:p }
    }
    return
  }
  const foe = q.foes.find(f => f.hp>0)
  if (foe && q.you.fight !== foe.i) return { attack:foe }
}

export function simulate(spec, save, seed = 1, idle = false) {
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296)
  const game = bout(options => createQuestFight(definition(spec),{
    ...options, hero:fighter(save), random, scale:n=>n*vowModifiers(save).damage.close,
    strike(a,d,rng) {
      const result = {}
      const dmg = strike({ accuracy:a.acc,hit:a.hit },{ defence:d.def,block:d.block },rng,result)
      return { dmg,kind:result.kind }
    }
  }))
  const { q } = game
  game.attack(q.foes[0])
  while (q.status === 'play' && q.t<180000) {
    if (!idle && q.t%200 === 0) {
      const cmd = careful(game)
      if (cmd?.walk) game.walk(cmd.walk)
      if (cmd?.attack) game.attack(cmd.attack)
    }
    game.tick()
  }
  return { seconds:q.t/1000, status:q.status, phase:q.phase, ...q.stats }
}
