// The small temples and shrines of the streets: an old temple, a walled shrine, a guild's shrine in a row, a crossroads shrine, loose altars, and the gods who live in them.
// Sources and guesses: sources/aedes.md. Where the gods go: gallery/plan/aedes.js
import { P, C, dim, mix, rgb, pi, lamp, slope, ridge, bar, casement, oldFace, dado, patch, fleck, door, amphora } from '../kit/parts.js'
import { garland, oxSkull } from '../kit/kit.js'
const tau = 2 * pi, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const TUFA = P.tufa, TUFA2 = 0xa3875f, TUFA3 = 0xc4a67c, BED = 0x6e573c, WHITE = [1.12, 1.08, 0.86], CREAM = 0xf6e6c2, RED = 0xa93224, BLUE = 0x2c6a8c, GOLD = 0xe6b040, TILE = 0xcf6a40, WINE = 0x7c2b22, RAW = 0xb07c4c, INK = 0x2e1c16
const LEAF = [0x5f7d38, 0x7f9a44, 0x4d6b34, 0xc8452c, 0x7f9a44, 0xe6b040], WOOL = 0xfff4de

// ------------------------------------------------------------ the numbers. Everything else is worked out from these.
export const size = {
  // 6 to 5 in plan, columns seven thick, eaves a quarter of a column: Vitruvius's rules for a Tuscan temple. The columns are taller than his, for people of 2.2 m.
  tuscan: { half: 3.6, back: -6.89, front: 1.75, podium: 1.2, risers: 6, tread: 0.32, col: 3.7, beam: 0.43, over: 0.95, rise: 0.42, door: 1.9, high: 3 },
  sacellum: { half: 2.35, back: -5.55, front: -1.35, podium: 0.44, col: 3.35, wall: 1.5, gate: 2.6 },
  row: { width: 9, front: 4.3, back: -2.6, eaves: 6.7, rise: 0.4, over: 0.42, floor: 0.6, porch: 2.2 }, // the joined houses' own section
  compitum: { half: 1.45, back: -1.75, front: 0.95, podium: 1.04, risers: 4, tread: 0.3, col: 2.05 },
}

// ------------------------------------------------------------ walls and ground work
const F = (z) => (u, v, h) => [u, v, z + h], R = (x) => (u, v, h) => [x + h, v, -u], B = (z) => (u, v, h) => [-u, v, z - h], L = (x) => (u, v, h) => [x - h, v, u] // u is x in front, -z on the right, -x behind, z on the left
const plate = (b, m, a, c, v0, v1, color, h = 0, lo = 1, hi = 1) => b.quad(m(a, v0, h), m(c, v0, h), m(c, v1, h), m(a, v1, h), color, lo, lo, hi, hi)
// A flat painted shape, as a fan round its middle.
function fan(b, m, pts, color, h) { const n = pts.length, x = pts.reduce((s, p) => s + p[0], 0) / n, y = pts.reduce((s, p) => s + p[1], 0) / n; for (const i of range(n)) { const p = pts[i], q = pts[(i + 1) % n], ccw = (p[0] - x) * (q[1] - y) - (p[1] - y) * (q[0] - x) > 0, [s, t] = ccw ? [p, q] : [q, p]; b.tri(m(x, y, h), m(...s, h), m(...t, h), color) } }
// A plastered wall from a to c, cut by its openings; dark at the foot.
function plaster(b, m, a, c, v0, v1, { holes = [], foot = 0.78, color = P.plaster, flag = 1 } = {}) {
  const paint = (fn) => (flag ? b.flag(flag, fn) : fn())
  const cuts = [a, c, ...holes.flatMap((q) => [q.u0, q.u1])].sort((p, q) => p - q), us = [cuts[0]]
  for (const u of cuts) { const p = us.at(-1), n = b.fine ? Math.max(1, Math.round((u - p) / 2.6)) : 1; if (u - p > 1e-4) for (const i of range(n)) us.push(p + ((u - p) * (i + 1)) / n) }
  paint(() => { for (const i of range(us.length - 1)) {
    const mid = (us[i] + us[i + 1]) / 2, own = holes.filter((q) => mid > q.u0 && mid < q.u1), vs = [v0, v1, ...own.flatMap((q) => [q.v0, q.v1]), ...(b.fine && v1 - v0 > 2 ? [v0 + 0.8, v1 - 0.6].filter((v) => !own.some((q) => v > q.v0 && v < q.v1)) : [])].sort((p, q) => p - q)
    const k = (v) => (v < v0 + 0.01 ? foot : v > v1 - 0.01 ? 0.94 : 1)
    for (const j of range(vs.length - 1)) { const y = (vs[j] + vs[j + 1]) / 2; if (vs[j + 1] - vs[j] > 1e-3 && !own.some((q) => y > q.v0 && y < q.v1)) b.quad(m(us[i], vs[j], 0), m(us[i + 1], vs[j], 0), m(us[i + 1], vs[j + 1], 0), m(us[i], vs[j + 1], 0), color, k(vs[j]), k(vs[j]), k(vs[j + 1]), k(vs[j + 1])) }
  } })
}
// Squared tufa on a dark bed.
function ashlar(b, m, a, c, v0, v1, { course = 0.42, long = 1.15 } = {}) {
  if (!b.level) return plate(b, m, a, c, v0, v1, TUFA, 0, 0.85)
  const near = b.fine, rows = Math.max(1, Math.round((v1 - v0) / (near ? course : 1.2))), l = near ? long : long * 2.6, g = near ? 0.018 : 0.03
  plate(b, m, a, c, v0, v1, BED, -0.025)
  for (const r of range(rows)) {
    const cuts = [a]; for (let u = a + l * (r % 2 ? 0.5 : 1); u < c - 0.3; u += l * (0.85 + 0.3 * fleck(u, r))) cuts.push(u); cuts.push(c)
    const y0 = v0 + ((v1 - v0) * r) / rows + (r ? g : 0), y1 = v0 + ((v1 - v0) * (r + 1)) / rows - g
    for (const i of range(cuts.length - 1)) plate(b, m, cuts[i] + (i ? g : 0), cuts[i + 1] - (i < cuts.length - 2 ? g : 0), y0, y1, b.jit([TUFA, TUFA3, TUFA2][Math.floor(fleck(i * 3 + r, c - a + r) * 3)], 0.06), 0, r ? 1 : 0.86)
  }
}
// A podium: tufa blocks between a foot and a cap moulding, on the sides asked for, and its floor.
function podium(b, x0, x1, z0, z1, h, { sides = 'fblr', y = 0, big = 1, turn, bare = false } = {}) {
  const cx = (x0 + x1) / 2, map = { f: [F(z1), x0, x1], r: [R(x1), -z1, -z0], b: [B(z0), -x1, -x0], l: [L(x0), z0, z1] }, trim = b.level && !(bare && !b.fine), lo = trim ? 0.2 * big : 0, hi = trim ? h - 0.2 * big : h
  for (const s of sides) ashlar(b, ...map[s], y + lo, y + hi)
  if (trim) {
    const o = 0.11 * big, foot = b.fine ? [[o, y, 0.75], [o, y + lo * 0.55], [o * 0.4, y + lo * 0.85], [0, y + lo, 0.75]] : [[o, y, 0.8], [o * 0.3, y + lo]], cap = b.fine ? [[0, y + hi, 0.65], [o * 0.9, y + hi + lo * 0.45, 0.85], [o * 0.9, y + h], [0, y + h]] : [[0, y + hi, 0.7], [o, y + hi + lo * 0.4], [0, y + h]]
    if (turn) for (const s of both) for (const p of [foot, cap]) for (const j of range(p.length - 1)) { // where steps take the middle of the front: the mouldings turn the corner and end at x = turn, closed
      const [a, v, k = 1] = p[j], [c, w, l = 1] = p[j + 1], X = s > 0 ? x1 : x0, t = s * turn, A = [t, v, z1 + a], B = [X + s * a, v, z1 + a], D = [X + s * c, w, z1 + c], E = [t, w, z1 + c]
      s > 0 ? b.quad(A, B, D, E, TUFA3, k, k, l, l) : b.quad(B, A, E, D, TUFA3, k, k, l, l); b.both(() => b.quad([t, v, z1], A, E, [t, w, z1], TUFA3, k, k, l, l))
    }
    for (const p of [foot, cap]) b.frame(p, x0, x1, z0, z1, TUFA3, 9, sides)
  }
  const n = b.fine ? Math.max(1, Math.round((z1 - z0) / 1.5)) : 1, k = b.fine ? Math.max(1, Math.round((x1 - x0) / 1.5)) : 1
  for (const i of range(n)) for (const j of range(k)) { const a = x0 + ((x1 - x0) * j) / k, c = x0 + ((x1 - x0) * (j + 1)) / k, p = z0 + ((z1 - z0) * i) / n, q = z0 + ((z1 - z0) * (i + 1)) / n; b.quad([a, y + h, q], [c, y + h, q], [c, y + h, p], [a, y + h, p], b.fine ? b.jit(0xd9bf92, 0.05) : 0xd9bf92) }
  return cx
}
// Steps down from z at height h, to the front: n risers, so n - 1 treads.
function steps(b, x0, x1, z, h, n, tread) {
  if (!b.level) { const e = z + tread * (n - 1); b.tri([x1, 0, e], [x1, 0, z], [x1, h, z], 0xb89d72); b.tri([x0, 0, z], [x0, 0, e], [x0, h, z], 0xb89d72); return b.quad([x0, 0, e], [x1, 0, e], [x1, h, z], [x0, h, z], 0xd2b98e) }
  for (const i of range(n - 1)) b.box((x0 + x1) / 2, (h * i) / n, z + tread * (n - 1.5 - i), x1 - x0, h / n, tread, b.fine ? b.jit(i % 2 ? 0xdcc497 : 0xd2b98e, 0.04) : i % 2 ? 0xdcc497 : 0xcfb68a, 'ft')
  plate(b, F(z), x0, x1, h - h / n, h, 0xd2b98e)
}

// ------------------------------------------------------------ columns: white stucco from foot to top
// Tuscan: a round plinth and a roll below, a cushion and a square slab above. r: at the foot; a quarter slimmer at the top.
function tuscan(b, x, y, z, h, r) {
  const t = r * 0.75, n = b.fine ? 9 : 5, bh = r, ch = r
  b.at(x, y, z, () => {
    if (!b.level) return b.lathe([[r, 0, 0.85], [t, h]], 4, WHITE, 0, tau, pi / 4)
    if (!b.fine) { b.lathe([[r * 1.35, 0], [r * 1.3, bh * 0.8], [r, bh], [t, h - ch], [r * 1.05, h - ch * 0.35]], n, WHITE); return b.box(0, h - ch * 0.35, 0, r * 2.2, ch * 0.35, r * 2.2, WHITE, 'fblr') }
    b.lathe([[r * 1.32, 0, 0.8], [r * 1.32, bh * 0.48], [r * 1.18, bh * 0.52, 0.7], [r * 1.3, bh * 0.74], [r * 1.02, bh, 0.8], [r * 0.99, bh + (h - bh - ch) * 0.35], [t, h - ch - 0.1], [t * 1.14, h - ch - 0.06, 0.85], [t * 1.14, h - ch], [t * 1.02, h - ch + 0.02, 0.8], [t * 1.03, h - ch * 0.66], [r * 1.1, h - ch * 0.34]], n, [WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, GOLD])
    b.box(0, h - ch * 0.34, 0, r * 2.3, ch * 0.34, r * 2.3, WHITE, 'fblrd')
  })
}
// Ionic, the old Italian kind. half: a half column on a wall that looks to +z.
function ionic(b, x, y, z, h, r, half = false) {
  const t = r * 0.84, n = (b.fine ? 10 : 6) / (half ? 2 : 1), a = half ? [-pi / 2, pi / 2] : [0, tau]
  b.at(x, y, z, () => {
    if (!b.level) return half ? b.box(0, 0, r * 0.4, r * 1.8, h, r * 0.8, WHITE, 'f') : b.lathe([[r, 0], [t, h]], 4, WHITE, 0, tau, pi / 4)
    b.lathe(b.fine ? [[r * 1.4, 0, 0.8], [r * 1.42, r * 0.3], [r * 1.12, r * 0.42, 0.65], [r * 1.25, r * 0.62], [r * 1.02, r * 0.75, 0.8], [t, h - r * 1.1], [t * 1.25, h - r * 0.75, 0.85]] : [[r * 1.35, 0], [r * 1.05, r * 0.7], [t, h - r * 1.1]], n, WHITE, ...a)
    const w = r * 1.45, d = half ? r * 1.15 : r * 2.1, zc = half ? d / 2 : 0
    b.box(0, h - r * 0.75, zc, w * 2, r * 0.45, d, WHITE, half ? 'flrd' : 'fblrd'); b.box(0, h - r * 0.3, zc, w * 2.05, r * 0.3, d * 1.1, WHITE, half ? 'flrd' : 'fblrd')
    for (const s of half ? [1] : [1, -1]) for (const q of both) { // scrolls, with a gold eye
      const oct = (k, m) => range(m).map((i) => [Math.cos((i * tau) / m) * k, Math.sin((i * tau) / m) * k])
      b.at(0, 0, 0, () => b.at(q * w * 0.86, h - r * 0.82, d / 2 + (half ? d / 2 : 0) - 0.01, () => { if (!b.fine) return fan(b, F(r * 0.12), oct(r * 0.58, 6), WHITE, 0); b.relief(oct(r * 0.56, 8), r * 0.16, WHITE, 0.8, 0.6); b.at(0, 0, r * 0.17, () => b.relief(oct(r * 0.24, 5), r * 0.08, GOLD, 0.6, 0.7)) }), s > 0 ? 0 : pi)
      if (s > 0 && b.fine) b.at(q * w * 0.86, h - r * 0.82, half ? 0 : -d / 2, () => b.lathe([[r * 0.54, 0], [r * 0.46, d / 2], [r * 0.54, d]], b.fine ? 7 : 5, WHITE), 0, 1, pi / 2)
    }
  })
}

// ------------------------------------------------------------ painted terracotta
// A strip of plaques: a red line, red and blue palm leaves on cream, a gold line. teeth: lozenges instead of leaves.
function plaques(b, m, a, c, v0, v1, h = 0, { pitch = 0.46, back = CREAM, pair = [RED, BLUE], top = RED, teeth = false } = {}) {
  plate(b, m, a, c, v0, v1, back, h)
  if (!b.level) return
  const H = v1 - v0
  plate(b, m, a, c, v1 - H * 0.2, v1, top, h + 0.012); if (!b.fine) return
  plate(b, m, a, c, v0, v0 + H * 0.12, GOLD, h + 0.012)
  const n = Math.max(1, Math.round((c - a) / pitch)), w = (c - a) / n
  for (const i of range(n)) { const u = a + w * (i + 0.5), y = v0 + H * 0.16, t = H * 0.6, col = pair[i % 2]; if (teeth) { b.quad(m(u, y, h + 0.01), m(u + w * 0.4, y + t / 2, h + 0.01), m(u, y + t, h + 0.01), m(u - w * 0.4, y + t / 2, h + 0.01), col); b.quad(m(u, y + t * 0.3, h + 0.014), m(u + w * 0.16, y + t / 2, h + 0.014), m(u, y + t * 0.7, h + 0.014), m(u - w * 0.16, y + t / 2, h + 0.014), GOLD); continue } b.quad(m(u - w * 0.09, y + t * 0.45, h + 0.01), m(u, y, h + 0.01), m(u + w * 0.09, y + t * 0.45, h + 0.01), m(u, y + t, h + 0.01), col); for (const s of both) { const q = [m(u, y, h + 0.01), m(u + s * w * 0.36, y + t * 0.36, h + 0.01), m(u + s * w * 0.26, y + t * 0.8, h + 0.01)]; s > 0 ? b.tri(...q, col) : b.tri(q[0], q[2], q[1], col) } }
}
// A tile end: a woman's head in a painted halo, facing +z.
function antefix(b, s = 1, face = false) {
  if (b.level === 0) return
  const shell = [[0.24, 0], [0.27, 0.26], [0.16, 0.46], [0, 0.54], [-0.16, 0.46], [-0.27, 0.26], [-0.24, 0]].map((p) => p.map((v) => v * s))
  if (!b.fine) return b.both(() => fan(b, F(0), shell, RED, 0))
  b.both(() => b.relief(shell, 0.06 * s, RED, 0.8, 0.7))
  b.at(0, 0.24 * s, 0.05 * s, () => { b.relief([[0.09, -0.1], [0.11, 0.05], [0, 0.13], [-0.11, 0.05], [-0.09, -0.1]].map((p) => p.map((v) => v * s)), 0.09 * s, 0xf0cda0, 0.7, 0.55); if (face) { const q = (x0, x1, y0, y1, c) => plate(b, F(0.1 * s), x0 * s, x1 * s, y0 * s, y1 * s, c); q(-0.05, -0.02, 0, 0.03, INK); q(0.02, 0.05, 0, 0.03, INK); q(-0.025, 0.025, -0.06, -0.045, RED) } })
}
// A gabled roof, ridge along z, over x = -W to W. yE: its bed at the eaves. The boards under it are drawn, so nobody looks up into the tiles. Returns the height of its underside.
function gabled(b, o) {
  const { W, z0, z1, yE, rise, pitch = 0.8, row = 1.25, deep = 0.24, ante = 0.95, crown = 1, end = true, deco, disc } = o, top = yE + rise * W, S = (x) => yE + rise * (W - Math.abs(x)) - 0.07, len = z1 - z0, run = Math.hypot(W, W * rise)
  slope(b, (u, s, h) => [W * (1 - s), yE + rise * W * s + h, z1 - len * u], len, run, { pitch, row })
  slope(b, (u, s, h) => [-W * (1 - s), yE + rise * W * s + h, z0 + len * u], len, run, { pitch, row })
  if (b.level) ridge(b, [0, top + 0.02, z0 - 0.02], [0, top + 0.02, z1 + 0.02], 0.17)
  for (const s of both) { const q = [[s * W, S(W), z1], [s * W, S(W), z0], [0, S(0), z0], [0, S(0), z1]]; s > 0 ? b.quad(q[3], q[2], q[1], q[0], P.plank) : b.quad(...q, P.plank) }
  const up = 0.2 // the raking boards hide the tiles' ends
  for (const [z, f] of [[z1, 1], ...(end ? [[z0, -1]] : [])]) b.at(0, 0, z, () => { for (const s of both) {
    const l = W, m = (u, v, h) => { const t = s > 0 ? 1 - u / l : u / l; return [s * W * (1 - t), yE + rise * W * t + v, 0.05 + h] } // u from left to right on this side
    if (f > 0) plaques(b, m, 0, l, -deep, up, 0, deco); else plate(b, m, 0, l, -deep, up, CREAM)
    if (!b.level) continue
    b.quad(m(0, up, 0), m(l, up, 0), m(l, up, -0.16), m(0, up, -0.16), CREAM); b.quad(m(l, up, -0.16), m(0, up, -0.16), m(0, 0.02, -0.16), m(l, 0.02, -0.16), CREAM); b.quad(m(l, -deep, -0.1), m(l, -deep, 0), m(0, -deep, 0), m(0, -deep, -0.1), dim(CREAM, 0.7)); b.quad(m(l, -deep, -0.1), m(0, -deep, -0.1), m(0, -0.05, -0.1), m(l, -0.05, -0.1), dim(CREAM, 0.7))
    const e = s > 0 ? l : 0; b.both(() => b.quad(m(e, -deep, 0), m(e, -deep, -0.16), m(e, up, -0.16), m(e, up, 0), CREAM))
  } }, f > 0 ? 0 : pi)
  for (const s of both) { // the eaves: a board, and tile ends with faces
    const m = s > 0 ? R(W - 0.03) : L(-W + 0.03), [a, c] = s > 0 ? [-z1, -z0] : [z0, z1]
    plate(b, m, a, c, yE - 0.17, yE + 0.03, P.wood, 0, 0.8)
    if (b.level && ante) { const n = Math.max(2, Math.round(len / (b.fine ? ante : ante * 3.2))); for (const i of range(n)) b.at(s * W, yE + 0.02, z0 + (len * (i + 0.5)) / n, () => antefix(b, 0.86, o.face), (s * pi) / 2) }
  }
  if (crown && b.level) b.at(0, top + 0.16, z1 - 0.03, () => { b.box(0, 0, 0, 0.42 * crown, 0.12, 0.2, CREAM, 'fblrt'); b.at(0, 0.1, 0, () => { if (disc) { const ring = (r, n) => range(n).map((i) => [Math.cos((i * tau) / n) * r * crown, (0.42 + Math.sin((i * tau) / n) * r) * crown]), n = b.fine ? 12 : 7; b.both(() => fan(b, F(0), ring(0.46, n), WINE, 0)); b.at(0, 0, 0.01, () => b.relief(ring(0.44, n), 0.09, WINE, 0.85, 0.8)); if (b.fine) { fan(b, F(0.11), ring(0.3, 9), GOLD, 0); fan(b, F(0.125), ring(0.19, 8), 0x3f6a4a, 0); fan(b, F(0.14), ring(0.08, 6), CREAM, 0) } } else if (b.fine) b.palmette(1.05 * crown, 0.95 * crown, 0.1, RED, 5, true, GOLD); else b.both(() => fan(b, F(0), [[-0.2, 0], [0.2, 0], [0.5, 0.5], [0, 0.95], [-0.5, 0.5]].map((p) => p.map((v) => v * crown)), RED, 0)) }) })
  return S
}
// A barred air hole in a back wall.
function vent(b, m, u, v, w) { if (!b.level) return; plate(b, m, u - w / 2, u + w / 2, v, v + w * 0.7, INK, 0.02); if (!b.fine) return; for (const y of [v, v + w * 0.7]) bar(b, m, u - w * 0.62, y, u + w * 0.62, y, 0.1, 0.07, P.wood); for (const i of [-1, 0, 1]) plate(b, m, u + i * w * 0.27 - 0.03, u + i * w * 0.27 + 0.03, v, v + w * 0.7, P.iron, 0.04) }
// The wall under a gable, from the level yb up to the roof's underside; m says which way it looks.
function tympanum(b, m, w, yb, S, color, flag) { const p = [[-w, yb], [w, yb], [w, S(w) + 0.03], [0, S(0) + 0.03], [-w, S(w) + 0.03]], draw = () => fan(b, m, p, color, 0); flag ? b.flag(flag, draw) : draw() }

// ------------------------------------------------------------ doors and the god's room
// The room behind a door: painted walls, a floor, boards above. Lit a little from within, or it would be a black hole.
function room(b, w, z0, z1, y0, y1, { foot = WINE, wall = 0xe0a84a, back = 0x2f6a78 } = {}) {
  const up = (c, k) => rgb(c).map((v) => v * k), v = Math.min(y0 + 1.1, y1)
  b.lit(0.95, () => {
    for (const [m, a, c, col] of [[F(z0), -w, w, back], ...(b.level ? [[R(-w), -z1, -z0, wall], [L(w), z0, z1, wall]] : [])]) { plate(b, m, a, c, y0, v, up(foot, 1.6)); plate(b, m, a, c, v, y1, up(col, 1.5)); if (b.fine) { plate(b, m, a, c, v, v + 0.08, CREAM, 0.012); plate(b, m, a, c, y1 - 0.34, y1 - 0.24, up(RED, 1.2), 0.012) } }
    b.quad([-w, y0 + 0.005, z1], [w, y0 + 0.005, z1], [w, y0 + 0.005, z0], [-w, y0 + 0.005, z0], 0xb98a60)
    b.quad([-w, y1, z0], [w, y1, z0], [w, y1, z1], [-w, y1, z1], 0x6d3c24)
  })
}
// A tall doorway in a wall that looks to +z at height z: frame, jambs, a cornice, and two painted leaves folded back flat against the wall.
function portal(b, x, y, z, w, h, { t = 0.24, thick = 0.4, leaves = true } = {}) {
  const e = w / 2, sides = b.fine ? 'flrt' : b.level ? 'flr' : 'f'
  for (const s of both) {
    b.box(x + s * (e + t / 2), y, z + 0.05, t, h, 0.12, WHITE, sides)
    if (b.level) { const m = s > 0 ? L(x + e) : R(x - e); plate(b, m, s > 0 ? z - thick : 0.01 - z, s > 0 ? z - 0.01 : thick - z, y, y + h, dim(WHITE, 0.82)) }
    if (leaves) {
      const lw = e - 0.05, X0 = x + s * (e + t + 0.03 + lw / 2)
      b.flag(3, () => b.box(X0, y + 0.05, z + 0.06, lw, h - 0.12, 0.09, 0xf0e6da, b.fine ? 'flrt' : 'f'))
      if (b.level) for (const [p, q] of b.fine ? [[0.08, 0.42], [0.5, 0.92]] : [[0.1, 0.9]]) b.flag(3, () => b.box(X0, y + h * p, z + 0.115, lw * 0.66, h * (q - p), 0.03, dim(0xf0e6da, 0.72), b.fine ? 'flrt' : 'f'))
      if (b.fine) for (const v of [0.05, 0.46, 0.94]) for (const u of both) b.box(X0 + u * lw * 0.4, y + h * v - 0.04, z + 0.12, 0.09, 0.09, 0.05, GOLD, 'flrt')
    }
  }
  b.box(x, y + h, z + 0.06, w + 2 * t + 0.1, 0.24, 0.16, WHITE, b.level ? 'flrd' : 'f')
  if (b.level) { b.box(x, y + h + 0.24, z + 0.1, w + 2 * t + 0.3, 0.1, 0.24, WHITE, b.fine ? 'flrtd' : 'ft'); b.quad([x - e, y + h, z - thick], [x + e, y + h, z - thick], [x + e, y + h, z - 0.02], [x - e, y + h, z - 0.02], dim(WHITE, 0.6)); b.quad([x - e, y + 0.01, z + 0.12], [x + e, y + 0.01, z + 0.12], [x + e, y + 0.01, z - thick], [x - e, y + 0.01, z - thick], P.travertine) }
}

// ------------------------------------------------------------ small things
const flame = (b, x, y, z, s = 1) => b.lit(1.6, () => b.at(x, y, z, () => { b.lathe([[0.1, 0], [0.13, 0.09], [0.06, 0.26], [0, 0.4]], b.fine ? 5 : 3, [C.ember, C.ember, C.flame]); if (b.fine) b.at(0.08, 0, 0.05, () => b.lathe([[0.06, 0], [0.07, 0.07], [0, 0.22]], 4, [C.ember, C.flame])) }, 0, s))
// A bronze lamp on a rod from the ceiling at y1, its flames at y; and its light.
function hanging(b, y1, y, z, s = 1, power = 4, halo = 0.8) {
  if (b.level) { b.box(0, y, z, 0.03, y1 - y, 0.03, P.iron, b.fine ? 'fblr' : 'fr'); b.at(0, y - 0.1, z, () => { b.lathe([[0, -0.08], [0.2, 0.03], [0, 0.12]], b.fine ? 7 : 4, C.bronze); if (b.fine) b.lit(1.6, () => { for (const i of range(3)) { const a = i * 2.09 + 0.5; b.at(Math.sin(a) * 0.19, 0.03, Math.cos(a) * 0.19, () => b.lathe([[0.045, 0], [0, 0.18]], 4, C.flame)) } }) }, 0, s) }
  lamp(b, 0, y, z, power, halo)
}
const glow = (b, x, y, z, halo) => lamp(b, x, y, z, 0.01, halo) // only the shine round a flame; its light is a lamp a little higher, clear of the stone
const dish = (b, x, y, z, c = P.clay, s = 1) => b.fine && b.at(x, y, z, () => b.lathe([[0.1, 0], [0.24, 0.07], [0, 0.045]], b.fine ? 7 : 4, c), 0, s)
const lump = (b, x, y, z, r, h, c, n = 5) => b.at(x, y, z, () => b.lathe([[r, 0], [r * 0.8, h * 0.65], [0, h]], n, c), fleck(x, z) * 3)
const cakes = (b, x, y, z) => { if (!b.level) return; dish(b, x, y, z); if (b.fine) for (const [u, w, v] of [[-0.09, 0.03, 0.05], [0.08, 0.06, 0.05], [0.01, -0.09, 0.05], [0, 0.01, 0.11]]) lump(b, x + u, y + v, z + w, 0.085, 0.07, b.jit(0xe0a044, 0.08)) } // honey cakes
const fruit = (b, x, y, z) => { if (!b.level) return; dish(b, x, y, z, P.clayPale); if (b.fine) for (const [u, w, v, c] of [[-0.09, 0.02, 0.05, 0xc8372a], [0.08, 0.05, 0.05, 0xe0a22c], [0.02, -0.09, 0.05, 0x7f9a34], [0, 0, 0.13, 0xc8372a]]) b.at(x + u, y + v + 0.05, z + w, () => b.lathe([[0, -0.06], [0.075, 0], [0, 0.07]], 5, c)) }
const jug = (b, x, y, z, s = 1, c = P.clay) => b.fine && b.at(x, y, z, () => { b.lathe(b.fine ? [[0.08, 0], [0.16, 0.16], [0.055, 0.36], [0.1, 0.46], [0, 0.42]] : [[0.1, 0], [0.16, 0.18], [0.06, 0.44]], b.fine ? 6 : 4, c); if (b.fine) b.limb([0.06, 0.4, 0], [0.17, 0.2, 0], 0.02, 0.02, c, 3, false) }, x * 5, s)
const lampLit = (b, x, y, z) => b.fine && b.at(x, y, z, () => { b.lathe([[0.06, 0], [0.1, 0.05], [0, 0.08]], 5, P.clay); b.lit(1.6, () => b.at(0, 0.05, 0.09, () => b.lathe([[0.03, 0], [0.04, 0.05], [0, 0.15]], 4, C.flame))) })
// Clay hands, feet and heads: thanks for a cure.
function votive(b, x, y, z, kind, ry = 0) { if (!b.fine) return; const c = b.jit(0xd9946a, 0.07); b.at(x, y, z, () => {
  if (kind === 'foot') { b.box(0, 0, 0.06, 0.13, 0.08, 0.32, c); b.box(0, 0.08, -0.04, 0.11, 0.2, 0.12, c) }
  if (kind === 'hand') { b.box(0, 0, 0, 0.15, 0.2, 0.06, c); for (const i of range(4)) b.box(-0.055 + i * 0.037, 0.2, 0, 0.028, 0.11 + (i % 3 ? 0.03 : 0), 0.045, c); b.at(0.08, 0.1, 0, () => b.box(0, 0, 0, 0.035, 0.12, 0.045, c), 0, 1, 0, -0.6) }
  if (kind === 'head') { b.lathe([[0.1, 0], [0.06, 0.08], [0.11, 0.17], [0.1, 0.29], [0, 0.35]], 6, c); b.box(0, 0.17, 0.11, 0.03, 0.06, 0.03, c, 'flrt'); for (const s of both) b.box(s * 0.045, 0.23, 0.1, 0.025, 0.02, 0.015, INK, 'f') }
}, ry) }
// A white dove, looking to +z.
const dove = (b, x, y, z, ry = 0) => b.fine && b.at(x, y, z, () => { b.at(0, 0.11, 0, () => b.lathe([[0, -0.19], [0.08, -0.06], [0.09, 0.06], [0, 0.16]], 5, WOOL), 0, 1, pi / 2 - 0.35); b.at(0, 0.21, 0.13, () => b.lathe([[0, -0.05], [0.055, 0.01], [0, 0.07]], 5, WOOL)); b.both(() => b.tri([-0.07, 0.07, -0.16], [0.07, 0.07, -0.16], [0, 0.1, -0.34], dim(WOOL, 0.9))); b.box(0, 0.205, 0.2, 0.02, 0.02, 0.05, GOLD, 'flrt') }, ry)
const wreath = (b, w, drop, thick = 0.09, n = 8) => b.level && garland(b, w, drop, thick, LEAF, b.fine ? n : 3)
// A ribbon of wool with its two ends hanging, on a wall that looks to +z.
const fillet = (b, x, y, z, l = 0.45, c = WOOL) => b.level && b.both(() => { for (const s of b.fine ? both : [1]) b.quad([x + s * 0.03 - 0.03, y - l * (s > 0 ? 1 : 0.8), z + 0.03], [x + s * 0.03 + 0.03, y - l * (s > 0 ? 1 : 0.8), z + 0.03], [x + 0.03, y, z], [x - 0.03, y, z], c) })
// An old tufa altar: mouldings below and above a waist, rolls at the ends, a fire. w along x.
function altar(b, x, z, w = 0.95, d = 0.7, h = 1.06, { fire = true, y = 0, hang = true, step = true, sides = 'fblr' } = {}) {
  b.at(x, y, z, () => {
    const X = w / 2, Z = d / 2, f = step ? 0.14 : 0, H = h - f
    if (step) b.box(0, 0, 0, w + 0.4, f, d + 0.4, TUFA2, b.level ? sides + 't' : 'ft')
    if (!b.level) b.box(0, f, 0, w, H, d, TUFA3, 'fblrt')
    else {
      const p = b.fine ? [[0, 0, 0.8], [0, 0.12], [-0.04, 0.17], [-0.12, 0.28, 0.8], [-0.12, 0.6], [-0.03, 0.74, 0.75], [0.02, 0.79], [0.02, 0.9]] : [[0, 0], [-0.1, 0.28], [-0.1, 0.6], [0.02, 0.8], [0.02, 0.9]]
      b.frame(p.map(([o, v, k]) => [o, f + v * H / 0.94, k]), -X, X, -Z, Z, TUFA3, 9, sides)
      const top = f + (0.9 * H) / 0.94; b.quad([-X - 0.02, top, Z + 0.02], [X + 0.02, top, Z + 0.02], [X + 0.02, top, -Z - 0.02], [-X - 0.02, top, -Z - 0.02], 0x8f7655)
      for (const s of both) b.at(s * (X - 0.07), top + 0.04, -Z - 0.01, () => b.lathe([[0, 0], [0.09, 0], [0.09, d + 0.02], [0, d + 0.02]], b.fine ? 7 : 4, TUFA3), 0, 1, pi / 2)
      if (hang) b.at(0, f + 0.66 * H, Z - 0.05, () => wreath(b, w * 0.86, 0.2, 0.07, 6))
      if (fire) { if (b.fine) for (const i of range(3)) b.at(-0.13, top + 0.04, -0.1 + i * 0.1, () => b.lathe([[0, 0], [0.035, 0], [0.035, 0.28], [0, 0.28]], 4, P.oak), pi / 2, 1, pi / 2); flame(b, 0, top + 0.05, 0, 1.05) }
    }
  })
}

// ------------------------------------------------------------ the gods. Painted clay, about two metres tall on a low base, feet at y = 0.
// arms: [elbow, hand] for his right (-x) and left. legs: [knee, foot].
function person(b, o) {
  const { skin = 0xc47c50, hair = 0x3a2018, cloth = WHITE, dress = 'long', arms, legs = [[[-0.12, 0.5, 0.05], [-0.13, 0.06, 0.02]], [[0.13, 0.5, 0.1], [0.17, 0.06, 0.1]]], beard, belt, tilt = 0 } = o, n = b.fine ? 8 : 5
  const slices = (prof, k, c) => { for (const i of range(k)) b.lathe(prof, 1, i % 2 ? c : dim(c, 0.78), (i * tau) / k, ((i + 1) * tau) / k) }
  if (dress === 'long') b.at(0, 0, 0, () => (b.fine ? slices : (q, k, c) => b.lathe(q, k, c))(b.fine ? [[0.31, 0, 0.75], [0.25, 0.4], [0.21, 0.88], [0.18, 1.06], [0.235, 1.3], [0.22, 1.46], [0.07, 1.56]] : [[0.3, 0], [0.19, 1.04], [0.23, 1.4], [0.07, 1.56]], b.fine ? 12 : 5, cloth), 0, [1, 1, 0.78])
  else {
    for (const [k, f] of legs) { if (!b.fine) { b.limb([Math.sign(k[0]) * 0.09, 0.95, 0], f, 0.11, 0.06, skin, 3, false); continue } b.limb([Math.sign(k[0]) * 0.09, 0.95, 0], k, 0.11, 0.075, skin, b.fine ? 6 : 4, false); b.limb(k, f, 0.08, 0.05, skin, b.fine ? 6 : 4, false); if (b.fine) b.box(f[0], f[1] - 0.06, f[2] + 0.05, 0.11, 0.08, 0.25, o.boots ?? skin, 'fblrt') }
    if (dress === 'tunic') { b.at(0, 0, 0, () => slices(b.fine ? [[o.flare ?? 0.3, 0.6, 0.75], [0.18, 1.02], [0.225, 1.32], [0.21, 1.47], [0.07, 1.56]] : [[o.flare ?? 0.3, 0.6, 0.75], [0.19, 1.05], [0.22, 1.42], [0.07, 1.56]], b.fine ? 10 : 5, cloth), 0, [1, 1, 0.8]) }
    else b.at(0, 0, 0, () => b.lathe(b.fine ? [[0.1, 0.84, 0.8], [0.18, 0.92], [0.165, 1.08], [0.235, 1.36], [0.21, 1.48], [0.07, 1.56]] : [[0.17, 0.9], [0.235, 1.38], [0.07, 1.56]], n, skin), 0, [1, 1, 0.75])
  }
  if (belt && b.fine) b.at(0, 1.0, 0, () => b.lathe([[0.195, 0], [0.195, 0.07]], 8, belt), 0, [1, 1, 0.82])
  const sleeve = dress === 'nude' ? skin : cloth
  for (const [i, s] of both.entries()) { const [e, h] = arms[i], sh = [s * 0.2, 1.45, 0]; b.limb(sh, e, 0.075, 0.055, sleeve, b.fine ? 6 : 3, false); b.limb(e, h, 0.055, 0.042, skin, b.fine ? 6 : 3, false)
    if (b.fine) { b.at(h[0], h[1], h[2], () => { b.lathe([[0, -0.075], [0.068, -0.02], [0.06, 0.05], [0, 0.085]], 6, skin); b.limb([0, 0, 0.03], [-s * 0.08, 0.05, 0.07], 0.022, 0.016, skin, 4, false) }) } }
  b.at(0, 1.5, 0, () => {
    b.limb([0, 0, 0], [0, 0.14, 0.01], 0.07, 0.065, skin, n, false)
    b.blob(0, 0.27, 0.02, 0.135, 0.175, 0.145, skin, b.fine ? n : 4)
    if (!b.fine) return b.at(0, 0.29, -0.015, () => b.lathe([[0.155, -0.02], [0.13, 0.1], [0, 0.17]], n, o.hat ?? hair))
    b.box(0, 0.235, 0.16, 0.035, 0.075, 0.045, skin, 'flrd')
    for (const s of both) { b.box(s * 0.055, 0.285, 0.142, 0.05, 0.034, 0.02, WHITE, 'flrt'); b.box(s * 0.052, 0.285, 0.155, 0.024, 0.034, 0.012, INK, 'f'); b.box(s * 0.055, 0.33, 0.145, 0.065, 0.016, 0.025, hair, 'flrd') }
    b.box(0, 0.185, 0.143, 0.06, 0.018, 0.015, 0x9c3a2a, 'f')
    b.at(0, 0.29, -0.02, () => b.lathe([[0.13, -0.16, 0.7], [0.165, -0.02], [0.15, 0.09], [0.08, 0.17], [0, 0.185]], 9, hair, 0.9, tau - 0.9)); b.at(0, 0.38, 0.0, () => b.lathe([[0.15, -0.03, 0.8], [0.1, 0.07], [0, 0.1]], 9, hair))
    if (beard) for (const [x, y, z, r] of [[0, 0.115, 0.1, 0.085], [-0.08, 0.16, 0.08, 0.062], [0.08, 0.16, 0.08, 0.062]]) b.blob(x, y, z, r, r * 1.05, r * 0.8, beard, 5)
  }, 0, 1, 0, tilt)
}
const plinth = (b, c, w = 1) => { b.box(0, 0, 0, w, 0.34, 0.72, b.level ? c : dim(c, 0.9), b.level ? 'fblrt' : 'ft'); if (b.fine) { b.box(0, 0, 0, w + 0.12, 0.08, 0.84, TUFA3, 'fblrt'); b.box(0, 0.3, 0, w + 0.1, 0.07, 0.82, TUFA3, 'fblrtd') } }
const onBase = (b, colour, fn, w) => { plinth(b, colour, w); b.lit(0.4, () => b.at(0, 0.37, 0, fn)); lamp(b, 0.5, 2.5, 1.0, 3.2, 0, 0) }
const farGod = (b, c, skin, w = 0.5) => { b.box(0, 0, 0, w, 1.5, 0.35, c, 'f'); b.box(0, 1.55, 0.05, 0.28, 0.35, 0.28, skin, 'f') }
const SKIN = 0xc77f52, FAIR = 0xf0cda4
// Horn of plenty from its tip up to its mouth.
function horn(b, x, y, z, s = 1) { b.at(x, y, z, () => { const p = [[0.04, -0.34, 0.02, 0.02], [0.0, -0.14, 0.05, 0.05], [0.0, 0.08, 0.05, 0.085], [0.06, 0.3, 0.05, 0.13]]; for (const i of range(3)) b.limb(p[i].slice(0, 3), p[i + 1].slice(0, 3), p[i][3], p[i + 1][3], i % 2 ? 0xf2c24e : GOLD, b.fine ? 6 : 3, false); for (const [u, v, w, c] of b.fine ? [[-0.05, 0.02, 0.04, 0xc8372a], [0.06, 0.03, 0.05, 0x6f3f7a], [0, 0.03, -0.06, 0x7f9a34], [0.01, 0.1, 0.01, 0xe0a22c]] : [[0, 0.03, 0, 0xc8372a]]) b.at(0.06 + u, 0.32 + v, 0.05 + w, () => b.lathe([[0, -0.07], [0.085, 0], [0, 0.08]], 5, c)) }, 0, s) }
const gods = {
  hercules: (b) => onBase(b, WINE, () => {
    const LION = 0xd9973c, LION2 = 0xa8682a
    if (!b.level) return farGod(b, SKIN, LION, 0.55)
    person(b, { skin: SKIN, dress: 'nude', hair: 0x3a2018, beard: 0x3a2018, arms: [[[-0.36, 1.18, 0.02], [-0.42, 0.86, 0.16]], [[0.36, 1.16, 0.02], [0.4, 1.1, 0.28]]] })
    b.at(0, 0, 0, () => b.lathe([[0.27, 0.62, 0.7], [0.235, 0.8], [0.195, 0.98]], b.fine ? 8 : 4, LION2), 0, [1, 1, 0.98])
    // the club, its thick end on the ground
    b.limb([-0.42, 0.9, 0.17], [-0.5, 0.0, 0.24], 0.045, 0.12, 0x8a5a30, b.fine ? 7 : 3); if (b.fine) for (const [t, a] of [[0.55, 0], [0.7, 2], [0.82, 4], [0.9, 1]]) b.blob(-0.42 - 0.08 * t + Math.sin(a) * 0.08 * t, 0.9 - 0.9 * t, 0.17 + 0.07 * t + Math.cos(a) * 0.08 * t, 0.035, 0.035, 0.035, 0x6d4322, 4)
    // the lion's skin: its head for a hood, paws tied on his chest, the rest over his left arm
    b.at(0, 1.92, -0.02, () => { b.lathe([[0.19, -0.2, 0.75], [0.2, 0], [0.13, 0.13], [0, 0.17]], b.fine ? 8 : 4, LION, 0.8, tau - 0.8); if (!b.fine) return; b.box(0, 0.05, 0.12, 0.2, 0.08, 0.14, LION, 'fblrtd'); for (const s of both) { b.at(s * 0.13, 0.12, 0, () => b.lathe([[0.05, 0], [0, 0.09]], 4, LION2)); b.box(s * 0.055, 0.02, 0.185, 0.025, 0.05, 0.015, WHITE, 'flrd'); b.box(s * 0.05, 0.1, 0.19, 0.03, 0.025, 0.01, INK, 'f') } })
    b.both(() => { b.quad([-0.23, 1.0, -0.17], [0.27, 1.0, -0.17], [0.19, 1.68, -0.15], [-0.19, 1.68, -0.15], LION2); b.quad([0.24, 0.42, -0.02], [0.5, 0.36, 0.04], [0.46, 1.2, 0.1], [0.28, 1.44, -0.1], LION); if (b.fine) { b.tri([0.5, 0.36, 0.04], [0.42, 0.12, 0.05], [0.37, 0.39, 0.01], LION2); b.tri([0.37, 0.39, 0.01], [0.3, 0.16, 0], [0.24, 0.42, -0.02], LION2) } })
    if (b.fine) { for (const s of both) b.limb([s * 0.17, 1.52, 0.09], [s * 0.02, 1.34, 0.2], 0.04, 0.035, LION, 4, false); b.blob(0, 1.33, 0.2, 0.05, 0.05, 0.04, LION2, 5) }
    b.at(0.4, 1.13, 0.3, () => b.lathe([[0.03, 0], [0.05, 0.04], [0.11, 0.12], [0.1, 0.24], [0.08, 0.24], [0, 0.16]].filter((_, i) => b.fine || i % 2 === 0), b.fine ? 7 : 3, GOLD)) // his drinking cup
  }),
  fortuna: (b) => onBase(b, 0x35607a, () => {
    if (!b.level) return farGod(b, 0xd9584a, FAIR)
    person(b, { skin: FAIR, hair: 0x7a3f1e, cloth: 0xe9dcc0, arms: [[[-0.35, 1.2, 0.02], [-0.42, 0.98, 0.22]], [[0.32, 1.15, 0.04], [0.26, 1.12, 0.26]]], belt: GOLD })
    b.at(0, 0, 0, () => { b.lathe([[0.315, 0.3], [0.255, 0.55], [0.215, 0.9], [0.205, 1.02]].filter((_, i) => b.fine || i !== 1), b.fine ? 9 : 4, 0xb03a2c, -1.9, 1.5) }, 0, [1.02, 1, 0.84]) // the cloak round her hips, and up over the left shoulder
    b.both(() => b.quad([0.05, 0.98, 0.18], [0.2, 0.98, 0.14], [0.25, 1.52, 0.02], [0.14, 1.55, 0.06], 0xb03a2c)); b.both(() => b.quad([-0.2, 0.75, -0.21], [0.24, 0.6, -0.2], [0.23, 1.5, -0.13], [0.0, 1.53, -0.13], 0xb03a2c))
    b.at(0, 1.92, 0.0, () => { b.lathe([[0.15, 0], [0.165, 0.09], [0.14, 0.09]], b.fine ? 8 : 5, GOLD) })
    if (b.fine) { b.blob(0, 1.73, -0.17, 0.08, 0.09, 0.07, 0x7a3f1e, 6); for (const s of both) b.limb([s * 0.11, 1.68, -0.02], [s * 0.15, 1.46, 0.09], 0.028, 0.016, 0x7a3f1e, 4, false) }
    horn(b, 0.31, 1.26, 0.24, 1.15)
    // the rudder that steers our luck, on a ball
    b.at(-0.44, 0.13, 0.24, () => b.lathe([[0, -0.13], [0.115, -0.065], [0.13, 0], [0.115, 0.065], [0, 0.13]], b.fine ? 8 : 5, BLUE)); b.limb([-0.42, 1.06, 0.23], [-0.44, 0.26, 0.24], 0.025, 0.03, 0x8a5a30, b.fine ? 5 : 3); b.at(-0.44, 0.24, 0.24, () => b.box(-0.07, 0, 0, 0.2, 0.42, 0.045, GOLD, 'fblrtd'))
  }),
  mercury: (b) => onBase(b, 0x9c6a24, () => {
    if (!b.level) return farGod(b, SKIN, 0xe6b040)
    person(b, { skin: 0xcf8a5a, dress: 'nude', hair: 0x5a3018, hat: 0xe6b040, arms: [[[-0.34, 1.17, 0.04], [-0.38, 1.0, 0.27]], [[0.34, 1.16, 0.02], [0.36, 1.06, 0.26]]], boots: GOLD })
    b.at(0, 1.9, -0.01, () => { b.lathe([[0.25, -0.02, 0.8], [0.18, 0.015], [0.15, 0.11], [0, 0.17]], b.fine ? 9 : 5, GOLD); b.both(() => { for (const s of both) for (const k of b.fine ? [0, 1] : [0]) b.tri([s * 0.14, 0.05, 0.04 - k * 0.07], [s * 0.15, 0.13, -0.02 - k * 0.07], [s * 0.34, 0.24 - k * 0.07, -0.1], WHITE) }) })
    b.both(() => { b.quad([-0.24, 1.02, -0.16], [0.22, 0.86, -0.17], [0.24, 1.5, -0.1], [-0.19, 1.5, -0.1], 0xb03326); b.quad([-0.2, 1.36, 0.16], [0.18, 1.22, 0.2], [0.22, 1.47, 0.14], [-0.17, 1.52, 0.12], 0xb03326); b.quad([0.24, 0.62, 0.0], [0.46, 0.58, 0.08], [0.4, 1.22, 0.12], [0.24, 1.48, -0.04], 0xb03326) })
    b.at(0, 0, 0, () => b.lathe([[0.28, 0.6, 0.7], [0.24, 0.8], [0.195, 0.98]], b.fine ? 8 : 4, WHITE), 0, [1, 1, 0.98])
    b.at(-0.38, 0.72, 0.3, () => { b.lathe([[0, 0], [0.1, 0.05], [0.11, 0.13], [0.04, 0.23], [0.07, 0.28]], b.fine ? 7 : 4, 0xb9742e); if (b.fine) b.box(0, 0.2, 0, 0.1, 0.03, 0.1, GOLD, 'fblr') }) // the purse
    b.limb([0.38, 0.62, 0.26], [0.36, 1.62, 0.28], 0.02, 0.02, GOLD, b.fine ? 5 : 3) // the herald's staff with its two snakes
    if (b.fine) for (const s of both) { const p = [[0, 1.2], [0.09, 1.3], [0, 1.4], [0.1, 1.52], [0.03, 1.62]]; for (const i of range(4)) b.limb([0.365 + s * p[i][0], p[i][1], 0.28 + s * 0.012], [0.365 + s * p[i + 1][0], p[i + 1][1], 0.28 + s * 0.012], 0.02, 0.02, 0x5f8a4a, 4, false) }
    if (b.fine) for (const [x, z] of [[-0.13, 0.0], [0.17, 0.08]]) b.both(() => { for (const s of both) b.tri([x + s * 0.05, 0.12, z], [x + s * 0.05, 0.22, z - 0.02], [x + s * 0.16, 0.27, z - 0.08], WHITE) })
  }),
  silvanus: (b) => onBase(b, 0x4f6b38, () => {
    if (!b.level) return farGod(b, 0x7a9048, SKIN)
    person(b, { skin: SKIN, dress: 'tunic', cloth: 0xc9a15a, hair: 0xcfc3ae, beard: 0xd9cdb6, belt: 0x6d3c24, boots: 0x6d3c24, arms: [[[-0.36, 1.18, 0.02], [-0.4, 1.12, 0.29]], [[0.33, 1.14, 0.05], [0.24, 1.08, 0.26]]] })
    if (b.fine) for (const i of range(9)) { const a = (i / 9) * tau; b.at(Math.sin(a) * 0.15, 1.88, Math.cos(a) * 0.155, () => b.lathe([[0.05, -0.02], [0, 0.13]], 4, b.jit(i % 2 ? 0x3f6a35 : 0x5a8240, 0.08)), a, 1, 0.5) } else b.at(0, 1.86, 0, () => b.lathe([[0.17, 0], [0.14, 0.1]], 5, 0x4f7a3a)) // a wreath of pine
    b.limb([-0.4, 1.0, 0.3], [-0.4, 1.36, 0.3], 0.024, 0.024, 0x8a5a30, b.fine ? 5 : 3); b.both(() => { b.quad([-0.42, 1.34, 0.3], [-0.38, 1.34, 0.3], [-0.38, 1.56, 0.3], [-0.45, 1.52, 0.3], 0xc2cbd0); b.tri([-0.45, 1.52, 0.3], [-0.38, 1.56, 0.3], [-0.6, 1.5, 0.3], 0xd9e0e2) }) // the pruning hook
    b.both(() => { b.quad([-0.02, 1.0, 0.33], [0.44, 1.0, 0.29], [0.33, 1.5, 0.03], [0.1, 1.52, 0.12], 0x5d7f3e); b.quad([-0.23, 0.72, -0.2], [0.25, 0.72, -0.2], [0.22, 1.5, -0.12], [-0.2, 1.5, -0.12], 0x5d7f3e) }) // a cloak held up like an apron, full of fruit
    if (b.fine) for (const [x, y, z, c] of [[0.05, 1.03, 0.3, 0xc8372a], [0.18, 1.04, 0.32, 0x8a6a34], [0.31, 1.03, 0.28, 0x6f3f7a], [0.13, 1.12, 0.27, 0xe0a22c], [0.25, 1.12, 0.26, 0xc8372a]]) b.at(x, y, z, () => b.lathe([[0, -0.06], [0.08, 0], [0, 0.09]], 5, c))
    b.at(0.52, 0, 0.12, () => { const c = 0x8a5a34; b.at(0, 0.02, -0.06, () => b.box(0, 0, 0, 0.17, 0.4, 0.2, c, b.fine ? 'fblrt' : 'frl'), 0, 1, 0.3); b.box(0, 0.4, 0.1, 0.17, 0.17, 0.18, c, 'fblrtd'); if (!b.fine) return; b.box(0, 0.41, 0.23, 0.09, 0.08, 0.12, 0xd9a86a, 'flrtd'); for (const s of both) { b.box(s * 0.045, 0.5, 0.192, 0.028, 0.03, 0.01, INK, 'f'); b.at(s * 0.07, 0.56, 0.08, () => b.lathe([[0.04, 0], [0, 0.1]], 3, dim(c, 0.7))); b.box(s * 0.055, 0, 0.1, 0.06, 0.24, 0.07, c, 'fblr') } }, -0.25) // his dog
  }, 1.35),
}
// The same god's sign, for a gable: a painted clay disc. It faces +z, its middle at 0, 0.
const SIGN = { hercules: 0x8f2a22, fortuna: 0x2a5f7c, mercury: 0xd08f2c, silvanus: 0x4a6b38 }
const sign = (name) => (b) => b.lit(0.45, () => { // it catches the light of the lamps below, so that it can be read at night
  const oct = (r, n) => range(n).map((i) => [Math.cos(((i + 0.5) * tau) / n) * r, Math.sin(((i + 0.5) * tau) / n) * r]), m = F(0.075), f = (pts, c, h = 0) => fan(b, m, pts, c, h), stick = (p, q, t, c, h = 0) => bar({ ...b, fine: false }, m, ...p, ...q, t, h, c)
  if (!b.level) return fan(b, F(0.05), oct(0.46, 6), SIGN[name], 0)
  b.at(0, 0, 0, () => b.lathe(b.fine ? [[0.48, 0], [0.48, 0.05], [0.4, 0.09], [0.38, 0.07]] : [[0.48, 0], [0.48, 0.05], [0.38, 0.075], [0, 0.07]], b.fine ? 14 : 8, [CREAM, GOLD, b.fine ? GOLD : SIGN[name]]), 0, 1, pi / 2); if (b.fine) fan(b, F(0.07), oct(0.405, 14), SIGN[name], 0)
  if (name === 'hercules') { f([[-0.27, -0.2], [-0.2, -0.28], [0.26, 0.14], [0.27, 0.27], [0.15, 0.27]], 0xc98f4c, 0.01); if (b.fine) { stick([0.2, -0.26], [-0.18, 0.12], 0.05, CREAM, 0.016); f([[-0.28, 0.06], [-0.1, 0.02], [-0.08, 0.2], [-0.28, 0.26]], GOLD, 0.02) } }
  if (name === 'fortuna') { f([[-0.02, -0.3], [0.1, -0.1], [0.2, 0.14], [-0.06, 0.2], [-0.09, -0.04]], GOLD, 0.01); for (const [x, y, c] of [[-0.03, 0.22, 0xc8372a], [0.08, 0.27, 0x7f9a34], [0.18, 0.2, 0xb04a6a]].slice(b.fine ? 0 : 1, b.fine ? 3 : 2)) f(range(5).map((i) => [x + Math.cos(i * 1.257) * 0.08, y + Math.sin(i * 1.257) * 0.08]), c, 0.018); if (b.fine) { stick([-0.24, 0.24], [-0.24, -0.26], 0.035, CREAM, 0.012); f([[-0.32, -0.28], [-0.22, -0.28], [-0.22, -0.02], [-0.32, -0.06]], CREAM, 0.014) } }
  if (name === 'mercury') { stick([0, -0.31], [0, 0.3], 0.045, CREAM, 0.01); for (const s of both) { f([[s * 0.03, 0.2], [s * 0.28, 0.3], [s * 0.2, 0.17], [s * 0.03, 0.12]], CREAM, 0.012); if (b.fine) { const p = [[0, -0.2], [0.11, -0.1], [0, 0], [0.12, 0.1], [0.04, 0.17]]; for (const i of range(4)) stick([s * p[i][0], p[i][1]], [s * p[i + 1][0], p[i + 1][1]], 0.045, 0x2f5a34, 0.016 + (s > 0 ? 0.004 : 0)) } } }
  if (name === 'silvanus') { stick([-0.18, -0.28], [-0.06, 0.1], 0.05, 0xd9a86a, 0.01); f([[-0.1, 0.08], [-0.02, 0.05], [0.06, 0.2], [0.0, 0.3], [-0.24, 0.3], [-0.05, 0.22]], 0xdfe6e8, 0.014); f([[0.12, -0.3], [0.28, -0.12], [0.2, 0.06], [0.08, -0.08]], 0x8fb050, 0.012); if (b.fine) f([[0.12, -0.12], [0.22, -0.16], [0.24, 0], [0.18, 0.06], [0.1, 0]], 0x9a6234, 0.02) }
})
// A dancing Lar, about a metre tall: a short tunic flying, a drinking horn held high, a bowl. s: which arm is up.
const lar = (b, s, cloth = 0x2f7f8c) => b.at(0, 0, 0, () => {
  const bronze = 0xc08a48
  if (!b.level) return farGod(b, cloth, bronze)
  person(b, { skin: bronze, hair: 0x6d3c1c, cloth, dress: 'tunic', flare: 0.4, belt: 0xc8452c, boots: 0x7a4a22, arms: [[[-0.36, 1.66, 0.04], [-0.3, 1.96, 0.12]], [[0.37, 1.24, 0.04], [0.42, 1.12, 0.26]]], legs: [[[-0.14, 0.52, 0.16], [-0.17, 0.13, 0.0]], [[0.12, 0.5, 0.02], [0.13, 0.06, 0.08]]], tilt: 0.08 })
  b.limb([-0.3, 1.94, 0.13], [-0.16, 2.2, 0.16], 0.035, 0.07, GOLD, b.fine ? 6 : 4); if (b.fine) b.limb([-0.3, 1.94, 0.13], [-0.4, 1.88, 0.16], 0.035, 0.012, GOLD, 5, false)
  b.at(0.42, 1.16, 0.28, () => b.lathe([[0.04, 0], [0.13, 0.04], [0, 0.03]], b.fine ? 7 : 4, GOLD))
  if (b.fine) b.both(() => { for (const q of both) b.tri([q * 0.2, 0.98, -0.02], [q * 0.22, 0.86, 0.02], [q * 0.52, 0.78 + 0.06 * q, -0.1], 0xc8452c) }) // the sash flying
}, 0, [-0.5 * s, 0.5, 0.5].map((v) => v * 1.06))

// ------------------------------------------------------------ 1. the old temple
function temple(b) {
  const o = size.tuscan, { half: X, back: Z0, front: Z1, podium: Y, risers: N, tread: T, col: H, beam: E, over: O, rise: K } = o, r = H / 14, ax = X - 0.55, az = Z1 - 0.5, zc = -1.75, wx = ax + 0.15, wz = Z0 + 0.38, by = Y + H, sw = 2.35, foot = Z1 + T * (N - 1)
  podium(b, -X, X, Z0, Z1, Y, { sides: 'blr', turn: sw + 0.5 })
  // cheeks beside the steps, a fire bowl on each; a little above the step they meet
  const ch = Y - 0.16
  for (const s of both) podium(b, s > 0 ? sw : -sw - 0.55, s > 0 ? sw + 0.55 : -sw, Z1, foot, ch, { sides: 'flr', bare: true })
  for (const s of both) plate(b, F(Z1), s > 0 ? sw + 0.55 : -X, s > 0 ? X : -sw - 0.55, 0, Y, TUFA2)
  for (const s of both) plate(b, F(Z1), s > 0 ? sw : -sw - 0.55, s > 0 ? sw + 0.55 : -sw, ch, Y, TUFA3)
  steps(b, -sw, sw, Z1, Y, N, T)
  for (const s of both) b.at(s * (sw + 0.275), ch, foot - 0.4, () => { if (!b.level) return; b.lathe([[0.19, 0, 0.8], [0.08, 0.1], [0.08, 0.42], [0.24, 0.6], [0.24, 0.66], [0, 0.6]], b.fine ? 8 : 5, [TUFA3, TUFA3, TUFA3, TUFA3, INK]); flame(b, 0, 0.6, 0, 0.95) })
  // columns: four in front, one behind each corner
  for (const x of [-ax, -ax * 0.4, ax * 0.4, ax]) tuscan(b, x, Y, az, H, r)
  for (const s of both) tuscan(b, s * ax, Y, az - 1.5, H, r)
  // the god's house
  const hole = { u0: -o.door / 2, u1: o.door / 2, v0: Y, v1: Y + o.high }, S = (x) => by + E - 0.02 + K * (wx - Math.abs(x)) - 0.07
  plaster(b, F(zc), -wx, wx, Y, by + E, { holes: [hole] }); plaster(b, B(wz), -wx, wx, Y, by); for (const [m, a, c] of [[R(wx), -zc, -wz], [L(-wx), wz, zc]]) plaster(b, m, a, c, Y, by)
  const e = 0.035, foots = [[R(wx), -zc - e, -wz + e], [B(wz), -wx - e, wx + e], [L(-wx), wz - e, zc + e], [F(zc), -wx - e, -2.1], [F(zc), 2.1, wx + e]]
  for (const [m, a, c] of foots) { plate(b, m, a, c, Y, Y + 0.55, WINE, 0.035, 0.75); if (b.fine) plate(b, m, a, c, Y + 0.55, Y + 0.62, GOLD, 0.035) }
  room(b, 1.6, -4.4, zc - 0.4, Y, by - 0.05); portal(b, 0, Y, zc, o.door, o.high)
  // timber beams under painted plaques
  const bw = 0.23
  b.box(0, by, az, 2 * ax + 2 * bw, E, 2 * bw, P.wood, b.level ? 'fbd' : 'fd'); plaques(b, F(az + bw), -ax - bw, ax + bw, by, by + E, 0.02)
  for (const s of both) { const m = s > 0 ? R(ax + bw) : L(-ax - bw), a = s > 0 ? -az - bw : wz - 0.05, c = s > 0 ? -wz + 0.05 : az + bw; plaques(b, m, a, c, by, by + E, 0.02, { pitch: 0.66 }); b.box(s * ax, by, (az - bw + zc) / 2, 2 * bw, E, az - bw - zc, P.wood, b.level ? (s > 0 ? 'ld' : 'rd') : 'd') }
  plaques(b, B(wz - 0.05), -ax - bw, ax + bw, by, by + E, 0, { pitch: 0.8 }); vent(b, B(wz), 0, 6.0, 0.7); if (b.level) b.box(0, by - 0.0, wz - 0.02, 2 * wx, 0.01, 0.07, P.wood, 'd')
  b.quad([-ax, by + 0.3, zc], [ax, by + 0.3, zc], [ax, by + 0.3, az], [-ax, by + 0.3, az], P.plank) // the porch ceiling
  if (b.fine) for (const i of range(5)) b.box(-ax + (2 * ax * (i + 0.5)) / 5, by + 0.14, (az + zc) / 2, 0.16, 0.16, az - zc - 0.4, P.wood, 'lrd')
  // the roof, far out over everything, on beam ends with painted faces
  const W = ax + bw + O, yE = by + E - 0.01 - K * O, rz = az + bw + O, top = gabled(b, { W, z0: wz - 0.48, z1: rz, yE, rise: K, pitch: 1.02, row: 1.5, crown: 0.85 })
  tympanum(b, F(az + bw - 0.06), ax + bw, by + E - 0.02, top, dim(0xffffff, 0.95), 1); tympanum(b, B(wz), wx, by, top, P.plaster, 1)
  if (b.level) for (const x of [-ax - 0.02, 0, ax + 0.02]) { const h = 0.26, y = top(x) - h - (x ? 0.1 : 0.05); b.box(x, y, (az + bw + rz) / 2 - 0.12, 0.26, h, O - 0.02, P.wood, 'flrd'); if (b.fine) b.box(x, y - 0.03, rz - 0.13, 0.34, h + 0.02, 0.05, RED, 'fblrd'), b.box(x, y + 0.05, rz - 0.1, 0.18, 0.14, 0.03, GOLD, 'f') }
  if (b.fine) for (const s of both) for (const i of range(6)) { const z = wz + 0.3 + (i * (az - wz - 0.4)) / 5; b.at(s * (ax + bw + O * 0.46), yE + K * O * 0.54 - 0.2, z, () => b.box(0, 0, 0, O * 0.86, 0.13, 0.15, P.wood, 'fbd'), 0, 1, 0, -s * Math.atan(K)) }
  // the altar in the street
  altar(b, 0, 6.2, 1.15, 0.72, 1.1); lamp(b, 0, 1.9, 6.2, 3, 0); glow(b, 0, 1.27, 6.2, 0.8)
  // what people leave: thanks for cures, cakes, wine, flowers; a broom, doves; plaster that wants mending
  votive(b, -1.95, 1.0, 1.9, 'foot', 0.3); votive(b, -1.65, 1.0, 1.95, 'hand', -0.2); votive(b, 2.02, 0.8, 2.25, 'head', -0.3); votive(b, -2.05, 0.6, 2.55, 'head', 0.4); cakes(b, 1.55, 1.0, 1.92); fruit(b, 1.95, 0.4, 2.9); jug(b, -1.3, 1.0, 1.95, 0.75)
  if (b.level) { b.at(0, by - 0.02, az + bw + 0.03, () => { for (const i of [-1, 0, 1]) b.at((i * 2 * ax) / (i ? 2.86 : 1), 0, 0, () => wreath(b, i ? ax * 0.58 : ax * 0.78, i ? 0.24 : 0.34, 0.09, 6)) }); if (b.fine) b.limb([2.62, Y, zc + 0.6], [2.8, Y + 1.7, zc + 0.12], 0.025, 0.025, P.pale, 4, false); if (b.fine) b.at(2.6, Y, zc + 0.65, () => b.lathe([[0.15, 0], [0.04, 0.42]], 6, P.reed)) }
  dove(b, 2.2, top(2.2) + 0.28, 0.9, 1.2); dove(b, 1.9, top(1.9) + 0.28, 0.45, 2.2); dove(b, -0.7, 0, 4.6, 0.6); dove(b, -1.15, 0, 4.9, 2.1)
  patch(b, R(wx), 3.2, 3.4, 1.7, 1.1); patch(b, R(wx), 4.7, 4.1, 0.9, 0.7, 'mend'); patch(b, L(-wx), -3.6, 2.7, 1.5, 1); patch(b, B(wz), 1.4, 3.5, 1.7, 1.3); patch(b, B(wz), -1.4, 2.6, 1.5, 0.9, 'mend'); if (b.fine) { patch(b, L(-wx), -5.3, 3.3, 0.4, 1.4, 'crack'); patch(b, F(zc), -2.55, 4.42, 0.8, 0.42) }
  hanging(b, by + 0.3, by - 0.62, -0.4, 1, 4, 0.9)
  lamp(b, 0.7, 3.9, -2.7, 4.5, 0); for (const s of both) { lamp(b, s * (sw + 0.275), 1.95, foot - 0.4, 2.8, 0); glow(b, s * (sw + 0.275), ch + 0.78, foot - 0.4, 0.8) }
}

// ------------------------------------------------------------ 2. the walled shrine: a painted room with half columns, in a yard with its tree
function sacellum(b) {
  const { half: X, back: Z0, front: Z1, podium: Y, col: H, wall: WH, gate: G } = size.sacellum, by = Y + H, E = 0.42, door0 = 1.5, high = 2.75
  podium(b, -X - 0.12, X + 0.12, Z0 - 0.12, Z1 + 0.42, Y, { big: 0.7 })
  const zs = Z1 + 0.5; steps(b, -1.25, 1.25, zs, Y, 2, 0.34); if (b.level) for (const s of both) plate(b, s > 0 ? R(1.25) : L(-1.25), s > 0 ? -zs - 0.34 : zs, s > 0 ? -zs : zs + 0.34, 0, Y / 2, TUFA2)
  plaster(b, F(Z1), -X, X, Y, by + E, { holes: [{ u0: -door0 / 2, u1: door0 / 2, v0: Y, v1: Y + high }] }); plaster(b, R(X), -Z1, -Z0, Y, by + E); plaster(b, L(-X), Z0, Z1, Y, by + E); plaster(b, B(Z0), -X, X, Y, by + E)
  room(b, 1.45, -4.3, Z1 - 0.4, Y, by - 0.15, { wall: 0xd98a4a, back: 0x7c2b22, foot: 0x2f5a62 }); portal(b, 0, Y, Z1, door0, high, { t: 0.18, leaves: false })
  for (const x of [-X + 0.17, -1.2, 1.2, X - 0.17]) ionic(b, x, Y, Z1, H, 0.2, true)
  // painted red between the columns
  for (const s of both) { const u = s > 0 ? [1.42, X - 0.39] : [-X + 0.39, -1.42]; b.flag(3, () => plate(b, F(Z1), ...u, Y + 0.55, Y + 2.55, 0xf0e6da, 0.03)); if (b.fine) for (const v of [Y + 0.5, Y + 2.55]) plate(b, F(Z1), ...u, v, v + 0.06, GOLD, 0.04) }
  // the beam: white, a painted frieze on it, in other colours than the big temple's
  const deco = { pair: [0x3f6a4a, WINE], top: 0x3f6a4a }
  b.frame([[0.06, by, 0.7], [0.24, by], [0.24, by + 0.16], [0.18, by + 0.17, 0.8], [0.18, by + E]], -X, X, Z0, Z1, [WHITE, WHITE, WHITE, WHITE], 9, 'f'); if (b.level) { for (const s of both) { const m = s > 0 ? R(X) : L(-X); b.quad(m(s > 0 ? -Z1 - 0.24 : Z1, by, 0.24), m(s > 0 ? -Z1 : Z1 + 0.24, by, 0.24), m(s > 0 ? -Z1 : Z1 + 0.24, by + E, 0.18), m(s > 0 ? -Z1 - 0.24 : Z1, by + E, 0.18), WHITE); b.box(s * (X + 0.12), by, Z1 - 0.02, 0.24, E, 0.05, WHITE, 'b') } plaques(b, F(Z1 + 0.19), -X - 0.15, X + 0.15, by + 0.18, by + E - 0.02, 0, deco) }
  const O = 0.5, K = 0.5, W = X + O, yE = by + E - 0.02 - K * O, top = gabled(b, { W, z0: Z0 - 0.4, z1: Z1 + 0.62, yE, rise: K, pitch: 0.82, row: 1.15, deep: 0.16, crown: 0.8, disc: true, deco })
  b.flag(3, () => tympanum(b, F(Z1 + 0.12), X, by + E - 0.02, top, 0xe8dccb)); tympanum(b, B(Z0), X, by + E, top, P.plaster, 1); vent(b, B(Z0), 0, by + E + 0.08, 0.6)
  for (const [m, a, c] of [[R(X), -Z1, -Z0 + 0.03], [B(Z0), -X - 0.03, X + 0.03], [L(-X), Z0 - 0.03, Z1]]) if (b.level) { plate(b, m, a, c, Y, Y + 0.6, WINE, 0.03, 0.75); if (b.fine) plate(b, m, a, c, Y + 0.6, Y + 0.67, GOLD, 0.03) }
  // the yard: low walls with a tile coping, piers at the gate, its leaves folded back flat
  const wall = (x0, z0, x1, z1, h) => { const w = Math.abs(x1 - x0) || 0.3, d = Math.abs(z1 - z0) || 0.3, x = (x0 + x1) / 2, z = (z0 + z1) / 2; b.flag(1, () => { if (!b.level) return b.box(x, 0, z, w, h, d, P.plaster, w > d ? 'fb' : 'lrf'); if (d > w) plate(b, F(z + d / 2), x - w / 2, x + w / 2, 0, h, P.plaster, 0, 0.78), plate(b, B(z - d / 2), -x - w / 2, -x + w / 2, 0, h, P.plaster, 0, 0.78); w > d ? (plate(b, F(z + d / 2), x - w / 2, x + w / 2, 0, h, P.plaster, 0, 0.78), plate(b, B(z - d / 2), -x - w / 2, -x + w / 2, 0, h, P.plaster, 0, 0.78)) : (plate(b, R(x + w / 2), -z - d / 2, -z + d / 2, 0, h, P.plaster, 0, 0.78), plate(b, L(x - w / 2), z - d / 2, z + d / 2, 0, h, P.plaster, 0, 0.78)) })
    if (!b.level) return b.box(x, h - 0.02, z, w + 0.1, 0.1, d + 0.1, TILE, 't')
    const along = w > d, l = along ? w : d, n = b.fine ? Math.round(l / 0.62) : 1, q = (u, a, y) => (along ? [x - l / 2 + l * u, y, z + a] : [x + a, y, z + l / 2 - l * u]) // two little slopes of tile
    b.flag(2, () => { for (const i of range(n)) { const c = b.fine ? b.jit([0xe37c47, 0xc55230, 0xd9683c][i % 3], 0.06) : TILE, g = b.fine ? 0.012 / l : 0; for (const s of both) { const a = i / n + g, e = (i + 1) / n - g; s > 0 ? b.quad(q(a, 0.26, h), q(e, 0.26, h), q(e, 0, h + 0.2), q(a, 0, h + 0.2), c) : b.quad(q(e, -0.26, h), q(a, -0.26, h), q(a, 0, h + 0.2), q(e, 0, h + 0.2), c) } } })
    for (const s of both) { const e = s > 0 ? [0, 1] : [1, 0]; b.quad(q(e[0], s * 0.26, h - 0.07), q(e[1], s * 0.26, h - 0.07), q(e[1], s * 0.26, h), q(e[0], s * 0.26, h), dim(TILE, 0.7)); b.quad(q(e[1], s * 0.14, h - 0.07), q(e[1], s * 0.26, h - 0.07), q(e[0], s * 0.26, h - 0.07), q(e[0], s * 0.14, h - 0.07), dim(TILE, 0.6)) }
    for (const u of [0, 1]) b.both(() => b.tri(q(u, -0.26, h), q(u, 0.26, h), q(u, 0, h + 0.2), dim(TILE, 0.8))) }
  const A = 4.7, zf = 5.5, zb = -5.67, g = G / 2, p = 0.46
  for (const s of both) { wall(s * A, zb - 0.15, s * A, zf + 0.15, WH); wall(s * (g + p - 0.04), zf, s * (A - 0.15), zf, WH); wall(s * (X + 0.3), zb, s * (A - 0.15), zb, WH)
    b.box(s * (g + p / 2), 0, zf, p, 2.3, p, TUFA3, b.level ? 'fblr' : 'fblrt'); if (b.level) { b.box(s * (g + p / 2), 0, zf, p + 0.1, 0.28, p + 0.1, TUFA2, 'fblrt'); b.box(s * (g + p / 2), 2.3, zf, p + 0.16, 0.14, p + 0.16, P.travertine, 'fblrtd'); b.at(s * (g + p / 2), 2.44, zf, () => b.lathe([[0.1, 0], [0.17, 0.12], [0.09, 0.3], [0, 0.42]], b.fine ? 7 : 4, TUFA3)) }
    if (b.level) b.flag(3, () => b.box(s * (g + p + 0.64), 0.08, zf - 0.22, 1.24, 1.3, 0.07, 0xf0e6da, b.level ? 'fblrt' : 'b')); if (b.fine) for (const y of [0.3, 1.05]) b.box(s * (g + p + 0.64), y, zf - 0.265, 1.2, 0.09, 0.03, P.iron, 'bt') }
  altar(b, 0, 2.3, 1.05, 0.72, 1.08, { step: false }); lamp(b, 0, 1.9, 2.3, 3, 0); glow(b, 0, 1.25, 2.3, 0.8)
  b.at(-3.1, 0, 0.45, () => holyTree(b, false))
  // on the other side: a bench, a table for offerings, a jar for the altar's water
  if (b.level) { b.box(4.25, 0.42, 0.6, 0.5, 0.12, 2.2, P.travertine, 'fblrtd'); for (const z of [-0.2, 1.4]) b.box(4.25, 0, z, 0.38, 0.42, 0.22, TUFA, 'fblr'); amphora(b, 4.25, 0, 3.4, 0.95); amphora(b, 4.2, 0, 3.95, 0.8, P.clayPale) }
  cakes(b, 0.85, Y, -0.99); jug(b, -0.95, Y, -1.0, 0.8); fruit(b, 4.25, 0.54, 0.1); votive(b, 1.65, Y, -1.05, 'foot', -0.2); votive(b, 1.95, Y, -1.08, 'hand', -0.3); votive(b, 2.2, Y, -1.05, 'head', -0.4); votive(b, -1.65, Y, -1.05, 'head', 0.3); votive(b, -1.95, Y, -1.05, 'foot', 0.1); votive(b, -2.22, Y, -1.05, 'hand', 0.2)
  dove(b, 1.1, 0, 0.6, 2.4); dove(b, 1.6, 0, 0.9, 1.2); dove(b, 4.7, WH + 0.18, 2.4, -1.4)
  b.at(0, by - 0.02, Z1 + 0.27, () => wreath(b, 2.2, 0.3, 0.08))
  patch(b, R(X), 3.3, 2.6, 1.5, 1.2); patch(b, L(-X), -4.2, 3, 1.3, 1); patch(b, B(Z0), 0.7, 2.4, 1.5, 1.2); patch(b, B(Z0), -1.1, 3.3, 1.1, 0.8, 'mend'); patch(b, F(zf + 0.15), 3.1, 0.7, 1.1, 0.7); patch(b, F(zf + 0.15), -2.7, 0.8, 0.9, 0.6, 'mend'); if (b.fine) patch(b, L(-A - 0.15), 1.2, 0.6, 1.1, 0.7)
  lamp(b, 0.6, 3.2, -2.4, 4.2, 0); lamp(b, 0, 2.9, Z1 + 0.8, 2, 0, 2)
}

// ------------------------------------------------------------ 3. the guild's shrine-house, a unit of a row
function guild(b) {
  const { width, front: FZ, back: BZ, eaves: EY, rise: K, over: O, floor: Y, porch: G } = size.row, X = width / 2, ZC = (FZ + BZ) / 2, D = (FZ - BZ) / 2, RUN = D + O, y = (s) => EY + K * (D - RUN * (1 - s)) + 0.08, H = 3.75, top0 = Y + H, zr = 1.1, m = F(FZ)
  // walls: blind at the sides
  const win = (u, leaf, w = 0.8, more = {}) => casement(u, 4.65, w, 1.15, leaf, 0x8a3527, more), up = [win(-3.5, 'open'), win(3.5, 'half', 0.8, { pot: 1 })], low = [door(-3.5, 1.05, 0.12, 2.35)]
  plaster(b, m, -X, X, 0, EY, { holes: [{ u0: -G, u1: G, v0: 0, v1: top0 }, ...(b.fine ? [...low, ...up] : [])] }); oldFace(b, [m, 0], 0, EY, P.plaster, [...low, ...up])
  const back = [{ ...door(0.6, 1.05, 0.1, 2.2) }, casement(-2.2, 4.7, 0.7, 1, 'open', RAW), casement(1.6, 4.75, 0.7, 1, 'half', RAW)]
  plaster(b, B(BZ), -X, X, 0, EY, { holes: b.fine ? back : [] }); oldFace(b, [B(BZ), 0], 0, EY, P.plaster, back)
  for (const [s, q] of [[1, R(X)], [-1, L(-X)]]) { plaster(b, q, s > 0 ? -FZ : BZ, s > 0 ? -BZ : FZ, 0, EY); b.flag(1, () => { const p = [[s * X, EY, FZ], [s * X, EY, BZ], [s * X, EY + D * K, ZC]]; s > 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) }); patch(b, q, s > 0 ? -2 : 2, 5.4, 1.9, 1.3, 'mud'); patch(b, q, s > 0 ? 0.6 : -0.6, 3.6, 1.6, 1.1, 'mend') }
  for (const [a, c] of [[-X, -G], [G, X]]) dado(b, [(u, v, h) => m((a + c) / 2 + u, v, h), c - a], 0, 1.05, WINE, a < 0 ? [{ ...low[0], u0: low[0].u0 - (a + c) / 2, u1: low[0].u1 - (a + c) / 2 }] : [], GOLD)
  if (b.level) for (const [a, c] of [[-X, -G - 0.3], [G + 0.3, X]]) bar(b, m, a, 3.95, c, 3.95, 0.2, 0.07, P.wood)
  // the main roof, one with the neighbours'
  const long = Math.hypot(RUN, RUN * K), T = { pitch: 1.02, row: 1.5 }
  slope(b, (u, s, h) => [-X + width * u, y(s) + h, ZC + RUN * (1 - s)], width, long, T); slope(b, (u, s, h) => [X - width * u, y(s) + h, ZC - RUN * (1 - s)], width, long, T)
  if (b.level) ridge(b, [-X, y(1) - 0.02, ZC], [X, y(1) - 0.02, ZC])
  for (const x of [-X + 0.01, X - 0.01]) for (const e of [RUN, -RUN]) b.both(() => b.quad([x, y(0) - 0.17, ZC + e], [x, y(1) - 0.17, ZC], [x, y(1), ZC], [x, y(0), ZC + e], P.wood))
  if (b.fine) for (const s of both) for (const i of range(7)) b.at(-X + 0.3 + ((width - 0.6) * i) / 6, y(0) + K * O * 0.5 - 0.17, ZC + s * (RUN - O * 0.5), () => b.box(0, 0, 0, 0.13, 0.13, O, P.wood, 'flrd'), 0, 1, s * Math.atan(K))
  // the shrine: a room open to the street behind two white columns
  b.at(0, 0, 0, () => room(b, G, zr, FZ - 0.02, Y, top0, { wall: 0xe0a84a, back: 0x2f6a78, foot: WINE }))
  for (const s of both) plate(b, F(FZ + 0.12), s > 0 ? 1.55 : -G, s > 0 ? G : -1.55, 0, Y, TUFA3); b.quad([-G, Y, FZ + 0.12], [G, Y, FZ + 0.12], [G, Y, FZ - 0.05], [-G, Y, FZ - 0.05], 0xd9bf92)
  steps(b, -1.55, 1.55, FZ + 0.12, Y, 3, 0.32); if (b.level) for (const s of both) { b.box(s * 1.75, 0, FZ + 0.44, 0.4, Y - 0.06, 0.66, TUFA3, 'flrt'); b.at(s * 1.75, Y - 0.06, FZ + 0.5, () => { b.lathe([[0.12, 0], [0.18, 0.14], [0.15, 0.2], [0, 0.17]], b.fine ? 7 : 4, P.clay); b.blob(0, 0.36, 0, 0.21, 0.24, 0.21, b.jit(P.leafDark, 0.08), b.fine ? 6 : 4) }) } // myrtle in pots
  for (const s of both) { ionic(b, s * 0.98, Y, FZ - 0.18, H, 0.23); b.box(s * (G - 0.06), Y, FZ - 0.1, 0.36, H, 0.36, WHITE, b.level ? 'fblr' : 'f') }
  b.box(0, top0 - 0.02, FZ - 0.06, 2 * G + 0.4, 0.38, 0.44, P.wood, b.level ? 'fbd' : 'f'); plaques(b, F(FZ + 0.16), -G - 0.2, G + 0.2, top0, top0 + 0.36, 0.02, { teeth: true })
  // its own little gable over the street
  const gx = G + 0.62, gz = FZ + 0.95, yE = top0 + 0.35 - 0.42 * 0.42, S = gabled(b, { W: gx, z0: FZ - 0.02, z1: gz, yE, rise: 0.42, pitch: 0.78, row: 1.2, deep: 0.17, ante: 0, crown: 0, end: false, deco: { teeth: true } })
  b.flag(3, () => tympanum(b, F(FZ + 0.17), G + 0.2, top0 + 0.35, S, 0xe8dccb))
  if (b.level) for (const s of both) { b.box(s * (G + 0.1), top0 + 0.0, FZ + 0.5, 0.2, 0.2, 0.78, P.wood, 'flrd'); b.limb([s * (G + 0.1), top0 - 0.75, FZ + 0.02], [s * (G + 0.1), top0 + 0.02, FZ + 0.62], 0.07, 0.07, P.wood, b.fine ? 5 : 3, false) }
  // the altar by the steps, the members' bench, the notice board
  altar(b, 2.62, FZ + 0.78, 0.72, 0.56, 1, { step: false }); lamp(b, 2.62, 1.75, FZ + 0.9, 2.6, 0); glow(b, 2.62, 1.17, FZ + 0.78, 0.7)
  if (b.level) { b.box(3.85, 0.4, FZ + 0.24, 1.15, 0.12, 0.46, P.travertine, 'flrtd'); for (const s of both) b.box(3.85 + s * 0.4, 0, FZ + 0.2, 0.2, 0.4, 0.36, TUFA, 'flr'); plate(b, m, 2.75, 4.3, 2.0, 3.35, 0xfff4dc, 0.04); for (const v of [2.0, 3.35]) bar(b, m, 2.7, v, 4.35, v, 0.09, 0.08, P.wood); for (const u of [2.75, 4.3]) bar(b, m, u, 2.0, u, 3.35, 0.09, 0.08, P.wood) } else plate(b, m, 2.75, 4.3, 2.0, 3.35, 0xf0dcb8, 0.05)
  b.at(0, top0 - 0.03, FZ + 0.2, () => { for (const i of [-1, 0, 1]) b.at(i * 1.42, 0, 0, () => wreath(b, i ? 1.0 : 1.7, i ? 0.26 : 0.38, 0.09, 6)) })
  cakes(b, 0.62, Y, 3.5); fruit(b, -0.7, Y, 3.55); jug(b, -0.28, Y, 3.75, 0.8); if (b.level) for (const s of both) b.at(s * 1.75, Y, 1.75, () => { b.lathe([[0.17, 0], [0.04, 0.12], [0.035, 1.35], [0.15, 1.45], [0, 1.4]], b.fine ? 6 : 4, C.bronze); flame(b, 0, 1.42, 0, 0.7) })
  // the guild's two banners, carried on feast days
  if (b.level) for (const s of both) { b.limb([s * 1.98, Y, 2.5], [s * 1.98, Y + 3.0, 2.5], 0.03, 0.03, P.wood, 4, false); b.flag(3, () => b.both(() => b.quad([s * 2.0 - 0.02, Y + 1.7, 2.2], [s * 2.0 - 0.02, Y + 1.7, 2.8], [s * 1.98, Y + 2.85, 2.8], [s * 1.98, Y + 2.85, 2.2], 0xffffff))) }
  // behind: a yard and the shed where the dinners are cooked
  const Z = -5.95, t = 0.24, h = 2.1, box = (x, z, w, d, f) => { b.flag(1, () => b.box(x, 0, z, w, h, d, P.plaster, f)); b.box(x, h, z, w + (w > d ? 0 : 0.08), 0.1, d + (w > d ? 0.08 : 0), TILE, b.level ? f + 't' : 't') }
  for (const s of both) box(s * (X - t / 2), (Z + BZ) / 2, t, BZ - Z, 'lrb'); box(0, Z + t / 2, width - 2 * t, t, 'fb')
  const k0 = -X + t, k1 = -1.6, kz = -5.4, lo = 2.3, hi = 3.35; plaster(b, R(k1), -BZ, -kz, 0, lo); plaster(b, B(kz), -k1, -k0, 0, lo); b.flag(1, () => { b.tri([k1, lo, BZ], [k1, lo, kz], [k1, hi, BZ], P.plaster); b.tri([k0, lo, kz], [k0, lo, BZ], [k0, hi, BZ], P.plaster) }); if (b.level) { plate(b, R(k1), 3.4, 4.35, 0.05, 2, P.oak, 0.03); plate(b, L(k0), kz, BZ, 1.9, lo, dim(P.tufa, 0.9)) }
  slope(b, (u, s, q) => [k1 + 0.2 - (k1 + 0.2 - k0 + 0.02) * u, lo - 0.06 + (hi - lo + 0.13) * s + q, kz - 0.3 + (BZ - kz + 0.3) * s], k1 - k0 + 0.2, 3.3, { pitch: 1.0, row: 1.7 }); if (b.level) for (const x of [k0 - 0.01, k1 + 0.19]) b.both(() => b.quad([x, lo - 0.2, kz - 0.3], [x, hi - 0.1, BZ], [x, hi + 0.1, BZ], [x, lo + 0.02, kz - 0.3], P.wood))
  if (b.fine) amphora(b, 3.9, 0, -5.2, 0.9), amphora(b, 3.4, 0, -5.3, 0.8, P.clayPale)
  patch(b, m, -3.0, 3.35, 0.9, 0.6); patch(b, m, 3.0, 6.1, 1.2, 0.5, 'mend'); patch(b, B(BZ), -3.2, 3.2, 1.4, 1)
  hanging(b, top0, 3.72, 3.1, 0.9, 4.5, 0.8); for (const s of both) glow(b, s * 1.75, Y + 1.55, 1.75, 0.5); lamp(b, 1.4, 2.7, 2.2, 3, 0); lamp(b, -3.5, 2.6, FZ + 0.8, 1.6, 0, 0)
}

// ------------------------------------------------------------ 4. the crossroads shrine
// Painted figures on a wall map, about (u, v), feet at v, s tall; f mirrors them.
function painted(b, m, u, v, s, f, kind) {
  let k = 0
  const q = (pts, c, h) => (b.fine || k++ < 4) && fan(b, m, pts.map(([x, y]) => [u + x * f * s, v + y * s]), c, h), skin = 0xb9754a
  if (kind === 'lar') { q([[-0.09, 0], [0, 0.02], [0.02, 0.36], [-0.07, 0.36]], skin, 0.02); q([[0.1, 0.05], [0.19, 0.02], [0.09, 0.36], [0, 0.36]], skin, 0.02); q([[-0.24, 0.32], [0.24, 0.26], [0.1, 0.6], [-0.08, 0.6]], 0x2f7f8c, 0.024); q([[-0.09, 0.56], [0.1, 0.56], [0.12, 0.8], [-0.1, 0.8]], 0x2f7f8c, 0.026); q([[-0.1, 0.55], [0.11, 0.55], [0.11, 0.62], [-0.1, 0.62]], 0xc8452c, 0.03); q([[0.08, 0.72], [0.12, 0.8], [0.3, 0.98], [0.33, 0.93]], skin, 0.028); q([[0.27, 0.96], [0.36, 0.94], [0.44, 1.12], [0.34, 1.16]], GOLD, 0.032); q([[-0.08, 0.78], [-0.1, 0.7], [-0.3, 0.6], [-0.31, 0.66]], skin, 0.028); q([[-0.38, 0.62], [-0.24, 0.62], [-0.27, 0.56], [-0.35, 0.56]], GOLD, 0.032) }
  else { q([[-0.15, 0], [0.15, 0], [0.13, 0.5], [0.1, 0.8], [-0.1, 0.8], [-0.14, 0.5]], kind === 'piper' ? 0xd9b06a : 0xfff6e0, 0.02); q([[-0.12, 0.1], [0.0, 0.1], [0.1, 0.76], [0.02, 0.8]], kind === 'piper' ? 0xb98a40 : 0xd8c8a4, 0.024); q([[0.06, 0.66], [0.08, 0.58], [0.3, 0.54], [0.31, 0.61]], skin, 0.028); if (kind === 'piper') q([[0.06, 0.88], [0.07, 0.85], [0.36, 0.72], [0.37, 0.76]], 0x6d3c24, 0.034) }
  q(range(6).map((i) => [Math.cos(i * 1.047) * 0.085, 0.9 + Math.sin(i * 1.047) * 0.1]), skin, 0.03); q([[-0.09, 0.9], [0.0, 0.94], [0.09, 0.95], [0.05, 1.02], [-0.06, 1.01]], kind === 'toga' ? 0xf0e2c0 : 0x4a2c20, 0.034)
}
function snake(b, m, u0, v0, l, f, crest) { // from the tail at (u0, v0), raising its head at the end
  const n = b.fine ? 11 : 5, p = range(n + 1).map((i) => { const t = i / n; return [u0 + f * l * t, v0 + (t > 0.66 ? (t - 0.66) * 1.75 * l : 0.13 * l * Math.sin(t * 14.3))] }), flat = { ...b, fine: false }
  for (const i of range(n)) bar(flat, m, ...p[i], ...p[i + 1], (0.05 + 0.11 * Math.min(1, (i + 1) / 5)) * l, 0.02 + 0.001 * (i % 2), i % 2 ? 0x6f7f30 : 0xb0862c)
  const [x, y] = p[n]; fan(b, m, [[x - f * 0.05 * l, y - 0.09 * l], [x + f * 0.17 * l, y - 0.02 * l], [x + f * 0.16 * l, y + 0.05 * l], [x - f * 0.05 * l, y + 0.11 * l]], 0x6f7f30, 0.03); if (crest && b.fine) { fan(b, m, [[x - f * 0.05 * l, y + 0.06 * l], [x + f * 0.06 * l, y + 0.06 * l], [x, y + 0.17 * l]], RED, 0.034); fan(b, m, [[x + f * 0.0 * l, y - 0.05 * l], [x + f * 0.06 * l, y - 0.03 * l], [x + f * 0.02 * l, y - 0.14 * l]], RED, 0.034) }
}
// A woollen doll, one for each free man and woman, and a ball for each slave, hung up on the night before the feast.
const doll = (b, x, y, z, c, skirt) => b.level && b.at(x, y, z, () => { if (!b.fine) return b.at(0, -0.4, 0, () => b.lathe([[0.08, 0], [0, 0.36]], 3, c)); b.box(0, -0.1, 0, 0.012, 0.1, 0.012, P.rope, 'fr'); b.at(0, -0.16, 0, () => b.lathe([[0, -0.055], [0.055, 0.0], [0, 0.06]], 5, WOOL)); b.at(0, -0.42, 0, () => b.lathe(skirt ? [[0.085, 0], [0.035, 0.12], [0.05, 0.2], [0, 0.22]] : [[0.035, 0], [0.05, 0.1], [0.05, 0.2], [0, 0.22]], 5, c)); b.box(0, -0.265, 0, 0.23, 0.045, 0.04, c, 'fbtd'); if (!skirt) for (const s of both) b.box(s * 0.028, -0.5, 0, 0.04, 0.1, 0.04, c, 'fblr') }, x * 3)
const ball = (b, x, y, z, c, l = 0.2) => b.level && b.at(x, y - l, z, () => { if (b.fine) b.box(0, 0.05, 0, 0.012, l - 0.05, 0.012, P.rope, 'fr'); b.lathe([[0, -0.07], [0.07, 0], [0, 0.07]], b.fine ? 5 : 3, c) })
const YARN = [0xc8372a, WOOL, 0xe0a22c, 0x2f7f8c, 0xd98a6a, 0x7f9a44]
function compitum(b) {
  const { half: X, back: Z0, front: Z1, podium: Y, risers: N, tread: T, col: H } = size.compitum, by = Y + H, zc = -0.3, wx = 1.16, E = 0.24, wz = Z0 + 0.16, az = Z1 - 0.26, ax = wx - 0.12
  podium(b, -X, X, Z0, Z1, Y, { sides: 'blr', big: 0.75, turn: 1 }); const sw = 1.0
  for (const s of both) plate(b, F(Z1), s > 0 ? sw : -X, s > 0 ? X : -sw, 0, Y, TUFA3, 0, 0.85)
  steps(b, -sw, sw, Z1, Y, N, T); if (b.level) for (const s of both) for (const i of range(N - 1)) plate(b, s > 0 ? R(sw) : L(-sw), s > 0 ? -(Z1 + T * (N - 1 - i)) : Z1, s > 0 ? -Z1 : Z1 + T * (N - 1 - i), (Y * i) / N, (Y * (i + 1)) / N, TUFA2)
  // the little house: open in front, painted outside on its three walls
  plaster(b, R(wx), -zc, -wz, Y, by, { foot: 0.9 }); plaster(b, L(-wx), wz, zc, Y, by, { foot: 0.9 }); plaster(b, B(wz), -wx, wx, Y, by, { foot: 0.9 }); for (const s of both) b.box(s * (wx - 0.09), Y, zc - 0.03, 0.2, H, 0.07, WHITE, 'fblr')
  room(b, wx - 0.16, wz + 0.14, zc - 0.02, Y, by, { wall: 0xe3a83e, back: 0x2b6f86, foot: WINE })
  b.box(0, Y, -1.1, 1.8, 0.42, 0.56, 0xb5402c, 'ft'); if (b.fine) { b.box(0, Y + 0.38, -1.09, 1.84, 0.06, 0.62, P.travertine, 'ftd') }
  for (const s of both) b.at(s * 0.44, Y + 0.44, -1.06, () => b.lit(0.45, () => lar(b, s)))
  if (b.fine) flame(b, 0, Y + 0.55, -0.98, 0.45), b.at(0, Y + 0.44, -0.98, () => b.lathe([[0.05, 0], [0.09, 0.06], [0.07, 0.11], [0, 0.1]], 6, C.bronze))
  for (const s of both) tuscan(b, s * ax, Y, az, H, 0.15)
  // beams, roof
  b.box(0, by, az, 2 * ax + 0.32, E, 0.28, P.wood, b.level ? 'fbd' : 'f'); plaques(b, F(az + 0.14), -ax - 0.16, ax + 0.16, by, by + E, 0.015, { pitch: 0.3 })
  for (const s of both) { const m = s > 0 ? R(wx) : L(-wx), a = s > 0 ? -az - 0.14 : wz - 0.02, c = s > 0 ? -wz + 0.02 : az + 0.14; plaques(b, m, a, c, by, by + E, 0.05, { pitch: 0.32 }); if (b.level) b.box(s * (wx - 0.13), by, (az + zc) / 2, 0.34, E, az - zc - 0.28, P.wood, s > 0 ? 'ld' : 'rd') } plate(b, B(wz - 0.02), -wx - 0.05, wx + 0.05, by, by + E, CREAM)
  if (b.level) b.quad([-ax, by + 0.16, zc], [ax, by + 0.16, zc], [ax, by + 0.16, az], [-ax, by + 0.16, az], P.plank)
  const O = 0.5, K = 0.5, W = wx + O, yE = by + E - 0.01 - K * O, top = gabled(b, { W, z0: wz - 0.2, z1: az + 0.52, yE, rise: K, pitch: 0.48, row: 0.62, deep: 0.13, ante: 0.62, crown: 0.62, face: true })
  b.flag(3, () => tympanum(b, F(az + 0.1), wx, by + E - 0.01, top, 0xe8dccb)); tympanum(b, B(wz), wx, by, top, P.plaster, 1)
  if (b.level) b.at(0, by + E + 0.24, az + 0.1, () => b.lit(0.4, () => { b.relief(range(b.fine ? 10 : 6).map((i) => [Math.cos((i * tau) / (b.fine ? 10 : 6)) * 0.2, Math.sin((i * tau) / (b.fine ? 10 : 6)) * 0.2]), 0.05, GOLD, 0.7, 0.7) }))
  // each side its own picture and its own altar: Lares to the left, the neighbours at their sacrifice to the right, the snakes behind
  const zm = (wz + zc) / 2, w2 = (zc - wz) / 2 - 0.1, panel = (m, u, w, v0, v1) => { plate(b, m, u - w, u + w, v0, v1, 0xf8e8c0, 0.012); if (b.level) for (const [p, q, r, t] of [[u - w, v0, u + w, v0], [u - w, v1, u + w, v1], [u - w, v0, u - w, v1], [u + w, v0, u + w, v1]]) bar({ ...b, fine: false }, m, p, q, r, t, 0.06, 0.02, RED) }
  b.lit(0.01, () => {
    const l = L(-wx), r = R(wx), k = B(wz), v = Y + 0.42
    panel(l, zm, w2, v - 0.14, by - 0.22); panel(r, -zm, w2, v - 0.14, by - 0.22); panel(k, 0, 0.95, Y + 0.2, by - 0.22)
    if (b.level) { for (const s of both) painted(b, l, zm + s * 0.27, v - 0.02, 0.98, s, 'lar'); painted(b, r, -zm - 0.3, v - 0.02, 1.0, 1, 'toga'); painted(b, r, -zm + 0.33, v - 0.02, 0.92, -1, 'piper'); if (b.fine) { plate(b, r, -zm - 0.06, -zm + 0.1, v, v + 0.34, 0xb5402c, 0.02); fan(b, r, [[-zm - 0.04, v + 0.34], [-zm + 0.08, v + 0.34], [-zm + 0.02, v + 0.54]], C.ember, 0.024) }
      for (const s of both) snake(b, k, -s * 0.87, Y + 0.55, 0.68, s, s > 0); plate(b, k, -0.11, 0.11, Y + 0.34, Y + 0.95, 0xb5402c, 0.02); plate(b, k, -0.15, 0.15, Y + 0.95, Y + 1.02, GOLD, 0.024); if (b.fine) for (const x of [-0.07, 0.06]) fan(b, k, range(6).map((i) => [x + Math.cos(i * 1.047) * 0.05, Y + 1.08 + Math.sin(i * 1.047) * 0.07]), 0xfff6e0, 0.03) }
  })
  for (const s of both) { b.at(s * (X + 0.27), 0, zm, () => altar(b, 0, 0, 0.72, 0.42, 0.92, { step: false }), (s * pi) / 2); lamp(b, s * 1.85, 1.6, zm, 2.2, 0); glow(b, s * (X + 0.27), 1.1, zm, 0.5) }
  // the feast of the Compitalia: dolls and balls on cords, green garlands, a yoke nailed up
  const cord = (p, q, n, k, at) => { for (const i of range(b.fine ? n : Math.ceil(n / 4))) { const t = at ? at[i] : (i + 0.5) / (b.fine ? n : Math.ceil(n / 4)), f = p.map((v, j) => v + (q[j] - v) * t), y = f[1] - 0.09 * 4 * t * (1 - t), c = YARN[(i * 2 + k) % 6]; (i + k) % 3 === 1 ? ball(b, f[0], y, f[2], c, 0.16 + 0.12 * fleck(i, k)) : doll(b, f[0], y, f[2], c, (i + k) % 2) } if (b.level) for (const i of range(b.fine ? 4 : 1)) { const g = (t) => [p[0] + (q[0] - p[0]) * t, p[1] - 0.36 * t * (1 - t), p[2] + (q[2] - p[2]) * t], n = b.fine ? 4 : 1; b.limb(g(i / n), g((i + 1) / n), 0.014, 0.014, P.rope, 3, false) } }
  b.sway(0.03, () => { cord([-ax + 0.1, by - 0.12, az + 0.03], [ax - 0.1, by - 0.12, az + 0.03], 4, 0, b.fine ? [0.05, 0.17, 0.83, 0.95] : [0.08, 0.92]); for (const s of both) cord([s * (wx + 0.04), by - 0.08, az - 0.1], [s * (wx + 0.04), by - 0.08, zc + 0.1], 4, s > 0 ? 2 : 1) })
  b.at(0, by + 0.02, az + 0.18, () => { for (const s of both) b.at(s * 0.53, 0, 0, () => wreath(b, 1.0, 0.2, 0.08, 6)) })
  if (b.level) b.at(-0.0, Y + 0.12, wz - 0.03, () => { b.at(0, by - Y - 0.24, 0, () => { b.limb([-0.62, 0, 0], [0, 0.07, 0], 0.045, 0.06, P.pale, b.fine ? 5 : 3); b.limb([0, 0.07, 0], [0.62, 0, 0], 0.06, 0.045, P.pale, b.fine ? 5 : 3); if (b.fine) for (const s of both) for (const u of both) b.limb([s * 0.36 + u * 0.13, 0.02, 0], [s * 0.36 + u * 0.05, -0.22, 0], 0.018, 0.018, P.wood, 3, false) }) }, pi)
  // left on the steps
  cakes(b, 0.68, Y * 0.75, Z1 + 0.15); fruit(b, -0.72, Y * 0.5, Z1 + 0.45); jug(b, -0.5, Y, Z1 - 0.2, 0.75); cakes(b, 0.62, Y, Z1 - 0.62); lampLit(b, -0.8, Y * 0.75, Z1 + 0.16); lampLit(b, 0.8, Y * 0.5, Z1 + 0.46); lampLit(b, 0.42, Y, Z1 - 0.1); lampLit(b, -0.84, Y * 0.25, Z1 + 0.76)
  if (b.fine) for (const [x, y, z, i] of [[0.35, Y * 0.5, 1.4, 0], [0.5, Y * 0.5, 1.42, 1], [-0.3, Y * 0.25, 1.7, 2], [0.1, Y * 0.75, 1.1, 3]]) lump(b, x, y, z, 0.06, 0.05, YARN[[0, 2, 0, 1][i]]) // fallen flowers
  dove(b, 0.5, top(0.5) + 0.3, 0.2, 1.8)
  hanging(b, by + 0.16, by - 0.3, zc + 0.3, 0.6, 3.6, 0.6)
}

// ------------------------------------------------------------ 5. loose altars, and a holy tree
function roundAltar(b) {
  const n = b.fine ? 14 : b.level ? 8 : 5
  if (b.level) b.box(0, 0, 0, 1.35, 0.16, 1.35, TUFA2, 'fblrt')
  const y = b.level ? 0.16 : 0
  b.at(0, y, 0, () => b.lathe(b.fine ? [[0.5, 0, 0.8], [0.5, 0.1], [0.43, 0.18, 0.8], [0.4, 0.22], [0.4, 0.72], [0.43, 0.76, 0.75], [0.5, 0.84], [0.5, 0.93], [0.42, 0.94], [0, 0.9]] : [[0.5, 0], [0.4, 0.2], [0.4, 0.74], [0.5, 0.86], [0.5, 0.93], [0, 0.93]], n, P.travertine))
  if (!b.level) return
  for (const i of range(4)) b.at(0, 0, 0, () => { b.at(0, y + 0.6, 0.4, () => (b.fine ? oxSkull(b, 0.24, CREAM) : fan(b, F(0.02), [[-0.1, 0.1], [-0.04, -0.12], [0.04, -0.12], [0.1, 0.1]], CREAM, 0))); b.at(0, 0, 0, () => b.at(0, y + 0.62, 0.38, () => wreath(b, 0.5, 0.2, 0.07, 5)), pi / 4) }, (i * pi) / 2)
  cakes(b, -0.17, y + 0.92, 0.1); jug(b, 0.2, y + 0.92, 0.06, 0.62); if (b.fine) { lampLit(b, 0, y + 0.92, -0.2); for (const x of [0.3, -0.42]) b.at(x, 0.16, 0.5, () => { b.lathe([[0.05, 0], [0.08, 0.1], [0, 0.09]], 6, P.clay) }) }
  lamp(b, 0, 1.4, 0, 1.6, 0); glow(b, 0, 1.22, -0.11, 0.4)
}
// An old tree in a low fence, hung with wool and little masks, a shelf-altar at its foot. alone: with its own ground of offerings.
function holyTree(b, alone = true) {
  const F2 = b.fine, bark = 0x94785a, r = 0.78
  if (F2) { const p = [[0, -0.4, 0, 0.4], [0.05, 0.35, 0, 0.27], [0.14, 1.3, 0.04, 0.22], [0.02, 2.2, 0, 0.18], [0.08, 2.9, 0, 0.12]]; for (const i of range(4)) b.limb(p[i].slice(0, 3), p[i + 1].slice(0, 3), p[i][3], p[i + 1][3], b.jit(bark, 0.05), 7, false); for (const [q, w] of [[[1.0, 3.0, 0.35], 0.08], [[-0.95, 2.95, 0.3], 0.08], [[0.1, 3.1, -0.9], 0.07]]) b.limb([0.08, 1.75, 0.02], q, 0.13, w, bark, 5, false) }
  else b.limb([0, -0.3, 0], [0.08, 2.9, 0], b.level ? 0.3 : 0.34, 0.14, bark, b.level ? 5 : 3, false)
  const tone = [0x5f7d38, 0x7f9a44, 0x4d6b34]
  b.sway(0.04, () => { (F2 ? [[1.0, 3.2, 0.35, 0.9], [-0.95, 3.15, 0.35, 0.88], [0.1, 3.3, -0.85, 0.92], [0.05, 3.95, 0.05, 1.0], [0.1, 3.05, 0.95, 0.72]] : b.level ? [[0.6, 3.3, 0.2, 1.25], [-0.65, 3.35, 0.1, 1.2]] : [[0, 3.4, 0, 1.75]]).forEach(([x, y, z, q], i) => b.blob(x, y, z, q, q * 0.76, q * 0.94, F2 ? b.jit(tone[i % 3], 0.07) : tone[i % 2], F2 ? 8 : b.level ? 6 : 5)) })
  // the fence: posts and crossed laths
  const N = F2 ? 8 : b.level ? 6 : 4, at = (i, k = 1) => [Math.sin(((i + 0.5) * tau) / N) * r * k, Math.cos(((i + 0.5) * tau) / N) * r * k]
  for (const i of range(N)) { const [x, z] = at(i), [X, Z] = at(i + 1); if (!b.level) { if (alone) b.both(() => b.quad([x, 0, z], [X, 0, Z], [X, 0.7, Z], [x, 0.7, z], P.pale)); continue } b.limb([x, 0, z], [x, 0.84, z], 0.045, 0.04, P.wood, F2 ? 5 : 3, F2); for (const y of F2 ? [0.2, 0.66] : [0.6]) b.limb([x, y, z], [X, y, Z], 0.028, 0.028, P.pale, F2 ? 4 : 3, false); b.both(() => { for (const [p, q] of F2 ? [[0.22, 0.64], [0.64, 0.22]] : [[0.1, 0.6]]) b.quad([x, p - 0.025, z], [X, q - 0.025, Z], [X, q + 0.025, Z], [x, p + 0.025, z], P.pale) }) }
  // ribbons of wool round the trunk and from the boughs, clay masks turning in the wind
  if (b.level) { const c = [WOOL, 0xc8372a, WOOL, 0xe0a22c]; if (F2) for (const [y, k, q] of [[1.38, 0.24, 0], [1.46, 0.235, 1]]) b.at(0.12, y, 0.04, () => b.lathe([[k, 0], [k, 0.07]], 7, c[q])); fillet(b, 0.14, 1.42, 0.27, 0.55); fillet(b, 0.04, 1.48, 0.27, 0.4, 0xc8372a)
    b.sway(0.06, () => { for (const [i, [x, y, z]] of (F2 ? [[1.0, 2.75, 0.75], [-0.9, 2.7, 0.75], [0.5, 2.62, 1.2], [-0.45, 2.7, 1.1], [1.3, 2.75, 0], [-1.3, 2.7, 0], [0.6, 2.75, -1.1], [-0.5, 2.7, -1.15]] : [[0.9, 2.8, 0.75], [-0.8, 2.75, 0.8]]).entries()) { fillet(b, x, y, z, 0.62, c[i % 4]); if (F2 && i < 4) b.at(x + 0.22, y - 0.42, z, () => { b.box(0, 0.12, 0, 0.012, 0.34, 0.012, P.rope, 'fr'); b.both(() => b.relief([[0.1, -0.08], [0.12, 0.06], [0, 0.14], [-0.12, 0.06], [-0.1, -0.08], [0, -0.14]], 0.05, 0xd9946a, 0.7, 0.75)); for (const s of both) b.box(s * 0.045, 0.02, 0.045, 0.03, 0.03, 0.015, INK, 'f'); b.box(0, -0.06, 0.045, 0.06, 0.025, 0.015, INK, 'f') }, 0.4 * (i - 1.5)) } }) }
  if (!alone) return
  b.at(0, 0, 1.12, () => { b.box(0, 0, 0, 0.62, 0.62, 0.4, b.level ? TUFA3 : TUFA, b.level ? 'fblr' : 'ft'); if (!b.level) return; b.box(0, 0.62, 0, 0.8, 0.1, 0.5, P.travertine, 'fblrtd'); b.box(0, 0, 0, 0.74, 0.12, 0.5, TUFA2, 'fblrt'); cakes(b, -0.18, 0.72, 0.02); jug(b, 0.24, 0.72, 0, 0.62); b.at(0, 0.6, 0.21, () => wreath(b, 0.6, 0.16, 0.06, 5)) }); lampLit(b, 0.02, 0.72, 1.22)
  lamp(b, 0, 1.2, 1.4, 1.8, 0); glow(b, 0.02, 0.86, 1.31, 0.35)
}
const loose = (b) => { altar(b, 0, 0, 1.0, 0.72, 1.08); lampLit(b, 0.58, 0.14, 0.34); if (b.fine) { fillet(b, -0.36, 0.98, 0.37, 0.5); fillet(b, 0.36, 0.98, 0.37, 0.5, 0xc8372a) } lamp(b, 0, 1.8, 0, 3, 0); glow(b, 0, 1.25, 0, 0.8) }

const statues = Object.fromEntries(Object.entries(gods).map(([k, draw]) => [k, { w: 1.4, d: 0.9, h: 2.45, draw }])), signs = Object.fromEntries(Object.keys(gods).map((k) => [k + 'Sign', { w: 1, d: 0.1, h: 1, draw: sign(k) }]))
export default {
  id: 'aedes', kind: 'street', name: 'Aedes', sub: 'Small temples and street shrines, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'The old temple keeps Vitruvius’s rules for a Tuscan one: six parts long to five wide, columns seven times as tall as thick, wide timber eaves. Only the columns are taller, for our people.' },
    { kind: 'known', text: 'White columns, timber beams, painted clay plaques: a small temple at Largo Argentina looked much like this from about 240 BC until it burned, around 100 BC. Traces of its paint were found.' },
    { kind: 'known', text: 'A plastered tufa shrine of about 4.5 by 5.5 metres, with clay body parts given as thanks, was dug up in Rome’s eastern suburbs. It dates from the 200s or 100s BC.' },
    { kind: 'known', text: 'Neighbours hung up a woollen doll for each free person and a ball for each slave at the Compitalia, the winter feast of the crossroads.' },
    { kind: 'likely', text: 'The crossroads shrine has the steps, room and two columns of one found near the Colosseum. That one was built in 5 BC, after Augustus changed the cult; older ones probably looked similar.' },
    { kind: 'likely', text: 'Dancing Lares were a joke on stage by 200 BC. Pictures of them with two snakes are known from Pompeii, mostly painted later than 49 BC.' },
    { kind: 'known', text: 'In 64 BC the senate shut many guilds. In 58 BC Clodius opened them again, with new ones. Hence the notice, “Guild restored”; its words are ours.' },
    { kind: 'likely', text: 'Fortuna, Hercules, Mercury and Silvanus all had small shrines in Rome. Most of the evidence for them in the streets is later than 49 BC.' },
    { kind: 'guessed', text: 'The guild’s shrine-house, the walled shrine’s yard, gate, half columns and outdoor altar, the painted statues and signs, the holy tree’s ribbons and masks, and all wall colours.' },
  ],
  pieces: { tuscan: { w: 10, d: 14, draw: temple }, sacellum: { w: 10, d: 12, draw: sacellum }, row: { w: 9, d: 12, draw: guild }, compitum: { w: 4, d: 4, cell: 0.16, draw: compitum }, altar: { w: 1.4, d: 1.1, draw: loose }, altarRound: { w: 1.35, d: 1.35, draw: roundAltar }, tree: { w: 3.8, d: 3.6, draw: holyTree }, ...statues, ...signs },
}
