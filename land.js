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
    // Level ground beside a terrace wall whose drawn ground is held down behind the face (`sunk`): cut fine, or the one corner by the wall draws the whole square down with it.
    if (n < 4) {
      let low = 1e9, high = 0
      for (let y = 0; y <= CELL; y++) for (let x = 0; x <= CELL; x++) (low = Math.min(low, sunk(i + x, j + y))), (high = Math.max(high, sunk(i + x, j + y)))
      if (high - low > 1.25) n = 4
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
// The ground without what lies inside `holes`, each an outline [{ x, z }, ...]: triangles across an edge are cut along it.
export function cutOut({ pos, index }, holes) {
  const near = holes.filter((h) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < pos.length; i += 3) (a = Math.min(a, pos[i])), (b = Math.max(b, pos[i])), (c = Math.min(c, pos[i + 2])), (d = Math.max(d, pos[i + 2])); return h.some((p) => p.x > a && p.x < b && p.z > c && p.z < d) })
  if (!near.length) return { pos, index }
  const all = Array.from(pos), out = []
  let list = index
  for (const hole of near) {
    const next = []
    // An outline is taken apart into triangles by its ears; each takes its piece out of the ground.
    for (const ear of ears(hole)) {
      for (let t = 0; t < list.length; t += 3) {
        let rest = [list[t], list[t + 1], list[t + 2]]
        const outside = []
        for (let k = 0; k < 3 && rest.length; k++) {
          const p = ear[k], q = ear[(k + 1) % 3], far = (i) => (q.x - p.x) * (all[i * 3 + 2] - p.z) - (q.z - p.z) * (all[i * 3] - p.x)
          const keep = [], off = []
          for (let i = 0; i < rest.length; i++) {
            const m = rest[i], n = rest[(i + 1) % rest.length], a = far(m), b = far(n)
            if (a >= -1e-7) keep.push(m)
            if (a <= 1e-7) off.push(m)
            if ((a > 1e-7 && b < -1e-7) || (a < -1e-7 && b > 1e-7)) {
              const f = a / (a - b), c = all.length / 3
              for (let j = 0; j < 3; j++) all.push(all[m * 3 + j] + (all[n * 3 + j] - all[m * 3 + j]) * f)
              keep.push(c), off.push(c)
            }
          }
          if (off.length > 2) outside.push(off)
          rest = keep.length > 2 ? keep : []
        }
        if (!rest.length) next.push(list[t], list[t + 1], list[t + 2]) // (it does not touch this ear)
        else for (const p of outside) for (let i = 2; i < p.length; i++) next.push(p[0], p[i - 1], p[i])
      }
      list = next.splice(0)
    }
  }
  for (const i of list) out.push(i)
  return { pos: new Float32Array(all), index: out }
}
function ears(hole) {
  const p = [...hole], out = [], turn = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
  if (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a.x * b.z - b.x * a.z }, 0) < 0) p.reverse()
  while (p.length > 2) {
    const i = p.findIndex((b, i) => {
      const a = p.at(i - 1), c = p[(i + 1) % p.length]
      return turn(a, b, c) > 1e-6 && !p.some((q) => q !== a && q !== b && q !== c && turn(a, b, q) >= 0 && turn(b, c, q) >= 0 && turn(c, a, q) >= 0)
    })
    if (i < 0) break
    out.push([p.at(i - 1), p[i], p[(i + 1) % p.length]])
    p.splice(i, 1)
  }
  return out
}
