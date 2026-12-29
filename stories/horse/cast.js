import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry } from 'three'
import { horse as animal, horsePhase } from '../../src/people/horse-model.js'
import { shieldGeometry, pilumGeometry, targetGeometry } from '../../src/arena/legion-models.js'
import { box, group, person, shape, V } from '../parts/props.js'

export const red = 0xb3312b, gold = 0xf2b84b, oak = 0x74452a, linen = 0xf6e3b4, wool = 0x7d5a86
export const skin = 0xc98259, wicker = 0xc99a55, sky = 0xfff2c4, water = 0x3a93ad

const painted = (parent,geometry,o={}) => {
  const m = new Mesh(geometry,new MeshStandardMaterial({ vertexColors:true,roughness:.85,side:2,...o }))
  m.material.defines = { RIGID_BODY:1 }
  parent.add(m)
  return m
}
export const shield = (parent,side=1) => {
  const g = group(parent)
  g.name = 'shield'
  g.face = painted(g,shieldGeometry(side))
  return g
}
// Lucius's own practice shield. Pale, so nobody loses it in a red roof.
export const mine = { tunic:0xc5996c,shield:0xf0c64e,rim:0xfff6dc,crest:0x971e21 }
export const pilum = parent => { const g = group(parent); painted(g,pilumGeometry()); return g }
export const straw = (parent,x,z) => { const g = group(parent,x,0,z); painted(g,targetGeometry()); return g }

export const soldier = (parent,x,z,model='soldier') => person(parent,model,x,z,{ head:'montefortino' })
// The missing groom: slight, sunburnt, always in the same rust-red tunic.
export const groom = (parent,x,z,o={}) => {
  const rig = person(parent,'runner:groom',x,z,o.kit)
  rig.g.name = 'groom'
  dye(rig)
  if (o.cloak) rig.cloak = cloak(rig.g,0,1.08,-.27)
  return rig
}
export function dye(rig) {
  // Half of Rome's errand boys wear the same teal. His is dyed rust, folds and all.
  rig.g.traverse(m=>{
    const old = m.isMesh && m.geometry.attributes.color
    if (!old) return
    const c = old.clone()
    let dyed = false
    for (let i=0;i<c.count;i++) if (c.getZ(i)>c.getX(i)*1.3) {
      c.setXYZ(i,Math.min(1,c.getZ(i)*1.35),c.getZ(i)*.36,c.getZ(i)*.16)
      dyed = true
    }
    if (!dyed) return
    m.geometry = m.geometry.clone()
    m.geometry.setAttribute('color',c)
  })
}
export function cloak(parent,x=0,y=0,z=0) {
  const g = group(parent,x,y,z)
  g.name = 'cloak'
  for (let i=-3;i<=3;i++) {
    const m = box(g,i%2?wool:0x6b4a74,i*.105,-.04*Math.abs(i),-.03*Math.abs(i),.115,1.02,.05)
    m.rotation.z = i*.05
  }
  shape(g,new CylinderGeometry(.31,.36,.13,12),0x8c6a96,0,.5,.04)
  g.clasp = shape(g,new TorusGeometry(.075,.026,8,18),gold,0,.44,.31)
  return g
}
// The horse he sews on everything, in five stitched strokes.
export function stitched(parent,size=1) {
  const g = group(parent), c = 0xfff1cf
  box(g,c,0,0,.01,.24,.07,.012)
  for (const x of [-.1,-.05,.06,.11]) box(g,c,x,-.09,.01,.022,.13,.012)
  box(g,c,.14,.08,.01,.05,.16,.012).rotation.z = -.5
  box(g,c,.2,.14,.01,.12,.045,.012).rotation.z = -.25
  box(g,c,-.15,-.03,.01,.03,.13,.012).rotation.z = -.4
  g.scale.setScalar(size)
  return g
}
export function paper(parent,w=.6,h=.42,lines=4) {
  const g = group(parent)
  box(g,linen,0,0,0,w,h,.018)
  for (let i=0;i<lines;i++) box(g,0x6f5038,-.02*(i%3),h*.32-i*h*.62/Math.max(1,lines-1),.012,w*(.74-.07*(i%2)),.018,.004)
  return g
}
export function bowl(parent,fill=0x8d5a2c) {
  const g = group(parent)
  shape(g,new CylinderGeometry(.13,.075,.1,14),0xb5653a,0,0,0)
  g.stew = shape(g,new CylinderGeometry(.112,.112,.02,14),fill,0,.045,0)
  return g
}
export function bag(parent) {
  const g = group(parent)
  g.name = 'feed bag'
  shape(g,new CylinderGeometry(.19,.14,.36,12),0xb79a62,0,0,0)
  shape(g,new TorusGeometry(.19,.022,6,18),oak,0,.18,0).rotation.x = Math.PI/2
  shape(g,new TorusGeometry(.17,.016,6,16,Math.PI),oak,0,.18,0)
  const m = stitched(g,.7)
  m.position.set(-.02,.02,.175)
  return g
}
export function print(parent,x,z,wet,turn=0) {
  const g = group(parent,x,.012,z)
  g.rotation.y = turn
  for (const s of [-1,1]) {
    const c = wet ? 0x35566b : 0xb89a6c
    const sole = shape(g,new SphereGeometry(.1,10,6),c,s*.12,0,s*.17), heel = shape(g,new SphereGeometry(.075,10,6),c,s*.12,0,s*.17+.17)
    sole.scale.set(.85,.07,1.35)
    heel.scale.set(.9,.07,1)
    if (wet) for (const m of [sole,heel]) { m.material.roughness = .15; m.material.emissive.setHex(0x14303f) }
  }
  return g
}

// The bay. Eight drawn frames, chosen by the metres he has walked.
export function bay(parent,x=0,z=0,{ rider } = {}) {
  const g = group(parent,x,0,z), frames = []
  g.name = 'bay horse'
  const make = frame => frames[frame+1] ??= animal('bay',{ frame }).map(([geometry])=>painted(g,geometry))
  const show = frame => { make(frame); frames.forEach((list,i)=>list?.forEach(m=>m.visible = i===frame+1)) }
  show(-1)
  const strap = shape(g,new TorusGeometry(.17,.02,6,18),0x49251d,0,1.72,1.08)
  strap.rotation.x = .5
  let gone = 0, last
  const horse = { g,nose:V(0,1.62,1.36),halter:V(0,1.72,1.08),
    walk(metres) { gone += metres; show(metres>0 ? Math.floor(horsePhase(gone)) : -1) },
    move(t,dt,walking) {
      const p = g.position, d = last ? Math.hypot(p.x-last.x,p.z-last.z) : 0
      last = { x:p.x,z:p.z }
      horse.walk(walking && d<4 ? d : 0)
    } }
  if (rider) {
    const r = rider(g)
    r.g.position.set(0,.72,-.1)
    for (const i of [1,3]) { r.limbs[i].rotation.set(-1.15,0,(i===1?1:-1)*.42); r.joints[i].rotation.x = .9 }
    r.limbs[0].rotation.x = r.limbs[2].rotation.x = -.75
    horse.rider = r
  }
  return horse
}
// A slack rope between two world points of the same stage.
export function rope(parent,n=9,colour=0xd9bb7f) {
  const g = group(parent), bits = Array.from({ length:n },()=>shape(g,new CylinderGeometry(.019,.019,1,6),colour,0,0,0)), up = V(0,1,0)
  g.set = (a,b,slack=.25) => {
    const at = u => V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-slack*Math.sin(Math.PI*u),a[2]+(b[2]-a[2])*u)
    bits.forEach((m,i)=>{
      const p = at(i/n), q = at((i+1)/n), d = q.clone().sub(p)
      m.position.copy(p).add(q).multiplyScalar(.5)
      m.scale.y = d.length()+.01
      m.quaternion.setFromUnitVectors(up,d.normalize())
    })
  }
  return g
}
export function tomb(parent,x,z,h=1.7,turn=0) {
  const g = group(parent,x,0,z)
  g.rotation.y = turn
  box(g,0xb9aa90,0,.12,0,1.5,.24,.75)
  box(g,0xd6c8ab,0,.24+h/2,0,1.24,h,.5)
  box(g,0xb9aa90,0,.24+h,0,1.42,.14,.66)
  for (const s of [-1,1]) box(g,0xa39375,s*.5,.32+h,0,.18,.16,.5)
  box(g,0x9a8a6d,0,.24+h*.6,.255,.86,h*.42,.02)
  for (let i=0;i<3;i++) box(g,0x6b5c45,0,.24+h*(.72-i*.11),.27,.66-.1*i,.035,.01)
  return g
}

export function arms(rig,upper=-1,lower=-.6,out=0) {
  for (const i of [0,2]) { rig.limbs[i].rotation.set(upper,0,(i?-1:1)*out); rig.joints[i].rotation.x = lower }
}
export const handAt = (rig,arm=0,y=-.36) => at(rig.joints[arm],V(0,y,.04))
// Any point of a moving thing, in the local metres of its stage.
export function at(object,point=V(0,0,0)) {
  let root = object
  while (root.parent && !root.userData.stage) root = root.parent
  root.updateWorldMatrix(true,true)
  const p = root.worldToLocal(object.localToWorld(point.clone()))
  return [p.x,p.y,p.z]
}
export function beam(parent,colour=sky,opacity=.3) {
  // A square shaft of light, one metre high, hung from its top.
  const g = new BufferGeometry(), p = []
  const c = [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
  for (let i=0;i<4;i++) {
    const [a,b] = c[i], [d,e] = c[(i+1)%4]
    p.push(a,0,b,d,0,e,d,-1,e, a,0,b,d,-1,e,a,-1,b)
  }
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.computeVertexNormals()
  const m = new Mesh(g,new MeshStandardMaterial({ color:colour,emissive:colour,emissiveIntensity:.7,transparent:true,opacity,depthWrite:false,side:2 }))
  m.material.defines = { RIGID_BODY:1 }
  m.raycast = ()=>{}
  parent.add(m)
  return m
}
