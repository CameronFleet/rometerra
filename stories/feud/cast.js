import { CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'

export const red = 0xb8301f, indigo = 0x39459a, oak = 0x74452a, pale = 0xb98a55, linen = 0xf6e3b4, iron = 0x4b4a50, gold = 0xf2b84b, stone = 0xcdbfa2
const turn = Math.PI/2

// The same people in every scene. Three houses, two colours, one paymaster.
export const redMan = (p,x,z) => person(p,'clodian',x,z)
export const blueMan = (p,x,z) => person(p,'milonian',x,z)
export const flavia = (p,x,z) => person(p,'flavia',x,z)
export const porter = (p,x,z) => person(p,'porter:salt',x,z)
export const laundress = (p,x,z) => person(p,'nia:laundress',x,z)
export const boy = (p,x,z) => { const b = person(p,'runner:boy',x,z); b.g.scale.setScalar(.74); b.g.name = 'boy'; return b }
export const wright = (p,x,z) => person(p,'murrius:wright',x,z)
export const fishwife = (p,x,z) => person(p,'vendor:fishwife',x,z)

export function arms(rig,upper=-1,lower=-.6,out=0) {
  for (const i of [0,2]) { rig.limbs[i].rotation.set(upper,0,(i?-1:1)*out); rig.joints[i].rotation.x = lower }
}
export const arm = (rig,i,upper,lower=-.4,out=0) => { rig.limbs[i].rotation.set(upper,0,out); rig.joints[i].rotation.x = lower }
// Any point of a moving thing, in the local metres of its stage.
export function at(object,point=V(0,0,0)) {
  let root = object
  while (root.parent && !root.userData.stage) root = root.parent
  root.updateWorldMatrix(true,true)
  const p = root.worldToLocal(object.localToWorld(point.clone()))
  return [p.x,p.y,p.z]
}
export const handAt = (rig,i=0,y=-.36) => at(rig.joints[i],V(0,y,.04))

// The wheelwright's mark: a wheel with a bite out of it.
export function mark(parent,size=1,colour=0x4a2c1c) {
  const g = group(parent)
  shape(g,new TorusGeometry(.1,.018,6,22,5.2),colour,0,0,0).rotation.z = .55
  for (let i=0;i<3;i++) box(g,colour,0,0,0,.19,.018,.012).rotation.z = i*Math.PI/3
  g.scale.setScalar(size)
  return g
}
export function paper(parent,w=.6,h=.42,lines=4,colour=linen) {
  const g = group(parent)
  box(g,colour,0,0,0,w,h,.018)
  for (let i=0;i<lines;i++) box(g,0x6f5038,-.02*(i%3),h*.32-i*h*.62/Math.max(1,lines-1),.012,w*(.74-.07*(i%2)),.018,.004)
  return g
}
export function receipt(parent,colour) {
  const g = paper(parent,.42,.56,0)
  box(g,colour,0,.215,.012,.42,.12,.012)
  for (let i=0;i<2;i++) box(g,0x6f5038,0,.1-.06*i,.012,.28,.018,.004)
  g.mark = mark(g,1.15,colour)
  g.mark.position.set(0,-.12,.018)
  return g
}
// A sandal seen from below: red or indigo straps, one nail short.
export function sandal(parent,colour) {
  const g = group(parent)
  const sole = shape(g,new CylinderGeometry(.13,.13,.05,20),0xc08a50,0,0,.13), heel = shape(g,new CylinderGeometry(.1,.1,.05,18),0xc08a50,0,0,-.18)
  sole.scale.z = 1.25
  heel.scale.z = 1.15
  box(g,0xc08a50,0,0,-.03,.17,.05,.24)
  for (const z of [.2,.02,-.14]) box(g,colour,0,-.045,z,.27,.06,.055)
  const nails = [[-.07,.23],[.07,.23],[-.09,.12],[.09,.12],[0,.17],[-.05,-.02],[.05,-.02],[-.05,-.15],[.05,-.15],[0,-.24]]
  for (const [i,[x,z]] of nails.entries()) if (i!==8) shape(g,new SphereGeometry(.018,8,6),iron,x,.03,z)
  g.hole = shape(g,new CylinderGeometry(.026,.026,.012,12),0x2a1812,.05,.024,-.15)
  return g
}
export function wheel(parent,r=.52,{ cracked=false } = {}) {
  const g = group(parent), rim = shape(g,new TorusGeometry(r,.055,8,28,cracked?6.05:Math.PI*2),oak,0,0,0)
  if (cracked) rim.rotation.z = 1.7
  shape(g,new TorusGeometry(r+.045,.018,6,28),iron,0,0,0)
  shape(g,new CylinderGeometry(.1,.1,.17,12),0x57311f,0,0,0).rotation.x = turn
  for (let i=0;i<4;i++) box(g,pale,0,0,0,2*r,.055,.05).rotation.z = i*Math.PI/4
  g.radius = r
  return g
}
// The laundress's cart. It points along +z, its wheels stand at x ±.66.
export function cart(parent,{ load=true,right=true } = {}) {
  const g = group(parent), body = group(g)
  g.name = 'cart'
  box(body,pale,0,.72,-.05,1.02,.1,1.5)
  for (const s of [-1,1]) {
    box(body,oak,s*.5,.9,-.05,.06,.3,1.5)
    box(body,oak,s*.4,.76,1.25,.06,.06,1.25)
  }
  box(body,oak,0,.9,-.78,1.02,.3,.06)
  box(body,oak,0,.9,.68,1.02,.22,.06)
  g.bar = box(body,0x9c6a3c,0,.8,1.84,.92,.07,.07)
  shape(body,new CylinderGeometry(.045,.045,1.42,10),iron,0,.52,-.1).rotation.z = turn
  g.wheels = [-1,1].filter(s=>s<0 || right).map(s=>{ const h = group(g,s*.66,.57,-.1), w = wheel(h); h.rotation.y = turn; return w })
  g.body = body
  if (load) {
    g.wash = group(body,0,.86,-.08)
    const cloths = [0xf7efdc,0xd86a4b,0x5d8fa8,0xf1c35e,0xf7efdc,0x86a36a]
    for (let i=0;i<9;i++) { const m = shape(g.wash,new SphereGeometry(.25,9,7),cloths[i%6],(i%3-1)*.3,.08+.1*((i*5)%3),(Math.floor(i/3)-1)*.42); m.scale.set(1.05,.62,1); m.rotation.y = i }
    for (const s of [-1,1]) box(g.wash,cloths[s+1],s*.52,-.02,.2*s,.03,.34,.46)
  }
  g.roll = metres => { for (const w of g.wheels) w.rotation.z -= metres/.57 }
  return g
}
// One board, two faces.
export function sign(parent,size=1) {
  const g = group(parent)
  box(g,oak,0,0,0,.86,.6,.05)
  for (const [s,c] of [[1,red],[-1,indigo]]) {
    box(g,c,0,0,s*.03,.8,.54,.012)
    const m = mark(g,1.7,0xffe3a8)
    m.position.set(0,.03,s*.045)
    if (s<0) m.rotation.y = Math.PI
    for (const x of [-.3,.3]) shape(g,new CylinderGeometry(.045,.045,.012,14),gold,x,.03,s*.042).rotation.x = turn
  }
  g.scale.setScalar(size)
  return g
}
export function stall(parent,x,z,colour=red,yaw=0) {
  const g = group(parent,x,0,z)
  g.rotation.y = yaw
  box(g,0x8b5a34,0,.42,0,1.5,.84,.6)
  box(g,pale,0,.87,0,1.62,.07,.72)
  for (const u of [-.75,.75]) box(g,oak,u,1.1,-.3,.07,2.2,.07)
  for (let i=0;i<6;i++) box(g,i%2?linen:colour,-.7+.28*i,2.16,.05,.28,.05,1.05).rotation.x = .28
  return g
}
export function basket(parent,fill=0xd98236) {
  const g = group(parent)
  shape(g,new CylinderGeometry(.19,.14,.2,12),0xc99a55,0,0,0)
  for (let i=0;i<5;i++) shape(g,new SphereGeometry(.07,8,6),fill,.09*Math.cos(i*1.26),.11,.09*Math.sin(i*1.26))
  return g
}
export function rope(parent,n=9,colour=0xd9bb7f,thick=.022) {
  const g = group(parent), bits = Array.from({ length:n },()=>shape(g,new CylinderGeometry(thick,thick,1,6),colour,0,0,0)), up = V(0,1,0)
  g.set = (a,b,slack=.25) => {
    const p = u => V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-slack*Math.sin(Math.PI*u),a[2]+(b[2]-a[2])*u)
    bits.forEach((m,i)=>{
      const from = p(i/n), to = p((i+1)/n), d = to.clone().sub(from)
      m.position.copy(from).add(to).multiplyScalar(.5)
      m.scale.y = d.length()+.01
      m.quaternion.setFromUnitVectors(up,d.normalize())
    })
  }
  return g
}
// A noise that can be seen: up to three arcs that spring from the axle.
export function noise(parent) {
  const g = group(parent), arcs = [0,1,2].flatMap(i=>[-1,1].map(s=>{
    const m = shape(g,new TorusGeometry(.24+.17*i,.032+.008*i,6,16,1.5),0xffe08a,0,0,0)
    m.rotation.z = s>0 ? -.75 : Math.PI-.75
    m.material.emissive.setHex(0xffb52e)
    m.material.depthTest = false
    m.renderOrder = 6
    m.raycast = ()=>{}
    return { m,i }
  }))
  g.set = (k,t) => arcs.forEach(({ m,i })=>{
    m.visible = k>.08+.29*i
    m.scale.setScalar(1+.07*Math.sin(t*22+i*2)*k)
    const c = k>.68 ? 0xff3b1c : k>.4 ? 0xff8a1f : 0xffc94d
    m.material.color.setHex(c)
    m.material.emissive.setHex(c)
  })
  return g
}
// The Toll Cart: broad, shielded in front, the wheelwright's own sign on its nose.
export function tollCart(parent) {
  const g = group(parent)
  box(g,0x6d3f26,0,.72,0,1.75,.16,1.25)
  for (const s of [-1,1]) { const w = group(g,s*.98,.6,-.1); w.rotation.y = Math.PI/2; g[s<0?'left':'right'] = w
    shape(w,new CylinderGeometry(.6,.6,.12,20),oak,0,0,0).rotation.x = Math.PI/2
    shape(w,new CylinderGeometry(.16,.16,.2,12),gold,0,0,0).rotation.x = Math.PI/2
    for (let i=0;i<3;i++) box(w,pale,0,0,.065*s,1.08,.09,.02).rotation.z = i*Math.PI/3 }
  g.front = [-1,0,1].map(i=>{ const p = group(g,i*.6,.85,.72); box(p,i?(i<0?red:indigo):0x9c6a3c,0,0,0,.56,1.02,.1); const m = mark(p,2,0xffe3a8); m.position.z = .07; return p })
  g.bar = box(g,iron,0,1.0,.86,3.1,.1,.1)
  g.load = [-.5,.5].map(x=>{ const m = shape(g,new CylinderGeometry(.24,.2,.42,12),0xb5653a,x,1.0,-.35); return m })
  return g
}
