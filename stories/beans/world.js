import { CylinderGeometry, SphereGeometry } from 'three'
import { along } from '../parts/along.js'
import { distance, group, free, shape } from '../parts/props.js'
import { journey } from '../../src/map/roads.js'
import { places } from './story.js'
import { actions, roads } from './rules.js'
import { night, colours, sole } from './set.js'
import { shroud } from './linen.js'
import * as day from './day.js'
import * as dark from './night.js'
import { contest } from './fights.js'
import { remains } from './ending.js'

const calls = {
  trail:['Black beans, all along the road.','He dropped them on purpose.','Past the mourners.','They go behind the tomb.','Nearly there.'],
  drips:['Follow the dripping sheet.','That sheet has too many feet.','Out through the gate.','The number is nine.']
}
const guides = { trail:'porter', drips:'looter' }
// From the vats on, the light goes. Day, then dusk, then the pits.
const tints = { drips:[.6,.62,.86], prints:[.36,.44,.74] }
const later = ['vow','wicks','guest','book','prints','choice']

// Things lying on the road itself, picked up or passed as Lucius goes.
function crumbs(ctx,to,id) {
  const root = group(ctx.scene), all = [], route = journey(ctx.hero,to) || []
  let last = { x:ctx.hero.x,z:ctx.hero.z }, carry = 1.6
  for (const next of route) {
    const d = distance(last,next)
    for (;carry<d && all.length<70;carry+=id==='trail'?1.5:1.1) {
      const u = carry/d, n = all.length, x = last.x+(next.x-last.x)*u, z = last.z+(next.z-last.z)*u
      const y = ctx.floor(x,z)
      if (y==null) continue
      const g = group(root,x+.3*Math.sin(n*2.4),y+.07,z+.3*Math.cos(n*2.4))
      if (id==='trail') for (let i=0;i<3;i++) shape(g,new SphereGeometry(.085,10,8),colours.bean,.17*Math.sin(i*2.1),.05,.17*Math.cos(i*2.1)).scale.x = 1.4
      else if (n%2) sole(g,0,0,Math.atan2(next.x-last.x,next.z-last.z),0x2f6fa8).scale.setScalar(1.6)
      else shape(g,new CylinderGeometry(.2,.2,.02,14),colours.water,0,0,0)
      all.push(g)
    }
    carry -= d
    last = next
  }
  return { tick() {
    if (id==='trail') for (const g of all) if (g.visible && distance(ctx.hero,g.position)<1.1) { g.visible = false; ctx.sound('tap') }
  },dispose:()=>free(root) }
}

function road(ctx,id,to) {
  const n = roads[id]
  const part = along(ctx,id,{to,guide:guides[id],spots:Array.from({length:n},(_,i)=>calls[id][i%calls[id].length])})
  const trail = crumbs(ctx,to,id)
  if (id==='drips') {
    const g = ctx.scene.getObjectByName(guides[id])
    if (g) shroud(g,{h:2.2,r:.42,hem:.7}).position.y = .24
  }
  // Arriving is enough, however fast he ran and whatever he missed.
  const walk = part.tick
  let arrived = false
  part.tick = dt=>{
    if (arrived) return
    trail.tick()
    if (distance(ctx.hero,to)>to.radius+1.5) return walk(dt)
    arrived = !!ctx.commit(id,{arrived:true,checkpoint:{}})?.ok
  }
  const dispose = part.dispose
  part.dispose = ()=>{ trail.dispose(); dispose() }
  return part
}

export function mount(ctx) {
  const {id,goal} = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-beans'].at))
  const at = places[goal.place]
  // The cart and the walk with the taper end somewhere else than they began.
  // The win is saved first, so put him there now, also after a reload.
  if (ctx.data.carried && distance(ctx.hero,at)>at.radius && ctx.hero.at(at.x,at.z)) ctx.checkpoint({})
  const dusk = (later.includes(id) || tints[id]) && night(ctx,tints[id])
  if (roads[id]) {
    const part = road(ctx,id,at), dispose = part.dispose, tick = part.tick
    // The guide and his sheet stay bright, the street goes blue.
    part.tick = dt=>{ tick(dt); dusk?.lit?.() }
    dusk?.lit?.()
    part.dispose = ()=>{ dispose(); dusk?.dispose?.() }
    return part
  }
  let part
  ctx.prompt('Hint',null,{text:goal.text})
  function begin() {
    if (id==='robbers' || id==='guest') {
      ctx.hero.at(at.x,at.z)
      part = contest(ctx,id,dusk)
    } else part = (day[id] || dark[id])(ending(ctx,id),at,places.pits)
    dusk?.lit?.()
  }
  return {
    hands:true,
    get targets() { return part?.targets }, get expected() { return part?.expected },
    get decision() { return part?.decision }, get game() { return part?.game }, get view() { return part?.view },
    get marks() { return part?.marks }, get light() { return part?.light },
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) {
      if (!part && distance(ctx.hero,at)<=at.radius+1.5) begin()
      part?.tick?.(dt)
      dusk?.lit?.()
    },
    tap:hit=>part?.tap?.(hit),
    dispose() { part?.dispose(); dusk?.dispose?.() }
  }
}
// The step after the cart, or after the lamp walk, starts at its own place.
function ending(ctx,id) {
  if (!['cart','wicks','book','prints'].includes(id)) return ctx
  const local = Object.create(ctx)
  local.commit = (key,e,after)=>ctx.commit(key,{...e,checkpoint:{carried:true}},after)
  return local
}

// (Played in the street, the boy stands there until he has gone. The shrine waits for his next visit.)
export const revisit = ctx=>globalThis.__story?.().cast?.length ? undefined : remains(ctx,places.shrine)
