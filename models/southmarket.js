// The cattle market by the river: the bronze bull on its high base, pens, a weighing place and one open hall. One piece. All measures come from D in gallery/plan/southmarket.js.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import { oxSkull } from '../kit/kit.js'
import { amphora, sack, dim, lamp, C, P } from '../kit/parts.js'
import { D, penX, posts } from '../gallery/plan/southmarket.js'
const pi = Math.PI, { max } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TRAV = S.travertine, STUCCO = [1.1, 0.96, 0.7], RED = 0xa8402c, WOOD = 0x8a5535, PALEWOOD = 0xb98352, STRAW = 0xe3bf6b, BRONZE = [0.46, 0.27, 0.1], GILT = [1.2, 0.8, 0.25], TILES = [0xe37c47, 0xc55230, 0xcf5935, 0xd9683c]
const BEASTS = [{ coat: 0xe9dfcb }, { coat: 0xdccdb2 }, { coat: 0xa8683c }, { coat: 0xb9794a, calf: true }, { coat: 0x6b4a36 }, { coat: 0xe0d2b8 }]
function market(b) { bull(b); hall(b); pens(b); weighing(b); rest(b) }
function bull(b) {
  const L = b.level, N = near(b), B = D.bull
  b.at(B.x, 0, B.z, () => {
    if (!L) b.box(0, 0, 0, B.w, B.h, B.d, TRAV, 'fblrt')
    else {
      b.box(0, 0, 0, B.w + 0.5, 0.22, B.d + 0.5, S.peperino, 'fblrt'); b.box(0, 0.22, 0, B.w, 0.3, B.d, TRAV, 'fblrt'); b.box(0, 0.52, 0, B.w - 0.36, B.h - 0.8, B.d - 0.36, [1.12, 1.0, 0.76], 'fblr'); b.box(0, B.h - 0.28, 0, B.w, 0.28, B.d, TRAV, 'fblrtd')
      for (const m of [faceTo(0, B.d / 2 - 0.18), faceTo(0, 0.18 - B.d / 2, pi)]) { K.framed(b, m, -1.5, 1.5, 0.72, B.h - 0.48, S.luna, RED, { t: 0.09, h: 0.02 }); if (N) on(b, m, 0, 1.12, 0.05, () => oxSkull(b, 0.75, S.ivory)); if (N) for (const s of SIDES) K.swags(b, m, s > 0 ? 0.42 : -1.38, s > 0 ? 1.38 : -0.42, 1.12, 0.62, { wide: 1, color: 0x7d9a40, h: 0.06 }) }
    }
    b.at(0, B.h, 0, () => K.ox(b, { coat: BRONZE, horn: GILT, muzzle: [0.34, 0.2, 0.08], dark: [0.34, 0.2, 0.08], pillar: L > 0 }), 0, B.scale); if (N) b.at(0, B.h, 0, () => { b.blob(0.52, 1.36, 0, 0.42, 0.27, 0.26, [0.58, 0.35, 0.13], 7); b.blob(0.7, 0.98, 0, 0.26, 0.3, 0.2, BRONZE, 6) }, 0, B.scale)
  })
  lamp(b, B.x, 1.6, B.z + 2.2, 4, 0)
}
function hall(b) {
  const L = b.level, N = near(b), H = D.hall, X = (H.x0 + H.x1) / 2, l = (H.x1 - H.x0) / 2, zm = (H.z0 + H.z1) / 2
  // back wall, posts, beam
  for (const [m, out] of [[faceTo(X, H.z0, pi), 1], [faceTo(X, H.z0 + 0.4), 0]]) { pane(b, m, -l, l, 0, H.eave + 0.3, 0, STUCCO); if (L) { pane(b, m, -l, l, 0, 1.3, 0.03, RED); for (let i = 0; i < 5; i++) { const u = -l + ((i + 0.5) * 2 * l) / 5; if (out) K.framed(b, m, u - 0.6, u + 0.6, 2.3, 3.2, TRAV, 0x4a2c20, { t: 0.12, h: 0.03 }) } } }
  for (const x of [H.x0, H.x1]) b.box(x + (x < X ? 0.2 : -0.2), 0, H.z0 + 0.9, 0.4, H.eave + 0.3, 1.8, STUCCO, 'fblr')
  for (const x of posts) if (L) { b.box(x, 0, H.z1 - 0.3, 0.62, 0.5, 0.62, TRAV, 'fblrt'); b.box(x, 0.5, H.z1 - 0.3, 0.32, H.eave - 0.5, 0.32, WOOD, 'fblr'); if (N) for (const s of SIDES) b.limb([x, H.eave - 0.8, H.z1 - 0.3], [x + s * 0.75, H.eave + 0.02, H.z1 - 0.3], 0.07, 0.07, WOOD, 4, false) } else b.box(x, 0, H.z1 - 0.3, 0.42, H.eave, 0.42, WOOD, 'flr')
  b.box(X, H.eave, H.z1 - 0.3, 2 * l, 0.3, 0.36, WOOD, L ? 'fblrd' : 'f')
  if (N) for (const x of posts) { b.box(x, H.eave, zm, 0.26, 0.26, H.z1 - H.z0 - 0.4, WOOD, 'lrd'); b.box(x, H.eave + 0.26, zm, 0.22, H.ridge - H.eave - 0.4, 0.22, WOOD, 'fblr') }
  // roof: two slopes of tiles, gables painted
  const e = 0.7, R = H.ridge, Y = H.eave + 0.1, n = N ? 22 : L ? 9 : 1, X0 = H.x0 - 0.5, W = (2 * l + 1) / n
  for (const s of SIDES) { const z = s > 0 ? H.z1 + e : H.z0 - e + 0.65; const q = (x0, x1, y, c) => { const p = [[x0, Y + y, z], [x1, Y + y, z], [x1, R + y, zm], [x0, R + y, zm]]; b.quad(...(s > 0 ? p : p.reverse()), c) }; for (let i = 0; i < n; i++) q(X0 + i * W, X0 + (i + 1) * W, 0, L ? b.jit(TILES[i % 4], 0.04) : TILES[2]); if (N) for (let i = 1; i < n; i++) b.limb([X0 + i * W, Y + 0.05, z], [X0 + i * W, R + 0.05, zm], 0.1, 0.1, TILES[1], 3, false); if (L) { const p = [[X0, Y - 0.05, z], [X0 + n * W, Y - 0.05, z], [X0 + n * W, R - 0.05, zm], [X0, R - 0.05, zm]]; b.quad(...(s > 0 ? p.reverse() : p), PALEWOOD) } }
  if (L) b.limb([X0, R + 0.06, zm], [X0 + n * W, R + 0.06, zm], 0.17, 0.17, TILES[1], N ? 6 : 4)
  for (const s of SIDES) { const m = faceTo(s > 0 ? H.x1 : H.x0, zm, (s * pi) / 2), w = (H.z1 - H.z0) / 2; b.both(() => b.tri(m(-w, H.eave + 0.25, 0), m(w, H.eave + 0.25, 0), m(0, R - 0.12, 0), STUCCO)); if (L) { b.box(s > 0 ? H.x1 : H.x0, H.eave, zm, 0.3, 0.28, 2 * w, WOOD, 'fblrd'); on(b, m, 0, H.eave + 0.62, 0.04, () => oxSkull(b, 1.15, 0xfff2d8)) } }
  if (!L) return
  // the stone with the measures, jars and straw at the back
  b.at(D.table[0], 0, D.table[1], () => { for (const s of SIDES) b.box(s * 0.95, 0, 0, 0.3, 0.8, 0.75, TRAV, 'fblr'); b.box(0, 0.8, 0, 2.8, 0.18, 1.0, S.luna, 'fblrtd'); if (N) for (let i = 0; i < 4; i++) b.at(-0.98 + i * 0.64, 0.985, 0, () => b.lathe([[0.27 - i * 0.045, 0], [0, 0.004]], 9, 0x5a4035)) })
  for (let i = 0; i < (N ? 6 : 3); i++) amphora(b, 7 + i * (N ? 0.62 : 1.2), 0, H.z0 + 0.85 + (i % 2) * 0.3, 0.95, i % 3 ? P.clay : 0xd9a066); for (let i = 0; i < 3; i++) sack(b, 12 + i * 0.75, i === 1 ? 0.02 : 0, H.z0 + 0.95, 1.4, 1)
  for (const x of [posts[1], posts[4]]) K.torch(b, x, 2.7, H.z1 - 0.14, 0, { power: 6, halo: 0.8 })
}
function pens(b) {
  const L = b.level, N = near(b), Q = D.pens, x1 = penX(Q.n)
  if (!L) for (const y of [0.55, 1.1]) { b.both(() => { for (const z of [Q.z1]) b.quad([Q.x0, y, z], [x1, y, z], [x1, y + 0.2, z], [Q.x0, y + 0.2, z], WOOD); if (y > 1) b.quad([Q.x0, y, Q.z0], [x1, y, Q.z0], [x1, y + 0.2, Q.z0], [Q.x0, y + 0.2, Q.z0], WOOD) }) }
  else {
    const line = (a, c, gate) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = max(1, Math.round(l / 2.45)), at = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], yaw = Math.atan2(-(c[1] - a[1]), c[0] - a[0]); for (let i = 0; i <= n; i++) { const p = at(i / n); b.box(p[0], 0, p[1], 0.17, Q.h + 0.12, 0.17, b.jit(WOOD, 0.08), 'fblrt', yaw) } for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), g = i === gate; for (const y of N ? [0.35, 0.72, 1.12] : [0.4, 1.05]) b.box(p[0], y, p[1], l / n - 0.1, g ? 0.1 : 0.14, 0.07, b.jit(g ? PALEWOOD : WOOD, 0.08), N ? 'fbt' : 'fb', yaw); if (g && N) b.at(p[0], 0, p[1], () => b.limb([-l / n / 2 + 0.1, 0.4, 0.05], [l / n / 2 - 0.1, 1.2, 0.05], 0.045, 0.045, PALEWOOD, 4, false), yaw) } }
    line([Q.x0, Q.z0], [x1, Q.z0]); for (let i = 0; i <= Q.n; i++) line([penX(i), Q.z0], [penX(i), Q.z1]); for (let i = 0; i < Q.n; i++) line([penX(i), Q.z1], [penX(i + 1), Q.z1], 1)
    for (let i = 0; i < Q.n; i++) { K.slab(b, penX(i) + 0.15, penX(i + 1) - 0.15, Q.z0 + 0.15, Q.z1 - 0.15, 0.025, b.jit(0xb08a58, 0.05)); if (N) for (let k = 0; k < 7; k++) { const x = penX(i) + 1 + 5.3 * b.rand(), z = Q.z0 + 1 + 7 * b.rand(), a = 6 * b.rand(), r = 0.5 + 0.7 * b.rand(); b.at(x, 0.04 + k * 0.004, z, () => b.quad([-r, 0, r * 0.5], [r * 0.8, 0, r * 0.7], [r, 0, -r * 0.6], [-r * 0.7, 0, -r * 0.5], b.jit(STRAW, 0.08)), a) } }
    // a hay rack along the back
    b.box(penX(1) + 3.7, 0.55, Q.z0 + 0.55, 3.2, 0.12, 0.7, WOOD, 'fblrt'); b.at(penX(1) + 3.7, 0.95, Q.z0 + 0.55, () => b.at(0, 0, 0, () => b.lathe([[0, -1.5], [0.42, -1.2], [0.46, 0.4], [0.36, 1.3], [0, 1.5]], N ? 7 : 4, [STRAW, 0xcfa650]), 0, 1, 0, pi / 2))
  }
  for (const [i, x, z, turn, k] of D.oxen) if (L || k % 2 === 0) b.at(penX(i + 1) + x + 0.4, 0, z, () => K.ox(b, BEASTS[k]), turn, k === 3 ? 0.74 : 1)
}
function weighing(b) { // a big steelyard on a frame of three poles: jars on one side, the weight on the other
  const L = b.level, N = near(b), [x, z] = D.scale, n = N ? 5 : 3
  b.at(x, 0, z, () => {
    if (!L) { b.both(() => { b.tri([-1.4, 0, 0], [-1.2, 0, 0], [0, 3.6, 0], WOOD); b.tri([1.2, 0, 0], [1.4, 0, 0], [0, 3.6, 0], WOOD) }); b.box(-0.2, 2.6, 0, 3.4, 0.14, 0.1, GILT, 'fb'); return }
    for (const [u, w] of [[-1.35, 0.75], [1.35, 0.75], [0, -1.35]]) b.limb([u, 0, w], [u * -0.07, 3.65, w * -0.07], 0.085, 0.06, WOOD, n); b.limb([0, 3.45, 0], [0, 2.72, 0], 0.025, 0.025, 0x5a5652, 3, false)
    b.at(0, 2.66, 0, () => { b.box(0.35, 0, 0, 3.3, 0.1, 0.09, GILT, 'fblrtd'); b.at(1.25, -0.62, 0, () => { b.lathe([[0, 0], [0.17, 0.08], [0.2, 0.26], [0.08, 0.42], [0, 0.44]], N ? 7 : 4, BRONZE); b.limb([0, 0.42, 0], [0, 0.64, 0], 0.02, 0.02, 0x5a5652, 3, false) }) }, 0, 1, 0, -0.05)
    for (const s of SIDES) for (const e of SIDES) b.limb([-1.2, 2.72, 0], [-1.2 + s * 0.52, 0.72, e * 0.42], 0.018, 0.018, 0x5a5652, 3, false)
    b.box(-1.2, 0.62, 0, 1.2, 0.1, 1.0, PALEWOOD, 'fblrtd'); for (const s of SIDES) amphora(b, -1.2 + s * 0.28, 0.72, 0.02, 0.9)
  })
  if (L) for (let i = 0; i < (N ? 5 : 2); i++) amphora(b, x + 1.9 + (i % 3) * 0.5, 0, z - 0.5 - ((i / 3) | 0) * 0.5, 0.95, i % 2 ? P.clay : 0xd9a066)
}
function rest(b) {
  const L = b.level, N = near(b), [tx, tz] = D.trough, [cx, cz] = D.cart
  // trough with running water
  b.at(tx, 0, tz, () => { if (!L) return b.box(0, 0, 0, 3.2, 0.7, 1.2, TRAV, 'fblrt'); b.frame([[0, 0], [0.05, 0.7], [-0.16, 0.72], [-0.17, 0.5]], -1.6, 1.6, -0.6, 0.6, [TRAV, S.ivory, dim(TRAV, 0.7)], 9); K.slab(b, -1.45, 1.45, -0.45, 0.45, 0.56, 0x6fa3a0); b.box(0, 0, -0.85, 0.6, 1.5, 0.45, TRAV, 'fblrt'); if (N) { b.limb([0, 1.15, -0.6], [0, 1.1, -0.3], 0.05, 0.05, BRONZE, 5); b.limb([0, 1.08, -0.32], [0, 0.56, -0.12], 0.035, 0.05, 0xb9ddd8, 4, false) } })
  // a cart with hay
  b.at(cx, 0, cz, () => { b.box(0, 0.75, 0, 3.0, 0.42, 1.5, PALEWOOD, 'fblr'); if (!L) return b.box(0, 1.17, 0, 2.7, 0.8, 1.3, STRAW, 'fblrt'); b.at(0, 1.15, 0, () => b.at(0, 0, 0, () => b.lathe([[0, -1.4], [0.6, -1.15], [0.74, 0.1], [0.62, 1.1], [0, 1.4]], N ? 8 : 5, [STRAW, 0xcfa650, STRAW, 0xd9b35c]), 0, 1, 0, pi / 2)); for (const s of SIDES) b.at(0.3, 0.72, s * 0.92, () => b.lathe([[0.72, -0.07], [0.72, 0.07], [0.6, 0.08], [0, 0.14]], N ? 12 : 7, [0x5a4035, WOOD, PALEWOOD]), 0, 1, (s * pi) / 2); b.limb([-1.4, 0.8, 0], [-3.0, 0.3, 0], 0.07, 0.06, WOOD, 4) }, -0.35)
  // one ox is led in; three people
  b.at(D.led[0], 0, D.led[1], () => K.ox(b, BEASTS[2]), 0.1); if (!L) return
  const [d, w, h] = D.people; b.at(d[0], 0, d[1], () => K.person(b, { tunic: 0xb8432f, staff: true, hair: 0x2a1610 }), d[2]); b.at(w[0], 0, w[1], () => K.person(b, { tunic: 0xe2d0ad, cloak: 0x35588c, board: true, hair: 0x5c3520 }), w[2]); b.at(h[0], 0, h[1], () => K.person(b, { tunic: 0x6d8a4a, skin: 0x8d4832, load: () => b.at(0, 0, 0, () => b.lathe([[0.3, 0], [0.42, 0.2], [0, 0.5]], N ? 7 : 4, STRAW)) }), h[2])
  if (N) b.limb([d[0] - 0.5, 1.1, d[1] + 0.2], [D.led[0] + 1.35, 1.1, D.led[1] - 0.1], 0.02, 0.02, 0xcaa36a, 3, false)
}
export default {
  id: 'southmarket', kind: 'grand', name: 'River Cattle Market', sub: 'Part of the Forum Boarium',
  notes: [
    { kind: 'known', text: 'Rome’s cattle market, the Forum Boarium, lay here between the river and the Circus Maximus. The port and the first stone bridge were close by.' },
    { kind: 'known', text: 'A bronze bull stood in it. Tacitus and Ovid both mention him, and Ovid says the market got its name from him.' },
    { kind: 'likely', text: 'The bull is said to have come from the Greek island of Aegina, as booty. Some think he belonged to a group with Theseus and the Minotaur.' },
    { kind: 'known', text: 'Rome’s first gladiators fought here in 264 BC, at a funeral: three pairs.' },
    { kind: 'guessed', text: 'The pens, the hall, the scales and the base of the bull. No plan of the market has come down to us.' },
  ],
  pieces: { market: { w: 45, d: 27.5, h: 7, cell: 0.42, reach: 8, draw: market } },
}
