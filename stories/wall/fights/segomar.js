import { effect } from '../effect.js'
import { man, createBout, boutSend, boutTick, foeOf, paceOf, onSand } from '../../../src/arena/bout.js'
import { STRIDE, calm, isOpen } from '../../../src/arena/arena.js'
import { inShape } from '../../../src/arena/foes.js'

const sets = [
  ['longchop','greatsweep'],
  ['shieldrush','longchop','greatsweep'],
  ['hook','longchop','hook','greatsweep']
]
const directions = {
  longchop:'Cross the cut', greatsweep:'Step back', shieldrush:'Move sideways',
  hook:'Move out', shove:'Circle round', leap:'Step sideways'
}
export const verdict = (mine, his, bell) => mine && his ? 'draw' : mine ? 'lost' : his ? 'won' : bell ? 'draw' : ''
export const call = { won:'Segomar yields. Blades down.', lost:'Lucius yields. Blades down.', draw:'Both standing. That’ll do.' }

// The only clock and hit rolls are the Colosseum's. Local changes are to
// this pair's kit, move order, slipping guard and the umpire's safety floor.
export function encounter({ event = 'bout', kit, riveted, phase = 0, random, onPhase, onEnd } = {}) {
  const main = event === 'bout', school = event === 'lesson'
  const style = ['gaul','blade'].includes(kit) ? 'gaul' : 'samnite'
  const only = school ? 'longchop' : event === 'bis' ? 'shove' : 'leap'
  const name = main || school ? 'Segomar' : event === 'bis' ? 'Bis' : 'Rusticus'
  // Long enough for all three guards, short enough for a story: about 75 seconds to win the bout, 40 the lesson.
  const limit = main ? 120000 : 60000
  const me = { x:-1.75,z:0.5 }
  const radius = main ? 12 : 8
  const open = (x,z) => onSand(x,z,2) && Math.hypot(x,z) <= radius
  const opponent = { ...man('partner',name,event==='bis' ? 'samnite' : 'gaul'), moves:[main ? sets[0][0] : only],
    hit:3, speed:5, first:2200, every:[3450,4150], max:main ? 195 : school ? 108 : 155 }
  const b = createBout({ man:opponent, style, centre:{x:0,z:0}, open, spot:{x:1.75,z:-0.5},
    random, patient:true, plain:true, crowd:false, slow:1.12, bite:main ? 0.155 : 0.13 })
  const { q } = b, f = foeOf(b)
  q.def.phases = main ? [{ at:0.59, pace:0.96 },{ at:1/3, pace:0.92 }] : []
  if (main && q.def.phases[phase-1]) {
    q.phase = phase
    f.hp = Math.floor(f.max*q.def.phases[phase-1].at)
  }
  if (!main && riveted) q.you.max = q.you.hp += 24
  q.scale = damage => {
    // boutTick checks bread after damage. Once either safety hand is up
    // the loaf must not put Lucius back into the exchange.
    if (damage>=q.you.hp-1) b.bread.length=0
    return Math.min(q.you.hp-1,damage)
  }
  let index = 0, target, result = '', started = false, stopped = false, opening, check
  // The next 600 ms combat round can fall after the opening ends.
  // Keep exactly one accepted counter, without extending the enemy timer.
  const roll=q.strike
  let promised=false
  q.strike=(a,d,rnd,mine,foe,off)=>{
    if (!mine || !promised) return roll(a,d,rnd,mine,foe,off)
    promised=false
    const hit=roll(a,{def:0},rnd,true,foe,true)
    return hit.dmg ? hit : {...hit,dmg:1,kind:'hit'}
  }
  let last = '', zone = 0
  // Same bread and collection radius as free bouts. The school supplies
  // one loaf per guard change, with no access to the bag at the gate.
  let fed = -1
  const move = () => main ? sets[q.phase][index % sets[q.phase].length] : only
  f.moves = [move()]
  const attack = () => {
    if (stopped) return
    started = true
    target = f
    if (opening) {
      promised=isOpen(q,f)
      check = opening
      opening = null
    }
    boutSend(b,{ t:'fight',k:f.id })
  }
  function walk({ x,z }) {
    if (stopped || !started || !open(x,z)) return false
    promised=false
    target = { x,z }
    check = null
    boutSend(b,{ t:'flee' })
    return true
  }
  function stop(status) {
    if (stopped) return
    stopped = true
    target = opening = check = f.dash = null
    calm(f)
    f.chain = f.open = 0
    q.you.fight = -1
    q.status = 'over'
    result = status
    effect(onEnd,status)
  }
  function advance(dt) {
    const dest = target
    if (!dest) return
    const x = dest.x-me.x, z = dest.z-me.z, d = Math.hypot(x,z)
    const stopAt = dest === f ? Math.min(2.35,q.you.stats.reach) : 0
    const step = Math.min(d-stopAt,dt/1000*STRIDE*paceOf(b))
    if (step > 0) {
      me.x += x*step/d
      me.z += z*step/d
    }
    if (dest !== f && d <= step+0.01) target = null
  }
  function tick(ms) {
    const events = []
    while (ms > 0 && started && !stopped) {
      const dt = Math.min(ms,50,limit-q.t)
      ms -= dt
      advance(dt)
      const e = boutTick(b,dt,me)
      for (const item of e) {
        if (item.type === 'phase') {
          index = 0
          effect(onPhase,q.phase)
        }
        if (item.type === 'tele') {
          if (!f.chain) index++
          last = item.tele.key
        }
        if (item.type === 'open') opening = last === 'shieldrush' || last === 'hook' ? 'push' : 'spring'
        if (item.type === 'fx') {
          item.zone = item.kind === 'block' ? 'rim' : item.dmg ? ['helmet','body','thigh','shin'][zone++ % 4] : 'miss'
          if (item.from === -1 && check) {
            item.returnMove = check
            item.zone = 'rim'
            check = null
          }
        }
        if (item.type === 'boom') item.zone = !item.hit ? 'miss' : ({
          longchop:'helmet', greatsweep:'shin', shieldrush:'body', hook:f.chain ? 'thigh' : 'body'
        })[item.tele.key] || 'body'
      }
      events.push(...e)
      // During the held recoil the previous attack deadline has elapsed.
      // Keep the ordinary move selector out until arena casts hook number two.
      if (f.chain) f.next = f.chainAt + 500
      f.moves = [move()]
      if (fed!==q.phase && q.you.hp < q.you.max*0.75 && !b.bread.length && !f.tele) {
        const side = Math.sign(me.x-f.x) || -1
        for (const dx of [side*1.55,-side*1.55]) {
          const x=me.x+dx,z=me.z-0.7
          if (!open(x,z) || Math.hypot(f.x-x,f.z-z)<1.2) continue
          fed=q.phase
          b.bread.push({id:fed,x,z,at:q.t+500,till:q.t+20000})
          break
        }
      }
      const status = verdict(q.you.hp <= 1, f.hp <= f.yields, q.t >= limit)
      if (status) stop(status)
    }
    return events
  }
  function hint() {
    if (result) return call[result]?.replace('Segomar',name) || ''
    if (!started) return 'Tap '+name
    if (f.tele) {
      if (!inShape(f.tele,me.x,me.z)) return 'Clear'
      return f.chain ? 'Cross sword side' : school ? 'Step across' : directions[f.tele.key]
    }
    if (f.chain) return 'Another cut…'
    if (school && isOpen(q,f) && q.you.fight<0 && q.t>=25000) return 'Tap the sword side'
    if (q.you.fight < 0) return isOpen(q,f) ? 'Tap his open side' : 'Tap '+name
    return ''
  }
  return { q, me, f, event, style, radius, tick, attack, walk, hint,
    get loaf() { return b.bread[0] }, get started() { return started }, get result() { return result },
    yield:() => stop(verdict(true,f.hp <= f.yields)), leave:() => stop('left') }
}
