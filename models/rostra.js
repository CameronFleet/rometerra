// The Rostra Augusti at the head of the Forum, in the form Augustus gave it. `platform` (marble front, stair, balustrade), `bronzes` (the ships' beaks, the two gilded riders), `things` (legates, sundial, bench, torches).
// All measures come from D in gallery/plan/rostra.js. The riders are those of January 49 BC: Sulla and Pompey, taken down the year after.
import * as K from '../kit/forum.js'
import { rail as posts } from '../kit/hall.js'
import { bookBox, scroll } from '../kit/villa.js'
import { steps } from '../kit/temple.js'
import { C, dim, mix, bar } from '../kit/parts.js'
import { D } from '../gallery/plan/rostra.js'
const pi = Math.PI, { STONE: S, range, faceTo, pane, on } = K, { sin, cos, min, max } = Math
const F = D.high, ST = D.stair, Z = D.front, B = D.back, X = D.X, SIDES = [1, -1], near = (b) => b.level === 2
const MARBLE = S.luna, PALE = S.ivory, TRAV = S.travertine, GREY = S.bardiglio, BRONZE = 0x8a5a2c, GREEN = 0x5d8068, GILT = [1.12, 0.7, 0.18]
const FRONT = faceTo(0, Z), LEFT = faceTo(-X, 0, -pi / 2), RIGHT = faceTo(X, 0, pi / 2) // on LEFT u runs to +z, on RIGHT to -z
const xs = (q) => range(q.n).map((i) => (i - (q.n - 1) / 2) * q.gap)

// A balustrade of pierced marble: hall.js draws posts, handrail and the shaded ground; the net of slanting bars is ours, on both faces.
function rail(b, m, us, y, high, o) {
  if (!near(b)) return posts(b, m, us, y, high, o)
  b.level = 1; posts(b, m, us, y, high, o); b.level = 2
  const back = (u, v, h) => m(-u, v, -o.thick - h), v0 = y + 0.1, v1 = y + high - 0.16, H = v1 - v0, w = 0.032
  for (let i = 0; i < us.length - 1; i++) {
    const a = us[i] + o.post / 2, c = us[i + 1] - o.post / 2, n = max(2, Math.round((c - a) / 0.36)), W = (c - a) / n
    for (const [q, p0, p1] of [[m, a, c], [back, -c, -a]]) {
      pane(b, q, p0, p1, y, v0, -0.03, o.lattice)
      for (let k = 0; k < n; k++) for (const [v, V] of [[v0, v0 + H / 2], [v0 + H / 2, v1]]) for (const f of [0, 1]) { const l = p0 + k * W, r = l + W, [s, e] = f ? [v, V] : [V, v], d = -0.03 + f * 0.004; b.quad(q(l, s - w, d), q(r, e - w, d), q(r, e + w, d), q(l, s + w, d), f ? o.lattice : dim(o.lattice, 0.9)) }
    }
  }
}
function platform(b) {
  const L = b.level, plan = [[-X, ST.wall], [-X, Z], [X, Z], [X, B], [ST.to, B]], foot = 0.5, crown = 0.34
  const face = (m, u0, u1) => {
    K.ashlar(b, m, u0, u1, L ? foot : 0, F - (L ? crown : 0.2), MARBLE, { course: 0.7, block: 1.6, vary: 0.035 })
    if (L) pane(b, m, u0, u1, 1.47, 1.57, 0.035, GREY) // a grey band between the two rows
  }
  if (L) for (const [m, us] of [[FRONT, [-X + 0.17, X - 0.17]], [LEFT, [Z - 0.17]], [RIGHT, [0.17 - Z, -B - 0.17]]]) for (const u of us) bar(b, m, u, foot, u, F - crown, 0.34, 0.05, PALE) // a flat pillar on each corner
  face(FRONT, -X, X); face(LEFT, ST.wall, Z); face(RIGHT, -Z, -B); face(faceTo(0, B, pi), -X, -ST.to)
  K.around(b, plan, L ? [[0.26, 0, 0.8], [0.26, 0.2], [0.2, 0.24, 0.75], [0.16, 0.34], [0.05, 0.42, 0.85], [0, foot]] : [[0.24, 0, 0.85], [0, foot]], [PALE, PALE, S.shade, PALE], { open: true })
  K.around(b, plan, L ? [[0, F - crown, 0.7], [0.07, F - 0.28], [0.09, F - 0.2, 0.7], [0.2, F - 0.12], [0.2, F]] : [[0, F - 0.3, 0.7], [0.2, F - 0.12], [0.2, F]], [PALE, S.shade, PALE, PALE], { open: true })
  K.lid(b, [[-X - 0.2, Z + 0.2], [X + 0.2, Z + 0.2], [X + 0.2, Z], [X + 0.2, B - 0.2], [ST.to, B - 0.2], [ST.to, ST.wall], [-X - 0.2, ST.wall]], F - 0.012, near(b) ? 0xb79c6c : TRAV)
  if (near(b)) { // travertine slabs
    const floor = (x0, x1, z0, z1, nx, nz) => K.paving(b, { x0, x1, z0, z1, y: F, nx, nz, joint: 0.014, bed: 0xb79c6c, color: () => b.jit(TRAV, 0.05) })
    floor(-X, ST.to, ST.wall, Z, 5, 3); floor(ST.to, X, ST.wall, Z, 6, 3); floor(ST.to, X, B, ST.wall, 6, 2)
  }
  // the stair along the back: its flight, the wall beside it, and the parapet that climbs with it
  b.at(ST.to, 0, (ST.wall + B) / 2, () => steps(b, { x0: -(ST.wall - B) / 2 + ST.rail, x1: (ST.wall - B) / 2, z: 0, n: ST.n, stone: TRAV, long: 1.1 }), -pi / 2) // coming down towards -x
  K.ashlar(b, faceTo(0, ST.wall, pi), -ST.to, X, 0, F, S.shade, { course: 0.7, block: 1.6, vary: 0.05 })
  const k = D.rise / D.tread, n = near(b) ? 8 : L ? 4 : 2, top = (x) => D.rise + (x - ST.from) * k + D.rail.high, out = faceTo(0, B, pi), inn = faceTo(0, B + ST.rail, 0)
  for (let i = 0; i < n; i++) {
    const a = ST.from + ((ST.to - ST.from) * i) / n, c = ST.from + ((ST.to - ST.from) * (i + 1)) / n, q = b.jit(MARBLE, L ? 0.03 : 0), low = (x) => max(0, top(x) - D.rail.high - 0.25)
    b.quad(out(-c, 0, 0), out(-a, 0, 0), out(-a, min(top(a), F + D.rail.high), 0), out(-c, min(top(c), F + D.rail.high), 0), q); b.quad(inn(a, low(a), 0), inn(c, low(c), 0), inn(c, min(top(c), F + D.rail.high), 0), inn(a, min(top(a), F + D.rail.high), 0), dim(q, 0.95))
    b.quad([a, min(top(a), F + D.rail.high) + 0.01, B + ST.rail + 0.04], [c, min(top(c), F + D.rail.high) + 0.01, B + ST.rail + 0.04], [c, min(top(c), F + D.rail.high) + 0.01, B - 0.04], [a, min(top(a), F + D.rail.high) + 0.01, B - 0.04], PALE)
    if (L) { b.quad(out(-c, top(c) - 0.13, 0.04), out(-a, top(a) - 0.13, 0.04), out(-a, top(a) + 0.01, 0.04), out(-c, top(c) + 0.01, 0.04), PALE); b.quad(inn(a, top(a) - 0.13, 0.04), inn(c, top(c) - 0.13, 0.04), inn(c, top(c) + 0.01, 0.04), inn(a, top(a) + 0.01, 0.04), PALE) }
  }
  if (L) K.run(b, out, -ST.to, -ST.from, [[0.18, 0, 0.8], [0.18, 0.3], [0.04, 0.42], [0, 0.5]], [PALE, S.shade, PALE], { step: 4, ends: 'r' })
  b.at(ST.from + 0.06, 0, B + 0.09, () => K.pedestal(b, 0.3, 1.32, 0.3, { foot: 0.1, crown: 0.1 }))
  // the balustrade: marble lattice between posts, open in the middle for the speaker
  const o = { stone: PALE, field: near(b) ? 0xa08a72 : 0xd8c4a0, lattice: MARBLE, both: true, post: 0.3, thick: 0.18 }, m = D.rail.mouth, posts = L ? [X - 0.05, 5.5, 4, 2.45, m] : [X - 0.05, m]
  for (const s of SIDES) rail(b, faceTo(0, Z, 0, F), s > 0 ? [...posts].reverse() : posts.map((x) => -x), 0, D.rail.high, o)
  const run = (map, a, c, n) => rail(b, map, range((L ? n : 1) + 1).map((i) => a + ((c - a) * i) / (L ? n : 1)), 0, D.rail.high, o)
  run(faceTo(X, 0, pi / 2, F), -Z + 0.35, -B - 0.35, 4); run(faceTo(-X, 0, -pi / 2, F), ST.wall + 0.2, Z - 0.35, 2); run(faceTo(0, B, pi, F), -X + 0.35, -ST.to - 0.2, 5)
  if (L) run(faceTo(0, ST.wall + 0.18, pi, F), -ST.to + 0.15, X - 0.35, 4) // and along the open side of the stair
  for (const s of SIDES) if (near(b)) b.at(s * m, F + D.rail.high, Z - 0.09, () => { b.lathe([[0.07, 0], [0.16, 0.12], [0.15, 0.24], [0, 0.34]], 8, GILT) }) // gilt knobs beside the gap
}
function bronzes(b) {
  const q = D.beaks, one = (m, u, v, i) => on(b, m, u, v, 0, () => { // the oldest are green with age, the newer ones still bright
    const old = (i * 7) % 5 === 1
    if (near(b)) b.box(0, -0.4, 0, 0.66, 0.92, 0.05, dim(old ? GREEN : BRONZE, 0.75), 'flrt')
    K.beak(b, q.long, { metal: old ? GREEN : i % 3 ? 0x9a6430 : BRONZE, edge: old ? 0x86a080 : 0xd39a46, wood: 0x6a3a26 })
  })
  xs(q.upper).forEach((x, i) => one(FRONT, x, q.upper.y, i)); xs(q.lower).forEach((x, i) => one(FRONT, x, q.lower.y, i + 3))
  for (const [m, s] of [[LEFT, 1], [RIGHT, -1]]) q.side.forEach(([z, y], i) => one(m, s * z, y, i + (s > 0 ? 1 : 5)))
  const R = D.riders
  for (const s of SIDES) b.at(s * R.x, F, R.z, () => {
    K.pedestal(b, R.w, R.h, R.d, { stone: MARBLE, trim: PALE, panel: s > 0 ? 0x7c3a42 : 0x3f5f6c })
    b.at(0, R.h, -0.12, () => { K.horse(b, { coat: GILT, lift: s, cloth: near(b) ? dim(GILT, 0.55) : null }); b.at(0, 0.5, -0.06, () => K.rider(b, { metal: GILT, cloak: dim(GILT, 0.78), flesh: mix(GILT, S.bronze, 0.25), arm: s > 0 ? 'up' : 'rein', dress: s > 0 ? 'armour' : 'toga' }), 0, 1.02) }, 0, R.k)
    if (near(b)) for (const w of [0.42, 0.3]) pane(b, faceTo(0, R.d / 2 - 0.07), -w, w, w > 0.4 ? 0.62 : 0.42, w > 0.4 ? 0.74 : 0.52, 0.04, GILT) // two lines of an inscription
  })
}
function things(b) {
  // three envoys killed in the service of Rome: Octavius, life size, between two of the old three-foot statues
  D.legates.forEach(([x, h], i) => b.at(x, F, D.legateZ, () => { const p = h > 1 ? 0.62 : 1.15; K.pedestal(b, 0.52, p, 0.46, { stone: h > 1 ? GREY : S.tufa, trim: h > 1 ? PALE : S.travertine }); const c = h > 1 ? 0xa06a34 : GREEN; b.at(0, p, 0, () => K.figure(b, 'toga', { stone: c, robe: c, cloak: dim(c, 0.85), metal: dim(c, 1.2) }), i === 0 ? 0.15 : i === 2 ? -0.15 : 0, h) }))
  // the first public sundial, on a column beside the old Rostra
  b.at(D.dial[0], F, D.dial[1], () => {
    b.box(0, 0, 0, 0.66, 0.14, 0.66, S.tufa, 'fblrt'); b.lathe(b.level ? [[0.25, 0.14], [0.2, 0.26], [0.17, 1.62], [0.27, 1.76], [0.27, 1.84], [0, 1.84]] : [[0.24, 0.14], [0.2, 1.84]], near(b) ? 10 : 5, S.travertine)
    b.at(0, 1.84, 0, () => { b.box(0, 0, -0.03, 0.62, 0.12, 0.5, PALE, 'fblrt'); if (!b.level) return b.box(0, 0.12, 0, 0.6, 0.42, 0.4, PALE)
      const n = near(b) ? 8 : 4, P = (i, r, z, y = 0) => { const a = pi + (pi * i) / n; return [cos(a) * r, 0.52 + sin(a) * r + y, z] } // a hollowed block, the hours cut into its curve
      for (let i = 0; i < n; i++) { b.quad(P(i, 0.25, 0.2), P(i, 0.25, 0.2), P(i + 1, 0.25, 0.2), P(i + 1, 0.05, -0.14), 0xd9b98a); b.tri(P(i, 0.25, 0.2), P(i + 1, 0.25, 0.2), P(i, 0.04, -0.15), i % 2 ? 0xe3c596 : 0xcfa977) }
      for (let i = 0; i < n; i++) { const e = (k) => [-0.31 + (0.62 * k) / n, 0.12, 0.2]; b.quad(e(i), e(i + 1), P(i + 1, 0.25, 0.2), P(i, 0.25, 0.2), PALE) }
      b.box(0, 0.12, -0.05, 0.62, 0.42, 0.5, PALE, 'blr'); b.quad([-0.31, 0.54, -0.14], [0.31, 0.54, -0.14], [0.31, 0.54, -0.3], [-0.31, 0.54, -0.3], PALE); for (const s of SIDES) b.quad(...((q) => (s > 0 ? q : q.reverse()))([[s * 0.25, 0.54, 0.2], [s * 0.31, 0.54, 0.2], [s * 0.31, 0.54, -0.14], [s * 0.25, 0.54, -0.14]]), PALE)
      if (near(b)) b.limb([0, 0.55, -0.15], [0, 0.57, 0.14], 0.022, 0.006, S.bronze, 4) })
  }, 0)
  // the tribunes' long low bench, and a box of rolls beside it
  b.at(D.bench[0], F, D.bench[1], () => {
    b.box(0, 0.4, 0, 2.5, 0.09, 0.52, 0x8a4c2c, 'fblrtd'); if (!b.level) return
    for (const x of [-1.05, 0, 1.05]) for (const z of [-0.17, 0.17]) b.box(x, 0, z, 0.1, 0.4, 0.1, 0x6d3c24, 'fblr')
    if (near(b)) { b.box(0, 0.29, 0.21, 2.0, 0.06, 0.05, 0x6d3c24, 'fbtd'); b.at(-1.6, 0, 0.1, () => bookBox(b, 0.22, 0.36, { seed: 5 })); b.at(0.7, 0.49, 0, () => scroll(b, 0.42, 0.05), 0.5) }
  })
  for (const x of [-5.5, -2.45, 2.45, 5.5]) K.torch(b, x, F + 0.5, Z + 0.08, 0, { power: 5, halo: 0.9 })
}
export default {
  id: 'rostra', kind: 'grand', name: 'Rostra', sub: 'Roman Forum, the speakers’ platform as Augustus finished it',
  notes: [
    { kind: 'known', text: 'The name means beaks: the bronze rams cut from captured warships. The first six came from Antium in 338 BC and gave every later speaker’s platform its name.' },
    { kind: 'known', text: 'In January 49 BC speakers still used the old Rostra beside the Comitium. Caesar moved the platform here a few years later, and Augustus finished it. Our city shows the later one.' },
    { kind: 'known', text: 'A front of about 24 metres and 3 metres high, tufa behind marble, with two rows of beaks. Ours is as high, but only 16 metres long.' },
    { kind: 'known', text: 'Marble rails ran along the front and sides, with a gap in the middle of the front. That is where our speaker stands.' },
    { kind: 'known', text: 'Statues of Pompey and Sulla stood on the Rostra. In 48 BC, when news came that Pompey had lost at Pharsalus, people took them down.' },
    { kind: 'likely', text: 'That these two were the riders. Both men had a statue on horseback, a rare honour. Sulla’s was of gilded bronze. Pompey’s gilding, and who stood left or right, are guesses.' },
    { kind: 'known', text: 'Gnaeus Octavius, killed on an embassy, had his statue on the Rostra. Envoys murdered by Queen Teuta got statues three feet high, as was then the custom.' },
    { kind: 'known', text: 'The first public sundial stood on a column by the old Rostra. It was carried off from Catania in Sicily, so it was wrong for Rome. People obeyed it for 99 years.' },
    { kind: 'likely', text: 'The tribunes’ long bench. It stands on the Rostra on a coin of 45 BC.' },
    { kind: 'guessed', text: 'The stair. The real one was a curved flight behind the whole platform. Our ground is too shallow for that, so it climbs along the back.' },
    { kind: 'guessed', text: 'How many beaks there were in each row, the few on the short sides, which are green with age, and the torches.' },
  ],
  pieces: {
    platform: { w: 16, d: 6.7, h: 3.9, cell: 0.2, draw: platform },
    bronzes: { cell: 0.14, reach: 6, draw: bronzes },
    things: { cell: 0.14, reach: 6, draw: things },
  },
}
