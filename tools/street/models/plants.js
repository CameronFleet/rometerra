// What the greenery kit (horti.js) had no piece for, from its own leaves, tones and beds: reeds, the plants he gathers, clipped
// hedges, a flower bed, a pot's flowers. Metres; standing on y = 0. Each at three levels, as there: 0 far, 1 middle, 2 near.
import { leaf, lump, blades, heads, bed, bush, fleck, FRESH, DRY, MYRTLE, BAY, SOIL } from './horti.js'
import { mix, dim } from '../kit/parts.js'
const range = (n) => Array.from({ length: n }, (_, i) => i), tau = Math.PI * 2
const T = (w, d, draw) => ({ w, d, ground: 0.3, strength: 0.55, draw })
const WHEAT = [0xe6b84a, 0xd9a63c, 0xf2cf6a, 0xc99a3e]
// Plants in rows on a bed w by d: put(x, z, i).
const rows = (w, d, n, m, put) => { for (const i of range(n)) for (const j of range(m)) put(-w / 2 + (w * (i + 0.5)) / n + 0.1 * (fleck(i, j) - 0.5), -d / 2 + (d * (j + 0.5)) / m + 0.1 * (fleck(j, i + 4) - 0.5), i * m + j) }
// A spike of small flowers on a stem.
const spike = (b, x, y, z, h, r, c) => b.at(x, y, z, () => b.lathe([[r * 0.55, 0], [r, h * 0.35], [0, h]], b.fine ? 4 : 3, c), x * 9)
function reeds(b) {
  const F = b.fine
  if (!b.level) return b.both(() => { for (const i of range(3)) { const a = (i / 3) * Math.PI, x = Math.sin(a) * 1.1, z = Math.cos(a) * 1.1; b.tri([-x, -0.2, -z], [x, -0.2, z], [x * 0.2, 1.7, z * 0.2], 0x93a052) } })
  b.sway(0.09, () => {
    for (const i of range(F ? 11 : 5)) { const a = i * 2.4, o = 1.15 * Math.sqrt((i + 0.5) / (F ? 11 : 5)); blades(b, Math.sin(a) * o, -0.1, Math.cos(a) * o, F ? 8 : 5, 1.55 + 0.4 * fleck(i, 2), 0.5, F ? 0.05 : 0.11, [0x7f9d48, 0x92b056, 0xb4bd58, 0x6f8a3c], i * 1.7) }
    for (const i of range(F ? 13 : 5)) { const a = i * 2.4 + 1, o = 1.05 * Math.sqrt((i + 0.5) / 13), x = Math.sin(a) * o, z = Math.cos(a) * o, h = 1.5 + 0.55 * fleck(i, 5); if (F) b.box(x, 0, z, 0.03, h, 0.03, 0x8f9a4c, 'fblr'); b.at(x, h - 0.05, z, () => b.lathe([[0.05, 0], [0.065, 0.2], [0, 0.36]], F ? 4 : 3, 0x7a4a2c)) }
  })
}
// He knows each by its colour: herbs pink, flax blue, madder by its red roots, myrtle by its white stars, wheat gold.
function herbs(b) {
  bed(b, 0, 3, 2, 0.16)
  if (!b.level) return b.box(0, 0.16, 0, 2.7, 0.55, 1.7, 0xb06a8c, 'fblrt')
  const F = b.fine
  b.sway(0.04, () => rows(2.7, 1.7, F ? 6 : 4, F ? 4 : 3, (x, z, i) => {
    blades(b, x, 0.16, z, F ? 5 : 4, 0.42, 0.3, F ? 0.075 : 0.14, [0x6f9460, 0x86ab6c, 0x9dba7c], i * 1.3)
    for (const j of range(F ? 3 : 1)) spike(b, x + 0.13 * Math.sin(j * 2.1 + i), 0.42 + 0.12 * fleck(i, j), z + 0.13 * Math.cos(j * 2.1 + i), 0.34, F ? 0.062 : 0.13, [0xd05a97, 0xe07fb0, 0xb8488a][(i + j) % 3])
  }))
}
function flax(b) {
  bed(b, 0, 3, 2, 0.14)
  if (!b.level) return b.box(0, 0.14, 0, 2.7, 0.7, 1.7, 0x7f9cc4, 'fblrt')
  const F = b.fine
  b.sway(0.07, () => rows(2.7, 1.7, F ? 8 : 5, F ? 5 : 3, (x, z, i) => {
    blades(b, x, 0.12, z, F ? 5 : 4, 0.72, 0.24, F ? 0.05 : 0.09, FRESH, i * 1.9)
    for (const j of range(F ? 3 : 1)) heads(b, x + 0.17 * Math.sin(j * 2.1 + i), 0.76 + 0.16 * fleck(i, j + 2), z + 0.17 * Math.cos(j * 2.1 + i), F ? 0.12 : 0.19, [0x6f94ee, 0x88a8f6, 0x5a80dc][(i + j) % 3], F ? 5 : 3)
  }))
}
function madder(b) {
  const F = b.fine, RED = 0xb53a2c
  bed(b, 0, 3, 2, 0.16)
  if (!b.level) { b.box(0, 0.16, -0.2, 2.7, 0.35, 1.3, 0x6f9440, 'fblrt'); return b.box(0, 0.16, 0.8, 2.5, 0.08, 0.25, RED, 'ft') }
  b.sway(0.03, () => rows(2.7, 1.3, F ? 6 : 4, F ? 3 : 2, (x, z, i) => { for (const y of F ? [0, 0.17] : [0.05]) for (const j of range(F ? 6 : 5)) { const a = (j / (F ? 6 : 5)) * tau + i + y * 5, u = Math.sin(a), v = Math.cos(a), r = 0.32 - y * 0.5, w = F ? 0.07 : 0.11, X = x, Z = z - 0.25; leaf(b, [X - v * w, 0.18 + y, Z + u * w], [X + v * w, 0.18 + y, Z - u * w], [X + u * r, 0.33 + y, Z + v * r], [0x5d8238, 0x7aa04a, 0x8db552][(i + j) % 3], [0.8, 0.8, 1.1]) } }))
  // The roots, dug and laid out to dry along the front.
  for (const i of range(F ? 15 : 6)) { const x = -1.3 + (2.6 * (i + 0.5)) / (F ? 15 : 6); b.limb([x - 0.16, 0.2, 0.7 + 0.12 * fleck(i)], [x + 0.18, 0.21, 0.84 + 0.1 * fleck(i, 2)], 0.045, 0.015, [RED, 0xc9503a, 0x98301f][i % 3], 3, false) }
}
function myrtleBed(b) {
  const L = [[-0.6, 0.05, 0.78, 1.6], [0.62, -0.25, 0.8, 1.45], [0.2, 0.75, 0.6, 1]]
  if (!b.level) { for (const [x, z, r, h] of L) b.at(x, -0.1, z, () => b.lathe([[r * 0.8, 0], [r, h * 0.5], [0, h * 1.05]], 5, MYRTLE[1])); return }
  b.sway(0.04, () => { bush(b, () => 0, L, [MYRTLE], 84, 0.5); for (const i of range(b.fine ? 42 : 15)) { const [x, z, r, h] = L[i % 3], a = i * 2.4, e = 0.1 + fleck(i, 2) * 1.1; heads(b, x + Math.sin(a) * Math.cos(e) * r * 1.02, h * 0.36 + Math.sin(e) * h * 0.68, z + Math.cos(a) * Math.cos(e) * r * 1.02, b.fine ? 0.1 : 0.15, 0xfff8e8, b.fine ? 5 : 3) } })
}
function wheat(b) {
  bed(b, 0, 4, 2.5, 0.1)
  if (!b.level) return b.box(0, 0.1, 0, 3.8, 0.85, 2.3, WHEAT[1], 'fblrt')
  const F = b.fine
  b.sway(0.07, () => rows(3.8, 2.3, F ? 10 : 6, F ? 6 : 4, (x, z, i) => {
    blades(b, x, 0.08, z, F ? 4 : 3, 0.72, 0.2, F ? 0.05 : 0.1, WHEAT, i * 1.7)
    for (const j of range(F ? 2 : 1)) spike(b, x + 0.12 * Math.sin(j * 3 + i), 0.7 + 0.16 * fleck(i, j), z + 0.12 * Math.cos(j * 3 + i), 0.34, F ? 0.075 : 0.12, WHEAT[(i + j) % 3])
  }))
}
function lettuces(b) { // a market-garden bed 5 long: heads of lettuce, a few flowers for garlands at the ends
  bed(b, 0, 5, 1.65, 0.17)
  const F = b.fine, G = [0x9dbb4c, 0xb4c866, 0x7fa65a, 0x8a5a62]
  if (!b.level) return b.box(0, 0.17, 0, 4.6, 0.25, 1.2, G[0], 'fblrt')
  rows(4.7, 1.3, F ? 8 : 6, 2, (x, z, i) => {
    const col = Math.floor(i / 2), edge = col === 0 || col === (F ? 7 : 5), c = G[(i + col) % 4]
    if (edge) { b.sway(0.04, () => { blades(b, x, 0.15, z, F ? 5 : 3, 0.4, 0.26, F ? 0.06 : 0.12, FRESH, i); for (const j of range(F ? 3 : 1)) heads(b, x + 0.14 * Math.sin(j * 2.1), 0.5, z + 0.14 * Math.cos(j * 2.1), F ? 0.1 : 0.17, [0xe2452a, 0xffc640, 0xfff1d2][(i + j) % 3]) }); return }
    if (!F) return b.at(x, 0.14, z, () => b.lathe([[0.18, 0], [0.32, 0.2], [0, 0.32]], 5, c))
    for (const [n, r, y] of [[6, 0.31, 0.16], [4, 0.17, 0.3]]) for (const j of range(n)) { const a = (j / n) * tau + i + y, q = (o, h, w) => [x + Math.sin(a + w) * o, 0.14 + h, z + Math.cos(a + w) * o]; leaf(b, q(0.05, 0, 0), q(r, y, -0.5), q(r, y, 0.5), mix(c, 0xe0e6a0, y), [0.7, 1.05, 1.05]) }
  })
}
// A clipped hedge, 4 long, 1.5 deep and 2 high: a dark core under small leaves. Pieces join end to end.
const clipped = (w, h, d, tones, bloom) => (b) => {
  const F = b.fine, c = 0.1
  b.box(0, -0.4, 0, w, h + 0.4 - (b.level ? c : 0), d - (b.level ? 2 * c : 0), b.level ? tones[0] : tones[1], 'fblrt')
  if (!b.level) return
  const area = 2 * h + d, n = F ? Math.round(w * area * 5) : Math.round(w * area * 1.4), s = F ? 0.24 : 0.44
  b.sway(0.015, () => { for (const i of range(n)) {
    const t = (((i * 0.618034) % 1) * area), x = -w / 2 + (w * (i + 0.5)) / n, tone = tones[Math.floor(fleck(i, 3) * 3)], a = fleck(i, 6) * tau
    // Up the front, over the top, down the back.
    const [y, z, ny, nz] = t < h ? [t, d / 2 - c, 0, 1] : t < h + d ? [h - c, d / 2 - (t - h), 1, 0] : [area - t, -d / 2 + c, 0, -1]
    const p = (r, o, out) => { const u = Math.cos(a + o) * r, v = Math.sin(a + o) * r; return [Math.max(-w / 2, Math.min(w / 2, x + u)), y + (nz ? v : 0) + ny * out, z + (nz ? 0 : v) + nz * out] }
    leaf(b, p(s, -0.9, 0), p(s, 0.9, 0), p(s * 0.9, Math.PI, c + 0.05), tone, [0.9, 0.9, 1.1], [0, ny, nz])
  }
  if (bloom) for (const i of range(F ? Math.round(w * d * 3.4) : Math.round(w * d * 1.8))) heads(b, -w / 2 + w * fleck(i, 1), h - 0.02, -d / 2 + d * fleck(i, 2), F ? 0.17 : 0.25, bloom[i % bloom.length], F ? 5 : 3) })
}
function bouquet(b) { // what stands in a flower pot: leaves and a few bright heads, rooted at y = 0 (the pot's rim)
  const F = b.fine
  if (!b.level) return b.at(0, 0, 0, () => b.lathe([[0.25, 0], [0.55, 0.35], [0, 0.8]], 5, FRESH[2]))
  b.sway(0.03, () => { bush(b, () => 0, [[-0.12, 0, 0.42, 0.6], [0.16, 0.08, 0.4, 0.5]], [FRESH, MYRTLE], F ? 34 : 14, 0.55); for (const i of range(F ? 12 : 6)) { const a = i * 2.4, r = 0.42 * Math.sqrt((i + 0.5) / 12); heads(b, Math.sin(a) * r, 0.62 - r * 0.45, Math.cos(a) * r, F ? 0.1 : 0.15, [0xe2452a, 0xffc640, 0xff734b, 0xfff1d2][i % 4], 5) } })
}
export default { id: 'plants', pieces: {
  reeds: T(2.4, 2.4, reeds), herbs: T(3, 2, herbs), flax: T(3, 2, flax), madder: T(3, 2, madder), myrtleBed: T(2.6, 2.6, myrtleBed), wheat: T(4, 2.5, wheat), lettuces: T(5, 1.65, lettuces),
  hedge: T(4, 1.5, clipped(4, 2, 1.5, BAY)), roses: T(5, 3, clipped(5, 0.9, 3, MYRTLE, [0xd8518a, 0xffc93f, 0xfff0d2, 0xe2452a])), bouquet: T(1, 1, bouquet),
} }
