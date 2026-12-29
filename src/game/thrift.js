// Memory (22 Dec 2026): what the city holds on a phone, and for how long.
import * as T from 'three'
import { atOnce } from '../streaming/turns.js'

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
    out = g.constructor.name + JSON.stringify(g.groups)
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
  g.attributes.position && !Object.keys(g.morphAttributes).length && !Object.keys(g.userData).length &&
  g.drawRange.start === 0 && g.drawRange.count === Infinity && !g.isInstancedBufferGeometry &&
  parts(g).every(([, a]) => (a.data || a).usage === T.StaticDrawUsage)
const whole = (list) => list.byteLength === list.buffer.byteLength
export const shareShapes = (root) => atOnce(shareSteps(root))
export function* shareSteps(root) {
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
  const all = []
  root.traverse((o) => void (o.geometry && !o.isBatchedMesh && all.push(o)))
  for (const o of all) {
    const g = o.geometry
    if (!stand.has(g)) {
      yield 'pause'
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
  }
  return saved / 1048576
}

// ---- The phone's GPU copies of what he has left behind.
// Each mesh is copied to the GPU when it is first drawn, and used to stay there: six runs across the city left 150 MB
// of buffers, ten thousand of them, each with its own upkeep in both of the browser's processes. Now a copy goes once
// he is well past the distance at which its mesh can be drawn; the arrays stay, so coming back (or a lost WebGL
// context) copies it again, as the first visit did. GAP is what keeps things from going back and forth.
export const GAP = 90
const A_FRAME = { looked: 60, freed: 8 } // geometries looked at, and let go, in one frame at most
// A shape this big stays once it is there: sending it again in one frame, each time he comes back, could be felt on a
// phone. Three are: the Forum's ground (9.7 MB) and two pieces of the Colosseum (5.8 and 4.4).
const TOO_BIG = 4 * 1048576
const weight = (g) => [...new Set(parts(g).map(([, a]) => arrayOf(a)))].reduce((n, list) => n + list.byteLength, 0)
// cut: what view.js hides beyond `reach` metres, along x or z, of Lucius. All else is drawn as far as the lens sees.
export function keeper(root, cut) {
  const hidden = new Set(cut.map((o) => o.g)),
    all = new Map()
  const see = (o, inCut) => {
    inCut ||= hidden.has(o)
    if (o.geometry) {
      const q = all.get(o.geometry) || { g: o.geometry, users: [], gone: false, fixed: false }
      all.set(o.geometry, q)
      // (Crowds, traffic and the houses' batch are placed by other means: theirs stay.)
      if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || !o.frustumCulled) q.fixed = true
      else q.users.push(o, inCut)
    }
    for (const c of o.children) see(c, inCut)
  }
  see(root, false)
  const list = [...all.values()].filter((q) => !q.fixed && weight(q.g) < TOO_BIG)
  for (const { g } of list) if (!g.boundingSphere) g.computeBoundingSphere()
  let at = 0
  const far = (q, p, eye, reach, sight) => {
    const s = q.g.boundingSphere
    for (let i = 0; i < q.users.length; i += 2) {
      const e = q.users[i].matrixWorld.elements,
        { x, y, z } = s.center
      const X = e[0] * x + e[4] * y + e[8] * z + e[12],
        Z = e[2] * x + e[6] * y + e[10] * z + e[14]
      const r = s.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]))
      if (q.users[i + 1] ? Math.max(Math.abs(X - p.x), Math.abs(Z - p.z)) - r < reach : Math.hypot(X - eye.x, Z - eye.z) - r < sight) return false
    }
    return true
  }
  return {
    list,
    // Once a frame, after it is drawn.
    update(p, camera, reach) {
      const t = Math.tan((camera.fov * Math.PI) / 360),
        sight = camera.far * Math.sqrt(1 + t * t * (1 + camera.aspect * camera.aspect)) + GAP // to the far corners of the view
      let freed = 0
      for (let n = 0; n < A_FRAME.looked && freed < A_FRAME.freed; n++) {
        const q = list[(at = (at + 1) % list.length)]
        if (!far(q, p, camera.position, reach + GAP, sight)) q.gone = false
        else if (!q.gone) {
          q.gone = true
          q.g.dispose()
          freed++
        }
      }
    },
    // Something was drawn far from him (the city's shadows, all at once): look at everything again.
    again() {
      for (const q of list) q.gone = false
    },
  }
}

// ---- Where things stand, worked out once a frame.
// three.js does it for everything in the scene, put away or not: fifteen thousand things in the Forum, two in three of
// them inside something that isn't shown (rooms, far houses, cut walls), and more than half the time of a picture. Now what is
// put away waits until it is shown again; that its parent has moved meanwhile is noted on it.
const plainWalk = T.Object3D.prototype.updateMatrixWorld
export function onlySeen(scene) {
  function walk(o, force) {
    if (o.updateMatrixWorld !== plainWalk) return o.updateMatrixWorld(force) // (cameras, and whatever has its own way)
    if (o.matrixAutoUpdate) o.updateMatrix()
    if (o.matrixWorldNeedsUpdate || force) {
      if (o.matrixWorldAutoUpdate) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix)
      o.matrixWorldNeedsUpdate = false
      force = true
    }
    under(o, force)
  }
  function under(o, force) {
    const { children } = o
    for (let i = 0; i < children.length; i++) {
      const c = children[i]
      if (c.visible) walk(c, force)
      else if (force) c.matrixWorldNeedsUpdate = true
    }
  }
  // updateMatrixWorld(true) still means everything.
  scene.updateMatrixWorld = function (force) {
    if (force) return plainWalk.call(this, true)
    if (this.matrixAutoUpdate) this.updateMatrix()
    const moved = this.matrixWorldNeedsUpdate && !this.matrixWorld.equals(this.matrix)
    if (moved) this.matrixWorld.copy(this.matrix)
    this.matrixWorldNeedsUpdate = false
    under(this, moved)
  }
}

// A copy of a material for one thing alone. (three's own copy forgets that something stands on its hill already: people
// then hung in the air, as high again as the hill.)
export function ownCopy(material) {
  const copy = material.clone()
  if (material.defines?.RIGID_BODY) copy.defines = { ...copy.defines, RIGID_BODY: 1 }
  return copy
}

// ---- Fading a building's own surfaces (not the people inside it) to `a`; 1 is solid.
// Each mesh gets a surface of its own the first time: also one that came into the building after it had faded before (someone
// far off, drawn in one piece), or the whole picture would stop at it. twin(m): its depth-only double.
export function fadeGroup(g, a, twin) {
  const solid = a >= 0.999
  for (const m of [...g.children]) {
    if (m.userData.person || m.userData.depthTwin) continue
    if (m.material && !Array.isArray(m.material)) {
      if (!m.userData.base) {
        m.material = ownCopy(m.material)
        m.userData.base = [m.material.opacity, m.material.transparent, m.material.depthWrite]
        // Only meshes that are solid to begin with get a depth twin (glass, awnings, haze stay as they are).
        if ((m.isMesh || m.isInstancedMesh) && !m.material.transparent && m.material.depthWrite) m.userData.twin = twin(m)
      }
      const [opacity, transparent, depthWrite] = m.userData.base, mat = m.material
      mat.opacity = opacity * a
      if (mat.transparent !== (transparent || !solid)) {
        mat.transparent = transparent || !solid
        mat.needsUpdate = true
      }
      mat.depthWrite = depthWrite && solid
      if (m.userData.twin) {
        m.userData.twin.visible = !solid
        if (m.isInstancedMesh) m.userData.twin.count = m.count
      }
    }
    fadeGroup(m, a, twin)
  }
}
