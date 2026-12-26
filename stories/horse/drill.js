import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, high, mix, part } from './set.js'
import { arms, at, bay, cloak, gold, groom, handAt, mine, oak, paper, pilum, print, red, shield, soldier, stitched, straw } from './cast.js'

// Job 1. One man slips out of the file. Lucius gets his helmet, his shield and his place.
export function fall(ctx,place) {
  const view = frame(ctx,place,{ clear:6 }), { root } = view
  const hero = person(root,'hero',-1.0,1.3), decimus = person(root,'veteran',1.12,.7)
  const file = [-1.96,-.98,.98,1.96].map((x,i)=>{
    const man = soldier(root,x,-.9), cover = shield(root)
    cover.position.set(x+.05,.96,-.42)
    man.i = i
    man.cover = cover
    return man
  })
  const lad = groom(root,0,-.9,{ cloak:true }), left = cloak(root)
  const horse = bay(root,-1.2,-3.3), rufus = person(root,'rufus',.1,-3.1)
  horse.g.rotation.y = 1.25
  const helmet = group(root)
  shape(helmet,new SphereGeometry(.24,14,8,0,Math.PI*2,0,Math.PI*.55),0xc58a3a,0,0,0)
  shape(helmet,new SphereGeometry(.055,8,6),gold,0,.25,0)
  box(helmet,gold,0,-.02,.2,.4,.05,.1)
  const own = shield(root,mine), staff = shape(root,new CylinderGeometry(.03,.03,2.1,6),oak,0,1.05,0)
  return acts(ctx,'fall',view,[
    { name:'helmet',pin:()=>at(helmet,V(0,.08,.2)),line:'Take the spare helmet.',time:1.5,sound:'tap',
      say:['Optio','He’s taken about thirty. That one makes thirty-one.',2.6] },
    { name:'shield',pin:()=>at(own,V(0,0,.2)),line:'He’s off, without his cloak. Take his shield.',time:.8,sound:'hit',
      say:['Decimus','Last man, two steps forward.'] },
    { name:'place',flat:true,pin:()=>[0,.05,.15],line:'Step into the gap he left.',time:1,sound:'tap' }
  ],{ who:'Decimus',opening:['Decimus','The Senate has ordered recruitment across Italy.'],
    draw(n,t) {
      const take = part(n,1), hold = part(n,2), join = part(n,3)
      // Down under the shields, a tug at the shoulder, and away behind the file.
      const go = ease(Math.max(0,Math.min(1,(n-.35)/.65))), duck = Math.sin(Math.PI*Math.min(1,go*1.4))
      lad.g.position.set(-3.1*go*go,-.3*duck,mix(-.9,-1.75,go))
      lad.g.rotation.y = mix(0,-1.6,Math.min(1,go*3))
      lad.move(t,.03,go>0 && go<1)
      lad.g.visible = go<.98
      lad.cloak.visible = go<.35
      left.visible = go>=.35
      const c = file[1].cover.position
      left.position.set(c.x+.1,c.y+.12,c.z+.26)
      left.scale.setScalar(.8)
      left.rotation.z = .25+.1*Math.sin(t*5)*(1-go)
      for (const man of file) {
        man.move(t+man.i,.03,false)
        man.limbs[2].rotation.x = -1.1
        man.head.rotation.y = go>.1 && go<.9 ? (man.i<2?.7:-.7) : 0
      }
      hero.g.position.set(mix(-1.0,0,join),0,mix(1.3,-.55,join))
      hero.g.rotation.y = mix(1.5,0,join)
      hero.move(t,.03,join>0 && join<1)
      hero.limbs[0].rotation.x = -1.25*Math.max(Math.sin(Math.PI*take),Math.sin(Math.PI*hold))-.25
      hero.limbs[2].rotation.x = -1.05*hold
      decimus.g.rotation.y = -.9
      decimus.limbs[0].rotation.set(-1.25*(1-take)-.4-.6*Math.sin(Math.PI*join),0,-.1)
      const from = handAt(decimus,0,-.34), top = at(hero.head,V(0,.36,.02))
      helmet.position.set(mix(from[0]-.1,top[0],take),mix(from[1]+.1,top[1],take)+.25*Math.sin(Math.PI*take),mix(from[2]+.15,top[2],take))
      helmet.rotation.y = hero.g.rotation.y*take
      const hand = handAt(decimus,2,-.3)
      staff.position.set(hand[0],1.05,hand[2]+.05)
      const lean = [.62,.62,.55], on = at(hero.g,V(.12,1.0,.52))
      own.visible = go>.4
      own.position.set(mix(lean[0]-.62,on[0],hold),mix(mix(.95,.6,go),on[1],hold),mix(-.35,on[2],hold))
      own.rotation.set(mix(-.5*go,0,hold),hero.g.rotation.y*hold,0)
      rufus.g.rotation.y = .35
      arms(rufus,-.7,-.9)
      horse.walk(0)
      view.shot(0,1.4,.1,3.65,4.1,V(0,2.2,5.7))
    },
    ending:()=>({ seconds:2,lines:[{ at:0,who:'Decimus',text:'You. You’ll do.' }] })
  })
}

// Three straw men, three practice spears. The optio only wants clean targets.
const targets = { near:[.35,-.5],far:[-.2,-3.9],middle:[1.2,-2.0] }
export function pila(ctx,place) {
  const view = frame(ctx,place,{ clear:6 }), { root } = view
  const hero = person(root,'hero',-.72,1.7), optio = soldier(root,-1.75,-1.7,'veteran')
  const names = Object.keys(targets), men = Object.fromEntries(names.map(k=>[k,straw(root,...targets[k])]))
  const rack = group(root,1.15,0,1.55)
  for (const x of [-.4,.4]) box(rack,oak,x,.5,0,.08,1,.08)
  box(rack,oak,0,.9,0,.95,.08,.08)
  const spare = [-.2,0,.2].map(x=>{ const p = pilum(rack); p.position.set(x,.86,.08); p.rotation.x = -Math.PI/2+.12; return p })
  const shots = names.map(()=>pilum(root))
  const chest = k => [targets[k][0],1.16,targets[k][1]+.27]
  const spots = names.map((k,i)=>({ name:k,pin:()=>chest(k),time:1,sound:'miss',
    line:['Throw at the nearest straw man.','Now the one at the back.','And the one in the middle.'][i],
    say:[['Optio','Over the shoulder. Good.'],['Decimus','Men train here and cool off in the Tiber.',2.4]][i] }))
  const used = [['far','near'],['middle','near'],['middle','far']].map(([when,k])=>({ name:'spent-'+when+'-'+k,when,pin:()=>chest(k),wrong:'Try the one without a spear in it.' }))
  return acts(ctx,'pila',view,spots,{ who:'Optio',decoys:used,
    draw(n,t) {
      const i = Math.min(2,Math.floor(n)), k = n>=3 ? 1 : n-i, wind = Math.sin(Math.PI*Math.min(1,k/.45)), snap = k>.32 ? 1 : 0
      const to = targets[names[i]]
      hero.g.rotation.y = Math.PI-Math.atan2(to[0]+.72,1.7-to[1])
      hero.move(t,.03,false)
      hero.limbs[0].rotation.set(k>0 && k<1 ? mix(-2.7,-1.1,ease((k-.25)/.3)) : -1.1,0,-.15)
      hero.limbs[2].rotation.x = -1.2*wind
      hero.body.rotation.x = .25*Math.sin(Math.PI*Math.min(1,Math.max(0,k-.2)/.6))
      hero.limbs[1].rotation.x = -.5*wind
      shots.forEach((p,j)=>{
        const thrown = j<i || j===i && snap, goal = V(...chest(names[j])).add(V(.02,.02,.72))
        if (j<i || n>=j+1) { p.visible = true; p.position.copy(goal); p.rotation.set(.12,Math.PI,0); return }
        p.visible = j===i || false
        const from = V(...handAt(hero,0,-.34))
        if (!thrown) { p.position.copy(from); p.rotation.set(-.15,hero.g.rotation.y,0); return }
        const u = Math.min(1,(k-.32)/.62), spot = v => from.clone().lerp(goal,v).add(V(0,.75*Math.sin(Math.PI*v),0))
        p.position.copy(spot(u))
        p.lookAt(root.localToWorld(spot(Math.min(1,u+.04)+.001)))
      })
      men[names[i]].rotation.z = k>.94 || n>=3 ? .05*Math.sin(t*22) : 0
      spare.forEach((p,j)=>p.visible = j>i-1 && j<2)
      optio.g.rotation.y = .9
      optio.limbs[2].rotation.x = -1.4
      view.shot(.1,1.35,0,3.6,4,V(.95,2.3,5.6))
    },
    ending:()=>({ seconds:1.5,lines:[{ at:0,who:'Optio',text:'Shields up now. All of you.' }] })
  })
}

// Job 2. An open palm, a warm stone, and the cloak that is still on the shield.
export function altar(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hero = person(root,'hero',-.95,.55), decimus = person(root,'veteran',1.02,.15), rufus = person(root,'rufus',2.6,-.5)
  const block = group(root,0,0,-.55)
  for (const [y,w,h] of [[.1,1.5,.2],[.55,1.12,.75],[.98,1.34,.13]]) box(block,0xe6d8bb,0,y,0,w,h,w*.62)
  for (const s of [-1,1]) shape(block,new CylinderGeometry(.09,.09,.74,12),0xcdbb97,s*.58,1.1,0).rotation.x = Math.PI/2
  box(block,red,0,.56,.36,.42,.42,.02)
  const fire = [0,1,2].map(i=>{ const m = shape(block,new SphereGeometry(.1-.02*i,8,6),[0xff7a1c,0xffb23a,0xffe08a][i],(i-1)*.08,1.12+.05*i,-.12); m.scale.y = 1.9; m.material.emissive.setHex(0xd65a10); return m })
  const prop = shield(root)
  prop.position.set(-.1,.72,.72)
  prop.rotation.x = -.18
  const robe = cloak(root,-.06,1.02,.98)
  const collar = group(robe,0,.52,.33), flap = box(collar,0x9d7aa8,0,.06,.0,.5,.24,.03), sewn = stitched(collar,1)
  sewn.position.set(0,.04,.03)
  const note = paper(root,.44,.34)
  return acts(ctx,'altar',view,[
    { name:'palm',pin:()=>handAt(decimus,0,-.4),line:'His hand is empty. Put yours on it.',time:.8,sound:'tap',
      say:['Decimus','Ask Mars to bring you home.'] },
    { name:'stone',pin:()=>at(block,V(-.25,1.08,.34)),line:'Lay your hand on the altar.',time:.9,sound:'fire',
      say:['Decimus','Say what you’ll give him when you get here.',2.4] },
    { name:'clasp',pin:()=>at(robe.clasp),line:'That lad’s cloak is still on the shield. Undo it.',time:.7,sound:'snap',
      say:['Lucius','He left in a hurry.'] },
    { name:'collar',pin:()=>at(collar,V(0,.1,.05)),line:'Turn the collar back.',time:.7,sound:'tap',
      say:['Rufus','That’s my groom’s. He sews that horse on everything.',2.6] },
    { name:'notice',pin:()=>at(note,V(0,0,.05)),line:'There’s a paper in the lining. Pull it out.',time:.7,sound:'miss' }
  ],{ who:'Decimus',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4), e = part(n,5)
      const down = part(n,3)
      hero.g.position.set(mix(-.95,-.82,b),0,mix(.55,.3,b)+.75*down)
      hero.g.rotation.y = mix(1.35,mix(2.35,1.75,down),b)
      hero.limbs[0].rotation.set(-1.4*Math.max(Math.sin(Math.PI*.5*a)*(1-b),b*(1-.35*down)),0,.1)
      hero.joints[0].rotation.x = -.25
      hero.limbs[2].rotation.x = -1.15*Math.max(d,down*.9)
      hero.head.rotation.x = .35*down
      decimus.g.rotation.y = -1.35+.3*b
      decimus.limbs[0].rotation.set(-1.45*(1-b)-.3,0,-.05)
      decimus.joints[0].rotation.x = -.1
      rufus.g.position.x = mix(2.7,1.25,c)
      rufus.g.position.z = mix(-.4,1.05,c)
      rufus.g.rotation.y = -1.25
      rufus.move(t,.03,c>0 && c<1)
      rufus.limbs[0].rotation.x = -1.2*d
      decimus.g.position.z = mix(.15,-.75,c)
      fire.forEach((m,i)=>m.scale.y = 1.9+(b>0?.8:.3)*Math.sin(t*9+i*2))
      robe.position.y = mix(1.02,1.12,c)
      robe.position.z = mix(.98,1.12,c)
      robe.clasp.rotation.y = 1.3*c
      robe.clasp.position.x = .22*c
      flap.rotation.x = -1.9*d
      flap.position.y = mix(.06,.2,d)
      sewn.visible = d>.35
      note.visible = n>=3.4
      note.position.set(mix(.05,.12,e),mix(1.28,1.72,e),mix(1.42,1.62,e))
      note.scale.set(mix(.55,1.5,e),mix(.4,1.5,e),1)
      note.rotation.z = -.08
      view.shot(-.08*down,mix(1.4,1.45,down),.35,mix(3.35,2.95,down),mix(3.9,3.2,down),V(0,1.75,5.2))
    },
    ending:()=>({ seconds:4.2,lines:[{ at:0,who:'Lucius',text:'A levy notice. Which way did he go?' },
      { at:2,who:'Rufus',text:'Through the voting pens. He can’t have got far.' }] })
  })
}

// Job 3. Everybody else is on the way home. He goes in between them.
export function pens(ctx,place) {
  const view = frame(ctx,place,{ clear:5.4 }), { root } = view
  const hero = person(root,'hero',.8,2.9), robe = cloak(root)
  for (const x of [-2.15,2.15]) {
    for (let z=-3;z<=3;z+=1.2) box(root,oak,x,.55,z,.1,1.1,.1)
    for (const y of [.45,.95]) box(root,0x96683f,x,y,0,.06,.09,6.4)
  }
  const crowd = [['citizen',-1.05,1.3],['porter',.02,1.2],['fuller',1.15,1.35],['eques',-1.2,-.35],['vendor',-.05,-.4],['milonian',1.05,-.3]]
    .map(([m,x,z],i)=>{ const p = person(root,m,x,z); p.home = [x,z]; p.i = i; return p })
  const clerk = person(root,'scribe',1.35,-2.35), desk = group(root,1.2,0,-1.75)
  box(desk,oak,0,.72,0,.95,.08,.55)
  for (const x of [-.4,.4]) box(desk,oak,x,.35,0,.07,.7,.4)
  const basket = shape(desk,new CylinderGeometry(.2,.15,.34,12),0xc99a55,-.22,.93,0)
  for (let i=0;i<6;i++) box(desk,0xf1dfb3,-.28+.05*i,1.12,.02*(i%2),.035,.11,.07)
  const bucket = group(root,-.55,.17,-2.05)
  shape(bucket,new CylinderGeometry(.2,.15,.34,12),0x8a5a34,0,0,0).rotation.z = Math.PI/2-.12
  const pool = shape(root,new CylinderGeometry(.6,.6,.012,20),0x4c7f97,-.1,.012,-1.95)
  pool.scale.set(1.25,1,.62)
  const marks = [0,1,2].map(i=>print(root,-.35-.1*i,-2.55-.62*i,true,.1))
  const gaps = { left:[-.52,1.25],right:[.5,-.35] }
  return acts(ctx,'pens',view,[
    { name:'left',flat:true,pin:()=>[gaps.left[0],.06,gaps.left[1]+.2],line:'They’re all coming back. Slip in between.',time:1.1,sound:'tap',
      say:['Clerk','One vote each, gentlemen. One way, too.'] },
    { name:'right',flat:true,pin:()=>[gaps.right[0],.06,gaps.right[1]+.6],line:'Cloak up. Through the next gap.',time:1.1,sound:'tap' },
    { name:'bucket',pin:()=>at(bucket,V(0,.1,.2)),line:'Somebody kicked that bucket over.',time:.8,sound:'water' }
  ],{ who:'Lucius',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      const x = mix(mix(mix(.8,gaps.left[0],Math.min(1,a*1.6)),gaps.right[0],b),.12,c), z = mix(mix(2.75,.45,a),-1.12,b)-.18*c
      hero.g.position.set(x,0,z)
      hero.g.rotation.y = Math.PI+.35*Math.sin(Math.PI*2*a)-.6*Math.sin(Math.PI*b)+.35*c
      hero.move(t,.03,n%1>0 && n<3)
      hero.limbs[0].rotation.set(mix(-2.75,-1.2,c),0,-.15)
      hero.limbs[2].rotation.set(mix(-2.75,-.5,c),0,.15)
      robe.position.set(x,mix(2.72,1.5,c),z+mix(0,-.45,c))
      robe.rotation.set(mix(-1.35,0,c),0,.08*Math.sin(t*4))
      robe.scale.setScalar(.72)
      for (const p of crowd) {
        // Shoulders turn to let him by. Nobody gives way for long.
        const near = Math.max(0,1-Math.hypot(p.home[0]-x,p.home[1]-z)/1.05), s = Math.sign(p.home[0]-x) || 1
        // Behind his back they walk on, out of the picture.
        const past = ease(((p.i<3?a:b)-.55)/.45), side = p.i%3===1 ? -1 : p.i%3-1
        p.g.position.set(p.home[0]+s*.32*near+.04*Math.sin(t*2+p.i)+side*1.9*past,0,p.home[1]+.1*Math.sin(t*1.3+p.i*2)+2.6*past)
        p.g.visible = past<.97
        p.g.rotation.y = -s*.75*near*(1-past)+side*.6*past
        p.move(t+p.i,.03,!ctx.still)
        p.limbs[0].rotation.x = -.7
      }
      clerk.g.rotation.y = -.5
      arms(clerk,-.95+.1*Math.sin(t*5),-.6)
      basket.rotation.y = 0
      marks.forEach((m,i)=>m.visible = c>i*.3+.1)
      view.shot(0,1.45,mix(.55,-1.5,Math.max(a*.5,part(n,2))),3.4,4,V(0,3.2,5.6))
    },
    ending:()=>({ seconds:2.3,lines:[{ at:0,who:'Clerk',text:'He went through that bucket without breaking stride.' }] })
  })
}

// One wet pair at every fork, among the dusty ones.
const forks = [[-.75,.1,1],[.75,-1,-.1],[-.55,.95,.2]]
// He waits a good step short of each fork, on the other side, so that he never hides it.
const waits = [.75,-.8,.85,-.3]
export function prints(ctx,place) {
  const view = frame(ctx,place,{ clear:5.6 }), { root } = view
  const hero = person(root,'hero',.75,1.7), z = i => .1-3*i
  const pairs = forks.map((list,i)=>list.map((x,j)=>print(root,x,z(i),!j,j?.5-.9*(j%2):.12)))
  for (const [g] of pairs) {
    // Wet earth all round it.
    g.scale.setScalar(1.35)
    const m = shape(g,new CylinderGeometry(.42,.42,.006,20),0x7d6a45,0,-.006,.08)
    m.scale.set(.85,1,1.1)
  }
  for (let i=0;i<9;i++) shape(root,new SphereGeometry(.1+.03*(i%3),7,5),0x9a8a68,((i*53)%40)/10-2,.03,2.4-i*1.25)
  for (const i of [0,1,2]) for (const s of [-1,1]) {
    const g = group(root,s*2.3,0,z(i)-.8)
    for (let j=0;j<5;j++) { const b = box(g,j%2?0x6f8f45:0x587a38,(j-2)*.07,.28,0,.035,.6,.03); b.rotation.z = (j-2)*.17 }
  }
  const drops = Array.from({ length:3 },()=>shape(root,new SphereGeometry(.045,7,5),0x67b9d3,0,-1,0))
  const words = ['One pair is wet. Which way did he go?','Boots full of water. Follow the wet pair.','Last fork. Still dripping.']
  return acts(ctx,'prints',view,['first','second','third'].map((name,i)=>({ name,flat:true,pin:()=>[forks[i][0],.1,z(i)+.1],line:words[i],time:1,sound:'water' })),{
    who:'Lucius',
    decoys:['first','second','third'].flatMap((when,i)=>[1,2].map(j=>({ name:'dry-'+when+'-'+j,when,pin:()=>[forks[i][j],.08,z(i)+.05],wrong:'Dry and dusty. Somebody else.' }))),
    draw(n,t) {
      const i = Math.min(2,Math.floor(n)), k = n>=3 ? 1 : ease(n-i)
      const from = [waits[i],z(i)+1.6], to = [waits[i+1],z(i+1)+1.6]
      const x = mix(from[0],to[0],k), y = mix(from[1],to[1],k)
      hero.g.position.set(x,0,y)
      hero.g.rotation.y = Math.PI-Math.atan2(to[0]-from[0],from[1]-to[1])*Math.sin(Math.PI*Math.min(1,k*1.2))
      hero.move(t,.03,k>0 && k<1)
      hero.head.rotation.x = .4
      pairs.forEach((row,j)=>row.forEach(g=>g.visible = j<=i))
      drops.forEach((m,j)=>{ const u = (t*.9+j/3)%1; m.position.set(forks[i][0]+.1*(j-1),ctx.still?-1:.28-.26*u*u,z(i)+.1) })
      view.shot(0,.7,y-1.1,3.1,4.6,V(0,5.3,4.1))
    },
    ending:()=>({ seconds:1.2,lines:[{ at:0,who:'Lucius',text:'Straight for the river.' }] })
  })
}
