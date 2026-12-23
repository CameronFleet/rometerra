// The Great Altar of Hercules (Ara Maxima) in the cattle market: old tufa blocks, a broad altar with its fire, Hercules in bronze beside it. One piece. All measures come from D in gallery/plan/maxima.js.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, on } from '../kit/forum.js'
import { dim, C, lamp } from '../kit/parts.js'
import { D } from '../gallery/plan/maxima.js'
const pi = Math.PI, { sin, cos } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const TUFA = 0xb08a5c, OLD = 0x9a7650, PALE = 0xd8b987, BRONZE = [0.86, 0.5, 0.17], SKIN = 0xd9a24a, TRAV = S.travertine
function altar(b) {
  const L = b.level, N = near(b), A = D.altar, G = D.god, top = D.n * D.rise
  // four steps all round, of long worn blocks
  for (let i = 0; i < D.n; i++) {
    const X = D.X - i * D.tread, Z = D.Z - i * D.tread, y = i * D.rise
    if (!L) { if (i === 0) b.box(0, 0, D.cz, 2 * X, D.rise * 2, 2 * Z, TUFA, 'fblrt'); if (i === 2) b.box(0, y, D.cz, 2 * X, D.rise * 2, 2 * Z, PALE, 'fblrt'); continue }
    for (const [m, l] of [[faceTo(0, D.cz + Z, 0, y), X], [faceTo(0, D.cz - Z, pi, y), X], [faceTo(X, D.cz, pi / 2, y), Z], [faceTo(-X, D.cz, -pi / 2, y), Z]]) { const n = N ? Math.round(l) : 1; for (let k = 0; k < n; k++) { const u = -l + (2 * l * k) / n, w = u + (2 * l) / n, c = b.jit(i % 2 ? OLD : TUFA, 0.09); b.quad(m(u, 0, 0), m(w, 0, 0), m(w, D.rise, 0), m(u, D.rise, 0), dim(c, 0.86)); if (i < D.n - 1) b.quad(m(u, D.rise, 0), m(w, D.rise, 0), m(Math.min(w, l - D.tread), D.rise, -D.tread), m(Math.max(u, -l + D.tread), D.rise, -D.tread), c) } }
  }
  if (L) { const X = D.X - (D.n - 1) * D.tread, Z = D.Z - (D.n - 1) * D.tread, nx = N ? 6 : 1, nz = N ? 4 : 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) K.slab(b, -X + (2 * X * i) / nx, -X + (2 * X * (i + 1)) / nx, D.cz - Z + (2 * Z * j) / nz, D.cz - Z + (2 * Z * (j + 1)) / nz, top, b.jit(PALE, 0.07)) }
  // the altar: broad, with the swelling outline of the old altars of Latium
  b.at(A.x, top, A.z, () => {
    const p = L ? [[0.34, 0, 0.75], [0.34, 0.2], [0.24, 0.36], [0.02, 0.5, 0.7], [-0.12, 0.72], [-0.12, 0.84, 0.8], [0.04, 0.98], [0.26, 1.12], [0.32, 1.24], [0.32, A.h]] : [[0.34, 0], [-0.1, 0.75], [0.32, 1.15], [0.32, A.h]]
    b.frame(p, -A.w, A.w, -A.d, A.d, L ? [TRAV, TUFA, TUFA, OLD, OLD, TUFA, TUFA, TRAV, TRAV] : [TUFA, TUFA, TRAV], N ? 1.3 : 9); K.slab(b, -A.w - 0.32, A.w + 0.32, -A.d - 0.32, A.d + 0.32, A.h, PALE)
    if (L) for (const s of SIDES) { b.box(s * (A.w + 0.14), A.h, 0, 0.3, 0.26, 2 * A.d + 0.5, TRAV, 'fblrt'); if (N) for (const e of SIDES) b.at(s * (A.w + 0.14), A.h + 0.24, e * (A.d + 0.27), () => b.lathe([[0.17, 0], [0.17, 0.06], [0, 0.08]], 7, C.wine), 0, 1, (e * pi) / 2) }
    if (N) for (const [m] of [[faceTo(0, A.d + 0.02)], [faceTo(0, -A.d - 0.02, pi)]]) K.swags(b, m, -A.w + 0.1, A.w - 0.1, 0.95, 0.38, { wide: 1.0, color: 0x6f8a3c, h: 0.1 })
    // wood and fire
    if (L) for (const [z, t] of [[-0.18, 0.1], [0.18, -0.1]]) b.limb([-0.55, A.h + 0.09, z - t], [0.55, A.h + 0.09, z + t], 0.09, 0.08, 0x5a3526, N ? 5 : 3); if (N) for (const x of [-0.3, 0.28]) b.limb([x, A.h + 0.24, -0.36], [x + 0.06, A.h + 0.24, 0.36], 0.08, 0.07, 0x6d3c24, 5)
    b.lit(1.7, () => { for (const [x, z, h, r] of L ? [[0, 0, 0.95, 0.24], [0.28, 0.06, 0.6, 0.17], [-0.28, -0.05, 0.68, 0.18]] : [[0, 0, 0.95, 0.4]]) b.at(x, A.h + 0.12, z, () => b.lathe([[r * 0.7, 0], [r, h * 0.3], [0, h]], L ? 5 : 3, L ? [C.ember, C.flame] : C.flame)) })
  })
  lamp(b, A.x, top + A.h + 0.7, A.z, 9, 1.2)
  // Hercules: bronze, with lion skin and club
  b.at(G.x, top, G.z, () => {
    b.at(0, 0, 0, () => K.pedestal(b, G.w, G.h, G.w, { stone: TRAV, trim: PALE })); b.at(0, G.h, 0, () => {
      K.figure(b, 'hero', { stone: BRONZE, robe: SKIN, cloak: SKIN, spear: false, fine: N ? 2 : 0 }); if (!L) return
      b.limb([-0.25, 0.47, 0.17], [-0.3, 0.02, 0.2], 0.022, 0.05, 0x7d452a, N ? 6 : 4) // the club, heavy end down
      b.limb([-0.15, 0.8, 0.02], [0.15, 0.8, 0.03], 0.05, 0.05, SKIN, 4, false); b.limb([0.14, 0.8, -0.03], [0.2, 0.3, -0.07], 0.06, 0.075, SKIN, 5); if (N) { b.limb([0.2, 0.32, -0.07], [0.24, 0.1, -0.06], 0.02, 0.014, dim(SKIN, 0.8), 4, false); b.at(0, 0.965, -0.012, () => b.lathe([[0.075, -0.07], [0.078, 0.01], [0, 0.065]], 7, SKIN, pi * 0.32, pi * 1.68)); for (const s of SIDES) b.blob(s * 0.05, 1.025, -0.01, 0.018, 0.022, 0.014, SKIN, 4) }
    }, 0, D.god.tall)
  })
  if (!L) return
  for (const s of SIDES) for (const e of SIDES) if (!(s < 0 && e > 0)) b.at(s * 4.78, 0, D.cz + e * 3.4, () => b.box(0, 0, 0, 0.3, 0.95, 0.24, b.jit(TRAV, 0.06), 'fblrt')) // old boundary stones at the corners
  // the man leading the rite, bareheaded as the rite here asked, and a dealer with a calf
  b.at(D.priest[0], top, D.priest[1], () => K.person(b, { long: true, tunic: S.ivory, cloak: 0xb8432f, hair: 0x5a4638, carry: () => b.at(0, 0, 0, () => b.lathe([[0.05, 0], [0.16, 0.1], [0.17, 0.16], [0, 0.1]], N ? 7 : 4, 0x9a6238)) }), pi)
  b.at(D.trader[0], 0, D.trader[1], () => K.person(b, { tunic: 0x6d8a4a, staff: true, hair: 0x3c231b }), -0.5); b.at(D.calf[0], 0, D.calf[1], () => K.ox(b, { coat: 0xc98a5a, calf: true, wreath: 0x7d9a40 }), 0, 0.78)
}
export default {
  id: 'maxima', kind: 'grand', name: 'Great Altar of Hercules', sub: 'Ara Maxima, in the cattle market',
  notes: [
    { kind: 'known', text: 'The oldest place of Hercules in Rome. It was here in 49 BC, burned in Nero’s fire and was built again.' },
    { kind: 'known', text: 'The story: the giant Cacus stole some of Hercules’ cattle and dragged them backwards into his cave. Hercules killed him. Ovid says Hercules set up the altar himself; others say King Evander.' },
    { kind: 'known', text: 'Every year the city praetor offered a heifer to Hercules for the whole people. Men led the rite here bareheaded, in the Greek way. Women were kept out of it.' },
    { kind: 'likely', text: 'One family, the Potitii, is said to have served the altar for centuries. In 312 BC they handed the work over to public slaves.' },
    { kind: 'likely', text: 'Big tufa blocks under the church of Santa Maria in Cosmedin may be what it stood on. Not everybody agrees.' },
    { kind: 'known', text: 'Pliny knew a very old statue of Hercules in this market. It was dressed as a general whenever there was a triumph.' },
    { kind: 'guessed', text: 'The altar’s shape, taken from old altars elsewhere in Latium, its size, the steps, and the look and place of the statue.' },
  ],
  pieces: { altar: { w: 10, d: 8.75, h: 4.9, cell: 0.16, reach: 6, draw: altar } },
}
