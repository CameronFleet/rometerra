// M1 (W6b): The Hearth in the world. The people and props of The Birds Will Not Be Hurried
// (the auguraculum on the Arx, the augur and his household, the sacred chickens' coops) and of
// Nine Black Beans (the fuller's house on the Esquiline, the shrine at the pits' edge), the
// Lemures boss wiring for the quest runner (vows, the wake at the gate), and a walk-up trigger
// that opens a Hearth quest step when Lucius stands at its place. Quest data: quests/hearth.js.
// One main.js hook:
//   const hearth = hearthStage(s, view, { p, m1 }) // M1 hook
// Each cluster is one merged, vertex-coloured mesh (one draw call; people are art.js persons,
// recoloured and baked in). Phone-cheap: 3 draw calls, about 20k triangles, culled as a whole.
import * as T from 'three'
import { person } from './art.js'
import { registerBoss } from './registry.js'
import { beginFight, endFight } from './vows.js'
import { wake } from './lemures-data.js'
import { elevation } from './geography.js'
import * as Q from './quests.js'
import { hearthPlaces, lemuresVowMods, breaks } from './quests/hearth.js'

const { PI, sin, cos, hypot } = Math

// ---- The Lemures for the quest runner (replaces the bare registration: the fight's vowMods
// must be a function, a broken vow must lapse in vows.js, and losing wakes Lucius at the gate).
registerBoss('lemures', {
  name: 'The Lemures',
  start({ s, view, p, save, hud, notify, onEnd }) {
    let stage = null,
      gone = false
    import('./lemures-view.js').then((m) => {
      if (gone) return
      stage = m.startLemures({
        s,
        view,
        save,
        hud,
        notify,
        vowMods: lemuresVowMods(s),
        // The fight reports the obligation; vows.js keeps Favour, amends owed and the lapse.
        onObligation: (id, r) => {
          if (r === 'broken' && s.vows?.active === id && breaks[id]) beginFight(s).event({ t: 0, ...breaks[id] })
        },
        onWin: (r) => {
          if (s.vows?.active) endFight(s, beginFight(s)) // kept: +2 Favour, the vow is fulfilled
          save?.()
          onEnd('won', r)
        },
        // Lost (or left): he wakes just inside the Esquiline gate. A vow not broken stays made,
        // so the retry needs no second offering.
        onLose: (r) => {
          if (p) Object.assign(p, { x: wake.x, z: wake.z })
          Object.assign(s, { x: wake.x, z: wake.z })
          save?.()
          onEnd('lost', r)
        },
      })
    })
    return () => {
      gone = true
      stage?.leave?.()
    }
  },
})

// ---- Geometry helpers.
const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz))
// parts: [geometry, colour hex | null (keep the geometry's colours), matrix]
function merge(parts) {
  const pos = [],
    nor = [],
    col = []
  for (const [g, color, m] of parts) {
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m)
    if (!q.attributes.normal) q.computeVertexNormals()
    const c = color == null ? null : new T.Color(color),
      p = q.attributes.position,
      n = q.attributes.normal,
      k = q.attributes.color
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
      if (c) col.push(c.r, c.g, c.b)
      else col.push(k.getX(i), k.getY(i), k.getZ(i))
    }
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  out.computeBoundingSphere()
  return out
}
const box = new T.BoxGeometry(),
  cyl = (n = 8) => new T.CylinderGeometry(1, 1, 1, n),
  ball = new T.SphereGeometry(1, 8, 6),
  roof = new T.ConeGeometry(1, 1, 4)
// A person from art.js, recoloured (paint: [[from, to], ...]) and placed: geometry parts.
function figure(model, x, z, yaw, paint = []) {
  const a = person(model)
  a.g.updateMatrixWorld(true)
  const root = a.g.matrixWorld.clone().invert()
  const place = M(x, 0.05, z, a.g.scale.x, a.g.scale.y, a.g.scale.z, 0, yaw, 0)
  const swaps = paint.map(([f, t]) => [new T.Color(f), new T.Color(t)])
  const parts = []
  a.g.traverse((m) => {
    if (!m.isMesh) return
    const g = m.geometry.clone()
    const c = g.attributes.color
    if (c && swaps.length)
      for (let i = 0; i < c.count; i++)
        for (const [f, t] of swaps)
          if (Math.abs(c.getX(i) - f.r) + Math.abs(c.getY(i) - f.g) + Math.abs(c.getZ(i) - f.b) < 1e-3) {
            c.setXYZ(i, t.r, t.g, t.b)
            break
          }
    parts.push([g, null, place.clone().multiply(root.clone().multiply(m.matrixWorld))])
  })
  // A soft dark patch under the feet.
  parts.push([new T.CircleGeometry(0.55, 10).rotateX(-PI / 2), 0x4a4034, M(x, 0.04, z)])
  return parts
}
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z)
// Parts placed in a local frame (x, z, yaw) around an origin.
const at = (ox, oz, yaw) => (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
  const c = cos(yaw),
    s = sin(yaw)
  return M(ox + x * c + z * s, y, oz - x * s + z * c, sx, sy, sz, rx, ry + yaw, rz)
}

// ---- The Capitol: the auguraculum on the Arx and the sacred chickens.
const stone = 0xd8c8a6,
  wood = 0x7a4a2a,
  wicker = 0xa07a46,
  linen = 0xe9dfc6
function auguraculum() {
  const { x: ox, z: oz } = hearthPlaces.auguraculum
  const L = at(ox, oz, 0.35)
  const out = [
    [box, stone, L(0, 0.05, 0, 7, 0.1, 7)], // the marked ground, squared to the sky
    [box, 0xcbb994, L(0, 0.11, 0, 6.2, 0.03, 6.2)],
  ]
  for (const [cx, cz] of [[-3.3, -3.3], [3.3, -3.3], [-3.3, 3.3], [3.3, 3.3]]) out.push([box, wood, L(cx, 0.95, cz, 0.22, 1.5, 0.22)])
  for (const [cx, cz, w, d] of [[0, -3.3, 6.6, 0.08], [0, 3.3, 6.6, 0.08], [-3.3, 0, 0.08, 6.6], [3.3, 0, 0.08, 6.6]])
    out.push([box, 0xe7d9b8, L(cx, 1.45, cz, w, 0.06, d)]) // a cord round the templum
  // The augur's tent (tabernaculum), open to the south-east, and his stone seat.
  out.push([box, linen, L(0, 1.05, -2, 2.2, 1.6, 1.8)], [roof, 0xd9caa8, L(0, 2.35, -2, 1.75, 1, 1.55, 0, PI / 4, 0)])
  out.push([box, 0x241a14, L(0, 0.9, -1.09, 0.8, 1.3, 0.04)])
  out.push([box, stone, L(-0.2, 0.5, 0.2, 0.9, 0.5, 0.6)])
  return out
}
function coops() {
  const { x: ox, z: oz } = hearthPlaces.coops
  const out = []
  // Lucius stands at the place; the cages are a step in front of him, towards the augur.
  const L0 = at(ox, oz, 0)
  const L = (x, y, z, ...r) => L0(x, y, z - 2.2, ...r)
  // Three cages in a row: left (speckled, seal broken), right (white, ring seal), and Zoilus's basket.
  const cage = (cx, hens, colour, sealed) => {
    out.push([box, wood, L(cx, 0.1, 0, 1.4, 0.16, 0.95)], [box, wood, L(cx, 1.05, 0, 1.5, 0.08, 1.05)], [box, wicker, L(cx, 0.6, -0.44, 1.36, 0.9, 0.05)])
    for (const [px, pz] of [[-0.66, -0.44], [0.66, -0.44], [-0.66, 0.44], [0.66, 0.44]]) out.push([box, wood, L(cx + px, 0.58, pz, 0.08, 0.95, 0.08)])
    for (let i = -3; i <= 3; i++) out.push([box, 0x5a3a22, L(cx + i * 0.19, 0.6, 0.45, 0.03, 0.86, 0.03)])
    out.push([box, wood, L(cx, 0.6, 0.47, 1.36, 0.05, 0.04)])
    out.push([ball, sealed ? 0xb3241a : 0x6e2a20, L(cx + 0.5, 0.62, 0.5, 0.06, 0.06, 0.03)]) // the seal on the door
    for (let i = 0; i < hens; i++) {
      const hx = cx - 0.45 + (i % 3) * 0.45,
        hz = i < 3 ? 0.05 : -0.22
      out.push([ball, colour, L(hx, 0.34, hz, 0.15, 0.13, 0.2)], [ball, colour, L(hx, 0.48, hz + 0.13, 0.08, 0.08, 0.08)], [box, 0xc8281e, L(hx, 0.57, hz + 0.14, 0.02, 0.05, 0.07)])
    }
  }
  cage(-1.7, 6, 0xb89a74, false)
  cage(0, 4, 0xf4efe0, true)
  // Zoilus's basket: market birds, fat and calm.
  out.push([cyl(10), wicker, L(1.75, 0.28, 0.1, 0.5, 0.56, 0.5)], [cyl(10), 0x8a6638, L(1.75, 0.57, 0.1, 0.52, 0.04, 0.52)])
  for (let i = 0; i < 3; i++) out.push([ball, 0x2b2a28, L(1.6 + i * 0.16, 0.72, 0.1 + (i - 1) * 0.12, 0.13, 0.12, 0.16)])
  // A measure of barley spilt by the left coop.
  out.push([cyl(8), 0xe3c27a, L(-1.2, 0.03, 0.75, 0.3, 0.02, 0.22)])
  return out
}
// Cominia's grain stall below the steps.
function stall(x, z) {
  const L = at(x, z, 0.9)
  return [
    [box, wood, L(0, 0.45, 0, 1.6, 0.9, 0.7)],
    [box, 0x9f3a27, L(0, 1.95, -0.1, 1.9, 0.06, 1.1, 0.12, 0, 0)],
    [box, wood, L(-0.85, 1, -0.55, 0.07, 2, 0.07)],
    [box, wood, L(0.85, 1, -0.55, 0.07, 2, 0.07)],
    [cyl(8), 0xd9c08a, L(-0.45, 1.02, 0.05, 0.25, 0.22, 0.25)],
    [cyl(8), 0x9b6a3c, L(0.05, 1.02, 0.05, 0.22, 0.22, 0.22)],
    [cyl(8), 0xe3c27a, L(0.5, 1.02, 0.05, 0.24, 0.22, 0.24)],
  ]
}
// ---- The Esquiline: the fuller's house inside the gate, the shrine at the pits' edge.
function fullerHouse() {
  const { x: ox, z: oz } = hearthPlaces['fuller-house']
  const L = at(ox - 4.6, oz + 0.8, PI / 2) // its door faces east, to the gate road; Lucius stands outside it
  return [
    [box, 0xd2ad80, L(0, 1.6, 0, 6, 3.2, 4.6)],
    [roof, 0xa4492f, L(0, 3.9, 0, 4.6, 1.4, 3.6, 0, PI / 4, 0)],
    [box, 0x2a1c14, L(0.8, 1.05, 2.31, 1, 2.1, 0.04)],
    [box, 0x3b2a20, L(-1.6, 2, 2.31, 0.6, 0.5, 0.04)],
    // Fulling vats and a line of cloth drying.
    [cyl(10), 0x8b5a2b, L(-2.4, 0.38, 3.2, 0.6, 0.76, 0.6)],
    [cyl(10), 0xb9c9cf, L(-2.4, 0.77, 3.2, 0.54, 0.02, 0.54)],
    [cyl(10), 0x8b5a2b, L(-1.1, 0.38, 3.4, 0.55, 0.76, 0.55)],
    [cyl(10), 0xb9c9cf, L(-1.1, 0.77, 3.4, 0.5, 0.02, 0.5)],
    [box, wood, L(-0.6, 1, 5.6, 0.08, 2, 0.08)],
    [box, wood, L(-4.6, 1, 5.6, 0.08, 2, 0.08)],
    [box, 0xf2ede0, L(-3.6, 1.45, 5.6, 1.6, 0.9, 0.03)],
    [box, 0xc6a3c8, L(-1.7, 1.5, 5.6, 1.1, 0.8, 0.03)],
  ]
}
function shrine() {
  const { x: ox, z: oz } = hearthPlaces['pits-shrine']
  const L = at(ox + 1.3, oz - 1.3, -PI / 4) // off the road, facing Lucius where he stands
  return [
    [box, stone, L(0, 0.2, 0, 1.8, 0.4, 1.4)],
    [box, 0xc9b48f, L(0, 0.85, 0.1, 0.8, 0.9, 0.6)], // the altar
    [ball, 0xffc060, L(0, 1.36, 0.18, 0.1, 0.07, 0.14)], // a lamp, guttering
    [ball, 0xfff0b0, L(0, 1.46, 0.24, 0.04, 0.08, 0.04)],
    [cyl(8), stone, L(-0.7, 1.2, -0.45, 0.09, 2, 0.09)],
    [cyl(8), stone, L(0.7, 1.2, -0.45, 0.09, 2, 0.09)],
    [box, 0xc2ae8a, L(0, 2.25, -0.3, 1.7, 0.12, 0.8)],
    [roof, 0xa4492f, L(0, 2.55, -0.3, 1.25, 0.5, 0.7, 0, PI / 4, 0)],
    [box, 0x2b2420, L(0.4, 0.43, 0.55, 0.1, 0.06, 0.1)], // black beans in a dish
  ]
}
const castle = () => {
  const aug = hearthPlaces.auguraculum,
    co = hearthPlaces.coops
  return [
    // Gnaeus Vibius Cursor, augur: the priest's toga, a scarlet-and-purple trabea, a curved staff.
    ...figure('priest', aug.x - 0.4, aug.z - 0.8, face(aug.x, aug.z, aug.x + 2, aug.z + 4), [[0xfff1ce, 0xb8323a], [0xf5dfbc, 0x5a2460]]),
    [box, wood, M(aug.x + 0.05, 1.0, aug.z - 0.55, 0.05, 1.9, 0.05)],
    [new T.TorusGeometry(0.14, 0.03, 4, 10, PI * 1.3), 0x9a6a3a, M(aug.x + 0.15, 2.0, aug.z - 0.55, 1, 1, 1, 0, 0.6, 0)],
    // Spurius Ancharius, the pullarius, by his coops; Pudens the night keeper; Zoilus; Corax.
    ...figure('porter', co.x - 1.4, co.z - 0.4, face(co.x - 1.4, co.z - 0.4, co.x, co.z + 2), [[0xb1976d, 0x8a6f4a], [0x7f573c, 0xe2c88f]]),
    ...figure('veteran', co.x - 3.4, co.z + 1.2, face(co.x - 3.4, co.z + 1.2, co.x, co.z), [[0xf5dfbc, 0x6c7b84], [0x92826a, 0x3c4650]]),
    ...figure('eques', co.x + 2.6, co.z + 0.2, face(co.x + 2.6, co.z + 0.2, co.x, co.z + 1), [[0x6d2752, 0x2f7a4a], [0xf5dfbc, 0xe6e1d2]]),
    ...figure('runner', aug.x + 2.2, aug.z + 4.4, face(aug.x + 2.2, aug.z + 4.4, aug.x, aug.z), [[0x387b87, 0x5b4a8a], [0xe5c38a, 0xd9b04a]]),
    // Cominia below the Capitol steps, with her barley.
    ...stall(-88, -44),
    ...figure('vendor', -88.6, -42.6, face(-88.6, -42.6, -80, -38), [[0xf1b946, 0xc76b3a], [0x9f3a27, 0x3f6a3a]]),
    ...auguraculum(),
    ...coops(),
  ]
}
// Aquila on the treasury steps at dawn, waiting for the auspices like everyone else.
const treasury = () => {
  const t = hearthPlaces['treasury-steps']
  return figure('eques', t.x - 1.2, t.z - 0.8, face(t.x - 1.2, t.z - 0.8, t.x + 2, t.z + 1), [[0x6d2752, 0x1f3f5c], [0xf5dfbc, 0xe9e2cf]])
}
const esquiline = () => {
  const h = hearthPlaces['fuller-house']
  return [
    // Publius Minucius the fuller at his door.
    ...figure('fuller', h.x - 1.4, h.z - 0.6, face(h.x - 1.4, h.z - 0.6, h.x + 3, h.z + 1), [[0x567868, 0x8a7d5c], [0xfff1ce, 0xd8cdb2]]),
    ...fullerHouse(),
    ...shrine(),
  ]
}

export function hearthStage(s, view, { p, m1 }) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
  const meshes = [castle(), treasury(), esquiline()].map((parts) => {
    const m = new T.Mesh(merge(parts), material)
    // The terrain shader lifts every vertex to the ground: lift the culling sphere with it.
    const b = m.geometry.boundingSphere
    b.center.y += elevation(b.center.x, b.center.z)
    b.radius += 4
    m.name = 'hearth'
    m.matrixAutoUpdate = false
    view.scene.add(m)
    return m
  })
  // Walk-up: standing still at the place of the followed Hearth quest's step opens it (Go
  // does this on arrival; this covers walking there by hand). Once per visit, never for a
  // fight (that waits for Go), and not for where he already stands when the game opens.
  let fired = '',
    first = true
  function frame() {
    const q = m1.followed()
    const step = q && q.series === 'hearth' ? Q.current(s, q.id) : null
    const id = step && Q.stepPlace(step),
      place = id && hearthPlaces[id]
    const was = first
    first = false
    if (!place || ['reach', 'card', 'boss'].includes(step.type)) return (fired = '')
    const key = q.id + ':' + s.quests[q.id].at
    const near = hypot(p.x - place.x, p.z - place.z) < 3.2
    if (was && near) fired = key
    if (!near) return fired === key && (fired = '')
    if (fired === key) return
    const busy = !document.querySelector('#veil')?.hidden || document.body.classList.contains('moving') || document.body.classList.contains('lemures')
    if (busy || !document.querySelector('#questCard')?.hidden) return
    fired = key
    m1.run(q.id, id)
  }
  // Ride along on the runner's frame (main.js calls m1.frame every frame).
  const runnerFrame = m1.frame
  m1.frame = (...a) => {
    runnerFrame(...a)
    frame()
  }
  const stage = { meshes, frame }
  globalThis.__hearth = { ...stage, view } // test hook (tests/m1-hearth.js)
  return stage
}
