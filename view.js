import * as T from 'three'
import { city, person, spot, boats } from './art.js'
import { sites } from './world.js'
export function createView(canvas, state) {
  const phone = innerWidth < 720
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  scene.background = new T.Color(0xffdfac)
  scene.fog = new T.Fog(0xffd9b3, 28, 65)
  const camera = new T.PerspectiveCamera(34, 1, 0.2, 120)
  const sun = new T.DirectionalLight(0xffedce, 2.47)
  sun.position.set(-21, 29, 14)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 0.1, far: 85 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.bias = -0.00023
  sun.shadow.normalBias = 0.033
  sun.shadow.radius = 2.3
  scene.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
  const { cut, actors, picks, walkers } = city(scene)
  const fleet = boats(scene)
  let hero
  function dress() {
    const yaw = hero?.g.rotation.y ?? 0.83
    if (hero) scene.remove(hero.g)
    hero = person('hero', state.gear.includes('cloak'))
    hero.g.rotation.y = yaw
    scene.add(hero.g)
  }
  dress()
  const shadow = spot(scene, 0, 0, 2.4, 1.7)
  function ring(r, c, thick) {
    const m = new T.Mesh(
      new T.RingGeometry(r - thick, r, 64),
      new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true }),
    )
    m.rotation.x = -Math.PI / 2
    scene.add(m)
    return m
  }
  const halo = ring(0.863, 0xffe278, 0.052),
    border = ring(0.923, 0xb87129, 0.018),
    goal = ring(0.58, 0xfff499, 0.085),
    hover = ring(1, 0xffed94, 0.053)
  const dots = Array.from({ length: 24 }, () => ring(0.092, 0xffefba, 0.092))
  const dust = new T.BufferGeometry()
  const coords = Array.from({ length: 320 }, () => [
    Math.random() * 50 - 25,
    Math.random() * 8,
    Math.random() * 40 - 20,
  ]).flat()
  dust.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.052, color: 0xffec93, transparent: true, opacity: 0.78 }),
  )
  scene.add(motes)
  const drops = []
  for (let i = 0; i < 48; i++) {
    const m = new T.Mesh(new T.OctahedronGeometry(0.048), new T.MeshBasicMaterial({ color: 0xe7fffb }))
    scene.add(m)
    drops.push(m)
  }
  const ray = new T.Raycaster(),
    floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const focus = new T.Vector3(state.x, 1.92, state.z)
  let yaw = 0.39,
    pitch = 0.56,
    zoom = 24,
    frame = 0
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.45 : 1.8, 2300 / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  addEventListener('resize', resize)
  function pick(x, y) {
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera)
    const hit = ray
      .intersectObjects(picks, false)
      .find((h) => cut.find((o) => o.k === h.object.name)?.g.visible !== false)
    if (hit) return sites[hit.object.name]
    const pt = ray.ray.intersectPlane(floor, new T.Vector3())
    return pt && { x: pt.x, z: pt.z }
  }
  function screen({ x, z }, y = 0) {
    const v = new T.Vector3(x, y, z).project(camera)
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2, v.z]
  }
  function animate(a, t, walk, work = false) {
    a.body.position.y = 0.025 * Math.sin(t * 2.5) + (walk ? 0.084 * Math.abs(Math.sin(t * 12)) : 0)
    a.body.rotation.x = work ? 0.21 + 0.17 * Math.sin(t * 9) : 0
    a.limbs.forEach(
      (l, i) =>
        (l.rotation.x =
          work && i % 2 === 0
            ? -1 + 0.52 * Math.sin(t * 9)
            : walk
              ? 0.53 * (i === 1 || i === 2 ? 1 : -1) * Math.sin(t * 12)
              : -0.07),
    )
  }
  function render(p, path, selected, work, t, dt) {
    const dist = zoom * Math.max(1, Math.min(1.44, 1 / camera.aspect))
    scene.fog.near = dist + 4
    scene.fog.far = dist + 41
    for (const [i, b] of fleet.entries()) {
      b.visible = !i || !!state.choice
      b.position.y = -0.32 + 0.055 * Math.cos(t * 1.6 + i)
      b.rotation.z = 0.045 * Math.sin(t + i)
      b.rotation.y = i === 0 ? 0.38 + 0.05 * Math.sin(t * 0.4) : 0.08
    }
    focus.lerp(new T.Vector3(p.x, 1.92, p.z), 1 - Math.exp(-dt * 9))
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw)
    camera.position
      .set(sx * Math.cos(pitch), Math.sin(pitch), sz * Math.cos(pitch))
      .multiplyScalar(dist)
      .add(focus)
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    for (const o of cut) {
      const dx = o.x - p.x,
        dz = o.z - p.z,
        along = dx * sx + dz * sz
      const near = along - (Math.abs(sx) * o.w + Math.abs(sz) * o.d) * 0.5
      const offset = Math.abs(dx * sz - dz * sx)
      const margin = o.k === 'pine' ? 4.6 : o.h > 5 ? 3.4 : 0.61
      const blocks =
        along > 0.6 &&
        offset < (o.w * Math.abs(sz) + o.d * Math.abs(sx)) * 0.5 + margin &&
        o.h > near * Math.tan(pitch) + 0.59
      if (sites[o.k]?.type === 'land') {
        o.g.visible = !blocks
      } else if (sites[o.k]) {
        o.mesh.material.opacity = blocks && offset < 1.18 ? 0.26 : 1
        o.mesh.material.depthWrite = o.mesh.material.opacity === 1
      } else o.g.visible = !blocks
    }
    hero.g.position.set(p.x, 0.07, p.z)
    shadow.position.set(p.x, 0.065, p.z)
    halo.position.set(p.x, 0.079, p.z)
    border.position.set(p.x, 0.078, p.z)
    const target = path[0] || work
    if (target) {
      const a = Math.atan2(target.x - p.x, target.z - p.z) - hero.g.rotation.y
      hero.g.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, 16 * dt)
    }
    animate(hero, t, path.length, work)
    goal.visible = !!path.length
    if (path.length) {
      const end = path.at(-1)
      goal.position.set(end.x, 0.082, end.z)
      goal.scale.setScalar(0.97 + 0.14 * Math.sin(t * 7))
    }
    dots.forEach((d, i) => {
      d.visible = i < path.length - 1
      if (d.visible) d.position.set(path[i].x, 0.085, path[i].z)
    })
    hover.visible = !!selected?.id
    if (hover.visible) {
      hover.position.set(selected.x, 0.097, selected.z)
      hover.scale.setScalar(
        { water: 2.42, grain: 2.3, olives: 1.5, kiln: 1.65, oven: 1.68, clay: 1.69, fish: 1.49 }[
          selected.id
        ] || 0.86,
      )
    }
    for (const [id, a] of Object.entries(actors)) {
      const s = sites[id]
      if (Math.hypot(p.x - s.x, p.z - s.z) < 3.3) a.g.rotation.y = Math.atan2(p.x - s.x, p.z - s.z)
      animate(a, t + s.x, false)
    }
    walkers.forEach((a, i) => {
      const phase = t * 0.25 + i * 5.31,
        u = (1 + Math.sin(phase)) * 0.5,
        x = a.x + u * (a.X - a.x),
        z = a.z + u * (a.Z - a.z)
      a.g.position.set(x, 0.06, z)
      a.shade.position.set(x, 0.063, z)
      a.g.rotation.y = Math.atan2(a.X - a.x, a.Z - a.z) + (Math.cos(phase) > 0 ? 0 : Math.PI)
      animate(a, t * 0.58 + i, Math.abs(Math.cos(phase)) > 0.24)
    })
    motes.position.set(Math.sin(t * 0.32), Math.sin(t * 0.45) * 0.6, Math.cos(t * 0.34))
    drops.forEach((m, i) => {
      const f = (i * 0.117 + t * 1.25) % 1,
        r = 1.48 + f * 0.33
      m.position.set(-5 + r * Math.sin(i * 2.4), 0.92 + f * (1 - f) * 1.28, 2 + r * Math.cos(i * 2.4))
    })
    if (frame++ % (phone ? 10 : 4) === 0) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
  }
  return {
    render,
    dress,
    screen,
    pick,
    face(n, p) {
      if (n.type === 'land') {
        yaw = Math.atan2(p.x - n.x, p.z - n.z) + 0.17
        pitch = 0.66
        zoom = 26
        if (n.id === 'circus') {
          yaw = 1.64
          pitch = 0.54
          zoom = 28
        }
        if (n.id === 'theatre') {
          yaw = 1.31
          pitch = 0.78
          zoom = 32
        }
      }
      hero.g.rotation.y = Math.atan2(n.x - p.x, n.z - p.z)
    },
    get yaw() {
      return yaw
    },
    orbit(dx, dy = 0) {
      yaw -= dx * 0.006
      pitch = T.MathUtils.clamp(pitch + dy * 0.004, 0.46, 1.12)
    },
    zoom(d) {
      zoom = T.MathUtils.clamp(zoom + d, 14, 35)
    },
    reset() {
      yaw = 0.39
      pitch = 0.56
      zoom = 24
    },
  }
}
