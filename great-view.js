// Draws the great buildings (great.js). Each comes in pieces: a distant version, there from the start; the full outside,
// fetched as the lens comes near; and the room, fetched a little before he can reach its doors. Until the room is there
// the doors are shut, drawn and solid. Everything but the distant version is let go again when he is far away.
//
// Nothing here may hold up a frame: a piece is unpacked a few milliseconds at a time, and its parts go to the graphics
// card one a frame, drawn once with every dot left out, before any of them shows. At most two buildings are near at once.
import * as T from 'three'
import { greats, shut, within, sunlit } from './great.js'
import { far } from './great-far.js'
import { Stone, four, haloMap, LAMP } from './landmark-view.js'
import { SHADE } from './landmarks.js'
const files = {
  'pantheon-outside': (q) => import('./great-pantheon-outside.js' + q),
  'pantheon-within': (q) => import('./great-pantheon-within.js' + q),
  'pantheon-shut': (q) => import('./great-pantheon-shut.js' + q),
  'pantheon-sunlight': (q) => import('./great-pantheon-sunlight.js' + q),
  'pantheon-shaft': (q) => import('./great-pantheon-shaft.js' + q),
}
const SLICE = 4 // milliseconds of unpacking a frame
const HELD = 40 * 1048576

// landmark-view.js `unpack`, in steps: yields often, so it can be spread over frames.
function* unpacking(m) {
  const n = m.corners, bytes = new Uint8Array(Math.floor((m.data.length * 3) / 4))
  for (let i = 0, o = 0; i < m.data.length; i += 32768) {
    const text = atob(m.data.slice(i, i + 32768))
    for (let k = 0; k < text.length; k++) bytes[o++] = text.charCodeAt(k)
    yield
  }
  const pos = new Int16Array(n * 4), tint = new Uint8Array(n * 4), normal = new Int8Array(n * 4), index = new Uint16Array(m.count)
  let o = 0
  for (let k = 0; k < 3; k++, o += 2 * n) {
    for (let i = 0, v = 0; i < n; i++) pos[i * 4 + k] = v += bytes[o + i] | (bytes[o + n + i] << 8)
    yield
  }
  for (let k = 0; k < 4; k++, o += n) for (let i = 0; i < n; i++) tint[i * 4 + k] = bytes[o + i]
  yield
  for (let i = 0, top = -1; i < m.count; i++) {
    let back = 0, shift = 0, b
    do {
      b = bytes[o++]
      back |= (b & 127) << shift
      shift += 7
    } while (b & 128)
    const v = top + 1 - back
    if (v > top) top = v
    index[i] = v
    if (!(i & 8191)) yield
  }
  for (let i = 0; i < m.count; i += 3) {
    const a = index[i] * 4, b = index[i + 1] * 4, c = index[i + 2] * 4
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 127 / (Math.hypot(x, y, z) || 1)
    normal[a] = normal[b] = normal[c] = Math.round(x * l)
    normal[a + 1] = normal[b + 1] = normal[c + 1] = Math.round(y * l)
    normal[a + 2] = normal[b + 2] = normal[c + 2] = Math.round(z * l)
    if (!(i % 6144)) yield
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
  g.userData.held = n * 16 + m.count * 2
  return g
}
const whole = (m) => { const it = unpacking(m); for (;;) { const q = it.next(); if (q.done) return q.value } }

// Painted sunlight: as bright as it is, whatever the light; the shaft is added to the picture.
class Sunlight extends T.MeshBasicMaterial {
  constructor(shaft) {
    super({ vertexColors: true, side: T.DoubleSide, fog: false, transparent: true, depthWrite: !shaft, blending: shaft ? T.AdditiveBlending : T.NormalBlending })
    this.defines = { RIGID_BODY: 1 }
  }
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>\nvColor.rgb*=vColor.rgb*${SHADE.toFixed(3)};`)
  }
}
const all = [], jobs = []
let day = 1 // 1 by day, 0 when the lamps are lit
export function buildGreats(scene, cut, picks, spot) {
  all.length = jobs.length = 0
  shut.clear()
  for (const o of greats) {
    const g = new T.Group()
    g.position.set(o.x, o.base, o.z)
    g.rotation.y = o.yaw
    g.name = o.id
    scene.add(g)
    const q = { o, g, near: {}, low: {}, mix: {}, asked: {}, halos: {}, away: Infinity, lamp: { value: new T.Color(0, 0, 0) }, roomLamp: { value: new T.Color(0, 0, 0) } }
    for (const [name, parts] of Object.entries(far[o.id].far))
      q.low[name] = parts.map((m) => {
        const mesh = put(q, name, m, whole(m))
        mesh.castShadow = true
        mesh.customDepthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide })
        mesh.customDepthMaterial.defines = { RIGID_BODY: 1 }
        picks.push(mesh)
        return mesh
      })
    const across = Math.abs(o.c), along = Math.abs(o.s)
    q.entry = { g, mesh: q.low[o.outer][0], k: o.id, landmark: o, x: o.x, z: o.z, w: o.w * across + o.d * along, d: o.d * across + o.w * along, h: o.h, shade: spot(scene, o.x, o.z, 99, 99) }
    cut.push(q.entry)
    all.push(q)
    shut.add(o.id)
  }
}
function put(q, name, m, geometry) {
  const { sun } = q.o.plan.inside, light = sun && (name === sun.patch || name === sun.shaft)
  const share = { value: 1 }
  const material = light ? new Sunlight(name === sun.shaft) : new Stone({ lamplight: name === q.o.inner ? q.roomLamp : q.lamp, share })
  material.defines.RIGID_BODY = 1
  const mesh = new T.Mesh(geometry, material)
  mesh.scale.setScalar(m.unit)
  mesh.position.fromArray(m.mid)
  mesh.receiveShadow = !light
  mesh.name = q.o.id
  mesh.userData.landmark = q.o
  mesh.userData.share = share
  if (light) (mesh.userData.depthTwin = true), (mesh.renderOrder = name === sun.shaft ? 9 : 1) // (never faded or doubled with the walls)
  q.g.add(mesh)
  return mesh
}
// ---- Fetching ----
let visits = 0
function fetchPiece(q, name) {
  const asked = (q.asked[name] = {}) // a new one each time: what arrives for an old one is dropped
  const wanted = () => q.asked[name] === asked
  files[q.o.id + '-' + name](visits++ ? '?' + visits : '') // (a module is kept once read, so its text would not come twice)
    .then((m) => wanted() && jobs.push(arrive(q, name, m.take(), wanted)))
    .catch(() => setTimeout(() => wanted() && delete q.asked[name], 8000)) // no connection: tried again while he is near
}
function* arrive(q, name, parts, wanted) {
  const made = []
  while (parts.length) {
    const it = unpacking(parts[0])
    let step
    while (!(step = it.next()).done) {
      yield
      if (!wanted()) return
    }
    made.push([parts.shift(), step.value])
  }
  const meshes = []
  for (const [m, geometry] of made) {
    const mesh = put(q, name, m, geometry)
    mesh.userData.share.value = 0
    mesh.frustumCulled = false
    if (mesh.material.blending === T.AdditiveBlending || !mesh.material.isMeshStandardMaterial) mesh.material.opacity = 0
    meshes.push(mesh)
    yield 'frame'
    if (!wanted()) return meshes.forEach(drop)
  }
  for (const mesh of meshes) (mesh.frustumCulled = true), (mesh.visible = false)
  q.near[name] = meshes
  q.mix[name] = 0
}
function pump() {
  const end = performance.now() + SLICE
  while (jobs.length && performance.now() < end) {
    const step = jobs[0].next()
    if (step.done) jobs.shift()
    else if (step.value === 'frame') return
  }
}
function drop(mesh) {
  mesh.removeFromParent()
  mesh.geometry.dispose()
  mesh.material.dispose()
  mesh.userData.twin = null
}
function release(q) {
  for (const list of Object.values(q.near)) list.forEach(drop)
  q.near = {}
  q.mix = {}
  q.asked = {}
  for (const h of Object.values(q.halos)) h.removeFromParent(), h.geometry.dispose(), h.material.dispose()
  q.halos = {}
  shut.add(q.o.id)
}
const heldBy = (q) => Object.values(q.near).flat().reduce((n, m) => n + m.geometry.userData.held, 0)

// ---- Once a frame ----
const apart = (o, x, y, z) => {
  const [u, v] = within(o, x, z)
  return Math.hypot(Math.max(0, Math.abs(u) - o.w / 2), Math.max(0, Math.abs(v) - o.d / 2), Math.max(0, y - o.base - o.h))
}
// eye: the lens; p: Lucius (or what the lens looks at); lamp: 0 by day to 1 and more when the lamps are lit.
export function updateGreats(eye, p, dt, lamp = 0, still = false) {
  if (!all.length) return
  pump()
  day = Math.max(0, 1 - lamp)
  for (const q of all) {
    q.away = apart(q.o, eye.x, eye.y, eye.z)
    q.his = p ? apart(q.o, p.x, 0, p.z) : Infinity
    q.rank = Math.min(q.away, q.his)
  }
  const nearest = [...all].sort((a, b) => a.rank - b.rank).slice(0, 2)
  let room = HELD
  for (const q of nearest) room -= heldBy(q)
  for (const q of all) {
    const { o } = q, sun = o.plan.inside.sun, reach = Math.max(...Object.values(o.draw))
    if ((!nearest.includes(q) || q.rank > reach + o.sooner + 60) && Object.keys(q.asked).length) release(q)
    const inner = o.draw[o.inner] + o.sooner
    // Outside and doors first, then the room and its sunlight; one piece at a time.
    if (nearest.includes(q) && !jobs.length && Object.keys(q.asked).every((k) => q.near[k]) && room > 0) {
      const next = [
        ...Object.keys(o.draw).filter((k) => k !== o.inner).map((k) => [k, q.away < o.draw[k] + o.sooner || q.his < 20]),
        ['shut', q.rank < inner],
        [o.inner, q.rank < inner],
        ...(sun ? [[sun.patch, q.rank < inner], [sun.shaft, q.rank < inner]] : []),
      ].find(([k, want]) => want && !q.asked[k])
      if (next) fetchPiece(q, next[0])
    }
    // The doors open once the room can be drawn.
    const ready = !!q.near[o.inner]
    if (ready) shut.delete(o.id)
    const faded = (q.entry.ghost ?? 1) < 0.999
    const open = ready && (q.away < o.draw[o.inner] || q.his < 12)
    for (const name of new Set([...Object.keys(q.low), ...Object.keys(q.near)])) {
      const high = q.near[name], low = q.low[name]
      if (name === 'shut') { for (const m of high) (m.visible = !open && q.mix[o.outer] > 0), (m.userData.share.value = 1); continue }
      if (sun && (name === sun.patch || name === sun.shaft)) { for (const m of high) (m.visible = open && day > 0.01), (m.material.opacity = day); continue }
      if (!low) { for (const m of high) (m.visible = open), (m.userData.share.value = 1); continue }
      const want = high && (q.away < o.draw[name] * (q.mix[name] ? 1.12 : 1) || q.his < 3) ? 1 : 0
      const was = q.mix[name] || 0
      const mix = want === was ? was : still || faded || q.away > 250 ? want : want ? Math.min(1, was + dt / 0.35) : Math.max(0, was - dt / 0.35)
      if (high) q.mix[name] = mix
      for (const m of low) (m.visible = mix < 1), (m.userData.share.value = mix > 0 ? -mix : 1)
      for (const m of high || []) (m.visible = mix > 0), (m.userData.share.value = mix)
    }
    // Lamps: the outside's with the city's, the room's by its own light.
    q.lamp.value.setRGB(...LAMP.map((v) => v * lamp))
    const own = o.plan.inside.light, inLamp = own.day.lamp + (own.dusk.lamp - own.day.lamp) * Math.min(1, lamp)
    q.roomLamp.value.setRGB(...LAMP.map((v) => v * inLamp))
    for (const [name, list] of Object.entries(far[o.id].lamps)) {
      const on = q.near[name] && (name === o.inner ? open : q.mix[name] > 0.5) ? (name === o.inner ? inLamp : lamp) : 0
      if (on > 0.02 && !q.halos[name]) {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(list.flatMap((l) => l.slice(0, 3)), 3))
        const h = (q.halos[name] = new T.Points(geo, new T.PointsMaterial({ map: haloMap(), size: 2.6 * (list[0][4] || 1), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })))
        h.material.defines = { RIGID_BODY: 1 }
        h.userData.depthTwin = true
        q.g.add(h)
      }
      const h = q.halos[name]
      if (h) (h.visible = on > 0.02), (h.material.opacity = Math.min(1, on) * (q.entry.ghost ?? 1))
    }
  }
}
// While the city's shadows are drawn, the distant versions stand for all.
export function castGreats(on) {
  for (const q of all)
    for (const m of Object.values(q.low).flat())
      if (on) (m.userData.was = m.visible), (m.visible = true)
      else m.visible = m.userData.was
}
// How far into a room he is, and its light; how much sun falls on him there.
export function roomLight(p) {
  for (const q of all) {
    const k = q.o.into(...within(q.o, p.x, p.z))
    if (k > 0) return { looks: q.o.plan.inside.light, k, sun: day * k * sunlit(q.o, p.x, p.z) }
  }
  return null
}
export const greatState = () => ({
  held: all.reduce((n, q) => n + heldBy(q), 0),
  jobs: jobs.length,
  buildings: all.map((q) => ({ id: q.o.id, shut: shut.has(q.o.id), near: Object.keys(q.near), mix: { ...q.mix }, away: Math.round(q.away), triangles: q.g.children.filter((m) => m.isMesh && m.visible).reduce((n, m) => n + m.geometry.index.count / 3, 0) })),
})
