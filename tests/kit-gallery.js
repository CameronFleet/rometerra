// A test page, never in a release: the nine types on daylight sand. tests/kit-shots.js takes its pictures.
// Open it by hand (tests/kit-gallery.html on any plain file server) and they turn.
import * as T from 'three'
import { person } from '../art.js'
import { animate, strikePose } from '../animation.js'
import { netStage } from '../bout-net-view.js'
import { TYPES, baseKit, dressAs, undress } from '../gladiator-kit.js'

const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
document.body.append(R.domElement)
R.outputColorSpace = T.SRGBColorSpace
R.shadowMap.enabled = true
R.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene()
scene.background = new T.Color(0xf0dcae)
scene.add(new T.HemisphereLight(0xcfe4ff, 0xf6c8a6, 1.28))
const sun = new T.DirectionalLight(0xfff0d4, 2.95)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 })
sun.shadow.normalBias = 0.03
scene.add(sun, sun.target)
const sand = new T.Mesh(new T.CircleGeometry(60, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe3bd7c, roughness: 1 }))
sand.receiveShadow = true
scene.add(sand)
const cam = new T.PerspectiveCamera(30, 1, 0.1, 200)
const men = []
const calm = () => true
function clear() {
  for (const a of men) undress(a), a.net?.free(), a.g.removeFromParent(), a.g.traverse((m) => m.geometry?.dispose())
  men.length = 0
}
// one man: { type, who, x, z, yaw, pose, ...options of dressAs }
function add({ type, who = 'arena', x = 0, z = 0, yaw = 0, pose = 'guard', t = 1, ...o }) {
  const a = person(who, false, type ? baseKit(type) : {}, true)
  if (type) dressAs(a, type, o)
  a.g.position.set(x, 0, z)
  a.g.rotation.y = yaw
  a.g.traverse((m) => m.isMesh && ((m.castShadow = true), (m.receiveShadow = true), (m.frustumCulled = false)))
  a.g.updateMatrix = T.Object3D.prototype.updateMatrix // (no hills here)
  scene.add(a.g)
  if (type === 'retiarius' && o.net !== false) { a.net = netStage({ parent: scene, ground: () => 0, still: calm }); a.net.hold(a); for (let i = 0; i < 8; i++) a.net.frame(0.01, { x: 0, z: 90 }) }
  men.push(a)
  set(a, pose, t)
  return a
}
function set(a, pose, t = 1) {
  const go = (n, walk, guard) => { for (let i = 0; i < n; i++) animate(a, t + i / 60, 1 / 60, walk, false, guard) }
  if (pose === 'walk' || pose === 'run') { const v = pose === 'run' ? 7 : 2.8, { x, z } = a.g.position, y = a.g.rotation.y, n = 40 + Math.round(t * 10); for (let i = 0; i < n; i++) (a.g.position.x += (Math.sin(y) * v) / 60), (a.g.position.z += (Math.cos(y) * v) / 60), animate(a, i / 60, 1 / 60, true); a.g.position.set(x, 0, z) }
  else if (pose === 'strike' || pose === 'slash' || pose === 'bash') {
    go(30, false, true)
    a.count = pose === 'strike' ? 0 : pose === 'slash' ? 1 : 2
    const b = { g: new T.Group() }
    b.g.position.copy(a.g.position).add(new T.Vector3(Math.sin(a.g.rotation.y), 0, Math.cos(a.g.rotation.y)).multiplyScalar(1.8))
    b.g.updateMatrixWorld()
    strikePose(a, b, 3)
    go(Math.round(t * 60), false, true)
  } else if (pose === 'block') go(20, false, true), (a.blocked = true), (a.impact = -0.1), go(7, false, true)
  else if (pose === 'salute') a.pose = (r) => { r.limbs[0].rotation.set(-2.75, 0, -0.95, 'YXZ'); r.joints[0].rotation.x = -0.12; r.body.rotation.y += 0.35; r.head.rotation.x = -0.35 }, go(20)
  else go(30, false, pose === 'guard')
  a.g.updateMatrixWorld(true)
}
function shoot({ w, h, eye, at, fov = 30, sunAt = [-5, 9, 7], ratio = 1, dark = false }) {
  R.setPixelRatio(ratio)
  R.setSize(w, h)
  cam.aspect = w / h
  cam.fov = fov
  cam.position.set(...eye)
  cam.lookAt(...at)
  cam.updateProjectionMatrix()
  sun.position.set(at[0] + sunAt[0], sunAt[1], at[2] + sunAt[2])
  sun.target.position.set(at[0], 0, at[2])
  sun.target.updateMatrixWorld()
  scene.overrideMaterial = dark ? new T.MeshBasicMaterial({ color: 0x1b120e, side: T.DoubleSide }) : null
  sand.visible = !dark
  R.shadowMap.enabled = !dark
  R.render(scene, cam)
  return R.info.render.calls
}
function cost(a) {
  let draws = 0, tris = 0
  a.g.traverseVisible((m) => m.isMesh && !m.userData.kept && (draws++, (tris += (m.geometry.index || m.geometry.attributes.position).count / 3)))
  return { draws, tris: Math.round(tris) }
}
window.kit = { T, TYPES, add, set, clear, shoot, cost, men, info: R.info }
if (!new URLSearchParams(location.search).has('hold')) {
  Object.keys(TYPES).forEach((type, i) => { for (const k of [0, 1, 2]) add({ type, x: (i - 4) * 2.4, z: -k * 3.4, yaw: [0, 0.75, Math.PI][k], pose: 'guard' }) })
  let last = 0
  R.setAnimationLoop((ms) => {
    const dt = Math.min(0.05, (ms - last) / 1000)
    last = ms
    for (const a of men) a.g.rotation.y += dt * 0.5, animate(a, ms / 1000, dt, false, false, true)
    shoot({ w: innerWidth, h: innerHeight, eye: [0, 7, 26], at: [0, 1, -3], fov: innerWidth > innerHeight ? 26 : 50 })
  })
}
document.title = 'ready'
