import * as T from 'three'
import { questTick,questSend,shapesOf,STRIDE } from '../../../src/arena/arena.js'
import { paintTele,teleProgress,dropTele } from '../../../src/arena/boss.js'
import { actor,batches,group,free } from '../props.js'
import { fittings } from '../objects.js'
import { podium } from '../vault.js'

const V=(...v)=>new T.Vector3(...v)
const centre={x:0,z:0}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const pulse=(t,at)=>Math.sin(Math.PI*T.MathUtils.clamp((t-at)/370,0,1))

// Local metres on the same paving as the approach. The shared ring
// owns targeting permissions, rolls, health, damage and the final save.
export function bout(ctx,{view,site,torch,create,onEnd,steady}) {
  const root=group(ctx.scene)
  root.position.copy(site.position)
  root.rotation.copy(site.rotation)
  const me={x:-1.23,z:0.58}
  const open=(x,z)=>Math.hypot(x,z)<4.35
  const q=create({centre,open,steady,spots:[{x:1.06,z:-0.39},{x:0.2,z:-2.96}]})
  const base=batches(root)
  for(let i=-6;i<=6;i++) for(let j=-6;j<=6;j++)
    base.add('block',(i+j)%2?0xb9916c:0xae8664,i,-0.14,j,0.994,0.27,0.994)
  for(let i=0;i<68;i++) {
    const a=i*Math.PI/34
    base.add('block',i%4?0xf1d183:0x9d462b,4.48*Math.sin(a),0.008,4.48*Math.cos(a),0.39,0.016,0.105,0,0,a)
  }
  base.build()
  const back=group(root,0,0,-4.4)
  const wall=torch?null:podium(ctx,back)
  root.add(new T.HemisphereLight(0xffedce,0x977263,1.41))
  const sun=new T.DirectionalLight(0xffdfbb,1.15)
  root.add(sun,sun.target)
  sun.position.set(3,7,2)
  const props=fittings(root)
  if(torch) {
    props.make('packet',-0.21,0.13,-1.06)
    props.make('cord',0.26,0.14,-1.06)
    props.make('reeds',-1.53,0.12,-3.64)
  } else {
    for(const side of [-1,1]) props.make('lamp'+side,side*2.18,0.83,-3.6,'brazier')
  }
  const players=new Map()
  const warnings=new Map()
  function add(body,index) {
    const hero=index===-1
    const p=actor(root,hero?'hero':index?'porter':'clodian',body.x,body.z,hero?ctx.s.kit:{},true)
    p.g.name=hero?'Lucius':index?'Brother':torch?'Torch bearer':'Ursus'
    players.set(index,Object.assign(p,{body,hit:-500,blow:-500}))
    const shadow=new T.Mesh(new T.CircleGeometry(0.51,20),new T.MeshBasicMaterial({color:0x412422,opacity:0.43,transparent:true}))
    shadow.rotation.x=-Math.PI/2
    p.g.add(shadow)
    shadow.position.y=0.025
    if(hero) return
    p.g.scale.setScalar(index?0.94:torch?1.03:1.19)
    const dye=index?0x294c87:torch?0xd64716:0x82234b
    const coat=batches(p.g)
    coat.add('cone',dye,0,0.88,0,0.75,0.55,0.58)
    coat.add('post',0xd5ae58,0,0.94,0,0.7,0.061,0.55)
    coat.add('block',dye,0,1.16,-0.17,0.72,0.56,0.27)
    coat.build()
    if(index) return
    const hand=p.joints[2]
    const stake=fittings(hand).make(torch?'torch':'bar',0,-0.42,0)
    stake.rotation.x=1.45
    stake.name=torch?'Burning torch':'Door bar'
    if(torch) {
      stake.position.y=-0.57
      stake.position.z=0.54
      stake.add(new T.PointLight(0xff8b26,6.8,4))
    }
  }
  add(me,-1)
  let walking,started=false,time=0,lastHint='',yaw=0
  const live=()=>q.foes.filter(f=>f.hp>0)
  function frame(dt) {
    const men=live()
    const target=men.find(f=>f.i===q.you.fight)||men[0]
    if(!target) return
    for(const f of men) if(!players.has(f.i)) add(f,f.i)
    for(const [i,p] of players) {
      const b=p.body,other=i<0?target:me
      p.g.visible=i<0||b.hp>0
      if(!p.g.visible) continue
      const swing=pulse(q.t,p.blow)
      const recoil=pulse(q.t,p.hit)
      const gait=ctx.still?0:Math.min(1,distance(b,p.g.position)*10)*Math.sin(q.t*0.013)
      const angle=Math.atan2(other.x-b.x,other.z-b.z)
      p.g.position.set(b.x,0.036*Math.abs(gait),b.z)
      p.g.rotation.order='YXZ'
      p.g.rotation.y=angle
      p.g.rotation.x=ctx.still?0:0.19*swing-0.29*recoil
      p.head.rotation.x=-recoil*0.34
      p.limbs[1].rotation.x=0.49*gait
      p.limbs[3].rotation.x=-0.49*gait
      p.limbs[0].rotation.x=-0.76-1.05*swing-(b.tele?1.21:0)
      p.limbs[2].rotation.x=i===0?-1.47+0.32*swing:-0.66
      p.g.traverse(o=>{if(o.material?.emissive) o.material.emissive.setRGB(recoil*0.73,recoil*0.19,0)})
    }
    const marks=shapesOf(q)
    for(const [m,ring] of warnings) if(!marks.includes(m)) {
      dropTele(ring)
      warnings.delete(m)
    }
    for(const m of marks) {
      if(!warnings.has(m)) warnings.set(m,paintTele(root,m,centre))
      teleProgress(warnings.get(m),m,T.MathUtils.clamp((q.t-m.start)/m.ms,0,1))
    }
    const hint=marks.length?'Step clear of the red.':torch?'Tap the torch bearer.':'Tap Ursus.'
    const text=men[0].i?'Tap the man in blue.':hint
    if(text!==lastHint) {
      lastHint=text
      ctx.prompt('Hint',null,{who:'Lucius',text})
    }
    // Rotate between warnings only. Leave clear paving on both sides.
    const bodies=[me,...men]
    const mid=V(0,0,0)
    for(const b of bodies) mid.add(V(b.x,0,b.z))
    mid.divideScalar(bodies.length)
    if(!marks.length && !ctx.still) {
      const angle=Math.atan2(me.z-target.z,target.x-me.x)
      yaw+=T.MathUtils.clamp(Math.atan(Math.tan(angle-yaw)),-1.68*dt,1.68*dt)
    }
    if(torch) yaw=T.MathUtils.clamp(yaw,-0.26,0.26)
    const forward=V(Math.sin(yaw),0,Math.cos(yaw))
    const radius=Math.max(...bodies.map(b=>distance(mid,b)))
    const span=Math.max(4.55,2*radius+2.36,marks.length?7.35:0)
    const d=view.distance(Math.max(span/view.camera.aspect,4.82,span*0.83))
    const pitch=marks.length?0.72:torch?0.29:0.43
    mid.y=marks.length?0.04:0.72
    const aim=root.localToWorld(mid.clone().addScaledVector(forward,marks.length?0.84:0.31))
    const eye=mid.clone().addScaledVector(forward,d*Math.cos(pitch)+0.31)
    eye.y+=d*Math.sin(pitch)
    view.hold(root.localToWorld(eye),aim)
  }
  function project(b,y=0) {return view.project(root.localToWorld(V(b.x,y,b.z)))}
  function tap(hit) {
    const pt=view.project(hit.point)
    const nearest=live().map(f=>{
      const p=project(f,1)
      return {f,d:Math.hypot(p.x-pt.x,p.y-pt.y)}
    }).sort((a,b)=>a.d-b.d)[0]
    let body
    for(let o=hit.object;o;o=o.parent) for(const [i,p] of players) if(i>=0 && o===p.g) body=p.body
    const foe=body || (nearest?.d<32 && nearest.f)
    if(foe) {
      started=true
      walking=null
      questSend(q,{t:'fight',k:foe.id})
    } else {
      const p=root.worldToLocal(hit.point.clone())
      const k=Math.min(1,4.23/(Math.hypot(p.x,p.z)||1))
      walking={x:p.x*k,z:p.z*k}
      questSend(q,{t:'flee'})
    }
  }
  function tick(dt) {
    view.resize()
    if(!started) return frame(dt)
    time+=dt
    while(time>=0.02) {
      time-=0.02
      const to=walking||q.foes[q.you.fight]
      if(to) {
        const d=distance(me,to)
        const stop=walking?0:q.you.stats.reach*0.87
        const n=Math.max(0,Math.min(d-stop,STRIDE*0.02))/(d||1)
        me.x+=(to.x-me.x)*n
        me.z+=(to.z-me.z)*n
        if(d<0.07) walking=null
      }
      for(const e of questTick(q,20,me)) {
        if(e.type==='fx') {
          const attacker=players.get(e.from),victim=players.get(e.to)
          if(attacker) attacker.blow=q.t-111
          if(victim && e.dmg) victim.hit=q.t-57
        }
        if(e.type==='phase' && e.say) ctx.say('Lucius',e.say)
      }
      if(q.status!=='play') return onEnd(q.status)
    }
    frame(dt)
  }
  frame(0)
  return {q,me,tap,tick,project,get walking(){return !!walking},
    get targets(){return Object.fromEntries(live().map(f=>['foe'+f.i,project(f,1)]))},
    dispose(){wall?.dispose();free(root)}}
}
