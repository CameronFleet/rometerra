// A street scene: the lane, its paving and what stands about in it, to see the new buildings together. Not a building for the game.
import { models as M } from '../kit/props.js'
import { P, dim } from '../kit/parts.js'
const range = (n) => Array.from({ length: n }, (_, i) => i)
// 12 m of lane: grey basalt blocks fitted together, worn ruts, a kerb and pale slabs either side; stepping stones across if `cross`.
const lane = (cross) => (b) => {
  const L = 12, W = 2.6, G = [0x6a6765, 0x5c5a5a, 0x757069, 0x625c58]
  b.quad([-L / 2, 0, W], [L / 2, 0, W], [L / 2, 0, -W], [-L / 2, 0, -W], 0x8f7b62)
  const nx = b.fine ? 12 : 4, nz = b.fine ? 5 : 2, at = (i, j) => {
    const edge = j === 0 || j === nz, u = ((i % nx) + nx) % nx, r = (k) => { const v = Math.sin(u * 12.9 + j * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v) - 0.5 }
    return [-L / 2 + (L * (i + (j % 2 ? 0.5 : 0))) / nx + r(1) * 0.5, -W + (2 * W * j) / nz + (edge ? 0 : r(2) * 0.36)]
  }
  for (let i = -1; i < nx; i++) for (let j = 0; j < nz; j++) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].map(([x, z]) => [Math.max(-L / 2, Math.min(L / 2, x)), z]), cx = q.reduce((s, p) => s + p[0], 0) / 4, cz = q.reduce((s, p) => s + p[1], 0) / 4
    const p = q.map(([x, z]) => [cx + (x - cx) * 0.94, 0.05, cz + (z - cz) * 0.92]), rut = Math.abs(Math.abs(cz) - 1) < 0.5
    b.quad(p[3], p[2], p[1], p[0], b.jit(dim(G[(i * 3 + j + 9) % 4], rut ? 0.86 : 1), 0.06))
  }
  for (const s of [-1, 1]) {
    const k = b.fine ? 8 : 2, n = b.fine ? 7 : 2
    for (let i = 0; i < k; i++) b.box(-L / 2 + (L * (i + 0.5)) / k, 0, s * (W + 0.16), L / k - 0.03, 0.24, 0.32, b.jit(0xc9b38c, 0.06), 'fbt')
    b.box(0, 0, s * (W + 1.02), L, 0.15, 1.4, 0xa98d66, 'fbt')
    for (let i = 0; i < n; i++) b.box(-L / 2 + (L * (i + 0.5)) / n, 0.1, s * (W + 1.0), L / n - 0.05, 0.1, 1.32, b.jit(0xdcc497, 0.06), 't')
  }
  if (cross) for (const z of [-1.7, -0.02, 1.66]) b.box(0.4, 0, z, 0.72, 0.3, 0.9, b.jit(0x86807a, 0.05), 'fblrt')
}
const PROPS = ['stallFood', 'stallCloth', 'stallFish', 'oxcart', 'handcart', 'amphorae', 'crates', 'sacks', 'fig', 'pine', 'cypress', 'puteal', 'altar', 'statue', 'bench', 'lampPost', 'washing', 'garden', 'bush', 'tuft', 'dolia', 'timber']
export default {
  id: 'street', kind: 'street', name: 'A street in Rome', sub: 'The new buildings together', notes: [
    { kind: 'likely', text: 'Lanes in the old quarters were narrow: about 5 metres is generous. Basalt paving, kerbs and stepping stones are best known from Pompeii.' },
    { kind: 'guessed', text: 'Who lives next to whom. The lane, stalls, trees and carts are only here to show the buildings together.' },
  ],
  pieces: { lane: { draw: lane(false) }, crossing: { draw: lane(true) }, ...Object.fromEntries(PROPS.map((k) => [k, { draw: M[k][0] }])) },
}
