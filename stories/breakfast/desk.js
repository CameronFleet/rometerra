import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { acts, frame, mix, part } from './set.js'
import { arms, at, bowl, guest, handAt, linen, oak, red } from './cast.js'

export const top = .92
const ink = 0x33241c, father = 0x7a2a18
export function desk(root,wide=2) {
  const g = group(root)
  box(g,0x8a5532,0,top-.05,0,wide,.1,1)
  box(g,0x6d3f27,0,top-.16,.46,wide-.1,.14,.05)
  for (const x of [-1,1]) for (const z of [-.38,.38]) box(g,oak,x*(wide/2-.1),(top-.1)/2,z,.1,top-.1,.1)
  return g
}
// One written line. show(k) writes it from left to right.
export function line(parent,w=.7,colour=ink,seed=0) {
  const g = group(parent), n = Math.round(w*22)
  const marks = Array.from({ length:n },(_,i)=>{
    const tall = (i*7+seed)%5===0, m = box(g,colour,-w/2+w*(i+.5)/n,tall?.012:0,0,.014,tall?.075:.042,.006)
    m.rotation.z = (i+seed)%3===1 ? .45 : 0
    return m
  })
  g.show = k=>marks.forEach((m,i)=>{ m.visible = i<k*n })
  return g
}
// The rent bond: a stiff sheet with its last strip folded up and glued.
export function bond(parent) {
  const g = group(parent)
  box(g,0xe7cf98,0,.12,0,.96,.56,.022)
  for (let i=0;i<4;i++) line(g,.76,ink,i*3).position.set(0,.31-i*.1,.016)
  g.flap = group(g,0,-.16,.012)
  box(g.flap,0xdcbf80,0,-.12,0,.96,.24,.02)
  g.line = line(g.flap,.7,father,2)
  g.line.position.set(0,-.1,.016)
  // His father's capital: one long downstroke with a thumb print beside it.
  g.stroke = group(g.flap,-.39,-.1,.018)
  box(g.stroke,father,0,0,0,.026,.2,.008).rotation.z = -.12
  box(g.stroke,father,.03,.085,0,.09,.022,.008)
  g.thumb = shape(g.flap,new SphereGeometry(.045,10,8),0xb98a48,.4,-.15,.012)
  g.thumb.scale.set(1,1.35,.12)
  g.fold = k=>{ g.flap.rotation.x = mix(-2.95,0,k) }
  g.fold(0)
  return g
}
function office(ctx,place) {
  const view = frame(ctx,place,{ clear:3.4 }), { root } = view
  desk(root)
  const hero = person(root,'hero',-.86,.82), eros = guest(root,'eros',.1,-1.0), hilarus = guest(root,'hilarus',1.02,.05)
  eros.roll.visible = false
  shape(root,new CylinderGeometry(.075,.06,.13,12),0x2f2a30,.8,top+.07,.36)
  for (let i=0;i<3;i++) shape(root,new CylinderGeometry(.05,.05,.5,10),i%2?linen:0xe0c48c,-.78+.05*i,top+.05+.07*(i>1),-.28).rotation.x = 1.3
  return { view,root,hero,eros,hilarus }
}

export function fold(ctx,place) {
  const { view,root,hero,eros,hilarus } = office(ctx,place)
  const sheet = bond(root), tie = group(sheet,0,.12,.03), bow = []
  box(tie,red,0,0,0,.05,.58,.02)
  box(tie,red,0,0,.004,.98,.05,.02)
  for (const s of [-1,1]) { const m = shape(tie,new TorusGeometry(.075,.018,6,14),red,s*.08,.02,.02); bow.push(m) }
  return acts(ctx,'fold',view,[
    { name:'tie',pin:()=>at(tie,V(0,.02,.06)),line:'Pull the red tape off the bond.',time:.8,sound:'miss',
      say:['Eros','I copied every word I could see.'] },
    { name:'edge',pin:()=>at(sheet.flap,V(.12,-.2,.05)),line:'The bottom edge is loose. Lift it.',time:1.1,sound:'miss',
      say:['Eros','Look where the glue stops.'] },
    { name:'stroke',pin:()=>at(sheet.stroke,V(0,0,.03)),line:'There’s a line under there. Put a finger on it.',time:.9 }
  ],{ who:'Eros',opening:['Eros','It ends a thumb short. See what you make of it.'],
    draw(n,t) {
      const a = part(n,1), b = part(n,2), c = part(n,3)
      hero.g.rotation.y = 2.3
      arms(hero,-.85-.2*Math.sin(Math.PI*(n%1)),-.35)
      eros.g.rotation.y = .05
      arms(eros,-.8,-.85)
      eros.look(0,-.7)
      eros.head.rotation.x = .18
      hilarus.g.rotation.y = -1.25
      arms(hilarus,-.3,-.7)
      hilarus.look(-.5,-.3)
      sheet.position.set(.14,top+.42,.12)
      sheet.rotation.set(-.55+.1*b,0,.03*Math.sin(Math.PI*a))
      sheet.fold(b)
      tie.position.set(.75*a,.12-.62*a*a,.03+.1*Math.sin(Math.PI*a))
      tie.rotation.z = -1.1*a
      bow.forEach((m,i)=>m.scale.set(mix(1,.35,a),1,1))
      sheet.thumb.material.emissive.setHex(0xd08020).multiplyScalar(.7*c)
      sheet.thumb.scale.set(1+.35*c,1.35+.4*c,.12)
      sheet.stroke.scale.setScalar(1+.3*Math.sin(Math.PI*c))
      view.shot(.0,1.5,.1,2.15,2.9,V(-.05,1.5,3.7))
    },
    ending:()=>({ seconds:4.4,move:.9,lines:[{ at:.2,who:'Lucius',text:'That’s my father’s hand. “A meal for every bearer.”' },
      { at:2.5,who:'Hilarus',text:'They’ve had nothing for six mornings.' }] })
  })
}

export function copy(ctx,place) {
  const { view,root,hero,eros,hilarus } = office(ctx,place)
  const sheet = group(root), lines = []
  box(sheet,0xf6e8c4,0,0,0,1,.72,.022)
  for (let i=0;i<4;i++) line(sheet,.78,ink,i*3).position.set(0,.24-i*.105,.016)
  const last = line(sheet,.78,0x1f4d5e,2)
  last.position.set(0,-.24,.016)
  const pen = group(root)
  shape(pen,new CylinderGeometry(.034,.022,.62,8),0xf2dda0,0,.31,0)
  shape(pen,new CylinderGeometry(.016,.002,.07,8),0x2d2019,0,-.03,0)
  // The doorman's cord with its bronze tag.
  const cord = group(root), loop = shape(cord,new TorusGeometry(.27,.028,8,26),0x9c2c35,0,0,0)
  loop.scale.y = 1.25
  const tag = box(cord,0xd99a3a,0,-.43,.02,.2,.2,.03), dish = bowl(root,0xefe2c0)
  dish.meal.visible = false
  box(cord,0x7a4a1c,0,-.43,.04,.09,.09,.01)
  return acts(ctx,'copy',view,[
    { name:'pen',pin:()=>at(pen,V(0,.3,.03)),line:'The copy leaves that line out. Take the pen and write it in.',time:.8 },
    { name:'line',pin:()=>at(sheet,V(-.36,-.24,.06)),line:'Write it here, under the last line.',time:2,sound:'miss',
      say:['Eros','Smaller. It’s a promise, not a shop sign.',2] },
    { name:'cord',pin:()=>at(tag,V(0,0,.05)),line:'You can be my other pair of hands. Put this on.',time:1 }
  ],{ who:'Hilarus',opening:['Hilarus','I’m lent to Clodia’s door this morning. So are you.'],
    draw(n,t) {
      const a = part(n,1), b = Math.max(0,Math.min(1,n-1)), c = part(n,3)
      hero.g.rotation.y = mix(2.3,1.75,c)
      arms(hero,-.85,-.35)
      eros.g.rotation.y = .05
      arms(eros,-.7,-.9)
      eros.look(0,-.6)
      eros.head.rotation.x = .16
      hilarus.g.rotation.y = -1.25
      hilarus.look(-.6,0)
      sheet.position.set(.14,top+.42,.12)
      sheet.rotation.set(-.5,0,0)
      last.show(b)
      const q = at(sheet,V(mix(-.38,.39,b),-.24+.012*Math.sin(b*70),.02)), ready = at(sheet,V(-.4,-.2,.12)), rest = [-.02,top+.04,.47]
      pen.position.set(...rest.map((v,i)=>mix(v,b>0 ? q[i] : ready[i],a)))
      if (b>=1) pen.position.set(.5,top+.05,.42)
      pen.position.y += .3*Math.sin(Math.PI*a)*(b>0?0:1)
      pen.rotation.set(-.1,0,b>=1 ? -1.4 : mix(-1.45,-.55,a))
      // From his hand over Lucius's head.
      hilarus.limbs[2].rotation.set(-1.45*(1-c)-.3,0,0)
      hilarus.joints[2].rotation.x = -.35
      hilarus.limbs[0].rotation.set(mix(-.3,-1.3,c),0,0)
      hilarus.joints[0].rotation.x = -.5
      const h = handAt(hilarus,2), neck = at(hero.g,V(0,1.16,.13)), up = Math.sin(Math.PI*c)*.95
      cord.position.set(...h.map((v,i)=>mix(v+[-.02,-.28,.12][i],neck[i],c)))
      cord.position.y += up
      cord.rotation.set(mix(0,-.3,c),mix(-.35,hero.g.rotation.y,c),0)
      const d = handAt(hilarus,0)
      dish.position.set(d[0]-.05,d[1]+.06,d[2]+.1)
      dish.rotation.x = .75*c
      dish.visible = c>.25
      view.shot(.06,1.5,.1,2.3,2.9,V(-.05,1.5,3.7))
    },
    ending:()=>({ seconds:3,move:1.1,lines:[{ at:.5,who:'Hilarus',text:'I’ve put this bowl out six mornings running. Still clean.' }] })
  })
}
