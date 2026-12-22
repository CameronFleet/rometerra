// The Arch of Constantine beside the Colosseum, as dedicated in AD 315: `outside` (the whole arch with its bronze chariot), `panels` (Trajan's battle on both walls of the middle passage, a piece of
// its own for finer shading), `road` (the square's paving, for the explorer only; the city has its own). All measures come from D in gallery/plan/constantine.js. Front = south.
// How the reliefs are told apart: older, reused sculpture has full, moving figures on a blue ground; Constantine's own has short, stiff ones, mostly facing you, on red-brown.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, on, pane, skin, around, lid } from '../kit/forum.js'
import { C, dim, mix, lamp } from '../kit/parts.js'
import { brazier } from '../kit/kit.js'
import { D } from '../gallery/plan/constantine.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round, hypot } = Math, range = (n) => Array.from({ length: n }, (_, i) => i)
const WALL = [1.02, 0.97, 0.83], PALE = S.luna, TRIM = S.ivory, WARM = S.shade, OLD = 0x4c86a6, NEW = 0xa8512f, FIELD = 0x7e2c3a, GREEN = 0x3f7560, SKIN = 0xe0a884, HAIR = [0x5a3420, 0x7a4a2c, 0x3f2618], GOLD = [1.1, 0.66, 0.15], LEAF = 0x6f8a3c
const LINEN = [1.14, 1.04, 0.8], CREAM = [1.06, 0.9, 0.62], TEAL = 0x2f7f8c, OCHRE = 0xc98a3c, PURPLE = 0x7d2a55, STEEL = 0xa9b0ae, WOOD = C.wood, SEA = 0x3f8f94
let lean = false // fewer facets, for figures high up
const thin = (fn) => { const was = lean; lean = true; fn(); lean = was }
const flat = (u, v, h) => [u, v, h], M = (h) => (u, v, q) => [u, v, q + h]
const faces = (b, fn) => { for (const e of [1, -1]) b.at(0, 0, 0, () => fn(e), e > 0 ? 0 : pi) } // both fronts, each drawn as if it were the south one; e = 1 south, -1 north
const ends = (b, fn) => { for (const e of [1, -1]) b.at(0, 0, 0, () => fn(e), (e * pi) / 2) } // e = 1 east, -1 west
const rect = (x0, x1, z) => [[x0, z], [x1, z], [x1, -z], [x0, -z]]
const turned = (p) => p.map(([x, z]) => [-x, -z])

// ============================================================================================== figures in relief
// Everything grows out of z = 0 towards +z. A figure is 1 tall with its feet at the origin and looks to +x; `dir: -1` turns it round.
function head(b, x, y, r, d, { skin = SKIN, hair = HAIR[0], hat = '', metal = S.gilt, crest = C.red, beard = false, over = LINEN } = {}) {
  const cap = hat === 'helmet' ? metal : hat === 'veil' ? over : hair
  if (b.level < 2) { b.quad([x - r, y - r * 1.2, d], [x + r, y - r * 1.2, d], [x + r * 0.9, y + r * 1.2, d], [x - r * 0.9, y + r * 1.2, d], mix(skin, cap, 0.35)); return }
  K.swell(b, [[x - r * 0.05, y - r * 1.5, r * 0.5, d * 0.7], [x + r * 0.06, y - r * 0.5, r * 0.7, d * 0.95], [x, y + r * 0.6, r * 0.84, d]], skin, { n: lean ? 2 : 3, cap: false })
  b.tri([x + r * 0.6, y - r * 0.3, d * 0.68], [x + r * 1.02, y - r * 0.24, d * 0.5], [x + r * 0.72, y + r * 0.3, d * 0.6], skin)
  b.tri([x + r * 0.36, y + r * 0.02, d * 1.03], [x + r * 0.58, y + r * 0.02, d * 0.92], [x + r * 0.48, y + r * 0.22, d * 1.0], dim(hair, 0.5))
  K.swell(b, [[x - r * (hat === 'veil' ? 0.55 : 0.42), y - r * (hat === 'veil' ? 1.4 : 0.6), r * 0.46, d * 0.86], [x - r * 0.24, y + r * 0.45, r * 0.86, d * 1.1], [x - r * 0.06, y + r * 1.2, r * 0.48, d * 0.8]], cap, { n: lean ? 2 : 3, cap: 'end' })
  if (beard) K.swell(b, [[x + r * 0.2, y - r * 1.15, r * 0.3, d * 0.85], [x + r * 0.22, y - r * 0.45, r * 0.55, d * 1.02]], hair, { n: 2, cap: 'start' })
  if (hat === 'helmet') { if (lean) b.quad([x - r * 1.1, y + r * 0.2, d * 0.6], [x - r * 0.5, y + r * 0.9, d * 0.9], [x + r * 0.5, y + r * 1.2, d * 0.8], [x - r * 0.5, y + r * 1.9, d * 0.6], crest); else K.swell(b, [[x - r * 1.0, y + r * 0.1, r * 0.2, d * 0.5], [x - r * 0.5, y + r * 1.5, r * 0.3, d * 0.6], [x + r * 0.7, y + r * 1.25, r * 0.16, d * 0.5]], crest, { n: 2, cap: false }) }
  if (hat === 'wreath') b.quad([x - r * 0.85, y + r * 0.35, d * 1.0], [x + r * 0.5, y + r * 0.5, d * 1.08], [x + r * 0.5, y + r * 0.82, d * 1.08], [x - r * 0.85, y + r * 0.7, d * 1.0], LEAF)
}
const limb2 = (b, p, r, c0, c1 = c0) => { b.limb(p[0], p[1], r, r * 0.82, c0, 3, false); b.limb(p[1], p[2], r * 0.8, r * 0.62, c1, 3, !lean) }
// dress: tunic, toga, armour, bare, long. arm, arm2: [elbow, hand] as [x, y] in heights; without them an arm hangs down. sit: on a chair 0.42 high.
// front: the chest turned to us, both arms showing, the head still in profile. tilt: the trunk bent forward from the hips, in radians.
function man(b, x, y, s, { dir = 1, dress = 'tunic', cloth = LINEN, over = cloth, skin = SKIN, legs = skin, deep = 0.2, step = 1, stride = 0.7, cloak, arm, arm2, sit = false, front = false, tilt = 0, ...h } = {}) {
  const d = deep, long = dress === 'toga' || dress === 'long', shoe = (f, z, c) => b.quad([f - 0.035, 0, d * 0.62 * z], [f + 0.1, 0, d * 0.62 * z], [f + 0.05, 0.045, d * 0.64 * z], [f - 0.035, 0.05, d * 0.64 * z], dim(c, 0.72))
  b.at(x, y, 0, () => {
    if (b.level < 2) {
      if (sit) b.quad([-0.12, 0.3, d], [0.26, 0.3, d], [0.08, 0.8, d], [-0.1, 0.8, d], cloth)
      else b.quad([-0.13, long ? 0 : 0.3, d], [0.13, long ? 0 : 0.3, d], [0.1 + tilt * 0.3, 0.82, d], [-0.1 + tilt * 0.3, 0.82, d], dress === 'armour' ? mix(over, cloth, 0.5) : cloth)
      if (!long && !sit) b.quad([-0.1, 0, d * 0.8], [0.1, 0, d * 0.8], [0.06, 0.32, d * 0.8], [-0.06, 0.32, d * 0.8], legs)
      return head(b, 0.02 + tilt * 0.4, 0.92 - tilt * 0.06, 0.075, d * 1.05, { skin, over, ...h })
    }
    if (sit) {
      K.swell(b, [[0.23, 0.03, 0.05, d * 0.7], [0.25, 0.4, 0.085, d * 1.1]], long ? cloth : legs, { n: 3, cap: false }); shoe(0.24, 1.15, skin)
      K.swell(b, [[-0.08, 0.42, 0.1, d], [0.31, 0.43, 0.085, d * 1.15]], over, { n: 4, folds: 0.8 })
    } else {
      if (!long) for (const [k, z] of [[step, 1], [-step, 0.8]]) { // the forward knee bends, the other leg stays straight
        const f = 0.13 * k * stride, c = z < 1 ? dim(legs, 0.84) : legs, n = k > 0 ? 0.035 + 0.05 * stride : 0.004
        K.swell(b, [[f, 0.02, 0.034, d * 0.6 * z], [f * 0.7 + n, 0.24, 0.044, d * 0.78 * z], [f * 0.2, 0.45, 0.062, d * 0.86 * z]], c, { n: 2, cap: false }); shoe(f, z, c) }
      else { shoe(0.03, 1.4, skin); if (front) shoe(-0.1, 1.35, skin) }
      const w = [0, 0.53, long ? 0.115 : 0.098, d * 0.9], hem = long ? [[0, 0.03, 0.155, d * 0.86], [step * 0.03, 0.3, 0.135, d * 0.92], w] : [[0, 0.31, 0.14, d * 0.94], w]
      K.swell(b, lean && long ? [hem[0], w] : hem, dress === 'bare' ? skin : cloth, { n: lean ? 3 : 4, folds: 0.76, cap: false })
    }
    b.at(0, 0.5, 0, () => b.at(0, -0.5, 0, () => {
      if (cloak) { b.quad([front ? -0.24 : -0.22, 0.2, 0.04], [0.02, 0.22, d * 0.5], [0.08, 0.82, d * 0.6], [-0.1, 0.8, 0.05], cloak, 0.7, 0.9, 1, 0.9); if (front) { const q = [[-0.16, 0.7, d * 0.82], [0, 0.64, d * 1.16], [0.02, 0.76, d * 1.12], [-0.1, 0.8, d * 0.8]]; b.quad(...q, cloak); b.quad(q[1], [0.15, 0.7, d * 0.86], [0.08, 0.83, d * 0.82], q[2], dim(cloak, 0.85)) } }
      const col = dress === 'bare' ? skin : dress === 'armour' ? over : cloth
      if (sit) K.swell(b, [[-0.04, 0.38, 0.12, d * 0.9], [0, 0.66, 0.125, d], [0.01, 0.84, 0.045, d * 0.65]], dress === 'armour' ? over : cloth, { n: 4, folds: 0.85, cap: false })
      else K.swell(b, [[0, 0.5, long ? 0.12 : 0.1, d * 0.9], [front ? 0 : 0.012, 0.72, front ? 0.152 : 0.13, d], [0.02, 0.835, 0.045, d * 0.68]], col, { n: lean && !front ? 3 : 4, folds: 0.9, cap: false })
      if (dress === 'toga') { b.quad([-0.13, 0.36, d * 0.82], [-0.07, 0.3, d * 0.96], [0.12, 0.74, d * 0.98], [0.07, 0.82, d * 0.94], over); b.quad([0.07, 0.24, d * 1.0], [0.15, 0.26, d * 0.7], [0.14, 0.76, d * 0.75], [0.06, 0.76, d * 1.05], dim(over, 0.82)) }
      else if (!sit && over !== cloth && dress === 'tunic') b.quad([-0.1, 0.52, d * 0.6], [0.02, 0.5, d * 0.98], [0.02, 0.55, d * 0.98], [-0.1, 0.57, d * 0.6], dim(over, 0.7))
      const down = (k) => [[k * 0.05, 0.6], [k * 0.05 + 0.05, 0.45]], near = arm || (front ? [[0.17, 0.61], [0.15, 0.46]] : down(-1)), far = arm2 || (front ? [[-0.18, 0.61], [-0.14, 0.47]] : null)
      for (const [a, r, z, sh] of [[far, 0.034, front ? 0.86 : 0.66, front ? -0.125 : 0.08], [near, 0.04, 0.95, front ? 0.12 * (near[0][0] < 0 ? -1 : 1) : -0.03]]) if (a) limb2(b, [[sh, 0.765, d * z * (front ? 0.8 : 1)], [...a[0], d * (z + 0.14)], [...a[1], d * (z + 0.16)]], r, dress === 'bare' ? skin : cloth, skin)
      head(b, 0.035, 0.92, 0.072, d * 0.95, { skin, over, ...h })
    }), 0, 1, 0, -tilt)
  }, 0, [dir * s, s, s])
}
function behind(b, x, y, s, { dir = 1, cloth = LINEN, over = cloth, dress, stride, deep, ...h } = {}) { // someone in the second row: head and shoulders are enough
  if (b.level < 2) return
  b.at(x, y, 0, () => { K.swell(b, [[0, 0.3, 0.11, 0.07], [0, 0.72, 0.125, 0.09], [0.02, 0.83, 0.045, 0.06]], dim(dress === 'armour' ? over : cloth, 0.78), { n: 2, cap: false }); head(b, 0.035, 0.92, 0.07, 0.085, { over, ...h }) }, 0, [dir * s, s, s])
}
function kneel(b, x, y, s, { dir = 1, cloth = OCHRE, legs = CREAM, deep = 0.2, hair = HAIR[1], beard = true } = {}) { // on both knees, hands held out for mercy; 0.75 tall
  const d = deep
  b.at(x, y, 0, () => {
    if (b.level < 2) { b.quad([-0.28, 0, d], [0.1, 0, d], [0.1, 0.6, d], [-0.1, 0.6, d], cloth); return head(b, 0.06, 0.7, 0.075, d * 1.05, { hair, beard }) }
    K.swell(b, [[-0.32, 0.05, 0.035, d * 0.6], [-0.05, 0.06, 0.055, d * 0.85]], legs, { n: 2 }); K.swell(b, [[0.06, 0.05, 0.055, d * 0.95], [-0.03, 0.28, 0.08, d]], legs, { n: 2, cap: 'start' }); K.swell(b, [[-0.02, 0.14, 0.135, d * 0.98], [-0.02, 0.32, 0.105, d * 0.95], [0.02, 0.5, 0.13, d], [0.05, 0.62, 0.045, d * 0.7]], cloth, { n: 4, folds: 0.8, cap: false })
    limb2(b, [[0.1, 0.54, d * 0.65], [0.22, 0.52, d * 0.8], [0.34, 0.68, d * 0.8]], 0.034, cloth, SKIN); limb2(b, [[0.03, 0.55, d * 0.95], [0.16, 0.46, d * 1.1], [0.31, 0.56, d * 1.1]], 0.04, cloth, SKIN); head(b, 0.08, 0.71, 0.072, d * 0.95, { hair, beard })
  }, 0, [dir * s, s, s])
}
const EMP = { dress: 'armour', cloth: PURPLE, over: S.gilt, cloak: PURPLE, hat: 'wreath' } // the emperor, always in purple and gold
// Constantine's own people: big heads, short bodies, square to the viewer.
function stub(b, x, y, s, { cloth = LINEN, skin = SKIN, hair = HAIR[0], hat = '', arm = 0, long = false, deep = 0.22, crest = STEEL } = {}) {
  const d = deep
  b.at(x, y, 0, () => {
    if (b.level < 2) { b.quad([-0.17, long ? 0 : 0.2, d], [0.17, long ? 0 : 0.2, d], [0.13, 0.76, d], [-0.13, 0.76, d], cloth); b.quad([-0.1, 0.75, d * 1.05], [0.1, 0.75, d * 1.05], [0.09, 1.02, d * 1.05], [-0.09, 1.02, d * 1.05], hat ? crest : mix(skin, hair, 0.4)); return }
    if (!long) for (const e of [-1, 1]) b.quad([e * 0.07 - 0.04, 0, d * 0.75], [e * 0.07 + 0.04, 0, d * 0.75], [e * 0.06 + 0.045, 0.3, d * 0.8], [e * 0.06 - 0.045, 0.3, d * 0.8], dim(skin, 0.9))
    K.swell(b, [[0, long ? 0 : 0.24, 0.165, d * 0.95], [0, 0.66, 0.15, d], [0, 0.78, 0.07, d * 0.8]], cloth, { n: lean ? 2 : 3, folds: 0.76, cap: false })
    if (!lean) b.quad([-0.055, long ? 0.02 : 0.26, d * 0.98], [-0.02, long ? 0.02 : 0.26, d * 0.98], [-0.02, 0.6, d * 1.01], [-0.045, 0.6, d * 1.01], dim(cloth, 0.6))
    K.swell(b, lean ? [[0, 0.76, 0.08, d * 0.95], [0, 0.95, 0.1, d * 1.07]] : [[0, 0.74, 0.06, d * 0.8], [0, 0.85, 0.1, d * 1.08], [0, 0.95, 0.095, d * 1.05]], skin, { n: 3, cap: false })
    K.swell(b, [[0, 0.92, 0.103, d * 1.1], [0, 1.0, 0.09, d * 1.0], [0, 1.04, 0.045, d * 0.7]], hat ? crest : hair, { n: 2, cap: false })
    for (const e of [-1, 1]) b.tri([e * 0.042 - 0.018, 0.862, d * 1.14], [e * 0.042 + 0.018, 0.862, d * 1.14], [e * 0.042, 0.895, d * 1.14], 0x3a2218)
    if (arm) b.limb([0.12 * arm, 0.68, d * 0.8], [0.2 * arm, 0.95, d * 1.1], 0.034, 0.03, cloth, 3, false); else if (!long || !lean) b.quad([-0.13, 0.5, d * 0.95], [0.11, 0.55, d * 1.08], [0.11, 0.61, d * 1.08], [-0.13, 0.57, d * 0.95], skin)
  }, 0, s)
}
// A horse walking or galloping to +x, 1 high at the shoulder, with or without a rider.
function nag(b, x, y, s, { dir = 1, coat = S.ivory, deep = 0.2, run = false, front = false, rider, spear = 0, turn = 0 } = {}) {
  const d = deep
  b.at(x, y, 0, () => {
    if (b.level < 2) {
      if (!front) b.quad([-0.62, 0.56, d], [0.5, 0.56, d], [0.52, 1.0, d], [-0.6, 0.98, d], coat)
      b.quad([0.28, 0.85, d], [0.55, 0.8, d], [0.94, 1.12, d], [0.56, 1.48, d], coat)
      for (const q of front ? [0.4] : [-0.5, 0.4]) b.quad([q - 0.1 + (run ? q * 0.6 : 0), 0.1, d * 0.8], [q + (run ? q * 0.6 : 0), 0.1, d * 0.8], [q + 0.1, 0.6, d * 0.8], [q - 0.1, 0.6, d * 0.8], dim(coat, 0.8))
      if (rider) { b.quad([-0.14, 0.8, d * 1.2], [0.14, 0.8, d * 1.2], [0.12, 1.42, d * 1.2], [-0.1, 1.42, d * 1.2], rider.cloth || LINEN); b.at(0, 0.6, 0, () => head(b, 0.02, 0.96, 0.1, d * 1.25, { ...rider })) }
      return
    }
    const leg = (p, z) => lean ? p.slice(1).forEach((q, i) => { const o = p[i], l = hypot(q[0] - o[0], q[1] - o[1]), X = (q[1] - o[1]) / l, Y = -(q[0] - o[0]) / l, e = d * z * 0.8, f = i ? 0.95 : 1; b.quad([o[0] + X * o[2] * f, o[1] + Y * o[2] * f, e], [q[0] + X * q[2], q[1] + Y * q[2], e * 0.8], [q[0] - X * q[2], q[1] - Y * q[2], e * 0.8], [o[0] - X * o[2] * f, o[1] - Y * o[2] * f, e], z < 1 ? dim(coat, 0.7) : dim(coat, 0.92)) }) : K.swell(b, p.map(([X, Y, w], i) => [X, Y, w, d * [0.9, 0.7, 0.5][i] * z]).reverse(), z < 1 ? dim(coat, 0.78) : coat, { n: 2, cap: false })
    const F = run ? [[[0.42, 0.74, 0.1], [0.78, 0.66, 0.05], [0.86, 0.36, 0.045]], [[0.38, 0.74, 0.1], [0.68, 0.46, 0.05], [0.5, 0.26, 0.045]]] : [[[0.4, 0.74, 0.1], [0.42, 0.36, 0.05], [0.36, 0, 0.05]], [[0.42, 0.74, 0.1], [0.62, 0.5, 0.05], [0.56, 0.2, 0.05]]]
    const H = run ? [[[-0.45, 0.74, 0.13], [-0.66, 0.4, 0.05], [-0.98, 0.2, 0.05]], [[-0.42, 0.72, 0.13], [-0.5, 0.36, 0.05], [-0.8, 0.02, 0.05]]] : [[[-0.45, 0.74, 0.13], [-0.56, 0.36, 0.05], [-0.46, 0, 0.05]], [[-0.44, 0.72, 0.13], [-0.42, 0.36, 0.05], [-0.64, 0.02, 0.05]]]
    leg(F[1], 0.7); if (!front) leg(H[1], 0.7); leg(F[0], 1)
    if (!front) { leg(H[0], 1); K.swell(b, [[-0.64, 0.78, 0.12, d * 0.7], [-0.42, 0.8, 0.22, d], [0.28, 0.8, 0.205, d], [0.52, 0.86, 0.12, d * 0.8]], coat, { n: lean ? 3 : 4, cap: false }); b.quad([-0.6, 0.86, d * 0.5], [-0.66, 0.92, d * 0.3], [run ? -1.05 : -0.82, run ? 0.72 : 0.3, d * 0.3], [run ? -0.95 : -0.72, run ? 0.6 : 0.24, d * 0.4], dim(coat, 0.5)) }
    else K.swell(b, [[0.18, 0.78, 0.2, d * 0.9], [0.44, 0.82, 0.19, d], [0.54, 0.86, 0.12, d * 0.8]], coat, { n: 3, cap: false })
    K.swell(b, [[0.36, 0.88, 0.18, d * 0.92], [0.55, 1.15, 0.12, d * 0.82], [0.61, 1.4, 0.075, d * 0.7]], coat, { n: 3, cap: false })
    K.swell(b, [[0.55, 1.42, 0.075, d * 0.72], [0.74, 1.29, 0.085, d * 0.78], [0.94, 1.09, 0.05, d * 0.58]], coat, { n: lean ? 2 : 3 })
    if (lean) b.quad([0.16, 1.0, d * 0.5], [0.3, 1.04, d * 0.86], [0.57, 1.46, d * 0.7], [0.46, 1.5, d * 0.4], dim(coat, 0.5)); else K.swell(b, [[0.22, 1.02, 0.045, d * 0.55], [0.42, 1.26, 0.05, d * 0.6], [0.52, 1.5, 0.035, d * 0.55]], dim(coat, 0.5), { n: 2, cap: false })
    b.tri([0.5, 1.44, d * 0.6], [0.6, 1.45, d * 0.64], [0.55, 1.57, d * 0.55], coat); b.tri([0.68, 1.31, d * 0.86], [0.76, 1.29, d * 0.86], [0.72, 1.37, d * 0.82], 0x3a2218)
    if (!rider) return
    const { cloth = LINEN, over = cloth, cloak, arm, ...h } = rider, e = d * 1.15
    if (cloak) for (const [p, q, k] of [[[-0.02, 1.4], [-0.02, 1.18], 1], [[-0.34, 1.5], [-0.36, 1.2], 0.78]]) b.quad([p[0], p[1], e * 0.8], [p[0] - 0.36, p[1] + 0.12, e * 0.5], [q[0] - 0.3, q[1] - 0.02, e * 0.5], [q[0], q[1], e * 0.8], cloak, k, k, k, k)
    b.quad([-0.22, 0.72, d * 1.04], [0.2, 0.72, d * 1.04], [0.17, 1.0, d * 0.95], [-0.2, 1.0, d * 0.95], C.wine)
    K.swell(b, lean ? [[-0.01, 0.88, 0.115, e], [0.02, 1.3, 0.145, e], [0.03, 1.44, 0.05, e * 0.7]] : [[-0.02, 0.88, 0.13, e], [0, 1.06, 0.105, e], [0.02, 1.3, 0.145, e], [0.03, 1.44, 0.05, e * 0.7]], over, { n: 3, folds: 0.88, cap: false })
    K.swell(b, [[0.1, 0.36, 0.04, d * 1.2], [0.2, 0.66, 0.055, d * 1.3], [0.02, 0.92, 0.09, d * 1.25]], h.skin || SKIN, { n: 2, cap: 'start' }); b.quad([0.05, 0.33, d * 1.24], [0.23, 0.29, d * 1.2], [0.2, 0.35, d * 1.2], [0.07, 0.41, d * 1.26], dim(h.skin || SKIN, 0.7))
    limb2(b, [[-0.02, 1.36, e], [...(arm ? arm[0] : [-0.16, 1.2]), e * 1.15], [...(arm ? arm[1] : [0.06, 1.16]), e * 1.3]], 0.05, cloth, h.skin || SKIN)
    if (spear) { const t = arm ? arm[1] : [0.06, 1.16]; b.limb([t[0] - 0.5 * spear, t[1] + 0.22, e * 1.2], [t[0] + 0.95 * spear, t[1] - 0.42, e * 1.2], 0.018, 0.014, WOOD, 3, false) }
    head(b, 0.05, 1.56, 0.1, e * 0.95, h)
  }, turn, [dir * s, s, s])
}
function fallen(b, x, y, s, { dir = 1, cloth = OCHRE, legs = CREAM, beard = true, deep = 0.17 } = {}) { // a man down on hands and knees
  b.at(x, y, 0, () => {
    if (b.level < 2) { b.quad([-0.4, 0.02, deep], [0.3, 0.02, deep], [0.34, 0.3, deep], [-0.3, 0.3, deep], cloth); return }
    K.swell(b, [[-0.5, 0.05, 0.045, deep * 0.6], [-0.26, 0.07, 0.06, deep * 0.8], [-0.16, 0.24, 0.08, deep]], legs, { n: 2 })
    K.swell(b, [[-0.2, 0.26, 0.12, deep], [0.02, 0.33, 0.12, deep * 1.05], [0.2, 0.33, 0.06, deep * 0.8]], cloth, { n: 4, folds: 0.78 })
    limb2(b, [[0.14, 0.33, deep * 0.8], [0.22, 0.16, deep], [0.32, 0.03, deep]], 0.042, cloth, SKIN)
    b.at(0.28, 0.34, 0, () => head(b, 0, 0, 0.075, deep, { beard, hair: HAIR[1] }), 0, 1, 0, -0.5)
  }, 0, [dir * s, s, s])
}
function lying(b, x, y, s, { dir = 1, cloth = OCHRE, deep = 0.16 } = {}) { // stretched out on the ground
  b.at(x, y, 0, () => {
    if (b.level < 2) { b.quad([-0.45, 0, deep], [0.4, 0, deep], [0.4, 0.16, deep], [-0.45, 0.12, deep], cloth); return }
    K.swell(b, [[-0.5, 0.05, 0.035, deep * 0.6], [-0.14, 0.09, 0.07, deep]], CREAM, { n: 2 }); K.swell(b, [[-0.18, 0.1, 0.1, deep], [0.22, 0.1, 0.105, deep]], cloth, { n: 3, folds: 0.8 })
    b.at(0.33, 0.12, 0, () => head(b, 0, 0, 0.072, deep, { beard: true, hair: HAIR[1] }), 0, 1, 0, -1.1)
  }, 0, [dir * s, s, s])
}
// Wild and tame animals, 1 long, walking to +x.
function beast(b, kind, x, y, s, { dir = 1, deep = 0.2 } = {}) {
  const boar = kind === 'boar', lion = kind === 'lion', pig = kind === 'pig', bull = kind === 'bull', ram = kind === 'ram', c = { boar: 0x5c4231, bear: 0x7d4c2a, lion: 0xcf9444, pig: 0xe3a58c, bull: LINEN, ram: CREAM }[kind], d = deep
  b.at(x, y, 0, () => {
    if (b.level < 2) { b.quad([-0.5, lion ? 0.02 : 0.12, d], [0.6, lion ? 0.02 : 0.1, d], [0.45, lion ? 0.3 : 0.62, d], [-0.45, lion ? 0.22 : 0.5, d], c); return }
    if (!lion) for (const [q, z] of [[-0.3, 0.7], [0.32, 0.7], [-0.4, 1], [0.2, 1]]) K.swell(b, [[q + (z < 1 ? 0.12 : -0.03), 0, 0.045, d * 0.6 * z], [q, 0.3, 0.085, d * 0.85 * z]], dim(c, z < 1 ? 0.7 : 0.9), { n: 2, cap: false })
    if (lion) { // dead, on its side: paws towards us, the mane spread
      K.swell(b, [[-0.58, 0.1, 0.09, d * 0.7], [-0.2, 0.13, 0.12, d], [0.25, 0.14, 0.14, d]], c, { n: 4 }); for (const q of [-0.44, 0.2]) K.swell(b, [[q + 0.16, 0.0, 0.035, d * 1.15], [q, 0.07, 0.06, d * 1.1]], dim(c, 0.88), { n: 2 })
      K.swell(b, [[0.24, 0.13, 0.15, d * 1.1], [0.42, 0.15, 0.2, d * 1.3], [0.52, 0.13, 0.12, d]], 0x8a4f22, { n: 5, folds: 0.76 }); K.swell(b, [[0.46, 0.13, 0.11, d * 1.4], [0.66, 0.08, 0.075, d * 1.05]], c, { n: 3 }); b.quad([0.63, 0.03, d * 1.12], [0.72, 0.03, d * 0.9], [0.72, 0.07, d * 0.9], [0.63, 0.07, d * 1.12], 0x3a2218); b.limb([-0.6, 0.12, d * 0.5], [-0.86, 0.04, d * 0.5], 0.022, 0.03, c, 3, false); return }
    const hump = boar ? 0.25 : kind === 'bear' ? 0.23 : 0.2
    K.swell(b, [[-0.52, 0.4, 0.1, d * 0.7], [-0.32, 0.42, 0.18, d], [0.12, 0.45, hump, d * 1.08], [0.38, 0.46, hump * 0.8, d * 0.95]], c, { n: 4, folds: ram ? 0.8 : 0.93 })
    const nose = boar || pig ? [0.76, 0.24] : bull ? [0.74, 0.44] : [0.74, 0.36]
    K.swell(b, [[0.34, 0.47, hump * 0.75, d], [0.54, bull ? 0.62 : 0.42, 0.125, d * 0.95], [nose[0], nose[1], boar || pig ? 0.06 : 0.065, d * 0.7]], c, { n: 3 })
    b.quad([0.55, 0.46, d * 1.0], [0.6, 0.45, d * 0.98], [0.6, 0.49, d * 0.98], [0.55, 0.5, d * 1.0], 0x2c1810)
    b.tri([0.42, 0.56, d * 0.7], [0.52, 0.54, d * 0.7], [0.43, 0.68, d * 0.6], dim(c, 0.7))
    if (boar) { K.swell(b, [[-0.35, 0.6, 0.035, d * 0.5], [0.1, 0.72, 0.06, d * 0.55], [0.42, 0.62, 0.035, d * 0.5]], 0x33221a, { n: 2 }); b.tri([0.66, 0.24, d * 0.95], [0.72, 0.26, d * 0.9], [0.73, 0.4, d * 0.9], LINEN) }
    if (bull) b.tri([0.5, 0.72, d], [0.58, 0.72, d], [0.66, 0.92, d * 0.9], OCHRE)
    b.limb([-0.54, 0.42, d * 0.4], [-0.64, bull ? 0.14 : 0.3, d * 0.4], 0.02, 0.012, dim(c, 0.7), 3, false)
  }, 0, [dir * s, s, s])
}
function tree(b, x, y, h, { deep = 0.09, crowns = [[0, 1, 0.2], [-0.16, 0.8, 0.15], [0.15, 0.78, 0.14]] } = {}) {
  K.swell(b, [[x - h * 0.03, y, 0.045, deep * 0.6], [x + h * 0.03, y + h * 0.5, 0.034, deep * 0.6], [x, y + h * 0.85, 0.024, deep * 0.5]], 0x7a4f30, { n: 2, cap: false })
  if (b.level === 2) for (const [u, v] of crowns) if (abs(u) > 0.03) b.quad([x - 0.02, y + h * (v - 0.3), deep * 0.5], [x + 0.03, y + h * (v - 0.34), deep * 0.5], [x + u + 0.015, y + h * v, deep * 0.6], [x + u - 0.015, y + h * v, deep * 0.6], 0x7a4f30)
  crowns.forEach(([u, v, r], i) => { if (b.level < 2) return b.quad([x + u - r, y + h * v - r * 0.7, deep], [x + u + r, y + h * v - r * 0.7, deep], [x + u + r * 0.8, y + h * v + r * 0.7, deep], [x + u - r * 0.8, y + h * v + r * 0.7, deep], LEAF); b.at(x + u, y + h * v, 0, () => b.lathe([[r, 0.01, 0.65], [r * 0.7, deep * 0.9], [0, deep * 1.25]], 5, [i % 2 ? LEAF : dim(LEAF, 0.8), i % 2 ? dim(LEAF, 1.2) : LEAF], 0, tau, i), 0, [1, 1, 0.8], pi / 2) })
}
const slab = (b, x, y, w, h, d, c, f = 'flrtd') => b.box(x, y, d / 2, w, h, d, c, b.level < 2 ? 'ft' : f)
function altar(b, x, y, h, w = 0.2) { slab(b, x, y, w * 1.25, h * 0.14, 0.2, WARM); slab(b, x, y + h * 0.14, w, h * 0.68, 0.16, 0xd8a869, 'flr'); slab(b, x, y + h * 0.82, w * 1.3, h * 0.18, 0.2, PALE); if (b.level === 2) { b.quad([x - w * 0.3, y + h * 0.4, 0.17], [x, y + h * 0.3, 0.17], [x + w * 0.3, y + h * 0.4, 0.17], [x, y + h * 0.5, 0.17], LEAF); b.tri([x - 0.05, y + h, 0.17], [x + 0.05, y + h, 0.17], [x, y + h + 0.15, 0.17], C.ember) } }
function banner(b, x, y0, y1, w, c, z = 0.05) { b.box(x, y0, z / 2, 0.028, y1 - y0, z, S.gilt, b.level < 2 ? 'f' : 'flr'); const h = w * 1.05; b.quad([x - w / 2, y1 - h, z + 0.03], [x + w / 2, y1 - h * 0.94, z + 0.03], [x + w / 2, y1, z + 0.03], [x - w / 2, y1, z + 0.03], c, 0.8, 1, 1, 0.8) }
function ensign(b, x, y0, y1, z = 0.06) { // a legion's standard: discs on a pole
  b.box(x, y0, z / 2, 0.03, y1 - y0, z, WOOD, b.level < 2 ? 'f' : 'flr'); const n = b.level < 2 ? 1 : 3
  for (let i = 0; i < n; i++) { const y = y1 - 0.1 - i * 0.2, r = 0.075; b.quad([x + r, y, z + 0.035], [x, y + r, z + 0.035], [x - r, y, z + 0.035], [x, y - r, z + 0.035], i % 2 ? C.red : S.gilt) }
}
function shieldOval(b, x, y, w, h, z, c, lean = 0) { b.at(x, y, z, () => b.at(0, 0, 0, () => b.level < 2 ? b.lathe([[1, 0.03], [0, 0.075]], 6, c) : b.lathe([[1, 0, 0.7], [0.78, 0.045], [0, 0.075]], 7, [S.gilt, c]), 0, 1, pi / 2), 0, [w, h, 1], 0, lean) }
function nike(b, x, y, s, { dir = 1, dress = LINEN, ground = 0.12 } = {}) { // a small Victory in flight, holding out a wreath: feet trailing at (-0.8, -0.3), head at (0.13, 0.24)
  b.at(x, y, 0, () => {
    const d = ground
    if (b.level < 2) { b.quad([-0.66, -0.32, d], [-0.52, -0.06, d], [0.08, 0.16, d], [0.04, 0.02, d], dress); b.quad([-0.1, 0.1, d * 0.6], [-0.02, 0.1, d * 0.6], [-0.3, 0.55, d * 0.6], [-0.5, 0.5, d * 0.6], S.gilt); return }
    b.at(-0.06, 0.1, 0, () => K.reliefWing(b, S.gilt, { d: 0.02, from: 1.75, to: 2.85, n: 5 }), 0, 0.6)
    for (const [k, z] of [[0, 1], [0.09, 0.7]]) { K.swell(b, [[-0.8 + k, -0.32 + k * 0.6, 0.022, d * 0.5 * z], [-0.56 + k, -0.2 + k * 0.6, 0.036, d * 0.7 * z]], SKIN, { n: 2 }); b.tri([-0.9 + k, -0.42 + k * 0.6, d * 0.4], [-0.78 + k, -0.35 + k * 0.6, d * 0.52 * z], [-0.81 + k, -0.29 + k * 0.6, d * 0.52 * z], dim(SKIN, 0.75)) }
    K.swell(b, [[-0.6, -0.2, 0.13, d * 0.7], [-0.36, -0.09, 0.1, d * 0.95], [-0.15, 0.0, 0.066, d * 0.9]], dress, { n: 4, folds: 0.75, cap: 'start' }); K.swell(b, [[-0.17, -0.01, 0.07, d * 0.92], [-0.02, 0.075, 0.095, d], [0.06, 0.12, 0.04, d * 0.7]], dress, { n: 3, folds: 0.9, cap: false })
    head(b, 0.12, 0.225, 0.07, d * 0.95, { hair: HAIR[1] }); limb2(b, [[0.0, 0.11, d * 0.95], [0.17, 0.05, d * 1.05], [0.34, 0.08, d]], 0.032, SKIN)
    for (let i = 0; i < 6; i++) { const a = (i * tau) / 6, c = a + tau / 6, P = (t, r) => [0.44 + cos(t) * r, 0.09 + sin(t) * r, d * 0.9]; b.quad(P(a, 0.11), P(c, 0.11), P(c, 0.065), P(a, 0.065), i % 2 ? LEAF : dim(LEAF, 0.7)) }
  }, 0, [dir * s, s, s])
}
const wreath = (b, x, y, r, z, k = 1) => { if (b.level === 2) for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, c = a + tau / 8, P = (t, q) => [x + cos(t) * q, y + sin(t) * q * k, z]; b.quad(P(a, r), P(c, r), P(c, r * 0.62), P(a, r * 0.62), i % 2 ? LEAF : dim(LEAF, 0.7)) } }
function horn(b, x, y, r, z, dir = 1) { // a round horn, from the lips under the arm and over the head
  if (b.level < 2) return
  const P = (i) => { const a = -0.1 - i * 0.92; return [x + dir * cos(a) * r, y + sin(a) * r, z] }; for (let i = 0; i < 5; i++) b.limb(P(i), P(i + 1), 0.016 + i * 0.008, 0.024 + i * 0.008, S.gilt, 3, i === 4)
}
function arcade(b, x0, x1, y0, y1, n, c = CREAM, { z = 0.05, dark = dim(OLD, 0.7) } = {}) { // a building far behind: a wall with n arches
  slab(b, (x0 + x1) / 2, y0, x1 - x0, y1 - y0, z, c, b.level < 2 ? 'f' : 'flrt'); const w = (x1 - x0) / n, r = w * 0.32, k = b.level < 2 ? 0 : 5, q = z + (b.level < 2 ? 0.03 : 0.012)
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w, y = y1 - r - w * 0.2; b.quad([x - r, y0, q], [x + r, y0, q], [x + r, y, q], [x - r, y, q], dark); for (let j = 0; j < k; j++) { const a = (j * pi) / k, e = a + pi / k; b.tri([x, y, q], [x + cos(a) * r, y + sin(a) * r, q], [x + cos(e) * r, y + sin(e) * r, q], dark) } }
  if (b.level === 2) slab(b, (x0 + x1) / 2, y1 - 0.05, x1 - x0 + 0.06, 0.07, z + 0.05, PALE, 'ftd')
}

// ============================================================================================== Hadrian's round reliefs: radius 1, feet at y = -0.6
const HUNT = 0.94, wreathed = (i) => ({ hair: HAIR[i % 3] })
const hunter = (i, o = {}) => ({ cloth: [LINEN, CREAM, LINEN][i % 3], over: [C.red, TEAL, OCHRE][i % 3], cloak: [C.red, TEAL, OCHRE][i % 3], ...wreathed(i), ...o })
const halo = (b, x, y, r = 0.17) => { if (b.level === 2) b.at(x, y, 0.1, () => b.lathe([[r, 0, 0.8], [0, 0.02]], 9, S.gilt), 0, 1, pi / 2) }
const G = -0.6
const statue = (b, x, y, s, o) => man(b, x, y, s, { skin: PALE, hair: WARM, deep: 0.17, stride: 0.4, ...o }) // a marble god on a base
const TONDI = {
  departure(b) { // out through an arched gate, a horse led up on the left
    { const x = 0.24, r = 0.4, n = b.level < 2 ? 3 : 8, y = 0.22; for (const e of [-1, 1]) slab(b, x + e * (r + 0.06), G, 0.11, y - G, 0.07, PALE, 'flr'); for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = a + pi / n, P = (t, q, z) => [x + cos(t) * q, y + sin(t) * q, z]; b.quad(P(a, r + 0.12, 0.07), P(c, r + 0.12, 0.07), P(c, r, 0.07), P(a, r, 0.07), i % 2 ? PALE : TRIM); if (b.level === 2) b.quad(P(a, r, 0.07), P(c, r, 0.07), P(c, r, 0.01), P(a, r, 0.01), WARM) } }
    tree(b, -0.64, G, 1.1, { crowns: [[0.04, 1, 0.15], [-0.04, 0.8, 0.12], [0.18, 0.88, 0.12]] })
    nag(b, -0.12, G, 0.6, { dir: -1, coat: 0xa8672f, deep: 0.13 }); man(b, -0.66, G, 0.94, { ...hunter(1), cloak: 0, deep: 0.17, arm: [[0.1, 0.64], [0.2, 0.76]] })
    man(b, 0.12, G, 1.08, { ...EMP, dress: 'tunic', cloth: PURPLE, over: S.gilt, front: true, stride: 0.9, arm: [[-0.2, 0.64], [-0.28, 0.76]] }); man(b, 0.56, G, 1.0, { ...hunter(0), dir: -1, front: true, arm: [[0.17, 0.62], [0.13, 0.78]] })
    if (b.level === 2) b.limb([0.4, G, 0.24], [0.4, 0.66, 0.22], 0.016, 0.014, WOOD, 3, false)
  },
  silvanus(b) { // the wood god: naked, on a pillar under a pine
    slab(b, -0.42, G, 0.2, 0.62, 0.13, PALE, 'flrt'); statue(b, -0.42, 0.02, 0.62, { dress: 'bare', beard: true, arm: [[0.12, 0.64], [0.2, 0.8]] })
    tree(b, -0.1, G, 1.36, { crowns: [[-0.08, 0.99, 0.15], [0.14, 0.93, 0.14], [0.02, 0.8, 0.1]] }); altar(b, -0.1, G, 0.42)
    man(b, -0.7, G, 0.9, hunter(2, { cloak: 0, front: true })); man(b, 0.24, G, 1.08, { ...EMP, dress: 'tunic', dir: -1, front: true, arm: [[0.17, 0.64], [0.27, 0.74]] }); man(b, 0.64, G, 0.98, { ...hunter(0), dir: -1 })
  },
  bear(b) { // two riders, spears down, the bear running before them
    nag(b, 0.2, 0.02, 0.52, { run: true, coat: dim(CREAM, 0.7), rider: { ...hunter(1) } }); nag(b, -0.22, -0.32, 0.68, { run: true, coat: LINEN, spear: 1, rider: { ...EMP, arm: [[-0.2, 1.3], [0.08, 1.24]] } }); beast(b, 'bear', 0.28, G, 0.76)
    tree(b, -0.7, -0.3, 0.9, { crowns: [[0.12, 0.98, 0.12], [-0.03, 0.74, 0.09]] })
  },
  diana(b) { // the huntress on a pillar between two trees
    for (const e of [-1, 1]) tree(b, e * 0.24, G, 1.3, { crowns: [[e * 0.06, 0.98, 0.14], [e * 0.18, 0.84, 0.12]] }); slab(b, 0, G, 0.24, 0.66, 0.16, PALE, 'flrt'); slab(b, 0, G + 0.62, 0.32, 0.07, 0.2, TRIM); statue(b, 0, 0.09, 0.62, { cloth: PALE, over: WARM, arm: [[-0.14, 0.72], [-0.1, 0.92]], arm2: [[0.17, 0.7], [0.28, 0.72]] })
    if (b.level === 2) for (let i = 0; i < 4; i++) { const P = (t) => [0.16 + cos(t) * 0.1, 0.54 + sin(t) * 0.2, 0.15], a = -1.4 + i * 0.7; b.limb(P(a), P(a + 0.7), 0.012, 0.012, S.gilt, 3, false) }
    man(b, -0.7, G, 0.92, hunter(1, { cloak: 0, front: true })); man(b, -0.38, G, 1.0, hunter(0, { arm: [[0.1, 0.63], [0.2, 0.7]] })); man(b, 0.38, G, 1.08, { ...EMP, dress: 'toga', cloth: PURPLE, over: PURPLE, cloak: 0, hat: 'veil', dir: -1, arm: [[0.14, 0.62], [0.27, 0.66]] }); man(b, 0.7, G, 0.92, { ...hunter(2), dir: -1, cloak: 0 })
  },
  boar(b) { // three riders above, the great boar below
    nag(b, -0.56, 0.02, 0.4, { run: true, front: true, coat: 0x6f4526, deep: 0.12, rider: { ...hunter(0) } }); nag(b, -0.3, 0.0, 0.48, { run: true, coat: 0x9a6a3c, deep: 0.16, rider: { ...hunter(2) } }); halo(b, 0.24, 0.68); nag(b, 0.2, -0.12, 0.58, { run: true, coat: LINEN, spear: 1, rider: { ...EMP, arm: [[-0.2, 1.36], [0.04, 1.3]] } }); beast(b, 'boar', 0.02, G, 0.94)
    tree(b, -0.74, -0.45, 1.0, { crowns: [[0.22, 1.16, 0.12], [0, 0.72, 0.09]] })
  },
  apollo(b) { // the god with his lyre before two laurels
    for (const e of [-1, 1]) tree(b, e * 0.2, -0.1, 0.85, { crowns: [[e * 0.1, 0.98, 0.15], [e * 0.26, 0.84, 0.13]] }); slab(b, 0, G, 0.46, 0.5, 0.12, PALE, 'flrt'); statue(b, 0, -0.1, 0.84, { dress: 'long', cloth: PALE, front: true, arm: [[0.18, 0.62], [0.12, 0.6]] })
    if (b.level === 2) { slab(b, 0.14, 0.36, 0.17, 0.06, 0.2, S.gilt); for (const e of [-1, 1]) b.limb([0.14 + e * 0.06, 0.4, 0.18], [0.14 + e * 0.09, 0.66, 0.18], 0.018, 0.012, S.gilt, 3) }
    altar(b, 0, G, 0.36); halo(b, -0.36, 0.38); man(b, -0.4, G, 1.06, { ...EMP, dress: 'toga', cloth: PURPLE, over: PURPLE, cloak: 0, arm: [[0.13, 0.62], [0.27, 0.62]] }); man(b, -0.72, G, 0.92, hunter(1, { cloak: 0, front: true })); nag(b, 0.36, G, 0.6, { front: true, coat: 0xa8672f, deep: 0.13 }); man(b, 0.42, G, 1.02, { ...hunter(0), dir: -1, front: true })
  },
  lion(b) { // the hunt is over: five men stand over the dead lion
    const y = -0.44; beast(b, 'lion', -0.02, -0.74, 0.9, { deep: 0.2 }); slab(b, 0, y - 0.05, 1.6, 0.05, 0.12, TRIM, 'ftd')
    man(b, -0.64, y, 0.86, hunter(2, { cloak: 0, front: true })); halo(b, -0.28, 0.5); man(b, -0.32, y, 1.0, { ...EMP, dress: 'tunic', cloth: PURPLE, front: true, arm: [[0.18, 0.64], [0.2, 0.8]] }); man(b, 0.04, y, 0.95, hunter(1, { stride: 0.4 })); nag(b, 0.32, y, 0.58, { front: true, coat: 0xa8672f, deep: 0.13 }); man(b, 0.36, y, 0.98, { ...hunter(0), dir: -1, stride: 0.4, front: true })
    if (b.level === 2) b.limb([-0.12, y, 0.24], [-0.12, 0.72, 0.2], 0.016, 0.014, WOOD, 3, false)
    tree(b, 0.2, y, 1.12, { deep: 0.07, crowns: [[0.12, 1.0, 0.14], [-0.12, 1.06, 0.12]] })
  },
  hercules(b) { // the god sits on a rock with club and lion skin, clear of the emperor's head
    b.level < 2 ? slab(b, 0.38, G, 0.24, 0.9, 0.08, TRIM) : K.swell(b, [[0.36, G, 0.13, 0.08], [0.4, -0.1, 0.1, 0.09], [0.37, 0.22, 0.17, 0.12], [0.37, 0.31, 0.21, 0.17]], WARM, { n: 3, folds: 0.86 }); b.quad([0.16, 0.31, 0], [0.16, 0.31, 0.17], [0.58, 0.31, 0.17], [0.58, 0.31, 0], TRIM)
    man(b, 0.4, 0.31, 0.5, { dir: -1, sit: true, dress: 'bare', cloth: S.gilt, skin: S.gilt, legs: S.gilt, over: 0x9a6a3c, beard: true, hair: OCHRE, arm: [[0.2, 0.66], [0.3, 0.8]] }); if (b.level === 2) b.limb([0.52, 0.34, 0.16], [0.58, 0.62, 0.16], 0.018, 0.04, WOOD, 4)
    altar(b, 0.12, G, 0.44); halo(b, -0.2, 0.36); man(b, -0.24, G, 1.06, { ...EMP, dress: 'toga', cloth: PURPLE, over: PURPLE, cloak: 0, arm: [[0.14, 0.6], [0.26, 0.56]] }); man(b, -0.5, G, 0.98, hunter(0, { stride: 0.4 })); man(b, -0.74, G, 0.9, hunter(1, { cloak: 0, stride: 0.4, front: true })); man(b, 0.6, G, 0.94, { ...hunter(2), dir: -1, front: true, deep: 0.22, arm: [[0.17, 0.62], [0.24, 0.68]] })
  },
}
const TILT = [0.07, 0.9, 0.93] // a scene is drawn a little smaller and higher than its frame, so that feet and crowns stay inside
function tondo(b, x, y, r, scene, ground = OLD, strip = false) {
  b.at(x, y, 0, () => {
    const n = b.level === 2 ? 17 : 8, [up, w, h] = strip === null ? [0, 1, 1] : TILT
    b.at(0, 0, 0, () => { b.lathe([[1.04, 0], [0.9, 0.13]], n, PALE); b.lathe([[0.99, 0.022], [0, 0.022]], n, ground) }, 0, 1, pi / 2)
    b.at(0, up, 0.025, () => thin(scene), 0, [w, h, b.level < 2 ? 0.5 : 1])
    if (strip) { const y = G * h + up, k = 0.13, z = 0.13, W = (v) => sqrt(0.85 - v * v); b.quad([-W(y - k), y - k, z], [W(y - k), y - k, z], [W(y), y, z], [-W(y), y, z], TRIM); b.quad([-W(y), y, z], [W(y), y, z], [W(y), y, 0], [-W(y), y, 0], PALE) }
  }, 0, r)
}

// ============================================================================================== the attic's oblong panels, about AD 176: 2 wide (x -1 to 1), 3.2 high
const P0 = 1.62, soldier = (i, o = {}) => ({ dress: 'armour', cloth: C.red, over: i % 2 ? STEEL : S.gilt, hat: 'helmet', metal: i % 2 ? S.gilt : STEEL, stride: 0.5, deep: 0.17, ...o }), wild = (i, o = {}) => ({ cloth: [OCHRE, 0x7f9a6a, 0xb06a3c][i % 3], legs: CREAM, over: 0x5a3420, beard: true, hair: HAIR[i % 2], stride: 0.5, deep: 0.17, ...o }), citizen = (i, o = {}) => ({ dress: 'toga', cloth: [LINEN, CREAM][i % 2], over: [CREAM, LINEN][i % 2], hair: HAIR[i % 3], deep: 0.17, ...o })
const EM2 = { ...EMP, deep: 0.18, stride: 0.5 }
const PANELS = [
  (b) => { // S1 the Romans give a tribe its king
    arcade(b, -0.96, 0.96, 0, 3.1, 2); for (const x of [-0.45, 0.42]) banner(b, x, 0.5, 2.75, 0.42, C.red, 0.12); behind(b, -0.84, 0.62, P0, citizen(1)); slab(b, -0.68, 0, 0.56, 0.62, 0.22, TRIM); man(b, -0.62, 0.62, P0, { ...EM2, tilt: 0.1, arm: [[0.14, 0.62], [0.3, 0.6]] })
    behind(b, 0.0, 0, P0 * 0.98, wild(1, { dir: -1 })); behind(b, 0.5, 0, P0 * 1.02, wild(0, { dir: -1 }))
    man(b, -0.2, 0, P0 * 0.94, wild(0, { dir: -1, tilt: 0.12, stride: 0.8, arm: [[0.12, 0.64], [0.2, 0.76]] })); man(b, 0.24, 0, P0, wild(1, { dir: -1, front: true, cloak: 0x9c4a30 })); man(b, 0.7, 0, P0 * 0.95, wild(2, { dir: -1, stride: 1, front: true, arm: [[0.19, 0.66], [0.06, 0.58]] })) },
  (b) => { // S2 prisoners before the emperor
    tree(b, 0.62, 0, 2.86, { crowns: [[0.08, 1, 0.22], [-0.24, 0.92, 0.18]] }); for (const [x, c] of [[-0.5, C.red], [-0.05, OCHRE]]) banner(b, x, 0.4, 2.95, 0.4, c, 0.1); behind(b, -0.86, 0.42, P0 * 0.98, soldier(0)); slab(b, -0.62, 0, 0.7, 0.42, 0.24, TRIM); man(b, -0.6, 0.42, P0, { ...EM2, arm: [[0.13, 0.6], [0.24, 0.52]] })
    behind(b, 0.2, 0, P0, soldier(0, { dir: -1 })); behind(b, 0.6, 0, P0, soldier(1, { dir: -1 }))
    man(b, 0.04, 0, P0 * 0.92, wild(0, { dir: -1, tilt: 0.38, stride: 0.9, arm: [[0.12, 0.6], [0.0, 0.52]] })); man(b, 0.8, 0, P0 * 0.95, wild(1, { dir: -1, tilt: 0.16, front: true, arm: [[0.17, 0.62], [0.04, 0.54]] })); man(b, 0.44, 0, P0, soldier(1, { dir: -1, deep: 0.23, stride: 1.2, front: true, arm: [[0.2, 0.68], [0.3, 0.62]], arm2: [[-0.2, 0.68], [-0.26, 0.6]] })); shieldOval(b, 0.3, 0.86, 0.17, 0.34, 0.27, C.wine, 0.2) },
  (b) => { // S3 the emperor speaks to his soldiers
    for (const x of [-0.6, 0.06]) ensign(b, x, 0, 3.0, 0.1); behind(b, 0.86, 0.56, P0 * 0.95, citizen(1, { dir: -1, beard: true })); slab(b, 0.62, 0, 0.72, 0.56, 0.24, TRIM); man(b, 0.52, 0.56, P0, { ...EM2, dir: -1, front: true, stride: 0.8, arm: [[0.19, 0.74], [0.33, 0.88]] })
    behind(b, -0.58, 0, P0 * 1.06, soldier(1)); behind(b, 0.14, 0, P0 * 1.02, soldier(0)); for (const [i, x] of [-0.78, -0.38, 0.0].entries()) man(b, x, 0, P0 * (0.95 + (i % 2) * 0.04), soldier(i, { front: i !== 1, step: i === 2 ? -1 : 1, stride: i === 1 ? 0.8 : 0.55 })); shieldOval(b, -0.84, 0.62, 0.14, 0.3, 0.26, C.wine) },
  (b) => { // S4 the sacrifice of pig, sheep and bull
    for (const x of [0.1, 0.56]) { banner(b, x, 0, 2.6, 0.4, C.red, 0.1); wreath(b, x, 2.79, 0.2, 0.1) } ensign(b, -0.4, 0, 3.0, 0.1)
    beast(b, 'bull', 0.16, 0.12, 1.22, { dir: -1, deep: 0.14 }); behind(b, 0.44, 0, P0 * 1.02, soldier(0, { dir: -1 })); man(b, -0.8, 0, P0 * 0.78, citizen(0, { dress: 'tunic', cloth: LINEN, over: OCHRE, front: true })); man(b, 0.76, 0, P0 * 1.0, soldier(1, { dir: -1, front: true, tilt: 0.1, arm: [[0.18, 0.84], [0.1, 1.0]] })); if (b.level === 2) { b.limb([0.6, 1.2, 0.24], [0.52, 2.0, 0.2], 0.022, 0.018, WOOD, 3, false); b.tri([0.54, 1.86, 0.22], [0.52, 2.02, 0.22], [0.36, 1.98, 0.22], STEEL) } // the man with the axe
    man(b, 0.08, 0, P0, { ...EM2, dress: 'toga', cloth: PURPLE, over: PURPLE, cloak: 0, hat: 'veil', deep: 0.24, tilt: 0.08, arm: [[0.13, 0.6], [0.25, 0.56]] })
    altar(b, 0.48, 0, 0.72, 0.2); beast(b, 'pig', 0.5, 0, 0.6, { deep: 0.36 }); beast(b, 'ram', -0.4, 0, 0.6, { deep: 0.3 }) },
  (b) => { // N1 the emperor comes home between Mars and Roma
    { slab(b, -0.58, 0, 0.74, 2.1, 0.04, CREAM, 'fr'); for (let i = 0; i < 4; i++) slab(b, -0.88 + i * 0.2, 2.1, 0.07, 0.52, 0.09, PALE, 'flr'); slab(b, -0.58, 2.1, 0.74, 0.52, 0.03, dim(CREAM, 0.75), 'f'); slab(b, -0.58, 2.62, 0.78, 0.08, 0.12, TRIM); b.tri([-0.96, 2.7, 0.1], [-0.2, 2.7, 0.1], [-0.58, 3.0, 0.1], PALE) } arcade(b, 0.52, 0.98, 0, 2.8, 1)
    behind(b, -0.36, 0, P0 * 0.98, { cloth: LINEN }); behind(b, 0.26, 0, P0 * 0.98, { cloth: CREAM, hat: 'veil', over: CREAM, dir: -1 })
    man(b, -0.7, 0, P0, soldier(0, { front: true, beard: true })); man(b, -0.06, 0, P0, { ...EM2, stride: 0.9, tilt: 0.05, arm: [[0.14, 0.62], [0.26, 0.56]] }); shieldOval(b, 0.86, 0.72, 0.13, 0.42, 0.12, C.wine); man(b, 0.58, 0, P0 * 1.02, { dir: -1, cloth: LINEN, over: S.gilt, cloak: C.red, hat: 'helmet', deep: 0.18, front: true, stride: 0.8, arm: [[0.18, 0.62], [0.27, 0.56]] }); nike(b, 0.2, 1.86, 0.52, { dir: -1, ground: 0.2 }) },
  (b) => { // N2 the emperor sets out; the Flaminian road lies at the gate, a wheel by her
    arcade(b, -0.94, 0.36, 0, 2.85, 2); banner(b, 0.6, 0, 2.8, 0.42, C.red, 0.1); behind(b, -0.48, 0, P0 * 0.98, { cloth: CREAM, beard: true }); man(b, -0.74, 0, P0, citizen(0, { beard: true, front: true })); nag(b, 0.62, 0.3, 1.02, { front: true, dir: -1, coat: 0xa8672f, deep: 0.12 }); man(b, 0.34, 0.1, P0, soldier(1, { dir: -1, front: true, cloak: C.red })); behind(b, 0.84, 0.1, P0 * 0.98, soldier(0, { dir: -1 })); man(b, -0.22, 0, P0, { ...EM2, stride: 0.9, arm: [[0.13, 0.6], [0.24, 0.52]] })
    if (b.level < 2) return b.quad([0.1, 0, 0.26], [0.9, 0, 0.26], [0.8, 0.5, 0.26], [0.5, 0.4, 0.26], TEAL)
    K.swell(b, [[-0.06, 0.05, 0.03, 0.2], [0.08, 0.08, 0.045, 0.24]], SKIN, { n: 2 }); K.swell(b, [[0.02, 0.07, 0.06, 0.24], [0.42, 0.14, 0.13, 0.32], [0.66, 0.16, 0.15, 0.34]], TEAL, { n: 4, folds: 0.78 }); K.swell(b, [[0.66, 0.18, 0.13, 0.32], [0.66, 0.46, 0.13, 0.32], [0.65, 0.58, 0.05, 0.24]], SKIN, { n: 3 }); b.at(0, 0, 0.1, () => b.at(1.24, 0, 0, () => head(b, 0.62, 0.7, 0.11, 0.18, { hair: HAIR[1] }), 0, [-1, 1, 1])); limb2(b, [[0.56, 0.5, 0.32], [0.34, 0.48, 0.36], [0.12, 0.66, 0.36]], 0.045, SKIN); b.at(0.82, 0.18, 0.3, () => b.lathe([[0.15, 0], [0.15, 0.05], [0, 0.07]], 8, [WOOD, OCHRE]), 0, 1, pi / 2) },
  (b) => { // N3 gifts of money: the emperor above, the people below
    slab(b, 0, 2.95, 1.9, 0.14, 0.16, TRIM); for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) slab(b, x, 1.27, 0.07, 1.68, 0.08, PALE, 'flr'); slab(b, 0, 0, 1.94, 1.18, 0.05, CREAM, 'ft'); slab(b, 0, 1.18, 1.94, 0.09, 0.24, TRIM)
    man(b, -0.36, 1.27, 1.42, citizen(0, { dir: 1, beard: true, deep: 0.12 })); man(b, 0.34, 1.27, 1.42, citizen(1, { dir: -1, deep: 0.12 })); man(b, -0.76, 1.27, 1.12, { cloth: OCHRE, front: true, deep: 0.17, tilt: 0.1 }); man(b, 0.76, 1.27, 1.26, citizen(2, { dir: -1, beard: true, front: true }))
    slab(b, 0.04, 1.27, 0.32, 0.5, 0.15, S.gilt, 'flr'); man(b, 0.02, 1.27, 1.34, { ...EM2, sit: true, dress: 'toga', cloth: PURPLE, over: PURPLE, dir: -1, arm: [[0.16, 0.6], [0.36, 0.54]] })
    man(b, -0.72, 0, 1.12, { cloth: TEAL, over: OCHRE, deep: 0.17, front: true, stride: 0.8, arm: [[0.17, 0.84], [0.24, 1.0]] }); man(b, -0.36, 0, 0.64, { cloth: C.red, stride: 0.4 }); man(b, -0.06, 0, 1.12, citizen(1, { beard: true, front: true })); man(b, 0.36, 0, 1.08, { dress: 'long', cloth: OCHRE, over: OCHRE, cloak: C.red, deep: 0.17, front: true, dir: -1, arm: [[0.17, 0.62], [0.04, 0.58]] }); man(b, 0.76, 0, 1.1, { cloth: C.wine, over: OCHRE, dir: -1, deep: 0.17, stride: 0.6, arm: [[0.12, 0.84], [0.2, 1.0]] }) },
  (b) => { // N4 mercy: a beaten chief, held up by a boy, before the seated emperor
    for (const x of [0.12, 0.44, 0.76]) ensign(b, x, 0, 3.05, 0.1); banner(b, -0.28, 0.86, 3.0, 0.36, C.red, 0.1); slab(b, -0.52, 0, 0.92, 0.86, 0.26, TRIM); man(b, -0.82, 0.86, P0 * 0.94, soldier(0, { front: true, deep: 0.14 })); slab(b, -0.52, 0.86, 0.36, 0.5, 0.18, S.gilt, 'flr'); man(b, -0.5, 0.86, 1.4, { ...EM2, sit: true, tilt: 0.1, arm: [[0.16, 0.62], [0.34, 0.58]] })
    man(b, 0.16, 0, P0 * 0.97, soldier(1, { dir: -1, front: true })); behind(b, 0.44, 0, P0 * 1.02, soldier(0, { dir: -1 })); man(b, 0.8, 0, P0 * 0.97, soldier(0, { dir: -1 })); man(b, 0.48, 0, P0 * 0.94, wild(0, { dir: -1, deep: 0.24, tilt: 0.28, stride: 1, cloak: 0x9c4a30, arm: [[0.14, 0.62], [0.28, 0.66]] })); man(b, 0.76, 0, P0 * 0.72, wild(2, { dir: -1, beard: false, deep: 0.3, tilt: 0.12, arm: [[0.13, 0.7], [0.24, 0.8]] })) },
]
const FAR = [[-0.6, 0.6, PURPLE, 0.35, OCHRE], [-0.6, 0.45, PURPLE, 0.4, C.wine], [0.55, 0.55, PURPLE, -0.4, S.gilt], [0.08, 0, PURPLE, 0.6, CREAM], [-0.06, 0, PURPLE, 0.6, C.red], [-0.3, 0, PURPLE, 0.55, 0xa8672f], [0, 1.27, PURPLE, 0.2, CREAM], [-0.5, 0.86, PURPLE, 0.5, OCHRE]] // the two blocks of colour that stand for each panel far away: x and foot of the emperor, x and colour of the others
function oblong(b, x, y, w, h, scene, blocks) { // frame, sunk ground, scene
  const t = 0.13, d = 0.12, m = flat; b.at(x, y, 0, () => {
    pane(b, m, -w / 2, w / 2, 0, h, b.level ? 0.03 : 0.1, OLD); if (b.level < 1) { const [u, v, c, o, g] = blocks, k = w / 2; pane(b, m, u * k - 0.24, u * k + 0.24, v, v + 1.55, 0.14, c); pane(b, m, o * k - 0.42, o * k + 0.42, 0, 1.5, 0.14, g); return }
    for (const [a, c, e, f] of [[-w / 2 - t, w / 2 + t, h, h + t], [-w / 2 - t, w / 2 + t, -t, 0], [-w / 2 - t, -w / 2, 0, h], [w / 2, w / 2 + t, 0, h]]) b.box((a + c) / 2, e, d / 2, c - a, f - e, d, TRIM, b.level < 2 ? 'f' : c - a > f - e ? 'ftd' : 'flr')
    b.at(0, 0, 0.03, () => thin(scene), 0, [(w / 2) * 0.93, h / 3.2, b.level < 2 ? 0.5 : 1])
  })
}

// ============================================================================================== Trajan's battle: 4.4 wide (x -2.2 to 2.2), 3 high
const ROMAN = (i) => soldier(i, { deep: 0.15 })
const BATTLE = [
  (b) => { // the emperor, Constantine's head on Trajan's body, rides the Dacians down
    for (const [i, x] of [-1.98, -1.5].entries()) thin(() => man(b, x, 0.75, 1.75, ROMAN(i))); for (const [i, x] of [0.35, 1.58].entries()) { thin(() => man(b, x, 1.0, 1.7, ROMAN(i + 1))); b.limb([x - 0.5, 2.1, 0.1], [x + 0.5, 2.8, 0.1], 0.02, 0.02, WOOD, 3, false) }
    nag(b, 1.2, 0.35, 1.04, { run: true, coat: 0x8a5a34, deep: 0.17 }); man(b, 1.7, 0.05, 1.75, wild(2, { dir: -1, deep: 0.24, front: true, stride: 1, arm: [[0.18, 0.86], [0.26, 1.0]] })); man(b, 1.04, 0.05, 1.6, wild(0, { dir: -1, deep: 0.26, tilt: 0.3, stride: 1.1, step: -1, arm: [[0.14, 0.72], [0.27, 0.84]] }))
    nag(b, -0.62, 0.36, 1.42, { run: true, coat: LINEN, deep: 0.27, spear: 1, rider: { ...EMP, arm: [[-0.22, 1.34], [0.06, 1.24]] } }); fallen(b, -0.62, 0, 1.25, { deep: 0.24 }); lying(b, 0.7, 0, 1.3, { dir: -1, cloth: 0x7f9a6a, deep: 0.24 }); man(b, -1.8, 0, 1.75, soldier(1, { deep: 0.24, stride: 1, arm: [[0.12, 0.62], [0.24, 0.72]] })) },
  (b) => { // Victory crowns the emperor, Courage walks beside him; on the right a Dacian begs for his life before a rearing horse
    for (const x of [-1.6, -1.2]) b.limb([x, 1.4, 0.08], [x + 0.25, 2.9, 0.08], 0.02, 0.02, WOOD, 3, false); banner(b, -0.5, 1.2, 2.9, 0.45, C.red, 0.08); man(b, -1.94, 0.1, 1.9, ROMAN(1))
    man(b, -1.5, 0, 2.02, { dress: 'long', cloth: OCHRE, over: C.red, cloak: C.red, hat: 'helmet', deep: 0.24, arm: [[0.13, 0.6], [0.2, 0.5]] }); man(b, -0.94, 0, 2.06, { ...EMP, deep: 0.26, dir: -1, front: true, stride: 0.8, arm: [[0.18, 0.62], [0.12, 0.48]] })
    nag(b, 1.38, 1.0, 0.86, { run: true, coat: 0x8a5a34, deep: 0.14, rider: soldier(1) }); nag(b, 0.72, 0.5, 1.2, { run: true, coat: CREAM, deep: 0.22, spear: 0, rider: soldier(0, { arm: [[-0.24, 1.42], [-0.06, 1.62]] }) })
    b.at(-0.16, 1.42, 0, () => K.reliefWing(b, S.gilt, { d: 0.024, from: 1.4, to: -0.4, n: 6 }), 0, 1.0); man(b, -0.28, 0.12, 1.92, { dress: 'long', cloth: LINEN, over: CREAM, deep: 0.3, dir: -1, arm: [[0.14, 0.9], [0.26, 1.08]] }); wreath(b, -0.9, 2.3, 0.19, 0.28, 0.65)
    kneel(b, 1.7, 0, 1.5, { dir: -1, cloth: 0xb06a3c, deep: 0.24 }); lying(b, 0.62, 0, 1.4, { cloth: 0x7f9a6a, deep: 0.24 }) },
  (b) => { // west end: bound prisoners brought in, riders from the right
    for (const x of [-1.6, -0.9, -0.2]) b.limb([x, 1.4, 0.08], [x + 0.7, 2.95, 0.08], 0.022, 0.022, WOOD, 3, false); behind(b, -1.55, 0, 2.2, soldier(0)); behind(b, -0.92, 0, 2.2, soldier(1)); man(b, -1.88, 0, 2.05, soldier(1, { deep: 0.2, front: true })); man(b, -1.24, 0, 2.02, wild(0, { deep: 0.2, front: true, arm: [[0.17, 0.6], [0.03, 0.5]], arm2: [[-0.17, 0.6], [0.0, 0.5]] })); man(b, -0.6, 0, 2.02, wild(1, { dir: -1, deep: 0.2, front: true, tilt: 0.06, arm: [[0.17, 0.6], [0.03, 0.5]], arm2: [[-0.17, 0.6], [0.0, 0.5]] }))
    nag(b, 1.2, 0.62, 1.04, { dir: -1, run: true, coat: 0x8a5a34, deep: 0.14, rider: soldier(1) }); nag(b, 0.86, 0.42, 1.22, { dir: -1, run: true, coat: CREAM, deep: 0.23, rider: soldier(0, { arm: [[-0.24, 1.42], [-0.06, 1.6]] }) }); shieldOval(b, 0.98, 1.5, 0.24, 0.42, 0.34, C.wine, 0.3); fallen(b, 0.7, 0, 1.3, { dir: -1, deep: 0.22 }) },
  (b) => { // east end: a cavalry charge to the right, horn players between, Dacians going down under it
    man(b, -1.86, 0, 2.0, wild(0, { deep: 0.18, front: true, tilt: -0.1, stride: 1 })); for (const [i, x] of [-0.2, 0.34].entries()) { man(b, x, 0.9, 1.6, ROMAN(i)); horn(b, x + 0.04, 2.36, 0.3, 0.16) }
    nag(b, 1.12, 0.5, 1.12, { run: true, coat: 0x8a5a34, deep: 0.17, rider: soldier(1, { arm: [[-0.24, 1.42], [-0.06, 1.6]] }) }); nag(b, -0.78, 0.5, 1.16, { run: true, coat: LINEN, deep: 0.23, rider: soldier(0, { arm: [[-0.24, 1.42], [-0.06, 1.62]] }) }); shieldOval(b, -0.56, 1.56, 0.24, 0.42, 0.32, C.wine, -0.3); kneel(b, -1.02, 0, 1.3, { cloth: OCHRE, deep: 0.22 }); shieldOval(b, -0.5, 0.42, 0.22, 0.38, 0.22, 0x5f7f86, 0.2); fallen(b, 0.3, 0, 1.2, { cloth: 0x7f9a6a, deep: 0.22 }); lying(b, 1.44, 0, 1.3, { dir: -1, cloth: 0xb06a3c, deep: 0.22 }) },
]

// ============================================================================================== Constantine's own frieze: 1 high, x along the wall. Short people in rows.
const T4 = [LINEN, OCHRE, CREAM, C.red, LINEN, TEAL], row = (b, x0, x1, n, y, s, fn = () => ({})) => { for (let i = 0; i < n; i++) stub(b, x0 + ((x1 - x0) * (i + 0.5)) / n, y, s, { cloth: T4[i % 6], hair: HAIR[i % 3], ...fn(i) }) }
const trooper = (i) => ({ hat: 'helmet', crest: i % 2 ? STEEL : S.gilt, cloth: i % 2 ? C.red : OCHRE })
const disc = (b, x, y, r, z, c = C.wine) => shieldOval(b, x, y, r, r, z, c)
const FRIEZE = {
  verona(b, w) { // the siege: round shields against a wall
    const h = w / 2; nag(b, -h + 0.42, 0.02, 0.5, { coat: CREAM, deep: 0.25 }); stub(b, -h + 1.04, 0.02, 0.84, { cloth: PURPLE }); nike(b, -h + 1.3, 0.79, 0.27, { dir: -1, ground: 0.5 }); row(b, -h + 1.42, h - 2.15, 4, 0.02, 0.7, trooper); for (let i = 0; i < 4; i++) disc(b, -h + 1.58 + i * 0.46, 0.34, 0.2, 0.2, i % 2 ? C.wine : 0x5f7f86)
    slab(b, h - 1.02, 0, 1.9, 0.52, 0.1, CREAM, 'flrt'); for (const x of [h - 1.85, h - 1.02, h - 0.2]) { slab(b, x, 0, 0.3, 0.66, 0.16, TRIM, 'flrt'); if (b.level === 2) pane(b, flat, x - 0.05, x + 0.05, 0.36, 0.5, 0.172, 0x4a2c20) }
    if (b.level === 2) for (const y of [0.17, 0.34]) for (const x of [h - 1.44, h - 0.61]) pane(b, flat, x - 0.25, x + 0.25, y - 0.012, y + 0.012, 0.112, dim(CREAM, 0.6)); row(b, h - 1.75, h - 0.3, 4, 0.36, 0.56, (i) => ({ ...trooper(i), arm: i % 2 ? 1 : -1, deep: 0.12 })) },
  milvian(b, w) { // the battle at the bridge: Maxentius' men drown in the Tiber
    const h = w / 2, n = b.level < 2 ? 2 : 12; row(b, -h, -h + 1.2, 3, 0.16, 0.76, trooper); disc(b, -h + 0.25, 0.46, 0.17, 0.2); stub(b, -h + 1.45, 0.16, 0.8, { cloth: PURPLE, arm: 1 }); nike(b, -h + 1.85, 0.79, 0.25, { dir: -1, ground: 0.4 })
    for (const [i, x] of [-0.62, 0.1, 0.82].entries()) nag(b, x, 0.12, 0.4, { dir: i % 2 ? -1 : 1, run: true, coat: [0x8a5a34, CREAM, 0xa8672f][i], deep: 0.24, rider: { cloth: OCHRE, over: STEEL, hat: 'helmet', metal: S.gilt } })
    for (let i = 0; i < n; i++) { const a = -h + (w * i) / n, c = a + w / n, y = 0.2, q = 0.14; b.quad([a, 0, 0.2], [c, 0, 0.2], [c, y, q], [a, y, q], i % 2 ? SEA : dim(SEA, 1.2)); if (b.level === 2) b.tri([a, y, q], [c, y, q], [(a + c) / 2, y + 0.08, q * 0.8], LINEN) }
    if (b.level === 2) for (const [i, x] of [-0.95, -0.25, 0.45, 1.2].entries()) { b.at(x, 0.24, 0.1, () => head(b, 0, 0, 0.085, 0.14, { hat: 'helmet', metal: S.gilt })); b.limb([x - 0.14, 0.16, 0.18], [x - 0.24, 0.42, 0.18], 0.028, 0.024, SKIN, 3, true) } row(b, h - 1.2, h, 3, 0.16, 0.76, trooper); disc(b, h - 0.6, 0.46, 0.17, 0.2) },
  speech(b, w) { // the speech from the platform in the Forum, old emperors' statues at its ends, everyone facing you
    const h = w / 2; arcade(b, -h + 0.05, -1.05, 0.55, 0.97, 4, CREAM, { dark: dim(NEW, 0.7), z: 0.04 }); arcade(b, 1.05, h - 0.05, 0.55, 0.97, 4, CREAM, { dark: dim(NEW, 0.7), z: 0.04 }); slab(b, 0, 0, 2.0, 0.24, 0.26, TRIM)
    if (b.level === 2) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const x = e * (0.5 + i * 0.32); for (const k of [-1, 1]) b.quad([x - 0.12, 0.05 + (k > 0 ? 0 : 0.13), 0.272], [x - 0.09, 0.04 + (k > 0 ? 0 : 0.13), 0.272], [x + 0.12, 0.19 - (k > 0 ? 0 : 0.13), 0.272], [x + 0.09, 0.2 - (k > 0 ? 0 : 0.13), 0.272], dim(TRIM, 0.55)) }
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.34; slab(b, x, 0.24, 0.05, 0.52, 0.05, PALE, 'flr'); slab(b, x, 0.76, 0.09, 0.03, 0.07, PALE, 'ftlr'); if (b.level === 2) K.swell(b, [[x, 0.79, 0.034, 0.05], [x, 0.89, 0.034, 0.06], [x, 0.91, 0.014, 0.04], [x, 0.95, 0.018, 0.05]], S.gilt, { n: 2, cap: 'end' }) } // the five columns with statues that stood behind the platform
    row(b, -0.74, 0.74, 6, 0.24, 0.5, (i) => ({ long: true, cloth: i % 2 ? CREAM : LINEN, deep: 0.16 })); stub(b, 0, 0.24, 0.6, { long: true, cloth: PURPLE, arm: 1, deep: 0.3 }); for (const e of [-1, 1]) { const x = e * 0.88; slab(b, x, 0.24, 0.24, 0.16, 0.16, WARM, 'flrt'); K.swell(b, [[x, 0.26, 0.09, 0.24], [x, 0.44, 0.1, 0.26]], PALE, { n: 3, folds: 0.8 }); stub(b, x, 0.38, 0.52, { cloth: PALE, skin: PALE, hair: WARM, long: true }); if (b.level === 2) b.limb([x + e * 0.13, 0.26, 0.2], [x + e * 0.13, 0.92, 0.16], 0.012, 0.012, S.gilt, 3, false) } // two old emperors, seated
    row(b, -h + 0.05, -1.08, 5, 0, 0.72, (i) => ({ arm: i % 2 ? 1 : 0 })); row(b, 1.08, h - 0.05, 5, 0, 0.72, (i) => ({ arm: i % 2 ? 0 : -1 })) },
  money(b, w) { // money for the people: he sits in the middle, clerks count in their boxes, the crowd reaches up
    const h = w / 2; for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const x = e * (1.12 + i * 0.98); slab(b, x, 0.5, 0.9, 0.05, 0.16, TRIM); for (const k of [-1, 1]) slab(b, x + k * 0.43, 0.55, 0.05, 0.4, 0.12, TRIM, 'flr'); for (const k of [-1, 1]) stub(b, x + k * 0.21, 0.55, 0.38, { cloth: k > 0 ? CREAM : C.red, long: true, deep: 0.15, hair: HAIR[k + 1] }); slab(b, x, 0.55, 0.16, 0.11, 0.15, OCHRE, 'ft') }
    slab(b, 0, 0, 0.94, 0.32, 0.18, TRIM); stub(b, 0, 0.32, 0.62, { cloth: PURPLE, long: true, arm: 1, deep: 0.3 }); for (const e of [-1, 1]) stub(b, e * 0.36, 0.32, 0.54, { long: true, cloth: e > 0 ? LINEN : CREAM })
    for (const e of [-1, 1]) row(b, e < 0 ? -h : 0.5, e < 0 ? -0.5 : h, 6, 0, 0.46, (i) => ({ arm: i % 3 === 2 ? 0 : -e, long: i % 3 === 0 })) },
  milan(b, w) { // west end: the army marches out, wagon, horses and a camel
    const h = w / 2; wagon(b, -h + 0.42, 0, 0); nag(b, -h + 1.35, 0, 0.5, { coat: CREAM, deep: 0.22 }); nag(b, -0.95, 0, 0.5, { coat: 0x8a5a34, deep: 0.24, rider: { cloth: C.red } }); camel(b, 0.2, 0, 0.56); row(b, 0.8, h, 5, 0, 0.78, trooper); disc(b, h - 1.1, 0.34, 0.2, 0.2) },
  entry(b, w) { // east end: Constantine rides into Rome in a wagon, his horsemen before him
    const h = w / 2; wagon(b, -h + 0.5, 0, 1); for (const [i, x] of [-h + 1.4, -0.75].entries()) nag(b, x, 0, 0.5, { coat: i ? LINEN : CREAM, deep: 0.24 }); for (const [i, x] of [0.15, 0.95].entries()) nag(b, x, 0, 0.47, { coat: [0x8a5a34, 0xa8672f][i], deep: 0.24, rider: { cloth: C.red, over: STEEL, hat: 'helmet' } }); if (b.level === 2) banner(b, -0.3, 0.3, 0.94, 0.24, C.red, 0.08); row(b, 1.5, h, 4, 0, 0.78, trooper) },
}
function wagon(b, x, y, lord) { slab(b, x, y + 0.2, 0.74, 0.22, 0.26, WOOD); stub(b, x - 0.05, y + 0.28, 0.62, { cloth: lord ? PURPLE : LINEN, long: true }); if (!lord) stub(b, x + 0.24, y + 0.28, 0.52, { cloth: OCHRE, long: true }); for (const q of [-0.22, 0.24]) disc(b, x + q, y + 0.14, 0.14, 0.26, OCHRE) }
function camel(b, x, y, s) { const c = 0xc99a5c; if (b.level < 2) return nag(b, x, y, s, { coat: c }); b.at(x, y, 0, () => { const d = 0.36; for (const q of [-0.4, -0.22, 0.28, 0.42]) K.swell(b, [[q, 0, 0.04, d * 0.6], [q, 0.6, 0.07, d * 0.8]], q % 0.4 ? dim(c, 0.8) : c, { n: 2, cap: false }); K.swell(b, [[-0.5, 0.72, 0.12, d * 0.8], [-0.05, 0.84, 0.26, d], [0.45, 0.76, 0.14, d * 0.9]], c, { n: 4 }); K.swell(b, [[-0.2, 1.0, 0.1, d * 0.7], [-0.02, 1.2, 0.09, d * 0.6], [0.12, 1.0, 0.1, d * 0.7]], dim(c, 0.9), { n: 3 }); K.swell(b, [[0.4, 0.74, 0.11, d * 0.8], [0.66, 0.72, 0.08, d * 0.8], [0.78, 1.16, 0.06, d * 0.7]], c, { n: 3 }); K.swell(b, [[0.72, 1.2, 0.07, d * 0.7], [1.0, 1.12, 0.05, d * 0.5]], c, { n: 3 }) }, 0, s) }
// The Sun climbs out of the sea, the Moon goes down into it: radius 1.
const heaven = (sun) => (b) => {
  const y = -0.62; for (let i = 0; i < (b.level < 2 ? 1 : 8); i++) { const n = b.level < 2 ? 1 : 8, a = -0.64 + (1.28 * i) / n, c = a + 1.28 / n; b.quad([a, -0.86 + 0.24 * abs(a) ** 2, 0.1], [c, -0.86 + 0.24 * abs(c) ** 2, 0.1], [c, y + (i % 2 ? 0 : 0.1), 0.06], [a, y + (i % 2 ? 0.1 : 0), 0.06], i % 2 ? SEA : dim(SEA, 1.2)) }
  b.at(0, 0, 0, () => { const k = sun ? 4 : 2; for (let i = 0; i < k; i++) { const j = k - 1 - i; nag(b, 0.08 + j * 0.07, -0.42 + j * 0.1, 0.5, { run: true, front: i < k - 1, coat: dim(sun ? LINEN : CREAM, 0.6 + (0.4 * (i + 1)) / k), deep: 0.12 + i * 0.05 }) }
    man(b, -0.46, -0.42, 0.98, { dress: 'long', cloth: sun ? S.gilt : LINEN, over: sun ? C.red : TEAL, cloak: sun ? C.red : TEAL, hair: 0xb5762c, arm: [[0.14, 0.7], [0.27, 0.8]], deep: 0.24 }); slab(b, -0.44, -0.56, 0.44, 0.34, 0.3, S.gilt); disc(b, -0.44, -0.52, 0.17, 0.31, OCHRE)
    if (b.level === 2) { if (sun) for (let i = 0; i < 7; i++) { const a = 0.15 + i * 0.48, P = (r, o) => [-0.43 + cos(a + o) * r, 0.5 + sin(a + o) * r, 0.1]; b.tri(P(0.11, -0.2), P(0.27, 0), P(0.11, 0.2), S.gilt) } else for (const e of [-1, 1]) b.tri([-0.43 + e * 0.02, 0.62, 0.16], [-0.43 + e * 0.16, 0.76, 0.12], [-0.43 + e * 0.07, 0.6, 0.16], LINEN); nike(b, 0.3, sun ? 0.56 : 0.6, 0.3, { dress: CREAM, ground: 0.3 }) } }, 0, 1, 0, sun ? 0.22 : -0.22)
}
// A river god resting in the corner over a side arch. Origin: the arch's centre at its spring, 1 = the outer radius of its face; the right-hand one.
function river(b) { // he lies along the curve, bare to the waist, one elbow on the jar his water runs from, a reed in the other hand
  const d = 0.1
  if (b.level < 2) { b.quad([0.63, 0.92, d], [0.8, 0.78, d], [0.88, 0.88, d], [0.7, 1.06, d], SKIN); b.quad([0.8, 0.78, d], [0.93, 0.5, d], [1.0, 0.52, d], [0.9, 0.88, d], TEAL); b.quad([0.58, 1.03, d], [0.68, 1.03, d], [0.67, 1.13, d], [0.59, 1.13, d], 0x9f8f76); return }
  K.swell(b, [[0.962, 0.34, 0.017, d * 0.5], [0.935, 0.52, 0.026, d * 0.65], [0.88, 0.7, 0.045, d * 0.8]], dim(SKIN, 0.85), { n: 2, cap: false }); b.quad([0.945, 0.29, d * 0.5], [0.99, 0.25, d * 0.5], [0.99, 0.35, d * 0.55], [0.945, 0.36, d * 0.55], dim(SKIN, 0.68)) // the straight leg
  K.swell(b, [[0.975, 0.5, 0.018, d * 0.8], [0.968, 0.66, 0.027, d * 1.05], [0.955, 0.78, 0.034, d * 1.1]], SKIN, { n: 2, cap: 'end' }); b.quad([0.94, 0.46, d * 0.82], [1.0, 0.45, d * 0.82], [0.997, 0.51, d * 0.9], [0.955, 0.52, d * 0.9], dim(SKIN, 0.72)) // the bent one, its foot
  K.swell(b, [[0.955, 0.74, 0.042, d * 1.15], [0.87, 0.79, 0.066, d * 1.2], [0.79, 0.84, 0.066, d * 1.1]], TEAL, { n: 4, folds: 0.74 }); b.quad([0.85, 0.66, d * 0.7], [0.91, 0.58, d * 0.7], [0.93, 0.74, d * 1.15], [0.82, 0.78, d * 1.15], dim(TEAL, 0.75)) // cloth over hips and thigh
  K.swell(b, [[0.81, 0.82, 0.056, d], [0.72, 0.94, 0.07, d * 1.1], [0.66, 1.01, 0.026, d * 0.75]], SKIN, { n: 4, cap: false }); b.at(0, 0, 0, () => head(b, -0.635, 1.075, 0.046, d, { beard: true, hair: 0x9aa39a, skin: SKIN }), 0, [-1, 1, 1])
  K.swell(b, [[0.585, 0.94, 0.034, d * 0.8], [0.51, 0.965, 0.05, d], [0.455, 0.97, 0.024, d * 0.8], [0.43, 0.97, 0.034, d * 0.85]], OCHRE, { n: 3 }); b.quad([0.43, 0.94, d * 0.6], [0.43, 0.995, d * 0.6], [0.37, 1.0, 0.03], [0.36, 0.955, 0.03], SEA) // the jar, on its side, and its water
  limb2(b, [[0.68, 0.965, d * 0.95], [0.565, 0.985, d * 1.25], [0.5, 1.055, d * 1.2]], 0.024, SKIN); limb2(b, [[0.755, 0.95, d * 0.95], [0.83, 0.95, d * 1.2], [0.885, 0.87, d * 1.3]], 0.024, SKIN); b.limb([0.87, 0.84, d * 1.3], [0.93, 1.13, d * 0.9], 0.009, 0.007, LEAF, 3, false); b.quad([0.905, 1.02, d * 1.1], [0.925, 1.02, d * 1.1], [0.96, 1.15, d * 0.9], [0.92, 1.16, d * 0.9], LEAF)
}

// Victory over the middle bay, flying in with a trophy, a captured helmet and shield on a pole. Origin: the arch's centre at its spring, 1 = the outer radius of its face; the right-hand one.
function victory(b) {
  const d = 0.075, low = b.level < 2; b.at(0.75, 0.86, 0, () => K.reliefWing(b, S.gilt, { d: 0.007, from: 0.75, to: -0.55, n: low ? 3 : 6 }), 0, 0.31); b.at(0.68, 0.94, 0, () => K.reliefWing(b, S.gilt, { d: 0.005, from: 1.1, to: 0.5, n: 3 }), 0, 0.14)
  K.swell(b, [[0.995, 0.3, 0.018, d * 0.55], [0.96, 0.42, 0.026, d * 0.6]], SKIN, { n: 2 }); b.quad([0.965, 0.25, d * 0.6], [1.0, 0.23, d * 0.6], [1.008, 0.31, d * 0.62], [0.975, 0.33, d * 0.66], dim(SKIN, 0.72)); K.swell(b, [[0.98, 0.38, 0.055, d * 0.7], [0.92, 0.55, 0.06, d * 0.95], [0.82, 0.7, 0.062, d], [0.76, 0.78, 0.048, d * 0.9]], LINEN, { n: 5, folds: 0.76, cap: 'start' }); K.swell(b, [[0.78, 0.755, 0.048, d * 0.9], [0.695, 0.87, 0.06, d], [0.66, 0.92, 0.022, d * 0.7]], CREAM, { n: 4, folds: 0.88, cap: false })
  b.at(0, 0, 0, () => head(b, -0.635, 0.972, 0.04, d, { hair: 0x8a5628 }), 0, [-1, 1, 1]); b.limb([0.8, 0.8, d * 0.9], [0.4, 0.985, d * 0.9], 0.009, 0.009, WOOD, 3, false); if (!low) { limb2(b, [[0.68, 0.87, d], [0.6, 0.84, d * 1.2], [0.53, 0.925, d * 1.1]], 0.02, SKIN); limb2(b, [[0.72, 0.85, d], [0.75, 0.77, d * 1.2], [0.72, 0.835, d * 1.2]], 0.02, SKIN) }
  K.swell(b, [[0.47, 0.945, 0.028, d * 0.8], [0.41, 0.978, 0.045, d * 1.05], [0.36, 1.0, 0.02, d * 0.8]], C.red, { n: 3 }); K.swell(b, [[0.35, 0.985, 0.03, d * 0.8], [0.31, 1.01, 0.022, d * 0.7]], S.gilt, { n: 3 }); shieldOval(b, 0.42, 0.945, 0.035, 0.05, d * 1.05, TEAL, -0.5)
}
// ============================================================================================== the arch
const ress = (X, Z, w, Zc) => { const h = [[-X, Z], ...[-D.cols[1], -D.cols[0], ...D.cols].flatMap((c) => [[c - w, Z], [c - w, Zc], [c + w, Zc], [c + w, Z]]), [X, Z]]; return [...h, ...turned(h)] } // the plan of a beam that steps forward over every column
const BEAM = ress(D.X + 0.04, D.Z + 0.05, 0.5, D.colZ + 0.42), ATTIC = ress(D.attX, D.attZ, 0.62, D.attZ + 0.32)
function piers(b) {
  const L = b.level, bed = D.podium, o = D.plinth, jamb = (x, yaw, y1, holes = []) => skin(b, faceTo(x, 0, yaw), -D.Z, D.Z, 0, y1, WALL, { holes, du: L === 2 ? 3.45 : 9, dv: L === 2 ? 1.4 : 9, vary: L === 2 ? 0.035 : 0 })
  for (const s of [-1, 1]) {
    for (const [x0, x1] of [[D.half, D.a], [D.b, D.X]]) {
      const p = s > 0 ? rect(x0, x1, D.Z) : rect(-x1, -x0, D.Z)
      around(b, p, L === 2 ? [[o, 0], [o, D.base - 0.04], [0.06, D.base + 0.04, 0.85], [0, D.base + 0.2]] : [[o, 0], [o, D.base], [0, D.base + 0.18]], [TRIM, PALE, TRIM])
      around(b, p, L === 2 ? [[0, bed - 0.42, 0.7], [0.05, bed - 0.34], [0.12, bed - 0.2, 0.8], [0.12, bed - 0.05], [0, bed]] : [[0, bed - 0.38, 0.7], [0.12, bed - 0.2], [0, bed]], TRIM)
    }
    // jambs: middle passage (with room for the relief), side passage, both walls; and the end of the arch
    const r = D.relief; jamb(s * D.half, (-s * pi) / 2, D.spring, [[-r.z, r.z, r.y0, r.y1]]); jamb(s * D.a, (s * pi) / 2, D.sspring, L === 2 ? NICHES : []); jamb(s * D.b, (-s * pi) / 2, D.sspring, L === 2 ? NICHES : [])
    // what the arches spring from
    const h = D.half, R = h + 0.72, turn = (q) => (s > 0 ? q : turned(q)), y = D.impost, q = D.simpost, prof = (y, k) => (L === 2 ? [[0, y, 0.7], [0.06 * k, y + 0.1], [0.06 * k, y + 0.24, 0.8], [0.24 * k, y + 0.42], [0.24 * k, y + 0.56], [0, y + 0.62]] : [[0, y, 0.7], [0.22 * k, y + 0.35], [0.22 * k, y + 0.55], [0, y + 0.62]]), col = [TRIM, PALE, TRIM, PALE, TRIM]
    around(b, turn([[R, -D.Z], [h, -D.Z], [h, D.Z], [R, D.Z]]), prof(y, 1), col, { open: true })
    const low = prof(0, 0.7).map(([o, v, k]) => [o, q + (v * 0.45) / 0.62, k])
    around(b, turn([[R, D.Z], [D.a, D.Z], [D.a, -D.Z], [R, -D.Z]]), low, col, { open: true }); around(b, s > 0 ? rect(D.b, D.X, D.Z) : rect(-D.X, -D.b, D.Z), low, col)
  }
}
const NICHES = [-1.45, 1.45].map((z) => [z - 0.5, z + 0.5, 3.72, 4.78])
function busts(b) { // two portraits on each wall of the side passages, Constantine's time. In the eastern one the Sun, rays, raised hand and globe, faces Constantine in armour with a Victory crowning him; the others are past recognising
  if (b.level < 2) return
  let i = 0; for (const s of [-1, 1]) for (const [x, yaw] of [[D.a, (s * pi) / 2], [D.b, (-s * pi) / 2]]) for (const z of [-1.45, 1.45]) {
    const sun = i === 4, lord = i === 7, k = i++, h = HAIR[k % 3], d = 0.2, dark = 0x3a2218
    on(b, faceTo(s * x, 0, yaw), z, 3.72, 0, () => {
      pane(b, flat, -0.5, 0.5, 0, 1.06, -d, NEW); for (const e of [-1, 1]) b.quad(...((p) => (e > 0 ? p : p.reverse()))([[e * 0.5, 0, 0], [e * 0.5, 1.06, 0], [e * 0.5, 1.06, -d], [e * 0.5, 0, -d]]), WARM); b.quad([-0.5, 0, 0], [0.5, 0, 0], [0.5, 0, -d], [-0.5, 0, -d], TRIM); b.quad([-0.5, 1.06, -d], [0.5, 1.06, -d], [0.5, 1.06, 0], [-0.5, 1.06, 0], dim(TRIM, 0.6))
      for (const e of [-1, 1]) b.box(e * 0.55, 0, 0.03, 0.1, 1.06, 0.06, PALE, 'flr'); b.box(0, -0.1, 0.045, 1.24, 0.1, 0.09, PALE, 'flrtd'); b.box(0, 1.06, 0.045, 1.24, 0.12, 0.09, PALE, 'flrtd')
      b.at(lord ? 0.06 : 0, 0.02, -d, () => {
        const c = sun ? S.gilt : lord ? S.gilt : [LINEN, C.red, TEAL, LINEN, 0, OCHRE, CREAM][k], o = lord ? PURPLE : dim(c, 0.72)
        K.swell(b, [[0, 0, 0.26, 0.2], [0, 0.34, 0.36, 0.25], [0, 0.42, 0.28, 0.23], [0, 0.5, 0.12, 0.2]], c, { n: 4, folds: 0.88 }); b.quad([-0.34, 0.3, 0.13], [-0.1, 0.06, 0.25], [0.2, 0.42, 0.25], [0.04, 0.47, 0.23], o) // the cloak over one shoulder
        K.swell(b, [[0, 0.44, 0.085, 0.19], [0, 0.6, 0.12, 0.27], [0, 0.78, 0.135, 0.28]], SKIN, { n: 4, cap: false }); K.swell(b, [[0, 0.75, 0.155, 0.3], [0, 0.92, 0.09, 0.2]], h, { n: 3, cap: 'end' })
        for (const e of [-1, 1]) b.quad(...((p) => (e > 0 ? p : p.reverse()))([[e * 0.026, 0.68, 0.272], [e * 0.072, 0.68, 0.236], [e * 0.072, 0.712, 0.238], [e * 0.026, 0.716, 0.275]]), dark); b.tri([-0.022, 0.625, 0.27], [0, 0.625, 0.312], [0, 0.71, 0.278], SKIN); b.tri([0, 0.625, 0.312], [0.022, 0.625, 0.27], [0, 0.71, 0.278], dim(SKIN, 0.8)); b.quad([-0.035, 0.588, 0.262], [0.035, 0.588, 0.262], [0.035, 0.6, 0.266], [-0.035, 0.6, 0.266], 0xa85a48)
        if (sun) { for (let r = 0; r < 7; r++) { const a = 0.1 + r * 0.49, P = (q, t) => [cos(a + t) * q, 0.74 + sin(a + t) * q * 0.94, 0.1]; b.tri(P(0.15, -0.19), P(0.3, 0), P(0.15, 0.19), S.gilt) } limb2(b, [[-0.3, 0.32, 0.18], [-0.4, 0.4, 0.24], [-0.38, 0.62, 0.24]], 0.045, SKIN); b.at(0.3, 0.16, 0.24, () => b.lathe([[0, -0.1], [0.09, -0.04], [0.09, 0.05], [0, 0.1]], 6, 0x4c86a6)) }
        if (lord) { K.swell(b, [[-0.12, 0.72, 0.03, 0.3], [0, 0.835, 0.04, 0.32], [0.12, 0.72, 0.03, 0.3]], LEAF, { n: 2 }); thin(() => nike(b, -0.33, 0.84, 0.36, { ground: 0.5 })) }
      })
    })
  }
}
const SIDES = (b, side) => (b.level === 2 ? (side ? 10 : 14) : b.level ? (side ? 6 : 8) : side ? 5 : 7) // one polygon for each bay: its vault, the ring on its face and the wall over it share their corners
function vaults(b) {
  const L = b.level, Z = D.Z
  for (const [x, r, y, nv] of [[0, D.r, D.spring, 6], [-D.mid, D.sr, D.sspring, 4], [D.mid, D.sr, D.sspring, 4]]) {
    const q = K.barrel(r, y), m = (u, v, h) => { const p = q(u, v, h); return [p[0] + x, p[1], p[2]] }, U = pi * r, n = SIDES(b, x), k = L === 2 ? nv : 1
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = -U / 2 + (U * i) / n, c = a + U / n, e = -Z + (2 * Z * j) / k, f = e + (2 * Z) / k; pane(b, m, a, c, e, f, 0, L === 2 ? TRIM : dim(TRIM, 0.9)); if (L === 2) { const p = (c - a) * 0.14, w = (f - e) * 0.12; pane(b, m, a + p, c - p, e + w, f - w, 0.03, x ? dim(TRIM, 0.72) : 0x4a7488) } }
  }
}
function front(b, e) {
  const L = b.level, Z = D.Z, m = M(Z), R = D.r + 0.68, Q = D.sr + 0.42
  const sheet = (map, r, y, wide, foot, top, n) => { const c = NEW, A = (i) => { const a = (pi * i) / n; return [-cos(a) * r, y + sin(a) * r] }; for (const e of [-1, 1]) b.quad(...((p) => (e > 0 ? p : p.reverse()))([map(e * r, foot, 0), map(e * wide, foot, 0), map(e * wide, top, 0), map(e * r, top, 0)]), c); for (let i = 0; i < n; i++) { const p = A(i), q = A(i + 1); b.quad(map(...p, 0), map(...q, 0), map(q[0], top, 0), map(p[0], top, 0), c) } } // the painted wall over an arch
  const ringOf = (map, r, y, [t0, t1], [h0, h1], n) => { const N = n; if (!L) { for (let i = 0; i < N; i++) { const q = (j, k) => { const a = (pi * j) / N; return map(-cos(a) * k, y + sin(a) * k, 0.09) }; b.quad(q(i, r), q(i + 1, r), q(i + 1, r + t0 + t1), q(i, r + t0 + t1), PALE) } return } const q = (a, k, h) => map(-cos(a) * k, y + sin(a) * k, h); for (let i = 0; i < N; i++) { const a = (pi * i) / N, c = (pi * (i + 1)) / N, r1 = r + t0, r2 = r1 + t1; b.quad(q(a, r, 0), q(c, r, 0), q(c, r, h0), q(a, r, h0), dim(TRIM, 0.7)); b.quad(q(a, r, h0), q(c, r, h0), q(c, r1, h0), q(a, r1, h0), TRIM); if (L === 2) b.quad(q(a, r1, h0), q(c, r1, h0), q(c, r1, h1), q(a, r1, h1), dim(PALE, 0.6)); b.quad(q(a, r1, h1), q(c, r1, h1), q(c, r2, h1), q(a, r2, h1), PALE); if (L === 2) b.quad(q(a, r2, h1), q(c, r2, h1), q(c, r2, 0), q(a, r2, 0), dim(PALE, 0.9)) } }
  for (const s of [-1, 1]) {
    const span = (a, c) => (s > 0 ? [a, c] : [-c, -a]), o = { course: 1.36, block: 2.8, vary: 0.04 }, wall = (a, c, y0, y1) => K.ashlar(b, m, ...span(a, c), y0, y1, WALL, o)
    wall(D.half, D.a, 0, D.sspring); wall(D.b, D.X, 0, D.sspring); wall(D.half, D.mid - Q, D.sspring, 8.2); wall(D.mid + Q, D.X, D.sspring, 8.2); wall(R, D.X, 8.2, D.order)
    // side arch: painted corners, two bands of wedge stones, keystone, river gods
    const q = (u, v, h) => m(u + s * D.mid, v, h); sheet(q, D.sr, D.sspring, Q, D.sspring, 8.2, SIDES(b, 1)); ringOf(q, D.sr, D.sspring, [0.2, 0.2], [0.07, 0.12], SIDES(b, 1))
    if (L) { b.quad(q(-0.2, 7.36, 0.24), q(0.2, 7.36, 0.24), q(0.3, 8.16, 0.3), q(-0.3, 8.16, 0.3), PALE); for (const k of [-1, 1]) b.quad(...((p) => (k > 0 ? p : p.reverse()))([q(k * 0.2, 7.36, 0.24), q(k * 0.2, 7.36, 0), q(k * 0.3, 8.16, 0), q(k * 0.3, 8.16, 0.3)]), WARM); b.quad(q(-0.2, 7.36, 0), q(0.2, 7.36, 0), q(0.2, 7.36, 0.24), q(-0.2, 7.36, 0.24), dim(TRIM, 0.6))
      for (const k of [-1, 1]) b.at(s * D.mid, D.sspring, Z, () => thin(() => river(b)), 0, [k * Q, Q, Q]) }
    // Constantine's frieze between its two mouldings, porphyry, Hadrian's rounds
    const [a, c] = span(5.12, 10.58), [f0, f1] = D.band, mid = s * D.pair
    pane(b, m, a, c, f0, f1, 0.03, NEW); pane(b, m, a, c, f1 + 0.12, 11.84, 0.03, FIELD); if (L) for (const [y, h, w] of [[f0 - 0.17, 0.17, 0.3], [f1, 0.12, 0.2], [11.84, 0.07, 0.1]]) K.run(b, m, a, c, L === 2 ? [[0.02, y, 0.7], [w, y + h * 0.6], [w, y + h], [0.02, y + h + 0.01]] : [[0.02, y, 0.7], [w, y + h], [0.02, y + h + 0.01]], TRIM, { step: 9 })
    const west = (s < 0) === (e > 0), which = e > 0 ? (s < 0 ? ['departure', 'silvanus'] : ['bear', 'diana']) : s < 0 ? ['boar', 'apollo'] : ['lion', 'hercules'], long = e > 0 ? (s < 0 ? 'verona' : 'milvian') : s < 0 ? 'speech' : 'money'
    if (L) b.at(mid, f0, Z + 0.03, () => thin(() => FRIEZE[long](b, 5.4)), 0, [1, 1, L < 2 ? 0.5 : 1])
    which.forEach((k, i) => b.at(0, 0, Z + 0.03, () => { const x = mid + (i ? 1 : -1) * D.disc.x; if (!L) { b.at(x, D.disc.y, 0.05, () => { b.lathe([[1.1, 0], [0, 0.02]], 8, PALE); b.lathe([[0.9, 0.05], [0, 0.07]], 6, OLD) }, 0, 1, pi / 2); pane(b, flat, x - 0.4, x + 0.1, D.disc.y - 0.55, D.disc.y + 0.5, 0.16, PURPLE); return } tondo(b, x, D.disc.y, D.disc.r, () => TONDI[k](b), OLD, k !== 'lion') }))
    // the short texts, and Constantine's frieze going on round the corner
    if (L) { K.flatLetters(b, m, (e > 0 ? ['SIC·X', 'SIC·XX'] : ['VOTIS·X', 'VOTIS·XX'])[s < 0 ? 0 : 1], mid, D.vow + 0.05, 0.28, [2.0, 2.4, 2.8, 3.2][(e > 0 ? 0 : 2) + (s < 0 ? 0 : 1)], { color: 0x8a4f22, h: L === 2 ? 0.04 : 0.02, thick: 0.17 }); const [a, c] = span(11.52, D.X); pane(b, m, a, c, f0, f1, 0.03, NEW); b.at(0, f0, Z + 0.03, () => thin(() => row(b, a + 0.1, c - 0.1, 2, 0, 0.8, trooper))) }
  }
  // middle arch
  sheet(m, D.r, D.spring, R, 8.2, D.order, SIDES(b, 0)); ringOf(m, D.r, D.spring, [0.26, 0.38], [0.06, 0.13], SIDES(b, 0))
  if (!L) return
  b.quad(m(-0.3, 11.4, 0.3), m(0.3, 11.4, 0.3), m(0.42, D.order, 0.42), m(-0.42, D.order, 0.42), PALE); for (const k of [-1, 1]) b.quad(...((p) => (k > 0 ? p : p.reverse()))([m(k * 0.3, 11.4, 0.3), m(k * 0.3, 11.4, 0), m(k * 0.42, D.order, 0), m(k * 0.42, D.order, 0.42)]), WARM); b.quad(m(-0.3, 11.4, 0), m(0.3, 11.4, 0), m(0.3, 11.4, 0.3), m(-0.3, 11.4, 0.3), dim(TRIM, 0.6))
  if (L === 2) b.at(0, 11.5, Z + 0.34, () => man(b, 0, 0, 0.78, { ...(e > 0 ? { dress: 'long', cloth: LINEN, hat: 'helmet' } : { dress: 'armour', cloth: C.red, over: S.gilt, hat: 'helmet' }), deep: 0.16, stride: 0.3 }))
  for (const s of [-1, 1]) b.at(0, D.spring + 0.06, Z + 0.01, () => victory(b), 0, [s * R, R, R])
}
function orders(b, e) { // pedestals, columns, flat pilasters, prisoners on the beam's corners
  const L = b.level, bed = D.podium, w = D.ped, F = D.pedZ, wh = PALE
  for (const [i, x] of [-D.cols[1], -D.cols[0], ...D.cols].entries()) {
    const p = [[x - w, D.Z], [x - w, F], [x + w, F], [x + w, D.Z]], f = D.foot
    if (!L) { b.box(x, 0, (D.Z + F) / 2, 2 * w + 0.2, bed, F - D.Z + 0.1, TRIM, 'flr'); b.at(x, bed, D.colZ, () => b.lathe([[0.62, 0], [0.4, 7.9], [0.72, 8.8]], 3, [S.giallo, wh], 0, 1.5 * pi, -0.75 * pi)); b.box(x, D.attic, D.statueZ - 0.25, 1.1, 1.4, 1.3, S.cipollino, 'flr'); b.at(x, D.dado, D.statueZ, () => { b.lathe([[0.5, 0], [0.4, 1.3], [0.52, 2.0], [0.14, 2.36]], 2, [S.pavonazzetto, dim(0xb98a9c, 0.95), dim(0xb98a9c, 0.95)], -pi / 2, pi / 2); b.lathe([[0.2, 2.3], [0.22, 2.6], [0, 2.9]], 2, wh, -pi / 2, pi / 2) }); continue }
    around(b, p, L === 2 ? [[f, 0], [f, D.base - 0.04], [f - 0.05, D.base, 0.85], [0.17, D.base + 0.1], [0.12, D.base + 0.24, 0.8], [0.05, D.base + 0.32], [0, D.base + 0.42]] : [[f, 0], [f, D.base], [0, D.base + 0.4]], [TRIM, PALE, TRIM, PALE, TRIM, PALE], { open: true })
    around(b, p, [[0, D.base + 0.42], [0, bed - 0.44]], WARM, { open: true }); around(b, p, L === 2 ? [[0, bed - 0.44, 0.7], [0.05, bed - 0.38], [0.18, bed - 0.22, 0.8], [0.2, bed - 0.06], [0.14, bed]] : [[0, bed - 0.44, 0.7], [0.2, bed - 0.2], [0.14, bed]], TRIM, { open: true })
    b.quad([x - w - 0.14, bed, F + 0.14], [x + w + 0.14, bed, F + 0.14], [x + w + 0.14, bed, D.Z], [x - w - 0.14, bed, D.Z], TRIM)
    if (L === 2) pedestal(b, x, i, e)
    b.at(x, bed, D.colZ, () => K.column(b, { h: D.order - bed, r: D.colR, base: 0.56, cap: 0.97, shaft: S.giallo, white: wh, sides: 8 })); b.at(x, bed, D.Z - 0.02, () => K.pilaster(b, { w: 0.86, h: D.order - bed, out: 0.25, shaft: S.giallo, white: wh, base: 0.5, cap: 0.97, flutes: 0 }))
    // the prisoner on his green base
    const y = D.attic, zz = D.statueZ, k = D.dado - y; b.box(x, y, zz - 0.18, 1.12, k - 0.14, 1.2, S.cipollino, 'flr'); b.box(x, y + k - 0.14, zz - 0.18, 1.24, 0.14, 1.32, PALE, 'flrtd'); if (L === 2) b.box(x, y, zz - 0.18, 1.24, 0.14, 1.32, PALE, 'flrt')
    b.at(x, D.dado, zz, () => { if (L === 2) K.dacian(b, { stone: wh, tunic: S.pavonazzetto, cloak: dim(0xb98a9c, 1), trousers: S.pavonazzetto, hair: dim(S.luna, 0.66), fine: 0.5, cap: (i + (e > 0 ? 0 : 1)) % 3 !== 1, left: i % 2 === 0, turn: [0.3, -0.25, 0.25, -0.3][i], head: 1.12 }); else { b.lathe([[0.2, 0], [0.13, 0.5], [0.17, 0.72], [0.05, 0.84]], 5, [S.pavonazzetto, dim(0xb98a9c, 1), S.pavonazzetto], -pi / 2, pi / 2); b.quad([-0.07, 0.8, 0.1], [0.07, 0.8, 0.1], [0.06, 1, 0.08], [-0.06, 1, 0.08], wh); b.quad([-0.2, 0.4, 0.17], [0.2, 0.4, 0.17], [0.2, 0.52, 0.18], [-0.2, 0.52, 0.18], dim(0xb98a9c, 0.7)) } }, 0, D.statue)
  }
}
function pedestal(b, x, i, e) { // Victory in front, prisoners and guards on the sides: Constantine's time, but larger figures than the frieze
  const y = D.base + 0.44, w = D.ped, h = 1.58, z = D.pedZ, writes = i % 2 === (e > 0 ? 0 : 1); b.box(x, y - 0.02, z + 0.05, 2 * w, 0.05, 0.1, TRIM, 'ft')
  b.at(x, y, z, () => { pane(b, flat, -w + 0.07, w - 0.07, 0.03, h + 0.05, 0.03, NEW); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const q = [[0.04 + k * 0.045, 1.12 + k * 0.1, 0.05], [0.12 + k * 0.075, 1.3 + k * 0.045, 0.06], [0.2 + k * 0.085, 0.74 + k * 0.03, 0.045 + k * 0.006], [0.13 + k * 0.085, 0.5 + k * 0.07, 0.045 + k * 0.006]].map(([u, v, w]) => [s * u, v, w + (3 - k) * 0.012]); b.quad(...(s > 0 ? q.reverse() : q), k % 2 ? S.gilt : dim(S.gilt, 0.8)) } // folded wings, the long feathers hanging down
    if (writes) { man(b, -0.08, 0.03, h * 0.97, { dress: 'long', cloth: LINEN, over: CREAM, deep: 0.12, arm: [[0.1, 0.62], [0.2, 0.62]] }); slab(b, 0.35, 0.03, 0.2, 0.08, 0.16, STEEL, 'flrt'); slab(b, 0.35, 0.11, 0.1, 0.92, 0.13, STEEL, 'flrt'); shieldOval(b, 0.35, 0.94, 0.2, 0.28, 0.13, S.gilt) }
    else { man(b, 0.05, 0.03, h * 0.97, { dress: 'long', cloth: LINEN, over: CREAM, deep: 0.12, arm: [[0.13, 0.64], [0.22, 0.78]] }); b.quad([0.38, 0.9, 0.18], [0.43, 0.9, 0.18], [0.52, 1.5, 0.1], [0.4, 1.46, 0.1], LEAF); man(b, -0.37, 0.03, 0.72, wild(i, { dir: 1, deep: 0.2, stride: 0.3 })) } })
  for (const s of [-1, 1]) b.at(x + s * w, y, (D.Z + z) / 2 + 0.1, () => { const l = 0.66; pane(b, flat, -l, l, 0.03, h + 0.05, 0.03, NEW); thin(() => { man(b, -s * 0.28, 0.03, h, wild(i + (s > 0 ? 1 : 0), { dir: s, deep: 0.13, stride: 0.4, arm: [[-0.1, 0.6], [0.08, 0.5]] })); man(b, s * 0.28, 0.03, h, soldier(i, { dir: -s, deep: 0.13, stride: 0.4, arm: [[0.12, 0.62], [0.24, 0.66]] })) }) }, (s * pi) / 2)
}
function end(b, e) { // e = 1 east (the Sun), -1 west (the Moon)
  const L = b.level, m = M(D.X), Z = D.Z, [f0, f1] = D.band
  K.ashlar(b, m, -Z, Z, 0, D.order, WALL, { course: 1.36, block: 2.8, vary: 0.04 }); pane(b, m, -Z, Z, f0, f1, 0.03, NEW)
  if (!L) { b.at(0, 10.75, D.X + 0.05, () => { b.lathe([[1.1, 0], [0, 0.02]], 6, PALE); b.lathe([[0.88, 0.05], [0, 0.07]], 5, NEW) }, 0, 1, pi / 2); return }
  for (const [y, h, w] of [[f0 - 0.14, 0.14, 0.24], [f1, 0.12, 0.18]]) around(b, [[-Z, 11.5], [-Z, D.X], [Z, D.X], [Z, 11.5]], [[0.02, y, 0.7], [w, y + h * 0.6], [w, y + h], [0.02, y + h + 0.01]], TRIM, { open: true }) // round the corners to the outer columns
  b.at(0, f0, D.X + 0.03, () => thin(() => FRIEZE[e > 0 ? 'entry' : 'milan'](b, 2 * Z - 0.1)), 0, [1, 1, L < 2 ? 0.5 : 1]); K.framed(b, m, -1.35, 1.35, 9.5, 11.95, TRIM, FIELD, { t: 0.12, h: 0.03 }); b.at(0, 0, D.X + 0.055, () => tondo(b, 0, 10.72, 1.08, () => heaven(e > 0)(b), NEW, null))
  for (const u of [-0.95, 0.95]) K.framed(b, m, u - 0.52, u + 0.52, 6.05, 7.7, PALE, e < 0 && u > 0 ? 0x5a3826 : WALL, { t: 0.13, h: 0.05 }) // on the west one of the two is the door to the stairs
}
function beams(b) {
  const L = b.level, a = D.order, f = D.frieze, c = D.cornice, t = D.attic
  around(b, BEAM, L === 2 ? [[0, a, 0.8], [0, a + 0.3], [0.05, a + 0.31, 0.75], [0.05, a + 0.66], [0.17, f - 0.05], [0, f], [0, c, 0.85]] : L ? [[0, a, 0.8], [0.06, a + 0.7], [0.15, f], [0, f], [0, c, 0.85]] : [[0, a, 0.85], [0.02, f, 1], [0, c, 0.85]], L === 2 ? [PALE, TRIM, PALE, TRIM, TRIM, GREEN] : L ? [PALE, TRIM, TRIM, GREEN] : [TRIM, GREEN])
  around(b, BEAM, L === 2 ? [[0, c, 0.8], [0.12, c + 0.12], [0.18, c + 0.28, 0.8], [0.18, c + 0.46, 0.6], [0.56, c + 0.48, 0.65], [0.56, c + 0.64], [0.68, t - 0.03], [0.64, t]] : L ? [[0, c, 0.75], [0.17, c + 0.28], [0.17, c + 0.46, 0.6], [0.58, c + 0.48, 0.65], [0.66, t]] : [[0, c, 0.7], [0.62, t]], L === 2 ? [TRIM, PALE, WARM, WARM, PALE, TRIM, TRIM] : L ? [TRIM, PALE, WARM, PALE] : PALE)
  if (!L) { const w = D.X + 0.66, z = D.Z + 0.67; b.quad([-w, t, z], [w, t, z], [w, t, -z], [-w, t, -z], WARM); for (const s of [1, -1]) for (const x of [-D.cols[1], -D.cols[0], ...D.cols]) { const q = [[x - 1.1, t, s * z], [x + 1.1, t, s * z], [x + 1.1, t, s * 5.5], [x - 1.1, t, s * 5.5]], d = [[x - 0.5, a, s * 3.5], [x + 0.5, a, s * 3.5], [x + 0.5, a, s * 4.92], [x - 0.5, a, s * 4.92]]; b.quad(...(s > 0 ? q.reverse() : q), WARM); b.quad(...(s > 0 ? d : d.reverse()), dim(TRIM, 0.6)) } return }
  lid(b, BEAM, a, dim(PALE, 0.8), { down: true }); lid(b, BEAM, t, WARM, { o: L === 2 ? 0.64 : 0.66 })
  if (L === 2) BEAM.forEach((p, i) => { const q = BEAM[(i + 1) % BEAM.length], l = hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.6) return; const n = max(1, round(l / 1.0)), nm = faceTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], q[0] - p[0])); for (let k = 0; k < n; k++) { const u = ((k + 0.5) / n - 0.5) * l, w = 0.09, y = c + 0.3, Y = c + 0.468; b.quad(nm(u - w, y, 0.36), nm(u + w, y, 0.36), nm(u + w, Y, 0.52), nm(u - w, Y, 0.52), PALE); b.quad(nm(u - w, y, 0.18), nm(u + w, y, 0.18), nm(u + w, y, 0.36), nm(u - w, y, 0.36), dim(PALE, 0.55)); b.quad(nm(u + w, y, 0.36), nm(u + w, y, 0.18), nm(u + w, Y, 0.18), nm(u + w, Y, 0.52), dim(PALE, 0.75)); b.quad(nm(u - w, y, 0.18), nm(u - w, y, 0.36), nm(u - w, Y, 0.52), nm(u - w, Y, 0.18), dim(PALE, 0.75)) } })
}
const TEXT = [['IMP·CAES·FL·CONSTANTINO·MAXIMO', 6.9], ['P·F·AVGVSTO·S·P·Q·R', 5.6], ['QVOD·INSTINCTV·DIVINITATIS·MENTIS', 7], ['MAGNITVDINE·CVM·EXERCITV·SVO', 7], ['TAM·DE·TYRANNO·QVAM·DE·OMNI·EIVS', 7], ['FACTIONE·VNO·TEMPORE·IVSTIS', 7], ['REMPVBLICAM·VLTVS·EST·ARMIS', 7], ['ARCVM·TRIVMPHIS·INSIGNEM·DICAVIT', 7]]
function attic(b) {
  const L = b.level, t = D.attic, d = D.dado, e = D.eaves, T = D.lid
  if (!L) { const p = rect(-D.attX, D.attX, D.attZ + 0.05); around(b, p, [[0.2, t], [0, d], [0, e], [0.4, T], [0, T], [0, D.top]], [TRIM, WALL, PALE, TRIM, WALL]); lid(b, p, D.top, WARM) }
  else {
    around(b, ATTIC, L === 2 ? [[0.2, t], [0.2, d - 0.26], [0.12, d - 0.16, 0.8], [0, d, 0.85], [0, e], [0.08, e + 0.1, 0.8], [0.08, e + 0.2], [0.3, e + 0.32, 0.7], [0.4, T]] : [[0.2, t], [0.2, d - 0.2], [0, d, 0.85], [0, e], [0.3, e + 0.32, 0.7], [0.4, T]], L === 2 ? [WALL, TRIM, TRIM, WALL, PALE, TRIM, WARM, PALE] : [WALL, TRIM, WALL, TRIM, PALE], { step: L === 2 ? 7 : 99 })
    lid(b, ATTIC, T, WARM, { o: 0.4 }); around(b, ATTIC, [[0.02, T], [0.02, D.top]], TRIM); lid(b, ATTIC, D.top, WALL, { o: 0.02 })
  }
  faces(b, (f) => {
    const m = M(D.attZ), y0 = d + 0.1, x = 3.78
    if (L) pane(b, m, -x - 0.1, x + 0.1, y0 - 0.06, e - 0.06, 0.035, TRIM); pane(b, m, -x, x, y0 + 0.02, e - 0.14, L ? 0.07 : 0.1, 0xf4e2c6)
    if (!L) for (let i = 0; i < 3; i++) pane(b, m, -3.3, 3.3, y0 + 0.4 + i * 1.0, y0 + 0.85 + i * 1.0, 0.135, 0xc99a62)
    else if (L === 1) TEXT.forEach(([s, w], i) => { const u = w / s.length, y = e - 0.5 - i * 0.408; let from = 0; for (let k = 1; k <= s.length; k++) if (k === s.length || s[k] === '·' || k - from >= 3 + ((i + k) % 2)) { const a = from + (s[from] === '·' ? 1 : 0); if (k > a) pane(b, m, -w / 2 + a * u + 0.02, -w / 2 + k * u - 0.05, y + 0.05, y + 0.25, 0.105, mix(0xb06f1c, 0xf4e2c6, 0.25)); from = k } })
    else TEXT.forEach(([s, w], i) => K.flatLetters(b, m, s, 0, e - 0.5 - i * 0.408, 0.3, w, { h: L === 2 ? 0.105 : L ? 0.075 : 0.1, thick: 0.155, color: L ? 0xb06f1c : 0xb0752c }))
    for (const s of [-1, 1]) for (const [i, u] of [-1.29, 1.29].entries()) { const n = (f > 0 ? 0 : 4) + (s < 0 ? 0 : 2) + i; b.at(0, 0, D.attZ, () => oblong(b, s * D.pair + u, d + 0.2, 2.06, 3.2, () => PANELS[n](b), FAR[n])) }
  })
  ends(b, (s) => b.at(0, 0, D.attX, () => oblong(b, 0, d + 0.22, 4.5, 3.1, () => b.at(0, 0, 0, () => BATTLE[s < 0 ? 2 : 3](b), 0, [1 / 2.25, 3.2 / 3.1, 1]), s < 0 ? [0.4, 0.8, LINEN, -0.55, OCHRE] : [-0.35, 0.8, LINEN, 0.5, 0x8a5a34]))) // undo the panel's own scale
}

// ============================================================================================== the bronze group on the roof
function steed(b, i) { // 1 high at the shoulder, looking +z
  const g = GOLD, d = dim(g, 0.7), L = b.level
  if (L < 2) { const n = L ? 5 : 3; b.limb([0, 0.8, -0.55], [0, 0.88, 0.45], 0.2, 0.2, g, n, L > 0); b.limb([0, 0.86, 0.36], [0, 1.42, 0.6], 0.17, 0.09, g, n, false); if (L) b.limb([0, 1.44, 0.52], [0, 1.16, 0.9], 0.11, 0.05, g, 3, true); else b.both(() => b.tri([0, 1.56, 0.5], [0, 1.3, 0.6], [0, 1.12, 0.94], g)); b.both(() => { for (const z of [-0.45, 0.38]) for (const s of L ? [-1, 1] : [z > 0 ? 1 : -1]) b.tri([s * 0.18, 0.8, z], [s * 0.04, 0.8, z], [s * 0.1, 0, z], d) }); return }
  b.at(0, 0.8, 0, () => b.lathe([[0, -0.62], [0.2, -0.48], [0.215, -0.28], [0.19, 0.05], [0.22, 0.36], [0, 0.6]], 6, g), 0, 1, pi / 2); b.limb([0, 0.86, 0.38], [0, 1.18, 0.6], 0.19, 0.12, g, 5, false); b.limb([0, 1.16, 0.59], [0, 1.42, 0.62], 0.122, 0.09, g, 5, false); b.limb([0, 1.46, 0.53], [0, 1.1, 0.93], 0.105, 0.05, g, 5)
  b.both(() => { b.quad([0, 0.98, 0.22], [0, 1.0, 0.42], [0, 1.5, 0.6], [0, 1.54, 0.44], d); b.quad([-0.05, 0.92, -0.56], [0.05, 0.92, -0.56], [0.08, 0.28, -0.82], [-0.08, 0.28, -0.82], d) })
  for (const s of [-1, 1]) { const up = (s > 0) === !(i % 2); b.tri([s * 0.03, 1.48, 0.56], [s * 0.09, 1.46, 0.56], [s * 0.07, 1.62, 0.55], g); b.limb([s * 0.11, 0.78, 0.42], up ? [s * 0.12, 0.6, 0.78] : [s * 0.11, 0.36, 0.46], 0.09, 0.05, g, 4, false); b.limb(up ? [s * 0.12, 0.6, 0.78] : [s * 0.11, 0.36, 0.46], up ? [s * 0.12, 0.28, 0.72] : [s * 0.11, 0, 0.46], 0.048, 0.055, d, 3, false); b.limb([s * 0.12, 0.8, -0.42], [s * 0.12, 0.42, -0.54], 0.12, 0.052, g, 3, false); b.limb([s * 0.12, 0.42, -0.54], [s * 0.12, 0, up ? -0.42 : -0.58], 0.048, 0.055, d, 3, false) }
}
function quadriga(b) { // four horses fanned out like the Sun's, and Constantine with the Sun's raised hand
  const L = b.level, g = GOLD, d = dim(g, 0.7), T = D.top; b.box(0, T, 0, 7.4, 0.36, 4.4, TRIM, 'fblrt')
  b.at(0, T + 0.36, 0, () => {
    for (const [i, x] of [-1.95, -0.65, 0.65, 1.95].entries()) b.at(x, 0, 0.55 - abs(x) * 0.22, () => steed(b, i), x * 0.2, 1.62)
    b.at(0, 0, -1.3, () => {
      if (!L) { b.box(0, 0.5, 0, 1.4, 1.1, 0.8, d); b.lathe([[0.36, 1.5], [0.44, 2.7], [0.14, 3.0]], 4, g); b.lathe([[0.17, 2.95], [0.2, 3.2], [0, 3.45]], 3, g); b.limb([-0.36, 2.7, 0], [-0.7, 3.75, 0.3], 0.12, 0.1, g, 3, false); return }
      const n = L === 2 ? 8 : 5; b.box(0, 0.6, 0, 1.4, 0.13, 0.9, d, 'fblrtd'); for (let i = 0; i < n; i++) { const a = -1.9 + (3.8 * i) / n, c = a + 3.8 / n, h = (q) => 0.7 + 0.32 * cos(q); b.both(() => b.quad([sin(a) * 0.68, 0.72, cos(a) * 0.45], [sin(c) * 0.68, 0.72, cos(c) * 0.45], [sin(c) * 0.75, 0.72 + h(c), cos(c) * 0.5], [sin(a) * 0.75, 0.72 + h(a), cos(a) * 0.5], i % 2 ? g : d)) }
      for (const s of [-1, 1]) b.at(s * 0.84, 0.62, 0, () => b.both(() => { b.lathe([[0.48, 0.05], [0.48, -0.04], [0.62, -0.04], [0.62, 0.05]], L === 2 ? 10 : 7, g); for (let i = 0; i < 2; i++) b.box(0, -0.02, 0, 0.08, 0.04, 1.02, d, 'td', (i * pi) / 2 + 0.4) }), 0, 1, 0, pi / 2)
      b.box(0, 0.64, 1.2, 0.1, 0.1, 1.7, d, 'flrtd')
      b.at(0, 0.73, -0.05, () => { K.figure(b, 'toga', { stone: g, robe: g, cloak: dim(g, 0.82), fine: L === 2 ? 1 : 0.5 }); b.limb([-0.14, 0.77, 0], [-0.27, 0.95, 0.06], 0.045, 0.036, g, 4, false); b.limb([-0.27, 0.95, 0.06], [-0.26, 1.1, 0.12], 0.034, 0.024, g, 4, false); b.box(-0.26, 1.09, 0.125, 0.062, 0.07, 0.026, g, 'fblrt'); if (L === 2) { for (const [q, l] of [[-0.022, 0.05], [0, 0.06], [0.022, 0.05]]) b.box(-0.26 + q, 1.16, 0.125, 0.017, l, 0.02, g, 'fblrt'); b.limb([-0.232, 1.11, 0.125], [-0.2, 1.15, 0.13], 0.012, 0.009, g, 3) } }, 0, 2.6)
    })
  })
}
// ============================================================================================== pieces
function outside(b) {
  const L = b.level
  if (!L) { for (const s of [-1, 1]) for (const [x0, x1, y] of [[D.half, D.a, D.spring], [D.b, D.X, D.sspring]]) for (const [x, yaw, t] of [[x0, -pi / 2, x0 === D.half ? D.spring : y], [x1, pi / 2, x1 === D.a ? D.sspring : 0]]) if (t) pane(b, faceTo(s * x, 0, s * yaw), -D.Z, D.Z, 0, t, 0, dim(WALL, 0.8)); vaults(b); faces(b, (e) => { front(b, e); orders(b, e) }); ends(b, (e) => end(b, e)); beams(b); attic(b); quadriga(b); return }
  piers(b); vaults(b); busts(b); faces(b, (e) => { front(b, e); orders(b, e) }); ends(b, (e) => end(b, e)); beams(b); attic(b); quadriga(b)
  if (L === 2) { for (const s of [-1, 1]) { for (const e of [-1, 1]) { K.torch(b, s * D.half, D.torch.y, e * D.torch.z, (-s * pi) / 2, { power: 1.5, halo: 0.6 }); const [x, z, k] = D.fire; b.at(s * x, 0, e * z, () => brazier(b, k)); lamp(b, s * x, 1.75 * k + 0.1, e * (z + 0.25), 2.4, 0.8) } K.torch(b, s * D.b, D.torch.y, 0, (-s * pi) / 2, { power: 2.0, halo: 0.6 }) } }
}
function panels(b) { // west wall (LIBERATORI VRBIS): the emperor rides them down; east wall (FVNDATORI QVIETIS): Victory crowns him
  const L = b.level, r = D.relief
  for (const s of [-1, 1]) {
    const m = faceTo(s * D.half, 0, (-s * pi) / 2), g = r.deep; pane(b, m, -r.z, r.z, r.y0, r.y1, L ? -g : 0.02, OLD)
    if (!L) { continue }
    b.quad(m(-r.z, r.y0, 0), m(r.z, r.y0, 0), m(r.z, r.y0, -g), m(-r.z, r.y0, -g), TRIM); b.quad(m(-r.z, r.y1, -g), m(r.z, r.y1, -g), m(r.z, r.y1, 0), m(-r.z, r.y1, 0), dim(TRIM, 0.6)); b.quad(m(-r.z, r.y0, 0), m(-r.z, r.y0, -g), m(-r.z, r.y1, -g), m(-r.z, r.y1, 0), WARM); b.quad(m(r.z, r.y0, -g), m(r.z, r.y0, 0), m(r.z, r.y1, 0), m(r.z, r.y1, -g), WARM)
    on(b, m, 0, r.y0, -g, () => BATTLE[s < 0 ? 0 : 1](b)); K.flatLetters(b, m, s < 0 ? 'LIBERATORI·VRBIS' : 'FVNDATORI·QVIETIS', 0, r.y1 + 0.14, 0.32, 4.1, { h: L === 2 ? 0.04 : 0.02, thick: 0.15, color: 0xb06f1c })
    if (L === 2) for (const u of [-1.2, 1.2]) lamp(b, s * (D.half - 1.3), 4.6, u, 1.5, 0)
  }
}
function road(b) { // for the explorer only: one square paved in travertine right through the arch, with the tracks our carts have worn
  const L = b.level, tone = (k) => () => b.jit(dim(0xe3cfa8, k), 0.05), strip = (x0, x1, nx, k) => K.paving(b, { x0, x1, z0: -20, z1: 20, y: 0.02, nx: L === 2 ? nx : 1, nz: L === 2 ? 20 : 1, joint: 0.02, color: tone(k) })
  strip(-15.5, -0.88, 8, 1); strip(-0.88, -0.64, 1, 0.66); strip(-0.64, 0.64, 1, 0.94); strip(0.64, 0.88, 1, 0.66); strip(0.88, 15.5, 8, 1)
}
export default {
  id: 'constantine', kind: 'grand', name: 'Arch of Constantine', sub: 'Beside the Colosseum, as dedicated in AD 315',
  notes: [
    { kind: 'known', text: 'None of this stood in 49 BC. The Senate dedicated the arch to Constantine in AD 315, probably on 25 July, for his victory over his rival Maxentius three years before.' },
    { kind: 'known', text: 'Much of it is second-hand. The best sculpture was taken from monuments of Trajan, Hadrian and Marcus Aurelius, one to two centuries older, and the emperors’ heads were recut.' },
    { kind: 'known', text: 'Constantine’s own carvers made the pedestals, the corners over the arches, the narrow frieze, the Sun and Moon and the busts in the side passages: often short, stiff people looking straight at you.' },
    { kind: 'guessed', text: 'Blue behind the older reliefs, red-brown behind Constantine’s own: that code is ours, to help you tell them apart. The painted colours are guesses too.' },
    { kind: 'known', text: 'Eight round reliefs from Hadrian’s time. South: setting out, Silvanus, a bear hunt, Diana. North: a boar hunt, Apollo, a dead lion, Hercules. Each hunt is paired with a sacrifice.' },
    { kind: 'likely', text: 'Dark red porphyry framed all the round reliefs. It survives round one pair only, on the side towards the Colosseum.' },
    { kind: 'known', text: 'The eight standing prisoners are Dacians in purple-veined marble, from Trajan’s time. In 1733 Pietro Bracci gave them new heads and hands, and made one entirely new. We show them whole.' },
    { kind: 'known', text: 'The columns are yellow marble from Numidia, in North Africa, and were reused as well. One was later moved to the Lateran church and replaced.' },
    { kind: 'known', text: 'The attic says Constantine won “instinctu divinitatis”, by the prompting of the divinity. It does not say which god. People still argue about it.' },
    { kind: 'known', text: 'VOTIS X, VOTIS XX: vows for ten years of rule, and for twenty. The south side answers SIC X, SIC XX: as ten, so twenty.' },
    { kind: 'known', text: 'Constantine’s frieze: marching out (probably from Milan), Verona, the Milvian Bridge, Rome, a speech, gifts of money. One scholar thinks it was carved for Diocletian; others answer that it was made here.' },
    { kind: 'likely', text: 'A bronze chariot group stood on top. Nothing is left of it, and one scholar thinks there was only a low wall. Horses, driver and raised hand are our guess.' },
    { kind: 'likely', text: 'Debated: some archaeologists think Constantine rebuilt an older arch of Hadrian’s time. Most disagree, and date the whole arch to Constantine.' },
    { kind: 'known', text: 'In Rome the road passed beside this arch and a little lower. People walked through on travertine paving. Our carts take a short cut.' },
    { kind: 'guessed', text: 'The portraits in the side passages are badly worn. In the eastern one the Sun faced Constantine; the other faces are invented. The lamps and the painted vaults are ours too.' },
  ],
  pieces: { outside: { w: 25.7, d: 10.74, h: 25.4, draw: outside, cell: 0.14, reach: 7 }, panels: { w: 6.6, d: 4.5, h: 7.5, draw: panels, cell: 0.08, reach: 5 }, road: { w: 31, d: 40, h: 0.1, draw: road } },
}
