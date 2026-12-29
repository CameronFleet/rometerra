// One figure on a stand: drag to turn, pinch to come nearer; its animations play, pause and slow down.
import * as T from './vendor/three.js'
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer }
export const canvas = document.createElement('canvas')
canvas.className = 'turn'; canvas.setAttribute('aria-label', 'Figure in 3D. Drag to turn, pinch to zoom.'); canvas.setAttribute('role', 'img')
let renderer = null, scene, camera, sun, floor, stuff = null, clip = null, t = 0, last = 0, speed = 1, playing = true, busy = false, shown = false
let yaw = 0.5, pitch = 0.16, near = 1, drift = true, size = 1, middle = new T.Vector3(), wide = 0, high = 0
const mist = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide, transparent: true, opacity: 0.55, depthWrite: true })
const calm = matchMedia('(prefers-reduced-motion: reduce)'), material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, side: T.DoubleSide })
const a = new T.Quaternion(), b = new T.Quaternion(), p = new T.Vector3(), q = new T.Vector3()
function begin() {
  if (renderer) return
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap
  scene = new T.Scene(); camera = new T.PerspectiveCamera(28, 1, 0.05, 900)
  sun = new T.DirectionalLight(0xfff0d8, 2.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02
  scene.add(new T.HemisphereLight(0xe8eeff, 0xa08060, 1.7), sun, sun.target)
  floor = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshStandardMaterial({ color: 0xc9a877, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor)
  let old = null, gap = 0
  const fingers = new Map()
  canvas.addEventListener('pointerdown', (e) => { fingers.set(e.pointerId, [e.clientX, e.clientY]); drift = false; try { canvas.setPointerCapture(e.pointerId) } catch {} old = null })
  canvas.addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId); if (!was) return
    if (fingers.size === 1) { yaw -= (e.clientX - was[0]) * 0.011; pitch = Math.max(-0.1, Math.min(1.35, pitch + (e.clientY - was[1]) * 0.007)) }
    fingers.set(e.pointerId, [e.clientX, e.clientY])
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (old) near = Math.max(0.35, Math.min(2, near * (gap / g))); gap = g; old = true }
    wake()
  })
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { fingers.delete(e.pointerId); old = null })
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); near = Math.max(0.35, Math.min(2, near * Math.exp(e.deltaY * 0.0015))); wake() }, { passive: false })
  new ResizeObserver(() => wake()).observe(canvas)
}
function build(f, ghost) {
  const pos = new Int16Array(bytes(f.pos)), col = new Uint8Array(bytes(f.col)), idx = new (f.wide ? Uint32Array : Uint16Array)(bytes(f.idx)), P = new Float32Array(pos.length), nodes = [], byName = {}
  for (let i = 0; i < pos.length; i++) P[i] = pos[i] * f.unit
  const position = new T.BufferAttribute(P, 3), colour = new T.BufferAttribute(col, 3, true)
  f.nodes.forEach((n) => {
    const o = new T.Group(); o.position.fromArray(n.t); o.quaternion.fromArray(n.r); if (n.s) o.scale.fromArray(n.s)
    if (n.g) { const g = new T.BufferGeometry(); g.setAttribute('position', position); g.setAttribute('color', colour); const own = idx.slice(n.g[0], n.g[0] + n.g[1]); g.setIndex(new T.BufferAttribute(own, 1)); g.boundingBox = new T.Box3(); for (let i = 0; i < own.length; i++) g.boundingBox.expandByPoint(p.fromArray(P, own[i] * 3)); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere()); const m = new T.Mesh(g, ghost ? mist : material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m) }
    ;(n.p >= 0 ? nodes[n.p] : { add() {} }).add(o); nodes.push(o); byName[n.n] = o
    o.userData.rest = [o.position.clone(), o.quaternion.clone(), !n.off]; o.visible = !n.off
  })
  return { root: nodes[0], byName, box: f.box, nodes }
}
function drop() { if (!stuff) return; scene.remove(stuff.root); stuff.root.traverse((m) => m.geometry?.dispose()); stuff = null }
// f: a figure (see tools/catalog/bake.mjs), c: a clip or null.
export function show(f, c = null, { angle, still = false, ghost = false } = {}) {
  begin(); drop(); stuff = build(f, ghost); scene.add(stuff.root)
  yaw = angle ?? 0.45; pitch = 0.16; near = 1; drift = !still && !calm.matches; shown = true
  move(c)
}
function frameUp([x, y, z, X, Y, Z]) {
  middle.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2); high = Y - y; wide = Math.max(X - x, Z - z); size = Math.max(high, wide * 0.9, 0.2)
  floor.position.set(middle.x, y - 0.002 * size, middle.z); floor.scale.setScalar(Math.max(size * 0.62, wide * 0.72))
  const s = size * 1.2; sun.position.set(middle.x + s, middle.y + s * 1.9, middle.z + s * 1.3); sun.target.position.copy(middle)
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.01, far: s * 6 }); sun.shadow.camera.updateProjectionMatrix()
}
export function move(c) {
  if (!stuff) return
  for (const o of stuff.nodes) { o.position.copy(o.userData.rest[0]); o.quaternion.copy(o.userData.rest[1]); o.visible = o.userData.rest[2] }
  clip = c && { ...c, T: new Int16Array(bytes(c.t)), R: new Int16Array(bytes(c.r)), on: c.nodes.map((n) => stuff.byName[n]), gone: Object.fromEntries(Object.entries(c.hide || {}).map(([k, v]) => [k, new Set(v)])) }
  if (clip) for (const o of clip.on) if (o) o.visible = true // (pose() hides what is out of sight just then)
  // room for all it does, not only for how it starts
  const all = new T.Box3(new T.Vector3(...stuff.box.slice(0, 3)), new T.Vector3(...stuff.box.slice(3)))
  if (clip) { all.makeEmpty(); for (let i = 0; i < 10; i++) { t = (i / 10) * clip.frames; pose(); stuff.root.updateMatrixWorld(true); stuff.root.traverseVisible((m) => { if (m.isMesh) all.union(new T.Box3().copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)) }) } }
  frameUp([...all.min.toArray(), ...all.max.toArray()])
  t = 0; playing = true; pose(); wake()
}
function pose() {
  if (!clip) return
  const n = clip.nodes.length, at = clip.loop ? t % clip.frames : Math.min(t, clip.frames - 1), i = Math.floor(at), j = clip.loop ? (i + 1) % clip.frames : Math.min(i + 1, clip.frames - 1), blend = at - i
  for (let m = 0; m < n; m++) {
    const o = clip.on[m]; if (!o) continue
    const gone = clip.gone[clip.nodes[m]], k = gone ? 0 : blend // (what comes and goes jumps)
    const u = (i * n + m) * 3, v = (j * n + m) * 3, r = (i * n + m) * 4, s = (j * n + m) * 4
    p.fromArray(clip.T, u).multiplyScalar(clip.unit); q.fromArray(clip.T, v).multiplyScalar(clip.unit); o.position.lerpVectors(p, q, k)
    a.fromArray(clip.R, r).normalize(); b.fromArray(clip.R, s).normalize(); o.quaternion.slerpQuaternions(a, b, k)
    if (gone) o.visible = !gone.has(i)
  }
}
export const control = { get playing() { return playing }, set playing(v) { playing = v; wake() }, get speed() { return speed }, set speed(v) { speed = v; wake() }, get at() { return clip ? (t % clip.frames) / clip.frames : 0 }, set at(v) { if (clip) { t = v * (clip.frames - 0.001); playing = false; pose(); wake() } }, get clip() { return !!clip }, tick: null }
function look() {
  const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height))
  if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { renderer.setPixelRatio(k); renderer.setSize(w, h, false) }
  paint(w / h)
}
function paint(aspect) {
  camera.aspect = aspect
  const half = Math.tan((camera.fov * Math.PI) / 360), d = Math.max((high * 0.56 + wide * 0.12) / half, (wide * 0.56) / half / aspect, size * 0.5 / half * 0.9) * 1.06 * near + wide * 0.3
  camera.position.set(middle.x + Math.sin(yaw) * Math.cos(pitch) * d, middle.y + Math.sin(pitch) * d, middle.z + Math.cos(yaw) * Math.cos(pitch) * d)
  camera.near = d / 60; camera.far = d * 6 + size * 4; camera.lookAt(middle); camera.updateProjectionMatrix()
  renderer.render(scene, camera)
}
function frame(now) {
  busy = false
  if (!shown || !canvas.isConnected) { shown = canvas.isConnected; return }
  const dt = Math.min(0.1, (now - last) / 1000); last = now
  if (clip && playing) { t += dt * clip.fps * speed; if (!clip.loop && t > clip.frames + clip.fps * 0.8) t = 0; pose() }
  if (drift) yaw += dt * 0.25
  look(); control.tick?.()
  if ((clip && playing) || drift) wake()
}
function wake() { if (busy || !stuff) return; busy = true; shown = true; requestAnimationFrame((n) => { if (n - last > 200) last = n - 16; frame(n) }) }
export function away() { shown = false; clip = null; drop() }
// A picture of a figure for the lists: tools/catalog/pictures.mjs asks for it.
export function picture(f, c = null, side = 240, at = 0.35, angle = 0.45) {
  show(f, c, { angle, still: true })
  if (c) { t = at * c.frames; pose() }
  renderer.setPixelRatio(1); renderer.setSize(side, side, false); scene.background = new T.Color(0xe9d5a8); paint(1)
  const url = canvas.toDataURL('image/jpeg', 0.82); scene.background = null
  return url
}
