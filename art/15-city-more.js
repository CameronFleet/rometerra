  for (let o of objects) {
    yield
    const { kind: k, x, z, w, d } = o,
      s = sites[k]
    if (o.landmark) continue
    if (o.kind === 'concord') statues += 4 // the old records court before it had four, and the rest keep their poses
    if (o.style) {
      monument(scene, o, cut, picks)
      bench.share(false)
      continue
    }
    if (k === 'pier') continue
    if (s && ['talk', 'trade', 'voice'].includes(s.type)) {
      const a = person(k === 'porter' ? 'porter:salt' : k)
      actors[k] = a
      a.g.position.set(x, 0.05, z)
      a.g.rotation.y = k === 'titus' ? -1.4 : 0.47
      scene.add(a.g)
      a.shade = spot(scene, x, z, 1.92, 1.34)
      pickable(k, a.g, 1.27, 2.44, 1.21)
      continue
    }
    if (k === 'house' && !o.shop && homeOf(o)) continue
    const g = new T.Group()
    g.position.set(x, 0, z)
    scene.add(g)
    if (o.shop) {
      // M2-W11: each house is turned to face its street.
      const yaw = o.shop.yaw || 0
      g.rotation.y = yaw
      const home = homeOf(o.shop)
      const id = [o.shop.name, w, d, home ? 'room' : plain(x) > 57 && plain(z) < 42, ...(o.shop.bay ? [o.shop.bay] : [])].join()
      // Reuse identical architecture without sharing ownership, picks or door fade.
      if (shopsCache.has(id)) {
        scene.remove(g)
        // On the bigger map a room is copied the first time somebody looks into it, not two thousand at the start.
        if (PLAN) later.set(o.shop, () => copy(o.shop, id, home))
        else copy(o.shop, id, home)
        if (PLAN) continue
      } else {
        apart()
        own = true
        taberna(g, o.shop, scene, cut, picks, !!home)
        own = false
        together()
        shopsCache.set(id, cut.slice(-2))
      }
      if (home) {
        inside(o.shop)
      }
      continue
    }
    if (venues[k]?.door) {
      apart()
      publicHall(g, o, scene, cut, picks)
      together()
      continue
    }
    // A tree, or a bed he gathers from: only its place is kept, and what one taps.
    if (grow && NEW[k]) {
      mute = true
      feature(g, o)
      mute = false
      const [piece, tall, high] = NEW[k]
      plant(piece, x, elevation(x, z) - 0.08, z, { s: (o.size * tall) / high, yaw: w > 2.7 && k !== 'olives' ? 0 : x + z }) // (a bed lies square, as it did)
      if (s) pickable(k, g, w + 0.3, tall, d + 0.3)
      scene.remove(g)
      continue
    }
    g.scale.setScalar(o.size)
    if (['capitol', 'saturn', 'palatine', 'aventine'].includes(k)) g.scale.y = 3
    if (k === 'house') g.scale.y = o.variant === 1 ? 2.4 : 1.75
    if (k === 'theatre') {
      theatre(g, scene, cut, picks)
      continue
    }
    if (o.yaw) g.rotation.y = o.yaw
    if (k === 'northvote') g.scale.set(1.5, 1, 2)
    if (k === 'southporticus') g.scale.set(108 / 78, 1, 25 / 28)
    if (k === 'porticus') g.scale.set(0.89, 1, 0.94)
    if (k === 'circus') g.scale.z = 3.42
    const kitted = kitOf({ id: k }) // (as in votives: the old drawing takes its turns, a kit draws the place)
    if (kitted) mute = true
    apart()
    if (o.draw) bench.share(sunless(x, z, Math.hypot(o.width, o.depth) + 10))
    if (o.draw)
      o.draw({ box, cyl, rock, prism, yardHorse, stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark, leaf, grow: kitted ? () => {} : grow })
    else feature(g, o)
    if (grow) rootIn({ x, z, yaw: g.rotation.y }, g.scale.toArray())
    together()
    if (kitted) { // what one taps is the kit's own (kit-view.js: name)
      mute = false
      passed()
      bench.share(false)
      scene.remove(g)
      ask(kitted, { id: k, place: o, x, z, yaw: g.rotation.y, scale: g.scale.x, w: o.width, d: o.depth, site: s })
      continue
    }
    const mesh = batch(g)
    bench.share(false)
    mesh.geometry.computeBoundingBox()
    const h = mesh.geometry.boundingBox.max.y * g.scale.y
    if (s?.type === 'land') {
      mesh.name = k
      picks.push(mesh)
    } else if (s) pickable(k, g, w + 0.3, h, d + 0.3)

    if (mesh) {
      const shade = spot(scene, x, z, o.width * 1.52 + 1, o.depth * 1.52 + 1, o.yaw || 0)
      if (s) {
        mesh.material = material.clone()
        mesh.material.transparent = true
        mesh.material.forceSinglePass = true
      }
      cut.push({ g, mesh, shade, x, z, w: o.width, d: o.depth, yaw: o.yaw || 0, h, k })
    }
  }
  const boards = {
    'Cattle market': 'FORVM BOARIVM',
    'Esquiline road': 'ESQVILIAE',
    'Janiculum pass': 'IANICVLVM',
    'Appian tombs': 'VIA APPIA',
    'Caelian school': 'MONS CAELIVS',
    'Flavian sand': 'HARENA',
    'Praetorian drill': 'CASTRA',
    'Aurelian frontier': 'FINES VRBIS',
  }
  for (const zone of zones) {
    yield
    if (zone.street) continue
    const g = new T.Group()
    // (On a slope it stands at the first level place round the pitch, still facing the same way.)
    const level = ([a, b]) => even(zone.x + a, zone.z + b, 6.6, 1.5, 0.3) && !nearStair(zone.x + a, zone.z + b, 6)
    const [sx, sz] = (PLAN && [[0, -6], [-4, -5], [4, -5], [-6, -2], [6, -2], [-7, 2], [7, 2], [0, -9], [-6, -8], [6, -8]].find(level)) || [0, -6]
    g.position.set(zone.x + sx, 0, zone.z + sz)
    // B2: the gang's patch is marked as it was: a daubed slogan on a stub of plastered wall, their colour on a pole and
    // a brazier. Places outside the gangs keep a name board. The fighter's own label says who he is.
    const gang = !zone.model
    const kitted = kitOf({ id: 'zone', zone })
    if (kitted) {
      passed()
      ask(kitted, { id: 'zone', zone, x: zone.x + sx, z: zone.z + sz, yaw: 0, scale: 1 })
      continue
    }
    const tint = zone.side ? 0x2c6e8c : 0xa8322a
    if (gang) {
      box(0, 0.95, 0, 4.6, 1.9, 0.4, 0xd9c3a0)
      box(0, 0.3, 0, 4.7, 0.6, 0.48, 0x9c5b41)
      box(-1.7, 1.98, 0, 1.2, 0.18, 0.44, 0xb8734f, 0.05)
      box(1.2, 1.97, 0, 1.6, 0.16, 0.44, 0xb8734f, -0.03)
      box(2.62, 1.9, 0.1, 0.12, 3.8, 0.12, wood)
      box(2.62, 3.1, 0.2, 0.9, 1.2, 0.04, tint)
      box(2.62, 3.74, 0.18, 1.1, 0.07, 0.07, wood)
      cyl(-2.95, 0.42, 0.5, 0.1, 0.84, dark, 6)
      cyl(-2.95, 0.92, 0.5, 0.36, 0.3, dark, 9, 1.4)
      for (let i = 0; i < 4; i++) rock(-2.95 + Math.cos(i * 1.6) * 0.14, 1.12, 0.5 + Math.sin(i * 1.6) * 0.14, 0.12, 0.16, 0.12, i % 2 ? 0xffb02e : 0xf0641e)
      sign(g, zone.side ? 'MILONEM · COS' : 'CLODIVS VIVIT', 0, 1.24, 0.21, 4.1, 0.86, true)
    } else {
      for (const x of [-2.2, 2.2]) box(x, 1.5, 0, 0.13, 3, 0.13, wood)
      box(0, 2.86, 0, 4.7, 0.12, 0.2, wood)
      sign(g, boards[zone.name] || zone.name.toUpperCase(), 0, 2.3, 0.05, 4.3, 0.94)
    }
    prop(g, 'sign', zone.x + sx, zone.z + sz, gang ? 6 : 4.7, 0.5, gang ? 3.8 : 3)
  }
  const lanes = [
    [-5, -10, 5, -10],
    [2, -8, 10, -8],
    [-1, -24, 10, -24],
    [-14, -14, -10, -14],
    [-15, 9, -8, 9],
    [-8, -4, -2, -4],
    [-6, -6, 7, -6],
    [4, 7, 12, 7],
    [-6, 10, 1, 10],
    [5, -12, 12, -12],
    [-7, -21, 3, -21],
  ]
  for (const q of lanes) q.splice(0, 4, ...q.map(metre))
  yield
  buildLandmarks(scene, cut, picks, spot)
  if (PLAN) buildHomeGate(scene, cut, picks, spot)
  yield
  for (const { o, people: g } of buildGreats(scene, cut, picks, spot)) {
    // People who used to stand here and don't any more: their numbers stay free (five each), so whatever is built after them is
    // still the piece that was baked under its own number (stream-baked.js).
    if (o.gone) freed.push([pieces, (pieces += 5 * o.gone)])
    for (const [u, v, facing, job, up] of o.people) {
      const a = local(job)
      a.g.position.set(u, (up ?? 0.05) - o.base, v) // (up: on a terrace. The ground's own height is added as he is drawn; the building's group has it already.)
      a.g.rotation.y = facing
      g.add(a.g)
      workers.push({ a, x: o.x, z: o.z, job })
    }
  }
  yield* buildTerraces(scene, cut)
  yield
  yield* buildKits(scene, cut, picks)
  yield
  if (PLAN) for (const o of objects) if (o.style && !o.landmark) {
    base(scene, o)
    yield
  }
  yield* buildHouses(scene, cut, picks, { get: (shop) => rooms.get(shop) || (later.get(shop)?.(), later.delete(shop), inside(shop)) })
  dense = false
  yield
  yield* drapeSteps(scene, elevation, { level }) // before the crowd is added: floors, plazas and beds follow the hills
  yield
  watch.plant() // M3
  yield
  const life = yield* streetLife(scene, lanes)
  yield
  yield* shareSteps(scene) // thrift.js
  return { cut, actors, picks, watch, life }
}
