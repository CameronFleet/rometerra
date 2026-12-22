// The approved plan of the bigger city (map 2, extent.js), as the game uses it; null on map 1, which never fetches it.
// The page puts the data there before the game starts (index.html, a plain script: a module that waits for another is run
// out of turn by older phones); in node it is read here. Written by tools/new-city/convert.mjs from the designer's files: never by hand.
// Everything is in the new city's own metres, so nothing here goes through city() or settle().
import { SCALE } from './extent.js'
import { unpack } from './plan-code.js'
function read({ meta, heights, roads, plots, landmarks, places, shared }) {
  const columns = (o, n) => Object.fromEntries(Object.entries(o).map(([k, text]) => [k, unpack(text, new Float64Array(n))]))
  // Roads: { key, cls, half, carts, stairs, pts: [[x, z]], y: [height at each] }
  const r = columns(roads.points, roads.count)
  let at = 0
  const ways = roads.list.map(([key, cls, half, carts, n, steps]) => {
    const pts = [], y = []
    for (let i = 0; i < n; i++, at++) pts.push([r.x[at] / 100, r.z[at] / 100]), y.push(r.y[at] / 100)
    return { key, cls, half, carts: !!carts, stairs: steps || null, pts, y }
  })
  const p = columns(plots.columns, plots.count)
  const houses = Array.from({ length: plots.count }, (_, i) => {
    const [w, d] = plots.sizes[p.size[i]]
    return { n: i, x: p.x[i] / 100, z: p.z[i] / 100, yaw: p.yaw[i] / 1e4, w, d, sign: plots.trades[p.trade[i]], model: plots.models[p.model[i]], row: p.row[i], left: !!(p.flags[i] & 1), right: !!(p.flags[i] & 2), street: !!(p.flags[i] & 4), seed: i * 2654435761 % 4294967296 / 4294967296 }
  })
  return { meta, roads: ways, plots: houses, landmarks, places, shared, heights: { ...heights, data: unpack(heights.data, new Uint16Array(heights.columns * heights.rows)) } }
}
function data() {
  if (!globalThis.ROME_PLAN && typeof process !== 'undefined') {
    const { readFileSync } = process.getBuiltinModule('node:fs')
    new Function(readFileSync(new URL('./city-data.js', import.meta.url), 'utf8'))()
  }
  if (!globalThis.ROME_PLAN) throw new Error('city-data.js is missing: map 2 needs its plan')
  return globalThis.ROME_PLAN
}
export const PLAN = SCALE === 1 ? null : read(data())
// The plan's height at a place, in metres (before the game levels the ground under its buildings).
export function planHeight(x, z) {
  const { origin, step, columns, rows, up, data } = PLAN.heights
  const a = Math.min(columns - 1.001, Math.max(0, (x - origin[0]) / step)), b = Math.min(rows - 1.001, Math.max(0, (z - origin[1]) / step))
  const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * columns + i
  return ((data[k] * (1 - u) + data[k + 1] * u) * (1 - v) + (data[k + columns] * (1 - u) + data[k + columns + 1] * u) * v) / up
}
