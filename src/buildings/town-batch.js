// Draws hundreds of baked buildings in one call (22 Dec 2026). The way Ostia is drawn (ostia-view.js), for anywhere:
// every model has versions (town-mesh.js: far, mid, near) in one set of arrays; one BatchedMesh draws each thing in one of
// them, the nearest in sight in the finest, as far as the triangles go round. A thing that changes over is drawn for a
// third of a second in both versions through opposite halves of a pattern of dots, so nothing pops. A thing that fades
// (view.js ghost) leaves the batch and is drawn by meshes of its own on the same arrays. Follows the hills (landscape.js).
//   new Town({ root, kit, things, near: { most, reach }, mid: { reach }, triangles })
//   things: [{ x, y, z, r (a ball round it, y above the ground), parts: [{ k, x, z, yaw, sx, sy, sz }], tint: [walls, roofs, cloth] }]
//     town adds to each: `group` (what its fade is drawn in: the `g` of its entry in `cut`; made only when it fades, see Entry), `faded`, `hidden`
//   rigid: heights are true ones, not above the ground. A part's lean: metres up for each metre along it.
//   town.update(camera, now, dt, lamp): once a frame, just before it is drawn. town.fill('near', packed): that version is here.
// Once the fine versions lie on the graphics chip the page lets go of its own copy of them, which is nine tenths of it all. When the
// chip has lost them (the phone took the graphics away, or Rome was left) the town is drawn in what the page still has, and whoever
// owns it sends for the fine ones again, as at the start: town.wants() says so, once.
// Or only of what stands about him are the finer versions here at all: town.some(want, packed, finish), as he goes on (kit-view.js).
// They are few, and the page keeps its copy of them. (part: true, or it would ask for them before they are here.)
import * as T from 'three'
import { SHADE, GLOW, SWAY } from './town-mesh.js'
import { elevation } from '../map/geography.js'
import { Squares } from '../city/squares.js'
import { sight as slider } from '../graphics/detail.js' // (`sight` is something else here)
const LAMP = [1.75, 0.78, 0.27] // lamplight at dusk
const CHANGE = 0.35 // seconds
const ROW = 256 // instances to a line of the colours' picture (one line each ran past the tallest picture a phone can hold)
const FAR = 0, MID = 1, NEAR = 2, NAMES = ['far', 'mid', 'near']

// The game's flat, matt stone; colour, lamplight, tint and sway come packed with each corner.
class Stone extends T.MeshStandardMaterial {
  constructor(shared, tint) {
    super({ flatShading: true, roughness: 1, side: T.DoubleSide, forceSinglePass: true })
    this.shared = shared
    this.tint = tint || [0, 1, 2].map(() => new T.Color(1, 1, 1))
    this.share = { value: 1 }
  }
  copy(from) {
    super.copy(from)
    this.shared = from.shared
    this.tint = from.tint
    this.share = { value: 1 }
    this.defines = { ...from.defines }
    return this
  }
  customProgramCacheKey() {
    return 'town'
  }
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer) // the hills (landscape.js)
    Object.assign(shader.uniforms, this.shared, { tint: { value: this.tint }, share: this.share })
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
        if(low.a>.5){
          #ifdef USE_BATCHING
          int which=int(getIndirectIndex(gl_DrawID));
          vPaint.rgb*=texelFetch(looks,ivec2(which%${ROW}*4+int(low.a+.5)-1,which/${ROW}),0).rgb;
          #else
          vPaint.rgb*=tint[int(low.a+.5)-1];
          #endif
        }
        float sway=low.r+low.g*4.+low.b*16.;
        if(sway>.5){
          float unit=length(place[1].xyz);
          vec3 root=place[3].xyz;
          float a=position.x*unit*.9+root.x*.31+root.z*.17,s=sway/62.*${SWAY.toFixed(3)};
          transformed.x+=s*(sin(now*1.7+a)+.4*sin(now*3.9+a*2.3))/unit;
          transformed.z+=s*cos(now*1.3+a*1.1)/unit;
        }`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 lamplight;uniform float share;centroid varying vec4 vPaint;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        #ifdef DOTS
        float dots=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        if(share>0.?dots>=share:dots<-share)discard;
        #endif`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vPaint.rgb;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vPaint.rgb*lamplight*vPaint.a;')
  }
}
// The arrays are shared, so the batch is filled in by hand rather than through addGeometry.
class Batch extends T.BatchedMesh {
  constructor(geometry, n, models, material, boxOf) {
    super(n, 1, 1, material)
    this.geometry.dispose()
    this.geometry = geometry
    this._geometryInitialized = true
    this._maxVertexCount = geometry.attributes.position.count
    this._maxIndexCount = geometry.index.count
    this.sortObjects = false
    this.perObjectFrustumCulled = false // the town knows better: it counts the hills in
    this.frustumCulled = false
    this.ids = {}
    for (const id in models) {
      const box = boxOf(id), ball = box.getBoundingSphere(new T.Sphere())
      NAMES.forEach((v, i) => {
        const [start, count] = models[id][v]
        if (!i) this.ids[id] = this._geometryInfo.length
        this._geometryInfo.push({ vertexStart: 0, vertexCount: 1, reservedVertexCount: 1, indexStart: start, indexCount: count, reservedIndexCount: count, start, count, boundingBox: box, boundingSphere: ball, active: true })
      })
    }
    this._geometryCount = this._geometryInfo.length
  }
  // Shadows are cast by the distant versions, of everything.
  onBeforeShadow(...a) {
    const { sun, at, _instanceInfo: all } = this, was = (this.was ??= new Int32Array(all.length)) // (the shadows fall only round the sun's own spot)
    for (let i = 0; i < all.length; i++) {
      const q = all[i]
      was[i] = q.geometryIndex * 2 + (q.visible ? 1 : 0)
      q.geometryIndex -= q.geometryIndex % 3
      q.visible = !sun || (Math.abs(at[i * 2] - sun.x) < 330 && Math.abs(at[i * 2 + 1] - sun.z) < 380)
    }
    this._visibilityChanged = true
    super.onBeforeShadow(...a)
    for (let i = 0; i < all.length; i++) (all[i].geometryIndex = was[i] >> 1), (all[i].visible = (was[i] & 1) === 1)
    this._visibilityChanged = true
  }
}
let glowing = null
const glowMap = () => {
  if (glowing || typeof document === 'undefined') return glowing
  const el = document.createElement('canvas')
  el.width = el.height = 64
  const c = el.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,196,104,.9)')
  g.addColorStop(0.22, 'rgba(255,156,64,.36)')
  g.addColorStop(0.6, 'rgba(255,120,44,.08)')
  g.addColorStop(1, 'rgba(255,110,40,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  glowing = new T.CanvasTexture(el)
  glowing.colorSpace = T.SRGBColorSpace
  return glowing
}
// What view.js knows of a thing that can fade (an entry of its `cut`). There are twelve thousand, and few are ever come near: so what
// all have in common is held once, and the rest is made when it is first asked for.
export class Entry {
  constructor(k, name, box, boxes, things, town) {
    this.k = k
    this.name = name // of the group it fades in
    this.x = box.x
    this.z = box.z
    this.w = box.w
    this.d = box.d
    this.h = box.h
    this.yaw = box.yaw || 0
    this.boxes = boxes
    this.things = things // drawn by a town: () => it
    this.town = town
    this.group = this.look = null
    this.ghost = this.sight = undefined // (view.js)
  }
  get g() {
    if (!this.group) (this.group = new T.Group()).name = this.name
    return this.group
  }
  get mesh() { return (this.look ??= { material: { opacity: 1 } }) }
  wake() {
    const { g } = this, town = this.town()
    if (!g.parent) town.root.add(g)
    for (const o of this.things) (o.group = g), town.wake(o)
  }
}
Entry.prototype.shell = true
const towns = new Map() // by name
export const chipLost = () => { for (const t of towns.values()) t.lost = true }
const colours = new Map() // (they are only read)
const colour = (c) => {
  if (!colours.has(c)) colours.set(c, new T.Color(c))
  return colours.get(c)
}
const UP = new T.Vector3(0, 1, 0), turn = new T.Quaternion(), spot = new T.Vector3(), size = new T.Vector3()
export class Town {
  constructor({ root, kit, things, near = { most: 16, reach: 78 }, mid = { reach: 130 }, triangles = 200000, name = 'town', rigid = false, sights = false, dots = 30, part = false }) {
    Object.assign(this, { root, kit, things, rigid, sights, part, squares: new Squares(things), list: [], out: 400, near, mid, budget: triangles, ready: MID, slices: new Map(), lamp: -1, drawn: { triangles: 0, near: 0, mid: 0, far: 0, changing: 0 } })
    const { models } = kit
    this.base = kit.finest // the finest version that came with the start
    this.shared = { now: { value: 0 }, lamplight: { value: new T.Color(0, 0, 0) }, looks: { value: null } }
    this.hold()
    const whole = (this.whole = this.view(0, 0, new T.Box3(new T.Vector3(-1e5, -1e5, -1e5), new T.Vector3(1e5, 1e5, 1e5))))
    const m4 = new T.Matrix4()
    let n = 0
    for (const o of things) n += o.parts.length
    const batch = (this.batch = new Batch(whole, n, models, this.stone(), (id) => this.boxOf(id)))
    const looks = (this.shared.looks.value = new T.DataTexture(new Float32Array(Math.ceil(n / ROW) * ROW * 16), ROW * 4, Math.ceil(n / ROW), T.RGBAFormat, T.FloatType))
    for (const o of things)
      for (const p of o.parts) {
        p.id = batch.addInstance(batch.ids[p.k])
        batch.setMatrixAt(p.id, this.placed(p, m4))
        batch.setVisibleAt(p.id, false)
        o.tint.forEach((c, k) => colour(c).toArray(looks.image.data, p.id * 16 + k * 4))
      }
    batch.at = new Float32Array(n * 2)
    for (const o of things) for (const p of o.parts) (batch.at[p.id * 2] = o.x), (batch.at[p.id * 2 + 1] = o.z)
    looks.needsUpdate = true
    batch.castShadow = batch.receiveShadow = true
    // A shadow is cast from a little behind its faces, or they catch their own.
    batch.customDepthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 3.5, polygonOffsetUnits: 8 })
    if (rigid) batch.customDepthMaterial.defines = { RIGID_BODY: 1 }
    batch.name = name
    root.add(batch)
    // Meshes for what is changing over, one for each version of each part.
    this.dots = Array.from({ length: dots }, () => {
      const m = new T.Mesh(whole, this.stone())
      m.material.defines.DOTS = 1
      m.matrixAutoUpdate = false
      m.receiveShadow = true
      m.visible = m.frustumCulled = false
      root.add(m)
      return m
    })
    this.changing = []
    this.lamps()
    this.frustum = new T.Frustum()
    this.m4 = m4
    this.sight = []
    // Leaving Rome frees every mesh's copy on the phone (view.js freeTree); the views that hang on no mesh go with them.
    whole.addEventListener('dispose', () => {
      for (const g of this.slices.values()) g.dispose()
      if (!this.filling) this.lost = true
    })
    towns.set(name, this)
  }
  // rigid: the things' heights are true ones already, and the hills do not lift them.
  stone(tint) {
    const m = new Stone(this.shared, tint)
    if (this.rigid) m.defines = { ...m.defines, RIGID_BODY: 1 }
    return m
  }
  boxOf(id) {
    const { box: b, u } = this.kit.models[id]
    return new T.Box3(new T.Vector3(b[0] / u, b[1] / u, b[2] / u), new T.Vector3(b[3] / u, b[4] / u, b[5] / u))
  }
  // Where a part stands.
  placed(p, to = new T.Matrix4()) {
    const { u } = this.kit.models[p.k]
    to.compose(spot.set(p.x, p.y || 0, p.z), turn.setFromAxisAngle(UP, p.yaw || 0), size.set(p.sx * u, p.sy * u, p.sz * u))
    if (p.lean) to.elements[1] += p.lean * p.sx * u
    return to
  }
  // What is only needed of the things that are near: worked out when one comes in sight, and forgotten when it is left behind.
  //   cost: triangles in each version; ball: round it, where it stands; lift: how much the hills raise it
  know(o) {
    if (o.ball) return
    const { models } = this.kit
    o.colours = o.tint.map(colour)
    o.cost = NAMES.map((v) => o.parts.reduce((n, p) => n + models[p.k][v][1] / 3, 0))
    o.lift = this.rigid ? 0 : elevation(o.x, o.z)
    o.ball = new T.Sphere(new T.Vector3(o.x, o.y + o.lift, o.z), o.r + 1)
    this.finest(o)
    o.level ??= FAR
    o.want ??= FAR
  }
  // How fine it can be drawn with what is here (some(), below).
  finest(o) {
    if (this.part) o.best = o.parts.reduce((n, p) => Math.min(n, this.kit.level(p.k)), NEAR)
  }
  hold() {
    const { kit } = this
    this.attributes = { position: new T.BufferAttribute(kit.pos, 4, false), normal: new T.BufferAttribute(kit.normal, 4, true), paint: new T.BufferAttribute(kit.tint, 4, true) }
    this.index = new T.BufferAttribute(kit.index, 1)
  }
  // All four are on the chip: only the versions of the start stay here.
  slim() {
    const { kit, attributes: a, index } = this
    if (this.base === NEAR) return
    kit.only(NAMES[this.base])
    a.position.array = kit.pos
    a.normal.array = kit.normal
    a.paint.array = kit.tint
    index.array = kit.index
    this.thin = true
  }
  // Asked every frame before update(): has the chip lost what the page no longer has? Then it is to be sent for again.
  wants() {
    if (!this.lost) return false
    this.lost = false
    if (!this.thin) return false
    this.thin = false
    this.ready = MID
    for (const c of this.changing) {
      for (const [m] of c.meshes) m.visible = m.busy = false
      c.o.change = null
    }
    this.changing.length = 0
    for (const o of this.things) if (o.level > this.base) (o.want = Math.min(o.want, this.base)), this.set(o, this.base)
    this.swap()
    return true
  }
  // Other arrays: the old ones leave the graphics chip, and all views of them (above); each is made anew when it is next drawn.
  swap() {
    this.filling = true
    this.whole.dispose()
    this.filling = false
    this.hold()
    for (const g of [this.whole, ...this.slices.values()]) this.dress(g)
    this.batch._maxVertexCount = this.attributes.position.count
    this.batch._maxIndexCount = this.index.count
  }
  dress(g) {
    for (const k in this.attributes) g.setAttribute(k, this.attributes[k])
    g.setIndex(this.index)
  }
  view(first, count, box) {
    const g = new T.BufferGeometry()
    this.dress(g)
    g.setDrawRange(first, count)
    g.boundingBox = box
    g.boundingSphere = box.getBoundingSphere(new T.Sphere())
    g.computeBoundingBox = g.computeBoundingSphere = () => {} // (known, and the arrays hold everything else besides)
    return g
  }
  slice(k, level) {
    const id = k + level
    if (!this.slices.has(id)) {
      this.slices.set(id, this.view(...this.kit.models[k][NAMES[level]], this.boxOf(k)))
      this.slices.get(id).of = [k, level]
    }
    return this.slices.get(id)
  }
  fill(v, packed) {
    this.kit.fill(v, packed)
    if (this.index.array !== this.kit.index) { // (there is more room now: town-mesh.js)
      this.swap()
      let left = 4
      for (const a of [...Object.values(this.attributes), this.index]) a.onUpload(() => --left || this.slim())
    } else {
      for (const k in this.attributes) this.attributes[k].needsUpdate = true
      this.index.needsUpdate = true
    }
    this.ready = NEAR
  }
  // The finer versions of these models and of no others (town-mesh.js some). finish: what is still to be done to those that came.
  some(want, packed, finish) {
    finish?.(this.kit.some(want, packed))
    this.swap()
    const { models } = this.kit, { batch } = this
    for (const id in models) NAMES.forEach((v, i) => {
      const [start, count] = models[id][v], g = batch._geometryInfo[batch.ids[id] + i]
      g.indexStart = g.start = start
      g.indexCount = g.reservedIndexCount = g.count = count
    })
    batch._visibilityChanged = true
    for (const g of this.slices.values()) g.setDrawRange(...models[g.of[0]][NAMES[g.of[1]]])
    for (const o of this.things) if (o.ball) {
      o.ball = null
      this.know(o)
      if (o.level > o.best && !o.change) this.set(o, o.best)
    }
    this.ready = NEAR
  }
  // One like those below, never drawn as it is.
  alone() {
    const o = this.things[0], m = new T.Mesh(this.slice(o.parts[0].k, FAR), this.stone(o.tint.map(colour)))
    m.receiveShadow = true
    return m
  }
  // The meshes a thing fades with (view.js ghost): made the first time it does.
  wake(o) {
    if (o.solo) return
    this.know(o)
    o.group ??= new T.Group()
    o.solo = o.parts.map((p) => {
      const m = new T.Mesh(this.slice(p.k, o.level), this.stone(o.colours))
      m.matrixAutoUpdate = false
      this.placed(p, m.matrix)
      m.receiveShadow = true
      m.frustumCulled = false
      o.group.add(m)
      return m
    })
    o.group.updateMatrixWorld(true)
  }
  set(o, level) {
    o.level = level
    for (const p of o.parts) this.batch.setGeometryIdAt(p.id, this.batch.ids[p.k] + level)
    o.solo?.forEach((m, i) => {
      m.geometry = this.slice(o.parts[i].k, level)
      if (m.userData.twin) m.userData.twin.geometry = m.geometry
    })
  }
  leave(o) {
    o.seen = o.shown = false
    o.want = FAR
    if (!o.change) this.set(o, FAR)
    if (o.on) for (const p of o.parts) this.batch.setVisibleAt(p.id, false)
    o.on = false
    if (o.solo) for (const m of o.solo) m.visible = false
    o.ball = o.cost = o.colours = null
  }
  // Which version each thing in sight should have.
  choose(camera) {
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const { x, y, z } = camera.position, { sight } = this
    sight.length = 0
    let turn = (this.turn = ((this.turn || 0) + 1) % 6)
    const mid = this.mid.reach * slider.full, close = this.near.reach * slider.full, most = this.near.most * slider.most // (detail.js: the sliders)
    for (const o of this.list) {
      const d = Math.hypot(o.x - x, o.y + o.lift - y, o.z - z)
      o.away = Math.max(0, d - o.r * 0.7) * (o.small || 1) // (what is low is as small on the screen as a house much further off)
      o.seen = this.frustum.intersectsSphere(o.ball)
      // Wholly behind the walls of the forum the lens is in: its plainest version will do. What is held to be hidden, and in the
      // picture, is asked again every frame, so that it has its own version back while the wall still covers it; a sixth of the rest.
      const was = o.behind
      if (!this.behind || o.away >= mid * 1.2) o.behind = false
      else if ((was && o.seen) || ++turn % 6 === 0) o.behind = o.away > 25 && this.behind(o.x, o.z, o.ball.center.y + (o.height ? o.height / 2 : o.r) + 1, o.r)
      if (was && !o.behind) o.fresh = true
      if (o.behind) { o.want = FAR; continue }
      if (o.away < mid * 1.2) {
        o.key = o.away * (o.want === NEAR ? 0.88 : 1)
        // On the bigger map what is out of the picture takes no place from what is in it: it has its version the moment it comes in.
        if (o.seen || !this.sights) (o.key += o.seen ? 0 : 25), sight.push(o)
        else o.want = this.part ? Math.min(MID, o.best) : MID
      } else o.want = FAR
    }
    sight.sort((a, b) => a.key - b.key)
    let left = this.budget * slider.most, fine = 0
    for (const o of sight) {
      const best = this.part ? o.best : NEAR, twice = o.faded ? 2 : 1 // (a faded thing is drawn twice)
      let v = best && o.away < mid * (o.want ? 1.12 : 1) ? MID : FAR
      if (this.ready === NEAR && best === NEAR && fine < most && o.key < close && o.cost[NEAR] * twice < left) (v = NEAR), fine++
      o.want = v
      if (o.seen) left -= o.cost[v] * twice
    }
  }
  update(camera, now, dt, lamp = 0, still = false) {
    const { batch, dots, drawn } = this
    this.shared.now.value = now
    if (lamp !== this.lamp) this.light(lamp)
    // Only what is not lost in the haze is looked at (out: how far that is).
    const list = this.squares.near(camera.position.x, camera.position.z, this.out + 12)
    if (list !== this.list) {
      for (const o of this.list) o.here = false
      for (const o of list) (o.here = true), this.know(o)
      for (const o of this.list) if (!o.here) this.leave(o)
      this.list = list
    }
    this.choose(camera)
    // Changes under way.
    for (let i = this.changing.length - 1; i >= 0; i--) {
      const c = this.changing[i], { o } = c
      c.mix += dt / CHANGE
      if (c.mix < 1 && o.seen && !o.faded && !o.hidden) {
        for (const [m, sign] of c.meshes) m.material.share.value = sign > 0 ? Math.max(0.001, c.mix) : -c.mix
        continue
      }
      for (const [m] of c.meshes) (m.visible = false), (m.busy = false)
      o.change = null
      this.set(o, c.to)
      this.changing.splice(i, 1)
    }
    Object.assign(drawn, { triangles: 0, near: 0, mid: 0, far: 0, changing: this.changing.length })
    for (const o of this.list) {
      if (o.want !== o.level && !o.change) {
        const free = o.seen && o.shown && !o.behind && !o.fresh && !o.faded && !o.hidden && !still && o.away < 260 ? dots.filter((m) => !m.busy) : []
        if (free.length >= o.parts.length * 2 + (o.small ? dots.length / 2 : 0)) {
          const c = (o.change = { o, to: o.want, mix: 0.001, meshes: [] })
          o.parts.forEach((p, i) => {
            for (const [m, level, sign] of [[free[i * 2], o.want, 1], [free[i * 2 + 1], o.level, -1]]) {
              m.busy = m.visible = true
              m.geometry = this.slice(p.k, level)
              this.placed(p, m.matrix)
              m.matrixWorldNeedsUpdate = true
              m.material.tint.forEach((t, k) => t.copy(o.colours[k]))
              m.material.share.value = sign * c.mix
              c.meshes.push([m, sign])
            }
          })
          this.changing.push(c)
        } else this.set(o, o.want)
      }
      o.fresh = false
      const on = o.seen && !o.faded && !o.hidden && !o.change
      if (o.on !== on) for (const p of o.parts) batch.setVisibleAt(p.id, on)
      o.on = on
      o.shown = o.seen && !o.hidden
      if (o.solo) for (const m of o.solo) m.visible = o.faded && !o.hidden
      if (!o.shown) continue
      drawn.triangles += (o.cost[o.level] + (o.change ? o.cost[o.change.to] : 0)) * (o.faded ? 2 : 1)
      drawn[NAMES[o.level]]++
    }
  }
  // ---- Lamps: a halo at each flame, and its light on the ground.
  lamps() {
    const halos = [], pools = [], v = new T.Vector3(), at = new T.Matrix4(), { models } = this.kit
    for (const o of this.things)
      for (const p of o.parts) {
        if (models[p.k].lamps.length) this.placed(p, at)
        for (const [x, y, z, , halo, pool] of models[p.k].lamps) {
          v.set(x, y, z).divideScalar(models[p.k].u).applyMatrix4(at)
          if (this.rigid) v.y -= elevation(v.x, v.z) // (the halos are lifted)
          if (halo) halos.push(v.x, v.y, v.z)
          if (pool && v.y < 7) pools.push([v.x, v.z, pool])
        }
      }
    const map = glowMap()
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(halos, 3))
    this.halo = new T.Points(g, new T.PointsMaterial({ map, size: 2.5, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
    const disc = new T.PlaneGeometry(2, 2)
    disc.rotateX(-Math.PI / 2)
    this.pool = new T.InstancedMesh(disc, new T.MeshBasicMaterial({ map, color: 0xffb070, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -20 }), pools.length)
    pools.forEach(([x, z, r], i) => this.pool.setMatrixAt(i, new T.Matrix4().makeScale(r * 1.5, 1, r * 1.5).setPosition(x, 0.16, z)))
    for (const o of [this.halo, this.pool]) {
      o.frustumCulled = o.visible = false
      o.renderOrder = 2
      this.root.add(o)
    }
  }
  light(lamp) {
    this.lamp = lamp
    this.shared.lamplight.value.setRGB(...LAMP.map((c) => c * lamp))
    this.halo.visible = this.pool.visible = lamp > 0.02
    this.halo.material.opacity = 0.85 * lamp
    this.pool.material.opacity = 0.5 * lamp
  }
}
