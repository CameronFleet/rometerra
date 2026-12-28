  // A phone may take the graphics away for a while, often in the background. three.js puts back everything but the
  // city's shadows, which are only drawn when asked for. (Added after three's own listener, so it runs after it.)
  canvas.addEventListener('webglcontextrestored', () => ((renderer.shadowMap.needsUpdate = true), warm.lost(), chipLost()))
  let room = hallAt(state),
    interior = 0
  yield 'pause'
  const collector = person('porter')
  collector.g.position.set(bathOrigin.x + 1.8, 0.14, bathOrigin.z - 23)
  rome.add(collector.g)
  collector.shade = spot(rome, bathOrigin.x + 1.8, bathOrigin.z - 23, 2, 0.9)
  collector.shade.position.y = 0.18
  function mist(t, dt) {
    animate(collector, t, dt, false)
    steam.children.forEach((m, i) => {
      const phase = (t * 0.34 + i * 0.33) % 1
      m.position.y = 0.9 + phase * 3
      m.scale.setScalar(1.2 + phase * 1.6)
      m.material.opacity = 0.65 * Math.sin(phase * Math.PI)
    })
  }
  yield 'pause'
  const rivals = ['clodian', 'milonian'].map((id) => {
    const a = fighter(id)
    rome.add(a.g)
    a.shade = spot(rome, 0, 0, 1.9, 1.4)
    return a
  })
  const shadow = spot(scene, 0, 0, 2.4, 1.7)
  shadow.material = shadow.material.clone()
  Object.assign(shadow.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -10 })
  function ring(r, c, thick, root = scene) {
    const m = new T.Mesh(
      new T.RingGeometry(r - thick, r, 64),
      // Ahead of the paving, which is itself pulled forward (paving.js `ahead`): on a slope a road could still hide half of it.
      new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -16 }),
    )
    m.rotation.x = -Math.PI / 2
    root.add(m)
    return m
  }
  const marks = new T.Group()
  marks.userData.travels = true
  scene.add(marks)
  const finds = new Map()
  let previous = []
  const inWorld = (q) => regionOf(q) === (region?.def || null)
  function ground() {
    const list = state.ground.filter(inWorld) // M3: what lies in the other world is drawn there
    if (previous.length === list.length && previous.every((q, i) => q === list[i])) return
    previous = list
    for (const [q, g] of finds) {
      if (list.includes(q)) continue
      g.removeFromParent()
      g.traverse((m) => m.geometry?.dispose())
      finds.delete(q)
    }
    for (const q of list) {
      if (finds.has(q)) continue
      const g = foundObject(q.k)
      // Start to either side of the courier. Keep each mesh anchored when
      // the camera moves or another object from the same stack is taken.
      const slots = [1, -1, 0, 2.35, -2.35, Math.PI]
      let best = -Infinity
      for (let j = 0; j < 60; j++) {
        const angle = bearing + (slots[j] ?? j * 2.4),
          radius = j < 2 ? 1.74 : j === 2 ? 3.68 : j < 6 ? 2.08 : 1.32 + 0.45 * Math.sqrt(j - 5)
        const dx = radius * Math.sin(angle),
          dz = radius * Math.cos(angle)
        const x = q.x + dx,
          z = q.z + dz
        if (!walkable(Math.round(x), Math.round(z))) continue
        let clear = true
        for (let step = 0.45; step < radius; step += 0.45) {
          if (!walkable(Math.round(q.x + (dx * step) / radius), Math.round(q.z + (dz * step) / radius))) {
            clear = false
            break
          }
        }
        if (!clear) continue
        let gap = 2
        for (const m of finds.values()) gap = Math.min(gap, Math.hypot(x - m.position.x, z - m.position.z))
        if (gap > best) {
          g.position.set(x, 0.14, z)
          best = gap
        }
        if (gap >= 1.7) break
      }
      if (best === -Infinity) g.position.set(q.x, 0.14, q.z)
      g.position.y += feetAt(g.position.x, g.position.z) - elevation(g.position.x, g.position.z) // on a landmark's steps or porch, or a stair
      g.rotation.y = bearing
      g.traverse((m) => (m.frustumCulled = false))
      add(g)
      finds.set(q, g)
    }
  }
  const downed = { rest: Infinity }
  yield 'pause'
  const locals = turf.map((e, i) => {
    const a = fighter(e.model || (e.side ? 'milonian' : 'clodian') + ['', ':2', ':3', ':4'][i % 4], e.level >= 8 ? 'prize' : '')
    a.g.scale.setScalar(0.91 + e.level * 0.017)
    a.g.position.set(e.x, 0.07, e.z)
    a.shade = spot(rome, e.x, e.z, 2, 1.5)
    a.purse = purse(rome)
    a.purse.position.set(e.x, 0.4, e.z)
    a.ring = ring(0.86, 0xffd361, 0.073, rome)
    a.ring.position.set(e.x, 0.095, e.z)
    rome.add(a.g)
    return a
  })
  const halo = ring(0.863, 0xffe278, 0.052),
    border = ring(0.923, 0xb87129, 0.018),
    goal = ring(0.84, 0xffe067, 0.17),
    hover = ring(1, 0xffed94, 0.053)
  const dots = Array.from({ length: 24 }, () => ring(0.154, 0x9d370e, 0.12))
  yield 'pause'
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
  rome.add(motes)
  // The splash of the fountain: 48 drops, drawn at once.
  const drops = new T.InstancedMesh(new T.OctahedronGeometry(0.048), new T.MeshBasicMaterial({ color: 0xe7fffb }), 48), drop = new T.Matrix4()
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  drops.boundingSphere = new T.Sphere(new T.Vector3(-5, 1, 1.15), 1.5) // (all of them, wherever each is)
  rome.add(drops)
  const ray = new T.Raycaster(),
    floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const focus = new T.Vector3(entryGate?.x ?? state.x, 1.92, entryGate?.z ?? state.z)
  let narrow = 0, // and how far the one between two banks is
    narrowOff = false,
    behind = 0, // how far the higher, closer camera behind a great building is in (0 to 1)
    behindOff = false,
    hidden = false,
    since = 0 // seconds he has been behind one (more than nought) or clear of it (less)
  const usual = { x: 0, y: 0, z: 0 }, great = new Set()
  // His own hand on the camera: it goes on from what he sees.
  const byHand = () => {
    behindOff = true
    pitch += Math.max(0, GREAT_LENS.pitch - pitch) * behind
    zoom += Math.min(0, GREAT_LENS.zoom - zoom) * behind
    behind = 0
    narrowOff = true
    pitch += Math.max(0, NARROW_LENS.pitch - pitch) * narrow
    zoom += Math.min(0, NARROW_LENS.zoom - zoom) * narrow
    narrow = 0
  }
  let [yaw, pitch, zoom] = room ? arrival(room) : PLAN ? [0.42, 0.2, 25] : [0.14, 0.275, 25], // (the bigger city: over the Forum's square, to the Rostra)
    bearing = yaw,
    tilt = pitch,
    range = zoom,
    facing = hero.g.rotation.y
  yield 'pause'
  yield* packSteps(scene) // M3: normals and colours as bytes, before the first upload
  // Three computes frustum bounds before the vertex shader applies the hills.
  yield 'pause'
  scene.updateMatrixWorld(true)
  yield 'pause'
  scene.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh) return
    const pos = m.getWorldPosition(new T.Vector3())
    const h = elevation(pos.x, pos.z)
    if (h <= 0) return
    m.geometry.computeBoundingSphere()
    m.boundingSphere = m.geometry.boundingSphere.clone()
    m.boundingSphere.radius += h + 1
  })
  yield 'pause'
  for (const q of [...rivals, ...locals]) q.g.traverse((m) => (m.frustumCulled = false))
  for (const m of [halo, shadow, border, goal, ...dots]) m.frustumCulled = false
  // A slider in Settings has moved (detail.js). Nearly everything reads its distance there itself; this is the rest. The shadows
  // wait till it has stood still for a moment: they are drawn once, of the whole city.
  let tuned = sight.turn, shaded = [sight.shadow, sight.spread, sight.shade].join(), shadeAt = 0
  function tune() {
    if (tuned !== sight.turn) {
      tuned = sight.turn
      resize()
      reachOut()
      shadeAt = performance.now() + 250
    }
    if (!shadeAt || performance.now() < shadeAt) return
    shadeAt = 0
    const now = [sight.shadow, sight.spread, sight.shade].join()
    if (now === shaded) return
    shaded = now
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    shade()
    renderer.shadowMap.needsUpdate = true
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? sight.pixelsPhone : sight.pixels, sight.across / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  addEventListener('resize', resize)
  function paving(x, y, level = elevation, lens = camera) {
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), lens)
    if (PLAN) return spotOf(struck(level === elevation ? feetAt : level))
    let pt
    floor.constant = -level(hero.g.position.x, hero.g.position.z)
    for (let i = 0; i < 5; i++) {
      pt = ray.ray.intersectPlane(floor, new T.Vector3())
      if (!pt) break
      floor.constant = -level(pt.x, pt.z)
    }
    return pt && { x: pt.x, z: pt.z }
  }
