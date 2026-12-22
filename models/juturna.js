// The spring of Juturna on the Forum. `basin` (marble kerb, water), `twins` (Castor and Pollux watering their horses, on the block in the middle), `shrine` (the nymph's chapel, altar and well), `people` (two women with jars).
// All measures come from D in gallery/plan/juturna.js. The basin lies towards the square (-z).
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { wellHead } from '../kit/villa.js'
import { C, dim, mix, amphora } from '../kit/parts.js'
import { D } from '../gallery/plan/juturna.js'
const pi = Math.PI, { STONE: S, faceTo, pane, on } = K
const SIDES = [1, -1], near = (b) => b.level === 2, W = D.pool, B = D.base, H = D.shrine
const MARBLE = S.luna, PALE = S.ivory, TRAV = S.travertine, WATER = 0x2b8f9b, DEEP = 0x1f6f80, FOAM = 0x9ad6d2, PENTELIC = [1.14, 1.04, 0.78], GILT = S.gilt, BRONZE = 0x8a5a2c

function basin(b) {
  const L = b.level, { x, z0, z1, rim, high, water } = W, R = [-x, x, z0, z1], y = high
  for (const [yaw, at, l] of [[0, [0, z1 - 0.06], x], [pi, [0, z0 + 0.06], x], [pi / 2, [x - 0.06, (z0 + z1) / 2], (z1 - z0) / 2], [-pi / 2, [-x + 0.06, (z0 + z1) / 2], (z1 - z0) / 2]]) {
    const m = faceTo(at[0], at[1], yaw), n = L === 2 ? Math.round(l / 0.6) : 1
    for (let i = 0; i < n; i++) { const a = -l + 0.06 + ((2 * l - 0.12) * i) / n, c = a + (2 * l - 0.12) / n; pane(b, m, a, c, 0, y - 0.1, 0, b.jit(MARBLE, L ? 0.04 : 0)); if (near(b)) pane(b, m, a + 0.12, c - 0.12, 0.15, y - 0.17, 0.02, i % 2 ? 0xb9c4b4 : S.pavonazzetto) }
  }
  if (L) { b.frame([[0.0, 0, 0.8], [0.0, 0.07], [-0.06, 0.1]], ...R, PALE, 9); b.frame([[-0.06, y - 0.12, 0.7], [0, y - 0.07], [0, y]], ...R, PALE, 9) }
  // the kerb: worn travertine on top, marble down into the water
  const i0 = -x + rim, i1 = x - rim, j0 = z0 + rim, j1 = z1 - rim
  for (const [a, c, d, e, n] of [[-x, x, z0, j0, 5], [-x, x, j1, z1, 5], [-x, i0, j0, j1, 3], [i1, x, j0, j1, 3]]) K.paving(b, { x0: a, x1: c, z0: d, z1: e, y, nx: L === 2 && c - a > 1 ? n : 1, nz: L === 2 && e - d > 1 ? n : 1, joint: near(b) ? 0.012 : 0, bed: 0xa08a68, color: () => b.jit(TRAV, L ? 0.06 : 0) })
  for (const [m, l] of [[faceTo(0, j0), i1], [faceTo(0, j1, pi), i1], [faceTo(i0, (j0 + j1) / 2, pi / 2), (j1 - j0) / 2], [faceTo(i1, (j0 + j1) / 2, -pi / 2), (j1 - j0) / 2]]) pane(b, m, -l, l, water, y, 0, dim(MARBLE, 0.82), 0.7, 0.7, 1, 1)
  // the water: darker below the block, bright rings where the two springs rise in the corners
  const nx = L === 2 ? 10 : L ? 5 : 1, nz = L === 2 ? 6 : L ? 3 : 1
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const u = (k) => i0 + ((i1 - i0) * k) / nx, v = (k) => j0 + ((j1 - j0) * k) / nz, c = L ? mix(WATER, DEEP, ((i * 7 + j * 5) % 4) / 5) : WATER; b.quad([u(i), water, v(j + 1)], [u(i + 1), water, v(j + 1)], [u(i + 1), water, v(j)], [u(i), water, v(j)], b.jit(c, L ? 0.05 : 0)) }
  if (L) for (const s of SIDES) b.at(s * (i1 - 0.5), water + 0.014, j0 + 0.42, () => { for (const r of near(b) ? [0.36, 0.2] : [0.3]) b.lathe([[r, 0], [r - 0.07, 0.004]], near(b) ? 12 : 6, FOAM); b.lathe([[0.1, 0], [0.05, 0.05], [0, 0.07]], 6, FOAM) })
  if (near(b)) {
    for (const [x0, z, l] of [[-0.9, j0 + 0.24, 0.5], [0.6, j0 + 0.3, 0.38], [-1.95, -0.9, 0.3], [1.98, -0.5, 0.28], [-0.2, j0 + 0.12, 0.3]]) b.quad([x0 - l, water + 0.012, z + 0.02], [x0 + l, water + 0.012, z + 0.03], [x0 + l * 0.8, water + 0.012, z - 0.02], [x0 - l * 0.8, water + 0.012, z - 0.03], FOAM)
    // offerings on the kerb: jars, a lamp, a garland
    amphora(b, 2.5, y, z0 + 0.22, 0.42); amphora(b, 2.2, y, z0 + 0.2, 0.36, C.brick); b.at(-2.74, y, -0.7, () => b.lathe([[0.1, 0], [0.13, 0.08], [0.05, 0.16], [0.09, 0.22]], 7, BRONZE))
  }
  // a bronze rail along the two narrow lanes; the traces of one were found
  if (L) for (const s of SIDES) for (const h of [0.34, 0.62]) b.box(s * (x - 0.1), y + h, (z0 + z1) / 2, 0.045, 0.045, z1 - z0 - 0.3, BRONZE, 'lrtd')
  if (L) for (const s of SIDES) for (let i = 0; i < 4; i++) { const z = z0 + 0.15 + ((z1 - z0 - 0.3) * i) / 3; b.box(s * (x - 0.1), y, z, 0.07, 0.7, 0.07, BRONZE, 'fblrt'); if (near(b)) b.blob(s * (x - 0.1), y + 0.74, z, 0.055, 0.06, 0.055, GILT, 5) }
}
function twins(b) {
  const L = b.level, d = B.z1 - B.z0, z = (B.z0 + B.z1) / 2, y0 = W.water - 0.02
  b.at(0, y0, z, () => K.pedestal(b, 2 * B.x, B.high - y0, d, { stone: MARBLE, trim: PALE, foot: 0.08, crown: 0.1 }))
  if (near(b)) for (const [m, l] of [[faceTo(0, B.z0 + 0.07, pi), B.x - 0.1]]) K.swags(b, m, -l, l, 0.44, 0.25, { wide: 0.7 })
  b.at(0, B.high, 0, () => {
    for (const s of SIDES) {
      b.at(s * D.horse.x, 0, D.horse.z, () => K.horse(b, { coat: PENTELIC, mane: dim(PENTELIC, 0.8), strap: 0xa8442f, head: s > 0 ? 'drink' : 'up', lift: s > 0 ? 0 : -1 }), pi + s * 0.1, D.horse.k)
      b.at(s * D.twin.x, 0, D.twin.z - 0.08, () => { // bare to the waist, the cloak over one shoulder, the pointed cap with its star
        K.figure(b, 'hero', { stone: PENTELIC, robe: s > 0 ? 0xb8483a : 0x3f7486, cloak: PENTELIC, metal: GILT, fine: near(b) ? 2 : 1, spear: true })
        if (!L) return b.at(0, 0.98, 0, () => b.lathe([[0.075, 0], [0, 0.14]], 4, GILT))
        const c = s > 0 ? 0xb8483a : 0x3f7486; b.both(() => { b.quad([-0.17, 0.24, -0.12], [0.17, 0.2, -0.12], [0.13, 0.8, -0.075], [-0.13, 0.8, -0.075], c, 0.75, 0.75, 1, 1) }); b.limb([-0.13, 0.79, 0.04], [0.12, 0.72, 0.09], 0.036, 0.04, c, 4, false); b.limb([0.11, 0.74, 0.08], [0.15, 0.42, 0.06], 0.045, 0.05, c, 4, false)
        b.at(0, 0.975, 0, () => { b.lathe([[0.08, 0, 0.8], [0.07, 0.05], [0.035, 0.12], [0, 0.145]], near(b) ? 8 : 5, dim(PENTELIC, 0.92)); for (let i = 0; i < (near(b) ? 4 : 2); i++) b.at(0, 0.215, 0, () => b.both(() => { b.tri([-0.022, 0, 0], [0.022, 0, 0], [0, 0.085, 0], GILT); b.tri([0.022, 0, 0], [-0.022, 0, 0], [0, -0.085, 0], GILT) }), 0, 1, 0, (i * pi) / 4) })
      }, pi - s * 0.28, D.twin.h)
    }
  })
}
// A small tiled gable roof on a chapel, ridge along z: X half the width of its walls, from z0 to z1, y the top of the beam.
function chapelRoof(b, X, z0, z1, y, slope, out, field) {
  const L = b.level, e = X + out, top = slope * e, a = z0 - out, c = z1 + out
  for (const s of SIDES) K.ribRoof(b, (u, q, h) => [s * e * (1 - q), y + 0.1 + top * q + h, s > 0 ? c + (a - c) * u : a + (c - a) * u], c - a, { pitch: 0.36, rows: 2, rib: 0.12, high: 0.06 })
  for (const [z, w, f] of [[c, z1, 1], [a, z0, -1]]) for (const s of SIDES) {
    const q = [[s * e, y, z], [s * e, y + 0.13, z], [0, y + 0.13 + top, z], [0, y + top - 0.02, z]]; b.quad(...(s * f > 0 ? q : q.reverse()), PALE); const u = [[s * e, y, w], [s * e, y, z], [0, y + top - 0.02, z], [0, y + top - 0.02, w]]; b.quad(...(s * f > 0 ? u : u.reverse()), dim(PALE, 0.7))
    b.tri(...((q) => (s * f > 0 ? q : q.reverse()))([[0, y, w + f * 0.012], [s * e, y, w + f * 0.012], [0, y + top - 0.02, w + f * 0.012]]), field)
  }
  for (const s of SIDES) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * e, y, c], [s * e, y, a], [s * e, y + 0.13, a], [s * e, y + 0.13, c]]), PALE)
  b.quad([-e, y, a], [e, y, a], [e, y, c], [-e, y, c], dim(PALE, 0.7))
  if (L) b.box(0, y + 0.13 + top - 0.04, (a + c) / 2, 0.16, 0.11, c - a - 0.02, 0xe37c47, 'fblrt')
}
function shrine(b) {
  const L = b.level, w = H.w / 2, d = H.d / 2, y1 = H.foot + H.col, X = w - 0.12
  b.at(H.x, 0, H.z, () => {
    // foot with one step in front, two columns, the chapel behind them open towards the water
    b.box(0, 0, 0, H.w - 0.06, H.foot, H.d - 0.02, TRAV, 'fblrt'); if (L) { b.frame([[0.03, 0, 0.8], [0.03, 0.09], [0, 0.13]], -w + 0.03, w - 0.03, -d + 0.02, d - 0.02, PALE, 9); b.frame([[0, H.foot - 0.12, 0.7], [0.04, H.foot - 0.06], [0.04, H.foot]], -w + 0.03, w - 0.03, -d + 0.03, d - 0.03, PALE, 9) }
    const back = -d + 0.1, front = 0.08, wall = (x, z, W, D2, f) => b.box(x, H.foot, z, W, H.col, D2, 0xf0dcb8, f)
    wall(-X + 0.09, (back + front) / 2, 0.2, front - back, 'fblr'); wall(X - 0.09, (back + front) / 2, 0.2, front - back, 'fblr'); wall(0, back + 0.07, 2 * X, 0.14, 'b')
    pane(b, faceTo(0, back + 0.15), -X + 0.2, X - 0.2, H.foot, y1, 0, 0x9c3a34)
    if (near(b)) { for (const s of SIDES) { const m = faceTo(s * (X + 0.01), (back + front) / 2, (s * pi) / 2); K.framed(b, m, -0.38, 0.38, H.foot + 0.75, y1 - 0.3, 0xa8442f, 0xe0b060, { t: 0.05, h: 0.015 }); pane(b, m, -0.44, 0.44, H.foot, H.foot + 0.55, 0.012, 0x8d3a32) } const m = faceTo(0, back, pi); K.framed(b, m, -0.7, 0.7, H.foot + 0.75, y1 - 0.3, 0xa8442f, 0xe0b060, { t: 0.05, h: 0.015 }); pane(b, m, -X, X, H.foot, H.foot + 0.55, 0.012, 0x8d3a32) }
    for (const s of SIDES) b.at(s * (X - 0.1), H.foot, d - 0.2, () => !L ? b.box(0, 0, 0, 0.22, H.col, 0.22, S.cipollino, 'fblr') : K.column(b, { h: H.col, r: 0.115, shaft: S.cipollino, white: PALE, fluted: false, slim: true }))
    b.at(0, H.foot, back + 0.42, () => { K.pedestal(b, 0.5, 0.4, 0.4, { stone: PALE }); b.at(0, 0.4, 0, () => { K.figure(b, 'lady', { stone: PENTELIC, robe: MARBLE, cloak: 0x4f8f98, fine: near(b) ? 2 : 1, spear: false }); if (L) b.at(-0.2, 0.46, 0.2, () => b.lathe([[0.03, -0.09], [0.07, 0.0], [0.04, 0.08], [0.055, 0.12]], 6, GILT)) }, 0, 1.42) })
    b.frame(L ? [[0, y1, 0.8], [0.02, y1 + 0.14], [0.02, y1 + 0.3], [0.08, y1 + 0.36], [0.08, y1 + H.beam]] : [[0.02, y1], [0.08, y1 + H.beam]], -X, X, -d + 0.1, d - 0.1, L ? [PALE, MARBLE, PALE, PALE] : PALE, 9)
    b.quad([-X, y1, -d + 0.1], [X, y1, -d + 0.1], [X, y1, d - 0.1], [-X, y1, d - 0.1], dim(PALE, 0.65))
    K.letters(b, faceTo(0, d - 0.1), 'IVTVRNAI·SACRVM', 0, y1 + 0.155, 0.13, 1.5, { color: 0xa5281c, h: 0.022, out: 0.008 })
    chapelRoof(b, X, -d + 0.1, d - 0.1, y1 + H.beam, H.slope, 0.1, 0x3f7486)
    if (near(b)) on(b, faceTo(0, d - 0.08), 0, y1 + H.beam + 0.17, 0.0, () => b.lathe([[0.12, 0], [0.08, 0.04], [0, 0.05]], 8, GILT), 0)
  }, pi)
  // the altar: the twins on one side, garlands on the others, a small fire
  const A = D.altar; b.at(A.x, 0, A.z, () => {
    K.pedestal(b, A.w, A.h, A.d, { stone: MARBLE, trim: PALE, foot: 0.16, crown: 0.14 })
    if (near(b)) { const m = faceTo(0, -A.d / 2 + 0.07, pi); for (const s of SIDES) on(b, m, s * 0.17, 0.2, 0, () => K.reliefMan(b, { deep: 0.12, dress: 'tunic', cloth: PALE, over: 0xb8483a, arms: [[[0.1, 0.62, 0.12], [0.2, 0.72, 0.12]]], stride: 0.4 }), 0); on(b, faceTo(0, A.d / 2 - 0.07), 0, 0.5, 0, () => K.swags(b, (u, v, h) => [u, v, h], -0.36, 0.36, 0, 0.3, { wide: 0.72 }), 0) }
    if (L) { for (const s of SIDES) b.at(s * (A.w / 2 - 0.09), A.h + 0.05, -A.d / 2 + 0.05, () => b.lathe([[0.07, 0], [0.07, A.d - 0.1]], 6, PALE), 0, 1, pi / 2); b.box(0, A.h, 0, 0.5, 0.06, 0.4, 0x5a4a40, 'fblrt'); b.lit(1.5, () => { for (const [x, h] of [[0, 0.3], [0.1, 0.19], [-0.11, 0.21]]) b.at(x, A.h + 0.05, 0, () => b.lathe([[0.05, 0], [0.08, h * 0.35], [0, h]], 5, [C.ember, C.flame])) }) }
    else b.lathe([[0.12, A.h], [0, A.h + 0.3]], 4, C.ember)
  })
  b.lamps.push([A.x, A.h + 0.45, A.z, 5, 0.9, 3.4])
  // the round well-head with Barbatius Pollio's words
  const w0 = D.well; b.at(w0.x, 0, w0.z, () => {
    b.box(0, 0, 0, 1.24, 0.1, 1.24, TRAV, 'fblrt')
    if (L) { b.at(0, 0.1, 0, () => wellHead(b, w0.r, w0.h - 0.1, { color: MARBLE })); if (near(b)) for (const [t, v] of [['M·BARBATIVS·POLLIO', 0.52], ['IVTVRNAI·SACRVM', 0.38]]) K.flatLetters(b, K.arcOut(0, 0, w0.r * 0.985, pi), t, 0, v, 0.085, 1.0, { color: 0xa5281c, h: 0.012 }) } else b.lathe([[w0.r, 0.1], [w0.r, w0.h], [0, w0.h - 0.1]], 6, MARBLE)
    if (near(b)) { b.at(0.32, 0.1, -0.62 + 0.1, () => {}); b.at(0.5, 0.1, 0.42, () => { b.lathe([[0.1, 0], [0.15, 0.2], [0.14, 0.24]], 8, 0x7d452a); b.lathe([[0.155, 0.05], [0.155, 0.08]], 8, BRONZE) }) }
  })
}
function people(b) {
  b.at(-0.86, 0, 2.5, () => K.person(b, { long: true, bun: true, tunic: 0x3b8a86, belt: 0xefe4cd, cloak: 0xefe4cd, skin: 0xcf8a5f, hair: 0x3c231b, carry: () => amphora(b, 0, -0.2, 0.04, 0.55, C.brick) }), -pi / 2 - 0.35)
  b.at(-2.66, 0, 1.2, () => K.person(b, { long: true, bun: true, tunic: 0xc85f6a, belt: 0xe9dcc2, skin: 0xe0a070, hair: 0x5c3520, load: () => { b.lathe([[0.17, 0], [0.19, 0.05], [0.15, 0.08]], 7, 0xe9dcc2); amphora(b, 0, 0.04, 0, 0.62) } }), 0.9)
}
export default {
  id: 'juturna', kind: 'grand', name: 'Spring of Juturna', sub: 'Roman Forum, with the basin of the first emperors',
  notes: [
    { kind: 'known', text: 'After the battle of Lake Regillus two tall young men cooled their sweating horses here and told Rome it had won. Then they were gone: Castor and Pollux, people said.' },
    { kind: 'known', text: 'They touched the beard of the first man they met, says Plutarch, and it turned from black to red. His family were the Ahenobarbi, the Bronzebeards.' },
    { kind: 'known', text: 'A square basin fed by two springs in its corners, with a block of stone in the middle. Its floor lay two metres down; ours stands above the ground.' },
    { kind: 'likely', text: 'Marble twins and horses, found smashed in the basin, probably stood on the block. They’re older than Caesar, so perhaps they were here in 49 BC. The found twins are naked; ours are dressed.' },
    { kind: 'known', text: 'The water was thought especially wholesome, and Juturna’s name was explained as “she who helps”. The sick came for it.' },
    { kind: 'known', text: 'Marcus Barbatius Pollio, an aedile, put his name on this marble well-head. That was probably some years after 49 BC.' },
    { kind: 'known', text: 'The nymph had a small chapel with two marble columns. Part of its beam survives with her name: Iuturnai s…, “sacred to Juturna”. The chapel is of the emperors’ time.' },
    { kind: 'guessed', text: 'The colours of the cloaks, the offerings on the kerb, the chapel’s paint and the fire on the altar.' },
  ],
  pieces: { basin: { w: 6.25, d: 6.25, h: 3.9, cell: 0.12, draw: basin }, twins: { cell: 0.08, draw: twins }, shrine: { cell: 0.1, reach: 5, draw: shrine }, people: { cell: 0.1, reach: 4, draw: people } },
}
