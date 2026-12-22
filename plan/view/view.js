// A piece of the planned city in three dimensions: the real house models on the planned plots and hills, grey blocks for landmarks.
// plan/look.mjs supplies ./data.js and calls look(camera, target, fov).
import * as T from '/gallery/vendor/three.js'
import { positions, colours } from '/gallery/figure.js'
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
  const pos = [], col = [], idx = [], earth = new T.Color(0xd3b184), grass = new T.Color(0x9aa862), rock = new T.Color(0xa88a68)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const y = H[j * nx + i] / 10, r = Math.abs((H[j * nx + Math.min(nx - 1, i + 1)] - H[j * nx + Math.max(0, i - 1)]) / 20 / step), q = Math.abs((H[Math.min(nz - 1, j + 1) * nx + i] - H[Math.max(0, j - 1) * nx + i]) / 20 / step), s = Math.hypot(r, q)
    pos.push(x0 + i * step, y - 0.05, z0 + j * step); const c = s > 0.42 ? rock : D.ground.green[j * nx + i] ? grass : earth; col.push(c.r, c.g, c.b)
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
for (const m of ['insula', 'thermopolium', 'bakery', 'horreum', 'domus', 'fullonica']) packs[m] = (await import(`/gallery/data/${m}.js`)).default
const shape = (id, piece, v) => (geo[id + piece + v] ??= (() => {
  const m = packs[id].pieces[piece][v], u = unpack(m), g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(u.pos, 4)); g.setAttribute('normal', new T.BufferAttribute(u.normal, 4, true)); g.setAttribute('paint', new T.BufferAttribute(u.tint, 4, true)); g.setAttribute('tag', new T.BufferAttribute(u.tag, 1)); g.setIndex(new T.BufferAttribute(u.index, 1)); g.computeBoundingSphere()
  return { g, m, tri: m.i / 3 }
})())
const homes = new T.Group(); scene.add(homes)
{ // terrace walls with a parapet, rock faces, stairs, and trees: stand-ins at the right size
  const box = new T.BoxGeometry(1, 1, 1), M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }), tufa = M(0xc2a57c), cap = M(0xddc9a4), stone = M(0xd8c8aa), crag = M(0xa58a69), leaf = M(0x55703a), pine = M(0x64853f), bark = M(0x7a5a40), vine = M(0x7d9447)
  const add = (g, m, x, y, z, w, h, d, r = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.scale.set(w, h, d); q.rotation.y = r; q.castShadow = q.receiveShadow = true; scene.add(q); return q }
  let n = 5; const roll = () => ((n = (n * 16807) % 2147483647) / 2147483647)
  for (const w of D.walls) { const [a, b] = [w.pts[0], w.pts.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]
    if (w.wall) { add(box, tufa, x, (w.foot + w.top) / 2, z, L + 0.8, w.top - w.foot + 0.1, 3, r); add(box, cap, x - u[1] * 1.3, w.top + 0.45, z + u[0] * 1.3, L + 0.8, 0.9, 0.4, r) }
    else for (let s = 0; s < L; s += 3.4) for (let y = w.foot; y < w.top - 1; y += 3.6) { const px = a[0] + u[0] * s, pz = a[1] + u[1] * s, g = at(px + (u[1] * -1.2), pz + u[0] * 1.2); if (y + 3 < g - 0.5 || y > w.top) continue; const h = Math.min(4.6, w.top - y); const q = add(box, crag, px + (roll() - 0.5) * 1.2, y + h / 2 - 0.3, pz + (roll() - 0.5) * 1.2, 4.4 + roll(), h, 2.6 + roll() * 1.6, r + (roll() - 0.5) * 0.5) }
  }
  for (const s of D.stairs) { const [a, b] = s.pts, L = s.at.at(-1)[0], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], r = Math.atan2(-u[1], u[0])
    for (let i = 1; i < s.at.length; i++) { const [p, q] = [s.at[i - 1], s.at[i]], k = q[1] > p[1] ? Math.round((q[1] - p[1]) / 0.1625) : 1; for (let j = 0; j < k; j++) { const d = (q[0] - p[0]) / k, m = p[0] + d * (j + 0.5), y = q[1] > p[1] ? p[1] + ((q[1] - p[1]) * (j + 1)) / k : p[1]; add(box, stone, a[0] + u[0] * m, y - 0.6, a[1] + u[1] * m, d, 1.4, s.half * 2, r) } }
    for (const e of [-1, 1]) for (let i = 1; i < s.at.length; i++) { const [p, q] = [s.at[i - 1], s.at[i]], m = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, w = add(box, cap, a[0] + u[0] * m - u[1] * e * (s.half + 0.2), y + 0.1, a[1] + u[1] * m + u[0] * e * (s.half + 0.2), Math.hypot(q[0] - p[0], q[1] - p[1]), 1.5, 0.4, r); w.rotation.set(0, r, Math.atan2(q[1] - p[1], q[0] - p[0]), 'YZX') } }
  const cone = new T.ConeGeometry(1, 1, 7), ball = new T.IcosahedronGeometry(1, 0), post = new T.CylinderGeometry(1, 1, 1, 6), inP = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c } return c }
  for (const g of D.green) { const X = g.poly.map((p) => p[0]), Z = g.poly.map((p) => p[1]), gap = { cypress: 3.4, vines: 2.2, 'umbrella pine': 9 }[g.kind] || 3; for (let x = Math.min(...X); x < Math.max(...X); x += gap) for (let z = Math.min(...Z); z < Math.max(...Z); z += gap) { const px = x + roll() * gap * 0.5, pz = z + roll() * gap * 0.5; if (!inP(g.poly, px, pz) || g.holes?.some((h) => inP(h, px, pz))) continue; if (g.kind === 'scrub' && roll() < 0.45) continue; const y = at(px, pz)
    if (g.kind === 'cypress') { const h = 5 + roll() * 3; add(cone, leaf, px, y + h / 2 + 0.3, pz, 0.8, h, 0.8) } else if (g.kind === 'umbrella pine') { add(post, bark, px, y + 3, pz, 0.22, 6, 0.22); add(ball, pine, px, y + 6.6, pz, 3, 1.1, 3) } else if (g.kind === 'rough rock') add(ball, crag, px, y, pz, 1.3 + roll(), 1 + roll(), 1.3 + roll(), roll() * 3); else if (g.kind === 'scrub') add(ball, roll() < 0.5 ? leaf : vine, px, y + 0.3, pz, 0.6 + roll() * 0.7, 0.5 + roll() * 0.5, 0.6 + roll() * 0.6); else add(ball, vine, px, y + 0.5, pz, 0.8, 0.7, 0.6) } }
}
const plinth = new T.MeshStandardMaterial({ color: 0xb9a184, roughness: 1, flatShading: true }), cube = new T.BoxGeometry(1, 1, 1)
const grey = new T.MeshStandardMaterial({ color: 0xcfc6b8, roughness: 1, flatShading: true })
for (const l of D.lands) {
  const g = new T.Group(); g.position.set(l.x, at(l.x, l.z), l.z); g.rotation.y = l.yaw
  const add = (w, h, d, x, y, z) => { const m = new T.Mesh(cube, grey); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; g.add(m) }
  if (l.temple) { // a podium, columns all round, a roof: a stand-in at the right size
    const h = l.w * 0.5; add(l.w, 2.4, l.d, 0, 0, 0); add(l.w * 0.6, h, l.d * 0.6, 0, 2.4, -l.d * 0.1); add(l.w * 0.94, 1.3, l.d * 0.94, 0, 2.4 + h, 0)
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) add(1.1, h, 1.1, (-0.43 + i * 0.172) * l.w, 2.4, s * 0.43 * l.d)
    for (let i = 1; i < 6; i++) for (const s of [-1, 1]) add(1.1, h, 1.1, s * 0.43 * l.w, 2.4, (-0.43 + i * 0.143) * l.d)
    const r = new T.Mesh(new T.CylinderGeometry(0.01, 0.707, 1, 4), grey); r.rotation.y = Math.PI / 4; const w = new T.Group(); w.add(r); w.scale.set(l.w * 0.98, l.w * 0.2, l.d * 0.98); w.position.y = 3.7 + h + l.w * 0.1; g.add(w)
  } else add(l.w, l.h || 9, l.d, 0, 0, 0)
  scene.add(g)
}
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), body = new T.BufferGeometry()
body.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(positions).buffer), (v) => v / 2000), 3)); body.setAttribute('color', new T.BufferAttribute(Float32Array.from(bytes(colours), (v) => v / 255), 3)); body.computeVertexNormals()
const skin = [0xffffff, 0xdff0ff, 0xfff0c8, 0xd8ffd8].map((c) => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide, color: c }))
D.people.forEach(([x, z, yaw], i) => { const m = new T.Mesh(body, skin[i % 4]); m.position.set(x, at(x, z) + 0.14, z); m.rotation.y = yaw; m.castShadow = true; scene.add(m) })
// near / mid / far by distance, as a phone would: nearest few in full, then simpler, then plain
window.look = (from, to, fov = 50, o = {}) => {
  const y = (p) => (o.high ? p[1] : at(p[0], p[2]) + p[1])
  camera.position.set(from[0], y(from), from[2]); camera.fov = fov; camera.lookAt(to[0], y(to), to[2]); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
  scene.fog.near = o.high ? 500 : 26; scene.fog.far = o.high ? 2400 : 265
  homes.clear()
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
