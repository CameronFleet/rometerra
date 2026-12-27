// One repeating tile, mapped to the processional pavement. Keep the
// compass inlays and border strips above it and the floor collider below.
function sectile(g, kind, d) {
  const map = surface((ctx, n) => {
    ctx.fillStyle = '#f6dbad'
    ctx.fillRect(0, 0, n, n)
    ctx.translate(n / 2, n / 2)
    const band = (r, color, sides, angle = 0) => {
      ctx.beginPath()
      for (let i = 0; i < sides; i++) {
        const a = (i * 2 * pi) / sides + angle
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
      }
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = '#bf915d'
      ctx.lineWidth = 1.8
      ctx.stroke()
    }
    const dark = kind === 'caracalla' ? '#742936' : '#1c4b65'
    band(126, dark, 4)
    band(115, '#e8b061', 4)
    band(105, '#fff0c8', 4)
    band(76, '#306769', 8, pi / 8)
    band(60, '#fbdf9c', 8, pi / 8)
    band(49, dark, 4, pi / 4)
    band(31, '#ffe4ac', 4)
    for (const x of [-128, 128])
      for (const y of [-128, 128]) {
        ctx.save()
        ctx.translate(x, y)
        band(77, dark, 8, pi / 8)
        band(70, '#edbc79', 8, pi / 8)
        band(61, '#fff4da', 8, pi / 8)
        band(48, '#b3583a', 8, pi / 8)
        band(31, '#fad284', 4)
        ctx.restore()
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(7, Math.round(d / 3.4))
  map.anisotropy = 4
  const pavement = new T.Mesh(
    new T.PlaneGeometry(24, d, 8, 52),
    new T.MeshStandardMaterial({ map, roughness: 0.8 }),
  )
  pavement.rotation.x = -pi / 2
  pavement.position.y = 0.061
  pavement.receiveShadow = true
  g.add(pavement)
}
// The stone base under one (not a numbered piece: nothing of it is baked).
function base(scene, o) {
  const { position, colour } = drawBases(basesOf(o, elevation, rockBefore))
  if (!position.length) return
  const g = new T.BufferGeometry(), c = new T.Color(), rgb = new Float32Array(position.length)
  colour.forEach((hex, i) => c.set(hex).toArray(rgb, 3 * i))
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('color', new T.BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  packGeometry(g)
  const m = new T.Mesh(g, rigid)
  m.name = 'base'
  m.receiveShadow = true
  scene.add(m)
}
function monument(scene, o, cut, picks) {
  const { x, z, w, d, style, yaw, kind } = o
  const [draw, W, D] = pattern(o)
  const stretch = Math.min(1.22, Math.max(0.77, Math.sqrt((w * d) / (W * D))))
  const kit = {
    kind,
    wedge,
    box,
    cyl,
    rock,
    statue,
    stone,
    ivory,
    trim,
    shadow,
    brick,
    red,
    wine,
    gold,
    wood,
    dark,
    leaf,
    grow: hallOf(kind) ? () => {} : grow, // (no trees on a roof that is only seen from inside: kit-bigbaths.js)
    block: () => {},
  }
  bench.share(sunless(x, z, Math.hypot(w, d)))
  apart()
  const kitted = kitOf({ id: kind }) // (as in votives: the old drawing takes its turns, a kit draws the building)
  if (kitted) ask(kitted, { id: kind, plan: o, x, z, yaw, scale: 1, w, d, h: o.h })
  for (const door of [false, true]) {
    const g = new T.Group()
    g.position.set(x, 0.09, z)
    g.rotation.y = yaw
    scene.add(g)
    const was = muted
    if (kitted) mute = true
    draw(kit, style, W, D, door)
    if (door) together()
    if (kitted) {
      mute = false
      if (muted > was) pieces++
    }
    if (grow) rootIn({ x, y: 0.09, z, yaw }, [w / W, stretch, d / D], true)
    if (kitted && !door) keepers(g)
    if (kitted || !placed()) continue
    const mesh = batch(g, 0, 0, 0, PLAN ? levelled : material)
    if (PLAN) mesh.customDepthMaterial = levelShadow
    if (door) mesh.castShadow = false
    mesh.geometry.scale(w / W, stretch, d / D)
    mesh.geometry.computeBoundingBox()
    mesh.name = kind
    mesh.userData.hall = o
    picks.push(mesh)
    const r = Math.abs(Math.cos(yaw)),
      t = Math.abs(Math.sin(yaw))
    cut.push({
      x,
      z,
      g,
      k: kind,
      w: w * r + d * t,
      d: d * r + w * t,
      h: mesh.geometry.boundingBox.max.y,
      mesh,
      door,
      shell: !door,
      plan: o,
      shade: spot(scene, x, z, w * 0.85, d * 0.85),
    })
    bigHall(kind, cut.at(-1)) // (five of the great baths: this is drawn only while he is in there, kit-bigbaths.js the outside)
    if (!door) {
      if (style === 'diocletian' || style === 'caracalla') sectile(g, style, d)
      keepers(g)
    }
  }
  // Who works there.
  function keepers(g) {
    for (const side of [-1, 1])
      for (let i = 0; i < (w > 55 ? 4 : 1); i++) {
        const arena = style === 'colosseum'
        const u = side * (arena ? 10 + i * 2 : 2.5 + (i % 2) * 1.75),
          v = arena
            ? [-13, -10, 6, 9][i]
            : style === 'pantheon' || style === 'temple'
              ? -d * (0.088 + i * 0.06)
              : d * (0.18 - i * 0.1)
        const q = globalPoint(o, u, v)
        if (!walkable(q.x, q.z)) continue
        const job = arena
          ? i === 0
            ? 'soldier'
            : 'arena'
          : ['scribe', 'citizen', 'eques', 'vendor', 'vestal'][Math.abs(x + side + i) % 5]
        const a = local(job)
        a.g.position.set(u, 0.23, v)
        a.g.rotation.y = -side * (1.18 + 0.17 * i)
        g.add(a.g)
        workers.push({ a, x, z, job })
      }
  }
}
// A gate of the old (Servian) circuit that no street runs through stands on the wall's own line.
const oldLine = segments([servian])
function oldGate(x, z) {
  let best = null
  for (const q of oldLine) {
    const t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)),
      px = q.x + q.dx * t,
      pz = q.z + q.dz * t,
      d = Math.hypot(x - px, z - pz)
    if (d < 16 && (!best || d < best.d)) best = { d, x: px, z: pz, yaw: Math.atan2(-q.dz, q.dx), scale: 1 }
  }
  if (best) for (const s of [-1, 1]) blockProp(best.x + Math.cos(best.yaw) * s * 3.5, best.z - Math.sin(best.yaw) * s * 3.5, 2.2, 2.6, best.yaw)
  return best
}
// What still stands of that wall on each side of the gate: full height at the pier, broken away along its line.
function oldWall(scene, cut, gate) {
  const s = gate.scale,
    lx = Math.cos(gate.yaw),
    lz = -Math.sin(gate.yaw)
  // Follow the plan's own line outwards from the gate, both ways.
  const pts = []
  oldLine.forEach((q) => {
    for (let t = 0; t < q.l; t += 2.4) pts.push([q.x + q.dx * t, q.z + q.dz * t, Math.atan2(-q.dz, q.dx)])
  })
  const spots = []
  for (const [x, z, yaw] of pts) {
    const d = Math.hypot(x - gate.x, z - gate.z)
    if (d < 5.6 * s || d > 22 * s + 4) continue
    if (roadwayAt(x, z) || nearStreet(x, z, 1.5) || !freeLot(x, z, 3, 3) || !walkable(Math.round(x), Math.round(z)) || compita.some((q) => Math.hypot(q.at.x - x, q.at.z - z) < 5)) continue
    const f = 1 - (d - 5 * s) / (18 * s + 4),
      n = Math.abs(Math.round(x * 3 + z * 7)) % 4
    const h = Math.max(0.5, 5.6 * f * (0.72 + n * 0.12))
    if (f < 0.3 && n === 1) continue
    if (!scene) { // (a kit draws them: where, how high, and closed ground as before)
      pieces++
      blockProp(x, z, 2.4, 1.8, yaw)
      spots.push({ x, z, yaw, h, n, f })
      continue
    }
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = yaw
    box(0, h / 2, 0, 2.6, h, 2.2, [0xb8aa86, 0xaea07c, 0xc0b390, 0xa89a78][n])
    if (n % 2) box(0.5, h + 0.25, 0.1, 1.2, 0.5, 1.7, 0xb3a583)
    else rock(1.1, 0.25, 1.6, 0.6, 0.45, 0.5, 0xa89a78)
    const mesh = ashlar(batch(g))
    scene.add(g)
    blockProp(x, z, 2.4, 1.8, yaw)
    cut.push({ g, mesh, x, z, w: 2.6, d: 2.2, yaw, h, k: 'wall', shade: spot(scene, x, z, 3.2, 3, yaw) })
  }
  return spots
}
// A boundary stone: a rough foot, a dressed slab with a round head, two lines cut in its face.
function boundary() {
  const pale = 0xcfc3a4
  rock(0, 0.1, 0, 0.55, 0.2, 0.42, 0xa89a78)
  box(0, 0.75, 0, 0.62, 1.4, 0.3, pale)
  cyl(0, 1.45, 0, 0.31, 0.3, pale, 12, 1, 0, 0, pi / 2)
  for (const y of [0.95, 1.15]) box(0, y, 0.152, 0.4, 0.05, 0.02, 0x8f8468)
}
function votives(scene, picks, cut) {
  for (const mark of shrines) {
    if (mark.gone && ++statues) continue // (its statue's turn still counts, as below)
    // On the bigger map a statue steps aside for the streets and stairs that the plan has put there.
    if (PLAN && !mark.landmark && !mark.stands && !mark.own && !/Arcus|Porta |Septizodium/.test(mark.name)) {
      const fits = (x, z) => !nearStreet(x, z, 1.8) && even(x, z, 6, 6, 0.3) && [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([a, b]) => walkable(Math.round(x + a), Math.round(z + b)))
      for (let k = 0; k < 700 && !fits(mark.x, mark.z); k++) {
        const r = Math.sqrt(k) * 1.1, x = mark.x0 ?? (mark.x0 = mark.x), z = mark.z0 ?? (mark.z0 = mark.z)
        if (fits(x + r * Math.cos(k * 2.4), z + r * Math.sin(k * 2.4))) Object.assign(mark, { x: Math.round(x + r * Math.cos(k * 2.4)), z: Math.round(z + r * Math.sin(k * 2.4)) })
      }
    }
    const thing = things.get(mark.id)
    if (thing) Object.assign(mark, { x: thing.x, z: thing.z })
    if (mark.stands && !thing && ++statues) continue // (nothing here: the place has enough, or no room)
    const { x, z, name, id } = mark
    if (mark.landmark && ++statues) continue // (its statue's turn still counts, so the others keep their poses) its building stands there (landmark-view.js)
    const g = new T.Group()
    g.position.set(x, 0, z)
    const arch = /Arcus|Porta |Septizodium/.test(name)
    // 20 Dec (Cameron): an arch on a road straddles it exactly: centred on the line, square to it, and scaled so
    // the opening (4.6 m) is wider than the road with its footways.
    const porta = (PLAN ? /(^|· )Porta / : /^Porta /).test(name) // (two of them have their number on the plan first)
    const road = arch && (archSites.get(id) || (porta && oldGate(x, z)))
    if (PLAN && arch && !road) closeUnder(mark, { x, z, yaw: mark.own?.yaw || 0, scale: 1 })
    if (road) {
      g.position.set(road.x, 0, road.z)
      g.rotation.y = road.yaw
      g.scale.setScalar(road.scale)
    }
    else if (mark.own) g.rotation.y = mark.own.yaw
    const col = name.includes('Colossus')
    const metal = name.length % 3 ? 0x3b8071 : gold
    // A kit draws it (kit-view.js): the old drawing still takes its turns (statues' poses, numbered pieces), so nothing after it changes.
    const kitted = kitOf(thing ? { id, thing: thing.kind } : mark)
    if (kitted) mute = true
    if (thing) {
      statues++ // (as above)
      g.rotation.y = thing.yaw
      if (thing.kind === 'shrine') drawShrine({ ...kit, ...kit.colours }, 'lares')
      else if (thing.kind === 'fountain') fountain(), g.scale.setScalar(STREET_FOUNTAIN)
      else boundary()
    } else if (porta) {
      // A plain gate of the old city: two tufa piers, one round arch, a walk above (not a gilded triumphal arch).
      const tufa = 0xb8aa86, cap = 0xcfc3a4
      for (const side of [-1, 1]) {
        box(side * 3.5, 3.6, 0, 2.4, 7.2, 3, tufa)
        box(side * 3.5, 0.35, 0, 2.6, 0.7, 3.3, 0xa89a78)
        box(side * 2.42, 4.32, 0, 0.3, 0.3, 3.2, cap)
        for (let i = 0; i < 4; i++) {
          const a = (i + 0.5) * 0.39
          box(side * 2.72 * Math.cos(a), 4.4 + 2.72 * Math.sin(a), 0, 0.92, 1.12, 3.1, i % 2 ? cap : 0xc3b692, side * (a - pi / 2) + (side > 0 ? 0 : 0))
        }
      }
      box(0, 7.35, 0, 0.7, 0.8, 3.2, cap)
      box(0, 8, 0, 9.6, 1.1, 3, tufa)
      box(0, 8.65, 0, 9.9, 0.25, 3.3, cap)
      for (let i = -3; i <= 3; i++) box(i * 1.45, 9.15, 0, 0.85, 0.8, 2.6, 0xc3b692)
    } else if (arch) {
      for (const side of [-1, 1]) {
        box(side * 3.3, 3, 0, 2, 6, 2.6, brick)
        for (const j of [-0.6, 0.6]) cyl(side * 3.3 + j, 3, 1.35, 0.23, 6, ivory)
        for (const h of [0.35, 5.9]) box(side * 3.3, h, 0, 2.4, 0.6, 3, trim)
      }
      box(0, 7, 0, 9, 2, 3, stone)
      // B6: a framed panel of plain stone (it was an empty red plaque).
      for (const s of [-1, 1]) {
        box(0, 7.05, s * 1.5, 6.3, 1.3, 0.1, trim)
        box(0, 7.05, s * 1.55, 5.9, 0.95, 0.1, ivory)
      }
      box(0, 8.2, 0, 9.5, 0.45, 3.3, gold)
      statue(0, 8.4, 0, 3.8, metal)
    } else if (name.includes('Sepulcrum Cestii')) {
      cyl(0, 7, 0, 9, 14, ivory, 4, 0.015, 0, 0.785)
      box(0, 0.4, 0, 13, 0.8, 13, stone)
    } else if (/Columna/.test(name)) {
      box(0, 1, 0, 4, 2, 4, trim)
      cyl(0, 10, 0, 1.13, 16, ivory, 16, 0.85)
      for (let j = 0; j < 16; j++) cyl(0, 2 + j, 0, 1.2 - j * 0.01, 0.19, gold, 16, 1, 0.15)
      cyl(0, 18, 0, 1.78, 0.7, gold)
      statue(0, 18.35, 0, 3, metal)
    } else if (/Templum |Bona Dea|Fortis Fortunae|Hercules Custos|Sacellum/.test(name)) {
      box(0, 0.19, 0, 9, 0.38, 8, stone)
      box(0, 3.12, -3, 8, 5.52, 0.43, wine)
      box(0, 3.36, -2.72, 5, 4.71, 0.23, 0x146475)
      for (const a of [-3.6, -2.1, 2.1, 3.6]) {
        cyl(a, 3.1, 3, 0.33, 5.55, ivory)
        cyl(a, 5.67, 3, 0.47, 0.5, gold)
      }
      box(0, 6, 0, 9, 0.65, 8, red)
      box(0, 6.42, 0, 9.45, 0.21, 8.5, gold)
      for (const s of [-1, 1]) box(2.3 * s, 7.28, 0, 5.2, 0.46, 9, brick, -s * 0.34)
      statue(0, 0.39, 0, 4.65, metal)
    } else if (/Fons|Nymphaeum|Thermae|Castellum|Cloaca|Meta Sudans/.test(name)) {
      cyl(0, 0.44, 0, 4, 0.88, trim, 12)
      cyl(0, 0.9, 0, 3.55, 0.12, 0x339ba7, 12)
      cyl(0, 1.21, 0, 1.23, 1.04, stone)
      statue(0, 1.73, 0, 3.86, metal)
      for (let j = 0; j < 6; j++)
        cyl(2.35 * Math.cos(j * 1.047), 1.62, 2.35 * Math.sin(j * 1.047), 0.13, 1.4, 0xa5ebe0, 6, 0.25, 0.34, -j * 1.047)
    } else {
      const high = name.includes('Obeliscus')
      box(0, 0.42, 0, 2, 0.84, 1.68, brick)
      box(0, 0.91, 0, 2.28, 0.19, 1.91, trim)
      if (high) obelisk(cyl, 0, 1.005, 0, 18, 0xc06943, gold)
      else statue(0, 1, 0, col ? 16 : 3.8, metal)
    }
    if (kitted) {
      mute = false
      passed()
      ask(kitted, { mark, id, ...(thing && { thing: thing.kind }), x: g.position.x, z: g.position.z, yaw: g.rotation.y, scale: g.scale.x, road, stubs: porta && road ? oldWall(null, null, road) : [] })
      continue
    }
    const m = porta ? ashlar(batch(g)) : batch(g)
    m.name = id
    m.userData.mark = mark
    if (porta && road) oldWall(scene, cut, road)
    picks.push(m)
    m.geometry.computeBoundingBox()
    const { max } = m.geometry.boundingBox
    // An arch stands where archSite put it, not at the plan's dot, and throws a small shadow under each pier.
    const s = road ? road.scale : g.scale.x,
      at = g.position
    if (road) for (const side of [-1, 1]) spot(scene, at.x + Math.cos(road.yaw) * side * 3.3 * s, at.z - Math.sin(road.yaw) * side * 3.3 * s, 3.4 * s, 4 * s, road.yaw)
    cut.push({
      g,
      mesh: m,
      k: id,
      x: at.x,
      z: at.z,
      w: max.x * 2 * s,
      d: max.z * 2 * s,
      ...((road || thing) && { yaw: (road || thing).yaw }),
      h: max.y * s,
      shade: spot(scene, x, z, road ? WIDEST * 2 : 4, 3),
    })
    scene.add(g)
  }
}
