function* build(scene) {
  workers.length = chalk.length = pieces = 0
  stallsSet = hallsSet = 0
  seed = 912
  const cut = [],
    actors = {},
    picks = []
  function pickable(id, g, w, h, d) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }))
    m.position.set(g.position.x, h * 0.5, g.position.z)
    scene.add(m)
    m.name = id
    picks.push(m)
  }
  // The relief grid also forms the paving substrate. (In the bigger city it lies as the Forum does: city-turn.js.)
  const lie = (mesh) => {
    const [x, z] = round(0, 0)
    mesh.position.x = x
    mesh.position.z = z
    mesh.rotation.y = YAW
  }
  for (let j = FLAGGED.j[0]; j <= FLAGGED.j[1]; j++) {
    yield
    for (let i = FLAGGED.i[0]; i <= FLAGGED.i[1]; i++) {
      const stone = flagStone(i, j)
      if (!stone) continue // (drawn five times this size, below; on a hill the ground itself is seen)
      const { x, z, grass } = stone
      const path = Math.abs(x - 7) < 2 || Math.abs(z + 1) < 1.6 || x < -16
      const c = grass
        ? pick([0x94a94b, 0x9bad50, 0xa9b657])
        : path
          ? pick([0xd5b58f, 0xe8cda1, 0xdfbf94])
          : pick([0xf0d4ac, 0xe9cca4, 0xefd7b6, 0xf5dcb2, 0xe6c6a1])
      const lane = x > 11 && z < 9,
        quay = x < -17
      box(
        x,
        0.003,
        z,
        1.915,
        0.075,
        1.022,
        lane
          ? pick([0xb6886d, 0x986e58, 0x94756a])
          : quay
            ? 0xad957e
            : !grass && Math.abs(x) < 7 && z < 5 && z > -9
              ? ivory
              : c,
      )
      if (lane)
        for (let u = 0; u < 5; u++)
          rock(x + rand() - 0.5, 0.048, z + rand() - 0.5, 0.02 + 0.007 * (u % 3), 0.03, 0.016 + 0.006 * (u % 2), pick([wood, trim, brick]), 0, u) // C8: litter, not paving-size hexagons

      if (grass && PLAN) {
        mute = true
        const [X, Z] = round(x * 5, z * 5)
        if (freeLot(X, Z, 2, 2, 0.5) && !nearStreet(X, Z, 2) && !onSquare(X, Z, 1.5) && walkable(Math.round(X), Math.round(Z))) plant(j % 3 ? 'grass' : 'flowers', X, elevation(X, Z) - 0.05, Z, { s: 0.55, yaw: X + Z })
      }
      if (grass)
        for (let u = 0; u < 12; u++)
          rock(
            x + rand() * 1.89 - 0.94,
            0.1,
            z + rand() - 0.5,
            0.047,
            rand() * 0.23,
            0.064,
            pick(leaf),
            rand(),
          )
      mute = false
      if (rand() < 0.52)
        for (let u = 0; u < 3; u++)
          box(
            x + rand() * 0.6,
            0.046,
            z + rand() * 0.36,
            0.04 + rand() * 0.16,
            0.006,
            0.028,
            grass ? leaf[4] : 0xc8a57e,
            0,
            rand() * 0.45,
          )
    }
  }
  for (let x of [-9.3, 3.04])
    for (let i = -7; i < 8; i++) {
      box(x, 0.046, i, 0.25, 0.006, 0.986, 0xc58661)
      box(x, 0.051, i, 0.13, 0.005, 0.13, stone, 0, 0.785)
    }
  for (let i = 0; i < 22; i++)
    for (let j of [-1, 1])
      box(i * 0.77 - 3, 0.051, i * 0.41 - 1 + 1.46 * j, 0.91, 0.014, 0.14, 0xb56745, 0, -0.49)
  const ground = batch(scene)
  ground.scale.set(5, 1, 5)
  ground.castShadow = false
  lie(ground)
  const joints = surface((c, n) => {
    c.fillStyle = '#e3cbac'
    c.fillRect(0, 0, n, n)
    for (let y = 0; y < 30; y++)
      for (let x = -1; x < 17; x++) {
        const u = (x + (y % 2) * 0.5) * 64,
          v = y * 34.14
        c.fillStyle = pick(['#fff4de', '#fff7e8', '#fff5e3', '#f7ecdc', '#fff9e9'])
        c.fillRect(u + 1, v + 1, 63, 33)
        c.fillStyle = '#ead5bc'
        for (let i = 0; i < 7; i++) c.fillRect(u + rand() * 59, v + rand() * 31, rand() * 4, 1)
      }
  }, 1024)
  joints.wrapS = joints.wrapT = T.RepeatWrapping
  const vertices = ground.geometry.attributes.position,
    uv = []
  for (let i = 0; i < vertices.count; i++) uv.push(vertices.getX(i) / 6, vertices.getZ(i) / 6)
  ground.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  ground.material = material.clone()
  ground.material.map = joints
  for (let side of [-1, 1]) {
    for (let j = 0; j < 36; j++) {
      if (PLAN && !even(...round(side * 10, j - 26), 1, 1)) continue
      box(side * 10, 0.057, j - 26, 0.56, 0.012, 0.99, brick)
      box(side * 10, 0.066, j - 26, 0.27, 0.01, 0.27, ivory, 0, pi / 4)
    }
  }
  lie(batch(scene))
  // (Set down by hand for map 1. In the bigger city each goes with its place, wherever there is room for it.)
  const by = (name, x, z) => { const o = zones.find((q) => q.name === name); return PLAN && o ? [o.x - x, o.z - z] : [0, 0] },
    lies = (x, z, w, d) => !PLAN || (even(x, z, w, d) && freeLot(x, z, w, d, 0.3) && !nearStreet(x, z, Math.max(w, d) / 2 + 0.6) && walkable(Math.round(x), Math.round(z))),
    [gx, gz] = by('Market gardens', -6, 50), [ax, az] = by('Amphora yard', -152, 72), stage = venues.theatre
  if (!great.theatre) cyl(stage.x, 0.008, stage.z, 12, 0.07, 0xdbb67d, 36)
  if (!great.theatre) for (let i = 0; i < 22; i++) box(stage.x + 11, 0.013, stage.z - 21 + i * 2, 6, 0.07, 1.98, stone)
  batch(scene)
  // Garden beds with a central irrigation channel, and amphorae by the mooring posts.
  // (In the bigger city: the forty places for a bed nearest the middle of the gardens.)
  if (PLAN) {
    const beds = []
    for (let i = -7; i <= 7; i++) for (let j = -18; j <= 18; j++) { const x = gx - 6 + i * 6.4, z = gz + 50 + j * 2.28; if (Math.hypot(x - gx + 6, z - gz - 50) < 42 && !nearStreet(x, z, 3.2) && lies(x, z, 5, 1.65)) beds.push([x, z]) }
    beds.sort((a, b) => Math.hypot(a[0] - gx + 6, a[1] - gz - 50) - Math.hypot(b[0] - gx + 6, b[1] - gz - 50))
    for (const [x, z] of beds.slice(0, 40)) {
      box(x, 0.082, z, 5, 0.11, 1.65, 0x8b5534)
      bed(x, z)
      mute = true
      for (let i = -3; i <= 3; i++) {
        rock(x + 0.66 * i, 0.31, z + Math.sin(i) * 0.25, 0.4, 0.32, 0.45, pick(leaf))
        rock(x + 0.66 * i, 0.57, z + Math.sin(i) * 0.25, 0.13, 0.14, 0.12, pick([gold, ivory, red]))
      }
      mute = false
    }
  } else for (let j = 0; j < 18; j++) {
    const z = 39 + j * 2.28 + gz
    for (let x of [-36, -24, 12, 34].map((x) => x + gx)) {
      if (nearStreet(x, z, 3.2) || !lies(x, z, 5, 1.65)) continue // M2-W11: no bed under a street
      box(x, 0.082, z, 5, 0.11, 1.65, 0x8b5534)
      for (let i = -3; i <= 3; i++) {
        rock(x + 0.66 * i, 0.31, z + Math.sin(i) * 0.25, 0.4, 0.32, 0.45, pick(leaf))
        rock(x + 0.66 * i, 0.57, z + Math.sin(i) * 0.25, 0.13, 0.14, 0.12, pick([gold, ivory, red]))
      }
    }
    if (!PLAN && !nearStreet(-31, z, 1.5)) box(-31, 0.11, z, 1.2, 0.07, 2.3, 0x5eaaa7)
  }
  batch(scene)
  // Keep mooring ropes and noticeboards independent of the ground batch
  // so an occluder can fade without taking the whole quay with it.
  function prop(g, k, x, z, w, d, h) {
    const mesh = batch(g)
    scene.add(g)
    cut.push({ g, k, x, z, w, d, h, mesh, shade: spot(scene, x, z, w, 0.6) })
  }
  if (!PLAN) for (let i = 0; i < 14; i++) {
    const z = i * 4 + 66
    cyl(-151, 1, z, 0.26, 2, wood)
    for (let n = 0; n < 4; n++) cyl(-151, 1.4 + n * 0.09, z, 0.33, 0.07, trim)
    box(-149, 1.15, z, 4.45, 0.094, 0.094, trim, 0.18)
    prop(new T.Group(), 'bollard', -149, z, 4.75, 0.7, 2)
  }
  const jars = kitOf({ id: 'jars' })
  for (let i = 0; i < 14; i++) {
    const z = i * 4 + 66 + az
    if (jars) { // (a row of six where all six have room)
      if ([0, 1, 2, 3, 4, 5].every((j) => lies(-146 + ax + (j % 3) * 1.07, z + Math.floor(j / 3) * 1.03, 1, 1))) ask(jars, { id: 'jars', x: -145 + ax, z, yaw: 0, scale: 1 })
      continue
    }
    for (let j = 0; j < 6; j++)
      if (lies(-146 + ax + (j % 3) * 1.07, z + Math.floor(j / 3) * 1.03, 1, 1)) vase(-146 + ax + (j % 3) * 1.07, 0, z + Math.floor(j / 3) * 1.03, 0.46, j % 2 ? brick : trim)
  }
  if (jars && !bench.corners()) passed()
  else batch(scene)
  yield
  const watch = yield* landscape(scene, cut, {
    vertexCount: () => placed() / 3,
    skip: () => pieces++, // (a streamed square keeps its number)
    share: (x, z, r) => bench.share(sunless(x, z, r)),
    box: slab,
    rock,
    cyl,
    prism,
    ashlar,
    solid,
    batch,
    spot,
    wood,
    brick,
    trim,
    ivory,
    stone,
    leaf,
    rand,
    pick,
    sprout: (...a) => sprout(...a, (p, q, r, c, ...shades) => bench.leaf(p, q, r, tint(c), ...shades)),
  })
  yield
  votives(scene, picks, cut)
  yield
  // A1: the compita and altars, solid and beside the road (compita.js).
  for (const q of compita) {
    const g = new T.Group()
    g.position.set(q.x, 0, q.z)
    g.rotation.y = q.yaw
    const kitted = kitOf({ id: q.kind })
    if (kitted) {
      passed()
      ask(kitted, { id: q.kind, x: q.x, z: q.z, yaw: q.yaw, scale: 1 })
      continue
    }
    drawShrine({ ...kit, ...kit.colours }, q.kind)
    const lares = q.kind === 'lares',
      mesh = batch(g)
    scene.add(g)
    cut.push({ g, mesh, k: 'compitum', x: q.x, z: q.z, w: lares ? 2.3 : 1.7, d: lares ? 1.9 : 1.4, yaw: q.yaw, h: lares ? 3.6 : 1.7, shade: spot(scene, q.x, q.z, lares ? 3.4 : 2.4, lares ? 3 : 2.1, q.yaw) })
  }
  const shopsCache = new Map(),
    rooms = new Map() // shop -> what is inside it, for the houses drawn by houses-view.js
  const later = new Map()
  const inside = (shop) => {
    const both = cut.slice(-2)
    rooms.set(shop, both)
    for (const q of both) {
      q.indoor = true
      q.mesh.material = indoors
      q.g.visible = false
    }
    return both
  }
  // Whoever is copied may at that moment be drawn in one piece (far off), half faded, or be at his counter's front: his double begins whole, solid and at home.
  function asNew(m, from) {
    const { one, aside } = workers.find((q) => q.a.body.parent === from)?.a || {}, all = [...m.children]
    if (aside) for (const q of aside) all[from.children.indexOf(q)].visible = true
    if (one) m.remove(all[from.children.indexOf(one)])
    if (from.fadeMaterial) m.traverse((q) => q.material === from.fadeMaterial && (q.material = rigid))
    if (from.home) m.position.copy(from.home), (m.rotation.y = 0.46)
    m.visible = true
  }
  function copy(shop, id, home) {
    const { x, z, w, d, yaw = 0 } = shop
    for (const a of shopsCache.get(id)) {
      const part = a.g.clone()
      part.position.set(x, 0, z)
      part.rotation.set(0, yaw, 0) // (all three: a copy of a room turned more than a quarter comes with half turns about x and z, and stood askew in its house)
      const mesh = part.children[a.g.children.indexOf(a.mesh)]
      if (a.mesh.hull) for (const m of [mesh, ...mesh.children]) m.geometry = a.mesh.hull // (he is in the first of them: its furniture stays there, room-kit.js)
      mesh.userData.shop = shop
      for (const m of part.children)
        if (m !== mesh && m.userData.shop) {
          m.userData.shop = shop
          picks.push(m)
        }
      scene.add(part)
      picks.push(mesh)
      const at = a.door ? d / 2 : 0
      cut.push({ ...a, x, z, yaw, g: part, mesh, shade: home ? a.shade : spot(scene, x + Math.sin(yaw) * at, z + Math.cos(yaw) * at, w, a.door ? 1 : d, yaw) })
      if (a.shell)
        for (const m of part.children)
          if (m.userData.person) {
            asNew(m, a.g.children[part.children.indexOf(m)])
            stand(m) // (a clone forgets how to find the ground)
            const body = m.getObjectByName('torso')
            if (m.userData.look) dress(m, body, [0, 1, 2, 3].map((i) => m.getObjectByName('hand' + i)), shop.name, m.userData.person === 'guest', keepers(shop)) // (his own people, not the first shop's)
            workers.push({
              x,
              z,
              job: m.userData.person,
              a: { body, limbs: [0, 1, 2, 3].map((i) => m.getObjectByName('hand' + i)) },
            })
          }
    }
  }
