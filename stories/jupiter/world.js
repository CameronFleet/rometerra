import { along } from '../parts/along.js'
import { distance, free, group } from '../parts/props.js'
import { places } from './story.js'
import { actions, roads, carries } from './rules.js'
import { feeder, dish, vow } from './coops.js'
import { yardWork } from './yard.js'
import { carry } from './carry.js'
import { measure, contest } from './stall.js'
import { grille, spring } from './water.js'
import { catching, store, roast, grind } from './bake.js'
import { proof, answer, letter } from './temple.js'
import { dressing } from './ending.js'
import { basket, grains } from './props.js'

const calls = ['He’s leaking barley. Follow the trail.','He stopped to pinch the hole.','Down to Cominia’s stall.']
function road(ctx,id,to) {
  const part = along(ctx,id,{ to,guide:'eques',spots:calls })
  const g = ctx.scene.getObjectByName('eques')
  const trail = group(ctx.scene), crumbs = Array.from({length:14},()=>grains(trail,6,.2,undefined,.03,0,.06))
  let n = 0, drop = { x:ctx.hero.x,z:ctx.hero.z }
  for (const m of crumbs) m.visible = false
  if (g) { const loot = basket(g,-.05,.78,-.42); loot.rotation.z = .35 }
  // Arriving is enough, however fast he ran and however many rings he missed.
  const walk = part.tick
  let arrived = false
  const tick = dt=>{
    if (arrived) return
    if (distance(ctx.hero,to)>to.radius+1.5) {
      walk(dt)
      if (g && distance(g.position,drop)>1.3) {
        const m = crumbs[n++%crumbs.length], y = ctx.floor(g.position.x,g.position.z)
        if (y!=null) { m.visible = true; m.position.set(g.position.x,y,g.position.z) }
        drop = { x:g.position.x,z:g.position.z }
      }
      return
    }
    arrived = !!ctx.commit(id,{ arrived:true,checkpoint:{} })?.ok
  }
  return { hands:true,road:true,tick,get find() { return part.find },tap:hit=>part.tap(hit),dispose() { part.dispose(); free(trail) } }
}
const scenes = { feeder,hen:yardWork,scoop:measure,snatch:contest,dish,vow,tag:grille,dip:spring,
  sack:catching,seal:store,roast,grind,proof,answer,letter }

export function mount(ctx) {
  const { id,goal } = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-jupiter'].at))
  const at = places[goal.place]
  if (roads[id]) return road(ctx,id,at)
  let part
  ctx.prompt('Hint',null,{ text:ctx.data.recap || goal.text })
  const build = ()=>{
    if (part || distance(ctx.hero,at)>at.radius+1.5) return
    if (id==='snatch') ctx.hero.at(at.x,at.z)
    part = carries.includes(id) ? carry(ctx,id,at) : scenes[id](ctx,at)
  }
  // Already there: the first drawn frame has this step's own camera.
  // A ring can only start once the runtime knows this world.
  if (id!=='snatch') build()
  return {
    hands:true,
    get targets() { return part?.targets },
    get expected() { return part?.expected },
    get decision() { return part?.decision },
    get game() { return part?.game },
    get view() { return part?.view },
    get part() { return part },
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) { build(); part?.tick?.(dt) },
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}

// Passive dressing on a later visit to the Arx. The street owns input and camera.
export function revisit(ctx) {
  const q = ctx.s.quests?.['st-jupiter']
  if (!q?.done) return
  // (Played in the street, his people stand there until he has gone. The picture waits for his next visit.)
  if (globalThis.__story?.().cast?.length) return
  const { x,z,yaw } = places.coops
  const root = group(ctx.scene,x,(ctx.floor(x,z) ?? 0)+.05,z)
  root.rotation.y = yaw
  dressing(root,q.flags?.answer==='replace' ? 'replace' : 'expose')
  return { dispose:()=>free(root) }
}
