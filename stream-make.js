// Streaming spike: one square of open ground as geometry, in pages of a fixed size. Runs in the worker (or, to compare,
// on the page: ?make=main). The shapes are dense.js's and yards-draw.js's own, so the result is what landscape.js draws.
import * as T from './three-core.js'
import * as bench from './dense.js'
import { drape } from './drape.js'
import { contour, elevation, level } from './geography.js'
import { drawYard, drawPath } from './yards-draw.js'
import { PLAN } from './city-plan.js'
import { sprout, SPROUTS } from './sprouts.js'
import { SPROUT, OP, YARD, WAY, LOT, TREE, KIND } from './stream-plan.js'
export const CORNERS = 4096, // a page's corners (16 bytes each) and index entries
  ENTRIES = 18432
export const setGround = (bytes) => contour.set(bytes)
const sunless = (x, z, r) => Math.abs(0.603 * x + 0.798 * z) - r > 190 || Math.abs(0.636 * x - 0.48 * z) - r > 300 // art.js
const flat = (g) => (g.index ? g.toNonIndexed() : g).attributes.position.array
const open = () => {
  const g = new T.BoxGeometry().toNonIndexed(), n = g.attributes.normal, p = g.attributes.position, keep = []
  for (let i = 0; i < p.count; i++) if (n.getY(i) > -0.5) keep.push(p.getX(i), p.getY(i), p.getZ(i))
  return keep
}
const lid = [-0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5]
const gable = () => {
  const L = [-0.5, 0], R = [0.5, 0], P = [0, 1], f = (q) => [...q, 0.5], b = (q) => [...q, -0.5]
  return [f(L), f(R), f(P), b(R), b(L), b(P), f(R), b(R), b(P), f(R), b(P), f(P), b(L), f(L), f(P), b(L), f(P), b(P), b(L), b(R), f(R), b(L), f(R), f(L)].flat()
}
const makers = {
  box: () => flat(new T.BoxGeometry()), slab: open, prism: gable, lid: () => lid,
  rock: () => flat(new T.DodecahedronGeometry(1)), blob: () => flat(new T.OctahedronGeometry(1)),
}
const shapes = new Map(), colours = new Map(), turn = new T.Quaternion(), euler = new T.Euler()
const colour = (hex) => colours.get(hex) || (colours.set(hex, new T.Color(hex)), colours.get(hex))
function shape(id, x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0) {
  if (!shapes.has(id)) shapes.set(id, bench.weld(makers[id] ? makers[id]() : flat(new T.CylinderGeometry(+id.split(':')[1], 1, 1, +id.split(':')[0]))))
  const turned = rz || ry || rx
  if (turned) turn.setFromEuler(euler.set(rx, ry, rz, 'YXZ'))
  bench.part(shapes.get(id), x, y, z, w, h, d, colour(c), turned ? turn : null)
}
const leaf = (p, q, r, c, ...shades) => bench.leaf(p, q, r, colour(c), ...shades)
const kit = {
  grown: !!PLAN, // its garden plots are planted by plants.js
  sprout: PLAN && ((...a) => sprout(...a, leaf)),
  box: (x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0) => shape(rz || rx || y - h / 2 > 0.06 ? 'box' : 'slab', x, y, z, w, h, d, c, rz, ry, rx),
  prism: (x, y, z, w, h, d, c, ry = 0) => shape('prism', x, y, z, w, h, d, c, 0, ry),
  rock: (x, y, z, w, h, d, c, r = 0, a = 0) => shape('rock', x, y, z, w, h, d, c, r, a),
  cyl: (x, y, z, r, h, c, n = 12, k = 1, rot = 0, a = 0, tilt = 0) => shape(n + ':' + k, x, y, z, r, h, r, c, rot, a, tilt),
}
const NAMES = ['box', 'slab', 'prism', 'rock']
// The distant version of a square: what still reads at 150 m and more (its ground, crowns, roofs), in a tenth of the corners.
const FAR = {
  garden: (y, B) => (B(0, 0.12, 0, y.w, 0.3, y.d, 0x9a8f62), B(0, 0.3, 0.1, y.w - 1.6, 0.2, y.d - 1.4, PLAN ? 0x8a6a48 : 0x7f9450)),
  shed: (y, B) => (B(0, 0.9, 0, 2.7, 1.9, 2.1, 0xb99b73), B(0, 2.02, 0.05, 3.1, 0.14, 2.7, 0xc67446, 0.16)),
  stall: (y, B) => (B(0, 0.45, 0.2, 2.5, 0.9, 0.8, 0x9a7650), B(0, 2.3, 0, 2.8, 0.07, 2, 0xd0a070, 0.16)),
  cart: (y, B) => B(0, 0.8, 0, 1.7, 0.5, 0.95, 0x9a7650),
  timber: (y, B) => B(0, 0.36, 0, 2.3, 0.6, 0.8, 0xb08a5e),
  line: (y, B) => B(0, 1.5, 0, 3.6, 0.8, 0.04, 0xdcc0a0),
  well: (y, B) => B(0, 0.45, 0, 1.6, 0.9, 1.6, 0xb8aa86),
  jars: (y, B) => B(0, 0.3, 0, 1.4, 0.6, 0.7, 0xb86a44),
  weeds() {},
}
export function make(area, far = false) {
  const { ops, yards, ways, lots, trees, x, z, size } = area
  bench.share(sunless(x + size / 2, z + size / 2, size * 0.83))
  const trunks = [] // [first corner, end, tree]
  if (far) {
    bench.share(true)
    for (let i = 0; i < lots.length; i += LOT) shape('lid', lots[i], -0.073, lots[i + 1], lots[i + 2], 0.15, lots[i + 3], 0xe1be91, 0, lots[i + 4])
    for (let i = 0; i < ways.length; i += WAY) {
      const [a, b, c, d, w] = ways.subarray(i, i + WAY), l = Math.hypot(c - a, d - b)
      shape('lid', (a + c) / 2, -0.075, (b + d) / 2, l, 0.09, w, 0xdcc197, 0, Math.atan2(-(d - b), c - a))
    }
    for (let i = 0; i < yards.length; i += YARD) {
      const y = { x: yards[i + 1], z: yards[i + 2], yaw: yards[i + 3], w: yards[i + 4], d: yards[i + 5] }, c = Math.cos(y.yaw), s = Math.sin(y.yaw)
      FAR[KIND[yards[i]]](y, (u, h, v, w, t, d, col, tip = 0) => shape('box', y.x + u * c + v * s, h, y.z - u * s + v * c, w, t, d, col, 0, y.yaw, tip))
    }
    for (let i = 0; i < trees.length; i += TREE) {
      const [n, tx, h, tz, broad] = trees.subarray(i, i + TREE), start = bench.corners()
      if (broad) shape('blob', tx, h + 0.4, tz, 4.1, 2.4, 4.1, 0x658037)
      else shape('blob', tx, h, tz, 1.5, 4.6, 1.5, 0x405e36)
      shape('box', tx, h / 2, tz, 0.45, h, 0.45, 0x844128)
      trunks.push([start, bench.corners(), n])
    }
    // Ridges of the crop fields: long boxes among the parts.
    for (let i = 0; i < ops.length; i += OP) if (ops[i + 7] === 0x9d7046) shape('lid', ops[i + 1], ops[i + 2] + 0.12, ops[i + 3], ops[i + 4] + 0.5, ops[i + 5], ops[i + 6], 0xb09a58)
  } else {
    for (let i = 0; i < ops.length; i += OP) {
      const [k, a, b, c, w, h, d, col, rz, ry, rx, tree, sides] = ops.subarray(i, i + OP), start = bench.corners()
      if (k >= SPROUT) { sprout(SPROUTS[k - SPROUT], a, b, c, w, h, leaf); continue }
      shape(NAMES[k] || Math.floor(sides) + ':' + +((sides % 1) * 4).toFixed(4), a, b, c, w, h, d, col, rz, ry, rx)
      if (tree) trunks.push([start, bench.corners(), tree])
    }
    for (let i = 0; i < ways.length; i += WAY) drawPath([[ways[i], ways[i + 1]], [ways[i + 2], ways[i + 3]], ways[i + 4]], kit)
    for (let i = 0; i < yards.length; i += YARD) drawYard({ kind: KIND[yards[i]], x: yards[i + 1], z: yards[i + 2], yaw: yards[i + 3], w: yards[i + 4], d: yards[i + 5], r: yards[i + 6] }, kit)
  }
  if (!bench.corners()) return { pages: [], box: null }
  const mesh = new T.Mesh(bench.finish()), g = mesh.geometry
  const low = g.attributes.color.data.array, high = g.attributes.normal.data.array
  for (const [from, to, n] of trunks) for (let j = 4 * from + 3; j < 4 * to; j += 4) (low[j] = n & 255), (high[j] = n >> 8)
  drape(mesh, elevation, { level })
  return paginate(g)
}
// Whole-number positions inside the square's own box, in pages that each stand alone.
function paginate(g) {
  const p = g.attributes.position.array, c = g.attributes.color.data.array, m = g.attributes.normal.data.array, idx = g.index.array
  g.computeBoundingBox()
  const { min, max } = g.boundingBox, mid = min.clone().add(max).multiplyScalar(0.5), unit = max.clone().sub(min).divideScalar(65530)
  for (const k of ['x', 'y', 'z']) unit[k] ||= 1e-6
  const seen = new Int32Array(p.length / 3).fill(-1), pages = []
  let base = 0, from = [], list = []
  const flush = () => {
    if (!list.length) return
    const n = from.length, buffer = new ArrayBuffer(16 * n + 4 * list.length)
    const pos = new Int16Array(buffer, 0, 4 * n), col = new Uint8Array(buffer, 8 * n, 4 * n), nor = new Int8Array(buffer, 12 * n, 4 * n)
    from.forEach((v, i) => {
      pos[4 * i] = Math.round((p[3 * v] - mid.x) / unit.x)
      pos[4 * i + 1] = Math.round((p[3 * v + 1] - mid.y) / unit.y)
      pos[4 * i + 2] = Math.round((p[3 * v + 2] - mid.z) / unit.z)
      for (let k = 0; k < 4; k++) (col[4 * i + k] = c[4 * v + k]), (nor[4 * i + k] = m[4 * v + k])
    })
    new Uint32Array(buffer, 16 * n, list.length).set(list)
    pages.push({ corners: n, entries: list.length, buffer })
    base += from.length
    from = []
    list = []
  }
  const stamp = new Int32Array(seen.length).fill(-1)
  let page = 0
  for (let i = 0; i < idx.length; i += 3) {
    let need = 0
    for (let k = 0; k < 3; k++) if (stamp[idx[i + k]] !== page) need++
    if (from.length + need > CORNERS || list.length + 3 > ENTRIES) flush(), page++
    for (let k = 0; k < 3; k++) {
      const v = idx[i + k]
      if (stamp[v] !== page) (stamp[v] = page), (seen[v] = from.length), from.push(v)
      list.push(seen[v])
    }
  }
  flush()
  return { pages, box: [min.toArray(), max.toArray()], mid: mid.toArray(), unit: unit.toArray() }
}
