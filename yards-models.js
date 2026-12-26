// The market stalls, sheds, handcarts, timber, jars, washing lines, kitchen beds and woodpiles of yards.js, in the manner of the street's own (tools/street/models/kit-street.js).
// Each variant is made once, as triangles in its own frame (metres, y = 0 the ground, +z the front), and then stamped into the square
// of ground it stands in (dense.js `stamp`, stream-make.js): no draw call, no file and no buffer of its own. Pure: no imports.
// What is known and what is guessed: FACTS.md, "In the streets".
const { sin, cos, min, max, PI } = Math, tau = 2 * PI, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const OAK = 0x6d3c24, BOARD = 0xb98a58, PALE = 0xb07a4a, PLANK = 0x9a6238, DARK = 0x4a3122, BASKET = 0xc99b58, RIM = 0x9a6f38, SACK = 0xd9b67e, CLAY = 0xc76a3e, CLAY2 = 0xdc9a68, IRON = 0x4a4744
const TUFA = 0xb79a72, TUFA2 = 0x9c805c, DAUB = 0xd6bb8c, TILE = 0xcf5935, TILE2 = 0xb94c2c, STRAW = 0xc9a552, STRAW2 = 0xab8a42, SOIL = 0x7c5a3e, LEAF = 0x6f8a3c, LEAF2 = 0x8aa257, LINEN = 0xf0e3c4, BARK = 0x7d5638, CUT = 0xd9b483, LOAF = 0xc98a42
// Cloth is drawn white and takes one of these when it is set down: [first stripe, second].
export const CLOTHS = [[0xb0301f, LINEN], [0x2b7280, LINEN], [0xe0a13a, 0xcf8a2c], [0x6f8a3c, LINEN], [0x8d5a2e, BASKET], [0x7a3560, LINEN]]
const line = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
export const linear = (hex) => [line((hex >> 16) / 255), line(((hex >> 8) & 255) / 255), line((hex & 255) / 255)]
const flake = (i, j = 0) => { const v = sin(i * 12.9898 + j * 78.233 + 4.1) * 43758.5453; return v - Math.floor(v) }

// ---- The bench: flat faces, each with its own corners [x, y, z, r, g, b, slot].
function bench() {
  const faces = []
  let frame = null, slot = 0, made = 0
  const at = (p) => {
    if (!frame) return p
    const [x, y, z, c, s, k] = frame
    return [x + (p[0] * c + p[2] * s) * k, y + p[1] * k, z + (p[2] * c - p[0] * s) * k]
  }
  const b = {
    faces,
    // One flat face, its shade corner by corner.
    face(points, col, shades) {
      const q = slot ? [1, 1, 1] : linear(col)
      faces.push(points.map((p, i) => { const s = shades ? shades[i] : 1; return [...at(p), q[0] * s, q[1] * s ** 1.08, q[2] * s ** 1.18, slot] }))
    },
    // The same colour, a little lighter or darker each time.
    jit(hex, a = 0.1) { const k = 1 + (flake(++made) - 0.5) * 2 * a; return [16, 8, 0].reduce((n, o) => n + (min(255, Math.round(((hex >> o) & 255) * k)) << o), 0) },
    cloth(n, fn) { slot = n; fn(); slot = 0 },
    at(x, y, z, fn, yaw = 0, k = 1) { const was = frame, [X, Y, Z] = at([x, y, z]), a = yaw + (was ? was[6] : 0), K = k * (was ? was[5] : 1); frame = [X, Y, Z, cos(a), sin(a), K, a]; fn(); frame = was },
    // What fn draws, tipped about the line y = Y, x = X (a cart let down on its shafts).
    tip(X, Y, a, fn) { const from = faces.length; fn(); const c = cos(a), s = sin(a); for (const f of faces.slice(from)) for (const p of f) { const u = p[0] - X, v = p[1] - Y; p[0] = X + u * c - v * s; p[1] = Y + u * s + v * c } },
    // Standing on y, centred on x and z. sides: any of f b l r t d.
    box(x, y, z, w, h, d, col, sides = 'fblrt', low = 1) {
      const a = x - w / 2, A = x + w / 2, B = y + h, c = z - d / 2, C = z + d / 2, up = [low, low, 1, 1]
      if (sides.includes('f')) b.face([[a, y, C], [A, y, C], [A, B, C], [a, B, C]], col, up)
      if (sides.includes('b')) b.face([[A, y, c], [a, y, c], [a, B, c], [A, B, c]], col, up)
      if (sides.includes('l')) b.face([[a, y, c], [a, y, C], [a, B, C], [a, B, c]], col, up)
      if (sides.includes('r')) b.face([[A, y, C], [A, y, c], [A, B, c], [A, B, C]], col, up)
      if (sides.includes('t')) b.face([[a, B, C], [A, B, C], [A, B, c], [a, B, c]], col)
      if (sides.includes('d')) b.face([[a, y, c], [A, y, c], [A, y, C], [a, y, C]], col)
    },
    // A pole or a log from p to q. ends: the colour its ends are cut in.
    limb(p, q, r, R, col, n = 4, ends = 0) {
      const d = [0, 1, 2].map((i) => q[i] - p[i]), l = Math.hypot(...d), [dx, dy, dz] = d.map((v) => v / l)
      const k = Math.abs(dy) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [dy * k[2] - dz * k[1], dz * k[0] - dx * k[2], dx * k[1] - dy * k[0]], m = Math.hypot(...u)
      for (let i = 0; i < 3; i++) u[i] /= m
      const v = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]]
      const ring = (c, r) => range(n).map((i) => { const a = ((i + 0.5) / n) * tau; return [0, 1, 2].map((j) => c[j] + (u[j] * cos(a) + v[j] * sin(a)) * r) })
      const A = ring(p, r), B = ring(q, R)
      for (const i of range(n)) { const j = (i + 1) % n; b.face([A[i], A[j], B[j], B[i]], col) }
      if (ends) b.face(A, ends), b.face(B, ends)
    },
    // Turned: profile [radius, y] from below, a colour for each step.
    lathe(x, y, z, profile, n, col, turn = 0) {
      for (let j = 0; j < profile.length - 1; j++) {
        const [r, h] = profile[j], [R, H] = profile[j + 1], c = Array.isArray(col) ? col[j % col.length] : col
        for (const i of range(n)) {
          const p = turn + (i / n) * tau, q = turn + ((i + 1) / n) * tau, P = (a, e, t) => [x + sin(a) * e, y + t, z + cos(a) * e]
          b.face(R < 1e-3 ? [P(p, r, h), P(q, r, h), P(p, 0, H)] : r < 1e-3 ? [P(p, 0, h), P(q, R, H), P(p, R, H)] : [P(p, r, h), P(q, r, h), P(q, R, H), P(p, R, H)], c)
        }
      }
    },
  }
  return b
}

// ---- Goods
const fruit = (b, x, y, z, r, c) => b.lathe(x, y, z, [[r * 0.92, -r * 0.3], [r * 0.72, r * 0.6], [0, r * 0.95]], 5, c, x * 9 + z * 5)
function basket(b, x, y, z, r, h, fill, lump = 0.08) {
  b.lathe(x, y, z, [[r * 0.74, 0], [r * 0.94, h * 0.55], [r * 1.05, h]], 7, [BASKET, RIM])
  b.face(range(7).map((i) => [x + sin((i / 7) * tau) * r, y + h - 0.03, z + cos((i / 7) * tau) * r]), fill ? fill[0] : DARK, Array(7).fill(0.6))
  if (fill) { for (const i of range(4)) { const a = (i / 4) * tau + r * 9; fruit(b, x + sin(a) * r * 0.55, y + h + 0.01, z + cos(a) * r * 0.55, lump, b.jit(fill[i % fill.length])) } fruit(b, x, y + h + 0.06, z, lump, b.jit(fill[0])) }
}
function tray(b, x, y, z, w, d, fill, lump = 0.09) {
  b.box(x, y, z, w, 0.09, d, 0x8a5a34, 'fblr')
  b.face([[x - w / 2, y + 0.05, z + d / 2], [x + w / 2, y + 0.05, z + d / 2], [x + w / 2, y + 0.05, z - d / 2], [x - w / 2, y + 0.05, z - d / 2]], fill[0], [0.55, 0.55, 0.55, 0.55])
  for (const i of range(3)) for (const j of range(2)) fruit(b, x + (i - 1) * w * 0.31, y + 0.07 + lump * 0.4, z + (j - 0.5) * d * 0.48, lump, b.jit(fill[(i * 2 + j) % fill.length], 0.14))
}
const jug = (b, x, y, z, s, c) => b.lathe(x, y, z, [[0.09 * s, 0], [0.17 * s, 0.18 * s], [0.06 * s, 0.36 * s], [0.1 * s, 0.46 * s]], 6, [c, c, c], x * 3)
const amphora = (b, x, z, s, c, lean = 0) => { for (const [r, y, R, Y] of [[0.05, 0, 0.19, 0.42], [0.19, 0.42, 0.17, 0.68], [0.17, 0.68, 0.06, 0.86], [0.06, 0.86, 0.075, 1.02]]) b.limb([x + lean * y * s, y * s, z - 0.12 * y], [x + lean * Y * s, Y * s, z - 0.12 * Y], r * s, R * s, c, 6) }
// Pointed jars can't stand by themselves: a low stand of boards holds them by the foot.
const stand = (b, x, z, w, d = 0.3) => { b.box(x, 0, z, w, 0.17, d, 0x8a5a34, 'fblr', 0.75); b.face([[x - w / 2, 0.12, z + d / 2], [x + w / 2, 0.12, z + d / 2], [x + w / 2, 0.12, z - d / 2], [x - w / 2, 0.12, z - d / 2]], SOIL, [0.7, 0.7, 0.7, 0.7]) }
const sack = (b, x, y, z, s, c = SACK, top = 0) => b.lathe(x, y, z, [[0.2 * s, 0], [0.27 * s, 0.2 * s], [0.22 * s, 0.42 * s], ...(top ? [[0.26 * s, 0.48 * s], [0, 0.56 * s]] : [[0.07 * s, 0.52 * s], [0.12 * s, 0.6 * s]])], 6, [c, c, 0xe3c48e, top || c], x * 4)
const crate = (b, x, y, z, w, h, d, yaw = 0) => b.at(x, y, z, () => { b.box(0, 0, 0, w - 0.05, h - 0.03, d - 0.05, 0x5a3826, 'fblrt'); for (const i of range(2)) b.box(0, 0.03 + i * h * 0.52, 0, w, h * 0.38, d, b.jit(PALE), 'fblr') }, yaw)

// ---- The parts of a stall: 2.8 wide, 2 deep
const W = 1.3
function frame(b, back, front) {
  for (const s of both) {
    b.limb([s * W, 0, -0.85], [s * W, back, -0.85], 0.05, 0.042, OAK)
    b.limb([s * W, 0, 0.9], [s * W, front, 0.9], 0.05, 0.042, OAK)
    b.limb([s * W, back - 0.05, -0.85], [s * W, front - 0.05, 0.9], 0.03, 0.03, OAK, 3)
  }
  for (const [y, z] of [[back, -0.85], [front, 0.9]]) b.limb([-W - 0.14, y - 0.02, z], [W + 0.14, y - 0.02, z], 0.035, 0.035, OAK)
}
// The cloth overhead sags between its poles and hangs over the front in scallops.
function canvas(b, back, front, n = 7) {
  const X = W + 0.1, y = (u, t) => back + (front - back) * t - 0.13 * sin(t * PI) * (0.5 + 0.5 * sin(u * PI)), pt = (u, t) => [-X + 2 * X * u, y(u, t) + 0.03, -0.95 + 2.02 * t]
  for (const i of range(n)) b.cloth(1 + (i % 2), () => {
    const a = i / n, c = (i + 1) / n, p = pt(a, 1), q = pt(c, 1)
    b.face([pt(a, 0.5), pt(c, 0.5), pt(c, 0), pt(a, 0)], 0, [0.93, 0.93, 1, 1])
    b.face([p, q, pt(c, 0.5), pt(a, 0.5)], 0, [1, 1, 0.93, 0.93])
    b.face([[p[0], p[1] - 0.2, p[2] + 0.03], [(p[0] + q[0]) / 2, p[1] - 0.3, p[2] + 0.04], [q[0], q[1] - 0.2, q[2] + 0.03], q, p], 0, [0.82, 0.78, 0.82, 0.95, 0.95])
  })
}
// A cloth over a ridge pole, falling to both sides.
function tent(b, eaves, ridge, n = 6) {
  const X = W + 0.1, u = (i) => -X + (2 * X * i) / n
  for (const [z, s] of [[-0.98, 0], [1.04, 1]]) for (const i of range(n)) b.cloth(1 + ((i + s) % 2), () => {
    const h = (ridge + eaves) / 2 - 0.08, m = 0.02 + z / 2
    b.face([[u(i), h, m], [u(i + 1), h, m], [u(i + 1), ridge, 0.02], [u(i), ridge, 0.02]], 0, [0.94, 0.94, 1, 1])
    b.face([[u(i), eaves, z], [u(i + 1), eaves, z], [u(i + 1), h, m], [u(i), h, m]], 0, [0.98, 0.98, 0.94, 0.94])
    b.face([[u(i), eaves - 0.16, z], [(u(i) + u(i + 1)) / 2, eaves - 0.25, z], [u(i + 1), eaves - 0.16, z], [u(i + 1), eaves, z], [u(i), eaves, z]], 0, [0.8, 0.76, 0.8, 0.92, 0.92])
  })
  b.limb([-X - 0.12, ridge, 0.02], [X + 0.12, ridge, 0.02], 0.035, 0.035, OAK)
  for (const s of both) {
    for (const z of [-0.85, 0.9]) b.limb([s * W, 0, z], [s * W, eaves + 0.05, z], 0.05, 0.042, OAK), b.limb([s * W, eaves, z], [s * W, ridge - 0.02, 0.02], 0.028, 0.028, OAK, 3)
    b.cloth(2, () => b.face([[s * X, eaves + 0.02, -0.96], [s * X, eaves + 0.02, 1.02], [s * X, ridge - 0.02, 0.02]], 0, [0.7, 0.7, 0.8]))
  }
}
// Reed mats on a light frame.
function mats(b, back, front) {
  const X = W + 0.16, n = 9
  for (const i of range(n)) { const a = -X + (2 * X * i) / n, c = a + (2 * X) / n + 0.03, o = (i % 2) * 0.03, e = flake(i, 3) * 0.16; b.face([[a, front + o, 1.06 + e], [c, front + o, 1.06 + e], [c, back + o, -0.98], [a, back + o, -0.98]], [0xcdb06a, 0xb8984f, 0xd9bf7e][i % 3]) }
}
const TOP = 0.87
function counter(b, cloth = 0, z = 0.38, d = 0.8) { // boards on trestles, or a cloth that hangs before them
  const w = 2.42
  for (const i of range(3)) b.box(0, TOP - 0.06, z - d / 2 + (d * (i + 0.5)) / 3, w - (i % 2) * 0.06, 0.06, d / 3, b.jit(BOARD, 0.12), i === 2 ? 'fblrt' : 'lrt')
  if (cloth) {
    for (const i of range(8)) { const u = (k) => -w / 2 + (w * k) / 8, o = (k) => z + d / 2 + 0.02 + (k % 2) * 0.06; b.face([[u(i), 0.24 + (i % 2) * 0.04, o(i)], [u(i + 1), 0.28 - (i % 2) * 0.04, o(i + 1)], [u(i + 1), TOP + 0.005, z + d / 2 + 0.01], [u(i), TOP + 0.005, z + d / 2 + 0.01]], cloth, i % 2 ? [0.8, 0.7, 0.95, 1] : [0.62, 0.72, 0.92, 0.88]) }
  } else b.box(0, 0.3, z, w - 0.8, 0.05, 0.05, OAK, 'fbt')
  for (const s of both) for (const e of both) if (!cloth || e < 0) b.limb([s * (w / 2 - 0.28), 0, z + e * d * 0.42], [s * (w / 2 - 0.28), TOP - 0.06, z + e * 0.1], 0.045, 0.04, OAK, 4)
}
const shelf = (b, y) => b.box(0, y, -0.78, 2.5, 0.045, 0.32, BOARD, 'fblrtd')
const stool = (b, x, z) => { b.box(x, 0.4, z, 0.36, 0.05, 0.3, 0x7a4a2c, 'fblrt'); for (const s of both) b.limb([x + s * 0.13, 0, z], [x + s * 0.1, 0.4, z], 0.03, 0.03, 0x7a4a2c, 3) }

// ---- What the pieces are. far: the two or three shapes of each that still read at 150 m.
const farStall = (goods, tented, cloth = 0x8a5a34, reed = 0) => (b) => {
  b.box(0, 0.05, 0.38, 2.4, 0.82, 0.8, cloth, 'fblr'); b.face([[-1.2, 0.93, 0.78], [1.2, 0.93, 0.78], [1.2, 0.97, 0], [-1.2, 0.97, 0]], goods)
  const roof = (z, y, Z, Y) => { if (reed) return b.face([[-1.45, y, z], [1.45, y, z], [1.45, Y, Z], [-1.45, Y, Z]], reed); for (const i of range(3)) b.cloth(i === 1 ? 2 : 1, () => b.face([[-1.4 + i * 0.933, y, z], [-0.467 + i * 0.933, y, z], [-0.467 + i * 0.933, Y, Z], [-1.4 + i * 0.933, Y, Z]], 0)) }
  tented ? (roof(1.04, 1.95, 0.02, 2.5), roof(-0.98, 1.95, 0.02, 2.5)) : roof(1.1, 1.9, -0.95, 2.42)
}
const farShed = (wall, roof, gabled, high = 1.8) => (b) => {
  b.box(0, 0, 0, 2.5, high, 1.95, wall, 'fblr')
  b.face([[-0.4, 0, 1], [0.4, 0, 1], [0.4, 1.5, 1], [-0.4, 1.5, 1]], DARK)
  if (gabled) for (const s of both) b.face([[-1.5, high - 0.05, s * 1.25], [1.5, high - 0.05, s * 1.25], [1.5, high + 0.6, 0], [-1.5, high + 0.6, 0]], roof), b.face([[s * 1.25, high, 1], [s * 1.25, high, -1], [s * 1.25, high + 0.5, 0]], wall)
  else b.face([[-1.5, high - 0.02, 1.3], [1.5, high - 0.02, 1.3], [1.5, high + 0.42, -1.2], [-1.5, high + 0.42, -1.2]], roof)
}
const stalls = {
  fruit: [(b) => {
    frame(b, 2.45, 2.12); canvas(b, 2.45, 2.12); counter(b)
    for (const [i, f] of [[0xb6362a, 0xc9502e], [0xc3c04a, 0x9fae45], [0xd9972e, 0xc8792a]].entries()) tray(b, -0.8 + i * 0.8, TOP, 0.38, 0.74, 0.66, f, i === 2 ? 0.105 : 0.095)
    basket(b, -0.85, 0, 1.02, 0.27, 0.28, [0x6d3b5a, 0x7f4a52]); basket(b, 0.95, 0, 1, 0.25, 0.3, [0x7f9a48, 0x93aa52]); crate(b, -0.7, 0, -0.55, 0.7, 0.36, 0.45, 0.1); stool(b, 0.55, -0.5)
  }, farStall(0xc9802e)],
  pots: [(b) => {
    tent(b, 2, 2.55); counter(b); shelf(b, 1.25)
    for (const i of range(4)) { for (const j of range(2)) b.lathe(-0.95 + i * 0.32, TOP + j * 0.06, 0.24, [[0.06, 0], [0.14, 0.06]], 7, 0xb0432a); b.lathe(-0.95 + i * 0.32, TOP + 0.115, 0.24, [[0.13, 0], [0, -0.04]], 7, 0x7e2f1e) }
    for (const i of range(3)) jug(b, 0.4 + i * 0.34, TOP, 0.26 + (i % 2) * 0.14, 0.95 - 0.1 * (i % 2), [CLAY, 0x5a4a42, CLAY2][i]); for (const i of range(5)) jug(b, -1 + i * 0.5, 1.295, -0.78, 0.8 + 0.2 * flake(i), [CLAY2, CLAY, 0x5a4a42][i % 3])
    for (const i of range(3)) b.lathe(-0.7 + i * 0.3, TOP, 0.62, [[0.05, 0], [0.09, 0.09], [0, 0.07]], 5, 0xb0432a)
    stand(b, -0.64, 1.06, 1.05); for (const i of range(3)) amphora(b, -1.0 + i * 0.36, 1.09, 0.72, [CLAY, CLAY2][i % 2], (i - 1) * 0.06); b.lathe(0.92, 0, 1.02, [[0.13, 0], [0.29, 0.22], [0.27, 0.42], [0.2, 0.5], [0.25, 0.56], [0, 0.44]], 7, [0x5a4a42, 0x6a564a, 0x5a4a42, 0x4a3a34, DARK])
  }, farStall(0xb0532f, true)],
  cloth: [(b) => {
    frame(b, 2.45, 2.15); canvas(b, 2.45, 2.15, 5); counter(b, 0x7a3560)
    const c = [0xb0301f, LINEN, 0x2b8290, 0xe0a13a, 0x7a3560, 0x6f8a3c]
    for (const i of range(5)) for (const j of range(2 + (i % 2))) b.box(-1 + i * 0.36, TOP + j * 0.1, 0.36, 0.32, 0.095, 0.5, c[(i * 2 + j * 3) % 6], 'fblrt', 0.8)
    for (const i of range(3)) b.limb([0.78, TOP + 0.09 + (i > 1 ? 0.15 : 0), 0.2 + (i % 2) * 0.2 + (i > 1 ? 0.1 : 0)], [1.18, TOP + 0.09 + (i > 1 ? 0.15 : 0), 0.2 + (i % 2) * 0.2 + (i > 1 ? 0.1 : 0)], 0.09, 0.09, c[(i * 2 + 3) % 6], 6, LINEN)
    for (const [x, k, w, y] of [[-0.88, 0x2b8290, 0.66, 0.95], [-0.05, 0xb0301f, 0.62, 1.1], [0.82, LINEN, 0.7, 0.9]]) for (const i of range(4)) { const u = (n) => x - w / 2 + (w * n) / 4, o = (n) => -0.82 - (n % 2) * 0.07; b.face([[u(i), y + (i % 2) * 0.03, o(i)], [u(i + 1), y + ((i + 1) % 2) * 0.03, o(i + 1)], [u(i + 1), 2.36, -0.83], [u(i), 2.36, -0.83]], k, i % 2 ? [0.78, 0.7, 0.95, 1] : [0.7, 0.8, 1, 0.92]) }
    basket(b, 1, 0, 1.04, 0.26, 0.26, [LINEN, 0xd8c08a], 0.09)
  }, farStall(0x9a5a4a, false, 0x7a3560)],
  bread: [(b) => {
    frame(b, 2.4, 2.08); mats(b, 2.42, 2.1); counter(b); shelf(b, 1.25); shelf(b, 1.65)
    const loaf = (x, y, z, r = 0.16) => b.lathe(x, y, z, [[r * 0.94, 0], [r, r * 0.42], [0, r * 0.8]], 6, b.jit(LOAF, 0.13), x * 5)
    for (const i of range(4)) for (const j of range(2)) { loaf(-1 + i * 0.36, TOP, 0.2 + j * 0.36); if ((i + j) % 2) loaf(-0.99 + i * 0.36, TOP + 0.12, 0.2 + j * 0.36) } for (const y of [1.295, 1.695]) for (const i of range(4)) loaf(-0.9 + i * 0.6 + (y > 1.5 ? 0.12 : 0), y, -0.78, 0.15)
    b.lathe(0.78, TOP, 0.38, [[0.16, 0], [0.29, 0.07], [0, 0.03]], 8, [0x9a6a30, 0x6a4520]); basket(b, -0.95, 0, 1.03, 0.27, 0.32, [LOAF, 0xb87a36], 0.11); sack(b, 0.9, 0, -0.5, 1.05); sack(b, 0.5, 0, -0.52, 0.95, 0xcfa86c)
  }, farStall(LOAF, false, 0x8a5a34, 0xc4a65f)],
  greens: [(b) => { // cabbages, leeks in bundles, garlic on a string
    tent(b, 1.98, 2.5); counter(b)
    for (const i of range(4)) for (const j of range(2)) b.lathe(-0.98 + i * 0.29, TOP + 0.02, 0.2 + j * 0.34, [[0.07, 0], [0.145, 0.09], [0.07, 0.21], [0, 0.22]], 5, [LEAF, LEAF2, 0xa9bd74], i + j)
    for (const i of range(4)) { const x = 0.42 + i * 0.21; b.limb([x, TOP + 0.06, 0.7], [x, TOP + 0.06, 0.38], 0.05, 0.05, 0xeee6cc, 5, 0xeee6cc); b.limb([x, TOP + 0.06, 0.38], [x, TOP + 0.1, 0.06], 0.05, 0.085, b.jit(LEAF, 0.15), 5, LEAF) }
    for (const s of both) for (const i of range(4)) fruit(b, s * 1.2, 1.74 - i * 0.11, 0.97 + (i % 2) * 0.04, 0.06, 0xeadfc6)
    basket(b, -0.9, 0, 1.03, 0.29, 0.3, [0xb06a3a, 0xc7843f], 0.09); basket(b, 0.85, 0, 1.05, 0.27, 0.26, [0x8a3a52, 0xa04a60], 0.09); basket(b, -0.5, 0, -0.55, 0.3, 0.36); stool(b, 0.5, -0.55)
  }, farStall(LEAF, true)],
  baskets: [(b) => { // the basket maker: his wares stacked, hung up and stood about
    frame(b, 2.4, 2.1); mats(b, 2.42, 2.12); counter(b, 0, 0.3, 0.7)
    for (const [i, r] of [0.22, 0.27, 0.2, 0.25].entries()) b.lathe(-0.9 + i * 0.6, TOP, 0.3, [[r * 0.72, 0], [r * 0.95, r * 0.7], [r, r * 1.1], [0, r * 0.5]], 8, [[BASKET, RIM][i % 2], RIM, 0x6b4524])
    for (const i of range(4)) { const x = -0.95 + i * 0.63; b.limb([x, 2.1, 0.9], [x, 1.86, 0.9], 0.01, 0.01, IRON, 3); b.lathe(x, 1.62, 0.9, [[0.1, 0], [0.16, 0.12], [0.15, 0.24]], 7, [i % 2 ? RIM : BASKET, 0xdcb272]) }
    basket(b, -0.85, 0, 1.0, 0.33, 0.5); basket(b, -0.2, 0, 1.06, 0.26, 0.3); for (const i of range(3)) b.lathe(0.8, i * 0.17, 1.0, [[0.24, 0], [0.31, 0.16]], 8, [BASKET, RIM, 0xb0854a][i]); b.lathe(0.8, 0.44, 1, [[0.28, 0], [0, -0.05]], 8, DARK)
    for (const i of range(5)) b.limb([-0.9 + i * 0.05, 0, -0.62], [-1 + i * 0.12, 1.4 + 0.1 * (i % 2), -0.74], 0.02, 0.012, 0xa9a050, 3); stool(b, 0.5, -0.5)
  }, farStall(BASKET, false, 0x8a5a34, 0xc4a65f)],
}
// A roof of tiles: rows of cover tiles on flat ones. From (x, y0, z0) at the eaves up to (y1, z1).
function tiles(b, X, y0, z0, y1, z1, n = 8) {
  const w = (2 * X) / n
  for (const i of range(n)) {
    const x = -X + w * i, m = 0.5, Y = y0 + (y1 - y0) * m, Z = z0 + (z1 - z0) * m, c = i % 3 ? TILE : 0xd9683c
    b.face([[x, y0, z0], [x + w, y0, z0], [x + w, Y, Z], [x, Y, Z]], c, [0.9, 0.9, 0.82, 0.82]); b.face([[x, Y + 0.02 - (y1 - y0) * 0.07, Z - (z1 - z0) * 0.07], [x + w, Y + 0.02 - (y1 - y0) * 0.07, Z - (z1 - z0) * 0.07], [x + w, y1, z1], [x, y1, z1]], c, [1, 1, 0.92, 0.92])
    const h = 0.07, e = 0.05, a = x + w / 2
    b.face([[a - e, y0, z0], [a, y0 + h, z0], [a, y1 + h, z1], [a - e, y1, z1]], TILE2); b.face([[a, y0 + h, z0], [a + e, y0, z0], [a + e, y1, z1], [a, y1 + h, z1]], TILE)
  }
}
function door(b, x, z, w = 0.8, h = 1.5) { // boards, two cross pieces, a frame
  for (const i of range(3)) b.face([[x - w / 2 + (w * i) / 3 + 0.012, 0.04, z + 0.03], [x - w / 2 + (w * (i + 1)) / 3 - 0.012, 0.04, z + 0.03], [x - w / 2 + (w * (i + 1)) / 3 - 0.012, h, z + 0.03], [x - w / 2 + (w * i) / 3 + 0.012, h, z + 0.03]], b.jit(0x8a5a34, 0.12), [0.75, 0.75, 1, 1])
  for (const y of [0.32, 1.12]) b.box(x, y, z + 0.045, w - 0.06, 0.09, 0.05, OAK, 'ft')
  for (const s of both) b.box(x + s * (w / 2 + 0.05), 0, z + 0.03, 0.1, h + 0.04, 0.1, OAK, 'flr'); b.box(x, h, z + 0.03, w + 0.32, 0.11, 0.12, OAK, 'flrtd'); b.box(x + w * 0.33, 0.74, z + 0.05, 0.05, 0.1, 0.05, IRON, 'flrt')
}
// Tools stood against a wall that looks to +z.
const spade = (b, x, z, y = 1.35) => { b.limb([x, 0.3, z + 0.24], [x + 0.05, y, z + 0.04], 0.022, 0.022, PALE, 3); b.face([[x - 0.1, 0.02, z + 0.31], [x + 0.08, 0.02, z + 0.31], [x + 0.09, 0.34, z + 0.25], [x - 0.09, 0.34, z + 0.25]], IRON) }
const rake = (b, x, z) => { b.limb([x, 0, z + 0.3], [x - 0.04, 1.5, z + 0.05], 0.022, 0.022, PALE, 3); b.box(x - 0.04, 1.5, z + 0.06, 0.42, 0.05, 0.05, OAK, 'fblrt'); for (const i of range(4)) b.limb([x - 0.2 + i * 0.11, 1.55, z + 0.06], [x - 0.2 + i * 0.11, 1.67, z + 0.1], 0.012, 0.008, OAK, 3) }
const logs = (b, x, y, z, n, l, r = 0.095, rows = 3) => { for (const j of range(rows)) for (const i of range(n - (j % 2))) { const X = x + (i - (n - 1 - (j % 2)) / 2) * r * 2.05, k = 0.06 * flake(i, j); b.limb([X, y + r + j * r * 1.8, z - l / 2], [X, y + r + j * r * 1.8, z + l / 2 - k], r, r * (0.9 + 0.1 * flake(j, i)), b.jit(BARK, 0.14), 5, CUT) } }
// The side away from the door, seen as often as the front: what stands or hangs there. z: how far back the wall is.
const behind = (b, z, what) => b.at(0, 0, 0, () => {
  if (what === 'poles') { for (const i of range(4)) b.limb([0.35 + i * 0.13, 0, z + 0.26 + 0.05 * (i % 2)], [0.5 + i * 0.1, 1.45 + 0.12 * (i % 2), z + 0.05], 0.028, 0.02, b.jit(PALE, 0.15), 3); crate(b, -0.65, 0, z + 0.24, 0.6, 0.36, 0.36, 0.06); basket(b, -0.05, 0, z + 0.22, 0.19, 0.22) }
  if (what === 'jars') { stand(b, -0.49, z + 0.2, 1.05); for (const i of range(3)) amphora(b, -0.85 + i * 0.36, z + 0.24, 0.72 + 0.05 * (i % 2), [CLAY, CLAY2][i % 2], (i - 1) * 0.05); b.box(0.62, 0.85, z + 0.02, 0.5, 0.42, 0.05, OAK, 'flrtd'); b.face([[0.43, 0.91, z + 0.05], [0.81, 0.91, z + 0.05], [0.81, 1.21, z + 0.05], [0.43, 1.21, z + 0.05]], DARK) }
  if (what === 'logs') { for (const j of range(3)) for (const i of range(5 - j)) b.limb([-1.0 + i * 0.2 + j * 0.1, 0.1 + j * 0.17, z + 0.02], [-1.0 + i * 0.2 + j * 0.1, 0.1 + j * 0.17, z + 0.38 - 0.05 * flake(i, j)], 0.098, 0.095, b.jit(BARK, 0.14), 5, CUT); b.limb([0.2, 0, z + 0.02], [0.2, 1.5, z + 0.02], 0.06, 0.055, OAK, 4); spade(b, 0.75, z, 1.2) }
}, PI)
const sheds = {
  tiled: [(b) => { // board walls under one slope of tiles
    const H = 1.78
    for (const i of range(7)) { const x = -1.25 + (2.5 * i) / 7, X = x + 2.5 / 7; b.face([[x, 0, 0.97], [X, 0, 0.97], [X, H, 0.97], [x, H, 0.97]], b.jit(PLANK, 0.1), [0.72, 0.72, 1, 1]) }
    for (const s of both) for (const i of range(4)) { const y = 0.02 + (H * i) / 4, z = 0.97 - 0.004 * i; b.face([[s * 1.25, y, z], [s * 1.25, y, -0.97], [s * 1.25, y + H / 4, -0.97], [s * 1.25, y + H / 4, z]], b.jit(PLANK, 0.1), i ? null : [0.72, 0.72, 0.95, 0.95]) }
    for (const s of both) b.face([[s * 1.25, H - 0.02, 0.97], [s * 1.25, H - 0.02, -0.97], [s * 1.25, H + 0.4, -0.97]], PLANK, [0.8, 0.8, 0.8]), b.box(s * 1.24, 0, 0.96, 0.12, H, 0.12, OAK, 'flrb'), b.box(s * 1.24, 0, -0.96, 0.12, H + 0.38, 0.12, OAK, 'blrf')
    b.box(0, 0, -0.97, 2.5, H + 0.38, 0.02, b.jit(PLANK), 'b', 0.75); tiles(b, 1.45, H - 0.02, 1.25, H + 0.46, -1.15); b.box(0, H - 0.1, 1.2, 2.86, 0.08, 0.08, OAK, 'fblrd')
    behind(b, 0.98, 'poles'); door(b, -0.35, 0.98); spade(b, 0.62, 0.97); rake(b, 0.95, 0.97); basket(b, 0.4, 0, 1.18, 0.17, 0.2, [0xb06a3a, 0xc7843f], 0.06)
    b.at(1.27, 0, -0.2, () => { stand(b, -0.17, 0.2, 0.7); amphora(b, -0.35, 0.23, 0.75, CLAY); amphora(b, 0, 0.23, 0.8, CLAY2, 0.05) }, PI / 2)
  }, farShed(PLANK, TILE)],
  stone: [(b) => { // rough tufa under a small gable, a shuttered opening
    const H = 1.7
    b.box(0, 0, 0, 2.5, H, 1.88, 0x8a7150, 'fblr')
    for (const [i, s] of both.entries()) for (const j of range(4)) { const y = (H * j) / 4, o = (j % 2) * 0.03, n = 4; for (const k of range(n)) { const x = -1.27 + (2.54 * k) / n + 0.01, X = x + 2.54 / n - 0.02; b.face([[x, y, s * (0.95 + o)], [X, y, s * (0.95 + o)], [X, y + H / 4 - 0.02, s * (0.95 + o)], [x, y + H / 4 - 0.02, s * (0.95 + o)]], b.jit([TUFA, TUFA2, 0xc3a87e][(j + k + i) % 3], 0.07), j ? null : [0.7, 0.7, 0.95, 0.95]) } }
    for (const s of both) { for (const j of range(4)) for (const k of range(2)) { const z = -0.96 + k * 0.96, y = (H * j) / 4; b.face([[s * 1.26, y, z + 0.01], [s * 1.26, y, z + 0.95], [s * 1.26, y + H / 4 - 0.02, z + 0.95], [s * 1.26, y + H / 4 - 0.02, z + 0.01]], b.jit([TUFA, 0xc3a87e, TUFA2][(j + k) % 3], 0.07), j ? null : [0.7, 0.7, 0.95, 0.95]) } b.face([[s * 1.26, H - 0.02, 0.98], [s * 1.26, H - 0.02, -0.98], [s * 1.26, H + 0.5, 0]], TUFA, [0.85, 0.85, 0.95]) }
    tiles(b, 1.45, H - 0.1, 1.25, H + 0.56, 0, 7); tiles(b, 1.45, H - 0.1, -1.25, H + 0.56, 0, 7); b.limb([-1.47, H + 0.58, 0], [1.47, H + 0.58, 0], 0.09, 0.09, TILE2, 5, TILE)
    behind(b, 0.98, 'jars'); door(b, 0.3, 0.98, 0.76, 1.42); b.box(-0.68, 0.85, 0.99, 0.5, 0.45, 0.05, OAK, 'flrtd'); for (const i of range(3)) b.face([[-0.88 + i * 0.14, 0.89, 1.03], [-0.77 + i * 0.14, 0.89, 1.03], [-0.77 + i * 0.14, 1.26, 1.03], [-0.88 + i * 0.14, 1.26, 1.03]], DARK)
    for (const s of both) b.limb([1.62, 0, 0.35 + s * 0.17], [1.3, 1.62, 0.35 + s * 0.15], 0.028, 0.028, PALE, 4); for (const i of range(5)) { const t = 0.12 + i * 0.18; b.limb([1.62 - 0.32 * t, 1.62 * t, 0.17], [1.62 - 0.32 * t, 1.62 * t, 0.53], 0.02, 0.02, PALE, 3) }
    b.lathe(-0.95, 0, 1.18, [[0.12, 0], [0.24, 0.2], [0.22, 0.42], [0.14, 0.52], [0.18, 0.58], [0, 0.46]], 7, [CLAY, CLAY, CLAY, 0xa5563a, DARK])
  }, farShed(TUFA, TILE, true, 1.7)],
  thatch: [(b) => { // wattle and daub under straw, a chopping block
    const H = 1.55
    for (const s of both) { for (const i of range(3)) { const x = -1.2 + i * 0.8; b.face([[x, 0, s * 0.93], [x + 0.8, 0, s * 0.93], [x + 0.8, H, s * 0.93], [x, H, s * 0.93]], b.jit(DAUB, 0.05), [0.68, 0.68, 1, 1]) } b.face([[s * 1.2, 0, 0.93], [s * 1.2, 0, -0.93], [s * 1.2, H, -0.93], [s * 1.2, H + 0.62, 0], [s * 1.2, H, 0.93]], DAUB, [0.68, 0.68, 0.95, 0.9, 0.95]); for (const z of both) b.limb([s * 1.2, 0, z * 0.93], [s * 1.2, H, z * 0.93], 0.075, 0.065, OAK, 5); b.limb([s * 1.23, 0.75, 0.93], [s * 1.23, 0.75, -0.93], 0.035, 0.035, OAK, 3) }
    for (const s of both) for (const [j, [y, z, Y, Z]] of [[H - 0.22, 1.34, H + 0.16, 0.86], [H + 0.1, 0.94, H + 0.5, 0.42], [H + 0.42, 0.5, H + 0.86, 0]].entries()) for (const i of range(6)) { const x = -1.5 + i * 0.5, o = 0.07 * flake(i, j + s); b.face([[x, y - o, s * (z + o * 0.6)], [x + 0.5, y - 0.07 * flake(i + 1, j + s), s * (z + o * 0.6)], [x + 0.5, Y, s * Z], [x, Y, s * Z]], b.jit(j % 2 ? STRAW2 : STRAW, 0.1), [0.82, 0.82, 1, 1]) }
    b.limb([-1.55, H + 0.85, 0], [1.55, H + 0.85, 0], 0.08, 0.08, STRAW2, 5, STRAW); for (const i of range(4)) for (const s of both) b.limb([-1.2 + i * 0.8, H + 0.97, -s * 0.06], [-1.2 + i * 0.8, H + 0.55, s * 0.46], 0.028, 0.028, OAK, 3)
    behind(b, 0.94, 'logs'); b.face([[-0.75, 0, 0.945], [0, 0, 0.945], [0, 1.38, 0.945], [-0.75, 1.38, 0.945]], DARK, [0.55, 0.55, 0.4, 0.4]); b.at(-0.75, 0, 0.95, () => door(b, 0.36, 0, 0.68, 1.36), -0.55)
    b.lathe(0.75, 0, 1.12, [[0.2, 0], [0.17, 0.34], [0, 0.34]], 7, [BARK, CUT]); b.limb([0.72, 0.4, 1.14], [1.02, 0.78, 1.02], 0.018, 0.02, PALE, 3); b.box(0.71, 0.33, 1.14, 0.06, 0.13, 0.17, IRON, 'fblrt'); logs(b, -1.62, 0, 0.1, 2, 0.8, 0.09, 3)
  }, farShed(DAUB, STRAW, true, 1.55)],
  wood: [(b) => { // open in front: posts, a roof of boards, split logs to the top, a bench of odds and ends
    for (const s of both) b.limb([s * 1.22, 0, 0.93], [s * 1.22, 1.72, 0.93], 0.07, 0.06, OAK, 5), b.limb([s * 1.22, 0, -0.93], [s * 1.22, 2.1, -0.93], 0.07, 0.06, OAK, 5), b.limb([s * 1.22, 1.7, 1.12], [s * 1.22, 2.12, -1.1], 0.05, 0.05, OAK)
    for (const i of range(5)) b.box(0, 0.05 + i * 0.4, -0.95, 2.44, 0.4, 0.04, b.jit(PLANK, 0.1), 'fb', 0.85); for (const s of both) for (const i of range(3)) b.box(s * 1.24, 0.05 + i * 0.4, -0.1, 0.04, 0.36, 1.6, b.jit(PLANK, 0.1), 'lr', 0.85)
    for (const i of range(7)) { const x = -1.42 + i * 0.406, o = (i % 2) * 0.03; b.face([[x, 1.76 + o, 1.22 + 0.06 * flake(i)], [x + 0.42, 1.76 + o, 1.22 + 0.06 * flake(i)], [x + 0.42, 2.2 + o, -1.15], [x, 2.2 + o, -1.15]], b.jit(0x9a7650, 0.13)) } for (const y of [0.3, 0.75]) b.limb([-1.45, 1.8 + y * 0.45, 1.2 - y * 2.3], [1.45, 1.8 + y * 0.45, 1.2 - y * 2.3], 0.03, 0.03, OAK, 3)
    logs(b, -0.5, 0.02, -0.1, 5, 1.35, 0.128, 5); b.box(0.72, 0.6, -0.45, 0.85, 0.06, 0.7, BOARD, 'fblrt'); for (const s of both) b.box(0.72 + s * 0.36, 0, -0.45, 0.07, 0.6, 0.6, OAK, 'flr')
    behind(b, 0.98, 'poles'); sack(b, 0.55, 0.66, -0.45, 0.75); basket(b, 0.92, 0.66, -0.42, 0.18, 0.18); basket(b, 0.72, 0, 0.35, 0.27, 0.34); spade(b, 1, -0.05, 1.3)
  }, farShed(0x8a6240, 0x9a7650, false, 1.78)],
  coop: [(b) => { // hens' house on legs beside a store with a leaning roof: slats, a ladder for the hens, straw
    const H = 1.6
    b.box(-0.45, 0, -0.05, 1.6, H, 1.7, DAUB, 'blr', 0.7); for (const i of range(2)) b.face([[-1.25 + i * 0.8, 0, 0.8], [-0.45 + i * 0.8, 0, 0.8], [-0.45 + i * 0.8, H, 0.8], [-1.25 + i * 0.8, H, 0.8]], b.jit(DAUB, 0.04), [0.7, 0.7, 1, 1]); for (const s of [-1.25, 0.35]) b.face([[s, H, 0.8], [s, H, -0.9], [s, H + 0.38, -0.9]], DAUB, [0.85, 0.85, 0.85]); b.box(-0.45, H, -0.9, 1.6, 0.38, 0.02, DAUB, 'b')
    b.at(-0.45, 0, -0.05, () => tiles(b, 0.98, H - 0.02, 1.12, H + 0.46, -1.05, 6)); door(b, -0.62, 0.81, 0.72, 1.38); behind(b, 0.93, 'jars')
    for (const s of both) for (const z of [-0.5, 0.4]) b.limb([0.85 + s * 0.42, 0, z], [0.85 + s * 0.42, 1.25, z], 0.04, 0.04, OAK, 4)
    b.box(0.85, 0.5, -0.05, 0.88, 0.62, 0.94, 0x5a3826, 'fblrd'); for (const i of range(6)) b.box(0.5 + i * 0.14, 0.5, 0.43, 0.06, 0.62, 0.03, b.jit(PALE), 'flr'); for (const i of range(3)) b.box(1.3, 0.52 + i * 0.21, -0.05, 0.03, 0.17, 0.96, b.jit(PLANK), 'fbrt')
    for (const i of range(3)) b.face([[0.35 + i * 0.34, 1.2, 0.62], [0.69 + i * 0.34, 1.2, 0.62], [0.69 + i * 0.34, 1.42, -0.62], [0.35 + i * 0.34, 1.42, -0.62]], b.jit(STRAW, 0.12), [0.9, 0.9, 1, 1])
    b.face([[0.7, 0.02, 1.15], [0.95, 0.02, 1.15], [0.95, 0.52, 0.46], [0.7, 0.52, 0.46]], PALE); for (const i of range(4)) b.box(0.825, 0.1 + i * 0.11, 1.04 - i * 0.15, 0.27, 0.03, 0.03, OAK, 'ft'); basket(b, -1.05, 0, 1.08, 0.22, 0.2, [STRAW, 0xd9bf7e], 0.07); rake(b, 0.12, 0.8)
  }, farShed(DAUB, TILE, false, 1.6)],
}
// A kitchen bed: rows behind a low hurdle of withies, a jar of water. One walks over it.
const hurdle = (b, p, q) => { const n = 4; for (const i of range(n + 1)) { const x = p[0] + ((q[0] - p[0]) * i) / n, z = p[1] + ((q[1] - p[1]) * i) / n; b.limb([x, 0, z], [x, 0.36 + 0.08 * flake(i, x), z], 0.024, 0.018, OAK, 3) } for (const y of [0.08, 0.19, 0.29]) b.limb([p[0], y, p[1]], [q[0], y + 0.02, q[1]], 0.035, 0.035, b.jit(0xa08050, 0.12), 3) }
const plot = (b, c = SOIL) => { for (const i of range(3)) b.box(0, -0.06, -0.62 + i * 0.6, 2.5, 0.15, 0.4, b.jit(c, 0.06), 'fblrt', 0.8) }
const cabbage = (b, x, z, s) => b.lathe(x, 0.08, z, [[0.07 * s, 0], [0.19 * s, 0.07 * s], [0.11 * s, 0.2 * s], [0, 0.21 * s]], 6, [LEAF, LEAF2, 0xa9bd74], x * 5 + z)
const spikes = (b, x, z, h, c) => { for (const i of range(4)) { const a = i * 1.57 + x * 7, u = sin(a), v = cos(a); b.face([[x - v * 0.03, 0.08, z + u * 0.03], [x + v * 0.03, 0.08, z - u * 0.03], [x + u * h * 0.42, h * (0.8 + 0.2 * flake(i, x)), z + v * h * 0.42]], c, [0.6, 0.6, 1.1]) } }
const beds = {
  cabbages: [(b) => { plot(b); for (const j of range(3)) for (const i of range(6)) if (flake(i, j) > 0.12) j === 1 ? spikes(b, -1.05 + i * 0.42, -0.02, 0.36, b.jit(0x5f8040, 0.15)) : cabbage(b, -1.05 + i * 0.42, -0.62 + j * 0.6, 0.85 + 0.3 * flake(j, i)); hurdle(b, [-1.35, -0.95], [1.35, -0.95]); hurdle(b, [-1.35, -0.95], [-1.35, 0.9]); jug(b, 1.42, 0, 0.75, 1, CLAY) },
    (b) => { b.box(0, -0.05, 0, 2.6, 0.2, 1.8, 0x74703c, 'fblrt') }],
  herbs: [(b) => { plot(b, 0x86654a); for (const j of range(3)) for (const i of range(6)) { const x = -1.05 + i * 0.42, z = -0.62 + j * 0.6; j === 0 ? b.lathe(x, 0.05, z, [[0.12, 0], [0.17, 0.12], [0, 0.28]], 5, [0x7f8f6a, 0x9a8ab0], i) : j === 1 ? spikes(b, x, z, 0.3, b.jit(LEAF2, 0.12)) : spikes(b, x, z, 0.44, b.jit(0x7c9a48, 0.12)) } hurdle(b, [-1.35, -0.95], [1.35, -0.95]); hurdle(b, [1.35, -0.95], [1.35, 0.9]); basket(b, -1.4, 0, 0.7, 0.2, 0.2, [LEAF2, LEAF], 0.07) },
    (b) => { b.box(0, -0.05, 0, 2.6, 0.2, 1.8, 0x7f7a50, 'fblrt') }],
}
const piles = {
  logs: [(b) => { for (const s of both) for (const z of [-0.36, 0.36]) b.limb([s * 1.08, 0, z], [s * 1.12, 1.02, z], 0.04, 0.035, OAK, 4); logs(b, 0, 0, 0, 8, 0.95, 0.128, 4); b.lathe(-0.85, 0, 0.78, [[0.2, 0], [0.18, 0.3], [0, 0.3]], 7, [BARK, CUT]); b.limb([-0.85, 0.36, 0.8], [-0.52, 0.7, 0.74], 0.018, 0.02, PALE, 3); b.box(-0.87, 0.29, 0.8, 0.06, 0.13, 0.16, IRON, 'fblrt') },
    (b) => { b.box(0, 0, 0, 2.05, 0.95, 0.95, 0xa8825a, 'fblrt') }],
}
// ---- Handcarts: 1.7 long, the shafts to the left, two wheels of boards.
function wheel(b, x, z, s) { // s: which side of the cart
  const n = 10, r = 0.45, R = r * cos(PI / n), rim = (r, Z) => range(n).map((i) => [x + cos((i / n) * tau) * r, R + sin((i / n) * tau) * r, Z]), A = rim(r, z + s * 0.045), B = rim(r, z - s * 0.045)
  b.face(A, 0x7d5638); b.face(B, 0x5f3f2a)
  for (const i of range(n)) b.face([A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]], 0x54504a)
  for (const u of [-0.17, 0.17]) b.face([[x + u - 0.04, R - 0.4, z + s * 0.055], [x + u + 0.04, R - 0.4, z + s * 0.055], [x + u + 0.04, R + 0.4, z + s * 0.055], [x + u - 0.04, R + 0.4, z + s * 0.055]], PALE)
  b.limb([x, R, z], [x, R, z + s * 0.13], 0.075, 0.06, DARK, 5, IRON)
}
function handcart(b, load, { sides = 0.3, tipped = 0.0 } = {}) {
  b.tip(0.2, 0.45, tipped, () => {
    b.box(0, 0.56, 0, 1.7, 0.08, 0.92, PALE, 'fblrtd'); b.limb([0.2, 0.45, -0.5], [0.2, 0.45, 0.5], 0.04, 0.04, OAK, 4)
    for (const s of both) {
      b.limb([0.85, 0.54, s * 0.4], [-1.15, 0.54, s * 0.4], 0.045, 0.045, OAK); b.limb([-1.15, 0.54, s * 0.4], [-1.95, 0.6, s * 0.34], 0.045, 0.035, OAK)
      for (const i of range(2)) b.box(0, 0.68 + i * sides * 0.5, s * 0.45, 1.7, sides * 0.38, 0.04, b.jit(PLANK, 0.12), 'fbt'); for (const x of [-0.8, 0.8]) b.box(x, 0.6, s * 0.48, 0.07, sides + 0.12, 0.05, OAK, 'fblrt')
    }
    b.box(0.84, 0.64, 0, 0.04, sides, 0.86, b.jit(PLANK, 0.12), 'lrt'); b.limb([-1.88, 0.595, -0.36], [-1.88, 0.595, 0.36], 0.03, 0.03, OAK, 3)
    load?.()
  })
  for (const s of both) wheel(b, 0.2, s * 0.56, s)
  if (!tipped) for (const s of both) b.limb([-0.98, 0, s * 0.36], [-0.94, 0.52, s * 0.4], 0.035, 0.04, OAK, 3) // the props it rests on
}
const farCart = (load, high = 0.3) => (b) => { b.box(0, 0.56, 0, 1.7, high, 0.92, PLANK, 'fblr'); b.face([[-0.85, 0.6 + high, 0.46], [0.85, 0.6 + high, 0.46], [0.85, 0.6 + high, -0.46], [-0.85, 0.6 + high, -0.46]], load); for (const s of both) b.face(range(6).map((i) => [0.2 + cos((i / 6) * tau) * 0.45, 0.45 + sin((i / 6) * tau) * 0.45, s * 0.6]), 0x6b4730) }
const carts = {
  hay: [(b) => handcart(b, () => { for (const [x, y, r, c] of [[-0.4, 0.66, 0.43, STRAW], [0.38, 0.66, 0.43, STRAW2], [0, 0.72, 0.43, STRAW], [0, 0.98, 0.36, STRAW2]]) b.lathe(x, y, 0, [[r * 0.9, 0], [r, r * 0.45], [r * 0.62, r * 0.95], [0, r * 1.12]], 6, [b.jit(c), b.jit(c), 0xdcbc68], x * 4); b.limb([0.2, 1.2, 0.2], [-0.75, 1.62, 0.34], 0.022, 0.022, PALE, 3) }), farCart(STRAW, 0.75)],
  sacks: [(b) => handcart(b, () => { sack(b, -0.5, 0.64, 0.02, 1, SACK); sack(b, 0, 0.64, -0.08, 0.95, 0xcfa86c, 0xc8a24a); crate(b, 0.52, 0.64, 0, 0.52, 0.4, 0.62, 0.05); basket(b, 0.5, 1.02, 0, 0.2, 0.17, [0xb6362a, 0xc9502e], 0.07) }), farCart(SACK, 0.55)],
  jars: [(b) => handcart(b, () => { b.box(0, 0.62, 0, 1.6, 0.16, 0.84, STRAW2, 't'); for (const i of range(4)) { const x = -0.6 + i * 0.4, e = i % 2 ? 1 : -1; b.limb([x, 0.92, -e * 0.38], [x, 0.92, e * 0.14], 0.07, 0.18, [CLAY, CLAY2][i % 2], 6); b.limb([x, 0.92, e * 0.14], [x, 0.92, e * 0.34], 0.18, 0.06, [CLAY, CLAY2][i % 2], 6); b.limb([x, 0.92, e * 0.34], [x, 0.92, e * 0.5], 0.055, 0.075, 0xb5653f, 5, DARK) } }), farCart(CLAY, 0.42)],
  empty: [(b) => handcart(b, () => { b.limb([-0.5, 0.67, 0.1], [0.55, 0.67, -0.12], 0.06, 0.06, 0xd8b67c, 5, 0xc4a068) }, { tipped: 0.255 }), farCart(0x8a6240, 0.24)],
}
// ---- Timber: 2.6 long, 1.2 deep
const chocks = (b, y = 0.12) => { for (const x of [-0.85, 0.85]) b.box(x, 0, 0, 0.12, y, 1.02, OAK, 'fblr', 0.8) }
const farPile = (c, w, h, d) => (b) => b.box(0, 0, 0, w, h, d, c, 'fblrt')
const woods = {
  beams: [(b) => { chocks(b); for (const j of range(3)) for (const i of range(4 - j)) { const l = 2.5 - 0.35 * flake(i, j), z = (i - (3 - j) / 2) * 0.27, x = 0.08 * (flake(j, i) - 0.5); b.box(x, 0.12 + j * 0.235, z, l, 0.22, 0.235, b.jit([0xb08a5e, 0x9c754c, 0xc19b6c][(i + j) % 3], 0.05), i === 0 && i === 3 - j ? 'fbt' : i === 0 ? 'bt' : i === 3 - j ? 'ft' : 't'); for (const s of both) b.face([[x + (s * l) / 2, 0.12 + j * 0.235, z - 0.118], [x + (s * l) / 2, 0.12 + j * 0.235, z + 0.118], [x + (s * l) / 2, 0.34 + j * 0.235, z + 0.118], [x + (s * l) / 2, 0.34 + j * 0.235, z - 0.118]], CUT) } }, farPile(0xb08a5e, 2.3, 0.75, 0.9)],
  boards: [(b) => { chocks(b); b.box(0, 0.13, 0, 2.05, 0.5, 0.8, 0x4a3222, 'fblr'); for (const j of range(6)) { const l = 2.45 - 0.2 * flake(j), o = 0.06 * (flake(j, 2) - 0.5); b.box(o, 0.12 + j * 0.1, 0, l, 0.055, 0.94 - 0.06 * flake(j, 3), b.jit(0xc19b6c, 0.1), j === 5 ? 'fblrt' : 'fblr'); if (j < 5) for (const x of [-0.8, 0.8]) b.box(x, 0.175 + j * 0.1, 0, 0.07, 0.045, 0.9, OAK, 'fb') } for (const [i, z] of [-0.24, 0.06, 0.3].entries()) b.face([[-1.15 + i * 0.1, 0.7, z - 0.1], [1.1, 0.7 + 0.01 * i, z - 0.13], [1.1, 0.7 + 0.01 * i, z + 0.12], [-1.15 + i * 0.1, 0.7, z + 0.1]], b.jit(0xb08a5e, 0.12)); for (const i of range(3)) b.limb([1.28, 0, 0.12 + i * 0.13], [1.18, 1.1 + 0.1 * i, 0.02 + i * 0.1], 0.03, 0.03, PALE, 3) }, farPile(0xc19b6c, 2.4, 0.7, 0.9)],
  trunks: [(b) => { for (const x of [-0.8, 0.8]) b.box(x, 0, 0, 0.14, 0.1, 1.15, OAK, 'fblr', 0.8); for (const [y, z, k] of [[0.27, -0.37, 0], [0.27, 0, 1], [0.27, 0.37, 2], [0.58, -0.18, 3], [0.58, 0.19, 4]]) { const l = 1.25 - 0.14 * flake(k); b.limb([-l, y, z], [l, y, z], 0.185, 0.16, b.jit(0x6f5038, 0.12), 7, CUT) } b.limb([-0.5, 0.75, 0.1], [-0.62, 0.98, 0.16], 0.05, 0.035, 0x6f5038, 4, CUT); b.limb([0.55, 0, 0.72], [0.35, 0.86, 0.36], 0.02, 0.02, PALE, 3); b.box(0.33, 0.8, 0.36, 0.07, 0.14, 0.2, IRON, 'fblrt') }, farPile(0x7a5a40, 2.4, 0.7, 1)],
  sawing: [(b) => { // two trestles with a beam half sawn, the saw in it, boards and sawdust below
    for (const x of [-0.75, 0.75]) { for (const s of both) for (const e of both) b.limb([x + e * 0.16, 0, s * 0.38], [x, 0.72, s * 0.06], 0.035, 0.03, OAK, 3); b.box(x, 0.68, 0, 0.12, 0.09, 0.62, OAK, 'fblrt') }
    b.box(0, 0.77, 0, 2.5, 0.2, 0.24, 0xb08a5e, 'fbtd'); for (const s of both) b.box(s * 1.25, 0.77, 0, 0.004, 0.2, 0.24, CUT, 'lr'); b.box(0.22, 0.6, 0, 0.012, 0.34, 0.9, 0x8f8c86, 'lr'); for (const s of both) b.limb([0.22, 0.6, s * 0.46], [0.22, 1.12, s * 0.46], 0.022, 0.022, OAK, 3); b.limb([0.22, 1.04, -0.46], [0.22, 1.04, 0.46], 0.02, 0.02, OAK, 3)
    b.lathe(0.22, 0, 0.02, [[0.3, 0], [0, 0.1]], 6, 0xe0c48e); for (const i of range(3)) b.box(-0.35 - i * 0.05, i * 0.05, 0.42 - i * 0.03, 1.5 - i * 0.15, 0.05, 0.24, b.jit(0xc19b6c, 0.12), 'fblrt') }, farPile(0xb08a5e, 2.4, 0.9, 0.3)],
}
// ---- Jars: 1.8 wide, 1.2 deep
const big = (b, x, z, s, c, lid) => b.lathe(x, 0, z, [[0.16 * s, 0], [0.4 * s, 0.36 * s], [0.38 * s, 0.66 * s], [0.22 * s, 0.86 * s], [0.28 * s, 0.94 * s], [lid ? 0.24 * s : 0.2 * s, lid ? 0.98 * s : 0.9 * s], [0, lid ? 1.02 * s : 0.84 * s]], 8, [c, dimmer(c, 1.05), c, dimmer(c, 0.85), lid ? BOARD : dimmer(c, 0.7), lid ? BOARD : DARK], x * 3)
const dimmer = (hex, k) => [16, 8, 0].reduce((n, o) => n + (min(255, Math.round(((hex >> o) & 255) * k)) << o), 0)
const pots = {
  row: [(b) => { // wine jars in their stand, leaning on a rail
    stand(b, 0, 0.02, 1.62, 0.32); for (const s of both) b.limb([s * 0.84, 0, -0.26], [s * 0.84, 0.72, -0.26], 0.035, 0.03, OAK, 3); b.limb([-0.92, 0.66, -0.26], [0.92, 0.66, -0.26], 0.03, 0.03, OAK, 3)
    for (const i of range(5)) amphora(b, -0.64 + i * 0.32, 0.04, 0.82 + 0.05 * (i % 2), [CLAY, CLAY2, 0xb5653f][i % 3], 0.05 * (flake(i) - 0.5)) }, (b) => b.box(0, 0, 0, 1.6, 0.75, 0.32, CLAY, 'fblrt')],
  dolia: [(b) => { big(b, -0.46, -0.08, 0.98, CLAY, true); big(b, 0.4, 0.02, 0.84, 0xb5653f); jug(b, -0.02, 0, 0.46, 0.95, CLAY2); b.limb([0.4, 0.55, 0.05], [0.62, 1.06, 0.1], 0.018, 0.018, PALE, 3) }, (b) => { b.box(-0.46, 0, -0.08, 0.68, 0.94, 0.68, CLAY, 'fblrt'); b.box(0.4, 0, 0.02, 0.58, 0.8, 0.58, 0xb5653f, 'fblrt') }],
  crated: [(b) => { crate(b, -0.36, 0, 0, 0.94, 0.42, 0.82); b.box(-0.36, 0.36, 0, 0.84, 0.06, 0.72, STRAW2, 't'); for (const i of range(4)) jug(b, -0.58 + (i % 2) * 0.42, 0.36, -0.19 + (i >> 1) * 0.38, 0.86, [CLAY2, CLAY, 0x5a4a42, CLAY2][i]); crate(b, 0.5, 0, -0.12, 0.56, 0.36, 0.56, 0.2); basket(b, 0.5, 0.34, -0.12, 0.2, 0.2); jug(b, 0.42, 0, 0.42, 1, CLAY) }, (b) => { b.box(-0.36, 0, 0, 0.94, 0.62, 0.82, PALE, 'fblrt'); b.box(0.5, 0, -0.1, 0.56, 0.45, 0.56, PALE, 'fblrt') }],
  stacked: [(b) => { // bowls and cooking pots, on boards
    b.box(0, 0.08, 0, 1.5, 0.05, 0.7, BOARD, 'fblrt'); for (const x of [-0.55, 0.55]) b.box(x, 0, 0, 0.12, 0.08, 0.66, OAK, 'fblr')
    for (const [x, z, n, r, c] of [[-0.5, -0.12, 5, 0.17, 0xb0432a], [-0.1, 0.12, 4, 0.19, CLAY], [-0.46, 0.22, 3, 0.13, CLAY2]]) { for (const i of range(n)) b.lathe(x, 0.13 + i * 0.075, z, [[r * 0.55, 0], [r, 0.075]], 6, b.jit(c, 0.08), x * 3); b.face(range(6).map((i) => [x + sin((i / 6) * tau + x * 3) * r, 0.13 + n * 0.075 - 0.02, z + cos((i / 6) * tau + x * 3) * r]), c, Array(6).fill(0.55)) }
    for (const [x, z, y] of [[0.36, -0.12, 0.13], [0.6, 0.16, 0.13], [0.28, 0.2, 0.13], [0.42, 0.02, 0.44]]) b.lathe(x, y, z, [[0.09, 0], [0.18, 0.13], [0.13, 0.26], [0.17, 0.31], [0, 0.24]], 6, [0x5a4a42, 0x6a564a, 0x5a4a42, DARK], x * 5) }, (b) => b.box(0, 0.05, 0, 1.4, 0.45, 0.6, 0x9a5640, 'fblrt')],
}
// ---- Washing between two posts, 5 long. It hangs a little to one side, in folds.
const HANG = 1.96
const lineY = (x, sag = 0.12) => HANG - sag * (1 - (x / 2.5) ** 2)
function posts(b, fork = true) { for (const s of both) { b.limb([s * 2.5, 0, 0], [s * 2.5, 2.06, 0], 0.06, 0.045, OAK, 5); if (fork) b.limb([s * 2.5, 2.02, -0.26], [s * 2.5, 2.02, 0.26], 0.035, 0.035, OAK, 3); b.limb([s * 2.5, 1.5, 0], [s * 2.72, 0, 0], 0.012, 0.012, 0xd8b67c, 3) } }
const cord = (b, z = 0) => { for (const i of range(4)) { const a = -2.5 + i * 1.25, c = a + 1.25; b.limb([a, lineY(a), z], [c, lineY(c), z], 0.012, 0.012, 0xe8dcc0, 3) } }
function sheet(b, x, w, h, col, slot = 0, n = 3, z = 0) { // folded over the line: a long side and a short one
  const draw = () => { for (const i of range(n)) { const a = x - w / 2 + (w * i) / n, c = a + w / n, o = (k) => z + 0.05 + (k % 2) * 0.09, e = (k) => 0.05 * flake(k, x); b.face([[a, lineY(a) - h - e(i), o(i)], [c, lineY(c) - h - e(i + 1), o(i + 1)], [c, lineY(c) + 0.015, z], [a, lineY(a) + 0.015, z]], col, i % 2 ? [0.84, 0.76, 0.96, 1] : [0.76, 0.86, 1, 0.94]) } b.face([[x - w / 2, lineY(x) - h * 0.4, z - 0.05], [x + w / 2, lineY(x) - h * 0.4, z - 0.05], [x + w / 2, lineY(x + w / 2) + 0.015, z], [x - w / 2, lineY(x - w / 2) + 0.015, z]], col, [0.8, 0.8, 0.95, 0.95]) }
  slot ? b.cloth(slot, draw) : draw()
}
function tunic(b, x, col, slot = 0, k = 1) { const y = lineY(x), draw = () => { b.face([[x - 0.3 * k, y - 0.98 * k, 0.07], [x + 0.02, y - 1.02 * k, 0.12], [x + 0.02, y, 0.02], [x - 0.22 * k, y, 0]], col, [0.78, 0.88, 1, 1]); b.face([[x + 0.02, y - 1.02 * k, 0.12], [x + 0.3 * k, y - 0.98 * k, 0.05], [x + 0.22 * k, y, 0], [x + 0.02, y, 0.02]], col, [0.84, 0.72, 0.95, 1]); for (const s of both) b.face([[x + s * 0.22 * k, y, 0], [x + s * 0.47 * k, y + 0.01, 0], [x + s * 0.45 * k, y - 0.33 * k, 0.04], [x + s * 0.23 * k, y - 0.36 * k, 0.03]], col, [1, 0.95, 0.8, 0.85]) }; slot ? b.cloth(slot, draw) : draw() }
const farLine = (b) => { for (const [x, w, h, n] of [[-1.3, 1.5, 0.9, 1], [0.6, 1.5, 0.8, 2]]) b.cloth(n, () => b.face([[x - w / 2, 1.88 - h, 0], [x + w / 2, 1.88 - h, 0], [x + w / 2, 1.88, 0], [x - w / 2, 1.88, 0]], 0)); for (const s of both) b.face([[s * 2.5 - 0.06, 0, 0], [s * 2.5 + 0.06, 0, 0], [s * 2.5 + 0.06, 2.05, 0], [s * 2.5 - 0.06, 2.05, 0]], OAK) }
const lines = {
  tunics: [(b) => { posts(b); cord(b); tunic(b, -1.85, LINEN); tunic(b, -0.85, 0, 1); tunic(b, 0.1, 0xe6d5a8, 0, 0.8); tunic(b, 1.05, 0, 2); tunic(b, 1.95, 0x3d7f8a, 0, 0.72); basket(b, 0.5, 0, 0.12, 0.3, 0.26, [LINEN, 0xe6d5a8], 0.11) }, farLine],
  sheets: [(b) => { posts(b); cord(b); sheet(b, -1.45, 1.5, 1.25, LINEN, 0, 4); sheet(b, 0.12, 1.1, 0.95, 0, 1, 3); sheet(b, 1.5, 1.2, 1.15, 0xf5ecd8, 0, 4); basket(b, 2.02, 0, 0.12, 0.28, 0.24) }, farLine],
  dyed: [(b) => { posts(b); cord(b); for (const [x, w, h, c, n] of [[-1.9, 0.6, 1.4, 0, 1], [-1.15, 0.62, 1.25, 0xe0a13a, 0], [-0.35, 0.66, 1.45, 0, 1], [0.5, 0.6, 1.2, 0x7a3560, 0], [1.25, 0.6, 1.4, 0, 2], [1.95, 0.55, 1.3, 0x2b7280, 0]]) sheet(b, x, w, h, c, n, 2) }, farLine],
}
const KINDS = { stall: stalls, shed: sheds, bed: beds, logs: piles, cart: carts, timber: woods, jars: pots, line: lines }
// (the drawn ground lies 8 cm under the heights everything is built on, landscape.js: what stands on it goes down as far, and a finger deeper)
export const GROUND = -0.09, FOOT = 0.15
export const VARIANTS = Object.fromEntries(Object.entries(KINDS).map(([k, list]) => [k, Object.keys(list)]))

// ---- Made once each: corners one for each face they are on, and (where the sun's shadow box never reaches) one for all faces of a colour.
const made = new Map()
export function model(kind, variant, far = false) {
  const id = kind + variant + far
  if (made.has(id)) return made.get(id)
  const b = bench()
  KINDS[kind][variant][far ? 1 : 0](b)
  // Soft shade: under a stall's cloth and near the ground it is darker.
  for (const f of b.faces) for (const p of f) if (kind === 'stall' && !p[6] && !far) { const s = p[1] < 1.9 ? 0.8 + 0.2 * max(0, min(1, (p[2] + 0.9) / 1.3)) : 0.9; p[3] *= s; p[4] *= s; p[5] *= s }
  // What stands on the ground goes a hand's breadth into it: on a slope or by a hollow nothing hangs in the air.
  if (!far) for (const f of b.faces) for (const p of f) if (p[1] < 0.013) p[1] -= FOOT
  const pack = (joined) => {
    const at = [], col = [], slot = [], idx = [], seen = new Map()
    for (const f of b.faces) {
      const i = f.map((p) => {
        const k = joined ? p.map((v) => Math.round(v * 200)).join() : ''
        if (joined && seen.has(k)) return seen.get(k)
        const n = slot.length
        if (joined) seen.set(k, n)
        at.push(p[0], p[1], p[2]), col.push(p[3], p[4], p[5]), slot.push(p[6])
        return n
      })
      for (let k = 2; k < i.length; k++) if (i[0] !== i[k - 1] && i[k - 1] !== i[k] && i[0] !== i[k]) idx.push(i[0], i[k - 1], i[k])
    }
    return { at: Float32Array.from(at), col: Float32Array.from(col), slot: Uint8Array.from(slot), idx: Uint32Array.from(idx) }
  }
  const m = { apart: pack(false), shared: pack(true), flat: kind === 'bed' }
  made.set(id, m)
  return m
}
const paints = CLOTHS.map(([a, c]) => [[1, 1, 1], linear(a), linear(c)])
// Which variant a piece is, which way round, and its cloth: from its place alone, so near and far agree. n: its own random numbers.
export function stamped(kind, n, far = false) {
  const list = VARIANTS[kind]
  return [model(kind, list[Math.floor(n(31) * list.length)], far), n(32) < 0.5 ? -1 : 1, paints[Math.floor(n(33) * paints.length)]]
}
