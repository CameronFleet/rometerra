// The small bath house by the Sacra Via (the Balneum of the first day): its outside, as one piece on its lot of 26 by 30 m, front to +z.
// A plain city bath of the last century BC: three rosy vaults side by side, a domed cold room, a round sweating room, a furnace
// yard at the back corner with its chimney and its wood, and a low tiled front range with the way in. The rooms inside are the
// game's own (art.js vaults). Sources: sources/baths.md
import { P, C, mix, lamp, faces, pitched, wallLamp, casement as win, oldFace, dado, patch, worn, amphora, slope } from '../kit/parts.js'
import { broken, block, flat, ground, dome, drum, eye, vault, furnace, wood, low, seat, laurel, bucket, person, SKINS, MARBLE, TILE, TUFA, SAFFRON, SEA, RAW, RED_FLOOR } from './baths.js'
const both = [-1, 1], FOOT = 0xa8452f, X = 13, B = -15, F = 14.9
const raw = (u, v = 2.9) => win(u, v, 0.55, 0.6, 'lattice', RAW)
const mid = ([a, c, d, e]) => [(a + c) / 2, (d + e) / 2, c - a, e - d]
// Boards under a tiled roof's edges, seen from the street: the same measures as `pitched`.
function soffit(b, x, z, w, d, y, { along = 'x', rise, out, end }) {
  if (!b.level) return
  b.at(x, 0, z, () => {
    const L = (along === 'x' ? w : d) / 2, D = (along === 'x' ? d : w) / 2, e = L + end, Y = (q) => y + rise * (D - q) + 0.03, c = 0x8a5634
    const under = (u0, u1, q0, q1, s) => { const p = [[u0, Y(q1), s * q1], [u1, Y(q1), s * q1], [u1, Y(q0), s * q0], [u0, Y(q0), s * q0]]; b.quad(...(s > 0 ? p.reverse() : p), c) }
    for (const s of both) { under(-e, e, D - 0.02, D + out, s); under(-e, -L + 0.02, 0, D, s); under(L - 0.02, e, 0, D, s) }
  }, along === 'x' ? 0 : Math.PI / 2)
}
// Smoke and steam as round puffs, one above the other, drifting off and thinning out: grey over the fire, paler over the hot rooms.
function cloud(b, x, y, z, s, w, smoke, lean) {
  if (!b.level || (!b.fine && !smoke)) return
  const n = b.fine ? (smoke ? 7 : 4) : 3, [from, to] = smoke ? [0x857b73, 0xc6bcb1] : [0xcfc5b8, 0xe0d7cb], H = (smoke ? 2.7 : 1.3) * s
  b.sway(0.05, () => b.lit(smoke ? 0.05 : 0.1, () => { for (let i = 0; i < n; i++) {
    const t = i / (n - 1), r = (w * 0.7 + (s * (smoke ? 0.52 : 0.42) - w * 0.7) * Math.min(1, t * 1.6)) * (i === n - 1 ? 0.66 : 1), a = i * 2.4 // each a little to another side
    b.blob(x + lean[0] * s * 2.2 * t ** 1.3 + Math.sin(a) * r * 0.36 * t, y + H * t, z + lean[1] * s * 2.2 * t ** 1.3 + Math.cos(a) * r * 0.36 * t, r * 1.08, r * 0.86, r, mix(from, to, t), b.fine ? 8 : 5)
  } }))
}
function balneum(b) {
  b.cloud = (...q) => cloud(b, ...q)
  const o = { foot: FOOT, line: MARBLE, sh: 1.2 }
  // ---- three rooms side by side, each roof higher than the one before: changing room, warm room, hot room
  const dress = [-4, X, 1.6, 8.8], warm = [-4, X, -6, 1.6], hot = [-4, X, B, -6]
  for (const [q, H, rise, w] of [[dress, 4.3, 2.1, 0], [warm, 4.8, 2.25, 0.6], [hot, 5.5, 2.6, 0.8]]) {
    const [, , l, d] = mid(q)
    const G = block(b, q, H, q === hot ? 'rlb' : 'rl', { r: [raw(-1.7), raw(1.7)], ...(q === hot && { b: [raw(-5, 3.4), raw(0, 3.4), raw(5, 3.4)] }) }, o)
    vault(b, mid(q)[0], mid(q)[1], l, d, H, rise, { holes: [[0.16, 0.36, 0], [0.5, 0.36, w], [0.84, 0.36, w && 0.4]], ends: [2, 2], seg: 12 })
    if (q !== dress && b.level) oldFace(b, G.f, H - 1.2, H, P.plaster)
  }
  // ---- the round cold room under its dome, and the sweating room under its cone, on a flat roof between them
  const cold = [-X, -4, 1.4, 8.8], side = [-X, -4, -4.6, 1.4]
  block(b, cold, 4.2, 'lb', { l: [raw(-1.6), raw(1.6)] }, o); block(b, side, 3.5, 'lb', { l: [raw(0, 2.3)] }, o)
  b.flag(2, () => { ground(b, ...cold, 4.2, SKINS[1]); ground(b, ...side, 3.5, SKINS[2]) })
  if (b.level) for (const [q, y] of [[cold, 4.2], [side, 3.5]]) { b.box(-X + 0.1, y - 0.06, mid(q)[1], 0.36, 0.22, mid(q)[3], TILE, 'lrt'); b.box(-8.5, y - 0.06, q[2] + 0.1, 9, 0.22, 0.36, TILE, 'fbt') }
  dome(b, -8.5, 5.1, 3.45, 4.2, 2.75, { hole: 0.62, sides: 20 })
  drum(b, -8.7, -1.5, 2.55, 4.7, { foot: 0, from: 3.4 }); dome(b, -8.7, -1.5, 2.55, 4.7, 2.0, { shape: 'cone', hole: 0.44, disc: true, steam: 0.9 })
  // ---- the furnace yard at the corner where the street comes in: fire, three boilers, the chimney, a winter's wood
  ground(b, -X + 0.2, -4, B + 0.2, -4.6, 0.04, 0xc79a72)
  furnace(b, -6.3, -8.6, 0, { w: 4.3, d: 3.4, h: 1.7, r: 0.62, step: 0.55, chimney: [0.9, -2.5, 11.2, 1.45], sides: 'lr', halo: 1 })
  if (b.level) b.flag(1, () => b.quad([-4.15, 0, -12], [-8.45, 0, -12], [-8.45, 1.7, -12], [-4.15, 1.7, -12], P.plaster, 0.75, 0.75, 1, 1)) // the furnace's back, seen over the wall
  wood(b, -11.4, -5.35, 2.7, 2.3, 1.2, Math.PI); wood(b, -11.3, -13.9, 2.9, 1.7, 1.3); if (b.level) wood(b, -5.3, -13.9, 2.2, 1.2, 1.3)
  person(b, -8.6, 0.04, -6.9, 2.7, { pose: 'work', dress: 'tunic', c: 0x9a5a34 }); bucket(b, -9.9, 0.04, -7.2); bucket(b, -10.3, 0.04, -7.6, 0.9, false)
  low(b, -X + 0.18, B + 0.36, -X + 0.18, -13.2, 2.2, 0.36); low(b, -X + 0.18, -9.4, -X + 0.18, -4.6, 1.5, 0.36); low(b, -X, B + 0.18, -4, B + 0.18, 2.2, 0.36)
  if (b.level) { for (const z of [-13.1, -9.5]) b.box(-X + 0.18, 0, z, 0.42, 2.45, 0.34, TUFA, 'fblrt') ; for (const y of [0.5, 1.0]) b.box(-X + 0.18, y, -11.3, 0.09, 0.14, 3.4, P.wood, 'lrt') } // the gate for the wood carts, barred
  // ---- the front on the street: a low tiled range, and the way in, higher, with a gable of its own
  const L = [-X, -3.4, 8.8, F - 0.5], R = [3.4, X, 8.8, F - 0.5], gate = [-3.4, 3.4, 8.8, F], H = 3.8, GH = 4.9
  for (const [q, open] of [[L, { f: [raw(-2.6, 2.35), raw(2.6, 2.35)], l: [raw(0, 2.35)] }], [R, { f: [raw(-2.4, 2.35), raw(2.6, 2.35)], r: [raw(0, 2.35)] }]]) {
    block(b, q, H, q === L ? 'fl' : 'fr', open, o)
    pitched(b, ...mid(q), H, { rise: 0.4, out: 0.5, end: 0.12, pitch: 1.3, row: 1.5 }); soffit(b, ...mid(q), H, { rise: 0.4, out: 0.5, end: 0.12 })
  }
  const V = faces(...mid(gate)), w = 2.35, t = 3.45
  broken(b, V.f, 0, GH, t, [[-w, w]], [], { foot: 0.8 }); if (b.level) { for (const s of both) dado(b, [(u, v, h) => [s * 2.88 + u, v, F + h], 1.05], 0, 1.2, FOOT, [], MARBLE); for (const k of 'lr') oldFace(b, V[k], H - 0.6, GH, P.plaster); for (const s of both) { const x = s * 3.4, q = [[x, 0, F], [x, 0, F - 0.5], [x, H - 0.6, F - 0.5], [x, H - 0.6, F]], y = [[x, 0, F], [x, 0, F - 0.5], [x, 1.2, F - 0.5], [x, 1.2, F]].map(([a, c, d]) => [a + s * 0.03, c, d]), turn = (p) => (s > 0 ? p : [p[1], p[0], p[3], p[2]]); b.flag(1, () => b.quad(...turn(q), P.plaster)); b.quad(...turn(y), FOOT) } }
  pitched(b, ...mid(gate), GH, { along: 'z', rise: 0.42, out: 0.5, end: 0.5, pitch: 1.2, row: 1.4 }); soffit(b, ...mid(gate), GH, { along: 'z', rise: 0.42, out: 0.5, end: 0.5 })
  if (!b.level) flat(b, 0, F + 0.03, 2 * w, 0, t, 0x5a2e20, 1)
  else {
    const z = F - 2.3, y = 0.06
    b.lit(0.5, () => { ground(b, -w, w, z, F, y, RED_FLOOR); for (const s of both) { b.both(() => b.quad([s * w, 0, z], [s * w, 0, F], [s * w, t, F], [s * w, t, z], 0xf0d9b4)); b.both(() => b.quad([s * (w - 0.02), 0, z], [s * (w - 0.02), 0, F], [s * (w - 0.02), 1.2, F], [s * (w - 0.02), 1.2, z], 0xb04a36)) } b.both(() => b.quad([-w, t, z], [w, t, z], [w, t, F], [-w, t, F], 0x9a6a48)) })
    b.lit(0.9, () => flat(b, 0, z + 0.01, 2 * w, 0, t, 0x6a3626)); b.lit(1.5, () => flat(b, 0, z + 0.03, 1.7, y, 2.8, 0xb8683a)) // the warm light of the first room, between the leaves
    for (const s of both) { b.box(s * 1.42, y, z + 0.16, 0.95, 2.95, 0.1, 0x7c3a22, 'fblr'); if (b.fine) for (const v of [0.6, 1.5, 2.4]) b.box(s * 1.42, v, z + 0.22, 0.95, 0.1, 0.05, C.bronze, 'ft'); b.box(s * (w + 0.17), 0, F + 0.05, 0.36, t, 0.3, TUFA, 'flr') }
    b.box(0, t, F + 0.06, 2 * w + 1.1, 0.34, 0.36, P.wood, 'fblrtd'); b.box(0, 0, F + 0.12, 2 * w + 0.7, 0.07, 0.5, P.travertine, 'flrt')
  }
  // ---- life along the wall: benches, a keeper's lamp on each side, laurels, jars of oil, mended plaster
  seat(b, -7.2, F - 0.14, 3.6); seat(b, 8.6, F - 0.14, 3.6)
  for (const s of both) { laurel(b, s * 4.3, F - 0.05, 1.1); wallLamp(b, s * 3.0, 2.9, F) }
  if (b.fine) for (const [x, z, k] of [[11.9, F - 0.1, 1], [12.35, F - 0.25, 0.85]]) amphora(b, x, 0, z, k, P.clay)
  lamp(b, 0, 2.6, F - 1, 5, 1, 0); lamp(b, -7.7, 2, -7, 4, 0, 3)
  const W = faces(0, 0, 2 * X, 30)
  if (b.level) { worn(b, W.l[0], 6.2, 1.9, 1.7, 0.9); patch(b, W.r[0], -4.5, 2.2, 1.8, 1.1, 'mend'); patch(b, W.b[0], -7.5, 2.4, 1.6, 1.2, 'rubble'); worn(b, W.b[0], 1.5, 1.6, 1.8, 0.8) }
}
export default { id: 'kit-baths', kind: 'grand', name: 'The small bath house by the Sacra Via', pieces: { 'baths-balneum': { draw: balneum } } }
