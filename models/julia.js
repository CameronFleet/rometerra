// The Basilica Julia as Augustus rebuilt it (dedicated AD 12), with one bay still in its builders' poles for the year 49 BC. Outside: `steps` (three sides, the outer aisle's floor, gaming boards), `front` (lower arches on three sides, the back wall, the outer aisle's vaults, ring 1),
// `upper` (gallery arches, their curtains, both beams), `roof` (roof terrace with its parapet, the hall's high windows and tiles), `shops` (the street behind), `scaffold`. Within: `hall` (floor, the great pillars, the inner aisle's vaults), `galleries` (all you see looking up), `courts` (curtains, benches, platforms);
// `sunlight` and `shafts` by day. `shut` closes the inner arches until the hall is there. All measures come from D in gallery/plan/julia.js.
import { C as COL, dim, mix } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as H from '../kit/hall.js'
import * as V from '../kit/villa.js'
import { hanging } from '../kit/kit.js'
import { D, HALL, C, courts, courtOf, faceX, faceZ, boards, players, PLAY, stalls, stepBoards, lampStands, trades } from '../gallery/plan/julia.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round, sqrt } = Math
const { STONE: S, range, faceTo, under, on, pane, skin, lamp, bar, slab } = K
const { X, Zf, Zb, zc, bay: B, pier: W, half: A, T1, U, T2, U2, walk: P, floor: F } = D, SIDES = [1, -1]
const LUNA = [1.17, 1.13, 0.92], PALE = [1.06, 1.0, 0.8], COOL = 0xc9cdd0, GREEN = 0x47796a, GIALLO = S.giallo, PURPLE = S.porphyry, GOLD = S.gilt, WOOD = 0x8e4d2e, STUCCO = 0xf1efe8, TUFA = 0xbd9b72, BRICK = 0xc27a50, RAW = 0xb58a5c
const spring = (y) => D.crown - A - y // where the lower arches begin to curve, above y
const spring2 = D.crown2 - A
const mid = (nx) => range(nx).map((i) => i - (nx - 1) / 2)

// The four walls of ring r, each as a map from its middle that looks outwards: [map, bays, half its outer length, side].
const ring = (r) => [
  [faceTo(0, zc + faceZ(r), 0), mid(D.nx - 2 * r), faceX(r), 'f'], [faceTo(0, zc - faceZ(r), pi), mid(D.nx - 2 * r), faceX(r), 'b'],
  [faceTo(faceX(r), zc, pi / 2), mid(D.nz - 2 * r), faceZ(r), 'r'], [faceTo(-faceX(r), zc, -pi / 2), mid(D.nz - 2 * r), faceZ(r), 'l'],
]
const back = (m) => (u, v, h) => m(-u, v, -W - h) // the inner face of the same wall
// Arches cut in a wall W thick: y its foot, high its height, sp where the curve begins above y. out, inn: colours of the two faces (null leaves one away); n: pieces of a curve.
function arches(b, m, ks, L, { y, high, sp, out = LUNA, inn = STUCCO, reveal = PALE, n = 6, band = null, open = () => true, raw = () => null, faces = 'oi', imp = 0, skip = null }) {
  const N = b.level === 2 ? n : 3, Q = (i) => { const a = pi - (pi * i) / N; return [cos(a) * A, sp + sin(a) * A] }
  for (const f of faces) {
    const g = f === 'o' ? m : back(m), col = f === 'o' ? out : inn, s = f === 'o' ? 1 : -1, e = B / 2, last = ks.at(-1)
    for (const k of ks) {
      const u = s * k * B, c = (f === 'o' && raw(k)) || col, t = (v, w) => b.jit(c, b.level ? 0.02 : 0)
      const l = f === 'o' && k * s === ks[0] ? L + u : k * s === ks[0] || k * s === -last ? A : e, r = f === 'o' && k * s === last ? L - u : k * s === last ? A : e // out to the corner outside, only to the arch within
      if (l > A + 0.01) pane(b, g, u - l, u - A, y, y + high, 0, t(), f === 'o' ? 0.96 : 0.9, 1, 1, 1); if (r > A + 0.01) pane(b, g, u + A, u + r, y, y + high, 0, t(), 1, f === 'o' ? 0.96 : 0.9, 1, 1)
      if (!open(k)) { pane(b, g, u - A, u + A, y, y + high, 0, t()); continue }
      if (imp && f !== skip) for (const e2 of SIDES) pane(b, g, e2 < 0 ? u - l : u + A, e2 < 0 ? u - A : u + r, imp - 0.12, imp + 0.12, 0.05, 0xd8c6a2)
      const top = t(); for (let i = 0; i < N; i++) { const [p, v] = Q(i), [q, w] = Q(i + 1); b.quad(g(u + p, y + v, 0), g(u + q, y + w, 0), g(u + q, y + high, 0), g(u + p, y + high, 0), top) }
      if (band && f === band[0] && !(f === 'o' && raw(k))) for (let i = 0; i < N; i++) { const a = pi - (pi * i) / N, d = pi - (pi * (i + 1)) / N, R = A + 0.24, V = (x, r2) => g(u + cos(x) * r2, y + sp + sin(x) * r2, 0.045); b.quad(V(a, A), V(d, A), V(d, R), V(a, R), band[1]) }
    }
  }
  for (const k of ks) if (open(k)) K.archWay(b, (u, v, h) => m(k * B + u, y + v, h), A, sp, W, reveal, reveal, N)
}
// A curtain in an arch, seen from both sides. how: 'left' or 'right' tied back, 'split' two halves, 'half' pulled up short, 'low' let right down with a gust in it. About 40 triangles.
function drape(b, m, u, y, w, h, color, how = 'left', { n = 7, o = -W / 2, hem = GOLD } = {}) {
  const one = (l, r, tie, high, gust = 0) => {
    const wide = r - l, V = tie ? [0, 0.4, 0.44, 1] : [0, 0.13, 0.55, 1], full = tie ? [0.52, 0.3, 0.3, 1] : [1, 1, 1, 1]
    const pt = (i, j) => { const t = i / n, f = full[j], x = tie ? (tie < 0 ? l + wide * f * t : r - wide * f * (1 - t)) : l + wide * t; return m(x, y + h - high + high * V[j], o + (i % 2 ? 0.13 : 0) * (j === 3 ? 0.5 : 1) + gust * sin(t * pi) * [1, 0.85, 0.45, 0][j]) }
    b.both(() => { for (let j = 0; j < 3; j++) { const c = j === (tie ? 1 : 0) ? hem : color; for (let i = 0; i < n; i++) b.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), i % 2 ? c : dim(c, 0.72)) } })
  }
  if (!b.level) { const d = o + 0.12, tri = (p) => b.quad(...p.map(([x, v]) => m(u + x * w, y + v * h, d)), color); return how === 'left' ? tri([[-0.5, 0], [-0.1, 0], [0.5, 1], [-0.5, 1]]) : how === 'right' ? tri([[0.1, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) : tri([[-0.5, how === 'half' ? 0.45 : 0.06], [0.5, how === 'half' ? 0.45 : 0.06], [0.5, 1], [-0.5, 1]]) }
  if (how === 'split') { one(u - w / 2, u, -1, h); one(u, u + w / 2, 1, h) } else one(u - w / 2, u + w / 2, how === 'left' ? -1 : how === 'right' ? 1 : 0, how === 'half' ? h * 0.55 : h, how === 'low' ? 0.5 : how === 'none' ? 0 : 0.12)
}
// A lion's head in a mane, for the crown of an arch; 1 wide. 34 triangles.
function lion(b, gold = 0xe8b45c) {
  const n = 8, p = (i, r, z) => [sin((i * tau) / n) * r, cos((i * tau) / n) * r, z]
  for (let i = 0; i < n; i++) b.tri([0, 0, 0.34], p(i + 1, 0.5, 0.1), p(i, 0.5, 0.1), i % 2 ? 0xc27a30 : 0xa35f28)
  b.box(0, -0.3, 0.32, 0.5, 0.52, 0.26, gold, 'flrt'); b.box(0, -0.34, 0.5, 0.28, 0.26, 0.2, [1.1, 0.95, 0.66], 'flrt')
  for (const s of SIDES) b.quad([s * 0.15 - 0.05, -0.02, 0.456], [s * 0.15 + 0.05, -0.02, 0.456], [s * 0.15 + 0.05, 0.08, 0.456], [s * 0.15 - 0.05, 0.08, 0.456], 0x3a2018); b.quad([-0.08, -0.17, 0.606], [0.08, -0.17, 0.606], [0.08, -0.09, 0.606], [-0.08, -0.09, 0.606], 0x4a2a1c)
}
const half = (b, m, u, y, h, r, o = {}) => on(b, m, u, y, 0, () => H.halfColumn(b, { h, r, fluted: false, stone: b.jit(LUNA, b.level ? 0.02 : 0), white: PALE, ...o }))
// The same for long rows, 26 triangles: a round foot, a plain shaft, a slab on a cushion.
const lean = (b, m, u, y, h, r, stone = LUNA, white = PALE) => on(b, m, u, y, 0, () => { const c = b.jit(stone, 0.03); b.lathe([[r * 1.32, 0, 0.75], [r * 1.05, r * 0.8]], 4, white, -pi / 2, pi / 2); b.lathe([[r, r * 0.7], [r * 0.86, h - r * 0.6]], 5, c, -pi / 2, pi / 2); b.box(0, h - r * 0.62, r * 0.7, r * 2.7, r * 0.62, r * 1.45, white, 'flrd') })
// Bands on a wall, seen from afar only: foot, shaft, head. 6 triangles.
const thinPost = (b, m, u, y, h, w, color, head = LUNA) => { pane(b, m, u - w / 2, u + w / 2, y, y + h, 0.05, color); pane(b, m, u - w * 0.66, u + w * 0.66, y, y + 0.22, 0.08, head); pane(b, m, u - w * 0.7, u + w * 0.7, y + h - 0.26, y + h, 0.09, head) }
const DARK = 0x6a1c26 // for the yellow court: gilt would not show
// The number of a court in gilt strokes, as the clerks wrote it: IIII, not IV.
function numeral(b, m, u, v, h, n, o, color = [1.2, 0.78, 0.24]) { const g = h * 0.3; for (let i = 0; i < n; i++) { const x = u + (i - (n - 1) / 2) * g; pane(b, m, x - h * 0.05, x + h * 0.05, v, v + h, o, color) } for (const y of [v, v + h * 0.94]) pane(b, m, u - (n * g) / 2, u + (n * g) / 2, y, y + h * 0.06, o + 0.004, color) }
// A pilaster with a rolled head, 16 triangles.
const flatPost = (b, m, u, y, h, w, color, head = LUNA) => { if (!b.level) return pane(b, m, u - w / 2, u + w / 2, y, y + h, 0.08, color); const q = (a, c, v0, v1, o, col) => { pane(b, m, a, c, v0, v1, o, col); for (const e of SIDES) { const x = e < 0 ? a : c, t = [m(x, v0, 0), m(x, v0, o), m(x, v1, o), m(x, v1, 0)]; b.quad(...(e < 0 ? t : t.reverse()), dim(col, 0.8)) } }; q(u - w * 0.62, u + w * 0.62, y, y + 0.24, 0.13, head); q(u - w / 2, u + w / 2, y + 0.24, y + h - 0.3, 0.08, color); q(u - w * 0.68, u + w * 0.68, y + h - 0.3, y + h, 0.15, head) }
// The low marble screen in an arch: a slab with a crossed lattice, and a rail to lean on.
function screen(b, m, u, y, { field = 0xb9b9b4, h = D.rail, plain = false } = {}) {
  if (!b.level) return pane(b, m, u - A, u + A, y, y + h, -0.12, PALE)
  const q = (a, v, d) => m(u + a, y + v, d); for (const [d, s] of [[-0.3, 1], [-0.46, -1]]) { const t = [q(-A, 0, d), q(A, 0, d), q(A, h - 0.12, d), q(-A, h - 0.12, d)]; b.quad(...(s > 0 ? t : t.reverse()), field) }
  if (!plain) for (const [a, c] of [[-1, 0], [0, 1]]) for (const s of SIDES) { const v0 = s > 0 ? 0.1 : h - 0.2, v1 = s > 0 ? h - 0.2 : 0.1; b.quad(q(a * A, v0 - 0.05, -0.28), q(c * A, v1 - 0.05, -0.28), q(c * A, v1 + 0.05, -0.28), q(a * A, v0 + 0.05, -0.28), LUNA) }
  pane(b, (a, v, d) => m(u + a, y + v, d), -A, A, h - 0.12, h, -0.24, LUNA); b.quad(q(-A, h, -0.24), q(A, h, -0.24), q(A, h, -0.52), q(-A, h, -0.52), PALE); b.quad(q(A, h - 0.12, -0.52), q(-A, h - 0.12, -0.52), q(-A, h, -0.52), q(A, h, -0.52), LUNA)
}

// ------------------------------------------------------------------------------------------------------------ the steps, the outer aisle's floor, the gaming boards
const END = Zb // the end steps run back to the shops
function steps(b) {
  const near = b.level === 2, col = () => b.jit(LUNA, near ? 0.045 : 0), L = D.landing
  for (let i = 0; i < 7; i++) {
    const o = L + i * D.tread, v = P - i * D.rise, w = v - D.rise, x = X + o, z = Zf + o, n = near ? 6 : 1
    for (let j = 0; j < n; j++) { const a = -x + (2 * x * j) / n, c = -x + (2 * x * (j + 1)) / n, q = col(); b.quad([a, w, z], [c, w, z], [c, v, z], [a, v, z], dim(q, 0.82)); if (i < 6) b.quad([a, w, z + D.tread], [c, w, z + D.tread], [c, w, z], [a, w, z], q) }
    for (const s of SIDES) for (let j = 0, m = near ? 3 : 1; j < m; j++) { const a = END + ((z - END) * j) / m, c = END + ((z - END) * (j + 1)) / m, q = col(), r = [[s * x, w, c], [s * x, w, a], [s * x, v, a], [s * x, v, c]], t = [[s * (x + D.tread), w, c], [s * (x + D.tread), w, a], [s * x, w, a], [s * x, w, c]]; b.quad(...(s > 0 ? r : r.reverse()), dim(q, 0.82)); if (i < 6) b.quad(...(s > 0 ? t : t.reverse()), q) }
  }
  for (const s of SIDES) { // corners of the treads, and the walls that end the side steps
    for (let i = 0; i < 6; i++) { const o = L + i * D.tread, w = P - (i + 1) * D.rise; slab(b, s > 0 ? X + o : -X - o - D.tread, s > 0 ? X + o + D.tread : -X - o, Zf + o, Zf + o + D.tread, w, PALE) }
    const x1 = s * (X + L + 6 * D.tread + 0.02), q = [[s * X, 0, END], [x1, 0, END], [x1, 0.3, END], [s * (X + L), P + 0.2, END], [s * X, P + 0.2, END]]; for (const [z, e] of [[END - 0.3, -1], [END + 0.04, 1]]) { const p = q.map(([x, y]) => [x, y, z]), o = (e > 0) === (s > 0); b.quad(...(o ? [p[0], p[1], p[2], p[3]] : [p[3], p[2], p[1], p[0]]), PALE); b.tri(...(o ? [p[0], p[3], p[4]] : [p[4], p[3], p[0]]), PALE) }
    const t = [[q[4], q[3]], [q[3], q[2]], [q[2], q[1]]]; for (const [a, c] of t) { const p = [[a[0], a[1], END + 0.04], [c[0], c[1], END + 0.04], [c[0], c[1], END - 0.3], [a[0], a[1], END - 0.3]]; b.quad(...(s > 0 ? p : p.reverse()), LUNA) }
  }
  // the ledge, and white slabs with grey joints under the outer aisle
  const e = faceX(1) + 0.1 + 0.8, f = faceZ(1) + 0.1 + 0.8, o = { y: P, joint: near ? 0.018 : 0, bed: 0x9d9a92, color: () => b.jit(LUNA, near ? 0.05 : 0) }
  K.paving(b, { ...o, x0: -X - L, x1: X + L, z0: zc + f, z1: Zf + L, nx: near ? 16 : 1, nz: near ? 2 : 1 }); K.paving(b, { ...o, x0: -X, x1: X, z0: Zb + W, z1: zc - f, nx: near ? 16 : 1, nz: 1 }); for (const s of SIDES) K.paving(b, { ...o, x0: s > 0 ? e : -X - L, x1: s > 0 ? X + L : -e, z0: zc - f, z1: zc + f, nx: 1, nz: near ? 9 : 1 }), slab(b, s > 0 ? X - 0.1 : -X - L, s > 0 ? X + L : -X + 0.1, Zb, zc - f, P + 0.001, PALE)
  // three more steps up to the inner floor, all round
  for (let i = 0; i < 3; i++) { const v = F - i * D.rise, x = e - 0.8 + i * D.tread, z = f - 0.8 + i * D.tread; b.frame([[0, v - D.rise, 0.82], [0, v, 0.82]], -x, x, zc - z, zc + z, PALE, near ? 12 : 99); if (i < 2) b.frame([[D.tread, v - D.rise], [0, v - D.rise]], -x, x, zc - z, zc + z, LUNA, near ? 12 : 99) }
  if (!near) return
  for (const [x, z, kind, turn] of boards) b.at(x, P + 0.012, z, () => board(b, kind), turn)
  for (const k of players) for (const s of SIDES) b.box(k * B + s * 0.86, P, PLAY, 0.42, 0.44, 0.42, s > 0 ? 0x9a5a38 : 0xb8713f, 'fblrt')
  for (const [x, n] of stepBoards) b.at(x, P - n * D.rise + 0.012, Zf + D.landing + (n - 0.5) * D.tread, () => rowBoard(b))
  // a doodle scratched on the steps: statues that once stood near
  b.at(9.2, P + 0.012, 11.0, () => { for (const [x, h] of [[-0.35, 0.62], [0.1, 0.72], [0.5, 0.58]]) { scratch(b, x - 0.09, 0.3, x + 0.09, 0.3); scratch(b, x, 0.25, x - 0.05, 0.25 - h * 0.55); scratch(b, x, 0.25, x + 0.05, 0.25 - h * 0.55); scratch(b, x - 0.12, 0.3 - h * 0.75, x + 0.13, 0.3 - h * 0.95); circle(b, x, 0.3 - h, 0.06, 6) } })
}
const INK = 0x8b8579
const scratch = (b, x0, z0, x1, z1, w = 0.014) => { const l = Math.hypot(x1 - x0, z1 - z0) || 1, a = (-(z1 - z0) / l) * w, c = ((x1 - x0) / l) * w; b.quad([x0 + a, 0, z0 + c], [x1 + a, 0, z1 + c], [x1 - a, 0, z1 - c], [x0 - a, 0, z0 - c], INK) }
const circle = (b, x, z, r, n = 10) => { for (let i = 0; i < n; i++) scratch(b, x + sin((i * tau) / n) * r, z + cos((i * tau) / n) * r, x + sin(((i + 1) * tau) / n) * r, z + cos(((i + 1) * tau) / n) * r) }
const counter = (b, x, z, c) => b.at(x, 0, z, () => b.lathe([[0.045, 0], [0.045, 0.03], [0, 0.03]], 5, c))
function board(b, kind) {
  if (kind === 'spokes') { circle(b, 0, 0, 0.5, 12); for (let i = 0; i < 4; i++) { const a = (i * pi) / 4; scratch(b, -sin(a) * 0.5, -cos(a) * 0.5, sin(a) * 0.5, cos(a) * 0.5) } }
  else if (kind === 'grid') for (let i = 0; i <= 8; i++) { const t = -0.48 + i * 0.12; scratch(b, t, -0.48, t, 0.48, 0.01); scratch(b, -0.48, t, 0.48, t, 0.01) }
  else if (kind === 'mill') { for (const r of [0.5, 0.34, 0.18]) for (const [a, c] of [[[-r, -r], [r, -r]], [[r, -r], [r, r]], [[r, r], [-r, r]], [[-r, r], [-r, -r]]]) scratch(b, ...a, ...c); for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) scratch(b, x * 0.18, z * 0.18, x * 0.5, z * 0.5) }
  else for (let i = 0; i < 10; i++) circle(b, -0.6 + (i % 5) * 0.3, i < 5 ? -0.15 : 0.15, 0.08, 6)
  for (const [x, z, c] of [[0.12, 0.2, LUNA], [-0.24, 0.02, 0x7a2a30], [0.3, -0.24, 0x7a2a30], [-0.1, -0.33, LUNA]]) counter(b, x, z, c)
}
const rowBoard = (b) => { for (const z of [-0.12, 0, 0.12]) for (let i = 0; i < 12; i++) if (i % 6 !== 5 || z) scratch(b, -0.5 + i * 0.086, z, -0.45 + i * 0.086, z, 0.02); counter(b, -0.2, 0.12, LUNA); counter(b, 0.15, -0.1, 0x7a2a30) }

// ------------------------------------------------------------------------------------------------------------ the lower storey
const isRaw = (k) => k === D.works
function front(b) {
  const near = b.level === 2
  for (const [m, ks, L, side] of ring(0)) {
    const rear = side === 'b', door = (k) => D.passages.includes(k), open = rear ? (k) => door(-k) : undefined
    if (!near) { // far: a plain wall with the arches dark on it
      pane(b, m, -L, L, rear ? T1 : P, U, 0, LUNA); if (rear) continue
      for (const k of ks) { const u = k * B, s = P + spring(P), dark = () => pane(b, m, u - A, u + A, P, s, 0.05, 0x8d7460); side === 'f' && abs(k) % 3 === 0 && k ? b.lit(0.25, dark) : dark(); const n = 3; for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n; b.tri(m(u, s, 0.05), m(u + cos(a) * A, s + sin(a) * A, 0.05), m(u + cos(c) * A, s + sin(c) * A, 0.05), 0x6b5546) } }
    } else arches(b, m, ks, L, { y: P, high: D.low, sp: spring(P), out: rear ? RAW : LUNA, faces: rear ? 'i' : 'oi', band: ['o', PALE], open, n: 6, imp: F + 3.35, skip: 'o' })
    if (rear) { if (near) for (const k of ks) if (!door(-k)) { const q = (u, v, h) => back(m)(u - k * B, v, h); pane(b, q, -A, A, P, P + 0.9, 0.03, 0x9aa79a); K.framed(b, q, -A + 0.1, A - 0.1, P + 1.2, P + 4.2, 0xd9c9a6, (k & 1) ? 0xd9b46a : 0x93a99a, { t: 0.1, h: 0.03 }) } continue }
    for (const k of [ks[0] - 0.5, ...ks.map((q) => q + 0.5)]) side === 'f' || !near ? half(b, m, k * B, P, D.low, 0.27) : lean(b, m, k * B, P, D.low, 0.27)
    if (near) for (const k of ks) if (side !== 'f' || !isRaw(k)) on(b, m, k * B, D.crown + 0.2, 0.0, () => b.at(0, 0, 0, () => lion(b), 0, 0.72))
  }
  beamRing(b, T1, D.beam, true)
  if (!near) { for (const [m, ks, L, side] of ring(0)) { if (side !== 'b') pane(b, m, -L, L, T1 + D.beam * 0.37, T1 + D.beam * 0.69, 0.04, 0x6f8c9c); if (side === 'f') for (const k of ks) if (!isRaw(k)) b.tri(m(k * B - 0.42, D.crown + 0.5, 0.2), m(k * B, D.crown - 0.25, 0.2), m(k * B + 0.42, D.crown + 0.5, 0.2), 0xc98a44) } return }
  for (const k of stalls) b.at(k * B, P, PLAY, () => stall(b, k), pi)
  for (const [m, ks, L] of ring(1)) arches(b, m, ks, L, { y: F, high: D.low + P - F, sp: spring(F), out: STUCCO, inn: STUCCO, reveal: LUNA, n: 4, imp: F + 3.35 })
  for (const [m, ks, L] of ring(1)) for (const k of [ks[0] - 0.5, ...ks.map((q) => q + 0.5)]) if (abs(round(k * 2)) % 4 === 1 || abs(k * B) > L - 1) { const c = min(L - 0.42, max(-L + 0.42, k * B)); K.framed(b, m, c - 0.36, c + 0.36, F + 0.5, F + 3.2, 0xdcdcd4, abs(round(k * 2)) % 4 === 1 ? 0xa9bd97 : 0xc9b7bd, { t: 0.09, h: 0.02 }) }
  vaults(b, 0)
  for (const k of [-6, -3, 3, 6]) { b.at(k * B, 6.7, zc + faceZ(0) - W - A, () => hanging(b, 1.9, 0.9)); lamp(b, k * B, 4.9, zc + faceZ(0) - W - A, 5, 0.7) }
}
// A small wooden shop between two pillars, open to the aisle: thin walls that stood in grooves in the marble, a counter, a striped cloth over it. Origin: the middle of the arch, +z the aisle.
function stall(b, k) {
  const c = [0xb8472f, 0x3f7a72, 0xd99a3a][abs(k) % 3], w = 1.12
  for (const s of SIDES) b.box(s * w, 0, 0, 0.07, 2.3, 0.8, WOOD, s > 0 ? 'fbl' : 'fbr')
  b.box(0, 0, 0.12, 2 * w - 0.07, 0.92, 0.46, 0xa8683c, 'fbt'); pane(b, faceTo(0, 0.35, 0), -0.95, 0.95, 0.16, 0.74, 0.015, c); b.box(0, 1.55, -0.24, 2 * w - 0.07, 0.05, 0.24, WOOD, 'fbtd')
  b.both(() => { for (let i = 0; i < 6; i++) { const a = -w + (i * w) / 3; b.quad([a, 2.12, 0.62], [a + w / 3, 2.12, 0.62], [a + w / 3, 2.42, -0.4], [a, 2.42, -0.4], i % 2 ? c : PALE) } })
  for (let i = 0; i < 4; i++) { const x = -0.75 + i * 0.5; b.at(x, 0.92, 0.12, () => (k === 4 ? b.lathe([[0.1, 0], [0.15, 0.14], [0.06, 0.3]], 6, i % 2 ? 0xb5562f : S.bronze) : b.box(0, 0, 0, 0.36, 0.1 + 0.08 * (i % 3), 0.26, [0x8a5230, 0xe0c08a, 0x4d6fa3, 0xb8432f][(i + abs(k)) % 4], 'flrt'))); b.box(x, 1.6, -0.24, 0.26, 0.16 + 0.07 * ((i + 1) % 3), 0.18, [0xe0a53c, 0x86608f, 0xf0e4c6][i % 3], 'fr') }
}
// The vaults over the aisle inside ring r: one to a bay, crossing at the corners.
function vaults(b, r) {
  const zs = faceZ(r) - W - A, xs = faceX(r) - W - A, n = (D.nx - 1) / 2 - r, tint = r ? [0xf4f0e6, 0xeae8e2] : [0xf4f0e6, 0xe6e6e0], y = F + 3.35, rise = 1.72
  const one = (x0, x1, z0, z1, i) => { H.groin(b, x0, x1, z0, z1, y, rise, tint[abs(i) % 2], { n: 4 }); if (i % 2 || !r) return; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, v = y + rise - 0.13, g = 0.3; b.quad([cx - g, v, cz], [cx, v, cz - g], [cx + g, v, cz], [cx, v, cz + g], i % 4 ? GOLD : PURPLE) }
  for (const s of SIDES) for (let k = -n; k <= n; k++) { const c = k * B, z = zc + s * zs, l = k === -n ? c - A : c - B / 2, e = k === n ? c + A : c + B / 2; one(l, e, z - A, z + A, k) }
  const q = (D.nz - 1) / 2 - r; for (const s of SIDES) for (let k = -q + 1; k < q; k++) one(s * xs - A, s * xs + A, zc + k * B - B / 2, zc + k * B + B / 2, k)
}
const beamRing = (b, y, high, doric) => {
  const near = b.level === 2, [p, c] = K.beamProfile(b, y, high, { stone: LUNA, pale: PALE, frieze: doric ? PALE : 0xdfe3e2, out: 0.36, plain: true }); b.frame(p, -X, X, Zb, Zf, c, near ? 12 : 99)
  if (near && doric) for (const [m, ks, L, side] of ring(0)) if (side !== 'b') { // blocks with two grooves, blue fields with a gilt disc
    const v0 = y + high * 0.37, v1 = y + high * 0.69, n = ks.length * 2, s = B / 2, u0 = ks[0] * B - s; pane(b, m, -L, L, v0, v1, 0.02, 0x4f7a92)
    for (let i = 0; i <= n; i++) { const u = u0 + i * s; pane(b, m, u - 0.23, u + 0.23, v0, v1, 0.08, LUNA); for (const e of SIDES) pane(b, m, u + e * 0.08 - 0.025, u + e * 0.08 + 0.025, v0 + 0.02, v1 - 0.05, 0.095, 0x8f8672); if (i < n) { const c = u + s / 2, w = (v0 + v1) / 2, g = 0.12; b.quad(m(c - g, w, 0.05), m(c, w - g, 0.05), m(c + g, w, 0.05), m(c, w + g, 0.05), GOLD) } }
  }
}

// ------------------------------------------------------------------------------------------------------------ the gallery storey: the court colours hang here
const HOW = { '-6': 'left', '-3': 'left', '-1': 'right', 1: 'low', 3: 'right', 4: 'left', 6: 'split' }
// The long cloth in the middle of each court's three arches, hung out over the rail with the number of the court on it.
function banner(b, m, u, y, w, h, c, o) {
  const n = b.level ? 8 : 1, x = (i) => u - w / 2 + (w * i) / n, d = (i, j) => o + (b.level ? (i % 2 ? 0.07 : 0) + [0.1, 0.02, -0.12][j] : 0), V = [0, 0.5, 1]
  const cloth = () => { for (let j = 0; j < (b.level ? 2 : 1); j++) for (let i = 0; i < n; i++) { const q = b.level ? j + 1 : 2; b.quad(m(x(i), y + h * V[j], d(i, j)), m(x(i + 1), y + h * V[j], d(i + 1, j)), m(x(i + 1), y + h * V[q], d(i + 1, q)), m(x(i), y + h * V[q], d(i, q)), i % 2 ? c.color : dim(c.color, 0.84)) } }
  b.level ? b.both(cloth) : cloth(); const k = courts.indexOf(c) + 1
  for (const [v, t] of b.level ? [[0.03, 0.2], [0.3, 0.07]] : [[0.02, 0.24]]) pane(b, m, u - w / 2, u + w / 2, y + v, y + v + t, o + 0.2, GOLD)
  numeral(b, m, u, y + h * 0.36, 1.75, k, o + 0.13, k > 1 ? undefined : DARK)
  if (!b.level) return
  bar(b, m, u - w / 2 - 0.12, y + h, u + w / 2 + 0.12, y + h, 0.12, o + 0.1, GOLD, o - 0.2); for (const e of SIDES) bar(b, m, u + e * (w / 2 - 0.2), y + h - 0.03, u + e * (w / 2 - 0.2), y + h + 0.04, 0.07, o, S.bronze, -0.4)
}
function upper(b) {
  const near = b.level === 2
  for (const [m, ks, L, side] of ring(0)) {
    const raw = (k) => (side === 'f' && isRaw(k) ? RAW : null)
    if (near) arches(b, m, ks, L, { y: U, high: D.high, sp: spring2, n: side === 'b' ? 4 : 6, raw, band: side === 'b' ? null : ['o', PALE], out: side === 'b' ? 0xe9d3a8 : LUNA })
    else { pane(b, m, -L, L, U, T2, 0, LUNA); for (const k of ks) { const u = k * B, s = U + spring2; pane(b, m, u - A, u + A, U, s, 0.05, 0x8d7460); const n = side === 'b' ? 1 : 3; for (let i = 0; i < n; i++) { const a = n > 1 ? (pi * i) / 3 : 0.5, c = n > 1 ? (pi * (i + 1)) / 3 : pi - 0.5; b.tri(m(u, s, 0.05), m(u + cos(a) * A, s + sin(a) * A, 0.05), m(u + cos(c) * A, s + sin(c) * A, 0.05), 0x6b5546) } } }
    if (near || side === 'f') for (const k of ks) screen(b, near ? m : (u, v, h) => m(u, v, h + 0.22), k * B, U, { plain: side === 'b' })
    for (const k of [ks[0] - 0.5, ...ks.map((q) => q + 0.5)]) if (side === 'b') thinPost(b, m, k * B, U, D.high, 0.54, LUNA, PALE); else if (side === 'f' && abs(k - D.works) < 1 && k < D.works) { if (near) H.blocks(b, (u, v, h) => m(u, v, h + 0.07), k * B - 0.49, k * B + 0.49, U, U + 3.3, { course: 0.55, block: 0.9 }) } else if (side === 'f' || !near) half(b, m, k * B, U, D.high, 0.23, { style: 'ionic' }); else lean(b, m, k * B, U, D.high, 0.23)
    if (side === 'f') for (const k of ks) { const c = courtOf(k); if (!c || isRaw(k)) continue; if (abs(k) === 2 || abs(k) === 5) { banner(b, m, k * B, T1 - 0.12, 2 * A - 0.14, U + D.crown2 - 0.5 - T1, c, 0.46); continue } drape(b, near ? m : (u, v, h) => m(u, v, h + 0.12), k * B, U + 0.08, 2 * A, D.crown2 - 0.45, c.color, HOW[k], { o: near ? -W * 0.72 : 0 }); if (near) bar(b, m, k * B - A, U + D.crown2 - 0.36, k * B + A, U + D.crown2 - 0.36, 0.07, -W * 0.68, S.bronze, -W * 0.76) }
    if (side === 'l' || side === 'r') for (const [k, how] of [[-2, 'left'], [1, 'right']]) { drape(b, near ? m : (u, v, h) => m(u, v, h + 0.12), k * B, U + 0.08, 2 * A, D.crown2 - 0.45, courts[side === 'l' ? 0 : 3].color, how, { o: near ? -W * 0.72 : 0 }); if (near) bar(b, m, k * B - A, U + D.crown2 - 0.36, k * B + A, U + D.crown2 - 0.36, 0.07, -W * 0.68, S.bronze, -W * 0.76) }
  }
  beamRing(b, T2, D.beam2, false)
  if (!near) return
  for (const [m, ks, L] of ring(1)) arches(b, m, ks, L, { y: U, high: D.high, sp: spring2, out: STUCCO, inn: STUCCO, n: 3 })
  // floors and ceilings of the galleries, both aisles at once
  const x2 = faceX(2), z2 = faceZ(2)
  for (const [x0, x1, z0, z1, n] of [[-X, X, zc + z2, Zf - 0.05, 8], [-X, X, Zb + 0.05, zc - z2, 8], [x2, X - 0.05, zc - z2, zc + z2, 2], [-X + 0.05, -x2, zc - z2, zc + z2, 2]]) { for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, c = x0 + ((x1 - x0) * (i + 1)) / n; slab(b, a, c, z0, z1, U, b.jit(PALE, 0.04)); pane(b, under(0, T2, 0), a, c, z0, z1, 0, i % 2 ? 0xc08a58 : 0xb27c4c) } }
}

// ------------------------------------------------------------------------------------------------------------ the roof terrace, the hall's high windows, the tiles
const windows = (n) => mid(n).map((k) => [k * B - 0.95, k * B + 0.95, U2 + 0.75, D.eave - 0.55])
function roof(b) {
  const near = b.level === 2, x2 = faceX(2), z2 = faceZ(2), y = U2 + 0.01, o = { y, joint: 0, color: (i) => b.jit(i % 2 ? 0xe3c9a0 : 0xdcbf94, near ? 0.05 : 0) }
  for (const [x0, x1, z0, z1, nx, nz] of [[-X, X, zc + z2, Zf, 14, 2], [-X, X, Zb, zc - z2, 14, 2], [x2, X, zc - z2, zc + z2, 2, 3], [-X, -x2, zc - z2, zc + z2, 2, 3]]) K.paving(b, { ...o, x0, x1, z0, z1, nx: near ? nx : 1, nz: near ? nz : 1 })
  // the parapet: people stood up here, and an emperor once threw coins
  for (const [m, ks, L, side] of ring(0)) {
    const posts = [ks[0] - 0.5, ...ks.map((q) => q + 0.5)].map((k) => k * B), top = D.parapet, w = 0.3
    pane(b, m, -L, L, U2, U2 + top, -0.02, LUNA); pane(b, (u, v, h) => m(-u, v, -w - h), -L + w, L - w, U2, U2 + top, 0, PALE); b.quad(m(-L, U2 + top, -0.02), m(L, U2 + top, -0.02), m(L - w, U2 + top, -w), m(-L + w, U2 + top, -w), LUNA)
    if (near) for (let i = 0; i < posts.length - 1; i++) { const a = posts[i] + 0.3, c = posts[i + 1] - 0.3; pane(b, m, a, c, U2 + 0.18, U2 + top - 0.16, 0.015, side === 'f' ? 0x7d99a8 : 0xc6cbc8); for (const s of SIDES) b.quad(...[[a, s > 0 ? 0.2 : top - 0.26], [c, s > 0 ? top - 0.26 : 0.2], [c, s > 0 ? top - 0.18 : 0.28], [a, s > 0 ? 0.28 : top - 0.18]].map(([u, v]) => m(u, U2 + v, 0.035)), LUNA) }
  }
  const at = (k, z) => b.at(k * B, U2 + D.parapet, z, () => { b.box(0, 0, 0, 0.8, 0.3, 0.6, PALE, 'fblrt'); b.at(0, 0.3, 0, () => K.figure(b, k % 2 > 0 ? 'toga' : abs(k) > 7 ? 'general' : 'lady', { fine: 0, stone: 0xb98a4e, robe: abs(k) > 7 ? 0xb98a4e : 0xc99a58, cloak: 0xd9b06a, spear: abs(k) > 7 }), 0, 2.15) })
  for (const k of [-8.5, -5.5, -2.5, 2.5, 5.5, 8.5]) at(k, Zf - 0.36)
  if (near) { bar(b, faceTo(0, Zf, 0), -3.0, U2 + 0.62, 3.0, U2 + 0.62, 0.95, 0.09, LUNA, -0.2); pane(b, faceTo(0, Zf, 0), -2.8, 2.8, U2 + 0.24, U2 + 1.0, 0.095, 0xf3ead6) } else pane(b, faceTo(0, Zf, 0), -3.0, 3.0, U2 + 0.14, U2 + 1.1, 0.06, 0xf3ead6)
  // the hall above the terrace, seen from outside
  for (const [m, ks, L, side] of ring(2)) {
    const hs = windows(ks.length); pane(b, m, -L, L, U2, U2 + 0.5, 0.06, 0x8f4a3c); near ? skin(b, m, -L, L, U2 + 0.5, D.eave, LUNA, { du: B * 2, dv: 9, vary: 0.02 }) : pane(b, m, -L, L, U2 + 0.5, D.eave, 0, LUNA)
    H.flatWindows(b, m, hs, { grid: 0xd9c39a }); if (near) for (const k of [ks[0] - 0.5, ...ks.map((q) => q + 0.5)]) thinPost(b, m, k * B, U2 + 0.5, D.eave - U2 - 0.55, 0.46, LUNA, PALE)
    if (side === 'l' || side === 'r') { b.tri(m(-L, D.eave, 0), m(L, D.eave, 0), m(0, D.ridge, 0), LUNA); if (near) on(b, m, 0, D.eave + 0.75, 0.05, () => b.at(0, 0, 0, () => b.lathe([[0.55, 0], [0.42, 0.08], [0, 0.1]], 10, [GOLD, 0x7a2a30]), 0, 1, pi / 2)) }
  }
  H.saddle(b, -x2, x2, zc - z2, zc + z2, D.eave, D.ridge, { out: 0.55, end: 0.35, wood: WOOD, rows: 2, pitch: 1.7 })
}

// ------------------------------------------------------------------------------------------------------------ the shops on the street behind: big tufa blocks, a loft over each shop, a lean-to roof
const EAVE = 6.35
function shops(b) {
  const near = b.level === 2, m = faceTo(0, D.back, pi), ks = mid(D.nx), through = (k) => D.passages.includes(k), stair = (k) => D.stairBays.includes(k), w = (k) => (through(k) ? A : stair(k) ? 0.65 : 1.12), h = (k) => (through(k) ? 3.9 : stair(k) ? 2.6 : 2.75), y0 = (k) => (through(k) ? 0 : 0.16)
  const door = ks.map((q) => { const k = -q; return [q * B - w(k), q * B + w(k), y0(k), y0(k) + h(k), k] }), light = ks.filter((q) => !through(-q)).map((q) => [q * B - 0.5, q * B + 0.5, 4.35, 5.3])
  if (near) H.blocks(b, m, -X, X, 0, EAVE, { holes: [...door, ...light], course: 1.05, block: 3.6, tones: [TUFA, 0xb08e64, 0xccaa7c] }); else { pane(b, m, -X, X, 0, EAVE, 0, TUFA); for (const [a, c, v0, v1] of [...door, ...light]) pane(b, m, a, c, v0, v1, 0.05, 0x4e3022) }
  for (const s of SIDES) { const e = faceTo(s * X, 0, (s * pi) / 2), a = s > 0 ? -Zb : D.back, c = s > 0 ? -D.back : Zb; near ? H.blocks(b, e, a, c, 0, EAVE, { course: 1.05, block: 2.0, tones: [TUFA, 0xb08e64, 0xccaa7c] }) : pane(b, e, a, c, 0, EAVE, 0, TUFA); const t = s > 0 ? [e(a, EAVE, 0), e(c, EAVE, 0), e(a, T1 + 0.35, 0)] : [e(a, EAVE, 0), e(c, EAVE, 0), e(c, T1 + 0.35, 0)]; b.tri(...t, TUFA) }
  H.shed(b, -X - 0.2, X + 0.2, D.back - 0.36, Zb + 0.02, EAVE - 0.1, T1 + 0.42, { rows: 2, pitch: 1.7 }); pane(b, faceTo(0, D.back - 0.36, pi), -X - 0.2, X + 0.2, EAVE - 0.26, EAVE + 0.02, 0, WOOD)
  if (!near) return
  const under1 = [[-X - 0.2, EAVE - 0.22, D.back - 0.36], [X + 0.2, EAVE - 0.22, D.back - 0.36], [X + 0.2, EAVE - 0.02, D.back], [-X - 0.2, EAVE - 0.02, D.back]]; b.quad(...under1, WOOD)
  for (const [a, c, v0, v1, k] of door) {
    const u = (a + c) / 2, q = (x, v, d) => m(u + x, v, d), H1 = v1, deep = 2.6, e = c - u
    bar(b, m, a - 0.2, v1 + 0.14, c + 0.2, v1 + 0.14, 0.28, 0.06, 0xe5d2ab)
    if (through(k)) { // a passage with steps up to the hall
      for (const s of SIDES) { const p = [q(s * e, 0, -3.02), q(s * e, 0, 0), q(s * e, v1, 0), q(s * e, v1, -3.02)]; b.quad(...(s > 0 ? p : p.reverse()), STUCCO) }
      b.quad(q(-e, v1, -3.02), q(e, v1, -3.02), q(e, v1, 0), q(-e, v1, 0), dim(STUCCO, 0.8)); const z0 = Zb - 0.35
      for (let i = 0; i < 7; i++) { const z = z0 - i * D.tread, v = P - i * D.rise, x = -u; b.quad([x + e, v - D.rise, z], [x - e, v - D.rise, z], [x - e, v, z], [x + e, v, z], dim(LUNA, 0.82)); if (i < 6) slab(b, x - e, x + e, z - D.tread, z, v - D.rise, LUNA) } slab(b, -u - e, -u + e, z0, Zb + W, P + 0.004, LUNA)
      lamp(b, -u, 3.0, D.back + 1.2, 4, 0.7); b.at(-u, v1, D.back + 1.2, () => hanging(b, 0.9, 0.7)); pane(b, faceTo(-u, Zb, pi), -A, A, v1, P + D.crown - 1, -0.02, STUCCO); continue
    }
    if (stair(k)) { b.quad(q(-e, v0, -0.12), q(e, v0, -0.12), q(e, v1, -0.12), q(-e, v1, -0.12), 0x5c3422); for (const s of SIDES) K.framed(b, m, u + s * 0.31 - 0.24, u + s * 0.31 + 0.24, v0 + 0.2, v1 - 0.2, 0x43261a, 0x7a4429, { t: 0.05, h: -0.1 }); continue }
    for (const s of SIDES) { const p = [q(s * e, v0, -0.4), q(s * e, v0, 0), q(s * e, H1, 0), q(s * e, H1, -0.4)]; b.quad(...(s > 0 ? p : p.reverse()), dim(TUFA, 0.8)); const g = [q(s * 1.35, v0, -deep), q(s * 1.35, v0, -0.4), q(s * 1.35, 3.4, -0.4), q(s * 1.35, 3.4, -deep)]; b.quad(...(s > 0 ? g : g.reverse()), 0xe0b57c, 0.7, 0.9, 0.9, 0.7) }
    b.quad(q(-e, v1, -0.4), q(e, v1, -0.4), q(e, v1, 0), q(-e, v1, 0), dim(TUFA, 0.6)); pane(b, q, -1.35, 1.35, v0, 3.4, -deep, 0xcf9a64, 0.7, 0.7, 0.7, 0.7); b.quad(q(-1.35, v0, 0), q(1.35, v0, 0), q(1.35, v0, -deep), q(-1.35, v0, -deep), 0xb48c62); b.quad(q(-e, v0, 0), q(-e, 0, 0.02), q(e, 0, 0.02), q(e, v0, 0), PALE)
    b.at(-u, v0, D.back, () => ware(b, trades[k], k), pi); lamp(b, -u, 2.4, D.back + 0.5, 4.5, 0)
    // a board for the sign, or a short awning
    if (k % 2) { const c2 = [0xb8472f, 0xd99a3a, 0x3f7a72][abs(k) % 3]; b.both(() => { for (let i = 0; i < 5; i++) { const p = u - 1.3 + i * 0.52; b.quad(m(p, 2.76, 0.37), m(p + 0.52, 2.76, 0.37), m(p + 0.52, 3.12, 0.02), m(p, 3.12, 0.02), i % 2 ? c2 : PALE) } }) } bar(b, m, u - 0.95, 3.62, u + 0.95, 3.62, 0.46, 0.13, 0xf0dfba)
  }
  for (const [a, c, v0, v1] of light) { pane(b, m, a, c, v0, v1, -0.18, 0x5a3a28); const o = round(a * 7) % 3; for (const s of SIDES) if (o || s > 0) { const u = s > 0 ? c : a; pane(b, m, s > 0 ? u : u - 0.46, s > 0 ? u + 0.46 : u, v0, v1, 0.05, [0x7a4b2c, 0x4d7f76, 0xa65438][abs(o)]) } bar(b, m, a - 0.12, v0 - 0.07, c + 0.12, v0 - 0.07, 0.13, 0.1, 0xe5d2ab) }
}
function ware(b, what, k) { // origin: the middle of the doorway, +z the street. A counter across two thirds of it, and something that tells the trade
  const c = [0xa8402e, 0x3c776d, 0xc98a38, 0x76506f][abs(k * 3) % 4]
  b.box(-0.25, 0, -0.42, 1.7, 0.95, 0.5, c, 'fblr'); b.box(-0.25, 0.95, -0.42, 1.8, 0.08, 0.6, LUNA, 'fblrt'); pane(b, faceTo(-0.25, -0.17, 0), -0.65, 0.65, 0.2, 0.75, 0.015, mix(c, LUNA, 0.35))
  b.at(-0.25, 1.03, -0.42, () => {
    if (what === 'wreaths') for (let i = 0; i < 4; i++) b.at(-0.6 + i * 0.4, 0.2, -0.1, () => { for (let j = 0; j < 7; j++) { const a = (j * tau) / 7, p = ((j + 1) * tau) / 7; b.both(() => b.quad([sin(a) * 0.1, cos(a) * 0.1, 0], [sin(p) * 0.1, cos(p) * 0.1, 0], [sin(p) * 0.18, cos(p) * 0.18, 0.02], [sin(a) * 0.18, cos(a) * 0.18, 0.02], j % 2 ? 0x5f8a3c : [0xd9643a, 0xe9c04a][i % 2])) } }, 0, 1, -0.4)
    else if (what === 'cook') for (let i = 0; i < 4; i++) b.at(-0.62 + i * 0.4, 0, 0, () => { b.lathe([[0.13, 0], [0.17, 0.14], [0.13, 0.24]], 7, i % 2 ? 0xb5562f : 0x9a6a3a); b.lathe([[0.13, 0.2], [0, 0.22]], 7, [0xe9c98a, 0x8a5a2c, 0x6f8a3c, 0xd9a050][i]) })
    else if (what === 'tablets' || what === 'books') for (let i = 0; i < 5; i++) b.at(-0.66 + i * 0.32, 0, 0, () => (what === 'books' ? range(3).forEach((j) => b.limb([j === 2 ? 0 : (j - 0.5) * 0.11, j === 2 ? 0.14 : 0.05, -0.18], [j === 2 ? 0 : (j - 0.5) * 0.11, j === 2 ? 0.14 : 0.05, 0.18], 0.05, 0.05, PALE, 5)) : range(1 + ((i * 3) % 4)).forEach((j) => { b.box(0, j * 0.06, 0, 0.25, 0.05, 0.34, j % 2 ? 0x7a4a2c : 0xa86a3c, 'fblr'); b.box(0, j * 0.06 + 0.05, 0, 0.2, 0.004, 0.28, 0x3a2a22, 't') })))
    else if (what === 'coins') { b.box(-0.4, 0, 0, 0.6, 0.05, 0.4, WOOD, 'fblrt'); for (let i = 0; i < 8; i++) b.at(-0.62 + (i % 4) * 0.15, 0.05, i < 4 ? -0.09 : 0.09, () => { const n = 0.04 + 0.05 * ((i * 5) % 4); b.lathe([[0.055, 0], [0.055, n], [0, n]], 5, i % 3 ? GOLD : 0xc9c4b8) }); b.at(0.4, 0, 0, () => { b.lathe([[0.1, 0], [0.02, 0.05], [0.02, 0.5], [0, 0.52]], 5, S.bronze); b.box(0, 0.46, 0, 0.6, 0.025, 0.025, S.bronze, 'fbt'); for (const s of SIDES) b.at(s * 0.28, 0.16, 0, () => b.both(() => b.lathe([[0, 0], [0.11, 0.05]], 6, GOLD))) }) }
    else if (what === 'seals') { for (let i = 0; i < 7; i++) b.at(-0.66 + i * 0.2, 0, 0.08 * (i % 2), () => { b.box(0, 0, 0, 0.12, 0.07, 0.12, 0xe9d9b4, 'fblrt'); b.box(0, 0.07, 0, 0.05, 0.05, 0.05, [0xb02a2a, 0x2a6a8a, 0x3f8a5a][i % 3], 'fblrt') }); b.lathe([[0.1, 0], [0.08, 0.12], [0, 0.16]], 6, 0xa82a22) }
    else for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.box(-0.55 + i * 0.52, j * 0.1, 0, 0.44, 0.09, 0.38, [0xf0e4c6, 0xb8432f, 0x4d6fa3, 0xe0a53c, 0x86608f][(i * 2 + j + abs(k)) % 5], 'fblrt')
  })
  b.box(0, 1.9, -2.35, 2.2, 0.06, 0.34, WOOD, 'ftd'); for (let i = 0; i < 2; i++) { const x = -0.6 + i * 1.0; if (what === 'cook') b.at(x, 1.96, -2.35, () => b.lathe([[0.07, 0], [0.13, 0.16], [0.05, 0.34]], 6, 0xb5663a)); else b.box(x, 1.96, -2.35, 0.36, 0.14 + 0.1 * ((i + abs(k)) % 3), 0.26, [0xb8472f, 0xe0c08a, 0x4d7f76, 0x8a5a3c][(i + abs(k)) % 4], 'flrt') }
}

// ------------------------------------------------------------------------------------------------------------ the builders' bay, front and back
function scaffold(b) {
  const c = D.works * B, m = faceTo(0, Zf, 0), r = faceTo(0, Zb, pi), y = 0.55
  V.scaffold(b, m, c - 1.72, c + 1.72, [6.95, 9.4, 11.6], { near: 0.62, reach: 1.95, bay: 3.44, over: 1.9, y, ladder: [c + 0.6, 1] })
  V.scaffold(b, r, -c - 1.6, -c + 1.6, [9.0, 11.9], { near: 0.4, reach: 1.5, bay: 3.2, over: 1.6, y: 6.8 }) // stands on the shops' roof
  if (!b.level) return
  // at the back: a ladder from the street, clear of the counters and just clear of the eaves, stayed to the pier
  b.at(-15.4, 0, -15.592, () => V.ladder(b, 7.3, 0, { w: 0.5 })); for (const v of [2.4, 5.2]) for (const s of SIDES) b.limb([-15.4 + s * 0.25, v, -15.59], [-15.4 + s * 0.25, v, D.back], 0.03, 0.03, 0xa9713f, 3, false)
  // a drum of a column on its way up, blocks and a tub of lime on the planks
  b.limb(m(c - 1.2, 13.4, 0.9), m(c + 0.4, 14.9, 2.35), 0.09, 0.08, 0xa9713f, 5); b.limb(m(c + 0.4, 14.8, 2.3), m(c + 0.4, 5.0, 2.3), 0.025, 0.025, 0xe3cfa0, 3, false)
  on(b, m, c + 0.4, 4.1, 2.3, () => { b.lathe([[0.3, 0], [0.3, 0.9], [0, 0.9]], 10, LUNA); b.lathe([[0, 0], [0.3, 0]], 10, PALE); b.lathe([[0.315, 0.3], [0.315, 0.42]], 8, 0xc9a86a) })
  for (const [u, v, w, h, col] of [[c - 1.1, 7.02, 0.7, 0.4, LUNA], [c - 0.95, 9.47, 0.5, 0.35, PALE], [c + 1.2, 9.47, 0.45, 0.3, BRICK]]) on(b, m, u, v, 1.3, () => b.box(0, 0, 0, w, h, 0.5, col, 'fblrt'))
  on(b, m, c + 0.2, 9.47, 1.4, () => b.lathe([[0.2, 0], [0.27, 0.3], [0.22, 0.3], [0, 0.24]], 7, [WOOD, WOOD, LUNA]))
}

// ------------------------------------------------------------------------------------------------------------ within
const hallSides = ring(2).map(([m, ks, L, s]) => [back(m), ks, L - W, s]) // the walls of the hall as you see them standing in it
// The hall's floor after the excavators' plan of 2016 (fig. 4): a grey-green border, yellow ground, three great framed panels (yellow hearts at the ends, purple-veined in the middle), rose bands between them.
function hallFloor(b) {
  const ROSE = 0xdd9a80, NIGHT = 0x5b5258, grain = { giallo: 0.35, pavonazzetto: 1, cipollino: 0.7 }
  const tile = (x0, x1, z0, z1, c, big = 3.6) => { const n = max(1, round((x1 - x0) / big)), m = max(1, round((z1 - z0) / big)), w = (x1 - x0) / n, d = (z1 - z0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) slab(b, x0 + i * w, x0 + (i + 1) * w, zc + z0 + j * d, zc + z0 + (j + 1) * d, F, typeof c === 'string' ? K.marbled(b, c, grain[c], 0.04) : b.jit(c, 0.07)) }
  const rim = (cx, a, d, a2, d2, c) => { for (const s of SIDES) { tile(cx - a, cx + a, s > 0 ? d2 : -d, s > 0 ? d : -d2, c); tile(s > 0 ? cx + a2 : cx - a, s > 0 ? cx + a : cx - a2, -d2, d2, c) } } // a frame between two half sizes
  const HX = faceX(2) - W / 2, HZ = faceZ(2) - W / 2, G = 21.2, V = 3.65, at = [-13.5, 0, 13.5], N = [[4.7, V], [4.2, 3.2], [3.7, 2.75], [3.25, 2.3]]
  rim(0, HX, HZ, G, 4.1, 'cipollino'); for (const s of SIDES) tile(-G, G, s > 0 ? V : -4.1, s > 0 ? 4.1 : -V, 'giallo')
  let x = -G; for (const [a, c] of [[-20.6, -18.8], [-8.15, -5.35], [5.35, 8.15], [18.8, 20.6]].flatMap((q, i) => (i < 3 ? [q, [at[i] - N[0][0], at[i] + N[0][0]]] : [q]))) { tile(x, a, -V, V, 'giallo'); if (c - a < 5) tile(a, c, -V, V, ROSE); x = c } tile(x, G, -V, V, 'giallo')
  at.forEach((cx, i) => { const tones = i === 1 ? [NIGHT, 'giallo', ROSE] : [ROSE, 'giallo', NIGHT]; tones.forEach((c, j) => rim(cx, ...N[j], ...N[j + 1], c)); tile(cx - N[3][0], cx + N[3][0], -N[3][1], N[3][1], i === 1 ? 'pavonazzetto' : 'giallo', i === 1 ? 1.1 : 2.3) })
}
function hall(b) {
  hallFloor(b)
  const x1 = faceX(1) + 0.1, z1 = faceZ(1) + 0.1, x2 = faceX(2) - W / 2, z2 = faceZ(2) - W / 2, color = (i, j) => b.jit((i + j) % 2 ? 0xd3d4cd : LUNA, 0.04)
  for (const s of SIDES) { K.paving(b, { x0: -x1, x1, z0: s > 0 ? zc + z2 : zc - z1, z1: s > 0 ? zc + z1 : zc - z2, y: F, nx: 17, nz: 2, joint: 0, color }); K.paving(b, { x0: s > 0 ? x2 : -x1, x1: s > 0 ? x1 : -x2, z0: zc - z2, z1: zc + z2, y: F, nx: 2, nz: 6, joint: 0, color }) }
  // the great pillars: white, with yellow half columns, a green band with garlands over them
  for (const [m, ks, L] of ring(2)) arches(b, m, ks, L, { y: F, high: D.low + P - F, sp: spring(F), out: STUCCO, inn: LUNA, reveal: PALE, band: ['i', 0xd9a441], n: 6, imp: F + 3.35, skip: 'i' })
  for (const [m, ks, L] of hallSides) {
    for (const k of ks.slice(1)) lean(b, m, (k - 0.5) * B, F, T1 - F, 0.25, GIALLO, LUNA)
    beamIn(b, m, L, T1, D.beam, GREEN); K.swags(b, m, -L, L, T1 + 0.38, 0.34, { wide: B, color: 0xe8c37a, disc: GOLD, h: 0.045 })
  }
  vaults(b, 1)
  for (const [x, z] of [[-12, 1], [12, 1], [0, 1], [-12, -1], [12, -1], [0, -1]].map(([x, s]) => [round(x / B) * B, zc + s * (faceZ(1) - W - A)])) { b.at(x, 6.7, z, () => hanging(b, 1.9, 0.9)); lamp(b, x, 4.9, z, 5, 0.6) }
}
const beamIn = (b, m, L, y, high, frieze) => K.run(b, m, -L, L, [[0, y, 0.8], [0.04, y + high * 0.3], [0.02, y + high * 0.34], [0.02, y + high * 0.74, 0.9], [0.24, y + high * 0.86, 0.7], [0.24, y + high]], [LUNA, GOLD, frieze, PALE, LUNA], { step: 14 })
function galleries(b) {
  const CE = D.eave - 0.25
  for (const [m, ks, L] of ring(2)) arches(b, m, ks, L, { y: U, high: D.high, sp: spring2, faces: 'i', inn: LUNA, reveal: PALE, band: ['i', 0xd9a441], n: 6 })
  for (const [m, ks, L] of hallSides) {
    for (const k of ks) screen(b, m, k * B, U, { field: 0x7f9d92 })
    for (const k of ks.slice(1)) { flatPost(b, m, (k - 0.5) * B, U, D.high, 0.5, 0x5d8a78, LUNA); thinPost(b, m, (k - 0.5) * B, U2 + 0.1, CE - U2 - 0.1, 0.42, 0xd9a441, LUNA) }
    beamIn(b, m, L, T2, D.beam2, 0x8f3f3a); skin(b, m, -L, L, U2, CE, 0xf0e2c2, { du: B * 2, dv: 9, vary: 0.02 }); pane(b, m, -L, L, U2, U2 + 0.5, 0.03, 0x8f3f3a); H.flatWindows(b, m, windows(ks.length), { side: 'in' })
  }
  // the ceiling: one deep box to a bay, dark cedar and sea green, a gilt boss in each
  const x = HALL.x, n = 13; K.coffers(b, under(0, CE, zc), -x, x, HALL.z0 - zc, HALL.z1 - zc, { nu: n, nv: 3, deep: 0.55, rim: 0.42, stone: 0xb06a3c, back: 0x2f6b66, boss: GOLD })
  for (const c of courts) lamp(b, c.x, 11, zc, 6, 0)
}
function courtsPiece(b) {
  // the curtains between the courts, on ropes from pillar to pillar: you see a bit of the next case past each
  const z0 = HALL.z0, z1 = HALL.z1, rod = F + 5.0
  for (const [e, c, how] of [[-3.5, courts[0], 'left'], [-3.5, courts[1], 'right'], [-0.5, courts[1], 'left'], [0.5, courts[2], 'left'], [3.5, courts[2], 'right'], [3.5, courts[3], 'left']]) {
    const s = how === 'left' ? 1 : -1, m = faceTo(e * B, zc, pi / 2), span = z1 - z0, both = abs(e) > 1, w = both ? span * 0.44 : span * 0.62, u = both ? (s * span) / 2 - (s * w) / 2 : -span / 2 + w / 2 // m runs from +z to -z
    drape(b, m, u, F + 0.06, w, rod - F - 0.1, c.color, 'none', { n: both ? 10 : 14, o: 0.02 })
  }
  for (const e of [-3.5, -0.5, 0.5, 3.5]) { b.limb([e * B, rod, z0], [e * B, rod, z1], 0.035, 0.035, 0xd9bb84, 4, false); for (const z of [z0 + 0.12, z1 - 0.12]) b.at(e * B, F, z, () => b.lathe([[0.1, 0], [0.05, 0.12], [0.045, 5.1], [0, 5.25]], 5, [S.bronze, WOOD, GOLD])) }
  courts.forEach((c, i) => b.at(c.x, F, 0, () => court(b, c, i)))
  for (const [x, z] of lampStands) { b.at(x, F, z, () => K.lampStand(b, 2.3)); lamp(b, x, F + 2.9, z, 6, 0.9) }
}
function court(b, c, i) {
  // two stands with two benches each
  const [s0, s1, v0, v1] = C.stand, L = v1 - v0, zm = (v0 + v1) / 2
  for (const s of SIDES) {
    b.box(s * (s0 + 1.55), 0, zm, 1.1, 0.35, L, WOOD, 'fblrt') // the back one stands on a step
    for (const [u, h] of C.rows) { const f = h > 0.6 ? 0.35 : 0; b.box(s * u, h - 0.08, zm, 0.5, 0.08, L, 0xb06f42, 'fblrtd'); for (const z of [v0 + 0.3, zm, v1 - 0.3]) b.box(s * u, f, z, 0.4, h - 0.08 - f, 0.12, WOOD, 'fblr'); pane(b, faceTo(s * u - s * 0.25, zm, (-s * pi) / 2), -L / 2, L / 2, h - 0.08, h, 0.012, c.color) }
  }
  // the platform: a high chair between two others, a cloth in the court's colour behind them
  const z = HALL.z0, [w, d, h] = C.dais; b.box(0, 0, z + d / 2, 2 * w, h, d, 0x9a5a38, 'fblrt'); pane(b, faceTo(0, z + d, 0), -w, w, h - 0.09, h, 0.012, GOLD); pane(b, faceTo(0, z + d, 0), -w + 0.15, w - 0.15, 0.05, h - 0.13, 0.012, c.color)
  for (const u of [-1.15, 0, 1.15]) { b.box(u, h + 0.42, z + 0.62, 0.62, 0.08, 0.5, u ? 0xb06f42 : PALE, 'fblrt'); for (const e of SIDES) b.both(() => { b.quad([u + e * 0.27, h, z + 0.84], [u + e * 0.21, h, z + 0.84], [u - e * 0.27, h + 0.42, z + 0.84], [u - e * 0.21, h + 0.42, z + 0.84], u ? WOOD : [1.1, 1.0, 0.76]) }); if (!u) for (const e of SIDES) b.box(e * 0.33, h + 0.5, z + 0.55, 0.07, 0.3, 0.42, PALE, 'fblrt') }
  b.both(() => { for (let j = 0; j < 6; j++) { const a = -1.05 + j * 0.35; b.quad([a, 2.5, z - 0.2 + (j % 2) * 0.08], [a + 0.35, 2.5, z - 0.2 + ((j + 1) % 2) * 0.08], [a + 0.35, 4.35, z - 0.2 + ((j + 1) % 2) * 0.04], [a, 4.35, z - 0.2 + (j % 2) * 0.04], j % 2 ? c.color : dim(c.color, 0.84)) } }); numeral(b, faceTo(0, z, 0), 0, 2.85, 1.15, i + 1, -0.08, i ? undefined : DARK); b.limb([-A, 4.38, z - 0.2], [A, 4.38, z - 0.2], 0.04, 0.04, GOLD, 4, false)
  // table: the urns for the votes, rolls and tablets
  const [tx, tz, tw, td, th] = C.table; b.box(tx, th - 0.07, tz, tw, 0.07, td, 0xb8713f, 'fblrtd'); for (const e of SIDES) b.box(tx + e * tw * 0.4, 0, tz, 0.1, th - 0.07, td * 0.8, WOOD, 'fblr')
  for (const e of SIDES) if (i > 1 || e > 0) b.at(tx + e * 0.45, th, tz, () => { b.lathe([[0.08, 0], [0.16, 0.16], [0.09, 0.32], [0.13, 0.36]], 7, [e > 0 ? S.bronze : 0xc9c4b8]) })
  for (let j = 0; j < 4; j++) b.limb([tx - 0.12 + j * 0.09, th + 0.045, tz - 0.16], [tx - 0.1 + j * 0.09, th + 0.045, tz + 0.18], 0.04, 0.04, j === 1 ? 0xb02a2a : PALE, 5)
  // the water clock that times the speeches: a bronze jar on a stand, dripping into a bowl
  const [kx, kz] = C.clock; b.at(kx, 0, kz, () => { b.box(0, 0, 0, 0.5, 0.12, 0.5, LUNA, 'fblrt'); for (const e of SIDES) b.box(e * 0.2, 0.12, -0.12, 0.06, 0.85, 0.06, WOOD, 'fblr'); b.box(0, 0.95, -0.08, 0.5, 0.06, 0.36, WOOD, 'fblrtd'); b.lathe([[0.1, 1.01], [0.21, 1.22], [0.15, 1.5], [0.2, 1.55]], 8, [S.bronze, GOLD, S.bronze]); b.lathe([[0.17, 1.5], [0, 1.5]], 8, 0x4fb0b8); b.lathe([[0.1, 0.12], [0.2, 0.3], [0, 0.26]], 7, [S.bronze, 0x4fb0b8]); b.limb([0, 1.06, 0.18], [0, 1.02, 0.28], 0.025, 0.02, GOLD, 4, false); b.box(0, 0.3, 0.03, 0.012, 0.7, 0.012, 0x8fd0d4, 'fblr') })
  if (i === 0) b.at(-1.1, 0, -0.9, () => { b.box(0, 0, 0, 0.7, 0.42, 0.45, 0x8a5230, 'fblr'); b.box(0, 0.42, 0, 0.74, 0.07, 0.49, S.bronze, 'fblrt'); b.box(0, 0.49, 0.02, 0.34, 0.03, 0.26, PALE, 'fblrt'); for (let j = 0; j < 7; j++) b.box(-0.15 + j * 0.05, 0.52, 0.1, 0.03, 0.02, 0.03, 0xb02a2a, 'fblrt') }) // the will, under seven seals
}
function shut(b) { // until the hall is there: leather curtains let down in the inner arches
  const near = b.level === 2
  for (const [m, ks] of ring(1)) for (const k of ks) { const n = near ? 6 : 1; for (let i = 0; i < n; i++) { const a = k * B - A + (2 * A * i) / n; b.both(() => b.quad(m(a, F, -0.5 + (i % 2) * 0.12), m(a + (2 * A) / n, F, -0.5 + ((i + 1) % 2) * 0.12), m(a + (2 * A) / n, D.crown, -0.5 + ((i + 1) % 2) * 0.12), m(a, D.crown, -0.5 + (i % 2) * 0.12), i % 2 ? 0x6b4a38 : 0x7d5843)) } }
  for (const [m, ks] of ring(1)) for (const k of ks) pane(b, m, k * B - A, k * B + A, U, U + D.crown2, -0.5, 0x5e4334)
}
// Daylight, by day only. The sun stands behind the building, over the back street: it comes in at the high windows of that side and lies along the floor of the courts.
const SUN = [57, 142, -91.5], rayTo = (x, y, z) => { const t = (y - F - 0.035) / SUN[1]; return [x - SUN[0] * t, F + 0.035, z - SUN[2] * t] }
const SILL = 14.55, HEAD = 15.55, zi = HALL.z0 + 0.02 // the eaves shade the upper part
const rays = windows(13).map(([a, c]) => [-c, -a]).map(([a, c]) => [[a, SILL, zi], [c, SILL, zi], [c, HEAD, zi], [a, HEAD, zi]]).map((p) => [p, p.map((q) => rayTo(...q))]).filter(([, q]) => q.every((r) => abs(r[0]) < HALL.x))
function sunlight(b) { for (const [, q] of rays) b.quad(q[0], q[1], q[2], q[3], 0xffe9bd) }
function shafts(b) {
  for (const [m, ks] of hallSides) H.daylight(b, m, windows(ks.length))
  const c = [0.022, 0.019, 0.012], md = (p, q) => p.map((v, i) => (v + q[i]) / 2)
  rays.forEach(([p, q], i) => { if (i % 3 !== 1) return; const a = md(p[0], p[3]), e = md(p[1], p[2]), o = md(q[0], q[3]), r = md(q[1], q[2]); b.quad(a, e, md(e, r), md(a, o), c, 1, 1, 0.55, 0.55); b.quad(md(a, o), md(e, r), r, o, c, 0.55, 0.55, 0, 0) })
}

export default {
  id: 'julia', kind: 'grand', name: 'Basilica Julia', sub: 'The law courts on the Forum, as Augustus finished them', notes: [
    { kind: 'known', text: 'In January 49 BC this was a building site: Caesar began it about 54 BC. It burned, and Augustus rebuilt it larger. We show his hall, with one bay still in scaffolding.' },
    { kind: 'known', text: 'A forest of pillars: eighteen along the Forum, eight deep, two aisles all round a central hall. Ours has every one of them, at about six tenths of the real length.' },
    { kind: 'likely', text: 'Marble pillars with plain half columns carried open arches. A second row of arches is disputed: the excavators draw a terrace there, with a storey set back behind it. We keep two rows.' },
    { kind: 'known', text: 'In later times the Court of the Hundred sat here over wills and property. About AD 100, 180 judges heard one case in four panels, and men and women leaned over from the gallery.' },
    { kind: 'known', text: 'At other times four cases ran at once: Quintilian heard Trachalus plead in one court and be applauded in all four. We seat about seventy judges.' },
    { kind: 'guessed', text: 'Curtains or wooden screens may have parted the four courts. Their colours, banners and numbers, in here and in the arches outside, are our invention.' },
    { kind: 'known', text: 'More than eighty gaming boards are scratched into the marble. Some people waited a long time for the law. Which board lay where is our choice.' },
    { kind: 'likely', text: 'Lions’ heads among acanthus leaves top the arches of a building carved in Trajan’s time, taken to be this one. We leave out the leaves; the paint is guessed.' },
    { kind: 'likely', text: 'Seven steps led up at the Castor end, but only one at the Saturn end, because the street climbs. Seven along both short sides is our guess.' },
    { kind: 'known', text: 'Caligula threw money to the crowd from this roof, several days running. The flat roof walk with its low wall is our guess at where he stood.' },
    { kind: 'likely', text: 'Shops with tufa walls opened on the street behind, with stairs and probably rooms above. They may be older than Caesar’s hall. Trades, signs and the three passages are guessed.' },
    { kind: 'likely', text: 'Grooves in the marble of the front aisle held the thin walls of small shops. We show three of them; where they stood and what they sold is guessed.' },
    { kind: 'likely', text: 'The hall’s floor follows the excavators’ plan: three great framed panels, yellow at the ends and purple-veined in the middle, with rose bands between.' },
    { kind: 'guessed', text: 'The excavators’ drawings suggest 27 to 30 metres to the ridge, as we measure them. Ours has about nineteen, because the whole building is made smaller to fit its place.' },
    { kind: 'guessed', text: 'Yellow half columns in the hall, painted beams, the box ceiling, the roof statues and the furniture are guessed.' },
  ],
  pieces: {
    steps: { versions: ['near', 'far'], cell: 0.36, reach: 9, draw: steps }, front: { versions: ['near', 'far'], cell: 0.42, reach: 10, draw: front }, upper: { versions: ['near', 'far'], cell: 0.42, reach: 10, draw: upper },
    roof: { versions: ['near', 'far'], cell: 0.42, reach: 12, draw: roof }, shops: { versions: ['near', 'far'], cell: 0.34, reach: 9, draw: shops }, scaffold: { versions: ['near', 'far'], cell: 0.24, draw: scaffold }, shut: { versions: ['near', 'far'], cell: 0.4, draw: shut },
    hall: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.7, draw: hall }, galleries: { versions: ['near'], cell: 0.4, reach: 12, strength: 0.65, draw: galleries }, courts: { versions: ['near'], cell: 0.3, reach: 10, strength: 0.75, draw: courtsPiece },
    sunlight: { versions: ['near'], strength: 0.001, draw: sunlight }, shafts: { versions: ['near'], strength: 0.001, draw: shafts },
  },
}
