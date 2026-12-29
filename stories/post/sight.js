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
      if (lift !== 0) p.y += lift ?? elevation(p.x, p.z)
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
    // The bath vaults cast shafts of sunlight through the towel rail.
    // Their additive cylinders brighten the cloth without hiding it.
    if (m.geometry.type === 'CylinderGeometry' && m.material?.blending === T.AdditiveBlending && !m.material.depthWrite) return
    const g = m.userData.far || m.geometry
    if (!g.attributes?.position?.array?.length || g.index && !g.index.array?.length) return
    // landscape.relief displaces ordinary signs and shop canopies too.
    // Level buildings take a single sample at the origin of the model.
    const flags = m.material?.defines
    const origin = m.matrixWorld.elements
    const lift = flags?.RIGID_BODY ? 0 : flags?.LEVEL_BODY ? elevation(origin[12], origin[14]) : null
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
      if (lift == null) sphere.center.y = centre.y + 1 // only x/z are known before relief
      else sphere.center.y += lift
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

const up = new T.Vector3(0, 1, 0)
export function chooseView(blocked, aim, eye, floor, targets, aspect, room) {
  const frontal = room === 'capitol' || room === 'baths'
  const fov = 49
  const base = eye.clone().sub(aim)
  const field = scale => 360 / Math.PI * Math.atan(Math.tan(fov * Math.PI / 360) / scale)
  // Stay at the foot of the stair even as people move on the landing.
  if (room === 'loom') return { turn: 0, rise: 0, scale: 1, fov }
  // In portrait look straight along the mosaic, just inside the door.
  // The previous street frame can still show a roof when we compose.
  if (room === 'baths' && aspect < .8) {
    const scale = 5.55 / base.length()
    return { turn: 0, rise: 0, scale, fov: field(scale) }
  }
  const lens = new T.PerspectiveCamera(fov, aspect, 1, 470)
  let best, fewest = Infinity
  // Keep a frontal angle for hand work. If the road is narrow, bring
  // the lens inside the obstruction before trying the reverse angle.
  const moves = [[1, 0], [.68, 0], [.48, 0], [1, .44], [.68, .44], [.48, .44], [1, 1.2], [.6, 1.2], [.46, 3], [.68, 5], [.55, 10], [.39, 7], [.4, 1.2], [.36, .44]]
  if (room === 'baths') {
    moves.length = 0
    for (const metres of [4.6, 4.1, 3.7, 3.3]) for (const rise of [0, .36, .85])
      moves.push([metres / base.length(), rise])
  } else if (frontal && aspect < .8) moves.unshift([.58, 0])
  for (const [scale, rise] of moves) {
    lens.fov = field(scale)
    lens.updateProjectionMatrix()
    for (const turn of [0, -.44, .44, -.85, .85, -1.3, 1.3, -1.8, 1.8, -2.5, 2.5, Math.PI]) {
      // Pegs and bundles face the positive local Z side of the room.
      if (frontal && Math.abs(turn) > .44) continue
      const v = base.clone().applyAxisAngle(up, turn)
      v.y += rise * base.length()
      v.setLength(base.length() * scale)
      lens.position.copy(aim).add(v)
      lens.lookAt(aim)
      lens.updateMatrixWorld()
      const score = obstruction(lens, aim, floor, targets, blocked, fewest)
      if (score < fewest) {
        fewest = score
        best = { turn, rise, scale, fov: lens.fov }
      }
      if (score <= 5) return best
    }
  }
  return best
}

export function positionEye(aim, eye, { turn, rise, scale }) {
  const v = eye.sub(aim), range = v.length()
  v.applyAxisAngle(up, turn)
  v.y += rise * range
  return v.setLength(range * scale).add(aim)
}
