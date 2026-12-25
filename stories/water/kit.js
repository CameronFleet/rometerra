import * as T from 'three'
import { actor, group, batches, free } from '../saturn/props.js'
export { actor, group, batches, free }
export const gold=0xf9ba55, red=0xbe3825, oak=0x784429, rope=0xd99752, ink=0x342332, teal=0x217978

export function part(root,kind,colour,x,y,z,w,h,d,rz=0,rx=0,ry=0,lit=false) {
  const g=group(root,x,y,z), b=batches(g)
  b.add(kind,colour,0,0,0,w,h,d,0,0,0,lit?'lit':'')
  b.build()
  g.rotation.set(rx,ry,rz)
  return g
}
export function sack(root,x,y,z,wet=false,band=red) {
  const g=group(root,x,y,z), b=batches(g)
  b.add('pot',wet?0x97724d:0xe4b678,0,0,0,0.84,1.02,0.76)
  b.add('cone',0xdfa966,0,0.48,0,0.32,0.27,0.31,Math.PI)
  b.add('post',oak,0,0.39,0,0.29,0.08,0.29)
  b.add('post',band,0,0,0,0.85,0.15,0.77)
  for (const y of [-0.09,0.09]) b.add('post',gold,0,y,0,0.84,0.035,0.76)
  b.build()
  return g
}
export function bowl(root,x,y,z) {
  const g=group(root,x,y,z), b=batches(g)
  b.add('cone',0xa4472d,0,0,0,0.72,0.35,0.72,Math.PI)
  b.add('post',gold,0,0.16,0,0.75,0.06,0.75)
  b.add('pot',0xffda93,0,0.2,0,0.64,0.22,0.64)
  b.build()
  return g
}
export function tie(g,a,b) {
  const diff=b.clone().sub(a)
  g.position.lerpVectors(a,b,0.5)
  g.scale.y=diff.length()
  g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize())
}
export function pick(o) {
  for (; o; o=o.parent) if (o.userData.pick) return o.userData.pick
}
export function tag(o,name) {
  o.userData.pick=name
  return o
}

// A hollow or narrow prop also catches the thumb through its middle.
// Test in CSS pixels with the actual picking camera, ahead of any face
// behind the rim. Keep the ordinary ray for the rest of the object.
export function thumbTargets(ctx,root,active) {
  const pads=[]
  function thumb(target,centre=target,local=new T.Vector3(),radius=0) {
    pads.push({target,centre,local,radius})
  }
  root.raycast=({camera,ray},hits)=>{
    if (!camera || !pads.length) return
    const height=ctx.screenHeight || globalThis.innerHeight || 844
    const distance=camera.near+0.5
    const point=ray.at(distance,new T.Vector3())
    const press=point.clone().project(camera)
    for (const {target,centre,local,radius} of pads) {
      const key=pick(target)
      if (!target.visible || !key || !active(key)) continue
      const at=centre.localToWorld(local.clone()).applyMatrix4(camera.matrixWorldInverse)
      if (at.z>=-camera.near) continue
      // On larger screens cover the full iron rim as well as the hole.
      const size=Math.max(24,radius*height*camera.projectionMatrix.elements[5]/(-2*at.z))
      at.applyMatrix4(camera.projectionMatrix)
      if (Math.hypot((press.x-at.x)*camera.aspect,press.y-at.y)*height/2<=size)
        hits.push({distance,point,object:target})
    }
  }
  return thumb
}

// Keep the projected lens for placing marks and reading the rehearsal.
export function lens(ctx,root,hideHero=true) {
  const camera=new T.PerspectiveCamera(49,1,1,470)
  function hold(x,y,z,width,pitch=0.53,height=4.8,yaw=0,fov=49) {
    camera.fov=fov
    camera.aspect=ctx.aspect || (globalThis.innerWidth/globalThis.innerHeight) || (ctx.phone ? 390/844 : 1.6)
    const aim=root.localToWorld(new T.Vector3(x,y,z))
    const far=Math.max(width/camera.aspect,height)/(2*Math.tan(fov*Math.PI/360))
    camera.position.copy(aim).add(new T.Vector3().setFromSphericalCoords(far,Math.PI/2-pitch,yaw).applyQuaternion(root.quaternion))
    camera.lookAt(aim)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    ctx.camera.hold(camera.position.toArray(),aim.toArray(),0,{fov,hideHero})
  }
  return { camera,hold,release:()=>ctx.camera.release() }
}
