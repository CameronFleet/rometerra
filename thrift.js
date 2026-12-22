// Memory (22 Dec 2026): what the city holds on a phone, and for how long.
import * as T from 'three'

// ---- One geometry for shapes that came out exactly alike.
// The same bay of wall, statue, porter's arm or market stall is built again wherever it stands: a fifth of the city's
// arrays were byte-for-byte copies. Run once, when everything is built and draped and before anything is uploaded; from
// then on nobody changes a city mesh's corners in place. Returns the megabytes let go.
const parts = (g) => {
  const out = []
  for (const name of Object.keys(g.attributes).sort()) out.push([name, g.attributes[name]])
  if (g.index) out.push(['index', g.index])
  return out
}
const arrayOf = (a) => (a.isInterleavedBufferAttribute ? a.data.array : a.array)
const words = (a) => (a.byteLength % 4 || a.byteOffset % 4 ? new Uint8Array(a.buffer, a.byteOffset, a.byteLength) : new Uint32Array(a.buffer, a.byteOffset, a.byteLength / 4))
// Everything but the numbers themselves, and a few of those.
function label(g) {
  let mix = 17,
    out = g.constructor.name
  for (const [name, a] of parts(g)) {
    const list = arrayOf(a),
      w = words(list),
      step = Math.max(1, Math.floor(w.length / 24))
    out += `|${name},${list.constructor.name},${list.length},${a.itemSize},${a.offset || 0},${a.data?.stride || 0},${a.normalized}`
    for (let i = 0; i < w.length; i += step) mix = (Math.imul(mix, 31) + w[i]) | 0
  }
  return out + '|' + mix
}
const alike = (a, b) => {
  const s = a.boundingSphere,
    t = b.boundingSphere
  if (!s !== !t || (s && !s.equals(t))) return false // (the landscape's allow for the hills)
  const p = parts(a),
    q = parts(b)
  for (let k = 0; k < p.length; k++) {
    const u = words(arrayOf(p[k][1])),
      v = words(arrayOf(q[k][1]))
    if (u.length !== v.length) return false
    if (arrayOf(p[k][1]) !== arrayOf(q[k][1])) for (let i = 0; i < u.length; i++) if (u[i] !== v[i]) return false
  }
  return true
}
const still = (g) =>
  g.attributes.position && !Object.keys(g.morphAttributes).length && !g.groups.length && !Object.keys(g.userData).length &&
  g.drawRange.start === 0 && g.drawRange.count === Infinity && !g.isInstancedBufferGeometry &&
  parts(g).every(([, a]) => (a.data || a).usage === T.StaticDrawUsage)
const whole = (list) => list.byteLength === list.buffer.byteLength
export function shareShapes(root) {
  const kept = new Map(), // label -> the geometries that have it
    stand = new Map(), // geometry -> the one that stands for it
    lists = new Map() // the same for single arrays: walls of one size and many colours, say
  let saved = 0
  // Two shapes that differ may still have an array in common. Each keeps its own attribute (and its own copy on the
  // phone's GPU, freed with it); only the numbers in JavaScript are held once.
  function shareArrays(g) {
    for (const [, a] of parts(g)) {
      const holder = a.data || a,
        list = holder.array
      if (!whole(list)) continue
      const w = words(list),
        step = Math.max(1, Math.floor(w.length / 24))
      let mix = 17
      for (let i = 0; i < w.length; i += step) mix = (Math.imul(mix, 31) + w[i]) | 0
      const key = list.constructor.name + list.length + '|' + mix,
        same = lists.get(key)
      if (!same) {
        lists.set(key, [list])
        continue
      }
      if (same.includes(list)) continue
      const one = same.find((q) => {
        const v = words(q)
        for (let i = 0; i < w.length; i++) if (w[i] !== v[i]) return false
        return true
      })
      if (one) (holder.array = one), (saved += list.byteLength)
      else same.push(list)
    }
  }
  root.traverse((o) => {
    const g = o.geometry
    if (!g || o.isBatchedMesh) return
    if (!stand.has(g)) {
      let one = g
      if (still(g)) {
        const key = label(g),
          same = kept.get(key)
        if (!same) kept.set(key, [g])
        else {
          one = same.find((q) => alike(q, g)) || g
          if (one === g) same.push(g)
          else for (const list of new Set(parts(g).map(([, a]) => arrayOf(a)))) saved += list.byteLength
        }
        if (one === g) shareArrays(g)
      }
      stand.set(g, one)
    }
    o.geometry = stand.get(g)
  })
  return saved / 1048576
}
