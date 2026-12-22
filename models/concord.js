// The Temple of Concord at the foot of the Capitol, in the broad marble form Tiberius gave it in AD 10. `podium` (with the steps between two blocks, and Opimius' old inscription), `temple` (porch, crosswise room, beams, windows),
// `roof` (two roofs at right angles), `crowning` (three goddesses arm in arm, four Victories), `guards` (Hercules and Mercury beside the steps), `people` (senators, a clerk, a boy scrubbing), `cella` (Concord, four black elephants, Greek statues).
// All measures come from D in gallery/plan/concord.js. The front looks to +z; the back stands against the Tabularium.
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { D, senators, clerk } from '../gallery/plan/concord.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min } = Math
const { STONE: S, range, faceTo, under, pane, skin, on } = K
const W = D.wide, P = D.porch, R = D.room, ST = D.stair, LO = D.low, HI = D.main, WN = D.windows, DR = R.door, SIDES = [1, -1]
const MARBLE = [1.17, 1.1, 0.9], IVORY = S.ivory, ROSE = [1.12, 0.98, 0.9], GREEN = 0x3f7f70, SAGE = 0xb4c4a2, DEEP = 0x567a68, PLUM = 0x7d4660, GILT = S.gilt, BRONZE = 0x8a5a2c, DARK = 0x33261f, WOOD = 0x7d452a, WHITE = [1.14, 1.1, 0.94], SANTA = 0xc98a7c, JET = 0x3a3640, FLESH = [1.14, 1.0, 0.78]
const near = (b) => b.level === 2, mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
// ------------------------------------------------------------------------------------------------------------ podium and steps
function podium(b) {
  const o = { h: D.high, stone: MARBLE, trim: IVORY, foot: 1, footStone: DEEP, course: 0.6, block: 2.0, base: { high: 0.44, out: 0.28 }, cap: { high: 0.36, out: 0.22 }, top: null }, F = ST.front, h = D.high
  T.podium(b, { x0: -W.x, x1: W.x, z0: W.back, z1: W.front, ...o, sides: 'blr' })
  T.podium(b, { x0: -P.x, x1: P.x, z0: W.front, z1: F, ...o, sides: 'lr', joins: { r: 'r', l: 'l' } })
  for (const s of SIDES) {
    const [a, c] = s > 0 ? [P.x, W.x] : [-W.x, -P.x]; T.podium(b, { x0: a, x1: c, z0: W.back, z1: W.front, ...o, sides: 'f', joins: { f: s > 0 ? 'l' : 'r' } }) // the wings beside the porch
    const [d, e] = s > 0 ? [ST.half, P.x] : [-P.x, -ST.half]; T.podium(b, { x0: d, x1: e, z0: P.front, z1: F, ...o, sides: 'f', joins: { f: s > 0 ? 'l' : 'r' } }) // the blocks beside the steps
    const m = s > 0 ? faceTo(d, 0, -pi / 2) : faceTo(e, 0, pi / 2), z = (u) => s * u; K.ashlar(b, m, min(z(P.front), z(F)), max(z(P.front), z(F)), 0, h, MARBLE, { course: 0.75, block: 2 })
    K.slab(b, s > 0 ? d : d - 0.2, s > 0 ? e + 0.2 : e, P.front, F + 0.2, h, IVORY); K.slab(b, s > 0 ? a : a - 0.2, s > 0 ? c + 0.2 : c, R.front - 0.1, W.front + 0.2, h, IVORY)
    K.slab(b, s > 0 ? R.x : -W.x - 0.2, s > 0 ? W.x + 0.2 : -R.x, W.back - 0.2, R.front - 0.1, h, IVORY)
  }
  K.slab(b, -W.x, W.x, W.back - 0.2, R.back, h, IVORY)
  T.steps(b, { x0: -ST.half, x1: ST.half, z: P.front, n: D.steps, stone: MARBLE })
  K.paving(b, { x0: -P.x - 0.2, x1: P.x + 0.2, z0: R.front, z1: P.front, y: h, nx: b.level ? 12 : 1, nz: b.level ? 3 : 1, joint: near(b) ? 0.012 : 0, color: (i, j) => b.jit(!b.level ? mix(IVORY, SANTA, 0.25) : (i + j) % 2 ? mix(IVORY, SANTA, 0.5) : IVORY, b.level ? 0.04 : 0), bed: dim(S.travertine, 0.6) })
  // the old stone with Opimius' name, built into the left block, and what somebody wrote under it in the night, half scrubbed away
  const m = faceTo(-7.9, F); if (b.level) K.framed(b, m, -1.02, 1.02, 0.68, 1.98, 0x8a7a66, 0xcfb58c, { t: 0.09, h: 0.03 }); else pane(b, m, -1.02, 1.02, 0.68, 1.98, 0.05, 0xcfb58c)
  if (near(b)) {
    pane(b, m, -0.88, -0.1, 0.82, 1.42, 0.062, 0xe6d3ae) // the wet patch
    for (const [r, n, u0] of [[1.18, 9, -0.8], [0.9, 8, -0.72]]) for (let i = 0; i < n; i++) { const u = u0 + i * 0.185, faint = u < -0.15 ? mix(0x4a4038, 0xe6d3ae, 0.72) : 0x4a4038, k = [1, 3, 0, 2, 3, 1, 2, 0, 3, 1, 1, 0, 2, 3, 2, 1, 0][i + (r > 1 ? 0 : 9)] ; bar(b, m, u, r, u + (k % 2 ? 0.1 : 0.02), r + 0.17, 0.024, 0.08, faint, 0.066); if (k) bar(b, m, u + 0.09, r + (k === 2 ? 0.17 : 0), u + (k === 1 ? 0.14 : 0.04), r + (k === 2 ? 0 : 0.16), 0.024, 0.08, faint, 0.066); if (k === 3) bar(b, m, u, r + 0.09, u + 0.1, r + 0.09, 0.024, 0.08, faint, 0.066) }
  }
  // on the other block a bronze plate of the senate's thanks
  const q = faceTo(7.9, F); if (b.level) K.framed(b, q, -0.72, 0.72, 0.72, 1.94, 0x6b4220, 0xc98a48, { t: 0.08, h: 0.03 }); else pane(b, q, -0.72, 0.72, 0.72, 1.94, 0.05, 0xc98a48)
  if (near(b)) for (let i = 0; i < 7; i++) pane(b, q, -0.54, 0.52 - (i % 3) * 0.13, 0.88 + i * 0.135, 0.94 + i * 0.135, 0.068, 0x4a2c18)
}
// ------------------------------------------------------------------------------------------------------------ porch, room, beams
const lattice = (b, m, u, half, low, high) => { // a tall window with a bronze grid, light behind it
  const g = near(b) ? 0.09 : 0.12
  b.lit(b.level ? 0.55 : 0.5, () => pane(b, m, u - half, u + half, low, high, 0.03, 0x6e4a2e))
  if (!b.level) { for (const [a, c, d, e] of [[u - half - 0.3, u - half, low - 0.3, high + 0.4], [u + half, u + half + 0.3, low - 0.3, high + 0.4], [u - half, u + half, high, high + 0.4], [u - half, u + half, low - 0.3, low]]) pane(b, m, a, c, d, e, 0.05, IVORY); return }
  for (const e of SIDES) bar(b, m, u + e * (half + 0.14), low - 0.1, u + e * (half + 0.14), high, 0.28, 0.13, IVORY)
  bar(b, m, u - half - 0.4, low - 0.17, u + half + 0.4, low - 0.17, 0.2, 0.22, IVORY); bar(b, m, u - half - 0.28, high + 0.13, u + half + 0.28, high + 0.13, 0.26, 0.15, IVORY); bar(b, m, u - half - 0.45, high + 0.34, u + half + 0.45, high + 0.34, 0.16, 0.3, MARBLE)
  for (let i = 1; i < 3; i++) bar(b, m, u - half + (i * 2 * half) / 3, low, u - half + (i * 2 * half) / 3, high, g, 0.08, BRONZE, 0.035); for (let j = 1; j < 5; j++) bar(b, m, u - half, low + (j * (high - low)) / 5, u + half, low + (j * (high - low)) / 5, g, 0.09, BRONZE, 0.035)
}
function temple(b) {
  const c = D.cols
  for (const [x, z] of [...c.xs.map((x) => [x, c.z]), ...SIDES.map((s) => [s * 8.35, c.z - c.gap])]) b.at(x, D.high, z, () => (near(b) ? K.column(b, { ...K.orderOf(c.h, c.r), shaft: ROSE, white: WHITE, rich: z === c.z && abs(x) < 6 }) : T.rowColumn(b, c.h, c.r, ROSE, WHITE)))
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: D.high, h: R.h, door: DR, thick: R.thick, stone: MARBLE, trim: IVORY, course: 1.05, block: 2.8, pillar: 1.0, pillars: { b: 5, l: 1, r: 1 }, panels: { sides: 'blr', foot: 0.95, mid: 2.7, low: DEEP, high: SAGE }, frame: { sill: SANTA, t: 0.46, lintel: 0.7 }, vary: 0.03 })
  const m = faceTo(0, R.front, 0, D.high)
  for (const s of SIDES) { // the wings: a window each, green marble below and round it
    const [a, e] = s > 0 ? [9.75, 12.0] : [-12.0, -9.75]
    pane(b, m, a, e, 0.95, WN.low - 0.45, 0.028, DEEP); if (near(b)) { const u = (a + e) / 2, v = (0.95 + WN.low - 0.45) / 2, q = [0.85, 1.05]; b.quad(m(u + q[0], v, 0.045), m(u, v + q[1], 0.045), m(u - q[0], v, 0.045), m(u, v - q[1], 0.045), SAGE) }
    lattice(b, m, s * WN.x, WN.half, WN.low, WN.high)
    pane(b, m, a, e, WN.high + 0.65, R.h - 0.95, 0.028, SAGE)
    if (b.level) { bar(b, m, s * 9.25, 0.7, s * 9.25, R.h - 0.75, 0.8, 0.1, MARBLE); b.quad(m(s * 9.25 - 0.4, R.h - 0.75, 0.1), m(s * 9.25 + 0.4, R.h - 0.75, 0.1), m(s * 9.25 + 0.5, R.h, 0.3), m(s * 9.25 - 0.5, R.h, 0.3), IVORY, 0.8, 0.8, 1, 1) }
    const [d, g] = s > 0 ? [3.2, 7.6] : [-7.6, -3.2]; pane(b, m, d, g, 0.95, 2.7, 0.028, DEEP); pane(b, m, d, g, 2.85, 6.4, 0.028, SAGE) // behind the porch
    if (near(b)) for (const v of [2.7, 6.4]) bar(b, m, d, v + 0.07, g, v + 0.07, 0.14, 0.07, IVORY)
    if (near(b)) K.torch(b, s * 2.95, D.high + 2.75, R.front, 0, { power: 5, halo: 0.8 }); else lamp(b, s * 2.95, D.high + 3.05, R.front + 0.5, 5, 0.8)
  }
  T.entablature(b, { x0: -LO.x, x1: LO.x, z0: LO.back, z1: LO.front, y: D.top, high: LO.high, stone: MARBLE, pale: IVORY, trim: S.shade, frieze: SAGE, teeth: 0.62, faces: 'flr', porch: { z: R.front + 0.05, thick: 0.86, nu: 8, nv: 2, back: GREEN } })
  if (b.level < 2) pane(b, under(0, b.level ? D.top + LO.high * 0.42 : D.top + 0.02, 0), 0.86 - LO.x, LO.x - 0.86, R.front + 0.05, LO.front - 0.86, 0.02, dim(mix(GREEN, IVORY, 0.25), 1.2)) // from afar the coffers' green and white run together
  T.entablature(b, { x0: -HI.x, x1: HI.x, z0: HI.back, z1: HI.front, y: D.top2, high: HI.high, stone: MARBLE, pale: IVORY, trim: S.shade, frieze: SAGE, teeth: 0.62 })
  for (const s of SIDES) { const u = under(0, D.top2, 0); pane(b, u, s > 0 ? R.x - 0.1 : -HI.x, s > 0 ? HI.x : 0.1 - R.x, HI.back, HI.front, 0, IVORY); pane(b, u, -HI.x, HI.x, s > 0 ? R.front - 0.1 : HI.back, s > 0 ? HI.front : R.back + 0.1, 0, IVORY) } // the beams stand a hand's width out from the walls
  K.letters(b, faceTo(0, LO.front), 'CONCORDIAE·AVGVSTAE', 0, D.top + LO.high * 0.39, 0.38, 9.4, { color: PLUM, h: 0.04, out: 0.03 })
}
function picture(b, side) { // two right hands clasped, and Mercury's staff of peace between them
  if (side !== 'f') return
  b.at(0, 1.02, 0.02, () => {
    const n = near(b) ? 7 : 4, tone = [0xe2a582, 0xf0d2b0], hand = (s) => { // an arm comes up from each corner of the gable; the hands meet in the middle
      const c = tone[s > 0 ? 0 : 1], z = s > 0 ? 0.2 : 0.3; b.limb([s * 2.95, -0.56, 0.1], [s * 1.35, -0.12, 0.2], 0.36, 0.29, s > 0 ? PLUM : 0xe0a63c, n); b.limb([s * 1.4, -0.14, 0.2], [s * 0.5, 0.12, z], 0.19, 0.16, c, n)
      b.at(s * 0.2, 0.18, z, () => b.box(0, -0.24, 0, 0.72, 0.48, 0.26, c, 'fblrtd'), 0, 1, 0, s * -0.3)
      if (near(b)) for (let i = 0; i < 4; i++) b.limb([-s * 0.12, 0.38 - i * 0.12, z + 0.1], [-s * 0.42, 0.24 - i * 0.12, z + (s > 0 ? -0.12 : 0.1)], 0.07, 0.055, i % 2 ? dim(c, 0.88) : c, 4); if (near(b)) b.limb([s * 0.3, 0.36, z + 0.08], [-s * 0.02, 0.56, z + 0.12], 0.08, 0.06, c, 4)
    }; hand(1); hand(-1)
    if (b.level) { b.limb([0, -0.86, 0.06], [0, 1.5, 0.06], 0.045, 0.045, GILT, 4); for (const s of SIDES) { let p = [0, 0.66, 0.1]; for (let i = 1; i <= 5; i++) { const q = [s * 0.27 * sin((i * pi) / 2.6), 0.66 + i * 0.15, 0.1]; b.limb(p, q, 0.035, 0.035, GILT, 3, false); p = q } } } else b.box(0, 0.6, 0.06, 0.26, 0.85, 0.08, GILT, 'flr')
    for (const s of SIDES) b.at(s * 4.3, -0.72, 0.1, () => (b.level ? horn(b, 1.2) : b.lathe([[0.1, 0], [0.38, 0.8], [0, 0.95]], 3, GILT)), 0, 1, 0, s * 0.55)
  })
}
// A horn of plenty standing on its tip, h tall.
function horn(b, h) { b.lathe([[0, 0], [h * 0.09, h * 0.2], [h * 0.17, h * 0.55], [h * 0.27, h * 0.8], [h * 0.23, h * 0.8]], near(b) ? 7 : 4, GILT); const f = [C.red, 0x7f8c3a, 0xe0a63c, PLUM]; for (let i = 0; i < (near(b) ? 6 : 3); i++) { const a = (i * tau) / (near(b) ? 6 : 3); b.blob(sin(a) * h * 0.13, h * 0.85, cos(a) * h * 0.13, h * 0.1, h * 0.1, h * 0.1, f[i % 4], 4) } }
function roof(b) {
  const lo = { X: LO.x, z0: -3.6, z1: LO.front, y: D.eave, slope: LO.slope, out: LO.out }, len = HI.x, zc = (HI.front + HI.back) / 2, hi = { X: (HI.front - HI.back) / 2, z0: -len, z1: len, y: D.eave2, slope: HI.slope, out: HI.out }, look = { stone: MARBLE, trim: IVORY, line: GILT, field: GREEN, eaves: false }
  T.roof(b, { ...lo, ...look, cols: 7, rows: 6, teeth: 0.62, picture: (s) => picture(b, s) })
  b.at(0, 0, zc, () => { T.roof(b, { ...hi, ...look, cols: 19, rows: 3, teeth: 0, picture: (s) => { const m = (u, v, h) => [u, v, h]; if (b.level) { b.at(0, 0.72, 0.03, () => b.lathe([[0.52, 0, 0.8], [0.44, 0.1], [0.36, 0.02], [0, 0.05]], near(b) ? 14 : 7, [GILT, GILT, IVORY]), 0, 1, pi / 2) } else pane(b, m, -0.4, 0.4, 0.35, 1.1, 0.03, GILT) } }); T.eaveLeaves(b, hi, { color: IVORY, gap: 1.35 }) }, pi / 2)
}
// ------------------------------------------------------------------------------------------------------------ on the roof
// Three goddesses arm in arm, 1 tall, as on Tiberius' coin: the middle one, a little taller, holds the horn of plenty.
function trio(b) {
  const L = b.level, n = near(b) ? 10 : 6, robes = [0x5f9c8c, WHITE, 0xc77a86], X = [-0.3, 0, 0.3]
  if (!L) { X.forEach((x, i) => { b.at(x, i === 1 ? 0.03 : 0, 0, () => { b.lathe([[0.17, 0], [0.11, 0.5], [0.15, 0.76], [0.03, 0.86]], 4, robes[i]); b.box(0, 0.84, 0, 0.13, 0.17, 0.13, FLESH, 'fblrt') }) }); b.limb([0, 0.42, 0.2], [0.03, 0.72, 0.2], 0.03, 0.1, GILT, 3); return }
  X.forEach((x, i) => b.at(x, 0, i === 1 ? 0.05 : 0, () => {
    b.at(0, 0, 0, () => { for (let k = 0; k < n; k++) b.lathe([[0.17, 0, 0.6], [0.12, 0.34], [0.115, 0.54], [0.15, 0.7], [0.125, 0.79], [0.045, 0.845]], 1, k % 2 ? robes[i] : dim(robes[i], 0.8), (k * tau) / n, ((k + 1) * tau) / n) }, 0, [1, 1, 0.76])
    b.limb([-0.12, 0.42, 0.09], [0.12, 0.8, 0.06], 0.045, 0.045, i === 1 ? GILT : WHITE, 4, false); b.limb([0, 0.82, 0], [0, 0.89, 0], 0.036, 0.034, FLESH, 4, false); b.blob(0, 0.94, 0.008, 0.054, 0.068, 0.06, FLESH, near(b) ? 7 : 5)
    b.at(0, 0.965, -0.012, () => b.lathe([[0.062, -0.05, 0.7], [0.066, 0], [0, 0.055]], 6, 0x7a4a2c)); b.at(0, 0.985, -0.004, () => b.lathe([[0.068, 0], [0.062, 0.03]], 7, GILT)); if (near(b)) b.blob(0, 0.95, -0.075, 0.035, 0.035, 0.03, 0x7a4a2c, 5)
  }, 0, [1, i === 1 ? 1.05 : 1, 1], 0, (1 - i) * -0.05))
  const arm = (p, q, r) => { b.limb(p, q, 0.04, 0.034, FLESH, 4, false); b.limb(q, r, 0.034, 0.026, FLESH, 4) }
  for (const s of SIDES) { arm([s * 0.18, 0.76, 0.06], [s * 0.1, 0.69, 0.15], [-s * 0.02, 0.75, 0.17]); arm([s * 0.42, 0.76, 0.02], [s * 0.5, 0.6, 0.06], [s * 0.44, 0.52, 0.16]) } // the outer two reach across to the middle one's shoulder
  b.at(0.02, 0.42, 0.19, () => horn(b, 0.36), 0, 1, 0.1)
}
const victory = (b, robe = WHITE) => { K.figure(b, 'lady', { stone: FLESH, robe, cloak: robe, fine: 1 }); T.wings(b, GILT); if (b.level) b.at(-0.25, 0.78, 0.2, () => b.lathe([[0.1, 0, 0.8], [0.13, 0.03], [0.1, 0.06]], near(b) ? 9 : 6, 0x6f8a3c), 0, 1, pi / 2) }
function crowning(b) {
  const block = (w, h, d) => { b.box(0, 0, 0, w, h, d, MARBLE, 'fblrt'); if (b.level) b.box(0, h, 0, w + 0.14, 0.12, d + 0.14, IVORY, 'fblrtd') }
  b.at(0, D.ridge - 0.45, LO.front - 0.35, () => { block(2.9, 0.95, 1.3); b.at(0, b.level ? 1.07 : 0.95, 0, () => trio(b), 0, 3.0) })
  for (const s of SIDES) {
    b.at(s * (LO.x - 0.45), D.eave - 0.02, LO.front - 0.5, () => { block(1.35, 1.0, 1.35); b.at(0, b.level ? 1.12 : 1, 0, () => victory(b), s * 0.35, 2.2) })
    b.at(s * (HI.x - 0.5), D.eave2 - 0.02, HI.front - 0.55, () => { block(1.35, 0.95, 1.35); b.at(0, b.level ? 1.07 : 0.95, 0, () => victory(b, 0xc77a86), s * 0.35, 2.2) })
    b.at(s * (HI.x + 0.1), D.ridge2 - 0.12, (HI.front + HI.back) / 2, () => T.acroterion(b, 1.2, 1.05, { stone: MARBLE }), (s * pi) / 2)
  }
}
// ------------------------------------------------------------------------------------------------------------ Hercules and Mercury, bronze, on the blocks beside the steps
function guards(b) {
  D.guards.forEach(([x, z], i) => b.at(x, D.high, z, () => {
    K.pedestal(b, 1.5, 1.05, 1.5, { stone: SAGE, trim: IVORY, panel: DEEP })
    b.at(0, 1.05, 0, () => {
      const skin2 = 0x9a5f34, lion = 0xc58a3c
      K.figure(b, 'general', { stone: skin2, robe: BRONZE, cloak: i ? 0x7a4a26 : lion, metal: i ? 0xb8813a : lion, leather: BRONZE, spear: false, fine: 1 })
      if (!b.level) { if (i) b.limb([-0.24, 0.42, 0.16], [-0.24, 0.98, 0.16], 0.03, 0.03, GILT, 3); else b.limb([-0.26, 0.02, 0.2], [-0.25, 0.5, 0.16], 0.075, 0.035, WOOD, 3); return }
      if (i) { // Mercury: a round hat with wings, the staff with two snakes
        b.at(0, 0.985, 0, () => b.lathe([[0.1, 0], [0.07, 0.02], [0.05, 0.06], [0, 0.075]], 8, GILT)); for (const s of SIDES) b.both(() => b.tri([s * 0.06, 0.99, 0], [s * 0.17, 1.1, -0.03], [s * 0.08, 1.04, -0.04], GILT))
        b.limb([-0.24, 0.36, 0.16], [-0.24, 0.92, 0.16], 0.012, 0.012, GILT, 4); for (const s of SIDES) { let p = [-0.24, 0.62, 0.16]; for (let k = 1; k <= 4; k++) { const q = [-0.24 + s * 0.05 * sin((k * pi) / 2.2), 0.62 + k * 0.07, 0.16]; b.limb(p, q, 0.012, 0.012, GILT, 3, false); p = q } }
      } else { // Hercules: the lion's skin over his head, the club on the ground
        b.at(0, 0.965, -0.01, () => b.lathe([[0.085, -0.09, 0.7], [0.08, 0], [0, 0.075]], 7, lion)); for (const s of SIDES) b.at(s * 0.055, 1.02, 0, () => b.lathe([[0.025, 0], [0, 0.04]], 4, lion)); b.limb([-0.25, 0.5, 0.17], [-0.28, 0.04, 0.24], 0.026, 0.062, WOOD, 6); b.box(0, 0.965, 0.06, 0.09, 0.03, 0.05, dim(lion, 0.8), 'flrtd')
      }
    }, i ? -0.25 : 0.25, 2.5)
  }))
}
// ------------------------------------------------------------------------------------------------------------ people
function people(b) {
  const [s1, s2] = senators
  b.at(s1[0], D.high, s1[1], () => T.person(b, { toga: WHITE, tunic: PLUM, pose: 'speak', hair: 0x9a9086 }), 1.7); b.at(s2[0], D.high, s2[1], () => T.person(b, { toga: [1.05, 0.98, 0.78], tunic: C.red, flesh: 0xa8663f }), -1.2)
  b.at(clerk[0], D.high, clerk[1], () => { // he writes down who came to help: they'll run out of tablets
    b.at(-0.55, 0, 0, () => { b.box(0, 0, 0, 0.5, 0.46, 0.5, WOOD, 'fblrt'); T.person(b, { tunic: 0x4f7a78, sit: true, pose: 'hold', hair: 0x2a1610 }) }, pi / 2)
    b.at(0.35, 0, 0, () => { b.box(0, 0.78, 0, 0.62, 0.08, 1.35, WOOD, 'fblrtd'); if (b.level) for (const e of SIDES) b.box(0, 0, e * 0.55, 0.5, 0.78, 0.1, dim(WOOD, 0.8), 'fblr'); if (near(b)) { for (let k = 0; k < 6; k++) b.box(-0.02, 0.86 + k * 0.045, 0.42, 0.34, 0.04, 0.26, k % 2 ? 0xd9a05c : 0xb8763c, 'fblrt'); b.box(-0.05, 0.86, -0.12, 0.34, 0.04, 0.44, 0xd9a05c, 'fblrt'); K.slab(b, -0.18, 0.08, -0.3, 0.06, 0.905, 0x3a2a24) } })
  })
  b.at(-9.95, 0, 9.95, () => T.person(b, { tunic: 0xb98a5c, pose: 'up', hair: 0x5a3a28 }), 1.45, 0.92) // the boy with the sponge
  if (b.level) b.at(-9.75, 0, 9.35, () => { b.lathe([[0.17, 0], [0.23, 0.36], [0.19, 0.36], [0, 0.28]], near(b) ? 9 : 5, [WOOD, BRONZE, 0x9fc4c4]) })
}
// ------------------------------------------------------------------------------------------------------------ the room, seen from its broad door
function elephant(b) { // 1 at the shoulder, looking +z
  const g = JET, n = near(b) ? 7 : 4; b.at(0, 0.68, 0, () => b.lathe([[0, -0.62], [0.27, -0.5], [0.34, -0.1], [0.3, 0.3], [0, 0.42]], n, g), 0, 1, pi / 2); for (const s of SIDES) for (const z of [0.24, -0.36]) b.limb([s * 0.17, 0.55, z], [s * 0.18, 0, z], 0.12, 0.1, g, n - 2, false)
  b.blob(0, 0.88, 0.5, 0.19, 0.22, 0.2, g, n); b.limb([0, 0.8, 0.64], [0, 0.42, 0.78], 0.09, 0.06, g, 4, false); b.limb([0, 0.42, 0.78], [0, 0.22, 0.92], 0.06, 0.035, g, 4); for (const s of SIDES) { b.both(() => b.quad([s * 0.14, 1.02, 0.46], [s * 0.42, 1.0, 0.3], [s * 0.38, 0.66, 0.32], [s * 0.15, 0.7, 0.46], dim(g, 1.35))); b.limb([s * 0.09, 0.72, 0.64], [s * 0.12, 0.62, 0.88], 0.025, 0.01, WHITE, 3) }
}
function concordia(b) { // seated, a dish in her right hand, the horn of plenty in her left arm, as on the coins; 1 = her height if she stood
  const n = near(b) ? 9 : 6, robe = [1.12, 1.04, 0.82], cloak = 0xc77a86
  b.box(0, 0, -0.08, 0.5, 0.36, 0.42, GILT, 'fblrt'); b.box(0, 0.36, -0.26, 0.5, 0.5, 0.06, GILT, 'fblrt'); for (const s of SIDES) b.box(s * 0.25, 0.36, -0.06, 0.05, 0.14, 0.38, GILT, 'fblrt')
  for (const s of SIDES) { b.limb([s * 0.075, 0.42, 0.0], [s * 0.1, 0.4, 0.26], 0.085, 0.075, robe, n - 3); b.limb([s * 0.1, 0.42, 0.26], [s * 0.11, 0.03, 0.29], 0.08, 0.095, s > 0 ? robe : dim(robe, 0.9), n - 3) }
  b.at(0, 0.34, -0.04, () => b.lathe([[0.14, 0, 0.7], [0.11, 0.14], [0.145, 0.32], [0.12, 0.4], [0.04, 0.45]], n, robe), 0, [1, 1, 0.76]); b.limb([-0.16, 0.42, 0.1], [0.17, 0.44, 0.16], 0.07, 0.06, cloak, 5); b.limb([-0.12, 0.5, 0.05], [0.12, 0.73, 0.02], 0.045, 0.045, cloak, 4, false)
  b.limb([0, 0.77, -0.04], [0, 0.84, -0.03], 0.036, 0.034, FLESH, 4, false); b.blob(0, 0.89, -0.03, 0.052, 0.066, 0.06, FLESH, n - 1); b.at(0, 0.91, -0.05, () => b.lathe([[0.064, -0.05, 0.7], [0.066, 0], [0, 0.055]], 6, 0x7a4a2c)); b.at(0, 0.93, -0.045, () => b.lathe([[0.066, 0], [0.09, 0.06]], 8, GILT))
  b.limb([-0.14, 0.71, -0.03], [-0.24, 0.52, 0.08], 0.043, 0.034, FLESH, 4, false); b.limb([-0.24, 0.52, 0.08], [-0.24, 0.53, 0.26], 0.034, 0.026, FLESH, 4); b.at(-0.24, 0.55, 0.3, () => b.lathe([[0, 0], [0.08, 0.02], [0.07, 0.03], [0, 0.015]], 8, GILT)); b.limb([0.14, 0.71, -0.03], [0.24, 0.54, 0.06], 0.043, 0.034, FLESH, 4, false); b.limb([0.24, 0.54, 0.06], [0.16, 0.5, 0.2], 0.034, 0.026, FLESH, 4); b.at(0.2, 0.42, 0.14, () => horn(b, 0.55), 0, 1, -0.1, -0.12)
}
function cella(b) {
  const x = R.x - 0.75, z0 = R.back + 0.75, z1 = R.front - R.thick, y = D.high, top = 8.4, d = DR
  if (!b.level) { pane(b, faceTo(0, z1 - 0.4, 0, y), -d.half, d.half, 0, d.high, 0, 0x5a3f34); return }
  K.paving(b, { x0: -x, x1: x, z0, z1, y: y + 0.01, nx: near(b) ? 12 : 8, nz: near(b) ? 4 : 3, color: (i, j) => b.jit([SANTA, S.giallo, S.pavonazzetto][(i + 2 * j) % 3], 0.05), joint: near(b) ? 0.02 : 0 })
  const back = faceTo(0, z0, 0, y)
  for (const [m, l] of [[back, x], [faceTo(-x, (z0 + z1) / 2, pi / 2, y), (z1 - z0) / 2], [faceTo(x, (z0 + z1) / 2, -pi / 2, y), (z1 - z0) / 2]]) { skin(b, m, -l, l, 0, 1.25, DEEP, { du: 5, vary: 0.03 }); skin(b, m, -l, l, 1.25, 6.4, 0xd9a878, { du: 5, dv: 6, vary: 0.03 }); skin(b, m, -l, l, 6.4, top, IVORY, { du: 6, vary: 0.02 }) }
  K.run(b, back, -x, x, [[0, 6.3], [0.16, 6.42], [0.16, 6.62], [0, 6.68]], [GILT, IVORY, IVORY], { step: 30 }); K.run(b, back, -x, x, [[0.62, 0], [0.62, 0.42], [0, 0.42]], IVORY, { step: 30 }) // the low shelf the columns stand on
  skin(b, faceTo(0, z1, pi, y), -x, x, 0, top, 0xd9a878, { holes: [[-d.half, d.half, 0, d.high]], du: 6, dv: 6, vary: 0.02 }); K.joists(b, under(0, y + top, 0), -x, x, z0, z1, { n: near(b) ? 11 : 6, deep: 0.3, wide: 0.3 })
  for (const s of SIDES) {
    b.at(s * d.half, y, z1, () => T.leaf(b, d.half - 0.02, d.high, { rows: 3, studs: false, ring: false }), s > 0 ? pi / 2 + 0.05 : pi / 2 - 0.05, [1, 1, s])
    for (const u of [2.1, 5.2, 8.3]) b.at(s * u, y + 0.42, z0 + 0.34, () => T.rowColumn(b, 5.9, 0.27, WHITE))
    b.at(s * 3.65, y + 0.42, z0 + 0.3, () => { b.box(0, 0, 0, 0.95, 0.8, 0.55, SAGE, 'fblrt'); b.at(0, 0.8, 0, () => K.figure(b, s > 0 ? 'toga' : 'lady', { stone: FLESH, robe: s > 0 ? 0x8a5a2c : WHITE, spear: false, fine: near(b) ? 1 : 0.5 }), 0, 2.2) }) // two of the Greek statues
    for (const [u, z] of near(b) ? [[1.75, -5.6], [3.6, -6.4]] : [[1.75, -5.6]]) b.at(s * u, y, z, () => { b.box(0, 0, 0, 0.9, 0.7, 1.45, IVORY, 'fblrt'); b.at(0, 0.7, -0.08, () => elephant(b), 0, 0.95) }, s * -0.12)
    b.at(s * 2.7, y, -3.4, () => K.lampStand(b, 2.0)); lamp(b, s * 2.7, y + 2.5, -3.4, 7, 0.6)
  }
  b.at(0, y, D.statue.z, () => { b.box(0, 0, 0, 2.7, 0.3, 2.1, DEEP, 'flrt'); b.box(0, 0.3, 0, 2.3, 0.95, 1.8, IVORY, 'flr'); b.box(0, 1.25, 0, 2.5, 0.16, 1.95, MARBLE, 'fblrtd'); b.at(0, 1.41, -0.1, () => concordia(b), 0, 3.4) })
}
export default {
  id: 'concord', kind: 'grand', name: 'Temple of Concord', sub: 'Foot of the Capitol, as Tiberius rebuilt it in AD 10',
  notes: [
    { kind: 'known', text: 'In 121 BC the consul Opimius had Gaius Gracchus and thousands of his followers killed. Then he restored a temple to Concord. That was the temple of 49 BC.' },
    { kind: 'known', text: 'One night somebody added a line under the inscription, says Plutarch. In one translation: “Folly and Discord Concord’s temple built.”' },
    { kind: 'known', text: 'What you see is the later temple of Tiberius, dedicated on 16 January AD 10 in his own name and that of his dead brother Drusus.' },
    { kind: 'known', text: 'Roman temples are usually deep and narrow. This one is broad: a room 45 metres wide and 24 deep, behind a narrower porch. The Capitol left no space behind it.' },
    { kind: 'known', text: 'The senate often met in the older temple. In December 63 BC Cicero brought Catiline’s men here under guard, and in this room, he said later, the votes that saved Rome were cast.' },
    { kind: 'known', text: 'So many knights came to guard the senate that day, Cicero claimed, that there weren’t enough clerks or tablets to take down their names. Our clerk is still at it.' },
    { kind: 'known', text: 'Tiberius’ temple was also a museum. Pliny lists Greek statues and paintings here, and four elephants of obsidian, black volcanic glass, given by Augustus.' },
    { kind: 'known', text: 'Tiberius made the people of Paros sell him their statue of Vesta for this temple. You didn’t say no to Tiberius.' },
    { kind: 'known', text: 'Coins of Tiberius show six columns, wings on both sides, Hercules and Mercury beside the steps and a crowd of statues on the roof. We followed them.' },
    { kind: 'likely', text: 'Three figures stand close together on top of the coin’s temple. Some read them as Jupiter, Juno and Minerva, others as Concord with two companions. We chose Concord.' },
    { kind: 'known', text: 'The threshold survives: two blocks of pink marble, together seven metres long, with Mercury’s staff of peace cut into them.' },
    { kind: 'guessed', text: 'The colours of the marbles, the clasped hands in the gable, and what is cut on the front.' },
    { kind: 'guessed', text: 'Opimius’ old inscription in the block beside the steps, with a boy scrubbing off the famous joke. The joke is real; stone, boy and sponge are ours.' },
  ],
  pieces: {
    podium: { w: 27, d: 21, h: 3, versions: ['near', 'mid', 'far'], cell: 0.3, draw: podium },
    temple: { w: 28, d: 16, h: 14, versions: ['near', 'mid', 'far'], cell: 0.28, draw: temple },
    roof: { w: 28, d: 16, h: 16, versions: ['near', 'mid', 'far'], cell: 0.3, draw: roof },
    crowning: { versions: ['near', 'mid', 'far'], cell: 0.14, reach: 6, draw: crowning },
    guards: { versions: ['near', 'mid', 'far'], cell: 0.14, reach: 5, draw: guards },
    people: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 5, draw: people },
    cella: { versions: ['near', 'mid', 'far'], cell: 0.26, draw: cella },
  },
}
