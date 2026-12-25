// Round 14: draws the road traffic from traffic.js. Every figure, beast, cart
// body and wheel is one instance in a shared InstancedMesh, so the whole
// flow costs a few dozen draw calls however many are on the street. Walkers
// use three baked stride poses (a flip-book) instead of jointed rigs; beyond
// 40 m they hold one pose and lose their contact shadow; past the fog they
// are not drawn at all.
import * as T from 'three'
import { beastPose, hoofPose, soleHeight, walkPose, wheelAngle, wheelHeight, dogPose, tailWag } from './animation.js'
import { kit } from './art.js'
import { elevation } from './geography.js'
import { lift } from './viae.js'
import { sight, CROWD_MOST } from './detail.js'
import { traffic, network, CAPS, trafficHour } from './traffic.js'
import { atWorkshop, bathOrigin, walkable } from './world.js'
import { arena } from './boss-data.js'
// Easter egg: Bernese mountain dogs roaming and pulling milk carts.
import { bernerPoses, bernerTail, tailMount, milkCart, cartLayout } from './berner-model.js'
import { roamers, avoidList } from './berners.js'
import { sites, shopAt } from './world.js'
import { places } from './registry.js'
import './quests/index.js' // registers the Hearth places the dogs keep clear of

const { box, rock, cyl, vase, batch, person, rigid, colours } = kit
const { stone, ivory, trim, shadow, brick, wood, dark, wine, gold } = colours
const pi = Math.PI
// The Berners are drawn a little larger than life so they read on a phone.
const BIG = 1.12

// Merge a posed person into one geometry in its own space.
function bake(g) {
  g.position.set(0, 0, 0)
  g.rotation.set(0, 0, 0)
  g.updateMatrixWorld(true)
  const inv = g.matrixWorld.clone().invert()
  const pos = [],
    col = [],
    nor = []
  const m = new T.Matrix4(),
    nm = new T.Matrix3()
  g.traverse((o) => {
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
const strides = [0.516, 0, -0.516]
function poseWalker(a, stride) {
  a.limbs.forEach((limb, j) => {
    const angle = j === 1 || j === 2 ? stride : -stride
    limb.rotation.x = angle
    if (j % 2) limb.position.y = soleHeight(angle)
  })
}
function walker(id, extra, load) {
  // Reuse the same random clothing and haircut across all three poses.
  const a = person(id)
  if (load) load(a)
  return strides.map((stride) => {
    poseWalker(a, stride)
    if (extra) extra(a, stride)
    return bake(a.g)
  })
}
// Bake both sides together so opposite arms can carry the poles in one pool.
export function bearerPair() {
  const pair = new T.Group()
  const men = [-1, 1].map((side) => {
    const a = person('runner', false, { bearer: side })
    const root = new T.Group()
    root.add(...a.g.children)
    root.position.x = -side * 0.92
    pair.add(root)
    const arm = side > 0 ? 2 : 0
    a.limbs[arm].position.x = side * 0.43
    a.joints[arm].rotation.x = -1.83
    return { a, arm }
  })
  return strides.map((stride) => {
    for (const { a, arm } of men) {
      poseWalker(a, stride)
      a.limbs[arm].rotation.x = -0.99
    }
    return bake(pair)
  })
}
// Loose geometry from the art kit's buffer.
function built(draw) {
  draw()
  const holder = new T.Group()
  return batch(holder).geometry
}
// The porter steadies the amphora on the left shoulder.
function shoulderJar(a) {
  vase(0, 0, 0, 0.3, brick)
  const jar = batch(a.body, 0.55, 1.43, 0.03)
  jar.rotation.z = -0.6
}
export function beast(ox) {
  // Local +Z is forward. The yoke travels with the cart, the pad with the mule.
  const coat = ox ? 0xd8c7a6 : 0x87654d
  return [0, 1, 2, 3].map((pose) =>
    built(() => {
      const nod = (pose % 2 ? 1 : -1) * (ox ? 0.018 : 0.035)
      if (ox) {
        rock(0, 1.05, 0, 0.54, 0.55, 1.03, coat)
        cyl(0, 1.12, 0.74, 0.37, 0.78, coat, 6, 0.79, 0, 0, 1.72)
        cyl(0, 1 + nod, 1.14, 0.31, 0.6, coat, 6, 0.67, 0, 0, 2.22)
        box(0, 0.79 + nod, 1.41, 0.38, 0.22, 0.23, shadow, 0, 0, 0.2)
        box(0, 1.09 + nod, 1.21, 0.53, 0.06, 0.07, dark)
        for (const side of [-1, 1])
          cyl(side * 0.33, 1.35 + nod, 1.04, 0.095, 0.4, ivory, 3, 0.17, -side * 1.04)
      } else {
        rock(0, 1.04, 0, 0.38, 0.41, 0.78, coat)
        cyl(0, 1.32, 0.59, 0.27, 0.7, coat, 6, 0.62, 0, 0, 0.58)
        box(0, 1.46, 0.45, 0.115, 0.62, 0.16, dark, 0, 0, 0.58)
        rock(0, 1.59 + nod, 0.91, 0.235, 0.285, 0.34, coat)
        box(0, 1.46 + nod, 1.16, 0.31, 0.24, 0.26, 0xc6ac89, 0, 0, 0.38)
        box(0, 1.65 + nod, 1, 0.435, 0.06, 0.07, dark)
        for (const side of [-1, 1])
          cyl(side * 0.145, 1.97 + nod, 0.82, 0.085, 0.49, coat, 5, 0.38, -side * 0.26, 0, -0.16)
        // Pad across the withers, shaft loops and a breast strap below the neck.
        box(0, 1.38, 0, 0.66, 0.12, 0.46, wine)
        for (const side of [-1, 1]) {
          box(side * 0.4, 1.23, 0, 0.09, 0.47, 0.15, wood, side * 0.54)
          box(side * 0.4, 1.13, 0.62, 0.06, 0.12, 0.47, dark, 0, -side * 0.48)
        }
        box(0, 1.13, 0.81, 0.61, 0.12, 0.07, dark)
      }
      // Left hind, left fore, right hind, right fore.
      for (let leg = 0; leg < 4; leg++) {
        const x = (leg < 2 ? 1 : -1) * (ox ? 0.28 : 0.19)
        const z = (leg % 2 ? 1 : -1) * (ox ? 0.6 : 0.44)
        const { forward, height, lifted } = hoofPose(pose, leg, ox)
        const ankle = z + forward
        if (!ox && lifted) {
          const knee = z + (leg % 2 ? 0.025 : -0.025)
          kit.legSection(x, 0.58, knee, 1.04, z, 0.11, 0.13, coat)
          kit.legSection(x, height, ankle, 0.58, knee, 0.11, 0.13, coat)
        } else kit.legSection(x, height, ankle, 1.04, z, ox ? 0.18 : 0.11, ox ? 0.19 : 0.13, coat)
        box(x, height, ankle, ox ? 0.21 : 0.145, 0.11, ox ? 0.23 : 0.17, dark)
      }
      if (ox) {
        box(0, 0.87, -0.9, 0.055, 0.68, 0.055, coat, 0, 0, 0.32)
        box(0, 0.48, -1.03, 0.105, 0.21, 0.12, dark, 0, 0, 0.32)
      } else {
        box(0, 0.93, -0.76, 0.06, 0.66, 0.06, coat, 0, 0, 0.675)
        cyl(0, 0.61, -1.01, 0.023, 0.26, 0x553628, 3, 3.5, 0, 0, 0.55)
      }
    }),
  )
}

export function trafficView(scene, { phone = innerWidth < 720 } = {}) {
  // No traffic in the Cacus fire pit or through the balneum's rooms.
  const quiet = (x, z) => atWorkshop(x, z) || Math.hypot(x - arena.x, z - arena.z) < 34 || (Math.abs(x - bathOrigin.x) < 15 && z > bathOrigin.z - 28 && z < bathOrigin.z + 8)
  const net = network({ check: (x, z) => walkable(Math.round(x), Math.round(z)) && !quiet(x, z) })
  const sim = traffic({ net, caps: phone ? CAPS.phone : CAPS.desktop })
  const max = Object.fromEntries(Object.entries(phone ? CAPS.phone : CAPS.desktop).map(([k, n]) => [k, Math.ceil(n * CROWD_MOST)])) // (room for the slider's most)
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
    amphora: [walker('porter', (a) => a.limbs[2].rotation.set(-2.46, 0, 0.5), shoulderJar)],
    // A short swing along the handles lets the same porter walk empty-handed.
    porter: [walker('porter', (a, stride) => {
      a.limbs[0].rotation.x = -0.32 - stride * 0.32
      a.limbs[2].rotation.x = -0.32 + stride * 0.32
    })],
    soldier: [walker('soldier')],
    vendor: [walker('vendor')],
    toga: [walker('eques'), walker('veteran')],
    woman: [walker('nia')],
    bearer: [bearerPair()],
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
      box(0, 0.75, 0, 2, 0.36, 0.22, wood)
      // The cart origin is 1.2 m aft of the agent. Meet the necks at +2.36.
      box(0, 1.215, 2.48, 0.14, 0.13, 2.24, wood, 0, 0, -0.2)
      box(0, 1.43, 3.56, 1.98, 0.16, 0.22, wood)
      for (const s of [-1, 1]) box(s * 0.88, 1.2, 3.56, 0.09, 0.54, 0.12, dark)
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
      box(0, 0.67, 0, 1.7, 0.44, 0.19, wood)
      for (const x of [-0.33, 0.33])
        for (const z of [-0.77, 0.74]) rock(x, 1.25, z, 0.35, 0.28, 0.4, 0xd9c08d)
      // A squat storage jar between the two rows of grain sacks.
      cyl(0, 1.19, 0, 0.21, 0.34, brick, 8, 1.55)
      cyl(0, 1.47, 0, 0.325, 0.22, brick, 8, 0.62)
      cyl(0, 1.61, 0, 0.24, 0.06, shadow, 8)
    }),
    W,
  )
  pool(
    'handcart',
    built(() => {
      box(0, 0.62, 0.1, 0.95, 0.1, 1.3, wood)
      for (const s of [-1, 1]) {
        box(s * 0.46, 0.78, 0.1, 0.06, 0.26, 1.3, wood)
        box(s * 0.43, 0.76, -0.88, 0.06, 0.06, 0.84, wood, 0, 0, 0.14)
      }
      box(0, 0.44, 0.05, 1.1, 0.29, 0.15, wood)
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
      for (const s of [-1, 1]) box(s * 0.49, 1.26, 0, 0.09, 0.09, 3.94, wood)
      for (const s of [-1, 1]) box(s * 0.47, 1.6, 0, 0.03, 0.46, 1.4, ivory)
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
  // Berners: one pool per baked pose, shared by the roaming dogs and the cart dogs.
  const pack = roamers({ open: (x, z) => walkable(Math.round(x), Math.round(z)) && !shopAt({ x, z }) && !quiet(x, z), avoid: avoidList(sites, places) })
  const dogCap = pack.dogs.length + W
  const dog = bernerPoses()
  dog.walk.forEach((g, i) => pool('dog:walk' + i, g, dogCap))
  dog.sniff.forEach((g, i) => pool('dog:sniff' + i, g, pack.dogs.length))
  pool('dog:stand', dog.stand, dogCap)
  pool('dog:sit', dog.sit, pack.dogs.length)
  pool('dog:far', dog.far, dogCap)
  pool('dog:tail', bernerTail(), dogCap)
  pool('milkcart', milkCart(), W)
  const shade = new T.MeshBasicMaterial({ map: kit.shade, transparent: true, depthWrite: false })
  const flat = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
  pool('shadow', flat, footCap + W * 3 + pack.dogs.length, shade)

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
  // The dog's tail at its mount, wagging about Y and lifted about X.
  function tail(mount, wag) {
    L.makeRotationY(wag).multiply(R.makeRotationX(mount.lift || 0))
    L.setPosition(mount.x, mount.y, mount.z)
    put('dog:tail', L.premultiply(M))
  }
  function wheels(key, x, z, roll, radius, sides) {
    const angle = wheelAngle(roll, radius)
    const height = wheelHeight(angle, radius, sides)
    part(key, -x, height, z, angle)
    part(key, x, height, z, angle)
  }
  function shadowAt(x, z, w, d, yaw) {
    q.setFromAxisAngle(up, yaw)
    // The shadow material follows the terrain in its vertex shader already.
    v.set(x, lift(x, z) + 0.072, z)
    s.set(w, 1, d)
    put('shadow', M.compose(v, q, s))
  }
  // Pool names, made once: walker key[kind][look][pose].
  const keys = {}
  for (const [kind, list] of Object.entries(looks)) keys[kind] = list.map((_, li) => [0, 1, 2].map((pz) => kind + li + ':' + pz))
  const oxKeys = ox.map((_, i) => 'ox:' + i)
  const muleKeys = mule.map((_, i) => 'mule:' + i)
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
      if (d > 72 * sight.folk) continue
      const near = d < 40 * sight.full
      const scale = 0.86 + (a.variant % 3) * 0.05
      if (a.foot) {
        if (intercept(a.x, a.z)) continue
        const k = keys[a.kind]
        base(a, 0.067, scale)
        put(k[a.variant % k.length][walkPose(a.phase, near, scale)], M)
        if (near) shadowAt(a.x, a.z, 1.6 * scale, 1.2 * scale, a.yaw)
        continue
      }
      if (intercept(a.x, a.z, a.w)) continue
      base(a, 0.067, a.kind === 'bernercart' ? BIG : 1)
      const step = beastPose(a.phase, near, a.kind === 'oxcart')
      const pace = walkPose(a.phase, near, 1, 3.4)
      if (a.kind === 'oxcart') {
        part('plaustrum', 0, 0, -1.2)
        wheels('disc', 1.02, -1.2, a.roll, 0.62, 12)
        for (const sx of [-0.55, 0.55]) part(oxKeys[step], sx, 0, 1.72)
        part(keys.citizen[0][pace], 1.35, 0, 2.6)
        if (near) shadowAt(a.x, a.z, 3.2, 6.2, a.yaw)
      } else if (a.kind === 'mulecart') {
        part('carrus', 0, 0, -1)
        wheels('spoke', 0.85, -1, a.roll, 0.5, 14)
        part(muleKeys[step], 0, 0, 1.75)
        part(keys.citizen[1][pace], -1.1, 0, 1.3)
        if (near) shadowAt(a.x, a.z, 2.6, 5, a.yaw)
      } else if (a.kind === 'handcart') {
        part('handcart', 0, 0, 0.35)
        wheels('small', 0.56, 0.4, a.roll, 0.32, 10)
        part(keys.porter[0][pace], 0, 0, -1.0)
        if (near) shadowAt(a.x, a.z, 1.8, 2.8, a.yaw)
      } else if (a.kind === 'bernercart') {
        // The dog leads; the cart, harness and milk are one rigid piece behind it.
        const z0 = a.len / 2 / BIG - cartLayout.nose
        const dist = (a.roll * 0.55) / BIG
        part(near ? 'dog:walk' + dogPose(dist, true) : 'dog:far', 0, 0, z0)
        if (near) {
          const m = tailMount.walk
          L.makeRotationY(tailWag(t + a.seq, 'walk')).multiply(R.makeRotationX(m.lift || 0))
          L.setPosition(m.x, m.y, m.z + z0)
          put('dog:tail', L.premultiply(M))
        }
        part('milkcart', 0, 0, z0)
        wheels('small', cartLayout.wheelX, z0 + cartLayout.wheelZ, dist / 0.55, 0.32, 10)
        if (near) shadowAt(a.x, a.z, 1.6, a.len + 0.4, a.yaw)
      } else if (a.kind === 'litter') {
        part('litter', 0, 0.23, 0)
        part(keys.bearer[0][pace], 0, 0, 1.43)
        part(keys.bearer[0][pace], 0, 0, -1.43)
        if (near) shadowAt(a.x, a.z, 2.2, 3.6, a.yaw)
      }
    }
    // The roaming Berners, thinned with the traffic when the city is in flight.
    pack.density = sim.density
    pack.step(dt, p)
    for (const d of pack.dogs) {
      if (!pack.out(d)) continue
      const dd = Math.hypot(d.x - p.x, d.z - p.z)
      if (dd > 72 || intercept(d.x, d.z, 0.8)) continue
      q.setFromAxisAngle(up, d.yaw)
      v.set(d.x, elevation(d.x, d.z) + lift(d.x, d.z) + 0.067, d.z)
      s.setScalar(BIG * (0.96 + d.variant * 0.04))
      M.compose(v, q, s)
      if (dd >= 40) {
        put('dog:far', M)
        continue
      }
      const pose = d.state === 'walk' ? 'walk' : d.state
      put(pose === 'walk' ? 'dog:walk' + dogPose(d.walked / BIG, true) : pose === 'sniff' ? 'dog:sniff' + (Math.floor(t * 3.2 + d.i) & 1) : 'dog:' + pose, M)
      tail(tailMount[pose], tailWag(t + d.i, d.happy > 0 ? 'happy' : pose))
      shadowAt(d.x, d.z, 1, 1.7, d.yaw)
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
  // Test probe: Berner instances drawn last frame.
  const berners = () => {
    let dogs = 0
    for (const [k, P] of pools) if (k.startsWith('dog:') && k !== 'dog:tail') dogs += P.n
    return { dogs, carts: pools.get('milkcart').n, tails: pools.get('dog:tail').n }
  }
  return { update, sim, stats, pack, berners }
}
