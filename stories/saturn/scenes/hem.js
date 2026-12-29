import * as T from 'three'
import { actor, batches, free, group } from '../props.js'
import { distance, nearest, route } from '../../../src/city/world.js'
import { great, without } from '../../../src/landmarks/great.js'
import { places } from '../places.js'
import { documentSlip } from './dust.js'

// Work in street metres. Pick a clear stretch of the actual portico and
// use Rome's route for both people. He waits at every corner.
export function chase(ctx,view,root,state,action,finish) {
  const place=places.basilica
  root.position.set(0,0,0)
  // The bankers sit between the portico and the square. Run on the
  // square side of their tables so nobody sits in front of the lens.
  const paving=i=>nearest(great.aemilia?without(great.aemilia,-12+i,26):{x:place.x+i,z:place.z+9})
  const ends=[-6,6].map(paving)
  if(distance(ctx.hero,ends[1])<distance(ctx.hero,ends[0])) ends.reverse()
  const steps=['first-arch','red-hem']
  const touches=[]
  const runner=actor(root,'knot',0,0,{},true)
  runner.g.name='Runner'
  const hem=batches(runner.g)
  hem.add('cone',0xbc281d,0,0.63,0,0.72,0.27,0.62)
  hem.add('post',0xe24a28,0,0.53,0,0.72,0.07,0.62)
  hem.build()
  const paper=documentSlip(runner.joints[0])
  paper.scale.setScalar(0.32)
  paper.position.y=-0.35
  runner.limbs[0].rotation.x=-1.45
  const sparrow=actor(root,'nia:sparrow',0,0)
  sparrow.g.scale.setScalar(0.7)
  const bag=batches(sparrow.g)
  bag.add('pot',0x8e4925,0.62,0.81,0,0.92,1.21,0.88)
  bag.add('wire',0xd7a543,0.62,1.4,0,0.36,0.52,0.49)
  bag.build()
  const flame=group(root)
  const marks=batches(flame)
  marks.add('wire',0xffca61,0,0,0,1.18,1.18,0.68,0,Math.PI/2,0,'lit')
  marks.build()
  const at=runner.g.position
  const floor=p=>ctx.floor(p.x,p.z)??0
  const put=(v,p)=>v.set(p.x,floor(p)+0.09,p.z)
  put(at,ends[0])
  put(sparrow.g.position,ends[1])
  sparrow.g.position.x+=0.85
  const passer=actor(root,'porter',0,0)
  const watcher=actor(root,'hero',0,0,ctx.s.kit)
  let corner=-1
  const aim=()=>at.clone().add(new T.Vector3(0,0.92,0))
  const target=()=>view.project(aim())
  let follow=[],lead=[],time=0,started,done=false
  function move(p,path,dt,speed,hero=false) {
    let remaining=speed*dt
    while(path.length && remaining>0) {
      const dest=path[0],d=distance(p,dest)
      const t=d?Math.min(1,remaining/d):1
      const x=p.x+(dest.x-p.x)*t,z=p.z+(dest.z-p.z)*t
      if(hero) ctx.hero.at(x,z)
      else {
        runner.g.rotation.y=Math.atan2(dest.x-p.x,dest.z-p.z)
        put(p,{x,z})
      }
      if(t===1) path.shift()
      remaining-=d
    }
  }
  const ready=()=>!follow.length && !lead.length && !done
  function tick(dt) {
    time+=dt
    move(ctx.hero,follow,dt,4.5,true)
    move(at,lead,dt,5.7)
    const stride=lead.length && !ctx.still ? 0.7*Math.sin(time*14):0
    runner.limbs[1].rotation.x=stride
    runner.limbs[3].rotation.x=-stride
    if(!lead.length) runner.g.rotation.y=Math.atan2(ctx.hero.x-at.x,ctx.hero.z-at.z)
    flame.position.copy(at)
    flame.visible=ready()
    sparrow.g.visible=touches.length>=1
    watcher.g.visible=ready()
    passer.g.visible=ready() && !touches.length
    if(!ready()) {
      // Release between corners so the city animates Lucius on its own floor.
      ctx.camera.release()
      if(touches.length===2 && !follow.length && time-started>=2) finish({touches,seconds:time-started})
      return
    }
    const span=Math.max(5.5,5.4/view.camera.aspect)
    const d=view.distance(span)
    const a=aim()
    const side=touches.length?-1:1
    a.x+=side*span*view.camera.aspect*0.21
    a.z+=0.32
    if(corner!==touches.length) {
      corner=touches.length
      ctx.clearing(at,6.5)
    }
    const other=touches.length?sparrow:passer
    other.g.position.copy(at).add(new T.Vector3(side*1.49,0,-0.49))
    other.g.rotation.y=-side*0.61
    watcher.g.position.copy(at).add(new T.Vector3(side*2.65,0,1.69))
    watcher.g.rotation.y=-side*2.14
    runner.g.rotation.y=side*0.81
    view.hold(a.clone().add(new T.Vector3(0,0.64*d,0.77*d)),a)
  }
  return {
    tick,get ready(){return ready()},
    get targets(){return {[steps[touches.length]]:target()}},
    get hint(){return ['Catch sight of the red hem at the first arch.','Catch him before he passes the copy.'][touches.length]},
    tap(p) {
      if(!ready()) return
      const q=target()
      if(Math.hypot(p.x-q.x,p.y-q.y)>Math.max(40,view.height*0.12)) return ctx.say('Lucius','The one in red.')
      const i=touches.length
      if(i===0) started=time
      follow=route(ctx.hero,ends[i])||[]
      lead=i<1?route(at,ends[i+1])||[]:[]
      touches.push(steps[i])
      if(i===1) done=true
      const [who,speech]=[['Sparrow','All this fuss over one little bag.'],['Lucius','Put it down, then.'],['Sparrow','Gladly.']][i]
      ctx.say(who,speech)
    },
    dispose(){free(root)}
  }
}
