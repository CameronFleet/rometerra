// A small country house for a garden: one low range with a columned porch along its front and a square upper room at one end. Outside only. 22 x 12, its front to +z, y = 0 the ground. Sources: sources/westvilla.md (the house is guessed)
import { casement, hipped, pi, ridge, slope, lamp, door } from './parts.js'
import { faceTo, pane } from './forum.js'
import { V, blindDoor, column, outerWall, side } from './villa.js'
export const D = { X: 11, back: -6, wall: 2.4, porch: 5.6, high: 4.3, tower: [5.6, 11, -3, 2.4, 7.5], columns: [-10.4, -7.5, -4.5, -1.6, 1.6, 4.5, 7.5, 10.4] }
const CREAM = 0xf3dfb4, RED = 0x9f3a2a, FLAG = 0xe6d0a4, both = [1, -1]
export function house(b) {
  const L = b.level, { X, back, wall, porch, high, tower: [t0, t1, tz0, tz1, top] } = D, sides = L === 2 ? 9 : 6
  b.box(0, -0.6, 0, 22.8, 0.76, 12.6, FLAG, 'fblrt') // the step it stands on
  const win = (u, v = 1.55) => casement(u, v, 0.85, 1.15, 'open', 0x2f6a72)
  outerWall(b, [], 'f', wall, -X, X, 0, high, CREAM, [win(-8.9), win(-4.6), win(4.6), win(8.9)], { foot: RED })
  outerWall(b, [], 'b', back, -X, X, 0, high, CREAM, [-8, -3, 3, 8].map((x) => win(x, 2)), { foot: RED })
  for (const s of ['l', 'r']) outerWall(b, [], s, s === 'l' ? -X : X, back, wall, 0, high, CREAM, [win(-3.6, 2), win(0, 2)], { foot: RED })
  blindDoor(b, side('f', wall), 0, 0.16, 1.7, 2.75, { cloth: V.wine })
  if (L) for (const [a, c, e, g, y] of [[-X - 0.5, X + 0.5, back - 0.5, wall, 4.09], [t0 - 0.45, t1 + 0.45, tz0 - 0.45, tz1 + 0.45, top - 0.2]]) b.quad([a, y, e], [c, y, e], [c, y, g], [a, y, g], 0x7d4a2c) // boards under the eaves
  hipped(b, 0, (back + wall) / 2, 2 * X, wall - back, high, { rise: 0.4, out: 0.5, pitch: 1.1, row: 1.6 })
  // the upper room, its foot sunk in the roof
  const w = t1 - t0, d = tz1 - tz0, x = (t0 + t1) / 2, z = (tz0 + tz1) / 2
  for (const [m, len] of [[faceTo(x, tz1 + 0.02), w], [faceTo(x, tz0, pi), w], [faceTo(t1 + 0.02, z, pi / 2), d], [faceTo(t0, z, -pi / 2), d]]) {
    pane(b, m, -len / 2, len / 2, high - 0.4, top, 0, CREAM); pane(b, m, -len / 2, len / 2, top - 0.32, top - 0.14, 0.02, RED)
    b.lit(0.6, () => { for (const u of L ? [-1.35, 0, 1.35] : [0]) pane(b, m, u - (L ? 0.38 : 1.6), u + (L ? 0.38 : 1.6), 5.75, 6.85, 0.02, 0x5a3022) }); if (L) pane(b, m, -2, 2, 5.6, 5.72, 0.05, V.stone)
  }
  hipped(b, x, z, w, d, top, { rise: 0.42, out: 0.45, pitch: 1.1, row: 1.4 })
  // the porch: eight columns, a beam, a roof of tiles boarded below
  for (const [i, u] of D.columns.entries()) if (L || i % 7 === 0 || i === 3 || i === 4) b.at(u, 0.16, porch - 0.3, () => column(b, 2.75, 0.19, { sides }))
  b.box(0, 2.9, porch - 0.3, 2 * X, 0.34, 0.4, V.cream, 'fblrd'); if (L) pane(b, faceTo(0, porch - 0.1), -X, X, 3.0, 3.14, 0.02, RED)
  const lo = 3.2, hi = 4.15, z0 = wall, z1 = porch + 0.35
  slope(b, (u, s, h) => [-X - 0.35 + (2 * X + 0.7) * u, lo + (hi - lo) * s + h, z1 + (z0 - z1) * s], 2 * X + 0.7, 3.7, { pitch: 1.2, row: 1.4 })
  b.quad([-X - 0.35, lo, z1], [-X - 0.35, hi, z0], [X + 0.35, hi, z0], [X + 0.35, lo, z1], 0x8a5636)
  for (const s of both) { const q = [[s * X, 3.2, porch - 0.3], [s * X, 3.2, wall], [s * X, hi, wall]]; b.both(() => b.tri(...q, CREAM)) }
  if (L) { for (const s of both) lamp(b, s * 2.2, 2.4, wall + 0.4, 3.2, 1, 3); b.box(0, lo - 0.02, z1 - 0.05, 2 * X + 0.7, 0.1, 0.08, V.wood, 'fd') }
}
export const solid = [[0, (D.back + D.wall) / 2, 2 * D.X + 0.1, D.wall - D.back + 0.1, 0, 7], ...D.columns.map((x) => [x, D.porch - 0.3, 0.42, 0.42, 0, 3])]
export const size = [22.8, 12.6], roof = [11.35, 5.95, 2.9, 4.3], floor = (u, v) => (Math.abs(u) < 11.4 && Math.abs(v) < 6.3 ? 0.16 : 0)
