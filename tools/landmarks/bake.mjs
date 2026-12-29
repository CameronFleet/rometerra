// Builds the three landmarks and writes what the game loads:
//   landmark-far.js          the distant versions of all three (loaded with the city)
//   landmark-near-<id>.js    the full version of one (fetched when Lucius comes near)
// Run after any change to the models:  node tools/landmarks/bake.mjs
// Per corner: position (3 x int16 + spare), colour and glow (4 x uint8, square-root coded), normal (3 x int8 + spare) once unpacked.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import * as portunus from './portunus.js'
import * as round from './round.js'
import * as tabularium from './tabularium.js'
import * as far from './far.js'
import { bake } from './kit.js'
import { SHADE, GLOW } from '../../src/landmarks/landmarks.js'
const root = new URL('../../', import.meta.url).pathname
const near = { portunus, round, tabularium }

// The far version's colours: each corner takes the mean of what the near version shows round it, facing the same way.
function borrow(far, near, reach) {
  const tris = near.pos.length / 9, cell = reach, grid = new Map()
  const at = (x, y, z) => Math.floor(x / cell) + 4096 * (Math.floor(y / cell) + 4096 * Math.floor(z / cell))
  const C = new Float32Array(tris * 3), A = new Float32Array(tris), P = near.pos
  for (let t = 0; t < tris; t++) {
    const o = t * 9
    for (let k = 0; k < 3; k++) C[t * 3 + k] = (P[o + k] + P[o + 3 + k] + P[o + 6 + k]) / 3
    const u = [0, 1, 2].map((k) => P[o + 3 + k] - P[o + k]), v = [0, 1, 2].map((k) => P[o + 6 + k] - P[o + k])
    A[t] = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2
    // A big face counts in every square it covers.
    const n = Math.min(12, Math.ceil(Math.sqrt(A[t] * 2) / cell) + 1), seen = new Set()
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const key = at(P[o] + (u[0] * i + v[0] * j) / n, P[o + 1] + (u[1] * i + v[1] * j) / n, P[o + 2] + (u[2] * i + v[2] * j) / n)
      if (seen.has(key)) continue
      seen.add(key)
      grid.has(key) ? grid.get(key).push(t) : grid.set(key, [t])
    }
  }
  const col = new Float32Array(far.pos.length), glow = new Float32Array(far.pos.length / 3)
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), q = new T.Vector3(), hit = new T.Vector3(), tri = new T.Triangle(a, b, c)
  let lost = 0
  for (let i = 0; i < glow.length; i++) {
    // Look a little in from the corner, towards the middle of its own face, so a sharp edge does not take the next wall's colour.
    const f = Math.floor(i / 3) * 9, o = i * 3
    const x = [0, 1, 2].map((k) => far.pos[o + k] * 0.75 + (far.pos[f + k] + far.pos[f + 3 + k] + far.pos[f + 6 + k]) / 12), n = far.normal.subarray(o, o + 3)
    q.fromArray(x)
    let sum = 0
    const mean = [0, 0, 0, 0]
    // A tiled slope takes the mean over several tiles, or its big triangles come out in light and dark patches.
    const tiled = n[1] > 0.6 && n[1] < 0.99
    for (const [r, like] of [...(tiled ? [[1.8, 0.985], [4, 0.985]] : []), [reach, 0.25], [reach * 2.2, 0.25]]) {
      const m = Math.ceil(r / cell), used = new Set()
      for (let X = -m; X <= m; X++) for (let Y = -m; Y <= m; Y++) for (let Z = -m; Z <= m; Z++)
        for (const t of grid.get(at(x[0] + X * cell, x[1] + Y * cell, x[2] + Z * cell)) || []) {
          if (used.has(t)) continue
          used.add(t)
          const d = t * 9, N = near.normal
          const face = N[d] * n[0] + N[d + 1] * n[1] + N[d + 2] * n[2]
          if (face < like) continue // tiles from tiles only, not from the cornice below them
          a.fromArray(P, d), b.fromArray(P, d + 3), c.fromArray(P, d + 6)
          const away = tri.closestPointToPoint(q, hit).distanceTo(q)
          if (away > r) continue
          // Faces behind the far surface (inside a joint, a wall behind columns) count for little.
          const deep = Math.abs((hit.x - x[0]) * n[0] + (hit.y - x[1]) * n[1] + (hit.z - x[2]) * n[2])
          const w = Math.min(A[t], r * r) * face * face * Math.exp(-((away / r) ** 2) * 2.5 - (deep / (like > 0.9 ? 0.5 : 0.18)) ** 2)
          for (let k = 0; k < 3; k++) mean[k] += (w * (near.col[d + k] + near.col[d + 3 + k] + near.col[d + 6 + k])) / 3
          mean[3] += (w * (near.glow[t * 3] + near.glow[t * 3 + 1] + near.glow[t * 3 + 2])) / 3
          sum += w
        }
      if (sum > 1e-7) break
    }
    if (!(sum > 1e-7)) { lost++; mean[0] = 0.55; mean[1] = 0.45; mean[2] = 0.3; sum = 1 }
    for (let k = 0; k < 3; k++) col[o + k] = mean[k] / sum
    glow[i] = mean[3] / sum
  }
  if (lost) console.log('  corners with nothing near to copy:', lost, 'of', glow.length)
  return { ...far, col, glow }
}
// Corners shared where position, colour, glow and normal all agree.
function pack(m, name) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (let i = 0; i < m.pos.length; i++) (lo[i % 3] = Math.min(lo[i % 3], m.pos[i])), (hi[i % 3] = Math.max(hi[i % 3], m.pos[i]))
  const mid = lo.map((v, k) => (v + hi[k]) / 2), half = Math.max(...lo.map((v, k) => (hi[k] - v) / 2)), unit = half / 32767
  const seen = new Map(), out = [], index = []
  const byte = (v, top) => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / top) * 255)))
  for (let i = 0; i < m.glow.length; i++) {
    const o = i * 3
    const q = [0, 1, 2].map((k) => Math.round((m.pos[o + k] - mid[k]) / unit))
    const v = [...q, byte(m.col[o], SHADE), byte(m.col[o + 1], SHADE), byte(m.col[o + 2], SHADE), byte(m.glow[i], GLOW), ...[0, 1, 2].map((k) => Math.round(m.normal[o + k] * 127))]
    const key = v.join()
    if (!seen.has(key)) seen.set(key, out.length), out.push(v)
    index.push(seen.get(key))
  }
  // Faces squashed to nothing by the rounding are dropped.
  const list = []
  for (let i = 0; i < index.length; i += 3) if (index[i] !== index[i + 1] && index[i + 1] !== index[i + 2] && index[i] !== index[i + 2]) list.push(index[i], index[i + 1], index[i + 2])
  // Corners in the order the triangles first use them.
  const order = new Map(), kept = []
  for (let i = 0; i < list.length; i++) { if (!order.has(list[i])) order.set(list[i], kept.length), kept.push(out[list[i]]); list[i] = order.get(list[i]) }
  out.splice(0, out.length)
  for (const v of kept) out.push(v)
  // In a small, regular order that squeezes well on the way to the phone; landmark-view.js `unpack` turns it back.
  //  - corners: x, y, z as differences from the corner before (low bytes, then high bytes), then r, g, b, glow
  //  - triangles: how far back each corner is from the newest one so far, seven bits to a byte
  // Normals are not stored: each corner belongs to faces of one slope, so they are worked out again on arrival.
  const n = out.length, bytes = []
  for (let k = 0; k < 3; k++) {
    const d = out.map((v, i) => (v[k] - (i ? out[i - 1][k] : 0)) & 65535)
    for (const v of d) bytes.push(v & 255)
    for (const v of d) bytes.push(v >> 8)
  }
  for (let k = 3; k < 7; k++) for (const v of out) bytes.push(v[k])
  let top = -1
  for (const i of list) {
    let back = top + 1 - i
    if (i > top) top = i
    if (back < 0) throw Error('corners out of order')
    for (; back > 127; back >>= 7) bytes.push((back & 127) | 128)
    bytes.push(back)
  }
  const held = n * 16 + list.length * (n > 65535 ? 4 : 2)
  console.log(name.padEnd(18), String(list.length / 3).padStart(6), 'triangles', String(n).padStart(6), 'corners', (held / 1048576).toFixed(2), 'MB held', (bytes.length / 1048576).toFixed(2), 'MB sent', 'x', lo[0].toFixed(1), hi[0].toFixed(1), 'y', lo[1].toFixed(1), hi[1].toFixed(1), 'z', lo[2].toFixed(1), hi[2].toFixed(1))
  const r = (v) => +v.toFixed(6)
  return { corners: n, count: list.length, unit: +unit.toPrecision(9), mid: mid.map(r), low: lo.map(r), high: hi.map(r), data: Buffer.from(bytes).toString('base64') }
}
const head = '// Made by tools/landmarks/bake.mjs from the models beside it. Do not edit.\n'
const distant = {}
for (const [id, m] of Object.entries(near)) {
  const full = m.build(T)
  const { pos, normal } = bake(T, far[id](T), { cell: 0.5 })
  distant[id] = pack(borrow({ pos, normal }, full, id === 'tabularium' ? 0.9 : 0.55), id + ' far')
  const packed = pack(full, id + ' near')
  writeFileSync(root + 'models/landmark-near-' + id + '.js', head + 'let model = ' + JSON.stringify(packed) + '\n// Handed over once, so the text is not kept beside the arrays made from it.\nexport const take = () => {\n  const m = model\n  model = null\n  return m\n}\n')
  if (process.argv.includes('--info')) console.log(JSON.stringify({ halos: full.halos, haloSize: full.haloSize, panel: full.panel }))
}
writeFileSync(root + 'models/landmark-far.js', head + 'export const far = ' + JSON.stringify(distant) + '\n')
