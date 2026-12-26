import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, ease, frame, mix, part } from './set.js'
import { arm, arms, at, boy, cart, gold, iron, laundress, oak, pale, porter, red, rope, stone, wheel } from './cast.js'

// Job 6, the sheds. The spare wheel hangs on a windlass that will not stay put.
export function chock(ctx,place) {
  const view = frame(ctx,place), { root } = view
  const horse = group(root,-.5,0,.72)
  box(horse,pale,0,.62,0,1.15,.14,.3)
  for (const x of [-.42,.42]) for (const z of [-.14,.14]) box(horse,oak,x,.28,z,.08,.58,.08)
  const wedge = group(root), saw = group(root)
  const a1 = box(wedge,0xd7a865,0,0,0,.34,.17,.26)
  a1.geometry.attributes.position.array.forEach((v,i,p)=>{ if (i%3===1 && p[i-1]>0 && v>0) p[i] = -.03 })
  a1.geometry.computeVertexNormals()
  box(saw,iron,0,0,0,.05,.2,.8)
  for (let i=0;i<9;i++) box(saw,iron,0,-.12,-.36+.09*i,.05,.05,.045)
  shape(saw,new CylinderGeometry(.035,.035,.28,8),oak,0,.08,.44)
  const drum = group(root,.55,0,-.35)
  for (const s of [-1,1]) { box(drum,oak,s*.72,.75,0,.14,1.5,.16); box(drum,0x4c2c22,s*.72,.06,0,.2,.12,.8); box(drum,oak,s*.72,.6,.3,.1,1.1,.1).rotation.x = -.45 }
  const roll = group(drum,0,1.02,0)
  shape(roll,new CylinderGeometry(.25,.25,1.3,18),0x9c6a3c,0,0,0).rotation.z = Math.PI/2
  for (let i=0;i<8;i++) { const m = shape(roll,new TorusGeometry(.265,.026,6,20),0xd9bb7f,-.3+.085*i,0,0); m.rotation.y = Math.PI/2 }
  for (let i=0;i<4;i++) box(roll,oak,.52,0,0,.07,1.02,.07).rotation.x = i*Math.PI/4
  const load = group(root), spare = wheel(load,.5), line = rope(root,9,0xf0d79a,.035), loop = shape(root,new TorusGeometry(.13,.035,8,20),0xf0d79a,0,0,0)
  const hero = person(root,'hero',-1.12,.2), man = person(root,'fuller',.12,1.05-1.9), mate = porter(root,1.62,-.35)
  return acts(ctx,'chock',view,[
    { name:'saw',pin:()=>at(saw,V(0,.06,.34)),line:'The drum slips. Saw a wedge off that beam.',time:1.6,sound:['miss','miss'],
      say:['Sawyer','Hold the thick end. Mind your fingers.',2.2] },
    { name:'wedge',pin:()=>at(wedge,V(0,.05,.14)),line:'Push the wedge under the drum.',time:1.1,sound:'hit',
      say:['Porter','She’s holding. My arms thank you.',1.9] },
    { name:'rope',pin:()=>at(loop,V(0,0,.06)),line:'Slip the loop off the wheel.',time:.8,sound:'snap' },
    { name:'wheel',pin:()=>at(load,V(.1,0,.12)),line:'Catch it!',time:1,sound:'door' }
  ],{ who:'Sawyer',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3), d = part(n,4), cut = Math.min(1,Math.max(0,n)), slip = (1-b)*Math.sin(t*3)
      saw.position.set(-.16,mix(.86,.66,a),.72+.16*Math.sin(cut*Math.PI*8)*(cut<1?1:0)+.04*a)
      saw.visible = n<1.3
      wedge.position.set(mix(mix(.0,-.0,a),.55,b),mix(mix(.62,.72,a),.79,b)+.2*Math.sin(Math.PI*b),mix(.72,-.02,b))
      wedge.scale.setScalar(1.25)
      roll.rotation.x = .16*slip
      const y = mix(1.02+.05*slip,.56,d)
      load.position.set(mix(.42,-.32,d),mix(y-.02,.6,d),mix(.32,.75,d))
      load.position.y = mix(1.32-.42+.05*slip,.62,d)
      load.rotation.z = .06*Math.sin(t*2)*(1-d)-1.2*d
      line.visible = c<.95
      loop.visible = d<.5
      loop.position.set(load.position.x,load.position.y+mix(.52,1.0,c),load.position.z+.02)
      line.set([.45,1.28,-.12],[load.position.x,load.position.y+mix(.62,1.1,c),load.position.z],.04+.2*c)
      hero.g.position.set(mix(mix(-1.02,-.62,b),-.78,d),0,mix(.12,.35,b))
      hero.g.rotation.y = mix(1.0,1.5,Math.max(b,c))
      arm(hero,0,-1.0+.25*Math.sin(cut*Math.PI*8)*(cut<1?1:0)-.25*Math.max(Math.sin(Math.PI*b),c),-.35)
      arm(hero,2,-.9-.35*d,-.35,.1)
      man.g.position.set(-.45,0,-.62)
      man.g.rotation.y = .3
      arm(man,0,-1.1+.2*Math.sin(cut*Math.PI*8),-.3)
      arm(man,2,-.4,-.5)
      mate.g.rotation.y = -1.1
      arms(mate,mix(-1.5+.12*slip,-.5,b),-.3,.05)
      view.shot(.05,1.08,.1,2.7,3.2,V(-.25,1.35,5))
    },
    ending:()=>({ seconds:1.9,lines:[{ at:0,who:'Sawyer',text:'Off you go. Uphill, naturally.' }] })
  })
}

function steps(root) { for (let i=0;i<4;i++) box(root,i%2?0xd8caac:stone,.2,.09+.18*i,-2.0-.36*i,4,.18,.38) }
// Job 7. The last cart, three wheels' worth of baggage and two wheels.
export function axle(ctx,place) {
  const view = frame(ctx,place), { root } = view
  steps(root)
  const wagon = cart(root,{ right:false }), hub = group(root), spare = wheel(hub,.52), nail = group(root)
  wagon.rotation.y = -Math.PI/2
  const block = group(root,.28,0,-.05)
  for (let i=0;i<3;i++) box(block,i%2?oak:pale,0,.07+.13*i,-.32,.46-.06*i,.13,.36)
  shape(nail,new CylinderGeometry(.03,.02,.3,8),gold,0,0,0)
  shape(nail,new SphereGeometry(.055,10,8),gold,0,.16,0)
  const hero = person(root,'hero',-.95,.55), clerk = person(root,'scribe',1.35,-.75), mum = laundress(root,-1.1,-.95), kid = boy(root,-.55,-1.3)
  const axis = [.18,.57,.26]
  return acts(ctx,'axle',view,[
    { name:'lift',pin:()=>at(hub,V(.25,.3,.1)),line:'Up on its edge. Lift the wheel.',time:1,sound:'miss',
      say:['Laundress','You carried that up the whole hill?',2] },
    { name:'slide',pin:()=>at(hub,V(0,0,.14)),line:'Line it up. On to the axle.',time:1.1,sound:['door','hit'],
      say:['Clerk','It fits! Now knock the pin in.',1.9] },
    { name:'pin',pin:()=>at(nail,V(0,.14,.06)),line:'Knock the pin in.',time:.9,sound:['hit','snap'] }
  ],{ who:'Clerk',draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      // Its bare axle points at the lens.
      wagon.position.set(.28,mix(.02,0,c),-.38)
      wagon.rotation.x = 0
      hub.position.set(mix(mix(-.12,-.02,a),axis[0]+.0,b),mix(mix(.2,.72,a),axis[1],b),mix(mix(.95,.78,a),axis[2],b))
      hub.rotation.x = mix(mix(-1.25,-.1,a),0,b)
      hub.rotation.z = -.5*a-.4*b
      nail.position.set(mix(.62,axis[0]+.03,c),mix(1.42,axis[1]+.1,c)+.25*Math.sin(Math.PI*c),mix(.55,axis[2]+.17,c))
      nail.scale.setScalar(mix(1.9,1.2,c))
      nail.rotation.z = -.5*(1-c)
      hero.g.position.set(mix(-.92,-.74,b),0,mix(.62,.5,b))
      hero.g.rotation.y = 1.35
      hero.body.rotation.x = .3*(1-a)+.1
      arms(hero,mix(-.75,-1.05,a)-.3*Math.sin(Math.PI*c),-.35,.05)
      clerk.g.position.set(1.22,0,-.15)
      clerk.g.rotation.y = -1.0
      arm(clerk,0,mix(-1.3,-.4,c),-.3)
      mum.g.rotation.y = .5
      kid.g.position.set(-.62,0,-1.2)
      kid.g.rotation.y = .3
      arms(kid,-.5-.8*b,-.6,.1)
      view.shot(.05,1.12,.05,2.6,3.2,V(-.2,1.1,5))
    },
    ending:()=>({ seconds:2,lines:[{ at:0,who:'Clerk',text:'One place left. Beside the driver.' }] })
  })
}

// Mother and boy, or the chest with the orders for the watch.
export function seat(ctx,place) {
  const view = frame(ctx,place), { root } = view
  steps(root)
  const wagon = cart(root,{ load:false }), chest = group(root), perch = group(wagon.body,0,1.0,.42)
  box(perch,0x9f3a27,0,0,0,.98,.1,.44)
  wagon.rotation.y = -Math.PI/2-.35
  wagon.position.set(.95,0,-.62)
  box(chest,0x7b3f26,0,.16,0,.62,.32,.4)
  shape(chest,new CylinderGeometry(.2,.2,.62,14,1,false,0,Math.PI),0x8d4c2e,0,.32,0).rotation.set(0,0,Math.PI/2)
  for (const x of [-.2,.2]) box(chest,gold,x,.2,.0,.05,.36,.43)
  box(chest,gold,0,.28,.21,.11,.13,.03)
  const hero = person(root,'hero',-1.02,.45), clerk = person(root,'scribe',1.42,.1), mum = laundress(root,-.32,.35), kid = boy(root,.05,.75)
  let choice
  return acts(ctx,'seat',view,[
    { name:'step',pin:()=>at(perch,V(-.05,.08,.05)),line:'One seat left. Dust it off.',time:.8,sound:'tap',
      say:['Clerk','That chest has the orders for the watch.',2.4] },
    { name:'family',pin:()=>at(kid.g,V(0,1.15,.36)),line:'Mother and boy, or the chest?',time:1.6 },
    { name:'chest',pin:()=>at(chest,V(0,.3,.24)),line:'Mother and boy, or the chest?',time:1.6 }
  ],{ who:'Clerk',draw(n,t) {
      const k = part(n,2), family = choice==='family', box1 = choice==='chest', up = at(perch,V(0,.06,.02))
      const go = (g,x,y,z,to,on) => { const j = on?k:0; g.position.set(mix(x,to[0],j),mix(y,to[1],j)+.45*Math.sin(Math.PI*j),mix(z,to[2],j)) }
      go(mum.g,-.42,0,-.75,[up[0]-.12,up[1]-.62,up[2]],family)
      mum.g.rotation.y = mix(.4,-.1,family?k:0)
      if (family && k>.6) for (const i of [1,3]) { mum.limbs[i].rotation.x = -1.4; mum.joints[i].rotation.x = 1.3 }
      go(kid.g,-.3,0,.5,[up[0]+.12,up[1]-.18,up[2]+.24],family)
      kid.g.rotation.y = -.15+.1*Math.sin(t*2)
      arms(kid,mix(-.4,family?-2.3:-.4,k),-.4,.2)
      arms(mum,-.6,-.7,.05)
      go(chest,.82,.0,.78,[up[0],up[1]-.05,up[2]+.02],box1)
      chest.rotation.y = mix(-.35,-.1,box1?k:0)
      clerk.g.position.set(1.62,0,-.2)
      clerk.g.rotation.y = -.75
      arm(clerk,0,-1.1,-.35)
      arm(clerk,2,family?mix(-.4,-1.6,k):-.4,-.4)
      hero.g.position.set(-1.0,0,.1)
      hero.g.rotation.y = 1.3
      arm(hero,0,-.9-.5*Math.max(part(n,1)*(1-k),Math.sin(Math.PI*k)),-.3)
      arm(hero,2,-.6,-.4,.1)
      view.shot(.2,1.15,.05,3.1,3.4,V(-.3,1.5,5))
    },
    ending(k) {
      choice = k
      return { seconds:5,move:1.6,lines:k==='family' ? [{ at:0,who:'Laundress',text:'We’ll tell the market you’re coming.' },{ at:2.4,who:'Laundress',text:'Mind the washing!' }] :
        [{ at:0,who:'Laundress',text:'He can walk. He’s been telling me so for miles.' },{ at:2.6,who:'Clerk',text:'The watch will have this by noon.' }] }
    }
  })
}
