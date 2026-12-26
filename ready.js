// Shaders made ready before they are wanted. A phone builds a shader the first time something is drawn with it, and that
// frame stops for a tenth of a second or more: at the first building that fades, the first lamps at dusk. So one tiny
// piece of every kind of surface in the city is drawn beforehand, where nobody can see it: behind the lens, and shrunk to
// a point. The browser builds each shader on its own first, if it can; the piece is only drawn once that is done, one a
// frame. It starts after the game's first frames and never holds anything up: who taps at once just plays on.
//
// Which kinds: every material in the scene, shown or not; the same as they are when a building fades (`faded`); and what
// is not in the scene yet (`extras`). tests/first-visit.js finds any that is missing.
import * as T from 'three'
const TINY = 3 // corners
// What decides which shader three.js builds (WebGLPrograms.getParameters), as far as this game uses it.
const on = (v) => (v ? 1 : 0)
export function kindOf(o, m) {
  const g = o.geometry.attributes
  return [
    m.type, on(o.isSprite), on(o.isBatchedMesh), on(o._colorsTexture), on(o.isPoints), on(o.isLine), on(o.isInstancedMesh), on(o.instanceColor), on(o.isSkinnedMesh), on(o.morphTargetInfluences?.length), on(o.receiveShadow),
    JSON.stringify(m.defines || 0), m.customProgramCacheKey(), on(m.map), m.map?.colorSpace, m.map?.channel, on(m.alphaMap), on(m.emissiveMap), on(m.normalMap), on(m.bumpMap), on(m.aoMap), on(m.lightMap),
    m.side, on(m.transparent), on(m.vertexColors), g.color?.itemSize === 4 ? 1 : 0, on(g.normal), on(g.tangent), on(g.uv), on(m.fog), on(m.flatShading), on(m.alphaTest), on(m.alphaHash), on(m.dithering), on(m.premultipliedAlpha),
    on(m.toneMapped), m.blending, on(m.sizeAttenuation), m.clippingPlanes?.length || 0, m.clipIntersection, on(m.forceSinglePass), m.colorWrite, m.vertexShader?.length, m.fragmentShader?.length,
  ].join()
}
// A piece of the same kind as `o`, painted with `m`: one triangle with all its corners in one place.
function piece(o, m) {
  if (o.isSprite) return ours(new T.Sprite(m), o)
  const g = o.geometry.isInstancedBufferGeometry ? new T.InstancedBufferGeometry() : new T.BufferGeometry()
  for (const [k, a] of Object.entries(o.geometry.attributes)) {
    const own = (a.isInterleavedBufferAttribute ? a.data.array : a.array || new Float32Array(0)).constructor /* (a loaded building's numbers are on the graphics card only: floats) */
    const like = a.isInstancedBufferAttribute ? new T.InstancedBufferAttribute(new own(a.itemSize), a.itemSize, a.normalized) : new T.BufferAttribute(new own(a.itemSize * TINY), a.itemSize, a.normalized)
    if (a.gpuType) like.gpuType = a.gpuType
    g.setAttribute(k, like)
  }
  if (g.isInstancedBufferGeometry) g.instanceCount = 1
  let q
  if (o.isBatchedMesh) {
    q = new T.BatchedMesh(1, TINY, 0, m)
    const n = q.addInstance(q.addGeometry(g))
    if (o._colorsTexture) q.setColorAt(n, new T.Color(1, 1, 1))
    q.perObjectFrustumCulled = q.sortObjects = false
    g.dispose()
  } else if (o.isInstancedMesh) {
    q = new T.InstancedMesh(g, m, 1)
    if (o.instanceColor) q.setColorAt(0, new T.Color(1, 1, 1))
  } else q = o.isPoints ? new T.Points(g, m) : o.isLineSegments ? new T.LineSegments(g, m) : o.isLine ? new T.Line(g, m) : new T.Mesh(g, m)
  return ours(q, o)
}
function ours(q, o) {
  q.receiveShadow = o.receiveShadow
  q.frustumCulled = false
  q.userData.depthTwin = q.userData.ready = true // (nothing else in the game takes it for a part of a building)
  return q
}
// Looked at once, after the first picture and still behind the title: a shader this device cannot run. three.js would ask at every
// new one, for four reports each (view.js switches that off for players); this is one note in the log, however many there are.
export function brokenShaders(renderer, note = console.error) {
  const gl = renderer.getContext()
  if (gl.isContextLost()) return []
  const bad = (renderer.info.programs || []).filter((q) => q.program && gl.getProgramParameter(q.program, gl.LINK_STATUS) === false)
  if (bad.length) note('Shaders that do not run here: ' + bad.length + ' of ' + renderer.info.programs.length + ', first ' + (bad[0].name || bad[0].type) + ': ' + (gl.getProgramInfoLog(bad[0].program) || 'no report').trim().slice(0, 300))
  return bad
}
// faded(), extras(): more surfaces, [object, its material, true if it is to be made see-through].
export function readiness(renderer, { faded, extras = () => [] }) {
  let known = new Set(), queue = [], last = null, frames = 0, home = null, made = []
  const copies = new Map()
  // (three.js keeps a shader until every material that used it is disposed of, so nothing has to be held here for that.)
  const drop = (q) => {
    q.removeFromParent()
    if (!q.isSprite) q.geometry.dispose() // (every sprite in the game shares one)
    if (q.isInstancedMesh || q.isBatchedMesh) q.dispose()
    if (q.material.userData.passing) q.material.map?.dispose() // (a picture made for this piece alone)
  }
  function want(o, m, clear) {
    if (clear && !m.transparent) {
      if (!copies.has(m)) copies.set(m, m.clone())
      m = copies.get(m)
      m.transparent = true
    }
    const k = kindOf(o, m)
    if (known.has(k)) return
    known.add(k)
    if (home && clear) made.push(m)
    queue.push(piece(o, m))
  }
  function begin(k) {
    for (const q of queue) drop(q)
    queue = []
    known = k
    frames = 0
  }
  function look(scene) {
    copies.clear()
    scene.traverse((o) => {
      if (!o.material || Array.isArray(o.material) || !o.geometry || o.isSkinnedMesh || o.morphTargetInfluences?.length || o.userData.ready || Object.values(o.geometry.attributes).some((a) => a.isGLBufferAttribute)) return // (the last: stream.js prepares its own)
      want(o, o.material)
    })
    for (const [o, m, clear] of faded()) want(o, m, clear)
    for (const [o, m, clear] of extras()) want(o, m, clear)
    copies.clear()
  }
  return {
    // Into another world (Ostia), whose materials go when he leaves, and home again.
    abroad() { home = known; begin(new Set()) },
    back() {
      for (const m of made) m.dispose()
      made = []
      begin(home || new Set())
      home = null
    },
    // The graphics were taken away and given back: every shader is gone.
    lost() { home &&= new Set(); begin(new Set()) },
    get left() { return frames < 4 ? Infinity : queue.length },
    get kinds() { return known.size },
    // While the game loads: asks for every kind, and draws none yet (first-look.js). That comes one a frame, as ever.
    *ask(scene, camera) {
      look(scene)
      yield 'pause'
      for (const q of queue.slice()) {
        if (q.userData.asked) continue
        q.userData.asked = true
        renderer.compile(q, camera, scene)
        yield 'pause'
      }
    },
    // Before each frame is drawn.
    step(scene, camera) {
      if (last) drop(last), (last = null)
      if (++frames < 4) return
      if (frames === 4) return look(scene)
      const q = queue[0]
      if (!q) return
      if (!q.userData.asked) {
        // Lights, fog and shadows come from the scene itself, so it is the very shader the game will ask for.
        q.userData.asked = true
        renderer.compile(q, camera, scene)
        return
      }
      const program = renderer.properties?.get(q.material).currentProgram
      if (program && !program.isReady()) return // still being built, on its own
      queue.shift()
      camera.updateMatrixWorld()
      camera.getWorldDirection(q.position).multiplyScalar(-6).add(camera.getWorldPosition(new T.Vector3()))
      scene.add((last = q))
    },
  }
}
