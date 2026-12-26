// M3 trim (22 Dec 2026): the city's geometry with shared corners. Three arrays grow as pieces are added (no number
// lists: those took twice the memory while loading), and each mesh leaves with an index, so a box keeps 24 corners
// (one per face it belongs to) instead of 36, and a rock 60 instead of 108. The triangles, their order and their
// colours are exactly what they were.
//   Where the sun's shadow box never reaches, a corner's normal is never used (the light takes each face's own slope
// from the screen), so there the faces share corners too: 8 for a box, 20 for a rock. `share(true)` says so.
import * as T from './three-core.js'

let pos = new Float32Array(3 << 16),
  colour = new Uint8Array(4 << 16),
  index = new Uint32Array(3 << 17),
  count = 0, // corners
  used = 0, // index entries
  ground = [], // [first, end) index entries of parts that may need draping (drape.js)
  shared = false,
  sunlit = false // some of this mesh's corners need a true normal
export const share = (on) => (shared = on)
// The city is built: the bench had grown to its largest mesh (15 MB), and is not needed again.
export function clear() {
  pos = new Float32Array(0)
  colour = new Uint8Array(0)
  index = new Uint32Array(0)
}
export const corners = () => count
export const entries = () => used
// Forget what has been drawn since the last mesh (streaming: that piece's geometry was baked, stream-baked.js).
export function drop() {
  count = used = 0
  sunlit = false
  ground = []
}
export const positions = () => pos
const grow = (a, n) => {
  if (n <= a.length) return a
  const b = new a.constructor(Math.max(n, a.length * 2, 1 << 16))
  b.set(a)
  return b
}
function room(c, i) {
  if (!shared) sunlit = true
  pos = grow(pos, (count + c) * 3)
  colour = grow(colour, (count + c) * 4)
  index = grow(index, used + i)
}
const byte = (v) => Math.min(255, v * 255 + 0.5) | 0
// A shape's plain triangles (xyz floats) as corners and an index: one corner for each face it is on, or one for all.
export function weld(p) {
  const key = (...v) => v.map((n) => Math.round(n * 1e4) || 0).join()
  const make = (faces) => {
    const seen = new Map(),
      at = [],
      idx = []
    for (let i = 0; i < p.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map((k) => new T.Vector3(p[i + k], p[i + k + 1], p[i + k + 2]))
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
      for (const v of [a, b, c]) {
        const k = key(v.x, v.y, v.z, ...(faces ? [n.x / 10, n.y / 10, n.z / 10] : []))
        if (!seen.has(k)) seen.set(k, at.length / 3), at.push(v.x, v.y, v.z)
        idx.push(seen.get(k))
      }
    }
    return { at: new Float32Array(at), idx: new Uint32Array(idx) }
  }
  const size = [0, 1, 2].map((k) => {
    let a = Infinity, b = -Infinity
    for (let i = k; i < p.length; i += 3) (a = Math.min(a, p[i])), (b = Math.max(b, p[i]))
    return b - a
  })
  return { apart: make(true), shared: make(false), size }
}
// Only parts near the ground and over 60 cm across can need splitting; a mesh is never scaled up more than five times.
const LOW = 2,
  WIDE = 0.6
function low(from, to) {
  if (ground.length && ground[ground.length - 1] === from) ground[ground.length - 1] = to
  else ground.push(from, to)
}
export function part(w8, x, y, z, w, h, d, c, q) {
  const { at, idx } = shared ? w8.shared : w8.apart,
    n = at.length / 3
  room(n, idx.length)
  const r = byte(c.r), g = byte(c.g), b = byte(c.b)
  let o = count * 3, k = count * 4, foot = Infinity
  for (let i = 0; i < at.length; i += 3) {
    let u = at[i] * w, v = at[i + 1] * h, t = at[i + 2] * d
    if (q) {
      const ax = 2 * (q.y * t - q.z * v), ay = 2 * (q.z * u - q.x * t), az = 2 * (q.x * v - q.y * u)
      const e = u + q.w * ax + q.y * az - q.z * ay, f = v + q.w * ay + q.z * ax - q.x * az
      t += q.w * az + q.x * ay - q.y * ax
      u = e
      v = f
    }
    v += y
    if (v < foot) foot = v
    pos[o++] = x + u
    pos[o++] = v
    pos[o++] = z + t
    colour[k++] = r
    colour[k++] = g
    colour[k++] = b
    colour[k++] = 0
  }
  for (let i = 0; i < idx.length; i++) index[used + i] = count + idx[i]
  if (foot < LOW && Math.abs(w) * w8.size[0] + Math.abs(h) * w8.size[1] + Math.abs(d) * w8.size[2] > WIDE) low(used, used + idx.length)
  count += n
  used += idx.length
}
// Loose triangles, nine floats each (a list, or one more set of corners each time), all of one colour.
export function loose(list, c, wide = true) {
  const n = list.length / 3
  room(n, n)
  pos.set(list, count * 3)
  for (let i = 0; i < n; i++) {
    const k = (count + i) * 4
    colour[k] = byte(c.r)
    colour[k + 1] = byte(c.g)
    colour[k + 2] = byte(c.b)
    colour[k + 3] = 0
    index[used + i] = count + i
  }
  if (wide) low(used, used + n)
  count += n
  used += n
}
// A leaf: one triangle, its corners in three shades of one colour (sprouts.js).
export function leaf(p, q, r, c, ...shades) {
  room(3, 3)
  ;[p, q, r].forEach((v, i) => {
    pos.set(v, count * 3)
    const s = shades[i], k = count * 4
    colour[k] = byte(c.r * s)
    colour[k + 1] = byte(c.g * s ** 1.08)
    colour[k + 2] = byte(c.b * s ** 1.18)
    colour[k + 3] = 0
    index[used++] = count++
  })
}
// A piece made once (yards-models.js), set down at (x, z) and turned; side -1: mirrored; paints: what its cloth is dyed.
export function stamp(m, x, y, z, yaw, side = 1, paints = null) {
  const { at, col, slot, idx } = shared ? m.shared : m.apart,
    n = slot.length, c = Math.cos(yaw), s = Math.sin(yaw), from = used
  room(n, idx.length)
  for (let i = 0; i < n; i++) {
    const u = at[i * 3] * side, v = at[i * 3 + 2], o = (count + i) * 3, k = (count + i) * 4, p = paints && paints[slot[i]]
    pos[o] = x + u * c + v * s
    pos[o + 1] = y + at[i * 3 + 1]
    pos[o + 2] = z - u * s + v * c
    for (let j = 0; j < 3; j++) colour[k + j] = byte(col[i * 3 + j] * (p ? p[j] : 1))
    colour[k + 3] = 0
  }
  // (Mirrored, the faces are written the other way round, so that they still look outward.)
  for (let i = 0; i < idx.length; i += 3) {
    index[used++] = count + idx[i]
    index[used++] = count + idx[i + (side < 0 ? 2 : 1)]
    index[used++] = count + idx[i + (side < 0 ? 1 : 2)]
  }
  if (m.flat) low(from, used)
  count += n
}
// A closed bay from its four lower and four upper corners [x, y, z] (art.js wedge). Where its top may be warped, the two
// halves of a face have their own corners, as they lean differently.
const FACES = [[4, 5, 6, 7], [3, 2, 1, 0], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
const HALVES = [0, 1, 2, 0, 2, 3]
const bays = [true, false].map((flat) => ({
  from: FACES.flatMap((f) => (flat ? f : HALVES.map((i) => f[i]))),
  idx: Uint32Array.from(FACES.flatMap((_, n) => HALVES.map((i, k) => (flat ? n * 4 + i : n * 6 + k)))),
}))
const EIGHT = { from: [0, 1, 2, 3, 4, 5, 6, 7], idx: Uint32Array.from(FACES.flatMap((f) => HALVES.map((i) => f[i]))) }
export function bay(below, above, c, flat) {
  const { from, idx } = shared ? EIGHT : bays[flat ? 0 : 1],
    n = from.length
  room(n, idx.length)
  const r = byte(c.r), g = byte(c.g), b = byte(c.b)
  for (let i = 0; i < n; i++) {
    pos.set(from[i] < 4 ? below[from[i]] : above[from[i] - 4], (count + i) * 3)
    const k = (count + i) * 4
    colour[k] = r
    colour[k + 1] = g
    colour[k + 2] = b
    colour[k + 3] = 0
  }
  for (let i = 0; i < idx.length; i++) index[used + i] = count + idx[i]
  low(used, used + idx.length)
  count += n
  used += idx.length
}
// Three's own bounds and scale read every corner through a getter; these read the array. The answers are the same.
class Shared extends T.BufferGeometry {
  computeBoundingBox() {
    const p = this.attributes.position.array,
      { min, max } = (this.boundingBox ??= new T.Box3())
    let a = Infinity, b = Infinity, c = Infinity, A = -Infinity, B = -Infinity, C = -Infinity
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2]
      if (x < a) a = x
      if (x > A) A = x
      if (y < b) b = y
      if (y > B) B = y
      if (z < c) c = z
      if (z > C) C = z
    }
    min.set(a, b, c)
    max.set(A, B, C)
  }
  computeBoundingSphere() {
    if (!this.boundingBox) this.computeBoundingBox()
    const p = this.attributes.position.array,
      s = (this.boundingSphere ??= new T.Sphere()),
      { x, y, z } = this.boundingBox.getCenter(s.center)
    let most = 0
    for (let i = 0; i < p.length; i += 3) {
      const d = (p[i] - x) ** 2 + (p[i + 1] - y) ** 2 + (p[i + 2] - z) ** 2
      if (d > most) most = d
    }
    s.radius = Math.sqrt(most)
  }
  scale(x, y, z) {
    const p = this.attributes.position.array,
      n = this.attributes.normal.data.array
    for (let i = 0; i < p.length; i += 3) {
      p[i] *= x
      p[i + 1] *= y
      p[i + 2] *= z
    }
    for (let i = 0; i < n.length; i += 4) {
      const a = n[i] / x, b = n[i + 1] / y, c = n[i + 2] / z,
        l = 127 / Math.hypot(a, b, c)
      n[i] = Math.round(a * l)
      n[i + 1] = Math.round(b * l)
      n[i + 2] = Math.round(c * l)
    }
    this.boundingBox = this.boundingSphere = null
    return this
  }
}
// The mesh's geometry, and an empty bench for the next one.
export function finish() {
  const g = new Shared(),
    p = pos.slice(0, count * 3),
    normal = new Int8Array(count * 4)
  // (Never none at all: a shader that makes one unit long would divide by nothing.)
  if (!sunlit) for (let i = 1; i < normal.length; i += 4) normal[i] = 127
  else for (let i = 0; i < used; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3
    const ux = p[c] - p[b], uy = p[c + 1] - p[b + 1], uz = p[c + 2] - p[b + 2]
    const vx = p[a] - p[b], vy = p[a + 1] - p[b + 1], vz = p[a + 2] - p[b + 2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz)
    if (!l) continue
    const x = ((nx / l) * 127 + 127.5 | 0) - 127, y = ((ny / l) * 127 + 127.5 | 0) - 127, z = ((nz / l) * 127 + 127.5 | 0) - 127
    for (let j = i; j < i + 3; j++) {
      const k = index[j] * 4
      normal[k] = x
      normal[k + 1] = y
      normal[k + 2] = z
    }
  }
  const four = (array) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(array, 4), 3, 0, true)
  g.setAttribute('position', new T.BufferAttribute(p, 3))
  g.setAttribute('color', four(colour.slice(0, count * 4)))
  g.setAttribute('normal', four(normal))
  g.setIndex(indexOf(index.subarray(0, used), count))
  g.userData.ground = ground
  count = used = 0
  sunlit = false
  ground = []
  return g
}
// Two bytes an entry where the corners allow it (65535 itself is reserved by the GPU).
export const indexOf = (list, corners) => new T.BufferAttribute(corners < 65535 ? Uint16Array.from(list) : Uint32Array.from(list), 1)
