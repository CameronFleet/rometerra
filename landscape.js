import * as T from 'three'
import { CROWN, crowns } from './pack.js' // M3: 16-bit tree crowns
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
} from './geography.js'
import { freeLot, objects, walkable, wallBay, nearStreet, gateSites, gateWalls, hiddenRamparts } from './world.js'
// The same displacement is applied after instancing to buildings, crowds and ground.
export function relief() {
  const surface = new T.DataTexture(contour, 1841, 1464, T.RedFormat)
  surface.minFilter = surface.magFilter = T.LinearFilter
  surface.needsUpdate = true
  T.Material.prototype.onBeforeCompile = function (shader) {
    shader.uniforms.terrainSampler = { value: surface }
    shader.vertexShader = 'uniform highp sampler2D terrainSampler;\n' + shader.vertexShader
  }
  const h = 'survey.y=texture2D(terrainSampler,(survey.xz/1.5+vec2(924.5,756.5))/vec2(1841.,1464.)).r*25.5*step(-1386.,survey.x)*step(survey.x,1374.);'
  T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(
    'mvPosition = modelViewMatrix * mvPosition;',
    'vec4 survey = modelMatrix * mvPosition;float streetY=survey.y;survey.y=0.;vec2 hillUV;' +
      '\n#ifndef RIGID_BODY\n'+h+'\n#endif\n' +
      'survey.y+=streetY;mvPosition=viewMatrix * survey;',
  )
  T.ShaderChunk.worldpos_vertex = T.ShaderChunk.worldpos_vertex.replace(
    'worldPosition = modelMatrix * worldPosition;',
    'worldPosition = survey;',
  )
}
export function landscape(
  scene,
  cut,
  { box, rock, cyl, batch, spot, wood, brick, trim, ivory, stone, leaf, rand, pick, vertexCount },
) {
  const plane = new T.PlaneGeometry(2890, 2300, 578, 460)
  plane.rotateX(-Math.PI / 2)
  const mat = new T.MeshStandardMaterial({ color: 0x94aa62, roughness: 1 })
  const land = new T.Mesh(plane, mat)
  land.position.y = -0.078
  land.receiveShadow = true
  scene.add(land)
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
  for (const q of segments([servian])) strip(q, 2.3, 0.025, 0xb96e4f)
  for (const q of water) {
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
          rock(bx, 0.15, bz, 1, 0.49, 1.08, pick([stone, trim, wood]))
        }
    }
  }
  for (const { x, z, angle, dx, dz, length } of decks) {
    for (let i = 1 - length / 2; i < length / 2; i += 2) {
      const cx = x + i * dx,
        cz = z + i * dz
      box(cx, 0.022, cz, 1.99, 0.16, 11, z > 100 ? wood : stone, 0, -angle)
      for (const j of [-5.6, 5.6]) {
        const a = cx - j * dz,
          b = cz + j * dx
        if (!near(water, a, b, 17) || Math.hypot(a - island[0], b - island[1]) < 13) continue
        box(a, 0.37, b, 2, 0.65, 0.48, trim, 0, -angle)
        if (i % 3 === 0) cyl(a, 0.65, b, 0.4, 1.33, wood)
      }
    }
  }
  for (let i = -33; i <= 33; i++) {
    let d = 13 * Math.sqrt(Math.max(0, 1 - (i / 34) ** 2))
    box(island[0] + i, 0.018, island[1] + i * 0.45, 1.03, 0.12, d * 2, 0xe2bf8a)
  }
  batch(scene).castShadow = false
  // The elevated Claudia and its southern branch stand on high brick arcades.
  for (const q of segments(aqueducts.slice(3, 5))) {
    const yaw = Math.atan2(-q.dz, q.dx)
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
    batch(scene)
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
        box(s * 8, 5, 0, 5, 10, 6, stone)
        box(s * 8, 10, 0, 6, 0.65, 7, brick)
        for (const t of [-1, 1]) box(s * 8, 7.8, t * 3, 0.8, 1.52, 0.13, wood)
      }
      box(0, 7.6, 0, 12, 3.5, 5, trim)
      box(0, 9.53, 0, 13, 0.42, 5.6, brick)
      for (let i = -4; i <= 4; i++)
        box(5 * Math.sin(i * 0.31), 3.58 + 3 * Math.cos(i * 0.31), 0, 1.75, 1.5, 5.26, ivory, -i * 0.31)
    } else {
      box(0, h / 2, 0, w, h, tower ? 6 : 3.7, 0xaa8462)
      for (let i = 0; i < h; i++)
        box(0, i + 0.43, 0, w - 0.04, 0.83, tower ? 6.2 : 3.9, i % 3 === 0 ? 0xc49e76 : 0xb89068)
      box(0, h, 0, w + 0.2, 0.4, tower ? 6.6 : 4.4, stone)
      for (let i = -1; i <= 1; i++) box(i * 2.55, h + 0.52, 0, 1.45, 1.04, 3.77, trim)
    }
    const mesh = batch(g)
    cut.push({ g, mesh, x, z, w: w * scale, d: (gate ? 7 : 8) * scale, h: 11 * scale, k: 'wall', shade: spot(scene, x, z, w * scale, 6 * scale) })
  }
  // 20 Dec: gates sit square on their road, scaled to clear it, and the wall runs into both piers (world.js).
  // Where the wall stops (at a bridge, an arch or a gate's approach) it ends in a tower, not a cut-off stub.
  const shown = ramparts.filter((q) => wallBay(q) && !hiddenRamparts.has(q))
  const isEnd = (q) => shown.filter((o) => o !== q && Math.hypot(o.x - q.x, o.z - q.z) < q.width + 1.5).length < 2
  for (const q of shown) wall(q.x, q.z, q.yaw, q.width, q.tower || isEnd(q))
  for (const q of gateWalls) wall(q.x, q.z, q.yaw, q.width, false)
  for (const g of gateSites) wall(g.x, g.z, g.yaw, 22, true, true, g.scale)
  // A whole grove shares one draw with its paving. Give each tree a centre
  // and crown radius so it can clear the line of sight independently.
  const watch = new T.Vector3()
  let orchard
  function canopyMaterial(base) {
    const mat = base.clone()
    mat.onBeforeCompile = (shader) => {
      base.onBeforeCompile(shader)
      shader.uniforms.courier = { value: watch }
      shader.vertexShader =
        'attribute vec4 crown; uniform vec3 courier; varying float leafCover;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        leafCover=1.;
        if(crown.w>0.){
          vec3 arm=cameraPosition-courier;
          vec3 centre=crown.xyz*${CROWN}-courier;
          float t=clamp(dot(centre,arm)/max(.01,dot(arm,arm)),0.,1.);
          float gap=length(centre-t*arm)-crown.w*${CROWN};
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
  // Small batches keep distant vineyards, orchards and paving off the GPU.
  for (let a = -1410; a < 1375; a += 120)
    for (let b = -1140; b < 1060; b += 120) {
      const trees = []
      const lots = objects.filter((o) => o.x >= a && o.x < a + 120 && o.z >= b && o.z < b + 120)
      for (const o of lots)
        if (o.shop || o.draw) {
          // In the lot's own frame (M2-W11: houses are turned to their street), the yard deeper at the door.
          const c = Math.cos(o.yaw || 0),
            s = Math.sin(o.yaw || 0)
          for (let i = -o.width / 2 - 4; i < o.width / 2 + 4; i += 4)
            for (let j = -o.depth / 2 - 4; j < o.depth / 2 + 6; j += 4) {
              const x = o.x + (i + 2) * c + (j + 2) * s,
                z = o.z - (i + 2) * s + (j + 2) * c
              if (near(water, x, z, 18)) continue
              box(x, -0.073, z, 4, 0.15, 4, pick([0xdebc8f, 0xe4c094, 0xe2bf8f]), 0, o.yaw || 0)
            }
        }
      for (let i = 0; i < 34; i++) {
        const x = Math.floor(a + rand() * 120),
          z = Math.floor(b + rand() * 120)
        if (
          (Math.abs(x) < 121 && z > -164 && z < 209) ||
          !walkable(x, z) ||
          !freeLot(x, z, 3, 3) ||
          nearStreet(x, z, 3) ||
          near(water, x, z, 19)
        )
          continue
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
          trees.push([start, vertexCount(), x, h + elevation(x, z), z, i % 3 ? 4.15 : 4.4])
        } else {
          for (let j = 0; j < 4; j++)
            rock(x + rand() * 2, 0.16, z + rand() * 1.6, 0.4, 0.22 + rand() * 0.42, 0.55, pick(leaf))
        }
      }
      if (!lots.length || !lots.some((o) => o.shop))
        for (let j = 0; j < 6; j++) {
          const x = a + 26 + j * 3,
            z = b + 55
          if (!freeLot(x, z, 6, 33) || near(water, x, z, 40) || nearStreet(x, z, 17)) continue
          for (let t = -14; t < 15; t += 4) {
            box(x, -0.1, z + t, 2.2, 0.24, 4, 0xab733e)
            box(x, 0.29, z + t, 1.18, 0.65, 3.86, j % 2 ? 0xc8933d : 0xd7af4d)
          }
        }
      const m = batch(scene)
      m.castShadow = false
      if (trees.length) {
        const list = new Float32Array(4 * m.geometry.attributes.position.count)
        for (const [start, end, x, y, z, r] of trees)
          for (let j = 4 * start; j < 4 * end; j += 4) {
            list[j] = x
            list[j + 1] = y
            list[j + 2] = z
            list[j + 3] = r
          }
        m.geometry.setAttribute('crown', crowns(list))
        orchard ??= canopyMaterial(m.material)
        m.material = orchard
      }
    }
  return watch
}
