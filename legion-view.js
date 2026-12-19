// The Muster Line (Round 13): the drill battle on the Campus Martius, drawn in
// its own small scene on the city's renderer while it runs. Two legions in
// triplex acies are instanced (one draw call per part and line); the cohorts
// in contact are animated per man; the player's contubernium file and the men
// either side of him use the detailed jointed figures. Rules live in legion.js.
import * as T from 'three'
import { person } from './art.js'
import { animate, strikePose } from './animation.js'
import { elevation } from './geography.js'
import { fighter, strike } from './brawl.js'
import { deskQuery } from './desktop.js'
import {
  beats,
  legionFacts,
  createDrill,
  centurySlots,
  cohortLayout,
  triplexAcies,
  testudoSlots,
  FILE,
  RANK,
  century,
  playerFile,
  relieve,
  reward,
  park,
  maxMarks,
  winOrdo,
  questName,
  legionDone,
} from './legion.js'

const { PI, sin, cos, min, max, exp } = Math
const clamp = (x, a = 0, b = 1) => max(a, min(b, x))
const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
// Every material in the game is displaced by the city's terrain in the vertex
// shader (landscape.js). The drill ground is flat, so opt out.
function material(opts = {}) {
  const m = new T.MeshStandardMaterial({ roughness: 1, flatShading: true, vertexColors: true, ...opts })
  m.defines = { ...m.defines, RIGID_BODY: 1 }
  return m
}
const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
    new T.Vector3(sx, sy, sz),
  )
const unitBox = new T.BoxGeometry(),
  cyl6 = new T.CylinderGeometry(1, 1, 1, 6),
  cyl8 = new T.CylinderGeometry(1, 1, 1, 8),
  cone = new T.CylinderGeometry(0.82, 1, 1, 6)
// Merge primitives into one vertex-coloured geometry.
function merge(parts) {
  const pos = [],
    nor = [],
    col = []
  for (const [g, color, m] of parts) {
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m)
    const c = new T.Color(color),
      p = q.attributes.position,
      n = q.attributes.normal
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
      col.push(c.r, c.g, c.b)
    }
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  return out
}
const sides = {
  ours: { tunic: 0xa8322a, shield: 0xb3312b, rim: 0xe0b04a, crest: 0x8a1f1f },
  theirs: { tunic: 0xd9c7a0, shield: 0x2d5d80, rim: 0xd8d2b8, crest: 0x2a3550 },
}
const skin = 0xc78a5c,
  mail = 0x76858d,
  bronze = 0xb58b3c,
  leather = 0x6b4128
// A low-poly legionary facing +z, feet at the origin. The shield is separate.
function soldierGeometry(c, far = false) {
  if (far)
    return merge([
      [unitBox, c.tunic, M(0, 0.7, 0, 0.46, 1.4, 0.3)],
      [unitBox, bronze, M(0, 1.66, 0, 0.26, 0.4, 0.26)],
      [unitBox, c.shield, M(0.26, 0.95, 0.24, 0.62, 1.05, 0.06)],
    ])
  // Keep both legs and sandals first so the march only updates those vertices.
  const legs = [
    [unitBox, skin, M(0.11, 0.38, 0, 0.14, 0.72, 0.16)],
    [unitBox, skin, M(-0.11, 0.38, 0, 0.14, 0.72, 0.16)],
    [unitBox, leather, M(0.11, 0.05, 0.04, 0.16, 0.1, 0.27)],
    [unitBox, leather, M(-0.11, 0.05, 0.04, 0.16, 0.1, 0.27)],
  ]
  const geo = merge([
    ...legs,
    [cyl8, 0x56602f, M(0, 0.012, 0, 0.42, 0.01, 0.42)],
    [cone, c.tunic, M(0, 0.86, 0, 0.31, 0.36, 0.29)],
    [cyl6, mail, M(0, 1.24, 0, 0.29, 0.5, 0.25)],
    [cyl6, leather, M(0, 0.99, 0, 0.3, 0.07, 0.26)],
    [unitBox, c.tunic, M(-0.33, 1.33, 0.02, 0.15, 0.24, 0.17)],
    [unitBox, skin, M(-0.36, 1.08, 0.1, 0.11, 0.36, 0.12, 0.5)],
    [unitBox, 0xc9ccd0, M(-0.37, 0.95, 0.42, 0.05, 0.05, 0.5)],
    [unitBox, skin, M(0.31, 1.18, 0.1, 0.12, 0.42, 0.12, 0.6)],
    [unitBox, skin, M(0, 1.63, 0, 0.22, 0.25, 0.22)],
    [cyl8, bronze, M(0, 1.79, 0, 0.165, 0.16, 0.175)],
    [unitBox, bronze, M(0, 1.71, -0.14, 0.3, 0.05, 0.06)],
    [unitBox, c.crest, M(0, 1.92, 0, 0.05, 0.1, 0.05)],
  ])
  const position = geo.attributes.position
  position.setUsage(T.DynamicDrawUsage)
  geo.userData.legs = position.array.slice(0, legs.length * unitBox.index.count * 3)
  return geo
}

// One shared pose per side, independent of the number of men in the ranks.
function marchLegs(geo, phase) {
  if (phase === geo.userData.phase) return
  geo.userData.phase = phase
  const rest = geo.userData.legs
  const pos = geo.attributes.position
  const swing = phase === undefined ? 0 : sin(phase)
  const lift = phase === undefined ? 0 : cos(phase)
  for (let i = 0; i < rest.length; i += 3) {
    const side = Math.sign(rest[i])
    const weight = clamp(1 - rest[i + 1] / 0.7)
    pos.array[i + 1] = rest[i + 1] + weight * max(0, -side * lift) * 0.1
    pos.array[i + 2] = rest[i + 2] - weight * side * swing * 0.35
  }
  pos.addUpdateRange(0, rest.length)
  pos.needsUpdate = true
}
// The curved scutum (about 2½ by 4 feet, Polybius 6.23), centred on its grip.
function shieldGeometry(c) {
  return merge([
    [unitBox, c.shield, M(0, 0, 0, 0.36, 1.12, 0.05)],
    [unitBox, c.shield, M(0.26, 0, -0.045, 0.2, 1.12, 0.05, 0, -0.38)],
    [unitBox, c.shield, M(-0.26, 0, -0.045, 0.2, 1.12, 0.05, 0, 0.38)],
    [unitBox, c.rim, M(0, 0.54, 0.01, 0.7, 0.05, 0.06)],
    [unitBox, c.rim, M(0, -0.54, 0.01, 0.7, 0.05, 0.06)],
    [unitBox, c.rim, M(0, 0, 0.05, 0.14, 0.14, 0.06)],
  ])
}
// Shield poses relative to the man (facing +z, shield on the left arm, +x).
const pose = (x, y, z, rx = 0, ry = 0) => ({
  p: new T.Vector3(x, y, z),
  q: new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0, 'YXZ')),
})
const poses = {
  rest: pose(0.36, 0.86, 0.12, 0.08, -0.5),
  front: pose(0.08, 0.98, 0.42, 0, 0),
  kneel: pose(0.04, 0.66, 0.46, -0.08, 0),
  up: pose(0, 2.02, 0.12, -PI / 2 + 0.12, 0),
  left: pose(0.46, 1.0, 0, 0, PI / 2),
  right: pose(-0.46, 1.0, 0, 0, -PI / 2),
}
const drillKit = { head: 'galea', armour: 'mail', shield: 'scutum', weapon: 'gladius', feet: 'boots' }

export function legionStage(s, view, { save, hud, notify, sound, close, display, btn, speak, panel }) {
  let built = null,
    drill = null,
    active = false,
    paused = false,
    clock = 0,
    lastOrder = null
  const stats = { frames: [], started: 0 }
  const desk = () => matchMedia(deskQuery).matches

  // ---------- the scene ----------
  function build() {
    const scene = new T.Scene()
    scene.background = new T.Color(0xbcd8de)
    scene.fog = new T.Fog(0xdcd3bb, 140, 760)
    const camera = new T.PerspectiveCamera(48, 1, 0.3, 1500)
    const sun = new T.DirectionalLight(0xfff0d8, 2.3)
    sun.position.set(-120, 220, 140)
    scene.add(sun, new T.HemisphereLight(0xe6efff, 0x8c7c4e, 1.55))
    // The trampled drill ground, with a canvas texture instead of geometry.
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#8fa25a'
    ctx.fillRect(0, 0, 128, 128)
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = ['#7f9450', '#9aac62', '#a49a62', '#86985a'][i % 4]
      ctx.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 3, 1 + rnd() * 3)
    }
    const tex = new T.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(70, 70)
    tex.colorSpace = T.SRGBColorSpace
    const groundMat = material({ map: tex, vertexColors: false, flatShading: false })
    const ground = new T.Mesh(new T.PlaneGeometry(2400, 2400), groundMat)
    ground.rotation.x = -PI / 2
    scene.add(ground)
    // A dusty strip where the two lines meet.
    const dust = new T.Mesh(new T.PlaneGeometry(420, 90), material({ color: 0xb7a271, vertexColors: false }))
    dust.rotation.x = -PI / 2
    dust.position.y = 0.02
    scene.add(dust)
    // Backdrop: the Tiber, the Servian wall and the Capitol, pines, tents.
    const scenery = []
    scenery.push([unitBox, 0x3f8f95, M(520, 0.05, -100, 60, 0.1, 2400)])
    for (let x = -700; x <= 700; x += 70) {
      scenery.push([unitBox, 0xd9c39a, M(x, 4, -640, 72, 8, 4)])
      scenery.push([unitBox, 0xcfb58b, M(x, 7, -640, 9, 14, 9)])
    }
    scenery.push([new T.SphereGeometry(1, 10, 6), 0x7e8d4c, M(160, -20, -720, 150, 70, 90)])
    scenery.push([unitBox, 0xf1e2c0, M(160, 58, -720, 40, 16, 26)])
    scenery.push([cone, 0xc0523a, M(160, 70, -720, 25, 8, 15, 0, 0, 0)])
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * 2 * PI,
        r = 330 + rnd() * 160
      const x = cos(a) * r * 1.3,
        z = sin(a) * r - 60
      if (x > 470) continue
      const h = 9 + rnd() * 6
      scenery.push([cyl6, 0x6f4a2c, M(x, h / 2, z, 0.6, h, 0.6)])
      scenery.push([new T.SphereGeometry(1, 7, 4), 0x46683a, M(x, h + 1, z, 6, 2.6, 6)])
    }
    for (let i = 0; i < 9; i++) {
      const x = -330 - (i % 3) * 14,
        z = 60 + Math.floor(i / 3) * 16
      scenery.push([cone, 0xe3d6b4, M(x, 1.4, z, 4, 2.8, 3.2, 0, PI / 4)])
    }
    // The umpire's stand (a fictional touch) on the flank.
    scenery.push([unitBox, 0x8a5a36, M(-250, 1.5, 10, 10, 3, 6)])
    scenery.push([unitBox, 0xa8322a, M(-250, 4.2, 10, 11, 0.3, 7)])
    scene.add(new T.Mesh(merge(scenery), material()))

    // ---------- the armies ----------
    const cohorts = triplexAcies()
    const centuries = cohortLayout()
    const nearCohort = 1 // the player's cohort: second from the left, first line
    const nearCentury = 2 // centre maniple, prior century (index in cohortLayout)
    const playerSlot = centurySlots()[playerFile]
    const origin = -(cohorts[nearCohort].x + centuries[nearCentury].x + playerSlot.x)
    const army = {}
    const meshes = []
    for (const [key, sign] of [
      ['ours', 1],
      ['theirs', -1],
    ]) {
      const c = sides[key]
      // Far men: every cohort except the two in contact, at half depth
      // (four ranks drawn at double spacing keep each block's footprint).
      const farGeo = soldierGeometry(c, true)
      const farMat = material()
      const group = new T.Group()
      const lines = [[], [], []]
      cohorts.forEach((co, ci) =>
        centuries.forEach((ce, k) => {
          if (ci === nearCohort && ce.prior) return
          for (let r = 0; r < 4; r++)
            for (let f = 0; f < century.files; f++) {
              const x = origin + co.x + ce.x + (f - (century.files - 1) / 2) * FILE
              const z = sign * (co.z + ce.z + r * RANK * 2)
              lines[co.line].push(M(x, 0, z, 1, 1, 1, 0, sign > 0 ? PI : 0))
            }
        }),
      )
      const farLines = lines.map((list) => {
        const m = new T.InstancedMesh(farGeo, farMat, list.length)
        list.forEach((mx, i) => m.setMatrixAt(i, mx))
        m.instanceMatrix.needsUpdate = true
        m.computeBoundingSphere()
        group.add(m)
        meshes.push(m)
        return m
      })
      scene.add(group)
      // Near men: the cohort's three prior centuries, animated man by man.
      const men = []
      for (const k of [0, 2, 4]) {
        const ce = centuries[k]
        const cx = origin + cohorts[nearCohort].x + ce.x
        for (const q of centurySlots()) {
          men.push({
            side: sign,
            centre: cx,
            century: k,
            file: q.file,
            rank: q.rank,
            x: cx + q.x,
            z: sign * q.z,
            lunge: 0,
            next: 1 + rnd() * 3,
            stagger: 0,
            hidden: false,
            sq: poses.rest.q.clone(),
            sp: poses.rest.p.clone(),
          })
        }
      }
      const body = new T.InstancedMesh(soldierGeometry(c), material(), men.length)
      const shield = new T.InstancedMesh(shieldGeometry(c), material(), men.length)
      for (const m of [body, shield]) {
        m.instanceMatrix.setUsage(T.DynamicDrawUsage)
        m.frustumCulled = false
        scene.add(m)
      }
      army[key] = { sign, group, farLines, men, body, shield }
    }
    // Officers' gear in the player's century: the signum and the cornu.
    const standard = new T.Mesh(
      merge([
        [cyl6, 0x6b4128, M(0, 1.9, 0, 0.035, 3.8, 0.035)],
        [unitBox, 0xe7b84a, M(0, 3.9, 0, 0.5, 0.06, 0.06)],
        ...[0, 1, 2, 3].map((i) => [cyl8, 0xe7b84a, M(0, 3.45 - i * 0.42, 0.03, 0.16, 0.04, 0.16, PI / 2)]),
        [unitBox, 0xe7b84a, M(0, 4.1, 0, 0.08, 0.32, 0.08)],
      ]),
      material(),
    )
    const horn = new T.Mesh(new T.TorusGeometry(0.42, 0.04, 5, 14, PI * 1.6), material({ color: 0xd2a33e, vertexColors: false }))
    scene.add(standard, horn)
    // Missiles: arrows and pila as instanced streaks.
    const arrowGeo = new T.BoxGeometry(0.035, 0.035, 0.95)
    const pilumGeo = merge([
      [unitBox, 0x8a5a33, M(0, 0, -0.25, 0.05, 0.05, 1.5)],
      [unitBox, 0x9aa3a8, M(0, 0, 0.75, 0.025, 0.025, 0.6)],
    ])
    const arrows = new T.InstancedMesh(arrowGeo, material({ color: 0x3a2a1d, vertexColors: false }), 420)
    const pila = new T.InstancedMesh(pilumGeo, material(), 240)
    for (const m of [arrows, pila]) {
      m.count = 0
      m.frustumCulled = false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(m)
    }
    // Detailed figures: the player's file (his contubernium), the men beside
    // him and the three opposite. Shown only close to the camera.
    const rigs = []
    function rig(id, side, file, rank, name) {
      const a = person(id, false, drillKit, true)
      a.g.traverse((m) => (m.frustumCulled = false))
      if (side < 0 && a.buckler) {
        // Their scuta are blue.
        const col = a.buckler.geometry.getAttribute('color')
        for (let i = 0; i < col.count; i++) {
          const r = col.getX(i),
            g = col.getY(i),
            b = col.getZ(i)
          if (r > g * 1.6 && r > b * 1.6) col.setXYZ(i, 0.12 + g * 0.3, 0.3 + g * 0.4, 0.5 + r * 0.25)
        }
        col.needsUpdate = true
      }
      const man = army[side > 0 ? 'ours' : 'theirs'].men.find((m) => m.century === 2 && m.file === file && m.rank === rank)
      man.rig = a
      a.man = man
      a.name = name
      scene.add(a.g)
      rigs.push(a)
      return a
    }
    const hero = rig('hero', 1, playerFile, 0, 'Lucius')
    const mates = ['Gaius', 'Sextus', 'Aulus', 'Titus', 'Marcus', 'Publius', 'Quintus']
    for (let r = 1; r < century.ranks; r++) rig('clodian', 1, playerFile, r, mates[r - 1])
    const left = rig('clodian', 1, playerFile - 1, 0, 'Gaius')
    rig('clodian', 1, playerFile + 1, 0, 'Spurius')
    const foe = rig('milonian', -1, playerFile, 0, 'Opposite')
    rig('milonian', -1, playerFile - 1, 0, '')
    rig('milonian', -1, playerFile + 1, 0, '')
    const player = army.ours.men.find((m) => m.century === 2 && m.file === playerFile && m.rank === 0)
    const signifer = army.ours.men.find((m) => m.century === 2 && m.file === 9 && m.rank === 1)
    const cornicen = army.ours.men.find((m) => m.century === 2 && m.file === 0 && m.rank === 1)
    return {
      scene,
      camera,
      army,
      arrows,
      pila,
      rigs,
      hero,
      left,
      foe,
      player,
      signifer,
      standard,
      cornicen,
      horn,
      missiles: [],
      eye: new T.Vector3(40, 40, 80),
      look: new T.Vector3(0, 0, -20),
      rnd,
      meshes,
    }
  }

  // ---------- per-frame choreography ----------
  const tmpM = new T.Matrix4(),
    tmpQ = new T.Quaternion(),
    tmpP = new T.Vector3(),
    tmpS = new T.Vector3(1, 1, 1),
    yawQ = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    shieldM = new T.Matrix4()
  const tight = testudoSlots()
  // Where a near man stands now, from the drill state.
  function place(m, d, dt) {
    const sign = m.side
    const ours = sign > 0
    const R = century.ranks
    let rank = m.rank,
      x = m.centre + (m.file - (century.files - 1) / 2) * FILE,
      z = 0
    // Line relief in our three centuries: rank 0 sidesteps into the gap,
    // walks to the rear and steps back in; the rest move up one rank.
    if (ours && d.relief >= 0) {
      const u = d.relief >= 2 ? 1 : d.relief
      if (m.rank === 0) {
        const side = ease(u / 0.2) * (1 - ease((u - 0.8) / 0.2))
        x += side * FILE * 0.5
        z = ease((u - 0.15) / 0.65) * (R - 1) * RANK
      } else z = (m.rank - ease((u - 0.3) / 0.5)) * RANK
    } else z = rank * RANK
    if (ours && d.relief >= 2) z = relieve(m.rank) * RANK
    // Testudo: close up on the century centre.
    let kneel = 0
    if (ours && d.testudo > 0) {
      const q = tight[m.rank * century.files + m.file]
      const u = ease(d.testudo)
      x += (m.centre + q.x - x) * u
      z += (q.z - z) * u
      if (q.kneel) kneel = u
    }
    // The player before he takes his place.
    if (m === built.player && !d.placed) {
      x += 2.6
      z += 3.2
    }
    // Melee: short lunges and recoils in the front ranks.
    const front = ours ? (d.relief >= 2 ? relieve(m.rank) : m.rank) === 0 : m.rank === 0
    const fighting = d.gap < 2.2 && front && drill.state.phase === 'live'
    if (fighting) {
      m.next -= dt
      if (m.next <= 0) {
        m.next = 0.8 + built.rnd() * 1.8
        m.lunge = 1
      }
    }
    m.lunge = max(0, m.lunge - dt * 2.4)
    m.stagger = max(0, m.stagger - dt * 1.2)
    const jab = sin(PI * (1 - m.lunge)) * (m.lunge > 0 ? 0.35 : 0)
    z -= jab - m.stagger * 1.1
    const zw = sign * (d.gap / 2 + z)
    // Ease towards the target so steps look like steps, not jumps.
    const k = 1 - exp(-dt * (m === built.player ? 4 : 6))
    m.x += (x - m.x) * k
    m.z += (zw - m.z) * k
    // Shield pose.
    let target = poses.rest
    if (d.gap < 8 && front) target = poses.front
    if (d.gap < 8 && !front && ours && d.testudo === 0) target = poses.rest
    if (!ours && d.gap < 22) target = front ? poses.front : poses.rest
    if (ours && d.testudo > 0) {
      const q = tight[m.rank * century.files + m.file]
      target = poses[q.kneel ? 'kneel' : q.shield]
      if (m === built.player) target = d.shield ? poses.kneel : poses.rest
    }
    const sk = 1 - exp(-dt * 10)
    m.sp.lerp(target.p, sk)
    m.sq.slerp(target.q, sk)
    return { kneel, yaw: ours ? PI : 0 }
  }
  function writeArmy(a, d, phase, dt) {
    const { men, body, shield } = a
    marchLegs(body.geometry, phase)
    const dip = phase === undefined ? 0 : 0.025 * Math.abs(sin(phase))
    for (let i = 0; i < men.length; i++) {
      const m = men[i]
      const o = place(m, d, dt)
      const cam = built.camera.position
      if (m.rig) {
        const near = Math.hypot(cam.x - m.x, cam.z - m.z) < 42
        m.rig.g.visible = near && d.testudo < 0.05 && d.phase !== 'end'
      }
      const show = !m.rig?.g.visible && Math.abs(cam.x - m.x) + Math.abs(cam.z - m.z) > 2.4
      yawQ.setFromAxisAngle(up, o.yaw)
      tmpP.set(m.x, 0, m.z)
      tmpS.set(show ? 1 : 0, show ? 1 - o.kneel * 0.36 - dip : 0, show ? 1 : 0)
      tmpM.compose(tmpP, yawQ, tmpS)
      body.setMatrixAt(i, tmpM)
      // Kneel from the soles, without scaling or burying the shield.
      tmpM.compose(tmpP, yawQ, tmpS.setScalar(show ? 1 : 0))
      shieldM.compose(m.sp, m.sq, tmpS)
      tmpM.multiply(shieldM)
      shield.setMatrixAt(i, tmpM)
    }
    body.instanceMatrix.needsUpdate = shield.instanceMatrix.needsUpdate = true
    // The far lines follow the front: march as one block per side.
    a.group.position.z = (a.sign * d.gap) / 2
  }
  // Missiles: launch, arc, stick for a moment, vanish.
  function launch(kind, ax, ay, az, bx, by, bz, dur, h, delay = 0, stick = 1.4) {
    built.missiles.push({ kind, a: new T.Vector3(ax, ay, az), b: new T.Vector3(bx, by, bz), t0: clock + delay, dur, h, stick })
  }
  const tan = new T.Vector3(),
    fwd = new T.Vector3(0, 0, 1)
  function flyMissiles() {
    const list = built.missiles
    let na = 0,
      np = 0
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i]
      const u = (clock - q.t0) / q.dur
      if (u < 0) continue
      if (u > 1 + q.stick / q.dur) {
        list.splice(i, 1)
        continue
      }
      const v = min(1, u)
      tmpP.lerpVectors(q.a, q.b, v)
      tmpP.y += 4 * q.h * v * (1 - v)
      tan.subVectors(q.b, q.a)
      tan.y += 4 * q.h * (1 - 2 * v)
      tmpQ.setFromUnitVectors(fwd, tan.normalize())
      tmpM.compose(tmpP, tmpQ, tmpS.set(1, 1, 1))
      if (q.kind === 'arrow' && na < built.arrows.instanceMatrix.count) built.arrows.setMatrixAt(na++, tmpM)
      else if (q.kind === 'pilum' && np < built.pila.instanceMatrix.count) built.pila.setMatrixAt(np++, tmpM)
    }
    built.arrows.count = na
    built.pila.count = np
    built.arrows.instanceMatrix.needsUpdate = built.pila.instanceMatrix.needsUpdate = true
  }
  function volley(eta) {
    const d = drill.state
    const ours = built.army.ours.men
    for (let i = 0; i < 150; i++) {
      const m = ours[Math.floor(built.rnd() * ours.length)]
      const sx = m.x + (built.rnd() - 0.5) * 30,
        sz = -d.gap / 2 - 18 - built.rnd() * 14
      launch('arrow', sx, 1.6, sz, m.x + (built.rnd() - 0.5) * 0.8, 1.9, m.z, eta, 9 + built.rnd() * 3, built.rnd() * 0.25)
    }
  }
  function throwPila(range, quality) {
    const d = drill.state
    const ours = built.army.ours.men.filter((m) => m.rank < 3)
    for (const m of ours) {
      if (m === built.player || built.rnd() < 0.35) continue
      const tz = -d.gap / 2 - built.rnd() * 3
      launch('pilum', m.x, 1.8, m.z, m.x + (built.rnd() - 0.5) * 2, 1.1, tz, 0.55 + range * 0.03, 2 + range * 0.1, built.rnd() * 0.3)
    }
    // The player's own pilum: short if thrown from too far.
    const p = built.player
    const short = quality === 0 ? 0.55 : 1
    const tz = p.z - (p.z + d.gap / 2) * short
    launch('pilum', p.x - 0.3, 1.9, p.z - 0.3, p.x + (quality === 3 ? 0 : 0.8), quality ? 1.2 : 0.1, tz, 0.5 + range * 0.03, 2 + range * 0.1, 0, 2)
  }
  function updateRigs(d, t, dt, phase) {
    const meleeGuard = d.gap < 8
    for (const a of built.rigs) {
      const m = a.man
      if (!a.g.visible) continue
      a.g.position.set(m.x, 0, m.z)
      a.g.position.y = -elevation(m.x, m.z)
      a.g.rotation.y = m.side > 0 ? PI : 0
      if (m === built.player && !d.placed) a.g.rotation.y = PI - 0.6
      animate(a, t, dt, !!d.march, false, meleeGuard, phase)
    }
  }
  // ---------- camera ----------
  const eyeT = new T.Vector3(),
    lookT = new T.Vector3()
  function direct(d, dt) {
    const P = built.player
    const portrait = innerWidth / innerHeight < 0.8
    const k = portrait ? 1.35 : 1
    const b = beats[min(d.beat, beats.length - 1)].id
    const ox = (x) => P.x + x * k,
      oz = (z) => P.z + z * k
    if (d.phase === 'end' || (b === 'form' && d.phase === 'brief')) {
      const a = clock * 0.06
      eyeT.set(P.x + 40 * sin(a) + 30, 34 * k, P.z + 55 * k)
      lookT.set(P.x, 0, P.z - d.gap / 2 - 8)
    } else if (b === 'form') {
      eyeT.set(ox(8), 8 * k, oz(15))
      lookT.set(P.x, 1, P.z - 3)
    } else if (b === 'advance') {
      eyeT.set(ox(7), 6 * k, oz(13))
      lookT.set(P.x, 1.2, P.z - 24)
    } else if (b === 'testudo') {
      eyeT.set(ox(17), 10 * k, oz(3))
      lookT.set(P.x - 1, 0.6, P.z + 3)
    } else if (b === 'pila') {
      eyeT.set(ox(3), 5.4 * k, oz(8))
      lookT.set(P.x - 0.5, 1.2, P.z - 14)
    } else if (b === 'gladius') {
      eyeT.set(ox(3.2), 5.2 * k, oz(5.6))
      lookT.set(P.x - 0.4, 1.0, P.z - 2.2)
    } else {
      eyeT.set(ox(9), 12 * k, oz(10))
      lookT.set(P.x, 0, P.z + 4)
    }
    const u = 1 - exp(-dt * 2.6)
    built.eye.lerp(eyeT, u)
    built.look.lerp(lookT, u)
    const cam = built.camera
    cam.position.copy(built.eye)
    cam.lookAt(built.look)
    const aspect = innerWidth / innerHeight
    const fov = portrait ? 58 : 44
    if (cam.aspect !== aspect || cam.fov !== fov) {
      cam.aspect = aspect
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
  }
  function screen(x, y, z) {
    const v = tmpP.set(x, y, z).project(built.camera)
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2, v.z]
  }

  // ---------- overlay ----------
  const root = document.createElement('div')
  root.id = 'legion'
  root.hidden = true
  root.innerHTML =
    '<div class="lg-top"><div class="lg-order"><small></small><b></b><span></span></div>' +
    '<button class="lg-leave" data-lg="pause" aria-label="Pause">II</button></div>' +
    '<div class="lg-meter"><span>Ordo</span><i><b></b></i><em></em></div>' +
    '<div class="lg-shout"></div><div class="lg-cue"></div><div class="lg-tag"></div>' +
    '<div class="lg-gauge" hidden><div><i></i><b></b></div><span></span></div>' +
    '<div class="lg-actions"></div><div class="lg-card" hidden></div>'
  const style = document.createElement('style')
  style.textContent = `
body.legion > :not(#world):not(#legion):not(script):not(style){display:none!important}
#legion{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:inherit;color:#fff6e4;-webkit-user-select:none;user-select:none}
#legion button{pointer-events:auto;font:inherit;cursor:pointer;touch-action:manipulation}
#legion .lg-top{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 10px);display:flex;justify-content:center;padding:0 58px}
#legion .lg-order{background:rgba(36,22,18,.78);border:1px solid #c99a45;border-radius:12px;padding:8px 16px;text-align:center;max-width:520px;min-width:200px;transition:transform .18s}
#legion .lg-order.pop{transform:scale(1.07)}
#legion .lg-order small{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#e7c27a}
#legion .lg-order b{display:block;font-size:22px;line-height:1.15;font-family:Cinzel,serif;color:#ffe3a6}
#legion .lg-order span{display:block;font-size:15px;opacity:.95}
#legion .lg-order:empty,#legion .lg-order.blank{visibility:hidden}
#legion .lg-leave{position:absolute;right:12px;top:0;width:40px;height:40px;border-radius:20px;border:1px solid #c99a45;background:rgba(36,22,18,.78);color:#ffe3a6;font-weight:700}
#legion .lg-meter{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 96px);display:flex;align-items:center;gap:6px;background:rgba(36,22,18,.7);padding:5px 10px;border-radius:10px;font-size:12px}
#legion .lg-meter i{display:block;width:96px;height:8px;background:#3d2a22;border-radius:4px;overflow:hidden}
#legion .lg-meter i b{display:block;height:100%;background:#7fc46b;transition:width .3s}
#legion .lg-meter i b.low{background:#e0703f}
#legion .lg-meter em{font-style:normal;color:#ffd27a}
#legion .lg-shout{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 128px);transform:translateX(-50%);max-width:86vw;background:rgba(150,32,24,.9);border-radius:10px;padding:8px 14px;font-weight:600;text-align:center;opacity:0;transition:opacity .25s}
#legion .lg-shout.on{opacity:1}
#legion .lg-cue,#legion .lg-tag{position:absolute;transform:translate(-50%,-100%);font-weight:800;padding:4px 10px;border-radius:14px;opacity:0;white-space:nowrap}
#legion .lg-cue.on{opacity:1}
#legion .lg-cue.shield{background:#c8352a;font-size:20px}
#legion .lg-cue.stab{background:#3f9a4f;font-size:18px}
#legion .lg-cue.cover{background:#d27a1e;font-size:16px}
#legion .lg-cue.bait{background:#5b4bb0;font-size:15px}
#legion .lg-tag{background:rgba(36,22,18,.75);font-size:12px;font-weight:600;color:#ffe3a6}
#legion .lg-tag.on{opacity:1}
#legion .lg-gauge[hidden]{display:none}
#legion .lg-gauge{position:absolute;right:14px;top:40%;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}
#legion .lg-gauge div{position:relative;width:16px;height:170px;background:rgba(36,22,18,.75);border:1px solid #c99a45;border-radius:8px;overflow:hidden}
#legion .lg-gauge i{position:absolute;left:0;right:0;background:#6dc26b}
#legion .lg-gauge b{position:absolute;left:-2px;right:-2px;height:4px;background:#ffe3a6}
#legion .lg-actions{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 18px);display:flex;justify-content:center;gap:12px;padding:0 12px}
#legion .lg-actions button{min-width:130px;min-height:64px;border-radius:16px;border:2px solid #f0c76e;background:#7a2a1f;color:#fff6e4;font-size:18px;font-weight:700;box-shadow:0 4px 0 #3d1510}
#legion .lg-actions button.shield{background:#7a2a1f}
#legion .lg-actions button.stab{background:#2f6c3a}
#legion .lg-actions button.chase{background:#5b4bb0;animation:lgPulse .5s infinite alternate}
#legion .lg-actions button.held{background:#c0892c;transform:translateY(3px);box-shadow:0 1px 0 #3d1510}
#legion .lg-actions button:disabled{opacity:.45}
#legion .lg-actions kbd{display:block;font-size:11px;font-weight:500;opacity:.8;font-family:inherit}
@keyframes lgPulse{to{transform:scale(1.06)}}
#legion .lg-card{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 16px);transform:translateX(-50%);width:min(520px,calc(100vw - 24px));max-height:70dvh;overflow:auto;background:rgba(32,22,18,.93);border:1px solid #c99a45;border-radius:16px;padding:14px 16px;pointer-events:auto;box-sizing:border-box}
#legion .lg-card h2{margin:0 0 4px;font-family:Cinzel,serif;font-size:20px;color:#ffe3a6}
#legion .lg-card h3{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#e7c27a}
#legion .lg-card p{margin:8px 0;font-size:15px;line-height:1.35}
#legion .lg-card .fact{border-left:3px solid #c99a45;padding-left:10px;font-size:14px}
#legion .lg-card .fact small{display:block;opacity:.75;font-size:12px;margin-top:2px}
#legion .lg-card .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
#legion .lg-card button{flex:1;min-height:48px;border-radius:12px;border:1px solid #f0c76e;background:#3d2a22;color:#fff6e4;font-size:16px;font-weight:600}
#legion .lg-card button.primary{background:#8a2d22}
#legion .lg-card ol{margin:6px 0;padding-left:20px;font-size:14px}
`
  document.head.append(style)
  document.body.append(root)
  const $ = (q) => root.querySelector(q)
  let shoutTimer = 0
  function setOrder(o) {
    const el = $('.lg-order')
    el.classList.toggle('blank', !o)
    if (!o) return
    el.querySelector('small').textContent = o.who === 'Optio' ? 'Optio' : 'Centurion Vettius'
    el.querySelector('b').textContent = o.la
    el.querySelector('span').textContent = o.en
    el.classList.add('pop')
    setTimeout(() => el.classList.remove('pop'), 220)
  }
  function shoutOut(text) {
    const el = $('.lg-shout')
    el.textContent = text
    el.classList.add('on')
    shoutTimer = 2.8
  }
  const key = (k) => (desk() ? '<kbd>' + k + '</kbd>' : '')
  let actionKey = ''
  function actions() {
    const d = drill.state
    const b = beats[d.beat]?.id
    let html = '',
      k = ''
    if (d.phase === 'live') {
      if (b === 'testudo') html = '<button data-hold class="' + (d.shield ? 'held' : '') + '">' + (d.shield ? 'Scutum up' : 'Hold scutum up') + key('hold Space') + '</button>'
      else if (b === 'gladius' && d.want === 'melee')
        html =
          '<button data-lg="shield" class="shield">Shield' +
          key('A / ←') +
          '</button><button data-lg="stab" class="stab">Stab' +
          key('D / →') +
          '</button>' +
          (d.cue?.kind === 'bait' ? '<button data-lg="chase" class="chase">Chase him!' + key('C') + '</button>' : '')
      else if (d.want) {
        const label = b === 'pila' ? beats[3].act + ' ' + min(2, d.thrown + 1) + '/2' : beats[d.beat].act
        html = '<button data-lg="go">' + label + key('Space') + '</button>'
      }
      k = b + d.want + d.thrown + (d.cue?.kind === 'bait') + d.shield
    }
    if (k !== actionKey) {
      actionKey = k
      $('.lg-actions').innerHTML = html
      const hold = $('[data-hold]')
      if (hold) {
        const down = (e) => {
          e.preventDefault()
          input('hold', true)
        }
        const upFn = () => input('hold', false)
        hold.addEventListener('pointerdown', down)
        hold.addEventListener('pointerup', upFn)
        hold.addEventListener('pointercancel', upFn)
        hold.addEventListener('pointerleave', upFn)
      }
    }
  }
  function card(html) {
    const el = $('.lg-card')
    el.hidden = !html
    el.innerHTML = html || ''
    $('.lg-actions').hidden = !!html
    $('.lg-meter').style.visibility = html ? 'hidden' : ''
  }
  const fact = (id) => '<p class="fact">' + legionFacts[id][0] + '<small>' + legionFacts[id][1] + '</small></p>'
  function brief() {
    const d = drill.state
    const b = beats[d.beat]
    setOrder(null)
    card(
      '<h3>' +
        questName +
        ' · Order ' +
        (d.beat + 1) +
        ' of ' +
        beats.length +
        '</h3><h2>' +
        b.name +
        '</h2>' +
        (d.beat === 0
          ? '<p>A drill battle on the Campus Martius: your century against the half of the levy that marches south tomorrow. Wicker shields, wooden swords, real bruises. This is a drill, not a war.</p>' +
            fact('muster')
          : '') +
        '<p><b>' +
        b.la +
        '</b> ' +
        b.en +
        '<br>' +
        b.how +
        '</p>' +
        fact(b.facts[(s.legion?.runs || 0) % b.facts.length]) +
        '<div class="row"><button class="primary" data-lg="ready">Ready ›</button><button data-lg="pause">Leave</button></div>',
    )
  }
  function pauseCard() {
    paused = true
    const d = drill.state
    card(
      '<h3>' +
        questName +
        '</h3><h2>Paused</h2><p>Leave now and you can resume with Decimus at order ' +
        (drill.checkpoint().beat + 1) +
        ', ' +
        beats[drill.checkpoint().beat].name +
        '.</p><div class="row"><button class="primary" data-lg="resume">Back to the line</button><button data-lg="leave">Leave the field</button></div><div class="row"><button data-lg="restart">Start the drill over</button></div>',
    )
    input('hold', false)
    if (d.phase !== 'brief') d.shield = false
  }
  function result() {
    const d = drill.state
    const r = d.result
    const prize = reward(s, r)
    setOrder(null)
    save()
    hud()
    const list = beats.map((b, i) => '<li>' + b.name + ' · ' + '★'.repeat(d.marks[i] || 0) + '☆'.repeat(3 - (d.marks[i] || 0)) + '</li>').join('')
    card(
      '<h3>' +
        questName +
        '</h3><h2>' +
        (r.win ? 'Satis! The line held.' : 'The line broke.') +
        '</h2><p>' +
        (r.win
          ? 'The umpire calls it for your century. Decimus is grinning under a bruise.'
          : 'Too many gaps opened. Centurion Vettius sends you back to the start line to try again.') +
        '</p><p>Marks ' +
        r.total +
        ' / ' +
        maxMarks +
        ' · Ordo ' +
        r.ordo +
        (r.win ? '' : ' (needs ' + winOrdo + ')') +
        '</p><ol>' +
        list +
        '</ol><p>+' +
        prize.xp +
        ' Brawling XP' +
        (prize.gold ? ' · +' + prize.gold + ' denarii' : '') +
        (prize.item ? ' · <b>Drill phalerae</b> (Equipment, cape slot)' : '') +
        '</p>' +
        (prize.item ? fact('phalerae') : '') +
        '<div class="row"><button class="primary" data-lg="again">Drill again</button><button data-lg="home">Return to Rome</button></div>',
    )
    sound(r.win ? 'level' : [220, 196, 165], 0.4)
  }
  function hudUpdate() {
    const d = drill.state
    const bar = $('.lg-meter i b')
    bar.style.width = d.ordo + '%'
    bar.classList.toggle('low', d.ordo < winOrdo + 10)
    $('.lg-meter em').textContent = '★ ' + d.marks.reduce((a, b) => a + b, 0) + ' / ' + maxMarks
    const g = $('.lg-gauge')
    const pila = beats[d.beat]?.id === 'pila' && d.phase === 'live'
    g.hidden = !pila
    if (pila) {
      const top = 40
      const w = d.window
      const zone = g.querySelector('i')
      zone.style.display = w ? 'block' : 'none'
      if (w) {
        zone.style.top = ((top - w[1]) / top) * 100 + '%'
        zone.style.height = ((w[1] - w[0]) / top) * 100 + '%'
      }
      g.querySelector('b').style.top = clamp((top - d.gap) / top, 0, 0.98) * 100 + '%'
      g.querySelector('span').textContent = Math.round(d.gap) + ' m'
    }
    // Melee cue over the man it concerns.
    const cue = $('.lg-cue')
    const c = d.cue
    if (c && d.phase === 'live') {
      const who = c.kind === 'cover' ? built.left.man : built.foe.man
      const [x, y] = screen(who.x, 2.5, who.z)
      cue.className = 'lg-cue on ' + c.kind
      cue.textContent = { shield: '! Shield', stab: 'Open · Stab', cover: 'Cover left!', bait: 'He’s running…' }[c.kind]
      cue.style.left = clamp(x, 70, innerWidth - 70) + 'px'
      cue.style.top = clamp(y, 160, innerHeight - 160) + 'px'
    } else cue.className = 'lg-cue'
    // Name the player so he can find himself in eighty men.
    const tag = $('.lg-tag')
    const p = built.player
    const [x, y, z] = screen(p.x, 2.3, p.z)
    const showTag = d.phase === 'live' && ['form', 'advance', 'testudo', 'relief'].includes(beats[d.beat]?.id) && z < 1
    tag.className = 'lg-tag' + (showTag ? ' on' : '')
    if (showTag) {
      tag.textContent = 'Lucius'
      tag.style.left = x + 'px'
      tag.style.top = y + 'px'
    }
  }

  // ---------- events from the drill ----------
  const log = []
  function play(events) {
    const d = drill.state
    for (const e of events) {
      log.push([Math.round(clock * 100) / 100, d.beat, e.type, e.la || e.text || e.kind || e.marks || ''])
      if (log.length > 200) log.shift()
    }
    for (const e of events) {
      if (e.type === 'order') {
        setOrder(e)
        sound(e.who === 'Optio' ? [392, 330] : [262, 330], 0.2)
      } else if (e.type === 'shout') shoutOut(e.text)
      else if (e.type === 'cornu') sound([147, 196, 220, 196], 0.55)
      else if (e.type === 'volley') {
        volley(e.eta)
        sound('miss')
      } else if (e.type === 'impact') sound(e.blocked ? [180, 150] : 'hit', 0.12)
      else if (e.type === 'throw') {
        throwPila(e.range, e.quality)
        strikePose(built.hero, built.foe, 1, false)
        shoutOut(['Wasted.', 'Short of the line.', 'Into their shields.', 'Perfect range!'][e.quality])
        sound('miss')
      } else if (e.type === 'stab') {
        built.hero.count = 0
        strikePose(built.hero, built.foe, e.hit ? 2 : 0, false)
        built.foe.man.stagger = e.hit ? 1 : 0.3
        sound(e.hit ? 'hit' : [300], 0.1)
      } else if (e.type === 'block' || e.type === 'covered') {
        const from = e.type === 'block' ? built.foe : built.foe
        from.count = 0
        strikePose(from, e.type === 'block' ? built.hero : built.left, 0, false)
        sound([200, 160], 0.1)
      } else if (e.type === 'hurt') {
        built.foe.count = 0
        strikePose(built.foe, e.who === 'left' ? built.left : built.hero, 2, false)
        sound('hit')
        if (navigator.vibrate) navigator.vibrate(30)
      } else if (e.type === 'cue' && e.kind === 'shield') {
        built.foe.man.lunge = 0.6
      } else if (e.type === 'cue' && e.kind === 'bait') {
        built.foe.man.stagger = 1.6
      } else if (e.type === 'break') {
        sound([140, 110], 0.3)
        if (navigator.vibrate) navigator.vibrate([20, 40, 20])
      } else if (e.type === 'mark') {
        sound(e.marks >= 2 ? [523, 659, 784].slice(0, e.marks) : [330], 0.2)
        shoutOut(beats[e.beat].name + ' · ' + '★'.repeat(e.marks) + '☆'.repeat(3 - e.marks))
        $('.lg-shout').classList.add('on')
      } else if (e.type === 'end') {
        result()
      }
    }
    if (events.some((e) => e.type === 'mark')) {
      // Checkpoint after every finished order.
      park(s, drill.checkpoint())
      save()
    }
    void d
  }
  function input(action, down = true) {
    if (!drill || paused) return
    play(drill.input(action, down))
    actions()
  }

  // ---------- life cycle ----------
  function start(point) {
    if (!built) built = build()
    close()
    const f = fighter(s)
    drill = createDrill({
      beat: point?.beat || 0,
      ordo: point?.ordo || 100,
      marks: point?.marks || [],
      strike,
      hero: { accuracy: f.accuracy, defence: f.defence, hit: f.hit },
    })
    built.missiles.length = 0
    for (const a of Object.values(built.army)) for (const m of a.men) {
      m.x = m.centre + (m.file - (century.files - 1) / 2) * FILE
      m.z = m.side * (drill.state.gap / 2 + m.rank * RANK)
      m.lunge = m.stagger = 0
    }
    paused = false
    active = true
    actionKey = ''
    clock = 0
    stats.frames.length = 0
    stats.started = performance.now()
    document.body.classList.add('legion')
    root.hidden = false
    $('.lg-shout').classList.remove('on')
    lastOrder = null
    brief()
    hudUpdate()
  }
  function exit() {
    active = false
    paused = false
    drill = null
    root.hidden = true
    document.body.classList.remove('legion')
    hud()
  }
  function leave() {
    park(s, drill.checkpoint())
    save()
    exit()
    notify(questName + ' · Saved at order ' + (s.legion.at ? s.legion.at.beat + 1 : 1) + ' · Resume with Decimus', 4200)
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lg]')
    if (!b) return
    e.stopPropagation()
    sound('tap')
    const a = b.dataset.lg
    log.push([Math.round(clock * 100) / 100, drill.state.beat, 'button', a])
    if (a === 'ready') {
      card('')
      play(drill.begin())
      actions()
    } else if (a === 'pause') pauseCard()
    else if (a === 'resume') {
      paused = false
      if (drill.state.phase === 'brief') brief()
      else card('')
      actionKey = ''
      actions()
    } else if (a === 'leave') leave()
    else if (a === 'restart' || a === 'again') {
      park(s, null)
      save()
      start(null)
    } else if (a === 'home') exit()
    else input(a)
  })
  // Keyboard on desktop: Space/Enter the main action (hold in testudo),
  // A/← shield, D/→ stab, C chase, Escape pause.
  const keyMap = { ' ': 'go', enter: 'go', a: 'shield', arrowleft: 'shield', s: 'shield', d: 'stab', arrowright: 'stab', c: 'chase' }
  function onKey(e, down) {
    if (!active) return
    const k = e.key.toLowerCase()
    if (k === 'escape' && down) {
      e.preventDefault()
      return paused ? root.querySelector('[data-lg="resume"]')?.click() : pauseCard()
    }
    if (paused) return
    if (drill.state.phase === 'brief' && down && (k === ' ' || k === 'enter')) {
      e.preventDefault()
      return root.querySelector('[data-lg="ready"]')?.click()
    }
    if (drill.state.phase === 'end' && down && (k === ' ' || k === 'enter')) {
      e.preventDefault()
      return root.querySelector('[data-lg="again"]')?.click()
    }
    const a = keyMap[k]
    if (!a) return
    e.preventDefault()
    const b = beats[drill.state.beat]?.id
    if (b === 'testudo' && (a === 'go' || a === 'shield')) return input('hold', down)
    if (!down || e.repeat) return
    if (b === 'gladius' && a === 'go') return input(drill.state.want === 'draw' ? 'go' : 'stab')
    input(a)
  }
  addEventListener('keydown', (e) => onKey(e, true))
  addEventListener('keyup', (e) => onKey(e, false))

  function frame(t, dt) {
    if (!built || !drill) return
    if (!paused) {
      clock += dt
      play(drill.update(dt))
    }
    const d = drill.state
    if (d.phase === 'brief' && !$('.lg-card').innerHTML.includes('data-lg="ready"') && !paused) brief()
    if (d.order !== lastOrder) lastOrder = d.order
    shoutTimer -= dt
    if (shoutTimer <= 0) $('.lg-shout').classList.remove('on')
    const step = paused ? 0 : dt
    // Each side closes half the gap, at one stride per 1.76 m.
    const phase = d.march ? (70 - d.gap) * PI / 1.76 : undefined
    writeArmy(built.army.ours, d, phase, step)
    writeArmy(built.army.theirs, d, phase, step)
    // Officers' gear rides with the signifer and the cornicen.
    const sg = built.signifer,
      cn = built.cornicen
    built.standard.position.set(sg.x - 0.35, 0, sg.z)
    built.standard.visible = d.testudo < 0.5
    built.horn.position.set(cn.x, 1.75, cn.z + 0.05)
    built.horn.rotation.set(0, PI / 2, 0.4)
    built.horn.visible = d.testudo < 0.5
    flyMissiles()
    direct(d, dt)
    updateRigs(d, clock, step, phase)
    actions()
    hudUpdate()
    view.renderer.render(built.scene, built.camera)
    stats.frames.push(dt)
    if (stats.frames.length > 900) stats.frames.shift()
  }
  function offer() {
    const at = s.legion?.at
    const done = legionDone(s)
    display('soldier', 'Decimus', '')
    speak(
      panel,
      done
        ? [
            'Back for more wicker and bruises?',
            'Is the other half still here?',
            'Every evening until the roads open. Vettius says your century still dresses its line like a queue for bread.',
          ]
        : [
            'Half the levy marches south to the consuls tomorrow. The other half waits here for whoever comes.',
            'Which half are you?',
            'The half that drills tonight. Vettius wants century against century, wicker and wood. Fall in. You’re in my file.',
          ],
      'Decimus',
      questName,
      (at ? btn('Resume · order ' + (at.beat + 1) + ' of ' + beats.length, 'legion resume', true) : '') +
        btn(at ? 'Start over' : done ? 'Drill again' : 'Fall in', 'legion start', !at) +
        btn('Later', 'close'),
      '',
    )
  }
  function handle(k) {
    if (k === 'resume' && s.legion?.at) start(s.legion.at)
    else if (k === 'start') {
      park(s, null)
      s.legion.runs ??= 0
      start(null)
    } else if (k === 'offer') offer()
    else return false
    return true
  }
  // Read-only test hook: the drill state and frame timings.
  window.__legion = {
    get active() {
      return active
    },
    get state() {
      return drill?.state
    },
    log,
    get triangles() {
      return view.renderer.info.render.triangles
    },
    get calls() {
      return view.renderer.info.render.calls
    },
    fps() {
      const f = stats.frames.slice(30).filter((x) => x > 0)
      if (!f.length) return null
      const sorted = f.slice().sort((a, b) => a - b)
      const mean = f.reduce((a, b) => a + b, 0) / f.length
      return {
        fps: Math.round(10 / mean) / 10,
        median: Math.round(sorted[Math.floor(sorted.length / 2)] * 1000),
        p95: Math.round(sorted[Math.floor(sorted.length * 0.95)] * 1000),
        frames: f.length,
      }
    },
  }
  return {
    active: () => active,
    frame,
    offer,
    handle,
    leave: () => active && leave(),
  }
}
