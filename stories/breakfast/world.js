import { distance, free, group } from '../parts/props.js'
import { places } from './story.js'
import { loading } from './house.js'
import { actions, fights, guests } from './rules.js'
import { court } from './court.js'
import { copy, fold } from './desk.js'
import { door, offer, sandals } from './porch.js'
import { cushioned, letter, settle } from './garden.js'
import { carry, lift } from './litter.js'
import { contest } from './fights.js'
import { dressing, lesson, receipt } from './ending.js'

const scenes = { fold,copy,door,offer,sandals,cushion:cushioned,letter,bench:settle,lift,receipt,lesson }
for (const id of Object.keys(guests)) scenes[id] = (ctx,at)=>court(ctx,id,at)
for (const id of fights) scenes[id] = ctx=>contest(ctx,id)

export function mount(ctx) {
  const { id,goal } = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-breakfast'].at))
  const at = places[goal.place]
  if (id==='carry') return carry(ctx,at)
  let part, waited = 0
  ctx.prompt('Hint',null,{ text:ctx.data.recap || goal.text })
  const build = () => {
    if (part || distance(ctx.hero,at)>at.radius+1.5) return
    // (Ten seconds at most: a room that never comes must not hold up the story.)
    if (loading(at) && waited<10) return
    if (fights.includes(id)) ctx.hero.at(at.x,at.z)
    part = scenes[id](ctx,at)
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
    get referee() { return part?.referee },
    get view() { return part?.view },
    // In the garden: who is waiting, and which doorway is in the picture.
    get guest() { return part?.guest },
    get facing() { return part?.facing },
    get flow() { return part?.flow },
    get cast() { return part?.cast },
    toward:door=>part?.toward?.(door),
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) { if (!part && distance(ctx.hero,at)<=at.radius+1.5) waited += dt; build(); part?.tick?.(dt) },
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}

// Seen on a later visit to the yard by the litters: the bearers at a table of their
// own, or the red litter marked paid. The street keeps input and camera.
export function revisit(ctx) {
  const q = ctx.s.quests?.['st-breakfast']
  if (!q?.done) return
  const { x,z,yaw } = places.rank, u = x+3.2, v = z-1.6
  const root = group(ctx.scene,u,(ctx.floor(u,v) ?? ctx.floor(x,z) ?? 0)+.03,v)
  root.rotation.y = yaw || 0
  const { tick } = dressing(root,q.flags?.letter!=='private')
  let t = 0
  return { tick(dt) { if (!ctx.still) tick(t += dt) },dispose:()=>free(root) }
}
