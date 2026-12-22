// The so-called Temple of Romulus on the Sacra Via, about AD 310, at about 0.4 of its size. `round` (the round room under its dome), `front` (the hollow front with niches, the bronze doors between red porphyry columns), `halls` (the two side rooms), `things` (statues, fires).
// All measures come from D in gallery/plan/mark2.js.
import * as K from '../kit/forum.js'
import * as T from '../kit/temple.js'
import { STONE as S, faceTo, pane, on } from '../kit/forum.js'
import { C, dim, mix, lamp } from '../kit/parts.js'
import { D } from '../gallery/plan/mark2.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, sqrt, abs, max, min } = Math, SIDES = [1, -1], near = (b) => b.level === 2
const A = D.arc, H = D.hall, O = D.round, G = D.door, N = D.niche
const MARBLE = [1.1, 1.05, 0.84], PALE = S.luna, IVORY = S.ivory, PLASTER = 0xd9b98a, PORPHYRY = 0x8c2f36, SEA = 0x9db795, YELLOW = 0xdda94c, GREEN = 0x3d6b56, DOOR = 0x6fae8e, GILT = [1.12, 0.7, 0.18], TILE = 0xc2613a
const hollow = (u, v, h) => { const a = u / A.r; return [(A.r - h) * sin(a), v, A.z - (A.r - h) * cos(a)] } // along the front: u from its middle, h out to the street
const U = A.a * A.r, around = (u, v, h) => { const a = u / O.r; return [(O.r + h) * sin(a), v, O.z + (O.r + h) * cos(a)] }

function round(b) {
  const L = b.level, n = near(b) ? 20 : L ? 14 : 7, c = pi * O.r, w = (2 * c) / n
  for (let i = 0; i < n; i++) { // plastered brick, seen above the front and from behind
    const u = -c + i * w, back = abs(u + w / 2) > c * 0.42, y0 = back ? 0 : A.high - 0.02; pane(b, around, u, u + w, L && back ? 0.55 : y0, O.wall, 0, b.jit(PLASTER, L ? 0.04 : 0))
    if (L && back) { pane(b, around, u, u + w, 0, 0.5, 0.06, S.travertine); b.quad(around(u, 0.5, 0.06), around(u + w, 0.5, 0.06), around(u + w, 0.55, 0), around(u, 0.55, 0), S.travertine) }
    if (near(b) && back && i % 2 === 0) { pane(b, around, u + w * 0.2, u + w * 0.8, 4.35, 5.15, 0.015, IVORY); pane(b, around, u + w * 0.3, u + w * 0.7, 4.45, 5.05, 0.03, 0x5a3a2c) } // small windows with shutters
  }
  b.at(0, 0, O.z, () => {
    const r = O.r, y = O.wall, d = O.crown - y - 0.62
    b.lathe(L ? [[r, y - 0.3, 0.7], [r + 0.08, y - 0.24], [r + 0.08, y - 0.14, 0.7], [r + 0.22, y - 0.08], [r + 0.22, y + 0.02], [r - 0.06, y + 0.08], [r - 0.06, y + 0.24], [r - 0.26, y + 0.26], [r - 0.26, y + 0.42], [r - 0.46, y + 0.44], [r - 0.46, y + 0.6]] : [[r, y - 0.25], [r + 0.2, y], [r - 0.4, y + 0.5]], n, L ? [IVORY, PALE, IVORY, PALE, IVORY, MARBLE, IVORY, MARBLE, IVORY, MARBLE] : [PALE, IVORY])
    const R0 = r - (L ? 0.48 : 0.4), y0 = y + (L ? 0.58 : 0.5), m = near(b) ? 5 : L ? 4 : 2, end = 1.36, P = (i, j) => { const a = (i * tau) / n, t = (end * j) / m; return [sin(a) * cos(t) * R0, y0 + sin(t) * (d + 0.62), cos(a) * cos(t) * R0] }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), L ? b.jit(j % 2 ? TILE : dim(TILE, 0.9), 0.07) : TILE)
    const e = cos(end) * R0, q = y0 + sin(end) * (d + 0.62); b.lathe(L ? [[e + 0.1, q - 0.08], [e + 0.1, q + 0.12], [e - 0.04, q + 0.16], [e - 0.06, q], [0, q - 0.02]] : [[e + 0.05, q], [0, q + 0.12]], L ? 10 : 4, L ? [GILT, GILT, dim(GILT, 0.6), 0x4a3028] : GILT) // the bronze ring of its eye
  })
}
function front(b) {
  const L = b.level, uDoor = G.half * 1.02, z0 = hollow(0, 0, 0)[2]
  // wall in upright strips: door, plain, niche, plain, niche, plain
  const marks = [uDoor]; for (const a of N.a) marks.push(a * A.r - N.w / 2, a * A.r + N.w / 2); marks.push(U)
  for (const s of SIDES) for (let i = 0; i < marks.length - 1; i++) {
    const [u0, u1] = [s * marks[i], s * marks[i + 1]].sort((p, q) => p - q), niche = i % 2 === 1, top = A.high - 0.5
    const wall = (v0, v1, c = MARBLE) => pane(b, hollow, u0, u1, v0, v1, 0, b.jit(c, L ? 0.03 : 0))
    if (!L) { wall(0, top); if (niche) pane(b, hollow, u0, u1, N.y0, N.y1, 0.02, YELLOW); continue }
    if (!niche) { wall(0, 1.05); wall(1.05, 3.1); wall(3.1, top); if (near(b) && i === 2) continue; if (near(b) && i && u1 - u0 > 0.3) K.framed(b, hollow, u0 + 0.06, u1 - 0.06, 1.2, 2.95, IVORY, GREEN, { t: 0.06, h: 0.015 }); continue }
    wall(0, N.y0); wall(N.y1, top)
    const m = near(b) ? 5 : 3, c = (u0 + u1) / 2, w = N.w / 2, P = (j, v) => hollow(c - cos((pi * j) / m) * w, v, -sin((pi * j) / m) * w * 0.85)
    for (let j = 0; j < m; j++) { b.quad(P(j, N.y0), P(j + 1, N.y0), P(j + 1, N.y1), P(j, N.y1), dim(YELLOW, 0.75 + 0.08 * j)); b.tri(hollow(c, N.y0, 0), P(j + 1, N.y0), P(j, N.y0), IVORY) }
    if (near(b)) { pane(b, hollow, u0 - 0.06, u1 + 0.06, N.y0 - 0.12, N.y0, 0.09, PALE); b.quad(hollow(u0 - 0.06, N.y0, 0.09), hollow(u1 + 0.06, N.y0, 0.09), hollow(u1 + 0.06, N.y0, 0), hollow(u0 - 0.06, N.y0, 0), PALE); pane(b, hollow, u0 - 0.06, u1 + 0.06, N.y1, N.y1 + 0.13, 0.07, PALE); b.tri(hollow(u0 - 0.1, N.y1 + 0.13, 0.07), hollow(u1 + 0.1, N.y1 + 0.13, 0.07), hollow(c, N.y1 + 0.4, 0.07), PALE) }
  }
  pane(b, hollow, -uDoor, uDoor, G.floor + G.high, A.high - 0.5, 0, MARBLE)
  // foot, band and crowning cornice bend with the wall
  const st = L ? (near(b) ? 0.55 : 0.9) : 1.8, t = A.high
  if (L) for (const s of SIDES) { const [a, c] = s > 0 ? [G.col + 0.3, U] : [-U, -G.col - 0.3]; K.run(b, hollow, a, c, [[0.09, 0, 0.8], [0.09, 0.3], [0, 0.38]], [IVORY, PALE], { step: st }); if (near(b)) K.run(b, hollow, a, c, [[0, 3.42, 0.7], [0.06, 3.47], [0.06, 3.56], [0, 3.58]], [IVORY, PALE, PALE], { step: st }) }
  K.run(b, hollow, -U, U, L ? [[0, t - 0.52, 0.7], [0.05, t - 0.46], [0.05, t - 0.3], [0.2, t - 0.2, 0.75], [0.2, t - 0.08], [0.24, t]] : [[0, t - 0.52], [0.22, t - 0.2], [0.22, t]], L ? [IVORY, PORPHYRY, PALE, IVORY, PALE] : [PALE], { step: st, ends: 'lr' })
  // flat roof behind it, and the plain sides above the halls
  const n = L ? 8 : 4; for (let i = 0; i < n; i++) { const a = -U + (2 * U * i) / n, c = -U + (2 * U * (i + 1)) / n, p = hollow(a, t, 0.24), q = hollow(c, t, 0.24); b.quad(p, q, [q[0], t, O.z], [p[0], t, O.z], dim(S.travertine, 0.95)) }
  for (const s of SIDES) { const e = H.front - 0.02, m = faceTo(s * A.x, 0, (s * pi) / 2), [a, c] = s > 0 ? [-e, -O.z] : [O.z, e]; pane(b, m, a, c, H.high - 0.1, t, 0, MARBLE); pane(b, m, a, c, t - 0.12, t, 0.03, PALE) }
  // the door: steps, red columns on blocks, an old carved beam, leaves of green bronze, one of them ajar
  const m = faceTo(0, z0), y = G.floor
  for (const [k, w] of L ? [[0.62, 1.62], [0.3, 1.5]] : [[0.5, 1.5]]) b.box(0, 0, z0 + k / 2, 2 * w, k > 0.4 && L ? y / 2 : y, k, IVORY, 'flrt')
  for (const s of SIDES) {
    const h = G.floor + G.high + 0.16
    b.at(s * G.col, 0, z0 + 0.3, () => { b.box(0, 0, 0, 0.5, 0.72, 0.5, PALE, 'fblrt'); if (near(b)) b.box(0, 0.62, 0, 0.56, 0.1, 0.56, IVORY, 'fblrtd'); b.at(0, 0.72, 0, () => K.column(b, { h: h - 0.72, r: G.r, shaft: PORPHYRY, white: PALE, fluted: false, sides: 9 })) })
    if (L) { b.box(s * (G.half + 0.07), y, z0 + 0.04, 0.16, G.high, 0.1, IVORY, 'flr') }
  }
  const q = G.floor + G.high + 0.16, B = [[0.52, q, 0.75], [0.52, q + 0.13], [0.55, q + 0.13], [0.55, q + 0.27], [0.5, q + 0.3], [0.5, q + 0.48], [0.62, q + 0.54, 0.75], [0.74, q + 0.6], [0.74, q + 0.7], [0, q + 0.76]], w = G.col + 0.24
  K.run(b, m, -w, w, L ? B : [[0.5, q], [0.5, q + 0.48], [0.72, q + 0.6], [0, q + 0.74]], L ? [PALE, IVORY, PALE, IVORY, PALE, IVORY, PALE, PALE, IVORY] : [PALE], { ends: 'lr' }); b.quad([-w, q, z0], [w, q, z0], [w, q, z0 + 0.52], [-w, q, z0 + 0.52], dim(IVORY, 0.65))
  if (L) K.vine(b, m, -w + 0.04, w - 0.04, q + 0.39, 0.16, { h: 0.51, color: 0x8f8a4a, bend: 0.4 })
  if (L) K.teeth(b, m, -w, w, q, 0.7, { teeth: 0.26, out: 0.95 })
  if (!L) return pane(b, m, -G.half, G.half, y, y + G.high, 0.03, DOOR)
  const o = { bronze: DOOR, dark: dim(DOOR, 0.72), gold: 0xc99544, thick: 0.08, studs: false }
  b.at(-G.half, y, z0 - 0.12, () => T.leaf(b, G.half - 0.01, G.high, { ...o }), 0); b.at(G.half, y, z0 - 0.12, () => T.leaf(b, G.half - 0.01, G.high, { ...o, ring: false }), pi / 2 + 0.35, [1, 1, 1])
  // the round room behind: porphyry-red walls, a chequered floor
  const X = 1.7, zb = O.z - 1.6, zf = z0 - 0.2, yt = y + 3.4, wa = 0xb5523c
  pane(b, faceTo(0, zb, 0, y), -X, X, 0, 3.4, 0, wa); for (const s of SIDES) { pane(b, faceTo(s * X, (zb + zf) / 2, (-s * pi) / 2, y), -(zf - zb) / 2, (zf - zb) / 2, 0, 3.4, 0, dim(wa, 0.85)); pane(b, faceTo(0, zf, pi, y), s > 0 ? G.half : -X, s > 0 ? X : -G.half, 0, 3.4, 0, dim(wa, 0.8)); const f = s > 0 ? [G.half, z0] : [-G.half, zf]; b.quad([f[0], y, f[1]], [f[0], y, s > 0 ? zf : z0], [f[0], y + G.high, s > 0 ? zf : z0], [f[0], y + G.high, f[1]], IVORY) }
  pane(b, K.under(0, yt, 0), -X, X, zb, zf, 0, dim(YELLOW, 0.7)); K.paving(b, { x0: -X, x1: X, z0: zb, z1: z0, y, nx: near(b) ? 6 : 1, nz: near(b) ? 6 : 1, joint: 0, color: (i, j) => ((i + j) % 2 ? S.bardiglio : IVORY) })
}
function halls(b) {
  const L = b.level, X = (H.x0 + H.x1) / 2, w = (H.x1 - H.x0) / 2, Y = H.high, C0 = D.cols
  for (const s of SIDES) {
    const mf = faceTo(s * X, H.front), side = faceTo(s * H.x1, (H.front + H.back) / 2, (s * pi) / 2), l = (H.front - H.back) / 2, d = H.door
    // front: marble with a round-headed door
    if (L) { for (const e of SIDES) pane(b, mf, e > 0 ? d.half : -w, e > 0 ? w : -d.half, 0, d.high - d.half, 0, b.jit(MARBLE, 0.03)); K.overArch(b, mf, d.half, d.high - d.half, w, Y, MARBLE); const n = near(b) ? 10 : 6, R0 = d.half, y = d.high - d.half, Q = (a, r, h) => mf(-cos(a) * r, y + sin(a) * r, h); for (let i = 0; i < n; i++) { const a = (pi * i) / n, c = (pi * (i + 1)) / n; b.quad(Q(a, R0, 0.05), Q(c, R0, 0.05), Q(c, R0 + 0.15, 0.05), Q(a, R0 + 0.15, 0.05), i % 2 ? PORPHYRY : 0xd8bd8c); b.tri(Q(a, 0, -0.3), Q(c, 0, -0.3), Q(c, R0, -0.3).map((v) => v), 0x4a2c26) }
      const leafs = (u0, u1) => { pane(b, mf, u0, u1, 0.02, y, -0.12, dim(C.wood, 0.95)); if (near(b)) for (const [v0, v1] of [[0.15, 1.0], [1.12, y - 0.12]]) pane(b, mf, u0 + 0.07, u1 - 0.07, v0, v1, -0.105, dim(C.wood, 0.72)) }; leafs(-d.half, -0.01); leafs(0.01, d.half); pane(b, mf, -d.half, d.half, y - 0.02, y + 0.07, -0.08, IVORY)
      if (near(b)) for (let k = -2; k <= 2; k++) b.limb(mf(k * 0.17, y + 0.05, -0.1), mf(k * 0.17, y + sqrt(max(0, R0 * R0 - (k * 0.17) ** 2)), -0.1), 0.014, 0.014, GILT, 3, false)
      for (const e of SIDES) { const r = mf(e * d.half, 0, 0), q = [[r[0], 0, H.front], [r[0], 0, H.front - 0.3], [r[0], y, H.front - 0.3], [r[0], y, H.front]]; b.quad(...(e > 0 ? q : q.reverse()), dim(MARBLE, 0.75)) } }
    else { pane(b, mf, -w, w, 0, Y, 0, MARBLE); pane(b, mf, -d.half, d.half, 0, d.high, 0.02, dim(C.wood, 0.75)) }
    // long side, back, apse
    K.ashlar(b, side, -l, l, 0, Y, PLASTER, { course: 1.05, block: 2.3, vary: 0.03 }); if (L) for (const u of [-1.7, 0, 1.7]) { pane(b, side, u - 0.24, u + 0.24, 2.7, 3.6, 0.015, IVORY); pane(b, side, u - 0.16, u + 0.16, 2.78, 3.52, 0.03, 0x5a3a2c) }
    pane(b, faceTo(s * X, H.back, pi), -w, w, 0, Y, 0, PLASTER)
    b.at(s * X, 0, H.back, () => { const n = near(b) ? 7 : L ? 5 : 3; b.lathe(L ? [[0.62, 0], [0.62, 3.0], [0.7, 3.05], [0.7, 3.14], [0, 3.6]] : [[0.62, 0], [0.62, 3.0], [0, 3.6]], n, L ? [PLASTER, IVORY, IVORY, TILE] : [PLASTER, TILE], pi / 2, 1.5 * pi) })
    // roof with a small gable to the street
    b.at(s * X, 0, 0, () => T.roof(b, { X: w, z0: H.back, z1: H.front, y: Y + 0.02, slope: 0.4, out: 0.2, stone: PALE, trim: IVORY, line: PALE, field: PORPHYRY, cols: 6, rows: 1, teeth: 0, eaves: false }))
    // sea-green columns on high blocks, a piece of beam back to the wall, a statue's place on top
    for (const x of C0.xs) b.at(s * x, 0, C0.z, () => {
      const h = Y - C0.plinth - 0.34
      if (L) K.pedestal(b, 0.52, C0.plinth, 0.52, { stone: IVORY, trim: PALE, panel: near(b) ? PORPHYRY : null, foot: 0.12, crown: 0.1 }); else b.box(0, 0, 0, 0.5, C0.plinth, 0.5, IVORY, 'flrt')
      b.at(0, C0.plinth, 0, () => (L ? K.column(b, { h, r: C0.r, shaft: SEA, white: PALE, fluted: false }) : b.lathe([[C0.r, 0], [C0.r * 1.3, h]], 4, SEA, 0, tau, pi / 4)))
      const zb = H.front - C0.z, z1 = 0.24, zm = (zb + z1) / 2; b.box(0, Y - 0.34, zm, 0.42, 0.2, z1 - zb, PALE, 'flrd'); b.box(0, Y - 0.14, zm + 0.02, 0.52, 0.16, z1 - zb + 0.06, IVORY, L ? 'flrtd' : 'flrt')
    })
  }
}
function things(b) {
  const L = b.level, was = b.level
  // four statues in the niches, two on the outer columns
  if (L) { let i = 0; b.level = 1; for (const s of SIDES) for (const a of N.a) { const u = s * a * A.r, p = hollow(u, N.y0, -0.1), k = i++; b.at(...p, () => { b.box(0, 0, 0, 0.3, 0.1, 0.26, PALE, 'flrt'); b.at(0, 0.1, 0, () => K.figure(b, ['lady', 'toga', 'general', 'lady'][k], { stone: PALE, robe: IVORY, cloak: [0x2f6a72, 0x7a3a4a, 0xa5281c, 0xa8504a][k], fine: 0, spear: false }), 0, 1.25) }, -a * s) } b.level = was }
  for (const s of SIDES) b.at(s * D.cols.xs[1], H.high + 0.02, D.cols.z, () => { if (!L) { b.box(0, 0, 0, 0.3, 1.1, 0.24, GILT, 'fblrt'); return } b.box(0, 0, 0, 0.38, 0.14, 0.38, PALE, 'fblrt'); b.at(0, 0.14, 0, () => K.figure(b, 'general', { stone: GILT, robe: dim(GILT, 0.85), cloak: 0x7a3a4a, metal: GILT, fine: 0 }), 0, 1.15) })
  // the boy, gilded, in the light of a lamp behind the open leaf
  if (L) b.at(0.12, G.floor, O.z - 0.7, () => { K.pedestal(b, 0.7, 0.75, 0.7, { stone: PORPHYRY, trim: PALE }); b.at(0, 0.75, 0, () => K.figure(b, 'toga', { stone: GILT, robe: GILT, cloak: dim(GILT, 0.78) }), 0, 1.45) })
  lamp(b, 0.4, G.floor + 2.4, O.z + 0.7, 5, 0)
  for (const s of SIDES) { const p = hollow(s * 1.52, 2.25, 0); K.torch(b, ...p, (-s * 1.52) / A.r, { power: 4.5, halo: 0.8 }) }
}
export default {
  id: 'mark2', kind: 'grand', name: 'Temple of Romulus', sub: 'Sacra Via, as it may have been about AD 310',
  notes: [
    { kind: 'known', text: 'It wasn’t there in 49 BC, and it isn’t for the Romulus who founded Rome.' },
    { kind: 'guessed', text: 'Who it was for is disputed. Maxentius may have rededicated it around AD 309 to his young son Romulus, who had died and been made a god.' },
    { kind: 'known', text: 'The bronze doors are the original ones, more than 1,700 years old. They still hang between two columns of red porphyry, the emperors’ stone.' },
    { kind: 'known', text: 'The carved beam over the door is older than the building. The builders took it from somewhere else.' },
    { kind: 'known', text: 'The front curves inwards, with four niches for statues. Behind it is a round room with a dome, about 15 metres across. Ours is 6.' },
    { kind: 'known', text: 'Two long side rooms, each with a rounded end and columns of green-veined marble on high blocks. One of those columns still stands.' },
    { kind: 'known', text: 'It was an entrance to the Temple of Peace behind it. Since AD 527 it has belonged to the church of Saints Cosmas and Damian.' },
    { kind: 'guessed', text: 'The tiles and the bronze ring on the dome, all the statues, the coloured panels and the torches.' },
  ],
  pieces: { round: { w: 9.7, d: 9, h: 9, cell: 0.16, draw: round }, front: { cell: 0.13, draw: front }, halls: { cell: 0.15, draw: halls }, things: { cell: 0.11, reach: 6, draw: things } },
}
