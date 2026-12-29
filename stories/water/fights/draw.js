import * as T from 'three'
import { paintTele, dropTele, teleProgress } from '../../../src/arena/boss.js'
import { actor, group, part, tag, sack, bowl, tie, gold, oak, red, ink, rope } from '../kit.js'

const pulse=(t,ms)=>t>=0 && t<ms ? Math.sin(Math.PI*t/ms) : 0
const v=(x,y,z)=>new T.Vector3(x,y,z)
function hook(p) {
  const g=group(p.g)
  p.hook=g
  part(g,'post',oak,0,-0.04,0,0.09,1.02,0.09)
  part(g,'wire',0xaebfd0,0.13,0.49,0,0.4,0.44,0.52)
  part(g,'cone',gold,0.29,0.34,0,0.1,0.32,0.1,Math.PI)
}
function shadow(root) {
  return part(root,'pot',0x594039,0,0.015,0,1.15,0.04,0.86)
}
export function draw(root,fight,kit) {
  const { q,me,f }=fight, gang=q.def.crew.length===4
  // A broken chalk edge leaves the hauling line a way out.
  for (let i=0;i<8;i++) {
    const arc=new T.Mesh(new T.RingGeometry(5.34,5.47,20,1,i*Math.PI/4,0.73),
      new T.MeshBasicMaterial({color:0xffdd9c}))
    arc.rotation.x=-Math.PI/2
    arc.position.y=0.027
    root.add(arc)
  }
  const hero=actor(root,'hero',0,0,kit,true)
  hero.g.userData.lucius=true
  hero.g.scale.set(1.03,1.28,1.03)
  const spectators=[]
  const audience=[['vendor:prima',-3.78,-4.18],['titus',1.46,-5.71],['livia:goodwife',4.15,-4.09]]
  for (const [id,x,z] of audience) {
    const watcher=actor(root,id,x,z,{},true)
    spectators.push(watcher.g)
    watcher.g.rotation.y=Math.atan2(-x,-z)
    watcher.limbs[0].rotation.x=-1.12
    watcher.limbs[2].rotation.x=-0.86
  }
  // The first rush cracks a grain jar. The next phases scatter the rest.
  const pots=[[-1.91,0.27],[1.12,-1.42],[-2.72,-1.26]].map(([x,z])=>{
    const g=group(root,x,0,z)
    part(g,'pot',0xbb572d,0,0.45,0,0.79,0.91,0.79)
    part(g,'post',gold,0,0.83,0,0.48,0.12,0.48)
    const pieces=Array.from({length:12},(_,i)=>part(root,i%3?'pot':'block',
      i%3?gold:0xb44a2e,x,0.1,z,0.22,0.085,0.14,i*0.26))
    return {x,z,g,pieces}
  })
  const men=q.def.crew.map((id,i)=>{
    const p=actor(root,id,0,0,{},true)
    tag(p.g,'foe')
    if (gang && (i===0 || i===3)) hook(p)
    if (gang) part(p.joints[2],'pot',red,0,-0.35,0,0.45,0.47,0.45)
    const colour=gang?0x363bba:0xd42424
    part(p.g,'post',colour,0,0.88,0,0.78,0.31,0.71)
    part(p.head,'post',colour,0,0.56,0,0.89,0.12,0.86)
    // Shoulder cloth and broad cuffs stay readable from the warning shot.
    part(p.g,'pot',colour,0,1.29,0,1.04,0.33,0.72)
    for (const j of [0,2]) part(p.joints[j],'post',colour,0,-0.18,0,0.265,0.17,0.265)
    if (!gang) {
      p.ration=bowl(p.g,0,0,0)
    }
    return p
  })
  const shadows=[hero,...men].map(()=>shadow(root))
  const cover=group(root)
  for (const [x,y] of [[-0.4,0.5],[0.4,0.5],[0,1.3]]) sack(cover,x,y,0)
  if (!gang) {
    part(cover,'post',oak,0,0.56,0,1.86,1.12,1.84)
    part(cover,'post',gold,0,1.1,0,1.92,0.1,1.92)
  }
  const loose=part(root,'pot',red,0,0,0,0.49,0.47,0.49,0,0,0,true)
  const sling=sack(root,0,0,0)
  const cords=gang ? Array.from({length:12},()=>({
    cord:part(root,'post',rope,0,0,0,0.095,1,0.095),
    float:part(root,'pot',red,0,0,0,0.29,0.25,0.29)
  })) : []
  const feet=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({visible:false}))
  feet.rotation.x=-Math.PI/2
  root.add(tag(feet,'ground'))
  const broken=[]
  let tele,warning,hit=-999,counter=-999,boom=-999,blow,kind
  function events(list) {
    for (const e of list) {
      if (e.type==='boom') { boom=q.t; kind=e.tele.key; broken[q.phase]??=q.t }
      if (e.type!=='fx') continue
      if (e.from===-1) { hit=q.t; blow=e.pose }
      else counter=q.t
    }
  }
  function render(lens,still,finish=0) {
    if (f.tele!==tele) {
      dropTele(warning)
      tele=f.tele
      warning=tele ? paintTele(root,tele,{x:0,z:0}) : null
      if (warning) {
        // Raise the whole fill above Rome's kerb stones and the gold marker.
        warning.position.y=0.16
        for (const m of warning.children) {
          m.material.color.set(m===warning.fill?0xfa4830:0xd71915)
          m.material.opacity=Math.max(0.69,m.material.opacity)
        }
      }
    }
    pots.forEach(({g,x,z,pieces},j)=>{
      g.visible=broken[j]==null
      const t=still?1:Math.min(1,Math.max(0,(q.t-broken[j])/620))
      pieces.forEach((o,i)=>{
        o.visible=!g.visible
        if (!o.visible) return
        const k=t*(0.4+i*0.05)
        o.position.set(x+k*Math.sin(i*2.4),0.061+(1-t)*(0.51+t*1.66),z+k*Math.cos(i*2.4))
        o.rotation.y=i+t*4
      })
    })
    const progress=tele ? (q.t-tele.start)/tele.ms : 0
    if (tele) teleProgress(warning,tele,progress)
    loose.visible=!!tele?.float
    if (loose.visible) loose.position.set(tele.float.x,0.23,tele.float.z)
    const swing=still?0:pulse(q.t+finish-hit,480), pain=still?0:pulse(q.t+finish-hit-190,350)
    const step=still?0:pulse(q.t-counter,430), follow=still?0:pulse(q.t-boom,510)
    const jump=blow==='lunge'?swing:0, high=blow==='overhead'?swing:0
    const yaw=Math.atan2(f.x-me.x,f.z-me.z)
    hero.g.rotation.y=yaw
    hero.g.position.set(me.x+jump*0.32*Math.sin(yaw),jump*0.31,me.z+jump*0.32*Math.cos(yaw))
    hero.limbs[0].rotation.x=-0.42-1.3*swing-1.35*high
    hero.limbs[2].rotation.x=-0.7-jump
    hero.body.rotation.set(0.25*swing-0.23*step,-0.68*swing,0)
    hero.limbs[1].rotation.x=-0.69*jump
    hero.limbs[3].rotation.x=0.65*jump
    shadows[0].position.set(me.x,0.018,me.z)
    const split=gang && q.phase===1, last=gang && q.phase===2
    const lead=gang ? [0,3,0][q.phase] : q.phase===1?1:0
    const tell=fight.tell
    const points=[]
    const d=Math.hypot(f.x-me.x,f.z-me.z)
    const side=Math.atan2(me.x-f.x,me.z-f.z)-Math.asin(Math.min(1,1.36/Math.max(0.1,d)))
    const sx=Math.sin(side),sz=Math.cos(side)
    const cx=(f.x+me.x)/2,cz=(f.z+me.z)/2
    // Keep the sight line clear as the two principals circle.
    const space=Math.max(0,1.6-d)*0.5
    hero.g.position.x+=space*sz
    hero.g.position.z-=space*sx
    const behind=o=>(o.position.x-cx)*sx+(o.position.z-cz)*sz
    for (const watcher of spectators) watcher.visible=behind(watcher)<-4.8 && !gang && Math.abs(watcher.position.x*sz-watcher.position.z*sx)>2
    for (const pot of pots) if (behind(pot.g)>0.3) pot.g.visible=false
    men.forEach((p,i)=>{
      const dx=(i-lead+men.length)%men.length
      // The other hands brace the line along the back of the fighting space.
      p.g.scale.setScalar(dx?0.82:1.08)
      if (!dx) p.g.scale.y=1.32
      p.g.userData.lead=!dx
      if (!dx) p.g.scale.x*=1.06
      const lateral=gang ? [-2.16,0,2.16][dx-1] : 0
      const x=dx ? cx+sz*lateral-sx*8.3 : f.x-space*sz
      const z=dx ? cz-sx*lateral-sz*8.3 : f.z+space*sx
      p.g.position.set(x,0,z)
      shadows[i+1].position.set(x,0.016,z)
      p.g.rotation.y=Math.atan2(me.x-x,me.z-z)-(dx?0:0.36)
      const pull=tell==='grab'||tell==='haymaker', stoop=tell==='sweep'||tell==='charge'
      p.body.rotation.set((stoop?0.55:0.06)+follow*0.43-(!dx?pain*0.55:0),pull?-0.42:follow*0.75,0)
      p.limbs[0].rotation.x=q.status==='won' ? -2.8 : pull?-1.28:tell==='stone'?-2.84:-0.65-1.13*step
      p.limbs[2].rotation.x=tell==='club'?-1.5:-0.91
      p.joints[2].rotation.x=-0.6
      p.limbs[2].rotation.z=tell==='club'?-0.74:0.32
      p.limbs[1].rotation.x=f.dash?0.68:-0.46*pain
      if (!dx) p.g.position.y=-0.18*pain
      p.head.rotation.x=-0.44*pain
      p.limbs[3].rotation.x=-p.limbs[1].rotation.x
      const prop=p.ration||p.hook
      if (prop) {
        prop.position.copy(p.g.worldToLocal(p.joints[0].localToWorld(v(0,-0.39,0))))
        prop.position.x-=0.09
        prop.position.y+=p.ration?0.09:0.24
        prop.rotation.z=p.ration?-0.14:0.27-0.79*step
      }
      points.push(root.worldToLocal(p.joints[2].localToWorld(v(0,-0.32,0))))
    })
    cover.visible=(!gang || split) && behind(cover)<-2.1
    cover.position.set(gang ? f.x+0.21 : -2.6,0,gang ? f.z-3 : -3)
    sling.visible=tele?.key==='stone'
    if (sling.visible) {
      const k=still?0:Math.min(1,progress**2)
      sling.position.lerpVectors(v(f.x,2.3,f.z),v(tele.x,0.5,tele.z),k)
      sling.position.y+=k*(1-k)*6
      sling.rotation.z=k*5
    }
    let a=points[0]
    cords.forEach(({cord,float},i)=>{
      const u=(i+1)*(points.length-1)/12, j=Math.ceil(u)-1, k=u-j
      const b=points[j].clone().lerp(points[j+1],k)
      b.y=Math.max(0.14,b.y-Math.sin(k*Math.PI)*(last?0.85:0.35))
      if (kind==='sweep') b.z+=follow*0.8
      tie(cord,a,b)
      float.position.copy(b)
      float.visible=i%2===0
      a=b
    })
    // Look across the two fighters. Keep the visible floor below the
    // red edge free for the thumb. No overhead cut at the first warning.
    const reach=Math.max(0,d-2.42)
    let x=cx,z=cz
    if (tele) {
      x=tele.x
      z=tele.z
      if (tele.sh==='line' || tele.sh==='cone' && !tele.float) {
        x+=Math.sin(tele.a)*tele.r/2
        z+=Math.cos(tele.a)*tele.r/2
      }
    }
    // Bias the rush towards its starting hand so the whole man stays visible.
    if (tele && tele.sh==='line') {
      x=x*0.38+cx*0.62
      z=z*0.38+cz*0.62
    }
    lens.hold(x,0.89,z,(tele?3.24:3.08)+reach*0.58,tele?0.415:0.426,
      (tele?6.26:5.93)+reach,side,36)
  }
  return { hero,men,events,render,dispose:()=>dropTele(warning) }
}
