// The Arch of Fabius (fornix Fabianus) where the Sacra Via comes down to the Forum, as it stood in 49 BC. `arch` (tufa and travertine, with the Gauls' shields), `statues` (the three men on top), `beside` (Libo's well-head).
// All measures come from D in gallery/plan/mark4.js. Old, brown and plain on purpose: no columns, no marble.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, on, range } from '../kit/forum.js'
import { dim, bar } from '../kit/parts.js'
import { D } from '../gallery/plan/mark4.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TUFA = 0xa98257, DARKER = 0x94704a, TRAV = S.travertine, PALE = [1.06, 0.95, 0.68], BRONZE = 0x8a5a2c, GREEN = 0x5d8068, IRON = 0x5a5652, RED = 0xa5281c
const fronts = (fn) => { for (const e of [1, -1]) fn(faceTo(0, e * D.Z, e > 0 ? 0 : pi), e) }
const { X, Z, r, spring, ring, plinth, beam, top, impost } = D

function arch(b) {
  const L = b.level, R = r + ring
  fronts((m) => {
    // piers of squared tufa with travertine corners; over the arch the courses run up against its ring
    for (const s of SIDES) {
      const a = s > 0 ? r : -X, c = s > 0 ? X : -r
      K.ashlar(b, m, a, c, L ? plinth : 0, spring, TUFA, { course: 0.6, block: 1.35, vary: 0.13 })
      if (L) for (let i = 0, n = 5; i < n; i++) { const v = plinth + ((impost - plinth) * i) / n, q = (impost - plinth) / n, w = i % 2 ? 0.62 : 0.4; pane(b, m, s > 0 ? X - w : -X, s > 0 ? X : -X + w, v + 0.01, v + q - 0.01, 0.025, b.jit(TRAV, 0.05)) }
    }
    if (near(b)) { // coursed blocks beside and above the ring, cut to its curve
      const rows = 6, H = (beam - spring) / rows
      for (let j = 0; j < rows; j++) for (const s of SIDES) {
        const v0 = spring + H * j, v1 = v0 + H, e = (v) => (v - spring < R ? sqrt(R * R - (v - spring) ** 2) : 0), n = 3
        for (let i = 0; i < n; i++) { const f = (t, v) => { const u0 = e(v); return u0 + (X - u0) * t }, t0 = i / n, t1 = (i + 1) / n, q = [m(s * f(t0, v0), v0 + 0.012, 0), m(s * f(t1, v0), v0 + 0.012, 0), m(s * f(t1, v1), v1, 0), m(s * f(t0, v1), v1, 0)]; b.quad(...(s > 0 ? q : q.reverse()), b.jit((i + j) % 4 === 1 ? DARKER : TUFA, 0.1)) }
      }
      K.overArch(b, (u, v, h) => m(u, v, h - 0.03), r + 0.1, spring, X, beam, dim(TUFA, 0.62))
    } else K.overArch(b, m, R - 0.03, spring, X, beam, TUFA)
    // nine heavy wedges of travertine
    const n = L ? 9 : 5; for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n, key = L && i === (n - 1) / 2, h = key ? 0.13 : 0.07, o = R + (key ? 0.1 : 0), g = near(b) ? 0.006 : 0, Q = (t, q, e) => m(-cos(t) * q, spring + sin(t) * q, e), col = b.jit(i % 2 ? PALE : TRAV, L ? 0.05 : 0); const mid = (a + c) / 2
      for (const [p, q] of L ? [[a + g, mid], [mid, c - g]] : [[a, c]]) { b.quad(Q(p, r, h), Q(q, r, h), Q(q, o, h), Q(p, o, h), col); if (L) { b.quad(Q(p, o, h), Q(q, o, h), Q(q, o, 0), Q(p, o, 0), dim(col, 0.9)); b.quad(Q(p, r, 0), Q(q, r, 0), Q(q, r, h), Q(p, r, h), dim(col, 0.7)) } }
      if (key) for (const [t, k] of [[a, 1], [c, -1]]) { const q = [Q(t, r, 0), Q(t, r, h), Q(t, o, h), Q(t, o, 0)]; b.quad(...(k > 0 ? q : q.reverse()), dim(col, 0.8)) } }
    // the long shields of the Allobroges, a war trumpet behind each
    for (const s of SIDES) if (L) on(b, m, s * 3.88, 5.45, 0.02, () => b.at(0, 0, 0, () => shield(b, s), 0, 1.12))
    else on(b, m, s * 3.85, 5.4, 0.02, () => b.at(0, 0, 0, () => b.lathe([[0.75, 0], [0, 0.16]], 5, s > 0 ? 0x9c3a2c : 0x2f6a72), 0, [0.6, 1, 1], pi / 2))
    // pale band with the restorer's name
    pane(b, m, -X, X, beam, beam + 0.2, 0.02, PALE)
    K.letters(b, m, 'Q·FABIVS·MAXSVMVS·AED·CVR·REST', 0, beam + 0.29, 0.3, 8.4, { color: RED, h: 0.05, out: 0.02 })
  })
  // the passage
  for (const s of SIDES) { const m = faceTo(s * r, 0, (-s * pi) / 2); K.ashlar(b, m, -Z, Z, L ? plinth : 0, spring, TUFA, { course: 0.6, block: 1.2, vary: 0.13 }); K.ashlar(b, faceTo(s * X, 0, (s * pi) / 2), -Z, Z, L ? plinth : 0, beam, TUFA, { course: 0.6, block: 1.35, vary: 0.13 }) }
  const N = near(b) ? 9 : L ? 6 : 4, M = near(b) ? 3 : 1
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = (pi * i) / N, c = (pi * (i + 1)) / N, z0 = Z - (2 * Z * j) / M, z1 = z0 - (2 * Z) / M, Q = (t, z) => [cos(t) * r, spring + sin(t) * r, z]; b.quad(Q(a, z0), Q(c, z0), Q(c, z1), Q(a, z1), b.jit(M > 1 && j !== 1 ? TRAV : TUFA, L ? 0.09 : 0), 0.9, 0.9, 0.9, 0.9) }
  // plinth, impost and cornice, carried round each pier and round the top
  for (const s of SIDES) {
    const x0 = min(s * r, s * X), x1 = max(s * r, s * X)
    b.frame(L ? [[D.out, 0, 0.8], [D.out, plinth - 0.1], [0, plinth]] : [[D.out, 0], [0, plinth]], x0, x1, -Z, Z, TRAV, near(b) ? 1.4 : 9)
    if (L) b.frame([[0, impost, 0.7], [0.07, impost + 0.08], [0.07, impost + 0.2], [0.15, impost + 0.25], [0.15, impost + 0.36], [0, impost + 0.38]], x0, x1, -Z, Z, [PALE, PALE, TRAV, PALE, PALE], 9)
    if (near(b)) for (const e of SIDES) b.at(s * (r - 0.02), 0, e * (Z + 0.02), () => b.lathe([[0.24, 0], [0.22, 0.5], [0.12, 0.78], [0, 0.84]], 7, 0x7d756a)) // a guard stone against cart wheels
  }
  b.frame(L ? [[0.02, beam, 0.8], [0.02, beam + 0.2], [0.05, beam + 0.2], [0.05, beam + 0.24], [0.02, beam + 0.25], [0.02, beam + 0.64], [0.1, beam + 0.68], [0.1, beam + 0.76, 0.6], [0.36, beam + 0.78, 0.75], [0.36, beam + 0.92], [0.4, top]] : [[0.02, beam], [0.02, beam + 0.68], [0.38, beam + 0.78], [0.38, top]], -X, X, -Z, Z, L ? [PALE, PALE, PALE, PALE, TRAV, PALE, PALE, PALE, TRAV, PALE] : TRAV, L ? 2.6 : 99)
  if (near(b)) for (const s of 'fbrl') { const l = s === 'f' || s === 'b' ? X : Z, m = s === 'f' ? faceTo(0, Z) : s === 'b' ? faceTo(0, -Z, pi) : faceTo(s === 'r' ? X : -X, 0, s === 'r' ? pi / 2 : -pi / 2), n = Math.round((2 * l) / 0.42); for (let i = 0; i < n; i++) { const u = -l + ((i + 0.5) * 2 * l) / n; b.quad(m(u - 0.1, beam + 0.69, 0.3), m(u + 0.1, beam + 0.69, 0.3), m(u + 0.1, beam + 0.785, 0.3), m(u - 0.1, beam + 0.785, 0.3), PALE); b.quad(m(u - 0.1, beam + 0.69, 0.1), m(u + 0.1, beam + 0.69, 0.1), m(u + 0.1, beam + 0.69, 0.3), m(u - 0.1, beam + 0.69, 0.3), dim(PALE, 0.6)) } }
  b.quad([-X - 0.4, top, Z + 0.4], [X + 0.4, top, Z + 0.4], [X + 0.4, top, -Z - 0.4], [-X - 0.4, top, -Z - 0.4], dim(TRAV, 0.9))
  // on the ends one more shield, with a sword; on the pier towards the square a whitened notice
  if (L) for (const s of SIDES) on(b, faceTo(s * X, 0, (s * pi) / 2), 0, 4.9, 0.02, () => shield(b, -s))
  if (L) { const m = faceTo(0, -Z, pi); pane(b, m, 3.0, 4.3, 1.35, 2.3, 0.05, 0x7d452a); pane(b, m, 3.07, 4.23, 1.42, 2.23, 0.07, S.luna); if (near(b)) for (let i = 0; i < 6; i++) pane(b, m, 3.16, 4.14 - ((i * 3) % 4) * 0.09, 2.08 - i * 0.115, 2.13 - i * 0.115, 0.085, i ? 0x5b4038 : RED) }
  for (const s of SIDES) K.torch(b, s * r, 2.6, 0, (-s * pi) / 2, { power: 6, halo: 0.9 }) // in the passage, above everybody's head
}
function shield(b, s) { // a Gaul's long oval shield with a spine and a boss, over a boar-headed trumpet
  const c = s > 0 ? 0x9c3a2c : 0x2f6a72, n = near(b) ? 12 : 7, g = 0xc98a3e
  if (near(b)) { b.limb([-0.62, -0.85, 0.06], [0.5, 0.72, 0.06], 0.04, 0.05, g, 4); b.limb([0.5, 0.72, 0.06], [0.72, 0.8, 0.1], 0.08, 0.05, g, 4); b.tri([0.44, 0.78, 0.07], [0.58, 0.8, 0.07], [0.4, 0.95, 0.07], g); b.limb([0.62, -0.8, 0.05], [-0.55, 0.85, 0.05], 0.025, 0.025, 0x7d452a, 3); b.limb([-0.55, 0.85, 0.05], [-0.66, 1.0, 0.05], 0.06, 0.005, IRON, 4) }
  b.at(0, 0, 0.05, () => b.at(0, 0, 0, () => b.lathe([[0.8, 0, 0.7], [0.8, 0.05], [0.72, 0.09], [0, 0.17]], n, [g, g, c]), 0, [0.56, 1, 1], pi / 2))
  if (!near(b)) return
  bar(b, (u, v, h) => [u, v, h], 0, -0.66, 0, 0.66, 0.07, 0.25, g, 0.1); b.blob(0, 0, 0.22, 0.11, 0.2, 0.1, g, 7)
  for (const k of SIDES) for (const v of [-0.36, 0.36]) b.at(k * 0.2, v, 0.16, () => b.lathe([[0.075, 0], [0.04, 0.012]], 7, PALE), 0, 1, pi / 2)
}
function statues(b) {
  const q = D.statue
  q.x.forEach((x, i) => b.at(x, top, 0, () => { // Aemilius Paullus, Fabius, Scipio Africanus: old bronze, each with his name below
    K.pedestal(b, 1.05, q.foot, 1.05, { stone: TRAV, trim: PALE })
    if (near(b)) for (const e of [0, pi]) K.flatLetters(b, faceTo(0, e ? -0.455 : 0.455, e), ['L·PAVLLVS', 'Q·FABIVS', 'P·AFRICANVS'][i], 0, 0.25, 0.14, 0.76, { color: RED, h: 0.03 })
    const c = [0x9a6430, 0xa87038, 0x87602f][i]
    b.at(0, q.foot, 0, () => K.figure(b, i === 1 ? 'general' : 'toga', { stone: c, robe: i === 1 ? dim(c, 0.8) : c, cloak: i === 1 ? GREEN : dim(c, 0.82), metal: i === 1 ? 0xc98a3e : c, leather: dim(c, 0.6), fine: near(b) ? 2 : 1 }), 0, q.h)
  }))
}
function beside(b) {
  const L = b.level, P = D.puteal
  b.at(P.x, 0, P.z, () => { // a kerb round a spot struck by lightning
    b.lathe(L ? [[P.base, 0, 0.8], [P.base, 0.14], [0, 0.14]] : [[P.base, 0], [0, 0.14]], near(b) ? 14 : 7, TRAV)
    b.at(0, 0.14, 0, () => {
      const n = near(b) ? 16 : L ? 9 : 6, r = P.r, h = P.h - 0.14
      b.lathe(L ? [[r * 1.1, 0, 0.8], [r * 1.1, 0.07], [r, 0.12], [r * 0.98, h - 0.15, 0.9], [r * 1.12, h - 0.08], [r * 1.12, h], [r * 0.82, h], [r * 0.8, h - 0.35, 0.4], [0, h - 0.35, 0.4]] : [[r, 0], [r * 1.08, h], [0, h - 0.1]], n, L ? [PALE, PALE, S.luna, PALE, PALE, PALE, dim(PALE, 0.6), 0x4a3a30] : PALE)
      if (near(b)) { K.swags(b, K.arcOut(0, 0, r, 0), -pi * r, pi * r, 0.2, 0.36, { wide: (tau * r) / 5, color: 0x6f8a3c, disc: 0xc98a3e, h: 0.025 }); for (let i = 0; i < 5; i++) b.at(0, 0, 0, () => b.at(0, 0.5, r + 0.02, () => { for (const s of SIDES) b.limb([s * 0.03, -0.1, 0], [s * 0.09, 0.09, 0], 0.014, 0.014, 0xc98a3e, 3, false); b.box(0, 0.05, 0, 0.15, 0.02, 0.02, 0xc98a3e, 'ft') }), ((i + 0) * tau) / 5) } // lyres between the garlands, as on the coins
    })
  })
  if (L) b.at(P.x + 0.1, 0, -0.98, () => K.person(b, { long: true, tunic: 0xe9dcc2, cloak: 0x7a3a2a, hair: 0x8a8178, board: true })) // a lender with his tablets
  else b.box(P.x + 0.1, 0, -0.98, 0.7, 1.9, 0.42, 0xe9dcc2, 'fblrt')
}
export default {
  id: 'mark4', kind: 'grand', name: 'Arch of Fabius', sub: 'Sacra Via, as it may have looked in 49 BC',
  notes: [
    { kind: 'known', text: 'The first arch of its kind in or near the Forum. Quintus Fabius Maximus put it up in 121 BC, after beating the Allobroges of Gaul.' },
    { kind: 'known', text: 'It stood in 49 BC. The builder’s grandson had repaired it only seven or eight years before, and his name was on it.' },
    { kind: 'known', text: 'Crassus joked that Memmius thought himself so tall that he ducked under this arch on his way down to the Forum.' },
    { kind: 'known', text: 'Cicero knew it as the place where the crowd shoves you: “I am pushed against the arch of Fabius.”' },
    { kind: 'guessed', text: 'The stone, the size and the single opening. Almost nothing of the arch can be identified today. Even its exact place is debated: probably north of the Regia.' },
    { kind: 'likely', text: 'Three statues: Fabius, Aemilius Paullus and Scipio Africanus, the family’s great names. Inscriptions to all three were found; that they stood on top is only one possibility.' },
    { kind: 'known', text: 'Libo’s well-head, a stone ring round a spot hit by lightning, was near this arch. Moneylenders met there. Its garland and lyres are on coins of 62 BC.' },
    { kind: 'guessed', text: 'The Gauls’ shields and trumpets, the red letters, the notice, and the man with his tablets.' },
  ],
  pieces: { arch: { w: 16, d: 3.3, h: 10.8, cell: 0.2, reach: 7, draw: arch }, statues: { cell: 0.1, draw: statues }, beside: { cell: 0.12, draw: beside } },
}
