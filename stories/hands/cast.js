import { Color, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'

export const colours = { white:0xf6eedd,red:0xc42a1e,blue:0x2468b4,green:0x2f8f45 }
export const gold = 0xf2b84b, oak = 0x74452a, leather = 0x6b2f1e, straw = 0xe2b95c, rope = 0xd9b076
const a = new Color(), b = new Color()
// The city's own figures in other clothes: every corner of one colour gets another.
export function repaint(rig,list) {
  rig.g.traverse(m=>{
    const tint = m.geometry?.attributes.color
    if (!tint) return
    m.geometry = m.geometry.clone()
    const c = m.geometry.attributes.color
    for (const [from,to] of list) {
      a.setHex(from); b.setHex(to)
      for (let i=0;i<c.count;i++) if (Math.abs(tint.getX(i)-a.r)+Math.abs(tint.getY(i)-a.g)+Math.abs(tint.getZ(i)-a.b)<.012) c.setXYZ(i,b.r,b.g,b.b)
    }
  })
  return rig
}
// A fuller in the Whites' tunic, grey: for the shared walking guide too.
export const white = rig => repaint(rig,[[0x567868,0xf6efe0],[0xfff1ce,0xe4dac6],[0x322622,0xa39e96],[0x944631,0xb06a48]])
export function sura(parent,x = 0,z = 0) {
  const rig = white(person(parent,'fuller:sura',x,z))
  rig.g.name = 'Sura'
  // Strapped like a driver, a rag round the thumb he hurt.
  for (const y of [.82,.96,1.1]) box(rig.body,leather,0,y,.02,.7,.055,.56)
  shape(rig.joints[2],new SphereGeometry(.12,8,6),0xfffaf0,0,-.3,0)
  return rig
}
export function celsa(parent,x = 0,z = 0) {
  const rig = repaint(person(parent,'livia:celsa',x,z),[[0xf9d192,0x8f9a5c],[0x99394d,0x6b4a2e]])
  rig.g.name = 'Celsa'
  return rig
}
export const reach = (rig,k = 1,arm = 0,out = .1,bend = .55) => {
  rig.limbs[arm].rotation.set(-1.3*k,0,(arm ? -1 : 1)*out)
  rig.joints[arm].rotation.x = -bend*k
}
export function at(object,point = V(0,0,0)) {
  let root = object
  while (root.parent && !root.userData.stage) root = root.parent
  root.updateWorldMatrix(true,true)
  const p = root.worldToLocal(object.localToWorld(point.clone()))
  return [p.x,p.y,p.z]
}
export const palm = (rig,arm = 0) => at(rig.joints[arm],V(0,-.36,.06))

// A band between two points that sags when nobody pulls. Reused every frame.
export function strap(parent,colour = leather,width = .06,n = 9) {
  const g = group(parent)
  const bits = Array.from({length:n},()=>box(g,colour,0,0,0,width,.022,1))
  const p = V(), q = V()
  g.set = (from,to,sag = 0) => {
    const spot = (o,k)=>o.set(from[0]+(to[0]-from[0])*k,from[1]+(to[1]-from[1])*k-sag*4*k*(1-k),from[2]+(to[2]-from[2])*k)
    bits.forEach((m,i)=>{
      spot(p,i/n); spot(q,(i+1)/n)
      m.position.copy(p).add(q).multiplyScalar(.5)
      m.scale.z = p.distanceTo(q)*1.06
      const d = q.sub(p)
      m.rotation.set(-Math.atan2(d.y,Math.hypot(d.x,d.z)),Math.atan2(d.x,d.z),0,'YXZ')
    })
  }
  g.tint = c => bits.forEach(m=>m.material.color.setHex(c))
  return g
}
export function buckle(parent,r = .13) {
  const m = shape(parent,new TorusGeometry(r,.032,8,20),gold,0,0,0)
  box(m,0xc98d2e,0,0,0,.03,r*2,.03)
  return m
}
export function garland(parent,n = 9,r = .3) {
  const g = group(parent)
  for (let i=0;i<n;i++) {
    const t = Math.PI*(1.1*i/(n-1)-.05), x = -r*Math.cos(t), y = -r*.9*Math.sin(t)
    shape(g,new SphereGeometry(.07,7,5),0x4e7f34,x,y,0)
    shape(g,new SphereGeometry(.052,7,5),[0xe2453a,0xf6c23e,0xf7f0dc][i%3],x,y,.065)
  }
  return g
}
export function ribbon(parent,colour) {
  const g = group(parent)
  const knot = shape(g,new SphereGeometry(.07,8,6),colour,0,0,0)
  knot.scale.y = .8
  for (const s of [-1,1]) {
    const loop = shape(g,new TorusGeometry(.1,.035,6,14),colour,s*.13,.03,0)
    loop.scale.set(1,.7,1)
    g[s<0?'left':'right'] = box(g,colour,s*.09,-.24,0,.085,.4,.02)
    g[s<0?'left':'right'].rotation.z = s*.28
  }
  return g
}
// Two rails and a post every couple of metres, along local x.
export function rail(parent,x,z,length,yaw = 0,colour = oak) {
  const g = group(parent,x,0,z)
  g.rotation.y = yaw
  for (const y of [.62,1.22]) box(g,y>1 ? colour : 0x8a5732,0,y,0,length,.13,.09)
  const n = Math.max(1,Math.round(length/2))
  for (let i=0;i<=n;i++) shape(g,new CylinderGeometry(.09,.1,1.5,7),0x553220,-length/2+i*length/n,.75,0)
  return g
}
// A gate leaf hung on its left side, stuffed with straw so nobody bruises.
export function gate(parent,x,z,width = 2.9) {
  const g = group(parent,x,0,z), leaf = group(g)
  for (const y of [.35,.85,1.35]) box(leaf,oak,width/2,y,0,width,.15,.1)
  for (const u of [.12,width-.12]) box(leaf,0x553220,u,.85,0,.13,1.4,.12)
  for (let i=0;i<4;i++) {
    const p = box(leaf,i%2 ? 0xd9a24a : straw,.36+i*(width-.7)/3,.88,.13,.56,.78,.2)
    p.rotation.z = (i%2-.5)*.08
    box(leaf,0xa33426,p.position.x,.88,.24,.1,.8,.03)
  }
  g.leaf = leaf
  return g
}
// A light racing car. Its floor is .52 off the sand and the pole runs forward.
export function chariot(parent,colour = colours.white) {
  const g = group(parent)
  box(g,oak,0,.5,0,1.35,.09,.95)
  for (const [x,z,w,d,h] of [[0,.45,1.3,.08,.72],[-.64,.1,.08,.75,.55],[.64,.1,.08,.75,.55]]) box(g,colour,x,.55+h/2,z,w,h,d)
  box(g,gold,0,1.29,.46,1.38,.07,.12)
  shape(g,new CylinderGeometry(.05,.05,2.5,7),0x553220,0,.72,1.6).rotation.x = Math.PI/2-.05
  g.wheels = [-1,1].map(s=>{
    const w = group(g,s*.8,.44,0)
    shape(w,new TorusGeometry(.4,.05,6,18),0x553220,0,0,0).rotation.y = Math.PI/2
    for (let i=0;i<3;i++) box(w,gold,0,0,0,.05,.78,.06).rotation.x = i*Math.PI/3
    return w
  })
  return g
}
// Sura and Lucius side by side. hold and give: 0 to 1, how the arms answer.
export function drive(rig,hold = 0,give = 0) {
  for (const i of [0,2]) {
    rig.limbs[i].rotation.set(-1.05+.62*hold-.38*give,0,(i ? -1 : 1)*.12)
    rig.joints[i].rotation.x = -.45-1.05*hold+.3*give
  }
  rig.body.rotation.x = -.2*hold+.16*give
}
export const muzzle = t => at(t.head,V(0,-.3,.52))
// The bull's yard: a round of rails, a padded gate, and straw behind it.
export function yard(root,{ radius,width }) {
  const g = group(root), deck = shape(g,new CylinderGeometry(radius+.35,radius+.35,.3,48),0xc9a06c,0,-.16,0)
  deck.name = 'yard'
  for (let i=0;i<46;i++) {
    const a = i*2.4, r = radius*Math.sqrt((i+.5)/46)
    box(g,i%3 ? 0xb98d5a : straw,r*Math.sin(a),.004,r*Math.cos(a),.05,.01,.3).rotation.y = i
  }
  const open = Math.asin((width+.12)/radius), n = 18
  for (let i=0;i<n;i++) {
    const a = Math.PI+open+(i+.5)*(2*Math.PI-2*open)/n
    const r = rail(g,radius*Math.sin(a),radius*Math.cos(a),2*radius*Math.sin((Math.PI-open)/n)+.05,a)
    // The near rails stay low, so nobody looks through a fence.
    if (Math.cos(a)>.2) r.scale.y = .62
  }
  const back = -radius-4.4
  box(g,0xd9b266,0,-.07,-radius-2.1,2*width+.5,.16,4.6)
  for (let i=0;i<16;i++) box(g,i%2 ? straw : 0xf0cd74,(i%5-2)*.55,.05,-radius-.6-(i%7)*.5,.5,.06,.1).rotation.y = i*1.3
  rail(g,0,back,2*width+.4)
  for (const s of [-1,1]) rail(g,s*(width+.2),-radius-2.2,4.4,Math.PI/2)
  g.gate = gate(g,-width,-radius+.1,2*width)
  g.swing = k => { g.gate.leaf.rotation.y = 1.6*k }
  return g
}
