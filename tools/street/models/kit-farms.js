// Working places round the city: farms, workshops, stores, a watch post and a drill ground, one piece to a lot, and the
// repeated pieces of the two large ones (the Praetorians' camp and the Emporium). What is known and what is guessed: sources/works.md
import { P, C, dim, mix, pi, lamp, faces, face, walls, door, win, slit, slope, hull, fleck, TILES } from '../kit/parts.js'
const tau = 2 * pi, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const EARTH = 0xcfa877, TUFA = 0xb9925f, TUFA2 = 0xa67c4e, TRAV = [0.98, 0.84, 0.56], LIME = 0xefdcb8, BRICK = 0xc4683f, WICKER = 0xc08b46, STRAW = 0xe6b84f, STRAW2 = 0xcf9a3c, SKIN = 0xc9814f, HAIR = 0x3a1f1c, INK = 0x33211c
const IRON = 0x5b5a5e, SOOT = 0x3b2a26, PINE = 0xb07a4a, WATER = 0x3f93a0, WHITE = [1.08, 1.03, 0.88], BLACK = 0x2e2728, CLAY = 0xcf7a4a, LEAD = 0x7f8488, OLIVE = [0x66602f, 0x3d3a3a, 0x7c7436], BRONZE = 0xa8702f, GREEN = 0x4b7d6c, WINE = 0x7c2320, RED = 0xb62a1e
// Roofs are laid in larger tiles than a house's: there are many of them and they are seen from farther off.
const COARSE = { pitch: 1.7, row: 3.3 }
// One slope: tiles near, broad stripes in the middle version, one sheet far away. map(u along the eave, s up, h off it)
function sheet(b, map, len, run, size = COARSE) {
  if (b.fine) return slope(b, map, len, run, size)
  const n = b.level ? Math.max(2, Math.round(len / 2)) : 1
  b.flag(2, () => b.both(() => { for (const i of range(n)) b.quad(map(i / n, 0, 0.06), map((i + 1) / n, 0, 0.06), map((i + 1) / n, 1, 0.06), map(i / n, 1, 0.06), dim(0xd2643a, 0.9 + 0.13 * (i % 2))) }))
}
const rafter = (b, x, y, z, out, rx) => b.at(x, y, z, () => b.box(0, 0, 0, 0.16, 0.18, out, P.wood, 'flrd'), 0, 1, rx)
// A two-pitched roof over w by d with closed gables; end and out: how far it reaches past the walls.
function pitched(b, x, z, w, d, y, { rise = 0.36, along = 'x', out = 0.5, end = 0.4, color = P.plaster, tag = 1, vent = false, size = COARSE, rafters = 2 } = {}) {
  b.at(x, 0, z, () => {
    const L = along === 'x' ? w : d, D = along === 'x' ? d : w, half = D / 2 + out, top = (D / 2) * rise, e = L / 2 + end, Y = (q) => y + rise * (D / 2 - q), run = Math.hypot(half, half * rise)
    sheet(b, (u, s, h) => [e * (2 * u - 1), Y(half * (1 - s)) + 0.08 + h, half * (1 - s)], 2 * e, run, size)
    sheet(b, (u, s, h) => [e * (1 - 2 * u), Y(half * (1 - s)) + 0.08 + h, -half * (1 - s)], 2 * e, run, size)
    if (b.level) b.flag(2, () => { const n = b.fine ? Math.round(L / 2.4) : 1, r = 0.24, t = Y(0) + 0.1; for (const i of range(n)) { const a = -e + (2 * e * i) / n, c = a + (2 * e) / n, k = b.fine ? b.jit(0xf08a52, 0.07) : 0xe8804a; for (const s of both) s > 0 ? b.quad([a, t, r], [c, t, r], [c, t + r, 0], [a, t + r, 0], k) : b.quad([c, t, -r], [a, t, -r], [a, t + r, 0], [c, t + r, 0], k) } })
    for (const s of both) {
      b.flag(tag, () => { const f = (q) => (s > 0 ? q : [q[1], q[0], q[2]]), g = () => b.tri(...f([[(s * L) / 2, y, D / 2], [(s * L) / 2, y, -D / 2], [(s * L) / 2, y + top, 0]]), color); b.level ? b.both(g) : g() })
      if (!b.fine) continue
      for (const t of both) { const X = s * (e - 0.05), A = [X, Y(half) - 0.14, t * half], B = [X, Y(0) - 0.14, 0]; b.both(() => b.quad(A, B, [B[0], B[1] + 0.27, 0], [A[0], A[1] + 0.27, A[2]], P.wood)) }
      if (vent) b.at((s * L) / 2 + s * 0.02, y + top * 0.42, 0, () => b.relief(range(6).map((i) => [Math.cos((i * pi) / 3) * 0.34, Math.sin((i * pi) / 3) * 0.34]), 0.06, 0x3a211a, 0.8), (s * pi) / 2)
      for (const i of range(Math.round(L / rafters) + 1)) rafter(b, -L / 2 + (L * i) / Math.round(L / rafters), Y(D / 2 + out * 0.5) - 0.09, s * (D / 2 + out * 0.45), out, s * Math.atan(rise))
    }
  }, along === 'x' ? 0 : pi / 2)
}
// A lean-to: high at the back, falling to the front.
function lean(b, x, z, w, d, y, rise = 0.32, { out = 0.45 } = {}) {
  b.at(x, 0, z, () => {
    const e = w / 2 + 0.35, run = d + out, Y = (q) => y + rise * (d / 2 - q)
    sheet(b, (u, s, h) => { const q = d / 2 + out - run * s; return [e * (2 * u - 1), Y(q) + 0.08 + h, q] }, 2 * e, run * 1.05)
    if (b.fine) for (const i of range(Math.round(w / 2) + 1)) rafter(b, -w / 2 + (w * i) / Math.round(w / 2), Y(d / 2 + out * 0.5) - 0.08, d / 2 + out * 0.45, out, Math.atan(rise))
  })
}

// Walls with their doors and windows laid on, not cut in: for the long plain rows.
const simply = (b, fn) => { const f = b.fine; if (!b.level) return fn(); b.fine = false; b.level = 1; try { fn() } finally { b.fine = f; b.level = f ? 2 : 1 } }
// ---------------------------------------------------------------- ground, walls, sheds
// The lot's own level ground, with a stone edge that goes `deep` metres down where the hill falls away.
function plot(b, w, d, deep = 1.6, top = EARTH) {
  b.box(0, -deep, 0, w, deep + 0.06, d, b.fine ? b.jit(TUFA2, 0.04) : TUFA2, 'fblr')
  const n = b.fine ? Math.round(w / 5) : 1, m = b.fine ? Math.round(d / 5) : 1
  for (const i of range(n)) for (const j of range(m)) { const x = -w / 2 + (w * i) / n, z = -d / 2 + (d * j) / m; b.quad([x, 0.06, z + d / m], [x + w / n, 0.06, z + d / m], [x + w / n, 0.06, z], [x, 0.06, z], b.fine ? b.jit(top, 0.05) : top) }
}
const flat = (b, x, z, w, d, y, c) => b.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], c)
const patch = (b, x, z, rx, rz, c, y = 0.075, n = 9) => { if (!b.level) return; const q = (i) => { const a = (i * tau) / n, k = 0.8 + 0.35 * fleck(i, x); return [x + Math.sin(a) * rx * k, y, z + Math.cos(a) * rz * k] }; for (const i of range(n)) b.tri([x, y, z], q(i), q(i + 1), c) }
// What closes a yard, besides the wall: loose stones, woven rods, planks, or a clipped hedge.
const FENCE = {
  stone: [0xa9977a, (b, l, h) => { const n = Math.max(1, Math.round(l / (b.fine ? 1.3 : 4))); for (const i of range(n)) { const k = 0.82 + 0.3 * fleck(i, l); b.box(-l / 2 + (l * (i + 0.5)) / n, 0, 0, l / n + 0.02, h * k, 0.7 * (0.9 + 0.25 * fleck(i, h)), b.fine ? b.jit(i % 3 ? 0xb3a07e : 0x94866c, 0.08) : 0xa9977a, 'fblrt') } }],
  wattle: [WICKER, (b, l, h) => { const n = Math.max(1, Math.round(l / (b.fine ? 2.2 : 4.4))); for (const i of range(n + 1)) b.box(-l / 2 + (l * i) / n, 0, 0, 0.13, h + 0.15 + 0.2 * fleck(i, l), 0.13, P.wood, 'fblr'); const m = b.fine ? 4 : 2; for (const j of range(m)) b.both(() => { for (const i of range(b.fine ? n : 1)) { const k = b.fine ? n : 1, a = -l / 2 + (l * i) / k, c = a + l / k, z = 0.09 * ((i + j) % 2 ? 1 : -1), y = 0.08 + (j * (h - 0.1)) / m; b.quad([a, y, z], [c, y, -z], [c, y + (h - 0.1) / m - 0.02, -z], [a, y + (h - 0.1) / m - 0.02, z], j % 2 ? WICKER : dim(WICKER, 0.84)) } }) }],
  plank: [PINE, (b, l, h) => { const n = Math.max(1, Math.round(l / (b.fine ? 0.62 : 2))); b.both(() => { for (const i of range(n)) { const a = -l / 2 + (l * i) / n, c = a + l / n - (b.fine ? 0.05 : 0.1), k = h * (0.92 + 0.2 * fleck(i, l)); b.quad([a, 0, 0], [c, 0, 0], [c, k, 0], [a, k, 0], b.fine ? b.jit(PINE, 0.12) : dim(PINE, 0.9 + 0.12 * (i % 2))) } }); b.box(0, h * 0.66, 0, l, 0.12, 0.14, P.wood, 'fbt') }],
  hedge: [0x5f7a3c, (b, l, h) => { const n = Math.max(1, Math.round(l / (b.fine ? 1.7 : 4))); for (const i of range(n)) { const k = h * (0.92 + 0.18 * fleck(i, l)); b.box(-l / 2 + (l * (i + 0.5)) / n, 0, 0, l / n + 0.02, k, 0.85 + 0.2 * fleck(i, h), b.fine ? b.jit(i % 2 ? 0x5f7a3c : 0x6f8a45, 0.08) : 0x66803f, 'fblrt') } }],
}
// A low rubble wall with a tiled coping, from one point to another; or `kind`, one of the above.
function low(b, x0, z0, x1, z1, h = 1.2, { t = 0.42, c = TUFA, cap = 0xc9653a, kind } = {}) {
  if (kind) return b.at((x0 + x1) / 2, 0.05, (z0 + z1) / 2, () => { const l = Math.hypot(x1 - x0, z1 - z0); b.level ? FENCE[kind][1](b, l, h) : b.box(0, 0, 0, l, h, 0.5, FENCE[kind][0], 'fbt') }, Math.atan2(-(z1 - z0), x1 - x0))
  const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  if (!b.level) return b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, () => b.box(0, 0, 0, l, h + 0.1, Math.max(t, 0.55), mix(c, cap, 0.3), 'fbt'), yaw)
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, () => {
    const n = b.fine ? Math.max(1, Math.round(l / 3.5)) : 1
    for (const i of range(n)) b.box(-l / 2 + (l * (i + 0.5)) / n, 0, 0, l / n, h, t, b.fine ? b.jit(c, 0.07) : c, 'fb' + (i ? '' : 'l') + (i < n - 1 ? '' : 'r'))
    b.box(0, h, 0, l + 0.1, 0.12, t + 0.22, cap, b.level ? 'fblrtd' : 'fbt')
    if (b.fine) for (const i of range(Math.round(l / 2.4))) { const u = -l / 2 + 0.8 + i * 2.4, v = 0.15 + (h - 0.5) * fleck(i, l); for (const s of both) b.box(u + 0.4 * fleck(i, h), v, (s * t) / 2, 0.5, 0.24, 0.05, dim(c, 0.78), s > 0 ? 'f' : 'b') }
  }, yaw)
}
// A yard wall along the lot's edge. gate: [middle, width] in the front wall, or null for no front wall at all.
function yard(b, w, d, h = 1.2, gate = [0, 4], o = {}) {
  const X = w / 2 - 0.35, Z = d / 2 - 0.35
  low(b, X, -Z, -X, -Z, h, o); low(b, -X, -Z, -X, Z, h, o); low(b, X, Z, X, -Z, h, o)
  if (!gate) return
  const [m, g] = gate
  low(b, -X, Z, m - g / 2, Z, h, o); low(b, m + g / 2, Z, X, Z, h, o)
  if (o.kind !== 'hedge') for (const s of both) o.kind ? post(b, m + s * (g / 2 + 0.05), Z, 0, h + 0.6, 0.28) : b.box(m + s * (g / 2 + 0.1), 0, Z, 0.7, h + 0.7, 0.7, TRAV, 'fblrt')
}
const post = (b, x, z, y0, y1, t = 0.24, c = P.wood) => b.level && b.box(x, y0, z, t, y1 - y0, t, c, 'fblr')
const beam = (b, p, q, t = 0.14, c = P.wood, n = 4) => b.limb(p, q, t, t, c, b.fine ? n : 3, b.level > 0)
// An open lean-to on posts, its roof high at the back.
function shed(b, x, z, w, d, y, rise = 0.28, { bays = Math.max(1, Math.round(w / 3.4)), back = false, c = P.wood, out = 0.45 } = {}) {
  lean(b, x, z, w, d, y, rise, { out })
  for (const i of range(bays + 1)) { const u = x - w / 2 + 0.12 + ((w - 0.24) * i) / bays; post(b, u, z + d / 2 - 0.15, 0, y + 0.05, 0.26, c); if (!back) post(b, u, z - d / 2 + 0.15, 0, y + rise * d - 0.05, 0.26, c); if (b.fine) beam(b, [u, y + rise * d - 0.12, z - d / 2 + 0.15], [u, y - 0.12, z + d / 2 - 0.1], 0.1, c) }
  b.box(x, y - 0.22, z + d / 2 - 0.15, w, 0.26, 0.26, c, 'fbtdlr')
}
// A plain house: four walls, their openings and a tiled roof.
function house(b, x, z, w, d, h, { open = {}, rise = 0.36, along = 'x', out = 0.5, end = 0.3, socle = WINE, line = TRAV, y = 0, color = P.plaster, vent = true, size = COARSE } = {}) {
  if (!b.level) { walls(b, x, z, w, d, y, y + h, color, { f: (open.f || []).filter((q) => q.kind !== 'slit') }, { socle, sides: 'f' }); walls(b, x, z, w, d, y, y + h, color, {}, { socle: 0, sides: 'brl' }); return pitched(b, x, z, w, d, y + h, { rise, along, out, end }) }
  // (Only the front has its doors and windows cut in.)
  walls(b, x, z, w, d, y, y + h, color, open, { socle, line, step: 7, sides: 'f' }); simply(b, () => walls(b, x, z, w, d, y, y + h, color, open, { socle, line, sides: 'brl' }))
  pitched(b, x, z, w, d, y + h, { rise, along, out, end, vent, size })
}
// Straw or reed: a cone, or a gable along x.
function cone(b, x, z, r, y, h, c = STRAW, n = 12, k = 1) { const N = b.fine ? n : b.level ? 8 : 6; b.both(() => b.at(x, y, z, () => b.lathe(b.fine ? [[r, 0, 0.62], [r * 1.02, 0.16, 0.85], [r * 0.6, h * 0.45 * k], [r * 0.16, h * 0.92], [0, h]] : [[r, 0, 0.7], [r * 0.6, h * 0.45 * k], [0, h]], N, b.fine ? [STRAW2, c, mix(c, STRAW2, 0.35), STRAW2] : c))) }
function thatch(b, x, z, w, d, y, rise, out = 0.5) {
  const X = w / 2 + 0.3, Z = d / 2 + out, n = b.fine ? Math.round(w / 1.6) : 1, top = y + rise * (d / 2), low = y - rise * out
  for (const s of both) for (const i of range(n)) for (const j of range(b.fine ? 2 : 1)) { const m = b.fine ? 2 : 1, a = x - X + (2 * X * i) / n, c = x - X + (2 * X * (i + 1)) / n, q = (j2) => [low + (top - low) * (j2 / m) + (j2 && j2 < m ? 0.14 : 0.2), z + s * Z * (1 - j2 / m)], [y0, z0] = q(j), [y1, z1] = q(j + 1); b.both(() => b.quad([a, y0, z0], [c, y0, z0], [c, y1, z1], [a, y1, z1], b.fine ? b.jit(j ? STRAW : STRAW2, 0.09) : STRAW)) }
  b.box(x, top + 0.05, z, 2 * X, 0.3, 0.5, STRAW2, 'fblrt')
}

// ---------------------------------------------------------------- people, animals, carts
function man(b, x, z, ry = 0, { c = 0xb5623a, y = 0.06, hands = [[-0.3, 1.2, 0.42], [0.3, 1.2, 0.42]], sit = false, hat = 0 } = {}) {
  if (!b.level) return
  const o = sit ? -0.5 : 0
  b.at(x, y, z, () => {
    if (!b.fine) { b.box(0, 0.5 + o, 0, 0.6, 1, 0.42, c, 'fblr'); b.box(0, 1.5 + o, 0, 0.5, 0.62, 0.5, HAIR, 'fblrt'); return }
    if (!sit) for (const t of both) b.box(t * 0.16, 0, 0, 0.2, 0.7, 0.24, SKIN, 'fblr')
    b.at(0, o, 0, () => { b.lathe([[0.4, 0.58, 0.8], [0.32, 1], [0.37, 1.34], [0.15, 1.5]], 5, c); b.lathe([[0.17, 1.46, 0.7], [0.28, 1.84]], 5, SKIN); b.lathe([[0.31, 1.8, 0.8], [0, 2.18]], 5, HAIR); b.box(0, 1.58, -0.18, 0.44, 0.34, 0.2, HAIR, 'blr'); for (const t of both) b.box(t * 0.1, 1.7, 0.25, 0.06, 0.08, 0.02, INK, 'f') })
    for (const [i, h] of hands.entries()) b.limb([(i ? 1 : -1) * 0.32, 1.32 + o, 0], [h[0], h[1] + o, h[2]], 0.12, 0.085, SKIN, 4)
    if (hat) b.lathe([[0.62, 1.94, 0.8], [0.3, 2.06], [0.2, 2.26], [0, 2.3]], 7, hat)
  }, ry)
}
// Four-legged ones, facing +z. kind: sheep, mule, horse, ox.
const COAT = { sheep: [1.02, 0.94, 0.74], mule: 0x8b8580, horse: 0x8a4a2c, ox: 0xe2c49a }
function beast(b, x, z, ry, kind, { c = COAT[kind], s = 1, y = 0.06, graze = false } = {}) {
  if (!b.level) return
  const sheep = kind === 'sheep', H = sheep ? 0.5 : kind === 'ox' ? 1.05 : 1.2, L = sheep ? 0.55 : 0.95, R = sheep ? 0.4 : kind === 'ox' ? 0.5 : 0.42, dark = sheep ? 0x5a4334 : dim(c, 0.6)
  b.at(x, y, z, () => {
    const n = b.fine ? 6 : 4
    b.at(0, H + R * 0.75, 0, () => b.lathe(b.fine ? [[0, -1.1], [0.8, -0.95], [1, -0.3], [0.95, 0.5], [0.6, 1], [0, 1.1]] : [[0.7, -1], [1, 0], [0.7, 1], [0, 1.05]], n, c), 0, [R, L, R * 1.05], pi / 2)
    for (const u of both) for (const v of both) b.box(u * R * 0.55, 0, v * L * 0.72, sheep ? 0.12 : 0.18, H + R * 0.4, sheep ? 0.12 : 0.2, dark, b.fine ? 'fblr' : 'fr')
    const hy = graze ? 0.55 : H + R + (sheep ? 0.3 : kind === 'ox' ? 0.35 : 0.85), hz = L + (sheep ? 0.32 : 0.55), head = sheep ? 0.17 : 0.2
    b.limb([0, H + R, L * 0.7], [0, hy, hz], R * 0.5, head * 0.95, sheep ? c : c, n - 1, false)
    b.limb([0, hy + 0.08, hz - 0.12], [0, hy - (sheep ? 0.12 : 0.22), hz + (sheep ? 0.3 : 0.55)], head * 1.1, head * 0.7, sheep ? dark : c, n - 1)
    if (b.fine) {
      for (const u of both) { if (kind === 'ox') b.limb([u * 0.16, hy + 0.12, hz], [u * 0.5, hy + 0.42, hz + 0.12], 0.06, 0.015, TRAV, 4, false); else b.box(u * head * 0.8, hy + 0.1, hz - 0.08, 0.08, kind === 'mule' ? 0.42 : sheep ? 0.08 : 0.2, 0.06, sheep ? dark : c, 'fblrt') }
      if (!sheep) { b.limb([0, H + R, -L], [0, H * 0.45, -L - 0.12], 0.07, 0.05, dark, 4, false); if (kind !== 'ox') b.box(0, H + R * 1.4, L * 0.75, 0.09, 0.62, 0.3, dark, 'fblrt', 0) }
    }
  }, ry, s)
}
// A spoked wheel standing across x (its axle along x).
function wheel(b, x, y, z, R, { tyre = IRON, wood = PINE, spokes = 8, ry = 0, rz = 0, lit = false } = {}) {
  b.at(x, y, z, () => {
    const n = b.fine ? 12 : 7, t = R * 0.09, r = R * 0.8, Q = (a, q, h) => [h, Math.cos(a) * q, Math.sin(a) * q]
    const ring = () => b.both(() => { for (const i of range(n)) { const a = (i * tau) / n, c = ((i + 1) * tau) / n; b.quad(Q(a, R, -t), Q(c, R, -t), Q(c, R, t), Q(a, R, t), tyre); if (b.level) for (const s of b.fine ? both : [0]) b.quad(Q(a, r, s * t), Q(c, r, s * t), Q(c, R, s * t), Q(a, R, s * t), wood); if (b.fine) b.quad(Q(a, r, -t), Q(c, r, -t), Q(c, r, t), Q(a, r, t), dim(wood, 0.8)) } })
    lit ? b.lit(1.2, ring) : ring()
    if (!spokes) return
    if (!b.level) return b.both(() => { for (const i of [0, 2, 4]) b.tri(Q(0, 0, 0), Q((i * tau) / 6, r, 0), Q(((i + 1) * tau) / 6, r, 0), wood) })
    for (const i of range(b.fine ? spokes : 4)) { const a = (i * tau) / (b.fine ? spokes : 4); const u = R * 0.07, C = Math.cos(a) * u, S = Math.sin(a) * u; b.both(() => b.quad([0, -S, C], [0, S, -C], [0, Math.cos(a) * r + S, Math.sin(a) * r - C], [0, Math.cos(a) * r - S, Math.sin(a) * r + C], dim(wood, 0.9))) }
    b.limb([-t * 2.4, 0, 0], [t * 2.4, 0, 0], R * 0.16, R * 0.16, dim(wood, 0.75), b.fine ? 6 : 4)
  }, ry, 1, 0, rz)
}
// A cart, its pole towards +z.
function cart(b, x, z, ry, { w = 1.7, l = 3, R = 0.75, load = 'none', wheels = [1, 1], c = PINE } = {}) {
  b.at(x, 0.06, z, () => {
    const y = R + 0.15
    b.box(0, y, 0, w, 0.16, l, c, 'fblrtd')
    if (b.level) { for (const s of both) b.box((s * w) / 2, y + 0.16, 0, 0.1, 0.5, l, dim(c, 0.85), 'fblrt'); b.box(0, y + 0.16, -l / 2, w, 0.5, 0.1, dim(c, 0.85), 'fbt'); beam(b, [0, y, l / 2], [0, 0.5, l / 2 + 2], 0.08) }
    both.forEach((s, i) => wheels[i] && wheel(b, s * (w / 2 + 0.24), R, 0, R))
    if (load === 'sacks') for (const i of range(b.fine ? 8 : 2)) sack(b, -0.4 + (i % 2) * 0.8, y + 0.16 + (i > 3 ? 0.4 : 0), -l * 0.32 + (i % 4) * l * 0.21, 1.57)
    if (load === 'jars') for (const i of range(b.fine ? 8 : 3)) jar(b, -0.45 + (i % 2) * 0.9, y + 0.16, -l * 0.36 + (i >> 1) * l * 0.24, 0.9, 1)
    if (load === 'hay') b.at(0, y + 0.3, 0, () => b.box(0, 0, 0, w + 0.5, 1.4, l + 0.2, STRAW, 'fblrt'))
  }, ry)
}

// ---------------------------------------------------------------- goods
function sack(b, x, y, z, ry = 0, s = 1, c = P.sack) { if (!b.level) return; b.at(x, y, z, () => (b.fine ? b.at(0, 0.24, 0, () => b.lathe([[0.1, -0.46], [0.3, -0.28], [0.31, 0.2], [0.06, 0.52]], 5, b.jit(c, 0.07)), 0, [1, 1, 0.82], 0, -pi / 2) : b.box(0, 0, 0, 0.95, 0.45, 0.6, c, 'fblrt')), ry, s) }
function sacks(b, x, z, n, w = 4, c) { if (!b.level) return b.box(x, 0, z, w * 0.9, 0.8, 1.4, P.sack, 'fblrt'); for (const i of range(b.fine ? n : Math.ceil(n / 3))) { const row = Math.floor(w), l = Math.floor(i / row); sack(b, x - w / 2 + 0.5 + (i % row) + (l % 2) * 0.4, 0.06 + l * 0.4, z + (fleck(i, x) - 0.5) * 0.3, 0.2 * (fleck(i, z) - 0.5), 1.1, c) } }
// Jars. kind 0: a round storage jar; 1: a tall wine or oil jar with a pointed foot.
function jar(b, x, y, z, s = 1, kind = 0, c = CLAY) {
  const p = kind ? [[0.04, 0, 0.8], [0.24, 0.62], [0.09, 0.92], [0.12, 1.2]] : [[0.24, 0, 0.8], [0.52, 0.58], [0.27, 1.06], [0.33, 1.14]]
  b.at(x, y, z, () => { b.lathe(b.fine ? p : [p[0], p[1], p[3]], b.fine ? 5 : 4, b.fine ? b.jit(c, 0.07) : c); if (b.fine) flat(b, 0, 0, 0.18 + 0.2 * (1 - kind), 0.18 + 0.2 * (1 - kind), 1.1 + 0.06 * kind, INK) }, fleck(x, z) * 6, s)
}
function jars(b, x, z, nx, nz, step = 0.62, s = 1, kind = 1, c = CLAY) { if (!b.level) return b.box(x, 0, z, nx * step, 1.1 * s, nz * step, dim(c, 0.85), 'fblrt'); const k = b.fine ? 1 : 2; for (let i = 0; i < nx; i += k) for (let j = 0; j < nz; j += k) jar(b, x + (i - (nx - 1) / 2) * step + (j % 2) * 0.1, 0.06, z + (j - (nz - 1) / 2) * step, s * (0.94 + 0.12 * fleck(i, j)) * (b.fine ? 1 : 1.35), kind, fleck(i, j + 3) < 0.3 ? P.clayPale : c) }
function tub(b, x, z, r, h, fill, { wood = P.wood, y = 0, n = 9 } = {}) { b.at(x, y, z, () => { const N = b.fine ? n : 6; b.lathe([[r * 0.88, 0, 0.75], [r, h], [r * 0.86, h], [r * 0.85, h - 0.14, 0.7]], N, wood); if (b.fine) for (const t of [0.22, 0.72]) b.lathe([[r * (0.9 + 0.12 * t), h * t], [r * (0.92 + 0.12 * t), h * t + 0.09]], N, IRON); b.lathe([[r * 0.86, h - 0.12], [0, h - 0.1]], N, fill) }) }
function basket(b, x, z, s, fill, y = 0.06) { if (b.level) b.at(x, y, z, () => b.lathe(b.fine ? [[0.34, 0, 0.75], [0.5, 0.5], [0.3, 0.6], [0, 0.76]] : [[0.36, 0], [0.5, 0.5], [0, 0.76]], b.fine ? 8 : 5, b.fine ? [WICKER, fill, fill] : [WICKER, fill]), 0, s) }
const logs = (b, x, z, l, n, ry = 0) => b.level && b.at(x, 0.06, z, () => { if (!b.fine) return b.box(0, 0, 0, l, 0.9, 1.4, P.wood, 'fblrt'); let k = 0; for (let r = 0; k < n; r++) for (let i = 0; i < 4 - r && k < n; i++, k++) b.limb([-l / 2, 0.17 + r * 0.3, (i - (3 - r) / 2) * 0.36], [l / 2, 0.17 + r * 0.3, (i - (3 - r) / 2) * 0.36], 0.17, 0.17, b.jit(0x9a6a44, 0.1), 4) }, ry)
const glow = (b, x, y, z, r, h = 0.7) => b.lit(1.8, () => b.at(x, y, z, () => { b.lathe([[r, 0], [0, r * 0.35]], b.fine ? 7 : 4, 0xe2561c); if (b.level) for (const i of range(b.fine ? 3 : 1)) b.at(Math.cos(i * 2.1) * r * 0.4 * (i ? 1 : 0), 0.05, Math.sin(i * 2.1) * r * 0.4, () => b.lathe([[0.13, 0], [0.15, h * 0.35], [0, h * (1 - i * 0.2)]], 4, [C.ember, C.flame])) }))
// Cloth over a rail from p to q: how far it hangs, its colour, a stripe at its foot.
function cloth(b, p, q, drop, c, stripe = 0, sway = 0.07) {
  b.sway(sway, () => b.both(() => { const n = b.fine ? 2 : 1, l = (a, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - a, p[2] + (q[2] - p[2]) * t], out = (v, t) => { const e = l(v, t); e[2] += 0.1 * Math.sin(t * 6 + p[0]) * (v / drop); return e }
    for (const i of range(n)) for (const j of range(n)) b.quad(out((drop * (j + 1)) / n, i / n), out((drop * (j + 1)) / n, (i + 1) / n), out((drop * j) / n, (i + 1) / n), out((drop * j) / n, i / n), c, j ? 1 : 0.94, j ? 1 : 0.94, 1, 1)
    if (stripe && b.level) { const f = (v, t) => { const e = out(v, t); e[2] += 0.02; return e }, g = (v, t) => { const e = out(v, t); e[2] -= 0.02; return e }; for (const h of [f, g]) b.quad(h(drop * 0.93, 0), h(drop * 0.93, 1), h(drop * 0.84, 1), h(drop * 0.84, 0), stripe) } }))
}
const ladder = (b, x, z, h, reach, ry = 0) => b.level && b.at(x, 0, z, () => { for (const s of both) b.limb([s * 0.26, 0, reach], [s * 0.26, h, 0], 0.05, 0.05, PINE, b.fine ? 4 : 3, false); if (b.fine) for (const i of range(Math.round(h / 0.45))) { const t = (i + 0.6) / Math.round(h / 0.45); b.limb([-0.26, h * t, reach * (1 - t)], [0.26, h * t, reach * (1 - t)], 0.035, 0.035, PINE, 3, false) } }, ry)
function steps(b, x, z, w, y, n, run = 0.36, c = TRAV) { for (const i of range(b.fine ? n : Math.min(n, 2))) { const m = b.fine ? n : Math.min(n, 2), h = (y * (m - i)) / m; b.box(x, 0, z + run * (n / m) * (i + 0.5), w, h, run * (n / m), c, 'flrt') } }
const ring = (b, x, y, z, R, r, c, ry = 0) => b.at(x, y, z, () => { const n = b.fine ? 12 : 7, Q = (i, q, h) => [Math.sin((i * tau) / n) * q, Math.cos((i * tau) / n) * q, h]; for (const i of range(n)) { b.quad(Q(i + 1, r, 0.05), Q(i, r, 0.05), Q(i, R, 0.05), Q(i + 1, R, 0.05), c); if (b.fine) b.quad(Q(i + 1, R, 0.05), Q(i, R, 0.05), Q(i, R, -0.05), Q(i + 1, R, -0.05), dim(c, 0.8)) } }, ry)
// A lever press as Cato has it: two posts at the root, the long beam, mats of olives, and a drum or a weight at its end.
function leverPress(b, x, z, L, { end = 'drum', ry = 0, h = 2.7, stack = 0.26 } = {}) {
  if (!b.level) return b.at(x, 0, z, () => { b.box(-L / 2 + L * stack, 0, 0, 2.2, 1.9, 2.2, WICKER, 'fblrt'); b.limb([-L / 2, h, 0], [L / 2, h - 0.75, 0], 0.4, 0.3, P.wood, 3, false) }, ry)
  b.at(x, 0.06, z, () => {
    for (const s of both) post(b, -L / 2 + 0.3, s * 0.62, 0, h + 0.7, 0.42, P.oak)
    b.box(-L / 2 + 0.3, h + 0.35, 0, 0.6, 0.35, 1.9, P.oak, 'fblrt')
    const X = -L / 2 + L * stack
    b.at(X, 0, 0, () => b.lathe([[1.5, 0, 0.8], [1.5, 0.55], [1.32, 0.62], [1.25, 0.52], [0, 0.52]], b.fine ? 12 : 7, [TUFA, TUFA, TRAV, TUFA2]))
    for (const i of range(b.fine ? 6 : 2)) { const k = b.fine ? 6 : 2; b.at(X, 0.6 + (i * 1.5) / k, 0, () => b.lathe([[0.86, 0.02, 0.7], [0.9, 0.75 / k], [0.86, 1.46 / k]], b.fine ? 9 : 6, i % 2 ? WICKER : 0x8c6a34)) }
    b.box(X, 2.1, 0, 1.3, 0.3, 1.1, P.oak, 'fblrt')
    b.limb([-L / 2, h, 0], [L / 2, h - 0.75, 0], 0.4, 0.27, b.fine ? b.jit(P.wood, 0.04) : P.wood, b.fine ? 6 : 4)
    const e = L / 2 - 0.5, y = h - 0.75
    if (end === 'drum') { for (const s of both) post(b, e, s * 0.95, 0, 1.25, 0.3, P.oak); b.limb([e, 0.85, -1.05], [e, 0.85, 1.05], 0.26, 0.26, PINE, b.fine ? 8 : 5); if (b.level) { for (const s of both) { b.limb([e - 0.05, y, 0.1 * s], [e, 0.9, 0.12 * s], 0.05, 0.05, P.rope, 3, false); b.limb([e, 0.85, s * 0.85], [e + 0.7, 1.9, s * 0.85], 0.055, 0.04, PINE, 4) } } } else { b.at(e, 0.45, 0, () => b.box(0, 0, 0, 1.2, 0.95, 1.2, TRAV, 'fblrt')); if (b.level) for (const s of both) b.limb([e + s * 0.1, y, s * 0.1], [e + s * 0.45, 1.4, s * 0.3], 0.055, 0.055, P.rope, 3, false) }
    if (b.fine) { b.box(X + 1.6, 0.18, 0.35, 0.9, 0.1, 0.3, TRAV, 'fblrt'); jar(b, X + 2.2, -0.35, 0.4, 0.9, 0) }
  }, ry)
}
// The olive mill (trapetum): a stone basin and two half-round stones on a bar.
function mill(b, x, z, s = 1, ry = 0) { if (!b.level) return b.box(x, 0, z, 2.6 * s, 0.95 * s, 2.6 * s, TUFA, 'fblrt'); b.at(x, 0.06, z, () => { const n = b.fine ? 12 : 7; b.lathe([[1.1, 0, 0.8], [1.5, 0.45], [1.6, 0.95], [1.38, 0.95], [1.05, 0.55, 0.7], [0.4, 0.5, 0.7]], n, [TUFA2, TUFA, TRAV, TUFA, 0x5b4a34]); b.lathe([[0.42, 0.45], [0.36, 1.25], [0, 1.3]], b.fine ? 8 : 5, TRAV); for (const t of both) b.at(t * 0.82, 1.1, 0, () => b.at(0, 0, 0, () => b.lathe([[0.02, -0.28], [0.5, -0.2], [0.62, 0], [0.62, 0.14], [0, 0.16]], b.fine ? 9 : 5, TRAV), 0, 1, 0, t * pi / 2)); b.limb([-2.5, 1.22, 0], [2.5, 1.22, 0], 0.09, 0.09, P.wood, b.fine ? 5 : 3) }, ry, s) }

// ================================================================ the places: front +z, middle of the lot at 0, 0
function fullery(b) { // 26 x 20: white cloths over the yard, a row of treading tubs, three basins, wicker bleaching cages
  plot(b, 25.6, 19.6)
  house(b, 0, -4.6, 22, 9, 4.8, { open: { f: [door(-7.6, 1.7), win(-3.4, 2.5, 1.1, 1.2, P.teal), door(0, 2.3, 0.12, 2.9), win(3.4, 2.5, 1.1, 1.2, P.teal), win(7.4, 2.5, 1.1, 1.2, P.teal)], b: [win(-6, 2.6), win(0, 2.6), win(6, 2.6)], l: [win(0, 2.6)], r: [win(0, 2.6)] }, socle: 0x40666b })
  yard(b, 25.6, 19.6, 1.1, [0, 3.4])
  shed(b, -7.3, 2.1, 9.6, 3.6, 2.7, 0.3, { bays: 3 })
  for (const i of range(3)) { const x = -10.2 + i * 2.9; tub(b, x, 2.2, 0.78, 0.8, i === 1 ? 0xb9c9c0 : WATER); man(b, x, 2.1, 0.1 * i, { y: 0.55, c: [0xb5623a, 0x6f7f4a, 0x9c4a34][i], hands: [[-0.75, 1.15, 0.1], [0.75, 1.15, 0.1]] }) }
  for (const i of range(3)) { const x = 3.2 + i * 3.1, h = 1.35 - i * 0.32; b.box(x, 0, 2.2, 3, h, 3.2, b.fine ? b.jit(LIME, 0.04) : LIME, 'fblrt'); flat(b, x, 2.2, 2.4, 2.6, h + 0.01, [0x58b2ae, WATER, 0x2f8a96][i]); if (b.fine) b.box(x, h, 3.7, 2.9, 0.1, 0.18, TRAV, 'fblrt') }
  for (const x of [-11.6, -4, 4, 11.6]) { post(b, x, 7, 0, 5.4, 0.26); if (b.level) beam(b, [x, 0.1, 5.6], [x, 3.4, 7], 0.08) }
  beam(b, [-11.8, 5.3, 7], [11.8, 5.3, 7], 0.1)
  const C8 = [WHITE, WHITE, 0xf0b84a, WHITE, WHITE, WHITE, 0xb8443a, WHITE]
  for (const i of range(8)) { const x = -11.2 + i * 2.85; if (i === 4 && !b.level) continue; cloth(b, [x, 5.3, 7], [x + 2.3, 5.3, 7], 2.7 + 0.5 * fleck(i, 1), C8[i], i % 3 ? 0 : WINE) }
  for (const x of [6.2, 9.6]) b.at(x, 0.06, 6.4, () => { cone(b, 0, 0, 1.05, 0, 1.5, WICKER, 9, 1.5); b.both(() => b.at(0, 0.32, 0, () => b.lathe([[1.0, 0], [0.62, 0.8], [0, 1.24]], b.fine ? 9 : 6, WHITE, 0.6, 4.6))) })
  basket(b, 1.6, 6.6, 1.5, WHITE); lamp(b, 0, 3, 0.6, 4)
}
// An olive: a twisted trunk and silvery heads of leaves.
function olive(b, x, z, k) {
  b.at(x, 0.05, z, () => {
    if (b.level) { b.limb([0, 0, 0], [0.25, 1.3, 0.1], 0.34, 0.24, 0x8a7458, b.fine ? 6 : 4, false); b.limb([0.25, 1.3, 0.1], [-0.7, 2.4, 0.2], 0.2, 0.12, 0x8a7458, 4, false); b.limb([0.25, 1.3, 0.1], [1, 2.5, -0.2], 0.19, 0.12, 0x8a7458, 4, false) }
    for (const [u, y, w, q] of b.level ? [[-0.95, 3, 0.2, 1.35], [1.05, 3.1, -0.3, 1.45], [0, 3.8, 0.1, 1.3]] : [[0, 3.1, 0, 2.1]]) b.blob(u, y, w, q, q * 0.8, q, 0x7c9150, 5)
  }, x + z, k)
}
function orchards(b) { // 26 x 20: an open roof over a long press; the olive trees stand behind it (the game plants them)
  plot(b, 25.6, 19.6, 1.6, 0xc3a56c)
  yard(b, 25.6, 19.6, 1.05, [0, 5], { kind: 'wattle' })
  pitched(b, 0, 3.6, 14, 6.4, 3.9, { rise: 0.4, out: 0.5, vent: false, ...COARSE })
  for (const x of [-6.7, 0, 6.7]) for (const s of both) post(b, x, 3.6 + s * 3, 0, 3.95, 0.34)
  for (const s of both) b.box(0, 3.66, 3.6 + s * 3, 14, 0.3, 0.3, P.wood, 'fblrtd')
  leverPress(b, -0.8, 3.8, 11.4)
  man(b, 5.3, 2.3, 0.1, { hands: [[-0.2, 1.6, 0.6], [0.3, 1.5, 0.6]] })
  for (const x of [-10.6, -8.9]) basket(b, x, 5.6, 1.7, OLIVE[1])
  basket(b, -9.8, 7, 1.7, OLIVE[2]); jars(b, 9.8, 5.4, 4, 3, 0.85, 1.1, 0)
  for (const [x, z, k] of [[-8, -5, 1.1], [0, -5.4, 1], [8, -5, 1.15], [-10.6, 0.4, 0.8], [10.6, 0.6, 0.85]]) olive(b, x, z, k)
  ladder(b, -9.4, -3.4, 3.6, 1.2); basket(b, 1.6, -3, 1.5, OLIVE[0]); lamp(b, 0, 3.2, 3.6, 3.5)
}
function stores(b) { // 48 x 32: two long halls with buttresses and raised floors, a treadwheel crane between the stacks of jars
  plot(b, 47.6, 31.6)
  for (const s of both) {
    const x = s * 11.8
    house(b, x, -5, 20, 20, 6.4, { y: 0, along: 'z', rise: 0.3, out: 0.55, size: { pitch: 2.1, row: 3.8 }, open: { f: [door(0, 3.4, 0.9, 3.6, TRAV), slit(-6.6, 4.4, 1.2, 0.7), slit(6.6, 4.4, 1.2, 0.7)], b: [slit(-6, 4.4, 1.2, 0.7), slit(0, 4.4, 1.2, 0.7), slit(6, 4.4, 1.2, 0.7)], [s > 0 ? 'r' : 'l']: [-6, 0, 6].map((u) => slit(u, 4.6, 1.2, 0.7)) }, socle: 0x8b6644 })
    if (b.level) for (const u of [-9.4, -4, 4, 9.4]) b.box(x + u, 0, 5.2, 0.9, 4.2, 0.7, TUFA, 'flrt')
    if (b.level) for (const z of range(4)) b.box(x + s * 10.3, 0, -13 + z * 5.4, 0.8, 4.4, 1, TUFA, s > 0 ? 'fbrt' : 'fblt')
    b.box(x, 0, 6.4, 6.4, 0.9, 2.8, TUFA2, 'flrt'); steps(b, x, 7.8, 4.6, 0.9, 5)
    // Their numbers, painted large on the gables: I and II.
    for (const u of s < 0 ? [0] : [-0.55, 0.55]) b.box(x + u, 6.75, 5.03, 0.42, 1.7, 0.06, RED, 'f')
  }
  // The crane: a leaning mast, two stays and a wheel with a man walking in it.
  const M = [0, 11.2, 11.4]
  for (const s of both) b.limb([s * 1.7, 0, 8.4], [M[0] + s * 0.12, M[1], M[2]], 0.26, 0.18, P.wood, b.fine ? 6 : 4)
  // (the wheel turned to the street, on its own two posts beside the mast)
  for (const z of b.level ? [8.1, 9.1] : [8.6]) wheel(b, -3.4, 2.5, z, 2.3, { tyre: PINE, wood: P.wood, spokes: 6, ry: pi / 2 }); for (const z of [7.6, 9.6]) post(b, -3.4, z, 0, 2.7, 0.3); b.limb([-3.4, 2.5, 7.4], [-3.4, 2.5, 9.8], 0.18, 0.18, PINE, 5); if (b.level) man(b, -3.4, 8.6, pi / 2, { y: 0.4 })
  if (b.level) { b.limb([0, 11, 11.3], [0, 4.6, 12.6], 0.06, 0.06, P.rope, 3, false); b.limb([0, 11, 11.3], [-3.2, 2.7, 9.7], 0.05, 0.05, P.rope, 3, false); b.limb([0, 11, 11.3], [0, 0.2, -4.6], 0.05, 0.05, P.rope, 3, false) }
  jar(b, 0, 2.9, 12.6, 1.7, 0)
  jars(b, -16.4, 12.2, 7, 3, 1.25, 1.75, 1, P.clayPale); jars(b, -8.2, 12.8, 3, 2, 1.25, 1.75)
  sacks(b, 8.4, 12.6, 11, 5); cart(b, 16.6, 12, pi / 2 + 0.1, { load: 'jars' }); beast(b, 20.8, 11.6, pi / 2, 'ox')
  low(b, -23.4, 15.4, -7, 15.4, 0.9); low(b, 7, 15.4, 23.4, 15.4, 0.9); lamp(b, -11.8, 4.9, 6, 4); lamp(b, 11.8, 4.9, 6, 4)
}
function stables(b) { // 36 x 24: a two-storeyed inn with a balcony, and four horses looking out under a hayloft
  plot(b, 35.6, 23.6)
  house(b, -10.4, -3.6, 13, 13, 6.4, { open: { f: [door(0, 2.6, 0.12, 2.9), win(-4.2, 1.5, 1.2, 1.2, P.red), win(4.2, 1.5, 1.2, 1.2, P.red), door(-3, 1.2, 3.7, 2.1), win(1.2, 4.3, 1, 1.2, P.red), win(4.2, 4.3, 1, 1.2, P.red)], l: [win(-3, 4.3), win(3, 4.3)], b: [win(-3, 4.3), win(3, 4.3)] } })
  b.box(-10.4, 3.45, 3.6, 12.6, 0.2, 1.5, P.wood, 'fblrtd'); for (const x of [-16.5, -12.4, -8.4, -4.4]) post(b, x, 4.2, 0, 3.5)
  b.box(-10.4, 4.5, 4.25, 12.6, 0.12, 0.12, P.wood, 'fblrtd'); if (b.level) for (const i of range(b.fine ? 15 : 6)) b.box(-16.6 + (i * 12.4) / (b.fine ? 14 : 5), 3.6, 4.25, 0.09, 0.95, 0.07, P.wood, 'fblr')
  // The stable: stalls below, hay above, one long roof.
  const X = 6.6, W = 20.4
  b.box(X, 0, -9.6, W, 5.2, 0.4, P.stucco, 'fbt'); b.box(X + W / 2 - 0.2, 0, -6, 0.4, 3.1, 7, P.stucco, 'fbrl')
  b.box(X, 3.1, -6, W, 0.2, 7.2, P.wood, 'fblrtd')
  b.box(X, 3.3, -6.2, W - 0.8, 1.5, 6.2, STRAW, 'flrt'); if (b.fine) for (const i of range(9)) b.blob(X - 9 + i * 2.25, 4.4 + 0.4 * fleck(i, 2), -3 + 0.3 * fleck(i, 4), 1.4, 0.8, 0.5, b.jit(i % 2 ? STRAW : STRAW2, 0.06), 4)
  pitched(b, X, -6, W, 7.4, 5.3, { rise: 0.32, out: 0.5, vent: false, ...COARSE })
  for (const i of b.level ? range(5) : [0, 4]) { const x = X - W / 2 + 0.2 + (i * (W - 0.4)) / 4; post(b, x, -2.5, 0, 5.3, 0.4); b.box(x, 0, -6, 0.2, 1.7, 7, PINE, 'fblrt') }
  const coat = [0x8a4a2c, 0xcfc6b8, 0x5a3524, 0xa8683a]
  for (const i of range(4)) { const x = X - 7.5 + i * 5; if (b.level) beast(b, x, -4.4, 0, 'horse', { c: coat[i], s: 1.15 }); else b.box(x, 0.9, -2.9, 0.7, 1.6, 0.9, coat[i], 'fblrt'); b.box(x, 0, -1.4, 4, 0.95, 1, TUFA, 'fblrt'); flat(b, x, -1.4, 3.5, 0.6, 0.96, i % 2 ? WATER : STRAW) }
  low(b, -17.4, 11.4, -4, 11.4, 1.1, { kind: 'plank' }); low(b, 6, 11.4, 17.4, 11.4, 1.1, { kind: 'plank' }); low(b, 17.4, 11.4, 17.4, -9.8, 1.1, { kind: 'plank' }); low(b, -17.4, -10.2, -17.4, 11.4, 1.1, { kind: 'plank' })
  cart(b, 11.6, 5.6, -0.5, { load: 'hay' }); man(b, 1.6, 2.2, pi, { hat: STRAW })
  b.at(-2.4, 0, 9.4, () => { b.box(0, 0, 0, 1, 0.4, 1, TRAV); b.lathe([[0.38, 0.4], [0.34, 2.2], [0, 2.3]], b.fine ? 9 : 5, LIME) })
  if (b.fine) for (const i of range(3)) wheel(b, -15.6 + i * 0.35, 0.75, 6.6, 0.7, { rz: 0.2 })
  lamp(b, -10.4, 3.2, 3.8, 4); lamp(b, 4, 2.8, -2, 3)
}
function dovecote(b) { // 36 x 24: a tall white pigeon tower over a farmhouse and its press
  plot(b, 35.6, 23.6, 1.6, 0xc6a970)
  yard(b, 35.6, 23.6, 1.05, [-2, 4.4], { kind: 'hedge' })
  house(b, -8, -4.8, 17, 10.6, 3.9, { open: { f: [door(-2, 2.2, 0.12, 2.7), win(-6, 1.7, 1, 1.1, GREEN), win(3.6, 1.7, 1, 1.1, GREEN)], l: [win(0, 1.8)], b: [win(-4, 1.9), win(4, 1.9)] }, socle: 0x9c5b41 })
  const x = 7.6, z = -5, r = 3.9, H = 9.6
  b.at(x, 0, z, () => {
    const n = b.fine ? 16 : b.level ? 12 : 8
    b.lathe([[r * 1.08, 0, 0.85], [r * 1.05, 1.1], [r, 1.15], [r * 0.95, 5.4], [r * 1.03, 5.5], [r * 1.03, 5.75], [r * 0.94, 5.8], [r * 0.9, H]], n, [TUFA, TUFA, WHITE, TRAV, TRAV, TRAV, WHITE])
    const N = b.fine ? 14 : 8
    for (const y of b.level ? [6.4, 7.5, 8.6] : []) for (const i of range(N)) b.at(0, 0, 0, () => { b.quad([-0.28, y, r * 0.95], [0.28, y, r * 0.95], [0.28, y + 0.62, r * 0.94], [-0.28, y + 0.62, r * 0.94], 0x3f2a20); if (b.fine) b.box(0, y - 0.14, r * 0.95, 0.8, 0.12, 0.3, TRAV, 'ftd') }, (i * tau) / N + (y > 7 && y < 8 ? 0.2 : 0))
    b.box(0, 0.06, r * 0.99, 1.2, 2.1, 0.12, P.oak, 'flrt')
    b.both(() => { const m = b.fine ? 18 : n; for (const i of range(m)) b.flag(2, () => b.lathe([[r * 1.12, H - 0.25, 0.7], [r * 0.55, H + 1.3], [0.2, H + 2.35]], 1, b.jit(i % 2 ? TILES[1] : TILES[0], 0.05), (i * tau) / m, ((i + 1) * tau) / m)) })
    b.lathe([[0.5, H + 2.2], [0.4, H + 3], [0.7, H + 3.05], [0, H + 3.7]], b.fine ? 7 : 4, [WHITE, TILES[1], TILES[0]])
  })
  if (b.level) for (const i of range(b.fine ? 11 : 5)) { const a = i * 2.4, on = i % 3, px = on ? x + Math.sin(a) * r * 0.85 : -8 + (i - 6) * 1.1, pz = on ? z + Math.cos(a) * r * 0.85 : -4.8, py = on ? H + 0.55 : 5.95; b.blob(px, py, pz, 0.2, 0.19, 0.34, WHITE, 4) }
  leverPress(b, 6.6, 5.4, 12, { end: 'stone' })
  for (const i of range(3)) tub(b, -14.6 + i * 2.7, 5.2, 1.05, 0.95, OLIVE[i])
  jars(b, -13.4, 8.6, 6, 2, 0.95, 1.1, 0); man(b, -5, 4.8, 0.7, { hat: STRAW }); lamp(b, -10, 2.6, 0.9, 3.6)
}
function watch(b) { // 30 x 30: a stone tower on the hill, and the red flag that means Rome may vote
  plot(b, 29.4, 29.4, 1.6, 0xb8a874)
  const w = 14.1
  for (const [x0, z0, x1, z1] of [[w, -w, -w, -w], [-w, -w, -w, w], [w, w, w, -w], [-w, w, -2.6, w], [2.6, w, w, w]]) { low(b, x0, z0, x1, z1, 2.2, { t: 0.9, cap: TRAV }); const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / (b.fine ? 2.2 : 4.4)); if (b.level) for (const i of range(n)) { const t = (i + 0.5) / n; b.box(x0 + (x1 - x0) * t, 2.3, z0 + (z1 - z0) * t, x0 === x1 ? 0.7 : 1.2, 0.75, x0 === x1 ? 1.2 : 0.7, TUFA, 'fblrt') } }
  const H = 11.4, S = 9.4
  for (const [k, F] of Object.entries(faces(0, -2, S, S))) {
    const holes = k === 'f' ? [door(0, 2, 0.12, 2.8, TRAV), slit(-2.6, 5.4, 0.6, 1.4), slit(2.6, 5.4, 0.6, 1.4)] : [slit(0, 5.4, 0.6, 1.4), slit(0, 8.4, 0.6, 1.4)]
    if (!b.fine) { face(b, F, 0, H, TUFA, holes, { flag: 0 }); continue }
    const gaps = holes.map((q) => [q.u0, q.u1, q.v0, q.v1]); b.courses(F[0], -S / 2, S / 2, range(11).map((i) => (H * i) / 10), 2.35, { color: (i) => (i % 4 === 3 ? TUFA2 : TUFA), holes: gaps, vary: 0.08, plain: true })
    for (const [u0, u1, v0, v1] of gaps) b.quad(F[0](u0, v0, 0.02), F[0](u1, v0, 0.02), F[0](u1, v1, 0.02), F[0](u0, v1, 0.02), k === 'f' && v0 < 1 ? P.oak : 0x35201a)
  }
  // The look-out: a timber gallery round the top under a hipped roof.
  b.box(0, H, -2, S + 2.2, 0.3, S + 2.2, P.wood, 'fblrtd')
  if (b.level) for (const s of both) for (const u of [-3.6, 0, 3.6]) { beam(b, [u, H - 1.2, -2 + s * S / 2], [u, H, -2 + s * (S / 2 + 1)], 0.12); beam(b, [s * S / 2, H - 1.2, -2 + u], [s * (S / 2 + 1), H, -2 + u], 0.12) }
  for (const s of both) { b.box(0, H + 0.95, -2 + s * 5.6, 11.4, 0.14, 0.14, P.wood, 'fblrtd'); b.box(s * 5.6, H + 0.95, -2, 0.14, 0.14, 11.4, P.wood, 'fblrtd'); if (b.level) { b.box(0, H + 0.3, -2 + s * 5.6, 11.2, 0.6, 0.06, WINE, 'fb'); b.box(s * 5.6, H + 0.3, -2, 0.06, 0.6, 11.2, WINE, 'lr') } for (const t of both) post(b, s * 5.4, -2 + t * 5.4, H + 0.2, H + 3.1, 0.3) }
  const e = 6.4, y = H + 3, top = H + 5.4
  for (const i of range(4)) b.at(0, 0, -2, () => slope(b, (u, s, h) => { const q = e * (1 - s) + 0.35 * s; return [q * (2 * u - 1), y + (top - y) * s + h, q] }, 2 * e, 6.6, { pitch: 1.7, row: 2.4 }), (i * pi) / 2)
  // The flag: a pole over the roof and a cloth four metres wide.
  b.limb([0, top - 0.6, -2], [0, top + 6.6, -2], 0.2, 0.11, P.wood, b.fine ? 7 : 4); b.at(0, top + 6.6, -2, () => b.lathe([[0.1, 0], [0.32, 0.2], [0, 0.75]], b.fine ? 7 : 4, C.gold))
  b.limb([0, top + 6.1, -2], [5.3, top + 6.1, -2], 0.09, 0.07, P.wood, 4)
  cloth(b, [0.25, top + 6, -2], [5.1, top + 6, -2], 4.1, C.red, C.gold, 0.5)
  if (b.fine) b.limb([5.2, top + 6, -2], [5.5, H + 1, -1], 0.03, 0.03, P.rope, 3, false)
  man(b, 2.6, 2.7, 0, { y: H + 0.3, c: 0x9c2a22 }); man(b, -3.8, 12, 0.3, { c: 0x9c2a22 }); steps(b, 0, 2.7, 3.2, 0.12, 1)
  logs(b, -9.6, -8, 3.6, 9); jars(b, 9.6, -9, 3, 2, 0.95, 1, 0); if (b.level) b.at(9, 0.06, 7, () => { b.lathe([[0.9, 0], [0.5, 0.5]], 7, P.oak); glow(b, 0, 0.4, 0, 0.6, 0.9) }); lamp(b, 9, 1.2, 7, 4); lamp(b, 0, 3.4, 3.4, 3.4)
}
function dyers(b) { // 28 x 20: four lead vats on their furnaces and a wall of coloured cloth on the roof
  plot(b, 27.6, 19.6, 1.6, 0xbf9a74)
  yard(b, 27.6, 19.6, 1.25, [0, 3.6], { kind: 'plank' })
  const DYE = [0x7a2440, 0xd98f2a, 0x2c6f86, 0xb8342a, 0x6f8a3c, 0x5a3a78, 0xe2b23e, 0x9a3a5a]
  walls(b, 0, -4.6, 25, 8.6, 0, 4.3, P.plaster, { f: [door(0, 2.2, 0.12, 2.8), win(-9.6, 1.9, 1.1, 1.2, P.teal), win(-4.8, 1.9, 1.1, 1.2, P.ochre), win(4.8, 1.9, 1.1, 1.2, P.red), win(9.6, 1.9, 1.1, 1.2, P.teal)], b: [win(-6, 2), win(6, 2)] }, { socle: 0x347378, line: TRAV, step: 7 })
  flat(b, 0, -4.6, 25, 8.6, 4.3, 0xd2b189); for (const [x, z, l, d] of [[0, -0.5, 25.4, 0.4], [0, -8.7, 25.4, 0.4], [-12.4, -4.6, 0.4, 8.6], [12.4, -4.6, 0.4, 8.6]]) b.box(x, 4.3, z, l, 0.55, d, TRAV, 'fblrt')
  for (const [z, y] of [[-1.6, 8.3], [-6.4, 8.9]]) { for (const x of [-11.6, -3.9, 3.9, 11.6]) post(b, x, z, 4.3, y + 0.15, 0.2); beam(b, [-11.8, y, z], [11.8, y, z], 0.08) }
  for (const i of range(b.level ? 9 : 8)) { const x = -11.3 + i * (b.level ? 2.54 : 2.86); cloth(b, [x, 8.3, -1.6], [x + 2.1, 8.3, -1.6], 2.5 + 0.8 * fleck(i, 5), DYE[i % 8]); if (b.level) cloth(b, [x + 0.7, 8.9, -6.4], [x + 2.7, 8.9, -6.4], 2.2 + fleck(i, 2), DYE[(i * 3 + 2) % 8]) }
  for (const i of range(4)) { const x = [-10.2, -6, 6, 10.2][i], z = 4.4; b.box(x, 0, z, 2.8, 1.35, 2.6, b.fine ? b.jit(BRICK, 0.05) : BRICK, 'fblrt'); b.level && b.at(x, 1.35, z, () => { b.lathe([[1.16, 0, 0.8], [1.2, 0.5], [1.04, 0.5], [1.02, 0.36, 0.7]], b.fine ? 12 : 6, [LEAD, 0x9aa0a2, LEAD]); b.lathe([[1.03, 0.4], [0, 0.4]], b.fine ? 12 : 6, DYE[[0, 1, 2, 3][i]]) }); b.box(x, 0.1, z + 1.31, 0.95, 0.75, 0.03, SOOT, 'f'); if (b.level) glow(b, x, 0.12, z + 1.25, 0.34, 0.45) }
  man(b, -6, 2.4, 0, { c: 0x5a3a78, hands: [[-0.2, 1.7, 0.7], [0.35, 1.5, 0.7]] }); if (b.level) beam(b, [-6.1, 1.9, 4], [-5.7, 1.4, 2.9], 0.06, PINE)
  for (const i of range(5)) basket(b, -3 + i * 1.5, 7.2, 1.25, DYE[(i * 2 + 1) % 8]); logs(b, -11, 7.6, 3, 7); lamp(b, 0, 3, 0.2, 3.6)
}
// A beehive kiln: r wide, its stokehole to the front, a clay chimney.
function kiln(b, x, z, r, h, { c = 0xd0825a, hot = true } = {}) {
  b.at(x, 0.06, z, () => {
    const n = b.fine ? 14 : 8
    b.lathe([[r * 1.12, 0, 0.8], [r * 1.12, 1.3], [r, 1.36], [r * 1.0, h * 0.42], [r * 0.82, h * 0.66], [r * 0.42, h * 0.84], [r * 0.3, h * 0.86], [r * 0.27, h], [r * 0.14, h], [0, h * 0.95]], n, [BRICK, TRAV, c, c, dim(c, 0.92), dim(c, 0.8), SOOT, SOOT, INK])
    b.box(0, 0, r * 1.25, 2.2, 1.9, r * 0.75, b.fine ? b.jit(BRICK, 0.05) : BRICK, 'flrt'); const Z = r * 1.625 + 0.02, a = (i) => [Math.cos((i * pi) / 6) * 0.7, 0.75 + Math.sin((i * pi) / 6) * 0.7, Z]
    const mouth = () => { b.quad([-0.7, 0, Z], [0.7, 0, Z], [0.7, 0.75, Z], [-0.7, 0.75, Z], hot ? 0xb8431a : SOOT); for (const i of range(6)) b.tri([0, 0.75, Z], a(i), a(i + 1), hot ? 0x7a2a16 : SOOT) }
    hot ? b.lit(1.3, mouth) : mouth()
    if (hot && b.level) glow(b, 0, 0.02, Z + 0.1, 0.45, 0.6)
    if (b.fine) { for (const i of range(7)) { const q = (i * pi) / 6, k = 0.83; b.at(Math.cos(q) * k, 0.75 + Math.sin(q) * k, Z, () => b.box(0, -0.13, 0, 0.3, 0.26, 0.1, TRAV, 'flrt'), 0, 1, 0, q - pi / 2) } for (const i of range(5)) b.lit(hot ? 0.9 : 0, () => b.at(0, 0, 0, () => b.box(0, h * 0.5, r * 0.965, 0.24, 0.24, 0.08, hot ? 0xd8541e : SOOT, 'f'), -1.4 + i * 0.7)) }
  })
}
const potShelf = (b, x, z, w, rows, c, ry = 0) => { if (!b.level) return b.box(x, 0, z, ry ? 0.6 : w, rows * 0.8, ry ? w : 0.6, c[0], 'fblrt'); b.at(x, 0.06, z, () => { for (const s of both) post(b, s * (w / 2 - 0.1), 0, 0, rows * 0.8 + 0.5, 0.14); for (const j of range(rows)) { b.box(0, 0.35 + j * 0.8, 0, w, 0.09, 0.62, PINE, 'fblrtd'); const n = Math.round(w / (b.fine ? 0.78 : 1.3)); for (const i of range(n)) { const u = -w / 2 + (w * (i + 0.5)) / n, s = 0.5 + 0.14 * fleck(i, j); if (b.fine) b.at(u, 0.44 + j * 0.8, 0, () => b.lathe([[0.3, 0, 0.8], [0.6, 0.6], [0.36, 1.15]], 5, c[(i + j) % c.length]), 0, s); else b.box(u, 0.44 + j * 0.8, 0, 0.7, 0.45, 0.4, c[(i + j) % c.length], 'fblr') } } }, ry) }
function pottery(b) { // 24 x 18: one great kiln, a potter at his wheel under a lean-to, rows of jugs
  plot(b, 23.6, 17.6, 1.6, 0xbd9168)
  yard(b, 23.6, 17.6, 1.1, null, { kind: 'wattle' })
  kiln(b, 6.2, -1.6, 3.4, 6.4)
  house(b, -6, -4.9, 10.4, 6.6, 3.7, { open: { f: [door(-2.4, 1.6), win(2.4, 1.7, 1.2, 1.1, P.red)], l: [win(0, 1.8)], b: [win(0, 1.8)] }, socle: 0x9c5b41 })
  shed(b, -6, 0.6, 10.4, 4, 2.5, 0.22, { bays: 3 })
  man(b, -7.4, 0.5, 0, { sit: true, c: 0x9c6a4a, hands: [[-0.16, 1.25, 0.72], [0.16, 1.25, 0.72]] }); if (b.level) b.at(-7.4, 0.06, 1.4, () => { b.lathe([[0.75, 0.1], [0.75, 0.25], [0, 0.26]], b.fine ? 10 : 6, P.oak); b.box(0, 0, 0, 0.16, 0.8, 0.16, P.oak, 'fblr'); b.lathe([[0.4, 0.76], [0.4, 0.86], [0, 0.87]], b.fine ? 9 : 5, PINE); b.lathe([[0.16, 0.86], [0.27, 1.05], [0.15, 1.25]], b.fine ? 8 : 5, 0x9a6a4c) })
  potShelf(b, -3.2, 1.2, 4, 3, [CLAY, P.clayPale]); jars(b, -7.2, 5.4, 9, 3, 0.95, 1.1, 0); jars(b, 2.4, 6, 4, 2, 0.95, 1.2, 0, P.clayPale)
  logs(b, 9.8, 5.6, 2.8, 9, pi / 2); logs(b, 2.2, -6.6, 3.4, 9); lamp(b, 6.2, 0.8, 5, 5, 1, 4); lamp(b, -6, 2.3, 0.6, 2.6)
}
function twins(b) { // 28 x 20 on a slope: two tall bottle kilns side by side, and shelves of black cups
  plot(b, 27.6, 19.6, 4.2, 0xbd9168)
  if (b.fine) for (const i of range(7)) for (const s of both) b.box(s * 13.9, -4.2, -8.8 + i * 2.95, 0.5, 4.1, 0.9, TUFA, s > 0 ? 'fbrt' : 'fblt')
  yard(b, 27.6, 19.6, 1.15, [-3, 3.6], { kind: 'plank' })
  for (const x of [4.2, 10.1]) kiln(b, x, -2.6, 2.6, 8.2, { c: 0xc9764c })
  b.box(7.15, 0, -2.2, 3.4, 2.6, 3, BRICK, 'fbt')
  house(b, -7.4, -4.6, 11.6, 8.4, 3.8, { open: { f: [door(2.6, 1.7), win(-2.6, 1.7, 1.2, 1.1, GREEN)], l: [win(0, 1.8)], b: [win(-3, 1.8), win(3, 1.8)] }, socle: INK, line: BRICK })
  shed(b, -8.2, 1.6, 9.8, 3.9, 2.6, 0.22, { bays: 3 })
  potShelf(b, -8.2, 2.6, 8.8, 3, [BLACK, 0x453634]); potShelf(b, -11, 6.8, 4.4, 2, [BLACK]); potShelf(b, 11.9, 5.4, 5.2, 3, [BLACK, 0x453634], pi / 2)
  man(b, 4.2, 4.4, pi, { hands: [[-0.2, 1.2, 0.6], [0.3, 1, 0.7]], c: 0x6f7f4a }); if (b.level) { beam(b, [4.1, 1.1, 3.8], [4.2, 0.5, 2], 0.05, PINE) }
  patch(b, 0.6, 6.6, 1.9, 1.3, 0x8c5c40); jars(b, 7, 7.2, 5, 2, 0.8, 0.85, 0, BLACK); logs(b, 7.2, 4.4, 2.4, 7); lamp(b, 4.2, 0.8, 2.6, 4.6, 1, 4); lamp(b, 10.1, 0.8, 2.6, 4.6, 1, 4)
}
function ferry(b) { // 20 x 16: an open boathouse, the ferry's prow sticking out, another boat upside down on trestles
  plot(b, 19.6, 15.6, 1.6, 0xc9ae84)
  const x = -3.6
  pitched(b, x, -1.6, 7.4, 11.4, 4.1, { along: 'z', rise: 0.55, out: 0.5, end: 0.4, vent: false, ...COARSE })
  for (const s of both) { for (const z of [-7.1, -3.4, 0.2, 3.8]) post(b, x + s * 3.6, z, 0, 4.15, 0.34); b.box(x + s * 3.6, 0, -4.6, 0.16, 2.3, 5.6, PINE, 'fblrt'); b.box(x + s * 3.6, 3.9, -1.6, 0.3, 0.3, 11.4, P.wood, 'fblrtd') }
  b.box(x, 0, -7.2, 7.2, 3.6, 0.16, PINE, 'fbt')
  b.at(x, 0.95, 1.4, () => hull(b, { L: 12.6, B: 3.5, H: 1.2, rise: 1.3, stern: 0.7, keel: -0.35, color: P.wood, wale: 0x2b7f9a, deckAt: 0.5 }), -pi / 2)
  for (const z of [-3.4, 0.6, 4]) b.limb([x - 2.2, 0.3, z], [x + 2.2, 0.3, z], 0.26, 0.26, PINE, b.fine ? 7 : 4)
  if (b.level) for (const s of both) { const e = [x + s * 0.42, 2.25, 6.75]; b.blob(...e, 0.05, 0.2, 0.26, WHITE, 5); b.blob(e[0] + s * 0.04, e[1], e[2] + 0.04, 0.04, 0.1, 0.12, INK, 4) }
  house(b, 5.4, -4.4, 7, 5.8, 3.2, { open: { f: [door(-1.4, 1.5), win(1.6, 1.6, 1.1, 1, P.teal)], r: [win(0, 1.7)], b: [win(0, 1.7)] }, socle: 0x2b6f86 })
  // Upside down on trestles.
  for (const u of both) for (const s of both) if (b.level) beam(b, [5.4 + u * 2, 0, 2.6 + s * 1], [5.4 + u * 2, 1.3, 2.6 + s * 0.3], 0.09)
  b.at(5.4, 2.1, 2.6, () => hull(b, { L: 7.4, B: 2.1, H: 0.8, rise: 0.4, stern: 0.4, keel: -0.2, color: 0x9a5a34, wale: C.red, deckAt: 0.4 }), 0, 1, pi)
  for (const i of range(3)) if (b.level) { b.limb([0.75 + i * 0.35, 0.1, -0.9], [0.95 + i * 0.3, 4.7, -1.55], 0.07, 0.05, PINE, 4); b.at(0.95 + i * 0.3, 4.6, -1.55, () => b.box(0, 0, 0, 0.36, 1, 0.07, i % 2 ? WINE : 0x2b7f9a, 'fblrt')) }
  man(b, 2.4, 5.2, 0.5, { hat: STRAW, c: 0x3f6f7a }); jars(b, 8.2, 6, 2, 2, 0.8, 1, 0); if (b.level) b.at(-8.4, 0.06, 6, () => b.lathe([[0.6, 0], [0.64, 0.14], [0.58, 0.3], [0.3, 0.32]], b.fine ? 10 : 6, P.rope)); lamp(b, 4, 2.6, -1, 3.6); lamp(b, x, 3.4, 4, 3)
}
function fold(b) { // 28 x 22: a shepherd's round straw hut, hurdles, and a flock
  plot(b, 27.6, 21.6, 1.6, 0xa9aa66)
  const X = 13.4, Z = 10.4
  const hurdle = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / (b.fine ? 1.9 : 3.8))), yaw = Math.atan2(-(z1 - z0), x1 - x0); b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, () => { if (b.level) for (const i of range(n + 1)) post(b, -l / 2 + (l * i) / n, 0, 0, 1.5 + 0.2 * fleck(i, l), 0.15, PINE); for (const i of b.fine ? range(4) : b.level ? [0, 2] : [1]) b.box(0, 0.25 + i * 0.32, 0, l, b.level ? 0.15 : 0.5, 0.07, b.fine && i % 2 ? WICKER : dim(WICKER, 0.86), 'fbt') }, yaw) }
  hurdle(-X, Z, -2, Z); hurdle(2, Z, X, Z); hurdle(X, Z, X, -Z); hurdle(X, -Z, -X, -Z); hurdle(-X, -Z, -X, Z); hurdle(-1, -2.6, 13.2, -2.6)
  // The hut: a wall of withies and one tall cap of straw.
  b.at(-7.4, 0.06, -4.2, () => { const n = b.fine ? 14 : 8; b.lathe([[3.5, 0, 0.8], [3.4, 1.7]], n, WICKER); b.box(0, 0, 3.3, 1.5, 1.95, 0.4, SOOT, 'flrt'); cone(b, 0, 0, 4.35, 1.35, 5.8, STRAW, 16); if (b.fine) { for (const i of range(4)) b.limb([Math.cos(i * 1.57 + 0.7) * 0.7, 7.5, Math.sin(i * 1.57 + 0.7) * 0.7], [-Math.cos(i * 1.57 + 0.7) * 0.5, 5.9, -Math.sin(i * 1.57 + 0.7) * 0.5], 0.06, 0.05, P.wood, 3, false) } })
  // The winter shelter for the ewes.
  thatch(b, 6.4, -6.9, 13, 5.4, 2.3, 0.5); for (const i of range(5)) { post(b, 0.2 + i * 3.1, -4.5, 0, 2.35, 0.2, PINE); post(b, 0.2 + i * 3.1, -9.4, 0, 2.35, 0.2, PINE) } b.box(6.4, 0, -9.5, 12.8, 2.2, 0.16, WICKER, 'fbt')
  const at = [[3, 1.4, 0.5], [6.2, 0.4, 2], [9.4, 2.6, -0.7], [5, 4.8, 1.2], [8.4, 6.2, 3], [11.2, 5.6, -1.2], [2.2, 6.8, -0.3], [-5.4, 5.8, 0.9], [-9.6, 4.2, 2.4], [-8.8, 7.6, 1.4], [3.4, -5.4, 0], [7.2, -5.2, 0.4], [10.2, -5.6, -0.3]]
  if (b.level) at.forEach(([x, z, a], i) => beast(b, x, z, a, 'sheep', { s: 1.15 + 0.15 * fleck(i, 2), graze: i % 3 === 0, c: i === 4 ? 0x5a4a3c : COAT.sheep })); else for (const [x, z] of at.slice(0, 9)) b.box(x, 0.35, z, 1.3, 0.85, 0.8, WHITE, 'fblrt')
  man(b, -2.2, 2.4, 0.4, { c: 0xc8b08a, hat: STRAW, hands: [[-0.3, 1.2, 0.3], [0.55, 1.6, 0.3]] }); if (b.level) b.limb([-1.55, 0.06, 2.45], [-1.7, 2.7, 2.6], 0.045, 0.045, P.wood, 4, false)
  b.box(-1, 0, 7, 3.4, 0.5, 0.9, P.wood, 'fblrt'); flat(b, -1, 7, 3, 0.55, 0.51, WATER); patch(b, 6, 4, 4, 2.6, 0xc3a56c); lamp(b, -7.4, 1.8, 0, 3.4)
}
function olives(b) { // 30 x 18: a mule turns the olive mill beside a row of great jars sunk in the ground
  plot(b, 29.6, 17.6, 1.6, 0xc3a56c)
  yard(b, 29.6, 17.6, 0.95, [-4.4, 4], { kind: 'stone' })
  house(b, -9, -4.9, 10, 6.8, 3.6, { open: { f: [door(1.6, 1.8, 0.12, 2.5), win(-2.4, 1.6, 1, 1, P.ochre)], l: [win(0, 1.8)], b: [win(0, 1.8)] }, socle: 0x7a5a34 })
  shed(b, 5.4, -4.4, 16.6, 6.4, 3.4, 0.24, { bays: 4 }); b.box(5.4, 0, -7.7, 16.6, 4.3, 0.36, P.stucco, 'fblrt')
  leverPress(b, 5.6, -3.9, 13.4, { end: 'stone' })
  patch(b, -8.4, 3.6, 4, 3.6, 0x9c7a50); mill(b, -8.4, 3.6, 1.35, 0.35); beast(b, -5.1, 1.6, 2.6, 'mule', { c: 0x6f665e, s: 1.05 }); man(b, -12.4, 5.4, 1.4, { hat: STRAW })
  // The oil store: jars up to their necks in the ground, with their lids.
  for (const j of range(2)) for (const i of range(5)) { const x = 1.6 + i * 2.75, z = 2.6 + j * 2.9; if (!b.level && (j || i % 2)) continue; b.at(x, 0.06, z, () => { b.lathe(b.fine ? [[1.15, 0, 0.75], [1.02, 0.42], [0.72, 0.6], [0.86, 0.72], [0.62, 0.74]] : [[1.15, 0], [0.86, 0.72], [0.62, 0.74]], b.fine ? 11 : 6, b.fine ? [CLAY, CLAY, P.clayPale, dim(CLAY, 0.8)] : CLAY); b.lathe([[0.64, 0.7], [0, (i + j) % 3 ? 0.8 : 0.66]], b.fine ? 9 : 5, (i + j) % 3 ? TRAV : 0x8a7a2a) }) }
  basket(b, -11.6, 1.2, 1.5, OLIVE[1]); basket(b, -10, 7, 1.5, OLIVE[0]); jars(b, 13.2, 6.8, 2, 2, 0.75, 1, 1); lamp(b, 3, 3, -3, 3.4); lamp(b, -7.4, 2.7, -1, 3)
}
function grain(b) { // 24 x 22: a round threshing floor, oxen and sledge, golden stacks, a small store on legs
  plot(b, 23.6, 21.6, 1.6, 0xc9b06c)
  const x = -2.6, z = 3.4, r = 6.3, n = b.fine ? 22 : 10
  b.at(x, 0.06, z, () => { b.lathe([[r + 0.5, 0, 0.8], [r + 0.5, 0.34], [r, 0.34], [r, 0.2], [0, 0.28]], n, [TUFA, TRAV, TUFA2, 0xe2cb98]); if (b.level) { patch(b, 0.6, 0.4, r * 0.7, r * 0.66, STRAW, 0.3, 11); if (b.fine) for (const i of range(22)) { const a = i * 2.4, q = r * 0.85 * Math.sqrt(fleck(i, 6)); b.both(() => b.tri([Math.sin(a) * q, 0.3, Math.cos(a) * q], [Math.sin(a) * q + 0.5, 0.42, Math.cos(a) * q + 0.2], [Math.sin(a) * q + 0.4, 0.3, Math.cos(a) * q - 0.2], i % 2 ? STRAW : STRAW2)) } } })
  if (b.level) { for (const s of both) beast(b, x + 2.6 + s * 0.65, z + 2.2, -1.9, 'ox', { y: 0.3, c: s > 0 ? COAT.ox : 0xb07a4e }); b.at(x + 5, 0.32, z + 0.9, () => { b.box(0, 0, 0, 1.4, 0.16, 2, P.wood, 'fblrt'); man(b, 0, 0, 0, { y: 0.16, hat: STRAW }) }, -1.2); beam(b, [x + 4.6, 0.6, z + 1.1], [x + 2.6, 1.3, z + 2.3], 0.06, PINE) } else b.box(x + 2.6, 0.3, z + 2.2, 2, 1.7, 1.4, COAT.ox, 'fblrt')
  for (const [a, c, q, h] of [[8.1, 0.8, 2.6, 5.4], [8.3, 6.4, 2.2, 4.4]]) { cone(b, a, c, q * 1.05, 1.5, h - 1.5, STRAW, 12, 1.25); b.at(a, 0.06, c, () => b.lathe([[q * 0.8, 0, 0.75], [q, 1.6]], b.fine ? 12 : 6, STRAW2)); if (b.level) b.limb([a, h - 0.4, c], [a, h + 0.7, c], 0.07, 0.05, P.wood, 4) }
  // The store on legs.
  const X = -5.6, Z = -6.8
  for (const u of [-3.4, 0, 3.4]) for (const s of both) { post(b, X + u, Z + s * 1.9, 0, 1.6, 0.4, PINE); if (b.level) b.box(X + u, 1.5, Z + s * 1.9, 0.95, 0.14, 0.95, TRAV, 'fblrtd') }
  b.box(X, 1.64, Z, 8.2, 0.24, 5.2, P.wood, 'fblrtd'); planks(b, X, Z, 7.8, 4.8, 1.88, 2.5, 0xa8693c); pitched(b, X, Z, 7.8, 4.8, 4.38, { rise: 0.5, out: 0.45, color: 0xa8693c, tag: 0, vent: true, ...COARSE })
  b.box(X, 1.9, Z + 2.42, 1.3, 2, 0.08, P.oak, 'flrt'); b.at(X, 0, 0, () => steps(b, 0, Z + 2.6, 1.8, 1.8, 6))
  sacks(b, 2.4, -7, 8, 4); man(b, 3.6, -4, 0.4, { hands: [[-0.3, 1.5, 0.6], [0.3, 1.4, 0.6]] }); low(b, 11.4, -10.4, -11.4, -10.4, 0.85, { kind: 'stone' }); low(b, -11.4, -10.4, -11.4, 10.4, 0.85, { kind: 'stone' }); low(b, 11.4, 10.4, 11.4, -10.4, 0.85, { kind: 'stone' }); lamp(b, X, 3.4, Z + 3.4, 3.4)
}
// A box of upright boards with a row of slatted air holes under the eaves and more below.
function planks(b, x, z, w, d, y, h, c, { vents = 3 } = {}) {
  for (const [k, [map, len]] of Object.entries(faces(x, z, w, d))) {
    const n = b.fine ? Math.round(len / 0.85) : 1
    for (const i of range(n)) { const u = -len / 2 + (len * i) / n, v = u + len / n; b.quad(map(u, y, 0), map(v, y, 0), map(v, y + h, 0), map(u, y + h, 0), b.fine ? b.jit(i % 2 ? c : dim(c, 0.88), 0.06) : c) }
    const m = Math.max(1, Math.round((len / w) * vents))
    if (b.level) for (const i of range(m)) { const u = -len / 2 + (len * (i + 0.5)) / m; if (k === 'f' && Math.abs(u) < 0.5 && m % 2) continue; const q = (a, e, v0, v1, o, col) => b.quad(map(a, v0, o), map(e, v0, o), map(e, v1, o), map(a, v1, o), col); q(u - 0.7, u + 0.7, y + h * 0.6, y + h * 0.86, 0.03, 0x2e1a14); if (b.fine) for (const t of [0.62, 0.7, 0.78]) q(u - 0.72, u + 0.72, y + h * t, y + h * (t + 0.035), 0.08, TRAV) }
  }
}
function granary(b) { // 20 x 20: a big timber store on stone legs, the wind blowing under it
  plot(b, 19.6, 19.6)
  for (const u of [-6, -2, 2, 6]) for (const v of [-6.4, -2.4, 1.6]) b.level && b.at(u, 0.06, v, () => { b.lathe([[0.62, 0, 0.8], [0.46, 1.7]], b.fine ? 7 : 4, TUFA); b.lathe([[0.95, 1.7, 0.6], [1.05, 1.86], [0.9, 1.98], [0, 2]], b.fine ? 9 : 4, TRAV) })
    if (!b.level) b.box(0, 0.06, -2.4, 14.4, 1.9, 10.4, SOOT, 'fblr')
  b.box(0, 2.04, -2.4, 15, 0.34, 11, P.wood, 'fblrtd')
  planks(b, 0, -2.4, 14, 10, 2.38, 4, 0xa8693c, { vents: 5 })
  if (b.level) for (const s of both) for (const t of both) post(b, s * 6.95, -2.4 + t * 4.95, 2.38, 6.4, 0.4, P.oak)
  pitched(b, 0, -2.4, 14, 10, 6.38, { rise: 0.42, out: 0.6, color: 0xa8693c, tag: 0, ...COARSE })
  b.box(0, 2.4, 2.64, 2.4, 2.9, 0.1, P.oak, 'flrt'); if (b.fine) for (const y of [2.8, 4.6]) b.box(0, y, 2.7, 2.4, 0.14, 0.06, IRON, 'f')
  b.box(0, 5.3, 2.7, 3, 0.3, 0.24, TRAV, 'fblrtd'); b.box(0, 2.1, 3.8, 5, 0.26, 2.1, PINE, 'fblrtd'); for (const s of both) post(b, s * 2.2, 4.6, 0, 2.1, 0.24)
  // The plank ramp, with its cleats.
  b.both(() => b.quad([-1.1, 0.1, 9], [1.1, 0.1, 9], [1.1, 2.34, 4.8], [-1.1, 2.34, 4.8], PINE)); if (b.level) for (const i of range(b.fine ? 8 : 3)) { const t = (i + 0.5) / (b.fine ? 8 : 3); b.box(0, 0.12 + 2.24 * t, 9 - 4.2 * t, 2.2, 0.08, 0.12, P.wood, 'fblrt') }
  man(b, 0, 6.6, pi, { y: 1.35 }); if (b.level) sack(b, 0, 3.4, 6.5, 0, 1.1)
  sacks(b, -6.3, 5.6, 12, 4); sacks(b, 6, 5.8, 7, 3); b.at(3.2, 0, 7.6, () => tub(b, 0, 0, 0.55, 0.6, P.grain)); lamp(b, 0, 4.9, 3.6, 3.8)
}
function weavers(b) { // 28 x 20: an open upper floor full of tall looms, bright wool over the rail
  plot(b, 27.6, 19.6)
  const W = 24.6, D = 10, z = -3.6, H = 3.6, T = 7.3
  walls(b, 0, z, W, D, 0, H, P.plaster, { f: [door(0, 2.2, 0.12, 2.8), ...[-9.2, -4.8, 4.8, 9.2].map((u, i) => win(u, 1.4, 1.4, 1.3, [P.red, P.teal][i % 2]))], b: [win(-7, 1.6), win(7, 1.6)] }, { socle: WINE, line: C.gold, step: 7 })
  walls(b, 0, z - 3, W, D - 6, H, T, P.plaster, { b: [win(-7, 5), win(0, 5), win(7, 5)] }, { socle: 0, step: 5, sides: 'fblr' })
  b.box(0, H - 0.1, z + 0.4, W + 0.6, 0.3, D + 1.4, P.wood, 'fblrtd')
  for (const i of range(7)) post(b, -W / 2 + 0.2 + (i * (W - 0.4)) / 6, z + D / 2 + 0.7, H + 0.2, T, 0.28)
  b.box(0, T - 0.3, z + D / 2 + 0.7, W, 0.3, 0.3, P.wood, 'fblrtd'); b.box(0, H + 1.2, z + D / 2 + 0.75, W, 0.14, 0.16, P.wood, 'fblrtd')
  pitched(b, 0, z + 0.4, W, D + 1.4, T, { rise: 0.3, out: 0.45, ...COARSE })
  const DYE = [0xb8342a, 0x2c6f86, 0xe2a63a, 0x6f8a3c, 0x7a2440, 0xd9824a]
  for (const i of range(6)) { const x = -10.1 + i * 4.05, Z = z + 1.3; if (b.level) for (const s of both) b.limb([x + s * 1.45, H + 0.2, Z + 0.7], [x + s * 1.45, T - 0.5, Z], 0.09, 0.08, PINE, 4, false); b.limb([x - 1.6, T - 0.7, Z], [x + 1.6, T - 0.7, Z], 0.12, 0.12, P.wood, b.fine ? 6 : 3); b.quad([x - 1.25, H + 2, Z + 0.32], [x + 1.25, H + 2, Z + 0.32], [x + 1.25, T - 0.75, Z + 0.06], [x - 1.25, T - 0.75, Z + 0.06], DYE[i]); if (b.level) { b.quad([x - 1.25, H + 0.7, Z + 0.6], [x + 1.25, H + 0.7, Z + 0.6], [x + 1.25, H + 2, Z + 0.33], [x - 1.25, H + 2, Z + 0.33], P.linen); b.box(x, H + 0.5, Z + 0.62, 2.5, 0.22, 0.12, CLAY, 'flrt') } }
  for (const i of range(b.level ? 11 : 6)) { const x = b.level ? -11.6 + i * 2.15 : -11 + i * 4, zz = z + D / 2 + 0.86; if (i % 5 === 2 && b.level) continue; cloth(b, [x, H + 1.35, zz], [x + (b.level ? 1.55 : 3), H + 1.35, zz], 1.5 + 0.7 * fleck(i, 3), DYE[(i * 5 + 1) % 6], i % 2 ? P.linen : 0) }
  man(b, -7.4, z + 3.2, pi, { y: H + 0.2, c: 0x2c6f86 }); man(b, 3.4, z + 3.2, pi, { y: H + 0.2, c: 0xb8443a })
  yard(b, 27.6, 19.6, 1, null); for (const i of range(4)) basket(b, -9.6 + i * 1.6, 5.4, 1.4, [WHITE, DYE[0], DYE[2], WHITE][i]); beast(b, 9.2, 6, -1.2, 'sheep', { s: 1.2 }); beast(b, 6.8, 5.4, 0.6, 'sheep', { s: 1.2, graze: true }); lamp(b, 0, 3, 3, 3.6); lamp(b, 5, 6.2, 0, 3)
}
function lamps(b) { // 18 x 14 on a slope: a small stall with one enormous lamp on the roof
  plot(b, 17.6, 13.6, 2.6)
  house(b, 0, -2.4, 13.6, 6.8, 3.7, { open: { f: [door(0, 1.7, 0.12, 2.6)], l: [win(0, 1.8)], b: [win(-3, 1.8), win(3, 1.8)] }, rise: 0.3, socle: 0x2c5566, line: C.gold })
  const n = b.fine ? 12 : 8, X = 0, Y = 6.1, Z = 0.5 // the lamp: a round flat body, a long nose, a ring handle
  b.box(X, 4, Z, 1.5, 2.2, 1.3, TRAV, 'fblrt')
  b.at(X, Y, Z, () => {
    b.lathe([[0.75, 0, 0.8], [1.55, 0.45], [1.62, 0.8], [1.35, 1.05], [1.2, 0.94], [0.3, 0.86], [0, 0.8]], n, [CLAY, CLAY, P.clayPale, dim(CLAY, 0.85), CLAY, INK])
    b.limb([1.2, 0.62, 0], [2.95, 0.72, 0], 0.62, 0.46, CLAY, b.fine ? 7 : 4)
    if (b.level) b.both(() => ring(b, -1.95, 0.85, 0, 0.62, 0.36, CLAY))
    b.lit(2.2, () => b.at(2.75, 1.1, 0, () => b.lathe([[0.18, 0], [0.4, 0.45], [0, 1.6]], b.fine ? 7 : 4, [C.ember, C.flame])))
    if (b.fine) b.at(0, 0.97, 0.72, () => { b.blob(0, 0, 0, 0.34, 0.12, 0.2, P.clayPale, 5); b.blob(0.32, 0.04, 0, 0.16, 0.1, 0.12, P.clayPale, 5); for (const s of [0.05, -0.07]) b.limb([0.3, 0.1, s], [0.02, 0.24, s * 1.6], 0.05, 0.02, P.clayPale, 3, false) })
  }, 0.25, 1.35)
  // Two counters with awnings, rows of small lamps.
  for (const s of both) { const x = s * 4.4; b.box(x, 0, 2.6, 5.2, 1.05, 1.3, s > 0 ? P.red : P.teal, 'fblr'); b.box(x, 1.05, 2.6, 5.5, 0.12, 1.5, TRAV, 'fblrt'); if (b.level) for (const j of range(2)) for (const i of range(b.fine ? 8 : 4)) { const u = x - 2.3 + (i * 4.6) / (b.fine ? 7 : 3); b.at(u, 1.17, 2.3 + j * 0.55, () => { b.lathe([[0.12, 0], [0.21, 0.09], [0, 0.16]], b.fine ? 6 : 4, [CLAY, P.clayPale]); if ((i + j) % 3 === 0) b.lit(1.7, () => b.at(0.2, 0.12, 0, () => b.lathe([[0.05, 0], [0, 0.2]], 3, C.flame))) }) }
    b.sway(0.05, () => b.both(() => { const m = b.fine ? 8 : 4; for (const i of range(m)) { const a = x - 2.8 + (5.6 * i) / m, c = a + 5.6 / m; const q = () => b.quad([a, 2.5, 4.1], [c, 2.5, 4.1], [c, 3.3, 1.1], [a, 3.3, 1.1], i % 2 ? P.linen : 0xffffff); i % 2 ? q() : b.flag(3, q) } })); for (const t of both) post(b, x + t * 2.7, 4, 0, 2.55, 0.12) }
  man(b, -4.4, 1.5, 0, { c: 0x9c4a34 }); low(b, -8.4, 6.4, -2, 6.4, 0.8); low(b, 2, 6.4, 8.4, 6.4, 0.8); jars(b, 7.4, 4.6, 2, 2, 0.7, 0.9, 0); lamp(b, 2.8, 7.4, 0.6, 5, 1, 4); lamp(b, -4.4, 1.9, 2.6, 2.6); lamp(b, 4.4, 1.9, 2.6, 2.6)
}
function relay(b) { // 34 x 22: a walled yard with an arched wagon gate, a covered carriage and grey mules
  plot(b, 33.6, 21.6)
  shed(b, 0, -7.4, 32.4, 5.6, 3.1, 0.26, { bays: 8 }); b.box(0, 0, -10.3, 32.8, 4.6, 0.4, P.stucco, 'fbt')
  for (const i of b.level ? range(6) : []) { const x = -14 + i * 3.9; b.box(x + 1.95, 0, -7.4, 0.18, 1.5, 5, PINE, 'fblrt'); b.box(x, 0, -9.6, 3, 0.9, 0.8, TUFA, 'ft'); if (i === 1 || i === 2 || i === 4) beast(b, x, -7, i === 2 ? 0.3 : 0, 'mule', { s: 1.1, c: [0, 0x9a958f, 0xb7b2aa, 0, 0x6f665e][i] }) }
  house(b, 12.2, -1.2, 8.4, 7.4, 5.6, { open: { f: [door(-1.6, 1.6), win(1.8, 1.6, 1, 1.1, P.teal), win(-1.8, 4, 1, 1, P.teal), win(1.8, 4, 1, 1, P.teal)], l: [win(0, 4)], r: [win(0, 1.8), win(0, 4)] }, rise: 0.36 })
  const Z = 9.8, G = 2.7 // the gate
  for (const s of both) { b.box(s * 9.9, 0, Z, 13.4, 2.9, 0.6, P.stucco, 'fbt'); b.box(s * 9.9, 2.9, Z, 13.6, 0.16, 1, 0xc9653a, 'fbtd'); b.box(s * 16.4, 0, -0.2, 0.5, 2.9, 20, P.stucco, 'lrt'); b.box(s * (G + 0.8), 0, Z, 1.7, 5.4, 2.2, b.fine ? b.jit(TUFA, 0.04) : TUFA, 'fblr') }
  const n = b.fine ? 10 : 5, sp = 3
  for (const i of range(n)) { const a = (i * pi) / n, c = ((i + 1) * pi) / n, q = (t, r, z) => [Math.cos(t) * r, sp + Math.sin(t) * r * 0.75, z], f = (t) => [Math.cos(t) * G, 5.4]; for (const s of both) { const zz = Z + s * 1.12, A = [q(a, G, zz), q(a, G + 0.6, zz), q(c, G + 0.6, zz), q(c, G, zz)]; s > 0 ? b.quad(...A, i % 2 ? TRAV : TUFA) : b.quad(A[3], A[2], A[1], A[0], i % 2 ? TRAV : TUFA); const S = [q(a, G, Z + s * 1.1), [f(a)[0], 5.4, Z + s * 1.1], [f(c)[0], 5.4, Z + s * 1.1], q(c, G, Z + s * 1.1)]; s > 0 ? b.quad(...S, TUFA) : b.quad(S[3], S[2], S[1], S[0], TUFA) } b.quad(q(a, G, Z + 1.1), q(c, G, Z + 1.1), q(c, G, Z - 1.1), q(a, G, Z - 1.1), TUFA2) }
  pitched(b, 0, Z, 7.4, 2.2, 5.4, { rise: 0.7, out: 0.45, color: TUFA, tag: 0, vent: false, ...COARSE })
  // The carriage: a round canopy of leather over a red body.
  b.at(-6.6, 0.06, 2.4, () => { b.box(0, 1.05, 0, 1.9, 1, 3.8, C.red, 'fblrd'); if (b.level) b.box(0, 1.9, 0, 2, 0.12, 3.9, C.gold, 'fblrt'); b.both(() => b.at(0, 2, -1.9, () => b.lathe([[1, 0], [1.04, 3.8]], b.fine ? 8 : 4, 0x8c5a34, -pi / 2, pi / 2), 0, 1, pi / 2)); for (const s of both) for (const z of [-1.25, 1.25]) wheel(b, s * 1.2, 0.8, z, 0.8, { tyre: IRON, wood: C.gold }); if (b.level) beam(b, [0, 0.95, 1.9], [0, 0.95, 4.6], 0.07) }, 0.5)
  for (const s of both) beast(b, -4.3 + s * 0.7, 6.4 - s * 0.35, 0.5, 'mule', { s: 1.1, c: s > 0 ? 0xb7b2aa : 0x8b8580 })
  b.box(3.2, 0, -1.6, 4.6, 0.85, 1.3, TUFA, 'fblrt'); flat(b, 3.2, -1.6, 4, 0.8, 0.86, WATER); man(b, 1.8, 3, -0.8, { c: 0x3f6f7a }); man(b, -9.6, 5.4, 1, {}); sacks(b, 7, 6.6, 6, 3)
  lamp(b, G + 1, 4, Z - 1.6, 3.4); lamp(b, 10.6, 3, 3, 3.4)
}
function cartwright(b) { // 20 x 16: a wheel three metres high on the gable, a wagon on trestles, a glowing tyre
  plot(b, 19.6, 15.6, 1.6, 0xbf9a74)
  const x = -2.6, z = -2.6
  pitched(b, x, z, 11, 9, 4.3, { along: 'z', rise: 0.42, out: 0.5, end: 0.4, vent: false, ...COARSE })
  b.box(x, 0, z - 4.4, 11, 4.3, 0.3, PINE, 'fbt'); b.box(x - 5.4, 0, z, 0.3, 4.3, 9, PINE, 'lrt'); for (const u of [-5.3, 5.3]) for (const v of [-4.3, 0, 4.3]) post(b, x + u, z + v, 0, 4.35, 0.36); b.box(x, 4.1, z + 4.3, 11, 0.34, 0.34, P.wood, 'fblrtd')
  if (b.level) b.flag(1, () => b.both(() => b.tri([x - 5.4, 4.4, z + 4.32], [x + 5.4, 4.4, z + 4.32], [x, 6.6, z + 4.32], P.plaster)))
  wheel(b, x, 5.15, z + 5, 1.65, { ry: -pi / 2, wood: C.gold, tyre: RED, spokes: 10 })
  cart(b, x - 0.6, z - 0.2, 0, { wheels: [0, 1], c: 0xb8743e, l: 3.8 }); if (b.level) for (const s of both) { beam(b, [x - 1.7, 0, z - 0.2 + s * 0.5], [x - 1.7, 1, z - 0.2], 0.09) }
  man(b, x - 3, z + 1.2, 1.2, { hands: [[0.1, 1.3, 0.6], [0.3, 1.1, 0.7]], c: 0x6f7f4a })
  for (const i of range(4)) wheel(b, 3.6 + i * 0.45, 0.95 + (i % 2) * 0.1, -5.6, 0.95, { rz: 0.18, spokes: 8 })
  // The iron tyre, red from the fire, being let down over its wheel.
  b.at(5.4, 0.12, 2.6, () => { b.at(0, 0.35, 0, () => wheel(b, 0, 0, 0, 1.1, { tyre: PINE }), 0, 1, 0, pi / 2); b.at(0, 0.85, 0, () => wheel(b, 0, 0, 0, 1.26, { tyre: 0xff7a24, wood: 0xff7a24, spokes: 0, lit: true }), 0, 1, 0, pi / 2) })
  if (b.level) glow(b, 7.8, 0.1, 5.2, 0.9, 0.8); man(b, 5.4, 4.7, pi, { c: 0x9c4a34, hands: [[-0.4, 1, 0.8], [0.4, 1, 0.8]] }); logs(b, 7, -2.2, 3.6, 9); logs(b, -7.6, 5.4, 3, 7)
  yard(b, 19.6, 15.6, 1.1, null, { kind: 'plank' }); lamp(b, 6.6, 1.2, 4, 5, 1, 4); lamp(b, x, 3.6, z + 4.8, 3)
}
// An oval shield standing on its tip, facing +z: a thunderbolt between two wings.
function shield(b, x, y, z, s, c, { ry = 0, rx = 0, plain = false } = {}) {
  if (!b.level) return b.at(x, y, z, () => b.quad([-0.45 * s, 0.4 * s, 0.1], [0.45 * s, 0.4 * s, 0.1], [0.45 * s, 1.7 * s, 0.1], [-0.45 * s, 1.7 * s, 0.1], c), ry)
  b.at(x, y, z, () => { const n = b.fine ? 11 : b.level ? 8 : 6, Q = (i, k, h) => [Math.sin((i * tau) / n) * 0.62 * k, 1.05 + Math.cos((i * tau) / n) * 1.05 * k, h]
    for (const i of range(n)) { b.quad(Q(i + 1, 1, 0), Q(i, 1, 0), Q(i, 0.88, 0.1), Q(i + 1, 0.88, 0.1), C.gold); b.tri([0, 1.05, 0.2], Q(i + 1, 0.88, 0.1), Q(i, 0.88, 0.1), c); if (b.level) b.tri([0, 1.05, -0.03], Q(i, 1, 0), Q(i + 1, 1, 0), P.wood) }
    if (plain || !b.level) return
    const w = (p, q, t) => { const [a, e] = p, [f, g] = q, l = Math.hypot(f - a, g - e), u = (-(g - e) / l) * t, v = ((f - a) / l) * t; b.quad([a - u, e - v, 0.215], [f - u * 0.3, g - v * 0.3, 0.17], [f + u * 0.3, g + v * 0.3, 0.17], [a + u, e + v, 0.215], C.gold) }
    w([0, 1.05], [0, 1.8], 0.06); w([0, 1.05], [0, 0.3], 0.06); for (const s of both) { w([s * 0.06, 1.12], [s * 0.42, 1.45], 0.08); w([s * 0.06, 0.98], [s * 0.42, 0.65], 0.08); if (b.fine) w([s * 0.08, 1.05], [s * 0.5, 1.05], 0.05) } if (b.fine) b.blob(0, 1.05, 0.2, 0.15, 0.15, 0.1, 0xe9b040, 4)
  }, ry, s, rx)
}
function shields(b) { // 22 x 16: five shields as tall as doors on the front of the house, others drying in the yard
  plot(b, 21.6, 15.6, 1.6)
  house(b, 0, -3.2, 18.4, 8, 5.6, { open: { f: [door(0, 2, 0.12, 2.5), win(-6.6, 1.1, 1.2, 1.1, P.navy), win(6.6, 1.1, 1.2, 1.1, P.navy), win(-3.6, 1.1, 1.2, 1.1, P.navy), win(3.6, 1.1, 1.2, 1.1, P.navy)], l: [win(0, 2)], r: [win(0, 2)], b: [win(-5, 2), win(5, 2)] }, socle: WINE })
  b.box(0, 2.85, 0.86, 18.4, 0.16, 0.24, P.wood, 'fblrtd')
  for (const i of range(5)) shield(b, -7.4 + i * 3.7, 3, 0.95, 1.2, [C.red, 0x2c5566, C.red, 0x2c5566, C.red][i], { rx: 0.05 })
  for (const s of both) { b.box(s * 6.4, 1.1, 4.6, 6, 0.12, 0.12, P.wood, 'fblrtd'); for (const t of both) post(b, s * 6.4 + t * 2.9, 4.6, 0, 1.2, 0.16); for (const i of range(4)) shield(b, s * 6.4 - 2.2 + i * 1.48, 0.1, 4.95, 0.86, [C.red, P.linen, 0x2c5566, C.red][(i + (s > 0 ? 2 : 0)) % 4], { rx: -0.16, plain: i === 1 }) }
  man(b, 2, 3.4, 0.2, { c: 0xc8b08a, hands: [[-0.2, 1.2, 0.5], [0.4, 1.6, 0.6]] }); if (b.level) for (const i of range(4)) b.at(-1.7 + i * 0.5, 0.06, 5.8 + 0.2 * (i % 2), () => b.lathe([[0.16, 0], [0.2, 0.26], [0, 0.24]], b.fine ? 7 : 4, [CLAY, [C.red, C.gold, 0x2c5566, WHITE][i]]))
  low(b, -10.4, -7.4, -10.4, 7.4, 0.8); low(b, 10.4, 7.4, 10.4, -7.4, 0.8); lamp(b, 0, 2.7, 1.8, 3.6)
}
function screwPress(b, x, z) { // the "Greek" press: a great wooden screw, a cross-beam and a box of stones
  if (!b.level) { b.box(x, 0, z, 2, 2, 2, WICKER, 'fblrt'); b.box(x, 4.2, z, 4.8, 0.8, 0.9, P.oak, 'fblrt'); return b.box(x, 2, z, 0.6, 4.9, 0.6, PINE, 'fblr') }
  b.at(x, 0.06, z, () => {
    for (const s of both) post(b, s * 1.8, 0, 0, 5, 0.5, P.oak); b.box(0, 4.2, 0, 4.8, 0.75, 0.9, P.oak, 'fblrtd'); b.box(0, 0, 0, 4.8, 0.45, 2.6, TUFA, 'fblrt')
    b.lathe([[1.35, 0.45, 0.8], [1.35, 0.8], [1.2, 0.8], [0, 0.75]], b.fine ? 12 : 7, TRAV); for (const i of range(b.fine ? 4 : 1)) { const k = b.fine ? 4 : 1; b.at(0, 0.8 + (i * 1.2) / k, 0, () => b.lathe([[0.9, 0.02, 0.7], [0.95, 0.6 / k], [0.9, 1.15 / k]], b.fine ? 9 : 6, i % 2 ? WICKER : 0x8c6a34)) }
    b.box(0, 2, 0, 3, 0.35, 1.4, P.wood, 'fblrtd')
    b.lathe([[0.34, 2.35], [0.34, 6.9], [0, 6.95]], b.fine ? 8 : 5, PINE); if (b.level) { const m = b.fine ? 26 : 9, turn = b.fine ? 7 : 3, q = (i, r) => { const a = (i / m) * turn * tau; return [Math.sin(a) * r, 2.7 + (i / m) * 4, Math.cos(a) * r] }; b.both(() => { for (const i of range(m)) b.quad(q(i, 0.32), q(i + 1, 0.32), q(i + 1, 0.52), q(i, 0.52), P.wood) }) }
    for (const i of range(b.level ? 2 : 1)) b.limb([Math.cos(i * 1.57 + 0.4) * -1.9, 3.1, Math.sin(i * 1.57 + 0.4) * -1.9], [Math.cos(i * 1.57 + 0.4) * 1.9, 3.1, Math.sin(i * 1.57 + 0.4) * 1.9], 0.08, 0.08, PINE, 4)
  })
}
function screws(b) { // 28 x 20: two screw presses in the open and a press house behind them
  plot(b, 27.6, 19.6, 1.6, 0xc3a56c)
  yard(b, 27.6, 19.6, 1, [0, 4], { kind: 'stone' })
  house(b, 0, -5.6, 23, 7, 4, { open: { f: [door(0, 2.4, 0.12, 2.8), win(-8, 1.8, 1.1, 1.1, 0x7f8c3a), win(-4, 1.8, 1.1, 1.1, 0x7f8c3a), win(4, 1.8, 1.1, 1.1, 0x7f8c3a), win(8, 1.8, 1.1, 1.1, 0x7f8c3a)], b: [win(-6, 2), win(6, 2)], l: [win(0, 2)], r: [win(0, 2)] }, socle: 0x5b6a34 })
  for (const x of [-6.6, 6.6]) screwPress(b, x, 1.6)
  man(b, -4.4, 2.8, -2.2, { hands: [[-0.2, 1.7, 0.8], [0.3, 1.7, 0.8]] }); man(b, 8.9, 0.6, 2, { c: 0x6f7f4a, hands: [[-0.2, 1.7, 0.8], [0.3, 1.7, 0.8]] })
  mill(b, 0, 3.4, 1.05, 0.5)
  for (const [i, x] of [-11.6, -9.8, -8].entries()) basket(b, x, 6.6, 1.7, OLIVE[i]); jars(b, 9, 6.8, 6, 2, 0.95, 1.1, 0, P.clayPale); lamp(b, 0, 3, -1.6, 3.8)
}
function benches(b) { // 28 x 14: a wooden stand with a striped awning
  plot(b, 27.6, 13.6)
  const n = b.fine ? 6 : 6, W = 25.6
  for (const i of range(n)) { const z = 4.4 - i * 1.45, h = 0.75 + i * 0.68; b.box(0, h, z, W, 0.18, 1.5, b.fine ? b.jit(PINE, 0.05) : PINE, 'fblrtd'); b.box(0, h - 0.62, z + 0.7, W, 0.64, 0.1, dim(PINE, 0.8), 'fb'); if (b.level) for (const s of both) b.box(s * 7, h + 0.18, z - 0.3, 11.2, 0.36, 0.5, P.wood, 'fblrt') }
  for (const i of range(7)) { const x = -12.6 + i * 4.2; post(b, x, -4.5, 0, 9.2, 0.28); post(b, x, 0.9, b.level ? 0 : 3, 8.2, 0.2); if (b.level) { beam(b, [x, 0.1, 4.8], [x, 4.6, -4.5], 0.1); if (i < 6) beam(b, [x, 0.3, -4.6], [x + 4.2, 4, -4.6], 0.09) } }
  b.sway(0.06, () => b.both(() => { const m = b.fine ? 18 : b.level ? 12 : 6; for (const i of range(m)) { const a = -13.2 + (26.4 * i) / m, c = a + 26.4 / m, q = () => { b.quad([a, 8, 2.4], [c, 8, 2.4], [c, 9.3, -5], [a, 9.3, -5], i % 2 ? P.linen : 0xffffff); if (b.level) b.quad([a, 7.4, 2.45], [c, 7.4, 2.45], [c, 8, 2.4], [a, 8, 2.4], i % 2 ? P.linen : 0xffffff) }; i % 2 ? q() : b.flag(3, q) } }))
  for (const s of both) { b.limb([s * 13.2, 0, 5.8], [s * 13.2, 7, 5.8], 0.1, 0.07, P.wood, 4); cloth(b, [s * 13.2, 6.9, 5.8], [s * 13.2 - s * 1.7, 6.9, 5.8], 2.2, C.red, C.gold, 0.2) }
  const tint = [0xb5623a, 0x3f6f7a, 0x6f7f4a, 0xc8b08a, 0x9c4a34]; for (const [i, [x, r]] of [[-9.6, 1], [-4.4, 3], [-8.2, 4], [3.6, 2], [9.4, 1], [6.2, 4]].entries()) man(b, x, 4.4 - r * 1.45 - 0.2, 0, { y: 0.93 + r * 0.68, sit: true, c: tint[i % 5], hands: [[-0.25, 1, 0.5], [0.25, 1, 0.5]] })
  lamp(b, 0, 7, 1, 3, 0)
}
function posts(b) { // 12 x 6: the three gilded turning posts on their long stone base
  b.at(0, 0, 0, () => { b.box(0, -0.5, 0, 8.6, 1.4, 4.2, TUFA, 'fb'); for (const s of both) b.at(s * 4.3, -0.5, 0, () => b.lathe([[2.1, 0, 0.8], [2.1, 1.4]], b.fine ? 7 : 4, TUFA, s > 0 ? 0 : pi, s > 0 ? pi : tau)); b.box(0, 0.9, 0, 8.6, 0.3, 4.5, TRAV, 'fbt'); for (const s of both) b.at(s * 4.3, 0.9, 0, () => b.lathe([[2.25, 0], [2.25, 0.3], [0, 0.3]], b.fine ? 7 : 4, TRAV, s > 0 ? 0 : pi, s > 0 ? pi : tau)) })
  for (const x of [-3.2, 0, 3.2]) b.at(x, 1.2, 0, () => { const n = b.fine ? 12 : 6; b.lathe(b.fine ? [[1.25, 0, 0.8], [1.3, 0.25], [1.1, 0.4], [1.02, 0.5], [0.9, 1.9], [0.98, 1.95], [0.96, 2.2], [0.82, 2.25], [0.55, 3.8], [0.62, 3.85], [0.5, 4.1], [0.24, 4.7]] : [[1.25, 0, 0.8], [1.02, 0.5], [0.86, 2.2], [0.24, 4.7]], n, b.fine ? [C.gold, C.gold, C.gold, WINE, C.gold, C.gold, C.gold, WINE, C.gold, C.gold, WINE] : [C.gold, WINE, WINE]); b.at(0, 4.65, 0, () => b.lathe([[0.2, 0], [0.42, 0.35], [0.36, 0.75], [0, 1.05]], b.fine ? 9 : 5, C.gold)) })
  if (b.fine) for (const i of range(6)) for (const s of both) b.at(-3.6 + i * 1.45, 0.15, s * 2.12, () => b.box(0, 0, 0, 0.9, 0.5, 0.05, WINE, s > 0 ? 'f' : 'b'))
}
function standard(b, x, z, h, kind = 0) { // kind 0: a red banner; 1: the eagle
  b.limb([x, 0, z], [x, h, z], 0.08, 0.06, P.wood, b.fine ? 5 : 3)
  if (kind) b.at(x, h, z, () => { b.box(0, -0.2, 0, 0.8, 0.2, 0.3, C.gold, 'fblrtd'); b.blob(0, 0.45, 0, 0.26, 0.5, 0.28, C.gold, b.fine ? 7 : 4); for (const s of both) b.both(() => { b.quad([s * 0.15, 0.4, 0], [s * 0.5, 0.75, 0], [s * 0.62, 1.7, 0], [s * 0.12, 0.85, 0], C.gold); b.tri([s * 0.5, 0.75, 0], [s * 1.1, 1.5, 0], [s * 0.62, 1.7, 0], C.gold) }); b.blob(0, 1.05, 0.12, 0.16, 0.18, 0.24, C.gold, b.fine ? 6 : 4) })
  else { b.box(x, h - 0.35, z + 0.08, 1.7, 0.1, 0.1, C.gold, 'fblrtd'); cloth(b, [x - 0.75, h - 0.35, z + 0.12], [x + 0.75, h - 0.35, z + 0.12], 1.7, C.red, C.gold, 0.05); b.at(x, h, z, () => b.lathe([[0.05, 0], [0.16, 0.2], [0, 0.6]], 4, C.gold)) }
  if (b.fine) for (const i of range(3)) b.at(x, h * 0.45 - i * 0.42 + 0.2, z + 0.08, () => b.lathe([[0.2, 0], [0.24, 0.06], [0, 0.1]], 6, i % 2 ? C.gold : 0xc8ccd0), 0, 1, pi / 2)
}
function tent(b, x, z, w, d, h, ry = 0) { const c = 0xb58a5c; b.at(x, 0.06, z, () => { const e = 1.1, n = b.fine ? 4 : 1; b.both(() => { for (const s of both) for (const i of range(n)) { const a = -d / 2 + (d * i) / n, q = a + d / n, f = b.fine ? b.jit(i % 2 ? c : dim(c, 0.9), 0.04) : c; b.quad([s * w * 0.56, e, a], [s * w * 0.56, e, q], [0, h, q], [0, h, a], f, 0.9, 0.9, 1.05, 1.05); b.quad([s * w / 2, 0, a], [s * w / 2, 0, q], [s * w / 2, e, q], [s * w / 2, e, a], dim(c, 0.82)) } b.quad([-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, e, -d / 2], [-w / 2, e, -d / 2], dim(c, 0.85)); b.tri([-w / 2, e, -d / 2], [w / 2, e, -d / 2], [0, h, -d / 2], dim(c, 0.92)); for (const s of both) { b.quad([s * w / 2, 0, d / 2], [s * w * 0.2, 0, d / 2 + 0.2], [s * w * 0.12, h * 0.62, d / 2], [s * w / 2, e, d / 2], dim(c, 0.95)); b.tri([s * w / 2, e, d / 2], [s * w * 0.12, h * 0.62, d / 2], [0, h, d / 2], c) } b.quad([-w * 0.42, 0.02, d / 2 - 1.4], [w * 0.42, 0.02, d / 2 - 1.4], [w * 0.2, h * 0.75, d / 2 - 1.4], [-w * 0.2, h * 0.75, d / 2 - 1.4], 0x4a3020) }); if (b.fine) for (const s of both) for (const v of both) b.limb([s * w * 0.56, e, v * d * 0.45], [s * (w * 0.56 + 0.9), 0, v * d * 0.5], 0.025, 0.025, P.rope, 3, false) }, ry) }
function muster(b) { // 28 x 20: the general's platform with the eagle, leather tents, stacked shields
  plot(b, 27.6, 19.6, 1.6, 0xcbb07a)
  b.box(0, 0, -1.6, 9.6, 1.5, 6.4, PINE, 'fblrt'); if (b.level) for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) b.box(x, 0, 1.66, 0.24, 1.5, 0.12, P.wood, 'f'); steps(b, 0, 1.6, 3, 1.5, 6, 0.34, PINE); b.box(0, 1.5, -1.6, 9.8, 0.12, 6.6, P.wood, 'fblrt')
  b.box(0, 1.62, -1.2, 1.5, 0.55, 1.2, TRAV, 'fblrt'); if (b.level) { b.box(0, 2.15, -1.2, 1.7, 0.12, 1.3, WINE, 'fblrt'); for (const s of both) b.both(() => b.quad([s * 0.7, 2.27, -1.7], [s * 0.62, 2.27, -1.7], [-s * 0.6, 2.9, -1.7], [-s * 0.68, 2.9, -1.7], C.gold)) }
  for (const [x, k, h] of [[-3.9, 0, 6.2], [-2, 0, 6.6], [0, 1, 7.4], [2, 0, 6.6], [3.9, 0, 6.2]]) b.at(0, 1.6, 0, () => standard(b, x, -4.2, h - 1.6, k))
  man(b, 0, 0.2, 0, { y: 1.62, c: C.red, hands: [[-0.3, 1.2, 0.4], [0.7, 1.9, 0.5]] })
  for (const s of both) { tent(b, s * 9.4, -5, 6, 7.6, 3.6); for (const i of range(3)) { const x = s * 9.2 + (i - 1) * 2.4; if (b.level) for (const j of range(b.fine ? 4 : 2)) b.limb([x + Math.cos(j * 1.57) * 0.55, 0.05, 4.6 + Math.sin(j * 1.57) * 0.55], [x - Math.cos(j * 1.57) * 0.12, 2.7, 4.6 - Math.sin(j * 1.57) * 0.12], 0.045, 0.03, PINE, 3, false); shield(b, x, 0.08, 5.3, 0.85, C.red, { rx: -0.22 }) } man(b, s * 5.4, 4.8, 0, { c: 0x9c2a22 }) }
  if (b.level) for (const s of both) { b.at(s * 5.8, 0.06, 7.6, () => { b.lathe([[0.7, 0], [0.4, 0.5]], 7, IRON); glow(b, 0, 0.45, 0, 0.5, 0.7) }) } lamp(b, 5.8, 1.2, 7.6, 4); lamp(b, -5.8, 1.2, 7.6, 4)
}
function targets(b) { // 22 x 6: straw men behind round shields, a bank of earth to stop what misses
  b.both(() => { const n = b.fine ? 10 : b.level ? 5 : 2, Q = (i, y, z) => [-10.7 + (21.4 * i) / n, y + (y ? 0.35 * fleck(i, y) : 0), z]; for (const i of range(n)) { b.quad(Q(i, -0.4, -0.6), Q(i + 1, -0.4, -0.6), Q(i + 1, 1.9, -1.7), Q(i, 1.9, -1.7), 0xa98a58); b.quad(Q(i, 1.9, -1.7), Q(i + 1, 1.9, -1.7), Q(i + 1, 1.9, -2.1), Q(i, 1.9, -2.1), 0x94aa62); b.quad(Q(i + 1, -0.4, -2.8), Q(i, -0.4, -2.8), Q(i, 1.9, -2.1), Q(i + 1, 1.9, -2.1), 0x94a05c) } for (const s of [0, n]) b.quad(Q(s, -0.4, -0.6), Q(s, -0.4, -2.8), Q(s, 1.9, -2.1), Q(s, 1.9, -1.7), 0xa98a58) })
  for (const i of range(5)) { const x = -8.4 + i * 4.2; post(b, x, 0.6, 0, 3.1, 0.24, P.wood)
    if (i % 2) { b.at(x, 2.05, 0.8, () => b.lathe([[1.25, 0, 0.8], [1.25, 0.34], [0.86, 0.36], [0.5, 0.38], [0, 0.4]], b.fine ? 14 : 7, [STRAW2, STRAW, C.red, WHITE]), 0, 1, pi / 2); if (b.level) for (const j of range(b.fine ? 3 : 1)) b.limb([x + 0.3 * j - 0.2, 2.2 - 0.3 * j, 1.1], [x + 0.6 * j - 0.4, 2.7 - 0.2 * j, 2.8], 0.035, 0.03, PINE, 3) }
    else { b.at(x, 0.7, 0.6, () => { b.lathe([[0.2, 0], [0.62, 0.3], [0.5, 0.9], [0.62, 1.4], [0.2, 1.62]], b.fine ? 8 : 5, [STRAW2, STRAW]); b.lathe([[0.2, 1.62], [0.36, 1.9], [0.3, 2.2], [0, 2.4]], b.fine ? 7 : 4, STRAW); b.limb([-1.05, 1.3, 0], [1.05, 1.3, 0], 0.17, 0.17, STRAW2, b.fine ? 5 : 3); if (b.fine) for (const y of [0.35, 1.45]) b.lathe([[0.62, y - 0.05], [0.66, y], [0.62, y + 0.05]], 8, P.rope) }); shield(b, x - 0.55, 0.75, 1.15, 0.8, i === 2 ? 0x2c5566 : C.red, {}); if (b.fine) b.limb([x + 0.3, 1.5, 0.9], [x + 0.8, 2.3, 2.7], 0.035, 0.03, PINE, 3) } }
}

// ================================================================ the Emporium: one length of it is 28.46 m of haulway (z) with three
// vaulted bays on each side; the river side (-x) stands a metre lower. The way down the middle, x -5.2 to 5.2, stays clear.
const LEN = 28.46, CUT = [-LEN / 2, -4.7, 5.4, LEN / 2]
// One bay's vault, running across from the haulway to the outer wall. s: side; z0, z1; y: where the arch springs.
function vault(b, s, z0, z1, y, x0 = 7.1, x1 = 17.5) {
  const n = b.fine ? 8 : b.level ? 5 : 3, r = (z1 - z0) / 2, m = (z0 + z1) / 2, H = r * 0.72, q = (i, k, x) => { const a = pi - (i * pi) / n; return [s * x, y + Math.sin(a) * (H + k), m + Math.cos(a) * (r - 0.35 + k)] }
  const wind = (p, q, r, t, c) => (s > 0 ? b.quad(p, q, r, t, c) : b.quad(t, r, q, p, c))
  for (const i of range(n)) {
    const c = b.fine ? b.jit(0xdcae84, 0.05) : 0xdcae84
    b.flag(2, () => wind(q(i, 0.55, x0), q(i + 1, 0.55, x0), q(i + 1, 0.55, x1), q(i, 0.55, x1), c)) // the round back, plastered and pinkish
    if (!b.level) { wind(q(i, 0, x0), q(i, 0.55, x0), q(i + 1, 0.55, x0), q(i + 1, 0, x0), LIME); continue }
    wind(q(i, 0, x1), q(i + 1, 0, x1), q(i + 1, 0, x0 + 0.05), q(i, 0, x0 + 0.05), dim(LIME, 0.86)) // inside
    wind(q(i, 0, x0), q(i, 0.62, x0), q(i + 1, 0.62, x0), q(i + 1, 0, x0), i % 2 && b.fine ? 0xd8a877 : TUFA)
    if (b.fine) wind(q(i, 0.62, x0), q(i, 0.62, x0 + 0.6), q(i + 1, 0.62, x0 + 0.6), q(i + 1, 0.62, x0), TRAV)
  }
  const e = (i) => q(i, 0.5, x1), o = [s * x1, y, m]
  for (const i of range(n)) s > 0 ? b.tri(o, e(i), e(i + 1), P.stucco) : b.tri(o, e(i + 1), e(i), P.stucco)
}
function bays(b) {
  const W = 5.2
  flat(b, 0, 0, 2 * W, LEN, 0.07, 0xc9a681); for (const s of both) flat(b, s * (W + 6.4), 0, 12.8, LEN, 0.07, 0xb98d66)
  if (b.level) for (const s of both) flat(b, s * 1.3, 0, 0.35, LEN, 0.085, 0x9a7657) // the carts' ruts
  for (const s of both) {
    const y = s > 0 ? 5.6 : 4.6, top = y + 0.4
    b.box(s * 17.35, 0, 0, 1.05, top, LEN, b.level ? P.stucco : TUFA, s > 0 ? 'rlt' : 'lrt')
    b.box(s * 17.35, 0, 0, 1.2, 1.1, LEN, 0x9c5b41, s > 0 ? 'r' : 'l')
    b.box(s * 11.4, 0, -LEN / 2, 11.6, top, 1, P.stucco, 'fb')
    for (const i of range(3)) {
      vault(b, s, CUT[i], CUT[i + 1], y)
      const m = (CUT[i] + CUT[i + 1]) / 2
      b.at(s * 17.88, 0, m, () => { // a barred opening high in the outer wall, and a painted panel under it
        b.quad([-1.5, y - 1.5, 0.02], [1.5, y - 1.5, 0.02], [1.5, y - 0.1, 0.02], [-1.5, y - 0.1, 0.02], 0x35201a)
        if (b.level) { b.box(0, y - 1.7, 0.05, 3.4, 0.2, 0.16, TRAV, 'ft'); b.box(0, y - 0.1, 0.05, 3.4, 0.26, 0.16, BRICK, 'fd') } if (b.fine) for (const u of range(5)) b.box(-1.2 + u * 0.6, y - 1.5, 0.08, 0.09, 1.4, 0.07, IRON, 'f')
      }, (s * pi) / 2)
      if (b.fine) for (const v of [-1, 1]) b.box(s * 18, 0, m + v * (CUT[i + 1] - CUT[i]) * 0.44, 0.5, y - 0.4, 0.9, TUFA, s > 0 ? 'rfbt' : 'lfbt')
    }
    // Pillars where the vaults meet: along the haulway, and one deeper in.
    const pillar = (x, z, w) => { b.box(s * x, 0, z, w, y, 1.25, b.fine ? b.jit(TUFA, 0.04) : TUFA, b.level ? 'fblr' : 'fblr'); if (b.level) { b.box(s * x, 0, z, w + 0.24, 1, 1.5, 0x9c5b41, 'fblrt'); b.box(s * x, y - 0.4, z, w + 0.3, 0.4, 1.5, TRAV, 'fblrd') } }
    pillar(7.7, CUT[1], 1.3); pillar(7.7, CUT[2], 1.3); pillar(6.3, -LEN / 2, 1.5)
    // The number of the bay, painted on the end of its wall, in the store's own colour.
    b.flag(3, () => { for (const z of [CUT[1], CUT[2]]) b.box(s * 7.0, 1.6, z, 0.06, 1.7, 0.9, 0xffffff, s > 0 ? 'l' : 'r') })
    if (b.level) { // the hoist at the third bay
      post(b, s * 11.6, 7.3, 0, 5, 0.4); b.limb([s * 11.6, 4.8, 7.3], [s * 7.6, 5.0, 7.3], 0.16, 0.12, P.wood, 4); b.limb([s * 11.6, 3, 7.3], [s * 9.2, 4.8, 7.3], 0.1, 0.1, P.wood, 3, false)
      b.limb([s * 7.8, 5, 7.3], [s * 7.8, 1.6, 7.3], 0.05, 0.05, P.rope, 3, false); b.limb([s * 11.6, 1.6, 6.5], [s * 11.6, 1.6, 8.1], 0.34, 0.34, PINE, b.fine ? 7 : 4); sack(b, s * 7.8, 1.0, 7.3, 0.4, 1.3); b.box(s * 8, 0.07, 7.2, 3.4, 0.22, 4.2, PINE, 'fblrt')
      if (b.fine) for (const i of range(6)) sack(b, s * (6.8 + (i % 2) * 1.9), 0.28 + 0.42 * (i >> 2), 5.9 + (i % 3) * 1.1, 1.5, 1.2)
    }
  }
  lamp(b, 5.6, 3.8, -LEN / 2, 4); lamp(b, -5.6, 3.8, -LEN / 2, 4)
}
// What a length of it stores, both sides alike: on the ground from x 7.4 to 15.2 and z -10.7 to 2.
const store = (fn) => (b) => { if (!b.level) return flat(b, 0, 0, 0.02, 0.02, -0.2, TUFA); for (const s of both) b.at(s * 11.3, 0.07, -4.3, () => fn(b, s)) }
const crates = store((b) => { for (const i of range(3)) for (const j of range(b.fine ? 4 : 2)) for (const l of range(j === 1 && i !== 1 ? 2 : i === 2 && j === 2 ? 3 : 1)) { const x = -2.6 + i * 2.6, z = b.fine ? -5 + j * 3.3 : -3.4 + j * 6.6, k = b.fine ? 2.1 : 2.6; b.box(x + 0.15 * fleck(i, j), l * 2.1, z, k, 2.05, b.fine ? 2.2 : 4.4, b.fine ? b.jit(0xb96d37, 0.08) : 0xb96d37, 'fblrt'); if (b.fine) for (const t of both) { b.box(x + 0.15 * fleck(i, j) + t * 0.7, l * 2.1 - 0.02, z, 0.2, 2.1, 2.3, P.wood, 'fb'); b.box(x + 0.15 * fleck(i, j), l * 2.1 + 0.9 + t * 0.6, z, 2.2, 0.18, 2.28, P.wood, 'lr') } } })
const jarstore = store((b) => { for (const x of [-2.47, 0, 2.47]) for (const z of [-3.83, -0.2, 3.43]) { b.box(x, 0, z, 2, 0.16, 2, PINE, 'fblrt'); jars(b, x, z, 2, 2, 0.95, 1.75, 1, x === 0 ? P.clayPale : CLAY) } })
// Loose grain, spread knee-deep to dry behind low boards: one walks through it, as through the old heaps.
const grainstore = store((b) => { const n = b.fine ? 7 : 3, m = b.fine ? 9 : 4, H = (i, j) => (i % n && j % m ? 0.24 + 0.2 * fleck(i, j) : 0.12), q = (i, j) => [-3.9 + (7.8 * i) / n, H(i, j), -5.9 + (11.8 * j) / m]; for (const i of range(n)) for (const j of range(m)) b.quad(q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j), b.fine ? b.jit((i + j) % 3 ? STRAW : STRAW2, 0.06) : STRAW); for (const t of both) { b.box(t * 4, 0, 0, 0.14, 0.3, 12, PINE, 'lrt'); b.box(0, 0, t * 6, 8, 0.3, 0.14, PINE, 'fbt') } })
const marble = store((b) => { for (const [i, [x, z, w, h, d, c]] of [[-2, -4.4, 3, 1.5, 2.2, 0xf6ecd8], [1.8, -4, 2.2, 2.2, 2.6, 0xe9b84c], [-2.2, 0, 2.4, 1.3, 3, 0x8a9a6a], [1.6, 0.4, 3.6, 1.2, 2.4, 0xf6ecd8], [-1.6, 4.4, 3.4, 1.8, 2.2, 0xc9828a], [2.2, 4.2, 2.2, 1.2, 2.6, 0xf6ecd8], [1.6, 0.2, 2, 2.2, 1.6, 0xe6d3c4]].entries()) b.box(x, 0, z, w, h, d, b.fine ? b.jit(c, 0.04) : c, 'fblrt', 0.12 * (i % 3) - 0.1); for (const i of range(2)) b.limb([-0.4, 0.5, -1.7 + i * 4.3], [3.6, 0.5, -1.8 + i * 4.3], 0.5, 0.46, 0xe6d3c4, b.fine ? 9 : 5) })
// The ends: a tall gateway over the haulway and the walls that close the last bays. at the +z side of the last length.
function gateway(b) {
  for (const s of both) {
    const y = s > 0 ? 6 : 5
    b.box(s * 11.6, 0, 0, 12.4, y + 2.9, 1, b.level ? P.stucco : TUFA, 'fbt'); b.box(s * 17.7, 0, 0, 0.4, y + 2.9, 1, P.stucco, s > 0 ? 'r' : 'l'); b.box(s * 11.6, y + 2.9, 0, 12.9, 0.3, 1.5, 0xc9653a, 'fbdt'); b.box(s * 11.6, 0, 0.03, 12.4, 1.1, 1.08, 0x9c5b41, 'fb')
    b.box(s * 6.4, 0, 0, 2.3, 9.4, 2, b.fine ? b.jit(TUFA, 0.03) : TUFA, 'fblr'); if (b.level) { b.box(s * 6.4, 0, 0, 2.6, 1.1, 2.3, 0x9c5b41, 'fblrt'); b.box(s * 6.4, 5.2, 0, 2.6, 0.4, 2.3, TRAV, 'fblrdt') }
    b.flag(3, () => b.box(s * 11.6, 2.2, 0.56, 5.4, 3, 0.05, 0xffffff, 'f'))
    // One large jar painted on each side: what is kept here.
    if (b.level) b.at(s * 11.6, 2.35, 0.6, () => { const p = [[0.12, 0], [0.62, 1.1], [0.7, 1.6], [0.24, 2.05], [0.3, 2.6]]; for (const i of range(4)) b.quad([-p[i][0], p[i][1], 0.02], [p[i][0], p[i][1], 0.02], [p[i + 1][0], p[i + 1][1], 0.02], [-p[i + 1][0], p[i + 1][1], 0.02], P.clayPale) })
  }
  const n = b.fine ? 12 : b.level ? 8 : 4, G = 5.25, sp = 5.3, q = (i, r, z) => { const a = pi - (i * pi) / n; return [Math.cos(a) * r, sp + Math.sin(a) * r * 0.62, z] }
  for (const i of range(n)) { for (const s of both) { const z = s, f = (a, c, d, e, k) => (s > 0 ? b.quad(a, c, d, e, k) : b.quad(e, d, c, a, k)); const t = 9.4, A = q(i, G, z), B = q(i + 1, G, z); f(A, B, [B[0], t, z], [A[0], t, z], TUFA); if (b.level) f(q(i, G, z * 1.04), q(i + 1, G, z * 1.04), q(i + 1, G + 0.7, z * 1.04), q(i, G + 0.7, z * 1.04), i % 2 ? TRAV : 0xd8a877) } b.quad(q(i, G, -1), q(i + 1, G, -1), q(i + 1, G, 1), q(i, G, 1), dim(TUFA, 0.9)) }
  b.box(0, 9.4, 0, 15.6, 0.5, 2.6, TRAV, 'fblrtd'); pitched(b, 0, 0, 15, 2, 9.9, { rise: 0.6, out: 0.45, color: TUFA, tag: 0 }); lamp(b, 4.9, 4.4, 1.4, 4.5); lamp(b, -4.9, 4.4, 1.4, 4.5)
}

// ================================================================ the camp: a low wall with a walk on top and rooms inside it, squat towers, long barracks
const CAMP = 0xc9693f, WALK = 4.7
// 19 m of wall along x, its outer face to +z.
function rampart(b) {
  const L = 19, D = 4.8
  b.box(0, 0, 0, L, WALK, D, b.level ? dim(CAMP, 1) : CAMP, b.fine ? 't' : 'fbt'); if (b.fine) for (const i of range(5)) { b.box(-7.6 + i * 3.8, 0, D / 2 - 0.2, 3.8, WALK, 0.4, b.jit(CAMP, 0.05), 'f'); b.box(-7.6 + i * 3.8, 0, 0.2 - D / 2, 3.8, WALK, 0.4, b.jit(P.stucco, 0.04), 'b') }
  b.box(0, 0, D / 2, L, 1, 0.24, TUFA2, 'ft'); b.box(0, WALK - 0.1, D / 2, L, 0.28, 0.34, TRAV, 'ftd')
  b.box(0, WALK, D / 2 - 0.3, L, 0.75, 0.6, CAMP, 'fbt')
  for (const i of range(b.fine ? 9 : b.level ? 9 : 4)) { const n = b.fine || b.level ? 9 : 4, x = -L / 2 + (L * (i + 0.5)) / n; b.box(x, WALK + 0.75, D / 2 - 0.3, (L / n) * 0.55, 0.85, 0.6, CAMP, b.level ? 'fblrt' : 'fb') }
  if (!b.level) return
  b.box(0, WALK, -D / 2 + 0.15, L, 0.12, 0.3, TRAV, 'fbt')
  for (const i of range(5)) b.at(-7.6 + i * 3.8, 0, -D / 2 - 0.02, () => { // the rooms in its back: an arched door each
    const n = b.fine ? 6 : 3, w = 0.95, a = (k) => [Math.cos((k * pi) / n) * w, 2.1 + Math.sin((k * pi) / n) * w * 0.8, 0.02]
    b.quad([-w, 0, 0.02], [w, 0, 0.02], [w, 2.1, 0.02], [-w, 2.1, 0.02], i % 2 ? P.oak : 0x3f2a20); for (const k of range(n)) b.tri([0, 2.1, 0.02], a(k), a(k + 1), 0x3f2a20)
    if (b.fine) for (const k of range(6)) { const t = ((k + 0.5) * pi) / 6; b.at(Math.cos(t) * (w + 0.18), 2.1 + Math.sin(t) * (w * 0.8 + 0.18), 0, () => b.box(0, -0.14, 0, 0.36, 0.28, 0.12, BRICK, 'f'), 0, 1, 0, t - pi / 2) }
  }, pi)
  if (b.fine) for (const i of range(4)) shield(b, -5.7 + i * 3.8, 2.1, -D / 2 - 0.12, 0.62, i % 2 ? 0x2c5566 : C.red, { ry: pi, plain: true })
}
function tower(b) { // 14.6 x 14, hardly taller than the wall
  const W = 14.4, H = 7.6
  b.box(0, 0, 0, W, H, 14, CAMP, 'fblr'); b.box(0, 0, 0, W + 0.5, 1.1, 14.5, TUFA2, 'fblrt'); b.box(0, H - 0.1, 0, W + 0.6, 0.35, 14.6, TRAV, 'fblrtd')
  for (const k of range(4)) b.at(0, 0, 0, () => {
    const n = b.level ? 5 : 3; for (const i of range(n)) b.box(-W / 2 + 0.35 + ((W - 0.7) * i) / (n - 1), H + 0.25, 6.9, 1.5, 1.35, 0.7, CAMP, b.level ? 'fblrt' : 'fb')
    if (!b.level) return
    b.box(0, H + 0.25, 6.9, W, 0.5, 0.6, CAMP, 'fbt'); for (const u of [-3.6, 0, 3.6]) { b.quad([u - 0.45, 4.4, 7.26], [u + 0.45, 4.4, 7.26], [u + 0.45, 6, 7.26], [u - 0.45, 6, 7.26], 0x35201a); if (b.fine) { b.box(u, 6, 7.2, 1.4, 0.28, 0.2, TRAV, 'fd'); b.box(u, 4.2, 7.2, 1.3, 0.2, 0.24, TRAV, 'ft') } }
  }, (k * pi) / 2)
  standard(b, 0, 0, H + 5.6, 0)
}
// The gate between its two towers: x -7.3 to 7.3 is open.
function campgate(b) {
  const n = b.fine ? 12 : b.level ? 8 : 4, G = 7.3, sp = 2.6, T = 8.2, q = (i, r, z) => { const a = pi - (i * pi) / n; return [Math.cos(a) * r, sp + Math.sin(a) * r * 0.62, z] }
  for (const i of range(n)) {
    for (const s of both) { const z = s * 3.4, f = (a, c, d, e, k) => (s > 0 ? b.quad(a, c, d, e, k) : b.quad(e, d, c, a, k)), A = q(i, G, z), B = q(i + 1, G, z); f(A, B, [B[0], T, z], [A[0], T, z], CAMP); if (b.level) f(q(i, G - 0.05, z * 1.02), q(i + 1, G - 0.05, z * 1.02), q(i + 1, G + 0.8, z * 1.02), q(i, G + 0.8, z * 1.02), i % 2 ? TRAV : 0xe9c79a) }
    b.quad(q(i, G, -3.4), q(i + 1, G, -3.4), q(i + 1, G, 3.4), q(i, G, 3.4), dim(CAMP, 0.85))
  }
  b.box(0, T, 0, 15.2, 0.5, 7.6, TRAV, 'fblrtd'); for (const s of both) for (const i of range(b.level ? 7 : 3)) b.box(-6.6 + (i * 13.2) / (b.level ? 6 : 2), T + 0.5, s * 3.3, 1.3, 1.2, 0.6, CAMP, b.level ? 'fblrt' : 'fb')
  b.at(0, T + 0.5, 0, () => { b.box(0, 0, 0, 3.4, 1.1, 2, TRAV, 'fblrt'); standard(b, 0, 0, 4.4, 1); for (const s of both) standard(b, s * 2.6, 0, 4, 0) })
  if (b.level) for (const s of both) for (const t of [-5.6, 5.6]) shield(b, t, T - 2.3, s * 3.5, 0.95, C.red, { ry: s > 0 ? 0 : pi }); lamp(b, 6.6, 3.4, 4, 5); lamp(b, -6.6, 3.4, 4, 5)
}
// Half a barrack: 36.15 m along z; rooms open to a veranda on +x.
function barrack(b) {
  const L = 36.15, W = 18.6, H = 3.9, F = faces(0, 0, W, L)
  const rooms = range(8), u = (i) => -L / 2 + (L * (i + 0.5)) / 8
  simply(b, () => { for (const k of ['r', 'l']) face(b, F[k], 0, H, P.plaster, b.level ? rooms.flatMap((i) => (k === 'r' ? [door(u(i) - 0.6, 1.3, 0.12, 2.4), win(u(i) + 1.1, 1.6, 0.8, 0.8, C.red)] : [slit(u(i), 2.5, 1, 0.6)])) : [], { step: 9 }) })
  for (const k of ['f', 'b']) face(b, F[k], 0, H, P.plaster, [], { step: 9 }); b.box(0, 0, 0, W + 0.1, 1, L + 0.1, C.red, 'fblr')
  pitched(b, 0, 0, W, L, H, { along: 'z', rise: 0.3, out: 0.4, end: 0.2, size: { pitch: 2.6, row: 5.2 }, rafters: 4.5 })
  b.at(W / 2 + 1.6, 0, 0, () => { b.at(0, 0, 0, () => { sheet(b, (q, s, h) => { const z = 2 - 3.6 * s; return [(L / 2) * (2 * q - 1), 2.75 + 0.95 * s + h, z] }, L, 3.7, { pitch: 2.6, row: 4 }); if (b.level) for (const i of range(9)) post(b, -L / 2 + 0.2 + (i * (L - 0.4)) / 8, 1.5, 0, 2.85, 0.28); b.box(0, 2.62, 1.5, L, 0.24, 0.26, P.wood, 'fbd') }, pi / 2) })
  if (b.level) for (const i of rooms) if (i % 2) { shield(b, W / 2 + 0.25, 0.1, -u(i) - 2, 0.85, i % 4 === 1 ? C.red : 0x2c5566, { ry: pi / 2, rx: -0.14 }); if (b.fine) for (const t of range(3)) b.limb([W / 2 + 0.6, 0.06, -u(i) - 0.9 + t * 0.25], [W / 2 + 0.12, 2.6, -u(i) - 0.9 + t * 0.2], 0.04, 0.03, PINE, 3) }
}
function centurion(b) { // the officer's rooms at a barrack's end: a storey more, 9 m along z
  simply(b, () => walls(b, 0, 0, 19.2, 9, 0, 6.6, P.plaster, { r: [door(0, 1.6), win(-2.6, 1.6), win(2.6, 1.6), win(-2.4, 4.6, 1, 1.1, C.red), win(2.4, 4.6, 1, 1.1, C.red)], l: [win(0, 4.6, 1, 1.1, C.red)], f: [win(-5, 4.6, 1, 1.1, C.red), win(0, 4.6, 1, 1.1, C.red), win(5, 4.6, 1, 1.1, C.red)], b: [win(-5, 4.6), win(5, 4.6)] }, { socle: C.red })); pitched(b, 0, 0, 19.2, 9, 6.6, { size: { pitch: 2, row: 3 }, rafters: 3 }); standard(b, 11.4, 3.6, 5.4, 0)
}
// The shrine of the standards: a hall 40 x 34 open to the camp's square; its middle is z 0, its back z -17.
function shrine(b) {
  const H = 7.6, col = (x, z, h = H) => b.at(x, 0.06, z, () => { b.box(0, 0, 0, 2, 0.5, 2, TRAV, 'fblrt'); b.lathe([[0.78, 0.5], [0.66, h - 0.8], [1.05, h - 0.35], [1.05, h - 0.06]], b.fine ? 10 : b.level ? 6 : 4, [WHITE, TRAV, C.gold]) })
  flat(b, 0, 0, 39.6, 33.6, 0.1, 0xd9b98c); flat(b, 0, 0.5, 8, 33, 0.115, C.wine)
  b.box(0, 0, -16.7, 40, H, 1.1, C.red, 'fb'); for (const s of both) { b.box(s * 16.3, 0, -2.4, 0.9, H, 29, P.stucco, 'lrf'); b.box(s * 16.3, 0, -2.4, 1.06, 1.8, 29, C.wine, 'lrf'); for (const z of b.level ? [-15.6, -9.5, -2.1, 5.3, 12.4] : [-15.6, 0]) col(s * 18.9, z); col(s * 4.75, 16.9); col(s * 18.9, 16.9) }
  b.box(0, H, 0, 40.4, 0.9, 35, TRAV, 'fblrd'); pitched(b, 0, 0, 40.2, 35, H + 0.9, { along: 'z', rise: 0.3, out: 0.5, end: 0.6, color: C.wine, tag: 0, size: { pitch: 2.4, row: 5.4 }, rafters: 4.4 })
  // An eagle in the gable, and the real ones at the back with the cohorts' standards.
  b.at(0, H + 1.9, 17.62, () => { b.box(0, 0, 0, 2.2, 0.3, 0.3, C.gold, 'fblrt'); b.blob(0, 1.1, 0, 0.6, 1, 0.3, C.gold, b.fine ? 7 : 4); for (const s of both) b.both(() => { b.quad([s * 0.4, 0.9, 0.1], [s * 1.7, 1.4, 0.1], [s * 4.2, 2, 0.1], [s * 0.5, 2, 0.1], C.gold); b.tri([s * 1.7, 1.4, 0.1], [s * 2.9, 0.9, 0.1], [s * 4.2, 2, 0.1], C.gold) }) })
  if (!b.level) return
  b.box(0, 0, -14.4, 7, 1, 3.6, TRAV, 'fblrt'); b.at(0, 1, -14.6, () => { standard(b, 0, 0, 4.4, 1); for (const s of both) for (const i of [1, 2]) standard(b, s * i * 1.7, 0, 4.2 - i * 0.3, 0) })
  for (const s of both) { b.box(s * 6, 0, -1.2, 2.4, 1.3, 2.8, TRAV, 'fblr'); b.box(s * 6, 1.3, -1.2, 2.7, 0.24, 3.1, WHITE, 'fblrt'); b.at(s * 5.6, 0.06, 12, () => { b.lathe([[0.7, 0], [0.24, 0.5], [0.24, 1.2], [0.75, 1.6], [0.6, 1.62]], b.fine ? 8 : 5, BRONZE); glow(b, 0, 1.55, 0, 0.55, 1) }); lamp(b, s * 5.6, 2.2, 12, 5); for (const i of range(b.fine ? 5 : 0)) shield(b, s * 15.7, 2.4, -12 + i * 5.2, 1, i % 2 ? 0x2c5566 : C.red, { ry: (-s * pi) / 2 }) }
}
function trophy(b) { // captured arms on a post, on a stone base
  b.box(0, 0, 0, 3.8, 0.5, 3.8, TUFA2, 'fblrt'); b.box(0, 0.5, 0, 3, 1.7, 3, TRAV, 'fblrt'); post(b, 0, 0, 2.2, 6.4, 0.3); b.box(0, 5, 0, 3, 0.24, 0.24, P.wood, 'fblrtd')
  b.at(0, 3.4, 0, () => b.lathe([[0.55, 0], [0.75, 0.8], [0.8, 1.7], [0.3, 1.95]], b.fine ? 8 : 5, BRONZE)); b.at(0, 6.1, 0, () => b.lathe([[0.42, 0], [0.42, 0.4], [0, 1.1]], b.fine ? 7 : 4, C.gold)); for (const s of both) { shield(b, s * 1.35, 2.9, 0.2, 1.1, s > 0 ? 0x2c5566 : GREEN, {}); if (b.fine) b.limb([s * 0.3, 2.3, 0.3], [s * 1.7, 6.4, 0.2], 0.05, 0.04, PINE, 4) }
}
function mess(b) { // a long table with benches under a hide awning: 9.7 x 6.6
  b.box(0, 0.95, 0, 9, 0.16, 1.7, PINE, 'fblrtd'); for (const t of both) { post(b, t * 3.6, 0, 0, 0.95, 0.4); b.box(0, 0.5, t * 1.9, 9, 0.14, 0.6, P.wood, 'fblrtd') }
  for (const x of both) for (const z of both) post(b, x * 4.6, z * 3, 0, 3.6 - (z > 0 ? 0.5 : 0), 0.18); b.sway(0.04, () => b.both(() => { const n = b.fine ? 5 : 1; for (const i of range(n)) b.quad([-4.9 + (9.8 * i) / n, 3.1, 3.3], [-4.9 + (9.8 * (i + 1)) / n, 3.1, 3.3], [-4.9 + (9.8 * (i + 1)) / n, 3.6, -3.3], [-4.9 + (9.8 * i) / n, 3.6, -3.3], b.fine ? b.jit(0xb58a5c, 0.06) : 0xb58a5c) }))
  if (b.level) for (const i of range(4)) { jar(b, -3 + i * 2, 1.11, 0.2 * (i % 2), 0.45, 0); man(b, -3.4 + i * 2.2, i % 2 ? 1.9 : -1.9, i % 2 ? pi : 0, { sit: true, y: 0.12, c: [0x9c2a22, 0xc8b08a, 0x9c2a22, 0x6f7f4a][i] }) }
}
function rack(b) { // javelins and shields, 2 x 5.8, along z
  b.at(0, 0, 0, () => { for (const t of both) { post(b, t * 2.7, 0, 0, 2.2, 0.24); b.box(t * 2.7, 0, 0, 0.3, 0.2, 1.8, P.wood, 'fblrt') } for (const y of [0.8, 2]) b.box(0, y, 0, 5.6, 0.16, 0.2, P.wood, 'fblrtd'); if (b.level) for (const i of range(b.fine ? 8 : 4)) b.limb([-2.4 + (i * 4.8) / (b.fine ? 7 : 3), 0.05, 0.5], [-2.4 + (i * 4.8) / (b.fine ? 7 : 3), 3.3, -0.1], 0.05, 0.03, PINE, 3); for (const i of range(3)) shield(b, -1.8 + i * 1.8, 0.1, 0.95, 0.85, i === 1 ? 0x2c5566 : C.red, { rx: -0.24 }) }, pi / 2)
}
function dummy(b) { // the recruit's post, dressed in straw
  post(b, 0, 0, 0, 2.6, 0.26); b.at(0, 0.7, 0, () => { b.lathe([[0.2, 0], [0.62, 0.3], [0.5, 0.9], [0.62, 1.4], [0.2, 1.62]], b.fine ? 8 : 5, [STRAW2, STRAW]); b.lathe([[0.2, 1.62], [0.36, 1.9], [0.3, 2.2], [0, 2.4]], b.fine ? 7 : 4, STRAW); b.limb([-1.05, 1.3, 0], [1.05, 1.3, 0], 0.17, 0.17, STRAW2, 4) }); shield(b, -0.6, 0.8, 0.6, 0.75, C.red, { plain: true })
}
// A quarter of the camp's ground (x and z from 0 to 111 by 102), roads left lighter; no two sheets overlap.
function ground(b) {
  const X = 111, Z = 101.8, r = 8, q = (x0, z0, x1, z1, c) => b.quad([x0, 0.06, z1], [x1, 0.06, z1], [x1, 0.06, z0], [x0, 0.06, z0], c)
  q(0, 0, r, Z, 0xe3cda4); q(r, 0, X, 7, 0xe3cda4); q(r, 7, 40, Z, 0xd3a878); q(40, 7, 64, Z, 0xc69c70); q(64, 7, 75, Z, 0xdcc096); q(75, 7, 100, Z, 0xc69c70); q(100, 7, X, Z, 0xd3a878)
}

// The distant version: the same drawing without its small parts, and with rounder things cut to a few sides.
function distant(b, draw) {
  const { box, limb, lathe } = b
  b.box = (x, y, z, w, h, d, c, f = 'fblrt', ry) => { const s = [w, h, d].sort((p, q) => q - p); if (s[0] < 1.8 || s[1] < 0.5) return; box(x, y, z, w, h, d, c, f.replace('d', ''), ry) }
  b.limb = (p, q, r, r1, c) => { if (Math.max(r, r1) > 0.15 && Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 4) limb(p, q, r, r1, c, 3, false) }
  b.lathe = (p, n, c, a, e) => { if (Math.max(...p.map((q) => q[0])) < 1.24) return; const k = p.length > 4 ? [0, Math.floor(p.length / 2), p.length - 1] : p.map((_, i) => i); lathe(k.map((i) => p[i]), Math.min(n, a === undefined ? 5 : 3), Array.isArray(c) && (Array.isArray(c[0]) || c[0] > 9) ? k.slice(0, -1).map((i) => c[Math.min(i, c.length - 1)]) : c, a, e) }
  try { draw(b) } finally { Object.assign(b, { box, limb, lathe }) }
}
const place = (w, d, draw) => ({ w, d, step: 0.006, draw: (b) => (b.level ? draw(b) : distant(b, draw)) })
// (The game's kits share one name space: every piece here begins with farm-.)
const named = (list) => Object.fromEntries(Object.entries(list).map(([k, p]) => ['farm-' + k, p]))
export default {
  id: 'works', kind: 'street', name: 'Working places', sub: 'Farms, workshops, stores and a camp',
  notes: [],
  pieces: named({
    fullery: place(26, 20, fullery), orchards: place(26, 20, orchards), stores: place(48, 32, stores), stables: place(36, 24, stables), dovecote: place(36, 24, dovecote), watch: place(30, 30, watch), dyers: place(28, 20, dyers), pottery: place(24, 18, pottery),
    ferry: place(20, 16, ferry), fold: place(28, 22, fold), olives: place(30, 18, olives), grain: place(24, 22, grain), weavers: place(28, 20, weavers), twins: place(28, 20, twins), lamps: place(18, 14, lamps), relay: place(34, 22, relay),
    cartwright: place(20, 16, cartwright), shields: place(22, 16, shields), screws: place(28, 20, screws), granary: place(20, 20, granary), benches: place(28, 14, benches), posts: place(12, 6, posts), muster: place(28, 20, muster), targets: place(22, 6, targets),
    bays: place(36, 28.46, bays), crates: place(24, 14, crates), jarstore: place(24, 14, jarstore), grainstore: place(24, 14, grainstore), marble: place(24, 14, marble), gateway: place(36, 3, gateway),
    rampart: place(19, 4.8, rampart), tower: place(14.6, 14, tower), campgate: place(14.6, 7, campgate), barrack: place(24, 36.15, barrack), centurion: place(20, 9, centurion), shrine: place(40, 34, shrine), trophy: place(4, 4, trophy), eagle: place(2, 2, (b) => { b.box(0, 0, 0, 1.4, 0.6, 1.4, TRAV, 'fblrt'); standard(b, 0, 0, 7.4, 0) }), mess: place(10, 7, mess), rack: place(2, 6, rack), dummy: place(3, 2, dummy), ground: place(222, 204, ground),
  }),
}
