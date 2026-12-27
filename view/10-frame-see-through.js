    // Monument views aim above the player. Test visibility down to the courier's feet.
    const baseY = vista ? feetAt(p.x, p.z) + 0.5 : look.y - 1.3
    const rise =
      vista || indoor || eye.y > focus.y + dist * Math.sin(tilt) + 0.02
        ? (camera.position.y - baseY) /
          Math.max(1, Math.hypot(camera.position.x - p.x, camera.position.z - p.z))
        : Math.tan(tilt)
    const toHim = seeing ? (x, z) => Math.hypot(x - p.x, z - p.z) < 0.6 : sightline(p, eye, camera), // (nobody stands before him in his own eyes)
      toThem = (duo?.eye || talkShot) && sightline(duo?.eye ? duo.spot : talkShot, eye, null) // passers-by don't stand in front of the speaker
    // The person he talks to is never culled for standing near the lens (indoors that emptied Aquila's chair).
    const partner = duo?.eye ? duo.spot : talkShot
    const intercept = partner ? (x, z, r, h) => Math.hypot(x - partner.x, z - partner.z) < 0.95 || toHim(x, z, r, h) || (!!toThem && toThem(x, z, r, h)) : toHim // (nor does a passer-by share their spot)
    const floorY = feetAt(p.x, p.z) // (not `ground`: that's the dropped-items function called later in render)
    // Torso to head (not the feet: a kerb-high footing beside him isn't blocking the view of him).
    for (let i = 0; i < 3; i++) Object.assign(chest[i], { x: p.x, y: floorY + 0.95 + 0.45 * i, z: p.z })
    sightTargets.length = 0
    sightTargets.push(...chest)
    // On a stair the steps on both sides of him too: the lens looks over the roofs of the houses below, and one close under it
    // would cover half the way up.
    if (PLAN && !inside && nearStair(p.x, p.z, 0)) for (const u of [-2.2, 2.2]) sightTargets.push({ x: p.x + Math.cos(bearing) * u, y: floorY + 0.7, z: p.z - Math.sin(bearing) * u })
    // A rival he is fighting must stay in view too.
    for (const q of combatants || []) {
      const e = stances.get(q)
      if (e && (q === opponent || q.hp)) sightTargets.push({ x: e.x, y: feetAt(e.x, e.z) + 1.2, z: e.z })
    }
    // ... and so must whoever he is talking to.
    if (duo?.eye) for (const y of [1.2, 1.85]) sightTargets.push({ x: duo.spot.x, y: feetAt(duo.spot.x, duo.spot.z) + y, z: duo.spot.z })
    openTo(camera, p.x, floorY + 1.4, p.z)
    const hallOver = room?.landmark?.great ? room.landmark : null
    // (Indoors the lens never stands behind a wall, but for a moment in a doorway, or with a column between: then that opens.)
    if (seeing || (inside && !hallOver)) ghosts.clear(), nearSight.clear()
    else {
      sightBlockers(blockers, camera.position, sightTargets, SIGHT.hard, ghosts)
      sightBlockers(blockers, camera.position, sightTargets, SIGHT.soft, nearSight)
      for (const o of sightBlockers(vaultsOver, camera.position, sightTargets, SIGHT.hard, roofed)) ghosts.add(o), nearSight.add(o)
      // A forum's roof over him, seen from above between two of its columns.
      for (const f of roofsBetween(camera.position, chest[1], roofed)) {
        const o = cut.find((q) => q.landmark === f)
        if (o) ghosts.add(o), nearSight.add(o)
      }
    }
    // Would the usual camera, as he set it, look at him through a great building? (Asked of that one, not of where the lens is
    // now, or it would go up, be clear, and come down again.)
    if (PLAN && !inside) {
      const far = Math.min(zoom, 144) * Math.max(1, Math.min(1.44, 1 / camera.aspect)), up = Math.max(flat, terrainTilt)
      usual.x = p.x + Math.sin(bearing) * Math.cos(up) * far
      usual.z = p.z + Math.cos(bearing) * Math.cos(up) * far
      usual.y = floorY + 1.55 + Math.sin(up) * far
      sightBlockers(blockers, usual, chest, SIGHT.soft, great)
      const hid = [...great].some((o) => !o.terrace && !o.house && !o.landmark?.terraced && (o.landmark || Math.max(o.w, o.d) >= 24))
      since = hid ? Math.max(0, since) + dt : Math.min(0, since) - dt
      hidden = since > 0.35 || (hidden && since > -0.9) // (a moment's look before it goes up, a longer one before it goes back)
    } else (since = 0), (hidden = false)
    // The Balneum furnishings are a separate mesh from the facade.
    // Cut them on the same plane when the street camera backs into the baths.
    if (!inside && !seeing) {
      if (Math.abs(p.x - bathRooms.x) < dist + 20 && Math.abs(p.z - bathRooms.z) < dist + 20) {
        rig.section(bathRooms, origin, direction, 0.35)
      }
      steam.visible = false
    } else steam.visible = indoor
    // (A wide gate's vault comes down lower at its sides than the box of its span: from outside and above it is in the way there too.)
    if (PLAN && !inside && !seeing && wideGate(p.x, p.z, 1.5)) for (const b of spans.list) if (slab({ ...b, y0: b.y0 - 3.4 }, camera.position, chest[0], 0.12)) ghosts.add(b.ref), nearSight.add(b.ref)
    // Buildings whose box holds the lens (Lucius on a temple's steps: the boom isn't pushed out of the one he stands in).
    holding.clear()
    if (!seeing && (!inside || hallOver)) {
      const holdsHim = new Set(upward ? holders(blockers, p.x, floorY + 1.4, p.z) : []) // (he stands there himself: it is not solid there)
      for (const b of holders(blockers, camera.position.x, camera.position.y, camera.position.z)) if (!upward || !holdsHim.has(b)) holding.add(b.ref)
      // (A column of the building he is in a little sooner: the lens goes through it as he walks along.)
      for (const b of holders(blockers, camera.position.x, camera.position.y, camera.position.z, 0.9)) if (b.post && b.ref.opens) holding.add(b.ref)
    }
    const indoorRoom = room?.landmark?.great ? null : room // (a great building's floor is ground like any other: deck)
    const onDais = !!indoorRoom?.style
    // The bigger map's houses: only those near the lens or in its way, and those still fading back, need a look.
    const touched = []
    if (cut.houses)
      for (const o of cut.houses.near(camera.position.x, camera.position.z, dist + 40, 'fade'))
        if ((o.ghost ?? 1) < 1 || o.sight?.on || ghosts.has(o) || nearSight.has(o) || holding.has(o) || (Math.abs(camera.position.x - o.x) < o.w / 2 + 8 && Math.abs(camera.position.z - o.z) < o.d / 2 + 8)) touched.push(o)
    for (const o of touched.length ? [...cut, ...touched] : cut) {
      if (o.indoor) continue // a shop's room: houses-view.js
      const dx = o.x - p.x,
        dz = o.z - p.z,
        along = dx * sx + dz * sz
      const seen = spread + reachOf(o) + 200 * airing, far = Math.abs(dx) > seen || Math.abs(dz) > seen
      if (far) {
        o.g.visible = o.shade.visible = false
        o.far = true
        if (o.opens) o.opens.value = 0
        continue
      }
      if (o.far) {
        o.g.visible = o.shade.visible = o.mesh.material.opacity > 0.005
        o.far = false
      }
      const offset = Math.abs(dx * sz - dz * sx)
      // Clip the ray from eye level to the camera against the footprint.
      const pad = o.k === 'pine' ? 3.2 : combatants && (o.k === 'bollard' || o.k === 'sign') ? 1.9 : 1.05
      const ax = (dx - Math.sign(sx || 1) * (o.w / 2 + pad)) / (sx || 1e-8)
      const az = (dz - Math.sign(sz || 1) * (o.d / 2 + pad)) / (sz || 1e-8)
      const enter = Math.max(0, ax, az)
      const exit = Math.min(
        ax + (o.w + pad * 2) / Math.abs(sx || 1e-8),
        az + (o.d + pad * 2) / Math.abs(sz || 1e-8),
      )
      let nearLens =
        Math.abs(camera.position.x - o.x) < o.w / 2 + 2.5 &&
        Math.abs(camera.position.z - o.z) < o.d / 2 + 2.5 &&
        camera.position.y < o.h + elevation(camera.position.x, camera.position.z) + 3
      // Include the lower portrait frustum, where near roofs can fill the
      // foreground even though the centre ray passes over their eaves.
      const across = offset - (o.w * Math.abs(sz) + o.d * Math.abs(sx)) * 0.5
      const foreground =
        !inside &&
        along > 0 &&
        enter < dist &&
        across < 2.5 &&
        o.h + elevation(o.x, o.z) >
          baseY + Math.max(0, along - (o.w * Math.abs(sx) + o.d * Math.abs(sz)) * 0.5) * rise - 3
      const blocks =
        foreground ||
        nearLens ||
        (along > 0 &&
          enter < exit &&
          enter < dist * Math.cos(tilt) &&
          o.h + elevation(o.x, o.z) > enter * rise + baseY)
      const coversOpponent = combatants?.some((q) => {
        const e = stances.get(q)
        // Allow for the whole falling body, including low ropes by its head.
        const prop = ['bollard', 'pine', 'sign'].includes(o.k)
        const pad = prop ? 1.18 + landing * 1.95 : 0.6
        const along = (o.x - e.x) * sx + (o.z - e.z) * sz
        return (
          (q === opponent || q.hp) &&
          along > (prop ? -pad : 0.5) &&
          along < dist + pad &&
          Math.abs((o.x - e.x) * sz - (o.z - e.z) * sx) <
            (o.w * Math.abs(sz) + o.d * Math.abs(sx)) * 0.5 + pad &&
          o.h > (along - 1) * Math.tan(tilt) + (prop ? 0.11 : 0.6)
        )
      })
      let obscure =
        coversOpponent || (blocks && (!sites[o.k] || sites[o.k].type === 'land' || offset < 1.18))
      if (isBuilding(o) || blockerRefs.has(o)) {
        if (o.door && !o.plan)
          for (const part of o.g.children) {
            if (part !== o.mesh) part.visible = room?.x !== o.x || room?.z !== o.z
          }
        // Round 14: fade the whole building only while it is in the way of the camera and Lucius (or the
        // rival he fights), never just for being near him, and never below GHOST_MIN (it stays readable).
        // A lens inside its drawn bounds (eaves, portico, steps) also counts: then it covers the whole view.
        o.sight ??= { on: false, hold: 0 }
        if (inside && !(o.opens && isIn(o.landmark, p))) o.sight.on = false
        let lens = false
        if (!seeing && (!inside || o.opens) && Math.abs(camera.position.x - o.x) < o.w / 2 + 8 && Math.abs(camera.position.z - o.z) < o.d / 2 + 8) {
          o.bounds ??= new T.Box3().setFromObject(o.g) // buildings don't move: measure once
          // (On a hill the drawn walls stand higher than their mesh: the footprint box knows, so ask it too.)
          lens = (!o.landmark && !o.terrace && lensInside(o.bounds, camera.position)) || holding.has(o) // (a landmark's boxes are its own shape, and so are a terrace wall's)
        }
        // The one he is in (its hall, porch, court or steps) never fades: it opens before him, and no wider than that.
        const his = o.opens && isIn(o.landmark, p)
        const veil = o.holds && slope.low && !inside && !seeing && screens(o, p, camera.position)
        if (veil) (o.sight.on = true), (o.sight.hold = SIGHT.hold)
        const want = veil ? LEFT : seeing || (inside && !his) ? 1 : ghostTarget(o.sight, ghosts.has(o) || lens, nearSight.has(o) || lens, dt, o.landmark?.terraced ? 1.2 : SIGHT.hold) // (at the foot of a long terrace he comes by it again and again)
        ghost(o, his ? 1 : want, dt, initial)
        if (o.opens) {
          const open = his && want < 1 ? (holding.has(o) ? 2 : 1) : 0, was = o.opens.value
          o.opens.value = initial ? open : was + Math.sign(open - was) * Math.min(Math.abs(open - was), dt * 4.5)
        }
        continue
      }
      // Something low (the Rostra, the Mundus) stays as it is while the lens looks at him over it, or at him from the waist
      // up: hidden, it would leave its shadow behind (the city's shadows are drawn once, bake()).
      const top = o.h + elevation(o.x, o.z)
      if (PLAN && !coversOpponent && o.h < 4.5 && camera.position.y > top + 1 && top < feetAt(p.x, p.z) + Math.max(1.6, 1.1 + (enter + 1) * Math.tan(tilt))) {
        if ((o.mesh.material.opacity ?? 1) === 1) continue
        obscure = nearLens = false
      }
      const hide = !seeing && (obscure || nearLens) || (duo?.eye && inFront(o, eye, duo.spot))
      const opacity = hide ? (nearLens || !sites[o.k] || sites[o.k].type === 'land' ? 0 : 0.2) : 1
      const previous = o.mesh.material.opacity
      const alpha = initial
        ? opacity
        : previous + Math.sign(opacity - previous) * Math.min(Math.abs(opacity - previous), dt * (nearLens ? 9 : 5))
      if (previous !== alpha) {
        if (!o.own) {
          o.g.traverse((m) => {
            if (m.material) {
              m.material = ownCopy(m.material)
              m.material.transparent = true
              m.material.forceSinglePass = true
            }
          })
          o.own = true
        }
        o.g.visible = alpha > 0.005
        o.shade.visible = alpha > 0
        if (!o.shade.own) {
          o.shade.material = o.shade.material.clone()
          o.shade.own = true
        }
        o.shade.material.opacity = alpha
        o.g.traverse((m) => {
          if (m.material) {
            m.material.opacity = alpha
            m.material.depthWrite = alpha === 1
          }
        })
      }
    }
    // The near helmet occupies most of the bottom edge on a steep tilt.
    const reveal = arena && tilt < -0.36
    // (Himself he sees no more once the lens is at his shoulder; his ring and his shadow go with him.)
    const gone = reveal || eye.distanceTo(origin) < (seeing ? 1.5 : eyes || passage ? 1 : 0)
    fadeFigure(hero.g, !gone, dt)
    // Tilted up as far as it goes his head would take half the picture: over the last degrees he fades out of it.
    const dim = 1 - T.MathUtils.smoothstep(upward, LOOK.dim[0], LOOK.dim[1])
    if (dim < 1) {
      if (!hero.g.fadeMaterial) fadeFigure(hero.g, false, 0)
      const m = hero.g.fadeMaterial
      m.opacity = Math.min(m.opacity, dim)
      m.transparent = true
      m.depthWrite = false
      hero.g.visible = m.opacity > 0.04
    }
    shadow.visible = halo.visible = border.visible = !gone
