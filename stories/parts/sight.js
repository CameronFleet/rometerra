import * as T from 'three'
import { elevation } from '../../src/map/geography.js'

// The town is one draw call for thousands of houses. Its geometry alone
// has no street positions. Read the nearby instances with their own matrices
// and draw ranges. Streamed halls retain the CPU copy used for picking.
export function neighbourhood(world, own, centre) {
  const chunks = [], sphere = new T.Sphere(), matrix = new T.Matrix4()
  const a = new T.Vector3(), b = a.clone(), c = a.clone()
  const box = new T.Box3(), area = new T.Box3().setFromCenterAndSize(centre, new T.Vector3(36, 36, 36))
  area.min.y = centre.y + .12
  function collect(g, transform, range, lift) {
    const pos = g.attributes.position, index = g.index?.array
    const end = Math.min(index?.length ?? pos.count, range.start + range.count)
    function point(p, i) {
      p.fromBufferAttribute(pos, index ? index[i] : i).applyMatrix4(transform)
      if (lift) p.y += elevation(p.x, p.z)
    }
    let chunk
    for (let i = range.start; i < end; i += 3) {
      point(a, i)
      point(b, i + 1)
      point(c, i + 2)
      box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c)
      if (!box.intersectsBox(area)) continue
      if (!chunk || chunk.points.length >= 96) {
        chunk = { bounds: new T.Box3(), points: [] }
        chunks.push(chunk)
      }
      chunk.bounds.union(box)
      chunk.points.push(a.clone(), b.clone(), c.clone())
    }
  }
  function visit(m) {
    if (m === own || !m.visible) return
    for (const child of m.children) visit(child)
    if (!m.isMesh || m.material?.visible === false || m.material?.opacity === 0 || m.material?.colorWrite === false) return
    const g = m.userData.far || m.geometry
    if (!g.attributes?.position?.array?.length || g.index && !g.index.array?.length) return
    const lift = m.material?.shared && !m.material.defines?.RIGID_BODY
    if (m.isBatchedMesh) {
      for (let i = 0; i < m.instanceCount; i++) {
        if (m.at && (Math.abs(m.at[i * 2] - centre.x) > 80 || Math.abs(m.at[i * 2 + 1] - centre.z) > 80)) continue
        const id = m.getGeometryIdAt(i)
        m.getMatrixAt(i, matrix).premultiply(m.matrixWorld)
        m.getBoundingBoxAt(id, box).applyMatrix4(matrix)
        if (box.max.x < area.min.x || box.min.x > area.max.x || box.max.z < area.min.z || box.min.z > area.max.z) continue
        collect(g, matrix, m.getGeometryRangeAt(id), lift)
      }
      return
    }
    if (!g.boundingSphere) g.computeBoundingSphere()
    if (!g.boundingSphere) return
    for (let i = 0; i < (m.isInstancedMesh ? m.count : 1); i++) {
      if (m.isInstancedMesh) m.getMatrixAt(i, matrix).premultiply(m.matrixWorld)
      else matrix.copy(m.matrixWorld)
      sphere.copy(g.boundingSphere).applyMatrix4(matrix)
      if (sphere.intersectsBox(area)) collect(g, matrix, g.drawRange, lift)
    }
  }
  if (world) visit(world)
  const ray = new T.Ray(), hit = new T.Vector3()
  return (from, to) => {
    const distance = ray.direction.subVectors(to, from).length() - .08
    ray.origin.copy(from)
    ray.direction.normalize()
    for (const { bounds, points } of chunks) {
      if (!ray.intersectsBox(bounds)) continue
      for (let j = 0; j < points.length; j += 3) {
        if (!ray.intersectTriangle(points[j], points[j + 1], points[j + 2], false, hit)) continue
        const d = from.distanceTo(hit)
        if (d > .05 && d < distance) return true
      }
    }
    return false
  }
}

// The focus plane divides the foreground from the street behind the cast.
// Stop low rays above the paving. A roof across the bottom can miss every
// face, hence the second pass across the full picture.
export function obstruction(lens, aim, floor, targets, blocked, limit = Infinity) {
  const from = lens.position, p = new T.Vector3()
  let score = 0
  for (const target of targets) {
    p.copy(target).project(lens)
    if (Math.abs(p.x) > .96 || Math.abs(p.y) > .89 || Math.abs(p.z) > 1) score += 1000
    else if (blocked(from, target)) score += 100
    if (score >= limit) return score
  }
  // The actors stand upright. A tilted focus plane reaches behind their
  // heads into the facade (especially at a door). End at the vertical
  // plane through the action or at the focus depth, whichever comes first.
  const forward = aim.clone().sub(from)
  forward.y = 0
  const reach = forward.lengthSq(), along = new T.Vector3()
  const depth = p.copy(aim).project(lens).z
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
    p.set((x - 4.5) / 5, (y - 4.5) / 5, depth).unproject(lens)
    const distance = forward.dot(along.subVectors(p, from))
    if (distance > reach) p.lerp(from, 1 - reach / distance)
    if (p.y < floor + .35) p.lerp(from, (floor + .35 - p.y) / (from.y - p.y))
    if (blocked(from, p) && ++score >= limit) return score
  }
  return score
}
