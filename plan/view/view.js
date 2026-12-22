// A piece of the planned city in three dimensions: the real house models on the planned plots and hills, grey blocks for landmarks.
// plan/look.mjs supplies ./data.js and calls look(camera, target, fov).
import * as T from '/gallery/vendor/three.js'
import { positions, colours } from '/gallery/figure.js'
import { figures } from '/gallery/crowd.js'
import { unpack, SHADE, GLOW } from '/gallery/mesh.js'
import { times, heaven, grain } from '/gallery/look.js'
import D from './data.js'
const renderer = new T.WebGLRenderer({ canvas: document.getElementById('view'), antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(devicePixelRatio); renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap
const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.3, 3000), day = times.day
const sun = new T.DirectionalLight(day.sun, day.sunI), hemi = new T.HemisphereLight(day.hemiSky, day.hemiGround, day.hemiI)
sun.castShadow = true; sun.shadow.mapSize.setScalar(4096); sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0003
const sky = heaven(T); sky.userData.set(day); scene.add(sky, sun, sun.target, hemi); scene.fog = new T.Fog(day.fog, 26, 265)
// Ground: heights every D.step metres
const { nx, nz, step, x0, z0 } = D.ground, H = D.ground.h
const at = (x, z) => { const a = Math.max(0, Math.min(nx - 1.001, (x - x0) / step)), b = Math.max(0, Math.min(nz - 1.001, (z - z0) / step)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * nx + i; return ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + nx] * (1 - u) + H[k + nx + 1] * u) * v) / 10 }
const sheet = (pos, col, idx, kind) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }), kind)); m.receiveShadow = true; scene.add(m); return m }
{
  const pos = [], col = [], idx = [], earth = new T.Color(0xd3b184), grass = new T.Color(0x9aa862), rock = new T.Color(0xa88a68), own = new T.Color()
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const y = H[j * nx + i] / 10, r = Math.abs((H[j * nx + Math.min(nx - 1, i + 1)] - H[j * nx + Math.max(0, i - 1)]) / 20 / step), q = Math.abs((H[Math.min(nz - 1, j + 1) * nx + i] - H[Math.max(0, j - 1) * nx + i]) / 20 / step), s = Math.hypot(r, q)
    pos.push(x0 + i * step, y - 0.05, z0 + j * step); const G = D.ground.green[j * nx + i], c = G > 1 ? (s > 1.3 ? rock : own.set(G)) : s > 0.42 ? rock : G ? grass : earth; col.push(c.r, c.g, c.b)
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1) }
  sheet(pos, col, idx, 3)
}
const lane = new T.Color(0x8d8379)
for (const r of D.roads) {
  const pos = [], col = [], idx = []
  r.p.forEach(([x, z], i) => { const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let k = -2; k <= 2; k++) { const X = x + (nx * r.half * k) / 2, Z = z + (nz * r.half * k) / 2; pos.push(X, at(X, Z) + 0.14, Z); col.push(lane.r, lane.g, lane.b) } if (i) for (let k = 0; k < 4; k++) { const o = (i - 1) * 5 + k; idx.push(o, o + 1, o + 5, o + 1, o + 6, o + 5) } })
  sheet(pos, col, idx, 2)
}
if (D.river.length) { const pos = [], col = [], idx = [], w = new T.Color(0x5c98a8); D.river.forEach(([x, z], i) => { const a = D.river[Math.max(0, i - 1)], b = D.river[Math.min(D.river.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (const s of [-1, 1]) { pos.push(x - ((b[1] - a[1]) / l) * 20 * s, 0.1, z + ((b[0] - a[0]) / l) * 20 * s); col.push(w.r, w.g, w.b) } if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) }); sheet(pos, col, idx, 2) }
class Stone extends T.MeshStandardMaterial {
  constructor(t) { super({ flatShading: true, roughness: 1, side: T.DoubleSide }); this.tints = t.map((c) => new T.Color(c)) }
  onBeforeCompile(s) {
    s.uniforms.tints = { value: this.tints }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 paint;attribute float tag;uniform vec3 tints[3];centroid varying vec4 vPaint;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvPaint=vec4(paint.rgb*paint.rgb*${SHADE.toFixed(3)},paint.a);if(tag>.5)vPaint.rgb*=tints[int(tag+.5)-1];`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\ncentroid varying vec4 vPaint;').replace('#include <color_fragment>', 'diffuseColor.rgb*=vPaint.rgb;')
  }
}
const TINTS = [[0xe6bea8, 0xffffff, 0xb53f1c], [0xd99a6a, 0xf6e7dc, 0x2f7f7c], [0xf0dcb4, 0xffffff, 0xc9921f], [0xdba878, 0xf2dcd0, 0x7c2f3a], [0xe9d0a0, 0xffffff, 0x4f7a92], [0xefc9a4, 0xf6e7dc, 0x2f6f86]].map((t) => new Stone(t))
const packs = {}, geo = {}
for (const m of ['insula', 'thermopolium', 'bakery', 'horreum', 'domus', 'fullonica', 'taberna']) packs[m] = (await import(`/gallery/data/${m}.js`)).default
const shape = (id, piece, v) => (geo[id + piece + v] ??= (() => {
  const m = packs[id].pieces[piece][v], u = unpack(m), g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(u.pos, 4)); g.setAttribute('normal', new T.BufferAttribute(u.normal, 4, true)); g.setAttribute('paint', new T.BufferAttribute(u.tint, 4, true)); g.setAttribute('tag', new T.BufferAttribute(u.tag, 1)); g.setIndex(new T.BufferAttribute(u.index, 1)); g.computeBoundingSphere()
  return { g, m, tri: m.i / 3 }
})())
const homes = new T.Group(); scene.add(homes)
for (const m of ['scalae', 'horti', 'vicus', 'aedes', 'street']) packs[m] = (await import(`/gallery/data/${m}.js`)).default
const kitStone = new Stone([0xffffff, 0xffffff, 0xffffff]), kit = new T.Group(); scene.add(kit)
const temples = {}, dress = (o) => { kit.clear(); const by = new Map(), P = camera.position
  for (const q of D.kit) { const d = Math.hypot(q[2] - P.x, q[4] - P.z); if (!o.high && d > 300) continue; const v = d < 40 ? 'near' : d < (o.high ? 260 : 110) ? 'mid' : 'far', p = packs[q[0]].pieces[q[1]]; if (!p || !p[v]) continue; const k = `${q[0]}|${q[1]}|${v}|${q[9] ?? ''}`; by.get(k)?.push(q) || by.set(k, [q]) }
  const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0)
  for (const [k, list] of by) { const [pack, piece, v, tint] = k.split('|'), s = shape(pack, piece, v), m = new T.InstancedMesh(s.g, tint === '' ? kitStone : tint.includes(',') ? (temples[tint] ??= new Stone(tint.split(',').map(Number))) : TINTS[+tint], list.length), own = new T.Matrix4().compose(new T.Vector3().fromArray(s.m.mid), new T.Quaternion(), new T.Vector3().setScalar(s.m.unit)); list.forEach((q, i) => m.setMatrixAt(i, M.compose(new T.Vector3(q[2], q[3], q[4]), Q.setFromAxisAngle(up, q[5]), new T.Vector3(q[6], q[7], q[8])).multiply(own))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; kit.add(m) } }
const plinth = new T.MeshStandardMaterial({ color: 0xb9a184, roughness: 1, flatShading: true }), cube = new T.BoxGeometry(1, 1, 1)
const grey = new T.MeshStandardMaterial({ color: 0xcfc6b8, roughness: 1, flatShading: true })
const plaster = new T.MeshStandardMaterial({ color: 0xd9bd93, roughness: 1, flatShading: true }), tiles = new T.MeshStandardMaterial({ color: 0xc8603a, roughness: 1, flatShading: true, side: T.DoubleSide })
const hip = (w, d) => { const k = Math.min(w, d) / 2, h = k * 0.42, a = w / 2, b = d / 2, c = a - k, e = b - k, A = [-a, 0, -b], B = [a, 0, -b], C = [a, 0, b], F = [-a, 0, b], P = w >= d ? [-c, h, 0] : [0, h, -e], Q = w >= d ? [c, h, 0] : [0, h, e], t = w >= d ? [F, C, Q, F, Q, P, B, A, P, B, P, Q, C, B, Q, A, F, P] : [A, F, Q, A, Q, P, C, B, P, C, P, Q, F, C, Q, B, A, P], g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(t.flat()), 3)); g.computeVertexNormals(); return g }
for (const l of D.lands) {
  const g = new T.Group(); g.position.set(l.x, at(l.x, l.z), l.z); g.rotation.y = l.yaw
  const add = (w, h, d, x, y, z) => { const m = new T.Mesh(cube, grey); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; g.add(m) }
  if (l.temple) { // a podium, columns all round, a roof: a stand-in at the right size
    const h = l.w * 0.5; add(l.w, 2.4, l.d, 0, 0, 0); add(l.w * 0.6, h, l.d * 0.6, 0, 2.4, -l.d * 0.1); add(l.w * 0.94, 1.3, l.d * 0.94, 0, 2.4 + h, 0)
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) add(1.1, h, 1.1, (-0.43 + i * 0.172) * l.w, 2.4, s * 0.43 * l.d)
    for (let i = 1; i < 6; i++) for (const s of [-1, 1]) add(1.1, h, 1.1, s * 0.43 * l.w, 2.4, (-0.43 + i * 0.143) * l.d)
    const r = new T.Mesh(new T.CylinderGeometry(0.01, 0.707, 1, 4), grey); r.rotation.y = Math.PI / 4; const w = new T.Group(); w.add(r); w.scale.set(l.w * 0.98, l.w * 0.2, l.d * 0.98); w.position.y = 3.7 + h + l.w * 0.1; g.add(w)
  } else if (l.h) add(l.w, l.h, l.d, 0, 0, 0)
  else { // a great house: low wings with tiled roofs round one or more courts, so that its outline is about right
    const n = Math.max(1, Math.round(l.w / 34)), m = Math.max(1, Math.round(l.d / 34)), W = l.w / n, E = l.d / m, a = Math.min(9, W * 0.3, E * 0.3)
    const wing = (w, d, x, z, h) => { const b = new T.Mesh(cube, plaster); b.scale.set(w, h, d); b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; const r = new T.Mesh(hip(w + 1, d + 1), tiles); r.position.set(x, h, z); r.castShadow = true; g.add(b, r) }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = (i + 0.5) * W - l.w / 2, z = (j + 0.5) * E - l.d / 2, h = 5.6 + ((i * 2 + j * 3 + Math.round(l.w)) % 3) * 1.5; wing(W, a, x, z - E / 2 + a / 2, h + 1.6); wing(W, a, x, z + E / 2 - a / 2, h); for (const s of [-1, 1]) wing(a, E - 2 * a, x + s * (W / 2 - a / 2), z, h - 0.6) }
  }
  scene.add(g)
}
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), body = new T.BufferGeometry()
body.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(positions).buffer), (v) => v / 2000), 3)); body.setAttribute('color', new T.BufferAttribute(Float32Array.from(bytes(colours), (v) => v / 255), 3)); body.computeVertexNormals()
// People: [x, z, yaw, y, what, dress]. what: 0 standing, 1 sitting (y is the seat), 2 a jar on the shoulder. dress: which tunic, below.
const DRESS = [null, [190, 172, 135], [150, 92, 24], [34, 66, 96], [58, 80, 38], [96, 30, 62]], person = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }), clay = new T.MeshStandardMaterial({ color: 0xb8683c, roughness: 1, flatShading: true })
const dressed = DRESS.map((c) => { if (!c) return body; const g = body.clone(), a = g.attributes.color.array; for (let i = 0; i < a.length; i += 3) if (Math.round(a[i] * 255) === 119) c.forEach((v, k) => (a[i + k] = v / 255)); return g })
const sat = figures.seated, seated = DRESS.map((c) => { const g = new T.BufferGeometry(), col = new Float32Array(sat.pos.length), of = [c || [119, 23, 12], [149, 51, 23], [17, 4, 4]]; for (let i = 0; i < sat.pos.length / 3; i++) for (let k = 0; k < 3; k++) col[i * 3 + k] = (of[sat.look[i * 2]][k] / 255) * sat.look[i * 2 + 1]; g.setAttribute('position', new T.BufferAttribute(sat.pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return g })
const jar = new T.LatheGeometry([[0.03, 0], [0.16, 0.2], [0.2, 0.38], [0.08, 0.56], [0.12, 0.64]].map(([r, y]) => new T.Vector2(r, y)), 7)
D.people.forEach(([x, z, yaw, y, what = 0, wear], i) => { const g = (what === 1 ? seated : dressed)[(wear ?? i) % DRESS.length], m = new T.Mesh(g, person); m.position.set(x, (y ?? at(x, z)) + (what === 1 ? 0 : 0.14), z); m.rotation.y = yaw; m.castShadow = true; if (what === 2) { const j = new T.Mesh(jar, clay); j.position.set(0.42, 1.28, 0); j.rotation.z = -0.25; j.castShadow = true; m.add(j) } scene.add(m) })
// near / mid / far by distance, as a phone would: nearest few in full, then simpler, then plain
window.look = (from, to, fov = 50, o = {}) => {
  const y = (p) => (o.high || o.abs ? p[1] : at(p[0], p[2]) + p[1])
  camera.position.set(from[0], y(from), from[2]); camera.fov = fov; camera.lookAt(to[0], y(to), to[2]); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
  scene.fog.near = o.high ? 500 : 26; scene.fog.far = o.high ? 2400 : 265
  homes.clear(); dress(o)
  const f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), ball = new T.Sphere(new T.Vector3(), 12)
  const count = { near: 0, mid: 0, far: 0, triangles: 0, houses: 0 }, groups = new Set()
  const order = D.plots.map((p) => ({ p, d: Math.hypot(p[0] - camera.position.x, p[1] - camera.position.z) })).sort((a, b) => a.d - b.d)
  let near = 0
  for (const { p, d } of order) {
    if (!o.high && d > 280) break
    const [x, z, yaw, id, piece, low, flat] = p, v = o.high ? (d < 170 ? 'mid' : 'far') : d < 34 && near < 10 ? 'near' : d < 90 ? 'mid' : 'far'
    ball.center.set(x, flat + 6, z)
    const seen = f.intersectsSphere(ball); if (!seen && d > 60) continue
    if (seen && v === 'near') near++
    const q = shape(id, piece, v), k = Math.abs(Math.round(x * 7 + z * 13)) % TINTS.length, m = new T.Mesh(q.g, TINTS[k]), g = new T.Group()
    m.scale.setScalar(q.m.unit); m.position.fromArray(q.m.mid); m.castShadow = m.receiveShadow = true; g.add(m); g.position.set(x, flat, z); g.rotation.y = yaw
    if (flat - low > 0.3) { const b = new T.Mesh(cube, plinth); b.scale.set(p[7], flat - low + 0.3, p[8]); b.position.y = -(flat - low + 0.3) / 2 + 0.02; b.receiveShadow = true; g.add(b) }
    homes.add(g)
    if (seen) { count[v]++; count.houses++; count.triangles += q.tri; groups.add(id + piece + v) }
  }
  const R = o.high ? 420 : 130, c = o.high ? new T.Vector3(to[0], 0, to[2]) : camera.position.clone().lerp(new T.Vector3(to[0], y(to), to[2]), 0.6)
  Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 1200 }); sun.shadow.camera.updateProjectionMatrix()
  sun.target.position.copy(c); sun.position.copy(c).add(new T.Vector3(-86, 142, 65).multiplyScalar(3))
  renderer.render(scene, camera)
  return { ...count, batches: groups.size, drawn: renderer.info.render.triangles }
}
window.ready = true
