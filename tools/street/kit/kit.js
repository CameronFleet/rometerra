// The modelling kit of the three landmarks (Cameron's blind pick, design A): a flat-shaded mesh builder with vertex
// colours, plus soft shade and lamplight worked out per corner. Runs in Node only (tools/landmarks/bake.mjs); the game
// loads the finished arrays.
export const pi = Math.PI, tau = 2 * pi
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const cache = new Map()
export function rgb(hex) {
  if (Array.isArray(hex)) return hex
  if (!cache.has(hex)) cache.set(hex, [lin((hex >> 16) / 255), lin(((hex >> 8) & 255) / 255), lin((hex & 255) / 255)])
  return cache.get(hex)
}
// Darken towards a warm brown, never towards grey.
export const dim = (c, k) => { const q = rgb(c); return [q[0] * k, q[1] * k ** 1.08, q[2] * k ** 1.18] }
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return p.map((v, i) => v + (q[i] - v) * t) }
export const C = {
  stone: 0xf5dfbc, ivory: 0xfff1ce, white: 0xfff6e0, trim: 0xd3ab80, shadow: 0x9e6a50, brick: 0xcc643c, red: 0xb62522, wine: 0x801d22,
  gold: 0xffbf45, wood: 0x844128, dark: 0x492421, tiles: [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], teal: 0x26787a, navy: 0x174056,
  bronze: 0x8a5a2c, verdigris: 0x4b7d6c, ember: 0xff8a2a, flame: 0xffd25e,
}

export function builder(T, seed = 7) {
  const pos = [], col = [], self = [], thin = [] // thin: 1 where both faces can be seen
  const stack = []
  let m = null, flip = false, glow = 0, two = 0, s = seed
  const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  const jit = (c, a) => { const k = 1 + (rand() - 0.5) * 2 * a, w = (rand() - 0.5) * a * 0.5, q = rgb(c); return [q[0] * k * (1 + w), q[1] * k, q[2] * k * (1 - w)] }
  const put = (p, c, k) => {
    if (m) {
      const e = m.elements, [x, y, z] = p
      pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14])
    } else pos.push(p[0], p[1], p[2])
    if (k === 1) col.push(c[0], c[1], c[2])
    else col.push(c[0] * k, c[1] * k ** 1.08, c[2] * k ** 1.18)
    self.push(glow)
    thin.push(two)
  }
  function tri(a, b, c, color, ka = 1, kb = 1, kc = 1) {
    const q = rgb(color)
    if (flip) { put(a, q, ka); put(c, q, kc); put(b, q, kb) } else { put(a, q, ka); put(b, q, kb); put(c, q, kc) }
  }
  function quad(a, b, c, d, color, ka = 1, kb = 1, kc = 1, kd = 1) { tri(a, b, c, color, ka, kb, kc); tri(a, c, d, color, ka, kc, kd) }
  // Run fn in a local frame: moved to x, y, z, turned by ry (then rx, rz), scaled.
  function at(x, y, z, fn, ry = 0, scale = 1, rx = 0, rz = 0) {
    const k = Array.isArray(scale) ? scale : [scale, scale, scale]
    const l = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(...k))
    stack.push([m, flip])
    m = m ? new T.Matrix4().multiplyMatrices(m, l) : l
    if (k[0] * k[1] * k[2] < 0) flip = !flip
    fn()
    ;[m, flip] = stack.pop()
  }
  // Box centred on x and z, standing on y. faces: any of 'f b l r t d' (front, back, left, right, top, down).
  function box(x, y, z, w, h, d, color, faces = 'fblrt', ry = 0) {
    if (ry) return at(x, y, z, () => box(0, 0, 0, w, h, d, color, faces), ry)
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2
    if (faces.includes('f')) quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], color)
    if (faces.includes('b')) quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], color)
    if (faces.includes('l')) quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], color)
    if (faces.includes('r')) quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], color)
    if (faces.includes('t')) quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], color)
    if (faces.includes('d')) quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color)
  }
  const colorOf = (c, i) => (Array.isArray(c) && (Array.isArray(c[0]) || c[0] > 9) ? c[i % c.length] : c)
  // Turned solid. profile: [radius, y, shade?] from bottom to top. Angle 0 faces +z and grows towards +x.
  function lathe(profile, n, color, a0 = 0, a1 = tau, phase = 0) {
    for (let j = 0; j < profile.length - 1; j++) {
      const [r, y, k = 1] = profile[j], [R, Y, K = 1] = profile[j + 1], c = colorOf(color, j)
      for (let i = 0; i < n; i++) {
        const p = phase + a0 + ((a1 - a0) * i) / n, q = phase + a0 + ((a1 - a0) * (i + 1)) / n
        const A = [r * Math.sin(p), y, r * Math.cos(p)], B = [r * Math.sin(q), y, r * Math.cos(q)]
        const D = [R * Math.sin(p), Y, R * Math.cos(p)], E = [R * Math.sin(q), Y, R * Math.cos(q)]
        if (r < 1e-4) tri(A, E, D, c, k, K, K)
        else if (R < 1e-4) tri(A, B, D, c, k, k, K)
        else quad(A, B, E, D, c, k, k, K, K)
      }
    }
  }
  // Moulding run round a rectangle with mitred corners. profile: [out, y, shade?]. sides: any of 'f b l r'.
  function frame(profile, x0, x1, z0, z1, color, step = 1.6, sides = 'fblr') {
    for (let j = 0; j < profile.length - 1; j++) {
      const [o, y, k = 1] = profile[j], [O, Y, K = 1] = profile[j + 1], c = colorOf(color, j)
      const run = (P, Q, R, S, len) => {
        const n = Math.max(1, Math.round(len / step)), l = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t]
        for (let i = 0; i < n; i++) quad(l(P, Q, i / n), l(P, Q, (i + 1) / n), l(S, R, (i + 1) / n), l(S, R, i / n), c, k, k, K, K)
      }
      const w = x1 - x0, d = z1 - z0
      if (sides.includes('f')) run([x0 - o, y, z1 + o], [x1 + o, y, z1 + o], [x1 + O, Y, z1 + O], [x0 - O, Y, z1 + O], w)
      if (sides.includes('r')) run([x1 + o, y, z1 + o], [x1 + o, y, z0 - o], [x1 + O, Y, z0 - O], [x1 + O, Y, z1 + O], d)
      if (sides.includes('b')) run([x1 + o, y, z0 - o], [x0 - o, y, z0 - o], [x0 - O, Y, z0 - O], [x1 + O, Y, z0 - O], w)
      if (sides.includes('l')) run([x0 - o, y, z0 - o], [x0 - o, y, z1 + o], [x0 - O, Y, z1 + O], [x0 - O, Y, z0 - O], d)
    }
  }
  // One dressed block: four corners in wall coordinates, a sunk joint all round and a flat face.
  function block(map, p, color, joint = 0.05, sunk = 0.04, h = 0, jointShade = 0.62) {
    const lerp = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.min(0.4, d / l); return [(b[0] - a[0]) * t, (b[1] - a[1]) * t] }
    const o = p.map((q) => map(q[0], q[1], -sunk))
    const i = p.map((q, k) => { const a = lerp(q, p[(k + 1) % 4], joint), b = lerp(q, p[(k + 3) % 4], joint); return map(q[0] + a[0] + b[0], q[1] + a[1] + b[1], h) })
    quad(i[0], i[1], i[2], i[3], color)
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; quad(o[k], o[n], i[n], i[k], color, jointShade, jointShade, 0.95, 0.95) }
  }
  // Coursed masonry over a wall map (u along, v up, h out). rows: y of each joint. len(i): block length in row i.
  function courses(map, u0, u1, rows, len, o) {
    const { holes = [], color, vary = 0.05, joint = 0.05, sunk = 0.04, rough = 0, plain = false, jointShade } = o
    for (let i = 0; i < rows.length - 1; i++) {
      const v0 = rows[i], v1 = rows[i + 1], L = typeof len === 'function' ? len(i) : len
      let spans = [[u0, u1]]
      for (const q of holes) if (Math.min(v1, q[3]) - Math.max(v0, q[2]) > 0.3 * (v1 - v0))
        spans = spans.flatMap(([a, b]) => (q[1] <= a || q[0] >= b ? [[a, b]] : [[a, q[0]], [q[1], b]].filter(([c, d]) => d - c > 0.01)))
      for (const [a, b] of spans) {
        const cuts = [a]
        for (let u = u0 + (i % 2 ? L / 2 : L); u < b; u += L) if (u > a + L * 0.3 && u < b - L * 0.3) cuts.push(u)
        cuts.push(b)
        for (let k = 0; k < cuts.length - 1; k++) {
          const p = [[cuts[k], v0], [cuts[k + 1], v0], [cuts[k + 1], v1], [cuts[k], v1]], c = jit(typeof color === 'function' ? color(i, v0) : color, vary)
          if (plain) quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map((e, n) => map(p[n][0] + e[0] * 0.012, p[n][1] + e[1] * 0.012, 0)), c)
          else block(map, p, c, joint, sunk, rand() * rough, jointShade)
        }
      }
    }
  }
  // Fluted shaft with a gentle swelling, scooped flute ends and shaded grooves. Doric = sharp edges.
  function shaft(r0, r1, h, n, color, { a0 = 0, a1 = tau, rings = 1, deep = 0.1, sharp = false, y = 0 } = {}) {
    const whole = a1 - a0 > tau - 0.01, step = tau / n, first = whole ? 0 : Math.round(a0 / step), last = whole ? n : Math.round(a1 / step)
    const R = (t) => r0 + (r1 - r0) * t ** 1.7
    const levels = sharp ? [[0, 1, 1]] : [[0, 1.07, 0], [0.014, 1, 0], [0.036, 1, 1]]
    for (let i = 1; i <= rings; i++) levels.push([0.036 + (0.934 * i) / (rings + 1), 1, 1])
    if (sharp) levels.push([1, 1, 1])
    else levels.push([0.968, 1, 1], [1, 1.02, 0])
    const pts = []
    for (let i = first; i < last; i++) {
      const a = (i - 0.5) * step
      if (sharp) pts.push([a, 0], [a + step / 2, 1])
      else pts.push([a, 0], [a + step * 0.3, 0], [a + step * 0.65, 1])
    }
    pts.push([(last - 0.5) * step, 0])
    for (let j = 0; j < levels.length - 1; j++) {
      const [t, f, d] = levels[j], [t2, f2, d2] = levels[j + 1]
      const P = (q, tt, ff, dd) => { const r = R(tt) * ff * (1 - deep * q[1] * dd); return [r * Math.sin(q[0]), y + tt * h, r * Math.cos(q[0])] }
      const K = (q, dd) => (q[1] && dd ? (sharp ? 0.78 : 0.6) : 1)
      if (!sharp && d !== d2) { // flute end: a symmetrical scoop between two flat fillets
        for (let i = 0; i + 3 < pts.length; i += 3) {
          const lo = (k, dd = 0) => P(pts[i + k], t, f, dd), hi = (k, dd = 0) => P(pts[i + k], t2, f2, dd)
          quad(lo(0), lo(1), hi(1), hi(0), color)
          if (d2) { const m = hi(2, 1); tri(lo(1), lo(3), m, color, 0.9, 0.9, 0.6); tri(lo(1), m, hi(1), color, 1, 0.6, 1); tri(lo(3), hi(3), m, color, 1, 1, 0.6) }
          else { const m = lo(2, 1); tri(m, hi(3), hi(1), color, 0.6, 0.9, 0.9); tri(lo(1), m, hi(1), color, 1, 0.6, 1); tri(m, lo(3), hi(3), color, 0.6, 1, 1) }
        }
        continue
      }
      if (!d && !d2 && !sharp) { // plain ring
        for (let i = 0; i + 3 < pts.length; i += 3) for (const [k, n] of [[0, 1], [1, 3]]) quad(P(pts[i + k], t, f, 0), P(pts[i + n], t, f, 0), P(pts[i + n], t2, f2, 0), P(pts[i + k], t2, f2, 0), color)
        continue
      }
      for (let i = 0; i < pts.length - 1; i++)
        quad(P(pts[i], t, f, d), P(pts[i + 1], t, f, d), P(pts[i + 1], t2, f2, d2), P(pts[i], t2, f2, d2), color, K(pts[i], d), K(pts[i + 1], d), K(pts[i + 1], d2), K(pts[i], d2))
    }
  }
  // Bevelled relief: a star-shaped outline (counter-clockwise, facing +z).
  function relief(pts, depth, color, inset = 0.72, edge = 0.7) {
    const c = [0, 0]
    for (const p of pts) { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length }
    const I = pts.map((p) => [c[0] + (p[0] - c[0]) * inset, c[1] + (p[1] - c[1]) * inset, depth])
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length
      quad([...pts[i], 0], [...pts[j], 0], I[j], I[i], color, edge, edge, 1, 1)
      tri([c[0], c[1], depth * 1.15], I[i], I[j], color)
    }
  }
  // Palm-leaf ornament, w wide and h tall, standing on y = 0: a fan of rounded petals over a small boss.
  function palmette(w, h, depth, color, petals = 7, both = false, heart = color) {
    const side = () => {
      const o = h * 0.2, half = (petals - 1) / 2
      for (let k = petals - 1; k >= 0; k--) {
        const i = k % 2 ? -(k + 1) / 2 : k / 2, a = (i / half) * 1.62, u = Math.abs(i) / half
        const L = (1 - u) * (h - o) + u * w * 0.5, W = (h * 0.62) / petals * (1.25 - 0.2 * u)
        at(0, o, 0.0, () => relief([[-W * 0.3, h * 0.04], [W * 0.3, h * 0.04], [W, L * 0.72], [W * 0.62, L * 0.94], [0, L], [-W * 0.62, L * 0.94], [-W, L * 0.72]], depth * (1 - 0.25 * u), color, 0.6, 0.62), 0, 1, 0, -a)
      }
      relief([[w * 0.3, 0], [w * 0.26, o * 0.9], [w * 0.1, o * 1.6], [-w * 0.1, o * 1.6], [-w * 0.26, o * 0.9], [-w * 0.3, 0]], depth * 1.3, heart, 0.7, 0.75)
    }
    side()
    if (both) at(0, 0, 0, side, pi)
  }
  // Small rounded eave tile end.
  const antefix = (w, h, depth, color) => both(() => relief([[w * 0.5, 0], [w * 0.55, h * 0.55], [w * 0.32, h * 0.88], [0, h], [-w * 0.32, h * 0.88], [-w * 0.55, h * 0.55], [-w * 0.5, 0]], depth, color, 0.62, 0.66))
  function limb(a, b, r0, r1, color, n = 7, caps = true) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()), e = new T.Euler().setFromQuaternion(q, 'YXZ')
    at(a[0], a[1], a[2], () => lathe(caps ? [[0, 0], [r0, 0], [r1, l], [0, l]] : [[r0, 0], [r1, l]], n, color), e.y, 1, e.x, e.z)
  }
  function blob(x, y, z, rx, ry, rz, color, n = 8) {
    at(x, y, z, () => lathe([[0, -1], [0.72, -0.69], [1, 0], [0.72, 0.69], [0, 1]], n, color), 0, [rx, ry, rz])
  }
  // Roof of pan and cover tiles. map(u, s, h): u along the eave, s up the slope 0..1, h off the roof.
  function tiles(map, cols, rows, shades, { cover = 0.2, high = 0.13, lip = 0.05, pans = true, vary = 0.07 } = {}) {
    const pick = () => jit(shades[Math.floor(rand() * shades.length)], vary)
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const a = i / cols, b = (i + 1) / cols, s0 = j / rows, s1 = (j + 1) / rows
      if (pans) {
        const c = pick()
        quad(map(a, s0, lip), map(b, s0, lip), map(b, s1, 0), map(a, s1, 0), c, 1, 1, 0.8, 0.8)
        quad(map(a, s0, 0), map(b, s0, 0), map(b, s0, lip), map(a, s0, lip), c, 0.55, 0.55, 0.9, 0.9)
      }
      const c = pick(), w = (cover / cols) * 0.5, u = (a + b) / 2, W = w * 1.12, n = w * 0.92, t = high
      const lo = [map(u - W, s0, 0), map(u - W * 0.55, s0, t + lip), map(u + W * 0.55, s0, t + lip), map(u + W, s0, 0)]
      const hi = [map(u - n, s1, 0), map(u - n * 0.55, s1, t), map(u + n * 0.55, s1, t), map(u + n, s1, 0)]
      for (let k = 0; k < 3; k++) quad(lo[k], lo[k + 1], hi[k + 1], hi[k], c, k === 0 ? 0.7 : 1, k === 2 ? 0.7 : 1, k === 2 ? 0.7 : 1, k === 0 ? 0.7 : 1)
      quad(lo[0], lo[3], lo[2], lo[1], c, 0.6, 0.6, 0.8, 0.8)
    }
  }
  const roofing = (...a) => both(() => tiles(...a))
  const lit = (v, fn) => { const was = glow; glow = v; fn(); glow = was }
  const both = (fn) => { const was = two; two = 1; fn(); two = was }
  return { pos, col, self, thin, both, tri, quad, at, box, lathe, frame, block, courses, shaft, relief, palmette, antefix, limb, blob, tiles: roofing, rand, jit, lit }
}

// ---------------------------------------------------------------------------------------------- classical parts
// Attic base standing on y = 0, h tall, for a shaft of radius r.
export function atticBase(b, r, h, color, { n = 12, plinth = true, a0 = 0, a1 = tau, wide = 1.42 } = {}) {
  const p = plinth ? h * 0.3 : 0, H = h - p, R = r * wide
  if (plinth) b.box(0, 0, 0, R * 2, p, R * 2, color)
  const y = (t) => p + H * t
  b.lathe([[R * 0.94, y(0), 0.7], [R, y(0.2)], [R * 0.94, y(0.4)], [R * 0.79, y(0.5), 0.55], [R * 0.88, y(0.7), 0.9], [R * 0.86, y(0.94)], [r * 1.07, y(1), 0.8]], n, color, a0, a1)
}
// Scroll facing +z, unwinding to the left, with a sunk channel and a raised eye.
function scroll(b, r, color, eye, turns = 1.8, n = 15) {
  const d = r * 0.26
  for (let i = 0; i < 9; i++) { const p = (i * tau) / 9, q = p + tau / 9; b.tri([0, 0, 0], [Math.cos(p) * r, Math.sin(p) * r, 0], [Math.cos(q) * r, Math.sin(q) * r, 0], color, 0.5, 0.5, 0.5) }
  const R = (t) => r * (1 - 0.74 * t ** 0.85), W = (t) => r * (0.24 - 0.1 * t)
  const P = (t, k, z) => { const a = pi / 2 - t * turns * tau, q = R(t) - k * W(t); return [Math.cos(a) * q, Math.sin(a) * q, z] }
  for (let i = 0; i < n; i++) {
    const t = i / n, u = (i + 1) / n
    b.quad(P(t, 0, d), P(t, 1, d), P(u, 1, d), P(u, 0, d), color)
    b.quad(P(t, 1, d), P(t, 1, 0), P(u, 1, 0), P(u, 1, d), color, 0.8, 0.5, 0.5, 0.8)
  }
  b.at(0, 0, 0, () => b.relief(Array.from({ length: 5 }, (_, i) => [Math.cos((i * tau) / 5) * r * 0.26, Math.sin((i * tau) / 5) * r * 0.26]), d * 1.25, eye, 0.7, 0.8), 0)
}
// Ionic capital on a shaft top of radius r. kind: 'free' (faces front and back), 'wall' (front only), 'corner' (front and +x, angle scroll at 45 degrees).
export function ionic(b, r, color, accent, kind) {
  const R = r * 0.7, X = r * 1.24, Y = r * 0.5, Z = r * 1.06, top = r * 1.22
  const spin = kind === 'wall' ? [-pi / 2, pi / 2] : [0, tau], seg = kind === 'wall' ? 8 : 16
  b.lathe([[r * 1.04, -r * 0.1, 0.8], [r * 1.12, r * 0.08]], seg, accent, ...spin)
  // egg moulding: every other facet dark
  for (let i = 0; i < seg; i++) {
    const w = (spin[1] - spin[0]) / seg, a = spin[0] + i * w
    b.lathe([[r * 1.02, r * 0.1, 0.7], [r * 1.24, r * 0.34], [r * 1.3, r * 0.6]], 1, i % 2 ? color : dim(color, 0.62), a, a + w)
  }
  const back = kind === 'wall' ? -r * 0.05 : -Z, slab = (Z + back) / 2
  b.box(0, r * 0.52, slab, X * 2, r * 0.5, Z - back, color, 'fblrd')
  b.box(0, r * 0.62, slab + r * 0.05, X * 1.5, r * 0.18, Z - back + r * 0.02, dim(color, 0.62), 'f')
  b.frame([[0, 0, 0.7], [r * 0.14, r * 0.12], [r * 0.14, r * 0.26]].map(([o, y, k]) => [o, r * 1.0 + y, k]), -r * 1.18, r * 1.18, back - (kind === 'wall' ? 0 : r * 0.1), r * 1.14, color, 9, kind === 'wall' ? 'flr' : 'fblr')
  const pair = (x, both) => b.at(0, 0, 0, () => {
    b.at(X, Y, Z, () => scroll(b, R, color, accent))
    if (both) b.at(X, Y, -Z, () => b.at(0, 0, 0, () => scroll(b, R, color, accent), 0, [-1, 1, 1]), pi)
    // bolster between the scrolls, pinched in the middle
    const L = both ? 2 * Z : Z + r * 0.1
    b.at(X, Y, Z, () => b.lathe((both ? [[R, 0, 0.9], [R * 0.72, L * 0.36, 0.75], [R * 0.72, L * 0.64, 0.75], [R, L, 0.9]] : [[R, 0, 0.9], [R * 0.74, L * 0.6, 0.75]]), 9, color), 0, 1, -pi / 2)
  }, 0, [x, 1, 1])
  if (kind !== 'corner') { pair(1, kind === 'free'); pair(-1, kind === 'free'); return }
  pair(-1, false)
  b.at(0, 0, 0, () => pair(1, false), pi / 2)
  // The angle scroll points out along the diagonal, with a spiral on each cheek.
  b.at(0, 0, 0, () => b.both(() => {
    const D = X * 1.36, t = r * 0.17
    b.at(D, Y, 0, () => {
      b.at(0, 0, t, () => scroll(b, R * 1.04, color, accent))
      b.at(0, 0, -t, () => b.at(0, 0, 0, () => scroll(b, R * 1.04, color, accent), 0, [-1, 1, 1]), pi)
      b.at(0, 0, t, () => b.lathe([[R * 1.04, 0], [R * 1.04, 2 * t]], 12, color), 0, 1, -pi / 2)
    })
    b.box(D * 0.6, r * 0.52, 0, D * 0.8, r * 0.5, 2 * t, color, 'fbrd')
  }), pi / 4 - pi / 2)
}
// Corinthian capital: h tall on a shaft top of radius r.
export function corinthian(b, r, h, color, accent, { rich = true } = {}) {
  const bell = (t) => r * (0.96 + 0.06 * t + 0.34 * t ** 4)
  b.lathe([[r * 1.0, -h * 0.05, 0.8], [r * 1.12, -h * 0.015], [r * 0.98, h * 0.02, 0.6]], rich ? 12 : 8, accent)
  b.lathe([[bell(0), 0, 0.5], [bell(0.5), h * 0.45, 0.5], [bell(0.86), h * 0.86, 0.75]], rich ? 10 : 8, color)
  const leaf = (a, H, w, out, from) => b.at(0, 0, 0, () => b.both(() => {
    const L = [[bell(0) + 0.02 * r, 0, 0.78, 0.62], [bell(0.3) + 0.1 * r, H * 0.42, 1, 0.8], [bell(0.5) + 0.2 * r, H * 0.8, 0.92, 0.96], [bell(0.5) + (0.24 + out) * r, H, 0.66, 1.06], [bell(0.5) + (0.42 + out) * r, H * 0.86, 0.12, 1.0]]
    for (let i = 0; i < L.length - 1; i++) {
      const [q, y, u, k] = L[i], [q2, y2, u2, k2] = L[i + 1], e = 0.1 * r
      const m1 = [0, from + y, q + e], m2 = [0, from + y2, q2 + e]
      b.quad([-u * w, from + y, q - e * 0.6], m1, m2, [-u2 * w, from + y2, q2 - e * 0.6], color, k * 0.72, k, k2, k2 * 0.72)
      b.quad(m1, [u * w, from + y, q - e * 0.6], [u2 * w, from + y2, q2 - e * 0.6], m2, color, k, k * 0.72, k2 * 0.72, k2)
    }
  }), a)
  const n = 8
  if (!rich) for (let i = 0; i < n; i++) b.at(0, 0, 0, () => b.both(() => {
    const w = r * 0.34, q = r * 1.05, d = i % 2 ? h * 0.62 : h * 0.44
    b.quad([-w, h * 0.02, q], [w, h * 0.02, q], [w * 0.8, d, q + r * 0.2], [-w * 0.8, d, q + r * 0.2], color, 0.66, 0.66, 1, 1)
    b.quad([-w * 0.8, d, q + r * 0.2], [w * 0.8, d, q + r * 0.2], [w * 0.3, d * 0.86, q + r * 0.42], [-w * 0.3, d * 0.86, q + r * 0.42], color, 1.05, 1.05, 0.9, 0.9)
  }), (i * tau) / n)
  else for (let i = 0; i < n; i++) leaf((i * tau) / n, h * 0.4, r * 0.36, 0.1, h * 0.02)
  if (rich) for (let i = 0; i < n; i++) leaf(((i + 0.5) * tau) / n, h * 0.66, r * 0.34, 0.16, h * 0.04)
  const edge = r * 1.86
  for (let i = 0; i < 4; i++) b.at(0, 0, 0, () => {
    const R = h * 0.115, w = r * 0.2, z = edge * 0.86, y = h * 0.76
    b.both(() => b.quad([-w * 0.7, h * 0.5, r * 1.12], [w * 0.7, h * 0.5, r * 1.12], [w, y + R * 0.8, z - R * 0.4], [-w, y + R * 0.8, z - R * 0.4], color, 0.7, 0.7, 1, 1))
    if (rich) b.at(-w, y, z, () => b.lathe([[0, 0, 0.7], [R, 0], [R, 2 * w], [0, 2 * w, 0.7]], 8, color), 0, 1, 0, -pi / 2)
    else b.box(0, y - R, z, 2 * w, 2 * R, 2 * R, color, 'flr')
    if (rich) b.at(0, 0, 0, () => b.at(0, h * 0.9, r * 1.42, () => b.relief(Array.from({ length: 6 }, (_, k) => [Math.cos((k * tau) / 6) * h * 0.12, Math.sin((k * tau) / 6) * h * 0.12]), r * 0.22, accent, 0.6, 0.75)), pi / 4)
  }, pi / 4 + (i * pi) / 2)
  // abacus with hollowed sides
  const pts = []
  for (let i = 0; i < 4; i++) { const a = pi / 4 + (i * pi) / 2; pts.push([a - 0.1, edge], [a + 0.1, edge], [a + pi / 4, r * 1.36]) }
  const ring = (i, f, y) => { const [a, q] = pts[(i + pts.length) % pts.length]; return [Math.sin(a) * q * f, y, Math.cos(a) * q * f] }
  for (let i = 0; i < pts.length; i++) {
    b.tri([0, h * 0.86, 0], ring(i + 1, 0.93, h * 0.86), ring(i, 0.93, h * 0.86), color, 0.7, 0.8, 0.8)
    b.quad(ring(i, 0.93, h * 0.86), ring(i + 1, 0.93, h * 0.86), ring(i + 1, 1, h), ring(i, 1, h), color)
  }
}
export function lionHead(b, r, color) {
  const mane = dim(color, 0.52)
  b.at(0, 0, 0, () => b.lathe([[r, 0, 0.8], [r * 1.08, r * 0.3], [r * 0.62, r * 0.55]], 8, mane), 0, 1, pi / 2)
  b.at(0, 0, r * 0.4, () => b.relief([[0.62, 0.2], [0.42, 0.6], [-0.42, 0.6], [-0.62, 0.2], [-0.34, -0.62], [0.34, -0.62]].map((p) => [p[0] * r, p[1] * r]), r * 0.36, color, 0.62, 0.85))
  b.box(0, -r * 0.3, r * 0.85, r * 0.5, r * 0.34, r * 0.6, color, 'flrt')
  b.box(0, -r * 0.62, r * 0.72, r * 0.4, r * 0.3, r * 0.4, C.dark, 'f')
  for (const s of [-1, 1]) { b.box(s * r * 0.3, r * 0.06, r * 0.7, r * 0.2, r * 0.16, r * 0.16, C.dark, 'f'); b.box(s * r * 0.62, r * 0.5, r * 0.36, r * 0.32, r * 0.34, r * 0.2, color, 'flrt') }
}
export function oxSkull(b, h, color) {
  b.relief([[0.13, -0.5], [0.2, -0.2], [0.34, 0.12], [0.62, 0.16], [0.78, 0.46], [0.24, 0.4], [-0.24, 0.4], [-0.78, 0.46], [-0.62, 0.16], [-0.34, 0.12], [-0.2, -0.2], [-0.13, -0.5]].map((p) => [p[0] * h, p[1] * h]), h * 0.16, color, 0.74, 0.62)
  for (const s of [-1, 1]) b.box(s * h * 0.15, h * 0.06, h * 0.16, h * 0.12, h * 0.12, h * 0.06, C.dark, 'f')
}
// Hanging garland between two points, w apart, facing +z.
export function garland(b, w, drop, thick, colors, n = 8) {
  const P = (i) => { const t = (i / n) * 2 - 1; return [(t * w) / 2, -drop * (1 - t * t), thick * (0.45 + 0.55 * (1 - t * t))] }
  for (let i = 0; i < n; i++) {
    const [x, y, r] = P(i), [X, Y, R] = P(i + 1), c = colors[i % colors.length]
    const S = (x, y, r, k) => [[x, y - r, 0], [x, y - r * 0.4, r], [x, y + r * 0.6, r * 0.85], [x, y + r, 0]][k]
    for (let k = 0; k < 3; k++) b.quad(S(x, y, r, k), S(X, Y, R, k), S(X, Y, R, k + 1), S(x, y, r, k + 1), c, [0.6, 0.95, 1.05][k], [0.6, 0.95, 1.05][k], [0.95, 1.05, 0.8][k], [0.95, 1.05, 0.8][k])
  }
}
// Bronze tripod with coals and a flame, about 1.6 m tall. Returns nothing; add a lamp above it.
export function brazier(b, s = 1) {
  b.at(0, 0, 0, () => {
    b.lathe([[0.5, 0], [0.5, 0.1], [0, 0.16]], 8, C.bronze)
    for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([Math.sin(a) * 0.4, 0.08, Math.cos(a) * 0.4], [Math.sin(a) * 0.32, 0.98, Math.cos(a) * 0.32], 0.055, 0.045, C.bronze, 5) }
    b.lathe([[0.12, 0.7, 0.6], [0.36, 0.86], [0.56, 1.12], [0.6, 1.2], [0.48, 1.2], [0.44, 1.12, 0.5], [0, 1.1, 0.5]], 10, [C.bronze, C.bronze, C.gold, C.gold, C.bronze, C.dark])
    b.lit(1.6, () => {
      for (const [x, z, h, r] of [[0, 0, 0.85, 0.24], [0.19, 0.08, 0.52, 0.16], [-0.17, 0.11, 0.58, 0.16], [0.02, -0.2, 0.5, 0.15]])
        b.at(x, 1.1, z, () => b.lathe([[r * 0.7, 0], [r, h * 0.28], [r * 0.5, h * 0.66], [0, h]], 5, [C.ember, C.ember, C.flame]))
    })
  }, 0, s)
}
// A waist-high pair of bronze gates across an open doorway, w wide, standing on y = 0: where Lucius may look in but not go.
export function lowGate(b, w, h = 1.15) {
  b.both(() => {
    for (const y of [0.12, h - 0.08]) b.box(0, y, 0, w, 0.07, 0.07, C.bronze, 'fbtd')
    const n = Math.round(w / 0.24)
    for (let i = 0; i <= n; i++) b.box((i / n - 0.5) * (w - 0.08), 0.03, 0, 0.05, h - (i % 2 ? 0.05 : 0), 0.05, C.bronze, 'fblr')
    b.box(0, h * 0.42, 0, 0.3, 0.3, 0.1, C.gold, 'fb', 0)
  })
}
// Lamp on a chain hung from y = 0, flame at -drop.
export function hanging(b, drop, s = 1) {
  b.both(() => lampOnChain(b, drop, s))
}
function lampOnChain(b, drop, s) {
  b.box(0, -drop + 0.25 * s, 0, 0.05, drop - 0.25 * s, 0.05, C.bronze, 'fblr')
  b.at(0, -drop, 0, () => {
    b.lathe([[0, -0.2, 0.6], [0.2, -0.12], [0.3, 0.04], [0.12, 0.08]], 8, [C.bronze, C.gold, C.bronze])
    b.lathe([[0.3, 0.06], [0.05, 0.36]], 4, C.bronze)
    b.lit(1.5, () => { for (let i = 0; i < 4; i++) { const a = (i * tau) / 4 + 0.4; b.at(Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, () => b.lathe([[0.06, 0], [0.07, 0.08], [0, 0.24]], 4, C.flame)) } })
  }, 0, s)
}

// Pitched roof with a pediment at each end; ridge along z. The raking cornice shares its section with the eaves gutter,
// so front and side mouldings meet cleanly at the corners. rake: [out, y, shade?] measured at the eaves line.
export function gable(b, { X, Z0, Z1, slope, rake, colors, ledge, field, fieldOut, fieldTop, eave, roofY, cols, rows, ridge, shades, dentil, steps = 6, back = rows, cover = 0.42 }) {
  const lineY = (o, y, x) => y + slope * (X + o - Math.abs(x))
  for (const f of [1, -1]) b.at(0, 0, f > 0 ? Z1 : Z0, () => {
    for (const s of [-1, 1]) for (let j = 0; j < rake.length - 1; j++) for (let i = 0; i < steps; i++) {
      const [o, v, k = 1] = rake[j], [O, V, K = 1] = rake[j + 1], c = colors[j % colors.length]
      const P = (q, o, v) => { const x = (X + o) * q; return [s * x, v >= eave.y ? lineY(o, v, x) : Math.max(ledge, lineY(o, v, x)), o] }
      const p = i / steps, q = (i + 1) / steps
      if (s > 0) b.quad(P(p, o, v), P(q, o, v), P(q, O, V), P(p, O, V), c, k, k, K, K)
      else b.quad(P(q, o, v), P(p, o, v), P(p, O, V), P(q, O, V), c, k, k, K, K)
    }
    for (let i = 0; i < 12; i++) {
      const w = X + fieldOut + 0.04, a = ((i / 12) * 2 - 1) * w, c = (((i + 1) / 12) * 2 - 1) * w
      const t = (x) => Math.max(ledge, lineY(fieldOut, fieldTop, x) + 0.03)
      b.quad([a, ledge, fieldOut], [c, ledge, fieldOut], [c, t(c), fieldOut], [a, t(a), fieldOut], field)
    }
    if (dentil) for (const s of [-1, 1]) for (let i = 0; i < 40; i++) {
      const x = s * dentil.pitch * (i + 0.5), y = lineY(dentil.out, dentil.y, x)
      if (y < ledge + 0.06) break
      b.at(x, y, dentil.out + dentil.size * 0.4, () => b.box(0, 0, 0, dentil.size, dentil.h, dentil.size, dentil.color, 'flrd'), 0, 1, 0, -s * Math.atan(slope))
    }
  }, f > 0 ? 0 : pi)
  const inset = eave.inset, half = X + inset, za = Z0 - inset, zb = Z1 + inset, y = (x) => roofY + slope * (half - x)
  b.tiles((u, s, h) => { const x = half * (1 - s); return [x, y(x) + h, zb + (za - zb) * u] }, cols, rows, shades, { cover })
  b.tiles((u, s, h) => { const x = half * (1 - s); return [-x, y(x) + h, za + (zb - za) * u] }, cols, back, shades, { cover })
  for (let i = 0; i < ridge; i++) {
    const L = (zb - za) / ridge
    b.at(0, y(0) + 0.03, za + i * L, () => b.both(() => b.lathe([[0.22, 0], [0.26, L]], 4, b.jit(0xf08a52, 0.07), pi / 2, (3 * pi) / 2)), 0, 1, pi / 2)
  }
}
// ---------------------------------------------------------------------------------------------- baking
// Soft shade by cone tracing a coarse voxel copy of the building; lamplight as a second channel for dusk.
export function bake(T, b, { cell = 0.35, lamps = [], strength = 1, ground = 0.7, reach = 9 } = {}) {
  const P = b.pos, n = P.length / 3
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i] }
  for (let k = 0; k < 3; k++) { lo[k] -= cell * 5; hi[k] += cell * 5 }
  const dims = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / cell / 8) * 8)
  const levels = [{ d: dims, a: new Float32Array(dims[0] * dims[1] * dims[2]), c: cell }]
  const g = levels[0], [nx, ny] = dims
  const normal = new Float32Array(P.length)
  const area2 = cell * cell
  for (let t = 0; t < P.length; t += 9) {
    const ax = P[t], ay = P[t + 1], az = P[t + 2], ux = P[t + 3] - ax, uy = P[t + 4] - ay, uz = P[t + 5] - az, vx = P[t + 6] - ax, vy = P[t + 7] - ay, vz = P[t + 8] - az
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    const l = Math.hypot(x, y, z) || 1
    x /= l; y /= l; z /= l
    for (let k = 0; k < 9; k += 3) { normal[t + k] = x; normal[t + k + 1] = y; normal[t + k + 2] = z }
    const e = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)), m = Math.max(1, Math.ceil(e / (cell * 0.8))), w = (l / 2 / (m * m)) / area2
    for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) for (let q = 0; q < (j < m - i - 1 ? 2 : 1); q++) {
      const s = (i + (q ? 2 / 3 : 1 / 3)) / m, r = (j + (q ? 2 / 3 : 1 / 3)) / m
      const X = ((ax + ux * s + vx * r - x * 0.05 - lo[0]) / cell) | 0, Y = ((ay + uy * s + vy * r - y * 0.05 - lo[1]) / cell) | 0, Z = ((az + uz * s + vz * r - z * 0.05 - lo[2]) / cell) | 0
      g.a[X + nx * (Y + ny * Z)] += w
    }
  }
  for (let i = 0; i < g.a.length; i++) g.a[i] = Math.min(1, g.a[i] * 1.1)
  for (let L = 0; L < 3; L++) {
    const s = levels[L], d = s.d.map((v) => v >> 1), a = new Float32Array(d[0] * d[1] * d[2])
    for (let z = 0; z < d[2]; z++) for (let y = 0; y < d[1]; y++) for (let x = 0; x < d[0]; x++) {
      let v = 0
      for (let k = 0; k < 8; k++) v += s.a[2 * x + (k & 1) + s.d[0] * (2 * y + ((k >> 1) & 1) + s.d[1] * (2 * z + (k >> 2)))]
      a[x + d[0] * (y + d[1] * z)] = Math.min(1, (v / 8) * 1.45)
    }
    levels.push({ d, a, c: s.c * 2 })
  }
  function sample(L, x, y, z) {
    if (y < 0) return ground
    const { d, a, c } = levels[L]
    const X = (x - lo[0]) / c - 0.5, Y = (y - lo[1]) / c - 0.5, Z = (z - lo[2]) / c - 0.5
    const i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z)
    if (i < 0 || j < 0 || k < 0 || i > d[0] - 2 || j > d[1] - 2 || k > d[2] - 2) return 0
    const u = X - i, v = Y - j, w = Z - k, o = i + d[0] * (j + d[1] * k), dy = d[0], dz = d[0] * d[1]
    const q = (o) => (a[o] * (1 - u) + a[o + 1] * u) * (1 - v) + (a[o + dy] * (1 - u) + a[o + dy + 1] * u) * v
    return q(o) * (1 - w) + q(o + dz) * w
  }
  const marks = [[1.4, 0], [2.6, 0], [4.4, 1], [7.4, 2], [12, 2]]
  const col = new Float32Array(P.length), glow = new Float32Array(n), shade = [0.98, 1.1, 1.14]
  const seen = new Map()
  for (let i = 0; i < n; i++) {
    const o = i * 3, x = P[o], y = P[o + 1], z = P[o + 2], nx = normal[o], ny = normal[o + 1], nz = normal[o + 2]
    const key = Math.round(x * 40) + ',' + Math.round(y * 40) + ',' + Math.round(z * 40) + ',' + Math.round(nx * 6) + Math.round(ny * 6) + Math.round(nz * 6)
    let hit = seen.get(key)
    if (!hit) {
      // tangent frame
      let tx = Math.abs(ny) > 0.9 ? 1 : 0, ty = tx ? 0 : 1, tz = 0
      const dt = tx * nx + ty * ny + tz * nz
      tx -= dt * nx; ty -= dt * ny; tz -= dt * nz
      const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx
      const sx = x + nx * cell * 1.1, sy = y + ny * cell * 1.1, sz = z + nz * cell * 1.1
      let open = 0
      for (let q = 0; q < 6; q++) {
        const c = q ? 0.55 : 1, e = q ? 0.835 : 0, a = (q * tau) / 5 + 0.3, ca = Math.cos(a) * e, sa = Math.sin(a) * e
        const dx = nx * c + tx * ca + bx * sa, dy = ny * c + ty * ca + by * sa, dz = nz * c + tz * ca + bz * sa
        let through = 1
        for (const [d, L] of marks) through *= 1 - sample(L, sx + dx * d * cell, sy + dy * d * cell, sz + dz * d * cell) / (1 + d * 0.035)
        open += through * (q ? 0.15 : 0.25)
      }
      let warm = 0
      for (const [lx, ly, lz, power] of lamps) {
        const dx = lx - x, dy = ly - y, dz = lz - z, d = Math.hypot(dx, dy, dz)
        if (d > reach * 1.6) continue
        const face = (dx * nx + dy * ny + dz * nz) / (d || 1)
        if (face < -0.25) continue
        let clear = 1
        for (let s = cell * 1.6; s < d - cell * 1.8 && clear > 0.02; s += cell * 0.8) clear *= 1 - 0.75 * sample(0, sx + (dx * s) / d, sy + (dy * s) / d, sz + (dz * s) / d)
        warm += (power * clear * Math.max(0, face * 0.8 + 0.2)) / (1 + (d * d) / (reach * 0.9)) * Math.max(0, 1 - d / (reach * 1.6))
      }
      hit = [Math.min(1, open * 1.12) ** strength, warm / (1 + warm * 0.42)]
      seen.set(key, hit)
    }
    const f = b.self[i] ? 1 : hit[0]
    for (let k = 0; k < 3; k++) col[o + k] = b.col[o + k] * (1 - shade[k] * 0.72 * (1 - f))
    glow[i] = b.self[i] || hit[1]
  }
  return { pos: Float32Array.from(P), normal, col, glow }
}
// What the packer (bake.mjs) needs: baked arrays, and where the lamps and their halos are.
export const finish = (T, b, { lamps = [], halos = [], ...o } = {}) => ({ ...bake(T, b, { lamps, ...o }), halos, haloSize: o.haloSize || 3.4 })
