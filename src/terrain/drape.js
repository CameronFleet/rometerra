// Graphics round (21 Dec 2026): big flat pieces that lie on the ground follow it.
// The terrain is added in the vertex shader (landscape.js relief), so a shape bends only where it has a corner: a
// 20 m slab over a dip floats above it, or cuts through a road. This splits the near-ground, upward-facing
// triangles whose edges leave the ground by more than TOL, halving those edges only. The choice is made edge by
// edge from its two ends, so neighbours always agree and no crack opens. Flat ground gets no extra triangles.
import { atOnce } from '../streaming/turns.js'
import * as T from '../streaming/three-core.js'
import { indexOf } from '../streaming/dense.js'
import { PLAN } from '../city/city-plan.js'
export const TOL = 0.03
// Metres: the height map's own step; on the bigger city's steep hills, pieces down to that size are split too.
const SHORT = PLAN ? 0.8 : 1.5
// Does this straight edge leave the ground? (Checked at its quarters.)
export function strays(ax, az, bx, bz, ground, tol = TOL) {
  const l = Math.hypot(bx - ax, bz - az)
  if (l < SHORT * 2) return false
  const a = ground(ax, az),
    b = ground(bx, bz)
  const n = Math.min(16, Math.max(4, Math.ceil(l / 3)))
  for (let i = 1; i < n; i++) {
    const t = i / n
    if (Math.abs(ground(ax + (bx - ax) * t, az + (bz - az) * t) - a - (b - a) * t) > tol) return true
  }
  return false
}
const step = (a) => (a.isInterleavedBufferAttribute ? a.data.stride : a.itemSize)
// Splits the mesh's geometry in place. Returns the triangles added. Non-indexed triangles only.
// `level(x0, z0, x1, z1)`, where given, says at once that the ground under a box is flat.
export function drape(mesh, ground, { top = 0.6, tol = TOL, level } = {}) {
  const g = mesh.geometry,
    pos = g?.attributes.position
  if (g?.index && g.userData.ground) return drapeShared(mesh, ground, top, tol, level)
  if (!pos || g.index || pos.isInterleavedBufferAttribute) return 0
  const p = pos.array,
    e = mesh.matrixWorld.elements
  const names = Object.keys(g.attributes),
    src = names.map((n) => g.attributes[n].array),
    w = names.map((n) => step(g.attributes[n])),
    out = names.map(() => []) // new vertices, appended
  const at = names.indexOf('position')
  const gone = [] // split triangles, overwritten by the first new ones
  let work
  const world = (v) => [e[0] * v[at][0] + e[4] * v[at][1] + e[8] * v[at][2] + e[12], e[2] * v[at][0] + e[6] * v[at][1] + e[10] * v[at][2] + e[14]]
  const mid = (a, b) => a.map((list, i) => list.map((n, j) => (n + b[i][j]) / 2))
  function split(a, b, c, depth) {
    const A = world(a),
      B = world(b),
      C = world(c)
    const cut = (P, Q) => depth < 9 && strays(P[0], P[1], Q[0], Q[1], ground, tol)
    const ab = cut(A, B),
      bc = cut(B, C),
      ca = cut(C, A)
    if (!ab && !bc && !ca) return work.push(a, b, c)
    const m = ab && mid(a, b),
      n = bc && mid(b, c),
      o = ca && mid(c, a),
      d = depth + 1
    if (m && n && o) split(a, m, o, d), split(m, b, n, d), split(o, n, c, d), split(m, n, o, d)
    else if (m && n) split(m, b, n, d), split(a, m, n, d), split(a, n, c, d)
    else if (n && o) split(o, n, c, d), split(a, b, n, d), split(a, n, o, d)
    else if (m && o) split(a, m, o, d), split(m, b, c, d), split(m, c, o, d)
    else if (m) split(a, m, c, d), split(m, b, c, d)
    else if (n) split(a, b, n, d), split(a, n, c, d)
    else split(a, b, o, d), split(o, b, c, d)
  }
  // Quick tests first, on the heights alone: this runs over six million triangles as the city loads.
  const upright = Math.abs(e[1]) + Math.abs(e[9]) < 1e-6
  const height = (i) => e[1] * p[i] + e[5] * p[i + 1] + e[9] * p[i + 2] + e[13]
  const limit = (top - e[13]) / e[5]
  const long = ((SHORT * 2) / Math.max(Math.hypot(e[0], e[2]), Math.hypot(e[8], e[10]), 1e-6)) ** 2
  for (let i = 0; i < p.length; i += 9) {
    if (upright ? p[i + 1] > limit || p[i + 4] > limit || p[i + 7] > limit : height(i) > top || height(i + 3) > top || height(i + 6) > top) continue
    const ux = p[i + 3] - p[i], uz = p[i + 5] - p[i + 2]
    const vx = p[i + 6] - p[i], vz = p[i + 8] - p[i + 2]
    const wx = vx - ux, wz = vz - uz
    if (ux * ux + uz * uz < long && vx * vx + vz * vz < long && wx * wx + wz * wz < long) continue // too small to bend
    // Lying flat (up or down), not a wall's foot.
    const uy = p[i + 4] - p[i + 1], vy = p[i + 7] - p[i + 1]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    if (Math.abs(ny) < 0.8 * Math.hypot(nx, ny, nz)) continue
    // Its corners on the map; copied out in full only when it has to be split.
    const ax = e[0] * p[i] + e[4] * p[i + 1] + e[8] * p[i + 2] + e[12], az = e[2] * p[i] + e[6] * p[i + 1] + e[10] * p[i + 2] + e[14]
    const bx = e[0] * p[i + 3] + e[4] * p[i + 4] + e[8] * p[i + 5] + e[12], bz = e[2] * p[i + 3] + e[6] * p[i + 4] + e[10] * p[i + 5] + e[14]
    const cx = e[0] * p[i + 6] + e[4] * p[i + 7] + e[8] * p[i + 8] + e[12], cz = e[2] * p[i + 6] + e[6] * p[i + 7] + e[10] * p[i + 8] + e[14]
    if (!strays(ax, az, bx, bz, ground, tol) && !strays(bx, bz, cx, cz, ground, tol) && !strays(cx, cz, ax, az, ground, tol)) continue
    const tri = [0, 1, 2].map((k) => names.map((_, a) => Array.from(src[a].subarray((i / 3 + k) * w[a], (i / 3 + k + 1) * w[a]))))
    work = []
    split(...tri, 0)
    gone.push(i / 3)
    for (const v of work) v.forEach((list, a) => out[a].push(...list))
  }
  if (!gone.length) return 0
  const count = pos.count,
    fresh = out[at].length / 3,
    total = count + fresh - gone.length * 3
  names.forEach((name, a) => {
    const old = g.attributes[name],
      next = new src[a].constructor(total * w[a])
    next.set(src[a])
    // The first new triangles take the places of the split ones; the rest go on the end.
    for (let t = 0; t < fresh / 3; t++) {
      const to = t < gone.length ? gone[t] : count + (t - gone.length) * 3
      for (let j = 0; j < 3 * w[a]; j++) next[to * w[a] + j] = out[a][t * 3 * w[a] + j]
    }
    g.setAttribute(
      name,
      old.isInterleavedBufferAttribute
        ? new T.InterleavedBufferAttribute(new T.InterleavedBuffer(next, w[a]), old.itemSize, old.offset, old.normalized)
        : new T.BufferAttribute(next, old.itemSize, old.normalized),
    )
  })
  if (!g.boundingSphere || g.boundingSphere.center.y < 5) g.boundingSphere = null // (landscape.js sets its own, with room for the hills)
  g.boundingBox = null
  return (total - count) / 3
}
// The same for a mesh with shared corners (dense.js), which has noted which of its parts lie near the ground: only
// those are tested. A new corner is shared by the triangles on both sides of the edge it halves.
function drapeShared(mesh, ground, top, tol, level) {
  const g = mesh.geometry,
    parts = g.userData.ground
  delete g.userData.ground
  if (!parts.length) return 0
  const names = Object.keys(g.attributes),
    src = names.map((n) => g.attributes[n].array),
    w = names.map((n) => step(g.attributes[n])),
    extra = names.map(() => []),
    at = names.indexOf('position'),
    p = src[at],
    count = g.attributes.position.count,
    index = g.index.array,
    e = mesh.matrixWorld.elements
  const value = (a, i, j) => (i < count ? src[a][i * w[a] + j] : extra[a][(i - count) * w[a] + j])
  const X = (i) => e[0] * value(at, i, 0) + e[4] * value(at, i, 1) + e[8] * value(at, i, 2) + e[12]
  const Z = (i) => e[2] * value(at, i, 0) + e[6] * value(at, i, 1) + e[10] * value(at, i, 2) + e[14]
  const [e0, e1, e2, , e4, e5, e6, , e8, e9, e10, , e12, e13, e14] = e
  const long = ((SHORT * 2) / Math.max(Math.hypot(e[0], e[2]), Math.hypot(e[8], e[10]), 1e-6)) ** 2
  const mids = new Map()
  let fresh = count
  function mid(a, b) {
    const k = a < b ? a * 16777216 + b : b * 16777216 + a
    let m = mids.get(k)
    if (m === undefined) {
      for (let n = 0; n < names.length; n++) for (let j = 0; j < w[n]; j++) extra[n].push((value(n, a, j) + value(n, b, j)) / 2)
      mids.set(k, (m = fresh++))
    }
    return m
  }
  const cut = (a, b) => strays(X(a), Z(a), X(b), Z(b), ground, tol)
  const out = [],
    gone = []
  function split(a, b, c, depth) {
    const ab = depth < 9 && cut(a, b),
      bc = depth < 9 && cut(b, c),
      ca = depth < 9 && cut(c, a)
    if (!ab && !bc && !ca) return out.push(a, b, c)
    const m = ab && mid(a, b),
      n = bc && mid(b, c),
      o = ca && mid(c, a),
      d = depth + 1
    if (ab && bc && ca) split(a, m, o, d), split(m, b, n, d), split(o, n, c, d), split(m, n, o, d)
    else if (ab && bc) split(m, b, n, d), split(a, m, n, d), split(a, n, c, d)
    else if (bc && ca) split(o, n, c, d), split(a, b, n, d), split(a, n, o, d)
    else if (ab && ca) split(a, m, o, d), split(m, b, c, d), split(m, c, o, d)
    else if (ab) split(a, m, c, d), split(m, b, c, d)
    else if (bc) split(a, b, n, d), split(a, n, c, d)
    else split(a, b, o, d), split(o, b, c, d)
  }
  for (let r = 0; r < parts.length; r += 2)
    for (let i = parts[r]; i < parts[r + 1]; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2]
      const px = p[a * 3], py = p[a * 3 + 1], pz = p[a * 3 + 2]
      const qx = p[b * 3], qy = p[b * 3 + 1], qz = p[b * 3 + 2]
      const rx = p[c * 3], ry = p[c * 3 + 1], rz = p[c * 3 + 2]
      const lift = top - e13
      if (e1 * px + e5 * py + e9 * pz > lift || e1 * qx + e5 * qy + e9 * qz > lift || e1 * rx + e5 * ry + e9 * rz > lift) continue
      const ux = qx - px, uz = qz - pz
      const vx = rx - px, vz = rz - pz
      const wx = vx - ux, wz = vz - uz
      if (ux * ux + uz * uz < long && vx * vx + vz * vz < long && wx * wx + wz * wz < long) continue // too small to bend
      const uy = qy - py, vy = ry - py
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
      if (ny * ny < 0.64 * (nx * nx + ny * ny + nz * nz)) continue
      const ax = e0 * px + e4 * py + e8 * pz + e12, az = e2 * px + e6 * py + e10 * pz + e14
      const bx = e0 * qx + e4 * qy + e8 * qz + e12, bz = e2 * qx + e6 * qy + e10 * qz + e14
      const cx = e0 * rx + e4 * ry + e8 * rz + e12, cz = e2 * rx + e6 * ry + e10 * rz + e14
      if (level?.(Math.min(ax, bx, cx), Math.min(az, bz, cz), Math.max(ax, bx, cx), Math.max(az, bz, cz))) continue
      if (!strays(ax, az, bx, bz, ground, tol) && !strays(bx, bz, cx, cz, ground, tol) && !strays(cx, cz, ax, az, ground, tol)) continue
      split(a, b, c, 0)
      gone.push(i)
    }
  if (!gone.length) return 0
  const list = new Uint32Array(index.length + out.length - gone.length * 3)
  list.set(index)
  for (let t = 0; t < out.length / 3; t++) {
    const to = t < gone.length ? gone[t] : index.length + (t - gone.length) * 3
    for (let j = 0; j < 3; j++) list[to + j] = out[t * 3 + j]
  }
  g.setIndex(indexOf(list, fresh))
  names.forEach((name, a) => {
    const old = g.attributes[name],
      next = new src[a].constructor(fresh * w[a])
    next.set(src[a])
    next.set(extra[a], count * w[a])
    g.setAttribute(
      name,
      old.isInterleavedBufferAttribute
        ? new T.InterleavedBufferAttribute(new T.InterleavedBuffer(next, w[a]), old.itemSize, old.offset, old.normalized)
        : new T.BufferAttribute(next, old.itemSize, old.normalized),
    )
  })
  if (!g.boundingSphere || g.boundingSphere.center.y < 5) g.boundingSphere = null
  g.boundingBox = null
  return out.length / 3 - gone.length
}
// Every static mesh of the city that has its own geometry (houses share theirs, and stand on levelled lots).
export const drapeScene = (...a) => atOnce(drapeSteps(...a))
export function* drapeSteps(root, ground, opts) {
  const uses = new Map()
  root.updateMatrixWorld(true)
  root.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh && o.geometry) uses.set(o.geometry, uses.has(o.geometry) ? null : o)
  })
  let added = 0
  yield
  for (const [g, o] of uses)
    if (o && g.attributes.position?.count >= 6 && !o.userData.person && !o.material?.defines?.RIGID_BODY) {
      added += drape(o, ground, opts)
      yield
    }
  for (const g of uses.keys()) delete g.userData.ground
  return added
}
