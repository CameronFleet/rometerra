  // What a story has set down there: a spear in the ground, a cart.
  const thingsAt = (at) => {
    const list = at === 'story' ? story?.props ?? [] : []
    return list.length ? solids(list) : null
  }
  function solveTalk(p) {
    const free = freeScreen()
    probeLens.aspect = camera.aspect
    probeLens.view = camera.view ? { ...camera.view } : null
    probeLens.updateProjectionMatrix()
    const head = (q) => ({ x: q.x, y: feetAt(q.x, q.z) + 1.85, z: q.z })
    // (A giant's face is half a metre higher, and his helmet reaches further.)
    const tall = (q, h) => (q.head ? { x: h.x, y: feetAt(q.x, q.z) + 1.68 * (q.size ?? 1) + 0.17, z: h.z, top: q.head[0] - 1.68 * (q.size ?? 1) - 0.17, side: q.head[1] } : h)
    const a = head(p),
      b = tall(duo.spot, head(duo.spot))
    aimTalk(a, b)
    const others = around(duo.at).filter((q) => Math.hypot(q.x - duo.spot.x, q.z - duo.spot.z) > 0.3)
    const project = (q) => {
      talkPoint.set(q.x, q.y, q.z).project(probeLens)
      if (talkPoint.z > 1) return { x: -9, y: -9 }
      return { x: (((talkPoint.x + 1) / 2) * innerWidth - free.x) / free.w, y: (((1 - talkPoint.y) / 2) * innerHeight - free.y) / free.h }
    }
    project.ratio = free.h / free.w
    const frame = (eye) => (poseTalk(probeLens, eye, free), project)
    const shot = twoShot(blockers, a, b, { frame, ground: elevation, others, props: propIndex, things: thingsAt(duo.at), yaw: bearing })
    duo.free = free
    duo.eye = shot ? new T.Vector3(shot.eye.x, shot.eye.y, shot.eye.z) : null
    duo.shot = shot
    if (!shot) return false
    poseTalk(probeLens, duo.eye, free)
    duo.quat = probeLens.quaternion.clone()
    return true
  }
  // Is his face in this picture, with nobody's head (as big as it is drawn: boom.js) and no wall before it?
  function faceSeen(lens, eye, spot, p, at) {
    const free = freeScreen(), up = (h) => new T.Vector3(spot.x, feetAt(spot.x, spot.z) + h * (spot.size ?? 1), spot.z), face = up(HEAD.face), on = up(1.85).project(lens)
    const x = (((on.x + 1) / 2) * innerWidth - free.x) / free.w, y = (((1 - on.y) / 2) * innerHeight - free.y) / free.h
    if (Math.hypot(spot.x - p.x, spot.z - p.z) < 0.4 || on.z > 1 || x < 0.08 || x > 0.92 || y < 0 || y > 1 || crosses(blockers, eye, face, 0.1)) return false
    const things = thingsAt(at)
    if (things && crosses(things, eye, face, 0.1)) return false
    const others = around(at).filter((q) => Math.hypot(q.x - spot.x, q.z - spot.z) > 0.3)
    return ![{ x: p.x, z: p.z, hero: true }, ...others].some((q) => hides(eye, face, { ...q, y: feetAt(q.x, q.z) }))
  }
  // A story's talk in a great building's room (room-shot.js): one place for the whole talk, if there is one; a new one only for a speaker
  // who can't be seen from there. The search takes a little of each frame.
  const roomLens = new T.PerspectiveCamera(68, 1, 0.1, 400), leafy = new Map()
  function seek(p, fov) {
    const o = hallAt(p)?.landmark, who = castNow('story', parlour.ask)
    if (!o?.great || !who || Math.hypot(who.x - p.x, who.z - p.z) < 0.4) return void (parlour.ask = parlour.job = null)
    if (!parlour.job) {
      const free = freeScreen(), W = innerWidth, H = innerHeight
      Object.assign(roomLens, { fov: Math.min(68, fov), aspect: camera.aspect, view: camera.view ? { ...camera.view } : null })
      roomLens.updateProjectionMatrix()
      free.h -= 24 // (the next line may be a row longer)
      if (!roomWalls.has(o)) roomWalls.set(o, solids(cameraBoxes(o, o), () => 0))
      if (!leafy.has(o)) leafy.set(o, o.plan?.leaves ? solids(cameraBoxes({ ...o, boxes: o.plan.leaves }, o), () => 0) : null)
      const stands = (q) => ({ x: q.x, z: q.z, y: feetAt(q.x, q.z), size: q.size ?? 1, head: q.head, yaw: q.yaw }), him = { ...stands(p), hero: true }, speaker = stands(who)
      const all = [him, speaker, ...around('story').filter((q) => Math.hypot(q.x - who.x, q.z - who.z) > 0.3).map(stands)]
      const rest = parlour.names.filter((n) => n !== 'Lucius' && n !== parlour.ask).map((n) => castNow('story', n)).filter((q) => q && Math.hypot(q.x - p.x, q.z - p.z) < 12).map((q) => all.find((a) => Math.hypot(a.x - q.x, a.z - q.z) < 0.31) || (all.push(stands(q)), all.at(-1))).filter((a, i, l) => a && a !== speaker && l.indexOf(a) === i)
      const view = poser(roomLens, free, W, H), see = judge({ o, walls: roomWalls.get(o), leaves: leafy.get(o), things: solids(story?.props ?? []), blockers, all }), lens = parlour.lens
      Object.assign(talkShot, { x: who.x, z: who.z })
      facing = Math.atan2(who.x - p.x, who.z - p.z)
      if (lens.set) {
        roomLens.position.copy(lens.pos)
        roomLens.quaternion.copy(lens.quat)
        roomLens.updateMatrixWorld(true)
        if (fits(view.at(see.face(speaker)), 0, speaker) && see.turned(lens.pos, speaker) <= ROOM.turned && see.seen(lens.pos, speaker)) return void (parlour.ask = null)
      }
      const from = camera.position.clone()
      parlour.job = { view, from, steps: roomShot({ people: [him, speaker, ...rest], from, view, see }) }
    }
    const { job } = parlour, t0 = performance.now()
    let step
    do step = job.steps.next()
    while (!step.done && performance.now() - t0 < 2)
    if (!step.done) return
    const shot = step.value, start = { pos: indoorPose.pos.clone(), quat: indoorPose.quat.clone(), left: 1, room: true }
    parlour.ask = parlour.job = null
    if (shot) {
      job.view.pose(shot.eye, shot.aim)
      parlour.lens = { set: true, pos: roomLens.position.clone(), quat: roomLens.quaternion.clone(), fov: roomLens.fov, nod: 0 }
      // (No way there but through a wall: then it is a cut, as in the street.)
      back = shot.way ? { ...start, ...shot.way } : null
      if (!back) nod = 0
    } else if (!parlour.lens.set) {
      // Nowhere: the usual picture of two.
      parlour.lens = null
      if (frameRoom(who, p, true)) (talkShot.at = 'story'), (back = start)
    }
  }
  // Somebody else in a story's talk speaks whose face can't be seen: the lens goes softly round to him.
  function lookRound(key, p) {
    const spot = castNow(duo.at, key)
    if (!spot || (spot.x === duo.spot.x && spot.z === duo.spot.z) || Math.hypot(spot.x - p.x, spot.z - p.z) > 24) return
    facing = Math.atan2(spot.x - p.x, spot.z - p.z)
    if (!duo.eye) return void (duo.spot = spot)
    probeLens.position.copy(duo.eye)
    probeLens.quaternion.copy(duo.quat)
    probeLens.updateMatrixWorld(true)
    // (Of somebody far off only the place counts: the picture of two does not ask which way he looks.)
    if (faceSeen(probeLens, duo.eye, spot, p, duo.at) && turnedAway(duo.eye, { x: spot.x, z: spot.z }, p) <= ROOM.behind) {
      // (The panel opens under the name of whoever the step is about, and the first line may be somebody else's: then it stays after all.)
      if (duo.had) Object.assign(duo, duo.had, { had: null })
      return
    }
    duo.had ||= { spot: duo.spot, key: duo.key }
    duo.spot = spot
    duo.key = null
  }
  // From his own view straight towards the pair, as near as the usual picture of two comes.
  function stepNearer(p) {
    duo.from ||= camera.position.clone()
    const mid = new T.Vector3((p.x + duo.spot.x) / 2, feetAt(p.x, p.z) + 1.7, (p.z + duo.spot.z) / 2), way = duo.from.clone().sub(mid), long = way.length()
    // (Never from right behind him, where he hides whoever he talks to: a step to the side.)
    const behind = Math.atan2(p.x - duo.spot.x, p.z - duo.spot.z), off = Math.atan2(way.x, way.z) - behind, turn = Math.atan2(Math.sin(off), Math.cos(off))
    if (Math.abs(turn) < 0.65) way.applyAxisAngle(camera.up, (turn < 0 ? -0.65 : 0.65) - turn)
    duo.eye = mid.clone().addScaledVector(way, Math.min(1, 11 / long))
    aimTalk({ x: p.x, y: feetAt(p.x, p.z) + 1.85, z: p.z }, { x: duo.spot.x, y: feetAt(duo.spot.x, duo.spot.z) + 1.85, z: duo.spot.z })
    poseTalk(probeLens, duo.eye, freeScreen())
    duo.quat = probeLens.quaternion.clone()
  }
  // Ease between two poses, or cut when the way is long, turns far or runs through a wall.
  function blend(pose, still) {
    const from = { pos: camera.position.clone(), quat: camera.quaternion.clone(), left: 1 }
    const cut = still || from.quat.angleTo(pose.quat) > 1.3 || from.pos.distanceTo(pose.pos) > 45 || crosses(blockers, from.pos, pose.pos, 0.3)
    back = cut ? null : from
    return cut
  }
  // How far the picture is tipped for the bars or the panel: in a story's talk it goes over from one to the other with the lens.
  let nod = 0
  const nodded = (to, dt) => (nod = parlour || back?.room ? nod + (to - nod) * (1 - Math.exp(-dt * 8)) : to)
  function endParlour() {
    ;[yaw, pitch, zoom] = parlour.own
    parlour = talkShot = null
    back = { pos: indoorPose.pos.clone(), quat: indoorPose.quat.clone(), left: 1, room: true }
  }
  function endTalk() {
    if (duo?.round) back = { pos: lastPose.pos.clone(), quat: lastPose.quat.clone(), left: 1, round: duo.round } // (it glides back as it came)
    else if (duo?.eye) back = 'pending'
    duo = null
  }
  function frameRoom(n, p, near = false) { // near: on the sand of the Colosseum too, for a story's talk
    duo = null
    talkShot = null
    const r = n && hallAt(p)
    const sep = n ? Math.hypot(n.x - p.x, n.z - p.z) : 0
    if (!r || (r.style === 'colosseum' && !near) || sep < 0.3 || sep > 9) return false
    const mid = { x: (p.x + n.x) / 2, z: (p.z + n.z) / 2 }
    const behind = Math.atan2(p.x - n.x, p.z - n.z)
    let best = null
    // Score: room to stand back in, times how far apart the pair will look.
    for (const off of [0.55, -0.55, 0.8, -0.8, 1.05, -1.05]) {
      const y = behind + off
      let d = 0.5
      while (d < 7 && hallAt({ x: mid.x + Math.sin(y) * d, z: mid.z + Math.cos(y) * d }) === r) d += 0.25
      const score = Math.min(d, 6) * (0.6 + Math.abs(Math.sin(off)))
      if (!best || score > best.score + 0.05) best = { y, d, score }
    }
    const stretch = Math.max(1, Math.min(1.44, 1 / camera.aspect))
    const want = T.MathUtils.clamp(Math.min(sep * 1.1 + 2.8, (best.d - 0.4) / stretch), 2.6, 5.2)
    const cap = r.type === 'shop' ? 3.5 : r.style === 'colosseum' ? 6.6 : 8.6
    ;[yaw, pitch, zoom] = [best.y, 0.36, (25 * want) / cap]
    vista = null
    room = r
    facing = Math.atan2(n.x - p.x, n.z - p.z)
    talkShot = { x: n.x, z: n.z, px: p.x, pz: p.z }
    return true
  }
  // Is a street prop (pine, stall, sign...) between the eye and someone?
  function inFront(o, eye, q) {
    const dx = eye.x - q.x,
      dz = eye.z - q.z,
      l2 = dx * dx + dz * dz || 1,
      f = ((o.x - q.x) * dx + (o.z - q.z) * dz) / l2
    if (f < 0.04 || f > 1) return false
    const y = elevation(q.x, q.z) + 1.5
    return Math.hypot(o.x - q.x - dx * f, o.z - q.z - dz * f) < Math.max(o.w, o.d) / 2 + 0.4 && o.h + elevation(o.x, o.z) > y + (eye.y - y) * f - 0.6
  }
  let initial = true,
    vista = null
  let terrainTilt=0
  // Lucius brightens as he crosses the sun on the floor of a dark room.
  let sunned = 0
  function sunOn(k, dt) {
    sunned += (k - sunned) * (1 - Math.exp(-dt * 12))
    if (sunned < 0.01 && !hero.g.fadeMaterial) return
    if (!hero.g.fadeMaterial) fadeFigure(hero.g, false, 0) // his own copy of the stone everybody shares
    hero.g.fadeMaterial.color.setScalar(1 + 1.1 * sunned)
  }
