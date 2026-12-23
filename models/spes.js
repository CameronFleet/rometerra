// The Temple of Hope at the vegetable market, the smallest of the three: Doric, six columns by eleven, plain and close together. `temple` (garlands between the front columns), `roof` (green and white; the goddess with her flower on top), `market` (a cabbage stall and its seller).
import { garland } from '../kit/kit.js'
import { dim } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { doricFrieze } from '../kit/hall.js'
import * as H from '../kit/holitorium.js'
import { spes as D } from '../gallery/plan/holitorium.js'
import { things } from '../gallery/plan/spes.js'
const { near, SIDES } = H, S = K.STONE, pi = Math.PI
const STUCCO = [1.12, 1.06, 0.86], IVORY = S.ivory, LEAF = 0x6d8f3a, LEAF2 = 0x8fae4a, GREEN = 0x3f7a54, ROSE = 0xe08a6a, GOLD = 0xe9ae4a, BLUE = 0x3b6f94
function flower(b, r, z = 0) { // an open flower looking +z
  const n = b.level ? 6 : 4; for (let i = 0; i < n; i++) { const a = (i * 2 * pi) / n, w = pi / n, P = (t, q) => [Math.sin(t) * q, Math.cos(t) * q]; H.poly(b, [[0, 0], P(a + w * 0.75, r * 0.75), P(a, r), P(a - w * 0.75, r * 0.75)], z, i % 2 ? ROSE : IVORY) }
  const c = r * 0.24; H.poly(b, [[-c, -c], [c, -c], [c, c], [-c, c]], z + 0.03, GOLD)
}
function hope(b) { // on her coins she steps forward, holds up a flower and lifts the hem of her dress. 1 tall
  if (!b.level) { b.lathe([[0.17, 0], [0.12, 0.5], [0.15, 0.78], [0, 1]], 4, GREEN); return }
  K.figure(b, 'lady', { stone: 0xe0a878, robe: GREEN, cloak: LEAF2, spear: false })
  b.limb([-0.14, 0.78, 0], [-0.24, 0.72, 0.16], 0.04, 0.032, 0xe0a878, 4, false); b.limb([-0.24, 0.72, 0.16], [-0.24, 0.98, 0.26], 0.03, 0.024, 0xe0a878, 4, false); b.limb([-0.24, 0.96, 0.26], [-0.24, 1.16, 0.28], 0.013, 0.013, LEAF, 3, false)
  b.at(-0.24, 1.2, 0.29, () => flower(b, 0.13)); b.at(-0.24, 1.2, 0.27, () => flower(b, 0.13), pi)
  b.both(() => b.quad([0.1, 0.05, 0.1], [0.25, 0.12, 0.1], [0.24, 0.58, 0.14], [0.1, 0.5, 0.1], dim(GREEN, 1.15)))
}
function picture(b) { // one big flower between two green shoots
  b.at(0, 0.62, 0.05, () => flower(b, 0.56)); for (const s of SIDES) { const P = [[0.5, 0.35], [1.05, 0.5], [1.6, 0.22], [2.3, 0.2]]; for (let i = 0; i < 3; i++) { const [x, y] = P[i], [X, Y] = P[i + 1], w = 0.05, q = [[s * x, y - w, 0.05], [s * X, Y - w, 0.05], [s * X, Y + w, 0.05], [s * x, y + w, 0.05]]; b.quad(...(s > 0 ? q : q.reverse()), LEAF2); if (b.level) { const l = [[s * X, Y, 0.06], [s * (X + 0.2), Y + 0.12, 0.06], [s * (X - 0.05), Y + 0.3, 0.06]]; b.tri(...(s > 0 ? l : l.reverse()), LEAF2) } } }
}
export default {
  id: 'spes', kind: 'grand', name: 'Temple of Hope', sub: 'Spes, the smallest of the three at the vegetable market',
  notes: [
    { kind: 'known', text: 'Aulus Atilius vowed a temple to Hope here in the first war with Carthage. Lightning struck it in 218 BC and it burned in 213. The next year men were named to restore it.' },
    { kind: 'known', text: 'The smallest of the three temples is Doric. Six of its travertine columns stand in the side wall of the church of San Nicola in Carcere.' },
    { kind: 'likely', text: 'Which ruin was whose is disputed. The small Doric one was probably Hope’s; older books give it to Juno.' },
    { kind: 'likely', text: 'On Roman coins Hope steps forward, holds up a flower and lifts the hem of her dress. So does our statue.' },
    { kind: 'guessed', text: 'How it looked in 49 BC: we follow the later ruins. The statue on the roof, the flower in the gable, the garlands, the green tiles and the cabbage stall.' },
  ],
  pieces: {
    temple: { w: D.w, d: D.d, h: 9, versions: ['near', 'far'], cell: 0.3, reach: 8, draw: (b) => {
      H.temple(b, D, { stone: STUCCO, base: S.travertine, trim: IVORY, wall: 0xf0d9a8, dado: GREEN, door: 0x6f8f5a, frame: GOLD, floor: S.travertine })
      if (b.level) { const { xs, zs, h } = D.cols; for (let i = 0; i < 5; i++) { if (i === 2) continue; b.at((xs[i] + xs[i + 1]) / 2, D.high + h - 0.42, zs[0] + 0.12, () => garland(b, xs[i + 1] - xs[i] - 0.42, 0.42, 0.1, [LEAF, LEAF2, LEAF, ROSE], near(b) ? 5 : 3)) } }
    } },
    roof: { versions: ['near', 'far'], cell: 0.3, reach: 8, draw: (b) => {
      const B = D.beams, box = { x0: -B.x, x1: B.x, z0: B.back, z1: B.front }
      H.roof(b, D, { stone: STUCCO, trim: IVORY, frieze: IVORY, field: GREEN, line: LEAF, leaves: LEAF2, tiles: [0x7fa06a, 0x5f8a5a, 0x6d9660, 0x8aa870], picture })
      const [m, l] = T.sideOf(box, 'f'); doricFrieze(b, m, -l + 0.12, l - 0.12, D.top + B.high * 0.37, B.high * 0.33, { step: 0.93, metopes: ['plate'], stone: BLUE, relief: GOLD, h: 0.02 })
      for (const s of 'lr') { const [q, k] = T.sideOf(box, s); if (near(b)) for (let i = 0; i <= 10; i++) { const u = -k + 0.17 + ((2 * k - 0.34) * i) / 10; K.pane(b, q, u - 0.16, u + 0.16, D.top + B.high * 0.37, D.top + B.high * 0.7, 0.05, BLUE) } else K.pane(b, q, -k, k, D.top + B.high * 0.4, D.top + B.high * 0.64, 0.03, dim(BLUE, 1.35)) }
      if (near(b)) for (const [s, z, Z] of [[1, B.front, B.back - 0.44], [-1, B.back - 0.44, B.front]]) b.quad([s * 0.36, D.ridge - 0.02, z], [s * 0.36, D.ridge - 0.02, Z], [0, D.ridge + 0.34, Z], [0, D.ridge + 0.34, z], 0x5f8a5a) // green tiles along the ridge as well
      b.at(0, D.ridge - 0.25, B.front - 0.1, () => { b.box(0, 0, 0, 0.75, 0.6, 0.75, IVORY, 'fblrt'); b.at(0, 0.6, 0, () => hope(b), 0, 1.9) })
      if (b.level) for (const s of SIDES) b.at(s * (B.x + 0.08), D.eave + 0.12, B.front, () => H.leafOn(b, 0.65, 0.85, { stone: IVORY, leafy: LEAF }))
    } },
    market: { versions: ['near', 'far'], cell: 0.15, draw: (b) => {
      const [[x, z]] = things; b.at(x, 0, z, () => H.stall(b, [{ color: 0x6f9a3a, top: 0xb4cc6e, r: 0.12 }, { color: 0x8a5a86, top: 0xb98ab0, r: 0.11 }, { color: 0x8fae4a, top: 0xd6dc94, r: 0.12 }], GREEN))
      if (b.level) b.at(-1.55, D.rise, 7.6, () => K.person(b, { long: true, tunic: 0xd9a24e, cloak: null, bun: true, carry: () => b.lathe([[0.03, -0.05], [0.14, 0.03], [0.1, 0.13], [0, 0.18]], 6, 0x8fae4a) }))
    } },
  },
}
