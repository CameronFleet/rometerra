import { along } from '../parts/along.js'
import { box,distance,free,group,shape } from '../parts/props.js'
import { SphereGeometry } from 'three'
import { journey } from '../../src/map/roads.js'
import { places } from './story.js'
import { actions,roads } from './rules.js'
import { memory } from './horse.js'
import { tonsor } from './beasts.js'
import { buckle,leather,white } from './cast.js'
import { bolt,bridle,choosing,contest,harness,pad,reins } from './scenes.js'
import { pen } from './pen.js'
import { crowd } from './crowd.js'
import { bending } from './bend.js'
import { laps } from './laps.js'
import { atRail,giving } from './ending.js'

const calls = {
  trail:['A buckle. He’s dropping his clothes.','Another strap. Towards the cattle market.'],
  lead:['Keep the lead loose. He’ll follow.','Along the Circus wall.','In under the seats. Hear them?']
}
// The harness lies where Tonsor shook it off, piece by piece, along the road.
function litter(ctx,to) {
  const root = group(ctx.scene), all = [], route = journey(ctx.hero,to) || []
  let last = { x:ctx.hero.x,z:ctx.hero.z }, carry = 2.5
  for (const next of route) {
    const d = distance(last,next)
    for (;carry<d && all.length<60;carry += 2.1) {
      const u = carry/d, n = all.length, x = last.x+(next.x-last.x)*u, z = last.z+(next.z-last.z)*u, y = ctx.floor(x,z)
      if (y==null) continue
      const g = group(root,x+.35*Math.sin(n*2.4),y+.07,z+.35*Math.cos(n*2.4))
      g.rotation.y = n*1.7
      if (n%4===0) { const b = buckle(g,.2); b.rotation.x = Math.PI/2; b.position.y = .03 }
      else if (n%4===2) for (let i=0;i<4;i++) shape(g,new SphereGeometry(.1,7,5),[0x4e7f34,0xe2453a,0xf6c23e,0x4e7f34][i],i*.16-.24,.04,.05*(i%2))
      else for (let i=0;i<4;i++) box(g,n%4===1 ? leather : 0xa33426,(i-1.5)*.2,.02,.05*Math.sin(i*2),.21,.04,.1).rotation.y = .3*Math.sin(i*2)
      all.push(g)
    }
    carry -= d
    last = next
  }
  return { tick() { for (const g of all) if (g.visible && distance(ctx.hero,g.position)<1.1) { g.visible = false; ctx.sound('tap') } },dispose:()=>free(root) }
}
// Tonsor walks at Lucius's shoulder on a loose lead, a step behind.
function shoulder(ctx) {
  const root = group(ctx.scene), horse = tonsor(root,{ harness:false })
  let yaw = ctx.hero.yaw || 0, was = { x:ctx.hero.x,z:ctx.hero.z }, spot = { x:was.x-1.1*Math.sin(yaw),z:was.z-1.1*Math.cos(yaw) }
  return { tick(dt) {
    const { x,z } = ctx.hero, d = distance(ctx.hero,spot), step = dt ? distance(ctx.hero,was)/dt : 0
    was = { x,z }
    if (d>9) spot = { x:x-1.4,z }
    if (d>1.9) {
      const k = (d-1.9)/d
      yaw += Math.atan2(Math.sin(Math.atan2(x-spot.x,z-spot.z)-yaw),Math.cos(Math.atan2(x-spot.x,z-spot.z)-yaw))*Math.min(1,dt*6)
      spot = { x:spot.x+(x-spot.x)*k,z:spot.z+(z-spot.z)*k }
    }
    horse.g.position.set(spot.x,ctx.floor(spot.x,spot.z) ?? ctx.floor(x,z) ?? 0,spot.z)
    horse.g.rotation.y = yaw
    horse.pose({ ears:.8,neck:.4,speed:Math.min(step,8),dt })
  },dispose:()=>free(root) }
}
function road(ctx,id,to) {
  const part = along(ctx,id,{ to,spots:calls[id],...(id==='lead' && { guide:'fuller' }) })
  const extra = id==='trail' ? litter(ctx,to) : shoulder(ctx)
  if (id==='lead') {
    // The shared part walks a fuller ahead. Dress him as Sura.
    const g = ctx.scene.getObjectByName('fuller')
    if (g) white({ g })
  }
  let arrived = false
  extra.tick(0)
  // Arriving is enough, however fast he ran and whatever he missed.
  return { hands:true,road:true,get find() { return part.find },tap:hit=>part.tap(hit),tick(dt) {
    if (arrived) return
    extra.tick(dt)
    if (distance(ctx.hero,to)>to.radius+1.5) return part.tick(dt)
    arrived = !!ctx.commit(id,{ arrived:true,checkpoint:{} })?.ok
  },dispose() { extra.dispose(); part.dispose() } }
}

const scenes = { bridle,thieves:contest,pad,thunder:pen,bolt,crowd,harness,reins,bend:bending,laps,colours:choosing,hand:giving }
// What the horse knows goes with him from step to step, inside the same save
// as the step itself.
const driven = ['reins','bend'] // Sura drives him to the post and back again
function remembering(ctx) {
  const kept = memory(ctx.data), local = Object.create(ctx)
  local.commit = (id,e,after)=>ctx.commit(id,{ ...e,checkpoint:{ ...((kept.kind || kept.hard) && kept),...(driven.includes(id) && { ridden:true }),...e.checkpoint } },after)
  return local
}
export function mount(given) {
  const ctx = remembering(given)
  const { id,goal } = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-hands'].at))
  const at = places[goal.place]
  // The walk under the seats ends at the stable, the drive at the post. Saved first, so he is
  // put there now, also after a reload.
  if (ctx.data.ridden && distance(ctx.hero,at)>at.radius && ctx.hero.at(at.x,at.z)) ctx.checkpoint({ ...memory(ctx.data) })
  if (roads[id]) return road(ctx,id,at)
  let part
  ctx.prompt('Hint',null,{ text:ctx.data.recap || goal.text })
  const ring = id==='thieves' || id==='thunder'
  const build = () => {
    if (part || distance(ctx.hero,at)>at.radius+1.5) return
    if (id==='thieves') ctx.hero.at(at.x,at.z)
    part = scenes[id](ctx,at)
  }
  // Already there: the first drawn frame has this step's own camera.
  // A ring can only start once the runtime knows this world.
  if (!ring) build()
  return {
    hands:true,
    get targets() { return part?.targets }, get expected() { return part?.expected },
    get decision() { return part?.decision }, get game() { return part?.game }, get view() { return part?.view },
    get run() { return part?.run }, get due() { return part?.due }, get want() { return part?.want },
    get phase() { return part?.phase }, get guest() { return part?.guest }, get mood() { return part?.mood },
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) { build(); part?.tick?.(dt) },
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}
// On a later visit: the horse at the rail, with whoever he chose.
export function revisit(ctx) {
  if (!ctx.s.quests?.['st-hands']?.done) return
  const root = atRail(ctx,places.stable)
  return { dispose:()=>free(root) }
}
