import * as T from 'three'
import { actor, group, free } from '../saturn/props.js'
import { animate } from '../../src/graphics/animation.js'
export { group, free }
export const V = (...xyz) => new T.Vector3(...xyz)
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function person(parent, model, x, z, kit = {}) {
  const a = actor(parent, model, x, z, kit, true)
  a.g.name = model === 'hero' ? 'Lucius' : model.split(':')[0] // ('livia:actress': the part she has, folk-roles.js)
  // The local root already includes the city's elevation.
  a.g.updateMatrix = T.Object3D.prototype.updateMatrix
  a.g.traverse(o => {
    if (o.material) o.material.defines = { RIGID_BODY: 1 }
  })
  a.move = (t, dt, walk) => animate(a, t, dt, walk)
  return a
}

export function shape(parent, geometry, color, x, y, z) {
  const m = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: .85 }))
  m.material.defines = { RIGID_BODY: 1 }
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
export const box = (p, c, x, y, z, w, h, d) => shape(p, new T.BoxGeometry(w,h,d), c,x,y,z)
export const viewport = () => [globalThis.innerWidth || 390, globalThis.innerHeight || 844]
export function project(camera, point) {
  const [w,h] = viewport()
  const p = point.clone().project(camera)
  return { x:(1+p.x)*w/2, y:(1-p.y)*h/2, depth:point.distanceTo(camera.position) }
}

export function hold(ctx, lens, eye, aim, fov) {
  const [w,h] = viewport()
  lens.aspect = w/h
  lens.fov = fov
  lens.updateProjectionMatrix()
  lens.position.copy(eye)
  lens.lookAt(aim)
  lens.updateMatrixWorld()
  ctx.camera.hold(eye, aim, 0, { hideHero:true, fov })
}
