import { PerspectiveCamera, SphereGeometry, TorusGeometry } from 'three'
import { touch } from '../parts/touch.js'
import { person, group, box, shape, hold, free, V, viewport, project } from '../parts/props.js'
import { house,water,large } from './story.js'
import { paths } from './rules.js'
import { without } from '../../src/landmarks/great.js'

const red = 0xc92723
const loop = (p,r,c=0xffdc78)=>shape(p,new TorusGeometry(r,.045,8,28),c,0,0,0)
const ease = k=>k*k*(3-2*k)
function frame(ctx,root,hero,stop) {
  const lens = new PerspectiveCamera(49,1,.1,470)
  return {root,hero,work:root,lens,project:p=>project(lens,p),
    aim(x,y,z,width,height,eye){
      const [w,h]=viewport(), span=Math.max(height,width*h/w)
      const target=V(x,y,z)
      hold(ctx,lens,root.localToWorld(eye.clone().add(target)),root.localToWorld(target),
        360/Math.PI*Math.atan(span/(2*eye.length())))
    },
    dispose(){stop?.();ctx.camera.release();free(root)}
  }
}

function turns(ctx,id,view,rows,ending) {
  const names=paths[id].split(' '), meshes=[]
  let at=0, t=0, progress=0
  const show=()=>{
    meshes.forEach((m,i)=>m.visible=i===at && progress===at)
    view.draw(progress,ctx.still?0:t)
  }
  view.tick=dt=>{
    t+=dt
    progress=Math.min(at,progress+(ctx.still?1:dt/view.duration))
    show()
  }
  const local=Object.create(ctx)
  local.commit=(key,e)=>{
    if (id==='swim') e.checkpoint={crossed:true}
    const result=ctx.commit(key,e,ending)
    if (result?.ok) meshes.at(-1).visible=false
    return result
  }
  show()
  const part=touch(local,view,id,rows.map(([pos,line,make],i)=>({
    name:names[i],at:pos,line,make(p){return meshes[i]=make(p)},next:names[i+1],
    sound:id==='swim'?'water':'tap',move(){at=i+1}
  })))
  progress=at
  show()
  const tap=part.tap
  part.tap=hit=>{if (progress===at) tap(hit)}
  part.view=view
  return part
}

export function ball(ctx,at) {
  const root=group(ctx.scene,at.x,(ctx.floor(at.x,at.z)??0)+(large?.04:.21),at.z)
  root.rotation.y=house.yaw
  const hero=person(root,'hero',0,1.55)
  const players=[person(root,'runner',-1.93,-.4),person(root,'fuller',1.93,-.4)]
  const view=frame(ctx,root,hero,ctx.clearing(at,4.5))
  const cloth=p=>{
    const m=shape(p,new SphereGeometry(.215,14,10),red,0,0,0)
    const seam=loop(m,.202)
    seam.rotation.x=.88
    m.material.emissiveIntensity=.15
    return m
  }
  const flying=cloth(root)
  view.duration=.88
  view.draw=(n,t)=>{
    const walk=ease(Math.min(1,n)), pass=ease(Math.max(0,Math.min(1,n-1)))
    hero.g.position.set(-.93*(1-walk),0,1.55-1.95*walk)
    hero.g.rotation.y=2.71-walk*1.19-3.02*ease(Math.max(0,n-3))
    hero.move(t,.03,!ctx.still && n>0 && n<1)
    players.forEach((a,i)=>{
      a.g.rotation.y=i?-1.45:1.45
      a.limbs[0].rotation.x=-1.32
      a.limbs[2].rotation.x=-1.1
    })
    for (const i of [0,2]) hero.limbs[i].rotation.x=-1.24*walk
    flying.visible=n<1 || n>1 && n<2 || n>2
    flying.rotation.x=-1.14*Math.min(1,Math.max(0,n-2))
    const send=Math.max(0,n-3)
    const x=n<1 ? 1.38*(Math.cos(t*3)*(1-walk)+walk) : n>3 ? .52-1.92*send : 1.4-.88*pass
    const arc=Math.sin(Math.PI*(n<1?Math.abs(x)/1.4:pass+send))
    flying.position.set(x,1.38+.44*arc,-.22+.5*Math.sin(Math.PI*send))
    // The receiver is across the court. Leave the gap clear in front
    // of Lucius, then follow his hands as he turns the seam upwards.
    const catchUp=ctx.still?0:ease(Math.max(0,Math.min(1,n-1,3-n)))
    view.aim(.88*catchUp,1.12+.23*catchUp,0,5.7-1.96*catchUp,4.92-.99*catchUp,
      V(1.18*(1-walk),4.97-2.5*walk,5.7))
  }
  const game=turns(ctx,'ball',view,[
    [[0,.08,-.4],'Step between the two players.',p=>{const m=loop(p,.43);m.rotation.x=-Math.PI/2;return m}],
    [[1.36,1.39,-.22],'Catch his soft return.',cloth],
    [[.52,1.4,-.22],'Turn the gold seam up.',cloth],
    [[-1.32,1.32,-.22],'Throw it back to his partner.',p=>loop(p,.26)]
  ],{seconds:2.6,lines:[{at:0,who:'Thrower',text:'See that tunic across the pool? It’s his.'}],
    run(c,t){view.draw(3+(ctx.still?1:Math.min(1,t/.68)),t);players[0].limbs[0].rotation.x=-1.9}})
  if (!ctx.data.path?.length) ctx.say('Washer','My washing! Step into the gap.')
  return game
}

// The dry position is authoritative until the climb. Water is excluded
// from the walking grid on both maps. Never save a coordinate in it.
export function crossing(ctx,at) {
  const origin=without(house,0,water.z)
  const floor=ctx.floor(at.x,at.z)??0
  const root=group(ctx.scene,origin.x,large ? floor-.16 : floor+water.y+.10,origin.z)
  root.rotation.y=house.yaw
  const hero=person(root,'hero',0,0,{armour:'dyed',dyed:0xffe5b9,bare:true})
  const view=frame(ctx,root,hero,ctx.clearing(at,3))
  view.work=group(root)
  const lip=water.x+1.6
  const stops=[lip,water.x-2,water.x*.37,-water.x*.36,2-water.x,-lip]
  const dry=large?.16:-.68
  const towel=box(root,red,-lip,1.03,-1.08,.65,1.34,.13)
  towel.rotation.y=.82
  box(towel,0xffd567,0,-.48,.071,.65,.073,.02)
  box(root,0x895525,-lip-.09,1,-1.17,.1,2,.09)
  const foam=loop(root,.65,0x96edf1)
  foam.rotation.x=-Math.PI/2
  view.duration=2
  view.draw=(n,t)=>{
    const i=Math.min(4,Math.floor(n)), f=ease(n-i)
    const x=stops[i]*(1-f)+stops[i+1]*f
    const swim=Math.min(1,n,5-n), wave=Math.sin(t*5)
    hero.g.position.set(x,dry*(1-swim)-.32*swim,0)
    hero.g.rotation.y=-Math.PI/2
    hero.rig.rotation.x=1.12*swim
    hero.rig.position.z=-.84*swim
    hero.head.rotation.x=-.86*swim
    for (const j of [0,2]) {
      hero.limbs[j].rotation.x=swim*(-1.58+(1-j)*1.71*wave)
      hero.limbs[j].rotation.z=(1-j)*.48
      hero.limbs[j+1].rotation.x=swim*(1-j)*.35*wave
    }
    foam.position.set(x,.045,0)
    foam.visible=swim>.6
    foam.scale.setScalar(1+.17*wave)
    // Keep the leading ripple within one stroke of the camera even
    // across the older map's much wider pool.
    const reach=Math.max(-3.6,stops[i+1]-x)
    view.work.position.x=x+reach+4*i
    view.aim(x+reach/2+.32,.91,0,6.25,5.6,V(4.8,4.85,3.65))
  }
  const ripple=p=>{const m=loop(p,.57);m.rotation.x=-Math.PI/2;return m}
  const lines=['Step into the pool.','Swim to the first ripple.','Follow the wake.','Reach the last ripple.','Climb out by the red towel.']
  return turns(ctx,'swim',view,lines.map((line,i)=>[
    [-4*i+(i===4?.10:0),i===4?1.04:.1,i===4?-.98:0],line,i===4?p=>{
      const m=loop(p,.27)
      m.rotation.y=.82
      return m
    }:ripple
  ]),{seconds:1.25,lines:[],run(c,t){view.draw(4+(ctx.still?1:Math.min(1,t/1.2)),t)}})
}
