import { story } from './story.js'
import { match } from './bout.js'
import { close } from '../../../../stories/parts/close.js'
import { touch } from '../../../../stories/parts/touch.js'
import { along } from '../../../../stories/parts/along.js'
import { door } from '../../../../stories/parts/door.js'
import { fight } from '../../../../stories/parts/fight.js'

const seals = [
  { name:'left', at:[-.32,0], line:'Lift the left seal.', sound:'snap', next:'right',
    move:mesh=>mesh.visible=false },
  { name:'right', at:[.32,0], line:'Now the other.', wrong:'The cord catches.', sound:'coin' }
]
export function mount(ctx) {
  const action = story.actions.find(a=>a.at===ctx.s.quests['st-potter'].at)
  const { id } = action
  const at = story.places[action.goal.place]
  if (id==='carry') return along(ctx,id,{ to:at, guide:'runner', company:['vendor'], carry:true,
    spots:['Walk through the first ring.','Through the second ring.'] })
  let part
  return {
    hands:true,
    get targets() { return part?.targets },
    get expected() { return part?.expected },
    get decision() { return part?.decision },
    get game() { return part?.game },
    tick(dt) {
      if (!part && Math.hypot(ctx.hero.x-at.x,ctx.hero.z-at.z) <= (at.radius ?? 1.5)+1.5) {
        if (id==='seal') part = touch(ctx,close(ctx,'table'),id,seals)
        if (id==='pots') part = fight(ctx,match)
        if (id==='enter') part = door(ctx,id,at)
      }
      part?.tick?.(dt)
    },
    tap:hit=>part?.tap?.(hit), dispose:()=>part?.dispose()
  }
}
