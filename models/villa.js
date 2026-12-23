// The Villa Publica: a house of the state in a garden on the Campus Martius. `house` (three houses of equal bays: arches below, columns above in the middle), `garden`, `people` (the census table).
// All measures come from D in gallery/plan/villa.js. Every bay is the same drawing.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, slab } from '../kit/forum.js'
import { archivolt, saddle } from '../kit/hall.js'
import { V, column, clump, cypress, hedge, tub, table, stool, bookBox, tablet, blindDoor } from '../kit/villa.js'
import { dim } from '../kit/parts.js'
import { D, atTable } from '../gallery/plan/villa.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos } = Math, SIDES = [1, -1], near = (b) => b.level === 2, range = (n) => Array.from({ length: n }, (_, i) => i)
const LIME = 0xf0e0bd, WARM = 0xe3bd80, RED = 0x9f3b2a, WHITE = V.white, SHADE = 0x6b4030, SHUT = 0x4d6b58, U = D.upper, B = D.bay
function bay(b, c, open) { // one arch of the ground floor, its middle at x = c
  const L = b.level, H = D.half, sp = D.spring, N = near(b) ? 7 : 4, q = (u, v, h = 0) => [c + u, v, D.z1 + h]
  if (!L) { pane(b, q, -H, H, 0, sp, 0.1, SHADE); b.quad(q(-H, sp, 0.1), q(H, sp, 0.1), q(H * 0.55, sp + H * 0.9, 0.1), q(-H * 0.55, sp + H * 0.9, 0.1), SHADE); return }
  const tone = b.jit(LIME, 0.025), P = (i) => { const a = pi - (pi * i) / N; return [cos(a) * H, sp + sin(a) * H] }
  for (const s of SIDES) pane(b, q, s > 0 ? H : -B / 2, s > 0 ? B / 2 : -H, 0, D.top, 0, tone)
  for (let i = 0; i < N; i++) { const [a, v] = P(i), [e, w] = P(i + 1); b.quad(q(a, v), q(e, w), q(e, D.top), q(a, D.top), tone) }
  K.archWay(b, q, H, sp, D.thick, dim(LIME, 0.9), dim(LIME, 0.9), N)
  archivolt(b, q, H, 0.2, sp, V.stone, { n: 7, foot: near(b), h: 0.05 })
  const h = open ? 1.05 : 0.8, z = open ? -0.3 : -0.12
  pane(b, q, -H, H, 0, h, z, open ? V.oak : RED); if (!open) { b.quad(q(-H, h, z), q(H, h, z), q(H, h, -D.thick), q(-H, h, -D.thick), V.stone) } else if (near(b)) for (const s of SIDES) pane(b, q, s > 0 ? 0.06 : -H + 0.1, s > 0 ? H - 0.1 : -0.06, 0.12, h - 0.1, z + 0.03, V.wood)
}
function rowOf(b, { x0, n, door }) { // a whole house up to its eaves
  const L = b.level, x1 = x0 + n * B, F = faceTo(0, D.z1), G = faceTo(0, D.z0, pi), W = faceTo(0, D.back), xs = range(n).map((i) => x0 + B * (i + 0.5))
  if (!L) pane(b, F, x0, x1, 0, D.top, 0, LIME)
  for (const [i, c] of xs.entries()) bay(b, c, door.includes(i))
  for (const s of SIDES) { const m = faceTo(s > 0 ? x1 : x0, (D.z0 + D.z1) / 2, (s * pi) / 2), l = (D.z1 - D.z0) / 2; pane(b, m, -l, l, 0, D.top, 0, WARM); if (L) { pane(b, m, -l, l, 0, 1, 0.04, RED); pane(b, m, -l, l, 1, 1.1, 0.06, V.stone); pane(b, m, -0.45, 0.45, 2.4, 3.5, 0.05, V.stone); pane(b, m, -0.33, 0.33, 2.5, 3.4, 0.08, SHUT) } }
  // the back, which people at the altar see: warm plaster on a red foot, a shuttered window in every second bay
  pane(b, G, -x1, -x0, 0, D.top, 0, WARM); pane(b, G, -x1, -x0, 0, 1, 0.06, RED)
  if (L) { pane(b, G, -x1, -x0, 1, 1.1, 0.08, V.stone); for (const [i, c] of xs.entries()) { if (i % 2 === 0) { pane(b, G, -c - 0.6, -c + 0.6, 2.3, 3.6, 0.05, V.stone); for (const s of SIDES) pane(b, G, -c + (s > 0 ? 0.03 : -0.48), -c + (s > 0 ? 0.48 : -0.03), 2.42, 3.48, 0.09, SHUT) } if (i) pane(b, G, -c + B / 2 - 0.2, -c + B / 2 + 0.2, 1.1, D.top, 0.07, LIME) } }
  if (!L) return
  // the shady walk behind the arches: painted fields, shut doors, a ceiling
  pane(b, W, x0, x1, 0, 3.9, 0, V.cream); pane(b, W, x0, x1, 0, 0.9, 0.03, V.wine)
  for (const [i, c] of xs.entries()) if (door.includes(i)) blindDoor(b, W, c, 0, 1.7, 2.9); else { const f = i % 2 ? V.ochre : V.cinnabar; pane(b, W, c - 1.45, c + 1.45, 1.15, 3.3, 0.04, f); if (near(b)) pane(b, W, c - 0.55, c + 0.55, 1.7, 2.75, 0.075, i % 2 ? V.blue : V.sky) }
  slab(b, x0, x1, D.back, D.z1 - D.thick, 0.06, 0xb99468)
  b.quad([x0, 3.9, D.back], [x1, 3.9, D.back], [x1, 3.9, D.z1 - 0.02], [x0, 3.9, D.z1 - 0.02], V.wood)
  for (const s of SIDES) { const m = faceTo(s > 0 ? x1 - 0.02 : x0 + 0.02, (D.back + D.z1) / 2, (-s * pi) / 2), l = (D.z1 - D.back) / 2; pane(b, m, -l, l, 0, 3.9, 0, V.cinnabar) }
  // half columns that run up between the arches, as on the coin
  for (const i of range(n + 1)) b.at(x0 + B * i + (i ? (i === n ? -0.2 : 0) : 0.2), 0, D.z1, () => b.lathe([[0.27, 0, 0.8], [0.21, 0.3], [0.18, 4.1], [0.29, 4.38]], near(b) ? 4 : 3, [WHITE, i % 2 ? WHITE : WHITE, WHITE], -pi / 2, pi / 2))
}
function house(b) {
  const L = b.level, [mid, ...wings] = D.houses, X = mid.n * B / 2
  for (const h of D.houses) rowOf(b, h)
  // the middle house: a flat terrace over the arches, and on it the upper floor with its columns
  b.frame(L ? [[0.02, 4.36], [0.32, 4.5, 0.8], [0.32, 4.66], [0, 4.7]] : [[0.02, 4.4], [0.3, D.top]], -X, X, D.z0, D.z1, V.stone, 99)
  slab(b, -X, X, D.z0, D.z1, D.top, 0xc98f62)
  const Y = D.top, F = faceTo(0, U.wall), G = faceTo(0, U.z0, pi), e = Y + U.h
  pane(b, F, -U.x, U.x, Y, U.eave, 0, L ? V.cream : 0xb98a62); pane(b, G, -U.x, U.x, Y, U.eave, 0, LIME)
  for (const s of SIDES) { const m = faceTo(s * U.x, (U.z0 + U.wall) / 2, (s * pi) / 2), l = (U.wall - U.z0) / 2; pane(b, m, -l, l, Y, U.eave, 0, LIME) }
  if (L) {
    pane(b, F, -U.x, U.x, Y, Y + 0.8, 0.03, V.wine)
    for (const i of range(U.n - 1)) { const c = -U.x + 0.3 + ((2 * U.x - 0.6) * (i + 0.5)) / (U.n - 1); if (i % 3 === 1) blindDoor(b, F, c, Y, 1.1, 2.15); else pane(b, F, c - 0.9, c + 0.9, Y + 1, Y + 2.4, 0.04, i % 2 ? V.cinnabar : V.ochre) }
    for (const i of range(8)) { const c = -14 + i * 4; pane(b, G, c - 0.5, c + 0.5, Y + 0.9, Y + 2, 0.05, V.stone); pane(b, G, c - 0.38, c + 0.38, Y + 1, Y + 1.9, 0.08, SHUT) }
    b.quad([-U.x, U.eave - 0.12, U.wall], [U.x, U.eave - 0.12, U.wall], [U.x, U.eave - 0.12, U.z1], [-U.x, U.eave - 0.12, U.z1], V.wood)
  }
  for (const i of range(U.n)) b.at(-U.x + 0.3 + ((2 * U.x - 0.6) * i) / (U.n - 1), Y, U.z1, () => (L ? column(b, U.h, 0.2, { sides: near(b) ? 7 : 5 }) : pane(b, faceTo(0, 0), -0.2, 0.2, 0, U.h, 0, WHITE)))
  b.box(0, e, U.z1, 2 * U.x, U.eave - e, 0.42, V.stone, L ? 'fblrd' : 'flr')
  saddle(b, -U.x, U.x, U.z0, U.z1, U.eave, U.ridge, { gables: 'lr', wall: LIME, pitch: 1.35, rows: 2, out: 0.55, wood: V.wood, edge: V.terra })
  for (const h of wings) saddle(b, h.x0, h.x0 + h.n * B, D.z0, D.z1, D.wing.eave, D.wing.ridge, { gables: 'lr', wall: WARM, pitch: 1.5, rows: 2, out: 0.45, wood: V.wood, edge: V.terra })
  for (const x of [-2, 2, -40, 44]) K.torch(b, x, 2.75, D.z1 + 0.18, 0, { power: 5, halo: 0.8 })
}
function tree(b, x, z, h, r, seed) { // a small plane tree, cut to give shade
  const bark = 0xcdbd93, tones = [0x5f7a34, 0x7d9a40, 0x94ab4c]
  if (!b.level) { b.lathe && b.at(x, 0, z, () => { b.lathe([[0.3, 0], [0.22, h * 0.6]], 3, bark); b.at(0, h * 0.8, 0, () => b.lathe([[r * 0.5, -h * 0.26], [r, 0], [0, h * 0.24]], 5, tones[1], 0, tau, seed)) }); return }
  b.limb([x, 0, z], [x, h * 0.5, z], 0.3, 0.22, bark, near(b) ? 6 : 4, false)
  const tips = range(4).map((i) => { const a = (i * tau) / 4 + seed; return [x + sin(a) * r * 0.55, h * (0.72 + 0.05 * (i % 2)), z + cos(a) * r * 0.55] })
  for (const t of tips) b.limb([x, h * 0.48, z], t, 0.17, 0.07, bark, 4, false)
  b.sway(0.03, () => { for (const [i, t] of tips.entries()) clump(b, ...t, r * 0.58, h * 0.16, { tones, seed: seed + i, n: near(b) ? 6 : 5 }); clump(b, x, h * 0.88, z, r * 0.62, h * 0.15, { tones, seed: seed + 5, n: 6 }) })
}
function garden(b) {
  const L = b.level
  for (const [k, [x0, x1, z0, z1]] of D.beds.entries()) {
    b.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.14, z1 - z0, 0x86a04a, 'fblrt') // grass, with a clipped hedge round it
    const t = 0.7, h = 0.75
    if (!L) { b.box((x0 + x1) / 2, 0.14, z1 - t / 2, x1 - x0, h - 0.14, t, 0x4f7038, 'fbt'); continue }
    for (const [a, c, e, f] of [[x0, x1, z1 - t, z1], [x0, x1, z0, z0 + t], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) hedge(b, a, c, e, f, 0, h, { bay: near(b) ? 3.2 : 8 })
    if (near(b)) for (let i = 0; i < 6; i++) { const x = x0 + 2.6 + ((i * 5.3 + k) % (x1 - x0 - 5)), z = z0 + 2.4 + ((i * 3.7 + k * 2) % (z1 - z0 - 5)); clump(b, x, 0.4, z, 0.5, 0.4, { tones: i % 2 ? [0x9c3a4a, 0xc4566a, 0xe08a94] : [0x5f7f43, 0x7d9a50, 0x9ab05a], seed: i + k, n: 4 }) }
  }
  for (const [a, c, e, f] of D.hedges) hedge(b, a, c, e, f, 0, 0.85, { bay: 3 })
  for (const [i, [x, z, h, r]] of D.trees.entries()) tree(b, x, z, h, r, i * 1.3)
  for (const [i, [x, z, h]] of D.cypresses.entries()) cypress(b, x, 0, z, h, { seed: i })
  for (const [i, [x, z]] of D.tubs.entries()) tub(b, x, 0, z, { seed: i + 2, h: 1.4 })
  for (const [i, [x, z]] of D.statues.entries()) { K.pedestal && b.at(x, 0, z, () => { K.pedestal(b, 0.85, 1.05, 0.85, { stone: V.tufa, trim: V.stone }); b.at(0, 1.05, 0, () => K.figure(b, 'toga', { stone: 0xb5803c, robe: 0x9a6a30, cloak: 0xa87436, fine: 0.5 }), 0, 2) }) } // old bronze statues
  // the levy: spears and shields on a rack
  const R = D.rack; b.at(R.x, 0, R.z, () => {
    if (!L) return b.box(0, 0.5, 0, R.w, 1.1, 0.2, RED, 'fbt')
    for (const s of SIDES) b.limb([(s * R.w) / 2, 0, 0], [(s * R.w) / 2, 1.7, 0], 0.07, 0.06, V.oak, 4, false)
    b.limb([-R.w / 2 - 0.15, 1.6, 0], [R.w / 2 + 0.15, 1.6, 0], 0.055, 0.055, V.oak, 4)
    for (const i of range(4)) { const x = -1.29 + i * 0.86
      b.at(x, 0.72, 0.22, () => { b.both(() => { const P = (k) => [sin((k * tau) / 8) * 0.36, cos((k * tau) / 8) * 0.62, 0]; for (const k of range(8)) b.tri([0, 0, 0.12], P(k + 1), P(k), k % 2 ? RED : dim(RED, 0.9)) }); if (near(b)) { b.limb([0, -0.5, 0.05], [0, 0.5, 0.05], 0.05, 0.05, V.ochre, 4, false); b.blob(0, 0, 0.13, 0.12, 0.12, 0.08, V.bronze, 5) } }, 0, 1, -0.22)
      b.limb([x + 0.43, 0, 0.32], [x + 0.43, 2.25, -0.07], 0.03, 0.026, V.pale, 3, false); if (near(b)) b.limb([x + 0.43, 2.22, -0.065], [x + 0.43, 2.6, -0.13], 0.05, 0.005, 0x8f979c, 3, false) }
  })
}
function people(b) {
  const T = D.table, L = b.level, who = (q, turn, o) => { const [x, z] = atTable(...q); b.at(x, 0, z, () => K.person(b, o), T.yaw + turn) }
  b.at(T.x, 0, T.z, () => {
    if (!L) return b.box(0, 0, 0, T.w, 0.85, T.d, V.wood, 'fblrt')
    table(b, T.w, T.d, 0.86); b.at(T.clerk[0], 0, T.clerk[1], () => stool(b))
    b.at(-0.35, 0.86, 0, () => tablet(b, 0.3, 0.4)); for (const i of range(near(b) ? 4 : 2)) b.box(0.75, 0.86 + i * 0.07, 0.02, 0.44, 0.055, 0.34, i % 2 ? V.pale : V.oak, 'fblrt') // the finished books
    if (near(b)) b.at(1.45, 0, 0.35, () => bookBox(b, 0.26, 0.45))
  }, T.yaw)
  who(T.clerk, 0, { sit: true, long: true, tunic: 0xf2e6cb, cloak: 0x9f3b2a, hair: 0x8f8478 })
  who(T.scribe, 0.25, { board: true, tunic: 0x6f8f86 })
  who(T.queue[0], pi, { long: true, tunic: 0xf0e2c4, cloak: 0xe6d3ab }); who(T.queue[1], pi + 0.2, { tunic: 0xb98046, hair: 0x5a3420 })
}
export default {
  id: 'villa', kind: 'grand', name: 'Villa Publica', sub: 'Where Rome counts its citizens',
  notes: [
    { kind: 'known', text: 'A house that belonged to the whole people. By tradition the censors of 435 BC accepted the building and counted the people here for the first time.' },
    { kind: 'known', text: 'Varro says what it was for: troops called up for the consul wait here and show their arms, and the censors count the people.' },
    { kind: 'known', text: 'Envoys who could not be let into the city were lodged here. In 203 BC it was the men from Carthage, in 197 BC those of the king of Macedon.' },
    { kind: 'known', text: 'A coin of 55 BC shows it on two storeys: a row of arches below, columns above. The set-back upper floor and its tiles are how we read the picture.' },
    { kind: 'known', text: 'In Varro’s book, voters come in from the hot sun to sit in its shade. One praises how plain it is; his friend points at the paintings and statues.' },
    { kind: 'likely', text: 'It still stood in January 49 BC, but how it looked then is uncertain. Caesar had been planning changes here since 54 BC.' },
    { kind: 'guessed', text: 'Its plan and size. Nothing of it has been found. The two long side houses are ours; the coin shows only the middle.' },
    { kind: 'guessed', text: 'The garden, the colours, the shield rack and this day’s census table. So is the way to the altar of Mars; how near that stood is unknown.' },
  ],
  pieces: { house: { w: 120.6, d: 9.2, h: 9.3, cell: 0.24, reach: 7, draw: house }, garden: { cell: 0.24, draw: garden }, people: { cell: 0.1, draw: people } },
}
