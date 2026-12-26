import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, mix, part } from './set.js'
import { arm, arms, at, boy, cart, gold, handAt, indigo, iron, laundress, linen, noise, oak, pale, porter, red, sign, stone, wheel } from './cast.js'

// Job 2. The house is shut up, and somebody inside is still knocking.
export function shutter(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const wall = group(root,.25,0,-.55)
  // A wall with a real hole in it: four pieces round the window.
  for (const [x,y,w,h] of [[-1.18,1.5,1.1,3],[1.18,1.5,1.1,3],[0,.42,1.28,.84],[0,2.62,1.28,.76]]) box(wall,0xd9a06a,x,y,0,w,h,.34)
  box(wall,0x8d3a26,0,.34,.01,3.46,.68,.36)
  // The room behind it is lit, and deep enough for two.
  box(wall,0xe2b877,0,1.55,-1.5,3.2,2.6,.05)
  box(wall,stone,0,.86,.1,1.5,.1,.46)
  const flap = group(wall,0,2.2,.24), slats = group(flap,0,-.65,0)
  for (let i=0;i<5;i++) box(slats,i%2?0x7b4c2b:0x8e5a34,-.48+.24*i,0,0,.23,1.3,.07)
  for (const y of [-.42,.42]) box(slats,0x4c2c22,0,y,.05,1.18,.1,.05)
  const stick = group(root)
  shape(stick,new CylinderGeometry(.045,.045,1.25,10),pale,0,.0,0)
  const hero = person(root,'hero',-.88,.35), kid = boy(root,.25,-.95), mum = laundress(root,.45,-1.35), taps = noise(root)
  return acts(ctx,'shutter',view,[
    { name:'knock',pin:()=>at(slats,V(.05,.05,.12)),line:'The house is shut up. Who’s knocking? Knock back.',time:.8,sound:'door',
      say:['Laundress','I said shut up the house. I was still in it!',2.6] },
    { name:'wedge',pin:()=>at(stick,V(0,.35,.06)),line:'Get the stick under the shutter.',time:.8,sound:'snap',
      say:['Boy','Harder! She’s sat on the laundry!',2] },
    { name:'bar',pin:()=>at(stick,V(0,-.4,.06)),line:'Lean on the stick.',time:1.1,sound:['door','snap'] },
    { name:'boy',pin:()=>at(kid.g,V(0,1.15,.36)),line:'Lift the boy out.',time:1.3,sound:'miss' }
  ],{ who:'Lucius',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4), beat = Math.max(0,Math.sin(t*9))*(Math.sin(t*1.7)>-.2?1:0)
      flap.rotation.x = -(.03*beat*(1-c)+.09*b*(1-c)+1.62*c)
      taps.position.set(.25,1.55,.05)
      taps.set((1-c)*(.25+.6*beat),t)
      stick.position.set(mix(mix(1.05,.1,b),.62,c),mix(mix(.72,1.0,b),1.32,c),mix(mix(.45,.42,b),.52,c))
      stick.rotation.set(mix(0,-.75,b)+1.0*c,0,mix(.1,.15,b)*(1-c))
      hero.g.position.set(-.86,0,.35)
      hero.g.rotation.y = mix(2.3,1.95,b)
      arm(hero,0,mix(-.5-1.2*Math.sin(Math.PI*a),-1.2+.45*Math.sin(Math.PI*c),b),-.4,-.05)
      arm(hero,2,mix(-.5,-1.2+.45*Math.sin(Math.PI*c),b),-.4,.1)
      if (d>0) arms(hero,-1.4,-.35,.1)
      // Out over the sill, feet first into the street.
      kid.g.position.set(mix(.25,.42,d),mix(.38,0,ease(d*1.4-.4))+.3*Math.sin(Math.PI*d),mix(-1.05,.42,d))
      kid.g.rotation.y = mix(-.2,.5,d)
      arms(kid,mix(-1.5-.3*beat,-2.4*(1-d)-.4,c),-.3,.15)
      kid.g.visible = c>.05
      mum.g.visible = c>.05
      mum.g.position.set(.5,.28,-1.4)
      mum.g.rotation.y = -.15
      arms(mum,-1.5,-1,.2)
      view.shot(.08,1.35,0,2.75,3.6,V(.25,.85,5.1))
    },
    ending:()=>({ seconds:4.4,lines:[{ at:0,who:'Boy',text:'There he goes! One nail out of his heel.' },{ at:2.1,who:'Boy',text:'Down to the Sacred Way!' }],run(s,n) {
      mum.g.position.set(mix(.5,1.0,ease(s/1.6)),mix(.28,0,ease(s/1.6-.4))+.5*Math.sin(Math.PI*Math.min(1,s/1.6)),mix(-1.4,.3,ease(s/1.6)))
      if (s<.9) return false
      arm(kid,0,-1.9,-.05,-.3)
      hero.g.rotation.y = .5
      hero.head.rotation.y = -.4
    } })
  })
}

// Job 3. The runner's cart is stuck, and one wheel still goes round.
export function spokes(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const wagon = cart(root,{ load:false }), hero = person(root,'hero',-.55,1.0), mum = laundress(root,1.25,-1.5), kid = boy(root,.35,-1.55), arcs = noise(root)
  const board = sign(root,1)
  // The rut: dark mud between two lips of paving.
  box(root,0x6a4a33,.15,.012,.35,3.4,.025,.46)
  for (const z of [.08,.62]) box(root,stone,.15,.03,z,3.4,.06,.08)
  const plank = group(root)
  box(plank,pale,0,0,0,1.1,.07,.34)
  for (const x of [-.4,.4]) box(plank,oak,x,.04,0,.06,.03,.34)
  const near = wagon.wheels[0]
  return acts(ctx,'wheel',view,[
    { name:'spoke',pin:()=>at(near.parent,V(.12,.42,.12)),line:'Stuck in a rut. Take hold of the good wheel.',time:.8,sound:'tap',
      say:['Laundress','That one still goes round.',1.8] },
    { name:'rim',pin:()=>at(near.parent,V(.42,.1,.12)),line:'Rock it. It’ll shout.',time:1.3,sound:['door','miss'],
      say:['Boy','They’ll hear that on the Palatine!',2] },
    { name:'plank',pin:()=>at(plank,V(.2,.05,.1)),line:'Now shove the plank under it.',time:1,sound:'snap' }
  ],{ who:'Laundress',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), rock = Math.sin(Math.min(1,Math.max(0,n-1))*Math.PI*4)*(n<2?1:0)
      // Seen from its side. The wheel he works on is the nearest thing in the picture.
      wagon.rotation.y = Math.PI/2
      wagon.position.set(.5+.1*rock+.5*c,-.09+.05*Math.abs(rock)+.12*c,-.31)
      wagon.rotation.z = 0
      wagon.rotation.x = .05*rock*(1-c)
      near.rotation.z = -.5*a-.5*rock-1.4*c
      arcs.position.set(wagon.position.x,.66,.52)
      arcs.set(Math.abs(rock)*(b<1?1:0)+.5*Math.sin(Math.PI*c),t)
      plank.position.set(mix(.15,.6,c),mix(.09,.07,c),mix(1.12,.36,c))
      plank.rotation.set(0,mix(.35,0,c),mix(0,.05,c))
      hero.g.position.set(mix(-.92,-.78,a)+.08*rock,0,mix(.3,.22,a))
      hero.g.rotation.y = mix(1.7,1.55,a)
      hero.body.rotation.x = .22+.1*rock
      arms(hero,-1.15-.12*rock,-.35,.05)
      mum.g.rotation.y = -.5
      arm(mum,0,-1.5,-.2)
      kid.g.position.set(.35,0,-1.5)
      kid.g.rotation.y = -.1
      arms(kid,-.6-1.9*Math.abs(rock),-.5-1.4*Math.abs(rock),.1)
      board.position.set(1.3,.34,.7)
      board.rotation.set(-.25,-.2,.05)
      view.shot(.2,1.02,0,2.95,3.3,V(.3,1.45,5))
    },
    ending:()=>({ seconds:1.8,lines:[{ at:0,who:'Laundress',text:'Mind the sign. That’s theirs too.' }] })
  })
}

// The toll sign. Red for them, and round the back somebody else's.
export function flip(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const post = group(root,.18,0,0)
  for (const x of [-.72,.72]) { box(post,oak,x,.78,-.05,.1,1.56,.1); box(post,0x4c2c22,x,.05,-.05,.16,.1,.7) }
  const bar = shape(post,new CylinderGeometry(.035,.035,1.5,10),iron,0,1.32,-.05)
  bar.rotation.z = Math.PI/2
  const board = group(post,0,1.32,-.05), face = sign(board,1.42)
  const peg = group(root)
  shape(peg,new CylinderGeometry(.04,.025,.34,8),gold,0,0,0)
  shape(peg,new SphereGeometry(.065,10,8),gold,0,.17,0)
  const hero = person(root,'hero',-.95,.3), man = porter(root,1.28,-.5), kid = boy(root,-.2,-1.1)
  return acts(ctx,'sign',view,[
    { name:'peg',pin:()=>at(peg,V(0,.14,.08)),line:'A toll sign. Pull the peg out.',time:.7,sound:'snap' },
    { name:'turn',pin:()=>at(board,V(.05,-.3,.14)),line:'Now turn it over.',time:1.4,sound:['miss','door'],
      say:['Porter','Indigo. On the back of Red’s.',2] },
    { name:'back',pin:()=>at(board,V(0,.03,board.rotation.x>1.5?-.14:.14)),line:'Same wheel on both? Feel it.',time:1,sound:'tap' }
  ],{ who:'Lucius',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      // It swings on its bar, overshoots and settles.
      board.rotation.x = mix(0,Math.PI,b)+.18*Math.sin(b*Math.PI*3)*(1-b)+.03*Math.sin(t*1.5)*(1-c)
      face.rotation.z = b>.5 ? Math.PI*0 : 0
      face.children.forEach(()=>{})
      peg.position.set(mix(.98,.7,a),mix(1.32,1.05,a),mix(.12,.62,a))
      peg.rotation.set(Math.PI/2*(1-a),0,-.6*a)
      peg.visible = n<2.2
      hero.g.rotation.y = 1.35
      arm(hero,0,-1.25-.55*Math.sin(Math.PI*b)-.2*c,-.25,0)
      arm(hero,2,-.9-.7*Math.sin(Math.PI*b),-.3,.1)
      man.g.rotation.y = -.7
      arms(man,-.35-.4*b,-.5,.1)
      kid.g.position.set(-.5,0,-1.15)
      kid.g.rotation.y = .2
      view.shot(.1,1.25,0,2.6,3.3,V(.1,.95,5.1))
    },
    ending:()=>({ seconds:4,lines:[{ at:0,who:'Porter',text:'Which side goes out?' },{ at:1.7,who:'Lucius',text:'Yours. Let’s see who knows the back.' }] })
  })
}

// Job 4. Four strokes of a strap, red and indigo, over the crack in the wheel.
export function strap(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const hoop = group(root,.22,1.12,0), w = wheel(hoop,.8,{ cracked:true })
  const trestle = group(root,.22,0,-.2)
  for (const s of [-1,1]) { box(trestle,oak,s*.5,.2,0,.12,.4,.7); box(trestle,0x4c2c22,s*.5,.38,.12,.2,.08,.4) }
  // The crack, at the lower left of the rim, where both hands can reach.
  const crack = group(hoop,-.02,-.8,0)
  const bands = [red,indigo].map((c,i)=>{ const g = group(hoop), m = [-1,0,1].map(j=>{ const b = shape(g,new TorusGeometry(.1,.032,8,18),c,j*.075,0,0); b.rotation.y = Math.PI/2; return b }); g.m = m; g.i = i; return g })
  const ends = [red,indigo].map(c=>{ const g = group(root); for (let i=0;i<6;i++) box(g,c,0,-.11*i,0,.1,.12,.025).rotation.z = .1*Math.sin(i*1.3); shape(g,new TorusGeometry(.07,.026,8,16),c,0,.05,0); return g })
  const knot = group(root)
  for (const s of [-1,1]) { const m = shape(knot,new TorusGeometry(.1,.035,8,18),s<0?red:indigo,s*.1,.02,0); m.rotation.z = s*.4; m.scale.y = .7 }
  shape(knot,new SphereGeometry(.065,10,8),gold,0,0,.03)
  const hero = person(root,'hero',-.98,.1), mum = laundress(root,1.32,-.45), kid = boy(root,-.2,-1.15)
  crack.visible = true
  box(crack,0x2a1812,.0,0,.05,.03,.17,.02).rotation.z = .4
  const low = (x,y,z=.14) => [.22+x,1.12+y,z]
  return acts(ctx,'strap',view,[
    { name:'red',pin:()=>at(ends[0],V(0,.02,.05)),line:'The rim’s cracked. Take the red band.',time:.7,sound:'miss' },
    { name:'blue',pin:()=>at(ends[1],V(0,.02,.05)),line:'And the indigo one.',time:.7,sound:'miss',
      say:['Laundress','I’ve washed both for years. They don’t run.',2.2] },
    { name:'over',pin:()=>low(-.3,-.72),line:'Red over the crack.',time:1,sound:'snap' },
    { name:'under',pin:()=>low(.3,-.72),line:'Indigo under, and back.',time:1,sound:'snap' },
    { name:'knot',pin:()=>low(0,-.79,.2),line:'Pull the knot tight.',time:.9,sound:['snap','hit'] }
  ],{ who:'Laundress',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4), e = part(n,5)
      hoop.rotation.z = .02*Math.sin(t*2)*(1-e)
      crack.scale.set(1+2.2*(1-e),1,1)
      bands.forEach((g,i)=>{
        const k = i?d:c
        g.position.set((i?.17:-.17)*mix(1,.72,e),-.785,0)
        g.rotation.z = (i?-.2:.2)
        g.m.forEach((m,j)=>{ m.visible = k>.15+.3*j; m.scale.setScalar(mix(1.5,1.05,Math.max(0,k*2-1))) })
      })
      ends.forEach((g,i)=>{
        const k = i?b:a, u = i?1:-1, done = i?d:c
        const from = [.8+.18*u,1.3,.3], hold = [.22+u*.52,.62,.42], to = [.22+u*.3,.5,.18]
        g.position.set(...from.map((v,j)=>mix(mix(v,hold[j],k),to[j],done)))
        g.rotation.z = -u*.5*k*(1-done)
        g.scale.y = mix(1,.55,done)
        g.visible = done<.98
      })
      knot.visible = e>.05
      knot.position.set(.22,.33+.05*(1-e),.19)
      knot.scale.setScalar(mix(1.9,1.15,e))
      hero.g.position.set(-.86,-.18,.18)
      hero.g.rotation.y = 1.3
      hero.body.rotation.x = .2
      const pull = Math.sin(Math.PI*e)
      arm(hero,0,-.95-.35*Math.max(Math.sin(Math.PI*c),Math.sin(Math.PI*d)),-.25,.05)
      arm(hero,2,-.85-.3*pull,-.3,.1)
      mum.g.rotation.y = -.75
      arm(mum,0,mix(-1.3,-.4,b),-.25)
      arm(mum,2,-.5,-.9)
      kid.g.position.set(-.55,0,-1.15)
      kid.g.rotation.y = .25
      view.shot(.1,1.08,0,2.55,3.1,V(-.1,.8,5))
    },
    ending:()=>({ seconds:2.6,lines:[{ at:0,who:'Laundress',text:'It’ll hold. It won’t be quiet.' }] })
  })
}
