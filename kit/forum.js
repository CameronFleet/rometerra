// Shared parts of the five imperial forums: marbles, columns, beams, ceilings, paving, wall veneer, niches, statues and the wall two forums share.
// Runs in Node only. Nothing here decides a look: sizes, stones and rhythm come in as named numbers. Everything draws at the three levels (b.level 2, 1, 0) with one outline.
//
// WALL MAPS. Most parts take a map (u, v, h) => [x, y, z]: u metres to the right as you look at the face, v up, h out towards you. `faceTo`, `arcIn`, `arcOut`, `under` and `onto` make them.
//   const m = faceTo(x, z, yaw)               a flat wall; yaw 0 faces +z, pi / 2 faces +x (the same turn as b.at)
//   const m = arcIn(x, z, r, yaw)             the inside of a round wall; u = 0 in the middle, which faces yaw
//   on(b, m, u, v, h, () => ...)              draw something at that spot, its own +z looking out of the wall
// BUILD A PORTICO. columns:  for each bay  b.at(x, floor, z, () => column(b, { ...ORDER, shaft: STONE.giallo }))
//   beam: beam(b, m, u0, u1, y, 1.35, { stone }); ceiling: coffers(b, under(x, y, z), u0, u1, v0, v1, { nu, nv, ... }); floor: paving(b, { ... }); wall: veneer(b, m, u0, u1, bands, { holes }).
// KEEP CLEAR. Marble hung on a wall stands 3 to 4 cm in front of it (anything under 2 cm flickers from across a square), so on a shared wall at |h| = 0.54 or more, and 0.09 where it passes the plinth. The same
//   goes for floors: never two at one height. Two pieces must not share a face: leave the hidden one out.
// ROOM TO DIFFER. Augustus has taken: yellow (giallo) shafts, maidens with round shields over the columns, sunk red coffers with gilt bosses, yellow and purple panels on the floor, green engaged columns round half-round
//   courts, a dark striped wall. Do something else with: column({ style: 'composite' | 'ionic' | 'palm' }), other shafts (cipollino, greyGranite, pinkGranite, pavonazzetto, white); joists() or lozenges() overhead;
//   vine() or swags() along a frieze; columns that stand out from a wall under a broken beam; figure and trophy in your own colours (leather, cloak, cloth, shield).
import { corinthian } from './kit.js'
import { C, P, dim, mix, lamp, bar } from './parts.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min, round, hypot } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
export { lamp, bar, range }
// The marbles of the forums. `vein` is what `marbled` mixes in.
export const STONE = {
  luna: [1.16, 1.12, 0.88], ivory: [1.08, 1.0, 0.76], shade: [0.98, 0.87, 0.64], giallo: 0xe9ae4a, honey: 0xd8953c, africano: 0x6f3a3c, pavonazzetto: 0xe7d8d2, cipollino: 0xa9bd97, bardiglio: 0x8d97a3,
  porphyry: 0x8f3440, serpentine: 0x3d6b56, greyGranite: 0xb3afa9, pinkGranite: 0xe0a78e, travertine: [1.02, 0.9, 0.62], peperino: 0x9a9282, peperinoDark: 0x837b6e, tufa: 0xb79a72, gilt: [1.12, 0.62, 0.13], bronze: 0x94602c, night: 0x2c4a63,
}
export const VEIN = { pavonazzetto: 0x9a6f86, africano: 0xa4605a, cipollino: 0x7d9a7a, giallo: 0xcf8736, bardiglio: 0xb4bcc4, luna: 0xe0d2ba }
export const marbled = (b, name, much = 0.4, vary = 0.05) => b.jit(VEIN[name] ? mix(STONE[name], VEIN[name], b.rand() * much) : STONE[name], vary)
// Sizes every forum shares, so that they fit each other and people fit them.
export const SIZE = {
  step: 0.17, tread: 0.34, person: 2.2, doorHalf: 1.6, doorHigh: 4.4, // a door for two people to pass in
  shared: { thick: 1, high: 14, course: 1.52, block: 4.6, plinth: 0.5 }, // the wall between two forums
  proportion: { r: 0.05, top: 0.87, base: 0.055, cap: 0.115 }, // of a Corinthian column's height: foot radius, narrowing, base, capital
}
export const orderOf = (h, r = h * SIZE.proportion.r) => ({ h, r, base: r * 1.05, cap: r * 2.3 })
// ---- maps
export const faceTo = (x, z, yaw = 0, y = 0) => { const c = cos(yaw), s = sin(yaw); return (u, v, h) => [x + u * c + h * s, y + v, z - u * s + h * c] }
export const arcIn = (x, z, r, yaw) => (u, v, h) => { const a = yaw - u / r; return [x - (r - h) * sin(a), v, z - (r - h) * cos(a)] } // you stand inside, looking away from yaw
export const arcOut = (x, z, r, yaw) => (u, v, h) => { const a = yaw + u / r; return [x + (r + h) * sin(a), v, z + (r + h) * cos(a)] }
export const under = (x, y, z) => (u, v, h) => [x + u, y - h, z + v] // a ceiling seen from below: u to +x, v to +z
export const onto = (x, y, z) => (u, v, h) => [x + u, y + h, z - v] // a floor: u to +x, v to -z
export function on(b, map, u, v, h, fn, turn = 0) { const p = map(u, v, h), q = map(u, v, h + 0.01); b.at(p[0], p[1], p[2], fn, Math.atan2(q[0] - p[0], q[2] - p[2]) + turn) }
export const pane = (b, map, u0, u1, v0, v1, h, color, ...k) => b.quad(map(u0, v0, h), map(u1, v0, h), map(u1, v1, h), map(u0, v1, h), color, ...k)
// ---- walls
// A wall cut into cells about du by dv, with holes [u0, u1, v0, v1] left out. color: a colour or (row, column) => colour.
export function skin(b, map, u0, u1, v0, v1, color, { holes = [], du = 2.4, dv = 2.4, vary = 0.03, foot = 1, h = 0 } = {}) {
  const cut = (a, z, list, step) => { const s = [...new Set([a, z, ...list.filter((q) => q > a && q < z)].map((q) => +q.toFixed(4)))].sort((p, q) => p - q), out = [s[0]]; for (let i = 1; i < s.length; i++) { const n = max(1, round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) out.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n) } return out }
  holes = holes.filter((q) => q[1] > u0 && q[0] < u1 && q[3] > v0 && q[2] < v1)
  const us = cut(u0, u1, holes.flatMap((q) => [q[0], q[1]]), du), vs = cut(v0, v1, holes.flatMap((q) => [q[2], q[3]]), dv)
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) {
    const m = (us[i] + us[i + 1]) / 2, n = (vs[j] + vs[j + 1]) / 2
    if (holes.some((q) => m > q[0] && m < q[1] && n > q[2] && n < q[3])) continue
    pane(b, map, us[i], us[i + 1], vs[j], vs[j + 1], h, b.jit(typeof color === 'function' ? color(j, i) : color, vary), j ? 1 : foot, j ? 1 : foot)
  }
}
// Marble veneer in bands from the floor up: [[v0, v1, stone name or colour, how far it stands out], ...]. curved: the wall is an arc.
export function veneer(b, map, u0, u1, bands, { holes = [], du = 2.4, much = 0.35, curved = false } = {}) {
  for (const [v0, v1, stone, h = 0] of bands) {
    const c = typeof stone === 'string' ? () => marbled(b, stone, much, 0.03) : stone
    skin(b, map, u0, u1, v0, v1, c, { holes, du: b.level ? du : 99, dv: 9, h, vary: b.level ? 0.02 : 0 })
    if (h && b.level) skin(b, (u, v) => map(u, v1, h - v), u0, u1, 0, h, c, { holes: holes.filter((q) => q[2] < v1 && q[3] > v0).map((q) => [q[0], q[1], -1, 9]), du: curved ? du : 99 })
  }
}
// A flat panel in a frame.
export function framed(b, map, u0, u1, v0, v1, edge, heart, { t = 0.14, h = 0.04 } = {}) { pane(b, map, u0, u1, v0, v1, h, edge); pane(b, map, u0 + t, u1 - t, v0 + t, v1 - t, h + 0.025, heart) }
// Dressed stone in courses, longer and shorter blocks by turns; `rows` courses between v0 and v1. bands: heights of courses in another stone.
export function ashlar(b, map, u0, u1, v0, v1, stone, { holes = [], course = 0.8, block = 1.9, vary = 0.07, bands = [], band = STONE.travertine } = {}) {
  const n = b.level === 2 ? max(1, round((v1 - v0) / course)) : 1, rows = range(n + 1).map((i) => v0 + ((v1 - v0) * i) / n), strip = (i) => bands.some((y) => y >= rows[i] && y < rows[i + 1])
  if (b.level === 2) { skin(b, map, u0, u1, v0, v1, dim(stone, 0.62), { holes, du: 99, dv: 99, h: -0.03, vary: 0 }); b.courses(map, u0, u1, rows, (i) => (i % 2 ? block : block * 0.62), { color: (i) => (strip(i) ? band : stone), plain: true, vary, holes }) }
  else { const n = max(1, round((v1 - v0) / course)), q = (v1 - v0) / n, foot = (y) => v0 + Math.floor((y - v0) / q) * q; skin(b, map, u0, u1, v0, v1, stone, { holes, du: 99, dv: 99, vary: 0 }); for (const y of bands) skin(b, map, u0, u1, foot(y), foot(y) + q, band, { holes, du: 99, h: 0.03, vary: 0 }) }
}
// A moulding: profile [[out, v, shade?], ...] from bottom to top, drawn along u. ends: close it left and right.
export function run(b, map, u0, u1, profile, colors, { step = 2.5, ends = '' } = {}) {
  const n = max(1, round((u1 - u0) / step)), c = (j) => (Array.isArray(colors) && (Array.isArray(colors[0]) || colors[0] > 9) ? colors[j % colors.length] : colors)
  for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < n; i++) {
    const [o, v, k = 1] = profile[j], [O, V, K = 1] = profile[j + 1], a = u0 + ((u1 - u0) * i) / n, z = u0 + ((u1 - u0) * (i + 1)) / n
    b.quad(map(a, v, o), map(z, v, o), map(z, V, O), map(a, V, O), c(j), k, k, K, K)
  }
  for (const e of ends) for (let j = 0; j < profile.length - 1; j++) { const u = e === 'l' ? u0 : u1, [o, v] = profile[j], [O, V] = profile[j + 1], q = [map(u, v, 0), map(u, v, o), map(u, V, O), map(u, V, 0)]; if (V - v > 0.005) b.quad(...(e === 'l' ? q : q.reverse()), c(j)) }
}
// A column's beam: three-stepped architrave, frieze and cornice, `high` in all, the foot at v = y. `beam` runs it along a wall map (plain: fewer steps, for long rooms); give beamProfile to b.frame to
// carry it round corners. Its underside is yours to close (coffers, or `pane` on an `under` map). teeth: spacing of the small blocks under the cornice.
export function beamProfile(b, y, high, { stone = STONE.luna, pale = STONE.ivory, trim = STONE.shade, frieze = STONE.ivory, out = 0.42, plain = false } = {}) {
  const v = (t) => y + high * t, k = high
  if (!b.level) return [[[0, v(0), 0.8], [0.02, v(0.68)], [out * k, v(0.84), 0.75], [out * k, v(1)], [0, v(1.02)]], [stone]]
  if (plain) return [[[0, v(0), 0.75], [0, v(0.3)], [0.09 * k, v(0.35)], [0.01 * k, v(0.36)], [0.01 * k, v(0.7), 0.85], [out * k, v(0.82), 0.7], [out * k, v(0.98)], [0, v(1.02)]], [stone, pale, pale, frieze, pale, stone, stone]]
  return [[[0, v(0), 0.75], [0, v(0.13)], [0.035 * k, v(0.13)], [0.035 * k, v(0.29)], [0.09 * k, v(0.35)], [0.01 * k, v(0.36)], [0.01 * k, v(0.66), 0.85], [0.1 * k, v(0.72)], [0.12 * k, v(0.8), 0.7], [out * k, v(0.82), 0.7], [out * k, v(0.92)], [out * 1.12 * k, v(0.99)], [0, v(1.02)]], [stone, trim, stone, pale, pale, frieze, pale, trim, pale, stone, pale, stone]]
}
export function beam(b, map, u0, u1, y, high, o = {}) {
  const [p, c] = beamProfile(b, y, high, o)
  run(b, map, u0, u1, p, c, { step: b.level ? o.step || 2.5 : 99, ends: o.ends || '' })
  if (o.teeth) teeth(b, map, u0, u1, y, high, o)
}
export function teeth(b, map, u0, u1, y, high, { teeth: gap = 0.6, out = 0.42, pale = STONE.ivory } = {}) {
  if (b.level < 2) return
  const n = max(1, round((u1 - u0) / gap)), w = gap * 0.27, a = 0.1 * high, z = out * 0.8 * high, t = y + high * 0.73, e = y + high * 0.815
  for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n; b.quad(map(u - w, t, z), map(u + w, t, z), map(u + w, e, z), map(u - w, e, z), pale); b.quad(map(u - w, t, a), map(u + w, t, a), map(u + w, t, z), map(u - w, t, z), dim(pale, 0.6)) }
}
// ---- columns. o: { h, r, base, cap (from orderOf), shaft, white, fluted, half (engaged, looking +z), rich (carved capital, for the few you stand next to), slim (for long rows: about 140 triangles, 70 engaged),
// style: 'corinthian' (default), 'composite' (leaves under an egg band and big scrolls), 'ionic' (scrolls only; give it cap: r * 1.1), 'palm' (one row of tall plain leaves) }
export function column(b, { h, r, base = r * 1.05, cap = r * 2.3, shaft = STONE.luna, white = STONE.luna, fluted = true, half = false, rich = false, slim = false, sides = 8, plinth = true, acanthus = white, style = 'corinthian' } = {}) {
  const t = r * SIZE.proportion.top, H = h - base - cap, a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, seg = half ? 0.5 : 1
  if (!b.level) { b.lathe([[r * 1.12, 0], [r, base], [t, h - cap], [t * 1.75, h]], half ? 2 : 4, [white, shaft, white], a0, a1, half ? 0 : pi / 4); return }
  if (b.level === 1) { b.box(0, 0, half ? r * 0.6 : 0, r * 2.6, base, half ? r * 1.4 : r * 2.6, white, half ? 'flrt' : 'fblrt'); b.lathe([[r, base], [t, h - cap], [t * 1.15, h - cap * 0.9, 0.7], [t * 1.75, h]], half ? 4 : 7, [shaft, white, white], a0, a1); return }
  if (slim) sides = 6
  if (plinth) b.box(0, 0, half ? r * 0.68 : 0, r * 2.72, base * 0.32, half ? r * 1.36 : r * 2.72, white, half ? 'flrt' : 'fblrt')
  const y = plinth ? base * 0.32 : 0, n = round(sides * seg)
  b.lathe([[r * 1.32, y, 0.75], [r * 1.34, y + (base - y) * 0.4], [r * 1.12, y + (base - y) * 0.58, 0.6], [r * 1.18, y + (base - y) * 0.82], [r * 1.02, base, 0.8]].filter((q, i) => !slim || (i !== 1 && i !== 2)), n, white, a0, a1)
  // flutes: every other edge drawn in and dark
  const N = fluted ? round((slim ? 14 : 20) * seg) : round(max(8, sides * 1.25) * seg), ring = (i, q, yy) => { const a = a0 + ((a1 - a0) * i) / N, k = fluted && i % 2 ? q * 0.9 : q; return [sin(a) * k, yy, cos(a) * k] }, tone = b.jit(shaft, 0.05), k = (i) => (fluted && i % 2 ? 0.62 : 1)
  for (let i = 0; i < N; i++) b.quad(ring(i, r, base), ring(i + 1, r, base), ring(i + 1, t, h - cap), ring(i, t, h - cap), tone, k(i), k(i + 1), k(i + 1), k(i))
  b.at(0, h - cap, 0, () => (rich ? corinthian(b, t, cap, white, acanthus) : style !== 'corinthian' ? otherCapital(b, t, cap, white, acanthus, half, style) : capital(b, t, cap, white, acanthus, half, slim)))
}
// Corinthian capital: two rows of leaves, corner scrolls, slab. About 140 triangles, 75 when slim; kit.js has the carved one (about 700).
export function capital(b, r, h, color, leafy = color, half = false, slim = false) {
  const a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau
  b.lathe(slim ? [[r * 1.02, 0, 0.55], [r * 1.34, h * 0.88, 0.8]] : [[r * 1.08, 0, 0.7], [r * 1.02, h * 0.5, 0.55], [r * 1.34, h * 0.88, 0.85]], half ? 4 : 8, color, a0, a1)
  for (const [n, off, hi, w, q] of slim ? [[8, 0.5, 0.52, 0.4, 1.06]] : [[8, 0, 0.44, 0.36, 1.06], [8, 0.5, 0.7, 0.32, 1.12]]) for (let i = 0; i < n; i++) {
    let a = ((i + off) * tau) / n; if (a > pi) a -= tau
    if (half && abs(a) > 1.75) continue
    b.at(0, 0, 0, () => b.both(() => {
      const W = r * w, z = r * q, y = h * hi
      b.quad([-W, h * 0.02, z], [W, h * 0.02, z], [W * 0.92, y, z + r * 0.2], [-W * 0.92, y, z + r * 0.2], leafy, 0.66, 0.66, 1, 1)
      b.quad([-W * 0.92, y, z + r * 0.2], [W * 0.92, y, z + r * 0.2], [W * 0.35, y - h * 0.09, z + r * 0.46], [-W * 0.35, y - h * 0.09, z + r * 0.46], leafy, 1.05, 1.05, 0.85, 0.85)
    }), a)
  }
  for (const a of half ? [-pi / 4, pi / 4] : [pi / 4, (3 * pi) / 4, (5 * pi) / 4, (7 * pi) / 4]) b.at(0, 0, 0, () => (slim ? b.both(() => b.quad([-r * 0.14, h * 0.45, r * 1.15], [r * 0.14, h * 0.45, r * 1.15], [r * 0.22, h * 0.87, r * 1.85], [-r * 0.22, h * 0.87, r * 1.85], color, 0.7, 0.7, 1, 1)) : b.box(0, h * 0.64, r * 1.5, r * 0.36, h * 0.23, r * 0.5, color, 'flrd')), a)
  const e = r * 1.46
  b.box(0, h * 0.87, half ? e / 2 : 0, 2 * e, h * 0.13, half ? e : 2 * e, color, half ? 'flrd' : 'fblrd')
}
// The other capitals, 70 (palm) to 170 triangles.
export function otherCapital(b, r, h, color, leafy = color, half = false, style = 'composite') {
  const a0 = half ? -pi / 2 : 0, a1 = half ? pi / 2 : tau, e = r * 1.42, ionic = style === 'ionic', palm = style === 'palm', n = palm ? 10 : 8, low = ionic ? 0 : palm ? 0.84 : 0.55
  if (ionic) b.lathe([[r * 1.02, 0, 0.7], [r * 1.22, h * 0.3], [r * 1.12, h * 0.42], [r * 1.18, h * 0.88]], half ? 4 : 8, color, a0, a1)
  else {
    b.lathe([[r * 1.02, 0, 0.6], [r * (palm ? 1.3 : 1.12), h * 0.86, 0.85]], half ? 4 : 8, color, a0, a1)
    for (let i = 0; i < n; i++) { let a = ((i + 0.5) * tau) / n; if (a > pi) a -= tau; if (half && abs(a) > 1.7) continue; b.at(0, 0, 0, () => b.both(() => { const w = r * (palm ? 0.3 : 0.38), z = r * 1.07, y = h * low; b.quad([-w, h * 0.02, z], [w, h * 0.02, z], [w, y, z + r * 0.16], [-w, y, z + r * 0.16], leafy, 0.62, 0.62, 1, 1); b.tri([-w, y, z + r * 0.16], [w, y, z + r * 0.16], [0, y - h * 0.1, z + r * (palm ? 0.55 : 0.42)], leafy) }), a) }
    if (!palm) b.lathe([[r * 1.16, h * 0.56, 0.7], [r * 1.34, h * 0.66], [r * 1.2, h * 0.72, 0.8]], half ? 4 : 8, color, a0, a1)
  }
  if (!palm) for (const a of half ? [-pi / 4, pi / 4] : [pi / 4, (3 * pi) / 4, (5 * pi) / 4, (7 * pi) / 4]) b.at(0, 0, 0, () => { const y = h * (ionic ? 0.5 : 0.7), z = r * 1.5, q = r * 0.4; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const p = (k) => [s * r * 0.16, y + sin((k * tau) / 5) * q, z + cos((k * tau) / 5) * q], t = [p(i), p(i + 1), [s * r * 0.2, y, z]]; b.tri(...(s < 0 ? t : t.reverse()), i % 2 ? color : dim(color, 0.85)) } for (let i = 0; i < 5; i++) { const p = (s, k) => [s * r * 0.16, y + sin((k * tau) / 5) * q, z + cos((k * tau) / 5) * q]; b.quad(p(-1, i + 1), p(-1, i), p(1, i), p(1, i + 1), color) } }, a)
  b.box(0, h * 0.87, half ? e / 2 : 0, 2 * e, h * 0.13, half ? e : 2 * e, color, half ? 'flrd' : 'fblrd')
}
// A flat pilaster looking +z, w wide, standing `out`.
export function pilaster(b, { w, h, out = 0.14, shaft = STONE.luna, white = STONE.luna, base = w * 0.5, cap = w * 1.15, flutes = 3 } = {}) {
  b.box(0, 0, out / 2 + 0.03, w * 1.22, base, out + 0.06, white, b.level ? 'flrt' : 'f'); b.box(0, base, out / 2, w, h - base - cap, out, b.jit(shaft, b.level ? 0.04 : 0), b.level ? 'flr' : 'f')
  if (b.level === 2) for (let i = 0; i < flutes; i++) { const c = ((i + 0.5) / flutes - 0.5) * w * 0.84, q = (w / flutes) * 0.2; b.quad([c - q, base + 0.15, out + 0.012], [c + q, base + 0.15, out + 0.012], [c + q, h - cap - 0.12, out + 0.012], [c - q, h - cap - 0.12, out + 0.012], dim(shaft, 0.66)) }
  const y = h - cap
  b.quad([-w * 0.47, y, out], [w * 0.47, y, out], [w * 0.55, y + cap * 0.86, out + 0.03], [-w * 0.55, y + cap * 0.86, out + 0.03], dim(white, 0.7))
  if (b.level === 2) for (const [n, lo, hi, f] of [[3, 0, 0.42, 0.07], [2, 0.12, 0.7, 0.05]]) for (let i = 0; i < n; i++) { const c = ((i + 0.5) / n - 0.5) * w * 0.96, q = (w / n) * 0.42; b.quad([c - q, y + cap * lo, out + f * 0.5], [c + q, y + cap * lo, out + f * 0.5], [c + q * 0.8, y + cap * hi, out + f + w * 0.12], [c - q * 0.8, y + cap * hi, out + f + w * 0.12], white, 0.75, 0.75, 1, 1) }
  b.box(0, y + cap * 0.86, out / 2 + w * 0.06, w * 1.26, cap * 0.14, out + w * 0.16, white, b.level ? 'flrtd' : 'f')
}
// ---- floors and ceilings
// Slabs nx by nz between x0..x1, z0..z1 at height y, over a darker bed that shows as the joints. color(i, j, x, z); keep(x, z) leaves slabs out.
export function paving(b, { x0, x1, z0, z1, y = 0, nx, nz, color, keep, joint = 0.02, bed = 0x9d8156 }) {
  const w = (x1 - x0) / nx, d = (z1 - z0) / nz
  if (joint) for (let i = 0, n = b.level === 2 ? max(1, round((x1 - x0) / 9)) : 1; i < n; i++) for (let j = 0, m = b.level === 2 ? max(1, round((z1 - z0) / 9)) : 1; j < m; j++) { const X = x0 + ((x1 - x0) * i) / n, A = (x1 - x0) / n, Z = z0 + ((z1 - z0) * j) / m, B = (z1 - z0) / m; if (!keep || keep(X + A / 2, Z + B / 2)) b.quad([X, y - 0.012, Z + B], [X + A, y - 0.012, Z + B], [X + A, y - 0.012, Z], [X, y - 0.012, Z], bed) }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = x0 + i * w, c = z0 + j * d, x = a + w / 2, z = c + d / 2
    if (keep && !keep(x, z)) continue
    b.quad([a + joint, y, c + d - joint], [a + w - joint, y, c + d - joint], [a + w - joint, y, c + joint], [a + joint, y, c + joint], color(i, j, x, z))
  }
}
export const slab = (b, x0, x1, z0, z1, y, color) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color)
// Sunk coffers, nu by nv, in a ceiling map (`under`, or any map that looks at you): rim, sides lit from below, a coloured back and a gilt boss. keep(u, v) leaves some out.
export function coffers(b, map, u0, u1, v0, v1, { nu, nv, deep = 0.3, rim = 0.2, stone = STONE.ivory, back = STONE.night, boss = STONE.gilt, steps = 1, keep } = {}) {
  const U = (u1 - u0) / nu, V = (v1 - v0) / nv
  if (b.level < 2) return pane(b, map, u0, u1, v0, v1, 0, dim(stone, 0.8))
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = u0 + i * U, c = v0 + j * V, m = a + U / 2, n = c + V / 2
    if (keep && !keep(m, n)) continue
    const sq = (f, d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => map(m + (p * U) / 2 - p * f, n + (q * V) / 2 - q * f, -d)), ringed = (A, B, k0, k1) => { for (let k = 0; k < 4; k++) { const t = (k + 1) % 4; b.quad(A[k], A[t], B[t], B[k], stone, k0, k0, k1, k1) } }
    let last = sq(0, 0), f = rim
    for (let s = 0; s < steps; s++) { const o = sq(f, (deep * s) / steps), q = sq(f + 0.02, (deep * (s + 1)) / steps); ringed(last, o, 1, 1); ringed(o, q, 0.85, 0.6); last = q; f += rim * 0.6 }
    b.quad(...last, back)
    const g = min(U, V) * 0.13, d = -deep + 0.09, o = map(m, n, d), pt = [[g, 0], [0, g], [-g, 0], [0, -g]].map(([p, q]) => map(m + p, n + q, -deep + 0.02))
    if (boss) for (let k = 0; k < 4; k++) b.tri(o, pt[k], pt[(k + 1) % 4], k % 2 ? boss : dim(boss, 0.8))
  }
}
// A flat ceiling on beams that run along v, n of them, `deep` high; boards between. 6 triangles a beam.
export function joists(b, map, u0, u1, v0, v1, { n, deep = 0.35, wide = 0.3, color = C.wood, back = dim(C.wood, 0.7) } = {}) {
  pane(b, map, u0, u1, v0, v1, -deep, back)
  if (!b.level) return
  for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n, a = u - wide / 2, c = u + wide / 2, k = b.jit(color, 0.05); pane(b, map, a, c, v0, v1, 0, k); b.quad(map(a, v0, -deep), map(a, v0, 0), map(a, v1, 0), map(a, v1, -deep), dim(k, 0.8)); b.quad(map(c, v0, 0), map(c, v0, -deep), map(c, v1, -deep), map(c, v1, 0), dim(k, 0.8)) }
}
// A ceiling of slanting squares in two colours with raised hearts: flatter and livelier than coffers. 10 triangles each.
export function lozenges(b, map, u0, u1, v0, v1, { nu, nv, stone = STONE.luna, heart = STONE.serpentine, other = STONE.porphyry, boss = STONE.gilt } = {}) {
  pane(b, map, u0, u1, v0, v1, 0, dim(stone, 0.9))
  if (b.level < 2) return
  const U = (u1 - u0) / nu, V = (v1 - v0) / nv
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const m = u0 + (i + 0.5) * U, n = v0 + (j + 0.5) * V, q = (k, h) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => map(m + (x * U * k) / 2, n + (y * V * k) / 2, h)); b.quad(...q(0.94, 0.03), (i + j) % 2 ? heart : other); const o = q(0.3, 0.05), t = map(m, n, 0.12); for (let k = 0; k < 4; k++) b.tri(t, o[k], o[(k + 1) % 4], k % 2 ? boss : dim(boss, 0.8)) }
}
// ---- friezes, drawn on a wall map 2 to 3 cm clear of the beam: v the foot, `high` their height.
// A winding vine with a flower in each bend, about 14 triangles a metre at 1 m bends.
export function vine(b, map, u0, u1, v, high, { bend = high * 1.5, color = STONE.luna, flower = STONE.gilt, h = 0.03 } = {}) {
  if (b.level < 2) return
  const n = max(2, round((u1 - u0) / bend)), w = (u1 - u0) / n, S = 5, y = (t) => v + high * (0.5 - 0.36 * cos(t * pi)), k = high * 0.07
  for (let i = 0; i < n * S; i++) { const a = i / S, c = (i + 1) / S; b.quad(map(u0 + a * w, y(a) - k, h), map(u0 + c * w, y(c) - k, h), map(u0 + c * w, y(c) + k, h), map(u0 + a * w, y(a) + k, h), color) }
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * w, z = v + high * (i % 2 ? 0.28 : 0.72), r = high * 0.17; b.quad(map(u + r, z, h + 0.02), map(u, z + r, h + 0.02), map(u - r, z, h + 0.02), map(u, z - r, h + 0.02), flower) }
}
// Hanging garlands with a disc over each, about 14 triangles each.
export function swags(b, map, u0, u1, v, high, { wide = high * 2.2, color = 0x7f8c3a, disc = STONE.gilt, h = 0.03 } = {}) {
  if (b.level < 2) return
  const n = max(1, round((u1 - u0) / wide)), w = (u1 - u0) / n, S = 6
  for (let i = 0; i < n; i++) { const X = (t) => u0 + (i + 0.06 + 0.88 * t) * w, y = (t) => v + high * (0.9 - 0.62 * 4 * t * (1 - t)), k = (t) => high * (0.05 + 0.4 * t * (1 - t)); for (let j = 0; j < S; j++) { const a = j / S, c = (j + 1) / S; b.quad(map(X(a), y(a) - k(a), h), map(X(c), y(c) - k(c), h), map(X(c), y(c) + k(c), h), map(X(a), y(a) + k(a), h), b.jit(color, 0.12)) } const u = u0 + (i + 0.5) * w, z = v + high * 0.72, r = high * 0.16; b.quad(map(u + r, z, h), map(u, z + r, h), map(u - r, z, h), map(u, z - r, h), disc) }
}
// ---- openings
// A niche cut `deep` into a wall (leave a hole for it): back, sides, head, sill and a marble frame. name: a blank slab below it for the deeds.
export function niche(b, map, u, v, w, h, deep, { back = STONE.porphyry, side = STONE.ivory, frame = STONE.luna, t = 0.16, deeds = 0, gable = false } = {}) {
  const l = u - w / 2, r = u + w / 2, q = map
  pane(b, q, l, r, v, v + h, -deep, back)
  if (!b.level) return
  b.quad(q(l, v, 0), q(l, v, -deep), q(l, v + h, -deep), q(l, v + h, 0), side, 0.95, 0.7, 0.7, 0.95); b.quad(q(r, v, -deep), q(r, v, 0), q(r, v + h, 0), q(r, v + h, -deep), side, 0.7, 0.95, 0.95, 0.7)
  b.quad(q(l, v, 0), q(r, v, 0), q(r, v, -deep), q(l, v, -deep), side); b.quad(q(l, v + h, -deep), q(r, v + h, -deep), q(r, v + h, 0), q(l, v + h, 0), side, 0.6, 0.6, 0.6, 0.6)
  const strip = (a, c, y0, y1, o) => { pane(b, q, a, c, y0, y1, o, frame); b.quad(q(a, y1, o), q(c, y1, o), q(c, y1, 0), q(a, y1, 0), frame); b.quad(q(a, y0, 0), q(c, y0, 0), q(c, y0, o), q(a, y0, o), dim(frame, 0.7)) }
  strip(l - t, l, v, v + h, 0.06); strip(r, r + t, v, v + h, 0.06); strip(l - t * 1.4, r + t * 1.4, v + h, v + h + t * 1.2, 0.12); strip(l - t * 1.2, r + t * 1.2, v - t, v, 0.12)
  if (gable) { const y = v + h + t * 1.2, e = w / 2 + t * 1.6, g = w * 0.2; b.tri(q(u - e, y, 0.05), q(u + e, y, 0.05), q(u, y + g, 0.05), back); for (const s of [-1, 1]) bar(b, q, u + s * e, y + 0.03, u, y + g, t * 0.8, 0.14, frame) }
  if (deeds) { const y = v - t - 0.12; pane(b, q, l + 0.02, r - 0.02, y - deeds, y, 0.04, STONE.luna); if (b.level === 2) for (let i = 0, n = max(2, round(deeds / 0.17)); i < n; i++) pane(b, q, l + 0.12, r - 0.12 - (i === n - 1 ? w * 0.3 : 0), y - deeds + ((n - i - 0.62) * deeds) / n, y - deeds + ((n - i - 0.38) * deeds) / n, 0.065, 0xa06a48) }
}
// The face of a round arch in wedge stones; map in metres, u = 0 the middle. The wall over it is `overArch`.
export function wedges(b, map, r, thick, spring, color, { n = 11, h = 0.08, other = color } = {}) {
  if (!b.level) return
  const Q = (a, q, o) => map(-cos(a) * q, spring + sin(a) * q, o), N = b.level === 2 ? n : 5
  for (let i = 0; i < N; i++) {
    const a = (pi * i) / N, c = (pi * (i + 1)) / N, col = i % 2 ? other : color
    b.quad(Q(a, r, h), Q(c, r, h), Q(c, r + thick, h), Q(a, r + thick, h), col)
    if (b.level) { b.quad(Q(a, r + thick, h), Q(c, r + thick, h), Q(c, r + thick, 0), Q(a, r + thick, 0), dim(col, 0.92)); b.quad(Q(a, r, 0), Q(c, r, 0), Q(c, r, h), Q(a, r, h), dim(col, 0.7)) }
  }
}
export function overArch(b, map, r, spring, wide, top, color, { n = 12, vary = 0.03 } = {}) {
  const N = b.level === 2 ? n : 6
  for (let i = 0; i < N; i++) { const p = -wide + (2 * wide * i) / N, q = p + (2 * wide) / N, y = (u) => (abs(u) >= r ? spring : spring + sqrt(r * r - u * u)); b.quad(map(p, y(p), 0), map(q, y(q), 0), map(q, top, 0), map(p, top, 0), b.jit(color, b.level ? vary : 0)) }
}
// The inside of an arched way: two sides and the vault, between h = 0 and h = -deep of the map.
export function archWay(b, map, r, spring, deep, side, vault = side, n = 8) {
  const N = b.level === 2 ? n : 4, Q = (a, h) => map(cos(a) * r, spring + sin(a) * r, h)
  for (const e of [-1, 1]) { const q = [map(e * r, 0, -deep), map(e * r, 0, 0), map(e * r, spring, 0), map(e * r, spring, -deep)]; b.quad(...(e > 0 ? q : q.reverse()), side) }
  for (let i = 0; i < N; i++) { const a = (i * pi) / N, c = ((i + 1) * pi) / N; b.quad(Q(a, 0), Q(c, 0), Q(c, -deep), Q(a, -deep), b.jit(vault, 0.04), 0.85, 0.85, 0.85, 0.85) }
}
// A square-headed doorway through a wall `thick` deep: marble frame on one or both faces, reveals, sill. m: the front face's map, centred on the door; the back face lies at h = -thick.
export function doorway(b, m, half, high, thick, { stone = STONE.luna, trim = STONE.ivory, sill = STONE.bardiglio, faces = 'fb', t = 0.42, lintel = 0.62 } = {}) {
  const back = (u, v, h) => m(-u, v, -thick - h)
  for (const [f, q] of [['f', m], ['b', back]]) if (faces.includes(f)) {
    if (!b.level) { pane(b, q, -half - t, half + t, 0, high + lintel, 0.03, stone); pane(b, q, -half, half, 0, high, 0.05, 0x4a2c20); continue }
    for (const s of [-1, 1]) bar(b, q, s * (half + t / 2), 0, s * (half + t / 2), high, t, 0.12, stone)
    bar(b, q, -half - t, high + lintel * 0.3, half + t, high + lintel * 0.3, lintel * 0.6, 0.14, stone); bar(b, q, -half - t - 0.18, high + lintel * 0.82, half + t + 0.18, high + lintel * 0.82, lintel * 0.36, 0.32, trim)
    if (b.level === 2) for (const s of [-1, 1]) bar(b, q, s * (half + t * 0.72), high - 0.1, s * (half + t * 0.72), high + lintel * 0.62, 0.2, 0.3, trim)
  }
  if (!b.level) return
  for (const e of [-1, 1]) { const q = [m(e * half, 0, -thick), m(e * half, 0, 0), m(e * half, high, 0), m(e * half, high, -thick)]; b.quad(...(e > 0 ? q : q.reverse()), trim, 0.8, 0.9, 0.9, 0.8) }
  b.quad(m(-half, high, -thick), m(half, high, -thick), m(half, high, 0), m(-half, high, 0), trim, 0.65, 0.65, 0.65, 0.65); b.quad(m(-half, 0.012, 0), m(half, 0.012, 0), m(half, 0.012, -thick), m(-half, 0.012, -thick), sill)
}
// ---- the wall two forums share: 1 m thick, centred on z = 0 along x, `long` in all. doors: [[along, half width, height], ...], thresholds on the ground.
// Plain dressed stone on both faces with a stone plinth, two string courses and a coping; each forum hangs its own veneer or columns on its side (3 to 4 cm clear of |z| = 0.5).
export function sharedWall(b, { long, doors = [], high = SIZE.shared.high, thick = SIZE.shared.thick, stone = STONE.peperino, band = STONE.travertine, ends = 'lr', lamps = true } = {}) {
  const S = SIZE.shared, holes = doors.map(([u, w, h]) => [u - w, u + w, 0, h]), other = holes.map(([a, c, d, e]) => [-c, -a, d, e])
  for (const [yaw, hs] of [[0, holes], [pi, other]]) {
    const m = faceTo(yaw ? 0 : 0, yaw ? -thick / 2 : thick / 2, yaw)
    ashlar(b, m, -long / 2, long / 2, 0, high - 0.35, stone, { holes: hs, course: S.course, block: S.block, bands: [high * 0.36, high * 0.7] })
    if (b.level) skin(b, m, -long / 2, long / 2, 0, S.plinth, band, { holes: hs, h: 0.05, du: 6 })
    if (b.level) skin(b, (u, v, h) => m(u, S.plinth, v), -long / 2, long / 2, 0, 0.05, band, { holes: hs.map((q) => [q[0], q[1], -1, 9]), du: 99 })
  }
  b.box(0, high - 0.35, 0, long, 0.35, thick + 0.3, band, 'fbtd' + ends); for (const e of ends) b.box(0, 0, 0, long, high - 0.35, thick, stone, e)
  for (const [u, w, h] of doors) {
    doorway(b, faceTo(u, thick / 2, 0), w, h, thick)
    if (lamps && b.level === 2) for (const s of [-1, 1]) for (const e of [-1, 1]) torch(b, u + e * (w + 0.85), 2.7, s * (thick / 2), s > 0 ? 0 : pi)
  }
}
// A bronze bracket lamp on a wall that looks along yaw, lit at dusk.
export function torch(b, x, y, z, yaw = 0, { power = 4.5, halo = 0.8 } = {}) {
  if (b.level === 2) b.at(x, y, z, () => { b.box(0, -0.1, 0.2, 0.06, 0.07, 0.4, STONE.bronze, 'flrtd'); b.lathe([[0.04, -0.12], [0.17, 0.02], [0.13, 0.08]], 5, STONE.bronze, 0, tau); b.at(0, 0, 0.4, () => { b.lathe([[0.05, -0.12], [0.18, 0.02], [0, 0.06]], 6, STONE.bronze); b.lit(1.6, () => b.lathe([[0.07, 0.05], [0.1, 0.16], [0, 0.4]], 4, [C.ember, C.flame])) }) }, yaw)
  lamp(b, x + sin(yaw) * 0.5, y + 0.3, z + cos(yaw) * 0.5, power, halo)
}
// A tall bronze lamp stand with an open flame. Add lamp(b, x, y + h + 0.3, z, ...) in model coordinates.
export function lampStand(b, h = 2.4) {
  for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; b.limb([0, 0.42, 0], [sin(a) * 0.36, 0, cos(a) * 0.36], 0.05, 0.06, STONE.bronze, 3, false) }
  b.lathe([[0.07, 0.35], [0.05, h - 0.2], [0.26, h], [0.3, h + 0.1], [0, h + 0.06]], 6, [STONE.bronze, STONE.bronze, STONE.gilt, STONE.bronze])
  b.lit(1.6, () => b.at(0, h + 0.05, 0, () => b.lathe([[0.1, 0], [0.16, 0.14], [0.08, 0.36], [0, 0.56]], 4, [C.ember, C.ember, C.flame])))
}
// ---- people in stone. 1 tall, feet on y = 0, looking +z; scale with b.at. what: toga, priest (veiled), general, king, lady, hero (bare chest).
export function figure(b, what = 'toga', { stone = STONE.luna, robe = STONE.ivory, cloak = robe, metal = STONE.gilt, leather = C.wine, spear = true, fine = 1, pose = 1 } = {}) { // leather: a soldier's boots; spear: false leaves the right hand low and empty
  const war = what === 'general', long = !war && what !== 'hero', n = fine > 1 ? 12 : fine < 1 ? 6 : 8, hair = dim(stone, 0.6)
  if (!b.level) { b.lathe([[0.15, 0], [0.13, 0.5], [0.15, 0.78], [0, 0.86]], 4, robe); b.box(0, 0.86, 0, 0.11, 0.14, 0.12, stone, 'fblrt'); return }
  if (long) for (let i = 0; i < n; i++) b.at(0, 0, 0, () => b.lathe((fine < 1 ? [[0.165, 0, 0.6], [0.12, 0.45], [0.155, 0.71], [0.045, 0.845]] : [[0.165, 0, 0.6], [0.125, 0.32], [0.118, 0.54], [0.155, 0.71], [0.13, 0.79], [0.045, 0.845]]), 1, i % 2 ? robe : dim(robe, 0.78), (i * tau) / n, ((i + 1) * tau) / n), 0, [1, 1, 0.74])
  else {
    for (const s of [-1, 1]) { b.limb([s * 0.07, 0.4, 0], [s * 0.085, 0.02, s * 0.04 * pose], 0.062, 0.042, stone, 5, false); b.box(s * 0.09, 0, 0.03 + s * 0.04 * pose, 0.075, 0.04, 0.16, war ? leather : stone, 'flrt') }
    b.at(0, 0, 0, () => { b.lathe([[0.17, 0.32, 0.65], [0.115, 0.52]], n, [war ? cloak : robe]); b.lathe([[0.12, 0.5, 0.8], [0.15, 0.72], [0.13, 0.79], [0.04, 0.845]], n, war ? metal : stone) }, 0, [1, 1, 0.72])
    if (war) { b.at(0, 0.02, -0.03, () => b.both(() => b.quad([-0.17, 0.08, -0.1], [0.17, 0.08, -0.1], [0.13, 0.8, -0.07], [-0.13, 0.8, -0.07], cloak, 0.7, 0.7, 1, 1))); b.limb([-0.13, 0.79, 0.03], [0.1, 0.8, 0.07], 0.035, 0.035, cloak, 4, false) }
  }
  if (long) { b.limb([-0.12, 0.44, 0.08], [0.13, 0.81, 0.05], 0.05, 0.05, cloak, 4, false); if (what !== 'lady') b.limb([0.15, 0.78, -0.02], [0.17, 0.2, -0.04], 0.055, 0.07, cloak, 4, false) }
  b.limb([0, 0.82, 0], [0, 0.89, 0.005], 0.036, 0.034, stone, fine < 1 ? 3 : 4, false); if (fine < 1) b.at(0, 0.94, 0.008, () => b.lathe([[0, -0.066], [0.05, -0.022], [0.05, 0.03], [0, 0.066]], 5, stone)); else b.blob(0, 0.94, 0.008, 0.052, 0.066, 0.06, stone, fine > 1 ? 9 : 6)
  if (what === 'priest') b.at(0, 0.8, -0.02, () => b.lathe([[0.1, 0, 0.8], [0.078, 0.13], [0.05, 0.2], [0, 0.215]], 6, cloak, 0.95, tau - 0.95)) // the toga drawn over the head
  else b.at(0, 0.965, -0.012, () => b.lathe([[0.06, -0.05, 0.7], [0.064, 0], [0, 0.05]], fine < 1 ? 5 : 6, hair))
  if (fine > 1) { b.box(0, 0.925, 0.062, 0.016, 0.03, 0.022, stone, 'flrd'); for (const s of [-1, 1]) b.box(s * 0.021, 0.948, 0.052, 0.017, 0.008, 0.012, hair, 'f'); b.box(0, 0.905, 0.053, 0.026, 0.006, 0.012, hair, 'f') }
  const sleeve = long ? robe : stone, arm = (s, e, h) => { b.limb([s * 0.14, 0.77, 0], [s * e[0], e[1], e[2]], 0.043, 0.034, sleeve, fine < 1 ? 3 : 4, false); b.limb([s * e[0], e[1], e[2]], [s * h[0], h[1], h[2]], 0.033, 0.026, stone, fine < 1 ? 3 : 4, fine >= 1) }
  if (!spear) arm(-1, [0.22, 0.61, 0.05], [0.24, 0.46, 0.16])
  else if (what === 'general' || what === 'king' || what === 'hero') { arm(-1, [0.23, 0.7, 0.03], [0.27, 0.86, 0.1]); b.limb([-0.27, 0, 0.1], [-0.27, what === 'king' ? 1.02 : 1.16, 0.1], 0.013, 0.011, metal, fine < 1 ? 3 : 4, fine >= 1); if (what !== 'king') b.at(-0.27, 1.16, 0.1, () => b.lathe([[0.028, 0], [0, 0.09]], 4, metal)) }
  else arm(-1, [0.23, 0.64, 0.05], [0.25, 0.7, 0.18])
  arm(1, [0.22, 0.6, 0.03], [0.22, 0.6, 0.15])
  if (what === 'toga' || what === 'priest') b.limb([0.19, 0.6, 0.16], [0.26, 0.63, 0.19], 0.022, 0.022, 0xe8d3a0, 5)
}
// A captured suit of arms on a stake, 1 tall.
export function trophy(b, { metal = STONE.bronze, gold = STONE.gilt, cloth = C.wine, wood = C.wood, shield = STONE.serpentine, fine = 1 } = {}) { // cloth: kilt, crest and one shield; shield: the other
  if (fine < 1) { b.at(0, 0, 0, () => b.lathe([[0.16, 0.24, 0.6], [0.12, 0.5], [0.16, 0.7], [0.04, 0.78]], 5, [cloth, metal, metal], -1.7, 1.7), 0, [1, 1, 0.7]); b.at(0, 0.8, 0, () => b.lathe([[0.085, 0], [0, 0.17]], 5, gold)); b.box(0, 0.68, 0, 0.6, 0.04, 0.03, wood, 'ft'); for (const s of [-1, 1]) b.at(s * 0.24, 0.44, 0.06, () => b.lathe([[0.17, 0], [0, 0.06]], 7, s > 0 ? cloth : gold), s * 0.3, 1, pi / 2); return }
  b.box(0, 0, 0, 0.035, 0.98, 0.035, wood, 'flr'); b.box(0, 0.7, 0, 0.56, 0.035, 0.035, wood, 'flrtd')
  b.at(0, 0, 0, () => b.lathe([[0.15, 0.34, 0.6], [0.115, 0.5], [0.15, 0.68], [0.05, 0.76]], 6, [cloth, metal, metal]), 0, [1, 1, 0.7])
  b.at(0, 0.8, 0, () => b.lathe([[0.075, 0], [0.07, 0.09], [0, 0.16]], 6, gold)); b.box(0, 0.94, -0.01, 0.02, 0.08, 0.14, cloth, 'flrt')
  for (const s of [-1, 1]) b.at(s * 0.23, 0.56, 0.05, () => b.lathe([[0.13, 0], [0.09, 0.03], [0, 0.06]], 8, [gold, s > 0 ? cloth : shield]), s * 0.35, [1, 1, 1], pi / 2)
  for (const s of [-1, 1]) b.limb([s * 0.24, 0, 0.02], [-s * 0.2, 0.42, 0.04], 0.012, 0.012, wood, 3, false)
}
// Keep a floor or ceiling inside a round court: moves a point (x, z) that lies outside the circle back onto it.
export const clampTo = (cx, cz, r) => (x, z) => { const l = hypot(x - cx, z - cz); return l <= r ? [x, z] : [cx + ((x - cx) * r) / l, cz + ((z - cz) * r) / l] }
// Slabs (up) or flat panels (down) of a rectangle, cut to a round court by `clamp`. color(i, j) => colour, or null to leave one out.
export function cut(b, { x0, x1, z0, z1, y, nx, nz, clamp, color, down = false }) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const c = color(i, j); if (c === null) continue
    const X = (k) => x0 + ((x1 - x0) * k) / nx, Z = (k) => z0 + ((z1 - z0) * k) / nz, p = [[X(i), Z(j + 1)], [X(i + 1), Z(j + 1)], [X(i + 1), Z(j)], [X(i), Z(j)]].map(([x, z]) => { const q = clamp(x, z); return [q[0], y, q[1]] })
    const area = abs((p[2][0] - p[0][0]) * (p[3][2] - p[1][2]) - (p[3][0] - p[1][0]) * (p[2][2] - p[0][2]))
    if (area > 0.02) b.quad(...(down ? p.reverse() : p), c)
  }
}
// A big tiled roof for little: ribs running up the slope over flat pans, `rows` shades of colour. map(u 0..1 along the eave, s 0..1 up, h off it); len in metres. Six triangles a tile strip.
export function ribRoof(b, map, len, { pitch = 1.2, rows = 3, shades = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c], rib = 0.3, high = 0.16 } = {}) {
  const n = max(2, round(len / (b.level === 2 ? pitch : b.level ? pitch * 2 : pitch * 6))), m = b.level === 2 ? rows : 1
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = i / n, c = (i + 1) / n, s0 = j / m, s1 = (j + 1) / m, col = b.jit(shades[Math.floor(b.rand() * shades.length)], b.level === 2 ? 0.07 : 0.02)
    b.quad(map(a, s0, 0.05), map(c, s0, 0.05), map(c, s1, 0), map(a, s1, 0), col, 1, 1, 0.82, 0.82)
    if (b.level < 2) continue
    const e = (rib / n) * 0.5, u = (a + c) / 2, d = b.jit(col, 0.05)
    b.quad(map(u - e, s0, 0.05), map(u, s0, high + 0.05), map(u, s1, high), map(u - e, s1, 0), d, 0.7, 1, 1, 0.7); b.quad(map(u, s0, high + 0.05), map(u + e, s0, 0.05), map(u + e, s1, 0), map(u, s1, high), d, 1, 0.7, 0.7, 1)
  }
}
// ---- Trajan's forum and basilica: Dacian prisoners, portrait shields.
// A Dacian nobleman or warrior taken prisoner, 1 tall, feet on y = 0, looking +z: long-sleeved belted tunic, trousers, fringed cloak pinned on the right shoulder, beard, wrists crossed in front. Shown upright and grave.
// cap: the soft cap of the nobles, or bare head and long hair; left: which wrist lies on top; turn: of the head; open: he stands before a wall, so his back is left out. About 370 triangles, 190 with fine < 1 (for rows seen from below).
export function dacian(b, { stone = STONE.luna, tunic = STONE.ivory, cloak = STONE.pavonazzetto, trousers = tunic, hair = dim(stone, 0.6), cap = true, left = true, turn = 0, open = true, fine = 1 } = {}) {
  const h2 = open ? pi / 2 + 0.25 : pi, dark = dim(cloak, 0.66)
  if (!b.level) { b.quad([-0.19, 0.1, 0.1], [0.19, 0.1, 0.1], [0.14, 0.82, 0.1], [-0.14, 0.82, 0.1], cloak); b.quad([-0.06, 0.82, 0.12], [0.06, 0.82, 0.12], [0.05, 1, 0.1], [-0.05, 1, 0.1], stone); return }
  const low = b.level < 2 || fine < 1, n = low ? 6 : 8, q = low ? 3 : 4, skirt = (i) => (i % 2 ? tunic : dim(tunic, 0.72)), fold = (p, q, k, col) => { for (let i = 0; i < k; i++) b.lathe([p, q], 1, col(i), -h2 + (2 * h2 * i) / k, -h2 + (2 * h2 * (i + 1)) / k) }
  for (const s of [-1, 1]) { b.limb([s * 0.066, 0.34, 0], [s * 0.08, 0.05, 0.01], 0.062, 0.045, trousers, q, false); b.box(s * 0.09, 0, 0.045, 0.075, 0.05, 0.16, dim(stone, 0.7), 'flrt') }
  b.at(0, 0, 0, () => {
    fold([0.162, 0.25, 0.65], [0.112, 0.5], n, skirt)
    b.lathe([[0.118, 0.49], [0.118, 0.525]], n, dim(tunic, 0.5), -h2, h2); b.lathe([[0.112, 0.52, 0.8], [0.15, 0.7], [0.13, 0.79], [0.045, 0.85]], n, tunic, -h2, h2)
  }, 0, [1, 1, 0.74])
  // the cloak: a sheet behind him, a fold across the chest, a hanging end over his left arm
  b.both(() => { b.quad([-0.215, 0.16, -0.05], [0.215, 0.13, -0.05], [0.15, 0.8, -0.03], [-0.15, 0.8, -0.03], dark, 0.8, 0.8, 1, 1) })
  const hang = [[0.12, 0.8, 0.075], [0.2, 0.79, 0.02], [0.245, 0.15, 0.03], [0.185, 0.12, 0.1], [0.125, 0.17, 0.085]]
  b.quad(hang[4], hang[3], [0.18, 0.79, 0.09], hang[0], cloak, 0.75, 0.9, 1, 1); b.quad(hang[3], hang[2], hang[1], [0.18, 0.79, 0.09], dark, 0.9, 0.7, 1, 1)
  b.quad([-0.2, 0.17, 0.03], [-0.14, 0.15, 0.075], [-0.12, 0.79, 0.07], [-0.17, 0.78, 0.02], cloak, 0.7, 0.85, 1, 1)
  if (!low) for (let i = 0; i < 4; i++) { const x = 0.13 + i * 0.03; b.tri([x, 0.15, 0.095 - i * 0.014], [x + 0.012, 0.085, 0.095 - i * 0.014], [x + 0.026, 0.145, 0.095 - i * 0.014], dark) } // fringe
  b.limb([-0.125, 0.79, 0.055], [0.13, 0.7, 0.11], 0.045, 0.055, cloak, q, false); if (!low) b.at(-0.1, 0.775, 0.1, () => b.lathe([[0.03, 0], [0, 0.022]], 5, STONE.gilt), 0, 1, pi / 2)
  // arms, the wrists crossed below the belt
  for (const s of [-1, 1]) { const top = (s > 0) === left ? 0.03 : 0; b.limb([s * 0.15, 0.75, 0.01], [s * 0.185, 0.555, 0.06], 0.046, 0.04, tunic, q, false); b.limb([s * 0.185, 0.555, 0.06], [-s * 0.012, 0.455 + top, 0.165 + top * 0.5], 0.038, 0.028, tunic, q, false); b.limb([-s * 0.005, 0.457 + top, 0.163 + top * 0.5], [-s * 0.062, 0.425 + top, 0.168 + top * 0.5], 0.03, 0.022, stone, q, !low) }
  b.limb([0, 0.82, 0], [0, 0.89, 0.012], 0.04, 0.036, stone, q, false)
  b.at(0, 0.925, 0.016, () => {
    if (low) b.lathe([[0.03, -0.05], [0.056, 0.0], [0.05, 0.035]], 5, stone, -h2, h2); else b.blob(0, 0, 0, 0.052, 0.066, 0.058, stone, 8)
    b.at(0, -0.045, 0.026, () => b.lathe([[0.012, -0.068], [0.044, -0.025], [0.05, 0.028]], low ? 4 : 5, hair, -1.45, 1.45)); if (!low) b.box(0, -0.006, 0.058, 0.016, 0.03, 0.02, stone, 'flrd'); else b.quad([-0.036, 0.004, 0.049], [0.036, 0.004, 0.049], [0.034, 0.02, 0.048], [-0.034, 0.02, 0.048], dim(hair, 0.6)) // beard, nose
    if (!low) for (const s of [-1, 1]) b.box(s * 0.021, 0.013, 0.05, 0.019, 0.009, 0.012, dim(hair, 0.6), 'f')
    if (cap && low) b.lathe([[0.062, 0.018, 0.75], [0.058, 0.062], [0, 0.112]], 5, cloak)
    else if (cap) { b.lathe([[0.06, 0.018, 0.75], [0.061, 0.045], [0.043, 0.078]], 6, cloak); b.blob(0, 0.082, 0.02, 0.036, 0.024, 0.04, cloak, 5) } // its top falls forward
    else b.lathe([[0.06, 0.02, 0.8], [0.054, 0.052], [0, 0.076]], low ? 5 : 6, hair)
    for (const s of [-1, 1]) b.limb([s * 0.05, 0.02, -0.012], [s * 0.066, -0.085, 0], 0.022, 0.03, hair, 3, !low) // long hair to the shoulders
  }, turn, 1, 0.1)
}
// A round shield with a portrait bust in it, radius 1, looking +z. who: 'emperor', 'lady', 'elder' (bald). About 215 triangles, 110 with fine < 1.
export function portraitShield(b, who = 'emperor', { rim = STONE.gilt, field = 0x6b4356, stone = STONE.luna, robe = STONE.ivory, hair = dim(stone, 0.55), fine = 1 } = {}) {
  const low = fine < 1, ring = (p, n, c) => b.at(0, 0, 0, () => b.lathe(p, n, c), 0, 1, pi / 2)
  if (!b.level) return b.quad([-0.82, -0.82, 0.05], [0.82, -0.82, 0.05], [0.82, 0.82, 0.05], [-0.82, 0.82, 0.05], field)
  if (b.level < 2) return ring([[1, 0], [0.74, 0.12], [0, 0.14]], 8, [rim, field])
  ring(low ? [[1, 0], [0.88, 0.17], [0.74, 0.07], [0, 0.1]] : [[1, 0], [0.96, 0.14], [0.8, 0.17], [0.74, 0.07], [0, 0.1]], low ? 8 : 12, low ? [rim, dim(rim, 0.8), field] : [rim, rim, dim(rim, 0.7), field])
  b.at(0, -0.62, 0.08, () => {
    b.at(0, 0, 0, () => b.lathe([[0.42, 0.02, 0.7], [0.44, 0.2], [0.3, 0.42], [0.13, 0.5]].filter((p, i) => !low || i !== 1), low ? 4 : 6, robe, -pi / 2, pi / 2), 0, [1, 1, 0.62]); b.lathe([[0.13, 0.46], [0.12, 0.62]], low ? 3 : 5, stone, -pi / 2, pi / 2)
    b.limb([-0.3, 0.36, 0.14], [0.2, 0.06, 0.26], 0.06, 0.07, dim(robe, 0.75), low ? 3 : 4, false)
    b.at(0, 0.86, 0.1, () => { if (low) { b.lathe([[0, -0.28], [0.17, -0.17], [0.22, 0.04], [0.14, 0.24]], 5, stone, -pi / 2, pi / 2); b.quad([-0.13, 0.03, 0.2], [0.13, 0.03, 0.2], [0.13, 0.085, 0.2], [-0.13, 0.085, 0.2], dim(hair, 0.6)) } else { b.blob(0, 0, 0, 0.21, 0.28, 0.22, stone, 7); b.box(0, -0.04, 0.21, 0.07, 0.12, 0.07, stone, 'flrd'); for (const s of [-1, 1]) b.box(s * 0.085, 0.05, 0.19, 0.08, 0.035, 0.05, dim(hair, 0.6), 'f'); b.box(0, -0.14, 0.18, 0.1, 0.022, 0.05, dim(hair, 0.7), 'f') }
      if (who === 'lady') { b.lathe([[0.25, 0.0, 0.8], [0.26, 0.16], [0.16, 0.36], [0, 0.4]].filter((p, i) => !low || i !== 2), low ? 5 : 6, hair, -pi / 2 - 0.4, pi / 2 + 0.4); b.box(0, 0.16, 0.14, 0.4, 0.13, 0.12, hair, 'flrt') } // the high front of curls ladies wore then
      else if (who === 'elder') for (const s of [-1, 1]) b.blob(s * 0.18, 0.04, 0.02, 0.06, 0.12, 0.12, hair, 5)
      else { b.lathe([[0.235, 0.04, 0.8], [0.22, 0.2], [0, 0.31]], low ? 5 : 6, hair, -pi / 2 - 0.4, pi / 2 + 0.4); b.box(0, 0.1, 0.19, 0.3, 0.075, 0.06, hair, 'fd') } })
  })
}
