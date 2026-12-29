import * as T from 'three'
import { mount as countRoom } from './count.js'
import { mount as sparrow } from './fights/sparrow.js'
import { makeDust } from './scenes/dust.js'
import { stand } from './stand.js'
import { count, dustLine } from './rules.js'
import { vowModifiers } from '../../src/quests/vows.js'

import { applyGoods } from '../store.js'

// Reserve only a meal the shared store will accept. The real bag is
// charged atomically with the win, never on a lost or abandoned attempt.
export function provisions(ctx) {
  const pack=structuredClone(ctx.s)
  const effects=[]
  return {effects,get available(){return applyGoods({...pack},[ctx.eat()])},take(){
    const command=ctx.eat()
    if(!applyGoods(pack,[command])) return 0
    effects.push(command)
    return pack.meal
  }}
}

const V=(...v)=>new T.Vector3(...v)
export function close(ctx,view,root,state,action,finish) {
  const id=action.id
  const rack=id==='rack' || id==='dust', fight=id==='sparrow'
  let game,result,width,height,food,disposed=false
  let replay=id==='hire' && state.data.reveal
  let phase=state.data.phase ?? state.flags.phase ?? 0
  let losses=state.data.losses ?? state.flags.losses ?? 0
  const remember=()=>ctx.checkpoint({...state.data,phase,losses:Math.min(2,losses)})
  const offset=root.getWorldPosition(V())
  const localLens=new T.PerspectiveCamera(49,1,1,470)
  const base={ ...ctx,scene:root,width:view.width,height:view.height,project:v=>view.project(v) }
  function begin() {
    if(replay) return countRoom({...base,data:state.data.rails,lens:view.camera,makeDust,january:true,replay:true})
    if(fight) food=provisions(ctx)
    if(fight) return sparrow({ ...base,phase,losses,lens:localLens,takeFood:food.take,
      scale:n=>n*vowModifiers(ctx.s).damage.close,
      onPhase:n=>{phase=n;losses=0;remember()},
      onEnd:status=>{
        if(status==='won') return finish({status,effects:food.effects})
        if(status==='lost') {losses++;remember()}
        if(status!=='left') result=status
      }
    })
    if(!rack) return stand({...base,act:(k,evidence)=>finish(evidence)},state)
    const data=state.data.rails || state.flags
    return countRoom({...base,data,lens:view.camera,makeDust,january:true,
      checkpoint:undefined,
      act(k,evidence) {
        const r=count(game.data,evidence)
        if(!r.ok) return {ok:false}
        if(r.scene || k==='rack' && r.data.gaps===3) return finish({last:evidence,rails:r.data})
        if(!ctx.checkpoint({ ...state.data,rails:r.data })) return {ok:false}
        return {ok:true}
      }})
  }
  function frame() {
    if(width!==view.width || height!==view.height) {
      width=view.width
      height=view.height
      game.resize(width,height)
    }
    const shelf=rack||replay
    const c=game.camera,dir=c.getWorldDirection(V())
    const aim=c.position.clone().addScaledVector(dir,shelf?Math.hypot(18,5.1):fight?24:Math.hypot(12.6-1.16,10.5))
    if(!shelf) aim.add(offset)
    if(shelf && c.top>=4 && width>height) aim.y-=0.43
    if(fight) aim.y-=0.39
    const d=view.distance(2*c.top)*(fight?1.29:1)
    const eye=aim.clone().addScaledVector(dir,-d)
    view.hold(eye,aim)
    if(fight) {
      localLens.copy(view.camera)
      localLens.position.sub(offset)
      localLens.updateMatrixWorld()
    }
  }
  game=begin()
  frame()
  if(replay) {
    const {reveal,...ready}=state.data
    ctx.checkpoint(ready)
    let previous=0
    ctx.play({seconds:game.film.seconds,lines:game.film.lines,run(_,t) {
      game.tick(t-previous)
      previous=t
      frame()
    }},{onEnd(){
      game.dispose()
      replay=false
      game=begin()
      width=null
      frame()
    }})
  }
  function tick(dt) {
    if(replay || disposed) return
    game.tick(dt)
    if(!disposed) frame()
  }
  function targets() {
    if(fight) return {sparrow:game.target}
    if(!rack) return game.targets
    const at=(x,y,z)=>view.project(V(x,y,z).add(offset))
    const d=game.data,k=game.kind
    if(id==='dust') {
      const [x,y]=dustLine[d.trace]
      return {dust:at(x,y,0.61)}
    }
    const rows={}
    for(let i=0;i<5;i++) if(!(d[k] & (1<<i))) rows[k+i]=at(1.75,6.35-i,0.42)
    if(d[k]===31) {
      if(d.gaps & (k==='bars'?1:2)) rows.turn=at(2.59,4.38,0.88)
      else rows.gap=at(k==='bars'?1.19:1.82,2.35,0.42)
    }
    return rows
  }
  return {
    tick, get ready(){return !disposed && !replay && (game.settled??true)},
    get hint(){
      if(result==='lost') return 'Tap the Sparrow to try again.'
      if(fight && food.available && game.fight.q.you.hp<game.fight.q.you.max && !game.fight.f.tele)
        return 'Tap Lucius to eat. Tap her to strike.'
      return game.goal
    },
    get targets(){return targets()},
    get fight(){return game.fight},
    tap(p) {
      if(disposed||replay) return
      if(result==='lost') {
        if(Math.hypot(p.x-game.target.x,p.y-game.target.y)>Math.max(37,view.width*0.1)) return
        game.dispose()
        result=null
        game=begin()
        width=null
        frame()
        return
      }
      if(fight) {
        const {me,q}=game.fight
        const at=view.project(V(me.x,1.04,me.z).add(offset))
        const distance=a=>Math.hypot(p.x-a.x,p.y-a.y)
        if(!game.fight.f.tele && q.you.hp<q.you.max && distance(at)<Math.min(37,distance(game.target))) {
          const hp=q.you.hp
          game.eat()
          if(hp===q.you.hp) ctx.say('Lucius','Nothing to eat just now.')
          return
        }
      }
      if(rack && id==='rack') {
        const q=view.project(V(2.59,4.38,0.88).add(offset))
        if((game.data.gaps & (game.kind==='bars'?1:2)) && Math.abs(p.x-q.x)<Math.max(32,height*0.055) &&
          Math.abs(p.y-q.y)<height*0.24) return game.tap({type:'turn'})
        const book=view.project(V(0.39,1.2,4.61).add(offset))
        if(Math.hypot(p.x-book.x,p.y-book.y)<Math.max(31,height*0.064)) return game.tap({type:'book'})
      }
      const answer=game.tap(p)
      if(answer?.amount && !answer.repeat) ctx.say('Corax',answer.amount+(answer.plain?' plain.':game.kind==='bars'?' stamped.':' sacks.'))
      return answer
    },
    dispose(){disposed=true;game.dispose();root.removeFromParent()}
  }
}
