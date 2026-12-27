  yield 'pause'
  const flow = yield* trafficSteps(rome, { phone })
  yield
  globalThis.__traffic = flow
  const otto = ottoView(scene, camera) // M1 hook: Otto the Bernedoodle
  yield 'pause'
  // One instance per closed shop. The terrain shader lifts it with the facade.
  const shutters = new T.InstancedMesh(shutterGeometry(), new T.MeshLambertMaterial({ vertexColors: true }), shops.length)
  shutters.count = 0
  shutters.visible = false
  shutters.frustumCulled = false
  rome.add(shutters)
  const shutterMatrix = new T.Matrix4()
  let moodId = 'normal'
  function mood(m) {
    if (m.id === moodId) return
    moodId = m.id
    life.density = m.crowd
    flow.sim.density = m.traffic
    let n = 0
    for (let i = 0; i < shops.length; i++) {
      const q = shops[i]
      if (!q.item || stallOpen(m, i)) continue
      const yaw = q.yaw || 0
      const home = homeOf(q), // the new houses' counters stand back from the lot's edge, and are lower
        out = home ? home.front + 0.1 : q.d / 2
      shutterMatrix.makeRotationY(yaw)
      if (home) shutterMatrix.scale(new T.Vector3(0.87 * home.sx, 0.6, 1))
      const bay = q.bay || 0
      shutterMatrix.setPosition(q.x + Math.sin(yaw) * out + Math.cos(yaw) * bay, 0, q.z + Math.cos(yaw) * out - Math.sin(yaw) * bay)
      shutters.setMatrixAt(n++, shutterMatrix)
    }
    shutters.count = n
    shutters.visible = n > 0
    shutters.instanceMatrix.needsUpdate = true
  }
  // Show or hide a person drawn at a site (mood extras), with their tap box.
  function showActor(id, on) {
    const a = cityWorld.actors[id] // M3: Rome's people, also while he is away
    if (!a || a.hidden === !on) return
    a.hidden = !on
    a.g.visible = on
    if (a.shade) a.shade.visible = on
    for (const m of cityWorld.picks) if (m.name === id) m.visible = on
  }
  yield 'pause'
  const street = tableaux(rome)
  yield 'pause'
  const fleet = boats(rome)
  yield 'pause'
  const folk = peopleView(rome)
  for (const o of Object.values(greats)) if (o.places) folk.add({ id: o.id, list: o.places, x: o.x, z: o.z, yaw: o.yaw, base: o.base, reach: Math.max(...o.plot) + 1, ground: () => groundOf(o), steam: o.steam, hidden: (u, v) => shut.has(o.id) && o.gate(u, v) })
  yield 'pause'
  const seated = seatedView(T, rome, folk)
  yield 'pause'
  for (const o of living) folk.add(o) // the ship-sheds, the counting hall, the Saepta and two theatres
  let hero,
    lentKit = null // games: another man's kit for as long as a bout lasts; the save's own is never touched (bout-view.js)
  function dress() {
    const yaw = hero?.g.rotation.y ?? 0.83
    if (hero) {
      scene.remove(hero.g)
      hero.g.fadeMaterial?.dispose()
      hero.g.traverse((m) => m.geometry?.dispose())
    }
    hero = person('hero', !lentKit && state.gear.includes('cloak'), lentKit || state.kit)
    hero.g.rotation.y = yaw
    hero.g.traverse((m) => (m.frustumCulled = false))
    scene.add(hero.g)
  }
  yield 'pause'
  dress()
  const rooms = new T.Group()
  rooms.position.set(bathOrigin.x, 0.07, bathOrigin.z)
  rooms.scale.set(2.9, 1.55, 1)
  rome.add(rooms)
  yield 'pause'
  const steam = balneum(rooms),
    vault = vaults(rome)
  const bathRooms = { mesh: rooms.children[0], x: bathOrigin.x, z: bathOrigin.z - 10, w: 26, d: 30, bay: true }
  yield 'pause'
  const rig = architectureCamera([...cut, ...vault.bays, bathRooms])
  // Round 13: buildings as boxes for the street camera. The eye never sits
  // inside one (the boom pulls in, then springs back), and a building
  // between the eye and Lucius fades instead of being sliced open.
  // The Hearth's set pieces (hearth-view.js) as boxes: the tall ones keep the lens out, and none of them can fade.
  const props = Object.entries(propFootprints).map(([k, [x, z, w, d, yaw]]) => ({ x, z, w, d, yaw, h: { tent: 3, coops: 1.4, stall: 2.4, fuller: 4.6, shrine: 2.8 }[k] || 1 }))
  const tallProps = props.filter((o) => o.h > 4)
  yield 'pause'
  const propIndex = solids(props, elevation)
  // A turned hall's `cut` box is the square drawn round it: standing at its corner (the Tabularium, the Temple of
  // Claudius) counted as inside, so it neither faded nor kept the lens out. Use the plan itself. On a slope the
  // drawn walls follow the ground up, so the box reaches from the highest corner.
  const arches = new Set(archSites.keys())
  const footprint = (o) => {
    if (o.landmark) return cameraBoxes(o.landmark, o)
    if (o.boxes) return o.boxes.map((b) => ({ ...b, ref: o }))
    if (arches.has(o.k)) {
      // A gate or arch is two piers and the span over them (art.js votives), not one block with Lucius inside it.
      const { x, z, yaw = 0, scale = 1 } = archSites.get(o.k) || o
      const part = (u, w, d, up, h) => ({ x: x + u * scale * Math.cos(yaw), z: z - u * scale * Math.sin(yaw), w: w * scale, d: d * scale, yaw, up: up * scale, h: h * scale, thin: true, ref: o })
      return [part(-3.3, 2.4, 3, -1, 6.2), part(3.3, 2.4, 3, -1, 6.2), part(0, 9.5, 3.3, 6, 12)]
    }
    if (!o.plan) return o
    const { w, d, yaw = 0 } = o.plan,
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      base = elevation(o.x, o.z)
    let rise = 0
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rise = Math.max(rise, elevation(o.x + (u * w * c + v * d * s) / 2, o.z + (v * d * c - u * w * s) / 2) - base)
    return { x: o.x, z: o.z, w, d, yaw, h: o.h + rise, ref: o }
  }
  const isBuilding = (o) => o.door || o.shell || o.k === 'theatre' || o.k === 'stage'
  const blockersOf = (cut) => atOnce(blockerSteps(cut))
  function* blockerSteps(cut) {
    const list = [...cut, ...(cut.houses?.all || [])].filter(
      (o) =>
        (isBuilding(o) && !o.indoor) || o.landmark ||
        (!o.indoor && o.h >= 2.5 && o.w >= 3 && o.d >= 3 && Math.max(o.w, o.d) < 140 && sites[o.k]?.type !== 'land' &&
          !['stall', 'pot', 'cypress', 'crates', 'standard', 'pine', 'bollard', 'sign'].includes(o.k)),
    )
    yield 'pause'
    // (one after the other, not all in a list first: they are eighty thousand)
    function* each() {
      yield* tallProps
      for (const o of list) { const q = footprint(o); if (Array.isArray(q)) yield* q; else yield q }
    }
    return yield* wallSteps(each(), elevation)
  }
  // Everything the camera box test knows about fades the same way (round 14): by line of sight only.
  yield 'pause'
  let blockers = yield* blockerSteps(cut),
    blockerRefs = blockers.refs
  // The ceilings of the great buildings, as low boxes: seen from the street the lens may not stand in a vault, nor look at him
  // through one that nothing fades. (Indoors, where he stands under it, the ceiling has a rule of its own: indoorEye.)
  const vaultsOf = (cut) => solids(cut.filter(({ landmark: o }) => o?.ceiling && !o.bowl && o.w * o.d < 20000).flatMap((o) => cameraBoxes({ ...o.landmark, boxes: ceilings(o.landmark) }, o)), elevation)
  yield 'pause'
  let vaultsOver = vaultsOf(cut)
  // Is he under the span of a wide gate (the camp's), or within `pad` of it? There the lens keeps to his side of the towers and below
  // the vault: from beyond them he would be seen through three faded walls, one behind the other.
  let spans = null
  const wideGate = (x, z, pad) => {
    if (spans?.of !== blockers) spans = { of: blockers, list: blockers.wide }
    return spans.list.some((b) => contains(b, x, b.y0 + 0.1, z, pad))
  }
  const ghosts = new Set(), // buildings the thin eye→Lucius capsule passes through
    nearSight = new Set() // ... or the wider one (keeps a faded building faded: no flicker at the edge)
  const chest = [{}, {}, {}]
  const sightTargets = []
  const holding = new Set(), roofed = new Set()
  let pull = 1
  // A faded building draws only its nearest surface (a depth-only twin of each mesh goes first), so its
  // walls, piers and roof don't stack into a murky haze over Lucius: one clear layer at GHOST_MIN.
  const depthOnly = [T.FrontSide, T.BackSide, T.DoubleSide].map(
    (side) => // Pushed back a hair so the surface itself (and coplanar faces of its neighbours) always passes.
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true, side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4, forceSinglePass: true }), // (one pass: only depth is wanted)
  )
  const twinOf = (m) => {
    const mat = depthOnly[m.material.side] || depthOnly[0]
    if (m.material.defines?.LEVEL_BODY) { // set on the ground at its middle (art.js levelled)
      if (!mat.userData.middle) (mat.userData.middle = mat.clone()).defines = { LEVEL_BODY: 1 }
      return mat.userData.middle
    }
    if (!m.material.defines?.RIGID_BODY) return mat
    if (!mat.userData.level) ((mat.userData.level = mat.clone()).defines = { RIGID_BODY: 1 }) // stands level (landmarks.js)
    return mat.userData.level
  }
  function twin(m) {
    const mat = twinOf(m)
    const t = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, mat, m.count) : new T.Mesh(m.geometry, mat)
    if (m.isInstancedMesh) t.instanceMatrix = m.instanceMatrix
    t.userData.depthTwin = true
    t.renderOrder = -1
    t.frustumCulled = m.frustumCulled
    t.visible = false
    m.add(t)
    return t
  }
  // Fade a building group's own materials (not the people inside it).
  function ghost(o, target, dt, snap) {
    const from = o.ghost ?? 1
    if (from === target && !(o.landmark && target < 1)) return // (a landmark's full model can arrive while it is faded)
    o.wake?.() // (a house's own meshes, made the first time it fades)
    const a = snap ? target : ghostStep(from, target, dt, undefined, Math.min(GHOST_MIN, from, target))
    o.ghost = a
    fadeGroup(o.g, a, twin)
    if (o.house) roadway.sinkBase(o.house, (a - GHOST_MIN) / (1 - GHOST_MIN))
  }
  // Every kind of surface made ready before it is wanted (ready.js), and as it is while its building fades: see ghost().
  const fading = (m) => [[m, m.material, true], [m, twinOf(m)]]
  const warm = readiness(renderer, {
    *faded() {
      for (const o of cut) {
        const list = []
        o.g.traverse((m) => m.material && !Array.isArray(m.material) && !m.userData.depthTwin && !m.userData.person && !(m.userData.base ? m.userData.base[1] : m.material.transparent) && list.push(m))
        for (const m of list) yield* fading(m)
      }
    },
    *extras() {
      yield* figureKinds(scene)
      for (const [m, mat] of slicedKinds(cut)) yield [m, mat], yield [m, mat, true] // (cut open by the lens, and fading too)
      if (region) return
      yield* roadway.kinds() // (with a hole where he is in a shop)
      if (PLAN) for (const m of [shadow, halo]) yield [m, m.userData.level ? m.material : tilted(m)] // (on a stair)
      for (const [m, solid] of [...landmarkKinds(), ...houseKinds(), ...greatKinds(), ...folk.kinds()]) {
        yield [m, m.material]
        if (solid) yield* fading(m)
      }
    },
  })
