import { distance, free, group } from '../parts/props.js'
import { places } from './story.js'
import { actions, fights } from './rules.js'
import { heels, pin, receipts } from './comitium.js'
import { flip, shutter, spokes, strap } from './street.js'
import { answer, book } from './gate.js'
import { axle, chock, seat } from './river.js'
import { crowd, keeper } from './market.js'
import { haul } from './haul.js'
import { contest } from './fights.js'
import { closing, dressing } from './ending.js'

const scenes = { heels,pin,receipts,shutter,wheel:spokes,sign:flip,strap,book,answer,chock,axle,seat,crowd,
  tail:(ctx,at)=>haul(ctx,'tail',at), crossing:(ctx,at)=>haul(ctx,'crossing',at),
  keeper:(ctx,at)=>keeper(ctx,at,closing),
  reader:ctx=>contest(ctx,'reader'), line:ctx=>contest(ctx,'line'), toll:ctx=>contest(ctx,'toll') }

export function mount(ctx) {
  const { id,goal } = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-feud'].at))
  const at = places[goal.place]
  let part, last
  ctx.prompt('Hint',null,{ text:ctx.data.recap || goal.text })
  const build = () => {
    if (part || distance(ctx.hero,at)>at.radius+1.5) return
    if (fights.includes(id)) ctx.hero.at(at.x,at.z)
    part = scenes[id](ctx,at)
  }
  // A road may pass the place, loop round a kerb and come back. The scene waits
  // until he stands there, or the first touch would fall out of reach.
  const arrived = () => {
    const { x,z } = ctx.hero, still = last && Math.hypot(x-last.x,z-last.z)<.005
    last = { x,z }
    return still || distance(ctx.hero,at)<.6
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
    get creak() { return part?.creak },
    get says() { return part?.says },
    get view() { return part?.view },
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) {
      if (!part && arrived()) build()
      part?.tick?.(dt)
    },
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}

// On every later visit to the cattle market: whoever he chose keeps the watch.
export function revisit(ctx) {
  const q = ctx.s.quests?.['st-feud']
  if (!q?.done) return
  // (Played in the street, his people stand there until he has gone. The picture waits for his next visit.)
  if (globalThis.__story?.().cast?.length) return
  const { x,z,yaw } = places.market
  const root = group(ctx.scene,x+3,(ctx.floor(x+3,z-2.5) ?? ctx.floor(x,z) ?? 0)+.03,z-2.5)
  root.rotation.y = yaw || 0
  const { tick } = dressing(root,q.flags?.keeper==='compact' ? 'compact' : 'stewards')
  let t = 0
  return { tick(dt) { if (!ctx.still) tick(t += dt) },dispose:()=>free(root) }
}
