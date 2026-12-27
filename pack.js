// M3: the city's vertex diet. The city is built as plain 32-bit float triangles: 749 MB of arrays on a phone,
// two thirds of it normals and colours that need nowhere near that precision. Once everything is built (and
// before anything is uploaded), big static meshes keep their positions but store
//  - normals as signed bytes and colours as unsigned bytes (3 used of every 4, so each vertex stays aligned),
//  - which tree a vertex belongs to in the two spare bytes that leaves (setTree); landscape.js keeps the trees in a table.
// getX/getY/getZ read the same values as before, so code that reads a packed mesh needs no change.
import * as T from 'three'
import { atOnce } from './turns.js'
// A flat list of xyz floats as bytes with one spare after each triple. Interleaved buffers give the 4-byte stride.
export function bytes(array, signed) {
  const n = array.length / 3,
    out = new (signed ? Int8Array : Uint8Array)(n * 4)
  // Plain integer truncation: Math.round and a clamp call per number took WebKit ten seconds over the city.
  if (signed)
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) {
      out[b] = ((array[a] * 127 + 127.5) | 0) - 127
      out[b + 1] = ((array[a + 1] * 127 + 127.5) | 0) - 127
      out[b + 2] = ((array[a + 2] * 127 + 127.5) | 0) - 127
    }
  else
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) {
      const x = array[a] * 255 + 0.5,
        y = array[a + 1] * 255 + 0.5,
        z = array[a + 2] * 255 + 0.5
      out[b] = x > 255 ? 255 : x
      out[b + 1] = y > 255 ? 255 : y
      out[b + 2] = z > 255 ? 255 : z
    }
  return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(out, 4), 3, 0, true)
}
// A tree's number (1 to 32,767; 0 is none) for vertices start to end of a packed mesh: its low byte beside the colour,
// the high one beside the normal. Splitting triangles (drape.js) keeps both. treeBytes() then lets a shader read them.
export function setTree(g, start, end, n) {
  const low = g.attributes.color.data.array,
    high = g.attributes.normal.data.array
  for (let j = 4 * start + 3; j < 4 * end; j += 4) {
    low[j] = n & 255
    high[j] = n >> 8
  }
}
export function treeBytes(g) {
  // Whole fours from the start of each corner, as fractions of 255 and 127: a byte read at offset 3, or as a plain number,
  // is one Metal cannot fetch, so the browser's WebGL would keep a second copy of it rewritten as floats.
  g.setAttribute('treeLow', new T.InterleavedBufferAttribute(g.attributes.color.data, 4, 0, true))
  g.setAttribute('treeHigh', new T.InterleavedBufferAttribute(g.attributes.normal.data, 4, 0, true))
}
const plain = (a) => a && a.array instanceof Float32Array && !a.isInterleavedBufferAttribute && a.itemSize === 3 && a.usage === T.StaticDrawUsage
const parts = [
  ['normal', true],
  ['color', false],
]
// Straight after a mesh is built (art.js batch), so the full-size arrays never pile up while the city loads.
export const MIN = 1500
export function packGeometry(g, min = MIN) {
  if (!(g.attributes.position?.count >= min)) return g
  for (const [name, signed] of parts) if (plain(g.attributes[name])) g.setAttribute(name, bytes(g.attributes[name].array, signed))
  return g
}
// Whatever was built another way. Returns the megabytes saved. Small meshes (people, props, markers) are left alone: some are repainted later.
export const packScene = (root, min) => atOnce(packSteps(root, min))
export function* packSteps(root, min = MIN) {
  const seen = new Map(), // attribute -> its packed twin (geometries may share one)
    big = new Set()
  root.traverse((o) => {
    const g = o.geometry
    if (!g || big.has(g) || !(g.attributes.position?.count >= min) || o.userData.person) return
    big.add(g)
    for (const [name] of parts) {
      const a = g.attributes[name]
      if (plain(a)) seen.set(a, null)
    }
  })
  for (const g of big) {
    yield 'pause'
    for (const [name, signed] of parts) {
      const a = g.attributes[name]
      if (!seen.has(a)) continue
      if (!seen.get(a)) seen.set(a, bytes(a.array, signed))
      g.setAttribute(name, seen.get(a))
    }
  }
  let saved = 0
  for (const [a, b] of seen) saved += a.array.byteLength - b.array.byteLength
  return saved / 1048576
}
