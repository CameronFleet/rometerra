import { journey } from '../../../src/map/roads.js'
import { cart, person } from '../props.js'
import { group, sack, part, teal } from '../kit.js'

export function ride(ctx,root,lens,from,to) {
  const c=cart(root)
  const lucius=person(c.g,'hero',0.32,0)
  lucius.g.position.y=0.35
  lucius.g.scale.setScalar(0.9)
  const carter=person(c.g,'porter:carter',2.64,0,Math.PI/2)
  const crew=group(root)
  person(crew,'hero',-1.31,0.57,1.85)
  const thief=person(crew,'fuller:cutpurse',1,-0.67)
  const wet=sack(crew,0,0.49,0,true)
  const dry=sack(crew,1.06,1.18,0.21)
  wet.userData.sight='wet'
  dry.userData.sight='dry'
  c.g.userData.sight='cart'
  const pool=part(crew,'pot',teal,0,0.02,0,2.5,0.05,1.41)
  const path=[from,...(journey(from,to)||[to])]
  return {
    seconds:23,
    lines:[
      { who:'Carter',at:0,text:'Got room for one more empty sack.' },
      { who:'Lucius',at:3,text:'I’ve had no breakfast. I’ll do.' },
      { who:'Lucius',at:9,text:'There’s the cove.' },
      { who:'Lucius',at:16,text:'Half a sack gone. And now they’re soaking the rest!' }
    ],
    run(ctx,t) {
      const unloading=t>=12
      const index=unloading ? path.length-1 : t<5 ? 0 : Math.max(0,path.length-2)
      const a=path[index], b=path[index+1]||a
      const length=Math.hypot(b.x-a.x,b.z-a.z)
      const u=ctx.still?0:Math.min(1,(t<5?t:t-5)*2.4/(length||1))
      const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u
      root.position.set(x,ctx.floor(x,z)??root.position.y,z)
      c.g.visible=!unloading
      crew.visible=unloading
      c.g.rotation.y=Math.atan2(a.z-b.z,b.x-a.x)
      c.cloth.rotation.z=1.13-0.91*Math.min(1,t/4)
      carter.limbs[1].rotation.x=ctx.still?0:0.6*Math.sin(t*10)
      carter.limbs[3].rotation.x=-carter.limbs[1].rotation.x
      for (const w of c.wheels) w.rotation.z=ctx.still?0:-3*t
      const k=Math.min(1,Math.max(0,(t-12)/4)), h=Math.min(1,Math.max(0,(t-16)/4))
      wet.scale.y=1-0.53*k+0.53*h
      dry.position.y=1.18+0.47*k-1.1*h
      dry.rotation.z=0.97*k
      thief.limbs[0].rotation.x=-1.79+1.13*h
      pool.scale.x=0.27+h
      lens.hold(0,1,0,unloading?4.3:6.5,0.54,6.2,t<5?-Math.PI/2:0)
    }
  }
}
