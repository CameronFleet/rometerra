  // M2-W10: cutscene cameras. Is the line eye→aim through a building (boom.js boxes)? And a tiny
  // offscreen render of a pose, to catch a shot that is one flat colour (inside something the boxes
  // don't know): returns the pixels (RGBA, PROBE x PROBE).
  const PROBE = 32
  let probeTarget = null
  function lineBlocked(eye, aim) {
    return crosses(blockers, { x: aim[0], y: aim[1], z: aim[2] }, { x: eye[0], y: eye[1], z: eye[2] })
  }
  function probe(pose) {
    life.whole()
    probeTarget ??= new T.WebGLRenderTarget(PROBE, PROBE)
    const fog = [scene.fog.near, scene.fog.far]
    lens.aspect = camera.aspect
    lens.fov = 49
    lens.updateProjectionMatrix()
    lens.position.fromArray(pose.eye)
    lens.lookAt(...pose.aim)
    scene.fog.near = 110
    scene.fog.far = 320
    for (const o of cut) if (!o.indoor) o.g.visible = o.shade.visible = Math.hypot(o.x - pose.aim[0], o.z - pose.aim[2]) < 260
    lens.updateMatrixWorld()
    if (!region) groundLaying?.ready({ x: pose.aim[0], z: pose.aim[2] }, 320)
    if (!region) updateHouses(lens, performance.now() / 1000, 0, lights.lamp, null, true), updateHills(lens, performance.now() / 1000, 0, lights.lamp, true)
    const out = new Uint8Array(PROBE * PROBE * 4)
    bake()
    renderer.setRenderTarget(probeTarget)
    renderer.render(scene, lens)
    renderer.readRenderTargetPixels(probeTarget, 0, 0, PROBE, PROBE, out)
    renderer.setRenderTarget(null)
    if (!region) keep.again()
    ;[scene.fog.near, scene.fog.far] = fog
    return out
  }
  // Chariot race hook (chariot-view.js): the race through its own lens, with the city at rest. What stands farther off than its
  // walls let one see is left out; nothing is fetched, laid or thrown away until it ends.
  const racing = {
    scene, renderer, load: heldGreat, crowd: crowdMoves, flatten, clearMen,
    begin(o, skip) {
      holdGreat(o.id, skip)
      const tall = new Set(cut.map((q) => q.g))
      racing.hidden = rome.children.filter((q) => q.visible && !q.isLight && !tall.has(q) && q.name !== o.id && q.name !== 'hills')
      for (const q of racing.hidden) q.visible = false
      racing.stood = cut.map((q) => [q, q.g?.visible, q.shade?.visible])
      for (const q of cut) if (q.k !== o.id) { const near = q.g && Math.hypot(q.x - o.x, q.z - o.z) < 330; if (!q.indoor && q.g) q.g.visible = near && (q.h || 0) > 6; if (q.shade) q.shade.visible = false }
    },
    frame(lens, dt) {
      if (!absent) present(false)
      tune()
      lights.tick(dt)
      bake()
      renderer.render(scene, lens)
    },
    end() {
      for (const q of racing.hidden || []) q.visible = true
      for (const [q, g, s] of racing.stood || []) { if (q.g) q.g.visible = g; if (q.shade) q.shade.visible = s }
      racing.hidden = racing.stood = null
      holdGreat(null)
      initial = true
    },
  }
  // Quest fights turn this on for as long as they last.
  const fightCamera = (on) => (fightLens = !!on)
  // Playtests (tests/roads-shots.js): set the camera directly.
  globalThis.__cam = (y, pi, z) => ((yaw = y), (pitch = pi), (zoom = z), (vista = null))
  return {
    enter, // M3
    racing, // chariot race hook
    // After a jump: true once the place is fit to be seen (stream.js, or laying.js alone).
    approach: (at, ms = 10) => !!region || (stream ? stream.approach(at, ms) : plainly(at, ms)),
    furnished: (at) => !!region || roomsReady(at), // (asked while frames are drawn, under a card)
    // The yards and trees of the open ground may be made now (stream.js).
    plant: () => stream?.hire(),
    // The ground in sight, laid as part of loading: in steps, and without waiting for what is still being fetched.
    *settle(at) {
      if (region) return
      if (!stream) return void plainly(at, 1e9)
      while (!stream.approach(at, 10, true)) yield
    },
    // The first picture's shapes and shaders, in portions, before it is drawn (first-look.js).
    *ready(at) {
      if (region) return
      const hidden = cut.filter((o) => !o.g.visible && !o.indoor)
      const show = (on) => { for (const o of hidden) o.g.visible = on; castLandmarks(on), castGreats(on) } // (as bake() has them)
      let list
      show(true)
      try {
        scene.updateMatrixWorld()
        sun.shadow.updateMatrices(sun)
        list = wanted(rome, { sun: sun.shadow.getFrustum(), at, sight: scene.fog.far })
      } finally {
        show(false)
      }
      yield 'pause'
      yield* firstLook({ renderer, scene, camera: skyward, list, shaders: warm.ask(scene, skyward), tell: (k) => globalThis.rome && (rome.made = k) })
    },
    shadersBuilt: () => shadersBuilt(renderer),
    takeBack: () => takeBack?.(), // (main.js end)
    homeGate(open) { showHomeGate(open), (renderer.shadowMap.needsUpdate = true) },
    add, // M3: (object, position?) into the world there, or the present one; never view.scene.add
    rootAt, // M3: (position?) -> that world's root group, or null while it is not built
    marks, // M3: a group that goes with him, for the marks of a fight
    get region() {
      return region?.def || null
    },
    lineBlocked,
    probe,
    strikeGiant(giant, dmg) { return strikePose(hero, giant, dmg, false) },
    sweep,
    storyRoom(circle) { roomy = circle }, // nobody of the crowd walks in here
    storyClearing(circle, p) {
      gathering = circle
      const blocked = (x, z) => !!circle && Math.hypot(x - circle.x, z - circle.z) < circle.r
      blocked.watch = circle?.watch
      const t = performance.now() / 1000
      if (region) region.update(p, t, 0, blocked)
      else {
        life.gathering = circle
        flow.update(p, t, 0, false, blocked)
      }
    },
    get drawnCamera() { return drawnCamera },
    fightCamera,
    aimLens(o) { if (o?.quick) handled = 9; aimed = o || null }, // games
    lend(kit) { lentKit = kit || null; dress() }, // games
    get hero() { return hero }, // games: a pose of its own after render (a salute)
    scene,
    get shadersLeft() { return warm.left }, // ready.js: how many kinds of surface are still to be made ready
    renderer, // Round 13 legion hook: the drill battle renders its own scene with it
    get place() {
      return roomName(room)
    },
    get grounds() { // the open place he is in, by name (the camp)
      return room ? undefined : roomName(roomAt(hero.g.position))
    },
    stage: street.stage,
    mood, // M1 hook: city mood (ink-view.js)
    light: (name) => lights.set(name), // M1 (F4): 'dusk' | 'night' | 'day'
    frameTalk, // M1 (F4): frame Lucius and the person he talks to (indoors, and since 21 Dec in the street)
    storyCast: (fn) => (story = fn),
    holdTalk(seconds) { kept = seconds }, // he does something with his hands between two halves of a talk
    standIns, // the speakers of a step who have no other figure
    castAt: castNow, // tests/fix-camera.js: where someone of a place stands, and whether they are drawn
    get lightLook() {
      return lights.current
    },
    floor: feetAt,
    showActor, // M1 hook
    get crowdDrawn() {
      return life.drawn
    },
    get shuttered() {
      return shutters.count
    },
    calls: life.calls,
    people: life.people,
    pool: life.pool,
    folk, // routines-view.js: the people of the great baths
    crowdAgain: life.again, // tests/crowd-cull.js: this frame's crowd once more, all of it or only those in the picture
    camera,
    // tests/hills-camera.js: how high his soles and the middle of his ring are drawn, and where in the picture he is (-1 to 1).
    get stood() {
      hero.g.updateMatrixWorld(true)
      const { elements: m } = hero.g.matrixWorld, at = new T.Vector3(m[12], m[13] + 0.9, m[14]).project(camera)
      return { feet: m[13], ring: halo.position.y + (halo.userData.level ? 0 : elevation(m[12], m[14])), x: at.x, y: at.y }
    },
    finds,
    render,
    paving,
    punch(i, attack, damage, lethal = false) {
      const a = locals[i]
      if (attack && lethal) finishFrame = { left: 1.2, e: turf[i] }
      return strikePose(attack ? hero : a, attack ? a : hero, damage, lethal)
    },
