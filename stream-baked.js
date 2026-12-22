// Streaming spike: the big buildings. tools/stream-bake.js writes each one's full mesh to a file of its own and a
// distant version (its small parts left out) into one file for all. Under ?stream=1 the city is built with the distant
// versions; stream.js fetches the full ones near Lucius. No three.js renderer here.
import * as T from './three-core.js'
import { planSign } from './stream-plan.js'
let list = null, far = null
const here = (file) => new URL(file, import.meta.url).href // (beside this script, wherever the build keeps it)
export const pieces = () => list || []
// A build may keep the files squeezed (index.json says so): not every server compresses these.
let squeezed = false
export async function bytesOf(url, options) {
  const r = await fetch(url, options)
  if (!r.ok) throw Error(r.status)
  return (squeezed ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))) : r).arrayBuffer()
}
export async function loadBaked() {
  try {
    const a = await fetch(here('stream-baked/index.json')).then((r) => r.json())
    squeezed = !!a.gzip
    const b = await bytesOf(here('stream-baked/far.bin'))
    if (a.sign !== planSign()) throw console.error('stream: the big buildings were baked for plan "' + a.sign + '", this is "' + planSign() + '": run tools/stream-bake.js')
    list = a.pieces
    far = b
    for (const p of list) (p.at = new Map()), (p.url = here(p.url))
  } catch {
    list = far = null // not baked: the buildings are built in full, as ever
  }
}
const four = (array, size) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(array, 4), size, 0, true)
export function layout(c, e, wide, uv) {
  const color = 12 * c, normal = color + 4 * c, uvs = normal + 4 * c, index = uvs + (uv ? 8 * c : 0)
  return { color, normal, uvs, index, end: index + e * (wide ? 4 : 2) }
}
let byNumber = null
export function bakedPiece(n, bench) {
  if (!list) return null
  byNumber ??= new Map(list.map((p) => [p.n, p]))
  const p = byNumber.get(n)
  if (!p) return null
  if (bench.corners() !== p.built) return console.warn('stream: piece ' + n + ' is not the one that was baked'), null
  bench.drop()
  const [offset, c, e] = p.far, wide = c >= 65535, at = layout(c, e, wide, p.uv)
  // Its own copy, so the file can go when the last piece is made.
  const g = new T.BufferGeometry(), bytes = far.slice(offset, offset + at.end)
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(bytes, 0, 3 * c), 3))
  g.setAttribute('color', four(new Uint8Array(bytes, at.color, 4 * c), 3))
  g.setAttribute('normal', four(new Int8Array(bytes, at.normal, 4 * c), 3))
  if (p.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(bytes, at.uvs, 2 * c), 2))
  g.setIndex(new T.BufferAttribute(new (wide ? Uint32Array : Uint16Array)(bytes, at.index, e), 1))
  settle(g, p)
  g.userData.baked = p
  return g
}
// Bounds are the full building's; its proportions are already right (art.js scales some meshes after building them).
export function settle(g, p) {
  g.boundingBox = new T.Box3(new T.Vector3(...p.box[0]), new T.Vector3(...p.box[1]))
  g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere())
  g.computeBoundingBox = g.computeBoundingSphere = () => {}
  g.scale = () => g
}
export const freeFar = () => (far = null)
