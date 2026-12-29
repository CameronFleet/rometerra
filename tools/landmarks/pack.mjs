// A baked model's triangles as the text landmark-view.js `unpack` reads (great.mjs, home-gate.mjs).
import { SHADE, GLOW } from '../../src/landmarks/landmarks.js'
export const r = (v, n = 6) => +v.toFixed(n)
export function pack(m, tris, mid, unit) {
  const seen = new Map(), out = [], index = []
  const byte = (v, top) => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / top) * 255)))
  for (const t of tris) {
    const at = []
    for (let i = t * 3; i < t * 3 + 3; i++) {
      const o = i * 3
      const v = [0, 1, 2].map((k) => Math.round((m.pos[o + k] - mid[k]) / unit)).concat(byte(m.col[o], SHADE), byte(m.col[o + 1], SHADE), byte(m.col[o + 2], SHADE), byte(m.glow[i], GLOW))
      const key = v.join() + ',' + [0, 1, 2].map((k) => Math.round(m.normal[o + k] * 60)).join()
      if (!seen.has(key)) seen.set(key, out.length), out.push(v)
      at.push(seen.get(key))
    }
    // Faces squashed to nothing by the rounding are dropped.
    if (at[0] !== at[1] && at[1] !== at[2] && at[0] !== at[2]) index.push(...at)
  }
  const order = new Map(), kept = []
  for (let i = 0; i < index.length; i++) { if (!order.has(index[i])) order.set(index[i], kept.length), kept.push(out[index[i]]); index[i] = order.get(index[i]) }
  const n = kept.length, bytes = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  if (n > 65535) throw Error('a part has too many corners')
  for (const v of kept) for (let k = 0; k < 3; k++) (lo[k] = Math.min(lo[k], v[k] * unit + mid[k])), (hi[k] = Math.max(hi[k], v[k] * unit + mid[k]))
  for (let k = 0; k < 3; k++) { const d = kept.map((v, i) => (v[k] - (i ? kept[i - 1][k] : 0)) & 65535); for (const v of d) bytes.push(v & 255); for (const v of d) bytes.push(v >> 8) }
  for (let k = 3; k < 7; k++) for (const v of kept) bytes.push(v[k])
  let top = -1
  for (const i of index) { let back = top + 1 - i; if (i > top) top = i; for (; back > 127; back >>= 7) bytes.push((back & 127) | 128); bytes.push(back) }
  return { corners: n, count: index.length, unit: +unit.toPrecision(9), mid: mid.map((v) => r(v)), low: lo.map((v) => r(v)), high: hi.map((v) => r(v)), data: Buffer.from(bytes).toString('base64') }
}
