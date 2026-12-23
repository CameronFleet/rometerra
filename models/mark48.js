// The four-way arch in the Velabrum (fourth century AD), called the Arch of Janus: four piers of reused marble, a cross vault, two rows of niches on every side. One piece. All measures come from D in gallery/plan/mark48.js.
import * as K from '../kit/forum.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import { groin } from '../kit/hall.js'
import { dim } from '../kit/parts.js'
import { D, DROVER } from '../gallery/plan/mark48.js'
const pi = Math.PI, { sin, cos } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const MARBLE = [1.04, 0.99, 0.85], WARM = [1.02, 0.9, 0.66], WHITE = [1.16, 1.12, 0.98], SHADE = 0x6b5a50, DEEP = 0x45383a, BRICK = 0xb0603c, TILE = [0xc55230, 0xcf5935, 0xd9683c]
const FACES = [0, pi / 2, pi, -pi / 2]
function arch(b) {
  const L = b.level, N = near(b), { X, r, spring, body, cornice, plinth, string } = D
  FACES.forEach((yaw, f) => {
    const m = faceTo(sin(yaw) * X, cos(yaw) * X, yaw)
    for (const s of SIDES) { const a = s > 0 ? r : -X, c = s > 0 ? X : -r; K.ashlar(b, m, a, c, L ? plinth : 0, spring, b.jit(MARBLE, 0.02), { course: 0.9, block: 1.5, vary: 0.075 }) }
    K.overArch(b, m, r, spring, X, body, MARBLE, { n: 14, vary: 0.012 }); K.archWay(b, m, r, spring, X - r, WARM, WARM, 8)
    if (N) K.wedges(b, m, r, 0.36, spring, WHITE, { n: 11, other: WARM, h: 0.07 })
    if (N) for (const s of SIDES) for (let i = 0; i < 6; i++) { const v = plinth + ((spring - plinth) * i) / 6, q = v + (spring - plinth) / 6; b.quad(...((p) => (s > 0 ? p.reverse() : p))([m(s * (r - 0.012), v, -X + r), m(s * (r - 0.012), v, 0), m(s * (r - 0.012), q, 0), m(s * (r - 0.012), q, -X + r)].reverse()), b.jit(i % 2 ? MARBLE : WARM, 0.07), 0.8, 1, 1, 0.8) }
    if (N) for (const s of SIDES) { // the springing, a band in the passages only, so that it does not cut the upper niches
      const q = (y0, h0, y1, h1, c) => { const p = [m(s * (r - h0), y0, 0.02), m(s * (r - h0), y0, r - X), m(s * (r - h1), y1, r - X), m(s * (r - h1), y1, 0.02)]; b.quad(...(s > 0 ? p.reverse() : p), c) }; q(spring - 0.32, 0.01, spring - 0.26, 0.1, dim(WHITE, 0.7)); q(spring - 0.26, 0.1, spring - 0.04, 0.1, WHITE); q(spring - 0.04, 0.1, spring, 0.01, WHITE)
    }
    niches(b, m, f)
    // the goddess on the keystone
    if (L) on(b, m, 0, spring + r - 0.12, 0, () => { b.box(0, 0, 0, 0.62, 1.5, 0.3, WHITE, 'flrd'); if (N) b.at(0, 0.1, 0.24, () => K.figure(b, 'lady', { stone: WHITE, robe: MARBLE, cloak: f % 2 ? 0xc77a55 : 0x7f9f92, fine: 0, spear: f < 2 }), 0, 1.3) })
    else pane(b, m, -0.3, 0.3, spring + r - 0.12, spring + r + 1.3, 0.05, WHITE)
    // attic
    const A = D.attic, k = faceTo(sin(yaw) * A.x, cos(yaw) * A.x, yaw); pane(b, k, -A.x, A.x, cornice, A.top, 0, MARBLE); if (L) { K.framed(b, k, -2.5, 2.5, cornice + 0.45, A.top - 0.45, WHITE, WARM, { t: 0.14, h: 0.05 }); for (const s of SIDES) K.framed(b, k, s * 3.55 - 0.65, s * 3.55 + 0.65, cornice + 0.45, A.top - 0.45, WARM, MARBLE, { t: 0.1, h: 0.03 }) }
    // roof: a low pyramid of tiles
    const n = N ? 5 : 1, e = A.x + 0.32, h = D.peak - A.top - 0.1, P = (t, u) => k(u * e * (1 - t), A.top + 0.1 + h * t, 0.32 - e * t); for (let i = 0; i < n; i++) { const t = i / n, q = (i + 1) / n, c = L ? b.jit(TILE[i % 3], 0.03) : TILE[1]; if (q < 1) b.quad(P(t, -1), P(t, 1), P(q, 1), P(q, -1), c); else b.tri(P(t, -1), P(t, 1), P(1, 0), c) }
  })
  groin(b, -r, r, -r, r, spring, r, WARM, { n: 8 })
  // plinth, string course, springing, cornices
  for (const s of SIDES) for (const e of SIDES) {
    const x0 = Math.min(s * r, s * X), x1 = Math.max(s * r, s * X), z0 = Math.min(e * r, e * X), z1 = Math.max(e * r, e * X), ring = (p, c) => b.frame(p, x0, x1, z0, z1, c, 9)
    ring(L ? [[0.2, 0, 0.75], [0.2, plinth - 0.22], [0.1, plinth - 0.12], [0.1, plinth - 0.04], [0, plinth]] : [[0.2, 0], [0, plinth]], WARM); if (L) { ring([[0, string, 0.75], [0.16, string + 0.1], [0.16, string + 0.26], [0, string + 0.3]], WHITE) }
  }
  b.frame(L ? [[0, body, 0.7], [0.1, body + 0.1], [0.1, body + 0.28], [0.44, body + 0.42, 0.75], [0.5, body + 0.72], [0, cornice]] : [[0, body], [0.5, body + 0.7], [0, cornice]], -X, X, -X, X, L ? [WARM, WHITE, MARBLE, WHITE, WARM] : WHITE, 99); K.slab(b, -X, X, -X, X, cornice, WARM)
  const A = D.attic; b.frame([[0, A.top - 0.2, 0.75], [0.3, A.top], [0.32, A.top + 0.1]], -A.x, A.x, -A.x, A.x, [WHITE, WHITE], 99); if (L) b.at(0, D.peak - 0.15, 0, () => b.lathe([[0.2, 0], [0.26, 0.16], [0.1, 0.34], [0, 0.6]], N ? 7 : 4, WHITE))
  for (const s of SIDES) K.torch(b, s * r, 3.0, -s * 3.6, (-s * pi) / 2, { power: 7, halo: 0.9 }) // two in the lane, above everybody's head
  if (!L) return
  b.at(DROVER[0], 0, DROVER[1], () => K.person(b, { tunic: 0xd9892f, cloak: 0x4d6fa3, hair: 0x2a1610, staff: true }), 1.9) // a drover waits in the shade
}
function niches(b, m, f) { // forty-eight in all; sixteen, on two sides, were never finished
  const L = b.level, N = near(b), Q = D.niche, w = Q.w / 2
  for (const s of SIDES) Q.us.forEach((u0, k) => { const u = s * u0; for (const v of Q.rows) {
    const y = v + Q.h - w, done = f % 2 === 0 || k === 2; if (!L) { pane(b, m, u - w, u + w, v, v + Q.h, 0.03, SHADE); continue }
    if (!done) { pane(b, m, u - w, u + w, v, v + Q.h, 0.025, [0.8, 0.7, 0.54]); continue }
    pane(b, m, u - w, u, v, y, 0.03, DEEP, 1, 0.8, 0.8, 1); pane(b, m, u, u + w, v, y, 0.03, SHADE, 0.75, 1.15, 1.15, 0.75)
    const n = N ? 5 : 3; for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n; b.tri(m(u, y, 0.03), m(u + cos(a) * w, y + sin(a) * w, 0.03), m(u + cos(c) * w, y + sin(c) * w, 0.03), i % 2 ? WARM : [0.84, 0.72, 0.55]) } // the shell
    pane(b, m, u - w - 0.06, u + w + 0.06, v - 0.13, v, 0.07, WHITE); if (N) b.quad(m(u - w - 0.06, v, 0.07), m(u + w + 0.06, v, 0.07), m(u + w + 0.06, v, 0), m(u - w - 0.06, v, 0), WHITE)
  } })
}
export default {
  id: 'mark48', kind: 'grand', name: 'Four-way Arch', sub: 'Called the Arch of Janus, about AD 350',
  notes: [
    { kind: 'known', text: 'Not here in 49 BC. It is some four hundred years younger, one of the last arches Rome built, and it still stands.' },
    { kind: 'known', text: 'Four piers, four openings, a cross vault. It is named after Janus because he looks more than one way. The Romans called it something else.' },
    { kind: 'likely', text: 'It may be the Arch of the Divine Constantine in an old list of Rome’s buildings. Others say it only gave the cattle dealers shelter.' },
    { kind: 'known', text: 'Much of its marble was taken from older buildings. It has 48 niches for statues. Sixteen were never finished.' },
    { kind: 'known', text: 'Goddesses look down from the keystones. Rome and Minerva are certain. The other two may be Juno and Ceres.' },
    { kind: 'guessed', text: 'The top. A storey above the arches was pulled down around 1830, because people took it for a later fort. The pointed roof is a guess.' },
  ],
  pieces: { arch: { w: 11.6, d: 11.6, h: 16.2, cell: 0.24, reach: 8, draw: arch } },
}
