// Shared parts of Rome's circuses (Maximus, Flaminius, Nero's, Hadrian's, the one by the Capitol): chariot teams in the four colours, and what stands on the barrier. Runs in Node only.
// Everything looks +z with its feet on y = 0, unless it says otherwise. Lamps are yours. Near / far triangles are in brackets.
//   team(b, 'red')               four galloping horses, chariot and driver, 3.6 wide, 5.2 long, middle of the team at z = 0.5 (about 900 / 110)
//   chariot(b, colour), racer(b, {...}), driver(b, colour)      its parts; wreck(b, colour) a "shipwreck": the broken chariot alone (about 200)
//   metae(b, r)                  three gilded cones on a half-round base of radius r, flat side at z = 0, round side to +z (400 / 60)
//   eggs(b), dolphins(b)         the lap counters on two columns, 6 wide, the row along x (370, 470 / 40); done: laps already run
//   obelisk(b, h), pool(b, x0, x1, z0, z1, y), cybele(b), victoryColumn(b, h), aedicula(b, w, h, god), herm(b), fire(b)
import { C, P, dim, mix } from './parts.js'
import { STONE, figure } from './forum.js'
const pi = Math.PI, tau = 2 * pi, { sin, cos, min, max } = Math, range = (n) => Array.from({ length: n }, (_, i) => i)
export const RACE = { red: 0xc42a1e, white: [1.12, 1.06, 0.92], blue: 0x2468b4, green: 0x2f8f45 }
const GILT = STONE.gilt, BRONZE = STONE.bronze, LUNA = STONE.luna, IVORY = STONE.ivory, LEATHER = 0x5a3322
const COATS = { red: [0xd9cdbd, 0x7a4630, 0xb8703e, 0x4a3430], white: [0x4a3834, 0xc08048, 0x8a5236, 0xe6dac8], blue: [0xc58a56, 0xe2d6c6, 0x54403a, 0x96583a], green: [0x7c4c36, 0x46342f, 0xdccfbc, 0xbf7a46] } // each team has a pale horse, a black, a bay and a chestnut
const SPRAY = [1.7, 2.15, 2.25] // water in the air, bright enough to stand against the shade
const along = (b, x, y, z, fn) => b.at(x, y, z, fn, 0, 1, pi / 2) // a turned solid lying down: its own y runs to +z
// ---- A racehorse at the gallop, 1.5 at the shoulder, 2.6 long: a small, quick horse. pose 0 stretched out, 1 gathered. Its tail is tied up, as drivers did.
export function racer(b, { coat = 0x6b3a26, colour = RACE.red, mane = dim(coat, 0.55), pose = 0, turn = 0 } = {}) {
  const dark = dim(coat, 0.72)
  if (!b.level) {
    b.quad([-0.25, 0.7, 0.75], [0.25, 0.7, 0.75], [0.16, 1.95, 1.1], [-0.16, 1.95, 1.1], coat); b.quad([-0.26, 1.42, 0.7], [0.26, 1.42, 0.7], [0.26, 1.42, -0.8], [-0.26, 1.42, -0.8], colour)
    for (const s of [-1, 1]) { const q = [[s * 0.27, 0.8, -0.85], [s * 0.27, 0.8, 0.75], [s * 0.27, 1.42, 0.75], [s * 0.27, 1.42, -0.85]]; b.quad(...(s > 0 ? q.reverse() : q), dark) }
    b.both(() => { b.tri([0, 0.9, -0.7], [0, 0, -1.2], [0, 0.9, -0.3], dark); b.tri([0, 0.9, 0.5], [0, 0.15, 1.3], [0, 0.9, 0.8], dark) }); return
  }
  along(b, 0, 1.18, 0, () => b.lathe([[0, -0.92], [0.3, -0.74], [0.32, -0.42], [0.25, 0.08], [0.32, 0.5], [0.17, 0.8]], 6, [coat, coat, colour, coat, coat]))
  b.at(0, 1.3, 0.62, () => {
    b.limb([0, -0.12, -0.02], [0, 0.52, 0.46], 0.25, 0.13, coat, 5, false); b.limb([0, 0.62, 0.38], [0, 0.3, 0.86], 0.155, 0.085, coat, 5)
    b.both(() => { b.quad([0, 0.12, -0.14], [0, 0.62, 0.3], [0, 0.78, 0.24], [0, 0.26, -0.26], mane); for (const s of [-1, 1]) b.tri([s * 0.05, 0.7, 0.36], [s * 0.13, 0.7, 0.36], [s * 0.1, 0.88, 0.36], coat); b.quad([0, 0.7, 0.5], [0, 1.06, 0.5], [0, 1.4, 0.06], [0, 0.76, 0.22], colour) })
    for (const s of [-1, 1]) b.quad(...[[s * 0.135, 0.53, 0.56], [s * 0.12, 0.5, 0.63], [s * 0.115, 0.57, 0.64], [s * 0.13, 0.6, 0.57]].slice(0)[s > 0 ? 'slice' : 'reverse'](0), 0x1a0f0c)
  }, turn)
  along(b, 0, 1.18, 0.34, () => b.lathe([[0.31, -0.12], [0.36, 0.24]], 5, colour)) // the breast band in the team's colour
  b.limb([0, 1.32, -0.84], [0, 1.16, -1.28], 0.1, 0.05, mane, 4)
  const leg = (s, z, knee, foot, hind) => { const hip = [s * 0.17, hind ? 1.02 : 1.0, z], k = [s * 0.17, knee[0], z + knee[1]], f = [s * 0.16, foot[0], z + foot[1]]; b.limb(hip, k, hind ? 0.17 : 0.13, 0.068, coat, 4, false); b.limb(k, f, 0.066, 0.075, dark, 3, false) }
  if (pose) { leg(-1, -0.6, [0.56, 0.3], [0.08, 0.62], 1); leg(1, -0.6, [0.6, 0.42], [0.16, 0.86], 1); leg(-1, 0.55, [0.62, 0.34], [0.5, -0.08], 0); leg(1, 0.55, [0.68, 0.42], [0.62, 0.0], 0) }
  else { leg(-1, -0.6, [0.62, -0.32], [0.22, -0.78], 1); leg(1, -0.6, [0.56, -0.2], [0.1, -0.6], 1); leg(-1, 0.55, [0.7, 0.4], [0.42, 0.9], 0); leg(1, 0.55, [0.64, 0.42], [0.2, 0.78], 0) }
}
// A light racing chariot: axle at z = 0, floor 0.5 up, pole to +z.
export function chariot(b, colour, { pole = 1.7 } = {}) {
  if (!b.level) return b.box(0, 0.25, 0, 1.25, 1.1, 0.75, colour, 'fblrt')
  const wood = 0x8a5a34
  b.box(0, 0.44, 0, 0.86, 0.08, 0.72, wood, 'fblrtd')
  b.both(() => { b.at(0, 0, -0.12, () => { b.lathe([[0.5, 0.46, 0.85], [0.56, 1.16]], 7, colour, -1.95, 1.95); b.lathe([[0.57, 1.16], [0.57, 1.26]], 7, GILT, -1.95, 1.95) }) })
  b.at(0, 0.82, 0.43, () => b.relief(range(5).map((i) => [cos((i * tau) / 5) * 0.16, sin((i * tau) / 5) * 0.16]), 0.06, GILT))
  for (const s of [-1, 1]) b.at(s * 0.6, 0.42, 0, () => wheel(b, 0.42), s * pi / 2)
  b.limb([-0.62, 0.42, 0], [0.62, 0.42, 0], 0.05, 0.05, wood, 4, false)
  if (pole) b.limb([0, 0.5, 0.3], [0, 1.05, pole + 0.4], 0.05, 0.04, wood, 4, false)
}
function wheel(b, r) { // looks +z
  const P0 = (i, q, z) => [cos((i * tau) / 10) * q, sin((i * tau) / 10) * q, z]
  b.both(() => { for (let i = 0; i < 10; i++) { b.quad(P0(i, r * 0.76, 0), P0(i, r, 0), P0(i + 1, r, 0), P0(i + 1, r * 0.76, 0), 0x6d3c24); b.quad(P0(i, r, -0.05), P0(i + 1, r, -0.05), P0(i + 1, r, 0.05), P0(i, r, 0.05), P.iron) }
    for (let i = 0; i < 3; i++) { const a = (i * pi) / 3, c = cos(a) * r * 0.8, d = sin(a) * r * 0.8, e = 0.035; b.quad([c + d * e * 2, d - c * e * 2, 0], [-c + d * e * 2, -d - c * e * 2, 0], [-c - d * e * 2, -d + c * e * 2, 0], [c - d * e * 2, d + c * e * 2, 0], 0xa9713f) } })
}
// The driver: short belted tunic and cap in the team's colour, the reins wound round his waist, a curved knife in the straps, a whip. Feet on y = 0, 2.1 tall, leaning into the race.
export function driver(b, colour, { skin = 0xa8643e, hair = 0x2a1610, whip = true, lean = 0.16 } = {}) {
  if (!b.level) { b.lathe([[0.3, 0.2], [0.36, 1.3], [0, 1.6]], 4, colour); b.box(0, 1.55, 0.05, 0.36, 0.4, 0.36, skin, 'fblr'); return b.box(0, 1.92, 0.05, 0.42, 0.18, 0.42, colour, 'fblrt') }
  for (const s of [-1, 1]) { b.limb([s * 0.14, 0.82, 0.02], [s * 0.17, 0.08, s * 0.1], 0.13, 0.085, skin, 5, false); b.box(s * 0.17, 0, s * 0.1 + 0.05, 0.17, 0.1, 0.32, LEATHER, 'fblrt') }
  b.at(0, 0.72, 0, () => {
    for (let i = 0; i < 8; i++) b.at(0, 0, 0, () => b.lathe([[0.34, 0, 0.65], [0.235, 0.34]], 1, i % 2 ? colour : dim(colour, 0.76), (i * tau) / 8, ((i + 1) * tau) / 8), 0, [1, 1, 0.82])
    b.at(0, 0, 0, () => b.lathe([[0.25, 0.3, 0.8], [0.265, 0.4], [0.25, 0.5], [0.27, 0.62], [0.32, 0.8], [0.13, 0.96]], 7, [LEATHER, 0xc08a4c, LEATHER, colour, colour]), 0, [1, 1, 0.78]) // turns of rein and strap
    b.limb([0.12, 0.42, 0.2], [0.22, 0.6, 0.19], 0.03, 0.02, 0xd8dade, 3, false)
    const arm = (s, e, h) => { b.limb([s * 0.3, 0.8, 0], e, 0.095, 0.08, skin, 5, false); b.limb(e, h, 0.075, 0.07, skin, 5) }
    arm(-1, [-0.42, 0.56, 0.2], [-0.16, 0.58, 0.5]); if (whip) { arm(1, [0.5, 1.02, 0.08], [0.52, 1.3, 0.36]); b.limb([0.52, 1.3, 0.36], [0.4, 1.75, 1.0], 0.022, 0.012, LEATHER, 3, false) } else arm(1, [0.42, 0.56, 0.2], [0.16, 0.58, 0.5])
    b.lathe([[0.1, 0.9, 0.7], [0.1, 1.02], [0.185, 1.08], [0.2, 1.26], [0.17, 1.36]], 7, skin); b.lathe([[0.235, 1.2, 0.85], [0.225, 1.32], [0.13, 1.44], [0, 1.47]], 8, [LEATHER, colour, colour]) // a leather cap, its crown in the team's colour
    for (const s of [-1, 1]) b.box(s * 0.075, 1.15, 0.185, 0.045, 0.06, 0.03, 0x1a0f0c, 'f'); b.box(0, 1.05, -0.12, 0.28, 0.17, 0.12, hair, 'blr')
  }, 0, 1, lean)
}
export function team(b, name) {
  const colour = RACE[name], coats = COATS[name], X = [-1.26, -0.42, 0.42, 1.26]
  X.forEach((x, i) => b.at(x, 0, 1.75 + (i % 2) * 0.12, () => racer(b, { coat: coats[i], colour, pose: (i + (name === 'blue' || name === 'white' ? 1 : 0)) % 2, turn: [-0.14, -0.04, 0.04, 0.14][i] })))
  b.at(0, 0, -1.35, () => { chariot(b, colour, { pole: 2.6 }); b.at(0, 0.52, -0.05, () => driver(b, colour)) })
  if (!b.level) return
  b.box(0, 1.42, 2.2, 1.35, 0.07, 0.08, 0x8a5a34, 'fblrt') // the yoke lies on the middle pair only: the outer two pull on traces
  b.both(() => X.forEach((x) => { const o = Math.sign(x) * 0.04; b.quad([o * 0.6, 1.62, -1.02], [o * 1.4, 1.62, -1.02], [x + 0.03, 1.72, 2.5], [x - 0.03, 1.72, 2.5], LEATHER); if (Math.abs(x) > 1) for (const e of [-0.33, 0.33]) b.quad([Math.sign(x) * 0.5, 0.62, -0.95], [Math.sign(x) * 0.5, 0.67, -0.95], [x + e, 1.2, 1.5], [x + e, 1.14, 1.5], LEATHER) }))
}
// A wreck, "shipwreck" to the crowd: the chariot on its side, a wheel off, the pole snapped.
export function wreck(b, name = 'red') {
  const colour = RACE[name]
  if (!b.level) return b.box(0, 0, 0, 1.5, 0.8, 1.2, colour, 'fblrt', 0.4)
  b.at(0.35, 0.56, 0, () => b.at(0, 0, 0, () => { b.box(0, 0.44, 0, 0.86, 0.08, 0.72, 0x8a5a34, 'fblrtd'); b.both(() => b.at(0, 0, -0.12, () => { b.lathe([[0.47, 0.5, 0.8], [0.5, 1.02]], 7, colour, -1.95, 1.95); b.lathe([[0.51, 1.02], [0.51, 1.12]], 7, GILT, -1.95, 1.95) })); b.at(0.6, 0.42, 0, () => wheel(b, 0.42), pi / 2); b.limb([-0.6, 0.42, 0], [0.62, 0.42, 0], 0.05, 0.05, 0x8a5a34, 4) }, 0.1, 1, -0.12, 1.3))
  b.at(-1.15, 0.4, 0.5, () => wheel(b, 0.42), 0.5, 1, -0.45)
  b.limb([0.6, 0.12, 0.7], [1.5, 0.08, 1.6], 0.05, 0.04, 0x8a5a34, 4); b.limb([-0.4, 0.06, 1.3], [0.5, 0.06, 1.75], 0.045, 0.03, 0x8a5a34, 4)
  for (const [x, z, r] of [[-0.8, -0.7, 0.4], [1.2, -0.6, 1.2], [-0.1, 1.0, 2.2]]) b.at(x, 0.03, z, () => b.box(0, 0, 0, 0.5, 0.04, 0.1, 0xa9713f, 'fblrt'), r)
}
// ---- The barrier
// A turning post: three gilded cones with egg-shaped tips on a half-round base.
export function metae(b, r = 4.5, { cone = 5.2, base = 1.45 } = {}) {
  const n = b.level ? 14 : 6, H2 = [-pi / 2, pi / 2], p = [[r - 0.05, 0, 0.7], [r - 0.05, 0.25], [r - 0.3, 0.32, 0.85], [r - 0.3, base - 0.25], [r - 0.08, base - 0.15, 0.7], [r - 0.08, base]]
  b.lathe(b.level ? p : [[r - 0.1, 0], [r - 0.1, base]], n, b.level ? [LUNA, IVORY, STONE.porphyry, LUNA, LUNA] : IVORY, ...H2)
  const X = r - 0.08; b.quad([X, 0, 0], [-X, 0, 0], [-X, base, 0], [X, base, 0], IVORY, 0.85, 0.85, 1, 1)
  for (let i = 0; i < n; i++) { const a = -pi / 2 + (pi * i) / n, q = a + pi / n; b.tri([0, base, 0], [sin(a) * X, base, cos(a) * X], [sin(q) * X, base, cos(q) * X], IVORY) }
  if (b.level) for (let i = 0; i < 7; i++) { const a = -pi / 2 + (pi * (i + 0.5)) / 7; b.at(sin(a) * (r - 0.3), 0.42, cos(a) * (r - 0.3), () => b.box(0, 0, 0.0, 0.18, base - 0.72, 0.12, GILT, 'flr'), a) }
  for (const [x, z] of [[-1.75, 1.1], [0, 2.5], [1.75, 1.1]]) b.at(x, base, z, () => {
    if (!b.level) return b.lathe([[0.72, 0], [0.2, cone * 0.92], [0, cone]], 5, GILT)
    const c = cone; b.lathe([[0.86, 0], [0.86, 0.22], [0.7, 0.26, 0.8], [0.57, c * 0.3], [0.63, c * 0.31, 0.8], [0.44, c * 0.6], [0.5, c * 0.61, 0.8], [0.26, c * 0.86], [0.35, c * 0.875], [0.3, c * 0.95], [0, c]], 8, [LUNA, LUNA, GILT, STONE.bronze, GILT, STONE.bronze, GILT, GILT, GILT, GILT])
  })
}
const counter = (b, w, h) => { // two columns and a beam; returns its top
  for (const s of [-1, 1]) b.at(s * (w / 2 - 0.35), 0, 0, () => { if (!b.level) return b.box(0, 0, 0, 0.4, h, 0.4, STONE.pinkGranite, 'fblr'); b.box(0, 0, 0, 0.8, 0.3, 0.8, LUNA); b.lathe([[0.36, 0.3, 0.8], [0.26, 0.5], [0.225, h - 0.5], [0.4, h - 0.12], [0.4, h]], 7, [LUNA, STONE.pinkGranite, GILT, LUNA]) })
  b.box(0, h, 0, w, 0.32, 0.62, LUNA, 'fblrtd'); if (b.level) b.box(0, h + 0.32, 0, w + 0.24, 0.13, 0.84, GILT, 'fblrtd')
  return h + 0.45
}
export function eggs(b, { w = 6.4, h = 4.6, done = 2 } = {}) {
  const y = counter(b, w, h), at = (i) => ((i - 3) * (w - 1)) / 7
  if (!b.level) { for (let i = done; i < 7; i++) b.at(at(i), y, 0, () => b.lathe([[0.3, 0.1], [0.32, 0.5], [0, 0.95]], 4, LUNA)); return }
  b.box(0, h * 0.42, 0, w - 1.1, 0.14, 0.3, 0x8a5a34, 'fbtd') // the rail where the ones already counted rest
  for (let i = 0; i < 7; i++) b.at(at(i), i < done ? h * 0.42 + 0.14 : y, 0, () => { b.lathe([[0.2, 0], [0.24, 0.16]], 5, GILT); b.lathe([[0.2, 0.12, 0.8], [0.34, 0.36], [0.32, 0.66], [0.17, 0.9], [0, 0.98]], 7, LUNA) })
}
export function dolphins(b, { w = 6.4, h = 4.6, done = 2, colour = GILT } = {}) {
  const y = counter(b, w, h)
  for (let i = 0; i < 7; i++) b.at(((i - 3) * (w - 0.9)) / 7, y + 0.06, 0, () => {
    if (!b.level) return b.both(() => b.quad([0, 0.1, -0.5], [0, 0.0, 0.6], [0, 0.5, 0.5], [0, 0.95, -0.5], colour))
    b.at(0, 0.34, 0, () => { // tail high, head to the track, spouting
      b.limb([0, 0, 0.56], [0, 0.06, 0.2], 0.06, 0.2, colour, 5); b.limb([0, 0.06, 0.2], [0, 0.2, -0.3], 0.2, 0.13, colour, 5, false); b.limb([0, 0.2, -0.3], [0, 0.66, -0.5], 0.13, 0.05, colour, 4, false)
      b.both(() => { b.tri([-0.3, 0.86, -0.5], [0, 0.6, -0.48], [0.3, 0.86, -0.5], colour); b.tri([0, 0.22, 0.1], [0, 0.16, -0.18], [0, 0.46, -0.16], colour); for (const s of [-1, 1]) b.tri([s * 0.16, -0.02, 0.22], [s * 0.17, 0, 0], [s * 0.36, -0.2, 0.0], colour) })
    }, 0, 1, i < done ? 0.75 : 0)
    if (i >= done) b.both(() => [[0.55, 0.38], [0.95, 0.3], [1.3, -0.75], [1.62, -y + 0.16]].forEach(([z, h], k, l) => { if (k) { const [Z, H] = l[k - 1], w = 0.028; b.quad([-w, H, Z], [w, H, Z], [w, h, z], [-w, h, z], SPRAY) } })) // down into the pool
  })
}
// An obelisk of red granite, h tall from its base's top, on a stepped marble base; gilded tip. Guessed: the ball and flame of the texts stood on Rome's second circus obelisk, of AD 357.
export function obelisk(b, h = 14.3, { wide = h * 0.1, base = 2.3, stone = 0xcf7f62 } = {}) {
  const w = wide / 2, t = w * 0.66, y1 = base + h - wide * 1.15, sq = (r, y) => [[-r, y, r], [r, y, r], [r, y, -r], [-r, y, -r]]
  b.box(0, 0, 0, wide * 2.1, 0.35, wide * 2.1, LUNA); b.box(0, 0.35, 0, wide * 1.7, 0.3, wide * 1.7, IVORY); b.box(0, 0.65, 0, wide * 1.32, base - 1.0, wide * 1.32, LUNA, 'fblr'); b.box(0, base - 0.35, 0, wide * 1.55, 0.35, wide * 1.55, IVORY, 'fblrtd')
  const A = sq(w, base), B = sq(t, y1), top = [0, base + h, 0], n = b.level === 2 ? 5 : 1
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4, L = (u, v) => { const p = A[k].map((q, i) => q + (B[k][i] - q) * v), r = A[j].map((q, i) => q + (B[j][i] - q) * v); return p.map((q, i) => q + (r[i] - q) * u) }
    for (let i = 0; i < n; i++) b.quad(L(0, i / n), L(1, i / n), L(1, (i + 1) / n), L(0, (i + 1) / n), b.jit(stone, b.level ? 0.03 : 0))
    b.tri(B[k], B[j], top, GILT)
    if (b.level === 2) { const nrm = [sin((k * pi) / 2), 0, cos((k * pi) / 2)], out = (p) => p.map((q, i) => q + nrm[i] * 0.015), s = (u0, u1, v0, v1) => b.quad(out(L(u0, v0)), out(L(u1, v0)), out(L(u1, v1)), out(L(u0, v1)), 0x8f4a38) // signs cut in the stone: guessed shapes
      for (let i = 0; i < 9; i++) { const v = 0.06 + i * 0.1, a = (i * 7 + k * 3) % 4; if (a === 0) { s(0.4, 0.6, v, v + 0.05) } else if (a === 1) { s(0.3, 0.7, v, v + 0.012); s(0.45, 0.55, v + 0.018, v + 0.055) } else if (a === 2) { s(0.32, 0.42, v, v + 0.055); s(0.55, 0.68, v + 0.01, v + 0.04) } else { s(0.3, 0.7, v, v + 0.01); s(0.3, 0.7, v + 0.02, v + 0.03); s(0.3, 0.7, v + 0.04, v + 0.05) } }
      s(0.17, 0.2, 0.04, 0.95); s(0.8, 0.83, 0.04, 0.95) }
  }
}
// A long basin with a marble rim and blue water; the rim's top at y + 0.45.
export function pool(b, x0, x1, z0, z1, y, { rim = 0.4, jets = 3 } = {}) {
  const Y = y + 0.45, r = rim, water = 0x3fa3b5
  for (const [a, c, d, e] of [[x0, x1, z1 - r, z1], [x0, x1, z0, z0 + r], [x0, x0 + r, z0 + r, z1 - r], [x1 - r, x1, z0 + r, z1 - r]]) b.quad([a, Y, e], [c, Y, e], [c, Y, d], [a, Y, d], LUNA)
  b.quad([x0, y, z1], [x1, y, z1], [x1, Y, z1], [x0, Y, z1], IVORY, 0.8, 0.8); b.quad([x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], IVORY, 0.8, 0.8); b.quad([x1, y, z1], [x1, y, z0], [x1, Y, z0], [x1, Y, z1], IVORY, 0.8, 0.8); b.quad([x0, y, z0], [x0, y, z1], [x0, Y, z1], [x0, Y, z0], IVORY, 0.8, 0.8)
  if (b.level) { const w = y + 0.2, a = x0 + r, c = x1 - r, d = z0 + r, e = z1 - r; for (const [p, q] of [[[c, e], [a, e]], [[a, d], [c, d]], [[a, e], [a, d]], [[c, d], [c, e]]]) b.quad([p[0], w, p[1]], [q[0], w, q[1]], [q[0], Y, q[1]], [p[0], Y, p[1]], 0x6fb0b0) }
  const n = b.level ? max(1, Math.round((x1 - x0) / 5)) : 1, W = y + 0.22
  for (let i = 0; i < n; i++) { const p = x0 + r + ((x1 - x0 - 2 * r) * i) / n, q = x0 + r + ((x1 - x0 - 2 * r) * (i + 1)) / n; b.quad([p, W, z1 - r], [q, W, z1 - r], [q, W, z0 + r], [p, W, z0 + r], b.jit(water, b.level ? 0.06 : 0)) }
  if (b.level) for (let i = 0; i < jets; i++) b.at(x0 + ((x1 - x0) * (i + 0.5)) / jets, W, (z0 + z1) / 2, () => { b.lathe([[0.3, 0], [0.16, 0.3], [0.1, 0.5]], 6, BRONZE); b.lathe([[0.55, 0.012], [0.8, 0.012]].reverse(), 8, 0xbfe6ea); b.both(() => { for (let q = 0; q < 5; q++) { const a = (q * tau) / 5 + 0.3, c = cos(a), d = sin(a), f = (r, y, w) => [[c * r - d * w, y, d * r + c * w], [c * r + d * w, y, d * r - c * w]], P5 = [[0.03, 0.5, 0.03], [0.1, 1.12, 0.026], [0.27, 1.34, 0.022], [0.5, 1.02, 0.02], [0.66, 0.03, 0.028]].map((q) => f(...q)); for (let k = 0; k < 4; k++) b.quad(P5[k][0], P5[k][1], P5[k + 1][1], P5[k + 1][0], SPRAY) } }) })
}
// The Great Mother riding side-saddle on a running lion, 3.2 long, 3 tall; the lion runs to +x.
export function cybele(b, { gold = GILT, robe = 0x7c4a9c } = {}) {
  const lion = 0xd99a3e, mane = 0x9c5a24
  if (!b.level) { b.box(0, 0.6, 0, 2.2, 0.8, 0.6, lion, 'fblrt'); b.box(1.1, 0.9, 0, 0.8, 1.0, 0.8, mane, 'fblrt'); return b.lathe([[0.6, 0.6], [0.35, 1.9], [0, 2.8]], 4, robe) }
  b.at(0, 0, 0, () => {
    along(b, 0, 1.12, 0, () => b.lathe([[0, -1.0], [0.3, -0.85], [0.29, -0.2], [0.36, 0.45], [0.2, 0.8]], 7, lion))
    b.at(0, 1.42, 0.92, () => { along(b, 0, 0, -0.32, () => b.lathe([[0.2, 0, 0.7], [0.52, 0.16], [0.46, 0.42], [0.2, 0.52]], 9, [mane, dim(mane, 1.2), mane])); along(b, 0, 0, 0.02, () => b.lathe([[0.26, 0], [0.26, 0.22], [0.14, 0.42], [0, 0.44]], 6, lion)); for (const s of [-1, 1]) { b.box(s * 0.12, 0.08, 0.23, 0.06, 0.07, 0.04, 0x1a0f0c, 'f'); b.box(s * 0.24, 0.26, 0.02, 0.14, 0.16, 0.08, lion, 'fblrt') } })
    const leg = (s, z, k, f) => { b.limb([s * 0.18, 0.98, z], [s * 0.19, k[0], z + k[1]], 0.18, 0.1, lion, 5, false); b.limb([s * 0.19, k[0], z + k[1]], [s * 0.19, f[0], z + f[1]], 0.1, 0.09, lion, 4, false); b.box(s * 0.19, f[0] - 0.08, z + f[1] + 0.06, 0.2, 0.12, 0.3, lion, 'fblrtd') }
    leg(-1, 0.5, [0.72, 0.4], [0.5, 0.82]); leg(1, 0.5, [0.66, 0.3], [0.3, 0.66]); leg(-1, -0.72, [0.6, -0.2], [0.1, -0.46]); leg(1, -0.72, [0.58, -0.02], [0.1, -0.2])
    b.limb([0, 1.24, -0.95], [0, 1.5, -1.5], 0.06, 0.05, lion, 4, false); b.blob(0, 1.56, -1.6, 0.13, 0.17, 0.13, mane, 5)
  }, pi / 2)
  b.at(-0.15, 1.38, 0, () => { // the goddess, facing +z
    for (let i = 0; i < 8; i++) b.lathe([[0.42, -0.06, 0.7], [0.28, 0.5], [0.33, 0.85], [0.12, 1.06]], 1, i % 2 ? robe : dim(robe, 0.8), (i * tau) / 8, ((i + 1) * tau) / 8)
    b.limb([-0.12, 0.1, 0.2], [-0.12, 0.02, 0.62], 0.2, 0.18, robe, 6); b.limb([0.14, 0.1, 0.2], [0.14, 0.02, 0.62], 0.2, 0.18, robe, 6); b.limb([0, 0.02, 0.6], [0, -0.85, 0.66], 0.3, 0.33, dim(robe, 0.9), 7); for (const s of [-1, 1]) b.box(s * 0.12, -0.95, 0.74, 0.14, 0.1, 0.3, gold, 'fblrt')
    b.lathe([[0.1, 1.02], [0.1, 1.12], [0.19, 1.18], [0.2, 1.38], [0.12, 1.48]], 7, 0xe0a878); b.lathe([[0.24, 1.36], [0.27, 1.66]], 8, gold); for (let i = 0; i < 4; i++) { const a = (i * pi) / 2 + 0.4; b.box(sin(a) * 0.23, 1.64, cos(a) * 0.23, 0.13, 0.13, 0.13, gold) } // her crown is a city wall
    b.at(0, 1.02, -0.16, () => b.both(() => b.quad([-0.34, -1.0, -0.1], [0.34, -1.0, -0.1], [0.22, 0.5, 0], [-0.22, 0.5, 0], 0xe9c98a, 0.8, 0.8)))
    b.limb([-0.3, 0.88, 0], [-0.55, 0.6, 0.2], 0.09, 0.07, robe, 5, false); b.limb([-0.55, 0.6, 0.2], [-0.62, 0.95, 0.42], 0.065, 0.05, 0xe0a878, 5); b.limb([0.3, 0.88, 0], [0.5, 0.55, 0.15], 0.09, 0.07, robe, 5, false); b.limb([0.5, 0.55, 0.15], [0.62, 0.62, 0.5], 0.065, 0.05, 0xe0a878, 5)
    b.at(-0.64, 1.1, 0.44, () => b.lathe([[0.36, 0], [0.36, 0.1], [0, 0.11]], 9, [gold, 0xf3e2c4]), 0, 1, pi / 2 - 0.2) // her drum
  })
}
// A gilded Victory with a wreath and spread wings on a column of coloured stone, h in all.
export function victoryColumn(b, h = 8.4, { shaft = STONE.cipollino, holds = 'wreath' } = {}) {
  const c = h - 2.3
  if (!b.level) { b.box(0, 0, 0, 0.9, 0.8, 0.9, LUNA, 'fblrt'); b.lathe([[0.34, 0.8], [0.3, c]], 4, shaft); b.lathe([[0.4, c], [0.2, c + 1.8], [0, c + 2.1]], 4, GILT); return b.both(() => { for (const s of [-1, 1]) b.tri([0, c + 1.4, -0.1], [s * 1.1, c + 2.4, -0.3], [s * 0.5, c + 0.7, -0.2], GILT) }) }
  b.box(0, 0, 0, 1.25, 0.25, 1.25, IVORY); b.box(0, 0.25, 0, 1.0, 0.75, 1.0, LUNA, 'fblr'); b.box(0, 1.0, 0, 1.15, 0.15, 1.15, IVORY, 'fblrtd')
  b.lathe([[0.48, 1.15, 0.8], [0.5, 1.3], [0.38, 1.42, 0.7], [0.37, 2.6], [0.31, c - 0.7]], 9, [LUNA, LUNA, shaft, shaft]); b.lathe([[0.33, c - 0.7, 0.7], [0.46, c - 0.42], [0.36, c - 0.4, 0.7], [0.62, c - 0.12]], 8, [GILT, LUNA, GILT]); b.box(0, c - 0.12, 0, 1.0, 0.14, 1.0, LUNA, 'fblrtd')
  b.at(0, c + 0.02, 0, () => {
    b.blob(0, 0.2, 0, 0.22, 0.2, 0.22, STONE.night, 7)
    b.at(0, 0.36, 0, () => figure(b, 'lady', { stone: 0xf0b95a, robe: GILT, cloak: GILT, spear: false }), 0, 1.75)
    for (const s of [-1, 1]) b.both(() => { for (let k = 0; k < 4; k++) { const a = 1.25 - k * 0.42, l = 1.35 - k * 0.2, p = [cos(a) * l * s, 1.55 + sin(a) * l], q = [-sin(a) * 0.17 * s, cos(a) * 0.17], z = -0.24 - k * 0.03; b.quad([s * 0.08 - q[0] * 0.4, 1.55 - q[1] * 0.4, -0.12], [p[0] * 0.7 - q[0], 1.55 + (p[1] - 1.55) * 0.7 - q[1], z], [p[0] * 0.7 + q[0], 1.55 + (p[1] - 1.55) * 0.7 + q[1], z], [s * 0.08 + q[0] * 0.4, 1.55 + q[1] * 0.4, -0.12], k % 2 ? GILT : dim(GILT, 0.82)); b.tri([p[0] * 0.7 - q[0], 1.55 + (p[1] - 1.55) * 0.7 - q[1], z], [p[0], p[1], z - 0.04], [p[0] * 0.7 + q[0], 1.55 + (p[1] - 1.55) * 0.7 + q[1], z], k % 2 ? GILT : dim(GILT, 0.82)) } })
    if (holds === 'wreath') b.at(-0.42, 1.35, 0.3, () => b.both(() => b.lathe([[0.24, -0.05], [0.31, 0], [0.24, 0.05]], 9, 0x6f8a3c)), 0, 1, pi / 2)
  })
}
// A small shrine: two columns, a gable, a niche with a god in it. w wide, h tall. roof: tiles or gilded.
export function aedicula(b, w = 2.6, h = 4.2, { god = 'lady', wall = 0x9c3a2e, robe = IVORY, roof = 0xd9683c, deep = w * 0.75 } = {}) {
  const e = h - w * 0.36, x = w / 2, d = deep / 2
  b.box(0, 0, 0, w + 0.3, 0.45, deep + 0.3, LUNA); b.box(0, 0.45, -d * 0.35, w * 0.8, e - 0.8, deep * 0.62, wall, 'fblr')
  b.box(0, e - 0.36, 0, w + 0.05, 0.36, deep + 0.05, LUNA, 'fblrd')
  const g = [[-x - 0.12, e, d + 0.12], [x + 0.12, e, d + 0.12], [0, h, d + 0.12]], k = [[x + 0.12, e, -d - 0.12], [-x - 0.12, e, -d - 0.12], [0, h, -d - 0.12]]
  b.tri(...g, IVORY); b.tri(...k, IVORY); b.quad(g[1], k[0], k[2], g[2], roof); b.quad(k[1], g[0], g[2], k[2], roof)
  if (!b.level) { b.quad([-w * 0.28, 0.6, d * 0.66], [w * 0.28, 0.6, d * 0.66], [w * 0.28, e - 0.6, d * 0.66], [-w * 0.28, e - 0.6, d * 0.66], 0x4a281c); return }
  for (const s of [-1, 1]) b.at(s * (x - 0.16), 0.45, d - 0.14, () => b.lathe([[0.2, 0, 0.8], [0.145, 0.16], [0.125, e - 1.12], [0.23, e - 0.85], [0.23, e - 0.81]], 7, [LUNA, STONE.giallo, GILT, LUNA]))
  b.quad([-w * 0.3, 0.6, d * 0.29], [w * 0.3, 0.6, d * 0.29], [w * 0.3, e - 0.6, d * 0.29], [-w * 0.3, e - 0.6, d * 0.29], STONE.night)
  b.at(0, 0.45, d * 0.56, () => figure(b, god, { robe, fine: 1, spear: god === 'king' }), 0, (e - 1.05) * 0.9)
  b.at(0, e + (h - e) * 0.36, d + 0.13, () => b.relief(range(7).map((i) => [cos((i * tau) / 7) * 0.2, sin((i * tau) / 7) * 0.2]), 0.07, GILT))
}
// A herm: a bearded head on a square pillar, standing between two gates. h tall.
export function herm(b, h = 2.9, { stone = LUNA, w = 0.36 } = {}) {
  if (!b.level) return b.box(0, 0, 0, w, h, w, stone, 'flr')
  b.box(0, 0, 0, w * 1.5, 0.22, w * 1.4, IVORY, 'flrt'); b.at(0, 0.22, 0, () => b.lathe([[w * 0.6, 0], [w * 0.8, h - 0.95]], 4, stone, 0, tau, pi / 4)); b.box(0, h - 0.75, 0, w * 1.5, 0.18, w * 1.15, stone, 'flrtd')
  b.lathe([[0.2, h - 0.58], [0.2, h - 0.12], [0, h]], 5, [stone, 0x8a6a4a]); b.box(0, h - 0.5, 0.15, 0.2, 0.22, 0.12, 0x8a6a4a, 'flrd')
}
// A bronze bowl of fire on a stand. Put lamp(b, x, y + h + 0.5, z, ...) over it.
export function fire(b, h = 1.5) {
  b.lathe([[0.34, 0], [0.1, 0.16], [0.09, h - 0.32], [0.36, h], [0, h - 0.06, 0.5]], 6, [BRONZE, BRONZE, GILT, C.dark])
  b.lit(1.7, () => { for (const [x, z, k] of [[0.05, 0, 0.72], [-0.1, 0.03, 0.48]]) b.at(x, h - 0.05, z, () => b.lathe([[0.12, 0], [0.16, k * 0.3], [0, k]], 4, [C.ember, C.flame])) })
}
