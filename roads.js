import { nearest, route } from './world.js'
import { elevation } from './geography.js'
export const streetFov = 34
export const radarWidth = (n, w, h) =>
  Math.round(Math.max(96, Math.min(n || Math.min(w * 0.43, 194), w * 0.6, h * 0.46, 420)))
export function resizeGesture(x, y, start) {
  return Math.abs(x - start.x) + Math.abs(y - start.y) > 4
}
export function unproject(m, x, y) {
  return { x: m.x + (x - m.hw) / m.scale, z: m.z + (y - m.hh) / m.scale }
}
export function journey(p, n, yaw) {
  const dest = n.id || n.inspect || n.arrival ? n : nearest(n)
  return dest && route(p, dest, yaw)
}
export function cancelPath(path) {
  path.length = 0
}
export function groundMatrix(matrix, x, z) {
  matrix.elements[13] += elevation(x, z)
  return matrix
}
