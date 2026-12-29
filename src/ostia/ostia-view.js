// M3 (W2): what Ostia looks like. Its code comes with the rest of the game (abroad.js), and only the
// models are fetched for the trip (load(), called through ostia.js `art`). Built on every arrival and thrown away on
// leaving: view.js removes everything added to the scene here and frees whatever the city does not share.
//   build({ scene, renderer }) -> { cut, actors, picks, update(p, t, dt, clearView), sun: { x, z }, find(id) }
// scene: Ostia's own root group (not the whole scene). Everything is added to it. Anything added later goes through
//   view.add(object, { x, z }), and is thrown away with the rest.
// cut: buildings and props that can fade, as in art.js. actors: people to talk to (the quests bring them). picks: tap
//   boxes. sun: the middle of the area that gets shadows (186 m each way in x, 240 m in z).
// find(id): a ship or a thing of the plan by its id, to hide or show ('cove-ship', 'grain-ship', 'barge').
//
// How it is drawn. Every model (tools/ostia/) has a near and a distant version, all in one set of arrays (14 MB, kept
// from trip to trip; the phone's copy is freed on leaving). One BatchedMesh draws the whole town in one call, each
// thing in one version or the other: the nearest things in sight get the near one, as far as the triangles go round.
// A thing that changes over is drawn through a pattern of dots for a third of a second, so nothing pops; a thing that
// fades (view.js ghost) leaves the batch and is drawn by a mesh of its own on the same arrays.
import * as T from 'three'
import { assemble, BAKED, SHADE, GLOW, SWAY } from './ostia-mesh.js'
import { peopleLift } from '../../art.js'
import { ground } from './ostia-ground.js'
import { crowd } from './ostia-crowd.js'
import { choose, forCrowd } from './ostia-pick.js'
import { lettering, SIGNS, SCRATCHED } from './ostia-signs.js'
import { CX, RIVER, LEVEL, STREETS, ROADS, BUILDINGS, SHIPS, PROPS, FENCES, VINES, DUNES, POOLS, PANS, SHORE, WALL, SOLIDS, shore, blocked, within, onQuay } from './ostia.js'

const CHANGING = 9000 // ... besides, for those just leaving their near version
const TRIANGLES = 140000 // for the town, what is strewn about it and its people, in any view
const WORTH = /^(temp|hercules|office|tavern|gate|oldGate|corbita|barge)/ // what he comes to see: near for longer
const LAMP = [1.75, 0.78, 0.27] // lamplight at dusk
const LIFT = 0.16 // how much people show away from the lamps at night
const TINTS = [0xffffff, 0xffffff, 0xffffff]
let town = null, // the models, once load() has them
  models = null
// Fetches the models, once. It gives up by itself: when nothing has arrived for STALLED ms, or after LONGEST in all, the
// download is stopped, so that the next try starts a fresh one. A download that is slow but moving is left alone.
export const STALLED = 10000,
  LONGEST = 240000
let tries = 0
export async function load() {
  if (town) return { build }
  const stop = new AbortController()
  let idle
  const alive = () => (clearTimeout(idle), (idle = setTimeout(() => stop.abort(Error('nothing arrived for ' + STALLED / 1000 + ' s')), STALLED)))
  const whole = setTimeout(() => stop.abort(Error('it took too long')), LONGEST)
  // (The race: an aborted request need not say so while it waits for its first answer.)
  const stopped = new Promise((_, fail) => stop.signal.addEventListener('abort', () => fail(stop.signal.reason)))
  try {
    alive()
    const text = await Promise.race([stopped, read(await Promise.race([stopped, fetch(new URL('../../ostia-town.json?v=' + BAKED + (tries++ ? '&try=' + tries : ''), import.meta.url), { signal: stop.signal })]), alive)])
    const got = JSON.parse(text)
    // The page is older or newer than the models it was sent: nothing of one build is drawn with the other's.
    if (got.v !== BAKED) throw Object.assign(Error('the models are of another build'), { stale: true })
    town = assemble(got)
    models = town.models
    return { build }
  } finally {
    clearTimeout(idle)
    clearTimeout(whole)
  }
}
async function read(answer, alive) {
  if (!answer.ok) throw Object.assign(Error('the server said ' + answer.status), { stale: answer.status === 404 })
  if (!answer.body?.getReader) return answer.text()
  const parts = [],
    from = answer.body.getReader(),
    letters = new TextDecoder()
  for (;;) {
    const { done, value } = await from.read()
    if (done) return parts.join('') + letters.decode()
    alive()
    parts.push(letters.decode(value, { stream: true }))
  }
}
const hash = (n) => {
  const v = Math.sin(n * 91.7 + 47.3) * 43758.5453
  return v - Math.floor(v)
}

// ---- The one material: the game's flat, matt stone; colour, lamplight, tint and sway come packed with each corner.
const shared = { now: { value: 0 }, lamplight: { value: new T.Color(0, 0, 0) }, looks: { value: null } }
class Town extends T.MeshStandardMaterial {
  constructor(tint) {
    super({ flatShading: true, roughness: 1, side: T.DoubleSide, forceSinglePass: true }) // (faded, its depth goes first: view.js twin)
    this.tint = tint || [new T.Color(1, 1, 1), new T.Color(1, 1, 1), new T.Color(1, 1, 1)]
    this.share = { value: 1 }
  }
  copy(from) {
    super.copy(from)
    this.tint = from.tint
    this.share = { value: 1 }
    this.defines = { ...from.defines }
    return this
  }
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    Object.assign(shader.uniforms, shared, { tint: { value: this.tint }, share: this.share })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 paint;uniform float now;centroid varying vec4 vPaint;
        #ifdef USE_BATCHING
        uniform highp sampler2D looks;
        #else
        uniform vec3 tint[3];
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 b4=floor(paint*255.+.5),low=mod(b4,4.),q4=(b4-low)/252.;
        vPaint=vec4(q4.rgb*q4.rgb*${SHADE.toFixed(3)},q4.a*q4.a*${GLOW.toFixed(3)});
        mat4 place=modelMatrix;
        #ifdef USE_BATCHING
        place=batchingMatrix;
        #endif
        #ifdef USE_INSTANCING
        place=instanceMatrix;
        #endif
        if(low.a>.5){
          #ifdef USE_BATCHING
          vPaint.rgb*=texelFetch(looks,ivec2(int(low.a+.5)-1,int(getIndirectIndex(gl_DrawID))),0).rgb;
          #else
          vPaint.rgb*=tint[int(low.a+.5)-1];
          #endif
        }
        #ifndef STILL
        float sway=low.r+low.g*4.+low.b*16.;
        if(sway>.5){
          float unit=length(place[1].xyz),side=length(place[2].xyz);
          vec3 root=place[3].xyz;
          if(sway>62.5)transformed.y+=(.055*sin(now*1.05+root.x*.7+root.z)+position.z*side*.016*sin(now*.8+root.x))/unit;
          else{
            float a=position.x*unit*.9+root.x*.31+root.z*.17,s=sway/62.*${SWAY.toFixed(3)};
            transformed.x+=s*(sin(now*1.7+a)+.4*sin(now*3.9+a*2.3))/unit;
            transformed.z+=s*cos(now*1.3+a*1.1)/unit;
          }
        }
        #endif`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 lamplight;uniform float share;centroid varying vec4 vPaint;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        #ifdef DOTS
        if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=share)discard;
        #endif`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vPaint.rgb;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vPaint.rgb*lamplight*vPaint.a;')
  }
}
// Kept from trip to trip, so that their shaders are too (a phone takes long over them): view.js throws a region's
// materials away, and these say no.
class Kept extends Town {
  dispose() {}
}
const batched = new Kept(),
  strewn = new Kept(),
  dotted = Array.from({ length: 8 }, () => {
    const m = new Kept()
    m.defines.DOTS = 1
    return m
  }),
  spare = new Kept()
spare.defines.STILL = 1
// Its shadow is cast from a little behind its faces, or they catch their own.
const casting = new (class extends T.MeshDepthMaterial {
  dispose() {}
})({ polygonOffset: true, polygonOffsetFactor: 2.5, polygonOffsetUnits: 4 })
// (A fading building takes a copy of `spare`'s kind; one that is always there keeps the shader.)

// ---- The town in one draw. The arrays are shared, so it is filled in by hand rather than through addGeometry.
class Batch extends T.BatchedMesh {
  constructor(geometry, n, ids) {
    super(n, 1, 1, batched)
    this.geometry.dispose()
    this.geometry = geometry
    this._geometryInitialized = true
    this._maxVertexCount = geometry.attributes.position.count
    this._maxIndexCount = geometry.index.count
    this.sortObjects = false
    this.ids = {}
    for (const id of ids)
      for (const v of ['near', 'far']) {
        const [start, count] = models[id][v]
        this.ids[id + v] = this._geometryInfo.length
        this._geometryInfo.push({ vertexStart: 0, vertexCount: 1, reservedVertexCount: 1, indexStart: start, indexCount: count, reservedIndexCount: count, start, count, boundingBox: boxOf(id), boundingSphere: boxOf(id).getBoundingSphere(new T.Sphere()), active: true })
      }
    this._geometryCount = this._geometryInfo.length
  }
  // The shadows are drawn once, of the distant versions and of everything.
  onBeforeShadow(...a) {
    const was = this._instanceInfo.map((q) => [q.geometryIndex, q.visible])
    for (const q of this._instanceInfo) (q.geometryIndex |= 1), (q.visible = true)
    super.onBeforeShadow(...a)
    this._instanceInfo.forEach((q, i) => ([q.geometryIndex, q.visible] = was[i]))
    this._visibilityChanged = true
  }
}
const boxOf = (id) => {
  const { box: b, u } = models[id]
  return new T.Box3(new T.Vector3(b[0] / u, b[1] / u, b[2] / u), new T.Vector3(b[3] / u, b[4] / u, b[5] / u))
}
const canvas = (n, draw) => {
  const el = document.createElement('canvas')
  el.width = el.height = n
  draw(el.getContext('2d'), n)
  return el
}
let glowing = null
const glowPicture = () =>
  (glowing ??= canvas(64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,196,104,.9)')
    g.addColorStop(0.22, 'rgba(255,156,64,.36)')
    g.addColorStop(0.6, 'rgba(255,120,44,.08)')
    g.addColorStop(1, 'rgba(255,110,40,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }))

export function build({ scene }) {
  const root = scene,
    cut = [],
    named = {}
  const geometries = [] // every view of the shared arrays
  const attribute = (a, normalized) => new T.BufferAttribute(a, 4, normalized)
  const attributes = { position: attribute(town.pos, false), normal: attribute(town.normal, true), paint: attribute(town.tint, true) }
  const indices = new T.BufferAttribute(town.index, 1)
  const slice = (first, count, box) => {
    const g = new T.BufferGeometry()
    for (const k in attributes) g.setAttribute(k, attributes[k])
    g.setIndex(indices)
    if (count) g.setDrawRange(first, count)
    g.boundingBox = box
    g.boundingSphere = box.getBoundingSphere(new T.Sphere())
    geometries.push(g)
    return g
  }
  const slices = {}
  const sliceOf = (id, v) => (slices[id + v] ??= slice(...models[id][v], boxOf(id)))

  // ---- Everything of the plan that has a model.
  const items = []
  const m4 = new T.Matrix4(),
    quat = new T.Quaternion(),
    UP = new T.Vector3(0, 1, 0)
  function item(o, k = o.k, x = o.x, z = o.z, y = 0) {
    const m = models[k],
      sx = o.long && m.w ? o.long / m.w : o.w && m.w && !o.gate ? o.w / m.w : 1,
      sz = o.d && m.d && !o.gate ? o.d / m.d : 1
    const matrix = new T.Matrix4().compose(new T.Vector3(x, y, z), quat.setFromAxisAngle(UP, o.yaw || 0), new T.Vector3((o.flip ? -1 : 1) * sx * m.u, m.u, sz * m.u))
    const q = { o, k, x, y, z, matrix, h: m.box[4], r: Math.hypot(m.box[3] - m.box[0], m.box[5] - m.box[2]) / 2, triangles: m.near[1] / 3, spare: m.far[1] / 3, near: false, mix: 0, entry: null, shown: true, sphere: new T.Sphere(new T.Vector3(x, y + m.box[4] / 2, z), Math.hypot(m.box[3] - m.box[0], m.box[4], m.box[5] - m.box[2]) / 2) }
    q.tint = TINTS.map((c, i) => new T.Color(o.tint?.[i] ?? c))
    items.push(q)
    if (o.id) named[o.id] = q
    return q
  }
  const letters = lettering(),
    flat = { visible: true },
    nothing = { g: new T.Group(), mesh: new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial()) }
  // What can stand between the lens and him: a box, and a mesh of its own for when it fades.
  function fades(q, box, more) {
    const { o } = q,
      material = new Town(q.tint)
    material.defines.STILL = 1
    const g = new T.Group(),
      mesh = new T.Mesh(sliceOf(q.k, 'far'), material)
    g.position.set(q.x, q.y, q.z)
    g.rotation.y = o.yaw || 0
    mesh.scale.setFromMatrixScale(q.matrix)
    if (o.flip) mesh.scale.x *= -1
    mesh.receiveShadow = true
    mesh.visible = false
    g.add(mesh)
    root.add(g)
    const c = Math.abs(Math.cos(o.yaw || 0)), s = Math.abs(Math.sin(o.yaw || 0))
    q.entry = { g, mesh, x: q.x, z: q.z, k: 'ostia-' + q.k, shell: true, shade: flat, h: box.h, ...(more ? { ...box, yaw: o.yaw || 0, ...more } : { w: box.w * c + box.d * s, d: box.w * s + box.d * c, plan: { w: box.w, d: box.d, yaw: o.yaw || 0 } }) }
    q.solo = mesh
    cut.push(q.entry)
    const signs = [...(SIGNS[o.id] || SIGNS[q.k] || []), ...SCRATCHED.filter(([k, x, z]) => k === q.k && Math.abs(q.x - CX - x) < 0.1 && Math.abs(q.z - z) < 0.1).map((v) => v[3])]
    if (signs.length) g.add(letters.mesh(signs.map((v) => [v])))
    return q.entry
  }
  for (const o of BUILDINGS) {
    const q = item(o)
    if (o.gate) {
      // The way through is open: two piers, and what is over the arch.
      const c = Math.cos(o.yaw), s = Math.sin(o.yaw), H = models[o.k].box[4]
      const over = fades(q, { w: o.w, d: o.deep, h: H }, { up: o.spring - 0.2, thin: true })
      for (const e of [-1, 1]) {
        const u = (e * (o.span + o.pier)) / 2
        cut.push({ ...nothing, x: o.x + u * c, z: o.z - u * s, w: o.pier, d: o.deep, yaw: o.yaw, h: H, k: 'ostia-pier', shell: true, shade: flat, ref: over })
      }
    } else if (o.porch) fades(q, { w: o.w, d: o.d, h: o.h }, { up: 3.6, thin: true })
    else fades(q, { w: o.w, d: o.d, h: Math.max(3, q.h - (o.round ? 1.5 : 0)) })
  }
  const CROWNS = { yard: [9, 7, 1.4, 3.6], pine: [6.4, 6.4, 6.6, 9.6], fig: [3.6, 3.6, 1.9, 4.5], cypress: [1.9, 1.9, 0.8, 8], crane: [4, 5, 0.4, 8.8], stallFood: [4.4, 3, 2, 3], stallFish: [4.4, 3, 2, 3], stallCloth: [4.4, 3, 2, 3], stallMetal: [4.4, 3, 2, 3], stallBank: [4.4, 3, 2, 3], washing: [6, 0.5, 0.6, 2.6], nets: [6, 0.5, 0.2, 2.3], stocks: [10.5, 4, 0.2, 3.4], statue: [1.6, 1.6, 0.2, 4.2] }
  const written = []
  for (const o of PROPS) {
    const q = item({ ...o, w: 0, d: 0 })
    const c = CROWNS[o.k]
    if (c) {
      const grow = o.k === 'pine' ? 0.84 + hash(o.x + o.z) * 0.34 : 1
      q.matrix.scale(new T.Vector3(grow, grow, grow))
      fades(q, { w: c[0] * grow, d: c[1] * grow, h: c[3] * grow }, { up: c[2] * grow, thin: true })
    }
    if (SIGNS[o.k]) written.push(...SIGNS[o.k].map((v) => [v, new T.Matrix4().compose(new T.Vector3(o.x, 0, o.z), quat.setFromAxisAngle(UP, o.yaw), new T.Vector3(1, 1, 1))]))
  }
  root.add(letters.mesh(written))
  const HULLS = { barge: [17, 4.8, 2.6], bargeLoaded: [17, 4.8, 2.6], corbita: [21, 6.6, 5.6], corbitaSail: [21, 6.6, 5.6], coaster: [12.6, 4.2, 3], skiff: [5.4, 1.9, 1] }
  for (const o of SHIPS) {
    const q = item(o, o.k, CX + o.x, o.z, LEVEL),
      [w, d, h] = HULLS[o.k]
    fades(q, { w, d, h }, { up: 0, thin: true })
  }
  for (const o of FENCES) {
    const n = Math.max(1, Math.round((o.w - 0.5) / 6))
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * (o.w - 0.5)
      item({ k: 'fence', yaw: o.yaw, long: (o.w - 0.5) / n }, 'fence', o.x + u * Math.cos(o.yaw), o.z - u * Math.sin(o.yaw))
    }
  }
  // Pines on the far bank, and out along the coast, only to look at.
  for (let i = 0; i < 46; i++) {
    const far = i < 32,
      x = far ? -150 + i * 17 + hash(i) * 12 : -130 + hash(i) * 400, z = far ? -238 - hash(i + 9) * 46 : 290 + hash(i + 5) * 60
    item({ k: hash(i + 3) < 0.75 ? 'pine' : 'fig', yaw: i }, undefined, CX + x, z)
  }

  const whole = slice(0, 0, new T.Box3(new T.Vector3(-1e5, -1e5, -1e5), new T.Vector3(1e5, 1e5, 1e5)))
  const batch = new Batch(whole, items.length, Object.keys(models))
  const looks = new T.DataTexture(new Float32Array(items.length * 16), 4, items.length, T.RGBAFormat, T.FloatType)
  items.forEach((q, i) => {
    q.id = batch.addInstance(batch.ids[q.k + 'far'])
    batch.setMatrixAt(q.id, q.matrix)
    q.tint.forEach((c, k) => c.toArray(looks.image.data, i * 16 + k * 4))
  })
  looks.needsUpdate = true
  shared.looks.value = looks
  batch.castShadow = batch.receiveShadow = true
  batch.customDepthMaterial = casting
  batch.frustumCulled = false
  root.add(batch)
  batch.name = 'ostia-town'

  // ---- Small things in their hundreds: kerbs, flagstones, tufts, reeds, vines. Drawn round the lens only.
  const strewing = {}
  const strew = (k, x, z, yaw = 0, size = 1, y = 0, stretch = 1) => {
    const { u } = models[k]
    ;(strewing[k] ??= []).push({ x, z, m: new T.Matrix4().compose(new T.Vector3(x, y, z), quat.setFromAxisAngle(UP, yaw), new T.Vector3(size * u * stretch, size * u, size * u)) })
  }
  lay(strew)
  const sets = Object.entries(strewing).map(([k, list]) => {
    const reach = { kerb: 78, flags: 88, quayEdge: 130, wharf: 130, tuft: 60, reeds: 105, bush: 110, vine: 120, salt: 140 }[k]
    const close = { reeds: 26, bush: 30, vine: 30, tuft: 60 }[k] ?? reach
    const make = (v, n) => {
      const m = new T.InstancedMesh(sliceOf(k, v), strewn, n)
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.receiveShadow = true
      m.frustumCulled = false
      m.count = 0
      m.visible = false
      root.add(m)
      return m
    }
    return { list, reach, close, paving: k === 'flags' || k === 'quayEdge' || k === 'wharf', near: make('near', Math.min(list.length, 600)), far: close < reach ? make('far', Math.min(list.length, 600)) : null }
  })

  const land = ground(root, town.depth)

  // ---- Lamps: a halo at each flame, and its light on the ground.
  const halos = [], pools = []
  for (const q of items)
    for (const [x, y, z, power, halo, pool] of models[q.k].lamps) {
      const v = new T.Vector3(x, y, z).divideScalar(models[q.k].u).applyMatrix4(q.matrix)
      if (halo) halos.push(v.x, v.y, v.z)
      if (pool && v.y < 7) pools.push([v.x, v.z, pool])
    }
  const glow = new T.CanvasTexture(glowPicture())
  glow.colorSpace = T.SRGBColorSpace
  const haloGeometry = new T.BufferGeometry()
  haloGeometry.setAttribute('position', new T.Float32BufferAttribute(halos, 3))
  const halo = new T.Points(haloGeometry, new T.PointsMaterial({ map: glow, size: 2.5, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
  const disc = new T.PlaneGeometry(2, 2)
  disc.rotateX(-Math.PI / 2)
  const poolMesh = new T.InstancedMesh(disc, new T.MeshBasicMaterial({ map: glow, color: 0xffb070, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -12 }), pools.length)
  pools.forEach(([x, z, r], i) => poolMesh.setMatrixAt(i, m4.makeScale(r * 1.5, 1, r * 1.5).setPosition(x, 0.075, z)))
  for (const o of [halo, poolMesh]) {
    o.frustumCulled = false
    o.visible = false
    o.renderOrder = 2
    root.add(o)
  }

  // ---- People, dogs, gulls.
  const figure = (id) => {
    const { u, near: [first, count] } = models[id],
      at = new Float32Array(count * 3),
      colour = new Uint8Array(count * 4)
    for (let i = 0; i < count; i++) {
      const j = town.index[first + i] * 4
      for (let k = 0; k < 3; k++) {
        at[i * 3 + k] = town.pos[j + k] * u
        colour[i * 4 + k] = Math.min(255, ((town.tint[j + k] >> 2) / 63) ** 2 * SHADE * 255)
      }
      colour[i * 4 + 3] = id === 'gull' ? 5 : 0
    }
    const g = new T.InstancedBufferGeometry(),
      b = new T.InterleavedBuffer(colour, 4)
    g.setAttribute('position', new T.BufferAttribute(at, 3))
    g.setAttribute('color', new T.InterleavedBufferAttribute(b, 3, 0, true))
    g.setAttribute('part', new T.InterleavedBufferAttribute(b, 1, 3, false))
    return g
  }
  const people = crowd(root, figure('gull'), [figure('sackLoad'), figure('jarLoad')])

  // ---- What is drawn near, what far.
  const dots = dotted.map((material) => {
    const m = new T.Mesh(sliceOf('sacks', 'near'), material)
    m.matrixAutoUpdate = false
    m.receiveShadow = true
    m.visible = false
    m.frustumCulled = false
    m.item = null
    root.add(m)
    return m
  })
  const lens = { x: 0, y: 1e9, z: 0, seen: false },
    frustum = new T.Frustum(),
    ball = new T.Sphere(),
    looked = new T.Vector3()
  let ticked = false,
    triangles = 0,
    eye = {}, // where the lens was at the last choice
    folk = 0, // triangles set aside for the people
    strewnTriangles = 0
  const set = (q, near) => {
    q.near = near
    batch.setGeometryIdAt(q.id, batch.ids[q.k + (near ? 'near' : 'far')])
    if (q.solo) q.solo.geometry = sliceOf(q.k, near ? 'near' : 'far')
    const twin = q.solo?.userData.twin
    if (twin) twin.geometry = q.solo.geometry
  }
  const sight = []
  function pick(snap) {
    sight.length = 0
    for (const q of items) {
      if (!q.shown) continue
      // (A little wider than the lens sees, for what comes in as it turns.)
      ball.center.copy(q.sphere.center)
      ball.radius = q.sphere.radius + 5
      if (!frustum.intersectsSphere(ball)) continue
      const d = Math.max(0, Math.hypot(q.x - lens.x, q.y + q.h / 2 - lens.y, q.z - lens.z) - q.r)
      if (q.gone) continue
      q.key = (d + 4) * (1 + q.triangles / 60000) * (WORTH.test(q.k) ? 0.6 : 1)
      sight.push(q)
    }
    folk = forCrowd(folk, people.triangles)
    let left = TRIANGLES - strewnTriangles - folk
    for (const q of sight) left -= (q.entry?.ghost ?? 1) < 0.999 ? (q.near ? q.triangles : q.spare) * 2 : q.spare // (a faded thing is drawn twice)
    for (const q of sight) q.extra = (q.triangles - q.spare) * ((q.entry?.ghost ?? 1) < 0.999 ? 2 : 1)
    // (Chosen afresh only when the lens is suddenly somewhere else: a scene of a film, or his arrival.)
    left = choose(sight, left, shared.now.value, !(Math.hypot(lens.x - eye.x, lens.y - eye.y, lens.z - eye.z) < 12))
    Object.assign(eye, lens)
    let going = CHANGING
    for (const m of dots) if (m.item && !m.up) going -= m.item.triangles
    for (const q of sight) {
      if (q.want === q.near) continue
      const busy = dots.find((m) => m.item === q)
      if (busy) continue
      const solid = !snap && (q.entry?.ghost ?? 1) >= 0.999, free = solid && dots.find((m) => !m.item)
      // (Eight at a time go over in dots. The others wait their turn; only a very big one goes back at once.)
      if (!solid || (!q.want && q.triangles > CHANGING)) {
        set(q, q.want)
        continue
      }
      if (!free || (!q.want && q.triangles > going)) continue
      if (!q.want) going -= q.triangles
      // The near version comes or goes in dots, over the distant one.
      free.item = q
      free.up = q.want
      free.mix = q.want ? 0 : 1
      free.geometry = sliceOf(q.k, 'near')
      free.matrix.copy(q.matrix)
      free.matrixWorldNeedsUpdate = true
      free.material.tint.forEach((c, i) => c.copy(q.tint[i]))
      free.material.share.value = free.mix
      free.visible = true
      if (!q.want) set(q, false)
    }
    triangles = TRIANGLES - left
  }
  const before = batch.onBeforeRender
  batch.onBeforeRender = function (renderer, scene, camera, ...rest) {
    if (camera.position.y < 1000) {
      Object.assign(lens, { x: camera.position.x, y: camera.position.y, z: camera.position.z, seen: true })
      frustum.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      camera.getWorldDirection(looked)
      if (!ticked) {
        // A cutscene or a first frame: nothing has chosen for this lens yet.
        pick(true)
        scatter()
        light()
      }
      ticked = false
    }
    before.call(this, renderer, scene, camera, ...rest)
  }
  let last = [0, 0, 0, 0]
  function scatter() {
    const now = [lens.x, lens.z, looked.x * 22, looked.z * 22]
    if (Math.hypot(...now.map((v, i) => v - last[i])) < 2.5) return
    last = now
    const l = Math.hypot(looked.x, looked.z) || 1,
      dx = looked.x / l,
      dz = looked.z / l,
      steep = looked.y < -0.75
    strewnTriangles = 0
    for (const s of sets) {
      let a = 0,
        b = 0
      for (const q of s.list) {
        const x = q.x - lens.x,
          z = q.z - lens.z,
          d = Math.hypot(x, z, lens.y)
        if (d > s.reach + lens.y * (s.paving ? 1 : 0.4)) continue
        // Behind him, or well to the side.
        if (!steep && d > 12) {
          const along = x * dx + z * dz
          if (along < -4 || Math.abs(x * dz - z * dx) > along * 1.35 + 14) continue
        }
        if (d < s.close || !s.far) a < s.near.instanceMatrix.count && s.near.setMatrixAt(a++, q.m)
        else b < s.far.instanceMatrix.count && s.far.setMatrixAt(b++, q.m)
      }
      strewnTriangles += (a * s.near.geometry.drawRange.count + b * (s.far?.geometry.drawRange.count || 0)) / 3
      for (const [m, n] of [[s.near, a], [s.far, b]]) {
        if (!m) continue
        m.count = n
        m.visible = n > 0
        m.instanceMatrix.needsUpdate = true
      }
    }
  }
  // How dark it is, from the sun itself (lighting.js): 0 by day, 1 from dusk on.
  let sun = null,
    lamp = -1
  function light() {
    sun ??= root.parent?.children.find((o) => o.isDirectionalLight)
    peopleLift.value = LIFT * Math.max(0, Math.min(1, (1.4 - (sun?.intensity ?? 2.47)) / 0.8)) // night only
    const v = Math.max(0, Math.min(1, (2.4 - (sun?.intensity ?? 2.47)) / 0.8))
    if (v === lamp) return
    lamp = v
    shared.lamplight.value.setRGB(...LAMP.map((c) => c * v))
    letters.material.emissive.setRGB(0.3 * v, 0.14 * v, 0.05 * v)
    halo.visible = poolMesh.visible = v > 0.02
  }
  light()

  // ---- Leaving: what view.js cannot see (the arrays' other views, the batch's own tables) goes with the batch.
  whole.addEventListener('dispose', function gone() {
    whole.removeEventListener('dispose', gone)
    peopleLift.value = 0
    for (const g of geometries) if (g !== whole) g.dispose()
    for (const t of [batch._matricesTexture, batch._indirectTexture]) t.dispose()
    looks.dispose()
    glow.dispose()
    land.dispose()
    if (shared.looks.value === looks) shared.looks.value = null
  })
  return {
    cut,
    actors: {},
    picks: [],
    sun: { x: CX - 6, z: 4 },
    find: (id) => {
      const q = named[id]
      return q && { ...q.o, get visible() { return q.shown }, set visible(v) { q.shown = v } }
    },
    get stats() {
      return { triangles, near: items.filter((q) => q.near).length, items: items.length, crowd: people.drawn, lamp }
    },
    update(p, t, dt, clearView) {
      shared.now.value = t
      land.update(t)
      light()
      if (halo.visible) {
        const flicker = 1 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7)
        halo.material.opacity = 0.85 * lamp * flicker
        poolMesh.material.opacity = 0.5 * lamp * (1 + 0.04 * Math.sin(t * 7.3))
      }
      if (lens.seen) {
        ticked = true
        pick(false)
        scatter()
      }
      for (const m of dots) {
        const q = m.item
        if (!q) continue
        m.mix = Math.max(0, Math.min(1, m.mix + (m.up ? dt : -dt) / 0.35))
        m.material.share.value = m.mix
        if (m.mix > 0 && m.mix < 1 && (q.entry?.ghost ?? 1) >= 0.999 && q.shown) continue
        if (m.up) set(q, true)
        m.item = null
        m.visible = false
      }
      for (const q of items) {
        // Small things are not worth their triangles far off, in the haze.
        q.gone = lens.seen && Math.hypot(q.x - lens.x, q.z - lens.z) > lens.y * 1.5 + 45 + q.r * (q.gone ? 21 : 23)
        const faded = q.entry && (q.entry.ghost ?? 1) < 0.999
        if (q.solo) q.solo.visible = faded && q.shown
        batch.setVisibleAt(q.id, q.shown && !faded && !q.gone)
      }
      people.update(p, t, dt, clearView)
    },
  }
}

// Where the small things go.
function lay(strew) {
  const turned = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]
  const inside = (q, x, z, pad) => {
    // Is the point on this street?
    for (let i = 0; i < q.at.length - 1; i++) {
      const [ax, az] = q.at[i], [bx, bz] = q.at[i + 1], ux = bx - ax, uz = bz - az, l = ux * ux + uz * uz,
        t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l))
      if (Math.hypot(x - ax - ux * t, z - az - uz * t) < q.w / 2 + pad) return true
    }
    return false
  }
  // Kerbs along the paved streets, but not across the mouths of others.
  for (const q of ROADS.filter((v) => v.paved))
    for (const s of [-1, 1])
      for (let i = 0; i < q.at.length - 1; i++) {
        const [ax, az] = q.at[i], [bx, bz] = q.at[i + 1], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, n = Math.max(1, Math.round(l / 2))
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) * l) / n, x = ax + dx * u - dz * s * (q.w / 2 + 0.1), z = az + dz * u + dx * s * (q.w / 2 + 0.1)
          if (STREETS.some((o) => o.name !== q.name && inside(o, x, z, 0.6)) || blocked(CX + x, z, -0.2) || (q.name === 'Quay Street' && s < 0)) continue
          if (Math.abs(x + 6) < 40 && Math.abs(z) < 6 && q.name === 'Decumanus') continue // the forum is one floor
          strew('kerb', CX + x, z, Math.atan2(-dz, dx), 1, 0, l / n / 2)
        }
      }
  // Flagstones: the quay, the forum, the way to the four temples.
  // (West of the crossing the landing is of timber: only the part before the stores is built in stone.)
  for (let x = -48; x < 184; x += 4) for (const z of [-109, -105]) strew('flags', CX + x, z, ((x * 7 + z) & 1) * Math.PI, 1, 0.01)
  for (let x = -42; x < 34; x += 4) for (const z of [-14.6, -10.6, -6.6, 6.6, 10.6]) if (Math.abs(x + 6) > 5.2) strew('flags', CX + x, z, ((x + z) & 1) * Math.PI, 1, 0.006)
  for (let z = -33; z < -7; z += 4) for (const x of [87.2, 91.2]) strew('flags', CX + x, z, ((z * 3 + x) & 1) * Math.PI, 1, 0.006)
  for (let x = -144; x < 184; x += 4) strew(x < -50 ? 'wharf' : 'quayEdge', CX + x, RIVER.bank, 0, 1, 0.03)
  // Vines in rows.
  for (const [x, z, yaw, w, d] of VINES)
    for (let r = 0; r < d / 2.9; r++)
      for (let i = 0; i < Math.floor(w / 6); i++) {
        const [u, v] = turned(-w / 2 + 3 + i * 6, -d / 2 + 1.4 + r * 2.9, yaw)
        strew('vine', CX + x + u, z + v, yaw)
      }
  // What salt is left from the summer, by the salt-worker's shed.
  for (const [x, z, r] of [[257, 31.6, 1.1], [259.6, 32.4, 0.9], [255, 33.6, 0.7]]) strew('salt', CX + x, z, x, r)
  // Reeds round the pools and along the river; tufts and low scrub where nobody walks.
  POOLS.forEach(([x, z, a, b, yaw], k) => {
    const n = Math.round((a + b) * 1.1)
    for (let i = 0; i < n; i++) {
      if (hash(k * 31 + i) < 0.28) continue
      const q = (i / n) * Math.PI * 2 + hash(i + k) * 0.2, r = 0.94 + hash(i * 3 + k) * 0.2, [u, v] = turned(Math.cos(q) * a * r, Math.sin(q) * b * r, yaw)
      strew('reeds', CX + x + u, z + v, hash(i) * 6, 0.8 + hash(i + 7 * k) * 0.6)
    }
  })
  SHORE.forEach(([x, z], i) => {
    if (x < 190 && !(x < -146 && x > -172 && z < -100)) return
    for (let j = 0; j < 3; j++) strew('reeds', CX + x + (hash(i * 5 + j) - 0.5) * 9, z + 0.3 + hash(i + j * 9) * 1.6, j * 2, 0.9 + hash(i * 2 + j) * 0.5, -0.25)
  })
  const wall = WALL.filter(Boolean)
  const town = (x, z) => {
    let on = false
    for (let i = 0, j = wall.length - 1; i < wall.length; j = i++) if (wall[i][1] > z !== wall[j][1] > z && x < ((wall[j][0] - wall[i][0]) * (z - wall[i][1])) / (wall[j][1] - wall[i][1]) + wall[i][0]) on = !on
    return on
  }
  for (let i = 0; i < 8000; i++) {
    const x = -205 + hash(i) * 490, z = -108 + hash(i + 0.37) * 400
    const s = shore(x, z)
    if (s < 4 || (s < 9 && x < -150) || onQuay(CX + x) && z < -88) continue
    if (STREETS.some((q) => inside(q, x, z, q.paved ? 1.2 : 0.3))) continue
    const dune = DUNES.some(([a, b, w, d]) => ((x - a) / w) ** 2 + ((z - b) / d) ** 2 < 1)
    if (blocked(CX + x, z, 0.2) && !dune) continue
    if (town(x, z) && (hash(i + 0.6) > 0.16 || (Math.abs(x + 4) < 42 && Math.abs(z) < 18) || (Math.abs(x - 89) < 6 && z > -36 && z < 0))) continue
    if (dune) {
      const [a, b, w, d, h] = DUNES.find(([a, b, w, d]) => ((x - a) / w) ** 2 + ((z - b) / d) ** 2 < 1)
      const k = Math.min(1, Math.hypot((x - a) / w, (z - b) / d) / 1.12)
      strew('tuft', CX + x, z, i, 1.1 + hash(i + 0.1) * 0.7, h * Math.cos((k * Math.PI) / 2) ** 1.6 - 0.12)
    } else if (s > 14 && hash(i + 0.8) < 0.24 && !town(x, z)) strew('bush', CX + x, z, i, 0.5 + hash(i + 0.2) * 0.5) // knee high: he walks through it
    else strew('tuft', CX + x, z, i, 0.6 + hash(i + 0.1) * 0.7)
  }
}
