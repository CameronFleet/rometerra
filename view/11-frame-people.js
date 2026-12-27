    // In the street he stands on the paving, and his ring lies on the highest stone it touches (a raised footway or
    // kerb used to swallow half of it).
    const footing = indoor || indoorRoom ? 0 : streetLift(p.x, p.z)
    const lift = indoor ? 0.14 : onDais ? 0.17 : 0.022 + footing
    const under = indoor || indoorRoom ? lift : 0.022 + Math.max(footing, ringLift(p.x, p.z))
    // (A landmark's steps are already in the height every figure is stood at: roads.js groundMatrix.)
    // (So are a stair's.)
    const counted = indoor || indoorRoom ? 0 : PLAN && slopeAt(p.x, p.z) ? footing : deck(p.x, p.z)
    hero.g.position.set(p.x, 0.07 + lift - counted + (p.lift || 0), p.z) // M2: p.lift raises (climb) or sinks (swim) Lucius on an Athletics crossing
    layMark(shadow, p.x, p.z, 0.065, under)
    layMark(halo, p.x, p.z, 0.079, under)
    layMark(border, p.x, p.z, 0.078, under)
    const marker = 1 + wide * 2.6
    halo.scale.setScalar(marker)
    border.scale.setScalar(marker)
    // Round 13: face a point a stride or so along the route, so Lucius leans
    // into each bend instead of snapping round at the waypoint.
    const aim = (path.length && lookAhead(p, path)) || work || stances.get(opponent || fight?.foes[target])
    if (aim && Math.abs(aim.x - p.x) + Math.abs(aim.z - p.z) > 0.02) facing = Math.atan2(aim.x - p.x, aim.z - p.z)
    if (seeing && !path.length && !work) facing = bearing - Math.PI
    if (aimed?.face !== undefined) facing = aimed.face // games: he shows the stands his face
    turn(hero, facing, dt)
    animate(hero, t, dt, path.length, work, !!fight || !!enemy)
    if (!region) locals.forEach((a, i) => {
      const e = turf[i],
        d = state.kit.fallen[i] || (e.down ? downed : undefined) // round 13: felled by another player (shared rivals)
      if (!d) a.fall = 0
      else if (!a.wasDown && !initial) a.fall = 1.11
      a.wasDown = !!d
      a.fall = Math.max(0, (a.fall || 0) - dt)
      a.dead = !!d

      if (a.fall && !a.fading) {
        a.g.traverse((m) => {
          if (m.material) {
            m.material = ownCopy(m.material)
            m.material.transparent = true
          }
        })
        a.fading = true
      }
      if (a.fading)
        a.g.traverse((m) => {
          if (m.material) m.material.opacity = d ? Math.min(1, a.fall * 5) : 1
        })
      const distance = Math.hypot(p.x - e.x, p.z - e.z)
      a.g.visible = a.shade.visible =
        (!d || a.fall > 0) &&
        !e.calm && // M1 hook: the First Day's spawn is kept clear (ink-view.js)
        !fight &&
        distance < dist + 94 &&
        ((!inside && !duo?.eye) || enemy === e || !intercept(e.x, e.z))
      a.ring.visible = a.purse.visible = !!d && !a.fall && !d.rest && !fight && distance < dist + 94
      if (distance > 32) return
      const spot = stances.get(e) || e
      const approach = stances.has(e) || initial ? 1 : 1 - Math.exp(-dt * 10)
      a.g.position.x += (spot.x - a.g.position.x) * approach
      a.g.position.z += (spot.z - a.g.position.z) * approach
      a.shade.position.set(a.g.position.x, 0.065, a.g.position.z)
      a.ring.scale.setScalar(1 + 0.1 * Math.sin(t * 4))
      a.purse.rotation.y = t
      if (!a.g.visible) return
      turn(a, Math.atan2(p.x - a.g.position.x, p.z - a.g.position.z), dt)
      animate(a, t + i, dt, false, false, true)
    })
    rivals.forEach((a, i) => {
      const e = fight?.foes.find((e) => e.side === i)
      a.g.visible = a.shade.visible = !!e
      if (!e) return
      const stance = stances.get(e) || e
      a.g.position.set(stance.x, 0.07, stance.z)
      a.shade.position.set(stance.x, 0.065, stance.z)
      turn(a, Math.atan2(p.x - a.g.position.x, p.z - a.g.position.z), dt)
      a.dead = !e.hp
      animate(a, t + i, dt, false, false, true)
    })
    goal.visible = !!path.length && !aimed?.bare // games: no flag on his way in
    if (path.length) {
      const end = path.at(-1)
      layMark(goal, end.x, end.z, 0.1, room || indoor ? 0 : ringLift(end.x, end.z))
      goal.scale.setScalar(0.97 + 0.14 * Math.sin(t * 7))
    }
    dots.forEach((d, i) => {
      d.visible = i < path.length - 1 && !aimed?.bare
      if (d.visible) layMark(d, path[i].x, path[i].z, 0.085, deck(path[i].x, path[i].z))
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
    if (finds.size || state.ground.length) ground()
    // A shoe-height item needs a lower sightline than the hero's chest.
    // Check the nearby ground disks before instancing foreground walkers.
    let clearView = intercept
    if (finds.size) {
      const rays = []
      for (const { position } of finds.values()) {
        if (Math.hypot(position.x - p.x, position.z - p.z) < 7)
          rays.push(sightline(position, eye, null, 0.27))
      }
      if (rays.length)
        clearView = (x, z, r, h) =>
          intercept(x, z, r, h) || rays.some((ray) => ray(x, z, r ?? 1.03, h ?? 3.3))
    }
    if (fight !== currentBout) clearStreet(fight, p)
    // The first moments of a new journey: nobody passes close by him, between him and the lens down to his feet, or so close
    // behind that the two run together in the picture, and no cart comes near, so that a new player sees at once who he is. The people of the quest stay where they are.
    const calm = PLAN && state.intro === 0 && Math.hypot(p.x, p.z - 3) < 12
    const [awayX, awayZ] = [Math.sin(bearing), Math.cos(bearing)], behindHim = (x, z) => { const back = (p.x - x) * awayX + (p.z - z) * awayZ; return back > 0 && back < 10 && Math.abs((x - p.x) * awayZ - (z - p.z) * awayX) < 1.3 }
    const toFeet = calm && sightline(p, eye, null, 0.1), others = clearView
    const ring = gathering || aimed?.ring // games: { x, z, r }: nobody strolls through a spar
    const others0 = calm ? (x, z, r = 0.64, h) => Math.hypot(x - p.x, z - p.z) < (r > 1 ? 24 : 5) || toFeet(x, z, r + 0.5, 2.2) || behindHim(x, z) || others(x, z, r, h) : clearView
    const passers = ring ? (x, z, r, h) => Math.hypot(x - ring.x, z - ring.z) < ring.r || others0(x, z, r, h) : roomy ? (...at) => others0(...at) : others0
    if (roomy) passers.aside = aside
    flow.sim.calm = calm
    for (const [id, a] of Object.entries(actors)) {
      if (a.hidden) continue // M1 hook: mood extras off duty
      const s = a.stand || home(id, a)
      const pos = a.g.position
      const walking = Math.hypot(pos.x - s.x, pos.z - s.z) > 0.12
      const step = initial ? 1 : 1 - Math.exp(-dt * 5)
      pos.x += (s.x - pos.x) * step
      pos.z += (s.z - pos.z) * step
      fadeFigure(a.g, (partner && Math.hypot(pos.x - partner.x, pos.z - partner.z) < 0.3) || !clearView(pos.x, pos.z), dt)
      a.shade.visible = a.g.visible
      a.shade.position.set(pos.x, 0.063, pos.z)
      if (fight || id === duo?.spot.site || Math.hypot(p.x - pos.x, p.z - pos.z) < 3.3)
        turn(a, Math.atan2(p.x - pos.x, p.z - pos.z), dt)
      animate(a, t + s.x, dt, walking)
    }
    // Who has just caught him in the street stands beside him once the talk is over, not between him and the lens.
    if (calm && !duo) for (const a of standing.values()) if (a.mesh.visible && !a.aside && Math.hypot(a.x - p.x, a.z - p.z) < 4) {
      const spot = [2.3, -2.3].map((u) => ({ x: p.x + awayZ * u - awayX * 0.8, z: p.z - awayX * u - awayZ * 0.8 })).find((q) => walkable(Math.round(q.x), Math.round(q.z)))
      if (spot) stand(a.look, spot.x, spot.z, a.at), (a.mesh.rotation.y = Math.atan2(p.x - spot.x, p.z - spot.z))
      a.aside = true
    }
    // Stand-ins leave once Lucius is well away from their step.
    for (const a of standing.values()) if (a.mesh.visible && a.at !== castPlace && !duo && Math.hypot(a.x - p.x, a.z - p.z) > 26) a.mesh.visible = false
    // Make the same small opening in the crowd used for a street bout.
    const collecting = state.ground.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 3.4)
    otto.update(p, t, dt, { away: !!(fight || enemy || calm), indoor: !!(state.bath.inside || room), flight: flow.sim.density < 1, intercept: clearView }) // M1 hook
    if (gathering) passers.watch = gathering.watch
    if (region) region.update(p, t, dt, gathering ? passers : clearView)
    else {
    life.update(p, t, dt, !!(fight || enemy || collecting || calm), bathStep(state) === 4, passers, camera)
    roadway.update(p, dt, range)
    roadway.hole(room?.type === 'shop' ? room : null)
    if (!stream) groundLaying?.step(p, Math.max(sight.ground, scene.fog.far))
    flow.update(p, t, dt, !!(fight || enemy || collecting || calm), passers, !!(state.bath.inside || room))
    motes.position.set(Math.sin(t * 0.32), Math.sin(t * 0.45) * 0.6, Math.cos(t * 0.34))
    for (let i = 0; i < 48; i++) {
      const f = (i * 0.117 + t * 1.25) % 1,
        r = 0.05 + f * 0.52
      drops.setMatrixAt(i, drop.makeTranslation(-5 + r * Math.sin(i * 2.4), 0.69 + f * (1 - f) * 0.44, 1.15 + r * Math.cos(i * 2.4)))
    }
    drops.instanceMatrix.needsUpdate = true
    vault(t, indoor, intercept)
    if (!region) { // the small bath house: its own outside, or the hall round its rooms (kit-baths.js)
      showBath(indoor || room?.kind === 'baths')
      if (bigWalls(p, camera.position)) renderer.shadowMap.needsUpdate = true // the five great ones (kit-bigbaths.js)
    }
    collector.g.visible = collector.shade.visible = !intercept(86.8, 12)
    street.animate(t, intercept)
    mist(t, dt)
    }
    const first = initial
    initial = false
    tilt = ownTilt
    const page = document.body.classList, opening = page.contains('opening')
    if (!region) {
      stream?.update(p, camera, dt, still || first)
      updateLandmarks(camera.position, dt, lights.lamp, still)
      setCrowd('curia', { full: senators(state) }) // the Senate on its benches, or a few of it
      updateGreats(camera.position, p, dt, lights.lamp, still, camera, unseen ? 'unseen' : opening || calm)
      folk.update(p, t, dt, { camera, clear: passers, still, day: Math.max(0, 1 - lights.lamp) })
      seated.update(p, dt, { still, lamp: lights.lamp })
      updateHouses(camera, t, dt, lights.lamp, room?.type === 'shop' ? room : null, still || first, scene.fog.far)
      updateHills(camera, t, dt, lights.lamp, still || first, scene.fog.far)
    }
    // Behind the title, and behind a new journey's first card, the city comes up once all it shows is there in full. It waits
    // three seconds at most, and Begin never.
    if (unseen && (region || greatsReady() || !(opening || calm) || (unseen += dt) > 3)) (unseen = 0), page.remove('unseen')
    bake()
    warm.step(scene, camera)
    renderer.render(scene, camera)
    if (!checked) (checked = true), letGo(), renderer.debug.checkShaderErrors || brokenShaders(renderer)
    drawnCamera = camera
    if (!region) keep.update(p, camera, spread + sight.reach + 200 * airing) // what is far behind him leaves the GPU (thrift.js)
  }
  yield 'pause'
  const keep = keeper(rome, cut)
  onlySeen(scene)
