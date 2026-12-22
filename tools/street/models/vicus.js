// The vicus: the joined houses that fill the streets between the shops, with corners, row ends, bases for the slopes, a gate and an arch. Sources and guesses: sources/vicus.md
import { P, C, dim, pi, lamp, faces, door, slit, slope, wallLamp, ridge, amphora, bar, casement, oldFace, dado, patch, timbered, gallery, washing, washPole, archway, spandrel, fleck } from '../kit/parts.js'
const both = [-1, 1]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const RAW = 0xb07c4c, TUFA = P.tufa, TUFA2 = 0xa3875f, TUFA3 = 0xc4a67c, EARTH = 0xc79c6c, TILE = 0xcf6a40, WINE = 0x8a3527, UMBER = 0x7d5338, SLATE = 0x5f6a5c

// ------------------------------------------------------------ the numbers every joined house shares
// Front wall, back wall, first floor, eaves with two and with three storeys, the roof's rise and its overhang. The 9 m units have their front at 4.3 too.
export const size = { width: 12.1, depth: 12, doors: 1.2 /* no street door further right than this: the steps of a base go there */, front: 4.3, back: -2.6, floor1: 3.95, eaves2: 6.7, eaves3: 9.45, rise: 0.4, over: 0.42, step: 0.65, tread: 0.3, lane: 1.55, alley: 4.6 }
const { front: FZ, back: BZ, floor1: Y1, eaves2: Y2, eaves3: Y3, rise: RISE, over: OUT } = size
const ZC = (FZ + BZ) / 2, HALF = (FZ - BZ) / 2, X = size.width / 2

// Windows: the hole and frame are the kit's; the shutters take the cloth tint, so one house differs from the next.
const win = (u, v, leaf = 'open', w = 0.8, h = 1.15, more = {}) => ({ ...casement(u, v, w, h, 'bare', RAW, more), wing: leaf })
function shutters(b, [map], list, raw) {
  const paint = (fn) => (raw ? fn() : b.flag(3, fn)), tone = raw ? RAW : 0xf4ece0
  for (const q of list) {
    if (!q.wing || q.wing === 'bare') continue
    const { u0, u1, v0, v1, wing } = q, half = (u1 - u0) / 2, a = v0 + 0.02, c = v1 - 0.02
    if (!b.level) { if (!raw) paint(() => b.quad(map(wing === 'shut' ? u0 : u0 - half, a, 0.03), map(wing === 'shut' ? u1 : u1 + half, a, 0.03), map(wing === 'shut' ? u1 : u1 + half, c, 0.03), map(wing === 'shut' ? u0 : u0 - half, c, 0.03), tone)); continue }
    for (const s of both) {
      const at = s < 0 ? u0 : u1, turn = wing === 'shut' || (wing === 'half' && s > 0) ? 0 : wing === 'ajar' ? 2.1 + 0.2 * s : pi, k = Math.cos(turn) * -s, o = Math.sin(turn), W = half - 0.015
      const f = (r, v, h) => map(at + r * k, v, 0.045 + r * o + h)
      paint(() => b.both(() => {
        b.quad(f(0, a, 0.05), f(W, a, 0.05), f(W, c, 0.05), f(0, c, 0.05), tone)
        if (!b.fine) return
        b.quad(f(W, a, 0), f(W, a, 0.05), f(W, c, 0.05), f(W, c, 0), dim(tone, 0.8))
        for (const t of [0.2, 0.78]) { const y = v0 + (v1 - v0) * t; b.quad(f(0.04, y - 0.045, 0.07), f(W - 0.04, y - 0.045, 0.07), f(W - 0.04, y + 0.045, 0.07), f(0.04, y + 0.045, 0.07), dim(tone, 0.6)) }
      }))
    }
  }
}
// The plaster: upright strips cut by their own openings, and all at the same heights near the foot and the top, so the soft shade runs level along the wall.
function skin(b, [map, len], v0, v1, open, foot) {
  const cut = [-len / 2, len / 2, ...open.flatMap((q) => [q.u0, q.u1])].filter((u) => Math.abs(u) <= len / 2).sort((p, q) => p - q), us = [cut[0]]
  for (const u of cut) { const a = us.at(-1), n = Math.max(1, Math.round((u - a) / 3.4)); if (u - a > 1e-4) for (const i of range(n)) us.push(a + ((u - a) * (i + 1)) / n) }
  const tall = v1 - v0 > 2 ? [v0 + 0.9, v1 - 0.65] : []
  b.flag(1, () => { for (const i of range(us.length - 1)) {
    const m = (us[i] + us[i + 1]) / 2, own = open.filter((q) => m > q.u0 && m < q.u1), vs = [v0, v1, ...own.flatMap((q) => [q.v0, q.v1]), ...tall.filter((v) => !own.some((q) => Math.abs(v - q.v0) < 0.3 || Math.abs(v - q.v1) < 0.3 || (v > q.v0 && v < q.v1)))].sort((p, q) => p - q)
    const k = (v) => (v < v0 + 0.01 ? foot : v > v1 - 0.01 ? 0.95 : 1)
    for (const j of range(vs.length - 1)) { const a = vs[j], c = vs[j + 1], y = (a + c) / 2; if (c - a > 1e-3 && !own.some((q) => y > q.v0 && y < q.v1)) b.quad(map(us[i], a, 0), map(us[i + 1], a, 0), map(us[i + 1], c, 0), map(us[i], c, 0), P.plaster, k(a), k(a), k(c), k(c)) }
  } })
}
// One wall of one storey with all that is in it.
function wall(b, F, v0, v1, open = [], o = {}) {
  if (b.level === 1) { // the kit gives a slit doorposts at this distance: a dark hole and a sill are enough
    for (const { u0, u1, v0: y, v1: t } of open.filter((q) => q.kind === 'slit')) { b.quad(F[0](u0, y, 0.03), F[0](u1, y, 0.03), F[0](u1, t, 0.03), F[0](u0, t, 0.03), 0x35201a); bar(b, F[0], u0 - 0.12, y - 0.07, u1 + 0.12, y - 0.07, 0.14, 0.12, P.travertine) }
    open = open.filter((q) => q.kind !== 'slit')
  }
  if (b.fine) skin(b, F, v0, v1, open, o.foot ?? 1)
  oldFace(b, b.fine ? [F[0], 0] : F, v0, v1, P.plaster, open, o) // near, only the openings
  shutters(b, F, open, o.raw)
  if (o.dado && (b.level || o.far)) dado(b, F, v0, o.sh ?? 1.05, o.dado, open, o.line)
}
// The painted foot stands 4 cm out: this turns it round a free corner at x, z.
const turnFoot = (b, x, z, c, h = 1.05, e = 0.04) => { b.quad([x, 0, z + e], [x + e, 0, z + e], [x + e, h, z + e], [x, h, z + e], c, 0.7, 0.7, 1, 1); b.quad([x + e, 0, z + e], [x + e, 0, z], [x + e, h, z], [x + e, h, z + e], c, 0.7, 0.7, 1, 1) }
const beam = (b, F, v, t = 0.2, h = 0.07) => b.level && bar(b, F[0], -F[1] / 2, v, F[1] / 2, v, t, h, P.wood)
const roofY = (eave, q) => eave + RISE * (HALF - Math.abs(q)) // height of the roof's bed, q metres from the ridge
// The gable triangle over a side wall at x, s the way it looks.
const gable = (b, x, s, eave) => b.flag(1, () => { const p = [[x, eave, FZ], [x, eave, BZ], [x, eave + HALF * RISE, ZC]]; s > 0 ? b.tri(...p, P.plaster) : b.tri(p[1], p[0], p[2], P.plaster) })
const RUN = HALF + OUT, LONG = Math.hypot(RUN, RUN * RISE), TILES = { pitch: 1.02, row: 1.5 }
// A ridge roof along the street from x0 to x1. Its cut ends are closed by a board, a centimetre inside the party line.
function roof(b, x0, x1, eave, front = 0) {
  const L = x1 - x0, y = (s) => roofY(eave, RUN * (1 - s)) + 0.08, F = RUN + front, yf = (s) => roofY(eave, F * (1 - s)) + 0.08
  slope(b, (u, s, h) => [x0 + L * u, yf(s) + h, ZC + F * (1 - s)], L, Math.hypot(F, F * RISE), TILES)
  slope(b, (u, s, h) => [x1 - L * u, y(s) + h, ZC - RUN * (1 - s)], L, LONG, TILES)
  if (b.level) ridge(b, [x0, y(1) - 0.02, ZC], [x1, y(1) - 0.02, ZC])
  for (const x of [x0 + 0.01, x1 - 0.01]) for (const [e, f] of [[F, yf], [-RUN, y]]) b.both(() => b.quad([x, f(0) - 0.17, ZC + e], [x, f(1) - 0.17, ZC], [x, f(1), ZC], [x, f(0), ZC + e], P.wood))
  if (b.fine) for (const [e, f, s] of [[F, yf, 1], [RUN, y, -1]]) for (const i of range(9)) { const o = OUT; b.at(x0 + 0.3 + ((L - 0.6) * i) / 8, f(0) + RISE * o * 0.5 - 0.17, ZC + s * (e - o * 0.5), () => b.box(0, 0, 0, 0.13, 0.13, o, P.wood, 'flrd'), 0, 1, s * Math.atan(RISE)) }
}
// Behind the house: a walled yard with a lean-to kitchen in one corner. x0, x1: the plot; k0, k1: the kitchen.
function yard(b, x0, x1, k0, k1, o = {}) {
  const t = 0.24, Z = -5.95, h = 2.1, gx = o.gate ?? -2, box = (x, z, w, d, f) => { b.flag(1, () => b.box(x, 0, z, w, h, d, P.plaster, f)); b.box(x, h, z, w, 0.1, d, TILE, b.level ? f + 't' : 't') }
  const left = k0 <= x0 + 0.01, right = k1 >= x1 - 0.01
  if (!left) box(x0 + t / 2, (Z + BZ) / 2, t, BZ - Z, b.level ? 'lr' : 'l'); if (!right) box(x1 - t / 2, (Z + BZ) / 2, t, BZ - Z, b.level ? 'lr' : 'r')
  const a = left ? k1 : x0 + t, c = right ? k0 : x1 - t
  for (const [p, q] of [[a, gx - 0.6], [gx + 0.6, c]]) if (q - p > 0.05) box((p + q) / 2, Z + t / 2, q - p, t, b.level ? 'fblr' : 'b')
  b.box(gx, 0.04, Z + 0.12, 1.2, 1.9, 0.08, RAW, b.level ? 'fbt' : 'b')
  // the kitchen: high against the house, low at the back
  const kz = -5.55, F = faces((k0 + k1) / 2, (kz + BZ) / 2, k1 - k0, BZ - kz), lo = 2.35, hi = 3.4, ks = left ? 'r' : 'l'
  wall(b, F.b, 0, lo, [win(0.4, 1.25, 'bare', 0.6, 0.55)], { foot: 0.7, raw: 1 })
  for (const k of 'lr') { wall(b, F[k], 0, lo, k === ks ? [door(0.3 * (k === 'r' ? 1 : -1), 0.95, 0.06, 2)] : [], { foot: 0.7, raw: 1 }); const x = k === 'r' ? k1 : k0, p = [[x, lo, kz], [x, lo, BZ], [x, hi, BZ]]; b.flag(1, () => (k === 'l' ? b.tri(...p, P.plaster) : b.tri(p[0], p[2], p[1], P.plaster))) }
  const e0 = left ? k0 : k0 - 0.2, e1 = right ? k1 : k1 + 0.2, z0 = kz - 0.38, y0 = lo - 0.38 * 0.356
  slope(b, (u, s, q) => [e1 - (e1 - e0) * u, y0 + 0.07 + (hi - y0) * s + q, z0 + (BZ - z0) * s], e1 - e0, 3.5, { pitch: 1.05, row: 1.75 })
  if (b.level) for (const x of [e0 + 0.01, e1 - 0.01]) b.both(() => b.quad([x, y0 - 0.1, z0], [x, hi - 0.1, BZ], [x, hi + 0.12, BZ], [x, y0 + 0.12, z0], P.wood))
}
const pot = (b, x, y, z, s = 1, leaf = P.leaf) => b.level && b.at(x, y, z, () => { b.lathe([[0.17, 0], [0.27, 0.36], [0.23, 0.42], [0, 0.38]], b.fine ? 7 : 4, P.clay); b.blob(0, 0.7, 0, 0.32, 0.38, 0.32, leaf, b.fine ? 6 : 4) }, 0, s)
const bench = (b, x, w) => { if (!b.level) return; b.box(x, 0.4, FZ + 0.21, w, 0.12, 0.42, P.travertine, 'flrtd'); for (const s of both) b.box(x + s * (w / 2 - 0.2), 0, FZ + 0.18, 0.2, 0.4, 0.34, TUFA, 'flr') } // beyond the last door, out of the way
// A tiled hood on two brackets over a door.
function hood(b, x, y, z, w, reach = 0.75) {
  slope(b, (u, s, h) => [x + w * (u - 0.5), y + 0.4 * s + h, z + reach * (1 - s)], w, reach * 1.15, { pitch: 0.7, row: 0.85 })
  if (b.level) for (const s of both) { const X0 = x + s * (w / 2 - 0.16); b.box(X0, y - 0.1, z + reach / 2, 0.11, 0.12, reach, P.wood, 'flrd'); if (b.fine) b.limb([X0, y - 0.62, z], [X0, y - 0.08, z + reach * 0.8], 0.05, 0.05, P.wood, 4, false) }
}
// The 9 m units leave 5 cm free on their plots. A strip of wall and roof reaches over it from ours, 3 cm behind the front, and hides in a neighbour that has no gap.
// f(x, y, z): where a point of the strip goes; s: which side; X0: the party line.
function closer(b, s, eave, X0 = X, f = (x, y, z) => [x, y, z], front = FZ) {
  if (!b.level) return
  const a = s * X0, c = s * (X0 + 0.06), q = (z, y0, y1) => b.flag(1, () => b.both(() => b.quad(f(a, y0, z), f(c, y0, z), f(c, y1, z), f(a, y1, z), P.plaster)))
  const in_ = X0 === X ? 0.03 : 0.045 // the corner's lies a little deeper, so two strips in one gap never share a plane
  q(FZ - in_, 0, eave - 0.1); q(BZ + in_, 0, eave - 0.1)
  b.flag(2, () => b.both(() => { for (const e of [front + OUT - 0.04 - ZC, -RUN + 0.04]) b.quad(f(a, roofY(eave, e), ZC + e), f(c, roofY(eave, e), ZC + e), f(c, roofY(eave, 0), ZC), f(a, roofY(eave, 0), ZC), 0xb5502e) }))
}
// The shell all of them share: two party walls or one, front, back, roof, yard.
function shell(b, eave, o) {
  const F = faces(0, ZC, 2 * X, FZ - BZ), floors = o.floors, x1 = o.x1 ?? X
  for (const [k, sides] of [['l', 1], ['r', o.x1 ? 0 : 1]]) if (sides) {
    if (b.level) wall(b, F[k], 0, eave, [], { foot: 0.8 }); else b.flag(1, () => { const [m, l] = F[k]; b.quad(m(-l / 2, 0, 0), m(l / 2, 0, 0), m(l / 2, eave, 0), m(-l / 2, eave, 0), P.plaster, 0.86, 0.86, 1, 1) })
    gable(b, k === 'l' ? -X : X, k === 'l' ? -1 : 1, eave); closer(b, k === 'l' ? -1 : 1, eave)
    const s = k === 'l' ? 1 : -1
    patch(b, F[k][0], s * 1.3, eave - 1.2, 1.9, 1.3, eave > 8 ? 'mud' : 'rubble'); patch(b, F[k][0], -s * 1.9, eave - 2.9, 1.7, 1.1, 'mend')
  }
  const cx = (x1 - X) / 2, w = x1 + X, A = faces(cx, ZC, w, FZ - BZ)
  floors.forEach(([v0, v1, f, back], i) => { wall(b, A.f, v0, v1, f, { foot: i ? 1 : 0.72, dado: i ? 0 : o.dado, far: 1, line: o.line }); wall(b, A.b, v0, v1, back, { foot: i ? 1 : 0.78, raw: 1 }) })
  beam(b, A.f, Y1)
  return { ...F, f: A.f, b: A.b, r: o.x1 ? A.r : F.r }
}

// ------------------------------------------------------------ 1. the plain house, two storeys, a door for the house and one for the rooms upstairs
function plain(b) {
  const F = shell(b, Y2, { dado: WINE, floors: [
    [0, Y1, [door(-3.3, 1.3, 0.12, 2.5, TUFA3), door(0.9, 1.05, 0.12, 2.35), slit(-1, 2.25, 0.45, 0.65), slit(3, 2.35, 0.45, 0.65), slit(5.1, 2.25, 0.45, 0.65)], [door(-3.6, 1.05, 0.1, 2.2), slit(-0.6, 2.1, 0.5, 0.7)]],
    [Y1, Y2, [win(-4.9, 4.65), win(-2.2, 4.6, 'half', 0.8, 1.15, { pot: 1 }), win(0.6, 4.7, 'open'), win(2.9, 4.6, 'shut'), win(5, 4.85, 'bare', 0.5, 0.7)], [win(-3.2, 4.7, 'open', 0.7, 1), win(2.4, 4.75, 'shut', 0.7, 1)]]] })
  roof(b, -X, X, Y2); yard(b, -X, X, 2.3, X)
  hood(b, -3.3, 2.98, FZ, 2.3)
  patch(b, F.f[0], 4, 1.85, 1.4, 0.9); patch(b, F.f[0], -1, 6.2, 1.2, 0.5, 'mend'); if (b.fine) patch(b, F.f[0], 1.7, 4.15, 0.3, 1.9, 'crack')
  washPole(b, F.f[0], 0.6, 4.75, 1.05, null, 0.65, 0.9)
  bench(b, -5.15, 1.4); pot(b, -0.6, 0, FZ + 0.34, 0.95)
  wallLamp(b, -2.05, 2.35, FZ); lamp(b, 0.9, 2.5, FZ + 0.8, 1.6, 0, 0)
  if (b.fine) washing(b, [-5.8, 2.7, -5.8], [2.3, 2.75, -3.2], [[0.25, 0.9, 0.95, P.linen], [0.5, 0.8, 0.9, null, 1], [0.72, 1.1, 0.8, P.linen]])
}
// The other plain house: a balcony, bigger windows, a tufa quoin, older plaster below.
function plainb(b) {
  const F = shell(b, Y2, { dado: SLATE, line: P.ochre, floors: [
    [0, Y1, [door(-4.5, 1.05, 0.12, 2.35), door(-1, 1.3, 0.12, 2.5, TUFA3), slit(-2.8, 2.3, 0.45, 0.65), slit(1.2, 2.3, 0.45, 0.65), slit(4.3, 2.2, 0.45, 0.65)], [door(3.4, 1.05, 0.1, 2.2), slit(0.4, 2.1, 0.5, 0.7)]],
    [Y1, Y2, [win(-4.4, 4.7, 'shut'), door(-1.6, 0.95, Y1 + 0.13, 2.05), win(0.5, 4.75, 'ajar', 0.75, 1), win(2.8, 4.6, 'open', 0.95, 1.3, { pot: 1 }), win(5.1, 4.7, 'half', 0.75, 1.1)], [win(-2.6, 4.7, 'open', 0.7, 1), win(0.6, 4.75, 'open', 0.7, 1)]]] })
  roof(b, -X, X, Y2); yard(b, -X, X, -X, -2.3, { gate: 2.4 })
  gallery(b, -1.6, Y1 + 0.1, FZ, 2.8, { reach: 0.85, rail: 'boards', bays: 2 })
  patch(b, F.f[0], 2.7, 2.7, 1.5, 0.9); patch(b, F.f[0], 5.2, 3.3, 1.1, 0.7, 'mend'); patch(b, F.f[0], 1.65, 5.9, 0.9, 0.5); if (b.fine) patch(b, F.f[0], -3.1, 4.3, 0.35, 1.7, 'crack')
  if (b.fine) { washing(b, [0.9, 6.15, FZ + 0.3], [4.6, 6.15, FZ + 0.3], [[0.16, 0.7, 0.7, null], [0.82, 0.75, 0.8, P.linen, 1]], 0.08); for (const x of [0.9, 4.6]) b.box(x, 6.12, FZ + 0.17, 0.05, 0.05, 0.34, P.wood, 'flrt') }
  pot(b, 0.5, 0, FZ + 0.34, 1, 0x8c9950); if (b.level) { amphora(b, -5.6, 0, FZ + 0.3, 0.9); amphora(b, 1.05, 0, FZ + 0.3, 0.8, P.clayPale) }
  wallLamp(b, 0.15, 2.3, FZ); lamp(b, -4.5, 2.5, FZ + 0.8, 1.6, 0, 0)
}
// ------------------------------------------------------------ 2. the same house with its stairs outside, up to the lodgers' own door
function stair(b) {
  const D = 1.35, top = Y1 + 0.16, N = 18, x0 = -4.35, run = 0.27, z = FZ + 0.44, SW = 0.84, at = (i) => x0 + run * i, x1 = at(N)
  const F = shell(b, Y2, { dado: UMBER, floors: [
    [0, Y1, [door(3.4, 1.3, 0.12, 2.5, TUFA3), slit(1.6, 2.3, 0.45, 0.65), slit(5.2, 2.3, 0.45, 0.65), slit(-5.2, 2.3, 0.45, 0.65)], [door(3.4, 1.05, 0.1, 2.2), slit(0.4, 2.1, 0.5, 0.7)]],
    [Y1, Y2, [win(-5, 4.7, 'ajar'), win(-2.7, 4.95, 'open', 0.75, 1), door(D, 1, top, 2), win(3.4, 4.65, 'open', 0.8, 1.15, { pot: 1 }), win(5.1, 4.65, 'half', 0.75, 1.15)], [win(-3, 4.7, 'shut', 0.7, 1), win(1.4, 4.75, 'open', 0.7, 1)]]] })
  roof(b, -X, X, Y2); yard(b, -X, X, -X, -2.3, { gate: 2.4 })
  gallery(b, D + 0.2, top, FZ, 1.6, { reach: 0.9, rail: 'bars', ends: 'r', struts: true, bays: 1 })
  if (!b.level) { for (const s of [SW / 2, -SW / 2]) b.both(() => b.quad([x0, 0, z + s], [x1, top - 0.3, z + s], [x1, top, z + s], [x0, 0.3, z + s], P.wood)); b.both(() => b.quad([x0, 0.3, z + SW / 2], [x1, top, z + SW / 2], [x1, top, z - SW / 2], [x0, 0.3, z - SW / 2], P.pale)) }
  else {
    for (const i of range(b.fine ? N : N / 2)) { const k = b.fine ? 1 : 2, y = (top * (i + 1) * k) / (N + 1); i * k < 4 ? b.box(at(i * k) + (run * k) / 2, 0, z, run * k, y, SW, TUFA, 'fblt') : b.box(at(i * k) + (run * k) / 2, y - 0.07, z, run * k + 0.05, 0.07, SW - 0.04, b.fine ? b.jit(P.pale, 0.08) : P.pale, 'fbltd') }
    b.box(at(4) - 0.03, 0, z, 0.06, 0.8, SW, TUFA2, 'r')
    for (const s of both) { const m = (u, v, h) => [u, v, z + s * (SW / 2 - 0.04 + h)], y = (i) => (top * i) / (N + 1); bar(b, m, at(4), y(4) - 0.02, x1, y(N) - 0.02, 0.22, 0.05, P.wood) }
    const y = (u) => ((u - x0) / run / (N + 1)) * top, m = (u, v, h) => [u, v, z + SW / 2 - 0.06 + h]
    for (const u of [x0 + 0.1, -2.2, -0.75, x1 - 0.05].slice(0, b.fine ? 4 : 3)) b.box(u, y(u), z + SW / 2 - 0.04, 0.09, 1.02, 0.09, P.wood, b.fine ? 'fblr' : 'fr')
    bar(b, m, x0, y(x0) + 1, x1, y(x1) + 1, 0.09, 0.06, P.wood, -0.03)
    for (const u of [-1.9]) b.box(u, 0, z, 0.18, y(u), SW - 0.2, P.wood, 'fblr') // a post under the flight
    amphora(b, -0.2, 0, FZ + 0.4, 1); amphora(b, 0.35, 0, FZ + 0.45, 0.85, P.clayPale); if (b.fine) amphora(b, -0.75, 0, FZ + 0.35, 0.8, 0xa85a34)
  }
  patch(b, F.f[0], 2.4, 3.35, 1.3, 0.6, 'mend'); patch(b, F.f[0], -3.4, 2.75, 1.5, 0.9); patch(b, F.f[0], 4.3, 6.25, 1.1, 0.45)
  pot(b, 5.3, 0, FZ + 0.4, 1, 0x8c9950); wallLamp(b, 2.35, 2.3, FZ); lamp(b, D, 6.1, FZ + 0.7, 1.8, 0, 0)
}
// ------------------------------------------------------------ 3. three storeys, the top one half-timbered and pushed out over the street
function plain3(b) {
  const J = 0.3, F = shell(b, Y3, { dado: SLATE, floors: [
    [0, Y1, [door(-3.2, 1.05, 0.12, 2.35), door(0.6, 1.3, 0.12, 2.5, TUFA3), slit(-5.1, 2.3, 0.45, 0.65), slit(2.8, 2.3, 0.45, 0.65), slit(5, 2.3, 0.45, 0.65)], [door(-3.6, 1.05, 0.1, 2.2), slit(-0.6, 2.1, 0.5, 0.7)]],
    [Y1, Y2, [win(-4.7, 4.65, 'half'), win(-2.2, 4.6), door(0.5, 0.95, Y1 + 0.13, 2.05), win(2.9, 4.65, 'open', 0.8, 1.15, { pot: 1 }), win(5, 4.7, 'shut')], [win(-3.2, 4.7, 'open', 0.7, 1), win(2.4, 4.75, 'shut', 0.7, 1)]],
    [Y2, Y3, [], [win(-3.9, 7.4, 'shut', 0.65, 0.95), win(0.2, 7.45, 'open', 0.65, 0.95), win(4.1, 7.4, 'open', 0.65, 0.95)]]] })
  // the timbered front, a foot out; its ends are closed on the party line
  const T = [(u, v, h) => [u, v, FZ + J + h], 2 * X], t = [win(-4.6, 7.4, 'open', 0.75, 1.1), win(-1.9, 7.45, 'open', 0.75, 1.1), win(0.9, 7.4, 'half', 0.75, 1.1), win(4.3, 7.4, 'ajar', 0.75, 1.1)]
  const H = Y3 - RISE * J // the roof runs on down over it
  wall(b, T, Y2, H, t); timbered(b, T, Y2 + 0.1, H, t, { bays: b.level ? 7 : 4, brace: 'near', far: true })
  b.flag(1, () => { for (const s of both) { const p = [[s * X, Y2, FZ + J], [s * X, Y2, FZ], [s * X, Y3, FZ], [s * X, H, FZ + J]]; s > 0 ? b.quad(...p, P.plaster) : b.quad(p[1], p[0], p[3], p[2], P.plaster) } })
  b.box(0, Y2 - 0.16, FZ + J / 2 + 0.02, 2 * X - 0.02, 0.26, J + 0.04, P.wood, b.level ? 'fdlr' : 'fd')
  if (b.fine) for (const i of range(8)) b.box(-5.6 + 1.6 * i, Y2 - 0.36, FZ + 0.17, 0.18, 0.2, 0.32, P.oak, 'flrd')
  roof(b, -X, X, Y3, J); yard(b, -X, X, 2.3, X)
  gallery(b, 0.5, Y1 + 0.1, FZ, 2, { reach: 0.95, rail: 'cross', bays: 1 })
  patch(b, T[0], -3.25, 8.7, 1, 0.55, 'mud'); patch(b, F.f[0], -3.4, 6.05, 1, 0.6, 'mend'); patch(b, F.f[0], 4, 3.3, 1.3, 0.7); patch(b, F.f[0], 3.9, 1.7, 1.2, 0.8, 'mend')
  if (b.fine) washing(b, [-4.6, 7.2, FZ + 0.62], [-1.9, 7.2, FZ + 0.62], [[0.28, 0.8, 0.85, P.linen], [0.68, 0.75, 0.9, null, 1]], 0.12); if (b.level) for (const x of [-4.6, -1.9]) b.box(x, 7.17, FZ + 0.48, 0.05, 0.05, 0.4, P.wood, 'flrt')
  bench(b, -5.1, 1.4); pot(b, -1.3, 0, FZ + 0.34, 0.95, P.leafDark); if (b.level) amphora(b, -0.75, 0, FZ + 0.3, 0.85)
  wallLamp(b, 1.75, 2.3, FZ); lamp(b, -3.2, 2.5, FZ + 0.8, 1.6, 0, 0)
}
// ------------------------------------------------------------ 4. the end of a row: a gable and windows on the free side
function end(b) {
  const x1 = 5.7, F = shell(b, Y2, { x1, dado: WINE, floors: [
    [0, Y1, [door(-3.4, 1.3, 0.12, 2.5, TUFA3), door(0.9, 1.05, 0.12, 2.35), slit(-1, 2.3, 0.45, 0.65), slit(3.6, 2.3, 0.45, 0.65)], [door(-3.6, 1.05, 0.1, 2.2), slit(-0.6, 2.1, 0.5, 0.7)]],
    [Y1, Y2, [win(-4.8, 4.65), win(-2, 4.65, 'shut'), win(0.9, 4.6, 'open', 0.8, 1.15, { pot: 1 }), win(3.9, 4.65, 'half')], [win(-3.2, 4.7, 'open', 0.7, 1), win(2.4, 4.75, 'shut', 0.7, 1)]]] })
  const g = [slit(-1.9, 2.3, 0.45, 0.65), slit(2.7, 2.3, 0.45, 0.65)], u = [win(-1.9, 4.65), win(1.4, 4.65, 'half')], m = F.r[0]
  wall(b, F.r, 0, Y1, g, { foot: 0.72, dado: WINE, far: 1 }); wall(b, F.r, Y1, Y2, u); gable(b, x1, 1, Y2); beam(b, F.r, Y1); turnFoot(b, x1, FZ, WINE)
  // a side door, walled up long ago
  if (b.level) { const c = 0.9; b.quad(m(c - 0.52, 0.12, 0.05), m(c + 0.52, 0.12, 0.05), m(c + 0.52, 2.4, 0.05), m(c - 0.52, 2.4, 0.05), 0x8f7353); if (b.fine) for (const j of range(7)) for (const i of range(3)) { const u = c - 0.5 + i * 0.34 + (j % 2 ? 0.05 : 0), v = 0.16 + j * 0.32; b.quad(m(u, v, 0.07), m(u + 0.27, v, 0.07), m(u + 0.28, v + 0.26, 0.07), m(u + 0.02, v + 0.25, 0.07), b.jit([TUFA, TUFA2, TUFA3][(i + j) % 3], 0.07)) } bar(b, m, c - 0.75, 2.52, c + 0.75, 2.52, 0.24, 0.12, P.wood); for (const s of both) bar(b, m, c + s * 0.62, 0, c + s * 0.62, 2.4, 0.2, 0.1, P.wood) }
  // timber in the gable, round the loft window; u = 0 is under the ridge
  const under = (a) => roofY(Y2, a) - 0.02
  if (b.level) { bar(b, m, -HALF, Y2, HALF, Y2, 0.18, 0.07, P.wood); for (const a of [-1.7, -0.5, 0.5, 1.7]) bar(b, m, a, Y2 + 0.08, a, under(a), 0.15, 0.06, P.wood); b.lit(1.6, () => b.quad(m(-0.32, Y2 + 0.28, 0.03), m(0.32, Y2 + 0.28, 0.03), m(0.32, Y2 + 0.95, 0.03), m(-0.32, Y2 + 0.95, 0.03), 0x5a3020)); bar(b, m, -0.45, Y2 + 0.24, 0.45, Y2 + 0.24, 0.1, 0.1, P.wood) } else b.quad(m(-0.32, Y2 + 0.28, 0.03), m(0.32, Y2 + 0.28, 0.03), m(0.32, Y2 + 0.95, 0.03), m(-0.32, Y2 + 0.95, 0.03), 0x4c2a1c)
  roof(b, -X, X, Y2); yard(b, -X, x1, -X, -2.3, { gate: 2.4 })
  if (b.fine) for (const [q, y] of [[-HALF, 0], [HALF, 0], [0, 0]]) b.box(x1 + 0.16, roofY(Y2, q) - 0.13, ZC + q, 0.32, 0.15, 0.15, P.oak, 'fbrd')
  patch(b, m, -0.6, 3.3, 1.3, 0.6); patch(b, m, -0.2, 5.4, 1, 0.8, 'mend'); patch(b, F.f[0], 2.5, 1.8, 1.2, 0.9); patch(b, F.f[0], -0.5, 5.6, 0.9, 0.7, 'mend')
  hood(b, -3.4, 2.98, FZ, 2.3)
  // a vine climbs the free corner
  if (b.level) b.limb([5.3, 0, FZ + 0.07], [5.45, 5.4, FZ + 0.07], 0.075, 0.05, 0x7a5a38, b.fine ? 5 : 3, false)
  b.sway(0.04, () => { if (b.level) [[5.2, 2.3, 0.5], [5.0, 2.9, 0.6], [5.25, 3.5, 0.68], [4.95, 4.15, 0.75], [5.2, 4.8, 0.75], [4.95, 5.5, 0.72], [4.3, 5.9, 0.6], [3.5, 6.1, 0.45]].forEach(([x, y, s], i) => { if (b.fine || i % 2) b.blob(x, y, FZ + 0.14, Math.min(s, 5.75 - x + 0.2), s * (b.fine ? 0.85 : 1.2), 0.24, b.jit([P.leaf, P.leafDark, 0x7f9a44][i % 3], 0.08), b.fine ? 5 : 4) }) })
  bench(b, -5.2, 1.4); pot(b, -0.5, 0, FZ + 0.34, 0.95, 0x8c9950)
  wallLamp(b, -2.1, 2.35, FZ); lamp(b, 0.9, 2.5, FZ + 0.8, 1.6, 0, 0)
}

// ------------------------------------------------------------ 5. the corner house: fronts on two streets, an L of two wings, the crossroads gods on the wall
function corner(b) {
  const E = 6, w = FZ + E, c = (FZ - E) / 2, O = faces(c, c, w, w), S = { l: [(u, v, h) => [-E - h, v, ZC + u], 2 * HALF], b: [(u, v, h) => [ZC - u, v, -E - h], 2 * HALF] }
  // u on the street front is x - c; on the side street it is c - z
  const U = (x) => x - c, V = (z) => c - z
  const open = { f: [[door(U(-0.55), 1.3, 0.12, 2.5, TUFA3), slit(U(-5), 2.3, 0.45, 0.65), slit(U(-3), 2.3, 0.45, 0.65)], [win(U(-4.8), 4.65), win(U(-2.1), 4.65, 'half'), win(U(0.6), 4.6, 'open', 0.8, 1.15, { pot: 1 }), win(U(3), 4.65)]],
    r: [[door(V(-4.6), 1.05, 0.12, 2.35), door(V(0.2), 1.2, 0.12, 2.45, TUFA3), slit(V(-2.4), 2.3, 0.45, 0.65), slit(V(2.6), 2.3, 0.45, 0.65)], [win(V(2.8), 4.65, 'open'), win(V(-1.8), 4.65, 'shut'), win(V(-4.5), 4.65, 'ajar')]] }
  open.r[1].push(door(V(0.4), 0.95, Y1 + 0.13, 2.05))
  for (const k of 'fr') { wall(b, O[k], 0, Y1, open[k][0], { foot: 0.72, dado: UMBER, far: 1 }); wall(b, O[k], Y1, Y2, open[k][1]); beam(b, O[k], Y1) }
  for (const k of 'lb') { wall(b, S[k], 0, Y2, [], { foot: 0.8 }); patch(b, S[k][0], 1, 5.5, 1.9, 1.2); patch(b, S[k][0], -1.7, 3.6, 1.6, 1.1, 'mend') }
  const top = Y2 + HALF * RISE
  b.flag(1, () => { b.tri([-E, Y2, BZ], [-E, Y2, FZ], [-E, top, ZC], P.plaster); b.tri([FZ, Y2, -E], [BZ, Y2, -E], [ZC, top, -E], P.plaster) })
  closer(b, -1, Y2, E); closer(b, -1, Y2, E, (x, y, z) => [z, y, x])
  // the two walls to the little court, and the walls that close it
  const il = E + BZ, inB = [(u, v, h) => [(BZ - E) / 2 - u, v, BZ - h], il], inL = [(u, v, h) => [BZ - h, v, (BZ - E) / 2 + u], il]
  wall(b, inB, 0, Y2, [door(0.3, 1.05, 0.1, 2.2), win(0.2, 4.7, 'open', 0.7, 1)], { foot: 0.76, raw: 1 }); wall(b, inL, 0, Y2, [slit(0.2, 2.1, 0.5, 0.7), win(-0.2, 4.7, 'shut', 0.7, 1)], { foot: 0.76, raw: 1 })
  for (const [x, z, a, d, f] of [[-E + 0.12, (BZ - E) / 2, 0.24, il, 'lr'], [(BZ - E) / 2 + 0.12, -E + 0.12, il - 0.24, 0.24, 'fb']]) { b.flag(1, () => b.box(x, 0, z, a, 2.1, d, P.plaster, f)); b.box(x, 2.1, z, a, 0.1, d, TILE, f + 't') }
  // the roof: an L with a hip over the street corner and a valley over the court
  const y = (s) => roofY(Y2, RUN * (1 - s)) + 0.08, L = ZC + RUN + E, M = ZC + E
  const outer = (u, s, h) => [Math.min(-E + L * u, ZC + RUN * (1 - s)), y(s) + h, ZC + RUN * (1 - s)], inner = (u, s, h) => [Math.min(ZC - M * u, ZC - RUN * (1 - s)), y(s) + h, ZC - RUN * (1 - s)]
  const turn = (f) => (u, s, h) => { const p = f(1 - u, s, h); return [p[2], p[1], p[0]] }
  for (const f of [outer, turn(outer)]) slope(b, f, L, LONG, TILES)
  for (const f of [inner, turn(inner)]) slope(b, f, M, LONG, TILES)
  if (b.level) { ridge(b, [-E, y(1) - 0.02, ZC], [ZC, y(1) - 0.02, ZC]); ridge(b, [ZC, y(1) - 0.02, -E], [ZC, y(1) - 0.02, ZC]) }
  b.flag(2, () => { const n = b.fine ? 4 : 1, p = (t) => [ZC + RUN * t, y(1 - t) + 0.06, ZC + RUN * t]; for (const i of range(n)) b.limb(p(i / n), p((i + 1) / n), 0.17, 0.2, b.jit(0xf08a52, 0.07), b.fine ? 5 : 3, false) })
  for (const t of [1, -1]) { const q = (x, h) => [[-E + 0.01, h, x], [x, h, -E + 0.01]]; for (const i of [0, 1]) b.both(() => b.quad(q(ZC + t * RUN, y(0) - 0.17)[i], q(ZC, y(1) - 0.17)[i], q(ZC, y(1))[i], q(ZC + t * RUN, y(0))[i], P.wood)) }
  if (b.fine) for (const i of range(8)) { const a = -E + 0.3 + (i * (w - 0.6)) / 7, h = y(0) + RISE * OUT * 0.5 - 0.17, r = Math.atan(RISE); b.at(a, h, FZ + OUT / 2, () => b.box(0, 0, 0, 0.13, 0.13, OUT, P.wood, 'flrd'), 0, 1, r); b.at(FZ + OUT / 2, h, a, () => b.box(0, 0, 0, 0.13, 0.13, OUT, P.wood, 'flrd'), pi / 2, 1, r) }
  b.at(0, 0, 0, () => gallery(b, -0.4, Y1 + 0.1, FZ, 2.2, { reach: 0.95, rail: 'cross', bays: 1 }), pi / 2)
  hood(b, -0.55, 2.98, FZ, 2.1)
  shrine(b, 2.2, FZ)
  // tufa up the street corner, where carts scrape
  for (const i of range([1, 3, 6][b.level])) { const h = Y1 / [1, 3, 6][b.level], a = b.fine ? (i % 2 ? 0.75 : 0.45) : 0.6, d = b.fine ? (i % 2 ? 0.45 : 0.75) : 0.6; b.box(FZ + 0.05 - a / 2, i * h, FZ + 0.05 - d / 2, a, h - (b.fine ? 0.04 : 0), d, b.fine ? b.jit([TUFA, TUFA3][i % 2], 0.06) : TUFA, 'fr') }
  patch(b, O.f[0], U(-4), 3.2, 1.4, 0.8); patch(b, O.r[0], V(1.6), 3.4, 1.2, 0.6); patch(b, O.r[0], V(-3.1), 5.5, 1, 0.8, 'mend')
  pot(b, FZ + 0.34, 0, 1.6, 0.95)
  wallLamp(b, -1.85, 2.35, FZ); lamp(b, FZ + 0.8, 2.5, 0.2, 2, 0, 0)
}
// The gods of the crossroads: two dancing Lares and a snake painted under a little gable, an altar with a fire in front.
function shrine(b, x, z) {
  const m = (u, v, h) => [x + u, v, z + h], q = (a, c, e, f, h, col) => b.quad(m(a, e, h), m(c, e, h), m(c, f, h), m(a, f, h), col)
  q(-0.95, 0.95, 1.05, 2.75, 0.045, 0xf4e2b4)
  if (!b.level) { for (const s of both) q(s * 0.47 - 0.2, s * 0.47 + 0.2, 1.65, 2.45, 0.055, 0x2f7f8c); return q(-0.28, 0.28, 0, 0.85, 0.3, TUFA) }
  for (const s of both) b.box(x + s * 1.02, 1.05, z + 0.12, 0.16, 1.7, 0.24, 0xb5402c, 'flr')
  for (const s of both) b.box(x + s * 0.74, 0.93, z + 0.13, 0.76, 0.13, 0.26, P.travertine, 'flrtd')
  b.box(x, 2.75, z + 0.17, 2.36, 0.12, 0.34, P.travertine, 'flrd'); slope(b, (u, s, h) => [x + 1.25 * (2 * u - 1), 2.87 + 0.28 * s + h, z + 0.42 * (1 - s)], 2.5, 0.5, { pitch: 0.62, row: 0.6 })
  b.lit(0.01, () => {
    if (b.fine) for (const s of both) { // the Lares: tunics flying, one arm up with a drinking horn
      const t = (pts, col, h = 0.06) => { for (let i = 1; i < pts.length - 1; i++) { const p = [pts[0], pts[i], pts[i + 1]].map(([a, v]) => m(s * (0.47 + 1.3 * a), 1.5 + (v - 1.62) * 1.2, h)); s > 0 ? b.tri(...p, col) : b.tri(p[0], p[2], p[1], col) } }
      t([[-0.09, 1.62], [-0.02, 1.62], [0.02, 1.95], [-0.08, 1.95]], 0xb9754a); t([[0.05, 1.62], [0.12, 1.62], [0.09, 1.95], [0, 1.95]], 0xb9754a)
      t([[-0.2, 1.88], [0.24, 1.84], [0.1, 2.24], [-0.09, 2.24]], 0x2f7f8c); t([[-0.09, 2.18], [0.1, 2.18], [0.1, 2.36], [-0.09, 2.36]], 0xb5402c, 0.065)
      t([[-0.07, 2.37], [0.08, 2.37], [0.08, 2.54], [-0.07, 2.54]], 0xb9754a); t([[-0.07, 2.48], [0.08, 2.48], [0.06, 2.6], [-0.05, 2.6]], 0x4a2c20, 0.065); t([[0.08, 2.24], [0.12, 2.3], [0.28, 2.5], [0.22, 2.54]].reverse(), 0xb9754a); t([[0.2, 2.5], [0.3, 2.5], [0.33, 2.64], [0.24, 2.6]], C.gold, 0.065)
    }
    const n = b.fine ? 9 : 4, p = (i) => [-0.8 + (1.6 * i) / n, 1.32 + 0.09 * Math.sin(i * (9 / n) * 1.5)]
    for (const i of range(n)) bar({ ...b, fine: false }, m, ...p(i), ...p(i + 1), i > n - 2 ? 0.13 : 0.09, 0.06, i % 2 ? 0x7f8a3a : 0xa8862f)
  })
  b.box(x, 0, z + 0.14, 0.72, 0.14, 0.28, TUFA, 'flrt'); b.box(x, 0.14, z + 0.13, 0.52, 0.74, 0.26, TUFA3, 'flr'); b.box(x, 0.88, z + 0.14, 0.7, 0.15, 0.28, TUFA3, 'flrtd') // built against the wall, clear of the walk
  b.lit(1.5, () => b.at(x, 1.03, z + 0.16, () => { b.lathe([[0.1, 0], [0.11, 0.06], [0.05, 0.2], [0, 0.3]], b.fine ? 5 : 3, [C.ember, C.ember, C.flame]) }))
  lamp(b, x, 1.3, z + 0.7, 2.6, 0.7, 1.6)
}

// ------------------------------------------------------------ 6. bases for the slopes. Their own ground is y = 0, the house stands at the top.
// Squared tufa in courses, on a darker bed. Blocks lie on the map's plane, the joints 2 cm behind it. steps: [u from, top] to leave out.
function ashlar(b, [map, len], h, o = {}) {
  const course = b.fine ? 0.52 : 1.3, rows = Math.max(1, Math.round(h / course)), l = (b.fine ? 1.3 : 3) * (o.long || 1)
  if (!b.level) return b.quad(map(-len / 2, 0, 0), map(len / 2, 0, 0), map(len / 2, h, 0), map(-len / 2, h, 0), TUFA, 0.84, 0.84, 1, 1)
  b.quad(map(-len / 2, 0, -0.03), map(len / 2, 0, -0.03), map(len / 2, h, -0.03), map(-len / 2, h, -0.03), 0x6e573c)
  for (const r of range(rows)) {
    const cuts = [-len / 2]; for (let u = -len / 2 + l * (r % 2 ? 0.5 : 1); u < len / 2 - 0.35; u += l * (0.86 + 0.28 * fleck(u, r))) cuts.push(u); cuts.push(len / 2)
    const g = b.fine ? 0.022 : 0.03, y0 = (h * r) / rows + (r ? g : 0), y1 = (h * (r + 1)) / rows - g
    for (const i of range(cuts.length - 1)) { const a = cuts[i] + (i ? g : 0), c = cuts[i + 1] - (i < cuts.length - 2 ? g : 0), k = r ? 1 : 0.86; b.quad(map(a, y0, 0), map(c, y0, 0), map(c, y1, 0), map(a, y1, 0), b.jit([TUFA, TUFA3, TUFA2][Math.floor(fleck(i * 3 + r, len + r) * 3)], 0.06), k, k, 1, 1) }
  }
}
// How the steps of a base run. n: its height in steps of 0.65 m. Low ones go straight down to the street, high ones along the front, from x = `from` down to the right.
export const flight = (w, n) => { const h = n * size.step, k = n * 3 // so many risers of 0.217 m
  return n === 1 ? { h, k, rise: h / k, x0: w / 2 - 3.9, x1: w / 2 - 0.9, z0: 6 - size.tread * (k - 1) } : { h, k, rise: h / k, from: w / 2 - 0.75 - size.tread * (k - 1), foot: w / 2 - 0.75, z0: 6 - size.lane } }
const base = (w, n) => (b) => {
  const s = flight(w, n), { h, k, rise, z0 } = s, W = w / 2, D = 6, T = size.tread
  const run = (f, a, c, H = h, o) => ashlar(b, [(u, v, q) => f((a + c) / 2 + u, v, q), Math.abs(c - a)], H, o)
  const front = (z) => (x, v, q) => [x, v, z + q], paveZ = 4.1
  run((x, v, q) => [-x, v, -D - q], -W, W, h, { long: 1.4 }); run((z, v, q) => [-W - q, v, z], -D, D, h, { long: 1.6 })
  const slab = (x0, x1, z0, z1, n) => { for (const i of range(b.fine ? n : 1)) { const m = b.fine ? n : 1, a = x0 + ((x1 - x0) * i) / m, c = x0 + ((x1 - x0) * (i + 1)) / m; b.quad([a, h, z1], [c, h, z1], [c, h, z0], [a, h, z0], b.fine ? b.jit(0xdcc497, 0.07) : 0xdcc497) } }
  if (n === 1) {
    run(front(D), -W, s.x0); run(front(D), s.x1, W); run((z, v, q) => [W + q, v, -z], -D, D, h, { long: 1.6 })
    slab(-W, W, paveZ, z0, 9); slab(-W, s.x0, z0, D, 5); slab(s.x1, W, z0, D, 1)
    for (const i of range(k)) { const z = D - T * i; b.box((s.x0 + s.x1) / 2, rise * i, z - T / 2, s.x1 - s.x0, rise, T, b.fine ? b.jit(0xd8c096, 0.05) : 0xd8c096, i < k - 1 ? 'ft' : 'f') }
    if (b.level) b.quad([s.x0, 0, D], [s.x0, 0, z0], [s.x0, h, z0], [s.x0, h, D], TUFA2), b.quad([s.x1, 0, z0], [s.x1, 0, D], [s.x1, h, D], [s.x1, h, z0], TUFA2)
  } else {
    run(front(D - 0.05), -W, s.from); run(front(z0), s.from, W); run((z, v, q) => [W + q, v, -z], -z0, D, h, { long: 1.6 })
    slab(-W, W, paveZ, z0, 9); slab(-W, s.from, z0, D, 5)
    const N = b.level ? k : k / 3
    for (const i of range(N - (b.level ? 1 : 0))) { const t = (T * (k - 1)) / (b.level ? N - 1 : N), y = h - (h * (i + 1)) / (b.level ? N : N + 0.5); b.box(s.from + t * (i + 0.5), 0, (z0 + D) / 2, t, y, D - z0, b.fine ? b.jit(0xd2b98e, 0.05) : 0xd2b98e, 'frt') }
    b.quad([s.from, h - rise, D], [s.from, h - rise, z0], [s.from, h, z0], [s.from, h, D], TUFA)
    b.quad([s.foot, 0.02, D], [W, 0.02, D], [W, 0.02, z0], [s.foot, 0.02, z0], 0xd2b98e)
    // a cellar under the terrace
    const cx = -W + 1.9, ch = Math.min(1.95, h - 0.35)
    if (b.level && n > 2) { b.box(cx, 0, D - 0.055, 1.7, ch + 0.25, 0.04, TUFA3, 'f'); b.lit(0, () => b.box(cx, 0, D - 0.045, 1.15, ch, 0.05, P.oak, 'f')); if (b.fine) for (const y of [0.3, ch - 0.35]) b.box(cx, y, D - 0.035, 1.05, 0.1, 0.05, P.iron, 'f') }
    if (b.level && n === 2) for (const x of [cx, cx + 1.8]) b.box(x, 0.5, D - 0.05, 0.6, 0.35, 0.03, 0x3a211a, 'f')
    if (b.fine) for (const [x, y] of [[-W + 3.7, h * 0.52], [-W + 0.5, h * 0.3]]) b.blob(x, y, D - 0.1, 0.24, 0.17, 0.07, P.leaf, 5) // weeds in the joints
  }
  b.quad([-W, h, paveZ], [W, h, paveZ], [W, h, -D], [-W, h, -D], EARTH)
}
// A light timber rail for the edge of a base in front of a home (a shop does without: its counter must be seen). l long, along x.
const fence = (b, x0, x1, z) => {
  const n = Math.max(1, Math.round((x1 - x0) / (b.fine ? 1.5 : 3)))
  if (b.level) for (const i of range(n + 1)) b.box(x0 + 0.05 + ((x1 - x0 - 0.1) * i) / n, 0, z, 0.09, 0.95, 0.08, P.wood, b.fine ? 'fblr' : 'fr')
  for (const y of [0.48, 0.92]) b.box((x0 + x1) / 2, y, z, x1 - x0, 0.08, b.fine ? 0.07 : 0.05, y > 0.5 ? P.wood : P.pale, b.fine ? 'fbtd' : b.level ? 'fbt' : 'fb')
}
const rail = (w, n) => (b) => fence(b, -w / 2, flight(w, n).from, 5.93)
const railSide = (b) => b.at(0, 0, 0, () => fence(b, -6, 6, 5.93), pi / 2)
// The wall that holds up a bank: 3.025 m of it, with a buttress that dies away towards the top.
const bank = { w: 3.025, h: 2.6, thick: 0.7 }
function retain(b) {
  const { w, h, thick: t } = bank, W = w / 2, lean = 0.14, z = 0.1
  ashlar(b, [(u, v, q) => [u, v, z + lean * (1 - v / h) + q], w], h); ashlar(b, [(u, v, q) => [-u, v, z - t - q], w], h, { long: 1.6 })
  for (const s of both) { const p = [[s * W, 0, z + lean], [s * W, 0, z - t], [s * W, h, z - t], [s * W, h, z]]; s > 0 ? b.quad(...p, TUFA2) : b.quad(p[1], p[0], p[3], p[2], TUFA2) }
  b.box(0, h, z - t / 2 + 0.02, w, 0.14, t + 0.1, P.travertine, b.level ? 'fblrtd' : 'fbt')
  const o = 0.72, e = 0.12, B = 0.36, Z = (v) => z + e + (o - e) * (1 - v / 2.2)
  if (b.level) ashlar(b, [(u, v, q) => [u, v, Z(v) + q], 2 * B], 2.2, { long: 2 }); else b.quad([-B, 0, Z(0)], [B, 0, Z(0)], [B, 2.2, Z(2.2)], [-B, 2.2, Z(2.2)], TUFA3)
  b.quad([-B, 2.2, z + e], [B, 2.2, z + e], [B, 2.35, z], [-B, 2.35, z], P.travertine)
  for (const s of both) { const p = [[s * B, 0, Z(0)], [s * B, 0, z], [s * B, 2.35, z], [s * B, 2.2, z + e]]; s > 0 ? b.quad(...p, TUFA2) : b.quad(p[1], p[0], p[3], p[2], TUFA2) }
  if (b.level) for (const s of both) b.box(s * 0.95, 0.55, z + 0.1, 0.16, 0.26, 0.05, 0x3a211a, 'f') // holes to let the water out
  if (b.fine) { b.blob(1.05, 1.9, z + 0.08, 0.3, 0.2, 0.1, P.leaf, 5); b.blob(-1.1, 1.25, z + 0.1, 0.2, 0.26, 0.09, P.leafDark, 5) }
}

// ------------------------------------------------------------ 7. joiners for a gap of 4.6 m. They reach 0.37 m into the walls either side, and stay behind the front of every row unit.
const REACH = size.alley / 2 + 0.37
function gate(b) {
  const z = 3.7, t = 0.36, half = 0.95, h = 2.5, H = 3.05, pw = 0.34
  for (const s of both) {
    const a = half + pw, c = REACH
    b.flag(1, () => b.box(s * (a + c) / 2, 0, z, c - a, h, t, P.plaster, 'fb')); b.box(s * (a + c) / 2, h, z, c - a, 0.12, t + 0.16, TILE, b.level ? 'fbtd' : 'ft')
    b.box(s * (half + pw / 2), 0, z, pw, H, t + 0.14, TUFA, 'fblr')
    if (b.level) b.box(s * (half + pw / 2), 0, z, pw + 0.08, 0.3, t + 0.24, TUFA2, 'fblrt')
    // the leaves, swung back into the yard
    b.at(s * half, 0, z - 0.05, () => { b.box(-s * half / 2, 0.06, 0, half - 0.03, H - 0.6, 0.08, 0x9b5230, b.level ? 'fblrt' : 'fb'); if (b.fine) for (const y of [0.4, 1.9]) b.box(-s * half / 2, y, 0.0, half - 0.1, 0.12, 0.13, P.iron, 'fbt') }, -s * 1.4)
  }
  b.box(0, H - 0.42, z, 2 * half, 0.24, t, P.wood, 'fbd'); b.flag(1, () => b.box(0, H - 0.18, z, 2 * half, 0.18, t, P.plaster, 'fb'))
  for (const s of both) slope(b, (u, q, k) => [s * 1.62 * (2 * u - 1), H + 0.02 + 0.34 * q + k, z + s * 0.62 * (1 - q)], 3.24, 0.72, { pitch: 0.75, row: 0.8 })
  if (b.level) { ridge(b, [-1.62, H + 0.38, z], [1.62, H + 0.38, z], 0.13); for (const s of both) b.flag(1, () => b.both(() => b.tri([s * 1.3, H, z + 0.5], [s * 1.3, H, z - 0.5], [s * 1.3, H + 0.32, z], P.plaster))) }
  if (b.level) for (const s of both) dado(b, [(u, v, q) => [s * (half + pw + REACH) / 2 + u, v, z + t / 2 + q], REACH - half - pw], 0, 0.9, UMBER)
  // a fig that has outgrown the yard
  if (b.level) b.limb([-1.75, 0, z - 1.3], [-1.6, 2.6, z - 1.1], 0.13, 0.08, 0x9a7a5a, b.fine ? 5 : 3, false)
  b.sway(0.04, () => { b.blob(-1.5, 3.1, z - 0.95, 0.85, 0.6, 0.7, P.leafDark, b.fine ? 6 : 4); if (b.fine) b.blob(-1.05, 2.85, z - 0.7, 0.5, 0.4, 0.45, P.leaf, 5) })
  wallLamp(b, 1.45, 2.05, z + t / 2)
}
function arch(b) {
  const z1 = 3.75, z0 = 1.15, half = 1.55, spring = 2.35, ring = 0.42, top = 4.35, eave = 6.3, zm = (z0 + z1) / 2, d = z1 - z0, W = REACH
  archway(b, 0, 0, half, spring, z0, z1, { ring, n: 11, color: TUFA3, inner: TUFA })
  for (const s of both) {
    b.box(s * (half + 0.001), 0, zm, 0.002, spring, d, TUFA2, s > 0 ? 'l' : 'r')
    for (const [z, f] of [[z1, 'f'], [z0, 'b']]) { b.flag(1, () => b.box(s * (half + W) / 2, 0, z, W - half, spring, 0.002, P.plaster, f)); if (b.level) for (const i of range(b.fine ? 4 : 1)) b.box(s * (half + ring / 2), (spring * i) / (b.fine ? 4 : 1), z, ring, spring / (b.fine ? 4 : 1) - (b.fine ? 0.03 : 0), 0.1, b.fine ? b.jit([TUFA, TUFA3][i % 2], 0.06) : TUFA, f + 'lr') }
  }
  const R = half + ring * 0.9
  b.flag(1, () => { spandrel(b, 0, R, 0, half, spring, top, z1, 1, P.plaster, ring); spandrel(b, 0, R, 0, half, spring, top, z0, -1, P.plaster, ring); for (const s of both) for (const [z, f] of [[z1, 'f'], [z0, 'b']]) b.box(s * (R + W) / 2, spring, z, W - R, top - spring, 0.002, P.plaster, f) })
  // the room over the way: light timber, plastered
  const F = faces(0, zm, 2 * W, d), f = [win(-0.75, 4.95, 'open', 0.75, 1), win(1.15, 4.95, 'half', 0.7, 1)], k = [win(0.3, 4.95, 'open', 0.75, 1)]
  for (const [s, q] of [['f', f], ['b', k]]) { wall(b, F[s], top, eave, q); timbered(b, F[s], top, eave, q, { bays: b.level ? 4 : 2, brace: false, far: s === 'f', rail: 0.24 }) }
  const run = d / 2 + 0.2, y = (s) => eave - 0.2 * 0.42 + run * 0.42 * s
  for (const s of both) { slope(b, (u, q, h) => [s * W * (2 * u - 1), y(q) + 0.06 + h, zm + s * run * (1 - q)], 2 * W, run * 1.08, { pitch: 0.95, row: 0.95 }) ; b.flag(1, () => b.both(() => b.tri([s * W, eave, z1], [s * W, eave, z0], [s * W, eave + (d / 2) * 0.42, zm], P.plaster))) }
  if (b.level) ridge(b, [-W, y(1) + 0.06, zm], [W, y(1) + 0.06, zm], 0.17)
  patch(b, F.f[0], 1.75, 3.6, 0.7, 0.8)
  if (b.fine) washing(b, [-1.5, 4.1, z0 - 0.45], [1.5, 4.1, z0 - 0.45], [[0.35, 0.8, 0.7, P.linen]], 0.05), [-1.5, 1.5].forEach((x) => b.box(x, 4.07, z0 - 0.25, 0.05, 0.05, 0.5, P.wood, 'lrtd'))
  // a lamp hung from the crown
  if (b.fine) { b.box(0, 3.2, z1 - 0.55, 0.03, 0.68, 0.03, P.iron, 'fblr'); b.at(0, 3.1, z1 - 0.55, () => { b.lathe([[0.05, -0.06], [0.17, 0.02], [0.13, 0.1], [0, 0.13]], 6, P.clay); b.lit(1.6, () => b.at(0, 0.02, 0.17, () => b.lathe([[0.05, 0], [0.065, 0.08], [0, 0.24]], 5, C.flame))) }) }
  lamp(b, 0, 3.0, z1 - 0.4, 3.4, 1)
}

// ------------------------------------------------------------ 8. flanks: things to hang on a blank party wall at the end of a row.
// The wall is the plane x = 0, looking to +x; z = 0 is the middle of it, y = 0 the ground the house stands on. FW is the wall map: u to the right as you face it (towards -z).
const FW = (u, v, h) => [h, v, -u]
const patchOn = (u, v, h, col) => (b, pts) => { for (let i = 1; i < pts.length - 1; i++) b.tri(...[pts[0], pts[i], pts[i + 1]].map(([a, c]) => FW(u + a, v + c, h)), col) } // counter-clockwise as you face it
const plate = (b, a, c, y, t, h, col, k = 1) => b.quad(FW(a, y, h), FW(c, y, h), FW(c, t, h), FW(a, t, h), col, k, k, 1, 1)
// An old vine: two stems out of the ground, side shoots, leaves in loose sprays that hang and turn.
function flankVine(b) {
  const L = b.level, main = [[-1.5, -1.45], [-1.35, 0.6], [-0.95, 1.9], [-0.2, 3.0], [0.2, 4.1], [0.75, 5.0]], arms = [[[-0.95, 1.9], [-2.3, 2.75], [-3.0, 3.6]], [[-0.2, 3.0], [1.4, 3.15], [2.7, 2.65]], [[0.2, 4.1], [-1.2, 4.75], [-2.0, 4.85]], [[-0.2, 3.3], [1.5, 4.1], [2.4, 4.3]]]
  const P3 = ([u, v], h) => FW(u, v, h), stem = (path, r0, r1, n) => { for (const i of range(path.length - 1)) { const k = (j) => r0 + ((r1 - r0) * j) / (path.length - 1); b.limb(P3(path[i], 0.12), P3(path[i + 1], 0.12), k(i), k(i + 1), 0x7a5a38, n, false) } }
  if (L === 2) { stem(main, 0.13, 0.05, 4); stem([[-1.2, -1.4], [-1.05, 0.8], [-0.95, 1.9]], 0.07, 0.05, 3); for (const a of arms) stem(a, 0.045, 0.025, 3) }
  else if (L === 1) for (const p of [[main[0], main[2]], [main[2], main[4]]]) stem(p, 0.12, 0.07, 3)
  else b.box(0.1, -1.4, 1.35, 0.1, 3.2, 0.2, 0x7a5a38, 'r')
  const lines = [[main[2], main[3], main[4], main[5]], ...arms], n = [9, 38, 118][L], size = [1.0, 0.52, 0.32][L]
  b.sway(0.03, () => { for (const i of range(n)) {
    const l = lines[i % 5], t = ((Math.floor(i / 5) + 0.5 * fleck(i, 1)) / Math.ceil(n / 5)) * (l.length - 1), j = Math.min(l.length - 2, Math.floor(t)), f = Math.min(1, t - j), spread = L ? 0.42 : 0.2
    const u = l[j][0] + (l[j + 1][0] - l[j][0]) * f + (fleck(i, 2) - 0.5) * 2 * spread, v = l[j][1] + (l[j + 1][1] - l[j][1]) * f + (fleck(i, 3) - 0.62) * 2 * spread, h = 0.16 + 0.2 * fleck(i, 4)
    const s = size * (0.75 + 0.55 * fleck(i, 5)), a = (fleck(i, 6) - 0.5) * 1.5, c = Math.cos(a), q = Math.sin(a), lift = 0.12 + 0.3 * fleck(i, 7), side = (fleck(i, 8) - 0.5) * 0.5
    const at = (x, y) => FW(u + (x * c - y * q) * s, v + (x * q + y * c) * s, Math.min(0.48, Math.max(0.05, h + (y > 0 ? -lift : lift * 0.6) * s * Math.abs(y) + x * side * s)))
    const col = b.jit([P.leaf, 0x9dbb55, 0x86a046, 0x6f9440][i % 4], 0.09) // a leaf: a blunt kite, its tip hanging out from the wall
    b.both(() => b.quad(at(0, -1), at(0.72, 0.05), at(0, 0.62), at(-0.72, 0.05), col, 1.06, 0.95, 0.78, 0.95))
  } })
}
// Painted notices on whitewash: games in a red frame, an election beside it. The writing is bars, word by word, in every version, so it needs no `plan.signs`
// (letters in the mesh would read backwards on a flipped wall; XX doesn't). Where signs are drawn, they have a ground of their own and cover the bars.
function flankNotice(b) {
  const WASH = 0xf7efd9, RED = 0xa52a1c, INK = 0x3a2a24, SKIN = 0xb9754a, L = b.level
  const row = (y, t, col, words) => { for (const [a, c] of L ? words : [[words[0][0], words.at(-1)[1]]]) plate(b, a, c, y, t, 0.105, col) }
  plate(b, -2.8, 1.3, 1.72, 3.48, 0.075, RED); plate(b, -2.73, 1.23, 1.79, 3.41, 0.09, WASH)
  plate(b, 0.5, 2.5, 3.62, 4.42, 0.075, WASH)
  row(2.93, 3.23, RED, [[-2.5, -0.75], [-0.58, 0.2]])
  if (L) for (const u of [0.42, 0.74]) for (const k of both) patchOn(u + 0.13, 3.08, 0.105 + 0.004 * (k > 0), RED)(b, k > 0 ? [[-0.14, -0.15], [-0.07, -0.15], [0.14, 0.15], [0.07, 0.15]] : [[0.07, -0.15], [0.14, -0.15], [-0.07, 0.15], [-0.14, 0.15]])
  row(2.53, 2.71, INK, [[-2.1, -1.05], [-0.93, -0.72], [-0.6, 0]]); row(2.09, 2.27, RED, [[-2.4, -1.45], [-1.3, -0.75]])
  row(4.09, 4.3, RED, [[0.75, 0.88], [1.0, 2.25]]); row(3.75, 3.93, RED, [[0.95, 1.4], [1.55, 2.05]])
  // two fighters, face to face
  const man = (u, k, body, big) => { const t = (pts, col, h = 0.105) => patchOn(u, 1.9, h, col)(b, k > 0 ? pts : pts.map(([a, c]) => [-a, c]).reverse())
    if (!L) return t([[-0.12, 0], [0.16, 0], [0.12, 0.62], [-0.08, 0.62]], body)
    if (L === 2) { t([[-0.13, 0], [-0.05, 0], [0.03, 0.24], [-0.07, 0.24]], SKIN); t([[0.1, 0], [0.18, 0], [0.09, 0.24], [0, 0.24]], SKIN); t([[-0.05, 0.47], [0.07, 0.47], [0.06, 0.62], [-0.04, 0.62]], 0x8a5a2c) } else t([[-0.1, 0], [0.14, 0], [0.07, 0.62], [-0.05, 0.62]], SKIN)
    t([[-0.09, 0.2], [0.11, 0.2], [0.09, 0.46], [-0.06, 0.46]], body, 0.11); t(big ? [[0.12, 0.12], [0.26, 0.12], [0.26, 0.45], [0.12, 0.45]] : [[0.12, 0.24], [0.24, 0.24], [0.24, 0.42], [0.12, 0.42]], big ? RED : 0x2f7f8c, 0.115)
    if (L === 2) t([[0.05, 0.42], [0.34, 0.54], [0.35, 0.58], [0.05, 0.47]], 0x4a4744, 0.12) }
  man(0.3, 1, 0xc98a34, 1); man(0.95, -1, 0x5f6a5c, 0)
  if (L < 2) return
  for (const [a, c, y, t] of [[-2.8, -2.7, 1.72, 1.78], [1.24, 1.3, 3.36, 3.48], [-1.1, -0.96, 1.72, 1.77]]) plate(b, a, c, y, t, 0.08, 0xd9b496) // tiny wear on the frame
  // the painter's pot, forgotten on its hook
  bar(b, FW, 2.35, 2.35, 2.35, 2.62, 0.04, 0.2, P.wood); b.at(0.2, 2.02, -2.35, () => { b.lathe([[0.1, 0], [0.15, 0.24], [0, 0.2]], 6, [P.clay, WASH]) }); b.box(0.2, 2.24, -2.35, 0.02, 0.2, 0.02, P.wood, 'fr')
}
// Three small windows with bars, not two alike, and plaster come away from an old mend in mud brick.
function flankWindows(b) {
  const L = b.level, wins = [[-1.95, 3.35, 0.62, 0.8, 'open'], [0.75, 4.75, 0.7, 0.9, 'half'], [2.0, 3.1, 0.5, 0.62, 'shut']]
  for (const [i, [u, v, w, h, wing]] of wins.entries()) {
    const a = u - w / 2, c = u + w / 2, o = 0.07
    b.lit(i ? 0.5 : 2.4, () => plate(b, a, c, v, v + h, o, i ? 0x35201a : 0x6a3c26))
    if (!L) { b.flag(3, () => plate(b, a - w * 0.45, a, v, v + h, o, 0xf4ece0)); continue }
    if (L === 2) { bar(b, FW, a - 0.16, v + h + 0.09, c + 0.16, v + h + 0.09, 0.18, 0.17, P.wood); bar(b, FW, a - 0.1, v - 0.06, c + 0.1, v - 0.06, 0.12, 0.24, P.travertine); if (wing !== 'shut') for (const t of [1 / 3, 2 / 3]) plate(b, a + w * t - 0.025, a + w * t + 0.025, v, v + h, 0.13, P.iron); if (wing !== 'shut') plate(b, a, c, v + h * 0.5 - 0.025, v + h * 0.5 + 0.025, 0.125, P.iron) }
    else { plate(b, a - 0.16, c + 0.16, v + h, v + h + 0.18, 0.12, P.wood); plate(b, a - 0.1, c + 0.1, v - 0.12, v, 0.16, P.travertine) }
    for (const s of both) { const shut = wing === 'shut' || (wing === 'half' && s > 0), e = s < 0 ? a : c, f = shut ? u : e + (s * w) / 2, p = Math.min(e, f), q = Math.max(e, f), z = wing === 'shut' ? 0.1 : shut ? 0.16 : 0.13; b.flag(3, () => { plate(b, p + 0.01, q - 0.01, v, v + h, z, 0xf4ece0); if (L === 2) for (const t of [0.22, 0.76]) plate(b, p + 0.04, q - 0.04, v + h * t - 0.04, v + h * t + 0.04, z + 0.015, dim(0xf4ece0, 0.6)) }) }
  }
  // bare patches: an outline, then courses of brick inside it
  const bare = (u, v, w, h, seed) => {
    const n = L === 2 ? 11 : 7, pts = range(n).map((i) => { const a = (i * 2 * pi) / n, k = 0.78 + 0.34 * fleck(i, seed); return [(Math.cos(a) * k * w) / 2, (Math.sin(a) * k * h) / 2] }), grow = (k) => pts.map(([p, q]) => [p * k, q * k])
    if (L) b.flag(1, () => patchOn(u, v, 0.062, dim(P.plaster, 1.1))(b, grow(1.08))); patchOn(u, v, 0.068, 0x8a5c3a)(b, pts)
    if (L < 2) return
    const inside = (x, y) => { let hit = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [a, c] = pts[i], [d, e] = pts[j]; if (c > y !== e > y && x < ((d - a) * (y - c)) / (e - c) + a) hit = !hit } return hit }
    const dv = 0.24, du = 0.47; for (let y = -h / 2, k = 0; y < h / 2; y += dv, k++) for (let x = -w / 2 - (k % 2) * 0.23; x < w / 2; x += du) if ([[0.03, 0.03], [du - 0.03, 0.03], [du - 0.03, dv - 0.03], [0.03, dv - 0.03]].every(([p, q]) => inside(x + p, y + q))) plate(b, u + x + 0.02, u + x + du - 0.02, v + y + 0.02, v + y + dv - 0.02, 0.076, b.jit([0xb87a4c, 0xa8693f, 0xc58a58][Math.floor(fleck(x, y + seed) * 3)], 0.06))
  }
  bare(-0.45, 1.75, 2.9, 1.9, 4)
}
// A tiled lean-to on a stone sill: firewood, two jars, a ladder on the wall beside it.
function flankStore(b) {
  const L = b.level, D = 1.08, a = -2.1, c = 1.7, hi = 2.95, lo = 2.4
  b.box(D / 2 - 0.02, -1.45, -(a + c) / 2, D, 1.6, c - a + 0.1, TUFA2, L ? 'fbrt' : 'rt')
  slope(b, (u, s, h) => FW(a - 0.2 + (c - a + 0.4) * u, lo - 0.04 + (hi - lo) * s + h, (D + 0.08) * (1 - s)), c - a + 0.4, 1.2, { pitch: 1.05, row: 1.3 })
  for (const u of L === 2 ? [a + 0.06, -0.15, c - 0.06] : [a + 0.06, c - 0.06]) b.box(D - 0.12, 0.15, -u, 0.13, lo - 0.2, 0.13, P.wood, ['r', 'fr', 'fbr'][L])
  b.box(D - 0.12, lo - 0.16, -(a + c) / 2, 0.14, 0.15, c - a + 0.2, P.wood, L === 2 ? 'fbrd' : 'r')
  if (!L) { b.box(0.45, 0.15, 1.1, 0.7, 1.45, 1.8, P.pale, 'r'); return }
  // the wood: a dark heap, the cut ends drawn on its face
  b.box(0.42, 0.15, 1.12, 0.76, 1.42, 1.78, 0x5d3b22, L === 2 ? 'fbrt' : 'rt')
  if (L === 2) for (const j of range(5)) for (const i of range(6)) { const u = -1.9 + 0.29 * i + (j % 2 ? 0.13 : 0.02), v = 0.3 + 0.275 * j, r = 0.135 + 0.02 * fleck(i, j); if (i === 5 && j % 2) continue; patchOn(u, v, 0.82 + 0.03 * fleck(j, i), b.jit([0xd8a86c, 0xc48f56, 0xe0b880][(i + j) % 3], 0.07))(b, range(5).map((k) => [Math.cos(k * 1.2566 + i) * r, Math.sin(k * 1.2566 + i) * r])) }
  else for (const j of range(3)) plate(b, -1.98, -0.26, 0.28 + 0.46 * j, 0.5 + 0.46 * j, 0.82, 0xcf9d62)
  for (const [u, k, col] of [[0.45, 1, P.clay], [1.12, 0.82, P.clayPale]]) b.at(0.5, 0.15, -u, () => b.lathe(L === 2 ? [[0.16, 0], [0.33, 0.45], [0.27, 0.8], [0.15, 0.95], [0.2, 1.05]] : [[0.18, 0], [0.32, 0.5], [0.17, 1.05]], L === 2 ? 6 : 4, col), 0, k)
  // the ladder hangs flat on two pegs
  const u0 = 2.35, u1 = 2.8, y0 = 0.7, y1 = 4.1
  for (const u of [u0, u1]) b.box(0.16, y0, -u, 0.07, y1 - y0, 0.07, P.pale, L === 2 ? 'fbr' : 'r')
  for (const i of range(L === 2 ? 9 : 4)) { const v = y0 + 0.25 + ((y1 - y0 - 0.5) * i) / (L === 2 ? 8 : 3); plate(b, u0, u1, v, v + 0.06, 0.17, 0x9a6238) }
}
// Washing across a street, wall to wall: w long, y = 0 the highest ground under it. The rope ends 5.3 up; no cloth hangs below 3.6.
const LINES = { 5: 5, 65: 6.5, 8: 8 }
const washLine = (w) => (b) => {
  const L = b.level, top = 5.3, sag = 0.07 * w, y = (x) => top - sag * (1 - (2 * x / w) ** 2), n = [2, 4, 8][L]
  b.sway(0.02, () => { for (const i of range(n)) { const a = -w / 2 + (w * i) / n, c = a + w / n; if (L) b.limb([a, y(a), 0], [c, y(c), 0], 0.02, 0.02, P.rope, 3, false); else b.both(() => b.quad([a, y(a) - 0.03, 0], [c, y(c) - 0.03, 0], [c, y(c) + 0.03, 0], [a, y(a) + 0.03, 0], P.rope)) } })
  if (L) for (const s of both) b.box(s * (w / 2 - 0.05), top - 0.08, 0, 0.22, 0.16, 0.16, P.wood, L === 2 ? 'fblrtd' : 'fb')
  // width, drop, tunic, tint: 3 and 1 take the piece's tints, else a fixed colour
  const all = [[1.0, 1.05, 0, 3], [0.8, 0.95, 1, P.linen], [0.55, 0.6, 0, 1], [1.15, 1.1, 0, P.linen], [0.8, 0.9, 1, 3], [0.6, 0.7, 0, 0xd8a24a]], items = all.slice(0, w < 6 ? 4 : w < 7 ? 5 : 6)
  const free = (w - 0.9 - items.reduce((k, [q]) => k + q, 0)) / (items.length - 1); let x = -w / 2 + 0.45
  b.sway(0.05, () => { for (const [i, [q, drop, tunic, tint]] of items.entries()) {
    const a = x, c = x + q, m = (a + c) / 2, ends = tint === 1 || tint === 3, col = ends ? 0xffffff : tint, z = (i % 2 ? 0.07 : -0.06); x = c + free
    const p = (u, v, o) => [m + u * q, y(m + Math.max(-0.5, Math.min(0.5, u)) * q) - 0.01 - v * drop, o], sheet = (l, r, l2, r2, t, e, o, o2, k) => b.quad(p(l2, e, o2), p(r2, e + 0.02, o2 * 0.4), p(r, t, o), p(l, t, o), dim(col, k))
    const draw = () => b.both(() => { if (L < 2) return sheet(-0.5, 0.5, -0.5, 0.5, 0, 1, 0, z, 1); if (tunic) { sheet(-0.5, 0.5, -0.5, 0.5, 0, 0.34, 0, z * 0.4, 1); sheet(-0.3, 0.3, -0.36, 0.36, 0.34, 1, z * 0.4, z, 0.95) } else { sheet(-0.5, 0, -0.5, 0.02, 0, 1, 0, z, 1); sheet(0, 0.5, 0.02, 0.5, 0, 1, 0, -z, 0.93) } })
    ends ? b.flag(tint, draw) : draw() } })
}

const bases = Object.fromEntries([[9, 9.1], [12, 12.1], [14, 14]].flatMap(([k, w]) => [1, 2, 3, 4].map((n) => [`base${k}_${n}`, { w, d: 12, h: n * size.step, draw: base(w, n) }])))
const rails = Object.fromEntries([[9, 9.1], [12, 12.1], [14, 14]].flatMap(([k, w]) => [2, 3, 4].map((n) => [`rail${k}_${n}`, { w, d: 12, h: 1, draw: rail(w, n) }])))
export default {
  id: 'vicus', kind: 'street', name: 'Vicus', sub: 'Joined houses, corners and steps, Rome, about 50 BC',
  notes: [
    { kind: 'known', text: 'Neighbours in Rome shared walls. Vitruvius explains how to value one: take off an eightieth of its cost for every year it has stood.' },
    { kind: 'likely', text: 'After the great fire of AD 64, Tacitus says, new houses had to have walls of their own. So shared ones must have been usual before.' },
    { kind: 'known', text: 'Cicero, 63 BC: Rome is “set on hills and in valleys, raised up and hung aloft with upstairs rooms, its streets not very good, its alleys very narrow”.' },
    { kind: 'known', text: 'Livy tells of upstairs rooms with their own stairs to the street. In 186 BC a consul had them blocked, to keep a witness safe inside.' },
    { kind: 'likely', text: 'Small houses built side by side: Pompeii has them from about 200 BC, one of them 9.7 by 11.5 metres with five rooms. None found in Rome could be copied.' },
    { kind: 'likely', text: 'The painted gods at the corner. Each neighbourhood, a vicus, honoured the Lares of its crossroads, but the paintings we know are from later Pompeii.' },
    { kind: 'likely', text: 'Leaning buttresses on the retaining wall follow Vitruvius. The walk and steps in front of a raised house follow one at Pompeii.' },
    { kind: 'likely', text: 'Timber-framed upper floors. Vitruvius knew them in Rome and disliked them, for fire and cracks. The one we can look at is at Herculaneum, buried in AD 79.' },
    { kind: 'known', text: 'Painted notices for elections and games. Pompeii has over 2,500. The early election ones, first century BC, were red paint straight on the stone. The whitewash, and our words, follow later ones.' },
    { kind: 'guessed', text: 'Heights, colours, the outside stairs, the room over the alley and who lives where. The sign offers an upstairs flat to let; its wording is ours.' },
  ],
  pieces: { plain: { w: 12.1, d: 12, draw: plain }, plainb: { w: 12.1, d: 12, draw: plainb }, stair: { w: 12.1, d: 12, draw: stair }, plain3: { w: 12.1, d: 12, draw: plain3 }, corner: { w: 12, d: 12, draw: corner }, end: { w: 12.1, d: 12, draw: end }, ...bases, ...rails, railside: { w: 12.1, d: 12, h: 1, draw: railSide }, ...Object.fromEntries([['flankvine', flankVine], ['flanknotice', flankNotice], ['flankwindows', flankWindows], ['flankstore', flankStore]].map(([k, draw]) => [k, { w: 1.2, d: 6.4, draw }])), ...Object.fromEntries(Object.entries(LINES).map(([k, w]) => [`line${k}`, { w, d: 0.4, h: 5.5, draw: washLine(w) }])), retain: { w: bank.w, d: 1.6, h: bank.h, draw: retain }, gate: { w: 4.6, d: 12, draw: gate }, arch: { w: 4.6, d: 12, draw: arch } },
}
