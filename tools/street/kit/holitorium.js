// The three small temples at the vegetable market, from one set of parts: podium and steps, light Ionic and Doric columns, closed room, beams and roof, and the market stall.
// Runs in Node only. Every measure comes from gallery/plan/holitorium.js, every colour from the temple's own file.
import { C, dim } from './parts.js'
import * as K from './forum.js'
import * as T from './temple.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos } = Math, { STONE: S, faceTo, pane, under } = K
export const SIDES = [1, -1], near = (b) => b.level === 2
// An Ionic column in stucco: about 140 triangles in the front row, 44 behind (`light`), 6 to 12 from afar. Scrolls to the front and back.
export function ionic(b, h, r, { stone, white = stone, light = false } = {}) {
  const t = r * 0.85, cap = r * 1.05, H = h - cap
  if (!b.level) { b.lathe([[r * 1.15, 0], [t, h]], 3, stone); if (!light) b.box(0, H, 0, r * 2.9, cap, r * 2.2, white, 'f'); return }
  b.lathe(light ? [[r * 1.4, 0], [r * 1.05, r * 0.7, 0.8], [t, H]] : [[r * 1.42, 0, 0.8], [r * 1.42, r * 0.36], [r * 1.12, r * 0.5, 0.65], [r, r * 0.95, 0.8], [t, H]], light ? 6 : 9, light ? [white, stone] : [white, white, white, stone])
  b.box(0, h - cap * 0.3, 0, r * 2.7, cap * 0.3, r * 2.5, white, 'fblrd')
  if (light) return b.box(0, H, 0, r * 2.9, cap * 0.7, r * 2.1, white, 'fblrd')
  b.box(0, H + cap * 0.28, 0, r * 2.2, cap * 0.42, r * 2.1, white, 'fbd')
  for (const s of SIDES) b.at(s * r * 1.12, H + cap * 0.3, -r * 1.08, () => b.lathe([[0, 0], [r * 0.58, 0], [r * 0.58, r * 2.16], [0, r * 2.16]], 6, white), 0, 1, pi / 2)
  for (const s of SIDES) { const m = faceTo(s * r * 1.12, r * 1.1), y = H + cap * 0.3, q = r * 0.22; pane(b, m, -q, q, y - q, y + q, 0, S.gilt) }
}
// A Doric column: no base, a round cushion and a square slab. 46 triangles, 34 behind, 6 to 12 from afar.
export function doric(b, h, r, { stone, white = stone, light = false } = {}) {
  const t = r * 0.8, cap = r * 1.1, H = h - cap
  if (!b.level) { b.lathe([[r * 1.1, 0], [t, h]], 3, stone); if (!light) b.box(0, H, 0, r * 2.4, cap, r * 2.4, white, 'f'); return }
  b.lathe([[r * 1.04, 0], [t, H], [r * 1.3, H + cap * 0.55]], light ? 6 : 9, [stone, white]); b.box(0, H + cap * 0.55, 0, r * 2.8, cap * 0.45, r * 2.8, white, 'fblrd')
}
// podium, steps, columns, room and door. look: { stone, base, trim, wall, dado, door, frame, floor, row }  colours; row(b, q): what hangs at a column's place.
export function temple(b, D, look) {
  const P = D.podium, L = b.level, R = D.room, c = D.cols, W = D.stair, { stone, base = stone, trim, wall = stone, dado, door } = look, o = { h: D.high, stone: base, trim, course: 0.6, block: 1.9, base: { high: 0.4, out: 0.22 }, cap: { high: 0.3, out: 0.18 } }
  T.podium(b, { x0: -P.x, x1: P.x, z0: P.back, z1: P.front, ...o, sides: 'fblr', holes: { f: [[-W, W, 0, D.high]] }, top: look.floor || S.travertine })
  T.steps(b, { x0: -W, x1: W, z: P.front, n: D.steps, stone: trim, ends: 'lr', long: 9 })
  const far = !L // from afar only the columns you could count
  for (const q of D.stand) { if (far && q.kind === 'inner') continue; b.at(q.x, D.high, q.z, () => (c.style === 'doric' ? doric : ionic)(b, c.h, c.r, { stone, white: trim, light: q.kind !== 'front' })) }
  const box = { x0: -R.x, x1: R.x, z0: R.back, z1: R.front }, d = R.door
  for (const s of 'fblr') { const [m, l] = T.sideOf(box, s, D.high), holes = s === 'f' && L ? [[-d.half, d.half, 0, d.high]] : []; K.ashlar(b, m, -l, l, L ? 1.25 : 0, c.h, wall, { holes, course: 1.15, block: 2.6, vary: 0.035 }); if (L) K.ashlar(b, m, -l, l, 0, 1.25, dado, { holes, course: 1.3, block: 9, vary: 0 }); else pane(b, m, -l, l, 0, 1.25, 0.02, dado) }
  const f = faceTo(0, R.front, 0, D.high)
  if (!L) { pane(b, f, -d.half, d.half, 0, d.high, 0.04, door); return }
  K.doorway(b, f, d.half, d.high, 0.3, { stone: trim, trim: look.frame, faces: 'f', t: 0.3, lintel: 0.5 })
  for (const s of SIDES) b.at(s * d.half, D.high, R.front - 0.22, () => b.at(0, 0, 0, () => T.smallLeaf(b, d.half, d.high, { bronze: door, gold: S.gilt, ring: near(b) }), 0, [-s, 1, 1]))
  for (const s of SIDES) K.torch(b, s * (d.half + 0.62), D.high + 2.3, R.front, 0, { power: 4.5, halo: 0.7 })
}
// beams and roof. look: { stone, trim, frieze, field, line, tiles }, picture(b): in the front gable, y = 0 on its ledge.
export function roof(b, D, { stone, trim, frieze, field, line = S.gilt, tiles, leaves = line, picture, teeth = 0 }) {
  const B = D.beams, R = D.room, o = { X: B.x, z0: B.back, z1: B.front, y: D.eave, slope: D.slope, out: D.out }
  T.entablature(b, { x0: -B.x, x1: B.x, z0: B.back, z1: B.front, y: D.top, high: B.high, stone, pale: trim, trim: line, frieze, out: D.out / B.high, teeth: 0, plain: true })
  if (teeth && near(b)) { const [m, l] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, 'f'); K.teeth(b, m, -l, l, D.top, B.high, { teeth, out: D.out / B.high, pale: trim }) }
  if (!b.level && frieze !== trim) for (const s of 'flr') { const [m, l] = T.sideOf({ x0: -B.x, x1: B.x, z0: B.back, z1: B.front }, s); pane(b, m, -l, l, D.top + B.high * 0.36, D.top + B.high * 0.68, 0.03, frieze) }
  // one flat boarded ceiling over porch and walks: the closed room stands under it
  pane(b, under(0, D.top + 0.01, 0), -B.x, B.x, B.back, B.front, 0, dim(trim, 0.86))
  T.roof(b, { ...o, stone, trim, line, field, tiles, cols: 7, rows: 2, teeth: 0, eaves: false, picture: (f) => (f === 'f' ? picture(b) : null) })
  T.eaveLeaves(b, o, { color: leaves, gap: 1.5, w: 0.4, h: 0.46 })
}
// A round thing of the market (cabbage, turnip, onion) and the stall that sells them: table, crates in rows, a striped cloth on two poles. About 370 triangles, far 12. Its front looks to +z.
export function stall(b, goods, cloth) {
  const w = 1.5, d = 1.0, L = b.level
  if (!L) { b.box(0, 0, 0, w, 1, d, C.wood, 'fblr'); b.quad([-w / 2, 1, d / 2], [w / 2, 1, d / 2], [w / 2, 1.1, -d / 2], [-w / 2, 1.1, -d / 2], goods[0].color); b.both(() => b.quad([-0.8, 2.0, 0.6], [0.8, 2.0, 0.6], [0.8, 2.4, -0.5], [-0.8, 2.4, -0.5], cloth)); return }
  b.box(0, 0, 0, w, 0.82, d - 0.3, dim(C.wood, 0.85), 'fblr'); b.box(0, 0.82, 0, w, 0.08, d, C.wood, 'fblrtd')
  goods.forEach((g, i) => { const x = (i - (goods.length - 1) / 2) * (w / goods.length)
    b.at(x, 0.9, 0, () => { b.box(0, 0, 0, w / goods.length - 0.06, 0.12, d - 0.08, 0xc08a4e, 'fblr'); for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) b.at((k - 0.5) * 0.23, 0.14 + (2 - r) * 0.05, (r - 1) * 0.27, () => { b.lathe([[g.r * 0.9, -0.02], [g.r, 0.08], [0, 0.17]], 5, [g.color, g.top || dim(g.color, 1.2)], r + k) }) }) })
  const n = 5; for (const s of SIDES) { b.limb([s * 0.72, 0, 0.56], [s * 0.72, 1.98, 0.56], 0.035, 0.035, C.wood, 4, false); b.limb([s * 0.72, 0, -0.5], [s * 0.72, 2.38, -0.5], 0.035, 0.035, C.wood, 4, false) }
  for (let i = 0; i < n; i++) { const a = -0.8 + (1.6 * i) / n, e = a + 1.6 / n, q = i % 2 ? S.ivory : cloth; b.both(() => { b.quad([a, 2.0, 0.6], [e, 2.0, 0.6], [e, 2.4, -0.52], [a, 2.4, -0.52], q); b.quad([a, 1.8, 0.62], [e, 1.8, 0.62], [e, 2.0, 0.6], [a, 2.0, 0.6], dim(q, 0.92)) }) }
}
export const poly = (b, pts, z, color) => { for (let i = 1; i < pts.length - 1; i++) b.tri([...pts[0], z], [...pts[i], z], [...pts[i + 1], z], color) } // flat, counter-clockwise, looking +z
// An upright leaf on a block for the corners and the top of a gable, w wide, h high: 40 triangles, far 13.
export function leafOn(b, w, h, { stone = S.ivory, leafy = S.gilt } = {}) {
  b.box(0, -0.2, 0, w * 0.6, 0.5, 0.5, stone, 'fblrt'); if (!b.level) return b.both(() => poly(b, [[-w * 0.2, 0.3], [w * 0.2, 0.3], [w * 0.5, 0.3 + h * 0.5], [0, 0.3 + h], [-w * 0.5, 0.3 + h * 0.5]], 0, leafy))
  b.both(() => { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.52, l = h * (1 - 0.13 * Math.abs(i - 2)), W = w * 0.13, c = i % 2 ? dim(leafy, 0.78) : leafy, q = (u, v) => [u * cos(a) + v * sin(a), 0.3 + v * cos(a) - u * sin(a)]; poly(b, [q(0, 0), q(W, l * 0.65), q(0, l), q(-W, l * 0.65)], i % 2 ? -0.015 : 0.015, c) } })
}
