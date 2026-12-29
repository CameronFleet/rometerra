import { DoubleSide, Vector3 } from 'three'
import { group, person, gladiator, box, disc, gold, hide, ivory, ink, red, teal, shield, zig, clamp, hand, release } from './props.js'
import { lettering, bill, ladder } from './letters.js'
import { grille } from './scenes/gate.js'
import { animate } from '../../src/graphics/animation.js'
import { billFor } from './rules.js'

// Each anchor is in the local frame of the thing being held. The pick and
// the small leading glint follow it as the work moves under the hand.
export function workshop({ id,root,flags,frame,spot,still }) {
  const g = group(root)
  const rigs = [], speakers=[]
  let lucius
  let view = [0,1.35,0,3.6], draw = ()=>{}
  function man(model,x,z) {
    const a = person(g,model,x,z)
    if (model==='hero') lucius=a
    else if (model==='livia' || model==='gaius') speakers.push(a)
    a.g.rotation.y = -Math.atan2(x,3.2-z)
    return a
  }
  function partner(style,x,giant=false) {
    const a = gladiator(g,style,giant,id!=='kit',true)
    a.g.position.x = x
    rigs.push(a)
    return a
  }
  function timber(x,y,z,w,h) {
    box(g,hide,x,y,z,w,h,0.12)
    for (let i=0;i<6;i++) box(g,i%2 ? 0x975835 : 0xab693f,x+(i-2.5)*w/6,y,z+0.071,w/6-0.018,h,0.04)
  }
  if (id==='lesson' || id==='bout') {
    const next=partner('gaul',0.56,true)
    next.g.rotation.y=-0.42
    spot('opponent',next.g,0,1.7,0.47)
    view=[0,1.65,0,4.6]
  }
  const close=['strap','turn','paint'].includes(id)
  if (close) {
    view=[0.36,1.43,0,2.8,0.055]
    lucius=man('hero',1.04,0.16)
    lucius.g.rotation.y=-1.27
    box(g,hide,0,0.41,0,1.68,0.16,0.82)
    for(const side of [-1,1]) {
      box(g,hide,side*0.61,0.2,0,0.12,0.41,0.6)
      box(g,0x9a5529,side*0.34,0.56,0.19,0.18,0.19,0.24)
    }
  }
  if (id === 'strap') {
    const owner = man('gaius',-0.58,-1.45)
    owner.g.scale.setScalar(1.31)
    const b = shield(g,false)
    b.g.rotation.y = Math.PI
    b.g.position.set(0,1.39,0)
    b.g.scale.setScalar(1.1)
    box(b.g,ink,-0.21,0.29,-0.23,0.34,0.29,0.07)
    const buckle=box(b.g,0xf5e4a0,-0.21,0.29,-0.29,0.27,0.23,0.08)
    buckle.name='buckle'
    box(buckle,hide,0,0,-0.05,0.16,0.12,0.04)
    const loop = box(b.g,hide,0,0,-0.29,0.15,0.78,0.13)
    loop.rotation.z = -0.4
    spot('buckle',b.g,-0.21,0.29,-0.37)
    spot('loop',loop,0,0,-0.09)
    spot('grip',b.g,0.18,-0.32,-0.35)
    draw = (tr,t,u)=>{
      animate(owner,t,0.05,false)
      owner.limbs[0].rotation.x = -1.4
      loop.rotation.z = tr.length ? -0.4+0.4*u : -0.4
      b.g.position.y = 1.39+(tr.length>1 ? 0.28*u : 0)
    }
  }
  if (id === 'turn' || id === 'paint') {
    const b = shield(g,false)
    b.g.position.set(0,1.43,0)
    b.g.scale.setScalar(1.14)
    const painter = person(g,'porter:painter',-0.55,-1.34,{head:'bare'})
    painter.g.rotation.y=0.42
    painter.g.scale.setScalar(1.26)
    const rag = box(g,ivory,0.6,1.4,0.29,0.28,0.29,0.07)
    const coats = [0x453345,0x82402e,0xb16c35].map((c,i)=>disc(b.g,c,0,0,0.18+i*0.022,0.44-i*0.04,0.018))
    const brush = group(g,-0.71,1.12,0.32)
    brush.name='brush'
    box(brush,hide,0,-0.26,0,0.056,0.74,0.056)
    box(brush,gold,0,0.14,0,0.115,0.21,0.075)
    const title = lettering(b.g,'FEROX',0,-0.525,0.18,0.58,gold)
    title.title.visible = false
    if (id === 'turn') {
      disc(b.g,gold,-0.5,0.15,0.14,0.08).name='rimLeft'
      spot('rimLeft',b.g,-0.5,0.15,0.14)
      spot('rimRight',b.g,0.51,-0.07,0.14)
      spot('chip',b.g,...zig[0],0.19)
    } else {
      spot('brush',brush,0,0,0.05)
      spot('take',b.g,0.45,0,0.21)
      zig.forEach(([x,y],i)=>spot(['start','bend','elbow','tip'][i],b.g,x,y,0.19))
    }
    draw = (tr,t,u)=>{
      const n = tr.length
      painter.limbs[0].rotation.x = -1.44
      brush.visible = id === 'paint'
      rag.visible = !brush.visible && n<3
      rag.position.x = n===0 ? 0.61 : (n===1 ? 1 : -1)*(0.61-1.24*u)
      b.g.rotation.y = brush.visible ? 0 : n===0 ? -0.39 : n===1 ? -0.39+0.92*u : 0.53*(1-u)
      coats.forEach((m,i)=>{m.visible=!brush.visible && i>=n && n<2})
      b.strokes.forEach((m,i)=>m.material.color.set(n>i+2 && brush.visible ? gold : i===0 ? 0xb89451 : 0x775348))
      if (brush.visible && n>=2) {
        const a = zig[Math.max(0,n-3)], c = zig[n-2]
        brush.position.set(1.14*(a[0]+(c[0]-a[0])*u),1.28+1.14*(a[1]+(c[1]-a[1])*u),0.3)
        title.title.visible = n===5
        if (n===5) brush.position.x+=0.9*clamp((u-0.65)*3)
      }
    }
  }
  if (id === 'shield') {
    view = [0,1.35,0,4.2,0.28]
    timber(1.12,1.37,-0.38,1.49,2.46)
    const loan=shield(g)
    loan.g.position.set(1.13,1.21,0.03)
    box(g,gold,1.14,2.15,0.04,0.16,0.17,0.45)
    spot('peg',g,1.14,2.15,0.31)
    spot('strap',loan.g,0,0.27,0.22)
    spot('arm',loan.g,0,-0.32,0.25)
    box(g,hide,-0.84,0.66,0,2.01,0.24,1.13)
    // A dark waist, projecting horn and a wide striking face.
    box(g,ink,-0.92,0.96,0.24,0.84,0.53,0.5)
    box(g,0x555462,-0.92,1.17,0.24,1.64,0.21,0.6)
    box(g,ink,-1.84,1.19,0.24,0.31,0.14,0.31)
    box(g,hide,-0.92,0.91,0.54,1.27,0.29,0.09)
    spot('mould',g,-0.98,0.97,0.55)
    const hammer=group(g,-0.48,1.59,0.08)
    box(hammer,hide,0,0,0,0.094,0.98,0.09)
    box(hammer,ink,0,0.46,0,0.62,0.27,0.18)
    spot('hammer',hammer,0,0.46,0.14)
    const studs=[-1,1].map((s,i)=>{
      const x=-0.94+s*0.39
      const m = disc(g,gold,x,1.52,0.37,0.16,0.14)
      box(m,0xd98133,0,0,-0.15,0.13,0.15,0.32)
      spot(i ? 'right':'left',m,0,0,0.1)
      disc(g,ink,x,0.93,0.61,0.1)
      spot(i ? 'brassB':'brassA',g,x,0.93,0.56)
      return m
    })
    draw=(tr,t,u)=>{
      loan.g.rotation.y = tr[0]==='peg' ? Math.PI*u : 0
      loan.g.position.y=tr.includes('strap') ? 1.21+0.37*u : 1.21
      studs.forEach((m,i)=>{
        if (tr.includes(i ? 'right':'left')) m.position.set(m.position.x,0.93,0.56)
        m.scale.y = tr.includes(i ? 'brassB':'brassA') ? 0.5 : 1
      })
      if (tr.includes('hammer')) {
        const right = tr.length===6 ? tr[1]==='left' : tr[1]==='right'
        hammer.position.x = right ? -0.55 : -1.33
        hammer.rotation.z = -2.7*Math.sin(Math.PI*u)
      }
    }
  }
  if (['sign','bill','wall','return'].includes(id)) {
    view=[0,1.59,0,3.36,0.07]
    const end=id==='return'
    const poster = bill(g,0,1.65,0,end ? billFor(flags.wall)[0] : 'FEROX',2.59)
    const pontia = man('livia:pontia',0.72,-0.89)
    pontia.g.scale.setScalar(1.52)
    if (end) pontia.g.visible=false
    if (id==='bill') {
      const roll = box(g,0xf6d995,0,1.04,0.17,2.69,0.16,0.13)
      spot('roll',roll,0,0,0.1)
      spot('pin',poster.g,1.15,0.63,0.14)
      spot('blank',poster.g,0,-0.38,0.15)
      draw=(tr,t,u)=>{
        poster.g.scale.y=tr.length ? 0.22+0.78*u : 0.22
        roll.position.y=tr.length ? 1.49-0.68*u : 1.49
        poster.g.rotation.z=tr.length<2 ? -0.13 : 0
      }
    } else if (id==='sign') {
      const inkpot=disc(g,ink,-1.07,0.68,0.26,0.23,0.24)
      spot('ink',inkpot,0,0,0.16)
      const pairs=['LU','CI','US'].map((letters,i)=>{
        const x=(i-1)*0.61
        spot(['foot','stem','bar'][i],poster.g,x,-0.37,0.12)
        return lettering(poster.g,letters,x,-0.37,0.08,0.53,ink)
      })
      draw=(tr,t,u)=>pairs.forEach(({strokes},i)=>{
        const amount=tr.length===i+2 ? u : tr.length>i+2 ? 1 : 0
        strokes.forEach((m,j)=>m.material.color.set(j<amount*strokes.length ? ink : 0xd7b886))
      })
    } else if (end) {
      const cord = group(poster.g,-1.08,0,0.12)
      box(cord,hide,0,0,0,0.062,1.98,0.059)
      disc(cord,gold,0,-0.18,0.07,0.093)
      spot('cord',cord,0,-0.18,0.12)
      spot('tack',poster.g,1.15,0.63,0.14)
      view=[0,1.68,0,5.2,0.12]
      const spectator=man('fuller',-1.92,-0.32)
      const rematch=partner('gaul',1.88,true)
      rematch.g.scale.setScalar(1.18)
      rematch.g.position.z=-0.12
      rematch.weapon.visible=rematch.buckler.visible=false
      rematch.g.rotation.y=-0.34
      spot('rematch',rematch.g,0,1.82,0.54)
      draw=(tr,t,u)=>{
        spectator.limbs[0].rotation.x=-2.3
        spectator.joints[0].rotation.x=-0.92
        cord.visible=!tr.length
        poster.g.scale.y=tr.length===0 ? 0.43 : tr.length===1 ? 0.43+0.57*u : 1
        poster.g.position.y=1.12+(tr.length===1 ? u : tr.length>1 ? 1 : 0)*0.58
        poster.g.rotation.z=tr.length<2 ? -0.13 : -0.13*(1-u)
      }
    } else {
      spot('sheet',poster.g,0,-0.55,0.1)
      spot('lift',poster.g,0,0.79,0.1)
      spot('reverse',poster.g,-1.08,-0.94,0.1)
      spot('hand',poster.g,0.98,0.36,0.15)
      const back = group(poster.g,0,0,-0.09)
      back.rotation.y=Math.PI
      box(back,ivory,0,0,-0.01,2.56,1.7,0.035)
      const names = ['LUCIUS','SEGOMAR'].map((name,i)=>{
        spot(name.toLowerCase(),back,0,0.35-i*0.7,0.12)
        return lettering(back,name,0,0.35-i*0.7,0.03,2.05)
      })
      draw=tr=>{
        poster.g.rotation.y=tr.includes('reverse') ? Math.PI : 0
        poster.g.position.y=tr.includes('lift') ? 2.19 : 1.65
        names.forEach((n,i)=>n.strokes.forEach(m=>m.material.color.set(tr.length>=3+i ? red : 0xcfb587)))
      }
    }
  }
  if (id==='kit') {
    view=[0,1.33,0,4.65,0.095]
    const p=man('hero',-1.51,0.21)
    p.g.rotation.y=1.2
    // Lend the actual long blade and Samnite shield to the rack. Their
    // grips travel with them and undress returns both shared meshes.
    const a=partner('gaul',0), b=partner('samnite',0)
    a.g.visible=b.g.visible=false
    const sword=a.weapon, guard=b.buckler
    // The bowed boards have inward-facing triangles. Both the painted
    // faces and the edges must draw and accept a tap on the rack.
    sword.material.side=guard.material.side=DoubleSide
    g.add(sword,guard)
    sword.name='long sword'
    guard.name='school shield'
    for (const x of [-0.31,1.75]) {
      box(g,hide,x,0.16,-0.16,0.29,0.25,1.02)
      box(g,hide,x,1.08,-0.22,0.17,1.95,0.22)
      box(g,gold,x,1.97,-0.22,0.19,0.08,0.24)
    }
    for (const y of [0.48,1.69]) {
      box(g,0x9a5529,0.72,y,-0.19,2.44,0.21,0.25)
      for (const x of [-0.31,1.75]) disc(g,gold,x,y,-0.04,0.051)
    }
    box(g,hide,0.12,0.48,0.12,0.49,0.12,0.48)
    for (const x of [0,0.31,1.08]) box(g,hide,x,1.69,0.08,0.08,0.1,0.4)
    const bladeAt=sword.position.set(0.12,0.74,0.19).clone()
    const shieldAt=guard.position.set(1.08,1.29,0.12).clone()
    const fist=new Vector3()
    spot('hilt',sword,0,0,0.2)
    spot('boss',guard,0.43,0,0)
    draw=(tr,t,u)=>{
      const lift=tr.length ? u : 0
      animate(p,still ? 0:t,0.05,false)
      const arm=tr[0]==='boss' ? 2 : 0
      p.limbs[arm].rotation.x=-1.25+(arm ? 0.22 : -0.18)*lift
      p.joints[arm].rotation.x=-0.29
      g.worldToLocal(p.joints[arm].localToWorld(fist.set(0,-0.3,0)))
      const item=arm ? guard : sword
      sword.rotation.set(-Math.PI/2,0,0,'ZXY')
      guard.rotation.set(0,-Math.PI/2+(arm ? 0.58*lift : 0),0)
      item.position.copy(item===sword ? bladeAt : shieldAt).lerp(fist,lift)
      item.position.z+=0.69*Math.sin(lift*Math.PI)
      item.position.y+=0.34*Math.sin(lift*Math.PI)
      if (item===sword) sword.rotation.z=-0.37*lift
    }
  }
  if (id==='practice') {
    view=[0.13,1.39,0,5.02,0.15]
    const a=partner('gaul',-1.49), b=partner('samnite',1.49)
    a.g.rotation.y=0.87
    b.g.rotation.y=-0.65
    box(g,hide,0,1.17,-0.73,0.14,2.34,0.14)
    box(g,hide,0,2.08,-0.49,0.17,0.17,0.61)
    const cloak=group(g,0,1.97,-0.29)
    for(let i=-3;i<=3;i++){
      const fold=group(cloak,i*0.065,0,0)
      fold.rotation.z=i*0.091
      box(fold,i%2 ? 0x105453 : teal,0,-0.78,i%2*0.053,0.22,1.52,0.15)
      box(fold,ivory,0,-1.42,0.09,0.22,0.086,0.05)
    }
    const clasp=disc(cloak,gold,0,-0.06,0.16,0.123)
    spot('exit',clasp,0,0,0.06)
    spot('collar',cloak,0,-0.17,0.19)
    spot('rusticus',a.g,0,1.63,0.55)
    spot('bis',b.g,0,1.61,0.55)
    draw=(tr,t,u)=>{
      if (tr.length) {
        const lift=tr.length===1 ? u : 1
        cloak.position.set(-2.14*lift,1.97-0.23*lift,-0.29+1.26*lift)
        clasp.rotation.z=lift
      }
      for (const p of [a,b]) {
        animate(p,t,0.04,false)
        p.limbs[0].rotation.x=-1.15
        p.joints[0].rotation.x=-0.5
        p.weapon.rotation.x=0.45
      }
    }
  }
  if (id==='palm' || id==='pledge') {
    view=[0,1.66,0,4.83,0.1]
    const p=man('hero',-0.72,0.2),judge=man('priest:umpire',1.06,0)
    const crowd=[]
    for(let j=0;j<2;j++) for(let i=-1;i<=1;i++){
      const a=man(['livia:goodwife','fuller','arena'][Math.abs(i+j)%3],i*2.65+(j-0.5)*1.2,-3.7-j*2.4)
      a.g.position.y=0.48+j*0.92
      a.g.scale.setScalar(0.94)
      crowd.push(a)
    }
    box(g,0xb2774e,0,0.24,-4.39,8,0.48,2.4)
    box(g,0xcd945e,0,0.7,-6.14,8,1.4,1.1)
    if (id==='palm') {
      const fingers=group(p.joints[2],0,-0.3,0)
      for(let i=-2;i<=2;i++) box(fingers,0xdf935d,i*0.065,-0.16,0,0.055,0.25-Math.abs(i)*0.035,0.12)
      spot('wrist',p.joints[2],0,-0.16,0.14)
      spot('fingers',fingers,0,-0.19,0.12)
      spot('palm',fingers,0,-0.02,0.13)
      draw=(tr,t,u,age)=>{
        hand(p,[0.35,0.64,0.86,1][tr.length])
        fingers.scale.x=tr.length>1 ? 1.13 : 0.58
        crowd.forEach((a,i)=>hand(a,tr.length===3 ? clamp((age-i*0.19)*2.4) : 0))
      }
    } else {
      crowd[1].g.position.x=0.12
      crowd[1].g.position.y=0.83
      spot('witness',crowd[1].g,0,1.8,0.48)
      spot('forearm',judge.joints[0],0,-0.18,0.15)
      draw=(tr,t)=>{
        // The signal is already saved. The two rows echo it while the
        // umpire reaches forward and Lucius brings his hand down.
        crowd.forEach((a,i)=>hand(a,i===1 ? Number(tr.length>0) : still ? 1 : clamp((t-i*0.21)*2.4)))
        p.g.rotation.y=0.92
        judge.g.rotation.y=-0.93
        if (!tr.length) hand(p,1)
        else hand(p,tr.length===1 ? 0.41 : 0.53)
        judge.limbs[0].rotation.x=-1.35
        judge.joints[0].rotation.x=tr.length===2 ? -0.66 : 0
      }
    }
  }
  if (id==='passage') {
    view=[0,1.62,0,4.72,0.06]
    // Work inside the corridor. The usual position beyond the edge of
    // the prop would put him through the right wall of the passage.
    const p=man('hero',1.05,0)
    const fist=new Vector3()
    const bars=grille(g,-1.12)
    const lamp=disc(g,gold,-1.56,1.35,0.25,0.19)
    box(g,hide,-1.56,0.75,0.25,0.11,1.1,0.12)
    spot('lamp',lamp,0,0,0.05)
    spot('bars',bars,0,2.02,0.16)
    const bolt=box(g,hide,0,1.35,-0.96,1.4,0.18,0.12)
    spot('bolt',bolt,0.53,0,0.08)
    draw=(tr,t,u)=>{
      lamp.material.emissive.set(tr.length ? gold : 0x653810)
      const push=tr.length>1 ? u : 0
      animate(p,still ? 0:t,0.05,false)
      p.g.position.set(1.05+0.42*push,0,0)
      p.g.rotation.y=-2.48-0.74*push
      p.limbs[2].rotation.set(-1.43,0,0)
      p.joints[2].rotation.set(-0.2,0,0)
      g.worldToLocal(p.joints[2].localToWorld(fist.set(0,-0.3,0)))
      p.g.position.z=bolt.position.z+0.16-fist.z
      bolt.position.x=fist.x-0.37
    }
  }
  if (id==='fees') {
    view=[0,1.45,0,4.5,0.22]
    const men=[man('hero',-1.05,0),partner('gaul',1.06,true)]
    men[1].weapon.visible=men[1].buckler.visible=false
    men[1].g.scale.setScalar(1.4)
    const purses=men.map((m,i)=>{
      const p=group(m.joints[i ? 0 : 2],0,-0.32,0)
      box(p,hide,0,-0.15,0,0.43,0.37,0.38)
      disc(p,gold,0,-0.16,0.21,0.12)
      spot(i ? 'other':'purse',p,0,-0.12,0.28)
      return p
    })
    const tie=box(g,hide,0,1.51,0.91,0.62,0.095,0.08)
    spot('tie',tie,0,0,0.05)
    draw=(tr,t,u)=>{
      tie.visible=!tr.length
      men.forEach((m,i)=>{
        const arm=m.limbs[i ? 0 : 2]
        arm.rotation.x=tr.length>i+1 ? -0.3 : -1.36
        purses[i].rotation.x=-arm.rotation.x
        purses[i].visible=tr.length<=i+1 || u<0.5
      })
    }
  }
  if (id==='fresh') {
    view=[0,1.65,0,5.35,0.05]
    const steps=ladder(g)
    spot('leftRail',steps,-0.51,1.55,0.14)
    spot('rightRail',steps,0.51,1.55,0.14)
    const p=man('hero',-1.27,0.51),other=man('arena',1.39,0.54)
    other.g.scale.setScalar(1.32)
    p.g.rotation.y=1.85
    other.g.rotation.y=-1.85
    draw=()=>{p.limbs[2].rotation.x=other.limbs[0].rotation.x=-1.16}
  }
  if (id==='ladder') {
    view=[-0.71,1.39,0,3.13]
    const steps=ladder(g)
    spot('foot',steps,-0.51,0.24,0.09)
    spot('grip',steps,0.51,2.48,0.09)
    const a=man('arena',-1.06,0.39)
    a.g.rotation.y=1.43
    const skid=box(g,red,-0.5,0.075,0.46,0.58,0.12,0.42)
    draw=(tr,t,u)=>{
      const slip=still ? 0.19 : 0.16+0.052*Math.sin(3*t)
      steps.rotation.z=tr.length===0 ? slip : tr.length===1 ? slip*(1-u) : 0
      skid.position.x=-0.51+(tr.length ? 0.12*u : -0.32)
      skid.material.color.set(tr.length ? hide : red)
      a.limbs[0].rotation.x = -1.63
    }
  }
  // Keep Lucius on the near side of the work, looking towards the grip.
  // The city hides its walking rig only while this held shot is on screen.
  const acting=!lucius
  let edgeArm=0
  if (acting) {
    const side=['ladder','paint','turn','sign'].includes(id) ? 1 : -1
    const edge=side*(view[3]*0.5+0.36)
    edgeArm=side>0 ? 2:0
    lucius=man('hero',edge,0.55)
    lucius.g.rotation.y=-side*1.95
    view[0]+=side*0.71
    view[3]+=1.62
    view[1]=Math.min(1.46,view[1])
    for (const {g} of speakers) g.rotation.y=Math.atan2(edge-g.position.x,2.6-g.position.z)
    if (id==='ladder') lucius.g.position.x=1.19
  }
  // The yard's fixed figures fade with the street. Keep the woman in
  // white watching from behind Lucius where the wide shot has room.
  let watcher
  if (['shield','kit','practice','return'].includes(id)) {
    watcher=id==='kit' ? man('vestal',-3.85,-2.25) : man('vestal',-5.36,-1.65)
    watcher.g.name='School onlooker'
    watcher.g.rotation.y=1.14
  }
  lucius.g.name='Lucius'
  lucius.head.name='Lucius head'
  return { g,lucius,draw(tr,t,u,age){
    const [x,y,z,w,pitch]=view
    const aspect=(globalThis.innerWidth || 390)/(globalThis.innerHeight || 844)
    if (watcher) watcher.g.visible=aspect>=1.56
    const height=close ? 3.94 : ['kit','passage'].includes(id) ? 4.65 : id==='ladder' ? 7.88 : 6.96
    frame(x,y,z,Math.max(w,Math.min(aspect,1.01)*height),pitch)
    if (close) {
      animate(lucius,still ? 0:t,0.05,false)
      lucius.limbs[2].rotation.x=-1.49-0.37*Math.sin(u*Math.PI)
      lucius.joints[2].rotation.x=-0.29
    }
    if (acting) {
      animate(lucius,still ? 0:t,0.05,false)
      lucius.limbs[edgeArm].rotation.x=-1.18-0.43*Math.sin(u*Math.PI)
      lucius.joints[edgeArm].rotation.x=-0.42
    }
    draw(tr,t,u,age)
  }, dispose:()=>release(g,...rigs) }
}
