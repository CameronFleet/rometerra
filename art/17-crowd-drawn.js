  // All of one coat are drawn together, like the crowd: five hundred little pieces were a third of what a frame had to ask for.
  for (const b of beasts.values()) b.all = b.parts.map((m, k) => instances(m, b.list.length * [1, 4, 2][k]))
  const beastShades = instances(contact, animals.length)
  const flock = [0, 1, 2].map(() => null)
  for (let j = 0; j < 45; j++) {
    const g = new T.Group()
    loft([[0.02, -0.46, 0.1, 0.012], [0, -0.26, 0.05, 0.04], [0, -0.02, 0.1, 0.09], [0.02, 0.16, 0.075, 0.075], [0.05, 0.27, 0.06, 0.06], [0.04, 0.33, 0.025, 0.025], [0.03, 0.4, 0.01, 0.01]], [0x59626b, 0x8f949c, 0x8f949c, 0x8f949c, 0x6f7a80, 0xe0a13a], 6)
    batch(g)
    const wings = []
    for (const side of [-1, 1]) {
      const W = (x, y, z) => [x * side, y, z], wing = (p, q, r, s, c) => (side > 0 ? (quad(p, q, r, s, c), quad(s, r, q, p, c)) : (quad(s, r, q, p, c), quad(p, q, r, s, c)))
      wing(W(0.05, 0.02, -0.12), W(0.05, 0.02, 0.12), W(0.4, 0.03, 0.17), W(0.4, 0.03, -0.12), stone) // from the shoulder to the wrist, then the long feathers
      wing(W(0.4, 0.03, -0.12), W(0.4, 0.03, 0.17), W(0.78, 0.02, -0.06), W(0.62, 0.02, -0.24), 0x9aa0a8)
      wing(W(0.62, 0.02, -0.24), W(0.78, 0.02, -0.06), W(0.84, 0.02, -0.26), W(0.72, 0.02, -0.33), 0x59626b)
      wings.push(batch(g))
    }
    g.children.forEach((m, k) => (j ? m.geometry.dispose() : (flock[k] = instances(m, 45))))
    birds.push({ g, wings })
  }
  yield
  // The street's own kinds, near and far: six milliseconds each, and several of them at once where a crowd comes in sight.
  if (PLAN && lively && globalThis.location) for (const k of new Set(lively.sequence.map((w) => w.kind))) for (const away of [false, true]) lively.kindOf(k, away)?.ready(), yield 'pause'
  const vapour = new T.SpriteMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
    opacity: 0.21,
    color: 0xe7d2b9,
  })
  const puffs = smoke.flatMap(([x, y, z]) =>
    Array.from({ length: 5 }, (_, i) => {
      const m = new T.Sprite(vapour)
      scene.add(m)
      return { x, y, z, i, m }
    }),
  )
  const people = []
  let gathering, clearance = 0,
    density = 1 // M1 city mood: the share of the street crowd out of doors
  // A fixed, even spread of who stays indoors (golden-ratio hash of the route).
  routes.forEach((q, j) => (q.out = (j * 0.6180339887) % 1))
  const loc = new T.Vector3()
  // Walkers outside the picture are not drawn: most of those about him, at some 1,650 triangles each. They walk on all the
  // same, and cast no shadow but the spot under their feet. camera: where it stands in this very frame. whole(): everybody
  // again, for a picture through another lens (view.js). ?cull=0 draws them all, always.
  const asked = new URLSearchParams(globalThis.location?.search || '').get('cull')
  let culling = asked ? asked !== '0' : PLAN ? true : CULL_TODAY
  const frustum = new T.Frustum(), lensMatrix = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 3)
  let last = null, left = 0 // left: how many were in reach but not drawn
  function again(all) {
    if (last) update(...last, all)
  }
  const whole = () => left && again(true)
  function update(p, t, dt, fighting, warned, intercept, camera = null, all = null) {
    if (all === null) pool?.update(p, dt, { eye: camera?.position, density, others: around })
    last = [p, t, 0, fighting, warned, intercept, camera]
    const cull = culling && camera && !all
    if (cull) {
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(lensMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    }
    left = 0
    around = 0
    const shown = (a) => {
      for (let o = a.body.parent; o; o = o.parent) if (!o.visible) return false
      if (!cull) return true
      a.body.getWorldPosition(ball.center)
      return frustum.intersectsSphere(ball)
    }
    let index = 0
    function dot(x, z, type) {
      const q = (people[index++] ??= {})
      q.x = x
      q.z = z
      q.type = type
    }
    for (const mark of chalk) mark.visible = warned
    chalkHouses(warned)
    still.budget = 2
    for (const { a, x, z, job } of workers) {
      const dx = Math.abs(p.x - x), dz = Math.abs(p.z - z)
      if (dx > 42 || dz > 40) {
        // (made only for someone the picture may show: his building is drawn, and he stands in front of the lens.)
        if (!a.aside && dx < 330 && dz < 330 && a.body.parent.visible && !a.body.parent.fadeMaterial?.transparent && (a.one || (still.budget > 0 && shown(a)))) inOne(a, true)
        continue
      }
      inOne(a, false)
      a.body.getWorldPosition(loc)
      dot(loc.x, loc.z, job !== 'guest' && a.body.parent.userData.person ? 'shop' : undefined)
      // (Whoever stands beyond Lucius in a shop is in nobody's way: the keeper used to go as he stepped up to the counter, being near the picture's edge.)
      const beyond = camera && a.body.parent.userData.person && Math.hypot(loc.x - camera.position.x, loc.z - camera.position.z) > Math.hypot(p.x - camera.position.x, p.z - camera.position.z)
      fadeFigure(a.body.parent, beyond || !intercept(loc.x, loc.z), dt)
      const u = t * (job === 'scribe' ? 5 : 2.38) + x + z
      a.body.rotation.x = 0.13 + 0.13 * Math.sin(u)
      a.body.rotation.y = 0.26 * Math.sin(u * 0.5)
      a.limbs[0].rotation.x = -1.05 + 0.39 * Math.cos(u)
      a.limbs[2].rotation.x = -0.92 + 0.35 * Math.cos(u + (job === 'Bakery' ? 0 : 1.9))
      if (job === 'guest') a.limbs[0].rotation.x = -1.28 + 0.93 * Math.sin(u * 0.56)
    }
    clearance += (Number(fighting) - clearance) * (1 - Math.exp(-dt * 5))
    let count = 0
    lively?.begin?.()
    for (const { a, pieces, batchList, sellers, lively: own } of crowd) {
      let n = 0
      for (const q of batchList) {
        if (q.pool ? !q.active : Math.abs(q.x - p.x) > 122 || Math.abs(q.z - p.z) > 122 || n >= 380 || q.out >= density * sight.crowd) continue
        if (!q.pool) wander(q, dt)
        const dist = Math.hypot(q.px - p.x, q.pz - p.z)
        if (dist > 82 * sight.folk) continue
        if (!q.pool) around++
        // Pass to one side of the courier.
        const nx = Math.cos(q.yaw),
          nz = -Math.sin(q.yaw)
        const lateral = (q.px - p.x) * nx + (q.pz - p.z) * nz
        if (dist > 3.6) q.pass = 0
        else if (!q.pass) q.pass = lateral < 0 ? -1 : 1
        const gap =
          (1 - T.MathUtils.smoothstep(dist, 1.3, 3.6)) * Math.max(0, 1.45 - lateral * q.pass) * q.pass
        const x = q.px + gap * nx,
          z = q.pz + gap * nz
        // Bystanders step back as a fight starts, leaving room for both crews.
        const side = Math.hypot(x - p.x, z - p.z)
        const step = (clearance * Math.max(0, 4.6 - side)) / Math.max(0.25, side)
        const size = q.height * (1 - T.MathUtils.smoothstep(dist, 69 * sight.folk, 82 * sight.folk))
        a.g.scale.setScalar(size)
        a.g.position.set(x + step * (x - p.x), 0.067, z + step * (z - p.z))
        const watching = gathering?.watch(q, a.g.position.x, a.g.position.z)
        if (watching === false) continue
        if (watching) a.g.position.set(watching.x, .067, watching.z)
        const to = intercept.aside?.(a.g.position.x, a.g.position.z)
        if (to) a.g.position.set(to.x, .067, to.z)
        dot(a.g.position.x, a.g.position.z)
        if (intercept(a.g.position.x, a.g.position.z)) continue
        a.g.rotation.y = watching?.yaw ?? q.yaw
        q.phase += dt * 7.4 * q.speed
        if (cull) {
          const { x: X, z: Z } = a.g.position
          ball.center.set(X, elevation(X, Z) + deck(X, Z) + 1, Z)
          if (!frustum.intersectsSphere(ball)) { left++; continue }
        }
        const stride = watching ? 0 : Math.sin(q.phase) * 0.51 * q.speed
        const bob = 0.06 * Math.abs(stride) + 0.018 * Math.sin(2 * t + q.phase)
        if (own) a.g.updateMatrixWorld(true), own.kindOf(q.who.kind, dist > FULL * sight.folk).put(a.g.matrixWorld, q.who.look, stride, bob, -stride - 0.05, stride - 0.05)
        else {
        a.body.position.y = bob
        a.limbs.forEach((l, j) => (l.rotation.x = (j === 1 || j === 2 ? stride : -stride) - 0.05))
        a.g.updateMatrixWorld(true)
        for (const [m, inst] of pieces) inst.setMatrixAt(n, m.matrixWorld)
        }
        contact.position.set(a.g.position.x, 0.069 + deck(a.g.position.x, a.g.position.z), a.g.position.z)
        contact.scale.set(1.75 * size, 1.29 * size, 1)
        contact.updateMatrix()
        shadows.setMatrixAt(count++, contact.matrix)
        n++
      }
      let sold = 0
      for (const q of sellers) {
        const dist = Math.hypot(q.x - p.x, q.z - p.z)
        if (dist > 82 * sight.folk || (!own && sold >= SELLERS)) continue
        if (dist < 42) dot(q.x, q.z)
        if (intercept(q.x, q.z)) continue
        if (cull) {
          ball.center.set(q.x, elevation(q.x, q.z) + 1, q.z)
          if (!frustum.intersectsSphere(ball)) continue
        }
        const u = t * 2.38 + q.phase, work = dist < 42 ? 1 : 0
        a.g.scale.setScalar(0.86 - 0.86 * T.MathUtils.smoothstep(dist, 69 * sight.folk, 82 * sight.folk))
        a.g.position.set(q.x, 0.02, q.z)
        a.g.rotation.y = q.yaw
        if (own) {
          const reach = (j) => -0.95 + work * 0.32 * Math.cos(u + j * 0.95)
          a.g.updateMatrixWorld(true), own.kindOf(STALLS[q.cast % 4], dist > FULL * sight.folk).put(a.g.matrixWorld, q.cast >> 2, 0.05, 0, reach(0), reach(2), 0.08 + work * 0.04 * Math.sin(u), work * 0.26 * Math.sin(u * 0.5))
          continue
        }
        a.body.position.y = 0
        a.body.rotation.set(0.08 + work * 0.04 * Math.sin(u), work * 0.26 * Math.sin(u * 0.5), 0)
        a.limbs.forEach((l, j) => (l.rotation.x = j % 2 ? 0 : -0.95 + work * 0.32 * Math.cos(u + j * 0.95)))
        a.g.updateMatrixWorld(true)
        for (const [m, inst] of pieces) inst.setMatrixAt(n, m.matrixWorld)
        n++, sold++
      }
      if (own) { own.end(); continue }
      a.body.rotation.set(0, 0, 0)
      for (const [, inst] of pieces) {
        sendUsed(inst, n)
      }
    }
    people.length = index
    sendUsed(shadows, count)
    for (const q of animals) {
      wander(q, dt)
      const up = deck(q.px, q.pz) // on a landmark's steps
      q.g.position.set(q.px, 0.07 + up, q.pz)
      q.g.rotation.y = q.yaw
      q.up = up
      q.seen = !intercept(q.px, q.pz, q.wheels.length ? 2.5 : 0.9)
      q.phase += dt * q.speed * 7
      q.feet.forEach(
        (m, j) => (m.rotation.x = (j === 1 || j === 2 ? 1 : -1) * Math.sin(q.phase) * 0.49 * q.speed),
      )
      for (const wheel of q.wheels) wheel.rotation.x = q.phase * 0.32
      if (q.seen && cull) {
        ball.center.set(q.px, elevation(q.px, q.pz) + up + 1, q.pz)
        if (!frustum.intersectsSphere(ball)) { left++; q.seen = false }
      }
    }
    let shaded = 0
    for (const { list, all } of beasts.values()) {
      const n = [0, 0, 0]
      for (const i of list) {
        const q = animals[i]
        if (!q.seen) continue
        q.g.updateMatrixWorld(true)
        all.forEach((inst, k) => { for (const m of q.limbs[k]) inst.setMatrixAt(n[k]++, m.matrixWorld) })
        contact.position.set(q.px, 0.069 + q.up, q.pz)
        contact.scale.set(...q.shade, 1)
        contact.updateMatrix()
        beastShades.setMatrixAt(shaded++, contact.matrix)
      }
      all.forEach((inst, k) => sendUsed(inst, n[k]))
    }
    sendUsed(beastShades, shaded)
    birds.forEach(({ g, wings }, i) => {
      const u = 0.236 * t + i * 0.072 + Math.floor(i / 5) * 1.7
      g.position.set(
        ((i % 3) - 1) * 69 + Math.sin(u) * 24,
        // The northern flock crosses the Curia roof on its way to the Forum.
        (i < 15 ? 25 : 8) + (i % 6) + Math.sin(u * 3),
        Math.floor(i / 15) * 103 - 91 + Math.cos(u) * 27 + (i % 5),
      )
      g.rotation.y = u + pi / 2
      wings[0].rotation.z = Math.sin(t * 8 + i) * 0.53
      wings[1].rotation.z = -wings[0].rotation.z
      g.updateMatrixWorld(true)
      flock.forEach((inst, k) => inst.setMatrixAt(i, g.children[k].matrixWorld))
    })
    for (const inst of flock) inst.instanceMatrix.needsUpdate = true
    for (const { x, y, z, i, m } of puffs) {
      const u = (t * 0.21 + i * 0.2) % 1
      m.position.set(x + u * u * 4, y + 7 * u, z + Math.sin(u * 6) * 0.45)
      m.scale.setScalar(Math.sin(u * pi) * 4)
    }
  }
  return {
    update,
    calls,
    people,
    pool,
    whole,
    again,
    set gathering(value) { gathering = value; again(true) },
    get density() {
      return density
    },
    set density(f) {
      density = f
    },
    // Crowd figures drawn last frame (tests).
    get drawn() {
      if (lively) return lively.drawn
      return crowd.reduce((n, c) => n + (c.pieces[0]?.[1].count || 0), 0)
    },
  }
}
