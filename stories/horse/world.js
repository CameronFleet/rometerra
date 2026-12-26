import { distance, free, group } from '../parts/props.js'
import { places } from './story.js'
import { actions, fights, roads } from './rules.js'
import { altar, fall, pens, pila, prints } from './drill.js'
import { roof } from './roof.js'
import { stew, swim, tonic } from './groom.js'
import { lesson, line, receipt, sealWax } from './hall.js'
import { gate, rider, road } from './road.js'
import { contest } from './fights.js'
import { closing, dressing } from './ending.js'

const scenes = { fall,pila,roof,altar,pens,prints,swim,tonic,stew,wax:sealWax,line,gate,rider,receipt,
  lesson:(ctx,at)=>lesson(ctx,at,closing),
  spar:ctx=>contest(ctx,'spar'),scout:ctx=>contest(ctx,'scout'),bassus:ctx=>contest(ctx,'bassus') }

// A scene can begin on the last step of a walk. The street is then no longer
// drawn anew, and the walk's own big ring stays lying on the ground. Put it out.
// The street lights it again by itself on the next walk.
function clean(ctx) {
  let top = ctx.scene
  while (top.parent) top = top.parent
  for (const m of top.children)
    if (m.geometry?.type==='RingGeometry' && [0xffe067,0x9d370e].includes(m.material.color?.getHex())) m.visible = false
}

export function mount(ctx) {
  const { id,goal } = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-horse'].at))
  const at = places[goal.place]
  if (roads[id]) return road(ctx,id,at)
  let part
  ctx.prompt('Hint',null,{ text:ctx.data.recap || goal.text })
  const build = () => {
    if (part || distance(ctx.hero,at)>at.radius+1.5) return
    if (fights.includes(id)) ctx.hero.at(at.x,at.z)
    part = scenes[id](ctx,at)
    clean(ctx)
  }
  // Already there: the first drawn frame has this step's own camera.
  // A ring can only start once the runtime knows this world.
  if (!fights.includes(id)) build()
  return {
    hands:true,
    get targets() { return part?.targets },
    get expected() { return part?.expected },
    get decision() { return part?.decision },
    get game() { return part?.game },
    get drill() { return part?.drill },
    get view() { return part?.view },
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) { build(); if (part) clean(ctx); part?.tick?.(dt) },
    drag:p=>part?.drag?.(p),
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}

// Seen on a later visit to the drill field: the boy in the courier line, or
// last in the file with the feed bag. The street keeps input and camera.
export function revisit(ctx) {
  const q = ctx.s.quests?.['st-horse']
  if (!q?.done) return
  const { x,z,yaw } = places.edge
  const root = group(ctx.scene,x+3.4,(ctx.floor(x+3.4,z-2.2) ?? ctx.floor(x,z) ?? 0)+.03,z-2.2)
  root.rotation.y = yaw || 0
  const { tick } = dressing(root,q.flags?.rider==='rufus' ? 'rufus' : 'groom')
  let t = 0
  return { tick(dt) { if (!ctx.still) tick(t += dt) },dispose:()=>free(root) }
}
