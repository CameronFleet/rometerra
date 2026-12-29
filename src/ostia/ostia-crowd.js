// The people of Ostia (W2): one mesh for each kind, near and distant, their limbs moved on the graphics card, so a
// whole crowd costs a dozen draw calls. Walkers keep to the streets of ostia.js, between what blocks them; the rest
// stand at their work. Also the gulls and the street dogs.
import * as T from 'three'
import { kit, spot, peopleLift } from '../../art.js'
import { streetOn } from '../people/folk.js'
import { harbourFolk } from '../people/folk-crowd.js'
import { regionWalkable } from '../map/regions.js'
import { STREETS, FOLK, CX, ostia } from './ostia.js'
const { person, box, cyl, rock, batch } = kit
// [tunic, hair, skin] of the distant figure
const KINDS = {
  porter: [0xb1976d, 0x5c341f, 0xcd8554], vendor: [0xf1b946, 0x492421, 0xc28256], fuller: [0x567868, 0x322622, 0x944631], runner: [0x387b87, 0x803c25, 0xea976b],
  nia: [0x257883, 0x492421, 0x9b5435], eques: [0xf5dfbc, 0x492421, 0xa86745], veteran: [0xf5dfbc, 0x999286, 0x9f5538], gaius: [0xcc643c, 0x53433a, 0xab6041],
}
export const POSES = { walk: 0, carry: 1, work: 2, stand: 3, haul: 4 }
// A figure's five pieces as one geometry; `part` says which limb a corner belongs to (0 body, 1 to 4 limbs, 5 wing).
function merge(g, part = 0) {
  g.updateMatrixWorld(true)
  const at = [],
    colour = [],
    which = []
  const v = new T.Vector3()
  let limb = 0
  g.traverse((m) => {
    if (!m.isMesh) return
    const p = m.geometry.attributes.position,
      c = m.geometry.attributes.color,
      n = part || limb++
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)
      at.push(v.x, v.y, v.z)
      colour.push(c.getX(i) * 255, c.getY(i) * 255, c.getZ(i) * 255, n)
    }
    m.geometry.dispose()
  })
  return geometry(at, colour)
}
function geometry(at, colour) {
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  const four = new T.InterleavedBuffer(Uint8Array.from(colour, (v) => Math.max(0, Math.min(255, Math.round(v)))), 4)
  g.setAttribute('color', new T.InterleavedBufferAttribute(four, 3, 0, true))
  g.setAttribute('part', new T.InterleavedBufferAttribute(four, 1, 3, false))
  return g
}
function plain([cloth, hair, skin]) {
  const g = new T.Group()
  cyl(0, 0.92, 0, 0.44, 1.08, cloth, 7, 0.74)
  cyl(0, 0.94, 0, 0.42, 0.1, 0x6b3d24, 6, 1)
  cyl(0, 1.8, 0.02, 0.34, 0.68, skin, 7, 1.08)
  rock(0, 2.1, -0.05, 0.45, 0.28, 0.44, hair)
  rock(0, 1.9, -0.2, 0.39, 0.32, 0.26, hair)
  batch(g)
  for (const s of [-1, 1]) {
    box(s * 0.46, 1.1, 0, 0.24, 0.62, 0.26, skin)
    batch(g)
    box(s * 0.18, 0.33, 0.02, 0.25, 0.66, 0.32, skin)
    batch(g)
  }
  g.scale.setScalar(0.92)
  return merge(g)
}
// Kept from trip to trip: a few kilobytes each, and shaders are slow to build again on a phone. view.js throws a
// region's materials away; these say no.
class Figures extends T.MeshStandardMaterial {
  constructor() {
    super({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
    this.now = { value: 0 }
  }
  dispose() {}
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    shader.uniforms.now = this.now
    shader.uniforms.lift = peopleLift
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float lift;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vec3(.8,.92,1.3)*lift;')
    // gait: phase, swing of the legs, pose, a number of his own
    shader.vertexShader = ('attribute float part;attribute vec4 gait;uniform float now;\n' + shader.vertexShader).replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      int limb=int(part+.5),pose=int(gait.z+.5);
      float swing=sin(gait.x)*gait.y;
      if(limb==5){transformed.y+=abs(position.x)*(sin(now*7.+gait.w)*.62+.12)*gait.y;}
      else if(limb>0){
        bool arm=limb==1||limb==3;
        float a=(limb==1||limb==4)?swing:-swing;
        if(arm){
          if(pose==1&&limb==3)a=-2.75;
          else if(pose==2)a=-.95+.42*sin(now*3.1+gait.w+(limb==3?1.4:0.));
          else if(pose==3)a=.06*sin(now*1.3+gait.w);
          else if(pose==4)a=-1.35+.2*sin(now*2.+gait.w);
        }
        float py=arm?1.27:.607,c=cos(a),s=sin(a);
        vec2 q=vec2(transformed.y-py,transformed.z);
        transformed.yz=vec2(q.x*c-q.y*s+py,q.x*s+q.y*c);
      }else{
        float lean=pose==2?.1+.07*sin(now*3.1+gait.w):pose==4?.16:0.;
        transformed.z+=max(0.,transformed.y-.7)*lean;
        transformed.y+=.012*sin(now*2.2+gait.w);
      }
      if(limb<5)transformed.y+=.05*abs(swing);`,
    )
  }
}
let skin = null
const looks = new Map() // kind -> [near, far] arrays, made on the first trip
function looksOf(id) {
  if (!looks.has(id)) {
    const p = person(id)
    const pair = [merge(p.g), plain(KINDS[id])]
    looks.set(id, pair.map((g) => ({ at: g.attributes.position.array, tint: g.attributes.color.data.array })))
  }
  return looks.get(id).map(({ at, tint }) => {
    const g = new T.InstancedBufferGeometry(),
      four = new T.InterleavedBuffer(tint, 4)
    g.setAttribute('position', new T.BufferAttribute(at, 3))
    g.setAttribute('color', new T.InterleavedBufferAttribute(four, 3, 0, true))
    g.setAttribute('part', new T.InterleavedBufferAttribute(four, 1, 3, false))
    return g
  })
}
const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
// Every two metres of a street: where it runs, and how far to each side of its middle a man can walk.
function lanes() {
  const out = STREETS.map((q) => {
    const pts = []
    for (let i = 0; i < q.at.length - 1; i++) {
      const [a, b] = [q.at[i], q.at[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(l / 2))
      for (let j = i ? 1 : 0; j <= n; j++) pts.push({ x: CX + a[0] + ((b[0] - a[0]) * j) / n, z: a[1] + ((b[1] - a[1]) * j) / n, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l })
    }
    const open = (p, o) => regionWalkable(ostia, Math.round(p.x - p.dz * o), Math.round(p.z + p.dx * o))
    for (const p of pts) {
      p.lo = p.hi = 0
      while (p.lo > -q.w / 2 + 0.5 && open(p, p.lo - 0.75)) p.lo -= 0.5
      while (p.hi < q.w / 2 - 0.5 && open(p, p.hi + 0.75)) p.hi += 0.5
    }
    return { pts, joins: [[], []] }
  })
  out.forEach((q) =>
    [q.pts[0], q.pts.at(-1)].forEach((e, end) =>
      out.forEach((r) => {
        r.pts.forEach((p, i) => {
          const d = Math.hypot(p.x - e.x, p.z - e.z)
          const had = q.joins[end].find((j) => j.lane === r)
          if (d < 5 && r !== q && (!had || d < had.d)) had ? Object.assign(had, { i, d }) : q.joins[end].push({ lane: r, i, d })
        })
      }),
    ),
  )
  return out
}
export function crowd(root, gullLook, loads) {
  skin ??= new Figures()
  const material = skin
  const ids = Object.keys(KINDS)
  const make = (g, n) => {
    const gait = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4),
      m = new T.InstancedMesh(g, material, n)
    gait.setUsage(T.DynamicDrawUsage)
    g.setAttribute('gait', gait)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.castShadow = false
    m.count = 0
    root.add(m)
    return { m, gait, n: 0, max: n }
  }
  // (people with looks of their own: folk-crowd.js; ?folk=old: the eight figures there were)
  const own = streetOn() && harbourFolk(root, peopleLift)
  const kinds = own ? {} : Object.fromEntries(ids.map((id) => [id, looksOf(id).map((g, far) => make(g, far ? 24 : 6))]))
  const carried = loads.map((g) => make(g, 26))
  const flock = make(gullLook, 26)
  const streets = lanes()
  const walkers = []
  const total = streets.reduce((n, q) => n + q.pts.length, 0)
  for (let i = 0; i < 130; i++) {
    let k = Math.floor(hash(i) * total),
      q = streets.find((s) => (k -= s.pts.length) < 0)
    const heading = hash(i + 0.5) < 0.5 ? 1 : -1
    walkers.push({ lane: q, at: hash(i + 0.2) * (q.pts.length - 1), way: heading, side: (hash(i + 0.7) - 0.5) * 6, off: 0, pace: 1.1 + hash(i + 0.3) * 0.7, id: ids[i % 8], size: 0.86 + hash(i + 0.9) * 0.14, load: i % 8 === 0 ? 1 + (i % 16 ? 1 : 0) : 0, seed: i * 1.7, phase: i, yaw: 0, rest: 0 })
  }
  const still = FOLK.map((q, i) => ({ ...q, size: 0.88 + hash(i + 40) * 0.12, seed: i * 2.3, phase: 0 }))
  if (own) walkers.forEach((w, i) => (w.who = own.walker(i))), still.forEach((w, i) => (w.who = own.placed(w.id, i)))
  // Dogs: small, and glad to be there.
  const contact = spot(new T.Group(), 0, 0, 1, 1)
  const shades = new T.InstancedMesh(contact.geometry, contact.material, 80)
  shades.instanceMatrix.setUsage(T.DynamicDrawUsage)
  shades.frustumCulled = false
  shades.count = 0
  root.add(shades)
  const o = new T.Object3D(),
    flat = new T.Object3D()
  flat.rotation.x = -Math.PI / 2
  let drawn = 0
  function put(set, x, y, z, yaw, size, phase, swing, pose, seed, pitch = 0) {
    if (set.n >= set.max) return false
    o.position.set(x, y, z)
    o.rotation.set(pitch, yaw, 0, 'YXZ')
    o.scale.setScalar(size)
    o.updateMatrix()
    set.m.setMatrixAt(set.n, o.matrix)
    set.gait.setXYZW(set.n++, phase, swing, pose, seed)
    return true
  }
  const near = []
  function show(a, x, z, yaw, swing, pose, d) {
    near.push({ a, x, z, yaw, swing, pose, d })
  }
  const all = [...Object.values(kinds).flat(), ...carried, flock]
  return {
    get triangles() {
      const theirs = own ? Object.values(own.folk.kinds).reduce((n, k) => n + (k.m ? (k.n * k.m.geometry.index.count) / 3 : 0), 0) : 0
      return theirs + all.reduce((n, q) => n + (q.n * q.m.geometry.attributes.position.count) / 3, 0)
    },
    get drawn() {
      return drawn
    },
    material,
    update(p, t, dt, clearView) {
      material.now.value = t
      near.length = 0
      for (const w of walkers) {
        const { lane } = w,
          i = Math.min(lane.pts.length - 2, Math.floor(w.at)),
          f = w.at - i,
          a = lane.pts[i],
          b = lane.pts[i + 1]
        const x = a.x + (b.x - a.x) * f,
          z = a.z + (b.z - a.z) * f
        const d = Math.hypot(x - p.x, z - p.z)
        // Far off, they go on in longer strides of time but are not drawn.
        const lo = Math.max(a.lo, b.lo),
          hi = Math.min(a.hi, b.hi)
        const want = Math.max(lo, Math.min(hi, w.side * w.way))
        const drift = Math.max(-1, Math.min(1, want - w.off)) * Math.min(1, dt * 1.4)
        w.off = Math.max(lo - 0.2, Math.min(hi + 0.2, w.off + drift))
        const speed = w.rest > 0 ? 0 : w.pace
        w.rest = Math.max(0, w.rest - dt)
        w.at += (w.way * speed * dt) / 2
        w.phase += speed * dt * 3.7
        if (w.at <= 0 || w.at >= lane.pts.length - 1) {
          const end = w.at <= 0 ? 0 : 1
          w.at = Math.max(0, Math.min(lane.pts.length - 1, w.at))
          const on = lane.joins[end],
            j = on[Math.floor(Math.random() * on.length)]
          if (!j) w.way *= -1
          else {
            // Step on to the next street where he stands on this one.
            const px = x - a.dz * w.off,
              pz = z + a.dx * w.off
            w.lane = j.lane
            w.at = j.i
            w.way = j.i < 2 ? 1 : j.i > j.lane.pts.length - 3 ? -1 : Math.random() < 0.5 ? 1 : -1
            const q = j.lane.pts[Math.min(j.lane.pts.length - 1, j.i)]
            w.off = Math.max(q.lo, Math.min(q.hi, -(px - q.x) * q.dz + (pz - q.z) * q.dx))
            if (Math.random() < 0.2) w.rest = 1 + Math.random() * 4
            if (d < 82) w.slide = { x: px, z: pz, left: 1 }
          }
        }
        if (d > 80) continue
        let gx = x - a.dz * w.off,
          gz = z + a.dx * w.off
        if (w.slide) {
          // Changing streets: over a second he crosses to his new line.
          w.slide.left -= dt * 0.9
          if (w.slide.left <= 0) w.slide = null
          else (gx += (w.slide.x - gx) * w.slide.left), (gz += (w.slide.z - gz) * w.slide.left)
        }
        // Lucius has the right of way: they pass to one side of him.
        const near2 = Math.hypot(gx - p.x, gz - p.z)
        if (near2 < 1.7 && near2 > 0.01) {
          const k = (1.7 - near2) / near2
          const [ux, uz] = [gx + (gx - p.x) * k, gz + (gz - p.z) * k]
          if (regionWalkable(ostia, Math.round(ux), Math.round(uz))) (gx = ux), (gz = uz)
        }
        const heading = Math.atan2(a.dx * w.way, a.dz * w.way)
        w.yaw += Math.atan2(Math.sin(heading - w.yaw), Math.cos(heading - w.yaw)) * Math.min(1, dt * 6)
        const edge = clearView?.watch?.(w, gx, gz)
        if (edge) show(w, edge.x, edge.z, edge.yaw, 0, POSES.stand, d)
        else if (edge !== false) show(w, gx, gz, w.yaw, speed ? 0.5 : 0, w.load ? POSES.carry : POSES.walk, d)
      }
      for (const q of still) {
        const d = Math.hypot(q.x - p.x, q.z - p.z)
        if (d < 80) show(q, q.x, q.z, q.yaw, 0, POSES[q.pose] ?? 3, d)
      }
      near.sort((a, b) => a.d - b.d)
      for (const s of all) s.n = 0
      if (own) own.begin()
      let full = 0,
        spots = 0
      for (const q of near) {
        if (!clearView(q.x, q.z)) {
          const [fine, far] = own ? [] : kinds[q.a.id]
          const size = q.a.size * Math.min(1, (80 - q.d) / 8)
          const lift = 0.07 + (q.a.y || 0)
          if (own) own.put(q.a.who, q.x, lift, q.z, q.yaw, size, q.a.phase, q.swing, q.pose, q.a.seed ?? q.a.phase0 ?? 0, t, !(q.d < 34 && full++ < 14))
          const close = !own && q.d < 34 && full < 10 && put(fine, q.x, lift, q.z, q.yaw, size, q.a.phase, q.swing, q.pose, q.a.seed)
          if (close) full++
          else if (!own && !put(far, q.x, lift, q.z, q.yaw, size, q.a.phase, q.swing, q.pose, q.a.seed)) continue
          if (q.a.load) put(carried[q.a.load - 1], q.x + Math.cos(q.yaw) * 0.3 * size, lift + 1.72 * size, q.z - Math.sin(q.yaw) * 0.3 * size, q.yaw + (q.a.load === 2 ? Math.PI / 2 : 0), size, 0, 0, 9, 0)
          if (spots < 80 && !q.a.y) {
            flat.position.set(q.x, 0.06, q.z)
            flat.scale.set(1.7 * size, 1.25 * size, 1)
            flat.updateMatrix()
            shades.setMatrixAt(spots++, flat.matrix)
          }
        }
      }
      drawn = near.length
      // Gulls: two flocks wheeling over the quay and the beach, and some that have found a post to stand on.
      for (let i = 0; i < 18; i++) {
        const u = t * (0.2 + (i % 5) * 0.018) + i * 1.3,
          beach = i % 2,
          r = 13 + (i % 6) * 4
        put(flock, CX + (beach ? -214 : 20 + (i % 4) * 36) + Math.cos(u) * r, 9 + (i % 7) * 1.5 + Math.sin(u * 2.3), (beach ? 60 + (i % 5) * 16 : -122) + Math.sin(u) * r * 0.8, -u, 1.05, 0, 0.55 + 0.45 * Math.sin(t * 0.7 + i), 0, i * 1.9)
      }
      for (let i = 0; i < 8; i++) put(flock, CX - 132 + i * 36, 1.14, -111.2, i * 2.2, 0.85, 0, 0.02, 0, i)
      if (own) own.end()
      for (const s of all) {
        s.m.count = s.n
        s.m.visible = s.n > 0
        s.m.instanceMatrix.needsUpdate = s.gait.needsUpdate = s.n > 0
      }
      shades.count = spots
      shades.instanceMatrix.needsUpdate = true
    },
  }
}
