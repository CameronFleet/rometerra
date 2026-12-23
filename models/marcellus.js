// The Theatre of Marcellus as it was opened in 13 BC. `outer`: the curved front of travertine, two rows of arches and a closed attic, with the gallery behind it. `house`: stage building, two halls, two small temples, the wall to the river.
// `seats`: what shows from within: rows, stairs, floor, stage and its painted front. `show`: a rehearsal, Augustus' broken chair, the tame tiger. All measures come from T in gallery/plan/marcellus.js.
import * as K from '../kit/forum.js'
import * as H from '../kit/theatre.js'
import * as TK from '../kit/temple.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import { C, P, dim, mix, bar, lamp } from '../kit/parts.js'
import { T, own, out, rim, TIGER, CHAIR, PLAYERS } from '../gallery/plan/marcellus.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min, round, hypot, atan2, sqrt } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TRAV = [1.06, 0.91, 0.63], PALE = [1.18, 1.07, 0.79], WHITE = [1.22, 1.18, 1.0], WARM = [1.0, 0.86, 0.62], BLUE = 0x3f6f86, RED = 0xa8402c, OCHRE = 0xe0a545, STUCCO = [1.1, 0.98, 0.74], DARK = 0x3a211a, GILT = [1.25, 0.8, 0.2], AFRICAN = 0x6b3038, WOOD = 0x9a6238, TILES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c]
const inT = (b, fn) => b.at(0, 0, T.cz, fn, pi), mir = (b, fn) => { for (const s of SIDES) b.at(0, 0, 0, () => fn(s), 0, [s, 1, 1]) }
const light = (b, X, y, Z, power, halo = 0) => { const [x, z] = out(X, Z); lamp(b, x, y, z, power, halo) }
const BAYS = H.baysOf(T.bays, -pi / 2, pi / 2), OUT = H.outer(BAYS, T.R), ANG = pi / T.bays
// ------------------------------------------------------------------------------------------------ the curved front
// A white marble mask for a keystone, 1 tall; kind 0 tragic, 1 comic, 2 old man with a beard. It looks +z.
function mask(b, kind) {
  if (!b.level) { b.quad([-0.42, 0, 0.22], [0.42, 0, 0.22], [0.44, 1.05, 0.22], [-0.44, 1.05, 0.22], WHITE); return b.tri([-0.24, 0.14, 0.26], [0.24, 0.14, 0.26], [0, 0.6, 0.26], 0x2a1511) }
  const hair = [0.86, 0.6, 0.34], dark = 0x2a1511, sad = kind !== 1
  b.relief([[0.46, 0.3], [0.44, 0.98], [0.2, 1.1], [-0.2, 1.1], [-0.44, 0.98], [-0.46, 0.3], [-0.2, kind === 2 ? -0.22 : 0], [0.2, kind === 2 ? -0.22 : 0]], 0.26, hair, 0.9, 0.7)
  const F = [[0.31, 0.34], [0.3, 0.76], [-0.3, 0.76], [-0.31, 0.34], [-0.15, 0.08], [0.15, 0.08]].map(([x, y]) => [x, y, 0.32]); for (let i = 1; i < 5; i++) b.tri(F[0], F[i], F[i + 1], WHITE)
  for (const s of SIDES) { const e = [[s * 0.05, 0.52], [s * 0.26, sad ? 0.47 : 0.54], [s * 0.15, 0.68]].map(([x, y]) => [x, y, 0.36]); b.tri(...(s > 0 ? e : e.reverse()), dark) }
  b.quad(...(sad ? [[-0.18, 0.15], [0.18, 0.15], [0.11, 0.37], [-0.11, 0.37]] : [[-0.09, 0.14], [0.09, 0.14], [0.22, 0.36], [-0.22, 0.36]]).map(([x, y]) => [x, y, 0.36]), dark); if (near(b)) b.tri([-0.05, 0.42, 0.33], [0.05, 0.42, 0.33], [0, 0.58, 0.42], WARM)
}
function outer(b) { inT(b, () => { front(b); gallery(b); ends(b) }); for (let i = 1; i < T.bays; i += near(b) ? 2 : 4) { const [x, z] = out(sin(OUT.mid(i)) * (T.R - 2), cos(OUT.mid(i)) * (T.R - 2)); lamp(b, x, 2.8, z, 4, 0) } }
function front(b) {
  const L = b.level, N = near(b), w = OUT, A = T.low, B = T.mid
  for (let i = 0; i < w.n; i++) {
    const c = b.jit(TRAV, L ? 0.035 : 0)
    H.arch(b, w, i, { ...A, half: T.half, thick: T.wall, wall: c, ring: PALE, inner: PALE, back: T.back, backColor: L ? [0xc98a5a, 0xb5714a, 0xc98a5a, 0x9a4a36][i % 4] : 0x6d4430, glow: 0.8, raised: 0.05, n: N ? 6 : 4 })
    H.arch(b, w, i, { ...B, half: T.half - 0.04, thick: 0.9, wall: c, ring: PALE, inner: PALE, back: 1.0, backColor: L ? 0x7a4632 : 0x6d4430, floor: N ? WARM : undefined, raised: 0.05, n: N ? 6 : 4 })
    if (N && i % 2) { const f = (u, v, h) => w.off(i, u, v, T.back - 0.03 - h); pane(b, f, -0.62, 0.62, 0, 2.7, 0, PALE); pane(b, f, -0.5, 0.5, 0, 2.58, 0.02, i % 4 === 1 ? DARK : 0x7d452a) } // doors to the stairs and rooms under the seats
    // the parapet between the arches, and the attic: no openings but small windows
    if (L) { b.quad(w.at(i, 0, A.y1 + T.ent1), w.at(i, 1, A.y1 + T.ent1), w.at(i, 1, B.y0), w.at(i, 0, B.y0), c); b.quad(w.at(i, 0, T.attic), w.at(i, 1, T.attic), w.at(i, 1, T.top - 0.7), w.at(i, 0, T.top - 0.7), c) }
    if (L) { const f = (u, v, h) => w.off(i, u, v, -h); if (i % 2) { pane(b, f, -0.55, 0.55, 15.3, 17.0, 0.04, PALE); pane(b, f, -0.4, 0.4, 15.45, 16.85, 0.06, DARK) } else if (N) K.framed(b, f, -0.78, 0.78, 14.4, 17.9, PALE, WARM, { t: 0.1, h: 0.02 }) }
    // the masks
    H.stand(b, w.mid(i), T.R + 0.04, A.crown - 0.42, () => mask(b, i % 3), 0, 1.32); if (L) H.stand(b, w.mid(i), T.R + 0.04, B.crown - 0.38, () => mask(b, (i + 1) % 3), 0, 1.18)
  }
  for (let i = 0; i <= w.n; i++) { const a = i < w.n ? BAYS[i][0] : pi / 2
    if (!L) { if (i % 2) continue; H.stand(b, a, T.R, 0, () => b.quad([-0.3, 0, 0.12], [0.3, 0, 0.12], [0.3, B.y1, 0.12], [-0.3, B.y1, 0.12], [1.08, 0.97, 0.73])); continue }
    if (N) H.stand(b, a, T.R, 0, () => doric(b, A.y1, 0.36)); else H.stand(b, a, T.R, 0, () => b.box(0, 0, 0.08, 0.62, A.y1, 0.4, PALE, 'flr'))
    if (N) { H.stand(b, a, T.R, A.y1 + T.ent1, () => b.box(0, 0, 0.18, 0.92, B.y0 - A.y1 - T.ent1, 0.56, PALE, 'flrt')); H.stand(b, a, T.R, B.y0, () => H.halfColumn(b, B.y1 - B.y0, 0.29, 1, { stone: PALE, white: WHITE, n: 4 })) } else H.stand(b, a, T.R, B.y0, () => b.box(0, 0, 0.06, 0.52, B.y1 - B.y0, 0.34, PALE, 'flr'))
    H.stand(b, a, T.R, T.attic, () => { const h = T.top - 0.7 - T.attic; b.box(0, 0, 0.03, 0.56, h, 0.16, PALE, 'flr'); if (N) { b.box(0, 0, 0.06, 0.7, 0.4, 0.24, PALE, 'flrt'); b.quad([-0.28, h - 0.85, 0.12], [0.28, h - 0.85, 0.12], [0.42, h - 0.12, 0.3], [-0.42, h - 0.12, 0.3], WHITE); b.box(0, h - 0.12, 0.1, 0.9, 0.12, 0.42, PALE, 'flrd') } })
  }
  if (!L) { const k = { step: pi / 14 / 3.2 }; H.ring(b, [[T.R - 0.1, T.attic], [T.R - 0.1, T.top - 0.6]], TRAV, -pi / 2, pi / 2, { ...k, out: true }); H.ring(b, [[T.R - 0.1, A.y1 + T.ent1], [T.R - 0.1, B.y0]], TRAV, -pi / 2, pi / 2, { ...k, out: true }) }
  // Doric beam with triglyphs, Ionic beam, crowning cornice
  const band = (p, c, step) => H.band(b, w, p, c, { step: L ? 1 : step }), y = A.y1, z = B.y1, t = T.top
  band(L ? [[0, y, 0.75], [0.05, y + 0.3], [0.1, y + 0.34], [0.03, y + 0.36], [0.03, y + 0.78], [0.42, y + 0.84, 0.7], [0.44, y + T.ent1], [0, y + T.ent1 + 0.02]] : [[0, y], [0.4, y + T.ent1], [0, y + T.ent1 + 0.05]], L ? [PALE, PALE, PALE, BLUE, WARM, PALE, PALE] : [BLUE, PALE], 4)
  if (N) for (let i = 0; i < w.n; i++) for (const u of [1 / 6, 0.5, 5 / 6]) { const f = (a, v, h) => w.at(i, u + a / w.wide(i), v, -h); pane(b, f, -0.2, 0.2, y + 0.37, y + 0.78, 0.08, WHITE); for (const s of [-0.07, 0.07]) pane(b, f, s - 0.022, s + 0.022, y + 0.37, y + 0.72, 0.09, dim(WARM, 0.6)) }
  band(L ? [[0, z, 0.75], [0.05, z + 0.3], [0.02, z + 0.32], [0.02, z + 0.58], [0.4, z + 0.68, 0.7], [0.42, z + T.ent2], [0, z + T.ent2 + 0.02]] : [[0, z], [0.4, z + T.ent2], [0, z + T.ent2 + 0.05]], L ? [PALE, PALE, WARM, WARM, PALE, PALE] : [WARM, PALE], 4)
  band(L ? [[0, t - 0.7, 0.75], [0.1, t - 0.6], [0.1, t - 0.42], [0.48, t - 0.28, 0.7], [0.5, t], [-0.75, t]] : [[0, t - 0.7], [0.5, t - 0.1], [-0.75, t]], L ? [PALE, WARM, WARM, WHITE, PALE] : [WARM, PALE], 4)
}
function doric(b, h, r) { const n = 5, A = [-pi / 2, pi / 2]; b.lathe([[r, 0, 0.85], [r * 0.84, h - 0.42]], n, b.jit(PALE, 0.03), ...A); b.lathe([[r * 0.9, h - 0.42, 0.7], [r * 1.35, h - 0.18]], n, WHITE, ...A); b.box(0, h - 0.18, r * 0.4, r * 2.9, 0.18, r * 2.2, WHITE, 'flrd') } // straight from the ground, without a base
const G = T.gallery
function gallery(b) {
  const L = b.level, N = near(b), top = G.y + G.order, o = { step: L ? 0.0766 : pi / 10 / 3.2 }
  H.ring(b, [[G.wall, G.top - 0.15, 0.8], [G.wall, T.top]], WARM, -pi / 2, pi / 2, o); H.ring(b, [[G.wall, T.top - 0.01], [T.R - 0.7, T.top]], PALE, -pi / 2, pi / 2, o)
  H.ring(b, [[G.wall, G.y], [G.wall, top + 0.5]], L ? 0xb5523c : 0x9a4a36, -pi / 2, pi / 2, o); if (L) H.ring(b, [[G.r, G.y], [G.wall, G.y]], WARM, -pi / 2, pi / 2, o)
  H.ring(b, L ? [[G.col - 0.24, top, 0.75], [G.col - 0.24, top + 0.4], [G.col - 0.5, top + 0.62]] : [[G.col - 0.24, top], [G.col - 0.5, top + 0.62]], [PALE, WHITE], -pi / 2, pi / 2, o)
  if (N) H.ring(b, [[G.col - 0.24, top], [G.wall, top]], WOOD, -pi / 2, pi / 2, { ...o, out: true })
  const n = N ? 60 : L ? 30 : 10, y0 = top + 0.62, y1 = G.top; for (let i = 0; i < n; i++) { const a = -pi / 2 + (pi * i) / n, c = a + pi / n, r = G.col - 0.55; b.quad(H.pt(c, r, y0), H.pt(a, r, y0), H.pt(a, G.wall, y1), H.pt(c, G.wall, y1), L ? b.jit(TILES[i % 4], 0.03) : TILES[2]); if (N && i) { const p = H.pt(a, r, y0 + 0.04), q = H.pt(a, G.wall, y1 + 0.04); b.limb(p, q, 0.09, 0.09, TILES[1], 3, false) } }
  const m = L ? 40 : 14; for (let i = 0; i <= m; i++) { if (L === 1 && i % 2) continue; H.stand(b, -pi / 2 + 0.03 + ((pi - 0.06) * i) / m, G.col, G.y, () => (L ? H.post(b, G.order, 0.21, { stone: WHITE, n: N ? 5 : 4, slim: true }) : b.quad([0.25, 0, 0], [-0.25, 0, 0], [-0.25, G.order, 0], [0.25, G.order, 0], WHITE))) }
}
// The straight ends of the seats, beside the way in: walls that climb with the rows.
function ends(b) {
  const L = b.level, N = near(b), A = T.seats1, B = T.seats2, line = [[A.r, A.y + 0.5], [T.walk[0], T.walk[2] + 0.9], [T.walk[1], T.walk[2] + 0.9], [T.walk[1], B.y + 0.5], [G.r, G.y + 0.9]]
  for (const s of SIDES) {
    const q = (l, c) => { const p = l.map(([r, y]) => [s * r, y, -0.02]); b.quad(...(s < 0 ? p : p.reverse()), c) }
    for (let i = 0; i < line.length - 1; i++) { const [a, y] = line[i], [e, z] = line[i + 1]; if (e - a < 0.01) continue; q([[a, 0], [e, 0], [e, z], [a, y]], b.jit(TRAV, L ? 0.03 : 0)); if (L) { const p = [[s * a, y, -0.12], [s * e, z, -0.12], [s * e, z, 0.34], [s * a, y, 0.34]]; b.quad(...(s > 0 ? p.reverse() : p), PALE); q([[a, y - 0.22], [e, z - 0.22], [e, z], [a, y]].map((v) => v), PALE) } }
    q([[G.r, 0], [T.R, 0], [T.R, G.y + 0.9], [G.r, G.y + 0.9]], TRAV); q([[G.wall, G.y + 0.9], [T.R, G.y + 0.9], [T.R, T.top], [G.wall, T.top]], TRAV); q([[G.col - 0.3, G.y + G.order], [G.wall, G.y + G.order], [G.wall, G.top], [G.col - 0.5, G.y + G.order + 0.62]], PALE)
    if (N) { const m = faceTo(s * 20, -0.02, pi); for (const u of [-9.5, -4.5, 0.5, 5.5]) K.framed(b, m, u - s * 0 - 1.3, u + 1.3, 0.9, 3.0 , OCHRE, RED, { t: 0.09, h: 0.02 }) }
    // the gate of the side way, between seats and hall
    const w = { n: 1, wide: () => T.aditus + 0.4, at: (i, u, y, d = 0) => [s * (T.R + 0.1 - d), y, s * (0.0 - (T.aditus + 0.4) * u) - (s < 0 ? T.aditus + 0.4 : 0)], off: (i, u, y, d = 0) => w.at(i, 0.5 + u / (T.aditus + 0.4), y, d) }
    b.both(() => H.arch(b, w, 0, { y0: 0, y1: 5.5, crown: 4.5, half: 1.5, thick: 1.0, wall: TRAV, ring: PALE, inner: PALE, backColor: 0x6d4430, n: N ? 8 : 5 })); const x = s * (T.R - 0.4); b.box(x, 5.5, -(T.aditus + 0.4) / 2, 1.3, 0.9, T.aditus + 0.4, PALE, 'fblrtd')
    if (L) H.stand(b, s * pi / 2, T.R + 0.1, 3.95, () => b.at(-s * 0, 0, 0, () => b.at(s * (T.aditus + 0.4) / 2, 0, 0, () => mask(b, s > 0 ? 0 : 1), 0, 1.4)))
  }
}
// ------------------------------------------------------------------------------------------------ the stage building, its halls, the two small temples
// Two slopes and two gables, for far off.
const farRoof = (b, X, z0, z1, y, h, field) => { const g = (z, s) => { const p = [[-X, y, z], [X, y, z], [0, y + h, z]]; b.tri(...(s > 0 ? p : p.reverse()), field) }; g(z1, 1); g(z0, -1); for (const s of SIDES) { const p = [[s * (X + 0.3), y, z1 + 0.3], [s * (X + 0.3), y, z0 - 0.3], [0, y + h + 0.1, z0 - 0.3], [0, y + h + 0.1, z1 + 0.3]]; b.quad(...(s > 0 ? p : p.reverse()), TILES[2]) } }
const roofOver = (b, x0, x1, z0, z1, y, rise, o = 0.5) => { // ridge along z; X across
  const X = (x1 - x0) / 2; if (!b.level) return b.at((x0 + x1) / 2, 0, 0, () => farRoof(b, X, z0, z1, y, rise, BLUE)); b.at((x0 + x1) / 2, 0, 0, () => TK.roof(b, { X, z0, z1, y, slope: rise / X, out: o, stone: PALE, trim: WARM, line: PALE, field: BLUE, cols: round((z1 - z0) / 1.9), rows: 4, teeth: 0, eaves: false }))
}
function house(b) { inT(b, () => { stageHouse(b); mir(b, (s) => { hall(b, s); shrine(b, s) }); terrace(b) }); for (const s of SIDES) { light(b, s * 2.4, 3.4, T.house.back - 0.5, 6, 0.9); light(b, s * 31, 3.5, T.hall.z1 - 1, 7, 0); light(b, s * T.shrine.x, 2.6, T.shrine.z - 2.4, 4.5, 0.6) } }
function stageHouse(b) {
  const L = b.level, N = near(b), Q = T.house, z = Q.back, m = faceTo(0, z, pi), Y = T.stage.y, y1 = Q.top - 0.9
  K.ashlar(b, m, -Q.half, Q.half, 0, y1, STUCCO, { holes: [[-Q.door, Q.door, 0, Y + Q.high]], course: 1.6, block: 3.4, vary: 0.025 }); if (L) { for (const s of SIDES) pane(b, m, s > 0 ? Q.door + 0.4 : -Q.half, s > 0 ? Q.half : -Q.door - 0.4, 0, 1.5, 0.04, RED) }
  K.run(b, m, -Q.half, Q.half, L ? [[0, 7.6], [0.2, 7.75], [0.2, 8.1], [0, 8.15]] : [[0, 7.6], [0.1, 8.1]], PALE, { step: 99, ends: 'lr' })
  const n = 9, gap = (2 * Q.half) / n; for (let i = 0; i <= n; i++) { const u = -Q.half + i * gap + (i ? 0 : 0.35) - (i === n ? 0.35 : 0); if (L) { on(b, m, u, 0, 0, () => K.pilaster(b, { w: 0.6, h: 7.6, out: 0.16, flutes: 0, shaft: PALE })); if (i !== 4 && i !== 5) on(b, m, u, 8.15, 0, () => b.box(0, 0, 0, 0.5, y1 - 8.15, 0.24, PALE, 'flr')) } if (i < n) { const c = u + gap / 2; pane(b, m, c - 0.7, c + 0.7, 9.6, 11.9, 0.05, L ? PALE : DARK); if (L) pane(b, m, c - 0.55, c + 0.55, 9.75, 11.75, 0.07, i % 2 ? DARK : 0x7d452a) } }
  // ends above the halls, cornice, roof to the river
  for (const s of SIDES) { const p = [[s * Q.half, 0, T.stage.back], [s * Q.half, 0, z], [s * Q.half, y1, z], [s * Q.half, Q.top, T.stage.back]]; b.quad(...(s > 0 ? p : p.reverse()), STUCCO); b.box(s * (Q.half - 0.4), 0, (T.stage.front + T.stage.back) / 2 - 0.2, 0.8, 9.6, T.stage.front - T.stage.back - 0.4, STUCCO, 'fblrt') }
  K.run(b, m, -Q.half - 0.1, Q.half + 0.1, [[0, y1 - 0.5], [0.4, y1 - 0.15], [0.42, y1 + 0.02]], [WARM, PALE], { step: 99, ends: 'lr' })
  const k = N ? 30 : L ? 14 : 1, X = Q.half + 0.2; for (let i = 0; i < k; i++) { const a = X - (2 * X * i) / k, c = X - (2 * X * (i + 1)) / k; b.quad([a, y1, z - 0.45], [c, y1, z - 0.45], [c, Q.top, T.stage.back - 0.1], [a, Q.top, T.stage.back - 0.1], L ? b.jit(TILES[i % 4], 0.04) : TILES[2]); if (N && i) b.limb([a, y1 + 0.05, z - 0.45], [a, Q.top + 0.05, T.stage.back - 0.1], 0.1, 0.1, TILES[1], 3, false) }
  // the porch to the river: six columns, a lean-to roof
  const R = T.porch, zc = R.z, yr = R.high, W = R.xs[2] + 0.45; for (const s of SIDES) for (const u of R.xs) b.at(s * u, 0, zc, () => (L ? (H.post(b, yr, 0.3, { stone: WHITE, n: N ? 8 : 5, slim: !N })) : b.box(0, 0, 0, 0.55, yr, 0.55, WHITE, 'blr')))
  b.box(0, yr, zc, 2 * W, 0.6, 0.62, PALE, L ? 'fblrtd' : 'blr'); const rk = N ? 12 : L ? 6 : 1; for (let i = 0; i < rk; i++) { const a = W + 0.15 - ((2 * W + 0.3) * i) / rk, c = W + 0.15 - ((2 * W + 0.3) * (i + 1)) / rk; b.quad([a, yr + 0.6, zc - 0.5], [c, yr + 0.6, zc - 0.5], [c, yr + 1.35, z], [a, yr + 1.35, z], L ? b.jit(TILES[i % 4], 0.04) : TILES[2]) }
  if (L) { b.quad([-W, yr + 0.55, zc], [W, yr + 0.55, zc], [W, yr + 0.55, z], [-W, yr + 0.55, z], WOOD); for (const s of SIDES) { const p = [[s * W, yr, z], [s * W, yr + 1.3, z], [s * W, yr + 0.6, zc], [s * W, yr, zc]]; b.both(() => b.quad(...p, STUCCO)) } }
  // the royal door, from the terrace on to the stage
  const h = Y + Q.high; if (!L) { pane(b, m, -Q.door, Q.door, 0, h, 0.02, DARK); return }
  for (const s of SIDES) { const p = [[s * Q.door, Y, z], [s * Q.door, Y, T.stage.back], [s * Q.door, h, T.stage.back], [s * Q.door, h, z]]; b.quad(...(s > 0 ? p : p.reverse()), 0xd9a878); on(b, m, s * (Q.door + 0.2), 0, 0, () => b.box(0, 0, 0, 0.42, h, 0.3, PALE, 'flr')) }
  b.box(0, h, z - 0.1, 3.9, 0.5, 0.5, PALE, 'fblrtd'); K.slab(b, -Q.door, Q.door, z, T.stage.back, Y, S.travertine); b.quad([-Q.door, h, z], [Q.door, h, z], [Q.door, h, T.stage.back], [-Q.door, h, T.stage.back], WOOD)
  steps(b, 0, z - 0.4, -1, Q.door + 0.5); b.box(0, 0, z - 0.2, 2 * Q.door + 1.0, Y, 0.4, S.travertine, 'blrt')
  if (N) K.letters(b, m, 'THEATRVM·MARCELLI', 0, 8.45, 0.75, 13, { color: RED, h: 0.03, out: 0.03 }); for (const s of SIDES) K.torch(b, s * 2.4, 3, z, pi, { power: 5, halo: 0 })
}
function steps(b, X, z, dir, half) { const { n, tread, y } = T.stage; if (b.level < 2) return b.box(X, 0, z + dir * n * tread * 0.25, 2 * half, y * 0.55, n * tread * 0.5, S.travertine, 'fblrt'); for (let i = 0; i < n - 0; i++) { const h = y - (i + 1) * 0.17; if (h > 0.01) b.box(X, 0, z + dir * (i + 0.5) * tread, 2 * half, h, tread, b.jit(S.travertine, 0.04), dir > 0 ? 'flrt' : 'blrt') } }
function hall(b, s) { // drawn for +X, mirrored: a hall with a high middle and lower sides, its apse to the river
  const L = b.level, N = near(b), Q = T.hall, cx = (Q.x0 + Q.x1) / 2, w = (Q.x1 - Q.x0) / 2, zm = (Q.z0 + Q.z1) / 2, l = (Q.z0 - Q.z1) / 2, E = 6.0, n = 4.4
  const walls = [[faceTo(Q.x1, zm, pi / 2), l], [faceTo(cx, Q.z1, pi), w], [faceTo(cx, Q.z0), w]]
  walls.forEach(([m, k], i) => { K.ashlar(b, m, -k, k, 0, E, STUCCO, { course: 1.5, block: 3, vary: 0.025 }); if (L) pane(b, m, -k, k, 0, 1.3, 0.04, RED); if (L) K.run(b, m, -k, k, [[0, E - 0.5], [0.3, E - 0.15], [0.3, E + 0.02]], [WARM, PALE], { step: 99, ends: 'lr' }); if (!L || i === 2) return; const c = i ? [-5.9, 5.9] : [-4.2, 0, 4.2]; for (const u of c) { pane(b, m, u - 0.95, u + 0.95, 2.3, 4.7, 0.05, PALE); pane(b, m, u - 0.78, u + 0.78, 2.47, 4.53, 0.07, 0x4c2a1c); if (N) for (const e of [-0.26, 0.26]) pane(b, m, u + e - 0.03, u + e + 0.03, 2.47, 4.53, 0.08, WOOD) } })
  // side roofs, then the high middle with its windows and gable
  for (const e of SIDES) { const a = cx + e * (w + 0.35), c = cx + e * n, k = N ? 7 : 1; for (let i = 0; i < k; i++) { const p = Q.z0 + 0.2 - ((2 * l + 0.4) * i) / k, q = Q.z0 + 0.2 - ((2 * l + 0.4) * (i + 1)) / k, v = [[a, E, p], [a, E, q], [c, E + 1.3, q], [c, E + 1.3, p]]; b.quad(...(e > 0 ? v : v.reverse()), L ? b.jit(TILES[i % 4], 0.05) : TILES[1]) }
    for (const z of [Q.z0, Q.z1]) { const v = [[cx + e * w, E, z], [c, E, z], [c, E + 1.3, z]]; b.tri(...((e > 0) === (z === Q.z0) ? v.reverse() : v).reverse(), STUCCO) }
    const m = faceTo(c, zm, (e * pi) / 2); pane(b, m, -l, l, E + 1.2, Q.eave + 0.6, 0, STUCCO); if (L) for (const u of [-4.4, -1.5, 1.5, 4.4]) { pane(b, m, u - 0.6, u + 0.6, E + 1.55, Q.eave + 0.25, 0.04, PALE); pane(b, m, u - 0.46, u + 0.46, E + 1.68, Q.eave + 0.12, 0.06, 0x4c2a1c) } }
  for (const [z, yaw] of [[Q.z0, 0], [Q.z1, pi]]) pane(b, faceTo(cx, z, yaw), -n, n, E, Q.eave + 0.6, 0, STUCCO)
  roofOver(b, cx - n, cx + n, Q.z1, Q.z0, Q.eave + 0.6, 1.9)
  b.at(cx, 0, Q.z1, () => b.lathe(L ? [[3, 0], [3, 4.7], [3.25, 4.85], [3.25, 5.1], [0, 6.5]] : [[3, 0], [3.1, 5.1], [0, 6.5]], N ? 9 : L ? 6 : 4, L ? [STUCCO, PALE, PALE, TILES[2]] : [STUCCO, TILES[2]], pi / 2, 1.5 * pi))
}
function shrine(b, s) { // one of the two small temples; it looks to the river
  const L = b.level, N = near(b), Q = T.shrine, w = Q.w / 2 - 0.15, l = Q.d / 2; b.at(Q.x, 0, Q.z, () => {
    const h = 3.3, y = 0.9; b.box(0, 0, 0, 2 * w + 0.3, y, 2 * l, PALE, 'fblrt'); if (L) { b.box(0, 0, 0, 2 * w + 0.6, 0.25, 2 * l + 0.2, WARM, 'fblrt'); for (let i = 0; i < 4; i++) b.box(0, 0, l + 0.14 + i * 0.26, 2.2, y - 0.2 * (i + 1) + 0.02, 0.28, S.travertine, 'flrt') }
    const zb = -l + 0.2, zf = 0.6, q = [[faceTo(w - 0.1, (zb + zf) / 2, pi / 2, y), (zf - zb) / 2], [faceTo(-w + 0.1, (zb + zf) / 2, -pi / 2, y), (zf - zb) / 2], [faceTo(0, zb, pi, y), w - 0.1], [faceTo(0, zf, 0, y), w - 0.1]]; q.forEach(([m, k], i) => { pane(b, m, -k, k, 0, h, 0, i === 3 ? RED : PALE) }); const f = q[3][0]; pane(b, f, -0.62, 0.62, 0, 2.3, 0.03, L ? PALE : DARK); if (L) pane(b, f, -0.5, 0.5, 0, 2.2, 0.05, 0x7d5a2c)
    for (const x of L ? [-w + 0.25, -0.85, 0.85, w - 0.25] : [-w + 0.25, w - 0.25]) b.at(x, y, l - 0.35, () => (L ? H.post(b, h, 0.19, { stone: WHITE, n: 6, slim: !N }) : b.lathe([[0.19, 0], [0.19, h]], 3, WHITE)))
    b.frame(L ? [[0, y + h, 0.8], [0, y + h + 0.4], [0.18, y + h + 0.48], [0.2, y + h + 0.62]] : [[0, y + h], [0.18, y + h + 0.6]], -w, w, -l, l - 0.1, [PALE, s > 0 ? BLUE : RED, WHITE], 9); b.quad([-w, y + h, -l], [w, y + h, -l], [w, y + h, l], [-w, y + h, l], WOOD)
    if (!L) farRoof(b, w, -l, l, y + h + 0.6, 1.1, s > 0 ? BLUE : RED); else TK.roof(b, { X: w, z0: -l, z1: l - 0.1, y: y + h + 0.62, slope: 0.42, out: 0.25, stone: PALE, trim: WARM, line: GILT, field: s > 0 ? BLUE : RED, cols: 5, rows: 2, teeth: 0, eaves: false, picture: (e) => { if (L && e === 'f') b.at(0, 0.42, 0, () => b.lathe([[0.26, 0], [0.2, 0.07], [0, 0.1]], 8, GILT), 0, 1, pi / 2) } })
  }, pi)
}
function terrace(b) {
  const L = b.level, N = near(b), p = rim(N ? 24 : L ? 14 : 6), h = T.terrace.wall, g = T.terrace.gate
  if (L) { const q = rim(12); for (let i = 0; i < 6; i++) b.quad([q[i][0], 0.02, T.house.back], [q[i + 1][0], 0.02, T.house.back], [q[i + 1][0], 0.02, q[i + 1][1]], [q[i][0], 0.02, q[i][1]], b.jit(0xdcc59a, 0.03)); for (let i = 6; i < 12; i++) b.quad([q[i][0], 0.02, T.house.back], [q[i + 1][0], 0.02, T.house.back], [q[i + 1][0], 0.02, q[i + 1][1]], [q[i][0], 0.02, q[i][1]], b.jit(0xdcc59a, 0.03)) }
  for (let i = 0; i < p.length - 1; i++) { let [a, c] = [p[i], p[i + 1]]; if (abs((a[0] + c[0]) / 2) < g) continue; const f = (q) => (abs(q[0]) < g ? [Math.sign(a[0] + c[0]) * g, T.terrace.z - T.terrace.deep * sqrt(1 - (g / T.terrace.half) ** 2)] : q); a = f(a); c = f(c)
    const l = hypot(c[0] - a[0], c[1] - a[1]), yaw = atan2(-(c[1] - a[1]), c[0] - a[0]); b.at((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, () => { b.box(0, 0, 0, l + 0.12, h, 0.42, b.jit(TRAV, L ? 0.04 : 0), L ? 'fbt' : 'ft'); if (L) b.box(0, h, 0, l + 0.16, 0.14, 0.56, PALE, 'fbt') }, yaw) }
  for (const s of SIDES) { b.box(s * (g + 0.1), 0, T.terrace.z - T.terrace.deep + 0.08, 0.8, 2.5, 0.8, PALE, 'fblrt'); if (L) b.at(s * (g + 0.1), 2.5, T.terrace.z - T.terrace.deep + 0.08, () => { b.box(0, 0, 0, 0.98, 0.16, 0.98, WHITE, 'fblrtd'); b.at(0, 0.16, 0, () => H.mask(b, s > 0 ? 'tragic' : 'comic', { skin: 0xf0e2c2, hair: 0xb98a4e }), pi, 1.05) }) }
}
// ------------------------------------------------------------------------------------------------ seats and stage
function seats(b) { inT(b, () => { bowl(b); stage(b) }); for (const s of SIDES) { light(b, s * 9, 4, T.stage.back + 0.8, 9, 0); light(b, s * 3, 3.2, T.stage.back + 0.6, 6, 0.8); light(b, s * 15, 3.2, T.stage.back + 0.6, 6, 0.8) } light(b, 0, 14.5, 32.6, 9, 0); for (const s of SIDES) light(b, s * 23, 14.5, 23, 9, 0) }
function bowl(b) {
  const L = b.level, N = near(b), A = T.seats1, B = T.seats2, W = T.walk, o = { step: L ? 0.105 : 0.12 }, gap = [{ straight: T.stair }], D = T.deep
  if (N) { for (const [r0, r1, c] of [[0.01, 2.6, WHITE], [2.6, 3.1, 0xa8503f], [3.1, 6.2, 0xe3cfa4], [6.2, 6.7, 0x7f9f92], [6.7, A.r - 1.2, 0xeeddb8]]) H.ring(b, [[r0, 0.03], [r1, 0.03]], c, -pi / 2, pi / 2, { step: 0.16, vary: 0.025 }) } else H.ring(b, [[0.01, 0.03], [A.r, 0.03]], 0xe9d6b2, -pi / 2, pi / 2, o)
  K.slab(b, -T.R, T.R, -T.aditus - 0.4, 0, 0.025, 0xdcc398)
  if (!L) { for (const [r, y, R, Y, c] of [[A.r - 1.2, 0, W[0], W[2], 0xeedfbd], [W[0], W[2], W[1], W[2], 0xe2c496], [W[1], W[2], W[1] + 0.01, B.y, RED], [W[1], B.y, G.r, G.y, 0xe4cfa2]]) H.ring(b, [[r, y], [R, Y]], c, -pi / 2, pi / 2, { step: pi / 10 / 3.2 }); return }
  // two broad low steps for the senators' own chairs, thirteen rows, the walk with its wall and doors, eight rows
  for (const [a, z] of H.left(A.r, gap)) { H.ring(b, [[A.r - 1.2, 0.02, 0.7], [A.r - 1.2, 0.2], [A.r - 0.12, 0.2], [A.r - 0.12, A.y + 0.16], [A.r, A.y + 0.16], [A.r, A.y]], [WHITE, PALE, 0x6f9a8c, WHITE, WHITE], a, z, o) }
  H.seating(b, { ...A, deep: D, rise: T.rise, gaps: () => gap, colors: [0xd2b27e, 0xf3e4c4], ...o })
  H.ring(b, [[W[0], W[2]], [W[1], W[2]]], 0xe2c496, -pi / 2, pi / 2, { ...o, vary: 0.03 }); H.ring(b, [[W[1], W[2], 0.7], [W[1], B.y - 0.1], [W[1] - 0.1, B.y - 0.08], [W[1] - 0.1, B.y + 0.04], [W[1], B.y + 0.04]], [RED, WHITE, WHITE, WHITE], -pi / 2, pi / 2, o)
  if (N) for (const a of [-1.0, -0.5, 0, 0.5, 1.0]) H.stand(b, a, W[1] - 0.02, W[2], () => { b.box(0, 0, 0, 1.3, 1.86, 0.06, PALE, 'f'); b.box(0, 0, 0, 1.0, 1.72, 0.1, DARK, 'f') }, pi)
  H.seating(b, { ...B, deep: D, rise: T.rise, colors: [0xc99f68, 0xe6cfa2], ...o })
  H.ring(b, [[G.r, G.y - 0.4, 0.7], [G.r, G.y]], WHITE, -pi / 2, pi / 2, o)
  if (N) { for (const a of T.aisles) H.steps(b, a, { ...A, deep: D, rise: T.rise }, 0.42, WHITE); for (const a of [-1.3, -0.78, -0.26, 0.26, 0.78, 1.3]) H.steps(b, a, { ...B, deep: D, rise: T.rise }, 0.42, WHITE) }
  // the middle stair, straight up from the floor
  const n = N ? 28 : 7, r0 = A.r - 1.2, r1 = W[0], hy = (r) => ((r - r0) / D) * T.rise, x = T.stair; for (let i = 0; i < n; i++) { const a = r0 + ((r1 - r0) * i) / n, c = r0 + ((r1 - r0) * (i + 1)) / n, y0 = hy(a), y = min(W[2], hy(c)); b.quad([x, y0, a], [-x, y0, a], [-x, y, a], [x, y, a], 0xc9ad7c); b.quad([x, y, a], [-x, y, a], [-x, y, c], [x, y, c], b.jit(WHITE, 0.03)) }
  for (const s of SIDES) { const p = [[s * x, 0, r0], [s * x, 0, r1], [s * x, W[2] + 0.35, r1], [s * x, 0.5, r0]]; b.both(() => b.quad(...p, 0xd2b27e)); b.quad(...((v) => (s > 0 ? v : v.reverse()))([[s * x, 0.5, r0], [s * x, W[2] + 0.35, r1], [s * (x + 0.24), W[2] + 0.35, r1], [s * (x + 0.24), 0.5, r0]]), WHITE) }
}
function stage(b) {
  const L = b.level, N = near(b), Q = T.stage, X = Q.half + 2.6, m = faceTo(0, Q.front), f = faceTo(0, Q.back), top = T.house.top, D = T.house.door, Y = Q.y
  b.quad([-X, Y, Q.front], [X, Y, Q.front], [X, Y, Q.back], [-X, Y, Q.back], 0xb98352); if (N) for (let i = 1; i < 8; i++) { const z = Q.back + (i * (Q.front - Q.back)) / 8; K.slab(b, -X, X, z - 0.02, z + 0.02, Y + 0.008, 0x8a5a36) }
  pane(b, m, -X, X, 0, Y, 0, L ? RED : 0xc98a5a); if (L) { K.run(b, m, -X, X, [[0, Y - 0.16], [0.12, Y - 0.12], [0.12, Y], [0, Y + 0.01]], WHITE, { step: 99 }); if (N) for (let i = 0; i < 15; i++) { const u = -20.3 + i * 2.9; if (abs(abs(u) - Q.stairs) > Q.wide + 0.7) K.framed(b, m, u - 0.9, u + 0.9, 0.2, 0.92, OCHRE, i % 2 ? BLUE : 0xe9d6b2, { t: 0.07, h: 0.02 }) } }
  for (const s of SIDES) steps(b, s * Q.stairs, Q.front, 1, Q.wide)
  // the front of the stage building: two orders of coloured marble, three doors, the four great columns from the house of Scaurus
  K.ashlar(b, f, -X, X, Y, top, 0xe6c08c, { holes: [[-D, D, Y, Y + T.house.high]], course: 1.5, block: 3.2, vary: 0.03 }); if (!L) { pane(b, f, -D, D, Y, Y + T.house.high, 0.03, DARK); for (const u of [-13, 13]) pane(b, f, u - 1, u + 1, Y, Y + 3.4, 0.03, DARK); for (const u of [-4.2, 4.2]) b.box(u, Y, Q.back + 0.8, 1, 9.5, 1, AFRICAN, 'flr'); pane(b, f, -X, X, 7.6, 8.4, 0.3, WHITE); return }
  for (const [u0, u1, c] of [[-X, -8.4, RED], [8.4, X, RED], [-8.0, -D - 0.5, BLUE], [D + 0.5, 8.0, BLUE]]) { pane(b, f, u0, u1, Y + 0.1, 7.4, 0.02, c); pane(b, f, u0, u1, 8.7, top - 1.3, 0.02, mix(c, OCHRE, 0.55)) }
  const beam = (y, u0, u1, d) => { b.box((u0 + u1) / 2, y, Q.back + d / 2, u1 - u0, 0.75, d, WHITE, 'flrtd'); pane(b, f, u0, u1, y + 0.22, y + 0.5, d + 0.012, 0x6f9a8c) }
  for (const s of SIDES) { beam(7.5, s > 0 ? 7.0 : -X, s > 0 ? X : -7.0, 1.05); beam(top - 1.1, s > 0 ? 5.9 : -X, s > 0 ? X : -5.9, 0.95)
    for (const u of [8.0, 10.7, 15.3, 18.4, 21.6]) { b.at(s * u, Y, Q.back + 0.7, () => H.post(b, 7.5 - Y, 0.25, { stone: [0xd9a24a, 0xd3dcc6][round(u) % 2], white: WHITE, n: N ? 7 : 5, slim: true })); b.at(s * u, 8.25, Q.back + 0.62, () => H.post(b, top - 1.1 - 8.25, 0.2, { stone: WHITE, n: N ? 6 : 4, slim: true })) }
    b.at(s * 13, Y, Q.back, () => { b.box(0, 0, 0, 2.7, 3.9, 0.16, WHITE, 'flrt'); b.box(0, 0, 0, 2.1, 3.5, 0.2, 0x7d452a, 'f'); if (N) for (const e of SIDES) for (const v of [0.25, 1.85]) b.box(e * 0.52, v, 0.02, 0.76, 1.35, 0.2, dim(0x7d452a, 0.7), 'f') })
    for (const u of [4.0, 6.3]) b.at(s * u, Y, Q.back + 1.0, () => (N ? K.column(b, { h: 10.6, r: 0.5, shaft: AFRICAN, white: WHITE, fluted: false }) : H.post(b, 10.6, 0.5, { stone: AFRICAN, white: WHITE, n: 7 })))
    if (N) for (const u of [9.35, 16.9]) b.at(s * u, 8.3, Q.back + 0.45, () => { b.box(0, 0, 0, 0.8, 0.35, 0.6, WHITE, 'flrt'); b.at(0, 0.35, 0, () => K.figure(b, u < 10 ? 'lady' : 'toga', { fine: 0, stone: WHITE, robe: PALE, cloak: s > 0 ? 0xc77a55 : 0x7f9f92, spear: false }), 0, 2.7) }) }
  b.box(0, Y + 10.6, Q.back + 0.75, 14.6, 1.0, 1.5, WHITE, 'flrtd'); pane(b, f, -7.3, 7.3, Y + 10.9, Y + 11.3, 1.515, GILT); const g = Y + 11.6; b.quad([-7.6, g, Q.back + 1.5], [7.6, g, Q.back + 1.5], [0, g + 1.9, Q.back + 1.5], [0, g + 1.9, Q.back + 1.5], BLUE); if (L) for (const s of SIDES) bar(b, f, s * 7.7, g + 0.05, 0, g + 1.95, 0.3, 1.65, WHITE)
  on(b, f, 0, 8.6, 0.15, () => { b.box(0, -1.5, 0.2, 1.4, 1.1, 0.9, WHITE, 'flrtd'); b.at(0, -0.4, 0.2, () => K.figure(b, 'toga', { stone: GILT, robe: GILT, cloak: dim(GILT, 0.8), spear: false, fine: N ? 1 : 0 }), 0, 3.1) }, 0) // a golden Marcellus: a guess, see sources/marcellus.md
  b.box(0, Y + T.house.high, Q.back + 0.12, 2 * D + 1.2, 0.5, 0.36, WHITE, 'flrtd'); for (const s of SIDES) b.box(s * (D + 0.24), Y, Q.back + 0.1, 0.46, T.house.high, 0.24, WHITE, 'flr')
  for (const s of SIDES) for (const u of [3, 15]) K.torch(b, s * u, 3.3, Q.back + 0.05, 0, { power: 4, halo: 0 })
}
// ------------------------------------------------------------------------------------------------ people and things
function show(b) { const L = b.level; if (!L) return b.quad([0, 0, 0], [0.01, 0, 0], [0.01, 0.01, 0], [0, 0.01, 0], WHITE)
  inT(b, () => {
    const Y = T.stage.y, [p, q, u] = PLAYERS
    b.at(p[0], Y, p[1], () => H.player(b, { robe: 0x7c2f5a, cloak: OCHRE, kind: 'tragic', pose: 0 }), 0.3); b.at(q[0], Y, q[1], () => H.player(b, { robe: 0x2f6a72, cloak: RED, kind: 'comic', pose: 2, hair: 0x9c4a2c }), -0.5); b.at(u[0], Y, u[1], () => H.performer(b, 'piper', { robe: 0xe0a545, cloak: 0x4d6fa3 }), -0.3)
    // the emperor's folding chair that gave way at the opening
    b.at(CHAIR[0], 0.03, CHAIR[1], () => { b.at(0, 0.25, 0, () => H.foldingChair(b), 0.5, 1.15, 1.25); b.box(0.75, 0, 0.35, 0.5, 0.05, 0.08, 0xe6d2a4, 'fblrt') }); b.at(CHAIR[0] + 1.6, 0.03, CHAIR[1] - 0.5, () => K.person(b, { tunic: 0xd9892f, hair: 0x2a1610, board: true }), -1.9)
    tiger(b)
    b.at(TIGER[0] + 2.6, 0, TIGER[1] - 0.6, () => K.person(b, { tunic: 0x7a5a36, cloak: 0x4d6b34, skin: 0x8d4832, staff: true }), -1.3)
    // two men sweep the rows; a boy with a basket on the low steps
    for (const [a, k, c] of [[0.42, 5, 0x5f7a4a], [-0.55, 9, 0xb8432f]]) H.stand(b, a, T.seats1.r + (k + 0.5) * T.deep, T.seats1.y + k * T.rise, () => K.person(b, { tunic: c, staff: true, hair: 0x3c231b }), pi)
  })
}
function tiger(b) { // tame, in a cage on low wheels: the first one Rome had seen
  const N = near(b), O = 0xd9822f, D = 0x3a2119, W = [1.1, 1.0, 0.8]
  b.at(TIGER[0], 0, TIGER[1], () => {
    b.box(0, 0.32, 0, 2.7, 0.2, 1.7, WOOD, 'fblrtd'); b.box(0, 2.2, 0, 2.7, 0.16, 1.7, WOOD, 'fblrtd'); for (const x of [-0.95, 0.95]) for (const e of SIDES) b.at(x, 0.32, e * 0.9, () => b.lathe([[0.32, -0.05], [0.32, 0.05], [0, 0.07]], N ? 9 : 6, 0x6d3c24), 0, 1, (e * pi) / 2)
    const n = N ? 8 : 4; for (let i = 0; i <= n; i++) for (const e of SIDES) b.box(-1.28 + (2.56 * i) / n, 0.52, e * 0.78, 0.05, 1.68, 0.05, 0x5a5652, e > 0 ? 'flr' : 'blr'); for (const x of [-1.28, 1.28]) for (const z of N ? [-0.4, 0, 0.4] : [0]) b.box(x, 0.52, z, 0.05, 1.68, 0.05, 0x5a5652, 'fblr')
    b.at(-0.1, 0.52, 0, () => { b.at(0, 0.62, 0, () => b.lathe([[0, -0.68], [0.23, -0.55], [0.27, 0], [0.25, 0.42], [0, 0.62]], N ? 8 : 5, O), pi / 2, 1, pi / 2); if (N) for (let i = 0; i < 6; i++) b.at(-0.48 + i * 0.18, 0.62, 0, () => b.lathe([[0.262, -0.02], [0.282, 0], [0.262, 0.025]], 8, D), pi / 2, 1, pi / 2)
      for (const x of [-0.42, 0.42]) for (const e of SIDES) b.limb([x, 0.5, e * 0.13], [x + 0.04, 0.02, e * 0.14], 0.09, 0.065, O, 4); b.blob(0.72, 0.82, 0, 0.21, 0.2, 0.2, O, N ? 8 : 5); b.blob(0.88, 0.74, 0, 0.1, 0.09, 0.12, W, 5); for (const e of SIDES) { b.blob(0.68, 1.0, e * 0.13, 0.05, 0.06, 0.05, D, 4); if (N) b.box(0.89, 0.86, e * 0.09, 0.05, 0.05, 0.04, D) } b.limb([-0.6, 0.7, 0], [-1.0, 0.4, 0.15], 0.05, 0.045, O, 4, false); b.limb([-1.0, 0.4, 0.15], [-1.1, 0.7, 0.25], 0.045, 0.05, D, 4) })
  }, 0.4)
}
export default {
  id: 'marcellus', kind: 'grand', name: 'Theatre of Marcellus', sub: 'By the Tiber, as Augustus opened it in 13 BC',
  notes: [
    { kind: 'known', text: 'In 49 BC nothing of this stood. A few years later Caesar tore down houses and temples here and laid the foundations. Augustus finished it, and named it after his dead nephew Marcellus.' },
    { kind: 'known', text: 'The curved front had 41 arches in each of two rows, with Doric half columns below and Ionic ones above. Part of it still stands in Rome.' },
    { kind: 'known', text: 'Big theatre masks of white marble looked down from the tops of the arches. Many have been found. Ours are larger than the real ones, and their three faces are our guess.' },
    { kind: 'likely', text: 'On top came a closed storey with flat Corinthian pillars, about 32 metres up in all. It is lost, and some have thought it had open arches. Ours reaches 20 metres.' },
    { kind: 'known', text: 'At the opening the joints of Augustus’ folding chair gave way, and he fell on his back. Suetonius tells it.' },
    { kind: 'known', text: 'Pliny says that the first tame tiger ever seen in Rome was shown in a cage at the opening of this theatre.' },
    { kind: 'known', text: 'Four marble columns from the house of Scaurus on the Palatine were moved to this theatre. Where they stood there is not known. We put them at the middle door of the stage.' },
    { kind: 'likely', text: 'Two halls beside the stage, and a curved wall behind it with two small buildings. They are on the ancient marble plan. That they were temples is one opinion.' },
    { kind: 'guessed', text: 'The colours, the painted stage front, the gates, the gallery on top, the golden statue over the stage door. The real theatre was almost twice as wide, with more blocks of seats.' },
  ],
  pieces: { outer: { w: 81.25, d: 62.5, h: 20.4, cell: 0.4, reach: 9, draw: outer }, house: { cell: 0.35, reach: 8, draw: house }, seats: { cell: 0.33, reach: 9, draw: seats }, show: { cell: 0.12, draw: show } },
}
