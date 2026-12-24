// Five single arches over streets, each as one piece in true metres, its way along z, the same on both faces: Marcus Aurelius, Claudius,
// Diocletian, Tiberius, Drusus. All are lost and later than 49 BC; what is known and what is guessed: sources/kit-arches.md.
// The great arches (Titus, Severus, Constantine, Augustus) carry bronze chariots; none of these does. r: half the opening, X: half the
// width, D: half the depth, columns included, p: where the vault springs, H: the walls' top, A: the attic's.
import { C, dim, mix } from '../kit/parts.js'
import * as K from '../kit/forum.js'
import { put, crown, flat, pillar } from './kit-bigbaths.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos } = Math, both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i)
const { STONE: S, faceTo, pane } = K, near = (b) => b.level === 2
const WHITE = S.luna, PALE = S.ivory, SHADE = S.shade, GILT = S.gilt, BRONZE = S.bronze, RED = 0xa8402f, WINE = 0x6e3247, BLUE = 0x2f5f78, GREEN = 0x5c8f74, YELLOW = 0xd9a441, FLESH = 0xe0a884, LEAF = 0x6f8a3c
export const SIZE = {
  marcus: { r: 6.62, X: 12.4, D: 3.8, p: 7.4, H: 16.4, A: 21.6 },
  claudius: { r: 6.15, X: 11.35, D: 3.5, p: 6.6, H: 14.6, A: 19.4 },
  diocletian: { r: 2.42, X: 4.35, D: 1.4, p: 3.9, H: 7.4, A: 9.4 },
  tiberius: { r: 4.45, X: 8.2, D: 2.45, p: 5.6, H: 11.6, A: 14.4 },
  drusus: { r: 6.22, X: 11.9, D: 3.55, p: 6.8, H: 14.8, A: 17.6 },
}
const faces = (fn) => { for (const yaw of [0, pi]) fn(yaw) }
// The arch itself: two piers and the vault between them, all sides, the top and the underside. z: how far out its faces stand.
function body(b, { r, X, p, H }, z, { color, foot, footH = 1.5, inside, vault, ring = WHITE, other = RED, k = 1, frieze }) {
  const N = near(b)
  faces((yaw) => {
    const m = faceTo(0, yaw ? -z : z, yaw)
    for (const e of both) { const a = e > 0 ? r : -X, c = e > 0 ? X : -r; if (N) K.skin(b, m, a, c, 0, p, color, { du: 2.6, dv: 1.9, vary: 0.04 }); else pane(b, m, a, c, 0, p, 0, color); pane(b, m, e > 0 ? r : -X, e > 0 ? X : -r, p, H, 0, color); pane(b, m, a, c, 0, footH, 0.05, foot) }
    K.overArch(b, m, r, p, r, H, color, { n: 14 }); K.wedges(b, m, r, 0.35 + r * 0.1, p, ring, { n: 17, other })
    if (frieze) pane(b, m, -X, X, H - 1.9 * k, H - 0.8 * k, 0.04, frieze)
    crown(b, m, -X, X, H, k)
  })
  K.archWay(b, faceTo(0, z), r, p, 2 * z, inside, vault, 10)
  if (b.level) for (const e of both) { const m = faceTo(e * r, 0, (-e * pi) / 2); pane(b, m, -z, z, 0, footH, 0.04, foot); pane(b, m, -z, z, p - 0.5, p, 0.08, WHITE) }
  if (N) for (const e of [-0.5, 0.5]) for (const i of range(10)) { const a = (i * pi) / 10, c = ((i + 1) * pi) / 10, q = (t, w) => [cos(t) * (r - 0.05), p + sin(t) * (r - 0.05), e * z + w]; b.quad(q(a, 0.3), q(c, 0.3), q(c, -0.3), q(a, -0.3), GILT) } // two gilded bands along the vault
  for (const e of both) { const m = faceTo(e * X, 0, (e * pi) / 2); if (N) K.skin(b, m, -z, z, 0, H, color, { du: 2.6, dv: 2.4, vary: 0.04 }); else pane(b, m, -z, z, 0, H, 0, color); pane(b, m, -z, z, 0, footH, 0.05, foot); if (frieze) pane(b, m, -z, z, H - 1.9 * k, H - 0.8 * k, 0.04, frieze); crown(b, m, -z, z, H, k) }
  flat(b, -X, X, -z, z, H, PALE)
}
// The storey for the writing, on top of it.
function attic(b, X, z, y0, y1, { color, k = 1, field, line = YELLOW, wide = 0.5, rows = 4 }) {
  for (const [m, w] of [[faceTo(0, z), X], [faceTo(0, -z, pi), X], [faceTo(X, 0, pi / 2), z], [faceTo(-X, 0, -pi / 2), z]]) { pane(b, m, -w, w, y0, y1, 0, color); crown(b, m, -w, w, y1, k * 0.8); if (b.level) pane(b, m, -w, w, y0, y0 + 0.35 * k, 0.08, WHITE) }
  flat(b, -X, X, -z, z, y1, PALE)
  if (field) faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw), u = X * wide, h = y1 - y0, a = y0 + h * 0.2, c = y1 - h * 0.26; pane(b, m, -u, u, a, c, 0.05, WHITE); pane(b, m, -u + 0.2 * k, u - 0.2 * k, a + 0.2 * k, c - 0.2 * k, 0.08, field); if (near(b)) for (const i of range(rows)) { const v = c - 0.45 * k - ((c - a - 0.8 * k) * (i + 0.5)) / rows, l = (u - 0.6 * k) * (i === rows - 1 ? 0.6 : 0.94); pane(b, m, -l, l, v, v + 0.16 * k, 0.1, line) } }) // (bars for the words, which are lost or not to be read from below)
}
// Columns before the piers, on a common base, with a block of the beam over each. at: how far from the middle.
function columns(b, at, D, z, H, rad, shaft, { base = 1.6, k = 1, foot = PALE, panel } = {}) {
  faces((yaw) => b.at(0, 0, 0, () => { for (const u of at) for (const s of both) {
    const x = s * u, w = rad * 3.1; b.box(x, 0, (z + D) / 2, w, base, D - z, foot, 'flr'); if (b.level) { b.box(x, base - 0.16, (z + D) / 2, w + 0.16, 0.16, D - z + 0.02, WHITE, 'flrtd'); if (panel) pane(b, faceTo(x, D), -w * 0.32, w * 0.32, base * 0.2, base * 0.78, 0.03, panel) } else flat(b, x - w / 2, x + w / 2, z, D, base, WHITE)
    b.at(0, base, 0, () => pillar(b, x, D - rad * 1.5, H - 1.9 * k - base, rad, shaft))
    b.box(x, H - 1.9 * k, (z + D) / 2, w, 1.9 * k, D - z, PALE, 'flrd'); crown(b, faceTo(x, D), -w / 2, w / 2, H, k * 0.7); flat(b, x - w / 2, x + w / 2, z, D, H + 0.02, WHITE)
  } }, yaw))
}
// A painted picture in stone: a frame, a coloured ground, a few people on it. who: [x, height, dress, cloth, over] in the picture's height.
function picture(b, m, u, v, w, h, ground, who = [], more) {
  pane(b, m, u - w / 2, u + w / 2, v, v + h, 0.06, WHITE); if (!b.level) return pane(b, m, u - w * 0.4, u + w * 0.4, v + h * 0.1, v + h * 0.9, 0.1, ground)
  const t = near(b) ? 0.22 : 0.3; pane(b, m, u - w / 2 + t, u + w / 2 - t, v + t, v + h - t, 0.09, ground); pane(b, m, u - w / 2 + t, u + w / 2 - t, v + t, v + t + h * 0.07, 0.13, SHADE)
  for (const [x, s, dress, cloth, over = cloth, flip = 1] of who) put(b, m, u + x * w, v + t + h * 0.07, 0.1, () => near(b) ? K.reliefMan(b, { deep: 0.17, dress, cloth, over, skin: FLESH, stride: 0.5, head: { on: 'hair' }, arms: [[[0.14, 0.6, 0.17], [0.27, 0.64, 0.17]]] }) : pane(b, faceTo(0, 0), -0.13, 0.13, 0, 0.95, 0.04, cloth), [flip * h * s, h * s, h * s])
  if (more) put(b, m, u, v + t + h * 0.07, 0.1, more, h)
}
const wreath = (b, r, c = LEAF) => { const n = near(b) ? 12 : 6; for (const i of range(n)) { const a = (i * tau) / n; b.blob(sin(a) * r, cos(a) * r, 0, r * 0.24, r * 0.24, r * 0.14, i % 3 ? c : GILT, 4) } }
// A round shield standing up: its rim, its field.
const shield = (b, r, field, rim = GILT) => { const n = near(b) ? 16 : b.level ? 9 : 6, P = (t, q, h) => [sin(t) * q, cos(t) * q, h]; for (const i of range(n)) { const a = (i * tau) / n, c = ((i + 1) * tau) / n; for (const [q0, q1, h0, h1, col] of [[r, r * 0.82, 0.06, 0.14, rim], [r * 0.82, 0, 0.12, 0.2, field]]) { b.quad(P(a, q0, h0), P(a, q1, h1), P(c, q1, h1), P(c, q0, h0), col); b.quad(P(c, q0, -h0), P(c, q1, -h1), P(a, q1, -h1), P(a, q0, -h0), col) } b.quad(P(a, r, -0.06), P(a, r, 0.06), P(c, r, 0.06), P(c, r, -0.06), rim) } }
const victories = (b, r, p, z, o) => { if (b.level) faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw); for (const s of both) put(b, m, 0, p, 0.03, () => K.spandrelVictory(b, o), [s * r * 1.12, r * 1.12, r * 1.12]) }) }
const block = (b, y, w, d, h, c = PALE) => { b.box(0, y, 0, w, h, d, c, 'fblr'); b.box(0, y + h, 0, w + 0.3, 0.25, d + 0.3, WHITE, b.level ? 'fblrtd' : 'fblrt') }

// A large arch from more than 300 m away: the same outline and colours in few surfaces, the columns as strips, the attic with `field` on it.
function distant(b, o, z, { color, foot, footH, inside, vault, ring, frieze, shaft, at, attic, field, wide, back }) {
  const { r, X, D, p, H, A } = o, ends = [[faceTo(X, 0, pi / 2), z], [faceTo(-X, 0, -pi / 2), z]]
  faces((yaw) => {
    const m = faceTo(0, yaw ? -z : z, yaw), q = faceTo(0, yaw ? -(z - back) : z - back, yaw)
    for (const e of both) { const a = e > 0 ? r : -X, c = e > 0 ? X : -r; pane(b, m, a, c, 0, H, 0, color); pane(b, m, a, c, 0, footH, 0.05, foot) }
    K.overArch(b, m, r, p, r, H, color, { n: 8 }); pane(b, m, -X, X, H - 1.9, H - 0.8, 0.05, frieze); pane(b, m, -0.6, 0.6, p + r, p + r + 1.5, 0.08, ring)
    pane(b, q, -X + back, X - back, H, A, 0, attic); pane(b, q, -X * wide, X * wide, H + (A - H) * 0.2, A - (A - H) * 0.26, 0.08, field)
    b.at(0, 0, 0, () => { for (const u of at) for (const s of both) b.box(s * u, 0, (z + D) / 2 - 0.2, 1.05, H, D - z - 0.4, shaft, 'flr') }, yaw)
  })
  K.archWay(b, faceTo(0, z), r, p, 2 * z, inside, vault, 8)
  for (const [m, w] of ends) { pane(b, m, -w, w, 0, H, 0, color); pane(b, m, -w, w, H - 1.9, H - 0.8, 0.05, frieze); pane(b, m, -w + back, w - back, H, A, -back, attic) }
  b.box(0, H - 0.45, 0, 2 * X + 0.9, 0.5, 2 * D, WHITE, 'fblrtd'); b.box(0, A - 0.4, 0, 2 * (X - back) + 0.7, 0.4, 2 * (z - back) + 0.7, WHITE, 'fblrt')
}

// A captured suit of arms, 1 m tall as K.trophy is: from far away a cloth on a pole, a helmet, a shield.
const arms = (b, o) => { if (b.level) return K.trophy(b, o); b.box(0, 0, 0, 0.07, 0.95, 0.07, 0x7a5230, 'fblr'); b.box(0, 0.4, 0, 0.36, 0.36, 0.2, o.cloth, 'fblrt'); b.box(0, 0.82, 0, 0.17, 0.18, 0.17, GILT, 'fblrt'); for (const s of both) b.box(s * 0.27, 0.36, 0.05, 0.24, 0.34, 0.06, o.shield, 'fb') }

// ================================================================ Marcus Aurelius: a gallery of great painted pictures of his war and his return
const MEN = [
  [0x3f6f8c, [[-0.24, 0.72, 'toga', PALE, RED], [0.1, 0.62, 'tunic', RED], [0.32, 0.6, 'tunic', YELLOW]]], // he speaks to his soldiers
  [0x8c3f34, [[-0.28, 0.6, 'tunic', PALE], [0, 0.7, 'toga', PALE, WINE], [0.3, 0.58, 'tunic', 0x9ab0a0]]], // he sacrifices
  [0x4f7a58, [[-0.3, 0.62, 'tunic', YELLOW], [-0.02, 0.72, 'toga', WHITE, RED], [0.28, 0.5, 'tunic', 0x6e5a8c, 0x6e5a8c, -1]]], // he spares those who ask
  [0x8a6a2f, [[-0.26, 0.72, 'toga', PALE, WINE], [0.06, 0.6, 'long', 0x7fb0b0], [0.32, 0.62, 'tunic', RED, RED, -1]]], // Rome welcomes him
]
function marcus(b) {
  const o = SIZE.marcus, { r, X, D, p, H, A } = o, z = D - 1.35
  if (!b.level) {
    distant(b, o, z, { color: WHITE, foot: 0x5a4a6a, footH: 1.7, inside: 0xead6b8, vault: BLUE, ring: PALE, frieze: WINE, shaft: 0xb88aa0, at: [r + 0.85, X - 0.85], attic: PALE, field: 0x7a2f2c, wide: 0.36, back: 0.3 })
    faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw); for (const [i, s] of both.entries()) { for (const [j, v] of [2.9, 8.3].entries()) pane(b, m, s * (r + X) / 2 - 1.2, s * (r + X) / 2 + 1.2, v, v + 3.7, 0.08, MEN[((yaw ? 2 : 0) + i + j) % 4][0]); pane(b, m, s * 8.3 - 2.2, s * 8.3 + 2.2, H + 0.9, A - 1.2, -0.2, MEN[(i + (yaw ? 0 : 2) + 1) % 4][0]) } })
  } else {
  body(b, o, z, { color: WHITE, foot: 0x5a4a6a, footH: 1.7, inside: 0xead6b8, vault: BLUE, ring: PALE, other: YELLOW, frieze: WINE })
  columns(b, [r + 0.85, X - 0.85], D, z, H, 0.5, 0xb88aa0, { base: 1.9, foot: PALE, panel: WINE })
  faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw), q = yaw ? 2 : 0; for (const [i, s] of [-1, 1].entries()) { const u = s * ((r + X) / 2); picture(b, m, u, 2.5, 2.9, 4.6, ...MEN[(q + i) % 4]); const [ground, who] = MEN[(q + i + 1) % 4]; picture(b, m, u, 7.9, 2.9, 4.6, ground, who.slice(0, 2)) } })
  victories(b, r, p, z, { dress: PALE, skin: FLESH, wings: GILT, cloth: RED })
  const Z = z - 0.2; attic(b, X - 0.4, Z, H, A, { color: PALE, k: 1.1, field: 0x7a2f2c, wide: 0.36 })
  faces((yaw) => { const m = faceTo(0, yaw ? -Z : Z, yaw); for (const [i, s] of [-1, 1].entries()) { const [ground, who] = MEN[(i + (yaw ? 0 : 2) + 1) % 4]; picture(b, m, s * 8.3, H + 0.55, 5.4, 3.75, ground, who.slice(0, 2)) } })
  }
  // he and his son on top, and the arms they took heaped at the corners
  block(b, A, 7, 3.2, 0.8); for (const [x, h, c] of [[-1.35, 5.2, 0xc98f34], [1.35, 4.7, RED]]) b.at(x, A + 1.05, 0, () => K.figure(b, 'toga', { stone: 0xd9a441, robe: 0xe8bd5a, cloak: c, fine: 1 }), 0, h)
  for (const s of both) b.at(s * 9.6, A, 0, () => { const n = near(b) ? 6 : b.level ? 3 : 0; b.lathe([[1.9, 0], [1.3, 0.9], [0, 1.6]], near(b) ? 7 : 4, 0x8a6a3a); for (const i of range(n)) { const a = (i * tau) / n; b.at(1.35 * sin(a), 0.85, 1.35 * cos(a), () => shield(b, 0.95, [RED, BLUE, GREEN][i % 3]), a, 1, -0.6) } b.at(0, 1.1, 0, () => arms(b, { cloth: RED, shield: BLUE }), 0, 2.9) })
}

// ================================================================ Claudius: the street's arch carries the Virgo's water across, open to the sky
function claudius(b) {
  const o = SIZE.claudius, { r, X, D, p, H, A } = o, z = D - 1.3, W = 0x3fa0b0, N = near(b)
  const y1 = A - 0.9
  if (!b.level) {
    distant(b, o, z, { color: 0xe6cfa2, foot: 0x9a7a58, footH: 1.6, inside: 0xd9b98a, vault: 0xc88a62, ring: WHITE, frieze: 0x2f6f8c, shaft: 0x7fa8a0, at: [r + 1, X - 1], attic: 0xe6cfa2, field: 0x2f6f8c, wide: 0.9, back: 0.25 })
    faces((yaw) => { for (const s of both) pane(b, faceTo(0, yaw ? -z : z, yaw), s * (r + X) / 2 - 1.1, s * (r + X) / 2 + 1.1, 2.6, 6.1, 0.08, 0x2f6f8c) }); flat(b, -X + 0.7, X - 0.7, -z + 0.9, z - 0.9, A + 0.03, W) // the water
  } else {
  body(b, o, z, { color: 0xe6cfa2, foot: 0x9a7a58, footH: 1.6, inside: 0xd9b98a, vault: 0xc88a62, ring: WHITE, other: 0x3f8a98, frieze: 0x2f6f8c })
  columns(b, [r + 1, X - 1], D, z, H, 0.52, 0x7fa8a0, { base: 1.6, foot: 0xead9b8, panel: 0x3f8a98 })
  // ship's beaks on the piers, for the crossing to Britain
  faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw); for (const s of both) { const u = s * ((r + X) / 2); picture(b, m, u, 2.4, 2.4, 3.9, 0x2f6f8c, [[-0.12, 0.66, 'tunic', RED], [0.24, 0.62, 'tunic', PALE, PALE, -1]]); if (b.level) put(b, m, u, 8.4, 0.05, () => { b.limb([0, 0, 0], [0, 0.35, 1.0], 0.5, 0.16, BRONZE, N ? 6 : 4); b.box(0, -0.45, 0, 1.4, 1.1, 0.25, 0x7a4a2a, 'fblrtd'); if (N) { for (const e of [0.05, -0.2]) b.limb([0, e, 0.4], [0, e + 0.1, 1.15], 0.1, 0.03, GILT, 4); put(b, faceTo(0, 0), 0, 1.35, 0.02, () => wreath(b, 0.55)) } }) } })
  // the channel: a row of small arches, and the water lying between two walls
  const Z = z - 0.25; for (const [m, w, n] of [[faceTo(0, Z), X, 7], [faceTo(0, -Z, pi), X, 7]]) {
    pane(b, m, -w, w, H, A, 0, 0xe6cfa2); if (b.level) for (const i of range(n)) { const u = -w + ((i + 0.5) * 2 * w) / n, q = (a, R) => m(u - cos(a) * R, H + 1.7 + sin(a) * R, 0.06), k = N ? 7 : 4; pane(b, m, u - 1.05, u + 1.05, H + 0.35, H + 1.7, 0.06, i % 2 ? 0x2f6f8c : 0xb8674a); for (const j of range(k)) { b.tri(m(u, H + 1.7, 0.06), q(((j + 1) * pi) / k, 1.05), q((j * pi) / k, 1.05), i % 2 ? 0x2f6f8c : 0xb8674a); b.quad(q((j * pi) / k, 1.05), q(((j + 1) * pi) / k, 1.05), q(((j + 1) * pi) / k, 1.4), q((j * pi) / k, 1.4), WHITE) } } else pane(b, m, -w * 0.9, w * 0.9, H + 0.6, H + 2.6, 0.05, 0x2f6f8c); crown(b, m, -w, w, A, 0.9)
    if (b.level) pane(b, m, -w, w, A - 1.25, A - 0.85, 0.05, W) }
  for (const s of both) { const m = faceTo(s * X, 0, (s * pi) / 2); pane(b, m, -Z, Z, H, A, 0, 0xe6cfa2); if (b.level) { pane(b, m, -1.15, 1.15, H + 2.2, A - 0.5, 0.05, WHITE); pane(b, m, -0.9, 0.9, H + 2.4, A - 0.75, 0.08, 0x2a5a68); pane(b, m, -0.9, 0.9, H + 2.4, H + 3.1, 0.1, W) } }
  for (const s of both) { flat(b, -X, X, s * (Z - 0.35) - 0.35, s * (Z - 0.35) + 0.35, A, WHITE); pane(b, faceTo(0, s * (Z - 0.7), s > 0 ? pi : 0), -X, X, y1 - 0.1, A, 0, 0x9ac0bc); flat(b, s > 0 ? X - 0.5 : -X, s > 0 ? X : 0.5 - X, -Z + 0.7, Z - 0.7, A, WHITE); pane(b, faceTo(s * (X - 0.5), 0, (-s * pi) / 2), -Z + 0.7, Z - 0.7, y1 - 0.1, A, 0, 0x9ac0bc) }
  flat(b, -X + 0.5, X - 0.5, -Z + 0.7, Z - 0.7, y1, W); if (N) for (const i of range(9)) flat(b, -X + 1.4 + i * 2.4, -X + 2.7 + i * 2.4, -0.5 + (i % 3) * 0.35, -0.38 + (i % 3) * 0.35, y1 + 0.02, 0xbfe4e2)
  }
  // as on his coins: he on a horse, between two suits of captured arms
  block(b, y1 - 0.1, 2.3, 1.9, 1.9, WHITE); b.at(0, y1 + 2.05, 0, () => { K.horse(b, { coat: GILT, cloth: RED }); b.at(0, 0.5, 0, () => K.rider(b, { metal: 0xe8bd5a, cloak: RED })) }, 0, 2.5)
  for (const s of both) { b.at(s * 5.4, 0, 0, () => block(b, y1 - 0.1, 1.5, 1.5, 1.3, WHITE)); b.at(s * 5.4, y1 + 1.45, 0, () => arms(b, { cloth: 0x2f6f8c, shield: RED }), 0, 3.2) }
}

// ================================================================ Diocletian: small, rich, put together from older pieces; two gilded Victories hold up his shield
function diocletian(b) {
  const o = SIZE.diocletian, { r, X, D, p, H, A } = o, z = D - 0.55, N = near(b)
  body(b, o, z, { color: 0xe0a88a, foot: 0x7a3a34, footH: 0.9, inside: 0xf0dcb8, vault: WINE, ring: WHITE, other: 0x7a9a6a, k: 0.5, frieze: GREEN })
  columns(b, [(r + X) / 2], D, z, H, 0.24, 0x8c3f4a, { base: 2, k: 0.5, foot: WHITE, panel: RED })
  // the tall column bases with a Victory on each; panels of other years and other stone, set in as they came
  faces((yaw) => { const m = faceTo(0, yaw ? -D : D, yaw), q = faceTo(0, yaw ? -z : z, yaw); for (const s of both) { const u = (s * (r + X)) / 2; if (N) put(b, m, u, 0.42, 0.03, () => { K.reliefMan(b, { deep: 0.12, dress: 'long', cloth: PALE, skin: FLESH, head: { on: 'hair' }, arms: [[[0.14, 0.66, 0.12], [0.24, 0.8, 0.12]]] }); b.at(-0.04, 0.74, 0.05, () => K.reliefWing(b, GILT, { n: 4 }), 0, 0.34) }, [s * 1.15, 1.15, 0.8]); if (b.level) { const c = s * (yaw ? -1 : 1) > 0; pane(b, q, u - 0.8, u + 0.8, 4.9, 6.2, 0.05, WHITE); pane(b, q, u - 0.68, u + 0.68, 5.02, 6.08, 0.08, c ? BLUE : 0x8a6a2f) } } })
  victories(b, r, p, z, { dress: PALE, skin: FLESH, wings: YELLOW, cloth: BLUE, holds: 'wreath' })
  attic(b, X - 0.15, z - 0.05, H, A, { color: PALE, k: 0.5 }); if (b.level) faces((yaw) => K.procession(b, faceTo(0, yaw ? -(z - 0.05) : z - 0.05, yaw), -X + 0.5, X - 0.5, H + 0.42, 1.0, ['toga', 'man', 'bull', 'man', 'toga', 'shield'], { robe: PALE, stone: 0xd98a6a, skin: FLESH, coat: 0xcfa27a, h: 0.03, start: yaw ? 2 : 0 }))
  b.box(0, A, 0, 5.6, 0.3, 1.5, WHITE, 'fblrt')
  b.at(0, A + 1.95, 0, () => { shield(b, 1.5, RED); if (b.level) for (const yaw of [0, pi]) b.at(0, 0, 0, () => { const m = faceTo(0, 0.2); K.letters(b, m, 'VOT', 0, 0.1, 0.55, 1.6, { color: GILT, h: 0.03, out: 0.05, thick: 0.2 }); K.letters(b, m, 'X', 0, -0.75, 0.6, 0.6, { color: GILT, h: 0.03, out: 0.05, thick: 0.2 }) }, yaw) })
  for (const s of both) b.at(s * 2.0, A + 0.3, 0, () => { K.figure(b, 'lady', { stone: 0xd9a441, robe: 0xe8bd5a, cloak: GILT, spear: false }); b.limb([-s * 0.12, 0.78, 0], [-s * 0.27, 0.66, 0], 0.045, 0.035, 0xd9a441, 4); for (const e of N || b.level ? both : [1]) b.both(() => { const w = s * 0.5; b.quad([s * 0.04, 0.8, -0.09 * e], [w, 1.22, -0.2 * e], [w * 1.12, 0.8, -0.2 * e], [s * 0.08, 0.42, -0.1 * e], GILT, 0.8, 1, 1, 0.8) }) }, 0, 2.9)
}

// ================================================================ Tiberius: the three lost eagles of Varus, home again, as tall as houses
function tiberius(b) {
  const o = SIZE.tiberius, { r, X, D, p, H, A } = o, z = D - 1.05, N = near(b)
  body(b, o, z, { color: PALE, foot: 0x3f5f50, footH: 1.3, inside: 0xf0dcb8, vault: 0x7a2f2c, ring: WHITE, other: GREEN, k: 0.8, frieze: GREEN })
  columns(b, [r + 0.7, X - 0.7], D, z, H, 0.4, 0x6f9f84, { base: 1.3, k: 0.8, foot: PALE, panel: GREEN })
  faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw); for (const s of both) { const u = (s * (r + X)) / 2; pane(b, m, u - 0.75, u + 0.75, 2.2, 7.2, 0.05, WHITE); pane(b, m, u - 0.6, u + 0.6, 2.35, 7.05, 0.08, 0x7a2f2c); if (b.level) { put(b, m, u, 2.6, 0.1, () => K.trophy(b, { cloth: YELLOW, shield: BLUE, fine: N ? 1 : 0.5 }), 3.4); if (N) put(b, m, u, 8.6, 0.06, () => wreath(b, 0.6)) } } if (N) K.swags(b, m, -X + 0.5, X - 0.5, H - 1.45, 0.62, { wide: 2, color: LEAF, h: 0.08 }) })
  victories(b, r, p, z, { dress: WHITE, skin: FLESH, wings: GILT, cloth: RED, holds: 'wreath' })
  attic(b, X - 0.4, z - 0.15, H, A, { color: PALE, k: 0.8, field: 0x3f5f50, wide: 0.6, rows: 3 })
  // each eagle on its pole: wreaths, a cross-bar with ribbons, the wings up
  for (const [x, h] of [[-5, 6], [0, 7.4], [5, 6]]) b.at(x, A, 0, () => {
    b.box(0, 0, 0, 2, 0.9, 1.9, WHITE, 'fblrt'); b.limb([0, 0.9, 0], [0, h, 0], 0.13, 0.11, 0xc98f34, N ? 7 : 4)
    b.box(0, h * 0.62, 0, 1.9, 0.14, 0.14, GILT, 'fblrtd'); b.both(() => { b.quad([-0.62, h * 0.24, 0.1], [0.62, h * 0.24, 0.1], [0.7, h * 0.62, 0.1], [-0.7, h * 0.62, 0.1], RED); if (b.level) b.quad([-0.6, h * 0.26, 0.13], [0.6, h * 0.26, 0.13], [0.6, h * 0.3, 0.13], [-0.6, h * 0.3, 0.13], GILT) })
    if (b.level) { for (const e of both) b.limb([e * 0.95, h * 0.62, 0], [e * 0.95, h * 0.36, 0], 0.05, 0.09, RED, 3); for (const y of [0.72, 0.82]) b.at(0, h * y, 0, () => b.lathe([[0.16, -0.16], [0.36, 0], [0.16, 0.16]], N ? 9 : 5, y > 0.8 ? GILT : LEAF)) }
    b.at(0, h, 0, () => { b.lathe([[0, -0.1], [0.42, 0], [0.3, 0.16]], N ? 8 : 4, GILT); b.at(0, 0.62, 0, () => b.lathe([[0, -0.48], [0.27, -0.2], [0.3, 0.12], [0.14, 0.45], [0, 0.5]], N ? 8 : 4, 0xe8bd5a)); b.blob(0, 1.2, 0.1, 0.17, 0.18, 0.19, 0xe8bd5a, N ? 6 : 4); b.limb([0, 1.18, 0.22], [0, 1.1, 0.42], 0.07, 0.02, 0xb9752a, 3)
      for (const e of both) b.both(() => { const f = N ? 5 : 1; for (const i of range(f)) { const a = 0.35 + (i * 1.1) / f, c = 0.35 + ((i + 1) * 1.1) / f, L = (t) => 1.9 - 0.35 * t; b.quad([e * 0.18, 0.75, -0.02], [e * cos(a) * L(a), 0.6 + sin(a) * L(a), -0.12], [e * cos(c) * L(c), 0.6 + sin(c) * L(c), -0.12], [e * 0.16, 0.95, -0.02], i % 2 ? GILT : 0xe8bd5a) } }) })
  })
}

// ================================================================ Drusus: one enormous suit of German arms on a tree trunk, as he set it up by the Elbe
function drusus(b) {
  const o = SIZE.drusus, { r, X, D, p, H, A } = o, z = D - 1.4, N = near(b)
  body(b, o, z, { color: 0xf0e6d2, foot: 0x8f8a80, footH: 1.6, inside: WHITE, vault: 0x3f6f8c, ring: YELLOW, other: WHITE })
  columns(b, [r + 1.35], D, z, H, 0.62, YELLOW, { base: 2.1, foot: WHITE, panel: 0x3f6f8c }) // (one great yellow column a side, near the way)
  faces((yaw) => { const m = faceTo(0, yaw ? -z : z, yaw); for (const s of both) { const u = s * (X - 1.55); if (b.level) { pane(b, m, u - 1.15, u + 1.15, 3, 10.4, 0.05, WHITE); pane(b, m, u - 0.95, u + 0.95, 3.2, 10.2, 0.08, 0x3f6f8c); put(b, m, u, 3.6, 0.12, () => K.trophy(b, { cloth: s > 0 ? RED : YELLOW, shield: s > 0 ? YELLOW : GREEN, fine: N ? 1 : 0.5 }), 5.2) } else pane(b, m, u - 1, u + 1, 3, 10.4, 0.05, 0x3f6f8c) }
    K.letters(b, m, 'DE GERM', 0, H - 1.65, 0.78, 6.4, { color: 0x8a3418, h: 0.05, out: 0.05, thick: 0.19 }) })
  // over the way a low gable, on both faces
  faces((yaw) => { const m = faceTo(0, yaw ? -D : D, yaw), w = 8.6, y = H, t = H + 3.5; b.tri(m(-w, y, 0), m(w, y, 0), m(0, t, 0), 0x3f6f8c); b.quad(m(-w, y, 0), m(0, t, 0), m(0, t, -D), m(-w, y, -D), 0xd2643a); b.quad(m(0, t, 0), m(w, y, 0), m(w, y, -D), m(0, t, -D), 0xd2643a); b.quad(m(-w, y, -(D - z)), m(w, y, -(D - z)), m(w, y, 0), m(-w, y, 0), SHADE)
    if (b.level) { for (const s of both) { const a = m(s * w, y, 0.12), c = m(0, t, 0.12), d = m(0, t - 0.55, 0.12), e = m(s * (w - 1.35), y, 0.12); b.quad(...(s > 0 ? [e, a, c, d] : [a, e, d, c]), WHITE) } pane(b, m, -w, w, y - 0.02, y + 0.35, 0.14, WHITE)
      for (const s of both) put(b, m, s * 0.25, y + 0.4, 0.06, () => N ? K.reliefHorse(b, { coat: WHITE, mane: 0xb0885a, strap: RED, deep: 0.16 }) : pane(b, faceTo(0, 0), 0, 1.3, 0.1, 1, 0.04, WHITE), [s * 1.5, 1.5, 1.5]) } })
  attic(b, 3.1, 1.9, H, A + 1.6, { color: WHITE, k: 0.9 })
  // the trophy
  const y = A + 1.6; b.at(0, y, 0, () => { const h = 9.2; b.lathe([[1.6, 0], [1.1, 0.5], [0.8, 0.7]], N ? 8 : 5, 0x7a6a50); b.limb([0, 0.4, 0], [0, h * 0.5, 0], 0.4, 0.3, 0x7a4a2a, N ? 7 : 4)
    for (const yaw of [0, pi]) b.at(0, 0.3, 0, () => b.at(0, 0, 0, () => K.trophy(b, { cloth: RED, shield: BLUE, metal: 0xc98f34, gold: GILT }), 0, h), yaw)
    if (b.level) for (const s of both) for (const [x, v, q, c] of [[2.7, 1.35, 1.25, s > 0 ? GREEN : BLUE], [1.5, 1.0, 1.0, s > 0 ? YELLOW : RED]]) b.at(s * x * 0.72, v, 0.75, () => shield(b, q, c), s * 0.35, 1, -0.15) })
}
export default { id: 'kit-arches', kind: 'grand', name: 'Five arches over streets', pieces: { 'arch-marcus': { draw: marcus }, 'arch-claudius': { draw: claudius }, 'arch-diocletian': { draw: diocletian }, 'arch-tiberius': { draw: tiberius }, 'arch-drusus': { draw: drusus } } }
export { body, attic, columns, picture, wreath, victories } // (kit-theatres.js builds with them too)
