// The bigger city's ground as it is drawn: 6 m squares, split into 3 m or 1.5 m ones (the height map's own step) wherever
// the ground bends more than that shows, closest beside the streets. So what is drawn is the ground everything stands
// on, and none of it comes up through the paving. Pieces are made one at a time: piece(x0, z0) covers [x0, x0 + SIDE).
// Pure: positions, texture places and triangles; the colours and the material are landscape.js's.
import { GRID } from './extent.js'
import { PLAN } from './city-plan.js'
import { drain } from './laying.js'
import { contour, colAt, rowAt, xOf, zOf } from './geography.js'
export const SIDE = 192 // metres: a piece's side, on lines through 0,0 (two of the 96 m squares)
const CELL = 4, // height points to a square
  N = SIDE / (CELL * GRID.pitch)
const at = (i, j) => (i < 0 || j < 0 || i >= GRID.width || j >= GRID.height ? 0 : contour[j * GRID.width + i] * GRID.step)
// beside(x, z): is a street or a house front close by, where a few centimetres show?
export function splitter(beside) {
  const known = new Map()
  // How finely the square whose corner is height point (i, j) is cut: 1, 2 or 4 to a side.
  return (i, j) => {
    const k = j * 4096 + i
    let n = known.get(k)
    if (n) return n
    const bend = (a, b, s) => {
      // (The diagonal runs from the near right corner to the far left one.)
      const A = at(a, b), B = at(a + s, b), C = at(a, b + s), D = at(a + s, b + s)
      let most = 0
      for (let y = 0; y <= s; y++) for (let x = 0; x <= s; x++) {
        const u = x / s, v = y / s, t = u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v)
        most = Math.max(most, Math.abs(at(a + x, b + y) - t))
      }
      return most
    }
    n = 1
    const all = bend(i, j, CELL)
    if (all > 0.04) {
      const allow = beside(xOf(i + 2), zOf(j + 2)) ? 0.04 : 0.25
      if (all > allow) n = Math.max(bend(i, j, 2), bend(i + 2, j, 2), bend(i, j + 2, 2), bend(i + 2, j + 2, 2)) > allow ? 4 : 2
    }
    known.set(k, n)
    return n
  }
}
// How far the drawn ground is sunk at a height point: only under paving, and only where its triangles and the paving's
// would cut a bend differently and let it through (worked out by tools/new-city/paving-check.mjs).
const sunk = (i, j) => PLAN.sunk.get(j * GRID.width + i) || 0
export const piece = (x0, z0, cut) => drain(pieceWork(x0, z0, cut))
// The same in steps, a row of squares at a time.
export function* pieceWork(x0, z0, cut) {
  const I = Math.round(colAt(x0)), J = Math.round(rowAt(z0)), pos = [], index = [], W = N + 1
  for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) pos.push(xOf(I + a * CELL), -sunk(I + a * CELL, J + b * CELL), zOf(J + b * CELL))
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    if (a % 8 === 0) yield
    const i = I + a * CELL, j = J + b * CELL, n = cut(i, j), k = b * W + a
    if (n === 1) { index.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); continue }
    const s = CELL / n, id = []
    // Along an edge shared with a coarser square, a point lies on the coarser one's straight line: no crack opens.
    const sides = [cut(i, j - CELL), cut(i + CELL, j), cut(i, j + CELL), cut(i - CELL, j)]
    const drop = (p, q) => {
      const x = i + p * s, z = j + q * s
      const along = (m, t, far) => { const r = CELL / m, o = (t * s) % r; return m < n && o ? (far(t * s - o) * (r - o) + far(t * s - o + r) * o) / r - at(x, z) : 0 }
      if (q === 0) return along(sides[0], p, (t) => at(i + t, j))
      if (q === n) return along(sides[2], p, (t) => at(i + t, j + CELL))
      if (p === 0) return along(sides[3], q, (t) => at(i, j + t))
      if (p === n) return along(sides[1], q, (t) => at(i + CELL, j + t))
      return 0
    }
    for (let q = 0; q <= n; q++) for (let p = 0; p <= n; p++) {
      if (p % n === 0 && q % n === 0) id.push(k + (p ? 1 : 0) + (q ? W : 0))
      else id.push(pos.length / 3), pos.push(xOf(i + p * s), drop(p, q) - sunk(i + p * s, j + q * s), zOf(j + q * s))
    }
    for (let q = 0; q < n; q++) for (let p = 0; p < n; p++) {
      const o = q * (n + 1) + p, x = i + p * s, z = j + q * s
      // Of its two diagonals the lower one, so that what is drawn never lies over the height map itself.
      if (at(x, z) + at(x + s, z + s) < at(x + s, z) + at(x, z + s)) index.push(id[o], id[o + n + 1], id[o + n + 2], id[o], id[o + n + 2], id[o + 1])
      else index.push(id[o], id[o + n + 1], id[o + 1], id[o + 1], id[o + n + 1], id[o + n + 2])
    }
  }
  return { pos: new Float32Array(pos), index }
}
// The corners of all the pieces the city needs.
export function pieces() {
  const list = [], [x0, x1, z0, z1] = [xOf(0), xOf(GRID.width - 1), zOf(0), zOf(GRID.height - 1)]
  for (let x = Math.floor(x0 / SIDE) * SIDE; x < x1; x += SIDE) for (let z = Math.floor(z0 / SIDE) * SIDE; z < z1; z += SIDE) list.push([x, z])
  return list
}
