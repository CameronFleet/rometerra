  // ---- M3: regions outside the walls (regions.js, docs/BUILD-PLAN-M3.md) ----
  // One renderer, one scene, and one root group for each world: `rome`, and the region he is in. Leaving Rome takes
  // its root out of the scene and frees everything it holds on the GPU; the arrays stay, so coming back only uploads
  // what is in view again. A region's root is made on arrival, and thrown away with everything in it, whenever it was
  // added. Lucius, the lights, the markers and anything with userData.travels sit in the scene itself and go with him.
  yield 'pause'
  const layings = [[groundLaying, sight.ground], [roadway.laying, sight.paving]].filter(([l]) => l) // [what, metres in sight]
  function reachOut() {
    for (const q of layings) {
      const l = q[0], k = l === groundLaying ? 'ground' : 'paving'
      if (localTiles) {
        const ground = l === groundLaying
        q[1] = horizon[sight.draw] + (ground ? 58 : 14)
        l.load = q[1] + 54
        l.gone = l.load + 40
        continue
      }
      q[1] = sight[k]
      l.load = k === 'paving' ? option('pave', option('light', 0) ? 250 : sight.pavingLoad) : sight.groundLoad
      l.gone = sight[k + 'Gone']
    }
  }
  reachOut()
  const stream = watch.stream ? createStream({ root: rome, renderer, camera, scene, watch, material: kit.material, cut, layings }) : null
  stream?.compile()
  let bringing = null
  function plainly(at, ms) {
    const end = performance.now() + ms
    if (bringing?.x !== at.x || bringing.z !== at.z) {
      const work = (function* () { for (const [l, sight] of layings) yield* bring(l, at, sight) })()
      bringing = { x: at.x, z: at.z, work }
    }
    while (performance.now() < end) if (bringing.work.next().done) return (bringing = null), true
    return false
  }
  const cityWorld = { cut, actors, picks, blockers, blockerRefs, sun: sun.position.clone() }
  for (const o of [heaven, sun, hemi, shadow, halo, border, goal, hover, ...dots]) o.userData.travels = true
  let region = null // { def, root, update }
  const roots = () => (region ? [rome, region.root] : [rome])
  // The root of the world at a position (the present one without), or null: that region is not built now.
  function rootAt(at) {
    const def = at ? regionOf(at) : region?.def || null
    return def ? (region?.def === def ? region.root : null) : rome
  }
  // Puts something into the world its position belongs to, or the present one.
  function add(o, at) {
    const root = rootAt(at)
    if (root) root.add(o)
    else o.removeFromParent()
    return o
  }
  // scene.remove() still finds what lives in a world's root.
  const detach = scene.remove
  scene.remove = function (...list) {
    for (const o of list) if (roots().includes(o?.parent)) o.removeFromParent()
    return detach.apply(scene, list)
  }
  // Something added straight to the scene belongs to the world it was added in.
  function gather() {
    for (const o of scene.children.slice()) if (o !== hero.g && !o.userData.travels && !roots().includes(o)) rootAt().add(o)
  }
  const mapsOf = (m) => Object.values(m).filter((v) => v?.isTexture)
  // Frees GPU memory held by a tree. `keep` holds materials and textures still wanted elsewhere; null keeps
  // every material (the city's shaders are small, and slow to rebuild on a phone) but still frees its textures.
  function freeTree(root, keep) {
    const materials = new Set()
    root.traverse((o) => {
      o.geometry?.dispose()
      if (o.isInstancedMesh) o.dispose()
      for (const m of [o.material].flat()) if (m) materials.add(m)
    })
    for (const m of materials) {
      if (keep?.has(m)) continue
      for (const tx of mapsOf(m)) if (!keep?.has(tx)) tx.dispose()
      if (keep) m.dispose()
    }
  }
  function sunOver(x, z) {
    sun.position.copy(cityWorld.sun).add(new T.Vector3(x, 0, z))
    sun.target.position.set(x, 0, z)
    sun.target.updateMatrixWorld()
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    shade()
    renderer.shadowMap.needsUpdate = true
  }
  // The shadows are drawn once for a world, with every building in them, not only those near where he stands. This
  // lens sees nothing but sky, so the extra buildings are uploaded only where the sun's own box needs them.
  const skyward = new T.PerspectiveCamera(1, 1, 0.1, 0.2)
  skyward.position.y = 4000
  skyward.lookAt(0, 5000, 0)
  function bake() {
    if (!renderer.shadowMap.needsUpdate) return
    const hidden = cut.filter((o) => !o.g.visible && !o.indoor)
    for (const o of hidden) o.g.visible = true
    if (!region) castLandmarks(true), castGreats(true)
    renderer.render(scene, skyward)
    if (!region) castLandmarks(false), castGreats(false)
    for (const o of hidden) o.g.visible = false
    if (!region) keep.again()
  }
  // The stand-ins are few and kept: each goes where its position says, or waits outside the scene.
  function rehome() {
    for (const a of standing.values()) {
      a.mesh.removeFromParent()
      a.mesh.geometry.dispose()
      if (a.mesh.visible) add(a.mesh, a)
    }
  }
  function swap(w) {
    ;({ cut, actors, picks, blockers, blockerRefs } = w)
    vaultsOver = vaultsOf(cut)
    ghosts.clear()
    nearSight.clear()
    talkShot = vista = finishFrame = null
    room = null
    initial = true
    rehome()
  }
  function leaveRegion() {
    if (!region) return
    gather()
    const { root } = region
    scene.remove(root)
    region = null
    scene.add(rome)
    swap(cityWorld) // takes the stand-ins out of the old root
    const keep = new Set()
    scene.traverse((o) => {
      for (const m of [o.material].flat()) if (m) keep.add(m), mapsOf(m).forEach((tx) => keep.add(tx))
    })
    for (const a of standing.values()) keep.add(a.mesh.material)
    freeTree(root, keep)
    lights.place(null)
    sunOver(0, 0)
    warm.back()
  }
  // Go to a region (its def from regions.js), or home with null. The art is fetched before anything changes, so a
  // failed or endless download leaves him where he was. Resolves once the new place is in the scene; nothing is drawn here.
  async function enter(def, heading) {
    if ((region?.def || null) === def) return
    const art = def && (await artOf(def))
    leaveRegion()
    if (!def) return
    gather()
    scene.remove(rome)
    freeTree(rome, null)
    stream?.park()
    region = { def, root: worldRoot(def.id), update() {} }
    lights.place(regional) // a region keeps the light its ground and paint were made for
    scene.add(region.root)
    try {
      const built = art.build({ scene: region.root, renderer })
      const boxes = blockersOf(built.cut)
      swap({ cut: built.cut, actors: built.actors, picks: built.picks, blockers: boxes, blockerRefs: boxes.refs })
      region.update = built.update
      sunOver(built.sun.x, built.sun.z)
      warm.abroad()
    } catch (e) {
      leaveRegion() // clears away the half-built place and brings Rome back
      throw e
    }
    if (heading !== undefined) [yaw, pitch, zoom] = [heading, 0.275, 25]
  }
  const lens=new T.PerspectiveCamera(49,1,1,470)
  let absent=false // a shot through Lucius's own eyes
  function present(on){
    absent=!on
    for(const o of [hero.g,shadow,halo,border])o.visible=on
  }
  function showBath(within) {
    if (bathWalls(within)) renderer.shadowMap.needsUpdate = true
    rooms.visible = within || !bathOut()
    for (const m of rooms.children) m.visible = rooms.visible // stream.js asks the mesh itself
  }
  let drawnCamera = camera
  function sweep({eye,aim,pov,fov=49}){
    if (unseen) (unseen = 0), document.body.classList.remove('unseen') // (a picture of its own: it does not wait for the street's)
    lens.fov = fov
    if(absent!==!!pov)present(!pov)
    for (const m of [goal, hover, ...dots]) m.visible = false // (the street's own marks: only render() moves them on)
    life.whole() // (this lens looks elsewhere)
    if (!region) roadway.showAll({ x: aim[0], z: aim[2] }), stream || groundLaying?.step({ x: aim[0], z: aim[2] }, 320) // Round 14: all road tiles for the flyover
    lights.tick(1 / 30) // M2-W10: a cutscene's dusk fades in while it plays
    lens.aspect=camera.aspect
    lens.updateProjectionMatrix()
    lens.position.fromArray(eye)
    lens.lookAt(...aim)
    scene.fog.near=110
    scene.fog.far=320
    watch.set(...aim)
    for(const o of cut){
     if(o.indoor)continue
     o.g.visible=o.shade.visible=Math.hypot(o.x-aim[0],o.z-aim[2])<260
     o.far=true
    }
    lens.updateMatrixWorld()
    // A great building opens before him for THIS lens, and not at all while another figure plays him (it cut a hole in the floor).
    openTo(lens, hero.g.position.x, pov ? 1e6 : hero.g.position.y + 1.4, hero.g.position.z)
    if (!region) {
      // A shot can take the very frame bath.sync crosses the curtain.
      // The last street render may still have the exterior and a cut floor.
      if (state.bath.inside) {
        rig.reset()
        showBath(true)
        vault(0, true, () => false)
      }
      stream?.update({ x: aim[0], z: aim[2] }, lens, 1 / 60)
      updateLandmarks(lens.position, 1 / 30, lights.lamp)
      updateGreats(lens.position, null, 1 / 30, lights.lamp)
      updateHouses(lens, performance.now() / 1000, 1 / 30, lights.lamp, null, true)
      updateHills(lens, performance.now() / 1000, 1 / 30, lights.lamp, true)
    }
    bake()
    warm.step(scene, lens)
    renderer.render(scene,lens)
    drawnCamera = lens
    if (!region) keep.again() // drawn far from him: to be let go of afterwards
  }
