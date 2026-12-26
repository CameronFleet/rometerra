import { CylinderGeometry } from 'three'
import { group, box, person, shape, V, hold, viewport } from '../parts/props.js'
import { tunic } from './linen.js'

export function dressing(root,choice) {
  const row=group(root)
  const syrus=person(row,'fuller:syrus',.76,-.03)
  box(row,0x7a4321,0,1.97,-.79,2.72,.1,.14)
  const shirts=[]
  for (const x of [-.92,0,.92]) {
    box(row,0xf6c364,x,1.95,-.65,.09,.09,.28)
    if (choice==='warn') {
      const m=group(row,x,1.5,-.55)
      tunic(m,0xffedc2)
      m.scale.setScalar(1.28)
      shirts.push(m)
    }
  }
  if (choice==='sell') {
    const barrel=group(syrus.g,0,.73,0)
    shape(barrel,new CylinderGeometry(.47,.47,1.28,14),0x995127,0,0,0)
    for (const y of [-.51,0,.51]) shape(barrel,new CylinderGeometry(.49,.49,.072,14),0x413435,0,y,0)
  }
  return {row,syrus,shirts}
}

export function opening(view,choice) {
  const warn=choice==='warn'
  const {syrus,shirts}=dressing(view.root,choice)
  const words=warn ? [
    ['Syrus','One for today. One for tomorrow.'],
    ['Pylades','Shall I keep the spare?'],
    ['Syrus','I’d sooner give it to the oysters.']
  ] : [
    ['Pylades','You can’t bring that in here.'],
    ['Syrus','It’s my changing room.'],
    ['Pylades','That’ll be two pegs.']
  ]
  return {seconds:6,lines:words.map(([who,text],i)=>({who,text,at:i*2})),run(ctx,t){
    const u=ctx.still?1:Math.min(t/2,1)
    for (const child of view.root.children) if (child!==syrus.g.parent && child!==view.hero.g) child.visible=false
    view.hero.g.position.set(-.78,0,.37)
    view.hero.g.rotation.y=1.18
    for (const j of [0,2]) view.hero.limbs[j].rotation.x=-.74
    syrus.g.position.z=warn?.36:1.26-.84*u
    syrus.g.rotation.y=-.43
    syrus.limbs[0].rotation.x=-1.82+u
    if (warn) {
      shirts[2].position.set(.92-.47*u,1.5-.61*u,-.55+1.34*u)
      shirts[2].rotation.z=u*.31
    }
    const [w,h]=viewport()
    hold(ctx,view.lens,view.root.localToWorld(V(0,2.46,5.9)),view.root.localToWorld(V(0,1.1,0)),
      360/Math.PI*Math.atan(Math.max(4.1,3.64*h/w)/12))
  }}
}
