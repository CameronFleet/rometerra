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
// ---- triumphal arches: stepped plans, coffered vaults, inscriptions and high relief.
// A stepped-back plan, the same front and back: corners [x, z], front left to right first. X, Z: the forward faces; x, z: the faces between; corner, side: a corner block's width along x and z; mid: half the forward middle part (0: none).
export function steppedPlan({ X, Z, x, z, corner, side = corner, mid = 0 }) {
  const c = X - corner, s = Z - side, m = mid ? [[-mid, z], [-mid, Z], [mid, Z], [mid, z]] : []
  const half = [[-X, Z], [-c, Z], [-c, z], ...m, [c, z], [c, Z], [X, Z], [X, s], [x, s], [x, -s], [X, -s]]
  return [...half, ...half.map(([p, q]) => [-p, -q])]
}
// A moulding run round any plan with true corners, inward and outward, so that nothing gapes where it steps. profile [[out, y, shade?], ...]. open: the plan is a line, its two ends cut square and closed.
export function around(b, plan, profile, colors, { open = false, step = 99 } = {}) {
  const n = plan.length, last = open ? n - 1 : n, c = (j) => (Array.isArray(colors) && (Array.isArray(colors[0]) || colors[0] > 9) ? colors[j % colors.length] : colors)
  const N = plan.map((p, i) => { const q = plan[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] })
  const at = (i, o, y) => { const k = i % n, e = N[open && k === n - 1 ? n - 2 : k], a = open && k === 0 ? e : N[(k + n - 1) % n], t = o / (1 + a[0] * e[0] + a[1] * e[1]); return [plan[k][0] + (a[0] + e[0]) * t, y, plan[k][1] + (a[1] + e[1]) * t] }
  const mixed = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t)
  for (let i = 0; i < last; i++) { const q = plan[(i + 1) % n], m = max(1, round(hypot(q[0] - plan[i][0], q[1] - plan[i][1]) / step)); for (let j = 0; j < profile.length - 1; j++) { const [o, y, k = 1] = profile[j], [O, Y, K = 1] = profile[j + 1], A = at(i, o, y), B = at(i + 1, o, y), E = at(i + 1, O, Y), F = at(i, O, Y); for (let s = 0; s < m; s++) b.quad(mixed(A, B, s / m), mixed(A, B, (s + 1) / m), mixed(F, E, (s + 1) / m), mixed(F, E, s / m), c(j), k, k, K, K) } }
  if (open) for (const e of [0, n - 1]) for (let j = 0; j < profile.length - 1; j++) { const [o, y] = profile[j], [O, Y] = profile[j + 1]; if (Y - y < 0.005) continue; const q = [at(e, 0, y), at(e, o, y), at(e, O, Y), at(e, 0, Y)]; b.quad(...(e ? q.reverse() : q), c(j)) }
}
// A flat lid (or, with down, an underside) over such a plan, grown by `o`; its sides must run along x and z.
export function lid(b, plan, y, color, { o = 0, down = false } = {}) {
  const n = plan.length, dir = (i) => { const p = plan[(i + n) % n], q = plan[(i + n + 1) % n]; return [Math.sign(p[1] - q[1]), Math.sign(q[0] - p[0])] }
  const P = plan.map(([x, z], i) => { const a = dir(i - 1), e = dir(i); return [x + (a[0] + e[0]) * o, z + (a[1] + e[1]) * o] }), xs = [...new Set(P.map((p) => +p[0].toFixed(4)))].sort((a, c) => a - c)
  for (let i = 0; i < xs.length - 1; i++) {
    const m = (xs[i] + xs[i + 1]) / 2, zs = P.flatMap((p, k) => { const q = P[(k + 1) % n]; return (p[0] - m) * (q[0] - m) < 0 ? [p[1]] : [] }).sort((a, c) => a - c)
    for (let k = 0; k + 1 < zs.length; k += 2) { const q = [[xs[i], y, zs[k + 1]], [xs[i + 1], y, zs[k + 1]], [xs[i + 1], y, zs[k]], [xs[i], y, zs[k]]]; b.quad(...(down ? q.reverse() : q), color) }
  }
}
// The inside of a round vault running along z, as a map for `coffers`: u along the curve (0 at the crown, to +x), v to +z, h down into the room.
export const barrel = (r, spring, z = 0) => (u, v, h) => [(r - h) * sin(u / r), spring + (r - h) * cos(u / r), z + v]
// A coffered vault of radius r between z0 and z1, nu coffers round and nv along; keep(u, v) leaves room for a picture. About 22 triangles a coffer; plain painted squares at the middle version.
export function vault(b, r, spring, z0, z1, { nu, nv, deep = 0.12, rim = 0.06, stone = STONE.luna, back = STONE.night, boss = STONE.gilt, keep } = {}) {
  const m = barrel(r, spring), U = pi * r
  if (b.level === 2) return coffers(b, m, -U / 2, U / 2, z0, z1, { nu, nv, deep, rim, stone, back, boss, keep })
  const n = b.level ? nu : 6
  for (let i = 0; i < n; i++) { const u = -U / 2 + (U * i) / n; pane(b, m, u, u + U / n, z0, z1, 0, dim(stone, 0.62)); if (b.level) for (let j = 0; j < nv; j++) { const v = z0 + ((z1 - z0) * (j + 0.2)) / nv; if (!keep || keep(u + U / n / 2, v + ((z1 - z0) * 0.3) / nv)) pane(b, m, u + (U / n) * 0.2, u + (U / n) * 0.8, v, v + ((z1 - z0) * 0.6) / nv, 0.045, dim(back, 0.85)) } }
}
// Capital letters in strokes, [width, [[x, y, x, y], ...]] in units of their height.
const bow = (cx, cy, rx, ry, a0, a1, n) => range(n).map((i) => { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; return [cx + cos(p) * rx, cy + sin(p) * ry, cx + cos(q) * rx, cy + sin(q) * ry] }), stem = [0.08, 0, 0.08, 1]
const LETTERS = {
  A: [0.8, [[0.04, 0, 0.4, 1], [0.4, 1, 0.76, 0], [0.2, 0.34, 0.6, 0.34]]], B: [0.6, [stem, ...bow(0.1, 0.75, 0.36, 0.22, pi / 2, -pi / 2, 4), ...bow(0.1, 0.28, 0.44, 0.25, pi / 2, -pi / 2, 4)]], C: [0.8, bow(0.46, 0.5, 0.4, 0.47, pi * 0.27, pi * 1.73, 7)],
  D: [0.8, [stem, ...bow(0.1, 0.5, 0.62, 0.47, pi / 2, -pi / 2, 6)]], E: [0.54, [stem, [0.08, 0.96, 0.5, 0.96], [0.08, 0.52, 0.44, 0.52], [0.08, 0.04, 0.52, 0.04]]], F: [0.54, [stem, [0.08, 0.96, 0.5, 0.96], [0.08, 0.52, 0.44, 0.52]]],
  G: [0.84, [...bow(0.46, 0.5, 0.4, 0.47, pi * 0.27, pi * 1.7, 7), [0.74, 0.08, 0.74, 0.46]]], H: [0.8, [stem, [0.72, 0, 0.72, 1], [0.08, 0.52, 0.72, 0.52]]], I: [0.18, [[0.09, 0, 0.09, 1]]], L: [0.54, [stem, [0.08, 0.04, 0.5, 0.04]]],
  M: [0.96, [[0.08, 0, 0.14, 1], [0.14, 1, 0.48, 0.06], [0.48, 0.06, 0.82, 1], [0.82, 1, 0.88, 0]]], N: [0.8, [stem, [0.08, 1, 0.72, 0], [0.72, 0, 0.72, 1]]], O: [0.92, bow(0.46, 0.5, 0.39, 0.47, 0, tau, 8)], P: [0.58, [stem, ...bow(0.1, 0.73, 0.4, 0.24, pi / 2, -pi / 2, 5)]],
  Q: [0.92, [...bow(0.46, 0.5, 0.39, 0.47, 0, tau, 8), [0.5, 0.12, 0.96, -0.14]]], R: [0.66, [stem, ...bow(0.1, 0.75, 0.38, 0.22, pi / 2, -pi / 2, 5), [0.24, 0.52, 0.62, 0]]], S: [0.56, [...bow(0.28, 0.73, 0.2, 0.24, pi * 0.2, pi * 1.5, 5), ...bow(0.28, 0.25, 0.2, 0.24, pi / 2, -pi * 0.8, 5)]],
  T: [0.7, [[0.35, 0, 0.35, 0.96], [0.02, 0.96, 0.68, 0.96]]], V: [0.8, [[0.04, 1, 0.4, 0], [0.4, 0, 0.76, 1]]], X: [0.76, [[0.06, 0, 0.7, 1], [0.06, 1, 0.7, 0]]], '·': [0.2, [[0.1, 0.44, 0.1, 0.58]]], ' ': [0.3, []],
}
// One line of raised letters, spread to `wide` and centred on u; v the foot, `high` the letters' height, h the ground they stand on. Two faces a stroke. Middle version: a bar for each word; far: one for the line, both 3.5 cm in front of h so that they never flicker.
export function letters(b, map, text, u, v, high, wide, { color = STONE.gilt, h = 0.03, thick = 0.13, out = 0.05 } = {}) {
  if (!b.level) return pane(b, map, u - wide / 2, u + wide / 2, v + high * 0.2, v + high * 0.8, h + 0.035, mix(color, STONE.luna, 0.45))
  const L = [...text].map((c) => LETTERS[c]), sum = L.reduce((s, l) => s + l[0], 0) * high, space = (wide - sum) / max(1, L.length - 1), t = (thick * high) / 2
  let x = u - wide / 2, from = x
  L.forEach(([w, strokes], i) => {
    if (b.level === 2) for (const [p, q, r, s] of strokes) { // the short strokes of a curve overlap a little
      const l = hypot(r - p, s - q) || 1, X = (-(s - q) / l) * t, Y = ((r - p) / l) * t, g = strokes.length > 4 && l < 0.4 ? 0.3 : 0, a = [x + p * high - Y * g, v + q * high + X * g], c = [x + r * high + Y * g, v + s * high - X * g], k = Y > 0 || (Y === 0 && X > 0) ? 1 : -1 // the lower side carries the shade
      const lo = (e, o) => map(e[0] - X * k, e[1] - Y * k, o), hi = (e, o) => map(e[0] + X * k, e[1] + Y * k, o), [A, C2] = k > 0 ? [a, c] : [c, a]
      b.quad(lo(A, h + out), lo(C2, h + out), hi(C2, h + out), hi(A, h + out), color); if (abs(Y) > t * 0.6) b.quad(lo(A, h), lo(C2, h), lo(C2, h + out), lo(A, h + out), dim(color, 0.45))
    }
    const end = x + w * high
    if (b.level === 1 && (text[i] === '·' || text[i] === ' ' || i === L.length - 1)) { pane(b, map, from, i === L.length - 1 ? end : x, v + high * 0.14, v + high * 0.86, h + 0.035, mix(color, STONE.luna, 0.35)); from = end + space }
    x = end + space
  })
}
// HIGH RELIEF. Everything is drawn in front of z = 0, the ground of the picture, and grows out of it, so nothing shows a gap or a back. Draw it inside b.at(...) or `on`; mirror with a scale of -1 on x.
// `swell` is the basic part: a half-round body along a line. pts [[x, y, half width, depth], ...]; folds: every other face darker, for cloth. cap: true, false, 'start' or 'end': which ends are closed.
export function swell(b, pts, color, { n = 4, folds = 1, z = 0, cap = true } = {}) {
  if (b.level < 2) n = 2
  const S = pts.map(([x, y, w, d, o = z], i) => { const p = pts[max(0, i - 1)], q = pts[min(pts.length - 1, i + 1)], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / l, ty = (q[1] - p[1]) / l; return range(n + 1).map((k) => { const a = -pi / 2 + (pi * k) / n; return [x + ty * sin(a) * w, y - tx * sin(a) * w, o + cos(a) * d] }) })
  const K = (k) => (k === 0 || k === n ? 0.62 : 1)
  for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < n; k++) b.quad(S[i][k], S[i][k + 1], S[i + 1][k + 1], S[i + 1][k], k % 2 && folds < 1 ? dim(color, folds) : color, K(k), K(k + 1), K(k + 1), K(k))
  for (const [ring, up] of [[S.at(-1), true], [S[0], false]]) if (cap === true || cap === (up ? 'end' : 'start')) for (let k = 1; k < n; k++) b.tri(...(up ? [ring[0], ring[k], ring[k + 1]] : [ring[0], ring[k + 1], ring[k]]), dim(color, up ? 1 : 0.6))
}
// A head seen from the side, looking to +x: (x, y) its middle, r half its height, d how far it stands out. on: 'hair', 'wreath', 'helmet'.
export function reliefHead(b, x, y, r, d, { skin = STONE.luna, hair = 0x7a4a2c, on = 'hair', leaf = 0x6f8a3c, metal = STONE.gilt, crest = C.red } = {}) {
  if (b.level < 2) { swell(b, [[x, y - r, r * 0.6, d * 0.7], [x, y + r * 0.2, r * 0.8, d], [x, y + r, r * 0.45, d * 0.6]], on === 'helmet' ? metal : mix(skin, hair, 0.35)); return }
  swell(b, [[x - r * 0.1, y - r * 1.5, r * 0.5, d * 0.7], [x, y - r * 0.92, r * 0.5, d * 0.78], [x + r * 0.04, y - r * 0.35, r * 0.78, d * 0.95], [x, y + r * 0.35, r * 0.82, d], [x - r * 0.05, y + r * 0.9, r * 0.5, d * 0.8]], skin, { cap: false })
  b.tri([x + r * 0.62, y - r * 0.28, d * 0.66], [x + r * 0.98, y - r * 0.24, d * 0.52], [x + r * 0.72, y + r * 0.22, d * 0.6], skin) // nose
  b.quad([x + r * 0.3, y - r * 0.02, d * 0.99], [x + r * 0.58, y - r * 0.02, d * 0.82], [x + r * 0.58, y + r * 0.16, d * 0.84], [x + r * 0.3, y + r * 0.18, d * 1.01], dim(hair, 0.5)) // eye
  const cap = on === 'helmet' ? metal : hair
  swell(b, [[x - r * 0.42, y - r * 0.62, r * 0.42, d * 0.84], [x - r * 0.34, y + r * 0.02, r * 0.66, d * 1.06], [x - r * 0.1, y + r * 0.62, r * 0.88, d * 1.08], [x - r * 0.06, y + r * 1.12, r * 0.4, d * 0.7]], cap, { cap: 'end' })
  if (on === 'wreath') for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.62, p = [x - r * 0.1 + sin(a) * r * 0.98, y + r * 0.48 + i * r * 0.05, cos(a) * d * 1.16], q = r * 0.3; b.quad([p[0] - q, p[1] - q * 0.7, p[2]], [p[0] + q * 0.7, p[1] - q * 0.4, p[2]], [p[0] + q * 1.2, p[1] + q * 0.7, p[2]], [p[0] - q * 0.6, p[1] + q * 0.6, p[2]], i % 2 ? leaf : dim(leaf, 0.75)) }
  if (on === 'helmet') swell(b, [[x - r * 0.95, y + r * 0.1, r * 0.2, d * 0.4], [x - r * 0.7, y + r * 1.05, r * 0.26, d * 0.55], [x + r * 0.05, y + r * 1.42, r * 0.26, d * 0.55], [x + r * 0.62, y + r * 1.08, r * 0.16, d * 0.4]], crest)
}
// An arm or a leg: from the first joint over the second to the third, [x, y, z] each, with a fist.
export function reliefArm(b, a, e, h, r, sleeve, skin) { if (b.level < 2) return; b.limb(a, e, r, r * 0.82, sleeve, 4, false); b.limb(e, h, r * 0.8, r * 0.6, skin, 4, false); b.at(h[0], h[1], h[2], () => b.lathe([[0, -r], [r * 1.05, 0], [0, r]], 4, skin)) }
// A man walking to +x, 1 tall, feet at the origin. dress: 'tunic', 'toga', 'bare' (cloak round the hips), 'long' (a woman's dress). arms: [[elbow, hand], ...] as [x, y, z] in heights; near arm first. back: flat and plain, for the row behind.
// ROOM FOR LEGS: a full stride reaches 0.22 heights before and behind, no deeper than 0.8 of `deep`. Keep 0.36 between two men of one row, or give a smaller `stride` (0.4 fits 0.24), or a leg sinks into the neighbour and leaves a stub.
export function reliefMan(b, { deep = 0.2, dress = 'tunic', cloth = STONE.ivory, over = cloth, skin = STONE.luna, arms = [], step = 1, stride = 1, back = false, head = {}, folds = 0.8 } = {}) {
  const d = deep, H = [0.045, 0.92, 0.074, d * 0.92]
  if (back) { swell(b, [[-0.01, 0, 0.12, d * 0.8], [0, 0.5, 0.085, d * 0.9], [0.01, 0.76, 0.115, d], [0.02, 0.83, 0.05, d * 0.7]], cloth, { n: 4, folds: 0.7, cap: false }); return reliefHead(b, ...H, { skin, ...head }) }
  if (b.level < 2) { swell(b, [[0, dress === 'tunic' ? 0.3 : 0, 0.14, d * 0.8], [0.01, 0.72, 0.13, d], [0.02, 0.83, 0.05, d * 0.7]], cloth); if (dress === 'tunic') for (const [x, X] of [[-0.03, -0.16], [0.05, 0.15]]) swell(b, [[X, 0, 0.03, d * 0.5], [x, 0.4, 0.05, d * 0.6]], skin, { cap: false }); return reliefHead(b, ...H, { skin, ...head }) }
  const long = dress === 'toga' || dress === 'long'
  if (!long) for (const [near, k] of [[1, step * stride], [0, -step * stride]]) {
    const q = near ? 1 : 0.8, f = 0.14 * k, c = near ? skin : dim(skin, 0.82), foot = f + (k > 0 ? 0 : -0.05), lift = k > 0 ? 0 : 0.03
    swell(b, [[foot, 0.03 + lift, 0.026, d * 0.6 * q], [(f + foot) / 2 + (k > 0 ? 0.03 : 0.02), 0.2, 0.042, d * 0.76 * q], [f * 0.62 + 0.035, 0.3, 0.036, d * 0.8 * q], [f * 0.2, 0.46, 0.062, d * 0.86 * q]], c, { n: 3, cap: false })
    b.box(foot + 0.03, lift, d * 0.32 * q, 0.13, 0.036, d * 0.62 * q, dim(c, 0.78), 'flrt')
  }
  const body = long ? [[0.0, 0.015, 0.17, d * 0.86], [0, 0.3, 0.135, d * 0.9], [0.005, 0.56, 0.11, d * 0.95]] : [[0.0, 0.31, 0.142, d * 0.95], [0, 0.5, 0.108, d * 0.9], [0.005, 0.56, 0.094, d * 0.88]]
  swell(b, body, dress === 'bare' ? over : cloth, { n: 6, folds, cap: long ? false : 'start' })
  swell(b, [[0.005, 0.56, long ? 0.11 : 0.094, d * 0.9], [0.015, 0.7, 0.128, d], [0.015, 0.785, 0.12, d * 0.9], [0.025, 0.835, 0.045, d * 0.7]], dress === 'bare' ? skin : cloth, { n: 4, folds: dress === 'bare' ? 1 : 0.88, cap: false })
  if (dress === 'tunic') swell(b, [[0, 0.538, 0.108, d * 0.985], [0.005, 0.582, 0.108, d * 0.99]], dim(over, 0.6), { cap: false }) // a belt right round, clear of the folds
  if (dress === 'toga') { b.limb([-0.12, 0.42, d * 0.7], [0.1, 0.8, d * 0.78], 0.045, 0.045, over, 4, false); b.limb([0.1, 0.8, d * 0.7], [0.13, 0.24, d * 0.6], 0.045, 0.06, dim(over, 0.9), 4, false) }
  if (dress === 'bare') b.limb([-0.12, 0.5, d * 0.7], [0.12, 0.55, d * 0.72], 0.045, 0.04, over, 4, false)
  arms.forEach(([e, h], i) => { const near = i === 0; reliefArm(b, [near ? -0.02 : 0.08, 0.765, d * (near ? 0.86 : 0.6)], e, h, near ? 0.042 : 0.036, dress === 'bare' ? skin : cloth, skin) })
  reliefHead(b, ...H, { skin, ...head })
}
// A horse walking to +x, 1 high at the shoulder, about 1.5 long. front: only head, neck, chest and forelegs, for the horses beyond it.
export function reliefHorse(b, { deep = 0.24, coat = STONE.ivory, mane = dim(coat, 0.7), strap = C.wine, front = false, step = 1 } = {}) {
  const d = deep, low = b.level < 2
  const leg = (x, k, q, hind) => { const c = q < 1 ? dim(coat, 0.8) : coat, f = 0.13 * k; swell(b, hind ? [[x + f - 0.03, 0, 0.045, d * 0.5 * q], [x + f - 0.05, 0.28, 0.036, d * 0.6 * q], [x + f * 0.4 - 0.05, 0.42, 0.055, d * 0.7 * q], [x, 0.7, 0.12, d * 0.9 * q]] : k > 0 ? [[x + 0.14, 0.2, 0.045, d * 0.5 * q], [x + 0.2, 0.46, 0.045, d * 0.7 * q], [x, 0.72, 0.09, d * 0.9 * q]] : [[x - 0.03, 0, 0.045, d * 0.5 * q], [x - 0.02, 0.36, 0.042, d * 0.7 * q], [x, 0.72, 0.09, d * 0.9 * q]], c, { n: 3, cap: false }) }
  leg(0.4, -step, 0.66); leg(0.4, step, 1)
  if (!front) { leg(-0.46, step, 0.66, true); leg(-0.46, -step, 1, true); swell(b, [[-0.66, 0.74, 0.12, d * 0.7], [-0.5, 0.79, 0.225, d], [-0.1, 0.76, 0.2, d * 0.98], [0.3, 0.79, 0.225, d], [0.52, 0.86, 0.13, d * 0.8]], coat, { n: 5, cap: false }); if (!low) swell(b, [[-0.66, 0.86, 0.05, d * 0.4], [-0.78, 0.6, 0.065, d * 0.4], [-0.8, 0.26, 0.03, d * 0.3]], mane, { n: 3, folds: 0.8 }) }
  else swell(b, [[0.2, 0.78, 0.2, d * 0.9], [0.42, 0.8, 0.2, d], [0.54, 0.84, 0.13, d * 0.8]], coat, { cap: false })
  swell(b, [[0.36, 0.88, 0.19, d * 0.9], [0.56, 1.14, 0.125, d * 0.8], [0.62, 1.36, 0.085, d * 0.7]], coat, { cap: false })
  swell(b, [[0.56, 1.42, 0.075, d * 0.66], [0.72, 1.3, 0.088, d * 0.74], [0.92, 1.1, 0.05, d * 0.56]], coat)
  if (low) return
  swell(b, [[0.24, 1.02, 0.045, d * 0.4], [0.43, 1.24, 0.05, d * 0.46], [0.53, 1.45, 0.04, d * 0.42]], mane, { n: 3, folds: 0.8 })
  b.tri([0.5, 1.44, d * 0.4], [0.57, 1.46, d * 0.56], [0.52, 1.56, d * 0.42], dim(coat, 0.85)); b.tri([0.56, 1.45, d * 0.6], [0.64, 1.43, d * 0.6], [0.6, 1.55, d * 0.5], coat); b.quad([0.68, 1.335, d * 0.73], [0.73, 1.3, d * 0.75], [0.755, 1.335, d * 0.72], [0.7, 1.37, d * 0.7], 0x4a2a1c)
  b.limb([0.8, 1.31, d * 0.62], [0.76, 1.17, d * 0.62], 0.016, 0.016, strap, 3, false); b.limb([0.27, 0.99, d * 0.86], [0.52, 0.72, d * 0.88], 0.022, 0.022, strap, 3, false)
}
// Feathers from a shoulder at the origin, spread to -x and up; long, about 1 from joint to tip.
export function reliefWing(b, color = STONE.ivory, { n = 6, d = 0.05, from = 1.75, to = 3.6 } = {}) {
  if (b.level < 2) n = 3
  for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / (n - 1), l = 1 - 0.09 * i, w = b.level < 2 ? 0.2 : 0.1, z = d * (1 + (n - i) * 0.5), P = (r, o) => [cos(a) * r * l - sin(a) * o, sin(a) * r * l + cos(a) * o]; const q = [[0.02, 0], [0.62, -w], [1, 0], [0.62, w]].map(([r, o]) => P(r, o)); b.quad([...q[0], z], [...q[1], z * 0.8], [...q[2], z * 0.7], [...q[3], z * 1.15], i % 2 ? color : dim(color, 0.84)) }
  swell(b, [[0, -0.05, 0.1, d * 5], [cos(from) * 0.42, sin(from) * 0.42, 0.07, d * 5]], dim(color, 0.94), { n: 3 })
}
// Victory for the corner over an arch: she flies in towards the keystone, one foot on a globe. Origin: the arch's centre at its spring; 1 = the outer radius of its face. This is the right-hand one; mirror it for the left.
// holds: 'banner' or 'wreath'.
export function spandrelVictory(b, { dress = STONE.luna, skin = STONE.ivory, wings = STONE.gilt, gold = STONE.gilt, cloth = C.red, leaf = 0x6f8a3c, holds = 'banner', deep = 0.085 } = {}) {
  const d = deep, low = b.level < 2
  b.at(0.72, 1.0, 0, () => reliefWing(b, wings, { d: 0.007, from: 1.2, to: -0.75, n: 7 }), 0, 0.38)
  b.at(0.6, 1.02, 0, () => reliefWing(b, wings, { d: 0.005, from: 1.9, to: 2.9, n: 3 }), 0, 0.23)
  swell(b, [[0.985, 0.47, 0.055, d * 0.4], [0.93, 0.62, 0.075, d * 0.5], [0.84, 0.76, 0.07, d * 0.5]], dim(dress, 0.86), { n: 4, folds: 0.74 }) // the hem blown back
  swell(b, [[0.955, 0.355, 0.018, d * 0.6], [0.9, 0.55, 0.028, d * 0.8]], skin, { n: 3 }) // leg, foot on the globe
  swell(b, [[0.935, 0.45, 0.052, d * 0.7], [0.885, 0.6, 0.062, d * 0.95], [0.8, 0.78, 0.066, d], [0.735, 0.86, 0.052, d * 0.9]], dress, { n: 5, folds: 0.78, cap: 'start' })
  swell(b, [[0.775, 0.805, 0.05, d * 0.86], [0.675, 0.965, 0.062, d], [0.645, 1.02, 0.05, d * 0.8], [0.63, 1.045, 0.022, d * 0.6]], dress, { n: 4, folds: 0.88, cap: false })
  if (low) swell(b, [[0.965, 0.29, 0.04, d], [0.965, 0.355, 0.04, d]], gold); else b.at(0.962, 0.322, d * 0.35, () => b.lathe([[0, -0.045], [0.04, -0.025], [0.045, 0.012], [0, 0.045]], 5, gold))
  b.at(0, 0, 0, () => b.at(0.605, 1.1, 0, () => reliefHead(b, 0, 0, 0.042, d * 0.95, { skin, hair: 0x8a5628 }), 0, [-1, 1, 1], 0, 0))
  reliefArm(b, [0.64, 1.01, d * 0.7], [0.53, 0.975, d], [0.42, 1.03, d], 0.02, skin, skin)
  if (holds === 'banner') {
    b.limb([0.78, 0.93, d * 0.95], [0.27, 1.105, d], 0.009, 0.009, gold, 3, false); reliefArm(b, [0.7, 0.98, d * 0.8], [0.74, 0.9, d], [0.7, 0.955, d * 1.05], 0.02, skin, skin)
    swell(b, [[0.4, 1.075, 0.012, d * 0.5], [0.33, 1.07, 0.085, d * 0.6], [0.25, 1.075, 0.1, d * 0.6]], cloth, { n: 4, folds: 0.76 })
  } else {
    reliefArm(b, [0.7, 0.98, d * 0.8], [0.76, 0.88, d], [0.81, 0.96, d], 0.02, skin, skin)
    const n = low ? 5 : 8; for (let i = 0; i < n; i++) { const a = (i * tau) / n, c = ((i + 1) * tau) / n, P = (t, r) => [0.38 + cos(t) * r, 1.055 + sin(t) * r, d * 0.9]; b.quad(P(a, 0.075), P(c, 0.075), P(c, 0.045), P(a, 0.045), i % 2 ? leaf : dim(leaf, 0.75)) }
  }
}
// A small procession along a frieze: `high` the frieze's height, walking to +u (or -u with flip). who: a list of 'toga', 'man', 'bull', 'shield', 'placard', 'litter' (a river god carried by three), repeated to fill the length. 20 to 40 triangles each; the middle version draws flat shapes, the far one nothing.
const LONG = { bull: 1.05, litter: 1.75 }
export function procession(b, map, u0, u1, v, high, who, { stone = STONE.luna, robe = STONE.ivory, skin = 0xd9a07a, gold = STONE.gilt, coat = STONE.luna, h = 0.02, flip = false, gap = 0.72, start = 0 } = {}) {
  if (!b.level) return
  const s = high * 0.92, list = []; let w = 0
  for (let i = start; ; i++) { const k = who[i % who.length], l = (LONG[k] || 0.48) * gap * s * 1.35; if (w + l > u1 - u0) break; list.push([k, w + l / 2]); w += l }
  const spare = (u1 - u0 - w) / max(1, list.length), low = b.level < 2
  list.forEach(([k, at], i) => { const u = at + spare * (i + 0.5), x = flip ? u1 - u : u0 + u; on(b, map, x, v, h, () => b.at(0, 0, 0, () => {
    const c = b.jit(k === 'toga' ? robe : k === 'bull' ? coat : i % 2 ? stone : robe, 0.05), man = (x, t = 1) => { if (low) return b.quad([x - 0.12, 0, 0.1], [x + 0.12, 0, 0.1], [x + 0.08, 0.95 * t, 0.1], [x - 0.08, 0.95 * t, 0.1], c); swell(b, [[x, k === 'toga' ? 0 : 0.28, 0.14, 0.17], [x, 0.72 * t, 0.13, 0.2], [x, 0.8 * t, 0.06, 0.12]], c, { n: 3, folds: 0.82, cap: false }); { const y = 0.8 * t, F = [x + 0.1, y, 0.13], G = [x + 0.1, y + 0.13, 0.13], E = [x + 0.02, y, 0.17], H = [x + 0.02, y + 0.14, 0.17], hair = 0x5a3420; b.quad(E, F, G, H, skin); b.quad([x - 0.07, y, 0.1], E, H, [x - 0.07, y + 0.14, 0.1], hair); b.quad(H, G, [x + 0.05, y + 0.2, 0.08], [x - 0.07, y + 0.14, 0.1], hair) } if (k !== 'toga') { for (const e of [-1, 1]) b.quad([x + e * 0.08 - 0.03, 0, 0.1], [x + e * 0.08 + 0.03, 0, 0.1], [x + e * 0.05 + 0.03, 0.32, 0.12], [x + e * 0.05 - 0.03, 0.32, 0.12], skin) } }
    if (k === 'bull') { if (low) return b.quad([-0.48, 0.05, 0.12], [0.42, 0.05, 0.12], [0.6, 0.8, 0.12], [-0.5, 0.72, 0.12], c); swell(b, [[-0.46, 0.5, 0.17, 0.2], [0, 0.5, 0.2, 0.24], [0.28, 0.58, 0.27, 0.26], [0.46, 0.7, 0.17, 0.2]], c, { n: 3, cap: false }); swell(b, [[0.42, 0.8, 0.12, 0.2], [0.66, 0.56, 0.075, 0.14]], c, { n: 3 }); for (const q of [-0.4, -0.26, 0.2, 0.36]) b.quad([q - 0.045, 0, 0.12], [q + 0.045, 0, 0.12], [q + 0.06, 0.36, 0.15], [q - 0.06, 0.36, 0.15], dim(c, 0.8)); b.quad([-0.12, 0.3, 0.25], [0.06, 0.3, 0.25], [0.06, 0.68, 0.23], [-0.12, 0.68, 0.23], C.red); b.tri([0.46, 0.86, 0.17], [0.53, 0.8, 0.17], [0.74, 1.04, 0.15], gold); b.tri([0.4, 0.8, 0.15], [0.48, 0.82, 0.15], [0.46, 1.06, 0.13], gold) }
    else if (k === 'litter') { for (const q of [-0.55, 0, 0.55]) man(q, 0.66); b.box(0, 0.6, 0.12, 1.5, 0.06, 0.24, C.wood, 'flrtd'); swell(b, [[-0.66, 0.72, 0.06, 0.14], [0, 0.76, 0.11, 0.18]], low ? skin : 0x3f8f94, { n: 3 }); swell(b, [[0, 0.76, 0.1, 0.17], [0.3, 0.88, 0.13, 0.18], [0.4, 0.96, 0.05, 0.12]], skin, { n: 3 }); swell(b, [[0.38, 0.95, 0.07, 0.14], [0.42, 1.12, 0.07, 0.14]], 0x6a4028, { n: 2 }) }
    else { man(0); if (k === 'shield') swell(b, [[0.12, 0.4, 0.02, 0.2], [0.12, 0.56, 0.14, 0.26], [0.12, 0.72, 0.02, 0.2]], gold, { n: 2 }); if (k === 'placard') { b.quad([0.12, 0.3, 0.2], [0.15, 0.3, 0.2], [0.15, 0.86, 0.2], [0.12, 0.86, 0.2], C.wood); b.quad([-0.04, 0.84, 0.2], [0.32, 0.84, 0.2], [0.32, 1.04, 0.2], [-0.04, 1.04, 0.2], gold) } }
  }, 0, [flip ? -s : s, s, s * 0.8])) })
}
// ---- Trajan's forum and basilica: Dacian prisoners, portrait shields.
// A Dacian nobleman or warrior taken prisoner, 1 tall, feet on y = 0, looking +z: long-sleeved belted tunic, trousers, fringed cloak pinned on the right shoulder, beard, wrists crossed in front. Shown upright and grave.
// cap: the soft cap of the nobles, or bare head and long hair; left: which wrist lies on top; turn: of the head; open: he stands before a wall, so his back is left out. About 370 triangles, 190 with fine < 1 (for rows seen from below).
export function dacian(b, { stone = STONE.luna, tunic = STONE.ivory, cloak = STONE.pavonazzetto, trousers = tunic, hair = dim(stone, 0.6), cap = true, left = true, turn = 0, open = true, fine = 1, head = 1 } = {}) { // head: larger than life, for statues high up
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
    b.at(0, -0.045, 0.026, () => b.lathe([[0.012, -0.068], [0.044, -0.025], [0.05, 0.028]], low ? 4 : 5, hair, -1.45, 1.45)); if (!low) b.box(0, -0.006, 0.058, 0.016, 0.03, 0.02, stone, 'flrd'); else for (const s of [-1, 1]) b.quad([s * 0.02 - 0.011, 0.006, 0.053], [s * 0.02 + 0.011, 0.006, 0.053], [s * 0.02 + 0.011, 0.018, 0.052], [s * 0.02 - 0.011, 0.018, 0.052], dim(hair, 0.6)) // beard, nose
    if (!low) for (const s of [-1, 1]) b.box(s * 0.021, 0.013, 0.05, 0.019, 0.009, 0.012, dim(hair, 0.6), 'f')
    if (cap && low) b.lathe([[0.062, 0.018, 0.75], [0.058, 0.062], [0, 0.112]], 5, cloak)
    else if (cap) { b.lathe([[0.06, 0.018, 0.75], [0.061, 0.045], [0.043, 0.078]], 6, cloak); b.blob(0, 0.082, 0.02, 0.036, 0.024, 0.04, cloak, 5) } // its top falls forward
    else b.lathe([[0.06, 0.02, 0.8], [0.054, 0.052], [0, 0.076]], low ? 5 : 6, hair)
    for (const s of [-1, 1]) b.limb([s * 0.05, 0.02, -0.012], [s * 0.066, -0.085, 0], 0.022, 0.03, hair, 3, !low) // long hair to the shoulders
  }, turn, head, 0.1)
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
    b.at(0, 0.86, 0.1, () => { if (low) { b.lathe([[0, -0.28], [0.17, -0.17], [0.22, 0.04], [0.14, 0.24]], 5, stone, -pi / 2, pi / 2); for (const s of [-1, 1]) b.quad([s * 0.08 - 0.04, 0.03, 0.215], [s * 0.08 + 0.04, 0.03, 0.215], [s * 0.08 + 0.04, 0.075, 0.21], [s * 0.08 - 0.04, 0.075, 0.21], dim(hair, 0.6)) } else { b.blob(0, 0, 0, 0.21, 0.28, 0.22, stone, 7); b.box(0, -0.04, 0.21, 0.07, 0.12, 0.07, stone, 'flrd'); for (const s of [-1, 1]) b.box(s * 0.085, 0.05, 0.19, 0.08, 0.035, 0.05, dim(hair, 0.6), 'f'); b.box(0, -0.14, 0.18, 0.1, 0.022, 0.05, dim(hair, 0.7), 'f') }
      if (who === 'lady') { b.lathe([[0.25, 0.0, 0.8], [0.26, 0.16], [0.16, 0.36], [0, 0.4]].filter((p, i) => !low || i !== 2), low ? 5 : 6, hair, -pi / 2 - 0.4, pi / 2 + 0.4); b.box(0, 0.16, 0.14, 0.4, 0.13, 0.12, hair, 'flrt') } // the high front of curls ladies wore then
      else if (who === 'elder') for (const s of [-1, 1]) b.blob(s * 0.18, 0.04, 0.02, 0.06, 0.12, 0.12, hair, 5)
      else { b.lathe([[0.235, 0.04, 0.8], [0.22, 0.2], [0, 0.31]], low ? 5 : 6, hair, -pi / 2 - 0.4, pi / 2 + 0.4); b.box(0, 0.1, 0.19, 0.3, 0.075, 0.06, hair, 'fd') } })
  })
}
// One more letter for `letters`: the Y of TYRANNO.
LETTERS.Y = [0.76, [[0.04, 1, 0.38, 0.46], [0.38, 0.46, 0.72, 1], [0.38, 0, 0.38, 0.46]]]
// The same letters lying flat on their ground, one face a stroke: a third lighter, for long texts high up. Middle and far as `letters`.
export function flatLetters(b, map, text, u, v, high, wide, { color = STONE.gilt, h = 0.03, thick = 0.13 } = {}) {
  if (b.level < 2) return letters(b, map, text, u, v, high, wide, { color, h })
  const L = [...text].map((c) => LETTERS[c]), space = (wide - L.reduce((s, l) => s + l[0], 0) * high) / max(1, L.length - 1), t = (thick * high) / 2
  let x = u - wide / 2
  for (const [w, strokes] of L) {
    for (const [p, q, r, s] of strokes) { const l = hypot(r - p, s - q) || 1, X = (-(s - q) / l) * t, Y = ((r - p) / l) * t, g = strokes.length > 4 && l < 0.4 ? 0.3 : 0, a = [x + p * high - Y * g, v + q * high + X * g], c = [x + r * high + Y * g, v + s * high - X * g]; b.quad(map(a[0] - X, a[1] - Y, h), map(c[0] - X, c[1] - Y, h), map(c[0] + X, c[1] + Y, h), map(a[0] + X, a[1] + Y, h), color) }
    x += w * high + space
  }
}
// ---- small monuments of the Forum: ships' beaks, a standing horse, a man on horseback, a pedestal.
const taper = (b, z0, [w0, h0, y0 = 0], z1, [w1, h1, y1 = 0], color, front = true) => { // a four-sided block along +z, from one end's size to the other's
  const p = (z, w, h, y) => [[-w / 2, y - h / 2, z], [w / 2, y - h / 2, z], [w / 2, y + h / 2, z], [-w / 2, y + h / 2, z]], A = p(z0, w0, h0, y0), B = p(z1, w1, h1, y1)
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.quad(A[i], A[j], B[j], B[i], i === 0 ? dim(color, 0.62) : i === 2 ? color : dim(color, 0.86)) }
  if (front) b.quad(...B, color)
}
// A warship's bronze ram, `long` from the wall it hangs on, looking +z, the middle of its foot at the origin: a hollow casting over the timbers, three broad blades one above the other, and a small boar's snout over it. About 90 triangles, middle 34, far 8.
export function beak(b, long = 0.7, { metal = STONE.bronze, edge = STONE.gilt, wood = C.wood } = {}) {
  const L = long, dark = dim(metal, 0.6)
  if (!b.level) { b.quad([-0.21, 0.28, 0], [-0.15, 0.17, L], [0.15, 0.17, L], [0.21, 0.28, 0], metal); b.quad([-0.15, -0.17, L], [0.15, -0.17, L], [0.15, 0.17, L], [-0.15, 0.17, L], edge); for (const s of [-1, 1]) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * 0.15, -0.17, L], [s * 0.21, -0.28, 0], [s * 0.21, 0.28, 0], [s * 0.15, 0.17, L]]), dim(metal, 0.86)); return }
  taper(b, 0, [0.4, 0.56], L * 0.2, [0.36, 0.5], wood, false); taper(b, L * 0.2, [0.42, 0.56], L * 0.72, [0.17, 0.4], metal)
  for (const y of [-0.16, 0, 0.16]) taper(b, L * 0.5, [0.24, 0.05, y], L * (y ? 0.94 : 1), [0.38, 0.055, y], y ? metal : edge)
  if (b.level < 2) return
  taper(b, L * 0.17, [0.47, 0.61], L * 0.25, [0.46, 0.6], edge); b.box(0, -0.17, L * 0.83, 0.05, 0.34, L * 0.24, dark, 'flr') // the band round its mouth, the upright that ties the blades
  taper(b, L * 0.12, [0.2, 0.17, 0.37], L * 0.5, [0.15, 0.13, 0.4], metal); taper(b, L * 0.5, [0.17, 0.15, 0.4], L * 0.6, [0.12, 0.1, 0.39], edge)
  for (const s of [-1, 1]) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * 0.215, 0.1, L * 0.26], [s * 0.15, 0.05, L * 0.5], [s * 0.15, 0.13, L * 0.5], [s * 0.215, 0.2, L * 0.26]]), edge)
}
// A horse, 1 at the shoulder, looking +z, standing on y = 0. head: 'up' or 'drink' (bent to the water); lift: 1 or -1, which foreleg is raised, 0 none. cloth: a saddle cloth, or null. About 230 triangles, middle 110, far 24.
export function horse(b, { coat = STONE.gilt, mane = dim(coat, 0.72), strap = dim(coat, 0.6), head = 'up', lift = 1, cloth = null } = {}) {
  const L = b.level, n = L === 2 ? 8 : 5, q = L === 2 ? 5 : 3, low = head === 'drink'
  if (!L) { b.box(0, 0.55, 0, 0.42, 0.46, 1.15, coat, 'fblrtd'); for (const z of [0.42, -0.45]) b.box(0, 0, z, 0.34, 0.55, 0.13, mane, 'fb'); b.limb([0, 0.85, 0.45], low ? [0, 0.42, 1.0] : [0, 1.35, 0.72], 0.2, 0.12, coat, 3); return }
  b.at(0, 0.77, 0, () => b.lathe([[0, -0.62], [0.16, -0.58], [0.225, -0.38], [0.19, -0.04], [0.22, 0.32], [0.15, 0.5], [0, 0.57]], n, coat), 0, 1, pi / 2)
  const poll = low ? [0, 0.66, 0.96] : [0, 1.36, 0.67], brow = low ? [0, 0.6, 0.98] : [0, 1.37, 0.63], mid = low ? [0, 0.36, 1.06] : [0, 1.24, 0.87], nose = low ? [0, 0.22, 1.1] : [0, 1.14, 1.0], neck = low ? [0, 0.86, 0.72] : [0, 1.16, 0.58]
  b.limb([0, 0.84, 0.36], neck, 0.185, 0.125, coat, n - 1, false); b.limb(neck, poll, 0.125, 0.09, coat, n - 1); b.limb(brow, mid, 0.098, 0.066, coat, q + 1); b.limb(mid, nose, 0.066, 0.052, coat, q + 1)
  b.both(() => { const a = [0, 1.02, 0.2], m = low ? [0, 1.02, 0.7] : [0, 1.3, 0.44], e = low ? [0, 0.8, 1.0] : [0, 1.5, 0.6], in1 = [0, 0.9, 0.34]; b.quad(in1, neck, m, a, mane); b.quad(neck, poll, e, m, dim(mane, 1.1)) })
  for (const s of [-1, 1]) {
    if (L === 2) { const e = low ? [[0.045, 0.7, 0.93], [0.07, 0.76, 0.86]] : [[0.045, 1.42, 0.63], [0.06, 1.55, 0.63]]; b.limb([s * e[0][0], e[0][1], e[0][2]], [s * e[1][0], e[1][1], e[1][2]], 0.032, 0.004, coat, 3); const y = low ? [0.5, 1.04] : [1.31, 0.74]; b.box(s * 0.082, y[0], y[1], 0.02, 0.035, 0.045, 0x3a241c, 'fblrt') }
    const up = s === lift ? 1 : 0, k = s * lift > 0 ? -0.07 : 0.05
    b.limb([s * 0.12, 0.74, 0.36], [s * 0.12, 0.42 + up * 0.12, 0.39 + up * 0.2], 0.085, 0.052, coat, q, false); b.limb([s * 0.12, 0.42 + up * 0.12, 0.39 + up * 0.2], [s * 0.12, 0.05 + up * 0.22, 0.37 + up * 0.12], 0.046, 0.034, coat, q, false); b.at(s * 0.12, up * 0.2, 0.38 + up * 0.12, () => b.lathe([[0.06, 0], [0.04, 0.07]], q, mane))
    b.limb([s * 0.12, 0.76, -0.42], [s * 0.125, 0.42, -0.5 + k], 0.12, 0.058, coat, q, false); b.limb([s * 0.125, 0.42, -0.5 + k], [s * 0.125, 0.05, -0.47 + k], 0.05, 0.036, coat, q, false); b.at(s * 0.125, 0, -0.46 + k, () => b.lathe([[0.06, 0], [0.042, 0.07]], q, mane))
  }
  b.limb([0, 0.9, -0.56], [0, 0.68, -0.72], 0.05, 0.075, mane, q, false); b.limb([0, 0.68, -0.72], [0, 0.24, -0.68], 0.075, 0.02, mane, q, false)
  if (cloth) b.both(() => { for (const s of [-1, 1]) { b.quad([0, 0.995, -0.26], [0, 0.995, 0.16], [s * 0.19, 0.93, 0.16], [s * 0.19, 0.92, -0.26], cloth); b.quad([s * 0.19, 0.93, 0.16], [s * 0.19, 0.92, -0.26], [s * 0.245, 0.62, -0.24], [s * 0.235, 0.62, 0.14], cloth) } })
  if (L === 2) { const r = low ? [[0, 0.98, 0.42], [0.075, 0.38, 1.07]] : [[0, 1.0, 0.2], [0.075, 1.22, 0.9]]; for (const s of [-1, 1]) b.limb([s * 0.2, r[0][1], r[0][2]], [s * r[1][0], r[1][1], r[1][2]], 0.012, 0.012, strap, 3, false) }
}
// A man for that horse's back, 1 tall from sole to crown if he stood; put his origin 0.5 above the horse's feet at the same scale. dress: 'armour' or 'toga'; arm: 'up' (raised to the crowd) or 'rein'. About 170 triangles.
export function rider(b, { metal = STONE.gilt, cloak = dim(metal, 0.75), flesh = metal, hair = dim(metal, 0.6), dress = 'armour', arm = 'up' } = {}) {
  const L = b.level, q = L === 2 ? 5 : 3
  if (!L) { b.box(0, 0.46, 0, 0.3, 0.38, 0.2, metal, 'fblr'); b.box(0, 0.84, 0, 0.12, 0.16, 0.14, flesh, 'fblrt'); if (arm === 'up') b.limb([-0.14, 0.74, 0.02], [-0.3, 0.9, 0.2], 0.05, 0.04, flesh, 3); return }
  for (const s of [-1, 1]) { b.limb([s * 0.06, 0.5, 0], [s * 0.2, 0.42, 0.17], 0.078, 0.056, dress === 'toga' ? cloak : flesh, q, false); b.limb([s * 0.2, 0.42, 0.17], [s * 0.225, 0.17, 0.1], 0.05, 0.035, flesh, q, false); b.box(s * 0.225, 0.11, 0.13, 0.055, 0.06, 0.15, metal, 'fblrtd') }
  b.at(0, 0, 0, () => { b.lathe([[0.15, 0.44, 0.7], [0.105, 0.57], [0.138, 0.72], [0.115, 0.79], [0.04, 0.835]], L === 2 ? 8 : 5, [cloak, metal, metal, metal]) }, 0, [1, 1, 0.76])
  b.limb([0, 0.82, 0], [0, 0.88, 0.005], 0.036, 0.034, flesh, q, false); b.blob(0, 0.935, 0.01, 0.05, 0.064, 0.056, flesh, L === 2 ? 8 : 5); b.at(0, 0.95, -0.006, () => b.lathe([[0.058, -0.035, 0.8], [0.06, 0.01], [0, 0.062]], L === 2 ? 7 : 4, hair))
  if (L === 2) b.box(0, 0.92, 0.06, 0.014, 0.03, 0.02, flesh, 'flrd')
  if (arm === 'up') { b.limb([-0.12, 0.765, 0], [-0.235, 0.67, 0.09], 0.046, 0.037, flesh, q, false); b.limb([-0.235, 0.67, 0.09], [-0.28, 0.87, 0.2], 0.035, 0.026, flesh, q) } else { b.limb([-0.12, 0.765, 0], [-0.17, 0.62, 0.05], 0.046, 0.037, flesh, q, false); b.limb([-0.17, 0.62, 0.05], [-0.06, 0.57, 0.2], 0.035, 0.026, flesh, q) }
  b.limb([0.12, 0.765, 0], [0.17, 0.62, 0.05], 0.046, 0.037, flesh, q, false); b.limb([0.17, 0.62, 0.05], [0.06, 0.57, 0.2], 0.035, 0.026, flesh, q)
  b.both(() => { const t = [[-0.12, 0.8, 0.02], [-0.05, 0.815, -0.07], [0.06, 0.815, -0.07], [0.13, 0.79, 0]], w = [[-0.22, 0.42, -0.2], [-0.07, 0.36, -0.29], [0.08, 0.36, -0.29], [0.21, 0.42, -0.18]]; for (let i = 0; i < 3; i++) b.quad(w[i], w[i + 1], t[i + 1], t[i], i % 2 ? dim(cloak, 0.8) : cloak) }); b.limb([-0.11, 0.8, 0.05], [0.12, 0.795, 0.05], 0.03, 0.03, cloak, q, false)
}
// A moulded block for a statue, w by d, h high. panel: a colour for a sunk field on the front and the sides.
export function pedestal(b, w, h, d = w, { stone = STONE.ivory, trim = STONE.luna, panel = null, foot = 0.14, crown = 0.12 } = {}) {
  if (!b.level) return b.box(0, 0, 0, w, h, d, stone, 'fblrt')
  const t = 0.07; b.box(0, 0, 0, w, foot, d, trim, 'fblrt'); b.box(0, foot, 0, w - 2 * t, h - foot - crown, d - 2 * t, stone, 'fblr'); b.box(0, h - crown, 0, w, crown, d, trim, 'fblrtd')
  if (panel && b.level === 2) for (const [m, l] of [[faceTo(0, d / 2 - t), w / 2 - t], [faceTo(w / 2 - t, 0, pi / 2), d / 2 - t], [faceTo(t - w / 2, 0, -pi / 2), d / 2 - t]]) pane(b, m, 0.09 - l, l - 0.09, foot + 0.08, h - crown - 0.08, 0.025, panel)
}
// One of the city's people, as tall as the game's own (2 m): for somebody at work who belongs to a building. long: a woman's or an old man's dress; cloak, staff, sit (on something 0.46 high), board (reads a tablet), carry: a function drawn in both hands, its origin before the chest; load: drawn on the head, one arm up to it.
// About 230 triangles, middle 130, far 20.
export function person(b, { long = false, tunic = 0xc9a070, cloak = null, skin = 0xbc754f, hair = 0x2a1610, belt = 0x5a3322, bun = false, staff = false, sit = false, board = false, carry = null, load = null } = {}) {
  const L = b.level, n = L === 2 ? 8 : 5, q = L === 2 ? 5 : 3, S = [1, -1]
  if (!L) { b.box(0, sit ? 0.4 : 0, 0, 0.72, sit ? 1.05 : 1.5, 0.42, tunic, 'fblrt'); b.box(0, sit ? 1.45 : 1.5, 0, 0.5, 0.46, 0.42, skin, 'fblrt'); if (load) b.lathe([[0.2, 1.96], [0.1, 2.45]], 4, C.brick); return }
  const y = sit ? -0.08 : 0
  if (sit) for (const s of S) { b.limb([s * 0.15, 0.56, 0], [s * 0.17, 0.55, 0.46], 0.13, 0.11, tunic, q); b.limb([s * 0.17, 0.5, 0.46], [s * 0.17, 0.05, 0.48], long ? 0.12 : 0.08, long ? 0.13 : 0.06, long ? tunic : skin, q) } else if (!long) for (const s of S) b.limb([s * 0.16, 0.62, 0], [s * 0.17, 0.08, 0.02], 0.1, 0.075, skin, q, false)
  for (const s of S) b.box(s * 0.17, 0, sit ? 0.55 : long ? 0.28 : 0.09, 0.17, 0.1, long && !sit ? 0.28 : 0.38, 0x5a3322, 'fblrt')
  b.at(0, y, 0, () => {
    b.lathe(sit ? [[0.3, 0.52, 0.7], [0.33, 0.8], [0.38, 1.25], [0.27, 1.5], [0, 1.55]] : long ? [[0.4, 0.03, 0.65], [0.32, 0.85], [0.38, 1.25], [0.27, 1.5], [0, 1.55]] : [[0.4, 0.5, 0.65], [0.33, 0.9], [0.39, 1.25], [0.27, 1.5], [0, 1.55]], n, tunic, 0, tau, pi / 8); b.lathe([[0.36, 0.88], [0.36, 0.96]], n, belt, 0, tau, pi / 8)
    if (cloak) { b.at(0, 0, -0.02, () => b.both(() => { const c = [[-0.42, 1.42], [-0.2, 1.52], [0.2, 1.52], [0.42, 1.42]]; for (let i = 0; i < 3; i++) b.quad([c[i][0] * 1.15, 0.5, -0.36], [c[i + 1][0] * 1.15, 0.5, -0.36], [c[i + 1][0], c[i + 1][1], -0.2], [c[i][0], c[i][1], -0.2], i % 2 ? dim(cloak, 0.85) : cloak) })); b.limb([-0.34, 1.42, 0.05], [0.3, 1.46, 0.12], 0.1, 0.09, cloak, q, false) }
    b.box(0, 1.52, 0.01, 0.48, 0.44, 0.42, skin, 'fblr'); b.box(0, 1.78, 0, 0.52, 0.19, 0.47, hair, 'fblrt'); b.box(0, 1.52, -0.13, 0.52, 0.34, 0.22, hair, 'blrd'); if (bun) b.blob(0, 1.78, -0.28, 0.14, 0.13, 0.12, hair, q + 1); if (L === 2) for (const s of S) b.box(s * 0.11, 1.68, 0.22, 0.06, 0.08, 0.01, hair, 'f')
    const down = (s) => b.limb([s * 0.38, 1.36, 0], [s * 0.44, 0.9, 0.12], 0.1, 0.075, skin, q)
    if (load) { b.limb([0.38, 1.38, 0.02], [0.52, 1.72, 0.06], 0.09, 0.075, skin, q, false); b.limb([0.52, 1.72, 0.06], [0.24, 2.14, 0.04], 0.072, 0.06, skin, q); down(-1); b.at(0, 1.96, 0, load) }
    else if (carry || board) { for (const s of S) b.limb([s * 0.38, 1.36, 0.02], [s * 0.22, 1.02, 0.36], 0.09, 0.07, skin, q); if (carry) b.at(0, 1.0, 0.4, carry); else b.at(0, 1.02, 0.42, () => { b.box(0, 0, 0, 0.42, 0.04, 0.32, 0xb07a4a, 'fblrt'); slab(b, -0.17, 0.17, -0.12, 0.12, 0.045, 0x4a2e26) }, 0, 1, 0.5) }
    else if (staff) { b.limb([-0.38, 1.36, 0.02], [-0.5, 1.12, 0.3], 0.1, 0.075, skin, q); b.limb([-0.5, -y, 0.32], [-0.5, 2.3, 0.32], 0.035, 0.035, C.wood, q); down(1) }
    else { down(1); down(-1) }
  })
}
// A banker's or money changer's table, w wide, d deep, h high, its front to +z. what: 'coins' (heaps of coins, scales), 'books' (wax tablets and a purse), 'shut' (a cloth over it all). cloth: the hanging in front.
export function moneyTable(b, { w = 1.5, d = 0.75, h = 0.95, what = 'coins', cloth = 0x2f6a72, wood = 0x7d452a } = {}) {
  const L = b.level, T = d / 2, shut = what === 'shut', low = shut ? 0.25 : h - 0.46
  if (!L) { b.box(0, h - 0.4, 0, w, 0.4, d, cloth, 'fblrt'); b.box(0, 0, 0, w * 0.8, h - 0.4, d * 0.6, dim(wood, 0.6), 'fblr'); return }
  if (!shut) b.box(0, h - 0.08, 0, w, 0.08, d, wood, 'fblrt')
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.limb([x * (w / 2 - 0.12), 0, z * (T - 0.08)], [x * (w / 2 - 0.2), h - 0.08, z * (T - 0.12)], 0.05, 0.04, dim(wood, 0.85), 4, false)
  const hang = (m, l, n) => { for (let i = 0; i < n; i++) { const U = (k) => -l + (2 * l * k) / n, o = (k) => 0.02 + (k % 2) * 0.035, v = (k) => low - (k % 2) * 0.04, q = [m(U(i), v(i), o(i)), m(U(i + 1), v(i + 1), o(i + 1)), m(U(i + 1), h + 0.005, 0.01), m(U(i), h + 0.005, 0.01)]; b.both(() => b.quad(...q, dim(cloth, i % 2 ? 1 : 0.86))) } }
  hang(faceTo(0, T), w / 2, L === 2 ? 6 : 3)
  if (shut) { hang(faceTo(0, -T, pi), w / 2, 4); for (const s of [-1, 1]) hang(faceTo((s * w) / 2, 0, (s * pi) / 2), T, 2); b.quad([-w / 2, h + 0.01, T], [w / 2, h + 0.01, T], [w / 2, h + 0.01, -T], [-w / 2, h + 0.01, -T], cloth); return }
  if (L < 2) return
  const at = (x, z, fn) => b.at(x * w, h, z * d, fn), S = [-1, 1]
  if (what === 'books') { for (const [x, z, a] of [[-0.3, 0.1, 0.2], [-0.27, 0.12, -0.15], [0.02, 0.05, 0.1]]) b.at(x * w, h + (a < 0 ? 0.05 : 0), z * d, () => { b.box(0, 0, 0, 0.36, 0.045, 0.28, 0xb07a4a, 'fblrt'); if (a < 0.2) slab(b, -0.14, 0.14, -0.1, 0.1, 0.05, 0x4a2e26) }, a); at(0.32, 0.08, () => b.lathe([[0.1, 0], [0.14, 0.09], [0.05, 0.2], [0.09, 0.26]], 7, 0x8f4a30)); return }
  for (const [x, z, n, c] of [[-0.38, 0.16, 5, STONE.gilt], [-0.28, 0.02, 3, 0xcfd2cc], [-0.32, 0.3, 4, 0xcfd2cc], [-0.2, 0.22, 2, 0x8a5a2c]]) at(x, z, () => b.lathe([[0.06, 0], [0.06, 0.028 * n], [0, 0.028 * n]], 6, c))
  at(0.24, 0, () => { const c = 0x8a5a2c; b.lathe([[0.13, 0], [0.12, 0.03], [0.022, 0.06], [0.018, 0.62], [0, 0.66]], 6, c); b.limb([-0.32, 0.57, 0], [0.32, 0.61, 0], 0.014, 0.014, c, 3); for (const s of S) { const y = 0.59 + s * 0.02; b.both(() => { for (const k of S) b.quad([s * 0.32 - 0.006, y, 0], [s * 0.32 + 0.006, y, 0], [s * 0.32 + k * 0.1 + 0.006, y - 0.3, 0], [s * 0.32 + k * 0.1 - 0.006, y - 0.3, 0], c); b.at(s * 0.32, y - 0.33, 0, () => b.lathe([[0, 0], [0.12, 0.05]], 7, 0xc98a3e)) }) } })
}
// A stone lion lying down, 1 long, looking to +z, forepaws out: about 110 triangles near.
export function lyingLion(b, { stone = STONE.travertine, mane = dim(stone, 0.86) } = {}) {
  if (!b.level) { b.box(0, 0, -0.12, 0.34, 0.3, 0.76, stone, 'fblrt'); b.box(0, 0.12, 0.26, 0.34, 0.42, 0.28, mane, 'fblrt'); return }
  const n = b.level === 2 ? 8 : 5
  b.blob(0, 0.18, -0.14, 0.2, 0.2, 0.38, stone, n); b.box(0, 0, -0.1, 0.34, 0.12, 0.7, stone, 'fblr'); b.box(0, 0.05, 0.14, 0.3, 0.32, 0.22, stone, 'fblr')
  b.blob(0, 0.4, 0.2, 0.2, 0.22, 0.17, mane, n); b.box(0, 0.33, 0.33, 0.17, 0.17, 0.13, stone, 'fblrt'); b.box(0, 0.31, 0.41, 0.12, 0.09, 0.08, dim(stone, 1.04), 'flrt')
  for (const s of [-1, 1]) { b.box(s * 0.13, 0, 0.32, 0.09, 0.08, 0.36, stone, 'flrt'); b.blob(s * 0.17, 0.13, -0.3, 0.07, 0.13, 0.15, stone, 5); b.box(s * 0.2, 0, -0.2, 0.08, 0.07, 0.24, stone, 'flrt'); if (b.level === 2) { b.box(s * 0.05, 0.42, 0.39, 0.03, 0.03, 0.015, 0x3a2a22, 'f'); b.blob(s * 0.12, 0.54, 0.24, 0.04, 0.05, 0.03, stone, 4) } }
}
// An ox, cow or bull, about 1.45 high at the shoulder and 2.4 long, looking to +x: about 230 triangles near, 70 further off, 25 far. calf: no horns, short face. bull: heavy in front, with hump, thick neck and dewlap. wreath: a garland round its neck. pillar: for a cast one, what carries its belly.
export function ox(b, { coat = 0xe6dcc8, light = coat, horn = 0xe8d3a0, muzzle = 0x5a4035, dark = dim(coat, 0.72), calf = false, bull = false, wreath = null, pillar = false } = {}) {
  const L = b.level, S = [1, -1], N = L === 2, f = bull ? 1 : 0, hx = bull ? 0.92 : 1.0, hy = bull ? 1.3 : 1.4 // the head hangs from here
  if (pillar) b.box(-0.12, 0, 0, 0.42, 0.75, 0.26, dark, 'fblr')
  if (!L) {
    b.box(-0.4, 0.62, 0, 1.0, 0.72, 0.56, coat, 'fblt'); b.box(0.42, 0.55, 0, 0.75, bull ? 1.12 : 0.88, bull ? 0.8 : 0.62, coat, 'fblrt'); b.box(1.02, bull ? 0.88 : 0.98, 0, 0.5, 0.5, 0.42, light, 'fbrt'); b.box(-0.05, 0, 0, 1.4, 0.62, 0.36, dark, 'fb')
    if (!calf) for (const e of S) b.both(() => b.tri([hx, hy + 0.02, e * 0.18], [hx + 0.02, hy + 0.2, e * 0.2], [hx + 0.16, hy + 0.5, e * 0.62], horn))
    return
  }
  if (N) {
    b.at(0, 1.03, 0, () => b.lathe(bull ? [[0, -0.94], [0.3, -0.86], [0.37, -0.5], [0.38, -0.1], [0.49, 0.42], [0.36, 0.78], [0, 0.88]] : [[0, -1.02], [0.3, -0.94], [0.38, -0.55], [0.4, 0], [0.43, 0.5], [0.3, 0.86], [0, 0.94]], 8, coat), 0, [1, 1, 0.8], 0, -pi / 2) // the barrel
    if (bull) { b.blob(0.42, 1.42, 0, 0.44, 0.3, 0.27, light, 8); b.limb([0.4, 1.3, 0], [0.98, 1.24, 0], 0.43, 0.28, coat, 7, false); b.blob(0.6, 0.88, 0, 0.27, 0.36, 0.3, coat, 7); b.both(() => { b.quad([0.62, 0.55, 0], [0.84, 0.66, 0], [1.12, 1.02, 0], [0.7, 1.1, 0], dark) }) } // hump, neck, chest, dewlap
    else { b.limb([0.5, 1.26, 0], [1.02, 1.34, 0], 0.34, 0.22, coat, 6, false); b.both(() => b.quad([0.6, 0.74, 0], [0.8, 0.8, 0], [1.12, 1.14, 0], [0.7, 1.1, 0], dark)) }
    // a short head, broad in the forehead and in the muzzle
    b.at(hx, hy, 0, () => { b.at(0, 0, 0, () => { b.lathe([[0, -0.16], [0.21, -0.1], [0.23, 0.06], [0.17, 0.26], [0.13, calf ? 0.32 : 0.4]], 6, [light, light, coat, coat], 0, tau, pi / 6) }, 0, [1.0, 1, 1.15], 0, -2.3); b.blob(calf ? 0.24 : 0.31, calf ? -0.23 : -0.29, 0, 0.12, 0.11, 0.17, muzzle, 7) })
    for (const e of S) { b.limb([hx - 0.02, hy + 0.05, e * 0.2], [hx - 0.1, hy - 0.02, e * 0.46], 0.075, 0.03, dark, 4, false); b.box(hx + 0.14, hy - 0.08, e * 0.215, 0.07, 0.06, 0.035, 0x1d1210, 'fbr') }
  } else {
    b.box(-0.42, 0.66, 0, 1.05, 0.76, 0.6, coat, 'fblrtd'); b.box(0.42, 0.55, 0, 0.8, bull ? 1.12 : 0.92, bull ? 0.78 : 0.64, coat, 'fblrtd'); b.box(1.0, bull ? 0.96 : 1.04, 0, 0.42, 0.46, 0.42, light, 'fbrtd'); b.box(1.24, bull ? 0.9 : 0.98, 0, 0.14, 0.26, 0.34, muzzle, 'fbrtd')
  }
  for (const e of S) {
    for (const x of bull ? [-0.66, 0.48] : [-0.72, 0.52]) if (N) { b.limb([x, 0.92, e * 0.2], [x + 0.05, 0.45, e * 0.21], bull ? 0.21 : 0.17, 0.09, coat, 5, false); b.limb([x + 0.05, 0.45, e * 0.21], [x, 0.1, e * 0.21], 0.085, 0.07, coat, 4, false); b.box(x + 0.02, 0, e * 0.21, 0.19, 0.12, 0.16, muzzle, 'fblr') } else b.box(x, 0, e * 0.2, 0.19, 0.7, 0.17, coat, 'fblr')
    if (!calf) { const k = N ? 5 : 3, g = 1 + 0.25 * f, P = [[hx - 0.03, hy + 0.12, 0.17], [hx + 0.02, hy + 0.2, 0.44 * g], [hx + 0.14, hy + 0.38, 0.56 * g], [hx + 0.16, hy + 0.58, 0.5 * g]].map(([x, y, z]) => [x, y, e * z]); b.limb(P[0], P[1], 0.075, 0.062, horn, k, false); b.limb(P[1], P[2], 0.062, 0.04, horn, k, false); b.limb(P[2], P[3], 0.04, 0.005, horn, k, false) } // out from the sides of the head, then up
  }
  if (N) { const x = bull ? -0.9 : -0.98; b.limb([x, 1.22, 0], [x - 0.12, 0.62, 0.05], 0.045, 0.03, dark, 4, false); b.blob(x - 0.12, 0.52, 0.05, 0.06, 0.13, 0.06, muzzle, 5) }
  if (wreath && N) for (let i = 0; i < 9; i++) { const a = (i * tau) / 9; b.blob(0.78 - cos(a) * 0.08, 1.24 + cos(a) * 0.35, sin(a) * 0.34, 0.09, 0.09, 0.09, i % 3 ? wreath : 0xe0564a, 4) }
}
