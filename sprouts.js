// The small plants of the open ground: grass and flower clumps, low bushes, weeds and corn, thousands of them, in the greenery
// kit's own leaves and tones (tools/street/models/horti.js). They are made with the ground they stand on, square by square
// (stream-make.js), so that nothing is held for what is far away. Pure: no imports, the worker uses it too.
//   sprout(kind, x, y, z, size, yaw, tri)   tri(p, q, r, colour, ka, kb, kc): a leaf seen from both sides, darker at the foot
const fleck = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) }
const DRY = [0xecd688, 0xdcc470, 0xcbbd6c, 0xf2e2a4], FRESH = [0x92b056, 0xa8be62, 0x7f9d48], MASTIC = [0x5a7238, 0x809a4a, 0xaabf64], MYRTLE = [0x47683a, 0x63904a, 0x8fb560], WHEAT = [0xe6b84a, 0xd9a63c, 0xf2cf6a, 0xc99a3e]
const HEADS = [0xe2452a, 0xfff1d2, 0xe2452a, 0xb765a4, 0xffc640]
export const SPROUTS = ['grass', 'flowers', 'shrub', 'weeds', 'corn']
export function sprout(kind, X, Y, Z, size, yaw, tri) {
  const c = Math.cos(yaw), s = Math.sin(yaw), seed = fleck(X, Z) * 50
  const at = (u, h, v) => [X + (u * c + v * s) * size, Y + h * size, Z + (v * c - u * s) * size]
  const blades = (u, v, n, h, spread, w, tones, k) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + k, o = spread * (0.5 + fleck(i, k)), H = h * (0.7 + 0.5 * fleck(i, k + 3)), p = Math.sin(a), q = Math.cos(a), x = u + p * o * 0.25, z = v + q * o * 0.25
      tri(at(x - q * w, -0.12, z + p * w), at(x + q * w, -0.12, z - p * w), at(x + p * o, H, z + q * o), tones[Math.floor(fleck(i, k + 7) * tones.length)], 0.78, 0.78, 1.12)
    }
  }
  const head = (u, h, v, r, colour) => {
    tri(at(u - r, h, v), at(u + r, h, v), at(u, h + r * 0.5, v + r), colour, 0.95, 0.95, 1.05)
    tri(at(u + r, h, v), at(u - r, h, v), at(u, h + r * 0.5, v - r), colour, 0.95, 0.95, 1.05)
  }
  const spot = (i, n, R) => { const a = i * 2.4 + seed, o = Math.sqrt((i + 0.5) / n) * R; return [Math.sin(a) * o, Math.cos(a) * o * 0.8] }
  if (kind === 'grass') for (let i = 0; i < 7; i++) blades(...spot(i, 7, 1.15), 5, 0.72 - 0.2 * (i / 7), 0.34, 0.055, i % 3 === 2 ? FRESH : DRY, seed + i * 1.3)
  else if (kind === 'flowers') {
    for (let i = 0; i < 6; i++) blades(...spot(i, 6, 1.05), 4, 0.5, 0.32, 0.065, FRESH, seed + i * 1.7)
    for (let i = 0; i < 8; i++) { const [u, v] = spot(i, 8, 1.1); head(u, 0.42 + 0.2 * fleck(i, seed), v, 0.09, HEADS[Math.floor(seed + i / 3) % 5]) }
  } else if (kind === 'shrub') {
    // A dark heart under single leaves that point up and out.
    for (const [m, [u, v, r, h]] of [[-0.35, 0, 0.62, 0.8], [0.45, 0.2, 0.5, 0.58]].entries()) {
      const tones = seed % 2 < 1 ? MASTIC : MYRTLE
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832, b = ((i + 1) / 5) * 6.2832; tri(at(u + Math.sin(a) * r * 0.75, -0.1, v + Math.cos(a) * r * 0.75), at(u + Math.sin(b) * r * 0.75, -0.1, v + Math.cos(b) * r * 0.75), at(u, h * 0.8, v), tones[0], 0.7, 0.7, 0.95) }
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4 + m + seed, e = Math.asin(Math.min(0.97, 0.05 + (0.95 * (i + 0.5)) / 17)), q = (o, d, up) => at(u + Math.sin(a + d) * Math.cos(e) * r * o, h * 0.28 + (Math.sin(e) * 0.72 * o + up) * h, v + Math.cos(a + d) * Math.cos(e) * r * o), W = 0.46 * (1 + 0.8 * Math.sin(e))
        tri(q(0.8, -W, -0.12), q(0.8, W, -0.12), q(1.04 + 0.14 * fleck(i, 2), 0, 0.1), tones[fleck(i, seed) < 0.45 ? 1 : 2], 0.86, 0.86, 1.1)
      }
    }
  } else if (kind === 'weeds') {
    for (let i = 0; i < 6; i++) blades(...spot(i, 6, 1.25), 5, 0.48, 0.3, 0.055, i % 2 ? DRY : FRESH, seed + i * 1.9)
    if (seed % 3 < 1) for (let i = 0; i < 4; i++) { const [u, v] = spot(i, 4, 1); head(u, 0.44, v, 0.075, HEADS[Math.floor(seed) % 5]) }
  } else if (kind === 'corn') // one row 4 long, along z
    for (let i = 0; i < 9; i++) blades((fleck(i, seed) - 0.5) * 0.7, -1.8 + i * 0.45, 5, 0.86, 0.26, 0.05, WHEAT, seed + i * 1.4)
}
