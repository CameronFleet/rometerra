// The building parts of Ostia, on the landmarks' kit (design A: tools/landmarks/kit.js). Every part draws a near version
// and a plain distant one (`b.fine`), with the same outline. Runs in Node only (tools/ostia/bake.mjs).
import { builder, C, dim, mix, rgb } from './kit.js'
export { C, dim, mix, rgb }
export const pi = Math.PI
export const P = {
  plaster: 0xffffff, // takes the house's own tint
  stucco: [1.12, 1.08, 0.82], tufa: 0xb79a72, tufaDark: 0x9c805c, travertine: [1.02, 0.9, 0.62], earth: 0xb98d62,
  wood: 0x8a4c2c, oak: 0x6d3c24, pale: 0xb07a4a, plank: 0x9a6238, rope: 0xd8b67c, sack: 0xd9b67e, linen: [1.02, 0.94, 0.74],
  red: 0xb0301f, ochre: 0xe0a13a, teal: 0x2b8290, navy: 0x1f4c66, wine: 0x7c2320, clay: 0xc76a3e, clayPale: 0xdc9a68, inside: 0x7a4a34,
  grain: 0xe8b84e, iron: 0x4a4744, copper: 0xc8683a, reed: 0xb79f5a, leaf: 0x6f8a3c, leafDark: 0x4d6b34, sand: 0xe6cc98,
}
// flag: 1 walls that take the house's tint, 2 roofs, 3 cloth. sway: how far it moves (cloth, leaves), below 0 afloat.
export function bench(T, seed, fine) {
  const b = builder(T, seed)
  b.fine = fine
  b.level = fine ? 2 : 0 // 2 near, 1 middle, 0 distant (tools/bake.mjs sets it)
  b.marks = []
  b.moves = []
  const range = (list) => (v, fn) => {
    const from = b.pos.length / 3
    fn()
    list.push([from, b.pos.length / 3, v])
  }
  b.flag = range(b.marks)
  b.sway = range(b.moves)
  b.lamps = []
  return b
}
// A lamp: where it burns (in the model), how strong, and whether it shows a halo and lights the ground.
// Works inside b.at: `b.here` keeps no matrix, so give model coordinates.
export const lamp = (b, x, y, z, power = 4, halo = 1, pool = 3.4) => b.lamps.push([x, y, z, power, halo, pool])

// ---- Walls. A face is a map from (u along, v up, h out); box() of four faces, each with its own openings.
export const faces = (x, z, w, d) => ({
  f: [(u, v, h) => [x + u, v, z + d / 2 + h], w],
  r: [(u, v, h) => [x + w / 2 + h, v, z - u], d],
  b: [(u, v, h) => [x - u, v, z - d / 2 - h], w],
  l: [(u, v, h) => [x - w / 2 - h, v, z + u], d],
})
// A plain face from v0 to v1, cut round its openings and into panels (so soft shade has corners to sit on).
export function face(b, [map, len], v0, v1, color, holes = [], { step = 2.4, depth = 0.3, flag = 1 } = {}) {
  const u0 = -len / 2, u1 = len / 2
  const paint = (fn) => (flag ? b.flag(flag, fn) : fn())
  if (!b.fine) {
    paint(() => b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v1, 0), map(u0, v1, 0), color, 0.86, 0.86, 1, 1))
    for (const q of holes) {
      const c = q.kind === 'shop' ? 0x4a281c : q.kind === 'door' ? P.oak : q.kind === 'arch' ? P.oak : 0x4c2a1c
      if (b.level === 1) { // the middle version: a frame round each opening, and its shutters
        const t = q.trim ?? (q.kind === 'window' || q.kind === 'slit' ? P.travertine : P.wood), e = 0.12
        const bar = (a, c, y, t2, col, h = 0.09) => b.quad(map(a, y, h), map(c, y, h), map(c, t2, h), map(a, t2, h), col)
        bar(q.u0 - e, q.u1 + e, q.v1, q.v1 + 0.2, P.wood)
        if (q.kind === 'window') { bar(q.u0 - e, q.u1 + e, q.v0 - 0.14, q.v0, t); if (q.shutter) { const w = (q.u1 - q.u0) * 0.46; bar(q.u0 - w, q.u0, q.v0, q.v1, q.shutter); bar(q.u1, q.u1 + w, q.v0, q.v1, q.shutter) } }
        else { bar(q.u0 - 0.2, q.u0, q.v0, q.v1, t); bar(q.u1, q.u1 + 0.2, q.v0, q.v1, t) }
        if (q.kind === 'shop') bar(q.u0, q.u1 - 0.95, q.v0, q.v0 + 1.05, HUES[(q.goods ?? 0) % HUES.length], 0.3)
      }
      b.lit(q.kind === 'shop' ? 1.8 : q.kind === 'window' && !q.dark && holes.indexOf(q) % 2 ? 2.4 : 0, () => b.quad(map(q.u0, q.v0, 0.05), map(q.u1, q.v0, 0.05), map(q.u1, q.v1, 0.05), map(q.u0, q.v1, 0.05), c))
    }
    return
  }
  const cuts = (a, z, list) => {
    const s = [...new Set([a, z, ...list.filter((q) => q > a && q < z)].map((q) => +q.toFixed(4)))].sort((p, q) => p - q), out = [s[0]]
    for (let i = 1; i < s.length; i++) { const n = Math.max(1, Math.round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) out.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n) }
    return out
  }
  const us = cuts(u0, u1, holes.flatMap((q) => [q.u0, q.u1])), vs = cuts(v0, v1, holes.flatMap((q) => [q.v0, q.v1]))
  paint(() => {
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
      const mu = (us[i] + us[i + 1]) / 2, mv = (vs[j] + vs[j + 1]) / 2
      if (holes.some((q) => mu > q.u0 && mu < q.u1 && mv > q.v0 && mv < q.v1)) continue
      b.quad(map(us[i], vs[j], 0), map(us[i + 1], vs[j], 0), map(us[i + 1], vs[j + 1], 0), map(us[i], vs[j + 1], 0), color)
    }
  })
  for (const q of holes) opening(b, map, q, color, depth)
}
const HUES = [P.red, P.teal, P.ochre, P.navy, 0x7f8c3a]
function opening(b, map, q, color, depth) {
  const { u0, u1, v0, v1, kind } = q, D = kind === 'shop' ? 2 : kind === 'window' || kind === 'slit' ? 0.22 : depth, w = u1 - u0, m = (u0 + u1) / 2
  const side = kind === 'shop' ? P.inside : dim(color, 0.8)
  b.quad(map(u0, v0, 0), map(u0, v0, -D), map(u0, v1, -D), map(u0, v1, 0), side)
  b.quad(map(u1, v0, -D), map(u1, v0, 0), map(u1, v1, 0), map(u1, v1, -D), side)
  b.quad(map(u0, v1, -D), map(u1, v1, -D), map(u1, v1, 0), map(u0, v1, 0), dim(side, 0.7))
  b.quad(map(u0, v0, 0), map(u1, v0, 0), map(u1, v0, -D), map(u0, v0, -D), P.earth)
  const slab = (a, c, y, t, h, out, col) => { // a bar standing off the wall
    const F = (x, z, k) => map(x, z, k)
    b.quad(F(a, y, h + out), F(c, y, h + out), F(c, t, h + out), F(a, t, h + out), col)
    b.quad(F(a, t, h + out), F(c, t, h + out), F(c, t, h), F(a, t, h), col)
    b.quad(F(a, y, h), F(c, y, h), F(c, y, h + out), F(a, y, h + out), dim(col, 0.6))
    b.quad(F(a, y, h), F(a, y, h + out), F(a, t, h + out), F(a, t, h), dim(col, 0.85))
    b.quad(F(c, y, h + out), F(c, y, h), F(c, t, h), F(c, t, h + out), dim(col, 0.85))
  }
  if (kind === 'shop') {
    b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), 0x8f5438)
    slab(u0 - 0.2, u1 + 0.2, v1, v1 + 0.28, -0.05, 0.22, P.wood) // lintel
    const hue = HUES[(q.goods ?? 0) % HUES.length]
    // The counter runs across, with the way in shut by a half door: he can look, not walk in.
    const door = 0.95, a = u0, c = u1 - door
    slab(a, c, v0, v0 + 0.98, -0.75, 0.72, hue)
    slab(a, c, v0 + 0.98, v0 + 1.1, -0.8, 0.86, P.travertine)
    slab(c, u1, v0, v0 + 1.0, -0.3, 0.08, P.wood)
    for (let i = 0; i < 2; i++) slab(u0 + 0.1, u1 - 0.1, v0 + 1.5 + i * 0.62, v0 + 1.57 + i * 0.62, -D, 0.4, P.oak)
    goods(b, map, q, D)
    return
  }
  if (kind === 'door' || kind === 'arch') {
    b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), P.wood)
    slab(u0 - 0.28, u1 + 0.28, v1, v1 + 0.3, 0, 0.16, q.trim ?? P.wood)
    for (const s of [u0 - 0.14, u1 + 0.14]) slab(s - 0.14, s + 0.14, v0, v1, 0, 0.1, q.trim ?? P.wood)
    const leaves = w > 1.6 ? 2 : 1
    for (let i = 0; i < leaves; i++) {
      const p = u0 + (w * i) / leaves + 0.08, r = u0 + (w * (i + 1)) / leaves - 0.08, h = v1 - v0
      for (const [y, t] of [[0.08, 0.45], [0.52, 0.93]]) slab(p, r, v0 + h * y, v0 + h * t, -D, 0.06, i % 2 ? 0x9b5230 : 0xa5592f)
      if (w > 1.6) for (const y of [0.05, 0.48, 0.96]) slab(p, r, v0 + h * y - 0.05, v0 + h * y + 0.05, -D, 0.09, P.iron)
      slab(i ? p : r - 0.12, i ? p + 0.12 : r, v0 + h * 0.4, v0 + h * 0.44, -D, 0.14, C.gold)
    }
    slab(u0 - 0.2, u1 + 0.2, v0, v0 + 0.08, 0, 0.3, P.travertine)
    return
  }
  // Windows: a warm room behind bars or a shutter ajar; slits high in a warehouse wall.
  const awake = !q.dark && b.rand() < 0.6 // somebody has a lamp in there
  b.lit(q.dark ? 0 : awake ? 2.5 : 0.5, () => b.quad(map(u0, v0, -D), map(u1, v0, -D), map(u1, v1, -D), map(u0, v1, -D), q.dark ? 0x35201a : awake ? 0x80492a : 0x4c2a1c))
  slab(u0 - 0.12, u1 + 0.12, v0 - 0.14, v0, 0, 0.16, P.travertine)
  if (kind === 'slit') { slab(m - 0.03, m + 0.03, v0, v1, -0.12, 0.05, P.iron); return }
  slab(u0 - 0.1, u1 + 0.1, v1, v1 + 0.14, 0, 0.1, P.wood)
  if (q.shutter) {
    const hue = q.shutter
    for (const s of [-1, 1]) { const e = s < 0 ? u0 : u1, o = e + s * w * 0.46; slab(Math.min(e, o), Math.max(e, o), v0, v1, 0.01, 0.07, hue); for (const y of [0.2, 0.5, 0.8]) slab(Math.min(e, o) + 0.05, Math.max(e, o) - 0.05, v0 + (v1 - v0) * y - 0.03, v0 + (v1 - v0) * y + 0.03, 0.01, 0.1, dim(hue, 0.7)) }
  } else for (let i = 1; i < 3; i++) { slab(u0 + (w * i) / 3 - 0.03, u0 + (w * i) / 3 + 0.03, v0, v1, -0.1, 0.05, P.oak); slab(u0, u1, v0 + ((v1 - v0) * i) / 3 - 0.03, v0 + ((v1 - v0) * i) / 3 + 0.03, -0.1, 0.05, P.oak) }
}
// What a shop sells: 0 bread, 1 jars, 2 fruit, 3 cloth, 4 rope and lamps.
function goods(b, map, q, D) {
  const { u0, u1, v0 } = q, w = u1 - u0 - 0.95, n = Math.max(3, Math.round(w / 0.42)), kind = (q.goods ?? 0) % 5
  const lump = (u, v, h, r, t, c) => { const p = map(u, v, h); b.blob(p[0], p[1] + t, p[2], r, t, r, c, 5) }
  const jar = (u, v, h, s, c) => { const p = map(u, v, h); b.at(p[0], p[1], p[2], () => b.lathe([[0.1, 0], [0.24, 0.26], [0.2, 0.46], [0.09, 0.56], [0.13, 0.66]], 6, c), 0, s) }
  for (let i = 0; i < n; i++) {
    const u = u0 + 0.25 + ((w - 0.4) * i) / (n - 1), v = v0 + 1.1, k = b.rand()
    if (kind === 0) lump(u, v, -0.4 + (k - 0.5) * 0.3, 0.17, 0.09, b.jit(0xd99145, 0.1))
    if (kind === 1) jar(u, v, -0.42, 0.7 + k * 0.3, b.jit(i % 2 ? P.clay : P.clayPale, 0.08))
    if (kind === 2) for (let j = 0; j < 3; j++) lump(u + (b.rand() - 0.5) * 0.2, v + (j > 1 ? 0.12 : 0), -0.26 - j * 0.14, 0.11, 0.1, [0xd23b22, 0xe9a92c, 0x86a13a, 0x5b2f52][(i >> 1) % 4])
    if (kind === 3) { const p = map(u, v, -0.4); b.box(p[0], p[1], p[2], 0.34, 0.16 + k * 0.2, 0.34, HUES[i % 5]) }
    if (kind === 4) lump(u, v, -0.4, 0.17, 0.07, b.jit(P.rope, 0.1))
  }
  for (let j = 0; j < 2; j++) for (let i = 0; i < n + 1; i++) if (b.rand() < 0.8) { const u = u0 + 0.3 + ((u1 - u0 - 0.6) * i) / n; kind === 3 ? (() => { const p = map(u, v0 + 1.57 + j * 0.62, -D + 0.24); b.box(p[0], p[1], p[2], 0.3, 0.24, 0.26, HUES[(i + j) % 5]) })() : jar(u, v0 + 1.57 + j * 0.62, -D + 0.22, 0.55, b.jit([P.clay, P.clayPale, 0x8f5a38][(i + j) % 3], 0.08)) }
}
export const shop = (u, w, v0 = 0.12, h = 2.7, goods = 0) => ({ u0: u - w / 2, u1: u + w / 2, v0, v1: v0 + h, kind: 'shop', goods })
export const door = (u, w = 1.3, v0 = 0.12, h = 2.5, trim) => ({ u0: u - w / 2, u1: u + w / 2, v0, v1: v0 + h, kind: 'door', trim })
export const win = (u, v, w = 0.9, h = 1.1, shutter, dark) => ({ u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + h, kind: 'window', shutter, dark })
export const slit = (u, v, w = 0.5, h = 1) => ({ u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + h, kind: 'slit', dark: true })
// Four walls with a painted foot, a line over it, and what each side has in it.
export function walls(b, x, z, w, d, v0, v1, color, open = {}, { socle = P.wine, line = C.gold, sh = 1.1, sides = 'fbrl', flag = 1, step } = {}) {
  const F = faces(x, z, w, d)
  for (const k of sides) face(b, F[k], v0, v1, color, open[k] || [], { flag, step })
  if (!socle) return
  // The foot is a thin skin over the wall, broken at doors and shops.
  for (const k of sides) {
    const [map, len] = F[k]
    let spans = [[-len / 2, len / 2]]
    for (const q of open[k] || []) if (q.v0 < v0 + sh) spans = spans.flatMap(([a, c]) => (q.u1 <= a || q.u0 >= c ? [[a, c]] : [[a, q.u0 - 0.28], [q.u1 + 0.28, c]].filter(([p, r]) => r - p > 0.05)))
    for (const [a, c] of spans) {
      const n = b.fine ? Math.max(1, Math.round((c - a) / 2.4)) : 1
      for (let i = 0; i < n; i++) {
        const p = a + ((c - a) * i) / n, q = a + ((c - a) * (i + 1)) / n
        b.quad(map(p, v0, 0.04), map(q, v0, 0.04), map(q, v0 + sh, 0.04), map(p, v0 + sh, 0.04), socle, 0.7, 0.7, 1, 1)
        if (b.fine) b.quad(map(p, v0 + sh, 0.06), map(q, v0 + sh, 0.06), map(q, v0 + sh + 0.09, 0.06), map(p, v0 + sh + 0.09, 0.06), line)
      }
    }
  }
}
// ---- Roofs. A slope is a map (u along the eave, s up, h off it).
export const TILES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c, 0xda7040]
export function slope(b, map, len, run, { pitch = 0.72, row = 1.05, cover = 0.44 } = {}) {
  b.flag(2, () => {
    if (b.fine) return b.tiles(map, Math.max(2, Math.round(len / pitch)), Math.max(1, Math.round(run / row)), TILES, { cover, high: 0.12, vary: 0.09 })
    const n = Math.max(1, Math.round(len / (b.level === 1 ? 1.1 : 2.4))), m = b.level === 1 ? 2 : 1 // the middle version keeps the stripes
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.both(() => b.quad(map(i / n, j / m, 0.06), map((i + 1) / n, j / m, 0.06), map((i + 1) / n, (j + 1) / m, 0.06), map(i / n, (j + 1) / m, 0.06), b.jit(dim(0xd2643a, 0.88 + (b.level === 1 ? 0.13 : 0.05) * (i % 2)), 0.02)))
  })
}
export function ridge(b, p, q, r = 0.2) {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), n = b.fine ? Math.round(l / 1.1) : 1, yaw = Math.atan2(q[0] - p[0], q[2] - p[2])
  b.flag(2, () => { for (let i = 0; i < n; i++) b.at(p[0] + ((q[0] - p[0]) * i) / n, p[1], p[2] + ((q[2] - p[2]) * i) / n, () => b.both(() => b.lathe([[r, 0], [r * 1.18, l / n]], b.fine ? 4 : 2, b.jit(0xf08a52, 0.07), pi / 2, (3 * pi) / 2)), yaw, 1, pi / 2) })
}
// A two-pitched roof over w by d, ridge along `along`; gable walls closed; eaves carried on rafters.
export function pitched(b, x, z, w, d, y, { rise = 0.36, along = 'x', out = 0.7, end = 0.45, color = P.plaster, pitch, row, tag = 1, bargeboard = P.wood, vent = true } = {}) {
  b.at(x, 0, z, () => {
    const L = along === 'x' ? w : d, D = along === 'x' ? d : w, half = D / 2 + out, top = (D / 2) * rise, e = L / 2 + end
    const Y = (q) => y + rise * (D / 2 - q)
    slope(b, (u, s, h) => [e * (2 * u - 1), Y(half * (1 - s)) + 0.08 + h, half * (1 - s)], 2 * e, Math.hypot(half, half * rise), { pitch, row })
    slope(b, (u, s, h) => [e * (1 - 2 * u), Y(half * (1 - s)) + 0.08 + h, -half * (1 - s)], 2 * e, Math.hypot(half, half * rise), { pitch, row })
    ridge(b, [-e, Y(0) + 0.12, 0], [e, Y(0) + 0.12, 0])
    for (const s of [-1, 1]) {
      b.flag(tag, () => { const f = (q) => (s > 0 ? q : [q[1], q[0], q[2]]); b.tri(...f([[(s * L) / 2, y, D / 2], [(s * L) / 2, y, -D / 2], [(s * L) / 2, y + top, 0]]), color) })
      if (!b.fine) continue
      for (const t of [-1, 1]) { // bargeboards under the tiles' edge
        const A = [s * (e - 0.05), Y(half) - 0.12, t * half], B = [s * (e - 0.05), Y(0) - 0.12, 0]
        b.both(() => b.quad(A, B, [B[0], B[1] + 0.24, 0], [A[0], A[1] + 0.24, A[2]], bargeboard))
      }
      if (vent) b.at((s * L) / 2 + s * 0.02, y + top * 0.42, 0, () => b.relief(Array.from({ length: 8 }, (_, i) => [Math.cos((i * pi) / 4) * 0.32, Math.sin((i * pi) / 4) * 0.32]), 0.06, 0x3a211a, 0.8), (s * pi) / 2)
    }
    if (b.fine) for (const s of [-1, 1]) for (let i = 0, n = Math.round(L / 1.5); i <= n; i++) { // rafter ends
      const X = -L / 2 + (L * i) / n
      b.at(X, Y(D / 2 + out * 0.5) - 0.14, s * (D / 2 + out * 0.45), () => b.box(0, 0, 0, 0.13, 0.15, out, P.wood, 'flrd'), 0, 1, s * Math.atan(rise))
    }
  }, along === 'x' ? 0 : pi / 2)
}
// A lean-to: high at the back (−z), falling to the front.
export function lean(b, x, z, w, d, yLow, rise = 0.32, { out = 0.6, sides = true, color = P.plaster, pitch } = {}) {
  b.at(x, 0, z, () => {
    const e = w / 2 + 0.35, run = d + out, Y = (q) => yLow + rise * (d / 2 - q)
    slope(b, (u, s, h) => { const q = d / 2 + out - run * s; return [e * (2 * u - 1), Y(q) + 0.08 + h, q] }, 2 * e, run * 1.05, { pitch })
    if (sides) b.flag(1, () => { for (const s of [-1, 1]) { const T = [[(s * w) / 2, yLow, d / 2], [(s * w) / 2, yLow, -d / 2], [(s * w) / 2, yLow + rise * d, -d / 2]]; s > 0 ? b.tri(...T, color) : b.tri(T[1], T[0], T[2], color) } })
    if (sides) b.flag(1, () => b.quad([w / 2, yLow, -d / 2], [-w / 2, yLow, -d / 2], [-w / 2, yLow + rise * d, -d / 2], [w / 2, yLow + rise * d, -d / 2], color))
    if (b.fine) for (let i = 0, n = Math.round(w / 1.4); i <= n; i++) b.at(-w / 2 + (w * i) / n, Y(d / 2 + out * 0.5) - 0.14, d / 2 + out * 0.45, () => b.box(0, 0, 0, 0.12, 0.14, out, P.wood, 'flrd'), 0, 1, Math.atan(rise))
  })
}
// A striped awning on two poles, from a wall at z (falling to the front). The dyed stripes take the cloth's tint.
export function awning(b, x, z, w, y, reach = 1.7, drop = 0.6, poles = true) {
  const n = Math.max(3, Math.round(w / 0.55)), sag = (t) => 0.09 * Math.sin(t * pi)
  b.sway(0.05, () => { for (let i = 0; i < n; i++) {
    const a = x - w / 2 + (w * i) / n, c = a + w / n, pale = i % 2
    const strip = () => b.both(() => {
      const m = b.fine ? 3 : 1
      for (let j = 0; j < m; j++) { const p = j / m, q = (j + 1) / m; b.quad([a, y - drop * q - sag(q), z + reach * q], [c, y - drop * q - sag(q), z + reach * q], [c, y - drop * p - sag(p), z + reach * p], [a, y - drop * p - sag(p), z + reach * p], pale ? P.linen : 0xffffff) }
      if (b.fine) b.quad([a, y - drop - 0.28, z + reach], [c, y - drop - 0.28, z + reach], [c, y - drop, z + reach], [a, y - drop, z + reach], pale ? P.linen : 0xffffff), b.tri([a, y - drop - 0.28, z + reach], [(a + c) / 2, y - drop - 0.46, z + reach], [c, y - drop - 0.28, z + reach], pale ? P.linen : 0xffffff)
    })
    pale ? strip() : b.flag(3, strip)
  } })
  if (poles && b.fine) { b.limb([x - w / 2, y - drop + 0.02, z + reach], [x + w / 2, y - drop + 0.02, z + reach], 0.045, 0.045, P.wood, 5); for (const s of [-1, 1]) b.limb([x + s * (w / 2 - 0.05), y - drop - 0.85, z], [x + s * (w / 2 - 0.05), y - drop, z + reach], 0.045, 0.045, P.wood, 5) }
}
// A painted band under the eaves: dots, waves or a garland on a colour.
export function band(b, x, z, w, d, y, h, color, mark = C.gold, sides = 'fblr', gap = 0.7) {
  const F = faces(x, z, w, d)
  for (const k of sides) {
    const [map, len] = F[k]
    const n = b.fine ? Math.round(len / 3) : 1
    for (let i = 0; i < n; i++) { const p = -len / 2 + (len * i) / n, q = p + len / n; b.quad(map(p, y, 0.05), map(q, y, 0.05), map(q, y + h, 0.05), map(p, y + h, 0.05), color) }
    if (!b.fine) continue
    for (let i = 0, m = Math.round(len / gap); i < m; i++) { const u = -len / 2 + ((i + 0.5) * len) / m, r = h * 0.26, c = y + h / 2; b.quad(map(u, c - r, 0.07), map(u + r, c, 0.07), map(u, c + r, 0.07), map(u - r, c, 0.07), mark) }
    for (const v of [y - 0.05, y + h]) b.quad(map(-len / 2, v, 0.08), map(len / 2, v, 0.08), map(len / 2, v + 0.06, 0.08), map(-len / 2, v + 0.06, 0.08), P.stucco)
  }
}
// A clay lamp hung on a bracket from the wall at z, lit at dusk.
export function wallLamp(b, x, y, z, s = 1) {
  if (b.fine) {
    b.box(x, y + 0.42, z + 0.3, 0.06, 0.06, 0.6, P.iron, 'flrtd')
    b.box(x, y + 0.12, z + 0.55, 0.025, 0.32, 0.025, P.iron, 'fblr')
    b.at(x, y, z + 0.55, () => { b.lathe([[0.05, -0.06], [0.15, 0], [0.12, 0.09], [0, 0.12]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.02, 0.15, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.24]], 5, C.flame))) }, 0, s)
  }
  lamp(b, x, y + 0.15, z + 0.75, 3.2, 1, 2.6)
}
// Dressed stone over a face; plain when distant.
export function stones(b, [map, len], rows, l, o, holes = []) {
  if (b.fine) return b.courses(map, -len / 2, len / 2, rows, l, { holes, ...o })
  b.quad(map(-len / 2, rows[0], 0), map(len / 2, rows[0], 0), map(len / 2, rows.at(-1), 0), map(-len / 2, rows.at(-1), 0), dim(o.color, 0.9))
  for (const q of holes) b.quad(map(q[0], q[2], 0.05), map(q[1], q[2], 0.05), map(q[1], q[3], 0.05), map(q[0], q[3], 0.05), 0x3a211a)
}
export const rowsOf = (y0, y1, h) => { const n = Math.max(1, Math.round((y1 - y0) / h)); return Array.from({ length: n + 1 }, (_, i) => y0 + ((y1 - y0) * i) / n) }
// An arched opening through a wall `deep` thick in the z sense, centred on x: voussoirs front and back, and the way's vault.
export function archway(b, x, y0, half, spring, z0, z1, { ring = 0.75, color = P.travertine, n = 9, inner = P.tufa } = {}) {
  const N = b.fine ? n : 5
  for (let i = 0; i < N; i++) {
    const a = (i * pi) / N, c = ((i + 1) * pi) / N, A = (q, r) => [x + Math.cos(q) * r, y0 + spring + Math.sin(q) * r]
    for (const [z, s] of [[z1, 1], [z0, -1]]) {
      const pts = s > 0 ? [A(a, half), A(a, half + ring), A(c, half + ring), A(c, half)] : [A(c, half), A(c, half + ring), A(a, half + ring), A(a, half)]
      const key = i === (N >> 1)
      if (b.fine) b.block((u, v, h) => [u, v, z + s * (h + 0.04)], pts, b.jit(key ? P.stucco : color, 0.06), 0.05, 0.05, key ? 0.16 : 0.06)
      else b.quad(...pts.map((p) => [p[0], p[1], z + s * 0.06]), color)
    }
    b.quad([...A(a, half), z1], [...A(c, half), z1], [...A(c, half), z0], [...A(a, half), z0], b.jit(inner, 0.05), 0.85, 0.85, 0.85, 0.85)
  }
}
// The flat of a wall over an arch, between it and `top`, from x − w to x + w, facing the way s says at z.
export function spandrel(b, x, w, y0, half, spring, top, z, s, color, ring = 0.7) {
  const n = b.fine ? 12 : 6, R = half + ring * 0.9
  for (let i = 0; i < n; i++) {
    const p = -w + (2 * w * i) / n, q = -w + (2 * w * (i + 1)) / n
    const y = (u) => (Math.abs(u) >= R ? y0 + spring : y0 + spring + Math.sqrt(R * R - u * u))
    const Q = [[x + p, y(p), z], [x + q, y(q), z], [x + q, top, z], [x + p, top, z]]
    s > 0 ? b.quad(...Q, color) : b.quad(Q[1], Q[0], Q[3], Q[2], color)
  }
}
export function merlons(b, x0, z0, x1, z1, y, color, { w = 0.95, gap = 0.75, h = 0.95, t = 0.6 } = {}) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / (w + gap))), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; b.box(x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * u, (l / n) * 0.58, h, t, b.fine ? b.jit(color, 0.06) : color, 'fblrt', yaw); if (b.fine) b.box(x0 + (x1 - x0) * u, y + h, z0 + (z1 - z0) * u, (l / n) * 0.58 + 0.12, 0.13, t + 0.12, P.travertine, 'fblrtd', yaw) }
}
export function amphora(b, x, y, z, s = 1, c = P.clay, lie = 0, ry = 0) {
  b.at(x, y, z, () => {
    const n = b.fine ? 7 : 4
    b.lathe(b.fine ? [[0.03, 0], [0.1, 0.12], [0.24, 0.5], [0.25, 0.74], [0.1, 0.96], [0.085, 1.16], [0.13, 1.24], [0, 1.24]] : [[0.05, 0], [0.25, 0.6], [0.09, 1], [0.1, 1.24]], n, c)
    if (b.fine) for (const t of [-1, 1]) { b.limb([t * 0.09, 1.12, 0], [t * 0.22, 1.06, 0], 0.03, 0.03, c, 4, false); b.limb([t * 0.22, 1.06, 0], [t * 0.2, 0.84, 0], 0.03, 0.03, c, 4, false) }
  }, ry, s, 0, lie)
}
export function sack(b, x, y, z, ry = 0, s = 1, c = P.sack) {
  b.at(x, y, z, () => {
    if (!b.fine) return b.box(0, 0, 0, 0.84, 0.42, 0.56, c)
    b.at(0, 0.23, 0, () => b.lathe([[0, -0.46], [0.2, -0.42], [0.3, -0.18], [0.31, 0.14], [0.21, 0.4], [0.07, 0.46], [0.13, 0.58], [0, 0.56]], 7, c), 0, [1, 1, 0.82], 0, -pi / 2)
  }, ry, s)
}
export function hull(b, { L, B, H, keel = -0.5, rise = 1.4, stern = 1.8, color = P.wood, wale = P.ochre, deck = P.pale, fore = 0.12, blunt = false, deckAt = 0.35 }) {
  // Cross-sections from stern (−L/2) to bow (+L/2): half beam, sheer height; the shell in four strakes a side.
  const n = b.fine ? 14 : 6, S = []
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 - 1, a = Math.abs(t)
    const w = (B / 2) * (blunt ? (1 - a ** 6 * 0.42) : Math.max(0.02, (1 - a ** 2.6) ** 0.62)), y = H + (t < 0 ? stern : rise) * a ** 2.4
    S.push([(t * L) / 2 * (1 + 0.0 * a), w, y, keel + (blunt ? 0.2 : 0.9) * a ** 4 * H])
  }
  const ring = b.fine ? [[0.12, 0], [0.78, 0.18], [0.98, 0.5], [1, 0.8], [1.03, 1]] : [[0.12, 0], [0.98, 0.45], [1.02, 1]]
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let j = 0; j < ring.length - 1; j++) {
    const p = (q, k) => [S[q][0], S[q][3] + (S[q][2] - S[q][3]) * ring[k][1], s * S[q][1] * ring[k][0]]
    const c = j === ring.length - 2 && b.fine ? wale : b.fine ? b.jit(color, 0.05) : color
    const Q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]
    b.both(() => (s > 0 ? b.quad(...Q, c) : b.quad(Q[1], Q[0], Q[3], Q[2], c)))
  }
  // A blunt boat has a flat board at each end.
  if (blunt) for (const q of [0, n]) for (let j = 0; j < ring.length - 1; j++) {
    const p = (s, k) => [S[q][0], S[q][3] + (S[q][2] - S[q][3]) * ring[k][1], s * S[q][1] * ring[k][0]]
    b.both(() => b.quad(p(1, j), p(-1, j), p(-1, j + 1), p(1, j + 1), j === ring.length - 2 && b.fine ? wale : dim(color, 0.92)))
  }
  const inner = 0.9
  for (let i = 0; i < n; i++) { // deck planks and the rail's cap
    const y = (q) => S[q][3] + (S[q][2] - S[q][3]) * (1 - deckAt)
    b.quad([S[i][0], y(i), S[i][1] * inner], [S[i + 1][0], y(i + 1), S[i + 1][1] * inner], [S[i + 1][0], y(i + 1), -S[i + 1][1] * inner], [S[i][0], y(i), -S[i][1] * inner], b.fine ? b.jit(i % 2 ? deck : dim(deck, 0.88), 0.05) : deck)
    if (b.fine) for (const s of [-1, 1]) { const f = (q, o) => [S[q][0], S[q][2] + 0.04, s * (S[q][1] * 1.03 + o)]; b.both(() => b.quad(f(i, -0.14), f(i + 1, -0.14), f(i + 1, 0.12), f(i, 0.12), P.oak)) }
  }
  return S
}
export function rope(b, p, q, sag = 0.4, r = 0.035, c = P.rope) {
  const n = b.fine ? 5 : 1, F = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t]
  if (!b.fine) return
  for (let i = 0; i < n; i++) b.limb(F(i / n), F((i + 1) / n), r, r, c, 3, false)
}
