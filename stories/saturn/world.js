import {riverYaw} from './places.js'
import { current, progress, story } from './story.js'
import * as T from 'three'
import { close } from './close.js'
import { group } from './props.js'
import { chase } from './scenes/hem.js'
import { work } from './scenes/work.js'
import { levelVault, needsPassage, passage } from './vault.js'
import { stand } from './stand.js'
import { makeDust } from './scenes/dust.js'
import { mount as countRoom } from './count.js'

// Mirror the held perspective for projecting the actors' local targets.
// The runtime casts against the visible meshes with the drawn camera.
function framing(ctx) {
  const camera=new T.PerspectiveCamera(49,1,0.1,470)
  let width,height
  function resize() {
    width=globalThis.innerWidth || 390
    height=globalThis.innerHeight || 844
    camera.aspect=width/height
    camera.updateProjectionMatrix()
  }
  resize()
  return {
    camera,resize,get width(){return width},get height(){return height},
    distance:span=>span/(2*Math.tan(49*Math.PI/360)),
    project(point) {
      const v=point.clone().project(camera)
      return {x:(1+v.x)*width/2,y:(1-v.y)*height/2,depth:point.distanceTo(camera.position)}
    },
    hold(eye,aim,hideHero=true) {
      camera.position.copy(eye)
      camera.lookAt(aim)
      camera.updateMatrixWorld()
      ctx.camera.hold(eye,aim,0,{hideHero})
    }
  }
}

// The stand-alone rehearsals have no street, contact or followed slot.
export function mount(ctx) {
  if(!ctx.hero || !ctx.s?.receipts?.stories?.slots?.saturn) {
    const state=ctx.s?.quests?.['st-saturn']
    if(state?.at===100 || state?.at===110) return stand(ctx,state)
    const data=state?.flags?.gaps==null ? ctx.data : state.flags
    return countRoom({...ctx,data,makeDust,january:true})
  }
  const state=progress(ctx.s)
  // The runtime gives us a frozen snapshot. A walk out and back can
  // reopen this same mount, so keep its accepted checkpoints too.
  const checkpoint=ctx.checkpoint
  ctx={...ctx,checkpoint(data) {
    if(!checkpoint(data)) return false
    state.data=structuredClone(data)
    return true
  }}
  const step=story.actions.find(a=>a.at===state.at)
  const action=current(state), id=action.id
  const where=story.places[step.goal.place]
  const near=()=>Math.hypot(ctx.hero.x-where.x,ctx.hero.z-where.z)<=where.radius+1.5
  const view=framing(ctx)
  let part,disposed=false,brief,seen=false,still=0,prevX,prevZ
  const { flags }=state
  function finish(e) {
    if(disposed) return
    const record={...state.data.record}
    if(id==='hide') record.lostPage=e.choice==='oil'?'buyer':'witnesses'
    if(id==='plea') record.saved=e.choice==='guard'?'original':'names'
    if(id==='aquila') {
      record.aquila=e.choice
      record.desk=e.choice==='named'?'sealed':'repaying'
    }
    if(id==='hire') record.junior=true
    if(id==='enter') record.lantern=true
    if(id==='iron') Object.assign(record,{scriba:true,purse:true})
    if(id==='slip') record.inspected=true
    if(id==='rack'||id==='dust') Object.assign(record,e.rails)
    const evidence={...e}
    if(step.safe) evidence.checkpoint={record,...(e.rails?{rails:e.rails}:{})}
    if(id==='dust') evidence.checkpoint.reveal=true
    if(id==='hire') evidence.checkpoint.reply=['Corax','Sixty. You’re a junior clerk now.']
    if(id==='hide') evidence.checkpoint.reply=['False clerk',e.choice==='oil'?'That was the buyer’s copy.':'Just the witnesses, then.']
    if(id==='sparrow') evidence.checkpoint.reply=['Sparrow','You carry it. I’m done.']
    const r=ctx.act(step.id,evidence)
    if(!r.ok && !disposed) {
      ctx.say('Corax','Hold on. Let’s try that again.')
      part?.dispose()
      open()
    }
    return r
  }
  function open() {
    const insert=['rack','dust','hire','hide','sparrow'].includes(id)
    const below=insert || ['watch','crew','defend','threshold','enter','lamp','gold','silver','recover','sack'].includes(step.id)
    const root=group(ctx.scene,where.x,below?-74:ctx.floor(where.x,where.z),where.z)
    ctx.clearing?.(where,5)
    if(step.goal.place==='bank') {
      root.rotation.y=riverYaw
      root.position.y+=0.34
    } else if(!below && id!=='runner') {
      // Leave the traveller on the near side of the prop, out of the
      // line between the camera and the two hands.
      root.position.x+=ctx.hero.x>=where.x?-1.74:1.74
      root.position.z-=0.92
    }
    if(below && !insert) {
      const { THREE:T }=ctx
      const stone=new T.Mesh(new T.BoxGeometry(32,0.24,32),new T.MeshStandardMaterial({color:0x684639}))
      stone.position.y=['watch','crew','defend','threshold','enter'].includes(id)?-0.16:-0.12
      root.add(stone,new T.HemisphereLight(0xffe1ad,0x876450,1.5))
    }
    part=(insert?close:id==='runner'?chase:work)(ctx,view,root,state,action,finish)
    if(id==='enter' || id==='sack') levelVault(root)
    brief=null
  }
  function enter() {
    if(!seen && state.data.recap) ctx.say('Corax',state.data.recap)
    seen=true
    if(needsPassage(id,state)) part=passage(ctx,view,state,id,()=>{
      part.dispose()
      open()
      part.tick(0)
    })
    else open()
  }
  function leave() {
    part?.dispose()
    part=null
    ctx.camera.release()
  }
  if(state.data.reply) ctx.say(...state.data.reply)
  ctx.prompt('Hint',null,{text:action.goal.text})
  return {
    // Keep the stage clear from the first tap until the fight or film takes over.
    hands:step.type==='fight' || ['threshold','dust','runner','bridge','iron'].includes(id),
    tick(dt) {
      if(disposed) return
      if(!near()) {
        if(part) leave()
        return
      }
      if(id==='lamp' && flags.lantern || id==='balance' && flags.purse)
        return finish({carried:true})
      if(step.id==='aquila' && flags.aquila) return finish({choice:flags.aquila,filed:true})
      view.resize()
      if(!part) {
        // A long Go walk can enter the action radius well before the
        // player stops. Keep the street camera until the last stride.
        if(ctx.hero.x!==prevX || ctx.hero.z!==prevZ) {
          prevX=ctx.hero.x
          prevZ=ctx.hero.z
          still=0
        }
        if((still+=dt)<0.16) return
        enter()
      }
      part.tick(dt)
      if(disposed || !part) return
      if(brief!==part.hint) {
        brief=part.hint
        ctx.prompt('Hint',null,{who:'Lucius',text:brief||action.goal.text})
      }
    },
    tap(hit) {
      if(disposed || !part || !hit?.point) return false
      const p=view.project(hit.point)
      if(hit.dragFrom) p.from=view.project(hit.dragFrom)
      part.tap(p)
      return true
    },
    get targets(){return part?.ready?part.targets:{}},
    get fight(){return part?.fight},
    get duel(){return part?.duel},
    coveredBy:point=>ctx.coveredBy?.(point)??null,
    leave,
    dispose() {
      if(disposed) return
      disposed=true
      leave()
    }
  }
}
