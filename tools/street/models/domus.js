// The domus: four atrium houses, their roofs falling inwards to an open skylight over a pool. Sources and guesses: sources/domus.md.
import { P, C, dim, rgb, pi, lamp, shop, door, pitched, slope, ridge, awning, wallLamp, amphora, fleck, bar, casement as win, oldFace, dado, patch, lean, pier, stones, rowsOf, gallery } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const RAW = 0xb07c4c, RED = 0xa8321f, OCHRE = 0xe0a63c, CREAM = [0.98, 0.88, 0.66], INK = 0x33211c, MARBLE = 0xf6ead0, WATER = 0x2f9aa6, TERRA = 0xd9703e, GREEN = 0x5f7f43, BLACK = 0x3a2a2a, TUFA = 0xc2a57c
const up = (c, k = 1.2) => rgb(c).map((v) => v * k)
// Wall maps in the building's own coordinates (u along, v up, h out): u is x on the front, −z on the right, −x at the back, z on the left.
const front = (z) => (u, v, h) => [u, v, z + h], right = (x) => (u, v, h) => [x + h, v, -u], back = (z) => (u, v, h) => [-u, v, z - h], left = (x) => (u, v, h) => [x - h, v, u]
const plate = (b, map, a, c, v0, v1, color, h = 0, lo = 1) => b.quad(map(a, v0, h), map(c, v0, h), map(c, v1, h), map(a, v1, h), color, lo, lo, 1, 1)
const lerp = (a, c, t) => a + (c - a) * t
// A stretch of plastered wall from a to c, with its openings in the same coordinates.
function wall(b, map, a, c, v0, v1, holes = [], o = {}) {
  const m = (a + c) / 2, F = [(u, v, h) => map(u + m, v, h), c - a], H = holes.map((q) => ({ ...q, u0: q.u0 - m, u1: q.u1 - m }))
  oldFace(b, F, v0, v1, o.color ?? P.plaster, b.level ? H : H.filter((q) => q.kind === 'door' || q.kind === 'shop' || o.keep), { foot: o.foot ?? (v0 < 1 ? 0.74 : 1), step: 3, flag: o.flag ?? 1 })
  if (o.dado) dado(b, [F[0], F[1] + 0.08], v0, o.sh ?? 1.1, o.dado, H, b.fine ? o.line : undefined)
}
// Courses of stucco made to look like dressed stone, high on a front.
const stucco = (b, map, a, c, v0, v1, n = 2, len = 1.1) => { if (!b.fine) return; const h = (v1 - v0) / n; b.flag(1, () => { plate(b, map, a, c, v0 - 0.03, v1 + 0.03, dim(P.plaster, 0.62), 0.012); for (let j = 0; j < n; j++) { const m = Math.max(1, Math.round((c - a) / len)), w = (c - a) / m, o = j % 2 ? w / 2 : 0; for (let i = 0; i <= m; i++) { const p = Math.max(a, a + w * i - o), q = Math.min(c, a + w * (i + 1) - o); if (q - p > 0.1) plate(b, map, p + 0.025, q - 0.025, v0 + h * j + 0.025, v0 + h * (j + 1) - 0.025, b.jit(P.plaster, 0.04), 0.03) } } }) }
// ---- the roof
// A slope whose ends are cut by hips or valleys. a0..a1: where its foot runs (left to right as you face it), c0..c1: where its top runs. at(a, s, h).
function cut(b, a0, a1, c0, c1, at, run, o) {
  const k = Math.sign(a1 - a0), lo = k > 0 ? Math.min(a0, c0) : Math.max(a0, c0), hi = k > 0 ? Math.max(a1, c1) : Math.min(a1, c1)
  if (!b.level) return b.flag(2, () => b.both(() => b.quad(at(a0, 0, 0.1), at(a1, 0, 0.1), at(c1, 1, 0.1), at(c0, 1, 0.1), o.tone ?? 0xc65c36)))
  if (b.fine) return cutTiles(b, k, a0, a1, c0, c1, at, Math.abs(hi - lo), run, o)
  const map = (u, s, h) => { const p = lerp(a0, c0, s), q = lerp(a1, c1, s), a = lerp(lo, hi, u); return at(k > 0 ? Math.max(p, Math.min(q, a)) : Math.min(p, Math.max(q, a)), s, h) }
  slope(b, map, Math.abs(hi - lo) * (b.fine ? 1 : 0.5), run, o)
}
// Pan and cover tiles like the kit's, each column sawn off where it meets the valley or the hip.
const SHADES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c, 0xda7040]
function cutTiles(b, k, a0, a1, c0, c1, at, len, run, { pitch, row }) {
  const A = [k * a0, k * c0], Z = [k * a1, k * c1], lo = Math.min(...A), n = Math.max(2, Math.round(len / pitch)), m = Math.max(1, Math.round(run / row)), w = len / n
  const P0 = (a, s, h) => at(k * a, s, h), pick = () => b.jit(SHADES[Math.floor(b.rand() * 5)], 0.09)
  const span = (a) => { // where along the slope this line lies inside it
    let p = 0, q = 1
    for (const [[e, f], g] of [[A, 1], [Z, -1]]) { const d0 = (a - e) * g, d1 = (a - f) * g; if (d0 < 0 && d1 < 0) return [0.5, 0.5]; if (d0 < 0) p = Math.max(p, d0 / (d0 - d1)); if (d1 < 0) q = Math.min(q, d0 / (d0 - d1)) }
    return [p, q]
  }
  b.flag(2, () => b.both(() => {
    b.quad(at(a0, 0, -0.03), at(a1, 0, -0.03), at(c1, 1, -0.03), at(c0, 1, -0.03), 0xa8492a) // a bed under them, so no gap shows
    for (let i = 0; i < n; i++) {
      const x = lo + w * i, y = x + w, u = (x + y) / 2, sx = span(x + 1e-4), sy = span(y - 1e-4), su = span(u), c = 0.22 * w
      for (let j = 0; j < m; j++) {
        const s0 = j / m, s1 = (j + 1) / m, f = (v, [p, q]) => Math.max(p, Math.min(q, v)), p0 = f(s0, sx), p1 = f(s1, sx), q0 = f(s0, sy), q1 = f(s1, sy), C1 = pick(), lip = (v) => (v <= s0 + 1e-6 ? 0.05 : 0.02)
        if (p1 - p0 > 1e-3 || q1 - q0 > 1e-3) { b.quad(P0(x, p0, lip(p0)), P0(y, q0, lip(q0)), P0(y, q1, 0), P0(x, p1, 0), C1, 1, 1, 0.8, 0.8); if (p0 <= s0 + 1e-6 && q0 <= s0 + 1e-6) b.quad(P0(x, s0, -0.02), P0(y, s0, -0.02), P0(y, s0, 0.05), P0(x, s0, 0.05), C1, 0.55, 0.55, 0.9, 0.9) }
        const e = f(s0, su), g = f(s1, su), C2 = pick(); if (g - e < 0.03) continue
        const L = [P0(u - c, e, 0), P0(u - c * 0.55, e, 0.17), P0(u + c * 0.55, e, 0.17), P0(u + c, e, 0)], H = [P0(u - c * 0.9, g, 0), P0(u - c * 0.5, g, 0.12), P0(u + c * 0.5, g, 0.12), P0(u + c * 0.9, g, 0)]
        for (let t = 0; t < 3; t++) b.quad(L[t], L[t + 1], H[t + 1], H[t], C2, t === 0 ? 0.7 : 1, t === 2 ? 0.7 : 1, t === 2 ? 0.7 : 1, t === 0 ? 0.7 : 1)
        b.quad(L[0], L[3], L[2], L[1], C2, 0.6, 0.6, 0.8, 0.8)
      }
    }
  }))
}
// A roof round an opening. O, R, I: [x0, x1, z0, z1] of the eaves, the ridge and the opening; yo, yr, yi their heights.
// outer: sides with a slope to the outside; ridges: sides with ridge tiles; inner: sides that fall to the opening.
function ring(b, O, R, I, yo, yr, yi, { outer = 'fblr', inner = 'fblr', ridges = 'fblr', pitch = 1.12, row = 1.45 } = {}) {
  const side = (k, E, T, ye, yt, tone) => { // E: foot, T: top; the slope looks out of the house (E outside T) or in
    const out = ye === yo, sgn = out ? 1 : -1, rise = yt - ye
    if (k === 'f' || k === 'b') {
      const i = k === 'f' ? 3 : 2, z0 = E[i], z1 = T[i], dir = (k === 'f' ? 1 : -1) * sgn, L = dir > 0 ? 0 : 1
      cut(b, E[L], E[1 - L], T[L], T[1 - L], (a, s, h) => [a, ye + rise * s + 0.08 + h, lerp(z0, z1, s)], Math.hypot(z1 - z0, rise), { pitch, row, tone })
    } else {
      const i = k === 'r' ? 1 : 0, x0 = E[i], x1 = T[i], dir = (k === 'r' ? 1 : -1) * sgn, L = dir > 0 ? 3 : 2
      cut(b, E[L], E[5 - L], T[L], T[5 - L], (a, s, h) => [lerp(x0, x1, s), ye + rise * s + 0.08 + h, a], Math.hypot(x1 - x0, rise), { pitch, row, tone })
    }
  }
  const TONE = { f: 0xc65c36, b: 0xb85330, l: 0xbd5632, r: 0xc05934 }
  for (const k of outer) side(k, O, R, yo, yr, TONE[k])
  for (const k of inner) side(k, I, R, yi, yr, dim(TONE[k], 0.92))
  if (!b.level) return
  const y = yr + 0.01, ends = { f: [[R[0], y, R[3]], [R[1], y, R[3]]], b: [[R[0], y, R[2]], [R[1], y, R[2]]], l: [[R[0], y, R[2]], [R[0], y, R[3]]], r: [[R[1], y, R[2]], [R[1], y, R[3]]] }
  for (const k of ridges) ridge(b, ...ends[k], 0.19)
  b.flag(2, () => {
    for (const [ix, sx] of [[0, 'l'], [1, 'r']]) for (const [iz, sz] of [[2, 'b'], [3, 'f']]) {
      if (outer.includes(sx) && outer.includes(sz)) for (let i = 0, n = b.fine ? 2 : 1; i < n; i++) { const p = (t) => [lerp(O[ix], R[ix], t), lerp(yo, yr, t) + 0.14, lerp(O[iz], R[iz], t)]; b.limb(p(i / n), p((i + 1) / n), 0.2, 0.16, b.jit(0xf08a52, 0.07), b.fine ? 5 : 3, b.fine && !i) }
      if (!inner.includes(sx) || !inner.includes(sz)) continue
      // the valley gutter
      const p = [I[ix], yi + 0.13, I[iz]], q = [R[ix], yr + 0.1, R[iz]], l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * 0.2, nz = ((q[0] - p[0]) / l) * 0.2
      b.both(() => b.quad([p[0] - nx, p[1] + 0.05, p[2] - nz], [p[0] + nx, p[1] + 0.05, p[2] + nz], [q[0] + nx, q[1], q[2] + nz], [q[0] - nx, q[1], q[2] - nz], 0xa8492a))
    }
  })
}
const eaves = (b, X0, X1, Z0, Z1, y, out, sides, step = 1.6) => { if (!b.fine) return; for (const k of sides) { const w = 'fb'.includes(k) ? X1 - X0 : Z1 - Z0, n = Math.round(w / step), cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2; b.at(cx, 0, cz, () => { const D = 'fb'.includes(k) ? (Z1 - Z0) / 2 : (X1 - X0) / 2; for (let i = 0; i <= n; i++) b.box(-w / 2 + 0.1 + ((w - 0.2) * i) / n, y - 0.17, D + out * 0.42, 0.14, 0.15, out * 0.84, P.wood, 'flrd') }, { f: 0, r: pi / 2, b: pi, l: -pi / 2 }[k]) } }
// The rim of the skylight: a painted gutter with palmette tiles on it, and heads of dogs and lions that spit the rain into the pool.
function rim(b, I, y, { spouts = [2, 2], color = 0xf3dcae, tiles = 0.75 } = {}) {
  const [x0, x1, z0, z1] = I, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
  if (!b.level) { for (const [z, f] of [[z0, 'ft'], [z1, 't']]) b.box(cx, y - 0.3, z, w + 0.3, 0.46, 0.3, color, f); for (const [x, f] of [[x0, 't'], [x1, 't']]) b.box(x, y - 0.3, cz, 0.3, 0.46, d, color, f); return }
  const run = (map, len, n) => {
    plate(b, map, -len / 2, len / 2, y - 0.32, y + 0.16, color, 0.14)
    b.quad(map(-len / 2, y + 0.16, 0.14), map(len / 2, y + 0.16, 0.14), map(len / 2, y + 0.16, -0.16), map(-len / 2, y + 0.16, -0.16), 0xe7a070)
    b.quad(map(-len / 2, y - 0.32, -0.2), map(len / 2, y - 0.32, -0.2), map(len / 2, y - 0.32, 0.14), map(-len / 2, y - 0.32, 0.14), dim(color, 0.6))
    plate(b, map, -len / 2, len / 2, y - 0.3, y - 0.16, RED, 0.15)
    const m = Math.max(2, Math.round(len / (b.fine ? tiles : tiles * 3)))
    for (let i = 0; i < m; i++) { const u = -len / 2 + (len * (i + 0.5)) / m, r = b.fine ? 0.17 : 0.24; b.both(() => { b.quad(map(u - r, y + 0.14, 0.1), map(u + r, y + 0.14, 0.1), map(u + r * 0.8, y + 0.36, 0.08), map(u - r * 0.8, y + 0.36, 0.08), i % 2 ? TERRA : 0xe88a4e); if (b.fine) b.tri(map(u - r * 0.8, y + 0.36, 0.08), map(u + r * 0.8, y + 0.36, 0.08), map(u, y + 0.52, 0.07), i % 2 ? TERRA : 0xe88a4e) }) }
    if (b.fine) for (let i = 0; i < n; i++) spout(b, map, -len / 2 + (len * (i + 0.5)) / n, y - 0.06, i % 2)
  }
  run((u, v, h) => [cx + u, v, z0 + h], w, spouts[0]); run((u, v, h) => [cx - u, v, z1 - h], w, spouts[0])
  run((u, v, h) => [x0 + h, v, cz - u], d, spouts[1]); run((u, v, h) => [x1 - h, v, cz + u], d, spouts[1])
}
function spout(b, map, u, v, lion) { // a dog's or a lion's head leaning out of the gutter
  const c = lion ? 0xe59a50 : 0xc9602f, bx = (a, d, e, f, h0, h1, col) => { const q = (x, y, h) => map(u + x, v + y, h); b.quad(q(a, e, h1), q(d, e, h1), q(d, f, h1), q(a, f, h1), col); b.quad(q(a, f, h1), q(d, f, h1), q(d, f, h0), q(a, f, h0), col); b.quad(q(a, e, h0), q(a, e, h1), q(a, f, h1), q(a, f, h0), dim(col, 0.8)); b.quad(q(d, e, h1), q(d, e, h0), q(d, f, h0), q(d, f, h1), dim(col, 0.8)) }
  if (lion) bx(-0.2, 0.2, -0.16, 0.24, 0.14, 0.24, dim(c, 0.6))
  bx(-0.13, 0.13, -0.1, 0.16, 0.14, 0.42, c); bx(-0.08, 0.08, -0.14, 0.02, 0.3, 0.62, c)
  if (!lion) for (const s of both) b.both(() => b.tri(map(u + s * 0.05, v + 0.16, 0.26), map(u + s * 0.16, v + 0.14, 0.26), map(u + s * 0.13, v + 0.34, 0.24), dim(c, 0.7)))
}
// ---- the hall
// Painted walls in the First and Second Styles: a dark foot, tall coloured panels in frames, courses of mock marble over them.
function painted(b, map, a, c, v0, v1, { panel = [RED, OCHRE], foot = BLACK, wide = 1.5, top = CREAM } = {}) {
  if (!b.level) return plate(b, map, a, c, v0, v1, up(panel[0])); plate(b, map, a, c, v0, v1, up(top))
  const H = v1 - v0, n = Math.max(1, Math.round((c - a) / wide / (b.fine ? 1 : 1.7))), W = (c - a) / n
  plate(b, map, a, c, v0, v0 + H * 0.2, up(foot), 0.012)
  for (let i = 0; i < n; i++) plate(b, map, a + W * i + 0.06, a + W * (i + 1) - 0.06, v0 + H * 0.23, v0 + H * 0.68, up(panel[i % panel.length]), 0.014)
  if (!b.fine) return
  const m = Math.max(1, Math.round((c - a) / 0.8)), w = (c - a) / m, mock = [0x7f9f7a, 0xe0b45c, 0x9a4a40, 0xd9c49a]
  for (let i = 0; i < m; i++) plate(b, map, a + w * i + 0.03, a + w * (i + 1) - 0.03, v0 + H * 0.72, v0 + H * 0.84, up(mock[(i * 3) % 4]), 0.014)
}
// A wooden cupboard on a wall with the wax face of an ancestor in it.
function ancestor(b, map, u, v, s = 1, k = 0) {
  if (!b.level) return
  const q = (x, y, h) => map(u + x * s, v + y * s, h), pl = (x0, x1, y0, y1, c, h) => b.quad(q(x0, y0, h), q(x1, y0, h), q(x1, y1, h), q(x0, y1, h), c)
  b.lit(1.2, () => {
    pl(-0.42, 0.42, 0, 1, P.wood, 0.14); pl(-0.34, 0.34, 0.07, 0.94, 0x3b1d16, 0.15)
    b.tri(q(-0.5, 1, 0.2), q(0.5, 1, 0.2), q(0, 1.32, 0.2), 0xb0713a)
    if (b.fine) { for (const t of both) { b.quad(...(t > 0 ? [q(0.42, 0, 0), q(0.42, 0, 0.14), q(0.42, 1, 0.14), q(0.42, 1, 0)].reverse() : [q(-0.42, 0, 0), q(-0.42, 0, 0.14), q(-0.42, 1, 0.14), q(-0.42, 1, 0)]), P.oak); b.both(() => b.quad(q(t * 0.42, 0.04, 0.15), q(t * 0.68, 0.04, 0.42), q(t * 0.68, 0.96, 0.42), q(t * 0.42, 0.96, 0.15), 0x9a5a34)) } b.quad(q(-0.5, 1, 0.2), q(0, 1.32, 0.2), q(0, 1.32, 0), q(-0.5, 1, 0), 0x9a5a34); b.quad(q(0, 1.32, 0.2), q(0.5, 1, 0.2), q(0.5, 1, 0), q(0, 1.32, 0), 0x9a5a34) }
    const face = [[-0.12, 0.2], [0.12, 0.2], [0.23, 0.42], [0.22, 0.66], [-0.22, 0.66], [-0.23, 0.42]], wax = up(k % 2 ? 0xf3cf94 : 0xe9bb7e, 1.1)
    face.forEach((p, i) => { const r = face[(i + 1) % 6]; b.tri(q(0, 0.42, 0.3), q(p[0], p[1], 0.18), q(r[0], r[1], 0.18), wax) })
    pl(-0.22, 0.22, 0.64, 0.8, k % 3 ? 0x8f8a84 : 0x5a3a28, 0.2)
    if (b.fine) for (const t of both) pl(t * 0.1 - 0.04, t * 0.1 + 0.04, 0.47, 0.53, INK, 0.29)
  })
}
const doorway = (b, map, u, v, w, h, cloth) => { // from the hall into a bedroom: dark, with a curtain
  if (!b.level) return
  plate(b, map, u - w / 2 - 0.12, u + w / 2 + 0.12, v, v + h + 0.14, up(TUFA), 0.03); b.lit(0.8, () => plate(b, map, u - w / 2, u + w / 2, v, v + h, 0x45251b, 0.04))
  if (cloth) b.both(() => b.quad(map(u - w / 2, v + 0.1, 0.09), map(u - w * 0.05, v + 0.15, 0.14), map(u + w * 0.12, v + h, 0.06), map(u - w / 2, v + h, 0.06), cloth))
}
// The hall under the skylight. H: [x0, x1, z0, z1], floor y0, ceiling y1. gate: [x0, x1, top] cut in the front wall, tab: the same in the back wall.
function hall(b, H, I, y0, y1, pool, { gate, tab, panel = [RED, OCHRE], pave = [1.16, 0.82, 0.43] } = {}) {
  const [x0, x1, z0, z1] = H
  b.lit(0.55, () => {
    b.quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], pave)
    const runs = [[right(x0), -z1, -z0], [left(x1), z0, z1]]
    const split = (map, a, c, q) => { if (!q) return runs.push([map, a, c]); runs.push([map, a, q[0]], [map, q[1], c]); plate(b, map, q[0], q[1], q[2], y1, up(CREAM)) }
    split(front(z0), x0, x1, tab); if (b.level) split(back(z1), -x1, -x0, gate && [-gate[1], -gate[0], gate[2]])
    for (const [m, a, c] of runs) if (c - a > 0.05) painted(b, m, a, c, y0, y1, { panel })
    const [p0, p1, q0, q1] = pool, r = 0.28, Y = y0 + 0.2
    if (b.level) { // a black and white border, then the pool's marble rim
      const line = (o, t, c, h) => { for (const s of both) { const z = s > 0 ? q1 + o : q0 - o - t; b.quad([p0 - o - t, y0 + h, z + t], [p1 + o + t, y0 + h, z + t], [p1 + o + t, y0 + h, z], [p0 - o - t, y0 + h, z], c); const x = s > 0 ? p1 + o : p0 - o - t; b.quad([x, y0 + h, q1 + o], [x + t, y0 + h, q1 + o], [x + t, y0 + h, q0 - o], [x, y0 + h, q0 - o], c) } }
      line(0.55, 0.16, BLACK, 0.01); if (b.fine) line(0.85, 0.07, BLACK, 0.01)
      for (const z of [q0 - r / 2, q1 + r / 2]) b.box((p0 + p1) / 2, y0, z, p1 - p0 + 2 * r, 0.2, r, MARBLE); for (const x of [p0 - r / 2, p1 + r / 2]) b.box(x, y0, (q0 + q1) / 2, r, 0.2, q1 - q0, MARBLE, 'lrt')
    } else b.quad([p0 - r, y0 + 0.1, q1 + r], [p1 + r, y0 + 0.1, q1 + r], [p1 + r, y0 + 0.1, q0 - r], [p0 - r, y0 + 0.1, q0 - r], MARBLE)
    b.quad([p0, Y - 0.07, q1], [p1, Y - 0.07, q1], [p1, Y - 0.07, q0], [p0, Y - 0.07, q0], WATER)
    if (b.fine) for (const [u, v, w] of [[0.3, 0.32, 0.5], [0.68, 0.6, 0.42], [0.42, 0.78, 0.3]]) { const x = lerp(p0, p1, u), z = lerp(q0, q1, v), l = (p1 - p0) * w * 0.5; b.quad([x - l, Y - 0.06, z + 0.05], [x + l * 0.8, Y - 0.06, z + 0.05], [x + l, Y - 0.06, z - 0.05], [x - l * 0.7, Y - 0.06, z - 0.05], 0x8fd6d2) }
    // the ceiling between the walls and the opening
    const [i0, i1, j0, j1] = I, c = 0x7a4229
    if (b.level) { b.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, j0], [x0, y1, j0], c); b.quad([x0, y1, j1], [x1, y1, j1], [x1, y1, z1], [x0, y1, z1], c); b.quad([x0, y1, j0], [i0, y1, j0], [i0, y1, j1], [x0, y1, j1], c); b.quad([i1, y1, j0], [x1, y1, j0], [x1, y1, j1], [i1, y1, j1], c) }
  })
  if (b.fine) { const [i0, i1, j0, j1] = I; for (const z of [j0 - 0.22, j1 + 0.22]) b.box((x0 + x1) / 2, y1 - 0.24, z, x1 - x0, 0.24, 0.24, P.wood, 'fbd') } // the two girders that carry it
}
// ---- the way in
const DOG = [[[-0.5, 0.36], [0.3, 0.32], [0.42, 0.62], [0.1, 0.62], [-0.5, 0.64]], [[0.26, 0.55], [0.42, 0.5], [0.76, 0.66], [0.74, 0.76], [0.54, 0.92], [0.34, 0.88]], ...[-0.5, -0.33, 0.14, 0.3].map((x) => [[x, 0], [x + 0.11, 0], [x + 0.11, 0.42], [x, 0.42]]), [[-0.5, 0.56], [-0.46, 0.64], [-0.68, 0.92], [-0.76, 0.88]], [[0.36, 0.86], [0.5, 0.88], [0.42, 1.08]]]
// The passage: a floor that climbs from the street to the hall, the chained dog in its mosaic, the two leaves folded back.
function fauces(b, x, w, zf, z1, y0, y1, top, { wallCol = 0xe9b95c, foot = RED, leaf = 0x7c3a22 } = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, L = zf - z1, m = (u, v, h) => [x + u, lerp(y0, y1, v / L) + h, zf - v]
  b.lit(0.6, () => {
    b.quad(m(-w / 2, 0, 0), m(w / 2, 0, 0), m(w / 2, L, 0), m(-w / 2, L, 0), [1.12, 0.9, 0.56])
    if (!b.level) return
    for (const [map, a, c] of [[right(x0), -zf, -z1], [left(x1), z1, zf]]) { plate(b, map, a, c, y0, top, up(wallCol)); plate(b, map, a, c, y0, y1 + 0.75, up(foot), 0.012) }
    b.quad([x0, top, z1], [x1, top, z1], [x1, top, zf], [x0, top, zf], 0x7a4229)
    const s = Math.min(w * 0.6, L * 0.62), e = 0.09, W = w / 2 - 0.1, V0 = L * 0.12, V1 = V0 + s * 1.3
    for (const [a, c, d, f] of [[-W, W, V0, V0 + e], [-W, W, V1, V1 + e], [-W, -W + e, V0, V1], [W - e, W, V0, V1]]) b.quad(m(a, d, 0.012), m(c, d, 0.012), m(c, f, 0.012), m(a, f, 0.012), INK)
    const Q = ([p, q]) => m(p * s, V0 + s * 0.16 + q * s, 0.014)
    DOG.forEach((pts, k) => { if (!b.fine && k > 5) return; const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length; pts.forEach((p, i) => b.both(() => b.tri(Q([cx, cy]), Q(p), Q(pts[(i + 1) % pts.length]), INK))) })
    if (b.fine) for (const pts of [[[0.27, 0.6], [0.4, 0.54], [0.5, 0.82], [0.36, 0.86]], [[0.3, 0.7], [0.34, 0.76], [-0.3, 1.08], [-0.33, 1.02]]]) { const f = pts.map(([p, q]) => m(p * s, V0 + s * 0.16 + q * s, 0.018)); b.both(() => b.quad(...f, 0xd2281c)) }
  })
  if (!b.level) return
  for (const t of both) { // leaves, open against the walls, studded with bronze
    const X = t > 0 ? x1 - 0.1 : x0 + 0.1, l = w / 2 - 0.05, z = zf - 0.28 - l / 2
    b.box(X, y0 + 0.02, z, 0.1, top - y0 - 0.1, l, leaf, t > 0 ? 'lf' : 'rf')
    if (b.fine) for (const k of [0.12, 0.42, 0.72]) b.box(X - t * 0.06, lerp(y0, top, k), z, 0.05, 0.12, l, C.bronze, t > 0 ? 'lft' : 'rft')
  }
}
// Pilasters, capitals, a beam with teeth under its cornice, and perhaps a gable: the frame of a great door, on a wall at z.
function portal(b, x, w, z, y0, top, { t = 0.42, color = TUFA, gable = 0, frieze = RED } = {}) {
  const e = w / 2 + t / 2 + 0.04, W = w + 2 * t + 0.5
  for (const s of both) {
    b.box(x + s * e, 0, z + 0.09, t, top, 0.2, color, b.level ? 'flr' : 'f'); if (!b.level) continue
    b.box(x + s * e, 0, z + 0.13, t + 0.16, y0 + 0.24, 0.3, color, 'flrt'); b.box(x + s * e, top - 0.16, z + 0.13, t + 0.24, 0.16, 0.36, MARBLE, 'flrtd')
    if (!b.fine) continue
    b.box(x + s * e, top - 0.5, z + 0.11, t + 0.1, 0.34, 0.28, dim(color, 1.08), 'flrd'); for (const q of both) b.box(x + s * e + q * t * 0.42, top - 0.34, z + 0.27, 0.16, 0.18, 0.12, MARBLE, 'flrd'); b.box(x + s * e, top - 0.46, z + 0.27, 0.16, 0.22, 0.08, GREEN, 'flr')
  }
  b.box(x, top, z + 0.12, W, 0.26, 0.28, color, b.level ? 'flrtd' : 'f'); if (!b.level) return b.box(x, top + 0.26, z + 0.2, W + 0.3, 0.3, 0.5, MARBLE, 'ft')
  b.box(x, top + 0.26, z + 0.09, W - 0.04, 0.26, 0.22, frieze, 'flr')
  if (b.fine) for (let i = 0, n = Math.round(W / 0.24); i < n; i++) b.box(x - W / 2 + (W * (i + 0.5)) / n, top + 0.42, z + 0.26, 0.12, 0.12, 0.14, MARBLE, 'flrd')
  b.box(x, top + 0.52, z + 0.22, W + 0.3, 0.14, 0.52, MARBLE, 'flrtd')
  if (gable) { const y = top + 0.66, X = W / 2 + 0.15, q = (u, v, h) => [x + u, y + v, z + h]; b.tri(q(-X, 0, 0.26), q(X, 0, 0.26), q(0, gable, 0.26), 0xe9c98c); for (const s of both) b.at(x, y, z, () => { const A = [s * X, 0], D = [0, gable], n = 0.14; const f = (p, o, h) => [p[0], p[1] + o, h]; const Q = [f(A, 0, 0.48), f(D, 0, 0.48), f(D, n, 0.48), f(A, n, 0.48)], T = [f(A, n, 0.48), f(D, n, 0.48), f(D, n, 0), f(A, n, 0)], U = [f(A, 0, 0), f(D, 0, 0), f(D, 0, 0.48), f(A, 0, 0.48)]; for (const [k, c] of [[Q, MARBLE], [T, TERRA], [U, dim(MARBLE, 0.7)]]) b.both(() => b.quad(...(s < 0 ? k : [k[1], k[0], k[3], k[2]]), c)) }) }
}
const step = (b, x, z, w, d, h = 0.16) => (b.level || h < 0.2) && b.box(x, 0, z, w, h, d, P.travertine, b.level ? 'fblrt' : 'ft')
// A masonry bench for the morning callers, along a wall at z.
const seat = (b, x, z, w) => { b.box(x, 0, z + 0.26, w, b.level ? 0.5 : 0.6, 0.52, b.level ? P.tufaDark : P.tufa, b.level ? 'flrt' : 'ft'); if (b.level) b.box(x, 0.5, z + 0.28, w + 0.08, 0.1, 0.58, MARBLE, 'flrtd') }
function cat(b, x, y, z, ry = 0, coat = 0x5a4a44) {
  b.at(x, y, z, () => {
    b.lathe([[0.17, -0.1], [0.2, 0.1], [0.1, 0.42], [0, 0.44]], 6, coat); b.box(0, 0.36, 0.06, 0.24, 0.2, 0.2, coat, 'fblrtd')
    for (const t of both) { b.at(t * 0.08, 0.55, 0.06, () => b.lathe([[0.05, 0], [0, 0.12]], 3, dim(coat, 0.8))); b.box(t * 0.055, 0.46, 0.161, 0.04, 0.045, 0.01, 0xe8c040, 'f') }
    b.limb([0.12, 0, -0.14], [0.4, -0.02, 0.0], 0.05, 0.035, coat, 4)
  }, ry)
}
// ---- green things
const tuft = (b, x, y, z, r, tall, color, n = 5) => b.at(x, y, z, () => b.lathe(b.fine ? [[r * 0.6, 0], [r, tall * 0.4], [r * 0.7, tall * 0.8], [0, tall]] : [[r * 0.8, 0], [r, tall * 0.45], [0, tall]].slice(b.level ? 0 : 1), b.fine ? n : 4, color), x * 7 + z)
const laurel = (b, x, z, s = 1) => { if (!b.level) return tuft(b, x, 0.4, z, 0.45 * s, 1.5 * s, P.leafDark); b.at(x, 0, z, () => b.lathe([[0.2, 0], [0.3, 0.42], [0.34, 0.48], [0, 0.44]], b.fine ? 7 : 4, P.clay), 0, s); b.limb([x, 0.4 * s, z], [x, 1.1 * s, z], 0.05, 0.05, P.wood, 3, false); b.sway(0.02, () => { tuft(b, x, 0.85 * s, z, 0.42 * s, 1.1 * s, b.fine ? b.jit(P.leafDark, 0.1) : P.leafDark, 6); if (b.fine) tuft(b, x + 0.05, 1.35 * s, z + 0.03, 0.31 * s, 0.85 * s, b.jit(P.leaf, 0.1), 6) }) }
const cypress = (b, x, z, h, y = 0) => { if (b.fine) b.limb([x, y, z], [x, y + 0.8, z], 0.13, 0.12, P.wood, 4, false); b.sway(0.03, () => b.at(x, y + 0.5, z, () => b.lathe(b.fine ? [[0.2, 0], [0.58, h * 0.16], [0.52, h * 0.45], [0.34, h * 0.75], [0, h]] : [[0.56, b.level ? h * 0.12 : 0], [0, h]], b.fine ? 7 : 4, b.fine ? [b.jit(0x3f5a30, 0.08), b.jit(0x4a6836, 0.08), b.jit(0x3f5a30, 0.08), 0x537440] : 0x45602f), x)) }
function fig(b, x, z, h, s = 1) {
  if (!b.level) return tuft(b, x, h * 0.4, z, 1.3 * s, h * 0.72, P.leafDark)
  if (b.level) { b.limb([x, 0, z], [x + 0.1, h * 0.6, z], 0.17 * s, 0.12 * s, 0x8a6a48, b.fine ? 6 : 3, false); if (b.fine) for (const [u, w] of [[-0.6, 0.3], [0.65, -0.2]]) b.limb([x + 0.05, h * 0.5, z], [x + u * s, h * 0.8, z + w * s], 0.09 * s, 0.06, 0x8a6a48, 4, false) }
  b.sway(0.03, () => { const L = b.fine ? [[-0.65, 0.78, 0.25, 0.85], [0.7, 0.8, -0.15, 0.85], [0, 0.98, -0.3, 0.85], [0.1, 0.85, 0.55, 0.7]] : b.level ? [[-0.5, 0.8, 0.1, 1], [0.5, 0.9, 0, 1]] : []; L.forEach(([u, v, w, r], i) => b.blob(x + u * s, h * v, z + w * s, r * s, r * s * 0.78, r * s * 0.9, b.fine ? b.jit([P.leaf, P.leafDark, 0x7f9a44, P.leafDark][i], 0.08) : i ? P.leaf : P.leafDark, b.fine ? 6 : 4)) })
}
const hedge = (b, x, z, w, d, h = 0.45, y = 0) => { if (b.level || w > 4) b.box(x, y, z, w, h, d, b.fine ? b.jit(GREEN, 0.08) : GREEN, b.level ? 'fblrt' : 't'); if (b.fine) { const n = Math.round(Math.max(w, d) / 0.9); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, k = fleck(i + x, z); tuft(b, x + (w > d ? w * t : 0), y + h - 0.12, z + (w > d ? 0 : d * t), 0.24, 0.32, k > 0.6 ? [0xd8493a, 0xf0c24a, 0xf6ead0][i % 3] : b.jit(P.leaf, 0.12), 4) } } }
// A stuccoed column, red to a third of its height. y: its foot.
function column(b, x, y, z, h, r = 0.26, { low = 0xf0e0bd, round = 8 } = {}) {
  if (!b.level) return b.box(x, y, z, r * 1.7, h, r * 1.7, MARBLE, r < 0.16 ? 'f' : 'fr')
  b.at(x, y, z, () => {
    if (b.fine) { b.box(0, h - 0.13, 0, r * 2.7, 0.13, r * 2.7, MARBLE, 'fblrd'); b.lathe([[r * 1.3, 0, 0.8], [r * 1.3, 0.12], [r * 1.02, 0.18, 0.8], [r, h * 0.36]], round, [MARBLE, MARBLE, low]); b.lathe([[r * 1.04, h * 0.36], [r * 0.86, h - 0.3, 0.95], [r * 1.25, h - 0.13]], round, [0xfff2d6, MARBLE]) }
    else { r < 0.16 ? b.lathe([[r * 1.1, 0], [r * 0.9, h]], 4, 0xfff2d6) : b.lathe([[r * 1.1, 0], [r, h * 0.36], [r * 0.9, h]], 5, [low, 0xfff2d6]); if (r > 0.16) b.box(0, h - 0.14, 0, r * 2.6, 0.14, r * 2.6, MARBLE, 'flr') }
  })
}
// A garden painted on a wall: sky, a trellis, trees, birds.
function mural(b, map, a, c, v0, v1) {
  b.lit(0.4, () => {
    const H = v1 - v0, w = c - a; plate(b, map, a, c, v0, v1, up(0x8cc4c0, 1.1), 0.02); plate(b, map, a, c, v0, v0 + H * 0.3, up(GREEN, 1.1), 0.026); if (!b.level) return
    const n = Math.max(2, Math.round(w / 1.15))
    for (let i = 0; i < n; i++) { const u = a + (w * (i + 0.5)) / n, k = fleck(i, a), h = H * (0.62 + 0.18 * k), r = 0.36 + 0.1 * k, q = [[-r, 0], [0, -r * 0.8], [r, 0], [r * 0.6, r * 0.7], [0, r], [-r * 0.6, r * 0.7]]; if (b.fine) plate(b, map, u - 0.04, u + 0.04, v0 + H * 0.2, v0 + h, 0x7a5236, 0.03); q.forEach((p, j) => { if (!b.fine && j % 2) return; const t = q[(j + (b.fine ? 1 : 2)) % 6]; b.tri(map(u, v0 + h, 0.034), map(u + p[0], v0 + h + p[1], 0.034), map(u + t[0], v0 + h + t[1], 0.034), up([P.leafDark, P.leaf, 0x4f7a4a][i % 3], 1.1)) }); if (b.fine) for (const [p, t] of [[-0.14, 0.04], [0.12, 0.12], [0.02, -0.14]]) plate(b, map, u + p - 0.05, u + p + 0.05, v0 + h + t - 0.05, v0 + h + t + 0.05, [0xe8862a, 0xc93a2a, 0xf0cc5a][i % 3], 0.04) }
    if (b.fine) { for (const v of [0.12, 0.3]) bar(b, map, a, v0 + H * v, c, v0 + H * v, 0.05, 0.035, 0xf0d28a); const m = Math.round(w / 0.45); for (let i = 0; i <= m; i++) plate(b, map, a + (w * i) / m - 0.02, a + (w * i) / m + 0.02, v0, v0 + H * 0.3, 0xf0d28a, 0.032) }
  })
}
const coping = (b, x, z, w, d, y) => b.flag(2, () => { b.box(x, y, z, w + 0.24, 0.14, d + 0.24, b.fine ? 0xd9683c : 0xc65c36, b.level ? 'fblrtd' : 't'); if (b.fine) b.box(x, y + 0.14, z, w > d ? w + 0.24 : 0.22, 0.1, w > d ? 0.22 : d + 0.24, 0xe37c47, 'fblrt') })
const pipe = (b, x, z, y) => b.fine && (b.box(x, 0.3, z, 0.17, y - 0.3, 0.17, TERRA, 'fblr'), b.box(x, y - 0.1, z, 0.3, 0.3, 0.3, TERRA, 'fblrd'))
const awn = (b, x, z, w, y, reach, drop) => { if (b.level) return awning(b, x, z, w, y, reach, drop); for (const i of [-1, 0, 1]) { const q = () => b.both(() => b.quad([x + (i - 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y, z], [x + (i - 0.5) * w / 3, y, z], i ? 0xffffff : P.linen)); i ? b.flag(3, q) : q() } }

// ------------------------------------------------------------ 1. the compact atrium house: one storey, the hall open in the middle
function atrium(b) {
  const X = 6.3, Z0 = -5.35, Z1 = 4.2, H = 4.25, D = -4.35, DW = 1.55, DT = 3.2, o = { dado: P.wine, line: C.gold }
  const O = [-X - 0.42, X + 0.42, Z0 - 0.42, Z1 + 0.42], R = [-X + 1, X - 1, Z0 + 1, Z1 - 1], I = [-2.7, 2.7, -3.3, 1.5], S = 0.42
  wall(b, front(Z1), -X, D - DW / 2, 0, H, [], o); wall(b, front(Z1), D - DW / 2, D + DW / 2, DT, H); wall(b, front(Z1), D + DW / 2, X, 0, H, [shop(0, 3.2, 0.12, 2.55, 1), win(3.05, 2.75, 0.5, 0.6, 'lattice', RAW)], o)
  wall(b, back(Z0), -X, X, 0, H, [door(2.9, 1.1, 0.12, 2.3), win(-1.2, 2.6, 0.6, 0.7, 'lattice', RAW), win(-4.4, 2.6, 0.6, 0.7, 'shut', RAW)], o)
  wall(b, right(X), -Z1, -Z0, 0, H, [win(-1.9, 2.6, 0.6, 0.7, 'lattice', RAW), win(3.1, 2.6, 0.6, 0.7, 'open', P.teal)], o); wall(b, left(-X), Z0, Z1, 0, H, [win(-2.8, 2.6, 0.6, 0.7, 'ajar', P.teal), win(1.9, 2.6, 0.6, 0.7, 'lattice', RAW)], o)
  ring(b, O, R, I, H - 0.42 * S, H + S, 3.72); rim(b, I, 3.72, { spouts: [3, 3] }); eaves(b, -X, X, Z0, Z1, H - 0.1, 0.42, 'fblr')
  hall(b, [-5.4, 4.6, -4.5, 2], I, 1.05, 3.4, [-1.45, 1.45, -2.35, 0.2], { gate: [D - DW / 2, D + DW / 2, DT] })
  fauces(b, D, DW, Z1, 2, 0.24, 1.05, DT)
  // ancestors, doors, the marble table and the strongbox
  const w = front(-4.5); ancestor(b, w, D, 1.75, 1.15); ancestor(b, w, -2.9, 1.95, 0.95, 1); ancestor(b, w, 2.9, 1.95, 0.95, 2); doorway(b, w, 0, 1.05, 1.6, 2.05, 0x2f7f8c)
  if (b.fine) { doorway(b, left(4.6), -2.6, 1.05, 1, 1.95); doorway(b, left(4.6), 0, 1.05, 1, 1.95, OCHRE); doorway(b, right(-5.4), 2.6, 1.05, 1, 1.95, RED); b.box(0, 1.85, -2.98, 1.5, 0.12, 0.62, MARBLE, 'fblrtd'); for (const s of both) b.box(s * 0.55, 1.05, -2.98, 0.16, 0.8, 0.5, MARBLE, 'fblr'); b.at(0.3, 1.97, -2.98, () => b.lathe([[0.08, 0], [0.17, 0.2], [0.06, 0.42], [0.1, 0.5]], 6, C.bronze)); b.box(3.6, 1.05, -2.4, 0.6, 0.6, 1, C.bronze); b.at(-3.3, 1.05, 0.9, () => { b.lathe([[0.2, 0], [0.27, 0.36], [0, 0.34]], 6, P.clay) }); tuft(b, -3.3, 1.35, 0.9, 0.36, 0.7, P.leaf) }
  portal(b, D, DW, Z1, 0.24, DT, { gable: 0 }); step(b, D, Z1 + 0.34, DW + 1.5, 0.7, 0.13); step(b, D, Z1 + 0.16, DW + 0.5, 0.34, 0.24)
  seat(b, 4.2, Z1, 3.4); for (const s of both) laurel(b, D + s * 1.5, Z1 + 0.42, 0.85)
  awn(b, 0, Z1, 3.7, 3.4, 1.3, 0.5)
  wallLamp(b, -2.35, 2.75, Z1); lamp(b, 0, 2.3, Z1 - 0.8, 3.8, 0, 0); lamp(b, -3.4, 2.7, -1, 4.2, 0, 0); lamp(b, 3.2, 2.7, -1, 4.2, 0, 0); lamp(b, 0, 2.9, -2.9, 2.6, 1, 0); lamp(b, D, 2.7, 3, 2.4, 0, 0)
  if (b.level) amphora(b, 2.2, 0, Z1 + 0.3, 0.9, P.clayPale)
  patch(b, back(Z0), 0.9, 1.9, 1.3, 1); patch(b, back(Z0), -5.45, 1.9, 1, 0.8, 'mend'); patch(b, back(Z0), -2.9, 1.3, 0.5, 2.3, 'crack'); patch(b, right(X), 0.7, 2, 1.7, 1.2); patch(b, left(-X), -0.4, 2.1, 1.6, 1.2, 'mend'); patch(b, left(-X), -4.6, 1.8, 1.1, 0.9); patch(b, front(Z1), 5.6, 3.55, 0.8, 0.5, 'mend')
  pipe(b, X + 0.1, 3.7, 3.9); pipe(b, -X - 0.1, -4.9, 3.9)
  stucco(b, front(Z1), -2.7, X - 0.05, 3.5, 4.02)
  // the kitchen's smoke hole, with its own little roof; a cat on the warm ridge, a pair of doves by the water
  if (b.level) b.at(3.9, H + S - 0.1, Z0 + 1, () => { b.box(0, 0, 0, 1.05, 0.62, 0.62, 0x4a2a1e, 'fblr'); for (const s of both) for (const t of both) b.box(s * 0.5, 0, t * 0.3, 0.1, 0.64, 0.1, P.wood, b.fine ? 'fblr' : 'f'); b.flag(2, () => { for (const t of both) b.at(0, 0.86, 0, () => b.box(0, -0.08, t * 0.32, 1.35, 0.09, 0.7, t > 0 ? 0xe37c47 : 0xcf5935, 'fblrtd'), 0, 1, t * 0.42) }) })
  if (b.fine) { cat(b, -1.5, H + S + 0.3, Z1 - 1, 0.5); for (const [x, z, a] of [[-0.5, I[2], 0.4], [0.1, I[2], -0.5]]) b.at(x, 4.12, z + 0.02, () => { b.lathe([[0, -0.2], [0.1, -0.04], [0.09, 0.08], [0, 0.24]], 5, [0xf6ead8, 0xe4d8c8, 0xc8bcb0], 0); b.blob(0.0, 0.24, 0.06, 0.07, 0.07, 0.07, 0xf6ead8, 4) }, a) }
}

// ------------------------------------------------------------ 2. the old house: a front of great stone blocks, a tiny light-well, a loft over the rooms behind
function old(b) {
  const X = 4.35, Z1 = 4.15, ZM = -1.7, Z0 = -5.5, H = 4.2, T = 6.2, I = [-1.7, 1.7, -1.35, 1.65]
  const g = [shop(0, 3, 0.12, 2.5, 4), door(-3.05, 1.2, 0.22, 2.75, TUFA), win(2.95, 2.5, 0.45, 0.65, 'lattice', RAW)], block = { color: (i) => [0xcdb084, 0xbf9f74, 0xc9a77a][i % 3], vary: 0.08, joint: 0.045, sunk: 0.05, rough: 0.03, jointShade: 0.6 }
  wall(b, front(Z1), -X, X, 0, H, g, { color: dim(0xc9ab7e, 0.95), keep: 1, flag: 0 })
  if (b.fine) stones(b, [(u, v, h) => [u, v, Z1 + 0.05 + h], 2 * X], rowsOf(0, H - 0.05, 0.6), 1.35, block, [[-1.75, 1.75, 0, 2.94], [-3.95, -2.15, 0, 3.3], [2.6, 3.3, 2.3, 3.35]])
  else if (b.level) for (const v of rowsOf(0, H, 0.84).slice(1, -1)) for (const [a, c] of v < 3 ? [[-X, -3.95], [-2.15, -1.8], [1.8, X]] : [[-X, X]]) plate(b, front(Z1), a, c, v - 0.03, v + 0.03, 0x927450, 0.02)
  for (const [m, a, c, hs] of [[right(X), -Z1, -ZM, [win(-1.6, 2.5, 0.55, 0.7, 'lattice', RAW)]], [left(-X), ZM, Z1, [win(0.6, 2.5, 0.55, 0.7, 'shut', RAW)]]]) wall(b, m, a, c, 0, H, hs, { dado: P.ochre })
  const up2 = (a) => win(a, 4.55, 0.6, 0.8, 'open', GREEN)
  wall(b, right(X), -ZM, -Z0, 0, T, [win(3.4, 2.1, 0.55, 0.7, 'lattice', RAW), up2(3.6)], { dado: P.ochre }); wall(b, left(-X), Z0, ZM, 0, T, [win(-3.7, 2.1, 0.55, 0.7, 'lattice', RAW), up2(-3.6)], { dado: P.ochre })
  wall(b, back(Z0), -X, X, 0, T, [door(-2.2, 1.1, 0.12, 2.3), win(1.6, 2.1, 0.6, 0.7, 'shut', RAW), win(-2.2, 4.5, 0.65, 0.85, 'open', GREEN), win(2.2, 4.5, 0.65, 0.85, 'half', GREEN)], { dado: P.ochre })
  wall(b, front(ZM), -X, X, 3.7, T, [win(-2.75, 5.1, 0.8, 0.72, 'open', GREEN), win(0, 5.1, 0.8, 0.72, 'ajar', GREEN, { pot: 1 }), win(2.75, 5.1, 0.8, 0.72, 'half', GREEN)], { keep: 1 })
  pitched(b, 0, (Z0 + ZM) / 2, 2 * X, ZM - Z0, T, { rise: 0.42, out: 0.36, end: 0.38, pitch: 1.1, row: 1.25 })
  // chains of upright and lying blocks hold the rubble of the side walls together
  if (b.level) for (const [m, us, top] of [[right(X), [-3.9, 0.9], 4], [right(X), [2.2, 5.2], 5.7], [left(-X), [3.9, -0.9], 4], [left(-X), [-2.2, -5.2], 5.7]]) for (const u of us) if (b.fine) for (let i = 0, n = Math.round(top / 0.95); i < n; i++) { const v = (top * i) / n, h = top / n; bar(b, m, u, v + 0.02, u, v + h * 0.62, 0.34, 0.06, b.jit(TUFA, 0.08)); plate(b, m, u - 0.36, u + 0.36, v + h * 0.66, v + h * 0.98, b.jit(TUFA, 0.08), 0.06) } else plate(b, m, u - 0.22, u + 0.22, 0, top, TUFA, 0.05)
  const S = 0.45, O = [-X - 0.38, X + 0.38, ZM, Z1 + 0.38], R = [-X + 0.95, X - 0.95, ZM, Z1 - 0.95]
  ring(b, O, R, I, H - 0.38 * S, H + S * 0.95, 3.7, { outer: 'flr', ridges: 'flr', pitch: 1.05, row: 1.3 }); if (b.level) b.box(0, H + S * 0.95 + 0.06, ZM + 0.06, 2 * R[1], 0.14, 0.12, 0xe7a070, 'ft')
  rim(b, I, 3.7, { spouts: [1, 1], tiles: 0.35 }); eaves(b, -X, X, ZM, Z1, H - 0.1, 0.38, 'flr')
  hall(b, [-3.4, 3.4, -1.65, 2.1], I, 1.15, 3.38, [-0.95, 0.95, -0.9, 0.85], { panel: [OCHRE, 0xb8553a] }); ancestor(b, front(-1.65), 0, 1.75, 1, 1)
  if (b.fine) { b.at(1.6, 1.15, 1.2, () => b.lathe([[0.2, 0], [0.27, 0.36], [0, 0.34]], 6, P.clay)); tuft(b, 1.6, 1.45, 1.2, 0.34, 0.6, P.leaf) }
  // the door's stone lintel, a step, a bench; a vine older than the owner
  if (b.level) b.box(-3.05, 2.99, Z1 + 0.12, 2.15, 0.4, 0.26, 0xd3b58a, 'flrtd'); step(b, -3.05, Z1 + 0.3, 1.9, 0.6, 0.2); seat(b, 3.25, Z1 + 0.04, 2)
  if (b.level) { b.limb([-4.2, 0, Z1 + 0.3], [-4.12, 1.9, Z1 + 0.22], 0.1, 0.07, 0x7a5a38, b.fine ? 5 : 3, false); b.limb([-4.12, 1.9, Z1 + 0.22], [-3.9, 3.6, Z1 + 0.24], 0.07, 0.05, 0x7a5a38, b.fine ? 5 : 3, false) }
  b.sway(0.02, () => { const n = [3, 5, 13][b.level]; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.at(lerp(-4.1, 1.9, t), 3.72 + 0.12 * Math.sin(i * 2.1), Z1 + 0.3, () => b.lathe(b.fine ? [[0, -0.28], [0.34, 0], [0, 0.26]] : [[0.4, -0.2], [0, 0.35]], b.fine ? 5 : 4, b.fine ? b.jit([P.leaf, P.leafDark, 0x8aa04a][i % 3], 0.1) : P.leaf), i, [n > 3 ? 1 : 1.7, 1, 0.8]); if (b.fine && i % 3 === 1) b.at(lerp(-4.1, 1.9, t), 3.3, Z1 + 0.36, () => b.lathe([[0, -0.2], [0.12, 0.12], [0, 0.26]], 4, 0x6a3560)) } })
  if (b.level) amphora(b, 2.05, 0, Z1 + 0.35, 0.95, P.clay)
  // a stork's nest on the warm end of the roof
  if (b.level) { const y = T + 0.42 * 1.9 + 0.2; b.at(3.4, y, -3.6, () => { b.lathe([[0.3, 0], [0.62, 0.22], [0.45, 0.3], [0, 0.18]], b.fine ? 8 : 5, 0x9a7a4a); if (b.fine) { b.limb([0.05, 0.2, 0], [0.05, 0.62, 0], 0.03, 0.03, 0xc4452a, 3, false); b.at(0, 0.8, 0, () => b.lathe([[0, -0.42], [0.2, -0.1], [0.17, 0.16], [0, 0.34]], 6, [INK, 0xfff6e0, 0xfff6e0]), 0, 1, 0, -1.1); b.limb([0.28, 0.92, 0], [0.36, 1.35, 0], 0.07, 0.05, 0xfff6e0, 5, false); b.blob(0.38, 1.4, 0, 0.1, 0.1, 0.09, 0xfff6e0, 5); b.limb([0.44, 1.4, 0], [0.82, 1.3, 0], 0.035, 0.012, 0xc4452a, 3) } }) }
  wallLamp(b, -2.02, 2.7, Z1 + 0.06); lamp(b, 0, 2.2, Z1 - 0.8, 3.8, 0, 0); lamp(b, 1.8, 2.9, 0, 3.8, 0, 0); lamp(b, -1.8, 2.9, 0, 3.8, 1, 0)
  patch(b, right(X), -2.9, 1.9, 1.1, 1.1); patch(b, right(X), 4.4, 3.6, 1, 0.8, 'mend'); patch(b, left(-X), 2.6, 1.9, 1.2, 1.1); patch(b, left(-X), -3, 3.6, 1.1, 0.8); patch(b, back(Z0), 0, 3.7, 1.5, 0.9); patch(b, back(Z0), 3.5, 2.2, 0.5, 2, 'crack')
}

// ------------------------------------------------------------ 3. the richer one: hall in front, an open gallery upstairs, a walled garden beside it
function garden(b) {
  const X0 = -6.4, X1 = 2.3, G = 6.6, Z0 = -5.55, ZM = -2.35, Z1 = 4.2, H = 4.25, T = 6.35, D = -4.3, DW = 1.55, DT = 2.95, cx = (X0 + X1) / 2, o = { dado: 0x2c5566, line: C.gold }
  const O = [X0 - 0.4, X1 + 0.4, ZM, Z1 + 0.4], R = [X0 + 1, X1 - 1, ZM, Z1 - 1], I = [cx - 1.9, cx + 1.9, -1.65, 1.5], S = 0.42
  wall(b, front(Z1), X0, D - DW / 2, 0, H, [], o); wall(b, front(Z1), D - DW / 2, D + DW / 2, DT, H); wall(b, front(Z1), D + DW / 2, X1, 0, H, [shop(0, 3, 0.12, 2.55, 3)], o)
  wall(b, left(X0), ZM, Z1, 0, H, [win(1.6, 2.6, 0.6, 0.7, 'open', P.teal)], o); wall(b, left(X0), Z0, ZM, 0, T, [win(-4, 2.3, 0.6, 0.7, 'lattice', RAW), win(-4, 4.7, 0.7, 0.95, 'open', P.teal)], o)
  wall(b, back(Z0), -X1, -X0, 0, T, [door(4.4, 1.1, 0.12, 2.3), win(0.6, 2.2, 0.6, 0.7, 'lattice', RAW), win(-0.9, 4.7, 0.7, 0.95, 'half', P.teal), win(1.9, 4.7, 0.7, 0.95, 'open', P.teal), win(4.7, 4.7, 0.7, 0.95, 'shut', P.teal)], o)
  wall(b, right(X1), -Z1, -ZM, 0, H, [door(0.2, 1.4, 0.12, 2.5), win(-2.5, 1.6, 1, 1.1, 'open', P.teal)], o); wall(b, right(X1), -ZM, -Z0, 0, T, [win(4, 4.7, 0.7, 0.95, 'open', P.teal)], o)
  ring(b, O, R, I, H - 0.4 * S, H + S, 3.72, { outer: 'flr', ridges: 'flr' }); rim(b, I, 3.72, { spouts: [3, 2] }); eaves(b, X0, X1, ZM, Z1, H - 0.1, 0.4, 'flr')
  hall(b, [-5.4, 1.6, ZM + 0.05, 2.05], I, 1.05, 3.4, [cx - 0.95, cx + 0.95, -1.15, 0.35], { gate: [D - DW / 2, D + DW / 2, DT], panel: [0x9c2f22, 0x24303c, OCHRE] }); fauces(b, D, DW, Z1, 2.05, 0.24, 1.05, DT, { wallCol: 0xd9e0cc, foot: 0x2c5566, leaf: 0x5d2c1c })
  { const w = front(ZM + 0.05); ancestor(b, w, D, 1.75, 1.15); ancestor(b, w, 0.35, 1.9, 1, 1); doorway(b, w, cx + 0.25, 1.05, 1.5, 2.05, 0xf3dcae) }
  portal(b, D, DW, Z1, 0.24, DT, { gable: 0.42, color: 0xe0cba2, frieze: 0x2c5566 }); step(b, D, Z1 + 0.34, DW + 1.5, 0.7, 0.13); step(b, D, Z1 + 0.16, DW + 0.5, 0.34, 0.24); for (const s of both) laurel(b, D + s * 1.5, Z1 + 0.42, 0.85)
  // upstairs: rooms behind an open gallery of little columns, looking over the skylight
  const yG = 4.78, zi = ZM - 1.05
  b.flag(1, () => { plate(b, front(ZM), X0, X1, H - 0.6, yG, P.plaster); for (const s of both) { const x = s < 0 ? X0 + 0.16 : X1 - 0.16; if (b.level) b.quad(...(s < 0 ? [[x, yG, ZM], [x, yG, zi], [x, T, zi], [x, T, ZM]] : [[x, yG, zi], [x, yG, ZM], [x, T, ZM], [x, T, zi]]), P.plaster) } })
  b.quad([X0, yG, ZM], [X1, yG, ZM], [X1, yG, zi], [X0, yG, zi], P.plank); if (b.level) b.quad([X0, T, zi], [X1, T, zi], [X1, T, ZM], [X0, T, ZM], P.pale)
  b.lit(0.5, () => painted(b, front(zi), X0 + 0.1, X1 - 0.1, yG, T, { panel: [0xb8442c, 0xe6b45a], wide: 1.45 })); for (const u of [-4.9, -2.1, 0.7]) doorway(b, front(zi), u, yG, 0.85, 1.35)
  for (let i = 0; i < 6; i += b.level ? 1 : 2) { const x = lerp(X0 + 0.22, X1 - 0.22, i / 5); column(b, x, yG, ZM - 0.2, T - yG - 0.2, 0.15, { low: MARBLE, round: 6 }) }
  b.box(cx, T - 0.22, ZM - 0.18, X1 - X0, 0.24, 0.34, 0xe7c890, b.level ? 'fblrd' : 'f'); if (b.level) b.box(cx, yG, ZM - 0.02, X1 - X0, 0.1, 0.16, MARBLE, 'ft')
  if (b.fine) for (let i = 0; i < 5; i++) { const a = lerp(X0 + 0.22, X1 - 0.22, i / 5) + 0.16, c = lerp(X0 + 0.22, X1 - 0.22, (i + 1) / 5) - 0.16, m = front(ZM - 0.12); bar(b, m, a, yG + 0.68, c, yG + 0.68, 0.08, 0.05, P.wood); if (b.fine) for (const t of [1, -1]) b.both(() => bar(b, m, t > 0 ? a : c, yG + 0.12, t > 0 ? c : a, yG + 0.64, 0.05, 0.02 * t, P.pale, 0.02 * t - 0.02)) }
  pitched(b, cx, (Z0 + ZM) / 2, X1 - X0, ZM - Z0, T, { rise: 0.46, out: 0.36, end: 0.36, pitch: 1.2, row: 1.45 })
  // the garden: walls with tiles on them, a painted one behind a porch of columns
  const W = 2.75, GF = Z1 - 0.15, t = 0.28, gx = (X1 + G) / 2, PZ = -3.2, bk = -5.4
  b.flag(1, () => { b.box((X1 + G) / 2, 0, GF - t / 2, G - X1, W, t, P.plaster, b.level ? 'fbr' : 'fb'); b.box(G - t / 2, 0, (GF + PZ) / 2, t, W, GF - PZ, P.plaster, b.level ? 'lr' : 'lr') ; b.box(G - t / 2, 0, (PZ + bk) / 2, t, 3.12, PZ - bk, P.plaster, b.level ? 'flr' : 'r'); b.box(gx, 0, bk + 0.02, G - X1, 3.9, t, P.plaster, b.level ? 'fbr' : 'b') })
  coping(b, gx + 0.05, GF - t / 2, G - X1 - 0.1, t, W); coping(b, G - t / 2, (GF + PZ) / 2 - 0.1, t, GF - PZ - 0.35, W)
  if (!b.level) plate(b, front(GF), X1, G, 0, 1.1, 0x2c5566, 0.03, 0.75)
  for (const [m, a, c] of [[front(GF), X1, G], [right(G), -GF, -bk], [back(bk - t / 2 + 0.02), -G, -X1]]) if (b.level) { plate(b, m, a - 0.03, c + 0.03, 0, 1.1, 0x2c5566, 0.03, 0.75); if (b.fine) plate(b, m, a - 0.03, c + 0.03, 1.1, 1.19, C.gold, 0.035) }
  mural(b, front(bk + t / 2 + 0.03), X1 + 0.02, G - t, 0.3, 3.1); if (b.fine) mural(b, left(G - t), PZ + 0.3, GF - t, 0.3, 2.5); else plate(b, left(G - t), PZ + 0.3, GF - t, 0, 2.5, 0x86b0a4, 0.02)
  b.box(gx - t / 2, 0, (PZ + bk) / 2 + 0.1, G - X1 - t, 0.22, PZ - bk, 0xe6cfa4, 'ft')
  for (let i = 0; i < 4; i += b.level ? 1 : 3) column(b, lerp(X1 + 0.38, G - t - 0.32, i / 3), 0.22, PZ - 0.2, 2.62, 0.2, { round: 8 })
  b.box(gx - t / 2, 2.84, PZ - 0.2, G - X1 - t, 0.3, 0.36, 0xe7c890, b.level ? 'fbd' : 'f'); if (b.fine) plate(b, front(PZ - 0.02), X1, G - t, 2.94, 3.04, RED, 0.01)
  slope(b, (u, s, h) => [lerp(X1 + 0.02, G + 0.12, u), 3.1 + 0.9 * s + h, lerp(PZ + 0.32, bk - 0.2, s)], G - X1, 2.6, { pitch: 1.1, row: 1.3 }); b.flag(1, () => b.both(() => b.tri([G, 3.1, PZ], [G, 3.9, bk], [G, 3.1, bk], P.plaster)))
  if (b.level) b.quad([X1, 0.03, GF - t], [G - t, 0.03, GF - t], [G - t, 0.03, PZ], [X1, 0.03, PZ], 0xcdae78)
  { const x = 4.6, z = -0.7, l = 2.2, w = 1.15; b.box(x, 0, z, w + 0.4, 0.3, l + 0.4, MARBLE, b.level ? 'fblrt' : 't'); b.lit(0.4, () => b.quad([x - w / 2, 0.31, z + l / 2], [x + w / 2, 0.31, z + l / 2], [x + w / 2, 0.31, z - l / 2], [x - w / 2, 0.31, z - l / 2], WATER))
    if (b.fine) b.at(x, 0.3, z - l / 2 - 0.02, () => { b.box(0, 0, 0, 0.42, 0.5, 0.34, MARBLE); b.lathe([[0.16, 0.5], [0.2, 0.8], [0.1, 1.05], [0.13, 1.22], [0, 1.36]], 6, C.bronze) }) }
  for (const [x, z, w, d] of [[2.75, -0.8, 0.5, 3.6], [6, -0.5, 0.5, 4.2], [4.5, 1.2, 1.9, 0.45]]) hedge(b, x, z, w, d)
  cypress(b, 5.7, 3, 4.6); fig(b, 3.45, 2.6, 3.5, 0.95); if (b.fine) for (const [x, z] of [[3.3, -2.7], [5.9, -2.7]]) { b.at(x, 0, z, () => b.lathe([[0.17, 0], [0.24, 0.32], [0, 0.3]], 6, P.clay)); tuft(b, x, 0.28, z, 0.3, 0.55, 0xd8493a) }
  if (b.level) seat(b, 4.3, GF, 2.6)
  awn(b, 0, Z1, 3.5, 3.4, 1.3, 0.5); wallLamp(b, -2.35, 2.75, Z1); lamp(b, 0, 2.3, Z1 - 0.8, 3.8, 0, 0); lamp(b, -4.6, 2.7, 0, 3.8, 0, 0); lamp(b, 0.4, 2.7, 0, 3.8, 0, 0); lamp(b, D, 2.7, 3, 2.4, 0, 0); lamp(b, cx, 6, zi + 0.6, 3, 1, 0); lamp(b, 4.4, 2.4, -4.2, 4, 1, 2.6)
  if (b.level) amphora(b, 2.05, 0, Z1 + 0.3, 0.9)
  patch(b, back(Z0), 2.4, 3.5, 1.4, 0.9); if (b.fine) patch(b, left(X0), -0.6, 2, 1.5, 1.1), patch(b, back(Z0), -1.2, 2.9, 1.2, 0.9, 'mend'), patch(b, left(X0), -3, 3.7, 1.1, 0.8, 'mend'), patch(b, back(bk - t / 2 + 0.02), -4.5, 2.2, 1.6, 1.1), patch(b, right(G), 0.8, 1.9, 1.5, 0.9, 'mend')
  pipe(b, X0 - 0.1, 3.7, 3.9)
}

// ------------------------------------------------------------ 4. the great house: two shops, a tall door, the hall, the master's room, a garden court of 24 columns
function grand(b) {
  const X = 6.9, FZ = 10.6, W = 12.85, H = 5.9, DW = 2.3, DT = 4.3, Y = 1.15, o = { dado: P.wine, line: C.gold, sh: 1.25 }
  const I = [-3.1, 3.1, 1.95, 7.3], O = [-X - 0.45, X + 0.45, -0.45, FZ + 0.45], R = [-X + 1.2, X - 1.2, 1.2, FZ - 1.2], S = 0.46, WZ = 9.9
  // the front: door in the middle, a shop each side
  for (const s of both) { const u = s * 4.55; wall(b, front(FZ), s < 0 ? -X : DW / 2, s < 0 ? -DW / 2 : X, 0, H, [shop(u, 3, 0.12, 2.7, s < 0 ? 3 : 0), win(u, 3.95, 0.8, 0.62, s < 0 ? 'open' : 'ajar', P.teal)], o); for (const [a, c] of [[2.62, 2.95], [6.15, 6.9]]) pier(b, front(FZ), s < 0 ? -c : a, s < 0 ? -a : c, 0, 3.3, TUFA, 0.08); awn(b, u, FZ, 3.3, 3.55, 1.15, 0.45); lamp(b, u, 2.3, FZ - 0.8, 3.8, 0, 0) }
  wall(b, front(FZ), -DW / 2, DW / 2, DT, H)
  for (const m of [[right(X), -FZ, 0], [left(-X), 0, FZ]]) { wall(b, m[0], m[1], m[2], 3.4, H); wall(b, m[0], m[1] < -1 ? -FZ : WZ, m[1] < -1 ? -WZ : FZ, 0, 3.4, [], o) }
  wall(b, back(0), -X, -2, 0, H); wall(b, back(0), 2, X, 0, H); wall(b, back(0), -2, 2, 3.4, H)
  ring(b, O, R, I, H - 0.45 * S, H + 1.2 * S, 4.75, { pitch: 1.25, row: 1.6 }); rim(b, I, 4.75, { spouts: [4, 3], tiles: 0.8 }); eaves(b, -X, X, 0, FZ, H - 0.1, 0.45, 'fblr', 1.75)
  // the way in, the hall on four columns, and straight through the master's room to the garden
  for (const s of both) stucco(b, front(FZ), s < 0 ? -X + 0.03 : 2.35, s < 0 ? -2.35 : X - 0.03, 4.85, 5.65, 2, 1.25)
  fauces(b, 0, DW, FZ, 8.4, 0.3, Y, DT, { foot: 0x7c2320, wallCol: 0xe6b053 }); portal(b, 0, DW, FZ, 0.3, DT, { t: 0.55, color: 0xdcc59a, gable: 0.72 })
  step(b, 0, FZ + 0.55, 4.6, 1.1, 0.15); step(b, 0, FZ + 0.32, 3.7, 0.64, 0.3)
  if (b.fine) { const L = 0.3, m = (u, v) => [u, 0.16, FZ + 1.04 - v]; const st = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = (-dy / l) * 0.035, ny = (dx / l) * 0.035; b.both(() => b.quad(m(p[0] - nx, p[1] - ny), m(q[0] - nx, q[1] - ny), m(q[0] + nx, q[1] + ny), m(p[0] + nx, p[1] + ny), RED)) }
    for (const [i, g] of [[[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.25, 0.42, 0.75, 0.42]], [[0, 1, 0.5, 0], [0.5, 0, 1, 1]], [[0, 0, 0, 1], [0, 0, 0.9, 0], [0, 0.5, 0.75, 0.5], [0, 1, 0.9, 1]]].entries()) for (const [a, c, d, e] of g) st([-1.05 + i * 0.58 + a * 0.36, 0.06 + c * L], [-1.05 + i * 0.58 + d * 0.36, 0.06 + e * L]) } // HAVE, "greetings", at the House of the Faun's door
  hall(b, [-5.6, 5.6, 1, 8.4], I, Y, 4.42, [-1.7, 1.7, 3.35, 5.85], { gate: [-DW / 2, DW / 2, DT - 0.25], tab: [-2, 2, 3.55], panel: [0x9c2f22, 0x24303c, OCHRE] })
  if (b.level) for (const x of both) for (const z of [2.45, 6.8]) column(b, x * 2.6, Y, z, 3.28, 0.27, { low: 0xf0e0bd })
  { const w = front(1); for (const s of both) { ancestor(b, w, s * 2.85, 2, 1.1, s + 1); ancestor(b, w, s * 4.2, 2, 1.1, s + 2) } if (b.fine) for (const s of both) for (const z of [2.6, 5]) doorway(b, s > 0 ? left(5.6) : right(-5.6), s > 0 ? z : -z, Y, 1.1, 2.2, s > 0 ? RED : 0x2f7f8c) }
  b.lit(0.5, () => { b.quad([-2, Y, 1], [2, Y, 1], [2, Y, 0], [-2, Y, 0], 0xe9c98c); if (!b.level) return; plate(b, right(-2), -1, 0, Y, 3.55, up(RED)); plate(b, left(2), 0, 1, Y, 3.55, up(RED)); b.quad([-2, 3.5, 0], [2, 3.5, 0], [2, 3.5, 1], [-2, 3.5, 1], 0x7a4229) })
  if (b.fine) { b.box(0, Y + 0.78, 2.75, 1.8, 0.13, 0.7, MARBLE, 'fblrtd'); for (const s of both) b.box(s * 0.65, Y, 2.75, 0.2, 0.78, 0.56, MARBLE, 'fblr'); b.at(0, Y + 0.3, 4.6, () => { b.lathe([[0.3, -0.2], [0.24, 0.16], [0.13, 0.3], [0.19, 0.62], [0.1, 0.92], [0.12, 1.05], [0, 1.18]], 7, C.bronze); for (const s of both) b.limb([s * 0.13, 0.8, 0], [s * 0.36, 1.22, 0.06], 0.05, 0.03, C.bronze, 4, false) }) } // a dancing bronze in the pool
  // the wings: bedrooms, stores and kitchen, blank to the street
  for (const s of both) {
    const F = s > 0 ? right(W) : left(-W), T0 = 5.6
    wall(b, front(WZ), s < 0 ? -W : X, s < 0 ? -X : W, 0, 4, [win(s * 9.9, 2.6, 0.7, 0.75, 'lattice', RAW)], o)
    const zb = s < 0 ? T0 : 0
    wall(b, F, s > 0 ? -WZ : zb, s > 0 ? -zb : WZ, 0, 4, s > 0 ? [win(-7.6, 2.6, 0.7, 0.75, 'open', P.teal), door(-4.4, 1.2, 0.12, 2.4), win(-1.6, 2.6, 0.7, 0.75, 'lattice', RAW)] : [win(7.7, 2.6, 0.7, 0.75, 'half', P.teal)], o)
    if (s < 0) b.at(s * (X + W) / 2, 0, (zb + WZ) / 2, () => lean(b, 0, 0, WZ - zb, W - X, 4, 0.2, { out: 0.42, pitch: 1.25 }), (s * pi) / 2)
    if (s < 0) continue
    // on the right a second, smaller hall with its own skylight, for the family
    const J = [8.45, 10.85, 3.1, 6.7]
    ring(b, [X, W + 0.42, 0, WZ + 0.42], [X, W - 1, 0, WZ - 1], J, 3.85, 4.5, 3.6, { outer: 'fr', ridges: 'fr', pitch: 1.25, row: 1.5 }); rim(b, J, 3.6, { spouts: [2, 2], tiles: 0.7 }); eaves(b, X, W, 0, WZ, 3.9, 0.42, 'fr', 1.75)
    b.box(X + 0.05, 4.42, WZ / 2, 0.1, 0.24, WZ - 0.6, 0xe7a070, 'rt')
    hall(b, [7.2, 12.4, 1.9, 8.2], J, 1.05, 3.28, [9, 10.3, 3.85, 5.85], { panel: [0x2f6f74, OCHRE] }); lamp(b, 8, 2.6, 4.6, 3.4, 0, 0); lamp(b, 11.6, 2.6, 4.6, 3.4, 0, 0)
  }
  // an upper dining room over the left wing, open to the evening
  { const a = -W, c = -X + 0.02, z0 = 0, z1 = 5.6, T = 7.0, cx = (a + c) / 2, w = c - a
    wall(b, left(a), z0, z1, 0, T, [win(2.8, 2.6, 0.7, 0.75, 'lattice', RAW), win(1.6, 5, 0.8, 1.05, 'open', P.teal), win(3.9, 5, 0.8, 1.05, 'open', P.teal)], o); wall(b, right(c), -z1, -z0, 4.4, T); wall(b, back(z0), -c, -a, 3.6, T, [win(9.9, 4.95, 1, 1.1, 'open', P.teal), win(8, 4.95, 0.8, 1.05, 'half', P.teal), win(11.8, 4.95, 0.8, 1.05, 'open', P.teal)], { keep: 1 })
    wall(b, front(z1), a, c, 3.9, 5.15); b.lit(0.6, () => painted(b, front(z1 - 0.9), a, c, 5, T, { panel: [0xb8442c, 0x2c5566] })); b.quad([a, 5.15, z1], [c, 5.15, z1], [c, 5.15, z1 - 0.9], [a, 5.15, z1 - 0.9], P.plank)
    for (let i = 0; i < 5; i++) column(b, lerp(a + 0.22, c - 0.22, i / 4), 5.15, z1 - 0.2, T - 5.35, 0.15, { low: MARBLE, round: 6 }); b.box(cx, T - 0.22, z1 - 0.18, w, 0.24, 0.34, 0xe7c890, b.level ? 'fblrd' : 'f')
    if (b.level) { b.flag(1, () => { b.both(() => { for (const x of [a + 0.02, c - 0.02]) b.quad([x, 5.15, z1 - 0.9], [x, 5.15, z1 - 0.5], [x, T, z1 - 0.5], [x, T, z1 - 0.9], P.plaster) }) }); b.quad([a, T, z1 - 0.9], [c, T, z1 - 0.9], [c, T, z1], [a, T, z1], P.pale); const m = front(z1 - 0.14); bar(b, m, a + 0.2, 5.82, c - 0.2, 5.82, 0.08, 0.05, P.wood) }
    pitched(b, cx, (z0 + z1) / 2, w, z1 - z0, T, { rise: 0.36, out: 0.42, end: 0.4, pitch: 1.15, row: 1.4 }); lamp(b, cx, 6.5, z1 - 0.45, 3, 1, 0) }
  // the garden court
  const BZ = -11.45, wt = 0.35, top = 4.55, ys = 0.35, q = [-9.9, 9.9, -8.75, -2.55], ye = 3.42
  wall(b, right(W), 0, -BZ, 0, top, [win(3.4, 2.6, 0.7, 0.75, 'lattice', RAW)], o); wall(b, left(-W), BZ, 0, 0, top, [win(-7.9, 2.6, 0.7, 0.75, 'lattice', RAW)], o); wall(b, back(BZ), -W, W, 0, top, [door(8.6, 1.3, 0.12, 2.5), win(3.4, 2.7, 0.7, 0.75, 'lattice', RAW), win(-7.4, 2.7, 0.7, 0.75, 'lattice', RAW)], o)
  ring(b, [0, 0, 0, 0], [-W + 0.1, W - 0.1, BZ + 0.1, -0.02], q, 0, top + 0.06, ye + 0.28, { outer: '', ridges: 'blr', pitch: 1.25, row: 1.6 })
  if (b.level) for (const x of both) b.quad(...(x > 0 ? [[W - 0.1, ye + 0.1, BZ], [W - 0.1, ye + 0.1, 0], [q[1], ye + 0.1, 0], [q[1], ye + 0.1, BZ]] : [[q[0], ye + 0.1, BZ], [q[0], ye + 0.1, 0], [-W + 0.1, ye + 0.1, 0], [-W + 0.1, ye + 0.1, BZ]]).reverse(), 0x9a6238)
  if (b.level) for (const [z0, z1] of [[BZ, q[2]], [q[3], 0]]) b.quad([q[0], ye + 0.1, z0], [q[1], ye + 0.1, z0], [q[1], ye + 0.1, z1], [q[0], ye + 0.1, z1], 0x9a6238)
  if (b.level) for (let i = 0; i < 3; i++) b.box(0, ys, -0.2 - i * 0.4, 4 + i * 0.3, 0.6 - i * 0.2, 0.4, MARBLE, b.fine ? 'flrt' : 'ft') // down from the master's room
  // walks, the beam and the columns: ten along, four across, corners shared, so 24, with a gap on the line from the front door
  { const [x0, x1, z0, z1] = q, walk = 0xe6cfa4, e = 0.3
    for (const [a, c, d, f] of [[-W + wt, W - wt, BZ + wt, z0 + e], [-W + wt, W - wt, z1 - e, 0], [-W + wt, x0 + e, z0 + e, z1 - e], [x1 - e, W - wt, z0 + e, z1 - e]]) b.box((a + c) / 2, 0, (d + f) / 2, c - a, ys, f - d, walk, b.level ? 'fblrt' : 't')
    for (const z of [z0, z1]) b.box(0, ye, z, x1 - x0 + 0.4, 0.34, 0.4, 0xe7c890, b.level ? 'fblrd' : z < -5 ? 'f' : 'b'); for (const x of [x0, x1]) b.box(x, ye, (z0 + z1) / 2, 0.4, 0.34, z1 - z0 - 0.4, 0xe7c890, b.level ? 'lrd' : 'lr')
    if (b.level) { for (const [m, a, c] of [[front(z0 + 0.2), x0 + 0.2, x1 - 0.2], [back(z1 - 0.2), -x1 + 0.2, -x0 - 0.2], [right(x0 + 0.2), -z1 + 0.2, -z0 - 0.2], [left(x1 - 0.2), z0 + 0.2, z1 - 0.2]]) plate(b, m, a, c, ye + 0.1, ye + 0.22, RED, 0.012) }
    for (let i = 0; i < 10; i++) for (const z of [z0, z1]) if (b.level || i % 3 === 0) column(b, lerp(x0, x1, i / 9), ys, z, ye - ys, 0.29); for (const x of [x0, x1]) for (const i of [1, 2]) column(b, x, ys, lerp(z0, z1, i / 3), ye - ys, 0.29)
    // inside faces of the court's walls: painted gardens behind, plain panels at the sides
    mural(b, front(BZ + wt), -W + wt, W - wt, ys, 3.5); b.lit(0.4, () => { painted(b, right(-W + wt), 0, -BZ - wt, ys, 3.5, { panel: [OCHRE, RED], wide: 2 }); painted(b, left(W - wt), BZ + wt, 0, ys, 3.5, { panel: [OCHRE, RED], wide: 2 }); for (const s of both) painted(b, back(-0.03), s < 0 ? -W + wt : 2, s < 0 ? -2 : W - wt, ys, 3.5, { panel: [OCHRE, RED], wide: 2 }) })
    if (b.level) b.quad([x0, 0.04, z1], [x1, 0.04, z1], [x1, 0.04, z0], [x0, 0.04, z0], 0xb9a566); else b.quad([x0, 0.04, z1], [x1, 0.04, z1], [x1, 0.04, z0], [x0, 0.04, z0], 0x9fa55a)
    const cz = (z0 + z1) / 2, pw = 7.4, pd = 1.7
    b.box(0, 0, cz, pw + 0.6, 0.38, pd + 0.6, MARBLE, b.level ? 'fblrt' : 't'); b.lit(0.4, () => { b.quad([-pw / 2, 0.39, cz + pd / 2], [pw / 2, 0.39, cz + pd / 2], [pw / 2, 0.39, cz - pd / 2], [-pw / 2, 0.39, cz - pd / 2], WATER); if (b.fine) for (const [u, v, l] of [[-2.4, 0.3, 0.8], [1.2, -0.35, 1.1], [2.7, 0.3, 0.5], [-0.6, 0.05, 0.6]]) b.quad([u - l, 0.4, cz + v + 0.05], [u + l * 0.8, 0.4, cz + v + 0.05], [u + l, 0.4, cz + v - 0.05], [u - l * 0.7, 0.4, cz + v - 0.05], 0x8fd6d2) })
    if (b.fine) for (const [u, v, a] of [[-1.7, -0.2, 0.4], [-2.9, -0.3, 2.2], [1.9, 0.35, 1.2]]) b.at(u, 0.41, cz + v, () => { b.both(() => { b.quad([-0.2, 0, 0], [0, 0, 0.08], [0.2, 0, 0], [0, 0, -0.08], 0xe8652a); b.tri([-0.18, 0, 0], [-0.32, 0, 0.09], [-0.32, 0, -0.09], 0xe8652a) }) }, a) // fish
    for (const s of both) { hedge(b, s * 5.2, cz + 1.95, 6.6, 0.5); hedge(b, s * 5.2, cz - 1.95, 6.6, 0.5); if (b.level) b.at(s * 4.75, 0, cz, () => { b.box(0, 0, 0, 0.6, 0.75, 0.6, MARBLE); b.lathe([[0.2, 0.75], [0.26, 1.15], [0.15, 1.6], [0.09, 1.7], [0.15, 1.88], [0, 2.02]], b.fine ? 7 : 4, s > 0 ? C.bronze : 0xfff2d6); if (b.fine) b.limb([0.18 * s, 1.5, 0.05], [0.42 * s, 1.95, 0.15], 0.06, 0.04, s > 0 ? C.bronze : 0xfff2d6, 4) }) }
    cypress(b, -8.4, cz + 0.2, 5.6); cypress(b, 8.4, cz - 0.3, 5.2); fig(b, -6.3, cz, 4.6, 1.25); fig(b, 6.4, cz + 0.2, 4.1, 1.1) }
  // the street: laurels, benches for the morning callers
  for (const s of both) { laurel(b, s * 2.25, FZ + 0.95, 1); seat(b, s * 9.9, WZ, 4.4) }
  if (b.level) { amphora(b, -6.5, 0, FZ + 0.4, 1); amphora(b, 6.5, 0, FZ + 0.4, 0.95, P.clayPale) }
  for (const s of both) wallLamp(b, s * 2.42, 3.4, FZ + 0.08); lamp(b, 0, 3.6, 9.4, 3.4, 0, 0); lamp(b, -4, 3.4, 4.6, 5, 0, 0); lamp(b, 4, 3.4, 4.6, 5, 0, 0); lamp(b, 0, 3.2, 1.7, 3, 1, 0); for (const x of [-8.6, 0, 8.6]) for (const z of [-1.3, -10]) lamp(b, x, 2.9, z, 3.6, x ? 0 : 1, x ? 0 : 2.6)
  patch(b, back(BZ), 0.4, 2, 2.2, 1.5); patch(b, back(BZ), -4.8, 2.7, 1.6, 1.1, 'mend'); patch(b, back(BZ), -10.3, 1.6, 1.4, 1.1); patch(b, back(BZ), 5.6, 1.3, 0.6, 2.6, 'crack'); patch(b, right(W), 7.6, 2.3, 2, 1.4); patch(b, right(W), 1.2, 1.9, 1.6, 1.1, 'mend'); patch(b, left(-W), -4.2, 2.2, 2, 1.5); patch(b, left(-W), 3, 3.7, 1.4, 0.9, 'mend'); patch(b, front(WZ), 11.7, 2.9, 1.1, 0.9, 'mend'); patch(b, front(WZ), -7.8, 3, 1.1, 0.9)
  pipe(b, W + 0.1, 0.25, 3.7); pipe(b, -W - 0.1, 9.5, 3.7)
}

export default {
  id: 'domus', kind: 'street', name: 'Domus', sub: 'Courtyard townhouse, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Vitruvius describes this roof: beams slope inwards from the walls, and rain runs down to an opening over a pool in the middle of the hall. He calls it Tuscan.' },
    { kind: 'known', text: 'Pliny says old families kept wax faces of their ancestors in the hall, each in its own cupboard, and carried them at funerals.' },
    { kind: 'known', text: 'Vitruvius says ordinary people need no grand hall: they go calling on others. Great men need one, because anybody may walk in uninvited.' },
    { kind: 'known', text: 'Clodius, killed in 52 BC, paid 14,800,000 sesterces for his house, says Pliny. In the hall of another, Scaurus put marble columns 38 Roman feet tall.' },
    { kind: 'likely', text: 'Shops let out on either side of the door, stone-block fronts and rooms over the back come from houses at Pompeii older than our date, such as those of Sallust and the Surgeon.' },
    { kind: 'likely', text: 'Street benches, the mosaic dog, and clay dogs and lions spitting rain are all real finds, but most are from Pompeii, up to 130 years later.' },
    { kind: 'guessed', text: 'Colours, gardens, the upstairs galleries and the stork. The skylights are wider and the halls higher off the street than most, so you can see the pool.' },
  ],
  pieces: { atrium: { w: 14, d: 12, draw: atrium }, old: { w: 10, d: 12, draw: old }, garden: { w: 14, d: 12, draw: garden }, grand: { w: 27, d: 24, draw: grand } },
}
