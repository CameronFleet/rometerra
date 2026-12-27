// Inside another page's world (verse) Rome is closed by taking its frame away, and Safari then gives the memory back late or never.
// So the big things are let go by hand at that moment: arrays at once (ArrayBuffer.transfer, Safari from 17.4), canvases by making them
// empty. Afterwards nothing can be drawn any more: only for a page that never comes back.
import { CanvasTexture } from 'three'
export function putDown(scene) {
  const seen = new Set()
  let bytes = 0
  const array = (a) => {
    const b = (a?.data?.array || a?.array)?.buffer
    if (!b || seen.has(b)) return
    seen.add(b)
    if (typeof b.transfer !== 'function' || b.detached) return
    const n = b.byteLength
    try { b.transfer(0), (bytes += n) } catch {} // (one that a worker has just now)
  }
  const picture = (t) => {
    const c = t?.isTexture && !t.passes && t.image // (one that passes is empty already)
    if (!c || seen.has(c) || typeof c.getContext !== 'function') return
    seen.add(c)
    bytes += c.width * c.height * 4
    c.width = c.height = 0
  }
  scene.traverse((o) => {
    for (const k in o.geometry?.attributes) array(o.geometry.attributes[k])
    array(o.geometry?.index)
    array(o.instanceMatrix)
    array(o.instanceColor)
    for (const m of [o.material, o.customDepthMaterial].flat()) if (m) {
      for (const k in m) picture(m[k])
      for (const k in m.uniforms) picture(m.uniforms[k]?.value)
    }
  })
  return bytes
}
// A picture that is painted when the graphics chip asks for it, and is empty again once it is there: a big one would lie twice in memory.
// Asked for once more (the graphics were taken away, or Rome was left and is entered again), it is painted once more.
// again(): what is painted has changed.
export function passing(width, height, paint, el = document.createElement('canvas')) {
  const map = new CanvasTexture(el), c = el.getContext('2d')
  let painted = false
  const empty = () => { painted = false; el.width = el.height = 0 }
  empty()
  Object.defineProperty(map.source, 'data', { get() {
    if (!painted) (painted = true), (el.width = width), (el.height = height), paint(c)
    return el
  } })
  map.onUpdate = empty
  map.passes = true
  map.again = () => { painted = false; map.needsUpdate = true }
  return map
}
// e: pagehide. persisted: the page may be shown again as it was (back and forward).
export const forGood = (e, world = globalThis.verse) => !!world && !e.persisted
