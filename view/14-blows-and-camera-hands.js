    blow(from, to, damage, lethal = false) {
      const who = (i) => (i === -1 ? hero : rivals[state.watch.board.foes[i].side])
      return strikePose(who(from), who(to), damage, lethal)
    },
    dress,
    screen,
    pick,
    otto, // M1 hook: tap to pet (main.js)
    face(n, p) {
      vista = null
      const destination = hallAt(p)
      if (destination && (n.type === 'shop' || n.id === destination.kind)) {
        ;[yaw, pitch, zoom] = arrival(destination)
        facing = yaw + Math.PI
        return
      }
      facing = Math.atan2(n.x - p.x, n.z - p.z)
      if (n.landmark) {
        const upright = innerWidth < innerHeight
        // On a phone, a house close to Portunus's steps would tint any wider view.
        const tight = upright && n.landmark.id === 'portunus'
        yaw = (n.yaw ?? n.landmark.yaw) + (tight ? -0.1 : 0.3)
        pitch = 0.2
        zoom = tight ? 14 : upright ? 32 : 44 // upright, 44 m put neighbours' roofs in the way
        vista = { height: tight ? 2 : 7 }
        return
      }
      if (n.type === 'land') {
        yaw = Math.atan2(p.x - n.x, p.z - n.z) + 0.17
        pitch = 0.28
        zoom = 26
        if (n.ward || n.id === 'porticus') {
          yaw = 0.27
          pitch = 0.35
          zoom = Math.max(37, Math.min(90, n.radius * 2.1))
          vista = { height: 5, ahead: 6 }
        }
        if (n.id === 'circus') {
          yaw = -0.42
          pitch = 0.86
          zoom = 87
          vista = { height: 4, ahead: 16 }
        }
        if (['capitol', 'saturn', 'palatine', 'aventine'].includes(n.id)) {
          yaw = 0.28
          pitch = 0.37
          zoom = 56
          vista = { height: 7.3 }
        }
        if (n.id === 'theatre') {
          yaw = 1.41
          pitch = 0.26
          zoom = 52
          vista = { height: 8 }
        }
        if (n.style) {
          const arena = n.style === 'colosseum',
            grand = ['diocletian', 'caracalla', 'fortress', 'constantine', 'circus'].includes(n.style)
          const vaulted = grand && n.style !== 'circus' && n.style !== 'fortress'
          yaw = n.yaw + (arena ? 0 : 0.08)
          pitch = arena ? 0.24 : vaulted ? 0.065 : grand ? 0.14 : 0.33
          zoom = arena ? 24 : vaulted ? 29 : grand ? 38 : 18
          vista = { height: arena ? 10 : grand ? 7 : 3, fov: vaulted ? 52 : arena ? 45 : 36 }
        }
      }
    },
    // Test probe: everything faded now, and why.
    opened: () => cut.filter((o) => o.opens?.value).map((o) => [o.k, +o.opens.value.toFixed(2)]),
    hills: () => hillsState(),
    faded: () => [...cut, ...(cut.houses?.all || [])].filter((o) => (o.ghost ?? 1) < 0.999).map((o) => ({
      k: o.k, x: Math.round(o.x), z: Math.round(o.z), h: +(o.h || 0).toFixed(1), ghost: +o.ghost.toFixed(2),
      why: ghosts.has(o) ? 'before him' : nearSight.has(o) ? 'nearly before him' : holding.has(o) ? 'holds the lens' : 'lens in its bounds, or held',
      loose: (() => { let n = 0; o.g?.traverse((m) => m.isMesh && m.visible && !m.userData.depthTwin && !m.userData.twin && m.material.opacity > 0.01 && n++); return n })(), // meshes without a depth twin
    })),
    // Test probe: where the lens is and whether it sits inside a building.
    // Test hook: what moves the lens just now, whether it stands in a wall, and whether something hides Lucius from it.
    get how() { return [indoors, !!lastCourt, !!duo, !!parlour, back ? +(back.left ?? 0).toFixed(2) : null, passage ? +passage.gone.toFixed(2) : null, room?.k || null, holders(blockers, camera.position.x, camera.position.y, camera.position.z).some((b) => (b.ref.ghost ?? 1) > 0.95) ? 'wall' : '', [...ghosts].some((o) => (o.ghost ?? 1) > 0.6) ? 'hidden' : ''] },
    get lens() {
      const e = camera.position
      const faded = cut.filter((o) => (o.ghost ?? 1) < 0.999)
      return {
        x: e.x,
        y: e.y,
        z: e.z,
        solid: !!solidAt(blockers, e.x, e.y, e.z, 0),
        unfaded: holders(blockers, e.x, e.y, e.z).some((b) => (b.ref.ghost ?? 1) > 0.95), // inside a wall that hides the view
        talk: duo?.shot && { off: duo.shot.off, tilt: duo.shot.tilt, length: duo.shot.length, score: duo.shot.score, free: duo.free },
        pull,
        turned: camera.quaternion.toArray(),
        fov: camera.fov,
        pitch,
        up: upward,
        ghosts: ghosts.size,
        faded: faded.length,
        fadedKeys: faded.map((o) => o.k + '@' + Math.round(o.x) + ',' + Math.round(o.z)),
        minGhost: Math.min(1, ...cut.map((o) => o.ghost ?? 1)),
        hidden: cut.filter((o) => (isBuilding(o) || blockerRefs.has(o)) && !o.far && !o.g.visible).length,
        lensNear: blockers.boxes()
          .filter((b) => {
            const u = b.c === undefined ? e.x : (e.x - b.cx) * b.c - (e.z - b.cz) * b.s,
              v = b.c === undefined ? e.z : (e.x - b.cx) * b.s + (e.z - b.cz) * b.c
            return u > b.x0 - 3 && u < b.x1 + 3 && v > b.z0 - 3 && v < b.z1 + 3
          })
          .map((b) => [b.ref.k, +b.x0.toFixed(1), +b.x1.toFixed(1), +b.z0.toFixed(1), +b.z1.toFixed(1), +b.y0.toFixed(1), +b.y1.toFixed(1)]),
      }
    },
    street: housesState, // tests/street-shots.js
    greats: greatState,
    arenaCrowd: (knobs) => setCrowd('colosseum', knobs), // { full, cheer }, each 0 to 1
    fillSeats: (id, full = greats[id]?.ordinary ?? greats[id]?.plan.crowd?.ordinary) => setCrowd(id, { full }), // a full house for a story, and back to an ordinary day
    landmarks: landmarkState, // tests/landmark-shots.js
    get overhead() {
      return range > 65
    },
    get seeing() {
      return eyes
    },
    get distance() {
      return zoom
    },
    get yaw() {
      return yaw
    },
    // Slide the picture left by px so the player stays centred in the part of
    // the window not covered by the desktop side panel (0 = centred as before).
    shift(px) {
      if (px > 0) camera.setViewOffset(innerWidth, innerHeight, px, 0, innerWidth, innerHeight)
      else camera.clearViewOffset()
    },
    // The eased camera heading actually on screen (keyboard walking follows it).
    get bearing() {
      return bearing
    },
    // The way Lucius himself faces, counted like yaw (0 is up the map).
    get faces() {
      return facing - Math.PI
    },
    orbit(dx, dy = 0) {
      endTalk()
      vista = null
      byHand()
      yaw -= dx * 0.006
      pitch = eyes ? T.MathUtils.clamp(pitch + dy * 0.004, -EYES.most, EYES.most) : T.MathUtils.clamp(pitch + dy * 0.004, room || state.bath.inside ? -1.23 : LOOK.top, 1.29)
      handled = 0
    },
    pinch(ratio) {
      this.zoom(eyes || zoom <= NEAREST ? 4 * (ratio - 1) : zoom * (ratio - 1))
    },
    zoom(d) {
      vista = null
      byHand()
      // At the closest view a little further in goes through into his eyes, and as much out comes back to the closest view.
      // (Not in the same sweep that brought him to the closest view: he stops there first, for a moment.)
      const now = performance.now()
      if (now - pushed > 250) reached = -1e4
      const sweep = now - reached < 900
      pushed = now
      if (!eyes && zoom > NEAREST) reached = now
      if (eyes ? d < 0 : d > 0 || zoom > NEAREST) pressed = 0
      else if (!eyes && sweep) pressed = 0
      else if ((pressed += Math.abs(d)) > EYES.press) return this.eyes(!eyes)
      if (!eyes) zoom = T.MathUtils.clamp(zoom + d, NEAREST, 144)
    },
    // Not kept in the save: only while he plays.
    eyes(on = !eyes) {
      eyes = on
      pressed = 0
      pitch = on ? 0 : Math.max(0.2, Math.min(0.5, pitch))
      handled = 0
    },
    reset() {
      vista = null
      eyes = false
      yaw = 0.14
      pitch = 0.275
      zoom = 25
    },
  }
}
