// The gallery: renderer, light, ground, cameras and buttons. The buildings come from data/ and plan/.
import * as T from './vendor/three.js'
import { positions, colours } from './figure.js?v=2ec2e746'
import { unpack, SHADE, GLOW } from './mesh.js?v=2ec2e746'
import { times, heaven, grain } from './look.js?v=2ec2e746'
import { fill, crowd as spectators } from './crowd.js?v=2ec2e746'
import list from './list.js?v=2ec2e746'
import { names, news } from './names.js?v=2ec2e746'
import sources from './sources.js?v=2ec2e746'
import { atlas } from './atlas.js?v=2ec2e746'
const $ = (id) => document.getElementById(id)
const canvas = $('view'), status = $('status')
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(34, 1, 0.3, 1600)
const sun = new T.DirectionalLight()
sun.castShadow = true
sun.shadow.mapSize.setScalar(2048)
sun.shadow.bias = -0.00023
sun.shadow.normalBias = 0.033
sun.shadow.radius = 2.3
const hemi = new T.HemisphereLight()
scene.add(sun, sun.target, hemi)
const CLOCK = ['day', 'dusk', 'night']
const sky = heaven(T)
scene.add(sky)
scene.background = new T.Color()
scene.fog = new T.Fog(0, 120, 330)
const ground = new T.Group()
scene.add(ground)
function disc(r, y, colour, kind) {
  const m = new T.Mesh(new T.CircleGeometry(r, 96), grain(new T.MeshStandardMaterial({ color: colour, roughness: 1 }), kind))
  m.rotation.x = -Math.PI / 2
  m.position.y = y
  m.receiveShadow = true
  ground.add(m)
  return m
}
const lawn = disc(900, -0.12, 0x94aa62, 1)
const yard = disc(1, -0.04, 0xd8b586, 0)
// plan.pit: outline [[x, z], ...] of a court dug into the ground; both layers get that hole. Plans without one keep the plain discs.
const whole = new Map([[lawn, lawn.geometry], [yard, yard.geometry]])
function dig(pit, r) { // r: the yard's radius
  for (const [m, plain] of whole) {
    if (m.geometry !== plain) m.geometry.dispose()
    m.geometry = plain
    if (!pit) continue
    const k = m === yard ? r : 1, s = new T.Shape().absarc(0, 0, m === yard ? 1 : 900, 0, 2 * Math.PI)
    s.holes.push(new T.Path(pit.map(([x, z]) => new T.Vector2(x / k, -z / k))))
    m.geometry = new T.ShapeGeometry(s, 48)
  }
}

// The game's citizen, for scale.
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const body = new T.BufferGeometry()
body.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(positions).buffer), (v) => v / 2000), 3))
body.setAttribute('color', new T.BufferAttribute(Float32Array.from(bytes(colours), (v) => v / 255), 3))
body.computeVertexNormals()
const skin = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
const skins = [0xffffff, 0xdff0ff, 0xfff0c8, 0xd8ffd8, 0xf4dcff].map((c) => { const m = skin.clone(); m.color.setHex(c); return m })
const crowd = new T.Group()
scene.add(crowd)
function people(places) { // [x, z, yaw, y]
  crowd.clear()
  for (const [x, z, yaw = 0, y = 0] of places) {
    const m = new T.Mesh(body, skins[crowd.children.length % skins.length])
    m.castShadow = m.receiveShadow = true
    m.position.set(x, y, z)
    m.rotation.y = yaw
    crowd.add(m)
  }
}

// The game's flat, matt stone, with worked-in lamplight, and tints for walls (1), roofs (2) and cloth (3).
const lamplight = { value: new T.Color(0, 0, 0) }
const LAMP = [1.75, 0.78, 0.27]
class Stone extends T.MeshStandardMaterial {
  constructor(tints) {
    super({ flatShading: true, roughness: 1, side: T.DoubleSide })
    this.tints = [0, 1, 2].map((i) => new T.Color(tints?.[i] ?? 0xffffff))
  }
  onBeforeCompile(shader) {
    shader.uniforms.lamplight = lamplight
    shader.uniforms.tints = { value: this.tints }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 paint;attribute float tag;uniform vec3 tints[3];centroid varying vec4 vPaint;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPaint=vec4(paint.rgb*paint.rgb*${SHADE.toFixed(3)},paint.a*paint.a*${GLOW.toFixed(3)});
        if(tag>.5)vPaint.rgb*=tints[int(tag+.5)-1];`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 lamplight;centroid varying vec4 vPaint;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vPaint.rgb;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vPaint.rgb*lamplight*vPaint.a;')
  }
}
const version_of = Object.fromEntries(list.map((q) => [q.id, q.v])) // so a changed building is fetched again
const loaded = {} // id -> { about, pieces, plan, geo: {} }
async function load(id) {
  if (loaded[id]) return loaded[id]
  const [data, plan] = await Promise.all(['data', 'plan'].map((k) => import(`./${k}/${id}.js${version_of[id] ? '?v=' + version_of[id] : ''}`)))
  return (loaded[id] = { ...data.default, plan: plan.default, geo: {} })
}
function geometry(b, piece, v) {
  const packs = b.pieces[piece], use = packs[v] ? v : packs.near ? 'near' : Object.keys(packs)[0], key = piece + use
  if (b.geo[key]) return b.geo[key]
  const m = packs[use], u = unpack(m), g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(u.pos, 4))
  g.setAttribute('normal', new T.BufferAttribute(u.normal, 4, true))
  g.setAttribute('paint', new T.BufferAttribute(u.tint, 4, true))
  g.setAttribute('tag', new T.BufferAttribute(u.tag, 1))
  g.setIndex(new T.BufferAttribute(u.index, 1))
  const s = [0, 1, 2].map((k) => [(m.low[k] - m.mid[k]) / m.unit, (m.high[k] - m.mid[k]) / m.unit])
  g.boundingBox = new T.Box3(new T.Vector3(...s.map((q) => q[0])), new T.Vector3(...s.map((q) => q[1])))
  g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere())
  return (b.geo[key] = { g, unit: m.unit, mid: m.mid, triangles: m.i / 3 })
}
const glowMap = (() => {
  const el = document.createElement('canvas')
  el.width = el.height = 64
  const c = el.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,190,95,.85)'); g.addColorStop(0.25, 'rgba(255,150,60,.34)'); g.addColorStop(1, 'rgba(255,110,40,0)')
  c.fillStyle = g; c.fillRect(0, 0, 64, 64)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  return map
})()
// Painted or carved words on a building: plan.signs[piece] = [{ text, x, y, z, w, h, yaw, ink, ground }]
function sign(q) {
  const el = document.createElement('canvas')
  el.width = 512; el.height = Math.max(32, Math.round((512 * q.h) / q.w))
  const c = el.getContext('2d'), map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
  const draw = () => {
    c.clearRect(0, 0, el.width, el.height)
    if (q.ground) { c.fillStyle = q.ground; c.fillRect(0, 0, el.width, el.height) }
    const lines = q.text.split('\n'), step = el.height / lines.length
    c.fillStyle = q.ink || '#8f2018'; c.textAlign = 'center'; c.textBaseline = 'middle'
    lines.forEach((t, i) => { c.font = `600 ${step * 0.72}px Cinzel, Georgia, serif`; c.fillText(t, 256, step * (i + 0.54), 490) })
    map.needsUpdate = true
  }
  draw(); document.fonts?.load('600 40px Cinzel').then(() => { draw(); wake() }, () => {})
  const m = new T.Mesh(new T.PlaneGeometry(q.w, q.h), new T.MeshStandardMaterial({ map, roughness: 1, transparent: !q.ground, polygonOffset: true, polygonOffsetFactor: -2 }))
  m.position.set(q.x, q.y, q.z); m.rotation.y = q.yaw || 0; m.receiveShadow = true
  return m
}
// Painted sunlight in a room, plan.inside.sun: { patch, shaft } name two pieces, shown only at the times in `when`. The patch is unlit, the shaft is added on top.
function sunlight(b, piece, add) {
  const q = geometry(b, piece, 'near'), m = new T.Mesh(q.g, new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false, ...(add ? { transparent: true, depthWrite: false, blending: T.AdditiveBlending } : {}) }))
  m.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 paint;varying vec3 vSun;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvSun=paint.rgb*paint.rgb*${SHADE.toFixed(3)};`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSun;').replace('#include <color_fragment>', 'diffuseColor.rgb*=vSun;')
  }
  m.scale.setScalar(q.unit); m.position.fromArray(q.mid); m.userData.when = b.plan.inside.sun.when; m.renderOrder = add ? 9 : 0
  stage.add(m)
}
// Spectators, plan.crowd (kit/crowd.js). A view may ask for a share of the seats: { crowd: 0..1, cheer, wave }. Otherwise an ordinary day.
let house = null
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
function seats() {
  const q = b.plan.crowd
  house = q ? (b.house ??= spectators(T, fill(q.rows(), q.options))) : null
  if (house) stage.add(house.group)
}
function fillHouse(share, cheer = 0, wave = 0) { house.share(share); house.cheer(cheer); house.wave(calm ? 0 : wave); house.time(1.3) }
const stage = new T.Group()
scene.add(stage)
let halos = null
function put(b, piece, v, { x = 0, y = 0, z = 0, yaw = 0, flip = false, tints } = {}) {
  const q = geometry(b, piece, v), g = new T.Group(), m = new T.Mesh(q.g, new Stone(tints))
  m.scale.setScalar(q.unit); m.position.fromArray(q.mid)
  m.castShadow = m.receiveShadow = true
  m.userData.triangles = q.triangles
  g.add(m)
  for (const s of (v === 'far' ? [] : b.plan.signs?.[piece]) || []) { const w = sign(s); if (flip) w.scale.x = -1; g.add(w) }
  g.position.set(x, y, z); g.rotation.y = yaw; if (flip) g.scale.x = -1
  stage.add(g); g.updateMatrixWorld()
  for (const [a, c, d, , size] of v === 'far' ? [] : b.pieces[piece].lamps || []) halos.push({ p: new T.Vector3(a, c, d).applyMatrix4(g.matrixWorld), size: typeof size === 'number' ? size : 1 })
  return g
}

const controls = new T.OrbitControls(camera, canvas)
controls.enableDamping = false
controls.maxPolarAngle = Math.PI / 2 + 0.06
let now = null, b = null, time = 'day', angle = 0, indoors = false, kind = 0, version = 'near', spin = !matchMedia('(prefers-reduced-motion: reduce)').matches, queued = false, last = 0, covered = false // covered: the list or the map lies on top
controls.addEventListener('change', wake)
controls.addEventListener('start', () => { spin = false })
const head = { yaw: 0, pitch: 0, eye: 1.95 }, walking = { on: false }
function wake() {
  if (queued) return
  queued = true
  requestAnimationFrame(frame)
}
function frame(t) {
  queued = false
  const dt = Math.min(0.05, (t - last) / 1000)
  last = t
  if (indoors) {
    if (walking.on) stride(dt)
    camera.rotation.set(head.pitch, head.yaw, 0, 'YXZ')
    if (walking.on) wake()
  } else {
    if (spin && !covered && document.visibilityState === 'visible') {
      const p = camera.position.clone().sub(controls.target).applyAxisAngle(camera.up, dt * 0.16)
      camera.position.copy(controls.target).add(p)
      camera.lookAt(controls.target)
      wake()
    }
    camera.position.y = Math.max(0.6, camera.position.y)
    const away = camera.position.distanceTo(controls.target)
    scene.fog.near = away + 50; scene.fog.far = away + 300
  }
  if (house) {
    house.version(version === 'far' || (!indoors && camera.position.length() > b.plan.crowd.far) ? 'far' : 'near')
    if (indoors && !calm && !study.held && document.visibilityState === 'visible') { house.time(t / 1000); wake() }
  }
  renderer.render(scene, camera)
}
// On foot inside: plan.inside.floor(x, z) gives the height there, or null where he can't go.
function stride(dt) {
  const f = b.plan.inside.floor, step = 5.2 * dt, y0 = camera.position.y - head.eye
  for (const turn of [0, 0.6, -0.6, 1.2, -1.2]) {
    const x = camera.position.x - Math.sin(head.yaw + turn) * step * Math.cos(turn), z = camera.position.z - Math.cos(head.yaw + turn) * step * Math.cos(turn), y = f(x, z)
    if (y === null || y === undefined || Math.abs(y - y0) > 0.75) continue
    camera.position.set(x, y0 + (y - y0) * Math.min(1, dt * 14) + head.eye, z)
    return
  }
}
let grip = null
canvas.addEventListener('pointerdown', (e) => { if (indoors) grip = { id: e.pointerId, x: e.clientX, y: e.clientY } })
addEventListener('pointermove', (e) => {
  if (!grip || e.pointerId !== grip.id) return
  head.yaw += (e.clientX - grip.x) * 0.0046
  head.pitch = Math.max(-1.45, Math.min(1.45, head.pitch + (e.clientY - grip.y) * 0.0046))
  grip.x = e.clientX; grip.y = e.clientY
  wake()
})
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (grip?.id === e.pointerId) grip = null })
const go = (on) => (e) => { e.preventDefault(); walking.on = on; last = performance.now(); wake() }
$('walk').addEventListener('pointerdown', go(true))
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('walk').addEventListener(n, go(false))
$('walk').addEventListener('contextmenu', (e) => e.preventDefault())
addEventListener('keydown', (e) => { if (indoors && (e.key === 'w' || e.key === 'ArrowUp')) { if (!walking.on) go(true)(e) } })
addEventListener('keyup', (e) => { if (e.key === 'w' || e.key === 'ArrowUp') walking.on = false })
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.setViewOffset(w, h, 0, w < h ? h * 0.05 : 0, w, h) // clear of the buttons
  wake()
}
const views = () => (indoors ? b.plan.inside.views : b.plan.kinds?.[kind]?.views || b.plan.views)
// Outside: { from: direction, aim: height or [x, y, z], fit: metres across the screen, wide: the same on a laptop }.
// Inside: { name, at: [x, z], y?: eye height above the floor, look: [x, y, z], fov? }.
function look(i) {
  const all = views()
  angle = i % all.length
  $('angle').textContent = `View ${angle + 1}/${all.length}`
  const v = all[angle]
  if (house) fillHouse(v.crowd ?? b.plan.crowd.ordinary, v.cheer, v.wave)
  if (indoors) {
    const [x, z] = v.at, y = (v.floor ?? b.plan.inside.floor(x, z) ?? 0) + (v.y ?? head.eye)
    camera.position.set(x, y, z)
    const d = [v.look[0] - x, v.look[1] - y, v.look[2] - z]
    head.yaw = Math.atan2(-d[0], -d[2]); head.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]))
    $('piece').textContent = v.name || ''
    camera.fov = v.fov || (camera.aspect > 1 ? 55 : 72)
    camera.updateProjectionMatrix()
    return wake()
  }
  camera.fov = v.fov || 34; camera.updateProjectionMatrix()
  const half = Math.tan((camera.fov * Math.PI) / 360), aim = Array.isArray(v.aim) ? v.aim : [0, v.aim, 0]
  const dist = Math.max((camera.aspect > 1 ? v.wide || v.fit : v.fit) / (2 * half * camera.aspect), ((v.tall || 0) * 1.5) / (2 * half))
  controls.target.set(...aim)
  camera.position.set(...v.from).normalize().multiplyScalar(dist).add(controls.target)
  camera.position.y = Math.max(1.7, camera.position.y)
  controls.minDistance = 4; controls.maxDistance = 600
  controls.update()
  wake()
}
function light() {
  const late = time === 'dusk' || time === 'night', room = indoors ? b.plan.inside.light : null, k = { ...times[time], ...(room?.[time] || room?.[late ? 'dusk' : 'day'] || {}) }
  sky.userData.set(k)
  sky.visible = !indoors || k.sky !== undefined
  scene.background.setHex(k.sky); scene.fog.color.setHex(k.fog)
  sun.color.setHex(k.sun); sun.intensity = k.sunI
  hemi.color.setHex(k.hemiSky); hemi.groundColor.setHex(k.hemiGround); hemi.intensity = k.hemiI
  // Lamps burn at dusk; indoors a little by day too (light.day.lamp).
  const lamp = k.lamp
  lamplight.value.setRGB(...LAMP.map((v) => v * lamp))
  house?.lamp?.(lamp)
  stage.traverse((m) => { if (m.isPoints) { m.visible = lamp > 0.02; m.material.opacity = Math.min(1, lamp) } })
  stage.traverse((m) => { if (m.userData.when) m.visible = m.userData.when.includes(time) })
  const dir = k.sunFrom || k.from, r = k.sunReach || reach, at = k.sunAt || [0, 0, 0]
  sun.target.position.set(...at); sun.position.set(...dir).normalize().multiplyScalar(r * 2 + 60).add(sun.target.position)
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 4 + 120 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = Math.max(0.033, (1.3 * 2 * r) / 2048) // a wide yard has coarser shadows: lift them clear of the surface, or stripes show
  if (indoors) { scene.fog.near = k.fogNear ?? 90; scene.fog.far = k.fogFar ?? 400 }
  $('dusk').textContent = times[time].name
  renderer.shadowMap.needsUpdate = true
  wake()
}
let reach = 30
function before(on) { $('old').setAttribute('aria-pressed', on); $('before').hidden = !on }
function notes(on) { $('info').setAttribute('aria-expanded', on); $('notes').hidden = !on }
// plan.kinds (street types): [{ name, put: [{ piece, x, z, yaw, flip, tints }], r, views, people }]. Otherwise plan.outside: the pieces to draw.
async function set() {
  stage.traverse((m) => { if (m.isMesh || m.isPoints) { m.material.dispose(); m.material.map && m.material.map !== glowMap && m.material.map.dispose() } })
  stage.clear(); halos = []
  const { plan } = b, k = plan.kinds?.[kind], puts = indoors ? plan.inside.put || [{ piece: 'inside' }] : k ? k.put : plan.outside || [{ piece: 'outside' }]
  for (const q of puts) put(q.of ? await load(q.of) : b, q.piece, version, q)
  if (indoors && plan.inside.sun) { sunlight(b, plan.inside.sun.patch, false); sunlight(b, plan.inside.sun.shaft, true) }
  seats()
  if (halos.length) {
    const sizes = [...new Set(halos.map((h) => h.size))]
    for (const s of sizes) {
      const g = new T.BufferGeometry().setFromPoints(halos.filter((h) => h.size === s).map((h) => h.p))
      stage.add(new T.Points(g, new T.PointsMaterial({ map: glowMap, size: 2.6 * s, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })))
    }
  }
  reach = (indoors ? plan.inside.r : k?.r || plan.r) || 30
  ground.visible = !indoors || !!plan.inside.ground
  yard.scale.setScalar(reach + 9)
  dig(plan.pit, reach + 9)
  controls.enabled = !indoors
  walking.on = false
  $('walk').hidden = !indoors
  $('kind').hidden = indoors || !(plan.kinds?.length > 1)
  $('inside').hidden = !plan.inside
  $('inside').textContent = indoors ? 'Go outside' : 'Go inside'
  $('inside').setAttribute('aria-pressed', indoors)
  $('piece').textContent = k ? `${k.name} (${kind + 1} of ${plan.kinds.length})` : ''
  book.page(now, kind)
  people((indoors ? plan.inside.people : k?.people || plan.people) || [])
  light()
}
async function show(id, k = 0) {
  now = id; indoors = false; kind = k; before(false)
  history.replaceState(null, '', '#' + id) // a link to this building
  book.page(id, k)
  status.textContent = 'Building…'; status.hidden = false
  await new Promise((ok) => setTimeout(ok, 30))
  try { b = await load(id) } catch (e) { console.error(e); status.textContent = 'This building failed to load.'; return }
  if (now !== id) return
  const { about, plan } = b
  $('name').textContent = about.name; $('sub').textContent = about.sub
  $('old').hidden = !plan.before
  if (plan.before) $('before').src = 'before/' + plan.before
  $('notes').querySelector('h2').textContent = about.name
  $('notes').querySelector('ul').replaceChildren(...(about.notes || []).map((n) => {
    const li = document.createElement('li'), t = document.createElement('b')
    t.textContent = { known: 'Known', likely: 'Likely', guessed: 'Guessed' }[n.kind] || '?'
    li.append(t, n.text)
    return li
  }))
  $('sources').hidden = !sources[id]
  $('sources').replaceChildren(...(sources[id] || []).map(([text, href]) => {
    const li = document.createElement('li'), a = document.createElement('a')
    a.href = href; a.textContent = text; a.target = '_blank'; a.rel = 'noopener noreferrer'
    li.append(a)
    return li
  }))
  await set()
  look(0)
  status.hidden = true
}
// What's new: newest first, each a button that goes there. A dot shows until it has been opened.
const fresh = news.filter(([id]) => list.some((q) => q.id === id)), latest = fresh.map((q) => q[0]).join()
const seen = () => { try { return localStorage.getItem('rometerra-seen') === latest } catch { return false } }
$('new').hidden = !fresh.length
$('new').toggleAttribute('data-dot', !seen())
$('newlist').replaceChildren(...fresh.map(([id, date, text]) => {
  const li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('b')
  b.type = 'button'
  t.textContent = `${names[id][0]} · ${date}`
  b.append(t, text)
  b.onclick = () => { whatsnew(false); spin = true; show(id) }
  li.append(b)
  return li
}))
function whatsnew(on) {
  $('news').hidden = !on
  $('new').setAttribute('aria-expanded', on)
  if (on) { $('new').removeAttribute('data-dot'); try { localStorage.setItem('rometerra-seen', latest) } catch {} }
}
$('new').onclick = () => { notes(false); whatsnew($('news').hidden) }
$('newshut').onclick = () => whatsnew(false)
$('angle').onclick = () => { before(false); spin = false; look(angle + 1) }
$('kind').onclick = async () => { before(false); kind = (kind + 1) % b.plan.kinds.length; await set(); look(0) }
$('dusk').onclick = () => { before(false); time = CLOCK[(CLOCK.indexOf(time) + 1) % CLOCK.length]; light() }
$('inside').onclick = async () => { before(false); indoors = !indoors; await set(); look(0) }
$('old').onclick = () => before($('before').hidden)
$('info').onclick = () => { whatsnew(false); notes($('notes').hidden) }
$('shut').onclick = () => notes(false)
addEventListener('resize', resize)
// For the screenshot tool.
globalThis.study = {
  show, look, camera, controls, head, get id() { return now }, get ready() { return status.hidden },
  still() { spin = false },
  crowd(share, cheer, wave, time) { fillHouse(share, cheer, wave); if (time) house.time(time); study.held = true; wake(); return house.cost() },
  async set(o) { spin = false; if ('inside' in o) indoors = o.inside; if ('kind' in o) kind = o.kind; if ('version' in o) version = o.version; if ('dusk' in o) time = o.dusk ? 'dusk' : 'day'; if (o.time) time = o.time; await set(); look(o.view || 0) },
  cam(from, to, fov) { spin = false; controls.maxPolarAngle = Math.PI - 0.02; camera.position.set(...from); if (fov) { camera.fov = fov; camera.updateProjectionMatrix() } if (indoors) { const d = to.map((v, i) => v - from[i]); head.yaw = Math.atan2(-d[0], -d[2]); head.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])) } else { controls.target.set(...to); controls.update() } wake() },
  stats() { let triangles = 0; stage.traverse((m) => { if (m.userData.triangles) triangles += m.userData.triangles }); renderer.render(scene, camera); return { triangles, drawn: renderer.info.render.triangles, calls: renderer.info.render.calls } },
}
const book = atlas({ list, names, go: (id, k) => { spin = true; notes(false); whatsnew(false); show(id, k) }, pause: (on) => { covered = on; if (!on) wake() } })
study.book = book
resize()
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id !== now && list.some((q) => q.id === id)) { spin = true; notes(false); whatsnew(false); show(id) } })
const first = location.hash.slice(1)
if (list.length) await show(list.some((q) => q.id === first) ? first : list[0].id)
else status.textContent = 'No buildings yet.'
