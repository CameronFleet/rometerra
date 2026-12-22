import * as T from 'three'
// The far version's colours: each corner takes the mean of what the near version shows round it, facing the same way.
export function borrow(far, near, reach) {
  const tris = near.pos.length / 9, cell = reach, grid = new Map()
  const at = (x, y, z) => Math.floor(x / cell) + 4096 * (Math.floor(y / cell) + 4096 * Math.floor(z / cell))
  const C = new Float32Array(tris * 3), A = new Float32Array(tris), P = near.pos
  for (let t = 0; t < tris; t++) {
    const o = t * 9
    for (let k = 0; k < 3; k++) C[t * 3 + k] = (P[o + k] + P[o + 3 + k] + P[o + 6 + k]) / 3
    const u = [0, 1, 2].map((k) => P[o + 3 + k] - P[o + k]), v = [0, 1, 2].map((k) => P[o + 6 + k] - P[o + k])
    A[t] = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2
    // A big face counts in every square it covers.
    const n = Math.min(12, Math.ceil(Math.sqrt(A[t] * 2) / cell) + 1), seen = new Set()
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const key = at(P[o] + (u[0] * i + v[0] * j) / n, P[o + 1] + (u[1] * i + v[1] * j) / n, P[o + 2] + (u[2] * i + v[2] * j) / n)
      if (seen.has(key)) continue
      seen.add(key)
      grid.has(key) ? grid.get(key).push(t) : grid.set(key, [t])
    }
  }
  const col = new Float32Array(far.pos.length), glow = new Float32Array(far.pos.length / 3)
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), q = new T.Vector3(), hit = new T.Vector3(), tri = new T.Triangle(a, b, c)
  let lost = 0
  for (let i = 0; i < glow.length; i++) {
    // Look a little in from the corner, towards the middle of its own face, so a sharp edge does not take the next wall's colour.
    const f = Math.floor(i / 3) * 9, o = i * 3
    const x = [0, 1, 2].map((k) => far.pos[o + k] * 0.75 + (far.pos[f + k] + far.pos[f + 3 + k] + far.pos[f + 6 + k]) / 12), n = far.normal.subarray(o, o + 3)
    q.fromArray(x)
    let sum = 0
    const mean = [0, 0, 0, 0]
    // A tiled slope takes the mean over several tiles, or its big triangles come out in light and dark patches.
    const tiled = n[1] > 0.6 && n[1] < 0.99
    for (const [r, like] of [...(tiled ? [[1.8, 0.985], [4, 0.985]] : []), [reach, 0.25], [reach * 2.2, 0.25]]) {
      const m = Math.ceil(r / cell), used = new Set()
      for (let X = -m; X <= m; X++) for (let Y = -m; Y <= m; Y++) for (let Z = -m; Z <= m; Z++)
        for (const t of grid.get(at(x[0] + X * cell, x[1] + Y * cell, x[2] + Z * cell)) || []) {
          if (used.has(t)) continue
          used.add(t)
          const d = t * 9, N = near.normal
          const face = N[d] * n[0] + N[d + 1] * n[1] + N[d + 2] * n[2]
          if (face < like) continue // tiles from tiles only, not from the cornice below them
          a.fromArray(P, d), b.fromArray(P, d + 3), c.fromArray(P, d + 6)
          const away = tri.closestPointToPoint(q, hit).distanceTo(q)
          if (away > r) continue
          // Faces behind the far surface (inside a joint, a wall behind columns) count for little.
          const deep = Math.abs((hit.x - x[0]) * n[0] + (hit.y - x[1]) * n[1] + (hit.z - x[2]) * n[2])
          const w = Math.min(A[t], r * r) * face * face * Math.exp(-((away / r) ** 2) * 2.5 - (deep / (like > 0.9 ? 0.5 : 0.18)) ** 2)
          for (let k = 0; k < 3; k++) mean[k] += (w * (near.col[d + k] + near.col[d + 3 + k] + near.col[d + 6 + k])) / 3
          mean[3] += (w * (near.glow[t * 3] + near.glow[t * 3 + 1] + near.glow[t * 3 + 2])) / 3
          sum += w
        }
      if (sum > 1e-7) break
    }
    if (!(sum > 1e-7)) { lost++; mean[0] = 0.55; mean[1] = 0.45; mean[2] = 0.3; sum = 1 }
    for (let k = 0; k < 3; k++) col[o + k] = mean[k] / sum
    glow[i] = mean[3] / sum
  }
  if (lost) console.log('  corners with nothing near to copy:', lost, 'of', glow.length)
  return { ...far, col, glow }
}
