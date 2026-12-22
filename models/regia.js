// The Regia, the office of the high priest beside the Sacred Way, January 49 BC, as mended after the fire of 148 BC. One piece, `house`: three rooms under a sagging roof, a crooked court with two laurels, the skull of
// last October's horse in its necklace of loaves. All measures come from D in gallery/plan/regia.js. Sources and guesses: sources/regia.md.
import { C, P, dim, mix, pi, lamp, fleck, ridge, patch, prop, casement } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D } from '../gallery/plan/regia.js'
const tau = 2 * pi, { sin, cos, hypot, max, min } = Math, both = [1, -1], { STONE: S, range, faceTo, pane, slab } = K, { V } = M, lerp = (a, c, t) => a + (c - a) * t, mid = (p, q, t = 0.5) => p.map((v, i) => lerp(v, q[i], t))
const CLAY = 0xdba868, TUFA = 0x94805f, DARK = 0x7f6c52, LIME = 0xf0dfb8, POST = 0x7a4a2e, TILES = [0xb9683f, 0xa4552f, 0xc07a4e, 0x9c5f40, 0xad6a3a], MOSS = [0x9a8450, 0xa4552f, 0xa9714a, 0xb9683f], NEW = [0xe88a50, 0xe07c45], BONE = [1.1, 1.02, 0.82], LOAF = 0xd08a3c, RED = 0x9c3324
// A wall from corner to corner, leaning and sinking as they do; u runs from the first corner, h out of the wall. Seen from outside when you walk it with the house on your left.
function crook(p, q) {
  const l = hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-d[1], d[0]], H = max(p[2], q[2])
  const map = (u, v, h) => { const t = u / l, k = v / H; return [p[0] + d[0] * u + lerp(p[3], q[3], t) * k + n[0] * h, v * lerp(p[2], q[2], t) / H, p[1] + d[1] * u + lerp(p[4], q[4], t) * k + n[1] * h] }
  return { map, l, H, back: (u, v, h) => map(l - u, v, -h) }
}
const FRONT = crook(D.A, D.B), RIGHT = crook(D.B, D.C), BACK = crook(D.C, D.E), LEFT = crook(D.E, D.A)
const hole = ({ u, w, low = 0, h }) => [u - w / 2, u + w / 2, low, h]

// Old plaster over a foot of big grey tufa blocks.
function oldWall(b, W, holes = [], { foot = 1.25, color = CLAY } = {}) {
  const { map, l, H } = W
  K.skin(b, map, 0, l, foot, H, color, { holes, du: b.level ? 2.2 : 99, dv: b.level ? 1.2 : 99, vary: b.level ? 0.035 : 0 })
  if (b.level === 2) { K.skin(b, map, 0, l, 0, foot, dim(TUFA, 0.6), { holes, du: 99, dv: 99, vary: 0 }); b.courses((u, v, h) => map(u, v, h + 0.07), 0, l, [0, foot * 0.52, foot], (i) => (i ? 1.15 : 1.5), { color: (i) => (i ? TUFA : DARK), vary: 0.12, holes, joint: 0.045, sunk: 0.05 }); K.skin(b, (u, v, h) => map(u, foot, v), 0, l, 0, 0.07, TUFA, { holes: holes.filter((q) => q[2] < foot).map((q) => [q[0], q[1], -1, 9]), du: 99 }) }
  else K.skin(b, map, 0, l, 0, foot, mix(TUFA, DARK, 0.5), { holes, du: 99, dv: 99, h: b.level ? 0.05 : 0, vary: 0 })
}
function roof(b) {
  const [r0, r1] = D.ridge, L = b.level, e = D.eave, top = (u) => { const p = mid(r0, r1, u); return [p[0], p[2] - D.sag * sin(pi * u), p[1]] }
  const eave = (p, q, s) => (u) => { const t = (s > 0 ? lerp(-0.026, 1.04, u) : lerp(-0.04, 1.026, u)); return [lerp(p[0] + p[3], q[0] + q[3], t), lerp(p[2], q[2], t) - 0.22 - 0.1 * sin(pi * u), lerp(p[1] + p[4], q[1] + q[4], t) + s * e] }
  for (const [low, turn, len, sd] of [[eave(D.A, D.B, 1), false, FRONT.l, 1], [eave(D.C, D.E, -1), true, BACK.l, 2]]) {
    const map = (u, s, h) => { const p = low(u), q = top(turn ? 1 - u : u), t = 0.1 + h; return [lerp(p[0], q[0], s), lerp(p[1], q[1], s) + t, lerp(p[2], q[2], s)] }
    if (L === 2) { const n = 6; for (let i = 0; i < n; i++) b.flag(2, () => b.tiles((u, s, h) => map((i + u) / n, s, h + (i === 4 && sd === 1 ? 0.03 : 0)), 4, 3, i === 4 && sd === 1 ? NEW : fleck(i, sd) > 0.62 ? MOSS : TILES, { cover: 0.44, high: 0.12, vary: 0.09 })) }
    else { const n = L ? 12 : 6, m = L ? 2 : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.both(() => b.quad(map(i / n, j / m, 0.05), map((i + 1) / n, j / m, 0.05), map((i + 1) / n, (j + 1) / m, 0.05), map(i / n, (j + 1) / m, 0.05), i === Math.floor(n * 0.72) && sd === 1 ? 0xd9763f : dim(0xad623a, i % 2 ? 0.9 : 1.04))) }
    if (L === 2) for (let i = 0; i <= 13; i++) { const u = lerp(0.045, 0.955, i / 13), p = map(u, 0.02, -0.14), q = map(u, 0.24, -0.14); b.limb(p, q, 0.075, 0.075, POST, 4) } // rafter ends
  }
  const n = L === 2 ? 7 : L ? 6 : 3; for (let i = 0; i < n; i++) { const p = top(i / n), q = top((i + 1) / n), up = (v) => [v[0], v[1] + 0.13, v[2]]; if (L === 2) ridge(b, up(p), up(q), 0.19); else b.limb([p[0], p[1] + 0.06, p[2]], [q[0], q[1] + 0.06, q[2]], 0.17, 0.17, 0xe8854e, 4) }
  for (const [W, r, ink] of [[LEFT, r0, CLAY], [RIGHT, r1, CLAY]]) { // gable ends, with a tie beam and two crossed boards
    const p = W.map(0, W.H, 0), q = W.map(W.l, W.H, 0), t = [r[0], r[2] + 0.02, r[1]]; b.tri(p, q, t, ink); if (!L) continue
    const s = r === r0 ? -0.09 : 0.09, o = (v, k = 1) => [v[0] + s * k, v[1], v[2]]; b.limb(o(p), o(q), 0.1, 0.1, POST, 4); for (const v of [p, q]) { const w = [v[0], v[1] - 0.12, v[2] + (v[2] > t[2] ? 0.42 : -0.42)]; b.limb(o(w, 4.6), o([t[0], t[1] + 0.42, t[2] + (v[2] > t[2] ? -0.28 : 0.28)], 4.6), 0.09, 0.07, POST, 4) }
  }
}
// The skull of the October horse, 1 long, looking down and out of the wall (+z), with a garland of bread round it.
function skull(b) {
  const L = b.level
  if (!L) { K.pane(b, faceTo(0, 0.1), -0.27, 0.27, -0.75, 0.42, 0, BONE); b.quad([-0.62, -0.5, 0.06], [0.62, -0.5, 0.06], [0.62, 0.55, 0.06], [-0.62, 0.55, 0.06], LOAF); return }
  const out = [[0.16, -0.78], [0.2, -0.45], [0.17, -0.15], [0.34, 0.12], [0.31, 0.36], [0.14, 0.5], [-0.14, 0.5], [-0.31, 0.36], [-0.34, 0.12], [-0.17, -0.15], [-0.2, -0.45], [-0.16, -0.78]]
  b.at(0, 0, 0.12, () => { b.relief(out, 0.3, BONE, 0.66, 0.7); for (const s of both) { const q = [[0.12, 0.08], [0.27, 0.1], [0.25, 0.26], [0.13, 0.22]].map(([x, y]) => [s * x, y, 0.29]); b.quad(...(s > 0 ? q : q.reverse()), 0x3a261c); const e = [[0.03, -0.62], [0.11, -0.58], [0.09, -0.36], [0.03, -0.42]].map(([x, y]) => [s * x, y, 0.33]); b.quad(...(s > 0 ? e : e.reverse()), 0x4a3226) } for (let i = 0; i < 5; i++) b.box(-0.12 + i * 0.06, -0.86, 0.14, 0.05, 0.1, 0.1, BONE, 'flrd') })
  const n = L === 2 ? 13 : 7; for (let i = 0; i < n; i++) { const a = (i * tau) / n + 0.24, x = sin(a) * 0.68, y = cos(a) * 0.72 - 0.08; b.at(x, y, 0.13, () => { b.lathe([[0.17, 0], [0.18, 0.06], [0.1, 0.13], [0, 0.14]], L === 2 ? 7 : 5, b.jit(LOAF, 0.1)); if (L === 2) for (const t of [0, pi / 2]) b.at(0, 0.135, 0, () => b.box(0, 0, 0, 0.26, 0.012, 0.03, dim(LOAF, 0.55), 't'), t) }, 0, 1, pi / 2) }
  if (L === 2) for (const s of both) b.sway(0.03, () => b.both(() => { b.quad([s * 0.5, 0.5, 0.14], [s * 0.66, 0.5, 0.14], [s * 0.78, -1.05, 0.12], [s * 0.6, -1.0, 0.12], RED) }))
}
function ram(b) { // for the ninth of January: a ram with ribbons on its horns, quite unaware of the calendar
  const W = [1.05, 0.97, 0.78], n = b.level === 2 ? 8 : 5; b.blob(0, 0.72, 0, 0.36, 0.36, 0.6, W, n); for (const x of both) for (const z of both) b.limb([x * 0.18, 0.5, z * 0.34], [x * 0.18, 0, z * 0.36], 0.07, 0.055, 0x6a5040, 4, false)
  b.blob(0, 1.0, 0.62, 0.2, 0.22, 0.26, 0x7a5c48, 6); if (b.level < 2) return; b.blob(0, 1.12, 0.5, 0.22, 0.16, 0.18, W, 6)
  for (const s of both) { const h = [[0.14, 1.16, 0.56], [0.3, 1.22, 0.42], [0.36, 1.04, 0.38], [0.32, 0.92, 0.54], [0.36, 0.96, 0.68]]; for (let i = 0; i < 4; i++) b.limb([s * h[i][0], h[i][1], h[i][2]], [s * h[i + 1][0], h[i + 1][1], h[i + 1][2]], 0.085 - i * 0.015, 0.07 - i * 0.015, 0xd8b98a, 5, false); b.both(() => b.quad([s * 0.3, 1.2, 0.42], [s * 0.38, 1.2, 0.42], [s * 0.42, 0.7, 0.36], [s * 0.34, 0.68, 0.36], RED)) }
}
function laurel(b, x, z, h, k) {
  const T = [0x35603a, 0x4d8042, 0x79a552]; if (b.level) { b.limb([x, 0, z], [x + 0.12 * k, h * 0.5, z], 0.13, 0.1, 0x6e4a32, 5, false); b.limb([x + 0.12 * k, h * 0.45, z], [x + 0.4 * k, h * 0.72, z + 0.2], 0.08, 0.05, 0x6e4a32, 4, false) }
  b.sway(0.03, () => { for (const [i, [a, y, c, r, t]] of [[0, 0.58, 0, 0.95, 0.75], [0.45 * k, 0.72, 0.3, 0.75, 0.62], [-0.35 * k, 0.76, -0.25, 0.7, 0.6], [0.05, 0.86, 0, 0.6, 0.62]].entries()) if (b.level || i === 0 || i === 3) M.clump(b, x + a, h * y, z + c, r, t, { tones: T, seed: i + k, n: 7 }) })
}

function house(b) {
  const L = b.level, d = hole(D.door), m = hole(D.mars), o = hole(D.ops), f = FRONT.map
  // ---- the four walls. The back door faces the front one, so you look right through to the laurels
  const [x0, x1] = D.room, bu = BACK.l * 0.5 - 0.15, bd = [bu - 0.85, bu + 0.85, 0, 2.5]
  oldWall(b, FRONT, L ? [d, m, o] : []); oldWall(b, RIGHT); oldWall(b, BACK, L ? [bd] : []); oldWall(b, LEFT)
  roof(b)
  if (!L) { pane(b, f, d[0], d[1], 0, d[3], 0.06, 0x4a2c1c); b.lit(1.2, () => pane(b, f, m[0], m[1], m[2], m[3], 0.06, 0x8a3222)); pane(b, f, o[0], o[1], 0, o[3], 0.06, POST); pane(b, f, 0, FRONT.l, 3.0, 3.32, 0.06, RED) }
  // ---- the way through the middle room
  if (L) {
    const inner = 0.012, yT = 3.05, zf = (x) => lerp(D.A[1], D.B[1], (x - D.A[0]) / (D.B[0] - D.A[0])) - 0.02, zb = (x) => lerp(D.E[1], D.C[1], (x - D.E[0]) / (D.C[0] - D.E[0])) + 0.02
    b.quad([x0, 0.05, zf(x0)], [x1, 0.05, zf(x1)], [x1, 0.05, zb(x1)], [x0, 0.05, zb(x0)], 0xb39a76); b.quad([x0, yT, zb(x0)], [x1, yT, zb(x1)], [x1, yT, zf(x1)], [x0, yT, zf(x0)], 0x6a4630)
    for (const [x, s] of [[x0, 1], [x1, -1]]) { const q = [[x, 0, zf(x)], [x, 0, zb(x)], [x, yT, zb(x)], [x, yT, zf(x)]]; b.quad(...(s > 0 ? q : q.reverse()), 0xc98d5a); const e = [[x + s * inner, 0, zf(x)], [x + s * inner, 0, zb(x)], [x + s * inner, 1.0, zb(x)], [x + s * inner, 1.0, zf(x)]]; b.quad(...(s > 0 ? e : e.reverse()), 0x8a3a2a) }
    const thick = 0.42; for (const [W, h] of [[FRONT, d], [BACK, bd]]) { // linings and frames of the two doors
      const g = W.map; b.quad(g(h[0], 0, -thick), g(h[0], 0, 0), g(h[0], h[3], 0), g(h[0], h[3], -thick), P.tufa, 0.8, 0.9, 0.9, 0.8); b.quad(...[g(h[1], 0, 0), g(h[1], 0, -thick), g(h[1], h[3], -thick), g(h[1], h[3], 0)], P.tufa, 0.9, 0.8, 0.8, 0.9); b.quad(g(h[0], h[3], -thick), g(h[1], h[3], -thick), g(h[1], h[3], 0), g(h[0], h[3], 0), dim(POST, 0.8))
      K.bar(b, g, h[0] - 0.35, h[3] + 0.15, h[1] + 0.35, h[3] + 0.19, 0.3, 0.16, POST); for (const u of [h[0] - 0.12, h[1] + 0.12]) K.bar(b, g, u, 0, u, h[3], 0.22, 0.13, P.tufa)
      b.quad(...[g(h[1] + 0.02, h[3], -thick), g(h[0] - 0.02, h[3], -thick), g(h[0] - 0.02, yT, -thick), g(h[1] + 0.02, yT, -thick)], 0xb07a4c)
    }
    { const g = FRONT.map, w = D.door.w / 2; for (const [u, s] of [[d[0], 1], [d[1], -1]]) { const p = g(u + s * 0.05, 0.06, -0.42), q = g(u + s * 0.12, 0.06, -0.42 - w); b.at((p[0] + q[0]) / 2, 0.06, (p[2] + q[2]) / 2, () => b.box(0, 0, 0, 0.08, D.door.h - 0.1, w, 0x6d3c24, 'fblrt'), Math.atan2(p[0] - q[0], p[2] - q[2])) } }
    b.at(-0.35, 0.05, 2.9, () => { b.lathe([[0.62, 0], [0.62, 0.22], [0.48, 0.24], [0, 0.2]], 10, [TUFA, TUFA, 0x3a2822]); b.lit(1.5, () => { for (const [x, z, h] of [[0, 0, 0.5], [0.16, 0.1, 0.32], [-0.14, 0.06, 0.36]]) b.at(x, 0.2, z, () => b.lathe([[0.1, 0], [0.13, 0.12], [0, h]], 5, [C.ember, C.flame])) }) })
  }
  // ---- the room of Mars: five spears and a shield behind a bronze grille
  if (L) {
    const deep = 0.85, g = f; pane(b, g, m[0], m[1], m[2], m[3], -deep, 0x9a2f22); b.quad(g(m[0], m[2], 0), g(m[0], m[2], -deep), g(m[0], m[3], -deep), g(m[0], m[3], 0), 0x7a2a20); b.quad(g(m[1], m[2], -deep), g(m[1], m[2], 0), g(m[1], m[3], 0), g(m[1], m[3], -deep), 0x7a2a20); b.quad(g(m[0], m[2], 0), g(m[1], m[2], 0), g(m[1], m[2], -deep), g(m[0], m[2], -deep), P.tufa); b.quad(g(m[0], m[3], -deep), g(m[1], m[3], -deep), g(m[1], m[3], 0), g(m[0], m[3], 0), 0x5a3022)
    for (const [p, q, r, s, t] of [[m[0] - 0.3, m[3] + 0.13, m[1] + 0.3, m[3] + 0.13, 0.26], [m[0] - 0.2, m[2] - 0.09, m[1] + 0.2, m[2] - 0.09, 0.18], [m[0] - 0.1, m[2], m[0] - 0.1, m[3], 0.2], [m[1] + 0.1, m[2], m[1] + 0.1, m[3], 0.2]]) K.bar(b, g, p, q, r, s, t, 0.13, t > 0.24 ? POST : P.tufa)
    const c = (m[0] + m[1]) / 2; for (let i = 0; i < 5; i++) { const u = lerp(m[0] + 0.25, m[1] - 0.25, i / 4), A = g(u, m[2] + 0.02, -0.5), B = g(u + 0.05 * (i - 2), m[3] - 0.42, -0.62), T0 = g(u + 0.055 * (i - 2), m[3] - 0.06, -0.64); b.limb(A, B, 0.035, 0.03, 0xb07a4a, 4, false); b.limb(B, T0, 0.085, 0.008, S.gilt, 4) }
    for (const v of [0.42, -0.42]) K.on(b, g, c, (m[2] + m[3]) / 2 + v - 0.08, -0.46, () => b.at(0, 0, 0, () => b.lathe([[0.42, 0, 0.8], [0.4, 0.05], [0.12, 0.12], [0, 0.18]], L === 2 ? 11 : 7, [GOLDISH, 0xb5762e, S.gilt]), 0, 1, pi / 2)) // the shield is shaped like an eight
    if (L === 2) b.both(() => { for (let i = 1; i < 9; i++) { const u = lerp(m[0], m[1], i / 9); pane(b, g, u - 0.018, u + 0.018, m[2], m[3], -0.1, V.bronze) } for (const v of [0.33, 0.66]) { const y = lerp(m[2], m[3], v); pane(b, g, m[0], m[1], y - 0.02, y + 0.02, -0.09, V.bronze) } })
    // Ops: a low, narrow door, always shut, a sheaf of wheat over it
    M.blindDoor(b, g, D.ops.u, 0.05, D.ops.w, D.ops.h, { trim: P.tufa, dark: 0x6a3a24 }); for (const [u, v, w, h] of [[-0.2, 0.95, 0.3, 1.5], [0.2, 0.95, 0.3, 1.5]]) pane(b, g, D.ops.u + u - w / 2, D.ops.u + u + w / 2, 0.15, 0.15 + h, 0.09, 0x8a5030)
    K.on(b, g, D.ops.u, D.ops.h + 0.4, 0.1, () => { for (let i = 0; i < (L === 2 ? 9 : 5); i++) { const a = (i / (L === 2 ? 8 : 4) - 0.5) * 1.5; b.limb([-sin(a) * 0.22, -0.2, 0], [sin(a) * 0.55, 0.26 + cos(a) * 0.34, 0.02], 0.02, 0.055, P.grain, 3) } b.box(0, -0.06, 0.03, 0.2, 0.1, 0.12, RED, 'flrtd') })
    // the old whitewashed board, its hooks and nothing on it
    const u = 16.0; pane(b, g, u - 0.95, u + 0.95, 1.5, 2.6, 0.13, 0x6d3c24); pane(b, g, u - 0.85, u + 0.85, 1.58, 2.52, 0.16, [1.02, 0.96, 0.78]); if (L === 2) { for (let i = 0; i < 6; i++) pane(b, g, u - 0.72, u - 0.72 + 0.5 + 0.8 * fleck(i, 4), 1.68 + i * 0.13, 1.71 + i * 0.13, 0.17, 0xd9c7a2); for (const q of [-0.8, 0.8]) K.bar(b, g, u + q, 2.6, u + q, 2.85, 0.05, 0.12, P.iron) }
    // a run of old painted clay plaques under the eaves, some lost
    for (let i = 0; i < 15; i++) { const w = FRONT.l / 15, a = i * w + 0.05, z = (i + 1) * w - 0.05; if (i === 6 || i === 11) continue; pane(b, g, a, z, 3.02, 3.36, 0.07, i % 2 ? 0xa8402a : 0xe2b46a); if (L === 2) { const c0 = (a + z) / 2; for (const k of [-0.32, 0, 0.32]) b.quad(g(c0 + k, 3.08, 0.085), g(c0 + k + 0.1, 3.19, 0.085), g(c0 + k, 3.3, 0.085), g(c0 + k - 0.1, 3.19, 0.085), i % 2 ? 0xe8c684 : 0x5a2f2c) } }
  }
  // ---- wear: patches, cracks, a prop, iron clamps
  patch(b, f, 6.95, 2.2, 1.1, 1.0, 'mud', 0x9c6a42); patch(b, f, 11.9, 2.35, 1.5, 0.75, 'mend', 0xf0dfb8); patch(b, f, 2.2, 1.45, -0.5, 1.4, 'crack'); patch(b, RIGHT.map, 3.6, 2.2, 1.8, 1.0, 'rubble', 0x8f7353); patch(b, LEFT.map, 5.0, 1.75, 0.35, 1.6, 'crack'); patch(b, BACK.map, 13.6, 2.2, 1.6, 0.8, 'rubble', 0x8f7353)
  { const h = f(17.4, 2.75, 0.06), q = f(17.6, 0, 1.5); prop(b, [q[0], q[2]], h, [0.05, 1], 0.14, POST); const h2 = LEFT.map(0.75, 2.5, 0.06); prop(b, [-9.6, 0.75], h2, [-1, 0], 0.13, POST) }
  // ---- the horse's skull on the end towards the square
  { const [x, , z] = LEFT.map(LEFT.l * 0.52, 3.35, 0); b.at(x, 3.35, z, () => skull(b), -pi / 2 - 0.07, 1.5) }
  // ---- the court: a crooked wall, a gate on the Sacred Way, a shed along one side
  for (const [p, q, gate] of [[D.C, D.I], [D.I, D.H, true], [D.H, D.G], [D.G, D.E]]) {
    const a = p === D.C ? [p[0], p[1], 2.4, 0, 0] : p, c = q === D.E ? [q[0], q[1], 2.5, 0, 0] : q, W = crook(a, c), hs = gate ? [hole(D.gate)] : []; if (gate) hs[0][3] = W.H + 1
    oldWall(b, W, L ? hs : [], { foot: 1.0 }); if (gate && !L) pane(b, W.map, hs[0][0], hs[0][1], 0, 2.1, 0.06, POST)
    if (L) for (const [u0, u1] of gate ? [[0, hs[0][0]], [hs[0][1], W.l]] : [[0, W.l]]) { K.skin(b, (u, v, h) => W.map(u, v, -0.42 - h), u1, u0, 0, W.H, 0xd9a878, { du: 9, dv: 9 }); if (gate) for (const [u, s] of [[u0, -1], [u1, 1]]) if (u > 0.1 && u < W.l - 0.1) b.quad(...(s > 0 ? [W.map(u, 0, 0), W.map(u, 0, -0.42), W.map(u, W.H, -0.42), W.map(u, W.H, 0)] : [W.map(u, 0, -0.42), W.map(u, 0, 0), W.map(u, W.H, 0), W.map(u, W.H, -0.42)]), P.tufa) }
    const cap = (u0, u1) => { const n = L === 2 ? max(2, Math.round((u1 - u0) / 0.55)) : L ? 3 : 1; for (let i = 0; i < n; i++) { const p0 = lerp(u0, u1, i / n), p1 = lerp(u0, u1, (i + 1) / n), t = L ? b.jit(TILES[i % 5], 0.06) : 0xad623a, y = W.H; b.quad(W.map(p0, y - 0.06, 0.16), W.map(p1, y - 0.06, 0.16), W.map(p1, y + 0.2, -0.21), W.map(p0, y + 0.2, -0.21), t); b.quad(W.map(p1, y - 0.06, -0.58), W.map(p0, y - 0.06, -0.58), W.map(p0, y + 0.2, -0.21), W.map(p1, y + 0.2, -0.21), dim(t, 0.9)); if (L) b.quad(W.map(p0, y - 0.06, -0.58), W.map(p1, y - 0.06, -0.58), W.map(p1, y - 0.06, 0.16), W.map(p0, y - 0.06, 0.16), dim(t, 0.6)) } }
    if (gate && L) { cap(0, hs[0][0]); cap(hs[0][1], W.l); const g = W.map; for (const [u, s] of [[hs[0][0], 1], [hs[0][1], -1]]) { K.on(b, g, u, 0, -0.2, () => b.at(0, 0, 0, () => { for (let i = 0; i < 4; i++) b.box(s * (0.1 + i * 0.21), 0.12, 0, 0.09, 1.55 + 0.06 * (i % 2), 0.06, 0x8a5030, 'fblrt'); for (const v of [0.35, 1.35]) b.box(s * 0.41, v, -0.05, 0.8, 0.1, 0.05, POST, 'fbtd') }, s > 0 ? 1.15 : -0.9)) } } else cap(0, W.l)
  }
  { const y = 0.045, ins = (p) => [p[0], y, p[1]], q = [D.E, D.C, D.I, D.H, D.G].map(ins); for (const [i, j] of [[1, 2], [2, 3], [3, 4]]) b.tri(q[0], q[i], q[j], 0xbfa57c) }
  if (L === 2) for (let i = 0; i < 26; i++) { const x = -7.2 + 15 * fleck(i, 2), z = -1.2 - 4.4 * fleck(i, 5), w = 0.35 + 0.3 * fleck(i, 7), e = 0.28 + 0.2 * fleck(i, 9); slab(b, x - w, x + w, z - e, z + e, 0.055 + 0.002 * (i % 5), b.jit(0xcdb48c, 0.08)) }
  for (const [i, [x, z, h]] of D.laurels.entries()) laurel(b, x, z, h, i ? -1 : 1)
  if (!L) return void (lamp(b, 0.2, 1.7, 6.7, 4, 0), lamp(b, -5.0, 1.9, 6.9, 3.5, 0))
  b.at(D.well[0], 0.04, D.well[1], () => M.wellHead(b, 0.5, 0.72, { color: P.tufa })); b.at(D.base[0], 0.04, D.base[1], () => b.lathe([[0.62, 0], [0.62, 0.3], [0.42, 0.34], [0.42, 0.85], [0.5, 0.95], [0, 0.95]], 9, [DARK, DARK, S.peperino, S.peperino, S.peperino]))
  b.at(D.ram[0], 0.05, D.ram[1], () => ram(b), 1.9)
  { const x = D.shed, z0 = -6.0, z1 = -1.1, W = b; for (let i = 0; i < 4; i++) { const z = lerp(z0, z1, i / 3); W.box(x, 0, z, 0.2, 2.15, 0.2, POST, 'fblr'); W.box(x, 0, z, 0.36, 0.16, 0.36, P.tufa, 'fblrt') } b.box(x, 2.15, (z0 + z1) / 2, 0.2, 0.18, z1 - z0 + 0.4, POST, 'fblrd') // the covered side of the court, on wooden posts
    const at = (u, s, h) => [lerp(x - 0.4, 8.6 - 0.25 * u, s), lerp(2.22, 2.92, s) + 0.08 + h, lerp(z0 + 0.1, z1 + 0.35, u)]; L === 2 ? b.flag(2, () => b.tiles(at, 7, 2, TILES, { cover: 0.44, high: 0.12, vary: 0.09 })) : b.both(() => b.quad(at(0, 0, 0.05), at(1, 0, 0.05), at(1, 1, 0.05), at(0, 1, 0.05), 0xad623a))
    if (L === 2) { b.at(7.6, 0.05, -3.4, () => { M.table(b, 0.9, 1.7, 0.85, { legs: V.oak }); b.at(0, 0.86, 0.35, () => M.tablet(b)); b.at(0.05, 0.86, -0.45, () => M.scroll(b, 0.5)) }); b.at(7.9, 0.05, -5.2, () => M.bookBox(b, 0.3, 0.5)) } }
  lamp(b, -0.35, 0.9, 2.9, 5, 0.8); lamp(b, 0.2, 1.7, 6.7, 3.5, 0); lamp(b, -5.0, 1.9, 6.9, 4.5, 0); lamp(b, 6.8, 1.7, -3.4, 3, 0)
  K.torch(b, ...f(7.75, 2.35, 0.02), 0.05)
}
const GOLDISH = 0xc98a3a
export default {
  id: 'regia', kind: 'grand', name: 'The Regia', sub: 'Office of the high priest, Roman Forum, January 49 BC',
  notes: [
    { kind: 'known', text: 'Every October the horses raced on the Field of Mars. The people of the Sacred Way and the Subura fought over the winning horse’s head. If the Sacred Way won, it hung on this wall.' },
    { kind: 'guessed', text: 'An ancient dictionary says the horse’s head was dressed with bread. That the loaves stayed on, that the Sacred Way won in October 50 BC, and the clean skull in January are our guess.' },
    { kind: 'known', text: 'The spears of Mars were kept in here. When they shook by themselves, Rome took it as a warning and wrote it down.' },
    { kind: 'known', text: 'The shrine of Ops, goddess of plenty, was kept narrow on purpose: only the Vestals and a public priest could go in. That is Varro’s explanation.' },
    { kind: 'known', text: 'The high priest once set out a white board with the year’s events at his house, says Cicero. That had stopped by now. The empty board on this wall is our choice.' },
    { kind: 'known', text: 'Fire took the building in 148 BC. The shrine and one of its two laurels stood unharmed in the middle of it. The house was rebuilt on the old crooked plan.' },
    { kind: 'known', text: 'On the ninth of January the “king of sacrifices” offered a ram to Janus here. Nobody has told the ram.' },
  ],
  pieces: { house: { w: 20, d: 15, draw: house, reach: 6 } },
}
