import { createQuestFight, questSend, questTick, safeSpot, STRIDE, OPEN_HIT } from '../../../src/arena/arena.js'
import { strike } from '../../../src/arena/brawl.js'
import { inShape } from '../../../src/arena/foes.js'
import { minders } from './minders.js'
import { call } from '../safe.js'
import { gang } from './gang.js'

const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
export function encounter(id,{ hero, random, phase=0, losses=0, onPhase, onEnd, scale,
  open=(x,z)=>Math.hypot(x,z)<=10 }) {
  const rope = id==='gang', def = rope ? gang : minders
  const me = { x:0.58,z:0.8 }
  let started=false, ended=false, target, dodged=false, moved=false, slack=false, attackMove
  let reached=phase
  let guarding=false, index=0, tell, tapped
  function blow(a,d,rng,ours,foe,sure) {
    const r = {}
    const dmg = strike({ accuracy:a.acc,hit:a.hit },{ defence:d.def,block:d.block },rng,r)
    if (ours && (!dodged || rope && !slack) && Math.round(Math.max(1,dmg)*(sure ? OPEN_HIT : 1))>=foe.hp) {
      guarding=true
      return { dmg:0,kind:'block' }
    }
    return { dmg,kind:r.kind }
  }
  const q = createQuestFight(def,{ hero,random,phase,steady:losses>=2,centre:{x:0,z:0},
    spots:[{x:-1.12,z:-0.91}],open,strike:blow,scale })
  const f = q.foes[0]
  function end(status) {
    if (ended) return
    ended=true
    call(onEnd,status,q.phase)
  }
  function attack() {
    if (ended) return
    started=true
    target=f
    tapped=attackMove
    attackMove=null
    questSend(q,{ t:'fight',k:f.id })
  }
  function walk(p) {
    if (!started || ended || !open(p.x,p.z)) return false
    target={ x:p.x,z:p.z }
    if (f.tele && inShape(f.tele,me.x,me.z)) moved=true
    questSend(q,{ t:'flee' })
    return true
  }
  function tick(ms) {
    if (!started || ended) return []
    if (target) {
      const d=distance(me,target), stop=target===f ? Math.min(1.32,hero.reach*0.83) : 0
      if (d>stop) {
        const k=Math.min(d-stop,STRIDE*ms/1000)/d
        const x=me.x+(target.x-me.x)*k, z=me.z+(target.z-me.z)*k
        if (open(x,z)) Object.assign(me,{x,z})
        else target=null
      } else if (target!==f) target=null
    }
    const moves = q.phase ? def.phases[q.phase-1].moves : def.foes[0].moves
    const next = moves[index % moves.length]
    f.moves=[next]
    tell = !f.wave && q.t>=f.next-540 ? next : ''
    const events=questTick(q,ms,me)
    for (const e of events) {
      if (e.type==='phase' && q.phase>reached) {
        reached=q.phase
        index=0
        call(onPhase,q.phase)
      }
      if (e.type==='tele') {
        index++
        moved=false
        const t=e.tele
        // These are short shoulder rushes and arm-length swings.
        // Scale the collision area and the ground paint together.
        const gap=distance(me,f)
        if (t.sh==='line') { t.r=Math.min(t.r,Math.max(gap+0.56,2.2)); t.w=1.14 }
        if (t.sh==='cone') t.r=Math.min(t.r,Math.max(1.52,gap+0.31))
        if (t.sh==='circle') {
          t.x=(me.x*2+f.x)/3; t.z=(me.z*2+f.z)/3
          t.r=1.11
        }
        if (t.key==='club') {
          // Turn the gap towards walkable paving inside the chalk.
          t.x=(t.x+me.x)/2
          t.z=(t.z+me.z)/2
          t.r=1.33
          const aim=t.a
          t.w=5.05
          for (const turn of [1.92,-1.92,1.55,-1.55,1,-1,0]) {
            t.a=aim+turn
            const p={x:t.x-1.06*Math.sin(t.a),z:t.z-1.06*Math.cos(t.a)}
            if (open(p.x,p.z) && distance(me,p)<4.8 && safeSpot(q,me,{react:1000})) {
              t.float=p
              break
            }
          }
          if (!t.float) { t.a=aim; t.w=1.8 }
        }
        t.n=def.calls[t.key]
      }
      if (e.type==='boom' && e.tele.float && moved && !e.hit && distance(me,e.tele)<e.tele.r) slack=true
      if (e.type==='open' && moved) {
        dodged=true
        guarding=rope && !slack && guarding
        if (hero.reach<3) attackMove = rope && q.phase===2 && slack ? 'overhead' : 'lunge'
      }
      if (e.type==='fx' && e.from===-1 && tapped) {
        e.pose=tapped
        tapped=null
      }
      if (e.type==='won' || e.type==='lost') end(e.type)
    }
    return events
  }
  return { q,f,me,tick,attack,walk,leave:()=>end('left'),
    get tell() { return f.tele?.key || tell },
    get dodged() { return dodged },get slack() { return slack },
    get ended() { return ended },get started() { return started },
    get hint() {
      if (ended) return ''
      if (!started) return rope ? 'Tap a dockhand.' : 'Tap a minder.'
      if (f.tele) return inShape(f.tele,me.x,me.z) ? f.tele.n : 'Clear'
      if (guarding) return rope ? 'Step through the gap by the float.' : 'Dodge his swing first.'
      return q.you.fight<0 ? 'Tap him now.' : ''
    } }
}
