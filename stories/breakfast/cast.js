import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'
import { streetOn } from '../../src/people/folk.js'

export const red = 0xb3312b, gold = 0xf2b84b, oak = 0x74452a, linen = 0xf6e3b4, wine = 0x7a2333, teal = 0x2f7f86
export const clay = 0xb5653a, dark = 0x2a1c22, skin = 0xc98259

const models = { rex:'rex',phyllis:'nia:phyllis',varus:'veteran:varus',calca:'eques:calca',nepos:'arena:nepos',vinnius:'gaius:vinnius',eros:'knot:eros',
  pamphilus:'fuller:pamphilus',spurius:'titus:spurius',hilarus:'hilarus',vettia:'livia:vettia',bithus:'porter:bithus',mate:'runner:mate',second:'hilarus:second',sextus:'murrius:sextus',cook:'fuller:cook' }
export const names = { rex:'Rex',phyllis:'Phyllis',varus:'Varus',calca:'Calca',nepos:'Nepos',vinnius:'Vinnius',eros:'Eros',
  pamphilus:'Pamphilus',spurius:'Spurius',hilarus:'Hilarus',vettia:'Vettia',bithus:'Bithus',mate:'Bearer',second:'Second bearer',sextus:'Sextus',cook:'Cook' }

// Large eyes that move before the head does. They are what this story is read from.
export function eyes(rig) {
  const g = group(rig.head,0,.33,streetOn() ? .3 : .335), balls = []
  if (streetOn()) g.scale.setScalar(.88) // (narrower faces)
  for (const s of [-1,1]) {
    const white = shape(g,new SphereGeometry(.088,12,10),0xfffbf0,s*.15,0,0)
    white.scale.set(1,1.18,.42)
    const pupil = shape(g,new SphereGeometry(.05,10,8),dark,s*.15,0,.03)
    pupil.scale.set(1,1.25,.42)
    balls.push([pupil,s])
  }
  // x: -1 to 1 is his right to his left, y: up is positive. Both ends show a lot of white.
  rig.look = (x,y=0)=>{ for (const [p,s] of balls) p.position.set(s*.15+x*.047,y*.045,.032-.012*Math.abs(x)) }
  rig.look(0)
  return rig
}
export function guest(parent,id,x=0,z=0) {
  const rig = eyes(person(parent,models[id],x,z))
  rig.g.name = names[id]
  if (id==='phyllis') {
    rig.pot = pot(rig.g)
    rig.pot.position.set(0,1.02,.46)
  }
  if (id==='varus') {
    const stick = group(rig.joints[0],0,-.34,.05)
    shape(stick,new CylinderGeometry(.03,.035,1.15,8),oak,0,-.12,0)
    rig.stick = stick
  }
  if (id==='calca') box(rig.g,red,0,1.05,.36,.16,.9,.05).rotation.z = -.5
  // The men who carry litters wear a thick pad on the shoulder.
  if (['bithus','mate','second'].includes(id)) for (const s of [-1,1]) {
    const pad = shape(rig.g,new SphereGeometry(.15,10,7),0xb3312b,s*.36,1.42,0)
    pad.scale.set(1.1,.5,1.25)
  }
  if (id==='nepos' || id==='eros') {
    rig.roll = scroll(rig.g)
    rig.roll.position.set(.12,1.12,.47)
  }
  if (id==='vinnius') {
    rig.stack = bills(rig.g,6)
    rig.stack.position.set(0,.98,.5)
  }
  if (id==='pamphilus' || id==='spurius') {
    // One invitation, torn down the middle.
    rig.half = group(rig.g,id==='spurius'?-.2:.2,1.12,.48)
    box(rig.half,linen,0,0,0,.24,.34,.02)
    for (let i=0;i<3;i++) box(rig.half,0x6f5038,0,.09-i*.08,.012,.16,.02,.004)
    box(rig.half,red,id==='spurius'?-.08:.08,-.1,.014,.07,.08,.02)
  }
  return rig
}
export function pot(parent) {
  const g = group(parent)
  g.name = 'pot'
  shape(g,new SphereGeometry(.24,14,10),clay,0,.05,0).scale.y = .8
  shape(g,new TorusGeometry(.17,.035,8,20),0x8a4526,0,.22,0).rotation.x = Math.PI/2
  shape(g,new CylinderGeometry(.155,.155,.02,16),0xe5b45a,0,.215,0)
  for (const s of [-1,1]) shape(g,new TorusGeometry(.07,.022,6,14),0x8a4526,s*.25,.08,0)
  return g
}
// Puffs that rise and grow. lift(t) moves them, still pictures keep a plume.
export function steam(parent,n=7,high=1.1,wide=.16) {
  const g = group(parent)
  g.name = 'steam'
  const puffs = Array.from({ length:n },(_,i)=>{
    const m = shape(g,new SphereGeometry(1,9,7),0xffffff,0,0,0)
    Object.assign(m.material,{ transparent:true,depthWrite:false,opacity:.5 })
    m.material.emissive.setHex(0x8a8a84)
    m.raycast = ()=>{}
    m.seed = i*2.4
    return m
  })
  g.lift = t=>puffs.forEach((m,i)=>{
    const u = ((t*.32+i/n)%1+1)%1
    m.position.set(Math.sin(m.seed+t*.7)*wide*(.4+u),u*high,Math.cos(m.seed)*wide*.7)
    m.scale.setScalar(wide*(.45+.85*u))
    m.material.opacity = .55*Math.sin(Math.PI*Math.min(1,u*1.15+.08))
  })
  g.lift(0)
  return g
}
export function scroll(parent,size=1) {
  const g = group(parent)
  shape(g,new CylinderGeometry(.055,.055,.4,12),linen,0,0,0).rotation.z = 1.2
  shape(g,new TorusGeometry(.058,.014,6,16),red,0,0,0).rotation.set(0,Math.PI/2-.37,0)
  g.scale.setScalar(size)
  return g
}
export function bills(parent,n) {
  const g = group(parent)
  g.sheets = Array.from({ length:n },(_,i)=>{
    const s = group(g,.02*Math.sin(i*2),.08+i*.115,0)
    box(s,i%2?0xe9d09a:linen,0,0,0,.56,.1,.38)
    box(s,red,.14*(i%2?1:-1),0,.195,.07,.07,.01)
    s.rotation.y = .12*Math.sin(i*1.7)
    return s
  })
  return g
}
export function paper(parent,w=.6,h=.42,lines=4) {
  const g = group(parent)
  box(g,linen,0,0,0,w,h,.018)
  for (let i=0;i<lines;i++) box(g,0x6f5038,-.02*(i%3),h*.32-i*h*.62/Math.max(1,lines-1),.012,w*(.74-.07*(i%2)),.018,.004)
  return g
}
export function bowl(parent,fill=0xd8a24a) {
  const g = group(parent)
  shape(g,new CylinderGeometry(.15,.08,.11,16),clay,0,0,0)
  g.meal = shape(g,new CylinderGeometry(.13,.12,.03,16),fill,0,.05,0)
  return g
}
export function loaf(parent) {
  const g = group(parent)
  shape(g,new SphereGeometry(.17,14,8),0xc98a3c,0,.05,0).scale.y = .5
  for (let i=0;i<4;i++) { const m = box(g,0x8d5a22,0,.125,0,.28,.016,.022); m.rotation.y = i*Math.PI/4 }
  return g
}
export function cushion(parent,colour=0x8c2f6b) {
  const g = group(parent)
  g.name = 'cushion'
  const m = shape(g,new SphereGeometry(.27,14,8),colour,0,0,0)
  m.scale.set(1.15,.42,.95)
  for (const x of [-1,1]) for (const z of [-1,1]) shape(g,new SphereGeometry(.045,8,6),gold,x*.25,0,z*.2)
  return g
}
export function table(parent,w=2.6,d=.95,h=.86) {
  const g = group(parent)
  box(g,0x8a5a36,0,h,0,w,.09,d)
  for (const z of [-.28,0,.28]) box(g,0x6f4527,0,h+.047,z*d,w,.004,.02)
  for (const x of [-w/2+.25,w/2-.25]) for (const s of [-1,1]) box(g,oak,x,h/2,s*d*.3,.09,h,.09).rotation.x = s*.16
  return g
}
export function bench(parent,w=1.9) {
  const g = group(parent)
  g.name = 'bench'
  box(g,0x9a6a3e,0,.44,0,w,.09,.36)
  for (const x of [-w/2+.2,w/2-.2]) box(g,oak,x,.21,0,.1,.42,.3)
  return g
}
// The red litter: a box with curtains between two long poles.
export function litter(parent,colour=0xa92f2b) {
  const g = group(parent)
  g.name = 'litter'
  box(g,oak,0,.62,0,1.02,.12,1.7)
  box(g,0xd9b36c,0,.72,0,.94,.1,1.6)
  for (const x of [-.47,.47]) for (const z of [-.78,.78]) shape(g,new CylinderGeometry(.03,.03,1.1,8),gold,x,1.25,z)
  box(g,colour,0,1.83,0,1.12,.1,1.78)
  box(g,gold,0,1.77,0,1.14,.04,1.8)
  for (const x of [-.5,.5]) for (let i=0;i<5;i++) box(g,i%2?0x8e2522:colour,x,1.27,-.66+i*.33,.04,.98,.3)
  g.poles = [-.42,.42].map(x=>{ const m = shape(g,new CylinderGeometry(.045,.045,3.9,10),0x8a5a30,x,.6,0); m.rotation.x = Math.PI/2; return m })
  return g
}
export function curtain(parent,w=2.3,h=2.75,n=9,colour=0x9c2c35) {
  const g = group(parent)
  g.name = 'curtain'
  shape(g,new CylinderGeometry(.035,.035,w+.3,8),gold,0,h,0).rotation.z = Math.PI/2
  const folds = Array.from({ length:n },(_,i)=>box(g,i%2?0x7e2029:colour,0,h/2+.07,0,w/n*1.12,h-.14,.07))
  // 0 gathered at his left, 1 drawn right across.
  g.draw = (k,lift=0)=>folds.forEach((m,i)=>{
    const x0 = -w/2+.05+i*.045, x1 = -w/2+w*(i+.5)/n
    m.position.set(x0+(x1-x0)*k,h/2+.07+lift*.12,(i%2?.035:-.035)*(1.6-k))
    m.scale.x = .42+.58*k
    m.scale.y = 1-lift*.09
  })
  g.draw(1)
  return g
}
export function arms(rig,upper=-1,lower=-.6,out=0) {
  for (const i of [0,2]) { rig.limbs[i].rotation.set(upper,0,(i?-1:1)*out); rig.joints[i].rotation.x = lower }
}
export const handAt = (rig,arm=0,y=-.36)=>at(rig.joints[arm],V(0,y,.04))
// Any point of a moving thing, in the local metres of its stage.
export function at(object,point=V(0,0,0)) {
  let root = object
  while (root.parent && !root.userData.stage) root = root.parent
  root.updateWorldMatrix(true,true)
  const p = root.worldToLocal(object.localToWorld(point.clone()))
  return [p.x,p.y,p.z]
}
// Sitting on a bench or a couch edge, seat about .5 m high.
export function sit(rig,y=.02) {
  rig.g.position.y = y
  for (const i of [1,3]) { rig.limbs[i].rotation.x = -1.45; rig.joints[i].rotation.x = 1.4 }
}
