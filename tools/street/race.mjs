// The race's models for the game (chariot-view.js), from the same drawings as the Circus's own teams (kit/circus.js): a horse
// without legs, its legs in twelve moments of a gallop, a chariot, a wheel, and a driver standing, dragged and sitting up.
// What is in the team's colour, or the horse's, is written apart in white, and gets its colour when it is drawn.
//   node tools/street/race.mjs      writes chariot-models.js
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { bake } from './kit/kit.js'
import { bench, dim, P } from './kit/parts.js'
import { chariot, driver } from './kit/circus.js'
const { sin, cos, PI: pi, min, max, hypot, atan2, acos } = Math, TEAM = [8, 8, 8], COAT = [1, 1, 1], DARK = 0x1a0f0c, STRAP = 0x5a3322
const along = (b, x, y, z, fn) => b.at(x, y, z, fn, 0, 1, pi / 2)
export const POSES = 12
function body(b) { // (kit/circus.js racer, without its legs)
  along(b, 0, 1.18, 0, () => b.lathe([[0, -0.92], [0.2, -0.87], [0.31, -0.7], [0.325, -0.42], [0.265, 0.0], [0.33, 0.42], [0.3, 0.62], [0.15, 0.82]], 8, [COAT, COAT, COAT, TEAM, COAT, COAT, COAT]))
  b.at(0, 1.3, 0.62, () => {
    b.limb([0, -0.14, -0.06], [0, 0.46, 0.5], 0.26, 0.135, COAT, 6, false); b.limb([0, 0.56, 0.42], [0, 0.28, 0.92], 0.155, 0.08, COAT, 6)
    b.both(() => { b.quad([0, 0.12, -0.14], [0, 0.56, 0.32], [0, 0.74, 0.24], [0, 0.26, -0.28], dim(COAT, 0.5)); for (const s of [-1, 1]) b.tri([s * 0.04, 0.64, 0.42], [s * 0.13, 0.64, 0.42], [s * 0.1, 0.84, 0.4], COAT); b.quad([0, 0.66, 0.52], [0, 0.98, 0.52], [0, 1.24, 0.12], [0, 0.72, 0.26], TEAM) })
    for (const s of [-1, 1]) b.box(s * 0.12, 0.47, 0.62, 0.06, 0.06, 0.07, DARK, 'fblrt')
    b.lathe([[0.17, 0.2], [0.17, 0.27]].map(([r, y]) => [r, y]), 0 || 6, TEAM)
  })
  along(b, 0, 1.18, 0.34, () => b.lathe([[0.335, -0.1], [0.355, 0.2]], 8, TEAM)) // the breast band
  b.limb([0, 1.34, -0.82], [0, 1.24, -1.34], 0.1, 0.06, dim(COAT, 0.45), 5); b.limb([0, 1.24, -1.34], [0, 1.0, -1.46], 0.07, 0.02, dim(COAT, 0.45), 4)
}
// One leg at moment u of its stride: on the ground from ahead to behind for a quarter of it, then folded up and swung forward.
function leg(b, side, hind, u) {
  const top = [side * 0.17, 1.04, hind ? -0.62 : 0.56], A = hind ? 0.58 : 0.55, stance = 0.28, up = hind ? 0.5 : 0.62, low = hind ? 0.56 : 0.5
  let z, y
  if (u < stance) (z = A - (2 * A * u) / stance), (y = 0.09)
  else { const k = (u - stance) / (1 - stance), e = k * k * (3 - 2 * k); z = -A + 2 * A * e + (hind ? 0.12 : 0.2) * sin(pi * k); y = 0.09 + (hind ? 0.38 : 0.5) * sin(pi * k) ** 0.9 * (1 - 0.3 * k) }
  z += hind ? 0.02 : 0.06
  let dy = y - top[1], dz = z, d = hypot(dy, dz), full = up + low - 0.01
  if (d > full) (dy *= full / d), (dz *= full / d), (d = full)
  const a = acos(max(-1, min(1, (up * up + d * d - low * low) / (2 * up * d)))), to = atan2(dz, -dy), k = to + (hind ? -1 : 1) * a // hocks bend back, knees forward
  const knee = [top[0], top[1] - cos(k) * up, top[2] + sin(k) * up], foot = [side * 0.16, top[1] + dy, top[2] + dz]
  b.limb([top[0], top[1] + 0.08, top[2]], knee, hind ? 0.19 : 0.145, 0.07, COAT, 5, false)
  b.limb(knee, [foot[0], foot[1] + 0.05, foot[2]], 0.07, 0.05, dim(COAT, 0.62), 4, false)
  b.limb([foot[0], foot[1] + 0.06, foot[2] - 0.01], [foot[0], foot[1] - 0.07, foot[2] + 0.05], 0.055, 0.075, dim(COAT, 0.3), 4)
}
const STEP = [[-1, 1, 0], [1, 1, 0.12], [-1, 0, 0.42], [1, 0, 0.56]] // side, hind, when in the stride: hind pair, then the fore pair
const list = {
  horse: [body],
  ...Object.fromEntries(Array.from({ length: POSES }, (_, i) => ['legs' + i, [(b) => { for (const [s, h, w] of STEP) leg(b, s, h, (((i / POSES - w) % 1) + 1) % 1) }]])),
  chariot: [(b) => { // without wheels: they turn
    const box = b.at
    b.at = (x, y, z, fn, ...rest) => (y === 0.42 && Math.abs(x) === 0.6 ? undefined : box(x, y, z, fn, ...rest))
    chariot(b, TEAM, { pole: 2.6 }); b.at = box
    b.box(0, 1.4, 3.42, 1.35, 0.07, 0.08, 0x8a5a34, 'fblrtd')
  }],
  wheel: [(b) => b.at(0, 0, 0, () => {
    const r = 0.44, n = 12, p = (i, q, z) => [cos((i * 2 * pi) / n) * q, sin((i * 2 * pi) / n) * q, z]
    b.both(() => { for (let i = 0; i < n; i++) { b.quad(p(i, r * 0.78, 0), p(i, r, 0), p(i + 1, r, 0), p(i + 1, r * 0.78, 0), 0x6d3c24); b.quad(p(i, r, -0.05), p(i + 1, r, -0.05), p(i + 1, r, 0.05), p(i, r, 0.05), P.iron) }
      for (let i = 0; i < 3; i++) { const a = (i * pi) / 3, c = cos(a) * r * 0.8, d = sin(a) * r * 0.8, e = 0.07; b.quad([c + d * e, d - c * e, 0], [-c + d * e, -d - c * e, 0], [-c - d * e, -d + c * e, 0], [c - d * e, d + c * e, 0], 0xb97f48) } })
    b.box(0, -0.06, 0, 0.12, 0.12, 0.2, 0xffbf45, 'fblrtd')
  }, pi / 2)],
  stands: [(b) => driver(b, TEAM, { whip: false, lean: 0.2 })],
  whips: [(b) => driver(b, TEAM, { lean: 0.3 })],
  dragged: [(b) => prone(b)],
  sits: [(b) => sitting(b)],
}
const SKIN = 0xa8643e
// What lies in the sand, and who is out on it: a heap, a dropped sack, a lamp stand knocked over, a man with his rake, a groom waving.
Object.assign(list, {
  heap: [(b) => { b.lathe([[0.85, 0], [0.6, 0.2], [0.25, 0.42], [0, 0.46]], 8, 0xa8713a) }],
  sack: [(b) => { b.blob(0, 0.22, 0, 0.42, 0.26, 0.6, 0xd8c39a, 7); b.limb([0, 0.28, 0.5], [0, 0.34, 0.8], 0.13, 0.17, 0xb99c6c, 6) }],
  lamp: [(b) => b.at(0, 0.16, 0, () => { b.limb([0, 0, -0.9], [0, 0.04, 0.6], 0.07, 0.06, 0xc1843a, 6); b.limb([0, 0.04, 0.6], [0, 0.1, 0.95], 0.1, 0.36, 0xffbf45, 8); b.lit(1.7, () => b.lathe([[0.16, 0.02], [0.2, 0.3], [0, 0.75]], 5, [0xff8a2a, 0xffd25e])) }, 0.5)],
  rake: [(b) => { man(b, [[-0.42, 0.75, 0.25], [-0.2, 0.55, 0.55]], [[0.42, 0.95, 0.2], [0.1, 0.8, 0.5]]); b.limb([0.2, 1.75, 0.35], [-0.35, 0.06, 1.5], 0.03, 0.03, 0x8a5a34, 4); b.at(-0.35, 0.05, 1.5, () => b.box(0, 0, 0, 0.8, 0.06, 0.08, 0x6d3c24, 'fblrt'), 0.4) }],
  groom: [(b) => man(b, [[-0.5, 1.15, 0.05], [-0.42, 1.75, 0.1]], [[0.5, 1.15, 0.05], [0.62, 1.7, 0.1]])],
})
// The lap counters' own, taken over while a race runs (kit/circus.js eggs, dolphins).
Object.assign(list, {
  egg: [(b) => { b.lathe([[0.2, 0], [0.24, 0.16]], 5, 0xffbf45); b.lathe([[0.2, 0.12, 0.8], [0.34, 0.36], [0.32, 0.66], [0.17, 0.9], [0, 0.98]], 7, 0xfff1dc) }],
  dolphin: [(b) => { const c = 0xf0b95a; b.limb([0, 0, 0.56], [0, 0.06, 0.2], 0.06, 0.2, c, 5); b.limb([0, 0.06, 0.2], [0, 0.2, -0.3], 0.2, 0.13, c, 5, false); b.limb([0, 0.2, -0.3], [0, 0.66, -0.5], 0.13, 0.05, c, 4, false)
    b.both(() => { b.tri([-0.3, 0.86, -0.5], [0, 0.6, -0.48], [0.3, 0.86, -0.5], c); b.tri([0, 0.22, 0.1], [0, 0.16, -0.18], [0, 0.46, -0.16], c); for (const s of [-1, 1]) b.tri([s * 0.16, -0.02, 0.22], [s * 0.17, 0, 0], [s * 0.36, -0.2, 0.0], c) }) }],
  // A tall red banner at each post, to be seen from the far end of the straight.
  banner: [(b) => { b.lathe([[0.5, 0], [0.42, 0.3], [0.13, 0.5], [0.11, 13.6], [0.3, 13.8], [0, 14.3]], 8, [0xffd97a, 0xffbf45, 0xffd97a, 0xffbf45, 0xffd97a]); b.both(() => { const n = 5, m = 6, q = (i, j) => [(i / n) * 3.4 - 1.7, 13.2 - (j / m) * 6, 0.22 + 0.16 * sin(i * 1.5 + j * 0.8)]; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.quad(q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), j === 1 || j === 4 ? 0xffd24a : 0xd4210f) }); b.box(0, 13.2, 0.2, 3.7, 0.14, 0.14, 0xffbf45, 'fblrtd') }],
  // The man who starts it: on a draped stand, his arm up. The cloth is a thing of its own.
  starter: [(b) => { b.box(0, 0, 0, 2.6, 2.6, 2.2, 0xa8201f, 'fblr'); b.box(0, 2.6, 0, 2.9, 0.22, 2.5, 0xfff1ce, 'fblrt'); b.box(0, 0.9, 1.12, 2.62, 0.3, 0.04, 0xffbf45, 'f'); b.at(0, 2.82, 0, () => { b.lathe([[0.42, 0], [0.34, 0.8], [0.4, 1.3], [0.34, 1.5], [0.12, 1.66]], 9, [0xfff6e4, 0xf2ead8, 0xc0392b, 0xfff6e4]); b.lathe([[0.1, 1.6], [0.19, 1.78], [0.2, 1.98], [0, 2.14]], 7, [SKIN, SKIN, 0x9a8a7a]); b.limb([0.34, 1.42, 0], [0.6, 1.95, 0.05], 0.12, 0.09, 0xfff6e4, 5, false); b.limb([0.6, 1.95, 0.05], [0.68, 2.55, 0.1], 0.08, 0.07, SKIN, 5) }) }],
  cloth: [(b) => b.both(() => { const n = 6, y = (i, j) => [(i / n - 0.5) * 1.5, -(j / n) * 1.9, 0.12 * sin(i * 1.7 + j * 0.9)]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b.quad(y(i, j), y(i, j + 1), y(i + 1, j + 1), y(i + 1, j), [1.0, 0.98, 0.93], 1, 1, 1, 1) })],
})
function man(b, left, right) { // plain tunic in a dyed colour, bare head
  for (const s of [-1, 1]) { b.limb([s * 0.14, 0.82, 0.02], [s * 0.19, 0.08, s * 0.12], 0.13, 0.085, SKIN, 5, false); b.box(s * 0.19, 0, s * 0.12 + 0.05, 0.17, 0.1, 0.32, STRAP, 'fblrt') }
  b.at(0, 0.72, 0, () => {
    b.lathe([[0.33, -0.05, 0.65], [0.24, 0.34], [0.28, 0.62], [0.31, 0.8], [0.13, 0.96]], 8, [TEAM, TEAM, TEAM, TEAM])
    for (const [s, [e, h]] of [[-1, left], [1, right]]) { b.limb([s * 0.3, 0.8, 0], [e[0], e[1] - 0.2, e[2]], 0.095, 0.08, SKIN, 5, false); b.limb([e[0], e[1] - 0.2, e[2]], [h[0], h[1] - 0.2, h[2]], 0.075, 0.07, SKIN, 5) }
    b.lathe([[0.1, 0.9, 0.7], [0.1, 1.02], [0.185, 1.08], [0.2, 1.26], [0.17, 1.34]], 7, SKIN); b.lathe([[0.215, 1.18, 0.85], [0.2, 1.34], [0, 1.44]], 7, 0x2a1610); for (const s of [-1, 1]) b.box(s * 0.075, 1.15, 0.185, 0.045, 0.06, 0.03, DARK, 'f')
  })
}
const head = (b) => { b.lathe([[0.1, 0.9, 0.7], [0.1, 1.02], [0.185, 1.08], [0.2, 1.26], [0.17, 1.36]], 7, SKIN); b.lathe([[0.235, 1.2, 0.85], [0.225, 1.32], [0.13, 1.44], [0, 1.47]], 8, [STRAP, TEAM, TEAM]); for (const s of [-1, 1]) b.box(s * 0.075, 1.15, 0.185, 0.045, 0.06, 0.03, DARK, 'f') }
const trunk = (b) => { b.at(0, 0, 0, () => { b.lathe([[0.34, 0, 0.65], [0.235, 0.34]], 8, [TEAM]); b.lathe([[0.25, 0.3, 0.8], [0.265, 0.4], [0.25, 0.5], [0.27, 0.62], [0.32, 0.8], [0.13, 0.96]], 7, [STRAP, 0xc08a4c, STRAP, TEAM, TEAM]) }, 0, [1, 1, 0.78]) }
// Face down, head and arms to +z, the middle of him at z = 0: on his stomach behind four horses.
function prone(b) {
  b.at(0, 0.26, -0.55, () => {
    trunk(b); b.at(0, -0.02, 0.06, () => head(b), 0, 1, -0.55)
    for (const s of [-1, 1]) { b.limb([s * 0.28, 0.82, 0], [s * 0.3, 1.2, 0.05], 0.095, 0.08, SKIN, 5, false); b.limb([s * 0.3, 1.2, 0.05], [s * 0.1, 1.58, -0.12], 0.075, 0.07, SKIN, 5) }
    b.limb([-0.13, 0.1, 0], [-0.2, -0.75, 0.06], 0.13, 0.085, SKIN, 5, false); b.limb([0.13, 0.1, 0], [0.24, -0.4, 0.1], 0.13, 0.1, SKIN, 5, false); b.limb([0.24, -0.4, 0.1], [0.26, -0.55, -0.5], 0.095, 0.07, SKIN, 5, false)
    b.box(-0.2, -0.95, 0.05, 0.15, 0.24, 0.12, STRAP, 'fblrtd'); b.box(0.26, -0.62, -0.55, 0.15, 0.12, 0.28, STRAP, 'fblrtd')
  }, 0, 1, pi / 2)
}
function sitting(b) {
  b.at(0, 0.1, 0, () => {
    trunk(b); head(b)
    for (const s of [-1, 1]) { b.limb([s * 0.14, 0.1, 0.1], [s * 0.22, 0.42, 0.55], 0.13, 0.1, SKIN, 5, false); b.limb([s * 0.22, 0.42, 0.55], [s * 0.24, 0.0, 0.95], 0.095, 0.07, SKIN, 5, false); b.box(s * 0.24, -0.08, 1.02, 0.15, 0.12, 0.3, STRAP, 'fblrtd'); b.limb([s * 0.3, 0.8, 0], [s * 0.42, 0.5, 0.2], 0.095, 0.08, SKIN, 5, false); b.limb([s * 0.42, 0.5, 0.2], [s * 0.26, 0.5, 0.5], 0.075, 0.07, SKIN, 5) }
  })
}
const UNIT = 0.001, out = {}
let corners = 0
for (const [id, [draw]] of Object.entries(list)) {
  const b = bench(T, 11, true)
  b.level = 2
  draw(b)
  const m = bake(T, b, { cell: 0.12, ground: id === 'wheel' ? 1 : 0.5, strength: id === 'cloth' ? 0 : 0.8 }), parts = { own: [], dyed: [] }
  for (let t = 0; t < b.pos.length / 9; t++) {
    const dyed = b.col[t * 9] > 2.5, to = parts[dyed ? 'dyed' : 'own']
    for (let c = 0; c < 3; c++) { const o = t * 9 + c * 3; to.push([0, 1, 2].map((k) => Math.round(m.pos[o + k] / UNIT)).concat([0, 1, 2].map((k) => Math.round(255 * Math.sqrt(min(1, m.col[o + k] / (dyed ? 8 : 1))))))) }
  }
  for (const [k, v] of Object.entries(parts)) if (v.length) {
    const seen = new Map(), kept = [], index = []
    for (const q of v) { const key = q.join(); if (!seen.has(key)) seen.set(key, kept.length), kept.push(q); index.push(seen.get(key)) }
    const pos = new Int16Array(kept.flatMap((q) => q.slice(0, 3))), col = new Uint8Array(kept.flatMap((q) => q.slice(3)))
    out[id + (k === 'dyed' ? 'Dyed' : '')] = [kept.length, index.length, Buffer.concat([pos, new Uint16Array(index), col].map((a) => Buffer.from(a.buffer))).toString('base64')]
    corners += index.length
  }
}
const text = `// Written by tools/street/race.mjs: not by hand. [corners, indices, base64: int16 positions in millimetres, uint16 index, uint8 colour as a square root]\nexport const POSES = ${POSES}, UNIT = ${UNIT}\nexport const models = ${JSON.stringify(out)}\n`
writeFileSync(new URL('../../models/chariot-models.js', import.meta.url), text)
console.log(Object.entries(out).map(([k, v]) => k + ' ' + v[1] / 3).join(', '), '|', (text.length / 1024).toFixed(0) + ' KB', corners / 3, 'triangles in all')
