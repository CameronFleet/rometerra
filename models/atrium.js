// The House of the Vestals beside the shrine, January 49 BC: a white, closed house of the time of Sulla, a small court with rooms on two sides, and in the court the old tree hung with the hair of the priestesses.
// One piece, `house`. All measures come from D in gallery/plan/atrium.js. Sources and guesses: sources/atrium.md.
import { lowGate } from '../kit/kit.js'
import { C, P, dim, mix, pi, lamp, fleck, casement, hipped, pitched, slope, washing, amphora, patch } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import * as M from '../kit/villa.js'
import { D, gaps, doors } from '../gallery/plan/atrium.js'
const tau = 2 * pi, { sin, cos, hypot, max } = Math, both = [1, -1], { STONE: S, range, faceTo, pane, slab } = K, { V, side, span } = M, lerp = (a, c, t) => a + (c - a) * t
const WHITE = [1.12, 1.06, 0.88], FOOT = 0x9b9384, LINE = 0xc9bba0, TRIM = S.ivory, INNER = [1.06, 0.98, 0.76], GREY = 0x8e8577, BARK = 0xb3a48e, BARK2 = 0x9a8a74, HAIR = [0x33221c, 0x5a3622, 0x8a4f28, 0x241a18, 0xb5813f, 0x6e4a32], RIBBON = [1.1, 1.02, 0.86], RED = 0xb23a2c, TILE = { pitch: 1.25, row: 1.7 }
const WX = D.west.x, SZ = D.south.z, W = D.walk

// The tree called "the hairy one": a very old nettle tree, bare in January, with the Vestals' cut hair tied to it.
function tree(b, x, z) {
  const L = b.level, tips = []
  const grow = (p, a, tilt, len, r, k) => {
    const q = [p[0] + sin(a) * sin(tilt) * len, p[1] + cos(tilt) * len, p[2] + cos(a) * sin(tilt) * len]; b.limb(p, q, r, r * 0.66, k % 2 ? BARK2 : BARK, L === 2 ? (k > 1 ? 4 : 6) : 3, false); tips.push([p, q, k])
    if (k >= (L === 2 ? 3 : L ? 2 : 1)) return
    const n = k ? 2 : 5; for (let i = 0; i < n; i++) { const f = fleck(i + k * 5, a * 3 + 1); grow(q, a + (k ? (i ? 0.75 : -0.6) : (i * tau) / n) + 0.4 * (f - 0.5), k ? Math.min(1.35, tilt + 0.28 * (f - 0.2)) : 0.62 + 0.4 * f, len * (k ? 0.74 : 0.86) * (0.85 + 0.3 * f), r * 0.6, k + 1) }
  }
  b.at(x, 0, z, () => {
    if (L) for (let i = 0; i < 5; i++) { const a = i * 1.27; b.limb([sin(a) * 1.0, 0, cos(a) * 1.0], [sin(a) * 0.2, 0.9, cos(a) * 0.2], 0.09, 0.26, BARK2, 4, false) }
    grow([0, 0, 0], 0.8, 0.09, 2.9, 0.42, 0)
    // each lock: a tail of hair, tied with a white or red ribbon
    const at = tips.filter((t) => t[2] === (L === 2 ? 2 : 1)), n = L === 2 ? 34 : L ? 14 : 10
    b.sway(0.05, () => { for (let i = 0; i < n; i++) {
      const [p, q] = at[i % at.length], t = 0.25 + 0.7 * fleck(i, 3), o = p.map((v, k) => lerp(v, q[k], t)), l = 0.75 + 0.55 * fleck(i, 8), w = 0.1 + 0.03 * fleck(i, 2), c = HAIR[i % 6], tie = i % 4 ? RIBBON : RED
      b.at(o[0], o[1], o[2], () => { if (L === 2) { b.limb([0, 0.03, 0], [0, -0.22, 0], 0.03, 0.05, tie, 4, false); b.lathe([[0.02, -0.22 - l], [w, -0.22 - l * 0.55], [w * 0.75, -0.3], [0.045, -0.2]], 4, [dim(c, 0.8), c, c]); b.both(() => { for (const s of both) b.quad([0, -0.16, 0.05], [0, -0.24, 0.05], [s * 0.2, -0.3 - 0.1 * (s > 0), 0.05], [s * 0.2, -0.16, 0.05], tie) }) } else b.both(() => { b.quad([-w, -0.15 - l, 0], [w, -0.15 - l, 0], [w * 0.7, -0.15, 0], [-w * 0.7, -0.15, 0], c); if (L) b.quad([-0.12, -0.18, 0.02], [0.12, -0.18, 0.02], [0.12, 0, 0.02], [-0.12, 0, 0.02], tie) }) }, fleck(i, 6) * 6)
    } })
  })
}

function house(b) {
  const L = b.level, near = L === 2, wall = (s, at, a, c, y0, y1, wins = [], o = {}) => M.outerWall(b, gaps, s, at, a, c, y0, y1, o.color || WHITE, wins, { foot: FOOT, high: 0.7, line: LINE, base: 0, ...o }), bare = { foot: null }
  const w = (u, v, leaf = 'lattice', x = 0.6, y = 0.85) => casement(u, v, x, y, leaf, 0xa9967a, { sill: P.travertine })
  // ---- outside: white and shut. Small lattices high up, nothing lower but the grille by the shrine
  wall('b', -D.Z, -D.X, D.X, 0, D.wall); wall('r', D.X, -D.Z, SZ, 0, D.wall); const UP = 4.35; for (const [s, at, a, c] of [['r', D.X, SZ, D.Z], ['f', D.Z, -D.X, D.X], ['l', -D.X, SZ, D.Z]]) wall(s, at, a, c, 0, UP) // the upper floor by itself, so the shade under a window stays under it
  wall('r', D.X, SZ, D.Z, UP, D.south.top, [w(4.6, 4.7)], bare); wall('f', D.Z, -D.X, D.X, UP, D.south.top, range(6).map((i) => w(-11 + i * 4.4, 4.7)), bare)
  wall('l', -D.X, -D.Z, SZ, 0, D.west.top, [w(-5.3, 2.6)]); wall('l', -D.X, SZ, D.Z, UP, D.south.top, [w(4.6, 4.7)], bare); wall('b', -D.Z, -D.X, WX, D.wall - 0.02, D.west.top, [], bare)
  wall('b', SZ, WX, D.X, 3.2, D.south.top, doors.slice(0, 6).map((x, i) => w(x, 4.75, i === 2 ? 'open' : i === 4 ? 'half' : 'lattice', 0.75, 0.95)), bare); wall('b', SZ, -D.X, WX, D.west.top - 0.1, D.south.top, [w(-11.5, 5.2)], bare)
  hipped(b, 0, (SZ + D.Z) / 2, 2 * D.X, D.Z - SZ, D.south.top, { rise: 0.42, out: 0.42, ...TILE })
  pitched(b, (WX - D.X) / 2, (SZ - D.Z) / 2, WX + D.X, D.Z + SZ, D.west.top, { rise: 0.36, along: 'z', out: 0.4, end: 0.32, color: WHITE, tag: 0, ...TILE })
  // tiled coping on the court's wall
  for (const [x0, x1, z0, z1] of [[WX, D.X, -D.Z, -D.Z + D.t], [D.X - D.t, D.X, -D.Z + D.t, SZ]]) { b.box((x0 + x1) / 2, D.wall, (z0 + z1) / 2, x1 - x0 + 0.24, 0.16, z1 - z0 + 0.24, 0xcf6a40, L ? 'fblrtd' : 'fblrt'); if (near) { const long = x1 - x0 > 1, n = Math.round((long ? x1 - x0 : z1 - z0) / 0.62); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.at(long ? lerp(x0, x1, t) : (x0 + x1) / 2, D.wall + 0.15, long ? (z0 + z1) / 2 : lerp(z0, z1, t), () => b.lathe([[0.12, -0.36], [0.12, 0.36]], 3, b.jit(0xd9753f, 0.08), pi / 2, 1.5 * pi), long ? 0 : pi / 2, 1, pi / 2) } } }
  // white wool looped along the wall by the door, a sign that the place is holy
  if (L) { const m = side('l', -D.X); for (const [a, c] of [[-6.6, -3.5], [-0.5, 2.1]]) K.swags(b, m, a, c, 3.0, 0.62, { wide: 1.05, color: S.luna, disc: RED, h: 0.05 }) }
  // ---- the door, its low gate, the way through, the grille
  const g = gaps[0], q = g.w / 2
  if (!L) pane(b, side('l', -D.X), D.grille - 0.6, D.grille + 0.6, 1.1, 2.4, 0.09, 0x4a3026)
  if (!L) b.lit(0.8, () => pane(b, side('l', -D.X), g.c - q, g.c + q, 0, g.top, 0.09, 0x7a4a30))
  else {
    M.wayFrame(b, g, 0, { faces: 'b', wide: 0.3, trim: S.travertine, lining: INNER, sill: S.travertine }); M.wayFrame(b, gaps[1], 0, { faces: 'f', wide: 0.2, trim: S.travertine, lining: INNER, sill: S.travertine })
    b.at(-D.X - 0.05, 0.03, g.c, () => lowGate(b, g.w - 0.1, 1.1), pi / 2)
    for (const [s, z] of [['f', g.c - q - 0.2], ['b', g.c + q + 0.2]]) { const m = side(s, z), [u, v] = span(s, -D.X + 0.2, WX - 0.2); pane(b, m, u, v, 0, 3.05, 0, INNER); pane(b, m, u, v, 0, 0.9, 0.015, 0x9c4a38) }
    slab(b, -D.X + 0.2, WX - 0.2, g.c - q - 0.2, g.c + q + 0.2, 0.01, 0xd9cbab); pane(b, (u, v) => [u, 3.05, v], -D.X + 0.2, WX - 0.2, g.c - q - 0.2, g.c + q + 0.2, 0, 0x8a5a3a)
    for (const s of both) K.torch(b, -D.X, 2.35, g.c + s * (q + 0.75), -pi / 2)
    const m = side('l', -D.X), z = D.grille; K.framed(b, m, z - 0.75, z + 0.75, 1.0, 2.5, S.travertine, 0x4a3026, { t: 0.2 }); b.lit(0.5, () => pane(b, m, z - 0.55, z + 0.55, 1.2, 2.3, 0.075, 0x3a2018)); b.both(() => { for (let i = 0; i < 6; i++) { const u = z - 0.55 + (i + 0.5) * 0.183; pane(b, m, u - 0.025, u + 0.025, 1.2, 2.3, 0.13, V.bronze) } for (const v of [1.48, 1.75, 2.02]) pane(b, m, z - 0.55, z + 0.55, v - 0.025, v + 0.025, 0.14, V.bronze) }); K.bar(b, m, z - 0.95, 0.93, z + 0.95, 0.93, 0.14, 0.34, S.travertine) // where a visitor may speak to a priestess
  }
  // ---- the court: the inner faces, the floor of small stones with coloured pieces, the walk
  pane(b, side('f', -D.Z + D.t), WX, D.X - D.t, 0, D.wall, 0, INNER); pane(b, side('l', D.X - D.t), -D.Z + D.t, SZ, 0, D.wall, 0, INNER); wall('r', WX, -D.Z + D.t, SZ, 0, D.west.top, [], { color: INNER }); wall('b', SZ, WX, D.X - D.t, 0, 3.3, [], { color: INNER })
  if (L) { pane(b, side('f', -D.Z + D.t), WX, D.X - D.t, 0, 0.7, 0.03, FOOT); pane(b, side('l', D.X - D.t), -D.Z + D.t, SZ, 0, 0.7, 0.03, FOOT) }
  if (near) K.paving(b, { x0: WX, x1: D.X - D.t, z0: -D.Z + D.t, z1: SZ, y: 0.03, nx: 12, nz: 5, joint: 0, color: () => b.jit(0xeadcbd, 0.03) }); else slab(b, WX, D.X - D.t, -D.Z + D.t, SZ, 0.03, 0xe6d8b8)
  if (L) for (let i = 0; i < (near ? 110 : 30); i++) { const x = lerp(WX + 0.4, D.X - 0.8, fleck(i, 11)), z = lerp(-D.Z + 0.8, 0.2, fleck(i, 17)), r = 0.13 + 0.12 * fleck(i, 5), a = fleck(i, 9) * 3, c = [0x7c2f34, 0x3d6b56, 0xe0a24a, 0x6f7f88, 0xb86a4a][i % 5]; b.quad(...[0, 1, 2, 3].map((k) => { const e = a + (k * pi) / 2, t = r * (0.7 + 0.5 * fleck(i, k + 20)); return [x + sin(e) * t, 0.045, z + cos(e) * t] }), c) }
  for (let i = 0; i < W.n; i++) b.at(lerp(W.x0, W.x1, i / (W.n - 1)), 0.03, W.z, () => M.column(b, W.h, 0.2, { sides: near ? 9 : 6 }))
  { const x0 = WX, x1 = D.X - D.t, m = (x0 + x1) / 2, y = W.h + 0.03; b.box(m, y, W.z, x1 - x0, 0.3, 0.42, WHITE, L ? 'fbd' : 'b'); slope(b, (u, s, h) => [lerp(x1, x0, u), lerp(y + 0.3, 3.9, s) + 0.06 + h, lerp(W.z - 0.42, SZ, s)], x1 - x0, 2.6, { pitch: 1.2, row: 1.4 }); if (L) K.joists(b, (u, v, h) => [u, y + 0.28 - h, v], x0, x1, W.z + 0.2, SZ, { n: 16, deep: 0.14, wide: 0.15, color: V.wood, back: 0xc99a62 }) }
  // six rooms for six priestesses, one door open
  for (const [i, x] of doors.entries()) { const m = side('b', SZ), u = -x; if (!L) { pane(b, m, u - 0.5, u + 0.5, 0.03, 2.2, 0.07, 0x7a4a2e); continue } if (i === 3) M.blindDoor(b, m, u, 0.03, 1.05, 2.15, { trim: S.travertine, cloth: S.luna, dark: 0x8a5232 }); else { M.blindDoor(b, m, u, 0.03, 1.05, 2.15, { trim: S.travertine }); for (const e of both) pane(b, m, u + e * 0.26 - 0.23, u + e * 0.26 + 0.23, 0.1, 2.1, 0.08, i === 6 ? 0x6d4a34 : 0x9a5a38) } }
  tree(b, ...D.tree)
  if (!L) return void (lamp(b, -D.X - 0.6, 2.4, -3.8, 4, 0), lamp(b, -D.X - 0.6, 2.4, -0.2, 4, 0), lamp(b, 0, 1.8, 0.9, 4, 0), lamp(b, 8, 1.8, 0.9, 4, 0))
  // ---- the work: a hand mill and salt for the holy flour, spring water in jars, white veils drying
  b.at(D.mill[0], 0.03, D.mill[1], () => { M.table(b, 2.0, 0.95, 0.85, { top: S.travertine, legs: V.oak }); b.at(-0.5, 0.85, 0, () => { b.lathe([[0.36, 0], [0.34, 0.16], [0.36, 0.18], [0.3, 0.34], [0.08, 0.3], [0, 0.26]], 10, [GREY, GREY, 0x6f675c]); b.limb([0.26, 0.3, 0], [0.32, 0.62, 0], 0.03, 0.03, V.wood, 4) }); b.at(0.3, 0.85, 0.1, () => b.lathe([[0.16, 0], [0.24, 0.13], [0.2, 0.13], [0, 0.2]], 8, [P.clay, P.clay, 0xf2dfae])); b.at(0.75, 0.85, -0.15, () => b.lathe([[0.12, 0], [0.18, 0.12], [0.14, 0.12], [0, 0.2]], 8, [P.clayPale, P.clayPale, [1.2, 1.18, 1.1]])) }); for (const [x, z, c] of [[-8.1, -5.7, P.grain], [-8.2, -4.75, 0xd9a850]]) b.at(x, 0.03, z, () => b.lathe([[0.26, 0], [0.38, 0.42], [0.34, 0.42], [0, 0.56]], 9, [0xa5743f, 0x8a5a30, c]))
  b.at(...[D.jars[0], 0.03, D.jars[1]], () => { for (const v of [0.16, 0.62]) for (const z of both) b.box(0, v, z * 0.3, 3.2, 0.09, 0.09, V.wood, 'fblrt'); for (const e of [-1.6, 0, 1.6]) b.box(e, 0, 0, 0.1, 0.72, 0.7, V.wood, 'fblrt'); for (let i = 0; i < 4; i++) amphora(b, -1.2 + i * 0.8, 0.02, 0, 0.92, i % 2 ? P.clayPale : P.clay) })
  { const [x, z] = D.altar; b.at(x, 0.03, z, () => { b.lathe([[0.62, 0], [0.62, 0.16], [0.46, 0.24], [0.44, 0.86], [0.56, 0.96], [0.56, 1.06], [0, 1.06]], 10, [GREY, S.travertine, S.travertine, S.travertine, S.travertine, 0x8a7a68]); K.swags(b, K.arcOut(0, 0, 0.45, 0), -pi * 0.45, pi * 0.45, 0.3, 0.42, { wide: 0.56, color: S.luna, disc: RED, h: 0.05 }) }) }
  for (const x of [6.7, 12.6]) b.box(x, 0.03, -1.55, 0.1, 2.3, 0.1, V.wood, 'fblrt'); washing(b, [6.7, 2.25, -1.55], [12.6, 2.25, -1.55], [[0.17, 1.2, 1.15, [1.1, 1.05, 0.9]], [0.41, 1.1, 0.95, [1.12, 1.04, 0.86]], [0.63, 1.0, 1.25, [1.08, 1.03, 0.9]], [0.84, 0.8, 0.8, 0xc9584a]])
  // a girl of seven lives behind the open door: her ball and her doll
  if (near) { const x = doors[3]; b.blob(x - 0.75, 0.2, 1.2, 0.17, 0.17, 0.17, 0xd0493a, 8); b.at(x + 0.72, 0.03, 1.75, () => { b.lathe([[0.13, 0], [0.07, 0.26], [0.1, 0.36], [0, 0.4]], 6, 0x5f8f86); b.blob(0, 0.47, 0, 0.075, 0.09, 0.075, 0xe0a878, 6) }, 0.4) }
  for (const [x, z, s] of [[-8.5, -0.55, 1], [12.7, -4.0, 2]]) M.tub(b, x, 0.03, z, { r: 0.32, h: 1.35, seed: s })
  patch(b, side('b', -D.Z), -6.5, 1.9, 1.5, 0.7, 'mend', [1.04, 0.95, 0.74]); patch(b, side('f', D.Z), 9, 2.4, 0.3, 1.8, 'crack')
  lamp(b, -7.5, 1.9, -2, 4, 0); for (const x of [-3.9, 2.25, 8.4]) { lamp(b, x, 2.05, 1.2, 4, 0.7); if (near) b.at(x, 2.9, 1.2, () => { b.box(0, -0.75, 0, 0.03, 0.75, 0.03, V.bronze, 'fblr'); b.lathe([[0, -0.92], [0.17, -0.82], [0.12, -0.74]], 6, V.bronze); b.lit(1.6, () => b.at(0.12, -0.8, 0, () => b.lathe([[0.04, 0], [0.06, 0.08], [0, 0.24]], 4, C.flame))) }) }
  lamp(b, -D.X - 0.7, 1.9, D.grille, 3, 0)
}
export default {
  id: 'atrium', kind: 'grand', name: 'House of the Vestals', sub: 'Atrium Vestae, Roman Forum, January 49 BC',
  notes: [
    { kind: 'known', text: 'The long court with rows of statues visitors see today was built after Nero’s fire, more than a century later. Under it lie remains of this one: a small court with rooms on two sides.' },
    { kind: 'known', text: 'Pliny knew a tree in Rome older than anyone could say. It was called “the hairy one”, because the hair of the Vestal Virgins was brought to it.' },
    { kind: 'guessed', text: 'That the hair tree stood in this court. Pliny doesn’t say where it grew. The ribbons are ours too.' },
    { kind: 'known', text: 'A Vestal was chosen as a girl between six and ten years old. She came to live here, away from her family, for thirty years. The ball and doll are ours.' },
    { kind: 'likely', text: 'Part of a floor of small stones with odd bits of coloured marble was found here. It may be a generation older than our story, but its date is debated.' },
    { kind: 'guessed', text: 'The upper floor, the six equal rooms, the grille for visitors and the white wool on the wall. The remains are too few to say.' },
  ],
  pieces: { house: { w: 28.75, d: 15, draw: house, reach: 6 } },
}
