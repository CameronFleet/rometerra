// The first picture of the city, made ready in small portions. All at once it is a stop of half a second and more: everything
// that throws a shadow or stands in sight goes to the graphics card, and thirty shaders are built, in one frame.
//   1. asks for the shaders, the shadow's too: the browser builds them on the side while the rest goes on
//   2. sends the shapes, a few at a time, each drawn once as nothing at all: no corner of it lands on the one pixel there is
// Nothing in the city is moved or changed for that. What it leaves out is sent with the first picture, as before.
import * as T from 'three'
import { kindOf } from '../ui/ready.js'
export const PORTION = 192 * 1024 // bytes to a step; whoever runs the steps stops when his time is up (turns.js)
export const weigh = (g) => {
  let n = g.index?.array?.byteLength || 0
  for (const k in g.attributes) n += (g.attributes[k].data?.array || g.attributes[k].array)?.byteLength || 0
  return n
}
const drawn = (o) => (o.isMesh || o.isLine || o.isPoints) && o.geometry && o.material
// Its own ways of being drawn are left to the real picture.
const plain = (o) => Object.hasOwn(o, 'onAfterRender') || (Object.hasOwn(o, 'onBeforeRender') && !o.isBatchedMesh) || Array.isArray(o.material) ? false : !o.isSkinnedMesh
// What the first picture needs: whatever the sun's box takes in, and what is within `sight` of a place. The nearest first.
export function wanted(root, { sun, at, sight }) {
  const list = [], ball = new T.Sphere()
  const see = (o) => {
    if (!o.visible) return
    if (drawn(o) && plain(o) && [o.material].flat().some((m) => m.visible)) {
      let away = 0, near = true, lit = o.castShadow
      if (o.frustumCulled) {
        const s = o.boundingSphere !== undefined ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere))
        ball.copy(s).applyMatrix4(o.matrixWorld)
        away = Math.hypot(ball.center.x - at.x, ball.center.z - at.z) - ball.radius
        near = away < sight
        lit &&= sun.intersectsSphere(ball)
      }
      if (near || lit) list.push({ o, away })
    }
    for (const c of o.children) see(c)
  }
  see(root)
  return list.sort((a, b) => a.away - b.away)
}
// What three.js draws its shadow with (WebGLShadowMap getDepthMaterial): asked for late, that one alone holds the picture up for a
// tenth of a second. A copy of the same kind brings the very same shader.
const turned = { [T.FrontSide]: T.BackSide, [T.BackSide]: T.FrontSide, [T.DoubleSide]: T.DoubleSide }
export function shadowOf(o) {
  const m = o.material, q = (o.customDepthMaterial || new T.MeshDepthMaterial()).clone()
  if (o.customDepthMaterial?.defines) q.defines = { ...o.customDepthMaterial.defines } // (three's own copy forgets them)
  q.onBeforeCompile = o.customDepthMaterial?.onBeforeCompile || q.onBeforeCompile
  if (o.customDepthMaterial) q.customProgramCacheKey = () => o.customDepthMaterial.customProgramCacheKey()
  for (const k of ['alphaMap', 'map', 'alphaTest', 'wireframe']) if (m[k] !== undefined) q[k] = m[k]
  q.side = m.shadowSide ?? turned[m.side]
  return q
}
// shaders: the steps that ask for all the others (ready.js). tell(k): how much of it is done, 0 to 1.
export function* firstLook({ renderer, scene, camera, list, shaders = [], tell = () => {} }) {
  if (renderer.getContext().isContextLost()) return
  const kinds = new Set()
  tell(0)
  yield* shaders
  tell(0.4)
  const dot = new T.WebGLRenderTarget(1, 1, { depthBuffer: false }), dark = []
  for (const { o } of list) {
    if (!o.castShadow) continue
    const m = shadowOf(o), k = 'shadow ' + kindOf(o, m)
    if (kinds.has(k)) { m.dispose(); continue }
    kinds.add(k)
    dark.push(m)
    const was = renderer.getRenderTarget(), { fog } = scene
    renderer.setRenderTarget(dot) // (a shadow isn't drawn to the screen either, and has no fog: else it would be another shader)
    scene.fog = null
    try { renderer.compile(only([Object.create(o, { material: { value: m } })]), camera, scene) } finally { renderer.setRenderTarget(was), (scene.fog = fog) }
    yield 'pause'
  }
  const blank = new T.RawShaderMaterial({ vertexShader: 'void main(){gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'precision lowp float;void main(){gl_FragColor=vec4(0.);}', depthTest: false, depthWrite: false })
  const sent = new Set()
  let n = 0
  tell(0.5)
  let few = [], bytes = 0
  const send = () => {
    const was = renderer.getRenderTarget(), all = few.map((o) => o.frustumCulled), page = only(few)
    page.overrideMaterial = blank
    for (const o of few) o.frustumCulled = false
    try {
      renderer.setRenderTarget(dot)
      renderer.render(page, camera)
    } finally {
      few.forEach((o, i) => (o.frustumCulled = all[i]))
      renderer.setRenderTarget(was)
      few = []
      bytes = 0
    }
  }
  try {
    for (const { o } of list) {
      n++
      if (sent.has(o.geometry)) continue
      sent.add(o.geometry)
      few.push(o)
      bytes += weigh(o.geometry)
      if (bytes < PORTION && few.length < 12) continue
      send()
      tell(0.5 + (0.5 * n) / list.length)
      yield 'pause'
    }
    if (few.length) send()
  } finally {
    dot.dispose()
    blank.dispose()
    firstLook.dark = dark // (let go once the city has its own: a shader nobody holds is thrown away)
  }
}
// Until the browser has built what was asked for; the page is drawn meanwhile. Two seconds at most: then the picture waits, as before.
export async function shadersBuilt(renderer, most = 2000) {
  const until = performance.now() + most
  while (performance.now() < until && !renderer.getContext().isContextLost() && renderer.info.programs.some((q) => !q.isReady())) await new Promise((r) => setTimeout(r, 12))
}
export function letGo() {
  for (const m of firstLook.dark || []) m.dispose()
  firstLook.dark = null
}
// A page that names a few things of the city without taking them out of it.
function only(few) {
  const page = new T.Scene()
  page.matrixWorldAutoUpdate = false
  page.children = few.map((o) => (o.children.length ? alone(o) : o))
  return page
}
// (The same thing, without what hangs from it.)
const alone = (o) => Object.create(o, { children: { value: [] } })
