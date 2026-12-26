import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, mix, part } from './set.js'
import { arms, at, bag, bay, bowl, cloak, gold, groom, handAt, oak, paper, red, rope, soldier, water } from './cast.js'

// Job 3, in the river. A roped raft marks the end of the swimming course, and
// somebody is sitting on it. The sheet of water lies over the level bank.
const near = 2.35, far = -4.7
export function swim(ctx,place) {
  const view = frame(ctx,place,{ clear:11,lift:.34 }), { root } = view
  const sheet = box(root,water,0,-.19,-4.2,18,.38,13)
  sheet.material.roughness = .25
  for (let i=0;i<34;i++) box(root,i%2?0x72c3d4:0x56afc4,((i*37)%140)/10-7,.006,1.9-i*.36,.9+.1*(i%4),.012,.05)
  for (const s of [-1,1]) for (let i=0;i<7;i++) {
    const x = s*2.35, z = 1.9-i*1.25
    shape(root,new CylinderGeometry(.075,.075,.95,8),oak,x,.3,z)
    if (i<6) box(root,0xd9bb7f,x,.55,z-.62,.035,.035,1.25)
  }
  for (let i=0;i<3;i++) box(root,i%2?0x9a7650:0x8d6a47,0,.12-.05*i,2.55-.32*i,2.4,.12,.34)
  const buoy = group(root,.75,0,-1.2), raft = group(root,0,.06,far)
  shape(buoy,new CylinderGeometry(.09,.09,1.7,8),oak,0,.6,0)
  box(buoy,red,.27,1.28,0,.5,.34,.03)
  shape(buoy,new TorusGeometry(.2,.06,8,18),0xe2c27a,0,.08,0).rotation.x = Math.PI/2
  for (let i=0;i<7;i++) box(raft,i%2?0x9a6a40:0xa87a4c,-.96+i*.32,0,0,.31,.14,1.5)
  for (const z of [-.5,.5]) box(raft,oak,0,.09,z,2.2,.06,.12)
  const hero = person(root,'hero',0,3,{ armour:'dyed',dyed:0xffe5b9,bare:true }), lad = groom(root,0,far)
  const robe = cloak(root), line = rope(root), foam = shape(root,new TorusGeometry(.6,.045,8,28),0xd8f6f7,0,.03,0)
  foam.rotation.x = Math.PI/2
  return acts(ctx,'swim',view,[
    { name:'steps',flat:true,pin:()=>[.8,.12,2.1],line:'Down the steps. It’s January.',time:1.1,sound:'water' },
    { name:'buoy',pin:()=>at(buoy,V(-.1,.35,.1)),line:'Swim to the red marker.',time:1.5,sound:'water' },
    { name:'raft',flat:true,pin:()=>at(raft,V(.12,.1,.8)),line:'He’s on the raft. Climb up.',time:1.5,sound:'water',
      say:['Groom','Have they sent you to fetch me?'] },
    { name:'cloak',pin:()=>at(lad.g,V(0,1.25,.4)),line:'He’s blue. Put his cloak round him.',time:.9,sound:'miss',
      say:['Lucius','I was sent for the horse.'] },
    { name:'rope',pin:()=>[.75,.95,raft.position.z+1.35],line:'Pull the raft in by its rope.',time:2.2,sound:'water' }
  ],{ who:'Lucius',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4), e = part(n,5), wave = .035*Math.sin(t*1.8)
      raft.position.set(0,.06+wave,mix(far,.35,e))
      raft.rotation.z = .02*Math.sin(t*1.4)
      const z = mix(mix(mix(3,1.35,a),-1.05,b),far+.95,Math.min(1,c*1.25)), x = mix(mix(0,-.85,b),-.55,ease((c-.75)/.25))
      const out = ease((c-.75)/.25), swim = n>0 ? ease(n)*(1-out) : 0, kick = Math.sin(t*5.5)*swim
      hero.g.position.set(x,mix(mix(.12,-.95,Math.min(1,a*1.2))+.04*kick,raft.position.y+.12,out),mix(z,raft.position.z+.25,out))
      hero.g.rotation.y = mix(Math.PI,.15+1.0*(1-e),out)
      hero.move(t,.03,a>0 && a<.5)
      const stroke = n>1 && n<3 ? ease((n-1)*4)*(1-out) : 0
      hero.rig.rotation.x = .95*stroke
      hero.head.rotation.x = -.7*stroke
      for (const i of [0,2]) hero.limbs[i].rotation.set(stroke ? -1.7+(1-i)*1.5*Math.sin(t*5.5) : out ? -1.0-.35*Math.sin(Math.PI*Math.min(1,d*2)) : -.4,0,(1-i)*.3*stroke)
      if (e>0) for (const i of [0,2]) hero.limbs[i].rotation.x = -1.25+.3*Math.sin(t*6+i)
      foam.visible = swim>.3 && out<.2
      const face = at(hero.head)
      foam.position.set(face[0],.03,face[2]+.05)
      foam.scale.setScalar(1+.12*Math.sin(t*5))
      buoy.rotation.z = .05*Math.sin(t*1.6)
      // Knees up on the planks, shaking.
      lad.g.position.set(.42,raft.position.y-.36,raft.position.z-.1)
      lad.g.rotation.y = .1
      lad.limbs[1].rotation.x = lad.limbs[3].rotation.x = -1.5
      lad.joints[1].rotation.x = lad.joints[3].rotation.x = 1.0
      arms(lad,-1.05+.05*Math.sin(t*23)*(1-d),-1.35)
      lad.head.rotation.y = -.35*c
      const h = handAt(hero,2), on = at(lad.g,V(0,1.08,-.27))
      robe.visible = n>=2.85
      robe.position.set(mix(h[0],on[0],d),mix(h[1]+.1,on[1],d)+.4*Math.sin(Math.PI*d),mix(h[2]+.15,on[2],d))
      robe.rotation.y = lad.g.rotation.y
      robe.scale.setScalar(mix(.6,1,d))
      const [rx,ry,rz] = handAt(hero,0)
      line.visible = true
      line.set([1.05,.62,2.6],e>0 ? [rx,ry,rz] : at(raft,V(.8,.2,.7)),mix(.45,.1,e))
      const eye = n<2 ? mix(1.0,-1.2,part(n,2)) : mix(mix(-1.2,far+.65,c),1.15,e)
      view.shot(0,1.0,eye,3.35,mix(5,4,part(n,3)),V(.7,3.1,4.9))
    },
    ending:()=>({ seconds:2,lines:[{ at:0,who:'Groom',text:'He’ll go anywhere. He can’t read.' }] })
  })
}

export function tonic(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.95,.6), lad = groom(root,.35,-.15,{ cloak:true }), medic = person(root,'priest:attendant',-.42,-1.15)
  const bench = group(root,.35,0,-.2)
  box(bench,oak,0,.42,0,1.3,.12,.5)
  for (const x of [-.5,.5]) box(bench,0x4c2c22,x,.18,0,.12,.36,.42)
  const fire = group(root,.95,0,1.15)
  shape(fire,new CylinderGeometry(.3,.2,.22,12),0x4e4038,0,.16,0)
  const flames = [0,1,2].map(i=>{ const m = shape(fire,new SphereGeometry(.11,8,6),[0xff7a1c,0xffb23a,0xffe08a][i],(i-1)*.1,.34,0); m.material.emissive.setHex(0xd65a10); return m })
  const cup = bowl(root,0x6f9a4a), steam = Array.from({ length:4 },()=>shape(root,new SphereGeometry(.05,7,5),0xf4f7f2,0,0,0))
  for (const m of steam) { m.material.transparent = true; m.material.opacity = .5 }
  // It stands ready on a stool in front, where nobody hides it.
  const stool = group(root,-.28,0,.92)
  box(stool,0x8a5a34,0,.56,0,.5,.07,.42)
  for (const x of [-.17,.17]) box(stool,oak,x,.27,0,.07,.54,.32)
  cup.scale.setScalar(1.35)
  const leaves = [0,1,2].map(i=>{ const m = shape(cup,new SphereGeometry(.035,7,5),0x3f7a35,(i-1)*.05,.06,.02*i); m.scale.y = .3; return m })
  const note = paper(root,.46,.34)
  return acts(ctx,'tonic',view,[
    { name:'cup',pin:()=>at(cup,V(.03,.05,.1)),line:'Take the medic’s mint tonic from the stool.',time:.8,sound:'tap',
      say:['Medic','He swam the course in his boots. In January.',2.2] },
    { name:'hands',pin:()=>at(lad.g,V(0,1.05,.5)),line:'Close his fingers round the cup.',time:.9,sound:'tap',
      say:['Groom','I’d rather take my chances with the men on the road.',2.6] },
    { name:'notice',pin:()=>at(note,V(0,0,.05)),line:'He’s holding out his levy notice. Take it.',time:.8,sound:'miss' }
  ],{ who:'Lucius',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      medic.g.rotation.y = .05
      arms(medic,-1.05*(1-a)-.2,-.5)
      hero.g.position.set(mix(-1.05,-.85,b),0,mix(.3,.1,b))
      hero.g.rotation.y = mix(mix(2.9,1.5,a),1.75,b)
      arms(hero,mix(-1.2,-1.15,a)+.9*Math.max(0,b-.6)*(1-c),-.35)
      lad.g.position.set(.35,-.06,.08)
      lad.g.rotation.y = -.35
      lad.limbs[1].rotation.x = lad.limbs[3].rotation.x = -1.5
      lad.joints[1].rotation.x = lad.joints[3].rotation.x = 1.45
      const cold = (1-b)*.05*Math.sin(t*24)
      arms(lad,mix(-.75,-1.0,b)+cold,mix(-1.2,-1.05,b))
      if (n>1.7) lad.limbs[2].rotation.x = mix(-1.0,-1.45,1-c)
      lad.head.rotation.x = .25*(1-b)
      const from = at(stool,V(0,.67,0)), mid = handAt(hero,0), to = at(lad.g,V(.02,1.12,.5))
      cup.position.set(mix(mix(from[0],mid[0]+.06,a),to[0],b),mix(mix(from[1],mid[1]+.06,a),to[1],b),mix(mix(from[2],mid[2]+.04,a),to[2],b))
      steam.forEach((m,i)=>{ const u = (t*.5+i/4)%1; m.position.set(cup.position.x+.05*Math.sin(i*2+t),cup.position.y+.12+.45*u,cup.position.z); m.scale.setScalar(.5+u) })
      flames.forEach((m,i)=>m.scale.y = 1.5+.4*Math.sin(t*8+i*2))
      const g = handAt(lad,2), h = handAt(hero,2)
      note.visible = n>1.7
      note.position.set(mix(g[0]+.02,-.12,c),mix(g[1]+.14,1.12,c),mix(g[2]+.14,.98,c))
      note.scale.setScalar(mix(1,1.5,c))
      note.rotation.z = .1-.15*c
      view.shot(-.2,1.3,.1,3.05,3.6,V(.9,1.8,5))
    },
    ending:()=>({ seconds:2.2,lines:[{ at:0,who:'Lucius',text:'You can tell Rufus that yourself.' }] })
  })
}

export function stew(ctx,place) {
  const view = frame(ctx,place,{ clear:5.4 }), { root } = view
  const hero = person(root,'hero',-1.0,1.05), lad = groom(root,-1.7,-1.05,{ cloak:true }), rufus = person(root,'rufus',-.75,-1.75)
  const boys = [person(root,'runner:boy',1.35,.95),person(root,'runner:beansboy',1.45,-.15)]
  for (const b of boys) b.g.scale.setScalar(.84)
  const horse = bay(root,1.0,-2.0), sack = bag(horse.g)
  sack.position.set(.5,.95,.35)
  const pot = group(root,-.05,0,.55)
  shape(pot,new CylinderGeometry(.4,.3,.5,14),0x3f3a3c,0,.62,0)
  shape(pot,new CylinderGeometry(.36,.36,.03,14),0xb0713a,0,.86,0)
  for (let i=0;i<3;i++) { const m = box(pot,oak,.3*Math.sin(i*2.1),.2,.3*Math.cos(i*2.1),.06,.5,.06); m.rotation.z = -.35*Math.sin(i*2.1); m.rotation.x = .35*Math.cos(i*2.1) }
  for (let i=0;i<5;i++) box(pot,i%2?0xd98236:0x7f9a45,.2*Math.sin(i*1.9),.885,.2*Math.cos(i*1.9),.07,.03,.06)
  const ladle = group(root)
  shape(ladle,new SphereGeometry(.1,10,7,0,Math.PI*2,Math.PI/2,Math.PI/2),0xa7772f,0,0,0)
  shape(ladle,new CylinderGeometry(.018,.018,.7,6),0xa7772f,0,.33,0)
  const bowls = boys.map(()=>bowl(root)), lead = rope(root)
  return acts(ctx,'stew',view,[
    { name:'ladle',pin:()=>at(ladle,V(0,.5,.05)),line:'The stable boys want stew. Fill the ladle.',time:.9,sound:'water',
      say:['Stable boy','Fish? Then he’s nearly yours.'] },
    { name:'bowl',pin:()=>at(bowls[0],V(0,.03,.14)),line:'Two bowls. Tip it in.',time:1,sound:'water',
      say:['Groom','They’ll keep the spoons as well. Watch.',2] },
    { name:'halter',pin:()=>handAt(boys[1],2,-.38),line:'Take the halter from the smaller boy.',time:.8,sound:'tap',
      say:['Stable boy','Keep a hand on him. He likes stew.'] },
    { name:'nose',pin:()=>at(horse.g,horse.nose),line:'He’s after the pot. Push his nose away.',time:.8,sound:'miss' }
  ],{ who:'Rufus',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4)
      hero.g.position.set(mix(-1.0,-.72,c),0,mix(1.05,1.3,b))
      hero.g.rotation.y = mix(1.55,1.75,b)
      const dip = Math.sin(Math.PI*a), tip = Math.sin(Math.PI*b)
      hero.limbs[0].rotation.set(-1.05-.35*tip,0,-.1)
      hero.limbs[2].rotation.x = -.4-1.0*Math.max(c,d)
      hero.joints[0].rotation.x = -.35
      const p = pot.position, over = bowls[Math.min(1,Math.floor(b*1.99))].position
      ladle.position.set(mix(p.x-.05,over.x,tip),mix(.92,over.y+.32,tip)-.16*dip+.12*a*(1-tip),mix(p.z+.06,over.z,tip))
      ladle.rotation.z = mix(.35,.35+1.1*tip,b>0&&b<1?1:0)
      boys.forEach((k,i)=>{
        k.g.rotation.y = i?-1.35:-1.65
        arms(k,-1.0-.5*Math.sin(Math.PI*Math.min(1,Math.max(0,n-2)*1.0))*(i?0:1),-.55)
        const h = at(k.g,V(0,1.02,.52))
        bowls[i].position.set(...h)
        bowls[i].stew.visible = b>(i?.95:.45)
      })
      if (n<3) boys[1].limbs[2].rotation.set(-.6,0,-.7)
      // Neck first, then all of him, towards the smell.
      const nosy = ease(n-2.6)*(1-d)
      horse.g.position.set(mix(1.05,.72,nosy),0,mix(-2.35,-1.72,nosy)-.35*d)
      horse.g.rotation.y = -.32+.12*Math.sin(t*1.1)*(1-nosy)
      horse.g.rotation.x = .1*nosy
      horse.walk(nosy>0 && nosy<1 ? .02 : 0)
      const end = c<1 ? handAt(boys[1],2) : handAt(hero,2), mine = handAt(hero,2)
      lead.set(end.map((v,i)=>mix(v,mine[i],c)),at(horse.g,horse.halter),.3)
      lad.g.rotation.y = .7
      lad.head.rotation.y = .3
      arms(lad,-.5,-.6)
      rufus.g.rotation.y = .35
      arms(rufus,-.55-.5*d,-.8)
      view.shot(.05,1.4,-.1,3.65,4.1,V(-.25,2.25,5.5))
    },
    ending:()=>({ seconds:3.4,lines:[{ at:0,who:'Rufus',text:'He’s yours. So is the groom, it seems.' },
      { at:1.6,who:'Rufus',text:'Numerius has a letter going south. Meet him at Cicero’s.' }] })
  })
}
