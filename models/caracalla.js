// The Baths of Caracalla as opened in AD 216, with the outer precinct of the next years. Eleven pieces and two of light:
//   block, range, garden, back   what shows from outside: the bath house; shops, gates and side halls; the garden; seats, cisterns and the libraries' shells
//   pool, cold, yards, hot, library   what only shows from within: pool, side halls and changing rooms; cold hall; the two exercise yards; warm room, sweating rooms and round hot room; the book room
//   shut, shutlib                the bath house closed, with plain floors in its open courts; the library closed;   sunlight, shafts: the sun in the hot room
// All measures come from D, ROOMS and DOORS in gallery/plan/caracalla.js. -z is the front (north-east), +x the south-east. Halves are built once, for +x, and mirrored with other stones, floors and statues. Sources and guesses: sources/caracalla.md
import { brazier } from '../kit/kit.js'
import { C, P, dim, mix, rgb } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as W from '../kit/baths.js'
import { D, ROOMS, DOORS, BAY, yardCols, hemiCols, screens, coldCols, inThings, HERC, coldPools, warmPools, planes, cypresses, beds, basins, BASIN, bases, benches, gardenLamps, fields, furnace, woodpile, lowDoor, bathers, hotBathers, sitters, watchers, players, hotPoint, hallCols, libThings, LF } from '../gallery/plan/caracalla.js'
const { STONE: S, faceTo, onto, under, pane, skin, slab, lamp, bar, range } = K
// Puts something on a wall map, `size` times as big.
const on = (b, map, u, v, h, fn, turn = 0, size = 1) => K.on(b, map, u, v, h, size === 1 ? fn : () => b.at(0, 0, 0, fn, 0, size), turn)
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round, floor, hypot, asin, atan2 } = Math
const SIDES = [1, -1], G = D.G, F = D.F, H = D.hot, Y = D.yard, near = (b) => b.level === 2
const fleck = W.fleck
// ---- colours. The two halves: 1 is the yellow side (south-east), -1 the red side (north-west).
const BRICK = 0xc9835c, BRICK2 = 0xb8704c, STUCCO = [1.08, 0.97, 0.72], MORTAR = 0xe6b897, WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GOLD = S.gilt, BRONZE = S.bronze, GLASS = 0x86bfc4, SKY = 0xe3f1ec, DARK = 0x3a241c, BLUE = 0x24587a, TEAL = 0x2b7f86, IVORY = [1.6, 1.34, 0.92], SAND = 0xe6c898, GRASS = 0x9bb268
const HALF = { 1: { shaft: 'giallo', wall: S.giallo, other: S.serpentine, soft: 0xf0d8a4, deep: S.serpentine, cloth: 0xe0a13a }, [-1]: { shaft: 'pavonazzetto', wall: S.pavonazzetto, other: S.porphyry, soft: 0xe8cfc4, deep: S.porphyry, cloth: 0xb0301f } }
const half = (b, fn) => { for (const e of SIDES) b.at(0, 0, 0, () => fn(e, HALF[e]), 0, [e, 1, 1]) }
const box5 = 'fblrt'
// ---------------------------------------------------------------- rooms: walls with their openings, vaults, floors
// The four walls of a room, looking inward, [map, half length, its line, which way it runs].
function facesOf([x0, x1, z0, z1], y = F) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; return { n: [faceTo(cx, z0, 0, y), (x1 - x0) / 2, z0, 'z', (x) => x - cx], s: [faceTo(cx, z1, pi, y), (x1 - x0) / 2, z1, 'z', (x) => cx - x], w: [faceTo(x0, cz, pi / 2, y), (z1 - z0) / 2, x0, 'x', (z) => cz - z], e: [faceTo(x1, cz, -pi / 2, y), (z1 - z0) / 2, x1, 'x', (z) => z - cz] } }
function holesIn([, len, line, way, to]) { return DOORS.filter((d) => d[4] === way && d[5] && line >= (way === 'z' ? d[2] : d[0]) - 0.05 && line <= (way === 'z' ? d[3] : d[1]) + 0.05).map((d) => { const a = to(way === 'z' ? d[0] : d[2]), c = to(way === 'z' ? d[1] : d[3]); return [min(a, c), max(a, c), 0, d[5]] }).filter((q) => q[1] > -len && q[0] < len) }
// bands: [[from, to, stone, stands out], ...]; more: extra holes for one wall, { n: [...] }.
function walls(b, room, bands, { sides = 'nswe', more = {}, du = 8, much = 0.3 } = {}) {
  const f = facesOf(room)
  for (const k of sides) { const holes = [...holesIn(f[k]), ...(more[k] || [])]; K.veneer(b, f[k][0], -f[k][1], f[k][1], bands, { holes, du, much }) }
  return f
}
// A round (or flattened) vault over a room, running along z or x, with its two end walls closed up to it.
function barrel(b, [x0, x1, z0, z1], along, spring, rise, { n = 10, m = 6, field = PALE, panel = null, ends = PALE, gem = null, holes = '' } = {}) {
  const R = along === 'z' ? (x1 - x0) / 2 : (z1 - z0) / 2, c = along === 'z' ? (x0 + x1) / 2 : (z0 + z1) / 2, a0 = along === 'z' ? z0 : x0, a1 = along === 'z' ? z1 : x1
  if (!near(b)) { n = 4; m = 1 }
  const P = (t, s, o = 0) => { const a = (t - 0.5) * pi, q = c + (R - o) * sin(a), y = F + spring + (rise - o) * cos(a), l = a0 + (a1 - a0) * s; return along === 'z' ? [q, y, l] : [l, y, 2 * c - q] }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const k = 0.66 + 0.34 * abs(sin(((i + 0.5) / n - 0.5) * pi)), q = (g, o) => [P((i + g) / n, (j + g) / m, o), P((i + 1 - g) / n, (j + g) / m, o), P((i + 1 - g) / n, (j + 1 - g) / m, o), P((i + g) / n, (j + 1 - g) / m, o)]
    b.quad(...q(0, 0), b.jit(field, 0.02), k, k, k, k); const col = near(b) && panel && panel(i, j); if (col) { b.quad(...q(0.13, 0.04), col, k + 0.1, k + 0.1, k + 0.1, k + 0.1); if (gem) b.quad(...q(0.4, 0.08), gem) }
  }
  if (ends) for (const s of [0, 1]) for (let i = 0; i < n; i++) { const p = P(0, s), q = P(1, s), mid = [(p[0] + q[0]) / 2, p[1], (p[2] + q[2]) / 2]; b.tri(mid, P(i / n, s), P((i + 1) / n, s), ends, 0.9, 0.9, 0.9) }
  return P
}
const cornice = (b, f, v, high = 0.5, { out = 0.34, colors = [PALE, WHITE, SHADE, WHITE], sides = 'nswe' } = {}) => { for (const k of sides) K.run(b, f[k][0], -f[k][1], f[k][1], [[0, v, 0.7], [out * 0.35, v + high * 0.3], [out * 0.4, v + high * 0.5, 0.7], [out, v + high * 0.62, 0.8], [out, v + high], [0, v + high + 0.03]], colors, { step: 24 }) }
const floorOf = (b, [x0, x1, z0, z1], color, y = F) => slab(b, x0, x1, z0, z1, y, color)
// Big marble slabs with a stone of another colour let into every one.
function slabs(b, [x0, x1, z0, z1], s, colors, { inset = null, y = F, bed = 0xb89a7a, keep } = {}) {
  slab(b, x0, x1, z0, z1, y, bed); if (!near(b)) return
  const nx = max(1, round((x1 - x0) / s)), nz = max(1, round((z1 - z0) / s)), w = (x1 - x0) / nx, d = (z1 - z0) / nz
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + 0.5) * w, z = z0 + (j + 0.5) * d; if (keep && !keep(x, z)) continue; slab(b, x - w / 2 + 0.03, x + w / 2 - 0.03, z - d / 2 + 0.03, z + d / 2 - 0.03, y + 0.014, b.jit(colors[(i + j) % colors.length], 0.04)); if (inset) { const c = inset(i, j); if (c) { const q = min(w, d) * 0.3; b.quad([x, y + 0.03, z + q], [x + q, y + 0.03, z], [x, y + 0.03, z - q], [x - q, y + 0.03, z], b.jit(c, 0.04)) } } }
}
function doorTrim(b, d, stone = WHITE, sill = S.bardiglio) { const [x0, x1, z0, z1, way, high] = d; if (way === 'z') K.doorway(b, faceTo((x0 + x1) / 2, z1, 0, F), (x1 - x0) / 2, high, z1 - z0, { stone, sill, t: 0.34, lintel: 0.5 }); else K.doorway(b, faceTo(x1, (z0 + z1) / 2, pi / 2, F), (z1 - z0) / 2, high, x1 - x0, { stone, sill, t: 0.34, lintel: 0.5 }) }
const doorNamed = (n) => DOORS.find((d) => d[6] === n)
const lampOn = (b, x, z, y = F, h = 2.4, power = 6.5, halo = 0.8) => { b.at(x, y, z, () => { if (!near(b)) return; for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.36, 0], [sin(a) * 0.34, 0, cos(a) * 0.34], 0.05, 0.05, BRONZE, 3, false) } b.limb([0, 0.3, 0], [0, h, 0], 0.05, 0.045, BRONZE, 4, false); b.lathe([[0.06, h - 0.08, 0.8], [0.27, h + 0.08], [0, h + 0.1]], 6, BRONZE); b.lit(1.6, () => b.lathe([[0.12, h + 0.1], [0.14, h + 0.24], [0, h + 0.55]], 4, [C.ember, C.flame])) }); return [x, y + h + 0.35, z, power, halo] }
// A beam across a wide opening, on its columns: both faces and the underside.
function lintel(b, [x0, x1, z0, z1, way], y, high, stone = WHITE, frieze = PALE) { const w = x1 - x0, d = z1 - z0; b.box((x0 + x1) / 2, y, (z0 + z1) / 2, w, high * 0.36, d, stone, 'fblrd'); b.box((x0 + x1) / 2, y + high * 0.36, (z0 + z1) / 2, w, high * 0.64, d, frieze, way === 'x' ? 'lr' : 'fb') }
// ---------------------------------------------------------------- statues, 1 tall unless they say otherwise
const flesh = dim(WHITE, 0.98)
// The tired Hercules: weight on one leg, club under the left arm with the lion skin over it, the right hand behind his back with three apples. Our skin of the lion hangs round his hips as well.
function hercules(b, { stone = flesh, skinC = 0xd9a25a, twin = false, gild = false } = {}) {
  const wood = gild ? skinC : 0x8a5230, knob = gild ? dim(skinC, 0.85) : 0x74421f, rock = gild ? skinC : 0x9c8a72, mane = gild ? dim(skinC, 0.9) : 0xb9793a, hair = gild ? dim(GOLD, 0.8) : 0xcdb592
  const n = 6, L = (p, q, r, R, c = stone, k = n) => b.limb(p, q, r, R, c, k, false)
  b.box(0, 0, 0, 0.62, 0.05, 0.42, SHADE, box5)
  L([-0.07, 0.5, 0], [-0.1, 0.27, 0.04], 0.082, 0.06); L([-0.1, 0.27, 0.04], [-0.1, 0.08, 0], 0.064, 0.04); b.box(-0.105, 0.05, 0.035, 0.09, 0.05, 0.19, stone, 'flrt') // the leg that bears him
  L([0.07, 0.5, 0], [0.12, 0.28, 0.09], 0.08, 0.06); L([0.12, 0.28, 0.09], [0.13, 0.08, 0.1], 0.062, 0.038); b.box(0.135, 0.05, 0.145, 0.085, 0.05, 0.19, stone, 'flrt')
  b.at(0, 0, 0, () => { b.lathe([[0.13, 0.42, 0.7], [0.135, 0.52], [0.115, 0.58]], 8, skinC); b.lathe([[0.112, 0.57, 0.85], [0.13, 0.66], [0.175, 0.75], [0.165, 0.81], [0.06, 0.865]], 8, stone) }, 0, [1, 1, 0.72])
  for (const s of SIDES) { b.at(s * 0.068, 0.745, 0.09, () => b.lathe([[0.068, 0], [0.045, 0.03], [0, 0.04]], 6, dim(stone, 1.06)), 0, [1, 1, 1], pi / 2); for (let i = 0; i < 2; i++) b.box(s * 0.032, 0.6 + i * 0.048, 0.078, 0.052, 0.036, 0.03, stone, 'flrtd') } // broad chest, hard belly
  const tail = [[-0.1, 0.55, 0.1], [0.02, 0.5, 0.125], [-0.02, 0.3, 0.11], [-0.09, 0.36, 0.11]]; b.both(() => b.quad(tail[0], tail[3], tail[2], tail[1], dim(skinC, 0.86), 1, 0.8, 0.8, 1)) // the end of the skin over his thigh
  // the club: head down on a rock, under his left armpit, the skin over the top
  const x = twin ? 0.3 : 0.27; b.blob(x + 0.04, 0.1, 0.03, 0.12, 0.09, 0.12, rock, 6); L([x + 0.03, 0.14, 0.03], [x - 0.045, 0.76, -0.01], 0.075, 0.034, wood, 6); for (let i = 0; i < 4; i++) b.blob(x + 0.055 - i * 0.017, 0.24 + i * 0.11, 0.06, 0.028, 0.026, 0.028, knob, 4)
  b.limb([x - 0.03, 0.72, 0.0], [x + 0.06, 0.3, 0.075], 0.075, 0.05, skinC, 5, false); b.blob(x + 0.075, 0.3, 0.09, 0.065, 0.07, 0.06, mane, 6); for (const s of SIDES) b.blob(x + 0.075 + s * 0.05, 0.36, 0.075, 0.022, 0.026, 0.02, mane, 4) // the lion's head hangs down
  L([0.165, 0.775, 0], [0.26, 0.665, 0.03], 0.066, 0.05); L([0.26, 0.665, 0.03], [0.285, 0.47, 0.1], 0.05, 0.032); b.blob(0.288, 0.445, 0.105, 0.032, 0.04, 0.03, stone, 5)
  L([-0.165, 0.775, 0], [-0.25, 0.62, -0.05], 0.066, 0.05); L([-0.25, 0.62, -0.05], [-0.09, 0.52, -0.15], 0.05, 0.034); b.blob(-0.06, 0.515, -0.16, 0.036, 0.034, 0.03, stone, 5); for (const [u, v] of [[0, 0], [0.036, 0.004], [0.018, 0.034]]) b.blob(-0.07 + u, 0.525 + v, -0.196, 0.021, 0.021, 0.021, GOLD, 5) // the apples
  L([0.005, 0.84, 0.01], [0.018, 0.9, 0.04], 0.052, 0.046); b.at(0.024, 0.945, 0.05, () => { b.blob(0, 0, 0, 0.05, 0.062, 0.056, stone, 8); b.box(0, -0.008, 0.055, 0.016, 0.028, 0.02, stone, 'flrd'); for (const s of SIDES) b.box(s * 0.02, 0.012, 0.047, 0.018, 0.009, 0.014, DARK, 'f'); b.blob(0, -0.045, 0.026, 0.038, 0.034, 0.034, hair, 6); b.at(0, 0.02, -0.01, () => b.lathe([[0.058, -0.035, 0.8], [0.06, 0.01], [0.036, 0.042], [0, 0.05]], 7, hair)) }, 0.28, 1, 0.34) // head bowed
}
// The punishment of Dirce: two brothers hold a rearing bull over her, on a rocky hill with a dog. 1 = its height; about 1 deep and wide.
function bullGroup(b) {
  const M = WHITE, R = 0xb7a386, hill = [[0.52, 0], [0.47, 0.13], [0.35, 0.2], [0.2, 0.27], [0, 0.29]]
  b.at(0, 0, 0, () => b.lathe(hill, 9, [R, dim(R, 1.1), R, dim(R, 1.08)], 0, tau, 0.3), 0, [1.05, 1, 0.95])
  b.at(0.02, 0.26, -0.02, () => { // the bull rears to -x
    const c = [1.06, 0.98, 0.76]
    b.at(0, 0, 0, () => { b.lathe([[0, -0.29], [0.105, -0.25], [0.13, -0.1], [0.125, 0.06], [0.155, 0.18], [0.12, 0.29], [0.075, 0.36], [0, 0.38]], 7, c) }, 0, [0.86, 1, 0.95], 0, 0) // body, turned below
  }, 0, 1, 0, 0.62)
  const B = [1.06, 0.98, 0.76], L = (p, q, r, s, col = B) => b.limb(p, q, r, s, col, 5, false)
  L([-0.19, 0.55, 0.0], [-0.27, 0.68, 0.02], 0.1, 0.075); L([-0.25, 0.68, 0.02], [-0.39, 0.62, 0.07], 0.072, 0.045); b.blob(-0.4, 0.615, 0.075, 0.038, 0.036, 0.04, dim(B, 0.8), 5); for (const s of SIDES) { L([-0.27, 0.72, 0.02 + s * 0.05], [-0.31, 0.79, 0.02 + s * 0.115], 0.018, 0.013, GOLD); L([-0.31, 0.79, 0.02 + s * 0.115], [-0.36, 0.855, 0.02 + s * 0.09], 0.013, 0.004, GOLD) }
  for (const s of SIDES) { L([-0.13, 0.52, s * 0.07], [-0.32, 0.47, s * 0.1], 0.046, 0.034); L([-0.32, 0.47, s * 0.1], [-0.31, 0.35, s * 0.1], 0.032, 0.026); L([0.17, 0.4, s * 0.075], [0.26, 0.3, s * 0.09], 0.07, 0.04); L([0.26, 0.3, s * 0.09], [0.2, 0.19, s * 0.1], 0.04, 0.03) }
  L([0.2, 0.42, 0], [0.33, 0.36, 0.03], 0.02, 0.014); L([0.33, 0.36, 0.03], [0.34, 0.24, 0.05], 0.014, 0.024)
  const man = (x, y, z, turn, cloak, up) => b.at(x, y, z, () => { const q = 0.56, l = (p, r, a, c, col = M) => b.limb(p.map((v) => v * q), r.map((v) => v * q), a * q, c * q, col, 5, false)
    l([-0.07, 0.5, 0], [-0.13, 0.03, -0.06], 0.075, 0.045); l([0.07, 0.5, 0], [0.12, 0.28, 0.12], 0.075, 0.055); l([0.12, 0.28, 0.12], [0.12, 0.03, 0.05], 0.055, 0.04); b.at(0, 0, 0, () => { b.lathe([[0.15 * q, 0.38 * q, 0.7], [0.115 * q, 0.55 * q]], 7, cloak); b.lathe([[0.112 * q, 0.54 * q], [0.16 * q, 0.75 * q], [0.05 * q, 0.86 * q]], 7, M) }, 0, [1, 1, 0.74])
    l([-0.14, 0.78, 0], [-0.27, 0.84, 0.14], 0.055, 0.045); l([-0.27, 0.84, 0.14], [-0.2, 0.98 + up, 0.3], 0.045, 0.032); l([0.14, 0.78, 0], [0.28, 0.72, 0.14], 0.055, 0.045); l([0.28, 0.72, 0.14], [0.18, 0.8 + up * 0.5, 0.32], 0.045, 0.032); l([0, 0.84, 0], [0, 0.9, 0.01], 0.045, 0.04); b.blob(0, 0.95 * q, 0.015 * q, 0.056 * q, 0.07 * q, 0.062 * q, M, 7); b.at(0, 0.975 * q, 0, () => b.lathe([[0.066 * q, -0.05 * q, 0.8], [0.064 * q, 0.01 * q], [0, 0.055 * q]], 6, 0xb98f5c))
    b.both(() => b.quad([-0.12 * q, 0.8 * q, -0.08 * q], [0.12 * q, 0.8 * q, -0.08 * q], [0.24 * q, 0.2 * q, -0.24 * q], [-0.06 * q, 0.16 * q, -0.2 * q], cloak, 1, 1, 0.75, 0.75)) }, turn)
  man(-0.3, 0.17, -0.22, 0.35, S.porphyry, 0.06); man(-0.02, 0.24, 0.3, pi + 0.5, S.serpentine, 0.0)
  // Dirce, half fallen, one arm up; her dog; Antiope looks on from behind
  b.at(-0.36, 0.13, 0.24, () => { b.at(0, 0, 0, () => b.lathe([[0.15, 0, 0.6], [0.1, 0.15], [0.085, 0.2]], 7, 0xd9a24a), 0, [1.25, 1, 1]); b.at(0, 0.17, 0, () => { b.at(0, 0, 0, () => b.lathe([[0.07, 0, 0.8], [0.08, 0.1], [0.03, 0.16]], 7, 0xe6b45c), 0, [1, 1, 0.75]); b.blob(0, 0.2, 0.01, 0.034, 0.042, 0.038, M, 7); b.blob(0, 0.215, -0.012, 0.04, 0.04, 0.036, 0xb98f5c, 6); b.limb([-0.07, 0.13, 0], [-0.13, 0.22, 0.05], 0.025, 0.02, M, 4, false); b.limb([-0.13, 0.22, 0.05], [-0.09, 0.31, 0.06], 0.02, 0.014, M, 4); b.limb([0.07, 0.13, 0], [0.15, 0.05, 0.04], 0.025, 0.018, M, 4) }, 0, 1, 0, 0.3) }, 0.4)
  b.at(0.28, 0.17, 0.33, () => { b.at(0, 0.09, 0, () => b.lathe([[0, -0.1], [0.04, -0.06], [0.045, 0.05], [0, 0.09]], 5, 0xcdb592), 0.5, 1, 0.9); b.blob(0.03, 0.18, 0.06, 0.03, 0.028, 0.045, 0xcdb592, 5); for (const s of SIDES) b.limb([s * 0.02, 0.1, 0.05], [s * 0.025, 0, 0.07], 0.014, 0.011, 0xcdb592, 3) }, 0.8)
  b.at(0.33, 0.18, -0.2, () => K.figure(b, 'lady', { stone: M, robe: PALE, cloak: BLUE, spear: false }), 0.2, 0.5)
}
function troilus(b) { // a hero in armour carries off a boy over his shoulder
  K.figure(b, 'general', { stone: WHITE, robe: PALE, cloak: S.porphyry, metal: GOLD, spear: false }); b.at(0.03, 0.8, -0.07, () => { b.limb([0.02, 0.02, 0.1], [0.02, -0.02, -0.12], 0.06, 0.07, 0xe8d3a0, 6, false); for (const s of SIDES) b.limb([0.02 + s * 0.04, 0, -0.12], [0.05 + s * 0.05, -0.28, -0.14], 0.036, 0.02, WHITE, 4); b.limb([0.02, 0.03, 0.1], [0.04, -0.14, 0.17], 0.05, 0.03, WHITE, 5); b.blob(0.05, -0.18, 0.19, 0.042, 0.05, 0.045, 0xcdb592, 6) })
}
function pedestal(b, w, h, stone = S.porphyry, trim = WHITE, d = w) { b.box(0, 0, 0, w * 1.16, h * 0.16, d * 1.16, trim, box5); b.box(0, h * 0.16, 0, w, h * 0.68, d, stone, 'fblr'); b.box(0, h * 0.84, 0, w * 1.14, h * 0.16, d * 1.14, trim, 'fblrtd') }
const NICHE = ['hero', 'lady', 'king', 'lady', 'toga', 'hero', 'lady', 'king', 'lady'], ROBES = [0x2f7f82, 0xe9c078, 0x9c3a2a, 0xf0dcb0, 0x5f8a5a, 0xc06a3c, 0x7a4a6a]
// A plain column for long rows: 45 triangles near, 8 far.
function post(b, h, r, shaft, white = WHITE) { const n = near(b) ? 5 : 3; if (near(b)) { b.lathe([[r * 1.35, 0, 0.8], [r, r * 0.95], [r * 0.87, h - r * 2], [r * 1.35, h - r * 0.55]], n, [white, shaft, white]); b.box(0, h - r * 0.55, 0, r * 2.9, r * 0.55, r * 2.9, white, 'fblrd') } else b.lathe([[r * 1.1, 0], [r, h]], n, shaft) }
// ---------------------------------------------------------------- light parts, for what is high up, far off or stands in long rows
const win = (b, m, u, w, v0, v1, o = {}) => W.archWindow(b, m, u, w, v0, v1, { ...o, light: true })
function stones(b, m, r, thick, spring, color, { n = 11, h = 0.08, other = color } = {}) { if (!near(b)) return; const Q = (a, q, o) => m(-cos(a) * q, spring + sin(a) * q, o); for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, p = [Q(a, r, h), Q(c, r, h), Q(c, r + thick, h), Q(a, r + thick, h)]; b.quad(...p, i % 2 ? other : color) } }
// A column of 60 triangles: square foot, round base, smooth shaft, a flared capital with four leaves, slab.
function slimCol(b, { h, r, shaft = WHITE, white = WHITE, half = false }) {
  const n = half ? 3 : 5, a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, c = h - r * 2.2; if (!near(b)) return b.lathe([[r * 1.12, 0], [r, h - r], [r * 1.5, h]], half ? 2 : 4, [shaft, white], a0, a1)
  b.box(0, 0, half ? r * 0.68 : 0, r * 2.6, r * 0.4, half ? r * 1.3 : r * 2.6, white, half ? 'flrt' : 'fblrt'); b.lathe([[r * 1.28, r * 0.4, 0.85], [r, r * 1.05, 0.8], [r * 0.87, c]], n, [white, shaft], a0, a1); b.lathe([[r * 0.9, c, 0.6], [r * 1.42, h - r * 0.3]], half ? 3 : 5, white, a0, a1)
  for (let i = 0; i < 4; i++) { const a = pi / 4 + (i * pi) / 2; if (half && i % 3) continue; b.at(0, 0, 0, () => b.quad([-r * 0.3, c + r * 0.2, r * 1.08], [r * 0.3, c + r * 0.2, r * 1.08], [r * 0.22, h - r * 0.4, r * 1.75], [-r * 0.22, h - r * 0.4, r * 1.75], white, 0.75, 0.75, 1.05, 1.05), a) }
  b.box(0, h - r * 0.3, half ? r * 0.7 : 0, r * 2.9, r * 0.3, half ? r * 1.5 : r * 2.9, white, half ? 'flrd' : 'fblrd')
}
// A shallow recess, painted dark towards its back, with a flat marble frame. 18 triangles, or 25 with a gable.
function nook(b, m, u, v, w, h, deep, { back = S.porphyry, side = PALE, t = 0.16, gable = false } = {}) {
  const l = u - w / 2, r = u + w / 2; pane(b, m, l, r, v, v + h, -deep, back, 0.95, 0.95, 0.7, 0.7); if (!near(b)) return
  b.quad(m(l, v, 0), m(l, v, -deep), m(l, v + h, -deep), m(l, v + h, 0), side, 0.95, 0.7, 0.7, 0.95); b.quad(m(r, v, -deep), m(r, v, 0), m(r, v + h, 0), m(r, v + h, -deep), side, 0.7, 0.95, 0.95, 0.7); b.quad(m(l, v, 0), m(r, v, 0), m(r, v, -deep), m(l, v, -deep), side); b.quad(m(l, v + h, -deep), m(r, v + h, -deep), m(r, v + h, 0), m(l, v + h, 0), side, 0.6, 0.6, 0.6, 0.6)
  pane(b, m, l - t, l, v, v + h, 0.05, WHITE); pane(b, m, r, r + t, v, v + h, 0.05, WHITE); pane(b, m, l - t * 1.5, r + t * 1.5, v + h, v + h + t * 1.3, 0.1, WHITE); pane(b, m, l - t * 1.4, r + t * 1.4, v - t * 1.2, v, 0.1, WHITE)
  if (gable) { const y = v + h + t * 1.3, e = w / 2 + t * 1.9; b.tri(m(u - e, y, 0.09), m(u + e, y, 0.09), m(u, y + w * 0.34, 0.09), WHITE); b.tri(m(u - e * 0.66, y + 0.06, 0.12), m(u + e * 0.66, y + 0.06, 0.12), m(u, y + w * 0.25, 0.12), back) }
}
// A bronze lamp on a chain, its foot `drop` below, three flames. 46 triangles.
function hangLamp(b, drop, s = 1.6) { b.box(0, -drop + 0.3 * s, 0, 0.05, drop - 0.3 * s, 0.05, BRONZE, 'fblr'); b.at(0, -drop, 0, () => { b.lathe([[0, 0], [0.3 * s, 0.12 * s], [0.36 * s, 0.24 * s], [0, 0.3 * s]], 6, [BRONZE, GOLD, BRONZE]); b.lit(1.7, () => { for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.at(sin(a) * 0.3 * s, 0.26 * s, cos(a) * 0.3 * s, () => b.lathe([[0.06 * s, 0], [0, 0.26 * s]], 3, C.flame)) } }) }) }
// A statue for a niche or a roof, 1 tall, about 60 triangles: feet, long dress or cloak, both arms, a head with hair.
function doll(b, what, { stone = WHITE, robe = PALE, cloak = robe } = {}) {
  const long = what !== 'hero' && what !== 'general'; if (!near(b)) return b.lathe([[0.17, 0], [0.18, 0.7], [0, 1]], 3, robe)
  if (!long) for (const s of SIDES) b.limb([s * 0.06, 0.5, 0], [s * 0.09, 0, s * 0.05], 0.07, 0.045, stone, 4, false)
  b.at(0, 0, 0, () => b.lathe(long ? [[0.17, 0, 0.75], [0.125, 0.52], [0.165, 0.74], [0.05, 0.86]] : [[0.17, 0.36, 0.7], [0.125, 0.54], [0.165, 0.74], [0.05, 0.86]], 5, [robe, long ? robe : stone, long ? robe : stone]), 0, [1, 1, 0.72])
  b.quad([-0.03, 0.2, 0.15], [0.16, 0.3, 0.14], [0.02, 0.84, 0.115], [-0.17, 0.8, 0.07], cloak, 0.8, 0.8, 1.05, 1.05)
  b.limb([-0.16, 0.77, 0], [-0.24, 0.52, 0.1], 0.045, 0.032, stone, 3, false); b.limb([0.16, 0.77, 0], [0.26, 0.66, 0.16], 0.045, 0.032, stone, 3, false); b.lathe([[0.04, 0.84, 0.75], [0.062, 0.92], [0.055, 0.96]], 5, stone); b.lathe([[0.066, 0.94, 0.85], [0.06, 0.99], [0, 1.02]], 5, dim(stone, 0.72))
}
// ---------------------------------------------------------------- COLD: the pool and its stage wall, side halls, changing rooms, cold hall
function poolCourt(b) {
  const Q = D.pool, top = Q.wall, m = faceTo(0, -63.6, 0, F), W0 = 19.3
  // the wall like a stage: four grey giants, between them two storeys of three niches each
  const bays = [-12.15, 0, 12.15], hs = [], NX = [-3.55, 0, 3.55], lo = [0.75, 4.25], hi = [6.75, 9.85], w = [1.7, 2.1]
  for (const c of bays) NX.forEach((u, i) => { const h = w[i % 2] / 2; hs.push([c + u - h, c + u + h, ...lo], [c + u - h, c + u + h, ...hi]) })
  K.veneer(b, m, -W0, W0, [[-0.7, 0.45, S.cipollino], [0.45, 5.0, 'pavonazzetto'], [5.0, 5.35, S.porphyry], [5.35, 6.4, WHITE], [6.4, 10.6, 'giallo'], [10.6, 11.5, WHITE], [11.5, 13.3, PALE], [13.3, top, 0xf0dcb4]], { holes: hs, du: 3 })
  let k = 0
  for (const c of bays) {
    NX.forEach((u, i) => { for (const [f, [v0, v1]] of [lo, hi].entries()) {
      const W1 = w[i % 2], x = c + u, back = f ? [S.serpentine, S.porphyry][(k + i) % 2] : [BLUE, 0x8c3038][(k + i) % 2]
      nook(b, m, x, v0, W1, v1 - v0, 0.8, { back, side: PALE, t: 0.1 }); const id = k++
      on(b, m, x, v0, -0.36, () => { b.box(0, 0, 0, 1.0, 0.18, 0.7, WHITE, 'flrt'); b.at(0, 0.18, 0, () => doll(b, NICHE[(id * 5) % 9], { stone: WHITE, robe: mix(ROBES[id % 7], PALE, 0.35), cloak: ROBES[(id + 3) % 7], fine: 0 }), 0, 2.55) })
      for (const s of SIDES) { const X = x + s * (W1 / 2 + 0.26); on(b, m, X, v0 - 0.1, 0.24, () => b.lathe([[0.17, 0, 0.8], [0.12, 0.12], [0.105, v1 - v0 - 0.05], [0.19, v1 - v0 + 0.2]], 4, f ? S.serpentine : S.giallo)) }
      const e = W1 / 2 + 0.52, y = v1 + 0.16; bar(b, m, x - e, y + 0.09, x + e, y + 0.09, 0.2, 0.5, WHITE)
      if ((i + f) % 2) { b.tri(m(x - e, y + 0.19, 0.4), m(x + e, y + 0.19, 0.4), m(x, y + 0.8, 0.4), PALE); for (const s of SIDES) bar(b, m, x + s * e, y + 0.24, x, y + 0.82, 0.15, 0.52, WHITE) }
      else for (let q = 0; q < 6; q++) { const A = (t) => { const a = (pi * t) / 6; return [x - cos(a) * e, y + 0.19 + sin(a) * 0.62] }, p = A(q), r = A(q + 1); b.tri(m(x, y + 0.19, 0.4), m(...r, 0.4), m(...p, 0.4), PALE); bar(b, m, ...p, ...r, 0.14, 0.52, WHITE) }
      bar(b, m, x - e, v0 - 0.16, x + e, v0 - 0.16, 0.2, 0.46, WHITE)
    } })
  }
  for (const x of Q.cols) b.at(x, F - 0.7, -62.55, () => { b.box(0, 0, 0, 1.9, 1.75, 1.9, WHITE, 'flr'); b.box(0, 1.75, 0, 2.1, 0.25, 2.05, PALE, 'flrtd'); b.at(0, 2, 0, () => K.column(b, { ...K.orderOf(10.2, 0.62), shaft: S.greyGranite, fluted: false, sides: 10, white: WHITE })) })
  // beam, broken forward over the giants, and gilt sea gods on top
  K.beam(b, m, -W0, W0, 11.5, 1.5, { frieze: 0x2b6f86, out: 0.3 }); for (let i = 0; i < 24; i++) { const u = -W0 + ((i + 0.5) * 2 * W0) / 24; if (near(b)) b.quad(m(u, 12.1, 0.36), m(u + 0.3, 12.32, 0.36), m(u, 12.54, 0.36), m(u - 0.3, 12.32, 0.36), GOLD) }
  for (const [i, x] of Q.cols.entries()) { b.at(x, F + 11.5, -62.7, () => { b.box(0, 0, 0, 1.5, 0.55, 1.7, WHITE, 'flrd'); b.box(0, 0.55, 0, 1.44, 0.55, 1.6, S.porphyry, 'flr'); b.box(0, 1.1, 0, 1.95, 0.42, 2.15, WHITE, 'flrtd'); b.at(0, 1.52, 0, () => doll(b, i % 3 ? 'lady' : 'king', { stone: GOLD, robe: GOLD, cloak: dim(GOLD, 0.7), metal: GOLD }), 0, 2.5) }) }
  for (const c of bays) { const g = m; K.framed(b, g, c - 4.9, c + 4.9, 13.55, 14.75, BLUE, mix(BLUE, TEAL, 0.5), { t: 0.12 }); if (near(b)) for (const s of SIDES) W.seaBeast(b, g, c + s * 2.4, 14.1, 2.6, { what: s > 0 ? 'horse' : 'dolphin', ink: GOLD, eye: DARK, flip: -s, h: 0.09 }) }
  // the other three walls
  const s = faceTo(0, -47.2, pi, F), gap = [[-4.6, 4.6, 0, 9.4]]
  K.veneer(b, s, -W0, W0, [[0, 0.8, S.cipollino, 0.05], [0.8, 5.2, 'pavonazzetto'], [5.2, 5.6, S.porphyry], [5.6, 10.6, 'giallo'], [10.6, 11.2, WHITE], [11.2, top, PALE]], { holes: gap, du: 3 }); K.beam(b, s, -W0, W0, 11.4, 1.3, { frieze: 0x2b6f86, out: 0.3 })
  for (const e of SIDES) { K.framed(b, s, e * 11.9 - 4.6, e * 11.9 + 4.6, 1.5, 4.7, S.serpentine, 0xf2ead8, { t: 0.2 }); if (near(b)) { W.seaBeast(b, s, e * 11.9 - 1.9, 2.8, 3.4, { h: 0.08, ink: BLUE, flip: e }); W.seaBeast(b, s, e * 11.9 + 2.2, 3.1, 2.8, { h: 0.08, what: 'horse', ink: 0x7a3b48, flip: e }) } win(b, s, e * 11.9, 4.4, 6.1, 10.2, { glass: 0x4f8f9c, cols: 4 }) }
  half(b, (e, q) => {
    const m2 = faceTo(W0, -55.4, -pi / 2, F), hole = [[-6.2, 5.6, 0, 8.6]]
    K.veneer(b, m2, -8.2, 8.2, [[-0.7, 0.45, S.cipollino], [0.45, 8.6, q.soft], [8.6, 11.2, 'giallo'], [11.2, top, PALE]], { holes: hole, du: 3 }); K.beam(b, m2, -8.2, 8.2, 11.4, 1.3, { frieze: 0x2b6f86, out: 0.3 }); for (const u of [-4, 0, 4]) K.framed(b, m2, u - 1.5, u + 1.5, 9.3, 10.9, q.other, WHITE, { t: 0.14 })
    const d = doorNamed('strip side'); K.doorway(b, faceTo(21.1, -55.7, pi / 2, F), 5.9, 8.6, 1.8, { t: 0.5, lintel: 0.6, sill: S.serpentine }); for (const [x, z] of screens.slice(0, 2)) b.at(x, F, z, () => slimCol(b, { ...K.orderOf(7.5, 0.46), shaft: S[q.shaft], sides: 8 })); lintel(b, [19.35, 21.05, -61.55, -49.85, 'x'], F + 7.5, 1.05)
  })
  // the way round the water, the water, a jet at each side
  slabs(b, [-W0, W0, -50.2, -47.2], 1.5, [WHITE, 0xe7d8d2], { inset: (i) => (i % 3 === 1 ? S.porphyry : null) }); half(b, () => slabs(b, [16.1, W0, -63.6, -50.2], 1.6, [WHITE, 0xe7d8d2]))
  W.water(b, -16.1, 16.1, -63.6, -50.2, Q.y, { waves: 34, edge: 1.3 })
  for (const e of SIDES) { b.box(e * 15.98, F - 0.4, -56.9, 0.36, 0.44, 13.4, WHITE, 'lrt'); } b.box(0, F - 0.4, -50.32, 32.3, 0.44, 0.36, WHITE, 'fbt')
  for (const x of [-9.1, 9.1]) for (const u of [-3.55, 3.55]) W.jet(b, m, x < 0 ? -12.15 + u : 12.15 + u, 0.42, -0.14, { reach: 1.1 })
  for (const e of SIDES) { const l = lampOn(b, e * 15.98, -48.7); b.lamps.push([...l, 3.4]); lamp(b, e * 8, F + 1.2, -60.6, 9, 0) }
  for (const x of [-15.2, -9.1, 9.1, 15.2]) K.torch(b, x, F + 6.1, -63.55, 0, { power: 6, halo: 0.6 })
}
function sideHall(b, e, q) {
  const R = ROOMS.side, f = walls(b, R, [[0, 0.8, q.deep, 0.05], [0.8, 4.9, q.shaft], [4.9, 5.2, WHITE, 0.05], [5.2, 8.9, q.soft]], {})
  cornice(b, f, 8.45, 0.5)
  barrel(b, R, 'z', 8.9, 4.5, { n: 10, m: 7, field: 0x1f5f80, panel: (i, j) => ((i + j) % 2 ? 0x2a7391 : null), ends: 0x1f5f80 }) // glass mosaic: fish swim over your head
  if (near(b)) { const c = K.barrel(4.5, F + 8.9), m = (u, v, h) => { const p = c(u, v, h); return [p[0] + 25.6, p[1], p[2]] }; for (let i = 0; i < 9; i++) W.seaBeast(b, m, (i % 3 - 1) * 3.6, -60.6 + i * 2.05, 2.3, { what: i % 3 === 1 ? 'horse' : 'dolphin', ink: [0xf2dfae, 0xe8a04c, 0xd9eee6][i % 3], eye: DARK, h: 0.08, flip: i % 2 ? 1 : -1 }) }
  // the floor: black sea beasts on white
  const o = onto(25.6, F, -52.6); pane(b, o, -4.5, 4.5, -11, 11, 0, IVORY); W.braid(b, o, -4.4, 4.4, -10.9, 10.9, 0.5, { a: 0x4a3638, c: 0xe8c890 })
  if (near(b)) for (const [i, [u, v, k]] of [[-1.6, 8, 3.4], [1.5, 5.2, 3.6], [-1.4, 2, 3.6], [1.6, -1.2, 3.4], [-1.4, -4.4, 3.6], [1.2, -7.6, 3.6]].entries()) W.seaBeast(b, o, u, v, k, { what: i % 2 ? 'horse' : 'dolphin', flip: i % 2 ? -1 : 1 })
  doorTrim(b, doorNamed('out side')); doorTrim(b, doorNamed('side change')); doorTrim(b, doorNamed('side flank'))
  win(b, f.n[0], 0, 4.4, 5.8, 8.2, { cols: 4, rows: 2, glass: SKY })
  b.at(24.1, F, -44.0, () => { pedestal(b, 1.3, 1.1, q.deep); b.at(0, 1.1, 0, () => (e > 0 ? flora(b) : healer(b)), 0, 3.2) }, 0.2)
  hang(b, e, 25.6, F + 13.3, -52.6, 7.6, 8)
}
function flora(b) { K.figure(b, 'lady', { stone: WHITE, robe: [1.1, 1.0, 0.78], cloak: S.giallo, spear: false }); b.at(0.22, 0.6, 0.18, () => { for (let i = 0; i < 6; i++) b.blob(sin(i) * 0.035, 0.02 + (i % 3) * 0.022, cos(i) * 0.035, 0.02, 0.02, 0.02, [0xd2456a, 0xf2c14e, 0xf4ead2][i % 3], 4) }); b.at(0, 0.975, 0, () => { for (let i = 0; i < 7; i++) { const a = (i * tau) / 7; b.blob(sin(a) * 0.062, 0, cos(a) * 0.062, 0.018, 0.016, 0.018, [0xd2456a, 0x7f8c3a, 0xf2c14e][i % 3], 4) } }) }
function healer(b) { K.figure(b, 'king', { stone: WHITE, robe: PALE, cloak: S.pavonazzetto, metal: 0x8a5230 }); b.blob(0, 0.9, 0.045, 0.04, 0.05, 0.03, 0xcdb592, 5); for (let i = 0; i < 9; i++) { const P = (t) => [-0.27 + sin(t * 1.1) * 0.035, 0.12 + t * 0.085, 0.1 + cos(t * 1.1) * 0.035]; b.limb(P(i), P(i + 1), 0.018, 0.018, 0x5f8a5a, 3, i === 8) } }
// A bronze lamp hung from a vault. e: which half (lamps need real places).
function hang(b, e, x, top, z, drop, power = 8, s = 1.6) { if (!near(b)) return; b.at(x, top, z, () => hangLamp(b, drop, s)); lamp(b, e * x, top - drop + 0.5, z, power, 1) }
function changing(b, e, q) {
  const R = ROOMS.change, f = walls(b, R, [[0, 1.5, q.deep], [1.5, 1.62, WHITE, 0.06], [1.62, 4.5, q.soft], [4.5, 4.9, q.other], [4.9, 7.0, PALE]], {})
  cornice(b, f, 6.55, 0.5); barrel(b, R, 'z', 7, 6.1, { n: 12, m: 7, field: 0xf0dfbc, panel: (i, j) => (i % 2 === j % 2 ? null : [0xd9e2d0, 0xe9b8a0, 0xdfe6e4][(i + j) % 3]), gem: GOLD, ends: 0xf0dfbc })
  W.halfWindow(b, f.n[0], 4.6, 7.4, { glass: SKY, back: 0.05 })
  // benches along the walls, open niches over them, clothes in the niches and on pegs
  const seats = { benchA: 'w', benchB: 'w', benchC: 'e', benchD: 'e' }, HUE = [q.cloth, 0xf4ead2, 0x2f7f82, 0xc06a3c, 0xe9c078, 0x7a4a6a, 0x5f8a5a]
  for (const [n, k] of Object.entries(seats)) {
    const [x, z, w, d] = inThings[n], g = f[k], u0 = g[4](k === 'e' ? z - d / 2 : z + d / 2), u1 = g[4](k === 'e' ? z + d / 2 : z - d / 2), c = floor(d / 1.35), W1 = d / c
    b.box(x, F, z, w, 0.38, d, PALE, 'fblr'); b.box(x, F + 0.38, z, w + 0.08, 0.12, d + 0.08, WHITE, 'fblrtd')
    for (let i = 0; i < c; i++) {
      const u = u0 + (i + 0.5) * W1; nook(b, (a, v, h) => g[0](a, v, h + 0.05), u, 1.85, W1 - 0.42, 0.95, 0.5 - 0.45, { back: dim(q.deep, 0.72), side: PALE, frame: WHITE, t: 0.12 })
      if (!near(b)) continue; const r = fleck(i, z), hue = HUE[floor(fleck(i + 3, z) * 7)]
      if (r < 0.62) on(b, g[0], u, 1.86, 0.2, () => { b.box(0, 0, 0, 0.6, 0.16, 0.36, hue, 'flrt'); b.box(0.04, 0.16, 0, 0.52, 0.14, 0.32, HUE[floor(r * 9) % 7], 'flrt') })
      if (r > 0.35 && r < 0.8) { const m = g[0], v = 4.2, X = (a, y, o = 0.14) => m(u + a, v - y, o); bar(b, m, u - 0.12, v, u + 0.12, v, 0.08, 0.16, BRONZE); b.both(() => { b.quad(X(-0.34, 1.2), X(0.34, 1.2), X(0.24, 0.05, 0.2), X(-0.24, 0.05, 0.2), hue, 0.8, 0.8, 1, 1); for (const s of SIDES) b.quad(X(s * 0.24, 0.45), X(s * 0.46, 0.5), X(s * 0.4, 0.14), X(s * 0.18, 0.05, 0.2), dim(hue, 0.88)) }) }
      if (i % 3 === 1) b.box(x + (k === 'w' ? 0.6 : -0.6), F, z - d / 2 + (i + 0.5) * W1, 0.3, 0.08, 0.34, P.wood, box5)
    }
  }
  W[e > 0 ? 'waves' : 'scales'](b, onto(38, F, -52.6), -6.4, 6.4, -11, 11, e > 0 ? { s: 1.8, dark: 0x4a3638, pale: IVORY } : { s: 1.9, colors: [0x4a3638, IVORY, 0xc0966c, IVORY], ground: IVORY })
  doorTrim(b, doorNamed('change yard'))
  // the keeper's table: towels, oil flasks, a box for coins
  b.at(38, F, -46.6, () => { b.box(0, 0.86, 0, 1.5, 0.12, 2.8, WHITE, 'fblrtd'); for (const s of SIDES) b.box(0, 0, s * 1.05, 1.1, 0.86, 0.3, q.deep, 'fblr'); if (near(b)) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.box(-0.2, 0.98 + j * 0.13, -0.95 + i * 0.5, 0.6, 0.12, 0.42, [W.TOWEL, q.cloth, 0x2f8fa3][(i + j) % 3], 'fblrt'); for (let i = 0; i < 3; i++) b.at(0.35, 0.98, 0.5 + i * 0.28, () => b.lathe([[0.07, 0], [0.11, 0.1], [0.04, 0.2], [0.07, 0.28]], 5, [P.clay, 0x5aa39a, 0xd9a24a][i])); b.box(-0.35, 0.98, 1.05, 0.36, 0.2, 0.36, BRONZE, box5) } })
  hang(b, e, 38, F + 13.0, -56.6, 7.4, 8); hang(b, e, 38, F + 13.0, -48, 7.4, 8); const l = lampOn(b, 38, -61.8); b.lamps.push([e * l[0], ...l.slice(1), 3.4])
}
function flank(b, e, q) { // the room beyond the cold hall, with its granite tub
  const R = ROOMS.flank, f = walls(b, R, [[0, 0.9, q.deep, 0.05], [0.9, 5.4, q.shaft], [5.4, 5.8, WHITE, 0.05], [5.8, 10.2, q.soft]], { sides: 'nse' }), m = f.w
  K.veneer(b, m[0], -m[1], m[1], [[0, 9.4, q.soft], [9.4, 10.2, PALE]], { holes: [[-6.85, 6.85, 0, 9.4]] }); cornice(b, f, 9.7, 0.5)
  W.crossVault(b, { x0: R[0], x1: R[1], z0: R[2], z1: R[3], spring: F + 10.2, rise: 5.5, n: 6, m: 2, field: 0xf0dfbc, panel: (w, i, j) => ((i + j) % 2 ? null : [0xc9dcd6, 0xe9c9a8][w >> 1]), boss: GOLD })
  for (const [k, r, ri] of [['n', 5.5, 5.5], ['s', 5.5, 5.5], ['e', 8.55, 5.5], ['w', 8.55, 5.5]]) endWall(b, f[k][0], r, 10.2, ri, 0xf0dfbc, 6)
  for (const k of ['n', 's']) if (near(b)) { K.framed(b, f[k][0], k === 'n' ? 0.5 : -4.6, k === 'n' ? 4.6 : 4.6, 1.5, 4.9, q.other, WHITE, { t: 0.2 }) }
  W.discs(b, onto(27.9, F, -29.45), -5.5, 5.5, -8.55, 8.55, { s: 2.6, colors: e > 0 ? [S.giallo, WHITE, S.serpentine, S.porphyry] : [S.porphyry, WHITE, 0x8f8b86, S.giallo], ground: e > 0 ? 0xe7d8d2 : 0xd8c3a8 })
  b.at(27.9, F + 0.02, -26.2, () => W.tub(b, 4.3, 2.2, 1.45, { stone: S.greyGranite })); doorTrim(b, doorNamed('flank hemi'))
  const l = lampOn(b, 24, -36.6); b.lamps.push([e * l[0], ...l.slice(1), 3.4]); hang(b, e, 27.9, F + 15.6, -31.4, 8.6, 9)
}
// The wall over the spring of a vault, closed up to the vault's arch.
function endWall(b, m, r, spring, rise, color, n = 10, h = 0) { if (!near(b)) n = 4; for (let i = 0; i < n; i++) { const a = (i * pi) / n, c = ((i + 1) * pi) / n; b.tri(m(0, spring, h), m(-cos(c) * r, spring + sin(c) * rise, h), m(-cos(a) * r, spring + sin(a) * rise, h), color) } }
function coldHall(b) {
  const Q = D.cold, X = 20.7, zn = -38, zs = -20.9, sp = Q.spring, bay = Q.bay, arch = { c: 13.35, r: 5.95, spring: 5.9 }
  for (const [z, yaw] of [[zn, 0], [zs, pi]]) { // the long walls: a way through in the middle, a cold pool in a deep arch on either side
    const m = faceTo(0, z, yaw, F), mid = z === zn ? [-4.6, 4.6, 0, 9.4] : [-2, 2, 0, 5], holes = [mid, ...SIDES.map((s) => [s * arch.c - arch.r, s * arch.c + arch.r, 0, 11.86])]
    K.veneer(b, m, -X, X, [[0, 1.0, S.serpentine, 0.05], [1.0, 5.4, 'giallo'], [5.4, 5.8, WHITE, 0.05], [5.8, 11.2, 'pavonazzetto'], [11.2, 11.86, WHITE], [11.86, 13, S.porphyry], [13, sp, PALE]], { holes, du: 3.4 })
    for (const s of SIDES) {
      const c = s * arch.c, q = (u, v, h) => m(c + u, v, h)
      K.overArch(b, q, arch.r, arch.spring, arch.r, 11.86, PALE, { n: 14 }); stones(b, q, arch.r, 0.55, arch.spring, WHITE, { n: 15, other: S.giallo, h: 0.1 })
      const z0 = z === zn ? coldPools[0][2] : coldPools[1][2], z1 = z === zn ? coldPools[0][3] : coldPools[1][3], deep = 8.6
      K.archWay(b, q, arch.r, arch.spring, deep, S.pavonazzetto, 0x7fb3bd, 12)
      // the back of the recess: a big niche with a god of water
      const bk = (u, v, h) => q(u, v, h - deep); pane(b, bk, -arch.r, arch.r, 0, arch.spring, 0, S.cipollino, 0.85, 0.85, 1, 1); endWall(b, bk, arch.r, arch.spring, arch.r, 0x5f9fae, 12); nook(b, (u, v, h) => bk(u, v, h + 0.85), 0, 1.1, 2.4, 4.2, 0.8, { back: [S.porphyry, BLUE][(s > 0 ? 1 : 0) ^ (z === zn ? 1 : 0)], side: PALE, gable: true })
      on(b, bk, 0, 1.12, 0.5, () => K.figure(b, ['king', 'lady', 'hero', 'lady'][(s > 0 ? 1 : 0) + (z === zn ? 2 : 0)], { stone: WHITE, robe: PALE, cloak: ROBES[(s > 0 ? 1 : 0) + (z === zn ? 2 : 0)], metal: GOLD, spear: s > 0 }), 0, 3.4)
      for (const u of [-3.6, 3.6]) W.jet(b, bk, u, 2.2, 0.36, { reach: 1.2 })
    }
  }
  for (const [x0, x1, z0, z1] of coldPools) for (const e of SIDES) { const a = min(e * x0, e * x1), c = max(e * x0, e * x1); W.water(b, a + 0.03, c - 0.03, z0 + 0.1, z1 - 0.1, F + 0.34, { waves: 9, seed: x0 + e }); const zr = z0 < -30 ? -38.55 : -20.35; b.box((a + c) / 2, F, zr, c - a, 0.62, 0.42, WHITE, 'fbt'); b.box((a + c) / 2, F + 0.14, zr, c - a - 0.3, 0.3, 0.5, S.porphyry, 'fb') }
  // eight giants in grey granite; three of their capitals carry gods
  for (const [i, [x, z]] of coldCols.entries()) {
    const out = z < -30 ? 1 : -1
    b.at(x, F, z, () => K.column(b, { ...K.orderOf(Q.order, Q.thick), base: 0.85, cap: 1.75, shaft: S.greyGranite, fluted: false, sides: 10 }))
    if (near(b) && [1, 2, 6].includes(i)) for (const s of [0]) b.at(x, F + Q.order - 1.6, z, () => b.at(0, 0, 0.86, () => doll(b, ['hero', 'lady', 'king', 'hero'][i % 4], { stone: WHITE, robe: SHADE, cloak: SHADE, fine: 0, spear: false }), 0, 1.45), (out > 0 ? 0 : pi) + s)
    b.at(x, F + Q.order, z - out * 0.2, () => { b.box(0, 0, 0, 1.5, 0.6, 2.0, WHITE, 'fblrd'); b.box(0, 0.6, 0, 1.42, 0.62, 1.94, S.porphyry, 'fblr'); if (near(b)) b.box(0, 0.78, 0, 1.48, 0.26, 2.0, GOLD, 'fblr'); b.box(0, 1.22, 0, 2.0, 0.55, 2.5, WHITE, 'fblrtd'); b.box(0, 1.77, 0, 1.3, sp - Q.order - 1.77, 1.9, PALE, 'fblr'); b.box(0, sp - Q.order - 0.35, 0, 1.6, 0.35, 2.2, WHITE, 'fblrtd') })
  }
  // the ends: a screen of two porphyry columns, the hero between them
  half(b, (e, q) => {
    const m = faceTo(X, -29.45, -pi / 2, F), hole = [-6.85, 6.85, 0, 9.4]
    K.veneer(b, m, -8.55, 8.55, [[0, 1, S.serpentine, 0.05], [1, 9.4, 'giallo'], [9.4, 11.2, 'pavonazzetto'], [11.2, 11.86, WHITE], [11.86, 13, S.porphyry], [13, sp, PALE]], { holes: [hole], du: 3.4 })
    K.doorway(b, faceTo(22.4, -29.45, pi / 2, F), 6.85, 9.4, 1.7, { t: 0.5, lintel: 0.7, sill: S.serpentine }); lintel(b, [20.75, 22.35, -36.25, -22.65, 'x'], F + 8.2, 1.15); for (const [x, z] of screens.slice(2, 4)) b.at(x, F, z, () => slimCol(b, { ...K.orderOf(8.2, 0.5), shaft: S.porphyry, fluted: false, sides: 9 }))
    endWall(b, m, 8.55, sp, Q.rise, 0xf0dfbc, 10); W.halfWindow(b, m, 6.6, sp + 0.5, { glass: SKY, back: 0.06 })
    b.at(HERC.x, F, HERC.z, () => { pedestal(b, 1.9, 1.35, e > 0 ? S.serpentine : S.porphyry); b.at(0, 1.35, 0, () => b.at(0, 0, 0, () => hercules(b, { twin: e > 0, stone: e > 0 ? [1.1, 0.98, 0.74] : flesh }), 0, [e, 1, 1]), 0, 3.9) }, -pi / 2)
  })
  for (let i = -1; i <= 1; i++) {
    const c = i * bay, x0 = i < 0 ? -X : c - bay / 2, x1 = i > 0 ? X : c + bay / 2
    W.crossVault(b, { x0, x1, z0: zn, z1: zs, spring: F + sp, rise: Q.rise, n: 10, m: 3, field: 0xf4e4c0, panel: (w, u, v) => ((u + v) % 2 ? [0x2f6f8c, 0xa83a34][w >> 1] : 0xe9cf9c), boss: GOLD })
    for (const [z, yaw] of [[zn, 0], [zs, pi]]) { const m = faceTo(c, z, yaw, F); endWall(b, m, (x1 - x0) / 2, sp, Q.rise, 0xf0dfbc, 10); W.halfWindow(b, m, 5.4, sp + 0.5, { glass: SKY, squash: 1.24, back: 0.06 }) }
  }
  // the ways out to the pool and the warm room
  { const R = [-4.6, 4.6, -47.2, -38], m = [faceTo(-4.6, -42.6, pi / 2, F), faceTo(4.6, -42.6, -pi / 2, F)]; for (const q of m) K.veneer(b, q, -4.6, 4.6, [[0, 1, S.serpentine, 0.05], [1, 5.4, 'giallo'], [5.4, 5.8, WHITE, 0.05], [5.8, 9.4, 'pavonazzetto']], { du: 3 }); slabs(b, R, 1.55, [WHITE, S.giallo], { inset: (i, j) => ((i + j) % 2 ? S.porphyry : null) }); pane(b, under(0, F + 9.4, -42.6), -4.6, 4.6, -4.6, 4.6, 0, PALE); if (near(b)) K.coffers(b, under(0, F + 9.36, -42.6), -4.6, 4.6, -4.6, 4.6, { nu: 4, nv: 4, back: BLUE, deep: 0.0, rim: 0.3 })
    for (const e of SIDES) b.at(e * screens[4][0], F, screens[4][1], () => slimCol(b, { ...K.orderOf(8.4, 0.5), shaft: S.porphyry, fluted: false, sides: 9 })); b.box(0, F + 8.4, -46.3, 9.2, 1, 1.4, WHITE, 'fbd') }
  // the floor: great rounds of porphyry, green and yellow in squares of white and violet
  slab(b, -X, X, zn, zs, F, 0xe7d8d2)
  if (near(b)) { const nx = 9, nz = 4, w = (2 * X - 0.8) / nx, d = (zs - zn - 0.8) / nz, o = onto(0, F, -29.45); W.braid(b, o, -X + 0.05, X - 0.05, -8.5, 8.5, 0.36, { a: S.serpentine, c: S.giallo, step: 1.1 })
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = -X + 0.4 + (i + 0.5) * w, z = zn + 0.4 + (j + 0.5) * d, r = min(w, d) * 0.4, k = (i + j) % 2; slab(b, x - w / 2 + 0.1, x + w / 2 - 0.1, z - d / 2 + 0.1, z + d / 2 - 0.1, F + 0.014, b.jit(k ? WHITE : S.giallo, 0.05)); const c = b.jit([S.porphyry, S.serpentine, 0x8f8b86][(i + 2 * j) % 3], 0.05), p = range(12).map((q) => [x + sin((q * tau) / 12) * r, F + 0.03, z + cos((q * tau) / 12) * r]); for (let q = 1; q < 11; q++) b.tri(p[0], p[q], p[q + 1], c); if (!k) slab(b, x - r * 0.34, x + r * 0.34, z - r * 0.34, z + r * 0.34, F + 0.046, WHITE) } }
  for (const e of SIDES) for (const z of [-23.1, -35.8]) { const l = lampOn(b, e * 15.4, z); b.lamps.push([...l, 3.4]) }
  for (let i = -1; i <= 1; i++) { hang(b, 1, i * bay, F + 23.1, -29.45, 14.6, 14, 2.6) }
}
function people(b, test) { if (near(b)) for (const [i, q] of bathers.entries()) { const [x, z, yaw, pose, dress, c, y] = q; if (test(x, z)) W.bather(b, x, y ?? (pose === 'wade' ? (z < -50 ? D.pool.y : F + 0.34) : F), z, yaw, { pose, dress, c, hair: [0x3a1f1c, 0x6a4028, 0x2c1c18, 0x8f8a84][i % 4] }) } }
function pool(b) { if (!near(b)) return courtShell(b, 'pool'); poolCourt(b); half(b, (e, q) => { sideHall(b, e, q); changing(b, e, q) }); people(b, (x, z) => z < -43 && abs(x) < 45) }
function cold(b) {
  if (!near(b)) { slab(b, -20.7, 20.7, -38, -20.9, F, WHITE); for (const [x, z, yaw, l] of [[0, -38, 0, 20.7], [0, -20.9, pi, 20.7], [-33.4, -29.45, pi / 2, 8.55], [33.4, -29.45, -pi / 2, 8.55]]) pane(b, faceTo(x, z, yaw, F), -l, l, z > -21 || yaw === 0 ? 5 : 5.2, 18, 0, S.giallo); return }
  half(b, (e, q) => flank(b, e, q)); coldHall(b); people(b, (x, z) => z >= -43 && z < -12 && abs(x) < 45)
}
// ---------------------------------------------------------------- YARDS: two exercise courts, their half-round rooms, entrance rooms and side rooms
// The frieze: round shields, crossed spears and standing soldiers by turns, flat on their ground.
function arms(b, m, u0, u1, v, hi) { const n = round((u1 - u0) / 1.5); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n, k = i % 3, y = v + hi / 2, h = 0.05; if (k === 0) { const p = range(6).map((j) => m(u + cos((j * tau) / 6) * 0.21, y + sin((j * tau) / 6) * 0.21, h)); for (let j = 1; j < 5; j++) b.tri(p[0], p[j], p[j + 1], GOLD) } else if (k === 1) for (const s of SIDES) b.quad(m(u - s * 0.4 - 0.05, v + 0.02, h + s * 0.006), m(u - s * 0.4 + 0.05, v + 0.02, h + s * 0.006), m(u + s * 0.4 + 0.05, v + hi, h + s * 0.006), m(u + s * 0.4 - 0.05, v + hi, h + s * 0.006), WHITE); else { b.tri(m(u - 0.16, v, h), m(u + 0.16, v, h), m(u, v + hi * 0.8, h), WHITE); pane(b, m, u - 0.055, u + 0.055, v + hi * 0.72, v + hi, h + 0.01, WHITE); pane(b, m, u + 0.12, u + 0.3, v + 0.05, v + 0.3, h, GOLD) } } }
function yardHalf(b, e, q) {
  const R = ROOMS.yard, [x0, x1, z0, z1] = R, cz = Y.cz, r = Y.hemi, U = Y.order, up = Y.upper, f = facesOf(R)
  // ---- floors: sand in the open, mosaic under the walks
  slab(b, Y.row - 0.6, x1, Y.rowN + 0.6, Y.rowS - 0.6, F, 0xe2c08c); if (near(b)) for (let i = 0; i < 16; i++) { const x = 53 + 12 * fleck(i, 2), z = -49 + 38 * fleck(i, 4), s = 0.8 + 1.4 * fleck(i, 6); b.quad([x - s, F + 0.012, z], [x, F + 0.012, z + s * 0.6], [x + s, F + 0.012, z], [x, F + 0.012, z - s * 0.5], i % 2 ? 0xd3ae78 : 0xeccf9f) }
  const lay = (a, c, g, h) => { const o = onto((a + c) / 2, F, (g + h) / 2), w = (c - a) / 2, d = (h - g) / 2; e > 0 ? W.scales(b, o, -w + 0.3, w - 0.3, -d + 0.3, d - 0.3, { s: 1.6 }) : W.waves(b, o, -w + 0.3, w - 0.3, -d + 0.3, d - 0.3, { s: 1.6, dark: 0x3c3d42 }); W.braid(b, o, -w, w, -d, d, 0.3, e > 0 ? { step: 1.5 } : { a: 0x3c3d42, c: 0xd9b46a, step: 1.5 }) }
  lay(x0, Y.row + 0.6, z0, z1); lay(Y.row + 0.6, x1, z0, Y.rowN + 0.6); lay(Y.row + 0.6, x1, Y.rowS - 0.6, z1)
  b.box((Y.row + 0.6 + x1) / 2, F - 0.0, 0, 0, 0, 0, WHITE, '')
  // ---- the columns, their beam, the ceiling of the walk, the upper walk over it
  for (const [x, z] of yardCols) b.at(x, F, z, () => slimCol(b, { ...K.orderOf(U, 0.36), shaft: e > 0 ? S.giallo : 0xe0b45a }))
  const c0 = Y.row, bz0 = Y.rowN, bz1 = Y.rowS, t = 0.36
  const inner = [[x1, bz1 - t], [c0 + t, bz1 - t], [c0 + t, bz0 + t], [x1, bz0 + t]].map(([x, z]) => [x, z]) // the court's side of the beam
  const prof = [[0, F + U, 0.75], [0, F + U + 0.42], [0.06, F + U + 0.44], [0.02, F + U + 0.5], [0.02, F + U + 1.0], [0.3, F + U + 1.12, 0.7], [0.3, F + U + 1.32], [0, F + U + 1.36]], cols = [WHITE, PALE, PALE, q.other, PALE, WHITE, WHITE]
  K.around(b, [...inner].reverse().map(([x, z]) => [x, z]).reverse(), prof, cols, { open: true, step: 6 })
  const wallUp = [[faceTo(c0 + t, cz, pi / 2, F), (bz1 - bz0) / 2 - t], [faceTo((c0 + t + x1) / 2, bz0 + t, 0, F), (x1 - c0 - t) / 2], [faceTo((c0 + t + x1) / 2, bz1 - t, pi, F), (x1 - c0 - t) / 2]]
  for (const [k, [m, l]] of wallUp.entries()) { // the frieze of soldiers and arms, and the closed upper walk with its windows
    if (near(b)) arms(b, m, -l + 0.3, l - 0.3, U + 0.53, 0.45)
    const n = k ? 4 : 10, ws = range(n).map((i) => -l + ((i + 0.5) * 2 * l) / n); skin(b, m, -l, l, U + 1.36, up, b.level ? q.soft : q.soft, { du: 4, dv: 9 })
    for (const u of ws) win(b, m, u, 1.5, U + 2.2, U + 4.4, { glass: 0x6c98a0, cols: 2, rows: 2 }); K.run(b, m, -l, l, [[0, up - 0.5, 0.7], [0.3, up - 0.3, 0.7], [0.36, up], [-0.2, up + 0.05]], [WHITE, PALE, WHITE], { step: 24 })
  }
  // the tiled roof over the walks, falling into the court
  const roof = (map, len) => K.ribRoof(b, map, len, { pitch: 2.6, rows: 2, rib: 0.42 })
  const yr = F + up + 0.05, rise = 1.3
  roof((u, s, h) => [c0 + t + 0.4 - (c0 + t + 0.4 - x0) * s, yr + rise * s + h, z1 - (z1 - z0) * u], z1 - z0); roof((u, s, h) => [c0 + t + (x1 - c0 - t) * u, yr + rise * s + h, bz0 + t + 0.4 + (z0 - bz0 - t - 0.4) * s], x1 - c0); roof((u, s, h) => [x1 - (x1 - c0 - t) * u, yr + rise * s + h, bz1 - t - 0.4 + (z1 - bz1 + t + 0.4) * s], x1 - c0)
  for (const [a, c, g, h] of [[x0, c0 + t, z0, z1], [c0 + t, x1, z0, bz0 + t], [c0 + t, x1, bz1 - t, z1]]) { const m = under((a + c) / 2, F + U + 0.42, (g + h) / 2), w = (c - a) / 2, d = (h - g) / 2; w > d ? K.joists(b, m, -w, w, -d, d, { n: round(w / 0.9), color: 0xa8683a, back: BLUE, deep: 0.3 }) : K.joists(b, (u, v, o) => m(v, u, o), -d, d, -w, w, { n: round(d / 0.95), color: 0xa8683a, back: BLUE, deep: 0.3 }) }
  for (const [a, c, g, h] of [[x0, c0, bz0 - t, bz0 + t], [x0, c0, bz1 - t, bz1 + t]]) if (a < x0) slab(b, a, c, g, h, F + U, WHITE)
  slab(b, c0 - t, c0 + t, bz0 - t, bz1 + t, F + U, SHADE); slab(b, c0 + t, x1, bz0 - t, bz0 + t, F + U, SHADE); slab(b, c0 + t, x1, bz1 - t, bz1 + t, F + U, SHADE); b.box(c0 - t, F + U, cz, 0, 0.43, bz1 - bz0 + 2 * t, PALE, 'l'); b.box((c0 + x1) / 2, F + U, bz0 - t, x1 - c0, 0.43, 0, PALE, 'b'); b.box((c0 + x1) / 2, F + U, bz1 + t, x1 - c0, 0.43, 0, PALE, 'f')
  // ---- the walls under the walks
  const bands = [[0, 0.9, q.deep, 0.05], [0.9, 4.2, q.shaft], [4.2, 4.45, WHITE, 0.05], [4.45, U + 0.45, q.soft]], hh = [r, 8.05]
  for (const k of ['n', 's', 'w']) K.veneer(b, f[k][0], -f[k][1], f[k][1], k === 'w' ? bands : bands, { holes: [...holesIn(f[k]).filter((h) => h[3] < 5.5), ...(k === 'w' ? [[-r, r, 0, 9]] : [])], du: 3.2 })
  for (const k of ['n', 's', 'w']) if (near(b)) for (let u = -f[k][1] + 1.4; u < f[k][1] - 2; u += 3.6) { const holes = [...holesIn(f[k]).filter((h) => h[3] < 5.5), ...(k === 'w' ? [[-r - 0.3, r + 0.3, 0, 9]] : [])]; if (!holes.some((h) => u + 2.5 > h[0] - 0.5 && u - 0.1 < h[1] + 0.5)) K.framed(b, f[k][0], u, u + 2.4, 1.3, 3.8, q.other, WHITE, { t: 0.2 }) }
  // ---- the fourth side: three rooms, open to the court, floors a knee higher
  const m = faceTo(x1, cz, -pi / 2, F), open = [[-26.3 + 8.75, -7.0, 0, 7.2], [-5.4, 5.4, 0, 9.4], [7.0, 26.3 - 8.75, 0, 7.2]].map(([a, c, v0, v1]) => [a, c, v0, v1]) // u = z - cz
  K.veneer(b, m, -26.55, 21.25, [[0, 0.9, q.deep, 0.05], [0.9, 7.2, q.soft], [7.2, 9.4, q.shaft], [9.4, 15.2, 0xf0dcb4]], { holes: open, du: 4 }); K.run(b, m, -26.55, 21.25, [[0, 9.7, 0.7], [0.4, 10.0, 0.7], [0.45, 10.4], [0, 10.45]], [WHITE, PALE, WHITE], { step: 24 }); K.run(b, m, -26.55, 21.25, [[0, 14.6, 0.7], [0.4, 14.9, 0.7], [0.45, 15.3], [-0.3, 15.35]], [WHITE, PALE, WHITE], { step: 24 })
  for (const u of [-6.2, 6.2]) { torchAt(b, x1 - 0.03, F + 3.6, cz + u, -pi / 2); lamp(b, e * (x1 - 0.55), F + 3.9, cz + u, 9, 0.9) }
  for (const [i, [a, c, , v1]] of open.entries()) {
    const deep = 7.6, h = 0.55, u = (a + c) / 2, w = (c - a) / 2, g = (uu, v, o) => m(u + uu, v, o), bk = (uu, v, o) => g(uu, v, o - deep), sd = [(uu, v, o) => { const p = m(a + o, v, -deep / 2 + uu * -1); return p }, (uu, v, o) => m(c - o, v, -deep / 2 + uu)]
    b.quad(g(-w, 0, 0), g(w, 0, 0), g(w, h, 0), g(-w, h, 0), WHITE); b.quad(g(-w, h, 0), g(w, h, 0), g(w, h, -deep), g(-w, h, -deep), i === 1 ? PALE : 0xf2ead8); if (near(b)) for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) if ((k + j) % 2) { const U0 = -w + 0.3 + (k * (2 * w - 0.6)) / 6, V0 = 0.4 + (j * (deep - 0.8)) / 4, dU = (2 * w - 0.6) / 6, dV = (deep - 0.8) / 4; b.quad(g(U0, h + 0.014, -V0), g(U0 + dU, h + 0.014, -V0), g(U0 + dU, h + 0.014, -V0 - dV), g(U0, h + 0.014, -V0 - dV), i === 1 ? q.deep : 0x3c3d42) }
    for (const s of [0, 1]) K.veneer(b, sd[s], -deep / 2, deep / 2, [[h, 1.5, q.deep], [1.5, v1, q.soft]], { du: 4 })
    K.veneer(b, bk, -w, w, [[h, 1.5, q.deep], [1.5, 4.6, i === 1 ? q.shaft : [e > 0 ? 0xa63a30 : 0x2f6f8c][0]], [4.6, 4.9, WHITE, 0.05], [4.9, v1, q.soft]], { du: 4 }); b.quad(g(-w, v1, -deep), g(w, v1, -deep), g(w, v1, 0), g(-w, v1, 0), 0xcfe0da, 0.6, 0.6, 0.85, 0.85)
    if (near(b)) for (let k = 1; k < 4; k++) { const z = (-k * deep) / 4; b.quad(g(-w, v1 - 0.02, z - 0.2), g(w, v1 - 0.02, z - 0.2), g(w, v1 - 0.02, z + 0.2), g(-w, v1 - 0.02, z + 0.2), GOLD, 0.7, 0.7, 0.7, 0.7) }
    for (const s of i === 1 ? [-1, 1] : [-1, 1]) on(b, m, u + s * (i === 1 ? 3.6 : 1.75), 0, -0.55, () => { b.box(0, 0, 0, 1.1, h, 1.1, WHITE, 'flr'); b.at(0, h, 0, () => slimCol(b, { ...K.orderOf(v1 - h - 0.02, i === 1 ? 0.46 : 0.34), shaft: i === 1 ? S.greyGranite : S[q.shaft], fluted: i !== 1, slim: i !== 1 })) })
    if (i === 1 && near(b)) for (const s of SIDES) { const p = bk(s * 4.3, 4.2, 0); torchAt(b, ...p, -pi / 2); const t = bk(s * 4.3, 4.5, 0.6); lamp(b, e * t[0], t[1], t[2], 12, 0.9) }
    if (i !== 1 && near(b)) { K.framed(b, bk, -3.6, 3.6, 1.8, 4.3, WHITE, 0xf2ead8, { t: 0.14, h: 0.05 }); for (const s of [-2.4, 0, 2.4]) W.athlete(b, bk, s, 1.95, 2.15, { what: ['winner', 'boxer', 'discus', 'winner'][(i + round(s) + 3) % 4], h: 0.1, cloth: q.cloth }); for (const s of SIDES) on(b, g, s * 4.1, h, -3.6, () => doll(b, s > 0 ? 'hero' : 'toga', { stone: WHITE, robe: PALE, cloak: q.cloth, metal: BRONZE, fine: 0 }), 0, 2.5) }
  }
  if (e > 0) b.at(71.6, F + 0.55, cz, () => { b.box(0, 0, 0, 4.4, 0.75, 4.2, S.serpentine, 'fblr'); b.box(0, 0.75, 0, 4.6, 0.15, 4.4, WHITE, box5); b.at(0, 0.9, 0, () => bullGroup(b), 0, 4.1) }, -pi / 2)
  else b.at(71.4, F + 0.55, cz, () => { pedestal(b, 1.7, 1.3, S.porphyry); b.at(0, 1.3, 0, () => troilus(b), 0, 4.0) }, -pi / 2)
  hemicycle(b, e, q)
  // ---- the room inside the outer door
  const V = ROOMS.vest, vf = walls(b, V, [[0, 0.9, q.deep, 0.05], [0.9, 4.9, q.soft], [4.9, 5.6, q.shaft]], {}); cornice(b, vf, 5.2, 0.4); barrel(b, V, 'x', 5.6, 3, { n: 8, m: 8, field: 0xf0dfbc, panel: (i, j) => ((i + j) % 2 ? 0xc9dcd6 : null), ends: 0xf0dfbc }); W.discs(b, onto(57, F, -60.6), -8.6, 8.6, -3, 3, { s: 2.7, ground: 0xe7d8d2 }); for (const n of ['out vest', 'vest yard']) doorTrim(b, doorNamed(n))
  if (near(b)) { const g = vf.s[0]; for (const u of [-5.4, 5.4]) { K.framed(b, g, u - 2, u + 2, 1.4, 4.3, q.other, 0xf2ead8, { t: 0.18 }); W.athlete(b, g, u - 0.8, 1.65, 2.3, { what: 'winner', h: 0.09, cloth: q.cloth }); W.athlete(b, g, u + 0.9, 1.65, 2.3, { what: 'judge', h: 0.09, flip: -1 }) } }
  hang(b, e, 57, F + 8.5, -60.6, 3.8, 7); for (const [x, z] of [[48.1, -54.4], [48.1, -9.8], [60, -62.6]]) { const l = lampOn(b, x, z); b.lamps.push([e * l[0], ...l.slice(1), 3.4]) }
  for (const z of [-44, -36.6, -22.4, -15]) { const p = [46.05, F + 3.2, z]; b.at(...p, () => {}); if (near(b)) b.at(0, 0, 0, () => torchAt(b, 46.03, F + 4.75, z, pi / 2)); lamp(b, e * 46.55, F + 5.05, z, 5, 0.7) }
  if (near(b)) { for (const [x, z] of [[53, -45.4], [63.6, -13.9], [52.4, -14.4]]) b.at(x, F, z, () => { b.lathe([[0.3, 0], [0.44, 0.2], [0.3, 0.5], [0, 0.52]], 7, [0xa06a3c, 0xb98048, 0x8a5230]) }); // stuffed balls and a rack of weights
    b.at(64.8, F, -20.4, () => { b.box(0, 0.4, 0, 0.5, 0.08, 1.8, P.wood, 'fblrtd'); for (const s of SIDES) b.box(0, 0, s * 0.8, 0.4, 0.4, 0.1, P.wood, 'fblr'); for (let i = 0; i < 4; i++) b.box(0, 0.48, -0.65 + i * 0.42, 0.34, 0.14, 0.14, BRONZE, box5) }) }
}
function torchAt(b, x, y, z, yaw) { b.at(x, y, z, () => { b.box(0, -0.1, 0.2, 0.06, 0.07, 0.4, BRONZE, 'flrtd'); b.at(0, 0, 0.4, () => { b.lathe([[0.05, -0.12], [0.18, 0.02], [0, 0.06]], 6, BRONZE); b.lit(1.6, () => b.lathe([[0.07, 0.05], [0.1, 0.16], [0, 0.4]], 4, [C.ember, C.flame])) }) }, yaw) }
function hemicycle(b, e, q) { // the half-round room between yard and cold side, its floor full of athletes
  const r = Y.hemi, cx = 46, cz = Y.cz, n = 12, hi = 8.6, P = (i, y, k = r) => { const a = (i * pi) / n; return [cx - sin(a) * k, F + y, cz - cos(a) * k] }, gap = [5, 6]
  const m = (u, v, h) => { const a = u / r + pi / 2; return [cx - sin(a) * (r - h), F + v, cz + cos(a) * -(r - h)] }
  const door = [-1.7 / r * r, 1.7, 0, 5], bands = [[0, 1.1, q.deep], [1.1, 4.6, q.shaft], [4.6, 5, WHITE], [5, hi, q.soft]]
  // u runs the wrong way round for `skin`, so turn it: looking at the wall, right is towards -z
  const g = (u, v, h) => m(-u, v, h); for (const [v0, v1, c] of bands) skin(b, g, -r * pi / 2, r * pi / 2, v0, v1, typeof c === 'string' ? () => K.marbled(b, c, 0.3, 0.03) : c, { holes: [door], du: 2.2, dv: 9 })
  K.run(b, g, -r * pi / 2, r * pi / 2, [[0, hi - 0.5, 0.7], [0.3, hi - 0.25, 0.7], [0.34, hi], [0, hi + 0.02]], [WHITE, PALE, WHITE], { step: 2.2 })
  // half dome: gold ribs on blue and red
  const rows = near(b) ? 5 : 2, S2 = (i, t, k = r) => { const f = (t * pi) / 2 / rows; const p = P(i, 0, k * cos(f)); return [p[0], F + hi + k * sin(f), p[2]] }
  for (let i = 0; i < n; i++) for (let t = 0; t < rows; t++) { const c = i % 2 ? (e > 0 ? 0x2f6f8c : 0xa83a34) : 0xf0dfbc; b.quad(S2(i, t), S2(i + 1, t), S2(i + 1, t + 1), S2(i, t + 1), b.jit(c, 0.02), 0.95 - t * 0.05, 0.95 - t * 0.05, 0.9 - t * 0.05, 0.9 - t * 0.05); if (near(b) && t < rows - 1) { const z = (x, y) => S2(i + x, t + y, r - 0.07); b.quad(z(0.36, 0.3), z(0.64, 0.3), z(0.62, 0.7), z(0.38, 0.7), GOLD) } }
  // the front: six columns, a beam, and the wall over it
  for (const [x, z] of hemiCols) b.at(x, F, z, () => slimCol(b, { ...K.orderOf(7.4, 0.42), shaft: e > 0 ? S.porphyry : S.greyGranite, fluted: false }))
  b.box(46.25, F + 7.4, cz, 0.9, 1.2, 2 * r, WHITE, 'lrd'); b.at(46.72, 0, 0, () => pane(b, faceTo(0, cz, pi / 2, F), -r, r, 7.75, 8.35, 0.02, q.other)); const front = faceTo(46.6, cz, pi / 2, F); K.overArch(b, (u, v, h) => front(u, v, -0.3 + h), r, hi, r, F + 10.6 + 6, q.soft, { n: 12 })
  // niches with athletes' portraits
  for (const a of [-0.98, -0.52, 0.52, 0.98]) { nook(b, (u, v, h) => g(u, v, h + 0.32), a * r, 1.5, 1.5, 3, 0.3, { back: q.other, side: PALE, t: 0.12 }); if (near(b)) on(b, g, a * r, 1.5, 0.42, () => doll(b, a < 0 ? 'hero' : 'toga', { stone: WHITE, robe: PALE, cloak: q.cloth, metal: BRONZE, fine: 0 }), 0, 2.4) }
  // the floor
  const o = onto(cx, F, cz), base = 0xefe4cc; for (let i = 0; i < n; i++) b.tri([cx, F, cz], P(i + 1, 0), P(i, 0), base); slab(b, 46, 46.9, cz - r, cz + r, F + 0.01, q.deep)
  if (near(b)) {
    const cells = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const x = 45.7 - (i + 0.5) * 2.0, z = cz + (j - 3) * 2.32; if (hypot(x - 46, z - cz) + 1.35 < r) cells.push([x, z, (i + j) % 2, i * 7 + j]) }
    for (const [x, z, big, id] of cells) { const M2 = (u, v, h) => [x - v, F + 0.012 + h, z - u], tall = 0.95, wide = 1.1; pane(b, M2, -wide, wide, -tall, tall, 0, id % 3 ? 0x7c2f36 : 0x4f7a62); pane(b, M2, -wide + 0.13, wide - 0.13, -tall + 0.13, tall - 0.13, 0.012, 0xf7eeda)
      const hue = [0xb5714a, 0xa5633f, 0xc58358][id % 3]
      if (e > 0 ? big || id % 2 : id % 5 === 0) W.athlete(b, M2, 0, -0.76, 1.52, { what: ['winner', 'boxer', 'discus', 'judge'][id % 4], skin: hue, h: 0.026, flip: id % 2 ? 1 : -1, cloth: id % 4 === 3 ? 0xd9c9a4 : 0xc9a24a }); else W.bust(b, M2, 0, -0.74, 1.4, { skin: hue, beard: id % 4 === 0, h: 0.026, cloth: id % 4 === 0 ? 0xd9c9a4 : null }) }
  }
  // the passage to the cold side
  const d = doorNamed('flank hemi'); slab(b, d[0], d[1] + 0.6, d[2], d[3], F + 0.012, S.bardiglio)
  hang(b, e, 42.6, F + 15.4, cz, 7.4, 10, 1.8)
}
function yards(b) { if (!near(b)) return courtShell(b, 'yards'); half(b, (e, q) => yardHalf(b, e, q)); people(b, (x, z) => abs(x) > 45 && z < -9) }
// ---------------------------------------------------------------- HOT: warm room, sweating rooms, rubbing rooms, the round room
function warmRoom(b) {
  const R = [-4.6, 4.6, -14.6, -3.2], f = facesOf(R), bands = [[0, 0.9, S.porphyry, 0.05], [0.9, 4.4, 'giallo'], [4.4, 4.7, WHITE, 0.05], [4.7, 6.5, 'pavonazzetto']], side = [-2.8, 2.8, 0, 5.4], shift = 2.1
  // a warm pool on each side, in its own low vault
  for (const [k, e] of [['w', -1], ['e', 1]]) {
    const m = f[k][0], c = f[k][4](-11), hole = [c - 2.8, c + 2.8, 0, 5.4]; K.veneer(b, m, -f[k][1], f[k][1], bands, { holes: [hole], du: 3 })
    const q = (u, v, h) => m(c + u, v, h); K.overArch(b, q, 2.8, 2.6, 2.8, 5.4, S.giallo, { n: 10 }); K.archWay(b, q, 2.8, 2.6, 2.65, S.cipollino, 0x5f9fae, 10); const bk = (u, v, h) => q(u, v, h - 2.65); pane(b, bk, -2.8, 2.8, 0, 2.6, 0, S.cipollino); endWall(b, bk, 2.8, 2.6, 2.8, 0x5f9fae); stones(b, q, 2.8, 0.36, 2.6, WHITE, { n: 11, other: S.porphyry })
    const [x0, x1, z0, z1] = warmPools[0], a = min(e * x0, e * x1), g = max(e * x0, e * x1); W.water(b, a + (e > 0 ? 0.3 : 0), g - (e < 0 ? 0.3 : 0), z0, z1, F + 0.42, { tone: W.HOT, waves: 6, seed: 4 + e }); b.box(e * 4.76, F, -11, 0.36, 0.6, 5.6, WHITE, 'lrt'); W.jet(b, bk, 0, 1.9, 0.44, { reach: 0.9, tone: W.HOT })
  }
  for (const k of ['n', 's']) { const h = [[-2, 2, 0, 5]]; K.veneer(b, f[k][0], -4.6, 4.6, bands, { holes: h, du: 3 }) } cornice(b, f, 6.1, 0.45)
  barrel(b, R, 'z', 6.5, 3.6, { n: 10, m: 6, field: 0xb8433a, panel: (i, j) => ((i + j) % 2 ? 0xf0dfbc : null), gem: GOLD, ends: 0xd9a24a })
  slabs(b, R, 1.55, [S.giallo, WHITE], { inset: (i, j) => ((i + j) % 2 ? S.porphyry : S.serpentine) })
  for (const [n, t] of [[-17.75, 6.3], [0.2, 6.8]]) for (const e of SIDES) { const m = faceTo(e * 2, n, (-e * pi) / 2, F); K.veneer(b, m, -t / 2, t / 2, [[0, 0.9, S.porphyry], [0.9, 5, 'giallo']], { du: 4 }) }
  for (const [z0, z1] of [[-20.9, -14.6], [-3.2, 3.6]]) { slab(b, -2, 2, z0, z1, F + 0.012, S.bardiglio); pane(b, under(0, F + 5, (z0 + z1) / 2), -2, 2, (z0 - z1) / 2, (z1 - z0) / 2, 0, 0x5f9fae) } // two low ways: heat stays in
  for (const [z, yaw] of [[-20.85, pi], [-14.65, 0]]) { const m = faceTo(0, z, yaw, F); for (const s of SIDES) bar(b, m, s * 2.25, 0, s * 2.25, 5, 0.5, 0.16, WHITE); bar(b, m, -2.7, 5.3, 2.7, 5.3, 0.6, 0.3, WHITE) }
  if (near(b)) { hang(b, 1, 0, F + 9.9, -9, 4.6, 8); for (const e of SIDES) { torchAt(b, e * 4.5, F + 3.6, -5.6, (-e * pi) / 2); lamp(b, e * 4, F + 3.9, -5.6, 4.5, 0.6) } }
}
function sweatSide(b, e, q) {
  // the low passage, red and dim
  const A = ROOMS.passage, f = facesOf(A), bands = [[0, 1, dim(S.porphyry, 0.9)], [1, 3.2, 0xb5463a], [3.2, 3.4, GOLD], [3.4, 3.7, 0xf0dfbc]]
  const care = doorNamed('passage care'); K.veneer(b, f.n[0], -f.n[1], f.n[1], bands, { du: 4 }); K.veneer(b, f.s[0], -f.s[1], f.s[1], bands, { holes: [[f.s[4](care[1]), f.s[4](care[0]), 0, 6], [f.s[4](8.02), f.s[4](4.85), 0, H.wayHigh]], du: 4 }); K.veneer(b, f.e[0], -1.6, 1.6, bands, { holes: [[-1.5, 1.5, 0, 4.2]] }); K.veneer(b, f.w[0], -1.6, 1.6, bands, { du: 4 })
  barrel(b, A, 'x', 3.7, 1.6, { n: 6, m: 14, field: 0xe9d3aa, panel: (i, j) => (j % 2 ? 0xc9574a : null), ends: 0xe9d3aa }); slabs(b, A, 1.6, [0xe7d8d2, S.giallo], {})
  if (near(b)) for (const x of [14, 23, 40]) { torchAt(b, x, F + 2.6, -5.36, 0); lamp(b, e * x, F + 2.9, -4.9, 5, 0.6) }
  doorTrim(b, doorNamed('passage sweat'), SHADE)
  // ---- where they rub you down
  const R = ROOMS.care, g = walls(b, R, [[0, 1.1, q.deep, 0.05], [1.1, 3.8, q.soft], [3.8, 4.1, q.other], [4.1, 6, PALE]], { sides: 'swe' }); K.veneer(b, g.n[0], -6, 6, [[0, 6, q.soft]], { holes: [[-4.4, 4.4, 0, 6]] }); cornice(b, g, 5.6, 0.4)
  barrel(b, R, 'z', 6, 4.6, { n: 10, m: 6, field: 0xf0dfbc, panel: (i, j) => ((i + j) % 2 ? [0xc9dcd6, 0xe9c9a8][j % 2] : null), gem: GOLD, ends: 0xf0dfbc }); W.halfWindow(b, g.s[0], 3.7, 6.3, { glass: SKY, back: 0.05 }); W.scales(b, onto(30, F, 4.1), -6, 6, -6.3, 6.3, { s: 2, colors: e > 0 ? [0x5f7f6c, 0xf2ead8, 0xe8c072, 0xf2ead8] : [0x8a3f45, 0xf2ead8, 0x8f8b86, 0xf2ead8] })
  for (const [x, z] of screens.slice(5)) b.at(x, F, z, () => slimCol(b, { ...K.orderOf(5.2, 0.34), shaft: S[q.shaft] })); b.box(30, F + 5.2, -2.2, 8.8, 0.82, 1.0, WHITE, 'fbd'); doorTrim(b, doorNamed('care out')); slab(b, 25.6, 34.4, -2.75, -1.65, F + 0.012, S.bardiglio)
  for (const [i, n] of ['couch', 'couch2'].entries()) { const [x, z, w, d] = inThings[n]; b.at(x, F, z, () => { for (const s of SIDES) for (const t of SIDES) b.box(s * (w / 2 - 0.2), 0, t * (d / 2 - 0.15), 0.16, 0.5, 0.16, BRONZE, 'fblr'); b.box(0, 0.5, 0, w, 0.12, d, P.wood, 'fblrtd'); b.box(0, 0.62, 0, w - 0.06, 0.2, d - 0.06, i ? q.cloth : 0x2f8fa3, box5) }); if (near(b) && !i) W.bather(b, x, F + 1.05, z, pi / 2, { pose: 'lie', c: W.TOWEL }) }
  { const [x, z, w, d, h] = inThings.shelf; b.box(x, F, z, w, 0.9, d, P.wood, 'fblrt'); for (const y of [1.45, 2.05]) b.box(x - 0.1, F + y, z, w - 0.2, 0.08, d, P.wood, 'fblrtd'); if (near(b)) for (let i = 0; i < 9; i++) for (const y of [0.9, 1.53]) { const c = [0x5aa39a, P.clay, 0xd9a24a, 0xe8e0cc][(i + round(y)) % 4]; i % 4 === 3 ? b.box(x, F + y, z - 2.2 + i * 0.55, 0.4, 0.3, 0.42, [W.TOWEL, q.cloth][i % 2], box5) : b.at(x, F + y, z - 2.2 + i * 0.55, () => b.lathe([[0.08, 0], [0.15, 0.14], [0.05, 0.3], [0.08, 0.4]], 5, c)) }
    if (near(b)) { const m = g.w[0]; for (let i = 0; i < 4; i++) { const u = g.w[4](8.6 + i * 0.35); bar(b, m, u, 2.6, u, 2.1, 0.06, 0.1, BRONZE, 0.05); bar(b, m, u, 2.1, u + 0.14, 1.75, 0.08, 0.14, 0xc99048, 0.08) } } } // skin scrapers on their hooks
  hang(b, e, 30, F + 10.4, 4.4, 5.6, 8)
  // ---- the dry sweating room: hot floor, hot walls, round ends, benches in two steps
  const Q = ROOMS.sweat, s = walls(b, Q, [[0, 1.0, dim(S.porphyry, 0.85)], [1.0, 4.6, 0xb5463a], [4.6, 4.9, GOLD], [4.9, 5.4, 0xe9d3aa]], {}); cornice(b, s, 5.0, 0.4); barrel(b, Q, 'x', 5.4, 6.9, { n: 12, m: 6, field: 0xe9d3aa, panel: (i, j) => ((i + j) % 2 ? 0xc9574a : null), gem: GOLD, ends: 0xe9d3aa }); win(b, s.s[0], -4.2, 2.6, 1.9, 4.4, { glass: 0xf0c890, cols: 3, rows: 2 }); win(b, s.s[0], 4.2, 2.6, 1.9, 4.4, { glass: 0xf0c890, cols: 3, rows: 2 })
  W.waves(b, onto(58, F, 2.4), -8, 8, -8, 8, { s: 2, dark: 0x8f3a3a, pale: IVORY }); doorTrim(b, doorNamed('yard sweat'), SHADE)
  for (const n of ['sweatA', 'sweatB', 'sweatC']) { const [x, z, w, d] = inThings[n], back = n === 'sweatA' ? [-1, 0] : n === 'sweatB' ? [1, 0] : [0, 1], L = [w, d]; b.box(x, F, z, w, 0.48, d, WHITE, box5); const w2 = back[0] ? w * 0.45 : w, d2 = back[1] ? d * 0.45 : d; b.box(x + back[0] * (w - w2) / 2, F + 0.48, z + back[1] * (d - d2) / 2, w2, 0.46, d2, PALE, box5) }
  b.at(58, F, 1.6, () => brazier(b, 1.15)); lamp(b, e * 58, F + 2.3, 1.6, 9, 1.1)
}
// The round room is drawn as a sixteen-sided one: a flat face at each of the eight bays, flat piers between.
const FACE = 0.2892, R0 = 12.63 // half the angle of a bay's face; radius at the corners
const bayMap = (k, d = 12.1) => { const a = (k * pi) / 4; return faceTo(d * sin(a), H.z - d * cos(a), -a, F) }
function hotRoom(b) {
  const TIER = 9.6, half1 = H.half, spring = 5.6, C2 = [0, H.z], corner = (a, y, r = R0) => [r * sin(a), F + y, H.z - r * cos(a)]
  const lowBands = [[0, 1.0, S.serpentine], [1.0, 4.8, 'giallo'], [4.8, 5.2, WHITE], [5.2, 8.6, 'pavonazzetto'], [8.6, TIER, S.porphyry]], highBands = [[TIER, 10.4, WHITE], [10.4, 16.2, 'pavonazzetto'], [16.2, H.spring, WHITE]]
  for (let k = 0; k < 8; k++) {
    const m = bayMap(k), w = k ? 3.6 : 2.55, lit = k >= 2 && k <= 6, a = (k * pi) / 4
    const hole = k ? [-half1, half1, 0, 8.72] : [-2, 2, 0, 5]
    K.veneer(b, m, -w, w, lowBands, { holes: [hole], du: 3.7 })
    if (k) {
      K.overArch(b, m, half1, spring, half1, 8.72, S.pavonazzetto, { n: 12 }); stones(b, m, half1, 0.45, spring, WHITE, { n: 13, other: S.giallo, h: 0.1 }); K.archWay(b, m, half1, spring, H.deep - 12.1, k % 2 ? S.cipollino : S.giallo, 0x4f93a4, 12)
      const bk = bayMap(k, H.deep); pane(b, bk, -half1, half1, 0, spring, 0, 0xdfeae2); endWall(b, bk, half1, spring, half1, lit ? 0xdfeae2 : 0x2f6f8c, 12)
      if (lit) win(b, bk, 0, 4.7, 2.2, 8.1, { glass: [1.3, 1.25, 1.02], cols: 4, rows: 4, glow: 0.7 }); else { K.framed(b, bk, -2.6, 2.6, 1.6, 5.2, S.porphyry, BLUE, { t: 0.18 }); W.seaBeast(b, bk, 0, 3.0, 4.2, { what: 'horse', ink: GOLD, eye: DARK, h: 0.1 }) }
      // the pool, a step up; hot water runs in from bronze mouths
      b.at(0, 0, 0, () => on(b, m, 0, 0, 0, () => { const L = half1 * 2; b.box(0, 0, 0.02, L - 0.02, 0.62, 0.46, WHITE, 'fbt'); b.box(0, 0.16, 0.04, L - 0.5, 0.3, 0.5, k % 2 ? S.porphyry : S.serpentine, 'f'); b.box(0, 0, 0.42, L - 0.8, 0.26, 0.38, PALE, 'flrt'); W.water(b, -half1 + 0.02, half1 - 0.02, -4.75, -0.2, 0.42, { tone: W.HOT, waves: 8, seed: k * 2 }) }))
      for (const u of [-2.3, 2.3]) W.jet(b, bk, u, 1.55, 0.44, { reach: 0.85, tone: W.HOT })
    } else { for (const s of SIDES) bar(b, m, s * 2.2, 0, s * 2.2, 5, 0.4, 0.14, WHITE); bar(b, m, -2.55, 5.25, 2.55, 5.25, 0.5, 0.26, WHITE) }
    // upper windows
    K.veneer(b, m, -w, w, highBands, { du: 3.7 }); if (k && k !== 0) win(b, m, 0, 4.4, 10.9, 15.9, { glass: lit ? [1.3, 1.25, 1.02] : 0x8fb7bd, cols: 4, rows: 4, glow: 0.7 }); else K.framed(b, m, -1.9, 1.9, 11, 15.6, S.porphyry, BLUE, { t: 0.2 })
  }
  // the piers
  for (let k = 0; k < 8; k++) {
    const a0 = (k * pi) / 4 + (k ? FACE : 0.2034), a1 = ((k + 1) * pi) / 4 - (k === 7 ? 0.2034 : FACE), p = corner(a0, 0), q = corner(a1, 0), a = (a0 + a1) / 2, l = hypot(p[0] - q[0], p[2] - q[2]) / 2, c = [(p[0] + q[0]) / 2, (p[2] + q[2]) / 2], m = faceTo(c[0], c[1], -a, F), way = k === 0 || k === 7
    // seen from inside, right is towards smaller angles
    const off = way ? hypot(c[0], c[1] - H.z) * Math.tan((k ? tau - H.way : H.way) - a) * -1 : 0, hole = way ? [[off - H.wayHalf, off + H.wayHalf, 0, H.wayHigh]] : []
    K.veneer(b, m, -l, l, lowBands, { holes: hole, du: 3 }); K.veneer(b, m, -l, l, highBands, { du: 3 })
    if (!way) { for (const s of SIDES) on(b, m, s * (l - 0.42), 0, 0.02, () => K.pilaster(b, { w: 0.6, h: TIER - 1, shaft: S.porphyry, cap: 0.9, base: 0.4 })); nook(b, (u, v, h) => m(u, v, h + 0.25), 0, 1.3, 1.1, 2.9, 0.22, { back: BLUE, side: PALE, t: 0.1, gable: true }); on(b, m, 0, 1.3, 0.3, () => doll(b, k % 2 ? 'lady' : 'king', { stone: WHITE, robe: PALE, cloak: ROBES[k % 7], metal: GOLD, fine: 0, spear: false }), 0, 2.5) }
    else { for (const s of SIDES) bar(b, m, off + s * (H.wayHalf + 0.12), 0, off + s * (H.wayHalf + 0.12), H.wayHigh, 0.24, 0.16, WHITE); bar(b, m, off - H.wayHalf - 0.3, H.wayHigh + 0.2, off + H.wayHalf + 0.3, H.wayHigh + 0.2, 0.4, 0.3, WHITE); K.framed(b, m, off - 1.4, off + 1.4, 5.5, 8.2, S.serpentine, WHITE, { t: 0.16 }) }
    for (const s of SIDES) on(b, m, s * (l - 0.42), TIER + 0.3, 0.02, () => K.pilaster(b, { w: 0.56, h: H.spring - TIER - 0.8, shaft: S.giallo, cap: 0.8, base: 0.4 }))
  }
  // the slanting ways through the two piers beside the door
  half(b, (e) => { const s = sin(H.way), c = cos(H.way), P = (o, l, y) => [l * s + o * c, F + y, H.z - l * c + o * s], h = H.wayHigh, W1 = H.wayHalf, end = (o) => (H.z + 2.2 - o * 0 + o * s) / c // where the way meets the passage's near wall, z = -2.2
    for (const k of SIDES) { const o = k * W1, L1 = (H.z + 2.2 + o * s) / c, q = [P(o, 12.3, 0), P(o, L1, 0), P(o, L1, h), P(o, 12.3, h)]; b.quad(...(k > 0 ? q.reverse() : q), S.porphyry, 0.85, 0.85, 0.85, 0.85) }
    const La = (H.z + 2.2 - W1 * s) / c, Lb = (H.z + 2.2 + W1 * s) / c; b.quad(P(-W1, 12.2, 0.012), P(W1, 12.2, 0.012), P(W1, Lb, 0.012), P(-W1, La, 0.012), S.bardiglio); b.quad(P(-W1, La, h), P(W1, Lb, h), P(W1, 12.2, h), P(-W1, 12.2, h), 0xc9574a, 0.8, 0.8, 0.8, 0.8) })
  // cornices
  const ring = (y, high, out) => b.at(0, F, H.z, () => b.lathe([[R0, y, 0.6], [R0 - out * 0.4, y + high * 0.35], [R0 - out * 0.45, y + high * 0.55, 0.7], [R0 - out, y + high * 0.65, 0.8], [R0 - out, y + high], [R0 + 0.1, y + high + 0.03]], 32, [PALE, WHITE, SHADE, WHITE, WHITE], tau, 0)); ring(TIER - 0.3, 0.8, 1.1); ring(H.spring - 0.55, 0.9, 1.0)
  // the dome: a gilded lattice over blue glass
  const n = 24, rows = 7, Q = (i, t, o = 0) => { const a = (i * tau) / n, f = ((t / rows) ** 0.94 * pi) / 2, r = (R0 - o) * cos(f); return [r * sin(a), F + H.spring + (H.rise - o * 0.9) * sin(f), H.z - r * cos(a)] }
  for (let i = 0; i < n; i++) for (let t = 0; t < rows; t++) {
    const k = 0.98 - 0.045 * t; b.quad(Q(i + 1, t), Q(i, t), Q(i, t + 1), Q(i + 1, t + 1), dim(GOLD, (i + t) % 2 ? 0.9 : 0.78), k, k, k, k); if (t === rows - 1) continue
    const g = 0.15, o = 0.2, o2 = 0.3; b.quad(Q(i + 1 - g, t + g, o), Q(i + g, t + g, o), Q(i + g, t + 1 - g, o), Q(i + 1 - g, t + 1 - g, o), b.jit([0x1f5f80, 0x2b7f86, 0x24506b][(i + t) % 3], 0.04)); if (t < 5) { const c = 0.5, z = 0.17 - t * 0.012; b.quad(Q(i + c + z, t + c, o2), Q(i + c, t + c - z * 1.2, o2), Q(i + c - z, t + c, o2), Q(i + c, t + c + z * 1.2, o2), (i + t) % 2 ? 0xf6e6b4 : 0xe8b04a) }
  }
  b.at(0, F + H.spring + H.rise - 0.62, H.z, () => { b.lathe([[1.7, 0.25], [1.25, 0], [0.5, 0.05], [0, -0.35]], 16, [WHITE, GOLD, S.porphyry], tau, 0) })
  // the floor: rings of wedges round a great disc
  const cz = H.z, rg = [[12.6, 11.5, S.serpentine, S.serpentine, 32], [11.4, 8.2, WHITE, S.giallo, 24], [8.1, 7.3, S.porphyry, S.porphyry, 24], [7.2, 4.1, 0xe7d8d2, 0x8f8b86, 16], [4.0, 3.4, S.giallo, S.giallo, 16]]
  b.at(0, F, cz, () => { b.lathe([[12.9, 0], [0, 0]], 32, 0xb89a7a); for (const [r1, r2, c1, c2, m] of rg) for (let i = 0; i < m; i++) { const a = (i * tau) / m, c = ((i + 1) * tau) / m, f = (t, r) => [sin(t) * r, 0.014, cos(t) * r]; b.quad(f(a, r1), f(c, r1), f(c, r2), f(a, r2), b.jit(i % 2 ? c1 : c2, 0.04)) } b.at(0, 0.014, 0, () => b.lathe([[3.3, 0], [0, 0]], 16, S.porphyry)); for (let i = 0; i < 8; i++) { const a = (i * tau) / 8, f = (t, r) => [sin(t) * r, 0.03, cos(t) * r]; b.quad(f(a - 0.14, 1.1), f(a, 0.2), f(a + 0.14, 1.1), f(a, 3.1), WHITE); const g = a + pi / 8; b.quad(f(g, 6.7), f(g - 0.13, 5.6), f(g, 4.5), f(g + 0.13, 5.6), S.porphyry) } })
  for (const [k, u, c] of hotBathers) { const [x, z] = hotPoint(k, u * 12, 14.4), a = (k * pi) / 4; W.bather(b, x, F + 0.42, z, -a, { pose: 'wade', c, tone: W.HOT, hair: [0x3a1f1c, 0x8f8a84, 0x6a4028][k % 3] }) }
  if (near(b)) { for (let k = 1; k < 7; k++) { const a = ((k + 0.5) * pi) / 4, x = 12.1 * sin(a), z = H.z - 12.1 * cos(a); for (const s of SIDES) { const t = a + s * 0.075; torchAt(b, 12.36 * sin(t), F + 5.3, H.z - 12.36 * cos(t), -a) } lamp(b, 11.5 * sin(a), F + 5.8, H.z - 11.5 * cos(a), 8, 1) } hang(b, 1, 0, F + 27.6, H.z, 16.5, 16, 3.2) }
}
function hot(b) { if (!near(b)) return b.at(0, 0, 0, () => slab(b, -4, 4, -12, -4, F, S.giallo)); warmRoom(b); half(b, (e, q) => sweatSide(b, e, q)); hotRoom(b); people(b, (x, z) => z > -9) }
// Sunlight in the round room: it stands at the height of a summer afternoon. SUN: where it stands, in the model's axes.
const SUN = (() => { const c = cos(-0.733), s = sin(-0.733), [x, y, z] = [-86, 142, 65]; return [x * c - z * s, y, x * s + z * c] })()
const sunShape = (k) => { const m = bayMap(k, 12.0), w = 2.05, v0 = 11.1, vs = 13.7; return [[-w, v0], [w, v0], [w, vs], ...range(5).map((i) => { const a = ((i + 1) * pi) / 6; return [cos(a) * w, vs + sin(a) * w] }), [-w, vs]].map(([u, v]) => m(u, v, 0)) }
const fall = ([x, y, z], to = F + 0.05) => { const t = (y - to) / SUN[1]; return [x - SUN[0] * t, to, z - SUN[2] * t] }
const clip = ([x, y, z], r = 11.75) => { const d = hypot(x, z - H.z); return d < r ? [x, y, z] : [(x * r) / d, y, H.z + ((z - H.z) * r) / d] }
function sunlight(b) { for (const k of [3, 4, 5]) { const p = sunShape(k).map((q) => clip(fall(q))), c = p.reduce((a, q) => a.map((v, i) => v + q[i] / p.length), [0, 0, 0]); for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], q = (P1, t) => P1.map((v, j) => c[j] + (v - c[j]) * t); b.both(() => { b.tri(c, q(A, 0.94), q(B, 0.94), [1.5, 1.32, 0.86]); const y = (P1) => [P1[0], P1[1] - 0.012, P1[2]]; b.tri(y(c), y(A), y(B), [1.2, 0.98, 0.6]) }) } } }
function shafts(b) { for (const k of [3, 4, 5]) { const p = sunShape(k), n = p.length, rows = 5; for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const P1 = (q, t) => { const f = clip(fall(q)); return q.map((v, l) => v + (f[l] - v) * t) }, a = p[i], c = p[(i + 1) % n], K1 = (t) => 0.05 * (1 - t) + 0.016; b.quad(P1(a, j / rows), P1(c, j / rows), P1(c, (j + 1) / rows), P1(a, (j + 1) / rows), [1, 0.88, 0.62], K1(j / rows), K1(j / rows), K1((j + 1) / rows), K1((j + 1) / rows)) } } }
// ---------------------------------------------------------------- LIBRARY
function library(b) {
  const L = D.library, y = LF, hi = L.high, cx = L.door, cz = (L.z0 + L.z1) / 2; if (!near(b)) return slab(b, L.x0, L.x1, L.z0, L.z1, y, WHITE)
  const f = { s: [faceTo(cx, L.z1, pi, y), 13.5], w: [faceTo(L.x0, cz, pi / 2, y), 7.6], e: [faceTo(L.x1, cz, -pi / 2, y), 7.6], n: [faceTo(cx, L.z0, 0, y), 13.5] }
  const bands = [[0, 0.7, S.serpentine], [0.7, 4.6, 0xf0d8a4], [4.6, 5.3, WHITE], [5.3, 9.0, 0xe8cfc4], [9.0, hi - 0.6, PALE]], NW = 1.55
  const cells = { s: [-11.4, -8.9, -6.4, 6.4, 8.9, 11.4], w: [-5, -2.5, 0, 2.5, 5], e: [-5, -2.5, 0, 2.5, 5] } // 16 below and 16 above: 32 book niches
  K.veneer(b, f.n[0], -13.5, 13.5, bands, { holes: [[-L.half, L.half, 0, 6.2]], du: 3.4 }); for (const k of ['s', 'w', 'e']) {
    K.veneer(b, f[k][0], -f[k][1], f[k][1], bands, { holes: k === 's' ? [[-3.2, 3.2, 0, 7.9]] : [], du: 3.4 })
    for (const u of cells[k]) for (const [v0, up] of [[1.15, 0], [5.7, 1]]) {
      const m = (a, v, h) => f[k][0](a, v, h + 0.5); b.at(0, 0, 0, () => {}); const w = NW, h = 2.9
      // a cupboard in the wall: dark back, three shelves of scrolls, doors open
      const g = f[k][0]; pane(b, g, u - w / 2, u + w / 2, v0, v0 + h, 0.05, 0x4a2a1c, 0.8, 0.8, 0.9, 0.9); for (const s of SIDES) bar(b, g, u + s * (w / 2 + 0.09), v0, u + s * (w / 2 + 0.09), v0 + h, 0.18, 0.34, WHITE); bar(b, g, u - w / 2 - 0.26, v0 + h + 0.1, u + w / 2 + 0.26, v0 + h + 0.1, 0.22, 0.42, WHITE); bar(b, g, u - w / 2 - 0.2, v0 - 0.08, u + w / 2 + 0.2, v0 - 0.08, 0.16, 0.42, WHITE)
      for (let j = 0; j < 3; j++) { const y1 = v0 + 0.08 + j * 0.95; if (j) bar(b, g, u - w / 2, y1 - 0.05, u + w / 2, y1 - 0.05, 0.07, 0.3, P.wood); const n = up ? 3 : 5; for (let i = 0; i < n; i++) { if (fleck(i + j * 5, u + v0) < 0.16) continue; const x = u - w / 2 + 0.16 + ((w - 0.3) * (i + 0.2)) / n, r = up ? 0.15 : 0.115, H1 = 0.32 + 0.3 * fleck(i, u + j), p = (a, d) => g(x + a + r, y1 + d, 0.26); b.quad(p(-r, 0), p(r, 0), p(r, H1), p(-r, H1), [0xf0dcb0, 0xe2c58a, 0xd9b478][(i + j) % 3]); b.quad(g(x + r * 0.5, y1 + H1 * 0.55, 0.275), g(x + r * 1.5, y1 + H1 * 0.55, 0.275), g(x + r * 1.5, y1 + H1 * 0.8, 0.275), g(x + r * 0.5, y1 + H1 * 0.8, 0.275), [0xb0301f, 0x2b7f86, 0x5f8a5a][(i * 2 + j) % 3]) } }
    }
    const l = f[k][1], gap = k === 's' ? [[-l, -3.4], [3.4, l]] : [[-l, l]]; for (const [a, c] of gap) { K.run(b, f[k][0], a, c, [[0, 4.75, 0.7], [0.55, 4.95, 0.7], [0.55, 5.15], [0, 5.2]], [WHITE, PALE, WHITE], { step: 5 }); if (near(b)) for (let u = a + 0.3; u < c; u += 2.5) K.run(b, f[k][0], u - 0.03, u + 0.03, [[0.45, 5.15], [0.45, 5.75]], BRONZE) }
  }
  // Minerva in her great niche
  { const m = f.s[0], q = (u, v, h) => m(u, v, h); K.overArch(b, q, 3.2, 4.7, 3.2, 7.9, 0xe8cfc4, { n: 12 }); const n = 10, C1 = (i, r, v) => { const a = (i * pi) / n; return m(-cos(a) * r, v, -sin(a) * 1.0) }; for (let i = 0; i < n; i++) { b.quad(C1(i + 1, 3.2, 0), C1(i, 3.2, 0), C1(i, 3.2, 4.7), C1(i + 1, 3.2, 4.7), i % 2 ? S.porphyry : dim(S.porphyry, 0.85)); for (let j = 0; j < 4; j++) { const e = (t) => (t * pi) / 8, Z = (ii, t) => { const a = (ii * pi) / n; return m(-cos(a) * 3.2 * cos(e(t)), 4.7 + 3.2 * sin(e(t)), -sin(a) * cos(e(t))) }; b.quad(Z(i + 1, j), Z(i, j), Z(i, j + 1), Z(i + 1, j + 1), i % 2 ? GOLD : BLUE, 0.9, 0.9, 0.85, 0.85) } }
    stones(b, q, 3.2, 0.45, 4.7, WHITE, { n: 13, other: S.giallo, h: 0.12 }); for (const s of SIDES) on(b, m, s * 4.1, 0.34, 0.55, () => slimCol(b, { ...K.orderOf(5.3, 0.34), shaft: S.giallo }))
    b.at(cx, y, 113.6, () => { pedestal(b, 2.0, 1.5, S.serpentine); b.at(0, 1.5, 0, () => minerva(b), 0, 4.0) }, pi) }
  // three low steps round the walls
  for (const [d, h] of [[1.85, 0.17], [1.35, 0.34]]) { const w = d, t = 0.02; b.box(L.x0 + w / 2, y, cz, w, h, L.z1 - L.z0, WHITE, 'rt'); b.box(L.x1 - w / 2, y, cz, w, h, L.z1 - L.z0, WHITE, 'lt'); b.box(cx, y, L.z1 - w / 2, L.x1 - L.x0 - 2 * w, h, w, WHITE, 'bt') }
  // windows over the lower roof of the neighbours, a coffered ceiling
  for (const u of [-9, -3, 3, 9]) win(b, f.n[0], u, 3, 8.2, 11.4, { glass: SKY, cols: 3, rows: 2 })
  K.beam(b, f.n[0], -13.5, 13.5, hi - 0.7, 0.7, { plain: true }); K.beam(b, f.s[0], -13.5, 13.5, hi - 0.7, 0.7, { plain: true }); K.beam(b, f.w[0], -7.6, 7.6, hi - 0.7, 0.7, { plain: true }); K.beam(b, f.e[0], -7.6, 7.6, hi - 0.7, 0.7, { plain: true })
  slab(b, L.x0, L.x1, L.z0, L.z1, y + hi + 0.45, 0x7a4a2c); K.coffers(b, under(cx, y + hi, cz), -13.5, 13.5, -7.6, 7.6, { nu: 9, nv: 5, deep: 0.4, rim: 0.3, stone: 0xb97a44, back: BLUE })
  slabs(b, [L.x0, L.x1, L.z0, L.z1], 1.95, [WHITE, S.giallo], { y, inset: (i, j) => ((i + j) % 2 ? S.serpentine : S.porphyry) })
  K.doorway(b, faceTo(cx, L.z0, 0, y), L.half, 6.2, 3, { t: 0.5, lintel: 0.7 }); for (let i = 0; i < 2; i++) b.box(cx, G, D.back.z + 0.5 + i * 0.25 + 1.3, 2 * L.half, 0.17 * (i + 1), 2.6 - i * 0.5, WHITE, 'bt')
  for (const n of ['tableA', 'tableB']) { const [x, z, w, d, h] = libThings[n]; b.box(x, y + 0.83, z, 1.2, 0.12, 3.6, P.wood, 'fblrtd'); for (const s of SIDES) b.box(x, y, z + s * 1.4, 0.96, 0.83, 0.16, WHITE, 'fblr'); for (let i = 0; i < 4; i++) { const zz = z - 1.3 + i * 0.85; b.limb([x - 0.35, y + 0.95 + 0.07, zz], [x + 0.35, y + 0.95 + 0.07, zz + 0.15], 0.07, 0.07, 0xf0dcb0, 5); if (i === 1) b.quad([x - 0.5, y + 0.95 + 0.012, zz + 0.75], [x + 0.5, y + 0.95 + 0.012, zz + 0.75], [x + 0.5, y + 0.95 + 0.012, zz + 0.3], [x - 0.5, y + 0.95 + 0.012, zz + 0.3], 0xf6e8c4) } }
  for (const n of ['lampA', 'lampB']) { const l = lampOn(b, libThings[n][0], libThings[n][1], y); b.lamps.push([...l, 3.4]) } hang(b, 1, cx - 7, y + hi, 106.8, 5, 9, 1.8); hang(b, 1, cx + 7, y + hi, 106.8, 5, 9, 1.8)
}
function minerva(b) { K.figure(b, 'lady', { stone: WHITE, robe: [1.12, 1.0, 0.76], cloak: S.giallo, metal: GOLD, spear: false }); b.at(0, 0.6, 0, () => b.at(0, 0, 0, () => b.lathe([[0.155, 0, 0.8], [0.165, 0.12], [0.13, 0.2]], 8, GOLD), 0, [1, 1, 0.76])); b.at(0, 0.97, -0.005, () => b.lathe([[0.07, -0.03], [0.072, 0.02], [0.03, 0.07], [0, 0.075]], 8, GOLD)); b.box(0, 1.01, -0.02, 0.022, 0.09, 0.16, S.porphyry, box5); b.limb([-0.27, 0, 0.13], [-0.27, 1.16, 0.13], 0.012, 0.011, GOLD, 4); b.limb([-0.14, 0.77, 0], [-0.25, 0.72, 0.1], 0.04, 0.03, WHITE, 4, false); b.at(0.25, 0.17, 0.1, () => b.lathe([[0.18, 0], [0.12, 0.04], [0, 0.06]], 10, [GOLD, S.serpentine]), 0.4, 1, pi / 2) }
// ---------------------------------------------------------------- OUTSIDE: the bath house
const FACES = [['f', 0], ['b', pi], ['r', pi / 2], ['l', -pi / 2]]
// A mass of brick: x0..x1, z0..z1, from y0 to y1, its top a terrace of rosy mortar with a low wall round it. sides: which of 'fblr' to draw.
function mass(b, x0, x1, z0, z1, y0, y1, { sides = 'fblr', color = BRICK, top = MORTAR, edge = 0.5, plain = false } = {}) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, M = { f: [faceTo(cx, z1, 0), w], b: [faceTo(cx, z0, pi), w], r: [faceTo(x1, cz, pi / 2), d], l: [faceTo(x0, cz, -pi / 2), d] }
  for (const k of sides) { const [m, l] = M[k], n = near(b) && !plain ? max(1, round((y1 - y0) / 2.6)) : 1; for (let i = 0; i < n; i++) skin(b, m, -l / 2, l / 2, y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n, mix(color, BRICK2, 0.35 * ((i * 2) % 3) / 2), { du: near(b) ? 9 : 200, dv: 99, vary: near(b) ? 0.035 : 0 }) }
  if (top) { slab(b, x0, x1, z0, z1, y1, top); if (near(b) && edge) for (const k of 'fblr') { const [m, l] = M[k]; b.box(k === 'l' ? x0 + 0.2 : k === 'r' ? x1 - 0.2 : cx, y1, k === 'f' ? z1 - 0.2 : k === 'b' ? z0 + 0.2 : cz, 'fb'.includes(k) ? w : 0.4, edge, 'fb'.includes(k) ? 0.4 : d, SHADE, box5) } else if (edge) for (const k of sides) { const [m, l] = M[k]; b.quad(m(-l / 2, y1 - 0.4, 0.12), m(l / 2, y1 - 0.4, 0.12), m(l / 2, y1 + 0.35, 0.12), m(-l / 2, y1 + 0.35, 0.12), SHADE) } }
}
// The outer walls: stucco drawn as marble blocks below, brick above with relieving arches, windows in two rows.
function outerWall(b, m, u0, u1, { doors = [], wins = [], high = D.wallTop, blind = [] } = {}) {
  const N = near(b), holes = doors.map(([u, w, h]) => [u - w, u + w, G, F + h]), S1 = 8.6
  skin(b, m, u0, u1, 0, G + 1.5, SHADE, { holes: doors.map(([u, w]) => [u - w, u + w, G, 99]), du: N ? 8 : 200, dv: 99, h: 0.1, vary: 0 }); if (N) skin(b, (u, v, h) => m(u, G + 1.5, 0.1 - v), u0, u1, 0, 0.1, WHITE, { holes: doors.map(([u, w]) => [u - w, u + w, -1, 9]), du: 99, vary: 0 })
  skin(b, m, u0, u1, G + 1.5, S1, STUCCO, { holes, du: N ? 3.2 : 200, dv: N ? 1.5 : 99, vary: N ? 0.03 : 0 }); skin(b, m, u0, u1, S1, high, BRICK, { du: N ? 5 : 200, dv: N ? 1.8 : 99, vary: N ? 0.06 : 0 })
  if (N) { K.run(b, m, u0, u1, [[0, S1 - 0.5, 0.7], [0.18, S1 - 0.35], [0.18, S1 - 0.1, 0.7], [0.3, S1], [0.3, S1 + 0.25], [0, S1 + 0.3]], [WHITE, PALE, WHITE, SHADE, WHITE], { step: 20 }); K.run(b, m, u0, u1, [[0, high - 0.8, 0.7], [0.26, high - 0.5, 0.7], [0.29, high], [0, high + 0.04]], [WHITE, PALE, WHITE], { step: 20 }) }
  else { const q = (v0, v1, c) => pane(b, m, u0, u1, v0, v1, 0.13, c); q(S1 - 0.35, S1 + 0.3, WHITE); q(high - 0.6, high, WHITE) }
  for (const [u, w, v0, v1, kind = 0] of wins) { if (N) { win(b, m, u, w, v0, v1, { glass: kind ? [0.62, 0.72, 0.66] : GLASS, cols: w > 3 ? 4 : 2, rows: w > 3 ? 4 : 2, glow: 1.1 }); if (v0 > S1) stones(b, (a, v, h) => m(u + a, v, h), w / 2 + 0.55, 0.5, v1 - w / 2, 0xdba678, { n: 9, other: 0xf0c79a, h: 0.06 }) } else b.lit(0.9, () => pane(b, m, u - w / 2, u + w / 2, v0, v1 - w * 0.1, 0.14, GLASS)) }
}
function doorPorch(b, m, u, w, h, q) { // a small temple front over a door: two columns, a gable; two steps
  const N = near(b); on(b, m, u, 0, 0, () => {
    if (!N) { b.box(0, G, 1, 6.6, 6.2, 2, WHITE, 'flrt'); b.quad([-w, G, 2.05], [w, G, 2.05], [w, F + h, 2.05], [-w, F + h, 2.05], DARK); return }
    b.box(0, 0, 1.0, 5.9, F, 2.0, SHADE, 'flrt'); b.box(0, 0, 1.55, 4.4, F - 0.17, 1.7, WHITE, 'flrt')
    for (const s of SIDES) b.at(s * 2.45, F, 1.35, () => slimCol(b, { ...K.orderOf(5.3, 0.34), shaft: q, fluted: false }))
    b.box(0, F + 5.3, 0.95, 6.1, 0.8, 1.9, WHITE, 'flrd'); b.box(0, F + 6.1, 1.0, 6.7, 0.24, 2.3, PALE, 'flrtd'); b.tri([-3.35, F + 6.34, 1.9], [3.35, F + 6.34, 1.9], [0, F + 7.75, 1.9], S.porphyry); for (const s of SIDES) { bar(b, (a, v, o) => [a, v, 1.9 + o], s * 3.35, F + 6.42, 0, F + 7.85, 0.26, 0.3, WHITE); const p = [[s * 3.5, F + 6.4, 2.25], [s * 3.5, F + 6.4, 0], [0, F + 7.95, 0], [0, F + 7.95, 2.25]]; b.quad(...(s > 0 ? p : p.reverse()), 0xcf5935) }
  })
}
function drumOut(b) { // the hot room from outside: piers and two tiers of windows, a stepped dome
  const N = near(b), top = F + H.spring + 1.2, r = H.out, cz = H.z, n = N ? 40 : 14, P1 = (a, q, y) => [q * sin(a), y, cz - q * cos(a)]
  const a0 = 1.36, a1 = tau - 1.36
  const lay = (y0, y1, c, q0 = r, q1 = r, whole = false) => { const s = whole ? 0 : a0, e = whole ? tau : a1; for (let i = 0; i < n; i++) { const p = s + ((e - s) * i) / n, k = s + ((e - s) * (i + 1)) / n; b.quad(P1(p, q0, y0), P1(p, q1, y1), P1(k, q1, y1), P1(k, q0, y0), N ? b.jit(c, 0.04) : c) } }
  lay(0, G + 1.4, SHADE, r + 0.12, r + 0.12); lay(G + 1.4, F + 8.9, STUCCO); lay(F + 8.9, F + 9.6, WHITE, r + 0.3, r + 0.3); if (N) lay(F + 9.6, F + 9.62, WHITE, r + 0.3, r); if (N) lay(F + 8.88, F + 8.9, SHADE, r, r + 0.3)
  for (let i = 0; i < (N ? 3 : 1); i++) { const h = (top - F - 9.6) / (N ? 3 : 1); lay(F + 9.6 + i * h, F + 9.6 + (i + 1) * h, mix(BRICK, BRICK2, i * 0.3), r, r, true) }
  lay(top - 0.1, top + 0.7, WHITE, r + 0.35, r + 0.42, true); if (N) lay(top - 0.12, top - 0.1, SHADE, r, r + 0.35, true); lay(top + 0.7, top + 0.72, SHADE, r + 0.42, r - 1.3, true)
  for (let k = 2; k <= 6; k++) { const a = (k * pi) / 4, m = faceTo(r * cos(0.15) * sin(a), cz - r * cos(0.15) * cos(a), pi - a), g = (u, v, h) => m(u, v, h + 0.24); if (N) { win(b, g, 0, 4.7, F + 2.2, F + 8.1, { glass: GLASS, cols: 4, rows: 4, glow: 1.3 }); win(b, g, 0, 4.4, F + 10.9, F + 15.9, { glass: GLASS, cols: 4, rows: 4, glow: 1.3 }) } else b.lit(1, () => { pane(b, g, -2.3, 2.3, F + 2.2, F + 7.8, 0.1, GLASS); pane(b, g, -2.2, 2.2, F + 10.9, F + 15.6, 0.1, GLASS) }) }
  for (let k = 1; k < 7; k++) { const a = ((k + 0.5) * pi) / 4, y0 = k > 1 && k < 6 ? 0 : D.wallTop - 3; b.at((r + 0.35) * sin(a), 0, cz - (r + 0.35) * cos(a), () => { b.box(0, y0, 0, 3.0, top - 0.1 - y0, 1.5, N ? BRICK : STUCCO, 'flr'); if (N) { b.box(0, y0, 0.05, 3.2, G + 1.5, 1.6, SHADE, 'flrt'); b.box(0, F + 8.9, 0.1, 3.3, 0.72, 1.7, WHITE, 'flrtd'); b.box(0, G + 1.5, 0.02, 3.04, F + 7.4 - G, 1.5, STUCCO, 'flr') } }, pi - a) }
  // the dome: three steps, then a smooth cap, crown at 31.2
  const steps = [[r - 1.1, top + 0.7], [r - 1.1, top + 2.4], [r - 2.9, top + 2.5], [r - 2.9, top + 4.2], [r - 4.7, top + 4.3], [r - 4.7, top + 5.8], [r - 6.3, top + 5.9]], cap = range(N ? 5 : 2).map((i, _, l) => { const t = (i + 1) / l.length, q = (r - 6.3) * cos((t * pi) / 2); return [max(0, q), top + 5.9 + (31.2 - top - 5.9) * sin((t * pi) / 2)] }), prof = N ? [...steps, ...cap] : [steps[0], steps[2], steps[5], ...cap]
  for (let j = 0; j < prof.length - 1; j++) { const [q0, y0] = prof[j], [q1, y1] = prof[j + 1], riser = N && abs(q0 - q1) < 0.01; for (let i = 0; i < n; i++) { const p = (i * tau) / n, k = ((i + 1) * tau) / n, c = N ? b.jit(riser ? 0xdba07c : MORTAR, 0.035) : MORTAR; q1 < 0.01 ? b.tri(P1(k, q0, y0), P1(p, q0, y0), [0, y1, cz], c) : b.quad(P1(k, q0, y0), P1(p, q0, y0), P1(p, q1, y1), P1(k, q1, y1), c) } }
}
function block(b) {
  const N = near(b), T = D.wallTop, X = D.bx, z0 = D.z0, z1 = D.z1
  // ---- the four outer walls
  const front = faceTo(0, z0, pi), row = (a, c, n) => range(n).map((i) => a + ((c - a) * i) / (n - 1)), up = row(-70.4, 70.4, 21).filter((u) => abs(u) > 16.5)
  const ds = [25.6, 57].flatMap((x) => SIDES.map((e) => [e * x, x < 30 ? 1.7 : 1.8, 4.6]))
  outerWall(b, front, -X, X, { doors: ds, wins: [...up.map((u) => [u, 2.6, 10.6, 14.6]), ...[17.5, 33.6, 38, 42.4, 48.6, 65.4, 71].flatMap((x) => SIDES.map((e) => [e * x, 2.0, 4.6, 7.6]))] })
  for (const [x, , h] of ds) { const [, w] = ds.find((d) => d[0] === x); doorPorch(b, front, x, w, h, x > 0 ? S.pavonazzetto : S.giallo) }
  if (N) { // the blank back of the pool's wall: three great blind arches, and who built it
    for (const u of [-10, 0, 10]) { stones(b, (a, v, h) => front(u + a, v, h), 2.6, 0.62, G + 3.4, WHITE, { n: 11, other: 0xe0a06c, h: 0.14 }); for (const s of SIDES) pane(b, front, u + s * 2.91 - 0.31, u + s * 2.91 + 0.31, G + 1.5, G + 3.4, 0.14, WHITE); pane(b, front, u - 2.0, u + 2.0, G + 1.9, G + 4.9, 0.05, 0xe0a88a); on(b, front, u, G, 0.5, () => { b.box(0, 0, 0.2, 3.6, 0.9, 1.4, WHITE, 'flr'); b.box(0, 0.9, 0.2, 3.8, 0.12, 1.6, PALE, 'flrtd'); b.lit(0.3, () => pane(b, onto(0, 1.04, 0.2), -1.6, 1.6, -0.5, 0.5, 0, W.WATER.mid)) }); W.jet(b, (a, v, h) => front(u + a, v, h), 0, G + 2.6, G + 1.05, { reach: 0.9 }) }
    pane(b, front, -13.5, 13.5, 10.0, 15.2, 0.16, WHITE); pane(b, front, -13.1, 13.1, 10.35, 14.85, 0.19, 0xb5553c); K.letters(b, front, 'IMP·CAES·M·AVRELIVS', 0, 13.25, 1.05, 23, { h: 0.2, color: GOLD }); K.letters(b, front, 'ANTONINVS·PIVS·AVG', 0, 11.75, 1.05, 23, { h: 0.2, color: GOLD }); K.letters(b, front, 'THERMAS·FECIT', 0, 10.6, 0.8, 11, { h: 0.2, color: GOLD })
    for (const e of SIDES) { torchAt(b, e * 14.4, 12.2, z0 - 0.04, pi); b.lamps.push([e * 14.2, 12.9, z0 - 0.7, 1.4, 4]); lamp(b, e * 7, 12.6, z0 - 4, 13, 0.36) }
  } else pane(b, front, -13.5, 13.5, 10, 15.2, 0.18, 0xb5553c)
  half(b, (e, q) => {
    const side = faceTo(X, (z0 + z1) / 2, pi / 2); outerWall(b, side, -39.25, 39.25, { wins: [...row(-34, 34, 10).map((u) => [u, 2.6, 10.6, 14.6]), ...[-30, -18, 18, 30].map((u) => [u, 2.2, 4.4, 7.6])] })
    if (N) for (const u of [-6.5, 0, 6.5]) { nook(b, (a, v, h) => side(a, v, h + 0.5), u, 3.4, 2.2, 3.8, 0.45, { back: q.deep, side: PALE, gable: true }); on(b, side, u, 3.42, 0.32, () => doll(b, u ? 'toga' : 'general', { stone: WHITE, robe: PALE, cloak: q.cloth, fine: 0 }), 0, 3.1) }
    // the garden side: tall windows to the afternoon sun
    const back = faceTo(47.5, z1, 0); outerWall(b, back, -30, 29, { doors: [[-17.5, 1.8, 4.4]], wins: [[-25, 4.2, 9.4, 15.6], [-17.5, 4.2, 9.4, 15.6], [-9.6, 4.2, 9.4, 15.6], [-1.5, 4.2, 9.4, 15.6], [6.4, 3.4, 3.2, 8.0, 1], [14.6, 3.4, 3.2, 8.0, 1], [6.4, 4.2, 9.4, 15.6], [14.6, 4.2, 9.4, 15.6], [23.6, 4.2, 9.4, 15.6], [23.6, 3, 3.4, 7.4], [-9.6, 3, 3.4, 7.4]] }); doorPorch(b, back, -17.5, 1.8, 4.4, S[q.shaft])
    // ---- roofs, half by half: front rooms, side rooms, hot rooms
    const tile = (x0, x1, za, zb, y, rise, along) => { // a two-sided tiled roof with closed ends
      const cx = (x0 + x1) / 2, cz = (za + zb) / 2, o = N ? 0.3 : 0
      if (along === 'z') { for (const s of SIDES) K.ribRoof(b, (u, t, h) => [cx + s * ((x1 - x0) / 2 + o) * (1 - t), y + rise * t + h, s > 0 ? zb + o - (zb - za + 2 * o) * u : za - o + (zb - za + 2 * o) * u], zb - za, { pitch: 3, rows: 2, rib: 0.5 }); for (const s of SIDES) { const z = s > 0 ? zb : za, p = [[x0, y, z], [x1, y, z], [cx, y + rise, z]]; b.tri(...(s > 0 ? p : [p[1], p[0], p[2]]), STUCCO) } }
      else { for (const s of SIDES) K.ribRoof(b, (u, t, h) => [s > 0 ? x0 - o + (x1 - x0 + 2 * o) * u : x1 + o - (x1 - x0 + 2 * o) * u, y + rise * t + h, cz + s * ((zb - za) / 2 + o) * (1 - t)], x1 - x0, { pitch: 3, rows: 2, rib: 0.5 }); for (const s of SIDES) { const x = s > 0 ? x1 : x0, p = [[x, y, zb], [x, y, za], [x, y + rise, cz]]; b.tri(...(s > 0 ? p : [p[1], p[0], p[2]]), STUCCO) } }
    }
    mass(b, 19.35, 46, z0 + 0.1, -39.7, 14, T - 0.35, { sides: N ? 'l' : 'l', edge: 0 }); tile(20.6, 31, -64.8, -40.6, T - 0.3, 2.4, 'z'); tile(31.4, 45, -64.8, -40.6, T - 0.3, 2.9, 'z')
    mass(b, 46, X - 0.1, z0 + 0.1, -56, 11, T - 0.35, { sides: 'f', edge: 0 }); mass(b, 66.7, X - 0.1, -56, -8.2, 16, T - 0.35, { sides: '', edge: 0 }); mass(b, 46, 66.7, -56, -8.2, 0, 0, { sides: '', top: null })
    if (N) { b.box(66.9, T - 0.36, -32.1, 0.4, 0.5, 47.8, SHADE, box5); b.box(56.4, T - 0.36, -56.2, 20.6, 0.5, 0.4, SHADE, box5) }
    mass(b, 22.4, 46.5, -39.7, -19.2, 14, 19.4, { sides: 'fbr', edge: 0 }); tile(22.4, 46.3, -39.3, -19.6, 19.45, 3, 'x'); if (N) for (const k of [0, pi]) W.halfWindow(b, faceTo(34, k ? -39.7 : -19.2, k), 1.2, 17.4, { glass: GLASS, posts: 0 })
    // the hot rooms' roofs: rosy vaults side by side on a lower terrace; light wells with grilles between
    mass(b, 18.4, X - 0.1, -19.2, z1 - 0.1, 11, T - 1.4, { sides: N ? 'l' : '', edge: 0 }); const vaultOut = (x0, x1, za, zb, y, r, along) => { const n = N ? 7 : 3, a = along === 'z', c = a ? (x0 + x1) / 2 : (za + zb) / 2, R = a ? (x1 - x0) / 2 : (zb - za) / 2, Z = (t, s) => { const g = (t - 0.5) * pi, q = c + R * sin(g), v = y + r * cos(g); return a ? [q, v, za + (zb - za) * s] : [x0 + (x1 - x0) * s, v, 2 * c - q] }; for (let i = 0; i < n; i++) for (let j = 0; j < (N ? 4 : 1); j++) { const M1 = N ? 4 : 1; b.quad(Z(i / n, j / M1), Z(i / n, (j + 1) / M1), Z((i + 1) / n, (j + 1) / M1), Z((i + 1) / n, j / M1), N ? b.jit(MORTAR, 0.05) : MORTAR) } for (const s of [0, 1]) for (let i = 0; i < n; i++) { const p = Z(0, s), q = Z(1, s); b.tri([(p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2], Z(i / n, s), Z((i + 1) / n, s), 0xdba07c) } }
    vaultOut(49, 67, -7, 11.6, T - 1.4, 3.2, 'x'); vaultOut(23.4, 36.6, -6, 11.6, T - 1.4, 2.6, 'z'); vaultOut(38, 47.4, -6, 11.6, T - 1.4, 2.2, 'z'); vaultOut(68.4, 75.6, -7, 11.6, T - 1.4, 1.6, 'z')
    for (const [x, z] of N ? [[21, -10.6], [41, -12.6]] : []) { b.box(x, T - 1.4, z, 4, 0.9, 4, SHADE, 'fblr'); b.box(x, T - 0.6, z, 3.4, 0.05, 3.4, DARK, 't'); b.at(x, 0, z, () => { for (let i = 0; i < 5; i++) b.box(-1.4 + i * 0.7, T - 0.55, 0, 0.12, 0.12, 3.8, P.iron, 'flrt') }) }
  })
  // the pool's open court: its rim seen from above
  if (N) { for (const s of SIDES) b.box(s * 19.9, T - 0.4, -55.4, 1.1, 0.75, 21, SHADE, box5); b.box(0, T - 0.4, z0 + 1.1, 40, 0.75, 2.1, SHADE, 'fbt'); skin(b, faceTo(0, -47.15, pi), -20, 20, F + D.pool.wall, T + 0.3, PALE, { du: 10 }); half(b, () => pane(b, faceTo(19.32, -55.4, -pi / 2), -8.3, 8.3, F + D.pool.wall - 0.02, T + 0.3, 0, PALE)); pane(b, faceTo(0, -63.62, 0), -20, 20, F + D.pool.wall - 0.02, T + 0.3, 0, PALE) }
  // ---- the cold hall rises over everything: three gables a side, with the half-round windows that light the vaults
  const c0 = -39.9, c1 = -19.0, xs = 22.6, y0 = 14, ye = 25.2, yr = 29.0, cz = (c0 + c1) / 2, bay = D.cold.bay
  mass(b, -xs, xs, c0, c1, y0, ye, { sides: 'fblr', edge: 0, top: null }); if (N) mass(b, -20, 20, -47.2, c0, T - 0.3, T + 0.2, { sides: '', edge: 0 }); else mass(b, -20, 20, -47.2, c0, T, T, { sides: '', edge: 0 }); mass(b, -19, 19, c1, -2, T - 1.4, T - 1.4, { sides: '', edge: 0 })
  for (const s of SIDES) K.ribRoof(b, (u, t, h) => [s > 0 ? -xs - 0.3 + (2 * xs + 0.6) * u : xs + 0.3 - (2 * xs + 0.6) * u, ye + (yr - ye) * t + h, cz + s * ((c1 - c0) / 2 + 0.4) * (1 - t)], 2 * xs, { pitch: 3, rows: 2, rib: 0.5 })
  for (const s of SIDES) { const m = faceTo(s * xs, cz, (s * pi) / 2), w = (c1 - c0) / 2; b.tri(m(-w, ye, 0), m(w, ye, 0), m(0, yr, 0), BRICK); if (N) { for (const t of SIDES) bar(b, m, t * (w + 0.5), ye - 0.1, 0, yr + 0.15, 0.5, 0.4, WHITE); W.halfWindow(b, m, 5.0, 19.3, { glass: GLASS, back: 0.05, glow: 1.2 }) } else pane(b, m, -4, 4, 20, 23, 0.1, GLASS) }
  for (const s of SIDES) for (let i = -1; i <= 1; i++) { const m = faceTo(i * bay, s > 0 ? c1 : c0, s > 0 ? 0 : pi), w = 6.3, g = yr - 0.7, deep = (c1 - c0) / 2
    b.tri(m(-w, ye - 0.3, 0.12), m(w, ye - 0.3, 0.12), m(0, g, 0.12), BRICK); pane(b, m, -w, w, y0, ye - 0.3, 0.12, STUCCO); if (N) for (const t of SIDES) bar(b, m, t * (w + 0.4), ye - 0.35, 0, g + 0.12, 0.5, 0.42, WHITE)
    for (const t of SIDES) { const p = [m(t * (w + 0.4), ye - 0.4, 0.4), m(0, g + 0.1, 0.4), m(0, g + 0.1, -deep), m(t * (w + 0.4), ye - 0.4, -0.3)]; b.quad(...(t > 0 ? p : p.reverse()), N ? b.jit(0xcf5935, 0.05) : 0xc95c38); if (N) for (let j = 1; j < 5; j++) { const f = (j + 0.5) / 5.5, A = m(t * (w + 0.4) * (1 - f), ye - 0.4 + (g + 0.5 - ye) * f, 0.42), B = m(t * (w + 0.4) * (1 - f), ye - 0.4 + (g + 0.5 - ye) * f, -0.3 - (deep - 0.3) * f + 0.1); b.limb([A[0], A[1] + 0.08, A[2]], [B[0], B[1] + 0.08, B[2]], 0.16, 0.16, 0xe37c47, 3, false) } }
    W.halfWindow(b, m, 5.1, 17.4, { glass: GLASS, back: 0.17, glow: 1.2, squash: 1.24 }) }
  drumOut(b)
}
// Two quads that every open court needs while the inside is away, and the closed doors.
function courtShell(b, what) {
  if (what === 'pool') { slab(b, -19.3, 19.3, -63.6, -47.2, F - 0.2, W.WATER.mid); const top = D.wallTop, w = [[0, -63.6, 0, 19.3], [0, -47.2, pi, 19.3], [-19.3, -55.4, pi / 2, 8.2], [19.3, -55.4, -pi / 2, 8.2]]; for (const [x, z, yaw, l] of w) pane(b, faceTo(x, z, yaw), -l, l, F - 0.2, F + D.pool.wall, 0, yaw === 0 ? S.giallo : 0xe9d3aa); if (b.level === 0) for (const x of D.pool.cols) b.box(x, F, -62.7, 1.2, 12, 1.2, S.greyGranite, 'flr'); return }
  for (const e of SIDES) { const a = min(e * 46, e * 66.7), c = max(e * 46, e * 66.7), cx = (a + c) / 2; slab(b, a, c, -56, -8.2, F, 0xe2c08c); for (const [x, z, yaw, l] of [[cx, -56, 0, 10.35], [cx, -8.2, pi, 10.35], [a, -32.1, pi / 2, 23.9], [c, -32.1, -pi / 2, 23.9]]) pane(b, faceTo(x, z, yaw), -l, l, F, F + 15.6, 0, 0xe9d3aa); b.box(cx, F + 6, -53.8, 20.7, 6, 4.4, 0xc95c38, 'ft'); b.box(cx, F + 6, -10.4, 20.7, 6, 4.4, 0xc95c38, 'bt'); b.box(e * 48.3, F + 6, -32.1, 4.6, 6, 39, 0xc95c38, 'lrt') }
}
const leaves = (b, m, half1, high) => { const N = near(b); if (!N) return pane(b, m, -half1, half1, 0, high, 0, 0x5a3420); for (const s of SIDES) { const a = min(0, s * half1), c = max(0, s * half1); pane(b, m, a, c, 0, high, 0, BRONZE); for (const [v0, v1] of [[0.3, high * 0.46], [high * 0.52, high - 0.3]]) { K.framed(b, m, a + 0.16, c - 0.16, v0, v1, dim(BRONZE, 0.72), dim(BRONZE, 1.15), { t: 0.1, h: 0.03 }) } bar(b, m, s * 0.2, high * 0.49, s * 0.42, high * 0.49, 0.22, 0.14, GOLD) } }
function shut(b) {
  courtShell(b, 'pool'); courtShell(b, 'yards')
  for (const e of SIDES) { leaves(b, faceTo(e * 25.6, -65.97, pi, F), 1.82, 4.6); leaves(b, faceTo(e * 57, -65.97, pi, F), 1.92, 4.6); leaves(b, faceTo(e * 30, 12.47, 0, F), 1.92, 4.4) }
}
function shutlib(b) { leaves(b, faceTo(D.library.door, 96.45, pi, G), 2.25, 6.6) } // the library's own door
// ---------------------------------------------------------------- RANGE: the front with its shops and gate, the two sides
const HUES = [0xb0301f, 0x2b8290, 0xe0a13a, 0x1f4c66, 0x7f8c3a]
function range1(b) {
  const T = D.front, N = near(b), hi = T.high, y2 = 5.9, za = T.arcade, top = hi
  const m = faceTo(0, T.z0, pi), back = faceTo(0, za, pi)
  half(b, (e, q) => {
    const face = faceTo(0, T.z0, pi), M1 = (u, v, h) => face(-u, v, h), Fm = (c) => (u, v, h) => [c - u, v, T.z0 - h] // looking from the street, right is -x
    if (!N) { const w = 119.9 - T.gate, c = (119.9 + T.gate) / 2, f = Fm(c); pane(b, f, -w / 2, w / 2, 0, hi, 0, STUCCO); 
      for (let i = 0; i < T.bays; i++) { const g = Fm(T.x0 + (i + 0.5) * BAY), A = (k) => { const a = (k * pi) / 4; return g(-cos(a) * 1.9, 3.1 + sin(a) * 1.9, 0.08) }; pane(b, g, -1.9, 1.9, 0, 3.1, 0.08, 0x5a3626); for (let k = 0; k < 4; k++) b.tri(g(0, 3.1, 0.08), A(k + 1), A(k), 0x5a3626); pane(b, g, -1.7, 1.0, 0.1, 1.1, 0.1, HUES[(i * 3 + (e > 0 ? 1 : 0)) % 5]); pane(b, g, -1, 1, 6.7, 9.6, 0.05, WHITE); b.lit(i % 3 ? 0.9 : 0, () => pane(b, g, -0.7, 0.7, 7.0, 9.3, 0.08, 0x6c8f98)); pane(b, g, BAY / 2 - 0.32, BAY / 2 + 0.32, 0, 5.4, 0.12, i % 2 ? S.giallo : S.pavonazzetto) }
      pane(b, f, -w / 2, w / 2, 5.4, 6.1, 0.14, WHITE); pane(b, f, -w / 2, w / 2, hi - 0.45, hi, 0.1, WHITE); K.ribRoof(b, (u, t, h) => [119.9 - w * u, hi + 2.4 * t + h, T.z0 + 9.4 * t], w); K.ribRoof(b, (u, t, h) => [T.gate + w * u, hi + 2.4 * t + h, T.z1 - 9.4 * t], w); pane(b, faceTo(c, T.z1, 0), -w / 2, w / 2, G, hi, 0, STUCCO); b.quad([119.9, 0, T.z0], [119.9, 0, T.z1], [119.9, hi, T.z1], [119.9, hi, T.z0], STUCCO); return }
    const spring = 3.1, r = 1.9
    for (let i = 0; i < T.bays; i++) { // one bay: an arch between half columns, a shop behind, a window over it
      const c = T.x0 + (i + 0.5) * BAY, f = Fm(c), W1 = BAY / 2, col = b.jit(STUCCO, 0.03)
      for (const s of SIDES) pane(b, f, s > 0 ? r : -W1, s > 0 ? W1 : -r, 0, spring, 0, col); K.overArch(b, f, r, spring, W1, y2 - 0.5, col, { n: 8, vary: 0 }); stones(b, f, r, 0.34, spring, WHITE, { n: 8, other: 0xe0a06c, h: 0.07 }); K.archWay(b, f, r, spring, 0.9, SHADE, SHADE, 8)
      on(b, f, W1, 0, 0.02, () => b.lathe([[0.42, 0], [0.36, 0.3], [0.31, y2 - 0.95], [0.46, y2 - 0.55]], 4, [WHITE, i % 2 ? S.giallo : S.pavonazzetto, WHITE], -pi / 2, pi / 2))
      pane(b, f, -W1, W1, y2 + 0.2, hi, 0, i % 2 ? STUCCO : [1.04, 0.92, 0.66]); win(b, f, 0, 1.4, y2 + 1.1, y2 + 3.4, { glass: 0x6c8f98, cols: 2, rows: 2, glow: i % 3 ? 1.4 : 0 })
      // the shop
      const g = (u, v, h) => [c - u, v, za - h], kind = (i * 3 + (e > 0 ? 1 : 0)) % 5, stairs = i % 7 === 3
      pane(b, g, -W1, W1, 0, 4.9, 0, 0xe9cfa4); if (stairs) { pane(b, g, -1.1, 1.1, 0, 2.9, 0.03, P.oak); bar(b, g, -1.35, 3.05, 1.35, 3.05, 0.26, 0.16, P.wood); for (const s of SIDES) bar(b, g, s * 1.22, 0, s * 1.22, 2.9, 0.2, 0.1, P.wood); continue }
      pane(b, g, -1.75, 1.75, 0, 3.1, 0.03, 0x5a3320); bar(b, g, -1.95, 3.25, 1.95, 3.25, 0.28, 0.2, P.wood); on(b, g, -0.35, 0, 0.55, () => { b.box(0, 0, 0, 2.7, 0.98, 0.62, HUES[kind], 'flr'); b.box(0, 0.98, 0, 2.84, 0.12, 0.78, WHITE, 'flrt'); for (let k = 0; k < 4; k++) { const x = -1.0 + k * 0.66; kind % 2 ? b.at(x, 1.1, 0, () => b.lathe([[0.11, 0], [0.21, 0.24], [0.07, 0.5]], 4, [P.clay, 0x5aa39a, 0xd9a24a][k % 3])) : kind === 4 ? b.box(x, 1.1, 0, 0.48, 0.3, 0.4, [W.TOWEL, 0xb0301f, 0x2f8fa3][k % 3], 'flrt') : b.at(x, 1.1, 0, () => b.lathe([[0.26, 0], [0.2, 0.13], [0, 0.24]], 5, [0xd99145, 0xd23b22, 0x86a13a][(k + kind) % 3])) } })
      if (i % 3 === 0) lamp(b, e * c, 2.7, za - 0.9, 5, 0.7)
    }
    const w = 119.9 - T.x0, c = (119.9 + T.x0) / 2, f = Fm(c)
    K.run(b, f, -w / 2, w / 2, [[0, y2 - 0.5, 0.7], [0.42, y2 - 0.45], [0.42, y2 - 0.1, 0.8], [0.5, y2], [0.5, y2 + 0.18], [0, y2 + 0.22]], [PALE, WHITE, SHADE, WHITE, WHITE], { step: 30 }); K.run(b, f, -w / 2, w / 2, [[0, hi - 0.6, 0.7], [0.3, hi - 0.3, 0.7], [0.36, hi], [0, hi + 0.03]], [WHITE, PALE, WHITE], { step: 30 })
    slab(b, T.x0 - 0.1, 119.9, T.z0 + 0.9, za, 0.02, 0xdcc497); b.quad([T.x0, 4.9, za], [119.9, 4.9, za], [119.9, 4.9, T.z0 + 0.9], [T.x0, 4.9, T.z0 + 0.9], 0xb98a5a, 0.8, 0.8, 0.8, 0.8); b.quad([T.x0, 3.1, T.z0 + 0.9], [T.x0, 5, T.z0 + 0.9], [T.x0 + 0.001, 5, T.z0 + 0.9], [T.x0, 3.1, T.z0 + 0.9], SHADE)
    for (let i = 0; i < T.bays; i++) { const x = T.x0 + (i + 0.5) * BAY; K.overArch(b, faceTo(x, T.z0 + 0.9, 0), r, spring, BAY / 2, 4.92, SHADE, { n: 8, vary: 0 }); for (const s of SIDES) pane(b, faceTo(x, T.z0 + 0.9, 0), s > 0 ? r : -BAY / 2, s > 0 ? BAY / 2 : -r, 0, spring, 0, SHADE) } // the arches' backs
    // roof and garden side
    const g = faceTo((T.gate + 1.4 + 119.9) / 2, T.z1, 0), W2 = (119.9 - T.gate - 1.4) / 2; skin(b, g, -W2, W2, G - 0.1, hi, STUCCO, { du: 6, dv: 5, vary: 0.03 }); skin(b, g, -W2, W2, G - 0.1, G + 1.3, 0xb5553c, { du: 12, h: 0.05, vary: 0.02 }); K.run(b, g, -W2, W2, [[0, hi - 0.6, 0.7], [0.3, hi - 0.3, 0.7], [0.36, hi], [0, hi + 0.03]], [WHITE, PALE, WHITE], { step: 30 })
    for (let i = 0; i < 17; i++) { const u = -W2 + ((i + 0.5) * 2 * W2) / 17; if (i % 2) { nook(b, (a, v, h) => g(a, v, h + 0.4), u, 2.9, 1.9, 3.1, 0.36, { back: [BLUE, 0x8c3038][(i >> 1) % 2], side: PALE, gable: true, t: 0.13 }); on(b, g, u, 2.92, 0.24, () => doll(b, NICHE[i % 9], { stone: WHITE, robe: mix(ROBES[i % 7], PALE, 0.4), cloak: ROBES[(i + 2) % 7], fine: 0, spear: false }), 0, 2.6) } else { pane(b, g, u - 1.05, u + 1.05, G, G + 2.7, 0.07, P.oak); bar(b, g, u - 1.4, G + 2.85, u + 1.4, G + 2.85, 0.3, 0.2, WHITE); win(b, g, u, 1.5, 6.1, 8.7, { glass: 0x6c8f98, cols: 2, rows: 2, glow: 1.2 }) } }
    K.ribRoof(b, (u, t, h) => [120.1 - (120.1 - T.gate) * u, hi + 2.4 * t + h, T.z0 - 0.35 + 9.7 * t], 117, { pitch: 3.4, rows: 1, rib: 0.55 }); K.ribRoof(b, (u, t, h) => [T.gate + (120.1 - T.gate) * u, hi + 2.4 * t + h, T.z1 + 0.35 - 9.7 * t], 117, { pitch: 3.4, rows: 1, rib: 0.55 })
    const E = faceTo(119.9, (T.z0 + T.z1) / 2, pi / 2); skin(b, E, -9.35, 9.35, 0, hi, STUCCO, { du: 5, dv: 4 }); b.tri(E(-9.35, hi, 0), E(9.35, hi, 0), E(0, hi + 2.4, 0), STUCCO); b.quad([119.4, 0, za], [119.4, 0, T.z0 + 0.9], [119.4, 4.9, T.z0 + 0.9], [119.4, 4.9, za], 0xe9cfa4)
  })
  gate(b); half(b, (e, q) => sideRange(b, e, q))
}
function gate(b) { // the front gate: an arch on two pairs of columns, the ruler's name over it
  const N = near(b), T = D.front, w = T.gate, x1 = T.x0, hi = 16.5, f = faceTo(0, T.z0, pi), g = faceTo(0, T.z1, 0), sp = 4.3, r = w, len = T.z1 - T.z0
  for (const [m, base, z] of [[f, 0, 0], [g, G - 0.05, 0]]) { const y = base; for (const s of SIDES) pane(b, m, s > 0 ? r : -x1, s > 0 ? x1 : -r, y, sp + (m === g ? G : 0), 0.12, STUCCO); K.overArch(b, (u, v, h) => m(u, v, h + 0.12), r, sp + (m === g ? G : 0), x1, 9.6, STUCCO, { n: 14 }); stones(b, (u, v, h) => m(u, v, h + 0.12), r, 0.6, sp + (m === g ? G : 0), WHITE, { n: 13, other: S.giallo, h: 0.12 }); pane(b, m, -x1, x1, 9.6, 10.45, 0.12, STUCCO); pane(b, m, -x1, x1, 10.45, hi, 0.12, 0xb5553c) }
  for (const s of SIDES) b.box(s * x1, 9, (T.z0 + T.z1) / 2, 0.02, hi - 9, len + 0.24, STUCCO, s > 0 ? 'r' : 'l')
  { const u = 5.5; b.box(0, hi + 0.5, T.z0 + 3, 4.6, 0.92, 3.4, N ? S.porphyry : 0x8c4a3c, box5); if (N) b.box(0, hi + 1.2, T.z0 + 3, 4.9, 0.26, 3.7, WHITE, box5); b.at(0, hi + 1.42, T.z0 + 3, () => { if (N) return hercules(b, { stone: GOLD, skinC: 0xc07a34, gild: true })
    const L = (p, q, r, R, c = GOLD) => b.limb(p, q, r, R, c, 4, false); L([-0.07, 0.5, 0], [-0.1, 0, 0], 0.09, 0.05); L([0.08, 0.5, 0], [0.13, 0, 0.1], 0.09, 0.05); b.at(0, 0, 0, () => { b.lathe([[0.13, 0.42], [0.12, 0.57]], 5, 0xc07a34); b.lathe([[0.12, 0.57], [0.18, 0.76], [0.05, 0.87]], 5, GOLD) }, 0, [1, 1, 0.72]); b.lathe([[0.02, 0.86], [0.07, 0.93], [0, 1.0]], 4, GOLD); L([0.17, 0.77, 0], [0.28, 0.47, 0.1], 0.06, 0.04); L([-0.17, 0.77, 0], [-0.25, 0.62, -0.05], 0.06, 0.05); L([-0.25, 0.62, -0.05], [-0.07, 0.52, -0.15], 0.05, 0.04); L([0.3, 0, 0.03], [0.23, 0.76, 0], 0.09, 0.05, 0xc07a34) }, pi, u) } // tired Hercules, gilded, over the gate: ours
  K.letters(b, f, 'THERMAE', 0, 13.72, 1.15, 8.2, { h: 0.2 }); K.letters(b, f, 'ANTONINIANAE', 0, 12.0, 0.98, 11.2, { h: 0.2 })
  if (!N) { b.box(0, hi - 0.1, (T.z0 + T.z1) / 2, 2 * x1 + 0.6, 0.6, len + 0.8, MORTAR, box5); slab(b, -r, r, T.z0, T.z1, G * 0.6, SHADE); for (const m of [f, g]) { const c = m === g ? sp + G : sp, A = (k) => m(-cos((k * pi) / 6) * r, c + sin((k * pi) / 6) * r, 0.15); pane(b, m, -r, r, 0.2, c, 0.15, 0x5a3a28); for (let k = 0; k < 6; k++) b.tri(m(0, c, 0.15), A(k + 1), A(k), 0x5a3a28) } return }
  for (const [m, base] of [[f, 0], [g, G]]) { for (const s of SIDES) for (const u of [3.65, 5.75]) on(b, m, s * u, base, 0.02, () => { b.box(0, 0, 0.22, 1.0, 1.2, 0.5, WHITE, 'flrt'); b.at(0, 1.2, 0.16, () => slimCol(b, { ...K.orderOf(8.2 - base, 0.4), shaft: S.porphyry, fluted: false, half: true })) }); K.beam(b, m, -x1 - 0.1, x1 + 0.1, 9.4, 1.0, { frieze: S.serpentine, out: 0.36, ends: 'lr' }); K.beam(b, m, -x1 - 0.1, x1 + 0.1, hi - 0.7, 0.7, { plain: true, ends: 'lr' }) }
  for (const m of [f, g]) { for (const v of [11.3, 15.25]) bar(b, m, -5.9, v, 5.9, v, 0.16, 0.2, GOLD); for (const s of SIDES) bar(b, m, s * 5.9, 11.3, s * 5.9, 15.25, 0.16, 0.2, GOLD) } b.box(0, hi, (T.z0 + T.z1) / 2, 2 * x1 + 0.2, 0.5, len + 0.2, SHADE, box5); slab(b, -x1, x1, T.z0, T.z1, hi + 0.52, MORTAR)
  for (const s of SIDES) { torchAt(b, s * 4.6, 7.4, T.z0 - 0.1, pi); lamp(b, s * 3.4, 10, T.z0 - 3.4, 10, 0.45) } // lights under the name
  // the way through: six steps, a painted vault, lamps, a bench on each side
  const n = 10, V = (i, z, o = 0) => { const a = (i * pi) / n; return [cos(a) * (r - o), sp + 0.55 + sin(a) * (r - o), z] }, za = T.z0 + 0.9, zb = T.z1 - 0.1
  for (const s of SIDES) { const q = faceTo(s * r, (T.z0 + T.z1) / 2, (-s * pi) / 2); K.veneer(b, q, -len / 2, len / 2, [[0, 1.6 + G * 0.6, S.porphyry], [1.6 + G * 0.6, 3.9, 0xf0d8a4], [3.9, 4.15, GOLD], [4.15, sp + 0.56, WHITE]], { du: 4 }); for (const t of [-5.5, 0, 5.5]) { K.framed(b, q, t - 1.6, t + 1.6, 2.5, 3.7, 0x2b7f86, WHITE, { t: 0.12 }) } for (const z of [-108.5, -101.5]) { torchAt(b, s * r * 0.99, 4.4, z, (-s * pi) / 2); lamp(b, s * (r - 0.5), 4.7, z, 6, 0.8) } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const z0 = T.z0 + (len * j) / 6, z1 = T.z0 + (len * (j + 1)) / 6; b.quad(V(i, z0), V(i, z1), V(i + 1, z1), V(i + 1, z0), 0xf0dfbc, 0.85, 0.85, 0.85, 0.85); if ((i + j) % 2) { const o = 0.05, d = 0.35; b.quad(V(i + 0.14, z0 + d, o), V(i + 0.14, z1 - d, o), V(i + 0.86, z1 - d, o), V(i + 0.86, z0 + d, o), [0x2f6f8c, 0xa83a34][j % 2], 0.9, 0.9, 0.9, 0.9) } }
  slab(b, -r, r, T.z0, T.arcade + 1, 0.022, 0xdcc497); for (let i = 0; i < 6; i++) { const z = T.arcade + 1 + i * D.tread, y = D.step * (i + 1); b.quad([r, y - D.step, z], [-r, y - D.step, z], [-r, y, z], [r, y, z], SHADE); slab(b, -r, r, z, i === 5 ? T.z1 + 0.2 : z + D.tread, y + 0.004, b.jit(PALE, 0.04)) }
}
function sideRange(b, e, q) {
  const N = near(b), S1 = D.side, H1 = D.halls, x0 = S1.x0, xo = 120.2, hi = 9.4, T = D.front
  const seg = (za, zb, xi = x0, high = hi) => { // a plain range with rooms in it, tiled towards both sides
    const c = (za + zb) / 2, l = (zb - za) / 2, inn = faceTo(xi, c, -pi / 2), out = faceTo(xo, c, pi / 2), mid = (xi + xo) / 2
    skin(b, inn, -l, l, 0, high, STUCCO, { du: N ? 6 : 200, dv: N ? 4.8 : 99, vary: N ? 0.03 : 0 }); skin(b, out, -l, l, 0, high, N ? STUCCO : STUCCO, { du: N ? 8 : 200, dv: N ? 4.8 : 99, vary: N ? 0.04 : 0 }); if (N) { skin(b, inn, -l, l, G - 0.1, G + 1.3, 0xb5553c, { du: 9, h: 0.05 }); skin(b, out, -l, l, 0, 1.5, 0x9c805c, { du: 9, h: 0.05 }) }
    const w = xo - mid; K.ribRoof(b, (u, t, h) => [xi - (N ? 0.35 : 0) + (mid - xi + 0.35) * t, high + 1.9 * t + h, za + (zb - za) * u], zb - za, { pitch: 3.4, rows: 1, rib: 0.55 }); K.ribRoof(b, (u, t, h) => [xo - (xo - mid) * t, high + 1.9 * t + h, zb - (zb - za) * u], zb - za, { pitch: 3.4, rows: 1, rib: 0.55 }); for (const [z, s] of [[za, -1], [zb, 1]]) { const m = faceTo(mid, z, s > 0 ? 0 : pi), k = (xo - xi) / 2; pane(b, m, -k, k, 0, high, 0, STUCCO); b.tri(m(-k, high, 0), m(k, high, 0), m(0, high + 1.9, 0), STUCCO) }
    const n = max(1, round((zb - za) / 6.2)); for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * 2 * l) / n; if (!N) { if (i % 2) pane(b, inn, u - 2, u + 2, G, G + 3, 0.08, 0x8a5a40); continue } if (i % 2) { nook(b, (a, v, h) => inn(a, v, h + 0.4), u, 2.9, 1.9, 3.1, 0.36, { back: q.deep, side: PALE, gable: true, t: 0.13 }); on(b, inn, u, 2.92, 0.24, () => doll(b, NICHE[(i + 4) % 9], { stone: WHITE, robe: mix(ROBES[i % 7], PALE, 0.4), cloak: ROBES[(i + 3) % 7], fine: 0, spear: false }), 0, 2.6) } else { pane(b, inn, u - 1.05, u + 1.05, G, G + 2.7, 0.07, P.oak); bar(b, inn, u - 1.4, G + 2.85, u + 1.4, G + 2.85, 0.3, 0.2, WHITE); win(b, inn, u, 1.5, 5.6, 8, { glass: 0x6c8f98, cols: 2, rows: 2, glow: 1.2 }) } if (i % 2) win(b, out, u, 1.3, 5.4, 7.6, { glass: 0x6c8f98, cols: 2, rows: 2, glow: i % 2 ? 1.3 : 0 }); else if (l / n > 2.2) { stones(b, (a, v, h) => out(u + a, v, h), 1.7, 0.36, 4.6, WHITE, { n: 7, other: 0xe0a06c, h: 0.1 }); for (const s of SIDES) pane(b, out, u + s * 1.88 - 0.18, u + s * 1.88 + 0.18, 1.5, 4.6, 0.1, WHITE); pane(b, out, u - 1.3, u + 1.3, 2.0, 5.4, 0.04, 0xe0a88a) } }
    if (N) { for (let i = 0; i <= n; i++) { const u = max(-l + 0.35, min(l - 0.35, -l + (i * 2 * l) / n)); bar(b, out, u, 1.5, u, high - 0.6, 0.62, 0.16, PALE) } K.run(b, out, -l, l, [[0, high - 0.6, 0.7], [0.2, high - 0.35, 0.7], [0.24, high], [0, high + 0.03]], [WHITE, PALE, WHITE], { step: 30 }) } else for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * 2 * l) / n; pane(b, out, u - 0.8, u + 0.8, i % 2 ? 5.2 : 2, i % 2 ? 7.8 : 5.4, 0.06, i % 2 ? 0x6c8f98 : 0xe0a88a) }
  }
  const g0 = S1.z - S1.half - 1.5, g1 = S1.z + S1.half + 1.5
  seg(T.z1, g0); seg(g1, H1.z0); seg(H1.z1, D.back.z - 0.2)
  // ---- the side gate
  { const c = S1.z, r = S1.half, W1 = r + 1.5, top = 10.6, sp = 3.7, inn = faceTo(x0 - 0.3, c, -pi / 2), out = faceTo(xo, c, pi / 2), len = xo - x0 + 0.3
    for (const [m, y] of [[inn, G], [out, 0]]) { for (const s of SIDES) pane(b, m, s > 0 ? r : -W1, s > 0 ? W1 : -r, 0, sp + y * 0.8, 0, STUCCO); K.overArch(b, m, r, sp + y * 0.8, W1, top, STUCCO, { n: 10 }); stones(b, m, r, 0.45, sp + y * 0.8, WHITE, { n: 11, other: q.wall, h: 0.1 }); if (N) { K.beam(b, m, -W1, W1, top - 0.9, 0.9, { plain: true, ends: 'lr', frieze: q.deep, out: m === out ? 0.2 : 0.36 }) } else pane(b, m, -r, r, 0.2, 5, 0.06, 0x5a3a28) }
    b.box((x0 - 0.3 + xo) / 2, top, c, len, 0.3, 2 * W1, SHADE, 'fblrt'); for (const s of SIDES) b.quad(...(s > 0 ? [[x0 - 0.3, hi - 1, c + W1], [xo, hi - 1, c + W1], [xo, top, c + W1], [x0 - 0.3, top, c + W1]] : [[xo, hi - 1, c - W1], [x0 - 0.3, hi - 1, c - W1], [x0 - 0.3, top, c - W1], [xo, top, c - W1]]), STUCCO)
    if (N) { for (const s of SIDES) { const m = faceTo((x0 + xo) / 2, c + s * r, s > 0 ? pi : 0); K.veneer(b, m, -len / 2, len / 2, [[0, 2.2, q.deep], [2.2, sp + 0.5, q.soft]], { du: 4 }); torchAt(b, x0 + 3, 3.6, c + s * r * 0.99, s > 0 ? pi : 0); lamp(b, e * (x0 + 3), 3.9, c + s * (r - 0.5), 6, 0.8) } const n = 8; for (let i = 0; i < n; i++) { const V = (j, x) => [x, sp + 0.5 + sin((j * pi) / n) * r, c + cos((j * pi) / n) * r]; b.quad(V(i, x0 - 0.3), V(i + 1, x0 - 0.3), V(i + 1, xo), V(i, xo), i % 2 ? 0xf0dfbc : 0xc9dcd6, 0.8, 0.8, 0.8, 0.8) }
      for (let i = 0; i < 6; i++) { const x = xo - i * D.tread, y = D.step * (i + 1); b.quad([x, y - D.step, c - r], [x, y, c - r], [x, y, c + r], [x, y - D.step, c + r], SHADE); slab(b, i === 5 ? x0 - 0.5 : x - D.tread, x, c - r, c + r, y + 0.004, PALE) } } else slab(b, x0, xo, c - r, c + r, 0.6, SHADE) }
  // ---- the three halls behind their walk: a domed eight-sided one, an open one with columns, a heated one
  { const za = H1.z0, zb = H1.z1, xi = H1.x0, c = (za + zb) / 2, l = (zb - za) / 2, high = 13.4, inn = faceTo(xi, c, -pi / 2), out = faceTo(xo, c, pi / 2), halls = [[-l, -12], [-12, 12], [12, l]] // u = z - c
    skin(b, inn, -l, l, 0, high, STUCCO, { holes: N ? [[-9, 9, G, 8.4], [-25, -19.4, G, 6.2], [19.4, 25, G, 6.2]] : [], du: N ? 5 : 200, dv: N ? 4 : 99, vary: N ? 0.03 : 0 }); skin(b, out, -l, l, 0, high, BRICK, { du: N ? 7 : 200, dv: N ? 2.6 : 99, vary: N ? 0.05 : 0 }); for (const s of SIDES) pane(b, faceTo((xi + xo) / 2, s > 0 ? zb : za, s > 0 ? 0 : pi), -(xo - xi) / 2, (xo - xi) / 2, 0, high, 0, STUCCO)
    slab(b, xi, xo, za, zb, high, MORTAR); const cx = (xi + xo) / 2
    if (N) for (const s of SIDES) { const m = faceTo(xi + 2.5, s > 0 ? zb : za, s > 0 ? 0 : pi); nook(b, (u, v, h) => m(u, v, h + 0.4), 0, 2.9, 2, 3.4, 0.36, { back: q.deep, gable: true }); on(b, m, 0, 2.92, 0.24, () => doll(b, 'lady', { robe: PALE, cloak: q.cloth }), 0, 2.9); win(b, m, 0, 2.2, 9.2, 12, { glass: GLASS }) }
    if (N) { K.run(b, inn, -l, l, [[0, high - 0.7, 0.7], [0.3, high - 0.35, 0.7], [0.36, high], [0, high + 0.03]], [WHITE, PALE, WHITE], { step: 30 }); for (const u of range(9).map((i) => -l + ((i + 0.5) * 2 * l) / 9)) win(b, out, u, 1.8, 6.4, 9.8, { glass: 0x6c8f98, cols: 2, rows: 3, glow: 1.2 }) }
    // the open hall: half-round end, lit, look but don't enter; the two side rooms behind bronze doors
    if (N) { const y = G + 0.4, w = 9, deep = 9; const bk = (u, v, h) => inn(u, v, h - deep); K.veneer(b, bk, -w, w, [[G, 2.4, q.deep], [2.4, 6, q.shaft], [6, 8.4, q.soft]], { du: 4 }); slab(b, xi, xi + deep, c - w, c + w, y, 0xefe4cc); b.quad(inn(-w, G, 0), inn(w, G, 0), inn(w, y, 0), inn(-w, y, 0), WHITE); for (const s of SIDES) K.veneer(b, faceTo(xi + deep / 2, c + s * w, s > 0 ? pi : 0), -deep / 2, deep / 2, [[G, 2.4, q.deep], [2.4, 8.4, q.soft]], { du: 5 }); b.quad(inn(-w, 8.4, -deep), inn(w, 8.4, -deep), inn(w, 8.4, 0), inn(-w, 8.4, 0), 0xb97a44, 0.7, 0.7, 0.8, 0.8)
      for (const u of [-5.7, -2.4, 2.4, 5.7]) on(b, inn, u, y, -0.5, () => post(b, 8.4 - y, 0.36, q.wall)); W.waves(b, (u, v, h) => [xi + 1.2 + (u + 3) , y + 0.012 + h, c - v], -3, 4, -7, 7, { s: 1.6, dark: q.deep }); on(b, bk, 0, y, 1.6, () => { pedestal(b, 1.3, 1.0, q.deep); b.at(0, 1, 0, () => K.figure(b, 'hero', { stone: WHITE, robe: PALE, cloak: q.cloth, metal: BRONZE }), 0, 3) }); for (const s of SIDES) on(b, bk, s * 5, y, 1.2, () => { b.box(0, 0, 0, 2.6, 0.45, 0.7, WHITE, box5) }); lamp(b, e * (xi + 5), 5, c, 9, 0); b.at(xi + 5, 8.4, c, () => hangLamp(b, 3, 1.5))
      for (const u of [-22.2, 22.2]) { const m = (a, v, h) => inn(u + a, v, h); pane(b, m, -2.8, 2.8, G, 6.2, -0.35, BRONZE); for (const s of SIDES) K.framed(b, m, s > 0 ? 0.15 : -2.6, s > 0 ? 2.6 : -0.15, G + 0.3, 5.9, dim(BRONZE, 0.7), dim(BRONZE, 1.2), { t: 0.14, h: -0.32 }); bar(b, m, -3.2, 6.4, 3.2, 6.4, 0.4, 0.3, WHITE); for (const s of SIDES) bar(b, m, s * 3, G, s * 3, 6.2, 0.4, 0.2, WHITE) } }
    // roofs: an eight-sided drum with a dome (the first in Rome that sits on corner vaults), a long tiled roof, a vault
    { const z = za + 12.5, R = 6.6, n = 8; b.at(cx, high, z, () => { b.lathe([[R, 0], [R, 3.4]], n, STUCCO, 0, tau, pi / 8); if (N) { b.lathe([[R + 0.3, 3.4], [R + 0.36, 3.8], [R - 0.4, 3.82]], n, WHITE, 0, tau, pi / 8); for (let i = 0; i < 8; i++) b.at(0, 0, 0, () => win(b, (u, v, h) => [u, v, R * cos(pi / 8) + h], 0, 1.9, 0.7, 3, { glass: GLASS, cols: 2, rows: 2, glow: 1.2 }), (i * pi) / 4) } b.lathe(N ? [[R - 0.4, 3.8], [R - 0.9, 5.2], [R - 2.4, 6.7], [R - 4.6, 7.6], [0, 7.8]] : [[R, 3.4], [R - 2, 6.4], [0, 7.8]], N ? 16 : 8, N ? [MORTAR, 0xe4b592, MORTAR, 0xe4b592] : MORTAR) }) }
    for (const s of SIDES) K.ribRoof(b, (u, t, h) => [cx + s * 7.3 * (1 - t), high + 2.6 * t + h, s > 0 ? c + 11.5 - 23 * u : c - 11.5 + 23 * u], 23, { pitch: 3.4, rows: 1, rib: 0.55 }); for (const s of SIDES) { const m = faceTo(cx, c + s * 11.5, s > 0 ? 0 : pi); b.tri(m(-7.3, high, 0), m(7.3, high, 0), m(0, high + 2.6, 0), STUCCO) }
    { const z = c + 23.4, n = N ? 7 : 3, V = (i, x) => [x, high + 3.6 * sin((i * pi) / n), z + 8 * cos((i * pi) / n)]; for (let i = 0; i < n; i++) { b.quad(V(i, xi + 1), V(i, xo - 1), V(i + 1, xo - 1), V(i + 1, xi + 1), N ? b.jit(MORTAR, 0.04) : MORTAR); b.tri([xi + 1, high, z], V(i, xi + 1), V(i + 1, xi + 1), 0xdba07c); b.tri([xo - 1, high, z], V(i + 1, xo - 1), V(i, xo - 1), 0xdba07c) } }
    // the walk in front
    if (N) { for (const [x, z] of hallCols) b.at(x, G, z, () => post(b, 5.7, 0.33, q.wall)); slab(b, H1.walk - 0.7, xi, za, zb, G + 0.02, 0xdcc497) } const o = faceTo(H1.walk - 0.35, c, -pi / 2); b.box(H1.walk, G + 5.7, c, 0.7, 0.8, 2 * l, WHITE, 'lrfbd'); K.ribRoof(b, (u, t, h) => [H1.walk - 0.7 + (xi - H1.walk + 0.7) * t, G + 6.5 + 1.3 * t + h, za - 0.2 + (2 * l + 0.4) * u], 2 * l, { pitch: 2.4, rows: 1, rib: 0.4 }); if (N) { b.quad([xi, G + 7.6, za], [xi, G + 7.6, zb], [H1.walk - 0.6, G + 6.42, zb], [H1.walk - 0.6, G + 6.42, za], 0xa8683a, 0.7, 0.7, 0.7, 0.7); for (const s of SIDES) { const z = s > 0 ? zb : za, p = [[H1.walk - 0.35, G + 6.5, z], [xi, G + 6.5, z], [xi, G + 7.7, z]]; b.tri(...(s > 0 ? p : [p[1], p[0], p[2]]), STUCCO) } } else b.quad(o(-l, G, -0.3), o(l, G, -0.3), o(l, G + 5.7, -0.3), o(-l, G + 5.7, -0.3), 0xb98a6a) }
}
// ---------------------------------------------------------------- BACK: seats round the running track, cisterns, two libraries, the back gate
function back(b) {
  const N = near(b), Z = D.seats, C = D.cistern, B = D.back, zb = 116.7
  // ---- the seats: straight, with a quarter round at each end
  const line = (d) => { const p = [], r = Z.r + d, X0 = Z.x - Z.r, z = Z.z - Z.r, n = N ? 5 : 2; p.push([-(X0 + r), Z.z0 + 1.5]); for (let i = 0; i <= n; i++) { const a = pi - (i * pi) / 2 / n; p.push([-X0 + cos(a) * r, z + sin(a) * r]) } if (N) for (let i = 1; i < 6; i++) p.push([-X0 + (2 * X0 * i) / 6, z + r]); for (let i = 0; i <= n; i++) { const a = pi / 2 - (i * pi) / 2 / n; p.push([X0 + cos(a) * r, z + sin(a) * r]) } p.push([X0 + r, Z.z0 + 1.5]); return p }
  const rows = N ? Z.rows : 2, k = Z.rows / rows
  for (let i = 0; i < rows; i++) { const y0 = G + i * k * Z.h, y1 = y0 + k * Z.h, a = line(i * k * Z.t), c = line((i + 1) * k * Z.t); for (let j = 0; j < a.length - 1; j++) { b.quad([a[j + 1][0], y0, a[j + 1][1]], [a[j][0], y0, a[j][1]], [a[j][0], y1, a[j][1]], [a[j + 1][0], y1, a[j + 1][1]], SHADE, 0.8, 0.8, 1, 1); b.quad([a[j][0], y1, a[j][1]], [c[j][0], y1, c[j][1]], [c[j + 1][0], y1, c[j + 1][1]], [a[j + 1][0], y1, a[j + 1][1]], N ? b.jit(PALE, 0.04) : PALE) }
    for (const s of SIDES) { const x0 = s * (Z.x + i * k * Z.t), x1 = s * (Z.x + (i + 1) * k * Z.t), z = Z.z0 + 1.5; b.quad(...(s > 0 ? [[x1, 0, z], [x0, 0, z], [x0, y1, z], [x1, y1, z]] : [[x0, 0, z], [x1, 0, z], [x1, y1, z], [x0, y1, z]]), WHITE) } }
  const ty = G + Z.rows * Z.h, e = Z.rows * Z.t; for (const s of SIDES) { b.box(s * (Z.x + e / 2), 0, Z.z0 + 1.1, e + 0.5, ty + 0.5, 0.8, WHITE, box5); b.box(s * (Z.x + e + 0.3), 0, 91.4, 0.6, ty + 0.75, 13.5, STUCCO, box5) } if (N) for (const s of SIDES) b.at(s * (Z.x + 1), ty + 0.5, Z.z0 + 1.1, () => K.figure(b, 'hero', { stone: BRONZE, robe: BRONZE, cloak: BRONZE, metal: GOLD, spear: s > 0 }), pi, 2.4)
  if (N) for (const [x, kk] of watchers) { const y = G + kk * Z.h, z = Z.z + (kk - 0.42) * Z.t; W.bather(b, x, y, z, pi + 0.2 * sin(x), { light: true, pose: 'sit', dress: 'tunic', c: ROBES[abs(round(x)) % 7], hair: [0x3a1f1c, 0x6a4028, 0x8f8a84][abs(round(x)) % 3] }) }
  // ---- the cisterns: two storeys of vaulted chambers behind a wall of blind arches
  { const f = faceTo(0, C.z0, pi), w = C.x, y0 = N ? G : G; skin(b, f, -w, w, y0, C.high, BRICK, { du: N ? 6 : 300, dv: N ? 1.9 : 99, vary: N ? 0.05 : 0 }); skin(b, faceTo(0, zb, 0), -w, w, 0, C.high, BRICK, { du: N ? 8 : 300, dv: N ? 2.6 : 99, vary: N ? 0.05 : 0 }); for (const s of SIDES) skin(b, faceTo(s * w, (C.z0 + zb) / 2, (s * pi) / 2), -(zb - C.z0) / 2, (zb - C.z0) / 2, 0, C.high, BRICK, { du: N ? 7 : 99, dv: N ? 2.6 : 99, vary: N ? 0.05 : 0 }); slab(b, -w, w, C.z0, zb, C.high, MORTAR)
    if (N) { K.run(b, f, -w, w, [[0, C.high - 0.6, 0.7], [0.3, C.high - 0.3, 0.7], [0.36, C.high], [0, C.high + 0.03]], [WHITE, PALE, WHITE], { step: 30 }); for (let i = 0; i < 16; i++) { const u = -w + ((i + 0.5) * 2 * w) / 16, m = (a, v, h) => f(u + a, v, h); stones(b, m, 2.6, 0.5, 7.2, 0xf0c79a, { n: 9, other: 0xdba678, h: 0.1 }); pane(b, m, -2.4, 2.4, ty + 0.2, 7.2, 0.05, 0xd9a07a); if (i % 4 === 1) { pane(b, m, -0.9, 0.9, 6.0, 7.4, 0.08, DARK); W.jet; } }
      for (let i = 0; i < 16; i++) for (const s of SIDES) { const x = -w + ((i + 0.5) * 2 * w) / 16, z = (C.z0 + zb) / 2 + s * 4.7, V = (j, q) => [x + cos((j * pi) / 5) * 3.3, C.high + sin((j * pi) / 5) * 1.5, z + q * 4.5]; for (let j = 0; j < 5; j++) b.quad(V(j, 1), V(j, -1), V(j + 1, -1), V(j + 1, 1), b.jit(MORTAR, 0.05)); for (const t of SIDES) for (let j = 0; j < 5; j++) { const p = [[x, C.high, z + t * 4.5], V(j, t), V(j + 1, t)]; b.tri(...(t > 0 ? p : [p[0], p[2], p[1]]), 0xdba07c) } } // 64 chambers in two storeys and two rows: 32 vaults on top
      for (let i = 0; i < 9; i++) win(b, faceTo(0, zb, 0), -48 + i * 12, 1.6, 8, 11, { glass: 0x4a3a34, cols: 2, rows: 2, glow: 0 }) } else for (const s of SIDES) b.box(0, C.high, (C.z0 + zb) / 2 + s * 4.7, 2 * w - 2, 1.2, 8, dim(MORTAR, 0.95), box5) }
  // ---- the two libraries (one is open) and the low ranges between
  for (const s of SIDES) b.at(0, 0, 0, () => {
    const L = D.library, x0 = L.x0 - 1.7, x1 = L.x1 + 1.7, c = L.door, w = (x1 - x0) / 2, top = 15.6, f = faceTo(c, B.z, pi), open = s > 0, q = HALF[s]
    skin(b, f, -w, w, 0, top, STUCCO, { holes: N ? [[-L.half, L.half, G, G + 6.6]] : [], du: N ? 4 : 99, dv: N ? 3 : 99, vary: N ? 0.03 : 0 }); for (const [x, z, yaw, l] of [[c, zb, 0, w], [x0, (B.z + zb) / 2, -pi / 2, (zb - B.z) / 2], [x1, (B.z + zb) / 2, pi / 2, (zb - B.z) / 2]]) skin(b, faceTo(x, z, yaw), -l, l, 0, top, BRICK, { du: N ? 7 : 99, dv: N ? 2.6 : 99, vary: N ? 0.05 : 0 })
    for (const k of SIDES) K.ribRoof(b, (u, t, h) => [k < 0 ? x1 + 0.3 - (x1 - x0 + 0.6) * u : x0 - 0.3 + (x1 - x0 + 0.6) * u, top + 2.8 * t + h, (B.z + zb) / 2 + k * ((zb - B.z) / 2 + (N ? 0 : 0)) * (1 - t)], x1 - x0, { pitch: 3.4, rows: 1, rib: 0.55 }); for (const k of SIDES) { const m = faceTo(k > 0 ? x1 : x0, (B.z + zb) / 2, (k * pi) / 2), l = (zb - B.z) / 2; b.tri(m(-l, top, 0), m(l, top, 0), m(0, top + 2.8, 0), BRICK) }
    if (!N) { pane(b, f, -L.half, L.half, G, G + 6.4, 0.1, 0x5a3420); for (const u of [-9, -5.4, 5.4, 9]) b.box(c + u, G, B.z - 0.35, 0.8, 9.6, 0.7, q.wall, 'blr'); pane(b, f, -w, w, 10.8, 12, 0.5, WHITE); return }
    // a front of ten half columns in the wall's plane, statues between, windows over
    for (const u of [-13.4, -10.2, -7, -3.8, 3.8, 7, 10.2, 13.4]) on(b, f, u, G, 0.05, () => { b.box(0, 0, 0.3, 1.0, 1.1, 0.62, WHITE, 'flrt'); b.at(0, 1.1, 0.22, () => slimCol(b, { ...K.orderOf(8.2, 0.38), shaft: q.wall, half: true })) }); K.beam(b, f, -w, w, G + 9.3, 1.1, { frieze: q.deep, out: 0.36, ends: 'lr' }); K.beam(b, f, -w, w, top - 0.8, 0.8, { plain: true, ends: 'lr' }); for (const u of [-11.8, -8.6, -5.4, 0, 5.4, 8.6, 11.8]) win(b, f, u, 1.9, 11.6, 14.4, { glass: GLASS, cols: 2, rows: 2, glow: 1.2 })
    for (const [i, u] of [-11.8, -8.6, -5.4, 5.4, 8.6, 11.8].entries()) { nook(b, (a, v, h) => f(a, v, h + 0.45), u, 2.6, 1.6, 3.4, 0.4, { back: [BLUE, 0x8c3038][i % 2], side: PALE, t: 0.12, gable: true }); on(b, f, u, 2.62, 0.26, () => doll(b, 'toga', { stone: WHITE, robe: PALE, cloak: ROBES[i], fine: 0 }), 0, 2.7) }
    for (const k of SIDES) bar(b, f, k * (L.half + 0.3), G, k * (L.half + 0.3), G + 6.6, 0.6, 0.3, WHITE); bar(b, f, -L.half - 0.9, G + 6.95, L.half + 0.9, G + 6.95, 0.7, 0.5, WHITE); K.letters(b, f, open ? 'BIBLIOTHECA' : 'BIBLIOTHECA·GRAECA', 0, G + 7.9, 0.6, open ? 4.6 : 5.6, { h: 0.06, color: 0x8a3a2c })
    if (!open) { const m = (u, v, h) => f(u, v, h - 0.9); pane(b, m, -L.half, L.half, G, G + 6.6, 0, BRONZE); for (const k of SIDES) for (const [v0, v1] of [[G + 0.3, G + 3], [G + 3.4, G + 6.2]]) K.framed(b, m, k > 0 ? 0.15 : -L.half + 0.15, k > 0 ? L.half - 0.15 : -0.15, v0, v1, dim(BRONZE, 0.7), dim(BRONZE, 1.2), { t: 0.12 }); for (const k of SIDES) b.quad(...(k > 0 ? [f(L.half, G, -0.9), f(L.half, G, 0), f(L.half, G + 6.6, 0), f(L.half, G + 6.6, -0.9)] : [f(-L.half, G, 0), f(-L.half, G, -0.9), f(-L.half, G + 6.6, -0.9), f(-L.half, G + 6.6, 0)]), SHADE) }
    // low rooms at the outer corner
    const m = faceTo(110.9, B.z, pi); skin(b, m, -8.95, 8.95, 0, 9.4, STUCCO, { du: 6, dv: 5 }); skin(b, m, -8.95, 8.95, G - 0.1, G + 1.3, 0xb5553c, { h: 0.05, du: 9 }); for (const u of [-4.6, 3.6]) { pane(b, m, u - 1.05, u + 1.05, G, G + 2.7, 0.07, P.oak); bar(b, m, u - 1.4, G + 2.85, u + 1.4, G + 2.85, 0.3, 0.2, WHITE); win(b, m, u, 1.5, 5.6, 8, { glass: 0x6c8f98, cols: 2, rows: 2, glow: 1.2 }) }
    skin(b, faceTo(120.2, 106.45, pi / 2), -10.25, 10.25, 0, 9.4, STUCCO, { du: 7, dv: 5 }); skin(b, faceTo(110.9, zb, 0), -9.3, 9.3, 0, 9.4, STUCCO, { du: 7, dv: 5 }); slab(b, 101.6, 120.2, B.z, zb, 9.4, MORTAR); b.box(110.9, 9.4, 116.5, 18.6, 0.5, 0.4, SHADE, box5); b.box(110.9, 9.4, B.z + 0.2, 18.6, 0.5, 0.4, SHADE, box5); b.box(120, 9.4, 106.5, 0.4, 0.5, 20, SHADE, box5)
  }, 0, [s, 1, 1])
  if (!N) for (const s of SIDES) { b.box(s * 110.9, 0, 106.5, 18.6, 9.4, 20.4, STUCCO, box5) }
  // ---- the back gate on the north-west, the same front closed on the other side
  for (const s of SIDES) b.at(0, 0, 0, () => {
    const x0 = 57, x1 = 71.5, c = 65, r = B.half, f = faceTo(c, B.z, pi), o = faceTo(c, zb, 0), top = 9.8, sp = 3.9, open = s < 0, a = (x0 - c), d = x1 - c
    for (const [m, L0, R0a, y] of [[f, -d, -a, G], [o, a, d, 0]]) { const h = open ? [[-r, r, y, 8]] : []; skin(b, m, L0, R0a, 0, top, STUCCO, { holes: h, du: N ? 5 : 99, dv: N ? 4 : 99, vary: N ? 0.03 : 0 }); if (open) { K.overArch(b, m, r, sp + y * 0.8, r, 8, STUCCO, { n: 10 }); stones(b, m, r, 0.4, sp + y * 0.8, WHITE, { n: 11, other: 0xe0a06c, h: 0.1 }) } else if (N) { pane(b, m, -1.6, 1.6, y, y + 4, 0.07, P.oak); bar(b, m, -2, y + 4.2, 2, y + 4.2, 0.4, 0.24, WHITE) } if (N) K.run(b, m, L0, R0a, [[0, top - 0.6, 0.7], [0.28, top - 0.3, 0.7], [0.3, top], [0, top + 0.03]], [WHITE, PALE, WHITE], { step: 20 }); else if (open) pane(b, m, -r, r, y, 5, 0.06, 0x5a3a28) }
    slab(b, x0, x1, B.z, zb, top, MORTAR)
    if (open && N) { const len = zb - B.z, cz = (B.z + zb) / 2; for (const k of SIDES) { K.veneer(b, faceTo(c + k * r, cz, (-k * pi) / 2), -len / 2, len / 2, [[0, 2.4, 0x9c5a44], [2.4, sp + 0.6, 0xe9cfa4]], { du: 5 }); for (const z of [100, 107, 113]) { torchAt(b, c + k * r * 0.99, 3.5, z, (-k * pi) / 2); lamp(b, s * (c + k * (r - 0.5)), 3.8, z, 5, 0.7) } } const n = 8; for (let i = 0; i < n; i++) { const V = (j, z) => [c + cos((j * pi) / n) * r, sp + 0.6 + sin((j * pi) / n) * r, z]; b.quad(V(i, B.z), V(i, zb), V(i + 1, zb), V(i + 1, B.z), 0xe4b592, 0.75, 0.75, 0.75, 0.75) } for (let i = 0; i < 6; i++) { const z = zb - i * D.tread, y = D.step * (i + 1); b.quad([c - r, y - D.step, z], [c + r, y - D.step, z], [c + r, y, z], [c - r, y, z], SHADE); slab(b, c - r, c + r, i === 5 ? B.z - 0.2 : z - D.tread, z, y + 0.004, 0xdcc497) } } else if (open) slab(b, c - r, c + r, B.z, zb, 0.6, SHADE)
  }, 0, [s, 1, 1])
}
// ---------------------------------------------------------------- GARDEN
const LEAF = [0x7a9f4a, 0x8fb954, 0xabc962]
function clump(b, x, y, z, r, s) { const n = 5, L = [[-0.55, 0.66], [0.1, 1], [0.66, 0.66]], p = L.map(([v, q], j) => range(n).map((i) => { const a = ((i + (j % 2) / 2) / n) * tau + s, k = r * q * (0.86 + 0.3 * fleck(i + s, j + 1)); return [x + sin(a) * k, y + r * 0.64 * v, z + cos(a) * k] })); const low = [x, y - r * 0.5, z], top = [x, y + r * 0.66, z]; for (let i = 0; i < n; i++) { const m = (i + 1) % n; b.tri(low, p[0][m], p[0][i], LEAF[0], 0.72, 0.84, 0.84); for (const j of [0, 1]) b.quad(p[j][i], p[j][m], p[j + 1][m], p[j + 1][i], LEAF[(i + j) % 2 + (j ? 1 : 0)], 0.86, 0.86, 1, 1); b.tri(p[2][i], p[2][m], top, LEAF[2], 1, 1, 1.05) } }
function plane(b, x, z, s) { if (!near(b)) { b.lathe; b.at(x, G, z, () => b.lathe([[0.7, 2.6, 0.7], [2.9, 5.2], [0, 8]], 4, [LEAF[0], LEAF[1]], 0, tau, s)); return } b.at(x, G, z, () => { b.lathe([[0.44, 0, 0.8], [0.29, 0.6], [0.23, 5.2]], 5, [0xd6c8a4, 0xa9a27e]);  b.sway(0.04, () => { for (let i = 0; i < 2; i++) { const a = s + i * pi; clump(b, sin(a) * 1.35, 5.3 + 0.5 * i, cos(a) * 1.35, 2.25, s + i) } clump(b, 0, 7.0, 0, 2.0, s + 7) }) }) }
// Where the fire is fed: a brick gallery against the bath house, vaulted, its floor a metre down. In the back wall the mouth of the furnace, three boilers over it (Vitruvius: hot, tepid, cold), and beside it the low hollow under the heated floor, carried on little brick piers, where the hot air goes.
function furnaceGallery(b) {
  const [x0, x1, z0, z1] = PIT, X = furnace.x, W1 = furnace.w / 2, zf = furnace.z + furnace.d / 2, y0 = 0.03, sp = G + 3.4, top = G + 5.45, zm = (z0 + zf) / 2, R = (zf - z0) / 2 - 0.25, fire = -47.6, m = (u, v, h) => [X + u, v, z0 + 0.16 + h], u0 = fire - X
  // the pit: floor and sides, with the garden's level all round
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) slab(b, x0 + ((x1 - x0) * i) / 5, x0 + ((x1 - x0) * (i + 1)) / 5, z0 + ((z1 - z0) * j) / 3, z0 + ((z1 - z0) * (j + 1)) / 3, y0, b.jit(0xb98a68, 0.05))
  pane(b, faceTo(x0, (z0 + z1) / 2, pi / 2), -2.45, 2.45, y0, G, 0, BRICK2); pane(b, faceTo(x1, (z0 + z1) / 2, -pi / 2), -2.45, 2.45, y0, G, 0, BRICK2); pane(b, faceTo(X, z1, pi), -4.9, 4.9, y0, G, 0, BRICK2)
  // the back wall, with its two openings
  const hol = [0.75, 4.05, 0.36, 1.16]; K.veneer(b, m, -4.9, 4.9, [[y0, 1.9, BRICK2], [1.9, sp + 0.5, BRICK]], { holes: [[u0 - 1.0, u0 + 1.0, y0, 1.0], hol], du: 2.4 })
  { const q = (u, v, h) => m(u0 + u, v, h); b.lit(1.6, () => { pane(b, q, -1, 1, y0, 1.0, -0.035, 0xc8481c); for (const [u, h] of [[-0.62, 0.95], [-0.15, 1.35], [0.35, 1.1], [0.72, 0.8]]) b.tri(q(u - 0.3, 0.08, 0.05), q(u + 0.3, 0.08, 0.05), q(u + 0.05, h, 0.05), C.flame); for (const [u, h] of [[-0.35, 0.6], [0.2, 0.75], [0.55, 0.5]]) b.tri(q(u - 0.2, 0.08, 0.08), q(u + 0.2, 0.08, 0.08), q(u, h, 0.08), C.ember) }); for (let i = 0; i < 8; i++) { const A = (k) => q(-cos((k * pi) / 8) * 1.0, 1.0 + sin((k * pi) / 8) * 0.8, 0.02); b.tri(q(0, 1.0, 0.02), A(i + 1), A(i), 0x8a3a1c) } stones(b, (u, v, h) => q(u, 1.0 + (v - 1.0) * 0.85, h), 1.0, 0.4, 1.0, 0xf0c79a, { n: 9, other: 0xdba678, h: 0.1 }); for (const s of SIDES) pane(b, q, s * 1.2 - 0.2, s * 1.2 + 0.2, y0, 1.0, 0.1, 0xdba678) }
  { const [a, c, v0, v1] = hol; b.lit(0.9, () => pane(b, m, a, c, v0, v1, -0.035, 0xa8401c)); for (let i = 0; i < 6; i++) { const u = a + 0.3 + i * 0.54; for (let k = 0; k < 4; k++) pane(b, m, u - 0.13, u + 0.13, v0 + k * 0.2 + 0.015, v0 + k * 0.2 + 0.185, 0.0, b.jit(0xd08a5c, 0.07)) } bar(b, m, a - 0.1, v1 + 0.1, c + 0.1, v1 + 0.1, 0.2, 0.14, 0xf0dfbc); bar(b, m, a - 0.1, v1 + 0.27, c + 0.1, v1 + 0.27, 0.13, 0.2, S.giallo); bar(b, m, a - 0.1, v0 - 0.06, c + 0.1, v0 - 0.06, 0.12, 0.1, 0xdba678) } // piers, tiles, the marble floor on top
  // three boilers on a brick ledge over the fire, each a step lower, a pipe from one to the next and into the wall
  b.box(u0 + X + 0.7, 2.05, z0 + 0.85, 5.0, 0.3, 1.6, 0xdba678, 'flrtd'); for (const x of [-49.2, -46.15]) b.box(x, y0, z0 + 1.2, 0.34, 2.02, 0.8, BRICK2, 'flr')
  for (const [i, x] of [-48.6, -46.8, -45.1].entries()) { const h = 1.75 - i * 0.22, c = [0xc8783c, 0xb98a4c, 0xa89a6c][i]; b.at(x, 2.35, z0 + 0.92, () => { b.lathe([[0.62, 0], [0.74, 0.12], [0.74, h], [0.5, h + 0.24], [0, h + 0.32]], 9, [dim(c, 0.8), c, c, dim(c, 1.15)]); for (const y of [0.4, h - 0.25]) b.lathe([[0.75, y - 0.05, 0.9], [0.79, y], [0.75, y + 0.05]], 9, BRONZE); b.lathe([[0.1, h + 0.28], [0.1, h + 0.42], [0, h + 0.44]], 5, BRONZE) }); if (i < 2) b.limb([x + 0.6, 3.75 - i * 0.2, z0 + 1.0], [x + 1.3, 3.55 - i * 0.2, z0 + 1.0], 0.09, 0.09, 0x9a9a92, 5, false) }
  b.limb([-44.4, 3.3, z0 + 0.95], [-43.2, 3.3, z0 + 0.95], 0.09, 0.09, 0x9a9a92, 5, false); b.limb([-43.2, 3.38, z0 + 0.95], [-43.2, 1.5, z0 + 0.2], 0.09, 0.09, 0x9a9a92, 5, false)
  // the vault and what carries it
  const n = 8, V = (k, x) => [x, sp + sin((k * pi) / n) * 1.7, zm + cos((k * pi) / n) * R]
  for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { const a = X - W1 + 0.4 + ((2 * W1 - 0.8) * i) / 4, c = X - W1 + 0.4 + ((2 * W1 - 0.8) * (i + 1)) / 4; b.quad(V(k, a), V(k, c), V(k + 1, c), V(k + 1, a), b.jit(i % 2 ? 0xd79a72 : 0xdfaa80, 0.05), 0.85, 0.85, 0.85, 0.85) }
  for (const s of SIDES) { const x = X + s * (W1 - 0.4), q = faceTo(x, zm, (-s * pi) / 2); pane(b, q, -R - 0.25, R + 0.25, G, sp, 0, BRICK); endWall(b, q, R, sp, 1.7, BRICK, n); b.box(X + s * (W1 - 0.2), 0, zm, 0.4, top, zf - z0, BRICK, s > 0 ? 'r' : 'l') }
  // the front: three arches, rails between
  const f = faceTo(X, zf), fi = faceTo(X, zf - 0.55, pi), bay = furnace.w / 3, r = 1.45, sa = G + 1.95
  for (let i = -1; i <= 1; i++) { const q = (u, v, h) => f(i * bay + u, v, h), qi = (u, v, h) => fi(-i * bay + u, v, h); for (const [w, c] of [[q, BRICK], [qi, BRICK2]]) { for (const s of SIDES) pane(b, w, s > 0 ? r : -bay / 2, s > 0 ? bay / 2 : -r, 0, sa, 0, c); K.overArch(b, w, r, sa, bay / 2, w === q ? top : sp + 0.85, c, { n: 10, vary: 0 }) } K.archWay(b, q, r, sa, 0.55, 0xdba678, 0xdba678, 10); stones(b, q, r, 0.36, sa, 0xf0c79a, { n: 11, other: 0xdba678, h: 0.08 })
    for (let k = -3; k <= 3; k++) bar(b, (u, v, h) => q(u, v, h - 0.3), k * 0.42, G, k * 0.42, G + 0.95, 0.06, 0.06, P.iron); bar(b, (u, v, h) => q(u, v, h - 0.32), -r, G + 0.98, r, G + 0.98, 0.09, 0.1, P.iron) }
  slab(b, x0 - 0.6, x1 + 0.6, z1, zf, G + 0.01, 0xdba678)
  K.run(b, f, -W1, W1, [[0, top - 0.5, 0.7], [0.22, top - 0.25], [0.26, top], [-0.1, top + 0.03]], [WHITE, PALE, SHADE], { step: 20 }); { const p = [[X - W1 - 0.1, top, zf + 0.25], [X + W1 + 0.1, top, zf + 0.25], [X + W1 + 0.1, top + 0.9, z0], [X - W1 - 0.1, top + 0.9, z0]]; b.quad(...p, 0xcf5935); for (let i = 0; i <= 12; i++) { const x = X - W1 + (i * furnace.w) / 12; b.limb([x, top + 0.1, zf + 0.22], [x, top + 0.95, z0], 0.13, 0.13, 0xe37c47, 3, false) } for (const s of SIDES) b.tri(...(s > 0 ? [[X + W1, top, zf], [X + W1, top, z0], [X + W1, top + 0.9, z0]] : [[X - W1, top, z0], [X - W1, top, zf], [X - W1, top + 0.9, z0]]), BRICK) }
  // six steps down at the right, wood ready, a man at the fire
  for (let i = 0; i < 5; i++) b.box(-42.5, y0, z1 - 0.3 - i * 0.5, 1.6, (G - y0) * (1 - (i + 0.5) / 5.5), 0.5, 0xdba678, 'flrt')
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) b.limb([-51 + i * 0.36 + j * 0.18, y0 + 0.18 + j * 0.31, z0 + 2.4], [-51 + i * 0.36 + j * 0.18, y0 + 0.18 + j * 0.31, z0 + 4.2], 0.18, 0.18, b.jit(0xa06a3c, 0.12), 5)
  W.bather(b, -49.7, y0, z0 + 2.7, 2.4, { pose: 'work', dress: 'tunic', c: 0x9a5a34, hair: 0x2c1c18 })
  torchAt(b, x1 + 0.18, G + 2.1, z0 + 3, -pi / 2); lamp(b, fire, 1.2, z0 + 1.8, 7, 1.5); lamp(b, X + 2.4, 0.9, z0 + 1.2, 4, 0.7); lamp(b, fire + 0.6, 3.6, z0 + 3.4, 6, 1); lamp(b, x1 - 0.6, G + 2.3, z0 + 3, 6, 0.8)
}
const PIT = [furnace.x - 4.9, furnace.x + 4.9, D.z1, D.z1 + 4.9] // the furnace gallery's floor lies a metre under the garden
function garden(b) {
  const N = near(b), T = D.front, seg = N ? 1 : 0
  // ---- the ground: sand paths round lawns
  const ground = (x0, x1, z0, z1, c = SAND, y = G - 0.02, s = 16) => { const nx = N ? max(1, round((x1 - x0) / s)) : 1, nz = N ? max(1, round((z1 - z0) / s)) : 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) slab(b, x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, z0 + ((z1 - z0) * j) / nz, z0 + ((z1 - z0) * (j + 1)) / nz, y, N ? b.jit(c, 0.03) : c) }
  ground(-110, 110, T.z1, D.z0); for (const e of SIDES) ground(min(e * D.bx, e * 110), max(e * D.bx, e * 110), D.z0, D.z1); if (!N) ground(-110, 110, D.z1, D.back.z); else { const [x0, x1, , z1] = PIT; ground(-110, 110, z1, D.back.z); ground(-110, x0, D.z1, z1); ground(x1, 110, D.z1, z1) }
  const lawn = (x0, x1, z0, z1) => { ground(x0, x1, z0, z1, GRASS, G + 0.03, 9); if (N) b.frame([[0, G - 0.02], [0.02, G + 0.12], [-0.22, G + 0.13], [-0.24, G + 0.02]], x0, x1, z0, z1, SHADE, 99) }
  const LAWNS = [[10.4, 47.6, -93.4, -87.4], [10.4, 47.6, -81, -75], [51.6, 74.6, -94, -89], [82.6, 93.8, -59, -37], [82.6, 93.8, -17, 29], [25, 69, 76.8, 81.4], [74.4, 98.4, 88.8, 93], [5, 26, 44, 50], [5, 26, 55, 61], [64, 80, 44, 60], [41, 72, 28, 36], [50, 74, -87.4, -76], [46, 62, 63.6, 72]]
  // worn and freshly raked patches, under everything that is paved or planted
  if (N) for (let i = 0, set = 0; i < 400 && set < 76; i++) { const e = i % 2 ? 1 : -1, back = i % 4 < 2, x = e * (back ? 3 + 104 * fleck(i, 21) : i % 8 < 4 ? 80 + 26 * fleck(i, 21) : 4 + 70 * fleck(i, 21)), z = back ? 24 + 58 * fleck(i, 22) : i % 8 < 4 ? -66 + 78 * fleck(i, 22) : -95 + 22 * fleck(i, 22); if ([...LAWNS, [fields.ball[0], fields.ball[1], 41, 62], [0, 60, 80, 96], [0, 4, 36, 82], [94, 100, -72, 80], [0, 20, 10, 36]].some(([x0, x1, z0, z1]) => abs(x) > x0 - 1.5 && abs(x) < x1 + 1.5 && z > z0 - 1.2 && z < z1 + 1.2)) continue; set++; const w = 3 + 4.5 * fleck(i, 23), d = 1.8 + 2.4 * fleck(i, 24), c = b.jit(i % 3 ? 0xd0a56a : 0xf8e6bc, 0.03), n = 7, p = (k) => { const a = (-k * tau) / n, q = 0.75 + 0.4 * fleck(i * 7 + (k % n), 25); return [x + cos(a) * w * q, G - 0.006, z + sin(a) * d * q] }; for (let k = 0; k < n; k++) b.tri([x, G - 0.006, z], p(k), p(k + 1), c) }
  for (const e of SIDES) for (const [x0, x1, z0, z1] of LAWNS) lawn(min(e * x0, e * x1), max(e * x0, e * x1), z0, z1)
  // clipped hedges round the open lawns, and flower beds in rows
  const hedge = (x0, x1, z0, z1) => b.box((x0 + x1) / 2, G, (z0 + z1) / 2, x1 - x0, 0.62, z1 - z0, N ? b.jit(0x5f8a45, 0.08) : 0x5f8a45, box5)
  if (N) for (const [a, c, z0, z1] of beds) { const e = a > 0 ? 1 : -1; { hedge(a + 0.5, c - 0.5, z0 + 0.4, z0 + 0.95); hedge(a + 0.5, c - 0.5, z1 - 0.95, z1 - 0.4); const n = round((c - a) / 2.2); for (let i = 0; i < n; i++) { const x = a + 1.6 + ((c - a - 3.2) * (i + 0.5)) / n, z = (z0 + z1) / 2, w = 0.75, d = (z1 - z0) / 2 - 1.5; b.quad([x - w, G + 0.2, z + d], [x + w, G + 0.2, z + d], [x + w, G + 0.2, z - d], [x - w, G + 0.2, z - d], b.jit([0xc23a4e, 0xf0dca0, 0xe59a4a, 0xb77fb0][(i + (e > 0 ? 0 : 2)) % 4], 0.08)); b.quad([x - w, G + 0.02, z + d], [x + w, G + 0.02, z + d], [x + w, G + 0.2, z + d], [x - w, G + 0.2, z + d], 0x6f9148) } } }
  // paved ways: from the gate, along the front of the baths, to the doors
  const pave = (x0, x1, z0, z1, s = 2.4) => { if (!N) return slab(b, x0, x1, z0, z1, G + 0.012, 0xdcc497); slab(b, x0, x1, z0, z1, G + 0.0, 0xb59a72); const nx = max(1, round((x1 - x0) / s)), nz = max(1, round((z1 - z0) / s)), w = (x1 - x0) / nx, d = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) slab(b, x0 + i * w + 0.04, x0 + (i + 1) * w - 0.04, z0 + j * d + 0.04, z0 + (j + 1) * d - 0.04, G + 0.022, b.jit((i + j) % 2 ? 0xe6d2a8 : 0xdcc497, 0.04)) }
  pave(-3.6, 3.6, T.z1 + 0.2, -73, 2.4); pave(-62, 62, -72.8, -68.2, 4.6); for (const e of SIDES) pave(min(e * 95, e * 99), max(e * 95, e * 99), -72, 80, 4); pave(-2.4, 2.4, 36, 82, 4.8); for (const e of SIDES) { pave(min(e * 27.6, e * 32.4), max(e * 27.6, e * 32.4), 16, 40, 4.8); pave(min(e * 2.4, e * 32.4), max(e * 2.4, e * 32.4), 37, 41, 5) }
  // ---- trees: planes in rows, cypresses behind
  for (const [i, [x, z]] of planes.entries()) { if (!N && i % 2) continue; plane(b, x, z, i * 1.7); if (N) b.at(x, G + 0.03, z, () => b.lathe([[0.92, 0.1], [0.7, 0.1], [0, 0.1]], 6, [WHITE, 0x8a6242])) }
  for (const [i, [x, z]] of cypresses.entries()) b.at(x, G, z, () => b.lathe(N ? [[0.2, 0], [0.92, 1.2, 0.8], [0.84, 3.8], [0, 7.6]] : [[0.4, 0.4], [0.9, 2], [0, 7.4]], N ? 5 : 3, N ? [0x35562f, 0x3f6335, 0x4d7540] : 0x3f6335, 0, tau, i))
  // ---- four round basins, where the survey plan has them
  for (const [i, [x, z]] of basins.entries()) b.at(x, G, z, () => { if (!N) { b.lathe([[BASIN, 0], [BASIN, 0.6], [BASIN - 0.4, 0.6]], 6, WHITE); b.lathe([[BASIN - 0.4, 0.5], [0, 0.5]], 6, W.WATER.mid); return } b.lathe([[BASIN, 0, 0.8], [BASIN, 0.56], [BASIN - 0.45, 0.56], [BASIN - 0.45, 0.26]], 14, [SHADE, WHITE, S.cipollino]); b.lit(0.3, () => { b.lathe([[BASIN - 0.44, 0.38], [BASIN - 1.3, 0.38]], 14, W.WATER.edge); b.lathe([[BASIN - 1.3, 0.38], [0, 0.38]], 14, W.WATER.mid) }); b.lathe([[0.5, 0.3], [0.26, 0.6], [0.22, 1.5], [1.1, 1.8], [1.16, 1.95], [0.9, 1.92]], 9, [S.porphyry, S.porphyry, S.porphyry, WHITE, WHITE]); b.lit(0.3, () => { b.lathe([[0.95, 1.9], [0, 1.9]], 9, W.WATER.shine); b.both(() => { for (let k = 0; k < 7; k++) { const a = (k * tau) / 7, f = (r, y, s) => [sin(a + s) * r, y, cos(a + s) * r]; b.quad(f(1.12, 1.92, -0.05), f(1.12, 1.92, 0.05), f(1.6, 1.2, 0.05), f(1.6, 1.2, -0.05), W.WATER.shine); b.quad(f(1.6, 1.2, -0.05), f(1.6, 1.2, 0.05), f(1.8, 0.4, 0.06), f(1.8, 0.4, -0.06), W.WATER.foam) } }) }); b.at(0, 1.9, 0, () => { b.lathe([[0, -0.1], [0.24, 0.05], [0.3, 0.3], [0.12, 0.62], [0.05, 0.75]], 6, BRONZE); b.lit(0.4, () => b.lathe([[0.05, 0.7], [0.12, 1.2], [0, 1.7]], 4, W.WATER.foam)) }) })
  if (!N) { ground(fields.sand[0], fields.sand[1], fields.sand[2], fields.sand[3], 0xf0dcae, G + 0.02); ground(fields.ball[0], fields.ball[1], fields.ball[2], fields.ball[3], 0xd9a878, G + 0.02); ground(-54, 54, 84.2, 88.3, 0xd9a878, G + 0.02); b.box(furnace.x, G, furnace.z, furnace.w, 5.2, furnace.d, BRICK, 'flrt'); return }
  // ---- statues along the ways, benches with people, lamps
  for (const [x, z, i] of bases) { const side = x > 0 ? 1 : -1, q = HALF[side]; b.at(x, G, z, () => { pedestal(b, 1.15, 1.35, q.deep); const m = faceTo(0, 0.58); pane(b, m, -0.4, 0.4, 0.45, 0.95, 0.03, WHITE); b.at(0, 1.35, 0, () => (i % 3 === 1 ? doll(b, 'general', { stone: BRONZE, robe: BRONZE, cloak: q.cloth }) : K.figure(b, ['hero', 'lady', 'king', 'lady', 'hero', 'general'][(i * 2 + (side > 0 ? 1 : 0)) % 6], { stone: i % 2 ? BRONZE : WHITE, robe: i % 2 ? BRONZE : PALE, cloak: i % 2 ? dim(BRONZE, 0.8) : ROBES[(i + (side > 0 ? 3 : 0)) % 7], metal: GOLD })), 0, 2.7) }, z < D.z0 ? -side * pi / 2 : 0) }
  for (const [x, z] of benches) b.at(x, G, z, () => { b.box(0, 0.36, 0, 2.4, 0.13, 0.56, WHITE, 'fblrtd'); for (const s of SIDES) b.box(s * 0.9, 0, 0, 0.26, 0.36, 0.46, SHADE, 'fblr') })
  for (const [i, [x, z]] of sitters.entries()) W.bather(b, x, G + 0.5, z - 0.05, pi, { light: z > 60, pose: 'sit', dress: i % 3 ? 'tunic' : 'cloth', c: [W.TOWEL, 0x5f8a5a, 0xe0a13a, 0xb0301f, 0x2b8290][i % 5], hair: [0x3a1f1c, 0x8f8a84, 0x6a4028][i % 3] })
  for (const [x, z] of gardenLamps) { const l = lampOn(b, x, z, G, 2.3, 6.5, 0.9); b.lamps.push([...l, 3.4]) }
  // ---- the playing fields
  { const [x0, x1, z0, z1] = fields.sand; ground(x0, x1, z0, z1, 0xf0dcae, G + 0.02, 6); b.frame([[0, G - 0.02], [0, G + 0.16], [-0.3, G + 0.17], [-0.3, G + 0.02]], x0, x1, z0, z1, SHADE, 99); b.at(-46.7, G + 0.035, 51.4, () => { for (let i = 0; i < 20; i++) { const a = (i * tau) / 20, c = ((i + 1) * tau) / 20, f = (t, r) => [sin(t) * r, 0, cos(t) * r]; b.quad(f(a, 5), f(c, 5), f(c, 4.75), f(a, 4.75), 0xb98a5a) } })
    for (let i = 0; i < 14; i++) { const x = x0 + 1 + 22 * fleck(i, 9), z = z0 + 1 + 18 * fleck(i, 8), s = 0.5 + fleck(i, 7); b.tri([x - s, G + 0.03, z], [x + s, G + 0.03, z + 0.3], [x, G + 0.03, z - s * 0.6], 0xd9bd8a) } }
  { const [x0, x1, z0, z1] = fields.ball; ground(x0, x1, z0, z1, 0xd9a878, G + 0.02, 6); const m = onto((x0 + x1) / 2, G + 0.035, (z0 + z1) / 2), w = (x1 - x0) / 2, d = (z1 - z0) / 2, L = (a, c, e, f) => pane(b, m, a, c, e, f, 0, WHITE); L(-w, w, -d, -d + 0.16); L(-w, w, d - 0.16, d); L(-w, -w + 0.16, -d, d); L(w - 0.16, w, -d, d); L(-0.08, 0.08, -d, d); b.blob(46.2, G + 3.1, 52.2, 0.24, 0.24, 0.24, 0xb0301f, 7) }
  ground(-54, 54, 84.2, 88.3, 0xd9a878, G + 0.02, 9); for (const z of [84.2, 85.55, 86.9, 88.2]) slab(b, -52, 52, z, z + 0.08, G + 0.036, 0xf4e4c0); for (const [x, z] of fields.posts) b.at(x, G, z, () => b.lathe([[0.42, 0], [0.36, 0.5], [0.3, 1.8], [0, 2.6]], 7, [WHITE, S.porphyry, GOLD]))
  for (const [i, [x, z, yaw, pose, c]] of players.entries()) W.bather(b, x, G + 0.02, z, yaw, { pose, dress: 'tunic', c, hair: [0x3a1f1c, 0x6a4028, 0x2c1c18][i % 3] })
  furnaceGallery(b)
  b.at(woodpile[0], G, woodpile[1], () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - j; i++) b.limb([-1.9 + i * 0.58 + j * 0.29, 0.26 + j * 0.44, -1.1], [-1.9 + i * 0.58 + j * 0.29, 0.26 + j * 0.44, 1.1], 0.25, 0.25, b.jit(0xa06a3c, 0.12), 5) })
  // the low door: a plain hut over a stair, a torch, nothing written on it
  b.at(lowDoor.x, G, lowDoor.z, () => { b.box(0, 0, 0, 4, 2.7, 5.4, 0xa06a4c, 'fblr'); b.box(0, 2.7, 0, 4.3, 0.28, 5.7, 0xcf5935, box5); const m = faceTo(2, 0, pi / 2); pane(b, m, -0.8, 0.8, 0, 2.1, 0.04, 0x4a2a1c); for (const s of SIDES) bar(b, m, s * 0.95, 0, s * 0.95, 2.1, 0.28, 0.14, SHADE); bar(b, m, -1.2, 2.25, 1.2, 2.25, 0.3, 0.18, SHADE); bar(b, m, 0.45, 1.0, 0.62, 1.0, 0.1, 0.12, GOLD); torchAt(b, 2.02, 1.75, 1.7, pi / 2) }); lamp(b, lowDoor.x + 2.7, G + 2, lowDoor.z - 1.7, 6, 0.9)
}
export default {
  id: 'caracalla', kind: 'grand', name: 'Baths of Caracalla', sub: 'Below the Aventine, as opened in AD 216, with the outer walls of the next few years', notes: [
    { kind: 'known', text: 'None of this stood in 49 BC. Caracalla opened the baths in AD 216; later writers credit Elagabalus and Alexander Severus with the outer porticoes.' },
    { kind: 'known', text: 'The outer walls measure 337 by 328 metres. The model keeps every room’s share at 0.71 of the real size; doors, steps and benches are full size.' },
    { kind: 'likely', text: 'The order: undress, exercise, sweat, then the round hot room, the small warm room, the cold hall and a swim. Two mirrored halves let two streams of people do it at once.' },
    { kind: 'known', text: 'The hot room was round, about 36 metres across, on eight piers with big windows to the south-west. An ancient writer says nobody could copy its roof.' },
    { kind: 'known', text: 'Three cross vaults and eight granite columns made the cold hall. One great column went to Florence in the 1560s; books disagree whether it stood here or by the pool.' },
    { kind: 'known', text: 'The tired Hercules, the Bull group and Flora were dug up here in the 1540s and are now in Naples; a second Hercules is at Caserta. For Flora even that is doubted.' },
    { kind: 'guessed', text: 'Where each statue stands. The Bull probably stood in the south-east yard, the famous Hercules between the cold hall and that yard. We moved him so you can meet him.' },
    { kind: 'known', text: 'Mosaics with athletes, boxers and judges covered the floors of the two half-round rooms. They are in the Vatican now; some scholars date them a century later.' },
    { kind: 'likely', text: 'Olympiodorus counted 1,600 marble seats. Modern estimates run to 6,000 or 8,000 bathers a day.' },
    { kind: 'likely', text: 'Bathing usually began about the eighth hour, after noon. Bathing after dark was unusual but not unknown: Juvenal, a century earlier, mocks a lady who did it.' },
    { kind: 'guessed', text: 'Who bathed when. Emperors forbade mixed bathing more than once, so it kept happening. We show everybody in towels or tunics.' },
    { kind: 'guessed', text: 'The gilded lattice under the dome, and its height. The old text speaks of bronze or copper gratings; what they were, and in which room, is argued over.' },
    { kind: 'guessed', text: 'Our own: the gilded Hercules on the gate, every inscription, the yellow and the red half. And the sun in the hot room stands as high as in summer.' },
    { kind: 'known', text: 'Under your feet ran about two kilometres of tunnels: furnaces, wood stores, a mill, and one of Rome’s largest surviving shrines of Mithras. We show one furnace gallery, lifted into daylight, and a low door.' },
    { kind: 'known', text: 'The real garden stood on a platform some 6 metres over the street. Here it is one metre: six low steps at each gate.' },
    { kind: 'guessed', text: 'The curved walks behind the side halls are left out, because a street needs the ground. Which wall belonged to which library we don’t know either.' },
  ],
  pieces: {
    block: { w: 153, d: 100, h: 31.4, versions: ['near', 'far'], cell: 0.5, draw: block }, range: { w: 241, d: 214, h: 23.6, versions: ['near', 'far'], cell: 0.5, draw: range1 },
    garden: { w: 220, d: 195, h: 9, versions: ['near', 'far'], cell: 0.5, draw: garden }, back: { w: 241, d: 34, h: 18.4, versions: ['near', 'far'], cell: 0.45, draw: back },
    pool: { versions: ['near', 'far'], cell: 0.42, reach: 12, ground: 0.2, draw: pool }, cold: { versions: ['near', 'far'], cell: 0.42, reach: 12, ground: 0.2, draw: cold }, yards: { versions: ['near', 'far'], cell: 0.42, reach: 11, ground: 0.2, draw: yards }, hot: { versions: ['near', 'far'], cell: 0.42, reach: 13, ground: 0.2, draw: hot }, library: { versions: ['near', 'far'], cell: 0.36, reach: 12, ground: 0.2, draw: library },
    shut: { versions: ['near', 'far'], draw: shut }, shutlib: { versions: ['near', 'far'], draw: shutlib }, sunlight: { versions: ['near'], strength: 0.001, draw: sunlight }, shafts: { versions: ['near'], strength: 0.001, draw: shafts },
  },
}
