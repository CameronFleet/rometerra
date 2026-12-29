import { nearest, route, walkable } from '../city/world.js'
import { smooth } from '../player/movement.js'
import { elevation } from './geography.js'
import { lift } from './viae.js'
export const streetFov = 34
export const radarWidth = (n, w, h) =>
  Math.round(Math.max(96, Math.min(n || Math.min(w * 0.43, 194), w * 0.6, h * 0.46, 420)))
// Minimap scale: 1 is the original street view; lower is wider (district), higher is closer.
export const radarZoom = { min: 0.32, max: 2.6, step: 1.45 }
export const clampZoom = (z) => Math.min(radarZoom.max, Math.max(radarZoom.min, Number(z) || 1))
export function resizeGesture(x, y, start) {
  return Math.abs(x - start.x) + Math.abs(y - start.y) > 4
}
export function unproject(m, x, y) {
  return { x: m.x + (x - m.hw) / m.scale, z: m.z + (y - m.hh) / m.scale }
}
export function journey(p, n, yaw) {
  const dest = n.id || n.inspect || n.arrival ? n : nearest(n)
  const steps = dest && route(p, dest, yaw)
  // Round 13: walk straight legs, not the grid's stair-steps. The arrival
  // cell is kept, so reach and talk distances are unchanged.
  return steps && smooth(p, steps, walkable)
}
export function cancelPath(path) {
  path.length = 0
}
export function groundMatrix(matrix, x, z) {
  // Round 14: people and props on a raised town footway stand on its slabs.
  matrix.elements[13] += elevation(x, z) + lift(x, z)
  return matrix
}
