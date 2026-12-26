// People with a look of their own: head, hair, face, build and clothes each made for one person, on the skeleton everybody has
// (art.js figure). A design draws the same pieces the old figure has, body, head, two arms, two legs, round the same turning points,
// so whatever moves the old figure moves this one.
//   folk.on = 'all' | [ids] | null   who is drawn the new way; null: nobody, and the game is as it was (?folk=all or ?folk=flavia,porter)
// Measures are art.js's: metres before the 0.92, +z ahead of him, x < 0 his right, y = 0 the ground.
const { sin, cos, PI, min, max, abs } = Math
const TAU = 2 * PI
export const folk = { on: null }
{ const q = new URLSearchParams(globalThis.location?.search || '').get('folk'); if (q) folk.on = q === 'all' ? 'all' : q.split(',') }
export const designOf = (id, old) => (old !== true && DESIGNS[id] && (old === false || folk.on === 'all' || folk.on?.includes?.(id)) ? DESIGNS[id] : null)

const mix = (a, b, t) => { const c = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s; return c(16) | c(8) | c(0) }
const dim = (a, k) => mix(a, k < 1 ? 0x2a1210 : 0xffffff, abs(1 - k))

// ---- Shapes, out of flat triangles. put(a, b, c, colour): corners [x, y, z], seen from outside anticlockwise.
export function bench(put) {
  let lift = 0, lean = 0
  const P = (p) => [p[0] - lean * p[1], p[1] + lift, p[2]]
  const tri = (a, b, c, col) => put(P(a), P(b), P(c), col)
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col) }
  const shade = (col, k, i) => (typeof col === 'function' ? col(k, i) : Array.isArray(col) ? col[min(k, col.length - 1)] : col)
  const b = {
    tri, quad,
    raise: (y) => (lift = y),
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
// The same numbers every time, and none of the city's (art.js rand).
const dice = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
const SIDES = [-1, 1]

// ---- A foot, for all: the sole where the old one was, or they would sink or float.
const foot = (b, k, upper, sole, { wide = 0.25, long = 0.4 } = {}) => {
  b.tube([[k - 0.317, wide / 2, long / 2, 0.056], [k - 0.255, wide / 2, long / 2 - 0.01, 0.056], [k - 0.2, 0.1, 0.12, 0.0]], 8, upper)
  b.tube([[k - 0.347, wide / 2 + 0.012, long / 2 + 0.012, 0.058], [k - 0.305, wide / 2 + 0.012, long / 2 + 0.012, 0.058]], 8, sole, { shut: true })
}

// ---- Flavia: copyist. Young, slight. Hair parted and combed back in ridges like a melon to a plaited knot, her pen stuck through it; ink on her fingers.
const flavia = (() => {
  const SKIN = 0xdb865b, HAIR = 0x582622, RIDGE = 0x6d3228, WOOL = 0xfff1ce, FOLD = 0xefdab2, TEAL = 0x158987, DEEP = 0x0f6f70, GOLD = 0xffbf45, DARK = 0x3a1d1a
  const form = [[0.17, 0.4, 0.56, 0.03], [0.55, 0.355, 0.4, 0.025], [0.92, 0.315, 0.285], [1.0, 0.355, 0.325, 0.01], [1.1, 0.34, 0.31, 0.01], [1.18, 0.255, 0.225, 0.01], [1.31, 0.315, 0.28, 0.03], [1.43, 0.325, 0.205], [1.51, 0.12, 0.12]]
  const skull = [[1.4, 0.1, 0.1, 0.06], [1.48, 0.2, 0.21, 0.05], [1.63, 0.318, 0.325, 0.025], [1.82, 0.382, 0.365], [2.0, 0.37, 0.355, -0.01], [2.15, 0.26, 0.26, -0.02], [2.23, 0, 0, -0.02]]
  return {
    scale: 0.9, step: 0.62, arm: 0.4, leg: 0.15, shoulder: 1.375, lean: 0.17,
    body(b) {
      b.tube(form, 16, (k, i) => (k > 4 ? WOOL : i % 2 ? WOOL : FOLD), { swell: (a, k, i) => (k < 5 ? 1 + (i % 2 ? 0.035 : -0.035) : 1), up: (a, k) => (k ? 0 : 0.12 * max(0, cos(a))) }) // (higher in front: her foot comes out under it)
      b.wrap(form, (a) => 0.168 + 0.12 * max(0, cos(a)), (a) => 0.228 + 0.12 * max(0, cos(a)), (a) => 0.012 + 0.05 * max(0, cos(a)), TEAL, { n: 16, swell: (i) => (i % 2 ? 0.014 : -0.014) }) // a woven border
      b.wrap(form, () => 1.155, () => 1.215, 0.022, 0x8a3f2a, { n: 10 }) // girdled high
      b.tube([[1.36, 0.115, 0.115, 0.01], [1.62, 0.1, 0.1, 0.03]], 8, dim(SKIN, 0.93)) // neck
      // The mantle: over her left shoulder, round the back, under the right arm and across, its end over the left forearm.
      const high = (a) => 1.17 + 0.335 * max(-0.35, sin(a + 0.12)), low = (a) => 0.66 + 0.2 * sin(a) - 0.16 * max(0, -cos(a))
      b.wrap(form, low, high, (a, t) => 0.045 + 0.025 * sin(t * PI), (k, i) => (i % 2 ? TEAL : 0x127c7c), { n: 16, bands: 5, swell: (i, t) => (i % 2 ? 0.016 : -0.004) * (1 - t * 0.6) })
      b.wrap(form, (a) => high(a) - 0.075, (a) => high(a) + 0.012, 0.066, 0x2aa39a, { n: 16 }) // its rolled edge
      // Her wax tablets, tucked in the fold.
      b.box(-0.15, 0.99, 0.365, 0.25, 0.32, 0.05, 0xb97138, 0.2, -0.42); b.box(-0.162, 0.99, 0.391, 0.18, 0.24, 0.02, 0x3d2722, 0.2, -0.42)
    },
    head(b) {
      b.tube(skull, 10, SKIN)
      for (const s of SIDES) {
        b.box(s * 0.148, 1.83, 0.348, 0.066, 0.105, 0.035, DARK, 0, s * 0.18); b.box(s * 0.19, 1.875, 0.343, 0.05, 0.022, 0.03, DARK, s * 0.45, s * 0.3) // eye and lash
        b.box(s * 0.155, 1.945, 0.345, 0.13, 0.026, 0.035, HAIR, -0.02 * s, s * 0.2)
        b.ball(s * 0.375, 1.765, 0.02, 0.045, 0.075, 0.06, SKIN, 5, 3); b.ball(s * 0.385, 1.655, 0.03, 0.03, 0.04, 0.03, GOLD, 4, 2)
      }
      b.ball(0, 1.755, 0.36, 0.045, 0.06, 0.06, dim(SKIN, 1.06), 5, 3)
      for (const s of SIDES) b.box(s * 0.028, 1.64, 0.352, 0.058, 0.032, 0.02, 0xa8452f, s * 0.12, s * 0.25)
      // Under the ridges, so that no skin shows between them.
      const brow = (a, k) => (k < 3 ? [0.36, 0.23, 0.1][k] * max(0, cos(a)) ** 0.7 : 0)
      b.tube([[1.72, 0.32, 0.25, -0.1], [1.86, 0.425, 0.4, -0.02], [2.03, 0.42, 0.4, -0.015], [2.19, 0.33, 0.32, -0.025], [2.305, 0, 0, -0.03]], 12, HAIR, { up: brow })
      // Five ridges on either side of the parting, each from the brow over the head to the knot.
      const M = [0, 1.87, -0.012], to = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l) }, knot = [0, 1.9, -0.4]
      for (const s of SIDES) for (let j = 0; j < 5; j++) {
        const p = to([[0.12, 0.72, 0.72], [0.36, 0.6, 0.74], [0.58, 0.42, 0.7], [0.78, 0.22, 0.56], [0.94, 0.02, 0.3]][j]), q = to([[0.1, 0.36, -0.9], [0.24, 0.28, -0.9], [0.34, 0.13, -0.9], [0.36, -0.03, -0.9], [0.34, -0.2, -0.9]][j]), w = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2])
        const at = (t, r, o) => { const e = p.map((c, i) => (c * sin((1 - t) * w) + q[i] * sin(t * w)) / sin(w)); return [M[0] + s * e[0] * (0.385 + o), M[1] + e[1] * (0.375 + o), M[2] + e[2] * (0.372 + o), r] }
        b.limb([at(-0.02, 0.045, 0.0), at(0.14, 0.074, 0.025), at(0.5, 0.082, 0.032), at(0.82, 0.066, 0.015), at(1, 0.045, 0.0)], 5, (k, i) => (j % 2 ? RIDGE : HAIR), 0.8)
      }
      // The knot: a plait wound round, and her bone pen through it.
      b.ball(0, 1.9, -0.45, 0.1, 0.1, 0.1, HAIR, 7, 3)
      for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9; b.tuft(sin(a) * 0.12, 1.9 + cos(a) * 0.12, -0.44, sin(a) * 0.9, cos(a) * 0.9, -0.55, 0.06, 0.055, i % 2 ? RIDGE : 0x7d3f33, a) }
      b.limb([[-0.33, 2.08, -0.455, 0.018], [0.24, 1.745, -0.47, 0.022], [0.32, 1.698, -0.47, 0.008]], 4, 0xfff6e0); b.box(-0.35, 2.092, -0.455, 0.085, 0.055, 0.026, 0xfff6e0, -0.53)
    },
    upper(b, s) {
      const c = s > 0 ? TEAL : WOOL, d = s > 0 ? DEEP : FOLD
      b.tube([[0.105, 0.05, 0.05], [0.05, 0.12, 0.125], [-0.1, 0.14, 0.145], [-0.27, s > 0 ? 0.165 : 0.135, s > 0 ? 0.17 : 0.14]].reverse().concat([[0.115, 0, 0]]), 8, (k, i) => (i % 2 ? c : d))
      if (s < 0) for (const y of [0.0, -0.11, -0.2]) b.ball(-0.135, y, 0.01, 0.026, 0.026, 0.03, GOLD, 4, 2) // the sleeve is pinned, not sewn
      b.tube([[-0.36, 0.075, 0.08], [-0.2, 0.09, 0.09]], 7, SKIN)
    },
    fore(b, s) {
      b.tube([[-0.56, 0.06, 0.065], [-0.4, 0.078, 0.082], [-0.33, 0.076, 0.08]], 7, SKIN)
      b.ball(0, -0.61, 0.01, 0.068, 0.095, 0.085, SKIN, 6, 3)
      if (s < 0) b.ball(0.0, -0.675, 0.035, 0.052, 0.045, 0.058, 0x2b2a55, 5, 3); else b.tube([[-0.545, 0.075, 0.08], [-0.505, 0.075, 0.08]], 7, GOLD)
    },
    thigh(b) { b.tube([[-0.31, 0.085, 0.09], [0, 0.1, 0.1]], 6, SKIN) },
    shin(b) { b.tube([[-0.53, 0.065, 0.07], [-0.3, 0.085, 0.09]], 6, SKIN); foot(b, -0.298, 0x9d5638, 0x4a2620, { wide: 0.2, long: 0.37 }) },
  }
})()

// ---- Murrius: owns the block and lets it by the room. Fifty, fat, bald to the ears, wrapped in a good thick mantle, the keys of six floors at his belt.
const murrius = (() => {
  const SKIN = 0xd99a6c, RED = 0xd08058, HAIR = 0x3a2a20, HAIR2 = 0x4d392b, CLOTH = 0xc4762e, FOLD = 0xb2662a, GREEN = 0x6b8a3a, DEEP = 0x57732f, GOLD = 0xffbf45, IRON = 0x5d6066, DARK = 0x2c1a16
  const form = [[0.38, 0.47, 0.49, 0.02], [0.6, 0.51, 0.555, 0.05], [0.82, 0.555, 0.62, 0.075], [1.0, 0.55, 0.6, 0.085], [1.18, 0.5, 0.485, 0.06], [1.34, 0.475, 0.375, 0.02], [1.45, 0.4, 0.28], [1.53, 0.21, 0.19]]
  const skull = [[1.38, 0.17, 0.17, 0.06], [1.45, 0.33, 0.33, 0.05], [1.58, 0.425, 0.4, 0.035], [1.76, 0.412, 0.392, 0.01], [1.95, 0.378, 0.37, -0.005], [2.11, 0.31, 0.31, -0.015], [2.21, 0.18, 0.18, -0.02], [2.25, 0, 0, -0.02]]
  return {
    scale: 0.92, arm: 0.555, leg: 0.2, shoulder: 1.37, lean: 0.24,
    body(b) {
      b.tube(form, 14, (k, i) => (k < 3 && i % 2 ? FOLD : CLOTH), { swell: (a, k, i) => (k < 2 ? 1 + (i % 2 ? 0.02 : -0.02) : 1) })
      b.wrap(form, () => 0.38, () => 0.455, 0.018, 0xe8c070, { n: 14, swell: (i) => (i % 2 ? 0.01 : -0.01) })
      const belt = (a) => 0.8 - 0.115 * cos(a) // it has slipped below his belly
      b.wrap(form, (a) => belt(a) - 0.045, (a) => belt(a) + 0.045, 0.022, 0x5b2f1f, { n: 14 }); b.box(0, 0.685, 0.665, 0.17, 0.13, 0.05, GOLD, 0, 0, 0.12)
      // Keys on an iron ring, and his purse.
      for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6, c = ((i + 1) * TAU) / 6, p = (g) => [-0.255 + sin(g) * 0.075, 0.6 + cos(g) * 0.075, 0.6, 0.016]; b.limb([p(a), p(c)], 3, IRON) }
      for (const [x, t, l] of [[-0.325, -0.28, 0.22], [-0.26, 0.02, 0.26], [-0.195, 0.3, 0.2]]) { b.box(x, 0.53 - l / 2, 0.61, 0.028, l, 0.028, IRON, t); b.box(x + 0.035 + sin(t) * l * 0.45, 0.55 - l, 0.61, 0.075, 0.06, 0.025, IRON, t) }
      b.ball(0.32, 0.55, 0.57, 0.12, 0.135, 0.1, 0x722f24, 7, 3); b.tube([[0.655, 0.045, 0.045, 0.57, 0.32], [0.72, 0.085, 0.075, 0.57, 0.32]], 6, 0x722f24); b.tube([[0.645, 0.058, 0.056, 0.57, 0.32], [0.67, 0.058, 0.056, 0.57, 0.32]], 6, GOLD)
      // The mantle: a thick roll round the neck, down the back, one fringed end before his left side.
      const back = [PI * 0.5, PI * 1.5]
      b.wrap(form, (a) => 0.56 + 0.05 * sin(a * 2), () => 1.5, (a, t) => 0.05 + 0.035 * (1 - t), (k, i) => (i % 2 ? GREEN : DEEP), { n: 9, bands: 3, from: back[0], to: back[1], swell: (i, t) => (i % 2 ? 0.025 : -0.01) * (1 - t) })
      b.tube([[1.33, 0.5, 0.41, 0.03], [1.43, 0.515, 0.425, 0.03], [1.52, 0.43, 0.37, 0.03], [1.57, 0.27, 0.25, 0.04]], 12, (k, i) => ((i + k) % 3 ? GREEN : DEEP), { swell: (a, k, i) => 1 + (i % 2 ? 0.025 : -0.025), up: (a) => -0.05 * cos(a) })
      const end = [0.36, 1.0], drop = (a) => 0.74 + 0.1 * (a - 0.36)
      b.wrap(form, drop, () => 1.42, (a, t) => 0.055, (k, i) => (i % 2 ? GREEN : DEEP), { n: 4, bands: 4, from: end[0], to: end[1], swell: (i) => (i % 2 ? 0.02 : 0) })
      b.wrap(form, (a) => drop(a) + 0.05, (a) => drop(a) + 0.1, 0.078, 0xe8c070, { n: 4, from: end[0], to: end[1] })
      for (let i = 0; i < 6; i++) { const a = end[0] + ((end[1] - end[0]) * (i + 0.5)) / 6, w = 0.045, p = (g, y) => { const [rx, rz, z] = girth(form, y); return [sin(g) * (rx + 0.06), y, z + cos(g) * (rz + 0.06)] }; b.tri(p(a - w, drop(a)), p(a, drop(a) - 0.1), p(a + w, drop(a)), GREEN) }
      b.ball(-0.29, 1.39, 0.4, 0.062, 0.062, 0.035, GOLD, 7, 3)
    },
    head(b) {
      b.tube(skull, 11, SKIN)
      b.ball(0, 1.475, 0.17, 0.27, 0.115, 0.22, RED, 8, 3) // his second chin
      for (const s of SIDES) {
        b.ball(s * 0.225, 1.66, 0.29, 0.13, 0.115, 0.095, 0xd58c60, 8, 4) // cheeks
        b.box(s * 0.152, 1.832, 0.372, 0.06, 0.075, 0.035, DARK, 0, s * 0.2); b.box(s * 0.155, 1.885, 0.378, 0.105, 0.035, 0.045, dim(SKIN, 0.86), 0.08 * s, s * 0.2) // heavy lids
        b.box(s * 0.165, 1.955, 0.375, 0.17, 0.05, 0.055, HAIR, 0.17 * s, s * 0.22)
        b.ball(s * 0.425, 1.8, -0.01, 0.055, 0.11, 0.085, RED, 5, 3)
      }
      b.ball(0, 1.755, 0.425, 0.088, 0.085, 0.09, RED, 7, 4); b.box(0.02, 1.61, 0.428, 0.17, 0.028, 0.03, 0x7a3324, 0.1)
      // What is left of his hair: a horseshoe from ear to ear, in tufts.
      const arc = [PI * 0.44, PI * 1.56]
      b.tube([[1.62, 0.36, 0.34, -0.03], [1.74, 0.445, 0.425, -0.02], [1.9, 0.45, 0.435, -0.02], [2.03, 0.37, 0.36, -0.02]], 9, (k, i) => ((i + k) % 2 ? HAIR : HAIR2), { from: arc[0], to: arc[1], swell: (a, k, i) => 1 + (i % 2 ? 0.035 : 0), up: (a, k, i) => (i % 2 ? 0.03 : -0.01) })
      for (const s of SIDES) b.ball(s * 0.4, 1.93, 0.05, 0.075, 0.1, 0.12, HAIR2, 6, 3), b.ball(s * 0.415, 1.86, -0.13, 0.075, 0.12, 0.13, HAIR, 6, 3)
    },
    upper(b, s) {
      b.tube([[-0.3, 0.17, 0.18], [-0.12, 0.185, 0.195], [0.04, 0.15, 0.17], [0.11, 0.06, 0.07], [0.12, 0, 0]], 9, (k, i) => (i % 2 ? CLOTH : FOLD)); b.tube([[-0.31, 0.178, 0.188], [-0.26, 0.182, 0.192]], 9, 0xe8c070)
      b.tube([[-0.38, 0.12, 0.125], [-0.2, 0.135, 0.14]], 8, SKIN)
    },
    fore(b, s) {
      b.tube([[-0.56, 0.085, 0.09], [-0.44, 0.115, 0.12], [-0.33, 0.12, 0.125]], 8, SKIN); b.ball(0, -0.62, 0.01, 0.1, 0.105, 0.11, SKIN, 7, 3)
      if (s < 0) b.tube([[-0.665, 0.085, 0.092, 0.01], [-0.635, 0.105, 0.112, 0.01]], 7, GOLD), b.box(-0.09, -0.65, 0.07, 0.06, 0.06, 0.06, 0xb62522, 0, 0.8)
      else b.tube([[-0.56, 0.105, 0.11], [-0.515, 0.11, 0.115]], 8, GOLD)
    },
    thigh(b) { b.tube([[-0.32, 0.125, 0.13], [0, 0.15, 0.15]], 8, SKIN) },
    shin(b) { b.tube([[-0.55, 0.1, 0.105], [-0.4, 0.135, 0.145, -0.01], [-0.3, 0.12, 0.125]], 8, SKIN); foot(b, -0.298, 0x8a4326, 0x3a201b, { wide: 0.27, long: 0.42 }); b.tube([[-0.53, 0.115, 0.12], [-0.45, 0.13, 0.135]], 8, 0x8a4326) },
  }
})()

// ---- The porter: carries jars up from the salt quay. Sixty, long and sinewy, from the East; grey curls and a full beard; tunic off the right shoulder to work in.
const porter = (() => {
  const SKIN = 0xb9713f, LIT = 0xcd8554, HAIR = 0x8f8a84, LIGHT = 0xb3ada4, ROOT = 0x6a625c, CLOTH = 0xb1976d, FOLD = 0x9c835c, SASH = 0x7f573c, SACK = 0xdcc592, CLAY = 0xcc643c, DARK = 0x2c1a16
  const form = [[0.98, 0.265, 0.225], [1.1, 0.31, 0.25, 0.015], [1.26, 0.385, 0.285, 0.03], [1.38, 0.41, 0.255, 0.03], [1.47, 0.29, 0.2, 0.035], [1.53, 0.15, 0.14, 0.04]]
  const shirt = [[0.46, 0.37, 0.4], [0.7, 0.34, 0.345], [0.9, 0.285, 0.25], [1.0, 0.3, 0.26, 0.005], ...form.slice(1)]
  const skull = [[1.42, 0.12, 0.12, 0.1], [1.52, 0.25, 0.25, 0.085], [1.67, 0.345, 0.335, 0.06], [1.83, 0.388, 0.365, 0.045], [2.0, 0.37, 0.36, 0.03], [2.15, 0.26, 0.26, 0.015], [2.22, 0, 0, 0.01]]
  return {
    scale: 0.98, arm: 0.445, leg: 0.165, shoulder: 1.38, lean: 0.07,
    body(b) {
      b.tube(form, 10, SKIN)
      b.ball(-0.15, 1.285, 0.245, 0.145, 0.095, 0.09, LIT, 6, 3) // chest
      b.limb([[-0.36, 1.44, 0.1, 0.028], [-0.03, 1.425, 0.22, 0.024]], 4, LIT) // collarbone
      b.tube([[1.4, 0.135, 0.135, 0.05], [1.66, 0.115, 0.12, 0.08]], 8, SKIN)
      // One shoulder bare: up over the left, under the right arm.
      const high = (a) => 1.2 + 0.3 * sin(a - 0.12), hem = (a) => 0.49 + 0.045 * sin(a * 2 + 0.6)
      b.wrap(shirt, hem, () => 0.95, 0.02, (k, i) => (i % 2 ? CLOTH : FOLD), { n: 14, bands: 2, swell: (i, t) => (i % 2 ? 0.024 : -0.012) * (1 - t) })
      b.wrap(shirt, () => 0.95, high, (a, t) => 0.045 - 0.012 * t, (k, i) => ((i + k) % 2 ? CLOTH : FOLD), { n: 14, bands: 2, swell: (i, t) => (i % 2 ? 0.012 : 0) })
      b.box(0.17, 0.66, 0.375, 0.15, 0.15, 0.025, 0x8d6a4a, 0.12, 0.3, 0.05) // a patch
      for (const y of [0.925, 0.975]) b.wrap(shirt, (a) => y - 0.03 + 0.01 * cos(a), (a) => y + 0.02 + 0.01 * cos(a), 0.062, y < 0.95 ? SASH : 0x8f6546, { n: 10 }) // rope, twice round
      b.limb([[-0.13, 0.93, 0.32, 0.03], [-0.17, 0.75, 0.38, 0.022], [-0.15, 0.62, 0.4, 0.03]], 4, SASH)
      // A folded sack on the shoulder that carries, and a jar on his back by a strap over it.
      b.tube([[1.45, 0.17, 0.25, 0.0, 0.33], [1.49, 0.19, 0.28, 0.0, 0.33], [1.56, 0.17, 0.26, 0.0, 0.32], [1.6, 0.1, 0.17, 0.0, 0.31]], 8, (k, i) => (k === 1 ? 0xc7ab77 : SACK), { shut: true, up: (a) => -0.055 * sin(a) })
      b.limb([[0.27, 1.6, 0.05, 0.03], [0.2, 1.46, 0.29, 0.03], [0.02, 1.2, 0.36, 0.03], [-0.2, 1.02, 0.29, 0.03], [-0.33, 0.96, 0.05, 0.03], [-0.2, 0.92, -0.35, 0.03]], 4, 0x6a3a24, 1.7)
      b.limb([[0.27, 1.6, 0.05, 0.03], [0.22, 1.5, -0.25, 0.03], [0.08, 1.32, -0.42, 0.03]], 4, 0x6a3a24, 1.7)
      const jar = [[0.44, 0.03], [0.55, 0.075], [0.72, 0.17], [0.98, 0.225], [1.18, 0.215], [1.3, 0.115], [1.36, 0.065], [1.56, 0.062], [1.62, 0.095], [1.66, 0.08]].map(([y, r]) => [y, r, r, -0.5 - (y - 1) * 0.05, -0.02 + (y - 1) * 0.12])
      b.tube(jar, 8, (k) => (k === 7 || k === 8 ? 0xe08a58 : k === 3 ? 0xb8552f : CLAY))
      for (const s of SIDES) b.limb([[s * 0.075 + 0.05, 1.55, -0.53, 0.024], [s * 0.17 + 0.045, 1.5, -0.525, 0.024], [s * 0.17 + 0.02, 1.27, -0.51, 0.026]], 4, 0xb8552f)
    },
    head(b) {
      const r = dice(71)
      b.tube(skull, 10, (k) => (k < 3 ? SKIN : LIT))
      for (const s of SIDES) {
        b.box(s * 0.15, 1.825, 0.397, 0.058, 0.07, 0.035, DARK, 0, s * 0.2); b.box(s * 0.155, 1.905, 0.405, 0.165, 0.055, 0.07, ROOT, 0.16 * s, s * 0.24) // deep under his brows
        b.ball(s * 0.39, 1.8, 0.04, 0.05, 0.1, 0.075, SKIN, 4, 3)
        b.ball(s * 0.085, 1.655, 0.4, 0.115, 0.045, 0.055, LIGHT, 6, 3, s * 0.3) // moustache
      }
      b.limb([[0, 1.89, 0.385, 0.04], [0, 1.8, 0.46, 0.058], [0, 1.735, 0.445, 0.062]], 5, SKIN) // a big arched nose
      b.box(0, 2.0, 0.39, 0.2, 0.018, 0.02, SKIN)
      // The beard, from ear to ear and down on his chest.
      b.tube([[1.18, 0.05, 0.04, 0.3], [1.3, 0.17, 0.12, 0.255], [1.44, 0.285, 0.24, 0.17], [1.6, 0.355, 0.33, 0.085]], 9, (k, i) => ((i + k) % 2 ? HAIR : LIGHT), { from: -PI * 0.62, to: PI * 0.62, swell: (a, k, i) => 1 + (i % 2 ? 0.09 : -0.03) })
      for (const s of SIDES) for (const [x, y, z, q] of [[0.36, 1.68, 0.12, 0.085], [0.385, 1.79, 0.1, 0.066], [0.285, 1.53, 0.26, 0.095], [0.15, 1.42, 0.345, 0.09], [0.2, 1.31, 0.29, 0.08]]) b.tuft(s * x, y, z, s * x, -0.15, z, q, q * 0.75, r() < 0.5 ? HAIR : LIGHT, r() * 3)
      b.tuft(0, 1.5, 0.385, 0, -0.1, 1, 0.085, 0.06, LIGHT, 0.3); b.tuft(0, 1.33, 0.35, 0, -0.2, 1, 0.09, 0.06, HAIR, 1)
      // Close curls, gone back at the temples.
      b.tube([[1.6, 0.31, 0.24, -0.05], [1.76, 0.392, 0.33, -0.01], [2.0, 0.385, 0.35, 0.0], [2.16, 0.28, 0.28, 0.0], [2.24, 0, 0, 0]], 8, ROOT, { up: (a, k) => (k < 3 ? [0.5, 0.36, 0.13][k] * max(0, cos(a)) ** 0.6 : 0) })
      const curl = (h, g) => { const m = Math.sqrt(max(0, 1 - h * h)), x = sin(g) * m, z = cos(g) * m, q = 0.098 + r() * 0.025; b.tuft(x * 0.385, 1.9 + h * 0.325, z * 0.355 + 0.004, x, h, z, q, 0.065 + r() * 0.03, [HAIR, HAIR, LIGHT, 0xa09a92][Math.floor(r() * 4)], r() * 3) }
      for (const [h, list] of [[0.98, [0]], [0.8, [0.35, 1.4, 2.45, 3.5, 4.55, 5.6]], [0.48, [1.12, 1.72, 2.32, 2.92, 3.52, 4.12, 4.72, 5.2]], [0.08, [1.55, 2.1, 2.65, 3.2, 3.75, 4.3, 4.74]], [-0.34, [1.95, 2.4, 2.9, 3.4, 3.9, 4.33]], [-0.7, [2.3, 2.85, 3.4, 3.95]]]) for (const g of list) curl(h, g)
      for (const g of [-0.62, -0.2, 0.22, 0.64]) curl(0.68 + r() * 0.05, g) // along the forehead
    },
    upper(b, s) {
      b.ball(0, -0.01, 0, 0.135, 0.15, 0.15, s < 0 ? LIT : CLOTH, 7, 3); b.tube([[-0.36, 0.078, 0.085], [-0.2, 0.108, 0.118], [-0.06, 0.112, 0.12]], 8, SKIN)
      if (s > 0) b.tube([[-0.17, 0.15, 0.16], [-0.04, 0.145, 0.155]], 8, (k, i) => (i % 2 ? CLOTH : FOLD))
    },
    fore(b, s) {
      b.tube([[-0.57, 0.062, 0.066], [-0.42, 0.098, 0.104], [-0.33, 0.082, 0.088]], 8, SKIN); b.ball(0, -0.63, 0.01, 0.085, 0.115, 0.1, LIT, 6, 3)
      if (s < 0) b.tube([[-0.58, 0.078, 0.082], [-0.47, 0.1, 0.105]], 8, 0x6a3a24)
    },
    thigh(b) { b.tube([[-0.32, 0.092, 0.1], [-0.12, 0.125, 0.13], [0, 0.12, 0.12]], 8, SKIN) },
    shin(b, s) {
      b.tube([[-0.55, 0.066, 0.072], [-0.4, 0.108, 0.12, -0.02], [-0.3, 0.09, 0.098]], 8, SKIN)
      for (let i = 0; i < 1; i++) b.tube([[-0.545 + i * 0.07, 0.094 + i * 0.012, 0.1 + i * 0.014, -0.006 * i], [-0.42 + i * 0.07, 0.112 + i * 0.012, 0.108 + i * 0.014, -0.007 * i]], 8, i % 2 ? 0xe6d3a6 : 0xd3bc8a, { up: (a) => 0.018 * sin(a + i) * s }) // rags round his shins: it is January
      foot(b, -0.298, SKIN, 0x4a2a1f, { wide: 0.25, long: 0.42 }); b.box(0, -0.525, 0.15, 0.26, 0.05, 0.06, 0x6a3a24); b.box(0, -0.5, 0.05, 0.24, 0.05, 0.05, 0x6a3a24)
    },
  }
})()

export const DESIGNS = { flavia, murrius, porter }
