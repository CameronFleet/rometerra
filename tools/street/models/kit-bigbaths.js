// Five great baths of the emperors' city, each as one piece on its own lot, front to +z: what is seen from outside and from above.
// Their rooms are the game's own (thermae.js); kit-bigbaths.js says when which of the two is drawn. Every column, statue and pier
// before a front wall stands where the old front had one, and the gate is as wide as the old one's, because he walks between them.
// Lots, ways and walls in metres. Sources, and what is guessed: sources/baths.md
import { P, C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as W from '../kit/baths.js'
import { cypress } from '../kit/villa.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round, hypot } = Math, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const { STONE: S, faceTo, pane } = K, near = (b) => b.level === 2
const WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, TILE = 0xd2643a, TILES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], DARK = 0x5a3020, BRONZE = S.bronze, GRASS = 0x9aae62, SAND = 0xe3c48f
const put = (b, m, u, v, h, fn, s = 1) => K.on(b, m, u, v, h, () => b.at(0, 0, 0, fn, 0, s))
// ---------------------------------------------------------------- walls
// An arched opening or niche: dark and barred like a window, or a painted niche. v its foot, s where the arch springs, r half its width.
function arch(b, m, u, v, s, r, { back = DARK, ring = WHITE, bars = true, glow = 0.9, h = 0.05, other } = {}) {
  const n = near(b) ? (b.lite ? 6 : 8) : 4, q = (a, R, o) => m(u - cos(a) * R, s + sin(a) * R, o)
  if (!b.level) return b.lit(glow, () => pane(b, m, u - r, u + r, v, s + r * 0.8, h, back))
  b.lit(glow, () => { if (s > v) pane(b, m, u - r, u + r, v, s, h, back, 1.1, 1.1, 0.9, 0.9); for (const i of range(n)) b.tri(m(u, s, h), q(((i + 1) * pi) / n, r, h), q((i * pi) / n, r, h), back, 0.9, 0.75, 0.75) })
  const t = 0.18 + r * 0.13, c = near(b) ? (b.lite ? 5 : 2 * n - 1) : 4
  for (const i of range(c)) b.quad(q((i * pi) / c, r, h + 0.08), q(((i + 1) * pi) / c, r, h + 0.08), q(((i + 1) * pi) / c, r + t, h + 0.08), q((i * pi) / c, r + t, h + 0.08), other && i % 2 ? other : ring)
  if (s > v) for (const e of both) pane(b, m, u + (e > 0 ? r : -r - t), u + (e > 0 ? r + t : -r), v, s, h + 0.08, ring)
  if (!near(b) || !bars) return
  for (const e of [-0.34, 0.34]) pane(b, m, u + e * r - 0.09 - r * 0.02, u + e * r + 0.09 + r * 0.02, v, s + r * 0.92, h + 0.05, ring)
  for (const k of range(b.lite ? 1 : round((s - v) / 1.6) + 2)) { const y = min(v + 1.1 + k * 1.6, s + r * 0.6), w = y > s ? r * Math.sqrt(1 - ((y - s) / r) ** 2) : r; pane(b, m, u - w, u + w, y - 0.06, y + 0.06, h + 0.03, BRONZE) }
}
// The great half-round window of the baths, two uprights in it. v its sill.
const semi = (b, m, u, v, r, o = {}) => arch(b, m, u, v, v, r, o)
// A cornice, or a string course.
const crown = (b, m, u0, u1, y, k = 1, color = WHITE, ends = 'lr') => near(b) ? K.run(b, m, u0, u1, [[0, y - 0.7 * k, 0.6], [0.28 * k, y - 0.62 * k], [0.32 * k, y - 0.22 * k], [0.62 * k, y - 0.14 * k], [0.62 * k, y], [-0.3, y + 0.05]], [SHADE, PALE, SHADE, color, color], { step: 90, ends }) : pane(b, m, u0, u1, y - 0.6 * k, y, 0.3 * k, color)
// A stretch of wall in bays: its colour, a dark foot, a crown, flat piers between the bays, and in each bay what `bay(i)` names:
// 'win' a tall window, 'semi' a half-round one, 'niche' a painted arch, 'panel' a sunk field, or nothing.
function wall(b, m, u0, u1, H, { y0 = 0, color, foot = 0x7a3a34, line = WHITE, n = 6, bay = () => 'niche', pier = WHITE, paint = [0x2f7480, 0xa8402f], k = 1, deep = 0, course = null, rad, low = 0 } = {}) {
  const N = near(b), w = (u1 - u0) / n
  if (deep) pane(b, m, u0, u1, -deep, y0, 0, dim(color, 0.8))
  if (N) K.skin(b, m, u0, u1, y0, H, color, { du: b.lite ? w : max(3, w / 2), dv: b.lite ? 5 : 2.6, vary: 0.045, foot: 0.85 }); else pane(b, m, u0, u1, y0, H, 0, color, 0.88, 0.88, 1, 1)
  if (foot) { pane(b, m, u0, u1, y0, y0 + 1.5, 0.05, foot, 0.8, 0.8, 1, 1); if (N) pane(b, m, u0, u1, y0 + 1.5, y0 + 1.72, 0.08, line) }
  if (N && course) for (let y = y0 + 3.4; y < H - 1.4; y += 2.6) pane(b, m, u0, u1, y, y + 0.2, 0.03, course)
  crown(b, m, u0, u1, H, k)
  const s = H - 1.1 * k - low
  if (b.level && pier) for (const i of range(n + 1)) { const u = u0 + w * i, t = 0.55 * k, a = max(u0, u - t), c = min(u1, u + t), s = H - 1.1 * k; pane(b, m, a, c, y0, s, 0.13, pier); if (N && !b.lite) { for (const [e, f] of [[a, 0], [c, 1]]) { const q = [m(e, y0, 0), m(e, y0, 0.13), m(e, s, 0.13), m(e, s, 0)]; b.quad(...(f ? q.reverse() : q), SHADE) } pane(b, m, a - 0.14, c + 0.14, s - 0.5, s + 0.35, 0.2, WHITE); pane(b, m, a - 0.12, c + 0.12, y0, y0 + 0.9, 0.18, WHITE) } }
  for (const i of range(n)) {
    const u = u0 + w * (i + 0.5), what = bay(i), R = rad || min(w * 0.3, (H - y0) * 0.26), c = paint[i % paint.length]
    if (what === 'win') arch(b, m, u, y0 + (H - y0) * 0.42, s - 0.5 - R * 0.75, R * 0.75)
    else if (what === 'semi') semi(b, m, u, s - 0.6 - R, R)
    else if (what === 'niche') { arch(b, m, u, y0 + 1.9, s - 0.5 - R, R, { back: c, bars: false, glow: 0 }) }
    else if (what === 'panel' && b.level) { pane(b, m, u - w * 0.32, u + w * 0.32, y0 + 2.3, s - 0.7, 0.05, WHITE); pane(b, m, u - w * 0.32 + 0.2, u + w * 0.32 - 0.2, y0 + 2.5, s - 0.9, 0.08, c) }
  }
}
// Four walls round a block, and which sides. each: { f, b, l, r } the options of that side.
function block(b, x0, x1, z0, z1, H, o = {}, sides = 'fblr') {
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2
  for (const k of sides) { const M = k === 'f' ? faceTo(x, z1, 0) : k === 'b' ? faceTo(x, z0, pi) : k === 'r' ? faceTo(x1, z, pi / 2) : faceTo(x0, z, -pi / 2), L = k === 'f' || k === 'b' ? w : d; wall(b, M, -L, L, H, { ...o, ...(o[k] || {}) }) }
}
// ---------------------------------------------------------------- roofs
const flat = (b, x0, x1, z0, z1, y, c) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
// A tiled slope from the eaves p-q up to r-s (r over p), all [x, y, z].
function slope(b, p, q, s, r, pitch = 2.8) {
  const l = (a, c, t) => a.map((v, i) => v + (c[i] - v) * t)
  if (!near(b)) return b.quad(p, q, s, r, TILE)
  K.ribRoof(b, (u, t, h) => { const o = l(l(p, q, u), l(r, s, u), t); return [o[0], o[1] + h, o[2]] }, hypot(q[0] - p[0], q[2] - p[2]), { pitch: b.lite ? 4.4 : pitch, rows: b.lite ? 1 : 2, rib: 0.34, high: 0.2 })
}
// A roof with a ridge over x0..x1, z0..z1, its eaves closed underneath.
function gabled(b, x0, x1, z0, z1, y, rise, { along = 'x', out = 0.7, hip = 0, color = PALE } = {}) {
  const X0 = x0 - out, X1 = x1 + out, Z0 = z0 - out, Z1 = z1 + out, Y = y + rise
  if (b.level) b.quad([X0, y, Z0], [X1, y, Z0], [X1, y, Z1], [X0, y, Z1], 0x8a5a3a)
  if (along === 'x') { const c = (z0 + z1) / 2, a = X0 + hip, e = X1 - hip; slope(b, [X0, y, Z1], [X1, y, Z1], [e, Y, c], [a, Y, c]); slope(b, [X1, y, Z0], [X0, y, Z0], [a, Y, c], [e, Y, c]); b.tri([X1, y, Z1], [X1, y, Z0], [e, Y, c], hip ? TILE : color); b.tri([X0, y, Z0], [X0, y, Z1], [a, Y, c], hip ? TILE : color) }
  else { const c = (x0 + x1) / 2, a = Z1 - hip, e = Z0 + hip; slope(b, [X1, y, Z1], [X1, y, Z0], [c, Y, e], [c, Y, a]); slope(b, [X0, y, Z0], [X0, y, Z1], [c, Y, a], [c, Y, e]); b.tri([X0, y, Z1], [X1, y, Z1], [c, Y, a], hip ? TILE : color); b.tri([X1, y, Z0], [X0, y, Z0], [c, Y, e], hip ? TILE : color) }
}
// A round-backed vault under tiles on walls that end at y: w wide, long along `along`, its ends closed, with the great window in them.
function vault(b, x, z, w, L, y, rise, { along = 'z', ends = 'fb', face = PALE, window = 0.66, rib = 6, tones = TILES } = {}) {
  const r = w / 2, n = near(b) ? 12 : b.level ? 8 : 6, m = near(b) ? max(2, round(L / rib)) : 1
  b.at(x, y, z, () => {
    const p = (i, t, o = 0) => { const a = (i * pi) / n; return [cos(a) * (r + o), sin(a) * (rise + o), t] }
    for (const j of range(m)) { const z0 = L / 2 - (L * j) / m, z1 = z0 - L / m; for (const i of range(n)) b.quad(p(i, z0), p(i, z1), p(i + 1, z1), p(i + 1, z0), near(b) ? b.jit(tones[(i * 3 + j) % 4], 0.05) : tones[2]); if (near(b)) for (const i of range(n)) { const q = z0 === L / 2 ? z0 : z0 + 0.35; b.quad(p(i, q, 0.22), p(i, z0 - 0.35, 0.22), p(i + 1, z0 - 0.35, 0.22), p(i + 1, q, 0.22), dim(tones[0], 1.06)) } }
    for (const k of ends) { const M = faceTo(0, (k === 'f' ? L : -L) / 2, k === 'f' ? 0 : pi), e = (a, R, h) => M(-cos(a) * r * R, sin(a) * rise * R, h)
      for (const i of range(n)) { const a = (i * pi) / n, c = ((i + 1) * pi) / n; b.tri(M(0, 0, 0.02), e(c, 1, 0.02), e(a, 1, 0.02), face); if (b.level) { b.quad(e(a, 0.9, 0.3), e(c, 0.9, 0.3), e(c, 1.05, 0.3), e(a, 1.05, 0.3), WHITE); if (near(b)) b.quad(e(a, 1.05, 0.3), e(c, 1.05, 0.3), e(c, 1.05, -0.3), e(a, 1.05, -0.3), WHITE) } }
      if (window) b.at(0, 0, 0, () => semi(b, M, 0, 0.4, r * window, { h: 0.12 }), 0, [1, (rise / r) * 1.02, 1]) }
  }, along === 'x' ? pi / 2 : 0)
}
// Three such vaults across one long one: the cold hall of the great baths. x, z its middle, L long, w wide.
function crossHall(b, x, z, L, w, H, rise, o = {}) {
  const { along = 'x', color, paint, bays = 3 } = o, turn = along === 'x' ? 0 : pi / 2, s = L / bays
  b.at(x, 0, z, () => {
    block(b, -L / 2, L / 2, -w / 2, w / 2, H, { color, foot: 0, pier: null, k: 1.2, bay: () => 0, n: bays, paint, y0: o.y0 || 0 })
    vault(b, 0, 0, w - 1, L, H, rise, { along: 'x', face: color })
    for (const i of range(bays)) vault(b, (i - (bays - 1) / 2) * s, 0, s - 2.6, w + 1.2, H, rise * 0.97, { face: PALE, rib: 5 })
    for (const i of range(bays + 1)) for (const e of both) { const u = (i - bays / 2) * s; b.box(u, o.y0 || 0, e * (w / 2 + 0.9), 1.9, H + rise * 0.42 - (o.y0 || 0), 2.4, near(b) ? b.jit(o.pier || PALE, 0.02) : o.pier || PALE, b.level ? 'fblr' : 'fb'); if (b.level) { b.box(u, H + rise * 0.42, e * (w / 2 + 0.9), 2.4, 0.5, 2.9, WHITE, 'fblrt'); b.at(u, H + rise * 0.42 + 0.5, e * (w / 2 + 0.9), () => b.lathe([[0.95, 0], [0.7, 0.9], [0, 1.9]], 4, S.gilt, 0, tau, pi / 4)) } }
  }, turn)
}
// A dome on its drum: r its radius over all, y where the drum ends, `steps` rings round its foot, ribs over it, an eye at the top.
function dome(b, x, z, r, y, rise, { from = 0, drum = PALE, foot, tones = TILES, rib = WHITE, ribs = 12, steps = 3, sides = 24, win = 8, band, bandColor, hole = 0.14, winR, from2 } = {}) {
  const N = near(b), n = N ? sides : b.level ? 12 : 8
  b.at(x, 0, z, () => {
    b.lathe([[r, from, 0.9], [r, y]], n, drum); if (foot && b.level) b.lathe([[r + 0.08, from], [r + 0.08, from + 1.5]], n, foot)
    if (band && b.level) for (const [y0, y1, c] of band) b.lathe([[r + 0.1, y0], [r + 0.1, y1]], n, c)
    b.lathe(b.level ? [[r, y - 0.9, 0.7], [r + 0.55, y - 0.5], [r + 0.75, y], [r * 0.9, y + 0.05]] : [[r + 0.5, y - 0.8], [r + 0.5, y], [r * 0.9, y]], n, WHITE)
    const w = r * 0.965, a1 = b.level ? steps : 0, up = rise * 0.075
    for (const i of range(a1)) b.lathe([[w - i * r * 0.05, y + i * up], [w - i * r * 0.05, y + (i + 1) * up], [w - (i + 1) * r * 0.05, y + (i + 1) * up]], n, [PALE, N ? tones[i % 4] : tones[2]])
    const R = w - a1 * r * 0.05, y1 = y + a1 * up, h = rise - a1 * up, m = N ? 6 : b.level ? 4 : 3, t0 = 0, t1 = Math.acos(hole), at = (j, o = 0) => { const t = t0 + ((t1 - t0) * j) / m; return [cos(t) * (R + o), y1 + (sin(t) / sin(t1)) * h + o * sin(t)] }
    for (const j of range(m)) b.lathe([at(j), at(j + 1)], n, N ? (tones.length ? tones[j % tones.length] : tones) : tones[2])
    if (b.level) for (const i of range(ribs)) b.at(0, 0, 0, () => { for (const j of range(m)) { const [p, q] = at(j, 0.3), [P, Q] = at(j + 1, 0.3), w0 = 0.42 * (1 - (0.5 * j) / m), w1 = 0.42 * (1 - (0.5 * (j + 1)) / m); b.quad([-w0, q, p], [w0, q, p], [w1, Q, P], [-w1, Q, P], rib); if (N) for (const e of both) { const o = [[e * w0, q - 0.35, p - 0.3], [e * w0, q, p], [e * w1, Q, P], [e * w1, Q - 0.35, P - 0.3]]; b.quad(...(e > 0 ? o.reverse() : o), dim(rib, 0.7)) } } }, (i * tau) / ribs + pi / ribs)
    const [e, f] = at(m); b.lit(1.2, () => b.lathe([[e, f + 0.02], [0, f + 0.02]], b.level ? 8 : 5, 0x6a3a26)); if (b.level) b.lathe([[e + 0.7, f - 0.2], [e + 0.6, f + 0.55], [e, f + 0.55], [e, f]], N ? 14 : 8, [BRONZE, S.gilt, BRONZE])
    if (win) for (const i of range(win)) { const M = K.arcOut(0, 0, r, (i * tau) / win), q = winR || min(r * 0.24, (y - from) * 0.3); if (!b.level && i % 2) continue; semi(b, M, 0, y - 1.7 - q, q, { h: 0.16 }) }
  })
}
// ---------------------------------------------------------------- columns, people in stone, green
// A great column, standing free where the old front had one: r its radius, h with base and head.
function pillar(b, x, z, h, r, shaft, { deep = 1, half = false, white = WHITE, top } = {}) {
  if (!b.level) return b.box(x, 0, z, 1.8 * r, h, 1.4 * r * deep, shaft, 'flr')
  b.at(x, 0, z, () => { const n = near(b) ? 12 : 6, c = h - r * 2.3
    b.box(0, 0, 0, 2.7 * r, r * 0.62, 2.7 * r * deep, white, 'fblrt'); b.at(0, 0, 0, () => { b.lathe([[1.3 * r, r * 0.62, 0.85], [1.3 * r, r * 0.95], [r, r * 1.25, 0.8], [r * 0.86, c, 1]], n, [white, white, shaft]); b.lathe([[r * 0.92, c, 0.6], [r * 1.02, c + r * 0.7], [r * 1.42, h - r * 0.42]], near(b) ? 8 : 6, white); if (near(b)) for (const j of [0, 1]) for (const i of range(8)) b.at(0, 0, 0, () => b.quad([-r * 0.27, c + j * r * 0.75, r * (1.0 + j * 0.05)], [r * 0.27, c + j * r * 0.75, r * (1.0 + j * 0.05)], [r * 0.2, c + r * (0.85 + j * 0.8), r * (1.36 + j * 0.22)], [-r * 0.2, c + r * (0.85 + j * 0.8), r * (1.36 + j * 0.22)], white, 0.65, 0.65, 1.05, 1.05), ((i + j / 2) * tau) / 8) }, 0, [1, 1, deep])
    b.box(0, h - r * 0.42, 0, 2.9 * r, r * 0.42, 2.9 * r * deep, white, 'fblrtd') })
}
// Half of one against a wall.
function halfPillar(b, m, u, h, r, shaft, deep = 1) { put(b, m, u, 0, 0, () => { if (!b.level) return pane(b, faceTo(0, 0), -r * 0.9, r * 0.9, 0, h, r * 0.8 * deep, shaft); W.slimCol(b, { h, r, shaft, half: true }) }, [1, 1, deep]) }
// Somebody in a tunic and a cloak, 1 tall. arm: 'rein' raised to hold a horse, 'oil' a flask in the hand.
function man(b, { tunic = PALE, cloak = 0xa8402f, skin = WHITE, arm = 'rein', side = 1 } = {}) {
  if (!b.level) return b.lathe([[0.2, 0], [0.2, 0.7], [0, 1]], 3, tunic)
  const n = near(b) ? 7 : 5
  for (const s of both) { b.limb([s * 0.07, 0.46, 0], [s * 0.11, 0.02, s * side * 0.1], 0.075, 0.045, skin, near(b) ? 5 : 3, false); if (near(b)) b.box(s * 0.11, 0, s * side * 0.1 + 0.03, 0.09, 0.05, 0.19, dim(skin, 0.7)) }
  b.at(0, 0, 0, () => b.lathe([[0.2, 0.3, 0.7], [0.14, 0.55], [0.19, 0.76], [0.06, 0.86]], n, tunic), 0, [1, 1, 0.75])
  if (near(b)) b.lathe([[0.155, 0.53], [0.155, 0.57]], n, cloak)
  b.both(() => { b.quad([-0.2, 0.22, -0.2], [0.2, 0.22, -0.2], [0.17, 0.82, -0.1], [-0.17, 0.82, -0.1], cloak, 0.8, 0.8, 1, 1); b.quad([-0.17, 0.8, -0.06], [0.17, 0.8, -0.06], [0.12, 0.74, 0.14], [-0.12, 0.74, 0.14], cloak) })
  b.lathe([[0.045, 0.84, 0.75], [0.075, 0.91], [0.07, 0.97], [0, 1.01]], n - 1, [skin, skin, dim(skin, 0.6)])
  const hand = arm === 'rein' ? [side * 0.34, 1.02, 0.08] : [side * 0.3, 0.62, 0.2], elbow = arm === 'rein' ? [side * 0.29, 0.84, 0.04] : [side * 0.25, 0.6, 0.02]
  b.limb([side * 0.17, 0.77, 0], elbow, 0.055, 0.045, skin, 4, false); b.limb(elbow, hand, 0.045, 0.035, skin, 4, false); b.limb([-side * 0.17, 0.77, 0], [-side * 0.25, 0.47, 0.06], 0.055, 0.035, skin, 4, false)
  if (arm === 'oil') b.at(...hand, () => b.lathe([[0.02, -0.1], [0.05, -0.04], [0.02, 0.05]], 5, BRONZE))
}
// A standing figure on its block, as big as the old one's footing: w by d. high: the figure.
function statue(b, x, z, w, d, high, what = 'lady', o = {}) {
  const h = o.h || 2.1; b.box(x, 0, z, w, 0.4, d, SHADE, b.level ? 'fblrt' : 'flrt'); b.box(x, 0.4, z, w * 0.82, h - 0.7, d * 0.82, o.block || WHITE, 'fblr'); b.box(x, h - 0.3, z, w * 0.94, 0.3, d * 0.94, PALE, 'fblrtd')
  if (near(b)) pane(b, faceTo(x, z + d * 0.41), -w * 0.3, w * 0.3, 0.65, h - 0.55, 0.03, o.field || 0x7a3a34)
  b.at(x, h, z, () => what === 'man' ? man(b, o) : K.figure(b, what, { stone: WHITE, robe: PALE, cloak: o.cloak || WHITE }), 0, high)
}
const tree = (b, x, z, h, seed = 1) => { if (b.level) cypress(b, x, 0, z, h, { r: h * 0.13, seed }); else b.at(x, 0, z, () => b.lathe([[h * 0.13, h * 0.1], [0, h]], 3, 0x45602f)) }
const bush = (b, x, z, r) => b.level && b.blob(x, r * 0.8, z, r, r * 0.9, r, 0x55753a, 6)
// A court open to the sky: lawn with a path round it, trees, and a pool if there is one.
function court(b, x0, x1, z0, z1, { ground = GRASS, trees = 0, h = 7, water = null } = {}) {
  flat(b, x0, x1, z0, z1, 0.05, SAND); if (b.level) flat(b, x0 + 2, x1 - 2, z0 + 2, z1 - 2, 0.1, ground)
  if (water) { const [a, c, e, f] = water; W.water(b, a, c, e, f, 0.3, { waves: 7, edge: 1.4, glow: 0.3 }); if (b.level) for (const [p, q, r, s] of [[a - 0.7, a, e - 0.7, f + 0.7], [c, c + 0.7, e - 0.7, f + 0.7], [a, c, e - 0.7, e], [a, c, f, f + 0.7]]) b.box((p + q) / 2, 0, (r + s) / 2, q - p, 0.5, s - r, WHITE) }
  for (const i of range(b.level ? trees : min(trees, 2))) { const t = (i + 0.5) / (b.level ? trees : min(trees, 2)), l = z1 - z0 > x1 - x0; tree(b, l ? (i % 2 ? x0 + 4 : x1 - 4) : x0 + (x1 - x0) * t, l ? z0 + (z1 - z0) * t : i % 2 ? z0 + 4 : z1 - 4, h * (0.85 + 0.3 * W.fleck(i, 3)), i); if (near(b)) bush(b, (x0 + x1) / 2 + (l ? (i % 2 ? 2 : -2) : 0) + (l ? 0 : (t - 0.5) * (x1 - x0) * 0.8), l ? z0 + (z1 - z0) * ((i + 0.2) / trees) : (z0 + z1) / 2, 0.9) }
}
// The low range that closes the lot on one side: outer wall, tiled roof, and to the court a walk behind columns.
function side(b, k, at, a0, a1, H, D, o) {
  const M = k === 'l' ? faceTo(-at, 0, -pi / 2) : k === 'r' ? faceTo(at, 0, pi / 2) : faceTo(0, -at, pi), [u0, u1] = k === 'l' ? [a0, a1] : [-a1, -a0], was = b.lite
  b.lite = true; wall(b, M, u0, u1, H, o)
  if (k === 'b') roof(b, M, u0, u1, H, D, 2.4, 'lr'); else roof(b, M, u0 + D / 2, u1 - D / 2, H, D, 2.4, '')
  b.lite = was
}
// ---------------------------------------------------------------- what stands along the long walls: y the street there, all within d of the wall
const TUNICS = [0x2f7480, 0xa8402f, 0xd9a441, 0x6b7f45, 0x8a5a7a]
const back = (b, w, h, c, foot = 0.8) => { b.box(0, -foot, 0.1, w, foot + h, 0.32, c, 'flrt'); if (near(b)) b.box(0, h, 0.12, w + 0.3, 0.16, 0.42, WHITE, 'flrtd') }
const log = (b, x, y, z, r) => b.at(x, y, z, () => b.lathe([[r, 0], [r, 0.62], [0, 0.62]], 4, [b.jit(0x7a4a2a, 0.12), 0xe0b98a]), 0, 1, 0, pi / 2)
const ALONG = {
  // a snack counter: the hatch, a masonry counter with jars let into it, a striped awning well over his head
  snack(b, d, k) {
    back(b, 4.8, 3.3, 0xe6c79a); b.lit(0.35, () => b.box(0, 0.9, 0.2, 3.8, 2.0, 0.14, 0x6b3a26, 'f'))
    b.box(0, -0.8, d - 0.27, 4.2, 1.85, 0.54, 0xb5483a, 'flr'); b.box(0, 1.05, d - 0.28, 4.4, 0.12, 0.56, WHITE, 'flrt'); if (!near(b)) return b.box(0, 3.0, 0.62, 4.6, 0.12, 0.8, TUNICS[k % 5], 'fblrtd')
    pane(b, faceTo(0, d), -1.9, 1.9, 0.15, 0.85, 0.01, 0xe8b04a); for (const e of [-1.25, 0, 1.25]) { b.box(e, 0.2, d + 0.005, 0.7, 0.6, 0.02, 0x2f7480, 'f'); b.at(e + 0.3, 1.18, d - 0.3, () => b.lathe([[0.15, 0], [0.19, 0.07], [0.12, 0.08], [0, 0.02]], 6, [0xc9744a, 0xc9744a, 0x3a201a])) }
    b.box(0, 2.0, 0.32, 3.7, 0.08, 0.2, 0x7a4a2a, 'ftd'); for (const i of range(6)) b.at(-1.5 + i * 0.6, 2.08, 0.34, () => b.lathe([[0.05, 0], [0.15, 0.24], [0.06, 0.5]], 4, b.jit([0xc9744a, 0xd9945a, 0x5f7f86][i % 3], 0.05)))
    W.bather(b, -0.5, 0, 0.36, 0.1, { dress: 'tunic', c: TUNICS[(k + 1) % 5], light: true })
    for (const i of range(8)) b.both(() => { const c = i % 2 ? WHITE : TUNICS[k % 5], x = -2.4 + i * 0.6; b.quad([x, 2.72, 1.15], [x + 0.6, 2.72, 1.15], [x + 0.6, 3.25, 0.28], [x, 3.25, 0.28], c); b.quad([x, 2.5, 1.17], [x + 0.6, 2.5, 1.17], [x + 0.6, 2.72, 1.15], [x, 2.72, 1.15], dim(c, 0.9)) })
  },
  // where the fires are fed: a low arch with the glow in it, soot above, split logs stacked on both sides
  stoke(b, d) {
    back(b, 6.2, 2.9, 0xb5714e); b.at(0, 0, 0.27, () => { const m = faceTo(0, 0); if (near(b)) pane(b, m, -0.8, 0.8, 1.5, 2.85, 0.02, 0x6a4334); arch(b, m, 0, 0, 0.95, 0.8, { back: 0xff8a30, ring: 0xe3b48a, bars: false, glow: 1.6, h: 0.04 }) })
    if (!near(b)) { for (const e of both) b.box(e * 2.1, -0.8, 0.5, 1.7, 2.2, 0.5, 0x8a5a36, 'flrt'); return }
    b.lit(1.2, () => b.box(0, 0, 0.36, 1.2, 0.12, 0.2, 0xffc060, 'ft'))
    for (const e of both) for (const j of range(5)) for (const i of range(5 - (j >> 1))) log(b, e * (1.3 + i * 0.38 + (j % 2) * 0.19), 0.18 + j * 0.31, min(0.28, d - 0.66), 0.17)
    b.box(0, -0.8, 0.45, 6, 0.82, 0.5, 0x8d7a68, 'flrt'); b.limb([1.05, 0.02, 0.62], [0.98, 1.7, 0.3], 0.03, 0.03, 0x7a4a2a, 3, false); b.box(1.05, 0.02, 0.62, 0.26, 0.34, 0.04, 0x5a5a60, 'fb')
  },
  // a fountain in the wall: shell niche, a spout, a half-round basin
  fount(b, d, k) {
    back(b, 3.6, 3.4, WHITE); b.at(0, 0, 0.27, () => { const m = faceTo(0, 0); arch(b, m, 0, 0.7, 1.9, 1.15, { back: 0x2f8a96, bars: false, glow: 0, ring: 0xd9a441 }); if (near(b)) { W.jet(b, m, 0, 1.75, 0.72, { reach: 0.34, w: 0.12 }); for (const i of range(5)) { const a = ((i + 0.5) * pi) / 5; b.tri(m(0, 1.9, 0.07), m(cos(a - 0.2) * 1.05, 1.9 + sin(a - 0.2) * 1.05, 0.07), m(cos(a + 0.2) * 1.05, 1.9 + sin(a + 0.2) * 1.05, 0.07), 0x8fd0cc) } } })
    b.box(0, -0.8, 0.25 + (d - 0.25) / 2, 2.9, 1.5, d - 0.25, PALE, 'flr'); b.lit(0.3, () => b.box(0, 0.62, 0.25 + (d - 0.25) / 2, 2.6, 0.04, d - 0.4, 0x5cc0c4, 't')); if (near(b)) for (const [x, w, z, q] of [[0, 3.1, d - 0.08, 0.16], [-1.47, 0.16, d / 2 + 0.1, d - 0.25], [1.47, 0.16, d / 2 + 0.1, d - 0.25]]) b.box(x, 0.66, z, w, 0.12, q, WHITE, 'fblrt')
  },
  // a long seat with two who wait for the doors to open, their things beside them
  bench(b, d, k) {
    back(b, 5.4, 2.7, 0x8f3d34); if (near(b)) pane(b, faceTo(0, 0.27), -2.45, 2.45, 0.8, 2.45, 0.01, 0xd9a05c); b.box(0, -0.8, 0.48, 5, 1.24, 0.46, WHITE, 'flrt'); if (!near(b)) return
    for (const [i, x] of [-1.5, -0.55, 1.3].entries()) b.at(x, 0.46, 0.3, () => W.bather(b, 0, 0, 0, 0, { pose: 'sit', dress: 'tunic', c: TUNICS[(k + i) % 5], hair: i === 2 ? 0x9a9088 : 0x2a1610, light: true }), i === 1 ? -0.35 : 0.1, 0.8)
    b.box(0.4, 0.44, 0.45, 0.5, 0.22, 0.34, WHITE, 'flrt'); b.at(2.1, 0.44, 0.45, () => b.lathe([[0.1, 0], [0.18, 0.16], [0.06, 0.34], [0.1, 0.4]], 6, 0xc9744a))
  },
  // painted on the wall: nothing of it stands out..
  notice(b, d, k) {
    const m = faceTo(0, 0.14); pane(b, m, -2.5, 2.5, 1.5, 3.5, 0.03, 0xa8402f); pane(b, m, -2.35, 2.35, 1.65, 3.35, 0.05, 0xf4ead2); if (!b.level) return
    if (!near(b)) return pane(b, m, -1.8, 1.8, 2.3, 2.75, 0.08, 0xc07a68)
    K.flatLetters(b, m, 'SALVE', 0, 2.5, 0.6, 2.8, { color: 0xa8302a, h: 0.07 }); for (const [y, w] of [[2.2, 1.7], [1.95, 1.2]]) pane(b, m, -w, w, y, y + 0.09, 0.07, 0x5a3a34)
  },
}
// list: [what, u, y, d]
const along = (b, M, list) => { if (b.level) list.forEach(([what, u, y = 0, d = 0.75], i) => put(b, M, u, y, 0, () => ALONG[what](b, d, i))) }
// The foot of a wall that stands on lower ground, from y up to 0: arches in it, as the old houses under these baths were filled.
const footing = (b, M, u0, u1, y, n, c) => { if (!b.level) return; const w = (u1 - u0) / n; for (const i of range(n)) { const R = min(w * 0.3, -y * 0.34); arch(b, M, u0 + w * (i + 0.5), y - 0.5, -0.9 - R, R, { back: i % 3 ? dim(c, 0.62) : DARK, ring: 0xe3b48a, bars: false, glow: 0 }) } pane(b, M, u0, u1, -0.4, 0, 0.12, WHITE) }
// A few still people at the gate, for the near version: [who, x, z, yaw]
const ATGATE = {
  oil(b) { // the oil seller behind his jars, one hand out
    b.box(0, 0, 0.34, 0.95, 0.62, 0.3, 0x8a5a36, 'flrt'); for (const i of range(3)) b.at(-0.3 + i * 0.3, 0.62, 0.34, () => b.lathe([[0.06, 0], [0.11, 0.14], [0.04, 0.28], [0.07, 0.34]], 5, [0xc9744a, 0x5f7f86, 0xd9a441][i])); K.person(b, { tunic: 0xd9a441, cloak: 0x6b7f45 })
  },
  keeper(b) { K.person(b, { tunic: 0xa8402f, staff: true }) },
  towels(b) { K.person(b, { tunic: WHITE, carry: () => { for (const i of range(3)) b.box(0, i * 0.13, 0, 0.5, 0.12, 0.36, [WHITE, 0x9fc8c8, 0xf0dcb0][i], 'fblrt') } }) },
  bather(b) { K.person(b, { long: true, tunic: 0xf4ead2, cloak: 0x9fc8c8, skin: 0xd09468 }) },
  lady(b) { K.person(b, { long: true, tunic: 0x2f7480, cloak: 0xf0dcb0, bun: true, skin: 0xd09468 }) },
}
const crowd = (b, list) => { if (near(b)) for (const [who, x, z, yaw = 0] of list) b.at(x, 0, z, () => ATGATE[who](b), yaw) }
// Its roof and, to the court, the walk behind columns: over a wall map, from u0 to u1. ends: at which it turns a corner.
function roof(b, M, u0, u1, H, D, rise, ends = 'lr', out = 0.5) {
  const L = ends.includes('l') ? D / 2 : 0, R = ends.includes('r') ? D / 2 : 0, y = H + 0.05, p = u0 - (L && out), q = u1 + (R && out)
  slope(b, M(p, y, out), M(q, y, out), M(u1 - R, H + rise, -D / 2), M(u0 + L, H + rise, -D / 2)); slope(b, M(u1, H - 0.4, -D - 0.6), M(u0, H - 0.4, -D - 0.6), M(u0 + L, H + rise, -D / 2), M(u1 - R, H + rise, -D / 2))
  if (L) b.tri(M(p, y, -D / 2), M(p, y, out), M(u0 + L, H + rise, -D / 2), TILE); if (R) b.tri(M(q, y, out), M(q, y, -D / 2), M(u1 - R, H + rise, -D / 2), TILE) // (a hip, where the next side's roof begins)
  const I = (u, y, h) => M(-u, y, -D - h)
  pane(b, I, -u1, -u0, 0, H - 0.4, 0, 0x8a4a34); if (!b.level) return
  const n = max(1, round((u1 - u0) / (near(b) ? 6 : 12))); for (const i of range(n + 1)) { const u = -u1 + ((u1 - u0) * i) / n; pane(b, I, max(-u1, u - 0.45), min(-u0, u + 0.45), 0, H - 1.2, 0.3, WHITE) } pane(b, I, -u1, -u0, H - 1.3, H - 0.4, 0.35, PALE)
}
// Behind the open gate, as far as he comes before the game's own rooms take over: a wide hall, and at its end the light of the rooms.
// z the wall's face, r half the gate, U half the hall behind it, D how deep, H how high.
function porch(b, z, r, U, D, H, { wallC = 0xc9684a, foot = 0x7a3a34, back = 0xe7b676 } = {}) {
  const e = z - 1.6, w = z - D
  // (from far off too: an open gate, a light floor and the lit way on at the end of the hall, for he may be here before the finer versions are)
  if (!b.level) { const M = faceTo(0, w), R = min(U * 0.42, H * 0.36)
    b.lit(0.6, () => { flat(b, -U, U, w, z, 0.07, 0xdcc49a); b.quad([-U, H, w], [U, H, w], [U, H, z], [-U, H, z], 0xa06a48); for (const s of both) pane(b, faceTo(s * U, (z + w) / 2, (-s * pi) / 2), -D / 2, D / 2, 0, H, 0, wallC) })
    b.lit(1, () => pane(b, M, -U, U, 0, H, 0, wallC)); return b.lit(1.5, () => pane(b, M, -R, R, 0.1, H - 1.2, 0.09, back)) }
  b.lit(0.55, () => {
    flat(b, -r, r, e, z + 0.02, 0.07, 0xdcc49a); flat(b, -U, U, w, e, 0.07, 0xdcc49a)
    if (near(b)) for (const i of range(5)) for (const s of both) flat(b, s * r * 0.52 - r * 0.2, s * r * 0.52 + r * 0.2, w + 0.8 + i * 2.6, w + 2.6 + i * 2.6, 0.09, i % 2 ? 0x8f4a3c : 0x3f7278)
    for (const s of both) { const M = faceTo(s * U, (e + w) / 2, (-s * pi) / 2), L = (e - w) / 2; pane(b, M, -L, L, 0, H, 0, wallC, 0.9, 0.9, 0.8, 0.8); pane(b, M, -L, L, 0, 1.6, 0.05, foot); if (near(b)) for (const i of range(3)) { const u = ((i - 1) * L * 2) / 3; pane(b, M, u - 1.6, u + 1.6, 2.4, H * 0.62, 0.05, 0xf0d9b0); pane(b, M, u - 1.35, u + 1.35, 2.65, H * 0.62 - 0.25, 0.08, i % 2 ? 0x2f7480 : 0xa8402f) } const F = faceTo((s * (r + U)) / 2, e, pi); pane(b, F, -(U - r) / 2, (U - r) / 2, 0, H, 0, dim(wallC, 0.85)) }
    b.quad([-U, H, w], [U, H, w], [U, H, e], [-U, H, e], 0xa06a48); if (near(b)) for (const i of range(4)) b.box(0, H - 0.45, w + ((e - w) * (i + 0.5)) / 4, 2 * U, 0.45, 0.6, 0x7c4a30, 'fbd')
  })
  const M = faceTo(0, w, 0); b.lit(1, () => { pane(b, M, -U, U, 0, H, 0, wallC); pane(b, M, -U, U, 0, 1.6, 0.03, foot) })
  const R = min(U * 0.42, H * 0.36); b.lit(1.5, () => arch(b, M, 0, 0.1, H - R - 1.2, R, { back, bars: false, glow: 1.5 })) // the way on, with light in it
  if (near(b)) b.lit(1.3, () => { pane(b, M, -R, R, 0.1, 1.3, 0.09, 0x6fbdb8); for (const s of both) { pane(b, M, s * R * 0.62 - 0.35, s * R * 0.62 + 0.35, 0.1, H - R - 1.2, 0.1, 0xd9a878); arch(b, M, s * (R + (U - R) / 2), 2.2, H * 0.5, min((U - R) * 0.28, 1.7), { back: 0x2f7480, bars: false, glow: 0.8 }) } })
  for (const s of both) lamp(b, s * (r + 0.6), 3.6, z - 3, 6, 0, 0)
}
// The gate's own wall: from -w to w up to H, the arch cut out of it (r wide, springing at s).
function gateWall(b, z, w, r, s, H, { color, foot = 0x7a3a34, ring = WHITE, other = 0xa8402f, course } = {}) {
  const M = faceTo(0, z), N = near(b)
  for (const e of both) { const a = e > 0 ? r : -w, c = e > 0 ? w : -r; if (N) K.skin(b, M, a, c, 0, s, color, { du: 3, dv: 2.6, vary: 0.04 }); else pane(b, M, a, c, 0, s, 0, color); pane(b, M, a, c, 0, 1.5, 0.05, foot) }
  K.overArch(b, M, r, s, r + 0.4, H, color, { n: 14 }); for (const e of both) pane(b, M, e > 0 ? r + 0.4 : -w, e > 0 ? w : -r - 0.4, s, H, 0, color)
  if (!b.level) return
  K.archWay(b, M, r, s, 1.6, PALE, 0xe9c9a0, 10); const n = N ? 17 : 7, t = 0.5 + r * 0.09, q = (a, R) => M(-cos(a) * R, s + sin(a) * R, 0.12); for (const i of range(n)) b.quad(q((i * pi) / n, r), q(((i + 1) * pi) / n, r), q(((i + 1) * pi) / n, r + t), q((i * pi) / n, r + t), i % 2 ? other : ring)
  for (const e of both) pane(b, M, e > 0 ? r : -r - 0.9, e > 0 ? r + 0.9 : -r, s - 0.6, s, 0.16, ring)
}
// Smoke from the furnaces, in soft grey puffs that widen as they rise.
function smoke(b, x, y, z, s) {
  if (!b.level) return
  const n = near(b) ? 6 : 3; b.sway(0.05, () => b.lit(0.05, () => { for (const i of range(n)) { const t = i / (n - 1), r = s * (0.3 + 0.5 * min(1, t * 1.6)) * (i === n - 1 ? 0.7 : 1), a = i * 2.4; b.blob(x + s * 1.5 * t ** 1.3 + sin(a) * r * 0.36 * t, y + 2.9 * s * t, z + cos(a) * r * 0.36 * t, r * 1.08, r * 0.86, r, mix(0x857b73, 0xc6bcb1, t), near(b) ? 8 : 5) } }))
}
const chimney = (b, x, z, y0, y1, c = 0xb4653f) => { b.box(x, y0, z, 1.7, y1 - y0, 1.7, c, 'fblr'); b.box(x, y1, z, 2.2, 0.5, 2.2, PALE, 'fblrtd'); if (b.level) b.box(x, y1 + 0.52, z, 1.1, 0.02, 1.1, 0x3a2420, 't'); smoke(b, x, y1 + 1, z, 2.2) }
const letters = (b, m, text, u, v, high, wide, color = 0x8a3418) => { if (b.level) pane(b, m, u - wide / 2 - high * 0.7, u + wide / 2 + high * 0.7, v - high * 0.42, v + high * 1.42, 0.06, WHITE); K.letters(b, m, text, u, v, high, wide, { color, h: 0.09, out: 0.06, thick: 0.19 }) }
const bowl = (b, x, y, z, s = 1) => { if (b.level) b.at(x, y, z, () => { b.lathe([[0.4, 0], [0.16, 0.4], [0.16, 0.9], [0.8, 1.4], [0.72, 1.5]], near(b) ? 8 : 5, S.bronze); b.lit(1.6, () => b.lathe([[0.55, 1.45], [0.4, 1.9], [0, 2.7]], 5, [0xff9a3c, 0xffd27a])) }, 0, s); lamp(b, x, y + 2.4 * s, z, 8, 1) }

// ================================================================ Constantine: the great round hot hall under a green bronze dome, and over the gate the two horse tamers
function constantine(b) {
  const X = 68.7, F = 79.2, B = 81.1, H = 9.6, D = 10, C1 = 0xe9b48c, C2 = 0x6e3247, GREEN = [0x4f8f7f, 0x5c9c8a, 0x478274, 0x66a694], N = near(b)
  const o = { color: C1, foot: C2, paint: [0x6e3247, 0x2f7480], deep: 6 }
  // the front: a giant order standing free before painted niches; statues where a column's place is empty
  const m = faceTo(0, F), cols = [19.8, 32.2, 44.6, 57], zc = 80.4, S1 = F + 2.3
  for (const s of both) {
    const M = (u, v, h) => m(u, v, h), a = s > 0 ? 16.2 : -X, c = s > 0 ? X : -16.2
    pane(b, m, a, c, -4, 0, 0, dim(C1, 0.8)); if (N) K.skin(b, m, a, c, 0, H, C1, { du: 4, dv: 2.6, vary: 0.04 }); else pane(b, m, a, c, 0, H, 0, C1); pane(b, m, a, c, 0, 1.5, 0.05, C2, 0.8, 0.8, 1, 1)
    for (const [i, u] of [26, 38.4, 50.8, 63.2].entries()) i % 2 ? arch(b, M, s * u, 1.7, 5.2, 2.7, { back: 0x2f7480, bars: false, glow: 0, other: C2 }) : (semi(b, M, s * u, 4.9, 3.1, { other: C2 }), b.level && (pane(b, M, s * u - 3.2, s * u + 3.2, 1.9, 4.2, 0.05, WHITE), pane(b, M, s * u - 2.95, s * u + 2.95, 2.15, 3.95, 0.08, C2)))
    for (const x of cols) pillar(b, s * x, zc, H, 0.82, i2(x) ? S.pavonazzetto : 0x9a4a52)
    // the beam over them, breaking forward, and the rail with its urns
    b.box((a + c) / 2, H, (F + S1) / 2 - 0.3, c - a, 1.5, S1 - F + 0.5, PALE, b.level ? 'flrtd' : 'fl r'); if (b.level) { crown(b, faceTo((a + c) / 2, S1 - 0.05), (a - c) / 2, (c - a) / 2, H + 1.55, 0.8); pane(b, faceTo(0, S1 - 0.05), a, c, H + 0.35, H + 0.85, 0.05, C2) }
    for (const x of [38.4, 63.2]) statue(b, s * x, 80.2, 3, 2.7, 3.8, x > 50 ? 'king' : 'lady', { cloak: s > 0 ? 0x2f7480 : 0xa8402f })
    if (b.level) for (const x of cols) b.at(s * x, H + 1.55, S1 - 0.8, () => { b.box(0, 0, 0, 1.1, 0.9, 1.1, WHITE); b.lathe([[0.3, 0.9], [0.14, 1.15], [0.55, 1.7], [0.5, 2.1], [0, 2.3]], N ? 7 : 4, S.gilt) })
    roof(b, m, a, c, H, D, 2.4, s > 0 ? 'r' : 'l', 0)
  }
  // the gatehouse and its pylons: the brothers with their horses, five times a man's height with the block under them
  const G = 14.6, g = 13.2; porch(b, F, 4.65, 14, 14, 11.6, { wallC: 0xb65a4a, foot: C2 }); gateWall(b, F, 7.6, 4.65, 6.4, G, { color: C1, foot: C2, other: C2 })
  crowd(b, [['keeper', 7.8, F + 1.1], ['oil', 9.3, F + 0.6], ['bather', 10.7, F + 1.3, -0.9], ['towels', 11.6, F + 0.7, 0.2]])
  for (const s of both) {
    const x = s * 11.8, a = s > 0 ? 7.6 : -16.2, c = s > 0 ? 16.2 : -7.6, T = 15.2
    pane(b, m, a, c, 0, g, 0, mix(C1, WHITE, 0.25)); pane(b, m, a, c, 0, 1.5, 0.05, C2); arch(b, m, s * 13.4, 2.6, 8.4, 1.9, { back: 0x2f7480, bars: false, glow: 0 }); crown(b, m, a, c, g, 1)
    for (const [w, y] of [[16.2, pi / 2], [7.6, -pi / 2]]) pane(b, faceTo(s * w, F - T / 2, s * y), -T / 2, T / 2, H, w > 9 ? g : G, 0, dim(C1, 0.92)); flat(b, a, c, F - T, F, g, 0xd9b48c); pane(b, faceTo(s * 11.9, F - T, pi), -4.3, 4.3, 0, g, 0, C1)
    pillar(b, s * 6, 80.55, 11.2, 0.72, S.porphyry); statue(b, s * 13.6, 80.2, 3, 2.7, 3.4, 'lady', { cloak: 0x2f7480, h: 2 })
    b.box(x, g, F - 3.2, 6.6, 1.3, 4.6, WHITE, b.level ? 'fblrt' : 'flrt'); if (N) pane(b, faceTo(x, F - 0.9), -2.8, 2.8, g + 0.3, g + 1, 0.04, C2)
    const y = g + 1.3; b.at(x + s * 1.1, y + 0.75, F - 3.6, () => K.horse(b, { coat: mix(WHITE, PALE, 0.4), mane: dim(WHITE, 0.72), strap: S.gilt, lift: s }), s * 0.62, 3.5, -0.42)
    b.box(x + s * 0.6, y, F - 4.4, 1.5, 2.2, 1.2, dim(WHITE, 0.85), 'fblr') // (the block that holds a stone horse up)
    b.at(x - s * 1.7, y, F - 2.5, () => man(b, { side: s, tunic: WHITE, cloak: 0xb5423a, skin: PALE }), s * 0.35, 5)
    if (b.level) b.limb([x - s * 1.7 + s * 1.7, y + 5, F - 2], [x + s * 2.7, y + 5.1, F - 0.9], 0.05, 0.05, S.gilt, 3, false)
  }
  crown(b, m, -7.6, 7.6, G, 1.2); flat(b, -7.6, 7.6, F - 15.2, F, G, 0xd9b48c); pane(b, faceTo(0, F - 15.2, pi), -7.6, 7.6, 0, G, 0, C1); letters(b, m, 'CONSTANTINI', 0, 12.35, 0.95, 12, 0x6e2030)
  // the great round hot hall, sixteen metres in from the front
  const R = 18, z = 38; block(b, -36, 36, 22, 54, 12.5, { ...o, deep: 0, n: 7, bay: (i) => (i === 3 ? 0 : 'semi'), l: { n: 3, bay: () => 'semi' }, r: { n: 3, bay: () => 'semi' } }); flat(b, -36, 36, 22, 54, 12.5, 0xcf8f64)
  if (b.level) for (const s of both) vault(b, s * 27, z, 14, 32.4, 12.5, 5, { face: C1 })
  dome(b, 0, z, R, 24, 14, { from: b.level ? 8 : 12, drum: C1, tones: GREEN, rib: S.gilt, ribs: 16, win: 8, winR: 4, band: [[13, 13.8, C2], [15, 15.4, WHITE]], sides: 24, hole: 0.16 })
  if (b.level) for (const i of range(8)) b.at(0, 0, z, () => { b.box(0, 12, R + 0.6, 2.2, 10.4, 2.4, PALE, 'flr'); b.box(0, 22.4, R + 0.6, 2.7, 0.5, 2.9, WHITE, 'fblrtd') }, ((i + 0.5) * tau) / 8)
}
function constantineBack(b) {
  const X = 68.7, F = 79.2, B = 81.1, H = 9.6, D = 10, C1 = 0xe9b48c, C2 = 0x6e3247, o = { color: C1, foot: C2, paint: [0x6e3247, 0x2f7480], deep: 6 }; b.lite = true
  for (const k of 'lr') side(b, k, X, -B, F - 0.05, H, D, { ...o, n: 13, bay: (i) => (i % 2 ? 'win' : b.level ? 'niche' : 0) })
  side(b, 'b', B, -X, X, H, D, { ...o, n: 13, deep: 14, bay: (i) => (i % 3 === 1 ? 'semi' : b.level ? 'win' : 0) })
  const R = faceTo(X, 0, pi / 2), L = faceTo(-X, 0, -pi / 2), Q = faceTo(0, -B, pi), r = (i) => -F + 0.05 + 12.327 * i, l = (i) => -B + 12.327 * i, q = (i) => -X + 10.57 * i
  footing(b, Q, -X, X, -7.9, 13, C1)
  along(b, R, [['notice', r(1), -0.4], ['stoke', r(3), -2.75, 1.6], ['snack', r(5), 0, 0.9], ['bench', r(7), 0.1, 0.9], ['fount', r(9), -1.6, 1.3], ['stoke', r(11), -3.65, 1.6]])
  along(b, Q, [['stoke', q(2), -7.9, 1.6], ['snack', q(4), -7.9, 1.6], ['notice', q(6), -6.9], ['bench', q(8), -7.9, 1.2], ['stoke', q(10), -7.9, 1.6], ['fount', q(12), -7.9, 1.6]])
  along(b, L, [['snack', l(1), -8.5, 1.6], ['notice', l(4), 0], ['stoke', l(8), -1.8, 1.6]])
  // the cold hall behind it, along the axis; the pool; the courts for games on both sides
  crossHall(b, 0, -14, 60, 25, 17, 9, { along: 'z', color: C1, paint: o.paint })
  for (const s of both) { if (b.level) block(b, s > 0 ? 14 : -30, s > 0 ? 30 : -14, -44, 16, 9, { ...o, deep: 0, n: 6, bay: (i) => (i % 2 ? 'win' : 'niche') }, s > 0 ? 'fbr' : 'fbl'), gabled(b, s > 0 ? 13.5 : -30, s > 0 ? 30 : -13.5, -44, 16, 9, 3, { along: 'z' }); else b.box(s * 22, 0, -14, 16, 10, 60, TILE, 'fblrt'); court(b, s > 0 ? 30 : -59, s > 0 ? 59 : -30, -71, 69, { trees: 9, h: 9 }) }
  court(b, -30, 30, -71, -44, { water: [-22, 22, -66, -50], ground: SAND }); flat(b, -30, 30, 54, 69.2, 0.05, SAND)
  chimney(b, 38.5, 20, 0, 20); chimney(b, -38.5, 20, 0, 20)
}
const i2 = (x) => round(x) % 2 === 0

// ================================================================ Trajan: two giant coffered shells open to the street, and the high hall of three vaults between and behind them
const SHELL = { x: 42.3, r: 9.3, s: 8.6, w: 13, H: 20.4 }
function shell(b, x, F, C1) {
  const { r, s, w, H } = SHELL, N = near(b), M = faceTo(x, F), a = N ? 14 : b.level ? 8 : 6, rows = N ? 5 : b.level ? 3 : 1, y0 = 1.3
  // the block it is cut into
  for (const e of both) { const p = e > 0 ? r : -w, q = e > 0 ? w : -r; pane(b, M, p, q, 0, s, 0, C1); pane(b, M, p, q, 0, 1.5, 0.05, 0x5a3a34) }
  if (b.level) K.overArch(b, M, r, s, w, H, C1, { n: 18 }); else { pane(b, M, -w, w, s + r * 0.92, H, 0, C1); for (const e of both) { const q = [M(e * w, s, 0), M(e * w, s + r * 0.92, 0), M(e * r * 0.4, s + r * 0.92, 0), M(e * r, s, 0)]; b.quad(...(e < 0 ? q : q.reverse()), C1) } }
  for (const [k, y] of [['r', pi / 2], ['l', -pi / 2]]) pane(b, faceTo(x + (k === 'r' ? w : -w), F - 6.5, y), -6.5, 6.5, 0, H, 0, dim(C1, 0.94)); pane(b, faceTo(x, F - 13, pi), -w, w, 0, H, 0, C1)
  crown(b, M, -w, w, H, 1.5); if (b.level) for (const y of [pi / 2, -pi / 2]) crown(b, faceTo(x + (y > 0 ? w : -w), F - 6.5, y), -6.5, 6.5, H, 1.5)
  b.at(x, H, F - 6.5, () => gabled(b, -w, w, -6.5, 6.5, 0.05, 2.6, { hip: 5, out: 0.4 }))
  // round wall with two rows of deep square niches, as in the one that still stands; the half-dome's coffers get smaller as they rise
  const q = (i, y, R = r) => { const t = pi / 2 + (pi * i) / a; return [x + cos(t + pi / 2) * -R, y, F + sin(t + pi / 2) * R] }, P0 = (i, y, R) => { const t = (pi * i) / a; return [x - cos(t) * R, y, F - sin(t) * R] }
  const BLUE = 0x2c6488
  for (const i of range(a)) {
    b.quad(P0(i, 0, r), P0(i + 1, 0, r), P0(i + 1, s, r), P0(i, s, r), i % 2 ? 0xc9694a : 0xb85a40, 0.8, 0.8, 1, 1)
    if (b.level) b.quad(P0(i, s - 0.7, r - 0.25), P0(i + 1, s - 0.7, r - 0.25), P0(i + 1, s, r - 0.25), P0(i, s, r - 0.25), WHITE)
    for (const j of range(rows)) { const A = (j / rows) * 1.36, B = ((j + 1) / rows) * 1.36, p = (u, v, o = 0) => { const e = A + (B - A) * v, t = i + u, R = (r - o) * cos(e); return P0(t, s + sin(e) * (r - o), R) }; b.quad(p(0, 0), p(1, 0), p(1, 1), p(0, 1), b.level ? PALE : i % 2 ? PALE : BLUE); if (b.level) { const Q = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], c0 = [x, s, F], sq = (e, o, c) => { const at = (u, v) => [0, 1, 2].map((h) => { const y = (Q[0][h] * (1 - u) + Q[1][h] * u) * (1 - v) + (Q[3][h] * (1 - u) + Q[2][h] * u) * v; return y + (c0[h] - y) * o }); b.quad(at(e, e), at(1 - e, e), at(1 - e, 1 - e), at(e, 1 - e), c) }; sq(0.12, 0.006, 0xc9694a); sq(0.23, 0.012, BLUE); if (N) sq(0.4, 0.018, S.gilt) } }
  }
  if (b.level) for (const i of range(7)) { const M2 = K.arcIn(x, F, r, 0), u = (i - 3) * r * 0.4; for (const y of N ? [2.1, 5.3] : [3]) { pane(b, M2, u - 1.05, u + 1.05, y, y + 2.2, 0.12, WHITE); pane(b, M2, u - 0.8, u + 0.8, y + 0.2, y + 2, 0.16, 0x4a2a26); if (N && y > 4 && i % 2) put(b, M2, u, y + 0.2, 0.2, () => W.doll(b, 'lady', { stone: WHITE, robe: PALE, cloak: 0x2c6488 }), 1.75) } }
  if (b.level) b.quad(...[0, 1, 2, 3].map(() => 0).map((_, k) => { const t = [-1, 1, 1, -1][k] * 1.0, c = k > 1; return [x + t, s + r * sin(1.36), F - (c ? 0.2 : r * 0.3)] }), S.gilt)
  // the ring of white stones, and the fountain that fills the floor behind a parapet
  if (b.level) { const n = N ? 21 : 9, t = 1.25, v = (g, R) => M(-cos(g) * R, s + sin(g) * R, 0.16); for (const i of range(n)) b.quad(v((i * pi) / n, r), v(((i + 1) * pi) / n, r), v(((i + 1) * pi) / n, r + t), v((i * pi) / n, r + t), i % 2 ? 0xc9694a : WHITE) }
  b.box(x, 0, F - 0.35, 2 * r, y0, 0.7, WHITE, 'fbt'); b.lit(0.35, () => { for (const i of range(b.level ? 6 : 3)) { const n = b.level ? 6 : 3, g = (i * pi) / n, c = ((i + 1) * pi) / n, p = (t) => [x - cos(t) * r, y0 - 0.25, F - 0.6 - sin(t) * (r - 0.6)]; b.tri([x, y0 - 0.25, F - 0.6], p(c), p(g), i % 2 ? 0x55bfc4 : 0x4ab2ba) } })
  if (N) { pane(b, M, -r, r, 0.35, 0.95, 0.05, 0x2c6488); b.at(x, y0 - 0.3, F - 4, () => { b.lathe([[1.4, 0], [0.5, 0.5], [0.45, 1.3], [2.3, 2], [2.2, 2.2], [0.4, 2.05]], 12, S.pinkGranite); b.lit(0.4, () => { b.lathe([[2.1, 2.16], [0, 2.18]], 10, 0x8bd8d0); b.lathe([[0.16, 2.1], [0.3, 3.3], [0, 3.6]], 6, 0xe4f7ee); for (const i of range(8)) b.at(0, 0, 0, () => b.both(() => { b.quad([-0.18, 2.15, 2.2], [0.18, 2.15, 2.2], [0.14, 0.05, 2.75], [-0.14, 0.05, 2.75], 0xbfeee6) }), (i * tau) / 8) }) }) }
}
function trajan(b) {
  const X = 93, F = 64.5, B = 69.2, H = 10.4, D = 11, C1 = 0xc8734b, N = near(b), o = { color: C1, foot: 0x5a3a34, paint: [0x2c6488, 0xe0b060], course: 0xe3b48a, deep: 4 }
  const m = faceTo(0, F), z = 66.9, S1 = 68.6
  for (const s of both) {
    shell(b, s * SHELL.x, F, C1)
    // between gate and shell, and outside it: arches in brick behind the columns
    for (const [a, c, n] of [[13.6, SHELL.x - SHELL.w, 2], [SHELL.x + SHELL.w, X, 4]]) { const q = s > 0 ? [a, c] : [-c, -a]; wall(b, m, ...q, H, { ...o, n, pier: null, bay: (i) => (n > 2 && i % 2 ? 'semi' : 'niche') }); roof(b, m, ...q, H, D, 2.4, n > 2 ? (s > 0 ? 'r' : 'l') : '') }
    // columns of grey granite: two as high as the shell, an eagle on each; the others carry a gilt wreath
    for (const [x, h] of [[32, 17.5], [52.6, 17.5], [73.2, 10.4]]) { pillar(b, s * x, z, h, h > 12 ? 1.3 : 1.15, S.greyGranite, { deep: 1.15 }); if (h > 12) b.box(s * x, h, (z + F) / 2 + 0.3, 3.4, 1.4, z - F + 3, PALE, b.level ? 'flrtd' : 'flr'); if (b.level) b.at(s * x, h + (h > 12 ? 1.4 : 0), z + 0.4, () => h > 12 ? eagle(b) : (b.box(0, 0, 0, 1.6, 0.9, 1.6, WHITE), b.lathe([[0.5, 0.9], [0.2, 1.3], [1, 2.1], [0.9, 2.6], [0, 2.9]], N ? 8 : 5, S.gilt)), 0, h > 12 ? 2.6 : 1) }
    pillar(b, s * 11.6, z - 0.2, 12.6, 1.2, S.greyGranite, { deep: 1.1 })
  }
  for (const [x, w] of [[-83.4, 'general'], [21.8, 'lady'], [62.9, 'king']]) statue(b, x, 66.3, 4.4, 4.6, 5.2, w, { cloak: 0xa8402f, field: 0x2c6488, h: 2.6 })
  b.at(-42.3, 0, 66.3, () => { b.box(0, 0, 0, 4.6, 0.5, 4.8, SHADE); b.lathe([[1.5, 0.5], [0.7, 1], [0.7, 1.7], [2.3, 2.5], [2.2, 2.7], [0.3, 2.55]], N ? 12 : 6, S.pinkGranite); if (b.level) b.lit(0.4, () => b.lathe([[2.1, 2.66], [0, 2.68]], 8, 0x8bd8d0)) })
  // the gate
  const G = 16.4; porch(b, F, 7.2, 13.3, 14, 13.6, { wallC: 0xb65a3e, foot: 0x5a3a34 }); gateWall(b, F, 13.6, 7.2, 6, G, { color: C1, foot: 0x5a3a34, other: 0xc9694a }); crown(b, m, -13.6, 13.6, G, 1.3)
  crowd(b, [['keeper', 8.3, F + 1.2], ['bather', 9.3, F + 2.2, -0.8], ['oil', -9.2, F + 0.9], ['lady', -8.4, F + 2.4, 0.5], ['towels', 9.4, F + 0.7]])
  for (const s of both) { pane(b, faceTo(s * 13.6, F - 7.6, (s * pi) / 2), -7.6, 7.6, 0, G, 0, dim(C1, 0.94)); bowl(b, s * 11.6, G + 0.05, F - 1.6, 1.1) } b.box(0, G, F - 2, 5.6, 1.3, 3, WHITE); b.at(0, G + 1.3, F - 2, () => eagle(b), 0, 5.6); b.at(0, G, F - 9.6, () => gabled(b, -13.6, 13.6, -5.6, 5.6, 0.05, 2.2, { hip: 4, out: 0 })); flat(b, -13.6, 13.6, F - 4, F, G, 0xd9b48c); pane(b, faceTo(0, F - 15.2, pi), -13.6, 13.6, 0, G, 0, C1)
  letters(b, m, 'THERMAE·TRAIANI', 0, 14.25, 1.05, 19, 0x7a2a16)
}
function trajanBack(b) {
  const X = 93, F = 64.5, B = 69.2, H = 10.4, D = 11, C1 = 0xc8734b, o = { color: C1, foot: 0x5a3a34, paint: [0x2c6488, 0xe0b060], course: 0xe3b48a, deep: 4 }; b.lite = true
  for (const k of 'lr') side(b, k, X, -B, F - 0.05, H, D, { ...o, n: 10, deep: 8, bay: (i) => (i % 2 ? 'win' : b.level ? 'niche' : 0) })
  side(b, 'b', B, -X, X, H, D, { ...o, n: 17, deep: 9, bay: (i) => (i % 2 ? 'semi' : b.level ? 'niche' : 0) })
  const R = faceTo(X, 0, pi / 2), L = faceTo(-X, 0, -pi / 2), Q = faceTo(0, -B, pi), r = (i) => -F + 0.05 + 13.365 * i, l = (i) => -B + 13.365 * i, q = (i) => -X + 10.94 * i
  along(b, R, [['notice', r(2)], ['snack', r(5), -1.7, 1.6], ['stoke', r(7), -2.05, 1.6]]); along(b, L, [['notice', l(6)], ['stoke', l(1), -4.9, 1.6], ['snack', l(3), -1.3, 1.6]]); along(b, Q, [['fount', q(5), -2.9, 1.6], ['bench', q(9), -2, 1.2], ['stoke', q(13), -1.55, 1.6]])
  // the hot room between gate and hall, with its apses; the high cold hall; the round rooms and the courts beside it; the pool behind
  block(b, -17, 17, 14, 44, 16.5, { ...o, deep: 0, n: 3, bay: () => 'semi', rad: 4.4 }); vault(b, 0, 29, 33, 30.4, 16.5, 7, { face: C1, window: 0.5 }); if (b.level) for (const s of both) dome(b, s * 17, 29, 8, 10, 6, { drum: C1, win: 0, ribs: 8, steps: 1, sides: 16 })
  crossHall(b, 0, -4, 74, 29, 21, 11.5, { color: C1, pier: PALE, paint: o.paint })
  for (const s of both) { dome(b, s * 53, -4, 11, 13, 8, { drum: C1, win: 6, winR: 2.6, ribs: 10, steps: 2, sides: 18 }); const a = 37, c = 42.5; b.box(s * (a + c) / 2, 0, -4, c - a, 11, 18, C1, 'fbt'); court(b, s > 0 ? 64 : -82, s > 0 ? 82 : -64, -58, 53, { trees: 8, h: 10 }); court(b, s > 0 ? 18 : -64, s > 0 ? 64 : -18, 16, 53.4, { trees: 5, h: 8 }); court(b, s > 0 ? 40 : -64, s > 0 ? 64 : -40, -58, -20, { trees: 4, h: 9 }) }
  court(b, -40, 40, -58, -20, { ground: SAND, water: [-30, 30, -52, -27] }); chimney(b, 30, 24, 0, 22, 0xa85a3a); chimney(b, -30, 24, 0, 22, 0xa85a3a)
}
function eagle(b) { // wings half open
  const n = near(b) ? 6 : 4; b.box(0, 0, 0, 0.7, 0.18, 0.7, WHITE); b.at(0, 0.18, 0, () => b.lathe([[0.1, 0], [0.24, 0.3], [0.2, 0.62], [0.09, 0.78], [0.1, 0.9], [0, 0.98]], n, S.gilt)); b.limb([0, 0.88, 0.05], [0, 0.82, 0.22], 0.05, 0.01, dim(S.gilt, 0.7), 3, false)
  b.both(() => { for (const s of both) { b.quad([s * 0.14, 0.28, 0], [s * 0.62, 0.34, -0.12], [s * 0.86, 1.02, -0.1], [s * 0.16, 0.7, 0.02], S.gilt); b.tri([s * 0.62, 0.34, -0.12], [s * 0.95, 0.6, -0.16], [s * 0.86, 1.02, -0.1], dim(S.gilt, 0.8)) } })
}

// ================================================================ Nero: one enormous arch under a broad gable, and rows of tall pink granite columns
function nero(b) {
  const X = 54.3, F = 33.44, B = 34.05, H = 11.2, D = 8, C1 = 0xf0d08e, PINK = 0xdf8f7c, TEAL = 0x1f6f78, N = near(b), o = { color: C1, foot: TEAL, paint: [TEAL, 0xb4523a] }, m = faceTo(0, F)
  for (const k of 'lr') side(b, k, X, -B, F - 0.05, H, D, { ...o, n: 7, bay: (i) => (i % 2 ? 'semi' : b.level ? 'panel' : 0) })
  side(b, 'b', B, -X, X, H, D, { ...o, n: 13, bay: (i) => (i % 2 ? 'semi' : b.level ? 'niche' : 0) })
  // seven pink half-columns a side, a storey and a half high, under a white beam
  for (const s of both) { const a = 17.2, w = (X - a) / 6, q = s > 0 ? [a, X] : [-X, -a]
    wall(b, m, ...q, H, { ...o, n: 6, pier: null, bay: (i) => ((s > 0 ? i : 5 - i) % 2 ? 'semi' : 'niche'), k: 1.3 })
    for (const i of range(7)) { const x = s * min(X - 0.7, max(a + 0.7, a + w * i)); halfPillar(b, m, x, H - 0.9, 0.78, PINK, 0.22); if (N) b.box(x, H, F - 0.5, 1.1, 1, 1.1, WHITE); if (b.level) b.at(x, H + 1, F - 0.5, () => b.lathe([[0.45, 0], [0.6, 0.45], [0.35, 0.9], [0, 1.2]], N ? 7 : 4, S.gilt)) }
    roof(b, m, ...q, H, D, 2.4, s > 0 ? 'r' : 'l')
    // two giant pink columns at the arch
    pillar(b, s * 13.35, 33.72, 15.6, 1.35, PINK, { deep: 0.58 }); if (N) for (const e of [11.2, 15.6]) halfPillar(b, m, s * e, 14.6, 0.55, WHITE)
    pane(b, faceTo(s * 17.2, F - 7.4, (s * pi) / 2), -7.4, 7.4, 0, 16.9, 0, dim(C1, 0.94)) }
  porch(b, F, 10.3, 16.9, 14, 14.8, { wallC: 0xd98a5e, foot: TEAL, back: 0xf4d9a0 }); gateWall(b, F, 17.2, 10.3, 4.4, 16.9, { color: C1, foot: TEAL, other: 0xdf8f7c })
  crowd(b, [['keeper', -11.5, F + 0.6], ['oil', -15.7, F + 0.4], ['bather', 15.6, F + 0.6, -0.3]])
  // the beam with the name, and the gable: a gilt sun between two dolphins
  const y = 15.6; b.box(0, y, F + 0.1, 35, 1.9, 1.6, WHITE, b.level ? 'fblrd' : 'flr'); if (b.level) crown(b, faceTo(0, F + 0.8), -17.5, 17.5, y + 2, 0.8); K.letters(b, faceTo(0, F + 0.9), 'NERONIANAE', 0, y + 0.4, 1.05, 17, { color: 0x8a2c1c, h: 0.05, out: 0.06, thick: 0.19 })
  const T = 17.6, r = 6; pane(b, faceTo(0, F - 14.8, pi), -17.2, 17.2, 0, T, 0, C1); b.at(0, 0, F - 7, () => gabled(b, -17.2, 17.2, -7.4, 7.4, T, r, { along: 'z', out: 0.5, color: TEAL }))
  const M = faceTo(0, F + 0.98), e = [[-18.1, T], [18.1, T], [0, T + r]]; if (b.level) for (const [p, q] of [[e[0], e[1]], [e[1], e[2]], [e[2], e[0]]]) bar(b, M, ...p, ...q, 0.75, 0.3, WHITE, 0); b.tri(M(...e[0], 0.02), M(...e[1], 0.02), M(...e[2], 0.02), TEAL)
  b.at(0, T + 2.3, F + 1.02, () => { const n = N ? 12 : 8; for (const i of range(n)) { const a = (i * tau) / n; b.tri([cos(a - 0.12) * 0.9, sin(a - 0.12) * 0.9, 0.12], [cos(a + 0.12) * 0.9, sin(a + 0.12) * 0.9, 0.12], [cos(a) * 1.9, sin(a) * 1.75, 0.12], S.gilt); if (b.level) b.tri([0, 0, 0.3], [cos(a) * 1.05, sin(a) * 1.05, 0.14], [cos(a + tau / n) * 1.05, sin(a + tau / n) * 1.05, 0.14], mix(S.gilt, WHITE, 0.25)) } if (b.level) for (const s of both) { const t = [[2.9, -1.2, 0.1], [3.5, -0.75, 0.5], [4.8, -0.25, 0.85], [6.2, -0.3, 0.7], [7.6, -0.9, 0.42], [8.8, -1.1, 0.24]], q = (i, e) => [s * t[i][0], t[i][1] + e * t[i][2], 0.12]; b.both(() => { for (const i of range(5)) b.quad(q(i, -1), q(i + 1, -1), q(i + 1, 1), q(i, 1), S.gilt); b.tri([s * 5.1, 0.4, 0.12], [s * 6.1, 0.2, 0.12], [s * 6.0, 1.15, 0.12], S.gilt); b.tri([s * 8.7, -1.1, 0.12], [s * 10.1, -0.3, 0.12], [s * 9.4, -1.1, 0.12], S.gilt); b.tri([s * 8.7, -1.1, 0.12], [s * 10.2, -1.8, 0.12], [s * 9.4, -1.1, 0.12], S.gilt); b.quad([s * 3.7, -0.85, 0.16], [s * 3.95, -0.85, 0.16], [s * 3.95, -0.6, 0.16], [s * 3.7, -0.6, 0.16], TEAL) }) } })
  if (b.level) for (const [x, u] of [[-17.6, T], [17.6, T], [0, T + r]]) b.at(x, u + 0.3, F + 0.6, () => { b.box(0, 0, 0, 1.2, 0.5, 1.2, WHITE); b.at(0, 0.5, 0, () => W.doll(b, 'lady', { stone: S.gilt, robe: S.gilt, cloak: 0xffd98a }), 0, 2.8) })
  // the cold hall across the middle, two halls beside it, the hot room to the back with its round end
  b.lite = true; crossHall(b, 0, 3, 62, 19, 14, 7, { color: C1, paint: o.paint }); block(b, -13, 13, -26.4, -6.5, 12, { ...o, n: 3, bay: () => 'semi' }); vault(b, 0, -16, 25, 21, 12, 7, { face: C1 }); 
  for (const s of both) { court(b, s > 0 ? 32 : -46.6, s > 0 ? 46.6 : -32, -26, 25, { trees: 6, h: 8 }); court(b, s > 0 ? 13 : -32, s > 0 ? 32 : -13, -26, -6.6, { trees: 2, h: 7 }); if (b.level) court(b, s > 0 ? 17.2 : -32, s > 0 ? 32 : -17.2, 13, 25, { ground: SAND, water: [s > 0 ? 19.5 : -30, s > 0 ? 30 : -19.5, 15.5, 22.5] }) }
  chimney(b, 15, -20, 0, 17, 0xd8a060)
}

// ================================================================ Agrippa: one great round hall under a ribbed red dome, rising over a low front with glazed blue tiles
function agrippa(b) {
  const X = 27.45, F = 36.08, B = 36.8, H = 8.4, D = 6, C1 = 0xf2dcb0, BLUE = 0x2467a0, SKY = 0x57a3c4, RED = 0xb9512f, N = near(b), o = { color: C1, foot: BLUE, paint: [BLUE, RED], line: SKY }, m = faceTo(0, F)
  for (const k of 'lr') side(b, k, X, -B, F - 0.05, H, D, { ...o, n: 9, bay: (i) => (i % 2 ? 'win' : b.level ? 'panel' : 0) })
  side(b, 'b', B, -X, X, H, D, { ...o, n: 7, bay: (i) => (i % 2 ? 'win' : b.level ? 'panel' : 0) })
  // glazed tiles, blue and pale, in a chequer: a band under the eaves
  const chequer = (M, u0, u1, y, h) => { if (!b.level) return pane(b, M, u0, u1, y, y + h, 0.06, SKY); const n = round((u1 - u0) / (N ? 0.9 : 1.8)); pane(b, M, u0, u1, y, y + h, 0.05, SKY); for (const j of N ? [0, 1] : [0]) for (const i of range(n)) if ((i + j) % 2) { const w = (u1 - u0) / n, k = N ? h / 2 : h; pane(b, M, u0 + w * i, u0 + w * (i + 1), y + k * j, y + k * (j + 1), 0.09, BLUE) } }
  for (const s of both) { const q = s > 0 ? [8.6, X] : [-X, -8.6]
    wall(b, m, ...q, H, { ...o, n: 3, low: 1.1, bay: (i) => (i === 1 ? 'semi' : 'panel') }); chequer(m, ...q, H - 1.95, 0.95)
    roof(b, m, ...q, H, D, 2.4, s > 0 ? 'r' : 'l')
    pillar(b, s * 6.85, 36.55, 8.4, 0.68, S.giallo, { deep: 0.75 }); pane(b, faceTo(s * 8.6, F - 4, (s * pi) / 2), -4, 4, 0, 10.6, 0, dim(C1, 0.94)) }
  porch(b, F, 5.27, 8.3, 13.5, 7.9, { wallC: 0xc56a48, foot: BLUE })
  crowd(b, [['keeper', -8.2, F + 0.4], ['bather', -9.3, F + 0.35, 0.3], ['oil', -10.4, F + 0.3]])
  const w = 8.1, wR = (i) => -F + 0.05 + w * (i + 0.5), wL = (i) => -B + w * (i + 0.5), wB = (i) => -X + 7.843 * (i + 0.5); b.lite = true
  along(b, faceTo(X, 0, pi / 2), [['snack', wR(2)], ['bench', wR(4)], ['stoke', wR(6)]]); along(b, faceTo(-X, 0, -pi / 2), [['fount', wL(2)], ['notice', wL(4)], ['snack', wL(6)]]); along(b, faceTo(0, -B, pi), [['stoke', -9.6], ['bench', 4.6]]); b.lite = false
  // a square way in under a straight beam, the name over it, and the young man who scrapes the oil off (Lysippus) in his wrap
  for (const s of both) { const a = s > 0 ? 5.27 : -8.6, c = s > 0 ? 8.6 : -5.27; pane(b, m, a, c, 0, 8.4, 0, C1); pane(b, m, a, c, 0, 1.5, 0.05, BLUE) }
  if (b.level) K.run(b, m, -5.27, 5.27, [[-1.6, 7.6, 0.6], [0.1, 7.6, 0.8], [0.1, 8.4]], PALE, { step: 30 }); pane(b, m, -8.6, 8.6, 8.4, 10.6, 0, C1); b.box(0, 8.4, F + 0.4, 17, 0.7, 1.4, WHITE, 'fblrtd'); crown(b, m, -8.6, 8.6, 10.9, 1); K.letters(b, m, 'M·AGRIPPA', 0, 9.3, 0.95, 10.5, { color: RED, h: 0.05, out: 0.06, thick: 0.19 })
  flat(b, -8.6, 8.6, F - 8, F, 10.9, 0xd9b48c); b.box(0, 10.9, F - 1.4, 2.2, 0.9, 1.8, WHITE); b.at(0, 11.8, F - 1.4, () => man(b, { arm: 'oil', tunic: 0xc98a4a, cloak: 0xa86a34, skin: 0x94602c }), 0, 3.4); for (const s of both) bowl(b, s * 7.6, 10.95, F - 1.2, 0.7)
  // the round hall: painted panels between flat piers, blue tiles over them, half-round windows, and the dome with its ribs
  const R = 15.4, z = 13.5; dome(b, 0, z, R, 16.4, 11.2, { from: 8, drum: C1, rib: PALE, ribs: 20, steps: 2, win: 10, winR: 2.6, band: [[9.2, 9.6, WHITE], [10.9, 11.2, WHITE]], sides: 30, hole: 0.2 })
  b.at(0, 0, z, () => { b.lathe([[R, 0], [R, 8]], b.level ? 20 : 6, C1, 0.62, tau - 0.62); b.lathe([[R + 0.08, 0], [R + 0.08, 1.5]], b.level ? 20 : 6, BLUE, 0.62, tau - 0.62) })
  if (b.level) for (const i of range(20)) { const front = i < 2 || i > 17, M = K.arcOut(0, z, R, ((i + 0.5) * tau) / 20); pane(b, M, -0.5, 0.5, front ? 8 : 0, 15.4, 0.22, PALE); const Q = K.arcOut(0, z, R, (i * tau) / 20); if (!front) pane(b, Q, -1.5, 1.5, 2.8, 8.6, 0.12, i % 2 ? BLUE : RED); chequer(Q, -2.4, 2.4, 9.75, 1) }
  // the smaller rooms round it, with garden between them
  b.lite = true
  for (const s of both) { if (b.level) { block(b, s > 0 ? 9 : -20, s > 0 ? 20 : -9, -26, -6, 8.6, { ...o, n: 3, bay: () => 'semi' }); vault(b, s * 14.5, -16, 10.6, 20.4, 8.6, 4, { face: C1 }) } else b.box(s * 14.5, 0, -16, 11, 10.6, 20, TILE, 'fblrt'); court(b, s > 0 ? 15 : -21.8, s > 0 ? 21.8 : -15, -5, 30, { trees: 4, h: 6.5 }) }
  court(b, -9, 9, -31, -2.5, { water: [-5.5, 5.5, -28, -7], ground: SAND }); chimney(b, 21, -28, 0, 14, RED)
}

// ================================================================ Philip: nobody knows these baths. The front and the hall are done and in use; behind, a wing is still going up, with a crane over the roofs (a guess)
function philip(b) {
  const X = 20, F = 23.44, B = 23.7, H = 7.4, D = 5, C1 = 0xdfe0b4, GREEN = 0x4c7d57, OCHRE = 0xe0a13a, RAW = 0xc97b52, N = near(b), o = { color: C1, foot: GREEN, paint: [OCHRE, 0x9c4632], deep: 1.2 }, m = faceTo(0, F), WOOD = 0xa87040
  side(b, 'l', X, -B, F - 0.05, H, D, { ...o, n: 7, bay: (i) => (i % 2 ? 'win' : b.level ? 'niche' : 0) }); side(b, 'r', X, -4, F - 0.05, H, D, { ...o, n: 4, bay: (i) => (i % 2 ? 'win' : b.level ? 'niche' : 0) }); side(b, 'b', B, -X, 1, H, D, { ...o, n: 4, bay: () => 'win' })
  for (const s of both) { const q = s > 0 ? [6.4, X] : [-X, -6.4]
    wall(b, m, ...q, H, { ...o, n: 2, bay: (i) => ((s > 0 ? i : 1 - i) ? 'niche' : 'semi') })
    roof(b, m, ...q, H, D, 2.4, s > 0 ? 'r' : 'l')
    pillar(b, s * 5, 23.62, 7, 0.5, S.cipollino, { deep: 0.6 }); pane(b, faceTo(s * 6.4, F - 6.1, (s * pi) / 2), -6.1, 6.1, 0, 10, 0, dim(C1, 0.94)) }
  porch(b, F, 3.87, 6.1, 12, 7.9, { wallC: 0xc9764a, foot: GREEN }); gateWall(b, F, 6.4, 3.87, 3.5, 10, { color: C1, foot: GREEN, other: OCHRE }); crown(b, m, -6.4, 6.4, 10, 0.9); letters(b, m, 'PHILIPPI', 0, 8.2, 0.8, 8, 0x3f5f34); pane(b, faceTo(0, F - 12.2, pi), -6.4, 6.4, 0, 10, 0, C1); b.at(0, 10, F - 6.1, () => gabled(b, -6.4, 6.4, -6.1, 6.1, 0.05, 1.8, { hip: 2.5, out: 0.3 }))
  crowd(b, [['oil', -6.1, F + 0.2], ['bather', -7.3, F + 0.1], ['keeper', 6.2, F + 0.1]])
  // the finished hall, and its warm rooms on the left
  block(b, -8, 8, -9, 11, 11, { ...o, deep: 0, n: 3, bay: () => 'semi', f: { n: 1, bay: () => 0 }, b: { n: 1, bay: () => 0 } }); vault(b, 0, 1, 15.6, 20.4, 11, 6.2, { face: C1 }); dome(b, -10.5, -14.5, 4.6, 8.6, 4, { drum: C1, win: 6, winR: 1.3, ribs: 8, steps: 1, sides: 16 }); court(b, -15.4, -8, -4, 18.4, { trees: 3, h: 6 }); flat(b, 8, 15.4, -4, 18.4, 0.05, 0xcfa878); if (b.level) for (const i of range(5)) b.box(10 + (i % 3) * 2.1, i > 2 ? 1 : 0, 13.5 - (i % 2) * 1.6, 1.9, 1, 1.4, N ? b.jit(WHITE, 0.05) : WHITE)
  flat(b, -15.4, 3, -19.2, -9, 0.06, SAND); chimney(b, -13.5, -4.2, 0, 13, 0xb87a4a)
  // the wing in work, back right: bare brick in steps, two arches of a wooden frame waiting for their vault, planks and poles
  const zs = [-24, -20, -16, -12, -8, -4], hs = [6.4, 8.2, 8.2, 7, 5.2]
  for (const [i, h] of hs.entries()) { const z = (zs[i] + zs[i + 1]) / 2; b.box(X - 0.55, -1, z, 1.1, h + 1, 4, N ? b.jit(RAW, 0.04) : RAW, 'fblrt'); if (N) for (let y = 1.3; y < h; y += 1.4) pane(b, faceTo(X, z, pi / 2), -2, 2, y, y + 0.16, 0.03, 0xe3b48a); if (b.level) arch(b, faceTo(X, z, pi / 2), 0, 1.6, h - 3, 1.1, { back: 0x4a2a20, ring: RAW, bars: false, glow: 0 }) }
  for (const [i, h] of [5.4, 7.6, 7.6].entries()) b.box(3.5 + i * 4, 0, -B + 0.55, 4, h, 1.1, N ? b.jit(RAW, 0.04) : RAW, 'fblrt'); b.box(3.2, 0, -14, 1, 7.6, 18, RAW, 'fblrt'); flat(b, 3.7, X - 1, -B + 1, -4, 0.06, 0xcfa878)
  const wood = (p, q, r = 0.16) => b.level && b.limb(p, q, r, r, WOOD, N ? 5 : 3, false)
  for (const z of b.level ? [-20.5, -15.5, -10.5] : [-15.5]) { const c = 11.6, R = 7.6, n = 7, p = (i, k = 1) => [c - cos((i * pi) / n) * R * k, 7.4 + sin((i * pi) / n) * 5 * k, z]; for (const i of range(n)) { const A = p(i), Q = p(i + 1), I = p(i, 0.88), J = p(i + 1, 0.88); b.both(() => b.quad(A, Q, J, I, WOOD)); if (N) for (const [e, f] of [[A, Q]]) b.quad(e, f, [f[0], f[1], z - 0.5], [e[0], e[1], z - 0.5], dim(WOOD, 1.1)) } wood([c, 0, z], [c, 12.2, z], 0.2); wood([c - R, 7.3, z], [c + R, 7.3, z], 0.2); wood([c, 7.4, z], p(2)); wood([c, 7.4, z], p(5)) }
  if (b.level) for (const i of range(5)) { const x = 6 + i * 3; b.box(x + 0.6, 7.5, -15.5, 0.5, 0.12, 10.6, b.jit(0xc49a66, 0.06), 'fblrtd') }
  if (b.level) for (const z of [-22, -18, -14, -10, -6]) { wood([X + 0.3, 0, z], [X + 0.3, 10.4, z], 0.09) } if (N) for (const y of [3, 5.6, 8.2]) { wood([X + 0.3, y, -23], [X + 0.3, y, -5], 0.07); b.box(X + 0.05, y, -14, 0.36, 0.08, 17, 0xc49a66, 'flrtd') }
  crane(b, 10.4, 2.5, WOOD)
}
// A treadwheel crane on the unfinished walls, its arm over the hall's ridge so that it is seen from the street: a block of stone hangs from it.
function crane(b, x, z, WOOD) {
  const N = near(b), g = 0.4, top = [x - 1.4, 25, z + 6], foot = [x + 1.4, g, z - 3], w = (p, q, r) => (b.level ? b.limb(p, q, r, r * 0.8, WOOD, N ? 6 : 3, false) : b.both(() => b.quad([p[0] - r, p[1], p[2]], [p[0] + r, p[1], p[2]], [q[0] + r, q[1], q[2]], [q[0] - r, q[1], q[2]], WOOD)))
  for (const s of both) { w([foot[0] + s * 2, g, foot[2]], top, 0.42); if (b.level) w([foot[0] + s * 2.2, g, foot[2] - 6], [top[0], top[1] - 1, top[2]], 0.07) }
  if (b.level) for (const t of [0.2, 0.4, 0.6, 0.78]) { const p = foot.map((v, i) => v + (top[i] - v) * t), d = 2.1 * (1 - t); b.limb([p[0] - d, p[1], p[2]], [p[0] + d, p[1], p[2]], 0.14, 0.14, WOOD, 4) }
  b.box(foot[0], 0, foot[2] - 1, 6.6, 0.4, 5, dim(WOOD, 0.8), 'fblrtd')
  // the wheel, a man walking in it, the rope and its load
  const R = 2.5, c = [foot[0], g + R + 0.2, foot[2] - 2], n = N ? 14 : b.level ? 9 : 6
  b.at(...c, () => { for (const o of b.level ? [-0.55, 0.55] : [0]) for (const i of range(n)) { const a = (i * tau) / n, e = ((i + 1) * tau) / n, q = (t, r) => [o, sin(t) * r, cos(t) * r]; b.both(() => b.quad(q(a, R - 0.42), q(e, R - 0.42), q(e, R), q(a, R), WOOD)); if (b.level && i % 2 === 0) b.both(() => { const d = 0.05; b.quad(q(a - d, 0.2), q(a + d, 0.2), q(a + d * 0.3, R - 0.3), q(a - d * 0.3, R - 0.3), dim(WOOD, 1.1)) }) } if (b.level) for (const i of range(n)) { const a = ((i + 0.5) * tau) / n; b.at(0, sin(a) * (R - 0.1), cos(a) * (R - 0.1), () => b.box(0, 0, 0, 1.1, 0.07, 0.7, 0xc49a66, 'td'), 0, 1, -a + pi / 2) } if (N) b.at(0, -R + 0.25, 0.3, () => man(b, { tunic: 0x9a5a34, cloak: 0x9a5a34, skin: 0xb5734c }), 0, 1.9) })
  if (!b.level) return
  b.blob(top[0], top[1] - 0.4, top[2], 0.5, 0.6, 0.5, dim(WOOD, 0.7), 6); const l = [top[0], 18.2, top[2]]; b.limb([top[0], top[1] - 0.6, top[2]], [l[0], l[1] + 1.7, l[2]], 0.06, 0.06, P.rope, 3, false); b.limb([top[0], top[1] - 0.5, top[2]], [c[0], c[1], c[2]], 0.05, 0.05, P.rope, 3, false)
  b.sway(0.03, () => { b.box(l[0], l[1], l[2], 2.2, 1.1, 1.3, WHITE, 'fblrtd'); if (N) for (const s of both) b.limb([l[0], l[1] + 1.7, l[2]], [l[0] + s * 0.9, l[1] + 1.1, l[2]], 0.05, 0.05, P.rope, 3, false) })
}
export default { id: 'kit-bigbaths', kind: 'grand', name: 'The great baths', pieces: { 'bigbath-constantine': { draw: constantine }, 'bigbath-constantine-back': { draw: constantineBack }, 'bigbath-trajan': { draw: trajan }, 'bigbath-trajan-back': { draw: trajanBack }, 'bigbath-neronis': { draw: nero }, 'bigbath-agrippa': { draw: agrippa }, 'bigbath-philip': { draw: philip } } }
