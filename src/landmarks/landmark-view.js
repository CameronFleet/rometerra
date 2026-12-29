// Draws the three landmarks (landmarks.js). Each has a distant version, loaded with the city, and the full model, which
// is fetched once the game is running and Lucius (or the lens) comes near, and then kept. One is drawn at a time; for
// a third of a second, as one takes over, both are drawn through opposite halves of a fine dot pattern, so nothing pops.
// The shadow is always cast by the distant version: the city's shadows are drawn once, not every time he comes by.
import { modelOf } from '../streaming/packed.js'
import * as T from 'three'
import { landmarks, inside, boxes, SHADE, GLOW } from './landmarks.js'
import { far } from '../../models/landmark-far.js'
import { posts } from '../graphics/boom.js'
import { localTiles, atGate, sight, brim } from '../graphics/detail.js'
const fetchers = {
  portunus: () => modelOf('./landmark-near-portunus.js', 'model'),
  hercules: () => modelOf('./landmark-near-round.js', 'model'),
  records: () => modelOf('./landmark-near-tabularium.js', 'model'),
}
const drawn = { portunus: 'portunus', hercules: 'round', records: 'tabularium' }
export const four = (array, size, offset, normalized) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(array, 4), size, offset, normalized)
// The arrays tools/landmarks/bake.mjs packed, as a mesh's geometry. Every corner is on faces of one slope only.
export function unpack(m) {
  const text = atob(m.data),
    n = m.corners
  const pos = new Int16Array(n * 4),
    tint = new Uint8Array(n * 4),
    normal = new Int8Array(n * 4),
    index = new (n > 65535 ? Uint32Array : Uint16Array)(m.count)
  let o = 0
  for (let k = 0; k < 3; k++, o += 2 * n) for (let i = 0, v = 0; i < n; i++) pos[i * 4 + k] = v += text.charCodeAt(o + i) | (text.charCodeAt(o + n + i) << 8)
  for (let k = 0; k < 4; k++, o += n) for (let i = 0; i < n; i++) tint[i * 4 + k] = text.charCodeAt(o + i)
  for (let i = 0, top = -1; i < m.count; i++) {
    let back = 0,
      shift = 0,
      b
    do {
      b = text.charCodeAt(o++)
      back |= (b & 127) << shift
      shift += 7
    } while (b & 128)
    const v = top + 1 - back
    if (v > top) top = v
    index[i] = v
  }
  for (let i = 0; i < m.count; i += 3) {
    const a = index[i] * 4, b = index[i + 1] * 4, c = index[i + 2] * 4
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx,
      l = 127 / (Math.hypot(x, y, z) || 1)
    for (const k of [a, b, c]) (normal[k] = Math.round(x * l)), (normal[k + 1] = Math.round(y * l)), (normal[k + 2] = Math.round(z * l))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', four(pos, 3, 0, false))
  g.setAttribute('normal', four(normal, 3, 0, true))
  g.setAttribute('color', four(tint, 3, 0, true))
  g.setAttribute('glow', four(tint, 1, 3, true))
  g.setIndex(new T.BufferAttribute(index, 1))
  const side = [0, 1, 2].map((k) => [(m.low[k] - m.mid[k]) / m.unit, (m.high[k] - m.mid[k]) / m.unit])
  g.boundingBox = new T.Box3(new T.Vector3(...side.map((q) => q[0])), new T.Vector3(...side.map((q) => q[1])))
  g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere())
  return g
}
// The game's flat, matt stone, with the lamplight worked into the model showing as the light falls, and the dot pattern
// of the change-over (`share`: 1 all of it, 0 none; below 0, the other half of the dots).
// knobs.foot: its own ground. What stands high above that is in clearer air, so that a tall thing can be steered by.
const GROUNDLESS = { value: 1e5 }
// The building he is in stays standing: only what is between the lens and him opens, as wide as he needs and soft at the edge,
// in the same dot pattern (so what lies behind it, its own floor and far walls, is there to see). at: his chest as the lens sees
// it; up: which way is up for the lens. knobs.opens: 0 shut, 1 open; to 2, all that is close before the lens goes as well.
export const OPENING = { at: { value: new T.Vector3(0, 0, -1) }, up: { value: new T.Vector3(0, 1, 0) }, full: 1.7, edge: 3.1, feet: -1.15 }
const SHUT = { value: 0 }
export function openTo(lens, x, y, z) {
  OPENING.at.value.set(x, y, z).applyMatrix4(lens.matrixWorldInverse)
  OPENING.up.value.set(0, 1, 0).transformDirection(lens.matrixWorldInverse)
}
export class Stone extends T.MeshStandardMaterial {
  constructor(knobs) {
    super({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
    this.knobs = knobs
  }
  copy(from) {
    super.copy(from)
    this.knobs = from.knobs
    this.defines = { ...from.defines }
    return this
  }
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer) // the hills (landscape.js)
    shader.uniforms.lamplight = this.knobs.lamplight
    shader.uniforms.share = this.knobs.share
    shader.uniforms.foot = this.knobs.foot || GROUNDLESS
    shader.uniforms.gives = this.knobs.opens || SHUT
    shader.uniforms.himAt = OPENING.at
    shader.uniforms.upward = OPENING.up
    shader.uniforms.brim = brim
    // Colours are read inside the triangle, or thin slivers leave dark specks along edges.
    const within = (k) => T.ShaderChunk[k].replaceAll('varying ', 'centroid varying ')
    shader.vertexShader = shader.vertexShader
      .replace('#include <color_pars_vertex>', within('color_pars_vertex') + '\nattribute float glow;\ncentroid varying float vGlow;\nuniform float foot;\nvarying float vAbove;')
      .replace('#include <color_vertex>', `#include <color_vertex>\nvColor.rgb*=vColor.rgb*${SHADE.toFixed(3)};\nvGlow=glow*glow*${GLOW.toFixed(3)};`)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvAbove=survey.y-foot;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_pars_fragment>', within('color_pars_fragment') + '\nuniform vec3 lamplight;\nuniform float share;\nuniform float gives;\nuniform vec3 himAt;\nuniform vec3 upward;\nuniform float brim;\ncentroid varying float vGlow;\nvarying float vAbove;')
      .replace('#include <fog_fragment>', T.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix(', 'fogFactor*=1.-.6*smoothstep(9.,21.,vAbove);\n\tfogFactor=max(fogFactor,brim*smoothstep(.75*fogFar,fogFar,vFogDepth));\n\tgl_FragColor.rgb = mix('))
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if(abs(share)<1.){
          float dots=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          if(share>=0.?dots>=share:dots<-share)discard;
        }
        if(gives>0.){
          float way=vViewPosition.z/-himAt.z;
          vec3 seen=-vViewPosition;
          if(way<1.&&dot(seen-himAt,upward)>${OPENING.feet.toFixed(2)}){
            float off=length(seen.xy/max(way,.001)-himAt.xy),before=length(seen-himAt);
            float gone=min(gives,1.)*(1.-smoothstep(${OPENING.full.toFixed(2)},${OPENING.edge.toFixed(2)},off))*smoothstep(.5,1.2,before);
            gone=max(gone,clamp(gives-1.,0.,1.)*(1.-smoothstep(.3,.5,way)));
            if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<gone)discard;
          }
        }`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*lamplight*vGlow;')
  }
}
export const LAMP = [1.75, 0.78, 0.27] // lamplight at dusk
const canvas = (w, h, draw) => {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const c = el.getContext('2d')
  draw(c)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  return { map, c }
}
let glowMap
export const haloMap = () =>
  (glowMap ??= canvas(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,190,95,.85)')
    g.addColorStop(0.25, 'rgba(255,150,60,.34)')
    g.addColorStop(1, 'rgba(255,110,40,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }).map)
// Catulus's inscription over the Tabularium's door.
function lettering(c) {
  c.fillStyle = '#fbecca'
  c.fillRect(0, 0, 1024, 226)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#a3261d'
  // As recorded, CIL I² 737 (VI 1314).
  ;[['Q · LVTATIVS · Q · F · Q · N · CATVLVS · COS', 42], ['SVBSTRVCTIONEM · ET · TABVLARIVM', 46], ['DE · S · S · FACIVNDVM · COERAVIT', 44], ['EIDEMQVE · PROBAVIT', 42]].forEach(([t, s], i) => {
    c.font = `600 ${s}px Cinzel, Georgia, serif`
    c.fillText(t, 512, 36 + i * 52, 980)
  })
}
// Boxes for the street camera (boom.js solids).
const columns = new WeakMap()
const columnsOf = (list) => columns.get(list) || (columns.set(list, posts(list)), columns.get(list))
export const cameraBoxes = (o, ref) =>
  (o.boxes || boxes[o.id]).map(([u, v, w, d, from, to, turn = 0], i, list) => ({
    post: columnsOf(list)[i],
    x: o.x + (u * o.c + v * o.s) * o.scale,
    z: o.z + (v * o.c - u * o.s) * o.scale,
    w: w * o.scale,
    d: d * o.scale,
    yaw: o.yaw + turn,
    base: o.base ?? 0,
    up: from * o.scale,
    h: to * o.scale,
    thin: w < 1,
    ref,
  }))
const all = []
export function buildLandmarks(scene, cut, picks, spot) {
  all.length = 0
  for (const o of landmarks) {
    const g = new T.Group()
    g.position.set(o.x, o.base ?? 0, o.z)
    g.rotation.y = o.yaw
    g.name = o.id
    scene.add(g)
    const lamplight = { value: new T.Color(0, 0, 0) }
    const opens = { value: 0 }
    const part = (packed) => {
      const share = { value: 1 },
        m = new T.Mesh(unpack(packed), new Stone({ lamplight, share, opens }))
      if (o.base !== undefined) m.material.defines.RIGID_BODY = 1
      m.scale.setScalar(packed.unit * o.scale)
      m.position.fromArray(packed.mid).multiplyScalar(o.scale)
      m.receiveShadow = true
      m.name = o.id
      m.userData.landmark = o
      m.userData.share = share
      g.add(m)
      return m
    }
    const low = part(far[drawn[o.id]])
    low.castShadow = true
    if (o.base !== undefined) {
      low.customDepthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide })
      low.customDepthMaterial.defines = { RIGID_BODY: 1 }
    }
    picks.push(low)
    const across = Math.abs(o.c), along = Math.abs(o.s)
    const entry = {
      opens, g, mesh: low, k: o.id, landmark: o, x: o.x, z: o.z,
      w: (o.w * across + o.d * along) * o.scale,
      d: (o.d * across + o.w * along) * o.scale,
      h: o.h * o.scale,
      shade: spot(scene, o.x, o.z, 99, 99),
    }
    cut.push(entry)
    low.fades = entry
    all.push({ o, entry, g, low, high: null, part, lamplight, mix: 0, asked: false, halo: null, sign: null })
  }
}
const panel = (o) => {
  const { map, c } = canvas(1024, 226, lettering)
  map.anisotropy = 8
  const m = new T.Mesh(new T.PlaneGeometry(...o.panel.slice(3)), new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0, roughness: 1 }))
  m.material.defines.RIGID_BODY = 1
  m.receiveShadow = true
  return { m, map, c }
}
// The full model has arrived.
function dress(q, packed) {
  q.high = q.part(packed)
  q.high.visible = false
  const { o } = q
  if (!o.panel) return
  const [x, y, z] = o.panel, { m, map, c } = panel(o)
  m.scale.setScalar(o.scale)
  m.position.set(x, y, z + 0.03).multiplyScalar(o.scale)
  m.receiveShadow = true
  m.visible = false
  q.g.add((q.sign = m))
  document.fonts?.load('600 60px Cinzel').then(() => {
    lettering(c)
    map.needsUpdate = true
  }, () => {})
}
const glows = (geo, o) => {
  const m = new T.PointsMaterial({ map: haloMap(), size: o.haloSize, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })
  if (o.base !== undefined) m.defines = { RIGID_BODY: 1 }
  return new T.Points(geo, m)
}
function light(q, lamp) {
  if (q.lamp === lamp) return
  q.lamp = lamp
  q.lamplight.value.setRGB(...LAMP.map((v) => v * lamp))
  q.sign?.material.emissive.setRGB(0.3 * lamp, 0.13 * lamp, 0.05 * lamp)
  if (lamp > 0 && !q.halo) {
    const { o } = q,
      geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(o.halos.flat(), 3))
    q.halo = glows(geo, o)
    q.halo.scale.setScalar(o.scale)
    q.g.add(q.halo)
  }
  if (q.halo) {
    q.halo.visible = lamp > 0.02
    q.glow = lamp
  }
}
let busy = false
// What is not in the scene until it is wanted, for ready.js: [mesh, does its building fade with it].
export function landmarkKinds() {
  const q = all.find((q) => !q.halo), s = all.find((q) => q.o.panel && !q.sign), geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3))
  const sign = s && panel(s.o).m
  if (sign) sign.material.userData.passing = true
  return [...(q ? [[glows(geo, q.o), false]] : []), ...(s ? [[sign, true]] : [])]
}
// Once a frame: which version of each is drawn, and its lamps. eye: the lens; lamp: 0 by day to 1 at dusk
// (lighting.js); still: change over at once.
export function updateLandmarks(eye, dt, lamp = 0, still = false) {
  for (const q of all) {
    const { o } = q
    const near = o.near * sight.full, gone = Math.max(420, near * 1.12 + 40)
    const [u, v] = inside(o, eye.x, eye.z)
    const away = Math.hypot(Math.max(0, Math.abs(u) - o.w / 2) * o.scale, Math.max(0, Math.abs(v) - o.d / 2) * o.scale, Math.max(0, eye.y - (o.base ?? 0) - o.h * o.scale))
    // Sent for well before it is wanted, one at a time, never before the game's first frames (this runs in them).
    if (!atGate() && !q.asked && !busy && away < (localTiles ? 105 : near + 70)) {
      q.asked = busy = true
      setTimeout(() =>
        fetchers[o.id]()
          .then((m) => {
            const packed = m.take()
            if (packed) dress(q, packed)
          })
          .catch(() => {}) // no connection: the distant version stays, and coming back asks again
          .finally(() => {
            busy = false
            if (!q.high) setTimeout(() => (q.asked = false), 20000)
            q.lamp = undefined
          }), 400)
    }
    const want = q.high && away < near * (q.want ? 1.12 : 1) ? 1 : 0
    q.want = want
    const faded = (q.entry.ghost ?? 1) < 0.999
    if (q.mix !== want) q.mix = still || faded || away > 250 ? want : want ? Math.min(1, q.mix + dt / 0.35) : Math.max(0, q.mix - dt / 0.35)
    q.low.visible = q.mix < 1
    q.low.userData.share.value = q.mix > 0 ? -q.mix : 1
    if (q.high) {
      q.high.visible = q.mix > 0
      q.high.userData.share.value = q.mix
      if (q.sign) q.sign.visible = q.mix > 0.5
      if (away > gone && !q.freed) q.high.geometry.dispose() // the phone's copy; the arrays stay
      q.freed = away > gone
    }
    light(q, lamp)
    if (q.halo && lamp) q.halo.material.opacity = q.glow * (q.entry.ghost ?? 1)
  }
}
// While the city's shadows are drawn, the distant versions stand for all three.
export function castLandmarks(on) {
  for (const q of all) {
    if (on) (q.was = q.low.visible), (q.low.visible = true)
    else q.low.visible = q.was
  }
}
export const landmarkState = () => all.map((q) => ({ id: q.o.id, near: !!q.high, mix: q.mix, lamp: q.lamp, triangles: ((q.high && q.mix ? q.high : q.low).geometry.index.count / 3) | 0 }))
