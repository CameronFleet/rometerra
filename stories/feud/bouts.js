import { createQuestFight, safeSpot, shapesOf } from '../../src/arena/arena.js'
import { fighter, strike } from '../../src/arena/brawl.js'
import { inShape } from '../../src/arena/foes.js'
import { vowModifiers } from '../../src/quests/vows.js'
import { bout, careful, definition, radius } from '../parts/bout.js'

// Pure rules of the three fights, on the arena's own dice and warnings.
const man = (name,look,max,def,more={})=>({ name,look,max,def,hit:2,acc:10,every:[2800,3500],...more })
export const specs = {
  // Two men who hate each other, pulling at opposite ends of one decree.
  reader:{
    opponents:[man('Red','clodian',62,11,{ first:2600 }),man('Indigo','milonian',54,11,{ moves:['grab'],every:[5200,6400],first:5200 })],
    moves:['haymaker'],
    phases:[{ at:.5,moves:['club','haymaker'],say:'They’re pulling opposite ways. Keep at it!' }],
    lines:{ haymaker:'Big fist. Step back.',club:'Step out of his swing.',grab:'Indigo’s coming through. Step across.' }
  },
  // The rope across the bridge. Draw one of them into the other.
  line:{
    opponents:[man('Red','clodian',80,12,{ first:2600,every:[3400,4200] }),man('Indigo','milonian',62,12,{ moves:['swing'],every:[5600,6800],first:6000 })],
    moves:['charge'],
    phases:[{ at:.5,moves:['charge','club'],say:'He’s angry now. Let him run at you.' }],
    lines:{ charge:'He’s going to run. Out of the lane!',club:'Cudgel! Step clear.',swing:'Wide swing. Step back.' }
  },
  // The Toll Cart, with the wheelwright on top and shields in front.
  toll:{
    opponents:[man('The Toll Cart','murrius:tollman',236,12,{ turn:1.1,every:[3600,4400],first:3000,walk:1.9,reach:1.9 })],
    moves:['charge'],
    phases:[
      { at:.67,moves:['charge','sweep'],say:'The bar’s swinging. Mind both ends.' },
      { at:.34,moves:['sweep','charge','smash'],say:'That wheel’s loose. One more for the bollard!' }
    ],
    lines:{ charge:'It’s going to ram. Out of the lane!',sweep:'The bar’s coming round. Get back.',smash:'Load coming off! Step clear.' }
  }
}
// The stone bollard in the market. What the cart rams, it does not ram twice.
export const bollard = { x:.2,z:.2 }
export const PATIENCE = 20000

const gap = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const inside = p=>Math.hypot(p.x,p.z)<radius-.3
const facing = (f,me)=>{ const a = Math.atan2(me.x-f.x,me.z-f.z)-f.yaw; return Math.abs(Math.atan2(Math.sin(a),Math.cos(a))) }
// Does this charge run into somebody or something solid on its way?
const crosses = (t,p,wide)=>{
  const u = p.x-t.x, v = p.z-t.z, along = u*Math.sin(t.a)+v*Math.cos(t.a), off = Math.abs(u*Math.cos(t.a)-v*Math.sin(t.a))
  return along>.7 && along<t.r && off<t.w/2+wide ? along : 0
}
export function referee(id,q,{ help=false,stone=true } = {}) {
  const lead = q.foes[0], other = q.foes[1], plain = q.strike
  let me, low = Infinity, since = 0, kept, helped = false, struck
  let until = 0
  const r = { events:[],easy:false,
    get jammed() { return id==='toll' && q.t<until },
    get split() { return id==='toll' && q.phase>1 },
    // Shields in front. From the side, or while it is stuck, the axle is bare.
    get blocked() { return id==='toll' && !r.easy && !r.split && q.t>=lead.open && !!me && facing(lead,me)<1.25 },
    ready() { kept = q.strike; q.strike = (...a)=>(r.easy ? blow : kept)(...a) },
    tick(p) {
      me = p
      const t = lead.tele
      if (t?.key==='charge' && t.at-q.t<=45 && struck!==t) {
        struck = t
        const hit = id==='toll' ? stone && crosses(t,bollard,.35) : id==='line' && other?.hp>0 ? crosses(t,other,.3) : 0
        // The run ends there. It is painted no further than it goes.
        if (hit && !inShape(t,me.x,me.z)) { r.crash = t; t.r = Math.max(.5,hit-(id==='toll'?.95:.4)) }
      }
      if (r.crash && q.t>=r.crash.at) {
        r.crash = null
        for (const f of id==='line' ? [lead,other] : [lead]) { f.open = Math.max(f.open,q.t+(id==='toll'?5000:3400)); f.next = Math.max(f.next,f.open+700) }
        if (id==='line') other.tele = other.wave = null, other.more = []
        if (id==='toll') until = q.t+5000
        r.events.push(id==='toll'?'jam':'tangle')
      }
      // Behind the bollard and grinning: he cannot leave that alone, and rams.
      if (id==='toll' && r.blocked && !lead.tele && gap(me,bollard)<1.7 && crosses({ x:lead.x,z:lead.z,a:Math.atan2(me.x-lead.x,me.z-lead.z),r:9,w:1.8 },bollard,0)) {
        lead.next = Math.min(lead.next,q.t+700)
        lead.moves = ['charge']
      } else if (id==='toll' && !lead.tele) lead.moves = (q.phase ? specs.toll.phases[q.phase-1] : specs.toll).moves.slice()
      // Half way through, those he helped earlier turn up and hold the wheel.
      if (id==='toll' && help && !helped && q.phase===1 && !lead.tele) {
        helped = true
        lead.open = Math.max(lead.open,q.t+4200)
        lead.next = Math.max(lead.next,lead.open+700)
        r.events.push('help')
      }
      const hp = q.foes.reduce((n,f)=>n+Math.max(0,f.hp),0)
      if (hp<low) { low = hp; since = q.t }
      if (!r.easy && q.t-since>=PATIENCE) r.easy = true
    } }
  function blow(a,d,rng,ours,f,opening) {
    if (ours && f===lead && r.blocked && !opening) return { kind:'block',dmg:0 }
    const hit = plain(a,d,rng,ours,f,opening)
    // Stuck on the stone its axle is bare, and every blow on it tells.
    return ours && r.jammed && hit.dmg>0 ? { ...hit,dmg:Math.ceil(hit.dmg*1.8) } : hit
  }
  q.strike = blow
  if (id==='reader') { lead.x = 1.7; lead.z = -1.1; other.x = -2.0; other.z = -1.4 }
  if (id==='line') { lead.x = 1.2; lead.z = -1.6; other.x = -1.5; other.z = -2.3 }
  if (id==='toll') { lead.x = .3; lead.z = -3.0 }
  return r
}

const free = (q,p)=>inside(p) && !shapesOf(q).some(t=>inShape(t,p.x,p.z))
export function refuge(id,q,me) { return safeSpot(q,me,{ react:0 }) }
// The far side of the bollard, so that the ram has to come through it.
export function lure(q,me) {
  const f = q.foes[0], d = gap(f,bollard) || 1
  const p = { x:bollard.x+(bollard.x-f.x)/d*1.15,z:bollard.z+(bollard.z-f.z)/d*1.15 }
  return inside(p) && gap(p,me)>.45 ? p : undefined
}
export function round(q,me) {
  const f = q.foes[0], now = Math.atan2(me.x-f.x,me.z-f.z), off = Math.atan2(Math.sin(now-f.yaw),Math.cos(now-f.yaw))
  for (const s of off<0 ? [-1,1] : [1,-1]) {
    const a = now+s*Math.min(1.25,Math.max(.3,2.7-Math.abs(off))), p = { x:f.x+1.6*Math.sin(a),z:f.z+1.6*Math.cos(a) }
    if (inside(p)) return p
  }
}
// What a careful player does. The driver and the timing test both use it.
export function sensible(id,game,ref) {
  const { q,me } = game
  if (shapesOf(q).length || id!=='toll') return careful(game)
  const f = q.foes[0]
  if (f.hp>0 && ref.blocked) { const p = lure(q,me); return p ? { walk:p } : undefined }
  return q.you.fight===0 ? undefined : careful(game)
}
export function simulate(id,save,seed=1,{ idle=false,plain=false,help=false,stone=true }={}) {
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296)
  let ref
  const game = bout(options=>{
    const q = createQuestFight(definition(specs[id]),{ ...options,hero:fighter(save),random,scale:n=>n*vowModifiers(save).damage.close,
      strike(a,d,rng) {
        const result = {}, dmg = strike({ accuracy:a.acc,hit:a.hit },{ defence:d.def,block:d.block },rng,result)
        return { dmg,kind:result.kind }
      } })
    ref = referee(id,q,{ help,stone })
    return q
  })
  ref.ready()
  const { q,me } = game, seen = {}
  game.attack(q.foes[0])
  while (q.status==='play' && q.t<240000) {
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
export { free }
