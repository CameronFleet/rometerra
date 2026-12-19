// Round 14: draws the road traffic from traffic.js. Every figure, beast, cart
// body and wheel is one instance in a shared InstancedMesh, so the whole
// flow costs a few dozen draw calls however many are on the street. Walkers
// use three baked stride poses (a flip-book) instead of jointed rigs; beyond
// 40 m they hold one pose and lose their contact shadow; past the fog they
// are not drawn at all.
import * as T from 'three'
import { kit } from './art.js'
import { elevation } from './geography.js'
import { lift } from './viae.js'
import { traffic, network, CAPS, trafficHour } from './traffic.js'
import { walkable } from './world.js'
import { arena } from './boss-data.js'

const { box, rock, cyl, vase, batch, person, rigid, colours } = kit
const { stone, ivory, trim, shadow, brick, wood, dark, wine, gold } = colours
const pi = Math.PI

// Merge a posed person into one geometry in its own space.
function bake(a) {
  a.g.position.set(0, 0, 0)
  a.g.rotation.set(0, 0, 0)
  a.g.updateMatrixWorld(true)
  const inv = a.g.matrixWorld.clone().invert()
  const pos = [],
    col = [],
    nor = []
  const m = new T.Matrix4(),
    nm = new T.Matrix3()
  a.g.traverse((o) => {
    if (!o.isMesh) return
    m.multiplyMatrices(inv, o.matrixWorld)
    nm.getNormalMatrix(m)
    const g = o.geometry
    const P = g.getAttribute('position'),
      C = g.getAttribute('color'),
      N = g.getAttribute('normal')
    const v = new T.Vector3()
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      if (C) col.push(C.getX(i), C.getY(i), C.getZ(i))
      else col.push(1, 1, 1)
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize()
      nor.push(v.x, v.y, v.z)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  return geo
}
// Three stride poses for one look: right leg forward, standing, left forward.
function walker(id, extra) {
  return [0.48, 0, -0.48].map((stride) => {
    const a = person(id)
    a.limbs.forEach((l, j) => (l.rotation.x = (j === 1 || j === 2 ? stride : -stride) - 0.05))
    if (extra) extra(a, stride)
    return bake(a)
  })
}
// Loose geometry from the art kit's buffer.
function built(draw) {
  draw()
  const holder = new T.Group()
  return batch(holder).geometry
}
// An amphora on the near shoulder, steadied by the right arm.
function shoulderJar(a) {
  vase(0, 0, 0, 0.3, brick)
  const jar = batch(a.body, 0.32, 1.55, -0.05)
  jar.rotation.z = -0.5
  a.limbs[2].rotation.x = -2.6
}
function beast(ox) {
  // Plain blocky ox or mule, legs in two strides; built facing +z.
  const coat = ox ? 0xd8c7a6 : 0x6e4e3a
  const poses = [0.42, -0.42].map((swing) =>
    built(() => {
      rock(0, 1.05, 0, ox ? 0.52 : 0.36, ox ? 0.5 : 0.38, ox ? 1.05 : 0.86, coat)
      rock(0, ox ? 1.15 : 1.36, ox ? 1.05 : 0.86, ox ? 0.3 : 0.2, ox ? 0.32 : 0.36, 0.38, coat, ox ? 0 : -0.5)
      if (ox) for (const s of [-1, 1]) cyl(s * 0.33, 1.42, 1.0, 0.05, 0.38, ivory, 6, 0.4, s * 1.1)
      else for (const s of [-1, 1]) rock(s * 0.12, 1.8, 0.9, 0.06, 0.26, 0.07, coat)
      rock(0, 1.0, ox ? 1.33 : 1.12, 0.17, 0.15, 0.13, dark)
      for (const [x, z, ph] of [
        [-0.25, 0.7, 1],
        [0.25, 0.7, -1],
        [-0.25, -0.75, -1],
        [0.25, -0.75, 1],
      ]) {
        const tilt = swing * ph
        box(x, 0.42, z + Math.sin(tilt) * 0.3, ox ? 0.18 : 0.12, 0.84, ox ? 0.2 : 0.14, coat, 0, 0, tilt)
        box(x, 0.04, z + Math.sin(tilt) * 0.56, ox ? 0.2 : 0.14, 0.1, ox ? 0.22 : 0.16, dark)
      }
      box(0, 0.9, -1.0, 0.06, 0.55, 0.06, dark, 0, 0, -0.2)
    }),
  )
  return poses
}

export function trafficView(scene, { phone = innerWidth < 720 } = {}) {
  // No traffic in the Cacus fire pit or through the balneum's rooms.
  const quiet = (x, z) => Math.hypot(x - arena.x, z - arena.z) < 34 || (x > 70 && x < 100 && z > 7 && z < 43)
  const net = network({ check: (x, z) => walkable(Math.round(x), Math.round(z)) && !quiet(x, z) })
  const sim = traffic({ net, caps: phone ? CAPS.phone : CAPS.desktop })
  const max = (phone ? CAPS.phone : CAPS.desktop)
  const pools = new Map()
  function pool(key, geo, n, mat = rigid) {
    const m = new T.InstancedMesh(geo, mat, n)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = true
    m.count = 0
    m.visible = false
    scene.add(m)
    pools.set(key, { m, n: 0 })
  }
  // Walkers: kind -> list of looks, each three poses.
  const looks = {
    citizen: [walker('passer'), walker('walker')],
    amphora: [walker('porter', (a) => shoulderJar(a))],
    porter: [walker('porter')],
    soldier: [walker('soldier')],
    vendor: [walker('vendor')],
    toga: [walker('eques'), walker('veteran')],
    woman: [walker('nia')],
    bearer: [walker('runner')],
  }
  const footCap = max.foot + max.wheeled * 6
  for (const [kind, list] of Object.entries(looks))
    list.forEach((poses, li) => poses.forEach((g, pi2) => pool(kind + li + ':' + pi2, g, kind === 'citizen' ? footCap : kind === 'bearer' ? max.wheeled * 6 : Math.ceil(max.foot * 0.6))))
  const W = max.wheeled
  // Vehicles.
  const ox = beast(true),
    mule = beast(false)
  ox.forEach((g, i) => pool('ox:' + i, g, W * 2))
  mule.forEach((g, i) => pool('mule:' + i, g, W * 2))
  pool(
    'plaustrum',
    built(() => {
      box(0, 1.0, 0, 1.75, 0.16, 3.0, wood)
      for (const s of [-1, 1]) box(s * 0.85, 1.32, 0, 0.1, 0.5, 3.0, 0x6f3a22)
      box(0, 0.95, 2.6, 0.14, 0.12, 2.4, wood) // pole to the yoke
      box(0, 1.45, 3.75, 1.7, 0.12, 0.14, wood) // yoke
      // Load: squared tufa blocks for a temple (exempt from the day ban).
      for (const [x, z] of [[-0.4, -0.7], [0.4, -0.7], [0, 0.6]]) box(x, 1.38, z, 0.7, 0.6, 0.9, 0xc9b48a)
    }),
    W,
  )
  pool(
    'carrus',
    built(() => {
      box(0, 0.95, 0, 1.45, 0.14, 2.4, wood)
      for (const s of [-1, 1]) box(s * 0.7, 1.2, 0, 0.08, 0.38, 2.4, brick)
      for (const s of [-1, 1]) box(s * 0.5, 1.15, 2.2, 0.07, 0.08, 2.2, wood) // shafts
      for (let i = -1; i <= 1; i++) for (const z of [-0.6, 0.5]) rock(i * 0.42, 1.35, z, 0.26, 0.24, 0.3, 0xd9c08d) // sacks
      vase(0.35, 1.0, 0.0, 0.26)
    }),
    W,
  )
  pool(
    'handcart',
    built(() => {
      box(0, 0.62, 0.1, 0.95, 0.1, 1.3, wood)
      for (const s of [-1, 1]) {
        box(s * 0.46, 0.78, 0.1, 0.06, 0.26, 1.3, wood)
        box(s * 0.32, 0.72, -1.0, 0.06, 0.06, 1.1, wood, 0, 0, -0.18)
      }
      for (const x of [-0.24, 0.24]) vase(x, 0.66, 0.2, 0.22)
      rock(0, 0.85, 0.55, 0.28, 0.22, 0.25, 0xc2a36d)
    }),
    W,
  )
  pool(
    'litter',
    built(() => {
      box(0, 1.25, 0, 0.9, 0.12, 1.8, wood)
      box(0, 1.55, 0, 0.92, 0.5, 1.8, wine)
      box(0, 2.0, 0, 1.02, 0.08, 1.95, gold)
      for (const sx of [-0.44, 0.44]) for (const sz of [-0.86, 0.86]) box(sx, 1.68, sz, 0.06, 0.62, 0.06, wood)
      for (const s of [-1, 1]) box(s * 0.56, 1.32, 0, 0.07, 0.07, 3.4, wood)
      for (const s of [-1, 1]) box(s * 0.47, 1.6, 0, 0.02, 0.46, 1.4, ivory)
    }),
    W,
  )
  pool(
    'disc',
    built(() => {
      cyl(0, 0, 0, 0.62, 0.16, wood, 12, 1, pi / 2)
      cyl(0, 0, 0, 0.2, 0.2, dark, 8, 1, pi / 2)
      box(0, 0, 0, 0.18, 1.1, 0.12, shadow)
    }),
    W * 2,
  )
  pool(
    'spoke',
    built(() => {
      cyl(0, 0, 0, 0.5, 0.1, dark, 14, 1, pi / 2)
      cyl(0, 0, 0, 0.44, 0.12, wood, 14, 1, pi / 2)
      for (let j = 0; j < 4; j++) box(0, 0, 0, 0.13, 0.08, 0.86, trim, 0, 0, (j * pi) / 4)
    }),
    W * 2,
  )
  pool(
    'small',
    built(() => {
      cyl(0, 0, 0, 0.32, 0.08, wood, 10, 1, pi / 2)
      for (let j = 0; j < 2; j++) box(0, 0, 0, 0.1, 0.06, 0.58, trim, 0, 0, (j * pi) / 2)
    }),
    W * 2,
  )
  const shade = new T.MeshBasicMaterial({ map: kit.shade, transparent: true, depthWrite: false })
  const flat = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
  pool('shadow', flat, footCap + W * 3, shade)

  const M = new T.Matrix4(),
    L = new T.Matrix4(),
    R = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    v = new T.Vector3(),
    s = new T.Vector3()
  function put(key, matrix) {
    const P = pools.get(key)
    if (!P || P.n >= P.m.instanceMatrix.count) return
    P.m.setMatrixAt(P.n++, matrix)
  }
  function base(a, y = 0, scale = 1) {
    q.setFromAxisAngle(up, a.yaw)
    v.set(a.x, elevation(a.x, a.z) + lift(a.x, a.z) + y, a.z)
    s.setScalar(scale)
    return M.compose(v, q, s)
  }
  // A part at a local offset (x across, y, z forward), optionally a rolling wheel.
  function part(key, x, y, z, roll = 0, scale = 1) {
    L.makeTranslation(x, y, z)
    if (roll) L.multiply(R.makeRotationX(roll))
    if (scale !== 1) L.scale(s.setScalar(scale))
    put(key, L.premultiply(M))
  }
  function shadowAt(x, z, w, d, yaw) {
    q.setFromAxisAngle(up, yaw)
    // The shadow material follows the terrain in its vertex shader already.
    v.set(x, lift(x, z) + 0.072, z)
    s.set(w, 1, d)
    put('shadow', M.compose(v, q, s))
  }
  const stride = (ph, near) => (near ? (Math.sin(ph) > 0.35 ? 0 : Math.sin(ph) < -0.35 ? 2 : 1) : 1)
  // Pool names, made once: walker key[kind][look][pose].
  const keys = {}
  for (const [kind, list] of Object.entries(looks)) keys[kind] = list.map((_, li) => [0, 1, 2].map((pz) => kind + li + ':' + pz))
  const bearers = [
    [-0.56, 1.35, 0],
    [0.56, 1.35, 1],
    [-0.56, -1.35, 1],
    [0.56, -1.35, 0],
  ]
  let last = 0,
    hour = trafficHour(),
    hourClock = 0
  const loc = new T.Vector3()
  function update(p, t, dt, busy, intercept, indoor = false) {
    if (indoor) {
      for (const P of pools.values()) P.m.visible = false
      last = 0
      return
    }
    const now = performance.now()
    const frameMs = last ? now - last : null
    last = now
    hourClock -= dt
    if (hourClock <= 0) {
      hourClock = 30
      hour = trafficHour()
    }
    sim.step(dt, p, { hour, busy, frameMs })
    for (const P of pools.values()) P.n = 0
    for (const a of sim.agents) {
      const dx = a.x - p.x,
        dz = a.z - p.z
      const d = Math.hypot(dx, dz)
      if (d > 72) continue
      const near = d < 40
      const scale = 0.86 + (a.variant % 3) * 0.05
      if (a.foot) {
        if (intercept(a.x, a.z)) continue
        const k = keys[a.kind]
        base(a, 0.067, scale)
        put(k[a.variant % k.length][stride(a.phase, near)], M)
        if (near) shadowAt(a.x, a.z, 1.6 * scale, 1.2 * scale, a.yaw)
        continue
      }
      if (intercept(a.x, a.z, a.w)) continue
      base(a, 0.067)
      const step = near ? (Math.sin(a.phase) > 0 ? 0 : 1) : 0
      if (a.kind === 'oxcart') {
        part('plaustrum', 0, 0, -1.2)
        for (const sx of [-1, 1]) part('disc', sx * 1.02, 0.62, -1.2, a.roll)
        for (const sx of [-0.55, 0.55]) part(step ? 'ox:1' : 'ox:0', sx, 0, 2.2)
        part(keys.citizen[0][stride(a.phase + 1, near)], 1.35, 0, 2.6)
        if (near) shadowAt(a.x, a.z, 3.2, 6.2, a.yaw)
      } else if (a.kind === 'mulecart') {
        part('carrus', 0, 0, -1)
        for (const sx of [-1, 1]) part('spoke', sx * 0.85, 0.5, -1, a.roll * 1.2)
        part(step ? 'mule:1' : 'mule:0', 0, 0, 1.75)
        part(keys.citizen[1][stride(a.phase, near)], -1.1, 0, 1.3)
        if (near) shadowAt(a.x, a.z, 2.6, 5, a.yaw)
      } else if (a.kind === 'handcart') {
        part('handcart', 0, 0, 0.35)
        for (const sx of [-1, 1]) part('small', sx * 0.56, 0.32, 0.4, a.roll * 1.7)
        part(keys.porter[0][stride(a.phase, near)], 0, 0, -1.0)
        if (near) shadowAt(a.x, a.z, 1.8, 2.8, a.yaw)
      } else if (a.kind === 'litter') {
        part('litter', 0, 0, 0)
        for (const [sx, sz, k] of bearers) part(keys.bearer[0][stride(a.phase + k * pi, near)], sx, 0, sz)
        if (near) shadowAt(a.x, a.z, 2.2, 3.6, a.yaw)
      }
    }
    for (const P of pools.values()) {
      P.m.count = P.n
      P.m.visible = P.n > 0
      if (P.n) P.m.instanceMatrix.needsUpdate = true
    }
    // Lucius is nudged clear by a cart he walks into, onto open ground only.
    const nx = sim.nudge.x,
      nz = sim.nudge.z
    if (nx || nz) {
      const x = p.x + nx,
        z = p.z + nz
      if (walkable(Math.round(x), Math.round(z))) {
        p.x = x
        p.z = z
      }
    }
  }
  const stats = () => ({ ...sim.stats(), hour: +hour.toFixed(2), draws: [...pools.values()].filter((P) => P.n).length })
  return { update, sim, stats }
}
