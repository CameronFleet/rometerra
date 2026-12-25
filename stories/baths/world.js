import { along } from '../parts/along.js'
import { distance, box, group, free, shape } from '../parts/props.js'
import { places } from './story.js'
import { actions, roads } from './rules.js'
import { contest } from './fights.js'
import { linenWork } from './linen.js'
import { ball, crossing } from './games.js'
import { dressing } from './ending.js'
import { SphereGeometry } from 'three'

const calls = {
  chase:['Catch the man in red!','Past the pegs!','Out onto the paving!'],
  trail:['Follow the dripping towels.','Look for the red hem.','Keep the washer in sight.'],
  pool:['Follow the thread to the pool.','Stay with the thrower.'],
  yard:['Take the money to the dry yard.','Keep clear of the pool.'],
  home:['Keep the coin jar level.','Take the jar back to Syrus.']
}
function road(ctx,id,to) {
  const guide=id==='chase'?'runner':id==='yard'?'porter':'fuller'
  const spots=Array.from({length:roads[id]},(_,i)=>calls[id][i%calls[id].length])
  const part=along(ctx,id,{to,guide,spots,carry:id==='home'})
  const jar=ctx.scene.getObjectByName('water jar')
  if (jar) {
    for (let i=0;i<5;i++) {
      const coin=box(jar,0xffc850,Math.sin(i*2.4)*.14,.255,Math.cos(i*2.4)*.14,.095,.032,.087)
      coin.rotation.y=i
    }
  }
  const g=ctx.scene.getObjectByName(guide)
  if (g) {
    // Let the same towel show across his shoulder when he turns a corner.
    box(g,0xbe2619,.22,1.38,0,.25,.14,.79)
    box(g,0xbe2619,.26,1.12,.416,.26,.57,.09)
    box(g,0xffcb75,.26,.93,.47,.26,.053,.019)
    const hem=group(g,0,1.32,-.35)
    box(hem,0xbe2619,0,0,0,.45,.84,.09)
    box(hem,0xffcb75,0,-.31,-.05,.45,.067,.012)
    // Straight city legs sometimes cut across the grid route between
    // two brass rings. The washer leaves a continuous trail either way.
    if (id==='trail' || id==='chase') {
      const drops=Array.from({length:4},()=>shape(hem,new SphereGeometry(.057,7,5),0x4bd7f4,0,0,0))
      let t=0
      const walk=part.tick
      part.tick=dt=>{
        walk(dt)
        if (!ctx.still) t+=dt
        drops.forEach((drop,i)=>{
          const u=(t*1.4+i*.25)%1
          drop.position.set(i%2?.17:-.17,-.39-.86*u*u,-.08)
          drop.scale.y=1+u
        })
      }
    }
  }
  // Go stops inside the runtime's goal radius. Even a single long
  // frame can cross several rings, or leave the jar tilted on arrival.
  const walk=part.tick
  let arrived=false
  part.tick=dt=>{
    if (arrived) return
    if (distance(ctx.hero,to)>to.radius+1.5) return walk(dt)
    arrived=ctx.commit(id,{arrived:true,carried:id==='home',checkpoint:{}})?.ok
  }
  return part
}

export function mount(ctx) {
  const {id,goal}=actions.find(a=>a.at===(ctx.data.at??ctx.s.quests['st-baths'].at))
  const at=places[goal.place]
  if (roads[id]) return road(ctx,id,at)
  // The final swim saves on the dry entry cell before its closing shot.
  // Reloading there must also bring Lucius out at the runner's hook.
  if (id==='hem' && ctx.data.crossed && distance(ctx.hero,places.near)<2 && ctx.hero.at(at.x,at.z))
    ctx.checkpoint({})
  let part
  ctx.prompt('Hint',null,{text:ctx.data.recap || goal.text})
  return {
    hands:true,
    get targets(){return part?.targets},
    get expected(){return part?.expected},
    get decision(){return part?.decision},
    get game(){return part?.game},
    get view(){return part?.view},
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) {
      if (!part && distance(ctx.hero,at)<=at.radius+1.5) {
        if (id==='collector'||id==='plug') {
          ctx.hero.at(at.x,at.z)
          part=contest(ctx,id==='plug')
        }
        else if (id==='ball') part=ball(ctx,at)
        else if (id==='swim') part=crossing(ctx,at)
        else part=linenWork(ctx,id,at)
      }
      part?.tick?.(dt)
    },
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}

// Passive city hook. The same dressing is used for the paid shot and
// a later visit, including when the only evidence is an old bath tally.
export function revisit(ctx) {
  const q=ctx.s.quests?.['st-baths']
  const choice=q?.done?q.flags?.list:({4:'warn',5:'sell'})[ctx.s.bath?.step]
  if (!['warn','sell'].includes(choice)) return
  const {x,z}=places.pegs
  const root=group(ctx.scene,x+1.52,(ctx.floor(x,z)??0)+.1,z)
  root.rotation.y=-Math.PI/2
  dressing(root,choice)
  return {dispose:()=>free(root)}
}
