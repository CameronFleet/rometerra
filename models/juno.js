// The Temple of Juno Sospita at the vegetable market, the largest of the three: Ionic, columns all round, twelve steps with a long pedestal in the middle. `temple` (with the pedestal and the goddess in her goatskin), `roof`, `market` (a woman with a basket).
import * as K from '../kit/forum.js'
import * as H from '../kit/holitorium.js'
import { juno as D } from '../gallery/plan/holitorium.js'
const { near, SIDES } = H, S = K.STONE, pi = Math.PI
const WHITE = [1.16, 1.1, 0.92], IVORY = S.ivory, WINE = 0x8a2f45, GOLD = 0xe9ae4a, BRONZE = 0xa9692f, GOAT = 0xf0e2c4, HORN = 0x6b4a2c, SNAKE = 0x5f8a4a
// The shield with a waist, 1 tall, looking +z.
function shield(b, field, rim) { const n = near(b) ? 14 : 8, P = (i, k) => { const a = (i * 2 * pi) / n, y = Math.cos(a), w = 0.34 * Math.abs(Math.sin(a)) ** 0.7 * (1 - 0.42 * (1 - Math.min(1, Math.abs(y) * 1.7))) * Math.sign(Math.sin(a)); return [w * k * 1.25, (y / 2) * k] }
  for (const [k, z, c] of [[1, 0, rim], [0.8, 0.03, field]]) for (let i = 0; i < n; i++) { const p = P(i, k), q = P(i + 1, k); b.tri([0, 0, z + 0.05], [...q, z], [...p, z], c) } }
// Juno the Saviour as Cicero describes her: goatskin with its horned head over hers, spear, small shield, shoes with turned-up toes. 1 tall.
function goddess(b) {
  const L = b.level
  if (!L) { b.lathe([[0.17, 0], [0.13, 0.5], [0.17, 0.78], [0, 0.98]], 4, BRONZE); b.box(0, 0.86, 0, 0.16, 0.15, 0.16, GOAT, 'fblrt'); b.at(0.2, 0.55, 0.14, () => shield(b, WINE, GOLD), 0, 0.5); return }
  K.figure(b, 'lady', { stone: 0xd99a5a, robe: WINE, cloak: GOAT, metal: GOLD, spear: false })
  b.at(0, 0, 0, () => b.lathe([[0.175, 0.42, 0.7], [0.15, 0.6], [0.17, 0.74], [0.07, 0.85]], 8, GOAT), 0, [1, 1, 0.8]) // the skin, belted
  b.at(0, 0.97, -0.01, () => { b.box(0, -0.03, 0, 0.145, 0.09, 0.15, GOAT, 'fblrt'); for (const s of SIDES) { b.limb([s * 0.045, 0.05, 0.02], [s * 0.1, 0.16, -0.02], 0.022, 0.008, HORN, 4, false); b.limb([s * 0.07, 0.03, -0.01], [s * 0.13, 0.015, 0.01], 0.022, 0.008, GOAT, 3, false) } })
  b.limb([-0.14, 0.78, 0], [-0.25, 0.86, 0.12], 0.04, 0.03, 0xd99a5a, 4, false); b.limb([-0.25, 0.3, 0.02], [-0.25, 1.22, 0.24], 0.013, 0.012, GOLD, 4); b.limb([-0.25, 1.22, 0.24], [-0.25, 1.33, 0.265], 0.03, 0, GOLD, 4)
  b.at(0.21, 0.55, 0.17, () => shield(b, WINE, GOLD), 0.25, 0.52); for (const s of SIDES) b.limb([s * 0.07, 0.02, 0.12], [s * 0.075, 0.055, 0.22], 0.035, 0.012, GOLD, 4, false)
  const p = [[0.3, 0.02, 0.02], [0.36, 0.03, 0.14], [0.26, 0.04, 0.24], [0.31, 0.24, 0.22], [0.27, 0.34, 0.26]]; for (let i = 0; i < 4; i++) b.limb(p[i], p[i + 1], 0.026, i > 2 ? 0.03 : 0.026, SNAKE, 4, i > 2)
}
function picture(b) { // her shield between two snakes
  b.at(0, 0.86, 0.05, () => shield(b, GOLD, IVORY), 0, 1.25)
  for (const s of SIDES) { const P = [[0.75, 0.3], [1.35, 0.55], [1.9, 0.25], [2.6, 0.32], [3.1, 0.18]]; for (let i = 0; i < 4; i++) { const [x, y] = P[i], [X, Y] = P[i + 1], w = 0.1 - i * 0.018, q = [[s * x, y - w, 0.05], [s * X, Y - w * 0.7, 0.05], [s * X, Y + w * 0.7, 0.05], [s * x, y + w, 0.05]]; b.quad(...(s > 0 ? q : q.reverse()), GOLD) } }
}
function pedestal(b) {
  const q = D.statue, z0 = D.podium.front, m = (q.front + z0) / 2, len = q.front - z0
  b.at(0, 0, m, () => { b.box(0, 0, 0, 2 * q.half, q.high, len, WHITE, 'flrt'); if (b.level) { b.box(0, 0, 0.03, 2 * q.half + 0.16, 0.2, len + 0.1, IVORY, 'flrt'); b.box(0, q.high - 0.16, 0.03, 2 * q.half + 0.18, 0.18, len + 0.12, IVORY, 'flrtd'); K.pane(b, K.faceTo(0, len / 2), -0.42, 0.42, 0.42, q.high - 0.36, 0.02, WINE) } })
  b.at(0, q.high, q.front - 0.7, () => goddess(b), 0, 2.45)
}
export default {
  id: 'juno', kind: 'grand', name: 'Temple of Juno Sospita', sub: 'Juno the Saviour, the largest of the three at the vegetable market',
  notes: [
    { kind: 'known', text: 'The largest of three ruined temples side by side: Ionic, six columns across. Three columns stand in the front of the church of San Nicola in Carcere.' },
    { kind: 'known', text: 'At the ruin twelve or thirteen steps led up, with a long pedestal in their middle. That her statue stood on it is our guess.' },
    { kind: 'likely', text: 'This one was probably Juno’s; others give it to Hope. A consul, Cornelius Cethegus, vowed her temple in battle in 197 BC and dedicated it in 194.' },
    { kind: 'known', text: 'Cicero describes this Juno: a goatskin, a spear, a small shield, and shoes turned up at the toes.' },
    { kind: 'guessed', text: 'How it looked in 49 BC: we follow the later ruins. Shield and snakes in the gable, the wine red and the gold. The size is about two thirds of the real one.' },
  ],
  pieces: {
    temple: { w: D.w, d: D.d, h: 12.5, versions: ['near', 'far'], cell: 0.3, reach: 8, draw: (b) => { H.temple(b, D, { stone: WHITE, base: WHITE, trim: IVORY, wall: WHITE, dado: WINE, door: BRONZE, frame: GOLD, floor: S.travertine }); pedestal(b) } },
    roof: { versions: ['near', 'far'], cell: 0.3, reach: 8, draw: (b) => {
      H.roof(b, D, { stone: WHITE, trim: IVORY, frieze: WINE, field: WINE, line: GOLD, leaves: GOLD, picture, teeth: 0.5 })
      b.at(0, D.ridge - 0.1, D.beams.front + 0.1, () => H.leafOn(b, 1.3, 1.5, { stone: IVORY, leafy: GOLD })); if (b.level) for (const s of SIDES) b.at(s * (D.beams.x + 0.1), D.eave + 0.15, D.beams.front, () => H.leafOn(b, 0.8, 1.0, { stone: IVORY, leafy: GOLD }))
    } },
    market: { versions: ['near', 'far'], cell: 0.15, draw: (b) => { b.at(-2.2, D.high, 3.7, () => K.person(b, { long: true, tunic: 0xe6cfa3, cloak: WINE, bun: true, carry: () => { b.box(0, 0, 0, 0.42, 0.2, 0.3, 0xb98a4e, 'fblr'); for (const s of SIDES) b.box(s * 0.09, 0.1, 0, 0.15, 0.15, 0.2, 0xe0a552, 'fblrt') } })) } },
  },
}
