  // (parlour.lens: where the lens stands for it, in a great building's room: { pos, quat, fov, nod }; parlour.ask: who has begun to speak)
  // Blind playtest fix (21 Dec): the same in the street. n: a place or site (or its id); name: who is speaking
  // (none: the person the step is about). Called for each line, so the shot follows the voices; a line of
  // Lucius's or the narrator's keeps the shot. See solveTalk for how the street shot is placed.
  let duo = null, // the street two-shot: { at, spot, px, pz, eye?, ... }
    back = null, // easing from the last pose: { pos, quat, left }
    raised = 0 // extra boom tilt beside a wall (boom.js raiseBoom)
  const slope = {} // the lens over steep ground (boom.js soften)
  const idOf = (n) => (typeof n === 'string' ? n : n?.id)
  const standing = new Map() // look → { mesh, at, x, z }
  let castPlace = null,
    here = state // Lucius, as render last saw him
  // The stand-ins (cutscene-set.js) a step needs: keys speak in it at `at`; keep: the ones already there stay
  // too (a choice about them). `near` ones wait for frameTalk.
  function standIns(at, keys = [], keep = false) {
    castPlace = at
    for (const q of at ? standInsAt(at) : []) {
      const a = standing.get(q.look)
      if (keys.includes(q.key)) q.near || (a?.mesh.visible && a.at === at) || stand(q.look, q.x, q.z, at)
      else if (!keep && a?.at === at) a.mesh.visible = false
    }
  }
  function stand(look, x, z, at) {
    let a = standing.get(look)
    if (!a) standing.set(look, (a = { mesh: standIn(look), look }))
    Object.assign(a, { x, z, at })
    add(a.mesh, a)
    a.mesh.position.set(x, 0, z)
    const o = sites[at] || places[at]
    a.mesh.rotation.y = o && Math.hypot(o.x - x, o.z - z) < 8 ? Math.atan2(o.x - x, o.z - z) : 0
    a.mesh.visible = true
    return a
  }
  // Someone met wherever Lucius stops (Murrius over the rent, Pudens for his letters): two metres in front of him.
  function standNear(look, p, at) {
    const old = standing.get(look)
    if (old?.mesh.visible && Math.hypot(old.x - p.x, old.z - p.z) < 3.2) return old
    let spot = { x: p.x, z: p.z + 2.1 }
    for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) {
      const a = facing + turn,
        q = { x: p.x + Math.sin(a) * 2.1, z: p.z + Math.cos(a) * 2.1 }
      if (!walkable(Math.round(q.x), Math.round(q.z)) || solidAt(blockers, q.x, elevation(q.x, q.z) + 1, q.z, 0.5)) continue
      if (Object.values(actors).some((o) => !o.hidden && Math.hypot(o.g.position.x - q.x, o.g.position.z - q.z) < 1.1)) continue
      spot = q
      break
    }
    const a = stand(look, spot.x, spot.z, at)
    a.mesh.rotation.y = Math.atan2(p.x - spot.x, p.z - spot.z)
    return a
  }
  // Where someone of a place stands now, and whether they are drawn.
  let kept = 0 // seconds for which the picture of a talk stays though its panel is shut
  let story = null // stories/street.js: where the people of a story stand just now, by the name they speak under
  function castNow(at, key) {
    if (at === 'story') {
      const q = story?.(key)
      return q ? { ...q, shown: true } : null
    }
    const q = castSpot(at, key)
    if (!q) return null
    if (q.look) {
      const a = standing.get(q.look)
      return a?.mesh.visible ? { x: a.x, z: a.z, look: q.look, shown: true } : q.near ? null : { ...q, shown: false }
    }
    const a = q.site && actors[q.site]
    if (a) return { x: a.g.position.x, z: a.g.position.z, site: q.site, shown: !a.hidden && a.g.visible && (a.g.fadeMaterial?.opacity ?? 1) > 0.8 }
    return { ...q, shown: true }
  }
  // Everybody else in the scene, so that nobody stands before the one who speaks.
  const around = (at) => (at === 'story' ? story?.all ?? [] : castAt(at).map((q) => castNow(at, q.key))).filter((q) => q?.shown)
  function frameTalk(n, p = here, name = undefined, names = null) { // names: everybody who has a line in a story's talk
    name = name?.split(' · ')[0] // ('Sextus · a boy from the Esquiline')
    const at = idOf(n)
    if (!at) return false
    const key = name === undefined ? undefined : at !== 'story' ? speakerKey(name) : name === 'Lucius' || name === 'History' ? null : name
    const same = duo?.at === at && Math.hypot(p.x - duo.px, p.z - duo.pz) < 0.6
    // (One picture for the whole talk, as long as whoever speaks can be seen in it.)
    if (same && at === 'story') return key && lookRound(key, p), true
    if (key === null && (same || talkShot)) return true
    for (const q of standInsAt(at)) if (q.near) standNear(q.look, p, at)
    const spot = castNow(at, key ?? undefined) || castNow(at)
    if (!spot) return !same && (duo = null), false
    if (at === 'story' && hallAt(p)) {
      // Indoors the usual picture of the two, but the lens glides there, and his own view comes back when they have done.
      if (parlour) {
        const now = key && castNow(at, key)
        if (names) parlour.names = names
        if (parlour.lens) return now && Math.hypot(now.x - p.x, now.z - p.z) < 24 && (parlour.ask = key, parlour.job = null), true
        if (now && Math.hypot(now.x - talkShot.x, now.z - talkShot.z) > 0.3 && Math.hypot(now.x - p.x, now.z - p.z) < 24 && !faceSeen(camera, camera.position, now, p, at)) {
          frameRoom(now, p, true)
          talkShot.at = at
          back = { pos: indoorPose.pos.clone(), quat: indoorPose.quat.clone(), left: 1, room: true }
        }
        return true
      }
      const own = [yaw, pitch, zoom]
      if (hallAt(p).landmark?.great) {
        // It stays where it is until the place is found (seek, below: the panel has to be there, which covers part of the screen).
        const from = indoors ? indoorPose : lastPose
        duo = null
        talkShot = { x: spot.x, z: spot.z, px: p.x, pz: p.z, at }
        facing = Math.atan2(spot.x - p.x, spot.z - p.z)
        parlour = { own, age: 0, seen: false, names: names || [], ask: key || name || at, job: null, lens: { pos: from.pos.clone(), quat: from.quat.clone(), fov: camera.fov, nod: indoors ? nod : 0 } }
        return true
      }
      if (frameRoom(spot, p, true)) {
        talkShot.at = at
        parlour = { own, age: 0, seen: false }
        back = { pos: indoorPose.pos.clone(), quat: indoorPose.quat.clone(), left: 1, room: true }
      }
      return true
    }
    if (hallAt(p)) return (talkShot && talkShot.x === spot.x && talkShot.z === spot.z) || (frameRoom(spot, p) && ((talkShot.at = at), true))
    const sep = Math.hypot(spot.x - p.x, spot.z - p.z)
    if (sep < 0.3 || sep > 24) return false
    facing = Math.atan2(spot.x - p.x, spot.z - p.z)
    if (same && duo.spot.x === spot.x && duo.spot.z === spot.z) return true
    talkShot = null
    duo = { at, spot, px: p.x, pz: p.z, age: 0, seen: false, eye: null }
    return true
  }
  const TALK_FOV = 42
  const probeLens = new T.PerspectiveCamera(TALK_FOV, 1, 0.1, 400)
  const veilEl = document.querySelector('#veil'),
    panelEl = veilEl?.querySelector('section')
  // Each line says who speaks (conversation.js): the open scene's shot follows.
  panelEl?.addEventListener('speaker', (e) => {
    const at = duo?.at || talkShot?.at
    if (at) frameTalk(at, here, e.detail)
  })
  // The part of the screen the speech panel leaves free, in pixels: above it, or beside it.
  function freeScreen() {
    // (On a computer the docked side panel takes the right: main.js shifts the picture by half its width.)
    const W = innerWidth - (camera.view?.enabled ? 2 * camera.view.offsetX : 0),
      H = innerHeight,
      b = panelEl.getBoundingClientRect()
    if (!b.width || !b.height) return { x: 0, y: H * 0.1, w: W, h: H * 0.5 }
    // Heads stay clear of the bars along the top of the screen when there is room.
    const hud = (bottom) => Math.min(W < H ? H * 0.25 : H * 0.12, bottom * 0.42)
    const above = b.top - hud(b.top) - 6
    if (b.top > H * 0.4 || b.width > W * 0.7 || (above > 120 && above * W > Math.max(b.left, W - b.right) * (H - hud(H)))) return { x: 0, y: hud(b.top), w: W, h: b.top - hud(b.top) - 6 }
    return b.left >= W - b.right ? { x: 0, y: hud(H), w: b.left, h: H - hud(H) } : { x: b.right, y: hud(H), w: W - b.right, h: H - hud(H) }
  }
  const talkAim = new T.Vector3(),
    talkPoint = new T.Vector3()
  // Pose a lens at eye so that the pair sit in the middle of the free part of the screen.
  function poseTalk(cam, eye, free) {
    cam.position.copy(eye)
    cam.lookAt(talkAim)
    const k = Math.tan((TALK_FOV * Math.PI) / 360),
      c = cam.projectionMatrix.elements
    // -c[8], -c[9]: where the lens axis falls on screen (the desktop's side panel shifts the picture).
    const x = ((free.x + free.w / 2) / innerWidth) * 2 - 1 + c[8],
      y = 1 - ((free.y + free.h / 2) / innerHeight) * 2 + c[9]
    cam.rotateX(-Math.atan(y * k))
    cam.rotateY(Math.atan(x * k * cam.aspect))
    cam.updateMatrixWorld(true)
  }
  function aimTalk(a, b) {
    talkAim.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.12, (a.z + b.z) / 2)
  }
