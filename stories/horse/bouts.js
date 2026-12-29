import { createQuestFight, safeSpot, shapesOf } from '../../src/arena/arena.js'
import { fighter, strike } from '../../src/arena/brawl.js'
import { inShape } from '../../src/arena/foes.js'
import { vowModifiers } from '../../src/quests/vows.js'
import { bout, careful, definition, radius } from '../parts/bout.js'

// Pure rules of the three fights, on the arena's own dice and warnings.
const man = (name,look,max,def,more={})=>({ name,look,max,def,hit:2,acc:10,every:[2600,3300],...more })
export const specs = {
  spar:{
    portraitMargin:{normal:1.35,warning:1.12},
    opponents:[man('The optio','veteran',116,11,{ kit:{ head:'montefortino' } })],
    moves:['heavy'],
    phases:[{ at:.62,moves:['bash','heavy'],say:'Good. Now mind the shield.' }],
    lines:{ heavy:'Big swing. Step out from under it.',bash:'Here comes his shield. Step across.' }
  },
  scout:{
    portraitMargin:{normal:1.35,warning:1.12},
    opponents:[man('The scout','looter',146,11,{ first:2600,range:9 })],
    moves:['stone'],
    phases:[{ at:.5,moves:['slash','swing'],say:'He’s out of stones. Here comes the stick.' }],
    lines:{ stone:'Stone! Back over the wall.',slash:'Step out of the stick’s way.',swing:'Wide swing. Step out.' }
  },
  bassus:{
    portraitMargin:{normal:1.5,warning:1.2},
    opponents:[man('Bassus','clodian',118,12,{ turn:1.25,every:[4600,5600],first:5200 }),
      man('The slinger','milonian',40,10,{ keep:4.1,moves:['stone'],every:[6200,7400],first:2600 })],
    moves:['bash'],
    phases:[
      { at:.66,moves:['club','bash'],say:'The club’s out through the hole.' },
      { at:.33,moves:['club','charge','bash'],say:'The wicker’s split. Now hit him.' }
    ],
    lines:{ bash:'Go round the screen.',stone:'Get Bassus between you and the stones.',
      club:'Club! Step clear.',charge:'Leave the lane. Let him run.' }
  }
}
// The low tomb wall across the scout's ground.
export const wall = { x:1.75,z:-.1,deep:1.35 }
export const PATIENCE = 20000

const gap = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// How far p lies from the straight line a to b, and how far along it.
function beside(p,a,b) {
  const x = b.x-a.x, z = b.z-a.z, l = x*x+z*z || 1, k = ((p.x-a.x)*x+(p.z-a.z)*z)/l
  return { k,d:Math.hypot(p.x-a.x-k*x,p.z-a.z-k*z) }
}
export const behindWall = (p,foe)=>Math.abs(p.x)<wall.x+.1 && p.z>wall.z && p.z<wall.z+wall.deep && foe.z<wall.z
const behindScreen = (p,boss,slinger)=>{ const { k,d } = beside(boss,slinger,p); return boss.hp>0 && k>.1 && k<.98 && d<.8 }
const facing = (f,me)=>{ const a = Math.atan2(me.x-f.x,me.z-f.z)-f.yaw; return Math.abs(Math.atan2(Math.sin(a),Math.cos(a))) }

// One referee per bout. tick(me) runs with the fight's own clock.
export function referee(id,q,{ bruises=0 }={}) {
  const lead = q.foes[0], other = q.foes[1], plain = q.strike
  let me, stone, low = Infinity, since = 0, kept
  const r = { events:[],easy:false,
    get split() { return id==='bassus' && q.phase>1 },
    // Is there something solid between him and the stone?
    get covered() { return !!me && (id==='scout' ? behindWall(me,lead) : id==='bassus' && !!other && behindScreen(me,lead,other)) },
    get blocked() { return id==='bassus' && !r.easy && !r.split && q.t>=lead.open && !!me && facing(lead,me)<1.05 },
    // The bout has put its own guard round our dice by now.
    ready() { kept = q.strike; q.strike = (...a)=>(r.easy ? blow : kept)(...a) },
    tick(p) {
      me = p
      if (id==='scout') lead.post = !q.phase
      const t = (id==='scout' ? lead : other)?.tele
      if (t?.key==='stone' && t.at-q.t<=45 && r.covered && stone!==t) {
        // It hits what stands between them, not him.
        stone = t
        const at = id==='scout' ? { x:me.x,z:wall.z } : lead
        r.landing = { t,x:at.x,z:at.z }
        Object.assign(t,{ x:at.x,z:at.z-(id==='scout'?.4:0),r:.3 })
      }
      if (r.landing && q.t>=r.landing.t.at) {
        r.landing = null
        lead.open = Math.max(lead.open,q.t+3300)
        lead.next = Math.max(lead.next,lead.open+700)
        r.events.push(id==='scout'?'wall':'screen')
      }
      // His slinger is not staying to be hit on his own.
      if (id==='bassus' && lead.hp<=0 && q.status==='play') {
        for (const f of q.foes) f.hp = 0
        q.status = 'won'
        q.ev.push({ type:'won' })
      }
      const hp = q.foes.reduce((n,f)=>n+Math.max(0,f.hp),0)
      if (hp<low) { low = hp; since = q.t }
      if (!r.easy && q.t-since>=PATIENCE) r.easy = true
    } }
  function blow(a,d,rng,ours,f,opening) {
    if (ours && f===lead && r.blocked && !opening) return { kind:'block',dmg:0 }
    return plain(a,d,rng,ours,f,opening)
  }
  q.strike = blow
  if (id==='scout') { lead.x = .1; lead.z = -2.25; lead.post = true }
  if (id==='bassus') { other.x = 1.2; other.z = -4.2 }
  // A bruise from the roof still hurts a little.
  if (id==='spar') q.you.hp -= Math.min(4,bruises,q.you.hp-1)
  return r
}

const inside = p=>Math.hypot(p.x,p.z)<radius-.3
const free = (q,p)=>inside(p) && !shapesOf(q).some(t=>t.key!=='stone' && inShape(t,p.x,p.z))
// Where he should run when there is red on the ground.
export function refuge(id,q,me) {
  const shapes = shapesOf(q), t = shapes.find(t=>t.key==='stone'), lead = q.foes[0], other = q.foes[1]
  if (t && id==='scout') {
    const p = { x:Math.max(-1.3,Math.min(1.3,me.x)),z:wall.z+.62 }
    if (free(q,p)) return p
  }
  if (t && id==='bassus' && other?.hp>0 && lead.hp>0) {
    const d = gap(lead,other) || 1
    for (const far of [1.25,1.6]) {
      const p = { x:lead.x+(lead.x-other.x)/d*far,z:lead.z+(lead.z-other.z)/d*far }
      if (free(q,p) && gap(p,me)/4.5*1000<t.at-q.t-120) return p
    }
  }
  return safeSpot(q,me,{react:0})
}
// Round to his open side, never straight through him.
export function round(q,me) {
  const f = q.foes[0], now = Math.atan2(me.x-f.x,me.z-f.z), off = Math.atan2(Math.sin(now-f.yaw),Math.cos(now-f.yaw))
  for (const s of off<0 ? [-1,1] : [1,-1]) {
    const a = now+s*Math.min(1.25,Math.max(.3,2.7-Math.abs(off))), p = { x:f.x+1.5*Math.sin(a),z:f.z+1.5*Math.cos(a) }
    if (inside(p)) return p
  }
}
// What a careful player does. The driver and the timing test both use it.
export function sensible(id,game,ref) {
  const { q,me } = game, shapes = shapesOf(q)
  if (shapes.length) {
    const t = shapes.find(t=>t.key==='stone')
    if (t && id!=='spar') {
      if (q.t-t.start<600 || ref.covered) return
      const p = refuge(id,q,me)
      return p && gap(p,me)>.15 ? { walk:p } : undefined
    }
    return careful(game)
  }
  const f = q.foes[0]
  if (id==='bassus' && f.hp>0 && ref.blocked) { const p = round(q,me); if (p) return { walk:p } }
  if (id==='bassus' && f.hp>0) return q.you.fight===0 ? undefined : { attack:f }
  return careful(game)
}

export function simulate(id,save,seed=1,{ idle=false,bruises=0,plain=false }={}) {
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296)
  let ref
  const game = bout(options=>{
    const q = createQuestFight(definition(specs[id]),{ ...options,hero:fighter(save),random,scale:n=>n*vowModifiers(save).damage.close,
      strike(a,d,rng) {
        const result = {}, dmg = strike({ accuracy:a.acc,hit:a.hit },{ defence:d.def,block:d.block },rng,result)
        return { dmg,kind:result.kind }
      } })
    ref = referee(id,q,{ bruises })
    return q
  })
  ref.ready()
  const { q,me } = game, seen = {}
  game.attack(q.foes[0])
  while (q.status==='play' && q.t<180000) {
    ref.tick(me)
    if (q.status!=='play') break
    if (!idle && q.t%200===0) {
      const cmd = plain ? careful(game) : sensible(id,game,ref)
      if (cmd?.walk) game.walk(cmd.walk)
      if (cmd?.attack) game.attack(cmd.attack)
    }
    game.tick()
    for (const e of ref.events.splice(0)) seen[e] = (seen[e] || 0)+1
  }
  return { seconds:q.t/1000,status:q.status,phase:q.phase,hp:q.you.hp,seen,...q.stats }
}
