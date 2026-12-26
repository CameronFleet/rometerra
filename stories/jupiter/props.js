import { CylinderGeometry, SphereGeometry, TorusGeometry, ConeGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'

export const c = { oak:0x74452a,dark:0x4b2d20,pale:0xb98a55,wicker:0xc08f4f,barley:0xf2bf4a,spelt:0xa5602f,linen:0xf4e6c4,red:0xb92f22,
  gold:0xf2b84b,clay:0xb9572e,water:0x49bfe0,stone:0xd9cbb0,joint:0xa8957a,white:0xfff8ea,grey:0x8d8577,green:0x5c7f45 }
export const pot = (p,color,x,y,z,top,foot,h,n=14)=>shape(p,new CylinderGeometry(top,foot,h,n),color,x,y,z)
export const ball = (p,color,x,y,z,r)=>shape(p,new SphereGeometry(r,12,9),color,x,y,z)

// A sacred hen, larger than life so that she reads on a phone. Beak along +Z.
export function hen(parent,x=0,z=0,color=c.white,size=1) {
  const g = group(parent,x,0,z)
  g.name = 'hen'
  g.scale.setScalar(size)
  const dim = color===c.white ? 0xe5d3ae : 0x6b4730
  const body = group(g,0,.42,0)
  ball(body,color,0,0,0,.27).scale.set(.88,.88,1.18)
  ball(body,color,0,.07,.2,.17)
  for (const [i,r] of [[-1,.35],[0,0],[1,-.35]]) { const f = box(body,i?dim:color,i*.05,.26,-.33,.07,.3,.17); f.rotation.set(-.55,0,r) }
  const wings = [-1,1].map(s=>{ const w = group(body,s*.2,.06,.04); ball(w,dim,s*.03,-.03,-.05,.17).scale.set(.38,.75,1.15); return w })
  const neck = group(body,0,.12,.24)
  pot(neck,color,0,.13,.02,.085,.13,.3,10)
  const head = group(neck,0,.32,.04)
  ball(head,color,0,0,0,.115)
  for (const [z,h] of [[.05,.1],[-.01,.13],[-.07,.09]]) box(head,0xd3261b,0,.12,z,.035,h,.055)
  shape(head,new ConeGeometry(.045,.13,8),0xf0a02c,0,-.01,.15).rotation.x = Math.PI/2
  box(head,0xd3261b,0,-.1,.09,.05,.08,.04)
  for (const s of [-1,1]) ball(head,0x1b1418,s*.095,.03,.05,.022)
  const legs = [-1,1].map(s=>{
    const l = group(g,s*.1,.24,0)
    box(l,0xd98f2b,0,-.12,0,.035,.24,.035)
    box(l,0xd98f2b,0,-.225,.05,.12,.025,.16)
    return l
  })
  return { g,body,head,neck,wings,legs,
    // walk 0 or 1, peck 0 to 1, flap 0 to 1
    pose(t,{ walk=0,peck=0,flap=0 }={}) {
      const s = Math.sin(t*15)
      legs[0].rotation.x = .65*s*walk; legs[1].rotation.x = -.65*s*walk
      neck.position.z = .24+.05*Math.cos(t*30)*walk
      neck.rotation.x = 1.75*peck
      body.rotation.x = .38*peck
      body.position.y = .42+.3*flap*Math.abs(Math.sin(t*9))+.02*Math.abs(s)*walk
      wings.forEach((w,i)=>{ w.rotation.z = (i?1:-1)*flap*(1+.7*Math.sin(t*34)) })
    } }
}
export function grains(parent,n,r,color=c.barley,y=.03,seed=0,size=.05) {
  const g = group(parent)
  for (let i=0;i<n;i++) { const q = r*Math.sqrt((i+.5)/n); box(g,i%3?color:0xd99a30,q*Math.sin(i*2.4+seed),y,q*Math.cos(i*2.4+seed),size,size*.7,size*1.5).rotation.y = i }
  return g
}
export function heap(parent,color,x,y,z,r,h=.5) {
  const g = group(parent,x,y,z), m = ball(g,color,0,0,0,r)
  m.scale.y = h
  for (let i=0;i<16;i++) { const a = i*2.4, q = r*(.25+.6*(i%5)/5); box(g,i%2?0xffdc80:0xc98f3a,q*Math.sin(a),r*h*Math.sqrt(1-(q/r)**2)+.005,q*Math.cos(a),.045,.03,.07).rotation.y = a }
  return g
}
export function basket(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  g.name = 'basket'
  pot(g,c.wicker,0,.19,0,.3,.22,.38)
  for (const h of [.08,.2,.32]) shape(g,new TorusGeometry(.235+h*.18,.025,6,20),0x8c5b2c,0,h,0).rotation.x = Math.PI/2
  heap(g,c.barley,0,.37,0,.26,.4)
  shape(g,new TorusGeometry(.27,.03,6,18,Math.PI),0x8c5b2c,0,.36,0)
  return g
}
// Linen, tied at the neck. fill 0 to 1.
export function sack(parent,x=0,y=0,z=0,open=false) {
  const g = group(parent,x,y,z)
  g.name = 'sack'
  const body = pot(g,0xd8b987,0,.3,0,.24,.3,.6)
  ball(g,0xd8b987,0,.07,0,.3).scale.y = .35
  g.neck = pot(g,0xe7cfa1,0,.66,0,open?.31:.09,open?.24:.21,.16)
  if (!open) { shape(g,new TorusGeometry(.11,.028,6,16),c.red,0,.62,0).rotation.x = Math.PI/2; pot(g,0xe7cfa1,0,.78,0,.19,.08,.12) }
  g.body = body
  return g
}
// The Vestals' own mark: a hearth flame in a ring.
export function tag(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  g.name = 'tag'
  box(g,c.linen,0,0,0,.34,.24,.02)
  shape(g,new TorusGeometry(.075,.014,6,20),c.red,0,0,.016)
  const f = shape(g,new ConeGeometry(.04,.11,8),0xe2641f,0,.012,.02)
  f.scale.z = .4
  return g
}
export function seal(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  g.name = 'seal'
  pot(g,0xa31f1a,0,0,0,.13,.14,.05,18).rotation.x = Math.PI/2
  // A hen, of course.
  ball(g,0xe37a55,0,-.01,.03,.055).scale.z = .4
  ball(g,0xe37a55,.055,.045,.03,.026).scale.z = .5
  box(g,0xe37a55,-.06,.03,.03,.03,.07,.02).rotation.z = .5
  return g
}
export function scoop(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  g.name = 'scoop'
  pot(g,c.pale,0,0,0,.15,.11,.18)
  box(g,c.oak,.29,.05,0,.34,.05,.07)
  box(g,c.red,.36,.08,0,.08,.02,.08)
  g.full = heap(g,c.barley,0,.09,0,.13,.4)
  return g
}
// The narrow foot, and water to the lip. Tilt it through g.rotation.
export function jar(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  g.name = 'jar'
  pot(g,c.clay,0,.4,0,.27,.22,.3,18)
  pot(g,c.clay,0,.17,0,.22,.035,.34,18)
  pot(g,0xd1713f,0,.6,0,.17,.27,.12,18)
  shape(g,new TorusGeometry(.17,.035,8,24),0xd1713f,0,.66,0).rotation.x = Math.PI/2
  shape(g,new TorusGeometry(.272,.02,6,24),c.linen,0,.47,0).rotation.x = Math.PI/2
  for (const s of [-1,1]) shape(g,new TorusGeometry(.1,.028,6,16),c.clay,s*.27,.5,0)
  g.water = pot(g,c.water,0,.662,0,.15,.15,.02,20)
  g.water.material.emissive.setHex(0x0b4a63)
  return g
}
export function drops(parent,n=9) {
  const list = Array.from({length:n},()=>ball(parent,c.water,0,-9,0,.045))
  return { fly(x,y,z,k,r=.6) { list.forEach((m,i)=>{ const a = i*2.4, u = Math.min(1,k*(1.1+.2*(i%3))); m.visible = k>0 && k<1
    m.position.set(x+Math.sin(a)*r*u,Math.max(.03,y+.5*Math.sin(Math.PI*u)*.6-y*u*u),z+Math.cos(a)*r*u) }) } }
}
export function coop(parent,x=0,z=0,{ wide=1.7,sealed=false,birds=3,color=0xb58a57 }={}) {
  const g = group(parent,x,0,z)
  g.name = 'coop'
  box(g,c.oak,0,.12,0,wide,.16,1)
  box(g,c.wicker,0,.72,-.48,wide-.05,1.05,.05)
  box(g,c.oak,0,1.28,0,wide+.08,.1,1.08)
  for (const s of [-1,1]) for (const d of [-.46,.46]) box(g,c.dark,s*(wide/2-.04),.7,d,.08,1.15,.08)
  const n = Math.round(wide/.17)
  for (let i=1;i<n;i++) box(g,c.oak,-wide/2+i*wide/n,.72,.48,.03,1.05,.04)
  g.hens = Array.from({length:birds},(_,i)=>{ const h = hen(g,(i-(birds-1)/2)*wide/(birds+.3),-.08,color,.86); h.g.position.y = .2; h.g.rotation.y = (i%2?-.5:.4); return h })
  if (sealed) { g.seal = seal(g,wide/2-.12,.75,.55); g.seal.scale.setScalar(1.15) }
  return g
}
// People of this story, always in the same clothes.
const looks = { cursor:'porter:cursor',zoilus:'eques:zoilus',cominia:'vendor:cominia',cornelia:'vestal:cornelia',girl:'vestal:girl',miller:'fuller:miller',livia:'livia',tender:'nia:tender',helper:'vestal:helper',worker:'porter',smith:'fuller:smith' }
export function someone(parent,who,x,z,yaw=0) {
  const p = person(parent,looks[who]||who,x,z)
  p.g.rotation.y = yaw
  p.g.name = who
  if (who==='girl') p.g.scale.setScalar(.86)
  if (who==='cursor') { box(p.g,c.linen,0,1.02,.34,.5,.75,.04); const k = shape(p.g,new TorusGeometry(.08,.02,6,14),c.gold,.24,.92,.38); k.rotation.y = .3 }
  return p
}
export const arms = (p,a,b=-.3,out=.12)=>{ for (const i of [0,2]) { p.limbs[i].rotation.set(a,0,(i?-1:1)*out); p.joints[i].rotation.x = b } }
export const arm = (p,i,a,b=-.3,out=.12)=>{ p.limbs[i].rotation.set(a,0,(i?-1:1)*out); p.joints[i].rotation.x = b }
// A stage in the deep shade of a tall house: its people and things a little
// brighter than the street. Another lamp would make the whole city's surfaces anew.
export function brighten(root) {
  const seen = new Set()
  root.traverse(o=>{ const m = o.material; if (!m?.color || !m.isMeshStandardMaterial || seen.has(m)) return; seen.add(m); m.color.multiplyScalar(m.vertexColors?1.75:1.4) })
}
export { at,handAt } from './spots.js'
export { V,box,group,person,shape }
