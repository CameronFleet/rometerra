import { createQuestFight, safeSpot, shapesOf } from '../../src/arena/arena.js'
import { fighter, strike } from '../../src/arena/brawl.js'
import { inShape } from '../../src/arena/foes.js'
import { vowModifiers } from '../../src/quests/vows.js'
import { bout, careful, definition, radius } from '../parts/bout.js'

// Pure rules of the two fights, on the arena's own dice and warnings.
const man = (name,look,max,def,more={})=>({ name,look,max,def,hit:2,acc:10,every:[2700,3400],...more })
export const specs = {
  poles:{
    portraitMargin:{ normal:1.35,warning:1.12 },
    opponents:[man('The pole man','milonian',102,11,{ first:2400 }),man('His partner','mettius',44,10,{ moves:['bash'],every:[6400,7600],first:4800 })],
    moves:['swing'],
    phases:[{ at:.5,moves:['swing','sweep'],say:'We’ll sweep you off it, then.' }],
    lines:{ swing:'Here comes the pole. Step out from under it.',bash:'He’s poking. Step across.',sweep:'All the way round! Get right back.' }
  },
  brothers:{
    portraitMargin:{ normal:1.5,warning:1.2 },
    opponents:[man('Tall','clodian',164,12,{ turn:2.2,every:[3000,3800],first:3000 }),
      man('Short','clodian',70,10,{ moves:['swing'],every:[7600,9200],first:7000 })],
    moves:['grab'],
    phases:[
      { at:.62,moves:['grab','charge'],say:'Put it down. I’ll do this myself.' },
      { at:.28,moves:['grab','smash'],say:'Pick it up. We’ll drop it on him.' }
    ],
    lines:{ grab:'He grabs! Get the litter between you.',charge:'He’s running at you. Out of his way.',
      swing:'Short’s swinging low. Step back.',smash:'They’re dropping the litter. Get clear!' }
  }
}
export const tether = 2.3   // from one brother to the other, with the litter in the middle
export const PATIENCE = 20000

const gap = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const wrap = a=>Math.atan2(Math.sin(a),Math.cos(a))
// Is the litter on the straight line from Tall to Lucius?
export const behind = (me,tall,box)=>{
  const x = me.x-tall.x, z = me.z-tall.z, l = Math.hypot(x,z) || 1, k = ((box.x-tall.x)*x+(box.z-tall.z)*z)/l
  return k>.2 && k<l-.3 && Math.hypot(box.x-tall.x-x/l*k,box.z-tall.z-z/l*k)<.62
}

// One referee per bout. tick(me) runs with the fight's own clock.
export function referee(id,q) {
  const tall = q.foes[0], short = q.foes[1], plain = q.strike
  let me, low = Infinity, since = 0, kept, seen, before = q.t, angle, caught
  const r = { events:[],easy:false,box:null,
    // They carry it, put it down in the middle fight, and pick it up for the end.
    get carried() { return id==='brothers' && q.phase!==1 && tall.hp>0 && short.hp>0 },
    get covered() { return !!r.box && !!me && behind(me,tall,r.box) },
    ready() { kept = q.strike; q.strike = (...a)=>(r.easy ? plain : kept)(...a) },
    tick(p) {
      me = p
      const dt = Math.min(300,Math.max(0,q.t-before))
      before = q.t
      if (id==='brothers' && q.status==='play') brothers(dt)
      // When the first of them has had enough, so has the other.
      if (tall.hp<=0 && q.status==='play') {
        for (const f of q.foes) f.hp = 0
        q.status = 'won'
        q.ev.push({ type:'won' })
      }
      const hp = q.foes.reduce((n,f)=>n+Math.max(0,f.hp),0)
      if (hp<low) { low = hp; since = q.t }
      if (!r.easy && q.t-since>=PATIENCE) r.easy = true
    } }
  function brothers(dt) {
    if (r.carried) {
      // Short goes where the poles go. He is dragged after his brother and swung out
      // to Lucius's side, never through him.
      const now = Math.atan2(short.x-tall.x,short.z-tall.z)
      angle ??= now
      const busy = tall.tele || short.tele || tall.dash || q.t<tall.open
      if (!busy) {
        const you = Math.atan2(me.x-tall.x,me.z-tall.z), off = wrap(angle-you), want = you+(off<0?-1:1)*1.45
        angle += Math.max(-.0011*dt,Math.min(.0011*dt,wrap(want-angle)))
      }
      const put = a=>({ x:tall.x+Math.sin(a)*tether,z:tall.z+Math.cos(a)*tether })
      let to = put(angle)
      // Not over the edge of the yard: then round the other way.
      for (let i=1;i<40 && Math.hypot(to.x,to.z)>radius-.35;i++) { const s = (i%2?1:-1)*Math.ceil(i/2)*.16; to = put(angle+s); if (Math.hypot(to.x,to.z)<=radius-.35) angle += s }
      Object.assign(short,{ x:to.x,z:to.z,dash:null })
      r.box = { x:(tall.x+short.x)/2,z:(tall.z+short.z)/2 }
    } else if (r.box) angle = undefined
    // It is a solid thing. Lucius goes round it.
    if (r.box) {
      const x = me.x-r.box.x, z = me.z-r.box.z, d = Math.hypot(x,z) || .01, out = .68
      if (d<out) { me.x = r.box.x+(x-z*.12)/d*out; me.z = r.box.z+(z+x*.12)/d*out }
    }
    const t = tall.tele
    if (t?.key==='grab' && t.at-q.t<=45 && r.covered && seen!==t) {
      // His fist closes on the litter instead.
      seen = t
      t.r = Math.max(.3,gap(tall,r.box)-.5)
      caught = t
    }
    if (caught && q.t>=caught.at) {
      caught = null
      tall.open = Math.max(tall.open,q.t+3400)
      tall.next = Math.max(tall.next,tall.open+700)
      r.events.push('litter')
    }
  }
  if (id==='brothers') {
    Object.assign(tall,{ x:.7,z:-1.0 })
    Object.assign(short,{ x:-1.4,z:-1.9 })
    q.you.stats.reach = Math.max(q.you.stats.reach,1.6)
  }
  return r
}

const inside = p=>Math.hypot(p.x,p.z)<radius-.3
const free = (q,p)=>inside(p) && !shapesOf(q).some(t=>t.key!=='grab' && inShape(t,p.x,p.z))
// Where he should run when there is red on the ground.
export function refuge(id,q,me,ref) {
  const t = shapesOf(q).find(t=>t.key==='grab'), tall = q.foes[0]
  if (t && id==='brothers' && ref?.box) {
    const d = gap(tall,ref.box) || 1
    for (const far of [1.0,1.25]) {
      const p = { x:ref.box.x+(ref.box.x-tall.x)/d*far,z:ref.box.z+(ref.box.z-tall.z)/d*far }
      // Round the litter, not over it.
      if (free(q,p) && gap(p,me)*1.25/4.5*1000<t.at-q.t-150) return p
    }
  }
  return safeSpot(q,me,{ react:0 })
}
// What a careful player does. The driver and the timing test both use it.
export function sensible(id,game,ref) {
  const { q,me } = game, shapes = shapesOf(q), t = shapes.find(t=>t.key==='grab')
  if (t && id==='brothers') {
    if (q.t-t.start<550 || ref.covered) return
    const p = refuge(id,q,me,ref)
    return p && gap(p,me)>.15 ? { walk:p } : undefined
  }
  return careful(game)
}

export function simulate(id,save,seed=1,{ idle=false,plain=false }={}) {
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296)
  let ref
  const game = bout(options=>{
    const q = createQuestFight(definition(specs[id]),{ ...options,hero:fighter(save),random,scale:n=>n*vowModifiers(save).damage.close,
      strike(a,d,rng) {
        const result = {}, dmg = strike({ accuracy:a.acc,hit:a.hit },{ defence:d.def,block:d.block },rng,result)
        return { dmg,kind:result.kind }
      } })
    ref = referee(id,q)
    return q
  })
  ref.ready()
  const { q,me } = game, seen = {}
  let apart = 0
  game.attack(q.foes[0])
  while (q.status==='play' && q.t<180000) {
    ref.tick(me)
    if (q.status!=='play') break
    if (ref.carried) apart = Math.max(apart,Math.abs(gap(q.foes[0],q.foes[1])-tether))
    if (!idle && q.t%200===0) {
      const cmd = plain ? careful(game) : sensible(id,game,ref)
      if (cmd?.walk) game.walk(cmd.walk)
      if (cmd?.attack) game.attack(cmd.attack)
    }
    game.tick()
    for (const e of ref.events.splice(0)) seen[e] = (seen[e] || 0)+1
  }
  return { seconds:q.t/1000,status:q.status,phase:q.phase,hp:q.you.hp,seen,apart,...q.stats }
}
