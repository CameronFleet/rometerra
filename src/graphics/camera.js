// Collision uses the same triangles and terrain displacement as the renderer.
// Build small spatial hashes on demand. Keep only recently visited structures.
import * as T from 'three'
import { elevation } from '../map/geography.js'
import { uAt, vAt } from '../landmarks/great.js'
import { objects, venues, shopAt, sites, walkable } from '../city/world.js'

const halls = objects.filter((o) => venues[o.kind])
export function roomAt(p) {
  const shop = shopAt(p)
  if (shop) return shop
  for (let i = 0; i < halls.length; i++) { // (asked for every step of every walk as the city loads: it makes nothing that has to be cleared away)
    const o = halls[i]
    if (Math.abs(o.x - p.x) + Math.abs(o.z - p.z) > o.width + o.depth) continue
    if (o.landmark?.great) {
      if (o.landmark.room(uAt(o.landmark, p.x, p.z), vAt(o.landmark, p.x, p.z))) return o
      continue
    }
    const x = p.x - o.x, z = p.z - o.z, c = o.style ? Math.cos(o.yaw) : 1, s = o.style ? Math.sin(o.yaw) : 0,
      a = o.style ? x * c - z * s : x, b = o.style ? x * s + z * c : z
    const u = Math.abs((2 * a) / o.width),
      v = Math.abs((2 * b) / o.depth)
    if (u > 1 || v > 1) continue
    if ((o.style === 'colosseum' || o.style === 'castrense' || o.style === 'hearth') && u * u + v * v > 1.02) continue
    return o
  }
}
// Most plans face their door along local +Z. Wide, transverse halls have
// their processional axis along X. Round plans keep the sanctuary in view.
export function arrival(room) {
  const kind = room.kind,
    style = room.style
  const alongX = (room.width ?? room.w) > (room.depth ?? room.d)
  const axis = (room.yaw || 0) + (alongX ? Math.PI / 2 : 0)
  if (style === 'colosseum') return [room.yaw + 0.24, 0.24, 23]
  if (kind === 'aemilia') return [(room.yaw || 0) + Math.PI / 2, 0.218, 19]
  if (kind === 'curia') return [room.yaw || 0, 0.222, 17]
  if (kind === 'baths') return [0, 0.275, 25]
  if (room.type === 'shop') return [room.yaw || 0, 0.52, 23] // (from the street side, and from high enough that the counter is seen over his head)
  if (style === 'temple' || style === 'hearth') return [room.yaw, 0.2, 18]
  if (style === 'pantheon') return [room.yaw + 0.08, 0.33, 18]
  if (['diocletian', 'caracalla', 'constantine', 'bath', 'titus', 'trajan'].includes(style))
    return [axis, 0.085, 25]
  if (kind === 'theatre') return [1.41, 0.26, 25]
  return [axis, 0.235, 22]
}
// Cull a whole moving figure before its face or shoulder crosses the lens.
// Use a wider corridor in the foreground and test height for overhead views.
export function sightline(p, eye, camera, focusHeight = 1.3) {
  const dx = eye.x - p.x,
    dz = eye.z - p.z
  const span = Math.max(0.001, Math.hypot(dx, dz))
  const xAxis = dx / span,
    zAxis = dz / span,
    base = elevation(p.x, p.z) + focusHeight
  const halfView = camera ? Math.tan((camera.fov * Math.PI) / 360) * camera.aspect : 0
  return (x, z, radius = 0.64, height = 2.75) => {
    const along = (x - p.x) * xAxis + (z - p.z) * zAxis
    const depth = span - along
    // Catch faces just outside the centre ray, including actors level
    // with the player whose shoulders would be cropped by a portrait edge.
    if (camera && depth > -radius && depth < 9.8 && eye.y - elevation(p.x, p.z) < height + 1.1) {
      const side = Math.abs((x - p.x) * zAxis - (z - p.z) * xAxis)
      if (side < radius + 1.1 && depth < radius + 1.15) return true
      if (Math.abs(side - depth * halfView) < radius + 0.24) return true
    }
    if (along <= 0 || depth < -radius) return false
    const lateral = Math.abs((x - p.x) * zAxis - (z - p.z) * xAxis)
    const foreground = depth < 4.8 || (depth < 8.3 && along > span / 3)
    if (lateral > radius + (foreground ? 2.55 : 0.41)) return false
    return base + ((eye.y - base) * Math.max(0, along - radius)) / span < elevation(x, z) + height
  }
}
export const roomName = (o) =>
  o?.kind === 'colosseum' ? 'Colosseum' : o?.name || sites[o?.kind]?.name.split(' · ')[0]
const cell = (x) => Math.floor(x / 4)
const A = new T.Vector3(),
  B = new T.Vector3(),
  C = new T.Vector3(),
  hit = new T.Vector3()
export function index(m) {
  const grid = new Map(),
    shape = m.hull || m.userData.far || m.geometry, // (a shop's room goes by its plain hull: room-kit.js; a streamed building keeps only its distant version on this side: stream.js)
    positions = shape.attributes.position
  // Every triangle's three corners in full, though the mesh may share them (dense.js).
  const list = shape.index,
    n = list ? list.count : positions.count
  const v = new Float32Array(n * 3)
  m.updateWorldMatrix(true, false)
  for (let i = 0; i < n; i++) {
    A.fromBufferAttribute(positions, list ? list.getX(i) : i).applyMatrix4(m.matrixWorld)
    A.y += elevation(A.x, A.z)
    A.toArray(v, 3 * i)
  }
  for (let i = 0; i < v.length; i += 9) {
    if (Math.max(v[i + 1], v[i + 4], v[i + 7]) < 0.3) continue
    const x0 = cell(Math.min(v[i], v[i + 3], v[i + 6])),
      x1 = cell(Math.max(v[i], v[i + 3], v[i + 6]))
    const z0 = cell(Math.min(v[i + 2], v[i + 5], v[i + 8])),
      z1 = cell(Math.max(v[i + 2], v[i + 5], v[i + 8]))
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const key = x + z * 1024
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(i)
      }
  }
  return { grid, v }
}

const ray = new T.Ray()
function trace({ grid, v }, origin, end, margin) {
  const d = origin.distanceTo(end)
  if (d < 0.01) return Infinity
  ray.origin.copy(origin)
  ray.direction.subVectors(end, origin).divideScalar(d)
  let best = Infinity
  const n = Math.ceil(d)
  // Include the cells either side of diagonal crossings.
  let last = -Infinity
  for (let j = 0; j <= n; j++) {
    const u = (j / n) * (d + margin)
    const x = cell(origin.x + u * ray.direction.x),
      z = cell(origin.z + u * ray.direction.z)
    const key = x + 1024 * z
    if (last === key) continue
    function test(key) {
      const ids = grid.get(key)
      if (!ids) return
      for (const i of ids) {
        if (
          ray.intersectTriangle(A.fromArray(v, i), B.fromArray(v, i + 3), C.fromArray(v, i + 6), false, hit)
        ) {
          const t = origin.distanceTo(hit)
          if (t <= d + margin && t < best) best = t
        }
      }
    }
    test(key)
    if (Math.abs(last - key) === 1023 || Math.abs(last - key) === 1025) {
      test(last + Math.sign(last - key) * (Math.abs(last - key) === 1023 ? 1 : -1))
      test(key - Math.sign(last - key) * (Math.abs(last - key) === 1023 ? 1 : -1))
    }
    last = key
  }
  return best
}

// An eye can be inside a thick pier even if the nearest face has been cut.
// Count signed exits up to the sky and leave the near-plane corners clear.
const triangle = new T.Triangle(A, B, C)
const normal = new T.Vector3()
function clearLens({ grid, v }, eye) {
  const x = cell(eye.x),
    z = cell(eye.z)
  ray.origin.copy(eye)
  ray.direction.set(0.000013, 1, 0.000017)
  let winding = 0
  for (let i = cell(eye.x - 0.18); i <= cell(eye.x + 0.18); i++)
    for (let j = cell(eye.z - 0.18); j <= cell(eye.z + 0.18); j++) {
      const ids = grid.get(i + j * 1024)
      if (!ids) continue
      for (const k of ids) {
        A.fromArray(v, k)
        B.fromArray(v, k + 3)
        C.fromArray(v, k + 6)
        if (Math.max(A.y, B.y, C.y) < eye.y - 0.18) continue
        if (i === x && j === z && ray.intersectTriangle(A, B, C, false, hit))
          winding += Math.sign(triangle.getNormal(normal).dot(ray.direction))
        if (
          Math.min(A.y, B.y, C.y) < eye.y + 0.18 &&
          triangle.closestPointToPoint(eye, hit).distanceToSquared(eye) < 0.18 ** 2
        )
          return false
      }
    }
  return winding <= 0
}

// A building's material as it is while the lens cuts a slice off it.
function sliced(material) {
  const m = material.clone()
  m.clipIntersection = true
  m.clippingPlanes = [new T.Plane(), new T.Plane(new T.Vector3(0, -1, 0), 0.38)]
  return m
}
const slices = (o) => !o.house && (o.door || o.shell || o.k === 'theatre' || o.k === 'stage' || o.bay)
// For ready.js: [mesh, its material once sliced], one for each material.
export function slicedKinds(cut) {
  const seen = new Set()
  return cut.filter((o) => slices(o) && o.mesh && !o.mesh.material.clippingPlanes && !seen.has(o.mesh.material) && seen.add(o.mesh.material)).map((o) => [o.mesh, sliced(o.mesh.material)])
}
export function architectureCamera(cut) {
  const buildings = cut.filter(slices)
  const cache = new Map()
  const clipped = new Set()
  function get(m) {
    if (cache.has(m)) return cache.get(m)
    if (cache.size >= 12) cache.delete(cache.keys().next().value)
    const data = index(m)
    cache.set(m, data)
    return data
  }
  function section(o, origin, axis, depth, indoor = false) {
    const mesh = o.mesh
    if (!mesh.material.clippingPlanes) {
      mesh.material = sliced(mesh.material)
    }
    // Retain the walkable floor while indoors. Outdoors, slice heavy
    // skirting with the foreground wall so a thin strip cannot survive.
    mesh.material.clippingPlanes[1].constant = elevation(o.x, o.z) + (indoor ? 0.38 : 0.025)
    const plane = mesh.material.clippingPlanes[0]
    plane.normal.copy(axis).negate()
    plane.constant = axis.dot(origin) + depth
    clipped.add(o)
  }
  const axis = new T.Vector3(),
    from = new T.Vector3(),
    to = new T.Vector3()
  const requested = new T.Vector3(),
    lastEye = new T.Vector3()
  let previous = 0,
    px,
    pz,
    settled = false
  function resolve(p, eye, ease) {
    if (settled && p.x === px && p.z === pz && requested.distanceToSquared(eye) < 1e-8) {
      eye.copy(lastEye)
      return
    }
    px = p.x
    pz = p.z
    requested.copy(eye)
    for (const o of clipped) o.mesh.material.clippingPlanes[0].constant = 10000
    clipped.clear()
    const origin = new T.Vector3(p.x, elevation(p.x, p.z) + 1.55, p.z)
    const length = eye.distanceTo(origin)
    axis.subVectors(eye, origin).normalize()
    const near = buildings.filter(
      (o) => Math.abs(o.x - p.x) <= o.w / 2 + length + 3 && Math.abs(o.z - p.z) <= o.d / 2 + length + 3,
    )
    // Probe the lens edges and sightlines from both shoulders, head and waist.
    const span = Math.hypot(axis.x, axis.z) || 1
    function first(data, target) {
      let t = trace(data, origin, target, 0.32)
      for (const side of [-1, 1]) {
        from.set(origin.x + (side * 0.19 * axis.z) / span, origin.y, origin.z - (side * 0.19 * axis.x) / span)
        to.subVectors(from, origin).add(target)
        t = Math.min(t, trace(data, from, to, 0.32))
        from.set(origin.x, origin.y + side * 0.78, origin.z)
        to.copy(target)
        to.y += side * 0.18
        t = Math.min(t, trace(data, from, to, 0.32))
      }
      return t
    }
    let limit = length
    for (const o of near) {
      const t = first(get(o.mesh), eye)
      if (t < Infinity) limit = Math.min(limit, Math.max(0, t - 0.44))
    }
    // Leave elbow room when pinned to a wall. The short section only removes
    // masonry behind the courier, retaining the floor, ceiling and opposite wall.
    const desired = limit < 3.15 ? Math.min(length, 3.15) : limit
    previous = !previous || ease === 1 ? desired : Math.min(desired, previous + (desired - previous) * ease)
    eye.copy(origin).addScaledVector(axis, previous)
    const free = () => {
      const h = eye.y - elevation(eye.x, eye.z)
      return (
        h > 0.28 &&
        (h > 2.35 || walkable(Math.round(eye.x), Math.round(eye.z))) &&
        near.every((o) => clearLens(get(o.mesh), eye))
      )
    }
    let adjusted = false
    if (!free()) {
      adjusted = true
      // Find air along the same bearing first. With the cavea directly
      // behind us, follow the rake upwards until the lens clears the seats.
      search: for (let step = 0; step <= 10; step++) {
        for (const delta of [0, -0.42, 0.42, -0.84, 0.84, 1.26, 1.68]) {
          eye.copy(origin).addScaledVector(axis, previous + delta)
          eye.y += step * 0.46
          if (free()) break search
        }
      }
      if (!free()) {
        eye.copy(origin)
        for (let d = previous; d > 0.1; d -= 0.12) {
          eye.copy(origin).addScaledVector(axis, d)
          if (free()) break
        }
      }
      axis.subVectors(eye, origin).normalize()
    }
    if (limit <= 3.15 || adjusted)
      for (const o of near)
        if (first(get(o.mesh), eye) < Infinity)
          section(o, origin, axis, -0.05 - 0.85 * Math.abs(axis.y), true)

    settled = Math.abs(desired - previous) < 1e-4
    lastEye.copy(eye)
  }
  return {
    resolve,
    section,
    buildings,
    reset() {
      settled = false
      previous = 0
      for (const o of clipped) o.mesh.material.clippingPlanes[0].constant = 10000
      clipped.clear()
    },
  }
}
