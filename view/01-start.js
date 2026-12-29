import { bathStep } from './src/city/baths.js'
import {streetFov} from './src/map/roads.js'
import { architectureCamera, slicedKinds, arrival, roomAt, roomName, sightline } from './src/graphics/camera.js'
import { kitOf, bathWalls, bathOut, bigWalls } from './src/buildings/kit-view.js'
import { lighting } from './src/graphics/lighting.js'
import { times, regional, heaven as firmament } from './src/graphics/look.js'
import { lookAhead } from './src/player/movement.js'
import { entryGate, localTiles, atGate, horizon, openSky, sight, reachOf } from './src/graphics/detail.js'
import { atOnce } from './src/streaming/turns.js'
import { solids, wallSteps, solidAt, reach, settle, crosses, sightBlockers, ghostTarget, ghostStep, lensInside, SIGHT, ease as easeBoom, holders, firstWall, raiseBoom, slideUp, bringNear, soften, overOrUnder, leading, catchUp, screens, LAG, LEFT, UNDER, STEEP, RISE, twoShot, FLOOR, overHead, CLEAR, GHOST_MIN, underVaults, LOOK, lookUp, lowBoom, contains, slab, HEAD, hides } from './src/graphics/boom.js'
import { animate, turn, strikePose, separate } from './src/graphics/animation.js'
import { fighter, fadeFigure, foundObject, archSites } from './art.js'
import { local } from './src/buildings/architecture.js'
import { relief, groundLaying } from './src/terrain/landscape.js'
import { bring } from './src/city/laying.js'
import { elevation } from './src/map/geography.js'
import { lift as streetLift, roadwayAt } from './src/map/viae.js'
import { deck, landmarkAt } from './src/landmarks/landmarks.js'
import { slopeAt, nearStair } from './src/terrain/stairs.js'
import { great as greats, within, within as onLot, clearAt, roofsBetween, ceilings, greatAt, greatNear, shut } from './src/landmarks/great.js'
import { homeOf, homes } from './src/buildings/houses.js'
import { PLAN } from './src/city/city-plan.js'
import * as gateway from './src/city/home-gate.js'
import { showHomeGate } from './src/city/home-gate-view.js'
import { updateHouses, housesState, houseKinds } from './src/buildings/houses-view.js'
import { chipLost } from './src/buildings/town-batch.js'
import { ledger } from './src/streaming/put-down.js'
import { updateHills, hillsState, groundTop, bareGround, gardenFloor, railing } from './src/buildings/hill-view.js'
import { cameraBoxes, updateLandmarks, castLandmarks, landmarkState, landmarkKinds, openTo } from './src/landmarks/landmark-view.js'
import { senators } from './src/city/senate.js'
import { shopLight, before } from './src/buildings/room-kit.js'
import { updateGreats, greatsReady, roomsReady, castGreats, roomLight, greatState, setCrowd, greatKinds, holdGreat, heldGreat, crowdMoves, flatten, clearMen } from './src/landmarks/great-view.js'
relief()
import * as T from 'three'
import { reachIn, poser, judge, inside as fits, ROOM, turnedAway, along as between, roomShot } from './src/buildings/room-shot.js'
import { brokenShaders, readiness } from './src/ui/ready.js'
import { firstLook, letGo, shadersBuilt, wanted } from './src/graphics/first-look.js'
import { figureKinds, tableaux, vaults, citySteps, person, purse, spot, boats, balneum } from './art.js'
import { peopleView } from './src/people/routines-view.js' // the people of the baths: they swim, play and walk about
import { groundOf } from './src/people/routines-lot.js'
import { living } from './src/activities/living.js'
import { seatedView } from './src/people/seated.js' // the listeners in two theatres
import { bathOrigin, sites, turf, walkable, shops, landmarkCells, vacated } from './src/city/world.js'
import { yardCells } from './src/buildings/yards.js'
import { shrines } from './src/landmarks/monuments.js'
import { toLocal } from './src/city/streetplan.js'
import { stallOpen } from './src/city/city-mood.js'
import { pavingSteps as pave, frontSteps, baseSteps } from './src/terrain/paving.js'
import { packSteps } from './src/streaming/pack.js'
import { kit } from './art.js'
import { createStream } from './src/streaming/stream.js'
import { option } from './src/streaming/stream-plan.js'
import { keeper, onlySeen, fadeGroup, ownCopy } from './src/game/thrift.js'
import { artOf, regionOf } from './src/map/regions.js' // M3
import { trafficSteps } from './src/city/traffic-view.js'
import { castSpot, castAt, speakerKey, standInsAt } from './src/quests/quest-cast.js' // who stands where in a quest scene
import { standIn } from './src/quests/cutscene-set.js'
import { places } from './src/game/registry.js'
import { propFootprints } from './src/quests/quest-places.js'
import { ottoView } from './src/people/otto-view.js' // M1 hook: Otto the Bernedoodle (easter egg)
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
  const takeBack = globalThis.verse && ledger(renderer.getContext()) // (put-down.js)
  if (takeBack && globalThis.rome) globalThis.rome.end = takeBack // (closed while it is still loading; main.js has the whole of it)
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
    // Three.js would give it a picture in colour besides, four bytes a point, that nobody ever looks at: here it is one byte.
    // How far each point is from the sun takes two bytes, not four: steps of a centimetre, and the bias below is fifteen.
    if (!shadow.map) {
      const { x, y } = shadow.mapSize, map = (shadow.map = new T.WebGLRenderTarget(x, y, { format: T.RedFormat, generateMipmaps: false }))
      map.depthTexture = Object.assign(new T.DepthTexture(x, y, T.UnsignedShortType), { name: 'sun.shadowMap', format: T.DepthFormat, compareFunction: T.LessEqualCompare, minFilter: T.LinearFilter, magFilter: T.LinearFilter })
    }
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
