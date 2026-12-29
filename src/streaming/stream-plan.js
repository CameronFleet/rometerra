// Streaming spike: ?stream=1. What the open ground holds, written down instead of drawn: a few
// numbers a piece, sorted into squares, which stream-make.js turns into geometry when Lucius comes near.
import { LIVE, MAP } from '../map/extent.js'
import { SPROUTS } from '../terrain/sprouts.js'
const asked = new URLSearchParams(globalThis.location?.search || '')
// Which plan this is: the page's, the worker's and the baked files' must be the same one, or nothing fits.
export function planSign(plan = globalThis.ROME_PLAN) {
  if (!plan) return 'map 1'
  let h = 5381
  const add = (o) => {
    if (typeof o === 'string') for (let i = 0; i < o.length; i++) h = (Math.imul(h, 33) ^ o.charCodeAt(i)) | 0
    else if (o && typeof o === 'object') for (const k in o) add(k), add(o[k])
    else add(String(o))
  }
  add(plan)
  return (plan.meta?.version || 'map 2') + ' #' + (h >>> 0).toString(36)
}
// On by itself once the bigger map is the live one (?stream=0 to compare); never outside a browser.
export const streaming = asked.get('stream') === '1' || (LIVE === 2 && MAP.version === 2 && !!globalThis.location && asked.get('stream') !== '0')
export const option = (k, d) => (asked.has(k) ? (isNaN(asked.get(k)) ? asked.get(k) : Number(asked.get(k))) : d)
export const SIZE = option('area', 96) // metres a square
export const OP = 13 // numbers a drawn part: shape, x, y, z, w, h, d, colour, rz, ry, rx, tree, sides (cyl: n + ratio)
export const SPROUT = 5 // shapes from here on are small plants (sprouts.js): x, y, z, size, yaw
export const YARD = 7, WAY = 5, LOT = 5, TREE = 5
export const KIND = ['garden', 'shed', 'stall', 'cart', 'timber', 'line', 'well', 'jars', 'weeds', 'bed', 'logs']
export const areaAt = (x, z) => Math.floor(x / SIZE) + 64 + (Math.floor(z / SIZE) + 64) * 128
export function recorder() {
  const areas = new Map()
  const area = (x, z) => {
    const k = areaAt(x, z)
    if (!areas.has(k)) areas.set(k, { id: k, x: ((k % 128) - 64) * SIZE, z: (Math.floor(k / 128) - 64) * SIZE, ops: [], yards: [], ways: [], lots: [], trees: [] })
    return areas.get(k)
  }
  let fresh = [] // parts drawn since the last tree: a tree's own parts are the last ones (landscape.js draws, then says so)
  const put = (shape, x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0, sides = 0) => {
    const { ops } = area(x, z)
    fresh.push([ops, ops.length, x, z])
    if (fresh.length > 8) fresh.shift()
    ops.push(shape, x, y, z, w, h, d, c, rz, ry, rx, 0, sides)
  }
  return {
    kit: {
      box: (x, y, z, w, h, d, c, rz, ry, rx) => put(rz || rx || y - h / 2 > 0.06 ? 0 : 1, x, y, z, w, h, d, c, rz, ry, rx),
      prism: (x, y, z, w, h, d, c, ry = 0) => put(2, x, y, z, w, h, d, c, 0, ry),
      rock: (x, y, z, w, h, d, c, r = 0, a = 0) => put(3, x, y, z, w, h, d, c, r, a),
      cyl: (x, y, z, r, h, c, n = 12, ratio = 1, rot = 0, a = 0, tilt = 0) => put(4, x, y, z, r, h, r, c, rot, a, tilt, n + Math.min(0.999, ratio / 4)),
      sprout: (kind, x, y, z, size, yaw) => put(SPROUT + SPROUTS.indexOf(kind), x, y, z, size, yaw, 0, 0),
    },
    lot: (o) => area(o.x, o.z).lots.push(o.x, o.z, o.width + 8, o.depth + 10, o.yaw || 0),
    slab: (x, z, yaw) => area(x, z).lots.push(x, z, 4, 4, yaw),
    way: ([a, b, w]) => area((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).ways.push(a[0], a[1], b[0], b[1], w),
    yard: (y) => area(y.x, y.z).yards.push(KIND.indexOf(y.kind), y.x, y.z, y.yaw, y.w, y.d, y.r),
    // The tree just drawn: a trunk and one crown, or a trunk and three.
    tree(n, x, h, z, broad) {
      for (const [ops, at] of fresh.slice(broad ? -4 : -2)) ops[at + 11] = n
      area(x, z).trees.push(n, x, h, z, broad ? 1 : 0)
    },
    done() {
      const out = []
      for (const a of areas.values()) {
        const pack = {}
        // Doubles: the pieces' own random numbers come from their exact places.
        for (const k of ['ops', 'yards', 'ways', 'lots', 'trees']) pack[k] = Float64Array.from(a[k])
        out.push({ ...a, ...pack })
      }
      return out
    },
  }
}
