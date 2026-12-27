    if(!inside){
      let angle=Math.max(boom,terrainTilt)
      // Blind playtest fix (21 Dec): a wall right behind him pulled the eye into his head. Tilt the boom up until
      // it clears the wall (or stands beyond it, and the wall fades); in the open nothing changes.
      const from={x:p.x,y:feetAt(p.x,p.z)+1.55,z:p.z}
      if(PLAN)vaulted=zoom<40&&wideGate(p.x,p.z,1.5) // (farther out it looks down on the gate from above)
      closest=Math.min(vaulted?GATE_NEAR:FLOOR,length*0.9)
      const up=vaulted?0:raiseBoom(blockers,from,focus,sx,sz,angle,length,closest)
      raised+=(up-raised)*(still||initial?1:1-Math.exp(-dt*7))
      if(raised<0.002)raised=0
      angle+=raised
      eye.set(sx*Math.cos(angle),Math.sin(angle),sz*Math.cos(angle)).multiplyScalar(length).add(focus)
    }
    const origin = new T.Vector3(p.x, feetAt(p.x, p.z) + 1.55, p.z)
    watch.copy(origin)
    if (inside) {
      if (room?.landmark?.great) indoorEye(room.landmark, origin, eye, still || initial ? 1 : 1 - Math.exp(-dt * 6))
      else {
        rig.resolve(p, eye, ease)
        // (Zoomed right out in a shop it stood over the room, between its walls and the roof, and saw nothing but a wall's top.)
        if (room?.type === 'shop') eye.y = Math.min(eye.y, feetAt(p.x, p.z) + 3.6)
        // (An open court of the simpler kind: not into the houses and walls next to it either.)
        if (room?.style === 'court' || room?.style === 'precinct') {
          const free = Math.max(reach(blockers, origin, eye), Math.min(1, 1.2 / eye.distanceTo(origin)))
          aloof = still || initial || !indoors ? free : aloof + (free - aloof) * (1 - Math.exp(-dt * (free < aloof ? 20 : 4)))
          eye.sub(origin).multiplyScalar(aloof).add(origin)
        }
      }
      const share = strip ? 1 : 0.5
      if (parlour?.lens) {
        // (What fades and what is culled goes by where the lens really is, as in the street.)
        eye.copy(parlour.lens.pos)
        camera.quaternion.copy(parlour.lens.quat)
        const dx = eye.x - p.x, dz = eye.z - p.z, flat = Math.max(0.01, Math.hypot(dx, dz))
        ;[sx, sz, dist] = [dx / flat, dz / flat, eye.distanceTo(origin)]
        tilt = Math.max(0.05, Math.atan2(eye.y - origin.y, flat))
      }
      else if (talkShot) camera.lookAt(p.x + (talkShot.x - p.x) * share, origin.y - 0.15, p.z + (talkShot.z - p.z) * share)
      else camera.lookAt(origin)
      if (stare) { // games
        const to = back && back !== 'pending' ? (back.left = Math.max(0, back.left - dt / 0.6), 1 - T.MathUtils.smoothstep(back.left, 0, 1)) : 1
        camera.position.set(...stare.eye)
        camera.lookAt(...stare.at)
        if (to < 1) camera.position.lerpVectors(back.pos, C.copy(camera.position), to), camera.quaternion.slerpQuaternions(back.quat, Z.copy(camera.quaternion), to)
        else back = null
        dist = camera.position.distanceTo(origin)
      } else if (back?.room) {
        back.left = still ? 0 : Math.max(0, back.left - dt / 0.7)
        const k = 1 - T.MathUtils.smoothstep(back.left, 0, 1)
        between(back.pos, C.copy(camera.position), back.round, k, camera.position, back.up)
        camera.quaternion.slerpQuaternions(back.quat, Z.copy(camera.quaternion), k)
        if (!back.left) back = null
      }
      indoorPose.pos.copy(camera.position)
      indoorPose.quat.copy(camera.quaternion)
      pull = 1
    } else {
      if (back?.room) back = null
      rig.reset()
      boomIn = 0
      // Pull the eye in front of any building it would sit inside (a wall
      // right behind Lucius), quickly, and let it spring back out when clear.
      const short = Math.min(reach(blockers, origin, eye), beforeSenate(p, origin, eye))
      let want = underVaults(blockers, vaultsOver, origin, eye, short)
      if (vaulted) want = Math.min(want, Math.max(closest, firstWall(blockers, origin, eye) * eye.distanceTo(origin) - 0.3) / eye.distanceTo(origin))
      pull = still || initial ? want : settle(blockers, origin, eye, easeBoom(pull, want, dt, 20, 3.2), want)
      if (pull < 0.999) slideUp(origin, eye.sub(origin).multiplyScalar(pull).add(origin), closest)
      // M2-W10 (the blind review: the camera on the Aventine stair): never under the ground, and the
      // ground between the eye and Lucius (a stair up a hill, a rope down the Capitol) never hides him.
      let lift = soil(eye.x, eye.z) + 1.1 - eye.y
      for (let i = 1; i < 8; i++) {
        const f = i / 8,
          gx = origin.x + (eye.x - origin.x) * f,
          gz = origin.z + (eye.z - origin.z) * f
        const need = (bareGround(gx, gz) + 0.5 - origin.y) / f + origin.y - eye.y
        if (need > lift) lift = need
      }
      // The bigger city's hills are steeper: there the ground may not hide his feet either.
      if (PLAN) {
        // (On a stair a little below them: its own walls stand close.)
        const feet = origin.y - 1.3 - Math.min(1.5, Math.max(0, origin.y - 1.55 - elevation(p.x, p.z) - deck(p.x, p.z))), way = Math.hypot(eye.x - origin.x, eye.z - origin.z)
        for (let d = 0.6; d < way; d += 0.6) {
          const f = d / way
          lift = Math.max(lift, (bareGround(origin.x + (eye.x - origin.x) * f, origin.z + (eye.z - origin.z) * f) + 0.12 - feet) / f + feet - eye.y)
        }
        if (garden && !garden.low) lift = Math.max(lift, feet + garden.whole * way - eye.y, origin.y + garden.head * way - eye.y)
        // Up at once, down gently, so that it does not bob over every rise.
        climb = still || initial || lift > climb ? climb + (Math.max(0, lift) - climb) * (still || initial ? 1 : 1 - Math.exp(-dt * 16)) : climb + (Math.max(0, lift) - climb) * (1 - Math.exp(-dt * 2.2))
        lift = Math.max(climb, soil(eye.x, eye.z) + 0.6 - eye.y)
      }
      if (lift > 0) eye.y += Math.min(lift, 40)
      if (PLAN) {
        bringNear(origin, eye, RISE * Math.max(FLOOR, length * Math.sin(Math.min(1.25, boom + raised)) + focus.y - origin.y))
        if (garden?.low) eye.set(origin.x + sx * UNDER, Math.max(origin.y + garden.slope * UNDER, bareGround(origin.x + sx * UNDER, origin.z + sz * UNDER) + 0.7), origin.z + sz * UNDER)
        soften(slope, origin, eye, !!garden || terrainTilt > boom || climb > 0.01, still || initial ? 0 : dt, soil)
      }
      const late = PLAN ? catchUp(slope, still || initial ? 0 : dt) : 0
      camera.lookAt(focus.x + (slope.vx || 0) * late, focus.y, focus.z + (slope.vz || 0) * late)
      if (stare) camera.position.set(...stare.eye), camera.lookAt(...stare.at) // games
      const pose = stare ? { pos: camera.position.clone(), quat: camera.quaternion.clone() } : duo?.eye ? { pos: duo.eye, quat: duo.quat } : { pos: eye.clone(), quat: camera.quaternion.clone() }
      if (back === 'pending') {
        // Leaving a conversation: from where the lens was to the ordinary boom.
        camera.position.copy(lastPose.pos)
        camera.quaternion.copy(lastPose.quat)
        blend(pose, still)
      }
      camera.position.copy(pose.pos)
      camera.quaternion.copy(pose.quat)
      if (!duo?.eye && !stare && lookingUp(p, origin, eye, sx, sz, dt, still || initial)) {
        // (Below, what fades and what is culled goes by where the lens really is.)
        const off = Math.hypot(eye.x - p.x, eye.z - p.z)
        dist = eye.distanceTo(origin)
        tilt = Math.max(0.05, Math.atan2(eye.y - origin.y, Math.max(0.01, off)))
      }
      if (back) {
        // (Round a pair: along an arc, never through their heads, and the further round the longer it takes.)
        const c = back.round, a = c && Math.atan2(back.pos.x - c.x, back.pos.z - c.z), b = c && Math.atan2(pose.pos.x - c.x, pose.pos.z - c.z), swing = c ? Math.atan2(Math.sin(b - a), Math.cos(b - a)) : 0
        // (To a talk that begins, from his own view far off, a good fifth quicker, and more of the way at the start: the first line is being said.)
        const long = 0.6 + Math.abs(swing) * 0.22 + Math.min(0.6, back.pos.distanceTo(pose.pos) * 0.02) // (and the longer the way)
        back.left = Math.max(0, back.left - dt / (back.first ? long * 0.78 : long))
        const k = T.MathUtils.smoothstep(back.first ? (1 - back.left) ** 0.8 : 1 - back.left, 0, 1)
        camera.position.lerpVectors(back.pos, pose.pos, k)
        if (c) {
          const r = T.MathUtils.lerp(Math.hypot(back.pos.x - c.x, back.pos.z - c.z), Math.hypot(pose.pos.x - c.x, pose.pos.z - c.z), k), way = a + swing * k
          camera.position.x = c.x + Math.sin(way) * r
          camera.position.z = c.z + Math.cos(way) * r
        }
        camera.quaternion.slerpQuaternions(back.quat, pose.quat, k)
        if (!back.left) back = null
      }
      if (duo?.eye || stare) {
        // Everything below (what fades, what is culled) goes by the lens's real heading.
        const dx = eye.x - p.x,
          dz = eye.z - p.z,
          flat = Math.max(0.01, Math.hypot(dx, dz))
        ;[sx, sz, dist] = [dx / flat, dz / flat, eye.distanceTo(origin)]
        tilt = Math.max(0.05, Math.atan2(eye.y - origin.y, flat))
      }
    }
    // (And in the camp, all of it: hallAt.)
    // In a great building's courts and porches, and close against its walls outside, the lens slides in and out, whatever the reason: it
    // never cuts. Nor in the streets while he is in a story; there it comes in a little quicker, so that it is out of a wall sooner.
    const court = PLAN && (greatNear(p.x, p.z, 9) || wideGate(p.x, p.z, 9) || (!room && !!roomAt(p))), along = court && lastCourt, stays = (along || (PLAN && !!story?.here)) && inside === indoors
    lastCourt = court
    const off = A.copy(camera.position).sub(origin), length2 = off.length(), before = lastOff.length()
    if (stays && !still && !initial && !fight && !opponent && !vista && !duo && !stare && !talkShot && length2 > 0.3 && before > 0.3) {
      const pace = SLIDE * (upward ? 4 : 1) * dt, long = T.MathUtils.clamp(length2, before * Math.exp(along ? -pace : -1.6 * pace), before * Math.exp(pace))
      // Nor does it swing round him or over his head faster than SWING, but for what he turns the picture himself.
      const angle = off.angleTo(lastOff), most = SWING * dt + Math.abs(bearing - lastBearing) + Math.abs(boom - lastBoom)
      const swings = !upward && angle > most && angle < 3
      if (swings) {
        B.copy(lastOff).divideScalar(before)
        turnTo.setFromUnitVectors(B, C.copy(off).divideScalar(length2))
        off.copy(B).applyQuaternion(Z.slerpQuaternions(LEVEL, turnTo, most / angle))
      }
      if (swings || long !== length2) {
        camera.position.copy(origin).add(off.setLength(long))
        if (!along && !inside) camera.position.y = Math.max(camera.position.y, soil(camera.position.x, camera.position.z) + 0.6)
        if (swings) camera.lookAt(inside ? origin : focus)
      }
    }
    lastOff.copy(camera.position).sub(origin)
    lastBearing = bearing
    lastBoom = boom
    lastPose.pos.copy(camera.position)
    lastPose.quat.copy(camera.quaternion)
    // Round 14 fix (road shimmer): depth precision falls with the square of
    // distance over the near plane, so with a fixed 0.2 m near plane the
    // paving, its kerbs and the flat ground under it (Forum flags, plazas)
    // could not be told apart from 100+ m and z-fought as the camera moved.
    // Pulled out, the eye is far above everything, so the near plane moves
    // out with the boom once it is long (from 34 m; 6 m at most): up to 30x
    // more precision. Street-level and fight cameras keep 0.2 m, and so does
    // an eye pulled in front of a building (never more than 8% of the way
    // from the eye to Lucius, so nothing near the lens is cut).
    const nearPlane = seeing ? EYES.near : inside ? (parlour?.lens ? 0.4 : boomIn ? Math.min(0.96, Math.max(0.2, boomIn * 0.3)) : 0.96) : range > 8 ? Math.max(upward > 0.1 ? 0.085 : 0.2, Math.min(6, upward > 0.1 ? 0.2 : (dist - 30) * 0.06, 0.08 * eye.distanceTo(origin))) : 0.085
    if (Math.abs(camera.near - nearPlane) > 0.01 * nearPlane) {
      camera.near = nearPlane
      camera.updateProjectionMatrix()
    }
    // A two-shot sits the pair above the speech panel (the lower part of the screen).
    if (talkShot) {
      const k = Math.tan((camera.fov * Math.PI) / 360)
      // A panel that reaches above the middle: the pair in the middle of the band over it.
      const high = free && !strip && free.y + free.h < innerHeight * 0.5
      camera.rotateX(nodded(parlour?.lens ? parlour.lens.nod : camera.aspect < 1 ? -0.17 : high ? -Math.atan((1 - ((free.y + free.h / 2) / innerHeight) * 2) * k) : -0.08, dt))
      if (strip && !parlour?.lens) camera.rotateY(Math.atan((((strip.x + strip.w / 2) / innerWidth) * 2 - 1 + camera.projectionMatrix.elements[8]) * k * camera.aspect))
    }
    else if (interior > 0.001 && !stare) {
      const offset = bath ? 0.12 : arena ? 0.283 : rotunda ? 0.264 : hall ? 0.232 : 0.112
      const armTilt = Math.asin((eye.y - origin.y) / eye.distanceTo(origin))
      camera.rotateX(nodded(interior * (offset + boom - tilt + Math.max(0, armTilt - boom) * T.MathUtils.smoothstep(-tilt, 0.1, 0.6)), dt))
    }
    // Through a doorway, or from a court in under its roof, the indoor lens takes over from the other: it glides from one place to
    // the next, round him and with him, and never jumps.
    const plain = !still && !initial && !fight && !opponent && !vista && !duo && !stare && !talkShot && !back
    if (seeing) {
      // At the height of his eyes; a step he goes up or down comes a little softer.
      const height = feetAt(p.x, p.z) + EYES.height
      eyeLevel = still || !sawBefore || Math.abs(height - eyeLevel) > 2 ? height : eyeLevel + (height - eyeLevel) * (1 - Math.exp(-dt * 14))
      eye.set(p.x, eyeLevel, p.z)
      camera.quaternion.setFromEuler(raisedTo.set(-gaze, bearing, 0))
    }
    gaze = still || initial ? pitch : gaze + (pitch - gaze) * (1 - Math.exp(-dt * 16))
    if (!plain) passage = null
    else if ((seeing !== sawBefore || (inside !== indoors && !seeing)) && shown.off.lengthSq()) passage = { gone: 0, off: shown.off.clone(), quat: shown.quat.clone(), fov: shown.fov, own: camera.fov }
    indoors = inside
    sawBefore = seeing
    if (passage) {
      passage.gone += dt / GLIDE
      passage.own = camera.fov
      const k = T.MathUtils.smoothstep(passage.gone, 0, 1)
      if (seeing || passage.off.length() < 0.5) eye.sub(origin).lerp(passage.off, 1 - k).add(origin)
      else glide(passage.off, eye.clone().sub(origin), k, eye).add(origin)
      eye.y = Math.max(eye.y, feetAt(eye.x, eye.z) + 0.4)
      camera.quaternion.slerpQuaternions(passage.quat, camera.quaternion.clone(), k)
      if (passage.gone >= 1) passage = null
      else {
        camera.fov = passage.fov + (camera.fov - passage.fov) * k
        camera.near = Math.min(camera.near, 0.2)
        if (!inside) (dist = Math.max(1, eye.distanceTo(origin))), (tilt = Math.max(0.05, Math.asin(T.MathUtils.clamp((eye.y - origin.y) / dist, -1, 1))))
      }
      camera.updateProjectionMatrix()
    }
    shown.off.copy(eye).sub(origin)
    shown.quat.copy(camera.quaternion)
    shown.fov = camera.fov
    const direction = eye.clone().sub(origin).normalize()
    camera.updateMatrixWorld()
