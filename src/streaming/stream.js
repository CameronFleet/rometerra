// Streaming spike (?stream=1): Rome's ground detail and big buildings by distance.
//  - Everything has a distant version that is always there; the full one dissolves in over it once it is on the GPU.
//  - Open ground: squares made by a worker from a small plan, in pages of one size, in one set of GPU buffers that
//    never grows. No copy stays in JavaScript: a lost context, or coming back to Rome, asks the worker again.
//  - Big buildings: a file each, uploaded in slices to buffers of their own, deleted when far.
//  - One queue for all of it, with a cap on time and bytes a frame.
import * as T from 'three'
import { elevation, contour } from '../map/geography.js'
import { planSign, option, SIZE, areaAt } from './stream-plan.js'
import { CORNERS, ENTRIES } from './stream-make.js'
import { reveal, drain, bring } from '../city/laying.js'
import { localTiles, atGate, sight } from '../graphics/detail.js'
import { pieces, layout, settle, freeFar, nearOf } from './stream-baked.js'
const PAGE = 16 * CORNERS + 4 * ENTRIES
const KB = 1024
// The one number to turn if phones are too slow: how far off stalls, sheds, carts and all else on the ground are drawn in full, in metres
// from their square's edge. Beyond it stand their simple versions. (To try one: ?near=110.)
const FULL = option('near', 150)
export const knobs = {
  near: FULL, // the detail of a square is sent for
  away: option('away', FULL + 50), // ... and dropped
  lead: option('lead', 45), // metres of ring moved ahead of him at a run
  pages: option('pages', 128), // room for this many pages of ground detail
  slice: option('slice', 3), // ms a frame
  cap: option('cap', 512) * KB, // bytes a frame
  grain: 128 * KB, // the most in one call
  change: 0.5, // seconds a dissolve takes
  hallNear: option('hallnear', 120), // the same for the big buildings, whose distant version is closer to the full one
  hallAway: option('hallaway', 165),
  laid: option('laid', 24) * KB * KB, // bytes of ground and paving above which it goes as soon as it may
  shelf: option('shelf', 48) * KB * KB, // bytes of buffers for big buildings, at most
  pool: option('pool', 1), // 0: each square its own buffers, made and deleted (to compare)
  make: option('make', 'worker'), // 'main': on the page's own thread (to compare)
  lag: option('lag', 0),
}
const glTypes = { pos: 0x1402, color: 0x1401, normal: 0x1400, index: 0x1405 }
const COPY = 0x8f37 // COPY_WRITE_BUFFER: three.js never looks at this binding, and it does not touch a vertex array's

// WebKit settles what a buffer is by its first binding, and index data must be bound as such. Done in a vertex array of
// our own, or it would become the index of whatever three.js drew last. (Its current one is known on this side: no wait.
// Whether ours still lives is not: Chrome asks the graphics process, and waits until all that is drawn before is done. So it
// is remembered here, until the graphics are taken away.)
const desks = new WeakMap()
function deskOf(gl) {
  if (desks.has(gl)) return desks.get(gl)
  const desk = gl.createVertexArray()
  if (!gl.isContextLost()) {
    desks.set(gl, desk)
    gl.canvas.addEventListener('webglcontextlost', () => desks.delete(gl), { once: true })
  }
  return desk
}
function indexBuffer(gl) {
  const was = gl.getParameter(gl.VERTEX_ARRAY_BINDING), b = gl.createBuffer()
  gl.bindVertexArray(deskOf(gl))
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b)
  gl.bindVertexArray(was)
  return b
}
// Buffers of one size with room for n pages, drawn by one BatchedMesh with a page an instance.
class Pages extends T.BatchedMesh {
  // tight: the pages' own [corners, entries], for what is never unloaded (packed without gaps)
  constructor(gl, n, material, tight = null) {
    super(n, 1, 1, material)
    this.at = []
    let c = 0, e = 0
    for (let i = 0; i < n; i++) {
      this.at.push([c, e])
      c += tight ? tight[i][0] : CORNERS
      e += tight ? tight[i][1] : ENTRIES
    }
    this.corners = c
    this.entries = e
    this.gl = gl
    this.room = n
    this.geometry.dispose()
    this.sortObjects = this.perObjectFrustumCulled = this.frustumCulled = false
    this.receiveShadow = true
    this._geometryInitialized = true
    this._maxVertexCount = c
    this._maxIndexCount = e
    const box = new T.Box3(), ball = new T.Sphere()
    for (let i = 0; i < n; i++) this._geometryInfo.push({ vertexStart: 0, vertexCount: 1, reservedVertexCount: 1, indexStart: this.at[i][1], indexCount: 0, reservedIndexCount: ENTRIES, start: this.at[i][1], count: 0, boundingBox: box, boundingSphere: ball, active: true })
    this._geometryCount = n
    for (let i = 0; i < n; i++) this.addInstance(i), this.setVisibleAt(i, false)
    this.shares = new T.DataTexture(new Float32Array(n).fill(1), n, 1, T.RedFormat, T.FloatType)
    this.shares.needsUpdate = true
    this.free = Array.from({ length: n }, (_, i) => n - 1 - i)
    this.build()
  }
  build() {
    const { gl, corners: c, entries: e } = this
    this.buffers = {}
    for (const [k, size] of [['pos', 8 * c], ['color', 4 * c], ['normal', 4 * c], ['index', 4 * e]]) {
      const b = (this.buffers[k] = k === 'index' ? indexBuffer(gl) : gl.createBuffer())
      gl.bindBuffer(COPY, b)
      gl.bufferData(COPY, size, 0x88e4)
    }
    this.geometry = view(this.buffers, c, e)
  }
  put(page, { corners: n, entries: m, buffer }) {
    const { gl, buffers } = this, index = new Uint32Array(buffer, 16 * n, m), [base, first] = this.at[page]
    for (let i = 0; i < m; i++) index[i] += base
    const send = (b, at, data) => (gl.bindBuffer(COPY, b), gl.bufferSubData(COPY, at, data))
    send(buffers.pos, 8 * base, new Uint8Array(buffer, 0, 8 * n))
    send(buffers.color, 4 * base, new Uint8Array(buffer, 8 * n, 4 * n))
    send(buffers.normal, 4 * base, new Uint8Array(buffer, 12 * n, 4 * n))
    send(buffers.index, 4 * first, index)
    this._geometryInfo[page].count = this._geometryInfo[page].indexCount = m
  }
  share(page, v) {
    this.shares.image.data[page] = v
    this.shares.needsUpdate = true
  }
}
// GL buffers three.js did not make, read the way it reads its own packed meshes (pack.js): four bytes a corner, three used.
export function view(b, corners, entries, { wide = true, float = false, uv = false } = {}) {
  const g = new T.BufferGeometry()
  const strided = (buffer, type, size, bytes, norm, stride = 4, offset = 0) => {
    const data = (buffer.shared ??= Object.assign(new T.GLBufferAttribute(buffer, type, stride, bytes, corners), { stride, array: new { 0x1402: Int16Array, 0x1401: Uint8Array, 0x1400: Int8Array }[type](0) }))
    return new T.InterleavedBufferAttribute(data, size, offset, norm)
  }
  g.setAttribute('position', float ? new T.GLBufferAttribute(b.pos, 0x1406, 3, 4, corners) : strided(b.pos, glTypes.pos, 3, 2, true))
  g.setAttribute('color', strided(b.color, glTypes.color, 3, 1, true))
  g.setAttribute('normal', strided(b.normal, glTypes.normal, 3, 1, true))
  // Everything here is normalised and starts at a multiple of 4: anything else WebKit rewrites, whole buffer at a time,
  // into a second one (ANGLE, VertexArrayMtl.mm syncDirtyAttrib), and again after each slice written.
  if (!float) {
    g.setAttribute('treeLow', new T.InterleavedBufferAttribute(g.attributes.color.data, 4, 0, true))
    g.setAttribute('treeHigh', new T.InterleavedBufferAttribute(g.attributes.normal.data, 4, 0, true))
  }
  if (uv) g.setAttribute('uv', new T.GLBufferAttribute(b.uv, 0x1406, 2, 4, corners))
  g.index = Object.assign(new T.GLBufferAttribute(b.index, wide ? 0x1405 : 0x1403, 1, wide ? 4 : 2, entries), { array: new (wide ? Uint32Array : Uint16Array)(0) })
  g.boundingBox = new T.Box3(new T.Vector3(-1e5, -1e5, -1e5), new T.Vector3(1e5, 1e5, 1e5))
  g.boundingSphere = new T.Sphere(new T.Vector3(), 2e5)
  g.computeBoundingBox = g.computeBoundingSphere = () => {}
  return g
}
const DOTS = `#include <clipping_planes_fragment>
if(abs(share)<1.){float dots=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(share>=0.?dots>=share:dots<-share)discard;}`
// The ground's own material (landscape.js: trees clear the line of sight), a page's part of the dots, normals as they are.
function pageMaterial(canopy, base, shares) {
  const mat = canopy(base), inner = mat.onBeforeCompile
  mat.onBeforeCompile = (shader, r) => {
    inner(shader, r)
    shader.uniforms.shares = shares
    // (The tree's number comes in whole fours, as view() above hands it over: landscape.js reads it so.)
    if (!shader.vertexShader.includes('int(treeLow.w*255.+.5)+256*int(treeHigh.w*127.+.5)')) throw Error('the tree part of the ground shader has changed')
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform highp sampler2D shares;varying float vShare;')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalMatrix*objectNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShare=texelFetch(shares,ivec2(int(getIndirectIndex(gl_DrawID)),0),0).r;')
    shader.fragmentShader = 'varying float vShare;\n' + shader.fragmentShader.replace('#include <clipping_planes_fragment>', DOTS.replaceAll('share', 'vShare'))
  }
  mat.customProgramCacheKey = () => 'stream-page'
  return mat
}
export function dotted(from) {
  const m = from.clone()
  m.defines = { ...from.defines, DOTTED: 1 }
  m.share = { value: 1 }
  m.onBeforeCompile = function (shader, r) {
    T.Material.prototype.onBeforeCompile.call(this, shader, r) // the hills (landscape.js)
    shader.uniforms.share = m.share
    shader.fragmentShader = 'uniform float share;\n' + shader.fragmentShader.replace('#include <clipping_planes_fragment>', DOTS)
  }
  m.customProgramCacheKey = () => 'stream-dots'
  return m
}
// A building's changing over ends when it is done, or when the building fades. (In the first frame after a jump no time has
// passed: the fading has then taken a copy of the surface, without the dots, and the building still counts as whole.)
export const over = (h) => h.mix >= 1 || (h.of && (h.of.ghost ?? 1) < 0.999) || !h.mesh.material.share

// WebKit draws WebGL with Metal, and a slice written into a buffer the GPU is still reading replaces the WHOLE buffer
// (ANGLE, BufferMtl.mm setSubDataImpl). So nothing here is one big buffer: the ground's pages are in sets of CHUNK, and
// a building's buffers are taken from a shelf of ordinary sizes, whichever has not been drawn for a few frames.
const CHUNK = 8
class Chunks {
  constructor(gl, n, material, root) {
    this.make = () => {
      const shares = { value: null }, m = new Pages(gl, CHUNK, material(shares))
      shares.value = m.shares
      m.name = 'stream-near'
      m.shown = 0
      root.add(m)
      return m
    }
    this.list = Array.from({ length: Math.ceil(n / CHUNK) }, this.make)
    this.free = Array.from({ length: this.room }, (_, i) => this.room - 1 - i)
  }
  get room() { return this.list.length * CHUNK }
  // While the game runs. More: new sets at the end. Fewer: the last ones, each as soon as nothing is in it.
  resize(n) {
    while (this.room < n) {
      const first = this.room
      this.list.push(this.make())
      this.free.unshift(...Array.from({ length: CHUNK }, (_, i) => first + CHUNK - 1 - i))
    }
    while (this.room > n) {
      const first = this.room - CHUNK, idle = this.free.filter((p) => p >= first)
      this.free = this.free.filter((p) => p < first) // (nothing new goes into it)
      if (idle.length < CHUNK) return void this.free.unshift(...idle)
      const m = this.list.pop()
      m.removeFromParent()
      m.geometry.dispose(), m.material.dispose(), m.shares.dispose(), m.dispose()
    }
  }
  of(p) { return this.list[Math.floor(p / CHUNK)] }
  put(p, made) { this.of(p).put(p % CHUNK, made) }
  share(p, v) { this.of(p).share(p % CHUNK, v) }
  setMatrixAt(p, m) { this.of(p).setMatrixAt(p % CHUNK, m) }
  setVisibleAt(p, on) {
    const m = this.of(p), was = m.getVisibleAt(p % CHUNK)
    if (was !== on) (m.shown += on ? 1 : -1), (m.visible = m.shown > 0), m.setVisibleAt(p % CHUNK, on)
  }
  empty(p) { this.of(p)._geometryInfo[p % CHUNK].count = 0 }
}
// Out of the picture: pages whose buffers are gone, or about to go.
const aside = (list) => list.forEach((m) => m.removeFromParent())
export class Shelf {
  constructor(gl, most) {
    Object.assign(this, { gl, most, total: 0, held: 0, peak: 0, made: 0, idle: [], frame: 0 })
  }
  static size(n) { let s = 4096; while (s < n) s *= 2; return s * 0.75 >= n ? s * 0.75 : s }
  // Buffers for [[name, bytes]], all or none.
  take(parts) {
    const got = {}
    for (const [k, n] of parts) {
      const size = Shelf.size(n), kind = k === 'index' ? 1 : 0
      const i = this.idle.findIndex((q) => q.size === size && q.kind === kind && this.frame - q.since > 4)
      let q = i >= 0 ? this.idle.splice(i, 1)[0] : null
      if (!q) {
        while (this.total + size > this.most && this.idle.length) this.scrap(this.idle.shift())
        if (this.total + size > this.most) return this.give(got), null
        const b = kind ? indexBuffer(this.gl) : this.gl.createBuffer()
        this.gl.bindBuffer(COPY, b)
        this.gl.bufferData(COPY, size, 0x88e4)
        q = { b, size, kind }
        this.total += size
        this.made++
      }
      this.held += q.size
      this.peak = Math.max(this.peak, this.held)
      got[k] = q
    }
    return got
  }
  give(got) {
    // (How its bytes are read goes too: the next building may keep something else in it. Colours read as directions are black.)
    for (const q of Object.values(got)) (this.held -= q.size), (q.since = this.frame), delete q.b.shared, this.idle.push(q)
  }
  scrap(q) {
    this.gl.deleteBuffer(q.b)
    this.total -= q.size
  }
  clear() {
    for (const q of this.idle) this.scrap(q)
    this.idle = []
  }
}
export function createStream({ root, renderer, camera, scene, watch, material, cut, layings = [] }) {
  const gl = renderer.getContext()
  const { plan, canopy } = watch.stream
  const areas = plan.map(({ id, x, z }) => ({ id, x: x + SIZE / 2, z: z + SIZE / 2, half: SIZE / 2, ball: new T.Sphere(new T.Vector3(x + SIZE / 2, elevation(x + SIZE / 2, z + SIZE / 2) + 6, z + SIZE / 2), SIZE * 0.95), state: 'far', turn: 0, pages: [], farPages: [], mix: 0 }))
  const byId = new Map(areas.map((a) => [a.id, a]))
  const stats = { made: 0, makeMs: 0, makeWorst: 0, stale: 0, denied: 0, bytes: 0, frameBytes: 0, frameMs: 0, worstMs: 0, peakPages: 0, dropped: 0, fetched: 0, fetchFailed: 0, hole: 0, farMs: 0, farPages: 0, rebuilds: 0 }
  const queue = [] // { item, run() -> bytes, or 0 when it is finished }
  let near = null, far = null, asked = 0, ready, live = true, gone = false, back = false, stage = 'plan'
  const done = new Promise((r) => (ready = r))
  const farShares = { value: null }
  const farMat = pageMaterial(canopy, material, farShares)

  // ---- Who makes the ground
  let worker = null, local = null
  const ask = (m) => (worker ? worker.postMessage(m) : local(m))
  // It starts once the first picture is there (main.js), not while the city is built: until then a page holds the most it ever does, a
  // worker's own scripts and shapes would be a fifth more, and a phone closes a page that holds too much. Nothing waits for it.
  let hired = false
  function hire() {
    if (hired) return
    hired = true
    if (knobs.make === 'worker') {
      worker = new Worker(new URL('stream-worker.js' + location.search, import.meta.url), { type: 'module' })
      worker.onmessage = ({ data }) => receive(data)
      worker.onerror = (e) => console.warn('stream worker: ' + e.message)
      worker.postMessage({ sign: planSign(), ground: contour, areas: plan.map((a) => ({ ...a, size: SIZE })) }, plan.flatMap((a) => [a.ops.buffer, a.yards.buffer, a.ways.buffer, a.lots.buffer, a.trees.buffer]))
    } else
      import('./stream-make.js').then(({ make }) => {
        const byNumber = new Map(plan.map((a) => [a.id, { ...a, size: SIZE }]))
        local = (m) => {
          const t = performance.now()
          if (m.far) return receive({ far: [...byNumber.values()].map((a) => ({ id: a.id, ...make(a, true) })), ms: performance.now() - t })
          const made = make(byNumber.get(m.id))
          receive({ id: m.id, turn: m.turn, ...made, ms: performance.now() - t })
        }
        receive({ ready: true })
      })
    api.worker = worker
    watch.stream.plan = null // (the worker has it now)
  }
  const place = new T.Matrix4()
  const setPage = (mesh, page, made) => (place.makeScale(...made.unit.map((u) => u * 32767)).setPosition(...made.mid), mesh.setMatrixAt(page, place), mesh.setVisibleAt(page, false))
  function receive(m) {
    if (m.wrong) return (stage = 'wrong plan'), console.error('stream: no yards, trees or paths will be drawn: ' + m.wrong)
    if (m.ready && localTiles) { stage = 'ready'; tick = 0; ready(); return }
    if (m.ready) return (stage = 'far'), ask({ far: true })
    if (m.far) {
      stats.farMs = m.ms
      const count = (stats.farPages = m.far.reduce((n, a) => n + a.pages.length, 0))
      if (far) far.removeFromParent(), far.geometry.dispose()
      far = new Pages(gl, count, farMat, m.far.flatMap((a) => a.pages.map((p) => [p.corners, p.entries])))
      let next = 0
      far.name = 'stream-far'
      farShares.value = far.shares
      root.add(far)
      // They come when the city is in sight already: first what he does not see, then the farthest, and each square dissolves in.
      const list = m.far.map((a) => {
        const area = byId.get(a.id)
        Object.assign(area, { farPages: [], farOn: undefined, grown: 0 })
        const jobs = a.pages.map((p) => { const page = next++; return { run: () => {
          far.put(page, p)
          setPage(far, page, a)
          far.share(page, 0.001)
          area.farPages.push(page)
          area.farOn = undefined
          return p.buffer.byteLength
        } } })
        jobs.push({ run: () => ((area.grown = area.grown || 0.001), 0) })
        return { jobs, seen: frustum.intersectsSphere(area.ball), d: last.x === last.x ? gap(area, last.x, last.z) : 0 }
      })
      for (const { jobs } of list.sort((a, b) => a.seen - b.seen || b.d - a.d)) queue.push(...jobs)
      queue.push({ run: () => ((stage = 'ready'), ready(), 0) })
      return
    }
    asked--
    tick = 0
    const a = byId.get(m.id)
    stats.made++
    stats.makeMs += m.ms
    stats.makeWorst = Math.max(stats.makeWorst, m.ms)
    if (m.turn !== a.turn || a.state !== 'asked') return stats.stale++
    a.made = m
    a.bytes = m.pages.reduce((n, p) => n + p.buffer.byteLength, 0)
    a.state = 'waiting'
  }
  function admit(a) {
    const { pages } = a.made
    if (!pages.length) return (a.state = 'in'), (a.mix = 1), (a.made = null)
    if (knobs.pool) {
      if (near.free.length < pages.length) return stats.denied++
      a.mesh = near
      a.pages = pages.map(() => near.free.pop())
    } else {
      a.mesh = new Pages(gl, pages.length, pageMaterial(canopy, material, (a.shares = { value: null })), pages.map((p) => [p.corners, p.entries]))
      a.shares.value = a.mesh.shares
      root.add(a.mesh)
      a.pages = pages.map((_, i) => i)
    }
    stats.peakPages = Math.max(stats.peakPages, knobs.pages - near.free.length)
    a.state = 'sending'
    const made = a.made, turn = a.turn
    a.made = null
    pages.forEach((p, i) => queue.push({ run: () => {
      if (a.turn !== turn) return 0
      a.mesh.put(a.pages[i], p)
      setPage(a.mesh, a.pages[i], made)
      a.mesh.share(a.pages[i], 0.001)
      if (i === pages.length - 1) (a.state = 'in'), (a.mix = 0), (a.nearOn = undefined)
      return p.buffer.byteLength
    } }))
  }
  function drop(a) {
    a.turn++
    if (a.mesh) {
      for (const p of a.pages) a.mesh.setVisibleAt(p, false), knobs.pool && (a.mesh.empty(p), a.mesh.free.push(p))
      if (!knobs.pool) a.mesh.removeFromParent(), a.mesh.geometry.dispose(), a.mesh.material.dispose(), a.mesh.shares.dispose(), a.mesh.dispose()
    }
    Object.assign(a, { state: 'far', pages: [], mesh: null, made: null, mix: 0, nearOn: undefined })
    stats.dropped++
  }

  // ---- Big buildings
  const halls = []
  const owner = new Map(cut.map((o) => [o.mesh, o]))
  root.updateMatrixWorld(true)
  root.traverse((m) => {
    const p = m.geometry?.userData.baked
    if (!p) return
    const box = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
    halls.push({ p, mesh: m, far: m.geometry, box, of: owner.get(m), state: 'far', turn: 0, mix: 0 })
    // Taps, and anything else that reads corners, use the distant version: the full one has none on this side.
    m.raycast = function (...a) {
      const g = this.geometry
      this.geometry = m.userData.far
      T.Mesh.prototype.raycast.apply(this, a)
      this.geometry = g
    }
    m.userData.far = m.geometry
  })
  freeFar()
  const twinOf = (m, g) => { for (const c of m.children) if (c.userData.depthTwin) c.geometry = g }
  const wear = (h, g) => { h.mesh.geometry = g; twinOf(h.mesh, g) }
  let fetching = 0
  function fetchHall(h) {
    h.state = 'asked'
    fetching++
    const turn = h.turn
    nearOf(h.p, { cache: option('cache', 'default') }).then((bytes) => {
      fetching--
      tick = 0
      if (h.turn !== turn || !live) return
      stats.fetched++
      const { c, e, wide, uv } = h.p, at = layout(c, e, wide, uv)
      const parts = [['pos', 0, at.color], ['color', at.color, at.normal], ['normal', at.normal, at.uvs], ...(uv ? [['uv', at.uvs, at.index]] : []), ['index', at.index, at.end]]
      h.held = shelf.take(parts.map(([k, from, to]) => [k, to - from]))
      if (!h.held) {
        // Full. The nearest must win: the farthest one held gives way, and this one asks again.
        stats.denied++
        h.state = 'far'
        h.again = performance.now() + 700
        const last = halls.reduce((m, q) => (q.state === 'in' && q.d > (m?.d ?? h.d + 15) ? q : m), null)
        if (last) dropHall(last), (last.again = performance.now() + 3000)
        return
      }
      const b = Object.fromEntries(Object.entries(h.held).map(([k, q]) => [k, q.b]))
      h.state = 'sending'
      for (const [k, from, to] of parts)
        for (let o = from; o < to; o += knobs.grain) queue.push({ run: () => {
          if (h.turn !== turn) return 0
          gl.bindBuffer(COPY, b[k])
          const n = Math.min(knobs.grain, to - o)
          gl.bufferSubData(COPY, o - from, new Uint8Array(bytes, o, n))
          return n
        } })
      queue.push({ run: () => {
        if (h.turn !== turn) return 0
        h.near = view(b, c, e, { wide, float: true, uv })
        settle(h.near, h.p)
        h.state = 'in'
        h.mix = 0
        begin(h, h.near)
        return 0
      } })
    }).catch(() => {
      fetching--
      stats.fetchFailed++
      if (h.turn === turn) (h.state = 'far'), (h.again = performance.now() + 4000)
    })
  }
  function letGo(h) {
    if (h.near) {
      // The buffers go back on the shelf, so three.js must not delete them with the mesh's geometry.
      for (const k of Object.keys(h.near.attributes)) h.near.deleteAttribute(k)
      h.near.index = null
      h.near.dispose()
      h.near = null
    }
    if (h.held) shelf.give(h.held)
    h.held = null
  }
  const plain = { ...knobs }
  if (localTiles) Object.assign(plain, { pages: 64, shelf: 12 * 1048576, near: 132, away: 172, hallNear: 96, hallAway: 135 })
  if (localTiles) knobs.change = 0.85
  let shelf = new Shelf(gl, knobs.shelf), tuned = -1
  // A building changes over: both versions are drawn for a moment, in opposite halves of the dots.
  function begin(h, g) {
    const old = h.mesh.geometry
    if (h.of && ((h.of.ghost ?? 1) < 0.999 || !h.of.g.visible) || !h.mesh.visible) return wear(h, g), (h.mix = 1), settleHall(h)
    h.keep = h.mesh.material
    h.ghostWas = h.of?.ghost
    const extra = (h.extra = new T.Mesh(old, dotted(h.keep)))
    extra.matrixAutoUpdate = false
    extra.matrix.copy(h.mesh.matrix)
    extra.boundingSphere = h.mesh.boundingSphere
    extra.receiveShadow = true
    extra.userData.person = true // (left alone by the fading of buildings)
    h.mesh.parent.add(extra)
    wear(h, g)
    h.mesh.material = h.dots = dotted(h.keep)
    h.mix = 0.001
  }
  function finish(h) {
    if (!h.extra) return
    h.extra.removeFromParent()
    h.extra.material.dispose()
    h.extra = null
    const worn = h.mesh.material
    if (worn.share) (h.mesh.material = h.keep), worn.dispose()
    else h.dots.share.value = 1 // (somebody has put another on it meanwhile, and will put this one back: then it is whole)
  }
  const settleHall = (h) => {
    finish(h)
    if (h.state === 'out') letGo(h), (h.state = 'far'), stats.dropped++
  }
  function dropHall(h, now = false) {
    h.turn++
    if (h.state === 'in' && !now) return finish(h), (h.state = 'out'), begin(h, h.far)
    finish(h)
    wear(h, h.far)
    letGo(h)
    Object.assign(h, { state: 'far', mix: 0 })
  }

  const roomFor = () => Math.ceil((knobs.pool ? knobs.pages : CHUNK) / CHUNK) * CHUNK
  function pool() {
    if (tuned !== sight.turn) tune()
    near = new Chunks(gl, roomFor(), (shares) => pageMaterial(canopy, material, shares), root)
  }
  pool()
  // He leaves Rome, and view.js has freed what the GPU held: nothing of it may be drawn again. (The distant ground
  // used to stay in the picture till the worker had made it anew.)
  function park() {
    live = false
    aside(near.list)
    if (far) aside([far]), (far = null)
  }
  // Everything the GPU held is gone (a lost context, or a trip out of Rome): start again from the plan and the files.
  function rebuild() {
    stats.rebuilds++
    queue.length = 0
    for (const q of laid.held.keys()) q.pending = null
    for (const a of areas) (a.turn++), Object.assign(a, { state: 'far', pages: [], farPages: [], mesh: null, made: null, mix: 0, nearOn: undefined, farOn: undefined })
    for (const h of halls) dropHall(h, true)
    shelf.clear()
    shelf = new Shelf(gl, knobs.shelf)
    aside(near.list)
    for (const m of near.list) m.geometry.dispose(), m.material.dispose()
    if (far) aside([far]), far.geometry.dispose(), (far = null)
    pool()
    live = true
    gone = false
    if (!localTiles && (stage === 'ready' || stage === 'far')) (stage = 'far'), ask({ far: true })
  }
  const canvas = renderer.domElement
  canvas.addEventListener('webglcontextlost', () => ((gone = true), (live = false), (queue.length = 0)))
  canvas.addEventListener('webglcontextrestored', () => {
    if (knobs.low !== true) setLow(true) // a phone that lost its context is short of memory
    renderer.shadowMap.needsUpdate = true
    rebuild()
  })
  function setLow(on) {
    if (on === !!knobs.low) return
    knobs.low = on
    tune()
  }
  // The quality slider (detail.js), and below it what the phone itself has asked for.
  function tune() {
    tuned = sight.turn
    const k = sight.full * (knobs.low ? 0.6 : 1)
    knobs.near = plain.near * k
    knobs.away = plain.away * k
    knobs.hallNear = plain.hallNear * sight.full
    knobs.hallAway = plain.hallAway * sight.full
    knobs.pages = Math.round(plain.pages * sight.pages * (knobs.low ? 0.5 : 1))
    shelf.most = knobs.shelf = plain.shelf * sight.shelf
  }

  // ---- The ground itself and the paving, on the bigger map (laying.js: made in small steps, shown one mesh at a time)
  // [laying, metres in sight].
  const laid = { shown: 1e9, behind: 0, made: 0, again: 0, ever: new Set(), bytes: 0, peak: 0, worst: 0, steps: 0, instant: 0, held: new Map() }
  const weigh = (m) => Object.values(m.geometry.attributes).reduce((n, a) => n + (a.data || a).array.byteLength, 0) + (m.geometry.index?.array.byteLength || 0)
  function keep(l, q, { bytes }) {
    l.made.add(q.key)
    laid.made++
    if (laid.ever.has(q)) laid.again++
    laid.ever.add(q)
    laid.held.set(q, bytes)
    laid.peak = Math.max(laid.peak, (laid.bytes += bytes))
  }
  function lay(p, end) {
    laid.clear = Infinity
    const lead = { x: p.x + last.vx * 3, z: p.z + last.vz * 3 }
    let best = null
    for (const [l, sight] of layings) {
      for (const q of l.squares) {
        const here = l.away(q, p)
        if (localTiles && (!l.made.has(q.key) || q.pending)) laid.clear = Math.min(laid.clear, here)
        if (l.made.has(q.key)) {
          // (Kept as long as laying.js likes, so pacing about lays nothing twice; sooner only when a lot is held.)
          if (here <= (laid.bytes > knobs.laid ? l.load + (localTiles ? 20 : 80) : l.gone)) continue
          l.drop(q.key)
          l.made.delete(q.key)
          laid.bytes -= laid.held.get(q) || 0
          laid.held.delete(q)
          q.pending = null
        } else if (here < (atGate() ? 0.01 : l.load) && l.now?.q !== q) {
          const d = Math.min(here, l.away(q, lead)) - sight
          if (!best || d < best.d) best = { d, l, q }
        }
      }
    }
    // What was begun is finished first: only one square is ever half made.
    let work = layings.find(([l]) => l.now)?.[0]
    if (!work && best) (work = best.l).now = { q: best.q, work: work.make(best.q.key) }
    while (work && performance.now() < end) {
      const t = performance.now(), { q } = work.now, r = work.now.work.next()
      laid.steps++
      laid.worst = Math.max(laid.worst, performance.now() - t)
      if (!r.done) continue
      work.now = null
      keep(work, q, r.value)
      laid.shown = Math.min(laid.shown, work.away(q, p)) // how near anything was when it came into sight
      const batch = { left: r.value.meshes.length }
      if (localTiles && batch.left) q.pending = batch
      for (const m of r.value.meshes) queue.unshift({ run: () => {
        if (q.pending === batch && !--batch.left) q.pending = null
        return m.parent ? (reveal(m), weigh(m)) : 0
      } })
      work = null
    }
  }
  // After a trip (or at the start) what is in sight must be there: at once, or a little at a time behind a curtain.
  function* arriving(p) {
    for (const [l, sight] of layings) yield* bring(l, p, atGate() ? 0.01 : sight, (q, r) => keep(l, q, r))
  }
  function arrive(p) {
    const t = performance.now()
    drain(arriving(p))
    if (layings.length) laid.instant = Math.max(laid.instant, performance.now() - t)
  }
  // Behind a curtain (main.js), once a frame: true when the place is fit to be seen. The ground first, then what is near.
  let coming = null
  // early: as soon as the ground is laid, whatever else is still to come (the first time: view.js settle).
  function approach(p, ms = 10, early = false) {
    if (gone) return true
    if (!live) root.parent && rebuild(), (back = stage === 'far') // (Rome again: the card stays till its ground is there)
    const t = performance.now()
    if (coming?.x !== p.x || coming.z !== p.z) coming = { x: p.x, z: p.z, work: arriving({ x: p.x, z: p.z }), since: t }
    while (coming.work && performance.now() - t < ms) if (coming.work.next().done) coming.work = null
    if (coming.work) return false
    Object.assign(last, { x: p.x, z: p.z, vx: 0, vz: 0 })
    tick = 0
    update(p, camera, 1 / 60, true)
    if (stage === 'ready') back = false
    if (((stage === 'ready' && !early) || back) && t - coming.since < 1200 && (back || queue.length || areas.some((a) => a.state !== 'in' && a.d < 60) || halls.some((h) => h.state !== 'in' && h.d < 60))) return false
    laid.behind = Math.max(laid.behind, t - coming.since)
    coming = null
    return true
  }

  // ---- Each frame
  const frustum = new T.Frustum(), m4 = new T.Matrix4(), last = { x: NaN, z: NaN, vx: 0, vz: 0 }
  const gap = (a, x, z) => Math.hypot(Math.max(0, Math.abs(a.x - x) - a.half), Math.max(0, Math.abs(a.z - z) - a.half))
  const gapBox = ({ box }, x, z) => Math.hypot(Math.max(0, box.min.x - x, x - box.max.x), Math.max(0, box.min.z - z, z - box.max.z))
  let tick = 0
  function choose(p) {
    if (tuned !== sight.turn) tune()
    if (near.room !== roomFor()) near.resize(roomFor())
    // The ring leans the way he is going; he himself is always well inside it.
    const speed = Math.hypot(last.vx, last.vz), k = speed > 1 ? (knobs.lead * Math.min(1, speed / 12)) / speed : 0
    const x = p.x + last.vx * k, z = p.z + last.vz * k, away = (o, f) => Math.min(f(o, p.x, p.z), f(o, x, z))
    const gate = atGate()
    const want = []
    for (const a of areas) {
      a.d = away(a, gap)
      if (a.d > knobs.away && a.state !== 'far' && a.state !== 'out') {
        if (a.state === 'in' && a.pages.length) (a.state = 'out')
        else drop(a)
      } else if (a.d < (gate ? 0.01 : knobs.near) && a.state === 'out') a.state = 'in'
      else if (a.d < (gate ? 0.01 : knobs.near) && (a.state === 'far' || a.state === 'waiting')) want.push(a)
    }
    want.sort((a, b) => a.d - b.d)
    for (const a of want)
      if (a.state === 'waiting') admit(a)
      else if (asked < 2 && stage === 'ready') (a.state = 'asked'), asked++, ask({ id: a.id, turn: a.turn })
    const next = []
    for (const h of halls) {
      h.d = away(h, gapBox)
      if (h.d > knobs.hallAway && ['in', 'asked', 'sending'].includes(h.state)) dropHall(h)
      else if (!gate && h.d < knobs.hallNear && h.state === 'far' && !(h.again > performance.now()) ) next.push(h)
    }
    next.sort((a, b) => a.d - b.d)
    for (const h of next) if (fetching < 4 && queue.length < 60) fetchHall(h)
  }
  function update(p, cam, dt, still = false) {
    if (gone || !root.parent) return
    if (localTiles && globalThis.verse && !hired && !atGate()) hire()
    if (!live) rebuild()
    const start = performance.now()
    shelf.frame++
    if (dt > 0 && last.x === last.x) {
      const vx = (p.x - last.x) / dt, vz = (p.z - last.z) / dt, jump = Math.hypot(vx, vz) > 60, ease = Math.min(1, dt * 4)
      last.vx = jump ? 0 : last.vx + (vx - last.vx) * ease
      last.vz = jump ? 0 : last.vz + (vz - last.vz) * ease
    }
    if (!(Math.hypot(p.x - last.x, p.z - last.z) < 40)) arrive(p)
    last.x = p.x
    last.z = p.z
    if ((tick -= dt) <= 0) (tick = 0.1), choose(p)
    // Work, within the slice.
    let sent = 0
    while (queue.length && sent < knobs.cap && performance.now() - start < knobs.slice) sent += queue.shift().run()
    if (layings.length) lay(p, Math.max(start + knobs.slice, performance.now() + 0.5))
    stats.frameBytes = sent
    stats.bytes += sent
    // Dissolves, and what is in sight.
    frustum.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    const step = still ? 1 : (localTiles ? Math.min(dt, 0.05) : dt) / knobs.change
    for (const a of areas) {
      const seen = frustum.intersectsSphere(a.ball)
      if (a.grown > 0 && a.grown < 1) {
        a.grown = !seen || a.state === 'in' || a.state === 'out' ? 1 : Math.min(1, a.grown + step / 2)
        for (const q of a.farPages) far.share(q, a.grown)
      }
      if ((a.state === 'in' && a.mix < 1) || a.state === 'out') {
        a.mix = !seen ? (a.state === 'in' ? 1 : 0) : a.state === 'in' ? Math.min(1, a.mix + step) : a.mix - step
        if (a.mix <= 0) { drop(a); if (far) for (const q of a.farPages) far.share(q, 1) }
        else {
          for (const q of a.pages) a.mesh.share(q, Math.max(0.001, a.mix))
          for (const q of a.farPages) far.share(q, -Math.min(0.999, a.mix))
        }
      }
      const nearOn = seen && (a.state === 'in' || a.state === 'out'), farOn = seen && a.mix < 1
      if (nearOn !== a.nearOn) { a.nearOn = nearOn; for (const q of a.pages) a.mesh.setVisibleAt(q, nearOn) }
      if (farOn !== a.farOn) { a.farOn = farOn; for (const q of a.farPages) far.setVisibleAt(q, farOn) }
    }
    for (const h of halls) {
      if (!h.extra) continue
      h.mix += step
      if (over(h)) { h.mix = 1; settleHall(h); continue }
      h.extra.visible = h.mesh.visible
      h.mesh.material.share.value = h.mix
      h.extra.material.share.value = -h.mix
    }
    stats.frameMs = performance.now() - start
    stats.worstMs = Math.max(stats.worstMs, stats.frameMs)
  }
  const near0 = (o, r) => o.d < r
  function state() {
    const count = (l) => l.reduce((o, a) => ((o[a.state] = (o[a.state] || 0) + 1), o), {})
    return {
      ...stats, stage, queue: queue.length, areas: count(areas), halls: count(halls), low: !!knobs.low,
      pagesUsed: near.room - near.free.length, room: near.room,
      poolMB: +((near.room * PAGE) / 1048576).toFixed(1), farMB: +((far ? 16 * far.corners + 4 * far.entries : 0) / 1048576).toFixed(1),
      behind: Math.round(laid.behind), laidMade: laid.made, laidAgain: laid.again,
      laid: layings.map(([l]) => l.made.size + '/' + l.squares.length), laidMB: +(laid.bytes / 1048576).toFixed(1), laidPeakMB: +(laid.peak / 1048576).toFixed(1), layStepWorst: +laid.worst.toFixed(1), layInstant: Math.round(laid.instant),
      shelfMB: [shelf.held, shelf.peak, shelf.total].map((n) => +(n / 1048576).toFixed(1)), shelfMade: shelf.made,
      hallMB: +(halls.reduce((n, h) => n + (h.held ? h.p.bytes : 0), 0) / 1048576).toFixed(1),
      // Nearest thing still in its distant version, and how much is missing inside 60 m.
      missing: Math.round(Math.min(999, ...areas.filter((a) => a.state !== 'in').map((a) => a.d ?? 999), ...halls.filter((h) => h.state !== 'in').map((h) => h.d ?? 999))),
      bare60: areas.filter((a) => a.state !== 'in' && near0(a, 60)).length + halls.filter((h) => h.state !== 'in' && near0(h, 60)).length,
    }
  }
  // Every shader before play.
  async function compile() {
    // One small box for each kind of wall the big buildings have (plain, painted with stones, cut open by a plane): dotted,
    // as while one changes over, and as it is.
    const g = new T.Group(), box = new T.BoxGeometry(), kinds = [...new Set([material, ...halls.map((h) => h.mesh.material)])]
    box.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(72), 3))
    for (const m of kinds) for (const k of [m, dotted(m)]) { const q = new T.Mesh(box, k); q.receiveShadow = true; g.add(q) }
    const one = near.list[0]
    g.add(one)
    const wait = renderer.compileAsync(g, camera, scene)
    root.add(one)
    await wait
    box.dispose()
  }
  const api = (globalThis.__stream = { worker, hire, camera, laid, stats, approach, update, state, stats, knobs, areas, halls, done, setLow, rebuild, park, compile, get near() { return near }, get far() { return far } })
  return api
}
