// Inside another page's world (verse) Rome is closed by taking its frame away, and Safari then gives the memory back late or never.
// So the big things are let go by hand at that moment: arrays at once (ArrayBuffer.transfer, Safari from 17.4), canvases by making them
// empty. Afterwards nothing can be drawn any more: only for a page that never comes back.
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
    const c = t?.isTexture && t.image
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
// e: pagehide. persisted: the page may be shown again as it was (back and forward).
export const forGood = (e, world = globalThis.verse) => !!world && !e.persisted
