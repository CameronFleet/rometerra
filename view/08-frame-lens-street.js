  function render(p, path, selected, work, t, dt, target, enemy) {
    here = p
    tune()
    if (absent) present(true)
    const own = region ? null : roomLight(p) || shopLight(room?.type === 'shop', dt) // a great building's room has its own light, and so has a shop
    lights.room(own?.looks, own?.k)
    lights.tick(dt)
    sunOn(own?.sun || 0, dt)
    const fight = target !== null ? state.watch.board : null
    if (finishFrame) {
      finishFrame.left -= dt
      if (finishFrame.left <= 0 || path.length || fight || initial) finishFrame = null
    }
    const opponent = enemy || finishFrame?.e
    stances.clear()
    const combatants = opponent ? [opponent] : fight?.foes
    if (combatants)
      for (const e of combatants) {
        const spacing = (hero.buckler ? 2.14 : 1.72) + Math.max(0, (e.level || 0) - 6) * 0.012
        stances.set(e, e.boss ? e : separate(p, e, spacing))
      }
    const still = document.body.classList.contains('still')
    // (A short piece of work between two halves of a talk: the lens stays for it.)
    if (veilEl && !veilEl.hidden) kept = 0
    else if (kept > 0) kept -= dt
    if (parlour) {
      parlour.age += dt
      const open = !!veilEl && (!veilEl.hidden || kept > 0)
      if (open) parlour.seen = true
      if (path.length || fight || !talkShot || (!open && (parlour.seen || parlour.age > 0.5))) endParlour()
    }
    if (duo) {
      // The street two-shot lasts while its panel is open and Lucius stands there.
      duo.age += dt
      const open = !!veilEl && !veilEl.hidden && !document.body.classList.contains('flying')
      if (open) duo.seen = true
      if (path.length || fight || opponent || Math.hypot(p.x - duo.px, p.z - duo.pz) > 0.6 || (!open && kept <= 0 && (duo.seen || duo.age > 0.5))) endTalk()
      else if (open) {
        const b = panelEl.getBoundingClientRect(),
          key = [Math.round(b.left / 12), Math.round(b.top / 12), Math.round(b.width / 12), innerWidth, innerHeight, camera.view?.enabled ? camera.view.offsetX : 0].join()
        if (key !== duo.key) {
          duo.key = key
          duo.had = null
          const first = !duo.eye, solved = solveTalk(p)
          // In a story nothing cuts: the lens goes round the pair to where it sees the face of whoever he talks to; where there is no
          // room for that, straight towards them from where it is.
          if (duo.at === 'story') {
            if (!solved) stepNearer(p)
            duo.round = { x: (p.x + duo.spot.x) / 2, z: (p.z + duo.spot.z) / 2 }
            back = still || initial ? null : { pos: camera.position.clone(), quat: camera.quaternion.clone(), left: 1, round: duo.round, first }
          }
          else if (solved && blend({ pos: duo.eye, quat: duo.quat }, still || initial)) {
            camera.fov = TALK_FOV
            camera.updateProjectionMatrix() // or a cut kept the street's narrower lens, and wide shots fell off the edge
          }
        }
      }
    }
    const ease = still || initial ? 1 : 1 - Math.exp(-dt * 11)
    // (`eye`, `at`: the lens stands there and looks there, whatever he is doing: a face, the painted board)
    const stare = aimed?.eye ? aimed : null
    if (stare !== stared) {
      if (stare?.id !== stared?.id) back = still || initial || stare?.quick ? null : { pos: lastPose.pos.clone(), quat: lastPose.quat.clone(), left: 1 }
      stared = stare
    }
    if (aimed && !stare && handled > 3) {
      const k = aimed.quick ? 1 : 1 - Math.exp(-dt * (aimed.rate || 2.2))
      yaw += Math.atan2(Math.sin(aimed.yaw - yaw), Math.cos(aimed.yaw - yaw)) * k
      pitch += (aimed.pitch - pitch) * k
      zoom += (aimed.zoom - zoom) * k
    }
    // (and `lift`: how much of the screen's height the picture moves up, clear of a card below it)
    if (lifted !== (aimed?.lift || 0)) {
      const to = aimed?.lift || 0
      lifted = still || Math.abs(to - lifted) < 0.002 ? to : lifted + (to - lifted) * (1 - Math.exp(-dt * 3))
      if (lifted) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lifted, innerWidth, innerHeight)
      else camera.clearViewOffset()
    }
    const indoor = state.bath.inside
    const previousRoom = room
    room = hallAt(p)
    if (room && previousRoom !== room && !fight && !opponent && !initial) {
      // (Into a great building on foot he goes on looking the way he looked: turning the picture round in the doorway made him lose his way.)
      if (!room.landmark?.great) [yaw, pitch, zoom] = arrival(room)
    }
    if (room?.landmark?.set && !fight) closeIn(room.landmark, p, dt, still || initial || previousRoom !== room)
    else through = false
    const inside = (!!room && !through) || indoor
    if (inside !== indoors && back && !back.room) back = null // (in through a door while it still came back from a talk: the doorway's own glide takes over)
    const arena = room?.style === 'colosseum'
    const bath = indoor && pitch >= 0.2
    interior += (Number(inside) - interior) * ease
    // Out of a room it looks level again. In the open he may tip it up to the sky; once he walks on it comes down by itself.
    if (!eyes && !inside && previousRoom && !room && pitch < LOOK.level) pitch = LOOK.level
    const strode = Math.hypot(p.x - stood.x, p.z - stood.z) > 0.004
    Object.assign(stood, { x: p.x, z: p.z })
    handled += dt
    // Through his own eyes; for a fight, a conversation or a view from elsewhere the usual lens takes over, and gives them back after.
    const seeing = eyes && !(fight || opponent || vista || duo || talkShot || fightLens || absent)
    if (seeing) {
      // Walking a way of its own he looks where he goes, unless a hand is on the picture.
      const to = !held.size && handled > 1.2 && path.length > 3 && lookAhead(p, path)
      if (to && Math.hypot(to.x - p.x, to.z - p.z) > 0.3) {
        const off = Math.atan2(p.x - to.x, p.z - to.z) - yaw
        // (Slowly, and starting and ending softly.)
        const rest = Math.atan2(Math.sin(off), Math.cos(off))
        turning += (T.MathUtils.clamp(rest * 1.2, -0.8, 0.8) - turning) * (1 - Math.exp(-dt * 5))
        yaw += turning * dt
      } else turning = 0
    }
    const steady = seeing || inside || fight || opponent || vista || duo || talkShot || fightLens
    if (!eyes && !inside && pitch < LOOK.level && ((strode && handled > 0.35) || fight || opponent || fightLens)) pitch = Math.min(LOOK.level, pitch + (LOOK.level + 0.05 - pitch) * (1 - Math.exp(-dt * 1.3)))
    const skyward = steady ? 0 : Math.max(0, LOOK.level - pitch), flat = inside ? pitch : Math.max(pitch, LOOK.level)
    upward += (skyward - upward) * (still || initial ? 1 : 1 - Math.exp(-dt * 11))
    if (Math.abs(skyward - upward) < 0.0005) upward = skyward
    const wide = inside || vista || fight || enemy ? 0 : T.MathUtils.smoothstep(zoom, 30, 98)
    const close = 1 - T.MathUtils.smoothstep(zoom, 3.1, 10)
    // Limit the arena's angular response, keeping the raw gesture reversible.
    const raise = T.MathUtils.smoothstep(0.24 - pitch, 0, 1.15)
    const rotunda = room?.style === 'caracalla'
    const hall = room?.kind === 'aemilia' || room?.kind === 'curia'
    const saturn = room?.kind === 'saturn'
    // Indoors, what the open panel leaves free. A tall panel in the middle of a phone on its side leaves only a
    // strip beside it: the speaker goes there, on a longer lens (a wide one bends whoever is near the edge).
    const free = talkShot && inside && veilEl && !veilEl.hidden ? freeScreen() : null
    const strip = free && (free.x || free.w < panelEl.getBoundingClientRect().right) ? free : null
    const usualFov = stare
      ? stare.fov || TALK_FOV
      : strip
      ? 44
      : saturn
      ? 77 + raise * 18
      : arena
        ? (aimed?.fov || 112) + raise * 6
        : rotunda
          ? 93 + 7 * raise
          : hall
            ? 86
            : inside
              ? bath
                ? 48
                : room?.type === 'shop'
                  ? 69
                  : 68
              : duo?.eye ? TALK_FOV : (vista?.fov ?? streetFov + (LOOK.fov - streetFov) * lookUp(upward).share)
    if (parlour?.ask && inside && veilEl && !veilEl.hidden) seek(p, usualFov)
    const fov = parlour?.lens ? parlour.lens.fov : usualFov
    // Trim the very nearest baked details, even when just outside a shoulder ray.
    // Outdoors the eye is kept clear of buildings, so a slightly deeper near
    // plane buys depth precision on a long boom without slicing anything.
    if (passage) camera.fov = passage.own
    const open = seeing ? (camera.aspect < 1 ? EYES.tall : EYES.wide) : fov
    if (camera.fov !== open) {
      camera.fov += (open - camera.fov) * ease
      if (Math.abs(camera.fov - open) < 0.02) camera.fov = open
      camera.updateProjectionMatrix()
    }
    // Quest fights: from well above, whatever the street camera was at (he may tip it further down, never flatter), and
    // a little further off on a phone on its side, so the red and the clear ground round him are both in the picture.
    const fighting = fightLens && !inside
    down += (Number(fighting) - down) * (still || initial ? 1 : 1 - Math.exp(-dt * 5))
    if (down < 0.002) down = 0
    // Behind a great building of the bigger city it goes a little higher and closer, slowly, till he is clear of it: a faded
    // front covers less of the picture from there. Never in a fight, and a turn or a zoom of his ends it.
    if (since < -1.2) behindOff = false
    const veiled = PLAN && GREAT_LENS && !inside && !fight && !enemy && !fighting && !vista && !duo && !talkShot && !behindOff && !skyward && hidden
    behind = still || initial ? Number(veiled) : behind + T.MathUtils.clamp(Number(veiled) - behind, -dt / 1.8, dt / 1.8)
    const veil = behind * behind * (3 - 2 * behind)
    const within = NARROWS.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r)
    if (!within) narrowOff = false
    const tight = within && !inside && !fight && !enemy && !fighting && !vista && !duo && !talkShot && !narrowOff && !skyward
    narrow = still || initial ? Number(tight) : narrow + T.MathUtils.clamp(Number(tight) - narrow, -dt / 1.5, dt / 1.5)
    const nook = narrow * narrow * (3 - 2 * narrow)
    const pitched = Math.max(0, GREAT_LENS.pitch - flat) * veil * (1 - nook) + Math.max(0, NARROW_LENS.pitch - flat) * nook + (inside ? pitch : Math.max(flat, flat + (FIGHT_PITCH - flat) * down))
    const diff = yaw - bearing
    bearing += Math.atan2(Math.sin(diff), Math.cos(diff)) * ease
    tilt +=
      (Math.max(
        inside ? -1.23 : wide * 0.975,
        arena
          ? Math.max(-0.71, 0.018 + (pitch - 0.24) * (pitch < 0.24 ? 0.66 : 1))
          : pitched - (inside ? (bath ? 0.09 : 0.056) : 0),
      ) -
        tilt) *
      ease
    const cap = inside
      ? room?.type === 'shop'
        ? 3.5
        : arena
          ? 6.6
          : bath
            ? 10.5
            : 8.6
      : fight || enemy
        ? 21
        : 144
    const wanted = inside ? Math.max(2.4, cap * T.MathUtils.clamp(zoom / 25, 0.18, 1.6)) : fighting ? innerHeight < 500 ? 27 : T.MathUtils.clamp(zoom, 18, 24) : Math.min(zoom, cap) + Math.min(0, GREAT_LENS.zoom - zoom) * veil * (1 - nook) + Math.min(0, NARROW_LENS.zoom - zoom) * nook
    range += (wanted - range) * ease
    // During the fall the head travels another body length past the tile.
    const landing = finishFrame ? T.MathUtils.smoothstep(1.2 - finishFrame.left, 0.16, 0.51) : 0
    let dist = (range + landing * 1.36) * Math.max(1, Math.min(1.44, 1 / camera.aspect))
    const spread = dist // (what is drawn round him goes by this one, wherever a talk or a look up puts the lens)
    scene.fog.near = dist + sight.clear
    scene.fog.far = dist + sight.haze
    // On a lookout (Cicero's terrace) the haze draws back, gently, so that the Forum below stands clear.
    const drawn = region ? 0 : clearAt(p.x, p.z)
    airing = still || initial ? drawn : airing + (drawn - airing) * (1 - Math.exp(-dt * 1.4))
    if (airing < 0.002) airing = 0
    if (airing) {
      scene.fog.near += Math.max(0, sight.airNear - scene.fog.near) * airing
      scene.fog.far += Math.max(0, sight.airFar - scene.fog.far) * airing
    }
    if (localTiles && !region) {
      const available = Math.max(54, (stream?.laid.clear ?? Infinity) - 8)
      // The borrowed camera can still be far back in the hall. Keep the haze
      // relative to the arch while the camera glides across it in either direction.
      const lens = entryGate && globalThis.verse.view
      const offset = lens?.k ? Math.max(0, -lens.m[14] - dist) * lens.k : 0
      const target = atGate() ? 54 : horizon[sight.draw]
      skyDistance = Math.min(available, openSky(skyDistance, target, dt))
      scene.fog.near = dist + offset + Math.min(sight.clear, skyDistance * 0.26)
      scene.fog.far = dist + offset + skyDistance
    }
    const depth = localTiles && !region ? scene.fog.far + 20 : sight.depth && !airing ? sight.depth : Math.max(sight.depth, scene.fog.far + 20)
    if (Math.abs(camera.far - depth) > 0.5) (camera.far = depth), camera.updateProjectionMatrix()
    if (!region) for (const [i, b] of fleet.entries()) {
      b.visible = i !== 2 || !!state.choice
      b.position.y = 0.025 + 0.055 * Math.cos(t * 1.6 + i)
      b.rotation.z = 0.045 * Math.sin(t + i)
      b.rotation.y = b.userData.yaw + (i ? 0 : 0.05 * Math.sin(t * 0.4))
    }
    if (vista && (path.length || fight || enemy)) {
      vista = null
      zoom = 25
      pitch = 0.275
    }
    const look = new T.Vector3(
      p.x,
      inside ? (bath ? (story?.here ? 2.1 : 3.25) : 1.57) : (vista?.height ?? 1.92 + wide * 6 - close * 0.53),
      p.z,
    )
    if (talkShot && (!inside || fight || opponent || Math.hypot(p.x - talkShot.px, p.z - talkShot.pz) > 0.6)) talkShot = null
    if (talkShot) {
      look.x = (p.x + talkShot.x) / 2
      look.z = (p.z + talkShot.z) / 2
    }
    look.y += feetAt(look.x, look.z) + (enemy?.boss ? 1.35 : 0)
    if (!inside && vista?.ahead) look.z -= vista.ahead
    if (opponent && !inside) {
      const weight = (0.54 + 0.4 * landing) * (1 - T.MathUtils.smoothstep(zoom, 15, 24))
      const rival = stances.get(opponent)
      look.x += (rival.x - p.x) * weight
      look.z += (rival.z - p.z) * weight
    }
    if (fight)
      for (const e of fight.foes) {
        if (e.hp) {
          const weight = 0.285 * T.MathUtils.clamp((9 - Math.hypot(e.x - p.x, e.z - p.z)) / 3, 0, 1)
          look.x += (e.x - p.x) * weight
          look.z += (e.z - p.z) * weight
        }
      }
    focus.lerp(look, still || initial || inside ? 1 : 1 - Math.exp(-dt * LAG))
    let sx = Math.sin(bearing),
      sz = Math.cos(bearing)
    const boom = Math.max(-0.06, tilt),
      ownTilt = tilt // put back at the end: a street two-shot borrows `tilt` for what fades and hides
    camera.position
      .set(sx * Math.cos(boom), Math.sin(boom), sz * Math.cos(boom))
      .multiplyScalar(dist * (1 - 0.6 * T.MathUtils.smoothstep(-tilt, 0.35, 1.19)))
      .add(focus)
    // A long lens on the downhill side can back into the next hill.
    // Lift the eye just enough for the line of sight to clear intervening ground.
    const eye = camera.position
    // Orbit on a fixed-length boom instead of stretching it vertically.
    const length=eye.distanceTo(focus)
    let clearance=0,closest=0,vaulted=false
    const soon=leading(slope,p.x,p.z,still||initial?0:dt)
    const garden=PLAN&&!inside?overOrUnder(slope,soon.x,soon.z,feetAt(p.x,p.z),sx,sz,length,gardenFloor,railing):null
    const soil=garden?.low?bareGround:groundTop
    if(!inside){
      for(let i=1;i<=18;i++){
        const d=length*i/18
        const gx=focus.x+sx*d,gz=focus.z+sz*d
        clearance=Math.max(clearance,Math.atan2(bareGround(gx,gz)+0.7-focus.y,d))
        if(garden&&!garden.low)clearance=Math.max(clearance,Math.min(Math.atan(STEEP),Math.atan2(gardenFloor(gx,gz)+0.7-focus.y,d)))
      }
    }
    terrainTilt+=(clearance-terrainTilt)*(initial?1:1-Math.exp(-dt*8))
