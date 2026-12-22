// The Temple of Castor and Pollux on the Forum, in the marble form Tiberius gave it in AD 6. `podium` (with the speakers' platform and its two side stairs), `temple` (columns, room, beams), `roof`, `riders` (the twins
// and their white horses on the front corners), `vaults` (strongrooms, bankers, a tooth-puller), `people` (a speaker, two rivals on one bench, a builder with a plumb line), `cella` (seen from the door).
// All measures come from D in gallery/plan/castor.js. The front looks to +z, the square; the plan turns the whole thing round in its lot.
import { garland } from '../kit/kit.js'
import { C, dim, mix, lamp, bar } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import * as V from '../kit/villa.js'
import { D, vaults as ROOMS, speaker, mason } from '../gallery/plan/castor.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, max, min } = Math
const { STONE: S, range, faceTo, under, pane, skin, on } = K
const P = D.podium, G = D.tongue, R = D.room, B = D.beams, DV = D.vault, SIDES = [1, -1]
const MARBLE = [1.2, 1.17, 0.98], IVORY = S.ivory, GREY = 0x9aa3ad, NIGHT = 0x274d78, CRIMSON = 0xa82a30, BUFF = 0xdca878, GILT = S.gilt, BRONZE = 0x8a5a2c, DARK = 0x3a241c, WOOD = 0x7d452a, HORSE = [1.24, 1.22, 1.08], MANE = [0.98, 0.9, 0.74], FLESH = 0xd99a72, WHITE = [1.14, 1.1, 0.94], CREAM = 0xe9b765
const near = (b) => b.level === 2, mirror = (b, s, fn) => b.at(0, 0, 0, fn, 0, [s, 1, 1])
const MID = (P.front + P.back) / 2, LONG = { r: T.sideOf({ x0: -P.x, x1: P.x, z0: P.back, z1: P.front }, 'r')[0], l: T.sideOf({ x0: -P.x, x1: P.x, z0: P.back, z1: P.front }, 'l')[0] }
const along = (s, z) => (s > 0 ? MID - z : z - MID) // the place on a long side: its own u for a point z
// ------------------------------------------------------------------------------------------------------------ the podium
function podium(b) {
  const o = { stone: MARBLE, trim: IVORY, foot: 1, footStone: GREY, course: 0.8, block: 3, base: { high: 0.56, out: 0.3 }, cap: { high: 0.42, out: 0.26 } }
  const holes = { r: [], l: [] }; if (near(b)) for (const v of ROOMS) { const u = along(v.s, v.z); holes[v.s > 0 ? 'r' : 'l'].push([u - DV.half, u + DV.half, 0, DV.high]) }
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: P.front, h: D.high, ...o, sides: 'blr', holes, joins: { r: 'l', l: 'r' }, top: null })
  for (const s of 'rl') T.mould(b, LONG[s], MID - P.front, P.front - MID, [[0, DV.line, 0.75], [0.15, DV.line + 0.1], [0.15, DV.line + 0.19], [0, DV.line + 0.25]], [IVORY, IVORY, IVORY], { l: 0, r: 0 }) // the second cornice, just above the metal doors
  const e = 0.24
  K.paving(b, { x0: -P.x - e, x1: P.x + e, z0: P.back - e, z1: P.front, y: D.high, nx: near(b) ? 10 : 1, nz: near(b) ? 11 : 1, joint: near(b) ? 0.012 : 0, color: (i, j) => b.jit((i + j) % 2 && near(b) ? mix(IVORY, 0xb4bcc4, 0.35) : IVORY, b.level ? 0.04 : 0), bed: dim(S.travertine, 0.6), keep: near(b) ? (x, z) => z > R.front - 0.6 || abs(x) > R.x - 0.6 || z < R.back + 0.6 : undefined })
  // eleven steps across nearly the whole width, and the platform at their foot
  T.steps(b, { x0: -9.2, x1: 9.2, z: P.front, y0: D.deckY, n: D.steps.upper, stone: MARBLE, ends: 'lr' })
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.front, z1: D.deck.front, h: D.deckY, ...o, cap: { high: 0.34, out: 0.2 }, sides: 'lr', joins: { r: 'r', l: 'l' }, top: null })
  const f = faceTo(0, D.deck.front), h = D.deckY
  for (const s of SIDES) { const [a, c] = s > 0 ? [G.x, P.x] : [-P.x, -G.x]; K.ashlar(b, f, a, c, 0, h, MARBLE, { course: 0.6, block: 1.8 }); T.mould(b, f, a, c, [[0, h - 0.34, 0.75], [0.12, h - 0.2], [0.18, h - 0.04], [0.18, h]], IVORY, { l: s > 0 ? 0 : 1, r: s > 0 ? 1 : 0 }) }
  T.podium(b, { x0: -G.x, x1: G.x, z0: D.deck.front, z1: G.front, h, ...o, cap: { high: 0.34, out: 0.16 }, base: { high: 0.5, out: 0.22 }, sides: 'f', joins: { f: 'lr' }, top: null })
  const pave = (x0, x1, z0, z1, nx, nz) => K.paving(b, { x0, x1, z0, z1, y: h, nx: b.level ? nx : 1, nz: b.level ? nz : 1, joint: near(b) ? 0.012 : 0, color: () => b.jit(IVORY, b.level ? 0.05 : 0), bed: dim(S.travertine, 0.6) })
  pave(-P.x - 0.18, P.x + 0.18, P.front, D.deck.front + 0.18, 10, 1); pave(-G.x, G.x, D.deck.front + 0.18, G.front + 0.14, 3, 2)
  for (const s of SIDES) mirror(b, s, () => { // a side stair, running up to the middle of the platform, with a sloping cheek on the square's side
    const z1 = G.front - 0.3, z0 = D.deck.front
    b.at(0, 0, 0, () => T.steps(b, { x0: -z1, x1: -z0, z: G.x, n: D.steps.lower, stone: MARBLE, long: 1.6 }), pi / 2)
    const a = G.x, c = D.side + 0.35, Y = (x) => h + 0.42 - ((x - a) * h) / (D.side - a), t = 0.42, m = faceTo(0, G.front)
    b.quad(m(a, 0, 0), m(c, 0, 0), m(c, max(t, Y(c)), 0), m(a, Y(a), 0), MARBLE, 0.8, 0.8, 1, 1); b.quad([c, 0, z1], [a, 0, z1], [a, Y(a), z1], [c, max(t, Y(c)), z1], MARBLE); b.quad([c, 0, G.front], [c, 0, z1], [c, max(t, Y(c)), z1], [c, max(t, Y(c)), G.front], MARBLE)
    b.quad([a, Y(a), G.front + 0.05], [c + 0.05, max(t, Y(c)), G.front + 0.05], [c + 0.05, max(t, Y(c)), z1 - 0.05], [a, Y(a), z1 - 0.05], IVORY)
    if (b.level) { b.quad(m(a, Y(a) - 0.16, 0.05), m(c, max(t, Y(c)) - 0.16, 0.05), m(c + 0.05, max(t, Y(c)), 0.05), m(a, Y(a), 0.05), IVORY); b.quad(m(a, 0, 0.04), m(c, 0, 0.04), m(c, 0.3, 0.04), m(a, 0.46, 0.04), GREY) }
    T.fence(b, [G.x + 0.1, h, D.deck.front - 0.05], [P.x - 0.12, h, D.deck.front - 0.05], 0.95); T.fence(b, [P.x - 0.12, h, D.deck.front - 0.05], [P.x - 0.12, h, D.foot + 0.05], 0.95)
    if (b.level) T.fence(b, [G.x - 0.1, h, G.front - 0.15], [G.x - 0.1, h, G.front - 0.3], 0.95, { gap: 9 })
    b.at(G.x - 0.28, h, G.front - 0.38, () => { if (b.level) { b.box(0, 0, 0, 0.5, 0.14, 0.5, GREY, 'fblrt'); b.lathe([[0.12, 0.14], [0.07, 0.3], [0.07, 1.15], [0.32, 1.4], [0.36, 1.52], [0, 1.46]], near(b) ? 8 : 5, [BRONZE, BRONZE, BRONZE, GILT, BRONZE]); b.lit(1.6, () => b.lathe([[0.16, 1.48], [0.2, 1.62], [0.1, 1.86], [0, 2.1]], 5, [C.ember, C.ember, C.flame])) } else { b.lathe([[0.08, 0], [0.32, 1.45], [0, 1.95]], 4, [BRONZE, C.ember]) } })
    lamp(b, s * (G.x - 0.28), h + 1.9, G.front - 0.38, 6, 1.1)
  })
  T.fence(b, [-G.x + 0.55, h, G.front - 0.12], [G.x - 0.55, h, G.front - 0.12], 0.95)
  // the platform's face: the twins' two caps, each with its star; beside them the bronze tablet of the Campanian horsemen
  const m = faceTo(0, G.front); K.framed(b, m, -1.75, 1.75, 0.68, 1.98, IVORY, NIGHT, { t: 0.1, h: 0.03 })
  for (const s of SIDES) cap(b, s * 0.72, 0.8, G.front + 0.06, 0.62)
  for (const s of b.level ? SIDES : []) { K.framed(b, m, s * 2.33 - 0.4, s * 2.33 + 0.4, 0.8, 1.86, 0x6b4220, 0xc98a48, { t: 0.06, h: 0.03 }); if (near(b)) for (let i = 0; i < 7; i++) pane(b, m, s * 2.33 - 0.28, s * 2.33 + 0.26 - (i % 3) * 0.07, 0.95 + i * 0.12, 1.0 + i * 0.12, 0.07, 0x4a2c18) }
}
// A traveller's felt cap with a star over it, the sign of the twins: r half its width at the foot, against a wall that looks to +z.
function cap(b, x, y, z, r) {
  b.at(x, y, z, () => b.at(0, 0, 0, () => { b.lathe(b.level ? [[r * 0.62, 0, 0.75], [r * 0.64, r * 0.12], [r * 0.5, r * 0.14, 0.7], [r * 0.47, r * 0.44], [r * 0.32, r * 0.8], [r * 0.1, r * 1.04], [0, r * 1.06]] : [[r * 0.6, 0], [r * 0.45, r * 0.45], [0, r * 1.06]], b.level ? 8 : 4, b.level ? [dim(GILT, 0.8), dim(GILT, 0.8), CREAM, CREAM, CREAM, CREAM] : CREAM, -pi / 2, pi / 2) }, 0, [1, 1, 0.45]))
  T.star(b, x, y + r * 1.42, z + 0.06, r * 0.33, GILT, { faces: [1] })
}
// ------------------------------------------------------------------------------------------------------------ columns, room, beams
function temple(b) {
  const c = D.cols, back = c.z - c.gap * c.deep, all = [...c.xs.flatMap((x) => [[x, c.z], [x, back]]), ...range(c.deep - 1).flatMap((i) => SIDES.map((s) => [s * 9.1, c.z - c.gap * (i + 1)])), ...(b.level ? SIDES.flatMap((s) => c.inner.map(([x, z]) => [s * x, z])) : [])] // 8 in front, 8 behind, 11 down each side, corners counted twice: 34; and four in the porch
  for (const [x, z] of all) b.at(x, D.high, z, () => (near(b) && z > R.back + 1.2 ? K.column(b, { ...K.orderOf(c.h, c.r), shaft: MARBLE, white: MARBLE, slim: z < c.z - 0.1 }) : T.rowColumn(b, c.h, c.r, MARBLE, MARBLE, z === c.z ? 4 : 3)))
  T.room(b, { x: R.x, z0: R.back, z1: R.front, y: D.high, h: c.h, door: R.door, thick: R.thick, stone: BUFF, trim: IVORY, course: 1.3, block: 3.4, pillars: { l: 3, r: 3, b: 2 }, panels: { sides: 'blr', low: CRIMSON, high: BUFF }, vary: 0.04 })
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: D.top, high: B.high, stone: MARBLE, pale: IVORY, trim: S.shade, frieze: MARBLE, teeth: 0.95, porch: { z: R.front, thick: 0.88, nu: 10, nv: 4, back: NIGHT, room: { x: R.x, back: R.back } } })
  const Y = D.top + B.high * 0.42, blue = dim(mix(NIGHT, IVORY, 0.2), 1.25), ceil = (Y) => pane(b, under(0, Y, 0), 0.88 - B.x, B.x - 0.88, R.front, B.front - 0.88, 0.02, blue); if (b.level === 1) ceil(Y); if (!b.level) ceil(D.top + 0.02) // from afar the coffers' blue and white run together
  // the walk round the room: blue fields with gold stars between the beams, as over the porch
  const u = under(0, D.top, 0), W = [R.x + 0.35, B.x - 1.0], far = blue, field = (x0, x1, z0, z1) => { pane(b, u, x0, x1, z0, z1, 0.03, near(b) ? NIGHT : far); if (near(b)) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, q = 0.3; b.quad(u(x + q, z, 0.05), u(x, z + q, 0.05), u(x - q, z, 0.05), u(x, z - q, 0.05), GILT) } }
  if (b.level) for (const s of SIDES) { const [a, e] = s > 0 ? W : [-W[1], -W[0]]; for (let i = 0; i < 7; i++) field(a, e, -1.8 - i * 1.98, -0.02 - i * 1.98) }
  if (b.level) for (let i = 0; i < 5; i++) field(-5.6 + i * 2.3, -3.6 + i * 2.3, B.back + 1.0, R.back - 0.35)
  // the two brothers' names over the front; the frieze itself is plain, as on the three columns that still stand
  K.letters(b, faceTo(0, B.front), 'TIBERIVS·ET·DRVSVS·CASTORI·ET·POLLVCI', 0, D.top + B.high * 0.4, 0.42, 14.4, { color: CRIMSON, h: 0.05, out: 0.03 })
  if (near(b)) for (const s of SIDES) { const w = faceTo(s * 3.9, R.front, 0, D.high); K.framed(b, w, -1.1, 1.1, 0.95, 3.1, CRIMSON, 0x8a2229, { t: 0.1, h: 0.03 }); on(b, w, 0, 4.9, 0.05, () => garland(b, 2.1, 0.6, 0.12, [0x5f7a34, 0x7f8c3a, 0x4d6b34], 7)) }
  for (const s of SIDES) { if (near(b)) K.torch(b, s * 2.45, D.high + 2.7, R.front, 0, { power: 5, halo: 0.8 }); else lamp(b, s * 2.45, D.high + 3.0, R.front + 0.5, 5, 0.8) }
}
function picture(b, side) { // the caps with their stars between two white horses: the twins without the twins. Behind, two stars
  if (side !== 'f') { for (const s of SIDES) T.star(b, s * 1.5, 1.05, 0.1, 0.62, GILT, { faces: [1] }); return }
  cap(b, -0.78, 0.35, 0.05, 1.15); cap(b, 0.78, 0.35, 0.05, 1.15)
  if (!b.level) { for (const s of SIDES) mirror(b, s, () => { b.quad([2.55, 0.75, 0.12], [4.05, 0.75, 0.12], [4.05, 1.22, 0.12], [2.55, 1.22, 0.12], HORSE); b.quad([2.05, 1.5, 0.12], [2.85, 1.0, 0.12], [2.85, 1.3, 0.12], [2.45, 1.75, 0.12], HORSE); for (const x of [2.7, 3.8]) b.quad([x, 0.06, 0.12], [x + 0.16, 0.06, 0.12], [x + 0.2, 0.8, 0.12], [x - 0.04, 0.8, 0.12], MANE) }); return }
  for (const s of SIDES) b.at(s * 3.25, 0.05, 0.02, () => K.reliefHorse(b, { coat: HORSE, mane: MANE, strap: CRIMSON, deep: 0.2 }), 0, [-s * 1.22, 1.22, 1])
}
function roof(b) {
  const o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.roof(b, { ...o, stone: MARBLE, trim: IVORY, line: GILT, field: NIGHT, cols: 12, rows: 4, teeth: 0.7, eaves: false, picture: (s) => picture(b, s) }); T.eaveLeaves(b, o, { color: IVORY, gap: 1.3 })
  const top = T.ridgeOf(o); for (const [z, f] of [[B.front + 0.1, 1], [B.back - 0.1, -1]]) b.at(0, top - 0.15, z, () => T.acroterion(b, 1.9, 1.6, { stone: MARBLE }), f > 0 ? 0 : pi)
  if (b.level) for (const s of SIDES) b.at(s * (B.x - 0.4), D.eave + 0.2, B.back + 0.3, () => T.acroterion(b, 1.3, 1.3, { stone: MARBLE }), pi)
}
// ------------------------------------------------------------------------------------------------------------ the twins
// One twin, 1 tall without his cap, looking +z, the reins in his left hand, a spear in the right.
function twin(b, tunic, { fine = near(b) ? 2 : 1, cloak = CRIMSON, stone = FLESH, metal = GILT, hair = 0x6b3a22 } = {}) {
  K.figure(b, 'general', { stone, robe: b.level ? tunic : cloak, cloak, metal, leather: 0x6b3a22, fine })
  if (b.level) b.at(0, 0.975, -0.005, () => b.lathe([[0.072, -0.02, 0.8], [0.066, 0.05], [0.036, 0.1], [0, 0.12]], near(b) ? 8 : 5, metal)); else { b.lathe([[0.15, 0.52], [0.16, 0.76], [0.05, 0.87]], 4, metal); b.lathe([[0.09, 0.95], [0, 1.1]], 4, metal); b.quad([-0.2, 0.1, -0.1], [-0.15, 0.82, -0.08], [0.15, 0.82, -0.08], [0.2, 0.1, -0.1], cloak); b.limb([-0.27, 0, 0.1], [-0.27, 1.2, 0.1], 0.022, 0.018, metal, 3) }
  T.star(b, 0, 1.27, -0.01, 0.125, GILT); if (b.level) b.limb([0, 1.08, -0.01], [0, 1.18, -0.01], 0.012, 0.012, metal, 3, false)
}
function riders(b) {
  const y = D.eave - 0.02, high = 1.35
  for (const s of SIDES) b.at(s * 8.55, y, 6.35, () => mirror(b, s, () => {
    b.box(0, 0, 0, 2.9, high, 3.4, MARBLE, 'fblrt'); if (b.level) { b.box(0, high, 0, 3.05, 0.14, 3.55, IVORY, 'fblrtd'); pane(b, faceTo(0, 1.7), -1.2, 1.2, 0.35, 1.15, 0.03, CRIMSON) } else pane(b, faceTo(0, 1.7), -1.2, 1.2, 0.35, 1.15, 0.03, CRIMSON)
    b.at(0, high + (b.level ? 0.14 : 0), 0, () => {
      b.at(0.62, 0, -0.1, () => K.horse(b, { coat: HORSE, mane: MANE, strap: CRIMSON, lift: 1, cloth: CRIMSON }), 0.32, 1.95)
      b.at(-0.62, 0, 0.75, () => twin(b, MARBLE), 0.1, 3.05)
      if (near(b)) b.limb([-0.0, 1.95, 1.15], [0.98, 2.35, 1.55], 0.02, 0.02, CRIMSON, 3, false) // the rein
    })
  }))
}
// ------------------------------------------------------------------------------------------------------------ the strongrooms
function vaults(b) {
  for (const v of ROOMS) {
    const { s, z, what, i } = v, m = faceTo(s * P.x, z, (s * pi) / 2), w = DV.half, h = DV.high, shut = what === 'shut'
    if (!near(b)) { // from afar: a dark door in the wall and in its foot, a counter and a figure where the room is let
      const c = shut ? dim(BRONZE, 0.8) : DARK; pane(b, m, -w, w, 0.5, h, 0.04, c); pane(b, m, -w, w, 0, 0.56, 0.34, shut ? c : WOOD)
      if (b.level) { for (const e of SIDES) pane(b, m, e * (w + 0.09) - 0.09, e * (w + 0.09) + 0.09, 0.5, h, 0.05, IVORY); pane(b, m, -w - 0.2, w + 0.2, h, h + 0.2, 0.06, IVORY); if (!shut) { for (const e of SIDES) pane(b, m, e * (w * 1.5 + 0.18) - w / 2, e * (w * 1.5 + 0.18) + w / 2, 0.58, h, 0.07, BRONZE); if (what !== 'weights' && what !== 'chests') on(b, m, 0, 0, 0.66, () => b.box(0, 0.82, 0, 1.24, 0.08, 0.5, WOOD, 'fblrt')); if (what === 'bank' || what === 'teeth') { pane(b, m, -0.32, 0.32, 0.9, 1.5, 0.1, what === 'teeth' ? WHITE : i === 2 ? 0x3f6a72 : 0x7f8c3a); pane(b, m, -0.22, 0.22, 1.5, 1.78, 0.11, 0xbc754f); pane(b, m, -0.25, 0.25, 1.78, 1.97, 0.12, 0x2a1610) } } }
      if (!shut) lamp(b, s * (P.x + 0.25), 1.75, z, 3.2, 0.7); continue
    }
    const d = shut ? 0.34 : DV.deep
    for (const e of SIDES) { bar(b, m, e * (w + 0.09), 0, e * (w + 0.09), h, 0.18, 0.06, IVORY); const q = [m(e * w, 0, -d), m(e * w, 0, 0.06), m(e * w, h, 0.06), m(e * w, h, -d)]; b.quad(...(e > 0 ? q : q.reverse()), S.travertine, 0.45, 0.9, 0.9, 0.45) }
    bar(b, m, -w - 0.2, h + 0.1, w + 0.2, h + 0.1, 0.2, 0.09, IVORY); b.quad(m(-w, h, -d), m(w, h, -d), m(w, h, 0.06), m(-w, h, 0.06), S.travertine, 0.4, 0.4, 0.7, 0.7); b.quad(m(-w, 0.012, 0.32), m(w, 0.012, 0.32), m(w, 0.012, -d), m(-w, 0.012, -d), GREY)
    pane(b, m, -w, w, 0, h, -d, shut ? DARK : 0x7a4a34)
    const leaf = (e, a) => on(b, m, e * w, 0.02, -0.2, () => b.at(0, 0, 0, () => T.smallLeaf(b, w - 0.01, h - 0.04, { bronze: i % 3 ? BRONZE : 0x4f6f62, ring: i % 2 === 0 }), a * -e, [-e, 1, 1]))
    if (shut) { for (const e of SIDES) leaf(e, 0); if (near(b)) { bar(b, m, -0.34, 1.08, 0.34, 1.08, 0.09, 0.02, 0x55504c, -0.12); b.quad(m(-0.1, 0.94, 0.03), m(0.1, 0.94, 0.03), m(0.1, 1.2, 0.03), m(-0.1, 1.2, 0.03), 0x4a4744) } continue }
    for (const e of SIDES) on(b, m, e * (w + 0.02), 0.02, 0.08, () => b.at(0, 0, 0, () => T.smallLeaf(b, w - 0.02, h - 0.04, { bronze: BRONZE }), 0, [e, 1, 1])) // open leaves, flat against the wall
    lamp(b, s * (P.x + 0.25), 1.75, z, 3.2, 0.7)
    if (near(b)) on(b, m, w - 0.16, h - 0.42, -0.1, () => b.lit(1.5, () => b.lathe([[0, -0.12], [0.1, 0], [0.05, 0.12], [0, 0.2]], 5, [BRONZE, C.ember, C.flame])))
    const shelf = (v0) => on(b, m, 0, v0, -d + 0.2, () => b.box(0, 0, 0, 2 * w - 0.04, 0.05, 0.36, WOOD, 'ftd')), put = (u, v0, h0, fn, turn = 0) => on(b, m, u, v0, h0, fn, turn)
    if (what === 'chests') { put(0, 0.02, -0.75, () => V.chest(b, 0.95, 0.6, 0.62)); shelf(1.2); if (near(b)) for (const u of [-0.35, 0, 0.33]) put(u, 1.25, -d + 0.2, () => b.lathe([[0.11, 0, 0.8], [0.14, 0.12], [0.04, 0.24], [0.07, 0.3]], 6, C.stone)); continue }
    // a counter before the door, with somebody behind it
    const table = () => { b.box(0, 0.82, 0, 1.24, 0.08, 0.5, WOOD, 'fblrtd'); for (const e of SIDES) b.box(e * 0.52, 0, 0, 0.09, 0.82, 0.42, dim(WOOD, 0.8), 'fblr') }
    if (what !== 'weights') put(0, 0, 0.66, table)
    if (what === 'bank') {
      put(0, 0, 0.0, () => T.person(b, { tunic: i === 2 ? 0x3f6a72 : 0x7f8c3a, pose: 'hold', hair: i === 7 ? 0x9a9086 : 0x2a1610 }), i === 2 ? 0.15 : -0.1)
      if (near(b)) put(0, 0.9, 0.66, () => { for (let k = 0; k < 9; k++) b.at(-0.42 + (k % 5) * 0.12, 0, k > 4 ? 0.09 : -0.05, () => b.lathe([[0.045, 0], [0.045, 0.05 + 0.035 * ((k * 3) % 4)], [0, 0.05 + 0.035 * ((k * 3) % 4)]], 5, k % 3 ? 0xd9d3c4 : GILT)); b.box(0.36, 0, 0, 0.34, 0.03, 0.26, V.V.pale, 'fblrt'); K.slab(b, 0.22, 0.5, -0.1, 0.1, 0.035, 0x4a2e26) })
      shelf(1.3); if (near(b)) for (const u of [-0.36, 0.04, 0.36]) put(u, 1.35, -d + 0.2, () => b.lathe([[0.11, 0, 0.8], [0.14, 0.12], [0.04, 0.24], [0.07, 0.3]], 6, C.stone))
    }
    if (what === 'teeth') { // the tooth-puller: a customer on the stool, holding on tight
      put(-0.05, 0, -0.15, () => T.person(b, { tunic: WHITE, pose: 'hold', hair: 0x5a3a28 })); if (near(b)) { put(0.42, 0.9, 0.66, () => { b.lathe([[0.12, 0], [0.17, 0.12], [0.15, 0.12], [0, 0.04]], 8, BRONZE); for (let k = 0; k < 5; k++) b.box(-0.55 + k * 0.09, 0, ((k * 2) % 3) * 0.06 - 0.05, 0.05, 0.06, 0.05, HORSE, 'fblrt') }); put(-0.42, 0.9, 0.66, () => { for (const e of SIDES) b.limb([e * 0.05, 0.02, 0.12], [-e * 0.02, 0.02, -0.16], 0.014, 0.012, 0x55504c, 3) }) }
    }
    if (what === 'weights') { // the standards: black stone weights in a row from small to great, a hanging pair of scales
      for (let k = 0; k < 4; k++) put(-0.45 + k * 0.29, 0.02, 0.2, () => b.lathe([[0.05 + k * 0.02, 0], [0.085 + k * 0.03, 0.06 + k * 0.025], [0.05 + k * 0.02, 0.13 + k * 0.05], [0, 0.13 + k * 0.05]], near(b) ? 8 : 5, 0x4d4a4c)); shelf(0.85)
      put(0, 1.42, -0.3, () => { b.limb([-0.44, 0, 0], [0.44, 0.06, 0], 0.02, 0.02, GILT, 4); b.limb([0, 0.03, 0], [0, 0.55, 0], 0.012, 0.012, BRONZE, 3, false); for (const e of SIDES) { b.both(() => b.tri([e * 0.44, e * 0.03 + 0.03, 0], [e * 0.44 - 0.14, e * 0.03 - 0.42, 0], [e * 0.44 + 0.14, e * 0.03 - 0.42, 0], BRONZE)); b.at(e * 0.44, e * 0.03 - 0.48, 0, () => b.both(() => b.lathe([[0, 0], [0.17, 0.07]], near(b) ? 8 : 5, GILT))) } })
      if (near(b)) for (const u of [-0.4, -0.1, 0.25]) put(u, 0.9, -d + 0.2, () => b.lathe([[0.09, 0], [0.09, 0.2], [0.05, 0.24], [0, 0.24]], 7, [BRONZE, BRONZE, GILT]))
    }
  }
}
// ------------------------------------------------------------------------------------------------------------ people of the temple
function people(b) {
  b.at(speaker[0], D.deckY, speaker[1], () => T.person(b, { toga: WHITE, tunic: CRIMSON, pose: 'speak' }), -0.1)
  // two rivals on one bench, and between them exactly room for one more
  b.at(6.3, D.deckY, 12.72, () => { b.box(0, 0.36, 0, 2.7, 0.1, 0.46, WOOD, 'fblrtd'); for (const x of [-1.2, 1.2]) b.box(x, 0, 0, 0.1, 0.36, 0.4, dim(WOOD, 0.8), 'fblr'); b.at(-0.92, 0, -0.05, () => T.person(b, { toga: WHITE, tunic: 0x6a3f5a, sit: true, hair: 0x5a3a28 }), 0.35); b.at(0.92, 0, -0.05, () => T.person(b, { toga: [1.05, 0.98, 0.78], tunic: CRIMSON, sit: true, flesh: 0xa8663f }), -0.35) })
  // a builder holds a plumb line against the second column from the left: are any of them straight?
  if (!b.level) return
  const [x, z] = mason; b.at(x, D.high, z, () => T.person(b, { tunic: 0xb98a5c, pose: 'up', cloak: null, hair: 0x8a8178 }), 0.55)
  { const X = -4.86, Z = 6.35; b.limb([X, D.high + 0.32, Z], [X, D.high + 3.6, Z], 0.018, 0.018, CRIMSON, 3, false); b.at(X, D.high + 0.16, Z, () => b.lathe([[0, 0], [0.07, 0.12], [0.03, 0.19], [0, 0.19]], 6, 0x6d6a68)); b.limb([X, D.high + 3.6, Z], [-4.5, D.high + 3.62, 6.85], 0.03, 0.03, WOOD, 4) }
}
// ------------------------------------------------------------------------------------------------------------ the room, seen from its door
function cella(b) {
  const x = R.x - 0.75, z0 = R.back + 0.75, z1 = R.front - R.thick, y = D.high, top = 8.2, d = R.door, DEEP = 0x2c5a80
  if (!b.level) { pane(b, faceTo(0, z1 - 0.6, 0, y), -d.half, d.half, 0, d.high, 0, 0x33404f); return }
  K.paving(b, { x0: -x, x1: x, z0, z1, y: y + 0.01, nx: b.level === 2 ? 6 : 4, nz: b.level === 2 ? 7 : 5, color: (i, j) => b.jit((i + j) % 2 ? S.giallo : S.pavonazzetto, 0.05), joint: near(b) ? 0.02 : 0 })
  for (const [m, l] of [[faceTo(0, z0, 0, y), x], [faceTo(-x, (z0 + z1) / 2, pi / 2, y), (z1 - z0) / 2], [faceTo(x, (z0 + z1) / 2, -pi / 2, y), (z1 - z0) / 2]]) { skin(b, m, -l, l, 0, 1.3, S.africano, { du: 4, vary: 0.03 }); skin(b, m, -l, l, 1.3, 6.4, DEEP, { du: 4, dv: 6, vary: 0.04 }); skin(b, m, -l, l, 6.4, top, IVORY, { du: 5, vary: 0.02 }); K.run(b, m, -l, l, [[0, 6.3], [0.14, 6.42], [0.14, 6.6], [0, 6.66]], [GILT, IVORY, IVORY], { step: 20 }) }
  skin(b, faceTo(0, z1, pi, y), -x, x, 0, top, DEEP, { holes: [[-d.half, d.half, 0, d.high]], du: 4, vary: 0.02 })
  K.joists(b, under(0, y + top, 0), -x, x, z0, z1, { n: 7, deep: 0.3, wide: 0.28 })
  for (const s of SIDES) { b.at(s * d.half, y, z1, () => T.leaf(b, d.half - 0.02, d.high, { rows: 2, studs: false, ring: false }), s > 0 ? pi / 2 + 0.05 : pi / 2 - 0.05, [1, 1, s]); for (let i = 0; i < (near(b) ? 3 : 0); i++) b.at(s * (x - 0.75), y, z1 - 2.4 - i * 2.5, () => T.rowColumn(b, 6.3, 0.3, S.giallo, IVORY)) }
  b.at(0, y, D.statue.z, () => { b.box(0, 0, 0, 5.2, 0.3, 2.6, GREY, 'flrt'); b.box(0, 0.3, 0, 4.7, 0.95, 2.1, IVORY, 'flr'); b.box(0, 1.25, 0, 4.95, 0.2, 2.35, MARBLE, 'fblrtd'); for (const s of SIDES) b.at(s * 1.05, 1.45, 0.15, () => mirror(b, s, () => twin(b, IVORY, { stone: [1.16, 1.06, 0.82], fine: near(b) ? 1 : 0.5 })), s * -0.12, 3.3) })
  for (const s of SIDES) { b.at(s * 2.3, y, -6.9, () => K.lampStand(b, 2.1)); lamp(b, s * 2.3, y + 2.6, -6.9, 7, near(b) ? 0.7 : 0.5) }
}
export default {
  id: 'castor', kind: 'grand', name: 'Temple of Castor and Pollux', sub: 'Roman Forum, as Tiberius rebuilt it in AD 6',
  notes: [
    { kind: 'known', text: 'Three of these columns still stand on the Forum. They belong to the marble temple Tiberius dedicated in AD 6. We show that one, whole.' },
    { kind: 'known', text: 'In 49 BC an older temple stood here, built by Lucius Metellus in 117 BC. It had a speakers’ platform too. The stories below happened there.' },
    { kind: 'known', text: 'The front was a second Rostra: a railed platform with a narrow stair at each end, where nobody could easily reach the speaker. In the older temple, politicians fought over it.' },
    { kind: 'known', text: 'In 62 BC gladiators guarded these steps for Metellus Nepos and Caesar. Cato walked up regardless and sat down between the two, so that they couldn’t whisper. Plutarch tells it.' },
    { kind: 'known', text: 'In 58 BC Clodius stored weapons in the temple and tore out its steps, says Cicero, his enemy. Without steps it made a fine fortress.' },
    { kind: 'known', text: 'Verres, looking for a repair to charge for, was told that hardly any column is perfectly plumb. So he had them checked. Cicero never let him forget it.' },
    { kind: 'known', text: 'Two brothers, one name: people just called it Castor’s temple. Bibulus, who shared the cost of Caesar’s games but not the thanks, said he felt like Pollux.' },
    { kind: 'known', text: 'After the battle at Lake Regillus, the story goes, two tall young men watered their horses at the spring next door, told Rome it had won, and vanished.' },
    { kind: 'known', text: 'Between the columns’ footings were small rooms with metal doors, used as strongrooms and shops. The official weights and measures were kept at the temple too.' },
    { kind: 'likely', text: 'In the drain of the first room on the west side lay 86 rotten teeth, from the first century AD. Somebody pulled teeth here. Ours, a century too early, is invented.' },
    { kind: 'known', text: 'Eight columns across the front and eleven down each side. The real ones were 12.5 metres high. Ours are smaller, like the whole temple.' },
    { kind: 'likely', text: 'Tiberius put his own name on the temple and that of his dead brother Drusus: two brothers for two brothers. The exact words are lost. Ours are made up.' },
    { kind: 'guessed', text: 'The twins with their white horses on the roof, the caps and stars, and all the colours. Nothing of the roof’s figures is known.' },
    { kind: 'guessed', text: 'Who rents which room, the man with the plumb line, and the bench with one empty place.' },
  ],
  pieces: {
    podium: { w: 22, d: 33.75, h: 5, versions: ['near', 'mid', 'far'], cell: 0.3, draw: podium },
    temple: { w: 20, d: 24, h: 16, versions: ['near', 'mid', 'far'], cell: 0.28, draw: temple },
    roof: { w: 21, d: 26, h: 21, versions: ['near', 'mid', 'far'], cell: 0.3, draw: roof },
    riders: { versions: ['near', 'mid', 'far'], cell: 0.14, reach: 6, draw: riders },
    vaults: { versions: ['near', 'mid', 'far'], cell: 0.2, reach: 6, draw: vaults },
    people: { versions: ['near', 'mid', 'far'], cell: 0.16, reach: 5, draw: people },
    cella: { versions: ['near', 'mid', 'far'], cell: 0.26, draw: cella },
  },
}
