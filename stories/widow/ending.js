import { CylinderGeometry, SphereGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { couch, gold, mask, oak, red } from './cast.js'

// Used for the last shot and for every later visit to the stage.
export function dressing(root,choice) {
  const row = group(root)
  const calca = person(row,'eques:calca',0,.1)
  box(calca.g,red,0,1.05,.36,.16,.9,.05).rotation.z = -.5
  let tick
  if (choice==='rope') {
    // A painted sea on a wooden frame, hauled uphill for ever.
    const sea = group(row,.75,0,-.75)
    box(sea,oak,0,1.3,-.06,2.1,2.3,.06)
    box(sea,0x9fd0d8,0,1.75,0,2,1.3,.03)
    for (let i=0;i<4;i++) for (let k=0;k<6;k++) {
      const m = shape(sea,new SphereGeometry(.24,10,6),i%2?0x1f6f8f:0x2f8fae,-.83+k*.33+(i%2)*.12,.95-i*.23,.03+i*.03)
      m.scale.set(1,.62,.18)
    }
    const sail = box(sea,0xfff1d0,.3,1.62,.04,.4,.5,.03)
    box(sea,oak,.3,1.3,.05,.62,.12,.04)
    const lines = [-1,1].map(s=>box(row,0xe0bb7c,0,1.2,-.3+s*.05,.045,.045,1.2))
    calca.limbs[0].rotation.x = calca.limbs[2].rotation.x = -1.2
    tick = t => {
      const k = Math.sin(t*1.7)
      calca.g.position.x = -.05+.07*k
      calca.g.rotation.y = -1.15
      calca.body.rotation.x = .28+.07*k
      sea.position.x = 1.25+.05*k
      sea.rotation.z = -.05+.02*k
      sail.rotation.z = .07*Math.sin(t*2)
      for (const [i,l] of lines.entries()) { l.position.set(.25,1.18+i*.08,-.2); l.rotation.y = -1.1 }
    }
  } else {
    const bed = couch(row,1.15,-.35)
    bed.rotation.y = -.2
    const face = mask(row,'pale')
    face.position.set(-1.1,2.05,-.6)
    box(row,oak,-1.1,.95,-.65,.07,1.9,.07)
    // A garland, and roses at his feet from a full house.
    const crown = group(calca.g)
    for (let i=0;i<9;i++) shape(crown,new SphereGeometry(.06,8,6),i%2?0x4f7a3a:red,.44*Math.sin(i*.7),2.2,.44*Math.cos(i*.7))
    row.updateWorldMatrix(true,true)
    calca.head.attach(crown)
    for (let i=0;i<8;i++) shape(row,new SphereGeometry(.055,8,6),i%3?red:gold,Math.sin(i*2.4)*(.5+i*.07),.05,.55+.3*Math.cos(i*2.4))
    const front = Array.from({length:4},(_,i)=>{
      const p = group(row,-1.2+i*.8,-.62,1.75)
      shape(p,new SphereGeometry(.2,10,8),[0x3a241c,0x6a4128,0x999286,0x2a1a18][i],0,.55,0)
      shape(p,new CylinderGeometry(.19,.27,.5,10),[0xb1976d,0x567868,0xf1b946,0x792d77][i],0,.15,0)
      p.hands = [-1,1].map(s=>shape(p,new SphereGeometry(.055,8,6),0xc98259,s*.2,.72,-.1))
      return p
    })
    tick = t => {
      const bow = Math.max(0,Math.sin(t*1.5))
      calca.body.rotation.x = .7*bow
      calca.head.rotation.x = .35*bow
      calca.limbs[0].rotation.set(-.3,0,1.1*(1-bow)); calca.limbs[2].rotation.set(-.3,0,-1.1*(1-bow))
      front.forEach((p,i)=>p.hands.forEach((h,j)=>{ h.position.x = (j*2-1)*(.05+.12*Math.abs(Math.sin(t*7+i))) }))
    }
  }
  tick(0)
  return { row,calca,tick }
}
export function closing(view,hero,choice) {
  const set = {}
  const words = choice==='rope' ? [['Calca','Uphill? The sea?'],['Actress','Mind the waves.'],['Actor','And don’t wake me.']] :
    [['Calca','Sold! To the lady in the fourteenth row!'],['Lucius','They like him.'],['Actress','They think he’s acting.']]
  return { seconds:6.6,lines:words.map(([who,text],i)=>({ who,text,at:i*2.2 })),run(s) {
    if (!set.row) {
      for (const child of view.root.children) if (child!==hero.g) child.visible = false
      Object.assign(set,dressing(view.root,choice))
    }
    hero.g.position.set(-1.15,0,1.6)
    hero.g.rotation.y = 2.7
    hero.limbs[0].rotation.x = hero.limbs[2].rotation.x = -1.1-.15*Math.sin(s*14)
    set.tick(s)
    view.shot(.35,1.15,.1,4.3,4.2,V(0,2.9,5.6))
  } }
}
