import { bathStep } from './baths.js'
import {streetFov} from './roads.js'
import { architectureCamera, slicedKinds, arrival, roomAt, roomName, sightline } from './camera.js'
import { kitOf, bathWalls, bathOut, bigWalls } from './kit-view.js'
import { lighting } from './lighting.js'
import { times, regional, heaven as firmament } from './look.js'
import { lookAhead } from './movement.js'
import { sight, reachOf } from './detail.js'
import { atOnce } from './turns.js'
import { solids, solidSteps, solidAt, reach, settle, crosses, sightBlockers, ghostTarget, ghostStep, lensInside, SIGHT, ease as easeBoom, holders, firstWall, raiseBoom, slideUp, bringNear, soften, overOrUnder, UNDER, STEEP, RISE, twoShot, FLOOR, overHead, CLEAR, GHOST_MIN, underVaults, LOOK, lookUp, lowBoom, contains, slab, HEAD, hides } from './boom.js'
import { animate, turn, strikePose, separate } from './animation.js'
import { fighter, fadeFigure, foundObject, archSites } from './art.js'
import { local } from './architecture.js'
import { relief, groundLaying } from './landscape.js'
import { bring } from './laying.js'
import { elevation } from './geography.js'
import { lift as streetLift, roadwayAt } from './viae.js'
import { deck, landmarkAt } from './landmarks.js'
import { slopeAt, nearStair } from './stairs.js'
import { great as greats, within, within as onLot, clearAt, roofsBetween, ceilings, greatAt, greatNear, shut } from './great.js'
import { homeOf, homes } from './houses.js'
import { PLAN } from './city-plan.js'
import * as gateway from './home-gate.js'
import { showHomeGate } from './home-gate-view.js'
import { updateHouses, housesState, houseKinds } from './houses-view.js'
import { updateHills, hillsState, groundTop, bareGround, gardenFloor, railing } from './hill-view.js'
import { cameraBoxes, updateLandmarks, castLandmarks, landmarkState, landmarkKinds, openTo } from './landmark-view.js'
import { senators } from './senate.js'
import { shopLight, before } from './room-kit.js'
import { updateGreats, greatsReady, roomsReady, castGreats, roomLight, greatState, setCrowd, greatKinds, holdGreat, heldGreat, crowdMoves, flatten, clearMen } from './great-view.js'
relief()
import * as T from 'three'
import { reachIn, poser, judge, inside as fits, ROOM, turnedAway, along as between, roomShot } from './room-shot.js'
import { brokenShaders, readiness } from './ready.js'
import { firstLook, letGo, shadersBuilt, wanted } from './first-look.js'
import { figureKinds, tableaux, vaults, citySteps, person, purse, spot, boats, balneum } from './art.js'
import { peopleView } from './routines-view.js' // the people of the baths: they swim, play and walk about
import { groundOf } from './routines-lot.js'
import { living } from './living.js'
import { seatedView } from './seated.js' // the listeners in two theatres
import { bathOrigin, sites, turf, walkable, shops, landmarkCells, vacated } from './world.js'
import { yardCells } from './yards.js'
import { shrines } from './monuments.js'
import { toLocal } from './streetplan.js'
import { stallOpen } from './city-mood.js'
import { pavingSteps as pave, frontSteps, baseSteps } from './paving.js'
import { packSteps } from './pack.js'
import { kit } from './art.js'
import { createStream } from './stream.js'
import { option } from './stream-plan.js'
import { keeper, onlySeen, fadeGroup, ownCopy } from './thrift.js'
import { artOf, regionOf } from './regions.js' // M3
import { trafficSteps } from './traffic-view.js'
import { castSpot, castAt, speakerKey, standInsAt } from './quest-cast.js' // who stands where in a quest scene
import { standIn } from './cutscene-set.js'
import { places } from './registry.js'
import { propFootprints } from './quest-places.js'
import { ottoView } from './otto-view.js' // M1 hook: Otto the Bernedoodle (easter egg)
// The taberna jambs leave a four-metre bay. Dark backing shows in the board joints.
function shutterGeometry() {
  const pos = [],
    colors = [],
    cube = new T.BoxGeometry().toNonIndexed().attributes.position
  function board(x, y, z, w, h, d, tint) {
    const c = new T.Color(tint)
    for (let i = 0; i < cube.count; i++) {
      pos.push(x + w * cube.getX(i), y + h * cube.getY(i), z + d * cube.getZ(i))
      colors.push(c.r, c.g, c.b)
    }
  }
  board(0, 2.26, 0, 4, 4.52, 0.1, 0x351f17)
  const oak = [0x996039, 0xb07b4d, 0x865032, 0x9f6942, 0xb07b4d]
  for (let i = 0; i < 5; i++) board(-1.72 + i * 0.56, 2.26, 0.1, 0.51, 4.32, 0.14, oak[i])
  board(0, 0.12, 0.09, 4, 0.24, 0.32, 0xc09a72)
  board(0, 4.38, 0.09, 4, 0.25, 0.32, 0x603521)
  // A narrower hinged leaf beside the removable planks.
  for (let i = 0; i < 3; i++) board(1 + i * 0.4, 2.24, 0.13, 0.36, 4.06, 0.16, i === 1 ? 0x824630 : 0x753c26)
  for (const y of [0.78, 3.63]) board(1.4, y, 0.23, 1.18, 0.2, 0.09, 0x482c1d)
  board(1.04, 1.83, 0.25, 0.17, 0.26, 0.12, 0xc18b44)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

// Where someone's feet are: the hill, and a landmark's steps or floor on it.
// On a stair: the slope through its treads (the ground can lie well below them).
const feetAt = (x, z) => {
  const ground = elevation(x, z), up = deck(x, z), stair = PLAN && !up && slopeAt(x, z)
  return stair ? Math.max(ground, stair.y) : ground + up
}
// A mark that lies on the ground (his ring, his shadow, the way he goes): as it would on level ground, or tilted with a stair
// and clear of its treads. over: metres above the ground.
function tilted(m) {
  if (!m.userData.tilted) (m.userData.tilted = m.material.clone()).defines = { ...m.material.defines, RIGID_BODY: 1 }
  return m.userData.tilted
}
const FLAT = new T.Vector3(0, 0, 1), UPRIGHT = new T.Vector3()
function layMark(m, x, z, over, lift) {
  const stair = PLAN && slopeAt(x, z)
  if (!stair) {
    if (m.userData.level) (m.material = m.userData.level), (m.userData.level = null), m.rotation.set(-Math.PI / 2, 0, 0)
    m.position.set(x, over + lift, z)
    return
  }
  if (!m.userData.level) {
    // (The hills lift every other mark corner by corner; this one is put where it is.)
    m.userData.level = m.material
    m.material = tilted(m)
  }
  m.material.opacity = m.userData.level.opacity
  m.position.set(x, stair.y + 0.11 + over, z)
  m.quaternion.setFromUnitVectors(FLAT, UPRIGHT.set(-stair.rise * stair.dx, 1, -stair.rise * stair.dz).normalize())
}
// The highest paving under a ring of this radius (kerbs stand 3 cm above the footway).
function ringLift(x, z, r = 0.8) {
  let h = 0
  if (landmarkAt(x, z)) return deck(x, z) + Math.min(0.2, Math.abs(deck(x, z + r) - deck(x, z - r)) / 2 + Math.abs(deck(x + r, z) - deck(x - r, z)) / 2) // on a flight of steps, clear of the next one
  for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
    if (PLAN && slopeAt(x + a, z + b)) continue // (beside the foot or the top of a stair: not up to its step)
    const v = streetLift(x + a, z + b)
    if (v) h = Math.max(h, v + 0.03)
    else if (roadwayAt(x + a * 1.6, z + b * 1.6)) h = Math.max(h, 0.07) // a country road's kerb and gravel edge
  }
  return h
}
// Behind a great building (PLAN only).
const GREAT_LENS = { pitch: 0.52, zoom: 27 }
// Where high banks stand close on both sides the camera comes in between them: [x, z, metres round it].
const NARROWS = PLAN ? [[-133.5, -58, 6], [-137, -67, 7], [-137.2, -78, 8], [-137.2, -86.5, 4], [-109, 186, 7]] : [] // the Steps to the Asylum; before the Great Altar, where a house stood in the picture
const GATE_NEAR = 4.5 // how near the lens may come to him in the camp's gates (wideGate)
const NARROW_LENS = { pitch: 0.36, zoom: 11 }
// The room he stands in, for the camera. The guards' camp as a kit draws it (kit-farms.js) is none: a wall round open ground, 240 m
// across, with houses, towers and gates that each stop the lens and fade as in any street. (The old drawing is one mesh: a hall.)
// Nor is the gladiators' school with its seats and courts under the sky (kit-arenas.js): its walls fade too. Switched off, it is a hall again.
export const hallAt = (p) => {
  const o = roomAt(p)
  return (o?.style === 'fortress' || o?.style === 'ludus') && kitOf({ id: o.kind }) ? undefined : o
}
// In steps (turns.js), so that the title goes on moving while the city is built. Nothing is drawn until the last.
export function* createView(canvas, state) {
  canvas.style.visibility = 'hidden' // (it would be black behind the title; main.js shows it with the first frame)
  let checked = false
  let unseen = PLAN ? 1e-6 : 0 // seconds the title page has waited for its picture (style.css)
  if (unseen) document.body.classList.add('unseen')
  const phone = innerWidth < 720
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  // (Off here too for measuring: window.__romeShaderReports = false, set before the game starts.)
  renderer.debug.checkShaderErrors = globalThis.__romeShaderReports !== false && /^(127\.0\.0\.1|localhost)$/.test(location.hostname) // (it asks for four reports on each new shader, and Chrome waits for each)
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  scene.background = new T.Color(times.day.sky)
  scene.fog = new T.Fog(times.day.fog, 28, 65)
  // C9 (21 Dec): the sky meets the haze. Far buildings fade to the fog's colour, so the sky starts there at the
  // horizon and turns blue above it (they used to end in a hard peach edge). Drawn last, only where nothing else is.
  const heaven = firmament(T)
  heaven.userData.set(times.day)
  scene.add(heaven)
  // M3: everything of Rome's hangs from one group (see `enter` below).
  const worldRoot = (name) => {
    const g = new T.Group()
    g.name = name
    g.userData.world = true
    g.matrixAutoUpdate = false
    return g
  }
  const rome = worldRoot('rome')
  scene.add(rome)
  const camera = new T.PerspectiveCamera(34, 1, 0.085, 382)
  const sun = new T.DirectionalLight(times.day.sun, times.day.sunI)
  sun.position.set(-172, 285, 130)
  sun.castShadow = true
  // (No shadows are a small picture of them that darkens nothing: without one, every surface would need another shader.)
  function shade() {
    const { spread: k } = sight, { shadow } = sun
    Object.assign(shadow.camera, { left: -186 * k, right: 186 * k, top: 240 * k, bottom: -240 * k, near: 1, far: 650 })
    shadow.camera.updateProjectionMatrix()
    shadow.mapSize.setScalar(Math.min(sight.shadow, renderer.capabilities.maxTextureSize))
    shadow.intensity = sight.shade
  }
  shade()
  sun.shadow.bias = -0.00023
  sun.shadow.normalBias = 0.033
  sun.shadow.radius = 2.3
  const hemi = new T.HemisphereLight(times.day.hemiSky, times.day.hemiGround, times.day.hemiI)
  scene.add(sun, hemi)
  const lights = lighting({ scene, sun, hemi, heaven }) // M1 (F4): dusk and night looks for quest steps (lighting.js)
  yield
  let { cut, actors, picks, life, watch } = yield* citySteps(rome) // M3: cut, actors and picks are swapped in a region
  for (const list of [yardCells, vacated, landmarkCells]) list.clear() // the trees are planted: nothing asks again
  // Round 14: paved, named Roman streets and the traffic on them.
  // (On the bigger map the footway is carried to the house fronts.)
  const fronts = PLAN ? yield* frontSteps(homes) : []
  yield
  const roadway = yield* pave(rome, { fronts, bases: PLAN ? yield* baseSteps(homes) : [], anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) })
  yield 'pause'
  const flow = yield* trafficSteps(rome, { phone })
  yield
  globalThis.__traffic = flow
  const otto = ottoView(scene, camera) // M1 hook: Otto the Bernedoodle
  yield 'pause'
  // One instance per closed shop. The terrain shader lifts it with the facade.
  const shutters = new T.InstancedMesh(shutterGeometry(), new T.MeshLambertMaterial({ vertexColors: true }), shops.length)
  shutters.count = 0
  shutters.visible = false
  shutters.frustumCulled = false
  rome.add(shutters)
  const shutterMatrix = new T.Matrix4()
  let moodId = 'normal'
  function mood(m) {
    if (m.id === moodId) return
    moodId = m.id
    life.density = m.crowd
    flow.sim.density = m.traffic
    let n = 0
    for (let i = 0; i < shops.length; i++) {
      const q = shops[i]
      if (!q.item || stallOpen(m, i)) continue
      const yaw = q.yaw || 0
      const home = homeOf(q), // the new houses' counters stand back from the lot's edge, and are lower
        out = home ? home.front + 0.1 : q.d / 2
      shutterMatrix.makeRotationY(yaw)
      if (home) shutterMatrix.scale(new T.Vector3(0.87 * home.sx, 0.6, 1))
      const bay = q.bay || 0
      shutterMatrix.setPosition(q.x + Math.sin(yaw) * out + Math.cos(yaw) * bay, 0, q.z + Math.cos(yaw) * out - Math.sin(yaw) * bay)
      shutters.setMatrixAt(n++, shutterMatrix)
    }
    shutters.count = n
    shutters.visible = n > 0
    shutters.instanceMatrix.needsUpdate = true
  }
  // Show or hide a person drawn at a site (mood extras), with their tap box.
  function showActor(id, on) {
    const a = cityWorld.actors[id] // M3: Rome's people, also while he is away
    if (!a || a.hidden === !on) return
    a.hidden = !on
    a.g.visible = on
    if (a.shade) a.shade.visible = on
    for (const m of cityWorld.picks) if (m.name === id) m.visible = on
  }
  yield 'pause'
  const street = tableaux(rome)
  yield 'pause'
  const fleet = boats(rome)
  yield 'pause'
  const folk = peopleView(rome)
  for (const o of Object.values(greats)) if (o.places) folk.add({ id: o.id, list: o.places, x: o.x, z: o.z, yaw: o.yaw, base: o.base, reach: Math.max(...o.plot) + 1, ground: () => groundOf(o), steam: o.steam, hidden: (u, v) => shut.has(o.id) && o.gate(u, v) })
  yield 'pause'
  const seated = seatedView(T, rome, folk)
  yield 'pause'
  for (const o of living) folk.add(o) // the ship-sheds, the counting hall, the Saepta and two theatres
  let hero,
    lentKit = null // games: another man's kit for as long as a bout lasts; the save's own is never touched (bout-view.js)
  function dress() {
    const yaw = hero?.g.rotation.y ?? 0.83
    if (hero) {
      scene.remove(hero.g)
      hero.g.fadeMaterial?.dispose()
      hero.g.traverse((m) => m.geometry?.dispose())
    }
    hero = person('hero', !lentKit && state.gear.includes('cloak'), lentKit || state.kit)
    hero.g.rotation.y = yaw
    hero.g.traverse((m) => (m.frustumCulled = false))
    scene.add(hero.g)
  }
  yield 'pause'
  dress()
  const rooms = new T.Group()
  rooms.position.set(bathOrigin.x, 0.07, bathOrigin.z)
  rooms.scale.set(2.9, 1.55, 1)
  rome.add(rooms)
  yield 'pause'
  const steam = balneum(rooms),
    vault = vaults(rome)
  const bathRooms = { mesh: rooms.children[0], x: bathOrigin.x, z: bathOrigin.z - 10, w: 26, d: 30, bay: true }
  yield 'pause'
  const rig = architectureCamera([...cut, ...vault.bays, bathRooms])
  // Round 13: buildings as boxes for the street camera. The eye never sits
  // inside one (the boom pulls in, then springs back), and a building
  // between the eye and Lucius fades instead of being sliced open.
  // The Hearth's set pieces (hearth-view.js) as boxes: the tall ones keep the lens out, and none of them can fade.
  const props = Object.entries(propFootprints).map(([k, [x, z, w, d, yaw]]) => ({ x, z, w, d, yaw, h: { tent: 3, coops: 1.4, stall: 2.4, fuller: 4.6, shrine: 2.8 }[k] || 1 }))
  const tallProps = props.filter((o) => o.h > 4)
  yield 'pause'
  const propIndex = solids(props, elevation)
  // A turned hall's `cut` box is the square drawn round it: standing at its corner (the Tabularium, the Temple of
  // Claudius) counted as inside, so it neither faded nor kept the lens out. Use the plan itself. On a slope the
  // drawn walls follow the ground up, so the box reaches from the highest corner.
  const arches = new Set(archSites.keys())
  const footprint = (o) => {
    if (o.landmark) return cameraBoxes(o.landmark, o)
    if (o.boxes) return o.boxes.map((b) => ({ ...b, ref: o }))
    if (arches.has(o.k)) {
      // A gate or arch is two piers and the span over them (art.js votives), not one block with Lucius inside it.
      const { x, z, yaw = 0, scale = 1 } = archSites.get(o.k) || o
      const part = (u, w, d, up, h) => ({ x: x + u * scale * Math.cos(yaw), z: z - u * scale * Math.sin(yaw), w: w * scale, d: d * scale, yaw, up: up * scale, h: h * scale, thin: true, ref: o })
      return [part(-3.3, 2.4, 3, -1, 6.2), part(3.3, 2.4, 3, -1, 6.2), part(0, 9.5, 3.3, 6, 12)]
    }
    if (!o.plan) return o
    const { w, d, yaw = 0 } = o.plan,
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      base = elevation(o.x, o.z)
    let rise = 0
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rise = Math.max(rise, elevation(o.x + (u * w * c + v * d * s) / 2, o.z + (v * d * c - u * w * s) / 2) - base)
    return { x: o.x, z: o.z, w, d, yaw, h: o.h + rise, ref: o }
  }
  const isBuilding = (o) => o.door || o.shell || o.k === 'theatre' || o.k === 'stage'
  const blockersOf = (cut) => atOnce(blockerSteps(cut))
  function* blockerSteps(cut) {
    const list = [...cut, ...(cut.houses?.all || [])].filter(
      (o) =>
        (isBuilding(o) && !o.indoor) || o.landmark ||
        (!o.indoor && o.h >= 2.5 && o.w >= 3 && o.d >= 3 && Math.max(o.w, o.d) < 140 && sites[o.k]?.type !== 'land' &&
          !['stall', 'pot', 'cypress', 'crates', 'standard', 'pine', 'bollard', 'sign'].includes(o.k)),
    ), boxes = [...tallProps]
    for (let i = 0; i < list.length; i++) {
      if (i % 500 === 499) yield 'pause'
      boxes.push(...[footprint(list[i])].flat())
    }
    return yield* solidSteps(boxes, elevation)
  }
  // Everything the camera box test knows about fades the same way (round 14): by line of sight only.
  yield 'pause'
  let blockers = yield* blockerSteps(cut),
    blockerRefs = new Set(blockers.boxes.map((b) => b.ref))
  // The ceilings of the great buildings, as low boxes: seen from the street the lens may not stand in a vault, nor look at him
  // through one that nothing fades. (Indoors, where he stands under it, the ceiling has a rule of its own: indoorEye.)
  const vaultsOf = (cut) => solids(cut.filter(({ landmark: o }) => o?.ceiling && !o.bowl && o.w * o.d < 20000).flatMap((o) => cameraBoxes({ ...o.landmark, boxes: ceilings(o.landmark) }, o)), elevation)
  yield 'pause'
  let vaultsOver = vaultsOf(cut)
  // Is he under the span of a wide gate (the camp's), or within `pad` of it? There the lens keeps to his side of the towers and below
  // the vault: from beyond them he would be seen through three faded walls, one behind the other.
  let spans = null
  const wideGate = (x, z, pad) => {
    if (spans?.of !== blockers) spans = { of: blockers, list: blockers.boxes.filter((b) => b.wide) }
    return spans.list.some((b) => contains(b, x, b.y0 + 0.1, z, pad))
  }
  const ghosts = new Set(), // buildings the thin eye→Lucius capsule passes through
    nearSight = new Set() // ... or the wider one (keeps a faded building faded: no flicker at the edge)
  const chest = [{}, {}, {}]
  const sightTargets = []
  const holding = new Set(), roofed = new Set()
  let pull = 1
  // A faded building draws only its nearest surface (a depth-only twin of each mesh goes first), so its
  // walls, piers and roof don't stack into a murky haze over Lucius: one clear layer at GHOST_MIN.
  const depthOnly = [T.FrontSide, T.BackSide, T.DoubleSide].map(
    (side) => // Pushed back a hair so the surface itself (and coplanar faces of its neighbours) always passes.
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true, side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4, forceSinglePass: true }), // (one pass: only depth is wanted)
  )
  const twinOf = (m) => {
    const mat = depthOnly[m.material.side] || depthOnly[0]
    if (m.material.defines?.LEVEL_BODY) { // set on the ground at its middle (art.js levelled)
      if (!mat.userData.middle) (mat.userData.middle = mat.clone()).defines = { LEVEL_BODY: 1 }
      return mat.userData.middle
    }
    if (!m.material.defines?.RIGID_BODY) return mat
    if (!mat.userData.level) ((mat.userData.level = mat.clone()).defines = { RIGID_BODY: 1 }) // stands level (landmarks.js)
    return mat.userData.level
  }
  function twin(m) {
    const mat = twinOf(m)
    const t = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, mat, m.count) : new T.Mesh(m.geometry, mat)
    if (m.isInstancedMesh) t.instanceMatrix = m.instanceMatrix
    t.userData.depthTwin = true
    t.renderOrder = -1
    t.frustumCulled = m.frustumCulled
    t.visible = false
    m.add(t)
    return t
  }
  // Fade a building group's own materials (not the people inside it).
  function ghost(o, target, dt, snap) {
    const from = o.ghost ?? 1
    if (from === target && !(o.landmark && target < 1)) return // (a landmark's full model can arrive while it is faded)
    o.wake?.() // (a house's own meshes, made the first time it fades)
    const a = snap ? target : ghostStep(from, target, dt)
    o.ghost = a
    fadeGroup(o.g, a, twin)
    if (o.house) roadway.sinkBase(o.house, (a - GHOST_MIN) / (1 - GHOST_MIN))
  }
  // Every kind of surface made ready before it is wanted (ready.js), and as it is while its building fades: see ghost().
  const fading = (m) => [[m, m.material, true], [m, twinOf(m)]]
  const warm = readiness(renderer, {
    *faded() {
      for (const o of cut) {
        const list = []
        o.g.traverse((m) => m.material && !Array.isArray(m.material) && !m.userData.depthTwin && !m.userData.person && !(m.userData.base ? m.userData.base[1] : m.material.transparent) && list.push(m))
        for (const m of list) yield* fading(m)
      }
    },
    *extras() {
      yield* figureKinds(scene)
      for (const [m, mat] of slicedKinds(cut)) yield [m, mat], yield [m, mat, true] // (cut open by the lens, and fading too)
      if (region) return
      yield* roadway.kinds() // (with a hole where he is in a shop)
      if (PLAN) for (const m of [shadow, halo]) yield [m, m.userData.level ? m.material : tilted(m)] // (on a stair)
      for (const [m, solid] of [...landmarkKinds(), ...houseKinds(), ...greatKinds(), ...folk.kinds()]) {
        yield [m, m.material]
        if (solid) yield* fading(m)
      }
    },
  })
  // A phone may take the graphics away for a while, often in the background. three.js puts back everything but the
  // city's shadows, which are only drawn when asked for. (Added after three's own listener, so it runs after it.)
  canvas.addEventListener('webglcontextrestored', () => ((renderer.shadowMap.needsUpdate = true), warm.lost()))
  let room = hallAt(state),
    interior = 0
  yield 'pause'
  const collector = person('porter')
  collector.g.position.set(bathOrigin.x + 1.8, 0.14, bathOrigin.z - 23)
  rome.add(collector.g)
  collector.shade = spot(rome, bathOrigin.x + 1.8, bathOrigin.z - 23, 2, 0.9)
  collector.shade.position.y = 0.18
  function mist(t, dt) {
    animate(collector, t, dt, false)
    steam.children.forEach((m, i) => {
      const phase = (t * 0.34 + i * 0.33) % 1
      m.position.y = 0.9 + phase * 3
      m.scale.setScalar(1.2 + phase * 1.6)
      m.material.opacity = 0.65 * Math.sin(phase * Math.PI)
    })
  }
  yield 'pause'
  const rivals = ['clodian', 'milonian'].map((id) => {
    const a = fighter(id)
    rome.add(a.g)
    a.shade = spot(rome, 0, 0, 1.9, 1.4)
    return a
  })
  const shadow = spot(scene, 0, 0, 2.4, 1.7)
  shadow.material = shadow.material.clone()
  Object.assign(shadow.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -10 })
  function ring(r, c, thick, root = scene) {
    const m = new T.Mesh(
      new T.RingGeometry(r - thick, r, 64),
      // Ahead of the paving, which is itself pulled forward (paving.js `ahead`): on a slope a road could still hide half of it.
      new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -16 }),
    )
    m.rotation.x = -Math.PI / 2
    root.add(m)
    return m
  }
  const marks = new T.Group()
  marks.userData.travels = true
  scene.add(marks)
  const finds = new Map()
  let previous = []
  const inWorld = (q) => regionOf(q) === (region?.def || null)
  function ground() {
    const list = state.ground.filter(inWorld) // M3: what lies in the other world is drawn there
    if (previous.length === list.length && previous.every((q, i) => q === list[i])) return
    previous = list
    for (const [q, g] of finds) {
      if (list.includes(q)) continue
      g.removeFromParent()
      g.traverse((m) => m.geometry?.dispose())
      finds.delete(q)
    }
    for (const q of list) {
      if (finds.has(q)) continue
      const g = foundObject(q.k)
      // Start to either side of the courier. Keep each mesh anchored when
      // the camera moves or another object from the same stack is taken.
      const slots = [1, -1, 0, 2.35, -2.35, Math.PI]
      let best = -Infinity
      for (let j = 0; j < 60; j++) {
        const angle = bearing + (slots[j] ?? j * 2.4),
          radius = j < 2 ? 1.74 : j === 2 ? 3.68 : j < 6 ? 2.08 : 1.32 + 0.45 * Math.sqrt(j - 5)
        const dx = radius * Math.sin(angle),
          dz = radius * Math.cos(angle)
        const x = q.x + dx,
          z = q.z + dz
        if (!walkable(Math.round(x), Math.round(z))) continue
        let clear = true
        for (let step = 0.45; step < radius; step += 0.45) {
          if (!walkable(Math.round(q.x + (dx * step) / radius), Math.round(q.z + (dz * step) / radius))) {
            clear = false
            break
          }
        }
        if (!clear) continue
        let gap = 2
        for (const m of finds.values()) gap = Math.min(gap, Math.hypot(x - m.position.x, z - m.position.z))
        if (gap > best) {
          g.position.set(x, 0.14, z)
          best = gap
        }
        if (gap >= 1.7) break
      }
      if (best === -Infinity) g.position.set(q.x, 0.14, q.z)
      g.position.y += feetAt(g.position.x, g.position.z) - elevation(g.position.x, g.position.z) // on a landmark's steps or porch, or a stair
      g.rotation.y = bearing
      g.traverse((m) => (m.frustumCulled = false))
      add(g)
      finds.set(q, g)
    }
  }
  const downed = { rest: Infinity }
  yield 'pause'
  const locals = turf.map((e, i) => {
    const a = fighter(e.model || (e.side ? 'milonian' : 'clodian') + ['', ':2', ':3', ':4'][i % 4], e.level >= 8 ? 'prize' : '')
    a.g.scale.setScalar(0.91 + e.level * 0.017)
    a.g.position.set(e.x, 0.07, e.z)
    a.shade = spot(rome, e.x, e.z, 2, 1.5)
    a.purse = purse(rome)
    a.purse.position.set(e.x, 0.4, e.z)
    a.ring = ring(0.86, 0xffd361, 0.073, rome)
    a.ring.position.set(e.x, 0.095, e.z)
    rome.add(a.g)
    return a
  })
  const halo = ring(0.863, 0xffe278, 0.052),
    border = ring(0.923, 0xb87129, 0.018),
    goal = ring(0.84, 0xffe067, 0.17),
    hover = ring(1, 0xffed94, 0.053)
  const dots = Array.from({ length: 24 }, () => ring(0.154, 0x9d370e, 0.12))
  yield 'pause'
  const dust = new T.BufferGeometry()
  const coords = Array.from({ length: 320 }, () => [
    Math.random() * 50 - 25,
    Math.random() * 8,
    Math.random() * 40 - 20,
  ]).flat()
  dust.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.052, color: 0xffec93, transparent: true, opacity: 0.78 }),
  )
  rome.add(motes)
  // The splash of the fountain: 48 drops, drawn at once.
  const drops = new T.InstancedMesh(new T.OctahedronGeometry(0.048), new T.MeshBasicMaterial({ color: 0xe7fffb }), 48), drop = new T.Matrix4()
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  drops.boundingSphere = new T.Sphere(new T.Vector3(-5, 1, 1.15), 1.5) // (all of them, wherever each is)
  rome.add(drops)
  const ray = new T.Raycaster(),
    floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const focus = new T.Vector3(state.x, 1.92, state.z)
  let narrow = 0, // and how far the one between two banks is
    narrowOff = false,
    behind = 0, // how far the higher, closer camera behind a great building is in (0 to 1)
    behindOff = false,
    hidden = false,
    since = 0 // seconds he has been behind one (more than nought) or clear of it (less)
  const usual = { x: 0, y: 0, z: 0 }, great = new Set()
  // His own hand on the camera: it goes on from what he sees.
  const byHand = () => {
    behindOff = true
    pitch += Math.max(0, GREAT_LENS.pitch - pitch) * behind
    zoom += Math.min(0, GREAT_LENS.zoom - zoom) * behind
    behind = 0
    narrowOff = true
    pitch += Math.max(0, NARROW_LENS.pitch - pitch) * narrow
    zoom += Math.min(0, NARROW_LENS.zoom - zoom) * narrow
    narrow = 0
  }
  let [yaw, pitch, zoom] = room ? arrival(room) : PLAN ? [0.42, 0.2, 25] : [0.14, 0.275, 25], // (the bigger city: over the Forum's square, to the Rostra)
    bearing = yaw,
    tilt = pitch,
    range = zoom,
    facing = hero.g.rotation.y
  yield 'pause'
  yield* packSteps(scene) // M3: normals and colours as bytes, before the first upload
  // Three computes frustum bounds before the vertex shader applies the hills.
  yield 'pause'
  scene.updateMatrixWorld(true)
  yield 'pause'
  scene.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh) return
    const pos = m.getWorldPosition(new T.Vector3())
    const h = elevation(pos.x, pos.z)
    if (h <= 0) return
    m.geometry.computeBoundingSphere()
    m.boundingSphere = m.geometry.boundingSphere.clone()
    m.boundingSphere.radius += h + 1
  })
  yield 'pause'
  for (const q of [...rivals, ...locals]) q.g.traverse((m) => (m.frustumCulled = false))
  for (const m of [halo, shadow, border, goal, ...dots]) m.frustumCulled = false
  // A slider in Settings has moved (detail.js). Nearly everything reads its distance there itself; this is the rest. The shadows
  // wait till it has stood still for a moment: they are drawn once, of the whole city.
  let tuned = sight.turn, shaded = [sight.shadow, sight.spread, sight.shade].join(), shadeAt = 0
  function tune() {
    if (tuned !== sight.turn) {
      tuned = sight.turn
      resize()
      reachOut()
      shadeAt = performance.now() + 250
    }
    if (!shadeAt || performance.now() < shadeAt) return
    shadeAt = 0
    const now = [sight.shadow, sight.spread, sight.shade].join()
    if (now === shaded) return
    shaded = now
    shade()
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    renderer.shadowMap.needsUpdate = true
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? sight.pixelsPhone : sight.pixels, sight.across / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  addEventListener('resize', resize)
  function paving(x, y, level = elevation, lens = camera) {
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), lens)
    if (PLAN) return spotOf(struck(level === elevation ? feetAt : level))
    let pt
    floor.constant = -level(hero.g.position.x, hero.g.position.z)
    for (let i = 0; i < 5; i++) {
      pt = ray.ray.intersectPlane(floor, new T.Vector3())
      if (!pt) break
      floor.constant = -level(pt.x, pt.z)
    }
    return pt && { x: pt.x, z: pt.z }
  }
  // On the bigger map's hills and stairs: where the line under his finger first meets the ground.
  const spotOf = (q) => q && { x: q.x, z: q.z }
  function struck(level) {
    const { origin: o, direction: d } = ray.ray, under = (t) => o.y + d.y * t < level(o.x + d.x * t, o.z + d.z * t)
    let far = 0
    while (far < 30 && under(far)) far += 0.5 // (the eye may be over the foot of a cliff, or among its rocks)
    while (far < 400 && !under(far)) far += 0.5
    if (far >= 400) return null
    let near = Math.max(0, far - 0.5)
    for (let i = 0; i < 8; i++) under((near + far) / 2) ? (far = (near + far) / 2) : (near = (near + far) / 2)
    return { x: o.x + d.x * far, z: o.z + d.z * far, away: far }
  }
  // `ground(shop, u, v)`: where a tap on the building goes if it doesn't mean the shop itself (main.js; taps.js).
  function pick(x, y, ground) {
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera)
    const hall = roomAt(hero.g.position)?.landmark?.great // in there the floor is what he taps, not the walls or roof
    const hit = picks
      .flatMap((o) => {
        if (hall && o.userData.landmark) return []
        if (room && o.userData.shop === room && !o.material.visible) return [] // (the box that stands for his shop from outside: he is in it, and the room's own walls and goods count)
        if ((!o.visible && !o.userData.landmark) || o.parent?.visible === false || o.material.opacity < 0.15) return []
        if (o.fades === undefined) o.fades = cut.find((e) => e.mesh === o || (e.g && (e.g === o.parent || (o.parent?.userData.world && !e.g.userData.world && e.g.position.x === o.position.x && e.g.position.z === o.position.z)))) || null
        if ((o.fades?.ghost ?? 1) < 0.6 || o.fades?.opens?.value > 0.6) return [] // (a building he sees through: the tap is for what is behind it)
        // (The bigger map's shops are boxes in no group, already at their own height: houses-view.js.)
        const { x, z } = !o.parent || o.parent.userData.world ? o.position : o.parent.position
        if (Math.abs(x - hero.g.position.x) > 330 || Math.abs(z - hero.g.position.z) > 330) return []
        const h = o.parent && o.userData.landmark?.base === undefined ? elevation(x, z) : 0
        ray.ray.origin.y -= h
        const hits = ray.intersectObject(o, false)
        const plane = o.material.clippingPlanes?.[0]
        if (plane)
          for (let i = hits.length - 1; i >= 0; i--) {
            if (hits[i].point.y > 0.42 && plane.distanceToPoint(hits[i].point) + plane.normal.y * h < 0)
              hits.splice(i, 1)
          }
        ray.ray.origin.y += h
        return hits
      })
      .sort((a, b) => a.distance - b.distance)
      .find((h) => h.object.parent?.visible !== false && !(state.bath.inside && h.object.name === 'baths'))
    const into = gateway.tapped(ray.ray.origin, ray.ray.direction) // the gate on the way home, while it stands open
    if (into && !(hit && hit.distance < into.away)) return { x: into.x, z: into.z }
    if (hall && !hit) return paving(x, y, feetAt)
    // On the bigger map a hill or a stair may stand before what the line meets further on: then he touched the ground.
    if (PLAN && hit && !hall) {
      const ground = struck(feetAt)
      if (ground && ground.away < hit.distance - 1.5) return { x: ground.x, z: ground.z }
    }
    if (hit?.object.userData.shop) {
      const q = hit.object.userData.shop
      const [u, v] = toLocal(q, hero.g.position.x, hero.g.position.z)
      if (Math.abs(u) > q.w / 2 || Math.abs(v) > q.d / 2) return ground?.(q, ...toLocal(q, hit.point.x, hit.point.z)) || q
      // (In the shop: the floor under his finger; on the counter, a shelf or a wall the free spot before it, not the garden behind.)
      return before(q, hit.point) || paving(x, y)
    }
    // The hall floor belongs to the building mesh. Inside, the exact tile wins.
    if (hit?.object.userData.hall) {
      const { x: u, z: v, width, depth } = hit.object.userData.hall
      const o = hit.object.userData.hall
      const pos = hero.g.position
      const [a, b] = o.style ? local(o, pos.x, pos.z) : [pos.x - u, pos.z - v]
      if (Math.abs(a) < width / 2 && Math.abs(b) < depth / 2) return paving(x, y)
    }
    // A landmark's steps and porch are ground to walk on; anywhere else on it means the building itself.
    if (hit?.object.userData.landmark) {
      const o = hit.object.userData.landmark,
        q = { x: hit.point.x, z: hit.point.z },
        { x: a, z: b } = hero.g.position
      if (o.id === 'home-gate') return gateway.within(a, b)[1] > 0 ? gateway.before(q) : q // (shut: he goes and stands before it)
      if (landmarkAt(a, b) === o || (walkable(Math.round(q.x), Math.round(q.z)) && Math.abs(hit.point.y - feetAt(q.x, q.z)) < 0.5)) return q
      return sites[o.id] || shrines.find((m) => m.landmark === o)
    }
    if (hit) return hit.object.userData.mark || sites[hit.object.name]
    if (PLAN) return spotOf(struck(feetAt))
    let pt
    floor.constant = -elevation(hero.g.position.x, hero.g.position.z)
    for (let i = 0; i < 5; i++) {
      pt = ray.ray.intersectPlane(floor, new T.Vector3())
      if (!pt) break
      floor.constant = -elevation(pt.x, pt.z)
    }
    return pt && { x: pt.x, z: pt.z }
  }
  const stances = new Map()
  function screen(q, y = 0) {
    const { x, z } = stances.get(q) || q
    const v = new T.Vector3(x, y + feetAt(x, z), z).project(camera)
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2, v.z]
  }
  // The person who offered a street mission may be standing between the crews.
  // Step aside along clear paving, then return to the same conversation spot.
  let currentBout = null, gathering = null
  // Room in the crowd (a street story's fight): { x, z, r }. Nobody vanishes: whoever would walk through goes round it, close
  // to the edge, and everybody up to twice as far out makes a little way, so that nobody jumps either.
  let roomy = null
  const aside = (x, z) => {
    const d = Math.hypot(x - roomy.x, z - roomy.z)
    if (d >= roomy.r * 2 || roomy.r < 0.05) return null
    const k = (roomy.r + d / 2) / Math.max(d, 0.05)
    return { x: roomy.x + (x - roomy.x) * k, z: roomy.z + (z - roomy.z) * k }
  }
  // Where someone belongs: their place in world.js, or (M3) someone of a region with none there, where they were put.
  const home = (id, a) => (sites[id] && inWorld(sites[id]) ? sites[id] : (a.home ??= { x: a.g.position.x, z: a.g.position.z }))
  function clearStreet(fight, p) {
    currentBout = fight
    for (const [id, a] of Object.entries(actors)) {
      const s = home(id, a)
      a.stand = s
      if (!fight) continue
      const clearance = (q) => Math.min(...[p, ...fight.foes].map((e) => Math.hypot(q.x - e.x, q.z - e.z)))
      if (clearance(s) > 4) continue
      for (const [x, z] of [
        [0, -1],
        [1, 0],
        [-1, 0],
        [0, 1],
      ]) {
        for (let i = 1; i <= 4; i++) {
          const q = { x: s.x + i * x, z: s.z + i * z }
          if (!walkable(q.x, q.z)) break
          if (clearance(q) > clearance(a.stand)) a.stand = q
        }
      }
    }
  }
  let finishFrame = null
  // M1 (F4): a talk indoors frames Lucius and the person he talks to (a two-shot):
  // the boom swings off the line between them, towards the room's open side, looks at the
  // midpoint from a little higher, and stays short enough to keep the eye in the room.
  // Cleared when Lucius moves or leaves the room.
  let talkShot = null, parlour = null // parlour: a story's talk under a roof, and the view he had before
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
    const shot = twoShot(blockers, a, b, { frame, ground: elevation, others, props: propIndex, yaw: bearing })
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
    if (faceSeen(probeLens, duo.eye, spot, p, duo.at) && turnedAway(duo.eye, { x: spot.x, z: spot.z }, p) <= ROOM.behind) return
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
  // The lens in a great building's room: on its boom, short of the first wall or column behind him (their boxes, not
  // the model's many triangles), never under the floor or through a low vault.
  const roomWalls = new Map()
  let boomIn = 0
  const lean = { turn: 0, up: 0, over: 0 }
  const LEANS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5].flatMap((turn) => [0, 0.3, 0.6].map((up) => ({ turn, up })))
  // How far the lens can stand back from him in there, turned and raised so much from where it would like to be.
  function roomBehind(o, origin, turn, up, length, at = new T.Vector3()) {
    if (!roomWalls.has(o)) roomWalls.set(o, solids(cameraBoxes(o, o), () => 0))
    const walls = roomWalls.get(o)
    const stand = (q) => at.set(Math.sin(turn + q.turn) * Math.cos(up + q.up), Math.sin(up + q.up), Math.cos(turn + q.turn) * Math.cos(up + q.up)).multiplyScalar(length).add(origin)
    const room = (q) => reachIn(o, walls, blockers, origin, stand(q), length)
    return { stand, room }
  }
  // A forum lies open to the sky. Where its lens would have to come close (under a colonnade, in a gate), it stays where it is in
  // the street instead, and what stands between fades: he never fills the picture.
  const NEAR = 5, ROOMY = 7.5, // metres
    SLIDE = 2.2 // by what share of its distance the lens may come in or go out in a second (e to the power of it)
  // Under a roof it always does; and it comes back in once he has walked out into the open, also if he stops there, but never
  // because the view was swung round.
  const ASIDE = LEANS.filter((q) => Math.abs(q.turn) < 1.1 && q.up < 0.5)
  let through = false, waited = 0, came = false
  const trod = { x: 0, z: 0 }
  let lastCourt
  function closeIn(o, p, dt, now) {
    const origin = { x: p.x, y: feetAt(p.x, p.z) + 1.55, z: p.z }, { room } = roomBehind(o, origin, yaw, Math.max(0.17, pitch), ROOMY + 1)
    const best = Math.max(...ASIDE.map(room)) // (a column right behind him: it looks past it, from one side or a little higher up)
    const [u, v] = within(o, p.x, p.z), roof = o.ceiling(u, v) < 14
    came = !roof && (came || Math.hypot(p.x - trod.x, p.z - trod.z) > 0.005)
    Object.assign(trod, { x: p.x, z: p.z })
    const out = came && best >= NEAR + 0.6, close = roof || best < NEAR
    waited = through ? (out ? waited + dt : 0) : close ? waited + dt : 0
    if (now ? close !== through : waited > (through ? 0.3 : 0.05)) {
      through = !through
      waited = 0
      came = false
    }
  }
  // On the paving before the Curia (the Comitium) Concord and the Arch of Severus stand close behind him: there the lens comes to
  // his side of them, sliding in over the first few metres, so that he walks up to the Senate house and not to a faded column.
  const senate = PLAN && greats.curia
  function beforeSenate(p, origin, eye) {
    if (!senate) return 1
    const [u, v] = within(senate, p.x, p.z), step = T.MathUtils.smoothstep
    const k = Math.min(step(v, 10, 16), 1 - step(v, 30, 36), 1 - step(Math.abs(u), 12, 18))
    if (k <= 0) return 1
    const length = eye.distanceTo(origin)
    return 1 - k * (1 - Math.min(1, Math.max(firstWall(blockers, origin, eye) - 0.4 / length, 9 / length)))
  }
  function indoorEye(o, origin, eye, ease) {
    const length = eye.distanceTo(origin), at = new T.Vector3()
    const turn = Math.atan2(eye.x - origin.x, eye.z - origin.z), up = Math.asin((eye.y - origin.y) / length)
    const { stand, room } = roomBehind(o, origin, turn, up, length, at)
    // His back to a wall: look past his shoulder, or from higher up, where there is room to stand back.
    const enough = Math.min(length, o.set ? NEAR : 3)
    let to = LEANS[0], best = room(to)
    if (best < enough) {
      best = Math.min(best, enough) + (lean.at === to ? 0.2 : 0)
      for (const q of LEANS) {
        if (up + q.up > 1.2) continue
        const worth = Math.min(room(q), enough) - 0.3 * Math.abs(q.turn) - 0.5 * q.up + (lean.at === q ? 0.2 : 0) // (what it did last it goes on doing, all else equal)
        if (worth > best) (best = worth), (to = q)
      }
    }
    lean.at = to
    lean.turn += (to.turn - lean.turn) * ease
    lean.up += (to.up - lean.up) * ease
    // Swinging round past a wall close behind him it goes over his head, where the roof is high enough, and not through the gap.
    // (Where there is no room to stand back anywhere, in a narrow room, it stays close.)
    let rise = 0
    const rest = Math.min(length, room(to))
    if (!o.set && rest >= CLEAR) {
      const tops = o.ceiling(...within(o, origin.x, origin.z)) + o.base - 0.4
      rise = overHead((more) => room({ turn: lean.turn, up: lean.up + more }), up + lean.up, tops - origin.y, Math.min(rest - 0.05, CLEAR + 0.7)) // (a little sooner than it must)
    }
    lean.over += (rise - lean.over) * (ease === 1 ? 1 : 1 - (1 - ease) ** (rise > lean.over ? 8 : 3))
    const from = { turn: lean.turn, up: lean.up + lean.over }
    // (In a forum a column may pass between them as the lens swings round: that is a moment, his head filling the picture is worse.)
    const reach = Math.max(o.set ? Math.min(length, NEAR) : 1.15, Math.min(length, room(from)))
    boomIn = !boomIn || ease === 1 ? reach : boomIn + (reach - boomIn) * (reach < boomIn && !o.set ? Math.min(1, ease * 3) : ease)
    // Easing in never leaves it behind a wall. (In a forum a column that passes as the view swings round must not make it jump.)
    eye.copy(stand(from)).sub(origin).multiplyScalar((o.set ? Math.min(boomIn, length) : Math.min(boomIn, reach + 0.3)) / length).add(origin)
    const [u, v] = within(o, eye.x, eye.z)
    eye.y = Math.min(Math.max(eye.y, feetAt(eye.x, eye.z) + 0.4), o.base + o.ceiling(u, v) - 0.4)
  }
  // Looking up out of doors (boom.js lookUp): how far past level he has dragged it, eased; how far off the lens stands then; and how
  // long ago his hand was last on it. It stays as he leaves it while he stands, and comes back down as he walks on.
  let upward = 0, lowReach = 0, handled = 9
  const stood = { x: 0, z: 0 }, level = new T.Quaternion(), raisedTo = new T.Euler(0, 0, 0, 'YXZ')
  const underfoot = (x, z) => Math.max((slope.low ? bareGround : groundTop)(x, z), feetAt(x, z))
  function lookingUp(p, origin, eye, sx, sz, dt, still) {
    const { share, view, boom } = lookUp(upward)
    if (!share) return (lowReach = 0), false
    const length = eye.distanceTo(origin) * (1 - (1 - LOOK.near) * share), from = Math.asin(T.MathUtils.clamp((eye.y - origin.y) / eye.distanceTo(origin), -1, 1)), angle = from + (boom - from) * share
    let free = lowBoom(underfoot, origin, sx, sz, angle, length)
    const c = Math.cos(angle), at = (d) => ({ x: origin.x + sx * c * d, y: origin.y + Math.sin(angle) * d, z: origin.z + sz * c * d })
    // (From far off it may stand beyond a wall, which fades, like the usual lens; near him it stays on his side of it.)
    const stop = at(free)
    free = Math.max(LOOK.least, free * (free > 9 ? underVaults(blockers, vaultsOver, origin, stop, reach(blockers, origin, stop)) : Math.min(firstWall(blockers, origin, stop), firstWall(vaultsOver, origin, stop))))
    // (A low terrace he stands beside or on: the arm's rule leaves out what holds him, and the lens would stand in it.)
    for (let d = free; d >= 0.7; d -= 0.25) {
      const q = at(d)
      q.y = Math.max(q.y, underfoot(q.x, q.z) + LOOK.clear * 0.8)
      if (!solidAt(blockers, q.x, q.y, q.z, 0.15) || solidAt(blockers, origin.x, origin.y, origin.z, 0)) { free = d; break }
    }
    lowReach = still || !lowReach ? free : lowReach + (free - lowReach) * (1 - Math.exp(-dt * (free < lowReach ? 16 : 4)))
    const spot = at(lowReach), aside = LOOK.aside * share * T.MathUtils.smoothstep(6 - lowReach, 0, 4)
    if (aside) {
      const left = { x: spot.x - sz * aside, y: spot.y, z: spot.z + sx * aside }
      if (!solidAt(blockers, left.x, left.y, left.z, 0.2)) Object.assign(spot, left)
    }
    eye.set(spot.x, Math.max(spot.y, underfoot(spot.x, spot.z) + LOOK.clear * 0.8), spot.z)
    level.copy(camera.quaternion)
    camera.quaternion.setFromEuler(raisedTo.set(view, bearing, 0)).slerp(level, 1 - share)
    return true
  }
  // From the one kind of lens to the other: where it was as he saw it last (from him), how far the change has come.
  const GLIDE = 0.95, shown = { off: new T.Vector3(), quat: new T.Quaternion(), fov: 34 }
  let passage = null, indoors = false
  // First person: height of his eyes, field of view upright and lying, near plane (nearer than any wall can come: he is kept 0.3 m
  // off), how far up and down he looks, how much more zooming in takes him there.
  const EYES = { height: 1.62, tall: 78, wide: 62, near: 0.12, most: 1.45, press: 0.6 }, NEAREST = 3
  let eyes = false, sawBefore = false, pressed = 0, pushed = -1e4, reached = -1e4, gaze = 0, eyeLevel = 0, turning = 0, aloof = 1
  const held = new Set() // fingers on the picture
  canvas.addEventListener('pointerdown', (e) => held.add(e.pointerId))
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => held.delete(e.pointerId))
  // What the lens may swing round him in a second at most (radians), and where it was last.
  const SWING = 2.4, LEVEL = new T.Quaternion(), turnTo = new T.Quaternion(), C = new T.Vector3(), lastOff = new T.Vector3()
  let lastBearing = 0, lastBoom = 0
  // Between two places round him: the direction turns evenly, the distance changes by equal shares.
  const A = new T.Vector3(), B = new T.Vector3(), Z = new T.Quaternion()
  function glide(from, to, k, out) {
    const a = Math.max(0.3, from.length()), b = Math.max(0.3, to.length())
    Z.setFromUnitVectors(A.copy(from).normalize(), B.copy(to).normalize())
    return out.copy(A).applyQuaternion(Z.slerp(new T.Quaternion(), 1 - k)).multiplyScalar(a * (b / a) ** k)
  }
  // Is he on this great building's own ground?
  const isIn = (o, p) => greatAt(p.x, p.z) === o || (([u, v]) => Math.abs(u) < (o.w / 2) * o.scale && Math.abs(v - (o.mid || 0)) < (o.d / 2) * o.scale)(onLot(o, p.x, p.z))
  let airing = 0 // how far the haze is drawn back (0 to 1)
  let climb = 0 // how far the eye is lifted over the ground between it and him, on the bigger map
  const FIGHT_PITCH = 0.82 // a quest fight's camera, in radians above the ground
  let fightLens = false, // a quest fight (arena-view.js): look down on the ground he can step to
    down = 0,
    lifted = 0,
    stared = null, // games: the one of the last frame
    aimed = null // games: { yaw, pitch, zoom, fov, quick }: where a bout wants the lens (a turn of his own wins for three seconds)
  const indoorPose = { pos: new T.Vector3(), quat: new T.Quaternion() } // under a roof, before the picture is shifted for the bars
  const lastPose = { pos: new T.Vector3(), quat: new T.Quaternion() }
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
    if (parlour) {
      parlour.age += dt
      const open = !!veilEl && !veilEl.hidden
      if (open) parlour.seen = true
      if (path.length || fight || !talkShot || (!open && (parlour.seen || parlour.age > 0.5))) endParlour()
    }
    if (duo) {
      // The street two-shot lasts while its panel is open and Lucius stands there.
      duo.age += dt
      const open = !!veilEl && !veilEl.hidden && !document.body.classList.contains('flying')
      if (open) duo.seen = true
      if (path.length || fight || opponent || Math.hypot(p.x - duo.px, p.z - duo.pz) > 0.6 || (!open && (duo.seen || duo.age > 0.5))) endTalk()
      else if (open) {
        const b = panelEl.getBoundingClientRect(),
          key = [Math.round(b.left / 12), Math.round(b.top / 12), Math.round(b.width / 12), innerWidth, innerHeight, camera.view?.enabled ? camera.view.offsetX : 0].join()
        if (key !== duo.key) {
          duo.key = key
          const solved = solveTalk(p)
          // In a story nothing cuts: the lens goes round the pair to where it sees the face of whoever he talks to; where there is no
          // room for that, straight towards them from where it is.
          if (duo.at === 'story') {
            if (!solved) stepNearer(p)
            duo.round = { x: (p.x + duo.spot.x) / 2, z: (p.z + duo.spot.z) / 2 }
            back = still || initial ? null : { pos: camera.position.clone(), quat: camera.quaternion.clone(), left: 1, round: duo.round }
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
    const depth = sight.depth && !airing ? sight.depth : Math.max(sight.depth, scene.fog.far + 20)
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
    focus.lerp(look, still || initial || inside ? 1 : 1 - Math.exp(-dt * 9))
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
    const garden=PLAN&&!inside?overOrUnder(slope,p.x,p.z,feetAt(p.x,p.z),sx,sz,length,gardenFloor,railing):null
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
      camera.lookAt(focus)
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
        back.left = Math.max(0, back.left - dt / (0.6 + Math.abs(swing) * 0.22 + Math.min(0.6, back.pos.distanceTo(pose.pos) * 0.02))) // (and the longer the way)
        const k = 1 - T.MathUtils.smoothstep(back.left, 0, 1)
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
        const want = seeing || (inside && !his) ? 1 : ghostTarget(o.sight, ghosts.has(o) || lens, nearSight.has(o) || lens, dt, o.landmark?.terraced ? 1.2 : SIGHT.hold) // (at the foot of a long terrace he comes by it again and again)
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
      swap({ cut: built.cut, actors: built.actors, picks: built.picks, blockers: boxes, blockerRefs: new Set(boxes.boxes.map((b) => b.ref)) })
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
        lensNear: blockers.boxes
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
