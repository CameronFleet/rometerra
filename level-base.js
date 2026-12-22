// The bigger city's plain great buildings (world.js objects with a style) stand level, on their floor's height, whatever the
// hill does under their edges. Where it falls away there, a plain stone base goes from the floor down into the ground, and a
// strip of slabs lies on it. Pure: art.js draws it. Walking knows nothing of it.
export const OUT = 0.25, // metres the slabs stand out beyond the walls
  BACK = 0.9, // and the base's own face back under them: where the hill has a terrace wall, that stands before it
  ROCK = 6.3, // ... and behind the face of a cliff, which lies in folds up to this far behind its foot
  IN = 2.6, // and the strip reaches in under them
  STEP = 3 // a length of it (its foot goes by the lowest ground along it)
const DEEP = 0.8, // below the ground
  FALL = 0.12 // less than this needs none
// The pieces along one building's edge: [{ x, z, X, Z, nx, nz, top, low, LOW }] (n: outwards; low, LOW: the feet at both ends)
// rock(x, z, nx, nz): how far before a point of the edge a cliff has its foot, or null (hill-kit.js rockBefore). deep: how far
// back from the slabs' edge the base's face lies.
export function basesOf(o, elevation, rock = () => null) {
  const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), top = elevation(o.x, o.z), out = [],
    at = (u, v) => [o.x + u * c + v * s, o.z - u * s + v * c], a = o.w / 2 + OUT, b = o.d / 2 + OUT
  // The lowest ground close to a point of the edge, from just within the walls to a step outside.
  const foot = (u, v, du, dv) => Math.min(...[-IN, -IN / 2, 0, 0.8, 1.6].map((k) => elevation(...at(u + du * k, v + dv * k))))
  for (const [du, dv] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const half = du ? b : a, n = Math.ceil((2 * half) / STEP), p = (k) => { const t = -half + (2 * half * k) / n; return du ? [du * a, t] : [t, dv * b] }
    const feet = Array.from({ length: n + 1 }, (_, k) => Math.min(...[-0.5, 0, 0.5].map((h) => foot(...p(Math.max(0, Math.min(n, k + h))), du, dv))))
    for (let k = 0; k < n; k++) {
      if (Math.min(feet[k], feet[k + 1]) > top - FALL) continue
      const [x, z] = at(...p(k)), [X, Z] = at(...p(k + 1)), [ox, oz] = at(0, 0), [qx, qz] = at(du, dv)
      const nx = qx - ox, nz = qz - oz, far = rock((x + X) / 2, (z + Z) / 2, nx, nz)
      out.push({ x, z, X, Z, nx, nz, deep: far === null ? OUT + BACK : Math.max(OUT + BACK, ROCK - far), top, low: feet[k] - DEEP, LOW: feet[k + 1] - DEEP })
    }
  }
  return out
}
const SHADES = [0xb39a6d, 0xaf966a, 0xb79e72, 0xad9468], CAP = 0xcdbb95, LIP = 0xddcfae, ROW = 1.3
// Corners and colours of them all: { position: [x, y, z, ...], colour: [hex for every corner] }, three to a triangle.
export function drawBases(list) {
  const position = [], colour = []
  const quad = (a, b, c, d, hex) => { position.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) colour.push(hex) }
  for (const [i, q] of list.entries()) {
    const { x, z, X, Z, nx, nz, deep, top, low, LOW } = q, next = list[i + 1], cap = top + 0.06, n = Math.round(x + z)
    quad([x, cap, z], [X, cap, Z], [X - nx * IN, cap, Z - nz * IN], [x - nx * IN, cap, z - nz * IN], CAP)
    quad([x, cap - 0.4, z], [X, cap - 0.4, Z], [X, cap, Z], [x, cap, z], LIP)
    // (at a corner the faces of both sides are cut off where they meet: past it, each is inside the other)
    const f = [x - nx * deep, z - nz * deep], F = [X - nx * deep, Z - nz * deep]
    quad([x, cap - 0.4, z], [X, cap - 0.4, Z], [F[0], cap - 0.4, F[1]], [f[0], cap - 0.4, f[1]], SHADES[3])
    // Courses, level all the way round, so that they meet at the corners.
    const under = cap - 0.4, from = Math.min(low, LOW)
    for (let r = 0, y = under; y > from; r++, y -= ROW) quad([f[0], Math.max(y - ROW, from), f[1]], [F[0], Math.max(y - ROW, from), F[1]], [F[0], y, F[1]], [f[0], y, f[1]], SHADES[(((n * 7 + r * 5 + (n >> 2) * r) % 4) + 4) % 4])
    // Where a cliff ends, the base comes forward again: its side.
    if (next && next.nx === nx && next.nz === nz && next.deep !== deep && Math.hypot(next.x - X, next.z - Z) < 0.01) {
      const G = [X - nx * next.deep, Z - nz * next.deep]
      quad([F[0], LOW, F[1]], [G[0], LOW, G[1]], [G[0], under, G[1]], [F[0], under, F[1]], SHADES[1])
    }
  }
  return { position, colour }
}
