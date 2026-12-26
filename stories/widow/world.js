import { along } from '../parts/along.js'
import { door } from './door.js'
import { box, distance, free, group } from '../parts/props.js'
import { places, large } from './story.js'
import { actions, roads } from './rules.js'
import { sale, rugSeller, cupStall } from './sale.js'
import { climb, seat, fork } from './rows.js'
import { runaway, contest, slip, rehearsal } from './trunk.js'
import { mend } from './seal.js'
import { joined, bidding, casting, receipt, lesson } from './farce.js'
import { closing, dressing } from './ending.js'
import { red, thumb, trunk, veil, wear, white } from './cast.js'

const calls = {
  follow:['Follow the bandaged thumb.','White gauze, red knot.','She’s crossing. Stay with that hand.','Behind the hanging rug!'],
  nose:['Long nose, same thumb.','Follow the hand, not the face.','She’s picking threads off it.','To the cup stall.'],
  seats:['Third face. Same hand.','She’s heading for the theatre.','Up to Pompey’s seats.'],
  avenue:['Down to the garden.','Black veil, white thumb.'],
  wheels:['Follow the squeaky wheels.','They’re taking the company’s trunk.','Keep the trunk in sight.','It nearly tipped at that corner.','Mind the kerb. They didn’t.','Hear that? One wheel’s loose.','Round by the portico.','Into the open square.'],
  clapping:['Follow the clapping.','The company’s at rehearsal.'],
  wax:['Bring the warrant to the river.','Keep the wax out of the sun.','To Marcellus’ river gate.']
}
const guides = { follow:'livia',nose:'livia',seats:'livia',avenue:'livia',wheels:'porter',clapping:'fuller',wax:'livia' }
function road(ctx,id,to) {
  const model = guides[id]
  const part = along(ctx,id,{ to,guide:model,spots:calls[id] })
  const g = ctx.scene.getObjectByName(model)
  let wheel
  if (g) {
    // The model is posed by the shared part. Dress the same figure.
    if (model==='livia') {
      const fake = { g,joints:[] }
      if (id==='follow' || id==='avenue') veil(fake,0)
      if (id==='nose') wear(fake,'nose')
      if (id==='seats') wear(fake,'pale')
      // Held high behind her, so it leads the way from the back.
      const flag = group(g,.52,1.95,-.12)
      const rig = { joints:[group(flag,0,.3,0)] }
      rig.joints[0].rotation.x = Math.PI
      thumb(rig,true)
      box(flag,0xc98259,0,-.32,.03,.11,.75,.11)
      const tail = box(flag,white,.1,.12,-.2,.09,.05,.5)
      tail.rotation.x = -.6
      box(flag,red,.1,-.05,-.44,.1,.06,.12)
    } else if (id==='wheels') {
      wheel = trunk(g,0,.98)
      wheel.rotation.y = Math.PI
    } else wear({ g },'red').position.set(0,2.35,-.1)
  }
  // Arriving is enough, however fast he ran and however many rings he
  // missed. The shared part still counts them on an ordinary walk.
  const walk = part.tick
  let arrived = false,last
  const tick = dt => {
    if (arrived) return
    if (distance(ctx.hero,to)>to.radius+1.5) {
      walk(dt)
      if (wheel && last) for (const w of wheel.wheels) w.rotation.z -= distance(last,ctx.hero)/.24
      last = { x:ctx.hero.x,z:ctx.hero.z }
      return
    }
    arrived = !!ctx.commit(id,{ arrived:true,checkpoint:{} })?.ok
  }
  return { hands:true,road:true,tick,get find() { return part.find },tap:hit=>part.tap(hit),dispose:()=>part.dispose() }
}
const scenes = { spear:sale,rug:rugSeller,cups:cupStall,climb,seat,fork,trunk:runaway,slip,couch:rehearsal,
  seal:mend,veil:joined,bid:bidding,part:casting,sign:receipt,
  lesson:(ctx,at)=>lesson(ctx,at,closing),
  court:contest,
  door:(ctx,at)=>door(ctx,'door',{ ...at,width:large?2.7:4.7 }) }

export function mount(ctx) {
  const { id,goal } = actions.find(a=>a.at===(ctx.data.at ?? ctx.s.quests['st-widow'].at))
  const at = places[goal.place]
  if (roads[id]) return road(ctx,id,at)
  let part
  ctx.prompt('Hint',null,{ text:ctx.data.recap || goal.text })
  const build = () => {
    if (part || distance(ctx.hero,at)>at.radius+1.5) return
    if (id==='court') ctx.hero.at(at.x,at.z)
    part = scenes[id](ctx,at)
  }
  // Already there: the first drawn frame has this step's own camera.
  // A ring can only start once the runtime knows this world.
  if (id!=='court') build()
  return {
    hands:true,
    get targets() { return part?.targets },
    get expected() { return part?.expected },
    get decision() { return part?.decision },
    get game() { return part?.game },
    get view() { return part?.view },
    get board() { return part?.board },
    hitTest:(name,p)=>part?.hitTest?.(name,p),
    tick(dt) { build(); part?.tick?.(dt) },
    tap:hit=>part?.tap?.(hit),
    dispose:()=>part?.dispose()
  }
}

// Passive dressing on a later visit. The street owns input and camera.
export function revisit(ctx) {
  const q = ctx.s.quests?.['st-widow']
  if (!q?.done) return
  const { x,z,yaw } = places.stage
  const root = group(ctx.scene,x,(ctx.floor(x,z) ?? 0)+.05,z)
  root.rotation.y = yaw
  dressing(root,q.flags?.part==='script' ? 'script' : 'rope')
  return { dispose:()=>free(root) }
}
