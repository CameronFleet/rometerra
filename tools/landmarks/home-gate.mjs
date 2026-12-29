// The stone of the gate on the way home and its two leaves (home-gate.js), as the game loads them: home-gate-mesh.js.
// Run after any change to its sizes or to the kit:   node tools/landmarks/home-gate.mjs
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { bake, builder, dim } from '../street/kit/kit.js'
import { wideGate, arcOf, TUFA } from '../street/kit/gates.js'
import { pack, r } from './pack.mjs'
import { D } from '../../src/city/home-gate.js'
const { min, max, abs } = Math
const A = arcOf(D), OAK = 0x6b4128, IRON = 0x3f3a36
// The arch, as the Porta Fontinalis has it (yellow and red tufa, a ring and a cornice of travertine), without battlements.
function arch(b) {
  wideGate(b, D, { tones: [TUFA.yellow, TUFA.red], ring: [TUFA.travertine, 0xcdb27c] })
  const x0 = D.xl, x1 = D.xr - 0.15 // (so far that the cornice, too, ends inside the forum's wall)
  b.frame([[0.02, D.top - 0.02], [0.3, D.top + 0.12, 0.8], [0.3, D.top + 0.42], [0, D.top + 0.46]], x0, x1, D.z0, D.z1, TUFA.travertine, 99)
  b.quad([x0 - 0.28, D.top + 0.45, D.z1 + 0.28], [x1 + 0.28, D.top + 0.45, D.z1 + 0.28], [x1 + 0.28, D.top + 0.45, D.z0 - 0.28], [x0 - 0.28, D.top + 0.45, D.z0 - 0.28], TUFA.yellow)
}
// Two leaves of upright planks under the arc, bound with iron. They stand well inside the passage; their edges go a little into the stone.
const FACE = -0.35, THICK = 0.22, INTO = 0.06, GAP = 0.02
const top = (u) => (abs(u) >= D.r ? D.spring : A.y + Math.sqrt(A.R ** 2 - u * u)) + INTO
const half = (y) => (y <= D.spring ? D.r : A.half(y)) + INTO
function leaves(b) {
  const n = 12, wide = (D.r + INTO - GAP) / n
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const a = s * (GAP + i * wide), e = s * (GAP + (i + 1) * wide), x0 = min(a, e) + 0.012, x1 = max(a, e) - 0.012, z = FACE - (i % 3 === 1 ? 0.02 : 0), z0 = FACE - THICK, c = b.jit(i % 4 === 2 ? 0x7a4c2e : OAK, 0.09)
      const cut = i % 2 ? 4 : 5 // (each plank's top in a few steps along the arc)
      for (let k = 0; k < cut; k++) {
        const u = x0 + ((x1 - x0) * k) / cut, w = x0 + ((x1 - x0) * (k + 1)) / cut
        b.quad([u, 0, z], [w, 0, z], [w, top(w), z], [u, top(u), z], c)
        b.quad([w, 0, z0], [u, 0, z0], [u, top(u), z0], [w, top(w), z0], c)
      }
      b.quad([x0, 0, z0], [x0, 0, z], [x0, top(x0), z], [x0, top(x0), z0], dim(c, 0.6)), b.quad([x1, 0, z], [x1, 0, z0], [x1, top(x1), z0], [x1, top(x1), z], dim(c, 0.6))
    }
    // (behind the joints between the planks)
    const seam = FACE - THICK / 2
    for (let k = 0; k < 16; k++) { const u = s * ((D.r * k) / 16), w = s * ((D.r * (k + 1)) / 16), p = min(u, w), q = max(u, w); b.quad([p, 0, seam], [q, 0, seam], [q, top(q) - 0.01, seam], [p, top(p) - 0.01, seam], 0x24170f) }
    // Bands across, front and back, with their nails; an upright one along the middle, and a ring to pull.
    for (const [y, high] of [[0.55, 0.2], [2.2, 0.2], [3.9, 0.2], [5.35, 0.18]]) {
      const end = half(y + high) - 0.02, x = s * (0.05 + end) / 2, w = end - 0.05
      for (const [z, faces] of [[FACE + 0.02, 'fblrtd'], [FACE - THICK - 0.02, 'fblrtd']]) b.box(x, y, z, w, high, 0.07, b.jit(IRON, 0.06), faces)
      for (let u = 0.28; u < end - 0.12; u += wide) b.box(s * u, y + high / 2 - 0.05, FACE + 0.07, 0.1, 0.1, 0.05, dim(IRON, 1.35), 'flrtd')
    }
    b.box(s * 0.13, 0.05, FACE + 0.015, 0.16, top(0.2) - 0.2, 0.05, IRON, 'flrtd')
    b.at(s * 0.62, 1.32, FACE + 0.08, () => { b.box(0, 0.24, 0, 0.16, 0.16, 0.06, dim(IRON, 1.2), 'flrtd'); for (let i = 0; i < 10; i++) { const p = (i * Math.PI) / 5, q = ((i + 1) * Math.PI) / 5; b.limb([0.2 * Math.sin(p), 0.1 + 0.2 * Math.cos(p), 0.03], [0.2 * Math.sin(q), 0.1 + 0.2 * Math.cos(q), 0.03], 0.03, 0.03, 0x8a5a2c, 5) } })
  }
}
const drawn = (draw, also) => {
  const b = builder(T)
  b.level = 2
  draw(b)
  const own = b.pos.length / 9
  also?.(b) // (in its shade, but not of it)
  const m = bake(T, b, { cell: 0.25, lamps: [], ground: 0.7, reach: 8 }), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (let i = 0; i < own * 9; i++) (lo[i % 3] = min(lo[i % 3], m.pos[i])), (hi[i % 3] = max(hi[i % 3], m.pos[i]))
  const out = pack(m, Int32Array.from({ length: own }, (_, i) => i), lo.map((q, k) => (q + hi[k]) / 2), max(...lo.map((q, k) => hi[k] - q)) / 2 / 32767)
  console.log(own, 'triangles', (out.data.length / 1024).toFixed(0), 'KB', 'from', lo.map((q) => r(q, 2)).join(' '), 'to', hi.map((q) => r(q, 2)).join(' '))
  return out
}
writeFileSync(new URL('../../models/home-gate-mesh.js', import.meta.url), '// Made by tools/landmarks/home-gate.mjs. Do not edit.\nexport const stone = ' + JSON.stringify(drawn(arch)) + '\nexport const wood = ' + JSON.stringify(drawn(leaves, arch)) + '\n')
