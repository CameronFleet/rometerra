// M2-W10 (the blind review): cutscene sets and casts. A cutscene step's `stage` puts the people who
// speak in it, and the props it talks about, where its camera looks (as the arrival film and the
// vault scenes do), for the length of the cutscene only:
//   stage: { at: { x, z }, set?: 'appia' | 'receipt', yaw?, cast?: [[model, dx, dz, paint?]] }
// - 'appia': tombs on both sides of the Appian Way outside the Porta Capena (blocks, drums, steles,
//   cypresses), on the game's own road, or on a basalt strip with kerbs (road: true). Cheap: one merged, vertex-coloured mesh.
// - 'receipt': a trestle with the company's receipt open on it, the initials written large.
// The cast faces the stage's centre. Everything is one mesh, removed when the cutscene ends.
import * as T from 'three'
import { figure, merge, M, face } from './hearth-view.js'
import { horse } from './horse-model.js'

const box = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(1, 1, 1, 10),
  cone = new T.ConeGeometry(1, 1, 8),
  flame = new T.LatheGeometry([[0, -0.5], [0.6, -0.42], [0.98, -0.22], [1, -0.08], [0.82, 0.1], [0.62, 0.26], [0.32, 0.4], [0, 0.5]].map(([r, y]) => new T.Vector2(r, y)), 7), // a cypress, as the greenery kit's
  pyr = new T.ConeGeometry(1, 1, 4)
const STONE = 0xd8ccb2,
  TUFA = 0x9c927c,
  BRICK = 0xa65a3c,
  BASALT = 0x55565c,
  LEAF = 0x3f6a3c,
  BARK = 0x5a3e26

// Parts in a frame at (ox, oz) turned by yaw (local +z runs along the road).
const frame = (ox, oz, yaw) => (x, y, z, sx, sy, sz, ry = 0) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return M(ox + x * c + z * s, y, oz - x * s + z * c, sx, sy, sz, 0, ry + yaw, 0)
}
// The Appian Way and its tombs: ~90 m of road, a tomb every ~8 m on each side.
export function appia(ox, oz, yaw, road = false) {
  const at = frame(ox, oz, yaw),
    parts = []
  // The game's own Via Appia runs through the middle (roads.js); a strip only when asked for (road: true).
  if (road) {
    parts.push([box, BASALT, at(0, 0.05, 0, 4.2, 0.1, 96)])
    for (const side of [-1, 1]) parts.push([box, TUFA, at(side * 2.35, 0.1, 0, 0.5, 0.2, 96)])
  }
  let k = 0
  for (const side of [-1, 1])
    for (let z = -44; z <= 44; z += 8) {
      const x = side * (7 + ((k * 37) % 5)),
        kind = (k++ * 7 + (side > 0 ? 3 : 0)) % 5
      if (kind === 0) {
        // A drum tomb on a square base, earth and a cypress on top.
        parts.push([box, TUFA, at(x, 0.6, z, 5, 1.2, 5)], [cyl, STONE, at(x, 2.3, z, 2.3, 2.2, 2.3)], [cone, 0x6b7a44, at(x, 3.9, z, 2.3, 1.1, 2.3)])
        parts.push([flame, LEAF, at(x, 6.2, z, 0.6, 3.6, 0.6)])
      } else if (kind === 1) {
        // A house tomb: brick, a stone door, a pitched cap.
        parts.push([box, BRICK, at(x, 1.6, z, 3.2, 3.2, 3)], [pyr, STONE, at(x, 3.7, z, 2.4, 1, 2.2, Math.PI / 4)])
        parts.push([box, STONE, at(x - side * 1.61, 1, z, 0.06, 1.6, 0.9)])
      } else if (kind === 2) {
        // An altar tomb with a pulvinus top.
        parts.push([box, STONE, at(x, 0.9, z, 1.8, 1.8, 1.4)], [box, STONE, at(x, 1.95, z, 2.1, 0.3, 1.6)])
        parts.push([cyl, STONE, at(x, 2.25, z, 0.25, 1.6, 0.25)])
      } else if (kind === 3) {
        // Steles in a row, and a cypress.
        for (const d of [-1.2, 0, 1.2]) parts.push([box, STONE, at(x, 0.8, z + d, 0.2, 1.6, 0.8)])
        parts.push([cyl, BARK, at(x + side * 2, 0.8, z, 0.15, 1.6, 0.15)], [flame, LEAF, at(x + side * 2, 3.8, z, 0.8, 5, 0.8)])
      } else {
        // A small stepped pyramid.
        parts.push([box, TUFA, at(x, 0.4, z, 4, 0.8, 4)], [pyr, STONE, at(x, 2.6, z, 2.6, 3.6, 2.6, Math.PI / 4)])
      }
    }
  return parts
}
// The receipt: a trestle with an open tablet, the initials on it (a canvas texture).
function receipt(ox, oz, yaw) {
  const at = frame(ox, oz, yaw),
    parts = []
  parts.push([box, 0x75462c, at(0, 0.82, 0, 1.4, 0.1, 0.8)])
  for (const a of [-1, 1]) for (const b of [-1, 1]) parts.push([box, 0x54321f, at(a * 0.6, 0.39, b * 0.32, 0.1, 0.78, 0.1)])
  parts.push([box, 0x4a3026, at(0, 0.88, 0, 1.06, 0.03, 0.62)])
  return parts
}
function receiptPage(ox, oz, yaw) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 300
  const g = c.getContext('2d')
  g.fillStyle = '#e8d6ae'
  g.fillRect(0, 0, 512, 300)
  g.fillStyle = '#3a2414'
  g.font = '600 46px Cinzel, serif'
  g.textAlign = 'center'
  ;['Q·T·C', 'M·O·N', 'Q·F·A'].forEach((t, i) => g.fillText(t, 140 + (i % 2) * 230, 80 + i * 78))
  // The dolphin, drawn plainly.
  g.lineWidth = 7
  g.strokeStyle = '#3a2414'
  g.beginPath()
  g.moveTo(330, 250)
  g.bezierCurveTo(360, 190, 440, 190, 470, 240)
  g.lineTo(490, 225)
  g.moveTo(470, 240)
  g.lineTo(488, 262)
  g.moveTo(330, 250)
  g.lineTo(312, 256)
  g.stroke()
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  const m = new T.Mesh(new T.PlaneGeometry(1, 0.59), new T.MeshBasicMaterial({ map: tex }))
  m.rotation.set(-Math.PI / 2, 0, yaw, 'YXZ')
  m.position.set(ox, 0.91, oz) // the terrain shader lifts it onto the ground, like every mesh
  return m
}

// ---- Stand-ins: people a quest step speaks with who had no figure in the city (quest-cast.js: where they
// stand, view.js: when). One merged mesh each, facing +z at the origin; the carter has his carriage and mules.
// (races: the same as figure()'s own paint, but a shade that is not quite the one named is dyed too)
export const VOLUSIUS = [[0xdaa031, 0xf6ecd8], [0xb62622, 0x7d2f52], [0x492222, 0x8f8a84]]
export const dye = (parts, pairs) => {
  const swaps = pairs.map(([f, t]) => [new T.Color(f), new T.Color(t)])
  for (const [g] of parts) {
    const c = g.attributes.color
    if (c) for (let i = 0; i < c.count; i++) for (const [f, t] of swaps) if (Math.abs(c.getX(i) - f.r) + Math.abs(c.getY(i) - f.g) + Math.abs(c.getZ(i) - f.b) < 0.02) { c.setXYZ(i, t.r, t.g, t.b); break }
  }
  return parts
}
const looks = {
  vettia: () => figure('livia', 0, 0, 0, [[0xf9d192, 0xf3ead6], [0x99394d, 0x7d2f52]]),
  philo: () => figure('titus', 0, 0, 0, [[0xdaa031, 0x7f8f5a]]),
  looter: () => figure('looter', 0, 0, 0),
  dama: () => figure('veteran', 0, 0, 0, [[0xf5dfbc, 0xb8a888], [0x92826a, 0x6b4d36]]),
  pudens: () => figure('veteran', 0, 0, 0, [[0xf5dfbc, 0x6c7b84], [0x92826a, 0x3c4650], [0xfff1ce, 0x677788]]),
  bathkeeper: () => figure('porter', 0, 0, 0, [[0xb1976d, 0xe8dcc0], [0x7f573c, 0x2f7f8c]]),
  murrius: () => figure('murrius', 0, 0, 0),
  crowd: () => figure('rufus', 0, 0, 0),
  bucco: () => figure('murrius', 0, 0, 0, [[0xc4762e, 0x7a2f4a], [0x6b8a3a, 0xd9a441], [0x3a2a20, 0x8f8a84]]), // games
  thallus: () => figure('veteran', 0, 0, 0, [[0xf5dfbc, 0x7b4a32], [0x92826a, 0x4a3326], [0xfff1ce, 0x8a5a3c]]), // games
  corax: () => figure('runner', 0, 0, 0, [[0x387b87, 0x5b4a8a], [0xe5c38a, 0xd9b04a]]),
  ursus: () => figure('clodian', 0, 0, 0),
  // races: Celsa with Tonsor beside her, Sura and the man with the cloth.
  celsa: () => [...figure('livia', 0, 0, 0, [[0xf9d192, 0x8f9a5c], [0x99394d, 0x6b4a2e]]), ...horse('bay').map(([g, tint, m]) => [g, tint, M(-1.5, 0, -0.5, 1, 1, 1, 0, 0.35, 0).multiply(m)])],
  sura: () => [...dye(figure('fuller', 0, 0, 0), [[0x567868, 0xf6efe0], [0xfff1ce, 0xe4dac6], [0x322622, 0xa39e96], [0x944631, 0xb06a48]]), [box, 0xfffaf0, M(-0.47, 0.6, 0.06, 0.2, 0.16, 0.2)]], // (the driver of chariot-view.js: white tunic, grey, a rag round his hand)
  volusius: () => dye(figure('titus', 0, 0, 0), VOLUSIUS),
  carter: () => [...figure('porter', 0, 0, 0, [[0xb1976d, 0x8a5a3a], [0x7f573c, 0x3d5a4a]]), ...carriage(-2.6, -1.2, Math.PI)],
}
// The hired carriage (a raeda): two mules, four wheels, a leather hood. Local +z is the way it goes.
function carriage(ox, oz, yaw) {
  const at = frame(ox, oz, yaw),
    out = []
  const place = M(ox, 0, oz, 1, 1, 1, 0, yaw, 0)
  for (const side of [-0.5, 0.5]) for (const [g, tint, m] of horse(side < 0 ? 'dun' : 'bay')) out.push([g, tint, place.clone().multiply(M(side, 0, 2.7, 0.86, 0.86, 0.86)).multiply(m)])
  out.push([box, 0x7a4a2a, at(0, 0.95, -0.6, 1.5, 0.16, 2.7)], [box, 0x54321f, at(0, 0.8, 1.9, 0.09, 0.09, 2.6)])
  for (const side of [-1, 1]) {
    out.push([box, 0x8e3b2c, at(side * 0.74, 1.3, -0.75, 0.08, 0.6, 2.3)])
    for (const z of [-1.5, 0.3]) {
      const w = at(side * 0.86, 0.55, z, 1, 1, 1).multiply(new T.Matrix4().makeRotationZ(Math.PI / 2))
      out.push([cyl, 0x4a3020, w.clone().multiply(M(0, 0, 0, 0.55, 0.1, 0.55))], [cyl, 0xb8874d, w.clone().multiply(M(0, 0, 0, 0.43, 0.13, 0.43))], [cyl, 0x3a2418, w.clone().multiply(M(0, 0, 0, 0.13, 0.2, 0.13))])
    }
  }
  // The hood, drawn over hoops, open at the front; the box seat.
  const hood = new T.CylinderGeometry(1, 1, 1, 10, 1, true, -Math.PI / 2, Math.PI)
  out.push([hood, 0xb79a6a, at(0, 1.55, -0.95, 0.8, 0.85, 1.9).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2))])
  out.push([box, 0x3a2a20, at(0, 1.7, -1.86, 1.45, 1.2, 0.05)], [box, 0x54321f, at(0, 1.25, 0.45, 1.3, 0.12, 0.45)])
  return out
}
export function standIn(look) {
  const parts = looks[look]?.() || figure('fuller', 0, 0, 0)
  const m = new T.Mesh(merge(parts), new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide }))
  m.name = 'stand-in ' + look
  m.frustumCulled = false
  return m
}

// Builds the stage into the scene; returns its remover.
export function stageSet(scene, stage) {
  if (!scene || !stage?.at) return () => {}
  const { x, z } = stage.at,
    yaw = stage.yaw || 0
  const parts = []
  if (stage.set === 'appia') parts.push(...appia(x, z, yaw, !!stage.road))
  if (stage.set === 'receipt') parts.push(...receipt(x, z, yaw))
  // The cast stands in the stage's frame (dx across, dz along), facing its centre (or along +dz).
  const c = Math.cos(yaw),
    sn = Math.sin(yaw)
  for (const [model, dx, dz, paint = []] of stage.cast || []) {
    const px = x + dx * c + dz * sn,
      pz = z - dx * sn + dz * c
    const toCentre = Math.hypot(dx, dz) > 0.5
    parts.push(...figure(model, px, pz, toCentre ? face(px, pz, x, z) : yaw, paint, null, -0.034))
  }
  const group = new T.Group()
  group.name = 'cutscene-set'
  if (parts.length) {
    const mesh = new T.Mesh(merge(parts), new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide }))
    mesh.frustumCulled = false
    group.add(mesh)
  }
  if (stage.set === 'receipt') group.add(receiptPage(x, z, yaw))
  scene.add(group)
  return () => {
    scene.remove(group)
    group.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      }
    })
  }
}
