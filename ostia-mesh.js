// How Ostia's baked models are coded (tools/ostia/bake.mjs) and read back (ostia-view.js). No three.js here.
export const BAKED = 'bc5327c2f8' // the version of ostia-town.json this build goes with, written by the bake
export const SHADE = 1.35 // the brightest colour a corner can have
export const GLOW = 2.5 // ... and lamplight
export const SWAY = 0.12 // metres of movement at full sway
export const DEPTH = { x0: -420, z0: -240, w: 256, h: 224, step: 3 } // the grid of water depth, from (CX, 0)
const VERSIONS = ['near', 'far']
// Every model, near and distant, in one set of arrays, sixteen bytes a corner: position (xyz, in the model's own units
// of `u` metres), normal, and colour with lamplight (square roots, in steps of four). The spare low bits hold the tag
// (glow's: 1 walls, 2 roofs, 3 cloth) and the sway (six bits over red, green and blue; 63: afloat).
//   -> { pos, normal, tint, index, models: { id: { u, box, lamps, w, d, near: [first, count], far: [first, count] } }, depth }
export function assemble(town) {
  const { depth, v: _, ...models } = town
  let corners = 0,
    entries = 0
  for (const m of Object.values(models)) for (const v of VERSIONS) (corners += m[v].n), (entries += m[v].i)
  const pos = new Int16Array(corners * 4),
    normal = new Int8Array(corners * 4),
    tint = new Uint8Array(corners * 4),
    index = new Uint32Array(entries)
  const out = {}
  let base = 0,
    first = 0
  for (const [id, m] of Object.entries(models)) {
    out[id] = { u: m.u, box: m.box, lamps: m.lamps, w: m.w, d: m.d }
    for (const v of VERSIONS) {
      const q = m[v]
      read(q, base, first)
      out[id][v] = [first, q.i]
      base += q.n
      first += q.i
    }
  }
  function read(m, base, first) {
    const text = atob(m.data),
      n = m.n
    let o = 0
    for (let k = 0; k < 3; k++, o += 2 * n) for (let i = 0, v = 0; i < n; i++) pos[(base + i) * 4 + k] = v += text.charCodeAt(o + i) | (text.charCodeAt(o + n + i) << 8)
    for (let k = 0; k < 4; k++, o += n) for (let i = 0, v = 0; i < n; i++) tint[(base + i) * 4 + k] = v += text.charCodeAt(o + i)
    for (let i = 0, top = -1; i < m.i; i++) {
      let back = 0,
        shift = 0,
        b
      do {
        b = text.charCodeAt(o++)
        back |= (b & 127) << shift
        shift += 7
      } while (b & 128)
      const v = top + 1 - back
      if (v > top) top = v
      index[first + i] = base + v
    }
    // Every corner is on faces of one slope, so its normal is worked out here.
    for (let i = first; i < first + m.i; i += 3) {
      const a = index[i] * 4, b = index[i + 1] * 4, c = index[i + 2] * 4
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
      const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx,
        l = 127 / (Math.sqrt(x * x + y * y + z * z) || 1)
      normal[a] = normal[b] = normal[c] = Math.round(x * l)
      normal[a + 1] = normal[b + 1] = normal[c + 1] = Math.round(y * l)
      normal[a + 2] = normal[b + 2] = normal[c + 2] = Math.round(z * l)
    }
    const spread = (runs, put) => {
      if (typeof runs === 'number') runs = [runs, n]
      for (let i = 0, at = base; i < runs.length; at += runs[i + 1], i += 2) if (runs[i]) for (let j = at; j < at + runs[i + 1]; j++) put(j * 4, runs[i])
    }
    spread(m.tag, (j, v) => (tint[j + 3] |= v))
    spread(m.sway, (j, v) => {
      const c = v < 0 ? 63 : Math.min(62, Math.round((v / 127) * 62))
      tint[j] |= c & 3
      tint[j + 1] |= (c >> 2) & 3
      tint[j + 2] |= c >> 4
    })
  }
  const deep = new Uint8Array(DEPTH.w * DEPTH.h),
    text = atob(depth)
  for (let j = 0; j < DEPTH.h; j++) for (let i = 0, v = 0; i < DEPTH.w; i++) deep[j * DEPTH.w + i] = v += text.charCodeAt(j * DEPTH.w + i)
  return { pos, normal, tint, index, models: out, depth: deep }
}
