import * as T from 'three'
import { actor, group, free } from '../saturn/props.js'
import { baseKit, dressAs, undress } from '../../src/arena/gladiator-kit.js'
export { group, free }
export const gold = 0xffc757, red = 0xad372b, ink = 0x342539, teal = 0x197976, ivory = 0xffedbb, hide = 0x773d28
export const clamp = x => Math.max(0,Math.min(1,x))

// The scene root is already at ctx.floor. landscape.js would otherwise
// lift every vertex a second time (over ten metres at the painter's).
export function level(m) {
  m.defines={...m.defines,RIGID_BODY:1}
  return m
}

export function shape(parent,geometry,colour,x,y,z) {
  const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color:colour,roughness:0.78,flatShading:true}))
  level(mesh.material)
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}
export const box = (p,c,x,y,z,w,h,d) => shape(p,new T.BoxGeometry(w,h,d),c,x,y,z)
export function disc(p,c,x,y,z,r,h = 0.06) {
  const d = shape(p,new T.CylinderGeometry(r,r,h,24),c,x,y,z)
  d.rotation.x = Math.PI/2
  return d
}
export function line(p,c,a,b,z,w) {
  const [x,y] = a, [u,v] = b
  const m = box(p,c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+w/2,w,0.025)
  m.rotation.z = Math.atan2(v-y,u-x)
  return m
}
export const zig = [[0.14,0.53],[-0.19,0.06],[0.18,0.06],[-0.13,-0.46]]
export function shield(parent, painted = true) {
  const g = group(parent)
  const board = disc(g,gold,0,0,0,0.6,0.12)
  board.name='working shield'
  board.scale.z = 1.34
  // Knock the upper rim in towards the spindle.
  const a = board.geometry.attributes.position
  for (let i=0;i<a.count;i++) if (a.getX(i)>0.32 && a.getZ(i)<-0.24) a.setX(i,a.getX(i)-0.1)
  board.geometry.computeVertexNormals()
  disc(g,red,0,0,0.065,0.55).scale.z = 1.36
  disc(g,ink,0,0,0.103,0.476).scale.z = 1.36
  const strokes = zig.slice(1).map((b,i)=>line(g,painted ? gold : hide,zig[i],b,0.15,0.095))
  for (const s of [-1,1]) {
    for (const h of [-1,1]) disc(g,gold,s*0.38,h*0.36,0.129,0.034)
    line(g,ivory,[s*0.29,0.04],[s*0.38,0.15],0.14,0.032)
    line(g,gold,[s*0.27,-0.04],[s*0.39,0.04],0.14,0.032)
  }
  const straps = [-1,1].map(s=>box(g,hide,0,s*0.29,-0.14,0.98,0.09,0.1))
  for (const s of [-1,1]) box(g,gold,-0.21,s*0.29,-0.2,0.11,0.14,0.04)
  return { g, strokes, straps }
}

export function person(root,id,x,z,kit={}) {
  const a = actor(root,id,x,z,kit,true)
  // The root already stands at the host's sampled foot height.
  a.g.traverse(m=>{ if (m.material) level(m.material) })
  a.g.updateMatrix = T.Object3D.prototype.updateMatrix
  return a
}
export function gladiator(parent,style,giant = false,wood = false,rival = false) {
  const p = person(parent,'hero',0,0,baseKit(style))
  const blade = style==='gaul'
  const cloth = giant ? red : !rival ? teal : blade ? 0x613b99 : 0xd78313
  dressAs(p,style,{ wood,shield:!blade,cloth })
  if (rival && !giant) {
    box(p.head,cloth,0,0.91,0,blade ? 0.1 : 0.49,blade ? 0.42 : 0.14,0.42)
    if (blade) p.weapon.scale.z = 1.13
  }
  if (giant) {
    p.g.name='Segomar'
    // A head is 0.8 in the 2.3 m art rig, before either helmet.
    p.g.scale.setScalar((2.3+1.5*0.8)/2.3)
    box(p.head,red,0,0.95,0,0.15,0.22,0.72)
    p.buckler = group(p.joints[2],0,-0.25,0)
    p.board = shield(p.buckler)
    p.board.g.rotation.y = Math.PI/2
    p.board.g.position.x = 0.18
    p.weapon.scale.z = 1.12
  }
  return p
}
export function release(root,...rigs) {
  // dressAs lends a shared blade and shield. Return those before freeing
  // the actor's unique skin and our own props.
  for (const p of rigs) if (p?.dress) {
    // Pick anchors belong to the workshop, not the borrowed weapon.
    for (const mesh of p.dress.added)
      for (const child of [...mesh.children]) if (child.userData.grip) root.add(child)
    undress(p)
  }
  free(root)
}
export function hand(p,k) {
  p.limbs[2].rotation.set(-2.9*k,0,0.5*k)
  p.joints[2].rotation.set(-0.16*k,0,0)
}
export function shadow(parent,r) {
  const m = disc(parent,0x583323,0,0.021,0,r,0.012)
  m.rotation.x = 0
  Object.assign(m.material,{transparent:true,opacity:0.29,depthWrite:false})
  return m
}

// Mirror the held shot for sizing the glints and measuring thumb distances.
export function framing(ctx,root,limit=Infinity) {
  const camera = new T.PerspectiveCamera(49,1,1,470)
  const eye = new T.Vector3(), aim = new T.Vector3()
  function frame(x,y,z,width,tilt = 0.14,bearing = 0) {
    const aspect = (globalThis.innerWidth || 390)/(globalThis.innerHeight || 844)
    // Keep the eye on this side of the gate posts and inside the school.
    const half=width/(2*Math.min(aspect,1.01))
    const distance=Math.min(limit,half/Math.tan(49*Math.PI/360))
    camera.fov=360*Math.atan(half/distance)/Math.PI
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    aim.set(x,y,z).applyQuaternion(root.quaternion).add(root.position)
    const back=distance*Math.cos(tilt)
    eye.set(back*Math.sin(bearing),distance*Math.sin(tilt),back*Math.cos(bearing)).applyQuaternion(root.quaternion).add(aim)
    camera.position.copy(eye)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    ctx.camera.hold(eye,aim,0,{hideHero:true,fov:camera.fov})
  }
  return { camera,frame }
}
