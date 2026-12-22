// The Black Stone (lapis niger) on the Comitium: one piece, `stone`. Black marble slabs inside a low white parapet, two small lions, what people leave there. Measures: D in gallery/plan/lapisniger.js.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane } from '../kit/forum.js'
import { C, dim, lamp } from '../kit/parts.js'
import { D } from '../gallery/plan/lapisniger.js'
const pi = Math.PI, SIDES = [1, -1], WHITE = [1.12, 1.07, 0.88], BLACK = 0x2b2d35, VEIN = 0x6f7480
function stone(b) {
  const L = b.level, N = L === 2, d = D.dark
  // the black paving, uneven and cracked
  if (L) K.paving(b, { x0: -d.x, x1: d.x, z0: -d.z, z1: d.z, y: d.y, nx: N ? 5 : 3, nz: N ? 4 : 2, joint: 0.018, bed: 0x14151a, color: (i, j) => b.jit((i * 3 + j) % 4 === 0 ? 0x3a3d47 : BLACK, 0.06) }); else K.slab(b, -d.x, d.x, -d.z, d.z, d.y, BLACK)
  if (N) for (const [x, z, l, a] of [[-1.3, 0.7, 0.55, 0.5], [-0.4, -0.5, 0.7, -0.4], [0.9, 0.5, 0.6, 0.9], [1.4, -0.8, 0.4, 0.2], [0.2, 0.95, 0.35, -0.8], [-1.2, -0.9, 0.45, 1.2]]) b.at(x, d.y + 0.006, z, () => b.quad([-l / 2, 0, 0.006], [0, 0, 0.022], [l / 2, 0, 0.002], [0, 0, -0.006], VEIN), a)
  // the parapet: white slabs between posts, each side its own
  for (const [yaw, l, out] of [[0, D.x, D.z], [pi, D.x, D.z], [pi / 2, D.z, D.x], [-pi / 2, D.z, D.x]]) b.at(0, 0, 0, () => {
    const z = out - D.wall / 2, w = 2 * l - 0.3; b.box(0, 0, z, w, D.high, D.wall * 0.7, WHITE, 'fbt'); if (!L) return
    b.box(0, 0, z, w, 0.12, D.wall, S.ivory, 'fbt'); b.box(0, D.high, z, w, 0.07, D.wall, S.luna, 'fbtd')
    if (N) { const m = faceTo(0, z + D.wall * 0.35), n = l > 1.8 ? 3 : 2, q = w / n; for (let i = 0; i < n; i++) K.framed(b, m, -w / 2 + i * q + 0.07, -w / 2 + (i + 1) * q - 0.07, 0.17, D.high - 0.05, S.ivory, WHITE, { t: 0.05, h: 0.008 }) }
  }, yaw)
  for (const s of SIDES) for (const e of SIDES) b.at(s * (D.x - 0.12), 0, e * (D.z - 0.12), () => { const z = e > 0 ? 0.62 : 0.3, o = e > 0 ? -0.16 : 0; b.box(0, 0, o, 0.32, D.post - 0.1, z, WHITE, 'fblrt'); if (L) b.box(0, D.post - 0.1, o, 0.38, 0.1, z + 0.06, S.luna, 'fblrtd') })
  // two old lions of tufa on the front posts, after the tale of the lions at the grave
  for (const s of SIDES) b.at(s * (D.x - 0.12), D.post, D.z - 0.3, () => K.lyingLion(b, { stone: 0xb08a5e, mane: 0x94704a }), 0, D.lion.long)
  // left by the parapet inside: a wreath, a bowl, a small flame
  if (L) { b.at(-0.55, d.y + 0.01, 0.85, () => { const n = N ? 10 : 6; for (let i = 0; i < n; i++) { const a = (i * 2 * pi) / n, c = ((i + 1.3) * 2 * pi) / n, P = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; b.quad(P(a, 0.17, 0.02), P(a, 0.3, 0.02), P(c, 0.29, 0.06), P(c, 0.18, 0.06), i % 3 ? 0x6f8a3c : 0xc2453a) } })
    b.at(0.5, d.y, 0.9, () => { b.lathe([[0.1, 0], [0.09, 0.05], [0.19, 0.16], [0.15, 0.15], [0, 0.09]], N ? 9 : 6, C.brick); b.lit(1.5, () => b.at(0, 0.1, 0, () => b.lathe([[0.05, 0], [0.09, 0.09], [0, 0.32]], 5, [C.ember, C.flame]))) }) } else b.at(0.5, 0.06, 0.9, () => b.lathe([[0.1, 0], [0, 0.4]], 3, C.ember))
  lamp(b, 0.5, 0.75, 0.9, 5, 0.9)
}
export default {
  id: 'lapisniger', kind: 'grand', name: 'Black Stone', sub: 'The Comitium, before the Senate House, 49 BC',
  notes: [
    { kind: 'known', text: 'Black marble, about four metres by three, set in the pale paving before the Senate House. The white edging found round it may be later, and our parapet is only one idea of it.' },
    { kind: 'known', text: 'Romans called a black stone here an unlucky place, tied to a death: Romulus, some said, or the shepherd who raised him, or a king’s grandfather.' },
    { kind: 'known', text: 'Under it lie an altar and a stone with some of the oldest Latin known, from the sixth century BC. In 49 BC they were already buried.' },
    { kind: 'guessed', text: 'That the black paving lay here in 49 BC. It may have: scholars argue between Sulla, thirty years earlier, Caesar, a little later, and a much later emperor.' },
    { kind: 'guessed', text: 'The two lions. An old story has stone lions at the grave. Ours, and the flame and wreath, are our own idea.' },
  ],
  pieces: { stone: { w: 4.4, d: 3.4, h: 1.4, cell: 0.07, reach: 5, draw: stone } },
}
