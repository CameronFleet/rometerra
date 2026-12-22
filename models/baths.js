// The neighbourhood baths (balneum): three for the city lots, and a large one with men's and women's sides. Sources and guesses: sources/baths.md
import { P, C, dim, rgb, pi, lamp, faces, pitched, slope, lean, awning, wallLamp, fleck, bar, casement as win, door, oldFace, dado, patch, hipped, pier, archway } from '../kit/parts.js'
const both = [-1, 1], tau = 2 * pi
const range = (n) => Array.from({ length: n }, (_, i) => i)
const lerp = (a, c, t) => a + (c - a) * t
const RAW = 0xb07c4c, TILE = 0xc9653a, TUFA = 0xb9925f, MARBLE = 0xf6ead0, RIM = 0xf3e2c4, INK = 0x33211c, SOOT = 0x3a2a24, DARK = 0x2c1912, SKIN = 0xc9814f, HAIR = 0x3a1f1c
// Waterproof mortar with crushed tile in it, on vaults, domes and pools: rosy where it is new, paler where the sun has been.
const SKINS = [0xe9bd9d, 0xe4b592, 0xedc5a6], LIME = 0xdf9f80, LIME2 = 0xc78468, COPPER = 0xc27a42, LEAD = 0x8d9498
const RED_FLOOR = [0.8, 0.44, 0.3] // crushed tile in mortar, set with white chips
const WATER = 0x2f9aa6, SHINE = 0x8fd6d2, FOAM = 0xd6f0e6, STEAM = [1.75, 1.62, 1.45], SMOKE = [1.12, 1.05, 0.98]
const WHITE = [1.06, 1.01, 0.86], SAFFRON = 0xf0b02e, CRIMSON = 0xc4302b, SEA = 0x2f8fa3, PURPLE = 0x7a2a5a, ROSE = 0xe58f78, MOSS = 0x7f9a44
const up = (c, k = 1.2) => rgb(c).map((v) => v * k), mixed = (a, c, t) => { const q = rgb(c); return rgb(a).map((v, i) => lerp(v, q[i], t)) }

// ---------------------------------------------------------------- walls
const part = ([map], u0, u1) => [(u, v, h) => map(u + (u0 + u1) / 2, v, h), u1 - u0]
const shift = (q, m) => ({ ...q, u0: q.u0 - m, u1: q.u1 - m })
// A storey with wide bays [u0, u1] left open up to `top`; other openings go in `holes`.
function broken(b, F, v0, v1, top, bays, holes, o = {}) {
  let u = -F[1] / 2
  for (const [a, c] of [...bays, [F[1] / 2, 0]]) {
    if (a - u > 0.02) oldFace(b, part(F, u, a), v0, top, P.plaster, holes.filter((q) => q.u0 >= u && q.u1 <= a && q.v0 < top).map((q) => shift(q, (u + a) / 2)), o)
    u = c
  }
  oldFace(b, F, top, v1, P.plaster, holes.filter((q) => q.v0 >= top), o)
}
// Outside walls of a block [x0, x1, z0, z1], H high: open gives each side its openings; sides says which show. foot colour under them.
function block(b, [x0, x1, z0, z1], H, sides, open = {}, { foot = LIME, sh = 1, line = MARBLE, from = 0 } = {}) {
  const F = faces((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0)
  for (const k of sides) { oldFace(b, F[k], from, H, P.plaster, open[k] || [], { foot: from ? 1 : 0.8, step: 3 }); if (b.level && !from && foot) dado(b, F[k], 0, sh, foot, open[k] || [], line) }
  return F
}
const flat = (b, x, z, w, y0, y1, c, glow = 0) => b.lit(glow, () => b.quad([x - w / 2, y0, z], [x + w / 2, y0, z], [x + w / 2, y1, z], [x - w / 2, y1, z], c))
const ground = (b, x0, x1, z0, z1, y = 0.03, c = 0xdcb394) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c)
const plate = (b, map, a, c, v0, v1, color, h = 0, lo = 1) => b.quad(map(a, v0, h), map(c, v0, h), map(c, v1, h), map(a, v1, h), color, lo, lo, 1, 1)
function lintel(b, x, z, w, y, t = 0.28) { b.box(x, y, z + 0.06, w + 0.5, t, 0.3, P.wood, b.level ? 'fltrd' : 'f') }
function room(b, x, z, w, v0, h, D, { back = 0xd9a56c, side = 0xb07850, floor = 0xcfa884 } = {}) {
  const a = x - w / 2, c = x + w / 2, t = v0 + h, e = z - D
  b.quad([a, v0, z], [a, v0, e], [a, t, e], [a, t, z], side); b.quad([c, v0, e], [c, v0, z], [c, t, z], [c, t, e], side)
  b.quad([a, v0, e], [c, v0, e], [c, t, e], [a, t, e], back); b.quad([a, t, e], [c, t, e], [c, t, z], [a, t, z], dim(side, 0.7))
  b.quad([a, v0, z], [c, v0, z], [c, v0, e], [a, v0, e], floor); b.quad([a, 0, z], [c, 0, z], [c, v0, z], [a, v0, z], P.travertine)
}
// A wall by itself with a coping of tile, from (x0, z0) to (x1, z1).
function low(b, x0, z0, x1, z1, h, t = 0.3) {
  const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0)
  b.at((x0 + x1) / 2, 0, (z0 + z1) / 2, () => {
    if (!b.level) { b.flag(1, () => b.box(0, 0, 0, l, h + 0.1, t, P.plaster, 'fb')); return b.box(0, h + 0.1, 0, l, 0, t, TILE, 't') }
    b.flag(1, () => b.box(0, 0, 0, l, h, t, P.plaster, 'fblr'))
    const n = b.fine ? Math.max(1, Math.round(l / 1.1)) : 1
    for (let i = 0; i < n; i++) b.box(-l / 2 + (l * (i + 0.5)) / n, h, 0, l / n - (b.fine ? 0.03 : 0), 0.1, t + 0.14, b.fine ? b.jit(TILE, 0.09) : TILE, b.fine ? 'fblrtd' : 'fbt')
  }, yaw)
}
const shade = (b, x, z, w, y, reach, drop) => { if (b.level) return awning(b, x, z, w, y, reach, drop); for (const i of [-1, 0, 1]) { const q = () => b.both(() => b.quad([x + (i - 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y - drop, z + reach], [x + (i + 0.5) * w / 3, y, z], [x + (i - 0.5) * w / 3, y, z], i ? 0xffffff : P.linen)); i ? b.flag(3, q) : q() } }

// ---------------------------------------------------------------- domes and vaults
const skin = (b, i, j, k = 1) => (b.fine ? dim(b.jit(SKINS[Math.floor(fleck(i * 3.7, j * 1.9) * 3)], 0.025), fleck(i, j + 5) < 0.09 ? 1.13 * k : k) : dim(SKINS[0], k * (b.level ? 0.98 + 0.05 * ((i + j) % 2) : 1)))
// A plume of steam or smoke from (x, y, z), inside its hole: one leaning shape, swelling and narrowing like piled-up clouds, thin at the top. s metres big, w wide where it starts.
const PLUME = [[0, 0.5], [0.16, 0.95], [0.3, 0.74], [0.5, 1.15], [0.66, 0.78], [0.82, 0.78], [0.95, 0.5], [1, 0]] // how high, how wide
function puffs(b, x, y, z, s, w, color = STEAM, lean = [0.5, 0.12]) {
  if (!b.level || (!b.fine && s < 0.5)) return
  const p = b.fine ? PLUME : [PLUME[0], [0.55, 1.15], [1, 0]], n = b.fine ? 6 : 4, H = 2.3 * s
  const on = (k, i) => { const [t, r] = p[k], a = ((i + (b.fine ? k * 0.5 : 0)) * tau) / n, R = r * lerp(w, 0.34 * s, Math.min(1, t * 2)); return [x + lean[0] * s * 1.5 * t ** 1.5 + Math.sin(a) * R, y + H * t, z + lean[1] * s * 1.5 * t ** 1.5 + Math.cos(a) * R] }
  b.sway(0.05, () => b.lit(0.2, () => { for (let k = 0; k < p.length - 1; k++) for (let i = 0; i < n; i++) {
    const u = 0.94 + 0.12 * p[k][0], c = color.map((v) => v * u)
    if (p[k + 1][1] === 0) b.tri(on(k, i), on(k, i + 1), on(k + 1, 0), c)
    else if (!b.fine) b.quad(on(k, i), on(k, i + 1), on(k + 1, i + 1), on(k + 1, i), c)
    else { b.tri(on(k, i), on(k, i + 1), on(k + 1, i), c); b.tri(on(k, i + 1), on(k + 1, i + 1), on(k + 1, i), c) }
  } }))
}
// A ring of tiles round a light-hole r wide, on a roof at height y; warm light below, and perhaps the bronze disc on its chains.
function collar(b, x, y, z, r, { disc = false, h = 0.26, open = false } = {}) {
  b.at(x, y, z, () => {
    if (!b.level) return b.lathe([[r + 0.05, 0.02], [0, 0.02]], 6, TILE)
    const n = b.fine ? (r > 0.38 ? 10 : 8) : r > 0.38 ? 6 : 4
    b.lathe(b.fine ? [[r + 0.2, -0.16, 0.8], [r + 0.2, h], [r, h], [r - 0.03, -0.05, 0.5]] : [[r + 0.2, -0.16], [r + 0.2, h], [r * 0.9, h]], n, b.fine ? [TILE, 0xe58a56, 0x7a4632] : [TILE, 0xe58a56])
    if (!open) b.lit(1.9, () => (b.fine || n > 4 ? b.at(0, b.fine ? 0.035 : h - 0.01, 0, () => b.lathe([[r, 0], [0, 0]], n, 0x4a2a1e)) : b.at(0, h - 0.005, 0, () => b.quad([0, 0, r], [r, 0, 0], [0, 0, -r], [-r, 0, 0], 0x4a2a1e))))
    if (disc && b.fine) { b.at(0.03, 0.09, 0.02, () => b.lathe([[r * 0.66, 0], [r * 0.6, 0.05], [0, 0.1]], 10, [C.bronze, 0xb98042]), 0, 1, 0.1); b.box(0, h - 0.06, 0, 2 * r + 0.2, 0.05, 0.05, P.iron, 'fbt'); b.box(0, 0.12, 0, 0.03, h - 0.14, 0.03, P.iron, 'fblr') }
  })
}
// A dome r wide standing at height y. shape 'round' or 'cone' (as in the two old cold rooms at Pompeii).
function dome(b, x, z, r, y, rise, { shape = 'round', hole = 0.4, disc = false, steam = 0, sides = 16, open = false } = {}) {
  const N = b.fine ? sides : b.level ? 9 : 6, m = b.fine ? 5 : b.level ? 3 : 2, end = Math.acos(hole / r)
  const pt = (j) => { const s = j / m; return shape === 'cone' ? [lerp(r, hole, s), rise * s * (1.34 - 0.34 * s)] : [r * Math.cos(end * s), rise * Math.sin(end * s) / Math.sin(end)] }
  b.at(x, y, z, () => b.flag(2, () => {
    for (let j = 0; j < m; j++) for (let i = 0; i < N; i++) {
      const [p, h] = pt(j), [q, g] = pt(j + 1), a = (i * tau) / N, c = a + tau / N, on = (t, R, v) => [Math.sin(t) * R, v, Math.cos(t) * R]
      b.quad(on(a, p, h), on(c, p, h), on(c, q, g), on(a, q, g), skin(b, i, j), j ? 1 : 0.84, j ? 1 : 0.84, 1, 1)
    }
    if (b.level) b.lathe(b.fine ? [[r - 0.05, -0.1, 0.7], [r + 0.14, -0.1, 0.8], [r + 0.14, 0.06], [r - 0.02, 0.12]] : [[r + 0.14, -0.1], [r - 0.02, 0.12]], N, b.fine ? [TILE, TILE, 0xdb7a4a] : TILE)
  }))
  collar(b, x, y + rise, z, hole, { disc, open, h: hole > 0.6 ? 0.34 : 0.26 })
  if (steam) puffs(b, x, y + rise + (b.fine ? 0.14 : 0.2), z, steam, hole * 0.62)
}
// A round wall for it to stand on.
function drum(b, x, z, r, H, { foot = LIME, sides = 16, from = 0 } = {}) {
  const N = b.fine ? sides : b.level ? 9 : 6
  b.at(x, 0, z, () => { b.flag(1, () => b.lathe(b.fine ? [[r, from, from ? 1 : 0.8], [r, from + (H - from) * 0.45], [r, H, 0.94]] : [[r, from, 0.86], [r, H]], N, P.plaster)); if (b.level && !from) b.lathe(b.fine ? [[r + 0.04, 0, 0.7], [r + 0.04, 1], [r + 0.06, 1], [r + 0.06, 1.08], [r, 1.08]] : [[r + 0.04, 0, 0.8], [r + 0.04, 1]], N, b.fine ? [foot, MARBLE, MARBLE, MARBLE] : foot) })
}
// A small round window in a wall map, with a ring of tile: the "chinks" of an old bath.
function eye(b, map, u, v, r) {
  if (!b.level) return
  const n = b.fine ? 8 : 6, on = (i, R, h) => map(u + Math.cos((i * tau) / n + 0.39) * R, v + Math.sin((i * tau) / n + 0.39) * R, h)
  b.lit(2, () => { for (let i = 0; i < n; i++) b.tri(map(u, v, 0.025), on(i, r, 0.025), on(i + 1, r, 0.025), 0x4a2a1e) })
  if (b.fine) for (let i = 0; i < n; i++) { b.quad(on(i, r, 0.09), on(i, r + 0.17, 0.09), on(i + 1, r + 0.17, 0.09), on(i + 1, r, 0.09), i % 2 ? TILE : 0xdb7a4a); b.quad(on(i, r + 0.17, 0), on(i + 1, r + 0.17, 0), on(i + 1, r + 0.17, 0.09), on(i, r + 0.17, 0.09), TILE); b.quad(on(i, r, 0.02), on(i, r, 0.09), on(i + 1, r, 0.09), on(i + 1, r, 0.02), 0x7a4632) }
}
// A barrel vault over w by d, springing at y. holes: light-holes along its crown (0..1 of the length), [t, radius, steam]. ends: 0 none, 1 plain, 2 with a round window.
function vault(b, x, z, w, d, y, rise, { along = 'x', holes = [], ends = [1, 1], eaves = [1, 1], cope = [1, 1], seg, inner = 0 } = {}) {
  const L = along === 'x' ? w : d, D = along === 'x' ? d : w, N = b.fine ? seg || 10 : b.level ? 6 : 3, M = b.fine ? Math.max(2, Math.round(L / 1.6)) : b.level && L > 5.5 ? 2 : 1, R = D / 2
  const q = (i) => Math.cos((pi * i) / N) * R, h = (i) => y + Math.sin((pi * i) / N) * rise
  b.at(x, 0, z, () => {
    b.flag(2, () => { for (let m = 0; m < M; m++) for (let i = 0; i < N; i++) { const p = -L / 2 + (L * m) / M, e = p + L / M, lo = i === 0 ? 0.84 : 1, hi = i === N - 1 ? 0.84 : 1; b.quad([p, h(i), q(i)], [e, h(i), q(i)], [e, h(i + 1), q(i + 1)], [p, h(i + 1), q(i + 1)], skin(b, m, i), lo, lo, hi, hi) } })
    for (const [k, s] of both.entries()) {
      const X = (s * L) / 2, f = (...p) => (s > 0 ? p : [p[1], p[0], p[3], p[2]])
      if (ends[k] && (b.level || ends[k] === 2)) {
        b.flag(1, () => { for (let i = 0; i < N; i++) { if (i === 0) b.tri(...(s > 0 ? [[X, y, q(0)], [X, y, q(1)], [X, h(1), q(1)]] : [[X, y, q(1)], [X, y, q(0)], [X, h(1), q(1)]]), P.plaster); else if (i === N - 1) b.tri(...(s > 0 ? [[X, y, q(i)], [X, y, q(N)], [X, h(i), q(i)]] : [[X, y, q(N)], [X, y, q(i)], [X, h(i), q(i)]]), P.plaster); else b.quad(...f([X, y, q(i)], [X, y, q(i + 1)], [X, h(i + 1), q(i + 1)], [X, h(i), q(i)]), P.plaster) } })
        if (ends[k] === 2 && (b.fine || rise > 1.45)) eye(b, (u, v, o) => [X + s * o, v, -s * u], 0, y + rise * 0.36, Math.min(0.34, rise * 0.25))
      }
      if (cope[k] && b.level) { // the vault's edge, faced with tile
        const o = (i, g) => { const a = (pi * i) / N; return [y + Math.sin(a) * (rise + g), Math.cos(a) * (R + g)] }, t = 0.13, X1 = X + s * 0.09, X0 = X - s * 0.24
        b.flag(2, () => { for (let i = 0; i < N; i++) { const [a, c] = o(i, -0.03), [e, g] = o(i + 1, -0.03), [A, B] = o(i, t), [E, G] = o(i + 1, t), col = b.fine ? b.jit(TILE, 0.07) : TILE
          b.quad(...f([X1, a, c], [X1, e, g], [X1, E, G], [X1, A, B]), col); b.quad(...f([X1, A, B], [X1, E, G], [X0, E, G], [X0, A, B]), dim(col, 1.08)); if (b.fine) { b.quad(...f([X0, A, B], [X0, E, G], [X0, e, g], [X0, a, c]), col); b.quad(...f([X1, e, g], [X1, a, c], [X, a, c], [X, e, g]), dim(col, 0.6)) } } })
      }
      if (eaves[k] && b.level) b.flag(2, () => b.box(0, y - 0.1, -s * (R + 0.02), L + 0.16, 0.16, 0.26, TILE, b.fine ? 'fblrtd' : 'fbt'))
    }
  }, along === 'x' ? 0 : pi / 2)
  for (const [k, [t, r, s]] of holes.entries()) { if (!b.level && (k || r < 0.3)) continue; const u = (t - 0.5) * L, X = along === 'x' ? x + u : x, Z = along === 'x' ? z : z - u; if (!b.level) { const H = y + rise * 0.866 + 0.02, q = r * 1.2; b.quad([X - q, H, Z + q], [X + q, H, Z + q], [X + q, H, Z - q], [X - q, H, Z - q], TILE); continue } collar(b, X, y + rise + (r > 0.35 ? -0.02 : 0.02), Z, r); if (s) puffs(b, X, y + rise + (b.fine ? 0.08 : 0.2), Z, s, r * 0.68) }
}
// Half a round room with half a dome, against a wall at (x, z), looking out along ry: where the washbowl stood.
function apse(b, x, z, ry, r, H, rise, { foot = LIME, plain = false } = {}) { // plain: no foot in the middle version
  const N = b.fine ? 8 : b.level ? 5 : 3, m = b.fine ? 4 : b.level ? 2 : 1
  b.at(x, 0, z, () => {
    b.flag(1, () => b.lathe([[r, 0, 0.8], [r, H]], N, P.plaster, -pi / 2, pi / 2)); if (b.fine || (b.level && !plain)) b.lathe([[r + 0.04, 0, 0.7], [r + 0.04, 1]], N, foot, -pi / 2, pi / 2)
    b.flag(2, () => { for (let j = 0; j < m; j++) for (let i = 0; i < N; i++) { const s = (k) => [r * Math.cos((k / m) * pi / 2), H + rise * Math.sin((k / m) * pi / 2)], [p, h] = s(j), [q, g] = s(j + 1), a = -pi / 2 + (i * pi) / N, c = a + pi / N, on = (t, R, v) => [Math.sin(t) * R, v, Math.cos(t) * R]; if (q < 0.01) b.tri(on(a, p, h), on(c, p, h), [0, g, 0], skin(b, i, j)); else b.quad(on(a, p, h), on(c, p, h), on(c, q, g), on(a, q, g), skin(b, i, j)) }
      if (b.level) b.lathe([[r, H - 0.1, 0.7], [r + 0.12, H - 0.1, 0.8], [r + 0.12, H + 0.05], [r - 0.02, H + 0.1]], N, TILE, -pi / 2, pi / 2) })
  }, ry)
}

// A painted board standing on the edge of the eaves; its words come from the plan.
function board(b, x, y, z, w, h = 0.56) {
  b.box(x, y, z, w, h, 0.08, 0xf0dcb0, b.level ? 'fblrt' : 'f'); if (b.fine) for (const s of both) { b.box(x, y + (s > 0 ? h - 0.03 : -0.03), z + 0.02, w + 0.1, 0.06, 0.12, P.wood, 'flrtd'); b.box(x + s * w * 0.36, y - 0.25, z - 0.1, 0.09, h + 0.1, 0.09, P.wood, 'blr') }
}
// ---------------------------------------------------------------- water
// A pool [x0, x1, z0, z1] with its rim h high.
function pool(b, [x0, x1, z0, z1], h, { side = LIME, t = 0.26, sunk = 0.12, waves = 5, faces: show = 'fblr' } = {}) {
  const A = x0 + t, B = x1 - t, D = z0 + t, E = z1 - t, Y = h - sunk
  b.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, side, b.level ? show : 'f')
  if (!b.level) { b.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], RIM); return b.lit(0.35, () => b.quad([A, h + 0.02, E], [B, h + 0.02, E], [B, h + 0.02, D], [A, h + 0.02, D], WATER)) }
  const top = (a, c, d, e) => b.quad([a, h, e], [c, h, e], [c, h, d], [a, h, d], RIM), inn = (p, q) => b.quad([p[0], Y - 0.02, p[1]], [q[0], Y - 0.02, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], LIME2)
  top(x0, A, z0, z1); top(B, x1, z0, z1); top(A, B, z0, D); top(A, B, E, z1); inn([A, E], [A, D]); inn([B, D], [B, E]); inn([B, E], [A, E]); inn([A, D], [B, D])
  b.lit(0.35, () => { b.quad([A, Y, E], [B, Y, E], [B, Y, D], [A, Y, D], WATER); shine(b, (A + B) / 2, Y + 0.012, (D + E) / 2, (B - A) / 2, (E - D) / 2, waves) })
}
// Bars of light on water, X by Z to each side of its middle.
function shine(b, x, y, z, X, Z, n, k = 1) {
  if (!b.fine) return
  for (let i = 0; i < n; i++) { const u = x + (fleck(i, 3) - 0.5) * X * 1.1, v = z + ((i + 0.5) / n - 0.5) * Z * 1.7, l = Math.min(X * 0.42, 0.3 + 0.45 * fleck(i, 8)); b.quad([u - l, y, v + 0.04], [u + l * 0.8, y, v + 0.055], [u + l, y, v - 0.03], [u - l * 0.7, y, v - 0.045], up(SHINE, k)) }
}
// A jet from a spout on a wall map at (u, v) falling to height y, `reach` out.
function spout(b, map, u, v, y, reach = 0.6) {
  if (!b.level) return
  bar(b, map, u - 0.16, v, u + 0.16, v, 0.32, 0.16, MARBLE); if (b.fine) bar(b, map, u - 0.07, v - 0.03, u + 0.07, v - 0.03, 0.14, 0.32, C.bronze)
  b.lit(0.5, () => b.both(() => { const o = 0.3, f = (w, t) => map(u + w, lerp(v - 0.02, y, t * t), o + (reach - o) * t); b.quad(f(-0.09, 1), f(0.09, 1), f(0.07, 0.5), f(-0.07, 0.5), FOAM); b.quad(f(-0.07, 0.5), f(0.07, 0.5), f(0.05, 0), f(-0.05, 0), FOAM) }))
}

// ---------------------------------------------------------------- fire
// The flat of a wall round an arch of radius R at (x, y), from x - w0 to x + w1, up to `top`.
function around(b, x, w0, w1, y, R, top, z, flag = 1) {
  const N = b.fine ? 9 : 5
  b.flag(flag, () => {
    for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N, p = [x + Math.cos(a) * R, y + Math.sin(a) * R], q = [x + Math.cos(c) * R, y + Math.sin(c) * R]; b.quad([q[0], q[1], z], [p[0], p[1], z], [p[0], top, z], [q[0], top, z], P.plaster) }
    for (const [p, q] of [[x - w0, x - R], [x + R, x + w1]]) if (q - p > 0.01) b.quad([p, y, z], [q, y, z], [q, top, z], [p, top, z], P.plaster)
  })
}
// A bronze boiler, r wide and h tall, on y.
function boiler(b, x, y, z, r, h, c = COPPER) {
  b.at(x, y, z, () => {
    if (!b.level) return b.box(0, 0, 0, r * 1.7, h + 0.1, r * 1.7, c, 'fr')
    b.lathe(b.fine ? [[r, 0, 0.75], [r, h * 0.46], [r + 0.02, h * 0.56], [r, h - 0.05], [r + 0.08, h + 0.03], [0, h + 0.27]] : [[r, 0, 0.8], [r, h], [0, h + 0.25]], b.fine ? 10 : 6, b.fine ? [c, 0xe0a062, c, C.bronze, dim(c, 1.14)] : [c, dim(c, 1.12)])
    if (b.fine) b.box(0, h + 0.23, 0, 0.12, 0.13, 0.12, P.oak, 'fblrt')
  })
}
// The furnace: its face at (x, z) looks out along ry; w wide, d deep behind it. The fire is under the first boiler, at the left (`mx`);
// the next ones stand higher, so that water runs down from cold to tepid to hot. chimney: [along, back, top, width].
function furnace(b, x, z, ry, { w = 2.9, d = 1.9, h = 1.45, tanks = 3, r = 0.44, chimney = [0, -1.5, 7], sides = 'lr', step = 0.42, halo = 1 } = {}) {
  const mx = -w / 2 + 0.86, half = 0.5, spring = 0.42, ring = 0.2, y0 = 0.12, e = half + ring
  b.at(x, 0, z, () => {
    if (!b.level) b.flag(1, () => b.box(0, 0, -d / 2, w, h, d, P.plaster, 'f' + sides))
    else {
      b.flag(1, () => { for (const s of both) if (sides.includes(s < 0 ? 'l' : 'r')) { const X = (s * w) / 2, p = [[X, 0, 0], [X, 0, -d], [X, h, -d], [X, h, 0]]; s > 0 ? b.quad(...p, P.plaster, 0.75, 0.75, 1, 1) : b.quad(p[1], p[0], p[3], p[2], P.plaster, 0.75, 0.75, 1, 1) }
        b.quad([-w / 2, 0, 0], [mx - e, 0, 0], [mx - e, y0 + spring, 0], [-w / 2, y0 + spring, 0], P.plaster, 0.7, 0.7, 1, 1); b.quad([mx + e, 0, 0], [w / 2, 0, 0], [w / 2, y0 + spring, 0], [mx + e, y0 + spring, 0], P.plaster, 0.7, 0.7, 1, 1) })
      b.box(mx, 0, -0.1, 2 * e, y0, 0.3, P.tufaDark, 'ft'); around(b, mx, mx + w / 2, w / 2 - mx, y0 + spring, e - 0.02, h, 0)
      for (const s of both) b.box(mx + s * (half + ring / 2), y0, -0.2, ring - 0.02, spring, 0.5, TILE, 'flr')
      archway(b, mx, y0, half, spring, -0.45, 0.03, { ring, n: 9, color: TILE, inner: 0x5d3a2c }); if (b.fine) b.box(mx, y0 + spring + half - 0.03, 0.12, 0.27, 0.28, 0.26, 0xb5552f, 'fblrtd') // its keystone
      b.quad([mx - half, y0, -0.44], [mx + half, y0, -0.44], [mx + half, y0 + spring + half, -0.44], [mx - half, y0 + spring + half, -0.44], SOOT)
      if (b.fine) b.flag(1, () => { for (let i = 0; i < 4; i++) { const p = -0.5 + i * 0.25, q = p + 0.25, yy = (u) => y0 + spring + Math.sqrt(e * e - u * u) + 0.04; b.quad([mx + p, yy(p), 0.034], [mx + q, yy(q), 0.034], [mx + q * 0.8, h - 0.02, 0.034], [mx + p * 0.8, h - 0.02, 0.034], P.plaster, 0.4, 0.4, 0.7, 0.7) } })
    }
    const F = b.level ? -0.42 : 0.03, m = 0.42
    b.lit(3, () => { const n = b.fine ? 7 : 3; for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = ((i + 1) * pi) / n, on = (t) => [mx + Math.cos(t) * m, y0 + 0.3 + Math.sin(t) * 0.46, F]; b.tri([mx, y0 + 0.28, F], on(a), on(c), 0xff7a1e, 1.25, 0.85, 0.85) } b.quad([mx - m, y0, F], [mx + m, y0, F], [mx + m, y0 + 0.3, F], [mx - m, y0 + 0.3, F], 0xff8a2a, 1.3, 1.3, 1, 1)
      if (b.fine) for (const [u, v, t] of [[-0.2, 0.42, 0.11], [0.03, 0.56, 0.14], [0.24, 0.36, 0.1]]) b.tri([mx + u - t, y0, F + 0.03], [mx + u + t, y0, F + 0.03], [mx + u, y0 + v, F + 0.03], C.flame) })
    if (b.fine) for (let i = 0; i < 4; i++) b.limb([mx - 0.3 + i * 0.2, 0.2 + (i % 2) * 0.1, -0.3], [mx - 0.33 + i * 0.22, 0.09 + (i % 2) * 0.08, 0.3], 0.06, 0.055, b.jit(P.plank, 0.1), 4)
    b.box(0, h, -d / 2, w + (b.level ? 0.12 : 0), 0.12, d + (b.level ? 0.12 : 0), TILE, b.level ? 'f' + sides + 't' : 't')
    // the boilers, each on a higher step
    const gap = tanks > 1 ? (w - 2 * r - 0.5) / (tanks - 1) : 0, T = h + 0.12, zt = -0.12 - r
    for (let i = 0; i < tanks; i++) {
      const X = tanks > 1 ? -w / 2 + 0.25 + r + gap * i : mx, Y = T + step * i
      if (i) b.box(X, T, zt, gap - 0.02, step * i, 2 * r + 0.16, b.level ? TUFA : dim(TUFA, 0.95), b.level ? 'fblrt' : 'f')
      boiler(b, X, Y, zt, r, 1.15, i === 1 ? 0xb06c3c : COPPER)
      if (i && b.fine) b.limb([X - r * 0.4, Y + 0.2, zt + r * 0.8], [X - gap + r * 0.4, Y + 0.2, zt + r * 0.8], 0.07, 0.07, LEAD, 6, false) // a pipe from each boiler into the next one down
    }
    if (chimney) stackPipe(b, chimney[0], chimney[1], chimney[3] || 0.95, b.level ? T - 0.02 : 0, chimney[2])
  }, ry)
  const at = (u, v) => [x + Math.cos(ry) * u + Math.sin(ry) * v, z - Math.sin(ry) * u + Math.cos(ry) * v], L = at(mx, 0.5), S = at(-w / 2 + 0.25 + r, -0.12 - r), K = chimney && at(chimney[0], chimney[1])
  lamp(b, L[0], 0.55, L[1], 5, halo, 3)
  if (b.level) puffs(b, S[0], h + 1.4, S[1], 0.4, 0.1)
  if (chimney) puffs(b, K[0], chimney[2] + (b.fine ? 0.42 : 0.1), K[1], 1.15, 0.13, SMOKE, [-0.45, 0.2])
}
// A square chimney, narrower towards the top, going black, with two tiles leaning together over it.
function stackPipe(b, x, z, w, y0, y1) {
  const W = (y) => (w / 2) * (1 - 0.3 * ((y - y0) / (y1 - y0))), ys = b.fine ? [y0, y0 + (y1 - y0) * 0.35, y1 - 1.1, y1] : b.level ? [y0, y1 - 1.1, y1] : [y0, y1]
  b.at(x, 0, z, () => {
    b.flag(1, () => { for (let j = 0; j < ys.length - 1; j++) for (let k = 0; k < 4; k++) b.at(0, 0, 0, () => { const p = W(ys[j]), q = W(ys[j + 1]), last = j === ys.length - 2; b.quad([-p, ys[j], p], [p, ys[j], p], [q, ys[j + 1], q], [-q, ys[j + 1], q], P.plaster, 1, 1, last ? 0.34 : 1, last ? 0.34 : 1) }, (k * pi) / 2) })
    const q = W(y1)
    if (b.fine) for (const v of [ys[1], ys[2]]) b.box(0, v - 0.05, 0, 2 * W(v) + 0.12, 0.1, 2 * W(v) + 0.12, TILE, 'fblrtd')
    if (!b.level) return b.box(0, y1, 0, 2 * q + 0.1, 0.12, 2 * q + 0.1, TILE, 'ft')
    b.box(0, y1, 0, 2 * q + 0.2, 0.12, 2 * q + 0.2, TILE, 'fblrtd'); b.box(0, y1 + 0.121, 0, 2 * q - 0.1, 0.01, 2 * q - 0.1, DARK, 't')
    for (const s of both) b.at(s * q * 0.62, y1 + 0.12, 0, () => b.both(() => b.box(0, 0, 0, 0.07, q * 1.75, 2 * q, s > 0 ? 0xdb7a4a : TILE, b.fine ? 'fblrt' : 'flr')), 0, 1, 0, s * 0.62)
  })
}
// Split logs stacked in rows, their ends to +z: w wide, d long.
function wood(b, x, z, w, h, d, ry = 0) {
  b.at(x, 0.03, z, () => {
    if (!b.fine) return b.box(0, 0, 0, w, h * 0.92, d, 0x9a6a40, b.level ? 'fblrt' : 'lft')
    const R = 0.15, n = Math.round(w / (R * 2)), m = Math.max(2, Math.round(h / (R * 1.8))), top = (m - 1) * R * 1.75
    b.box(0, 0, -0.04, w - R, top + R * 0.4, d - 0.06, 0x5a3a26, 'fblrt')
    for (let j = 0; j < m; j++) for (let i = 0; i < n - (j % 2); i++) {
      const last = j === m - 1
      if (last && fleck(i, x) < 0.35) continue
      const r = R * (0.88 + 0.24 * fleck(i + j * 7, w)), X = -w / 2 + R + (i + (j % 2) / 2) * 2 * R, Y = R + j * R * 1.75, Z = d / 2 + (fleck(j, i) - 0.4) * 0.1, bark = b.jit([0x7d5234, 0x6a4630, 0x8d6038][(i + j) % 3], 0.08)
      const p = range(5).map((k) => { const a = (k * tau) / 5 + i * 1.3 + j; return [X + Math.cos(a) * r, Y + Math.sin(a) * r, Z] }), cut = b.jit([0xd9ac70, 0xcd9a5c, 0xe2ba82][(i * 2 + j) % 3], 0.06)
      b.quad(p[0], p[1], p[2], p[3], cut); b.tri(p[0], p[3], p[4], cut)
      if (last) b.at(X, Y, -d / 2, () => b.lathe([[r, 0], [r, d / 2 + Z]], 5, bark), 0, 1, pi / 2)
    }
  }, ry)
}

// ---------------------------------------------------------------- bathers and their things
// Somebody 2.2 m tall. dress: 'cloth' (wrapped from the chest to the shins) or 'tunic'. pose: 'stand', 'work' (hands forward), 'sit' (on a seat 0.5 high), 'wade' (in water at y + 0.75).
function person(b, x, y, z, ry, { pose = 'stand', dress = 'cloth', c = WHITE, hair = HAIR } = {}) {
  if (!b.level) return
  b.at(x, y - (pose === 'sit' ? 0.3 : 0), z, () => {
    const wade = pose === 'wade', cloth = dress === 'cloth'
    if (!b.fine) { b.box(0, wade ? 0.7 : 0.4, 0, 0.6, wade ? 0.7 : 1.05, 0.42, c, 'fblr'); b.box(0, 1.45, 0, 0.5, 0.4, 0.46, SKIN, 'fblr'); b.box(0, 1.84, 0, 0.58, 0.32, 0.54, hair, 'fblrt'); return }
    const t = b.jit(c, 0.03)
    if (pose === 'sit') { b.at(0, 0, 0, () => { b.box(0, 0.68, 0.24, 0.62, 0.24, 0.62, t, 'flrtd'); b.box(0, 0.36, 0.5, 0.58, 0.44, 0.14, dim(t, 0.93), 'fblr') }); for (const s of both) { b.limb([s * 0.15, 0.36, 0.48], [s * 0.15, 0.68, 0.48], 0.09, 0.1, SKIN, 5, false); b.box(s * 0.15, 0.3, 0.54, 0.19, 0.1, 0.32, P.oak, 'fblrt') } }
    else if (!wade) for (const s of both) { b.limb([s * 0.15, 0.08, 0], [s * 0.15, 0.62, 0], 0.1, 0.12, SKIN, 5, false); b.box(s * 0.15, 0, 0.05, 0.2, 0.1, 0.34, P.oak, 'fblrt') }
    b.at(0, 0, 0, () => b.lathe(pose === 'sit' ? [[0.36, 0.72, 0.8], [0.32, 1.0], [0.36, 1.32], [0.17, 1.5]] : cloth ? [[0.37, 0.34, 0.75], [0.31, 0.95], [0.35, 1.3], [0.17, 1.48]] : [[0.4, 0.55, 0.8], [0.31, 0.98], [0.35, 1.02], [0.36, 1.32], [0.17, 1.5]], 7, pose === 'sit' ? [t, t, cloth ? SKIN : t] : cloth ? [t, t, SKIN] : [t, P.wood, t, t]), 0, [1, 1, 0.74])
    if (cloth) { b.both(() => b.quad([-0.3, 1.02, 0.255], [0.02, 0.98, 0.29], [0.3, 1.3, 0.21], [-0.02, 1.34, 0.285], dim(t, 0.86))); b.lathe([[0.355, 1.24], [0.37, 1.34], [0.3, 1.36]], 7, dim(t, 1.04), 0, tau) }
    for (const s of both) { const f = pose === 'stand' || pose === 'sit' ? 0 : 1, e = f ? [s * 0.42, 1.1, 0.16] : [s * 0.45, 1.08, 0.02], h = f ? [s * 0.2, wade ? 1.0 : 1.12, 0.48] : pose === 'sit' ? [s * 0.24, 0.96, 0.42] : [s * 0.42, 0.78, 0.1]; b.limb([s * 0.3, 1.38, 0], e, 0.115, 0.1, cloth ? SKIN : t, 5, false); b.limb(e, h, 0.085, 0.08, SKIN, 5) }
    b.lathe([[0.15, 1.44, 0.7], [0.27, 1.58], [0.28, 1.86], [0.2, 1.96]], 7, SKIN, 0, tau, pi / 7)
    for (const [k, y0, r0, y1, r1] of [[0, 1.78, 0.29, 1.92, 0.35], [0.45, 1.92, 0.36, 2.1, 0.27]]) b.lathe([[r0, y0, 0.75], [r1, y1, 1.1]], 7, hair, 0, tau, k); b.lathe([[0.28, 2.09], [0, 2.2]], 7, hair, 0, tau, 0.45); b.box(0, 1.56, -0.2, 0.46, 0.36, 0.16, hair, 'blr')
    for (const s of both) b.box(s * 0.1, 1.7, 0.262, 0.06, 0.08, 0.02, INK, 'f'); b.box(0, 1.6, 0.28, 0.07, 0.1, 0.07, dim(SKIN, 0.9), 'flrt')
  }, ry)
}
// Clothes on pegs along a wall map from a to c, pegs at height v. list: [colour or null for the cloth tint, 'tunic' | 'cloak'].
function pegs(b, map, a, c, v, list, { drop = 1.05, h = 0.03 } = {}) {
  if (!b.level) return
  bar(b, map, a, v, c, v, 0.14, h + 0.05, P.wood, h)
  const n = list.length, w = (c - a) / n
  for (const [i, [col, cut]] of list.entries()) {
    const u = a + w * (i + 0.5), k = col ?? 0xffffff, W = Math.min(0.62, w * 0.86) / 2, f = (x, y, o = 0.12) => map(u + x * W, v + 0.02 - y * drop, h + o)
    const draw = () => b.both(() => {
      if (!b.fine) return b.quad(f(-0.8, 1), f(0.8, 1), f(0.45, 0), f(-0.45, 0), k)
      if (cut === 'cloak') { b.tri(f(-0.95, 0.82), f(-0.1, 1), f(0, 0, 0.16), k, 0.8, 0.85, 1.05); b.tri(f(-0.1, 1), f(0.35, 0.9, 0.2), f(0, 0, 0.16), dim(k, 0.88), 0.85, 0.85, 1); b.tri(f(0.35, 0.9, 0.2), f(0.9, 1.02), f(0, 0, 0.16), k, 0.85, 0.8, 1.05); return }
      b.quad(f(-0.72, 1), f(0.72, 1), f(0.55, 0.05), f(-0.55, 0.05), k, 0.82, 0.82, 1, 1)
      for (const s of both) b.quad(f(s * 0.55, 0.42, 0.1), f(s * 1.0, 0.5, 0.1), f(s * 0.92, 0.1, 0.12), f(s * 0.35, 0.02, 0.14), dim(k, 0.93))
      for (const s of both) b.quad(f(s * 0.36 - 0.08, 0.99, 0.135), f(s * 0.36 + 0.08, 0.99, 0.135), f(s * 0.3 + 0.07, 0.03, 0.135), f(s * 0.3 - 0.07, 0.03, 0.135), i % 2 ? PURPLE : dim(k, 0.8))
    })
    col ? draw() : b.flag(3, draw)
  }
}
const sandals = (b, x, y, z, ry = 0) => b.fine && b.at(x, y, z, () => { for (const s of both) b.box(s * 0.12, 0, 0, 0.16, 0.06, 0.34, P.wood, 'fblrt') }, ry)
const seat = (b, x, z, w, y = 0, ry = 0) => b.level && b.at(x, y, z, () => { b.box(0, 0, 0, w, b.fine ? 0.4 : 0.5, 0.5, b.fine ? P.tufa : MARBLE, b.fine ? 'fblr' : 'fblrt'); if (b.fine) b.box(0, 0.4, 0, w + 0.08, 0.1, 0.58, MARBLE, 'fblrtd') }, ry)
function folded(b, x, y, z, n, k = 0, w = 0.46, d = 0.4) {
  const list = [WHITE, SEA, WHITE, SAFFRON, WHITE, ROSE]
  if (!b.fine) return b.box(x, y, z, w, n * 0.11, d, list[(k + n) % 6], 'ft')
  for (let i = 0; i < n; i++) b.box(x + (fleck(k, i) - 0.5) * 0.05, y + i * 0.11, z, w * (0.92 + 0.1 * fleck(i, k + 3)), 0.1, d, list[(k + i) % 6], i === n - 1 ? 'fblrt' : 'flr')
}
// An oil flask on its ring, with two strigils (skin scrapers) hung beside it, on a wall map.
function kit(b, map, u, v) {
  if (!b.fine) return
  bar(b, map, u - 0.24, v, u + 0.24, v, 0.05, 0.1, C.bronze, 0.03)
  for (const s of [-0.16, 0.02]) { bar(b, map, u + s, v - 0.02, u + s, v - 0.26, 0.05, 0.09, C.bronze, 0.05); bar(b, map, u + s, v - 0.26, u + s + 0.1, v - 0.5, 0.07, 0.12, 0xc99048, 0.08) }
  const p = map(u + 0.2, v - 0.3, 0.12); b.at(p[0], p[1], p[2], () => b.lathe([[0, -0.12], [0.11, -0.02], [0.09, 0.09], [0.03, 0.14], [0.05, 0.2]], 6, P.clay))
}
// The bath-keeper's bay: an open front with a long counter, coins on it, towels and oil on the shelves, the first pegs at the back.
function cashier(b, x, z, w, { v0 = 0.1, h = 2.6, D = 1.9, hue = SEA, line = P.linen, back = 0xd9a56c } = {}) {
  const Z = z - 0.32, H = 1.1
  if (b.fine) room(b, x, z, w, v0, h, D, { back }); else flat(b, x, z - 0.02, w, v0, v0 + h, 0x7a4a2e, 1.6)
  lintel(b, x, z, w, v0 + h)
  if (!b.level) return flat(b, x, z + 0.04, w, 0, H, hue)
  if (!b.fine) { b.box(x, 0, z + 0.02, w, H - 0.12, 0.1, hue, 'f'); b.box(x, H - 0.12, Z + 0.02, w, 0.12, 0.86, P.travertine, 'ft'); folded(b, x - w * 0.36, H, z - 0.1, 4, 0); folded(b, x + w * 0.36, H, z - 0.1, 3, 1); for (let i = 0; i < 4; i++) flat(b, x + (i - 1.5) * w * 0.22, z + 0.01, w * 0.15, 1.5, 2.3, [CRIMSON, WHITE, SEA, SAFFRON][i]); return }
  b.box(x, v0, Z, w, H - 0.12 - v0, 0.66, hue, 'fb'); b.quad([x - w / 2, v0, Z + 0.35], [x + w / 2, v0, Z + 0.35], [x + w / 2, v0 + 0.2, Z + 0.35], [x - w / 2, v0 + 0.2, Z + 0.35], dim(hue, 0.55))
  { const e = w / 2 - 0.12; for (const [p, q, y, t] of [[-e, e, 0.38, 0.42], [-e, e, 0.86, 0.9], [-e, -e + 0.04, 0.38, 0.9], [e - 0.04, e, 0.38, 0.9]]) b.quad([x + p, y, Z + 0.345], [x + q, y, Z + 0.345], [x + q, t, Z + 0.345], [x + p, t, Z + 0.345], line) }
  b.box(x, H - 0.12, Z + 0.02, w, 0.12, 0.86, P.travertine, 'fbtd')
  const m = (u, v, o) => [x + u, v, z - D + o]
  pegs(b, m, -w / 2 + 0.08, w * 0.12, 2.42, [[CRIMSON, 'tunic'], [WHITE, 'cloak'], [SEA, 'tunic']], { drop: 1.0 })
  b.box(x + w * 0.32, 1.5, z - D + 0.2, w * 0.33, 0.07, 0.4, P.pale, 'ftd'); b.box(x + w * 0.32, 2.05, z - D + 0.2, w * 0.33, 0.07, 0.4, P.pale, 'ftd')
  for (let i = 0; i < 3; i++) b.at(x + w * (0.22 + 0.1 * i), 1.57, z - D + 0.24, () => b.lathe([[0.06, 0], [0.13, 0.12], [0.05, 0.24], [0.08, 0.3]], 6, [P.clay, P.clayPale, C.bronze][i])); folded(b, x + w * 0.24, 2.12, z - D + 0.22, 3, 2, 0.36, 0.32); folded(b, x + w * 0.39, 2.12, z - D + 0.22, 2, 0, 0.36, 0.32)
  folded(b, x - w / 2 + 0.36, H, Z, 4, 0); folded(b, x - w / 2 + 0.9, H, Z - 0.05, 2, 1); folded(b, x + w / 2 - 0.36, H, Z, 3, 4)
  b.at(x + 0.12, H, Z + 0.16, () => { b.lathe([[0.1, 0], [0.2, 0.07], [0.17, 0.08], [0, 0.04]], 8, [C.bronze, C.bronze, 0x5e3a1c]); for (let i = 0; i < 4; i++) b.at(Math.sin(i * 1.7) * 0.09, 0.06 + i * 0.008, Math.cos(i * 1.7) * 0.09, () => b.lathe([[0.05, 0], [0.05, 0.02], [0, 0.02]], 5, 0xd9853f)) }) // a bowl of farthings
  for (const [u, v] of [[0.42, 0.24], [0.52, 0.12], [0.4, 0.06]]) b.at(x + u, H, Z + v, () => b.lathe([[0.055, 0], [0.055, 0.025], [0, 0.025]], 6, 0xd9853f))
  b.box(x + w / 2 - 0.86, H, Z - 0.08, 0.34, 0.22, 0.26, P.oak, 'fblrt'); b.box(x + w / 2 - 0.86, H + 0.12, Z + 0.055, 0.08, 0.08, 0.02, C.gold, 'f')
}
const tuft = (b, x, y, z, r, tall, color, n = 5) => b.at(x, y, z, () => b.lathe(b.fine ? [[r * 0.6, 0], [r, tall * 0.4], [r * 0.7, tall * 0.8], [0, tall]] : [[r * 0.8, 0], [r, tall * 0.45], [0, tall]], b.fine ? n : 4, color), x * 7 + z)
const laurel = (b, x, z, s = 1) => { if (!b.level) return; b.at(x, 0, z, () => b.lathe([[0.2, 0], [0.3, 0.42], [0.34, 0.48], [0, 0.44]], b.fine ? 7 : 4, P.clay), 0, s); b.sway(0.02, () => { tuft(b, x, 0.6 * s, z, 0.42 * s, 1.15 * s, b.fine ? b.jit(P.leafDark, 0.1) : P.leafDark, 6); if (b.fine) tuft(b, x + 0.05, 1.2 * s, z + 0.03, 0.3 * s, 0.8 * s, b.jit(P.leaf, 0.1), 6) }) }
// A stuccoed column on y.
function column(b, x, y, z, h, r = 0.2, low = 0xb8503a) {
  if (!b.level) return b.box(x, y, z, r * 1.7, h, r * 1.7, MARBLE, 'f')
  b.at(x, y, z, () => {
    if (!b.fine) return b.lathe([[r * 1.1, 0], [r, h * 0.36], [r * 0.9, h]], 4, [low, 0xfff2d6])
    b.box(0, h - 0.12, 0, r * 2.7, 0.12, r * 2.7, MARBLE, 'fblrtd'); b.lathe([[r * 1.3, 0, 0.8], [r * 1.3, 0.12], [r * 1.02, 0.18, 0.8], [r, h * 0.36]], r > 0.2 ? 8 : 6, [MARBLE, MARBLE, low]); b.lathe([[r * 1.04, h * 0.36], [r * 0.86, h - 0.28, 0.95], [r * 1.25, h - 0.12]], r > 0.2 ? 8 : 6, [0xfff2d6, MARBLE])
  })
}
// A sundial, a hollow quarter-ball of marble on a block: baths kept hours.
function sundial(b, x, y, z, s = 1, ry = 0) {
  if (!b.level) return
  b.at(x, y, z, () => {
    b.box(0, 0, 0, 0.62, 0.3, 0.5, MARBLE, 'fblrt'); if (!b.fine) return b.box(0, 0.3, -0.05, 0.6, 0.45, 0.35, MARBLE, 'fblrt')
    const n = 8, on = (i, R, o) => [Math.cos(pi + (i * pi) / n) * R, 0.78 + Math.sin(pi + (i * pi) / n) * R * 1.1, o]
    for (let i = 0; i < n; i++) { b.quad(on(i, 0.36, 0.2), on(i + 1, 0.36, 0.2), on(i + 1, 0.27, 0.2), on(i, 0.27, 0.2), MARBLE); b.tri([0, 0.78, -0.12], on(i, 0.27, 0.2), on(i + 1, 0.27, 0.2), i % 2 ? 0xe2cfa6 : 0xcdb68c); b.quad(on(i + 1, 0.36, 0.2), on(i, 0.36, 0.2), on(i, 0.36, -0.2), on(i + 1, 0.36, -0.2), dim(MARBLE, 0.9)) }
    b.quad([0.36, 0.4, -0.2], [-0.36, 0.4, -0.2], [-0.36, 0.78, -0.2], [0.36, 0.78, -0.2], MARBLE); b.quad([-0.36, 0.78, -0.12], [0.36, 0.78, -0.12], [0.36, 0.78, -0.2], [-0.36, 0.78, -0.2], MARBLE); b.limb([0, 0.78, -0.14], [0, 0.8, 0.1], 0.025, 0.012, C.bronze, 4)
  }, ry, s)
}
const bucket = (b, x, y, z, s = 1, water = true) => b.fine && b.at(x, y, z, () => { b.lathe(b.fine ? [[0.17, 0, 0.8], [0.21, 0.2], [0.22, 0.2], [0.22, 0.26], [0.24, 0.4], [0.2, 0.4], [0.2, 0.33], [0, 0.33]] : [[0.18, 0], [0.24, 0.4], [0, 0.36]], b.fine ? 8 : 5, b.fine ? [P.pale, P.iron, P.iron, P.pale, P.wood, P.wood, water ? WATER : DARK] : [P.pale, WATER]); if (b.fine) for (const t of both) b.limb([t * 0.22, 0.38, 0], [0, 0.62, 0], 0.02, 0.02, P.iron, 3, false) }, 0, s)

// ---------------------------------------------------------------- 1. the everyday baths, 14 x 12: a round sweating room on the street, a long warm vault behind, the furnace yard beside it
function round(b) {
  const FZ = 3.9, hall = [-2.75, 2.2, 0.3, FZ], H = 3.25, warm = [-5.4, 2.2, -5.2, 0.3], WH = 3.5, rise = 1.75, dx = -4.35, dz = 2.15, dr = 1.95, DH = 3.75 // the front hall, the warm room, the drum and their heights
  const [x0, x1, z0, z1] = hall, cx = (x0 + x1) / 2, F = faces(cx, (z0 + z1) / 2, x1 - x0, z1 - z0), u = (x) => x - cx, top = 2.7
  // the warm room
  const w = block(b, warm, WH, 'blr', { b: [win(-1.9, 2.3, 0.45, 0.5, 'lattice', RAW), win(1.9, 2.3, 0.45, 0.5, 'lattice', RAW), door(-0.1, 1.05, 0.1, 2.2)] })
  oldFace(b, w.f, H - 0.4, WH, P.plaster); if (b.level) { const p = part(w.f, -3.8, -2.4); oldFace(b, p, 0, H, P.plaster, [], { foot: 0.8 }); dado(b, p, 0, 1, LIME, [], MARBLE) } else oldFace(b, part(w.f, -3.8, -2.4), 0, H, P.plaster)
  vault(b, (warm[0] + warm[1]) / 2, (warm[2] + warm[3]) / 2, warm[1] - warm[0], warm[3] - warm[2], WH, rise, { holes: [[0.24, 0.3, 0.62], [0.54, 0.3, 0], [0.84, 0.3, 0.55]], ends: [2, 2] })
  apse(b, warm[0], -2.45, -pi / 2, 1.2, 2.75, 1.05)
  // the round room
  drum(b, dx, dz, dr, DH); dome(b, dx, dz, dr, DH, 1.7, { shape: 'cone', hole: 0.42, disc: true, steam: 0.85 })
  b.flag(2, () => { ground(b, dx, x0 + 0.02, z1 - 3.62, dz, 3.0, SKINS[1]); if (b.level) b.quad([x0 - 0.6, 3.0, dz + 0.02], [x0, 3.0, dz + 0.02], [x0, 0, dz + 0.02], [x0 - 0.6, 0, dz + 0.02], SKINS[1]) })
  if (b.fine) for (const a of [-0.5, 0.35]) eye(b, (p, v, h) => { const t = a + p / dr; return [dx + Math.sin(t) * (dr + h), v, dz + Math.cos(t) * (dr + h)] }, 0, 3.0, 0.17)
  // the hall in front: the counter, a shut door, a tiled roof
  const dr1 = door(u(-2.1), 0.98, 0.12, 2.35)
  broken(b, F.f, 0, H, top, [[u(-1.4), u(1.4)]], [dr1], { foot: 0.8 })
  if (b.level) { dado(b, part(F.f, u(x0), u(-1.4)), 0, 1, LIME, [shift(dr1, u((x0 - 1.4) / 2))], MARBLE); pier(b, F.f[0], u(1.4), u(x1), 0, top, TUFA, 0.05) }
  oldFace(b, F.l, 0, H, P.plaster, [], { foot: 0.8 }); oldFace(b, F.r, 0, H, P.plaster, [win(0.2, 1.9, 0.5, 0.6, 'lattice', RAW)], { foot: 0.8 }); if (b.level) dado(b, F.r, 0, 1, LIME, [], MARBLE)
  lean(b, cx + 0.1, (z0 + z1) / 2, x1 - x0 - 0.2, z1 - z0, H, 0.33, { out: 0.42 })
  cashier(b, 0, FZ, 2.8)
  shade(b, 0, FZ + 0.02, 3.1, 3.02, 1.2, 0.42)
  board(b, 0, 3.3, FZ + 0.44, 2.7)
  // the yard: the furnace against the warm room, the woodpile, a cistern to fill the boilers from
  ground(b, x1, 6.7, -5.35, FZ - 0.05, 0.03, 0xcfa47c)
  furnace(b, 3.75, -2.35, 0, { w: 2.9, d: 2.3, chimney: [0.55, -1.75, 6.5], sides: 'r' })
  if (b.level) b.flag(1, () => b.quad([5.2, 0, -4.65], [2.2, 0, -4.65], [2.2, 1.45, -4.65], [5.2, 1.45, -4.65], P.plaster))
  wood(b, 6.0, -3.35, 2.9, 1.6, 0.85, -pi / 2)
  pool(b, [4.75, 6.4, 0.05, 2.3], 0.9, { waves: 3 }); bucket(b, 4.35, 0.03, 0.5); bucket(b, 4.3, 0.03, 1.1, 0.9, false)
  person(b, 4.3, 0.03, -1.25, 2.5, { pose: 'work', dress: 'tunic', c: 0x9a5a34 })
  low(b, 6.62, -5.3, 6.62, FZ - 0.1, 1.05); low(b, x1, -5.3, 6.47, -5.3, 1.9); low(b, 4.45, FZ - 0.1, 6.47, FZ - 0.1, 1.05)
  spout(b, (p, v, h) => [6.47 - h, v, p + 1.2], 0, 1.0 + 0.24, 0.8, 0.9); if (b.level) b.box(6.62, 0, 1.2, 0.36, 1.6, 0.6, TUFA, b.fine ? 'fblrt' : 'fbt')
  // the street side
  seat(b, -4.35, 4.45, 1.9); person(b, -4.75, 0, 4.45, 0.15, { pose: 'sit' }); laurel(b, 1.85, FZ + 0.42, 0.8)
  if (b.fine) kit(b, F.f[0], u(1.8), 2.35)
  patch(b, w.b[0], -2.9, 1.6, 1.4, 1); patch(b, w.b[0], 3.0, 2.7, 1.3, 0.8, 'mend'); patch(b, F.r[0], -1.0, 2.5, 1, 0.8)
  wallLamp(b, -1.55, 2.3, FZ); lamp(b, 0, 2.3, FZ - 0.9, 4.2, 0, 0)
}

// ---------------------------------------------------------------- 2. the tiny one, 10 x 12: four rooms in a row from the street to the fire, each roof higher than the last
// The dressing room seen from the street: a half door, a bench, everybody's clothes on the wall.
function dressing(b, x, z, w, h = 2.55, D = 2.0) {
  if (b.fine) {
    room(b, x, z, w, 0.1, h, D, { back: 0xe3b583, side: 0xbf835a })
    pegs(b, (u, v, o) => [x + u, v, z - D + o], -w / 2 + 0.05, w / 2 - 0.05, 2.3, [[SAFFRON, 'tunic'], [WHITE, 'cloak'], [CRIMSON, 'tunic']], { drop: 1.15 })
    pegs(b, (u, v, o) => [x - w / 2 + o, v, z - 0.95 - u], -0.62, 0.62, 2.3, [[MOSS, 'cloak'], [WHITE, 'tunic']], { drop: 1.15 })
    pegs(b, (u, v, o) => [x + w / 2 - o, v, z - 0.95 + u], -0.62, 0.62, 2.3, [[SEA, 'tunic'], [ROSE, 'cloak']], { drop: 1.15 })
    seat(b, x, z - D + 0.32, w - 0.04, 0.1); sandals(b, x - 0.35, 0.11, z - D + 0.8, 0.2); sandals(b, x + 0.3, 0.11, z - D + 0.78, -0.15)
  } else { flat(b, x, z - 0.02, w, 0.1, 0.1 + h, 0x8a5638, 1.2); if (b.level) for (let i = 0; i < 3; i++) flat(b, x + (i - 1) * w * 0.31, z + 0.01, w * 0.25, 1.15, 2.3, [SAFFRON, WHITE, CRIMSON][i]) }
  lintel(b, x, z, w, 0.1 + h)
  if (!b.level) return flat(b, x, z + 0.04, w, 0, 1.05, P.pale)
  for (const s of both) { b.box(x + s * w / 4, 0.1, z - 0.1, w / 2 - 0.03, 1.0, 0.08, b.fine ? b.jit(P.pale, 0.05) : P.pale, b.fine ? 'fblrt' : 'ft'); if (b.fine) for (const y of [0.24, 0.86]) b.box(x + s * w / 4, y, z - 0.04, w / 2 - 0.08, 0.1, 0.05, P.oak, 'flrt') }
}
function four(b) {
  const x0 = -4.4, x1 = 1.7, FZ = 3.9, Z = [FZ, 1.55, -0.75, -2.95, -5.3], H = [3.15, 3.35, 3.6, 3.95], w = x1 - x0, cx = (x0 + x1) / 2, top = 2.65, wall = 3.75, foot = 0x9c3f30 // the walls between the rooms, each room's height, the front with its parapet
  const F = faces(cx, 0, w, 2 * FZ), u = (x) => x - cx, gate = [-3.75, -2.25]
  broken(b, F.f, 0, wall, top, [[u(gate[0]), u(gate[1])], [u(-1.35), u(1.35)]], [], { foot: 0.78 })
  if (b.level) for (const [a, c] of [[x0, gate[0]], [gate[1], -1.35], [1.35, x1]]) dado(b, part(F.f, u(a), u(c)), 0, 1, foot, [], C.gold)
  b.flag(1, () => { b.quad([x1, H[0] - 0.1, FZ - 0.25], [x0, H[0] - 0.1, FZ - 0.25], [x0, wall, FZ - 0.25], [x1, wall, FZ - 0.25], P.plaster); if (b.level) for (const s of both) { const X = s < 0 ? x0 : x1, q = [[X, H[0], FZ], [X, H[0], FZ - 0.25], [X, wall, FZ - 0.25], [X, wall, FZ]]; s > 0 ? b.quad(...q, P.plaster) : b.quad(q[1], q[0], q[3], q[2], P.plaster) } })
  { const n = b.fine ? 6 : 1; for (let i = 0; i < n; i++) b.box(x0 + (w * (i + 0.5)) / n, wall, FZ - 0.12, w / n + (n > 1 ? -0.03 : 0.1), 0.1, 0.42, b.fine ? b.jit(TILE, 0.09) : TILE, b.fine ? 'fblrtd' : 'fbt') }
  cashier(b, 0, FZ, 2.7, { hue: P.ochre, line: P.wine, h: 2.55 }); dressing(b, (gate[0] + gate[1]) / 2, FZ, gate[1] - gate[0])
  for (const i of range(4)) {
    const a = Z[i + 1], c = Z[i], d = c - a, hole = { r: i === 3 ? [] : [win(0, 2.0, 0.42, 0.5, 'lattice', RAW)], l: i === 2 ? [door(0, 1.0, 0.1, 2.15)] : [win(0, 2.1, 0.42, 0.5, 'lattice', RAW)], b: [win(-1.4, 2.3, 0.45, 0.5, 'lattice', RAW), win(1.4, 2.3, 0.45, 0.5, 'lattice', RAW)] }
    const G = block(b, [x0, x1, a, c], H[i], i === 3 ? 'lrb' : 'lr', hole, { foot, line: C.gold })
    if (i) b.flag(1, () => { const [m, l] = G.f; b.quad(m(-l / 2, H[i - 1] - 0.05, 0), m(l / 2, H[i - 1] - 0.05, 0), m(l / 2, H[i], 0), m(-l / 2, H[i], 0), P.plaster) })
    if (i !== 1) vault(b, cx, (a + c) / 2, w, d - 0.02, H[i], [0.95, 0, 1.12, 1.3][i], { ends: [2, 2], seg: 8, eaves: [i > 0, 1], holes: i === 0 ? [[0.3, 0.2, 0], [0.7, 0.2, 0]] : i === 2 ? [[0.25, 0.26, 0.5], [0.75, 0.26, 0]] : [[0.2, 0.28, 0], [0.5, 0.28, 0.7], [0.8, 0.28, 0]] })
  }
  // the cold room's low dome, and the sundial beside it on the flat roof
  b.flag(2, () => { ground(b, x0, x1, Z[2], Z[1], H[1], SKINS[1]) })
  if (b.level) for (const X of [x0 + 0.1, x1 - 0.1]) b.box(X, H[1], (Z[1] + Z[2]) / 2, 0.3, 0.16, Z[1] - Z[2], TILE, 'fblrt')
  dome(b, cx, (Z[1] + Z[2]) / 2, 1.08, H[1] + 0.02, 0.92, { hole: 0.34, sides: 14 }); sundial(b, x1 - 0.85, H[1], (Z[1] + Z[2]) / 2 + 0.2, 1.15, 0.2)
  shade(b, 0, FZ + 0.02, 3.0, 3.1, 1.2, 0.45)
  // the side yard: a cold tub in the open, the wood, the furnace against the last and hottest room
  ground(b, x1, 4.75, -5.35, 2.35, 0.03, 0xcfa47c)
  furnace(b, 3.0, -3.3, 0, { w: 2.6, d: 2.0, tanks: 2, r: 0.5, step: 0.5, chimney: [0.5, -1.5, 6.5, 0.9], sides: 'r' })
  if (b.level) b.flag(1, () => b.quad([4.3, 0, -5.3], [1.7, 0, -5.3], [1.7, 1.45, -5.3], [4.3, 1.45, -5.3], P.plaster))
  pool(b, [x1, 3.05, -0.75, 1.5], 0.8, { waves: 3, faces: 'fbr' }); spout(b, (p, v, h) => [x1 + h, v, 0.4 - p], 0, 1.5, 0.7, 0.75); person(b, 2.45, 0, -0.15, 0.5, { pose: 'wade' })
  wood(b, 4.3, -1.2, 2.2, 1.4, 0.55, -pi / 2)
  low(b, 4.68, -5.3, 4.68, 2.4, 1.0); low(b, 3.75, 2.3, 4.53, 2.3, 1.0); bucket(b, 4.2, 0.03, 0.4)
  seat(b, 3.72, 3.2, 1.5); laurel(b, 4.6, 4.0, 0.85); laurel(b, -1.8, FZ + 0.4, 0.75); if (b.fine) folded(b, 4.2, 0.5, 3.2, 3, 1); person(b, 3.4, 0, 3.22, 0.1, { pose: 'sit', c: ROSE, hair: 0x7a4a2a })
  patch(b, faces(cx, 0, w, 10.6).b[0], 0, 1.7, 1.5, 1.1); patch(b, F.l[0], 1.56, 1.95, 1.1, 0.9, 'mend'); patch(b, F.l[0], -3.12, 1.95, 0.9, 1); patch(b, F.r[0], -2.9, 2.35, 0.9, 0.7)
  wallLamp(b, -1.8, 2.35, FZ); lamp(b, 0, 2.3, FZ - 0.9, 4, 0, 0); lamp(b, -3, 2.2, FZ - 0.9, 3.4, 0, 0)
}

// ---------------------------------------------------------------- 3. with an exercise court and an open cold pool, 14 x 12
function court(b) {
  const FZ = 3.9, X0 = -6.6, front = [-1.9, 1.9, 0.7, FZ], H = 3.2, back = [X0, 3.2, -5.5, -2.3], BH = 3.35, rise = 1.5, cold = [1.9, 5.9, -2.3, 1.9], CH = 3.3, top = 2.65, foot = 0x3a6a78, line = MARBLE // the front room, the long room at the back, the domed one
  const F = faces(0, (front[2] + front[3]) / 2, 3.8, front[3] - front[2]), o = { foot, line }
  broken(b, F.f, 0, H, top, [[-1.45, 1.45]], [], { foot: 0.78 }); if (b.level) for (const [a, c] of [[-1.9, -1.45], [1.45, 1.9]]) pier(b, F.f[0], a, c, 0, top, TUFA, 0.05)
  { const L = faces(0, (FZ + back[3]) / 2, 3.8, FZ - back[3]), d = [door(-1.35, 1.15, 0.12, 2.35), win(1.5, 1.9, 0.5, 0.55, 'lattice', RAW)]; oldFace(b, L.l, 0, H, P.plaster, d, { foot: 0.78 }); if (b.level) dado(b, L.l, 0, 1, foot, d, line); const R = part(L.r, -L.r[1] / 2, -L.r[1] / 2 + 2.0); oldFace(b, R, 0, H, P.plaster, [], { foot: 0.78 }); if (b.level) dado(b, R, 0, 1, foot, [], line); patch(b, R[0], 0.1, 2.2, 1.1, 0.9) }
  cashier(b, 0, FZ, 2.9, { hue: 0xa63a2c, line: C.gold, h: 2.55 }); shade(b, 0, FZ + 0.02, 3.2, 3.0, 1.2, 0.42)
  hipped(b, 0, (front[2] + front[3]) / 2, 3.8, front[3] - front[2], H, { out: 0.38, rise: 0.42, pitch: 1.12, row: 1.2 })
  b.flag(2, () => ground(b, front[0], front[1], back[3], front[2], H - 0.03, SKINS[1])); if (b.level) b.flag(1, () => b.quad([1.9, 0, 0.7], [-1.9, 0, 0.7], [-1.9, H, 0.7], [1.9, H, 0.7], P.plaster))
  board(b, 0, 3.33, FZ + 0.4, 2.7)
  // the long room
  const G = block(b, back, BH, 'flb', { b: [win(-3.4, 2.2, 0.45, 0.5, 'lattice', RAW), win(3.2, 2.2, 0.45, 0.5, 'lattice', RAW)], f: [door(-3.2, 1.3, 0.2, 2.3)] }, o)
  if (b.level) oldFace(b, G.r, 1.4, BH, P.plaster, [])
  vault(b, (X0 + back[1]) / 2, (back[2] + back[3]) / 2, back[1] - X0, back[3] - back[2], BH, rise, { holes: [[0.18, 0.26, 0], [0.46, 0.26, 0.55], [0.74, 0.26, 0], [0.92, 0.26, 0]], ends: [2, 2] })
  // the domed cold room
  const K = block(b, cold, CH, 'frb', { f: [door(0, 1.15, 0.12, 2.35)], r: [win(-0.9, 2.1, 0.45, 0.5, 'lattice', RAW)] }, o), kx = (cold[0] + cold[1]) / 2, kz = (cold[2] + cold[3]) / 2
  b.flag(2, () => ground(b, cold[0], cold[1], cold[2], cold[3], CH, SKINS[2])); if (b.level) { for (const s of both) { b.box(kx, CH - 0.05, kz + s * 2.0, 4.2, 0.2, 0.3, TILE, 'fbtd'); b.box(kx + s * 1.95, CH - 0.05, kz, 0.3, 0.2, 3.9, TILE, 'lrtd') } }
  dome(b, kx, kz, 1.68, CH, 1.45, { hole: 0.42 })
  // the court: a porch of three columns, its beam let into the wall of the front room, the pool, sand to exercise on
  ground(b, X0, -1.9, back[3], FZ - 0.05, 0.03, 0xdcb394); if (b.level) ground(b, X0 + 0.25, -2.1, 1.75, FZ - 0.25, 0.045, 0xecd5a0)
  slope(b, (p, s, h) => [lerp(X0 - 0.15, -1.92, p), 2.62 + 0.62 * s + h, lerp(-0.72, back[3], s)], 4.8, 1.7, { pitch: 1.0, row: 1.2 })
  b.box((X0 - 1.9) / 2, 2.46, -1.0, 4.7, 0.2, 0.26, P.wood, b.level ? 'fblrd' : 'f'); b.box((X0 - 1.9) / 2, 0, -1.55, 4.7, 0.16, 1.5, P.travertine, b.level ? 'ft' : 't')
  for (const i of b.level ? range(3) : [0, 2]) column(b, lerp(X0 + 0.3, -3.4, i / 2), 0.16, -1.0, 2.3, 0.18, 0x3a6a78)
  pool(b, [-6.3, -3.15, -0.3, 1.6], 0.42, { waves: 5 }); person(b, -5.3, -0.32, 0.5, 0.7, { pose: 'wade', hair: 0x2c1c18 })
  if (b.level) b.box(-2.97, 0, 0.6, 0.36, 0.21, 1.0, MARBLE, 'fbrt')
  low(b, X0 + 0.08, back[3], X0 + 0.08, FZ - 0.05, 1.05); low(b, X0 + 0.22, FZ - 0.1, -3.4, FZ - 0.1, 1.05)
  person(b, -5.4, 0.045, 2.6, 1.2, { pose: 'work', dress: 'tunic', c: CRIMSON }); if (b.level) b.at(-4.75, 1.02, 2.84, () => b.lathe([[0, 0], [0.2, 0.1], [0.2, 0.26], [0, 0.36]], b.fine ? 7 : 4, 0xd9a04a))
  if (b.fine) for (const [x, z] of [[-6.1, 3.35], [-5.75, 3.4]]) b.blob(x, 0.2, z, 0.17, 0.17, 0.17, b.jit(0xb5a890, 0.08), 5) // stone balls
  sundial(b, -3.75, 1.15, FZ - 0.12, 0.9)
  // the furnace behind, stoked from the side; the wood along the wall
  ground(b, 3.2, 6.7, -5.5, cold[2], 0.03, 0xcfa47c)
  furnace(b, 5.25, -3.92, pi / 2, { w: 2.85, d: 2.05, chimney: [0.5, -1.55, 6.6], sides: 'lr' })
  low(b, 5.3, -5.35, 6.7, -5.35, 1.6); wood(b, 6.32, 0.1, 2.6, 1.5, 0.7, pi / 2)
  seat(b, 5.32, 2.25, 1.1); laurel(b, 2.55, 2.4, 0.85); laurel(b, 5.6, 3.3, 0.9)
  patch(b, G.b[0], -1.4, 1.8, 1.5, 1.1); patch(b, G.b[0], 4.2, 2.6, 1, 0.7, 'mend'); patch(b, K.r[0], 0.9, 2.3, 1.2, 0.9); patch(b, K.f[0], -1.3, 2.3, 0.8, 0.8, 'mend')
  wallLamp(b, 2.55, 2.4, cold[3]); lamp(b, 0, 2.3, FZ - 0.9, 4.2, 0, 0); lamp(b, -4.2, 2.1, -1.4, 3.4, 1, 2.6)
}

// ---------------------------------------------------------------- 4. the large one, 27 x 24: a men's side round a court, a women's side behind its own door, and one fire between them
// Inside faces of a room you can walk into: a red foot, a line, white plaster. gaps: [u0, u1, top] left open.
function lining(b, map, a, c, y0, y1, gaps = [], { foot = 0xb04a36, main = 0xf3e3c2, sh = 1.25, band = 0x2f8090 } = {}) {
  if (!b.level) return
  b.lit(0.5, () => {
    let u = a
    const run = (p, q, v0) => { if (q - p < 0.03) return; const f = Math.max(v0, y0 + sh); if (v0 < y0 + sh) plate(b, map, p, q, v0, y0 + sh, up(foot, 1.15), 0, 0.85); plate(b, map, p, q, f, y1, up(main, 1.1)); if (b.fine && v0 < y0 + sh) plate(b, map, p, q, y0 + sh, y0 + sh + 0.1, up(C.gold), 0.012); if (b.fine) plate(b, map, p, q, y1 - 0.34, y1 - 0.12, up(band), 0.012) }
    for (const [p, q, t] of gaps) { run(u, p, y0); run(p, q, t); u = q }
    run(u, c, y0)
  })
}
function great(b) {
  const X = 13, FZ = 10.8, B = -10.6, ys = 0.3, foot = LIME, line = MARBLE, o = { foot, line }
  const cold = [-X, -6.4, -6.6, 0], CH = 4, R = 2.9, cx = -9.7, cz = -3.3 // the round cold room in its square
  const dress = [-6.4, 1.6, -5.6, 0], AH = 3.9, warm = [-6.4, -0.4, B, -5.6], WH = 3.5, hot = [-0.4, 5, B, -5.6], HH = 4.1, sweat = [-8.2, -8.45, 1.95] // changing room, warm room, hot room, round sweating room
  const wDress = [2.5, X, 1.6, 6.4], wWarm = [8.4, X, -4.4, 1.6], wHot = [8.4, X, B, -4.4], shops = [2.5, X, 6.4, 10.2], hall = [-2.5, 2.5, 7.6, FZ], VH = 4.4, SH = 3.4 // the women's rooms, the shops, the men's entrance
  const mid = ([a, c, d, e]) => [(a + c) / 2, (d + e) / 2, c - a, e - d], raw = (u, v = 2.4) => win(u, v, 0.5, 0.55, 'lattice', RAW)
  // ---- the men's side: cold
  const G = block(b, cold, CH, 'lb', { l: [raw(-1.6, 2.6)] }, o)
  oldFace(b, G.f, 0, CH, P.plaster, [], { foot: 0.86 }); if (b.level) dado(b, G.f, 0, 1.3, 0xb04a36, [], C.gold)
  if (b.level) oldFace(b, G.r, AH - 0.3, CH, P.plaster)
  b.flag(2, () => { // the flat corners round the dome; near, the middle is left open so the room below sees its own dome
    if (!b.fine) return ground(b, ...cold, CH, SKINS[2])
    const on = (i) => { const a = (i * tau) / 16 + pi / 4, u = Math.sin(a), v = Math.cos(a), k = 3.3 / Math.max(Math.abs(u), Math.abs(v)); return [[cx + u * 2.95, CH, cz + v * 2.95], [cx + u * k, CH, cz + v * k]] }
    for (let i = 0; i < 16; i++) { const [p, q] = on(i), [t, w] = on(i + 1); b.quad(p, q, w, t, SKINS[2]) }
  }); for (const s of both) { b.box((cold[0] + cold[1]) / 2, CH - 0.04, s > 0 ? -0.1 : -6.5, 6.75, 0.2, 0.34, TILE, b.level ? 'fblrt' : 't'); b.box(s > 0 ? -6.5 : -X + 0.1, CH - 0.04, cz, 0.34, 0.2, 6.3, TILE, b.level ? 'lrt' : 't') }
  dome(b, cx, cz, R + 0.12, CH, 2.35, { hole: 0.78, sides: 20, open: true }); if (b.fine) sundial(b, -6.95, CH, -0.85, 1.35, 0.15)
  if (b.fine) b.at(cx, 0, cz, () => b.lit(0.22, () => b.both(() => {
    const n = b.fine ? 18 : 9, e = 0.235, a0 = pi / 2 + e, a1 = pi / 2 - e + tau, end = Math.acos(0.78 / R), k = b.fine ? 4 : 2
    b.lathe([[R, ys, 0.85], [R, 1.5]], n, up(0xb04a36, 2.7), a0, a1); b.lathe([[R, 1.5], [R, 1.62]], n, up(C.gold, 2), a0, a1); b.lathe([[R, 1.62], [R, 2.7]], n, up(0x3f8fa0, 2.7), a0, a1); b.lathe([[R, 2.7], [R, CH]], n, up(0x3f8fa0, 2.7), a0, a1); b.lathe([[R, 2.7], [R, CH]], 1, up(0x3f8fa0, 2.7), a1 - tau, a0)
    for (const [m, p, q] of [[n, a0, a1], [1, a1 - tau, a0]]) b.lathe(range(k + 1).map((j) => [R * Math.cos((end * j) / k), CH + 2.22 * Math.sin((end * j) / k)]), m, range(k).map((j) => up(mixed(0x4a9ab0, 0x9fd4dc, (0.6 * j) / (k - 1)), 2.7)), p, q)
    if (b.fine) for (let i = 0; i < 12; i++) { const a = a0 + 0.25 + ((a1 - a0 - 0.5) * i) / 11, h = 0.7 + 0.3 * fleck(i, 4), p = (t, v, q = 0.03) => [Math.sin(a + t) * (R - q), v, Math.cos(a + t) * (R - q)]; b.tri(p(-0.11, 1.64), p(0.11, 1.64), p(0, 1.64 + h), [P.leafDark, P.leaf, 0x4f7a4a][i % 3], 2.8, 2.8, 2.8); if (i % 2) { b.tri(p(-0.035, 1.9, 0.05), p(0.035, 1.9, 0.05), p(0, 1.98, 0.05), 0xe8862a); b.tri(p(0.0, 2.15, 0.05), p(0.06, 2.15, 0.05), p(0.03, 2.23, 0.05), 0xe8862a) } }
    // the floor, and the round basin in the middle of it
    b.lathe([[R, ys], [1.55, ys]], n, RED_FLOOR.map((v) => v * 1.7)); b.lathe([[1.62, ys, 0.8], [1.62, ys + 0.42], [1.32, ys + 0.42], [1.32, ys + 0.28]], b.fine ? 16 : 8, [up(LIME, 1.8), up(MARBLE, 1.6), up(LIME2, 1.8)]); b.lathe([[1.33, ys + 0.3], [0, ys + 0.3]], b.fine ? 16 : 8, up(WATER, 2.7)); shine(b, 0, ys + 0.312, 0, 1.1, 1.0, 5, 2.4)
  })))
  if (b.fine) b.at(cx, CH + 2.3, cz, () => { b.lit(0.5, () => b.lathe([[0.84, 0], [0, 0]], 10, WATER)); shine(b, 0, 0.02, 0, 0.6, 0.6, 3); b.lit(0.2, () => b.quad([-0.8, -0.03, -0.8], [0.8, -0.03, -0.8], [0.8, -0.03, 0.8], [-0.8, -0.03, 0.8], [1.7, 1.95, 2.1])) }) // the hole: water seen from above, sky from below, and no real sunbeam
  else if (b.level) b.lit(0.5, () => b.at(cx, CH + 2.3, cz, () => b.lathe([[0.85, 0], [0, 0]], 6, WATER)))
  if (b.fine) { spout(b, (u, v, h) => [cx - R + h, v, cz - u], 0, 2.05, ys + 0.3, 1.75) }
  // ---- the changing room, open to the court through a wide door, to the cold room through a small one
  const A = faces(...mid(dress)), dm = -2.4, dw = [dm - 1.1 - A.f[0](0, 0, 0)[0], dm + 1.1 - A.f[0](0, 0, 0)[0]], dt = 3.0
  broken(b, A.f, 0, AH, dt, [dw], [], { foot: 0.86 }); if (b.level) for (const [p, q] of [[-4, dw[0] - 0.2], [dw[1] + 0.2, 4]]) dado(b, part(A.f, p, q), 0, 1.3, 0xb04a36, [], C.gold)
  oldFace(b, A.r, 0, AH, P.plaster, [], { foot: 0.8 }); if (b.level) { dado(b, A.r, 0, 1, foot, [], line); oldFace(b, A.b, WH - 0.2, AH, P.plaster) }
  vault(b, -2.4, -2.8, 8, 5.6, AH, 1.85, { holes: [[0.2, 0.32, 0], [0.5, 0.32, 0], [0.8, 0.32, 0]], ends: [1, 2] })
  if (!b.fine) { flat(b, dm, 0.03, 2.2, 0, dt, 0x7a4a30, 1); if (b.level) { for (const i of range(3)) flat(b, dm + (i - 1) * 0.66, 0.05, 0.5, 1.4, 2.6, [WHITE, SAFFRON, SEA][i]); lintel(b, dm, 0, 2.4, dt) } } else {
    const [x0, x1, z0, z1] = [-6.1, 1.3, -5.3, -0.3], side = (z, z2) => [[x0, z], [x1, z2]]
    for (const s of both) { const u = dm + s * 1.1; b.box(u + s * 0.17, 0, -0.1, 0.34, dt, 0.6, TUFA, s > 0 ? 'fl' : 'fr'); b.lit(0.4, () => b.box(u + s * 0.02, 0, -0.15, 0.04, dt, 0.32, up(0xf3e3c2), s > 0 ? 'l' : 'r')) } // the jambs
    b.box(dm, dt, -0.02, 3.1, 0.3, 0.7, P.wood, 'fblrd'); b.box(dm, 0, 0.1, 2.2, ys, 0.9, MARBLE, 't')
    b.lit(0.55, () => ground(b, x0, x1, z0, z1, ys, RED_FLOOR)); if (b.fine) b.lit(0.55, () => { for (const [a, c, d, e] of [[x0 + 0.75, x1 - 0.75, z0 + 0.85, z0 + 0.95], [x0 + 0.75, x1 - 0.75, z1 - 0.7, z1 - 0.6], [x0 + 0.75, x0 + 0.85, z0 + 0.95, z1 - 0.7], [x1 - 0.85, x1 - 0.75, z0 + 0.95, z1 - 0.7]]) ground(b, a, c, d, e, ys + 0.012, 0xf3e3c2) })
    lining(b, (u, v, h) => [u, v, z0 + h], x0, x1, ys, AH); lining(b, (u, v, h) => [-u, v, z1 - h], -x1, -x0, ys, AH, [[-dm - 1.1, -dm + 1.1, dt]]); lining(b, (u, v, h) => [x0 + h, v, -u], -z1, -z0, ys, AH, [[-cz - 0.66, -cz + 0.66, 2.7]]); lining(b, (u, v, h) => [x1 - h, v, u], z0, z1, ys, AH)
    // the little passage through to the cold room
    b.lit(0.45, () => { const p = -6.85, q = x0; for (const s of both) { const z = cz + s * 0.66; b.both(() => b.quad([p, ys, z], [q, ys, z], [q, 2.7, z], [p, 2.7, z], up(0xf3e3c2))) } b.both(() => b.quad([p, 2.7, cz - 0.66], [q, 2.7, cz - 0.66], [q, 2.7, cz + 0.66], [p, 2.7, cz + 0.66], 0x9a6a48)); ground(b, p, q, cz - 0.66, cz + 0.66, ys + 0.005, MARBLE) })
    b.lit(0.5, () => { const n = b.fine ? 10 : 6, a = 1.72, d = (z1 - z0) / 2, m = (z0 + z1) / 2, P0 = (i) => [AH + Math.sin((i * pi) / n) * a, m + Math.cos((i * pi) / n) * d]; for (let i = 0; i < n; i++) { const [h, z] = P0(i), [g, w] = P0(i + 1); b.quad([x1, h, z], [x0, h, z], [x0, g, w], [x1, g, w], up(i % 2 ? 0xe9d3aa : 0xf0dcb6, 1.1)); for (const X0 of [x0, x1]) b.both(() => b.quad([X0, AH, z], [X0, AH, w], [X0, g, w], [X0, h, z], up(0xf3e3c2, 1.05))) } })
    b.lit(1, () => { for (const u of [-4.8, -2.4, 0]) b.at(u, AH + 1.66, -2.8, () => b.both(() => b.lathe([[0.36, 0], [0, 0.01]], 8, [1.1, 1.25, 1.2]))) })
    // benches all round, clothes on their pegs, a shut door with a curtain to the warm room
    seat(b, -0.3, z0 + 0.28, 3.1, ys); seat(b, -5.0, z0 + 0.28, 2.1, ys); seat(b, x1 - 0.28, -2.55, 3.4, ys, -pi / 2)
    pegs(b, (u, v, h) => [u, v, z0 + h], -1.75, 1.2, 2.75, [[WHITE, 'tunic'], [SAFFRON, 'cloak'], [CRIMSON, 'tunic'], [WHITE, 'cloak'], [SEA, 'tunic']], { drop: 1.25 }); pegs(b, (u, v, h) => [u, v, z0 + h], -6, -4.05, 2.75, [[MOSS, 'cloak'], [WHITE, 'tunic'], [ROSE, 'tunic']], { drop: 1.25 }); pegs(b, (u, v, h) => [x1 - h, v, u], -4.2, -0.9, 2.75, [[WHITE, 'cloak'], [PURPLE, 'tunic'], [SAFFRON, 'tunic'], [WHITE, 'tunic'], [SEA, 'cloak']], { drop: 1.25 })
    b.lit(0.5, () => { const m = (u, v, h) => [u, v, z0 + h]; plate(b, m, -3.55, -2.25, ys, 2.75, P.wood, 0.05); plate(b, m, -3.42, -2.38, ys, 2.62, 0x4a281c, 0.06); b.both(() => { b.quad(m(-3.42, ys + 0.06, 0.1), m(-2.9, ys + 0.06, 0.15), m(-2.86, 2.62, 0.08), m(-3.42, 2.62, 0.08), CRIMSON); b.quad(m(-2.9, ys + 0.06, 0.15), m(-2.38, ys + 0.06, 0.09), m(-2.38, 2.62, 0.08), m(-2.86, 2.62, 0.08), dim(CRIMSON, 0.85)) }) })
    sandals(b, -0.8, ys + 0.01, z0 + 0.75, 0.2); sandals(b, 0.35, ys + 0.01, z0 + 0.78, -0.2); sandals(b, -5.1, ys + 0.01, z0 + 0.76, 0.1); if (b.fine) { folded(b, 0.85, ys + 0.5, z0 + 0.28, 3, 1); folded(b, x1 - 0.28, ys + 0.5, -1.2, 2, 3) }
    if (b.fine) person(b, -0.6, ys, z0 + 0.3, 0.1, { pose: 'sit' })
  }
  // ---- warm, sweating, hot
  const Wf = block(b, warm, WH, 'b', { b: [raw(-1.6), raw(1.4)] }, o); vault(b, -3.4, (B - 5.6) / 2, 6, 5, WH, 1.55, { holes: [[0.25, 0.3, 0.6], [0.75, 0.3, 0]], ends: [2, 1] })
  drum(b, sweat[0], sweat[1], sweat[2], 3.7, { foot }); dome(b, sweat[0], sweat[1], sweat[2], 3.7, 1.75, { shape: 'cone', hole: 0.42, disc: true, steam: 0.85 }); if (b.level) b.flag(2, () => ground(b, sweat[0], warm[0] + 0.02, sweat[1], cold[2] + 0.02, 3.2, SKINS[1]))
  const Hf = block(b, hot, HH, 'frb', { r: [raw(1.5, 2.8)] }, o); if (b.level) oldFace(b, Hf.l, WH - 0.2, HH, P.plaster); vault(b, 2.3, (B - 5.6) / 2, 5.4, 5, HH, 2.0, { along: 'z', holes: [[0.25, 0.32, 0], [0.7, 0.32, 0.75]], ends: [2, 2] }); apse(b, 2.3, B, pi, 1.2, 3, 1.1, { foot, plain: true })
  // ---- the women's side
  const Dw = block(b, wDress, 3.7, b.level ? 'rlb' : 'rl', { r: [raw(0, 2.6)] }, o); vault(b, ...mid(wDress), 3.7, 1.6, { holes: [[0.18, 0.32, 0], [0.5, 0.32, 0], [0.82, 0.32, 0]], ends: [1, 2] }); if (b.level) oldFace(b, Dw.f, SH - 0.1, 3.7, P.plaster)
  const Mw = block(b, wWarm, 3.4, 'rl', { r: [raw(-1.4)], l: [door(-1.6, 1.05, 0.12, 2.2)] }, o); vault(b, ...mid(wWarm), 3.4, 1.65, { holes: [[0.3, 0.32, 0.6], [0.72, 0.32, 0]], ends: [2, 2] })
  const Nw = block(b, wHot, HH, 'rlb', { r: [raw(1.6, 2.8)] }, o); if (b.level) oldFace(b, Nw.f, 3.2, HH, P.plaster); vault(b, ...mid(wHot), HH, 1.85, { along: 'z', holes: [[0.25, 0.32, 0.7], [0.7, 0.32, 0]], ends: [2, 2] }); apse(b, 10.7, B, pi, 1.1, 3, 1.0, { foot, plain: true })
  // ---- the fire between them: one furnace, three boilers, a cistern, a winter's wood
  ground(b, 1.6, 8.4, B, 1.6, 0.03, 0xcfa47c)
  furnace(b, 6.7, -6.5, 0, { w: 3.36, d: 2.7, h: 1.55, r: 0.55, step: 0.5, chimney: [0.3, -1.95, 8.8, 1.2], sides: '' }); if (b.level) b.flag(1, () => b.quad([8.4, 0, -9.2], [5, 0, -9.2], [5, 1.55, -9.2], [8.4, 1.55, -9.2], P.plaster))
  if (b.level) low(b, 5, B + 0.15, 8.4, B + 0.15, 2.2); low(b, 1.6, 0.0, 2.5, 0.0, 2.6, 0.3)
  wood(b, 3.3, -5.05, 3.2, 1.9, 0.95); if (b.fine) wood(b, 5.4, 0.95, 3.4, 1.4, 0.9, pi); person(b, 5.55, 0.03, -5.1, 2.9, { pose: 'work', dress: 'tunic', c: 0x9a5a34 })
  pool(b, [1.8, 4.4, -2.9, 0.1], 2.1, { waves: 4, side: TUFA }); bucket(b, 5.1, 0.03, -2.2)
  // ---- the court: porches at the back and the left, nine columns, the open pool, sand
  ground(b, -X + 0.2, 2.5, 0, FZ - 0.3, 0.04, 0xd9b48c); if (b.level) ground(b, -9.9, -3.0, 7.9, FZ - 0.4, 0.052, 0xecd5a0)
  const yh = 3.62, ye = 2.86, pz = 2.4, px = -X + 2.6, run = 2.75
  if (b.level) { // tiles keep their lines and are cut where the two roofs meet
    slope(b, (p, s, h) => [Math.max(-X + run * (1 - s), lerp(-X, 2.4, p)), ye - 0.03 + (yh - ye) * s + h, run * (1 - s)], 15.4 * (b.fine ? 1 : 0.6), 2.85, { pitch: 1.2, row: 1.5 }); slope(b, (p, s, h) => [-X + 0.3 + (run - 0.3) * (1 - s), ye - 0.03 + (yh - ye) * s + h, Math.max(run * (1 - s), lerp(FZ - 0.35, 0, p))], 10.4 * (b.fine ? 1 : 0.6), 2.85, { pitch: 1.2, row: 1.5 })
    b.flag(2, () => b.limb([-X + 0.1, yh + 0.05, 0.1], [-X + run, ye + 0.06, run], 0.11, 0.11, 0xa8492a, b.fine ? 5 : 3, false))
  } else b.flag(2, () => { b.quad([-X + run, ye, run], [2.4, ye, run], [2.4, yh, 0], [-X, yh, 0], 0xc65c36); b.quad([-X + run, ye, FZ - 0.35], [-X + run, ye, run], [-X, yh, 0], [-X, yh, FZ - 0.35], 0xbd5632) })
  if (b.level) { const c = 0x9a6238, q = 0.06; b.quad([-X, yh - q, 0], [2.5, yh - q, 0], [2.5, ye - q, run], [-X + run, ye - q, run], c); b.quad([-X, yh - q, FZ - 0.3], [-X, yh - q, 0], [-X + run, ye - q, run], [-X + run, ye - q, FZ - 0.3], c) }
  b.box((px + 2.5) / 2, 2.62, pz, 2.5 - px + 0.3, 0.26, 0.3, 0xe7c890, b.level ? 'fblrd' : 'f'); b.box(px, 2.62, (pz + FZ - 0.3) / 2 + 0.1, 0.3, 0.26, FZ - 0.5 - pz, 0xe7c890, b.level ? 'fblrd' : 'r')
  b.box((-X + 2.5) / 2 + 0.1, 0, 1.38, 15.3, ys, 2.76, 0xd9bd8c, b.level ? 'frt' : 't'); b.box(-X + 1.5, 0, (2.76 + FZ - 0.3) / 2, 2.6, ys, FZ - 0.3 - 2.76, 0xd9bd8c, b.level ? 'rt' : 't')
  for (const i of b.level ? range(6) : [0, 2, 4]) column(b, lerp(px, 2.1, i / 5), ys, pz, 2.62 - ys, 0.23); for (const i of b.level ? [1, 2, 3] : []) column(b, px, ys, lerp(pz, FZ - 0.75, i / 3), 2.62 - ys, 0.23)
  pool(b, [-7.9, -1.1, 4.0, 7.3], 0.44, { waves: 9, t: 0.34 }); if (b.level) for (const x of [-7.0, -2.0]) b.box(x, 0, 3.82, 1.1, 0.22, 0.4, MARBLE, 'blrt')
  person(b, -5.2, -0.3, 5.5, 0.6, { pose: 'wade' })
  if (b.fine) for (const [x, z] of [[-9.4, 9.9], [-9.0, 10.0], [-9.25, 9.6]]) b.blob(x, 0.22, z, 0.18, 0.18, 0.18, b.jit(0xb5a890, 0.08), 6)
  // its walls to the street and the side, and what is painted inside them
  low(b, -X + 0.02, FZ - 0.18, hall[0], FZ - 0.18, 3.0, 0.36); low(b, -X + 0.18, 0, -X + 0.18, FZ - 0.36, 3.75, 0.36)
  if (b.level) { dado(b, [(u, v, h) => [u - 7.75, v, FZ + h], 10.4], 0, 1, foot, [], line); dado(b, [(u, v, h) => [-X - h, v, u + FZ / 2], FZ], 0, 1, foot, [], line); dado(b, [(u, v, h) => [-X + 0.36 + h, v, FZ / 2 - 0.2 - u], FZ - 0.4], ys, 1, 0xb04a36, [], C.gold); dado(b, [(u, v, h) => [-7.6 - u, v, FZ - 0.36 - h], 10], 0, 1.3, 0xb04a36, [], C.gold) }
  // ---- the men's entrance: a lofty little hall with the keeper's bench, turned so that nobody sees in from the street
  const V = faces(...mid(hall)), vt = 3.1, vy = 0.15
  broken(b, V.f, 0, VH, vt, [[-0.95, 0.95]], [], { foot: 0.8 }); broken(b, V.l, 0, VH, 2.9, [[-0.95, 0.75]], [], { foot: 0.85 }); oldFace(b, V.b, 0, VH, P.plaster, [], { foot: 0.86 }); if (b.level) { oldFace(b, V.r, SH - 0.3, VH, P.plaster); dado(b, V.b, 0, 1.3, 0xb04a36, [], C.gold) }
  oldFace(b, part(V.r, -1.6, -1.0), 0, SH, P.plaster, [], { foot: 0.8 }) // the little return beside the shops
  pitched(b, 0, (hall[2] + hall[3]) / 2, 5, hall[3] - hall[2], VH, { along: 'z', rise: 0.42, out: 0.42, end: 0.4, pitch: 1.1, row: 1.4 })
  if (!b.fine) { flat(b, 0, FZ + 0.03, 1.9, 0, vt, b.level ? 0x7a4a30 : 0x4a2a1e, 1.4); if (b.level) { for (const s of both) b.box(s * 1.17, 0, FZ + 0.05, 0.44, vt, 0.26, TUFA, 'fr'); b.box(0, vt, FZ + 0.06, 3.3, 0.42, 0.4, MARBLE, 'flrt'); b.lit(1, () => b.quad([-2.52, 0, 8.25], [-2.52, 0, 9.95], [-2.52, 2.9, 9.95], [-2.52, 2.9, 8.25], 0x5a3422)) } } else {
    for (const s of both) { b.box(s * 1.17, 0, FZ + 0.05, 0.44, vt, 0.26, TUFA, 'flr'); b.box(s * 1.17, vt - 0.2, FZ + 0.08, 0.6, 0.2, 0.36, MARBLE, 'flrtd') } b.box(0, vt, FZ + 0.04, 3.1, 0.34, 0.34, TUFA, 'flrtd'); b.box(0, vt + 0.34, FZ + 0.1, 3.4, 0.12, 0.5, MARBLE, 'flrtd')
    const x0 = -2.2, x1 = 2.2, z0 = 7.9, z1 = FZ - 0.3, wx = hall[0], a = 8.25, c = 9.95 // where the way out to the court runs, in z
    b.lit(0.5, () => { ground(b, x0, x1, z0, z1, vy, RED_FLOOR); ground(b, -0.95, 0.95, z1, FZ, vy, MARBLE); ground(b, wx, x0, a, c, vy, MARBLE); b.quad([x0, 3.6, z0], [x1, 3.6, z0], [x1, 3.6, z1], [x0, 3.6, z1], 0x9a6238)
      for (const s of both) b.both(() => b.quad([s * 0.94, vy, z1], [s * 0.94, vy, FZ - 0.01], [s * 0.94, vt, FZ - 0.01], [s * 0.94, vt, z1], up(0xf3e3c2))); b.both(() => b.quad([-0.95, vt, z1], [0.95, vt, z1], [0.95, vt, FZ], [-0.95, vt, FZ], 0x9a6a48)); for (const z of [a + 0.01, c - 0.01]) b.both(() => b.quad([wx, vy, z], [x0, vy, z], [x0, 2.9, z], [wx, 2.9, z], up(0xf3e3c2))); b.both(() => b.quad([wx, 2.9, a], [x0, 2.9, a], [x0, 2.9, c], [wx, 2.9, c], 0x9a6a48)) })
    lining(b, (u, v, h) => [u, v, z0 + h], x0, x1, vy, 3.6); lining(b, (u, v, h) => [x1 - h, v, u], z0, z1, vy, 3.6); lining(b, (u, v, h) => [x0 + h, v, -u], -z1, -z0, vy, 3.6, [[-c, -a, 2.9]]); lining(b, (u, v, h) => [-u, v, z1 - h], -x1, -x0, vy, 3.6, [[-0.95, 0.95, vt]])
    b.box(wx - 0.02, 2.9, (a + c) / 2, 0.24, 0.26, c - a + 0.6, P.wood, 'fblrd')
    b.box(0.98, vy, 9.5, 0.44, 0.96, 1.1, SEA, 'fblr'); b.box(0.98, vy + 0.96, 9.5, 0.56, 0.12, 1.2, P.travertine, b.fine ? 'fblrtd' : 'lt')
    if (b.fine) { folded(b, 0.98, vy + 1.08, 9.86, 4, 0, 0.4, 0.34); b.at(0.95, vy + 1.08, 9.42, () => b.lathe([[0.1, 0], [0.2, 0.07], [0.17, 0.08], [0, 0.04]], 8, [C.bronze, C.bronze, 0xd9853f])); b.box(1.0, vy + 1.08, 9.08, 0.24, 0.2, 0.26, P.oak, 'fblrt'); kit(b, (u, v, h) => [x1 - h, v, u], 8.7, 2.5); kit(b, (u, v, h) => [x1 - h, v, u], 9.6, 2.5) }
    for (const s of both) { b.box(s * 1.42, vy + 0.02, z1 - 0.07, 0.86, vt - vy - 0.1, 0.07, 0x7c3a22, 'fblr'); if (b.fine) for (const y of [0.6, 1.6, 2.6]) b.box(s * 1.42, y, z1 - 0.12, 0.86, 0.1, 0.05, C.bronze, 'bt') } // the leaves, folded back
  }
  b.box(0, 0, FZ + 0.36, 2.9, 0.12, 0.72, P.travertine, b.fine ? 'flrt' : b.level ? 'ft' : 't')
  // ---- the shops on the street, and the women's door between them
  const Q = faces(...mid(shops)), qx = 7.75, su = [5.05 - qx, 11.0 - qx], wd = door(8.05 - qx, 1.3, 0.14, 2.45, TUFA), sf = [{ u0: su[0] - 1.45, u1: su[0] + 1.45, v0: 0.12, v1: 2.72, kind: 'shop', goods: 0 }, { u0: su[1] - 1.45, u1: su[1] + 1.45, v0: 0.12, v1: 2.72, kind: 'shop', goods: 3 }]
  oldFace(b, Q.f, 0, SH, P.plaster, [...sf, wd], { foot: 0.8 }); oldFace(b, Q.r, 0, SH, P.plaster, [raw(0)], { foot: 0.8 }); if (b.level) { dado(b, Q.f, 0, 1, foot, [...sf, wd], line); dado(b, Q.r, 0, 1, foot, [], line) }
  pitched(b, ...mid(shops), SH, { rise: 0.38, out: 0.4, end: 0.12, pitch: 1.3, row: 1.5 })
  shade(b, 5.05, 10.22, 3.0, 3.12, 1.15, 0.42); shade(b, 11, 10.22, 3.0, 3.12, 1.15, 0.42); if (b.level) b.box(8.05, 0, 10.5, 1.9, 0.13, 0.6, P.travertine, b.fine ? 'flrt' : 'ft')
  seat(b, -8.2, FZ + 0.3, 3.4); seat(b, -4.3, FZ + 0.3, 2.2); for (const s of both) laurel(b, s * 1.85, FZ + 0.5, 1); if (b.fine) person(b, -8.9, 0, FZ + 0.32, 0.2, { pose: 'sit', dress: 'tunic', c: 0x7f9a44, hair: 0x8f8a84 })
  for (const s of both) wallLamp(b, s * 1.62, 2.7, FZ); wallLamp(b, 7.15, 2.4, 10.2); lamp(b, 5.05, 2.3, 9.4, 3.8, 0, 0); lamp(b, 11, 2.3, 9.4, 3.8, 0, 0)
  lamp(b, 0, 3, 9.2, 4, 1, 0); lamp(b, -5.2, 3, -2.8, 4, 0, 0); lamp(b, -0.2, 3, -2.6, 4, 1, 0); lamp(b, cx, 3.2, cz + 1.8, 4.5, 0, 0); lamp(b, cx, 3.2, cz - 1.8, 4.5, 1, 0); for (const x of [-9, -5, 0]) lamp(b, x, 2.5, 1.2, 3.4, x === -5 ? 1 : 0, x === -5 ? 2.6 : 0)
  patch(b, G.l[0], 0, 1.9, 1.7, 1.2); patch(b, Wf.b[0], -0.1, 1.8, 1.6, 1.1); patch(b, Nw.r[0], 0, 1.8, 1.9, 1.3); patch(b, Mw.r[0], 0, 2.4, 1.3, 1, 'mend'); patch(b, Hf.b[0], 1.9, 2.4, 1, 1, 'mend'); if (b.fine) { patch(b, Dw.r[0], 1.5, 1.7, 1.2, 0.9); patch(b, G.b[0], -2, 2, 1.4, 1); patch(b, [(u, v, h) => [-X - h, v, u]][0], 5.4, 2.3, 1.9, 1.2, 'mend'); patch(b, (u, v, h) => [u, v, FZ + h], -11.4, 2.0, 1.4, 1) }
}

// The sun through the hole of the round cold room, painted on its wall: a piece of its own, by day only (the plan says where).
function sunlight(b) {
  const R = 2.86, a = 2.217, y = 3.2, on = (i, q) => { const t = (i * tau) / 14, u = a + (Math.cos(t) * q) / R; return [-9.7 + Math.sin(u) * R, y + Math.sin(t) * q * 1.12, -3.3 + Math.cos(u) * R] }
  b.lit(0, () => { for (const [q, h, c] of [[0.62, 0, [0.5, 1.02, 1.12]], [0.5, 0.02, [0.85, 1.5, 1.5]]]) for (let i = 0; i < 14; i++) b.both(() => b.tri([-9.7 + Math.sin(a) * (R - h), y, -3.3 + Math.cos(a) * (R - h)], on(i, q).map((v, k) => (k === 1 ? v : v - h * [Math.sin(a), 0, Math.cos(a)][k])), on(i + 1, q).map((v, k) => (k === 1 ? v : v - h * [Math.sin(a), 0, Math.cos(a)][k])), c)) })
}

export default {
  id: 'baths', kind: 'street', name: 'Balneum', sub: 'Neighbourhood baths, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'A bath cost a quadrans, a quarter of an as and the smallest coin. Cicero jokes about it in 56 BC, in a speech set partly at the Senian baths in Rome.' },
    { kind: 'known', text: 'Rome had many small baths. Pliny says Agrippa opened 170 to everybody free of charge, about 16 years after our date.' },
    { kind: 'known', text: 'Vitruvius, writing about 25 years after our date, wants the hot rooms for men and women side by side on one furnace, with three bronze boilers: hot, tepid and cold.' },
    { kind: 'known', text: 'He also describes the round sweating room: a dome with a hole at the top, and a bronze disc on chains to let the heat out.' },
    { kind: 'known', text: "The small Republican Baths at Pompeii, built after 130 BC, had a men's side with a round sweating room, a women's side without one, and one furnace." },
    { kind: 'known', text: "Open pools came later. The one in the Stabian Baths at Pompeii dates from after AD 62. We put them in early so that you can see water from above." },
    { kind: 'likely', text: 'Dark rooms with small light-holes. Seneca, a century later, says old baths had chinks, not windows. Big glass windows and pipes in the walls came later, so we left them out.' },
    { kind: 'guessed', text: 'The garden and blue sky painted in the round cold room copy a later room at Pompeii. The sun reaches its wall like this around noon in late March.' },
    { kind: 'guessed', text: 'The outsides: bare rosy vaults, colours, signs, chimneys and furnace yards you can see into. No small bath of our date in Rome survives to copy.' },
  ],
  pieces: { round: { w: 14, d: 12, draw: round }, four: { w: 10, d: 12, draw: four }, court: { w: 14, d: 12, draw: court }, great: { w: 27, d: 24, draw: great }, sunlight: { versions: ['near'], strength: 0.001, draw: sunlight } },
}
