// The Theatre of Pompey, its portico, garden and Senate hall in January 49 BC. `theatre`: the curved outer wall, the temple of Venus over the seats, the gallery, the stage house and the side halls. `seats`: what shows from
// within: rows, stairs, floor, stage with its painted front, the temple's room. `portico`: walks, the hundred columns, shops, recesses, the outside of the Senate hall. `garden`: planes, statues, fountains.
// `curia`: the Senate hall inside. `shut` and `shutCuria`: doors that stand in for what isn't loaded. All measures come from gallery/plan/pompey.js.
import { C, P, dim, mix, fleck, amphora } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as H from '../kit/theatre.js'
import { garland } from '../kit/kit.js'
import { fill } from '../kit/crowd.js'
import { T, G, W0, WALKCOLS, HUNDRED, STATUES, BENCHES, HEDGES, LAMPS, PLAYERS, MULES, BOWLS, sitters, crowd, galleryCols, VIEWSEAT, place, on as spot, templeY } from '../gallery/plan/pompey.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, asin, abs, max, min, round, floor, hypot, sqrt } = Math
const { STONE: S, range, faceTo, under, on, pane, skin, lamp, bar, slab } = K, SIDES = [1, -1], near = (b) => b.level === 2
const WALL = [1.1, 0.92, 0.62], PALE = [1.16, 1.06, 0.8], WHITE = S.luna, SHADE = [0.92, 0.72, 0.46], WARM = [1.08, 0.84, 0.52], PEPER = 0xa89c86, STUCCO = [1.12, 1.02, 0.78]
const RED = 0xb23a26, WINE = 0x7c2320, OCHRE = 0xe6a83e, TEAL = 0x2f7f82, NAVY = 0x24506b, GREEN = 0x5f8a5a, GILT = 0xeab04a, GOLD = [1.12, 0.62, 0.13], DARK = 0x3a211a, WOOD = P.wood, BOARD = 0xb98352, BRONZE = 0x7a5a36, ROSE = 0xe8a68a, SKY = 0x8fb8bd
const TILE = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], WATER = 0x3c9aa5, SHINE = 0x9bd8d2
const inT = (b, fn) => b.at(T.cx, 0, 0, fn, -pi / 2), mir = (b, fn) => { for (const s of SIDES) b.at(0, 0, 0, () => fn(s), 0, [s, 1, 1]) }
const light = (b, X, z, y, power, halo) => { const [x, w] = place(X, z); lamp(b, x, y, w, power, halo) }
const flame = (b, x, y, z, s = 1) => b.lit(1.7, () => b.at(x, y, z, () => b.lathe([[0.1, 0], [0.13, 0.12], [0, 0.42]], 4, [C.ember, C.flame]), 0, s))
// A small bronze bracket lamp on a wall that looks along yaw, in the model's own measures.
function sconce(b, x, y, z, yaw, { power = 4.5, halo = 0.8 } = {}) {
  if (near(b)) b.at(x, y, z, () => { b.box(0, -0.12, 0.17, 0.07, 0.08, 0.36, BRONZE, 'flr'); b.lathe([[0.05, -0.12], [0.18, 0.03], [0, 0.03]], 5, BRONZE); b.lit(1.6, () => b.lathe([[0.11, 0.02], [0.12, 0.14], [0, 0.46]], 4, [C.ember, C.flame])) }, yaw, 1) 
  lamp(b, x + sin(yaw) * 0.4, y + 0.3, z + cos(yaw) * 0.4, power, halo)
}
const roof = (b, map, len, o = {}) => K.ribRoof(b, map, len, { shades: TILE, pitch: 1.25, rows: 2, ...o })
const BAYS = H.baysOf(T.bays, asin(T.base / T.R), pi / 2), OUT = H.outer(BAYS, T.R)
const flat = (x0, w, n, z) => { const at = (i, u, y, d = 0) => [x0 + (i + u) * w, y, z - d]; return { n, at, wide: () => w, off: (i, o, y, d = 0) => at(i, 0.5 + o / w, y, d) } } // a straight piece of wall for the same arches, looking +z
// ------------------------------------------------------------------------------------------------------------ the outer wall
const ENT = [[0, 0, 0.7], [0.14, 0, 0.8], [0.18, 0.32], [0.1, 0.34, 0.8], [0.1, 0.62], [0.3, 0.74, 0.75], [0.56, 0.82, 0.8], [0.6, 1], [0, 1.02]], FARENT = [[0, 0, 0.75], [0.5, 1], [0, 1.02]]
const entab = (b, w, y, h, frieze) => H.band(b, w, (b.level ? ENT : FARENT).map(([o, v, k]) => [o, y + v * h, k]), b.level ? [SHADE, PALE, PALE, frieze, WARM, WARM, PALE, PALE] : [WARM, PALE], { step: b.level ? 1 : 4 })
const STOREY = [[0, 6.2, 0], [7.75, 13.0, 1], [14.5, 18.8, 2]]
function facade(b) {
  const N = near(b), w = OUT, [, t1, t2, t3, top] = T.tiers
  for (let i = 0; i < w.n; i++) {
    const c = b.jit(WALL, N ? 0.03 : 0), kind = i % 5
    H.arch(b, w, i, { y0: 0, y1: 6.2, sill: 0, crown: T.arch[0][1], half: T.half, thick: T.wall, wall: c, ring: WARM, inner: PALE, back: T.back, backColor: N ? [0xf0d2a0, 0xe9b98c][i % 2] : 0x7c4e34, glow: N ? 0 : 0.7 })
    if (N) { const f = (o, y, d) => w.off(i, o, y, d); b.quad(w.at(i, 0, 5.3, T.back), w.at(i, 1, 5.3, T.back), w.at(i, 1, 5.3, T.wall), w.at(i, 0, 5.3, T.wall), 0xe4c596, 0.7, 0.7, 0.9, 0.9); b.quad(w.at(i, 0, 0.03, 0.02), w.at(i, 1, 0.03, 0.02), w.at(i, 1, 0.03, T.back), w.at(i, 0, 0.03, T.back), 0xd4ba8c); behind(b, f, kind, i) }
    for (const k of [1, 2]) {
      const [y0, y1] = STOREY[k], [sill, crown] = T.arch[k]
      H.arch(b, w, i, { y0: T.tiers[k], y1, sill, crown, half: T.half - 0.05 * k, thick: 1.2, wall: c, ring: k > 1 ? PALE : WARM, inner: PALE, floor: N ? SHADE : undefined, back: 1.3, backColor: k > 1 ? 0xa04c34 : N ? 0x9a4a36 : 0x7c4e34, raised: 0.05, n: 5 })
      if (N && k === 1 && i % 3 === 1) H.stand(b, w.mid(i), T.R - 0.62, sill, () => { b.box(0, 0, 0, 0.8, 0.3, 0.6, SHADE, 'flrt'); b.at(0, 0.3, 0, () => K.figure(b, ['toga', 'lady', 'hero', 'priest'][((i - 1) / 3) % 4], { fine: 0, stone: WHITE, robe: PALE, cloak: [PALE, 0xc77a55, 0x9fb7a0][i % 3], spear: false }), 0, 2.7) })
    }
    // the low top storey: a panel or a small window
    const q = (l, r, y, Y, d, k) => b.quad(w.off(i, l, y, d), w.off(i, r, y, d), w.off(i, r, Y, d), w.off(i, l, Y, d), k), g = w.wide(i) / 2
    q(-g, g, t3, top - 0.45, 0, c); if (i % 2) { q(-0.42, 0.42, t3 + 0.75, t3 + 1.65, -0.03, N ? WARM : DARK); if (N) q(-0.3, 0.3, t3 + 0.87, t3 + 1.53, -0.06, DARK) } else if (N) q(-0.9, 0.9, t3 + 0.6, t3 + 1.8, -0.03, 0xc98560)
  }
  for (let i = 0; i <= w.n; i++) { if (!N && i % 2) continue; const a = i < w.n ? BAYS[i][0] : BAYS[i - 1][1]; if (i === w.n) continue // the last one stands on the end wall
    for (const [y0, y1, o] of STOREY) H.stand(b, a, T.R, y0, () => H.halfColumn(b, y1 - y0, o ? 0.3 : 0.36, o, { stone: WARM, white: PALE, n: o ? 4 : 5 }))
    if (N) { for (const k of [1, 2]) H.stand(b, a, T.R, T.tiers[k], () => b.box(0, 0, 0.18, 1.0, STOREY[k][0] - T.tiers[k], 0.6, WARM, 'flrt')); H.stand(b, a, T.R, t3, () => b.box(0, 0, 0.04, 0.6, top - 0.45 - t3, 0.2, PALE, 'flr')) } }
  if (N) for (let i = 1; i < w.n; i += 3) H.stand(b, w.mid(i), T.R + 0.06, 5.02, () => H.faceMask(b, ['tragic', 'comic', 'satyr'][((i - 1) / 3) % 3]))
  entab(b, w, 6.2, 1.0, [1.0, 0.8, 0.5]); entab(b, w, 13.0, 1.0, 0xc98560); entab(b, w, 18.8, 0.9, 0x7f9f92)
  if (N) for (const [y, h] of [[13.0, 1], [18.8, 0.9]]) H.cap(b, w, w.n - 1, 1, ENT.map(([o, v, k]) => [o, y + v * h, k]), WARM)
  H.band(b, w, [[0, top - 0.45, 0.75], [0.34, top - 0.2, 0.8], [0.36, top], [-T.wall, top]], [WARM, PALE, PALE], { step: N ? 1 : 4 })
  // the back of the wall over the gallery's roof; masts, with the linen rolled up on the rim
  H.ring(b, [[T.gallery.wall, T.gallery.top - 0.1, 0.8], [T.gallery.wall, top]], WARM, BAYS[0][0], pi / 2, { step: 0.147 })
  for (let i = 1; i < w.n; i += N ? 2 : 4) H.stand(b, BAYS[i][0], T.R, 0, () => { b.box(0, t3 + 0.5, 0.42, 0.34, 0.36, 0.76, PALE, N ? 'flrtd' : 'f'); b.box(0, t3 + 0.86, 0.6, 0.17, 5.4, 0.17, 0x8a5230, N ? 'fblrt' : 'fb') })
  if (N) for (let i = 0; i < w.n; i++) { const p = H.pt(BAYS[i][0], 47.6, top + 0.2), q = H.pt(BAYS[i][1], 47.6, top + 0.2); b.limb(p, q, 0.24, 0.24, b.jit(P.linen, 0.05), 5, false); const m = H.pt(OUT.mid(i), 47.58, top + 0.2); H.stand(b, OUT.mid(i), 47.6, top + 0.2, () => b.at(-0.06, 0, 0, () => b.lathe([[0.265, 0], [0.265, 0.12]], 5, 0x9c6a3c), 0, 1, 0, -pi / 2)) }
}
// Behind the arches at street level: shops, stairs, doors and painted wall by turns.
function behind(b, f, kind, i) {
  const q = (l, r, y, Y, d, c, k = 1) => b.quad(f(l, y, d), f(r, y, d), f(r, Y, d), f(l, Y, d), c, k, k), D = T.back - 0.03, top = (l, r, y, d, e, c) => b.quad(f(l, y, d), f(r, y, d), f(r, y, e), f(l, y, e), c)
  if (kind === 1 || kind === 3) { // a stall: counter, goods, shelves
    q(-1.45, 1.45, 0, 3.3, D, 0x6d4430); const hue = [RED, TEAL, OCHRE, NAVY][(i >> 1) % 4]; q(-1.35, 1.35, 0, 0.98, 2.7, hue); top(-1.35, 1.35, 0.98, 2.7, 3.3, S.travertine); for (const y of [1.6, 2.25]) { q(-1.35, 1.35, y, y + 0.08, D - 0.4, WOOD); top(-1.35, 1.35, y + 0.08, D - 0.4, D, WOOD) }
    for (let k = 0; k < 5; k++) { const o = -1.05 + k * 0.52, p = f(o, 0.98, 2.95), r = f(o, 1.68, D - 0.2); if (kind === 1) { b.at(...p, () => b.lathe([[0.1, 0], [0.2, 0.2], [0.09, 0.42], [0.12, 0.5]], 5, b.jit(P.clay, 0.12))); if (k % 2) b.at(...r, () => b.lathe([[0.09, 0], [0.17, 0.18], [0.08, 0.36]], 5, b.jit(P.clayPale, 0.1))) } else { b.blob(p[0], p[1] + 0.12, p[2], 0.2, 0.13, 0.2, [0xd23b22, 0xe9a92c, 0x86a13a, 0xd99145][k % 4], 5); if (k % 2) b.box(...r, 0.34, 0.2, 0.34, [RED, OCHRE, TEAL][k % 3]) } }
    q(-1.45, 1.45, 3.3, 3.5, D - 0.05, WOOD)
  } else if (kind === 0) for (let k = 0; k < 9; k++) { const d = 2.0 + k * 0.26, y = k * 0.24; q(-1.3, 1.3, y, y + 0.24, d, WARM, 0.8); top(-1.3, 1.3, y + 0.24, d, d + 0.27, PALE) } // stairs that lead up to the seats
  else { q(-1.7, 1.7, 0, 1.3, D, WINE); q(-1.7, 1.7, 1.3, 1.4, D - 0.02, OCHRE); if (kind === 2) { q(-0.85, 0.85, 0, 2.95, D - 0.05, PALE); for (const s of SIDES) q(min(s * 0.04, s * 0.68), max(s * 0.04, s * 0.68), 0.05, 2.75, D - 0.08, 0x8f4f2c) } else { q(-1.0, 1.0, 1.75, 3.7, D - 0.03, RED); q(-0.88, 0.88, 1.87, 3.58, D - 0.06, 0xf6e7c4); K.flatLetters(b, (u, v, h) => f(u, v, D - 0.06 - h), 'LVDI', 0, 2.95, 0.42, 1.2, { color: 0x9c2f22, thick: 0.09 }); for (const [y, l, r] of [[2.62, -0.7, 0.66], [2.38, -0.7, 0.4], [2.14, -0.7, 0.72]]) q(l, r, y, y + 0.09, D - 0.09, 0x5a3a2c) } }
}
// The flat base of the temple in the middle of the curve: blind arches between half-columns, like the walls found behind the seats.
function base(b) {
  const N = near(b), w = flat(-T.base, 2 * T.base / 4, 4, T.flat), [, t1, t2] = T.tiers
  for (let i = 0; i < 4; i++) for (const k of [0, 1]) { const [sill, crown] = [[0.9, 4.9], [8.6, 12.2]][k]; H.arch(b, w, i, { y0: T.tiers[k], y1: STOREY[k][1], sill, crown, half: 0.72, thick: 0.35, wall: PEPER, ring: WARM, inner: SHADE, back: 0.35, backColor: N ? 0x8f8470 : 0x7f7058, n: 6 }) }
  for (let i = 0; i <= 4; i++) for (const k of [0, 1]) if (N || !(i % 2)) b.at(-T.base + i * w.wide(), STOREY[k][0] + 0.035, T.flat, () => H.halfColumn(b, STOREY[k][1] - STOREY[k][0], 0.32, k, { stone: SHADE, white: WARM }))
  if (N) for (let i = 0; i <= 4; i++) b.box(-T.base + i * w.wide(), t1, T.flat + 0.16, 0.95, 0.5, 0.56, SHADE, 'flrt')
  for (const [y, k] of [[6.2, SHADE], [13.0, 0xc98560]]) { const p = (N ? ENT : FARENT).map(([o, v, s]) => [o, y + v, s]); b.frame(p, -T.base, T.base, 46, T.flat, N ? [SHADE, WARM, WARM, k, WARM, WARM, PALE, PALE] : [WARM, PALE], 9, 'flr') }
  for (const s of SIDES) b.box(s * (T.base - 0.01), 0, 47.5, 0.02, 8.2, 1.2, PEPER, s > 0 ? 'r' : 'l')
}
// ------------------------------------------------------------------------------------------------------------ the temple of Venus Victrix
const TX = T.temple, BEAM = 1.5, YB = TX.y + TX.order, YT = YB + BEAM, SLOPE = 0.38, EAVE = TX.half + 0.45, gableY = (x) => YT + 0.05 + SLOPE * (EAVE - abs(x))
function temple(b) {
  const N = near(b), z0 = TX.porch + 0.35, z1 = T.flat, h = TX.half
  for (const x of TX.cols) b.at(x, TX.y, TX.colX, () => K.column(b, { ...K.orderOf(TX.order, TX.r), shaft: WHITE, white: WHITE, acanthus: PALE, slim: true }))
  mir(b, () => { // side and back walls; the wall beside the steps climbs with the seats
    const m = faceTo(h, 0, pi / 2), step = N ? 1.15 : 99; skin(b, m, -z1, -TX.cella, 8.2, YB, N ? () => WHITE : WHITE, { du: 2.6, dv: step, vary: N ? 0.035 : 0 }); b.box(h, 8.2, TX.cella + 0.3, 0.02, 0.01, 0.01, WHITE, 'r')
    if (N) for (const z of [TX.cella + 0.35, 44.7, z1 - 0.35]) on(b, m, -z, TX.y, 0, () => K.pilaster(b, { w: 0.7, h: TX.order, out: 0.12, flutes: 0 }))
    if (N) for (let k = 0; k < 11; k++) { const q = T.high.r + k * T.deep, y = min(TX.y + 0.75, T.high.y + k * T.rise + 0.6), e = min(TX.cella, q + T.deep); if (q < TX.cella) { b.box(h - 0.15, 7.7, (q + e) / 2, 0.3, y - 7.7, e - q, WARM, 'fblr'); b.box(h - 0.15, y, (q + e) / 2, 0.42, 0.12, e - q + 0.04, PALE, 'fblrt') } }
    else b.quad([h, 7.7, TX.cella], [h, 7.7, T.high.r], [h, 9.4, T.high.r], [h, 11.8, TX.cella], WARM)
  })
  const back = faceTo(0, z1); skin(b, back, -h, h, 14, YB, WHITE, { du: 2.65, dv: N ? 1.15 : 99, vary: N ? 0.035 : 0 }); if (N) for (const x of [-4.95, -1.75, 1.75, 4.95]) on(b, back, x, 14.05, 0, () => K.pilaster(b, { w: 0.7, h: YB - 14.05, out: 0.12, flutes: 0 }))
  const f = faceTo(0, TX.cella, pi); skin(b, f, -h, h, TX.y, YB, 0xb4553c, { holes: [[-TX.door, TX.door, TX.y, TX.y + TX.high]], du: 3, vary: 0.02 }) // brown-red front, as on the calendar painting
  if (N) { K.doorway(b, faceTo(0, TX.cella, pi, TX.y), TX.door, TX.high, 0.6, { stone: WHITE, trim: PALE, sill: S.travertine }); for (const s of SIDES) { const u = s * 3.35; K.framed(b, f, u - 0.85, u + 0.85, TX.y + 2.1, TX.y + 4.9, GILT, 0x8c2f26, { t: 0.09 }); on(b, f, u, TX.y + 3.5, 0.08, () => dove(b, s)) ; on(b, f, s * 4.95, TX.y, 0, () => K.pilaster(b, { w: 0.7, h: TX.order, out: 0.16, flutes: 3 })) } }
  else pane(b, f, -TX.door, TX.door, TX.y, TX.y + TX.high, 0.06, DARK)
  // beam and gable; Pompey's name over the columns, with the four letters
  const [p, c] = K.beamProfile(b, YB, BEAM, { out: 0.3, frieze: PALE, plain: true }); b.frame(p, -h, h, z0, z1, c, 9, 'flrb')
  const m = faceTo(0, z0, pi); pane(b, m, -h, h, YB + 0.12, YB + 1.02, 0.17, N ? 0xf6e7c4 : PALE); if (N) { b.quad(m(-h, YB + 1.02, 0.17), m(h, YB + 1.02, 0.17), m(h, YB + 1.02, 0), m(-h, YB + 1.02, 0), PALE); b.quad(m(-h, YB + 0.12, 0), m(h, YB + 0.12, 0), m(h, YB + 0.12, 0.17), m(-h, YB + 0.12, 0.17), SHADE) }
  K.letters(b, m, 'CN·POMPEIVS·MAGNVS·COS·TERT', 0, YB + 0.28, 0.58, 10.0, { color: 0x9c2f22, h: 0.17, thick: 0.17, out: 0.03 })
  b.quad([-h, YB, z0], [h, YB, z0], [h, YB, TX.cella], [-h, YB, TX.cella], N ? 0x3f6f86 : SHADE, 0.8, 0.8, 0.6, 0.6)
  if (N) K.coffers(b, under(0, YB + 0.02, 0), -4.7, 4.7, z0 + 0.5, TX.cella, { nu: 6, nv: 3, deep: 0.2, rim: 0.16, stone: PALE, back: NAVY })
  const a = z0 - 0.45, e = z1 + 0.35
  for (const s of SIDES) roof(b, (u, t, o) => { const x = s * EAVE * (1 - t); return [x, gableY(x) + o, s > 0 ? e + (a - e) * u : a + (e - a) * u] }, e - a)
  b.box(0, gableY(0) - 0.03, (a + e) / 2, 0.36, 0.22, e - a, 0xf08a52, 'fblrt')
  for (const [q, d] of [[faceTo(0, z0 - 0.02, pi), 1], [faceTo(0, z1 + 0.02), 0]]) {
    const y = YT, g = gableY(0); b.tri(q(-EAVE, y, 0), q(EAVE, y, 0), q(0, g, 0), 0x8c2f26); for (const s of SIDES) bar(b, q, s * EAVE, gableY(EAVE) + 0.02, 0, g - 0.06, 0.26, 0.42, PALE)
    if (N) { on(b, q, 0, y + 0.92, 0.05, () => wreath(b, 0.6)); for (const s of SIDES) on(b, q, s * 1.9, y + 0.5, 0.05, () => dove(b, -s, 0.75)) }
  }
  // gilded Victory on the gable, palms at the corners
  b.at(0, gableY(0) + 0.14, a + 0.3, () => (N ? victory(b, 1.55) : b.box(0, 0, 0, 0.5, 1.5, 0.3, GOLD, 'fblrt')), pi)
  if (N) for (const s of SIDES) for (const z of [a + 0.3, e - 0.3]) b.at(s * (EAVE - 0.2), gableY(EAVE) + 0.1, z, () => { b.box(0, 0, 0, 0.4, 0.2, 0.4, PALE); for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) b.at(0, 0.2, 0, () => b.both(() => b.quad([-0.06, 0, 0], [0.06, 0, 0], [0.1, 0.55, 0], [-0.1, 0.55, 0], GOLD)), 0, 1, 0, t) })
}
function wreath(b, r) { for (let i = 0; i < 12; i++) { const a = (i * tau) / 12, p = (q, t, h) => [cos(a + t) * q, sin(a + t) * q, h]; b.quad(p(r * 0.7, 0, 0.02), p(r * 0.95, -0.12, 0.05), p(r * 1.3, 0.3, 0.02), p(r * 0.95, 0.42, 0.05), i % 2 ? GOLD : dim(GOLD, 0.8)) } }
function dove(b, s = 1, k = 1) { const q = (l, c) => { const p = l.map(([x, y]) => [s * x * k, y * k, 0.03]); if (s < 0) p.reverse(); for (let i = 1; i < p.length - 1; i++) b.tri(p[0], p[i], p[i + 1], c) }; q([[-0.55, -0.1], [-0.1, -0.22], [0.25, -0.1], [0.38, 0.14], [0.22, 0.2], [-0.1, 0.06]], PALE); q([[0.3, 0.1], [0.46, 0.14], [0.4, 0.32], [0.26, 0.28]], PALE); q([[0.45, 0.18], [0.58, 0.2], [0.44, 0.26]], OCHRE); q([[-0.15, 0.04], [0.15, 0.06], [-0.1, 0.5], [-0.35, 0.42]], WHITE) } // the bird of Venus
function victory(b, h) { b.at(0, 0, 0, () => { K.figure(b, 'lady', { stone: GOLD, robe: GOLD, cloak: dim(GOLD, 0.85), metal: GOLD, fine: 0, spear: false }); for (const s of SIDES) b.both(() => { b.quad([s * 0.05, 0.72, -0.1], [s * 0.46, 1.05, -0.16], [s * 0.4, 0.62, -0.18], [s * 0.08, 0.5, -0.1], GOLD); b.quad([s * 0.08, 0.6, -0.11], [s * 0.4, 0.74, -0.2], [s * 0.3, 0.3, -0.2], [s * 0.06, 0.4, -0.12], dim(GOLD, 0.8)) }) }, 0, h) }
// ------------------------------------------------------------------------------------------------------------ gallery, end walls, stage house, side halls
const Q = T.gallery, gapA = (r, x = T.base) => asin(x / r), GSTEP = (pi / 2 - gapA(46.6)) / 12, GWALL = (i) => gapA(46.6) + (i + 0.5) * GSTEP, GWALLR = (T.gallery.wall - 0.02) * cos(GSTEP / 2), GLAMPS = [3, 6, 9]
function gallery(b) {
  const N = near(b), top = Q.y + Q.order
  mir(b, () => {
    H.ring(b, [[Q.r, Q.y], [Q.wall, Q.y, 0.95]], 0xecca9c, gapA(44), pi / 2, { step: 0.12, vary: N ? 0.04 : 0 }); H.ring(b, [[Q.r, Q.y - 0.5, 0.7], [Q.r, Q.y]], PALE, gapA(42), pi / 2)
    H.ring(b, N ? [[Q.wall - 0.02, Q.y, 0.75], [Q.wall - 0.02, Q.y + 1.2], [Q.wall - 0.02, Q.y + 1.32], [Q.wall - 0.02, top + 0.4, 0.9]] : [[Q.wall, Q.y], [Q.wall, top + 0.4]], N ? [WINE, OCHRE, 0xe0a070] : 0xc88a62, gapA(46.6), pi / 2, { step: 0.12 })
    const e0 = gapA(42.3)
    H.ring(b, [[Q.col - 0.28, top, 0.75], [Q.col - 0.28, top + 0.36], [Q.col - 0.34, top + 0.38, 0.8], [Q.col - 0.62, top + 0.56, 0.75], [Q.col - 0.64, top + 0.7]], [PALE, WARM, PALE, PALE], e0, pi / 2); H.ring(b, [[Q.col - 0.28, top], [Q.wall, top + 0.2]], N ? 0x9a6238 : SHADE, e0, pi / 2, { step: 0.12, out: true })
    roof(b, (u, t, h) => { const r = Q.col - 0.7 + (Q.wall - Q.col + 0.7) * t, a = pi / 2 + (gapA(r) - pi / 2) * u; return H.pt(a, r, top + 0.66 + (Q.top - top - 0.66) * t + h) }, 68, { rows: 1, pitch: N ? 1.35 : 1.8 })
    for (const a of galleryCols) if (a > 0 && (N || round(a * 100) % 2)) H.stand(b, a, Q.col, Q.y, () => H.post(b, Q.order, 0.23, { stone: WHITE, n: 6, slim: true }), pi)
    if (N) for (const i of [1, 2, 4, 5, 7, 8, 10, 11]) H.stand(b, GWALL(i), GWALLR, Q.y + 1.9, () => K.framed(b, faceTo(0, 0), -1.1, 1.1, 0, 1.6, OCHRE, [0xa8402c, TEAL, 0xe9c078][i % 3], { t: 0.09, h: 0.02 }), pi) // each in the middle of a straight stretch of the wall
    // the end of the seats, seen from the stage and the garden: a wall that climbs with the rows
    const E = 0.02, tread = (l, r, y, c) => { b.quad([r, 0, -E], [l, 0, -E], [l, y, -E], [r, y, -E], c, 0.85, 0.85, 1, 1); if (N) b.box((l + r) / 2, y - 0.75, 0.16, r - l, 0.75, 0.36, WARM, 'f'); if (N) b.box((l + r) / 2, y, 0.14, r - l + 0.06, 0.12, 0.44, PALE, 'fblrt') }
    if (!N) { b.quad([28, 0, 0], [13.7, 0, 0], [13.7, 1.4, 0], [28, 9, 0], WALL); b.quad([Q.r, 0, 0], [28, 0, 0], [28, 9, 0], [Q.r, 15.4, 0], WALL) }
    else { for (let k = 0; k < T.low.rows; k++) tread(T.low.r + k * T.deep, T.low.r + (k + 1) * T.deep, T.low.y + k * T.rise + 0.7, b.jit(WALL, 0.03)); tread(T.walk[0], T.walk[1], T.walk[2] + 0.95, WALL); for (let k = 0; k < T.high.rows; k++) tread(T.high.r + k * T.deep, T.high.r + (k + 1) * T.deep, T.high.y + k * T.rise + 0.7, b.jit(WALL, 0.03)) }
    b.quad([T.R, 0, -E], [Q.r, 0, -E], [Q.r, Q.y + 0.9, -E], [T.R, Q.y + 0.9, -E], WALL); b.quad([T.R, Q.y + 0.9, -E], [Q.wall, Q.y + 0.9, -E], [Q.wall, T.tiers[4], -E], [T.R, T.tiers[4], -E], WALL); b.box((Q.r + Q.wall) / 2, Q.y, 0.18, Q.wall - Q.r, 0.9, 0.36, WARM, 'ft')
    b.quad([Q.wall, top, 0], [Q.col - 0.3, top, 0], [Q.col - 0.6, top + 0.68, 0], [Q.wall, Q.top + 0.05, 0], WARM)
    if (N) { b.at(T.R - 0.55, 0, 0, () => { for (const [y0, y1, o] of STOREY) if (y0) b.at(0, y0, 0, () => H.halfColumn(b, y1 - y0, 0.34, o, { stone: WARM, white: PALE })) }, pi); for (const x of [18.5, 24, 29.5, 35]) K.framed(b, faceTo(x, -E, pi), -1.5, 1.5, x < 20 ? 0.9 : 1.2, x < 20 ? 2.4 : 4.4, OCHRE, x % 2 ? TEAL : RED, { t: 0.1 }); pane(b, faceTo(30.6, -E, pi), -17, 11.4, 0, 0.8, 0.02, WINE) }
  })
}
const halfRoof = (b, x0, x1, z0, z1, y, rise, end = 0.4) => { // two slopes, ridge along x; gables closed
  const zm = (z0 + z1) / 2, d = (z1 - z0) / 2 + 0.5, Y = (z) => y + rise * (1 - abs(z - zm) / d), a = x0 - end, c = x1 + end
  roof(b, (u, t, h) => { const z = zm + d * (1 - t); return [a + (c - a) * u, Y(z) + h, z] }, c - a, { rows: 1 }); roof(b, (u, t, h) => { const z = zm - d * (1 - t); return [c + (a - c) * u, Y(z) + h, z] }, c - a, { rows: 1 })
  b.box((a + c) / 2, y + rise - 0.02, zm, c - a, 0.2, 0.36, 0xf08a52, 'fblrt'); const g = Y(z1)
  b.tri([x1, g, z1], [x1, g, z0], [x1, y + rise - 0.05, zm], STUCCO); b.tri([x0, g, z0], [x0, g, z1], [x0, y + rise - 0.05, zm], STUCCO)
  for (const [x, yaw] of [[x1, pi / 2], [x0, -pi / 2]]) for (const s of SIDES) bar(b, faceTo(x, zm, yaw), s * d, Y(zm + d) + 0.02, 0, y + rise - 0.02, 0.22, end + 0.02, PALE)
}
function stageHouse(b) {
  const N = near(b), z0 = T.stage.house, z1 = T.stage.back - 0.5, X = T.hall.z0, Y0 = 8.2, Y1 = T.stage.top, R = T.royal, m = faceTo(0, z0, pi), D = T.hall, hole = [-R.half, R.half, 0, W0 + R.high]
  // towards the garden: the wall of the west walk
  if (N) K.veneer(b, m, -G.inner, G.inner, [[0, W0 + 1.5, WINE], [W0 + 1.5, W0 + 1.62, OCHRE, 0.03], [W0 + 1.62, 7.88, STUCCO]], { holes: [hole], du: 6 }); else skin(b, m, -X, X, 0, Y0, STUCCO, { holes: [], du: 99, dv: 99 })
  if (N) for (const s of SIDES) for (const [u, k] of [[5.2, 0], [8.3, 1], [16.6, 0], [20, 1], [25.4, 0], [29.4, 1]]) K.framed(b, m, s * u - 1.1, s * u + 1.1, W0 + 2.1, W0 + 4.9, GILT, k ? TEAL : RED, { t: 0.08 })
  for (const u of [-T.side.doors[1], T.side.doors[1], -22.7, 22.7]) leaves(b, faceTo(0, z0, pi, W0), u, 1.05, 3.5)
  // the way through from the garden to the stage
  if (N) { K.doorway(b, faceTo(0, z0, pi, W0), R.half, R.high, 0.7, { stone: WHITE, trim: PALE, faces: 'f' }); for (const s of SIDES) { const q = faceTo(s * R.half, 0, -s * pi / 2), [a, c] = s > 0 ? [z0 + 0.71, z1 + 0.5] : [-z1 - 0.5, -z0 - 0.71]; K.veneer(b, q, a, c, [[W0 - 0.6, 2.2, WINE], [2.2, 2.3, OCHRE, 0.02], [2.3, 5.4, 0xf0d2a0]], { du: 9 }) } b.quad([-R.half, 5.3, z0], [R.half, 5.3, z0], [R.half, 5.3, z1 + 0.5], [-R.half, 5.3, z1 + 0.5], WOOD, 0.8, 0.8, 0.8, 0.8)
    for (const s of SIDES) { b.box(s * (R.half + 0.3), 3.2, -13.9, 0.62, 0.1, 0.1, BRONZE, 'fbtd'); flame(b, s * (R.half - 0.16), 3.3, -13.9) } for (const s of SIDES) light(b, -13.9, s * 1.45, 3.6, 3.5, 0.7) } else pane(b, m, -R.half, R.half, W0, W0 + R.high, 0.06, DARK)
  skin(b, faceTo(0, z1), -X, X, 0, Y1, SHADE, { holes: N ? [[-R.half, R.half, 0, 5.3]] : [], du: 12, dv: 99 })
  roof(b, (u, t, h) => { const z = z0 - 0.35 + (z1 + 0.25 - z0 + 0.35) * t; return [X - 2 * X * u, Y0 + 0.1 + (Y1 - Y0) * t + h, z] }, 2 * X, { rows: 1 }); b.box(0, Y1 - 0.25, z1 + 0.16, 2 * X, 0.42, 0.3, PALE, 'fbtd'); skin(b, m, -X, X, 7.88, Y0 + 0.1, STUCCO, { du: 12 })
  mir(b, (s) => { // the side halls: two storeys, windows above, a great door to the street
    const w = D.z1 - D.z0, cx = (D.z0 + D.z1) / 2, za = z0 + 0.25, zb = T.stage.front - 0.1, mid = (za + zb) / 2, F = { s: faceTo(cx, zb), g: faceTo(cx, za, pi), e: faceTo(D.z1, mid, pi / 2), i: faceTo(D.z0, mid, -pi / 2) }, l = (zb - za) / 2, tall = D.top
    for (const [k, len] of [['s', w / 2], ['g', w / 2], ['e', l], ['i', l]]) { const q = F[k], y0 = k === 'i' ? 1 : 0; skin(b, q, -len, len, y0, tall, STUCCO, { du: 5, dv: 5, vary: N ? 0.015 : 0 }); if (k !== 'i') { pane(b, q, -len, len, 0, 1.3, 0.04, WINE); if (N) pane(b, q, -len, len, 1.3, 1.42, 0.06, OCHRE) }
      K.run(b, q, -len, len, N ? [[0, tall - 0.55], [0.1, tall - 0.5], [0.1, tall - 0.3], [0.32, tall - 0.12], [0.32, tall], [0, tall]] : [[0, tall - 0.4], [0.3, tall]], N ? [PALE, 0xc98560, PALE, PALE] : PALE, { step: 99, ends: 'lr' }); if (N) K.run(b, q, -len, len, [[0, 5.3], [0.14, 5.4], [0.14, 5.65], [0, 5.7]], PALE, { step: 99, ends: 'lr' })
      const n = k === 's' || k === 'g' ? 5 : 3; for (let i = 0; i < n; i++) { const u = -len + ((i + 0.5) * 2 * len) / n; pane(b, q, u - 0.55, u + 0.55, 6.7, 8.5, 0.04, N ? PALE : DARK); if (N) { b.lit(i % 2 ? 1.4 : 0.4, () => pane(b, q, u - 0.42, u + 0.42, 6.83, 8.37, 0.065, 0x4c2a1c)); pane(b, q, u - 0.04, u + 0.04, 6.83, 8.37, 0.08, WOOD) } if (N && !(k === 'e' && i === 1) && k !== 'i') K.framed(b, q, u - 1.05, u + 1.05, 2.0, 4.6, OCHRE, i % 2 ? RED : TEAL, { t: 0.09 }); if (N && i && k !== 'i') on(b, q, -len + (i * 2 * len) / n, 0, 0, () => K.pilaster(b, { w: 0.5, h: 5.3, out: 0.12, flutes: 0, shaft: PALE })) } }
    leaves(b, F.e, 0, 1.3, 4.0); leaves(b, F.i, 0.9, 1.0, 4.6, 1.19)
    halfRoof(b, D.z0, D.z1, za, zb, tall, 2.1)
    // the gate of the side passage, and over the passage the box of the magistrate who gives the show
    const g = flat(0, 4.1, 1, 0)
    b.at(T.R, 0, 0, () => { H.arch(b, g, 0, { y0: 0, y1: 6.2, crown: 4.6, half: 1.8, thick: 1, wall: WALL, ring: WARM, inner: PALE, ...(N ? {} : { backColor: 0x7c4e34 }) }); const p = (N ? ENT : FARENT).map(([o, v, k]) => [o, 6.2 + v, k]); H.band(b, g, p, N ? [SHADE, PALE, PALE, WARM, WARM, WARM, PALE, PALE] : [WARM, PALE]); if (N) H.cap(b, g, 0, 1, p, WARM) }, pi / 2)
    if (N) b.at(47.05, 0, -4.1, () => H.arch(b, g, 0, { y0: 0, y1: 7.2, crown: 4.6, half: 1.8, thick: 0, wall: STUCCO, ring: OCHRE, raised: 0.03 }), -pi / 2); b.box(47.55, 7.2, -2.05, 1.0, 0.06, 4.1, PALE, 't')
  })
  if (N) 
  if (N) for (const z of [-28, -13, 13, 28]) light(b, T.stage.house - 0.5, z, 3.7, 9, 0) // the torches of the west walk, on this wall
}
function leaves(b, m, u, half, high, y = 0, hue = 0x8f4f2c) { // a pair of doors, shut
  const q = (a, v, h) => m(a + u, v + y, h); pane(b, q, -half - 0.24, half + 0.24, 0, high + 0.28, 0.08, PALE); pane(b, q, -half, half, 0, high, 0.115, near(b) ? hue : DARK)
  if (near(b)) { for (const e of SIDES) for (const [a, c] of [[0.2, high * 0.42], [high * 0.48, high - 0.2]]) K.framed(b, q, e * half * 0.5 - half * 0.38, e * half * 0.5 + half * 0.38, a, c, dim(hue, 1.35), dim(hue, 0.85), { t: 0.07, h: 0.135 }); bar(b, q, -half - 0.4, high + 0.38, half + 0.4, high + 0.38, 0.18, 0.26, PALE); for (const e of SIDES) on(b, q, e * 0.15, high * 0.45, 0.18, () => b.lathe([[0.07, 0], [0, 0.05]], 6, GILT)) }
}
function theatre(b) { inT(b, () => { mir(b, () => facade(b)); base(b); temple(b); gallery(b); stageHouse(b) })
  for (const s of SIDES) for (let i = 0; i < 20; i += near(b) ? 1 : 3) { const a = s * OUT.mid(i), [x, z] = spot(a, 45.4); lamp(b, x, 3.4, z, i % 5 === 1 || i % 5 === 3 ? 4.5 : 2.2, 0) }
  for (const s of SIDES) for (const i of GLAMPS) { const a = s * GWALL(i), [x, z] = spot(a, GWALLR); sconce(b, x, Q.y + 2.5, z, Math.atan2(cos(a), -sin(a)), { power: 9, halo: 0.9 }) }
  for (const s of SIDES) for (const z of PASSLAMPS) sconce(b, T.cx - T.stage.front + 0.1 - 0.0, 3.4, s * z, -pi / 2, { power: 6, halo: 0.9 }) }
const PASSLAMPS = [36.38, 44.16]
// ------------------------------------------------------------------------------------------------------------ seats and stage
const LOWGAP = (k, r) => [{ straight: T.channel }], HIGHGAP = (k, r) => [{ straight: T.base }, ...(k < 4 ? T.doors.map((a) => [a, 1.15]) : [])]
function seats(b) { inT(b, () => bowl(b)); inT(b, () => stage(b)); if (!near(b)) return
  inT(b, () => cella(b)); lampsIn(b) }
const TREADS = [0.86, 0.72, 0.5], RISER = [1.34, 1.16, 0.84], NOSE = 0xb87a52
function bowl(b) {
  const N = near(b), L = T.low, U = T.high, W = T.walk
  // the floor before the stage
  if (N) { for (const [r0, r1, c, k] of [[0, 3.2, WHITE, 1], [3.2, 3.6, 0xb8685a, 1], [3.6, 6.8, 0xe9d6b2, 2], [6.8, 7.2, 0xb8685a, 1], [7.2, 10.3, 0xf0e2c2, 2], [10.3, 13.75, 0xdcc398, 1]]) for (let j = 0; j < k; j++) { const a = r0 + ((r1 - r0) * j) / k, z = r0 + ((r1 - r0) * (j + 1)) / k; H.ring(b, [[a, 0.04], [z, 0.04]], c, -pi / 2, pi / 2, { step: k > 1 ? 0.16 : 0.12, vary: k > 1 ? 0.05 : 0.02 }) } for (let i = 0; i < 20; i++) slab(b, -47.3 + 4.73 * i, -47.3 + 4.73 * (i + 1), -4, 0.02, 0.02, b.jit(0xdcc398, 0.03)) }
  else { H.ring(b, [[0.01, 0.03], [13.8, 0.03]], 0xe9d6b2); slab(b, -47, 47, -4, 0, 0.03, 0xdcc398) }
  if (!N) { const o = { step: 0.075 }; H.ring(b, [[13.7, 0], [13.7, 0.7]], WARM); mir(b, () => { H.ring(b, [[13.7, 0.75], [28, 8.3]], 0xf0e0bd, asin(2.2 / 21), pi / 2, o); H.ring(b, [[28, 8.31], [30.7, 8.31]], 0xe2c496, 0.07, pi / 2, o); H.ring(b, [[30.7, 8.31, 0.8], [30.7, 8.85]], RED, 0.17, pi / 2, o); H.ring(b, [[30.7, 8.85], [41.95, 14.8]], 0xe8c78e, asin(5.3 / 36), pi / 2, o) })
    b.quad([2.2, 0, 12.3], [-2.2, 0, 12.3], [-2.2, 8.31, 28], [2.2, 8.31, 28], PALE); b.quad([5, 8.31, 28], [-5, 8.31, 28], [-5, 8.31, 30.7], [5, 8.31, 30.7], 0xe2c496); b.quad([5, 8.31, 30.7], [-5, 8.31, 30.7], [-5, 11.03, 36], [5, 11.03, 36], PALE); b.quad([5, 11.03, 36], [-5, 11.03, 36], [-5, 11.03, 41], [5, 11.03, 41], PALE); return }
  // the low marble wall round it, the fourteen rows, the walk, eleven rows
  mir(b, () => { H.ring(b, [[L.r, 0, 0.75], [L.r, 0.12], [L.r - 0.05, 0.12], [L.r - 0.05, 0.5], [L.r - 0.12, 0.55, 0.85], [L.r - 0.12, L.y], [L.r, L.y]], [SHADE, SHADE, 0xc98560, WHITE, WHITE, WHITE], gapA(L.r, T.channel), pi / 2) })
  H.seating(b, { ...L, deep: T.deep, rise: T.rise, gaps: LOWGAP, first: 0.02, step: 0.1, colors: [[1.3, 1.08, 0.74], [0.9, 0.77, 0.54]] })
  mir(b, () => { H.ring(b, [[W[0], W[2] - T.rise, 0.7], [W[0], W[2]], [W[1], W[2], 0.85]], [WARM, 0xe2c496], gapA(28, T.channel), pi / 2, { vary: 0.03 }); for (const [a, z] of H.left(W[1], [{ straight: T.base }, ...T.doors.map((q) => [q, 1.15]), [pi / 4, T.broad]], 0.17, pi / 2)) { H.ring(b, [[W[1] - 0.02, W[2], 0.8], [W[1] - 0.02, U.y + 0.42]], RED, a, z); H.ring(b, [[W[1] - 0.06, U.y + 0.42, 0.8], [W[1] - 0.06, U.y + 0.52], [W[1] + 0.18, U.y + 0.52]], [1, 0.87, 0.62], a, z); H.ring(b, [[W[1] + 0.18, U.y, 0.7], [W[1] + 0.18, U.y + 0.52]], WARM, a, z, { out: true }) } })
  slab(b, -T.base, T.base, W[0] - 0.2, W[1], W[2] + 0.012, 0xecd3a4)
  H.seating(b, { ...U, deep: T.deep, rise: T.rise, gaps: HIGHGAP, first: 0.5, step: 0.095, colors: [[1.24, 0.92, 0.54], [0.86, 0.68, 0.42]] })
  for (const a of T.lowStairs) H.steps(b, a, { ...L, deep: T.deep, rise: T.rise }, T.aisle, TREADS, RISER); for (const a of T.highStairs) H.steps(b, a, { ...U, deep: T.deep, rise: T.rise }, abs(abs(a) - pi / 4) < 0.01 ? T.broad : T.aisle, TREADS, RISER)
  for (const s of SIDES) { const a = (s * pi) / 4; H.stand(b, a, W[1] - 0.24, W[2], () => b.box(0, 0, 0, 2 * T.broad, T.rise / 2, 0.52, PALE, 'blrt')) } // the first step stands on the walk
  for (const a of T.doors) H.mouth(b, a, { ...U, deep: T.deep, rise: T.rise }, 4, 0.95, W[2], { wall: 0xe8b98a, rail: PALE })
  // the middle stair up to Venus, with water running down beside it
  const x = T.stair, step = (q, y0, y1, z, z1) => { const n = y1 - 0.05, e = z + 0.06; b.quad([q, y0, z], [-q, y0, z], [-q, n, z], [q, n, z], RISER, 0.9, 0.9); b.quad([q, n, z], [-q, n, z], [-q, y1, z], [q, y1, z], NOSE); b.quad([q, y1, z], [-q, y1, z], [-q, y1, e], [q, y1, e], NOSE); b.quad([q, y1, e], [-q, y1, e], [-q, y1, z1], [q, y1, z1], b.jit(TREADS, 0.04)) }, f = (y0, y1, z, z1) => step(x, y0, y1, z, z1) // every step with a darker edge, so that it can be counted from above and from below
  for (let i = 0; i < 4; i++) f(0.1875 * i, 0.1875 * (i + 1), 12.34 + 0.34 * i, i === 3 ? 14.06 : 12.7 + 0.34 * i); for (let i = 1; i <= 42; i++) f(0.75 + 0.18 * (i - 1), 0.75 + 0.18 * i, 13.7 + 0.34 * i, i === 42 ? W[0] + 0.2 : 14.06 + 0.34 * i)
  mir(b, (s) => { b.quad([x, 0, 13.7], [x, 0, 12.34], [x, 0.2, 12.34], [x, 0.75, 13.7], SHADE)
    for (let k = 0; k < L.rows; k++) { const z = L.r + k * T.deep - 0.02, y = L.y + k * T.rise, e = z + T.deep, g = T.channel + 0.02; if (s > 0 && k >= VIEWSEAT.from) { b.quad([g + 0.05, y - T.rise, z], [x, y - T.rise, z], [x, y, z], [g + 0.05, y, z], PALE, 0.7, 0.7); b.quad([g + 0.05, y + 0.012, z], [x, y + 0.012, z], [x, y + 0.012, e], [g + 0.05, y + 0.012, e], WHITE); continue } b.lit(0.25, () => { b.quad([g, y - 0.06, z], [x, y - 0.06, z], [x, y - 0.06, e], [g, y - 0.06, e], k % 2 ? WATER : SHINE); b.quad([g, y - (k ? T.rise : y) - 0.06, z], [x, y - (k ? T.rise : y) - 0.06, z], [x, y - 0.06, z], [g, y - 0.06, z], SHINE) }); b.box(x + 0.015, y - 0.3, z + T.deep / 2, 0.07, 0.62, T.deep, PALE, 'lrtf') }
    b.box(x + 0.2, 0, 12.9, 0.9, 0.42, 1.5, WHITE, 'fblr'); b.lit(0.25, () => slab(b, x - 0.2, x + 0.6, 12.2, 13.6, 0.34, WATER)) }) // the water ends in a small basin
  // the temple's steps
  for (let i = 0; i < 16; i++) { const z = TX.from + 0.34 * i, y = W[2] + 0.17 * i, q = 4.62; b.quad([q, y, z], [-q, y, z], [-q, y + 0.17, z], [q, y + 0.17, z], 0xd9b98a, 0.85, 0.85); b.quad([q, y + 0.17, z], [-q, y + 0.17, z], [-q, y + 0.17, i === 15 ? TX.porch + 0.11 : z + 0.36], [q, y + 0.17, i === 15 ? TX.porch + 0.11 : z + 0.36], b.jit(WHITE, 0.03)) }
  mir(b, () => { b.box(4.8, W[2], TX.from + 0.55, 0.42, 1.25, 1.1, WHITE, 'fblrt'); b.box(4.8, W[2], TX.from + 3.2, 0.36, 2.72, 5.2, WARM, 'bl'); b.box(4.8, W[2] + 2.72, TX.from + 3.2, 0.42, 0.14, 4.3, PALE, 'blrtd') })
  K.paving(b, { x0: -5, x1: 5, z0: TX.porch + 0.1, z1: TX.cella - 0.01, y: TX.y + 0.012, nx: 8, nz: 4, joint: 0, color: (i, j) => b.jit((i + j) % 2 ? PALE : 0xe0b594, 0.03) })
  for (const s of SIDES) { b.at(s * 4.8, W[2] + 1.25, TX.from + 0.55, () => { b.lathe([[0.3, 0], [0.12, 0.15], [0.12, 0.7], [0.4, 0.95], [0.34, 0.97, 0.6], [0, 0.9, 0.5]], 7, [BRONZE, BRONZE, GILT, BRONZE, DARK]); for (const [u, v, h] of [[0, 0, 1.4], [0.15, 0.06, 0.9]]) flame(b, u, 0.92, v, h) }); light(b, TX.from + 0.55, s * 4.6, W[2] + 3, 7, 1.1) }
  // the senators' chairs, brought in for the day
  for (const p of fill(crowd.rows(), crowd.options)) if (p.rank === 'senator' && p.y < 1) b.at(p.z, 0.03, T.cx - p.x, () => H.foldingChair(b, p.party % 3 ? WINE : RED), p.yaw + pi / 2)
  // chapels in the gallery beside the temple: Honour and Virtue, Felicity
  for (const [i, a] of T.shrines.entries()) H.stand(b, a, Q.wall - 0.05, Q.y, () => chapel(b, i), pi)
  // a cushion, a dropped mask, a jar: somebody was here
  for (const [a, r, c] of [[0.2, 23.6, RED], [0.33, 25.6, OCHRE], [0.24, 26.7, TEAL]]) { const k = floor((r - L.r) / T.deep); H.stand(b, a, r, L.y + k * T.rise, () => b.box(0, 0, 0, 0.5, 0.1, 0.42, c), 0.2) }
  // the box over each side passage
  mir(b, (s) => { const B = T.tribunal, w = B.z1 - B.z0, c = (B.z0 + B.z1) / 2; b.box(c, B.y - 0.42, -1.95, w, 0.42, 4.1, PALE, 'fblrtd'); b.box(c, B.y - 0.3, -1.95, w + 0.04, 0.16, 4.14, s > 0 ? 0xc98560 : TEAL, 'lr'); for (const [x, y, z, l, d] of [[c, B.y, -3.85, w, 0.2], [B.z0 + 0.1, B.y, -1.84, 0.2, 3.78], [B.z1 - 0.1, B.y, -1.84, 0.2, 3.78]]) { b.box(x, y, z, l, 0.72, d, WHITE, 'fblr'); b.box(x, y + 0.72, z, l + 0.08, 0.1, d + 0.1, GILT, 'fblrt') }
    b.box(c, 0, -0.25, w, B.y - 0.42, 0.44, PALE, 'blr'); { const m = faceTo(c, -0.47, pi); pane(b, m, -w / 2, w / 2, 0.02, 1.2, 0.02, WINE); for (const u of [-1.5, 1.5]) { K.framed(b, m, u - 1.1, u + 1.1, 1.6, 3.8, GILT, u > 0 ? TEAL : RED, { t: 0.09 }); on(b, m, u, 3.4, 0.05, () => garland(b, 1.6, 0.4, 0.08, [GREEN, OCHRE, GREEN], 6)) } } for (const x of [B.z0 + 0.3, B.z1 - 0.3]) b.box(x, 0, -3.95, 0.5, B.y - 0.42, 0.42, PALE, 'fblr'); for (const x of [16.6, 18.2, 19.8]) b.at(x, B.y, -1.7, () => H.foldingChair(b, WINE), pi) })
}
function chapel(b, i) { // two small columns, a gable, statues within
  b.box(0, 0, 0.55, 2.9, 0.3, 1.1, PALE, 'flrt'); pane(b, faceTo(0, 0.04), -1.25, 1.25, 0.3, 3.2, 0, i ? TEAL : 0x8c2f26); for (const s of SIDES) b.at(s * 1.18, 0.3, 0.82, () => H.post(b, 2.75, 0.13, { stone: WHITE, n: 6, cap: 0.25, foot: 0.18 })); b.box(0, 3.05, 0.5, 2.9, 0.26, 1.0, PALE, 'flrd'); const f = faceTo(0, 1.02); b.tri(f(-1.5, 3.31, 0), f(1.5, 3.31, 0), f(0, 3.95, 0), i ? 0x8c2f26 : NAVY)
  for (const s of SIDES) b.quad(...(s > 0 ? [[1.55, 3.3, 1.1], [1.55, 3.3, 0], [0, 4.0, 0], [0, 4.0, 1.1]] : [[-1.55, 3.3, 0], [-1.55, 3.3, 1.1], [0, 4.0, 1.1], [0, 4.0, 0]]), 0xd9683c); for (const s of SIDES) bar(b, f, s * 1.55, 3.3, 0, 3.98, 0.12, 0.12, PALE)
  if (i) b.at(0, 0.3, 0.45, () => { K.figure(b, 'lady', { stone: WHITE, robe: 0xe8c7a8, cloak: 0xc06a4c, fine: 0, spear: false }); b.limb([0.16, 0.6, 0.12], [0.26, 0.95, 0.12], 0.03, 0.08, GILT, 5); b.blob(0.27, 0.99, 0.12, 0.08, 0.06, 0.07, 0x9c4a50, 5) }, 0, 2.3) // Felicity with her horn of plenty
  else { b.at(-0.5, 0.3, 0.45, () => K.figure(b, 'toga', { stone: WHITE, robe: PALE, cloak: 0xc06a4c, fine: 0 }), 0.15, 2.15); b.at(0.5, 0.3, 0.45, () => K.figure(b, 'general', { stone: WHITE, metal: GILT, cloak: 0x9c3a2a, fine: 0, robe: PALE }), -0.15, 2.15) } // Honour in his toga, Virtue in arms
}
// ---- the stage: boards, a low front wall, and a painted front of wood
const SC = { z: T.stage.back, y: T.stage.y, xs: [4.7, 8.3, 12.9, 16.6, 20.6, 24.6, 28.1], base: 0.9, h: 4.6 }
function stage(b) {
  const N = near(b), Y = T.stage.y, z0 = T.stage.back, z1 = T.stage.front, X = T.stage.half, s1 = T.stage.steps
  if (!N) { slab(b, -X, X, z0, z1, Y, BOARD); pane(b, faceTo(0, z1), -X, X, 0, Y, 0, 0xc98560); const m = faceTo(0, z0); for (let i = 0; i < 14; i++) pane(b, m, -X + (2 * X * i) / 14, -X + (2 * X * (i + 1)) / 14, Y, 6.8, 0, i === 6 || i === 7 ? 0xd9a24a : i % 2 ? 0xa8402c : 0x3f7d7f); pane(b, m, -X, X, 6.8, 8.5, 0.05, 0xf0d9a8); return }
  const n = 38; for (let i = 0; i < n; i++) { const a = -X + (2 * X * i) / n; slab(b, a, a + (2 * X) / n, z0, z1 - 0.2, Y, b.jit(i % 3 ? BOARD : 0xa8754a, 0.06)) } b.box(0, Y - 0.12, z1 - 0.1, 2 * X, 0.14, 0.3, 0x8a5434, 'ft')
  const f = faceTo(0, z1); for (const s of SIDES) { const [a, c] = s > 0 ? [s1, X] : [-X, -s1]; pane(b, f, a, c, 0, Y - 0.12, 0, 0xf0d9a8); pane(b, f, a, c, 0, 0.2, 0.03, WINE); for (let i = 0; i < 9; i++) { const u = a + ((i + 0.5) * (c - a)) / 9; pane(b, f, u - 1.1, u + 1.1, 0.3, 0.98, 0.03, i % 2 ? TEAL : RED); if (i % 2 === 0) on(b, f, u, 0.9, 0.05, () => garland(b, 1.8, 0.4, 0.06, [GREEN, OCHRE, GREEN], 4)) } }
  for (let i = 0; i < 6; i++) { const d = (i + 1) * 0.34, y = Y - 0.17 * (i + 1), w = s1 + d; b.box(0, 0, z1 + d / 2, 2 * w, y, d, WHITE, 'flr'); b.quad([-w, y, z1 + d], [w, y, z1 + d], [w, y, z1 + (i ? 0 : -0.05)], [-w, y, z1 + (i ? 0 : -0.05)], b.jit(WHITE, 0.03)) }
  // boards of the passage through the house, and its steps
  const R = T.royal, g = R.half; slab(b, -g, g, -13.2, z0, Y, 0xc99a64); for (let i = 0; i < 4; i++) { const z = -13.2 - 0.34 * i, y = Y - 0.17 * i, q = i === 3 ? T.stage.house : z - 0.34; b.quad([g, y - 0.17, z], [-g, y - 0.17, z], [-g, y, z], [g, y, z], SHADE); slab(b, -g, g, q, z, y - 0.17, PALE) }
  scene(b)
  for (const [i, [who, Xs, z, t]] of PLAYERS.entries()) b.at(z, Y, Xs, () => { const p = { queen: { robe: 0x8c2f4a, cloak: OCHRE, hair: 0x5a2f1c, pose: 1 }, king: { robe: 0xf0d9a8, cloak: 0x7c2a5a, hair: 0x7a6a5a, pose: 0 }, slave: { robe: 0xd9892f, cloak: 0x6b4a2c, kind: 'comic', skin: 0xb9704a, pose: 2, high: 0 }, chorus: { robe: i % 2 ? TEAL : 0x5f8a80, cloak: PALE, pose: 2, high: 0 } }[who]; if (p) H.player(b, p); else H.performer(b, who, who === 'piper' ? { robe: 0xe9c078, cloak: RED } : { robe: [ROSE, 0xf0d060, 0x9fc7bd][i % 3], cloak: [0xf6e7c4, 0xe07a5a, 0xf6e7c4][i % 3] }) }, t)
  for (const [i, [Xs, z, t]] of MULES.entries()) b.at(z, Y, Xs, () => H.mule(b, i ? 0x6b5444 : 0x9a7a5c, i), t)
  b.at(BOWLS[1], Y, BOWLS[0], () => { for (let i = 0; i < 11; i++) { const k = i < 6 ? 0 : i < 10 ? 1 : 2, a = i * 2.4, r = [0.85, 0.5, 0.12][k]; b.at(sin(a) * r, k * 0.24, cos(a) * r, () => b.lathe([[0.14, 0], [0.34, 0.12], [0.4, 0.26], [0.33, 0.26], [0, 0.1, 0.6]], 7, [i % 3 ? 0xc98a38 : 0xd8d4c4, GILT, BRONZE, DARK]), a, 1, (fleck(i) - 0.5) * 0.7, (fleck(i, 2) - 0.5) * 0.5) } }) // the bowls of the Trojan Horse
}
function scene(b) { // a palace painted on boards: three doors, slim columns, views between them
  const m = faceTo(0, SC.z), Y = SC.y, yb = Y + SC.base, top = yb + SC.h, X = T.stage.half, R = T.royal, D = T.side
  const holes = [[-R.half, R.half, 0, Y + R.high]]
  K.veneer(b, m, -X, X, [[Y, yb, WINE, 0.03], [yb, yb + 0.1, OCHRE, 0.05], [yb + 0.1, top, 0xd9583a]], { holes, du: 7 })
  const E = [0, ...SC.xs]
  mir(b, (s) => {
    for (let i = 0; i < SC.xs.length; i++) { // panels between the columns
      const a = i ? SC.xs[i - 1] + 0.42 : R.half + 0.75, c = SC.xs[i] - 0.42, u = (a + c) / 2, w = (c - a) / 2; if (i === 2) continue
      if (w > 0.8) { K.framed(b, m, a, c, yb + 0.3, top - 0.25, 0xf3d79a, [0x2f7f82, 0, 0x24506b, 0x8c2f26, 0x3f7d7f, 0xb23a26, 0x24506b][i] || 0x24506b, { t: 0.12, h: 0.02 }); on(b, m, u, yb + 0.45, 0.06, () => view(b, w - 0.2, SC.h - 0.95, [5, 1, 0, 3, 2, 4, 6][i])) } }
    const u = D.doors[1]; leaves(b, m, u, D.half, D.high, Y, 0x9b5a30); for (const e of SIDES) bar(b, m, u + e * 1.65, Y + D.high + 0.55, u, Y + D.high + 1.25, 0.16, 0.34, GILT); on(b, m, u, Y + D.high + 0.66, 0.12, () => H.mask(b, 'comic', {}), 0)
    // columns of wood, painted like yellow marble, on a low step
    for (const x of SC.xs) b.at(x, Y, SC.z + 0.42, () => { b.box(0, 0, -0.1, 0.62, SC.base, 0.62, 0x9c3a2a, 'flr'); b.box(0, SC.base, -0.1, 0.72, 0.08, 0.72, OCHRE, 'flrtd'); b.at(0, SC.base + 0.08, 0, () => H.post(b, SC.h - 0.08, 0.17, { stone: 0xeeb751, white: PALE, n: 6, cap: 0.42, foot: 0.2 })) })
    for (const x of SC.xs) b.box(x, top, SC.z + 0.4, 0.62, 0.72, 0.66, PALE, 'flrd')
    // upper storey: small windows with shutters, gilt shields, a light cornice
    for (let i = 0; i < SC.xs.length; i++) { const a = i ? SC.xs[i - 1] : 2.6, c = SC.xs[i], u = (a + c) / 2; pane(b, m, a + 0.2, c - 0.2, top + 0.95, top + 2.1, 0.03, i % 2 ? 0xf0c070 : 0x3f7d7f); if (i % 2) on(b, m, u, top + 1.52, 0.05, () => b.at(0, 0, 0, () => b.lathe([[0.46, 0], [0.38, 0.1], [0, 0.18]], 9, [GILT, 0xb23a26]), 0, 1, pi / 2)); else { pane(b, m, u - 0.42, u + 0.42, top + 1.05, top + 2.0, 0.055, DARK); for (const e of SIDES) pane(b, m, u + e * 0.62 - 0.2, u + e * 0.62 + 0.2, top + 1.05, top + 2.0, 0.07, 0x9b5a30) } b.box(c, top + 0.72, SC.z + 0.2, 0.26, 1.5, 0.26, OCHRE, 'flr') }
  })
  pane(b, m, -X, X, top + 0.7, top + 2.2, 0, 0xf3d79a); K.run(b, m, -X, X, [[0, top], [0.12, top], [0.12, top + 0.22], [0.02, top + 0.24], [0.02, top + 0.5], [0.3, top + 0.62], [0.32, top + 0.76], [0, top + 0.78]], [SHADE, PALE, PALE, NAVY, PALE, PALE, PALE], { step: 9 }); K.swags(b, m, -X, X, top + 0.24, 0.26, { wide: 1.6, h: 0.05, color: 0xf3d79a }); K.run(b, m, -X, X, [[0, top + 2.15], [0.3, top + 2.3], [0.34, top + 2.46], [-0.3, top + 2.46]], [PALE, OCHRE, WOOD], { step: 9 })
  // the king's door in the middle: a porch of two gilded columns and a gable
  for (const s of SIDES) b.at(s * 2.35, Y, SC.z + 0.82, () => { b.box(0, 0, 0, 0.66, 0.7, 0.66, 0x9c3a2a); b.box(0, 0.7, 0, 0.76, 0.09, 0.76, OCHRE, 'fblrtd'); b.at(0, 0.79, 0, () => K.column(b, { ...K.orderOf(4.7, 0.2), shaft: 0xf0c060, white: WHITE, acanthus: GILT, fluted: true, slim: true })) })
  const yp = Y + 5.45; b.box(0, yp, SC.z + 0.55, 5.6, 0.62, 1.1, PALE, 'flrd'); pane(b, faceTo(0, SC.z + 1.1), -2.6, 2.6, yp + 0.14, yp + 0.48, 0.02, NAVY); const f = faceTo(0, SC.z + 1.12); b.tri(f(-3, yp + 0.62, 0), f(3, yp + 0.62, 0), f(0, yp + 1.95, 0), 0xb23a26); for (const s of SIDES) { bar(b, f, s * 3.05, yp + 0.66, 0, yp + 2.0, 0.22, 0.2, PALE); b.quad(...(s > 0 ? [[3.05, yp + 0.75, SC.z + 1.3], [3.05, yp + 0.75, SC.z], [0, yp + 2.1, SC.z], [0, yp + 2.1, SC.z + 1.3]] : [[-3.05, yp + 0.75, SC.z], [-3.05, yp + 0.75, SC.z + 1.3], [0, yp + 2.1, SC.z + 1.3], [0, yp + 2.1, SC.z]]), 0xd9683c) }
  on(b, f, 0, yp + 0.72, 0.04, () => H.mask(b, 'tragic', { hair: GILT }), 0); for (const s of SIDES) { K.framed(b, m, s * (R.half + 0.22) - 0.2, s * (R.half + 0.22) + 0.2, Y, Y + R.high + 0.2, GILT, 0xf3d79a, { t: 0.07, h: 0.08 }); const w = s * (R.half + 0.02), q = [[w, Y, SC.z - 0.5], [w, Y, SC.z], [w, Y + R.high, SC.z], [w, Y + R.high, SC.z - 0.5]]; b.quad(...(s > 0 ? q : q.reverse()), WOOD) } bar(b, m, -R.half - 0.5, Y + R.high + 0.3, R.half + 0.5, Y + R.high + 0.3, 0.4, 0.16, GILT)
  for (const s of SIDES) for (const e of SIDES) { const a = e > 0 ? R.half - 0.12 : R.half - 0.02; b.both(() => b.quad([s * a, Y + 0.05, SC.z - 0.35], [s * a, Y + 0.05, SC.z - 1.7], [s * a, Y + R.high - 0.1, SC.z - 1.7], [s * a, Y + R.high - 0.1, SC.z - 0.35], 0xa8602f)) }
}
function view(b, w, h, k) { // a painted prospect, w to each side: a round temple in a garden, a street of columns, or a mask on a ledge
  const f = faceTo(0, 0), q = (l, r, y, Y, o, c) => pane(b, f, l, r, y, Y, o, c), poly = (l, o, c) => { const p = l.map(([x, y]) => f(x, y, o)); for (let i = 1; i < p.length - 1; i++) b.tri(p[0], p[i], p[i + 1], c) }
  if (k % 3 === 1 || k === 0) { q(-w, w, 0, h, 0, SKY); q(-w, w, 0, h * 0.3, 0.012, 0x86a060); const r = min(w * 0.62, 1.1); poly([[-r, h * 0.62], [r, h * 0.62], [0, h * 0.86]], 0.024, 0xc9603c); q(-r, r, h * 0.55, h * 0.63, 0.036, PALE); for (const x of [-0.9, -0.34, 0.34, 0.9]) q(x * r - 0.08, x * r + 0.08, h * 0.2, h * 0.56, 0.03, 0xf3d79a); q(-r * 1.1, r * 1.1, h * 0.14, h * 0.2, 0.036, PALE); q(-0.14, 0.14, h * 0.2, h * 0.44, 0.024, GILT) }
  else if (k % 3 === 2) { q(-w, w, 0, h, 0, 0x5f97a0); for (const s of SIDES) { const p = [[s * w, 0], [s * w * 0.35, h * 0.2], [s * w * 0.35, h * 0.62], [s * w, h * 0.92]]; poly(s > 0 ? p.reverse() : p, 0.012, 0xe9b060); for (const t of [0.15, 0.5, 0.85]) { const x = s * w * (1 - 0.65 * t); q(x - 0.07 * (1.4 - t), x + 0.07 * (1.4 - t), h * 0.2 * t, h * (0.9 - 0.3 * t), 0.024, PALE) } } poly([[-w, 0], [w, 0], [w * 0.35, h * 0.2], [-w * 0.35, h * 0.2]], 0.012, 0xd9b98a) }
  else { q(-w, w, h * 0.18, h * 0.24, 0.03, OCHRE); b.at(0, h * 0.24, 0.02, () => H.mask(b, k ? 'satyr' : 'tragic', k ? { skin: 0xb8643e, hair: 0x3f6a3a } : {}), 0, 1.3); garlandAt(b, w * 1.7, h * 0.88) }
}
const garlandAt = (b, w, y) => b.at(0, y, 0.02, () => garland(b, w, 0.45, 0.09, [GREEN, 0x8aa050, OCHRE], 7))
function cella(b) { // Venus the Victorious in her room
  const z0 = TX.cella + 0.6, z1 = T.flat - 0.75, x = 4.7, y = TX.y, top = YB - 0.4, bands = [[y, y + 0.4, WHITE, 0.05], [y + 0.4, y + 1.6, 0x8c2f26], [y + 1.6, y + 1.74, GILT, 0.04], [y + 1.74, top - 0.9, 0xc9583e], [top - 0.9, YB + 0.05, NAVY]]
  K.paving(b, { x0: -x, x1: x, z0, z1, y: y + 0.012, nx: 7, nz: 5, joint: 0.03, bed: 0x9c5a48, color: (i, j) => b.jit((i + j) % 2 ? PALE : 0xd9b090, 0.03) })
  for (const [m, a, c] of [[faceTo(x, 0, -pi / 2), z0, z1], [faceTo(-x, 0, pi / 2), -z1, -z0], [faceTo(0, z1, pi), -x, x]]) K.veneer(b, m, a, c, bands, { du: 2.4 }); K.veneer(b, faceTo(0, z0), -x, x, bands, { du: 2, holes: [[-TX.door, TX.door, y, y + TX.high]] })
  K.joists(b, under(0, top, 0), -x, x, z0, z1, { n: 6, color: WOOD, back: 0xc9a06a })
  for (const s of SIDES) { b.at(s * (TX.door + 0.03), y, z0 + 0.7, () => b.box(0, 0, 0, 0.09, TX.high - 0.1, 1.4, 0x9b5a30, 'fblrt')); b.at(s * 3.2, y, z1 - 1.0, () => K.lampStand(b, 2.2)); light(b, z1 - 1.0, s * 3.2, y + 2.6, 6, 0.8) }
  light(b, z0 + 1.2, 0, y + 1.6, 3.5, 0); b.at(0, y, TX.statue + 0.5, () => { b.box(0, 0, 0, 2.7, 0.18, 2.2, SHADE); b.box(0, 0.18, 0, 2.4, 1.1, 1.9, [1.18, 1.06, 0.82], 'fblr'); b.box(0, 1.28, 0, 2.6, 0.16, 2.1, PALE, 'fblrtd'); const f = faceTo(0, 0.95); on(b, f, 0, 1.05, 0.02, () => garland(b, 1.9, 0.4, 0.1, [0xd8527a, GREEN, 0xe88aa0], 8))
    b.at(0, 1.44, 0, () => { K.figure(b, 'lady', { stone: [1.14, 1.0, 0.8], robe: 0xf0cdb8, cloak: 0xb04a5a, metal: GILT, fine: 2, spear: false }); b.at(0, 0.985, 0, () => b.lathe([[0.066, 0], [0.074, 0.03], [0.05, 0.03]], 8, GILT)); b.at(-0.24, 0.5, 0.2, () => { b.lathe([[0.05, 0], [0.065, 0.06], [0.05, 0.12], [0, 0.15]], 6, GILT); b.box(0, 0.12, -0.02, 0.02, 0.05, 0.1, RED) }); b.at(0.33, 0, 0.02, () => { b.at(0, 0.2, 0.05, () => b.lathe([[0.19, 0], [0.13, 0.04], [0, 0.07]], 10, [GILT, 0x3f7d7f, GILT]), -0.25, 1, pi / 2 - 0.15); b.limb([-0.09, 0, -0.03], [-0.05, 1.12, -0.03], 0.012, 0.01, WOOD, 4) }) }, 0, 3.0) // a helmet in her hand, a shield at her side
  }, pi)
}
function lampsIn(b) {
  for (const s of SIDES) { for (const a of [0.52, 1.03]) { const [x, z] = spot(s * a, T.high.r + 4 * T.deep - 0.02); sconce(b, x, T.walk[2] + 2.72, z, Math.atan2(cos(s * a), -sin(s * a)), { power: 4, halo: 0.7 }) } for (const z of PASSLAMPS) light(b, -3.5, s * z, 3.7, 6, 0)
    for (const z of [4.7, 16.6, 28.1]) { light(b, -10.4, s * z, 4.6, 5, 0.8); inT(b, () => flame(b, s * z, 4.0, -10.66)) } inT(b, () => { for (const z of [2.9, 27.6]) b.at(s * z, T.stage.y, -4.6 - (z < 9 ? 0 : 0.6), () => K.lampStand(b, 1.9)) }); light(b, -4.6, s * 2.9, 3.7, 6, 0.9); light(b, -5.2, s * 27.6, 3.7, 6, 0.9) }
}
// ------------------------------------------------------------------------------------------------------------ the portico
const CB = G.col, EY = W0 + CB.h, UP = EY + G.beam, RIDGE = 8.05
function portico(b) {
  const N = near(b), xw = G.x0, xe = G.east, zi = G.inner, zo = G.outer, zc = CB.z, xm = (xw + xe) / 2
  // floors: walks, steps to the court, the hundred columns
  const tile = (i, j) => b.jit((i + j) % 2 ? 0xead6b0 : 0xd9b98a, N ? 0.035 : 0), ex0 = CB.x0 + 0.5, ex1 = CB.x1 - 0.5, ez = zc - 0.5
  if (N) { const o = { y: W0, joint: 0, color: tile }; for (const s of SIDES) K.paving(b, { x0: xw - 0.02, x1: xe, z0: min(s * ez, s * zi), z1: max(s * ez, s * zi), nx: 34, nz: 2, ...o }); K.paving(b, { x0: xw - 0.02, x1: ex0, z0: -ez, z1: ez, nx: 2, nz: 18, ...o }); K.paving(b, { x0: ex1, x1: xe, z0: -ez, z1: ez, nx: 2, nz: 18, ...o }) }
  else { for (const s of SIDES) slab(b, xw, xe, min(s * ez, s * zi), max(s * ez, s * zi), W0, 0xe2c79c); slab(b, xw, ex0, -ez, ez, W0, 0xe2c79c); slab(b, ex1, xe, -ez, ez, W0, 0xe2c79c) }
  for (let i = 0; i < 3; i++) { const e = i * 0.34, y = W0 - 0.17 * (i + 1), a = ex0 + e, c = ex1 - e, z = ez - e; for (const [p, q, r, s] of [[[c, y, z], [a, y, z], [a, y + 0.17, z], [c, y + 0.17, z]], [[a, y, -z], [c, y, -z], [c, y + 0.17, -z], [a, y + 0.17, -z]], [[a, y, z], [a, y, -z], [a, y + 0.17, -z], [a, y + 0.17, z]], [[c, y, -z], [c, y, z], [c, y + 0.17, z], [c, y + 0.17, -z]]]) b.quad(p, q, r, s, PALE, 0.8, 0.8); if (N && i < 2) { const h = 0.36; for (const s of SIDES) slab(b, a, c, min(s * z, s * (z - h)), max(s * z, s * (z - h)), y, PALE); slab(b, a, a + h, -z, z, y, PALE); slab(b, c - h, c, -z, z, y, PALE) } }
  for (const [i, [x, z]] of WALKCOLS.entries()) if (N || i % 3 === 1) b.at(x, W0, z, () => H.post(b, CB.h, CB.r, { stone: [1.14, 1.04, 0.8], white: PALE, slim: true }))
  // beams over them, ceilings, walls
  const g = G.gate, HL = G.hall, frieze = 0xc98560, hb = HL.half + 0.5
  const beam = (m, u0, u1) => { K.run(b, m, u0, u1, N ? [[0, EY, 0.8], [0, EY + 0.3], [0.05, EY + 0.32], [0.01, EY + 0.33], [0.01, EY + 0.58], [0.24, EY + 0.68, 0.75], [0.26, UP], [0, UP]] : [[0, EY, 0.8], [0.2, UP]], N ? [PALE, PALE, PALE, frieze, PALE, PALE, PALE] : PALE, { step: N ? 9 : 99 }); if (N) { pane(b, (u, v, h) => m(-u, v, -0.6 - h), -u1, -u0, EY, UP, 0, PALE); b.quad(m(u0, EY, -0.6), m(u1, EY, -0.6), m(u1, EY, 0), m(u0, EY, 0), SHADE) } }
  beam(faceTo(0, -zc + 0.3), CB.x0 - 0.3, CB.x1 + 0.3); beam(faceTo(0, zc - 0.3, pi), -CB.x1 - 0.3, -CB.x0 + 0.3); beam(faceTo(CB.x0 + 0.3, 0, pi / 2), -zc, zc); for (const s of SIDES) beam(faceTo(CB.x1 - 0.3, 0, -pi / 2), s > 0 ? hb : -zc, s > 0 ? zc : -hb)
  if (N) { const o = { deep: 0.2, wide: 0.22, color: 0xa8683c, back: 0xe6c79a }, y = UP - 0.12; for (const s of SIDES) K.joists(b, under(0, y, 0), xw, xe, min(s * (zc - 0.3), s * zi), max(s * (zc - 0.3), s * zi), { n: 34, ...o }); K.joists(b, (u, v, h) => [v, y - h, -u], -zc + 0.3, zc - 0.3, xw, CB.x0 + 0.3, { n: 18, ...o }); for (const s of SIDES) K.joists(b, (u, v, h) => [v, y - h, -u], s > 0 ? hb : -zc + 0.3, s > 0 ? zc - 0.3 : -hb, CB.x1 - 0.3, xe, { n: 6, ...o }) }
  // the walls behind the walks: a dark red foot, coloured panels, pictures by famous hands
  const bands = (top = UP + 0.1) => (N ? [[W0, W0 + 1.5, WINE], [W0 + 1.5, W0 + 1.62, OCHRE, 0.03], [W0 + 1.62, top, STUCCO]] : [[W0, W0 + 1.5, WINE], [W0 + 1.5, top, STUCCO]])
  const n = faceTo(0, -zi), s = faceTo(0, zi, pi), e = faceTo(xe, 0, -pi / 2), R = G.recess, P0 = G.passage
  K.veneer(b, n, xw, xe, bands(), { holes: [[g.x - g.half, g.x + g.half, W0, W0 + g.high]], du: 5 }); K.veneer(b, s, -xe, -xw, bands(), { du: 5 })
  const eh = [[-R.z - R.half, -R.z + R.half, W0, W0 + R.high], [R.z - R.half, R.z + R.half, W0, W0 + R.high], [P0.z0, P0.z1, W0, W0 + 4.4]]; for (const q of SIDES) K.veneer(b, e, q > 0 ? HL.half : -zi, q > 0 ? zi : -HL.half, bands(RIDGE), { holes: eh, du: 9 })
  if (N) { let k = 0; for (const [m, us] of [[n, [-20.6, -13.5, -1.5, 8.5, 16.6, 37.5, 49.5, 61.5, 67.5, 73.5]], [s, [-73, -66.5, -51, -36, -19.5, -1.5, 14]]]) for (const u of us) panel(b, m, u, k++) ; picture(b, n, 25.0 - 4, 0); picture(b, n, 33.5, 1); picture(b, s, -23, 2); picture(b, e, 11.4, 3, 0.8); leaves(b, faceTo(0, zi, pi, W0), -G.house.x, G.house.half, G.house.high, 0, 0x6d3c24) }
  // roofs round the court, mitred at the corners
  const ey = G.eave + 0.05, up = (t) => ey + (RIDGE - ey) * t, X0 = (t) => ex0 + 0.12 + (xw + 0.05 - ex0) * t, X1 = (t) => ex1 - 0.12 + (xe + 0.4 - ex1) * t, Z = (t) => ez - 0.12 + (zi + 0.35 - ez + 0.12) * t
  roof(b, (u, t, h) => [X0(t) + (X1(t) - X0(t)) * u, up(t) + h, -Z(t)], 96); roof(b, (u, t, h) => [X1(t) + (X0(t) - X1(t)) * u, up(t) + h, Z(t)], 96); roof(b, (u, t, h) => [X0(t), up(t) + h, Z(t) - 2 * Z(t) * u], 60)
  roof(b, (u, t, h) => [X1(t), up(t) + h, -Z(t) + (Z(t) - hb) * u], 23); roof(b, (u, t, h) => [X1(t), up(t) + h, hb + (Z(t) - hb) * u], 23)
  if (N) { const y = G.eave + 0.045, c = 0xc9a06a, a = ex0 + 0.12, e = ex1 - 0.12, z = ez - 0.12, i = zc - 0.25; for (const [r, s] of [[-i, -z], [z, i]]) b.quad([a, y, r], [e, y, r], [e, y, s], [a, y, s], c); b.quad([CB.x0 + 0.25, y, -zc], [a, y, -zc], [a, y, zc], [CB.x0 + 0.25, y, zc], c); for (const [r, s] of [[-zc, -hb], [hb, zc]]) b.quad([e, y, r], [CB.x1 - 0.25, y, r], [CB.x1 - 0.25, y, s], [e, y, s], c) } // under the eaves
  if (N) { for (const x of [-12, 7, 24.6, 31.4, 47, 64.5]) lamp(b, x, 3.7, -zi + 0.45, 9, 0); for (const x of [-14.5, 5, 22, 36, 52, 67]) lamp(b, x, 3.7, zi - 0.45, 9, 0); for (const z of [-28, -13, 13, 28]) lamp(b, xw + 0.5, 3.7, z, 9, 0); for (const z of [-24.6, 24.6]) lamp(b, xe - 0.45, 3.7, z, 9, 0) } // the light of the torches in `walks`, on these walls and floors
  hundred(b, bands); shops(b); eastSide(b); hallOutside(b)
}
// What hangs and stands in the walks: only seen from within, so it is loaded with the garden.
function walks(b) {
  const xw = G.x0, xe = G.east, zi = G.inner, zc = CB.z, N = near(b); if (!N) return
  // gold curtains of Attalus's cloth, tied back between the columns
  if (N) { for (let i = 1; i < 30; i += 3) for (const q of SIDES) curtain(b, faceTo(CB.x0 + (i + 0.5) * 3, q * (zc + 0.05), q > 0 ? pi : 0), i); for (const j of [3, 6, 11, 14]) curtain(b, faceTo(CB.x0 - 0.05, zc - (j + 0.5) * (2 * zc) / CB.nz, pi / 2), j) }
  if (N) { for (const [i, [who, x, z, t]] of STATUES.entries()) b.at(x, W0, z, () => famous(b, who, i), t)
    for (const x of [-12, 7, 24.6, 31.4, 47, 64.5]) sconce(b, x, 3.4, -zi, 0, { power: 9, halo: 0.9 }); for (const x of [-14.5, 5, 22, 36, 52, 67]) sconce(b, x, 3.4, zi, pi, { power: 9, halo: 0.9 }); for (const z of [-28, -13, 13, 28]) sconce(b, xw + 0.02, 3.4, z, pi / 2, { power: 9, halo: 0.9 }); for (const z of [-24.6, 24.6]) sconce(b, xe, 3.4, z, -pi / 2, { power: 9, halo: 0.9 }) }
}
const HUE = [0xb23a26, 0x2f7f82, 0xe0a548, 0x24506b]
function panel(b, m, u, k) { K.framed(b, m, u - 1.15, u + 1.15, W0 + 2.05, W0 + 4.5, k % 4 === 2 ? WINE : GILT, HUE[k % 4], { t: 0.08 }) }
function curtain(b, m, i) { // cloth of gold on a rod, drawn to both sides
  const y1 = EY - 0.12, y0 = W0 + 0.35, w = 1.12; bar(b, m, -w - 0.05, y1 + 0.03, w + 0.05, y1 + 0.03, 0.06, 0.06, BRONZE)
  for (const s of SIDES) { const F = [[0, 0.0], [0.16, 0.1], [0.32, 0], [0.48, 0.12], [0.62, 0.02]], X = (j, t) => s * (w - F[j][0] * (t === 1 ? 1.35 : t ? 0.32 : 0.8)), V = [y0, y0 + 1.7, y1]; b.sway(0.04, () => b.both(() => { for (let j = 0; j < 4; j++) for (const [a, c, k0, k1] of [[0, 1, 0, 0.5], [1, 2, 0.5, 1]]) { const q = [m(X(j, k0), V[a], F[j][1]), m(X(j + 1, k0), V[a], F[j + 1][1]), m(X(j + 1, k1), V[c], F[j + 1][1]), m(X(j, k1), V[c], F[j][1])]; b.quad(...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), j % 2 ? 0xffc64a : 0xdf9a28, 0.85, 0.85, 1.05, 1.05) } })); pane(b, m, min(s * w, s * (w - 0.24)), max(s * w, s * (w - 0.24)), y0 + 1.62, y0 + 1.76, 0.14, RED) }
}
// Pictures Pliny names here: 0 Cadmus and Europa, 1 the great sacrifice of oxen, 2 Alexander, 3 the man with a shield.
function picture(b, m, u, k, s = 1) {
  const w = 1.7 * s, y = W0 + 1.95, h = 2.5, Q = (x, v, o) => m(u + x * w, y + v * h, o), poly = (l, c, o) => { const p = l.map(([x, v]) => Q(x, v, o)); for (let i = 1; i < p.length - 1; i++) b.tri(p[0], p[i], p[i + 1], c) }
  K.framed(b, m, u - w - 0.14, u + w + 0.14, y - 0.14, y + h + 0.14, WOOD, [0x9cc2c4, 0xe9c98c, 0xd9a860, 0x7f9f92][k], { t: 0.14 }); const sk = 0xc98556
  const man = (x, v, t, robe, o) => { poly([[x - 0.1 * t, v], [x + 0.12 * t, v], [x + 0.07 * t, v + 0.5 * t], [x - 0.07 * t, v + 0.5 * t]], robe, o); poly([[x - 0.04 * t, v + 0.5 * t], [x + 0.045 * t, v + 0.5 * t], [x + 0.045 * t, v + 0.64 * t], [x - 0.04 * t, v + 0.64 * t]], sk, o + 0.012); poly([[x - 0.055 * t, v + 0.59 * t], [x + 0.05 * t, v + 0.6 * t], [x + 0.03 * t, v + 0.68 * t], [x - 0.05 * t, v + 0.67 * t]], 0x4a2a1c, o + 0.024) }
  const beast = (x, v, t, c, o) => { poly([[x - 0.3 * t, v + 0.2 * t], [x + 0.26 * t, v + 0.2 * t], [x + 0.3 * t, v + 0.52 * t], [x - 0.28 * t, v + 0.48 * t]], c, o); poly([[x + 0.24 * t, v + 0.36 * t], [x + 0.46 * t, v + 0.4 * t], [x + 0.42 * t, v + 0.6 * t], [x + 0.26 * t, v + 0.56 * t]], c, o + 0.012); for (const e of [-0.24, -0.1, 0.14, 0.23]) poly([[x + (e - 0.03) * t, v], [x + (e + 0.03) * t, v], [x + (e + 0.035) * t, v + 0.24 * t], [x + (e - 0.035) * t, v + 0.24 * t]], c, o - 0.01); for (const e of [0.3, 0.42]) poly([[x + e * t, v + 0.57 * t], [x + (e + 0.03) * t, v + 0.57 * t], [x + (e + 0.05) * t, v + 0.72 * t]], 0xf6e7c4, o + 0.02) }
  poly([[-1, 0], [1, 0], [1, 0.2], [-1, 0.26]], [0x2f7f82, 0xb98352, 0xa8703c, 0x8a7a4a][k], 0.085)
  if (k === 0) { beast(-0.1, 0.08, 1.35, 0xfff1dc, 0.1); man(0.0, 0.52, 0.62, 0xd8527a, 0.14); poly([[-0.02, 0.9], [0.1, 0.88], [-0.45, 0.98], [-0.5, 0.86]], 0xe88aa0, 0.15); man(0.78, 0.18, 0.95, 0x24506b, 0.11) }
  if (k === 1) { beast(0.1, 0.08, 1.5, 0x3a2a24, 0.1); man(-0.72, 0.1, 1.15, 0xf6e7c4, 0.12); man(0.82, 0.1, 1.05, RED, 0.12); poly([[-0.05, 0.42], [0.12, 0.42], [0.12, 0.88], [-0.05, 0.86]], RED, 0.13) }
  if (k === 2) { beast(-0.05, 0.08, 1.4, 0x7a4a2c, 0.1); man(0, 0.5, 0.72, 0x9c2f5a, 0.14); poly([[-0.62, 0.72], [0.75, 0.9], [0.75, 0.93], [-0.62, 0.75]], 0xf6e7c4, 0.17) }
  if (k === 3) { man(0, 0.12, 1.25, 0xc9603c, 0.1); on(b, m, u + 0.24 * w, y + 0.5 * h, 0.13, () => b.at(0, 0, 0, () => b.lathe([[0.4, 0], [0.3, 0.03], [0, 0.05]], 10, [GILT, 0x3f7d7f]), 0, 1, pi / 2)); poly([[-0.8, 0.1], [-0.66, 0.1], [-0.3, 0.95], [-0.36, 0.98]], 0x8a5434, 0.09); poly([[0.55, 0.1], [0.69, 0.1], [0.42, 0.98], [0.36, 0.95]], 0x8a5434, 0.09); for (let i = 0; i < 4; i++) poly([[-0.62 + i * 0.09, 0.22 + i * 0.2], [0.58 - i * 0.05, 0.22 + i * 0.2], [0.57 - i * 0.05, 0.25 + i * 0.2], [-0.61 + i * 0.09, 0.25 + i * 0.2]], 0x8a5434, 0.088) }
}
function famous(b, who, i) { // a statue on its base, its back to the wall
  const h = 1.0; b.box(0, 0, 0, 0.9, 0.14, 0.9, SHADE); b.box(0, 0.14, 0, 0.8, h - 0.28, 0.8, WHITE, 'fblr'); b.box(0, h - 0.14, 0, 0.92, 0.14, 0.92, PALE, 'fblrtd')
  b.at(0, h, 0, () => {
    if (who === 'poet') { b.at(0, 0, 0, () => K.figure(b, 'toga', { stone: WHITE, robe: PALE, cloak: [0xd9b98a, 0xb98a6a, 0x9fb0a0][i % 3], fine: 0, spear: false }), 0, 2.15); b.limb([-0.62, 0.92, 0.36], [-0.42, 1.02, 0.42], 0.07, 0.07, 0xf0dcae, 6) }
    else if (who === 'actress') { b.at(0, 0, 0, () => K.figure(b, 'lady', { stone: WHITE, robe: [0xe8b7a4, 0xe9c78a, 0xb7cfc4][i % 3], cloak: [0xb04a5a, TEAL, 0xc9803c][i % 3], fine: 0, spear: false }), 0, 2.1); b.at(-0.5, 0.88, 0.36, () => H.mask(b, i % 2 ? 'comic' : 'tragic'), -0.3, 0.5) }
    else if (who === 'eutychis') { b.at(0, 0, -0.1, () => K.figure(b, 'lady', { stone: WHITE, robe: 0xe9c78a, cloak: 0xb04a5a, spear: false }), 0, 2.15); for (let k = 0; k < 7; k++) { const x = -0.38 + (k % 4) * 0.25 + (k > 3 ? 0.12 : 0), z = k > 3 ? 0.34 : 0.14, t = 0.6 - (k > 3 ? 0.14 : 0); b.at(x, 0, z, () => { b.lathe([[0.1, 0, 0.7], [0.08, 0.5], [0.04, 0.72]], 5, k % 2 ? PALE : 0xe8b7a4); b.blob(0, 0.86, 0, 0.1, 0.13, 0.1, WHITE, 5) }, 0, t) } } // Eutychis; the children about her are a guess
    else { b.at(-0.16, 0, -0.08, () => K.figure(b, 'lady', { stone: WHITE, robe: 0xb7cfc4, cloak: 0xc9803c, spear: false }), 0, 2.15); b.at(0.24, 0, 0.22, () => { const g = 0x9d9488; b.at(0, 0.32, 0, () => b.lathe([[0, -0.28], [0.17, -0.18], [0.19, 0.1], [0, 0.26]], 6, g), 0, 1, pi / 2); for (const x of SIDES) for (const z of SIDES) b.limb([x * 0.1, 0.3, z * 0.14], [x * 0.1, 0, z * 0.14], 0.055, 0.06, g, 4, false); b.blob(0, 0.46, 0.3, 0.14, 0.15, 0.13, g, 6); b.limb([0, 0.42, 0.4], [0.03, 0.12, 0.5], 0.055, 0.03, g, 4); for (const x of SIDES) b.both(() => b.quad([x * 0.1, 0.56, 0.26], [x * 0.28, 0.54, 0.2], [x * 0.24, 0.34, 0.2], [x * 0.1, 0.36, 0.26], dim(g, 0.85))) }) } // and the one who bore an elephant
  })
}
function hundred(b, bands) { // two aisles, fifty columns to a row, open to the street in the north
  const N = near(b), Q = G.hundred, x0 = G.x0 + 0.1, x1 = G.x1 - 0.1, zo = G.outer, [za, zb] = Q.zs, y0 = W0 - 0.17, top = y0 + Q.h, g = G.gate, w = faceTo(0, -zo, pi)
  const st = (z, y) => b.quad([x1, y - 0.17, z], [x0, y - 0.17, z], [x0, y, z], [x1, y, z], PALE, 0.8, 0.8); st(za - 0.3 - 0.34, 0.17); slab(b, x0, x1, za - 0.64, za - 0.3, 0.17, PALE); st(za - 0.3, 0.34); st(zb - 0.3, W0)
  if (N) { K.paving(b, { x0, x1, z0: za - 0.3, z1: zb - 0.3, y: 0.34, nx: 40, nz: 1, joint: 0, color: (i) => b.jit(i % 2 ? 0xe9d3a8 : 0xdcc090, 0.03) }); K.paving(b, { x0, x1, z0: zb - 0.3, z1: -zo, y: W0, nx: 40, nz: 2, joint: 0, color: (i, j) => b.jit((i + j) % 2 ? 0xe9d3a8 : 0xd9b088, 0.03) }) } else { slab(b, x0, x1, za - 0.3, zb - 0.3, 0.34, 0xe2c79c); slab(b, x0, x1, zb - 0.3, -zo, W0, 0xe2c79c) }
  for (const [i, [x, z]] of HUNDRED.entries()) { const inner = z > za + 1; if (N || (!inner && i % 2)) b.at(x, inner ? W0 : y0, z, () => H.post(b, inner ? Q.h - 0.17 : Q.h, Q.r, { stone: inner ? [1.08, 0.94, 0.68] : [1.12, 1.0, 0.74], white: PALE, n: 6, cap: 0.3, foot: 0.2, slim: true })) }
  const f = faceTo(0, za - 0.24, pi); K.run(b, f, -x1, -x0, N ? [[0, top, 0.8], [0, top + 0.26], [0.02, top + 0.28], [0.02, top + 0.5], [0.24, top + 0.6, 0.75], [0.26, top + 0.74]] : [[0, top, 0.8], [0.2, top + 0.74]], N ? [PALE, PALE, TEAL, PALE, PALE] : PALE, { step: N ? 11 : 99, ends: 'lr' }); b.quad([x0, top, za - 0.24], [x1, top, za - 0.24], [x1, top, za + 0.24], [x0, top, za + 0.24], SHADE); pane(b, faceTo(0, za + 0.24), x0, x1, top, top + 0.7, 0, PALE)
  if (N) { b.box((x0 + x1) / 2, top, zb, x1 - x0, 0.42, 0.4, PALE, 'fbd'); K.joists(b, under(0, top + 0.6, 0), x0, x1, za, -zo, { n: 50, deep: 0.18, wide: 0.2, color: 0xa8683c, back: 0xe6c79a }) }
  K.veneer(b, w, -G.x1, -G.x0, N ? [[W0, W0 + 1.4, 0x9c3a2a], [W0 + 1.4, W0 + 1.52, PALE, 0.03], [W0 + 1.52, top + 0.6, 0xf0d2a0]] : [[W0, top + 0.6, 0xe9c896]], { holes: [[-g.x - g.half, -g.x + g.half, W0, W0 + g.high]], du: 11 })
  if (N) { K.doorway(b, faceTo(g.x, -zo, pi, W0), g.half, g.high, 0.7, { stone: WHITE, trim: PALE, sill: S.travertine }); const q = faceTo(g.x, -zo, pi, W0); b.tri(q(-2.5, g.high + 0.62, 0.2), q(2.5, g.high + 0.62, 0.2), q(0, g.high + 1.05, 0.2), RED); for (const s of SIDES) { b.at(g.x + s * (g.half - 0.02), W0, -zo + 0.95, () => b.box(0, 0, -0.35, 0.09, g.high - 0.1, 1.5, 0x9b5a30, 'fblrt')); sconce(b, g.x + s * 2.6, 3.3, -zo, pi, { power: 5 }) }
    for (let i = 0; i < 14; i++) { const u = -G.x1 + 7 + i * 7.5; if (abs(-u - g.x) < 4) continue; if (i % 2) panel(b, (p, v, h) => w(p, v - 0.25, h), u, i + 1); else { b.at(-u, W0, -zo - 0.42, () => { b.box(0, 0.38, 0, 2.4, 0.12, 0.6, WHITE, 'fblrtd'); for (const s of SIDES) b.box(s * 0.95, 0, 0, 0.2, 0.38, 0.5, SHADE, 'fblr') }); sconce(b, -u, 3.2, -zo, pi, { power: 4.5 }) } } }
  else pane(b, w, -g.x - g.half, -g.x + g.half, W0, W0 + g.high, 0.06, DARK)
  const e = -G.z + 0.05, y1 = top + 0.76; roof(b, (u, t, h) => [G.x1 - (G.x1 - G.x0) * u, y1 + (RIDGE - y1) * t + h, e + (-G.inner - 0.33 - e) * t], 112.5, { rows: 1 })
  for (const [x, yaw] of [[G.x0 + 0.08, -pi / 2], [G.x1 - 0.08, pi / 2]]) { const q = faceTo(x, 0, yaw), s = yaw > 0 ? -1 : 1, P = (z, y) => q(s * z, y, 0), l = [P(za, top), P(-zo, top), P(-zo, RIDGE - 0.1), P(za, y1 + 0.2)]; b.both(() => b.quad(...(yaw > 0 ? l.reverse() : l), 0xf0d2a0)); const k = [P(-zo, 0), P(-G.inner, 0), P(-G.inner, RIDGE), P(-zo, RIDGE)]; b.quad(...(yaw > 0 ? k.reverse() : k), STUCCO) }
  b.quad([G.x0, y1 - 0.02, e], [G.x1, y1 - 0.02, e], [G.x1, y1 - 0.02, za - 0.2], [G.x0, y1 - 0.02, za - 0.2], 0xc9a06a)
  b.box((G.x0 + G.x1) / 2, RIDGE - 0.06, -G.inner - 0.35, G.x1 - G.x0, 0.22, 0.4, 0xf08a52, 'fblrt')
}
function shops(b) { // a row of shops along the south street, their backs to the garden
  const N = near(b), z = 41.3, x0 = G.x0 + 0.05, x1 = G.x1 - 0.05, n = 22, w = (x1 - x0) / n, m = faceTo(0, z), top = 5.0
  const holes = range(n).map((i) => { const u = x0 + (i + 0.5) * w; return i % 7 === 3 ? [u - 0.8, u + 0.8, 0, 2.9] : [u - 1.75, u + 1.75, 0, 3.1] })
  skin(b, m, x0, x1, 0, top, STUCCO, { holes: N ? holes : [], du: 5.2, vary: 0.02 })
  for (const [i, h] of holes.entries()) {
    const u = (h[0] + h[1]) / 2, hue = [RED, TEAL, OCHRE, 0x7f8c3a, NAVY][i % 5]
    if (!N) { b.lit(0.8, () => pane(b, m, h[0], h[1], 0, h[3], 0.05, 0x5a3424)); if (i % 7 !== 3) pane(b, m, u - 1.7, u + 0.8, 0, 1, 0.1, hue); continue }
    if (i % 7 === 3) { pane(b, m, h[0], h[1], 0, 2.9, -0.3, 0x7a4228); for (const s of SIDES) K.framed(b, m, u + s * 0.4 - 0.33, u + s * 0.4 + 0.33, 0.2, 2.7, 0xa8602f, 0x8a4c2c, { t: 0.08, h: -0.27 }); b.quad(m(h[0], 0, 0), m(h[0], 0, -0.3), m(h[0], 2.9, -0.3), m(h[0], 2.9, 0), SHADE); b.quad(m(h[1], 0, -0.3), m(h[1], 0, 0), m(h[1], 2.9, 0), m(h[1], 2.9, -0.3), SHADE); b.quad(m(h[0], 2.9, -0.3), m(h[1], 2.9, -0.3), m(h[1], 2.9, 0), m(h[0], 2.9, 0), SHADE) }
    else { const D = -2.4, [a, c, , t] = h; pane(b, m, a, c, 0, t, D, 0x8f5438); b.quad(m(a, 0, 0), m(a, 0, D), m(a, t, D), m(a, t, 0), 0x9a6244); b.quad(m(c, 0, D), m(c, 0, 0), m(c, t, 0), m(c, t, D), 0x9a6244); b.quad(m(a, t, D), m(c, t, D), m(c, t, 0), m(a, t, 0), 0x6d4430); b.quad(m(a, 0.02, 0), m(c, 0.02, 0), m(c, 0.02, D), m(a, 0.02, D), 0xb98d62)
      const e = c - 0.95; pane(b, m, a, e, 0, 0.98, -0.12, hue); b.quad(m(e, 0, -0.12), m(e, 0, -0.75), m(e, 0.98, -0.75), m(e, 0.98, -0.12), dim(hue, 0.8)); b.quad(m(a, 0.99, -0.08), m(e + 0.05, 0.99, -0.08), m(e + 0.05, 0.99, -0.78), m(a, 0.99, -0.78), S.travertine); for (const v of [1.55, 2.2]) { pane(b, m, a, c, v, v + 0.07, D + 0.4, WOOD); b.quad(m(a, v + 0.07, D + 0.4), m(c, v + 0.07, D + 0.4), m(c, v + 0.07, D), m(a, v + 0.07, D), WOOD) }
      for (let k = 0; k < 3; k++) { const p = m(a + 0.4 + k * 0.85, 0.99, -0.42), q = m(a + 0.6 + k * 1.05, 1.62, D + 0.2), kind = i % 4; if (kind === 0) b.at(...p, () => b.lathe([[0.1, 0], [0.22, 0.24], [0.09, 0.48], [0.13, 0.56]], 5, b.jit(P.clay, 0.12))); else if (kind === 1) b.blob(p[0], p[1] + 0.1, p[2], 0.2, 0.12, 0.2, [0xd99145, 0xd23b22, 0xe9a92c, 0x86a13a][k], 5); else if (kind === 2) b.box(...p, 0.42, 0.14 + 0.1 * fleck(i, k), 0.42, [RED, OCHRE, TEAL, 0xe8b7a4][k]); else b.at(p[0], p[1], p[2], () => H.mask(b, ['tragic', 'comic', 'satyr', 'comic'][k], k === 2 ? { skin: 0xb8643e } : {}), 0, 0.6); b.box(q[0], q[1], q[2], 0.34, 0.26, 0.3, b.jit([P.clay, P.clayPale, 0x8f5a38, OCHRE][(i + k) % 4], 0.08), 'flrt') }
      bar(b, m, a - 0.18, t + 0.14, c + 0.18, t + 0.14, 0.28, 0.12, WOOD); if (i % 3 !== 1) awn(b, u, z, 3.7, t + 0.45, hue) }
  }
  if (N) { let a = x0; for (const h of holes) { pane(b, m, a, h[0] - 0.02, 0, 1.0, 0.04, WINE); a = h[1] + 0.02 } pane(b, m, a, x1, 0, 1, 0.04, WINE); for (let i = 0; i < n; i += 2) sconce(b, x0 + (i + 1) * w, 2.7, z, 0, { power: 4.5 }) }
  const e = G.z - 0.05, y1 = top + 0.02; roof(b, (u, t, h) => [G.x0 + (G.x1 - G.x0) * u, y1 + (RIDGE - y1) * t + h, e + (G.inner + 0.33 - e) * t], 112.5, { rows: 1 }); b.quad([G.x0, y1 - 0.02, z - 0.05], [G.x1, y1 - 0.02, z - 0.05], [G.x1, y1 - 0.02, e], [G.x0, y1 - 0.02, e], 0xc9a06a); b.box((G.x0 + G.x1) / 2, RIDGE - 0.06, G.inner + 0.35, G.x1 - G.x0, 0.22, 0.4, 0xf08a52, 'fblrt'); K.run(b, m, x0, x1, [[0, top - 0.3], [0.2, top - 0.1], [0.2, top + 0.04]], [PALE, PALE], { step: 99 })
  for (const [x, yaw] of [[G.x0 + 0.05, -pi / 2], [G.x1 - 0.05, pi / 2]]) { const l = [[x, 0, G.inner], [x, 0, z], [x, top + 0.2, z], [x, RIDGE, G.inner]]; b.quad(...(yaw < 0 ? l : l.reverse()), STUCCO) }
}
function awn(b, x, z, w, y, hue) { const n = 4; b.sway(0.05, () => { for (let i = 0; i < n; i++) { const a = x - w / 2 + (w * i) / n, c = a + w / n, k = i % 2 ? P.linen : hue, d = 0.5; b.both(() => { b.quad([a, y - 0.45, z + d], [c, y - 0.45, z + d], [c, y, z + 0.05], [a, y, z + 0.05], k); b.quad([a, y - 0.75, z + d], [c, y - 0.75, z + d], [c, y - 0.45, z + d], [a, y - 0.45, z + d], dim(k, 0.9)) }) } }) } // kept short: the plot ends here
function eastSide(b) { // the rooms on both sides of the Senate hall: a recess to sit in on each, and the passage to the four temples
  const N = near(b), R = G.recess, P0 = G.passage, xe = G.east, X = G.x1 - 0.05, y1 = 6.1, hb = G.hall.half
  for (const s of SIDES) {
    const za = s * (R.z - R.half), zb = s * (R.z + R.half), lo = min(za, zb), hi = max(za, zb), D = R.deep, yt = W0 + R.high, m = faceTo(D, 0, -pi / 2)
    slab(b, xe, D, lo, hi, W0, N ? 0xd9b088 : 0xe2c79c); K.veneer(b, m, lo, hi, [[W0, W0 + 1.3, 0x9c3a2a], [W0 + 1.3, yt, 0xe9c48c]], { du: 5 }); b.quad([xe, W0, lo], [D, W0, lo], [D, yt, lo], [xe, yt, lo], 0xe6b987); b.quad([D, W0, hi], [xe, W0, hi], [xe, yt, hi], [D, yt, hi], 0xe6b987); b.quad([xe, yt + 0.035, lo], [D, yt + 0.035, lo], [D, yt + 0.035, hi], [xe, yt + 0.035, hi], 0xa8744a, 0.8, 0.8, 0.8, 0.8)
    if (N) { b.box(D - 0.38, W0, (lo + hi) / 2, 0.72, 0.46, hi - lo, WHITE, 'lt'); picture(b, m, s * R.z, s > 0 ? 0 : 1, 1.05); for (const e of SIDES) { panel(b, m, s * R.z + e * 3.3, e > 0 ? 0 : 1); b.at(78, W0, s * R.z + e * 1.9, () => H.post(b, R.high, 0.24, { stone: [1.12, 1.0, 0.74], white: PALE })) } b.box(xe + 0.35, yt, s * R.z, 0.74, 0.3, hi - lo, PALE, 'lrd'); lamp(b, 80.6, W0 + 3.1, s * R.z, 5, 0); sconce(b, D, 3.6, s * R.z - 2.35, -pi / 2, { power: 3, halo: 0.8 }) }
  }
  const p0 = P0.z0, p1 = P0.z1, yt = W0 + 4.4; if (N) K.paving(b, { x0: xe, x1: 87.73, z0: p0 - 0.1, z1: p1, y: W0, nx: 7, nz: 3, joint: 0, color: (i, j) => b.jit((i + j) % 2 ? 0xe9d3a8 : 0xd9b088, 0.03) }); else slab(b, xe, 87.73, p0, p1, W0, 0xe2c79c)
  for (let i = 0; i < 3; i++) { const x = 87.73 + 0.34 * i, y = W0 - 0.17 * i; b.quad([x, y - 0.17, p1], [x, y - 0.17, p0], [x, y, p0], [x, y, p1], PALE, 0.8, 0.8); if (i < 2) slab(b, x, x + 0.36, p0, p1, y - 0.17, PALE) }
  b.quad([X, 0, p1], [xe, 0, p1], [xe, yt, p1], [X, yt, p1], 0xf0d2a0); b.quad([xe, 0, p0], [X, 0, p0], [X, yt, p0], [xe, yt, p0], 0xf0d2a0); b.quad([xe, yt, p0], [X, yt, p0], [X, yt, p1], [xe, yt, p1], WOOD, 0.8, 0.8, 0.8, 0.8); if (N) { for (const x of [80.5, 85]) sconce(b, x, 3.3, p0, 0, { power: 4.5 }); for (const [q, a, c] of [[faceTo(0, p1, pi), -X, -xe], [faceTo(0, p0), xe, X]]) { pane(b, q, a, c, 0, W0 + 1.3, 0.03, WINE) } }
  // outer face to the four temples
  const o = faceTo(X, 0, pi / 2), hole = [-p1, -p0, 0, yt]; K.ashlar(b, o, -G.inner, -hb, 0, y1, PEPER, { course: 1.0, block: 2.6 }); K.ashlar(b, o, hb, G.inner, 0, y1, PEPER, { holes: [hole], course: 1.0, block: 2.6 }); if (N) { const q = faceTo(X, (p0 + p1) / 2, pi / 2), w = (p1 - p0) / 2; for (const s of SIDES) bar(b, q, s * (w + 0.2), 0, s * (w + 0.2), yt, 0.4, 0.1, PALE); bar(b, q, -w - 0.6, yt + 0.25, w + 0.6, yt + 0.25, 0.5, 0.16, PALE) }
  for (const s of SIDES) { const a = s > 0 ? G.inner + 0.35 : -hb, c = s > 0 ? hb : -G.inner - 0.35; roof(b, (u, t, h) => [X + 0.05 + (xe + 0.35 - X) * t, y1 + (RIDGE - y1) * t + h, a + (c - a) * u], a - c); b.box(xe + 0.4, RIDGE - 0.06, (a + c) / 2, 0.4, 0.22, a - c, 0xf08a52, 'fblrt') }
}
const HB = G.hall.y + G.hall.order, HT = HB + 1.3, HE = G.hall.half + 0.5, hallRoof = (z) => HT + 0.06 + 0.37 * (HE - abs(z))
function hallOutside(b) { // porch, walls and roof of the Senate hall, looking to Venus across the garden
  const N = near(b), Q = G.hall, h = Q.half, xf = Q.colX - 0.45, x1 = Q.x1
  if (N) { for (let i = 0; i < 10; i++) { const d = 0.34 * i, y = Q.y - 0.17 * i, w = h + d, x = Q.front - d; b.quad([x, y - 0.17, -w], [x, y - 0.17, w], [x, y, w], [x, y, -w], PALE, 0.82, 0.82); for (const s of SIDES) b.quad(...(s > 0 ? [[x, y - 0.17, w], [Q.x0, y - 0.17, w], [Q.x0, y, w], [x, y, w]] : [[Q.x0, y - 0.17, -w], [x, y - 0.17, -w], [x, y, -w], [Q.x0, y, -w]]), PALE, 0.82, 0.82); if (i < 9) { slab(b, x - 0.35, x + 0.01, -w - 0.34, w + 0.34, y - (i > 5 ? 0.135 : 0.17), b.jit(WHITE, 0.02)); for (const s of SIDES) slab(b, x, Q.x0, min(s * w, s * (w + 0.35)), max(s * w, s * (w + 0.35)), y - (i > 5 ? 0.135 : 0.17), WHITE) } }
    K.paving(b, { x0: Q.front, x1: Q.x0 + Q.wall, z0: -h, z1: h, y: Q.y, nx: 4, nz: 10, joint: 0, color: (i, j) => b.jit((i + j) % 2 ? PALE : 0xd9b090, 0.03) }) }
  else { slab(b, Q.front, Q.x0, -h, h, Q.y, PALE); b.quad([Q.front - 3.4, 0, -h - 2], [Q.front - 3.4, 0, h + 2], [Q.front, Q.y, h], [Q.front, Q.y, -h], SHADE); for (const s of SIDES) b.quad(...(s > 0 ? [[Q.front - 3.4, 0, h + 2], [Q.x0, 0, h + 2], [Q.x0, Q.y, h], [Q.front, Q.y, h]] : [[Q.x0, 0, -h - 2], [Q.front - 3.4, 0, -h - 2], [Q.front, Q.y, -h], [Q.x0, Q.y, -h]]), PALE) }
  for (const z of Q.cols) b.at(Q.colX, Q.y, z, () => K.column(b, { ...K.orderOf(Q.order, Q.r), style: 'ionic', cap: Q.r * 1.2, shaft: WHITE, white: PALE, slim: true }))
  const f = faceTo(Q.x0, 0, -pi / 2); skin(b, f, -h, h, Q.y, HT, 0xf0cf98, { holes: N ? [[-Q.door, Q.door, Q.y, Q.y + Q.high]] : [], du: 3 }); if (N) { K.doorway(b, faceTo(Q.x0, 0, -pi / 2, Q.y), Q.door, Q.high, Q.wall, { stone: WHITE, trim: PALE }); pane(b, f, -h, -Q.door - 0.45, Q.y, Q.y + 1.4, 0.03, WINE); pane(b, f, Q.door + 0.45, h, Q.y, Q.y + 1.4, 0.03, WINE); for (const s of SIDES) { picture(b, (u, v, o) => f(u, v + 1.5, o), s * 4.6, s > 0 ? 3 : 2, 0.8); sconce(b, Q.x0, Q.y + 2.6, s * 2.75, -pi / 2, { power: 6 }) } } else pane(b, f, -Q.door, Q.door, Q.y, Q.y + Q.high, 0.06, DARK)
  for (const s of SIDES) { const m = faceTo(0, s * h, s > 0 ? 0 : pi), [a, c] = s > 0 ? [Q.x0, x1] : [-x1, -Q.x0]; K.ashlar(b, m, a, c, 0, HB, 0xcdb78e, { course: 1.15, block: 2.6 }); if (N) for (let i = 0; i < 3; i++) { const u = a + ((i + 0.5) * (c - a)) / 3; b.lit(1.3, () => pane(b, m, u - 0.55, u + 0.55, 8.35, 8.95, 0.04, DARK)) } }
  K.ashlar(b, faceTo(x1, 0, pi / 2), -h, h, 0, HB, 0xcdb78e, { course: 1.15, block: 2.6 }); if (N) { const m = faceTo(x1, 0, pi / 2); K.run(b, m, -h, h, [[0, 0], [0.22, 0], [0.22, 1.5], [0, 1.7]], [PEPER, PALE], { step: 99, ends: 'lr' }); for (const u of [-6.9, -2.4, 2.4, 6.9]) on(b, m, u, 1.6, 0, () => K.pilaster(b, { w: 0.75, h: HB - 1.6, out: 0.14, flutes: 0, shaft: PALE })) }
  const [p, c] = K.beamProfile(b, HB, 1.3, { out: 0.3, plain: true, frieze: 0x3f6f86 }); b.frame(p, xf, x1, -h, h, c, 9, 'fblr'); b.quad([xf, HB, -h], [Q.x0, HB, -h], [Q.x0, HB, h], [xf, HB, h], N ? 0xa8744a : SHADE, 0.8, 0.8, 0.8, 0.8); if (N) { K.coffers(b, (u, v, o) => [u, HB - 0.04 - o, v], xf + 0.9, Q.x0, -h + 0.5, h - 0.5, { nu: 3, nv: 9, deep: 0.22, rim: 0.16, stone: PALE, back: 0x8c2f26 }) }
  const a = xf - 0.42, e = x1 + 0.25; roof(b, (u, t, o) => { const z = HE * (1 - t); return [a + (e - a) * u, hallRoof(z) + o, z] }, e - a); roof(b, (u, t, o) => { const z = HE * (1 - t); return [e + (a - e) * u, hallRoof(z) + o, -z] }, e - a); b.box((a + e) / 2, hallRoof(0) - 0.03, 0, e - a, 0.22, 0.38, 0xf08a52, 'fblrt')
  for (const [x, yaw, k] of [[xf + 0.02, -pi / 2, 1], [x1 - 0.02, pi / 2, 0]]) { const q = faceTo(x, 0, yaw), y = HT, t = hallRoof(0); b.tri(q(-HE, y, 0), q(HE, y, 0), q(0, t, 0), k ? 0x24506b : 0xcdb78e); for (const s of SIDES) bar(b, q, s * HE, hallRoof(HE) + 0.02, 0, t - 0.06, 0.28, 0.4, PALE)
    if (N && k) { on(b, q, 0, y + 1.25, 0.05, () => { b.at(0, 0, 0, () => b.lathe([[0.85, 0], [0.72, 0.16], [0, 0.26]], 14, [GOLD, 0x8c2f26]), 0, 1, pi / 2); b.at(0, 0, 0.24, () => wreath(b, 0.42)) }); for (const s of SIDES) on(b, q, s * 2.6, y + 0.12, 0.06, () => trophyFlat(b, s)) } }
  if (N) for (const z of [-HE + 0.2, HE - 0.2, 0]) b.at(a + 0.35, hallRoof(z) + 0.1, z, () => { for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) b.at(0, 0, 0, () => b.both(() => b.quad([-0.06, 0, 0], [0.06, 0, 0], [0.11, 0.7, 0], [-0.11, 0.7, 0], GOLD)), 0, 1, 0, t) }, -pi / 2)
}
function trophyFlat(b, s) { b.limb([0, 0, 0.05], [0, 1.0, 0.05], 0.04, 0.04, GOLD, 4); b.at(0, 0.35, 0.05, () => b.lathe([[0.2, 0], [0.26, 0.34], [0.1, 0.46]], 5, GOLD, -pi / 2, pi / 2)); for (const e of SIDES) b.at(e * 0.4, 0.4, 0.05, () => b.lathe([[0.26, 0], [0, 0.09]], 8, e * s > 0 ? 0xb23a26 : GOLD), 0, 1, pi / 2); b.at(0, 0.86, 0.06, () => b.lathe([[0.13, 0], [0, 0.24]], 5, GOLD)) } // arms taken in the East
// ------------------------------------------------------------------------------------------------------------ the garden
const LEAF = [0x6f9a50, 0x86b05a, 0xa3c264, 0xc9c25e], TURNING = [0x86984c, 0xb3b052, 0xd9b84e, 0xe6c05a], GOLDEN = [0xa8883c, 0xd9a03c, 0xe8b445, 0xf0c95e]
const leafOf = (s) => { const f = fleck(s, 11); return f < 0.42 ? LEAF : f < 0.74 ? TURNING : GOLDEN } // January 49 by the calendar of the day was late autumn: the planes are turning
function clump(b, x, y, z, rx, ry, s, n = 6, tones = LEAF) {
  const L = [[-0.6, 0.62], [0.0, 1], [0.6, 0.72]], p = L.map(([v, r], j) => range(n).map((i) => { const a = ((i + (j % 2) / 2) / n) * tau + s, q = r * (0.84 + 0.34 * fleck(i + s, j + 1)); return [x + sin(a) * rx * q, y + ry * (v + 0.2 * (fleck(i, s + j) - 0.5)), z + cos(a) * rx * q] })), top = [x, y + ry, z], low = [x, y - ry * 0.8, z], t = (i, j) => tones[min(tones.length - 1, floor(fleck(i * 3 + s, j) * 1.5 + j * 0.8))]
  for (let i = 0; i < n; i++) { const m = (i + 1) % n; b.tri(low, p[0][m], p[0][i], mix(tones[0], 0x4f8070, 0.3), 0.74, 0.88, 0.88); for (const j of [0, 1]) { b.tri(p[j][i], p[j][m], p[j + 1][i], t(i, j), 0.82, 0.82, 1); b.tri(p[j][m], p[j + 1][m], p[j + 1][i], t(i + 9, j), 0.82, 1, 1) } b.tri(p[2][i], p[2][m], top, t(i, 2), 1, 1, 1.08) }
}
function plane(b, x, z, s) { // an oriental plane: pale, flaking trunk, wide crown
  const tones = leafOf(s)
  b.at(x, 0, z, () => {
    if (!near(b)) { b.lathe([[0.3, 0], [0.24, 4.2]], 3, 0xcbbd9c); b.lathe([[0.8, 3.9, 0.7], [2.9, 5.7], [0, 8.4]], 5, [tones[0], tones[2]], 0, tau, s); return }
    const B = 0xd6c8a4, D = 0xa9a27e, k = 0.92 + 0.16 * fleck(s, 3); b.lathe([[0.46, 0, 0.8], [0.32, 0.5], [0.27, 3.6]], 6, [B, D]); for (let i = 0; i < 4; i++) b.at(0, 0.7 + i * 0.6, 0, () => b.quad([-0.09, 0, 0.312], [0.08, 0.06, 0.312], [0.1, 0.42, 0.305], [-0.06, 0.36, 0.305], i % 2 ? 0x8c8a66 : 0xf0e6c6), i * 2.1 + s)
    const e = range(3).map((i) => { const a = s + (i * tau) / 3; return [sin(a) * 1.5, 5.2 + 0.5 * fleck(i, s), cos(a) * 1.55] }); for (const p of e) b.limb([0, 3.4, 0], p, 0.19, 0.08, B, 4, false); b.limb([0, 3.5, 0], [0.1, 6.4, 0], 0.18, 0.08, D, 4, false)
    b.sway(0.04, () => { for (const [i, p] of e.entries()) clump(b, p[0] * 1.08, p[1] + 0.55, p[2] * 1.08, 1.95 * k, 1.2, s + i * 1.7, 5, tones); clump(b, 0.1, 7.3, 0, 2.0 * k, 1.3, s + 9, 6, tones) })
  })
}
const NATION = [['king', 0x9c3a2a, 0x24506b], ['lady', 0xe9c078, 0x8c2f4a], ['hero', 0xb98a5a, 0x5f8a5a], ['king', 0x2f7f82, 0xe0a548], ['toga', 0xe8c7a8, 0x7a4a6a], ['lady', 0x9fb7a0, 0xc06a3c], ['king', 0xd9893c, 0x3f5f50]]
function nation(b, k) { // one of the fourteen peoples Pompey boasted of
  const h = 1.15; if (!near(b)) return
  b.box(0, 0, 0, 1.05, 0.16, 1.05, SHADE); b.box(0, 0.16, 0, 0.92, h - 0.32, 0.92, WHITE, 'fblr'); b.box(0, h - 0.16, 0, 1.06, 0.16, 1.06, PALE, 'fblrtd'); const [what, robe, cloak] = NATION[k % 7], m = faceTo(0, 0.46); pane(b, m, -0.32, 0.32, 0.4, 0.75, 0.02, 0xd9b98a); pane(b, m, -0.24, 0.24, 0.54, 0.61, 0.035, 0x9c3a2a)
  b.at(0, h, 0, () => { K.figure(b, what, { stone: WHITE, robe: mix(robe, PALE, 0.25), cloak: mix(cloak, PALE, 0.15), metal: BRONZE, spear: k % 3 !== 1, fine: 0 }); const c = [0x9c3a2a, 0xe0a548, 0x2f7f82, 0x6b4a34][k % 4]; if (k % 2 === 0) { b.at(0, 0.975, -0.005, () => b.lathe([[0.07, 0, 0.8], [0.066, 0.05], [0.03, 0.13], [0, 0.14]], 7, c)); b.at(0, 1.08, 0.03, () => b.blob(0, 0, 0, 0.03, 0.03, 0.04, c, 5)) } else if (k % 4 === 1) b.at(0, 0.98, 0, () => { b.lathe([[0.075, 0], [0.085, 0.08], [0.06, 0.08]], 8, GILT); for (let i = 0; i < 5; i++) b.box(-0.05 + i * 0.025, 0.08, 0.055, 0.014, 0.05, 0.02, GILT, 'fblrt') }) }, 0, 2.15)
}
function garden(b) { walks(b)
  const N = near(b), x0 = CB.x0 + 1.52, x1 = CB.x1 - 1.52, z = CB.z - 1.52, sand = 0xe6c898
  if (N) for (let i = 0; i < 18; i++) for (let j = 0; j < 11; j++) slab(b, x0 - 0.36 + ((x1 - x0 + 0.72) * i) / 18, x0 - 0.36 + ((x1 - x0 + 0.72) * (i + 1)) / 18, -z - 0.36 + ((2 * z + 0.72) * j) / 11, -z - 0.36 + ((2 * z + 0.72) * (j + 1)) / 11, 0.02, b.jit(sand, 0.04)); else slab(b, x0, x1, -z, z, 0.02, sand)
  const g0 = -3.6, g1 = 57.4, zi = 3.7, zo = 18.7
  for (const s of SIDES) { // the double grove: grass under two rows of planes
    const a = min(s * 6.3, s * 16), c = max(s * 6.3, s * 16), nx = N ? 12 : 1, X = (i) => g0 + 1.6 + ((g1 - g0 - 3.2) * i) / nx; for (let i = 0; i < nx; i++) { if (N && (i === 5 || i === 6)) { continue } slab(b, X(i), X(i + 1), a, c, 0.06, b.jit(0x9bb268, N ? 0.06 : 0)) }
    if (N) for (const [p, q] of [[X(0), X(5)], [X(7), X(12)]]) b.frame([[0, 0.1], [0.1, 0.1], [0.1, 0.02]], p, q, a, c, SHADE, 99)
    for (const [i, x] of G.trees.xs.entries()) for (const [j, q] of G.trees.zs.entries()) { plane(b, x, s * q, i * 1.7 + j * 3.1 + (s > 0 ? 0.6 : 0)); if (N) b.at(x, 0.03, s * q, () => b.lathe([[0.95, 0], [0.95, 0.12], [0.78, 0.1], [0, 0.07]], 7, [SHADE, PALE, 0x8a6242])) }
    for (const [i, x] of G.nations.entries()) b.at(x, 0.02, s * G.trees.zs[0], () => nation(b, i + (s > 0 ? 0 : 7)), s > 0 ? pi : 0)
    if (N) { const F = G.fountains[s < 0 ? 0 : 1]; b.at(F[0], 0.02, F[1], () => fountain(b, s < 0, F[2]), s < 0 ? 0 : pi); for (const [i, [x, z]] of HEDGES.entries()) if (z * s > 0) hedge(b, x - 2.6, x + 2.6, z, i + s) }
  }
  if (!N) { for (const [x, q, r] of G.fountains) b.at(x, 0, q, () => { b.lathe([[r, 0], [r, 0.5]], 7, WHITE); b.lathe([[r, 0.5], [0, 0.5]], 7, WATER) }); return }
  // the worn middle of the avenue, fallen leaves, doves; benches, lamps, sitters
  for (let i = 0; i < 22; i++) { const x = -15 + i * 3.7, w = 1.0 + 0.5 * fleck(i, 2), v = 1.0 + 0.5 * fleck(i + 1, 2), o = 0.3 * sin(i * 0.9), p = 0.3 * sin((i + 1) * 0.9); if (x > 66) break; b.quad([x, 0.055, o + w], [x + 3.7, 0.055, p + v], [x + 3.7, 0.055, p - v], [x, 0.055, o - w], 0xf3dcb2) }
  for (let i = 0; i < 150; i++) { const x = -4 + 62 * fleck(i, 1), q = (fleck(i, 2) * 2 - 1) * 20, a = fleck(i, 5) * tau, r = 0.13 + 0.07 * fleck(i, 6); if (G.fountains.some(([u, v, w]) => hypot(x - u, q - v) < w + 0.3)) continue; b.tri([x + sin(a) * r, 0.115, q + cos(a) * r], [x + sin(a + 2) * r, 0.14, q + cos(a + 2) * r], [x + sin(a + 4) * r, 0.115, q + cos(a + 4) * r], [0xd9a24a, 0xc9803c, 0xe0c060, 0xb8683a][i % 4]) }
  for (const [x, q, t] of BENCHES) b.at(x, 0.02, q, () => { b.box(0, 0.36, 0, 2.4, 0.12, 0.55, WHITE, 'fblrtd'); for (const s of SIDES) { b.box(s * 0.92, 0, 0, 0.24, 0.36, 0.46, SHADE, 'fblr') } }, t)
  for (const [x, q] of LAMPS) { b.at(x, 0.02, q, () => K.lampStand(b, 2.3)); lamp(b, x, 2.8, q, 7, 0.9) }
  for (const [i, q] of sitters.entries()) sitter(b, q, i)
  for (const [i, [x, q]] of [[13.2, -1.6], [13.9, -2.1], [12.7, -2.4], [30.4, 2.3], [31.1, 2.8], [58.5, -2.6]].entries()) b.at(x, 0.05, q, () => { const c = i % 3 === 2 ? 0xc9cdd0 : WHITE, k = i % 2; b.at(0, 0.15, 0, () => b.lathe([[0, -0.2], [0.075, -0.05], [0.085, 0.06], [0, 0.17]], 5, c), 0, 1, pi / 2 - 0.2); b.limb([0, 0.18, 0.1], [0, k ? 0.07 : 0.3, k ? 0.21 : 0.15], 0.05, 0.045, c, 4); b.both(() => b.quad([-0.03, 0.17, -0.14], [0.03, 0.17, -0.14], [0.07, 0.15, -0.34], [-0.07, 0.15, -0.34], c)) }, i * 2.3)
}
function hedge(b, xa, xb, z, s) { // clipped myrtle, knee high
  const n = 4, w = 0.42, P = [[-w, 0.02], [-w * 1.1, 0.5], [0, 0.72], [w * 1.1, 0.5], [w, 0.02]], R = range(n + 1).map((i) => P.map(([o, y], j) => [xa + ((xb - xa) * i) / n, y * (1 + 0.16 * (fleck(i, s + j) - 0.5)), z + o * (1 + 0.2 * (fleck(i + 3, s + j) - 0.5))])), c = [0x3f6a3a, 0x5a8544, 0x74a050]
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) b.quad(R[i + 1][j], R[i][j], R[i][j + 1], R[i + 1][j + 1], c[floor(fleck(i + s, j) * 1.7) + (j === 1 || j === 2 ? 1 : 0)], 0.75, 0.75, 1, 1); for (const i of [0, n]) for (const j of [0, 1, 2]) { const q = [R[i][0], R[i][j + 1], R[i][j + 2]]; b.tri(...(i ? q.reverse() : q), c[1]) }
}
function fountain(b, maro, r) {
  b.lathe([[r, 0, 0.8], [r, 0.12], [r - 0.08, 0.16, 0.8], [r - 0.08, 0.4], [r, 0.42], [r, 0.52], [r - 0.34, 0.52], [r - 0.34, 0.3, 0.7]], 16, [SHADE, PALE, WHITE, WHITE, WHITE, WHITE, SHADE]); b.lit(0.22, () => { for (let i = 0; i < 16; i++) b.lathe([[r - 0.34, 0.36], [0, 0.36]], 1, i % 3 ? WATER : 0x2c8590, (i * tau) / 16, ((i + 1) * tau) / 16); for (let i = 0; i < 7; i++) b.at(0, 0.38, 0, () => b.quad([-0.25, 0, r * 0.62], [0, 0, r * 0.66], [0.25, 0, r * 0.62], [0, 0, r * 0.57], SHINE), i * 0.9 + 0.2) })
  const rock = 0x9d9480; b.lathe([[1.15, 0.1], [1.05, 0.55], [0.8, 0.85], [0.3, 0.98], [0, 0.98]], 7, [rock, dim(rock, 0.85), rock, dim(rock, 1.1)], 0, tau, 0.4)
  const c = maro ? 0xb87a48 : 0x5f9484, d = dim(c, 0.72), pour = (x, y, z, X, Z) => b.lit(0.3, () => b.both(() => { b.quad([x - 0.05, y, z], [x + 0.05, y, z], [X + 0.07, 0.36, Z], [X - 0.07, 0.36, Z], SHINE); b.quad([x, y, z - 0.05], [x, y, z + 0.05], [X, 0.36, Z + 0.07], [X, 0.36, Z - 0.07], 0xc6ebe6) }))
  if (maro) b.at(0, 0.92, 0, () => { // old Maro has fallen asleep on his wineskin, his face to the avenue, and the water runs out of it
    const skin = 0xd09258, bag = 0x8f2f3c, grey = 0xe6dabd, dark = 0x3a2016
    b.blob(-0.7, 0.28, 0.22, 0.46, 0.27, 0.34, bag, 8); b.limb([-0.45, 0.24, 0.46], [-0.18, 0.2, 0.76], 0.13, 0.055, bag, 6); b.limb([-0.24, 0.21, 0.7], [-0.2, 0.2, 0.74], 0.085, 0.085, GILT, 5)
    b.limb([-0.4, 0.55, 0.0], [0.24, 0.32, 0.02], 0.31, 0.27, skin, 7); b.blob(0.0, 0.34, 0.2, 0.32, 0.27, 0.25, skin, 7); b.limb([-0.12, 0.62, -0.1], [0.42, 0.2, 0.22], 0.24, 0.27, 0x3f7d7f, 6, false)
    for (const [k, a, f] of [[[0.24, 0.3, 0.14], [0.82, 0.5, 0.36], [1.12, 0.02, 0.44]], [[0.3, 0.18, 0.0], [0.98, 0.14, 0.06], [1.5, -0.06, 0.16]]]) { b.limb(k, a, 0.2, 0.14, skin, 6, false); b.limb(a, f, 0.14, 0.08, skin, 6); b.box(f[0] + 0.06, f[1] - 0.09, f[2] + 0.1, 0.17, 0.13, 0.34, skin, 'fblrt', 0.5) }
    b.limb([-0.4, 0.62, 0.22], [-0.3, 0.4, 0.56], 0.12, 0.1, skin, 5, false); b.limb([-0.3, 0.4, 0.56], [-0.56, 0.36, 0.62], 0.09, 0.07, skin, 5, false); b.blob(-0.62, 0.35, 0.62, 0.1, 0.07, 0.09, skin, 5)
    b.at(-0.66, 0.82, 0.3, () => { b.blob(0, 0, 0, 0.25, 0.27, 0.24, skin, 8); b.box(0, -0.09, 0.24, 0.09, 0.13, 0.1, dim(skin, 1.1), 'flrtd'); for (const e of SIDES) { b.box(e * 0.105, -0.005, 0.215, 0.12, 0.035, 0.05, dark, 'flrtd'); b.box(e * 0.105, 0.06, 0.215, 0.14, 0.04, 0.07, grey, 'flrtd'); b.tri([e * 0.22, 0.06, 0], [e * 0.22, -0.1, 0.02], [e * 0.4, 0.1, -0.04], skin); b.tri([e * 0.22, -0.1, 0.02], [e * 0.22, 0.06, 0], [e * 0.4, 0.1, -0.04], skin) }
      b.at(0, -0.15, 0.12, () => b.lathe([[0, -0.34, 0.8], [0.16, -0.12], [0.19, 0.0], [0.1, 0.03]], 7, grey), 0, [1, 1, 0.75]); b.box(0, -0.155, 0.255, 0.1, 0.03, 0.03, dark, 'f'); for (let i = 0; i < 6; i++) b.blob(-0.21 + i * 0.084, 0.19 + 0.05 * sin((i + 0.5) * 0.52), 0.1, 0.07, 0.06, 0.09, i % 2 ? 0x4f8a3f : 0x7c2a5a, 4) }, 0.3, 1, 0.12, 0.42)
  }), pour(-0.14, 1.12, 0.82, -0.08, 1.32)
  else b.at(0, 0.94, 0, () => { // Triton blows his shell
    for (const s of SIDES) { const P = [[0.12, 0.3, 0], [0.5, 0.1, 0.18], [0.88, -0.1, 0.2], [1.2, -0.36, -0.02], [1.34, -0.5, -0.42], [1.12, -0.44, -0.86], [0.8, -0.2, -1.06]].map(([x, y, z]) => [s * x, y, z]); for (let i = 0; i < 6; i++) b.limb(P[i], P[i + 1], 0.25 - i * 0.034, 0.216 - i * 0.034, i % 2 ? d : c, 6, false); const p = P[6]; b.both(() => { b.tri(p, [p[0] - s * 0.5, p[1] + 0.12, p[2] - 0.12], [p[0] - s * 0.28, p[1] + 0.42, p[2] - 0.1], 0x7fb09a); b.tri(p, [p[0] - s * 0.1, p[1] + 0.52, p[2] + 0.02], [p[0] + s * 0.24, p[1] + 0.42, p[2] - 0.06], 0x7fb09a) }) }
    b.limb([0, 0.25, 0], [0, 0.95, 0.02], 0.25, 0.33, c, 8); b.blob(0, 1.0, 0.0, 0.35, 0.17, 0.22, c, 7); b.limb([0, 1.05, 0], [0, 1.25, 0.04], 0.1, 0.1, c, 5, false); b.blob(0, 1.38, 0.05, 0.16, 0.2, 0.18, c, 7); b.at(0, 1.48, 0, () => b.lathe([[0.2, -0.16, 0.7], [0.2, 0.02], [0, 0.14]], 7, 0x2f5a50)); b.at(0, 1.26, 0.17, () => b.lathe([[0, -0.2], [0.1, -0.02], [0.09, 0.06]], 5, 0x2f5a50))
    b.limb([-0.32, 0.98, 0], [-0.52, 1.2, 0.26], 0.1, 0.08, c, 5, false); b.limb([-0.52, 1.2, 0.26], [-0.14, 1.38, 0.42], 0.08, 0.06, c, 5); b.limb([0.32, 0.98, 0], [0.6, 0.7, 0.2], 0.1, 0.08, c, 5, false); b.limb([0.6, 0.7, 0.2], [0.62, 0.36, 0.34], 0.08, 0.06, c, 5); b.limb([-0.02, 1.34, 0.26], [-0.12, 1.62, 0.92], 0.04, 0.17, 0xf0d2b0, 7)
  }), pour(-0.12, 2.5, 0.92, -0.16, 1.5)
}
function sitter(b, [x, z, turn, y], i) { // people who have sat down to be looked at
  const woman = i % 2 === 0, c = [0xe07a8a, 0xf0e2c2, 0xe0a53c, 0x4f8f84, 0xb06a9a, 0xf0e2c2, 0x5f86b0][i % 7], sash = [0xf0d060, 0x9c2f3a, 0x2f6b5c, 0xe0b45c][i % 4], skin = [0xd99a6c, 0xa8683f, 0xc98a5c][i % 3], hair = [0x57301f, 0x3a2119, 0x8a4a24][i % 3], look = [0.55, -0.6, 0.5, -0.5, 0, 0.6, -0.6][i % 7]
  b.at(x, y, z, () => {
    for (const s of SIDES) { b.limb([s * 0.17, 0.13, -0.02], [s * 0.17, 0.12, 0.46], 0.17, 0.14, c, 6); b.limb([s * 0.17, 0.08, 0.47], [s * 0.17, woman ? -0.4 : -0.42, 0.46], woman ? 0.17 : 0.085, woman ? 0.2 : 0.075, woman ? c : skin, 5, false); b.box(s * 0.15, -y + 0.02, 0.56, 0.17, 0.1, 0.3, C.wood, 'fblrt') }
    b.at(0, 0, 0, () => b.lathe([[0.36, 0, 0.75], [0.3, 0.25], [0.35, 0.52], [0.17, 0.68]], 8, c), 0, [1, 1, 0.76]); b.limb([-0.3, 0.12, 0.2], [0.24, 0.62, 0.12], 0.06, 0.07, sash, 4, false)
    for (const s of SIDES) { const up = i % 3 === 0 && s > 0, e = [s * 0.44, 0.27, 0.12]; b.limb([s * 0.3, 0.57, 0], e, 0.115, 0.1, c, 5, false); b.limb(e, up ? [s * 0.4, 0.66, 0.34] : [s * 0.17, 0.27, 0.42], 0.08, 0.07, skin, 5) }
    b.at(0, 0, 0.02, () => { b.lathe([[0.15, 0.62, 0.7], [0.27, 0.76], [0.28, 1.04], [0.2, 1.14]], 7, skin, 0, tau, pi / 7); b.lathe([[0.29, 0.98, 0.75], [0.33, 1.14], [0.22, 1.3], [0, 1.36]], 7, hair); b.box(0, 0.72, -0.2, 0.46, 0.4, 0.16, hair, 'blr'); if (woman) { b.blob(0, 1.2, -0.3, 0.17, 0.16, 0.16, hair, 6); b.lathe([[0.31, 1.08], [0.335, 1.15]], 7, sash) } for (const s of SIDES) b.box(s * 0.1, 0.88, 0.262, 0.06, 0.08, 0.02, 0x2a1a14, 'f'); b.box(0, 0.79, 0.28, 0.07, 0.09, 0.06, dim(skin, 0.9), 'flrt') }, look)
  }, turn)
}
// ------------------------------------------------------------------------------------------------------------ inside the Senate hall
function curia(b) {
  const Q = G.hall, x0 = Q.x0 + Q.wall, x1 = Q.x1 - 0.6, z = Q.half - Q.wall, y = Q.y, top = Q.ceil, w = (x1 - x0) / 2, cx = (x0 + x1) / 2
  const bands = [[y, y + 0.35, 0x4a2a24, 0.05], [y + 0.35, y + 1.7, 0x9c3a2a], [y + 1.7, y + 1.85, GILT, 0.05], [y + 1.85, y + 5.2, 0xe6b45a], [y + 5.2, y + 5.45, WHITE, 0.08], [y + 5.45, top - 0.6, 0xb23a26], [top - 0.6, top, 0x24506b]]
  // floor: white mosaic with a border and a coloured carpet of small stones down the middle
  slab(b, x0, x1, -z, z, y + 0.005, 0x5a4a44); slab(b, x0 + 0.3, x1 - 0.3, -z + 0.3, z - 0.3, y + 0.035, 0xf0e2c4); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const X = x0 + 0.75 + (i * 4.3) / 5, Z = -2.2 + j * 1.1; slab(b, X, X + 0.8, Z + 0.06, Z + 1.04, y + 0.065, b.jit((i + j) % 2 ? 0xb8685a : 0xd9b98a, 0.05)); b.at(X + 0.4, y + 0.095, Z + 0.55, () => b.quad([-0.26, 0, 0], [0, 0, 0.32], [0.26, 0, 0], [0, 0, -0.32], (i + j) % 2 ? 0xf0dcae : 0x3f7d7f)) }
  const sides = [[faceTo(cx, -z), w], [faceTo(cx, z, pi), w], [faceTo(x1, 0, -pi / 2), z]]
  for (const [k, [m, l]] of sides.entries()) { K.veneer(b, m, -l, l, bands, { du: 2.3 }); const n = k < 2 ? 4 : 5; for (let i = 0; i <= n; i++) on(b, m, -l + (i * 2 * l) / n + (i ? (i === n ? -0.28 : 0) : 0.28), y, 0, () => K.pilaster(b, { w: 0.46, h: 5.2, out: 0.12, shaft: 0xf0c070, flutes: 0 })); for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * 2 * l) / n; if (k === 2 && i === 2) continue; K.framed(b, m, u - 0.75, u + 0.75, y + 2.3, y + 4.8, 0x9c3a2a, i % 2 ? 0x2f7f82 : 0xb8432f, { t: 0.09 }); on(b, m, u, y + 4.45, 0.08, () => garland(b, 1.2, 0.35, 0.07, [GREEN, OCHRE, GREEN], 6)); if (k < 2 && i % 2) { b.lit(1.1, () => pane(b, m, u - 0.55, u + 0.55, 8.3, 9.0, 0.04, 0xcfe0dc)); bar(b, m, u - 0.6, 8.65, u + 0.6, 8.65, 0.07, 0.08, WOOD); bar(b, m, u, 8.25, u, 9.05, 0.07, 0.08, WOOD) } } }
  const f = faceTo(x0, 0, pi / 2); K.veneer(b, f, -z, z, bands, { du: 2.3, holes: [[-Q.door, Q.door, y, y + Q.high]] }); for (const s of SIDES) b.at(x0 + 0.75, y, s * (Q.door - 0.02), () => b.box(0, 0, 0, 1.45, Q.high - 0.1, 0.09, 0x9b5a30, 'fblrt'))
  K.coffers(b, (u, v, h) => [u, top - h, v], x0, x1, -z, z, { nu: 6, nv: 9, deep: 0.3, rim: 0.2, stone: 0x9a5a34, back: 0x24506b })
  // three rows of benches on each side, facing each other, on low steps
  const xa = Q.x0 + 2.1, xb = Q.tribunal - 0.15, L = xb - xa
  for (const s of SIDES) for (let i = 0; i < 3; i++) { const z0 = s * (3.0 + i * 1.3), z1 = s * z, h = 0.02 + i * 0.3; if (i) b.box((xa + xb) / 2, y + (i - 1) * 0.31, (z0 - s * 0.35 + z1) / 2, L, i > 1 ? 0.31 : h, abs(z1 - z0 + s * 0.35), 0xe6d3ac, s > 0 ? 'blrt' : 'flrt'); const zb = s * (3.42 + i * 1.3); b.box((xa + xb) / 2, y + h + 0.38, zb, L - 0.1, 0.1, 0.5, b.jit(0x8a4c2c, 0.05), 'fblrtd'); for (const u of [-0.42, 0, 0.42]) b.box((xa + xb) / 2 + u * L, y + h, zb, 0.12, 0.38, 0.42, 0x6d3c24, 'fblr'); if (i < 2) b.box(xa + 0.9 + i * 0.8, y + h + 0.48, zb, 0.6, 0.07, 0.46, [WINE, TEAL][i], 'fblrt') }
  b.at(xa + 1.4, y + 0.03, 3.05, () => { b.box(0, 0, 0, 0.34, 0.05, 0.24, WOOD); slab(b, -0.13, 0.13, -0.08, 0.08, 0.06, 0x2f2622) }, 0.4) // the tablet somebody left
  // the platform: two consuls' chairs, and Pompey over them
  for (let i = 0; i < 3; i++) { const x = Q.tribunal + 0.34 * i, h = y + 0.17 * i, q = Q.dais + 0.68 - 0.34 * i; b.box((x + x1) / 2, h, 0, x1 - x, 0.17, 2 * q, [1.16, 1.02, 0.78], 'fbl'); slab(b, x, x1, -q, q, h + 0.17, b.jit([0.98, 0.86, 0.64], 0.02)) }
  const Y = y + 0.51; for (const s of SIDES) { b.at(85.2, Y, s * 2.6, () => { b.box(0, 0, 0, 1.0, 0.06, 1.0, WINE, 'fblrt'); b.at(0, 0.06, 0, () => H.foldingChair(b, RED, [1.12, 1.04, 0.84]), 0, 1.15) }, -pi / 2); b.at(86.9, y, s * 5.6, () => K.lampStand(b, 2.5)); lamp(b, 86.8, y + 3, s * 5.6, 3.6, 0.8); b.at(87.2, Y, s * 3.5, () => { b.limb([0, 0, 0], [0, 3.0, 0], 0.05, 0.05, WOOD, 5); b.at(0, 3.0, 0, () => { b.lathe([[0.16, 0], [0, 0.3]], 4, GOLD); b.box(0, -0.75, 0.05, 0.5, 0.5, 0.04, RED, 'fb') }) }, -pi / 2) }
  b.at(Q.statue, Y, 0, () => { b.box(0, 0, 0, 1.75, 0.2, 1.75, SHADE); b.box(0, 0.2, 0, 1.5, 0.95, 1.5, 0x8f3b35, 'fblr'); b.box(0, 1.15, 0, 1.7, 0.18, 1.7, PALE, 'fblrtd'); const m = faceTo(0, 0.75); K.letters(b, m, 'CN·POMPEIVS', 0, 0.62, 0.2, 1.25, { color: GILT, h: 0.02, out: 0.015 }); K.letters(b, m, 'MAGNVS', 0, 0.36, 0.2, 0.85, { color: GILT, h: 0.02, out: 0.015 })
    b.at(0, 1.33, 0, () => { K.figure(b, 'hero', { stone: [1.16, 1.06, 0.86], robe: 0xa8402c, cloak: 0xa8402c, metal: GILT, fine: 2, spear: false }); const c = 0xa8402c; b.both(() => { b.quad([-0.17, 0.12, -0.12], [0.2, 0.12, -0.12], [0.16, 0.8, -0.075], [-0.12, 0.8, -0.075], c, 0.75, 0.75, 1, 1); b.quad([0.13, 0.8, 0.03], [0.24, 0.72, 0.0], [0.3, 0.2, 0.02], [0.2, 0.16, 0.06], c, 1, 1, 0.75, 0.75) }); b.limb([0.16, 0.79, 0.03], [-0.02, 0.815, 0.07], 0.035, 0.03, c, 5); b.blob(0.23, 0.64, 0.19, 0.06, 0.06, 0.06, GILT, 8); b.box(0.13, 0, -0.08, 0.11, 0.34, 0.1, [1.0, 0.9, 0.72], 'fblr') }, 0, 3.4) // the globe of the world in his hand
  }, -pi / 2)
  lamp(b, Q.x0 + 2.2, y + 3.4, 0, 1.5, 0); lamp(b, 80.9, y + 1.5, 0, 1.1, 0); for (const s of SIDES) { sconce(b, x0, y + 2.9, s * 2.6, pi / 2, { power: 2.6 }); sconce(b, cx, y + 3.2, s * (z - 0.02), s > 0 ? pi : 0, { power: 2.8 }) }
}
// ------------------------------------------------------------------------------------------------------------ the doors that stand in
function shut(b) {
  leaves(b, faceTo(G.x0 - 0.55, 0, pi / 2, W0), 0, T.royal.half, T.royal.high - 0.32, 0, 0x7a4a2a); b.box(G.x0 - 0.75, 0, 0, 0.3, 5.4, 2 * T.royal.half, DARK, 'lr')
  for (const s of SIDES) { const m = faceTo(T.cx + 2.05, s * 47.55, s > 0 ? 0 : pi), n = faceTo(T.cx + 2.05, s * 47.55, s > 0 ? pi : 0); for (const q of near(b) ? [m, n] : [m]) leaves(b, q, 0, 1.8, 4.7, 0, 0x7a4a2a) }
}
function shutCuria(b) { const m = faceTo(G.hall.x0 + 0.36, 0, -pi / 2, G.hall.y); leaves(b, m, 0, G.hall.door - 0.02, G.hall.high - 0.34, 0, 0x5f8270) }
export default {
  id: 'pompey', kind: 'grand', name: 'Theatre of Pompey', sub: 'Rome’s first stone theatre, with its garden and Senate hall, as in January 49 BC', notes: [
    { kind: 'known', text: 'Pompey opened it in 55 BC, Rome’s first permanent theatre. It stands here five years old, before the later rebuildings, at 0.62 of its real size: 156 metres across.' },
    { kind: 'known', text: 'Afraid of blame for so solid a theatre, Pompey called it a temple of Venus, with seats for its steps. So says Tertullian, 250 years later.' },
    { kind: 'known', text: 'Tertium or tertio, consul for the third time? A letter of Tiro tells how Cicero advised Pompey to carve only TERT. Whether the letters stood on the temple or the stage isn’t known.' },
    { kind: 'likely', text: 'A calendar painted two centuries later seems to show this theatre: three rows of arches, and a small temple inside the curve. Others put it on a huge base behind. Four columns are a guess.' },
    { kind: 'guessed', text: 'Half-columns joined to the piers were found in cellars. The count of 44 arches is a guess, and so is our view that the red granite columns came with a later repair.' },
    { kind: 'guessed', text: 'The famous marble stage front came later. In these years many were wood, painted, even gilded for one show: so ours is painted wood. Some scholars argue for stone from the start.' },
    { kind: 'known', text: 'Pliny says 40,000 seats; modern counts run from 10,000 to 25,000. Knights had fourteen rows by a law of 67 BC. Women sat among the men: Augustus changed that later.' },
    { kind: 'known', text: 'Pompey cooled the summer heat with water running down the aisles. Masts for an awning are shown on that later painting; here the linen is rolled up.' },
    { kind: 'known', text: 'At the opening, Cicero mocked 600 mules and 3,000 bowls brought on stage. The elephants fought in the Circus, not here, and the crowd pitied them.' },
    { kind: 'likely', text: 'A marble plan of about AD 205 shows a hall of columns, shops, and what may be two long groves. Poets speak of plane trees, fountains, gold curtains, and girls to meet.' },
    { kind: 'known', text: 'Statues of fourteen nations stood about the theatre, and of marvels: Eutychis, who gave birth thirty times, and Alcippe, who bore an elephant. Where each stood, and how it looked, is our guess.' },
    { kind: 'guessed', text: 'Caesar says the Senate met outside the city line in January 49 BC, with Pompey there. He doesn’t say where: this hall is our guess. Five years later he will die here.' },
    { kind: 'guessed', text: 'All colours, the pictures on walls and stage, the chapels in the gallery, the benches, today’s show, and the small door towards Pompey’s house, which stood near by.' },
  ],
  pieces: {
    theatre: { w: 65, d: 97.5, h: 26, versions: ['near', 'far'], cell: 0.36, reach: 8, draw: theatre },
    seats: { w: 62, d: 95, h: 19, versions: ['near', 'far'], cell: 0.34, reach: 10, draw: seats },
    portico: { w: 112.5, d: 83.75, h: 13.9, versions: ['near', 'far'], cell: 0.36, draw: portico },
    garden: { w: 87, d: 54, h: 8.6, versions: ['near', 'far'], cell: 0.34, draw: garden },
    curia: { w: 10, d: 14, h: 8.4, versions: ['near'], cell: 0.2, reach: 11, strength: 0.7, draw: curia },
    shut: { versions: ['near', 'far'], cell: 0.4, draw: shut }, shutCuria: { versions: ['near', 'far'], cell: 0.3, draw: shutCuria },
  },
}
