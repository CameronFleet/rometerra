// The Arch of Augustus in the Forum, three ways wide, as set up after 19 BC for the standards the Parthians gave back. `arch` (marble, the lists of the consuls on its ends), `bronzes` (the four-horse chariot, two Parthians with standards).
// All measures come from D in gallery/plan/mark3.js. High in the middle, low at the sides, as on the coins.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import { halfColumn } from '../kit/hall.js'
import { lowGate } from '../kit/kit.js'
import { C, dim, mix, bar, lamp } from '../kit/parts.js'
import { D } from '../gallery/plan/mark3.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, max, min } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const MARBLE = [1.1, 1.05, 0.84], PALE = S.luna, IVORY = S.ivory, WARM = S.shade, GREEN = 0x3d6b56, GILT = [1.12, 0.7, 0.18], BRONZE = 0x8a5a2c, INK = 0x8a4a34, DARK = 0x4a3428
const M = D.mid, W = D.side, L0 = D.low
const mouldings = [[0.1, 0, 0.8], [0.1, 0.14], [0.06, 0.2], [0.0, 0.28]]

function arch(b) {
  const L = b.level, R = D.r + D.ring
  for (const e of SIDES) {
    const m = faceTo(0, e * M.z, e > 0 ? 0 : pi), w = faceTo(0, e * W.z, e > 0 ? 0 : pi)
    // the middle block: two piers, the wall over the arch, its ring
    for (const s of SIDES) {
      K.ashlar(b, m, s > 0 ? D.r : -M.x, s > 0 ? M.x : -D.r, 0, D.spring, MARBLE, { course: 0.82, block: 1.45, vary: 0.04 })
      if (L) pane(b, m, s > 0 ? D.r : -D.r - 0.34, s > 0 ? D.r + 0.34 : -D.r, D.foot, D.spring, 0.03, IVORY) // jamb
    }
    K.overArch(b, m, D.r + 0.02, D.spring, M.x, D.beam, MARBLE, { n: 16 })
    if (L) ring(b, m, near(b) ? 13 : L ? 8 : 5, R)
    for (const s of SIDES) if (L) on(b, m, s * 2.32, D.beam - 0.66, 0.015, () => wreath(b))
    // one tall engaged column on each pier, on its own block
    for (const s of SIDES) b.at(s * (e > 0 ? 1 : -1) * 2.98, 0, e * M.z, () => {
      if (!L) return b.box(0, 0, 0.12, 0.5, D.beam, 0.24, PALE, 'flr')
      b.box(0, 0, 0.16, 0.74, 1.05, 0.5, IVORY, 'flrt'); b.box(0, 0, 0.15, 0.84, 0.18, 0.5, PALE, 'flrt'); b.box(0, 0.95, 0.15, 0.82, 0.12, 0.5, PALE, 'flrtd')
      b.at(0, 1.07, 0, () => K.column(b, { h: D.beam - 1.07, r: 0.25, half: true, shaft: PALE, white: PALE, fluted: true }))
    }, e > 0 ? 0 : pi)
    // the wings: a square-headed way with a low bronze gate, one Doric column outside it, a small gable over it
    for (const s of SIDES) {
      const k = (u) => s * u, lo = (a, c) => [min(k(a), k(c)), max(k(a), k(c))], hole = [...lo(W.x0, W.way), 0, W.high]
      K.ashlar(b, w, ...lo(W.x0, W.x), 0, L0.beam, MARBLE, { holes: [hole], course: 0.82, block: 1.2, vary: 0.04 })
      if (L) { const [a, c] = lo(W.x0 + 0.02, W.way); pane(b, w, a, c, W.high, W.high + 0.2, 0.05, IVORY); b.quad(w(a, W.high, 0), w(c, W.high, 0), w(c, W.high, 0.05), w(a, W.high, 0.05), dim(IVORY, 0.6)); b.quad(w(a, W.high + 0.2, 0.05), w(c, W.high + 0.2, 0.05), w(c, W.high + 0.2, 0), w(a, W.high + 0.2, 0), IVORY) }
      on(b, w, k(5.52), 0, 0, () => (L ? (b.box(0, 0, 0.12, 0.6, 0.3, 0.34, IVORY, 'flrt'), b.at(0, 0.3, 0, () => halfColumn(b, { h: L0.beam - 0.3, r: 0.2, style: 'doric', stone: PALE, white: IVORY }))) : b.box(0, 0, 0, 0.38, L0.beam, 0.08, PALE, 'f')))
      const x0 = W.x0, x1 = W.x + 0.2, xm = (W.x0 + W.x) / 2 + 0.1, y0 = L0.eaves, y1 = L0.top + 0.04, tri = (o, c) => { const q = [w(k(x0), y0, o), w(k(x1), y0, o), w(k(xm), y1, o)]; b.tri(...(s > 0 ? q : [q[1], q[0], q[2]]), c) }
      tri(0.03, GREEN); if (L) { const p = (u, v) => [k(u), v]; for (const [a, c] of [[p(x0, y0 + 0.05), p(xm, y1)], [p(xm, y1), p(x1, y0 + 0.05)]]) { const [q, t] = a[0] < c[0] ? [a, c] : [c, a]; bar(b, w, q[0], q[1], t[0], t[1], 0.13, 0.2, PALE) } }
      if (near(b)) on(b, w, k(xm), y0 + 0.24, 0.04, () => b.at(0, 0, 0, () => b.lathe([[0.17, 0], [0.12, 0.05], [0, 0.07]], 7, GILT), 0, 1, pi / 2))
    }
    // the words of the coins, in gilt letters on the attic
    pane(b, m, -3.2, 3.2, D.eaves + 0.26, D.attic - 0.3, 0.012, GREEN)
    K.flatLetters(b, m, 'S·P·Q·R·IMP·CAESARI·AVG·COS·XI·TR·POT·VI', 0, D.eaves + 0.82, 0.3, 6.1, { color: [1.2, 0.86, 0.36], h: 0.035, out: 0.035 })
    K.flatLetters(b, m, 'CIVIBVS·ET·SIGNIS·MILITARIBVS·RECEPTIS', 0, D.eaves + 0.38, 0.25, 5.7, { color: [1.2, 0.86, 0.36], h: 0.035, out: 0.035 })
  }
  const N = near(b) ? 10 : 4
  // the middle way and its coffers
  for (const s of SIDES) {
    const m = faceTo(s * D.r, 0, (-s * pi) / 2); K.ashlar(b, m, -M.z, M.z, 0, D.spring, MARBLE, { course: 0.82, block: 1.5, vary: 0.04 })
    if (L) K.run(b, m, -M.z - 0.05, M.z + 0.05, [[0, D.spring - 0.36, 0.7], [0.06, D.spring - 0.3], [0.06, D.spring - 0.16], [0.13, D.spring - 0.1], [0.13, D.spring], [0, D.spring + 0.02]], [IVORY, PALE, IVORY, PALE, PALE], { ends: 'lr' })
    if (near(b)) for (const y of [2.1]) { K.framed(b, m, -1.25, 1.25, 1.15, 3.2, IVORY, MARBLE, { t: 0.1, h: 0.02 }); on(b, m, 0, y + 0.1, 0.03, () => b.at(0, 0, 0, () => b.lathe([[0.5, 0], [0.42, 0.07], [0.3, 0.04], [0, 0.09]], 12, [GILT, IVORY, GREEN]), 0, 1, pi / 2)) }
  }
  if (L) { K.vault(b, D.r, D.spring, -M.z + 0.2, M.z - 0.2, { nu: 7, nv: 3, deep: 0.1, rim: 0.07, stone: PALE, back: GREEN, boss: GILT }); const v = K.barrel(D.r, D.spring); for (let i = 0; i < N; i++) for (const e of SIDES) { const a = (-pi * D.r) / 2 + (pi * D.r * i) / N, c = a + (pi * D.r) / N; pane(b, v, a, c, e > 0 ? M.z - 0.2 : -M.z, e > 0 ? M.z : -M.z + 0.2, 0, IVORY) } } else K.vault(b, D.r, D.spring, -M.z, M.z, { nu: 4, nv: 1, stone: GREEN })
  for (const s of SIDES) {
    // the middle block's flanks above the wings, and beside them
    const f = faceTo(s * M.x, 0, (s * pi) / 2); K.ashlar(b, f, -M.z, M.z, L0.eaves - 0.3, D.beam, MARBLE, { course: 0.82, block: 1.4, vary: 0.04 }); for (const e of SIDES) skin2(b, f, e)
    // the side way: walls, ceiling; a lamp burns behind the gates
    const x = [W.x0, W.way]; if (!L) { for (const e of SIDES) pane(b, faceTo(s * 4.3, e * (W.z - 0.5), e > 0 ? 0 : pi), -0.8, 0.8, 0, W.high, 0, 0x8a7258) } else { pane(b, faceTo(s * x[0], 0, (s * pi) / 2), -W.z, W.z, 0, W.high, 0, L ? MARBLE : dim(MARBLE, 0.75)); pane(b, faceTo(s * x[1], 0, (-s * pi) / 2), -W.z, W.z, 0, W.high, 0, L ? MARBLE : dim(MARBLE, 0.75)); pane(b, K.under(s * 4.3, W.high, 0), -0.8, 0.8, -W.z, W.z, 0, dim(IVORY, 0.7)) }
    if (L) { for (const e of SIDES) b.at(s * 4.3, 0, e * (W.z - 0.2), () => (near(b) ? lowGate(b, 1.56, 1.1) : b.both(() => b.quad([-0.78, 0.05, 0], [0.78, 0.05, 0], [0.78, 1.1, 0], [-0.78, 1.1, 0], dim(BRONZE, 0.8))))); b.at(s * 4.3, 0, 0, () => K.lampStand(b, 1.75)) }
    lamp(b, s * 4.3, 2.15, 0, 6, 0.9)
    lists(b, faceTo(s * W.x, 0, (s * pi) / 2), s)
    // foot, beam and cornice of the wing (open towards the middle block)
    const line = [[W.x0, W.z], [W.x, W.z], [W.x, -W.z], [W.x0, -W.z]].map(([p, q]) => (s > 0 ? [p, q] : [-p, -q]))
    K.around(b, line, L ? [[0, L0.beam, 0.8], [0, L0.beam + 0.22], [0.04, L0.beam + 0.22], [0.04, L0.beam + 0.27], [0, L0.beam + 0.28], [0, L0.beam + 0.52], [0.07, L0.beam + 0.56], [0.2, L0.beam + 0.6, 0.7], [0.2, L0.beam + 0.7], [0.24, L0.eaves]] : [[0, L0.beam], [0.22, L0.beam + 0.6], [0.22, L0.eaves]], L ? [PALE, IVORY, IVORY, IVORY, PALE, PALE, IVORY, PALE, IVORY] : [PALE], { open: true })
    if (near(b)) for (const [m, a, c] of [[faceTo(0, W.z), min(s * W.x0, s * W.x), max(s * W.x0, s * W.x)], [faceTo(0, -W.z, pi), min(-s * W.x0, -s * W.x), max(-s * W.x0, -s * W.x)], [faceTo(s * W.x, 0, (s * pi) / 2), -W.z, W.z]]) { const n = Math.round((c - a) / 0.46); for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) * (c - a)) / n; for (const t of [-0.055, 0, 0.055]) pane(b, m, u + t - 0.018, u + t + 0.018, L0.beam + 0.29, L0.beam + 0.51, 0.03, GREEN) } } // triglyphs
    const lid = (y, o) => { const a = min(s * (M.x - 0.05), s * (W.x + o)), c = max(s * (M.x - 0.05), s * (W.x + o)); b.quad([a, y, W.z + o], [c, y, W.z + o], [c, y, -W.z - o], [a, y, -W.z - o], WARM) }
    lid(L0.eaves, 0.24); b.box((s * (M.x + W.x)) / 2 + s * 0.05, L0.eaves, 0, W.x - M.x + 0.02, L0.top - L0.eaves - 0.04, 2 * W.z - 0.1, MARBLE, 'fblrt')
    if (L) for (const [a, c] of [[D.r - 0.02, M.x], [W.way, W.x]]) { const x0 = min(s * a, s * c), x1 = max(s * a, s * c), z = a < 3 ? M.z : W.z; b.frame(mouldings.map(([o, y, q]) => [o, y, q]), x0, x1, -z, z, [IVORY, IVORY, WARM], 9) }
  }
  // the middle block's own beam and attic
  const beam = L ? [[0.02, D.beam, 0.75], [0.02, D.beam + 0.13], [0.05, D.beam + 0.13], [0.05, D.beam + 0.27], [0.1, D.beam + 0.32], [0.03, D.beam + 0.33], [0.03, D.beam + 0.6], [0.11, D.beam + 0.65], [0.13, D.beam + 0.71, 0.6], [0.32, D.beam + 0.73, 0.7], [0.32, D.beam + 0.83], [0.36, D.eaves]] : [[0.02, D.beam], [0.34, D.beam + 0.73], [0.34, D.eaves]]
  b.frame(beam, -M.x, M.x, -M.z, M.z, L ? [PALE, WARM, PALE, IVORY, IVORY, MARBLE, IVORY, WARM, IVORY, PALE, IVORY] : PALE, 9)
  b.quad([-M.x - 0.36, D.eaves, M.z + 0.36], [M.x + 0.36, D.eaves, M.z + 0.36], [M.x + 0.36, D.eaves, -M.z - 0.36], [-M.x - 0.36, D.eaves, -M.z - 0.36], WARM)
  for (const [yaw, l] of [[0, M.x], [pi, M.x], [pi / 2, M.z], [-pi / 2, M.z]]) { const z = yaw === 0 || yaw === pi ? M.z : M.x, m = faceTo(sin(yaw) * z, cos(yaw) * z, yaw); K.teeth(b, m, -l, l, D.beam, 0.88, { teeth: 0.34 }); if (l > 2) K.vine(b, m, -l, l, D.beam + 0.34, 0.25, { h: 0.05, color: 0x7f8c3a, bend: 1.0 }) }
  b.frame(L ? [[0.06, D.eaves, 0.8], [0.06, D.eaves + 0.12], [0, D.eaves + 0.18], [0, D.attic - 0.24], [0.06, D.attic - 0.18], [0.18, D.attic - 0.1], [0.18, D.attic]] : [[0, D.eaves], [0, D.attic - 0.2], [0.16, D.attic]], -M.x + 0.05, M.x - 0.05, -M.z + 0.02, M.z - 0.02, L ? [IVORY, WARM, MARBLE, IVORY, WARM, IVORY] : MARBLE, 9)
  b.quad([-M.x - 0.13, D.attic, M.z + 0.16], [M.x + 0.13, D.attic, M.z + 0.16], [M.x + 0.13, D.attic, -M.z - 0.16], [-M.x - 0.13, D.attic, -M.z - 0.16], WARM)
}
const skin2 = (b, f, e) => { const a = e > 0 ? W.z - 0.02 : -M.z, c = e > 0 ? M.z : -W.z + 0.02; pane(b, f, a, c, 0, L0.eaves, 0, MARBLE) } // the narrow returns where the middle block stands forward of the wings
function ring(b, m, n, R) {
  const L = b.level, Q = (a, q, h) => m(-cos(a) * q, D.spring + sin(a) * q, h), steps = L === 2 ? [[D.r, 0.05, IVORY], [D.r + 0.14, 0.08, PALE], [R, 0.11, null]] : [[D.r, 0.08, PALE], [R, 0.08, null]]
  for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n
    for (let k = 0; k < steps.length - 1; k++) { const [q, h, col] = steps[k], p = steps[k + 1][0]; b.quad(Q(a, q, h), Q(c, q, h), Q(c, p, h), Q(a, p, h), col); if (L) b.quad(Q(a, q, k ? steps[k - 1][1] : 0), Q(c, q, k ? steps[k - 1][1] : 0), Q(c, q, h), Q(a, q, h), dim(col, 0.65)) }
    const h = steps.at(-2)[1]; if (L) b.quad(Q(a, R, h), Q(c, R, h), Q(c, R, 0), Q(a, R, 0), dim(IVORY, 0.92)) }
  if (L) on(b, m, 0, D.spring + D.r - 0.03, 0, () => { b.quad([-0.17, 0, 0.2], [0.17, 0, 0.2], [0.24, 0.5, 0.24], [-0.24, 0.5, 0.24], PALE); for (const s of SIDES) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * 0.17, 0, 0.2], [s * 0.17, 0, 0], [s * 0.24, 0.5, 0], [s * 0.24, 0.5, 0.24]]), dim(PALE, 0.8)); b.quad([-0.17, 0, 0], [0.17, 0, 0], [0.17, 0, 0.2], [-0.17, 0, 0.2], dim(PALE, 0.6)); b.quad([-0.24, 0.5, 0.24], [0.24, 0.5, 0.24], [0.24, 0.5, 0], [-0.24, 0.5, 0], PALE) }) // the keystone
}
function wreath(b) { const n = near(b) ? 12 : 7; for (let i = 0; i < n; i++) { const a = (i * tau) / n, c = ((i + 1.25) * tau) / n, P = (t, r, h) => [cos(t) * r, sin(t) * r, h]; b.quad(P(a, 0.23, 0.03), P(a, 0.42, 0.03), P(c, 0.4, 0.07), P(c, 0.27, 0.07), i % 2 ? GILT : dim(GILT, 0.8)) } }
// The lists of the consuls, cut in marble: four tall columns of names between flat pillars.
function lists(b, m, s) {
  const L = b.level, x = W.z - 0.1, v0 = 0.62, v1 = 3.2
  if (L) for (const u of [-x + 0.1, x - 0.1]) bar(b, m, u, 0.3, u, L0.beam, 0.22, 0.05, IVORY)
  pane(b, m, -x + 0.22, x - 0.22, v0, v1, 0.03, L ? [1.16, 1.12, 0.92] : dim(PALE, 0.92))
  if (L) { bar(b, m, -x + 0.2, v1 + 0.04, x - 0.2, v1 + 0.04, 0.1, 0.09, IVORY); bar(b, m, -x + 0.2, v0 - 0.04, x - 0.2, v0 - 0.04, 0.1, 0.09, IVORY) }
  const n = 4, w = (2 * x - 0.44) / n
  for (let i = 0; i < n; i++) { const a = -x + 0.22 + i * w
    if (near(b)) { for (let j = 0; j < 12; j++) if (!(i === (s > 0 ? 2 : 1) && j === 11)) pane(b, m, a + 0.05, a + w - 0.07 - ((i * 5 + j * 7) % 5) * 0.035, v1 - 0.17 - j * 0.2, v1 - 0.1 - j * 0.2, 0.045, j % 5 ? INK : 0xa5281c); if (i) pane(b, m, a - 0.014, a + 0.014, v0, v1, 0.045, IVORY) }
    else if (L) pane(b, m, a + 0.06, a + w - 0.12, v0 + 0.12, v1 - 0.12, 0.045, mix(INK, PALE, 0.55)) }
}
// A Parthian in trousers and a pointed cap, 1 tall, who holds out a Roman standard and keeps his bow lowered.
function parthian(b) {
  const c = 0x9a6430, d = dim(c, 0.72), q = near(b) ? 5 : 3, n = near(b) ? 8 : 5
  if (!b.level) { b.lathe([[0.15, 0], [0.15, 0.78], [0, 0.86]], 4, c); b.lathe([[0.07, 0.84], [0, 1.08]], 3, d); b.box(-0.27, 0, 0.16, 0.05, 1.26, 0.05, GILT, 'fblr'); return }
  for (const s of SIDES) { b.limb([s * 0.07, 0.42, 0], [s * 0.1, 0.05, s * 0.04], 0.075, 0.05, d, q, false); b.box(s * 0.1, 0, 0.04 + s * 0.04, 0.075, 0.05, 0.17, c, 'fblrt') }
  b.at(0, 0, 0, () => { b.lathe([[0.18, 0.3, 0.6], [0.115, 0.52], [0.15, 0.72], [0.12, 0.79], [0.04, 0.845]], n, c); b.lathe([[0.122, 0.5], [0.122, 0.55]], n, GILT) }, 0, [1, 1, 0.75])
  b.limb([0, 0.82, 0], [0, 0.89, 0], 0.04, 0.036, c, q, false); b.blob(0, 0.93, 0.01, 0.052, 0.064, 0.058, c, n); b.at(0, 0.945, -0.005, () => b.lathe([[0.063, -0.02, 0.8], [0.06, 0.04], [0.03, 0.13], [0, 0.15]], n, d)); b.blob(0, 0.885, 0.045, 0.035, 0.045, 0.026, d, 5)
  b.both(() => b.quad([-0.2, 0.18, -0.13], [0.2, 0.18, -0.13], [0.14, 0.8, -0.07], [-0.14, 0.8, -0.07], d, 0.8, 0.8, 1, 1))
  b.limb([-0.14, 0.77, 0], [-0.24, 0.66, 0.08], 0.046, 0.038, c, q, false); b.limb([-0.24, 0.66, 0.08], [-0.27, 0.74, 0.2], 0.035, 0.028, c, q)
  b.limb([0.14, 0.77, 0], [0.22, 0.58, 0.02], 0.046, 0.038, c, q, false); b.limb([0.22, 0.58, 0.02], [0.24, 0.42, 0.1], 0.035, 0.028, c, q)
  let p = [0.24, 0.02, 0.2]; for (let i = 1; i <= 5; i++) { const t = i / 5, z = [0.24, 0.02 + 0.8 * t, 0.2 - sin(t * pi) * 0.13]; b.limb(p, z, 0.014, 0.014, d, 3, false); p = z }
  const g = GILT; b.limb([-0.27, 0, 0.21], [-0.27, 1.16, 0.21], 0.014, 0.014, g, 4, false); for (const [y, r] of [[0.92, 0.05], [1.03, 0.05]]) b.at(-0.27, y, 0.225, () => b.lathe([[r, 0], [0, 0.03]], 7, g), 0, 1, pi / 2); b.box(-0.27, 1.12, 0.21, 0.2, 0.03, 0.03, g, 'fblrtd')
  b.limb([-0.27, 1.15, 0.21], [-0.27, 1.28, 0.22], 0.032, 0.03, g, 5); b.both(() => { for (const s of SIDES) { b.quad([-0.27 + s * 0.02, 1.18, 0.21], [-0.27 + s * 0.07, 1.2, 0.2], [-0.27 + s * 0.12, 1.37, 0.19], [-0.27 + s * 0.03, 1.26, 0.21], g) } }) // the eagle
}
function bronzes(b) {
  const L = b.level, g = GILT, y = D.attic
  for (const s of SIDES) b.at(s * 4.75, L0.top - 0.04, 0, () => { K.pedestal(b, 0.86, 0.3, 0.86, { stone: IVORY, foot: 0.08, crown: 0.07 }); b.at(0, 0.3, 0, () => { b.at(0, 0, 0, () => parthian(b), 0, [s, 1, 1]) }, 0, 1.95) })
  b.at(0, y, 0, () => {
    b.box(0, 0, 0, 4.1, 0.24, 3.1, IVORY, 'fblrt')
    const H = D.horses; [-1.35, -0.46, 0.46, 1.35].forEach((x, i) => b.at(x, 0.24, H.z - (i % 3 ? 0 : 0.12), () => { const was = b.level; if (was === 2 && (i === 1 || i === 2)) b.level = 1; K.horse(b, { coat: g, lift: i % 2 ? 1 : -1, strap: dim(g, 0.5) }); b.level = was }, -x * 0.06, H.k))
    b.at(0, 0.24, -0.78, () => {
      const d = dim(g, 0.72)
      if (!L) { b.box(0, 0.1, 0, 1.2, 1.0, 0.7, g, 'fblr') }
      else {
        for (const s of SIDES) for (const f of [0, 1]) b.at(s * (0.62 + f * 0.05), 0.4, -0.05, () => b.lathe(f ? [[0.4, 0], [0.3, 0.01]] : [[0.4, 0], [0.4, 0.05]], near(b) ? 12 : 7, g), 0, [1, 1, 1], 0, (-s * pi) / 2)
        if (near(b)) for (const s of SIDES) for (let i = 0; i < 4; i++) b.at(s * 0.65, 0.4, -0.05, () => b.box(0, -0.37, 0, 0.03, 0.74, 0.05, d, 'fblr'), 0, 1, (i * pi) / 4)
        b.box(0, 0.38, 0, 1.05, 0.1, 0.72, d, 'fblrtd'); const n = near(b) ? 8 : 4
        for (let i = 0; i < n; i++) { const a = -1.9 + (3.8 * i) / n, c = a + 3.8 / n, h = (t) => 0.32 + 0.4 * cos(t / 1.5); b.both(() => b.quad([sin(a) * 0.5, 0.48, cos(a) * 0.36], [sin(c) * 0.5, 0.48, cos(c) * 0.36], [sin(c) * 0.55, 0.5 + h(c), cos(c) * 0.41], [sin(a) * 0.55, 0.5 + h(a), cos(a) * 0.41], i % 2 ? g : dim(g, 0.82))) }
        b.box(0, 0.44, 0.8, 0.07, 0.07, 1.3, d, 'flrtd')
      }
      b.at(0, 0.48, -0.05, () => K.figure(b, 'toga', { stone: mix(g, S.bronze, 0.2), robe: g, cloak: dim(g, 0.8) }), 0, 1.9)
    })
  })
}
export default {
  id: 'mark3', kind: 'grand', name: 'Arch of Augustus', sub: 'Roman Forum, after 19 BC, for the standards won back from the Parthians',
  notes: [
    { kind: 'known', text: 'It wasn’t there in 49 BC. An arch was granted to Augustus for Actium in 29 BC, another in 19 BC, when the Parthians returned the standards Crassus had lost.' },
    { kind: 'known', text: 'Crassus lost those standards at Carrhae in 53 BC. In January 49 BC they still hung in Parthia, and every Roman knew it.' },
    { kind: 'known', text: 'The foundations of a three-way arch lie here: about 17.75 metres wide, the middle way 4 metres. Ours is smaller, but its middle way is as wide.' },
    { kind: 'likely', text: 'That those foundations carried the arch of 19 BC. Some scholars give them to the arch for Actium, or think one arch was made over into the other.' },
    { kind: 'likely', text: 'The shape comes from coins: a high middle with a four-horse chariot, low sides, and on each a Parthian holding out a standard.' },
    { kind: 'likely', text: 'The words on top. They follow a modern scholar’s guess, put together from coins: “citizens and military standards recovered”.' },
    { kind: 'likely', text: 'The long lists of consuls. They were found close by in 1546 and may have hung on this arch, or on the Regia next door.' },
    { kind: 'guessed', text: 'The gates in the side ways, the green marble, wreaths and garlands, and the gap in the lists.' },
  ],
  pieces: { arch: { w: 12.4, d: 4.3, h: 9, cell: 0.16, reach: 6, draw: arch }, bronzes: { cell: 0.1, draw: bronzes } },
}
