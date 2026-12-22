// Shared parts of the great halls (basilicas): arcaded fronts in storeys, rows of shops under vaults, colonnades with their beams and galleries, high windows, open timber roofs, floors of coloured slabs.
// Runs in Node only. Sizes, stones and rhythm come in as named numbers; nothing here knows which building it is in. Everything draws at b.level 2, 1 and 0 with one outline.
// Walls are maps (u, v, h) as in kit/forum.js: u to the right as you look at the face, v up, h out towards you. v = 0 is the ground of the model.
//
// A FRONT, storey by storey:
//   const m = faceTo(0, 13.1, 0), arches = [{ u: 0, half: 2, spring: 3 }, { u: 4.2, half: 1.2, spring: 3.75, wide: 1.67 }, ...]     wide: half the bay, so that neighbours meet
//   arcade(b, m, arches, { y, high, thick, stone, inner, back: true })          the wall with its arches, seen from both sides
//   piersFront(b, m, us, { y, high, r, style: 'doric' })                        half columns on the pillars
//   doricFrieze(b, m, u0, u1, y, high, { step, metopes: ['skull', 'plate'] })   on the beam (beam: K.beam, or b.frame with K.beamProfile round corners)
// SHOPS:  shopRow(b, { cells: [{ x, w, open: [half, high], kind }], z0, z1, y, high, fit: (cell) => {} })
// THE HALL:  colonnade(b, spots, { y, h, r, style, stone, white });  nave beam: beamBoth(b, x0, x1, z, y, high, thick, o);  gallery front: rail(b, m, u0, u1, y, high, { posts });
//            highWindows(b, m, us, v0, v1, o);  trusses(b, xs, z0, z1, y, rise, o) under saddle(b, ...) or shed(b, ...);  slabs(b, { ... })
import { C, dim, mix } from './parts.js'
import * as K from './forum.js'
const { STONE: S, range, pane, skin, bar, marbled, on } = K
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round, sqrt } = Math
const shift = (m, u, v) => (a, c, h) => m(a + u, c + v, h) // the same wall, measured from another point
export { shift }
const turned = (m, thick) => (u, v, h) => m(-u, v, -thick - h) // the other face of a wall `thick` deep
export { turned }
const flat = (c) => (typeof c === 'function' ? S.tufa : c)

// ---------------------------------------------------------------------------------------------- arcaded fronts
// One storey of a wall cut by round arches, y its foot, high its height. arches: [{ u, half, spring (above y), wide (half the bay; the wall is filled that far), blind, sill, fill }].
// ends: [u0, u1] fills the wall out to the corners. back: draw the inner face too. blind: shuts an arch `deep` behind the face, with `fill` (a colour, or masonry(b, map, half, sill, spring) that draws it). ring: colour of the arch stones; key: a keystone that grows with the arch (true), or its size (1 suits an arch 2.4 m wide).
export function arcade(b, m, arches, { y = 0, high, thick = 1, stone = S.travertine, inner = stone, ring = S.ivory, back = true, ends = null, key = true, deep = 0.35, fill = S.tufa, vary = 0.04, n = 8, ringThick = 0.26, foot = true, dark = 0x8a6240 } = {}) {
  const faces = [[m, 1, stone], ...(back && b.level ? [[turned(m, thick), -1, inner]] : [])]
  for (const [f, s, col] of faces) {
    if (ends) { const L = arches[0], R = arches.at(-1), l = L.u - (L.wide || L.half), r = R.u + (R.wide || R.half); for (const [a, c] of [[ends[0], l], [r, ends[1]]]) if (c - a > 0.01) skin(b, f, s > 0 ? a : -c, s > 0 ? c : -a, y, y + high, col, { du: 3, dv: 2.4, vary }) }
    for (const { u, half, spring, wide = half } of arches) {
      const q = shift(f, s * u, y), N = b.level === 2 ? n : 3, P = (i) => { const a = pi - (pi * i) / N; return [cos(a) * half, spring + sin(a) * half] }
      for (const e of [-1, 1]) if (wide > half) { const a = e < 0 ? -wide : half, c = e < 0 ? -half : wide; if (!b.level) pane(b, q, a, c, 0, high, 0, col); else { skin(b, q, a, c, 0, spring, col, { du: 9, dv: s > 0 ? 2 : 9, vary }); pane(b, q, a, c, spring, high, 0, b.jit(col, vary)) } }
      const top = b.jit(col, b.level ? vary : 0); for (let i = 0; i < N; i++) { const [a, v] = P(i), [c, w] = P(i + 1); b.quad(q(a, v, 0), q(c, w, 0), q(c, high, 0), q(a, high, 0), top) }
    }
  }
  for (const { u, half, spring, blind, sill = 0, fill: own } of arches) {
    const q = shift(m, u, y)
    if (!b.level) { if (!blind) { pane(b, q, -half, half, sill, spring, -0.3, dark); archPane(b, q, half, spring, -0.3, dark, 3); if (sill) pane(b, q, -half, half, 0, sill, 0, stone) } else { pane(b, q, -half, half, sill, spring, -0.1, flat(own || fill)); archPane(b, q, half, spring, -0.1, flat(own || fill), 3); if (sill) pane(b, q, -half, half, 0, sill, 0, stone) } continue }
    const d = blind ? deep : thick
    K.archWay(b, q, half, spring, d, inner, inner, b.level === 2 ? n : 5)
    if (sill || blind) { const t = shift(q, 0, sill); b.quad(t(-half, 0, 0), t(half, 0, 0), t(half, 0, -d), t(-half, 0, -d), S.ivory); if (sill) pane(b, q, -half, half, 0, sill, 0, stone); if (sill && !blind && back) pane(b, turned(q, thick), -half, half, 0, sill, 0, inner) }
    if (blind) { const g = own || fill; if (typeof g === 'function') { g(b, (a, c, h) => q(a, c, h - deep), half, sill, spring) } else { skin(b, q, -half, half, sill, spring, g, { h: -deep, du: 1.3, dv: 0.95, vary: 0.08 }); archPane(b, q, half, spring, -deep, g, n) } }
    if (ring) archivolt(b, q, half, ringThick, spring, ring, { n, foot })
    if (key) { const g = typeof key === 'number' ? key : half / 1.2, t = (a, v, h) => q(a * g, spring + half + v * g, h * g); b.quad(t(-0.13, -0.05, 0.12), t(0.13, -0.05, 0.12), t(0.2, 0.42, 0.16), t(-0.2, 0.42, 0.16), ring || stone); for (const e of [-1, 1]) { const k = [t(e * 0.13, -0.05, 0), t(e * 0.13, -0.05, 0.12), t(e * 0.2, 0.42, 0.16), t(e * 0.2, 0.42, 0)]; b.quad(...(e > 0 ? k : k.reverse()), dim(ring || stone, 0.8)) } b.quad(t(-0.13, -0.05, 0), t(0.13, -0.05, 0), t(0.13, -0.05, 0.12), t(-0.13, -0.05, 0.12), dim(ring || stone, 0.6)) }
  }
}
// The half round over an arch, as a flat pane at depth h.
export function archPane(b, m, r, spring, h, color, n = 8) { for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n; b.tri(m(0, spring, h), m(cos(a) * r, spring + sin(a) * r, h), m(cos(c) * r, spring + sin(c) * r, h), color) } }
// Squared blocks with open joints over a dark bed, one quad each: v0 to v1 in courses, tones picked at random. round: [spring, r] cuts the courses to an arch above its spring.
export function blocks(b, m, u0, u1, v0, v1, { course = 0.6, block = 1.5, gap = 0.022, tones = [S.tufa, 0xa8875f, 0xc9a878], bed = 0x5f4630, holes = [], round: arch = null, vary = 0.05 } = {}) {
  if (b.level < 2) return skin(b, m, u0, u1, v0, v1, tones[0], { holes, du: 99, dv: 99, vary: 0 })
  const n = max(1, round((v1 - v0) / course)), d = (v1 - v0) / n, half = (v) => (arch && v > arch[0] ? sqrt(max(0, arch[1] ** 2 - (v - arch[0]) ** 2)) : 99)
  if (!arch) skin(b, m, u0, u1, v0, v1 + 0.05, bed, { holes, du: 99, dv: 99, h: -0.03, vary: 0 }); else { pane(b, m, u0, u1, v0, arch[0], -0.03, bed); archPane(b, m, arch[1], arch[0], -0.03, bed, 6) }
  for (let j = 0; j < n; j++) {
    const a = v0 + j * d, c = a + d, h0 = half(a), h1 = half(c), mid = (a + c) / 2; let spans = [[max(u0, -h0), min(u1, h0)]]
    for (const q of holes) if (mid > q[2] && mid < q[3]) spans = spans.flatMap(([x, z]) => (q[1] <= x || q[0] >= z ? [[x, z]] : [[x, q[0]], [q[1], z]].filter(([e, f]) => f - e > 0.05)))
    for (const [x, z] of spans) { const cuts = [x]; for (let u = u0 + (j % 2 ? block / 2 : block); u < z; u += block) if (u > x + block * 0.25 && u < z - block * 0.25) cuts.push(u); cuts.push(z)
      for (let k = 0; k < cuts.length - 1; k++) { const l = cuts[k] + gap, e = cuts[k + 1] - gap, t = b.jit(tones[Math.floor(b.rand() * tones.length)], vary); if (e > l) b.quad(m(l, a + gap, 0), m(e, a + gap, 0), m(max(min(e, h1), l), c - gap, 0), m(min(max(l, -h1), e), c - gap, 0), t) } }
  }
}
// A plain moulded band round an arch, with its foot stones: 5 triangles a step.
export function archivolt(b, m, r, t, spring, color, { h = 0.07, n = 10, foot = true } = {}) {
  const N = b.level === 2 ? n : 5, Q = (i, q, o) => { const a = pi - (pi * i) / N; return m(cos(a) * q, spring + sin(a) * q, o) }
  for (let i = 0; i < N; i++) { b.quad(Q(i, r, h), Q(i + 1, r, h), Q(i + 1, r + t, h), Q(i, r + t, h), color); if (b.level === 2) b.quad(Q(i, r + t, h), Q(i + 1, r + t, h), Q(i + 1, r + t, 0), Q(i, r + t, 0), dim(color, 0.85)) }
  if (foot) for (const s of [-1, 1]) bar(b, m, s > 0 ? r - 0.03 : -r - t, spring - t * 0.38, s > 0 ? r + t : -r + 0.03, spring - t * 0.38, t * 0.77, h + t * 0.2, color)
}
// Half columns on the pillars of a front, feet at v = y. style: 'doric' (round cushion), 'ionic' (scrolls). fluted: grooves in the shade. About 45 triangles.
export function piersFront(b, m, us, { y = 0, high, r = 0.3, style = 'doric', stone = S.luna, white = stone, fluted = true, plinth = 0, dado = S.ivory, h = 0 } = {}) {
  for (const u of us) on(b, m, u, y, h, () => {
    if (plinth) b.box(0, 0, r * 0.6, r * 3, plinth, r * 1.6, dado, b.level ? 'flrt' : 'f')
    b.at(0, plinth, 0, () => halfColumn(b, { h: high - plinth, r, style, stone: b.jit(stone, b.level ? 0.03 : 0), white, fluted }))
  })
}
export function halfColumn(b, { h, r, style = 'doric', stone = S.luna, white = stone, fluted = true } = {}) {
  const t = r * 0.86, cap = r * (style === 'ionic' ? 1.1 : 0.95), base = r * 0.75, a0 = -pi / 2, a1 = pi / 2
  if (!b.level) { b.lathe([[r, 0], [t, h - cap], [t * 1.5, h]], 2, [stone, white], a0, a1); return }
  const n = b.level === 2 ? (fluted ? 8 : 5) : 4, H = h - cap
  b.lathe([[r * 1.35, 0, 0.75], [r * 1.35, base * 0.55], [r * 1.05, base, 0.8]], b.level === 2 ? 4 : 3, white, a0, a1)
  const P = (i, q, y) => { const a = a0 + (pi * i) / n, k = fluted && i % 2 ? 0.9 : 1; return [sin(a) * q * k, y, cos(a) * q * k] }, k = (i) => (fluted && i % 2 ? 0.68 : 1)
  for (let i = 0; i < n; i++) b.quad(P(i, r, base), P(i + 1, r, base), P(i + 1, t, H), P(i, t, H), stone, k(i), k(i + 1), k(i + 1), k(i))
  b.at(0, H, 0, () => {
    b.lathe([[t * 1.05, 0, 0.7], [t * 1.45, cap * 0.62]], 4, white, a0, a1)
    if (style === 'ionic' && b.level === 2) for (const s of [-1, 1]) b.at(s * r * 1.12, cap * 0.32, r * 0.95, () => volute(b, r * 0.42, white))
    b.box(0, cap * 0.62, t * 0.8, t * 3.1, cap * 0.38, t * 1.6, white, 'flrd')
  })
}
const volute = (b, r, c, n = 5) => { for (let i = 0; i < n; i++) { const a = (i * tau) / n, q = ((i + 1) * tau) / n; b.tri([0, 0, r * 0.35], [cos(a) * r, sin(a) * r, 0], [cos(q) * r, sin(q) * r, 0], i % 2 ? c : dim(c, 0.72)) } }
// Three-barred blocks and the fields between them, on the frieze of a beam: y its foot, high its height, h how far the frieze stands out. step: from block to block. metopes: 'skull', 'plate', 'shield' by turns.
export function doricFrieze(b, m, u0, u1, y, high, { step = 0.84, metopes = ['skull', 'plate'], stone = S.ivory, relief = S.luna, gold = S.gilt, field = null, h = 0.02, wide = step * 0.36 } = {}) {
  if (b.level < 2) return
  const n = max(1, round((u1 - u0) / step)), w = (u1 - u0) / n
  for (let i = 0; i <= n; i++) {
    const u = u0 + i * w
    pane(b, m, u - wide / 2, u + wide / 2, y, y + high, h + 0.06, stone); for (const s of [-1, 1]) { const q = [m(u + s * wide / 2, y, h), m(u + s * wide / 2, y, h + 0.06), m(u + s * wide / 2, y + high, h + 0.06), m(u + s * wide / 2, y + high, h)]; b.quad(...(s < 0 ? q : q.reverse()), dim(stone, 0.75)); pane(b, m, u + s * wide * 0.17 - 0.022, u + s * wide * 0.17 + 0.022, y + 0.03, y + high * 0.86, h + 0.075, dim(stone, 0.5)) }
    if (i === n) break
    const c = u + w / 2, v = y + high / 2, k = min(high, w - wide) * 0.42, what = metopes[i % metopes.length], P = (a, q, o) => m(c + a * k, v + q * k, h + o)
    if (field) pane(b, m, u + wide / 2, u + w - wide / 2, y, y + high, h + 0.012, field)
    if (what === 'skull') { b.quad(P(-0.2, -0.95, 0.06), P(0.2, -0.95, 0.06), P(0.45, 0.5, 0.08), P(-0.45, 0.5, 0.08), relief); for (const s of [-1, 1]) { const t = [P(s * 0.42, 0.2, 0.06), P(s * 1.05, 0.95, 0.05), P(s * 0.4, 0.55, 0.06)]; b.tri(...(s > 0 ? t : t.reverse()), relief); const e = [P(s * 0.08, 0.02, 0.09), P(s * 0.34, 0.1, 0.09), P(s * 0.16, 0.32, 0.09)]; b.tri(...(s > 0 ? e : e.reverse()), 0x7a5238) } }
    else { const N = 6, col = what === 'shield' ? gold : relief; for (let j = 0; j < N; j++) { const a = (j * tau) / N, q = ((j + 1) * tau) / N; b.tri(P(0, 0, 0.1), P(cos(a) * 0.85, sin(a) * 0.85, 0.03), P(cos(q) * 0.85, sin(q) * 0.85, 0.03), j % 2 ? col : dim(col, 0.8)) } }
  }
}
// The vault over one bay of a walk: two round tunnels crossing. x0..x1, z0..z1, its foot at y, `rise` high. 48 triangles.
export function groin(b, x0, x1, z0, z1, y, rise, color, { n = 6, rib = null } = {}) {
  const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2, N = b.level === 2 ? n : 4
  if (!b.level) return b.quad([x0, y + rise * 0.8, z0], [x1, y + rise * 0.8, z0], [x1, y + rise * 0.8, z1], [x0, y + rise * 0.8, z1], color)
  for (let i = 0; i < N; i++) {
    const t = -cos((pi * i) / N), q = -cos((pi * (i + 1)) / N), h = (v) => y + rise * sqrt(max(0, 1 - v * v)), k = 0.72 + 0.28 * abs((t + q) / 2), c = b.jit(color, 0.03)
    for (const s of [-1, 1]) {
      const a = [[X + t * w, h(t), Z + s * d], [X + q * w, h(q), Z + s * d], [X + q * w, h(q), Z + s * abs(q) * d], [X + t * w, h(t), Z + s * abs(t) * d]], e = [[X + s * w, h(t), Z + t * d], [X + s * abs(t) * w, h(t), Z + t * d], [X + s * abs(q) * w, h(q), Z + q * d], [X + s * w, h(q), Z + q * d]]
      b.quad(...(s < 0 ? a : a.reverse()), c, k, k, k, k); b.quad(...(s < 0 ? e.reverse() : e), dim(c, 0.93), k, k, k, k)
    }
  }
  if (rib) for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const t = -cos((pi * i) / N), q = -cos((pi * (i + 1)) / N), h = (v) => y + rise * sqrt(max(0, 1 - v * v)) - 0.03; b.quad([X + t * w - 0.07, h(t), Z + s * t * d], [X + q * w - 0.07, h(q), Z + s * q * d], [X + q * w + 0.07, h(q), Z + s * q * d], [X + t * w + 0.07, h(t), Z + s * t * d], rib) }
}

// ---------------------------------------------------------------------------------------------- shops
// A row of shops under one tunnel vault each, facing +z. cells: [{ x, w (clear width), open: [half, high] of the doorway or null for a wall, through: the same in the back wall, loft: true }]. z0 the back wall's face, z1 the front.
// y the floor, high to the crown of the vault; `t` thickness of the front. floor of a cell: its own colour. The loft hangs at 0.59 of `high` (loft: a number sets its height). fit(cell) draws what stands in it, in place (origin: the middle of the threshold, +z the street).
export function shopRow(b, { cells, z0, z1, y = 0, high = 5.2, stone = S.tufa, front = S.travertine, plaster = 0xe8c795, dado = 0x9c3a2c, floor = 0xb99468, vault = plaster, t = 0.35, top = high, wood = C.wood, fit = () => {} } = {}) {
  const f = K.faceTo(0, z1, 0)
  for (const [i, cell] of cells.entries()) {
    const { x, w, open, through, loft, floor: ground = floor } = cell, l = x - w / 2, r = x + w / 2, a = i ? (cells[i - 1].x + cells[i - 1].w / 2 + l) / 2 : cell.from ?? l, c = i < cells.length - 1 ? (cells[i + 1].x - cells[i + 1].w / 2 + r) / 2 : cell.to ?? r
    const holes = open ? [[x - open[0], x + open[0], y, y + open[1]]] : [], light = loft && open && open[1] < high - 1.4 ? [[x - 0.55, x + 0.55, y + open[1] + 0.55, y + open[1] + 1.2]] : []
    skin(b, f, a, c, y, y + top, front, { holes: [...holes, ...(b.level ? light : [])], du: b.level ? 1.8 : 99, dv: b.level ? 1.8 : 99, vary: b.level ? 0.04 : 0 })
    if (!b.level) { if (open) pane(b, f, x - open[0], x + open[0], y, y + open[1], -0.25, 0x5a3222); continue }
    if (!open) continue
    const m = K.faceTo(x, z1, 0, y), [h, H] = open
    for (const s of [-1, 1]) { const q = [m(s * h, 0, -t), m(s * h, 0, 0), m(s * h, H, 0), m(s * h, H, -t)]; b.quad(...(s > 0 ? q : q.reverse()), dim(front, 0.85)); bar(b, m, s * (h + 0.11), 0, s * (h + 0.11), H, 0.22, 0.07, S.ivory) }
    b.quad(m(-h, H, -t), m(h, H, -t), m(h, H, 0), m(-h, H, 0), dim(front, 0.6)); bar(b, m, -h - 0.28, H + 0.16, h + 0.28, H + 0.16, 0.32, 0.11, S.ivory)
    for (const [p, q, v0, v1] of light) { pane(b, m, p - x, q - x, v0 - y, v1 - y, -0.2, 0x5a3222); for (let k = 0; k < 4; k++) pane(b, m, p - x + 0.1 + k * 0.27, p - x + 0.17 + k * 0.27, v0 - y, v1 - y, -0.1, wood); bar(b, m, p - x - 0.1, v0 - y - 0.06, q - x + 0.1, v0 - y - 0.06, 0.12, 0.08, S.ivory) }
    // within: sides, back, tunnel vault, floor
    const R = w / 2, sp = high - min(R, 1.5), rise = high - sp, d = z1 - t - z0, zm = (z1 - t + z0) / 2
    for (const s of [-1, 1]) { const q = K.faceTo(x + s * R, zm, -s * pi / 2, y); pane(b, q, -d / 2, d / 2, 0, 1.15, 0, dado); pane(b, q, -d / 2, d / 2, 1.15, sp, 0, plaster, 0.95, 0.95, 0.8, 0.8); pane(b, q, -d / 2, d / 2, 1.1, 1.2, 0.02, S.gilt) }
    const bk = K.faceTo(x, z0, 0, y), hs = through ? [[-through[0], through[0], 0, through[1]]] : []
    skin(b, bk, -R, R, 0, 1.15, dado, { holes: hs, du: 9, vary: 0 }); skin(b, bk, -R, R, 1.15, sp, plaster, { holes: hs, du: 9, dv: 9, vary: 0 })
    const N = 6; for (let k = 0; k < N; k++) { const A = pi - (pi * k) / N, B = pi - (pi * (k + 1)) / N, p = [cos(A) * R, sp + sin(A) * rise], q = [cos(B) * R, sp + sin(B) * rise]; b.tri(bk(0, sp, 0), bk(q[0], q[1], 0), bk(p[0], p[1], 0), plaster, 0.8, 0.8, 0.8); b.quad([x + p[0], y + p[1], z0], [x + q[0], y + q[1], z0], [x + q[0], y + q[1], z1 - t], [x + p[0], y + p[1], z1 - t], vault, 0.72, 0.72, 0.85, 0.85) }
    pane(b, turned(f, t), -r, -l, y + H, y + high, 0, plaster)
    K.slab(b, l, r, z0, z1, y, ground)
    if (loft) { const v = typeof loft === 'number' ? loft : high * 0.59, n = round(v / 0.4), e = z0 + d * 0.45, lx = x + R - 0.54; b.box(x, y + v, (z0 + e) / 2, w, 0.16, e - z0, wood, 'ftd'); b.box(x, y + v + 0.75, e - 0.05, w, 0.09, 0.09, wood, 'fbtd'); for (const u of [-0.55, 0.15]) b.box(x + u * R, y + v + 0.16, e - 0.05, 0.08, 0.6, 0.08, wood, 'flr'); for (const s of [-1, 1]) b.limb([lx + s * 0.17, y, e + 0.75], [lx + s * 0.17, y + v + 0.3, e + 0.05], 0.035, 0.035, wood, 3, false); for (let k = 1; k < n; k++) b.box(lx, y + (k * v) / n, e + 0.75 - (k * 0.7) / n, 0.34, 0.05, 0.05, wood, 'f') }
    b.at(x, y, z1, () => fit(cell))
  }
}

// ---------------------------------------------------------------------------------------------- the hall
// Rows of whole columns. spots: [[x, z, turn?], ...], y the floor. stone: a name in STONE (mottled with its vein) or a colour. style: 'ionic', 'corinthian'. mottle: rows of patches up the shaft; patch: how far they leave the shaft's own tone (0 to 1); sides: of the shaft, its base and cushion follow. 110 to 150 triangles each.
export function colonnade(b, spots, { y = 0, h, r, style = 'ionic', stone = S.luna, white = S.luna, much = 0.8, mottle = 4, patch = 0.4, sides = 10, plinth = true } = {}) {
  for (const [x, z, turn = 0] of spots) b.at(x, y, z, () => hallColumn(b, { h, r, style, stone, white, much, mottle, patch, sides, plinth }), turn)
}
export function hallColumn(b, { h, r, style = 'ionic', stone = S.luna, white = S.luna, much = 0.8, mottle = 4, patch = 0.4, sides = 10, plinth = true } = {}) {
  const t = r * 0.87, base = r * 1.05, cap = style === 'ionic' ? r * 1.15 : r * 2.2, H = h - cap, tone = () => (typeof stone === 'string' ? marbled(b, stone, much, 0.05) : b.jit(stone, 0.04)), own = tone(), round2 = max(6, round(sides * 0.75))
  if (!b.level) return b.lathe([[r, 0], [t, H], [t * 1.6, h]], 4, [tone(), white], 0, tau, pi / 4)
  if (plinth) b.box(0, 0, 0, r * 2.7, base * 0.32, r * 2.7, white)
  b.lathe([[r * 1.32, base * 0.32, 0.75], [r * 1.3, base * 0.62], [r * 1.06, base, 0.75]], round2, white)
  const N = b.level === 2 ? sides : 6, M = b.level === 2 ? mottle : 1, R = (k) => r + (t - r) * k ** 1.4, P = (i, k) => { const a = (i * tau) / N; return [sin(a) * R(k), base + (H - base) * k, cos(a) * R(k)] }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) b.quad(P(i, j / M), P(i + 1, j / M), P(i + 1, (j + 1) / M), P(i, (j + 1) / M), mix(own, tone(), patch))
  b.at(0, H, 0, () => (style === 'ionic' ? scrolls(b, t, cap, white, round2) : K.capital(b, t, cap, white, white, false, true)))
}
// A light Ionic capital looking +z and -z: cushion, four scrolls on two rolls, slab. 66 triangles.
export function scrolls(b, r, h, white = S.luna, sides = 7) {
  b.lathe([[r * 1.02, 0, 0.7], [r * 1.3, h * 0.55]], sides, dim(white, 0.85))
  const q = r * 0.56, z = r * 1.12
  for (const s of [-1, 1]) {
    for (const e of [0, pi]) b.at(s * r * 1.22, h * 0.36, 0, () => b.at(0, 0, z, () => volute(b, q, white)), e)
    b.at(s * r * 1.22, h * 0.36, -z, () => b.lathe([[q, 0], [q, 2 * z]], 6, dim(white, 0.92), 0, tau), 0, 1, pi / 2)
  }
  b.box(0, h * 0.68, 0, r * 3.1, h * 0.32, r * 2.5, white, 'fblrd')
}
// A beam seen from both sides, resting on a row of columns along x: two faces and the underside. front, back: options of K.beam for each face.
export function beamBoth(b, x0, x1, z, y, high, thick, { front = {}, back = {}, under = S.shade } = {}) {
  K.beam(b, K.faceTo(0, z + thick / 2, 0), x0, x1, y, high, { plain: true, step: 4, ...front }); K.beam(b, K.faceTo(0, z - thick / 2, pi), -x1, -x0, y, high, { plain: true, step: 4, ...back })
  pane(b, K.under(0, y, z), x0, x1, -thick / 2, thick / 2, 0, under)
}
// The low marble screen of a gallery: slab, lattice and handrail between posts at us. Finished on both sides; both: the lattice on the inner side too, painted flat.
export function rail(b, m, us, y, high, { stone = S.luna, field = 0x9c5a4a, post = 0.42, lattice = S.ivory, thick = 0.2, both = false } = {}) {
  const back = turned(m, thick)
  for (let i = 0; i < us.length - 1; i++) { const a = us[i] + post / 2, c = us[i + 1] - post / 2, w = c - a, M = b.level === 2 ? max(1, round(w / 1.2)) : 1
    pane(b, m, a, c, y, y + high - 0.12, -0.06, field); pane(b, back, -c, -a, y, y + high - 0.12, -0.06, field)
    if (b.level === 2) for (let k = 0; k < M; k++) { const p = a + (w * k) / M, q = p + w / M; bar(b, m, p, y + 0.08, q, y + high - 0.2, 0.07, 0, lattice, -0.06); bar(b, m, p, y + high - 0.2, q, y + 0.08, 0.07, 0.005, lattice, -0.06); if (both) for (const [f, g, h] of [[0.08, high - 0.2, -0.03], [high - 0.2, 0.08, -0.025]]) b.quad(back(-q, y + g - 0.045, h), back(-p, y + f - 0.045, h), back(-p, y + f + 0.045, h), back(-q, y + g + 0.045, h), lattice) }
  }
  bar(b, m, us[0], y + high - 0.06, us.at(-1), y + high - 0.06, 0.12, 0.05, stone, -thick - 0.05); pane(b, back, -us.at(-1), -us[0], y + high - 0.12, y + high, 0.05, stone)
  for (const u of us) on(b, m, u, y, -thick / 2, () => b.box(0, 0, 0, post, high, thick + 0.16, stone, 'fblr'))
}
// Windows high in a wall, one or a pair at each of us, with a carved pilaster between the bays (posts). side: 'in' or 'out', for the colour of the grille; the glass is dark. For daylight indoors draw the same holes with `daylight` in a piece that is shown by day only. Leaves the wall itself to `skin`: holes are the list it returns.
export function windowHoles(us, v0, v1, { w = 0.95, pair = true, gap = 0.3 } = {}) { return us.flatMap((u) => (pair ? [-1, 1].map((s) => u + (s * (w + gap)) / 2) : [u]).map((c) => [c - w / 2, c + w / 2, v0, v1])) }
export function highWindows(b, m, holes, { side = 'out', deep = 0.22, frame = S.ivory, glass = 0x4d6a74, grid = side === 'in' ? 0xb9925a : 0xd9c39a, cols = 2, rows = 3 } = {}) {
  for (const [a, c, v0, v1] of holes) {
    pane(b, m, a, c, v0, v1, -deep, glass); if (!b.level) continue
    for (let i = 1; i < cols; i++) pane(b, m, a + ((c - a) * i) / cols - 0.03, a + ((c - a) * i) / cols + 0.03, v0, v1, -deep + 0.07, grid); for (let i = 1; i < rows; i++) pane(b, m, a, c, v0 + ((v1 - v0) * i) / rows - 0.03, v0 + ((v1 - v0) * i) / rows + 0.03, -deep + 0.075, grid)
    b.quad(m(a, v0, 0), m(c, v0, 0), m(c, v0, -deep), m(a, v0, -deep), frame); b.quad(m(a, v0, 0), m(a, v0, -deep), m(a, v1, -deep), m(a, v1, 0), dim(frame, 0.8)); b.quad(m(c, v0, -deep), m(c, v0, 0), m(c, v1, 0), m(c, v1, -deep), dim(frame, 0.8)); b.quad(m(a, v1, -deep), m(c, v1, -deep), m(c, v1, 0), m(a, v1, 0), dim(frame, 0.6))
    bar(b, m, a - 0.1, v0 - 0.07, c + 0.1, v0 - 0.07, 0.14, 0.08, frame)
  }
}
// The same windows laid on a whole wall, frame, glass and one cross: 8 triangles each, for long rows far from the eye.
export function flatWindows(b, m, holes, { side = 'out', frame = S.ivory, glass = 0x4d6a74, grid = side === 'in' ? 0xb9925a : 0xd9c39a, t = 0.11 } = {}) {
  for (const [a, c, v0, v1] of holes) {
    if (b.level) pane(b, m, a - t, c + t, v0 - t * 1.3, v1 + t, 0.04, frame); pane(b, m, a, c, v0, v1, 0.065, glass); if (!b.level) continue
    const u = (a + c) / 2, v = v0 + (v1 - v0) * 0.55; pane(b, m, u - 0.035, u + 0.035, v0, v1, 0.13, grid); pane(b, m, a, c, v - 0.035, v + 0.035, 0.135, grid)
  }
}
// Bright panes just over the glass of such windows, as seen from inside: for the piece named in the plan's `sun` (unlit, day only). h: 0.095 over flatWindows, 0.03 - deep over highWindows.
export function daylight(b, m, holes, { h = 0.095, color = 0xeef4ea } = {}) { for (const [a, c, v0, v1] of holes) pane(b, m, a, c, v0, v1, h, color) }
// A pilaster with a climbing plant carved on it, for the wall between high windows.
export function leafPilaster(b, m, u, v0, v1, w, { stone = S.luna, leaf = 0xb98a4e, h = 0.09 } = {}) { // leaf: null leaves it plain
  bar(b, m, u, v0, u, v1, w, h, stone); bar(b, m, u - w * 0.62, v1 - 0.09, u + w * 0.62, v1 - 0.09, 0.18, h + 0.05, stone); if (b.level < 2 || !leaf) return
  const n = max(2, round((v1 - v0 - 0.4) / 0.55)), s = (v1 - v0 - 0.4) / n
  for (let i = 0; i < n; i++) { const y = v0 + 0.12 + i * s; for (const e of [-1, 1]) { const t = [m(u, y, h + 0.02), m(u + e * w * 0.38, y + s * 0.45, h + 0.02), m(u, y + s * 0.8, h + 0.02)]; b.tri(...(e > 0 ? t : t.reverse()), e > 0 ? leaf : dim(leaf, 0.75)) } }
}

// ---------------------------------------------------------------------------------------------- roofs
// A tiled roof with its ridge along x, over x0..x1 and z0..z1; eave and ridge heights. Tile strips from K.ribRoof. gables: 'l', 'r' ends closed with a plain gable wall of that colour, `out` the overhang.
export function saddle(b, x0, x1, z0, z1, eave, ridge, { out = 0.5, end = 0.25, gables = '', wall = S.travertine, wood = C.wood, pitch, rows, edge = S.ivory } = {}) {
  const Z = (z0 + z1) / 2, half = (z1 - z0) / 2, k = (ridge - eave) / half, X0 = x0 - end, X1 = x1 + end, low = eave - k * out
  for (const s of [1, -1]) { K.ribRoof(b, (u, q, h) => [s > 0 ? X0 + u * (X1 - X0) : X1 - u * (X1 - X0), low + (ridge - low) * q + h + 0.06, Z + s * (half + out) * (1 - q)], X1 - X0, { pitch, rows }); if (b.level) { const q = [[X0, low, Z + s * (half + out)], [X1, low, Z + s * (half + out)], [X1, ridge, Z], [X0, ridge, Z]]; b.quad(...(s > 0 ? q : q.reverse()), 0x7d3520) } const e = K.faceTo(0, Z + s * (half + out), s > 0 ? 0 : pi); pane(b, e, s > 0 ? X0 : -X1, s > 0 ? X1 : -X0, low - 0.16, low + 0.12, 0, edge); if (b.level) { const a = Z + s * half, c = Z + s * (half + out), q = [[X0, eave - 0.05, a], [X1, eave - 0.05, a], [X1, low - 0.16, c], [X0, low - 0.16, c]]; b.quad(...(s > 0 ? q : q.reverse()), wood) } }
  for (const [e, x, s] of [['l', X0, -1], ['r', X1, 1]]) {
    const m = K.faceTo(x, Z, s * pi / 2); for (const t of [-1, 1]) bar(b, m, t * (half + out), low + 0.02, 0, ridge + 0.02, 0.3, 0.05, edge, -0.3)
    if (gables.includes(e)) { const g = K.faceTo(s < 0 ? x0 : x1, Z, s * pi / 2); b.tri(g(-half, eave, 0), g(half, eave, 0), g(0, ridge, 0), wall) }
  }
  b.box((X0 + X1) / 2, ridge + 0.02, Z, X1 - X0, 0.2, 0.32, 0xc55230, 'fblrt')
}
// One slope along x from the low edge z0 (height low) to the high edge z1 (height high). z0 > z1: it falls towards +z.
export function shed(b, x0, x1, z0, z1, low, high, { pitch, rows } = {}) { const s = z0 > z1; K.ribRoof(b, (u, q, h) => [s ? x0 + u * (x1 - x0) : x1 - u * (x1 - x0), low + (high - low) * q + h, z0 + (z1 - z0) * q], x1 - x0, { pitch, rows }); if (b.level) { const q = [[x0, low - 0.04, z0], [x1, low - 0.04, z0], [x1, high - 0.04, z1], [x0, high - 0.04, z1]]; b.quad(...(s ? q : q.reverse()), 0x7d3520) } } // a dark bed, so that no light shows between the courses
// What you see looking up: open trusses at xs across z0..z1 (tie beam at y, `rise` to the ridge), purlins, and painted boards between. x0, x1: the length covered. About 44 triangles a truss.
export function trusses(b, xs, z0, z1, y, rise, { x0 = xs[0], x1 = xs.at(-1), wood = 0x9a4f30, pale = 0xd9a05c, boards = [0x2f5570, 0x3a6684], star = S.gilt, thick = 0.3, brackets = true } = {}) {
  const Z = (z0 + z1) / 2, half = (z1 - z0) / 2, n = max(1, round((x1 - x0) / 2.1)), up = (t) => y + 0.35 + rise * (1 - t)
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = x0 + ((x1 - x0) * i) / n, c = a + (x1 - x0) / n, t = j / 3, q = (j + 1) / 3, p = [[a, up(t), Z + s * half * t], [c, up(t), Z + s * half * t], [c, up(q), Z + s * half * q], [a, up(q), Z + s * half * q]]; b.quad(...(s > 0 ? p : p.reverse()), boards[(i + j) % 2])
    if (star) { const X = (a + c) / 2, T = (t + q) / 2, g = 0.17, P = (dx, dt) => [X + dx, up(T + dt / half) - 0.03, Z + s * half * (T + dt / half)], d = [P(g, 0), P(0, g), P(-g, 0), P(0, -g)]; b.quad(...(s > 0 ? d.reverse() : d), star) } }
  for (const s of [-1, 1]) for (const t of [0.34, 0.68]) b.box((x0 + x1) / 2, up(t) - 0.2, Z + s * half * t, x1 - x0, 0.18, 0.18, wood, 'fbd')
  for (const x of xs) {
    const c = b.jit(wood, 0.05); b.box(x, y, Z, thick, 0.36, z1 - z0, c, 'lrd'); b.box(x, y + 0.05, Z, thick + 0.03, 0.08, z1 - z0, pale, 'lr'); b.box(x, y + 0.36, Z, thick * 0.8, rise - 0.3, thick * 0.8, c, 'fblr')
    for (const s of [-1, 1]) { for (const [p, q, w] of [[[y + 0.36, half], [up(0) - 0.25, 0], 0.26], [[y + 0.5, 0.1], [up(0.5) - 0.28, half * 0.5], 0.2]]) for (const e of [-1, 1]) { const m = K.faceTo(x + (e * thick * 0.7) / 2, Z, e * pi / 2); bar(b, m, -e * s * p[1], p[0], -e * s * q[1], q[0], w, 0, c, -thick * 0.6) }
      if (brackets) b.box(x, y - 0.34, Z + s * (half - 0.25), thick, 0.34, 0.5, pale, 'fblrd') }
  }
}

// ---------------------------------------------------------------------------------------------- floors
// Big coloured slabs in frames: nx by nz fields between x0..x1, z0..z1 at height y. bands: colour (or name) of the strips between, fields(i, j): [field, heart or null, 'square' | 'lozenge' | 'round'].
export function slabs(b, { x0, x1, z0, z1, y = 0, nx, nz, band = 'giallo', wide = 0.3, fields, much = 0.5 } = {}) {
  const c = (q, k = much) => (typeof q === 'string' ? marbled(b, q, k, 0.05) : b.jit(q, 0.05)), w = (x1 - x0) / nx, d = (z1 - z0) / nz
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const X = x0 + i * w, Z = z0 + j * d, mx = X + w / 2, mz = Z + d / 2, e = wide / 2, [field, heart, shape = 'square'] = fields(i, j)
    K.slab(b, X, X + w, Z, Z + e, y, c(band)); K.slab(b, X, X + w, Z + d - e, Z + d, y, c(band)); K.slab(b, X, X + e, Z + e, Z + d - e, y, c(band)); K.slab(b, X + w - e, X + w, Z + e, Z + d - e, y, c(band))
    const m = max(1, round((w - wide) / 1.4)), n = max(1, round((d - wide) / 1.4)); for (let p = 0; p < m; p++) for (let q = 0; q < n; q++) K.slab(b, X + e + ((w - wide) * p) / m, X + e + ((w - wide) * (p + 1)) / m, Z + e + ((d - wide) * q) / n, Z + e + ((d - wide) * (q + 1)) / n, y, c(field))
    if (!heart) continue
    const g = min(w, d) * 0.3, N = shape === 'round' ? 10 : 4, col = c(heart), P = (k) => { const a = ((k + (shape === 'square' ? 0.5 : 0)) * tau) / N, r = shape === 'square' ? g * 1.25 : g; return [mx + sin(a) * r, y + 0.022, mz + cos(a) * r] }
    for (let k = 0; k < N; k++) b.tri([mx, y + 0.022, mz], P(k), P(k + 1), col)
  }
}
// A flight of steps in front of a floor at height y, falling along a map's h: n risers, from u0 to u1. m: the wall the floor ends at (v = 0 the ground). ends: 'l', 'r' closed.
export function flight(b, m, u0, u1, y, n, tread, { stone = S.travertine, from = 0, ends = 'lr', long = 3 } = {}) {
  for (let i = 0; i < n; i++) { const v = y - (y * i) / n, o = from + i * tread, w = v - y / n, k = b.level === 2 ? max(1, round((u1 - u0) / long)) : 1
    for (let j = 0; j < k; j++) { const a = u0 + ((u1 - u0) * j) / k, c = a + (u1 - u0) / k, q = b.jit(stone, b.level ? 0.05 : 0); pane(b, m, a, c, w, v, o, dim(q, 0.86)); if (i < n - 1) b.quad(m(a, w, o + tread), m(c, w, o + tread), m(c, w, o), m(a, w, o), q) }
    for (const e of ends) { const u = e === 'l' ? u0 : u1, q = [m(u, 0, from - 0.01), m(u, 0, o), m(u, v, o), m(u, v, from - 0.01)]; if (b.level) b.quad(...(e === 'l' ? q : q.reverse()), dim(stone, 0.8)) } }
}
