// Trees, ground cover, gardens, rock and paths for the hills. How to place them, crown heights, solid parts and each hill's mixture: gallery/plan/horti.js. Sources and guesses: sources/horti.md
import { P, C, dim, mix, pi } from '../kit/parts.js'
import { size as S, covers, grades, paths, bank, bankAt, underAt } from '../plan/horti.js'
const tau = 2 * pi, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const fleck = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) } // the same at every level of detail
const BARK = 0x7e4e32, GREY = 0x94785a, GRASS = 0x94aa62, SOIL = 0x9a6a42, DIRT = 0xc79c6c, TUFA = [0xb98a58, 0xa87a4c, 0xc49a68, 0xae8154]
const norm = (p, q, r) => { const a = q.map((v, i) => v - p[i]), c = r.map((v, i) => v - p[i]), n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], l = Math.hypot(...n) || 1; return n.map((v) => v / l) }
// A thin leaf or blade: seen from both sides; its soft shade is worked out on the side that looks to `out`.
function leaf(b, p, q, r, color, k = [1, 1, 1], out = [0, 1, 0]) { const up = norm(p, q, r).reduce((v, c, i) => v + c * out[i], 0) >= 0; b.both(() => (up ? b.tri(p, q, r, color, ...k) : b.tri(p, r, q, color, k[0], k[2], k[1]))) }
// A ragged, many-sided mass of leaves. at, r: middle and radii. n sides, k rings; tones: dark below, light on top. under: how deep the underside hangs. open: no underside.
function lump(b, [x, y, z], [rx, ry, rz], { n = 6, k = 2, rag = 0.13, tones, s = 1, under = 0.7, open = false, shade = 0.84 }) {
  const ring = (j) => range(n).map((i) => { const e = pi * ((j + 1) / (k + 1) - 0.5), a = ((i + (j % 2) / 2) / n) * tau + s, o = 1 + rag * 2 * (fleck(i + s * 3.1, j + s) - 0.5), Y = Math.sin(e) * (e < 0 ? under : 1); return [x + Math.sin(a) * Math.cos(e) * rx * o, y + Y * ry * (1 + rag * (fleck(i, j + s * 2) - 0.5)), z + Math.cos(a) * Math.cos(e) * rz * o] })
  const rings = range(k).map(ring), top = [x + rx * 0.12 * (fleck(s) - 0.5), y + ry, z], low = [x, y - ry * under, z]
  const paint = (p, q, r, i) => { const h = ((p[1] + q[1] + r[1]) / 3 - y) / ry, up = norm(p, q, r)[1], t = Math.max(0, Math.min(1, 0.45 + 0.35 * h + 0.3 * up + 0.34 * (fleck(i, s) - 0.5))), c = t < 0.5 ? mix(tones[0], tones[1], t * 2) : mix(tones[1], tones[2], t * 2 - 1), v = (o) => shade + (1.06 - shade) * Math.max(0, Math.min(1, 0.5 + (0.5 * (o[1] - y)) / ry)); b.tri(p, q, r, c, v(p), v(q), v(r)) }
  for (const i of range(n)) {
    const m = (i + 1) % n
    if (!open) paint(low, rings[0][m], rings[0][i], i)
    for (const j of range(k - 1)) { const A = rings[j][i], B = rings[j][m], D = rings[j + 1][i], E = rings[j + 1][m]; if (j % 2) { paint(A, B, E, i + j * 9); paint(A, E, D, i + j * 7 + 3) } else { paint(A, B, D, i + j * 9); paint(B, E, D, i + j * 7 + 3) } }
    paint(rings[k - 1][i], rings[k - 1][m], top, i + 40)
  }
}
// A trunk through [x, y, z, radius], bottom to top.
function trunk(b, pts, n, colour, twist = 0) {
  const R = pts.map(([x, y, z, r], j) => range(n).map((i) => { const a = (i / n) * tau + j * twist, o = r * (n > 4 ? 1 + 0.22 * (fleck(i, j) - 0.5) : 1.05); return [x + Math.sin(a) * o, y, z + Math.cos(a) * o] }))
  for (const j of range(pts.length - 1)) for (const i of range(n)) { const m = (i + 1) % n; b.quad(R[j][i], R[j][m], R[j + 1][m], R[j + 1][i], Array.isArray(colour) ? colour[(i * 3 + j) % colour.length] : dim(colour, 0.9 + 0.2 * fleck(i, j + 5)), 0.85, 0.85, 1, 1) }
}
// ------------------------------------------------------------ 1. trees
// trunk: [x, y, z, r] points. limbs: [from, to, r0, r1]. crown: [x, y, z, rx, ry, rz?] lumps; mid: fewer of them. far: [bottom, widest, top, radius].
const tree = (t) => (b) => {
  const { n = 6, k = 2, rag = 0.14, under = 0.7 } = t.leaf || {}
  if (!b.level) {
    const [y0, y, y1, R] = t.far, top = t.trunk.at(-1), r = t.trunk[1][3] * 1.5
    const foot = range(3).map((i) => [Math.sin((i * tau) / 3) * r, -0.6, Math.cos((i * tau) / 3) * r]), cx = (top[0] + (t.at?.[0] || 0)) , cz = top[2] + (t.at?.[1] || 0)
    for (const i of range(3)) b.tri(foot[i], foot[(i + 1) % 3], [top[0], y0 + (y1 - y0) * 0.6, top[2]], t.bark?.length ? t.bark[0] : t.bark, 0.8, 0.8, 0.9)
    const h = y1 - y0, ring = (f, Y, turn) => range(4).map((q) => { const a = ((q + turn) / 4) * tau + 0.3, o = R * f * 1.1 * (1 + 0.2 * (fleck(q, f * 9 + y1) - 0.5)); return [cx + Math.sin(a) * o, Y + h * 0.1 * (fleck(q, y1) - 0.5), cz + Math.cos(a) * o] }), A = ring(t.top ? 0.62 : 0.66, y0 + h * 0.05, 0), B = ring(1, y0 + h * (t.top ? 0.4 : 0.52), 0.5), peak = [cx + R * 0.12, y1 + h * 0.04, cz]
    b.sway(t.sway, () => b.both(() => { for (const i of range(4)) { const n = (i + 1) % 4, m = mix(t.tones[0], t.tones[1], 0.55 + 0.4 * fleck(i, 3)); b.tri(A[i], A[n], B[i], m, 0.86, 0.86, 1); b.tri(A[n], B[n], B[i], mix(m, t.tones[1], 0.5), 0.86, 1, 1); b.tri(B[i], B[n], peak, mix(t.tones[1], t.tones[2], 0.35 + 0.4 * fleck(i, 7))) } }))
    return
  }
  const F = b.fine
  trunk(b, F ? t.trunk : [t.trunk[0], t.trunk[Math.floor(t.trunk.length / 2)], [t.mid[0][0], t.mid[0][1], t.mid[0][2], t.trunk.at(-1)[3] * 0.8]], F ? t.sides || 6 : 4, t.bark, t.twist)
  for (const [p, q, r, e] of F ? t.limbs || [] : (t.limbs || []).slice(0, t.midLimbs || 0)) b.limb(p, q, r, e, t.bark?.length ? t.bark[0] : t.bark, F ? 4 : 3, false)
  b.sway(t.sway, () => {
    ;(F ? t.crown : t.mid).forEach(([x, y, z, rx, ry, rz = rx], i) => lump(b, [x, y, z], [rx, ry, rz], { n: F ? n : 5, k: F ? k : 2, rag, under, tones: t.tones, s: i * 1.7 + (t.s || 0) }))
    if (F && t.sprigs) for (const i of range(t.sprigs)) { // single leaves standing off the crown, so its edge isn't smooth
      const [x, y, z, rx, ry, rz = rx] = t.crown[i % t.crown.length], a = i * 2.4 + (t.s || 0), e = 0.1 + 0.75 * fleck(i, 9), q = (o, d, w = 0) => [x + Math.sin(a + w) * Math.cos(e) * rx * o, y + Math.sin(e) * ry * o + d, z + Math.cos(a + w) * Math.cos(e) * rz * o]
      leaf(b, q(0.86, 0, -0.26), q(0.86, 0, 0.26), q(1.2, t.droop || 0.12), mix(t.tones[1], t.tones[2], fleck(i, 2)), [0.95, 0.95, 1.1], [Math.sin(a), 0.5, Math.cos(a)])
    }
    if (F && t.fruit) for (const i of range(t.fruit[1])) { const [x, y, z, rx, ry, rz = rx] = t.crown[(i * 3) % t.crown.length], a = i * 2.1, e = -0.25 + 0.7 * fleck(i, 4), r = t.fruit[2]; b.at(x + Math.sin(a) * Math.cos(e) * rx * 0.9, y + Math.sin(e) * ry * 0.85, z + Math.cos(a) * Math.cos(e) * rz * 0.9, () => b.lathe([[0, -r], [r, 0], [0, r]], 4, t.fruit[0])) }
  })
}
const ringOf = (n, R, y, r, h, s = 0, wob = 0.16) => range(n).map((i) => { const a = ((i + 0.35 * (fleck(i, s) - 0.5)) / n) * tau + s, o = R * (1 + wob * 2 * (fleck(i, s + 2) - 0.5)); return [Math.sin(a) * o, y + h * 0.5 * (fleck(i, s + 4) - 0.5), Math.cos(a) * o, r * (0.88 + 0.24 * fleck(i, s + 6)), h] })
const move = (l, dx, dz) => l.map((q) => [q[0] + dx, q[1], q[2] + dz, ...q.slice(3)])
const ribs = (n, from, R, y, r, s = 0) => range(n).map((i) => { const a = (i / n) * tau + s; return [from, [from[0] + Math.sin(a) * R, y + 0.3 * (fleck(i, s) - 0.5), from[2] + Math.cos(a) * R], r, r * 0.55] })
const PINE = [0x4c6a36, 0x628640, 0x8caa52], CYP = [0x27472f, 0x35603a, 0x4f7c44], OLIVE = [0x64754c, 0x8a9c6a, 0xb4c08c], OAK = [0x3a522e, 0x527039, 0x76934a], FIG = [0x557034, 0x7a9a3e, 0x9dba54], PLANE = [0x5c7a34, 0x86a644, 0xb0c661], BAY = [0x2f5530, 0x467a3e, 0x6b9c4e]
// The umbrella pine: a bare, slightly leaning trunk, ribs like a parasol's, a flat dark underside and a cloudy top.
const pine = ({ H, start, R, lean = [0.5, 0.2], r = 0.36, s = 0, n = 7 }) => {
  const [lx, lz] = lean, h = (H - start), top = [lx, start + 0.1, lz], y = start + h * 0.5
  return tree({ s, sway: 0.05, bark: 0x9a5c3a, tones: PINE, leaf: { n: 6, k: 2, rag: 0.17, under: 0.32 }, sprigs: 62, droop: 0.06, top: 0.6,
    trunk: [[0, -0.7, 0, r * 1.5], [0, 0.35, 0, r * 1.08], [lx * 0.75, start * 0.5, lz * 0.3, r * 0.86], [...top, r * 0.68]], limbs: ribs(6, [lx, start - h * 0.18, lz], R * 0.62, y - h * 0.05, r * 0.42, s), midLimbs: 0,
    crown: [...move(ringOf(n + 1, R * 0.68, y - h * 0.04, R * 0.38, h * 0.27, s), lx, lz), ...move(ringOf(4, R * 0.37, y + h * 0.16, R * 0.37, h * 0.35, s + 2), lx, lz), [lx, H - h * 0.32, lz, R * 0.32, h * 0.32]],
    mid: [[lx, y + h * 0.12, lz, R * 0.66, h * 0.46], ...move(ringOf(4, R * 0.6, y, R * 0.46, h * 0.36, s), lx, lz)], far: [start + h * 0.12, y - h * 0.08, H - h * 0.05, R] })
}
// The cypress: a dark flame from near the ground. `tips`: a second, lower tip beside the first.
const cypress = ({ H, R, s = 0, start = 0.7, tip }) => (b) => {
  const L = H - start, prof = b.fine ? [[0.3, 0.02], [0.78, 0.1], [0.98, 0.24], [1, 0.4], [0.86, 0.56], [0.64, 0.72], [0.36, 0.87]] : [[0.5, 0.03], [1, 0.27], [0.84, 0.56], [0.4, 0.85]]
  trunk(b, [[0, -0.6, 0, 0.24], [0, start + 0.5, 0, 0.17]], b.level === 2 ? 5 : 3, BARK)
  b.sway(0.06, () => {
    const spire = (x, z, H, R, prof, n) => {
      const L = H - start, P = prof.map(([r, t], j) => range(n).map((i) => { const a = ((i + (j % 2) / 2) / n) * tau + s, o = R * r * (1 + 0.24 * (fleck(i + s, j) - 0.5)); return [x + Math.sin(a) * o, start + t * L + (b.fine ? 0.35 * (fleck(i, j + s) - 0.5) : 0), z + Math.cos(a) * o] })), top = [x + 0.08, H, z], low = [x, start - 0.05, z]
      const paint = (p, q, r, i, j) => { const k = 0.35 * fleck(i * 3 + s, j) + 0.55 * (j / prof.length) + (i % 2 ? 0.2 : 0); b.tri(p, q, r, k < 0.5 ? mix(CYP[0], CYP[1], k * 2) : mix(CYP[1], CYP[2], Math.min(1, k * 2 - 1)), 0.88, 0.88, 1.04) }
      for (const i of range(n)) { const m = (i + 1) % n; b.tri(low, P[0][m], P[0][i], CYP[0], 0.7, 0.8, 0.8); paint(P.at(-1)[i], P.at(-1)[m], top, i, prof.length); for (const j of range(prof.length - 1)) { const A = P[j][i], B = P[j][m], D = P[j + 1][i], E = P[j + 1][m]; if (j % 2) { paint(A, B, E, i, j); paint(A, E, D, i + 5, j) } else { paint(A, B, D, i, j); paint(B, E, D, i + 5, j) } } }
      if (b.fine) for (const i of range(26)) { const a = i * 2.4 + s, t = 0.08 + 0.74 * (i / 26), J = prof.findIndex((q) => q[1] >= t), j = J < 0 ? prof.length - 1 : J, [r0, t0] = prof[Math.max(0, j - 1)], [r1, t1] = prof[j], o = R * (r0 + ((r1 - r0) * (t - t0)) / (t1 - t0 || 1)), q = (f, y, w) => [x + Math.sin(a + w) * o * f, start + t * L + y, z + Math.cos(a + w) * o * f]; leaf(b, q(0.92, 0, -0.3), q(0.92, 0, 0.3), q(1.1, L * 0.11, 0), mix(CYP[1], CYP[2], 0.3 + 0.7 * fleck(i, s)), [0.95, 0.95, 1.15], [Math.sin(a), 0, Math.cos(a)]) }
    }
    if (!b.level) return spire(0, 0, H, R * 1.08, [[1, 0.32]], 5)
    spire(0, 0, H, R, prof, b.fine ? 7 : 5)
    if (tip) spire(tip[0], tip[1], H * tip[2], R * 0.62, b.fine ? prof.filter((_, i) => i % 2) : [prof[1], prof[3]], 5)
  })
}
const olive = ({ s = 0, H = 4.6, R = 1.9, wide = 0 }) => tree({ s, sway: 0.04, bark: GREY, twist: 0.5, tones: OLIVE, leaf: { n: 6, k: 2, rag: 0.2, under: 0.75 }, sprigs: 60, droop: 0.05, midLimbs: 1,
  trunk: [[0, -0.6, 0, 0.5], [0.04, 0.3, 0, 0.36], [0.18, 0.95, 0.08, 0.29], [-0.04, 1.6, 0, 0.26], [0.05, 2.1, 0.05, 0.18]],
  limbs: [[[0.1, 1, 0], [0.95 + wide, 2.6, 0.35], 0.2, 0.09], [[0, 1.5, 0], [-0.95, 2.7, 0.3], 0.16, 0.08], [[0, 1.6, 0], [0.1, 2.9, -0.95], 0.15, 0.08]],
  crown: [[1.05 + wide, 3.1, 0.35, 0.98, 0.72], [-1.05, 3.15, 0.45, 0.95, 0.74], [0.15, 3.05, -1.05, 0.98, 0.76], [0.1, H - 0.86, 0.1, 1.12, 0.86], [0.3, 3, 1.1, 0.78, 0.6], [-0.7, 3.6, -0.6, 0.8, 0.62], [0.95 + wide, 3.7, -0.5, 0.72, 0.56]],
  mid: [[0.75 + wide * 0.8, 3.2, 0.3, 1.3, 0.95], [-0.85, 3.25, 0.3, 1.2, 0.95], [0.1, 3.5, -0.6, 1.4, 1.1]], far: [2.2, 3.1, H + 0.15, R * 1.05], at: [0.05, 0] })
const holm = ({ s = 0, H = 8, R = 3.1, start = 3 }) => { const h = H - start, y = start + h * 0.42; return tree({ s, sway: 0.03, bark: 0x6f5a46, tones: OAK, leaf: { n: 6, k: 2, rag: 0.13, under: 0.8 }, sprigs: 40, droop: 0,
  trunk: [[0, -0.7, 0, 0.62], [0, 0.3, 0, 0.44], [0.12, start * 0.6, 0, 0.36], [0, start + 0.4, 0.1, 0.27]], limbs: ribs(5, [0.08, start * 0.68, 0], R * 0.5, start + h * 0.22, 0.17, s),
  crown: [...ringOf(6, R * 0.6, y, R * 0.45, h * 0.32, s), ...ringOf(3, R * 0.36, y + h * 0.25, R * 0.46, h * 0.31, s + 1), [0, H - h * 0.32, 0, R * 0.48, h * 0.32]],
  mid: [[0, y + h * 0.18, 0, R * 0.74, h * 0.42], ...ringOf(3, R * 0.52, y, R * 0.55, h * 0.38, s)], far: [start * 0.95, y, H + 0.1, R * 1.05] }) }
const plane = tree({ s: 4, sway: 0.05, bark: [0xc9b48c, 0xa8a070, 0xded0a6, 0x97805c], tones: PLANE, leaf: { n: 6, k: 2, rag: 0.16, under: 0.8 }, sprigs: 50, droop: -0.06, sides: 7, trunk: [[0, -0.7, 0, 0.8], [0, 0.4, 0, 0.55], [0.1, 2.6, 0.05, 0.45], [-0.05, 5, 0, 0.32]], limbs: ribs(5, [0.05, 3.7, 0], 2.3, 6, 0.2, 0.4),
  crown: [...ringOf(6, 2.5, 6.7, 1.75, 1.6, 1, 0.24), ...ringOf(4, 1.9, 8.5, 1.65, 1.6, 2.4, 0.24), [0.3, 9.7, 0.1, 1.6, 1.5]], mid: [[0.1, 8.7, 0, 2.7, 2.5], ...ringOf(3, 2, 6.8, 2.3, 1.8, 1)], far: [4.7, 6.8, 11.4, 4.3] })
const low = (tones, fruit, s) => tree({ s, sway: 0.04, bark: 0xa08466, tones, fruit, leaf: { n: 6, k: 2, rag: 0.19, under: 0.7 }, sprigs: 46, droop: -0.1, trunk: [[0, -0.6, 0, 0.38], [0.05, 0.3, 0, 0.26], [0.2, 1.5, 0, 0.2], [0.1, 2.2, 0.1, 0.14]], limbs: [[[0.12, 0.9, 0], [1.05, 2.5, 0.4], 0.15, 0.07], [[0.12, 1.1, 0], [-0.95, 2.6, 0.5], 0.14, 0.07], [[0.15, 1.3, 0], [0, 2.6, -1], 0.13, 0.07]], midLimbs: 1,
  crown: [[1.1, 2.9, 0.4, 1.05, 0.85], [-1, 3, 0.5, 1.05, 0.85], [0.1, 2.95, -1.05, 1.1, 0.85], [0.1, 3.75, 0.05, 1.15, 0.85], [0.1, 2.8, 1.15, 0.85, 0.7]], mid: [[0.7, 3, 0.3, 1.3, 1.05], [-0.7, 3.05, 0.3, 1.3, 1.05], [0.05, 3.5, -0.3, 1.35, 1.05]], far: [2, 2.9, 4.6, 2.15] })
const laurel = tree({ s: 2, sway: 0.04, bark: 0x6f5a46, tones: BAY, leaf: { n: 6, k: 3, rag: 0.2, under: 0.95 }, sprigs: 66, droop: 0.12, trunk: [[0, -0.6, 0, 0.2], [0, 0.4, 0, 0.14], [0, 1.3, 0, 0.1]], crown: [[0, 2.45, 0, 0.84, 1.55], [0.1, 3.75, 0.05, 0.62, 1.35], [-0.3, 2.2, 0.28, 0.62, 1.15], [0.36, 2.9, -0.2, 0.56, 1.05]], mid: [[0, 2.4, 0, 0.92, 1.6], [0.1, 3.8, 0, 0.66, 1.2]], far: [0.75, 2.2, 5.15, 0.95] })
// A pollard: osiers were cut back to the stump every year and shot up again.
const willow = (b) => {
  if (!b.level) { const f = range(3).map((i) => [Math.sin((i * tau) / 3) * 0.36, -0.5, Math.cos((i * tau) / 3) * 0.36]); for (const i of range(3)) b.tri(f[i], f[(i + 1) % 3], [0, 3, 0], GREY, 0.8, 0.8, 1); const g = (R, y, u) => range(4).map((q) => { const a = ((q + u) / 4) * tau; return [Math.sin(a) * R, y + 0.5 * (fleck(q, 4) - 0.5), Math.cos(a) * R] }), A = g(0.6, 1.7, 0), B = g(1.6, 3.35, 0.5); return b.sway(0.08, () => b.both(() => { for (const i of range(4)) { const n = (i + 1) % 4; b.tri(A[i], A[n], B[i], 0xb98a3c, 0.85, 0.85, 1); b.tri(A[n], B[n], B[i], 0xc09a44, 0.85, 1, 1); b.tri(B[i], B[n], [0, 4.1, 0], i % 2 ? 0xc6c662 : 0xb0b456) } })) }
  const F = b.fine
  trunk(b, F ? [[0, -0.6, 0, 0.42], [0.03, 0.3, 0, 0.3], [0, 1.1, 0.04, 0.26], [0, 1.4, 0, 0.38], [0, 1.68, 0, 0.2]] : [[0, -0.5, 0, 0.34], [0, 1.6, 0, 0.3]], F ? 6 : 4, GREY)
  b.sway(0.1, () => { for (const i of range(F ? 58 : 22)) { const a = i * 2.4, t = Math.sqrt((i + 0.5) / (F ? 58 : 22)), o = 1.5 * t, h = 2.5 - 0.95 * t * t + 0.4 * fleck(i, 3), w = F ? 0.075 : 0.2, x = Math.sin(a), z = Math.cos(a), g = [x * 0.24, 1.5, z * 0.24], m = [x * (0.2 + o * 0.62), 1.5 + h * 0.62, z * (0.2 + o * 0.62)], e = [x * (0.2 + o), 1.5 + h, z * (0.2 + o)], c = b.jit([0xd6a548, 0xb0ba56, 0xcdd06a, 0x96a94e][i % 4], 0.08), W = (p, s, f = 1) => [p[0] + z * w * s * f, p[1], p[2] - x * w * s * f]
    if (F) { leaf(b, W(g, -0.6), W(g, 0.6), W(m, 1), dim(0xd09a48, 1), [0.7, 0.7, 1]); leaf(b, W(g, -0.6), W(m, 1), W(m, -1), 0xd09a48, [0.7, 1, 1]) } leaf(b, F ? W(m, -1.5) : W(g, -1), F ? W(m, 1.5) : W(g, 1), e, c, [0.92, 0.92, 1.1]) } })
}
// ------------------------------------------------------------ 2. ground cover: patches with ragged outlines, built for level ground, for a bank of 30% and for one of 70%
const spot = (i, n, R, s = 0) => { const a = i * 2.4 + s, o = Math.sqrt((i + 0.5) / n) * R * (0.86 + 0.28 * fleck(i, s)); return [Math.sin(a) * o, Math.cos(a) * o * 0.8] }
function blades(b, x, y, z, n, h, spread, w, tones, s) { for (const i of range(n)) { const a = (i / n) * tau + s, o = spread * (0.5 + fleck(i, s)), H = h * (0.7 + 0.5 * fleck(i, s + 3)), u = Math.sin(a), v = Math.cos(a), px = x + u * o * 0.25, pz = z + v * o * 0.25; leaf(b, [px - v * w, y - 0.12, pz + u * w], [px + v * w, y - 0.12, pz - u * w], [px + u * o, y + H, pz + v * o], tones[Math.floor(fleck(i, s + 7) * tones.length)], [0.78, 0.78, 1.12], [u, 1.2, v]) } }
const heads = (b, x, y, z, r, c, n = 4) => b.at(x, y, z, () => b.lathe([[r, 0, 0.9], [0, r * 0.7]], n, c), fleck(x, z) * 3, 1, 0.3)
const MASTIC = [0x5a7238, 0x809a4a, 0xaabf64], MYRTLE = [0x47683a, 0x63904a, 0x8fb560], DRY = [0xecd688, 0xdcc470, 0xcbbd6c, 0xf2e2a4], FRESH = [0x92b056, 0xa8be62, 0x7f9d48]
// Leafy, never a boulder: a dark core under big single leaves that point up and out.
function bush(b, Y, L, tones, n, w) {
  for (const [i, [x, z, r, h]] of L.entries()) { const T = tones[i % tones.length], k = b.fine ? 0.72 : 0.84; lump(b, [x, Y(z) + (b.fine ? h * 0.3 : -0.1), z], [r * k, h * (b.fine ? 0.5 : 0.8), r * k], { n: 5, k: 1, rag: 0.3, tones: [T[0], T[1], T[1]], s: i * 2 + 1, under: 1.2, open: !b.fine }) }
  if (!b.fine) n = 24, w *= 1.5
  for (const i of range(n)) { const [x, z, r, h] = L[i % L.length], j = Math.floor(i / L.length), a = j * 2.4 + i, e = Math.asin(Math.min(0.97, 0.05 + (0.95 * (j + 0.5)) / Math.ceil(n / L.length))), T = tones[(i % L.length) % tones.length], q = (o, d, u = 0) => [x + Math.sin(a + d) * Math.cos(e) * r * o, Y(z) + h * 0.28 + (Math.sin(e) * 0.72 * o + u) * h, z + Math.cos(a + d) * Math.cos(e) * r * o], W = w * (1 + 0.8 * Math.sin(e)); leaf(b, q(0.8, -W, -0.12), q(0.8, W, -0.12), q(1.02 + 0.14 * fleck(i, 2), 0, 0.1), mix(T[1], T[2], 0.15 + 0.85 * fleck(i, 6)), [0.9, 0.9, 1.2], [Math.sin(a), 1, Math.cos(a)]) }
}
const COVER = {
  shrub: (b, Y) => bush(b, Y, [[-0.72, 0.1, 0.85, 1.05], [0.6, -0.4, 0.8, 0.85], [0.7, 0.7, 0.55, 0.55]], [MASTIC, MYRTLE], 118, 0.46),
  myrtle: (b, Y) => { const L = [[-0.55, 0.1, 0.7, 1.35], [0.62, -0.15, 0.66, 1.1], [0.05, 0.75, 0.5, 0.75]]; bush(b, Y, L, [MYRTLE], 78, 0.5); if (b.fine) for (const i of range(14)) { const [x, z, r, h] = L[i % 3], a = i * 2.4, e = 0.15 + fleck(i, 2) * 0.9; b.at(x + Math.sin(a) * Math.cos(e) * r, Y(z) + h * 0.4 + Math.sin(e) * h * 0.62, z + Math.cos(a) * Math.cos(e) * r, () => b.lathe([[0.1, 0], [0, 0.09]], 3, 0xfff3da), a, 1, 0.7) } },
  grass: (b, Y) => { const F = b.fine, n = F ? 24 : 9; for (const i of range(n)) { const [x, z] = spot(i, n, 1.55); blades(b, x, Y(z), z, F ? 6 : 4, 0.95 - 0.3 * (i / n), 0.42, F ? 0.06 : 0.15, i % 4 === 3 ? FRESH : DRY, i * 1.3) } },
  flowers: (b, Y) => { const F = b.fine, n = F ? 15 : 6, COL = [0xe2452a, 0xfff1d2, 0xe2452a, 0xb765a4, 0xffc640]; for (const i of range(n)) { const [x, z] = spot(i, n, 1.4, 2); blades(b, x, Y(z), z, F ? 4 : 3, 0.55, 0.34, F ? 0.065 : 0.15, FRESH, i * 1.7) } const m = F ? 21 : 7; for (const i of range(m)) { const [x, z] = spot(i, m, 1.45, 5), c = COL[Math.floor(i / (F ? 4.5 : 1.5)) % 5]; heads(b, x, Y(z) + 0.42 + 0.22 * fleck(i, 8), z, F ? 0.13 : 0.2, c, F ? 4 : 3) } },
  broom: (b, Y) => { const F = b.fine, n = F ? 9 : 4; for (const i of range(n)) { const [x, z] = spot(i, n, 1.1, 1); blades(b, x, Y(z), z, F ? 8 : 4, 1.35, 0.6, F ? 0.05 : 0.13, [0x6f8a3c, 0x5e7a38, 0x86a04a], i) } for (const i of range(F ? 26 : 8)) { const [x, z] = spot(i, F ? 26 : 8, 1.45, 1), r = F ? 0.13 : 0.24; b.at(x, Y(z) + 1.2 - 0.38 * Math.hypot(x, z) + 0.3 * fleck(i, 5), z, () => b.lathe([[r, 0], [0, r * 1.3]], 3, i % 3 ? 0xffc93f : 0xf2b52c), i) } },
  bramble: (b, Y) => { const F = b.fine; for (const [i, [x, z, r, h]] of [[-0.55, 0, 0.95, 0.62], [0.65, 0.25, 0.85, 0.5]].entries()) lump(b, [x, Y(z) + 0.02, z], [r, h, r * 0.85], { n: 6, k: F ? 2 : 1, rag: 0.26, tones: [0x3f4f2a, 0x5f7236, 0x859447], s: i + 5, under: 0.9 }); if (F) for (const i of range(9)) { const a = i * 0.72, R = 1.1 + 0.45 * fleck(i, 3), q = (t, w = 0) => { const x = Math.sin(a) * R * t + Math.cos(a) * w, z = Math.cos(a) * R * t * 0.9 - Math.sin(a) * w; return [x, Y(z) + 0.98 * Math.sin(Math.min(1, t) * 2.75), z] }; leaf(b, q(0.25, -0.05), q(0.25, 0.05), q(0.7), 0x7a4a34); leaf(b, q(0.6, -0.05), q(0.6, 0.05), q(1.05), 0x8a5a3a); for (const t of [0.42, 0.62, 0.82]) for (const s of both) leaf(b, q(t - 0.07), q(t + 0.09), q(t + 0.05, s * 0.26), s > 0 ? 0x7f9444 : 0x66803a) } },
  acanthus: (b, Y) => { const F = b.fine, at = F ? [[-0.7, 0.25, 1], [0.6, -0.3, 0.95], [0.45, 0.85, 0.7]] : [[-0.65, 0.1, 1.05], [0.65, 0.1, 1.05]]; for (const [i, [x, z, k]] of at.entries()) { const m = F ? 8 : 5; for (const j of range(m)) { const a = (j / m) * tau + i, u = Math.sin(a), v = Math.cos(a), L = k * (0.78 + 0.3 * fleck(j, i)), w = 0.27 * k, p = (o, y, s) => [x + u * o - v * s * w, Y(z) + y * k, z + v * o + u * s * w], c = [0x4e8040, 0x5f9146, 0x43733a][j % 3], tip = p(L, 0.3, 0), mid = p(L * 0.55, 0.62, 0), foot = p(0.06, -0.1, 0); leaf(b, foot, p(L * 0.62, 0.52, 1), mid, c, [0.65, 1, 0.85]); leaf(b, foot, mid, p(L * 0.62, 0.52, -1), dim(c, 0.9), [0.65, 0.85, 1]); if (F) { leaf(b, mid, p(L * 0.62, 0.52, 1), tip, c, [0.9, 1.05, 1.1]); leaf(b, mid, tip, p(L * 0.62, 0.52, -1), dim(c, 0.92), [0.9, 1.1, 1.05]) } } b.at(x, Y(z), z, () => { b.lathe(F ? [[0.06, 0.1], [0.14, 0.8 * k], [0, 1.6 * k]] : [[0.12, 0.5], [0, 1.6 * k]], F ? 4 : 3, F ? [0x6f8a3c, 0xd9b0b4] : 0xc9a0a8) }) } },
  osiers: (b, Y) => { const F = b.fine, n = F ? 9 : 4; for (const i of range(n)) { const [x, z] = spot(i, n, 1.35, 4); if (F) b.at(x, Y(z) - 0.1, z, () => b.lathe([[0.14, 0], [0.1, 0.3]], 4, GREY)); blades(b, x, Y(z) + 0.2, z, F ? 8 : 6, 2.1, 0.7, F ? 0.055 : 0.13, [0xe0a548, 0xb4bd58, 0xcdd06a, 0x9cae4c], i * 2.1) } },
}
const cover = (kind, g) => (b) => { if (!b.level) return b.tri([0, -0.5, 0], [0.02, -0.5, 0], [0, -0.5, 0.02], GRASS); b.sway(kind === 'grass' || kind === 'osiers' ? 0.08 : 0.04, () => COVER[kind](b, (z) => -g * z)) }
// For wall tops: 2.5 long, rooted on the cap (z < 0), hanging down the face (z > 0). Origin on the face at the top of the cap.
const cap = (trail) => (b) => {
  if (!b.level) return b.tri([0, -0.3, -0.5], [0.02, -0.3, -0.5], [0, -0.3, -0.52], GRASS)
  const F = b.fine, tones = trail ? [0x3f6b34, 0x5f9040, 0x8db552] : MASTIC, BLOOM = [0xd8518a, 0xffc93f, 0xfff0d2]
  b.sway(0.04, () => {
    for (const [i, [x, z, r, h]] of (trail ? [[-0.6, -0.2, 0.62, 0.34], [0.55, -0.15, 0.66, 0.3]] : [[-0.7, -0.35, 0.55, 0.6], [0.35, -0.3, 0.62, 0.42]]).entries()) lump(b, [x, 0.02, z], [r, h, 0.42], { n: F ? 6 : 5, k: F ? 2 : 1, rag: 0.24, tones, s: i + (trail ? 4 : 1), under: 0.35, open: !F })
    const n = trail ? (F ? 30 : 9) : F ? 16 : 5 // strands lying against the wall, longest in the middle
    for (const i of range(n)) { const x = -1.15 + (2.3 * (i + 0.5)) / n, L = (trail ? 1.25 : 0.6) * (0.45 + 0.65 * fleck(i, 3)) * (1 - 0.3 * Math.abs(x)), w = F ? 0.13 : 0.24, o = 0.12 + 0.1 * fleck(i, 6), c = mix(tones[1], tones[fleck(i) > 0.5 ? 2 : 0], 0.6); leaf(b, [x - w, 0.04, -0.12], [x + w, 0.04, -0.12], [x + 0.06, -L * 0.5, o + 0.12], c, [0.9, 0.9, 1.05]); leaf(b, [x - w * 0.8, -L * 0.28, o - 0.02], [x + w * 0.8, -L * 0.28, o - 0.02], [x + 0.1 * (fleck(i, 8) - 0.5), -L, o - 0.02], dim(c, 0.95), [1, 1, 0.92]) }
    if (F) for (const i of range(trail ? 10 : 7)) { const x = -1.05 + 2.1 * fleck(i, 9), y = trail ? -0.65 * fleck(i, 4) : 0.12 + 0.2 * fleck(i, 4); b.at(x, y, trail ? 0.27 : 0.02, () => b.lathe([[0.075, 0], [0, 0.07]], 4, BLOOM[trail ? (i % 3 ? 0 : 2) : 1]), i, 1, 0.8) }
    if (!trail) for (const [x, z] of [[1, -0.35], [-0.1, -0.5]]) blades(b, x, 0, z, F ? 7 : 3, 0.55, 0.4, F ? 0.05 : 0.11, DRY, x)
  })
}
const crevice = (b) => { // one bush out of a crack: capers grow like this on old walls
  if (!b.level) return b.tri([0, 0, -0.3], [0.02, 0, -0.3], [0, 0.02, -0.3], GRASS)
  const F = b.fine, T = [0x5f8a44, 0x7fa852, 0xa9c66c]
  b.sway(0.05, () => { lump(b, [0, 0.02, 0.05], [0.36, 0.26, 0.24], { n: 5, k: F ? 2 : 1, rag: 0.3, tones: T, s: 2, under: 0.9 }); for (const i of range(F ? 46 : 9)) { const a = i * 2.4, e = fleck(i, 1), o = 0.22 + 0.26 * fleck(i, 2), x = Math.sin(a) * o * 1.35, y = Math.cos(a) * o * 0.9 - 0.12 * e, z = 0.12 + 0.3 * (1 - o * 1.6), L = 0.34 + 0.3 * e, w = F ? 0.1 : 0.2, u = Math.sin(a), v = Math.cos(a) * 0.7 - 0.55; leaf(b, [x - v * w, y + u * w, z], [x + v * w, y - u * w, z], [x + u * L, y + v * L, z + 0.14 - 0.12 * e], mix(T[0], T[2], fleck(i, 6)), [0.9, 0.9, 1.1], [0, 0.3, 1]) } if (F) for (const i of range(5)) b.at(-0.36 + 0.19 * i, -0.02 + 0.3 * (fleck(i, 3) - 0.4), 0.36, () => b.lathe([[0.055, 0], [0, 0.05]], 5, 0xffe4ec), i, 1, 1) })
}
// ------------------------------------------------------------ 3. gardens
const bed = (b, x, w, d, h = 0.2) => { if (!b.level) return b.box(x, -0.4, 0, w, h + 0.4, d, SOIL, 'flrt'); const e = 0.16, y = -0.45, p = (s, t, i, Y) => [x + s * (w / 2 - i), Y, t * (d / 2 - i)]; for (const [a, c] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) b.quad(p(...a, 0, y), p(...c, 0, y), p(...c, e, h), p(...a, e, h), dim(SOIL, 0.9)); b.quad(p(-1, 1, e, h), p(1, 1, e, h), p(1, -1, e, h), p(-1, -1, e, h), SOIL) }
function cabbages(b) {
  const F = b.fine, G = [0x7fa65a, 0x93b56a, 0x6f9a62, 0x8a6a86]
  for (const r of range(3)) { const x = (r - 1) * 1.3; if (!b.level) { b.box(x, -0.4, 0, 0.9, 0.8, 3.3, mix(G[r === 1 ? 3 : 0], SOIL, 0.3), 'flrt'); continue } bed(b, x, 0.95, 3.4)
    for (const i of range(F ? 5 : 4)) { const z = F ? -1.32 + i * 0.66 : -1.2 + i * 0.8, c = G[r === 1 ? 3 : (i + r) % 3], k = 0.9 + 0.3 * fleck(i, r); b.at(x, 0.16, z, () => { if (!F) return b.lathe([[0.34, 0.05, 0.8], [0, 0.42]], 5, c); b.lathe([[0.1, 0, 0.7], [0.22, 0.2], [0.13, 0.38], [0, 0.42]], 5, mix(c, 0xd8e0a0, 0.35)); for (const j of range(6)) { const a = (j / 6) * tau, q = (o, y, w) => [Math.sin(a + w) * o, y, Math.cos(a + w) * o]; leaf(b, q(0.06, 0.02, 0), q(0.36, 0.2, -0.42), q(0.42, 0.3, 0), c, [0.6, 1, 1.05]); leaf(b, q(0.06, 0.02, 0), q(0.42, 0.3, 0), q(0.36, 0.2, 0.42), dim(c, 0.92), [0.6, 1.05, 1]) } }, i + r, k) } }
}
function beans(b) { // black-eyed beans on cane wigwams; the runner and French beans of today came from America
  const F = b.fine; bed(b, 0, 1.5, 3.8)
  if (!b.level) { for (const z of [-1.2, 0, 1.2]) b.at(0, 0.2, z, () => b.lathe([[0.62, 0], [0, 2.2]], 4, 0x7f9a44), pi / 4); return }
  for (const [w, z] of [-1.2, 0, 1.2].entries()) b.at(0, 0.12, z, () => {
    const pole = (j) => { const a = (j / 4) * tau + 0.785; return [Math.sin(a) * 0.62, Math.cos(a) * 0.62] }
    for (const j of range(4)) { const [x, y] = pole(j); if (F) b.limb([x, -0.1, y], [-x * 0.2, 2.45, -y * 0.2], 0.035, 0.028, P.reed, 3, false); else b.tri([x - 0.05, 0, y], [x + 0.05, 0, y], [0, 2.4, 0], P.reed)
      b.sway(0.03, () => { for (const i of range(F ? 9 : 4)) { const t = (i + 0.4) / (F ? 9.6 : 4.4), o = 1 - 1.12 * t, X = x * o, Y = 2.4 * t, Z = y * o, a = i * 2.1 + j, r = (F ? 0.24 : 0.42) * (1.1 - 0.4 * t), q = (u, d) => [X + Math.sin(a + u) * r, Y + d, Z + Math.cos(a + u) * r], c = [0x6f9440, 0x86a84c, 0x5d8238][(i + j) % 3]; leaf(b, [X, Y + 0.12, Z], q(-0.7, 0), q(0.7, 0.02), c); if (F && i < 8) leaf(b, q(-0.7, 0), q(0, -0.2), q(0.7, 0.02), dim(c, 0.92)) } })
      if (F) for (const i of range(2)) { const t = 0.35 + 0.3 * i, o = 1 - 1.12 * t; leaf(b, [x * o * 1.3 - 0.04, 2.4 * t, y * o * 1.3], [x * o * 1.3 + 0.04, 2.4 * t, y * o * 1.3], [x * o * 1.35, 2.4 * t - 0.42, y * o * 1.35], 0xc9cf7c) } }
  }, w * 0.4)
}
const VINE = [0x5d8036, 0x7f9f42, 0xa3bc55]
const bunch = (b, x, y, z, k = 1) => b.at(x, y, z, () => b.lathe([[0, -0.36 * k], [0.13 * k, -0.08 * k], [0, 0.06]], 4, 0x6b3a68))
function fronds(b, n, place, r, s = 0) { for (const i of range(n)) { const [x, y, z] = place(i), a = i * 2.4 + s, q = (u, d, o = r) => [x + Math.sin(a + u) * o, y + d, z + Math.cos(a + u) * o], c = VINE[Math.floor(fleck(i, s) * 3)]; leaf(b, q(pi, 0.06, r * 0.4), q(-0.95, 0), q(0, -0.14, r * 1.15), c, [0.85, 1, 1.05]); leaf(b, q(pi, 0.06, r * 0.4), q(0, -0.14, r * 1.15), q(0.95, 0), dim(c, 0.92), [0.85, 1.05, 1]) } }
function pergola(b) { // 4.4 x 3.2, 2.75 clear below
  const F = b.fine, H = 2.8, X = [-2, 0, 2], y1 = H + 0.14
  if (!b.level) { for (const x of [-2, 2]) for (const z of both) b.tri([x - 0.1, -0.4, z * 1.4], [x + 0.1, -0.4, z * 1.4], [x, H, z * 1.4], P.wood); b.box(0, H, 0, 4.6, 0.55, 3.4, VINE[1], 'fblrtd'); return }
  for (const x of X) for (const z of both) if (F || x) b.box(x, -0.5, z * 1.4, 0.16, H + 0.5, 0.16, P.oak, 'fblr')
  for (const z of both) b.box(0, H, z * 1.4, 4.6, 0.14, 0.14, P.wood, F ? 'fbtdlr' : 'fbd')
  if (F) for (const i of range(7)) b.box(-2.1 + i * 0.7, y1, 0, 0.09, 0.09, 3.4, P.pale, 'lrdfb')
  b.sway(0.03, () => { const L = F ? [[-1.6, 0.9], [-1.5, -0.8], [0, 0.75], [0.1, -0.9], [1.55, 0.85], [1.6, -0.8]] : [[-1.2, 0.1], [1.2, 0]]; L.forEach(([x, z], i) => lump(b, [x, y1 + 0.14, z], [F ? 0.98 : 1.45, 0.34, F ? 0.92 : 1.75], { n: F ? 6 : 6, k: F ? 2 : 1, rag: 0.22, tones: VINE, s: i + 1, under: 0.5 })); fronds(b, F ? 46 : 16, (i) => { const n = F ? 46 : 16, t = (i / n) * 2 * (4.6 + 3.4), u = t < 4.6 ? [t - 2.3, 1.62] : t < 8 ? [2.3, 1.62 - (t - 4.6) * 0.95] : t < 12.6 ? [2.3 - (t - 8), -1.62] : [-2.3, -1.62 + (t - 12.6) * 0.95]; return [u[0], H + 0.12 - 0.4 * fleck(i, 3), u[1]] }, F ? 0.28 : 0.44) })
  if (F) { for (const [x, z] of [[-2, 1.4], [2, -1.4]]) b.limb([x + 0.24, -0.4, z], [x + 0.06, H, z], 0.075, 0.05, GREY, 4, false); for (const [i, x] of [-1.7, -0.9, -0.2, 0.6, 1.3].entries()) bunch(b, x, H - 0.05, i % 2 ? 0.9 : -0.4) }
}
function vines(b) { // a row 5 long on stakes with a rail, as Varro has them; rows join end to end
  const F = b.fine
  if (!b.level) { b.box(0, 0.75, 0, 4.7, 1.1, 0.75, 0x9dbb4c, 'fblrt'); for (const x of [-1.8, 1.8]) for (const s of both) b.tri([x - s * 0.12, -0.4, 0], [x + s * 0.12, -0.4, 0], [x, 0.6, 0], P.wood); return }
  for (const x of F ? [-2.4, -1.2, 0, 1.2, 2.4] : [-2.4, 0, 2.4]) b.limb([x, -0.5, 0], [x, 1.85, 0], 0.05, 0.03, P.oak, F ? 4 : 3, F)
  b.box(0, 1.5, 0, 5, 0.06, 0.06, P.pale, F ? 'fbtd' : 'ft')
  for (const x of F ? [-1.8, -0.6, 0.6, 1.8] : [-1.2, 1.2]) if (F) { b.limb([x, -0.4, 0.05], [x + 0.1, 0.7, 0], 0.075, 0.055, GREY, 4, false); b.limb([x + 0.1, 0.7, 0], [x - 0.12, 1.5, 0], 0.055, 0.04, GREY, 3, false) } else b.limb([x, -0.4, 0], [x, 1.4, 0], 0.07, 0.05, GREY, 3, false)
  b.sway(0.03, () => { for (const i of range(F ? 5 : 3)) lump(b, [F ? -2 + i : -1.65 + i * 1.65, 1.45, 0], [F ? 0.6 : 0.95, 0.38, 0.3], { n: 5, k: F ? 2 : 1, rag: 0.24, tones: VINE, s: i + 2, under: 0.9 }); fronds(b, F ? 78 : 22, (i) => { const n = F ? 78 : 22; return [-2.35 + (4.7 * (i + 0.5)) / n, 0.8 + 1.05 * fleck(i, 4), (i % 2 ? 1 : -1) * (0.16 + 0.12 * fleck(i, 5))] }, F ? 0.24 : 0.4) })
  if (F) for (const i of range(7)) bunch(b, -2.1 + i * 0.7, 1.05 + 0.2 * (i % 2), i % 2 ? 0.3 : -0.3, 0.9)
}
function vineTree(b) { // a vine married to a pollarded elm, with a swag to the next one, 5 m on
  const swag = (t) => [t * 5, 3.5 - 4 * 0.6 * t * (1 - t), 0], F = b.fine, ELM = [0x4f6e34, 0x6f9040, 0x93b054]
  if (!b.level) { trunk(b, [[0, -0.5, 0, 0.26], [0, 3.4, 0, 0.12]], 3, GREY); for (const i of range(5)) { const p = (q) => [Math.sin((q / 5) * tau) * 1.3, 3.7, Math.cos((q / 5) * tau) * 1.3]; b.tri(p(i), p(i + 1), [0, 5, 0], ELM[1]); b.tri(p(i + 1), p(i), [0, 2.8, 0], ELM[0]) } b.both(() => b.tri([0.3, 3.5, 0], [4.7, 3.5, 0], [2.5, 2.6, 0], VINE[1])); return }
  trunk(b, F ? [[0, -0.6, 0, 0.36], [0.02, 0.4, 0, 0.24], [0.08, 1.8, 0, 0.2], [0, 3.9, 0, 0.14]] : [[0, -0.6, 0, 0.3], [0, 3.9, 0, 0.14]], F ? 6 : 4, 0x84694f)
  if (F) for (const i of range(11)) { const p = (j) => { const a = j * 1.05; const o = 0.31 - j * 0.013; return [Math.sin(a) * o, j * 0.34 - 0.1, Math.cos(a) * o] }; b.limb(p(i), p(i + 1), 0.05, 0.045, GREY, 3, false) }
  b.sway(0.04, () => {
    const L = F ? [[0.7, 3.7, 0.3, 0.8, 0.62], [-0.65, 3.65, 0.35, 0.8, 0.62], [0.05, 3.7, -0.7, 0.8, 0.62], [0, 4.45, 0, 0.8, 0.62]] : [[0, 3.95, 0, 1.3, 1.1]]
    L.forEach(([x, y, z, r, h], i) => lump(b, [x, y, z], [r, h, r], { n: 6, k: 2, rag: 0.18, tones: ELM, s: i }))
    for (const i of range(F ? 6 : 3)) { const n = F ? 6 : 3; b.limb(swag(i / n), swag((i + 1) / n), 0.05, 0.05, GREY, 3, false) }
    fronds(b, F ? 44 : 14, (i) => { const n = F ? 44 : 14, p = swag((i + 0.5) / n); return [p[0], p[1] - 0.1 + 0.24 * (fleck(i, 2) - 0.5), (i % 2 ? 1 : -1) * 0.12] }, F ? 0.27 : 0.42)
    fronds(b, F ? 16 : 4, (i) => [Math.sin(i * 1.9) * 0.34, 0.9 + i * (F ? 0.14 : 0.55), Math.cos(i * 1.9) * 0.34], 0.26, 3)
  })
  if (F) for (const i of range(5)) { const p = swag(0.16 + i * 0.17); bunch(b, p[0], p[1] - 0.12, i % 2 ? 0.12 : -0.12) }
}
function orchard(b) { // three small fruit trees in a corner 7 x 6: apple, pear and quince
  const F = b.fine, at = [[-2, 1.2, 1, 0xd9452c], [1.9, 1.5, 0.9, 0xe6c04a], [0.3, -1.7, 1.12, 0xf0b63c]]
  for (const [i, [x, z, k, fruit]] of at.entries()) b.at(x, 0, z, () => {
    if (!b.level) { for (const j of range(4)) { const p = (q) => [Math.sin((q * pi) / 2) * 1.3, 2.4, Math.cos((q * pi) / 2) * 1.3]; b.tri(p(j), p(j + 1), [0, 3.4, 0], FIG[1]); b.tri(p(j + 1), p(j), j % 2 ? [0, 1.5, 0] : [0, -0.4, 0], j % 2 ? FIG[0] : GREY) } return }
    trunk(b, F ? [[0, -0.6, 0, 0.26], [0.04, 0.3, 0, 0.17], [0.12, 1.5, 0, 0.12]] : [[0, -0.6, 0, 0.22], [0, 2.3, 0, 0.1]], F ? 5 : 3, GREY)
    if (F) for (const j of range(3)) b.limb([0.1, 1.2, 0], [Math.sin(j * 2.1) * 0.6, 2.1, Math.cos(j * 2.1) * 0.6], 0.08, 0.04, GREY, 3, false)
    b.sway(0.04, () => { const L = F ? [[0.5, 2.2, 0.25, 0.75, 0.62], [-0.5, 2.25, 0.3, 0.72, 0.6], [0.05, 2.3, -0.5, 0.75, 0.62], [0, 2.85, 0, 0.72, 0.6]] : [[0, 2.45, 0, 1.15, 0.98]]; L.forEach(([x, y, z, r, h], j) => lump(b, [x, y, z], [r, h, r], { n: F ? 5 : 6, k: 2, rag: 0.18, tones: i === 1 ? PLANE : FIG, s: j + i * 5 })) })
    if (F) for (const j of range(8)) { const a = j * 2.4, e = -0.3 + 0.9 * fleck(j, i); b.at(Math.sin(a) * 0.98 * Math.cos(e), 2.3 + Math.sin(e) * 0.62, Math.cos(a) * 0.98 * Math.cos(e), () => b.lathe([[0, -0.1], [0.11, 0], [0, 0.1]], 3, fruit)) }
  }, i * 1.1, k)
  if (F) for (const i of range(8)) { const [x, z] = spot(i, 8, 2.6, 1); blades(b, x, 0, z, 4, 0.5, 0.3, 0.06, i % 2 ? FRESH : DRY, i) }
}
function hives(b) { // on a stone bench, facing the sun: two of woven withies daubed with clay, one long one of fennel stalks
  const F = b.fine
  if (!b.level) { b.box(0, -0.4, 0, 3, 0.9, 0.9, TUFA[2], 'fblrt'); for (const x of [-1, 0]) b.at(x, 0.5, 0, () => b.lathe([[0.4, 0], [0, 0.95]], 4, 0xd8a85c)); b.box(0.95, 0.5, 0, 0.85, 0.5, 0.8, 0xd9bd6c, 'ft'); return }
  for (const x of [-1.15, 1.15]) b.box(x, -0.5, 0, 0.4, 0.86, 0.8, TUFA[1], 'fblr'); b.box(0, 0.36, 0, 3.1, 0.15, 0.96, TUFA[2], 'fblrtd')
  for (const [i, x] of [-1.05, -0.1].entries()) b.at(x, 0.51, 0, () => { b.lathe(F ? [[0.38, 0, 0.8], [0.43, 0.18], [0.39, 0.2, 0.8], [0.42, 0.4], [0.36, 0.42, 0.8], [0.35, 0.62], [0.27, 0.64, 0.8], [0.18, 0.82], [0, 0.92]] : [[0.4, 0], [0.4, 0.45], [0, 0.92]], F ? 9 : 5, F ? [0xd8a85c, 0xb8863f, 0xe0b468, 0xb8863f, 0xd8a85c, 0xb8863f, 0xe0b468, 0xc99a50] : 0xd4a558); b.box(0, 0.04, 0.42, 0.18, 0.1, 0.03, 0x3a2418, 'f') }, i)
  b.box(0.98, 0.51, 0, 0.92, 0.5, 0.86, 0xd9bd6c, 'fblrt'); if (F) { for (const i of range(5)) { b.box(0.98, 0.52 + i * 0.1, 0.44, 0.94, 0.03, 0.02, 0xa88a40, 'ft'); b.box(0.98, 0.52 + i * 0.1, -0.44, 0.94, 0.03, 0.02, 0xa88a40, 'bt') } b.box(0.98, 0.55, 0.455, 0.2, 0.09, 0.02, 0x3a2418, 'f'); for (const i of range(3)) b.box(0.7 + i * 0.28, 1.01, 0, 0.25, 0.05, 1, b.jit(0xc55230, 0.08), 'fblrt') }
  if (F) { for (const [x, z] of [[-1.7, 0.6], [1.75, 0.5], [0.4, 0.85]]) blades(b, x, 0, z, 8, 0.5, 0.35, 0.05, [0xb4a4dc, 0xa8b878, 0xc6b0e4], x); for (const i of range(7)) b.at(-1.2 + 1.5 * fleck(i, 2), 0.9 + 0.8 * fleck(i, 3), 0.7 + 0.5 * fleck(i, 4), () => b.lathe([[0.03, 0], [0, 0.06]], 3, 0xf0b030)) }
}
function priapus(b) { // the garden's guardian: a fig-wood post with a bearded red face, wrapped in a cloak, reeds on his head to scare the birds
  const F = b.fine, WOODY = 0x9a6a42, RED = 0xc2432c, CLOAK = 0xd6a13a
  if (!b.level) { b.at(0, -0.4, 0, () => b.lathe([[0.36, 0], [0.24, 2]], 4, CLOAK)); b.at(0, 1.6, 0, () => b.lathe([[0.24, 0], [0, 0.95]], 4, RED)); return }
  b.lathe([[0.26, -0.5], [0.22, 0.7]], F ? 7 : 4, WOODY)
  b.lathe(F ? [[0.4, 0.42, 0.75], [0.33, 0.95], [0.38, 1.35], [0.2, 1.58], [0.12, 1.62]] : [[0.4, 0.42], [0.37, 1.35], [0.12, 1.62]], F ? 9 : 5, F ? [CLOAK, dim(CLOAK, 0.93), CLOAK, dim(CLOAK, 0.9)] : CLOAK)
  if (F) for (const i of range(5)) { const a = -0.8 + i * 0.4; b.quad([Math.sin(a) * 0.41, 0.46, Math.cos(a) * 0.41], [Math.sin(a + 0.12) * 0.41, 0.46, Math.cos(a + 0.12) * 0.41], [Math.sin(a * 0.5 + 0.03) * 0.37, 1.35, Math.cos(a * 0.5) * 0.4], [Math.sin(a * 0.5) * 0.37, 1.35, Math.cos(a * 0.5) * 0.4], dim(CLOAK, 0.72)) }
  b.at(0, 1.6, 0, () => { b.lathe([[0.13, 0], [0.24, 0.16], [0.24, 0.4], [0.12, 0.54], [0, 0.56]], F ? 7 : 5, RED); if (!F) return
    b.at(0, 0.12, 0.17, () => b.relief([[0.17, 0.16], [-0.17, 0.16], [-0.15, -0.12], [0, -0.32], [0.15, -0.12]], 0.13, 0x4a2c1c)); b.box(0, 0.24, 0.27, 0.07, 0.13, 0.08, RED, 'flrtd'); for (const s of both) { b.box(s * 0.095, 0.34, 0.225, 0.07, 0.05, 0.03, 0xfff0d0, 'f'); b.box(s * 0.095, 0.35, 0.235, 0.035, 0.04, 0.03, 0x2a1a14, 'f'); b.box(s * 0.095, 0.41, 0.22, 0.12, 0.035, 0.05, 0x4a2c1c, 'fd') } })
  b.sway(0.06, () => blades(b, 0, 2.15, 0, F ? 11 : 6, 0.75, 0.42, F ? 0.035 : 0.08, [P.reed, 0xc9b56a, 0x8f9a4c], 1))
  if (F) { b.limb([0.3, 1.25, 0.12], [0.62, 1.02, 0.42], 0.08, 0.06, WOODY, 5); b.limb([0.62, 0.86, 0.42], [0.62, 1.24, 0.42], 0.03, 0.03, P.oak, 4); const k = range(6).map((i) => [0.62 + 0.24 * Math.sin(i * 0.5), 1.46 + 0.22 * -Math.cos(i * 0.5) + 0.0, 0.42]); for (const i of range(5)) b.both(() => b.quad(k[i], k[i + 1], [k[i + 1][0] * 0.94 + 0.037, k[i + 1][1] + 0.05, 0.42], [k[i][0] * 0.94 + 0.037, k[i][1] + 0.05, 0.42], P.iron)); for (const [x, z] of [[-0.5, 0.35], [0.5, -0.3]]) blades(b, x, 0, z, 5, 0.45, 0.25, 0.05, FRESH, x) }
}
function well(b) { // a round stone kerb worn by the rope, a frame, a pulley and a bucket
  const F = b.fine
  if (!b.level) { b.at(0, -0.4, 0, () => b.lathe([[0.75, 0], [0.72, 1.25]], 6, TUFA[2])); b.box(0, 0.8, 0, 1, 0.05, 1, 0x3a2c22, 't'); for (const s of both) b.tri([s * 0.95 - 0.1, -0.3, 0], [s * 0.95 + 0.1, -0.3, 0], [s * 0.8, 2.4, 0], P.oak); b.box(0, 2.3, 0, 2, 0.16, 0.16, P.wood, 'fbt'); return }
  b.lathe([[1.5, -0.3], [1.5, 0.06], [0.72, 0.09]], F ? 10 : 6, [DIRT, 0xdcc497])
  b.lathe([[0.82, 0.06], [0.76, 0.16], [0.72, 0.74], [0.84, 0.82], [0.84, 0.95], [0.54, 0.95], [0.52, 0.3]], F ? 12 : 6, [TUFA[2], 0xdcc497, TUFA[2], 0xd8c096, 0xe2cca4, 0x6a5038]); b.at(0, 0.36, 0, () => b.lathe([[0.53, 0], [0, 0.001]], F ? 10 : 6, 0x23545c))
  for (const s of both) b.limb([s * 1.05, -0.4, 0], [s * 0.86, 2.5, 0], 0.09, 0.07, P.oak, F ? 5 : 3, false); b.box(0, 2.38, 0, 2.15, 0.15, 0.15, P.wood, 'fblrtd')
  if (F) { b.at(0, 2.2, 0, () => b.lathe([[0, -0.06], [0.2, -0.06], [0.15, 0], [0.2, 0.06], [0, 0.06]], 8, P.pale), 0, 1, 0, pi / 2); b.box(-0.17, 1.35, 0, 0.03, 0.88, 0.03, P.rope, 'fblr'); b.box(0.17, 0.4, 0, 0.03, 1.85, 0.03, P.rope, 'fblr'); b.at(-0.17, 1.02, 0, () => { b.lathe([[0, 0], [0.13, 0], [0.18, 0.3], [0.14, 0.3], [0.1, 0.08]], 7, [P.oak, P.pale, P.iron, P.oak]) }); b.at(0.95, 0.08, 0.72, () => b.lathe([[0, 0], [0.1, 0], [0.21, 0.24], [0.1, 0.45], [0.13, 0.52]], 7, P.clay)); for (const [x, z] of [[-1.25, 0.8], [1.3, -0.7], [-1, -1.05]]) blades(b, x, 0.02, z, 6, 0.42, 0.28, 0.05, FRESH, x) }
}
function cistern(b) { // an open tank of plastered stone for watering, half covered with planks
  const F = b.fine, W = 2.8, D = 2, H = 0.85, t = 0.32
  if (!b.level) { b.box(0, -0.5, 0, W, H + 0.5, D, TUFA[2], 'fblr'); b.box(0, H - 0.12, 0, W - 0.1, 0.02, D - 0.1, 0x3f8794, 't'); return }
  for (const [x, z, w, d] of [[0, D / 2 - t / 2, W, t], [0, -D / 2 + t / 2, W, t], [-W / 2 + t / 2, 0, t, D - 2 * t], [W / 2 - t / 2, 0, t, D - 2 * t]]) { b.box(x, -0.5, z, w, H + 0.4, d, TUFA[2], w > 1 ? 'fblr' : 'lr'); b.box(x, H - 0.1, z, w + 0.08, 0.13, d + (w > 1 ? 0.08 : -0.08), 0xe2cca4, w > 1 ? 'fblrt' : 'lrt') }
  b.box(0, H - 0.3, 0, W - 2 * t, 0.02, D - 2 * t, 0x3f8794, 't'); for (const i of range(F ? 5 : 1)) b.box(F ? -1.08 + i * 0.25 : -0.6, H + 0.04, 0, F ? 0.23 : 1.2, 0.06, D - 0.1 - 0.16 * fleck(i, 2), b.jit(P.pale, 0.09), 'fblrt')
  if (F) { for (const [i, x] of [-0.85, 0.05, 0.9].entries()) for (const j of range(2)) b.box(x + j * 0.2, -0.1 + j * 0.36, D / 2 + 0.005, 0.74, 0.3, 0.03, b.jit(TUFA[(i + j) % 4], 0.05), 'flrt'); b.at(1.05, 0, D / 2 + 0.45, () => { b.lathe([[0.16, 0], [0.24, 0.32], [0.2, 0.32], [0.14, 0.1], [0, 0.1]], 8, [P.pale, P.iron, P.oak, 0x3f8794]); }); b.limb([-0.35, 0, D / 2 + 0.32], [-0.2, 1.7, D / 2 + 0.03], 0.03, 0.03, P.pale, 4); b.at(-0.18, 1.66, D / 2 + 0.04, () => b.lathe([[0, -0.05], [0.13, 0.02], [0.15, 0.14]], 6, P.clay)); for (const x of [-1.5, 1.6]) blades(b, x, 0, 0.7, 7, 0.55, 0.3, 0.05, FRESH, x) }
}
function fence(b) { // reeds tied to two rails, 3 long, 1.35 high; pieces join end to end
  const F = b.fine
  if (!b.level) return b.box(0, -0.3, 0, 3, 1.5, 0.08, 0xc9ae68, 'fbt')
  for (const x of [-1.42, 0, 1.42]) b.limb([x, -0.5, -0.07], [x, 1.42, -0.07], 0.06, 0.04, P.oak, F ? 4 : 3, F)
  for (const y of [0.35, 1.02]) b.box(0, y, 0.045, 3, 0.05, 0.045, P.wood, 'ftd')
  const n = F ? 34 : 15; for (const i of range(n)) { const x = -1.5 + (3 * (i + 0.5)) / n, w = (3 / n) * 0.47, h = 1.22 + 0.2 * fleck(i, 3), c = b.jit([0xcdb26c, 0xb79f5a, 0xd9c17f, 0xa9924e][Math.floor(fleck(i) * 4)], 0.05), l = 0.05 * (fleck(i, 5) - 0.5); b.both(() => { b.quad([x - w, -0.25, 0], [x + w, -0.25, 0], [x + w + l, h - 0.06, 0], [x - w + l, h - 0.06, 0], c, 0.75, 0.75, 1.03, 1.03); if (F) b.tri([x - w + l, h - 0.06, 0], [x + w + l, h - 0.06, 0], [x + l, h + 0.1, 0], dim(c, 0.95)) }) }
}
// A dry wall of field stones, 4 long. gap: tumbled down in the middle, wide enough to step through.
const rubble = (gap) => (b) => {
  const top = (x) => (gap ? Math.max(0, Math.min(1, (Math.abs(x) - 0.75) / 0.75)) * 0.95 : 0.95)
  if (!b.level) { if (!gap) return b.box(0, -0.95, 0, 4, 1.85, 0.55, TUFA[0], 'fblrt'); for (const s of both) b.box(s * 1.5, -0.95, 0, 1, 1.7, 0.55, TUFA[0], 'fblrt'); return }
  const F = b.fine, R = F ? 4 : 2, h = 0.95 / R
  for (const r of range(R)) { let x = -2; for (let i = 0; x < 1.99; i++) { let w = (F ? 0.36 : 0.95) * (0.8 + 0.5 * fleck(i, r + 3)); if (2 - x - w < 0.24) w = 2 - x; const m = x + w / 2, y = r * h; if (y + h * 0.6 < top(m) + 0.02) { const d = 0.6 - 0.05 * r, o = 0.05 * (fleck(i, r) - 0.5), up = y + h * 1.6 > top(m) || r === R - 1, H = h + (r ? 0 : 0.95) - 0.015, Y = r ? y : -0.95, z = d / 2 + o, e = F ? 0.018 : 0.01, c = b.jit([TUFA[0], TUFA[2], 0x9f9178, TUFA[1], 0xcdb184][Math.floor(fleck(i, r + 9) * 5)], 0.06); for (const s of both) b.quad([s * (x + e - m) + m, Y, s * z], [s * (x + w - e - m) + m, Y, s * z], [s * (x + w - e * 2.6 * fleck(i, r + 2) - e - m) + m, Y + H, s * (z - 0.05)], [s * (x + e * 2.6 * fleck(i, r + 4) + e - m) + m, Y + H, s * (z - 0.05)], c, 0.8, 0.8, 1, 1); if (up) b.box(m, Y + H - 0.06, 0, w - e, 0.06 + 0.07 * fleck(i, 7), d - 0.04, mix(c, 0xd8c8a0, 0.3), 'fblrt') } x += w } }
  b.box(gap ? -1.5 : 0, -0.95, 0, gap ? 1 : 3.94, gap ? 1.65 : 1.83, 0.42, 0x5f4a34, F ? 'fblr' : 'lr'); if (gap) b.box(1.5, -0.95, 0, 1, 1.65, 0.42, 0x5f4a34, F ? 'fblr' : 'lr')
  if (gap) for (const i of range(F ? 9 : 4)) { const x = (fleck(i, 1) - 0.5) * 2, z = (i % 2 ? 1 : -1) * (0.42 + 0.6 * fleck(i, 2)), r = 0.13 + 0.12 * fleck(i, 3); b.at(x, r * 0.3, z, () => b.lathe([[1, -0.5], [0.85, 0.5], [0, 0.75]], 5, b.jit(TUFA[i % 4], 0.07)), i, [r * 1.3, r, r]) }
  if (F) for (const [i, [x, z]] of [[-1.7, 0.4], [1.75, 0.42], [-1.4, -0.42], [1.2, -0.45]].entries()) blades(b, x, 0, z, 5, 0.5, 0.25, 0.05, i % 2 ? DRY : FRESH, i)
}
// ------------------------------------------------------------ 4. rock: tufa in beds, with turf on the ledges. Every rock goes 2.2 below its nominal ground, so it can stand on a bank.
// profile: [radius, height] from bottom to top; each side keeps its own distance out, so faces stand upright as tufa breaks.
function crag(b, x, z, [rx, rz], profile, n, s, { turf = true, lean = 0 } = {}) {
  const out = range(n).map((i) => 0.8 + 0.38 * fleck(i, s)), P = profile.map(([r, y], j) => range(n).map((i) => { const a = ((i + 0.3 * (fleck(i, s + 3) - 0.5)) / n) * tau + s, o = r * out[i] * (1 + 0.1 * (fleck(i, j + s) - 0.5)); return [x + Math.sin(a) * rx * o + lean * Math.max(0, y), y + (j && y > 0 ? 0.16 * (fleck(i + 2, j + s) - 0.5) : 0), z + Math.cos(a) * rz * o] }))
  const paint = (p, q, r, i, j) => { const up = norm(p, q, r)[1], c = up > 0.62 && turf ? [0x8fa45c, 0xa9ad62, 0x94aa62, 0xb9b078][Math.floor(4 * fleck(i, j + s))] : up > 0.45 ? 0xd0aa78 : TUFA[Math.floor(4 * fleck(j, s + 1))]; b.tri(p, q, r, dim(c, 0.92 + 0.16 * fleck(i, j * 3 + s)), 1, 1, 1) }
  for (const j of range(P.length - 1)) for (const i of range(n)) { const m = (i + 1) % n, A = P[j][i], B = P[j][m], D = P[j + 1][i], E = P[j + 1][m]; if ((i + j) % 2) { paint(A, B, E, i, j); paint(A, E, D, i, j) } else { paint(A, B, D, i, j); paint(B, E, D, i, j) } }
  const T = P.at(-1), c = [0, 1, 2].map((k) => T.reduce((v, p) => v + p[k], 0) / n + (k === 1 ? 0.08 : 0)); for (const i of range(n)) paint(T[i], T[(i + 1) % n], c, i, 50)
}
const ROCKS = { // [x, z, [rx, rz], profile, sides, seed, lean?]
  rockLow: [[-0.6, 0, [1.9, 1.25], [[1.12, -2.2], [1.02, 0.1], [0.98, 0.62], [0.78, 0.66], [0.72, 1.15]], 9, 1], [1.5, 0.35, [1.05, 0.95], [[1.15, -2.2], [1, 0.15], [0.92, 0.55]], 7, 4], [-2.35, 0.75, [0.55, 0.5], [[1.1, -1.6], [0.9, 0.3]], 6, 6]],
  rockTall: [[0, 0, [1.35, 1.15], [[1.2, -2.2], [1.05, 0.2], [1, 1.25], [0.78, 1.3], [0.74, 2.3], [0.5, 2.36], [0.44, 3.05]], 8, 2, 0.12], [1.35, 0.55, [0.85, 0.75], [[1.15, -2.2], [1, 0.1], [0.86, 0.95]], 6, 7], [-1.15, 0.8, [0.6, 0.55], [[1.1, -1.8], [0.9, 0.42]], 6, 9]],
  rockLedge: [[-0.5, -0.35, [2.3, 0.95], [[1.08, -2.2], [1.02, 0.1], [1, 0.75], [0.84, 0.8], [0.8, 1.5], [0.6, 1.54], [0.55, 1.95]], 10, 3], [1.6, 0.2, [1.1, 0.8], [[1.1, -2.2], [1, 0.1], [0.95, 0.85], [0.7, 0.9], [0.62, 1.2]], 7, 5]],
  boulders: [[-0.85, 0.1, [0.85, 0.75], [[0.95, -1.6], [1.05, 0.25], [0.8, 0.85]], 7, 8], [0.75, -0.25, [0.68, 0.62], [[0.95, -1.5], [1.05, 0.2], [0.78, 0.66]], 6, 11], [0.45, 0.95, [0.46, 0.42], [[0.95, -1.3], [1.05, 0.12], [0.75, 0.38]], 6, 13], [-0.1, -1.05, [0.42, 0.4], [[0.95, -1.3], [1, 0.1], [0.72, 0.33]], 5, 15], [1.55, 0.55, [0.3, 0.27], [[1, -1.2], [0.8, 0.2]], 5, 17]],
}
const rock = (k) => (b) => {
  if (!b.level) { const L = ROCKS[k].slice(0, 2), m = 4; for (const [x, z, [rx, rz], p, , s] of L) { const top = p.at(-1), g = (r, y) => range(m).map((i) => [x + Math.sin((i / m) * tau + s) * rx * r, y, z + Math.cos((i / m) * tau + s) * rz * r]), A = g(1.12, -1.6), B = g(top[0] * 1.15 + 0.1, top[1]); for (const i of range(m)) { b.quad(A[i], A[(i + 1) % m], B[(i + 1) % m], B[i], TUFA[i % 4]) } b.quad(B[0], B[1], B[2], B[3], 0xa9ab66) } return }
  const F = b.fine; for (const [x, z, r, p, n, s, lean] of F ? ROCKS[k] : ROCKS[k].slice(0, k === 'boulders' ? 3 : 2)) crag(b, x, z, r, F ? p : [p[0], ...p.slice(1).filter((_, i, l) => i === l.length - 1 || (i % 2 && i < l.length - 1))], F ? n : Math.max(5, n - 2), s, { lean, turf: k !== 'boulders' || F })
  if (F) { const [x, z, [rx, rz], p] = ROCKS[k][0]; for (const i of range(6)) { const e = i % 2 ? 1 : -1; blades(b, x + e * rx * (1.16 - 0.05 * i), 0, z - rz * (0.3 + 0.16 * i), 6, 0.6, 0.32, 0.055, i % 2 ? DRY : FRESH, i) } if (k !== 'boulders') b.sway(0.04, () => { blades(b, x - rx * 0.3, p.at(-1)[1] + 0.05, z, 7, 0.5, 0.35, 0.055, DRY, 2); lump(b, [x + rx * 0.35, p.at(-1)[1] + 0.1, z + rz * 0.1], [0.45, 0.42, 0.4], { n: 5, k: 2, rag: 0.24, tones: MASTIC, s: 2 }) }) }
}
// The mouth of a cave: stands against a wall or in a bank; its flat top runs 5 back into the hill.
function cave(b) {
  const F = b.fine, n = b.level === 2 ? 11 : b.level ? 7 : 4, arch = (i) => { const t = i / n, a = pi * t; return [-Math.cos(a) * 1.35, i === 0 || i === n ? -0.6 : 0.5 + Math.sin(a) * 1.85 * (0.93 + 0.14 * fleck(i, 4)), 0.55] }, rim = (i) => { const t = i / n, a = pi * t; return [-Math.cos(a) * (3 + 0.35 * (fleck(i, 1) - 0.5)), i === 0 || i === n ? -1.6 : 0.5 + Math.sin(a) ** 0.6 * 2.9 + 0.5 * (fleck(i, 2) - 0.5), -0.5 + 0.4 * (fleck(i, 3) - 0.5)] }, half = (i) => { const p = arch(i), q = rim(i); return [p[0] * 0.5 + q[0] * 0.5, p[1] * 0.5 + q[1] * 0.5, 0.75 + 0.7 * (fleck(i, 6) - 0.5)] }
  const back = (p, z, k = 1) => [p[0] * k, p[1], z], DARK = 0x3a2a20
  for (const i of range(n)) {
    const A = arch(i), B = arch(i + 1), H = half(i), J = half(i + 1), Q = rim(i), R = rim(i + 1), c = TUFA[Math.floor(4 * fleck(i, 8))]
    if (b.level) { b.quad(A, H, J, B, dim(c, 0.95)); b.tri(H, Q, R, c); b.tri(H, R, J, dim(c, 1.06)) } else b.quad(A, Q, R, B, c)
    if (b.level) { const D = [A[0] * 0.8, Math.min(A[1], 2.05), -1.2], E = [B[0] * 0.8, Math.min(B[1], 2.05), -1.2]; b.quad(A, B, E, D, dim(c, 0.5), 0.9, 0.9, 0.35, 0.35); b.tri([0, -0.4, -1.2], E, D, DARK, 0.5, 0.5, 0.5) } else if (i && i < n - 1) b.tri(arch(0), arch(i + 1), arch(i), DARK); else if (i) b.tri(arch(0), arch(n), arch(i), DARK)
    b.quad(Q, back(Q, -5), back(R, -5), R, i === 0 || i === n - 1 ? dim(c, 0.95) : [GRASS, 0xa9ad62, 0x8fa45c][i % 3])
  }
  if (!b.level) return
  b.quad([-1.4, 0.03, 0.95], [1.4, 0.03, 0.95], [1.1, 0.75, -1.2], [-1.1, 0.75, -1.2], 0xb58c5e, 1, 1, 0.4, 0.4)
  if (F) { for (const [i, [x, z, r]] of [[-1.75, 1.3, 0.42], [1.9, 1.35, 0.5], [2.6, 0.9, 0.36], [-2.6, 1, 0.3], [1.15, 1.6, 0.2]].entries()) b.at(x, 0, z, () => b.lathe([[1, -0.8], [1.05, 0.2], [0.7, 0.75], [0, 0.85]], 6, b.jit(TUFA[i % 4], 0.06)), i * 1.3, [r * 1.2, r, r]); for (const i of range(9)) { const q = rim(1 + i * 1.1 > n - 1 ? 5 : Math.round(1 + i)); blades(b, q[0], q[1], q[2] - 0.1, 6, 0.5, 0.36, 0.06, i % 3 ? FRESH : DRY, i) } b.sway(0.05, () => { for (const i of range(16)) { const j = 2 + (i % 7), p = rim(j), x = p[0] * 0.92 + 0.5 * (fleck(i, 1) - 0.5), y = p[1] - 0.05, z = 0.05 + 0.3 * fleck(i, 6), l = 0.5 + 0.7 * fleck(i, 2); leaf(b, [x - 0.13, y, z - 0.3], [x + 0.13, y, z - 0.3], [x + 0.05, y - l, z + 0.75], [0x5f7236, 0x7f9444, 0x4f6632][i % 3]) } lump(b, [-2.1, 2.55, -0.9], [0.8, 0.8, 0.7], { n: 6, k: 2, rag: 0.22, tones: MASTIC, s: 4 }) }) }
}
// An old quarry: three upright faces cut in steps, with a block half freed and two left lying. 7 wide; the top runs 5 back.
function quarry(b) {
  const F = b.fine, W = 3.5, H = 2.6, B = -2.2
  const cut = (u0, u1, z, y0, y1, c) => b.quad([u0, y0, z], [u1, y0, z], [u1, y1, z], [u0, y1, z], c, 0.88, 0.88, 1, 1)
  if (!b.level) { cut(-2.4, 2.4, B, -0.2, H, TUFA[2]); for (const s of both) { b.box(s * 2.95, -1.6, -1.1, 1.1, 1.6 + H * 0.75, 2.4, TUFA[s > 0 ? 0 : 1], 'flrt') } b.quad([-W, H, B], [W, H, B], [W, H, B - 3], [-W, H, B - 3], 0xa0ab62); return }
  const rows = F ? 4 : 2, h = H / rows
  for (const r of range(rows)) { let x = -2.45; for (let i = 0; x < 2.44; i++) { let w = (F ? 1.15 : 2.4) * (0.8 + 0.5 * fleck(i, r)); if (2.45 - x - w < 0.6) w = 2.45 - x; const z = B + (F ? 0.16 : 0) * Math.floor(3 * fleck(i, r + 5)) , c = b.jit(TUFA[Math.floor(4 * fleck(i, r + 2))], 0.04); b.box(x + w / 2, r ? r * h : -0.5, (z + B - 0.5) / 2, w - 0.03, h + (r ? 0 : 0.5) - 0.03, z - B + 0.5, c, F ? 'flrt' : 'f'); x += w } }
  b.box(0, -0.5, B - 0.35, 4.95, H + 0.4, 0.5, 0x6e573c, 'f')
  for (const s of both) for (const [i, [z, d, top, w]] of [[-1.75, 1.3, H, 1.1], [-0.65, 0.9, 1.75, 1.2], [0.15, 0.7, 0.85, 1.25]].entries()) { const y = top - (s > 0 ? 0.25 * i : 0); b.box(s * (2.4 + w / 2), -1.8, z, w, y + 1.8, d, b.jit(TUFA[(i + (s > 0 ? 1 : 3)) % 4], 0.04), 'flrt'); b.box(s * (2.45 + w / 2), y, z, w - 0.05, 0.07, d - 0.06, i % 2 ? 0xa9ad62 : GRASS, F ? 'fblrt' : 't') }
  b.quad([-W, H + 0.06, B + 0.05], [W, H + 0.06, B + 0.05], [W, H + 0.06, B - 5], [-W, H + 0.06, B - 5], GRASS); b.quad([-2.4, 0.03, 0.7], [2.4, 0.03, 0.7], [2.4, 0.03, B], [-2.4, 0.03, B], 0xcfa878)
  b.box(1.2, 0, -1.2, 1.3, 0.7, 0.75, TUFA[2], 'fblrt', 0.25)
  if (!F) return
  b.box(-1.3, 0, 0.1, 1.2, 0.62, 0.7, TUFA[0], 'fblrt', -0.5); b.box(1.1, 0.7, -1.15, 0.95, 0.55, 0.66, 0xcfa878, 'fblrt', 0.1); for (const i of range(4)) b.box(0.78 + i * 0.27, 0.52, -0.74 - i * 0.07, 0.08, 0.12, 0.03, 0x5a412c, 'f', 0.25)
  for (const i of range(6)) b.at(-0.6 + 0.36 * i, 0, -0.3 + 0.7 * fleck(i, 3), () => b.lathe([[1, -0.3], [0.7, 0.6], [0, 0.8]], 4, b.jit(TUFA[i % 4], 0.08)), i, 0.1 + 0.1 * fleck(i, 1))
  b.sway(0.05, () => { for (const [i, [x, y, z]] of [[-2, H, B - 0.2], [0.2, H, B - 0.2], [1.6, H, B - 0.3], [-2.9, 1.8, -0.7], [2.9, 1.5, -0.6], [-2.2, 0, 0.5], [2.1, 0, 0.4]].entries()) blades(b, x, y, z, 7, 0.55, 0.36, 0.06, i % 2 ? DRY : FRESH, i); lump(b, [-2.95, H + 0.3, -1.9], [0.6, 0.65, 0.55], { n: 6, k: 2, rag: 0.22, tones: MASTIC, s: 3 }) })
}
// ------------------------------------------------------------ 5. paths. Low side +z, high side -z; `paths` in the plan holds length, rise and width.
const path = ({ d, h, w = S.path, steps = 0, kind = 'earth', bend, s = 0 }) => (b) => {
  const F = b.fine, n = bend ? (b.level === 2 ? 6 : b.level ? 4 : 2) : b.level === 2 ? 7 : b.level ? 3 : 1, Y = (t) => h * t
  const mid = (t) => { if (!bend) return [0, d / 2 - d * t, 0]; const R = d / bend, a = bend * t; return [R * (1 - Math.cos(a)), d / 2 - R * Math.sin(a), a] }
  const edge = (t, q) => { const [x, z, a] = mid(t), i = Math.round(t * 7), o = t === 0 || t === 1 ? 0.5 : 0.5 + 0.13 * (fleck(i + 3 * Math.sign(q), s) - 0.35); return [x + Math.cos(a) * q * 2 * o * w, z + Math.sin(a) * q * 2 * o * w] }
  const on = (t, q, y = 0.03) => { const [x, z] = edge(t, q); return [x, Y(t) + y, z] }
  for (const i of range(n)) { const a = i / n, c = (i + 1) / n, tone = dim(0xcaa06f, 0.96 + 0.07 * fleck(i, s))
    b.quad(on(a, -0.28, 0.02), on(a, 0.28, 0.02), on(c, 0.28, 0.02), on(c, -0.28, 0.02), dim(tone, 0.9)); for (const q of both) { const o = [on(a, q * 0.28, 0.02), on(a, q * 0.5, 0.05), on(c, q * 0.5, 0.05), on(c, q * 0.28, 0.02)]; b.quad(...(q > 0 ? o : o.reverse()), tone); if (b.level) { const k = [on(a, q * 0.5, 0.05), on(a, q * 0.62, -0.3), on(c, q * 0.62, -0.3), on(c, q * 0.5, 0.05)]; b.quad(...(q > 0 ? k : k.reverse()), i % 2 ? 0x9aa35f : GRASS) } } }
  if (!b.level) return
  const rise = h / (steps || 1)
  for (const i of range(steps)) { const t = (i + 0.5) / steps, z = d / 2 - d * t, y = Y(i / steps), tread = d / steps
    if (kind === 'logs') { b.at(-w / 2 - 0.04, y + rise * 0.42, z, () => b.lathe([[0, 0], [rise * 0.72, 0], [rise * 0.68, w + 0.08], [0, w + 0.08]], F ? 7 : 4, [0xc99a62, b.jit(0x9a6238, 0.08), 0xe0b47c]), 0, 1, 0, -pi / 2); b.quad([-w / 2, y + rise + 0.02, z], [w / 2, y + rise + 0.02, z], [w / 2, y + rise + 0.02, z - tread * 0.98], [-w / 2, y + rise + 0.02, z - tread * 0.98], [DIRT, 0xcfa676][i % 2], 1, 1, 0.92, 0.92); for (const q of both) { b.tri([q * w / 2, y - 0.05, z], [q * w / 2, y + rise + 0.02, z - tread * 0.98], [q * w / 2, y + rise + 0.02, z], dim(DIRT, 0.8)); if (F) b.limb([q * (w / 2 - 0.12), y - 0.1, z + rise * 0.72], [q * (w / 2 - 0.12), y + rise + 0.1, z + rise * 0.72], 0.045, 0.04, P.pale, 4) } }
    else { const e = w / 2 - 0.02 * (i % 2); let x = -e; for (const j of range(F ? 3 : 1)) { const W = F ? (j === 2 ? e - x : (w / 3) * (0.8 + 0.4 * fleck(i, j))) : 2 * e, o = 0.05 * (fleck(i, j + 4) - 0.5); b.box(x + W / 2, y - 0.25, z - tread / 2 + 0.03 + o, W - 0.03, rise + 0.27 + 0.02 * fleck(j, i), tread + 0.05, b.jit([0xd8c096, 0xc4a67c, 0xb79a72, 0xdcc497][Math.floor(4 * fleck(i * 3, j))], 0.04), j === 0 || j === 2 || !F ? 'flrt' : 'ft'); x += W } } }
  if (F) { for (const i of range(6)) { const t = (i + 0.5) / 6, q = i % 2 ? 1 : -1, [x, , z] = on(t, q * 0.6); blades(b, x, Y(t), z, 5, 0.36, 0.22, 0.045, i % 3 ? FRESH : DRY, i + s) } for (const i of range(steps ? 3 : 7)) { const t = 0.1 + 0.8 * fleck(i, s + 1), [x, , z] = on(t, (fleck(i, s + 2) - 0.5) * (steps ? 1.2 : 0.9)); b.at(x, Y(t) + 0.02, z, () => b.lathe([[1, -0.4], [0.7, 0.5], [0, 0.6]], 5, [0xd8c096, 0xa3875f, 0xb9a98a][i % 3]), i, 0.05 + 0.06 * fleck(i, s + 3)) } }
}
// ------------------------------------------------------------ the ground under the gallery's banks: not pieces for the game
const slopeGround = (k) => (b) => { const { x0, x1, z0, z1 } = bank[k], nx = k === 'hills' ? 76 : 20, nz = 24, p = (i, j) => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz; return [x, bankAt(k, x, z), z] }; for (const i of range(nx)) for (const j of range(nz)) { const A = p(i, j + 1), B = p(i + 1, j + 1), D = p(i, j), E = p(i + 1, j), q = [(A[0] + E[0]) / 2, (A[2] + E[2]) / 2], c = mix(mix(GRASS, 0xaab068, 0.3 * fleck(i, j)), underAt(k, ...q), 0.55); if ((i + j) % 2) { b.tri(A, B, E, c); b.tri(A, E, D, c) } else { b.tri(A, B, D, c); b.tri(B, E, D, c) } } }
const lawn = (b) => b.box(0, -0.5, 0, 20, 0.5, 19, GRASS, 'fblrt')
const terraces = (b) => { b.box(0, 0, -7.4, 45.6, 2.6, 14.2, 0xd2b07e, 'fblrt'); b.box(0, 2.6, -21.4, 45.6, 3.9, 14.2, GRASS, 'fblrt') }
const T = (w, d, draw, o) => ({ w, d, ground: 0.45, strength: 0.75, draw, ...o })
export default {
  id: 'horti', kind: 'street', name: 'Horti', sub: 'Trees, gardens and rock for the hills of Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Varro, writing about 45 BC, names groves on the Esquiline: a beech grove, one of Mefitis, one of Juno Lucina. All had shrunk, "for greed has long been sole mistress".' },
    { kind: 'known', text: 'The Viminal may be named after its osiers, the Aventine had a laurel wood called Lauretum, and the Caelian was once Querquetulanus, the oak hill.' },
    { kind: 'known', text: 'Cicero’s friend Atticus lived on the Quirinal in a house whose charm, says Nepos, was not the building but its wood.' },
    { kind: 'likely', text: 'Vines ran on stakes with rails, or up trees. Bees lived in hives of withies, bark or fennel stalks. Cato put cabbage above all vegetables.' },
    { kind: 'guessed', text: 'Every shape and colour, how thickly each hill was planted, and what grew where the sources only give a name. Plants show in leaf, flower and fruit together.' },
  ],
  pieces: {
    pineA: T(9, 9, pine({ H: 13, start: 8.6, R: 4.5, s: 1 })), pineB: T(8, 8, pine({ H: 11.6, start: 7.7, R: 4, lean: [-0.9, 0.4], s: 3.3, n: 6 })), pineSmallA: T(6, 6, pine({ H: 8.4, start: 5.3, R: 2.9, r: 0.25, lean: [0.35, 0.1], s: 5 })), pineSmallB: T(5, 5, pine({ H: 7.4, start: 4.8, R: 2.45, r: 0.22, lean: [-0.55, 0.3], s: 7.2, n: 6 })),
    cypressA: T(2, 2, cypress({ H: 10, R: 0.95, s: 0 })), cypressB: T(1.8, 1.8, cypress({ H: 7.6, R: 0.8, s: 2, tip: [0.45, 0.2, 0.74] })), cypressSlim: T(1.2, 1.2, cypress({ H: 6.2, R: 0.55, s: 4 })),
    oliveA: T(4, 4, olive({ s: 0 })), oliveB: T(4.4, 4, olive({ s: 3, H: 4.2, wide: 0.35 })), holmA: T(6.2, 6.2, holm({ s: 1 })), holmB: T(5.4, 5.4, holm({ s: 4, H: 9, R: 2.7, start: 3.4 })), plane: T(8.6, 8.6, plane), fig: T(4.2, 4.2, low(FIG, [0x6a3f5c, 12, 0.1], 0)), pomegranate: T(4.2, 4.2, low(BAY.map((c) => mix(c, 0x86a044, 0.35)), [0xdb4a2c, 15, 0.13], 5)), laurel: T(1.8, 1.8, laurel), willow: T(3, 3, willow),
    ...Object.fromEntries(covers.flatMap((k) => Object.entries(grades).map(([g, v]) => [k + g, T(3.2, 2.8, cover(k, v), { grade: v, ground: 0.3, strength: 0.55 })]))),
    capLow: T(2.5, 1.2, cap(false), { ground: 0.3, strength: 0.6 }), capTrail: T(2.5, 1.2, cap(true), { ground: 0.3, strength: 0.6 }), crevice: T(1.4, 0.7, crevice, { ground: 0.3, strength: 0.6 }),
    rockLow: T(5.4, 3, rock('rockLow')), rockTall: T(3.8, 3, rock('rockTall')), rockLedge: T(5.4, 2.6, rock('rockLedge')), boulders: T(3.6, 2.8, rock('boulders')), cave: T(6.4, 6.6, cave, { strength: 1 }), quarry: T(7.4, 7.7, quarry, { strength: 1 }),
    cabbages: T(3.6, 3.4, cabbages), beans: T(1.5, 3.8, beans), pergola: T(4.8, 3.6, pergola), vines: T(5, 0.8, vines), vineTree: T(6.4, 2.8, vineTree), orchard: T(7, 6, orchard), hives: T(3.1, 1, hives), priapus: T(1, 1, priapus), well: T(3, 3, well), cistern: T(2.8, 2, cistern), fence: T(3, 0.2, fence), rubble: T(4, 0.6, rubble(false)), rubbleGap: T(4, 0.6, rubble(true)),
    ...Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, T(v.w || S.path, v.d, path(v), { ground: 0 })])),
    bank: { ground: 0, cell: 1.5, strength: 0, draw: slopeGround('mixed') }, sides: { ground: 0, cell: 1.5, strength: 0, draw: slopeGround('sides') }, hills: { ground: 0, cell: 1.5, strength: 0, draw: slopeGround('hills') }, lawn: { ground: 0, cell: 1, strength: 0, draw: lawn }, terraces: { ground: 0, cell: 1, draw: terraces },
  },
}
export { leaf, lump, blades, heads, bed, bush, fleck, FRESH, DRY, MYRTLE, MASTIC, BAY, SOIL } // for plants.js beside it
