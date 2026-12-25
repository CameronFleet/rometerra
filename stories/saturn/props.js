import * as T from 'three'
import { person } from '../../art.js'

// Batches are local to a stage, including their buffers. Art's base material
// belongs to the city so replace it before disposing anything here.
export function actor(parent, id, x, z, kit = {}, flex = false) {
  const p = person(id, false, kit, flex)
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 })
  p.g.traverse(m => { if (m.isMesh) m.material = mat })
  if(id==='hero') p.g.name='Lucius'
  p.g.position.set(x, 0, z)
  parent.add(p.g)
  return p
}

export function batches(root) {
  const types = new Map()
  const make = {
    block: () => new T.BoxGeometry(),
    tile: () => new T.PlaneGeometry().rotateX(-Math.PI/2),
    pot: () => new T.SphereGeometry(0.5, 10, 7),
    post: () => new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: () => new T.CylinderGeometry(0.26, 0.5, 1, 12),
    seal: () => new T.CylinderGeometry(0.5, 0.5, 1, 8),
    wire: () => new T.TorusGeometry(0.42, 0.08, 6, 14),
    ingot: () => {
      const g = new T.BoxGeometry()
      const a = g.attributes.position
      for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) a.setX(i, a.getX(i) * 0.78)
      g.computeVertexNormals()
      return g
    }
  }
  const dummy = new T.Object3D()
  function add(type, colour, x, y, z, w, h, d, rz = 0, rx = 0, ry = 0, finish = '') {
    const key = type + finish
    if (!types.has(key)) types.set(key, { type, finish, instances: [] })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rx, ry, rz)
    dummy.updateMatrix()
    const part = { matrix:dummy.matrix.clone(), colour:new T.Color(colour) }
    types.get(key).instances.push(part)
    return part
  }
  function build() {
    for (const { type, finish, instances } of types.values()) {
      const material = finish === 'lit' ? new T.MeshBasicMaterial() :
        new T.MeshStandardMaterial(finish === 'gold' ? { metalness: 0.26, roughness: 0.46 } : { roughness: 0.95 })
      const mesh = new T.InstancedMesh(make[type](), material, instances.length)
      instances.forEach((part, i) => {
        // A caller can keep the handle for a breakable piece. The
        // finished batch needn't keep the handles for static objects.
        part.mesh = mesh
        part.index = i
        mesh.setMatrixAt(i, part.matrix)
        mesh.setColorAt(i, part.colour)
      })
      root.add(mesh)
    }
    types.clear()
  }
  return { add, build }
}

export function free(root) {
  const objects = new Set()
  root.traverse(m => {
    if (m.isInstancedMesh) objects.add(m)
    if (m.geometry) objects.add(m.geometry)
    if (m.material) objects.add(m.material)
  })
  for (const o of objects) o.dispose()
  root.removeFromParent()
  root.clear()
}

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
