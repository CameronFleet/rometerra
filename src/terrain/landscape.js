import { GRID, SCALE, plain } from '../map/extent.js'
import * as T from 'three'
import { packGeometry, setTree, treeBytes } from '../streaming/pack.js' // M3: each vertex's tree in two spare bytes
import { paintGround, paintWork, soil, TILE } from './ground.js'
import { smallCells } from './small-gardens.js'
import { yards, emptied, yardCells, paths, drawYard, drawPath } from '../buildings/yards.js'
import { roadwayAt } from '../map/viae.js'
import { PLAN, onSquare } from '../city/city-plan.js'
import { tree, fruitTree, garden, tuft, plant } from './plants.js'
import { stamp } from '../streaming/dense.js'
import { splitter, pieceWork, pieces, cutOut, SIDE } from './land.js'
import { Laying } from '../city/laying.js'
import {
  elevation,
  aqueducts,
  segments,
  servian,
  island,
  contour,
  water,
  near,
  decks,
  onBridge,
  ramparts,
  gates,
  bounds,
} from '../map/geography.js'
import { freeLot, objects, walkable, wallBay, nearStreet, gateSites, gateWalls, hiddenRamparts, blockProp, landmarkCells, streetLines } from '../city/world.js'
import * as wallKit from '../buildings/kit-wall.js'
import { on as bridgeKit } from '../buildings/kit-bridges.js'
import { gateNames } from '../map/geography.js'
import { grain } from '../graphics/look.js'
import { landmarkNear } from '../landmarks/landmarks.js'
import { streaming, recorder } from '../streaming/stream-plan.js'
import { greatWay, pits } from '../landmarks/great.js'
import { onTemple } from '../buildings/kit-temples.js'
import { onTomb } from '../buildings/kit-tombs.js'
// The same displacement is applied after instancing to buildings, crowds and ground.
// The heights go up as half floats, still in counts: whole numbers to 2,048 are exact, and every WebGL 2 phone can blend
// between them (16-bit whole-number textures it cannot). The shader is written from the one grid (extent.js GRID).
export function heightTexture(counts = contour) {
  const half = new Uint16Array(counts.length)
  let was = 0,
    bits = 0
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] !== was) bits = T.DataUtils.toHalfFloat((was = counts[i]))
    half[i] = bits
  }
  return new T.DataTexture(half, GRID.width, GRID.height, T.RedFormat, T.HalfFloatType)
}
const real = (n) => (Number.isInteger(n) ? n + '.' : String(n))
export const heightShader = `survey.y=texture2D(terrainSampler,(survey.xz/${real(GRID.pitch)}+vec2(${real(GRID.col + 0.5)},${real(GRID.row + 0.5)}))/vec2(${real(GRID.width)},${real(GRID.height)})).r*${real(GRID.step)}*step(${real(bounds[0])},survey.x)*step(survey.x,${real(bounds[1])});`
export function relief() {
  const surface = heightTexture()
  surface.minFilter = surface.magFilter = T.LinearFilter
  surface.needsUpdate = true
  // Eight megabytes, wanted only while they go to the graphics chip: let go then, and made again from the survey if it has lost them.
  const { image } = surface
  let half = image.data
  Object.defineProperty(image, 'data', { get: () => (half ??= heightTexture().image.data) })
  surface.onUpdate = () => (half = null)
  T.Material.prototype.onBeforeCompile = function (shader) {
    shader.uniforms.terrainSampler = { value: surface }
    shader.vertexShader = 'uniform highp sampler2D terrainSampler;\n' + shader.vertexShader
  }
  T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(
    'mvPosition = modelViewMatrix * mvPosition;',
    'vec4 survey = modelMatrix * mvPosition;float streetY=survey.y;survey.y=0.;vec2 hillUV;' +
      '\n#ifdef LEVEL_BODY\nvec2 ownPlace=survey.xz;survey.xz=modelMatrix[3].xz;\n#endif' + // (art.js levelled: the ground under its middle)
      '\n#ifndef RIGID_BODY\n' + heightShader + '\n#endif\n' +
      '\n#ifdef LEVEL_BODY\nsurvey.xz=ownPlace;\n#endif\n' +
      'survey.y+=streetY;mvPosition=viewMatrix * survey;',
  )
  T.ShaderChunk.worldpos_vertex = T.ShaderChunk.worldpos_vertex.replace(
    'worldPosition = modelMatrix * worldPosition;',
    'worldPosition = survey;',
  )
}
const TUFA = 0xb8aa86
// A8: each bridge has one material and runs from bank to bank; the street's own paving carries on to it (paving.js).
// Stone ones have abutments, cutwater piers and a solid parapet; the old wooden one downstream stands on piles.
export const SPAN = 18.6 // metres from the river's middle line where a deck lands
const WOODEN = 6
function bridges({ box, rock, cyl, solid, wood, trim, ivory, stone }) {
  decks.forEach(({ x, z, angle, dx, dz, length }, n) => {
    const timber = n === WOODEN
    const wet = (t, m = SPAN) => near(water, x + t * dx, z + t * dz, m)
    const onIsle = (t) => isleAt(x + t * dx, z + t * dz) < 0.96
    const at = (t, side = 0) => [x + t * dx - side * dz, z + t * dz + side * dx]
    let start = null
    for (let t = -length / 2; t <= length / 2 + 0.5; t += 0.5) {
      const on = t <= length / 2 && wet(t) && !onIsle(t)
      if (on && start === null) start = t
      if (on || start === null) continue
      const end = t - 0.5,
        l = end - start,
        mid = (start + end) / 2
      if (l > 4) {
        const count = Math.max(2, Math.round(l / (timber ? 0.8 : 2.2)))
        for (let i = 0; i < count; i++) {
          const [cx, cz] = at(start + ((i + 0.5) * l) / count)
          const shade = timber ? [0x8a6040, 0x7d5638, 0x946a47][i % 3] : [0xd9c9a8, 0xd0bf9d, 0xe0d2b4][i % 3]
          box(cx, 0.03, cz, l / count - (timber ? 0.06 : 0.02), 0.18, 11, shade, 0, -angle)
        }
        for (const side of [-1, 1]) {
          const [bx, bz] = at(mid, side * 5.6)
          if (timber) {
            for (const y of [0.55, 0.95]) box(bx, y, bz, l, 0.1, 0.14, 0x6f4a30, 0, -angle)
            for (let u = start; u <= end; u += 2.4) {
              const [px, pz] = at(u, side * 5.6)
              box(px, 0.45, pz, 0.2, 1.2, 0.2, 0x6f4a30, 0, -angle)
              const [qx, qz] = at(u, side * 6.05)
              cyl(qx, 0.1, qz, 0.2, 0.9, 0x5c3d29, 7)
            }
          } else {
            box(bx, 0.42, bz, l, 0.72, 0.44, 0xc9b994, 0, -angle)
            box(bx, 0.82, bz, l + 0.1, 0.12, 0.62, ivory, 0, -angle)
            // Piers: a pointed cutwater and a round-headed niche of shadow over it, two to a channel.
            const piers = Math.max(1, Math.round(l / 13))
            for (let i = 1; i <= piers; i++) {
              const [px, pz] = at(start + (l * i) / (piers + 1), side * 6.4)
              cyl(px, 0.24, pz, 1.5, 0.62, trim, 4, 0.82, 0, -angle)
              cyl(px, 0.62, pz, 1.22, 0.16, ivory, 4, 0.5, 0, -angle)
            }
          }
        }
        // Abutments at the banks: a stone block on each side of the way, with a cap.
        for (const [u, s] of [[start, -1], [end, 1]])
          for (const side of [-1, 1]) {
            const [px, pz] = at(u + s * 0.5, side * 5.9)
            box(px, 0.6, pz, 2, 1.25, 1.5, timber ? 0x9c8e6e : 0xbfae8b, 0, -angle)
            box(px, 1.28, pz, 2.2, 0.16, 1.7, timber ? 0xb3a583 : ivory, 0, -angle)
          }
      }
      start = null
    }
  })
}
// A7: Tiber Island as one smooth shape: the pointed oval of a ship (the ancients faced it in travertine as the ship
// that brought Aesculapius), a grassy top, a stone edge and a bank down to the water.
const LONG = 35,
  WIDE = 13.6
// 0 in the middle, 1 on the outline.
export function isleAt(x, z) {
  const i = (x - island[0]) / LONG,
    j = (z - island[1] - (x - island[0]) * 0.45) / WIDE
  return Math.hypot(i, j)
}
function isle({ box, solid, trim, stone, ivory }) {
  const n = 72,
    edge = (k, r) => {
      const a = (k / n) * Math.PI * 2
      // Slightly pointed ends.
      const c = Math.cos(a),
        u = Math.sign(c) * Math.abs(c) ** 0.92 * LONG * r * (1 + 0.05 * Math.abs(c) ** 12),
        v = Math.sin(a) * WIDE * r
      return [island[0] + u, island[1] + v + u * 0.45]
    }
  const inDeck = (x, z) => onBridge(x, z, 0.4)
  for (let k = 0; k < n; k++) {
    // The top in rings, so it follows the ground.
    for (const [a, b] of [[0, 0.35], [0.35, 0.7], [0.7, 0.97]]) {
      const [p, q] = [edge(k, a), edge(k + 1, a)],
        [u, v] = [edge(k, b), edge(k + 1, b)]
      solid([[...p, 0.085], [...u, 0.085], [...v, 0.085]], 0xcbb287)
      if (a) solid([[...p, 0.085], [...v, 0.085], [...q, 0.085]], 0xcbb287)
    }
    const [i1, i2, o1, o2, w1, w2] = [edge(k, 0.97), edge(k + 1, 0.97), edge(k, 1.02), edge(k + 1, 1.02), edge(k, 1.09), edge(k + 1, 1.09)]
    const gap = inDeck((o1[0] + o2[0]) / 2, (o1[1] + o2[1]) / 2)
    const h = gap ? 0.09 : 0.46
    const c = k % 2 ? 0xd8ccb0 : 0xcfc2a3
    solid([[...i1, 0.085], [...i2, h], [...i1, h]].reverse(), c)
    solid([[...i1, 0.085], [...i2, 0.085], [...i2, h]].reverse(), c)
    solid([[...i1, h], [...o1, h], [...o2, h]], ivory)
    solid([[...i1, h], [...o2, h], [...i2, h]], ivory)
    solid([[...o1, h], [...w1, 0.0], [...w2, 0.0]], c)
    solid([[...o1, h], [...w2, 0.0], [...o2, h]], c)
  }
}
// The hills are added in the shader, so a culling sphere must allow for them: 26 m, or the highest there is.
let peak = 0
function tall(g) {
  peak ||= Math.max(26, contour.reduce((a, b) => Math.max(a, b), 0) * GRID.step)
  g.computeBoundingSphere()
  g.boundingSphere.center.y += peak / 2 - 1
  g.boundingSphere.radius += peak / 2 + 1
  return g
}
export let groundLaying = null // the bigger map's ground, square by square (laying.js)
export function* landscape(
  scene,
  cut,
  { box, rock: kitRock, cyl: kitCyl, prism, ashlar, solid, batch, spot, wood, brick, trim, ivory, stone, leaf, rand, pick, vertexCount, share, skip, sprout },
) {
  const rock = kitRock,
    cyl = kitCyl
  // R1: packed earth inside the walls, varied by quarter; green outside and in the parks (ground.js).
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 })
  grain(mat, 3)
  // The same 5 m grid as one sheet had, in 8 x 6 pieces, so the camera only draws the few it sees (the whole sheet,
  // half a million triangles, used to be drawn every frame).
  const NX = Math.ceil(578 * SCALE),
    NZ = Math.ceil(460 * SCALE),
    STEP = 5
  if (PLAN) {
    const cut = splitter((x, z) => (streetLines.nearestPoint(x, z, 18)?.d ?? 99) < 12)
    const lands = new Map()
    groundLaying = new Laying({
      squares: pieces().map(([x, z]) => ({ key: x + ',' + z, x: x + SIDE / 2, z: z + SIDE / 2, half: SIDE / 2 })), load: 460, gone: 750,
      *make(key) {
        const [x, z] = key.split(',').map(Number)
        const { pos, index } = cutOut(yield* pieceWork(x, z, cut), pits), g = new T.BufferGeometry(), n = pos.length / 3
        const uv = new Float32Array(n * 2), up = new Int8Array(n * 4)
        for (let i = 0; i < n; i++) (uv[i * 2] = pos[i * 3] / TILE), (uv[i * 2 + 1] = pos[i * 3 + 2] / TILE), (up[i * 4 + 1] = 127)
        g.setAttribute('position', new T.BufferAttribute(pos, 3))
        g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(up, 4), 3, 0, true))
        g.setAttribute('uv', new T.BufferAttribute(uv, 2))
        g.setIndex(n < 65536 ? new T.BufferAttribute(Uint16Array.from(index), 1) : index)
        yield
        yield* paintWork(g)
        tall(g)
        const land = new T.Mesh(g, mat)
        land.name = 'ground'
        land.position.y = -0.078
        land.receiveShadow = true
        land.visible = false
        scene.add(land)
        lands.set(key, land)
        return { bytes: n * 28 + index.length * (n < 65536 ? 2 : 4), meshes: [land] }
      },
      drop(key) {
        const land = lands.get(key)
        if (!land) return
        lands.delete(key)
        scene.remove(land)
        land.geometry.dispose()
      },
    })
  } else for (let a = 0; a < 8; a++)
    for (let b = 0; b < 6; b++) {
      const i0 = Math.round((a * NX) / 8),
        i1 = Math.round(((a + 1) * NX) / 8),
        j0 = Math.round((b * NZ) / 6),
        j1 = Math.round(((b + 1) * NZ) / 6)
      const g = new T.PlaneGeometry((i1 - i0) * STEP, (j1 - j0) * STEP, i1 - i0, j1 - j0)
      g.rotateX(-Math.PI / 2)
      g.translate(((i0 + i1 - NX) / 2) * STEP, 0, ((j0 + j1 - NZ) / 2) * STEP)
      const p = g.attributes.position,
        uv = g.attributes.uv
      for (let n = 0; n < p.count; n++) uv.setXY(n, p.getX(n) / TILE, p.getZ(n) / TILE)
      paintGround(g)
      tall(g)
      const land = new T.Mesh(g, mat)
      land.name = 'land'
      land.position.y = -0.078
      land.receiveShadow = true
      scene.add(land)
    }
  // Break strips up so that the paving follows the slopes.
  function strip(q, width, y, c) {
    const n = Math.ceil(q.l / 5)
    for (let i = 0; i < n; i++) {
      const u = (q.l * (i + 0.5)) / n,
        x = q.x + u * q.dx,
        z = q.z + u * q.dz
      if (y < 0.02 && near(water, x, z, 18)) continue
      box(x, y - 0.09, z, q.l / n + 0.2, 0.18, width, c, 0, Math.atan2(-q.dz, q.dx))
    }
  }
  // Round 14: the roads are paved by paving.js (named sections in viae.js), not plain strips.
  const piece = () => {
    const m = batch(scene)
    m.name = 'strips'
    m.castShadow = false
    tall(m.geometry)
  }
  // The old Servian wall, long since robbed for its stone: one course of tufa left in the ground, and a broken stretch
  // still standing on each side of every old gate (A10: the gates stood alone in fields, on a red stripe).
  segments([servian]).forEach((q, part) => {
    if (part && part % 6 === 0) piece()
    for (let i = 0, n = Math.ceil(q.l / 1.6); i < n; i++) {
      const u = (q.l * (i + 0.5)) / n,
        x = q.x + u * q.dx,
        z = q.z + u * q.dz,
        k = Math.abs(i * 7 + (q.x | 0)) % 5
      if (k === 3 || roadwayAt(x, z) || near(water, x, z, 18)) continue
      box(x, 0, z, q.l / n + (k === 4 ? -0.25 : 0.02), 0.3 + (k % 3) * 0.14, 1.05 + (k % 2) * 0.2, [0xb8a580, 0xad9973, 0xc2b08b][k % 3], 0, Math.atan2(-q.dz, q.dx) + (k - 2) * 0.02)
    }
  })
  piece()
  yield
  water.forEach((q, n) => {
    if (n && n % 4 === 0) piece() // in stretches, so the far river is not drawn
    const yaw = Math.atan2(-q.dz, q.dx)
    box((q.x + q.X) / 2, -0.14, (q.z + q.Z) / 2, q.l + 0.2, 0.38, 32, 0x278e91, 0, yaw)
    cyl(q.x, -0.15, q.z, 16, 0.39, 0x278e91, 24)
    for (let i = 0; i < q.l; i += 2) {
      const a = rand() * 28 - 14,
        x = q.x + i * q.dx - a * q.dz,
        z = q.z + i * q.dz + a * q.dx
      box(x, 0.059, z, rand() * 3 + 0.7, 0.012, 0.15, pick([0x98e2d3, 0x42b8b2, 0x54b3b2]), 0, yaw)
      if (i % 8 === 0)
        for (const side of [-16.5, 16.5]) {
          const bx = q.x + i * q.dx - side * q.dz,
            bz = q.z + i * q.dz + side * q.dx
          if (onBridge(bx, bz, 4)) continue
          // C5: stones in loose clusters with reeds between, not a string of beads.
          const tint = pick([stone, trim, wood]),
            j = Math.abs(Math.sin(bx * 3.7 + bz * 1.9)) * 7
          if (j < 2.6 && PLAN) {
            plant('reeds', bx, elevation(bx, bz), bz, { s: 0.85 + j * 0.1, yaw: j * 5 })
            continue
          }
          if (j < 2.6) {
            for (let n = 0; n < 5; n++) prism(bx + Math.sin(n * 2.4 + j) * 0.8, 0, bz + Math.cos(n * 2.4 + j) * 0.8, 0.16, 1.1 + ((n * 3) % 5) * 0.2, 0.16, [0x7d8f45, 0x94a04f, 0xa9a25a][n % 3], n)
            continue
          }
          const r = 0.55 + j * 0.09
          rock(bx + Math.sin(j * 5) * 1.6, 0.12, bz + Math.cos(j * 5) * 1.6, r, 0.42 * r + 0.1, r * 1.1, tint === wood ? 0xa08a6c : tint)
          if (j > 4) rock(bx + Math.sin(j * 5) * 1.6 + r, 0.08, bz + Math.cos(j * 5) * 1.6 + 0.5, r * 0.55, 0.22, r * 0.5, 0xbfae8b)
        }
    }
  })
  piece()
  if (!PLAN || !bridgeKit.bridges) bridges({ box, rock, cyl, solid, wood, trim, ivory, stone }) // (on the bigger map: kit-bridges.js)
  isle({ box, solid, trim, stone, ivory })
  piece()
  yield
  // The elevated Claudia and its southern branch stand on high brick arcades.
  for (const q of segments(aqueducts.slice(3, 5))) {
    const yaw = Math.atan2(-q.dz, q.dx)
    if (PLAN && bridgeKit.aqueducts) { skip(); continue } // (kit-bridges.js draws them; the piece keeps its number)
    const count = Math.ceil(q.l / 11),
      step = q.l / count
    for (let i = 0; i < count; i++) {
      const x = q.x + q.dx * i * step,
        z = q.z + q.dz * i * step
      if (!freeLot(x, z, 8, 8) || near(water, x, z, 17)) continue
      box(x, 4.9, z, 1.65, 9.8, 2.2, brick, 0, yaw)
      for (const side of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const a = side * (j + 0.5) * 0.97
          box(x + a * q.dx, 8.6 + j * 0.65, z + a * q.dz, 1.42, 1.93, 2, trim, side * 0.56, yaw)
        }
      box(x + (q.dx * step) / 2, 11.5, z + (q.dz * step) / 2, step + 0.1, 2.1, 2.4, brick, 0, yaw)
      box(x + (q.dx * step) / 2, 12.6, z + (q.dz * step) / 2, step + 0.1, 0.34, 2.8, stone, 0, yaw)
    }
    batch(scene).name = 'aqueduct'
    yield
  }
  function wall(x, z, yaw, w, tower, gate = false, scale = 1) {
    const h = tower ? 10 : 6
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = yaw
    g.scale.setScalar(scale)
    scene.add(g)
    if (gate) {
      for (const s of [-1, 1]) {
        box(s * 8, 5, 0, 5, 10, 6, TUFA)
        box(s * 8, 10, 0, 6, 0.65, 7, 0xcfc3a4)
        for (const t of [-1, 1]) box(s * 8, 7.8, t * 3, 0.8, 1.52, 0.13, wood)
      }
      box(0, 7.6, 0, 12, 3.5, 5, 0xbfb18d)
      box(0, 9.53, 0, 13, 0.42, 5.6, 0xcfc3a4)
      for (let i = -4; i <= 4; i++)
        box(5 * Math.sin(i * 0.31), 3.58 + 3 * Math.cos(i * 0.31), 0, 1.75, 1.5, 5.26, ivory, -i * 0.31)
    } else {
      // B7: blocks of tufa (one box with a stone texture, instead of plank-like courses).
      box(0, h / 2, 0, w, h, tower ? 6 : 3.7, TUFA)
      box(0, 0.35, 0, w + 0.1, 0.7, tower ? 6.4 : 4.1, 0xb0a283)
      box(0, h, 0, w + 0.2, 0.4, tower ? 6.6 : 4.4, 0xcfc3a4)
      for (let i = -1; i <= 1; i++) box(i * 2.55, h + 0.52, 0, 1.45, 1.04, 3.77, 0xc3b692)
    }
    const mesh = ashlar(batch(g))
    mesh.name = 'wall'
    cut.push({ g, mesh, x, z, w: w * scale, d: (gate ? 7 : 8) * scale, h: 11 * scale, k: 'wall', shade: spot(scene, x, z, w * scale, 6 * scale) })
  }
  // 20 Dec: gates sit square on their road, scaled to clear it, and the wall runs into both piers (world.js).
  // Where the wall stops (at a bridge, an arch or a gate's approach) it ends in a tower, not a cut-off stub.
  // On the bigger map kit-wall.js draws all of it; here its pieces only keep their numbers, so that nothing after them changes.
  const shown = ramparts.filter((q) => wallBay(q) && !hiddenRamparts.has(q))
  const kitted = PLAN && wallKit.on
  if (kitted) for (let n = shown.length + gateWalls.length; n > 0; n--) skip()
  else {
    const isEnd = (q) => shown.filter((o) => o !== q && Math.hypot(o.x - q.x, o.z - q.z) < q.width + 1.5).length < 2
    for (const q of shown) {
      wall(q.x, q.z, q.yaw, q.width, q.tower || isEnd(q))
      yield
    }
    for (const q of gateWalls) wall(q.x, q.z, q.yaw, q.width, false)
  }
  gateSites.forEach((g, i) => (kitted && !wallKit.old.includes(gateNames[i]) ? skip() : wall(g.x, g.z, g.yaw, 22, true, true, g.scale)))
  yield
  // A whole grove shares one draw with its paving. Give each tree a centre
  // and crown radius so it can clear the line of sight independently.
  const watch = new T.Vector3()
  // M3: every tree's centre and radius in one small table (number 0: no tree). As four numbers on every vertex of
  // these tiles, paths and yards included, they took 100 MB.
  const groves = [0, 0, 0, 0],
    planted = [],
    WIDE = 64
  const table = new T.DataTexture(new Float32Array(4), 1, 1, T.RGBAFormat, T.FloatType)
  let orchard
  function canopyMaterial(base) {
    const mat = base.clone()
    mat.onBeforeCompile = (shader) => {
      base.onBeforeCompile(shader)
      shader.uniforms.courier = { value: watch }
      shader.uniforms.groves = { value: table }
      shader.vertexShader =
        'attribute vec4 treeLow; attribute vec4 treeHigh; uniform highp sampler2D groves; uniform vec3 courier; varying float leafCover;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        leafCover=1.;
        int tree=int(treeLow.w*255.+.5)+256*int(treeHigh.w*127.+.5);
        if(tree>0){
          vec4 crown=texelFetch(groves,ivec2(tree%${WIDE},tree/${WIDE}),0);
          vec3 arm=cameraPosition-courier;
          vec3 centre=crown.xyz-courier;
          float t=clamp(dot(centre,arm)/max(.01,dot(arm,arm)),0.,1.);
          float gap=length(centre-t*arm)-crown.w;
          leafCover=smoothstep(1.2,2.7,gap);
          if(leafCover<=0.)gl_Position=vec4(2.,2.,2.,1.);
        }`,
        )
      shader.fragmentShader =
        'varying float leafCover;\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
        #include <clipping_planes_fragment>
        if(leafCover<1. && fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))))>leafCover)discard;`,
        )
    }
    return mat
  }
  // What lies in each 120 m tile, sorted once.
  const WEST = -1410 * SCALE,
    NORTH = -1140 * SCALE
  const tiles = new Map()
  const tileAt = (x, z) => {
    const k = Math.floor((x - WEST) / 120) * 100 + Math.floor((z - NORTH) / 120)
    if (!tiles.has(k)) tiles.set(k, { lots: [], ways: [], plots: [], near: [] })
    return tiles.get(k)
  }
  for (const o of objects) tileAt(o.x, o.z).lots.push(o)
  for (const q of paths) tileAt((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2).ways.push(q)
  for (const y of yards) {
    tileAt(y.x, y.z).plots.push(y)
    // and in any tile it stands within 8 m of
    new Set([-7.99, 7.99].flatMap((i) => [-7.99, 7.99].map((j) => tileAt(y.x + i, y.z + j)))).forEach((t) => t.near.push(y))
  }
  for (const y of emptied) new Set([-7.99, 7.99].flatMap((i) => [-7.99, 7.99].map((j) => tileAt(y.x + i, y.z + j)))).forEach((t) => t.near.push(y))
  // Streaming (stream.js): the same loop, with the same random numbers, writes down what it would have drawn.
  const plan = streaming ? recorder() : null
  const K = plan ? plan.kit : { box, prism, rock: kitRock, cyl: kitCyl, sprout }
  // Small batches keep distant vineyards, orchards and paving off the GPU.
  for (let a = WEST; a < bounds[1] + 1; a += 120)
    for (let b = NORTH; b < bounds[3]; b += 120) {
      yield
      const trees = []
      share(a + 60, b + 60, 100)
      const { lots, ways, plots, near: here } = tileAt(a + 60, b + 60)
      const { box, prism, rock, cyl } = K
      for (const o of lots)
        if (!PLAN && (o.shop || o.draw)) { // (the bigger city's houses bring their own slabs: these lay round them as flat plates)
          // In the lot's own frame (M2-W11: houses are turned to their street), the yard deeper at the door.
          const c = Math.cos(o.yaw || 0),
            s = Math.sin(o.yaw || 0)
          let all = true // (every slab kept: from afar one big one will do)
          const kept = []
          for (let i = -o.width / 2 - 4; i < o.width / 2 + 4; i += 4)
            for (let j = -o.depth / 2 - 4; j < o.depth / 2 + 6; j += 4) {
              const x = o.x + (i + 2) * c + (j + 2) * s,
                z = o.z - (i + 2) * s + (j + 2) * c
              if (near(water, x, z, 18)) { all = false; continue }
              kept.push([x, z])
              box(x, -0.073, z, 4, 0.15, 4, pick([0xdebc8f, 0xe4c094, 0xe2bf8f]), 0, o.yaw || 0)
            }
          if (plan) all ? plan.lot(o) : kept.forEach(([x, z]) => plan.slab(x, z, o.yaw || 0))
        }
      if (plan) ways.forEach(plan.way), plots.forEach((y) => y.kind !== 'tree' && plan.yard(y))
      else {
        for (const q of ways) drawPath(q, { box })
        for (const y of plots) if (y.kind !== 'tree') drawYard(y, { stamp, box, cyl, rock, prism, grown: !!PLAN, sprout: PLAN && sprout })
      }
      if (PLAN) for (const y of plots) if (y.kind === 'garden') garden(y)
        else if (y.kind === 'tree') fruitTree(y.x, y.z)
      for (let i = 0; i < 34; i++) {
        const x = Math.floor(a + rand() * 120),
          z = Math.floor(b + rand() * 120)
        if (
          (Math.abs(plain(x)) < 121 && plain(z) > -164 && plain(z) < 209) ||
          !(walkable(x, z) || yardCells.has(x + ',' + z) || smallCells.has(x + ',' + z) || landmarkCells.has(x, z)) ||
          !freeLot(x, z, 3, 3) ||
          nearStreet(x, z, 3) ||
          near(water, x, z, 19) ||
          onSquare(x, z, 3)
        )
          continue
        // Trees keep their old places; one that would stand on a yard's shed or cart is left out (its random numbers
        // are still drawn, so no other tree moves).
        const off = landmarkNear(x, z, 3) || greatWay(x, z, 4) || onTemple(x, z, i < 15 ? 2.2 : 1) || onTomb(x, z, i < 15 ? 2.2 : 1) || here.some((y) => (y.solid || y.instead) && Math.hypot(y.x - x, y.z - z) < y.r + 0.6)
        const cyl = off || PLAN ? () => {} : K.cyl,
          rock = off || PLAN ? () => {} : K.rock
        if (i < 15) {
          const start = vertexCount(),
            h = 3 + rand() * 4
          cyl(x, h * 0.5, z, 0.31, h, wood, 6, 0.74)
          if (i % 3)
            for (let j = 0; j < 3; j++)
              rock(
                x + Math.cos(j * 2.1) * 1.34,
                h + j * 0.46,
                z + Math.sin(j * 2.1) * 1.3,
                2.6,
                1.54,
                2.6,
                pick(leaf),
              )
          else rock(x, h, z, 1.3, 4.2, 1.3, leaf[3])
          if (PLAN) {
            if (!off) tree(x, z, i % 3 ? h + 2.4 : h + 3.6, !(i % 3))
          } else if (plan && !off) {
            const crown = [x, h + elevation(x, z), z, i % 3 ? 4.15 : 4.4]
            plan.tree(groves.length / 4, x, h, z, i % 3)
            groves.push(...crown)
          } else if (!off) trees.push([start, vertexCount(), x, h + elevation(x, z), z, i % 3 ? 4.15 : 4.4])
        } else {
          for (let j = 0; j < 4; j++)
            (off ? () => {} : rock)(x + rand() * 2, 0.16, z + rand() * 1.6, 0.4, 0.22 + rand() * 0.42, 0.55, pick(leaf))
          if (PLAN && !off) tuft(K.sprout, x + 1, z + 0.8)
        }
      }
      if (!lots.length || !lots.some((o) => o.shop))
        for (let j = 0; j < 6; j++) {
          const x = a + 26 + j * 3,
            z = b + 55
          if (!freeLot(x, z, 6, 33) || near(water, x, z, 40) || nearStreet(x, z, 17)) continue
          for (let t = -14; t < 15; t += 4) {
            // B9: a soil ridge and separate tufts, their edge uneven (they read as stacks of planks).
            const k = (n) => ((Math.sin(x * 12.9 + (z + t) * 78.2 + n * 37.7) * 43758.5) % 1 + 1) % 1
            box(x, -0.08, z + t, 1.9 + k(1) * 0.5, 0.24, 4, 0x9d7046)
            if (PLAN) K.sprout('corn', x, 0.04, z + t, 1, 0)
            else for (let n = 0; n < 5; n++)
              if (k(n) > 0.12) prism(x + (k(n + 9) - 0.5) * 0.9, 0.02, z + t - 1.7 + n * 0.8, 0.5 + k(n + 3) * 0.4, 0.55 + k(n + 5) * 0.55, 0.42, [0xc8a045, 0xd7b257, 0xb5933f, 0xa9a24b][Math.floor(k(n + 7) * 4)], k(n + 11) * 3)
          }
        }
      if (plan) {
        skip()
        continue
      }
      const m = batch(scene)
      m.name = 'tile'
      m.castShadow = false
      if (trees.length) {
        packGeometry(m.geometry, 0)
        for (const [start, end, ...crown] of trees) {
          setTree(m.geometry, start, end, groves.length / 4)
          groves.push(...crown)
        }
        planted.push(m)
        orchard ??= canopyMaterial(m.material)
        m.material = orchard
      }
    }
  share(0, 0, 0)
  const rows = Math.ceil(groves.length / 4 / WIDE)
  table.image = { data: new Float32Array(4 * WIDE * rows), width: WIDE, height: rows }
  table.image.data.set(groves)
  table.needsUpdate = true
  // The tiles read their trees once their triangles are final (art.js, after drapeScene).
  watch.plant = () => planted.forEach((m) => treeBytes(m.geometry))
  if (plan) watch.stream = { plan: plan.done(), canopy: canopyMaterial }
  return watch
}
