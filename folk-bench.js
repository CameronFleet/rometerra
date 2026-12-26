// Shapes for people, out of flat triangles (folk.js, folk-kit.js).
const { sin, cos, PI, min, max, abs } = Math
const TAU = 2 * PI
// ---- Shapes, out of flat triangles. put(a, b, c, colour): corners [x, y, z], seen from outside anticlockwise.
export function bench(put) {
  let lift = 0, lean = 0, move = null
  const P = (p) => { const q = move ? move(p) : p; return [q[0] - lean * q[1], q[1] + lift, q[2]] }
  const tri = (a, b, c, col) => put(P(a), P(b), P(c), col)
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col) }
  const shade = (col, k, i) => (typeof col === 'function' ? col(k, i) : Array.isArray(col) ? col[min(k, col.length - 1)] : col)
  const b = {
    tri, quad,
    raise: (y) => (lift = y),
    put: (f) => (move = f), // where a point goes first, or null
    lean: (k) => (lean = k), // an arm that hangs off the side, k metres for each metre down
    // Rings [height, half width, half depth, how far ahead, how far to his left]. from, to: only part of the way round (0: ahead of him, a quarter turn: his left).
    // swell(angle, ring): times the radius; up(angle, ring): added to the height. shut: with a floor and a lid.
    tube(rows, n, col, { from = 0, to = TAU, turn = 0, swell, up, shut = false } = {}) {
      const at = (k, i) => { const [y, rx, rz, z = 0, x = 0] = rows[k], a = from + ((to - from) * i) / n + turn, f = swell ? swell(a, k, i % n) : 1; return [x + sin(a) * rx * f, y + (up ? up(a, k, i % n) : 0), z + cos(a) * rz * f] }
      for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) {
        const c = shade(col, k, i), flat = (q) => rows[q][1] < 1e-6
        if (!flat(k)) tri(at(k, i), at(k, i + 1), flat(k + 1) ? at(k + 1, i) : at(k + 1, i + 1), c)
        if (!flat(k + 1)) tri(at(k, i), at(k + 1, i + 1), at(k + 1, i), c)
      }
      if (shut) for (const [k, s] of [[0, 1], [rows.length - 1, -1]]) if (rows[k][1] > 1e-6) for (let i = 1; i + 1 < n; i++) s > 0 ? tri(at(k, 0), at(k, i + 1), at(k, i), shade(col, k, i)) : tri(at(k, 0), at(k, i), at(k, i + 1), shade(col, k - 1, i))
    },
    ball(x, y, z, rx, ry, rz, col, n = 6, m = 3, turn = 0) {
      const rows = []
      for (let k = 0; k <= m; k++) { const a = (PI * k) / m; rows.push([y - cos(a) * ry, k % m ? sin(a) * rx : 0, k % m ? sin(a) * rz : 0, z, x]) }
      b.tube(rows, n, col, { turn })
    },
    // A lock or curl on a round head: five-sided, blunt, standing out from (x, y, z) along (nx, ny, nz).
    tuft(x, y, z, nx, ny, nz, r, h, col, turn = 0) {
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l
      let ux = nz, uz = -nx, m = Math.hypot(ux, uz); if (m < 0.05) (ux = 1), (uz = 0), (m = 1); ux /= m; uz /= m
      const vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux
      const at = (i, q, o) => { const a = (i / 5) * TAU + turn, c = cos(a) * q, d = sin(a) * q; return [x + nx * o + ux * c + vx * d, y + ny * o + vy * d, z + nz * o + uz * c + vz * d] }
      for (let i = 0; i < 5; i++) quad(at(i, r, -h * 0.4), at(i + 1, r, -h * 0.4), at(i + 1, r * 0.55, h), at(i, r * 0.55, h), col)
      for (let i = 1; i < 4; i++) tri(at(0, r * 0.55, h), at(i, r * 0.55, h), at(i + 1, r * 0.55, h), col)
    },
    // From p to q, thick at each end; way: more points between, [[x, y, z, r], ...]
    limb(list, n, col, flat = 1) {
      let was = null
      const rings = list.map(([x, y, z, r], k) => {
        const a = list[max(0, k - 1)], c = list[min(list.length - 1, k + 1)], d = [0, 1, 2].map((i) => c[i] - a[i]), l = Math.hypot(...d) || 1, [dx, dy, dz] = d.map((v) => v / l)
        let u = was || (abs(dy) > 0.9 ? [1, 0, 0] : [0, 1, 0]); const t = u[0] * dx + u[1] * dy + u[2] * dz; u = [u[0] - dx * t, u[1] - dy * t, u[2] - dz * t]; const m = Math.hypot(...u) || 1; u = u.map((v) => v / m); was = u
        const w = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]]
        return Array.from({ length: n }, (_, i) => { const g = (i / n) * TAU, e = cos(g) * r, f = sin(g) * r * flat; return [x + u[0] * e + w[0] * f, y + u[1] * e + w[1] * f, z + u[2] * e + w[2] * f] })
      })
      for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) quad(rings[k][i], rings[k][(i + 1) % n], rings[k + 1][(i + 1) % n], rings[k + 1][i], shade(col, k, i))
      for (let i = 1; i + 1 < n; i++) tri(rings[0][0], rings[0][i + 1], rings[0][i], shade(col, 0, i)), tri(rings.at(-1)[0], rings.at(-1)[i], rings.at(-1)[i + 1], shade(col, rings.length - 1, i))
    },
    box(x, y, z, w, h, d, col, rz = 0, ry = 0, rx = 0) {
      const v = (i, j, k) => { let X = (i * w) / 2, Y = (j * h) / 2, Z = (k * d) / 2, t; t = X * cos(rz) - Y * sin(rz); Y = X * sin(rz) + Y * cos(rz); X = t; t = Y * cos(rx) - Z * sin(rx); Z = Y * sin(rx) + Z * cos(rx); Y = t; t = X * cos(ry) + Z * sin(ry); Z = Z * cos(ry) - X * sin(ry); X = t; return [x + X, y + Y, z + Z] }
      const q = (...c) => quad(...c.map((p) => v(...p)), col)
      q([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]); q([1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]); q([1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1])
      q([-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]); q([-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]); q([-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1])
    },
    // Cloth that lies on a body: between two edges, low(angle) and high(angle), `off` metres off the shape `rows` (a number or off(angle, 0..1)).
    wrap(rows, low, high, off, col, { n = 14, bands = 1, from = 0, to = TAU, swell } = {}) {
      const at = (k, i) => {
        const a = from + ((to - from) * i) / n, t = k / bands, y = low(a) + (high(a) - low(a)) * t, [rx, rz, z, x] = girth(rows, y), o = (typeof off === 'function' ? off(a, t) : off) + (swell ? swell(i % n, t) : 0)
        const up = girth(rows, y + 0.04), down = girth(rows, y - 0.04), s = min(0, (up[0] + up[1] - down[0] - down[1]) / 0.16), l = Math.hypot(1, s) // (over a shoulder it lies on top)
        return [x + sin(a) * (rx + o / l), y - (o * s) / l, z + cos(a) * (rz + o / l)]
      }
      for (let k = 0; k < bands; k++) for (let i = 0; i < n; i++) quad(at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i), shade(col, k, i))
    },
  }
  return b
}
export function girth(rows, y) {
  if (y <= rows[0][0]) return [rows[0][1], rows[0][2], rows[0][3] || 0, rows[0][4] || 0]
  for (let k = 0; k + 1 < rows.length; k++) if (y <= rows[k + 1][0]) { const t = (y - rows[k][0]) / (rows[k + 1][0] - rows[k][0]); return [1, 2, 3, 4].map((i) => (rows[k][i] || 0) + ((rows[k + 1][i] || 0) - (rows[k][i] || 0)) * t) }
  const q = rows.at(-1); return [q[1], q[2], q[3] || 0, q[4] || 0]
}
// The same person for far off: every shape with fewer sides, and no small things but his eyes.
export function coarse(b) {
  const few = (n) => max(4, Math.round(n * 0.5)), size = (list) => max(...list.map((p) => p[3]))
  return {
    ...b,
    tube: (rows, n, col, o = {}) => max(...rows.map((r) => max(r[1], r[2]))) < 0.055 || b.tube(rows.length > 5 ? rows.filter((_, k) => !(k % 2) || k === rows.length - 1) : rows, few(n), col, o),
    ball: (x, y, z, rx, ry, rz, col) => max(rx, ry, rz) < 0.09 || b.ball(x, y, z, rx, ry, rz, col, 4, 2),
    tuft: () => {},
    limb: (list, n, col, flat) => size(list) < 0.06 && Math.hypot(...[0, 1, 2].map((i) => list.at(-1)[i] - list[0][i])) < 0.8 ? 0 : b.limb(list.length > 3 ? [list[0], list[list.length >> 1], list.at(-1)] : list, 3, col, flat),
    box: (x, y, z, w, h, d, ...m) => (m[0] === 0x2c1a16 || w * h > 0.012 || h * d > 0.02) && b.box(x, y, z, w, h, d, ...m),
    wrap: (rows, low, high, off, col, o = {}) => { const from = o.from ?? 0, to = o.to ?? TAU, mid = (low(from) + high(from)) / 2; if (abs(high(mid) - low(mid)) < 0.09) return; b.wrap(rows, low, high, (a, t) => (typeof off === 'function' ? off(a, t) : off) + 0.03, col, { ...o, n: max(2, Math.round((o.n || 14) * 0.5)), bands: min(2, o.bands || 1), swell: undefined }) },
  }
}
